"""Folge 15: Feuerwache, eine Welt innen und aussen. x rechts, y nach hinten, z hoch (Meter).
Vorderwand: Aussenflaeche y 0, innen y .2. Draussen y < 0 (Boden z 0, ab y -3.2 faellt der Hof um 15 cm zur Strasse). Halle x -6.2..6.4, y .2..9.2, Decke 3.9.
Ansichten: mo Montagmorgen, Regen, Pfuetzen · mi Mittwoch, nasser · mia Mittwochabend, Lampen warm, Tisch gedeckt · do Donnerstag 16 Uhr, Strasse knoecheltief, Alarmlicht, Schlauchboot · gruen wie do ohne Alarm, alle vier Lampen gruen.
Koordinaten und Fahrten: sets/E15_wache.md. Der blaue Strich steckt in den Aussenstoffen (z 2.65..2.75)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_bhilfe import *
import e11_ahilfe as ah
import numpy as np
K = ah.Knoten
ZU.add('tuer')                                                         # feste Tuer steht immer; d_tuer und d_hinaus blenden sie aus (Loch fuer k.tuer)

X0, X1, Y0, Y1, HH = -6.2, 6.4, .2, 9.2, 3.9                          # Halle innen
TX, TB_, THO = -3.2, 3.6, 3.5                                         # Tor: Mitte, Breite, Hoehe
MX = 1.3                                                              # Mannschaftstuer
PX, PY, PR = 1.6, 6.2, .55                                            # Stange, Lochradius
TAX, TAZ, LAB = 2.8, 1.88, .5                                         # Tafel Mitte x, Lampenhoehe, Lampenabstand
LAMPEN = [(TAX + (i - 1.5) * LAB, Y1 - .13, TAZ) for i in range(4)]
HAKEN = [(X1 - .1, 5.0 + .55 * i, 1.98) for i in range(7)]
LEER = 2                                                              # dieser Haken ist leer
TIX, TIY = 4.1, 2.9                                                   # Tisch Mitte
FN = 'Baloo2-ExtraBold.ttf'
ROTL, CREMEW = '#c4261f', '#f4ead6'


# ================================================================ Stoffe
def strich(k, col, hinten=None):
    """Blauer Strich: handbreit, z 2.65..2.75, abgeblaettert. hinten: nur fuer y < hinten."""
    p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0])
    d = k.r('ABSOLUTE', k.r('SUBTRACT', p.outputs[2], 2.70))
    d = k.r('ADD', d, k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(14, 4), .5), .022))
    band = k.r('LESS_THAN', d, .05)
    if hinten is not None:
        band = k.r('MULTIPLY', band, k.r('LESS_THAN', p.outputs[1], hinten))
    ab = k.r('ADD', k.r('MULTIPLY', k.rauschen(6.5, 8), .75), k.r('MULTIPLY', k.rauschen(38, 5), .25))
    da = k.r('MULTIPLY', band, k.rampe(ab, (.505, 1.), (.525, 0.)))
    rand = k.r('MULTIPLY', band, k.rampe(ab, (.5, 0.), (.512, .75), (.55, 0.)))
    blau = k.mix(k.rauschen(3.5, 5), rgb('#1f56a0'), rgb('#4a86c6'))
    return k.mix(da, k.mix(rand, col, rgb('#b9b2a2')), blau), da


def putz(c, c2, schmutz=.5, st=False, hinten=None, rough=.9, nass=0.):
    """Putz: fleckig, unten Spritzwasser, senkrechte Laufspuren."""
    k = K('putz'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0]); z = p.outputs[2]
    col = k.mix(k.rampe(k.rauschen(.9, 6), (.35, 0.), (.7, 1.)), rgb(c), rgb(c2))
    lauf = k.r('MULTIPLY', k.rampe(k.rauschen(3.2, 4, (1, 1, .06)), (.5, 0.), (.72, 1.)), schmutz * .5)
    col = k.mix(lauf, col, rgb(ah.ton(c, .62)))
    u = k.n('MapRange'); k.l(k.r('ADD', z, k.r('MULTIPLY', k.rauschen(2.4, 5), -.7)), u.inputs['Value'])
    for a, v in (('From Min', -.3), ('From Max', .55), ('To Min', schmutz), ('To Max', 0.)):
        u.inputs[a].default_value = v
    col = k.mix(u.outputs[0], col, rgb('#7d7364'))
    if st:
        col, _ = strich(k, col, hinten)
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = rough
    b = k.n('Bump'); b.inputs['Strength'].default_value = .4; b.inputs['Distance'].default_value = .006
    k.l(k.r('ADD', k.rauschen(55, 3), k.r('MULTIPLY', k.rauschen(5, 4), 1.5)), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal'])
    return k.m


def mauer(b, h, c1, c2, fuge, versatz=.5, rough=.8, bump=.6, mm=.012, st=False, hinten=None, dreck=.25, coat=0.):
    """Ziegel oder Fliesen als Schattierung, laeuft auf x- und y-Waenden (u = x + y, v = z)."""
    k = K('mauer'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0])
    v = k.n('CombineXYZ'); k.l(k.r('ADD', k.r('ADD', p.outputs[0], p.outputs[1]), 50.), v.inputs[0]); k.l(p.outputs[2], v.inputs[1])
    t = k.n('TexBrick', offset=versatz)
    for a, q in (('Scale', 1.), ('Mortar Size', mm), ('Mortar Smooth', .15), ('Brick Width', b), ('Row Height', h), ('Bias', 0.)):
        t.inputs[a].default_value = q
    for a, q in (('Color1', c1), ('Color2', c2), ('Mortar', fuge)):
        t.inputs[a].default_value = rgb(q)
    k.l(v.outputs[0], t.inputs['Vector'])
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(1.3, 6), (.42, 0.), (.72, 1.)), dreck), t.outputs[0], rgb(ah.ton(c1, .5)))
    if st:
        col, _ = strich(k, col, hinten)
    k.l(col, k.b.inputs['Base Color'])
    k.l(k.r('ADD', k.r('MULTIPLY', t.outputs[1], .85 - rough), k.r('ADD', rough, k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(4, 3), .5), .18))), k.b.inputs['Roughness'])
    bp = k.n('Bump', invert=True); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .006
    k.l(k.r('ADD', t.outputs[1], k.r('MULTIPLY', k.rauschen(30, 3), .25 if rough > .5 else .03)), bp.inputs['Height']); k.l(bp.outputs[0], k.b.inputs['Normal'])
    k.b.inputs['Coat Weight'].default_value = coat
    return k.m


def lack(c, rough=.32, coat=1., dreck=.35, st=False, metal=0., kratz=.3):
    """Glaenzender Lack mit Staub unten, Schlieren und feinen Kratzern."""
    k = K('lack'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0])
    col = k.mix(k.rampe(k.rauschen(.8, 5), (.35, .0), (.7, 1.)), rgb(c), rgb(ah.ton(c, .86)))
    u = k.n('MapRange'); k.l(k.r('ADD', p.outputs[2], k.r('MULTIPLY', k.rauschen(3, 6), -.9)), u.inputs['Value'])
    for a, v in (('From Min', -.35), ('From Max', .7), ('To Min', dreck), ('To Max', 0.)):
        u.inputs[a].default_value = v
    col = k.mix(u.outputs[0], col, rgb('#8a7b66'))
    kr = k.rampe(k.rauschen(16, 7, (1, 1, 5)), (.69, 0.), (.72, kratz)); col = k.mix(kr, col, rgb(ah.ton(c, .55)))
    if st:
        col, _ = strich(k, col, .1)
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Metallic'].default_value = metal
    k.l(k.r('ADD', k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(2.5, 5), .5), .25), rough), k.b.inputs['Roughness'])
    k.b.inputs['Coat Weight'].default_value = coat; k.b.inputs['Coat Roughness'].default_value = .06
    return k.m


def metall(c='#dfe3e8', rough=.18, putzspur=.08, streck=(1, 1, 1)):
    k = K('metall'); k.b.inputs['Base Color'].default_value = rgb(c); k.b.inputs['Metallic'].default_value = 1.
    k.l(k.r('ADD', k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(9, 5, streck), .5), putzspur * 2), rough), k.b.inputs['Roughness'])
    return k.m


def scheibe(ton_='#d7e8e6', dunst=.0):
    """Fensterglas: durchsichtig, am Rand spiegelnd, etwas Regenschleier."""
    k = K('scheibe'); aus = next(n for n in k.t.nodes if n.type == 'OUTPUT_MATERIAL')
    tr, gl, mx, lw = k.n('BsdfTransparent'), k.n('BsdfAnisotropic') if hasattr(bpy.types, 'ShaderNodeBsdfAnisotropic') else k.n('BsdfGlossy'), k.n('MixShader'), k.n('LayerWeight')
    tr.inputs[0].default_value = rgb(ton_); gl.inputs['Roughness'].default_value = .03; lw.inputs['Blend'].default_value = .22
    k.l(k.r('ADD', k.r('MULTIPLY', lw.outputs['Fresnel'], .8), .06 + dunst, True), mx.inputs[0]); k.l(tr.outputs[0], mx.inputs[1]); k.l(gl.outputs[0], mx.inputs[2]); k.l(mx.outputs[0], aus.inputs['Surface'])
    k.t.nodes.remove(k.b)
    return k.m


def gluehen(c, kraft, dunkel=None):
    k = K('glueh'); k.b.inputs['Base Color'].default_value = rgb(c); k.b.inputs['Roughness'].default_value = .2; k.b.inputs['Coat Weight'].default_value = 1.
    lw = k.n('LayerWeight'); lw.inputs['Blend'].default_value = .5
    k.l(k.mix(k.rampe(lw.outputs['Facing'], (.0, 1.), (.75, 0.)), rgb(c), rgb(dunkel or c)), k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = kraft
    return k.m


def hallenboden():
    """Versiegelter Estrich: warmes Grau, Fugen, Reifenspuren, Pfuetzchen, blank gelaufen."""
    k = K('boden'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0]); x, y = p.outputs[0], p.outputs[1]
    col = k.rampe(k.rauschen(.55, 8), (.3, '#7f7a75'), (.5, '#98928a'), (.72, '#aca59a'))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(9, 6), (.55, 0.), (.75, 1.)), .35), col, rgb('#6e6257'))
    for q in (-1.02, 1.02):                                              # Reifenspuren in der Einfahrt
        d = k.r('ABSOLUTE', k.r('SUBTRACT', x, TX + q)); s = k.r('LESS_THAN', k.r('ADD', d, k.r('MULTIPLY', k.rauschen(5, 4), .1)), .2)
        col = k.mix(k.r('MULTIPLY', s, .42), col, rgb('#4a413b'))
    k.l(col, k.b.inputs['Base Color'])
    r = k.rampe(k.rauschen(.8, 6), (.36, .06), (.62, .24)); k.l(r, k.b.inputs['Roughness']); k.b.inputs['Specular IOR Level'].default_value = .6
    b = k.n('Bump'); b.inputs['Strength'].default_value = .12; b.inputs['Distance'].default_value = .004; k.l(k.rauschen(14, 5), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal'])
    return k.m


def stoffmat(c, k_=1.):
    return mat(c, .95, noise=.14, noise_scale=7)


# ================================================================ Loeschfahrzeug (laengs x, Front +x, Mitte im Ursprung, 7,2 x 2,4 x 3,2)
def rad_(x, s, zwilling=False):
    g = mat('#26262b', .82, noise=.25, noise_scale=9)
    y, b = s * 1.0, .34 if not zwilling else .46
    y -= s * (b - .34) / 2
    walze(x, y, .49, .49, b, g, 'y', .05, 56)
    for i in range(28):                                                  # Stollen
        a = i / 28 * 6.283
        o = box(x + math.cos(a) * .483, y, 0, .035, b * .94, .06, g, .006); o.location.z = .49 + math.sin(a) * .483; o.rotation_euler = (0, -a, 0)
    f = metall('#c9ccd2', .32, .1)
    walze(x, y + s * .012, .49, .30, b, f, 'y', .02); walze(x, y + s * .02, .49, .235, b, mat('#8f949c', .5, .6), 'y', .02); walze(x, y + s * .05, .49, .1, b, f, 'y', .02); walze(x, y + s * .065, .49, .055, b, mat(ROTL, .4), 'y', .01)
    for i in range(10):
        a = i / 10 * 6.283
        walze(x + math.cos(a) * .165, y + s * (b / 2 + .012), .49 + math.sin(a) * .165, .018, .03, f, 'y', 0, 6)


def schlauchrolle(c='#e6dcc0', r=.19, kuppl=True):
    """Doppelt gerollter Schlauch, steht auf der Kante, Achse y."""
    P = []
    n = 6
    for i in range(n * 22 + 1):
        a = i / 22 * 6.283; q = .045 + (r - .055) * i / (n * 22)
        P.append((math.cos(a) * q, 0, r + math.sin(a) * q))
    o = tube(P, .0125, stoffmat(c)); o.data.bevel_resolution = 1; o.scale = (1, 2.9, 1)
    if kuppl:
        walze(r - .03, -.0, r + .02, .032, .085, metall('#d9dde2', .3), 'x', .004, 20)


def rollladen(x0, x1, z0, z1, y, s, m):
    """Aluminium-Rollladen, Aussenflaeche bei y."""
    n = int((z1 - z0) / .055); L = []
    for i in range(n):
        L.append(((x0 + x1) / 2, y - s * .012, z0 + i * (z1 - z0) / n, x1 - x0, .024, (z1 - z0) / n - .008))
    ah.kisten(L, m, .005); box((x0 + x1) / 2, y - s * .02, z0, x1 - x0, .012, z1 - z0, mat('#7e858d', .6, .4), 0)
    box((x0 + x1) / 2, y + s * .012, z0 + .04, (x1 - x0) * .7, .03, .035, metall('#e4e6ea', .25), .01)


def leiter(l, b=.44, m=None, n=None, r=.017):
    """Leiter laengs x, flach, Mitte im Ursprung."""
    m = m or metall('#d5d8dc', .3)
    for s in (-1, 1):
        box(0, s * b / 2, -.035, l, .032, .07, m, .008)
    n = n or int(l / .28)
    for i in range(n):
        walze(-l / 2 + (i + .5) * l / n, 0, 0, r, b, m, 'y', 0, 12)


def loeschfahrzeug(blau=0., scheinw=0.):
    rot, rot2, weiss = lack(ROTL), lack('#9c1c18', .4), lack('#f3efe4', .35)
    dk, chrom, alu = mat('#2b2d33', .6, noise=.2), metall('#e6e8ec', .12, .05), metall('#c6cacf', .34, .12, (1, 1, 8))
    glas, innen = scheibe('#c3d6d6', .05), mat('#6c6a66', .85, noise=.1)
    gelb = mat('#f4d23a', .4)
    # Rahmen und Raeder
    box(-.1, 0, .5, 6.7, 1.3, .2, dk, .03)
    for s in (-1, 1):
        rad_(2.35, s); rad_(-1.75, s, True)
    # Fahrerhaus: Unterteil mit Radausschnitt, Saeulen, Dach
    bogen = lambda cx, r, n=16: [(cx + r * math.cos(math.pi * (1 - i / n)), .49 + r * math.sin(math.pi * (1 - i / n))) for i in range(n + 1)]
    unten = [(1.02, .5)] + bogen(2.35, .62) + [(3.42, .5), (3.6, .62), (3.6, 1.35), (3.5, 1.62), (1.02, 1.62)]
    for s in (-1, 1):
        prism(unten, .1, rot, (0, s * 1.15, 0), bevel=.02)
        P_ = [(p[0], p[1]) for p in bogen(2.35, .66)] + [(p[0], p[1]) for p in reversed(bogen(2.35, .6))]
        prism(P_, .07, dk, (0, s * 1.2, 0))
    box(2.3, 0, 1.12, 2.5, 2.2, .06, dk, 0); box(3.52, 0, .62, .16, 2.36, 1.0, rot, .05)
    box(1.06, 0, .6, .08, 2.3, 2.1, rot, .02)
    dach = [(1.02, 2.5), (3.18, 2.5), (3.24, 2.6), (3.0, 2.78), (1.1, 2.8), (1.02, 2.76)]
    prism(dach, 2.34, rot, (0, 0, 0), bevel=.03)
    for s in (-1, 1):                                                    # Saeulen seitlich
        for x0, x1, a, b in ((3.44, 3.58, 3.1, 3.24), (2.22, 2.34, 2.22, 2.34), (1.02, 1.14, 1.02, 1.14)):
            prism([(x0, 1.6), (x1, 1.6), (b, 2.55), (a, 2.55)], .07, rot, (0, s * 1.15, 0), bevel=.012)
        for a, b, c, d in ((1.14, 2.22, 1.14, 2.22), (2.34, 3.45, 2.34, 3.12)):
            flaeche([[(a, s * 1.155, 1.62), (b, s * 1.155, 1.62), (d, s * 1.155, 2.5), (c, s * 1.155, 2.5)]], glas)
            tube([(a + .02, s * 1.17, 1.63), (b - .02, s * 1.17, 1.63), (d - .02, s * 1.17, 2.5), (c + .02, s * 1.17, 2.5)], .012, dk, True)
        for x in (2.28, 1.12, 3.5):                                      # Tuerfugen
            box(x, s * 1.202, .66 if x < 2 else 1.15, .012, .006, .92 if x < 2 else .45, mat('#4a0f0d', .8), 0)
        for x in (2.42, 1.26):
            box(x + .06, s * 1.215, 1.42, .17, .03, .035, chrom, .01)
        box(1.38, s * 1.2, .52, .74, .05, .05, alu, .012); box(1.38, s * 1.14, .27, .72, .22, .045, alu, .01); [box(q, s * 1.1, .29, .05, .1, .26, dk, .008) for q in (1.1, 1.66)]          # Tritte
        tube([(3.36, s * 1.16, 2.42), (3.56, s * 1.36, 2.42), (3.6, s * 1.38, 2.36), (3.6, s * 1.38, 1.7), (3.5, s * 1.2, 1.64)], .015, dk)
        box(3.6, s * 1.38, 1.86, .09, .2, .42, dk, .035); box(3.55, s * 1.38, 1.89, .012, .16, .36, metall('#eef2f6', .03, .01), .02)
    flaeche([[(3.6, -1.1, 1.6), (3.6, 1.1, 1.6), (3.24, 1.1, 2.55), (3.24, -1.1, 2.55)]], glas)
    tube([(3.6, -1.1, 1.6), (3.6, 1.1, 1.6), (3.24, 1.1, 2.55), (3.24, -1.1, 2.55)], .022, dk, True); tube([(3.6, 0, 1.6), (3.24, 0, 2.55)], .014, dk)
    for s in (-1, 1):
        tube([(3.63, s * .15, 1.62), (3.53, s * .62, 1.98)], .01, dk); tube([(3.6, s * .35, 1.7), (3.38, s * .8, 2.27)], .013, dk)
    # Innenraum
    box(3.4, 0, 1.3, .36, 2.1, .3, mat('#3a3c42', .8), .05); box(3.23, .55, 1.56, .06, .5, .1, mat('#22242a', .4), .02)
    for i, c in enumerate(('#ff9a3c', '#7fd06a', '#ff5a3c', '#ffe08a')):
        box(3.195, .4 + i * .09, 1.59, .01, .05, .03, mat(c, .4, emit=1.2), 0)
    L_ = bau(lambda: tube([(math.cos(a) * .2, math.sin(a) * .2, 0) for a in [i / 24 * 6.283 for i in range(24)]], .016, dk, True), 3.02, .55, 1.62, 0, 1, (0, -62)); tube([(3.02, .55, 1.62), (3.25, .55, 1.4)], .025, dk)
    st = mat('#43506a', .95, noise=.2, noise_scale=30)
    for x, ys in ((2.62, (-.6, .55)), (1.32, (-.75, 0, .75))):
        for y in ys:
            box(x, y, 1.18, .46, .5, .26, st, .06); box(x - .24, y, 1.36, .14, .5, .72, st, .06, 0); box(x - .24, y, 2.1, .1, .28, .17, st, .05)
            tube([(x - .16, y + .18, 2.02), (x - .05, y - .14, 1.45)], .012, '#c98a2c')
    ball(3.12, 0, 2.38, .03, mat('#f2b63c', .8), scale=(.6, 1, 1.5), sub=2); tube([(3.12, 0, 2.5), (3.12, 0, 2.4)], .003, dk)      # Duftbaum
    # Front
    fx = 3.605
    box(fx, 0, 1.02, .03, 1.5, .42, dk, .03)
    for i in range(6):
        box(fx + .02, 0, 1.06 + i * .06, .02, 1.42, .025, chrom, .006)
    box(3.62, 0, .42, .24, 2.42, .3, weiss, .07); box(3.745, 0, .47, .012, 1.0, .05, dk, .004)
    for s in (-1, 1):
        for y, r in ((.93, .13), (.66, .09)):
            walze(fx + .02, s * y, .87, r + .025, .06, chrom, 'x', .012); walze(fx + .045, s * y, .87, r, .05, gluehen('#fff2cc', .5 + scheinw, '#ffd890'), 'x', .015)
        box(fx + .02, s * 1.09, 1.12, .04, .12, .16, mat('#ff9a2c', .25, emit=.35), .02); walze(3.75, s * .82, .56, .06, .04, gluehen('#fff2cc', .3), 'x', .01)
    kennzeichen('LN-F 112', 3.752, 0, .52, 90)
    box(fx + .01, 0, 1.47, .02, 2.2, .1, weiss, .006)
    # Aufbau: Kern, rechts (+y) offene Bucht
    box(-1.3, -.31, .92, 4.42, 1.72, 1.86, rot, .02); box(-1.3, .86, 2.52, 4.42, .68, .26, rot, .02); box(-1.3, .86, .92, 4.42, .68, .06, rot2, .01)
    B_ = [(-3.36, -2.2), (-2.06, -.68), (-.54, .82)]
    for x in (-3.46, -2.13, -.61, .87):
        box(x, .86, .92, .12, .68, 1.7, rot, .012)
    alu2 = lack('#cfd3d7', .3, .3, .2, metal=.9, kratz=.15)
    for i, (a, b) in enumerate(B_):
        rollladen(a, b, 1.0, 2.5, -1.18, -1, alu2)
        if i != 1:
            rollladen(a, b, 1.0, 2.5, 1.205, 1, alu2)
    # offene Bucht Mitte: Boden, Fach, Schlaeuche, Strahlrohre, Loescher
    a, b = B_[1]; cx = (a + b) / 2; w = b - a
    box(cx, .87, 2.44, w, .6, .06, dk, 0); box(cx, .56, .98, w, .02, 1.5, mat('#b9bec4', .5, .4), 0)
    for z in (1.42, 1.94):
        box(cx, .86, z, w, .62, .025, alu, .004)
    for i in range(6):
        bau(lambda: schlauchrolle(('#e6dcc0', '#d9644a', '#e6dcc0', '#e8c860')[i % 4]), a + .15 + i * .23, .95, 1.445, 90)
    for i in range(3):
        bau(lambda: schlauchrolle(('#d9644a', '#e6dcc0', '#e6dcc0')[i]), a + .2 + i * .24, .98, 1.965, 90)
    for i in range(3):
        cyl(a + .92 + i * .16, .95, 1.965, .05, .3, mat(('#d8a23a', '#c4261f', '#d8a23a')[i], .35, .5), r2=.028, bevel=.006); cyl(a + .92 + i * .16, .95, 2.26, .022, .1, chrom)
    for i in range(2):
        cyl(a + .16 + i * .24, .92, .985, .09, .32, lack('#d3271f', .25), bevel=.02); cyl(a + .16 + i * .24, .92, 1.3, .03, .07, dk); tube([(a + .16 + i * .24, .92, 1.33), (a + .25 + i * .24, .98, 1.28), (a + .26 + i * .24, 1.0, 1.05)], .011, dk)
    box(a + .72, .92, .985, .34, .34, .3, mat('#e8a93a', .5), .03); box(a + .72, 1.095, 1.08, .2, .01, .1, mat('#3a3f46', .6), .003); box(a + 1.12, .92, .985, .3, .34, .34, lack('#3f6fa8', .4, .4), .03)
    licht = box(cx, 1.05, 2.425, w * .8, .05, .02, mat('#fff0cc', emit=5), 0); point(cx, 1.0, 2.36, 7, '#ffe2b0', .1)
    # untere Kaesten und Radlaeufe hinten
    for s in (-1, 1):
        P_ = bogen(-1.75, .68) + list(reversed(bogen(-1.75, .6)))
        prism(P_, .1, dk, (0, s * 1.17, 0)); walze(-1.75, s * .95, .5, .6, .36, mat('#1c1c20', .95), 'y')
        for x0, x1 in ((-3.5, -2.45), (-1.05, .9)):
            box((x0 + x1) / 2, s * 1.0, .46, x1 - x0, .4, .47, rot2 if s < 0 else rot, .025); box((x0 + x1) / 2, s * 1.205, .52, (x1 - x0) - .12, .012, .34, rot, .01); box((x0 + x1) / 2, s * 1.215, .72, .16, .02, .04, chrom, .008)
        box(-1.3, s * 1.205, 2.55, 4.4, .015, .16, weiss, .003)
        # gelbe Leuchtstreifen
        box(2.3, s * 1.203, 1.3, 2.46, .008, .08, gelb, .002); box(-1.3, s * 1.212, .935, 4.4, .008, .05, gelb, .002)
        text('112', 1.7, s * 1.206, 1.02, .3, '#fdf6e6', rot=(90, 0, 0 if s < 0 else 180), extrude=.004, font=FN)
        for x in (-3.4, -1.2, .7):
            box(x, s * 1.215, 2.74, .09, .03, .04, mat('#ff9a2c', .3, emit=.5), .01)
    # Dach: Gelaender, Leitern, Kasten
    for s in (-1, 1):
        tube([(-3.45, s * 1.05, 2.78), (-3.45, s * 1.05, 2.97), (.8, s * 1.05, 2.97), (.8, s * 1.05, 2.78)], .02, chrom)
        for x in (-2.4, -1.3, -.2):
            tube([(x, s * 1.05, 2.78), (x, s * 1.05, 2.97)], .015, chrom)
    box(-1.3, 0, 2.77, 4.3, 2.0, .02, mat('#8b8f95', .55, .5), 0)
    bau(lambda: leiter(5.3, .48), -.62, .42, 3.08); bau(lambda: leiter(5.0, .4), -.75, .42, 3.17)
    for x in (-2.7, .6):
        box(x, .42, 2.79, .06, .62, .24, dk, .01)
    box(-1.9, -.5, 2.79, 2.2, .6, .3, alu, .03)
    bau(lambda: tube([(0, 0, 0), (2.6, 0, 0)], .06, mat('#3d6f9a', .7)), -2.9, -.95, 2.88)
    # Blaulicht
    box(2.0, 0, 2.79, .34, 1.7, .06, dk, .02)
    bl_ = gluehen('#2a62e8', .35 + blau * 9, '#0f2f9a')
    for s in (-1, 1):
        cyl(2.0, s * .68, 2.85, .13, .17, bl_, r2=.105, bevel=.03)
    box(2.0, 0, 2.85, .22, .8, .1, weiss, .02)
    for s in (-1, 1):
        cyl(-3.2, s * .95, 2.79, .08, .13, bl_, r2=.065, bevel=.02)
    if blau:
        for y in (-.68, .68):
            point(2.0, y, 3.12, 26 * blau, '#3f7bff', .1)
    # Heck
    box(-3.51, 0, .95, .06, 2.3, 1.8, rot, .02); 
    from muellauto_bau import streifen as bake
    for s in (-1, 1):
        bau(lambda: bake(0, 0, 0, 1.1, .3, 5, 'y', .02), -3.55, s * .87, 1.95 if False else .98); box(-3.56, s * 1.05, 1.34, .04, .16, .42, mat('#7a1512', .4), .02)
        for z, c in ((1.37, '#ff3a2a'), (1.5, '#ff9a2c'), (1.63, '#f2ead8')):
            cyl(-3.585, s * 1.05, z + .03, .05, .03, mat(c, .25, emit=.4), rot=(0, 90, 0), bevel=.008)
    rollladen(-.55, .55, 1.35, 2.5, 0, 1, alu2) if False else None
    ah.kisten([(-3.55, 0, 1.4 + i * .055, .024, 1.3, .047) for i in range(20)], alu2, .005); box(-3.6, 0, 1.42, .04, .9, .04, chrom, .01)
    box(-3.6, 0, .42, .2, 2.36, .2, weiss, .05); kennzeichen('LN-F 112', -3.705, 0, .47, -90)
    leitr = lambda: leiter(1.9, .36)
    bau(leitr, -3.72, .82, 1.85, 0, 1, (0, 90))


def kennzeichen(t, x, y, z, rot):
    def f():
        box(0, 0, 0, .52, .012, .11, mat('#f7f5ee', .35), .006); box(-.235, -.007, .004, .045, .003, .102, mat('#2f57b0', .4), .002)
        text(t, .025, -.009, .056, .095, '#22242a', extrude=.002, font=FN)
    bau(f, x, y, z, rot)


# ================================================================ Halle
def lochdecke(x0, x1, y0, y1, cx, cy, r, z0, z1, m):
    """Platte mit rundem Loch."""
    W = sorted(set([i / 96 * 2 * math.pi for i in range(96)] + [math.atan2(b - cy, a - cx) % (2 * math.pi) for a in (x0, x1) for b in (y0, y1)]))
    def aussen(w):
        c, s = math.cos(w), math.sin(w); t = min([(x1 - cx) / c if c > 1e-9 else 1e9, (x0 - cx) / c if c < -1e-9 else 1e9, (y1 - cy) / s if s > 1e-9 else 1e9, (y0 - cy) / s if s < -1e-9 else 1e9]); return cx + c * t, cy + s * t
    I, A, n = [(cx + r * math.cos(w), cy + r * math.sin(w)) for w in W], [aussen(w) for w in W], len(W)
    F_ = []
    for i in range(n):
        j = (i + 1) % n
        F_ += [[(*I[i], z0), (*I[j], z0), (*A[j], z0), (*A[i], z0)], [(*I[i], z1), (*A[i], z1), (*A[j], z1), (*I[j], z1)], [(*I[i], z0), (*I[i], z1), (*I[j], z1), (*I[j], z0)]]
    return flaechen(F_, m)


def ring_(cx, cy, z, R, r, m, n=64):
    o = tube([(cx + R * math.cos(i / n * 6.283), cy + R * math.sin(i / n * 6.283), z) for i in range(n)], r, m, True); o.data.bevel_resolution = 8; return o


def stange():
    messing = metall('#f0c870', .1, .05, (1, 1, .3)); me2 = metall('#d9a94a', .2)
    cyl(PX, PY, 0, .043, 6.3, messing, seg=48)
    cyl(PX, PY, 0, .15, .03, me2, bevel=.01); cyl(PX, PY, .03, .075, .05, me2, r2=.05, bevel=.008)
    # Matte und Polsterringe: Leder in Segmenten, Naehte
    cyl(PX, PY, 0, .98, .045, mat('#5c2a26', .8, noise=.2, noise_scale=6), bevel=.018, seg=72)
    n, R, r = 10, .7, .15
    leder = [lack(c, .42, .25, .5, kratz=.5) for c in ('#b3221c', '#ab201b')]
    for i in range(n):
        P_ = []
        for j in range(13):
            a = (i + .012 + .976 * j / 12) / n * 6.283; P_.append((PX + R * math.cos(a), PY + R * math.sin(a), .045 + r * .93))
        cu = bpy.data.curves.new('pol', 'CURVE'); cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = '3D', 1, 8, True
        sp = cu.splines.new('POLY'); sp.points.add(12)
        for j, (p, q) in enumerate(zip(P_, sp.points)):
            q.co = (*p, 1); q.radius = r * (.9 + .1 * min(1, min(j, 12 - j) / 2.2))
        o = lk(bpy.data.objects.new('pol', cu), leder[i % 2]); 
        a = i / n * 6.283
        bau(lambda: ring_(0, 0, 0, r * .9, .006, mat('#f0dcae', .8), 28), PX + R * math.cos(a), PY + R * math.sin(a), .045 + r * .93, math.degrees(a), 1, (90, 0))
    # Loch in der Decke: Messingkante, Warnring, Gelaender oben
    ring_(PX, PY, HH + .005, PR + .012, .028, me2); ring_(PX, PY, HH + .3, PR + .012, .024, me2)
    for i in range(12):
        a = (i + .5) / 12 * 6.283; ball(PX + (PR + .075) * math.cos(a), PY + (PR + .075) * math.sin(a), HH - .004, .013, me2, sub=2)
    hol = mat('#a8713e', .5, wood=True)
    cyl(PX, PY, HH - .02, PR + .16, .024, hol, seg=72) if False else None
    for i in range(9):
        a = math.radians(-60 + i * 300 / 8) + math.radians(60 + 30); cyl(PX + .8 * math.cos(a), PY + .8 * math.sin(a), HH + .3, .018, .95, me2)
    for z in (.75, 1.25):
        tube([(PX + .8 * math.cos(math.radians(30 + i * 7.5)), PY + .8 * math.sin(math.radians(30 + i * 7.5)), HH + z) for i in range(41)], .018, me2)
    # Halteschelle an der Oberdecke
    cyl(PX, PY, 6.24, .16, .06, me2, bevel=.01)
    # Schlafsaal oben (durch das Loch zu sehen)
    w = mat('#f0cf9c', .9, noise=.06)
    for y in (PY - 2.2, PY + 2.2):
        box(PX, y, HH + .3, 4.8, .1, 2.2, w, 0)
    for x in (PX - 2.4, PX + 2.4):
        box(x, PY, HH + .3, .1, 4.4, 2.2, w, 0)
    box(PX, PY, 6.3, 4.9, 4.5, .1, mat('#f7e6c4', .9), 0)
    for i in range(6):
        box(PX, PY - 1.9 + i * .76, 6.2, 4.7, .1, .1, hol, .01)
    for s in (-1, 1):                                                    # Betten
        box(PX + s * 1.6, PY + .6, HH + .55, .95, 2.0, .2, mat('#c94a3a' if s < 0 else '#4a78a8', .95, noise=.1), .08); box(PX + s * 1.6, PY + 1.5, HH + .7, .7, .4, .14, mat('#fff6e6', .95), .06); box(PX + s * 1.6, PY + 1.72, HH + .3, 1.0, .06, .9, hol, .02)
    s = ball(PX - .75, PY - .6, 5.85, .13, mat('#ffe2ac', .4, emit=5), sub=3); s.visible_shadow = False; tube([(PX - .75, PY - .6, 5.95), (PX - .75, PY - .6, 6.3)], .008, '#2b2f45')
    point(PX - .75, PY - .6, 5.7, 95, '#ffd59a', .13)


def tafel(gruen):
    """KLAPPE 1 bis 4: Emailletafel in Holzrahmen, vier grosse Glaslampen in Messingfassungen."""
    y = Y1
    b, h = 4 * LAB + .22, 1.0; z0 = TAZ - .55
    hol, me = mat('#7d4a2a', .45, wood=True), metall('#e0b45a', .22)
    box(TAX, y - .02, z0 - .06, b + .12, .06, h + .12, hol, .018); box(TAX, y - .055, z0, b, .02, h, lack('#23463f', .3, .8, 0, kratz=.5), .008)
    tube([(TAX - b / 2 + .03, y - .068, z0 + .03), (TAX + b / 2 - .03, y - .068, z0 + .03), (TAX + b / 2 - .03, y - .068, z0 + h - .03), (TAX - b / 2 + .03, y - .068, z0 + h - .03)], .004, me, True)
    for i, (x, yy, z) in enumerate(LAMPEN):
        an = gruen or i < 3
        c = '#2fd66a' if an else '#ff1608'
        cyl(x, y - .085, z - .02, .168, .04, me, rot=(90, 0, 0), bevel=.012); ring__ = bau(lambda: ring_(0, 0, 0, .142, .017, me, 40), x, y - .11, z, 0, 1, (90, 0))
        for q in range(6):
            a = q / 6 * 6.283 + .5; ball(x + .156 * math.cos(a), y - .108, z + .156 * math.sin(a), .008, me, scale=(1, .5, 1), sub=2)
        g = gluehen(c, .42 if an else 2.1, '#0c7a34' if an else '#d80a04')
        ball(x, y - .105, z, .13, g, scale=(1, .55, 1), sub=5)
        for q in range(1, 4):                                            # Glasrillen
            bau(lambda: ring_(0, 0, 0, .13 * math.sin(q * .42), .0028, g, 36), x, y - .105 - .0715 * math.cos(q * .42) - .001, z, 0, 1, (90, 0))
        point(x, y - .26, z, 1.0 if an else 7, c, .05); bpy.context.scene.collection.objects[-1].visible_glossy = False      # nur Schein, kein Fleck auf dem Boden
        box(x, y - .068, z0 + .1, .42, .008, .16, mat('#f6ecd2', .5, noise=.1, noise_scale=6), .004)
        text('KLAPPE %d' % (i + 1), x, y - .074, z0 + .183, .098, '#2a2430', extrude=.001, font=FN)
        for s in (-1, 1):
            ball(x + s * .197, y - .073, z0 + .18, .006, me, sub=2)
        if i:
            box(x - LAB / 2, y - .066, z0 + .08, .004, .004, h - .16, me, 0)
    box(TAX + b / 2 + .15, y - .012, TAZ, .02, .024, HH - TAZ, metall('#b9bec4', .35), .004); box(TAX + b / 2 + .12, y - .02, TAZ - .1, .12, .05, .16, mat('#8f949a', .5, .4), .008)   # Kabelrohr


def telefon():
    """Altes schwarzes Telefon mit Waehlscheibe, Vorderseite -y, Standflaeche z 0."""
    s, me = lack('#1d1b1e', .22, 1., .0), metall('#e6c67a', .2)
    P_ = [(-.12, 0), (.12, 0), (.12, .03), (.075, .115), (-.075, .115), (-.12, .03)]
    prism(P_, .17, s, (0, 0, 0), bevel=.016)
    prism([(-.085, 0), (.085, 0), (.085, .008), (-.085, .008)], .12, s, (0, -.03, .005))
    def scheibe_():
        cyl(0, 0, 0, .062, .012, mat('#f3ead6', .4), bevel=.003); cyl(0, 0, .011, .06, .008, s, bevel=.002); cyl(0, 0, .018, .024, .004, mat('#f3ead6', .5), bevel=.001)
        for i in range(10):
            a = math.radians(-50 + i * 29); cyl(.043 * math.cos(a), .043 * math.sin(a), .0185, .0088, .0015, mat('#f7f0de', .5), seg=16)
        cyl(.05 * math.cos(-1.35), .05 * math.sin(-1.35), .019, .004, .01, me)
    bau(scheibe_, 0, -.078, .062, 0, 1, (62, 0))
    for q in (-1, 1):
        box(q * .05, .01, .112, .03, .05, .03, s, .008); tube([(q * .05, .01, .13), (q * .05, -.005, .158)], .007, me); tube([(q * .05, .02, .13), (q * .05, .04, .158)], .007, me)
        ball(q * .112, .015, .165, .04, s, scale=(.8, 1, .95), sub=3)
    tube([(-.112, .015, .18), (-.06, .015, .194), (0, .015, .198), (.06, .015, .194), (.112, .015, .18)], .0175, s)
    P = [(-.125 - .02 * math.sin(i * .11) - .0, .03 + i * .0012, .15 - i * .00155 + 0.0) for i in range(90)]
    tube([(p[0] + .009 * math.cos(i * 1.1), p[1] + .009 * math.sin(i * 1.1), max(.012, p[2])) for i, p in enumerate(P)], .0032, s)


def alarmglocke(v):
    me = metall('#d9a94a', .25)
    cyl(0, -.03, -.03, .2, .06, lack('#8f1a16', .35, .5), rot=(90, 0, 0), bevel=.01)
    ball(0, -.055, 0, .175, lack('#d3271f', .2), scale=(1, .55, 1), sub=5); cyl(0, -.155, -.01, .028, .02, me, rot=(90, 0, 0), bevel=.005)
    box(.235, -.03, -.055, .1, .06, .11, mat('#3a3c42', .5), .012); tube([(.2, -.05, 0), (.185, -.09, 0)], .008, me); ball(.18, -.095, 0, .018, me, sub=2)
    box(.0, -.012, -.62, .02, .024, .44, metall('#b9bec4', .35), .004)


def helm_(c=ROTL, nr=''):
    """Feuerwehrhelm, aufrecht, Vorderseite -y, Unterkante z 0."""
    m, me = lack(c, .24, 1., .0, kratz=.5), metall('#e2b95c', .22)
    V, F_ = [], []
    n, k_ = 32, 9
    for j in range(k_ + 1):
        q = j / k_ * math.pi / 2; rr, z = math.cos(q) ** .72, math.sin(q)
        V += [(rr * .128 * math.cos(i / n * 6.283), rr * .155 * math.sin(i / n * 6.283), .035 + z * .148) for i in range(n)]
        if j:
            F_ += [((j - 1) * n + i, (j - 1) * n + (i + 1) % n, j * n + (i + 1) % n, j * n + i) for i in range(n)]
    ah.netz(V, F_, m, True)
    R0, R1 = [], []
    for i in range(48):                                                  # Krempe, hinten laenger
        a = i / 48 * 6.283; h = max(0, math.sin(a)); u = .05 + .055 * h ** 2 + .015 * max(0, -math.sin(a)); R0.append((.126 * math.cos(a), .153 * math.sin(a), .042)); R1.append(((.126 + u) * math.cos(a), (.153 + u) * math.sin(a), .022 - .03 * h ** 2))
    o = ah.netz(R0 + R1, [(i, (i + 1) % 48, 48 + (i + 1) % 48, 48 + i) for i in range(48)], m, True); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .007
    tube([(p[0], p[1], p[2]) for p in R1], .005, mat('#2a2a2e', .6), True)
    tube([(0, -.145 + .29 * i / 14, .04 + .152 * math.sin(math.pi * (.06 + .88 * i / 14)) ** .5) for i in range(15)], .012, m)
    prism([(-.04, 0), (.04, 0), (.05, .07), (0, .1), (-.05, .07)], .01, me, (0, -.158, .055), (-14, 0, 0), .003)
    tube([(.129 * math.cos(i / 40 * 6.283), .156 * math.sin(i / 40 * 6.283), .056) for i in range(40)], .006, mat('#f4e08a', .5), True)
    tube([(-.12, .0, .03), (-.1, -.03, -.06), (0, -.05, -.1), (.1, -.03, -.06), (.12, .0, .03)], .005, '#2a2a2e')


def haken_():
    me = metall('#cfa24a', .25)
    cyl(0, -.006, -.006, .022, .012, me, rot=(90, 0, 0), bevel=.003); tube([(0, -.01, 0), (0, -.06, -.012), (0, -.085, .0), (0, -.09, .03)], .0065, me); ball(0, -.09, .034, .011, me, sub=2)


def jacke(nr, seed):
    L = .86
    o = neu(lambda: mantel('#2c3450', '#232a42', L, .235, 0, '#c9ccd2', None, seed=seed))
    for z in (-.3, -.52, -.72):
        for w, c, dz in ((.052, '#e9e34a', 0), (.018, '#dfe4ea', .017)):
            q = cyl(0, -.002, z * L + dz, 1, w, mat(c, .5), seg=36); a = -z; q.scale = (.235 * (.9 + .16 * a), (.085 + .012 * a) * (1.03 + .1 * a), 1)
    for s in (-1, 1):
        cyl(s * .275, -.02, -.52 * L, .062, .035, mat('#e9e34a', .5), seg=20)


def stiefelhose(seed):
    r = random.Random(seed)
    for s in (-1, 1):
        a = r.uniform(-8, 8)
        def st():
            box(0, -.03, 0, .1, .27, .03, mat('#1c1c20', .8), .012); box(0, -.035, .02, .095, .25, .09, lack('#2a2a30', .35, .5), .04); cyl(0, .045, .06, .056, .28, lack('#2a2a30', .35, .5), r2=.066, bevel=.01); cyl(0, .045, .33, .07, .02, mat('#e3c13a', .6))
        bau(st, s * .075, 0, 0, a)
        cyl(s * .075, .045, .3, .075, .11, stoffmat('#2c3450'), r2=.088, bevel=.03)


def spind(c, nr, offen=0):
    m, d = lack(c, .45, .3, .3), mat('#3a3a40', .7)
    b = .42
    box(0, -.235, .06, b, .47, 1.9, lack(ah.ton(c, .8), .5, .2), .008); box(0, -.24, 0, b - .02, .44, .07, d, 0)
    def t():
        box(b / 2 - .01, -.01, .08, b - .02, .02, 1.86, m, .006)
        for z in (1.62, 1.66, 1.7, 1.74, .22, .26, .3):
            box(b / 2 - .01, -.021, z, .2, .006, .012, d, 0)
        box(b - .06, -.028, 1.0, .025, .025, .11, metall('#d5d8dc', .3), .005); box(b / 2 - .01, -.022, 1.42, .11, .005, .07, mat('#f6ecd2', .6), 0); text(str(nr), b / 2 - .01, -.026, 1.455, .06, '#2a2430', extrude=.0005, font=FN)
    bau(t, -b / 2 + .005, -.472, 0, -offen)


def stuhl(c='#b5703a', sitz='#c9853f'):
    h, q = mat(c, .5, wood=True), mat(sitz, .5, wood=True)
    box(0, 0, .43, .42, .42, .035, q, .014)
    for x in (-.17, .17):
        box(x, -.17, 0, .035, .035, .44, h, .008); tube([(x, .18, 0), (x, .185, .45), (x * .97, .23, .9)], .019, h); box(x, 0, .2, .02, .36, .025, h, .005)
    for z in (.6, .74, .86):
        box(0, .2 + (z - .45) * .1, z, .33, .018, .06, h, .008)
    box(0, -.17, .26, .33, .02, .025, h, .005)


def tisch(v):
    hol = ah.holz('#c88a4e', '#a76a36', 'x', .42, .5)
    l, b = 2.8, .92
    ah.kisten([(0, -b / 2 + (i + .5) * b / 5, .71, l, b / 5 - .004, .042) for i in range(5)], hol, .006)
    h2 = mat('#8a5530', .55, wood=True)
    for s in (-1, 1):
        box(0, s * .36, .62, l - .3, .035, .09, h2, .006)
        for q in (-1, 1):
            box(s * (l / 2 - .14), q * .36, 0, .085, .085, .71, h2, .012)
        box(s * (l / 2 - .14), 0, .62, .035, .7, .09, h2, .006)
    z = .752
    def becher(c, x, y, r=0):
        bau(lambda: (cyl(0, 0, 0, .04, .095, mat(c, .3), r2=.043, bevel=.006), cyl(0, 0, .088, .036, .004, mat('#4a2c1c', .2)), tube([(.038, 0, .075), (.07, 0, .07), (.07, 0, .03), (.04, 0, .022)], .007, mat(c, .3))), x, y, z, r)
    becher('#c4433a', -.9, .2, 40); becher('#4f86a8', .35, -.27, 200); becher('#e8b04a', 1.12, .22, 100)
    # Serviettenhalter, Salz, Senf, Kartenspiel, Zeitung
    box(.05, .06, z, .15, .07, .012, metall('#d5d8dc', .3), .003); [box(.05, .06 + s * .032, z, .15, .004, .1, metall('#d5d8dc', .3), .002) for s in (-1, 1)]; ah.kisten([(.05, .038 + i * .0045, z + .012, .13, .003, .125 + .004 * (i % 3)) for i in range(11)], mat('#fffaf0', .95), 0)
    for x, c in ((.2, '#fffaf0'), (.26, '#4a4048')):
        cyl(x, .1, z, .022, .06, mat('#dfe8ea', .15), r2=.018, bevel=.004); cyl(x, .1, z + .06, .02, .018, mat(c, .4), r2=.012, bevel=.004)
    cyl(-.12, .12, z, .032, .13, mat('#e3b52c', .4), r2=.026, bevel=.01); cyl(-.12, .12, z + .13, .012, .05, mat('#c4433a', .4), r2=.004)
    if v == 'mia':
        r = random.Random(5)
        for x, y in ((-.95, -.26), (-.05, -.28), (.9, -.26), (-.75, .27), (.5, .28)):
            cyl(x, y, z, .075, .01, mat('#f7efdc', .3), r2=.115, bevel=.003); cyl(x, y, z + .008, .1, .004, mat('#c4433a', .4)); cyl(x, y, z + .011, .092, .004, mat('#fffaf0', .3))
            cyl(x + .19, y + .06, z, .03, .11, mat('#bfe0e6', .08), r2=.036); bau(lambda: box(0, 0, 0, .1, .1, .004, mat('#fffaf0', .95), 0), x - .18, y, z, r.uniform(-12, 12))
        for x in (-.35, .2 + .45):
            cyl(x, .02, z, .038, .2, mat('#3f7f5a', .12), bevel=.01); cyl(x, .02, z + .2, .036, .07, mat('#3f7f5a', .12), r2=.014); cyl(x, .02, z + .1, .0385, .06, mat('#f2b63c', .8)); cyl(x, .02, z + .27, .015, .012, metall('#e0b45a'))
    else:
        for i, (x, y, a) in enumerate(((-.42, -.1, 10), (-.33, -.14, -14), (-.36, -.02, 30), (-.5, -.2, 50))):
            bau(lambda: (box(0, 0, 0, .063, .09, .0015, mat('#fffaf0', .6), 0), box(0, 0, .0016, .05, .076, .0006, mat(('#c4433a', '#3f6fa8')[i % 2], .6), 0)), x, y, z + i * .0012, a)
        box(-.55, .05, z, .064, .092, .018, mat('#c4433a', .6), .003); bau(lambda: zeitung(.3, .4, seed=3), .75, -.05, z, 12)


def pendel_(x, y, z, r=.27, watt=60, c='#a8241d', an=6):
    """Fabriklampe mit Emailleschirm."""
    V, n = [], 40
    for q, h in ((.05, .23), (.07, .17), (.55, .1), (.93, .03), (1., 0)):
        V += [(q * r * math.cos(i / n * 6.283), q * r * math.sin(i / n * 6.283), h) for i in range(n)]
    F_ = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(4) for i in range(n)]
    k = K('schirm'); g = k.n('NewGeometry'); k.l(k.mix(g.outputs['Backfacing'], rgb('#fff4dc'), rgb(c)), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .3; k.b.inputs['Coat Weight'].default_value = .6
    k.l(k.r('MULTIPLY', k.r('SUBTRACT', 1., g.outputs['Backfacing']), .5), k.b.inputs['Emission Strength']); k.b.inputs['Emission Color'].default_value = rgb('#ffe0a8')
    o = ah.netz([(x + a, y + b, z + h) for a, b, h in V], F_, k.m, True); o.visible_shadow = False
    s = ball(x, y, z + .06, .07, mat('#fff0c8', emit=an), sub=3); s.visible_shadow = False
    cyl(x, y, z + .22, .03, .07, metall('#d9a94a', .3)); tube([(x, y, z + .28), (x, y, HH)], .007, '#2b2f35')
    if watt:
        l = bpy.data.lights.new('spot', 'AREA'); l.shape, l.size, l.energy, l.color = 'DISK', r * 1.7, watt, rgb('#ffe6c4')[:3]
        o = bpy.data.objects.new('spot', l); o.location = (x, y, z - .02); bpy.context.scene.collection.objects.link(o)


def regal(v):
    """Schwerlastregal an der Rueckwand links hinter dem Fahrzeug."""
    m = lack('#4a6a86', .5, .2); r = random.Random(8)
    for x in (-1.0, 1.0):
        for y in (-.05, -.5):
            box(x, y, 0, .05, .05, 2.3, m, .004)
    for z in (.18, .78, 1.38, 1.98):
        box(0, -.275, z, 2.0, .5, .035, mat('#a98256', .7, wood=True), .004)
        q = -.86
        while q < .85:
            t = r.random()
            if t < .55:
                bau(lambda: schlauchrolle(r.choice(('#e6dcc0', '#e6dcc0', '#d9644a', '#e8c860'))), q, -.27, z + .035, 90 + r.uniform(-6, 6)); q += .13
            elif t < .8:
                w, h = r.uniform(.28, .4), r.uniform(.2, .34); box(q + w / 2 - .04, -.28, z + .035, w, .36, h, lack(r.choice(('#c4433a', '#d8a23a', '#4f7f5a', '#5a6a7a')), .45, .3), .02); q += w + .05
            else:
                cyl(q + .08, -.28, z + .035, .09, r.uniform(.2, .34), mat(r.choice(('#d3271f', '#dfe3e8', '#3f6fa8')), .35), bevel=.015); q += .22


def kuechenzeile(v):
    """Kleine Kueche unter dem Fenster der rechten Wand (Vorderseite -y, Rueckseite y 0, 2.0 breit)."""
    fr = lack('#5f8f86', .45, .3)
    box(0, -.29, .08, 2.0, .56, .8, lack('#4f7c74', .5, .2), .006); box(0, -.3, 0, 1.96, .5, .09, mat('#3a3a40', .8), 0)
    for i in range(4):
        x = -.75 + i * .5; box(x, -.575, .13, .47, .02, .52, fr, .008); box(x, -.575, .68, .47, .02, .17, fr, .008); box(x, -.595, .76, .13, .018, .02, metall('#d9a94a', .3), .005); box(x + .17 * (1 if i % 2 == 0 else -1), -.595, .5, .02, .018, .1, metall('#d9a94a', .3), .005)
    box(0, -.3, .88, 2.06, .62, .04, ah.holz('#b9804a', '#96602f', 'x', .4, .4), .008)
    z = .92
    box(-.62, -.3, z - .012, .5, .4, .016, metall('#d5d8dc', .3), .02); box(-.62, -.3, z - .008, .42, .32, .014, mat('#5a6066', .3, .7), .03); tube([(-.62, -.1, z), (-.62, -.1, z + .26), (-.62, -.14, z + .3), (-.62, -.22, z + .3), (-.62, -.25, z + .24)], .013, metall('#dfe3e8', .12))
    # Kaffeemaschine, Kanne, Becher, Dose, Handtuch
    box(.55, -.26, z, .24, .28, .05, mat('#2a2a2e', .4), .012); box(.55, -.16, z, .24, .1, .36, mat('#2a2a2e', .4), .02); box(.55, -.26, z + .27, .24, .28, .1, lack('#c4433a', .3), .02); cyl(.55, -.3, z + .05, .07, .13, mat('#5a3420', .1), r2=.055, bevel=.01); box(.62, -.408, z + .3, .02, .01, .02, mat('#ff5a2c', emit=4), 0)
    for i, c in enumerate(('#4f86a8', '#f0e2c4', '#e8b04a')):
        cyl(.84 + (i % 2) * .09, -.2 - i * .08, z, .038, .09, mat(c, .3), bevel=.005)
    cyl(.18, -.18, z, .06, .18, mat('#d8a23a', .4), bevel=.01); cyl(.18, -.18, z + .18, .062, .02, metall('#e6e8ec'), bevel=.004); cyl(.02, -.2, z, .05, .13, mat('#c4433a', .4), bevel=.01)
    tuch(lambda u, q: (-.2 + u * .26, -.607 - .012 * math.sin(u * 9), .86 - q * .36), 10, 3, mat('#e9dcc0', .95, noise=.2, noise_scale=20))


def hallenwaende(v):
    innen = putz('#eadcc0', '#dccaa6', .4, rough=.85); kac = mauer(.2, .2, '#f3ead2', '#ece0c2', '#b7a98c', 0., .16, .5, .006, dreck=.12, coat=.4); br = lack('#8f2a22', .3, .6, .1)
    aus = putz('#e8d3a8', '#d9bf90', .55, True, .1)
    t0, t1, m0, m1 = TX - TB_ / 2, TX + TB_ / 2, MX - .5, MX + .5
    with grp('vorn'):
        wand(X0 - .3, X1 + .3, 0, HH, aus, [(t0, t1, 0, THO), (m0, m1, 0, 2.07)], t=.19)
        wand(X0, X1, .19, HH, innen, [(t0, t1, 0, THO), (m0, m1, 0, 2.07)], t=.01)
        for a, b in stuecke(X0, X1, [(TX, TB_), (MX, 1.0)]):
            box((a + b) / 2, .207, 0, b - a, .014, 1.5, kac, 0); box((a + b) / 2, .21, 1.5, b - a, .022, .07, br, .006); box((a + b) / 2, .212, 0, b - a, .026, .12, br, .006)
        for x in (t0 + .0, t1 - .0):
            box(x, .1, 0, .06, .24, THO, lack('#7d7f84', .5, .2), .008)
        box(TX, .1, THO - .03, TB_ + .06, .24, .06, lack('#7d7f84', .5, .2), .008)
    loch('tuer', MX, .15, 180, '#3f7f72', '#4f9385', 'fenster')
    q = mat('#cfe6ec', .15, emit=.06).node_tree.nodes.get('Principled BSDF'); c, e = {'mo': ('#d9bd86', .25), 'mi': ('#a9b8bf', .15), 'mia': ('#2c3a66', .15), 'do': ('#77848e', .1), 'gruen': ('#c9cbc0', .2)}[v]   # Scheiben der Mannschaftstuer
    q.inputs['Base Color'].default_value = q.inputs['Emission Color'].default_value = rgb(c); q.inputs['Emission Strength'].default_value = e
    with grp('hinten'):
        box((X0 + X1) / 2, Y1 + .1, 0, X1 - X0 + .6, .2, HH, innen, 0); box((X0 + X1) / 2, Y1 - .007, 0, X1 - X0, .014, 1.5 if False else 1.2, kac, 0); box((X0 + X1) / 2, Y1 - .011, 1.2, X1 - X0, .022, .07, br, .006); box((X0 + X1) / 2, Y1 - .013, 0, X1 - X0, .026, .12, br, .006)
    fy0, fy1, fz0, fz1 = 1.75, 3.95, 1.3, 2.65
    with grp('rechts'):
        wand(Y0, Y1, X1, HH, innen, [(fy0, fy1, fz0, fz1)], t=.2, achse='y')
        box(X1 - .007, (Y0 + Y1) / 2, 0, .014, Y1 - Y0, 1.2, kac, 0); box(X1 - .011, (Y0 + Y1) / 2, 1.2, .022, Y1 - Y0, .07, br, .006); box(X1 - .013, (Y0 + Y1) / 2, 0, .026, Y1 - Y0, .12, br, .006)
        w = mat('#fbf0d8', .5); gl = scheibe('#e6efef', .04)
        box(X1 + .1, (fy0 + fy1) / 2, fz0 - .02, .06, fy1 - fy0, .07, w, .006); box(X1 + .1, (fy0 + fy1) / 2, fz1 - .06, .06, fy1 - fy0, .07, w, .006); box(X1 - .05, (fy0 + fy1) / 2, fz0 - .05, .26, fy1 - fy0 + .12, .045, w, .01)
        for i in range(4):
            box(X1 + .1, fy0 + .03 + i * (fy1 - fy0 - .06) / 3, fz0, .06, .06, fz1 - fz0, w, .006)
        box(X1 + .1, (fy0 + fy1) / 2, fz0 + .88, .04, fy1 - fy0, .035, w, .004)
        flaeche([[(X1 + .1, fy0, fz0), (X1 + .1, fy1, fz0), (X1 + .1, fy1, fz1), (X1 + .1, fy0, fz1)]], gl)
    with grp('links'):
        box(X0 - .1, (Y0 + Y1) / 2, 0, .2, Y1 - Y0, HH, innen, 0); box(X0 + .007, (Y0 + Y1) / 2, 0, .014, Y1 - Y0, 1.2, kac, 0); box(X0 + .011, (Y0 + Y1) / 2, 1.2, .022, Y1 - Y0, .07, br, .006)
    # Decke mit Traegern
    with grp('decke'):
        dm = putz('#ece2cd', '#ddd0b4', .1, rough=.9)
        lochdecke(X0, X1, Y0, Y1, PX, PY, PR, HH, HH + .3, dm)
        tr = lack('#8b9296', .5, .1, .1)
        for y in (1.6, 3.4, 5.2, 7.7):
            box((X0 + X1) / 2, y, HH - .16, X1 - X0, .1, .16, tr, .004); box((X0 + X1) / 2, y, HH - .18, X1 - X0, .2, .025, tr, .003)
        for x, c in ((-1.5, '#c4433a'), (-1.35, '#8f949a')):
            tube([(x, Y0, HH - .26), (x, Y1, HH - .26)], .035 if c == '#c4433a' else .022, lack(c, .4, .3))
    # Boden
    box((X0 + X1) / 2, (Y0 + Y1) / 2 - .1, -.12, X1 - X0 + .2, Y1 - Y0 + .2, .12, hallenboden(), 0)
    ge = K('linie'); f = ge.rampe(ge.rauschen(7, 7), (.47, 1.), (.53, 0.)); ge.l(ge.mix(f, rgb('#8d8069'), rgb('#e3b52c')), ge.b.inputs['Base Color']); ge.b.inputs['Roughness'].default_value = .35
    for x in (TX - 1.62, TX + 1.62):
        box(x, 4.8, .0006, .09, 8.4, .001, ge.m, 0)
    box(TX, 9.0, .0006, 3.33, .09, .001, ge.m, 0)
    gi = mat('#4a4d52', .5, .6)                                          # Rinne am Tor
    box(TX, .55, .0004, TB_, .2, .001, mat('#1c1d20', .9), 0); ah.kisten([(TX - TB_ / 2 + .04 + i * .08, .55, .001, .03, .2, .006) for i in range(int(TB_ / .08))], gi, 0)


def torblatt(v):
    """Falttor, vier Fluegel, oben Fenster, geschlossen. Aussen laeuft der blaue Strich darueber."""
    m, m2 = lack('#a8241d', .42, .5, .6, st=True), lack('#8f1d18', .5, .3, .6, st=True); gl = scheibe('#dfe9e9', .05); sw = metall('#b9bec4', .35)
    w = TB_ / 4
    with grp('tor'):
        for i in range(4):
            x = TX - TB_ / 2 + (i + .5) * w; b = w - .012
            for dx in (-b / 2 + .055, b / 2 - .055):
                box(x + dx, .11, .03, .11, .06, THO - .08, m, .006)
            for z0, z1 in ((.03, .2), (1.38, 1.5), (2.52, 2.86), (3.34, THO - .05)):
                box(x, .11, z0, b - .2, .056, z1 - z0, m, .004)
            ah.kisten([(x - (b - .22) / 2 + (j + .5) * (b - .22) / 6, .112, .2, (b - .22) / 6 - .005, .036, 1.18) for j in range(6)], m2, .004)
            box(x, .112, 2.86, b - .2, .03, .5, m2, .004)
            flaeche([[(x - b / 2 + .1, .11, 1.5), (x + b / 2 - .1, .11, 1.5), (x + b / 2 - .1, .11, 2.52), (x - b / 2 + .1, .11, 2.52)]], gl)
            box(x, .11, 1.5, .025, .04, 1.02, m, .003); box(x, .11, 1.99, b - .2, .04, .025, m, .003)
            for z in (.35, 1.75, 3.1):
                for y in (.076, .146):
                    box(x - w / 2, y, z, .16, .012, .1, sw, .004) if i else None
        for y, s in ((.06, -1), (.16, 1)):
            box(TX + .09, y, 1.02, .03, .03, .24, sw, .008); box(TX - .09, y, 1.02, .03, .03, .24, sw, .008)
        for s in (-1, 1):
            box(TX + s * 1.35, .1, 0, .9, .07, .035, mat('#1e1e22', .9), .01)
    # Schild am Tor aussen (klein, unten): Ausfahrt freihalten
    box(TX - 1.35, .068, .72, .52, .012, .3, lack('#f3ead2', .4, .5, .2), .006); text('AUSFAHRT', TX - 1.35, .06, .925, .1, '#a8241d', extrude=.001, font=FN); text('FREIHALTEN', TX - 1.35, .06, .81, .085, '#a8241d', extrude=.001, font=FN)


def einrichtung(v):
    me = metall('#d9a94a', .25)
    # ---- Rueckwand: Ablage, Telefon, Glocke, Uhr, Spinde, Regal
    ax0, ax1 = 1.0, 4.25
    hol, fr = ah.holz('#b9804a', '#96602f', 'x', .4, .4), lack('#8f2a22', .4, .4, .3)
    box((ax0 + ax1) / 2, Y1 - .25, .08, ax1 - ax0, .46, .78, lack('#7a231d', .5, .2), .006); box((ax0 + ax1) / 2, Y1 - .25, 0, ax1 - ax0 - .06, .4, .09, mat('#3a3a40', .8), 0); box((ax0 + ax1) / 2, Y1 - .26, .86, ax1 - ax0 + .08, .54, .045, hol, .01)
    n = 6; w = (ax1 - ax0) / n
    for i in range(n):
        x = ax0 + (i + .5) * w; box(x, Y1 - .487, .13, w - .03, .02, .68, fr, .01); box(x, Y1 - .5, .21, w - .15, .012, .5, lack('#a83028', .4, .4, .3), .008); box(x + (w / 2 - .07) * (1 if i % 2 == 0 else -1), Y1 - .515, .5, .02, .02, .1, me, .006)
    z = .905
    bau(telefon, 1.42, Y1 - .27, z, 14)
    box(1.42, Y1 - .27, z - .002, .34, .3, .006, mat('#4f6f5a', .95), .004); bau(lambda: (box(0, 0, 0, .15, .21, .012, mat('#fffaf0', .9), .002), box(0, .09, .012, .15, .03, .004, mat('#c4433a', .7), 0)), 1.12, Y1 - .3, z, -12); bau(lambda: tube([(0, 0, 0), (.15, 0, 0)], .004, '#e8b04a'), 1.06, Y1 - .36, z + .019, 24)
    cyl(4.05, Y1 - .2, z, .055, .2, mat('#c4433a', .4), bevel=.01); [tube([(4.05, Y1 - .2, z + .1), (4.05 + dx, Y1 - .2 + dy, z + .33)], .005, c) for dx, dy, c in ((.05, 0, '#e8b04a'), (-.04, .02, '#3f6fa8'), (.0, -.05, '#4f7f5a'))]
    bau(lambda: alarmglocke(v), .55, Y1, 2.85); 
    # rote Rundumleuchte ueber der Glocke
    cyl(.12, Y1 - .09, 2.76, .08, .03, mat('#3a3c42', .5), bevel=.006); cyl(.12, Y1 - .09, 2.79, .066, .15, gluehen('#ff2a1c', 9 if v == 'do' else .15, '#b80d08'), r2=.055, bevel=.025); box(.12, Y1 - .05, 2.7, .05, .1, .06, mat('#3a3c42', .5), .006)
    if v == 'do':
        point(.12, Y1 - .3, 2.9, 24, '#ff3a24', .08)
    h_, mi_ = {'mo': (8, 20), 'mi': (14, 25), 'mia': (19, 10), 'do': (16, 0), 'gruen': (18, 40)}[v]
    bau(lambda: uhr(.2, '#8a4b24', h_, mi_), .42, Y1, 2.1)
    for i in range(4):
        bau(lambda: spind(('#7f9aa8', '#7f9aa8', '#c4574a', '#7f9aa8')[i], i + 1, 24 if i == 1 else 0), 4.62 + .425 * i, Y1, 0)
    for x, c, w_, h__ in ((4.7, '#a98256', .5, .3), (5.35, '#c4433a', .36, .26)):
        box(x, Y1 - .24, 1.965, w_, .34, h__, mat(c, .8, noise=.1), .015)
    bau(lambda: regal(v), -4.9, Y1, 0); bau(lambda: regal(v), -2.6 + .05, Y1, 0)
    # Dienstplan, Stadtplan, Feuerloescher
    def plan():
        box(0, -.012, 0, .72, .024, .54, mat('#a87848', .9, noise=.25, noise_scale=30), .008)
        r = random.Random(4)
        for x, q, c in ((-.2, .1, '#fffaf0'), (.06, .14, '#fdf0c0'), (.24, .07, '#fffaf0'), (.02, .02, '#f6d9d0')):
            bau(lambda: (box(0, -.026, 0, .16, .003, .22, mat(c, .9), 0), [box(-.01, -.0285, .19 - i * .025, r.uniform(.08, .13), .001, .007, mat('#8d8a99', .9), 0) for i in range(7)], ball(0, -.034, .21, .009, mat('#c4433a', .4), sub=2)), x, 0, q, 0, 1, (0, r.uniform(-5, 5)))
    bau(plan, -.5, Y1, 1.55)
    cyl(-.95, Y1 - .13, .35, .085, .45, lack('#d3271f', .25), bevel=.03); cyl(-.95, Y1 - .13, .8, .03, .06, mat('#2a2a2e', .5)); tube([(-.95, Y1 - .16, .84), (-.85, Y1 - .2, .78), (-.84, Y1 - .2, .5)], .012, '#2a2a2e')
    # ---- rechte Wand: Haken, Helme, Jacken, Bank, Stiefel
    with grp('haken'):
        r = random.Random(2)
        a0, a1 = HAKEN[0][1] - .32, HAKEN[-1][1] + .32
        box(X1 - .035, (a0 + a1) / 2, 1.9, .045, a1 - a0, .15, mat('#8a5530', .5, wood=True), .012); box(X1 - .15, (a0 + a1) / 2, 2.36, .3, a1 - a0, .03, mat('#8a5530', .5, wood=True), .008)
        for y in (a0 + .1, (a0 + a1) / 2, a1 - .1):
            box(X1 - .1, y, 2.2, .16, .03, .16, mat('#8a5530', .5, wood=True), .006)
        for i, (x, y, z) in enumerate(HAKEN):
            box(X1 - .062, y - .2, 1.935, .006, .11, .075, mat('#f6ecd2', .6), .002); bau(lambda: text(str(i + 1), 0, 0, 0, .065, '#2a2430', extrude=.0006, font=FN), X1 - .067, y - .2, 1.972, -90)
            if i == LEER:
                continue
            bau(haken_, X1 - .058, y, z, -90)
            bau(lambda: helm_(ROTL if i != 5 else '#f0e8d4'), X1 - .125, y + r.uniform(-.015, .015), 1.885, -90 + r.uniform(-7, 7), 1, (66 + r.uniform(-4, 4), r.uniform(-4, 4)))
            bau(haken_, X1 - .058, y, 1.72, -90); bau(lambda: jacke(i, i * 3 + 1), X1 - .15, y, 1.71, -90 + r.uniform(-5, 5), 1, (r.uniform(0, 2), r.uniform(-2, 2)))
            bau(lambda: stiefelhose(i), X1 - .28, y, 0, -90 + r.uniform(-10, 10))
        for i, (c, w_) in enumerate((('#d8a23a', .3), ('#4f7f5a', .36), ('#c4433a', .28), ('#5a6a7a', .34))):
            box(X1 - .16, 5.0 + i * .95, 2.39, .24, w_, .2, lack(c, .45, .3), .02)
    bau(lambda: bank(1.9), 5.15, 6.45, 0, 90)
    # ---- rechte Wand vorn: Kueche, Stadtplan
    bau(lambda: kuechenzeile(v), X1, 2.85, 0, -90)
    bau(lambda: stadtplan(), X1, 4.42 - .02, 1.5, -90)
    # Kuehlschrank in der Ecke
    def kuehl():
        m = lack('#f0e4c8', .28, .8, .2); box(0, -.3, .04, .62, .58, 1.5, m, .06); box(0, -.6, .06, .6, .04, 1.05, m, .03); box(0, -.6, 1.13, .6, .04, .4, m, .03); box(-.24, -.635, .82, .03, .03, .22, metall(), .01); box(-.24, -.635, 1.16, .03, .03, .14, metall(), .01)
        bau(lambda: bild(0, 0, 0, .16, .13, 1, '#c4433a'), .08, -.62, .78, 0); ball(.2, -.625, .98, .014, '#3f6fa8', sub=2); box(.05, -.33, 1.54, .4, .3, .16, mat('#c9a06a', .9), .01)
    bau(kuehl, X1, 1.1, 0, -90)
    # ---- Tisch
    with grp('tisch'):
        bau(lambda: tisch(v), TIX, TIY, 0, 0)
        for i, (x, y, rot, c) in enumerate(STUEHLE):
            bau(lambda: stuhl(('#8a5530', '#8a5530', '#8a5530', '#4f7f72', '#8a5530', '#a8413a', '#8a5530', '#8a5530')[i]), x, y, 0, rot + c)
        pendel_(TIX, TIY, 2.2, .3, 26 if v == 'mia' else 14)
    # ---- Vorderwand innen: Heizkoerper, Schirmstaender, Matte
    def heiz():
        m = lack('#efe2c4', .35, .5, .2)
        for i in range(9):
            box(-.4 + i * .1, -.11, .14, .06, .12, .62, m, .028)
        tube([(-.45, -.11, .2), (-.6, -.11, .2), (-.6, -.11, 0)], .014, m)
    bau(heiz, .2 - .35, Y0, 0, 180)
    box(MX, .72, .001, 1.05, .62, .014, mat('#5a4a40', 1, noise=.35, noise_scale=60), .005)
    cyl(2.15, .42, 0, .13, .5, lack('#3f6fa8', .4, .3), r2=.15, bevel=.01); [(tube([(2.15, .42, .1), (2.15 + dx, .42 + dy, .78)], .008, '#3a2a22'), cyl(2.15 + dx * .7, .42 + dy * .7, .25, .035, .42, stoffmat(c), r2=.012)) for dx, dy, c in ((.07, .03, '#c4433a'), (-.05, .06, '#2f3f5a'))]
    bau(lambda: bild(0, 0, 0, .5, .38, 1), 3.2, Y0 + .015, 1.75, 180); bau(lambda: bild(0, 0, 0, .34, .42, 2, '#5a3a22'), 3.85, Y0 + .015, 1.72, 180); bau(lambda: bild(0, 0, 0, .44, .34, 3), 4.5, Y0 + .015, 1.78, 180)
    def schluessel():
        box(0, -.02, 0, .62, .04, .4, mat('#8a5530', .5, wood=True), .01); r = random.Random(6)
        for z in (.13, .3):
            for i in range(7):
                x = -.24 + i * .08; cyl(x, -.05, z, .004, .025, me, rot=(90, 0, 0)); ball(x, -.05, z - .035, .02, mat(('#c4433a', '#3f6fa8', '#e8b04a', '#4f7f5a')[r.randrange(4)], .5), scale=(1, .3, 1.3), sub=2); box(x, -.052, z - .1, .008, .004, .055, me, 0)
    bau(schluessel, .28, Y0, 1.72, 180)
    def wandhydrant():
        box(0, -.09, 0, .72, .18, .78, lack('#c4261f', .3, .8, .1), .015); box(0, -.185, .04, .64, .012, .7, lack('#d8362c', .28, .8, .1), .008); walze(0, -.2, .4, .22, .02, mat('#f4ead6', .4), 'y', .004); bau(lambda: tube([(math.cos(a) * (.05 + a * .0055), 0, math.sin(a) * (.05 + a * .0055)) for a in [i * .3 for i in range(84)]], .009, ROTL), 0, -.212, .4); box(.27, -.2, .34, .025, .02, .12, me, .006)
    bau(wandhydrant, -.72, Y0 + .02, 1.62, 180)
    # Eimer, Besen, Schlauch am Boden neben dem Fahrzeug
    cyl(-1.0, 8.75, 0, .13, .27, metall('#c6cacf', .35), r2=.165, bevel=.004); tube([(-1.165, 8.75, .26), (-1.1, 8.7, .1), (-.9, 8.7, .1), (-.835, 8.75, .26)], .005, me)
    for i in range(3):
        bau(lambda: schlauchrolle(('#e6dcc0', '#d9644a', '#e6dcc0')[i]), -.72 + i * .11, 8.92, 0, 90 + i * 3)
    for i in range(5):                                                   # Schlauch haengt an der linken Wand zum Trocknen
        y = 2.0 + i * .5; tube([(X0 + .06, y - .06, .5), (X0 + .1, y - .05, 2.4), (X0 + .1, y, 2.5), (X0 + .1, y + .05, 2.4), (X0 + .06, y + .06, .35)], .03, stoffmat(('#e6dcc0', '#d9644a')[i % 2]))
    # Pendellampen
    for x, y in ((.2, 3.1), (-.55, 6.6), (4.6, 6.7), (2.9, 7.7), (-5.4, 4.6)):
        pendel_(x, y, 3.05, .3, 0)


STUEHLE = [(TIX - .95, TIY - .72, 180, 3), (TIX - .02, TIY - .74, 180, -5), (TIX + .92, TIY - .7, 180, 2), (TIX - .8, TIY + .74, 0, 4), (TIX + .45, TIY + .72, 0, -4), (TIX - 1.72, TIY, 90, 0)]


def bank(l):
    h = mat('#b5703a', .5, wood=True); m = lack('#3f4a52', .5, .2)
    for i in range(4):
        box(0, -.15 + i * .1, .42, l, .09, .035, h, .01)
    for s in (-1, 1):
        for y in (-.15, .15):
            box(s * (l / 2 - .15), y, 0, .045, .045, .42, m, .005)
        box(s * (l / 2 - .15), 0, .38, .045, .34, .04, m, .005)


def stadtplan():
    """Plan ohne Schrift: Fluss, Strassen, vier Punkte an der Biegung."""
    box(0, -.012, 0, .8, .024, .62, mat('#8a5530', .5, wood=True), .01); box(0, -.026, .03, .74, .004, .56, mat('#f3e6c4', .8, noise=.06), 0)
    for i in range(6):
        box(-.3 + i * .12, -.029, .05, .006, .001, .5, mat('#cdb98a', .9), 0)
    for i in range(4):
        box(0, -.029, .12 + i * .11, .7, .001, .006, mat('#cdb98a', .9), 0)
    tube([(-.35 + i * .05, -.03, .42 + .08 * math.sin(i * .55)) for i in range(15)], .011, mat('#5a9ac0', .6)).scale = (1, .15, 1)
    for i in range(4):
        ball(-.2 + i * .13, -.034, .42 + .08 * math.sin((3 + i * 2.6) * .55), .011, mat('#c4433a', .4), sub=2)


# ================================================================ Draussen
def boden_z(x, y):
    """Hofhoehe: bis y -3.2 z = 0, danach bis y -6 auf -.15 (Strasse)."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    return -.15 * ah.sm(3.2, 6.0, -y) + .011 * ah.fbm(x * .9, y * .9, 5, 3) * ah.sm(.05, .5, -y)


