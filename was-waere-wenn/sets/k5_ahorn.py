"""Kurzgeschichte Bus (hochkant), drei Ansichten:
s Ahornstrasse, Herbstmorgen: Strasse laengs x (y -3 .. 3, z 0), Gehweg hinten y 3.2 .. 6.4 (z .12), Almas Haus Mitte x 0, Front y 6.5, drei Stockwerke. Almas Fenster: Mitte (0, 6.42, 4.75), 1.3 breit, 1.5 hoch (z 4.0 .. 5.5), Loch, dahinter ihr Zimmer.
  Der Bus faehrt nach +x (blick 0) auf y -1.2; der Fahrer sitzt auf der Hausseite. Gegenueber (y -9 ...) Baeume, Zaeune, Haeuser. Strassenschild (-3.4, 3.6).
z Almas Zimmer: Raum x -2.2 .. 2.2, y -5 .. 3, Fenster hinten Mitte (0, 3, 1.7) 1.5 breit, Sessel (0.2, -3.4), Laeufer dazwischen: ein langer Weg.
b Buero des Chefs: Schreibtisch Mitte (0, .6), Platte z .76, darauf und davor genau 214 Briefe. c = dasselbe Buero, der Tisch ist leer. Tafel (−1.2, 2.93, 1.75), Fenster rechts hinten."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=.02, rot=0, seg=3):
    _nb[0] += 1; k = (_nb[0] * 5 % 11) * .0004
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz + (k if sz > .03 else 0), m, bevel, rot, seg)


bl.box = box
r = random.Random(7)
L_ = '#fbf3e2'


def ahorn(x, y, h=6.5, s=1.5):
    cyl(x, y, 0, .2 * s * .7, h * .55, mat('#7a5a44', .95, noise=.3, bump=.4), r2=.09 * s)
    for i in range(4): a = i * 1.7; tube([(x, y, h * .4), (x + math.cos(a) * .7 * s, y + math.sin(a) * .5 * s, h * .68)], .05 * s, mat('#7a5a44', .95))
    C = [mat(c, .9, noise=.35, noise_scale=3, bump=.6) for c in ('#e2652f', '#e8902f', '#d8452f', '#f0b23c')]
    for i in range(9): a = r.random() * 6.28; q = r.uniform(.2, .95) * s; ball(x + math.cos(a) * q, y + math.sin(a) * q * .8, h * r.uniform(.6, .98), r.uniform(.6, .95) * s, C[i % 4], lumpy=.3)
    for i in range(26): ball(x + r.gauss(0, 1.3 * s), y + r.gauss(0, .9 * s), .02 + (.12 if 3.2 < y < 6.4 else 0), r.uniform(.05, .09), C[i % 4], (1, .8, .15), sub=1)


def strasse():
    box(0, 0, -.1, 120, 6, .1, mat('#77758a', .85, noise=.14, noise_scale=20, bump=.3), 0)
    for i in range(-14, 15): box(i * 3.4, 0, 0, 1.7, .12, .004, mat('#f4eedd', .8), 0)
    for s in (-1, 1):
        box(0, s * 3.1, -.06, 120, .2, .19, mat('#d8d2cc', .8, noise=.1), .02); box(0, s * 4.8, -.1, 120, 3.2, .2, mat('#b9b0aa', .9), 0)
        for i in range(-34, 35):
            for j in range(6): box(i * .52 + (j % 2) * .26, s * (3.45 + j * .52), .06, .51, .51, .062 + r.uniform(0, .004), mat(('#d9c9b4', '#cfbda6', '#e2d4c0')[r.randrange(3)], .9, noise=.08), .008)
    box(0, 40, -.12, 160, 67, .1, mat('#8fb85a', .95, noise=.25, noise_scale=1), 0); box(0, -40, -.12, 160, 67, .1, mat('#8fb85a', .95, noise=.25, noise_scale=1), 0)
    # Almas Haus
    w, X, H = mat('#e9b7a0', .9, noise=.07, noise_scale=1.4, bump=.1), 3.6, 9.0
    for a, b, z0, z1 in ((-X, -.65, 0, H), (.65, X, 0, H), (-.65, .65, 0, 4.0), (-.65, .65, 5.5, H)): box((a + b) / 2, 6.62, z0, b - a, .24, z1 - z0, w, 0)
    box(0, 11.4, 0, 2 * X, .2, H, w, 0); [box(s * (X - .1), 9, 0, .2, 5, H, w, 0) for s in (-1, 1)]
    for z in (3.2, 6.35): box(0, 6.46, z, 2 * X + .1, .1, .16, L_, .02)
    for i in range(12): box(-X + .3 + i * .6, 6.45, 0, .57, .1, .55, mat(('#a8887a', '#b8998a')[i % 2], .9, noise=.15), .02)
    for x in (-2.25, 2.25):
        for z in (1.05, 4.0, 7.0): window(x, 6.48, z, 1.1, 1.45, L_, lit=False); [box(x + s * .78, 6.44, z - .05, .4, .06, 1.55, mat('#5f8f8a'), .015) for s in (-1, 1)]
    window(0, 6.48, 7.0, 1.1, 1.45, L_)
    for s in (-1, 1): box(s * .68, 6.44, 3.96, .1, .14, 1.6, L_, .015); box(s * 1.0, 6.44, 3.95, .42, .06, 1.6, mat('#c8433a'), .015)
    for z in (3.94, 5.48): box(0, 6.44, z, 1.46, .15, .09, L_, .015)
    box(0, 6.33, 3.88, 1.66, .36, .07, L_, .015); box(0, 6.22, 3.95, 1.3, .2, .2, mat('#a9653a', .7, wood=True), .02)
    for i in range(26): ball(r.uniform(-.6, .6), 6.2 + r.uniform(-.07, .07), 4.18 + r.uniform(0, .13), .06, mat(('#5a9a48', '#e8456a', '#ff8aa0', '#ffffff')[i % 4], .9), lumpy=.2, sub=2)
    box(0, 8.6, 3.35, 4.4, 3.8, .1, mat('#b5794a', .6), 0); box(0, 10.3, 3.4, 4.4, .1, 3, mat('#f0dcae', .9), 0); area(0, 8, 6.0, 1.6, 60, '#ffdda8')                     # Zimmer hinter dem Fenster
    box(0, 6.45, .12, 1.15, .14, 2.25, mat('#7a4a2c', .5, wood=True), .02); [box(s * .66, 6.42, .12, .14, .12, 2.35, L_, .01) for s in (-1, 1)]; box(0, 6.42, 2.4, 1.46, .14, .16, L_, .01); box(0, 6.1, .12, 1.7, .6, .14, '#a7a3ad', .02)
    for s in (-1, 1): o = box(0, 0, 0, 2 * X + .7, 3.4, .16, mat('#8a4a44', .85, noise=.25, noise_scale=9, bump=.4), .03); o.location = (0, 9 + s * 1.3, H + .95); o.rotation_euler = (math.radians(-s * 37), 0, 0)
    # Nachbarn
    random.seed(5); W, D = ('#c9dbe0', '#f0d8a8', '#d8c4dc', '#bcd4bc', '#e8b48c'), ('#8a4a40', '#5f6a8a', '#a8503c')
    for i, x in enumerate((-8.6, 8.4, -16.5, 16.4, -24.5, 24.6)): house(x, 9.4, 6.4, 5.4, (5.6, 6.2, 5.2)[i % 3], W[i % 5], D[i % 3], 0, 2, 3, True, ('#4f8a86', None, '#3f6fa8')[i % 3])
    for i, x in enumerate((-13, -4.6, 4.4, 13, 22, -22)):
        a = set(bpy.data.objects); house(0, 0, 6.6, 5.4, (5.4, 6.0)[i % 2], W[(i + 2) % 5], D[(i + 1) % 3], 0, 2, 3, True, ('#3f6fa8', '#a8503c')[i % 2]); bpy.context.view_layer.update()
        from mathutils import Matrix
        for o in set(bpy.data.objects) - a: o.matrix_world = Matrix.Translation((x, -12.5, 0)) @ Matrix.Rotation(math.pi, 4, 'Z') @ o.matrix_world
    for x in (-5.4, 5.2, -12.6, 12.4): ahorn(x, 5.0 if abs(x) < 6 else 5.6)
    for x in (-9, -.4, 9, 17, -17): ahorn(x, -7.4)
    for i in range(-20, 21): box(i * 1.0, -7.0, -.05, .09, .05, .95, '#fbf6ea', .01)
    for z in (.3, .68): box(0, -7.0, z, 41, .04, .08, '#fbf6ea', .01)
    cyl(-3.2, 3.7, .1, .04, 2.75, '#8a93a3'); box(-3.2, 3.66, 2.5, 1.75, .04, .36, mat('#2f56a8', .5), .015); text('Ahornstraße', -3.2, 3.63, 2.68, .28, '#ffffff')
    for i in range(5): cloud(-26 + i * 13, 70, 24 + (i % 2) * 7, 3.4); cloud(-20 + i * 12, -70, 26 + (i % 3) * 5, 3.2)
    bl._world('#6fbdf0', '#fbe6cc', .95); bl._sun((52, 0, 38), 3.3, '#ffe0b0', 1.5)


def innen(w, so, x, y0, h, fx, fb, fz, fh, muster=None):
    """Zimmer mit Fensterloch in der Rueckwand y 3"""
    wm, sm = mat(w, .9, noise=.05, noise_scale=1.4), mat(so, .55, noise=.05)
    for a, b, z0, z1 in ((-x, fx - fb / 2, 0, h), (fx + fb / 2, x, 0, h), (fx - fb / 2, fx + fb / 2, 0, fz), (fx - fb / 2, fx + fb / 2, fz + fh, h)): box((a + b) / 2, 3.1, z0, b - a, .2, z1 - z0, wm, 0)
    for s in (-1, 1):
        box(s * (x + .1), (y0 + 3.2) / 2, 0, .2, 3.2 - y0, h, wm, 0); box(s * (x - .015), (y0 + 3) / 2, 0, .03, 3 - y0, .85, sm, 0); box(s * (x - .03), (y0 + 3) / 2, .85, .06, 3 - y0, .06, L_, .01)
        box(fx + s * (fb / 2 + .03), 2.98, fz - .05, .1, .1, fh + .1, L_, .012)
    box(0, 2.985, 0, 2 * x, .03, .85, sm, 0); box(0, 2.97, .85, 2 * x, .06, .06, L_, .01); box(fx, 2.98, fz + fh, fb + .16, .1, .09, L_, .012); box(fx, 2.94, fz - .08, fb + .3, .24, .06, L_, .012); box(fx, 3.05, fz, .05, .05, fh, L_, .008)
    for i in range(int(2 * x / .24)): c = r.choice((0, .06, .12)); f = '#b5794a'; col = '#%02x%02x%02x' % tuple(int(int(f[j:j + 2], 16) * (1 - c)) for j in (1, 3, 5)); box(-x + (i + .5) * .24, (y0 + 3.2) / 2, -.1, .232, 3.2 - y0, .1, mat(col, .5, wood=True), .004)
    box(0, (y0 + 3.2) / 2, -.2, 2 * x, 3.2 - y0, .14, '#5a3a26', 0); d = box(0, (y0 + 3) / 2, h, 2 * x + .4, 3.4 - y0, .1, mat('#fbf4e4', .9), 0); d.visible_shadow = False
    if muster:
        for j in range(9):
            for i in range(-8, 9):
                a, z = i * .34 + (j % 2) * .17, 1.05 + j * .24
                if abs(a) < x - .08 and z < h - .1 and not (abs(a - fx) < fb / 2 + .14 and fz - .1 < z < fz + fh + .16): ball(a, 2.996, z, .03, mat(muster, .9), (1, .1, 1), sub=1)
    box(fx, 9, -4, 30, .1, 16, mat('#a9dcf6', 1, emit=.9), 0)


def zimmer():
    innen('#d9c6d8', '#8a6a8f', 2.2, -5.4, 2.9, 0, 1.5, .95, 1.5, '#c4a9c6')
    for i, c in enumerate(('#e2652f', '#e8902f', '#d8452f')): ball(-1.8 + i * 1.7, 7.0, .4 + (i % 2) * .5, 1.0, mat(c, .9, noise=.35, noise_scale=3, bump=.6, emit=.12), lumpy=.3)
    tube([(-1.15, 2.86, 2.68), (1.15, 2.86, 2.68)], .02, mat('#e2ab3c', .3, .7))
    box(0, -.5, .0, .95, 6.2, .02, mat('#a83c4e', .95, noise=.1), .004); [box(s * .42, -.5, .021, .05, 6.0, .003, '#f0d08a', 0) for s in (-1, 1)]
    box(1.75, 1.4, 0, .7, 1.7, .85, mat('#9a5a30', .5, wood=True), .02); [ball(1.4, 1.0 + i * .8, .45, .025, mat('#e2ab3c', .3, .7), sub=2) for i in range(2)]
    for i in range(5): x = 1.7; box(x, .75 + i * .3, .86, .03, .2, .26, mat('#c9973a', .4, .4), .006); box(x - .018, .75 + i * .3, .885, .01, .15, .2, ('#f3dcb0', '#cfe0ea')[i % 2], 0); ball(x - .026, .75 + i * .3, 1.0, .035, '#e9b48a', (.2, 1, 1), sub=2)
    for i in range(6): box(-2.17, -2.4 + i * .8, 1.5 + (i % 2) * .22, .04, .5, .4, mat('#8a4b24', .5, wood=True), .01); box(-2.145, -2.4 + i * .8, 1.54 + (i % 2) * .22, .01, .42, .32, ('#cfe0ea', '#f0d9a8', '#c9dcc4')[i % 3], 0)
    cyl(-1.7, 2.4, 0, .16, .32, '#c9623a', r2=.2); [ball(-1.7 + .17 * math.cos(i * 2.4), 2.4 + .17 * math.sin(i * 2.4), .5 + .05 * i, .13, mat('#4f9a4a', .8, noise=.3), lumpy=.2, sub=2) for i in range(12)]
    c, c2 = mat('#5f8f6a', .95, noise=.1, noise_scale=10), mat('#76a680', .95, noise=.08)                    # Sessel, schaut nach +y
    box(0, -3.9, .12, .9, .85, .32, c, .07, seg=5); box(0, -3.8, .4, .62, .66, .14, c2, .06, seg=5); o = box(0, -4.3, .3, .9, .24, .95, c, .1, seg=5)
    for s in (-1, 1): box(s * .42, -3.88, .22, .18, .84, .45, c, .08, seg=5)
    cyl(1.0, -3.7, 0, .24, .6, mat('#9a5a30', .5, wood=True), r2=.26); cyl(1.0, -3.7, .61, .035, .08, '#4f8fc0', r2=.045); cyl(-1.35, -4.2, 0, .02, 1.5, mat('#c9973a', .4, .5)); cyl(-1.35, -4.2, 1.4, .26, .3, mat('#ffe2a0', emit=1.0), r2=.17); point(-1.35, -4.0, 1.5, 26)
    bl._world('#fff4e2', '#fff1dc', .5); area(0, 2.7, 1.8, 1.4, 90, '#fff0d4', rot=(-80, 0, 0)); area(0, -1.5, 2.8, 2, 40, '#ffe6c4')


def brief(x, y, z, a, k, i):
    o = box(x, y, z, .23, .16, .008, mat(('#fffaf0', '#f2e6cc', '#e4eef6', '#f8dcd4', '#efe9c8')[i % 5], .85), .002, a); o.rotation_euler.x = k; o.rotation_euler.y = r.uniform(-.2, .2)
    return o


def buero(voll):
    innen('#a9c4cf', '#4f6f80', 2.8, -5, 3.0, 1.55, 1.3, 1.0, 1.35, '#bcd4dc')
    ho = mat('#9a5a30', .45, wood=True); box(0, .6, .7, 2.1, .95, .06, ho, .02); [box(s * .85, .6, 0, .32, .82, .7, ho, .015) for s in (-1, 1)]; box(0, .18, .12, 1.4, .04, .55, mat('#b8703a', .5, wood=True), .01)
    box(-1.2, 2.95, 1.2, 1.9, .05, 1.25, mat('#7a4a2c', .5, wood=True), .015); box(-1.2, 2.92, 1.26, 1.78, .02, 1.13, mat('#f6f2e8', .5), 0)
    for z in (.4, .95, 1.5, 2.05): box(-2.55, .8, z, .42, 2.2, .04, ho, .01)
    for i in range(36): z = (.44, .99, 1.54)[i % 3]; box(-2.52, -.15 + (i // 3) * .165, z, .32, r.uniform(.1, .15), r.uniform(.34, .44), mat(('#c8433a', '#3f6fa8', '#5f8f6a', '#e2ab3c', '#7a5a8a')[r.randrange(5)], .7), .008)
    cyl(2.3, 1.9, 0, .15, .3, '#c9623a', r2=.19); [ball(2.3 + .16 * math.cos(i * 2.4), 1.9 + .16 * math.sin(i * 2.4), .46 + .05 * i, .13, mat('#4f9a4a', .8, noise=.3), lumpy=.2, sub=2) for i in range(14)]
    box(-.72, .75, .76, .3, .2, .06, mat('#2f3550', .5), .02); box(-.72, .75, .84, .34, .07, .06, mat('#2f3550', .5), .025)      # Telefon
    n = 0
    if voll:                                                         # genau 214 Briefe: zwei Haufen auf dem Tisch, Berg davor, einzelne am Boden
        for (cx, cy, z0, m, s) in ((.62, .45, .77, 62, .26), (-.35, .3, .77, 48, .22), (.25, -.55, .0, 84, .5)):
            for i in range(m):
                u = i / m; R_ = s * (1 - u) + .04; a = r.random() * 6.28; q = R_ * math.sqrt(r.random()); brief(cx + q * math.cos(a), cy + q * math.sin(a) * .8, z0 + .008 + u * (.62 if z0 else .72) * (1 - q / (s * 1.4)), r.uniform(0, 360), r.uniform(-.35, .35), i); n += 1
        for i in range(20): brief(r.uniform(-1.7, 1.7), r.uniform(-2.4, -1.0), .006 + i * .0006, r.uniform(0, 360), 0, i); n += 1
        assert n == 214, n
    bl._world('#fff4e2', '#fff4e2', .6); area(0, -.6, 2.9, 2.2, 90, '#fff0d8'); area(1.55, 2.7, 1.8, 1.2, 60, '#e4f0ff', rot=(-80, 0, 0))


if __name__ == '__main__':
    for v in 'szbc':
        if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
            continue
        reset(7); r.seed(7)
        {'s': strasse, 'z': zimmer, 'b': lambda: buero(1), 'c': lambda: buero(0)}[v]()
        camera((0, -4, 1.6), (0, 3, 1.4), 27)
        render('k5_ahorn', v, {'fenster': (0, 6.42, 4.75)}, exposure=.06)
