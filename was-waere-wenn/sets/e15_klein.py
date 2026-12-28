"""Folge 15: kleine Orte, je Ansicht eine eigene Welt. Meter, x rechts, y nach hinten, z hoch.
haustuer = Hausflur innen, Haustuer mit Briefschlitz | geburtstag = Esszimmer am Sonntag (noch trocken) | geburtstagr = dasselbe, grauer Regenhimmel
feuerzimmer = DUs Zimmer voller Feuerwehr | aufzug = Fahrstuhlschacht | cockpit = Flugzeug | kino = Vorfuehrraum | rathaus = Sitzungssaal
Koordinaten und Fahrten: sets/E15_klein.md. Kleine Probebilder mit Testpuppen: E11_PROBE=<ordner> [E11_EINS=1] [E11_LEER=1] python3 sets/e15_klein.py --view <v> --fahrt alle"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *
import e11_ahilfe as ah
K = ah.Knoten
ton = ah.ton
WEISS, CREMEW, ROTL = '#fffaf0', '#f4ead6', '#c4261f'
QUAST, OPA15, FRIS, BAECK = (1.86, '#2f3f66'), (1.78, '#8a6a4a'), (1.85, '#2f3f66'), (1.85, '#f0ece0')
ANK = {}                                                               # Anker der Ansicht, auch Fensterscheiben


# ================================================================ Stoffe (PBR)
def _pos(k):
    p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0])
    return p.outputs


def _bump(k, h, st=.3, d=.004):
    b = k.n('Bump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = d
    k.l(h, b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal'])


def _rauh(k, r, s=.2, scale=3., streck=(1, 1, 1)):
    k.l(k.r('ADD', k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(scale, 5, streck), .5), s * 2), r, True), k.b.inputs['Roughness'])


def anstrich(c, rough=.42, schmutz=.3, ab=.5, unter='#c9a878', unten=.0, coat=.0):
    """Gestrichenes Holz oder Blech: Pinselspuren, Griffspuren, kleine Abplatzer; unten = Schmutzrand am Boden."""
    k = K('anstrich'); p = _pos(k)
    col = k.mix(k.rampe(k.rauschen(1.1, 6), (.35, 0.), (.7, 1.)), rgb(c), rgb(ton(c, .84)))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(3, 5, (1, 1, .12)), (.52, 0.), (.75, 1.)), schmutz), col, rgb(ton(c, .55)))
    if unten:
        u = k.n('MapRange'); k.l(k.r('ADD', p[2], k.r('MULTIPLY', k.rauschen(5, 5), -.35)), u.inputs['Value'])
        for a, v in (('From Min', -.2), ('From Max', .12), ('To Min', unten), ('To Max', 0.)):
            u.inputs[a].default_value = v
        col = k.mix(u.outputs[0], col, rgb('#6e6050'))
    if ab:
        col = k.mix(k.rampe(k.rauschen(13, 8), (.71, 0.), (.725, ab)), col, rgb(unter))
    k.l(col, k.b.inputs['Base Color']); _rauh(k, rough, .14); _bump(k, k.r('ADD', k.rauschen(40, 3, (1, 1, .1)), k.rauschen(9, 6)), .2, .003)
    k.b.inputs['Coat Weight'].default_value = coat; k.b.inputs['Coat Roughness'].default_value = .12
    return k.m


def putz(c, schmutz=.3, st=None, fein=1., rough=.92, hell=0.):
    """Putz mit Flecken, Laufspuren und Koernung. st: Hoehe des blauen Strichs (nur draussen)."""
    k = K('putz'); p = _pos(k)
    col = k.mix(k.rampe(k.rauschen(.9, 6), (.35, 0.), (.7, 1.)), rgb(c), rgb(ton(c, .87)))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(3.2, 4, (1, 1, .06)), (.5, 0.), (.72, 1.)), schmutz * .6), col, rgb(ton(c, .6)))
    if st is not None:
        d = k.r('ABSOLUTE', k.r('SUBTRACT', p[2], st)); d = k.r('ADD', d, k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(9, 4), .5), .03))
        col = k.mix(k.r('MULTIPLY', k.r('LESS_THAN', d, .06), k.rampe(k.rauschen(7, 7), (.5, 1.), (.54, .15))), col, rgb('#2f66ac'))
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = rough
    if hell:
        k.l(col, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = hell
    _bump(k, k.r('ADD', k.rauschen(70, 3), k.r('MULTIPLY', k.rauschen(6, 5), 1.4)), .3 * fein, .005)
    return k.m


def tapete(c, c2, b=.18, tupf=None, schmutz=.25):
    """Papiertapete mit weichen Streifen und versetzten Bluetentupfen, laeuft auf x- und y-Waenden."""
    k = K('tapete'); p = _pos(k); u = k.r('ADD', k.r('ADD', p[0], p[1]), 40.)
    f = k.r('FRACT', k.r('DIVIDE', u, b)); s = k.r('MULTIPLY', k.r('GREATER_THAN', f, .5), 1.)
    col = k.mix(s, rgb(c), rgb(c2))
    r1 = k.r('LESS_THAN', k.r('ABSOLUTE', k.r('SUBTRACT', f, .75)), .025)
    col = k.mix(k.r('MULTIPLY', r1, .5), col, rgb(tupf or ton(c, .8)))
    if tupf:                                                            # Bluetchen in der hellen Bahn, jede zweite versetzt
        n = k.r('FLOOR', k.r('DIVIDE', u, b)); z = k.r('ADD', p[2], k.r('MULTIPLY', k.r('MODULO', n, 2.), b * .75)); h = b * 1.5
        dz = k.r('MULTIPLY', k.r('SUBTRACT', k.r('FRACT', k.r('DIVIDE', z, h)), .5), h); du = k.r('MULTIPLY', k.r('SUBTRACT', f, .25), b)
        q = k.r('SQRT', k.r('ADD', k.r('MULTIPLY', du, du), k.r('MULTIPLY', dz, dz)))
        w = k.r('ADD', .0125, k.r('MULTIPLY', k.r('COSINE', k.r('MULTIPLY', k.r('ARCTAN2', dz, du), 5.)), .0042))
        col = k.mix(k.r('LESS_THAN', q, w), col, rgb(tupf)); col = k.mix(k.r('LESS_THAN', q, .0045), col, rgb('#ffe9b0'))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(1.2, 6), (.48, 0.), (.75, 1.)), schmutz), col, rgb(ton(c, .72)))
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .88; _bump(k, k.rauschen(160, 3), .22, .002)
    return k.m


def fliesen(b, h, c1, c2, fuge, versatz=0., rough=.3, karo=False, lage='xy', dreck=.3, mm=.006, bump=.5, nass=None):
    """Fliesen, Ziegel, Platten als Schattierung. lage xy = Boden, wand = Waende. nass=(x, y, r): dort glaenzt eine Pfuetze."""
    k = K('fliesen'); p = _pos(k); v = k.n('CombineXYZ')
    if lage == 'xy':
        k.l(k.r('ADD', p[0], 50. * b), v.inputs[0]); k.l(k.r('ADD', p[1], 50. * h), v.inputs[1])
    else:
        k.l(k.r('ADD', k.r('ADD', p[0], p[1]), 50. * b), v.inputs[0]); k.l(p[2], v.inputs[1])
    t = k.n('TexBrick', offset=versatz)
    for a, q in (('Scale', 1.), ('Mortar Size', mm), ('Mortar Smooth', .2), ('Brick Width', b), ('Row Height', h), ('Bias', 0.)):
        t.inputs[a].default_value = q
    for a, q in (('Color1', c1), ('Color2', c1 if karo else c2), ('Mortar', fuge)):
        t.inputs[a].default_value = rgb(q)
    k.l(v.outputs[0], t.inputs['Vector']); col = t.outputs[0]
    if karo:
        s = k.n('SeparateXYZ'); k.l(v.outputs[0], s.inputs[0])
        q = k.r('MODULO', k.r('ADD', k.r('FLOOR', k.r('DIVIDE', s.outputs[0], b)), k.r('FLOOR', k.r('DIVIDE', s.outputs[1], h))), 2.)
        col = k.mix(k.r('MULTIPLY', q, k.r('SUBTRACT', 1., t.outputs[1])), col, rgb(c2))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(1.4, 7), (.42, 0.), (.72, 1.)), dreck), col, rgb(ton(c1, .5)))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(11, 6), (.6, 0.), (.75, 1.)), dreck * .8), col, rgb(ton(c1, .62)))
    r = k.r('ADD', k.r('ADD', k.r('MULTIPLY', t.outputs[1], .4), rough), k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(4, 5), .5), .35))
    if nass:
        d = k.r('SQRT', k.r('ADD', k.r('POWER', k.r('SUBTRACT', p[0], nass[0]), 2.), k.r('POWER', k.r('SUBTRACT', p[1], nass[1]), 2.)))
        w = k.rampe(k.r('ADD', k.r('DIVIDE', d, nass[2]), k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(5, 4), .5), 1.2)), (.5, 1.), (.62, 0.))
        r = k.r('MULTIPLY', r, k.r('SUBTRACT', 1., k.r('MULTIPLY', w, .85))); col = k.mix(k.r('MULTIPLY', w, .3), col, rgb('#3a3a40'))
    k.l(col, k.b.inputs['Base Color']); k.l(k.r('MAXIMUM', r, .05), k.b.inputs['Roughness'])
    bp = k.n('Bump', invert=True); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .004
    k.l(k.r('ADD', t.outputs[1], k.r('MULTIPLY', k.rauschen(35, 3), .12)), bp.inputs['Height']); k.l(bp.outputs[0], k.b.inputs['Normal'])
    return k.m


def metall(c='#d5d8dc', rough=.28, spur=.12, streck=(1, 1, 1), matt=0.):
    """Metall mit Wischspuren und Anlaufflecken."""
    k = K('metall'); col = k.mix(k.rampe(k.rauschen(6, 7), (.45, 0.), (.72, 1.)), rgb(c), rgb(ton(c, .62 - matt * .2)))
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Metallic'].default_value = 1.; _rauh(k, rough, spur, 9, streck); _bump(k, k.rauschen(60, 3, streck), .08, .001)
    return k.m


def messing(rough=.27):
    return metall('#d9a94e', rough, .14)


def scheibe(farbe='#dfeceb', dunst=.01, matt=0.):
    """Fensterglas, matt > 0 = Milchglas."""
    k = K('scheibe'); aus = next(n for n in k.t.nodes if n.type == 'OUTPUT_MATERIAL')
    tr, gl, mx, lw = k.n('BsdfTransparent'), k.n('BsdfAnisotropic') if hasattr(bpy.types, 'ShaderNodeBsdfAnisotropic') else k.n('BsdfGlossy'), k.n('MixShader'), k.n('LayerWeight')
    tr.inputs[0].default_value = rgb(farbe); gl.inputs['Roughness'].default_value = .04; lw.inputs['Blend'].default_value = .2
    k.l(k.r('ADD', k.r('MULTIPLY', lw.outputs['Fresnel'], .55), .015 + dunst, True), mx.inputs[0]); k.l(tr.outputs[0], mx.inputs[1]); k.l(gl.outputs[0], mx.inputs[2])
    aus_ = mx.outputs[0]
    if matt:
        em = k.n('Emission'); k.l(k.mix(k.rampe(k.rauschen(24, 3), (.35, 0.), (.65, 1.)), rgb(ton(farbe, .8)), rgb(farbe)), em.inputs[0]); em.inputs[1].default_value = matt
        m2 = k.n('MixShader'); m2.inputs[0].default_value = .8; k.l(aus_, m2.inputs[1]); k.l(em.outputs[0], m2.inputs[2]); aus_ = m2.outputs[0]
    k.l(aus_, aus.inputs['Surface']); k.t.nodes.remove(k.b)
    return k.m


def holz_(c, achse='z', rough=.45, alt=.3):
    return ah.holz(c, None, achse, rough, alt)


def flausch(c, c2=None, s=26., k_=.25):
    """Teppich, Kokos, Wolle: Fasern als Farbe und Bump."""
    k = K('flausch'); f = k.rauschen(s * 4, 4)
    k.l(k.mix(k.rampe(f, (.35, 1.), (.62, 0.)), rgb(c), rgb(c2 or ton(c, .62))), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = 1.
    k.b.inputs['Sheen Weight'].default_value = k_; _bump(k, f, .7, .008)
    return k.m


def bretter(x0, x1, y0, y1, achse='x', c='#b97f47', b=.14, z=0., seed=5, rough=.38):
    """Dielenboden, jedes Brett mit eigener Helligkeit, abgelaufen."""
    r = random.Random(seed); L = []
    u0, u1, v0, v1 = (x0, x1, y0, y1) if achse == 'x' else (y0, y1, x0, x1)
    n = round((v1 - v0) / b); b = (v1 - v0) / n
    for i in range(n):
        u = u0 - r.uniform(0, 1.2)
        while u < u1:
            q = r.uniform(1.2, 2.6); a, e = max(u, u0), min(u + q, u1); u += q
            if e - a > .02:
                m, t = (a + e) / 2, v0 + (i + .5) * b
                L.append((m, t, z - .03 - r.uniform(0, .0012), e - a - .003, b - .003, .03) if achse == 'x' else (t, m, z - .03 - r.uniform(0, .0012), b - .003, e - a - .003, .03))
    ah.kisten(L, holz_(c, achse, rough), .002); kiste((x0 + x1) / 2, (y0 + y1) / 2, z - .16, x1 - x0 + .3, y1 - y0 + .3, .12, mat('#3a2618'), 0)


_fl = flaechenlicht


def flaechenlicht(*a, **k):
    """Wie in e11_bhilfe, aber die Lichtflaeche selbst ist im Bild nie zu sehen."""
    o = _fl(*a, **k); o.visible_camera = False
    return o


def zeigen(objs, an):
    """Gruppe ganz aus der Welt nehmen (auch Schatten) oder zurueckholen; fuer vorher= in den Fahrten."""
    for o in objs:
        o.hide_render = not an


# ================================================================ Raum und Fenster
def welt(x, y, z, rot):
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    return lambda a, b, h: (round(x + a * c - b * s, 4), round(y + a * s + b * c, 4), round(z + h, 4))


def fenster_ein(name, x, y, z, rot, b, h, spalten=2, quer=(.66,), tief=.2, farbe='#fff6e6', brett_=True, glas=True, griff=True):
    """Fenster in ein Loch b x h (Mitte unten x, y, z, Raumseite), Blick durchs Fenster nach +y (rot 0). Merkt jede Scheibe als Anker <name><nr>_lu _ru _ro _lo (links unten usw. von innen gesehen)."""
    f = anstrich(farbe, .4, .25, .5); q = tief * .55; W = welt(x, y, z, rot); n = 0
    xs = [-b / 2 + b * i / spalten for i in range(spalten + 1)]; zs = [0] + [h * a for a in quer] + [h]

    def bau_():
        for s in (-1, 1):
            box(s * (b / 2 - .02), tief / 2, 0, .05, tief - .01, h, f, .005); box(s * (b / 2 + .045), -.012, -.04, .1, .034, h + .15, f, .01)
        for zz in (0, h - .045):
            box(0, tief / 2, zz, b, tief - .01, .045, f, .005)
        box(0, -.014, h, b + .19, .04, .11, f, .01)
        for u in xs[1:-1]:
            box(u, q, 0, .055, .05, h, f, .008)
        for w in zs[1:-1]:
            box(0, q, w - .02, b, .05, .04, f, .008)
        for i in range(spalten):
            for s in (-1, 1):
                box((xs[i + (s > 0)]) - s * .052, q - .002, .04, .035, .042, h - .08, f, .006)
        if brett_:
            box(0, -.09, -.05, b + .3, .26, .05, f, .014)
        if griff:
            u = xs[len(xs) // 2] + .045; g = messing(); box(u, q - .032, h * .42, .022, .012, .07, g, .004); tube([(u, q - .04, h * .42 + .05), (u, q - .07, h * .42 + .05), (u, q - .072, h * .42 - .04)], .007, g)
        if glas:
            box(0, q, .03, b - .06, .004, h - .06, scheibe(), 0)
    bau(bau_, x, y, z, rot)
    for j in range(len(zs) - 1):
        for i in range(spalten):
            n += 1; a, e = xs[i] + (.07 if True else 0), xs[i + 1] - .07; u, o = zs[j] + (.045 if j == 0 else .022), zs[j + 1] - (.045 if j == len(zs) - 2 else .022)
            for t, (p, w) in zip(('lu', 'ru', 'ro', 'lo'), ((a, u), (e, u), (e, o), (a, o))):
                ANK['%s%d_%s' % (name, n, t)] = W(p, q - .004, w)


def draussen(x, y, z, rot, zeit='r', seed=2, boden=-.15, weit=7.5, strich=True):
    """Strasse vor dem Fenster: nasse Fahrbahn, gegenueber Haeuser mit blauem Strich (2,70 m ueber der Strasse), Himmel. zeit r Regen, t trocken-hell, g grau vor dem Regen."""
    H_ = {'r': [(0, '#c3ccd2'), (.4, '#a3b0ba'), (1, '#8593a0')], 't': [(0, '#eef4f6'), (.35, '#c5dff0'), (1, '#8fbfe4')], 'g': [(0, '#ccd2d6'), (.4, '#aab4bc'), (1, '#8a96a2')]}[zeit]
    r = random.Random(seed); W = welt(x, y, z, rot); st = z + boden + 2.7 if False else boden + 2.7

    GL = {'r': .8, 't': .95, 'g': .8}[zeit]                              # Eigenleuchten draussen, gleicht den hellen Innenraum aus

    def f():
        himmel(0, weit + 14, 60, 24, H_, {'r': .95, 't': 1.05, 'g': .95}[zeit], -3)
        k = K('nass'); p = _pos(k); w = k.rampe(k.rauschen(.9, 5), (.42, 1.), (.56, 0.)) if zeit != 't' else None
        k.b.inputs['Base Color'].default_value = rgb('#666a6f' if zeit != 't' else '#8a8783'); _bump(k, k.rauschen(60, 3), .3, .004)
        if w: k.l(k.r('ADD', k.r('MULTIPLY', k.r('SUBTRACT', 1., w), .3), .22), k.b.inputs['Roughness'])
        kiste(0, weit / 2 + 5, boden - .1, 40, weit + 14, .1, k.m, 0)
        g = fliesen(.4, .3, '#9a938a', '#8b857d', '#5f5a55', .5, .5 if zeit != 't' else .85)
        for q in (1.0, weit - .8) if weit < 12 else (4.3, weit - 5.2):
            kiste(0, q, boden, 40, 1.6, .1, g, .01)
        if weit >= 12:                                                    # Vorgaerten mit Hecke und Baeumen auf beiden Seiten
            ra = flausch('#6f9a4e', '#4f7a38', 9, .1); kiste(0, 1.75, boden, 40, 3.3, .07, ra, 0); kiste(0, weit - 2.2, boden, 40, 4.4, .07, ra, 0)
            gr = bau(lambda: (bl.hedge(-9, 3.1, 9, 3.1, .75, .5, '#4f8a44'), bl.hedge(-19, weit - 4.1, 19, weit - 4.1, .7, .5, '#5a8f4a'), [bl.tree(x_, weit - 2.3, h_, c_) for x_, h_, c_ in ((-15.5, 4.2, '#5f9a44'), (-7.6, 3.6, '#7aa84a'), (-1.4, 3.1, '#5f9a44'), (6.4, 4.0, '#4f8a44'), (13., 3.4, '#7aa84a'))]), 0, 0, boden)
            for o in gr:                                                   # Laub nicht schwarz absaufen lassen
                for m_ in o.data.materials:
                    b_ = m_.node_tree.nodes.get('Principled BSDF')
                    if not b_.inputs['Emission Strength'].default_value:
                        n_ = b_.inputs['Base Color']
                        if n_.is_linked:
                            m_.node_tree.links.new(n_.links[0].from_socket, b_.inputs['Emission Color'])
                        else:
                            b_.inputs['Emission Color'].default_value = n_.default_value
                        b_.inputs['Emission Strength'].default_value = GL * .55
        u = -13. if weit < 12 else -20.
        cols = ['#d9b98a', '#b8c4b4', '#d8a88c', '#c9c2b0', '#c98f7a', '#a9b8c4', '#e0cfa8']; r.shuffle(cols); i = 0
        while u < (13 if weit < 12 else 20):
            b = r.uniform(4.2, 5.8); h = r.choice((5.6, 6.0, 6.4)); c = cols[i % len(cols)]; i += 1
            kiste(u + b / 2, weit + 2.5, boden, b, 5, h, putz(c, .5, st if strich else None, hell=GL), .02); kiste(u + b / 2, weit - .02, boden, b, .1, .55, putz('#8f8a84', .5, hell=GL), .01)
            prism([(-b / 2 - .15, 0), (b / 2 + .15, 0), (b / 2 - .7, 1.9), (-b / 2 + .7, 1.9)], 5, fliesen(.3, .2, ('#8a4a38', '#6a5a56', '#7a4a3a')[i % 3], '#74402f', '#4a3028', .5, .6, lage='wand'), (u + b / 2, weit + 2.6, boden + h), bevel=.02)
            kiste(u + b / 2, weit - .2, boden + h - .06, b + .1, .16, .13, mat('#8d9298', .5, .3), .03)
            tube([(u + .2, weit - .1, boden + h), (u + .2, weit - .1, boden)], .045, mat('#8d9298', .5, .3))
            for s in range(3):
                X_ = u + b * (s + .5) / 3
                for et in range(2):
                    if et == 0 and s == 1:
                        box(X_, weit - .03, boden + .1, 1.0, .1, 2.1, anstrich(('#6a4030', '#2f5a5a', '#7a2f2a', '#39506e')[i % 4]), .02); box(X_, weit - .1, boden, 1.3, .5, .1, mat('#a39c92', .8), .02); continue
                    an_ = r.random() < (.3 if zeit != 't' else .08)
                    bl.window(X_, weit - .02, boden + .95 + et * 2.5, .95, 1.25, '#f2ede2', '#5f7484', lit=an_)
                    if r.random() < .6:
                        for t in (-1, 1):
                            box(X_ + t * .72, weit - .04, boden + .92 + et * 2.5, .36, .06, 1.32, anstrich(('#4f7a5f', '#8a4a3a', '#4f6a86')[i % 3]), .01)
            u += b + (.02 if i % 2 else r.uniform(1.6, 3.2))
        for q in (-3.4, 4.6):                                               # Laterne, Baum
            tube([(q, weit - 1.2, boden), (q, weit - 1.2, 3.6), (q + .3, weit - 1.25, 3.9), (q + .7, weit - 1.3, 3.9)], .045, mat('#39424a', .5, .4)); ball(q + .7, weit - 1.3, 3.82, .16, mat('#ffe2a8' if zeit != 't' else '#e8e4d8', .4, emit=2.2 if zeit != 't' else .1), (1.3, 1, .6), sub=3)
    return bau(f, x, y, z, rot)


def lichtlos(objs):
    return licht_egal(objs)


def leiste(achse, a0, a1, fest, nach, h=.13, m=None, loecher=(), oben=None, H=2.6):
    W_ = an_wand(achse, fest, nach); m = m or anstrich('#fbf1de', .4, .3, .5, unten=.35)
    for a, b in stuecke(a0, a1, loecher):
        W_(a, b, 0, .022, 0, h, m, .006); W_(a, b, 0, .034, 0, .03, m, .006)
    if oben:
        W_(a0, a1, 0, .06, H - .07, H, m, .014); W_(a0, a1, 0, .03, H - .11, H - .06, m, .008)


def zettel(b, h, farbe='#fff8e6', zeilen=4, kopf=None, seed=1, knick=.004):
    """Blatt an der Wand (Rueckseite y 0) mit angedeuteten Zeilen, kein lesbarer Text."""
    r = random.Random(seed); m = mat(farbe, .95, noise=.05)
    tuch(lambda u, v: ((u - .5) * b, -.003 - knick * (math.sin(u * 3 + seed) ** 2 + (1 - v) * r.random() * .3), v * h), 6, 6, m)
    Q_ = []
    for i in range(zeilen):
        z = h * (.72 - i * .6 / max(1, zeilen)); w = b * r.uniform(.5, .78)
        Q_.append([(-b * .4, -.012, z), (-b * .4 + w, -.012, z), (-b * .4 + w, -.012, z + .006), (-b * .4, -.012, z + .006)])
    if Q_:
        flaeche(Q_, mat('#8a8794', .9))
    if kopf:
        flaeche([[(-b * .4, -.012, h * .82), (b * .4, -.012, h * .82), (b * .4, -.012, h * .93), (-b * .4, -.012, h * .93)]], mat(kopf, .9))


def lauf(p0, p1, n, f):
    for i in range(n):
        u = i / max(1, n - 1); f(i, *[a + (b - a) * u for a, b in zip(p0, p1)])


# ================================================================ 1 Haustuer
SLZ, SLB, SLH = .72, .34, .062                                        # Briefschlitz: Hoehe Mitte, Breite, Hoehe
KL_Y = -.034                                                           # Klappe: Vorderseite
UHR_H = (-1.35, -.62, 1.52, .17)                                       # Wanduhr: linke Wand


def zifferblatt(r, rahmen):
    """Wanduhr ohne Zeiger, Rueckseite y 0, Mitte im Ursprung; Blatt vorn bei y -.05."""
    cyl(0, -.024, -.024, r * 1.12, .048, rahmen, rot=(90, 0, 0), bevel=.012, seg=56); cyl(0, -.0285, -.0215, r, .043, mat('#fff6e2', .55, noise=.05, noise_scale=9), rot=(90, 0, 0), seg=56)
    tube([(math.sin(t) * r * 1.03, -.05, math.cos(t) * r * 1.03) for t in [i / 56 * 6.283 for i in range(56)]], .009, rahmen, True)
    d = mat('#2b2f45', .7)
    for i in range(60):
        a = i / 60 * 6.283; l, w = (r * .15, r * .035) if i % 5 == 0 else (r * .05, r * .012)
        o = box(0, 0, 0, w, .003, l, d, 0); o.location = (math.sin(a) * (r * .93 - l / 2), -.051, math.cos(a) * (r * .93 - l / 2)); o.rotation_euler = (0, a, 0)
    for i in range(12):
        a = (i + 1) / 12 * 6.283; text(str(i + 1), math.sin(a) * r * .66, -.0515, math.cos(a) * r * .66, r * .2, d, extrude=.0008, font='Baloo2-ExtraBold.ttf')


def stiefel(c, sohle='#e9dcb8', s=1.):
    """Ein Gummistiefel, Spitze -y, Mitte im Ursprung: glaenzendes Gummi, Profilsohle, umgeschlagener Rand."""
    g = K('gummi'); g.l(g.mix(g.rampe(g.rauschen(5, 6), (.4, 0.), (.7, 1.)), rgb(c), rgb(ton(c, .72))), g.b.inputs['Base Color']); _rauh(g, .3, .16, 6); g.b.inputs['Coat Weight'].default_value = .5
    P_, F_ = [], []; n = 22
    ringe = [(-.055, .052, .05, .125), (-.05, .056, .055, .135), (-.035, .075, .05, .115), (-.0, .105, .047, .085), (.032, .15, .046, .06), (.045, .22, .05, .055), (.047, .3, .056, .06), (.047, .33, .059, .063), (.047, .335, .052, .056), (.047, .24, .046, .05)]
    for cy, z, a, b in ringe:
        P_ += [(math.cos(t) * a * s, (cy + math.sin(t) * b) * s, z * s) for t in [i / n * 6.283 for i in range(n)]]
    P0 = [(math.cos(t) * .047 * s, (-.05 + math.sin(t) * .128) * s, .024 * s) for t in [i / n * 6.283 for i in range(n)]]
    P_ = P0 + P_
    for j in range(len(ringe)):
        F_ += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    ah.netz(P_, F_, g.m, True)
    q = mat(sohle, .8, noise=.25, noise_scale=20)
    ball(0, -.05 * s, .02 * s, 1, q, (.056 * s, .138 * s, .02 * s), sub=4)
    tube([(math.cos(t) * .0605 * s, (.047 + math.sin(t) * .0645) * s, .325 * s) for t in [i / 24 * 6.283 for i in range(24)]], .006 * s, q, True)


def treppe_rauf(x0, x1, y0, n, tritt=.25, hoch=.18):
    """Treppe nach oben Richtung -y, erste Stufe bei y0. Holzstufen, helle Setzstufen, Laeufer, Gelaender links (x0)."""
    h, w = holz_('#a8713c', 'x', .4), anstrich('#f6ecd8', .4, .3, .6, unten=.2); t = flausch('#a63a34', '#7e2a28'); L = []
    for i in range(n):
        y, z = y0 - i * tritt, i * hoch
        box((x0 + x1) / 2, y - tritt / 2, z, x1 - x0, tritt, hoch - .03, w, 0); L.append(((x0 + x1) / 2, y - tritt / 2 + .012, z + hoch - .03, x1 - x0 + .02, tritt + .03, .03))
        box((x0 + x1) / 2 + .03, y - tritt / 2 + .012, z + hoch - .002, .52, tritt + .036, .009, t, .003); box((x0 + x1) / 2 + .03, y + .03, z + .01, .52, .012, hoch - .0, t, .003)
        tube([((x0 + x1) / 2 - .26, y + .001, z + .012), ((x0 + x1) / 2 + .32, y + .001, z + .012)], .006, messing())
        for q in (.3, .8):
            s = cyl(x0 + .03, y - tritt * q, z + hoch, .013, .78 + hoch * (.5 - q) * .0 + hoch * (q - .3), w, seg=12, r2=.013); ball(x0 + .03, y - tritt * q, z + hoch + .3, .024, w, (1, 1, 1.4), sub=2)
    ah.kisten(L, h, .008)
    box(x0 + .03, y0 + .05, 0, .1, .1, 1.12, w, .015); ball(x0 + .03, y0 + .05, 1.18, .07, h, sub=4)
    a = Vector((x0 + .03, y0 + .05, 1.05)); b = Vector((x0 + .03, y0 - n * tritt, 1.05 + n * hoch - .05)); rohr_ = tube([a, b], .032, h)


def haustuer(v):
    X0, X1, Y0, H, YT = -1.35, 1.5, -5.0, 2.62, -2.5
    wt = tapete('#d9d2bb', '#c6c8b4', .2, '#a8523f', .3); ANK.clear()
    SF = (1.03, .5, .95, 2.05)                                          # Seitenfenster: Mitte x, Breite, z0, z1
    with grp('h'):
        wand(X0 - .1, X1 + .1, 0, H, wt, [(-.5, .5, 0, 2.5), (SF[0] - SF[1] / 2, SF[0] + SF[1] / 2, SF[2], SF[3])], t=.24)
        fenster_ein('scheibe', SF[0], 0, SF[2], 0, SF[1], SF[3] - SF[2], 1, (.5,), .24, griff=False)
        leiste('x', X0, X1, 0, -1, loecher=[(0, 1.18)], oben=1, H=H)
    with grp('l'):
        kiste(X0 - .05, Y0 / 2, 0, .1, -Y0, H, wt, 0); leiste('y', Y0, 0, X0, 1, oben=1, H=H)
    with grp('r'):
        kiste(X1 + .05, Y0 / 2, 0, .1, -Y0, 4.2, wt, 0); leiste('y', YT + .1, 0, X1, -1, oben=1, H=H)
    # hintere Wand des Flurs mit offener Tuer zur Kueche (warmes Licht)
    with grp('v'):
        wand(X0 - .1, X1 + .1, Y0, 4.2, wt, [(-1.12, -.22, 0, 2.07)], t=-.1)
        bau(lambda: tuer('kassette', '#efe2c4', '#e4d4b0', rahmen='#fbf1de', offen=74, seite=-1), -.67, Y0, 0, 180); kueche_hinten(-.67, Y0 - .1)
    licht_durch([kiste(0, YT / 2 - .0, H, X1 - X0 + .2, -YT + .4, .1, putz('#f6efe0', .2), 0)]); licht_durch([kiste(-.42, (YT + Y0) / 2, H, 1.9, Y0 * -1 + YT + .1, .1, putz('#f6efe0', .2), 0), kiste(1.0, (YT + Y0) / 2, 4.2, 1.2, 2.8, .1, putz('#f6efe0', .2), 0)])
    box(.52, (YT + Y0) / 2 - .1, H - .12, .05, Y0 * -1 + YT, .3, anstrich('#fbf1de'), .01); kiste(.5, (YT + Y0) / 2 - .1, H, .06, 2.6, 1.6, wt, 0); kiste(1.0, YT - .22, H, 1.1, .06, 1.6, wt, 0)
    kiste((X0 + X1) / 2, Y0 / 2, -.1, X1 - X0 + .2, -Y0 + .2, .1, fliesen(.2, .2, '#e6d9bd', '#7b8f92', '#8f8672', 0, .3, True, dreck=.34, nass=(.12, -.42, .5)), 0)
    haustuerblatt()
    with grp('treppe'):
        treppe_rauf(.56, X1, YT, 10)
    flurkram(X0, X1, Y0, YT)
    lichtlos(draussen(1.0, .24, 0, 0, 'r', 3))
    # Licht: kuehles Morgenlicht durch Seitenfenster und Tuerglas, warme Deckenlampe, Kueche hinten
    bl._world('#dfe8f0', '#dfe8f0', .34)
    flaechenlicht(1.03, .32, 1.6, .5, 1.1, 150, '#e2eefa', (-.9, -2.0, .2)); flaechenlicht(0, .3, 2.3, .85, .3, 60, '#e2eefa', (0, -1.6, .1)); flaechenlicht(0, -.1, 1.62, .4, .5, 12, '#e2eefa', (0, -1.6, .4))
    lampe_decke(.0, -1.75, H, 1.2); point(0, -1.75, H - .42, 15, '#ffdcae', .12); flaechenlicht(0, -2.0, H - .06, 1.6, 2.4, 14, '#fff0dc', (0, -1.9, 0)); point(1.0, -3.9, 3.7, 24, '#ffe2ba', .2); flaechenlicht(-.75, -3.7, H - .06, .9, 1.6, 14, '#ffe8c8', (-.7, -3.6, 0))
    ANK.update({'tuer': (0, 0, 0), 'du': (.0, -1.32, 0), 'schlitz': (0, KL_Y, SLZ), 'schlitz_innen': (0, -.01, SLZ), 'klappe_scharnier': (0, KL_Y, SLZ + SLH / 2 + .012), 'uhr': (X0 + .052, UHR_H[1], UHR_H[2]), 'matte': (0, -.42, .02), 'klinke': (-.37, -.09, 1.03), 'haken': (X0 + .12, -1.75, 1.42), 'los_unten': (0, -.3, .022)})
    return dict(cam=((1.28, -1.85, .92), (-.45, -.55, .78), 21), exp=.1)


def kueche_hinten(x, y):
    """Warmer Kuechenwinkel hinter der offenen Tuer am Flurende, Blick nach -y."""
    def f():
        m = putz('#f0c98a', .15)
        kiste(0, 1.75, 0, 3, .1, 2.6, m, 0)
        for s in (-1, 1):
            kiste(s * 1.4, .9, 0, .1, 1.8, 2.6, m, 0)
        kiste(0, .9, -.05, 3, 1.8, .06, fliesen(.3, .3, '#c98a5a', '#b97848', '#8a6a4a', 0, .4), 0); licht_durch([kiste(0, .9, 2.6, 3, 1.8, .1, '#fff0d8', 0)])
        w = anstrich('#6f9a8a', .45, .3, .5, unten=.3); a = holz_('#a8713c', 'x', .4)
        box(.1, 1.45, .08, 1.9, .5, .78, w, .01); box(.1, 1.43, .86, 1.96, .56, .04, a, .01)
        for i in range(4):
            box(-.6 + i * .47, 1.19, .13, .42, .02, .68, anstrich('#7fac9b', .45), .01); ball(-.45 + i * .47, 1.17, .7, .015, messing(), sub=2)
        box(.1, 1.6, 1.5, 1.7, .22, .03, a, .006)
        for i, c in enumerate(('#d9624a', '#f2b63c', '#fff3dc', '#5f8fb0', '#7fae5a', '#d9795c')):
            cyl(-.6 + i * .24, 1.58, 1.53, .05, .14 + .04 * (i % 2), mat(c, .5), bevel=.008)
        cyl(.1, 1.42, .9, .1, .16, metall('#c9552e', .3), bevel=.02); tube([(.2, 1.42, .97), (.3, 1.42, 1.05)], .014, metall('#c9552e', .3)); cyl(-.42, 1.4, .9, .05, .12, mat('#f6ead2', .4), bevel=.008)
        point(0, .9, 2.3, 34, '#ffc67e', .15)
    lichtlos(bau(f, x, y, 0, 180))


def lampe_decke(x, y, H, an=1.6):
    """Emaillierte Schirmlampe an Stab."""
    g = messing(); cyl(x, y, H - .03, .06, .03, g, bevel=.008); cyl(x, y, H - .3, .008, .28, g)
    s = cyl(x, y, H - .42, .2, .13, anstrich('#2f6a5f', .35, .2, .4, '#d8d0c0'), r2=.05, bevel=.004); i = cyl(x, y, H - .424, .19, .1, mat('#fff4d8', .6, emit=an * .5), r2=.05); b = ball(x, y, H - .4, .06, mat('#fff0cc', .4, emit=an * 2.4), sub=3)
    licht_durch([s, i, b])


def haustuerblatt():
    """Haustuer von innen. Blatt x -.46.. .46, Oberflaeche y -.02, Schlitz als echtes Loch. Gruppen: tuer, klappe."""
    f, f2, w = anstrich('#2f6b64', .36, .35, .7, '#b79a72', .4, .25), anstrich('#3a7d74', .36, .35, .6, '#b79a72', 0, .25), anstrich('#fbf1de', .4, .3, .6, unten=.35); g = messing(.24)
    with grp('tuer'):
        for s in (-1, 1):
            box(s * .48, .06, 0, .05, .16, 2.12, w, .006); box(s * .545, -.014, 0, .1, .036, 2.6, w, .01); box(s * .548, -.03, 0, .05, .02, 2.6, w, .008)
        box(0, .06, 2.07, .92, .16, .07, w, .006); box(0, -.014, 2.5, 1.2, .036, .11, w, .01); box(0, .06, 2.455, .92, .16, .05, w, .006)
        for q in (-.15, .15):
            box(q, .06, 2.13, .03, .05, .34, w, .005)
        box(0, .07, 2.13, .92, .004, .33, scheibe('#dfeaf0', .03, .85), 0); box(0, .05, -.01, .96, .2, .03, metall('#9a958c', .45), .004)
        a0, a1, z0, z1 = -SLB / 2, SLB / 2, SLZ - SLH / 2, SLZ + SLH / 2
        gb, gu, go = .19, 1.3, 1.84                                        # Glasausschnitt oben
        for u0, u1, w0, w1 in ((-.455, a0, .012, z1), (a1, .455, .012, z1), (a0, a1, .012, z0), (-.455, .455, z1, gu), (-.455, -gb, gu, go), (gb, .455, gu, go), (-.455, .455, go, 2.065)):
            kiste((u0 + u1) / 2, .005, w0, u1 - u0, .05, w1 - w0, f, 0)
        def feld(u0, u1, w0, w1):
            box((u0 + u1) / 2, -.024, w0, u1 - u0, .016, w1 - w0, f2, .007); box((u0 + u1) / 2, -.034, w0 + .035, u1 - u0 - .07, .014, w1 - w0 - .07, f, .006)
        feld(-.37, -.03, .14, .58); feld(.03, .37, .14, .58)
        for u0, u1 in ((-.37, .37),):                                      # Leiste ueber dem Schlitz
            box(0, -.026, .87, .76, .02, .035, f2, .007); feld(-.37, .37, .95, 1.2)
        box(0, .005, gu, 2 * gb, .006, go - gu, scheibe('#dfeaf0', .03, .9), 0)
        for s in (-1, 1):
            box(s * (gb - .004), -.024, gu - .03, .035, .03, go - gu + .06, f2, .008); box(s * .063, -.012, gu, .012, .014, go - gu, metall('#6a6a6e', .5), .002)
        for w0 in (gu - .03, go - .005):
            box(0, -.024, w0, 2 * gb + .03, .03, .035, f2, .008)
        for q in (.33, .66):
            box(0, -.012, gu + (go - gu) * q, 2 * gb, .014, .012, metall('#6a6a6e', .5), .002)
        # Messingrahmen des Schlitzes, Buerste, Licht von draussen
        r = .032
        for q0, q1 in ((z0 - r, z0), (z1, z1 + r)):
            box(0, -.025, q0, SLB + 2 * r, .012, q1 - q0, g, .003)
        for s in (-1, 1):
            box(s * (SLB / 2 + r / 2), -.025, z0, r, .012, SLH, g, .003); cyl(s * (SLB / 2 + r / 2), -.031, SLZ - .004, .007, .006, metall('#a87f34', .4), rot=(90, 0, 0), seg=14); box(s * (SLB / 2 + r / 2), -.035, SLZ - .001, .01, .001, .002, '#4a3514', 0)
        for (cx, cz, sx, sz) in ((0, z0 - .002, SLB, .004), (0, z1 - .002, SLB, .004)):
            box(cx, .005, cz, sx, .05, sz, g, 0)
        licht_durch([kiste(0, .028, z0, SLB - .07, .003, SLH, mat('#c9d6de', emit=.7), 0)])
        rr = random.Random(3); B = [[], []]; q = a0 - .004
        while q < a1:
            for lg in (0, .004, .008):                                    # drei Lagen Borsten, dazwischen schimmert es nur in der Mitte
                t = SLZ + rr.uniform(-.005, .005); o = rr.uniform(-.003, .003); e = rr.uniform(0, .003)
                for za, zb in ((z0, t - .0012), (z1, t + .0012)):
                    B[rr.random() < .4].append([(q + e, -.004 + lg, za), (q + e + .0036, -.004 + lg, za), (q + e + .0036 + o, -.006 + lg, zb), (q + e + o, -.006 + lg, zb)])
            q += .0036
        flaeche(B[0], mat('#2a2428', .9)); flaeche(B[1], mat('#5a4c42', .9))
        # Klinke (links), Schloss, Riegel, Kette, Baender, Spion
        box(-.37, -.028, .9, .05, .01, .27, g, .005); tube([(-.37, -.03, 1.03), (-.37, -.082, 1.03), (-.35, -.09, 1.03), (-.25, -.088, 1.026)], .012, g); ball(-.247, -.088, 1.026, .015, g, sub=3); cyl(-.37, -.036, .94 - .003, .009, .006, '#241d18', rot=(90, 0, 0), seg=14)
        tube([(-.37, -.035, .94), (-.37, -.06, .94)], .003, metall()); tube([(-.37 + math.sin(t) * .016, -.068, .922 + math.cos(t) * .018) for t in [i / 14 * 6.283 for i in range(14)]], .002, metall(), True); box(-.366, -.068, .85, .02, .006, .045, mat('#d9422f', .5), .004)
        box(-.38, -.045, 1.24, .11, .04, .08, g, .008); cyl(-.4, -.075, 1.275, .016, .02, g, rot=(90, 0, 0), bevel=.004)
        box(-.47, -.05, 1.49, .05, .02, .05, g, .004)
        for i in range(11):
            u = i / 10; tube([(-.45 + .2 * u + math.cos(t) * .009, -.05 - (i % 2) * .004, 1.51 - .1 * math.sin(u * math.pi) + math.sin(t) * .006) for t in [j / 8 * 6.283 for j in range(8)]], .0022, g, True)
        for q in (.24, 1.05, 1.86):
            cyl(.462, -.03, q, .012, .11, g, seg=14, bevel=.003)
    with grp('klappe'):
        box(0, KL_Y - .001, SLZ - SLH / 2 - .008, SLB + .018, .005, SLH + .018, g, .002); tube([(-SLB / 2 - .009, KL_Y - .003, SLZ + SLH / 2 + .012), (SLB / 2 + .009, KL_Y - .003, SLZ + SLH / 2 + .012)], .0055, g); tube([(-SLB / 2 - .006, KL_Y - .004, SLZ - SLH / 2 - .007), (SLB / 2 + .006, KL_Y - .004, SLZ - SLH / 2 - .007)], .004, g)


def flurkram(X0, X1, Y0, YT):
    r = random.Random(8); g = messing()
    # Fussmatte (Kokos, abgetreten), Pfuetzchen, Schmutz
    box(0, -.42, 0, .86, .5, .02, flausch('#a87f4c', '#6a4a2a', 40), .006); box(0, -.42, .0008, .74, .38, .0205, flausch('#7a3a30', '#4a221c', 40), .004); box(0, -.42, .0016, .68, .32, .021, flausch('#b08854', '#6f4f2e', 40), .004)
    for i in range(26):
        ball(r.gauss(0, .5), r.uniform(-1.1, -.1), .002, r.uniform(.003, .009), mat('#5a4a3a', 1), (1.3, 1, .4), sub=1)
    with grp('l'):
        def uhr_():
            zifferblatt(UHR_H[3], holz_('#8a5530', 'z', .4))
        bau(uhr_, X0, UHR_H[1], UHR_H[2], 90)
        def gard():
            h = holz_('#a8713c', 'x', .45); box(0, -.016, 1.36, 1.35, .032, .13, h, .01); box(0, -.12, 1.7, 1.42, .24, .026, h, .008)
            for s in (-1, 1):
                prism([(0, 0), (.2, 0), (0, -.15)], .025, h, (s * .6, -.01, 1.7), (0, 0, -90), .004)
            xs = (-.54, -.27, 0, .27, .54)
            for x in xs:
                box(x, -.036, 1.375, .03, .008, .1, g, .004); tube([(x, -.038, 1.45), (x, -.1, 1.44), (x, -.115, 1.475)], .007, g); ball(x, -.115, 1.482, .012, g, sub=2); tube([(x, -.038, 1.4), (x, -.07, 1.385), (x, -.078, 1.41)], .006, g)
            bau(lambda: mantel('#a8463c', '#7e2f2a', .86, .2, 0, '#e8d8b0', seed=4), -.54, -.12, 1.44); bau(lambda: mantel('#5f7a9a', None, .92, .21, 0, '#fff3dc', guertel='#3f5878', seed=1), -.27, -.13, 1.44)
            bau(lambda: mantel('#7a8a4a', '#5f6e38', .6, .16, 1, '#fff3dc', seed=2), .0, -.12, 1.43)
            for s in (-1, 1):                                                 # Schal
                box(.27 + s * .04, -.115, .86, .075, .03, .58, mat('#d99a2e', 1, noise=.2, noise_scale=40), .012)
                for q in range(4):
                    box(.27 + s * .04, -.117, .92 + q * .13, .078, .031, .045, mat('#f6e6c8', 1), .008)
            tube([(.27 + math.sin(t) * .05, -.115, 1.41 + math.cos(t) * .05) for t in [k / 14 * 6.283 for k in range(14)]], .026, mat('#d99a2e', 1, noise=.2), True)
            def tasche():                                                     # Einkaufsnetz
                m = mat('#c9a06a', .95, noise=.2, noise_scale=40); tuch(lambda u, w: ((u - .5) * .34 * (1 - .12 * w), -.05 - .04 * math.sin(u * 3.14) * (1 - w), -.62 + .4 * w), 12, 6, m); tuch(lambda u, w: ((u - .5) * .34 * (1 - .12 * w), -.02, -.62 + .4 * w), 12, 6, m)
                for s in (-1, 1):
                    tube([(s * .08, -.04, -.22), (s * .05, -.04, -.05), (0, -.04, 0)], .007, m)
            bau(tasche, .54, -.07, 1.44)
            # Ablage: Hut, Koerbe, Schachtel
            cyl(-.45, -.13, 1.726, .17, .012, mat('#5a4a3a', .95)); cyl(-.45, -.13, 1.736, .1, .1, mat('#5a4a3a', .95), r2=.085, bevel=.025); cyl(-.45, -.13, 1.74, .102, .025, mat('#2a2430', .9))
            cyl(.0, -.12, 1.726, .13, .13, mat('#b98a50', .95, noise=.35, noise_scale=40), r2=.15); [ball(-.05 + i * .05, -.12 + .03 * (i % 2), 1.87, .05, mat(c, 1, noise=.2, noise_scale=40), sub=3) for i, c in enumerate(('#5f8fb0', '#d8566e', '#e8c98a'))]
            box(.46, -.12, 1.726, .32, .2, .15, mat('#7a8fa8', .85, noise=.08), .01); box(.46, -.12, 1.84, .335, .212, .045, mat('#e0cfa8', .85), .008)
            # Schuhbank
            for z in (.1, .36):
                ah.kisten([(0, -.07 - q * .09, z, 1.3, .07, .02) for q in range(4)], h, .004)
            for s in (-1, 1):
                box(s * .64, -.19, 0, .03, .36, .42, h, .006)
            ah.kisten([(0, -.05 - q * .095, .42, 1.36, .088, .028) for q in range(4)], h, .006)
            for i, c in enumerate(('#6a4a35', '#3f6a8a', '#b5533c', '#2f3550')):
                schuhpaar(c, -.45 + i * .29, -.19, .12, r.uniform(-6, 6))
            box(-.36, -.19, .448, .4, .3, .055, mat('#c96a4c', 1, noise=.12, noise_scale=26), .025, 3); bau(lambda: buecher(-.1, .1, 0, 0, 4, .14, .2), .4, -.2, .448, 0)
        bau(gard, X0, -1.85, 0, 90)
        for c, s, y, a in (('#c8372c', .82, -.28, 84), ('#2f5a8a', 1., -.92, 96)):   # Stiefelpaare
            for q in (-1, 1):
                bau(lambda: stiefel(c, s=s), X0 + .25 + r.uniform(-.015, .015), y + q * .07, 0, a + q * 6)
        bau(lambda: (box(0, -.012, 0, .3, .024, .22, holz_('#a8713c', 'x'), .008), [(tube([(-.1 + i * .066, -.03, .06), (-.1 + i * .066, -.05, .055), (-.1 + i * .066, -.055, .075)], .003, g), box(-.1 + i * .066, -.045, -.03 - .012 * (i % 2), .022, .005, .07, metall('#c9ccd2' if i % 2 else '#c9a24a', .35), .004)) for i in range(4)]), X0, -.62, 1.08, 90)
        bau(lambda: bild(0, 0, 0, .44, .34, 1), X0, -3.05, 1.5, 90); bau(lambda: fotokinder(.3, .24, 1), X0, -3.55, 1.55, 90); bau(lambda: bild(0, 0, 0, .3, .4, 3), X0, -4.0, 1.42, 90)
        def kommode():                                                       # Kommode hinten links
            w = anstrich('#c9824a', .42, .35, .7, '#e8d0a8', .2); a = holz_('#8a5530', 'x', .4)
            box(0, -.17, .08, .95, .32, .68, w, .012); box(0, -.175, .76, 1.0, .36, .03, a, .01)
            for s in (-1, 1):
                for z in (.12, .34, .55):
                    box(s * .235, -.335, z, .44, .018, .19, anstrich('#d8945c', .42), .008); tube([(s * .235 - .05, -.345, z + .1), (s * .235 - .04, -.365, z + .095), (s * .235 + .04, -.365, z + .095), (s * .235 + .05, -.345, z + .1)], .005, g)
            s = lampenschirm(-.32, -.17, .79, .12, .16, an=1.4); bau(lambda: zimmerpflanze(.4, '#5f8fb0', '#4f8a5a', 5), .3, -.17, .79); cyl(.02, -.2, .79, .08, .03, mat('#f2e2c0', .4), r2=.11, bevel=.006)
            for i in range(3):
                box(.0 + i * .02, -.2, .815 + i * .004, .05, .018, .004, metall('#c9ccd2', .35), .002, i * 50)
        bau(kommode, X0, -3.45, 0, 90); point(X0 + .2, -3.76, 1.2, 5, '#ffc27a', .08)
    with grp('r'):
        def heiz():
            m = anstrich('#f6efe0', .35, .2, .4)
            for i in range(9):
                box(-.36 + i * .09, -.07, .15, .068, .08, .5, m, .022)
            for z in (.2, .6):
                tube([(-.42, -.07, z), (.42, -.07, z)], .013, m)
            tube([(.42, -.07, .2), (.47, -.07, .2), (.47, -.07, 0)], .011, m); cyl(.44, -.07, .57, .022, .07, '#efe6d0', rot=(0, 90, 0))
        bau(heiz, X1, -.8, 0, -90)
        for i, z in enumerate((0, 0)):                                        # Schirmstaender
            pass
        cyl(1.28, -.24, 0, .12, .46, metall('#4f6a5f', .5, matt=.5), r2=.13, bevel=.008)
        for i, (c, a) in enumerate((('#c8372c', 8), ('#2f3550', -9), ('#d99a2e', 3))):
            def schirm():
                cyl(0, 0, .02, .008, .56, mat(c, .9), r2=.04, seg=14); cyl(0, 0, .58, .04, .02, mat(c, .9), r2=.012, seg=14); cyl(0, 0, .6, .006, .16, metall()); tube([(math.cos(t) * .03 - .03, 0, .76 + math.sin(t) * .035) for t in [j / 8 * 3.6 for j in range(9)]], .009, holz_('#8a5530'))
            bau(schirm, 1.28 + .05 * math.cos(i * 2.1), -.24 + .05 * math.sin(i * 2.1), .03, i * 70, 1, (a, a * .6))
        bau(lambda: bild(0, 0, 0, .46, .36, 0), X1, -.8, 1.42, -90); bau(lambda: zettel(.2, .28, '#fff8e6', 5, '#c96a4c', 2), X1, -1.35, 1.35, -90); bau(lambda: fotokinder(.34, .28, 3), X1, -1.85, 1.5, -90)
    # Ranzen an der Treppe, Ball
    def ranzen():
        box(0, 0, .02, .34, .18, .36, mat('#3f6f9f', .85, noise=.1), .05); box(0, -.1, .2, .35, .02, .17, mat('#2f5578', .85), .03); box(0, -.105, .05, .26, .05, .13, mat('#d99a2e', .85), .02)
        for s in (-1, 1):
            box(s * .09, -.118, .17, .03, .012, .06, g, .004)
        tube([(-.05, 0, .37), (-.05, 0, .42), (.05, 0, .42), (.05, 0, .37)], .009, '#2a2430')
    bau(ranzen, .36, -2.42, 0, 160)
    # Leuchter: Tropfen unter den Schirmen
    ball(-.95, -4.55, .11, .11, mat('#d9624a', .6, noise=.15), sub=4); licht_durch([])


# ================================================================ 2 Geburtstag
def tischdecke(r, fall, z, m, falten=11, seed=2):
    """Runde Decke: liegt bis r auf, faellt in weichen Falten."""
    rr = random.Random(seed); n, V, F = 132, [(0, 0, z)], []
    stufen_ = [(r * .5, 0, 0), (r - .02, 0, 0), (r + .006, .006, 0), (r + .016, .03, .25), (r + .03, fall * .4, .7), (r + .045, fall * .75, 1.), (r + .05, fall, 1.1)]
    for q, d, w in stufen_:
        for i in range(n):
            a = i / n * 6.283; f = math.sin(a * falten + .6 * math.sin(a * 3)) * .03 * w
            V.append((math.cos(a) * (q + f), math.sin(a) * (q + f), z - d))
    F += [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(len(stufen_) - 1):
        F += [(1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n) for i in range(n)]
    o = ah.netz(V, F, m, True); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .003
    return o


def karomat(c, c2, b=.1, mitte=(0, 0)):
    """Gewebtes Karo (Tischdecke, Handtuch)."""
    k = K('karo'); p = _pos(k); q = []
    for i in (0, 1):
        q.append(k.r('GREATER_THAN', k.r('FRACT', k.r('DIVIDE', k.r('ADD', p[i], 40. + b / 4), b)), .5))
    s = k.r('MULTIPLY', k.r('ADD', q[0], q[1]), .5); col = k.mix(s, rgb(c), rgb(c2))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(4, 5), (.5, 0.), (.75, 1.)), .2), col, rgb(ton(c2, .7)))
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .95; k.b.inputs['Sheen Weight'].default_value = .2; _bump(k, k.r('ADD', k.rauschen(190, 2), k.rauschen(6, 3)), .3, .003)
    return k.m


def geschenkmat(c, c2, art=0, s=.07):
    """Geschenkpapier: Punkte oder Streifen, leicht glaenzend, mit Knittern."""
    k = K('papier'); v = k.n('TexCoord').outputs['Object']; p = k.n('SeparateXYZ'); k.l(v, p.inputs[0]); u = k.r('ADD', p.outputs[0], k.r('MULTIPLY', p.outputs[1], .83)); w = k.r('ADD', p.outputs[2], k.r('MULTIPLY', p.outputs[1], .4))
    if art == 0:
        a, b = [k.r('SUBTRACT', k.r('FRACT', k.r('ADD', k.r('DIVIDE', q, s), 20.)), .5) for q in (u, w)]; f = k.r('LESS_THAN', k.r('ADD', k.r('MULTIPLY', a, a), k.r('MULTIPLY', b, b)), .07)
    else:
        f = k.r('LESS_THAN', k.r('FRACT', k.r('ADD', k.r('DIVIDE', k.r('ADD', u, w), s), 20.)), .45)
    k.l(k.mix(f, rgb(c), rgb(c2)), k.b.inputs['Base Color']); _rauh(k, .38, .12, 5); _bump(k, k.rauschen(9, 3), .35, .008)
    return k.m


def geschenk(b, t, h, c, c2, band, art=0, schleife=True):
    box(0, 0, 0, b, t, h, geschenkmat(c, c2, art), .006); m = mat(band, .35)
    box(0, 0, -.001, b + .004, .035, h + .003, m, .002); box(0, 0, -.001, .035, t + .004, h + .003, m, .002)
    if schleife:
        for i in range(6):
            a = i / 6 * 6.283 + .3; tube([(0, 0, h), (math.cos(a) * .05, math.sin(a) * .05, h + .045), (math.cos(a) * .085, math.sin(a) * .085, h + .03), (math.cos(a) * .05, math.sin(a) * .05, h + .006), (0, 0, h)], .007, m).scale = (1, 1, 1)
        ball(0, 0, h + .015, .017, m, sub=2)


def knuellpapier(r, m, seed=1, flach=.55):
    """Zerknuelltes Geschenkpapier."""
    from mathutils import noise as mn
    o = ball(0, 0, r * flach * .8, r, m, sub=4); of = Vector((seed * 3.1, seed * 1.7, 0))
    for v in o.data.vertices:
        q = mn.cell(v.co * (3.2 / r) + of) * .32 + mn.noise(v.co * (2.2 / r) + of) * .4; v.co *= 1 + q; v.co.z = max(v.co.z * flach, -r * flach * .78)
    for p in o.data.polygons:
        p.use_smooth = False


def papierbahn(b, l, m, seed=1, z=.004):
    """Aufgerissene Papierbahn auf dem Boden, Rand gezackt, wellt sich."""
    r = random.Random(seed); zack = [r.uniform(-.05, .05) for _ in range(25)]
    tuch(lambda u, v: ((u - .5) * b, (v - .5) * l + (zack[int(u * 24)] if v in (0, 1) else 0), z + abs(math.sin(u * 5 + seed) * math.sin(v * 4 + seed)) * .06 * b + .09 * max(0, u - .82) ** 1 * 3), 24, 14, m)


def ballon(c, l=1.3, s=1.):
    k = K('ballon'); k.b.inputs['Base Color'].default_value = rgb(c); k.b.inputs['Roughness'].default_value = .32; k.b.inputs['Coat Weight'].default_value = .4; k.b.inputs['Subsurface Weight'].default_value = .25; k.b.inputs['Subsurface Radius'].default_value = (.08, .04, .03); _bump(k, k.rauschen(30, 2), .03, .002)
    o = ball(0, 0, 0, .145 * s, k.m, (1, 1, 1.16), sub=5)
    for v in o.data.vertices:
        if v.co.z < 0:
            f = 1 - .28 * (-v.co.z / (.145 * s)) ** 2; v.co.x *= f; v.co.y *= f
    cyl(0, 0, -.19 * s, .016 * s, .022 * s, k.m, r2=.005 * s, seg=14); tube([(math.sin(i * .7) * .012, math.cos(i * .9) * .01, -.185 * s - i * l / 14) for i in range(15)], .0018, '#f4ead0')


def girlande(p0, p1, durch, cols, n=16, d=.17):
    """Wimpelkette aus Stoff, leicht verdreht."""
    a, b = Vector(p0), Vector(p1); P_ = [a.lerp(b, i / (n * 2)) - Vector((0, 0, durch * math.sin(i / (n * 2) * math.pi))) for i in range(n * 2 + 1)]; tube(P_, .004, '#efe2c4'); q = (b - a).normalized(); rr = random.Random(n)
    for i in range(n):
        m, w = P_[2 * i + 1], rr.uniform(-.02, .035); h = Vector((-q.y, q.x, 0)) * w; c = cols[i % len(cols)]; x = q * ((b - a).length / n * .42)
        tuch(lambda u, v: tuple(m + x * ((u - .5) * 2 * (1 - v)) + Vector((0, 0, -d * v - .002)) + h * v * (1 + math.sin(u * 3)) + Vector((-q.y, q.x, 0)) * .006 * math.sin(u * 6 + i)), 6, 5, mat(c, .95, noise=.1, noise_scale=20))


def kuchen10():
    """Schokokuchen auf Fussplatte, Mitte im Ursprung (Tischplatte), zehn Kerzen im Kreis. Dochtspitzen: KERZEN."""
    p = mat('#f6f0e2', .25, noise=.03); cyl(0, 0, 0, .075, .012, p, bevel=.004); cyl(0, 0, .01, .03, .045, p, r2=.05); cyl(0, 0, .05, .19, .014, p, bevel=.006, seg=64)
    kr = K('teig'); kr.l(kr.mix(kr.rampe(kr.rauschen(40, 5), (.4, 0.), (.65, 1.)), rgb('#6a3d22'), rgb('#4a2815')), kr.b.inputs['Base Color']); kr.b.inputs['Roughness'].default_value = .9; _bump(kr, kr.rauschen(60, 5), .7, .006)
    gu = K('guss'); gu.l(gu.mix(gu.rampe(gu.rauschen(7, 4), (.4, 0.), (.7, 1.)), rgb('#5a2f1a'), rgb('#44220f')), gu.b.inputs['Base Color']); gu.b.inputs['Roughness'].default_value = .25; gu.b.inputs['Coat Weight'].default_value = .5; _bump(gu, gu.rauschen(16, 3), .25, .006)
    cr = mat('#fff0d6', .7, noise=.06, bump=.2, noise_scale=20)
    cyl(0, 0, .064, .155, .05, kr.m, bevel=.008, seg=64); cyl(0, 0, .112, .157, .014, cr, bevel=.006, seg=64); cyl(0, 0, .124, .155, .046, kr.m, bevel=.008, seg=64); cyl(0, 0, .166, .162, .016, gu.m, bevel=.007, seg=64)
    r = random.Random(3)
    for i in range(22):
        a = i / 22 * 6.283; l = r.uniform(.012, .05); tube([(math.cos(a) * .158, math.sin(a) * .158, .174), (math.cos(a) * .1625, math.sin(a) * .1625, .172 - l)], .0095, gu.m); ball(math.cos(a) * .1625, math.sin(a) * .1625, .172 - l, .0105, gu.m, sub=2)
    for i in range(16):
        a = i / 16 * 6.283; ball(math.cos(a) * .137, math.sin(a) * .137, .188, .016, cr, (1, 1, .9), sub=3)
    for i in range(70):
        a, q = r.uniform(0, 6.283), .118 * math.sqrt(r.random()); o = box(math.cos(a) * q, math.sin(a) * q, .182, .011, .0035, .0035, mat(r.choice(('#e2453a', '#ffd23e', '#5fb0d8', '#8ecb4b', '#fff')) if 0 else r.choice(('#e2453a', '#ffd23e', '#5fb0d8', '#8ecb4b', '#ffffff')), .5), .001, r.uniform(0, 180))
    for i, (x, y, z) in enumerate(KERZEN):
        c = ('#d9422f', '#f2b63c', '#5f8fc0', '#fff3dc', '#6fae5a')[i % 5]; m = K('wachs'); g = m.r('GREATER_THAN', m.r('FRACT', m.r('MULTIPLY', m.r('ADD', _pos(m)[2], m.r('MULTIPLY', m.r('ARCTAN2', m.r('SUBTRACT', _pos(m)[1], y), m.r('SUBTRACT', _pos(m)[0], x)), .0032)), 50.)), .5)
        m.l(m.mix(g, rgb(c), rgb('#fff8ea')), m.b.inputs['Base Color']); m.b.inputs['Roughness'].default_value = .4; m.b.inputs['Subsurface Weight'].default_value = .2; m.b.inputs['Subsurface Radius'].default_value = (.01, .006, .004)
        cyl(x, y, .18, .0055, z - .18 - .008, m.m, seg=14, bevel=.001); tube([(x, y, z - .009), (x + .001, y, z)], .0011, '#2a2018')


KERZEN = [(round(.092 * math.cos(i / 10 * 6.283 + .31), 4), round(.092 * math.sin(i / 10 * 6.283 + .31), 4), round(.262 + .004 * ((i * 3) % 4), 4)) for i in range(10)]


def esstuhl(c='#a8713c', polster='#c96a4c'):
    """Holzstuhl, Lehne hinten (+y), Sitz z .46."""
    h = holz_(c, 'z', .42); hx = holz_(c, 'x', .42)
    box(0, 0, .42, .42, .4, .03, hx, .012); box(0, -.005, .445, .37, .35, .03, mat(polster, 1, noise=.12, noise_scale=22), .014)
    for s in (-1, 1):
        cyl(s * .17, -.16, 0, .015, .43, h, r2=.02, seg=16); tube([(s * .175, .17, 0), (s * .17, .175, .45), (s * .165, .205, .7), (s * .155, .235, .92)], .017, h); tube([(s * .17, -.16, .2), (s * .17, .17, .2)], .01, h)
    tube([(-.17, 0, .2), (.17, 0, .2)], .01, h)
    for z, y in ((.6, .19), (.74, .208), (.87, .228)):
        box(0, y, z, .32, .018, .07, hx, .008)


def gedeck(c, krumen=0, seed=1):
    """Kuchenteller mit Gabel, Blickrichtung egal."""
    p = mat('#f8f2e4', .22, noise=.03); cyl(0, 0, 0, .06, .006, p, r2=.09, seg=48, bevel=.002); cyl(0, 0, .005, .088, .006, p, r2=.098, seg=48, bevel=.002); tube([(math.cos(t) * .09, math.sin(t) * .09, .012) for t in [i / 40 * 6.283 for i in range(40)]], .003, mat(c, .4), True)
    g = metall(); tube([(.125, -.07, .004), (.125, .02, .008)], .003, g); box(.125, .045, .005, .016, .035, .003, g, .001)


def glas_(c, z=.09):
    k = K('glas'); k.b.inputs['Base Color'].default_value = rgb('#eaf4f4'); k.b.inputs['Roughness'].default_value = .05; k.b.inputs['Alpha'].default_value = .3
    cyl(0, 0, 0, .028, .115, k.m, r2=.036, seg=28); cyl(0, 0, .004, .0265, z, mat(c, .2), r2=.033, seg=28)


def geburtstag(v):
    regen = v == 'geburtstagr'
    X0, X1, Y0, Y1, H = -2.35, 2.5, -3.0, 1.9, 2.6
    FE = (1.18, 1.5, .88, 2.18)                                        # Fenster: Mitte x, Breite, z0, z1
    wt = tapete('#e6c794', '#dcb87e', .24, '#b4553f', .2); unten = anstrich('#f3e8d2', .42, .3, .5, unten=.3)
    with grp('h'):
        wand(X0 - .1, X1 + .1, Y1, H, wt, [(FE[0] - FE[1] / 2, FE[0] + FE[1] / 2, FE[2], FE[3])], t=.24); fenster_ein('scheibe', FE[0], Y1, FE[2], 0, FE[1], FE[3] - FE[2], 2, (.68,), .24)
        W_ = an_wand('x', Y1, -1); W_(X0, X1, 0, .012, 0, .8, unten, 0); W_(X0, X1, 0, .04, .8, .845, unten, .01); leiste('x', X0, X1, Y1, -1, oben=1, H=H)
        for i in range(9):
            W_(X0 + .08 + i * .54, X0 + .54 + i * .54, .008, .02, .2, .72, unten, .006)
    with grp('l'):
        kiste(X0 - .05, (Y0 + Y1) / 2, 0, .1, Y1 - Y0, H, wt, 0); W_ = an_wand('y', X0, 1); W_(Y0, Y1, 0, .012, 0, .8, unten, 0); W_(Y0, Y1, 0, .04, .8, .845, unten, .01); leiste('y', Y0, Y1, X0, 1, oben=1, H=H)
    with grp('r'):
        kiste(X1 + .05, (Y0 + Y1) / 2, 0, .1, Y1 - Y0, H, wt, 0); W_ = an_wand('y', X1, -1); W_(Y0, Y1, 0, .012, 0, .8, unten, 0); W_(Y0, Y1, 0, .04, .8, .845, unten, .01); leiste('y', Y0, Y1, X1, -1, oben=1, H=H)
    with grp('v'):
        kiste((X0 + X1) / 2, Y0 - .05, 0, X1 - X0 + .2, .1, H, wt, 0)
    licht_durch([kiste((X0 + X1) / 2, (Y0 + Y1) / 2, H, X1 - X0 + .3, Y1 - Y0 + .3, .1, putz('#f8f0e0', .15), 0)])
    bretter(X0, X1, Y0, Y1, 'x', '#b5793f', .15)
    cyl(0, .05, 0, 1.55, .012, flausch('#8f4a3c', '#6e342a'), seg=80, bevel=.004); cyl(0, .05, .001, 1.4, .0125, flausch('#d9b98a', '#b5925f'), seg=80); cyl(0, .05, .002, 1.33, .013, flausch('#8f4a3c', '#6e342a'), seg=80)
    # Tisch
    h = holz_('#a8713c', 'x', .4); cyl(0, 0, .715, .59, .03, h, seg=80, bevel=.008); cyl(0, 0, .06, .05, .66, h, r2=.06, seg=24)
    for i in range(4):
        a = i * 90 + 45; bau(lambda: prism([(0, .02), (.34, 0), (.36, .035), (.05, .2), (0, .2)], .06, h, bevel=.008), 0, 0, 0, a)
    tischdecke(.622, .2, .75, karomat('#f7efdd', '#c9564a', .12))
    r = random.Random(4)
    for i, (a, c) in enumerate(((205, '#d9422f'), (335, '#f2b63c'), (30, '#5f8fc0'), (150, '#6fae5a'))):
        x, y = .43 * math.cos(math.radians(a)), .43 * math.sin(math.radians(a)); bau(lambda: gedeck(c), x, y, .7515, a + 90); x, y = .5 * math.cos(math.radians(a + 27)), .5 * math.sin(math.radians(a + 27)); bau(lambda: glas_(('#e8963a', '#c8453a')[i % 2], .06 + .02 * (i % 3)), x, y, .7515)
    for i in range(5):                                                   # Serviettenstapel: DIE Servietten aus Kapitel 03
        box(-.42, .02, .7515 + i * .0035, .165, .165, .003, mat('#fdf6e4', .98, noise=.04), .001, 12 + r.uniform(-5, 5))
    for i in range(46):                                                  # Konfetti und Kruemel
        a, q = r.uniform(0, 6.28), .58 * math.sqrt(r.random())
        if q > .23:
            box(math.cos(a) * q, math.sin(a) * q, .7515, .011, .011, .0012, mat(r.choice(('#e2453a', '#ffd23e', '#5fb0d8', '#8ecb4b', '#e58aa0')), .7), 0, r.uniform(0, 90))
    for i in range(60):
        a, q = r.uniform(0, 6.28), r.uniform(.7, 1.9); box(math.cos(a) * q, math.sin(a) * q * .8, .0135, .013, .013, .0012, mat(r.choice(('#e2453a', '#ffd23e', '#5fb0d8', '#8ecb4b', '#e58aa0')), .7), 0, r.uniform(0, 90))
    with grp('stuehle'):
        for x, y, a, c in ((-.98, .1, 82, '#c96a4c'), (1.02, .22, -76, '#5f8a7a'), (-.62, -.98, 150, '#d9a03c'), (.72, -.95, 212, '#c96a4c')):
            bau(lambda: esstuhl(polster=c), x, y, .013, a)
    with grp('kuchen'):
        bau(kuchen10, 0, 0, .7515)
    # Anrichte hinten links mit Geschenken
    def anrichte():
        w = anstrich('#5f8a86', .42, .35, .7, '#d8c49a', .25); a = holz_('#8f5a30', 'x', .38); g = messing()
        box(0, -.22, .09, 1.5, .42, .72, w, .012); box(0, -.225, .81, 1.56, .46, .035, a, .01); box(0, -.03, .845, 1.5, .05, .12, w, .01)
        for s in (-1, 1):
            box(s * .7, -.22, 0, .07, .36, .1, a, .01)
        for i in range(3):
            x = (i - 1) * .49; box(x, -.435, .62, .46, .018, .15, anstrich('#6f9a95', .42), .008); box(x, -.435, .13, .46, .018, .46, anstrich('#6f9a95', .42), .008); ball(x, -.455, .695, .016, g, sub=2); ball(x + .17, -.455, .4, .016, g, sub=2)
        z = .845
        bau(lambda: geschenk(.34, .26, .2, '#d9422f', '#fff3dc', '#f2c84a', 0), -.5, -.22, z, 8); bau(lambda: geschenk(.24, .2, .13, '#4f86b8', '#f7e6c0', '#fff3dc', 1), -.46, -.2, z + .203, -14); bau(lambda: geschenk(.2, .2, .26, '#f2c14e', '#d9604a', '#c8372c', 1, True), -.17, -.2, z, 20)
        cyl(.36, -.2, z, .055, .17, mat('#e8dcc0', .3, noise=.05), r2=.04, bevel=.01)
        for i in range(8):
            t = i * .8; X_, Y_ = .36 + math.cos(t) * .1, -.2 + math.sin(t) * .08; tube([(.36, -.2, z + .15), (X_, Y_, z + .3 + .04 * (i % 3))], .004, '#5f8a4a'); [ball(X_ + math.cos(k * 1.257) * .022, Y_ + math.sin(k * 1.257) * .022, z + .315 + .04 * (i % 3), .02, mat(('#e2557a', '#fff3dc', '#f2b63c')[i % 3], .9), (1, 1, .5), sub=2) for k in range(5)]; ball(X_, Y_, z + .325 + .04 * (i % 3), .013, mat('#f2c84a', .9), sub=2)
        s = lampenschirm(.63, -.2, z, .13, .18, an=1.0 if regen else .6, c='#f0d090')
        for i, c in enumerate(('#e8963a', '#c8453a')):
            k = K('flasche'); k.b.inputs['Base Color'].default_value = rgb(c); k.b.inputs['Roughness'].default_value = .08; k.b.inputs['Coat Weight'].default_value = .6; cyl(.12 + i * .09, -.3, z, .035, .17, k.m, bevel=.008); cyl(.12 + i * .09, -.3, z + .17, .033, .05, k.m, r2=.014); cyl(.12 + i * .09, -.3, z + .22, .015, .02, mat('#fff3dc', .5)); cyl(.12 + i * .09, -.3, z + .05, .0357, .07, mat('#fff3dc', .8))
    with grp('anrichte'):
        bau(anrichte, -1.32, Y1, 0, 0)
    with grp('deko'):
        cols = ('#d9422f', '#f2b63c', '#5f8fc0', '#6fae5a', '#f3e6cc', '#e58aa0')
        girlande((X0 + .03, Y1 - .06, 2.42), (.33, Y1 - .05, 2.46), .24, cols, 15); girlande((.33, Y1 - .05, 2.46), (X1 - .04, Y1 - .3, 2.44), .06, cols, 12, .13); girlande((X0 + .05, Y0 + .3, 2.44), (X0 + .05, Y1 - .1, 2.42), .24, cols, 24)
        for i, q in enumerate('10'):                                        # grosse Pappzahl 10 ueber der Anrichte
            bau(lambda: (text(q, 0, 0, 0, .52, geschenkmat('#d9422f' if i == 0 else '#4f86b8', '#f7e0b0', i), extrude=.018, font='LilitaOne.ttf'), tube([(0, -.0, .17), (0, .02, .42)], .0025, '#efe2c4')), -1.52 + i * .36, Y1 - .05, 1.62, 0, 1, (0, (-5, 6)[i]))
        for x, y, z, c, s in ((-2.02, 1.45, 1.95, '#d9422f', 1.), (-2.12, 1.2, 1.72, '#f2b63c', .95), (2.25, 1.35, 1.98, '#5f8fc0', 1.), (2.2, 1.08, 1.74, '#6fae5a', .9), (2.32, 1.55, 1.7, '#e58aa0', .85)):
            bau(lambda: ballon(c, 1.1, s), x, y, z)
        bau(lambda: bild(0, 0, 0, .5, .38, 1), -.58, Y1, 1.38); bau(lambda: fotokinder(.3, .24, 1), -.15, Y1, 1.5); bau(lambda: bild(0, 0, 0, .42, .54, 3), X0, .6, 1.3, 90); bau(lambda: fotokinder(.36, .3, 0), X0, -.1, 1.42, 90); bau(lambda: bild(0, 0, 0, .5, .4, 0), X1, .2, 1.4, -90)
    with grp('papier'):
        for x, y, q, m, s in ((-1.5, -.55, .17, geschenkmat('#d9422f', '#fff3dc', 0, .05), 1), (1.55, .75, .14, geschenkmat('#4f86b8', '#f7e6c0', 1, .06), 2), (-1.72, .75, .12, geschenkmat('#f2c14e', '#d9604a', 1, .05), 3), (1.8, -.3, .16, geschenkmat('#6fae5a', '#fff3dc', 0, .05), 4)):
            bau(lambda: knuellpapier(q, m, s), x, y, 0, s * 40)
        for x, y, b, l, m, a, s in ((-1.35, 1.0, .6, .45, geschenkmat('#6fae5a', '#fff3dc', 0, .06), 24, 1), (1.62, -.75, .7, .5, geschenkmat('#d9422f', '#fff3dc', 0, .06), -30, 2), (1.95, .75, .45, .6, geschenkmat('#f2c14e', '#d9604a', 1, .07), 12, 3)):
            bau(lambda: papierbahn(b, l, m, s), x, y, 0, a)
        bau(lambda: karton(.42, .32, .3, True), 1.95, 1.4, 0, -20); bau(lambda: spielauto(), -1.0, 1.05, .012, 18)
    # Vorhaenge, Fensterbrett
    vm = mat('#7f9f98', .95, noise=.08, noise_scale=6)
    for s in (-1, 1):
        vorhang(FE[0] + s * .93 - .14, FE[0] + s * .93 + .14, .35, 2.38, vm, 4, .032, Y1 - .1); box(FE[0] + s * .93, Y1 - .1, 1.25, .26, .1, .045, mat('#d9a03c', .9), .014)
    tube([(FE[0] - 1.1, Y1 - .1, 2.4), (FE[0] + 1.1, Y1 - .1, 2.4)], .014, messing())
    bau(lambda: zimmerpflanze(.36, '#c96a4c', '#5a9a5a', 4), FE[0] + .52, Y1 - .1, FE[2], 0, .7); cyl(FE[0] - .52, Y1 - .1, FE[2], .04, .09, mat('#5f8fb0', .4), r2=.055, bevel=.006); ball(FE[0] - .52, Y1 - .1, FE[2] + .14, .06, mat('#6fae5a', .9), lumpy=.35, sub=3)
    def heiz():
        m = anstrich('#f6efe0', .35, .2, .4)
        for i in range(13):
            box(-.54 + i * .09, -.075, .15, .068, .08, .52, m, .022)
        for z in (.2, .62):
            tube([(-.6, -.075, z), (.6, -.075, z)], .013, m)
    bau(heiz, FE[0], Y1, 0)
    with grp('lampe'):
        lampe_decke(0, 0, 2.52, 1.4 if regen else .9); tube([(0, 0, 2.5), (0, 0, 2.6)], .008, messing())
    lichtlos(draussen(FE[0], Y1 + .24, 0, 0, 'r' if regen else 't', 5, weit=17.))
    if regen:
        bl._world('#d9e0e8', '#d9e0e8', .36); flaechenlicht(FE[0], Y1 - .16, 1.6, 1.3, 1.1, 75, '#d9e6f4', (-.4, -.6, .5)); point(0, 0, 1.98, 26, '#ffcf90', .12); point(-.69, Y1 - .22, 1.12, 9, '#ffc27a', .08); flaechenlicht(-.2, -1.5, H - .06, 2.4, 1.6, 40, '#ffe6c4', (0, .3, .6))
    else:
        bl._world('#eef2f4', '#eef2f4', .42); dach(X0 - .3, X1 + .3, Y0 - .3, Y1 + .27, H + .12); bl._sun((57, 0, 148), 2.4, '#fff0d0', 1.2); flaechenlicht(FE[0], Y1 - .16, 1.6, 1.3, 1.1, 80, '#eef5fb', (-.5, -.7, .5)); point(0, 0, 1.98, 12, '#ffd59a', .12); flaechenlicht(-.2, -1.5, H - .06, 2.4, 1.6, 52, '#fff0da', (0, .3, .6))
    ANK.update({'du': (0, .82, .013), 'kuchen': (0, 0, .7515), 'tisch': (0, 0, .75), 'serviette': (-.42, .02, .77), 'fenster': (FE[0], Y1, 1.5), 'mama': (-.95, .75, .013), 'opa': (.95, .85, .013)})
    for i, (x, y, z) in enumerate(KERZEN):
        ANK['kerze%d' % (i + 1)] = (x, y, round(.7515 + z, 4))
    return dict(cam=((-.3, -2.3, 1.6), (.25, .9, 1.05), 24), exp=.05 if regen else 0.)


# ================================================================ 3 Feuerwehrzimmer
def spielauto(l=.34, c=ROTL, leiter_=True):
    """Rotes Spielzeug-Loeschauto aus Holz, laengs x, Front +x, ohne Schrift."""
    m, w, g, s_ = anstrich(c, .3, .25, .8, '#e0b888', 0, .3), mat('#f6ecd6', .45, noise=.05), mat('#8fc0d4', .12), mat('#2b2b30', .75); q = l / .34
    def f():
        box(-.045, 0, .035, .235, .12, .085, m, .008); box(.12, 0, .035, .095, .12, .105, m, .014); box(0, 0, .025, .33, .1, .02, s_, .004); box(-.045, 0, .07, .236, .1215, .012, w, .001); box(.12, 0, .07, .0955, .1215, .012, w, .001)
        box(.168, 0, .09, .004, .1, .038, g, .002)
        for s in (-1, 1):
            box(.125, s * .0605, .09, .055, .003, .036, g, .002); ball(.168, s * .042, .055, .011, mat('#ffe9a8', .3, emit=.3), (.4, 1, 1), sub=2)
            for x in (-.105, .11):
                cyl(x, s * .056, 0, .03, .022, s_, rot=(90, 0, 0), bevel=.004, seg=28).location.z = .03; cyl(x, s * .068, 0, .014, .003, w, rot=(90, 0, 0), seg=18).location.z = .03
            for i in range(3):
                box(-.12 + i * .068, s * .0605, .086, .056, .003, .028, mat('#c9ccd2', .35, .6), .001)
        cyl(.12, 0, .14, .014, .018, mat('#3f86e0', .15, emit=.6), bevel=.004)
        if leiter_:
            a = neu(lambda: ([box(-.03, s * .024, 0, .25, .008, .012, holz_('#d9a45c', 'x'), .002) for s in (-1, 1)], [cyl(-.14 + i * .031, 0, .003, .0035, .048, holz_('#d9a45c', 'y'), rot=(90, 0, 0), seg=8) for i in range(8)]))
            for o in a:
                o.matrix_basis = Matrix.Translation((-.02, 0, .135)) @ Matrix.Rotation(-.16, 4, 'Y') @ o.matrix_basis
    bau(f, s=q)


def hydrant():
    m, g = anstrich(ROTL, .4, .4, .9, '#d8c8a8', .3), messing(.35)
    cyl(0, 0, 0, .11, .03, m, bevel=.008); cyl(0, 0, .03, .068, .34, m, r2=.062); cyl(0, 0, .36, .085, .03, m, bevel=.008); ball(0, 0, .39, .072, m, (1, 1, .9), sub=4); cyl(0, 0, .45, .018, .03, g, seg=6)
    for a in (0, 180):
        bau(lambda: (walze(.085, 0, .27, .032, .05, m, 'x'), walze(.112, 0, .27, .038, .018, g, 'x', .003, 6)), rot=a)
    bau(lambda: (walze(.09, 0, .25, .042, .06, m, 'x'), walze(.122, 0, .25, .05, .02, g, 'x', .003, 6)), rot=-90)


def schlauch_wand():
    """Aufgerollter Schlauch am Haken mit Messing-Strahlrohr, Rueckseite y 0."""
    m = flausch('#e0d2ac', '#b8a67c', 40, .1); g = messing(); r = random.Random(2); P_ = []
    box(0, -.012, .1, .16, .024, .12, holz_('#8a5530', 'x'), .01); tube([(0, -.02, .16), (0, -.12, .15), (0, -.14, .19)], .011, g)
    for j in range(5):
        for i in range(30):
            a = i / 30 * 6.283; q = .165 + j * .006 + .006 * math.sin(a * 3 + j); P_.append((math.sin(a) * q, -.035 - j * .019 + r.uniform(-.002, .002), -.01 + math.cos(a) * q * 1.05))
    P_ += [(.05, -.1, .16), (.14, -.12, .02), (.17, -.12, -.2), (.15, -.11, -.36)]
    tube(P_, .0125, m); bau(lambda: (cyl(0, 0, -.06, .017, .06, g, seg=20), cyl(0, 0, -.2, .009, .14, g, r2=.016, seg=20), cyl(0, 0, -.215, .012, .02, g, seg=20)), .15, -.11, -.35)


def flamme(s, x, y, z, m1, m2):
    """Zwei flache Flammenformen auf einer Wandflaeche."""
    A_ = [(-.3, 0), (.3, 0), (.42, .25), (.3, .5), (.33, .66), (.16, .56), (.06, 1.), (-.12, .72), (-.2, .86), (-.4, .45), (-.42, .2)]
    prism([(a * s, b * s) for a, b in A_], .004, m1, (x, y, z)); prism([(a * s * .55, b * s * .55) for a, b in A_], .004, m2, (x, y - .004, z + s * .03))


def fw_poster(art, w=.6, h=.8):
    """Poster ohne Schrift, Rueckseite y 0: 0 Loeschauto, 1 Helm, 2 Leiter am Haus, 3 Flamme mit Schlauch."""
    p = lambda c: mat(c, .8, noise=.03); y = -.006
    tuch(lambda u, v: ((u - .5) * w, -.003 - .01 * max(0, u - .9) * 6 * max(0, .15 - v) * 6, v * h), 20, 20, p(('#f2cf86', '#2f4a78', '#a9cfe0', '#f6e4c0')[art]))
    for s in (-1, 1):
        for q in (.02, h - .03):
            box(s * (w / 2 - .02), y - .001, q, .05, .001, .018, mat('#e8dcb8', .4), 0, 0)
    rot, w_, d, g = p('#c4261f'), p('#fbf2de'), p('#2a2a36'), p('#8fc0d4')
    if art == 0:
        prism([(-w / 2, 0), (w / 2, 0), (w / 2, h * .26), (-w / 2, h * .26)], .002, p('#6f7a80'), (0, y + .002, 0)); z = h * .24
        for i, (a, b) in enumerate(((-.2, .3), (.0, .4), (.18, .33))):
            box(a, y + .002, z, .16, .002, b, p(('#d9a070', '#c98a6a', '#e0b890')[i]), 0); [box(a - .04 + .08 * (k % 2), y + .001, z + .15 + .08 * (k // 2), .035, .002, .045, p('#fff0b8'), 0) for k in range(4)]
        box(-.055, y - .002, z, .33, .003, .15, rot, .004); box(.17, y - .002, z, .12, .003, .17, rot, .012); box(-.0, y - .004, z + .045, .46, .002, .018, w_, 0); box(.18, y - .005, z + .09, .075, .002, .055, g, .004); [box(-.16 + i * .1, y - .004, z + .085, .08, .002, .05, p('#c9ccd2'), 0) for i in range(3)]
        for a in (-.14, .15):
            cyl(a, y - .004, z - .035, .045, .003, d, rot=(90, 0, 0)).location.z = z + .002; cyl(a, y - .006, z, .02, .003, w_, rot=(90, 0, 0)).location.z = z + .002
        o = box(-.02, y - .004, z + .18, .36, .002, .012, w_, 0); o.rotation_euler = (0, -.25, 0); o = box(-.03, y - .004, z + .215, .36, .002, .012, w_, 0); o.rotation_euler = (0, -.25, 0); ball(.17, y - .003, z + .185, .018, p('#3f86e0'), (1, .15, 1), sub=3)
    elif art == 1:
        for i in range(12):
            a = i / 12 * 6.283; prism([(0, .0), (-.03, min(h * .47, w * .46)), (.03, min(h * .47, w * .46))], .001, p('#3f6296'), (0, y + .001, h * .5), (0, math.degrees(a), 0))
        T = [(-.17, 0), (.17, 0), (.165, .06), (.13, .14), (.06, .19), (-.06, .19), (-.13, .14), (-.165, .06)]; prism(T, .004, rot, (0, y - .002, h * .42)); prism([(-.23, 0), (.23, 0), (.19, .035), (-.19, .035)], .004, p('#a01d18'), (0, y - .004, h * .4)); prism([(-.045, 0), (.045, 0), (.055, .08), (0, .115), (-.055, .08)], .003, p('#f2c84a'), (0, y - .006, h * .45)); box(0, y - .003, h * .6, .02, .004, .02, rot, 0); prism([(-.012, 0), (.012, 0), (.012, .15), (-.012, .15)], .003, p('#a01d18'), (0, y - .005, h * .47)) if 0 else None
        for s in (-1, 1):                                                    # gekreuzte Beile
            o = box(0, y + .0005, 0, .018, .002, .5, p('#d9a45c'), 0); o.location = (0, y, h * .3); o.rotation_euler = (0, s * .8, 0); prism([(0, 0), (.09, -.02), (.09, .09), (0, .06)][::s] if s > 0 else [(0, 0), (-.09, -.02), (-.09, .09), (0, .06)], .003, p('#d5d8dc'), (s * .175, y - .001, h * .3 + .13))
    elif art == 2:
        box(.12, y, 0, .3, .002, h * .72, p('#e0b080'), 0); [box(.05 + .13 * (k % 2), y - .002, .12 + .15 * (k // 2), .07, .002, .09, p('#fff0b8' if k != 4 else '#f28a3a'), 0) for k in range(6)]; prism([(-.18, 0), (.18, 0), (0, .12)], .002, p('#a8432f'), (.12, y - .001, h * .72))
        for s in (0, .045):
            o = box(0, y - .004, 0, .012, .002, .56, w_, 0); o.location = (-.12 + s, y - .004, .28); o.rotation_euler = (0, .42, 0)
        for i in range(8):
            u = -.24 + i * .068; box(-.12 + .0225 + u * math.sin(.42), y - .005, .28 + u * math.cos(.42), .05, .002, .009, w_, 0)
        flamme(.12, .115, y - .004, .42, p('#e8622a'), p('#f8c23a')); box(-.2, y - .002, .0, .16, .003, .09, rot, .006)
    else:
        flamme(.5, .03, y, .12, p('#d9422f'), p('#f2942f')); flamme(.2, .03, y - .008, .14, p('#f8c23a'), p('#fff0b0')); tube([(-.26 + .52 * i / 20, y - .004, .06 + .025 * math.sin(i * .9)) for i in range(21)], .008, p('#e8dcb8'))


def feuerbett():
    """Bett als Loeschauto, laengs y: Kopfende y 0 (Wand), Fussende y -2.05, Mitte x 0, Breite 1.0, Liegeflaeche z .47."""
    m, w, d, g = anstrich(ROTL, .34, .3, .8, '#e0b888', .25, .3), anstrich('#f6ecd6', .4, .3, .5), mat('#26262b', .8, noise=.2, noise_scale=12), metall('#d5d8dc', .3); r = random.Random(3)
    for s in (-1, 1):
        prism([(-2.05, .1), (0, .1), (0, .78), (-.42, .78), (-.55, .56), (-2.05, .56)], .035, m, (s * .5, 0, 0), (0, 0, 90), .006)
        box(s * .52, -1.02, .3, .008, 2.0, .06, w, .002)
        for y in (-.45, -1.6):
            cyl(s * .53, y, 0, .18, .05, d, rot=(0, 90, 0), bevel=.014, seg=48).location.z = .18; cyl(s * .556, y, 0, .09, .01, g, rot=(0, 90, 0), bevel=.003).location.z = .18
            for i in range(6):
                a = i * 1.047; ball(s * .563, y + math.cos(a) * .055, .18 + math.sin(a) * .055, .008, g, sub=2)
        for i in range(2):
            box(s * .522, -.95 - i * .0 - i * .28, .39, .012, .25, .13, mat('#c9ccd2', .4, .6), .006); [box(s * .529, -.95 - i * .28, .4 + j * .024, .004, .24, .004, '#8f949c', 0) for j in range(5)]
    box(0, -2.06, .1, 1.04, .04, .56, m, .012); box(0, -2.085, .3, 1.05, .012, .06, w, .002); box(0, -2.085, .13, .96, .03, .06, g, .008)
    for s in (-1, 1):
        cyl(s * .37, -2.09, .47 - .015, .06, .03, g, rot=(90, 0, 0), bevel=.008).location.z = .47; cyl(s * .37, -2.108, .47, .046, .006, mat('#ffeebc', .2, emit=.35), rot=(90, 0, 0)).location.z = .47
    for i in range(5):
        box(0, -2.084, .41 + i * .03, .44, .012, .014, g, .003)
    box(0, -.02, .1, 1.04, .04, .92, m, .012); cyl(0, -.02, 1.02, .05, .05, mat('#3f86e0', .15, emit=.5), bevel=.012); box(0, -.02, 1.0, .3, .05, .03, g, .006)
    box(0, -1.03, .3, .96, 1.98, .15, mat('#f8f2e4', .95, noise=.04), .04)
    # Bettdecke rot mit Leitern, Flammen, Helmen; Falten
    dz = lambda x, y: .015 * math.sin(x * 9 + y * 4) + .012 * math.sin(y * 13 + x * 3) + .018 * math.sin(x * 3.1 - y * 2)
    fl = lambda x, y: .495 + dz(x, y) - .17 * max(0, (abs(x) - .43) / .09) ** 1.4
    tuch(lambda u, q: ((u - .5) * 1.04, -2.0 + 1.36 * q, fl((u - .5) * 1.04, -2.0 + 1.36 * q)), 60, 60, K_stoff('#b8342b'))
    tuch(lambda u, q: ((u - .5) * 1.03, -.7 + .2 * q, fl((u - .5) * 1.03, -.7 + .2 * q) + .022 * math.sin(q * 3.1) + .008), 60, 8, K_stoff('#f4e6c4'))
    A_ = [(-.3, 0), (.3, 0), (.42, .25), (.3, .5), (.33, .66), (.16, .56), (.06, 1.), (-.12, .72), (-.2, .86), (-.4, .45), (-.42, .2)]
    Hl = [(-.62, 0), (.62, 0), (.62, .1), (.42, .1), (.4, .3), (.25, .5), (0, .58), (-.25, .5), (-.4, .3), (-.42, .1), (-.62, .1)]
    F1, F2, F3 = [], [], []
    for i in range(4):
        for j in range(6):
            cx, cy, a = -.345 + i * .23, -1.9 + j * .22 + (.1 if i % 2 else 0), r.uniform(-.3, .3); q = lambda P_, s, e: [(cx + (x * math.cos(a) - y * math.sin(a)) * s, cy + (x * math.sin(a) + y * math.cos(a)) * s, fl(cx + x * s, cy + y * s) + e) for x, y in P_]
            if (i + j) % 2:
                F1.append(q(A_, .11, .005)); F2.append(q([(x, y + .08) for x, y in A_], .06, .0065))
            else:
                F3.append(q(Hl, .085, .005))
    flaeche(F1, mat('#f2942f', .95)); flaeche(F2, mat('#f8d25a', .95)); flaeche(F3, mat('#f4e6c4', .95))
    o = box(0, -.3, .49, .72, .42, .15, K_stoff('#f4e6c4'), .07, 4); o.rotation_euler.x = .22; o2 = box(.0, -.3, .5, .73, .06, .155, K_stoff('#b8342b'), .03, 4); o2.rotation_euler.x = .22


def K_stoff(c, k_=.14):
    """Baumwolle: matt, Fadenbump, sanfte Flecken."""
    k = K('stoff'); k.l(k.mix(k.rampe(k.rauschen(3, 5), (.4, 0.), (.7, 1.)), rgb(c), rgb(ton(c, .84))), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .95; k.b.inputs['Sheen Weight'].default_value = .25; _bump(k, k.r('ADD', k.rauschen(210, 2), k.rauschen(5, 4)), .28, .004)
    return k.m


TI_F = (-.62, -1.35, .7)                                                # Schreibtisch: Mitte der Platte


def schreibtisch(regen=True):
    """Holztisch mit Blockbeinen, Mitte im Ursprung, 1.25 x .62, Platte z .7. Schreibplatz frei (x -.25..+.3, y -.2..+.28). DU sitzt bei y +.55, schaut nach -y."""
    a = holz_('#c08a4c', 'x', .42); w = anstrich('#c23a30', .4, .3, .8, '#e0b888', .2); g = messing()
    box(0, 0, .665, 1.25, .62, .035, a, .01); box(0, -.27, .56, 1.14, .025, .1, a, .006)
    for s in (-1, 1):
        for q in (-.26, .26):
            box(s * .57, q, 0, .055, .055, .67, w, .01)
    box(.4, .0, .18, .32, .5, .46, w, .01); [box(.4, .258, .2 + i * .145, .28, .014, .13, anstrich('#e0b23c', .42), .006) for i in range(3)]
    r = random.Random(5); z = .701
    for i in range(7):                                                   # Farbkleckse und Kratzer auf der Platte
        ball(r.uniform(-.55, .55), r.uniform(-.28, .28), z, r.uniform(.002, .006), mat(r.choice(('#c4261f', '#3f6fa8', '#c9862f')), .6), (1, 1, .06), sub=2)
    def becher_():
        cyl(0, 0, 0, .038, .1, mat('#c4261f', .35, noise=.05), bevel=.005); cyl(0, 0, .03, .0385, .014, mat('#f6ecd6', .4))
        for i, c in enumerate(('#c4261f', '#3f6fa8', '#f2b63c', '#5f9f5a', '#2a2a30', '#e8792e')):
            t = i * 1.047; tube([(math.cos(t) * .01, math.sin(t) * .01, .03), (math.cos(t) * .034, math.sin(t) * .034, .165)], .0055, mat(c, .5)); tube([(math.cos(t) * .034, math.sin(t) * .034, .165), (math.cos(t) * .037, math.sin(t) * .037, .18)], .004, mat('#e8c890', .7))
    bau(becher_, -.46, -.12, z); bau(lambda: spielauto(.24), .44, -.19, z, 158)
    box(.44, .13, z, .21, .29, .012, mat('#f8f2e4', .95), .002, 9); box(.43, .12, z + .012, .21, .29, .002, mat('#fdf8ea', .95), .001, -4)  # Malblock: gemaltes Loeschauto
    bau(lambda: (box(0, -.02, 0, .11, .045, .0012, mat('#c4261f', .9), 0), box(.075, -.012, 0, .035, .06, .0012, mat('#c4261f', .9), 0), [cyl(x, -.05, 0, .013, .0014, '#2a2a30', seg=16) for x in (-.03, .07)], tube([(-.05, .015, .001), (.05, .05, .001)], .0016, '#2a2a30'), tube([(-.05, .026, .001), (.05, .061, .001)], .0016, '#2a2a30')), -.0 + .43, .13, z + .014, -4)
    tube([(.13, -.2, z + .005), (.22, -.24, z + .005)], .0055, mat('#3f6fa8', .5)); box(-.2, -.24, z, .045, .02, .012, mat('#f4f0e6', .8), .004, 20)
    def lampe_():
        m = anstrich('#c4261f', .3, .2, .6, '#d8d0c0', 0, .4); cyl(0, 0, 0, .075, .018, m, bevel=.006); tube([(0, 0, .015), (.05, 0, .2), (-.02, 0, .37)], .008, metall()); ball(.05, 0, .2, .013, m, sub=3)
        o = neu(lambda: (cyl(0, 0, -.04, .062, .09, m, r2=.03, seg=36), ball(0, 0, -.03, .028, mat('#fff0c8', .4, emit=3.), sub=3)))
        for q in o:
            q.matrix_basis = Matrix.Translation((-.06, 0, .37)) @ Matrix.Rotation(.5, 4, 'Y') @ q.matrix_basis
        licht_durch(o)
    bau(lampe_, -.52, .2, z, 200)


def drehhocker():
    m = anstrich('#c23a30', .4); cyl(0, 0, .38, .17, .03, holz_('#c08a4c', 'x'), bevel=.008); cyl(0, 0, .405, .155, .03, K_stoff('#4a6a8f'), bevel=.014)
    for i in range(4):
        a = i * 1.571 + .785; tube([(math.cos(a) * .1, math.sin(a) * .1, .39), (math.cos(a) * .17, math.sin(a) * .17, 0)], .014, m)


def feuerzimmer(v):
    X0, X1, Y0, Y1, H = -2.2, 2.05, -3.9, 0, 2.55; XT = 1.2
    FE = (-.62, 1.3, .92, 2.1)
    wt = putz('#8fb0c4', .22, fein=.5); unten = anstrich('#f3e8d2', .42, .3, .5, unten=.35)
    with grp('h'):
        wand(X0 - .1, X1 + .1, Y1, H, wt, [(FE[0] - FE[1] / 2, FE[0] + FE[1] / 2, FE[2], FE[3]), (XT - .5, XT + .5, 0, 2.07)], t=.12); fenster_ein('scheibe', FE[0], Y1, FE[2], 0, FE[1], FE[3] - FE[2], 2, (.68,), .12)
        leiste('x', X0, X1, Y1, -1, loecher=[(XT, 1.0)], oben=1, H=H, m=unten)
        bau(lambda: bau(lambda: tuer('kassette', '#c23a30', '#d04a3e', rahmen='#f3e8d2', offen=-0 + 72, seite=1), 0, 0), XT, Y1, 0); bau(flur_oben, XT, Y1)
    for g_, a in (('l', ('y', Y0, Y1, X0, 1)), ('r', ('y', Y0, Y1, X1, -1)), ('v', ('x', X0, X1, Y0, 1))):
        with grp(g_):
            if g_ == 'v':
                kiste((X0 + X1) / 2, Y0 - .05, 0, X1 - X0 + .2, .1, H, wt, 0)
            else:
                kiste(a[3] - a[4] * .05, (Y0 + Y1) / 2, 0, .1, Y1 - Y0, H, wt, 0)
            leiste(*a[:1], a[1], a[2], a[3], a[4], oben=1, H=H, m=unten)
    # Borte rundum: Schlauchlinie mit roten und gelben Feldern
    for a in (('x', X0, X1, Y1, -1), ('y', Y0, Y1, X0, 1), ('y', Y0, Y1, X1, -1)):
        W_ = an_wand(a[0], a[3], a[4]); n = round((a[2] - a[1]) / .16)
        for p, q in stuecke(a[1], a[2], [(FE[0], FE[1] + .22), (XT, 1.0)] if a[0] == 'x' else []):
            W_(p, q, 0, .006, 1.02, 1.1, mat('#f6ecd6', .8), 0); k_ = int((q - p) / .16)
            for i in range(k_):
                if i % 2 == 0:
                    W_(p + i * .16 + .01, p + i * .16 + .15, 0, .008, 1.035, 1.085, mat('#c23a30', .8), 0)
    licht_durch([kiste((X0 + X1) / 2, (Y0 + Y1) / 2, H, X1 - X0 + .3, Y1 - Y0 + .2, .1, putz('#f4efe4', .15), 0)]); bretter(X0, X1, Y0, Y1, 'x', '#c08c50', .15, seed=8); box(XT, .06, -.02, 1., .14, .035, holz_('#8f5a30', 'x'), .004)
    with grp('bett'):
        bau(feuerbett, X0 + .57, -.62 - .9, 0)
    with grp('tisch'):
        bau(schreibtisch, TI_F[0], TI_F[1])
        bau(drehhocker, TI_F[0], TI_F[1] + .6)
    with grp('wandkram'):
        bau(lambda: fw_poster(0, .74, .6), X0, -2.0, 1.35, 90); bau(lambda: fw_poster(1, .52, .7), X0, -2.85, 1.3, 90); bau(lambda: fw_poster(2, .52, .72), X0, -.95, 1.32, 90); bau(lambda: fw_poster(3, .5, .66), X1, -1.1, 1.3, -90); bau(lambda: fw_poster(1, .4, .5), .33, Y1, 1.42)
        bau(schlauch_wand, X1, -.45, 1.42, -90)
        # Holzleiter an der linken Wand hinten in der Ecke, lehnt schraeg
        def leiter_():
            m = holz_('#d0964e', 'z', .45)
            for s in (-1, 1):
                box(s * .19, 0, 0, .04, .065, 2.25, m, .008)
            for i in range(8):
                tube([(-.2, 0, .22 + i * .26), (.2, 0, .22 + i * .26)], .015, m)
        bau(leiter_, -1.72, -.42, 0, 0, 1, (-9, 0))
    with grp('regal'):                                                     # Regal rechts vorn mit Fuhrpark
        def reg():
            w = anstrich('#f6ecd6', .42, .3, .5, unten=.2)
            for z in (.02, .4, .78, 1.14):
                box(0, -.17, z, 1.15, .32, .03, w, .006)
            for s in (-1, 0, 1):
                box(s * .56, -.17, 0, .03, .32, 1.17, w, .006)
            box(0, -.012, .02, 1.12, .02, 1.12, mat('#b8483c', .8), 0)
            bau(lambda: spielauto(.36), -.28, -.17, 1.17, 12); bau(lambda: spielauto(.24, '#d8372c'), .1, -.2, 1.17, -160); bau(hydrant, .4, -.17, 1.17, 0, .72)
            bau(lambda: spielauto(.3), -.28, -.18, .81, 172); buecher(.02, .5, -.17, .81, 4, h=.25, cols=('#c4261f', '#f2b63c', '#f3e6cc', '#3f6fa8', '#b5533c')); bau(lambda: spielauto(.2, '#c4261f', False), -.42, -.18, .43, 20); bau(lambda: spielauto(.2, '#e0b23c'), -.15, -.2, .43, 200)
            for x, c in ((.28, '#c23a30'),):
                box(x, -.18, .43, .42, .27, .24, flausch(c, None, 14), .02); [ball(x - .12 + i * .08, -.18 + .05 * (i % 2), .69, .05, mat(q, .7), sub=3) for i, q in enumerate(('#f2b63c', '#3f6fa8', '#c4261f', '#f6ecd6'))]
            box(-.28, -.18, .05, .46, .27, .26, holz_('#c08a4c', 'x'), .01); box(.28, -.18, .05, .44, .27, .24, flausch('#e0b23c', None, 14), .02)
        bau(reg, X1, -2.35, 0, -90)
    with grp('teppich'):                                                   # Strassenteppich
        box(.45, -2.35, 0, 1.7, 1.25, .012, flausch('#7f9a6a', '#5f7a4c'), .005); q = flausch('#6a6a70', '#505058')
        for a, b, c, d in ((.45, -2.62, 1.7, .22), (.45, -2.02, 1.7, .22), (.05, -2.35, .22, 1.25), (1.0, -2.35, .22, 1.25)):
            box(a, b, .001 if c > 1 else .0022, c, d, .0125, q, .003)
        L = [[(x, y, .0142), (x + .06, y, .0142), (x + .06, y + .012, .0142), (x, y + .012, .0142)] for y in (-2.626, -2.026) for x in [-.36 + i * .12 for i in range(14)]]; flaeche(L, mat('#f3ecd8', 1))
        bau(lambda: spielauto(.36), .62, -2.0, .014, 4); bau(lambda: spielauto(.22, '#c4261f', False), 1.0, -2.5, .014, 80); bau(lambda: spielauto(.2, '#4f7fb0', False), .1, -2.62, .014, 182)
        for x, y, c, k_ in ((.52, -2.36, '#d9a070', .2), (.74, -2.3, '#c98a6a', .14)):         # Kloetzchenhaus, das "brennt"
            box(x, y, .012, .14, .12, k_, mat(c, .7, wood=True), .006, 8); prism([(-.085, 0), (.085, 0), (0, .07)], .13, mat('#b5402f', .7, wood=True), (x, y, .012 + k_), (0, 0, 8), .004)
    bau(hydrant, 1.72, -.35, 0, 20); bau(lambda: schuhpaar('#d8372c', 0, 0), .42, -.24, 0, 8)
    def girl():
        for i in range(9):                                                 # Kette aus kleinen Papierhelmen ueber dem Fenster
            pass
    # Fenster: Vorhaenge rot-gelb, Brett mit Autos
    vm = K_stoff('#d0a03a')
    for s in (-1, 1):
        vorhang(FE[0] + s * .8 - .12, FE[0] + s * .8 + .12, .8, 2.28, vm, 4, .028, Y1 - .09); box(FE[0] + s * .8, Y1 - .09, 1.35, .22, .09, .045, K_stoff('#b8342b'), .014)
    tube([(FE[0] - .96, Y1 - .09, 2.3), (FE[0] + .96, Y1 - .09, 2.3)], .013, holz_('#8f5a30', 'x')); bau(lambda: spielauto(.2), FE[0] - .4, Y1 - .1, FE[2], 6); bau(lambda: zimmerpflanze(.3, '#c23a30', '#5a9a5a', 4), FE[0] + .42, Y1 - .1, FE[2], 0, .62)
    lichtlos(draussen(FE[0], Y1 + .12, 0, 0, 'r', 7, -3.0, 13., True))
    # Licht: heller Regenmorgen durchs Fenster, Schreibtischlampe, warmer Flur
    bl._world('#e2eaf2', '#e2eaf2', .46); flaechenlicht(FE[0], Y1 - .14, 1.55, 1.1, 1.0, 105, '#e6f0fb', (.3, -2.2, .1)); flaechenlicht(0, -2.3, H - .06, 2.2, 2.2, 42, '#fff0da', (-.3, -1.8, 0)); point(TI_F[0] - .4, TI_F[1] + .14, 1.0, 7, '#ffd08a', .05); spot(XT, 1.0, 2.2, (XT - .5, -1.0, 0), 60, '#ffd9a0', 70, .6, .1)
    ANK.update({'du': (TI_F[0], TI_F[1] + .6, .435), 'du_boden': (TI_F[0], TI_F[1] + .6, 0), 'tisch': TI_F, 'papier': (TI_F[0] + .02, TI_F[1] + .08, .701), 'tuer': (XT, 0, 0), 'du_steht': (.75, -1.35, 0), 'bett': (X0 + .57, -2.5, .5), 'fenster': (FE[0], Y1, 1.5)})
    return dict(cam=((1.6, -3.7, 1.55), (-.5, -.6, .95), 21), exp=.05)


def flur_oben():
    """Stueck Flur hinter der offenen Zimmertuer: Wand, Bild, Kommode, warme Lampe."""
    w = tapete('#d9d2bb', '#c6c8b4', .2, '#a8523f', .2); kiste(.4, 1.55, 0, 2.7, .1, 2.55, w, 0); leiste('x', -.95, 1.7, 1.5, -1)
    for s in (-.56, 1):
        kiste(s * 1.7, .85, 0, .1, 1.5, 2.55, w, 0)
    bretter(-.95, 1.7, .12, 1.5, 'x', '#b5793f', .15, seed=3); licht_durch([kiste(.38, .8, 2.55, 2.7, 1.5, .1, '#f4efe4', 0)]); box(.38, .85, 0, 2.5, .7, .012, flausch('#3f6a72', '#2c4c54'), .004)
    bau(lambda: fotokinder(.42, .34, 0), -.12, 1.5, 1.35); bau(lambda: bild(0, 0, 0, .3, .24, 2), .38, 1.5, 1.45); point(0, .8, 2.3, 26, '#ffd9a0', .15)
    # Gelaender der Treppe nach unten
    m = anstrich('#f6ecd8'); [cyl(.75 + i * .12, .35, 0, .013, .85, m, seg=10) for i in range(6)]; tube([(.7, .35, .87), (1.6, .35, .87)], .028, holz_('#8f5a30', 'x'))


# ================================================================ 4 Fahrstuhlschacht
def beton(c='#a39d93', nass=.3, schalung=True, st=None):
    """Sichtbeton: Schalbrettfugen, Poren, Rostfahnen, Kalkspuren."""
    k = K('beton'); p = _pos(k); u = k.r('ADD', p[0], p[1])
    col = k.mix(k.rampe(k.rauschen(1.2, 8), (.32, 0.), (.7, 1.)), rgb(c), rgb(ton(c, .74)))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(4, 5, (1, 1, .05)), (.54, 0.), (.72, 1.)), nass), col, rgb('#5a544c'))
    col = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(2.6, 5, (1, 1, .08)), (.64, 0.), (.74, 1.)), .35), col, rgb('#a8683c'))
    f = k.r('MULTIPLY', k.r('LESS_THAN', k.r('FRACT', k.r('DIVIDE', k.r('ADD', p[2], 40.), .52)), .022), 1. if schalung else 0.)
    col = k.mix(k.r('MULTIPLY', f, .55), col, rgb('#5f5a52')); k.l(col, k.b.inputs['Base Color']); _rauh(k, .82, .12)
    po = k.rampe(k.rauschen(38, 2), (.66, 0.), (.7, 1.)); _bump(k, k.r('SUBTRACT', k.r('ADD', k.r('MULTIPLY', k.rauschen(12, 6), .8), k.r('MULTIPLY', f, -1.)), k.r('MULTIPLY', po, .7)), .5, .008)
    return k.m


def schnittbeton():
    """Schnittflaeche: heller Beton mit Kieseln."""
    k = K('schnitt'); v = k.n('TexVoronoi'); v.inputs['Scale'].default_value = 17; k.l(k.n('NewGeometry').outputs['Position'], v.inputs['Vector'])
    s = k.r('LESS_THAN', v.outputs['Distance'], .36); hell = k.n('SeparateColor'); k.l(v.outputs['Color'], hell.inputs[0])
    k.l(k.mix(s, rgb('#d8cbb0'), k.mix(hell.outputs[0], rgb('#a39a8c'), rgb('#c4a988'))), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .9; _bump(k, k.r('ADD', s, k.rauschen(50, 3)), .3, .004)
    return k.m


GRIFF = (.42, .78, 2.78)                                                # hier fasst der Baecker das Seil
KAB = (-.84, .84, .42, 1.74, -2.1, .2)                                  # Kabine x0 x1 y0 y1 Boden Dach


def aufzug(v):
    SX, SY, OG, UG = 1.15, 1.95, 1.2, -2.1; b, sch = beton(), schnittbeton(); g, st = metall('#b9bec6', .32, .14), metall('#7d8288', .42, .15); fett = metall('#8f8a80', .3, .2)
    z0, z1 = -4.2, 6.2
    kiste(0, SY + .1, z0, 2 * SX + .5, .2, z1 - z0, b, 0)
    with grp('l'):
        kiste(-SX - .12, SY / 2, z0, .24, SY, z1 - z0, b, 0)
    with grp('r'):                                                       # rechte Wand mit offener Schachttuer oben, geschlossener unten
        wand(0, SY, SX, z1, b, [(.38, 1.5, OG, OG + 2.12)], t=.24, achse='y', z0=z0)
    # Schnittflaechen vorn (y 0): Mauerwerk links, Decken und Gaenge rechts
    kiste(-SX - .12, -.012, z0, .24, .024, z1 - z0, sch, 0); zi = fliesen(.25, .083, '#b5694a', '#9c5840', '#c9bca4', .5, .85, lage='wand', mm=.01)
    kiste(-SX - 1.9, .1, z0, 3.3, .2, z1 - z0, zi, 0)
    with grp('gang'):
        for q, bo in ((OG, '#c9a878'), (UG, '#b8a890')):
            kiste(SX + 5.2, 1.0, q - .3, 10.0, 2.0, .3, sch, 0); kiste(SX + 5.2, 1.0, q - .012, 10.0, 1.96, .014, fliesen(.3, .3, bo, ton(bo, .86), '#7a7060', 0, .3, True), 0)
            kiste(SX + 5.2, 2.0, q, 10.0, .1, 3.0, tapete('#c9d0c0', '#b8c2b2', .2, None, .3), 0); kiste(SX + 5.2, 1.945, q, 10.0, .02, .95, anstrich('#7f9a8c', .42, .4, .5, unten=.3), 0); kiste(SX + 5.2, 1.935, q + .95, 10., .04, .04, anstrich('#efe6d0'), 0)
            kiste(SX + .12, -.012, q - .3 if q == OG else z0, .24, .024, .3 if q == OG else q - z0, sch, 0)
        kiste(SX + .12, -.012, OG + 2.12, .24, .024, 4, sch, 0); kiste(SX + .12, -.012, UG, .24, .024, 3.0, sch, 0); kiste(SX + 5.2, 1.0, OG + 3., 10., 2., 2.5, sch, 0); kiste(SX + 5.2, 1.0, z0, 10., 2., UG - .3 - z0, sch, 0); kiste(SX + 10.2, 1., z0, .1, 2.2, 10, sch, 0)
        x = SX + .24
        # Schachttuer oben: Zarge, Blatt zurueckgeschoben, Lichtschein, Absperrung
        for y in (.36, 1.52):
            box(x - .1, y, OG, .3, .06, 2.16, g, .006)
        box(x - .1, .94, OG + 2.1, .3, 1.2, .07, g, .006); box(x - .1, .94, OG - .02, .32, 1.16, .03, fett, .003)
        for i in range(2):
            box(x - .2 + i * .035, 1.36 + i * .05, OG + .01, .03, .34, 2.08, metall('#c9862f', .35, .15, (1, 1, .1)), .004)
        def rufknopf():
            box(0, -.01, 0, .1, .02, .2, g, .006); [cyl(0, -.022, .05 + i * .07, .022, .01, mat('#ffcf6a' if i else '#fff0d0', .3, emit=1.6 if i else .1), rot=(90, 0, 0), bevel=.003) for i in range(2)]
        bau(rufknopf, x + .25, 1.94, OG + 1.05)
        def kegel():
            box(0, 0, 0, .32, .32, .025, mat('#2f2f34', .8), .02); cyl(0, 0, .02, .115, .5, mat('#e8662a', .55, noise=.12), r2=.025); cyl(0, 0, .2, .082, .1, mat('#f6f0e4', .5), r2=.064); cyl(0, 0, .38, .05, .06, mat('#f6f0e4', .5), r2=.04)
        bau(kegel, x + .5, 1.2, OG); bau(kegel, x + .75, .35, OG, 20)
        def werkzeug():                                                  # Werkzeugkasten eines Baeckers: Nudelholz, Schneebesen, Broetchen
            r_ = anstrich('#c4392c', .35, .4, .8, '#9a9a9a'); box(0, 0, 0, .52, .24, .2, r_, .012); box(0, 0, .19, .49, .21, .012, mat('#3a2a26', .8), 0); tube([(-.22, 0, .2), (-.2, 0, .36), (.2, 0, .36), (.22, 0, .2)], .011, g)
            o = walze(-.02, .02, .25, .04, .3, holz_('#d9a868', 'x', .5), 'x', .01); [walze(-.02 + s * .2, .02, .25, .017, .1, holz_('#b9824a', 'x', .5), 'x', .006) for s in (-1, 1)]
            for i in range(5):
                a = i / 5 * 3.14; tube([(.14 + math.sin(t) * .035 * math.cos(a), -.05 + math.sin(t) * .035 * math.sin(a), .27 + .075 * (1 - math.cos(t)) / 1.) for t in [k / 10 * 3.14 for k in range(11)]], .002, metall())
            for q in ((.33, .02, .05), (.42, -.1, .05)):
                ball(*q, .065, mat('#d9984a', .75, noise=.3, noise_scale=9, bump=.3), (1.3, .9, .72), lumpy=.1, sub=4)
        bau(werkzeug, x + 1.0, .95, OG, 12); bau(lambda: bild(0, 0, 0, .5, .4, 1), x + .95, 1.95, OG + 1.4); bau(lambda: zimmerpflanze(.75, '#c96a4c', '#5a9a5a', 4), x + 1.75, 1.6, OG)
        bau(lambda: tuer('vier', '#8a5a3a', '#9c6a46', rahmen='#efe6d0'), x + 1.4, 1.94, UG)
        for q in (OG, UG):
            for u in (1., 4.):
                cyl(x + u, 1.0, q + 2.86, .16, .08, mat('#fff4d8', .5, emit=2.2), bevel=.02); point(x + u, 1.0, q + 2.6, 55, '#ffdca0', .15)
            bau(lambda: tuer('vier', '#8a5a3a', '#9c6a46', rahmen='#efe6d0'), x + 3.3, 1.94, q); bau(lambda: bild(0, 0, 0, .44, .34, 2), x + 2.45, 1.95, q + 1.4)
        # Fallrohr und Leitungen auf dem Mauerwerk links
        tube([(-SX - .62, -.1, z0), (-SX - .62, -.1, z1)], .055, metall('#8d9298', .5, .2, matt=.4)); [box(-SX - .62, -.06, z, .16, .1, .03, metall('#7d8288', .5), .004) for z in (-2.4, -.4, 1.6, 3.6)]; tube([(-SX - .42, -.02, z0), (-SX - .42, -.02, 1.3), (-SX - .3, -.02, 1.4)], .013, mat('#3a3a40', .6)); box(-SX - .42, -.05, .6, .16, .1, .22, anstrich('#7f8a8c', .5, .4, .8), .008)
    # Fuehrungsschienen, Halter, Gegengewicht, Kabel
    for s in (-1, 1):
        for a, c_ in ((.02, .1), (.055, .016)):
            box(s * (SX - a), 1.08, z0, .02 if a == .02 else .06, c_, z1 - z0, st if a == .02 else metall('#d9dde2', .16, .1, (1, 1, .05)), 0)
        for i in range(8):
            z = z0 + .5 + i * 1.3; box(s * (SX - .025), 1.08, z, .05, .34, .09, st, .004); [cyl(s * (SX - .055), 1.08 + q, z + .035, .016, .02, g, rot=(0, 90, 0), seg=6) for q in (-.12, .12)]
    for x in (-.42, .1):
        box(x, SY - .07, z0, .05, .07, z1 - z0, st, .004)
    box(-.16, SY - .1, 2.9, .5, .13, 1.7, anstrich('#4a5058', .5, .5, .9, '#8a5a3a'), .01); [box(-.16, SY - .17, 2.95 + i * .13, .46, .02, .115, anstrich('#5a6068', .5, .5, .9, '#8a5a3a'), .006) for i in range(12)]
    for i in range(3):
        tube([(-.24 + i * .08, SY - .1, 4.6), (-.24 + i * .08, SY - .1, z1)], .009, fett)
    seil = metall('#8a8c90', .38, .2, (1, 1, 40))
    for i in range(4):
        tube([(-.24 + i * .06, 1.08, KAB[5] + .42), (-.24 + i * .06, 1.08, z1)], .0095, seil)
    tube([(-.86, .55, z1), (-.88, .55, 2.4), (-.86, .55, .9), (-.72, .6, .45), (-.6, .7, .25)], .018, mat('#2a2a2e', .7)); [tube([(-SX + .03, .3 + i * .07, z0), (-SX + .03, .3 + i * .07, z1)], .014, mat(c, .6)) for i, c in enumerate(('#3a3a40', '#8a4a30', '#3a3a40'))]
    for i in range(7):
        box(-SX + .02, .37, z0 + .6 + i * 1.4, .05, .26, .03, st, .004)
    def gitterlampe(an):                                                 # Kellerlampe mit Korb, Rueckseite y 0
        cyl(0, -.03, -.03, .085, .06, st, rot=(90, 0, 0), bevel=.01); o = ball(0, -.1, 0, .06, mat('#fff2d0', .3, emit=an), (1, 1.2, 1), sub=3); licht_durch([o]); [tube([(math.sin(a) * .075, -.05, math.cos(a) * .075), (math.sin(a) * .085, -.13, math.cos(a) * .085), (0, -.19, 0)], .004, st) for a in [i * 1.047 for i in range(6)]]; tube([(math.sin(a) * .086, -.12, math.cos(a) * .086) for a in [i * .3927 for i in range(16)]], .004, st, True)
    bau(lambda: gitterlampe(5), .78, SY, 3.95); point(.74, SY - .32, 3.9, 42, '#ffe2ac', .06); bau(lambda: gitterlampe(5), -SX, .95, 2.2, 90); point(-SX + .32, .92, 2.2, 14, '#ffe2ac', .06)
    text('2', -.78, SY - .004, OG + 1.55, .5, mat('#e8dcc0', .85), extrude=.001, font='Baloo2-ExtraBold.ttf')
    # Das lose Seil mit Knoten, an dem der Baecker haengt: Hanf, unten ausgefranst
    ha = flausch('#d0ac72', '#8f6d3f', 40, .1); gx, gy, gz = GRIFF; r = random.Random(4)
    with grp('seil'):
        for k_ in range(3):                                              # drei Litzen, verdrillt
            tube([(gx + .009 * math.cos(z * 60 + k_ * 2.094), gy + .009 * math.sin(z * 60 + k_ * 2.094), z) for z in [gz - .62 + i * .02 for i in range(int((z1 - gz + .62) / .02))]], .0105, ha)
        ball(gx, gy, gz - .18, .038, ha, (1, 1, 1.1), lumpy=.35, sub=4); ball(gx, gy, gz - .58, .034, ha, lumpy=.35, sub=4)
        for i in range(12):
            a = r.uniform(0, 6.28); tube([(gx, gy, gz - .6), (gx + math.cos(a) * .02, gy + math.sin(a) * .02, gz - .68), (gx + math.cos(a) * .035, gy + math.sin(a) * .035, gz - .74 - r.uniform(0, .04))], .002, ha)
    kabine(*KAB, g, st)
    # Spinnweben, Mehlstaub auf dem Dach, ein Broetchen
    for i in range(3):
        ball(-.3 + i * .32, .7 + .1 * (i % 2), KAB[5] + .06, .055, mat('#d9984a', .75, noise=.3, noise_scale=9, bump=.3), (1.3, .95, .75), lumpy=.1, sub=4)
    ball(.35, .75, KAB[5] + .028, .2, mat('#f3ece0', 1), (1.2, .7, .03), lumpy=.5, sub=4)
    bl._world('#b9c4d0', '#b9c4d0', .3); flaechenlicht(-1.2, -3.6, 3.6, 2.2, 2.2, 290, '#e8eef6', (.3, 1.2, 1.6)); flaechenlicht(1.6, -3., -.2, 1.6, 1.6, 40, '#ffe2b8', (0, 1.2, .2)); spot(SX + 1.4, .95, OG + 1.9, (-.6, .95, OG + .6), 130, '#ffd896', 60, .5, .08)
    ANK.update({'griff': GRIFF, 'baecker_fuesse': (gx, gy, round(gz - 2.08, 2)), 'dach': (0, 1.08, KAB[5]), 'kabine': (0, 1.1, KAB[4]), 'tuer_oben': (SX, .94, OG), 'gang': (SX + .75, .8, OG)})
    return dict(cam=((-1.0, -4.6, 1.9), (.35, 1., 1.15), 22), exp=.05)


def kabine(x0, x1, y0, y1, zb, zt, g, st):
    """Kabine, vorn aufgeschnitten, warmes Licht."""
    X, Y, B, T = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0; h = zt - zb; w = holz_('#9a5f34', 'z', .35); w2 = holz_('#b9793f', 'z', .32); mg = messing()
    box(X, Y, zt - .07, B + .08, T + .06, .07, st, .006); box(X, Y, zb - .1, B + .08, T + .06, .1, st, .006); kiste(X, Y, zb, B, T, .012, fliesen(.21, .21, '#d9c9a4', '#7a3a30', '#5a4a3a', 0, .3, True), 0)
    kiste(X, y1 - .02, zb, B, .04, h - .07, w, 0); [kiste(s * (B / 2 - .02), Y, zb, .04, T, h - .07, w, 0) for s in (-1, 1)]; kiste(X, Y, zt - .09, B - .06, T - .04, .02, mat('#f6ead0', .6), 0)
    for i in range(3):
        box(x0 + .3 + i * .54, y1 - .045, zb + .12, .46, .02, .62, w2, .008)
    box(X, y1 - .045, zb + .86, .98, .012, 1.05, mg, .006); box(X, y1 - .053, zb + .89, .92, .004, .99, mat('#8f9a98', .06, 1.), 0)
    for s in (-1, 1):
        box(s * (B / 2 - .045), Y, zb + .12, .02, T - .2, .62, w2, .008); box(s * (B / 2 - .045), Y, zb + .86, .02, T - .2, 1.05, w2, .008)
    tube([(x0 + .1, y1 - .06, zb + .8), (x0 + .1, y1 - .11, zb + .8), (x1 - .1, y1 - .11, zb + .8), (x1 - .1, y1 - .06, zb + .8)], .016, mg)
    box(x1 - .06, Y - .3, zb + .95, .02, .2, .6, metall('#c9a24a', .3), .006)
    for i in range(8):
        cyl(x1 - .075, Y - .345 + .09 * (i % 2), zb + 1.02 + .09 * (i // 2), .024, .012, mat('#ffd98a' if i == 5 else '#f6ead0', .3, emit=2. if i == 5 else .15), rot=(0, 90, 0), bevel=.003)
    for q in (-.38, .38):
        o = cyl(X + q, Y, zt - .115, .13, .025, mat('#fff0cc', .5, emit=4.), bevel=.006); licht_durch([o])
    point(X, Y - .1, zt - .4, 60, '#ffc878', .15)
    # Dach: Tragrahmen, Seilscheibe, Klappe offen, Inspektionskasten
    for s in (-1, 1):
        box(s * (B / 2 + .06), Y, zb - .12, .09, .14, h + .56, st, .006); [box(s * (B / 2 + .1), Y, z, .12, .24, .16, anstrich('#c9862f', .4, .4, .8, '#7a7a7a'), .01) for z in (zt + .05, zb + .02)]
    box(X, Y, zt + .3, B + .2, .16, .13, anstrich('#c9862f', .4, .4, .8, '#7a7a7a'), .008); [cyl(X - .24 + i * .06 + .0, Y, zt + .38, .016, .08, g, seg=12) for i in range(4)]
    walze(X - .55, Y + .4, zt + .14, .12, .3, mat('#5a6a70', .5, .3), 'x', .02); box(X + .52, Y + .42, zt, .3, .22, .2, anstrich('#6f7f86', .5, .4, .7), .01); box(X + .47, Y + .3, zt + .1, .05, .012, .05, mat('#d9382c', .3, emit=.8), .006)
    o = box(X + .1, Y - .1, zt + .001, .42, .42, .02, anstrich('#8a9298', .5, .5, .8, '#a8683c'), .004); [tube([(x0 + .02, y0 + .05, zt), (x0 + .02, y0 + .05, zt + .42), (x1 - .02, y0 + .05, zt + .42), (x1 - .02, y0 + .05, zt)], .013, anstrich('#e0b23c', .4)) if 0 else None]


# ================================================================ 5 Cockpit (Bug +y)
SITZ_C = (.52, -.02, .46)                                               # Pilotensitz links (-.52), Copilot rechts (+.52)


def anzeige(b, h, art, seed=1):
    """Bildschirm im Panel, Rueckseite y 0, Mitte unten."""
    r = random.Random(seed); y = -.012; e = lambda c, k_=1.: mat(c, .4, emit=k_)
    box(0, -.006, 0, b, .02, h, mat('#1e2126', .5), .008); box(0, -.0165, .012, b - .024, .002, h - .024, mat('#0c1420', .12), 0); y = -.019; bb, hh = b - .03, h - .03; z0 = .015
    if art == 'horizont':
        kiste(0, y, z0, bb, .001, hh / 2, e('#8a5a30', .8), 0); kiste(0, y, z0 + hh / 2, bb, .001, hh / 2, e('#3a86d0', .9), 0); kiste(0, y - .001, z0 + hh / 2 - .001, bb, .001, .003, e('#ffffff', 1.), 0)
        for i in range(-3, 4):
            if i:
                kiste(0, y - .001, z0 + hh / 2 + i * hh * .11, bb * (.3 if i % 2 == 0 else .16), .001, .002, e('#ffffff'), 0)
        for s in (-1, 1):
            kiste(s * bb * .22, y - .002, z0 + hh / 2 - .002, bb * .16, .001, .005, e('#ffd23e', 1.4), 0); kiste(s * bb * .43, y - .0015, z0, bb * .13, .001, hh, mat('#1a2430', .3, emit=.3), 0); [kiste(s * bb * .4, y - .003, z0 + .01 + i * hh / 8, bb * .05, .0005, .002, e('#ffffff'), 0) for i in range(8)]
    elif art == 'karte':
        for q in (.18, .32, .46):
            tube([(math.sin(a) * q * hh * 1.5, y, z0 + hh * .12 + math.cos(a) * q * hh * 1.5) for a in [-.95 + i / 14 * 1.9 for i in range(15)] if abs(math.sin(a) * q * hh * 1.5) < bb / 2 and math.cos(a) * q * 1.5 < .85], .0009, e('#cfe8f0', .7))
        tube([(0, y, z0 + hh * .12), (0, y, z0 + hh * .5), (bb * .16, y, z0 + hh * .7), (bb * .12, y, z0 + hh * .92)], .0013, e('#e45ad0', 1.5)); prism([(-.007, 0), (.007, 0), (0, .016)], .001, e('#ffd23e', 1.4), (0, y - .001, z0 + hh * .1)); [ball(r.uniform(-.4, .4) * bb, y, z0 + hh * r.uniform(.3, .9), .0024, e('#58e08a', 1.4), sub=1) for i in range(9)]
        ball(bb * -.25, y + .0005, z0 + hh * .72, .02, e('#2f9a4a', .8), (1.5, .03, .7), lumpy=.5, sub=3)
    elif art == 'motor':
        for i in range(4):
            cx, cz = bb * (-.25 + .5 * (i % 2)), z0 + hh * (.72 - .4 * (i // 2)); q = min(bb, hh) * .17; tube([(cx + math.sin(a) * q, y, cz + math.cos(a) * q) for a in [-2.2 + k / 18 * 4.4 for k in range(19)]], .0012, e('#58e08a' if i != 3 else '#ffb03a', 1.3)); a = r.uniform(-1.4, 1.2); tube([(cx, y - .001, cz), (cx + math.sin(a) * q * .9, y - .001, cz + math.cos(a) * q * .9)], .0013, e('#ffffff', 1.3))
        [kiste(-bb * .4 + i * bb * .16, y, z0 + .003, bb * .1, .001, hh * r.uniform(.05, .13), e('#58e08a', 1.), 0) for i in range(6)]
    else:
        for i in range(7):
            w = bb * r.uniform(.3, .85); kiste(-bb * .45 + w / 2, y, z0 + hh * (.88 - i * .13), w, .001, .0045, e(('#58e08a', '#cfe8f0', '#ffb03a')[r.choice((0, 0, 1, 2))], .9), 0)


def rundinstrument(r_, seed=1, warn=False):
    r = random.Random(seed); cyl(0, -.008, -.008, r_ * 1.13, .016, mat('#3a3d44', .45, .3), rot=(90, 0, 0), bevel=.004, seg=32); cyl(0, -.0135, -.0065, r_, .013, mat('#14161a', .5), rot=(90, 0, 0), seg=32); w = mat('#f4f0e2', .5, emit=.35)
    for i in range(11):
        a = -2.3 + i * .46; o = kiste(0, 0, 0, r_ * .05, .001, r_ * (.2 if i % 2 == 0 else .12), w, 0); o.location = (math.sin(a) * r_ * .82, -.0205, math.cos(a) * r_ * .82); o.rotation_euler = (0, a, 0)
    tube([(math.sin(a) * r_ * .93, -.0205, math.cos(a) * r_ * .93) for a in [-2.3 + (3.4 + i * .2) * 1 for i in range(6)]], r_ * .035, mat('#d9382c', .4, emit=.5)); a = r.uniform(-1.8, 1.4); tube([(-math.sin(a) * r_ * .2, -.022, -math.cos(a) * r_ * .2), (math.sin(a) * r_ * .75, -.022, math.cos(a) * r_ * .75)], r_ * .035, mat('#ff9a3a', .4, emit=.7)); cyl(0, -.023, -.002, r_ * .11, .004, '#2a2d34', rot=(90, 0, 0), seg=16)


def knopffeld(b, h, seed=1, dicht=.036, leucht=.3, rand=.02):
    """Schalterfeld b x h mit Kippschaltern, Drehknoepfen, Drucktasten und Laempchen; Rueckseite y 0, Mitte unten. Ohne Schrift."""
    r = random.Random(seed); m = anstrich('#6f7a80', .5, .3, .6, '#b9bec4'); box(0, -.005, 0, b, .014, h, m, .004); me = mat('#d5d8dc', .3, .8); sw = mat('#26282e', .55); w = mat('#e9e4d6', .6)
    for x in (-b / 2 + .008, b / 2 - .008):
        for z in (.008, h - .008):
            cyl(x, -.0125, z - .001, .0035, .002, me, rot=(90, 0, 0), seg=8)
    nx, nz = max(1, int((b - 2 * rand) / dicht)), max(1, int((h - 2 * rand) / dicht)); LC = ('#ff4a3a', '#ffb03a', '#58e08a', '#4ab0ff', '#fff2c8')
    for j in range(nz):
        art = r.choice((0, 0, 1, 2, 3, 3)); z = rand + (j + .5) * (h - 2 * rand) / nz
        if j and r.random() < .3:
            box(0, -.0125, z - (h - 2 * rand) / nz / 2, b - .03, .001, .0016, w, 0)
        for i in range(nx):
            x = -b / 2 + rand + (i + .5) * (b - 2 * rand) / nx; a = art if r.random() < .8 else r.choice((0, 1, 2, 3))
            if a == 0:
                cyl(x, -.015, z - .003, .006, .006, me, rot=(90, 0, 0), seg=10); s = r.choice((-1, 1)); tube([(x, -.016, z), (x, -.033, z + s * .008)], .0028, me); kiste(x, -.0125, z + .013, .012, .001, .002, w, 0)
            elif a == 1:
                cyl(x, -.02, z - .008, .011, .016, sw, rot=(90, 0, 0), r2=.0095, seg=20, bevel=.002); an_ = r.uniform(-2, 2); o = kiste(0, 0, 0, .0022, .001, .009, w, 0); o.location = (x + math.sin(an_) * .005, -.029, z + math.cos(an_) * .005); o.rotation_euler = (0, an_, 0)
            elif a == 2:
                an_ = r.random() < leucht; box(x, -.016, z - .009, .019, .01, .018, mat(r.choice(LC), .35, emit=1.5) if an_ else mat(r.choice(('#3a3e46', '#d9d4c4', '#8a2a24', '#4a5058')), .5), .003)
            else:
                an_ = r.random() < leucht * 1.5; c = r.choice(LC); cyl(x, -.014, z - .003, .0085, .006, me, rot=(90, 0, 0), seg=14); ball(x, -.018, z, .0065, mat(c if an_ else ton(c, .4), .2, emit=2.2 if an_ else .05), (1, .7, 1), sub=2)


def steuerhorn():
    """Steuerhorn auf Saeule: Nabe bei (0, 0, .82), Griffe bei x +-.17, z .86; Blick des Piloten +y."""
    s = mat('#2a2c31', .5, noise=.1); me = metall('#8f949c', .35); tube([(0, .16, 0), (0, .12, .5), (0, .04, .78), (0, .02, .82)], .032, me); cyl(0, .13, .02, .07, .05, s, r2=.045, bevel=.01)
    box(0, 0, .775, .13, .05, .09, s, .02); box(0, -.027, .79, .06, .006, .055, mat('#c9ccd2', .4, .6), .006)
    for q in (-1, 1):
        tube([(q * .05, 0, .8), (q * .14, 0, .79), (q * .185, -.005, .82), (q * .19, -.01, .9), (q * .165, -.012, .95)], .019, s); ball(q * .165, -.012, .955, .021, s, sub=3); cyl(q * .165, -.03, .935, .007, .01, mat('#d9382c', .3), rot=(90, 0, 0), seg=12)
    box(0, -.036, .83, .1, .004, .07, mat('#f4ecd4', .9), .001, 0)


def pilotensitz():
    """Sitz, Mitte (0, 0), Flaeche z .46, schaut nach +y; Lammfell, Gurte."""
    fe = flausch('#c9b48c', '#8f7a54', 18, .5); me = metall('#6a6f76', .4); st = K_stoff('#4a6478'); s = mat('#2f3238', .6)
    box(0, 0, 0, .46, .5, .06, me, .01); box(0, .0, .06, .3, .34, .26, s, .02); box(0, 0, .32, .52, .5, .1, st, .035); box(0, .01, .4, .44, .44, .06, fe, .028)
    o = box(0, -.27, .42, .5, .11, .62, st, .045); o.rotation_euler.x = .1; o = box(0, -.212, .48, .4, .05, .52, fe, .024); o.rotation_euler.x = .1; o = box(0, -.33, 1.045, .28, .085, .13, st, .035); o.rotation_euler.x = .1
    for q in (-1, 1):
        box(q * .29, -.02, .6, .065, .34, .045, s, .015); tube([(q * .29, -.17, .38), (q * .29, -.17, .61)], .016, me); tube([(q * .11, -.31, 1.03), (q * .11, -.18, .98), (q * .1, -.155, .8), (q * .16, -.1, .5)], .014, mat('#8a2a24', .8)).scale = (1, 1, 1)


CS_U = [(-1.22, .3, 1.02), (-.8, 1.02, 1.02), (0, 1.26, 1.02), (.8, 1.02, 1.02), (1.22, .3, 1.02)]
CS_O = [(-1.08, .02, 1.86), (-.62, .58, 1.9), (0, .74, 1.92), (.62, .58, 1.9), (1.08, .02, 1.86)]


def cockpit(v):
    grau, hell = anstrich('#8f9aa0', .55, .35, .6, '#c9ccd0'), anstrich('#b9c0c2', .55, .3, .5, '#d9dcde'); dk = mat('#2c3036', .8, noise=.12, noise_scale=14, bump=.15); me = metall('#a9aeb4', .35)
    with grp('boden'):
        kiste(0, -.3, -.06, 2.9, 3.9, .06, flausch('#4a5560', '#343c46', 24), 0); box(0, -1.4, .0, .7, .9, .008, mat('#2f3238', .7, noise=.2, noise_scale=30, bump=.4), .002)
    with grp('waende'):
        for s in (-1, 1):                                                 # Seitenwaende gewoelbt, mit Polstern, Ablage, Seitenfenster
            P0 = [(s * 1.2, 0), (s * 1.3, .35), (s * 1.32, .8), (s * 1.24, 1.02)]; P1 = [(s * 1.09, 1.86), (s * .85, 2.0), (s * .4, 2.08), (0, 2.1)]
            for P_, y0, y1 in ((P0, -2.2, .34), (P1, -2.2, .04)):
                flaeche([[(a[0], y0, a[1]), (a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y0, b[1])] for a, b in zip(P_, P_[1:])], hell)
            flaeche([[(s * 1.24, -2.2, 1.02), (s * 1.24, -.72, 1.02), (s * 1.09, -.72, 1.86), (s * 1.09, -2.2, 1.86)]], hell)
            tube([(s * 1.23, -.72, 1.02), (s * 1.08, -.72, 1.86)], .045, grau); box(s * 1.13, -.4, .56, .22, 1.3, .06, grau, .015); bau(lambda: knopffeld(.8, .16, 21 + s, .035), s * 1.12, -.2, .625, 0, 1, (-88, 0))
            box(s * 1.27, -1.5, .3, .05, .9, .5, K_stoff('#5a6a78'), .02); bau(lambda: knopffeld(.6, .42, 31 + s, .04), s * 1.19, -1.5, 1.12, -s * 90 * 1, 1, (-10, 0))
        flaeche([[(-1.2, 1.3, 0), (1.2, 1.3, 0), (1.2, 1.2, .7), (-1.2, 1.2, .7)]], dk)
        for s in (-1, 1):
            flaeche([[(s * 1.3, .2, 0), (s * 1.0, 1.32, 0), (s * .82, 1.04, 1.02), (s * 1.24, .3, 1.02)], [(s * 1.32, .2, 0), (s * 1.32, .2, .8), (s * 1.24, .34, 1.02), (s * 1.3, .3, 0)]], dk)
    with grp('hinten'):                                                   # Rueckwand mit Tuer, Sicherungen, Feuerloescher, Notsitz
        kiste(0, -2.22, 0, 2.7, .06, 2.15, hell, 0); box(0, -2.18, .02, .72, .04, 1.88, anstrich('#7f8f98', .5, .35, .6, '#c9ccd0'), .02); box(0, -2.155, 1.2, .3, .012, .36, mat('#ffd9a0', .4, emit=.7), .02); box(.27, -2.15, .95, .04, .03, .14, me, .008)
        for s in (-1, 1):
            bau(lambda: knopffeld(.52, 1.0, 41 + s, .042, .12), s * .74, -2.19, .82, 180)
        def loescher():
            cyl(0, -.07, 0, .06, .34, anstrich(ROTL, .3, .3, .5, '#d9d0c0', 0, .4), bevel=.02); cyl(0, -.07, .34, .025, .05, me); tube([(0, -.07, .38), (.05, -.09, .38), (.07, -.09, .2)], .009, '#26262b'); box(0, -.02, .12, .14, .02, .03, me, .004)
        bau(loescher, -1.0, -2.19, .3, 180); bau(lambda: (hakenleiste(.36, (0,), False) if 0 else tube([(0, 0, 0), (0, -.05, -.01), (0, -.06, .03)], .008, me)), .74, -2.19, 1.94, 180)
        bau(lambda: mantel('#2f3f5c', '#d9b04a', .8, .19, 0, '#e8c050', seed=2), .74, -2.08, 1.93, 180)
    # Frontscheiben: Holme, Glas
    wm = anstrich('#eef0ee', .35, .3, .5, '#8f949a', 0, .3)
    with grp('holme'):
        for a, b in zip(CS_U[1:4], CS_O[1:4]):
            tube([a, b], .036, grau)
        for L in (CS_U, CS_O):
            tube(L, .042, grau)
    with grp('holme_s'):
        for s in (-1, 1):
            tube([CS_U[0 if s < 0 else 4], CS_O[0 if s < 0 else 4]], .036, grau); tube([(s * 1.23, .3, 1.02), (s * 1.23, -.72, 1.02)], .035, grau); tube([(s * 1.08, .02, 1.86), (s * 1.08, -.72, 1.86)], .035, grau)
    with grp('glas'):
        gl = scheibe('#eaf4f6', .015); flaeche([[CS_U[i], CS_U[i + 1], CS_O[i + 1], CS_O[i]] for i in range(4)] + [[(s * 1.24, -.72, 1.02), (s * 1.24, .3, 1.02), (s * 1.08, .02, 1.86), (s * 1.08, -.72, 1.86)] for s in (-1, 1)], gl)
    # Hauptpanel, Blendschutz
    box(0, .86, .5, 1.96, .12, .5, dk, .03); PK = (-14, 0)
    def panel():
        box(0, .03, 0, 1.92, .06, .46, anstrich('#59636a', .5, .3, .6, '#b9bec4'), .012)
        for s in (-1, 1):
            bau(lambda: anzeige(.25, .25, 'horizont'), s * .62, 0, .15); bau(lambda: anzeige(.25, .25, 'karte', 3 + s), s * .355, 0, .15)
            for i in range(3):
                bau(lambda: rundinstrument(.048, 5 * i + s + 2), s * .855, 0, .1 + i * .125)
            bau(lambda: knopffeld(.5, .11, 51 + s, .035, .35), s * .49, 0, .02)
        bau(lambda: anzeige(.2, .26, 'motor', 4), -.0, 0, .17); [bau(lambda: rundinstrument(.036, 20 + i), -.06 + .12 * (i % 2), 0, .06 + .0 * i) for i in range(2)]
    bau(panel, 0, .74, .5, 0, 1, PK)
    o = box(0, .76, .985, 1.92, .26, .035, mat('#23262b', .95, noise=.2, noise_scale=30, bump=.2), .016); bau(lambda: knopffeld(1.1, .085, 61, .034, .5), 0, .635, .955, 0, 1, (-8, 0))
    prism([(x * .96, -y * .96) for x, y, z in CS_U[1:4]] + [(.95, -.66), (-.95, -.66)], .03, dk, (0, 0, .985), (90, 0, 0))
    # Mittelkonsole mit Schubhebeln
    box(0, .2, 0, .36, 1.0, .52, anstrich('#59636a', .5, .3, .6, '#b9bec4'), .02); bau(lambda: knopffeld(.32, .42, 71, .036, .35), 0, -.28, .528, 0, 1, (-88, 0)); bau(lambda: knopffeld(.32, .22, 72, .036, .35), 0, .43, .535, 0, 1, (-72, 0))
    for i in range(4):
        x = -.075 + i * .05; box(x, .27, .52, .012, .2, .012, '#1a1c20', .002); tube([(x, .26, .5), (x, .22 + .012 * (i % 2), .66)], .008, me); box(x, .22 + .012 * (i % 2), .65, .038, .035, .05, mat('#e8e2d2' if i in (1, 2) else '#2a2c31', .45), .01)
    for s, c in ((-1, '#d9382c'), (1, '#e0b23c')):
        tube([(s * .14, .3, .5), (s * .14, .27, .6)], .007, me); ball(s * .14, .268, .61, .016, mat(c, .35), sub=3)
    # Deckenpult
    bau(lambda: (box(0, .03, 0, .92, .06, .66, anstrich('#59636a', .5, .3, .6, '#b9bec4'), .015), [bau(lambda: knopffeld(.28, .3, 81 + i + 3 * j, .036, .3), -.3 + i * .3, 0, .02 + j * .32) for i in range(3) for j in range(2)]), 0, .42, 1.84, 0, 1, (72, 0))
    for s in (-1, 1):
        with grp('sitz_l' if s < 0 else 'sitz_r'):
            bau(pilotensitz, s * SITZ_C[0], SITZ_C[1], 0)
        with grp('horn_l' if s < 0 else 'horn_r'):
            bau(steuerhorn, s * SITZ_C[0], .5, 0)
    # Kleinkram: Kaffeebecher, Kopfhoerer, Karte, Kamm liegt auf dem Blendschutz
    cyl(-.98, .02, .66, .035, .09, mat('#f3e6cc', .5), r2=.042, bevel=.004); cyl(-.98, .02, .745, .038, .003, '#4a2a18'); bau(lambda: (box(0, 0, 0, .16, .012, .012, mat('#c4392c', .4), .002), [box(-.073 + i * .0086, -.02, 0, .003, .032, .01, mat('#c4392c', .4), 0) for i in range(18)]), .42, .82, 1.022, 14)
    box(.92, -.15, .66, .16, .22, .012, mat('#efe2b8', .95, noise=.1), .002, 8); bau(lambda: (tube([(math.sin(a) * .09, 0, math.cos(a) * .09) for a in [-1.7 + i * .243 for i in range(15)]], .01, '#26282e'), [cyl(q * .088, 0, -.06, .04, .035, mat('#26282e', .6), rot=(0, 90, 0), bevel=.01) for q in (-1, 1)]), 1.0, -.62, .72, 90)
    # Nase aussen (fuer den Blick von vorn), Scheibenwischer
    with grp('nase'):
        n = 14; tuch(lambda u, w: ((u - .5) * 2 * (1.3 - .55 * w ** 1.5), .3 + (.98 * (1 - abs(2 * u - 1) ** 2.2)) * (1) + w * 1.5 * (1 - .35 * abs(2 * u - 1) ** 2), .985 - .06 * abs(2 * u - 1) ** 3 - .62 * w ** 1.6 - .12 * w * abs(2 * u - 1) ** 2), 40, 20, wm)
        for s in (-1, 1):
            tube([(s * .16, 1.27, 1.03), (s * .42, 1.08, 1.32)], .009, '#26262b'); tube([(s * .33, 1.0, 1.42), (s * .5, 1.16, 1.2)], .008, '#26262b')
        tuch(lambda u, w: ((u - .5) * 2 * (1.12 + .1 * w), .03 + .72 * (1 - abs(2 * u - 1) ** 2.2) - w * 2.2, 1.94 + .32 * math.sin(min(1, w * 1.6) * 1.57) * (1 - (2 * u - 1) ** 2 * .8)), 30, 14, wm)
    # Himmel und Wolken
    ah.himmel([(0, '#bfe1f6'), (.1, '#86c4f0'), (.35, '#4796e0'), (1, '#2468b8')], .85)
    def wolken_():
        k = K('wolke'); k.b.inputs['Base Color'].default_value = rgb('#ffffff'); k.b.inputs['Roughness'].default_value = 1.; k.b.inputs['Emission Color'].default_value = rgb('#f4f7fb'); k.b.inputs['Emission Strength'].default_value = .62; r = random.Random(6)
        for (x, y, z, s) in ((-16, 42, 3.5, 3.6), (9, 48, 6, 4.2), (26, 40, 1.5, 3.4), (-34, 36, 7, 3.6), (-4, 60, 1., 4.6), (44, 30, 6, 3.8), (-44, 14, 2, 3.8), (3, 34, -2.5, 2.6)):
            for i in range(24):                                              # flache Unterseite, oben Bluetentuerme
                u = r.gauss(0, .55); q = max(.18, 1 - abs(u) * .55); ball(x + u * 2.3 * s, y + r.uniform(-.8, .8) * s, z + r.uniform(0, .75) * s * q, s * r.uniform(.28, .5) * (.5 + .5 * q), k.m, (1.1, 1, .9), lumpy=.13, sub=3)
        for i in range(60):                                               # Wolkenmeer unten
            a = r.uniform(-.35, 3.5); d = r.uniform(30, 90); s = r.uniform(4, 8); ball(math.cos(a) * d, math.sin(a) * d, -13 + r.uniform(-1, 1), s, k.m, (1.5, 1.2, .36), lumpy=.16, sub=4)
    lichtlos(neu(wolken_))
    bl._sun((52, 0, 128), 2.6, '#fff0d4', .8); flaechenlicht(0, 1.6, 2.3, 2., 1., 40, '#dfefff', (0, -.4, .8)); point(0, -1.2, 1.9, 9, '#ffe2b4', .1); flaechenlicht(0, -.9, 2.02, 1., 1., 9, '#fff0d8', (0, -.6, 0))
    ANK.update({'sitz_pilot': (-SITZ_C[0], SITZ_C[1], SITZ_C[2]), 'sitz_copilot': SITZ_C, 'horn_l': (-SITZ_C[0] - .19, .49, .9), 'horn_r': (-SITZ_C[0] + .19, .49, .9), 'anleitung': (-SITZ_C[0], .3, 1.02), 'schubhebel': (0, .22, .68)})
    return dict(cam=((.95, -1.9, 1.72), (-.35, .7, 1.05), 22), exp=.0)


# ================================================================ 6 Vorfuehrraum
ROLLE_O, ROLLE_U = (-.22, .02, 2.02, .33), (-.34, .02, .74, .29)          # Mitte x, y (vordere Flaeche siehe Anker), z, Radius
LINSE_K, LUKE = (.62, .1, 1.36), (1.75, .1, 1.40)


def filmrolle(r_, voll=.8, tiefe=.05, seed=1):
    """Filmspule, Achse y, Mitte im Ursprung, vordere Scheibe bei y -tiefe/2."""
    me = metall('#c4c8ce', .3, .14); k = K('film'); p = _pos(k); k.b.inputs['Base Color'].default_value = rgb('#2a2024'); _rauh(k, .3, .1, 30); k.b.inputs['Coat Weight'].default_value = .4
    cyl(0, 0, -tiefe * .42, r_ * voll, tiefe * .84, k.m, rot=(90, 0, 0), seg=72); [tube([(math.cos(a) * r_ * q, s * tiefe * .43, math.sin(a) * r_ * q) for a in [i / 56 * 6.283 for i in range(56)]], .0012, mat('#5a4a4c', .4), True) for q in (voll * .55, voll * .7, voll * .86, voll * .97) for s in (-1, 1)]
    for s in (-1, 1):                                                     # Speichenscheiben
        y = s * tiefe / 2
        for q, w in ((r_, .011), (r_ * .3, .007), (r_ * .68, .004)):
            tube([(math.cos(a) * q, y, math.sin(a) * q) for a in [i / 64 * 6.283 for i in range(64)]], w, me, True)
        for i in range(5):
            a = i * 1.2566 + .3; c, d = math.cos(a), math.sin(a); prism([(r_ * .2, -.035), (r_ * .99, -.02), (r_ * .99, .02), (r_ * .2, .035)], .004, me, (0, y, 0), (0, math.degrees(a), 0), .0015)
        cyl(0, y, -.004, r_ * .3, .008, me, rot=(90, 0, 0), seg=40)
    cyl(0, -tiefe / 2 - .012, -.012, .03, .024, messing(), rot=(90, 0, 0), bevel=.005); box(0, -tiefe / 2 - .026, -.008, .05, .008, .016, messing(), .003)


def projektor():
    """Alter Filmprojektor, Linse nach +x."""
    gr, gr2 = anstrich('#3f5f5a', .32, .4, .9, '#b9b4a4', .1, .4), anstrich('#2c4440', .4, .4, .8, '#b9b4a4'); me, br = metall('#c4c8ce', .28), messing(); sw = mat('#24262a', .6)
    # Saeule und Fuss
    prism([(-.42, 0), (.42, 0), (.3, .08), (-.3, .08)], .5, gr2, (-.05, .12, 0), bevel=.012); box(-.05, .12, .06, .34, .3, .9, gr, .03); box(-.05, .12, .93, .62, .34, .06, gr2, .012); [cyl(x, y, 0, .035, .03, sw, bevel=.006) for x in (-.4, .3) for y in (-.08, .32)]
    # Lampenhaus links, Lueftungsschlitze, Kamin
    box(-.45, .14, .98, .46, .36, .56, gr, .035); box(-.45, -.05, 1.04, .34, .02, .4, gr2, .012); box(-.45, -.062, 1.2, .1, .008, .12, mat('#ffb040', .2, emit=3.5), .02)
    for i in range(5):
        box(-.45, -.064, 1.36 + i * .015, .24, .008, .006, sw, 0)
    ball(-.33, -.07, 1.12, .012, br, sub=2); cyl(-.45, .16, 1.53, .075, .16, gr2, bevel=.008); cyl(-.45, .16, 1.68, .1, .05, gr2, r2=.07); tube([(-.45, .16, 1.72), (-.45, .16, 2.3), (-.5, .3, 2.5), (-.55, .9, 2.55), (-.55, 1.6, 2.55)], .05, metall('#a9a49a', .45, .2))
    # Mechanikkasten, Tuer offen, Zahntrommeln, Filmbahn
    box(.06, .16, .98, .52, .26, .66, gr, .03); box(.06, .035, 1.02, .46, .02, .58, mat('#d9d2bc', .45, noise=.06), .008)
    for x, z, r_ in ((-.06, 1.5, .045), (-.06, 1.14, .045), (.17, 1.32, .032), (.17, 1.2, .028)):
        walze(x, -.005, z, r_, .07, me, 'y', .004, 32); walze(x, -.045, z, r_ * .5, .02, br, 'y', .004, 20)
        for i in range(12):
            a = i / 12 * 6.283; box(x + math.cos(a) * r_, -.005, z + math.sin(a) * r_ - .003, .006, .05, .006, me, 0)
    box(.17, -.005, 1.25, .05, .05, .15, me, .006); box(.2, -.012, 1.33, .02, .03, .05, mat('#ffe9b0', .3, emit=3.), .002)
    fi = K('filmband'); fi.b.inputs['Base Color'].default_value = rgb('#3a2820'); fi.b.inputs['Roughness'].default_value = .25; fi.b.inputs['Coat Weight'].default_value = .5
    def band(P_):
        V = []
        for x, z in P_:
            V += [(x, -.022, z), (x, .013, z)]
        ah.netz(V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(P_) - 1)], fi.m, True)
    ox, _, oz, orr = ROLLE_O; ux, _, uz, ur = ROLLE_U
    band([(ox + orr * .78, oz - .05), (ox + orr * .72, oz - .25), (.0, 1.62), (-.015, 1.52), (-.03, 1.46), (.03, 1.44), (.12, 1.46), (.17, 1.4), (.2, 1.33), (.2, 1.24), (.15, 1.17), (.08, 1.19), (.0, 1.19), (-.012, 1.13), (-.03, 1.06), (-.06, .95), (ux + ur * .8, uz + .06)])
    # Objektiv mit Messingringen
    walze(.38, .1, 1.36, .075, .14, gr2, 'x', .008); walze(.5, .1, 1.36, .062, .18, br, 'x', .006); walze(.57, .1, 1.36, .07, .03, br, 'x', .004); walze(.6, .1, 1.36, .055, .02, mat('#fff6dc', .1, emit=6.), 'x')
    # Arme und Rollen
    tube([(-.02, .12, 1.62), (-.1, .12, 1.85), (ox, .1, oz)], .026, gr2); walze(ox, .07, oz, .035, .1, me, 'y', .006); tube([(-.05, .1, .84), (ux, .1, uz)], .026, gr2); walze(ux, .07, uz, .035, .1, me, 'y', .006)
    with grp('rolle'):
        bau(lambda: filmrolle(orr, .82), ox, .0, oz)
    bau(lambda: filmrolle(ur, .45, seed=2), ux, .0, uz)
    # Handrad, Schalter, Lampe, Kabel, Klebeband (repariert)
    walze(.25, -.02, 1.08, .06, .02, sw, 'y', .006); tube([(.25 + math.cos(a) * .06, -.03, 1.08 + math.sin(a) * .06) for a in [i / 24 * 6.283 for i in range(24)]], .008, br, True); [box(-.2 + i * .06, -.035, .62, .03, .02, .04, mat(c, .35, emit=e), .006) for i, (c, e) in enumerate((('#d9382c', .4), ('#58c070', 1.6), ('#e8e0cc', .1)))]; box(-.12, -.031, .6, .24, .012, .08, gr2, .006)
    box(-.6, -.043, 1.02, .16, .003, .05, mat('#d9c48a', .5), 0, 0); tube([(-.05, .28, .3), (-.1, .5, .02), (-.6, .8, .012), (-1.3, 1.2, .012)], .012, sw)


def filmdose(r_=.18, h=.045, c='#c4c8ce', seed=1):
    m = metall(c, .35, .2, matt=.4); cyl(0, 0, 0, r_, h, m, bevel=.005, seg=48); cyl(0, 0, h * .45, r_ * 1.02, h * .56, m, bevel=.004, seg=48); [tube([(math.cos(a) * r_ * q, math.sin(a) * r_ * q, h * 1.01) for a in [i / 40 * 6.283 for i in range(40)]], .003, m, True) for q in (.55, .85)]; bau(lambda: box(0, 0, h + .001, .13, .06, .001, mat('#f3e6c4', .95), 0), rot=seed * 37); bau(lambda: [box(0, .012 - i * .013, h + .002, .09 - .02 * i, .003, .0008, '#5a5060', 0) for i in range(3)], rot=seed * 37)


def kinoplakat(art, w=.62, h=.88):
    """Filmplakat ohne Titel: 0 Segelschiff im Sturm, 1 Rakete, 2 Hund vor Mond, 3 Saurier in der Stadt."""
    p = lambda c: mat(c, .75, noise=.04, noise_scale=5); y = -.008; box(0, -.012, -.03, w + .06, .02, h + .06, holz_('#5a3a28', 'z'), .008); kiste(0, y - .016, 0, w, .003, h, p(('#2f5a72', '#2a3560', '#33386a', '#d9824a')[art]), 0); y = -.027
    if art == 0:
        prism([(-w / 2, 0), (w / 2, 0)] + [(w / 2 - w * i / 24, h * (.27 + .05 * math.sin(i * .9) * (1 + .5 * math.sin(i * .3)))) for i in range(25)], .002, p('#1f4256'), (0, y, 0)); prism([(-w / 2, 0), (w / 2, 0)] + [(w / 2 - w * i / 24, h * (.19 + .04 * math.sin(i * .8 + 2))) for i in range(25)], .002, p('#4f8a9a'), (0, y - .004, 0)); prism([(-.13, .0), (.12, .0), (.17, .07), (-.16, .06)], .002, p('#8a4a2c'), (0, y - .002, h * .27), (0, -8, 0)); [prism([(0, 0), (.1, .02), (.02, .2)] if s > 0 else [(0, 0), (-.09, .02), (-.01, .17)], .002, p('#f3e6c8'), (.0, y - .002, h * .37), (0, -8, 0)) for s in (-1, 1)]; prism([(0, 0), (.05, .12), (.02, .12), (.08, .3), (-.02, .15), (.02, .15), (-.03, 0)], .002, p('#ffe48a'), (-.18, y - .001, h * .58)); ball(.2, y, h * .85, .06, p('#4a6a80'), (2, .03, .8), lumpy=.3, sub=3)
    elif art == 1:
        ball(-.02, y + .001, h * -.05, .42, p('#c9603c'), (1, .008, .55), sub=4); [ball(random.Random(i).uniform(-.45, .45) * w, y, random.Random(i + 50).uniform(.35, .96) * h, .005, p('#fff6da'), (1, .3, 1), sub=1) for i in range(26)]; prism([(-.055, 0), (.055, 0), (.075, .16), (.05, .3), (0, .38), (-.05, .3), (-.075, .16)], .003, p('#f3e6c8'), (.02, y - .002, h * .4), (0, 14, 0)); ball(.075, y - .004, h * .4 + .2, .026, p('#4f9ac0'), (1, .1, 1), sub=3); prism([(-.04, 0), (.04, 0), (0, -.2)][::-1], .003, p('#f2a03a'), (.0, y - .001, h * .4), (0, 14, 0)); ball(.2, y, h * .82, .05, p('#f2cf86'), (1, .05, 1), sub=3)
    elif art == 2:
        cyl(.05, y, h * .58, .19, .002, p('#f6e6b0'), rot=(90, 0, 0), seg=48); prism([(-w / 2, 0), (w / 2, 0), (w / 2, h * .2), (0, h * .32), (-w / 2, h * .22)], .002, p('#1a1d38'), (0, y - .002, 0)); d = p('#14162c'); prism([(-.1, 0), (.09, 0), (.085, .1), (.06, .2), (-.02, .24), (-.08, .16)], .002, d, (.0, y - .003, h * .28)); ball(-.05, y - .003, h * .28 + .27, .062, d, (1, .04, .9), sub=3); prism([(0, 0), (-.1, .02), (-.1, .055), (0, .07)], .002, d, (-.07, y - .003, h * .28 + .23)); [prism([(0, 0), (.035, -.01), (.045, .08)], .002, d, (-.04 + .04 * i, y - .003, h * .28 + .31)) for i in range(2)]; tube([(.08, y - .003, h * .3), (.15, y - .003, h * .33), (.17, y - .003, h * .4)], .012, d)
    else:
        for i, (x, b, q) in enumerate(((-.24, .12, .4), (-.12, .1, .3), (.02, .13, .45), (.17, .12, .34), (.27, .08, .5))):
            kiste(x, y, 0, b, .002, h * q, p('#5a3040'), 0); [kiste(x - .025 + .05 * (k % 2), y - .002, .05 + .055 * (k // 2), .018, .001, .025, p('#ffd98a'), 0) for k in range(int(h * q / .055) * 2 - 2)]
        d = p('#3f7a4f'); prism([(-.16, 0), (.12, 0), (.14, .2), (.06, .36), (-.06, .38), (-.14, .2)], .002, d, (0, y - .001 + .0015, h * .28)); ball(-.05, y - .002, h * .28 + .42, .09, d, (1.35, .03, .75), sub=3); [prism([(-.02, 0), (.02, 0), (0, .05)], .002, p('#e0b23c'), (.03 + .035 * i, y - .001, h * .28 + .4 - .06 * i), (0, 40 + i * 8, 0)) for i in range(4)]; ball(-.09, y - .005, h * .28 + .45, .014, p('#fff6da'), (1, .2, 1), sub=2)


def strahl(a, b, r0, r1, c='#fff0c4', k_=.2):
    """Lichtkegel mit weichem Rand von a nach b, nur fuer die Kamera, zaehlt nicht zur Geometrie."""
    m = bpy.data.materials.new('strahl'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = lambda n: nt.nodes.new('ShaderNode' + n); L = nt.links.new
    lw, rp, ns, mu, em, tr, mx, aus = N('LayerWeight'), N('ValToRGB'), N('TexNoise'), N('Math'), N('Emission'), N('BsdfTransparent'), N('MixShader'), N('OutputMaterial')
    lw.inputs['Blend'].default_value = .5; e = rp.color_ramp.elements; e[0].position, e[0].color = 0., (k_, k_, k_, 1); e[1].position, e[1].color = .72, (0, 0, 0, 1); ns.inputs['Scale'].default_value = 3.; mu.operation = 'MULTIPLY'; em.inputs[0].default_value = rgb(c); em.inputs[1].default_value = 1.6
    mr = N('MapRange'); L(ns.outputs[0], mr.inputs['Value']); mr.inputs['From Min'].default_value = .25; mr.inputs['From Max'].default_value = .75; mr.inputs['To Min'].default_value = .55; mr.inputs['To Max'].default_value = 1.25
    L(lw.outputs['Facing'], rp.inputs[0]); L(rp.outputs[0], mu.inputs[0]); L(mr.outputs[0], mu.inputs[1]); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], aus.inputs[0])
    A_, B_ = Vector(a), Vector(b); d = B_ - A_; q = d.to_track_quat('Z', 'Y'); V, n = [], 40
    for P_, r_ in ((A_, r0), (B_, r1)):
        V += [P_ + q @ Vector((math.cos(i / n * 6.283) * r_, math.sin(i / n * 6.283) * r_, 0)) for i in range(n)]
    o = ah.netz(V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, True); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return o


def kino(v):
    X0, X1, Y0, Y1, H = -2.5, 1.75, -3.0, 1.75, 2.75; wt = putz('#8a4a40', .45, fein=1.2); un = anstrich('#5a3230', .42, .4, .7, '#a8785a', .3); me, br = metall(), messing()
    with grp('h'):
        kiste((X0 + X1) / 2, Y1 + .05, 0, X1 - X0 + .2, .1, H, wt, 0); W_ = an_wand('x', Y1, -1); W_(X0, X1, 0, .012, 0, 1.0, un, 0); W_(X0, X1, 0, .035, 1.0, 1.045, un, .008)
    with grp('l'):
        kiste(X0 - .05, (Y0 + Y1) / 2, 0, .1, Y1 - Y0, H, wt, 0); W_ = an_wand('y', X0, 1); W_(Y0, Y1, 0, .012, 0, 1.0, un, 0); W_(Y0, Y1, 0, .035, 1.0, 1.045, un, .008)
    with grp('r'):                                                         # Wand zum Saal mit Projektions- und Guckluke
        wand(Y0, Y1, X1, H, wt, [(LUKE[1] - .17, LUKE[1] + .17, LUKE[2] - .14, LUKE[2] + .14), (.72, 1.0, 1.36, 1.6)], t=.22, achse='y'); W_ = an_wand('y', X1, -1); W_(Y0, Y1, 0, .012, 0, 1.0, un, 0); W_(Y0, Y1, 0, .035, 1.0, 1.045, un, .008)
        for y, z, b, h in ((LUKE[1], LUKE[2], .34, .28), (.86, 1.48, .28, .24)):
            for s in (-1, 1):
                box(X1 - .012, y + s * (b / 2 + .02), z - h / 2 - .04, .034, .045, h + .08, br, .005); box(X1 - .012, y, z + s * (h / 2 + .02) - .02, .034, b + .08, .04, br, .005)
        kiste(X1 + 3.4, .4, -1, .05, 9, 6, mat('#241a26', 1), 0); box(X1 + 3.3, .1, .4, .03, 3.2, 1.9, verlauf([(0, '#6f9ac0'), (.4, '#cfe0e8'), (1, '#8fb4d8')], .8), 0)
    kiste((X0 + X1) / 2, (Y0 + Y1) / 2, H, X1 - X0 + .3, Y1 - Y0 + .3, .1, putz('#c9a88a', .4), 0); licht_durch([bpy.context.scene.collection.objects[-1]])
    bretter(X0, X1, Y0, Y1, 'x', '#8a5a34', .13, rough=.42); box(-.1, -.35, 0, 2.0, 1.2, .012, flausch('#3f5a58', '#2c403f'), .004)
    projektor(); strahl(LINSE_K, (LUKE[0] + 1.4, LUKE[1], LUKE[2] + .04), .05, .23, k_=.34); spot(LINSE_K[0] + .03, LINSE_K[1], LINSE_K[2], LUKE, 40, '#fff0c8', 14, .3, .02)
    r = random.Random(6)
    def regal():                                                          # Regal mit Filmdosen hinten
        h = holz_('#7a4a2c', 'x', .45)
        for z in (.05, .52, .98, 1.44):
            box(0, -.2, z, 1.7, .4, .03, h, .006)
        for s in (-1, 0, 1):
            box(s * .84, -.2, 0, .03, .4, 1.47, h, .006)
        for z, n in ((.08, 6), (.55, 7), (1.01, 6)):
            for s in (-.42, .42):
                q = 0
                for i in range(n + r.choice((-2, 0, 0))):
                    bau(lambda: filmdose(.17 + .012 * r.choice((-1, 0, 1)), .045, r.choice(('#c4c8ce', '#b9b4a4', '#c9a24a', '#a9b4b8', '#c4c8ce')), i), s + r.uniform(-.015, .015), -.2 + r.uniform(-.015, .015), z + q, 0); q += .048
                if r.random() < .8:
                    o = bau(lambda: filmdose(.18, .045, '#c4c8ce', 3), s + .3 * 0 + .23, -.06, z + .19, 0, 1, (86, 0))
        for i in range(3):
            bau(lambda: filmdose(.19, .05, ('#c9a24a', '#c4c8ce', '#b9b4a4')[i], i), -.5, -.2, 1.47 + i * .052)
        bau(lambda: filmrolle(.2, .7, .04), .02, -.12, 1.68, 0); bau(lambda: karton(.34, .28, .24), .5, -.2, 1.47)
    with grp('regal'):
        bau(regal, -1.35, Y1, 0)
    def umroller():                                                       # Umrolltisch rechts hinten
        h = holz_('#8a5a34', 'x', .42); box(0, -.3, .74, 1.1, .56, .035, h, .01); [box(s * .5, q, 0, .05, .05, .74, h, .008) for s in (-1, 1) for q in (-.08, -.52)]; box(0, -.3, .2, 1.0, .46, .025, h, .006)
        for s in (-1, 1):
            tube([(s * .33, -.26, .77), (s * .33, -.26, 1.02)], .02, anstrich('#2c4440')); bau(lambda: filmrolle(.17, .6 if s < 0 else .85, .035), s * .33, -.31, 1.02)
        tube([(.33, -.34, 1.02), (.42, -.38, 1.05), (.42, -.42, 1.05)], .008, me); box(0, -.36, .775, .24, .12, .02, me, .004); box(.0, -.36, .795, .3, .035, .001, '#3a2820', 0); [bau(lambda: filmdose(.17, .045, '#b9b4a4', i), -.28 + .5 * i, -.3, .225 + .0 * i) for i in range(2)]; bau(lambda: filmdose(.17, .045, '#c9a24a', 1), -.28, -.3, .272)
        cyl(.12, -.16, .775, .04, .09, mat('#d9a03c', .4), bevel=.006); tube([(.16, -.16, .84), (.19, -.16, .83), (.19, -.16, .8), (.16, -.16, .79)], .006, mat('#d9a03c', .4))
    with grp('umroller'):
        bau(umroller, 1.1, Y1, 0)
    for x, a, z in ((-2.12, 0, 1.62), (.42, 2, 1.62), (1.22, 3, 1.62)):
        bau(lambda: kinoplakat(a), x if a else -.12, Y1, z if a else 1.62, 0, .92) if a else None
    bau(lambda: kinoplakat(0), X0, .35, 1.4, 90); bau(lambda: kinoplakat(1), X0, -.6, 1.4, 90)
    # Filmstreifen an einer Leine, Stuhl, Lampe, Schalttafel, Blechschild ohne Text
    tube([(X0 + .3, Y1 - .5, 2.45), (-.9, Y1 - .52, 2.38), (.1, Y1 - .5, 2.45)], .004, '#efe2c4')
    for i in range(6):
        x = -2.0 + i * .19; l = r.uniform(.35, .6); m = mat('#4a3226', .3, noise=.1); tuch(lambda u, w: (x + (u - .5) * .035 + .02 * math.sin(w * 5 + i), Y1 - .51 + .03 * math.sin(w * 3.4 + i), 2.39 - l * w), 2, 16, m); flaechen([((x - .011 + .02 * math.sin(q * 5 / 12 + i), Y1 - .514 + .03 * math.sin(q * 3.4 / 12 + i), 2.385 - l * q / 12), (x + .011 + .02 * math.sin(q * 5 / 12 + i), Y1 - .514 + .03 * math.sin(q * 3.4 / 12 + i), 2.385 - l * q / 12), (x + .011 + .02 * math.sin((q + .7) * 5 / 12 + i), Y1 - .514 + .03 * math.sin((q + .7) * 3.4 / 12 + i), 2.385 - l * (q + .7) / 12), (x - .011 + .02 * math.sin((q + .7) * 5 / 12 + i), Y1 - .514 + .03 * math.sin((q + .7) * 3.4 / 12 + i), 2.385 - l * (q + .7) / 12)) for q in range(12)], mat('#d9a86a', .35, emit=.15)); box(x, Y1 - .51, 2.385, .014, .012, .05, holz_('#d9b27a'), .002)
    bau(drehhocker, -1.35, .55, 0); bau(lambda: (box(0, -.05, 0, .5, .1, .62, anstrich('#6f7f86', .45, .4, .7), .012), [box(-.15 + .1 * (i % 4), -.105, .1 + .16 * (i // 4), .05, .02, .09, mat('#24262a', .5), .006) for i in range(8)], [cyl(-.15 + .1 * i, -.106, .5, .018, .012, mat(c, .3, emit=1.8), rot=(90, 0, 0), bevel=.003) for i, c in enumerate(('#58e08a', '#ffb03a', '#ff4a3a', '#58e08a'))]), X1, -.75, 1.25, -90)
    lampe_decke(-1.55, .25, H, 1.4); point(-1.55, .25, H - .45, 34, '#ffca82', .1)
    bau(lambda: karton(.4, .32, .28, True), 1.35, -1.15, 0, 20); [bau(lambda: filmdose(.18, .045, '#c4c8ce', i), 1.3, -.55, i * .05) for i in range(4)]
    bl._world('#d8c4b4', '#d8c4b4', .24); flaechenlicht(-.6, -2.4, H - .1, 2.2, 1.4, 85, '#ffe2bc', (-.1, .2, 1.1)); flaechenlicht(1.2, -1.6, 2.4, 1., 1., 22, '#cfe0f4', (0, .2, 1.4)); point(-.45, -.3, 1.26, 3, '#ffb050', .05); flaechenlicht(X1 - .1, .1, 1.4, .4, .4, 8, '#dfeaf6', (-.4, -.4, 1.2))
    ANK.update({'rolle': (ROLLE_O[0], -.03, ROLLE_O[2]), 'rolle_unten': (ROLLE_U[0], -.03, ROLLE_U[2]), 'linse': LINSE_K, 'luke': LUKE, 'klopfen': (-.45, -.06, 1.3), 'tierarzt': (-1.0, -.25, .012), 'tierarzt2': (.72, -.35, .012)})
    return dict(cam=((-.9, -2.8, 1.6), (.05, .2, 1.35), 23), exp=.3)


# ================================================================ 7 Rathaus
TL, TB2 = 6.6, 1.15                                                      # Tisch: Laenge x, Breite y
PLATZ = [(-3.68, 0., .47, 0)] + [(round(-2.73 + i * .91, 2), .93, .47, -90) for i in range(7)] + [(3.68, 0., .47, 180)]   # x, y, Sitz z, Blick (Grad)


def ratsstuhl(gross=False):
    """Eichenstuhl mit Leder, Lehne +y, Sitz z .47."""
    h, hx = holz_('#6f4426', 'z', .38), holz_('#6f4426', 'x', .38); le = K('leder'); le.l(le.mix(le.rampe(le.rauschen(7, 6), (.4, 0.), (.7, 1.)), rgb('#7a2f28'), rgb('#54201c')), le.b.inputs['Base Color']); _rauh(le, .38, .2, 8); _bump(le, le.rauschen(45, 5), .3, .003); g = messing(); H_ = 1.34 if gross else 1.1
    box(0, 0, .37, .5, .46, .06, hx, .01); box(0, -.01, .42, .45, .41, .055, le.m, .025)
    for s in (-1, 1):
        box(s * .22, -.2, 0, .05, .05, .4, h, .01); box(s * .22, .21, 0, .05, .055, H_, h, .01); ball(s * .22, .21, H_ + .02, .03, h, sub=3)
        if gross:
            box(s * .24, -.0, .64, .055, .42, .035, hx, .012); box(s * .24, -.18, .4, .04, .04, .26, h, .008)
        for i in range(6):
            ball(s * .19, .172, .62 + i * (H_ - .8) / 5, .007, g, sub=2)
    box(0, .21, .54, .4, .04, H_ - .62, le.m, .018); box(0, .21, H_ - .09, .42, .045, .1, hx, .015); box(0, -.2, .2, .4, .025, .035, hx, .005)
    if gross:
        prism([(-.2, 0), (.2, 0), (.12, .09), (0, .13), (-.12, .09)], .045, hx, (0, .21, H_), bevel=.008)


def akten(n=6, seed=1, schnur=True):
    """Aktenstapel, Unterkante z 0: Mappen mit Papierkanten und Schnur."""
    r = random.Random(seed); z = 0
    for i in range(n):
        h = r.uniform(.018, .05); a = r.uniform(-7, 7); c = r.choice(('#c9a06a', '#b5583c', '#6f8a7a', '#c9b48a', '#5f7690', '#d9b45a')); m = mat(c, .92, noise=.1, noise_scale=9); x, y = r.uniform(-.012, .012), r.uniform(-.012, .012)
        box(x, y, z, .24, .33, .004, m, .001, a); box(x, y, z + .004, .225, .315, h, mat('#f3ead4', .95, noise=.14, noise_scale=60), .002, a); box(x, y, z + .004 + h, .24, .33, .004, m, .001, a)
        if r.random() < .5:
            bau(lambda: box(0, -.165, 0, .05, .004, .02, '#fff8e6', 0), x, y, z + .006, a)
        z += h + .009
    if schnur:
        s = mat('#e0cfa0', .9)
        for p, q in ((.125, 0), (0, .17)):
            tube([(-p, -q, 0), (-p, -q, z + .002), (p, q, z + .002), (p, q, 0)], .0022, s)
    return z


def wappen(s=1.):
    """Erfundenes Stadtwappen: Schild blau-rot geteilt, Welle, vier Klappen als goldene Balken, Turmkrone. Rueckseite y 0, Mitte unten."""
    p = lambda c: anstrich(c, .4, .3, .6, '#e0c890'); g = messing()
    F = [(0, 0), (.16, .08), (.26, .22), (.3, .4), (.3, .68), (-.3, .68), (-.3, .4), (-.26, .22), (-.16, .08)]
    prism([(x * 1.09, (z - .35) * 1.09 + .35) for x, z in F], .03, g, (0, -.015, 0), bevel=.006); prism(F, .03, p('#f0e4c8'), (0, -.03, 0), bevel=.004)
    prism([(-.285, .38), (.285, .38), (.285, .665), (-.285, .665)], .012, p('#a8322a'), (0, -.048, 0)); W_ = [(0, .02), (.15, .092), (.245, .225)] + [(.283 - .566 * i / 24, .36 + .016 * math.sin(i / 24 * 18.85)) for i in range(25)] + [(-.245, .225), (-.15, .092)]; prism(W_, .012, p('#2f6090'), (0, -.048, 0))
    for q in (.27, .18):
        tube([(-.2 + .4 * i / 20 * (1 if q > .2 else .8) + (0 if q > .2 else .04), -.056, q + .014 * math.sin(i * .95)) for i in range(21)], .009, p('#f0e4c8'))
    for i in range(4):
        box(-.195 + i * .13, -.058, .43, .055, .014, .19, g, .006); box(-.195 + i * .13, -.062, .5, .075, .014, .02, g, .004)
    prism([(-.26, 0), (.26, 0), (.26, .16), (.18, .16), (.18, .1), (.1, .1), (.1, .2), (-.1, .2), (-.1, .1), (-.18, .1), (-.18, .16), (-.26, .16)], .035, g, (0, -.02, .71), bevel=.005); [box(x, -.04, .74, .035, .004, .05, '#4a3514', 0) for x in (-.14, 0, .14)]


def wandkarte():
    """Alte Landkarte: Stadt, Fluss, grosse Wiese, vier rote Klappen am Damm (Nr. 1 bis 4 von links). Rueckseite y 0, 1.5 x 1.05."""
    h = holz_('#6f4426', 'x', .4); b, H_ = 1.5, 1.05; [walze(0, -.02, z, .022, b + .12, h, 'x', .006) for z in (0, H_)]; [ball(s * (b / 2 + .07), -.02, z, .03, messing(), sub=3) for s in (-1, 1) for z in (0, H_)]
    k = K('karte'); k.l(k.mix(k.rampe(k.rauschen(2.4, 7), (.35, 0.), (.72, 1.)), rgb('#efdfb4'), rgb('#cdb27a')), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .9; _bump(k, k.rauschen(5, 5), .3, .006)
    kiste(0, -.012, .01, b, .006, H_ - .02, k.m, 0); p = lambda c: mat(c, .85, noise=.12, noise_scale=8); y = -.0165; fl = lambda u: .66 + .1 * math.sin(u * 4.2 + .6) + .03 * math.sin(u * 11)
    ah.netz([(-b / 2 + .03 + (b - .06) * i / 40, y, fl(i / 40) + s * (.035 + .008 * math.sin(i))) for i in range(41) for s in (-1, 1)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(40)], p('#5a93b4')); ball(.42, y + .002, .3, .2, p('#93ae66'), (1.25, .008, .75), lumpy=.2, sub=4)   # Fluss, Wiese
    tube([(-b / 2 + .03 + (b - .06) * i / 40, y - .001, fl(i / 40) - .055 + .008 * math.sin(i)) for i in range(41)], .005, p('#7a5a34')); r = random.Random(3)
    for i in range(44):                                                    # Haeuschen der Stadt
        x, z = -.36 + r.gauss(0, .13), .28 + r.gauss(0, .085); box(x, y, z, .026, .003, .02, p(r.choice(('#c98a5a', '#d9b27a', '#b5694a'))), 0); prism([(-.017, 0), (.017, 0), (0, .015)], .003, p('#8f3f30'), (x, y - .0005, z + .02))
    for q in (.32, .42, .52):
        tube([(-.68, y, q - .1), (-.4, y, q - .14), (-.1, y, q - .08), (.18, y, q - .12)], .0022, p('#a8885a'))
    for i, u in enumerate((.2, .36, .52, .68)):
        x, z = -b / 2 + .03 + (b - .06) * u, fl(u) - .055; box(x, y - .003, z - .022, .03, .008, .044, p('#c4261f'), .003); text(str(i + 1), x, y - .008, z - .055, .05, p('#5a2a20'), extrude=.0006, font='Baloo2-ExtraBold.ttf')
    tube([(.585, y, .12 + .0), (.585, y, .22)], .003, p('#5a4a34')); prism([(-.02, 0), (.02, 0), (0, .05)], .002, p('#c4261f'), (.585, y, .2)); [tube([(-b / 2 + .02, y, z), (b / 2 - .02, y, z)], .002, p('#7a5a34')) for z in (.03, H_ - .035)]


def tischlampe_gruen():
    g = messing(); cyl(0, 0, 0, .08, .018, g, bevel=.006); tube([(0, 0, .015), (0, 0, .27)], .008, g); k = K('glasgruen'); k.b.inputs['Base Color'].default_value = rgb('#1d5a38'); k.b.inputs['Roughness'].default_value = .12; k.b.inputs['Coat Weight'].default_value = 1.; k.b.inputs['Emission Color'].default_value = rgb('#2f7a4a'); k.b.inputs['Emission Strength'].default_value = .22
    o = walze(0, 0, .29, .062, .27, k.m, 'x', .03); i = walze(0, 0, .262, .04, .22, mat('#fff0c0', .4, emit=3.), 'x', .02); licht_durch([o, i])


def rathaus(v):
    X0, X1, Y0, Y1, H = -5.2, 5.2, -3.9, 2.3, 3.5; FX_ = (-2.7, 0, 2.7); FB, FZ, FH_ = 1.25, .98, 1.95
    wt = tapete('#8fa392', '#83988a', .26, '#c9b27a', .2); h, hx = holz_('#7a4c2a', 'z', .4), holz_('#7a4c2a', 'x', .4); h2 = holz_('#8f5c34', 'z', .4); g = messing()
    def taefel(achse, a0, a1, fest, nach, nl=()):
        W_ = an_wand(achse, fest, nach); W_(a0, a1, 0, .02, 0, .92, h, 0); W_(a0, a1, 0, .06, .92, .97, hx, .012); W_(a0, a1, 0, .045, 0, .16, hx, .01); n = round((a1 - a0) / .62); q = (a1 - a0) / n
        for i in range(n):
            W_(a0 + i * q + .07, a0 + (i + 1) * q - .07, .015, .035, .24, .84, h2, .01); W_(a0 + i * q + .11, a0 + (i + 1) * q - .11, .03, .043, .28, .8, h, .008)
        W_(a0, a1, 0, .1, H - .1, H, anstrich('#f3ead4', .5, .3, .4), .02); W_(a0, a1, 0, .05, H - .18, H - .09, anstrich('#f3ead4', .5, .3, .4), .012)
    with grp('h'):
        wand(X0 - .1, X1 + .1, Y1, H, wt, [(x - FB / 2, x + FB / 2, FZ, FZ + FH_) for x in FX_], t=.3); taefel('x', X0, X1, Y1, -1)
        for i, x in enumerate(FX_):
            fenster_ein('fenster%d_scheibe' % (i + 1), x, Y1, FZ, 0, FB, FH_, 2, (.68,), .3, '#efe4cc')
        vm = mat('#7a2f2c', .95, noise=.12, noise_scale=6)
        for x in FX_:
            for s in (-1, 1):
                vorhang(x + s * .84 - .13, x + s * .84 + .13, .12, 3.12, vm, 4, .04, Y1 - .12); box(x + s * .84, Y1 - .12, 1.4, .27, .12, .06, mat('#c9a24a', .7), .018)
            tube([(x - 1.05, Y1 - .12, 3.14), (x + 1.05, Y1 - .12, 3.14)], .02, g); tuch(lambda u, w: (x + (u - .5) * 2.0, Y1 - .17 + .02 * math.sin(u * 40), 3.16 - w * (.2 + .06 * math.sin(u * 3.14 * 4) ** 2)), 60, 6, vm)
    with grp('l'):
        kiste(X0 - .05, (Y0 + Y1) / 2, 0, .1, Y1 - Y0, H, wt, 0); taefel('y', Y0, Y1, X0, 1); bau(wappen, X0, 0, 1.32, 90, 1.25)
        for y in (-1.25, 1.25):
            bau(lambda: wandlampe(), X0, y, 1.95, 90)
        bau(lambda: fahne_(('#2f6f66', '#f0e4c8', '#2f6f66')), X0 + .35, 1.8, 0, 90)
    with grp('r'):
        kiste(X1 + .05, (Y0 + Y1) / 2, 0, .1, Y1 - Y0, H, wt, 0); taefel('y', Y0, Y1, X1, -1); bau(wandkarte, X1, 0, 1.32, -90, 1.2)
        for y in (-1.45, 1.45):
            bau(lambda: wandlampe(), X1, y, 1.95, -90)
    with grp('v'):
        kiste(0, Y0 - .05, 0, X1 - X0 + .2, .1, H, wt, 0); taefel('x', X0, X1, Y0, 1)
    licht_durch([kiste(0, (Y0 + Y1) / 2, H, X1 - X0 + .3, Y1 - Y0 + .3, .1, putz('#f3ead4', .25), 0)])
    # Fischgraet-Parkett
    L = []; b_, l_ = .11, .55; q = b_ / math.sqrt(2) * 2; s2 = l_ / math.sqrt(2)
    for i in range(int((X1 - X0) / s2) + 2):
        for j in range(int((Y1 - Y0) / q) + 5):
            L.append((X0 + i * s2 + s2 / 2 - .2, Y0 + j * q - .3, -.008, l_, b_ - .002, .008, 45 if i % 2 else -45))
    ah.kisten(L, holz_('#a5703c', 'x', .32), .001); kiste(0, (Y0 + Y1) / 2, -.101, X1 - X0 + .6, Y1 - Y0 + .6, .1, holz_('#8a5a32', 'x', .4), 0)
    box(0, .1, .0, 8.3, 3.3, .014, flausch('#6e2a28', '#4e1c1c'), .005); box(0, .1, .001, 8.0, 3.0, .0145, flausch('#c9a868', '#a08048'), .004); box(0, .1, .002, 7.88, 2.88, .015, flausch('#6e2a28', '#4e1c1c'), .004)
    # Tisch
    with grp('tisch'):
        t = holz_('#7f4c28', 'x', .25); ah.kisten([(0, -TB2 / 2 + (i + .5) * TB2 / 5, .7, TL, TB2 / 5 - .0015, .05) for i in range(5)], t, .004); box(0, 0, .6, TL - .3, TB2 - .24, .1, hx, .01)
        for x in (-2.6, 0, 2.6):
            box(x, 0, .0, .16, .8, .08, hx, .02); box(x, 0, .06, .12, .5, .56, h, .02); [cyl(x, s * .22, .06, .05, .55, h, r2=.04, seg=20) for s in (-1, 1)]
        box(0, 0, .16, 5.2, .07, .1, hx, .01); box(0, -.02, .7502, 5.9, .5, .0025, K_stoff('#3f6a52'), 0)
    with grp('stuehle'):
        for i, (x, y, z, a) in enumerate(PLATZ):
            bau(lambda: ratsstuhl(i == 0), x, y, .015, a + 90)
    with grp('akten'):
        r = random.Random(9); z = .7528
        for x, y, n, s in ((-2.3, .1, 5, 1), (-1.0, -.2, 3, 2), (.45, .04, 7, 3), (1.45, -.16, 4, 4), (2.28, .1, 6, 5)):
            bau(lambda: akten(n, s), x, y, z, r.uniform(-14, 14))
        for i, (x, y, zz, a) in enumerate(PLATZ[1:8]):                        # vor jedem: Blaetter, Stift, Glas
            box(x, .34, z - .002, .21, .29, .003, mat('#fbf5e6', .95), .001, r.uniform(-9, 9)); box(x + .012, .345, z + .001, .21, .29, .002, mat('#fdf9ee', .95), .001, r.uniform(-14, 14)); tube([(x + .15, .3, z + .004), (x + .18, .42, z + .004)], .0045, mat(r.choice(('#2f4a78', '#a8322a', '#2a2a30')), .4)); bau(lambda: glas_('#cfe6ea', .05), x - .17, .42, z)
            for k_ in range(6):
                bau(lambda: box(0, 0, 0, .13 - .015 * (k_ % 3), .003, .0006, '#6a6674', 0), x + .012, .43 - k_ * .032, z + .0032, 0)
        for x, s in ((-1.3, 1), (1.05, -1)):
            k = K('karaffe'); k.b.inputs['Base Color'].default_value = rgb('#e4f0f0'); k.b.inputs['Roughness'].default_value = .04; k.b.inputs['Alpha'].default_value = .35; cyl(x, -.1, z, .06, .15, k.m, bevel=.02); cyl(x, -.1, z + .15, .055, .06, k.m, r2=.025); cyl(x, -.1, z + .21, .025, .05, k.m, r2=.032); cyl(x, -.1, z + .004, .055, .1, mat('#bfe0e8', .1, noise=0), bevel=.01)
        # Mama: Glocke, Stempel mit Kissen; Quast: Wasserstandsroehrchen und Ordner
        cyl(-2.98, -.3, z, .045, .012, h, bevel=.004); cyl(-2.98, -.3, z + .012, .042, .05, messing(.2), r2=.02, bevel=.004); cyl(-2.98, -.3, z + .06, .009, .05, h, r2=.013); box(-2.96, .32, z, .12, .08, .018, metall('#5a5f66', .4), .006); box(-2.96, .32, z + .018, .1, .06, .003, '#7a2f4a', 0); cyl(-2.76, .32, z, .026, .02, h, bevel=.004); cyl(-2.76, .32, z + .02, .012, .05, h); ball(-2.76, .32, z + .08, .022, h, sub=3)
        box(2.98, -.28, z, .3, .24, .05, mat('#3f5f7a', .7, noise=.1), .004, 12)
        for x in (-1.75, 0.0, 1.9):
            bau(tischlampe_gruen, x, -.12 if x else -.22, z); point(x, -.12 if x else -.22, z + .2, 3, '#ffd896', .06)
    # Kronleuchter
    with grp('leuchter'):
        for x in (-1.9, 1.9):
            tube([(x, .1, H), (x, .1, 2.75)], .012, g); cyl(x, .1, H - .04, .09, .04, g, bevel=.01); ball(x, .1, 2.72, .06, g, sub=3); tube([(x + math.cos(a) * .42, .1 + math.sin(a) * .42, 2.62) for a in [i / 40 * 6.283 for i in range(40)]], .014, g, True)
            for i in range(6):
                a = i * 1.047; X_, Y_ = x + math.cos(a) * .42, .1 + math.sin(a) * .42; tube([(x, .1, 2.72), (x + math.cos(a) * .25, .1 + math.sin(a) * .25, 2.56), (X_, Y_, 2.62)], .008, g); cyl(X_, Y_, 2.63, .03, .02, g, r2=.04); licht_durch([ball(X_, Y_, 2.7, .055, mat('#fff0cc', .4, emit=4.), sub=3)])
            point(x, .1, 2.5, 60, '#ffd79c', .3)
    # Anrichte, Buesten ohne Gesicht nein: Pokal, Globus, Pflanzen, Eimer fuer den Tropfen, nasse Schirme
    bau(lambda: zimmerpflanze(1.15, '#8a5a3a', '#4f8a5a', 4), 4.7, 1.8, 0, 0, 1.2); bau(lambda: zimmerpflanze(.9, '#6f8a9a', '#5a9a5a', 7, 1), -1.35, 2.02, 0, 0, 1.1); bau(lambda: zimmerpflanze(.9, '#6f8a9a', '#5a9a5a', 9, 1), 1.35, 2.02, 0, 0, 1.1)
    def eimer():
        m = metall('#b4bcc0', .4, .2, matt=.4); k = cyl(0, 0, 0, .12, .26, m, r2=.155, seg=40); cyl(0, 0, .19, .146, .004, mat('#8fb4c0', .05), seg=40).location.z = .262; tube([(math.cos(a) * .157, math.sin(a) * .157, .26) for a in [i / 32 * 6.283 for i in range(32)]], .006, m, True); tube([(-.155, 0, .24), (-.12, -.06, .06), (0, -.1, .02), (.12, -.06, .06), (.155, 0, .24)], .004, m)
    bau(eimer, -4.3, -.95, 0); fk = K('fleck')
    bl._world('#dbe3ea', '#dbe3ea', .34)
    for x in FX_:
        flaechenlicht(x, Y1 - .3, 2.0, 1.1, 1.8, 70, '#dde8f4', (x * .7, -1.2, .5))
    flaechenlicht(0, -2.4, H - .1, 5., 1.6, 130, '#ffe9cc', (0, .5, 1.0)); lichtlos(draussen(0, Y1 + .3, 0, 0, 'r', 9, -.9, 15.))
    for i, (x, y, z, a) in enumerate(PLATZ):
        ANK['platz%d' % (i + 1)] = (round(x, 3), y, z)
    ANK.update({'mama': PLATZ[0][:3], 'quast': PLATZ[8][:3], 'karte': (X1 - .03, 0, 2.0), 'wappen': (X0 + .06, 0, 1.8), 'eimer': (-4.3, -.95, .26), 'tropfen': (-4.3, -.95, H)})
    return dict(cam=((.6, -3.6, 1.95), (0, .8, 1.15), 21), exp=.05)


def wandlampe():
    g = messing(); cyl(0, -.012, -.05, .05, .024, g, rot=(90, 0, 0), bevel=.006).location.z = 0; tube([(0, -.02, 0), (0, -.1, -.03), (0, -.13, .02)], .009, g); licht_durch([cyl(0, -.13, .03, .055, .12, mat('#fff0cc', .5, emit=2.4), r2=.08)]); point(0, -.2, .1, 8, '#ffd59a', .08)


def fahne_(cols):
    """Stehende Stadtfahne, haengt in Falten."""
    g = messing(); cyl(0, 0, 0, .16, .05, g, bevel=.01); tube([(0, 0, .04), (0, 0, 2.5)], .016, holz_('#6f4426')); ball(0, 0, 2.53, .035, g, sub=3)
    for i, c in enumerate(cols):
        tuch(lambda u, w: (.02 + (i + u) * .16 * (.55 + .45 * w) + .015 * math.sin(w * 4), .035 * math.sin((i + u) * 6.5) * (.4 + .6 * (1 - w)), 2.42 - (1 - w) * 1.35 - .1 * (i + u) * (1 - w) * .4), 10, 16, K_stoff(c))


BAU = {'haustuer': haustuer, 'geburtstag': geburtstag, 'geburtstagr': geburtstag, 'feuerzimmer': feuerzimmer, 'aufzug': aufzug, 'cockpit': cockpit, 'kino': kino, 'rathaus': rathaus}


# ================================================================ Bauen
def bauen(v):
    G.clear(); LOCH.clear(); ANK.clear()
    reset(15); random.seed(15); fein(); bpy.context.scene.cycles.max_bounces = 6
    r_ = BAU[v](v)
    q = os.environ.get('E15_BLICK')                                     # freier Blick: x,y,z,zx,zy,zz,linse
    if q:
        q = [float(a) for a in q.split(',')]; r_['cam'] = (q[:3], q[3:6], q[6])
    camera(*r_['cam'])
    render('e15_klein', v, dict(ANK), exposure=r_.get('exp', 0.), samples=int(os.environ.get('E15_S', 0)) or None)


if __name__ == '__main__':
    for v in BAU:
        if '--view' not in sys.argv or sys.argv[sys.argv.index('--view') + 1] == v:
            bauen(v)
