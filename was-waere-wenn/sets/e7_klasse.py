"""Folge 7: Klassenzimmer mit offenem Fenster. Ansicht a = innen, Umbau der Kulisse 'klasse' a (Datei bleibt unveraendert): Bruchrechnung an der Tafel,
linkes vorderes Fenster weit offen (echtes Loch y -.175..1.175, z 1.3..2.7), Vorhang weht hinaus, draussen zweiter Stock.
Ansicht b = NEU, dieselbe Schule von aussen (eigene Koordinaten). Fahrten und Standorte: sets/fahrten/e7_klasse.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g1hilfe import *
import e7_g1hilfe as g1

VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
ORANGE = '#ff8f4a'


def vorhang(y0, y1, a0, a1, hin, x=-3.67, z0=1.2, z1=2.88, weit=1.35):
    """Vorhang an der Stange innen (y0..y1), zieht sich oben in das Loch (a0..a1) und weht dann nach -x hinaus. hin = y der Mitte unten."""
    def f(u, v):
        k = 1 - v
        e = min(1, k / .13)
        e = e * e * (3 - 2 * e)
        r = max(0, (k - .12) / .88)
        y = (y0 + (y1 - y0) * u) * (1 - e) + (a0 + (a1 - a0) * u) * e
        y += (hin + (u - .5) * .75 - y) * r ** 1.2
        return (x - weit * r ** 1.05 + math.sin(u * 25 + v * 3) * .03 * (1 + 1.4 * r), y, z0 + (z1 - z0) * v + .5 * r * r + .08 * math.sin(r * 7 + u * 3) * r)
    return tuch(f, 48, 34, mat(ORANGE, .95))


def fluegel(x, y, rot, w=.66, h=1.38, rahmen='#ffffff'):
    """Offener Fensterfluegel, Band bei (x, y), laeuft im Ursprung nach +x."""
    def f():
        for dx in (.035, w - .035):
            box(dx, 0, 0, .07, .05, h, rahmen, .012)
        for z in (0, h * .62, h - .07):
            box(w / 2, 0, z, w - .02, .05, .07 if z != h * .62 else .04, rahmen, .012)
        box(w / 2, 0, .05, w - .1, .008, h - .1, mat('#d8f1ff', .1, alpha=.28), 0)
        ball(w - .035, -.05, h * .45, .02, mat('#e0a83a', .3, .7), sub=2)
    return f, x, y, rot


def offen_a():
    """wird vor dem Licht der Ansicht a aufgerufen: Loch, Fluegel, Vorhang, Draussen im zweiten Stock"""
    for o in list(bpy.context.scene.objects):                       # alte linke Wand
        if o.type == 'MESH' and abs(o.location.x + 3.9) < .02 and o.dimensions.y > 7 and o.dimensions.z > 3:
            bpy.data.objects.remove(o)
    g1.wand(-3.7, 3.7, -3.8, 3.3, mat('#f3c877', noise=.05, noise_scale=1.5), [(-.175, 1.175, 1.3, 2.7)], t=-.2, achse='y')
    RA = '#ffffff'
    for y in (-.175, 1.175):
        g1.box(-3.86, y, 1.27, .24, .09, 1.46, RA, .015)
    for z in (1.24, 2.67):
        g1.box(-3.86, .5, z, .24, 1.44, .09, RA, .015)
    g1.box(-3.7, .5, 1.2, .28, 1.6, .07, RA, .015)
    for y, r in ((-.16, 166), (1.16, 188)):
        f, x, y, r = fluegel(-3.97, y, r)
        g1.bau(f, x, y, 1.31, r)
    tube([(-3.68, -.62, 2.88), (-3.68, 1.62, 2.88)], .02, mat('#8a5a33'))
    for y in (-.62, 1.62):
        ball(-3.68, y, 2.88, .035, mat('#8a5a33'), sub=3)
    vorhang(-.6, -.12, -.12, .2, .28); vorhang(1.12, 1.6, .82, 1.12, .8)
    bau(lambda: picture(0, 0, 0, .95, .68, '#8fd0ff', '#ffe28a', frame='#c98748'), -3.7, -1.55, 1.62, 90)
    bau(lambda: picture(0, 0, 0, .62, .8, '#ffd98a', '#ff8a5c', frame='#c98748'), -3.7, -2.6, 1.56, 90)
    for i in range(9):
        cyl(-3.7, i * .125, .18, .045, .62, mat('#fff3dc', .4), bevel=.02, seg=14)
    g1.box(-3.68, .5, .16, .1, 1.1, .04, '#fff3dc', .01)
    # draussen: Himmel, Wolken, Baumkronen, Daecher weit unten
    with_ = lambda f: licht_egal(neu(f))

    def aussen():
        g1.box(-24, 4, -14, .1, 70, 40, verlauf([(.3, '#dff4ff'), (.5, '#a8dcff'), (.8, '#6fc0ff')], 1.0), 0)
        for y, z, s in ((-3, 4.6, 1.3), (6.5, 3.2, 1.0), (13, 5.8, 1.5), (1.5, 6.8, .9)):
            for i in range(6):
                ball(-21, y + (i - 2.5) * .75 * s, z + (.35 if 0 < i < 5 else 0) * s * (1 + i % 2 * .5), .75 * s, mat('#ffffff', 1, emit=.75), sub=3)
        for i in range(12):
            ball(-19, -14 + i * 3.4, -3.6 + (i % 3) * .5, 3.4, mat('#8fcf8a', 1, emit=.35), lumpy=.2, sub=3)
    with_(aussen)
    for y, z, r, c in ((-1.6, .1, 1.25, '#5aa83c'), (-.2, -.5, 1.2, '#4f9e35'), (3.9, .0, 1.3, '#5aa83c'), (5.6, -.4, 1.5, '#4f9e35'), (2.3, -1.3, 1.2, '#63b045')):
        lm = mat(c, .9, noise=.35, noise_scale=3, bump=.6, emit=.12)
        for k in range(5):
            ball(-8.4 + math.cos(k * 1.3) * .7, y + math.sin(k * 1.3) * r * .55, z + (k % 3) * .28, r * .62, lm, lumpy=.28, sub=4)
    for y, c, d in ((-4.5, '#f0d9b0', '#c65a3a'), (1.2, '#e9c8c0', '#b34f45'), (7.5, '#dfe3c4', '#c65a3a')):
        g1.box(-14, y, -6, 4, 4.4, 4.6, mat(c, .9, emit=.1), 0)
        prism([(-2.6, 0), (2.6, 0), (0, 1.7)], 4.4, mat(d, .9, noise=.2, noise_scale=6, emit=.08), (-14, y, -1.4), (0, 0, 90))


def bruchkreise():
    """statt der ABC-Leiste: Karten mit Bruchkreisen"""
    P = ((2, 1), (3, 1), (4, 1), (4, 3), (6, 1), (8, 1), (8, 3), (3, 2), (6, 5), (8, 7), (5, 2))
    for i, (n, k) in enumerate(P):
        x = tx - 1.9 + i * .38
        g1.box(x, B - .015, 2.6, .33, .02, .35, mat(['#ff8a5c', '#ffd23e', '#6cc4e8', '#8fce6a', '#f08aa8'][i % 5]), .012)
        disc(x, B - .03, 2.775, .13, mat('#fffbe8'), .01)
        for j in range(k):
            a0, a1 = j / n * 6.283, (j + 1) / n * 6.283
            pts = [(0, 0)] + [(math.sin(a0 + (a1 - a0) * t / 8) * .118, math.cos(a0 + (a1 - a0) * t / 8) * .118) for t in range(9)]
            flaechen([[(x + p[0], B - .037, 2.775 + p[1]) for p in pts]], mat('#2f6fae'))
        for j in range(n):
            a = j / n * 6.283
            flaechen([[(x + s[0] * .003 + math.sin(a) * s[1] * .13, B - .039, 2.775 + math.cos(a) * s[1] * .13 - s[0] * .003 * math.sin(a)) for s in ((-1, 0), (1, 0), (1, 1), (-1, 1))]], mat('#2a2140'))


def tafelkreise():
    """rechts an der Tafel: ein Kreis mit drei Vierteln, einer mit einem Achtel"""
    for (x, z, n, k, c) in ((tx + .72, 1.86, 4, 3, '#9fdcff'), (tx + 1.27, 1.56, 8, 1, '#ff9ab0')):
        r = .25
        tube([(x + math.cos(t) * r, yy, z + math.sin(t) * r) for t in [i / 36 * 6.283 for i in range(36)]], .008, ch, True)
        for j in range(n):
            a = j / n * 6.283
            tube([(x, yy, z), (x + math.sin(a) * r, yy, z + math.cos(a) * r)], .006, ch)
        for j in range(k):                                              # Kreideschraffur
            Q_ = 12 if n < 5 else 6
            for q in range(Q_):
                a = (j + (q + .7) / (Q_ + .4)) / n * 6.283
                tube([(x + math.sin(a) * r * .22, yy + .003, z + math.cos(a) * r * .22), (x + math.sin(a) * r * .9, yy + .003, z + math.cos(a) * r * .9)], .005 if n > 4 else .008, mat(c, .95))


_q = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'klasse.py')).read()
_kopf, _rest = _q.split('# ================= Ansicht a: Blick zur Tafel =================\n')
_a = _rest.split('# ================= Ansicht b:')[0]
exec(compile(_kopf, 'klasse.py', 'exec'), globals())
if VIEW in (None, 'a'):
    for _x, _y in (
            ("text('7 x 8 = 56', tx - .8, yy, 2.03, .31, ch,", "text('3/4 + 1/8 = ?', tx - .72, yy, 2.0, .36, ch,"),
            ("text('12 + 9 = 21', tx - .8, yy, 1.68, .31, ch, extrude=.001, font=F)\n", ""),
            ("text('36 : 4 = ?', tx - .8, yy, 1.33, .31, mat('#ffe27a', .95), extrude=.001, font=F)\n", ""),
            ("tube([(hx + a, yy, hz + b) for a, b in", "[(hx + a, yy, hz + b) for a, b in"), ("(.21, .7), (0, .42), (.42, 0))], .008, ch)", "(.21, .7), (0, .42), (.42, 0))]"),
            ("tube([(tx + 1.27 + math.cos(t) * .17, yy, 1.98 + math.sin(t) * .17) for t in [i / 24 * 6.283 for i in range(24)]], .008, mat('#ff9ab0', .9), True)\n", "tafelkreise()\n"),
            ("tube([(tx + 1.05, yy, 1.3), (tx + 1.48, yy, 1.3), (tx + 1.05, yy, 1.62)], .008, mat('#9fdcff', .9), True)\n", ""),
            ("enumerate('ABCDEFGHIJKLM')", "enumerate('')"),
            ("for y in (.1, 2.0):", "for y in (2.45,):"),
            ("((-2.75, 1.35), (2.85, .75), (-2.55, -1.0)", "((-2.75, 1.85), (2.85, .75), (-2.6, -1.2)"),
            ("-1.98, -.95, 0, 25)", "-1.95, -1.25, 0, 25)"),
            ("light_room(sun=(50, 0, -32)", "bruchkreise(); offen_a()\nlight_room(sun=(50, 0, -32)"),
            ("sunpatch([(-.6, 1.35, .75, 2.65), (1.35, 1.35, 2.65, 2.65)]", "sunpatch([(-.17, 1.32, 1.17, 2.7), (1.8, 1.35, 3.1, 2.65)]"),
            ("render('klasse', 'a', {", "render('e7_klasse', 'a', {'brandttafel': (-.5, 2.5, 0), 'brandtfenster': (-2.55, .5, 0), 'wanne': (.3, .8, 0), 'draussen': (-4.4, .5, 1.6), ")):
        assert _a.count(_x) == 1, (_a.count(_x), _x)
        _a = _a.replace(_x, _y)
    exec(compile(_a, 'klasse.py', 'exec'), globals())

# ================= Ansicht b: Schulfassade von aussen =================
if VIEW in (None, 'b'):
    reset(73)
    g1.fein()
    FY, FB, FH = 3.0, 10.6, 9.1
    WM, WEISS, SANDST = mat('#f6c680', .9, noise=.06, noise_scale=1.2), mat('#fff6e6', .7), mat('#c97f5e', .9, noise=.12, noise_scale=3)
    LO = (-1.0, 1.0, 6.7, 8.1)
    g1.wand(-FB, FB, FY, FH, WM, [LO], t=.3)
    g1.box(0, FY - .04, 0, 2 * FB + .1, .14, .55, SANDST, .03)
    for i in range(24):
        g1.box(-FB + .44 + i * .887, FY - .1, .02, .87, .06, .25, mat(('#c97f5e', '#bd7353', '#d18a69')[i % 3], .9, noise=.1), .02); g1.box(-FB + (i % 24) * .887 + .02, FY - .1, .29, .87, .06, .25, mat(('#d18a69', '#c97f5e', '#bd7353')[i % 3], .9, noise=.1), .02)
    for z in (3.2, 6.05):
        g1.box(0, FY - .06, z, 2 * FB + .1, .16, .16, WEISS, .03)
    for x in (-FB + .3, -3.85, 3.85, FB - .3):
        g1.box(x, FY - .05, .55, .5, .14, FH - .55, SANDST, .03)
    XW = (-9.1, -7.2, -5.3, -2.55, 0, 2.55, 5.3, 7.2, 9.1)
    for f, z in enumerate((1.05, 3.85, 6.7)):
        for i, x in enumerate(XW):
            if f == 2 and x == 0 or f == 0 and x == 5.3:
                continue
            w = 1.35 if abs(x) > 3 else 1.6
            window(x, FY - .02, z, w, 1.4, glass='#9fd6f5')
            if abs(x) < 3 or (i + f) % 2:                              # Vorhaenge
                for s in (-1, 1):
                    g1.box(x + s * (w / 2 - .15), FY - .055, z + .05, .2, .012, 1.3, mat(ORANGE, .95, emit=.1), 0)
            if (i * 2 + f) % 3 == 0:                                  # Basteleien an der Scheibe
                for k in range(3):
                    ball(x - .3 + k * .3, FY - .06, z + .5 + (k % 2) * .16, .085, mat(('#ff6f91', '#ffd23e', '#6cc4e8', '#7cc65c')[(i + k + f) % 4], emit=.15), scale=(1, .12, 1), sub=2)
    # Dachkante und Dach
    g1.box(0, FY - .3, FH, 2 * FB + 1.0, 1.2, .16, WEISS, .03); walze(0, FY - .92, FH + .12, .09, 2 * FB + 1.0, mat('#8a97a8', .4, .5))
    for i in range(43):
        o = g1.box(-FB - .2 + i * .505, FY + .75, 0, .49, 3.9, .12, mat(('#c4553c', '#b84a35', '#cf6146')[i % 3], .9, noise=.15), .04); o.location.z = FH + 1.35; o.rotation_euler = (math.radians(37), 0, 0)
    # offenes Fenster im zweiten Stock: Rahmen, Fluegel, Vorhang, Klassenraum dahinter
    for x in (LO[0], LO[1]):
        g1.box(x, FY + .04, LO[2] - .03, .1, .26, 1.46, '#ffffff', .015)
    for z in (LO[2] - .06, LO[3] - .04):
        g1.box(0, FY + .04, z, 2.1, .26, .1, '#ffffff', .015)
    g1.box(0, FY - .12, LO[2] - .12, 2.4, .3, .07, '#ffffff', .015)
    for x, r in ((-.97, -148), (.97, -24)):
        f, x, y, r = fluegel(x, FY - .06, r, w=.92, h=1.36)
        g1.bau(f, x, y, LO[2] + .02, r)

    def vb(s):
        def f(u, v):
            k = (1 - v) ** 1.2
            return (s * (.98 - u * (.3 if s < 0 else .17) + (.25 if s < 0 else .42) * k + math.sin(v * 6) * .05 * k), FY + .22 - 1.0 * k + math.sin(u * 22 + v * 3) * .03, LO[2] + .06 + 1.3 * v + .5 * k * (1 - k * .4) + .05 * math.sin(k * 8 + u * 3) * k)
        return tuch(f, 34, 24, mat(ORANGE, .95))
    vb(-1); vb(1)

    def zimmer():
        L = mat('#f3c877', .9, emit=.36)
        g1.box(0, 7.2, 5.8, 7, .1, 3.2, L, 0); g1.box(0, 7.12, 5.8, 7, .03, 1.15, mat('#5fae9a', .8, emit=.3), 0); g1.box(0, 5.2, 8.95, 7, 4, .1, mat('#fbe6bd', .9, emit=.4), 0); g1.box(0, 5.2, 5.72, 7, 4, .1, mat('#c48a50', .6, emit=.1), 0)
        for x in (-3.5, 3.5):
            g1.box(x, 5.2, 5.8, .1, 4, 3.2, L, 0)
        g1.box(.3, 7.08, 6.95, 2.9, .05, 1.2, mat('#b8763a', emit=.2), .02); g1.box(.3, 7.04, 7.02, 2.76, .03, 1.06, mat('#2c7a58', .9, emit=.2), 0); text('3/4 + 1/8 = ?', .1, 7.02, 7.62, .33, mat('#f4fff4', emit=.4), extrude=.001, font=F_)
        for i in range(12):
            prism([(-.13, 0), (.13, 0), (0, -.28)], .008, mat(['#ff6f5a', '#ffd23e', '#59b8e6', '#7cc65c'][i % 4], emit=.25), (-2.6 + i * .47, 6.9, 8.72 - .1 * math.sin(i * .9)))
    F_ = 'Baloo2-ExtraBold.ttf'
    zimmer()
    area(0, 5.0, 8.8, 2.2, 60, '#ffe9c4')
    # Eingang rechts
    dx = 5.3
    g1.box(dx, FY - .05, 0, 2.2, .2, 2.75, WEISS, .03); g1.box(dx, FY - .12, .32, 1.7, .1, 2.2, mat('#3a7fb5', .5), .02)
    for s in (-1, 1):
        g1.box(dx + s * .42, FY - .18, 1.15, .56, .03, 1.2, mat('#bfe6ff', .12, emit=.3), 0); g1.box(dx + s * .42, FY - .18, .45, .6, .03, .52, mat('#4f97cc', .5), .02); g1.box(dx + s * .1, FY - .22, 1.1, .035, .05, .4, mat('#e0a83a', .3, .7), .01)
    g1.box(dx, FY - .175, .32, .04, .03, 2.2, '#2f6d9e', 0)
    for i in range(2):
        g1.box(dx, FY - .55 - i * .32 + .2, 0, 2.6 + i * .4, .8 + i * .5, .32 - i * .16, mat('#cfc4b8', .9, noise=.1), .02)
    g1.box(dx, FY - .55, 2.75, 2.9, 1.2, .14, mat('#c4553c', .8), .03)
    g1.box(-5.3 + 5.3, FY - .1, 2.62, 3.0, .1, .5, mat('#3a7fb5', .5), .03); text('SCHULE', 0, FY - .16, 2.87, .36, '#ffffff', extrude=.012)
    # Wiese, Gebuesch, Weg
    terrain(70, 50, mat('#7cc552', .95, noise=.2, noise_scale=.8), 0, -10, -.004)
    grass(-7, -4.5, 7, 2.4, 2600, '#6dbb45', .085); grass(-10, -8, 6, -3, 700, '#79c94e', .08); grass(-9, -3, 9, 2.6, 900, '#8bd45c', .07)
    flowers(-7, -2.5, -2.3, 1.9, 26, h=.13); flowers(2.4, -2.5, 4, 1.9, 12, h=.13)
    for i in range(11):
        for s in (-1, 1):
            g1.box(dx + s * .43 + (i % 2) * .06, 1.35 - i * .72, -.05, .82, .68, .075, mat(random.choice(('#dfc7a4', '#d2b892', '#e8d3b3')), .9, noise=.1), .03)
    g1.box(dx, -2.2, -.1, 2.0, 8.6, .1, '#a58c68', .02)
    G1, G2 = mat('#4f9e3c', .9, noise=.35, noise_scale=4, bump=.6), mat('#5fb045', .9, noise=.35, noise_scale=4, bump=.6)
    for i in range(12):                                               # das Gebuesch: x -2..2, y 2, bis 1,2 m
        x = -1.75 + i * .318
        ball(x, 2.05 + (i % 2) * .12, .42, .43, (G1, G2)[i % 2], lumpy=.28); ball(x + .1, 1.92 - (i % 3) * .06, .3, .33, (G2, G1)[i % 2], lumpy=.3); ball(x, 2.12, .84 - .05 * (i in (0, 11)), .33, (G2, G1)[(i // 2) % 2], lumpy=.3)
    for i in range(80):
        a = random.uniform(-1.9, 1.9)
        z = random.uniform(.25, 1.08)
        ball(a, 1.62 + abs(z - .5) * .42 + random.uniform(-.03, .03), z, .032, mat(random.choice(('#ffffff', '#ffe08a', '#ff9fb8'))), scale=(1, .5, 1), sub=2)
    for x, y, r in ((-7.8, 2.3, .55), (-6.4, 2.35, .45), (-4.6, 2.35, .5), (3.1, 2.4, .42), (7.8, 2.3, .55), (9.3, 2.3, .5)):
        bush(x, y, r, '#58a63f', 5)
    tree(-9.6, .2, 5.0, '#58a63a', s=1.25); tree(9.8, -.6, 5.2, '#4f9e35', s=1.3); tree(-13.5, 5, 6, '#4f9e35', s=1.5)
    bau(lambda: bench(0, 0, 0, '#d9573f'), -5.4, 1.5)
    for i in range(5):                                                # Fahrradstaender mit zwei Raedern
        tube([(7.2 + i * .4, 1.0, 0), (7.2 + i * .4, 1.0, .55), (7.2 + i * .4, 1.5, .55), (7.2 + i * .4, 1.5, 0)], .02, mat('#8a97a8', .3, .6))
    for x, c in ((7.4, '#3f7fd1'), (8.2, '#e8553c')):
        for y in (.75, 1.75):
            tube([(x, y + math.cos(t / 20 * 6.283) * .3, .32 + math.sin(t / 20 * 6.283) * .3) for t in range(20)], .025, '#2f3550', True)
        tube([(x, .75, .32), (x, .95, .8), (x, 1.45, .75), (x, 1.25, .32), (x, .95, .72)], .022, mat(c, .4)); tube([(x, 1.75, .32), (x, 1.45, .75), (x, 1.42, .9)], .02, mat(c, .4)); tube([(x - .22, .92, .95), (x, .97, .92), (x + .22, .92, .95)], .016, '#2f3550'); g1.box(x, 1.42, .88, .13, .24, .06, '#3a2c2c', .02)
    g1.box(15.2, 5.5, 0, 8.6, 5, 4.2, mat('#e8b0a0', .9, noise=.06), .03); g1.box(15.2, 5.2, 4.2, 9.2, 6, .2, WEISS, .03)
    for i in range(4):
        window(12.4 + i * 1.9, 3.0, 2.2, 1.5, 1.3, glass='#9fd6f5')
    for i in range(9):
        ball(-34 + i * 7.5, 34, .5, 5.5, mat('#8fcf7a', 1, noise=.2, noise_scale=.6), lumpy=.15, sub=3)
    cloud(-11, 30, 15, 2.2); cloud(5, 34, 19, 1.8); cloud(23, 32, 15, 2.6)
    light_day(sun=(50, 0, 28), power=3.3, ambient=.7)
    camera((-5.5, -8.5, 1.6), (0, 3, 4.3), 24)
    render('e7_klasse', 'b', {'matten': (0, .9, 0), 'brandt': (0, .9, 0), 'busch': (0, 2, 0), 'jule': (1.5, .7, 0), 'du': (-1.7, .3, 0), 'fenster': (0, 3.2, 5.8)}, exposure=.0)
