"""Folge 9: der Sportplatz bei Nacht. Eine Ansicht a, zwei Zustaende (erster Buchstabe der Fahrt): s_ = Spiel, vier Flutlichtmasten an, volle Raenge; r_ = nach dem Spiel, Flutlicht aus, nur die Lampe am Radstaender.
Spielfeld x -11..11, y 6..26 (wir stehen hinter dem Tor, y < 6). Tor: Linie y 6, Pfosten x -2.5 und 2.5, Latte z 2.3, Netz haengt hinten bis y 5.15 (oben y 5.45, unten y 5.1). Zweites Tor y 26.
Masten (-16, -2), (16, -2), (-16, 26), (16, 26), Lampen z 11. Raenge hinten y 30..37 und an den Seiten x -+19.5.
Bratwurststand: x 8.6..10.9, y 3.0..5.2, Theke vorn zur Schlange (x 8.6, nach -x) und zur Seite (y 3.0, nach -y), Thekenhoehe z .98, Rost auf der Theke bei (8.85, 4.1). Standuhr mit leerem Zifferblatt innen an der Rueckwand: ANKER uhr, Normale (0, -1, 0), Halbmesser .19.
Anzeigetafel ohne Zahlen: Mitte (8, 34.35, 7.6), Bildflaeche 5.4 x 2.2, schaut nach -y (ANKER tafel_ol, tafel_or, tafel_ul, tafel_ur).
Fahnenstange (12, 14). r_: Mauer der Umkleide y 3.5, Raeder y 2.45 bei x -9.85 (gruen, Wiebke) und x -7.55 (rot, DU), Lampe am Mast (-9.9, .4, 3.0); r_tot1 = r_tot mit nur noch dem roten Rad."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g2hilfe import *

W_ = getrennt(('s_tot', 's_boden', 's_tor', 's_tornah', 's_stand', 's_wurst', 'r_tot', 'r_prof', 'r_du', 'r_tot1'), lambda w: w if w == 'r_tot1' else w[0])
SPIEL, EINRAD = zustand('sr') == 's', 'r_tot1' in W_
reset(27)
fein()
WS, STAHL = mat('#fffaf0', .5), mat('#8b93b0', .45, .4)
NACHT = lambda c, k: '#%02x%02x%02x' % tuple(int(int(c[i:i + 2], 16) * k + int('2b3578'[i - 1:i + 1], 16) * (1 - k)) for i in (1, 3, 5))

# ---------- Rasen ----------
g1, g2 = ('#48a847', '#57b84f') if SPIEL else ('#3a8a52', '#43965a')
terrain(240, 240, mat('#3f8f45' if SPIEL else '#2f6b4c', .95, noise=.2, noise_scale=.5), z=-.03, res=6)
for i in range(12):                                                                # Maehstreifen im Feld, quer
    box(0, 6 + (i + .5) * 20 / 12, -.03, 24.0, 20 / 12, .031, mat((g1, g2)[i % 2], .95, noise=.12, noise_scale=2), 0)
for i in range(6):
    box(0, 6 - (i + .5) * 2.4, -.03, 24.0, 2.4, .030, mat((g2, g1)[i % 2], .95, noise=.14, noise_scale=2), 0)
HC = ('#5fc14e', '#79d25a', '#429a41') if SPIEL else ('#3f9458', '#4ba464', '#317a4c')
_weg = lambda x, y: ((x > 7.2) & (x < 12.2) & (y > 1.2) & (y < 6.4)) | ((x < -6.0) & (y > .4)) | ((x > -11) & (x < 11) & (abs(y - 6) < .06))
rasen([(-12, -4, 12.4, 12, 95), (-12, 12, 12.4, 27, 22)], lambda x, y: 0, HC, .05, _weg)
LW = mat('#ffffff', .9, emit=.12 if SPIEL else 0)


def strich(P, b=.1, zu=False, z=.022):
    F, n = [], len(P)
    for i in range(n if zu else n - 1):
        a, c = Vector(P[i]), Vector(P[(i + 1) % n])
        q = (c - a).normalized() * b / 2
        s = Vector((-q.y, q.x))
        F.append([(*(a - q - s), z), (*(c + q - s), z), (*(c + q + s), z), (*(a - q + s), z)])
    flaechen(F, LW)


kreis = lambda x, y, r, a0, a1, n=40: [(x + math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r, y + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r) for i in range(n + 1)]
strich([(-11, 6), (11, 6), (11, 26), (-11, 26)], .1, True); strich([(-11, 16), (11, 16)]); strich(kreis(0, 16, 2.8, 0, 360), .1)
for s, y in ((1, 6), (-1, 26)):
    strich([(-6, y), (-6, y + s * 4.6), (6, y + s * 4.6), (6, y)]); strich([(-3.6, y), (-3.6, y + s * 1.7), (3.6, y + s * 1.7), (3.6, y)])
    strich([(-.05, y + s * 3.2), (.05, y + s * 3.2)], .14); strich(kreis(0, y + s * 3.2, 2.4, 36 * s, 144 * s))
for x, y in ((-11, 6), (11, 6), (-11, 26), (11, 26)):
    cyl(x, y, 0, .02, 1.3, '#ffd23e', seg=10); prism([(0, 0), (.38, .13), (0, .28)], .012, mat('#ff7a2e', .8), (x, y, 1.0))


# ---------- Tore mit Netz ----------
def tor(y, s):
    """s = -1: Netz nach -y"""
    w, h = 2.5, 2.3
    for x in (-w, w):
        cyl(x, y, 0, .06, h + .06, WS, seg=24, bevel=.01)
    cyl(0, y, h, .06, 2 * w + .12, WS, rot=(0, 90, 0), seg=24).location.z = h
    ob, un = y + s * .55, y + s * .9
    for x in (-w, w):
        tube([(x, y, h), (x, ob, h), (x, un, .03), (x, y, .03)], .028, STAHL)
    tube([(-w, un, .03), (w, un, .03)], .028, STAHL)
    L, nx, d = [], 38, .13
    Q_ = lambda t: (y + s * .55 * t / .55, h) if t <= .55 else (ob + (un - ob) * (t - .55) / 2.28, h - 2.27 * (t - .55) / 2.28)      # Tuch von der Latte nach hinten und hinunter
    for i in range(nx + 1):
        x = -w + 2 * w * i / nx
        L.append([(x, *Q_(t)) for t in [k * .0943 for k in range(31)]])
    for k in range(1, 22):
        yy, z = Q_(k * d)
        n = 24
        L.append([(-w + 2 * w * i / n, yy, z - (.02 * math.sin(i / n * 9.4) ** 2 if z < h else .03 * math.sin(i / n * 3.14))) for i in range(n + 1)])
    for x in (-w, w):                                                              # Seiten
        for k in range(1, 18):
            z = k * d
            t = (h - z) / 2.27
            L.append([(x, y, z), (x, ob + (un - ob) * min(1, t), z)])
        for k in range(1, 7):
            yy = y + s * k * d
            L.append([(x, yy, .03), (x, yy, h if abs(yy - y) < .55 else max(.05, h - 2.27 * (abs(yy - y) - .55) / .35))])
    linien(L, .0065, mat('#f4f8ff', .8, emit=.1 if SPIEL else 0))


tor(6, -1); tor(26, 1)
if SPIEL:
    def ball9():
        ball(0, 0, .11, .11, mat('#fffaf0', .4), sub=5)
        ph = (1 + 5 ** .5) / 2
        for a in ((0, 1, ph), (0, -1, ph), (1, ph, 0), (-1, ph, 0), (ph, 0, 1), (-ph, 0, 1), (1, -ph, 0), (-1, -ph, 0)):
            n = Vector(a).normalized() * .094
            ball(n.x, n.y, .11 + n.z, .034, mat('#2b2f55', .5), sub=3)
    for x, y in ((3.6, 4.7), (3.95, 4.95), (3.75, 5.1)):
        bau(ball9, x, y, 0, x * 90)
    box(3.75, 4.55, 0, .7, .04, .04, STAHL, .01)

# ---------- Zuschauer ----------
JACKE = {'#e8553c': [], '#ffbf3a': [], '#3f7fd1': [], '#fff0d8': [], '#4da85c': [], '#8a5fd0': [], '#ff8a4a': [], '#2f9fb0': []}
KOPF, HAAR = {'#ffd9b3': [], '#f0b98a': [], '#b97b52': []}, {'#4a3020': [], '#e8b04a': [], '#e2453a': [], '#2f6fd6': [], '#fff0d8': [], '#8a4b2d': []}
rs = random.Random(9)
BET, BET2 = mat('#9aa0bd', .95, noise=.06), mat('#767da3', .95)


def rang(x, y, rot, L, n, voll=True):
    """Stufen mit Sitzreihen, Vorderkante im Ursprung, steigt nach +y"""
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    W = lambda u, v, z: (x + u * c - v * s, y + u * s + v * c, z)
    def f():
        box(0, -.06, 0, L, .12, 1.0, mat('#2f56a8', .7), .01); box(0, -.06, 1.0, L + .06, .18, .07, WS, .01)
        for i in range(n):
            z = .5 + i * .42
            box(0, .45 + i * .8, 0, L, .82, z, BET if i % 2 else BET2, .005)
            for k in range(int(L / .52)):
                u = -L / 2 + .3 + k * .52
                if abs(u) > .5 and rs.random() < .35:
                    box(u, .66 + i * .8, z + .3, .44, .05, .3, mat('#ff9a3e' if (k // 6 + i // 3) % 2 else '#3f7fd1', .6), .01)
        box(0, .15 + n * .8, 0, L, .16, .5 + n * .42 + 1.0, mat('#5a63a0', .85), .01); box(0, .15 + n * .8, 1.5 + n * .42, L + .1, .22, .1, WS, .02)
        for k in range(int(L / 2.6)):                                              # Bande: bunte Felder ohne Schrift
            u = -L / 2 + 1.3 + k * 2.6
            box(u, -.13, .2, 2.4, .02, .66, mat(('#ffbf3a', '#e8553c', '#fff0d8', '#4da85c', '#ff8a4a')[k % 5], .7), .005)
            for j in range(3):
                q = (k + j) % 3
                m = mat(('#2f56a8', '#e8553c', '#fff6e6')[(k + 1) % 3], .7)
                if q == 0:
                    cyl(u - .7 + j * .7, -.145, .53, .17, .012, m, rot=(90, 0, 0), seg=24)
                elif q == 1:
                    prism([(-.18, 0), (.18, 0), (0, .32)], .012, m, (u - .7 + j * .7, -.145, .38))
                else:
                    box(u - .7 + j * .7, -.145, .38, .3, .012, .3, m, .003)
    bau(f, x, y, 0, rot)
    if voll:
        for i in range(n):
            z = .5 + i * .42
            for k in range(int(L / .5)):
                if rs.random() < .07:
                    continue
                u, v = -L / 2 + .3 + k * .5 + rs.uniform(-.06, .06), .42 + i * .8 + rs.uniform(-.06, .06)
                h = z + rs.uniform(.42, .5) + (.28 if rs.random() < .14 else 0)
                JACKE[rs.choice(list(JACKE))].append(W(u, v, h)); KOPF[rs.choice(list(KOPF))].append(W(u, v - .02, h + .44))
                HAAR[rs.choice(list(HAAR))].append(W(u, v + .035, h + .5))
                if rs.random() < .12:                                              # Arme hoch
                    a = JACKE[rs.choice(list(JACKE))]
                    KOPF['#ffd9b3'] += [W(u - .26, v - .05, h + .72), W(u + .26, v - .05, h + .72)]


rang(0, 30, 0, 33, 10, SPIEL); rang(19.5, 16.5, -90, 19, 7, SPIEL); rang(-19.5, 16.5, 90, 19, 7, SPIEL)
for d, r, sc in ((JACKE, .23, (.95, .95, 1.35)), (KOPF, .165, (1, 1, 1)), (HAAR, .165, (1.02, 1.02, .8))):
    for c, L in d.items():
        tupfen(L, mat(c, .9), r, 2, sc, .06)
if SPIEL:
    for i in range(16):                                                             # Fahnen und Schals
        u, k = -15.5 + i * 2.05, rs.randrange(2, 9)
        cyl(u, 30.45 + k * .8, 1.2 + k * .42, .02, 1.7, '#fff0d8', seg=6); box(u + .42, 30.45 + k * .8, 2.3 + k * .42, .84, .02, .55, mat(('#e2453a', '#ffd23e', '#3f7fd1')[i % 3], .9), .005)

# ---------- Masten ----------
for x, y in ((-16, -2), (16, -2), (-16, 26), (16, 26)):
    def f():
        for s in (-1, 1):
            tube([(s * .4, 0, 0), (s * .16, 0, 10.4)], .06, STAHL)
        for i in range(9):
            a, b, q = .6 + i * 1.08, 1.68 + i * 1.08, lambda z: .4 - .24 * z / 10.4
            tube([(-q(a), 0, a), (q(b), 0, b)] if i % 2 else [(q(a), 0, a), (-q(b), 0, b)], .025, STAHL)
        box(0, 0, 10.1, 2.7, .16, 1.9, mat('#5a6390', .6), .03)
        for i in range(4):
            for j in range(3):
                cyl(-.96 + i * .64, -.1, 10.42 + j * .6, .23, .1, mat('#fbfdff', .4, emit=7 if SPIEL else .06), rot=(90, 0, 0), seg=24)
        box(0, 0, 0, 1.3, .8, .3, BET, .02)
    ohne_schatten(bau(f, x, y, 0, math.degrees(math.atan2(12 - y, 0 - x)) + 90))

# ---------- Anzeigetafel, Fahnenstange ----------
TX, TY, TZ = 8, 34.6, 7.6
for s in (-1, 1):
    cyl(TX + s * 2.2, TY + 4.2, 0, .14, 9, STAHL)
box(TX, TY, TZ - 1.5, 6.4, .3, 3.0, mat('#3a4488', .6), .06); box(TX, TY - .17, TZ - 1.1, 5.4, .04, 2.2, mat('#141a3c', .5, emit=.05), .01)
for i in range(13):
    for z in (-1.32, 1.3):
        ball(TX - 3.0 + i * .5, TY - .16, TZ + z, .07, mat('#ffe08a', emit=2.4 if SPIEL else .05), sub=2)
box(TX - 3.9, TY + 4.2, 0, .01, .01, .01, STAHL, 0)
for s in (-1, 1):
    tube([(TX + s * 2.2, TY + .1, TZ), (TX + s * 2.2, TY + 4.2, TZ)], .1, STAHL)
FX, FY = 12, 14
cyl(FX, FY, 0, .3, .22, WS, bevel=.03); cyl(FX, FY, .2, .075, 8.2, mat('#ffffff', .35, .1, emit=.15 if SPIEL else 0), r2=.05); ball(FX, FY, 8.5, .15, mat('#ffcf3a', .25, .6), sub=4)
tuch(lambda u, v: (FX + .08 + 2.1 * u, FY + .13 * math.sin(u * 7 + v), 6.85 + 1.35 * v - .3 * u * u + .06 * math.sin(u * 6)), 30, 12, mat('#ff8a3a', .85, emit=.1)); tuch(lambda u, v: (FX + .08 + 2.1 * u, FY - .012 + .13 * math.sin(u * 7 + .33 + v / 3), 7.3 + .45 * v - .3 * u * u + .06 * math.sin(u * 6)), 30, 4, mat('#fff6e0', .85, emit=.1))


# ---------- Bratwurststand ----------
def stand():
    x0, x1, y0, y1, h = 8.6, 10.9, 3.0, 5.2, 2.1
    ROT, CREME, HZ = mat('#e8553c', .7), mat('#fff0d0', .8), mat('#c98a4e', .6, wood=True)
    for x in (x0 + .05, x1 - .05):
        for y in (y0 + .05, y1 - .05):
            box(x, y, 0, .1, .1, h, WS, .015)
    box((x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0, .04, HZ, .005)
    IN = mat('#ffd89a', .85, noise=.04)
    box((x0 + x1) / 2, y1 - .03, .04, x1 - x0, .06, h - .04, IN, 0); box(x1 - .03, (y0 + y1) / 2, .04, .06, y1 - y0, h - .04, IN, 0)
    n = 9
    for i in range(n):                                                             # Theke: Bretter rot und creme
        m = ROT if i % 2 else CREME
        box(x0 + .06, y0 + (i + .5) * (y1 - y0) / n, .04, .07, (y1 - y0) / n - .012, .9, m, .01)
        box(x0 + (i + .5) * (x1 - x0) / n, y0 + .06, .04, (x1 - x0) / n - .012, .07, .9, m, .01)
    box(x0 + .2, (y0 + y1) / 2, .94, .56, y1 - y0 + .1, .05, HZ, .015); box((x0 + x1) / 2 + .245, y0 + .16, .94, x1 - x0 - .5, .46, .05, HZ, .015)
    # Dach mit Streifen und Volant
    zo, zu_, ub = h + .72, h + .08, .32
    A, B_ = [], []
    n = 10
    for k in range(n):                                                             # vorn und hinten entlang y geneigt nach -x
        a, b = y0 - ub + k * (y1 - y0 + 2 * ub) / n, y0 - ub + (k + 1) * (y1 - y0 + 2 * ub) / n
        T_ = A if k % 2 else B_
        T_.append([(x0 - ub - .12, a, zu_), (x0 - ub - .12, b, zu_), (x1 + .1, b, zo), (x1 + .1, a, zo)])
        T_.append([(x0 - ub - .12, a, zu_ - .13), (x0 - ub - .12, b, zu_ - .13), (x0 - ub - .12, b, zu_), (x0 - ub - .12, a, zu_)])
        T_.append([(x0 - ub - .12, a + .02, zu_ - .13), (x0 - ub - .12, (a + b) / 2, zu_ - .21), (x0 - ub - .12, b - .02, zu_ - .13)])
    flaechen(A, mat('#e8553c', .85)); flaechen(B_, mat('#fff0d0', .85))
    prism([(x0 - ub - .12, zu_ - .02), (x1 + .1, zu_ - .02), (x1 + .1, zo - .02)], .03, mat('#c9432e', .85), (0, y0 - ub, 0)); prism([(x0 - ub - .12, zu_ - .02), (x1 + .1, zu_ - .02), (x1 + .1, zo - .02)], .03, mat('#c9432e', .85), (0, y1 + ub, 0))
    box((x0 + x1) / 2 - .1, (y0 + y1) / 2, zu_ - .05, x1 - x0 + ub + .3, y1 - y0 + 2 * ub, .03, mat('#fff0d0', .9), 0)
    # Schilder
    GB = mat('#ffcf3a', .6, emit=.25)
    bau(lambda: (box(0, 0, 0, 2.1, .07, .42, GB, .05), text('Bratwurst', 0, -.045, .21, .38, '#b3341f', extrude=.008, font='Baloo2-ExtraBold.ttf')), x0 - ub - .2, (y0 + y1) / 2, zu_ - .01, -90)
    bau(lambda: (box(0, 0, 0, 1.45, .07, .4, GB, .05), text('Pommes', 0, -.045, .2, .35, '#b3341f', extrude=.008, font='Baloo2-ExtraBold.ttf')), 9.9, y0 - ub - .06, zu_ - .01, 0)
    # Rost, Fritteuse, Flaschen, Pappen, Tueten
    Z = .99
    box(8.88, 4.35, Z, .5, .86, .13, mat('#3a3f55', .5, .3), .02); box(8.88, 4.35, Z + .13, .42, .78, .012, mat('#ff6a2a', .8, emit=1.6), 0)
    for i in range(15):
        cyl(8.88, 3.98 + i * .053, Z + .15, .006, .46, mat('#aab0c4', .3, .7), rot=(0, 90, 0), seg=8).location.z = Z + .155
    for i, (y, c, c2) in enumerate(((3.62, '#e2453a', '#fff6e0'), (3.73, '#ffcf3a', '#e8553c'))):
        cyl(8.72, y, Z, .042, .15, mat(c, .4), bevel=.01); cyl(8.72, y, Z + .15, .03, .05, mat(c2, .4), r2=.006)
    for i in range(6):
        box(8.98, 3.55 + i * .0, Z + i * .012, .16, .26, .01, mat('#fff6e0', .9), .002, i * 3)
    for i in range(7):                                                             # Pommestueten auf der Seitentheke
        x = 9.45 + i * .19
        cyl(x, y0 + .14, Z, .042, .13, mat('#e8553c' if i % 2 else '#fff6e0', .8), r2=.066, seg=20)
        for k in range(9):
            o = box(x + rs.uniform(-.045, .045), y0 + .14 + rs.uniform(-.045, .045), Z + .08, .014, .014, rs.uniform(.09, .13), mat('#ffce4a', .7), .003); o.rotation_euler = (rs.uniform(-.25, .25), rs.uniform(-.25, .25), 0)
    box(10.55, 4.5, .04, .55, 1.0, .9, mat('#c9cfe0', .35, .5), .03); box(10.55, 4.5, .94, .45, .8, .03, mat('#e0a030', .3), .005)
    for z in (1.35, 1.8):
        box(10.72, 4.1, z, .26, 1.9, .04, HZ, .008); 
        for i in range(7):
            cyl(10.72, 3.3 + i * .27, z + .04, .06, .2, mat(('#e8553c', '#ffbf3a', '#4da85c', '#3f7fd1')[i % 4], .5), bevel=.01, seg=18)
    for i in range(11):                                                            # Lichterkette
        for P in ((x0 - ub - .1, y0 - ub + .1 + i * .26, zu_ - .24), (x0 - ub + .1 + i * .28, y0 - ub, zu_ - .1)):
            o = ball(*P, .04, mat('#ffe2a0', emit=2.6), sub=2); o.visible_shadow = False
    # Laterne innen
    ball(9.6, 4.1, h - .14, .1, mat('#fff0c8', emit=2), sub=3).visible_shadow = False
    cyl(10.35, 2.45, 0, .2, .62, mat('#3f8f88', .6), r2=.22, bevel=.02); cyl(10.35, 2.45, .62, .235, .06, mat('#ffbf3a', .6), bevel=.02)


UHR = (8.98, 5.13, 1.75)
if SPIEL:
    pfl = leihen({**globals(), 'box': box}, 'bushalt', ['_mesh', 'paving'])['paving']
    pfl(7.2, 1.2, 12.2, 6.4, .5, .5, ('#c9b490', '#bfa884', '#d3c09e'), .034, jitter=.004, joint='#8d7a68')
    stand()
    bau(lambda: zifferblatt(.19, '#e8553c', .15), *UHR)
    area(9.6, 4.1, 1.98, 1.0, 34, '#ffe2b4'); area(8.0, 3.6, 2.3, .8, 20, '#ffe2b4')

# ---------- Umkleide mit Radstaender ----------
def umkleide9():
    pu, tk = mat('#f2dcae', .85, noise=.07, noise_scale=1.5), mat('#3f8f88', .6, noise=.05)
    box(-9.8, 5.25, 0, 6.4, 3.5, 2.75, pu, .03); box(-9.8, 3.48, 0, 6.44, .1, .4, mat('#c98f62', .9, noise=.12), .015)
    box(-9.8, 5.2, 2.72, 6.8, 3.95, .2, mat('#cf5638', .8, noise=.12), .03); box(-9.8, 3.24, 2.68, 6.84, .08, .26, WS, .02)
    box(-11.6, 3.47, 0, 1.16, .12, 2.16, WS, .02); box(-11.6, 3.42, .03, .98, .1, 2.02, tk, .015)
    for z in (.2, 1.12):
        box(-11.6, 3.36, z, .7, .03, .8, mat('#4fa39b', .6), .012)
    tube([(-11.2, 3.36, 1.0), (-11.2, 3.29, 1.0), (-11.33, 3.28, 1.0)], .014, mat('#e2ab3c', .3, .7))
    box(-11.6, 3.43, 2.24, 1.5, .06, .32, mat('#2f7f78', .5), .02); text('Umkleide', -11.6, 3.39, 2.4, .25, '#fff8e6', extrude=.006)
    for x in (-9.45, -7.55):
        bl.window(x, 3.48, 1.4, 1.05, .72, frame='#fffaf0', glass='#3a4a8c', cross=False); box(x, 3.43, 1.4, .05, .08, .72, '#fffaf0', .01)
    tube([(-6.72, 3.4, 2.7), (-6.72, 3.4, .1), (-6.72, 3.22, .04)], .045, mat('#8a7f7a', .5))
    bau(lambda: picture(0, 0, 0, .7, .9, '#ffd98a', '#3faa58', frame='#c98748'), -8.5, 3.48, 1.25)


umkleide9()
pf2 = leihen({**globals(), 'box': box}, 'bushalt', ['_mesh', 'paving'])['paving']
pf2(-13.0, .5, -6.0, 3.5, .5, .5, ('#c9b490', '#bfa884', '#d3c09e'), .034, jitter=.004, joint='#8d7a68')
for i in range(7):
    x = -10.35 + i * .56
    tube([(x, 2.85, 0), (x, 2.85, .5), (x, 2.9, .58), (x, 3.2, .58), (x, 3.25, .5), (x, 3.25, 0)], .02, STAHL)
tube([(-10.5, 3.25, .06), (-6.85, 3.25, .06)], .025, STAHL); tube([(-10.5, 2.85, .06), (-6.85, 2.85, .06)], .025, STAHL)
if not EINRAD:
    fahrrad(-9.85, 2.42, 84, '#3faa58')
fahrrad(-7.55, 2.42, 95, '#e8553c')
cyl(-9.9, .4, 0, .1, .3, STAHL, r2=.07); cyl(-9.9, .4, .2, .045, 2.75, STAHL); tube([(-9.9, .4, 2.9), (-9.88, .42, 3.05), (-9.78, .5, 3.12), (-9.66, .6, 3.08)], .03, STAHL)
cyl(-9.6, .66, 2.98, .2, .1, mat('#3a4488', .5), r2=.07); LB = ball(-9.6, .66, 2.96, .1, mat('#fff0c0', emit=.3 if SPIEL else 9), (1, 1, .7), sub=4); LB.visible_shadow = False
for x, y, r in ((-12.6, 2.9, .5), (-6.15, 3.9, .45), (-13.3, 1.8, .6)):
    bush(x, y, r, '#4a9a52' if SPIEL else '#3a7a58', 6)

# ---------- ringsum ----------
for x0, y0, x1, y1 in ((13.6, 5.8, 13.6, -9), (-14.4, 5.8, -14.4, -9)):
    hedge(x0, y0, x1, y1, 1.3, .7, '#3f8a4a' if SPIEL else '#2f6350')
FERN = []
HP = ((27, 3, -90), (28, 11.5, -90), (27, -6, -90), (-27, 4, 90), (-28, 12.5, 90), (-27, -5, 90), (-34, 24, 60), (34, 24, -60), (-24, 40, 30), (25, 43, -30), (-8, 47, 0), (12, 49, 0))
for i, (x, y, r) in enumerate(HP):
    w_, d_ = [('#f0cf9c', '#b8573f'), ('#b9cfe0', '#8f4a5a'), ('#f0b8a0', '#a84a35')][i % 3]
    FERN += haus(x, y, r, 7, 6, 5, NACHT(w_, .55), NACHT(d_, .5), -.05, cols=3, lit=.55)
rb = random.Random(3)
for i in range(26):
    a = math.radians(-35 + i * 10)
    q = 23.5 + rb.uniform(0, 3)
    x, y = math.cos(a) * q * 1.05, 12 + math.sin(a) * q * 1.12
    if (abs(x) < 18 and 28 < y < 40) or (abs(x) < 28.5 and 14 < y < 27 and abs(x) > 17):
        q = 34; x, y = math.cos(a) * q, 14 + math.sin(a) * q
    if min(math.dist((x, y), h_[:2]) for h_ in HP) < 6.2:
        continue
    FERN += baum9(x, y, 5.6 + rb.uniform(-.6, 1.2), 1.7, ('#2f7a5a', '#3a8a62', '#276850'), ('#286a50', '#23604a'), .55, .2)
ohne_schatten(FERN)
huegelring(60, 110, 15, mat('#2f3f7c', 1), 3, -.3)
st = random.Random(11)
S_ = [[], [], []]
for i in range(420):
    a, e = st.uniform(-.7, 3.85), math.asin(st.uniform(.1, .95))
    S_[i % 3].append((math.cos(a) * math.cos(e) * 190, math.sin(a) * math.cos(e) * 190, math.sin(e) * 190))
for L, r in zip(S_, (.13, .2, .32)):
    o = tupfen(L, mat('#fff8dc', emit=2.4), r, 1); o.visible_diffuse = o.visible_shadow = False
o = ball(-62, 150, 78, 7, mat('#fff3c4', emit=1.7), sub=5); o.visible_shadow = o.visible_diffuse = False
for a, b in ((.3, .2), (-.35, -.15), (.05, -.5)):
    q = ball(-62 + a * 7, 150 - 6.6, 78 + b * 7, 1.1, mat('#f0dca0', emit=1.4), (1, .15, 1), sub=3); q.visible_shadow = q.visible_diffuse = False

# ---------- Licht ----------
himmelrund([(0, '#5a5fa8'), (.12, '#4a4f93'), (.45, '#2f3678'), (1, '#232a5e')], 1.15 if SPIEL else 1.3)
if SPIEL:
    for (x, y), p in (((-16, -2), 1.75), ((16, -2), 1.45), ((-16, 26), 1.0), ((16, 26), 1.0)):
        bl._sun((0, 0, 0), p, '#f2f6ff', 1.2)
        q = [o for o in bpy.context.scene.objects if o.type == 'LIGHT'][-1]
        q.rotation_euler = Vector((0 - x, 9 - y, -14)).to_track_quat('-Z', 'Y').to_euler()
    EXP = .0
else:
    area(-9.6, .66, 2.9, .35, 62, '#ffd58e'); point(-9.4, .3, 2.6, 28, '#ffd58e', .2)
    area(-4, -7, 7, 7, 160, '#7f93ff')
    EXP = .12
tx, tz = 2.7, 1.1
camera((-4.5, -6.5, 2.6), (1.0, 9, 1.6), 24)
render('e9_sportnacht', 'a', {'du': (.2, 1.6, 0), 'dunetz': (-.7, 4.7, 0), 'wiebke': (.3, 6.9, 0), 'duwurst': (8.0, 3.4, 0), 'becker': (9.4, 4.6, .04), 'rost': (8.88, 4.35, 1.15), 'uhr': (UHR[0], UHR[1] - .07, UHR[2]),
                              'tafel': (TX, TY - .2, TZ), 'tafel_ol': (TX - tx, TY - .2, TZ + tz), 'tafel_or': (TX + tx, TY - .2, TZ + tz), 'tafel_ul': (TX - tx, TY - .2, TZ - tz), 'tafel_ur': (TX + tx, TY - .2, TZ - tz),
                              'r_wiebke': (-9.15, 1.4, 0), 'r_du': (-8.25, 1.4, 0), 'r_lampe': (-9.6, .66, 2.9), 'rad_wiebke': (-9.85, 2.42, 0), 'rad_du': (-7.55, 2.42, 0), 'fahne': (12, 14, 0)}, exposure=EXP)
