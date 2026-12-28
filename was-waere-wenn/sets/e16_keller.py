"""Folge 16: der Keller mit den zehn Stufen, fuenf Fliesen und der elften Stufe. Masse, Orte, Fahrten: sets/E16_KELLER.md
Zustaende (--view):  g Geruempel (03, 04, Anfang 05) | h halb leer (Mitte 05) | f Fest (Ende 05 bis 11).   Schnitt durch das Haus: e16_haus, Fahrten s_haus / sf_haus.
Welt: Schwelle der Kellertuer (0, 0, 0), hinunter = +y, Stufe k auf z -.22 k, Kellerboden z -2.2 ab y 2.43, Fliesen je 1 m, Kante y 7.43, Stufe 11 z -2.42.
Die Treppe selbst (Stufen, Zahlen, Gelaender, Schacht) kommt aus e16_treppe.kellertreppe(), gleich wie in e16_haus.
Tuerblatt, Schild, Fotos, Ballon, Tonarm malt JS. Gruppen G[...] sind je Fahrt abschaltbar (sets/fahrten/e16_keller.py, dritte Angabe)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e16_treppe import *
import e11_ahilfe as A
import e8_g2hilfe as g8
import bl
from e11_haus import besen
from mathutils import noise as mn

VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'f'
FEST = VIEW == 'f'
YF, ZB, YK, ZK = 2.43, KZ, 7.43, KZ - KH                               # Treppenfuss, Kellerboden -2.2, Kante, Stufe 11 (-2.42)
DE, WX, YS = -.15, KB + .03, 2.5                                       # Kellerdecke; Wandflaeche neben der Treppe x .58; Schacht reicht oben bis y 2.5
XL, XR = -2.8, 2.8
R = random.Random(16)
reset(16)
fein()
bpy.context.scene.cycles.max_bounces = 6


def B(x0, x1, y0, y1, z0, z1, m, bv=0.0, seg=2):
    return kiste((x0 + x1) / 2, (y0 + y1) / 2, z0, x1 - x0, y1 - y0, z1 - z0, M(m), bv, 0, seg)


# ---------- Stoffe ----------
def ziegel_(k, x, y, z, c1, c2, mo):
    cv = k.n('CombineXYZ'); k.l(k.r('ADD', x, y), cv.inputs[0]); k.l(z, cv.inputs[1])
    br = k.n('TexBrick'); k.l(cv.outputs[0], br.inputs['Vector'])
    for a, v in (('Scale', 1.), ('Brick Width', .25), ('Row Height', .078), ('Mortar Size', .009), ('Mortar Smooth', .3), ('Color1', rgb(c1)), ('Color2', rgb(c2)), ('Mortar', rgb(mo))):
        br.inputs[a].default_value = v
    return br.outputs


def xyz(k):
    sp = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], sp.inputs[0]); return sp.outputs


def relief(k, h, staerke, tiefe):
    bp = k.n('Bump'); bp.inputs['Strength'].default_value = staerke; bp.inputs['Distance'].default_value = tiefe
    k.l(h, bp.inputs['Height']); k.l(bp.outputs[0], k.b.inputs['Normal'])


def putz(c, sockel=None, ziegel=.0, zs=-1.22, nass=.35):
    """Alter Kalkputz: Flecken, Wolken, unten feucht; gestrichener Sockel mit abgeplatzter Kante; einzelne Stellen, an denen Ziegel durchkommen."""
    k = A.Knoten('putz'); x, y, z = xyz(k)
    gross, mittel, fein_ = k.rauschen(.8, 4), k.rauschen(4.5, 5), k.rauschen(38, 4)
    col = k.mix(k.rampe(gross, (.38, 0.), (.66, 1.)), rgb(c), rgb(A.ton(c, .84)))
    col = k.mix(k.r('MULTIPLY', k.rampe(mittel, (.5, 0.), (.72, 1.)), .5), col, rgb(g8.misch(c, '#c98f5a', .45)))
    if sockel:
        rand = k.r('ADD', z, k.r('MULTIPLY', k.r('SUBTRACT', fein_, .5), .035))
        an = k.r('LESS_THAN', rand, zs)
        ab = k.r('SUBTRACT', 1., k.rampe(k.rauschen(5.5, 6), (.6, 0.), (.615, 1.)))
        sf = k.mix(k.rampe(mittel, (.35, 0.), (.7, 1.)), rgb(sockel), rgb(A.ton(sockel, .84)))
        col = k.mix(k.r('MULTIPLY', an, ab), col, sf)
        lin = k.r('MULTIPLY', k.r('LESS_THAN', rand, zs + .028), k.r('GREATER_THAN', rand, zs))
        col = k.mix(k.r('MULTIPLY', lin, ab), col, rgb(A.ton(sockel, .62)))
    feucht = k.r('MULTIPLY', k.r('SUBTRACT', 1., k.r('MULTIPLY', k.r('ADD', z, 2.2), 2.2), True), k.r('MULTIPLY', mittel, nass * 2), True)
    col = k.mix(feucht, col, rgb('#8a6a4a'))
    h = k.r('ADD', k.r('MULTIPLY', fein_, .4), k.r('MULTIPLY', mittel, .6))
    if ziegel:
        br = ziegel_(k, x, y, z, '#c8704a', '#a9563a', '#d8b88c')
        wo = k.rampe(k.rauschen(.95, 6), (.70 - ziegel, 0.), (.712 - ziegel, 1.))
        col = k.mix(wo, col, br[0])
        h = k.r('ADD', h, k.r('MULTIPLY', wo, k.r('SUBTRACT', -1.2, k.r('MULTIPLY', br[1], .8))))
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .92
    relief(k, h, .5, .012)
    return k.m


def ziegelwand(c1, c2, mo):
    k = A.Knoten('ziegel'); br = ziegel_(k, *xyz(k), c1, c2, mo)
    k.l(k.mix(k.rampe(k.rauschen(2.3, 6), (.4, 0.), (.7, .55)), br[0], rgb('#2a2230')), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .9
    relief(k, k.r('SUBTRACT', k.r('MULTIPLY', k.rauschen(30, 4), .5), br[1]), .7, .012)
    return k.m


def fliesenstoff(c, c2):
    """Steinzeugfliese: jede eigene Helligkeit (Attribut ton), Wolken, Laufspuren, stumpfer Glanz."""
    k = A.Knoten('fliese'); t = k.n('Attribute', attribute_name='ton').outputs['Fac']
    w, s, f = k.rauschen(1.6, 6), k.rauschen(7, 6), k.rauschen(60, 3)
    col = k.mix(t, rgb(c), rgb(c2))
    col = k.mix(k.rampe(w, (.42, 0.), (.75, .55)), col, rgb(A.ton(c2, .8)))
    col = k.mix(k.rampe(s, (.6, 0.), (.72, .4)), col, rgb('#b08e62'))
    col = k.mix(k.rampe(f, (.66, 0.), (.7, .5)), col, rgb('#a98a66'))
    k.l(col, k.b.inputs['Base Color']); k.l(k.r('ADD', .34, k.r('MULTIPLY', s, .34)), k.b.inputs['Roughness'])
    relief(k, k.r('ADD', w, k.r('MULTIPLY', f, .3)), .16, .004)
    return k.m


WAND = putz('#f7e0b2', '#9fbf9c', .035)
WANDO = putz('#f3dfb6')
NEBEN = mat('#e6cfa8', .92, noise=.08, noise_scale=1.6)                # wie der Schacht in e16_treppe
DECKM = putz('#f3dfba')
ESTR = mat('#c9a878', .9, noise=.22, noise_scale=2.4, color2='#b08d62', bump=.35)
FUGE = mat('#8a6c4c', .95, noise=.2, noise_scale=12)
EISEN = mat('#4d5264', .5, .6)


# ---------- Treppe (e16_treppe) mit Gruppen ----------
def treppe():
    alt = set(o.name for o in bpy.data.objects)
    kellertreppe()
    L = [o for o in bpy.data.objects if o.name not in alt]
    P = sorted((o for o in L if o.name.split('.')[0] == 'p'), key=lambda o: o.name)      # Reihenfolge im Baumodul: Wange l, r, Schacht l, r, Schraege
    for n, o in zip(('wange', 'wanger', 'schachtl', 'schachtr', 'schraeg'), P):
        G[n] = [o]
    G['gelaender'] = [o for o in L if o.name.split('.')[0] in ('t', 'c', 's') or (o.name.split('.')[0] == 'b' and abs(o.location.y - 2.5) < .01)]
    G['stufen'] = [o for o in L if not any(o in G[q] for q in ('gelaender', 'wange', 'wanger', 'schachtl', 'schachtr', 'schraeg'))]
    assert len(P) == 5, 'e16_treppe hat jetzt %d Prismen, Zuordnung der Gruppen pruefen' % len(P)
    with grp('verschlag'):                                             # senkrechte Bretter unter der Treppe, damit man nicht darunter durchsieht
        for s in (-1, 1):
            A.kisten([(s * .535, KT * (k - 1) + KT * (.25 + .5 * q), ZB, .026, KT / 2 - .004, max(.02, -KH * k - .235 - ZB)) for k in range(1, 9) for q in (0, 1)], A.holz('#b98452', achse='z', rough=.8, alt=.4), .003, seed=8 + s)


# Nagel fuers Schild in der Wand rechts (x .58): (y, z). Die vier Familienfotos haengt e16_treppe.fotos() auf.
NAEGEL = [(1.2, -.21)]


# ---------- Huelle ----------
F0, F1, U0, U1 = 4.75, 5.65, -.88, -.36                                # Kellerfenster: y von, bis, z von, bis


def huelle():
    with grp('boden'):
        B(XL, XR, YF - .005, YK - .012, ZB - .1, ZB - .012, FUGE)
        g = .0075
        L = [((x0 + x1) / 2, YF + j + .5, ZB - .03, x1 - x0 - 2 * g, 1 - 2 * g, .03) for j in range(5) for x0, x1 in ((-2.8, -2.5), (-2.5, -1.5), (-1.5, -.5), (-.5, .5), (.5, 1.5), (1.5, 2.5), (2.5, 2.8))]
        A.kisten(L, fliesenstoff('#f3e4c4', '#e2cba0'), .004, name='fliesen', seed=5)
        B(XL, XR, 1.1, YF - .005, ZB - .1, ZB - .001, ESTR); B(-1.5, -.5, .1, 1.1, ZB - .1, ZB - .001, ESTR)
        B(-.62, .62, YK - .03, YK, ZK - .1, ZB - .004, mat('#c9bba6', .85, noise=.2, noise_scale=8, bump=.4), .004)       # Stirnseite der elften Stufe
    with grp('elf_stirn'):                                             # nur aus der Kammer lesbar; im Bild ist immer nur eine der beiden Elfen (F in sets/fahrten/e16_keller.py)
        zahl(11, 0, YK + .003, ZK + .035, .15, (90, 0, 180))
    with grp('elf_tritt'):                                             # auf der Trittflaeche der elften Stufe, lesbar mit Blick ueber die Kante
        zahl(11, .06, 7.86, ZK + .002, .34, (0, 0, 0))
    with grp('wl'):
        B(XL - .12, XL, 1.08, YK + .12, ZB - .1, DE, WAND)
    with grp('wr'):
        for y0, y1, z0, z1 in ((1.08, F0, ZB - .1, DE), (F1, YK + .12, ZB - .1, DE), (F0, F1, ZB - .1, U0), (F0, F1, U1, DE)):
            B(XR, XR + .22, y0, y1, z0, z1, WAND)
        fr = mat('#e8d9b8', .6, noise=.15)
        for y0, y1, z0, z1 in ((F0, F0 + .045, U0, U1), (F1 - .045, F1, U0, U1), (F0, F1, U0, U0 + .045), (F0, F1, U1 - .045, U1), (5.18, 5.22, U0, U1)):
            B(XR + .1, XR + .15, y0, y1, z0, z1, fr, .006)
        B(XR - .06, XR + .1, F0 - .05, F1 + .05, U0 - .04, U0, mat('#d9c19a', .8, noise=.2, bump=.3), .01)
        RT = random.Random(9)                                          # Regentropfen und Laufspuren auf dem Glas
        A.rohre([[(XR + .096, y, z), (XR + .096, y + RT.uniform(-.004, .004), z - RT.uniform(.01, .13))] for y, z in [(RT.uniform(F0 + .06, F1 - .06), RT.uniform(U0 + .15, U1 - .06)) for _ in range(46)]], .0022, mat('#eef6ff', .1, emit=.7)).visible_shadow = False
        RG = random.Random(2)                                          # Lichtschacht, Gras und grauer Regentag, halten kein Licht auf
        for o in (A.netz([(XR + .5, 3.6, U0 - .2), (XR + .5, 6.8, U0 - .2), (XR + 1.6, 6.8, .7), (XR + 1.6, 3.6, .7)], [(0, 1, 2, 3)], mat('#c3d3e4', 1, emit=1.0, noise=.14, noise_scale=1.6)),
                  B(XR + .42, XR + .5, 3.8, 6.6, U0 - .4, U0 + .12, ziegelwand('#8a8494', '#767088', '#a7a3b0')),
                  A.rohre([[(XR + .43, y, U0 + .1), (XR + .43 + RG.uniform(-.05, .05), y + RG.uniform(-.06, .06), U0 + .1 + RG.uniform(.08, .24))] for y in [RG.uniform(4.3, 6.1) for _ in range(70)]], .004, mat('#7f9f6a', .8, emit=.12))):
            o.visible_shadow = False
    with grp('wv'):                                                    # vordere Wand y 1.2
        B(XL, -1.5, 1.08, 1.2, ZB - .1, DE, WAND); B(WX + .1, XR, 1.08, 1.2, ZB - .1, DE, WAND)
    with grp('wvl'):                                                   # Stueck neben der Treppe; ausgeblendet (mit 'schachtl') sieht man die Nische und die oberen Stufen
        B(-1.5, -WX - .1, 1.08, 1.2, ZB - .1, DE, WAND)
    with grp('nische'):
        B(-1.62, -1.5, .1, 1.08, ZB - .1, DE, WAND); B(-1.62, -WX, -.02, .1, ZB - .1, DE, WAND)
        q = random.Random(6); cs = [mat(c, .9, noise=.2, noise_scale=8) for c in ('#b98452', '#a06e40', '#c99a64')]; e = mat('#ecc88e', .9, noise=.15, noise_scale=20)
        for j in range(6):                                             # Holzstapel
            for i in range(5 - j % 2):
                r = q.uniform(.058, .072); x, z = -1.4 + i * .135 + (j % 2) * .067, ZB + .07 + j * .118
                cyl(x, .37, z - .24, r, .48, q.choice(cs), rot=(90, 0, 0), seg=12); cyl(x, .613, z - .004, r * .86, .008, e, rot=(90, 0, 0), seg=12)
        cyl(-1.28, .9, ZB, .1, .24, mat('#7f9fb0', .4, .5), r2=.135, seg=28)
    with grp('trennwand'):                                             # rechts neben der unteren Treppenhaelfte, buendig mit dem Schacht
        B(WX, WX + .1, 1.2, YF, ZB - .1, DE, NEBEN)
    with grp('wh'):
        B(XL, -.55, YK, YK + .12, ZK - .1, DE, WAND); B(-.55, .55, YK, YK + .12, -.45, DE, WAND); B(.55, XR, YK, YK + .12, ZK - .1, DE, WAND)
        zm = mat('#8a6a4c', .85, noise=.25, noise_scale=7, bump=.4)
        for s in (-1, 1):                                              # Zarge steht neben der Oeffnung, das Loch bleibt 1,10
            B(min(s * .55, s * .64), max(s * .55, s * .64), YK - .035, YK + .001, ZB - .002, -.4515, zm, .006)
        B(-.643, .643, YK - .038, YK + .0015, -.45, -.358, zm, .006)
    YL = 2.985
    with grp('decke', 'luke'):                                         # Stueck neben und vor der Treppe: fuer 'seite' offen, der Balken bei y 3.05 deckt die Schnittkante
        w = WX + .1
        BK = A.holz('#9a6236', achse='x', rough=.85, alt=.5)
        B(-w, w, YS, YL, DE, 0, DECKM); B(XL - .12, -w, -.02, YL, DE, 0, DECKM)
    with grp('decke', 'deckel'):
        B(XL - .12, w, YL, YK + .12, DE, 0, DECKM); A.kisten([((XL + w) / 2, y, DE - .085, w - XL, .13, .085) for y in (3.05, 4.45, 5.85, 7.1)], BK, .004, seed=2)
    with grp('decke', 'decker'):                                             # rechte Haelfte, bleibt auch im aufgeschnittenen Bild stehen
        B(w, XR + .22, 1.08, YK + .12, DE, 0, DECKM); A.kisten([((XR + w) / 2, y, DE - .085, XR - w, .13, .085) for y in (3.05, 4.45, 5.85, 7.1)], BK, .004, seed=2)
    NA = mat('#5a4a40', .4, .7)
    with grp('naegel'):
        for y, z in NAEGEL:
            cyl(WX - .017, y, z - .017, .0045, .034, NA, rot=(0, 90, 0), seg=10); cyl(WX - .035, y, z - .002, .009, .004, NA, rot=(0, 90, 0), seg=14)


def flurstueck():
    """Hinter der Kellertuer: der echte Flur aus e16_haus (Haustreppe, Buntglas, Lampe), damit Blicke von unten zu den Blicken im Flur passen. E16_FLUR=kurz: ein kurzes, einfaches Stueck (schneller)."""
    if os.environ.get('E16_FLUR') != 'kurz':
        import e16_haus
        alt = {k: list(v) for k, v in G.items()}
        with grp('flur'):
            for s in (-1, 1):                                          # Leibung bis zum Schacht
                B(min(s * .5, s * .7), max(s * .5, s * .7), .1, .11, -.0, 2.3, NEBEN)
            B(-.5, .5, .1, .11, 2.07, 2.3, NEBEN)
            e16_haus.flurblick(VIEW != 'g')
        for k in [k for k in G if k not in ('flur', 'boot')]:          # die Gruppen aus e16_haus (decke, r, l ...) nicht mit denen des Kellers mischen
            if k in alt:
                G[k] = alt[k]
            else:
                del G[k]
        return
    X, Y, H = 1.35, -2.2, 2.7
    TAP = mat('#f6d49c', .9, noise=.05)
    with grp('flur'):
        B(-X, -.5, -.1, .0, -.1, H, TAP); B(.5, X, -.1, .0, -.1, H, TAP); B(-.5, .5, -.1, .0, 2.07, H, TAP)
        for s in (-1, 1):                                              # Leibung bis zum Schacht
            B(min(s * .5015, s * .7), max(s * .5015, s * .7), .0015, .112, -.003, 2.3, NEBEN)
        B(-.503, .503, .0015, .1105, 2.0715, 2.3, NEBEN); B(-.55, .55, -.098, -.002, -.25, -.012, NEBEN)
        for s in (-1, 1):
            B(min(s * X, s * (X + .1)), max(s * X, s * (X + .1)), Y - .1, 0, -.1, H, TAP)
        B(-X, X, Y - .1, Y, -.1, H, TAP); B(-X - .1, X + .1, Y - .1, 0, H, H + .1, mat('#fff1d8', .9))
        streifen('x', -X, X, Y, 1, H, z0=.92)
        h = mat('#e9c890', .5, wood=True)
        B(-X, X, Y, Y + .03, 0, .9, mat('#fff0d4', .6)); B(-X, X, Y, Y + .055, .9, .95, h, .01); B(-X, X, Y, Y + .05, 0, .12, h, .01)
        for i in range(5):
            B(-X + .06 + i * .53, -X + .5 + i * .53, Y + .02, Y + .042, .2, .82, mat('#f7e0b6', .6), .012)
        for i in range(8):                                             # Dielen laengs
            x = -X + (i + .5) * X / 4
            B(x - X / 8 + .003, x + X / 8 - .003, Y, 0, -.06, -.002, A.holz(dunkler('#c98d55', R.choice((.9, 1, 1.06))), achse='y', rough=.5), .003)
        B(-.5, .5, -.1, .005, -.05, .0, A.holz('#9a5f30', achse='x', rough=.5), .004)
        bild(-.5, Y + .02, 1.28, .62, .48, 2); bild(.5, Y + .02, 1.38, .4, .5, 5)
        box(.1, Y + .22, 0, 1.1, .36, .8, mat('#7f9f86', .5, noise=.08), .02); box(.1, Y + .22, .8, 1.16, .42, .035, mat('#c98746', .45, wood=True), .01)
        for i in range(2):
            for j in range(2):
                box(-.17 + i * .54, Y + .41, .1 + j * .35, .48, .02, .3, mat('#93b29a', .5), .01); ball(-.17 + i * .54, Y + .43, .26 + j * .35, .018, mat(MESSING, .4, .7), sub=3)
        bau(lambda: zimmerpflanze(.5, seed=3), -.28, Y + .22, .835)
        cyl(.0, -1.15, 2.3, .006, .4, '#6a4a34', seg=8); o = cyl(0, -1.15, 2.08, .2, .2, mat('#ffd998', .8, emit=1.7), r2=.1, seg=36); o.visible_shadow = False
    point(0, -1.15, 2.1, 38, '#ffe2b8', .12); point(0, -.9, 1.2, 7, '#ffe6c4', .3)


# ---------- Kohlenkammer ----------
def kammer():
    X0, X1, Y1, ZD = -1.3, 1.3, 9.4, -.3
    ZI = ziegelwand('#7a4a48', '#5c3a42', '#8d7478')
    with grp('kammer'):
        B(X0, X1, YK, Y1, ZK - .1, ZK, mat('#5a4c50', .9, noise=.35, noise_scale=3, bump=.5))
        B(X0, X1, Y1, Y1 + .12, ZK - .1, ZD, ZI)
        for a, b in ((X0 - .12, X0), (X1, X1 + .12)):
            B(a, b, YK + .12, Y1, ZK - .1, ZD, ZI)
        for a, b, z in ((X0, -.55, ZK), (.55, X1, ZK), (-.55, .55, -.45)):
            B(a, b, YK + .118, YK + .13, z, ZD, ZI)
        B(X0 - .1, X1 + .1, YK + .11, Y1 + .1, ZD, DE, mat('#4c3a44', .9))
        KO = [mat(c, .35, noise=.3) for c in ('#2c2834', '#3a3442', '#231f2a')]
        N_ = g8.Netz(); q = random.Random(5)
        for i in range(420):                                           # Kohlehaufen links hinten
            a, r = q.uniform(-1.57, 1.57), q.random() ** .6
            x, y, z = -1.22 + r * .95 * abs(math.cos(a)), 9.28 - r * 1.05 * abs(math.sin(a)), ZK + max(0, .52 * (1 - r)) * q.uniform(.7, 1.05) + .02
            N_.kugel(x, y, z, q.uniform(.03, .075), q.choice(KO), scale=(1, q.uniform(.6, 1), q.uniform(.6, .9)), lumpy=.28)
        for i in range(26):
            N_.kugel(q.uniform(-1.1, 1.1), q.uniform(7.9, 9.3), ZK + .015, q.uniform(.012, .035), q.choice(KO), lumpy=.3)
        N_.fertig()
        bau(schaufel, .95, 9.2, ZK, 0, kipp=(-8, 5))
    with grp('nebel'):                                                 # kalter Dunst: duenne waagerechte Schichten, zaehlen nicht zur Tiefe
        for i, (z, st) in enumerate(((ZK + .05, .34), (ZK + .12, .3), (ZK + .19, .26), (ZK + .28, .18), (ZK + .4, .1), (ZK + .56, .05))):
            nebelschicht(X0, X1, YK + .02, Y1, z, st, i)
        if FEST:
            for i, (z, st) in enumerate(((ZB + .025, .2), (ZB + .055, .13))):   # kriecht ueber die Kante in den Keller
                nebelschicht(-.75, .75, YK - .75, YK + .05, z, st, 11 + i, True)


def nebelschicht(x0, x1, y0, y1, z, st, nr, auslauf=False):
    m = bpy.data.materials.new('nebel'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    n = lambda a: nt.nodes.new('ShaderNode' + a)

    def rampe(f, *S_):
        r = n('ValToRGB'); e = r.color_ramp.elements
        while len(e) < len(S_):
            e.new(.5)
        for q, (p, w) in zip(e, S_):
            q.position = p
        for q, (p, w) in zip(e, S_):
            q.color = (w, w, w, 1)
        L(f, r.inputs[0]); return r.outputs[0]

    def mal(a, b):
        q = n('Math'); q.operation = 'MULTIPLY'; L(a, q.inputs[0]); L(b, q.inputs[1]); return q.outputs[0]
    uv, sp, tc, mp, no, em, tr, mx, out = [n(a) for a in ('UVMap', 'SeparateXYZ', 'NewGeometry', 'Mapping', 'TexNoise', 'Emission', 'BsdfTransparent', 'MixShader', 'OutputMaterial')]
    mp.inputs['Location'].default_value = (nr * 3.7, nr * 1.3, 0); mp.inputs['Scale'].default_value = (1.5, .9, 1); no.inputs['Detail'].default_value = 4; no.inputs['Scale'].default_value = 1.3
    em.inputs['Color'].default_value = rgb('#a9c4ee'); em.inputs['Strength'].default_value = .62
    L(uv.outputs[0], sp.inputs[0]); L(tc.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], no.inputs[0])
    f = mal(rampe(no.outputs[0], (.3, 0), (.75, st)), rampe(sp.outputs[1], (0, 0), (.3 if not auslauf else .8, 1), (.8 if not auslauf else .9, 1), (1, 0 if not auslauf else .7)))
    f = mal(f, rampe(sp.outputs[0], (0, 0), (.2, 1), (.8, 1), (1, 0)))
    L(f, mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    me = bpy.data.meshes.new('nebel'); me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)])
    u = me.uv_layers.new()
    for i, w in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        u.data[i].uv = w
    me.materials.append(m); o = bpy.data.objects.new('nebel', me); bpy.context.scene.collection.objects.link(o)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def schaufel():
    h = mat('#a5713f', .7, wood=True); cyl(0, 0, .28, .016, 1.0, h, seg=12); box(0, .0, 1.26, .13, .03, .03, h, .01); box(0, 0, 0, .24, .02, .32, mat('#6f7488', .5, .6), .01)


def kammertuer(winkel):
    """Brettertuer, Angel links (x -.55), dreht in die Kammer; Unterkante 1 cm ueber dem Kellerboden. winkel 0 = zu."""
    def f():
        m = A.holz('#8f6238', achse='z', rough=.8, alt=.7)
        A.kisten([(.012 + (i + .5) * 1.076 / 6, 0, .01, 1.076 / 6 - .006, .03, 1.73) for i in range(6)], m, .003, seed=4)
        A.kisten([(.55, -.026, z, 1.02, .022, .12) for z in (.2, 1.4)] + [(.55, -.026, .82, 1.36, .022, .1, 0, 0, -45)], A.holz('#7d5330', achse='x', rough=.8), .004)
        for z in (.26, 1.46):
            B(0, .46, -.044, -.037, z - .022, z + .022, EISEN, .003); cyl(.0, -.03, z - .05, .013, .1, EISEN, seg=14)
        B(.93, 1.03, -.05, -.037, .86, .95, EISEN, .004); tube([(.98, -.05, .93), (.98, -.085, .92), (.98, -.085, .84), (.98, -.05, .83)], .008, EISEN)
    with grp('ktuer'):
        bau(f, -.55, YK + .062, ZB, winkel)


# ---------- Rohre, Zaehler, Spinnweben ----------
def technik():
    WR, KU, RO = mat('#efe2c6', .5, noise=.1), mat('#c9784a', .4, .7), mat('#a4553a', .6)
    x = XR - .06
    with grp('wr'):
        for r, m, z in ((.035, WR, -.3), (.016, KU, -.42), (.016, KU, -.48)):
            tube([(x, 1.25, z), (x, 7.36, z)], r, m) if z > -.35 else tube([(x, 1.25, z), (x, 4.6, z)], r, m)
            for y in (1.9, 3.4, 4.5) + ((6.3, 7.2) if z > -.35 else ()):
                cyl(x, y, z - .012, r + .006, .024, EISEN, rot=(90, 0, 0), seg=18)
        tube([(x, 6.75, -.3), (x, 6.75, -2.18)], .035, WR)
        for z in (-.42, -.48):
            y = 3.05 + (z + .42) * 2; tube([(x, y, z), (x, y, -1.12)], .014, KU)
    with grp('wv'):                                                    # Zaehlerkasten rechts neben der Treppe, Blick -y
        box(1.55, 1.24, -1.15, .5, .09, .62, mat('#d9c7a0', .6, noise=.12), .012); box(1.55, 1.29, -1.1, .42, .02, .52, mat('#3d4658', .5), .008)
        for i in (-1, 1):
            cyl(1.55 + i * .1, 1.31, -.875, .07, .03, mat('#f3ead2', .4), rot=(-90, 0, 0), seg=28); box(1.55 + i * .1, 1.328, -.863, .08, .006, .02, '#2a2a38', 0)
            box(1.55 + i * .1, 1.31, -1.05, .06, .02, .08, '#e9dcc0', .004)
        for i in (-.12, 0, .12):
            tube([(1.55 + i, 1.24, -.53), (1.55 + i, 1.24, DE)], .011, '#5a5264')
        tube([(1.0, 1.26, -2.18), (1.0, 1.26, DE)], .045, RO); A.ring(1.0, 1.36, -1.2, .07, .011, mat('#c93f34', .5), 'y', 28); cyl(1.0, 1.33, -1.24, .012, .08, EISEN, rot=(90, 0, 0), seg=12)
        for a in (0, 60, 120):
            c, s = math.cos(math.radians(a)) * .07, math.sin(math.radians(a)) * .07; tube([(1 - c, 1.36, -1.2 - s), (1 + c, 1.36, -1.2 + s)], .006, mat('#c93f34', .5))
    with grp('wh'):
        tube([(-2.68, YK - .06, ZB + .02), (-2.68, YK - .06, DE)], .03, RO)
        box(2.55, YK - .02, -1.35, .14, .04, .16, '#f3ead2', .01); box(2.55, YK - .045, -1.3, .05, .015, .06, '#d8c9a4', .004); tube([(2.55, YK - .015, -1.19), (2.55, YK - .015, DE)], .01, '#cdbb96')
    for w, (cx, cy), (ax, ay) in (('nische', (-1.5, .1), (1, 1)), ('wl', (XL, YK), (1, -1)), ('wr', (XR, YK), (-1, -1)), ('wv', (XR, 1.2), (-1, 1))):      # Spinnweben, sehr fein
        with grp(w):
            q = random.Random(int(cx * 10 + cy)); E_ = [(cx + ax * a * .34, cy + ay * b * .34, DE - c * .3 - .005) for a, b, c in ((1, .02, .03), (.8, .6, .02), (.02, 1, .05), (.02, .45, .7), (.35, .02, .8))]
            C = (cx + ax * .02, cy + ay * .02, DE - .02)
            A.rohre([[C, e] for e in E_] + [[tuple(c + (p - c) * t * q.uniform(.9, 1.03) for c, p in zip(C, e)) for e in E_] for t in (.3, .5, .72, .95)], .001, mat('#fff6e6', .8, emit=.1), 0).visible_shadow = False


# ---------- Moebel ----------
def weich(P, n=10):
    P = [Vector(p) for p in P]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; K = []
    for i in range(1, len(P) - 2):
        for t in range(n):
            t /= n; a, d, e, f = P[i - 1:i + 3]; K.append(tuple(.5 * ((2 * d) + (e - a) * t + (2 * a - 5 * d + 4 * e - f) * t * t + (3 * d - a - 3 * e + f) * t ** 3)))
    return K + [tuple(P[-2])]


def glas(N_, x, y, z, r, h, saft, deckel, tuch, dreh=0.):
    """Marmeladenglas mit Etikett (Schauseite -y)."""
    N_.dreh(x, y, [(.001, z), (r * .9, z), (r, z + .008), (r, z + h * .74), (r * .86, z + h * .84), (r * .84, z + h * .87)], mat(saft, .12), 18)
    if tuch:
        q = z + h * .84
        N_.dreh(x, y, [(r * 1.2, q - .02), (r * .95, q + .008), (r * .93, q + .02), (.001, q + .026)], mat(deckel, .85), 18); N_.dreh(x, y, [(r * .97, q - .001), (r * 1.0, q + .004), (r * .96, q + .009)], mat('#f7ead0', .8), 18)
    else:
        q = z + h * .86; N_.dreh(x, y, [(r * .92, q), (r * .93, q + .016), (r * .88, q + .02), (.001, q + .02)], mat(deckel, .35, .3), 18)

    def P(u, v, d=.0015):
        a = dreh + u / r; return (x + math.sin(a) * (r + d), y - math.cos(a) * (r + d), z + v)
    w, e, t = r * .72, mat('#fff4da', .9), mat('#6a4a5a', .9)
    for i in range(4):
        u0, u1 = -w + i * w / 2, -w + (i + 1) * w / 2; N_.poly([P(u0, h * .2), P(u1, h * .2), P(u1, h * .58), P(u0, h * .58)], e)
    for a, b, v in ((-.55, .5, .42), (-.55, .1, .31)):
        N_.poly([P(a * w, h * v, .003), P(b * w, h * v, .003), P(b * w, h * (v + .05), .003), P(a * w, h * (v + .05), .003)], t)


def regal():
    """Marmeladenregal, 1.3 breit, .34 tief, 1.75 hoch, Schauseite -y, Rueckseite y 0."""
    h, hz = A.holz('#a9713f', achse='x', rough=.7, alt=.4), A.holz('#a9713f', achse='z', rough=.7, alt=.4)
    A.kisten([(s * .63, -.16, 0, .035, .3, 1.75) for s in (-1, 1)], hz, .005)
    B(-.62, .62, -.012, 0, .05, 1.74, mat('#8a5c34', .85, wood=True))
    F_ = (.1, .52, .92, 1.3, 1.72)
    A.kisten([(0, -.16, z, 1.24 if z < 1.7 else 1.34, .32, .028) for z in F_], h, .005)
    N_ = g8.Netz(True); q = random.Random(12)
    SA, TU = ('#c22f3c', '#e0662a', '#8f2f52', '#d9912c', '#b8243a', '#6f2a5a', '#e8a63a', '#d94a34'), ('#d9483f', '#4f8fae', '#f2c14e', '#6fae86', '#f7ead0')
    for i, z in enumerate(F_[:4]):
        x = -.55
        while x < .52:
            r, hh = q.uniform(.036, .05), q.uniform(.12, .165)
            if q.random() < .1:
                x += .1; continue
            for y in ((-.24, -.12) if q.random() < .7 else (-.22,)):
                glas(N_, x + r, y + q.uniform(-.012, .012), z + .028, r, hh, SA[(i * 3 + int((x + .6) * 3.1)) % 8], q.choice(TU), q.random() < .62, q.uniform(-.25, .25))
            x += 2 * r + q.uniform(.012, .035)
    for x, c in ((-.42, '#d9b04a'), (.1, '#7f9f4a')):
        glas(N_, x, -.17, 1.748, .075, .24, c, '#c9a05a', False)
    N_.fertig()


def waschmaschine():
    """60 x 60 x 85, Schauseite -y, Mitte im Ursprung."""
    w = mat('#f4efe2', .35, noise=.05, noise_scale=3); d = mat('#5a6378', .3, .5)
    box(0, 0, .02, .6, .58, .83, w, .03); box(0, -.0, .85, .62, .6, .03, mat('#e6dcc6', .5), .012); box(0, -.292, .7, .56, .02, .13, mat('#cfd9de', .4), .008)
    A.ring(0, -.305, .4, .19, .03, mat('#d7dce4', .3, .6), 'y', 40); cyl(0, -.296, .39, .17, .02, mat('#39506a', .12), rot=(90, 0, 0), seg=40)
    for x, z, c in ((-.05, .33, '#d9604a'), (.06, .31, '#f2c14e'), (.0, .37, '#7fb0c9'), (-.08, .4, '#fff0dc')):
        ball(x, -.305, z, .06, mat(c, .8), scale=(1.1, .2, .8), lumpy=.3, sub=3)
    for x, r in ((.2, .035), (.1, .022)):
        cyl(x, -.315, .75, r, .03, mat('#f7f2e4', .4), rot=(90, 0, 0), seg=24)
    for i in range(3):
        ball(-.02 - i * .045, -.305, .765, .009, mat('#ff9a3c' if i == 0 else '#8aa07a', .4, emit=1.2 if i == 0 else 0), sub=2)
    box(-.19, -.305, .72, .13, .012, .09, mat('#e3dcc8', .5), .006)
    for s in (-1, 1):
        cyl(s * .24, -.22, 0, .022, .03, d, seg=12); cyl(s * .24, .22, 0, .022, .03, d, seg=12)


def schlauch(P, r, c='#a9b2b8'):
    """Gerippter Schlauch durch weiche Punkte."""
    K = weich(P, 14); tube(K, r, mat(c, .5)); L, d = [], 0
    for a, b in zip(K, K[1:]):
        a, b = Vector(a), Vector(b); l = (b - a).length
        while d < l:
            L.append((a + (b - a) * (d / l), (b - a).normalized())); d += r * 1.1
        d -= l
    N_ = g8.Netz(True)
    for p, t in L:
        u = t.orthogonal().normalized(); w = t.cross(u); V = [tuple(p + (u * math.cos(i / 12 * 6.2832) + w * math.sin(i / 12 * 6.2832)) * r * q + t * o) for o, q in ((-r * .3, 1.0), (0, 1.17), (r * .3, 1.0)) for i in range(12)]
        N_.netz(V, [(j * 12 + i, j * 12 + (i + 1) % 12, (j + 1) * 12 + (i + 1) % 12, (j + 1) * 12 + i) for j in range(2) for i in range(12)], mat(c, .5))
    N_.fertig()


def stuhl():
    """Holzstuhl, Lehne bei +y, Sitz .45, Lehne oben .92."""
    m, m2 = mat('#c98746', .45, wood=True), mat('#a5662f', .5, wood=True)
    box(0, 0, .43, .42, .41, .035, m, .015); ball(0, 0, .468, .15, mat('#d9604a', .9), scale=(1.15, 1.1, .16), sub=3)
    for sx in (-1, 1):
        for P in ([(sx * .17, -.16, .43), (sx * .195, -.19, 0)], [(sx * .17, .17, .43), (sx * .19, .21, 0)]):
            tube(P, .017, m2)
        tube([(sx * .18, -.17, .2), (sx * .18, .19, .2)], .01, m2); tube([(sx * .175, .18, .45), (sx * .185, .215, .7), (sx * .185, .235, .92)], .016, m2)
    tube([(-.18, 0, .2), (.18, 0, .2)], .01, m2)
    for z, h in ((.8, .1), (.62, .05)):
        box(0, .205 + (z - .6) * .1, z, .37, .02, h, m, .01)


def tuch(x, y, z, bx, by, tief, m):
    """Tischtuch mit Falten: Platte bx x by, haengt "tief" herunter."""
    U, n, HO, V = 2 * (bx + by), 420, 14, []

    def rand(u):
        for l, p, d, nn in ((bx, (-bx / 2, -by / 2), (1, 0), (0, -1)), (by, (bx / 2, -by / 2), (0, 1), (1, 0)), (bx, (bx / 2, by / 2), (-1, 0), (0, 1)), (by, (-bx / 2, by / 2), (0, -1), (-1, 0))):
            if u < l:
                return p[0] + d[0] * u, p[1] + d[1] * u, nn, min(u, l - u)
            u -= l
        return -bx / 2, -by / 2, (0, -1), 0
    for j in range(HO + 1):
        t = j / HO
        for i in range(n):
            u = i / n * U; px, py, nn, e = rand(u); ec = math.exp(-e / .09)
            fa = (.5 + .5 * math.sin(u * 13 + 1.5 * math.sin(u * 2.1))) * (.55 + .9 * abs(mn.noise(Vector((u * 1.3, 0, 5)))))
            a = .008 + t * (.012 + .05 * fa) + t * ec * .045
            V.append((x + px + nn[0] * a, y + py + nn[1] * a, z + .006 * (1 - t) - tief * t + (.012 * mn.noise(Vector((u * 1.7, 0, 1))) - .03 * ec * t) * t))
    F_ = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(HO) for i in range(n)]
    A.netz(V, F_, m, True, name='tuch'); A.netz([(x + a * bx / 2 * 1.02, y + b * by / 2 * 1.008, z + .0062) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], m)


def teller(N_, x, y, z, r, c, rand):
    """Getoenter Teller: Fahne steigt an, Spiegel liegt tiefer, farbiger Rand."""
    N_.dreh(x, y, [(r * .55, z), (r * .72, z + .004), (r, z + .02)], mat(c, .3), 36); N_.dreh(x, y, [(r, z + .02), (r * 1.01, z + .023), (r * .93, z + .0195)], mat(rand, .35), 36)
    N_.dreh(x, y, [(r * .93, z + .0195), (r * .68, z + .0085)], mat(c, .3), 36); N_.dreh(x, y, [(r * .68, z + .0085), (r * .6, z + .0065), (.001, z + .0065)], mat(dunkler(c, 1.08), .25), 36)


def tisch(x, y, fest):
    with grp('tisch'):
        z, m = ZB, A.holz('#b9793f', achse='y', rough=.5, alt=.4)
        A.kisten([(x + (i - 1.5) * .2, y, z + .71, .196, 2.2, .035) for i in range(4)], m, .006)
        A.kisten([(x + s * .33, y + t * .98, z, .07, .07, .71) for s in (-1, 1) for t in (-1, 1)], A.holz('#a5662f', achse='z', rough=.5), .008)
        A.kisten([(x + s * .34, y, z + .61, .03, 1.9, .1) for s in (-1, 1)], m, .004)
        if not fest:
            return
        T = z + .75; tuch(x, y, T, .82, 2.22, .69, mat('#fff7e6', .92, noise=.04, noise_scale=3))
        q = random.Random(7); T += .008
        for j in range(4):
            for s in (-1, 1):
                a, b = x + s * .24, y - .81 + j * .54; c = ('#d9483f', '#3f9f98', '#f2b63c', '#7fb0c9')[(j + (s > 0) * 2) % 4]
                N_ = g8.Netz(True); teller(N_, a, b, T, .118, ('#a9cfca', '#f0c9a0', '#b9cfe2', '#e8b9ae')[(j + (s > 0) * 2) % 4], c)
                N_.dreh(a - s * .02 + q.uniform(-.02, .02), b + .19, [(.027, T), (.036, T + .085), (.034, T + .085), (.026, T + .01), (.001, T + .009)], mat(c, .6), 20); N_.fertig()
                box(a, b - .155, T, .09, .09, .006, mat(c, .9), .002, q.uniform(20, 60))
        N_ = g8.Netz(True); teller(N_, x - .01, y - .56, T, .15, '#8fbfb8', '#3f8f88')      # Kekse, Saftkaraffe, Salzstangen; keine Torte (kommt erst oben, Kapitel 12)
        N_.dreh(x + .02, y - .02, [(.05, T), (.066, T + .01), (.072, T + .06), (.066, T + .13)], mat('#f28a1e', .15), 32); N_.dreh(x + .02, y - .02, [(.066, T + .13), (.05, T + .175), (.038, T + .2), (.044, T + .235), (.04, T + .235), (.034, T + .2), (.03, T + .17), (.001, T + .165)], mat('#dcebea', .1), 32)
        N_.dreh(x - .02, y + .27, [(.045, T), (.055, T + .01), (.062, T + .1), (.058, T + .1), (.05, T + .03), (.001, T + .03)], mat('#d9604a', .35), 28); N_.fertig()
        tube(weich([(x + .058, y - .02, T + .2), (x + .115, y - .02, T + .19), (x + .12, y - .02, T + .11), (x + .088, y - .02, T + .06)], 8), .007, mat('#cfe2e0', .15))
        q2 = random.Random(3)
        for i in range(17):
            a, l, h = i * 2.4, .0065 * i, T + .011 + (.014 if i < 7 else 0); k = (x - .01 + math.cos(a) * l, y - .56 + math.sin(a) * l)
            o = cyl(*k, h, .029 * q2.uniform(.92, 1.08), .012, mat(('#d99a4e', '#c9823c', '#e2ae68')[i % 3], .85, noise=.2, noise_scale=30, bump=.4), bevel=.004, seg=20); o.rotation_euler = (q2.uniform(-.16, .16), q2.uniform(-.16, .16), 0)
            for t in range(3):
                ball(k[0] + q2.uniform(-.016, .016), k[1] + q2.uniform(-.016, .016), h + .013, .0045, mat('#5a3420', .5), sub=1)
        A.rohre([[(x - .02 + math.cos(i * 2.4) * .006 * (i % 7), y + .27 + math.sin(i * 2.4) * .006 * (i % 7), T + .035), (x - .02 + math.cos(i * 2.4) * .0115 * (i % 7), y + .27 + math.sin(i * 2.4) * .0115 * (i % 7), T + .17 + .02 * math.sin(i * 5))] for i in range(26)], .0042, mat('#b06a2c', .6, noise=.3, noise_scale=60), 2)
        N_ = g8.Netz(True); N_.dreh(x, y + .56, [(.06, T), (.12, T + .06), (.135, T + .1), (.128, T + .1), (.001, T + .05)], mat('#5fa8a0', .3), 28); N_.fertig()
        for i in range(9):
            ball(x + math.cos(i * 2.4) * .055, y + .56 + math.sin(i * 2.4) * .055, T + .1 + .02 * (i % 3), .036, mat(('#e2453a', '#f2a23c', '#8ab04a')[i % 3], .4), sub=3)


TISCH = (-1.25, 4.6)
TRUHE, PLATTE, ARM = (-1.75, 7.12, ZB), (-1.88, 7.08, ZB + .802), (-1.56, 7.2, ZB + .835)


def truhe():
    """Omas Musiktruhe an der Rueckwand, Schauseite -y: Mitte TRUHE, 1.0 x .5, .75 hoch. PLATTE = Mitte Oberseite Schallplatte (Radius .15, Rille innen .055), ARM = Achse des Tonarms (malt JS)."""
    x, y, z = TRUHE; T = z + .75
    h, h2, me = mat('#a5602c', .35, wood=True), mat('#7d4522', .4, wood=True), mat(MESSING, .4, .8)
    with grp('truhe'):
        box(x, y, z + .1, 1.0, .5, .62, h, .025)
        for s in (-1, 1):
            for t in (-1, 1):
                cyl(x + s * .43, y + t * .19, z, .016, .11, h2, r2=.026, seg=16)
        box(x, y - .255, z + .16, .92, .02, .44, h2, .01)
        box(x, y - .267, z + .18, .56, .012, .4, mat('#d9b27a', .95, noise=.25, noise_scale=60, bump=.4), .01)       # Lautsprecherstoff
        A.kisten([(x - .24 + i * .06, y - .277, z + .18, .012, .012, .4) for i in range(9)], A.holz('#8a4f26', achse='z', rough=.4), .003)
        for s in (-1, 1):
            for i, zz in enumerate((.3, .46)):
                cyl(x + s * .37, y - .28, z + zz - .015, .035 - .008 * i, .03, me, rot=(90, 0, 0), seg=28)
        box(x, y, z + .72, 1.04, .54, .03, h, .012)
        px, py, pz = PLATTE
        box(px + .1, py + .02, T, .68, .4, .03, h2, .01); cyl(px, py, T + .028, .155, .012, mat('#8f8a92', .4, .6), seg=60)
        cyl(px, py, T + .04, .1, pz - T - .042, h2, seg=40)
        N_ = g8.Netz(True); N_.dreh(px, py, [(.146, pz - .004), (.15, pz - .002), (.146, pz - .001), (.052, pz - .0008), (.001, pz - .0008)], mat('#1f1b26', .22), 96); N_.fertig()
        for r in (.07, .088, .104, .119, .132, .142):
            A.ring(px, py, pz - .0008, r, .0009, mat('#4a4456', .25), 'z', 72)
        cyl(px, py, pz - .001, .05, .0016, mat('#d9483f', .6), seg=48); cyl(px, py, pz - .001, .036, .0021, mat('#f2c14e', .6), seg=40); cyl(px, py, pz, .0035, .014, me, seg=12)
        ax, ay, az = ARM
        cyl(ax, ay, T + .028, .032, az - T - .035, me, seg=28); cyl(ax, ay, az - .012, .02, .008, h2, seg=24)       # Sockel des Tonarms
        tube(weich([(-1.34, 7.27, T), (-1.34, 7.28, T + .2), (-1.36, 7.27, T + .42), (-1.40, 7.2, T + .58), (-1.44, 7.1, T + .615)], 8), .022, me)       # Hals des Trichters
        c0, d = Vector((-1.44, 7.1, T + .615)), Vector((-.22, -1, .02)).normalized(); u = d.cross(Vector((0, 0, 1))).normalized(); v = u.cross(d); V = []; n = 60
        PR = [(0, .024), (.06, .034), (.13, .055), (.2, .09), (.26, .14), (.3, .2), (.325, .27), (.33, .29), (.322, .285), (.29, .19), (.25, .125), (.18, .07), (.08, .03), (.05, .001)]
        for q, r in PR:
            for i in range(n):
                a = i / n * 6.2832; w = r * (1 + .055 * abs(math.sin(a * 5)) * min(1, q / .25)); V.append(tuple(c0 + d * q + (u * math.cos(a) + v * math.sin(a)) * w))
        F_ = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(PR) - 1) for i in range(n)]
        A.netz(V, F_, [mat('#d9483f', .35, .1), mat('#e8b45a', .4, .5)], True, idx=[1 if f // n in (0, 6, 7) else 0 for f in range(len(F_))], name='trichter')

        def huelle_():                                                 # Plattenhuelle lehnt neben der Truhe an der Wand
            box(0, 0, 0, .31, .012, .31, mat('#3f8f98', .7), .002); cyl(0, -.0085, .168, .11, .004, mat('#f2c14e', .7), rot=(90, 0, 0), seg=40)
            text('22', 0, -.012, .17, .13, '#b8323c', extrude=.001); text('@alis.clips_22', 0, -.009, .035, .036, '#fff4da', extrude=.0006)
        bau(huelle_, x + .74, y + .2, z, 8, kipp=(-14, 0))


def lampion(x, y, z, r, c, an, faden=.05):
    """Papierlampion mit Rippen, Mitte (x, y, z)."""
    m = bpy.data.materials.new('lampion'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = rgb(c); b.inputs['Roughness'].default_value = .85; b.inputs['Emission Strength'].default_value = an
    tc, sp, ra = [nt.nodes.new('ShaderNode' + q) for q in ('TexCoord', 'SeparateXYZ', 'ValToRGB')]
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], ra.inputs[0])
    e = ra.color_ramp.elements; e[0].position, e[0].color = 0, rgb(dunkler(c, .72)); e[1].position, e[1].color = 1, rgb(dunkler(c, .6)); q = e.new(.45); q.color = rgb(g8.misch(c, '#ffe9b0', .42))
    nt.links.new(ra.outputs[0], b.inputs['Emission Color'])
    P = [(r * math.cos(a) * (1 - .05 * abs(math.cos(j / 4 * math.pi))), r * .88 * math.sin(a)) for j in range(37) for a in [-1.25 + 2.5 * j / 36]]
    N_ = g8.Netz(True); N_.dreh(0, 0, P, m, 30); o = N_.fertig(); o.location = (x, y, z); o.rotation_euler = (R.uniform(-.06, .06), R.uniform(-.06, .06), 0)
    g_ = mat('#e8b45a', .4, .5); zz = r * .88 * math.sin(1.25)
    for q in (o, cyl(x, y, z + zz - .004, r * .33, .014, g_, seg=20), cyl(x, y, z - zz - .01, r * .33, .014, g_, seg=20), tube([(x, y, z - zz), (x, y, z - zz - r * .5)], .004, mat(c, .8)), tube([(x, y, z + zz), (x, y, z + r + faden)], .002, '#7a5a40')):
        q.visible_shadow = False
    LAMPIONS.append((round(x, 3), round(y, 3), round(z, 3), r))
    point(x, y, z, an * 340 * r * r, g8.misch(c, '#ffdca4', .78), r * .8)


LAMPIONS = []


def girlanden():
    with grp('lampions'):
        q = 0
        for a, b, n in (((-2.75, 2.75, -.25), (2.75, 4.35, -.25), 5), ((-2.75, 4.6, -.25), (2.75, 5.5, -.25), 5), ((-2.75, 6.5, -.25), (2.75, 6.5, -.25), 5), ((-1.25, 3.4, -.25), (-1.25, 5.9, -.25), 3)):
            tube(A.leine(a, b, .07, 20), .0045, '#6a4a3a')
            for i in range(n):
                t = (i + .5) / n; r = (.105, .125, .095, .115)[q % 4]
                with grp('lampion%d' % q):
                    lampion(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] - .28 * t * (1 - t) - r - .05, r, ('#e2432f', '#ffc23a', '#2fb0aa')[q % 3], (1.25, .95, 1.1, .8, 1.35)[q % 5])
                q += 1
        C = ('#d9483f', '#f2c14e', '#3f9f98', '#fff0d4', '#e8843a')
        random.seed(5)
        for a, b in (((-2.72, 7.36, -.3), (-.72, 7.38, -.28)), ((-2.74, 1.9, -.28), (-2.74, 6.9, -.28)), ((2.70, 7.3, -.36), (2.70, 5.9, -.32)), ((.72, 1.26, -.3), (2.7, 1.26, -.3))):
            A.wimpel(a, b, C, .08, .2, .17)
        V = [(.78 + 1.5 * i / 30, 7.4 - .012 * math.sin(i * .9), -.62 - .3 * j - .035 * math.sin(i / 30 * 3.1416)) for j in (0, 1) for i in range(31)]      # Stoffbanner neben der Kammertuer
        A.netz(V, [(i, i + 31, i + 32, i + 1) for i in range(30)], mat('#fff4dc', .95, noise=.05), True, name='banner'); text('@alis.clips_22', 1.53, 7.375, -.805, .2, '#d9483f', extrude=.002)
        for a, b in ((.7, .78), (2.36, 2.28)):
            tube([(a, 7.42, -.55), (b, 7.4, -.62)], .004, '#6a4a3a')


def waescheleine():
    with grp('leine'):
        a, b = (.7, 2.4, -.42), (2.76, 4.5, -.42); tube(A.leine(a, b, .1, 24), .004, '#f3e6cc'); d = Vector((b[0] - a[0], b[1] - a[1], 0)).normalized(); no = Vector((-d.y, d.x, 0)); n = 14
        for t, w, h, c, c2 in ((.2, .34, .5, '#7fb0c9', '#f7ead0'), (.42, .42, .44, '#fff4dc', '#d9604a'), (.63, .3, .55, '#e8a23c', '#fff4dc'), (.82, .36, .4, '#c9604a', '#f7d8a0')):
            c_ = Vector(tuple(p + (q - p) * t for p, q in zip(a, b))); zl = c_.z - .4 * t * (1 - t); V = []
            for j in range(9):
                for i in range(n + 1):
                    u = i / n - .5; p = c_ + d * u * w * (1 - .06 * j / 8) + no * (.022 * j / 8 * math.sin(u * 15 + t * 9) + .01); V.append((p.x, p.y, zl - j / 8 * h * (1 - .05 * math.cos(u * 6))))
            A.netz(V, [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(8) for i in range(n)], [mat(c, .95, noise=.06), mat(c2, .95)], True, idx=[1 if j in (5, 7) else 0 for j in range(8) for i in range(n)], name='waesche')
            for s in (-1, 1):
                p = c_ + d * s * w * .42; box(p.x, p.y, zl - .03, .012, .02, .06, mat('#d9a866', .7), .003, 40)


# ---------- Geruempel ----------
def schlitten():
    """Alter Rodel, steht hochkant, Schauseite -y, 1.1 hoch."""
    m, k = mat('#b5773f', .6, wood=True), mat('#c98746', .5, wood=True)
    for s in (-1, 1):
        tube(weich([(s * .16, -.2, .016), (s * .16, -.24, .25), (s * .16, -.24, .8), (s * .16, -.18, 1.0), (s * .16, -.06, 1.12), (s * .15, .02, 1.06)], 8), .016, k)
        for z in (.2, .5, .8):
            tube([(s * .16, -.23, z), (s * .13, -.03, z)], .012, k)
    A.kisten([((i - 1.5) * .085, -.02, .06, .07, .018, .92) for i in range(4)], A.holz('#c08347', achse='z', rough=.6), .004)
    for z in (.2, .5, .8):
        box(0, -.04, z, .34, .02, .035, m, .004)
    tube(weich([(-.15, -.05, 1.05), (-.05, -.2, .8), (.08, -.22, .62), (.15, -.05, 1.05)], 8), .006, '#e9d9b0')


def stehlampe():
    me = mat(MESSING, .4, .7); cyl(0, 0, 0, .15, .03, me, bevel=.008); cyl(0, 0, .03, .013, 1.32, me, seg=14)
    cyl(0, 0, 1.28, .2, .26, mat('#e8a65a', .9, noise=.1, bump=.2), r2=.12, seg=36); A.ring(0, 0, 1.285, .2, .008, '#a5502f', 'z', 36)
    A.rohre([[(math.cos(i / 24 * 6.283) * .2, math.sin(i / 24 * 6.283) * .2, 1.285), (math.cos(i / 24 * 6.283) * .203, math.sin(i / 24 * 6.283) * .203, 1.24)] for i in range(24)], .004, '#c9683a')


def schlauchboot():
    """Zusammengerollt: dicke Rolle in Orange und Beige wie im Flur (e16_haus), laengs x, 1.05 lang, mit Seil."""
    V, n = [], 150
    for i in range(25):
        x = -.52 + 1.04 * i / 24
        for j in range(n):
            a = j / n * 6.283 * 3.2; r = .235 - .062 * a / 6.283 + .012 * mn.noise(Vector((x * 5, a * 2, 2))); e = 1 - .1 * abs(x / .52) ** 6
            V.append((x + .02 * math.sin(a * 2 + 1), math.cos(a) * r * e, .245 + math.sin(a) * r * e * .94))
    o = A.netz(V, [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(24) for j in range(n - 1)], [mat('#f2903c', .4, noise=.08), mat('#e0dccb', .4, noise=.08)], True, idx=[1 if i in (3, 4, 5, 18, 19, 20) else 0 for i in range(24) for j in range(n - 1)], name='schlauchboot')
    q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .035
    for x in (-.2, .22):
        A.ring(x, 0, .245, .245, .011, '#f7ead0', 'x', 40)


def skischuhe():
    r, d = mat('#2f7fd0', .35, noise=.05), mat('#33384c', .5)
    for s in (-1, 1):
        def f():
            box(0, 0, 0, .11, .31, .035, d, .012); ball(0, -.07, .075, .075, r, scale=(.78, 1.2, .78), sub=3); box(0, .05, .03, .11, .17, .1, r, .035)
            o = cyl(0, .055, .11, .062, .2, r, r2=.07, seg=24, bevel=.01); o.rotation_euler = (math.radians(9), 0, 0); cyl(0, .036, .295, .058, .03, d, seg=24)
            for z, y in ((.1, -.03), (.16, -.02), (.23, -.03)):
                box(.0, y, z, .135, .1, .016, mat('#f3e6cc', .4), .005); box(.066, y - .02, z - .006, .014, .05, .028, mat('#b9c0cf', .4, .6), .004)
        bau(f, s * .085, .02 * s, 0, s * 9)


def ski():
    for s, k in ((-1, 0), (1, 1)):
        K = weich([(s * .06, -.4, 0), (s * .06, -.22, .9), (s * .055, -.08, 1.55), (s * .055, -.1, 1.7)], 8)
        A.netz([(p[0] + e * .04, p[1] + d, p[2]) for p in K for e, d in ((-1, 0), (1, 0), (1, .012), (-1, .012))], [(i * 4 + a, i * 4 + (a + 1) % 4, i * 4 + 4 + (a + 1) % 4, i * 4 + 4 + a) for i in range(len(K) - 1) for a in range(4)], mat(('#3f8f98', '#e8a23c')[k], .4))


def koffer(c, b=.62):
    box(0, 0, 0, b, .4, .19, mat(c, .6, noise=.12, bump=.1), .03); m = mat('#e0b878', .6)
    for s in (-1, 1):
        box(s * b * .3, 0, -.001, .05, .408, .196, m, .004)
    box(0, -.21, .08, .14, .03, .02, '#5a3a28', .008)


def geruempel(halb):
    """g1 verschwindet zuerst (in h weg), g2 bleibt bis zuletzt. Ohne Skischuhe: die malt Kapitel 03 selbst (-.92, 2.78), danach stehen sie oben im Flur."""
    def K(x, y, w, d, h, rot=0, z=ZB, **k):
        bau(lambda: karton(w, d, h, **k), x, y, z, rot)
    q = random.Random(21)
    if not halb:
        with grp('g1'):
            K(-1.05, 6.95, .55, .45, .42, 8, zeichen=0); K(-1.08, 6.98, .45, .4, .34, -12, ZB + .42, c='#d2a068', zeichen=1); K(-1.75, 7.05, .6, .5, .5, 3)
            bau(schlitten, .98, 7.33, ZB, -4, kipp=(-5, 0)); bau(schlauchboot, -1.15, 5.75, ZB, 24); bau(stehlampe, 1.55, 6.55, ZB)
            K(1.6, 4.35, .5, .42, .4, 14, offen=True, c='#c08a52'); K(2.3, 4.45, .55, .5, .5, -6); K(2.28, 4.45, .46, .4, .34, 9, ZB + .5, c='#d2a068', zeichen=2)
            bau(ski, -1.9, 1.2, ZB, 180)
            K(-2.3, 4.2, .4, .36, .3, 5, ZB + .752, c='#d2a068'); K(-1.55, 3.72, .45, .4, .36, -22, zeichen=1)
            bau(lambda: koffer('#4f7f8f'), 1.25, 5.95, ZB, 200); bau(lambda: koffer('#a8502f', .5), 1.28, 5.96, ZB + .2, 185)
    with grp('g2'):
        K(2.3, 6.95, .6, .55, .52, -4, zeichen=0); K(2.28, 6.92, .5, .42, .36, 10, ZB + .52, c='#d2a068'); K(1.68, 7.08, .5, .42, .4, 7, c='#c08a52', zeichen=1)
        bau(lambda: fahrrad(), 2.45, 5.4, ZB, 88, kipp=(4, 0))
        A.kiste_holz(-2.35, 6.3, ZB, .6, .45, .36, 6, zu=False); A.kiste_holz(-2.33, 6.28, ZB + .37, .5, .4, .3, -9)
        A.fass(-2.45, 1.62, ZB, '#4f8f8a', .24, .72, rost=.5); cyl(-2.45, 1.62, ZB + .73, .15, .2, mat('#c9a05a', .9, noise=.2), r2=.2, seg=24)
        for i, c in enumerate(('#d9483f', '#f2c14e', '#6fae86')):       # Farbdosen und Buecher auf dem Tisch
            cyl(-2.42 + .13 * i, 5.5 + .1 * (i % 2), ZB + .746, .055, .12, mat('#b9c0cf', .4, .5), seg=24); cyl(-2.42 + .13 * i, 5.5 + .1 * (i % 2), ZB + .866, .05, .006, mat(c, .4), seg=24)
        for i in range(5):
            box(-2.33 + q.uniform(-.03, .03), 4.72 + q.uniform(-.03, .03), ZB + .745 + i * .037, .2, .27, .036, mat(('#8a3f3a', '#3f6f8f', '#c99a4a', '#5f7f5a', '#a8623a')[i], .7), .005, q.uniform(-20, 20))


BIRNE = (.0, 4.95, -.42)


def fensterlicht(w):
    """Kuehler Regentag faellt schraeg durchs Kellerfenster: Lichtfeld auf dem Boden um (.5, 5.0)."""
    spot(5.75, 5.42, 1.28, (2.8, 5.2, -.62), w, '#b9d4ff', 24, .3, .07)
    flaechenlicht(2.74, 5.2, -.62, .8, .4, w * .0035, '#bcd4ff', (.4, 5.0, ZB))


# ---------- Aufbau ----------
treppe(); huelle(); kammer(); technik(); flurstueck()
with grp('regal'):
    bau(regal, XL + .005, 2.8, ZB, 90)
with grp('wasch'):
    bau(waschmaschine, 2.3, 3.2, ZB, -90)
    schlauch([(2.58, 3.32, ZB + .62), (2.68, 3.62, ZB + .5), (2.45, 3.86, ZB + .06), (1.98, 3.92, ZB + .035), (1.66, 3.72, ZB + .035), (1.74, 3.5, ZB + .12), (1.95, 3.55, ZB + .19), (2.05, 3.74, ZB + .13), (2.3, 4.02, ZB + .04), (2.66, 4.0, ZB + .05), (2.72, 3.96, ZB + .4), (2.74, 3.94, ZB + .9)], .026)
    box(2.3, 3.2, ZB + .88, .3, .2, .13, mat('#4f8fae', .5), .02, 12); cyl(2.42, 3.42, ZB + .88, .035, .16, mat('#f2c14e', .5), seg=20)
waescheleine()
kammertuer(66 if FEST else 0)
with grp('stuhl'):
    bau(stuhl, .95, 5.0, ZB, 0)
if FEST:
    tisch(*TISCH, True); truhe(); girlanden()
else:
    tisch(-2.33, 4.75, False); geruempel(VIEW == 'h')
    x, y, z = BIRNE
    with grp('birne'):
        tube([(x, y, DE), (x + .01, y, z + .1)], .005, '#3a3038'); cyl(x, y, z + .045, .018, .06, '#4a3a34', seg=16)
        o = ball(x, y, z, .036, mat('#ffe2a0', .3, emit=9), scale=(1, 1, 1.2), sub=3); o.visible_shadow = False

G['r'] = gruppen('wr', 'wasch', 'leine'); G['l'] = gruppen('wl', 'regal')      # Sammelgruppen: rechte Wand, linke Wand; 'decke' und 'kammer' gibt es schon

with grp('oberbau'):                                                   # nur im aufgeschnittenen Bild da: Waende des Treppenraums oberhalb der Kellerdecke
    B(.69, .75, .0, YK, -.02, 3.4, WANDO); B(-3.4, -.66, .05, .1045, -.145, 3.4, WANDO); B(-3.4, .75, -.06, YK, 3.4, 3.5, WANDO)
for o in gruppen('oberbau', 'elf_stirn'):
    o.hide_render = True

# ---------- Licht ----------
bl._world('#ffe9c8', '#ffe9c8', .12)
if FEST:
    bl.area(-.2, 4.7, -.34, 3.4, 30, '#ffe4c0'); bl.area(-1.1, 2.0, -.3, 1.0, 9, '#ffe4c0'); fensterlicht(5200)
    spot(*TISCH, -.22, (*TISCH, ZB), 34, '#ffd08a', 80, .8, .1)
else:
    point(*BIRNE, 90, '#ffc27a', .045); bl.area(0, 4.8, -.32, 3.6, 34, '#ffd9a4'); bl.area(-1.4, 2.4, -.3, 1.0, 7, '#ffd9a4'); fensterlicht(3400)
point(.2, .5, 1.45, 9, '#ffdca8', .2); point(-.3, 1.75, .1, 5, '#ffd8a4', .2)      # Schein der Flurlampe auf den oberen Stufen
point(-2.2, .9, 1.6, 14, '#ffe2b8', .4)                                # nur ueber der Kellerdecke: Schnittkanten im aufgeschnittenen Bild ('seite')
bl.area(.2, 8.6, -.42, .8, 7, '#7fa4ff'); point(.55, 8.9, -1.4, 4, '#8fb0ff', .3)
for o in bpy.data.objects:
    if o.type == 'LIGHT':
        o.visible_camera = o.visible_glossy = False
        o.visible_glossy = o.data.type == 'SPOT' and o.location.x > 5
ANK = {'tuer': (0, 0, 0), 'fuss': (0, 2.75, ZB), 'mitte': (0, 4.9, ZB), 'kante': (0, 7.35, ZB), 'elf': (0, 7.75, ZK), 'stuhl': (.95, 5.0, ZB), 'lehne': (.95, 5.235, ZB + .92), 'tisch': (*TISCH, ZB), 'platte': PLATTE, 'arm': ARM, 'regal': (-2.2, 2.8, ZB), 'wasch': (1.75, 3.2, ZB), 'schild': (.545, 1.2, -.42), 'boot': (-1.15, 5.75, ZB), 'birne': BIRNE,
       **{'s%d' % k: (0, KT * (k - .5), -KH * k) for k in range(1, 10)}, **{'fliese%d' % i: (0, YF + i, ZB) for i in range(6)}, **{'nagel%d' % i: (WX, *n) for i, n in enumerate(NAEGEL)}}
if FEST:
    print('LAMPIONS', LAMPIONS, flush=True)
camera((.1, 4.6, -1.2), (0, .6, -.5), 24)
render('e16_keller', VIEW, ANK, exposure=.1)
