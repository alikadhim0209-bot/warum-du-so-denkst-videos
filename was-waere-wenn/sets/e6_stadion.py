"""Fussballstadion (Folge 6), das Haus steht auf dem Mittelkreis. Nullpunkt = Tuerschwelle.
Spielfeld x -47.4..48.6, y -20.5..27.5, Anstosspunkt (.6, 3.5) unter dem Haus. Raenge ringsum in zwei Etagen bis z 20, oberste Reihe bei der Kamera (18, -46, 19).
Anzeigetafel hinten links: Mitte (-22, 42, 20), 16 x 7 m, genau auf die Kamera tafel gedreht, Schrift kommt spaeter in 2D darauf (Ecken: tafel_ol, tafel_or, tafel_ur, tafel_ul).
Ansichten: m Morgen, leer. a Abend, volle Raenge, Flutlicht, Kuechenfenster offen. o Abend, voll, OHNE Haus, sauberes helles Viereck.
Das Publikum sind bunte Tupfen mit Muetzen, keine Figuren. Lieferschein, Ball, Spieler sind Requisiten."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import numpy as np
import e6_haus_bau as H
from e6_haus_bau import mesh, tint, tupfen, gruppe

MX, MY, FX, FY, ECK = .6, 3.5, 48, 24, 7.0
UNTEN = [(5.0 + i * .8, 1.2 + i * .44) for i in range(14)]                         # (Abstand vom Feld, Stufenhoehe)
OBEN = [(17.6 + i * .8, 9.5 + i * .76) for i in range(14)]
GANG = 12                                                                          # alle 12 m eine Treppe


def bahn(d, schritt=1.0):
    """Punkte (x, y, nx, ny, s) laengs um das Feld im Abstand d, abgerundete Ecken. s laeuft ueberall gleich (Bloecke liegen uebereinander)."""
    P = []
    r = ECK + d
    a, b = FX - ECK, FY - ECK
    s = 0
    for (x0, y0, dx, dy, L), (cx, cy, w0) in zip(((-a, -FY - d, 1, 0, 2 * a), (FX + d, -b, 0, 1, 2 * b), (a, FY + d, -1, 0, 2 * a), (-FX - d, b, 0, -1, 2 * b)),
                                                 ((a, -b, -90), (a, b, 0), (-a, b, 90), (-a, -b, 180))):
        n = max(1, int(L / schritt))
        for i in range(n):
            P.append((MX + x0 + dx * L * i / n, MY + y0 + dy * L * i / n, dy, -dx, s + L * i / n))
        s += L
        n = max(2, int(r * 1.571 / schritt))
        for i in range(n):
            w = math.radians(w0 + 90 * i / n)
            P.append((MX + cx + math.cos(w) * r, MY + cy + math.sin(w) * r, math.cos(w), math.sin(w), s + 20 * i / n))
        s += 20
    return P


def band(d0, z0, d1, z1, m, n=1.2, name='rang'):
    """Flaeche zwischen zwei Umlaufbahnen (Tritt, Setzstufe, Wand)."""
    p = bahn(0, n)
    V = []
    for x, y, nx, ny, s in p:
        V += [(x + nx * d0, y + ny * d0, z0), (x + nx * d1, y + ny * d1, z1)]
    k = len(p)
    return mesh(V, [(2 * i, 2 * i + 1, (2 * i + 3) % (2 * k), (2 * i + 2) % (2 * k)) for i in range(k)], m, name)


SITZ = ('#e8553c', '#fff0d8', '#3f9f98', '#ffb52e')
JACKE = ('#e2453a', '#3f7fd1', '#ffd23e', '#5fae6a', '#fff0d8', '#8a5fd0', '#ff8a5c', '#2f3f7a')
MUETZE = ('#d8342c', '#f6f2ea', '#2f56a8', '#6a4a30', '#3a2a24', '#e8b84a')


def raenge(voll):
    beton, beton2 = mat('#c9c2b8', .95, noise=.08, noise_scale=.6), mat('#a9a39c', .95)
    for R in (UNTEN, OBEN):
        for i, (d, z) in enumerate(R):
            band(d, z, d + .8, z, beton)
            band(d, z - (.44 if R is UNTEN else .76) if i else (.0 if R is UNTEN else 7.6), d, z, beton2)
    d, z = UNTEN[-1]
    band(d + .8, z, 17.6, z, beton)
    band(17.58, z, 17.58, 9.55, mat('#3f7f9a', .8, noise=.05))                      # Wand unter dem Oberrang
    band(17.45, 9.5, 17.45, 10.4, mat('#ff9a2e', .6)); band(17.45, 10.4, 17.62, 10.4, mat('#fff0d8', .6))
    d, z = OBEN[-1]
    band(d + .8, z, d + 2.2, z, beton); band(d + 2.2, z, d + 2.2, z + 2.6, mat('#3f7f9a', .8)); band(d + 2.2, z + 2.6, d + 2.5, z + 2.6, '#fff0d8')
    band(d + 2.5, -1, d + 2.5, z + 2.6, mat('#c9b48c', .9))                          # Aussenwand
    band(4.9, .0, 4.9, 1.25, mat('#2f56a8', .7)); band(4.9, 1.25, 5.05, 1.25, '#fff0d8')
    # Sitze: Lehne und Sitzflaeche, nach Bloecken gefaerbt
    rs = np.random.RandomState(4)
    S = {c: ([], []) for c in SITZ}
    K = {c: [] for c in JACKE}; M_ = {c: [] for c in MUETZE}; KO = []; NK = {c: [] for c in JACKE}; NM = {c: [] for c in MUETZE}; NKO = []
    P = bahn(0, .58)
    B_ = {d: bahn(d + .42, .58) for R in (UNTEN, OBEN) for d, z in R}                  # je Reihe eigene Sitze, damit die Ecken voll sind
    for R, oben in ((UNTEN, 0), (OBEN, 1)):
        for i, (d, z) in enumerate(R):
            for X, Y, nx, ny, s in B_[d]:
                if s % GANG < 1.1 or (oben and i < 2 and s % 36 < 5):
                    continue
                tx, ty = -ny, nx
                c = SITZ[int(s // GANG) % 4 if not (i % 7 == 3) else 1]
                b, h = .24, .42
                V, F = S[c]
                j = len(V)
                V += [(X - tx * b, Y - ty * b, z + h), (X + tx * b, Y + ty * b, z + h), (X + tx * b + nx * .3, Y + ty * b + ny * .3, z + h), (X - tx * b + nx * .3, Y - ty * b + ny * .3, z + h),
                      (X - tx * b + nx * .34, Y - ty * b + ny * .34, z + h + .4), (X + tx * b + nx * .34, Y + ty * b + ny * .34, z + h + .4)]
                F += [(j, j + 1, j + 2, j + 3), (j + 3, j + 2, j + 5, j + 4)]
                if voll and rs.rand() < .94:
                    u, w = rs.uniform(-.05, .05, 2)
                    X, Y = X + u + nx * .12, Y + w + ny * .12
                    k, mm = JACKE[rs.choice(8, p=[.3, .12, .1, .09, .16, .08, .08, .07])], MUETZE[rs.randint(6)]
                    hh = z + .72 + rs.uniform(-.04, .05) + (.34 if rs.rand() < .12 else 0)
                    nah = Y < -36 and abs(X - 17) < 13
                    (NK if nah else K)[k].append((X, Y, hh)); (NKO if nah else KO).append((X, Y, hh + .46)); (NM if nah else M_)[mm].append((X + nx * .035, Y + ny * .035, hh + .54))
    for c, (V, F) in S.items():
        mesh(V, F, mat(c, .6), 'sitze')
    if voll:
        for sub, a, b, c_ in ((1, K, KO, M_), (3, NK, NKO, NM)):
            for c, L in a.items():
                tupfen(L, mat(c, .9), .25, sub, (.95, .95, 1.35), .08, 'publikum')
            tupfen(b, mat('#fff0e2', .8), .175, sub, name='publikum')
            for c, L in c_.items():
                tupfen(L, mat(c, .95), .17, sub, (1.03, 1.03, .78), name='publikum')
        for i in range(70):                                                        # Fahnen
            R = (UNTEN, OBEN)[i % 2]
            d, z = R[int(rs.randint(2, 13))]
            x, y, nx, ny, s = P[int(rs.randint(len(P)))]
            if y < -20 and abs(x - 17) < 16:
                continue
            x, y = x + nx * (d + .5), y + ny * (d + .5)
            cyl(x, y, z + 1.0, .025, 1.9, '#fff0d8', seg=6)
            box(x + .55, y, z + 2.15, 1.1, .03, .72, mat(('#e2453a', '#fff0d8', '#ffd23e')[i % 3], .9), .005, float(rs.uniform(-25, 25)))


def feld(haus):
    terrain(500, 500, mat('#9ab98a', .95), z=-.6, res=4)
    box(MX, MY, -.5, 2 * FX + 11, 2 * FY + 11, .485, mat('#c9674a', .95, noise=.06, noise_scale=1.5), 0)          # rote Laufflaeche ringsum
    box(MX, MY, -.4, 2 * FX + 3, 2 * FY + 3, .392, mat('#5fb03e', .95, noise=.12, noise_scale=2), 0)
    for i in range(16):                                                            # Maehstreifen
        x0 = MX - FX + i * 6
        box(x0 + 3, MY, -.2, 6, 2 * FY, .2, mat('#7cc851' if i % 2 else '#64b440', .95, noise=.1, noise_scale=3), 0)
    w = mat('#fffdf2', .9, noise=.05)
    R = [(MX, MY - FY, 2 * FX, .13), (MX, MY + FY, 2 * FX, .13), (MX - FX, MY, .13, 2 * FY), (MX + FX, MY, .13, 2 * FY), (MX, MY, .13, 2 * FY)]
    for s in (-1, 1):
        for a, b in ((16.5, 20), (5.5, 9)):
            R += [(MX + s * (FX - a), MY, .13, 2 * b), (MX + s * (FX - a / 2), MY - b, a, .13), (MX + s * (FX - a / 2), MY + b, a, .13)]
    for x, y, a, b in R:
        mesh([(x - a / 2, y - b / 2, .005), (x + a / 2, y - b / 2, .005), (x + a / 2, y + b / 2, .005), (x - a / 2, y + b / 2, .005)], [(0, 1, 2, 3)], w, 'linie')
    H.kreisring(MX, MY, 9.08, 9.22, w, .0055, n=200)
    for s in (-1, 1):                                                              # Tore
        x = MX + s * FX
        for y in (-3.66, 3.66):
            cyl(x, MY + y, 0, .06, 2.44, '#ffffff'); tube([(x, MY + y, 2.44), (x + s * 1.6, MY + y, 1.9), (x + s * 2, MY + y, 0)], .025, '#e8ecf2')
        tube([(x, MY - 3.7, 2.44), (x, MY + 3.7, 2.44)], .06, '#ffffff')
        H.lines3d([[(x + s * 1.9, MY - 3.66 + i * .4, 0), (x + s * 1.5, MY - 3.66 + i * .4, 1.95), (x, MY - 3.66 + i * .4, 2.42)] for i in range(19)] + [[(x + s * (1.9 - .1 * j), MY - 3.66, .4 * j), (x + s * (1.9 - .1 * j), MY + 3.66, .4 * j)] for j in range(5)], .01, '#f6f8ff')
        for y in (-FY, FY):
            cyl(x, MY + y, 0, .025, 1.5, '#ffd23e'); prism([(0, 0), (.45, .15), (0, .3)], .02, '#e2453a', (x, MY + y, 1.18))
    # Banden mit einfachen Mustern (keine Marken)
    B = ('#ff9a2e', '#3f9f98', '#fff0d8', '#2f6fd6', '#e2453a')
    for i in range(17):
        for y, r in ((MY - FY - 2.6, 180), (MY + FY + 2.6, 0)):
            x = MX - FX + 3 + i * 5.7
            if r == 180 and abs(x - 15.5) < 3.2:                                     # Luecke, durch die die Spuren hinausfuehren
                continue
            c = B[i % 5]
            gruppe(lambda: (box(0, 0, 0, 5.6, .1, .95, mat(c, .6), .02),) + tuple(ball(-1.8 + k * 1.2, -.055, .47, .22, mat(B[(i + 2) % 5], .6), scale=(1, .1, 1), sub=2) for k in range(4)), x, y, 0, r)
    for i in range(8):
        for s in (-1, 1):
            c = B[(i + 1) % 5]
            gruppe(lambda: (box(0, 0, 0, 5.6, .1, .95, mat(c, .6), .02),) + tuple(ball(-1.8 + k * 1.2, -.055, .47, .22, mat(B[(i + 3) % 5], .6), scale=(1, .1, 1), sub=2) for k in range(4)), MX + s * (FX + 2.6), MY - 20 + i * 5.7, 0, 90 if s > 0 else -90)
    # Rollrasen rechts vor dem Haus: frische Bahnen mit Fugen, eine Ecke rollt sich auf
    for i in range(6):
        for j in range(3):
            a, b = 1.9 - 1.6 + i * 1.2, -.62 - j * 2.0
            if -1.6 < a < 1.45 and j == 0:
                continue
            mesh([(a - .585, b - .97, .003), (a + .585, b - .97, .003), (a + .585, b + (.97 if j else .5), .003), (a - .585, b + (.97 if j else .5), .003)], [(0, 1, 2, 3)],
                 mat(('#74c24a', '#86d05a', '#6ab944')[(i * 2 + j) % 3], .95, noise=.14, noise_scale=6), 'rolle')
    erde = mat('#6a4a30', .97)
    for i in range(7):
        x = .9 + i * 1.2 - 1.2
        mesh([(x - .02, -5.6, .004), (x + .02, -5.6, .004), (x + .02, -.12, .004), (x - .02, -.12, .004)], [(0, 1, 2, 3)], erde, 'fuge')
    for y in (-1.62, -3.62, -5.62):
        mesh([(-.3, y - .02, .0045), (7, y - .02, .0045), (7, y + .02, .0045), (-.3, y + .02, .0045)], [(0, 1, 2, 3)], erde, 'fuge')
        for i in range(40):                                                        # leicht hochstehende Kante
            x = -.3 + i * .185
            if not any(abs(x - s) < .3 for s in (1.6, 3.6)):
                ball(x, y + .035, .0, .055, mat('#7cc851', .95, noise=.2, noise_scale=8), scale=(1.8, .6, .55), lumpy=.2, sub=2)
    cyl(5.75, -1.62, .1, .13, 1.1, mat('#6ab944', .95, noise=.2, noise_scale=8), rot=(0, 90, 0), bevel=.02).location = (5.75, -1.72, .13)
    cyl(5.75, 0, 0, .05, 1.12, erde, rot=(0, 90, 0)).location = (5.75, -1.72, .13)
    # Halme rund ums Haus
    for c in ('#6cbd38', '#97d64c', '#4fa233'):
        V, F = [], []
        while len(F) < 9000:
            x, y = random.uniform(-9, 10), random.uniform(-9, .3 if haus else 8)
            if (H.HL < x < H.HR and y > -.02) or (abs(x) < 1.45 and y > -1.1) or any(abs(x - s) < .3 for s in (1.6, 3.6)):
                continue
            q, k, b = random.uniform(.02, .055), len(V), random.random() * 6.28
            V += [(x - math.cos(b) * .009, y - math.sin(b) * .009, 0), (x + math.cos(b) * .009, y + math.sin(b) * .009, 0), (x + random.uniform(-.02, .02), y + random.uniform(-.02, .02), q)]
            F.append((k, k + 1, k + 2))
        mesh(V, F, mat(c, .9), 'lawn')


TX, TY, TZ, TW = -22, 42, 20, math.degrees(math.atan2(18.5, 58))


def tafel(an):
    def f():
        d = mat('#2a2f4a', .7)
        box(0, .35, -3.9, 17, .7, 7.8, d, .12)
        box(0, -.02, -3.5, 16, .06, 7, mat('#101428', .6, emit=.12 if an else 0), 0)
        for s in (-1, 1):
            box(s * 8.25, -.05, -3.75, .3, .14, 7.5, mat('#ff9a2e', .5), .03); box(0, -.05, 3.5 if s > 0 else -3.8, 16.8, .14, .3, mat('#ff9a2e', .5), .03)
            box(s * 5.4, 1.0, -20, .8, .8, 17.5, mat('#8b93a8', .6), .05)
        for i in range(9):
            box(-7 + i * 1.75, -.1, 3.95, .5, .5, .3, mat('#fff6d8', .5, emit=6 if an else .3), .04)
        cyl(0, .3, 4.3, .9, .5, d, rot=(90, 0, 0), bevel=.05).location.z = 4.9
        cyl(0, 0, 4.3, .75, .1, mat('#fff0d8', .5, emit=.6 if an else .1), rot=(90, 0, 0)).location.z = 4.9
        box(0, -.08, 4.88, .08, .05, .6, '#2a2f4a', .01); box(.2, -.08, 4.86, .45, .05, .08, '#2a2f4a', .01)
    gruppe(f, TX, TY, TZ, TW)


def masten(an):
    for x, y in ((-37, 58), (38, 58), (-37, -52), (52, -50), (-84, 30), (85, 30)):
        L = math.hypot(x - MX, y - MY)
        def f():
            for s in (-1, 1):
                tube([(s * 1.1, 0, 0), (s * .45, 0, 31)], .17, mat('#8b93a8', .5, .3))
            for i in range(13):
                z = 2 + i * 2.3
                q = 1.1 - .65 * z / 31
                tube([(-q, 0, z), (q - .04, 0, z + 2.3)], .06, mat('#8b93a8', .5, .3))
            box(0, 0, 30.6, 7.4, .35, 4.6, mat('#5a6078', .6), .08)
            for i in range(5):
                for j in range(3):
                    cyl(-2.8 + i * 1.4, -.25, 0, .56, .2, mat('#f4f8ff', .4, emit=9 if an else .5), rot=(90, 0, 0)).location.z = 31.5 + j * 1.4
        gruppe(f, x, y, 0, math.degrees(math.atan2(y - MY, x - MX)) - 90)


WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
_w = math.radians(TW)
A = {'lieferschein': (3.4, -1.1, 0), 'mattikniet': (2.4, -.9, 0), 'schiri': (.75, -1.15, 0), 'schuss': (-3.5, -9, 0), 'ole': (.3, -3.2, 0), 'tafel': (TX, TY, TZ), 'oben': (18, -46, 17.4)}
for i in range(8):
    a = math.radians(180 + i * 180 / 7)
    A['spieler%d' % (i + 1)] = (round(.6 + 6 * math.cos(a), 2), round(-2 + 6 * math.sin(a), 2), 0)
for n, s, z in (('ol', -8, 3.5), ('or', 8, 3.5), ('ur', 8, -3.5), ('ul', -8, -3.5)):
    A['tafel_' + n] = (round(TX + s * math.cos(_w) + .06 * math.sin(_w), 3), round(TY + s * math.sin(_w) - .06 * math.cos(_w), 3), TZ + z)
for v in ('m', 'a', 'o'):
    if WANT and v != WANT:
        continue
    reset(8)
    ABEND = v != 'm'
    raenge(ABEND)
    feld(v != 'o')
    tafel(ABEND)
    masten(ABEND)
    H.spur([(2.6, -.12), (2.6, -13), (2.75, -15), (3.3, -17), (4.4, -18.9), (6.1, -20.4), (8.3, -21.5), (10.8, -22.2), (13.2, -23.2), (15.5, -25.2)], boden='#6a4a30', rand='#7d6238')
    if v == 'o':
        H.viereck('#a4e07c')
    else:
        H.haus(fenster='licht' if ABEND else 'tag', matti='zu')
    if ABEND:
        light_day(sun=(48, 0, -36), power=2.9, sky='#1c2464', sky2='#5a5aa8', ambient=.62, warm='#f4f8ff', soft=1.0)
        bl._sun((50, 0, 40), 1.0, '#f4f8ff', 1.0); bl._sun((52, 0, 160), .8, '#f4f8ff', 1.0)
    else:
        H.wolken([(105, 220, 66, 6), (62, 220, 74, 5), (125, 220, 90, 5)])
        light_day(sun=(56, 0, -46), power=3.1, sky='#7cbcf0', sky2='#e2eefc', ambient=.74, warm='#fff0dc', soft=1.6)
    camera(*H.KAM['tot'][0])
    render('e6_stadion', v, {**H.ANKER, **A}, exposure=-.1 if v == 'm' else -.05)
