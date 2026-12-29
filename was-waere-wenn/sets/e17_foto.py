"""Folge 17: Fotowand im Flur, sechs LEERE Rahmen in einer Reihe (die Bilder malt die Engine). Meter, x rechts, y nach hinten, z hoch.
Ansicht a. Wand y 0 (Schauseite -y), x -2,2..7,4, Boden z 0, Decke 2,6. Tapete, unten Paneel, zwischen den Rahmen drei Wandlampen, warmes Abendlicht.
BILDFLAECHEN: Ecke oben links o, Vektor nach rechts r, Vektor nach unten u, alle in der Ebene y -0,030 (auch als Anker bild<n>_o, _r, _u; _r und _u sind die Ecken oben rechts und unten links):
  1 o (0,070, -0,030, 1,700) r 0,46 u 0,34 | 2 o (0,905, -0,030, 1,745) r 0,33 u 0,43 | 3 o (1,650, -0,030, 1,715) r 0,58 u 0,41
  4 o (2,660, -0,030, 1,750) r 0,36 u 0,46 | 5 o (3,360, -0,030, 1,680) r 0,46 u 0,33 | 6 o (4,200, -0,030, 1,725) r 0,56 u 0,42
Danach (x 5,2..5,6) Haken mit roter Hundeleine und Zeichnung, fuer die Reserve der Fahrt."""
from e17_klhilfe import *
BILD = [(.07, 1.70, .46, .34), (.905, 1.745, .33, .43), (1.65, 1.715, .58, .41), (2.66, 1.75, .36, .46), (3.36, 1.68, .46, .33), (4.20, 1.725, .56, .42)]   # x links, z oben, breit, hoch
YB = -.030


def rahmen(x, z, b, h, art):
    """Rahmen um die Bildflaeche, jeder anders, haengt eine Spur schief wirkt echt; die Bildflaeche selbst bleibt genau gerade."""
    c = ('#a8632f', '#e0b23c', '#5f8f7a', '#c4503a', '#7a4a2c', '#f0e4c8')[art]; br = (.045, .05, .04, .045, .055, .042)[art]; pp = (.035, .03, .045, .03, 0., .04)[art]
    m = {0: holz_(c, 'x', .4), 1: metall('#e0b45a', .3, .14), 4: holz_(c, 'x', .4)}.get(art) or anstrich(c, .4, .3, .8, '#c9a878'); mz = {0: holz_(c, 'z', .4), 4: holz_(c, 'z', .4)}.get(art) or m
    a, e, o, u = x - pp - br, x + b + pp + br, z + pp + br, z - h - pp - br; X, Z = (a + e) / 2, (o + u) / 2
    for zz in (o - br, u):
        box(X, -.022, zz, e - a, .044, br, m, .01); box(X, -.04, zz + br * .32, e - a - br * .7, .016, br * .36, m, .006)
    for xx in (a + br / 2, e - br / 2):
        box(xx, -.0215, u + br * .5, br, .043, o - u - br, mz, .01); box(xx, -.0395, u + br * .5, br * .36, .016, o - u - br, mz, .006)
    if pp:
        kiste(X, -.018, u + br * .8, e - a - br * 1.6, .02, o - u - br * 1.6, mat('#f7efdc', .95, noise=.04, noise_scale=30), 0)
        d = mat('#d9ccb0', .9)                                             # Schnittkante des Passepartouts
        for q in (z, z - h - .004):
            box(x + b / 2, YB + .001, q, b + .008, .004, .004, d, 0)
        for q in (x - .002, x + b + .002):
            box(q, YB + .001, z - h, .004, .004, h, d, 0)
    kiste(x + b / 2, YB + .004, z - h, b, .008, h, mat('#efe6d2', .7, noise=.03, noise_scale=8), 0)
    if art == 1:
        for sx, sz in ((a, o), (e, o), (a, u), (e, u)):
            ball(sx + (.022 if sx == a else -.022), -.045, sz + (-.022 if sz == o else .022), .026, m, (1, .6, 1), sub=3)
    if art == 5:
        for i in range(18):
            t = i / 17; ball(a + .02 + (e - a - .04) * t, -.05, o - .02, .008, metall('#e0b45a', .3), sub=2); ball(a + .02 + (e - a - .04) * t, -.05, u + .02, .008, metall('#e0b45a', .3), sub=2)


