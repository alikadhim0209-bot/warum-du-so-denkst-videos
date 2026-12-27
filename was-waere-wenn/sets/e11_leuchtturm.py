"""Folge 11, Kapitel 16-19: runder Leuchtturm auf winziger Felsinsel, ringsum nur Meer. EINE Tuer.
Ansicht n = Sonntag 15 Uhr, ruhig, klare Sonne von vorn links. Ansicht s = kurz vor sechs, Sturm: dunkle Wolken, hohe See, letztes warmes Licht am Horizont vorn links, Lampe an der Tuer brennt.
Nullpunkt = Mitte der Tuerschwelle (0, 0, 0), Tuer schaut nach -y (Blick -90) aufs leere Meer. Loch x -.5...5, z 0..2.07; steinernes Portal x -.95...95, Front y -.10, dahinter dunkler Raum.
Plattform (Steinplatten) x -3..3, y -3.2..0, z 0. Vier Stufen bei x -1.15..1.15 nach vorn ins Wasser: z -.25 / -.5 / -.75 / -1.0, je .36 tief (y -3.2 .. -4.64).
Wasserspiegel n: z -1.0, s: z -.62 mit Wellen (die untersten zwei bis drei Stufen sind ueberspuelt). Insel Radius etwa 6.5 um (0, 2.2). Turm: Achse (0, 2.4), Radius 2.4 unten, 13 m bis zur Galerie, Laterne z 13.2..15.
Gischt, Regen, Blitz und der drehende Lichtstrahl kommen aus der Engine: Lichtmitte (0, 2.4, 14.1)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_ahilfe import *

reset(16)
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'n'
STURM = VIEW == 's'
WZ = -.62 if STURM else -1.0
CY, HT = 2.4, 13.


# ---------- Fels ----------
def fels(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); r = np.hypot(x * .92, y - 2.2); a = np.arctan2(y - 2.2, x)
    R = 6.4 + 1.1 * rau(np.cos(a) * 1.6, np.sin(a) * 1.6, 3) + .5 * rau(np.cos(a) * 5, np.sin(a) * 5, 4)
    z = .15 - 1.25 * (r / R) ** 2.6 + (.75 * zellen(x, y, 1.7, 2) + .32 * zellen(x, y, .72, 5)) * sm(1.8, 3.4, r) + .10 * fbm(x * 1.6, y * 1.6, 6, 4)
    z = z + .9 * np.exp(-((x + 3.6) / 1.5) ** 2 - ((y - 4.6) / 1.6) ** 2) + .7 * np.exp(-((x - 3.4) / 1.4) ** 2 - ((y - 5.4) / 1.5) ** 2)
    pl = (1 - sm(3.0, 3.5, np.abs(x))) * sm(-3.8, -3.2, y) * (1 - sm(.1, .6, y)); z = np.where(pl > 0, z * (1 - pl) + np.minimum(z, -.3) * pl, z)
    st = (1 - sm(1.2, 1.75, np.abs(x))) * (1 - sm(-3.3, -2.9, y)); z = z * (1 - st) + np.minimum(z, -1.75) * st
    bo = np.exp(-(((x - 4.6) / 1.5) ** 4 + ((y + .6) / 2.2) ** 4)); z = z * (1 - bo) + (-.42 + .06 * (y + .6)) * bo                       # flache Rampe fuer das Boot
    return z


FARB = lambda x, y, z: misch(misch(hexf('#7d7069'), hexf('#b3a491'), np.clip(.5 + .5 * zellen(x, y, .72, 5) + .3 * fbm(x, y, 9, 3), 0, 1)), hexf('#cdbfa8'), sm(.1, .9, z) * .5)
gelaende(fels, ufermat(wl=WZ, nass=.7 if STURM else .5, attr='f', bump=.8), FARB, (0, 2.2), 11, 260, 420, .5, name='fels')
H_ = lambda x, y: float(fels(np.array([x]), np.array([y]))[0])
r = random.Random(3); P = []
for _ in range(120):
    a, d = r.uniform(0, 6.283), r.uniform(4.2, 7.4); x, y = math.cos(a) * d, 2.2 + math.sin(a) * d
    if (abs(x) < 3.4 and y < .3) or (2.9 < x < 6.4 and -3.3 < y < 1.8):
        continue
    P.append((x, y, H_(x, y) + .05, r.uniform(.1, .42)))
UF = ufermat('#7d7069', '#a99a88', WZ, .7 if STURM else .5)
for x, y, z, q in P:
    o = ball(x, y, z, q, UF, (r.uniform(.85, 1.3), r.uniform(.8, 1.1), r.uniform(.5, .8)), lumpy=.45, sub=3); o.rotation_euler = (r.uniform(-.3, .3), r.uniform(-.3, .3), r.uniform(0, 6))


# ---------- Meer ----------
def wellen(x, y):
    d = np.hypot(x, y - 2.2)
    if not STURM:
        q = y * .97 + x * .24
        return (.055 * np.sin(q * 1.15 + 1.8 * rau(x / 7, y / 7, 21)) + .05 * fbm(x / 2.4, y / 1.5, 23, 3)) * (1 + sm(15, 90, d) * 2.2)
    q = y * .92 - x * .38 + 3.2 * fbm(x / 26, y / 26, 31, 2); p = 1 - np.abs(np.sin(q * .21)); s = 1 - np.abs(np.sin(q * .55 + x * .16 + 2.2 * rau(x / 9, y / 9, 33)))
    h = 1.9 * (p ** 1.5 - .33) * np.clip(.75 + .8 * rau(x / 30, y / 22, 32), .2, 1.4) + .42 * (s ** 1.4 - .35) + .16 * fbm(x / 2.2, y / 1.3, 34, 4)
    return h * (.2 + .8 * sm(5.0, 16, d)) * (1 + .5 * sm(40, 160, d))


def seefarbe(x, y, z):
    d = np.hypot(x, y - 2.2); t = z - np.where(d < 11, fels(x, y), -3.); h = z - WZ; n = .6 * rau(x * 1.4, y * 1.4, 26) + .5 * rau(x * 3.3, y * 3.3, 27)
    if STURM:
        c = misch(hexf('#264653'), hexf('#3b6d75'), sm(-.4, .9, h)); c = misch(c, hexf('#5f9a94'), sm(.6, 1.6, h) * .85)
        kamm = sm(.42, .95, h + .32 * n) * sm(-.3, .35, rau(x / 6, y / 3, 28)); strei = sm(.42, .75, rau(x / 5.5 + y * .05, y / .8, 29) + .3 * n) * .5
    else:
        c = misch(hexf('#57bfc0'), hexf('#2287a8'), sm(.3, 2.2, t)); c = misch(c, hexf('#1c6a9c'), sm(12, 70, d)); c = misch(c, hexf('#1d5f97'), sm(80, 500, d))
        kamm = sm(.09, .16, h + .05 * n) * sm(.1, .5, rau(x / 5, y / 3, 28)) * .7; strei = 0 * x
    saum = 1 - sm(.03, (.62 if STURM else .24) + (.35 if STURM else .13) * rau(x * .8, y * .8, 30), t + (.24 if STURM else .1) * n)
    netz_ = sm(.12, .5, rau(x * 1.1, y * 1.1, 36) + .4 * n) * (1 - sm(5.8, 10.5 if STURM else 8., d)) * (.85 if STURM else .45)
    return misch(c, hexf('#dfe8e6' if STURM else '#ffffff'), np.clip(saum + kamm + strei + netz_, 0, 1) * .93)


gelaende(lambda x, y: WZ + wellen(x, y), punktfarbe(.13 if not STURM else .2, 0, 1, bump=.3, bscale=2.2, spec=.55), seefarbe, (0, -2), 1800, 360, 700, .12, name='meer')

# ---------- Plattform, Stufen ----------
STEIN, STEIN2 = ufermat('#a39684', '#cfc2ab', WZ, .27 if STURM else .5, bump=.5), ufermat('#8f8374', '#b5a894', WZ, .62 if STURM else .5, bump=.7)
box(0, -1.6, -1.9, 5.9, 3.1, 1.82, STEIN2, .05); r = random.Random(7); L, y = [], -3.2
for t in (.5, .56, .52, .58, .54, .49):
    x = -3.0
    while x < 3 - .05:
        b = min(r.uniform(.5, .95), 3 - x); b = 3 - x if 3 - x - b < .3 else b; L.append((x + b / 2, y + t / 2, -.12, b - .022, t - .022, .12 + r.uniform(-.006, .004), 0, r.uniform(-.25, .25), r.uniform(-.25, .25))); x += b
    y += t
kisten(L, STEIN, .018)
L = []                                                                   # Randsteine unter der Kante
for i in range(9):
    for s in (-1, 1):
        L.append((s * 2.96, -3.1 + i * .37, -.5 - (i % 2) * .02, .14, .35, .37, 0, 0, r.uniform(-1, 1)))
kisten(L, STEIN2, .02)
L = []
for i in range(4):                                                       # vier Stufen ins Wasser, jede aus zwei bis drei ausgetretenen Bloecken
    z, y, x = -.25 * (i + 1), -3.2 - .36 * (i + .5), -1.15
    for b in ((.8, .7, .8), (1.2, 1.1), (.65, .95, .7), (1.05, 1.25))[i]:
        L.append((x + b / 2, y, z - .9, b - .014, .372, .9 + r.uniform(-.008, .002), 0, 0, r.uniform(-.4, .4))); x += b
kisten(L, STEIN, .025)
kisten([(s * 1.33, -3.9, -1.7, .3, 1.5, 1.62 - .0, 0, 7) for s in (-1, 1)], STEIN2, .05)                                               # Wangen neben der Treppe
AL = [mat(c, .45, noise=.3) for c in ('#5a7a34', '#6f8f3c', '#46602c')]


def tang(x, y, z, n, l, sd):                                             # Buendel Seetang haengt ueber eine Kante
    q = random.Random(sd)
    for i in range(n):
        a = q.uniform(0, 6.28); w = q.uniform(.4, 1) * l; dx, dy = math.cos(a) * w * .6, math.sin(a) * w * .6 - .05; B = q.uniform(.012, .028); V = []
        for k in range(7):
            t = k / 6; px, py, pz = x + dx * t, y + dy * t, z + .03 * math.sin(t * 9 + i) - .28 * w * t * t; c = .5 + math.sin(t * 3.1) * .6; V += [(px - math.sin(a) * B * c, py + math.cos(a) * B * c, pz), (px + math.sin(a) * B * c, py - math.cos(a) * B * c, pz + .008)]
        netz(V, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(6)], AL[i % 3], True).modifiers.new('s', 'SOLIDIFY').thickness = .006


for i, (x, y, z, n, l) in enumerate(((-.75, -4.35, -.98, 16, .5), (.85, -4.5, -.96, 18, .55), (.3, -4.2, -.98, 8, .35), (-1.05, -3.8, -.48, 9, .3), (1.33, -4.5, -.1, 10, .35), (-1.35, -4.55, -.1, 14, .5))):
    tang(x, y, z + .01, n, l, i)
q = random.Random(9)
for i in range(46):
    a = q.uniform(0, 6.283); d = 6.6
    for _ in range(40):
        x, y = math.cos(a) * d, 2.2 + math.sin(a) * d
        if H_(x, y) > WZ - .02 or d < 4:
            break
        d -= .08
    if not (abs(x) < 1.6 and y < -3):
        tang(x, y, H_(x, y) + .05, 9, q.uniform(.3, .6), 60 + i)

# ---------- Turm ----------
RT = lambda z: 2.4 - .75 * z / HT
def turmmat():
    k = Knoten('putz'); z = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], z.inputs[0]); a = k.n('Attribute', attribute_name='f').outputs['Color']
    f = k.rauschen(.9, 6, (1, 1, .22)); a = k.mix(k.rampe(f, (.42, .30), (.60, 0.)), a, rgb('#8b7a66')); a = k.mix(k.rampe(k.rauschen(2.6, 6), (.30, .6), (.38, 0.)), a, rgb('#b8a88f'))     # Laufspuren, abgeplatzte Farbe
    a = k.mix(k.rampe(k.r('ADD', k.r('MULTIPLY', z.outputs[2], .3), k.r('MULTIPLY', f, .35)), (.12, .55), (.42, 0.)), a, rgb('#7c8a62'))                                                     # Gruenspan unten
    k.l(a, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .88; b = k.n('Bump'); b.inputs['Strength'].default_value = .55; b.inputs['Distance'].default_value = .04
    k.l(k.r('ADD', k.rauschen(7, 5), k.r('MULTIPLY', k.rauschen(34, 3), .5)), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal']); return k.m


PUTZ = turmmat(); N, ZR = 144, np.concatenate([np.arange(-.6, 2.6, .10), np.arange(2.6, HT + .01, .2)]); V, F, C = [], [], []
for z in ZR:
    for i in range(N):
        a = i / N * 2 * math.pi - math.pi / 2; q = RT(max(z, 0)) + .012 * float(rau(math.cos(a) * 3, math.sin(a) * 3 + z, 12)); V.append((math.cos(a) * q, CY + math.sin(a) * q, z))
for j in range(len(ZR) - 1):
    for i in range(N):
        w = (i + .5 + N / 2) % N - N / 2
        if abs(w) * 360 / N < 17 and ZR[j] < 2.2 and ZR[j] > -.05:
            continue
        F.append((j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i))
VA = np.array(V); rot_ = ((VA[:, 2] > 3.3) & (VA[:, 2] < 5.9)) | ((VA[:, 2] > 8.5) & (VA[:, 2] < 11.1))
farbe(netz(V, F, PUTZ, True), np.where(rot_[:, None], hexf('#c93f30'), hexf('#f3eee2')))
BM = mat('#3f4653', .5, .4, noise=.2)
for s, x0 in ((-1, 0), (1, 0)):                                          # Portal: Gewaende, Sturz, Giebel
    kisten([(s * .725, .12, z, .45, .44, h - .012, 0, 0, 0) for z, h in ((0, .42), (.42, .36), (.78, .44), (1.22, .38), (1.6, .47))], STEIN, .02)
kisten([(0, .11, 2.07, 2.06, .5, .34)], STEIN, .03); prism([(-1.12, 0), (1.12, 0), (0, .42)], .5, STEIN, (0, .10, 2.405), bevel=.02); kisten([(s * .56, .06, 2.40 + .19, 1.26, .62, .07, 0, 0, s * 20.5) for s in (-1, 1)], mat('#7d8794', .8, noise=.25), .015)
box(0, .1, -.1, 1.0, .5, .1, STEIN2, .0); dunkelraum(-.9, .9, .30, 2.2, 0, 2.3, '#4a4038', '#1d2430')
text('1 8 8 7', 0, -.165, 2.24, .17, mat('#4a4238', .9), extrude=.004)
for z, w in ((4.6, 12), (7.3, -14), (10.0, 10)):                         # Fenster, nach oben gestaffelt
    def fenster():
        prism([(-.3, 0), (.3, 0), (.3, .62)] + [(.3 * math.cos(a), .62 + .3 * math.sin(a)) for a in np.linspace(.2, 2.94, 9)] + [(-.3, .62)], .16, STEIN, (0, 0, -.06), bevel=.015); prism([(-.21, 0), (.21, 0), (.21, .6)] + [(.21 * math.cos(a), .6 + .21 * math.sin(a)) for a in np.linspace(.2, 2.94, 9)] + [(-.21, .6)], .02, mat('#ffce82', emit=1.5) if STURM else mat('#3f5f78', .12), (0, -.085, .02), bevel=0)
        kisten([(0, -.1, .02, .025, .02, .78), (0, -.1, .38, .42, .021, .025)], mat('#f3eee2', .6), 0); box(0, -.06, -.12, .72, .22, .07, STEIN, .015)
    a = math.radians(-90 + w); gruppe(fenster, math.cos(a) * (RT(z) + .02), CY + math.sin(a) * (RT(z) + .02), z, w, neig=(-3, 0))
# Galerie und Laterne
cyl(0, CY, HT - .5, RT(HT) - .02, .5, STEIN, r2=2.15, bevel=.02, seg=64); cyl(0, CY, HT, 2.3, .16, STEIN, bevel=.03, seg=72); GE = lack('#2f3a4c', '#8a5236', .5, .5, .3)
rohre([[(math.cos(a) * 2.2, CY + math.sin(a) * 2.2, HT + .15), (math.cos(a) * 2.2, CY + math.sin(a) * 2.2, HT + 1.2)] for a in np.linspace(0, 6.283, 25)[:-1]], .02, GE)
for z in (.55, .88, 1.2):
    ring(0, CY, HT + z, 2.2, .022 if z > 1 else .014, GE, 'z', 72)
cyl(0, CY, HT + .16, 1.25, .5, mat('#c93f30', .6, noise=.1), bevel=.02, seg=48); cyl(0, CY, HT + .3, .55, 1.5, mat('#fff0c0', .3, emit=5. if STURM else .5), bevel=.2, seg=32)
for a in np.linspace(0, 6.283, 13)[:-1]:
    tube([(math.cos(a) * 1.2, CY + math.sin(a) * 1.2, HT + .6), (math.cos(a) * 1.2, CY + math.sin(a) * 1.2, HT + 2.1)], .03, GE)
for z in (.7, 1.38, 2.08):
    ring(0, CY, HT + z, 1.2, .03, GE, 'z', 48)
cyl(0, CY, HT + 2.08, 1.5, .12, mat('#a83428', .6), bevel=.02, seg=48); cyl(0, CY, HT + 2.2, 1.42, .75, mat('#c93f30', .5, noise=.12), r2=.16, seg=48); ball(0, CY, HT + 3.05, .19, mat('#e0b84a', .35, .6), sub=4); tube([(0, CY, HT + 3.1), (0, CY, HT + 4.4)], .02, GE)
gruppe(lambda: (tube([(-.55, 0, 0), (.45, 0, 0)], .016, GE), prism([(.4, -.1), (.7, 0), (.4, .1)], .015, GE, bevel=0), prism([(-.8, -.16), (-.5, 0), (-.8, .16)], .015, mat('#c93f30', .5), bevel=0)), 0, CY, HT + 3.8, 40)

# ---------- Gelaender, Rettungsring, Lampe, Briefkasten ----------
EI = lack('#e9e2d0', '#a4532c', .75, .55, .2, 4.); Q = [(-2.85, -.35), (-2.85, -1.7), (-2.85, -3.05), (-2.0, -3.05), (-1.25, -3.05)]
for s in (-1, 1):
    W = [(s * abs(x), y) for x, y in Q]
    for x, y in W:
        tube([(x, y, -.1), (x, y, 1.02)], .028, EI); cyl(x, y, 0, .065, .025, EI, seg=20); ball(x, y, 1.03, .042, EI, sub=3)
    for z, t in ((1.0, .024), (.52, .017)):
        rohre([[(*a, z), (*b, z)] for a, b in zip(W, W[1:])], t, EI)
    rohre([[(s * 1.25, -3.05, 1.0), (s * 1.3, -4.5, .05)], [(s * 1.3, -4.5, -.2), (s * 1.3, -4.5, .05)], [(s * 1.28, -3.8, -.2), (s * 1.28, -3.8, .5)]], .022, EI)                           # Handlauf bis fast ins Wasser
gruppe(lambda: (rettungsring(0, 0, 0, 'y', .31, .07), rohre([leine((-.25, .02, .2), (.2, .02, -.35), .15)], .01, '#e2cb98')), -2.0, -3.13, .72, 0, neig=(4, 6)); box(-2.0, -3.05, .98, .06, .12, .05, EI, .01)
def laterne():                                                          # Wandlampe am Portal
    tube([(0, .12, .28), (0, -.06, .34), (0, -.16, .28)], .016, GE); cyl(0, -.16, .2, .10, .07, GE, r2=.03, seg=20); cyl(0, -.16, 0, .07, .2, mat('#ffd894', .3, emit=9. if STURM else .8), seg=20); cyl(0, -.16, -.03, .085, .03, GE, seg=20)
    rohre([[(math.cos(a) * .075, -.16 + math.sin(a) * .075, 0), (math.cos(a) * .075, -.16 + math.sin(a) * .075, .2)] for a in np.linspace(0, 6.283, 7)[:-1]], .006, GE); ring(0, -.16, .1, .076, .006, GE, 'z', 20)
gruppe(laterne, .74, -.13, 1.72)
def briefkasten():
    box(0, 0, 0, .34, .16, .42, lack('#c93f30', '#7a4a34', .35), .025); box(0, -.05, .42, .37, .24, .03, '#a83428', .01).rotation_euler.x = .12; box(0, -.082, .3, .24, .01, .035, '#2a2028', .003); box(0, -.083, .09, .27, .008, .13, '#fff3dc', .004)
    text('BITTE KEINE', 0, -.089, .185, .036, '#4a3a34', extrude=.001); text('WERBUNG', 0, -.089, .125, .046, '#4a3a34', extrude=.001)
gruppe(briefkasten, -1.32, .02, .98, -29); tube([(-1.32, .12, .5), (-1.32, .1, 1.1)], .02, GE)

# ---------- Boot, Kisten, Fischerzeug ----------
gruppe(lambda: boot('#3f86a8', '#f3eee2'), 4.55, -.75, -.40, 74, neig=(16, 2)); kisten([(3.75, -1.3, -.55, .3, .16, .3, 74), (5.3, .3, -.55, .3, .16, .26, 74)], holz('#8f7355', '#5f4a38'), .02)
rohre([[(4.95, 1.0, .1), (4.2, 1.2, -.1), (3.1, .4, .05), (2.85, -.35, .5)]], .018, '#d9c090')
kiste_holz(2.25, -.45, 0, .66, .46, .42, -8, '#b98a55'); kiste_holz(2.3, -.42, .42, .5, .38, .3, 9); seilrolle(1.72, -.55, 0, .2, 5); fass(2.5, -1.25, 0, '#3f7fb8', rost=.7)
def hummerkorb():
    h = holz('#a9825a', '#6e5540', 'x'); kisten([(0, s * .2, 0, .7, .03, .03) for s in (-1, 0, 1)], h, .004); B = [[(x, math.cos(a) * .21, .02 + math.sin(a) * .3) for a in np.linspace(0, 3.1416, 12)] for x in (-.33, -.11, .11, .33)]; rohre(B, .012, h)
    rohre([[(x, math.cos(a) * .21, .02 + math.sin(a) * .3) for x in np.linspace(-.33, .33, 3)] for a in np.linspace(.1, 3.04, 11)] + [[(x, math.cos(a) * .205, .02 + math.sin(a) * .295) for a in np.linspace(0, 3.1416, 12)] for x in np.linspace(-.28, .28, 9)], .004, '#4f7f6a')
gruppe(hummerkorb, -2.35, -.62, 0, 78); gruppe(hummerkorb, -2.38, -.6, .33, 84, .92); gruppe(hummerkorb, -2.3, -1.35, 0, 96)
for x, y, z, c, q in ((-2.62, -2.0, .15, '#ff6a2e', .16), (-2.5, -2.32, .12, '#f3eee2', .13), (-2.7, -2.62, .11, '#ff6a2e', .12)):
    ball(x, y, z, q, mat(c, .5, noise=.15), (1, 1, 1.15), sub=4); ball(x, y, z + q * 1.15, .035, '#4a4038', sub=2)
rohre([leine((-2.6, -2.0, .32), (-2.85, -1.7, .52), .12), leine((-2.5, -2.3, .26), (-2.62, -2.0, .32), .1)], .009, '#d9c090')
cyl(2.55, -1.95, 0, .13, .24, lack('#5f8f9c', k_=.5), r2=.16, bevel=.005); tube([(2.4, -1.95, .24), (2.55, -1.95, .44), (2.7, -1.95, .24)], .007, '#5a6068')
def anker_():
    m = lack('#4a4f58', '#9a5a38', .9, .7, .3); tube([(0, 0, 0), (0, 0, 1.1)], .04, m); ring(0, 0, 1.2, .1, .022, m); tube([(-.3, 0, .95), (.3, 0, .95)], .028, m); tube([(math.cos(a) * .48, 0, .46 + math.sin(a) * .48) for a in np.linspace(3.5, 5.92, 14)], .045, m)
    for s in (-1, 1):
        prism([(0, 0), (.16, .02), (.05, .2)], .05, m, (s * .45 - .08, 0, .22), bevel=.01)
gruppe(anker_, 2.3, -2.88, .02, 8, neig=(-9, 0))
def oelzeug():                                                          # gelbe Oeljacke am Haken, haengt schief
    V = []; n = 18
    for j in range(9):
        t = j / 8; w = .11 + .15 * t ** .6
        for i in range(n):
            a = i / n * 6.283; V.append((math.cos(a) * w * (1 + .12 * math.sin(a * 5 + t * 2)), math.sin(a) * w * .42 * (1 + .25 * math.sin(a * 4 + t * 3)), -.78 * t + .03 * math.sin(a * 3) * t))
    netz(V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(8) for i in range(n)], mat('#f2b928', .35, noise=.1, bump=.2), True)
    for s in (-1, 1):
        tube([(s * .12, 0, -.06), (s * .24, -.02, -.3), (s * .23, -.05, -.55)], .062, mat('#f2b928', .35, noise=.1))
    ball(0, 0, .0, .11, mat('#e0a820', .4), (1, .7, .7), sub=3)
tube([(1.45, .3, 1.8), (1.45, .1, 1.82)], .014, GE)          # leerer Haken: Die Oeljacke (oelzeug) haengt absichtlich nicht da, sonst fragt man sich, warum DU daneben friert

# ---------- Licht ----------
if STURM:
    lampe(.74, -.42, 1.75, 55, '#ffb866', .07); lampe(0, CY, HT + 1.1, 300, '#ffe2a0', .5)
    AZ = -122; S = sonne(AZ, 7, 2.3, '#ff9a52', 2.); bl._sun((38, 0, 70), .75, '#a9bfe0', 40)
    himmel([(0., '#a89aa0'), (.03, '#8b8c9d'), (.12, '#5f6c84'), (.4, '#45536b'), (1, '#333f54')], .95, S, '#ffb566', 16., 1.)
    def decke(x, y):                                                     # tiefe Wolkendecke: Ballen haengen nach unten, am Horizont bleibt ein Streifen frei
        return 108 - 40 * fbm(x / 330, y / 240, 81, 2) * (1 - .55 * sm(300, 1100, np.hypot(x, y))) - 7 * fbm(x / 80, y / 60, 83, 2)

    def deckfarbe(x, y, z):
        d = np.hypot(x, y); a = np.arctan2(y, x) - math.radians(AZ); w = np.clip(np.cos(a), 0, 1) ** 5 * sm(150, 900, d); t = 1 - sm(45, 120, z)
        c = misch(hexf('#3a4559'), hexf('#7a869c'), np.clip(t ** .8 * .55 + .45 * np.clip(.35 + fbm(x / 110, y / 75, 84, 5), 0, 1), 0, 1)); c = misch(c, hexf('#66738a'), .6 * sm(180, 1000, d)); return misch(c, misch(hexf('#c0705a'), hexf('#ffbf7a'), t), w * .85)
    o = gelaende(decke, punktfarbe(1, 0, 1, emit=.8), deckfarbe, (0, 0), 1250, 240, 460, 3, name='decke'); DK = []
    for o in bpy.data.objects:
        if o.name.startswith('decke') or (o.type == 'MESH' and len(o.data.vertices) and o.data.vertices[0].co.z > 25):
            o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; DK += [m.name for m in o.data.materials]
    for m in DK:
        bpy.data.materials[m].node_tree.nodes['Principled BSDF'].inputs['Base Color'].links and bpy.data.materials[m].node_tree.links.remove(bpy.data.materials[m].node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0]); bpy.data.materials[m].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
    nebel('#76829a', .0026, 6, 120, 25, .35, .9, ohne=DK)
else:
    S = sonne(-142, 36, 3.9, '#fff0d6', 1.2)
    himmel([(0., '#e6f3f8'), (.05, '#c9e6f3'), (.2, '#8fcbea'), (1, '#3f8fce')], .72, S, '#fff6de', 10., .5)
    wolken([(-60, 700, 120, 15), (-108, 720, 86, 11), (60, 700, 130, 18), (110, 740, 92, 13), (175, 700, 100, 14), (15, 720, 84, 11)], '#ffffff', .45, .32, 9)
    nebel('#d3e9f3', .0016, 5, 90, 60, .5, 1.)

A = {'tuer': (0, 0, 0), 'du': (.05, -.55, 0), 'sitz': (.0, -.50, 0), 'karton': (.62, -.62, 0), 'keile': (.5, -1.15, 0), 'treppe': (0, -3.0, 0), 'stufe1': (0, -3.38, -.25), 'stufe2': (0, -3.74, -.5), 'laterne': (.74, -.29, 1.82), 'licht': (0, CY, HT + 1.1), 'wasser': (0, -6, WZ), 'leere': (0, -40, WZ)}
camera((-5.6, -11.5, 1.2), (.3, 1.0, 3.2), 24)
render('e11_leuchtturm', VIEW, A)
