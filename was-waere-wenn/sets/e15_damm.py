"""Folge 15, Teil E: Damm mit Klappenhaus, Klappe vier, Kanal, Stadt und grosser Wiese. Masse in sets/E15_E.md.
Ansichten: d Donnerstag Sturm · n die Nacht damals · k nach "Klack", Abendsonne (Tor offen) · ko Sturmlicht wie d, Tor offen · m naechster Montag, klarer Morgen · s wie d, aber bei y -11.6 glatt durchgeschnitten (Schnittbild).
KEINE Wasserflaeche in Blender: Fluss, Kanal, Wiese, Flut malt die Engine. E15_TOR=weg laesst das Torblatt weg (die Engine bewegt es)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_ahilfe import *

reset(15)
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'd'
SCHNITT = VIEW == 's'
STURM = VIEW in ('d', 'ko', 's'); NACHT = VIEW == 'n'; NASS = VIEW != 'm'; OFFEN = VIEW in ('k', 'ko')
YS = -11.6                                                              # Schnittebene in s
ST, FL, STRICH = -3.4, -1.15, -.70                                      # Strasse, Hausboden, blauer Strich
RN = random.Random(15); ANK = {}


# ---------- Gelaende ----------
def kanal(x, y):
    """Abstand zur Mittellinie des Kanals (gerade x -5, Viertelkreis um (-13, 46) R 8, dann gerade bei y 54 bis x -24)."""
    d = np.where((y > 4.8) & (y <= 46), np.abs(x + 5), 99.)
    r = np.abs(np.hypot(x + 13, y - 46) - 8); d = np.where((y > 46) & (x > -13), r, d)
    return np.where((x <= -13) & (x > -24) & (y > 46), np.abs(y - 54), d)


def damm(x):
    return -3.4 * np.clip((-x - 1) / 6.5, 0, 1) ** 1.06


def wegz(y):
    return np.interp(y, [-9.2, -2], [ST, FL])


def H(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); n = fbm(x * .35, y * .35, 3, 4)
    z = damm(x) + .05 * n * sm(-1, -2, x) + .12 * fbm(x * .06, y * .06, 9, 2) * sm(-9, -14, x) * (1 - sm(-52, -46, x) * sm(-36, -32, y) * (1 - sm(46, 50, y)))
    f = -5. + .18 * n
    mauer = (y > -12) & (y < 12)
    z = np.where(x > 1, np.where(mauer, np.where(x > 1.12, f, 0), -5 * np.clip((x - 1) / 5.2, 0, 1) + .16 * zellen(x, y, .55, 4) * sm(1, 1.8, x) + .05 * n), z)
    z = np.maximum(z, np.where(x > 1, f, -99))
    d = np.hypot(x + 30, y - 10)
    ufer = np.interp(x, [24, 29, 33, 60, 150, 400], [-5., -.6, 1.1, 3.4, 12, 30]) + (.35 * n + 1.6 * rau(x / 23, y / 27, 6)) * sm(29, 45, x)
    z = np.where(x > 23, np.maximum(ufer, f), z)
    z = z + (sm(75, 330, d) * (26 + 16 * rau(x / 90, y / 90, 8))) * (x < 1) * sm(-3, -75, x)      # Huegel am Horizont
    # Wiese mit flachem Ringdeich
    ex, ey = (x + 45) / 32., (y - 86) / 32.; r = (np.abs(ex) ** 3.2 + np.abs(ey) ** 3.2) ** (1 / 3.2)
    w = np.where(r < 1.18, -3.2 + .07 * n + .16 * fbm(x * .11, y * .11, 12, 2) + 1.0 * np.exp(-((r - 1.03) / .055) ** 2), 9)
    z = np.where((r < 1.18) & (x < -8.5), np.maximum(np.where(r < 1.03, w, z), np.where(r < 1.18, np.minimum(w, -2.1), -99)), z)
    k = kanal(x, y); z = np.where(k < 2.05, -3.0 + .06 * n, z)
    muend = (x < -22) & (x > -29) & (np.abs(y - 55) < 3.2); z = np.where(muend, -3.12 + .05 * n, z)
    # Treppe, Absatz, Haus, Tor
    tr = (x > -3.35) & (x < -.78) & (y < 0) & (y > -9.4); z = np.where(tr, np.where(y > -2, FL, wegz(y)) - .22, z)
    z = np.where((x < -.78) & (x > -8) & (y > -11.25) & (y <= -9.38), ST - .03, z)       # Zugang von der Strasse zur Treppe
    li = np.clip((x + 7.5) / 4.15, 0, 1); z = np.where((x <= -3.35) & (y > -9.4) & (y < -2), np.minimum(z, ST + (wegz(y) - .1 - ST) * li), z)
    z = np.where((x > -3.42) & (x < .62) & (y > -.05) & (y < 4.05), FL - .25, z)
    z = np.where((x >= .60) & (x < 1.13) & (y > -.05) & (y < 4.05), f, z)
    z = np.where((x > -3.1) & (x < 1.13) & (y > 4.82) & (y < 8.18), -3.02, z)
    return z


def achse(*t):
    """[(bis, schritt)] ab Start"""
    p, L = t[0], []
    for bis, s in t[1:]:
        n = max(1, round((bis - p) / s)); L.append(np.linspace(p, bis, n, endpoint=False)); p = bis
    return np.concatenate(L + [[p]])


X = achse(-420, (-120, 15), (-80, 2.5), (-50, .9), (-9, .6), (-8, .25), (-3.6, .16), (-3.0, .06), (-1.1, .16), (-.7, .05), (.4, .16), (1.2, .04), (6.5, .22), (27, .9), (36, .5), (70, 2.), (400, 20))
Y = achse(-300, (-70, 14), (-33, 1.6), (-13, .6), (-11.4, .3), (-11.1, .05), (-9.6, .3), (-9.1, .05), (-2.3, .22), (-1.8, .06), (-.2, .3), (.2, .06), (3.8, .3), (4.2, .06), (4.8, .2), (5.2, .05), (7.8, .3), (8.2, .05), (13, .3), (45, .7), (60, .4), (120, .9), (150, 3), (420, 18))
if SCHNITT:
    Y = np.concatenate([[YS], Y[Y > YS + .02]])
GX, GY = np.meshgrid(X, Y); GZ = H(GX, GY)


def bodenfarbe(x, y, z):
    n, n2 = fbm(x * .5, y * .5, 40, 4), fbm(x * 2.6, y * 2.6, 44, 3); fr = VIEW == 'm'
    g = misch(hexf('#7f9a46' if not fr else '#7fae44'), hexf('#58783a' if not fr else '#5a9238'), sm(-.4, .4, n)); g = misch(g, hexf('#a79a55'), sm(.25, .8, n2) * .45)
    c = g; erde = misch(hexf('#7a6248'), hexf('#94795a'), sm(-.4, .4, n2))
    c = misch(c, erde, sm(.45, .75, n + .4 * n2) * .7 * (x < -1))
    c = misch(c, misch(hexf('#8d857a'), hexf('#aaa092'), sm(-.4, .5, n2)), sm(.55, .75, np.where(np.abs(x) < .8, 1, 0) * (.75 + .35 * n)))   # Trampelpfad auf der Krone
    fels = misch(hexf('#6f6a66'), hexf('#a29a8e'), sm(-.5, .5, zellen(x, y, .55, 4)))
    c = misch(c, fels, ((x > 1.0) & (z < .4)).astype(float)); c = misch(c, hexf('#4b4a3c'), sm(-1.5, -4.2, z) * (x > .9) * .75)
    c = misch(c, misch(hexf('#7d766c'), hexf('#938a7d'), sm(-.3, .3, n2)), ((x < -8.2) & (x > -49) & (y > -33) & (y < 47)).astype(float) * (.55 + .4 * sm(-.3, .3, n)))    # Hoefe, Schotter
    c = misch(c, hexf('#5c5648'), ((z < -2.7) & ((kanal(x, y) < 2.2) | ((x > -3.3) & (x < 1.2) & (y > 4.7) & (y < 8.3)))).astype(float)); c = misch(c, hexf('#857c6e'), ((z < -3.3) & (x < -.7) & (y > -11.3) & (y < -9)).astype(float) * .8); return np.clip(c, 0, 1)


nx, ny = len(X), len(Y); i = np.arange(nx - 1); F = np.concatenate([np.stack([j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i], 1) for j in range(ny - 1)])
bo = roh(np.stack([GX.ravel(), GY.ravel(), GZ.ravel()], 1), F, punktfarbe(.62 if NASS else .92, .22, 3.5, bump=.8, bscale=9., spec=.45), 4, 'boden', True)
farbe(bo, bodenfarbe(GX.ravel(), GY.ravel(), GZ.ravel()))
H1 = lambda x, y: float(H(np.array([x]), np.array([y]))[0])


# ---------- Stoffe ----------


def mauerwerk(c1, c2, fuge, b=.25, h=.075, rough=.85, bump=.6, fugen=.012, schmutz=.4, laenge=None):
    """Ziegel oder Quader in echter Groesse, auf x- und y-Waenden gleich (Koordinate x+y, z)."""
    k = Knoten('mauer'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0]); v = k.n('CombineXYZ'); k.l(k.r('ADD', p.outputs[0], p.outputs[1]), v.inputs[0]); k.l(p.outputs[2], v.inputs[1])
    t = k.n('TexBrick'); k.l(v.outputs[0], t.inputs['Vector'])
    for a, w in (('Color1', rgb(c1)), ('Color2', rgb(c2)), ('Mortar', rgb(fuge)), ('Scale', 1.), ('Mortar Size', fugen), ('Mortar Smooth', .3), ('Bias', -.1), ('Brick Width', b), ('Row Height', h)):
        t.inputs[a].default_value = w
    f = k.rauschen(1.4, 5); c = k.mix(k.r('MULTIPLY', k.rampe(f, (.35, 1.), (.62, 0.)), schmutz), t.outputs['Color'], rgb('#3d352f')); k.l(c, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = rough
    bp = k.n('Bump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; k.l(k.r('SUBTRACT', k.r('MULTIPLY', k.rauschen(18, 3), .5), t.outputs['Fac']), bp.inputs['Height']); k.l(bp.outputs[0], k.b.inputs['Normal']); return k.m


def pflaster(c1, c2, g=.17, rough=.6):
    k = Knoten('pflaster'); t = k.n('TexVoronoi'); t.inputs['Scale'].default_value = 1 / g; t.inputs['Randomness'].default_value = .55; mp = k.n('Mapping'); mp.inputs['Scale'].default_value = (1, 1, 0); k.l(k.n('NewGeometry').outputs['Position'], mp.inputs[0]); k.l(mp.outputs[0], t.inputs['Vector'])
    r = k.n('SeparateColor'); k.l(t.outputs['Color'], r.inputs[0]); c = k.mix(r.outputs[0], rgb(c1), rgb(c2)); d = k.rampe(t.outputs['Distance'], (.38, 0.), (.62, 1.)); c = k.mix(k.r('MULTIPLY', d, .75), c, rgb('#4a4238'))
    c = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(.5, 4), (.4, 1.), (.65, 0.)), .35), c, rgb('#4c453e')); k.l(c, k.b.inputs['Base Color'])
    pf = k.rampe(k.rauschen(.35, 3), (.40, .07 if NASS else rough), (.52, rough)); k.l(pf, k.b.inputs['Roughness'])
    b = k.n('Bump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .02; k.l(k.r('MULTIPLY', d, -1.), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal']); return k.m


def putz(c):
    """Hausputz: Flecken, unten feucht und dunkel, Regenspuren."""
    k = Knoten('putz'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0]); f = k.rauschen(.8, 6, (1, 1, .3)); g = k.rauschen(3., 5)
    a = k.mix(k.rampe(f, (.40, .28), (.60, 0.)), rgb(c), rgb(ton(c, .62))); a = k.mix(k.rampe(g, (.27, .5), (.34, 0.)), a, rgb('#b9a78f'))
    a = k.mix(k.rampe(k.r('ADD', k.r('MULTIPLY', k.r('SUBTRACT', p.outputs[2], ST), .4), k.r('MULTIPLY', f, .4)), (.22, .6), (.52, 0.)), a, rgb('#77684f')); k.l(a, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .88
    b = k.n('Bump'); b.inputs['Strength'].default_value = .4; b.inputs['Distance'].default_value = .02; k.l(k.rauschen(22, 4), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal']); return k.m


def dachmat(c, quer):
    """Dachziegel: Reihen quer zum Gefaelle, Rillen laengs."""
    k = Knoten('dach'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0]); v = k.n('CombineXYZ'); k.l(p.outputs[1 if quer else 0], v.inputs[0]); k.l(p.outputs[2], v.inputs[1]); t = k.n('TexBrick'); k.l(v.outputs[0], t.inputs['Vector'])
    for a, w in (('Color1', rgb(c)), ('Color2', rgb(ton(c, .72))), ('Mortar', rgb(ton(c, .38))), ('Scale', 1.), ('Mortar Size', .016), ('Mortar Smooth', .6), ('Brick Width', .24), ('Row Height', .19)):
        t.inputs[a].default_value = w
    a = k.mix(k.rampe(k.rauschen(1.1, 5), (.34, .55), (.5, 0.)), t.outputs['Color'], rgb('#5d6140')); k.l(a, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .38 if NASS else .75
    b = k.n('Bump'); b.inputs['Strength'].default_value = .8; b.inputs['Distance'].default_value = .04; k.l(k.r('MULTIPLY', t.outputs['Fac'], -1.), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal']); return k.m


def strichmat():
    k = Knoten('strich'); f = k.rauschen(7, 6); g = k.rauschen(26, 3); s = k.rampe(k.r('ADD', k.r('MULTIPLY', f, .7), k.r('MULTIPLY', g, .3)), (.40, 0.), (.45, 1.)); c = k.mix(s, rgb('#cdbfa8'), k.rampe(f, (.4, '#1c55b8'), (.7, '#2f74dd'))); k.l(c, k.b.inputs['Base Color'])
    k.b.inputs['Roughness'].default_value = .6; k.l(c, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = .10 if not NACHT else .02; return k.m


ZIEGEL, STEIN, QUADER = mauerwerk('#a4573f', '#8a4433', '#b9aa95'), mauerwerk('#8f887d', '#777066', '#5b554d', .62, .30, .5 if NASS else .85, .9, .02, .55), mauerwerk('#a39a8b', '#8c8376', '#625b51', .8, .38, .5 if NASS else .85, .9, .022, .45)
STR, EISEN, GUSS, RAHMEN = strichmat(), lack('#4d5a5e', '#8a4526', .62, .5, .3), mat('#2f343c', .45, .5, noise=.2), mat('#efe6d2', .6, noise=.1)
AN, AUS = mat('#ffcf7e', .4, emit=0, color2='#c9742c', noise_scale=1.3), mat('#34435c' if not VIEW in 'km' else '#8fb4cc', .08, emit=.04 if not VIEW in 'km' else .12)

_b = AN.node_tree.nodes['Principled BSDF']; AN.node_tree.links.new(_b.inputs['Base Color'].links[0].from_socket, _b.inputs['Emission Color']); _b.inputs['Emission Strength'].default_value = 1.35 if NACHT else 1.05


# ---------- Dammkrone, Flussmauer, Klappe vier ----------
def lauf(x, y0, y1, z0, z1, d, m, stk=1.4, bev=.03):
    n = max(1, round((y1 - y0) / stk)); kisten([(x, y0 + (i + .5) * (y1 - y0) / n, z0, d, (y1 - y0) / n - .012, z1 - z0 + RN.uniform(-.012, .008)) for i in range(n)], m, bev)


ya = YS if SCHNITT else -12
for a, b in ((ya, -.02), (4.02, 5), (8, 12)):
    box(1.06, (a + b) / 2, -5.4, .24, b - a, 5.32, QUADER, 0); lauf(1.0, a, b, -.10, .035, .42, QUADER, .9)
box(.62, 2, -5.4, .16, 4.1, 5.4 + FL, QUADER, 0)                                             # Hauswand steht bis unten im Fluss
for y in (-.06, 4.06):
    box(.85, y, -5.4, .56, .14, 5.42, QUADER, 0)
for y in (4.8, 8.2):
    box(-1.0, y, -5.2, 4.3, .4, 5.22, STEIN, .03); kisten([(-1.0, y, .02, 4.4, .5, .12)], QUADER, .03); lauf(-3.05, y - .25, y + .25, -3.1, -.4, .3, STEIN, .5)
kisten([(-.02 + s * .21 * 1.0 - .75 + i * 0, 6.5, -.10, .19, 3.05, .10) for i in range(1) for s in range(9)], holz('#7b6a55', achse='y'), .008)                                  # Bohlensteg ueber dem Tor
for y in (4.95, 8.05):                                                                        # Fuehrungsschienen, Galgen
    box(-1.2, y, -3.1, .26, .16, 6.1, EISEN, .01)
box(-1.2, 6.5, 2.92, .34, 3.5, .22, EISEN, .015); box(-1.2, 6.5, 3.14, .5, .5, .34, EISEN, .03); cyl(-1.2, 6.5, 3.4, .16, .12, GUSS)
hub = 2.45 if OFFEN else 0.
if os.environ.get('E15_TOR') != 'weg':
    L = [(-1.2, 6.5, -3.05 + hub, .10, 2.94, 2.85)] + [(-1.28, 6.5, -3.0 + hub + z, .09, 2.94, .12) for z in (0, .68, 1.36, 2.04, 2.70)] + [(-1.27, y, -3.05 + hub, .08, .12, 2.85) for y in (5.12, 6.5, 7.88)]
    kisten(L, EISEN, .008, 'tor')
    kisten([(-1.335, y, -2.94 + hub + z, .03, .04, .04) for z in (0, .68, 1.36, 2.04, 2.70) for y in np.linspace(5.2, 7.8, 14)], GUSS, .012)
tube([(-1.2, 6.5, -.2 + hub), (-1.2, 6.5, 3.2)], .045, GUSS)
box(-1.42, 6.5, 2.16, .05, .95, .72, mat('#23508f', .45, noise=.15, noise_scale=5), .03); box(-1.45, 6.5, 2.2, .02, .87, .64, mat('#f4ead2', .5, noise=.1), .02); box(-1.465, 6.5, 2.23, .02, .81, .58, mat('#23508f', .45, noise=.15, noise_scale=5), .02)
text('4', -1.48, 6.5, 2.52, .52, mat('#fbf4e2', .5), (90, 0, -90)); kisten([(-1.39, 6.5 + s * .4, 2.8, .04, .04, .2) for s in (-1, 1)], GUSS, .005)
rohre([[(x, y0, z), (x, y1, z)] for x, y0, y1 in ((-2.9, 4.65, 8.35), (.75, 8.2, 12)) for z in (.55, 1.0)] + [[(x, y, -.05), (x, y, 1.02)] for x, ys in ((-2.9, (4.7, 5.9, 7.1, 8.3)), (.75, (8.3, 9.5, 10.7, 11.9))) for y in ys], .025, EISEN)

# ---------- Kanal ----------
P = [(-5, y) for y in np.arange(5, 46, 1.)] + [(-13 + 8 * math.cos(a), 46 + 8 * math.sin(a)) for a in np.linspace(0, math.pi / 2, 14)] + [(x, 54) for x in np.arange(-14, -24.5, -1.)]
L, K_ = [], []
for (x0, y0), (x1, y1) in zip(P, P[1:]):
    dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy); w = math.degrees(math.atan2(dy, dx)); mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    for s in (-1, 1):
        if s < 0 and my < 8.5:                                                            # Dammseite: dort sind Torwangen
            continue
        ll = l * ((1.3 if s < 0 else .76) if 46 < my and mx > -13 else 1) + .03; qx, qy = mx - dy / l * s * 2.2, my + dx / l * s * 2.2
        L.append((qx, qy, -4.0, ll, .36, 3.34, w)); K_.append((qx, qy, -.68, ll - .02, .5, .1 + RN.uniform(-.01, .01), w))
kisten(L, STEIN, 0); kisten(K_, QUADER, .02); box(-7.2, 5.0 - .18, -4.0, .5, .5, 3.4, STEIN, .03); box(-5.1, 4.82, -4., 4., .36, 3.34, STEIN, .02); kisten([(-5.1, 4.82, -.68, 4.1, .5, .1)], QUADER, .02)

# ---------- Treppe, Absatz ----------
L = []; n = 15
for i in range(n):
    y, z = -2 - (i + .5) * 7.2 / n, FL - (i + 1) * (FL - ST) / (n + 1)
    if SCHNITT and y < YS + .3:
        continue
    L += [(-2.07 + s * .62, y, z - .45, 1.22, 7.2 / n + .03, .45 + RN.uniform(-.008, .004), 0, 0, RN.uniform(-.3, .3)) for s in (-1, 1)]
kisten(L, QUADER, .022)
L, y = [], -2.0
while y < -.02:
    b = min(.52, -.02 - y); x = -3.3
    while x < -.84:
        a = min(RN.uniform(.45, .8), -.82 - x); L.append((x + a / 2, y + b / 2, FL - .2, a - .018, b - .018, .2 + RN.uniform(-.006, .004))); x += a
    y += b
kisten(L, QUADER, .014)
V = [(-.72, -9.6, ST - .3), (-.72, 0, FL - .3), (-.72, 0, .06), (-.72, -9.6, .06)]                                                         # Stuetzmauer zur Krone
box(-.68, -5.6, -3.9, .24, 11.2, 3.92, STEIN, 0); lauf(-.68, -11.3, 0, 0, .09, .36, QUADER, .8)
S_ = [(x, -11.3, -3.9, .5, .40, .5 + max(.12, .12 + float(damm(x - .25)) + 3.4)) for x in np.arange(-7.2, -.7, .48)]; kisten(S_, STEIN, 0); kisten([(q[0], -11.3, q[2] + q[5], .50, .46, .09) for q in S_], QUADER, .015)
kisten([(x + .4, y, ST - .15, .78, .58, .17 + RN.uniform(-.008, .006)) for x in np.arange(-7.6, -1.2, .8) for y in (-10.85, -10.25, -9.65)], QUADER, .015)
ro = [[(-3.28, y, wegz(y) - .1), (-3.28, y, wegz(y) + .95)] for y in (-9., -7.25, -5.5, -3.75, -2.)] + [[(-3.28, y, FL - .1), (-3.28, y, FL + .95)] for y in (-1., -.08)]
ro += [[(-3.28, -9.05, wegz(-9.05) + h), (-3.28, -2, FL + h), (-3.28, -.05, FL + h)] for h in (.95, .5)]
rohre(ro, .026, EISEN)

# ---------- Klappenhaus ----------
def hauswand():
    t = .24; z0, zt = FL - .4, 1.55
    def feld(ax, fest, a0, a1, lo):
        for u0, u1, h0, h1 in stuecke2(a0, a1, z0, zt, lo):
            if ax == 'x':
                box((u0 + u1) / 2, fest, h0, u1 - u0, t, h1 - h0, ZIEGEL, 0)
            else:
                box(fest, (u0 + u1) / 2, h0, t, u1 - u0, h1 - h0, ZIEGEL, 0)
    feld('x', .12, -3.4, .6, [(-2.5, -1.5, FL, FL + 2.07)]); feld('x', 3.88, -3.4, .6, [])
    feld('y', -3.28, .24, 3.76, [(1.3, 2.5, -.25, .75)]); feld('y', .48, .24, 3.76, [(1.5, 2.7, -.5, .5)])


def stuecke2(a0, a1, z0, z1, lo):
    if not lo:
        return [(a0, a1, z0, z1)]
    u0, u1, h0, h1 = lo[0]; return [(a0, u0, z0, z1), (u1, a1, z0, z1), (u0, u1, z0, h0), (u0, u1, h1, z1)]


hauswand()
box(-1.4, 2, FL - .1, 3.5, 3.5, .1, mat('#5d564e', .8, noise=.3), 0); dunkelraum(-3.1, .3, .3, 3.7, FL, 1.5, '#6b625a', '#4a3b34')
for s in (-1, 1):                                                                             # Giebel vorn und hinten, First laengs y
    prism([(-2., 0), (2., 0), (0, 1.35)], .24, ZIEGEL, (-1.4, 2 + s * 1.88, 1.55))
DM = dachmat('#8a4a3a', True)
for s in (-1, 1):
    o = box(0, 0, 0, 2.78, 4.7, .09, DM, .01); o.location = (-1.4 + s * 1.12, 2, 1.55 + 1.35 / 2 - .02); o.rotation_euler = (0, math.radians(s * 34.0), 0)
    kisten([(-1.4 + s * 2.32, 2, 1.32, .10, 4.74, .10)], GUSS, .03)
kisten([(-1.4, y, 2.93, .22, .30, .10, 0, RN.uniform(-3, 3)) for y in np.arange(-.2, 4.3, .29)], dachmat('#7c4034', True), .03)
box(-.5, 3.1, 1.7, .5, .5, 1.75, ZIEGEL, 0); box(-.5, 3.1, 3.42, .62, .62, .1, QUADER, .02); cyl(-.5, 3.1, 3.5, .11, .3, mat('#8f5a44', .8))
kisten([(-2, -.01, 1.0, 1.4, .28, .26)], QUADER, .02); kisten([(-2, -.12, FL - .12, 1.25, .34, .14)], QUADER, .02)
if VIEW in ('d', 's', 'ko', 'k', 'n', 'm') and not os.environ.get('E15_OFFEN'):                       # Tuer (fest, geschlossen); E15_OFFEN=1 laesst sie weg fuer k.tuer
    wand((-2.43, .14), (-1.57, .14), FL, FL + 2.0, holz('#3f7a63', '#2f5a4a'), .14, .04); kisten([(-2, .09, FL + z, .84, .03, .1) for z in (.3, 1.6)], EISEN, .006); kisten([(-2 + s * .465, .1, FL, .07, .12, 2.07) for s in (-1, 1)] + [(-2, .1, FL + 2.0, .99, .12, .07)], holz('#e6dcc6'), .008); cyl(-1.68, .06, FL + .92, .02, .12, mat('#d9a441', .3, .8), rot=(0, 90, 0))
box(-2, -.05, 1.32, .5, .05, .36, mat('#23508f', .45, noise=.15), .02); text('4', -2, -.09, 1.5, .27, mat('#fbf4e2', .5))
for x, y0, y1, z in ((-3.4, 1.3, 2.5, -.25), (.6, 1.5, 2.7, -.5)):                                    # Fenster (Stadt, Fluss)
    s = -1 if x < 0 else 1; ym = (y0 + y1) / 2; kisten([(x - s * .06, y, z, .1, .07, 1.0) for y in (y0 + .035, ym, y1 - .035)] + [(x - s * .06, ym, z + h, .1, y1 - y0, .07) for h in (0, .93)] + [(x - s * .06, ym, z + .6, .06, y1 - y0, .04)], holz('#e9dfca', achse='y'), .008)
    box(x - s * .10, ym, z + .03, .015, y1 - y0 - .06, .94, AN if VIEW != 'm' and x < 0 else AUS, 0); kisten([(x + s * .06, ym, z - .09, .3, y1 - y0 + .24, .08)], QUADER, .015)
kisten([(.70, 2.95, -1.6, .03, .16, 2.1)], mat('#f3ead4', .6, noise=.1), .005); kisten([(.72, 2.95 - (.02 if i % 5 else 0), -1.6 + i * .1, .012, .10 if i % 5 else .14, .012) for i in range(21) if i != 16], mat('#2a2a30', .6), 0); kisten([(.722, 2.95, -.022, .016, .17, .044)], mat('#d8261e', .5, emit=.25), 0)   # Pegel, rot = 0
if NASS and not VIEW == 'k':
    lampe(-1.45, -.35, 1.15, 26 if not NACHT else 40, '#ffbf74', .1)
kisten([(-1.35, -.10, 1.15, .06, .2, .05)], GUSS, .01); cyl(-1.35, -.24, .96, .11, .16, GUSS, r2=.04); ball(-1.35, -.24, .93, .055, mat('#ffd79a', emit=6 if VIEW != 'm' else .4), sub=3)
fass(-3.0, -.42, FL, '#4f7a8a', .23, .7); kiste_holz(-1.05, -.35, FL, .5, .36, .3, 8)
rohre([leine((-3.5, .2, 1.45), (-9.6, -2.6, 2.1), .5, 12)], .012, '#22242a')                                                        # Telefondraht zur Stadt

# ---------- Haeuser ----------
B = {}                                                                  # Kloetze je Stoff, am Ende je ein Netz


def leg(m, *q):
    B.setdefault(m, []).append(q)


WANDF = ['#e9d3a4', '#d9a58a', '#c9d3c0', '#e8dfcd', '#b9cad6', '#e0bd7a', '#cfa9a0', '#d8cfb4', '#a9bfae', '#e3c9b8']
PU = [putz(c) for c in WANDF]; DA = {(c, q): dachmat(c, q) for c in ('#a34e35', '#7f463a', '#5b5f6b', '#944a32') for q in (True, False)}
LADEN = [mat(c, .7, noise=.2) for c in ('#3f7a63', '#8a4130', '#3d5f8c', '#7a6a4a')]; TUERF = [holz(c) for c in ('#7b4a2c', '#2f5f58', '#8c3a30', '#37507a')]; FW = holz('#5e4029', '#46301f'); SOCKEL = STEIN; NACHTF = []


def haus(x0, x1, y0, y1, h, i, vorn, first='x', gfl=2, ladenzeile=None, fach=False):
    """vorn = 'n' | 's' | 'o' | 'w' (wohin die Haustuer schaut, o = zum Damm)."""
    q = random.Random(100 + i); pu = PU[i % len(PU)]; w, d = x1 - x0, y1 - y0; mx, my = (x0 + x1) / 2, (y0 + y1) / 2; zt = ST + h
    box(mx, my, ST - .4, w, d, h + .4, pu, .015); leg(SOCKEL, mx, my, ST - .3, w + .1, d + .1, .75)
    leg(STR, mx, my, STRICH - .055, w + .028, d + .028, .11)
    dc = q.choice(['#a34e35', '#7f463a', '#5b5f6b', '#944a32']); laengs = first == 'x'; b, l = (d, w) if laengs else (w, d); rh = b * q.uniform(.40, .5); dm = DA[(dc, not laengs)]
    prism([(-b / 2, 0), (b / 2, 0), (0, rh)], l, pu, (mx, my, zt), (0, 0, 90 if laengs else 0))
    ang = math.atan2(rh, b / 2); sl = (b / 2 + .4) / math.cos(ang)
    for s in (-1, 1):
        o = box(0, 0, 0, sl, l + .5, .13, dm, .02); c = s * (b / 2 + .4) / 2; o.location = (mx + (0 if laengs else c), my + (c if laengs else 0), zt + rh - abs(c) * math.tan(ang) + .08); o.rotation_euler = (0, s * ang, math.radians(90 if laengs else 0))
        gx, gy = (mx, my + s * (b / 2 + .38)) if laengs else (mx + s * (b / 2 + .38), my); leg(GUSS, gx, gy, zt - .30, l + .5 if laengs else .11, .11 if laengs else l + .5, .1)
        ex, ey = (x0 + .12, my + s * (b / 2 + .06)) if laengs else (mx + s * (b / 2 + .06), y0 + .12); leg(GUSS, ex, ey, ST, .08, .08, h - .2)
    leg(dm, mx, my, zt + rh + .06, l + .45 if laengs else .24, .24 if laengs else l + .45, .12)
    cx, cy = mx + (w * .26 if laengs else b * .16), my + (b * .16 if laengs else d * .26); leg(ZIEGEL, cx, cy, zt + rh * .45, .55, .55, rh * .55 + .9); leg(QUADER, cx, cy, zt + rh + .9, .68, .68, .1)
    fh = 2.95
    for seite in 'nswo':
        n = {'n': (0, 1), 's': (0, -1), 'o': (1, 0), 'w': (-1, 0)}[seite]; br = w if n[0] == 0 else d; rot = {'s': 0, 'n': 180, 'o': 90, 'w': -90}[seite]
        def P_(u, a):                                                    # u laengs der Wand (von aussen nach rechts), a nach aussen
            ox, oy = (x1 if n[0] > 0 else x0, my) if n[0] else (mx, y1 if n[1] > 0 else y0); tx, ty = -n[1], n[0]; return ox + tx * u + n[0] * a, oy + ty * u + n[1] * a
        def bx(m, u, a, z, su, sa, sz):
            x, y = P_(u, a); leg(m, x, y, z, su if n[0] == 0 else sa, sa if n[0] == 0 else su, sz)
        k = max(2, round(br / 2.2)); giebel = (seite in 'ow') == laengs
        for g in range(gfl + (1 if giebel else 0)):
            for c in range(k):
                u = (c - (k - 1) / 2) * br / k; zf = ST + g * fh + .95; ww, wh = 1.0, 1.35
                if g == gfl:
                    if c or rh < 2.4:
                        continue
                    u, zf, ww, wh = 0, zt + .55, .8, .9
                if g == 0 and seite == vorn:
                    if ladenzeile:
                        continue
                    if c == k // 2:                                       # Haustuer mit Stufe
                        bx(q.choice(TUERF), u, .02, ST + .15, .95, .09, 2.0); bx(RAHMEN, u, .03, ST + 2.14, 1.2, .14, .12); [bx(RAHMEN, u + s * .54, .03, ST + .15, .11, .12, 2.0) for s in (-1, 1)]; bx(QUADER, u, .28, ST - .1, 1.3, .55, .25); bx(AN if q.random() < .5 else AUS, u, .075, ST + 1.62, .5, .02, .3); continue
                an = VIEW not in 'm' and q.random() < (.27 if not NACHT else (.55 if g else 0)); bx(AN if an else AUS, u, .0, zf, ww, .05, wh)
                if not an and seite in 'os' + vorn and g:
                    x, y = P_(u, .04); NACHTF.append((round(x, 2), round(y, 2), round(zf + wh / 2, 2), seite))
                for s in (-1, 0, 1):
                    bx(RAHMEN, u + s * ww / 2, .035, zf - .03, .08 if s else .05, .08, wh + .06)
                bx(RAHMEN, u, .035, zf + wh - .03, ww + .08, .08, .08); bx(RAHMEN, u, .035, zf - .05, ww + .08, .08, .07); bx(RAHMEN, u, .035, zf + wh * .62, ww, .06, .04); bx(QUADER, u, .10, zf - .13, ww + .3, .24, .08)
                if g < gfl and i % 3 and seite in 'o' + vorn:
                    [bx(LADEN[i % 4], u + s * (ww / 2 + .27), .05, zf - .04, .44, .05, wh + .08) for s in (-1, 1)]
                if g and g < gfl and i % 4 == 1 and seite in 'o' + vorn:                                                      # Blumenkasten
                    bx(LADEN[(i + 1) % 4], u, .2, zf - .05, ww, .2, .16)
        if ladenzeile and seite == vorn:
            f, name = ladenzeile; m = mat(f, .6, noise=.15); bx(m, 0, .05, ST + 2.22, br - .3, .16, .32)
            for s in (-1, 1):
                bx(AN if VIEW != 'm' else AUS, s * br * .27, .02, ST + .6, br * .36, .06, 1.6); [bx(m, s * br * .27 + e * br * .18, .06, ST + .3, .1, .12, 2.1) for e in (-1, 0, 1)]; bx(m, s * br * .27, .06, ST + .3, br * .36, .1, .32)
            bx(TUERF[i % 4], 0, .02, ST + .1, .95, .09, 2.1); bx(AUS, 0, .075, ST + 1.0, .6, .02, 1.0); x, y = P_(0, .15); text(name, x, y, ST + 2.38, .27, mat('#fff3d8', .5, emit=.3), (90, 0, rot))
            x, y = P_(0, .62); st = 9
            for s in range(st):                                           # Markise in Streifen
                u = (s - (st - 1) / 2) * (br - .4) / st; x, y = P_(u, .58); B.setdefault(mat(f if s % 2 else '#f6ecd8', .85), []).append((x, y, ST + 1.97, (br - .4) / st if n[0] == 0 else 1.2, 1.2 if n[0] == 0 else (br - .4) / st, .03, 0, (24 if n[1] < 0 else -24) if n[0] == 0 else 0, (24 if n[0] > 0 else -24) if n[0] else 0))
    if fach:
        for s, y in ((-1, y0), (1, y1)):
            for z in (ST + fh, zt - .16):
                leg(FW, mx, y + s * .02, z - .03, w + .06, .08, .17)
            for u in np.linspace(x0 + .08, x1 - .08, 5):
                leg(FW, u, y + s * .02, ST + fh, .15, .08, h - fh)
    if q.random() < .8:                                                 # Aussenlampe, Regentonne
        fass(x0 + .5, (y0 - .4) if vorn != 's' else y1 + .4, ST, q.choice(['#5a7a5a', '#4f6a8a', '#7a5a4a']), .27, .85)


LZ = {0: ('#a33c2c', 'BÄCKEREI'), 2: ('#2f6a5c', 'FRISEUR'), 7: ('#2f5590', 'KIOSK'), 9: ('#8a5a24', 'SCHUHE')}; n = 0
for reihe, (y0, y1, v) in enumerate(((6.2, 13., 's'), (-9., -2.2, 'n'))):                       # Hauptstrasse, laeuft auf den Damm zu
    x = -9.6
    for w in ((6.4, 7.0, 6.2, 7.4, 6.6) if reihe == 0 else (7.0, 6.2, 7.2, 6.6, 6.6)):
        if n in (3, 8):
            x -= 3.6                                                     # Querstrassen
        haus(x - w, x, y0, y1, 5.5 + (.0, .35, -.2, .5, .15)[n % 5], n, v, 'y' if n in (0, 5, 2) else 'x', 2, LZ.get(n), n in (3, 6)); x -= w + .25; n += 1
for k_, (x0, x1, y0, y1, v) in enumerate(((-16., -9.8, 18., 25., 'o'), (-16.4, -9.8, 27, 34, 'o'), (-15.8, -9.9, 36., 43., 'o'), (-24.5, -18.4, 18.5, 25, 's'), (-24.5, -18.4, 28, 35., 'o'), (-34, -28., 18, 25, 's'), (-34, -28, 28, 35, 's'), (-44, -37.5, 18, 25, 's'), (-43, -37, 29, 36, 's'), (-25, -19, 38, 45, 'n'), (-36, -30, 38.5, 45, 'n'),
                                              (-16.2, -9.8, -20., -13., 'o'), (-16., -9.9, -30, -22.6, 'o'), (-25, -18.6, -20, -13, 'n'), (-25, -18.6, -30, -23, 'n'), (-35, -28.6, -20, -13, 'n'), (-35, -29, -30, -23, 'n'), (-45, -38.6, -21, -14, 'n'), (-55, -48.8, -2, 5.8, 'o'), (-56, -49, 9, 16, 'o'))):
    if SCHNITT and y0 < YS:
        continue
    haus(x0, x1, y0, y1, 5.2 + .25 * (k_ % 4), 10 + k_, v, 'xy'[k_ % 2], 2, None, k_ % 5 == 2)
for m, L in B.items():
    kisten(L, m, 0 if len(L) > 60 else .01, 'haus')

# ---------- Strassen, Laternen, Kleinkram ----------
def strasse(x0, x1, y0, y1, z=ST + .03):
    xs, ys = np.linspace(x0, x1, max(2, int(abs(x1 - x0) / .5))), np.linspace(y0, y1, max(2, int((y1 - y0) / .5))); gx, gy = np.meshgrid(xs, ys); a = len(xs); lx, ly = (gx - x0) / (x1 - x0), (gy - y0) / (y1 - y0); q = ly if abs(x1 - x0) > y1 - y0 else lx
    gz = z + .05 * np.sin(q * math.pi) + .035 * fbm(gx * .5, gy * .5, 51, 3); i = np.arange(a - 1); roh(np.stack([gx.ravel(), gy.ravel(), gz.ravel()], 1), np.concatenate([np.stack([j * a + i, j * a + i + 1, (j + 1) * a + i + 1, (j + 1) * a + i], 1) for j in range(len(ys) - 1)]), PF, 4, 'strasse', True)


PF = pflaster('#8d8478', '#6f685f'); GP = pflaster('#b3a794', '#968a79', .34, .75)
ys = YS if SCHNITT else -33
strasse(-49, -8.0, -.9, 4.9); strasse(-9.4, -7.7, ys, 47.); strasse(-31.9, -28.6 - .3, max(ys, -13.), -.8) if not SCHNITT else None; strasse(-32.0, -28.9, 4.8, 17.5); strasse(-47, -9.4, 14.0, 17.4); strasse(-47, -9.4, -12.6, -9.6) if not SCHNITT else None; strasse(-18, -16.6, 17, 46); strasse(-27.6, -25, 17, 46)
for y, s in ((-1.45, 1), (5.5, -1)):                                      # Gehwege mit Bordstein
    lauf_ = [(x, y, ST - .2, 1.45, 1.45, .33 + RN.uniform(-.008, .006)) for x in np.arange(-47, -9.4, 1.5) if not (-32.6 < x < -28.3)]; kisten(lauf_, GP, .012); kisten([(q[0], y + s * .80, ST - .2, 1.44, .16, .35) for q in lauf_], QUADER, .02)
LL = [(-12, 5.05), (-20, -1.0), (-27, 5.05), (-36, -1.0), (-44, 5.05), (-8.5, 12), (-8.5, 28), (-8.5, -6)] + ([(-8.5, -20)] if not SCHNITT else [])
for x, y in LL:
    cyl(x, y, ST, .10, .5, GUSS, r2=.07); cyl(x, y, ST + .5, .045, 2.7, GUSS); cyl(x, y, ST + 3.2, .17, .3, mat('#ffe0a0', .4, emit=5. if VIEW != 'm' else .5), r2=.21, seg=8, smooth=False); cyl(x, y, ST + 3.5, .27, .2, GUSS, r2=.04, seg=8, smooth=False)
    if NACHT or STURM:
        lampe(x, y, ST + 3.3, 110 if NACHT else 60, '#ffb765', .2)


def sandsack(x, y, z, rot, m=mat('#b9a27a', .95, noise=.25, noise_scale=14, bump=.4)):
    o = ball(x, y, z, .3, m, (1.05, .62, .36), lumpy=.12, sub=2); o.rotation_euler = (0, 0, math.radians(rot)); return o


if VIEW in ('d', 'ko', 's', 'k'):
    for x, y in ((-12.8, 5.95), (-26.3, 5.95), (-13.1, -1.95), (-19.6, -1.95), (-34.4, 5.95)):
        for e in range(3):
            for j in range(4 - e):
                sandsack(x + (j - (3 - e) / 2) * .56, y, ST + .28 + e * .19, RN.uniform(-9, 9))
for x, y, r in ((-14.6, -1.5, 0), (-24.2, 5.6, 180), (-40, -1.5, 0)):
    gruppe(lambda: bench(0, 0), x, y, ST + .13, r + 180)
for x, y in ((-11.4, -1.2), (-17.6, 5.4), (-22.4, -1.2), (-33.8, 5.4), (-38, 5.4)):
    kisten([(x, y, ST + .1, .9, .42, .42)], holz('#8a5f3c', achse='x'), .015); [ball(x + RN.uniform(-.32, .32), y + RN.uniform(-.1, .1), ST + .62, .17, mat(RN.choice(['#4f7d38', '#6b9440', '#c25a4a', '#e0b04a']), .9, noise=.3), lumpy=.35, sub=2) for _ in range(6)]
rohre([leine((-12, 5.05, ST + 3.75), (-20, -1.0, ST + 3.75), .4, 10), leine((-20, -1., ST + 3.75), (-27, 5.05, ST + 3.75), .4, 10), leine((-27, 5.05, ST + 3.75), (-36, -1, ST + 3.75), .4, 10)], .012, '#22242a')


# ---------- Baeume ----------
def baumform(sd, c, h, n=6, sub=3):
    random.seed(sd); alt = neu(lambda: [cyl(0, 0, -.3, .15, h * .6, mat('#6a4a32', .9, noise=.3), r2=.08, seg=9)] + [ball(math.cos(a) * r_, math.sin(a) * r_, h * z, s, mat(c, .9, noise=.4, noise_scale=3, bump=.7), lumpy=.34, sub=sub) for a, r_, z, s in [(random.uniform(0, 6.3), random.uniform(.2, .85), random.uniform(.38, .98), random.uniform(.5, .85)) for _ in range(n)] + [(0, 0, .72, 1.0)]])
    return alt


def setzen(form, orte):
    for x, y, z, s, r in orte:
        for o in form:
            c = o.copy(); bpy.context.scene.collection.objects.link(c); c.matrix_basis = Matrix.Translation((x, y, z)) @ Matrix.Rotation(r, 4, 'Z') @ Matrix.Scale(s, 4) @ o.matrix_basis
    

LAUB = ['#5f8a3c', '#4d7538', '#7a953f']; FO = [baumform(3 + j, c, 4.2 + j * .4) for j, c in enumerate(LAUB)]; FE = [baumform(30 + j, c, 4.6, 8, 2) for j, c in enumerate(['#4c6f3c', '#3f6238', '#658240'])]
q = random.Random(5); nah, fern = [[], [], []], [[], [], []]
for x, y in ((-46.5, 14.8 - 1), (-17.4, 14.9 - .6), (-35.8, 15.7), (-26.2, 26), (-36, 27), (-17.3, 31.5), (-27, 36), (-46.5, 24), (-46, 36), (-9.0, 45.2), (-20, 48.2), (-30, 48), (-40, 48.2), (-27.4, -21), (-36.8, -17), (-17.4, -16.5), (-17.5, -26), (-47.5, -8), (-50, -20)):
    nah[q.randrange(3)].append((x, y, ST - .05, q.uniform(.8, 1.15), q.uniform(0, 6)))
for _ in range(230):
    x, y = q.uniform(31, 78), q.uniform(-60, 150); fern[q.randrange(3)].append((x, y, H1(x, y) - .2, q.uniform(1., 1.75), q.uniform(0, 6)))
for _ in range(150):
    a = q.uniform(math.radians(92), math.radians(268)); d = q.uniform(78, 125); x, y = -30 + math.cos(a) * d, 25 + math.sin(a) * d
    if not (-80 < x < -9 and 50 < y < 121):
        fern[q.randrange(3)].append((x, y, H1(x, y) - .3, q.uniform(1.1, 1.8), q.uniform(0, 6)))
for _ in range(70):
    x, y = q.uniform(-85, -8), q.uniform(123, 150); fern[q.randrange(3)].append((x, y, H1(x, y) - .3, q.uniform(1.1, 1.8), q.uniform(0, 6)))
for _ in range(12):
    x = q.uniform(-78, -26); nah[q.randrange(3)].append((x, 116.5 + q.uniform(-1, 2), H1(x, 117) - .1, q.uniform(.9, 1.3), q.uniform(0, 6)))
for f, o in zip(FO + FE, nah + fern):
    setzen(f, [p for p in o if not (SCHNITT and p[1] < YS + 1.5)])
for f in FO + FE:
    for o in f:
        bpy.data.objects.remove(o)
random.seed(15)
# Graeser: Boeschung am Weg, Krone, Wiese
GR = ['#7f9a46', '#5f7f38', '#a39a52'] if VIEW != 'm' else ['#83b046', '#5f9238', '#a9b256']
frei = lambda x, y: ~(((x > -3.5) & (x < -.4) & (y > -11.5) & (y < 8.6)) | ((kanal(x, y) < 2.6)) | ((x > -8) & (x < -.5) & (y > -11.5) & (y < -9.3)) | ((x > -7.6) & (x < -3) & (y > 4.4) & (y < 5.3)) | ((x > -3.5) & (x < .8) & (y > -.2) & (y < 8.6)))
ymin = YS + .2 if SCHNITT else -16


def wo(x0, x1, y0, y1):
    def f(rng, n):
        x, y = rng.uniform(x0, x1, n), rng.uniform(y0, y1, n); k = frei(x, y) & ~((np.abs(x) < .55) & (x > -.6)); return x[k], y[k]
    return f


GOLF = [(-33, 66, 8), (-37.5, 70.5, -14), (-42, 66, 4), (-46.5, 71.5, 22), (-51, 66.5, -8), (-36, 80, 60), (-45.5, 81, -72), (-54, 77, 12)]


def wiese(rng, n):                                                       # Halme nie auf den Bahnen
    x, y = wo(-75, -15, 58, 114)(rng, n); k = np.ones(len(x), bool)
    for gx, gy, w in GOLF:
        c, s_ = math.cos(math.radians(w)), math.sin(math.radians(w)); u, v = (x - gx) * c + (y - gy) * s_, -(x - gx) * s_ + (y - gy) * c; k &= ~((np.abs(u) < .95) & (np.abs(v) < 3.7))
    return x[k], y[k]


halme(5200, wo(-7.6, .8, ymin, 13), H, GR, (.10, .30), 6, .009, 4); halme(1500, wo(-7.6, .8, 13, 48), H, GR, (.12, .34), 6, .014, 5); halme(2600, wiese, H, GR, (.12, .36), 5, .02, 6)
steine([(x, y, H1(x, y) + .02, r) for x, y, r in ((-3.9, -8.7, .22), (-4.3, -5.2, .16), (-5.6, -2.6, .2), (-4.1, 1.0, .15), (-6.3, 3.4, .22), (-7.1, -7.5, .26), (-.62, -10.2, .2)) if not (SCHNITT and y < YS)] + [(x, y, H1(x, y) + .05, q.uniform(.25, .5)) for x, y in [(q.uniform(1.6, 5.5), y) for y in np.arange(13.5, 60, .8)]], ['#8a837a', '#a0978b', '#736c65'])

# ---------- Minigolf in der Wiese ----------
WZ_ = lambda x, y: H1(x, y); FILZ = [mat(c, .95, noise=.15, noise_scale=30) for c in ('#3f9a5a', '#c84a3a', '#3f78b8', '#d99a34')]


def bahn(i, x, y, rot, l=6.5, b=1.15, knick=0):
    def f():
        box(0, 0, 0, b + .24, l + .24, .1, mat('#b8b0a2', .8, noise=.2), .02); box(0, 0, .05, b, l, .06, FILZ[i % 4], 0)
        kisten([(s * (b / 2 + .06), 0, .02, .1, l + .22, .2) for s in (-1, 1)] + [(0, s * (l / 2 + .06), .02, b, .1, .2) for s in (-1, 1)], holz('#e9dcc2', '#cbb68f', 'y'), .012)
        if i == 0:                                                       # hier steht die Windmuehle am Ende
            return
        cyl(0, l / 2 - .75, .105, .085, .012, mat('#17130f', .9)); ring(0, l / 2 - .75, .115, .09, .012, mat('#f4ecd8', .5), 'z', 24); cyl(0, l / 2 - .75, .1, .012, 1.35, mat('#f2ece0', .5)); fahne(0, l / 2 - .75, 1.45, .42, .26, ('#e03a2e', '#ffd23e', '#3f78c8')[i % 3], 20, dreieck=True)
        box(b / 2 + .45, -l / 2 + .3, 0, .06, .06, .8, mat('#6b4a30', wood=True), .01); box(b / 2 + .45, -l / 2 + .28, .7, .4, .04, .32, mat('#fbf2dc', .6), .02); text(str(i + 1), b / 2 + .45, -l / 2 + .25, .86, .26, mat('#23508f', .5))
        if i == 3:
            kisten([(0, .3, .1, b, .5, .16, 0, 16), (0, .85, .1, b, .5, .16, 0, -16)], FILZ[3], .01)
        if i in (1, 5):
            for s in (-1, 1):
                box(s * .36, .4, .1, .34, .24, .34, ZIEGEL, .02)
        if i == 4:
            ring(0, .2, .55, .46, .07, mat('#e8dcc2', .7), 'y', 28)
    gruppe(f, x, y, WZ_(x, y) - .02, rot)


for i, (x, y, r) in enumerate(GOLF):
    bahn(i, x, y, r)


def muehle():                                                            # steht am Ende von Bahn 1, Durchgang unten fuer den Ball
    w = lack('#efe4cc', '#a88a62', .35, .8); ro_ = mat('#b5402e', .7, noise=.2)
    for s in (-1, 1):
        box(s * .52, 0, 0, .46, 1.1, .75, w, .03)
    box(0, 0, .5, 1.5, 1.1, .3, w, .03); cyl(0, 0, .78, .72, 1.75, w, r2=.5, seg=8, smooth=False); cyl(0, 0, 2.5, .66, .62, ro_, r2=.06, seg=8, smooth=False); ring(0, 0, .82, .74, .05, ro_, 'z', 8)
    box(0, -.62, 1.35, .34, .08, .42, AN if VIEW != 'm' else AUS, .02); kisten([(0, -.65, 1.3, .42, .1, .05), (0, -.65, 1.77, .42, .1, .05)], RAHMEN, .01); cyl(0, -.72, 2.14, .07, .3, GUSS, rot=(90, 0, 0)); prism([(-.3, 0), (.3, 0), (.3, .3), (0, .5), (-.3, .3)], .03, mat('#241a14', 1), (0, -.553, .08))
    for a in range(5):
        box((a - 2) * .28, -.58, .56, .2, .05, .16, ro_ if a % 2 else mat('#fff3dc', .7), .01)


mx, my = -33.0, 68.0; gruppe(muehle, mx, my, WZ_(mx, my), 8); nab = (mx + math.sin(math.radians(8)) * .88, my - math.cos(math.radians(8)) * .88, WZ_(mx, my) + 2.29)
KX, KY = -28.5, 70.; z = WZ_(KX, KY)                                    # Kassenhaeuschen
box(KX, KY, z - .1, 2.6, 2.2, 2.3, mat('#e7dcc0', .8, noise=.15, noise_scale=3), .02); wand((KX - 1.32, KY - 1.12), (KX + 1.32, KY - 1.12), z, z + 1.0, holz('#c8503a'), .16, .03); box(KX, KY - 1.13, z + 1.05, 1.5, .06, .85, mat('#3a2d28', .9), .01); kisten([(KX, KY - 1.3, z + 1.0, 1.7, .42, .06)], holz('#a97a4a', achse='x'), .01)
for s in (-1, 1):
    o = box(0, 0, 0, 1.7, 2.7, .08, dachmat('#5a7f54', True), .01); o.location = (KX + s * .74, KY, z + 2.5); o.rotation_euler = (0, math.radians(s * 22), 0)
box(KX, KY - 1.25, z + 2.12, 2.1, .06, .4, mat('#fbf2dc', .6), .03); text('MINIGOLF', KX, KY - 1.3, z + 2.32, .36, mat('#c8402e', .5))
wimpel((KX - 1.3, KY - 1.2, z + 2.3), (-39, 62.5, z + 2.6), ['#e03a2e', '#ffd23e', '#3f78c8', '#fff3dc'], .6); cyl(-39, 62.5, z - .1, .05, 2.8, '#efe4cc')
for x, y, r in ((-40, 63.5, 0), (-48.6, 63.2, 0), (-41, 76.2, 170)):
    gruppe(lambda: bench(0, 0), x, y, WZ_(x, y), r)
L = []                                                                   # Zaun um den Platz
for (ax, ay), (cx, cy) in (((-26, 61.5), (-57, 61.5)), ((-57, 61.5), (-57, 86)), ((-26, 86), (-57, 86))):
    n_ = int(math.hypot(cx - ax, cy - ay) / .5)
    for i in range(n_):
        t = i / n_; x, y = ax + (cx - ax) * t, ay + (cy - ay) * t; z = WZ_(x, y); lx = abs(cx - ax) > 1
        L.append((x, y, z - .1, .07, .07, .75)); 
        if i < n_ - 1 and i % 2 == 0:
            L += [(x + (cx - ax) / n_, y + (cy - ay) / n_, z + h, 1.0 if lx else .05, .05 if lx else 1.0, .07) for h in (.25, .52)]
kisten(L, holz('#efe6d2', '#d2c3a2', 'x'), .006)

# ---------- Schnittflaeche ----------
if SCHNITT:
    xs = np.concatenate([np.arange(-62, -9, 1.), np.arange(-9, 1.0, .2), [1.0, 1.001], np.arange(1.2, 75, .6)]); n = len(xs); oben = H(xs, np.full(n, YS)); oben = np.where(xs <= 1.0, np.where(xs > .999, 0, oben), oben); T = np.linspace(0, 1, 60); V, C = [], []
    for t in T:
        z = oben * (1 - t) + -12. * t; V.append(np.stack([xs, np.full(n, YS - .01), z], 1)); tief = oben - z; w_ = .35 * rau(xs * .5, z * .6, 60) + .12 * rau(xs * 2, z * 2, 61)
        c = misch(hexf('#6f5338'), hexf('#8a6642'), sm(-.3, .3, w_ * 2)); c = misch(c, hexf('#4a3626'), 1 - sm(.12, .3, tief + w_ * .3)); c = misch(c, hexf('#b08a55'), sm(1.5, 1.6, tief + w_) * (1 - sm(2.1, 2.2, tief + w_))); c = misch(c, hexf('#8c857b'), sm(3.6, 3.75, tief + w_)); c = misch(c, hexf('#6a655f'), sm(5.2, 5.4, tief + w_))
        kern = sm(.5, .35, np.abs(xs + .2) - .10 * (z + .3) * -.6) * (z < -.3) * (z > -4.6) * (xs < 1); c = misch(c, misch(hexf('#80705c'), hexf('#99876e'), sm(-.2, .2, w_)), kern); C.append(c)                                                                         # Lehmkern im Damm
    i = np.arange(n - 1); o = roh(np.concatenate(V), np.concatenate([np.stack([j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1], 1) for j in range(len(T) - 1)]), punktfarbe(.92, .25, 5., bump=.9, bscale=6), 4, 'schnitt'); farbe(o, np.concatenate(C))
    q = random.Random(8); steine([(x, YS - .02, z, r) for x, z, r in [(q.uniform(-40, 34), q.uniform(-8.5, -5.6), q.uniform(.08, .28)) for _ in range(90)] + [(q.uniform(-6.5, -1.5), q.uniform(-3.6, -2.6), q.uniform(.05, .14)) for _ in range(16)]], ['#8a837a', '#a0978b', '#736c65', '#b3a083'])
    rohre([[(-30, YS - .03, -4.4), (-8.2, YS - .03, -4.4)]], .16, lack('#9a5a40', k_=.4))                                                                       # Rohr unter der Strasse

# ---------- Licht ----------
def ziehwolken(dunkel, hell, a):
    """Wolkenschichten im Himmel selbst: Rauschen auf einer gedachten Decke, zum Horizont hin gestaucht."""
    t = bpy.context.scene.world.node_tree; N, L = t.nodes.new, t.links.new; bg = next(n for n in t.nodes if n.type == 'BACKGROUND'); col = bg.inputs[0].links[0].from_socket
    c, p = N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'); L(c.outputs['Generated'], p.inputs[0]); m = N('ShaderNodeMath'); m.operation = 'ADD'; L(p.outputs[2], m.inputs[0]); m.inputs[1].default_value = .12; v = N('ShaderNodeCombineXYZ')
    for i in (0, 1):
        d = N('ShaderNodeMath'); d.operation = 'DIVIDE'; L(p.outputs[i], d.inputs[0]); L(m.outputs[0], d.inputs[1]); L(d.outputs[0], v.inputs[i])
    n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .75; n.inputs['Detail'].default_value = 7; n.inputs['Distortion'].default_value = .5; L(v.outputs[0], n.inputs[0]); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .36, .66; e[0].color, e[1].color = rgb(dunkel), rgb(hell); L(n.outputs[0], r.inputs[0])
    h = N('ShaderNodeMapRange'); L(p.outputs[2], h.inputs['Value'])
    for k, w in (('From Min', .02), ('From Max', .22), ('To Min', 0.), ('To Max', a)):
        h.inputs[k].default_value = w
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(h.outputs[0], mx.inputs[0]); L(col, mx.inputs[6]); L(r.outputs[0], mx.inputs[7]); L(mx.outputs[2], bg.inputs[0])



for o in list(bpy.data.objects):
    if o.name.startswith('x') and o.type == 'FONT':
        o.visible_shadow = False
if STURM:
    sonne(-140, 48, 1.15, '#cdd6e4', 14); himmel([(0, '#a7aeb6'), (.10, '#8b949f'), (.3, '#66707f'), (1, '#454e5e')], .85); nebel('#98a1ab', .0085, 2, 45, 14, .35)
    ziehwolken('#4a5362', '#a4adb7', .8)
elif NACHT:
    sonne(-120, 42, .75, '#8fa6e8', 4); himmel([(0, '#2c3a66'), (.2, '#1d2850'), (1, '#0f1636')], .75); nebel('#26335c', .009, 2, 45, 14, .3)
elif VIEW == 'k':
    sonne(-113, 23, 4.4, '#ffc283', 1.6); himmel([(0, '#ffd9a0'), (.12, '#f4c39c'), (.35, '#a5b2cc'), (1, '#6d86b4')], .85, (-.86, -.46, .2), '#ffe2a8', 7, .8); nebel('#f3cfa6', .003, 2, 45, 34, .4)
    ziehwolken('#9a8a9c', '#ffe3b8', .6)
else:
    sonne(-48, 27, 3.7, '#ffeccb', 1.4); himmel([(0, '#e4f0f2'), (.15, '#bfe0f0'), (.5, '#7fbce4'), (1, '#4f98d4')], .72); nebel('#dcebee', .0038, 2, 45, 26, .4); ziehwolken('#7fbce4', '#ffffff', .75)

ANK = {'tuer': (-2, 0, FL), 'absatz': (-2, -1.1, FL), 'sitzdu': (-2.45, -2.0, FL), 'sitzopa': (-1.6, -2.0, FL), 'unten': (-2.05, -10.2, ST), 'zugang': (-7.8, -10.3, ST), 'krone': (0, -3, 0), 'tor': (-1.2, 6.5, -1.6), 'mitte': (-20, 2, ST), 'nabe': tuple(nab), 'golf': (-33, 65.5, H1(-33, 65.5)), 'schnitt': (0, YS, 0), 'loch': (-37.5 + 2.5 * math.sin(math.radians(14)), 70.5 + 2.5 * math.cos(math.radians(14)), H1(-37.5, 70.5) + .09)}
r_ = random.Random(2); r_.shuffle(NACHTF)
for i, f in enumerate([f for f in NACHTF if f[0] > -46 and -21 < f[1] < 36][:160]):
    ANK['f%d_%s' % (i, f[3])] = f[:3]
camera(*{'d': ((-9.5, -15, .6), (-2.5, 0, -.8), 26), 's': ((-3, -31, 1.2), (-3, 0, -1.4), 27), 'n': ((-3.7, 1.9, .5), (-25, 2, -1.2), 22), 'k': ((8, -6, 18), (-32, 55, -3), 22)}.get(VIEW, ((-9.5, -15, .6), (-2.5, 0, -.8), 26)))
render('e15_damm', VIEW, ANK, samples=8, exposure=.42 if STURM else .25 if NACHT else 0.)
