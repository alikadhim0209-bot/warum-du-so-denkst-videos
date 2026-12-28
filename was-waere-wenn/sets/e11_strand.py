"""Folge 11, Kapitel 07: Strand am Nachmittag. Eine einzige Umkleidekabine, davor Sand, Meer bis zum Horizont. Ansicht t.
Nullpunkt = Mitte der Kabinentuer; Schwelle (0, 0, .12), Tuer schaut zum Meer (-y, Blick -90). Loch x -.5...5, z .12..2.19. Holzpodest x -1.1..1.1, y -.95..0, Oberkante z .12.
Das Meer liegt VORN: Wasserlinie y ungefaehr -9, Wasserspiegel z -.35, Boden faellt ab: hoehe(x, y). Gruene Tuer im Wasser: (1.2, -14, -.80), Blick 90 (zum Strand), .45 m unter Wasser.
Freier Sand fuer Spuren: x -1.2..3, y -1.5..-9 (Weg von (0, -1.2) nach (.8, -8.8) und zurueck).
Bademeisterstuhl (-4.4, -3.4), Sitz z 1.62, schaut zum Meer; Waerter stehend (-3.1, -3.0). DU sitzt im Sand bei (.9, -4.6)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_ahilfe import *

reset(12)
WZ = -.35
TX, TY, TZ = 1.2, -14., -.80


def hoehe(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    s = (.55 * np.sin(x * .21 + .6) + .3 * np.sin(x * .53 + 2)) * sm(3, 14, np.abs(x - 1))
    q = y + s
    z = -.35 * sm(-2.2, -11.4, q) / sm(-2.2, -11.4, -9.) * (q > -9) + (q <= -9) * (-.35 + (q + 9) * .09)
    z = np.where(q < -20, -.35 - 11 * .09 + (q + 20) * .03, z)
    d = np.maximum(sm(7, 17, y + 1.2 * np.sin(x * .3)), sm(24, 46, np.abs(x)) * sm(-3, 6, y))
    z = z + d * (1.1 + 3.4 * np.maximum(0, .55 + .6 * rau(x / 9, y / 8, 3) + .25 * rau(x / 3.6, y / 3.4, 4)))
    weg = np.exp(-((x + .1 - .5 * np.sin(y * .25)) / 1.3) ** 2) * (y > 1.5)                                     # Bohlenweg durch die Duenen
    z = z * (1 - weg) + weg * .16 * sm(3, 16, y) * 6
    fern = sm(1.2, 6, np.hypot(x - .6, (y + 5) * .5))
    return z + .035 * fbm(x / 1.7, y / 1.7, 8, 3) * (.35 + .65 * fern) * (y > -9.5)


def sandfarbe(x, y, z):
    k = np.clip(.5 + .55 * fbm(x / 7, y / 7, 11, 3), 0, 1)
    c = misch(hexf('#f1d6a0'), hexf('#f9e6bd'), k)
    nass = 1 - sm(WZ + .06, WZ + .19 + .04 * rau(x / 1.6, y / 3, 13), z)
    return misch(c, hexf('#b58c5e'), nass * .85)


gelaende(hoehe, punktfarbe(.93, .05, 1.4, riffel=(.07, 74, .3, 7), bump=.10, bscale=9, spec=.2, nass=(WZ + .07, WZ + .17, .13)), sandfarbe, (.6, -5), 420, 270, 560, .1)
H_ = lambda x, y: float(hoehe(np.array([x]), np.array([y]))[0])


# ---------- Meer ----------
def see(x, y):
    r = np.hypot(x - 1, y + 14); t = WZ - hoehe(x, y); a = np.clip(t, 0, 1) * (1 + sm(10, 120, r) * 2.6)
    w = .024 * np.sin(y * 2.4 + 1.4 * rau(x / 5, y / 5, 21)) + .05 * np.sin(y * .95 + x * .13 + 2 * rau(x / 11, y / 11, 22)) + .035 * fbm(x / 2.8, y / 1.5, 23, 3)
    return WZ + a * w


def seefarbe(x, y, z):
    t = WZ - hoehe(x, y); r = np.hypot(x, y)
    c = misch(hexf('#e4d9ae'), hexf('#a4dfd0'), sm(0., .28, t)); c = misch(c, hexf('#55c3d3'), sm(.22, .75, t)); c = misch(c, hexf('#2f9fd0'), sm(.7, 2.0, t)); c = misch(c, hexf('#2a7fc0'), sm(60, 400, r))
    c = misch(c, hexf('#cdf3ee'), .32 * sm(.25, .7, rau(x / 1.1, y / .55, 25)) * sm(.05, .4, t) * (1 - sm(20, 70, r)))              # Lichtnetze
    n = rau(x * 1.3, y * 1.3, 26) + .5 * rau(x * 3.1, y * 3.1, 27)
    saum = 1 - sm(.012, .05 + .03 * rau(x / 1.7, y / 4, 28), t + .02 * n)
    linie = sum(np.exp(-((y - y0 - .5 * rau(x / 5., k * 7., 30) - .22 * np.sin(x * .6 + k * 2)) / b) ** 2) * sm(-.05, .3, rau(x / 8., k * 3., 31) + v) for k, (y0, b, v) in enumerate(((-10.2, .12, .35), (-12.3, .10, .0), (-17.5, .2, .1), (-22.5, .28, .1), (-31, .4, .0))))
    f = np.clip(saum + linie * sm(-.35, .25, n) * (t > 0), 0, 1)
    return misch(c, hexf('#ffffff'), f * .95)


gelaende(see, punktfarbe(.13, .0, 1, bump=.22, bscale=2.6, emit=.05, spec=.55), seefarbe, (1, -13), 1600, 330, 620, .12, name='meer')

# ---------- Kabine ----------
BX, BD, BH, FI = .98, 1.7, 2.42, 3.12                                    # halbe Breite, Tiefe, Traufe, First
BLAU, WEISS = holz('#3f86c9', '#336fa8', 'z', alt=.18), holz('#fff6e4', '#e2d6bd', 'z', alt=.18)
gi = lambda u: BH + (FI - BH) * (1 - abs(u - BX) / BX)
FA = (BLAU, WEISS)
wand((-BX, 0), (BX, 0), .10, FI, FA, .14, .026, [(BX - .5, BX + .5, 0, 2.19)], .001, zoben=gi, seed=2)
wand((BX, 0), (BX, BD), .10, BH, FA, .14, .026, (), .001, seed=3); wand((-BX, BD), (-BX, 0), .10, BH, FA, .14, .026, (), .001, seed=4)
wand((BX, BD), (-BX, BD), .10, FI, FA, .14, .026, (), .001, zoben=gi, seed=6)
for s in (-1, 1):
    box(s * .74, .062, .1, .47, .072, BH - .14, mat('#d9c9a6', .9, wood=True), 0)
box(0, .062, 2.19, 1.0, .072, .3, mat('#d9c9a6', .9, wood=True), 0)
dunkelraum(-.9, .9, .1, BD - .05, .12, BH - .04, '#8a6a48', '#3d3a48')
WL, WLx, WLy = holz('#fffaf0', '#e8ddc6', 'z', alt=.1), holz('#fffaf0', '#e8ddc6', 'x', alt=.1), holz('#fffaf0', '#e8ddc6', 'y', alt=.1)
kisten([(a * BX, b, .02, .11, .11, BH - .02) for a in (-1, 1) for b in (0, BD)], WL, .012)
kisten([(-.555, -.025, .12, .1, .03, 2.1), (.555, -.025, .12, .1, .03, 2.1)], WL, .008); kisten([(0, -.028, 2.2, 1.26, .036, .12)], WLx, .01)
# Dach: Bretter, Giebelleiste mit Bogenkante
ang = math.degrees(math.atan2(FI - BH, BX)); lg = math.hypot(BX, FI - BH) + .24
for s in (-1, 1):
    L = []
    for k in range(7):
        u = (k + .5) / 7 * lg; L.append((s * u * math.cos(math.radians(ang)), BD / 2 - .08, FI + .055 - u * math.sin(math.radians(ang)) + .012 * (k % 2), lg / 7 + .03, BD + .62, .026, 0, 0, s * ang))
    kisten(L, holz('#7fa9b8', '#5d8696', 'y', alt=.3), .005, 'dach', 11 + s)
    for y in (-.41, BD + .22):
        L = [(s * lg / 2 * math.cos(math.radians(ang)), y, FI - .055 - lg / 2 * math.sin(math.radians(ang)), lg, .03, .13, 0, 0, s * ang)]
        kisten(L, WLx, .008)
        for k in range(9):
            u = (k + .5) / 9 * lg; cyl(s * u * math.cos(math.radians(ang)), y, FI - .055 - u * math.sin(math.radians(ang)) - .01 - .014, .055, .028, WLx, rot=(90, 0, 0), seg=18)
kisten([(0, BD / 2 - .08, FI + .055, .09, BD + .66, .05)], WLy, .012)
cyl(0, -.41, FI + .06, .045, .12, WL, bevel=.01); ball(0, -.41, FI + .22, .06, mat('#ffcf3a', .5), sub=3)
# Bullauge mit Herz im Giebel, Emailschild Nr. 1
cyl(0, -.03, 2.62 - .02, .155, .04, WLx, rot=(90, 0, 0), bevel=.01); cyl(0, -.048, 2.62 - .02, .118, .03, mat('#ff7a5c', .6), rot=(90, 0, 0))
cyl(0, -.028, 2.6, .15, .05, mat('#fffaf0', .6), rot=(90, 0, 0), bevel=.012)
hz = [(math.sin(t) ** 3 * .075, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) * .0047) for t in np.linspace(0, 6.2832, 36, endpoint=False)]
prism(hz, .02, mat('#e2483c', .5), (0, -.062, 2.63))
box(.785, -.045, 1.62, .23, .018, .23, mat('#2b5fa8', .35), .02); box(.785, -.052, 1.635, .2, .012, .2, mat('#fffaf0', .4), .016); text('1', .785, -.062, 1.737, .19, mat('#2b5fa8', .4), extrude=.002)
# Haken mit Handtuch und Schwimmbrille
box(-.78, -.03, 1.72, .26, .03, .05, WLx, .008)
for x in (-.86, -.7):
    tube([(x, -.045, 1.745), (x, -.09, 1.735), (x, -.095, 1.77)], .008, mat('#c9a24a', .4, .5))


def tuch(x, y, z, b, h, c, c2, seed=1):
    V, F, I = [], [], []; n = 8
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n, j / n; e = .25 + .75 * min(1, v * 2.2); V.append((x + (u - .5) * b * e, y - .03 - .028 * math.sin(u * 11 + seed) * e - .02, z - v * h))
        if j:
            for i in range(n):
                q = (j - 1) * (n + 1) + i; F.append((q, q + n + 1, q + n + 2, q + 1)); I.append(j % 3 == 0)
    o = netz(V, F, [mat(c, .95), mat(c2, .95)], True, I); o.modifiers.new('s', 'SOLIDIFY').thickness = .015


tuch(-.86, -.03, 1.77, .3, .95, '#ff8a5c', '#fff3dc', 2)
# Podest und Stufe aus Bohlen, Weg nach hinten
PO = holz('#cfae82', '#a98659', 'x', alt=.4)
kisten([(0, -.95 + .085 + k * .158, .085, 2.2, .148, .035, random.uniform(-.4, .4)) for k in range(6)] + [(0, -1.12, .03, 1.3, .24, .035, .5)], PO, .006)
kisten([(s * .95, -.47, -.12, .08, .92, .2) for s in (-1, 0, 1)], holz('#a98659', '#80613c', 'y'), .008)
L = []
for k in range(56):
    y = BD + .3 + k * .33; x = .5 * math.sin(y * .25) - .1 * 0; L.append((x + random.uniform(-.03, .03), y, H_(x, y) + .01, 1.15, .27, .04, math.degrees(-math.atan(.125 * math.cos(y * .25))) * -1 + random.uniform(-1.5, 1.5)))
kisten(L, PO, .008)


# ---------- Bademeisterstuhl ----------
def stuhl():
    r, w, rx, wx = holz('#e2503c', '#b83c2e', 'z', alt=.15), WL, holz('#e2503c', '#b83c2e', 'x', alt=.15), WLx
    B, T_, h = .82, .42, 1.55
    ecken = [(a, b) for a in (-1, 1) for b in (-1, 1)]
    P = lambda a, b, t: (a * (B + (T_ - B) * t), b * (.78 + (.36 - .78) * t), h * t)
    for a, b in ecken:
        p, q = Vector(P(a, b, -.12)), Vector(P(a, b, 1.0)); m = (p + q) / 2; d = q - p
        o = box(0, 0, -.5, .085, .085, 1, w, .015); o.scale.z = d.length; o.location = m; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    for t in (.3, .66):
        x, y, z = P(1, 1, t)
        kisten([(0, -y - .045, z, 2 * x + .1, .03, .09), (0, y + .045, z, 2 * x + .1, .03, .09)], wx, .008)
        for s in (-1, 1):
            box(s * (x + .045), 0, z, .03, 2 * y + .1, .09, WLy, .008)
    kisten([(0, -.86 + .11 * k, .28 + .3 * k, .62, .16, .035) for k in range(4)], rx, .01)                    # Trittleiter vorn
    for s in (-1, 1):
        o = box(s * .33, -.68, 0, .04, .06, 1.5, w, .01); o.rotation_euler.x = -.345
    kisten([(0, -.4 + k * .135, h, 1.0, .125, .04) for k in range(7)], wx, .008)                               # Sitzflaeche z 1.55-1.62 mit Polster
    box(0, .02, h + .035, .74, .6, .05, mat('#3f86c9', .9), .025)
    kisten([(-.42 + k * .14, .47, h + .02, .125, .03, .86, 0, -8) for k in range(7)], r, .01)
    for s in (-1, 1):
        kisten([(s * .5, -.02, h + .3, .09, .86, .035)], WLy, .01); kisten([(s * .5, -.38, h, .06, .05, .3), (s * .5, .36, h, .06, .05, .3)], w, .006)
    box(0, .53, h + .32, .92, .03, .26, mat('#fffaf0', .6), .02).rotation_euler.x = 0
    text('AUFSICHT', 0, -.86 - .0, .305 + .06, .001, wx)
    text('AUFSICHT', 0, .549, h + .45, .155, mat('#e2503c', .6), rot=(90, 0, 180), extrude=.003)
    # Sonnenschirm
    tube([(.62, .5, 0), (.62, .5, 3.75)], .028, mat('#fffaf0', .5))
    n = 10; V, F, I = [(0, 0, .62)], [], []
    for j in range(1, 6):
        for i in range(n * 4):
            a = i / (n * 4) * 6.2832; q = j / 5; r_ = 1.42 * q; dip = .05 * (1 - abs((i % 4) / 2 - 1)) * q; V.append((math.cos(a) * r_, math.sin(a) * r_, .62 * (1 - q ** 1.7) - dip * 0 - .06 * abs(math.sin(i / 4 * math.pi)) * q))
    N = n * 4
    for i in range(N):
        F.append((0, 1 + i, 1 + (i + 1) % N)); I.append((i // 4) % 2)
        for j in range(4):
            F.append((1 + j * N + i, 1 + (j + 1) * N + i, 1 + (j + 1) * N + (i + 1) % N, 1 + j * N + (i + 1) % N)); I.append((i // 4) % 2)
        a, b = 1 + 4 * N + i, 1 + 4 * N + (i + 1) % N; k = len(V); V += [(V[a][0] * 1.005, V[a][1] * 1.005, V[a][2] - .13), (V[b][0] * 1.005, V[b][1] * 1.005, V[b][2] - .13)]; F.append((a, k, k + 1, b)); I.append(((i // 4) % 2))
    o = netz(V, F, [mat('#ff5a43', .85), mat('#fff6e4', .85)], True, I); o.location = (.35, .3, 3.12); o.rotation_euler = (-.05, -.1, 0); o.modifiers.new('s', 'SOLIDIFY').thickness = .01
    ball(.41, .34, 3.77, .05, '#ffcf3a', sub=3)
    rettungsring(-.62, -.62, .98, 'y', .27, .058)
    tube([(-.62, -.55, 1.24), (-.56, -.6, 1.32)], .012, '#e2cb98')
    box(.5, -.2, h + .335, .1, .06, .12, mat('#2f3b55', .5), .02); cyl(.47, -.28, h + .37, .028, .06, '#2f3b55', rot=(90, 0, 0)); cyl(.53, -.28, h + .37, .028, .06, '#2f3b55', rot=(90, 0, 0))   # Fernglas


SX, SY = -4.4, -3.4
gruppe(stuhl, SX, SY, H_(SX, SY), -6)

# ---------- Fahnen, Wimpel ----------
for x, y, h, c, c2 in ((-7.0, -3.4, 5.2, '#ffcf3a', '#e2503c'), (6.6, -1.6, 4.6, '#3f86c9', '#fff6e4'), (9.4, -2.0, 4.2, '#e2503c', '#fff6e4')):
    z = H_(x, y); tube([(x, y, z - .2), (x, y, z + h)], .035, mat('#fffaf0', .5)); ball(x, y, z + h + .04, .06, mat('#ffcf3a', .5), sub=3); fahne(x + .03, y, z + h - .1, 1.25, .75, c, 22, .1, c2)
    tube([(x + .06, y, z + .9), (x + .06, y, z + h - .1)], .006, '#e2cb98')
wimpel((-7.0, -3.4, 4.0), (SX - .3, SY + .6, 3.62), ('#e2503c', '#ffcf3a', '#3f86c9', '#fff6e4', '#59b38a'), .3)
wimpel((SX + .75, SY + .55, 3.45), (-.05, -.4, FI + .16), ('#e2503c', '#ffcf3a', '#3f86c9', '#fff6e4', '#59b38a'), .5)
wimpel((.05, -.4, FI + .16), (6.6, -1.6, 3.7), ('#e2503c', '#ffcf3a', '#3f86c9', '#fff6e4', '#59b38a'), .6)


# ---------- Fischernetz auf Pfaehlen ----------
def fischernetz():
    X = (4.6, 6.4, 8.3); y0 = 2.0; hz_ = holz('#a98a68', '#7c6146', 'z')
    for x in X:
        kisten([(x, y0, H_(x, y0) - .3, .1, .1, 2.1, 12, 2, random.uniform(-3, 3))], hz_, .02)
    nu, nv = 44, 13

    def P(u, v):
        x = X[0] + (X[-1] - X[0]) * u; t = u * 2 % 1 if u < 1 else 1; d = .32 * 4 * t * (1 - t); top = 1.68 - d
        return x, y0 - .07 - .22 * v * v - .05 * math.sin(u * 30 + v * 4), max(H_(x, y0 - .2) + .02, top * (1 - v * (1.02 + .12 * math.sin(u * 17))))
    rohre([[P(i / nu, j / nv) for j in range(nv + 1)] for i in range(nu + 1)] + [[P(i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)], .006, mat('#4f8f86', .95), 0)
    rohre([[P(i / nu, 0) for i in range(nu + 1)]], .016, '#e2cb98')
    for i in range(1, nu, 3):
        x, y, z = P(i / nu, 0); o = ball(x, y, z - .02, .055, mat(('#ff8a4a', '#ffcf3a', '#e8c89a')[i % 3], .8), (1.3, .8, .8), sub=2)
    for x, z, c in ((5.1, .85, '#59b38a'), (7.4, .72, '#4fa0c8'), (6.1, .5, '#e2503c')):
        ball(x, y0 - .3, z, .12, mat(c, .2), sub=3); ring(x, y0 - .3, z, .122, .008, '#e2cb98', 'x', 20)


fischernetz()


# ---------- Ruderboot, Buhne, Bojen ----------
gruppe(boot, 9.6, -5.2, H_(9.6, -5.2) - .04, 205, neig=(-9, 0)); seilrolle(8.0, -5.4, H_(8.0, -5.4), .16, 4)
bh = holz('#8f7355', '#5f4a38', 'z', alt=.6); L = []
for k in range(46):                                                     # Buhne aus alten Pfaehlen
    y = -3.5 - k * .36; x = 14.2 + .05 * math.sin(k * 2.1); L.append((x, y, H_(x, y) - .4, .2, .2, .95 + .12 * math.sin(k * 1.7) - k * .006, 15 * k, random.uniform(-3, 3), random.uniform(-3, 3)))
kisten(L, bh, .04)
kisten([(14.2, y, WZ - .5, .23, .23, .54, 20 * i) for i, y in enumerate(np.arange(-20, -9.4, .36))], mat('#4f6b45', .95, noise=.3), .04)
for k in range(15):                                                     # Bojenleine
    x = -19 + k * 2.6; y = -27 + 1.2 * math.sin(k * .5); ball(x, y, WZ + .06, .17 if k % 4 else .3, mat('#ff6a2e' if k % 2 else '#fffaf0', .45), sub=3)
rohre([[(-19 + t * 36.4, -27 + 1.2 * math.sin(t * 7), WZ + .05) for t in np.linspace(0, 1, 60)]], .02, '#e2cb98')
for bx, by, c, g in ((-70, -190, '#ffffff', 1.), (48, -240, '#ffb54a', 1.1), (-10, -330, '#ffffff', 1.1)):   # Segel
    prism([(0, .8), (3.4, .8), (0, 8.2)], .06, mat(c, .8), (bx, by, WZ), bevel=0); prism([(-.3, 1.0), (-2.2, 1.0), (-.3, 6.8)], .06, mat('#fff6e4', .8), (bx, by, WZ)); tube([(bx - .1, by, WZ), (bx - .1, by, WZ + 8.6)], .07, '#7a4a2b'); box(bx + .5, by, WZ - .1, 5.4, 1.5, .8, mat('#e2503c', .6), .25)


# ---------- Spielzeug und Strandgut ----------
def eimer(c, c2, gekippt=False):
    cyl(0, 0, 0, .1, .22, mat(c, .4), r2=.135, bevel=.008, seg=32); cyl(0, 0, .205, .143, .02, mat(c2, .4), bevel=.006, seg=32); cyl(0, 0, .19, .115, .032, mat('#e9cd97', 1), seg=32)
    tube([(-.137, 0, .2), (-.12, -.04, .1), (0, -.15, .05), (.12, -.04, .1), (.137, 0, .2)], .007, '#fffaf0'); prism([(-.03, 0), (.03, 0), (0, .05)], .01, c2, (0, -.117, .1))


gruppe(lambda: eimer('#e2503c', '#ffcf3a'), 2.5, -4.9, H_(2.5, -4.9), 20); gruppe(lambda: eimer('#3f86c9', '#fff6e4'), -2.2, -5.6, H_(-2.2, -5.6), -30); gruppe(lambda: eimer('#59b38a', '#ffcf3a'), 1.35, -.45, .12, 10)


def schaufel(c):
    tube([(0, 0, .02), (.34, 0, .05)], .014, mat(c, .5)); box(-.1, 0, .0, .17, .13, .02, mat(c, .5), .01); tube([(.34, -.05, .05), (.34, .05, .05)], .014, mat(c, .5))


gruppe(lambda: schaufel('#ffcf3a'), 2.15, -5.25, H_(2.15, -5.25), 50); gruppe(lambda: schaufel('#e2503c'), -2.6, -5.25, H_(-2.6, -5.25), 140)


def burg():
    s = mat('#dcb87f', 1, noise=.12, noise_scale=6, bump=.4)
    ball(0, 0, -.12, .85, s, (1, 1, .28), lumpy=.12)
    for x, y, r, h in ((0, 0, .16, .5), (-.38, -.12, .11, .34), (.36, -.16, .11, .34), (-.2, .32, .1, .3), (.28, .3, .1, .3)):
        cyl(x, y, .05, r, h, s, r2=r * .82, bevel=.01, seg=24)
        for k in range(7):
            a = k * .8976; box(x + math.cos(a) * r * .74, y + math.sin(a) * r * .74, .04 + h, .05, .05, .05, s, .008, math.degrees(a))
    for a, b in (((-.38, -.12), (.36, -.16)), ((-.38, -.12), (-.2, .32)), ((.36, -.16), (.28, .3)), ((-.2, .32), (.28, .3))):
        box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .04, math.dist(a, b) - .16, .08, .2, s, .015, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])))
    box(0, -.165, .06, .1, .02, .15, mat('#8a6238', 1), .01); tube([(0, 0, .5), (0, 0, .82)], .008, '#a98a5a'); fahne(0, 0, .78, .2, .12, '#e2503c', 20, .02, dreieck=True)
    for k in range(9):
        a = k * .7 + .2; ball(math.cos(a) * .74, math.sin(a) * .74, .06, .035, mat(('#fff3e4', '#ffc9b0', '#f2a98f')[k % 3], .5), (1, .8, .6), sub=2)


gruppe(burg, -2.5, -7.1, H_(-2.5, -7.1), 15)


def ball_():
    V = []; o = ball(0, 0, .21, .21, mat('#fffaf0', .35), sub=5); me = o.data
    for c in ('#e2503c', '#ffcf3a', '#3f86c9'):
        me.materials.append(mat(c, .35))
    for p in me.polygons:
        a = math.atan2(p.center.y, p.center.x) / 6.2832 * 6 % 6; p.material_index = 0 if int(a) % 2 == 0 or abs(p.center.z) > .195 else 1 + int(a) // 2
    o.rotation_euler = (.6, .4, .3)


gruppe(ball_, 3.7, -3.3, H_(3.7, -3.3), 0)
# Badetuch mit Tasche
V = [(-.55 + 1.1 * i / 8, -.95 + 1.9 * j / 14, .014 + .012 * math.sin(i * 1.4 + j)) for j in range(15) for i in range(9)]
o = netz(V, [(j * 9 + i, j * 9 + i + 1, j * 9 + i + 10, j * 9 + i + 9) for j in range(14) for i in range(8)], [mat('#ff8a5c', .95), mat('#fff3dc', .95), mat('#59b38a', .95)], True, [(0, 0, 1, 2, 2, 1)[j % 6] for j in range(14) for i in range(8)]); o.location = (4.6, -4.6, H_(4.6, -4.6) + .01); o.rotation_euler.z = -.35; o.modifiers.new('s', 'SOLIDIFY').thickness = .012
ball(4.35, -3.75, H_(4.4, -3.8) + .17, .22, mat('#ffcf3a', .9, noise=.1), (1.2, .7, .85), lumpy=.1); tube([(4.15, -3.75, .28), (4.25, -3.78, .5), (4.5, -3.78, .5), (4.58, -3.75, .28)], .016, '#c98a3a')
r = random.Random(3)
P = [(r.gauss(.5, 9), -8.4 + r.gauss(0, .55)) for _ in range(90)] + [(r.uniform(-14, 14), r.uniform(-7.5, 5)) for _ in range(70)]
for x, y in P:                                                          # Muscheln und Kiesel, der Spurenweg bleibt frei
    if -1.0 < x < 2.6 and y > -8.2:
        continue
    ball(x, y, H_(x, y) + .006, r.uniform(.018, .045), mat(r.choice(('#fff3e4', '#ffc9b0', '#f2a98f', '#e9e2f4', '#c9b29a')), .5), (1, .8, .45), sub=2)
for _ in range(60):                                                     # Tangsaum
    x = r.gauss(0, 8); y = -8.05 + .18 * math.sin(x) + r.gauss(0, .08); a = r.uniform(0, 3); z = H_(x, y) + .012
    if -.6 < x < 1.9:
        continue
    tube([(x + math.cos(a) * t * .16 + .03 * math.sin(t * 5), y + math.sin(a) * t * .1, z + .006 * math.sin(t * 6)) for t in np.linspace(0, 1, 6)], .011, mat(r.choice(('#5f7a3f', '#7a8a45', '#4a6a45')), .7))


def treibholz():
    h = holz('#c9b294', '#9a8468', 'x', alt=.6); o = cyl(0, 0, 0, .13, 2.0, h, r2=.08, seg=14); o.rotation_euler = (0, math.radians(90), 0); o.location = (0, 0, .1)
    for a, l in ((.5, .6), (2.2, .4)):
        tube([(-.2 + a * .2, 0, .14), (-.1 + a * .3, .2, .3), (a * .3, .3, .2 + l * .5)], .035, h)


gruppe(treibholz, -6.4, -6.0, H_(-6.4, -6.0), 25)

# ---------- Duenen: Strandhafer, Lattenzaun, Buesche ----------
def wo(rng, n):
    x, y = rng.uniform(-52, 52, n * 4), rng.uniform(7.5, 34, n * 4); z = hoehe(x, y); ok = (z > .75) & (np.abs(x + .1 - .5 * np.sin(y * .25)) > 1.3); return x[ok][:n], y[ok][:n]


halme(3800, wo, hoehe, ('#a9bb5a', '#8fa84c', '#cdc870', '#7d9a4a'), (.35, .8), 7, .012)
L, Z = [], []
for a, b in ((-21, -1.9), (1.7, 23)):
    n = int((b - a) / .17); P = []
    for i in range(n):
        x = a + i * .17; y = 6.4 + .45 * math.sin(x * .33); z = H_(x, y); P.append((x, y, z)); L.append((x, y, z - .1, .075, .022, random.uniform(.85, 1.06), 0, random.uniform(-3, 3), random.uniform(-4, 4)))
    for h in (.25, .66):
        rohre([[(x, y + .02, z + h) for x, y, z in P[::4]]], .009, '#8a7a5a')
kisten(L, holz('#dcc39a', '#b2946a', 'z', alt=.5), .005)
for k, (a, d, w, h, c) in enumerate(((62, 260, 90, 26, '#8fb96a'), (92, 300, 110, 30, '#9cc476'), (125, 280, 100, 24, '#86b263'), (32, 300, 80, 26, '#9cc476'), (150, 300, 80, 28, '#8fb96a'))):   # gruenes Hinterland
    ball(math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, -4, w, mat(c, 1, noise=.15, noise_scale=.05), (1, 1, h / w), lumpy=.12, sub=5)
for a, d, w, h in ((-8, 520, 120, 34), (-174, 560, 140, 40)):           # ferne Landzungen
    ball(math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, -6, w, mat('#a3c2a8', 1, noise=.15, noise_scale=.03), (1, 1, h / w), lumpy=.18, sub=5)

# ---------- Licht ----------
S = sonne(-150, 37, 3.9, '#ffe6bd', 1.4)
bl._sun((55, 0, 130), .55, '#dfeaff', 12)
himmel([(0., '#e9f6f8'), (.07, '#cdeaf6'), (.25, '#86cbf0'), (1, '#3f9fe0')], .72, S, '#fff6d8', 10., .5)
wolken([(-64, 420, 62, 13), (-100, 460, 96, 15), (-128, 430, 54, 11), (-40, 450, 100, 12), (70, 420, 90, 14), (112, 430, 72, 12), (20, 440, 84, 12), (170, 440, 80, 12)], '#ffffff', .45, .62)
nebel('#dff0f6', .0016, 5, 70, 60, .5, 1.)

A = {'tuer': (0, 0, .12), 'du': (.05, -.55, .12), 'vorkabine': (.3, -1.9, H_(.3, -1.9)), 'gruen': (TX, TY, TZ), 'dugruen': (1.0, -12.9, H_(1.0, -12.9)), 'waerter': (-3.1, -3.0, H_(-3.1, -3.0)), 'stuhl': (SX, SY - .02, H_(SX, SY) + 1.64),
     'sitz': (.9, -4.6, H_(.9, -4.6)), 'keil': (1.5, -8.2, H_(1.5, -8.2)), 'wasser': (1, -9, WZ), 'spura': (0, -1.4, H_(0, -1.4)), 'spurb': (.8, -8.8, H_(.8, -8.8))}
print({k: tuple(round(float(q), 3) for q in v) for k, v in A.items()})
camera((4.6, -9.4, 1.7), (-.6, -.5, 1.35), 27)
render('e11_strand', 't', A)
