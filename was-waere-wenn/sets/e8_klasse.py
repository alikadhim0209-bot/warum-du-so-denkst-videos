"""Folge 8: Klassenzimmer im zweiten Stock und Kantine. Umbau der Kulisse 'klasse' b (Datei bleibt unveraendert).
Ansicht b = Riesenrad im Aufbau (obere Boegen fehlen, Kran daneben), c = dasselbe Zimmer mit fertigem Rad, k = Kantine.
Linke Wand: breites Fensterband, echtes Loch y -.28..2.98, z 1.3..2.7; Rad in 170 m Entfernung, vom Doppeltisch aus links hinten.
b/c: Doppeltisch Mitte (0, 0), Platte 1.7 x .56, z .705; Stuehle (-.42, .62) und (.42, .62). Einzelplatz hinten rechts: Stuhl (2.6, 2.5), Tisch (2.6, 1.95).
k: lange Tische 2,6 x .6, z .74: vorn links leer (-1.6, .3), hinten rechts (1.3, 1.9). Baenke dahinter y .78 / 2.38 und davor y -.18 / 1.42, Sitz z .45. Ausgabe: Oeffnung in der Rueckwand x -.7..2.9, z 1.02..2.1.
Fahrten: sets/fahrten/e8_klasse.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e7_g1hilfe as g1
import e8_g2hilfe as g8
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
_q = g8.quelle('klasse')
_kopf = _q[:_q.index('# ================= Ansicht a: Blick zur Tafel')]
_b = _q[_q.index('# ================= Ansicht b: Pult von vorn'):]
_b = _b[:_b.index("light_room(sun=(50, 0, -32)")]
for a_, n_ in (
        ("for y in (.4, 2.3):\n    place(lambda: (outlook(1.35, 1.4)", "for y in ():\n    place(lambda: (outlook(1.35, 1.4)"),
        ("place(lambda: chair('#e8553c'), 0, .62, 0)", "place(lambda: chair('#e8553c'), -.42, .62, 0); place(lambda: chair('#3f8fd0'), .42, .62, 0)\nplace(lambda: (desk(.85), pencils(.26, .1, .705, '#5db04a')), 2.6, 1.95, 0); place(lambda: chair('#ffb52e'), 2.6, 2.5, 0)"),
        ("(1.55, 1.55))):", "(1.3, 1.5))):"),
        ("    place(lambda: exam(), .02, -.02, .707, 180 + 5)\n", "    book(.5, -.05, .705, .2, .28, .02, '#3f7fd1', 8)\n"),
        ("    book(-.56, .04, .705, .27, .35, .045, '#e8553c', 7); book(-.55, .05, .75, .24, .31, .035, '#3f7fd1', -5)\n", "    book(-.52, -.04, .705, .2, .28, .02, '#e8553c', -6)\n"),
        ("    ball(-.55, .04, .835, .055, mat('#7cc65c', .3)); cyl(-.55, .04, .88, .005, .03, '#5a3a22', seg=6)\n", ""),
        ("pencils(.62, .1, .705, '#3f7fd1')", "pencils(.0, .16, .705, '#3f7fd1')"),
        ("o = cyl(.33, -.08", "o = cyl(.12, -.1"), ("o = cyl(.33 + .084, -.08 + .066", "o = cyl(.12 + .084, -.1 + .066"), ("box(.42, .12, .705, .07", "box(-.14, .02, .705, .07")):
    assert _b.count(a_) == 1, (_b.count(a_), a_)
    _b = _b.replace(a_, n_)
exec(compile(_kopf, 'klasse.py', 'exec'), globals())
RA, B, F = '#ffffff', 3.5, 'Baloo2-ExtraBold.ttf'


def fensterband(vorhang='#ff8f4a'):
    """Linke Wand mit breitem Fenster (vier Fluegel), Vorhaenge nur aussen."""
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH' and abs(o.location.x + 3.9) < .02 and o.dimensions.y > 6 and o.dimensions.z > 3:
            bpy.data.objects.remove(o)
    g1.wand(-3.7, 3.7, -3.8, 3.3, mat(WANDF, noise=.05, noise_scale=1.5), [(-.28, 2.98, 1.3, 2.7)], t=-.2, achse='y')
    for i in range(5):
        y = -.28 + i * .815
        box(-3.87, y, 1.27, .16, .09 if i in (0, 4) else .055, 1.46, RA, .014)
    for z, w in ((1.24, .1), (2.67, .1), (2.24, .045)):
        box(-3.87, 1.35, z, .15, 3.34, w, RA, .014)
    box(-3.72, 1.35, 1.2, .3, 3.5, .07, RA, .015)
    tube([(-3.67, -.85, 2.88), (-3.67, 3.4, 2.88)], .02, mat('#8a5a33'))
    for y0, y1 in ((-.82, -.2), (2.92, 3.38)):
        place(lambda: curtain(y0, y1, 1.02, 2.88, mat(vorhang, .95), 5, .035, 0), -3.67, 0, 0, 90)
    for i in range(16):                                                      # Heizkoerper
        cyl(-3.71, .35 + i * .125, .18, .045, .62, mat('#fff3dc', .4), bevel=.02, seg=14)
    for i, (y, c) in enumerate(((.62, '#e07a3f'), (2.3, '#3f8fc9'))):
        cyl(-3.68, y, 1.27, .07, .12, mat(c, .6), r2=.09, bevel=.008)
        for k in range(9):
            a = k * .7; ball(-3.68 + math.cos(a) * .05, y + math.sin(a) * .07, 1.45 + (k % 3) * .045, .045, mat('#5fae5a', .8), (.7, 1.2, .6), sub=2)


def draussen(fertig):
    """Zweiter Stock: Daecher der Stadt, kahle Baeume, Riesenrad. Boden z -7."""
    R, Z = random.Random(8), -7
    LU = '#e6dccb'
    f = lambda c, k: g8.misch(c, LU, k)
    g1.himmel(-420, 0, 1, 1, [(0, '#ffffff'), (1, '#ffffff')])
    bpy.data.objects.remove(bpy.context.scene.objects[-1])
    P = box(-430, 130, -30, .5, 1500, 340, g1.verlauf([(.07, '#f7ecd8'), (.13, '#cfe0e8'), (.28, '#a2cbe8'), (.6, '#7fb8e4')], 1.0), 0)
    L = lambda c, k=0: mat(f(c, k), .9, emit=.34)
    N = g8.Netz()
    N.poly([(-3000, -900, Z), (-6, -900, Z), (-6, 900, Z), (-3000, 900, Z)][::1], L('#b4b06a', .1))
    for x, y, r, hh, c in ((-330, -40, 120, 30, '#a9a070'), (-350, 120, 150, 38, '#b3a873'), (-320, 260, 130, 32, '#a39b6e'), (-300, -190, 110, 26, '#b3a873')):
        ball(x, y, Z, 1, L(c, .25), (40, r, hh), sub=4)
    WA, DA = ('#fbe3b8', '#f7c9a0', '#dfe8d4', '#bfdcd6', '#f5b8a0', '#fff0d2'), ('#c9553a', '#b04a35', '#d06a45', '#8f5a4a')
    rad = Vector((-162, 52))
    for i in range(420):
        x, y = -R.uniform(26, 300), R.uniform(-150, 330)
        d = math.hypot(x, y)
        if (Vector((x, y)) - rad).length < 34 or (abs(x * 52 / -162 - y) < 9 and d < 165) or (x > -60 and abs(y - 24) < 14):
            continue
        w, t, hh = R.uniform(7, 11), R.uniform(7, 10), R.uniform(5, 9.5)
        if d < 60:
            hh = R.uniform(4.6, 7.4)
        k = min(.55, d / 480); a = math.atan2(-y, -x) + R.choice((0, 1.571)) + R.uniform(-.25, .25); ca, sa = math.cos(a), math.sin(a)
        W, D_, G_ = L(R.choice(WA), k), L(R.choice(DA), k), L('#7a94b0', k)
        Q_ = lambda u, v, z: (x + u * ca - v * sa, y + u * sa + v * ca, Z + z)
        N.quader(x, y, Z, w, t, hh, W, math.degrees(a)); rh = t * .42
        N.poly([Q_(-w / 2 - .3, -t / 2 - .4, hh - .2), Q_(w / 2 + .3, -t / 2 - .4, hh - .2), Q_(w / 2 + .3, 0, hh + rh), Q_(-w / 2 - .3, 0, hh + rh)], D_); N.poly([Q_(-w / 2 - .3, 0, hh + rh), Q_(w / 2 + .3, 0, hh + rh), Q_(w / 2 + .3, t / 2 + .4, hh - .2), Q_(-w / 2 - .3, t / 2 + .4, hh - .2)], D_)
        for s in (-1, 1):
            N.poly([Q_(s * w / 2, -t / 2, hh - .02), Q_(s * w / 2, t / 2, hh - .02), Q_(s * w / 2, 0, hh + rh - .05)], W)
        if d < 170:
            for s in (-1, 1):
                for fl in range(int(hh // 2.8)):
                    for j in range(3):
                        u = (j - 1) * w * .3; N.poly([Q_(u + p, s * (t / 2 + .04), 1.1 + fl * 2.8 + q) for p, q in ((-.55, 0), (.55, 0), (.55, 1.3), (-.55, 1.3))], G_)
                        if j < 2:
                            v = (j - .5) * t * .5; N.poly([Q_(s * (w / 2 + .04), v + p, 1.1 + fl * 2.8 + q) for p, q in ((-.55, 0), (.55, 0), (.55, 1.3), (-.55, 1.3))], G_)
            N.quader(*Q_(w * .25, t * .2, hh), .8, .8, rh + .6, L('#a8573c', k), math.degrees(a))
    N.fertig()
    for i, (x, y, hh) in enumerate(((-13, 7.2, 9.6), (-22, -2.5, 9), (-30, 17, 11), (-17, 17, 9), (-40, 6, 10), (-24, 31, 11))):
        g8.kahl(x, y, hh, .22, f('#8a6238', .12), blatt=70, z=Z, seed=30 + i, tiefe=5, blattr=.16, farben=('#e2b23c', '#d9862e', '#c9672c'))
    g8.riesenrad(-162, 52, Z, rot=72, fertig=fertig, dunst=LU, k=.06, dick=1.7)
    B_ = g8.Netz()                                                            # Budendaecher davor
    for i in range(11):
        x, y = -128 - R.uniform(0, 16), 20 + i * 5.4
        B_.dreh(x, y, [(2.6, Z + 2.6), (0.05, Z + 5.4)], L(g8.RADFARBEN[i % 6], .15), 8); B_.quader(x, y, Z, 3.2, 3.2, 2.7, L('#fff2dc', .1))
    B_.fertig()


def zimmer(v):
    global WANDF
    WANDF = '#f3c877'
    exec(compile(_b, 'klasse.py', 'exec'), globals())
    fensterband()
    # rechte Wand: Pinnwand mit Herbstbildern, Landkarte, Waschbecken
    place(lambda: (box(0, -.03, 1.42, 2.1, .05, 1.1, mat('#b8763a', wood=True), .02), box(0, -.06, 1.48, 1.98, .01, .98, mat('#dfa863', 1, noise=.2, noise_scale=30), 0), [drawing(-.72 + i % 4 * .48, -.066, 1.54 + i // 4 * .47, i * 3 + 1) for i in range(8)]), 3.8, 1.7, 0, -90)
    place(lambda: (poster(0, 0, 1.35, 1.3, .95, '#8fd0ea'), [ball(x, -.02, z, .16, mat(c, .8), (sx, .06, sz), lumpy=.3, sub=3) for x, z, c, sx, sz in ((-.35, 1.95, '#7cc04a', 1.2, .9), (-.25, 1.6, '#e2b23c', .7, 1.1), (.2, 1.9, '#d9734a', 1.4, .8), (.3, 1.62, '#5fae5a', .8, .8))]), 3.8, -.4, 0, -90)
    fg = globals()['fg']
    light_room(sun=(50, 0, -32), power=1.9, ambient=.54, fill=52, h=3.0, y=0, warm='#ffecd0')
    sunpatch([(-.2, 1.35, 1.32, 2.65), (1.4, 1.35, 2.9, 2.65)], -W / 2, 2.8, 33, slant=-.12, lim=W / 2 - .3)
    g1.licht_egal(g1.neu(lambda: draussen(v == 'c')))
    area(-3.55, 1.35, 2.0, 1.6, 26, '#eef4ff', rot=(0, -90, 0))
    camera((1.55, -.85, 1.25), (-.3, .75, 1.08), 28)
    render('e8_klasse', v, {'du': (-.42, .62, 0), 'edda': (.42, .62, 0), 'tisch': (0, 0, .705), 'brandt': (-.2, -.75, 0), 'einzel': (2.6, 2.5, 0), 'einzeltisch': (2.6, 1.95, .705), 'rad': (-162, 52, 15), 'gang': (0, 1.7, 0)}, fg=fg, exposure=.12)


def langtisch(x, y, seed):
    """2,6 x .6, z .74, zwei Baenke; auf dem Tisch nur Krug, Servietten, Salz."""
    R = random.Random(seed)
    box(x, y, .7, 2.6, .6, .04, mat('#e9b36a', .45, wood=True), .016); box(x, y, .62, 2.4, .44, .08, mat('#c98746', wood=True), .01)
    st = mat('#4a6fa5', .4, .3)
    for s in (-1, 1):
        for t in (-.2, .2):
            tube([(x + s * 1.12, y + t, .03), (x + s * 1.0, y + t * .8, .64)], .022, st)
        tube([(x + s * 1.1, y - .2, .1), (x + s * 1.1, y + .2, .1)], .016, st)
    for dy, c in ((.48, '#e8553c'), (-.48, '#e8553c')):
        box(x, y + dy, .415, 2.5, .28, .04, mat(c, .55), .016)
        for s in (-1, 1):
            tube([(x + s * 1.0, y + dy - .1, .0), (x + s * 1.0, y + dy - .1, .4), (x + s * 1.0, y + dy + .1, .4), (x + s * 1.0, y + dy + .1, 0)], .016, st)
    q = x + (-.42 if seed == 1 else .1)
    cyl(q, y + .06, .74, .065, .17, mat('#a9dff0', .15), r2=.055, bevel=.01); tube([(q + .06, y + .06, .87), (q + .12, y + .06, .84), (q + .06, y + .06, .77)], .009, mat('#a9dff0', .15))
    box(q + .24, y + .08, .74, .13, .09, .08, mat('#ffc23e', .6), .01); box(q + .24, y + .08, .81, .09, .012, .06, '#fffaf0', .002)
    for i, c in enumerate(('#fffaf0', '#8a5a33')):
        cyl(q - .16 - i * .06, y + .1, .74, .022, .07, mat(c, .4), bevel=.005)


def kantine():
    global WANDF
    WANDF = '#fbe2ae'
    reset(9)
    room(7.6, 7, 3.3, wall=WANDF, floor='#e0c49a', wall2='#8fcfc0', planks=False)
    ceiling(7.6, 7, 3.3, '#fff2da')
    fensterband('#ffd05a')
    tiles(-3.8, 3.8, -3.5, 3.5, .5, '#f0ddb8', '#d9c096', '#c4ad86', rough=.5)
    B = 3.5
    for o in list(bpy.context.scene.objects):                                # Rueckwand raus, neue mit Oeffnung
        if o.type == 'MESH' and o.dimensions.x > 7 and o.location.y > 3.35 and o.dimensions.y < .5 and o.dimensions.z > .2:
            bpy.data.objects.remove(o)
    X0, X1, Z0, Z1 = -.7, 2.9, 1.02, 2.1
    g1.wand(-3.9, 3.9, B, 3.3, mat(WANDF, noise=.05, noise_scale=1.5), [(X0, X1, Z0, Z1)])
    for a, b, c, d in ((-3.8, X0, 0, 1.5), (X1, 3.8, 0, 1.5), (X0, X1, 0, Z0 - .02)):       # helle Kacheln
        walltiles(a, b, c + .1, d, .2, .2, B - .012, '#d8f0ea', '#a9cfc6')
    for a, b in ((-3.8, X0 - .06), (X1 + .06, 3.8)):
        box((a + b) / 2, B - .03, 1.5, b - a, .05, .05, mat('#e8553c', .5), .01)
    box(0, B - .025, 0, 7.6, .05, .1, '#ffffff', .012)
    ST = mat('#cfd6e0', .28, .65)
    box((X0 + X1) / 2, B - .17, Z0 - .05, X1 - X0 + .2, .62, .05, ST, .015)     # Tresen
    for i in range(4):
        tube([(X0 - .1, B - .56 + i * .045, Z0 - .1), (X1 + .1, B - .56 + i * .045, Z0 - .1)], .012, ST)   # Schiebeschienen
    for x in (X0 + .1, 1.1, X1 - .1):
        tube([(x, B - .02, .84), (x, B - .54, .9)], .016, ST)
    for x in (X0, X1):
        box(x, B + .08, Z0, .08, .3, Z1 - Z0, mat('#fff4dc', .5), .012)
    box((X0 + X1) / 2, B + .08, Z1, X1 - X0 + .16, .3, .08, mat('#fff4dc', .5), .012)
    for i in range(12):                                                       # Markise
        w = (X1 - X0 + .3) / 12; o = box(X0 - .15 + (i + .5) * w, B - .2, Z1 + .16, w * .99, .5, .035, mat(('#e8553c', '#fff4dc')[i % 2], .8), .01); o.rotation_euler.x = math.radians(24)
        cyl(X0 - .15 + (i + .5) * w, B - .425, Z1 + .02, w / 2 * .98, .03, mat(('#e8553c', '#fff4dc')[i % 2], .8), rot=(90, 0, 0), seg=20)
    # Kueche dahinter
    walltiles(-1.6, 3.8, 0, 3.0, .2, .2, 6.0, '#eef6f2', '#c4d8d2'); box(1.1, 4.8, -.1, 5.6, 2.6, .1, mat('#cfc0a0'), 0); box(1.1, 4.95, 3.0, 5.6, 2.5, .1, '#fff3dc', 0)
    box(-1.65, 4.8, 0, .1, 2.6, 3, mat('#dfeee8'), 0); box(3.85, 4.8, 0, .1, 2.6, 3, mat('#dfeee8'), 0)
    box(1.1, 5.65, 0, 4.6, .62, .92, ST, .02)
    for i, (x, r, h, c) in enumerate(((-.4, .2, .3, '#e8553c'), (.25, .25, .36, '#cfd6e0'), (.95, .2, .26, '#ffb52e'), (1.65, .27, .4, '#cfd6e0'), (2.4, .2, .28, '#3f8fc9'))):
        cyl(x, 5.6, .92, r, h, mat(c, .3, .5 if c == '#cfd6e0' else 0), bevel=.02); cyl(x, 5.6, .92 + h, r * 1.02, .03, ST, r2=r * .5, bevel=.008); ball(x, 5.6, .98 + h, .03, '#2f3550', sub=2)
    box(1.0, 5.6, 2.35, 2.6, .8, .3, ST, .03); prism([(-1.3, 0), (1.3, 0), (.5, .4), (-.5, .4)], .7, ST, (1.0, 5.6, 2.64))
    for i in range(6):
        x = -.2 + i * .42; tube([(x, 5.25, 2.33), (x, 5.25, 1.98)], .008, ST); ball(x, 5.25, 1.93, .05, ST, (1, .5, 1), sub=2)
    for x, c in ((-.15, '#e2503f'), (.5, '#f2b632'), (1.15, '#7cc04a'), (1.8, '#f3e3c0')):                 # Wannen in der Ausgabe
        box(x, B + .32, Z0 - .02, .58, .44, .07, ST, .015); box(x, B + .32, Z0 + .045, .5, .36, .02, mat('#8a94a4', .4), 0)
        for k in range(16):
            ball(x + random.uniform(-.2, .2), B + .32 + random.uniform(-.14, .14), Z0 + .075, random.uniform(.03, .05), mat(c, .6), sub=2)
        ball(x, B + .3, Z0 + .84, .07, mat('#fff0c0', emit=3), (1, 1, .7), sub=3); cyl(x, B + .3, Z0 + .87, .11, .1, mat('#e8553c', .4), r2=.04)
        tube([(x, B + .3, Z0 + .96), (x, B + .3, Z1 + .02)], .008, '#2f3550')
    for i in range(12):                                                       # Tellerstapel, Tabletts
        cyl(2.52, B - .14, Z0 + i * .014, .125, .012, mat(('#fffaf0', '#f0e6d2')[i % 2], .3), bevel=.003)
    for i in range(8):
        box(-3.0, B - .3, .82 + i * .02, .5, .36, .016, mat(('#e8553c', '#f2b632', '#3f8fc9')[i % 3], .5), .007, (i % 3 - 1) * 2)
    box(-3.0, B - .3, 0, .6, .46, .82, mat('#e9b36a', wood=True), .02); box(-3.0, B - .54, .1, .5, .02, .6, mat('#d29a50', wood=True), .012); box(-2.2, B - .28, 0, .66, .44, .82, mat('#e9b36a', wood=True), .02)
    for i, c in enumerate(('#cfd6e0', '#e2ab3c', '#cfd6e0')):                  # Besteckbecher
        cyl(-2.4 + i * .2, B - .28, .82, .07, .13, mat('#fff4dc', .5), r2=.08, bevel=.006)
        for k in range(7):
            a = k * .9; tube([(-2.4 + i * .2 + math.cos(a) * .03, B - .28 + math.sin(a) * .03, .85), (-2.4 + i * .2 + math.cos(a) * .055, B - .28 + math.sin(a) * .055, 1.05)], .008, mat(c, .3, .6))
    # Rueckwand links: Speiseplan mit Bildern, Uhr
    box(-2.3, B - .03, 1.72, 1.5, .05, .98, mat('#b8763a', wood=True), .02); box(-2.3, B - .06, 1.78, 1.38, .012, .86, mat('#fff8e6', .9), 0)
    text('Diese Woche', -2.3, B - .07, 2.5, .13, '#e8553c', extrude=.002, font=F)
    for i in range(5):
        x = -2.82 + i * .26; disc(x, B - .07, 2.16, .1, mat('#ffffff', .4)); disc(x, B - .075, 2.16, .075, mat('#dfeaf0', .4)); box(x, B - .069, 1.9, .16, .006, .022, '#8a94a4', 0); box(x, B - .069, 1.85, .11, .006, .022, '#b9c0cc', 0)
        ball(x, B - .08, 2.15, .05, mat(('#f2b632', '#e2503f', '#7cc04a', '#c9772c', '#ff9a5c')[i], .7), (1.2, .2, .8), lumpy=.2, sub=2)
    clock(3.35, B, 2.3, .24, '#3f7fd1'); poster(3.35, B, 1.62, .5, .42, '#ffe08a'); ball(3.35, B - .02, 1.82, .1, mat('#e2473a'), (1.05, .08, 1), sub=3); ball(3.41, B - .025, 1.94, .035, mat('#5db04a'), (1.4, .1, .7), sub=2)
    # rechte Wand: Schwingtuer mit Bullaugen, Geschirrwagen, Bilder
    def tuer():
        box(0, -.02, 0, 1.6, .05, 2.2, mat('#fff4dc', .5), .015)
        for s in (-1, 1):
            box(s * .36, -.05, .02, .7, .04, 2.08, mat('#3f8f88', .5), .015); cyl(s * .36, -.075, 0, .16, .02, mat('#fff4dc', .4), rot=(90, 0, 0)).location.z = 1.5; cyl(s * .36, -.085, 0, .125, .02, mat('#bfe6f0', .1, emit=.35), rot=(90, 0, 0)).location.z = 1.5
            box(s * .1, -.085, .9, .05, .02, .3, ST, .008); box(s * .36, -.075, .06, .62, .01, .22, ST, .004)
    place(tuer, 3.8, 1.0, 0, -90)
    def wagen():
        for x in (-.4, .4):
            for y in (-.22, .22):
                cyl(x, y, .06, .016, 1.25, ST); ball(x, y, .045, .045, '#2f3550', sub=2)
        for z in (.2, .55, .9, 1.25):
            box(0, 0, z, .84, .5, .025, ST, .008)
        for z in (.225, .575, .925):
            for s in (-1, 1):
                for i in range(5):
                    cyl(s * .2, 0, z + i * .016, .14, .014, mat('#fffaf0', .3), bevel=.003)
        for i in range(4):
            cyl(-.27 + i * .18, .02, 1.275, .045, .1, mat(('#e8553c', '#ffc23e', '#5db04a', '#3f8fc9')[i], .4), r2=.052)
    place(wagen, 3.42, -.55, 0, -90)
    for i, y in enumerate((2.55, -.55, -1.5)):
        place(lambda: drawing(0, 0, 0, i + 1), 3.8, y, 1.75, -90, 1.7)
    place(lambda: plant(0, 0, 1.1, '#e07a3f'), 3.4, 3.0)
    P = [(-3.8 + i * .38, B - .12, 3.06 - .14 * math.sin((i % 7) / 7 * 3.14)) for i in range(21)]
    tube(P, .008, '#8a5a33')
    for i, p in enumerate(P[:-1]):
        prism([(-.1, 0), (.1, 0), (0, -.2)], .008, mat(('#ff6f5a', '#ffd23e', '#59b8e6', '#7cc65c', '#f08aa8')[i % 5]), (p[0] + .19, p[1], p[2] - .01))
    langtisch(-1.6, .3, 1); langtisch(1.3, 1.9, 2)
    for x, y in ((-1.6, .3), (1.3, 1.9)):
        g1.haengelampe(x, y, 2.5, 3.3, c='#3f8f88', r=.26, an=1.6, watt=5)
    light_room(sun=(50, 0, -34), power=1.9, ambient=.58, fill=50, h=3.0, y=-.2, warm='#fff0d8')
    sunpatch([(-.2, 1.35, 1.32, 2.65), (1.4, 1.35, 2.9, 2.65)], -W / 2, 2.2, 33, slant=-.12, lim=W / 2 - .3)
    area(1.1, 4.7, 2.9, 1.8, 60, '#fff3e0')
    g1.licht_egal(g1.neu(lambda: draussen(False)))
    camera((-3.2, -2.9, 1.8), (.6, 1.4, .95), 26)
    render('e8_klasse', 'k', {'du': (-1.6, .78, 0), 'edda': (1.3, 2.38, 0), 'tisch_du': (-1.6, .3, .74), 'tisch_edda': (1.3, 1.9, .74), 'vorn': (1.3, 1.42, 0), 'ausgabe': (1.1, 2.9, 0)}, exposure=-.28)


for v in ('b', 'c', 'k'):
    if VIEW in (None, v):
        kantine() if v == 'k' else zimmer(v)