def draussen(v):
    nah = {'mo': (-.0035, None), 'mi': (-.001, -.125), 'mia': (-.001, -.125), 'do': (.0005, -.03), 'gruen': (-.003, -.1)}[v]
    x = np.linspace(-26, 26, 420); y = np.concatenate([np.linspace(.12, -7, 130), np.linspace(-7.1, -20, 60)]); X, Y = np.meshgrid(x, y); n, m = len(x), len(y)
    F_ = np.array([(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for j in range(m - 1) for i in range(n - 1)])
    k = K('hof'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0])
    t = k.n('TexBrick', offset=.5); v2 = k.n('CombineXYZ'); k.l(k.r('ADD', p.outputs[0], 50.), v2.inputs[0]); k.l(k.r('ADD', p.outputs[1], 50.), v2.inputs[1]); k.l(v2.outputs[0], t.inputs['Vector'])
    for a, q in (('Scale', 1.), ('Mortar Size', .006), ('Mortar Smooth', .2), ('Brick Width', .24), ('Row Height', .16)):
        t.inputs[a].default_value = q
    for a, q in (('Color1', '#77706a'), ('Color2', '#8d827a'), ('Mortar', '#4a4642')):
        t.inputs[a].default_value = rgb(q)
    asph = k.rampe(k.rauschen(60, 4), (.3, '#47484c'), (.7, '#606166')); ist = k.r('LESS_THAN', p.outputs[1], -6.05)
    col = k.mix(ist, t.outputs[0], asph)
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(.7, 6), (.4, 0.), (.7, 1.)), .45), col, rgb('#38342f')); k.l(col, k.b.inputs['Base Color'])
    k.l(k.rampe(k.rauschen(.6, 6), (.38, .16), (.62, .5)), k.b.inputs['Roughness']); k.b.inputs['Specular IOR Level'].default_value = .6
    b = k.n('Bump', invert=True); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .006; k.l(k.r('ADD', k.r('MULTIPLY', t.outputs[1], k.r('SUBTRACT', 1., ist)), k.r('MULTIPLY', k.rauschen(35, 3), .4)), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal'])
    ah.roh(np.stack([X, Y, boden_z(X, Y)], -1).reshape(-1, 3), F_, k.m, 4, 'hof', True)
    # Wasser: flache Haut je Hoehenlage, darauf der Wasserstand
    basis = -.15 * ah.sm(3.2, 6.0, -Y); W = basis + nah[0]
    if nah[1] is not None:
        W = np.maximum(W, nah[1])
    q = K('wasser'); q.b.inputs['Base Color'].default_value = rgb('#59666c' if v != 'mia' else '#2c3550'); q.b.inputs['Roughness'].default_value = .04; q.b.inputs['Specular IOR Level'].default_value = .9; q.b.inputs['Alpha'].default_value = .62 if v == 'do' else .5
    b = q.n('Bump'); b.inputs['Strength'].default_value = .25 if v == 'do' else .1; b.inputs['Distance'].default_value = .02; q.l(q.rauschen(4.5 if v == 'do' else 9, 3), b.inputs['Height']); q.l(b.outputs[0], q.b.inputs['Normal'])
    w = ah.roh(np.stack([X, Y, W], -1).reshape(-1, 3), F_, q.m, 4, 'wasser', True); w.visible_shadow = False
    box(0, -6.0, -.14, 52, .16, .11, mat('#a49a8c', .8, noise=.2), .015) if v != 'x' else None
    fassade(v)
    box(0, 32, -.3, 140, 64, .25, mat('#6f8a58', .95, noise=.3, noise_scale=1.2), 0); box(-46, -8, -.32, 40, 60, .2, mat('#6f8a58', .95, noise=.3, noise_scale=1.2), 0); box(46, -8, -.32, 40, 60, .2, mat('#6f8a58', .95, noise=.3, noise_scale=1.2), 0)
    r = random.Random(12)
    for i in range(34):
        a = math.radians(-12 + i * 6.2); ball(48 * math.cos(a), 6 + 38 * math.sin(a), r.uniform(1.0, 2.4), r.uniform(3.4, 5.2), mat(('#5f7f64', '#6a8a6a', '#567660')[i % 3], .95, noise=.3), lumpy=.25, sub=3)
    for lx_, ly_ in ((-8.2, -13.1), (.1, -13.1), (8.5, -13.1), (6.9, -5.75)):
        eis = metall('#3a4240', .45); cyl(lx_, ly_, -.12, .11, .5, eis, r2=.06); cyl(lx_, ly_, .3, .045, 3.0, eis); cyl(lx_, ly_, 3.3, .1, .36, mat('#ffe6b0', .4, emit=5 if v in ('mia', 'do') else .6), r2=.17); cyl(lx_, ly_, 3.66, .24, .16, eis, r2=.03)
        if v in ('mia', 'do'):
            point(lx_, ly_ + (.5 if ly_ < -10 else -.5), 3.3, 110 if v == 'mia' else 45, '#ffcf8c', .15)
    # Nachbarn rechts und links, gegenueber
    for x0, x1, h, c, d in ((-19, -11.2, 6.4, '#d9a070', '#8a4a38'), (11.4, 18.5, 6.0, '#b8c4a0', '#7a4a3c')):
        nachbar(x0, x1, .6, h, c, d, v)
    r = random.Random(3)
    def gegen():
        for x0, x1, h, c, d in ((-21, -13.5, 6.2, '#e0bc88', '#8a4a38'), (-13.3, -6.2, 6.9, '#b9c8c4', '#5f5560'), (-6.0, .8, 6.1, '#e2a686', '#8a4a38'), (1.0, 8.4, 6.6, '#e6d3a0', '#6a4a40'), (8.6, 16, 6.0, '#c3b2c0', '#8a4a38')):
            nachbar(x0, x1, 0, h, c, d, v)
    bau(gegen, 0, -14.6, -.13, 180)
    box(0, -13.6, -.14, 52, 2.0, .08, mat('#8f867a', .7, noise=.2), .02)
    for x_, s in ((9.0, 1), (-9.3, -1)):                                  # Hecken seitlich, Baum
        for i in range(9):
            ball(x_ + r.uniform(-1.4, 1.4), 1.2 + r.uniform(-.4, .5), .55 + r.uniform(-.1, .2), r.uniform(.55, .75), mat(('#4f7a48', '#44703f')[i % 2], .9, noise=.35, noise_scale=5, bump=.6), lumpy=.3, sub=3)
        bl.tree(x_ + s * .6, 3.2, 6.2, ('#5f8a48', '#6d8f4a')[s > 0], s=1.5)


def nachbar(x0, x1, y, h, c, dach, v):
    """Haus mit Strich auf 2,70 m."""
    m = putz(c, ah.ton(c, .9), .5, True); cx, w = (x0 + x1) / 2, x1 - x0; an = v in ('mia', 'do'); ra = random.Random(int(x0 * 7 + 100))
    box(cx, y + 3, -.2, w, 6, h + .2, m, 0); prism([(-3.4, 0), (3.4, 0), (0, 2.6)], w + .3, mat(dach, .8, noise=.25, noise_scale=6, bump=.4), (cx, y + 3, h), (0, 0, 90))
    n = max(2, int(w / 1.9))
    for z, hh in ((.85, 1.4), (3.5, 1.45)):
        for i in range(n):
            x = x0 + (i + .5) * w / n
            if z < 1 and i == n // 2:
                box(x, y - .02, -.05, 1.0, .08, 2.15, mat(('#6a4a38', '#3f6f6a', '#8a3a30')[int(abs(x0)) % 3], .6, wood=True), .02); continue
            g = mat('#ffd08a', .5, emit=1.5) if an and ra.random() < .6 else mat('#5f7480', .12)
            box(x, y - .01, z, .95, .05, hh, g, 0)
            if int(abs(x0)) % 2:
                [box(x + q * .72, y - .03, z - .02, .4, .05, hh + .04, mat(ah.ton(dach, 1.15), .7), .008) for q in (-1, 1)]
            for dx in (-.48, 0, .48):
                box(x + dx, y - .035, z - .02, .07 if dx else .045, .07, hh + .04, mat('#f6ecd8', .6), .008)
            for q in (z - .05, z + hh * .6, z + hh):
                box(x, y - .035, q, 1.02, .07, .06, mat('#f6ecd8', .6), .008)


def fassade(v):
    """Vorderseite oberhalb der Halle, Schild, Lampen, Kleinkram an der Mauer."""
    kl = mauer(.25, .078, '#a5533c', '#8f4431', '#b7a58c', .5, .85, .7, .008); st = putz('#e6d6b4', '#d3bf98', .4); w = mat('#f6ecd8', .55); an = v in ('mia', 'do')
    x0, x1 = X0 - .3, X1 + .3; cx, b = (x0 + x1) / 2, x1 - x0
    box(cx, 4.7, HH + .3, b, 9.4, 3.1, kl, 0); box(cx, .12, HH - .05, b + .16, .5, .2, st, .02); box(cx, .1, HH + .0, b, .2, .32, kl, 0); box(cx, 4.7, 7.3, b + .3, 9.7, .22, st, .03)
    for x in (x0 - .05, x1 + .05):                                      # Seitenwaende aussen
        box(x, 4.7, 0, .1, 9.4, HH + .3, kl, 0) if x < 0 else None
    prism([(-5.1, 0), (5.1, 0), (0, 2.8)], b + .5, mat('#6a4238', .8, noise=.25, noise_scale=7, bump=.5), (cx, 4.7, 7.5), (0, 0, 90))
    # Schild ueber dem Tor
    box(TX, -.05, 4.32, 4.3, .1, .78, lack('#8f1d18', .35, .8, 0), .03); box(TX, -.105, 4.38, 4.16, .02, .66, lack('#f4ead2', .35, .8, 0), .015); text('FEUERWEHR', TX, -.122, 4.705, .62, '#a8241d', extrude=.018)
    for x in (TX - 1.5, TX, TX + 1.5):
        tube([(x, 0, 5.32), (x, -.45, 5.36), (x, -.5, 5.28)], .015, '#2b2f35'); cyl(x, -.5, 5.16, .13, .11, lack('#2f3b3a', .4), r2=.04); ball(x, -.5, 5.17, .05, mat('#fff0c8', emit=8 if an else 2), sub=2)
        if an:
            point(x, -.55, 5.08, 14, '#ffd59a', .08)
    for i in range(6):
        x = x0 + .9 + i * (b - 1.8) / 5
        if abs(x - TX) < 1.0 and False:
            continue
        g = mat('#ffd08a', .5, emit=1.5) if an and i in (0, 3, 4) else mat('#5f7480', .12)
        box(x, -.005, 5.5, 1.0, .05, 1.4, g, 0); box(x, -.02, 6.9, 1.3, .1, .16, st, .015); box(x, -.05, 5.4, 1.25, .18, .08, st, .015)
        for dx in (-.5, 0, .5):
            box(x + dx, -.04, 5.48, .07 if dx else .045, .07, 1.44, w, .008)
        for z in (5.48, 6.35, 6.88):
            box(x, -.04, z, 1.05, .07, .06, w, .008)
    # Schlauchturm hinten rechts
    box(4.9, 7.5, 7.3, 2.4, 2.4, 5.2, kl, 0); prism([(-1.5, 0), (1.5, 0), (0, 1.5)], 3.0, mat('#6a4238', .8, noise=.25), (4.9, 7.5, 12.5)); [box(4.9, 6.29, 10.6 + i * .16, 1.1, .06, .06, w, .01) for i in range(8)]
    # Sockel, Torpfosten, Laterne, Briefkasten, Fallrohr, Hausnummer
    t0, t1, m0, m1 = TX - TB_ / 2, TX + TB_ / 2, MX - .5, MX + .5
    so = mauer(.42, .19, '#a89a86', '#988a78', '#6f665a', .5, .8, .7, .01)
    for a, b_ in stuecke(x0, x1, [(TX, TB_ + .3), (MX, 1.12)]):
        box((a + b_) / 2, -.02, 0, b_ - a, .05, .38, so, .01); box((a + b_) / 2, -.028, .38, b_ - a, .075, .05, st, .012)
    for x in (t0 - .09, t1 + .09):
        box(x, -.03, 0, .2, .08, 2.62, st, .012); cyl(x, -.32, 0, .09, .62, lack('#d8a23a', .4, .4, .8), bevel=.04); [cyl(x, -.32, z, .092, .09, mat('#2a2a2e', .7)) for z in (.2, .42)]
    for x in (m0 - .05, m1 + .05):
        box(x, -.012, 0, .1, .04, 2.12, st, .008)
    box(MX, -.02, 2.07, 1.3, .06, .12, st, .01); box(MX, -.28, .0, 1.3, .5, .02, mat('#8b8378', .8, noise=.2), .006)
    lx = .3
    def laterne(x, z):
        me = metall('#3f423f', .4); box(x, -.03, z, .1, .04, .2, me, .01); tube([(x, -.04, z + .12), (x, -.2, z + .2), (x, -.24, z + .12)], .013, me); cyl(x, -.24, z + .02, .1, .1, lack('#2f4a44', .4, .5), r2=.03); ball(x, -.24, z + .0, .055, mat('#ffe2a8', emit=9 if v == 'mia' else 5), sub=3); point(x, -.27, z - .07, {'mo': 9, 'mi': 9, 'mia': 34, 'do': 18, 'gruen': 6}[v], '#ffd08a', .06)
    laterne(lx, 2.18)
    box(.28, -.08, 1.12, .34, .14, .24, lack('#c9a23a', .35, .7, .3), .03); box(.28, -.153, 1.27, .24, .01, .025, mat('#3a2a1a', .8), .002); box(.28, -.155, 1.31, .28, .02, .02, lack('#b08c2e', .4), .006)
    box(1.98, -.012, 1.62, .2, .02, .2, lack('#2f57a0', .3, .8), .01); text('7', 1.98, -.025, 1.72, .15, '#fdf6e6', extrude=.002, font=FN)
    zn = metall('#9aa0a4', .45, .15)
    for x in (x1 - .25, -5.55 - .55):
        cyl(x, -.07, .12, .05, HH - .15, zn); [box(x, -.05, z, .13, .1, .03, zn, .006) for z in (.7, 2.2, 3.4)]; tube([(x, -.07, .16), (x, -.16, .08), (x, -.24, .06)], .045, zn)
    # Rad, Bank, Kuebel rechts der Tuer
    for x in (2.75, 5.6):
        box(x, -.36, 0, .62, .42, .42, lack('#9a5a44', .8, .0, .6), .03); [ball(x + random.uniform(-.22, .22), -.36 + random.uniform(-.1, .1), .5 + random.uniform(-.02, .14), .15, mat(('#4f7a48', '#5f8a4a')[q % 2], .9, noise=.35, noise_scale=6), lumpy=.35, sub=3) for q in range(6)]; [ball(x + random.uniform(-.26, .26), -.5 + random.uniform(-.08, .1), .6 + random.uniform(0, .1), .03, mat('#d9584a', .8), sub=2) for q in range(9)]
    def parkbank():
        h = mat('#8a5a38', .6, wood=True); m = mat('#3a3f42', .5, .4)
        for i in range(3):
            box(0, -.16 + i * .15, .44, 1.5, .13, .035, h, .01)
        for i in range(2):
            box(0, .2, .6 + i * .16, 1.5, .035, .12, h, .01)
        for s in (-1, 1):
            box(s * .6, 0, 0, .05, .4, .44, m, .01); box(s * .6, .2, .4, .05, .04, .5, m, .01)
    bau(parkbank, 4.2, -.36, 0, 0)


def schlauchboot():
    """Rotes Schlauchboot, laengs x, 3.0 x 1.4, Boden z 0."""
    m, g = lack('#d2422c', .42, .3, .2), mat('#5a5f64', .8)
    P_ = [(1.1 * math.copysign(1, math.cos(a)) * min(1, abs(math.cos(a)) * 1.6) + .28 * math.cos(a), .52 * math.sin(a), .22 + .1 * max(0, math.cos(a)) ** 3) for a in [i / 60 * 6.283 for i in range(60)]]
    o = tube(P_, .2, m, True); o.data.bevel_resolution = 8
    box(0, 0, .06, 2.4, .8, .05, g, .02)
    for x in (-.55, .35):
        box(x, 0, .3, .26, 1.0, .04, mat('#c98a4c', .6, wood=True), .01)
    tube([(p[0] * 1.02, p[1] * 1.13, p[2] + .13 + .02 * math.sin(i * 1.3)) for i, p in enumerate(P_)], .008, '#f3ead2', True)
    for s in (-1, 1):
        bau(lambda: (tube([(-.9, 0, 0), (.9, 0, .0)], .02, mat('#c98a4c', .6, wood=True)), box(1.05, 0, -.01, .4, .15, .025, mat('#c4433a', .5), .01)), .1, s * .3, .37, s * 6)


# ================================================================ Bauen
def licht(v):
    H_ = {'mo': ([(0, '#c9d2d6'), (.35, '#a5b3bd'), (1, '#7f909f')], 1.15), 'mi': ([(0, '#b9c4ca'), (.35, '#93a2ae'), (1, '#6f808f')], .85), 'do': ([(0, '#9fabb6'), (.35, '#74838f'), (1, '#566474')], .85),
          'mia': ([(0, '#4a5a86'), (.3, '#33416e'), (1, '#26325c')], 1.0), 'gruen': ([(0, '#e6d9c0'), (.35, '#b9c2c6'), (1, '#8a9fb0')], .95)}[v]
    ah.himmel(*H_)
    p, c = {'mo': (1.5, '#e9f0f4'), 'mi': (1.3, '#e2eaf0'), 'do': (.8, '#cfdae6'), 'mia': (.7, '#8fa6e0'), 'gruen': (2.2, '#ffe6bc')}[v]
    ah.sonne(-128, 52, p, c, 25)
    k = {'mo': .9, 'mi': 1., 'mia': 1., 'do': .85, 'gruen': .95}[v]
    warm = {'mia': '#ffe9cc', 'do': '#fff0dc'}.get(v, '#fff2e0')
    for x, y, lx, lz, q in ((.4, 3.4, 1.6, 1.6, 95), (.6, 7.2, 1.6, 1.4, 80), (4.6, 6.4, 1.6, 1.6, 85), (4.2, 1.6, 1.6, 1.2, 40), (-5.3, 4.8, .8, 4, 45)):
        flaechenlicht(x, y, HH - .22, lx, lz, q * k, warm, (x, y + .001, 0))


def bauen(v):
    reset(15); random.seed(15)
    G.clear(); LOCH.clear()
    hallenwaende(v); torblatt(v)
    with grp('auto'):
        bau(lambda: loeschfahrzeug(1. if v == 'do' else 0.), TX, 4.95, 0, -90)
    with grp('stange'):
        stange()
    with grp('tafel'):
        tafel(v == 'gruen')
    einrichtung(v); draussen(v)
    if v in ('do',):
        with grp('boot'):
            bau(schlauchboot, -.6, -6.5, -.06, 12)
    licht(v)


ANKER_ = {'stange': (PX, PY, 0), 'stange_oben': (PX, PY, HH), 'stange_landung': (PX, PY - .35, .045), 'tafel': (TAX, Y1 - .07, TAZ), 'lampe1': LAMPEN[0], 'lampe2': LAMPEN[1], 'lampe3': LAMPEN[2], 'lampe4': LAMPEN[3],
          'kiste': (3.35, Y1 - .27, .905), 'telefon': (1.42, Y1 - .27, .905), 'glocke': (.55, Y1 - .1, 2.85), 'uhr': (.42, Y1 - .07, 2.1), 'haken_leer': (X1 - .058, HAKEN[LEER][1], HAKEN[LEER][2]), 'vor_haken': (5.55 - .9, HAKEN[LEER][1], 0),
          'tuer': (MX, .15, 0), 'tuer_innen': (MX, 1.0, 0), 'tuer_aussen': (MX, -.75, 0), 'tisch': (TIX, TIY, .752), 'bote': (1.55, 1.75, 0), 'du_bote': (2.0, 3.1, 0), 'du_auto': (-1.0, 3.6, 0), 'quast_tafel': (2.35, 8.1, 0), 'du_tafel': (.55, 7.6, 0),
          'kontrolleur': (-.95, -1.35, 0), 'du_tor': (-.05, -1.3, 0), 'boot': (-.6, -6.5, -.03)}
for _i, (_x, _y, _r, _c) in enumerate(STUEHLE):
    ANKER_['sitz%d' % (_i + 1)] = (_x, _y, .465)
for _i in range(5):
    ANKER_['reihe%d' % (_i + 1)] = (-.75 + _i * .78, 5.0 - .06 * (_i % 2), 0)
ANKER_['du_reihe'] = (3.3, 5.05, 0)

if __name__ == '__main__':
    for v in (['mo', 'mi', 'mia', 'do', 'gruen'] if '--view' not in sys.argv else [sys.argv[sys.argv.index('--view') + 1]]):
        bauen(v)
        S_ = os.environ.get('E15_BLICK', '0.2,1.0,1.7,1.4,9,1.6,24')
        q = [float(a) for a in S_.split(',')]
        camera(q[:3], q[3:6], q[6])
        render('e15_wache', v, ANKER_, samples=int(os.environ.get('E15_S', 0)) or None)
