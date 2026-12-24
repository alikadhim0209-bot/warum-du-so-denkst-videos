"""Folge 10: kleiner Bahnhof am Tag. Umbau von sets/bahnsteig.py (bleibt unveraendert, wird geladen und an wenigen Stellen ersetzt). Nur Ansicht a.
Welt: Bahnsteig x -30..30, y -5.2..1.2 (Kante 1.2), z 0, Gleis dahinter (Schienen y 2.18 und 3.62, z -.8), frei fuer den Zug als Requisite. Dach auf Saeulen (y -2.6, x -11, -6.2, -1.4, 3.4, 8.4, 13.2), Vorderkante y .1, z 3.3.
Klapptafel leer: Mitte (-1.6, -.2, 2.7), Schauseite y -.29, 2,1 x .66 m. Bahnhofsuhr leer: (-3.6, -.4, 2.8), Zifferblatt y -.49, r .34. Fahrplansaeule rund (2.2, .2), r .27, 2,2 m hoch.
Laden rechts: Front y -1.4, x 5.2..8.0, Tuer Mitte x 5.95 (.86 breit), Schlitz z .95, davor Koerbe. Boden hell. Fahrten und Standorte: sets/fahrten/e10_bahnhof.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bahnsteig.py')).read()
_s = _s[:_s.index('light_day(')]
for _a, _b in (("reset(17)\n", "reset(17)\nfein()\n"), ("from bl import *\nimport bl\n", "from e10_g1hilfe import *\n"),
               ("mat('#d8cdbb', .9, noise=.12, noise_scale=2)", "mat('#f0e5d0', .85, noise=.06, noise_scale=2)"), ("mat('#cfc2ae', .9, noise=.1)", "mat('#e3d4b8', .85, noise=.07)"),
               ("mat('#f4f1e6', .8)", "mat('#fffdf4', .8)"),
               ("for x in (-9, -3, 3, 9):", "for x in (-11, -6.2, -1.4, 3.4, 8.4, 13.2):"),
               ("box(0, -2.6, 3.3, 26, 4.2, .12, mat('#e8dcc2', .8), .03); box(0, -.52, 3.22, 26, .08, .28, mat('#e8553c', .6), .02)",
                "box(1, -2.3, 3.3, 28, 4.8, .12, mat('#f3e8d0', .8), .03); box(1, .12, 3.22, 28, .08, .28, mat('#d9604a', .6), .02); box(1, -4.72, 3.22, 28, .08, .28, mat('#d9604a', .6), .02)"),
               ("box(0, -.7, 2.28, 2.3, .1, .62, mat('#2f56a8', .5), .03); text('GLEIS 2', 0, -.77, 2.6, .4, '#ffffff', extrude=.01)", ""),
               ("for s in (-1, 1):\n    tube([(s * .9, -.7, 2.88), (s * .9, -.7, 3.3)], .02, '#3b3f55')", ""),
               ("for x in (-4.5, 6):\n    box(x, 1.02 - 3.7, 2.35, 1.9, .1, .5, mat('#2f56a8', .5), .03)", ""),
               ("o = cyl(-1.9, -1.0, 2.75", "o = cyl(.6, -1.0, 2.75"), ("tube([(-1.9, -1.0, 2.9), (-1.85, -.95, 3.3)]", "tube([(.6, -1.0, 2.9), (.65, -.95, 3.3)]"),
               ("bench(-5.2, -1.6, 0, '#b5703a'); bench(4.6, -1.6, 0, '#b5703a')", "bench(-6.4, -.9, 0, '#b5703a'); bench(10.6, -1.5, 0, '#b5703a')"),
               ("cyl(2.6, -2.5, 0, .22, .75, mat('#5db04a', .6), bevel=.02)", "cyl(-8.1, -.9, 0, .2, .7, mat('#5f8fb0', .6), bevel=.02)")):
    assert _s.count(_a) == 1, _a
    _s = _s.replace(_a, _b)
# gedecktes Blaugruen statt Wiesengruen: die knallgruene Schnur soll die einzige leuchtende gruene Flaeche sein
for _a, _b in (('#4d9a3a', '#4a8a68'), ('#4f9e35', '#4f8f6a'), ('#66b548', '#639f7a'), ('#5aad3e', '#5a9874'), ('#79c24e', '#9cc3a0'), ('#8cc873', '#b2d0bd'), ('#7dbd68', '#a6c8b4'), ('#9ad081', '#bcd6c4'), ('#3f7f78', '#3f6f8f')):
    assert _a in _s, _a
    _s = _s.replace(_a, _b)
exec(compile(_s, 'bahnsteig.py', 'exec'), globals())
dk, me = mat('#2f6f86', .5), mat('#3b3f55', .5)

# ---------- Klapptafel ohne Schrift ----------
tx, ty = -1.6, -.2
box(tx, ty, 2.3, 2.3, .16, .82, mat('#26324f', .5), .035); box(tx, ty - .083, 2.345, 2.14, .014, .73, '#141a2c', .006)
for s in (-1, 1):
    tube([(tx + s * .85, ty, 3.1), (tx + s * .85, ty, 3.32)], .022, me)
F, F2 = [], []
for r in range(4):
    for c in range(18):
        x0, z0 = tx - 1.035 + c * .115, 2.375 + r * .172
        F.append([(x0 + .005, ty - .0905, z0), (x0 + .11, ty - .0905, z0), (x0 + .11, ty - .0905, z0 + .076), (x0 + .005, ty - .0905, z0 + .076)])
        F2.append([(x0 + .005, ty - .0905, z0 + .08), (x0 + .11, ty - .0905, z0 + .08), (x0 + .11, ty - .0905, z0 + .156), (x0 + .005, ty - .0905, z0 + .156)])
flaeche(F, mat('#2f3a58', .5)); flaeche(F2, mat('#3a4668', .5))

# ---------- Bahnhofsuhr ohne Zeiger ----------
ux, uy, uz = -3.6, -.4, 2.8
tube([(ux, uy, uz + .3), (ux, uy, 3.32)], .025, me)
cyl(ux, uy, uz - .08, .4, .16, dk, rot=(90, 0, 0), bevel=.02, seg=48); cyl(ux, uy, uz - .09, .34, .18, mat('#fffaf0', .5, emit=.12), rot=(90, 0, 0), seg=48)
for i in range(60):
    a = i / 60 * 6.283
    g = i % 5 == 0
    o = box(ux + math.sin(a) * (.29 if g else .31), uy - .092, 0, .022 if g else .008, .005, .07 if g else .03, '#2a2f4a', 0)
    o.location.z = uz + math.cos(a) * (.29 if g else .31); o.rotation_euler = (0, a, 0)

# ---------- Fahrplansaeule ----------
sx, sy = 2.2, .2
cyl(sx, sy, 0, .33, .16, dk, bevel=.02); cyl(sx, sy, .16, .27, 1.86, mat('#f6e3bd', .7), seg=48); cyl(sx, sy, 2.0, .33, .09, dk, bevel=.02); ball(sx, sy, 2.08, .3, dk, scale=(1, 1, .42), sub=4); ball(sx, sy, 2.23, .045, mat(MESSING, .3, .6), sub=3)


def bogenblatt(a0, a1, z0, z1, r, m):
    n = 10
    P = [(sx + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r, sy - math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r) for i in range(n + 1)]
    flaeche([[(*P[i], z0), (*P[i + 1], z0), (*P[i + 1], z1), (*P[i], z1)] for i in range(n)], m)


for a0, a1, z0, z1, c in ((-88, -34, .95, 1.75, '#fffaf0'), (-26, 34, .85, 1.8, '#ffe08a'), (42, 96, .95, 1.75, '#fffaf0'), (-80, -40, .3, .82, '#8fbfd2'), (44, 92, .3, .82, '#e89a8a'), (-20, 28, .28, .76, '#fffaf0'), (104, 160, .8, 1.7, '#ffe08a'), (170, 226, .8, 1.7, '#fffaf0')):
    bogenblatt(a0, a1, z0, z1, .273, mat(c, .9))
    if z1 - z0 > .6:
        bogenblatt(a0 + 4, a1 - 4, z1 - .12, z1 - .05, .275, mat('#5f7396', .9))
        for i in range(9):
            z = z1 - .19 - i * .066
            bogenblatt(a0 + 5, a0 + 14, z, z + .022, .275, mat('#d9604a' if i % 4 == 0 else '#6d7088', .9)); bogenblatt(a0 + 18, a1 - 6 - (i * 7 % 13), z, z + .022, .275, mat('#a9a7b8', .9))
    else:
        bogenblatt(a0 + 6, a1 - 6, z0 + .06, z0 + (z1 - z0) * .5, .275, mat('#5f8fb0', .9)); bogenblatt((a0 + a1) / 2 - 7, (a0 + a1) / 2 + 7, z0 + (z1 - z0) * .56, z1 - .06, .275, mat('#f2b63c', .9))


# ---------- kleiner Laden am rechten Ende ----------
def laden():
    X0, X1, Y, Y2, HL = 5.2, 8.0, -1.4, -.1, 2.72
    w, h = mat('#f2c98f', .85, noise=.05), mat(F_PETROL, .5)
    t0, t1 = 5.52, 6.38                                             # Tuer
    f0, f1 = 6.66, 7.8                                              # Schaufenster
    wand(X0, X1, Y, HL, w, [(t0, t1, 0, 2.1), (f0, f1, .72, 2.05)], t=.1)
    box(X0 + .05, (Y + Y2) / 2, 0, .1, Y2 - Y, HL, w, 0); box(X1 - .05, (Y + Y2) / 2, 0, .1, Y2 - Y, HL, w, 0); box((X0 + X1) / 2, Y2 - .05, 0, X1 - X0, .1, HL, w, 0)
    box((X0 + X1) / 2, (Y + Y2) / 2, HL, X1 - X0 + .2, Y2 - Y + .2, .1, h, .02); box((X0 + X1) / 2, (Y + Y2) / 2, .02, X1 - X0 - .2, Y2 - Y - .2, .02, mat('#c98d55', .6), 0)
    for a, b in ((X0, t0 - .07), (t1 + .07, X1)):
        box((a + b) / 2, Y - .012, 0, b - a, .024, .62, mat('#5f8fb0', .6), .006)
        box((a + b) / 2, Y - .02, .62, b - a, .05, .05, mat('#fff3dc', .6), .01)
    # Tuer mit Schlitz
    xm = (t0 + t1) / 2
    for x in (t0 - .03, t1 + .03):
        box(x, Y - .02, 0, .09, .1, 2.14, mat('#fff3dc', .5), .012)
    box(xm, Y - .02, 2.1, t1 - t0 + .15, .1, .09, mat('#fff3dc', .5), .012)
    d, d2 = mat('#d9604a', .5), mat('#e27c66', .5)
    b = t1 - t0 - .02
    for a0, a1, z0, z1 in ((-b / 2, b / 2, .01, SZ0), (-b / 2, b / 2, SZ1, 1.12), (-b / 2, SY0, SZ0, SZ1), (SY1, b / 2, SZ0, SZ1), (-b / 2, -b / 2 + .13, 1.12, 1.98), (b / 2 - .13, b / 2, 1.12, 1.98), (-b / 2, b / 2, 1.98, 2.09)):
        kiste(xm + (a0 + a1) / 2, Y + .03, z0, a1 - a0, .05, z1 - z0, d, 0)
    box(xm, Y + .035, 1.12, b - .26, .012, .86, mat('#ffe9b8', .3, emit=.35), 0); box(xm, Y + .005, 1.12, .035, .03, .86, d, .005); box(xm, Y + .005, 1.53, b - .26, .03, .035, d, .005)
    box(xm, Y + .003, .14, b - .24, .016, .64, d2, .008)
    br = mat(MESSING, .3, .65)
    for a0, a1, z0, z1 in ((SY0 - .03, SY1 + .03, SZ0 - .03, SZ0), (SY0 - .03, SY1 + .03, SZ1, SZ1 + .03), (SY0 - .03, SY0, SZ0, SZ1), (SY1, SY1 + .03, SZ0, SZ1)):
        box(xm + (a0 + a1) / 2, Y + .0, z0, a1 - a0, .016, z1 - z0, br, .004)
    box(xm, Y + .05, SZ0, .34, .02, .11, '#17141f', 0)
    r = random.Random(4)
    flaeche([[(xm + SY0 + k * .0085, Y + .012, za), (xm + SY0 + k * .0085 + .006, Y + .012, za), (xm + SY0 + k * .0085 + .005 + r.uniform(-.003, .003), Y + .012, .95 + s * .002), (xm + SY0 + k * .0085 + .001, Y + .012, .95 + s * .002)] for k in range(40) for za, s in ((SZ0, -1), (SZ1, 1))], mat('#3a3547', .9))
    box(xm + b / 2 - .065, Y - .002, .92, .045, .014, .22, br, .005); tube([(xm + b / 2 - .065, Y - .01, 1.05), (xm + b / 2 - .065, Y - .06, 1.05), (xm + b / 2 - .19, Y - .065, 1.05)], .013, br)
    box(xm, Y - .42, 0, .8, .5, .02, mat('#a9713c', 1, noise=.35, noise_scale=60), .008)
    # Schaufenster: innen hell, Regalbretter mit Brot, Glaesern, Obst
    xm = (f0 + f1) / 2
    box(xm, Y + .5, .7, f1 - f0 + .3, .02, 1.4, mat('#ffe3a8', .9, emit=.4), 0); box(xm, Y + .3, .7, f1 - f0, .4, .03, '#c98746', 0)
    for z in (1.15, 1.6):
        box(xm, Y + .32, z, f1 - f0, .3, .025, mat('#c98746', .5), .005)
    r = random.Random(6)
    for j, z in enumerate((.73, 1.175, 1.625)):
        x = f0 + .1
        while x < f1 - .06:
            k = r.randrange(3)
            c = r.choice(('#d9604a', '#f2b63c', '#5f8fb0', '#d98f86', '#e8a24a', '#fff3dc'))
            if k == 0:
                cyl(x, Y + .3, z, .055, .17, mat(c, .4), bevel=.01); cyl(x, Y + .3, z + .17, .05, .03, '#fff3dc')
            elif k == 1:
                ball(x + .02, Y + .3, z + .07, .085, mat('#d59a55', .8, noise=.15), scale=(1.1, .9, .75), sub=3)
            else:
                box(x, Y + .3, z, .12, .1, r.uniform(.15, .24), mat(c, .7), .01)
            x += .17
    for x in (f0 - .02, f1 + .02):
        box(x, Y - .02, .68, .08, .1, 1.42, mat('#fff3dc', .5), .012)
    for z in (.66, 2.02):
        box(xm, Y - .02, z, f1 - f0 + .12, .11, .08, mat('#fff3dc', .5), .012)
    box(xm, Y - .02, .7, .035, .05, 1.36, mat('#fff3dc', .5), .006)
    # Markise und Schild (nur ein Apfel)
    n, a = 11, math.atan2(.42, .8)
    sw = (X1 - X0 + .1) / n
    for i in range(n):
        x, m = X0 - .05 + (i + .5) * sw, mat('#f2b63c' if i % 2 == 0 else '#fff6e2', .85)
        o = box(x, 0, 0, sw, math.hypot(.8, .42), .04, m, 0); o.location = (x, Y - .4, 2.48 - .21); o.rotation_euler = (a, 0, 0)
        box(x, Y - .81, 1.94, sw, .025, .13, m, 0); cyl(x, Y - .81, 1.93, sw / 2, .02, m, seg=16, rot=(90, 0, 0)).location.z = 1.945
    box(6.0, Y - .05, 2.54, .9, .06, .5, mat('#a5662f', .5, wood=True), .03); ball(6.0, Y - .09, 2.77, .15, mat('#d9604a', .4), scale=(1.05, .3, .95), sub=3); tube([(6.0, Y - .1, 2.9), (6.03, Y - .1, 2.99)], .013, '#5a3a22'); ball(6.09, Y - .1, 2.96, .06, mat('#7fa898', .7), scale=(1.2, .3, .5), sub=2)
    # Obstkisten davor (rechts von der Tuer, y -1.95)
    for i, (x, c, c2) in enumerate(((6.9, '#d9604a', '#e8a24a'), (7.52, '#f2b63c', '#d9604a'))):
        box(x, Y - .42, 0, .54, .4, .42, mat('#b9783f', .7, wood=True), .012)
        bau(lambda: (box(0, 0, 0, .56, .42, .05, mat('#c99a5c', .7, wood=True), .01), box(0, -.2, .05, .56, .025, .12, mat('#c99a5c', .7, wood=True), .006), [box(s * .27, 0, .05, .025, .4, .12, mat('#c99a5c', .7, wood=True), .006) for s in (-1, 1)],
                     [ball(-.2 + (k % 5) * .1, -.13 + (k // 5) * .1, .1 + (k // 5) * .012, .055, mat(c if (k * 7 + i) % 5 else c2, .45), sub=2) for k in range(15)]), x, Y - .42, .42, 0, 1, (14, 0))
    # linke Seitenwand: ein Bild im Rahmen
    bau(lambda: bild(0, 0, 0, .56, .74, 2, '#2f6f86'), X0, -.72, 1.12, -90)


laden()
# Kuebel und Gepaeck, damit der Bahnsteig nicht leer ist
for x, y in ((-10.2, -.6), (8.55, -1.75), (12.0, -.8)):
    cyl(x, y, 0, .24, .46, '#a5662f', r2=.3); ball(x, y, .6, .34, mat('#4f8f78', .9, noise=.2), lumpy=.35, sub=3)
    for k in range(7):
        ball(x + math.cos(k * .9) * .28, y + math.sin(k * .9) * .28, .7 + .07 * (k % 3), .055, mat(('#ff8a5c', '#ffffff', '#f2b63c')[k % 3], .8), sub=2)
for x, y, w_, h_, c in ((-5.1, -.55, .62, .44, '#8a5a3a'), (-5.05, -.5, .5, .3, '#d9795c')):
    z = 0 if h_ > .4 else .44
    box(x, y, z, w_, .24, h_, mat(c, .6), .04); box(x, y - .125, z + h_ * .55, w_ + .004, .012, .03, mat(MESSING, .4, .5), .003); tube([(x - .08, y, z + h_), (x - .07, y, z + h_ + .05), (x + .07, y, z + h_ + .05), (x + .08, y, z + h_)], .012, '#3b2a22')
for x in (-9.0, 11.6):                                               # Haengelampen unter dem Dach
    haengelampe(x, -1.6, 2.75, 3.3, '#2f6f86', .22, 1.0, 0)
light_day(sun=(44, 0, -32), power=3.0, ambient=1.1)
area(-1.5, -2.2, 3.15, 5, 70, '#fff3dc'); area(6, -3.2, 3.15, 5, 70, '#fff3dc')
camera((-4.6, -5.8, 1.7), (.2, 1.4, 1.5), 26)
render('e10_bahnhof', 'a', {'frau': (.5, .4, 0), 'mann': (.5, 1.9, .55), 'jule': (-4.1, -1.0, 0), 'du': (-3.1, -1.0, 0), 'du18': (4.7, -2.2, 0), 'saeule': (2.2, .2, 0), 'laden': (5.95, -1.9, 0), 'ladenschlitz': (5.95, -1.4, .95), 'tafel': (tx, ty - .1, 2.7), 'uhr': (ux, uy - .1, uz), 'kante': (0, 1.2, 0)}, exposure=.1)
