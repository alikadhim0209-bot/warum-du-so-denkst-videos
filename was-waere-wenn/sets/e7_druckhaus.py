"""Folge 7: Druckhaus von aussen, Abendlicht. Ansicht a = Blick auf die Backsteinfassade (Tuer, Fenster, Messingschlitz, Bank),
b = von der Fassade auf die Strasse (Fassade ausgeblendet). Koordinaten in beiden gleich. Fahrten und Standorte: sets/fahrten/e7_druckhaus.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g1hilfe import *

reset(72)
fein()
FY, X0, X1, FH = 2.2, -3.15, 3.2, 5.4                          # Fassadenebene, Breite, Hoehe
MESS, MESS2 = mat('#e6b044', .28, .7), mat('#c98f2c', .4, .6)
CREME, GRUEN, GRUEN2 = mat('#f6e6c8', .6), mat('#1f6049', .45), mat('#2c7a5e', .5)
HOLZ, HOLZ2 = mat('#b06a35', .5, wood=True), mat('#8a4d26', .6, wood=True)
TUERX, DX0, DX1, DZ = -1.72, -2.22, -1.22, 2.2                 # Tuer
WX0, WX1, WZ0, WZ1 = -1.0, .12, .95, 2.08                      # Fensterloch
SX, SZ = .55, 1.2                                             # Schlitz


# ---------- Strasse (alles auf z = 0) ----------
def pflaster(y0, reihen, farben, x0=-15, x1=19):
    q = [[] for _ in farben]
    for j in range(reihen):
        x = x0 + (j % 2) * .3
        while x < x1:
            box(x + .3, y0 + (j + .5) * .57, -.06, .585, .555, .064, mat(random.choice(farben), .85, noise=.1), .013, seg=2) if -9 < x < 12 else q[random.randrange(len(farben))].append(((x + .01, y0 + j * .57 + .01, .003), (x + .59, y0 + j * .57 + .01, .003), (x + .59, y0 + j * .57 + .56, .003), (x + .01, y0 + j * .57 + .56, .003)))
            x += .6
    for f, l in zip(farben, q):
        flaechen(l, mat(f, .85, noise=.1))
    box((x0 + x1) / 2, y0 + reihen * .285, -.12, x1 - x0, reihen * .57 + .04, .1, '#8a7a78', 0)


pflaster(-1.2, 6, ('#d3b596', '#c7a689', '#dcc0a2', '#cbae95'))
pflaster(-7.3, 3, ('#c0a99a', '#b59c90', '#c9b3a2'))
box(2, -3.4, -.12, 60, 4.2, .12, mat('#6f6f8c', .92, noise=.14, noise_scale=9), 0)
for y in (-1.31, -5.48):
    for i in range(38):
        box(-15.5 + i * .95, y, -.1, .93, .2, .125, mat('#cfc4c0', .9, noise=.1), .025)
for i in range(13):
    box(-13 + i * 2.6, -3.4, -.05, 1.3, .13, .053, '#e9e2dc', 0)
cyl(-1.9, -2.5, -.03, .34, .036, mat('#565a72', .6, .3), seg=32); cyl(-1.9, -2.5, -.03, .27, .04, mat('#6a6e88', .6, .3), seg=32)
for i in range(46):                                           # etwas Laub
    x, y = random.uniform(-6, 9), random.choice((random.uniform(1.2, 2.0), random.uniform(-1.7, -1.4), random.uniform(-6, -5.6)))
    o = box(x, y, .008, .07, .045, .006, random.choice(('#d9863a', '#c9602f', '#e0a93c', '#8a9a3f')), .002, random.uniform(0, 180)); o.rotation_euler.x = random.uniform(-.3, .3)


# ---------- Fassade ----------
def ziegel(x0, x1, z0, z1, y, loecher=(), farben=('#c96f4f', '#c06446', '#d17a59', '#b85c42'), b=.32, h=.125, grund='#d9b394'):
    """Backsteine als leicht vorstehende Kissen in je einem Mesh pro Farbe."""
    L = [[] for _ in farben]
    j, z = 0, z0
    while z < z1 - .02:
        x = x0 - (b / 2 if j % 2 else 0)
        while x < x1:
            a, c = max(x, x0) + .008, min(x + b, x1) - .008
            for u0, u1, v0, v1 in loecher:
                if z + h > v0 + .01 and z < v1 - .01:
                    if a >= u0 - .01 and c <= u1 + .01:
                        a = c
                    elif a < u0 < c:
                        c = u0
                    elif a < u1 < c:
                        a = u1
            if c - a > .03:
                d, e = random.uniform(.01, .018), .012
                z_, zt = z + .008, min(z + h, z1) - .008
                V, I = [(a, y, z_), (c, y, z_), (c, y, zt), (a, y, zt)], [(a + e, y - d, z_ + e), (c - e, y - d, z_ + e), (c - e, y - d, zt - e), (a + e, y - d, zt - e)]
                n = random.randrange(len(farben))
                L[n].append(I)
                L[n] += [(V[k], V[(k + 1) % 4], I[(k + 1) % 4], I[k]) for k in range(4)]
            x += b
        z += h
        j += 1
    for f, l in zip(farben, L):
        flaechen(l, mat(f, .85, noise=.12, noise_scale=5))


def fassade():
    LO = [(DX0, DX1, 0, DZ), (WX0, WX1, WZ0, WZ1)]
    wand(X0, X1, FY, FH, mat('#d9b394', .9), LO, t=.28)
    ziegel(X0, X1, .36, FH, FY, LO)
    for i in range(11):                                       # Sockelsteine
        w = (X1 - X0) / 11
        x = X0 + (i + .5) * w
        if not DX0 - .2 < x < DX1 + .2:
            box(x, FY - .03, 0, w - .015, .1, .35, mat(random.choice(('#a08c86', '#968079', '#ab9890')), .9, noise=.1), .025)
    box(-2.68 - .22, FY - .03, 0, .5, .1, .35, mat('#a08c86', .9, noise=.1), .025)
    for x in (X0 + .1, X1 - .1):                               # helle Ecksteine
        for i in range(15):
            box(x + (.05 if x < 0 else -.05) * (i % 2), FY - .02, .37 + i * .335, .34 if i % 2 else .24, .09, .32, mat('#ecd9ba', .85, noise=.06), .02)
    box((X0 + X1) / 2, FY - .1, FH, X1 - X0 + .3, .5, .16, CREME, .03)
    prism([(X0 - .25, 0), (X1 + .25, 0), (X1 - 1.0, 1.7), (X0 + 1.0, 1.7)], 3.0, mat('#7a4a5c', .9, noise=.25, noise_scale=8), (0, FY + 1.35, FH + .16))
    for x in (-1.5, 1.5):                                     # oben zwei Fenster
        window(x, FY - .02, 3.85, 1.0, 1.15, frame='#f6e6c8', lit=False, glass='#6f74b8')
    # Schild
    box(.0, FY - .05, 2.66, 5.3, .1, .74, HOLZ2, .04); box(0, FY - .1, 2.72, 5.14, .06, .62, GRUEN, .03)
    for z in (2.74, 3.3):
        box(0, FY - .135, z, 5.0, .012, .018, MESS, .004)
    text('DRUCKEREI', 0, FY - .14, 3.035, .5, mat('#ffe0a0', .5), extrude=.03)
    for x in (-1.9, 0, 1.9):                                  # Schildlampen
        tube([(x, FY, 3.62), (x, FY - .34, 3.68), (x, FY - .42, 3.6)], .014, mat('#2f3550')); cyl(x, FY - .42, 3.49, .12, .11, GRUEN2, r2=.04); ball(x, FY - .42, 3.5, .045, mat('#fff0c0', emit=5), sub=2)
        point(x, FY - .5, 3.4, 7, '#ffd08a', .08)
    # Tuer
    dm, dw = (DX0 + DX1) / 2, DX1 - DX0
    for x in (DX0 - .04, DX1 + .04):
        box(x, FY - .02, 0, .13, .16, DZ + .06, CREME, .02)
    box(dm, FY - .02, DZ, dw + .24, .18, .14, CREME, .025)
    box(dm, FY + .08, .05, dw, .06, DZ - .05, mat('#2c7a72', .5), .012)
    box(dm, FY + .04, 1.0, .66, .03, .98, verlauf([(0, '#ffbe68'), (1, '#ffe0a0')], 1.05), 0)
    for x in (-.34, 0, .34):
        box(dm + x, FY + .025, .98, .045, .03, 1.02, mat('#2c7a72', .5), .006)
    for z in (.97, 1.47, 1.97):
        box(dm, FY + .025, z, .72, .03, .045, mat('#2c7a72', .5), .006)
    box(dm, FY + .04, .2, .64, .03, .62, mat('#3a9187', .5), .025)
    cyl(dm + .4, FY - .02, .98, .016, .08, MESS, rot=(90, 0, 0)); ball(dm + .4, FY - .06, 1.02, .042, MESS, sub=3)
    box(dm, FY - .3, 0, 1.3, .6, .06, mat('#c9b5a6', .9, noise=.08), .02)
    box(-2.68, FY - .05, 1.86, .1, .1, .16, '#2f3550', .01); ball(-2.68, FY - .17, 1.9, .1, mat('#ffe3a0', emit=4), sub=3); cyl(-2.68, FY - .17, 1.98, .12, .06, '#2f3550', r2=.03); point(-2.68, FY - .4, 1.85, 12, '#ffc27a', .1)
    # Fensterrahmen
    wm, ww = (WX0 + WX1) / 2, WX1 - WX0
    for x in (WX0, WX1):
        box(x, FY - .02, WZ0 - .05, .11, .16, WZ1 - WZ0 + .1, CREME, .02)
    for z in (WZ0 - .06, WZ1 - .05):
        box(wm, FY - .02, z, ww + .1, .16, .11, CREME, .02)
    box(wm, FY - .1, WZ0 - .1, ww + .34, .28, .06, CREME, .015)
    for i in range(7):                                        # Sturz aus hochkanten Steinen
        o = box(wm - .48 + i * .16, FY - .03, WZ1 + .09, .145, .06, .25, mat(('#b85c42', '#d17a59')[i % 2], .85, noise=.1), .012); o.rotation_euler = (0, (i - 3) * .06, 0)
    # Messingschlitz
    box(SX, FY - .028, SZ - .15, .46, .04, .3, MESS2, .03); box(SX, FY - .05, SZ - .125, .4, .02, .25, MESS, .02)
    box(SX, FY - .058, SZ - .045, .3, .012, .062, '#20130f', 0)
    o = box(SX, FY - .1, SZ + .02, .34, .016, .1, MESS, .008); o.rotation_euler = (-.75, 0, 0); o.location.z = SZ + .055
    walze(SX, FY - .066, SZ + .03, .013, .35, MESS2)
    for a in (-1, 1):
        for b in (-1, 1):
            cyl(SX + a * .175, FY - .064, SZ + b * .098 - .006, .012, .012, MESS2, rot=(90, 0, 0), seg=16)
    # gelbes Emailschild darueber: acht Kaestchen, kein Text
    box(SX, FY - .03, 1.52, .5, .03, .3, mat('#7a5a1a', .5), .02); box(SX, FY - .045, 1.535, .47, .016, .27, mat('#ffd84a', .4), .015)
    for r_ in range(2):
        for c in range(4):
            box(SX - .165 + c * .11, FY - .055, 1.56 + r_ * .12, .092, .006, .1, '#7a5a1a', .004); box(SX - .165 + c * .11, FY - .058, 1.565 + r_ * .12, .082, .006, .09, '#fffbe8', .003)
    # Fallrohr, Schaukasten ueber der Bank, Kuebel
    cyl(2.84, FY - .09, 0, .05, FH, mat('#a8763f', .4, .5))
    for z in (.4, 2.45, 4.2):
        cyl(2.84, FY - .09, z, .062, .06, mat('#8a5c30', .4, .5))
    box(2.3, FY - .05, 1.62, 1.16, .1, .84, GRUEN, .025); box(2.3, FY - .103, 1.68, 1.04, .01, .72, mat('#d49a5c', 1, noise=.25, noise_scale=30), 0)
    for i in range(2):
        x = 2.05 + i * .5
        box(x, FY - .113, 1.72, .43, .006, .62, '#f3ead3', 0); box(x, FY - .118, 2.24, .36, .004, .05, '#3a3552', 0); box(x - .09, FY - .118, 1.98, .17, .004, .2, ('#9fc0c8', '#d8a58a')[i], 0); box(x, FY - .118, 1.76, .36, .004, .055, '#ffd84a', 0)
        for k in range(7):
            box(x + .1, FY - .118, 2.15 - k * .05, .14, .004, .012, '#8d8a99', 0)
        for k in range(3):
            box(x - .09, FY - .118, 1.94 - k * .04, .17, .004, .01, '#8d8a99', 0)
    box(2.3, FY - .09, 2.46, 1.26, .2, .05, GRUEN2, .015); point(2.3, FY - .4, 2.42, 5, '#ffd9a0', .08)
    for x, h_ in ((-2.86, .5), (3.0, .42)):
        cyl(x, FY - .36, 0, .19, .34, mat('#d9693a', .8), r2=.24, bevel=.02)
        for k in range(8):
            ball(x + math.cos(k * .8) * .13, FY - .36 + math.sin(k * .8) * .1, .46 + (k % 3) * .1, .15, mat('#5a9a4a', .9, noise=.3, noise_scale=4), lumpy=.25, sub=3)
        for k in range(12):
            ball(x + math.cos(k * 1.9) * .21, FY - .4 + math.sin(k * 1.9) * .16, .56 + (k % 4) * .08, .035, mat(('#ffd23e', '#ff9a5a', '#fff1d6')[k % 3]), sub=2)


def stube():
    """Druckerei hinter dem Fenster: Blei kann bei (-.45, 3.0) stehen."""
    W2 = mat('#f2bd78', .9, emit=.42)
    y1 = 5.2
    box(-.6, y1, 0, 5.2, .1, 2.9, W2, 0); box(-.6, y1 - .06, 0, 5.2, .03, 1.0, mat('#a9553f', .8, emit=.3), 0)
    for x in (-3.0, 1.9):
        box(x, 3.85, 0, .1, 2.8, 2.9, W2, 0)
    box(-.6, 3.85, 2.9, 5.2, 2.8, .1, mat('#ffe2b0', .9, emit=.4), 0); box(-.6, 3.85, -.1, 5.2, 2.8, .1, HOLZ, 0)
    box(.75, 4.6, .1, 1.7, .9, 1.85, mat('#1f6049', .4, emit=.12), .1); walze(.75, 4.25, 1.2, .42, 1.4, mat('#f5ecd6', .8, emit=.2)); walze(.75, 4.1, 1.72, .09, 1.5, MESS)
    for z in (1.5, 1.95):
        box(-1.35, 5.0, z, 1.5, .28, .04, HOLZ, .01)
        for i in range(5):
            box(-1.95 + i * .3, 5.0, z + .04, .22, .2, .18 + .05 * (i % 3), mat(('#4f9bc4', '#d9573f', '#f2b632', '#5fae5a', '#f3ead3')[(i + int(z * 2)) % 5], .8, emit=.15), .01)
    haengelampe(-.45, 3.7, 2.3, 2.9, watt=26); point(.6, 3.2, 2.4, 14, '#ffd9a0', .2)


F1 = neu(fassade)
F2 = neu(stube)
bau(lambda: bench(0, 0, 0, '#2c7a72', '#3b3f55', 1.6), 2.3, 1.75, -.03)
bau(lambda: lamp_post(0, 0, 3.3, '#2f3550', True), 3.75, .9)
point(3.75, .7, 3.2, 46, '#ffce86', .2)


# ---------- rechts und links neben dem Druckhaus ----------
def nachbarn():
    wand(X1 + .05, 8.1, FY + .1, 1.25, mat('#d9b394', .9), t=.2); ziegel(X1 + .05, 8.1, 0, 1.25, FY + .1, farben=('#b8705c', '#a9624f', '#c07c66'))
    box((X1 + 8.15) / 2, FY + .2, 1.25, 8.1 - X1, .34, .08, CREME, .02)
    for x, y, h_, s_ in ((4.6, 5.0, 3.1, .85), (7.4, 8.5, 3.4, 1.0), (-5.0, 7, 4.4, 1.1), (15.3, 3.6, 4.0, .9)):
        tree(x, y, h_, '#4f8f45', s=s_)
    house(11.6, 5.3, 6.4, 5.6, 4.9, '#e8c48e', '#a8523f', cols=3, lit=.5, shutters='#4f8f86')
    house(18.6, 5.6, 6.2, 5.6, 5.0, '#c9b0c4', '#6a4a6c', cols=3, lit=.4)
    house(-6.6, 5.4, 6.2, 5.6, 4.9, '#b7c49c', '#8a4a44', cols=3, lit=.4)
    for i in range(9):
        ball(22 + i * 1.6, 3 + (i % 3) * 3, 1.2, 2.2, mat('#5a7a5c', .9, noise=.3, noise_scale=1.5), lumpy=.3, sub=3)
    for x in (8.7, 9.5, 13.6, 14.4):
        bush(x, 2.55, .34, '#5a9a4a')


F3 = neu(nachbarn)


# ---------- gegenueber: Haeuserzeile mit wenigen Lichtern ----------
def gegenueber():
    W_ = (('#d9a98c', '#7a4456'), ('#a9b8c4', '#5a4a78'), ('#e0c08c', '#94483f'), ('#c795a0', '#5b4a72'), ('#9fbaa6', '#7a4a4c'), ('#d9b27c', '#5a4a78'), ('#b9a4c4', '#87443f'))
    for i, (w_, d) in enumerate(W_):
        if i == 3:                                            # hier die Strassenecke: Seitenstrasse und Abendhimmel
            continue
        x = -20.4 + i * 6.35 + (i > 3) * .6
        house(x, -10.2, 6.15, 5.6, 5.0 + .5 * (i % 2), w_, d, rot=180, cols=3, lit=.22, shutters=(None, '#4a6f8c', '#5a8f74')[i % 3])
        for k in (-1, 1):
            cyl(x + k * 1.05, -7.12, 0, .15, .28, mat('#c96a48', .8), r2=.19, bevel=.02); ball(x + k * 1.05, -7.12, .48, .24, mat('#4f8a4c', .9, noise=.3, noise_scale=4), lumpy=.25, sub=3)
    for x in (-5.4, 3.9, -14, 13):
        lamp_post(x, -5.95, 3.4, '#2f3550', True); point(x, -5.7, 3.3, 34, '#ffce86', .2)
    for i in range(5):
        box(-.95, -9.5 - i * 3.2, -.05, .13, 1.4, .053, '#e9e2dc', 0)
    for sx in (-1, 1):                                         # Wiese und Gehweg neben der Seitenstrasse
        box(-.95 + sx * 27.9, -27, -.14, 50, 40, .125, mat('#5f8a5e', .95, noise=.2, noise_scale=.7), 0)
        box(-.95 + sx * 2.75, -20, -.12, .9, 26, .118, mat('#a89cae', .9, noise=.1), .02)
    box(-.95, -20, -.12, 4.6, 26, .115, mat('#6f6f8c', .92, noise=.14, noise_scale=9), 0)
    for x, w_, d in ((-6.4, '#b98fa0', '#5b4a72'), (-.6, '#c9a088', '#7a4456'), (5.0, '#a498c0', '#5a4a78')):
        house(x, -34, 5.4, 4, 3.6, w_, d, rot=180, cols=3, lit=.5)
    for x, y in ((-3.6, -17), (1.9, -18.5), (-3.4, -24), (2.0, -26)):
        tree(x, y, 3.0, '#5a8a5c', s=.7)
    # Litfasssaeule, leer bis auf bunte Flaechen
    x = -3.1
    cyl(x, -6.45, 0, .52, .3, mat('#8a8098', .9), bevel=.03); cyl(x, -6.45, .3, .46, 1.95, mat('#e8dcc6', .9)); cyl(x, -6.45, 2.25, .56, .12, mat('#2c7a5e', .5), bevel=.02); ball(x, -6.45, 2.36, .46, mat('#2c7a5e', .5), scale=(1, 1, .55)); ball(x, -6.45, 2.66, .07, MESS, sub=3)
    for k, (a, z, h_, c) in enumerate(((60, .5, .7, '#d8573f'), (100, .45, .95, '#4f9bc4'), (138, .55, .7, '#f2b632'), (62, 1.35, .75, '#5fae8a'), (102, 1.55, .6, '#e88a5a'), (138, 1.4, .75, '#8a6fb0'))):
        r_, w_ = .468, 15
        P = [(x + math.cos(math.radians(a + t)) * r_, -6.45 + math.sin(math.radians(a + t)) * r_) for t in range(-w_, w_ + 1, 5)]
        flaechen([((p[0], p[1], z), (q[0], q[1], z), (q[0], q[1], z + h_), (p[0], p[1], z + h_)) for p, q in zip(P, P[1:])], mat(c, .85))
    for x_, y_ in ((-17, -6.6), (9.4, -6.5), (17, -6.6)):
        tree(x_, y_, 3.8, '#4f8a4c', s=.8)
    for i in range(8):
        ball(-26 + i * 7.6 + (6 if i > 3 else -4), -19, 3.4 + (i % 3) * .8, 3.6, mat('#7a6f96', 1, noise=.2, noise_scale=1), lumpy=.25, sub=3)


F4 = neu(gegenueber)
for o in F4:
    if o.type != 'LIGHT':
        o.visible_shadow = False                              # die Abendsonne kommt ueber die Daecher bis an die Fassade

# ---------- Licht ----------
bl._sun((61, 0, -30), 2.4, '#ffbe8c', 2.5)
bl._world('#5a50c0', '#ffa878', .62)
area(0, -2.5, 6.5, 9, 210, '#c9b6ff')
ANK = {'schlitz': (.3, 1.45, 0), 'opa': (2.1, 1.7, 0), 'bank': (1.2, .9, 0), 'duvorn': (.55, 1.1, 0), 'blei': (-.45, 3.0, 0), 'loch': (SX, FY - .06, SZ), 'hand': (-2.4, -4.4, 0)}
camera((-1.5, -3.5, 1.5), (.6, 2, 1.25), 27)
render('e7_druckhaus', 'a', ANK, exposure=.0)
for o in F1 + F2 + F3:
    o.hide_render = True
camera((.9, 3.0, 1.8), (-.2, -3.5, 1.15), 26)
render('e7_druckhaus', 'b', ANK, exposure=.05)