def leine_():
    r = anstrich('#c8372c', .55, .3, .5, '#7a2a20'); g = metall('#d5d8dc', .3); h = holz_('#a8632f', 'x', .4); box(0, -.012, 0, .3, .024, .09, h, .01)
    for x in (-.09, .09):
        tube([(x, -.02, .06), (x, -.07, .05), (x, -.085, .075)], .006, messing()); ball(x, -.085, .08, .01, messing(), sub=2)
    P_ = [(-.09 + .05 * math.cos(t), -.078 - .006 * math.sin(3 * t), -.07 + .125 * math.sin(t)) for t in [k / 26 * 6.283 for k in range(27)]]; tube(P_, .009, r)
    tube([(-.06, -.08, .03), (-.05, -.085, -.2), (-.075, -.08, -.42), (-.05, -.08, -.5)], .008, r); tube([(-.05, -.08, -.5), (-.04, -.08, -.54), (-.052, -.08, -.57), (-.062, -.08, -.54), (-.05, -.08, -.5)], .004, g)
    tuch(lambda u, q: (.09 + (u - .5) * .1, -.075 - .012 * math.sin(u * 9), .06 - q * .34), 14, 10, stoff('#5f8fb0', '#e8dcc0', 1, .03))


def bauen(v):
    start(17); X0, X1, Y0, H = -2.2, 7.4, -2.4, 2.6; wt = tapete('#eec78a', '#e4b775', .22, '#b0523a', .3); un = anstrich('#f4e6c6', .42, .3, .5, unten=.35); W_ = an_wand('x', 0, -1)
    kiste((X0 + X1) / 2, .05, 0, X1 - X0, .1, H, wt, 0); n = 40; b = (X1 - X0) / n
    W_(X0, X1, 0, .014, 0, .95, un, 0); W_(X0, X1, 0, .05, .95, .995, un, .012); W_(X0, X1, 0, .03, .93, .955, un, .006)
    for i in range(n // 2):
        W_(X0 + i * 2 * b + .06, X0 + (i * 2 + 2) * b - .06, .01, .026, .2, .86, un, .008)
    leiste('x', X0, X1, 0, -1, oben=1, H=H, m=un); bretter(X0, X1, Y0, 0, 'x', '#b9783f', .14, seed=3); kiste((X0 + X1) / 2, -1.1, 0, X1 - X0 - .8, 1.1, .012, flausch('#a8483c', '#6e2a24'), .004)
    r = random.Random(2)
    for i, (x, z, w, h) in enumerate(BILD):
        with grp('rahmen%d' % (i + 1)):
            rahmen(x, z, w, h, i)
        ANK['bild%d_o' % (i + 1)] = (x, YB, z); ANK['bild%d_r' % (i + 1)] = (x + w, YB, z); ANK['bild%d_u' % (i + 1)] = (x, YB, z - h)
        q = x + w / 2; ball(q, -.012, z + .17, .008, messing(), sub=2); tube([(q - w * .3, -.01, z + .07), (q, -.014, z + .172), (q + w * .3, -.01, z + .07)], .0015, mat('#8a7a5a', .8))
    for x in (-.32, 2.445, 5.02):                                             # Wandlampen: Messing, Stoffschirm
        with grp('lampen'):
            bau(wandlampe, x, 0, 1.62)
        point(x, -.26, 1.84, 1.7, '#ffc680', .06)
    bau(leine_, 5.4, 0, 1.78)
    bau(lambda: zettel(.24, .3, '#fff6e0', 0, None, 3), 5.98, 0, 1.42, 0, 1, (0, 4)); [tube([(5.98 + math.cos(q) * a, -.016, 1.5 + math.sin(q) * a * 1.4) for q in [k / 14 * 3.1416 for k in range(15)]], .005, mat(c, .9)) for a, c in ((.085, '#d8432f'), (.072, '#f2b63c'), (.059, '#5f9f5a'), (.046, '#4f8fd0'))]
    box(5.98, -.02, 1.7, .07, .004, .028, mat('#f0dc96', .5), 0, 5)
    for i in range(9):                                                        # Gebrauchsspuren: Nagelloecher und ein heller Fleck, wo frueher ein Bild hing
        ball(r.uniform(-.2, 5), -.001, r.uniform(1.15, 1.95), .003, mat('#5a4030', 1), (1, .3, 1), sub=1)
    bl._world('#f4dcc0', '#f4dcc0', .34); flaechenlicht(1.6, -2.3, 2.5, 6.5, .8, 95, '#ffe0b4', (2.3, 0, 1.3)); flaechenlicht(-1.8, -1.6, 1.9, .8, 1.2, 26, '#ffd29a', (2.4, 0, 1.4)); welt_ohne_mis()
    fertig('e17_foto', v, ((2.4, -4.6, 1.5), (2.4, 0, 1.4), 26), .0)


for v in ansicht('a'):
    bauen(v)
