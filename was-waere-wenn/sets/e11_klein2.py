"""Baumodul zu e11_klein (Paris, Oma, DUs Zimmer). anmelden(g) traegt die Ansichten in g['BAU'] ein."""
from e11_haus import *

FN = 'Baloo2-ExtraBold.ttf'
_b = leihen(globals(), 'baeckerei', ['placed', 'krume', 'laib', 'baguette', 'broetchen', 'croissant', 'torte', 'korb', 'spw', 'korb_mit', 'muffin'])
placed, laib, baguette, broetchen, croissant, torte, korb, korb_mit, muffin = [_b[k] for k in ('placed', 'laib', 'baguette', 'broetchen', 'croissant', 'torte', 'korb', 'korb_mit', 'muffin')]


# ================================================================ Paris
def eiffelturm(x, y, h, c='#a98f8f', e=.35):
    """Eiffelturm aus Streben, Basisbreite .52 h."""
    m = mat(c, .9, emit=e)
    b = lambda t: h * (.26 * (1 - t) ** 2.6 + .012)                    # halbe Breite auf Hoehe t
    Z = [i / 22 for i in range(23)]
    r = h * .0075
    for sx in (-1, 1):
        for sy in (-1, 1):
            tube([(x + sx * b(t), y + sy * b(t), h * t) for t in Z], r, m)
            tube([(x + sx * b(t) * .66, y + sy * b(t), h * t) for t in Z if t < .42], r * .8, m)
            for i in range(9):
                t0, t1 = i * .045, (i + 1) * .045
                tube([(x + sx * b(t0), y + sy * b(t0), h * t0), (x + sx * b(t1) * .66, y + sy * b(t1), h * t1)], r * .45, m); tube([(x + sx * b(t0) * .66, y + sy * b(t0), h * t0), (x + sx * b(t1), y + sy * b(t1), h * t1)], r * .45, m)
    for i in range(12):
        t0, t1 = .42 + i * .045, min(.96, .42 + (i + 1) * .045)
        tube([(x - b(t0), y - b(t0), h * t0), (x + b(t1), y - b(t1), h * t1)], r * .45, m); tube([(x + b(t0), y - b(t0), h * t0), (x - b(t1), y - b(t1), h * t1)], r * .45, m)
    for t, d in ((.185, .02), (.4, .014), (.93, .012)):
        box(x, y, h * t, 2.25 * b(t), 2.25 * b(t), h * d, m, 0)
    tube([(x + math.cos(a) * b(.02) * .72, y - b(.1), h * .165 * math.sin(a)) for a in [k / 16 * math.pi for k in range(17)]], r * .8, m)
    cyl(x, y, h * .96, h * .004, h * .07, m)


def pariser_haus(b, t, etagen=4, wand='#f0dcba', laden='#8fb0b8', seed=0, erd=3.2, achsen=4):
    """Pariser Haus, Mitte unten im Ursprung, Schauseite y 0 nach -y: heller Stein, Balkongitter, blaugraues Mansarddach."""
    r = random.Random(seed)
    w, w2, gi, sch = mat(wand, .9, noise=.06, noise_scale=1.2), mat(dunkler(wand, 1.07), .85), mat('#3a4a5a', .5), mat('#6f8398', .7, noise=.1, noise_scale=2)
    E, h = 2.75, erd + etagen * 2.75
    box(0, t / 2, 0, b, t, h, w, 0)
    for z in [erd] + [erd + E * i for i in range(2, etagen + 1)]:
        box(0, -.06, z - .1, b + .06, .2, .16, w2, .02)
    q = b / achsen
    gl = [mat('#8fb6c8', .15, emit=.12), mat('#a8c8d4', .15, emit=.15), mat('#ffdc98', .3, emit=.5)]
    G1 = []
    for i in range(achsen):
        x = -b / 2 + (i + .5) * q
        for e in range(etagen):
            z = erd + e * E + .28
            box(x, -.03, z - .02, .98, .1, 1.98, w2, .015); box(x, -.05, z, .8, .08, 1.84, r.choice(gl[:2] + gl), .004); box(x, -.1, z, .035, .02, 1.84, w2, 0); box(x, -.1, z + 1.25, .8, .02, .035, w2, 0)
            for s in (-1, 1):
                if r.random() < .8:
                    box(x + s * .68, -.05, z, .4, .05, 1.84, mat(laden, .7), .006)
            box(x, -.27, z - .06, 1.1, .4, .07, w2, .01)
            for zz in (z + .02, z + .74):
                G1 += [((x - .52, -.45, zz), (x + .52, -.45, zz))]
            G1 += [((x - .52 + k * .13, -.45, z), (x - .52 + k * .13, -.45, z + .75)) for k in range(9)]
            if r.random() < .3:
                for k in range(6):
                    ball(x - .38 + k * .15, -.42, z + .22, .09, mat(r.choice(('#d9422f', '#e2557a', '#4f9a4a', '#4f9a4a')), .9), sub=2)
    F_ = []
    for (x0, y0, z0), (x1, y1, z1) in G1:
        d = .012
        F_.append([(x0 - (d if x0 == x1 else 0), y0, z0 - (d if z0 == z1 else 0)), (x1 + (d if x0 == x1 else 0), y0, z0 - (d if z0 == z1 else 0)), (x1 + (d if x0 == x1 else 0), y0, z1 + (d if z0 == z1 else 0)), (x0 - (d if x0 == x1 else 0), y0, z1 + (d if z0 == z1 else 0))])
    flaeche(F_, gi)
    prism([(-.12, 0), (t, 0), (t, 2.3), (.75, 2.3)], b + .1, sch, (0, 0, h), (0, 0, 90)) if False else flaeche([[(-b / 2 - .05, -.1, h), (b / 2 + .05, -.1, h), (b / 2 + .05, .75, h + 2.2), (-b / 2 - .05, .75, h + 2.2)], [(-b / 2 - .05, .75, h + 2.2), (b / 2 + .05, .75, h + 2.2), (b / 2 + .05, t, h + 2.5), (-b / 2 - .05, t, h + 2.5)]] + [[(s * (b / 2 + .05), -.1, h), (s * (b / 2 + .05), .75, h + 2.2), (s * (b / 2 + .05), t, h + 2.5), (s * (b / 2 + .05), t, h)] for s in (-1, 1)], sch)
    for i in range(achsen):
        x = -b / 2 + (i + .5) * q
        box(x, .35, h + .35, .95, .9, 1.35, w2, .02); box(x, -.11, h + .45, .7, .04, 1.1, gl[i % 2], .004); cyl(x, .35, h + 1.7, .5, .95, sch, rot=(90, 0, 0), seg=20).location = (x, .35, h + 1.62)
    for s in (-.3, .32):
        box(b * s, 1.6, h + 2.0, .9, .5, 1.5, mat('#c98a6a', .9), .02)
        for k in range(3):
            cyl(b * s - .28 + k * .28, 1.6, h + 3.5, .08, .35, mat('#b5603c', .9), seg=12)


def paris(v):
    bl_, gold = '#2a6470', '#f2c46a'
    X0, X1 = -.95, 4.3                                                 # Eckhaus der Baeckerei, Fassade y 0
    # Gehweg und Strasse: Kopfsteine
    r = random.Random(5)
    box(0, 0, -.32, 60, 160, .1, mat('#8f8a94', .9), 0)
    F_ = [[], [], [], []]
    for j in range(44):
        y = -6.4 + j * .26
        for i in range(52):
            x = -8.2 + i * .26 + (j % 2) * .13
            if not (x > X0 - 1.35 and y > -2.1):
                F_[r.randrange(4)].append([(x + .008, y + .008, -.118), (x + .25, y + .008, -.118), (x + .25, y + .25, -.118), (x + .008, y + .25, -.118)])
    for f, c in zip(F_, ('#a89f9c', '#b5aaa3', '#9d9698', '#c2b5a8')):
        flaeche(f, mat(c, .75, noise=.1, noise_scale=8))
    box(-2, 30, -.22, 13, 60, .098, mat('#a89f9c', .8, noise=.12, noise_scale=3), 0)
    F_ = [[], [], []]
    for j in range(5):
        for i in range(14):
            x0 = X0 - 1.3 + i * .6 + (j % 2) * .3; y0 = -2.0 + j * .5
            F_[r.randrange(3)].append([(x0 + .006, y0 + .006, .002), (x0 + .594, y0 + .006, .002), (x0 + .594, y0 + .494, .002), (x0 + .006, y0 + .494, .002)])
    box((X0 + X1) / 2 + .2, -.75, -.12, X1 - X0 + 3.3, 2.7, .12, mat('#c9b490', .85), .01); box(X0 - .72, 16.12, -.12, 1.4, 31, .12, mat('#d9c4a0', .85), .01)
    for f, c in zip(F_, ('#e0cba6', '#d9c29a', '#e6d3b2')):
        flaeche(f, mat(c, .8, noise=.08, noise_scale=6))
    # Haus der Baeckerei
    st = mat('#f0dcba', .9, noise=.06, noise_scale=1.5)
    with grp('haus'):
        wand(X0, X1, 0, 6.4, st, [(-.55, 1.55, .72, 2.12), (1.85, 2.85, 0, LH_)], t=.1)
        kiste(X0 + .05, 5.05, 0, .1, 9.9, 6.4, st, 0); kiste(X1 - .05, 5, 0, .1, 9.8, 6.4, st, 0)
        hb, hb2 = mat(bl_, .5, noise=.05), mat('#347885', .5)
        W_ = an_wand('x', 0, -1)
        for a, b, z0, z1 in ((X0 + .02, -.55, 0, 2.5), (1.55, 1.85, 0, 2.5), (2.85, X1 - .02, 0, 2.5), (-.55, 1.55, 0, .7), (-.55, 1.55, 2.12, 2.5), (1.85, 2.85, LH_, 2.5)):
            W_(a, b, 0, .06, z0, z1, hb, .006)
        for a, b in ((X0 + .08, -.62), (1.6, 1.8), (2.93, 3.5), (3.58, X1 - .1)):
            W_(a, b, .05, .075, .15, .62, hb2, .008); W_(a, b, .05, .075, .74, 2.02, hb2, .008)
        for i in range(3):
            W_(-.5 + i * .69, .13 + i * .69, .05, .075, .15, .62, hb2, .008)
        W_(X0 - .06, X1 + .06, 0, .16, 2.5, 3.02, hb, .02); W_(X0 - .1, X1 + .1, 0, .24, 3.02, 3.1, mat('#fff1d6', .7), .015); W_(X0 - .02, X1 + .02, 0, .1, 0, .1, mat('#c9b490', .85), .01)
        text('BOULANGERIE', 1.68, -.172, 2.77, .4, gold, extrude=.012, font=FN)
        for x in (-.55, .5, 1.55):
            W_(x - .035, x + .035, -.06, .08, .7, 2.14, hb2, .01)
        W_(-.6, 1.6, -.06, .16, .66, .73, mat('#fff1d6', .7), .012); W_(-.6, 1.6, -.02, .08, 1.7, 1.75, hb2, .008)
        # Laden innen
        kiste(1.7, 2.3, 0, 5.1, .08, 3.0, mat('#ffe0a8', .9), 0); kiste(-.8, 1.2, 0, .06, 2.2, 3.0, mat('#ffdca0', .9), 0); kiste(4.15, 1.2, 0, .06, 2.2, 3.0, mat('#ffdca0', .9), 0); box(1.7, 1.2, -.05, 5, 2.4, .05, mat('#d99a6a', .5), 0); licht_egal([box(1.7, 1.2, 2.9, 5, 2.4, .06, mat('#fff1d6', .9), 0)])
        holz = mat('#a5602c', .55, wood=True)
        box(.5, .42, .66, 2.1, .62, .05, holz, .008)
        for z in (1.2, 1.62, 2.04):                                      # Regal hinten mit Broten
            box(1.7, 2.1, z, 4.6, .34, .035, holz, .006)
            for i in range(11):
                k = r.random(); x = -.35 + i * .41
                (placed(lambda: laib(.13, r.choice(('#d98a3e', '#b5662c', '#e0a050'))), x, 2.08, r.uniform(-20, 20), z=z + .035) if k < .55 else placed(korb_mit(broetchen, 5, w=.34, d=.26, h=.1), x, 2.08, 0, z=z + .035) if k < .8 else placed(lambda: laib(.1, '#c47a36'), x, 2.08, 90, z=z + .035))
        def staender():                                                  # Baguettes stehend im Korb
            korb(.36, .3, .3)
            for i in range(9):
                a = i * 2.4; o = placed(lambda: baguette(.62), 0, 0, 0)
                T = Matrix.Translation((math.cos(a) * .075, math.sin(a) * .06, .36)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(math.radians(-82), 4, 'Y')
                for q in o:
                    q.matrix_world = T @ q.matrix_world
        placed(staender, -.28, .42, 0, z=.71, s=.95)
        placed(korb_mit(croissant, 6, w=.5, d=.4), .25, .36, 8, z=.71, s=1.0); placed(korb_mit(broetchen, 8), .28, .66, 0, z=.71)
        placed(lambda: torte('#e2557a', '#fff3e0', '#d9422f'), .78, .36, 0, z=.71, s=.95)
        cyl(1.24, .4, .71, .03, .12, WEISS_, bevel=.004); cyl(1.24, .4, .83, .2, .012, WEISS_)
        for i in range(7):                                               # Toertchen
            a = i * .9; placed(lambda: muffin(('#d9422f', '#f2c46a', '#7fae5a')[i % 3], '#d99a4a'), 1.24 + (math.cos(a) * .13 if i else 0), .4 + (math.sin(a) * .13 if i else 0), 0, z=.842, s=.9)
        for x, t in ((.25, '1 €'), (.78, '18 €'), (1.24, '3 €')):
            box(x, .13, .715, .13, .01, .075, WEISS_, .003); text(t, x, .124, .75, .045, '#c8453c', extrude=.001, font=FN)
        for x in (.0, 1.0, 2.35, 3.4):
            q = ball(x, .9, 2.42, .07, mat('#fff1cc', .5, emit=2.5), sub=3); q.visible_shadow = False; tube([(x, .9, 2.48), (x, .9, 2.9)], .006, '#3a3a45')
        flaechenlicht(.5, .9, 2.8, 2.2, 1.2, 60, '#ffd79a', (.5, .9, 0)); flaechenlicht(2.9, .9, 2.8, 1.8, 1.2, 40, '#ffd79a', (2.9, .9, 0))
        box(2.9, 1.55, 0, 1.7, .5, .95, holz, .015); box(2.9, 1.5, .95, 1.8, .6, .04, mat('#fff1d6', .4), .01); placed(korb_mit(croissant, 5), 2.6, 1.5, 0, z=.99)
        loch('laden', 2.35, .05, 0, bl_, '#347885', 'fenster')
        # Obergeschoss
        for x in (-.05, 1.65, 3.35):
            box(x, -.03, 3.45, 1.12, .1, 2.2, mat('#fff1d6', .8), .015); box(x, -.05, 3.5, .92, .08, 2.05, mat('#9cc0d0', .15, emit=.15), .004); box(x, -.1, 3.5, .04, .02, 2.05, mat('#fff1d6', .8), 0)
            for s in (-1, 1):
                box(x + s * .69, -.05, 3.48, .3, .05, 2.08, mat('#8fb0b8', .7), .008)
                for k in range(16):
                    box(x + s * .69, -.08, 3.55 + k * .12, .22, .014, .05, mat('#7a9ca6', .7), 0)
            for k in range(11):
                cyl(x - .58 + k * .116, -.42, 3.36, .009, .62, mat('#2f3a4a', .5), seg=8)
            tube([(x - .6, -.02, 3.98), (x - .6, -.42, 3.98), (x + .6, -.42, 3.98), (x + .6, -.02, 3.98)], .014, mat('#2f3a4a', .5)); box(x, -.22, 3.28, 1.3, .46, .08, mat('#fff1d6', .8), .012)
            for k in range(9):
                ball(x - .45 + k * .11, -.38, 3.5 + .03 * (k % 2), .09, mat(('#d9422f', '#4f8a4a', '#e2557a')[k % 3], .9), sub=2)
    with grp('markise'):                                                # gestreifte Markise
        n, MX0, MX1, ML, a = 26, -.85, 4.15, 1.15, .5
        q = (MX1 - MX0) / n
        for i in range(n):
            m = mat(('#d9422f', '#fff1d6')[i % 2], .9, noise=.04)
            x = MX0 + (i + .5) * q
            o = box(0, 0, 0, q - .001, ML, .016, m, 0); o.location = (x, -.2 - ML / 2 * math.cos(a), 2.98 - .02 - ML / 2 * math.sin(a)); o.rotation_euler = (a, 0, 0)
            y, z = -.2 - ML * math.cos(a), 2.95 - ML * math.sin(a)
            prism([(-q / 2, .02), (q / 2, .02), (q / 2, -.12)] + [(q / 2 * math.cos(t), -.12 - .055 * math.sin(t)) for t in [k / 8 * math.pi for k in range(1, 8)]] + [(-q / 2, -.12)], .012, m, (x, y, z))
        for x in (MX0 + .06, MX1 - .06):
            tube([(x, -.16, 2.3), (x, -.2 - ML * math.cos(a) + .04, 2.95 - ML * math.sin(a) - .02)], .014, mat('#3a4a5a', .5, .4))
    # Strasse mit Haeusern nach hinten, Turm
    for i, (y, b, e, w, l) in enumerate(((3.5, 9, 3, '#f3e0c0', '#8fb0b8'), (12.8, 8.4, 4, '#ecd2b0', '#a8b89a'), (22, 9, 3, '#f0dcc4', '#8fa8c0'))):
        bau(lambda: pariser_haus(b, 6, e, w, l, i, achsen=4), -6.7, y, -.1, 90)
    for i, (y, b, e, w, l) in enumerate(((15.3, 9, 3, '#efd8b4', '#8fa8b8'),)):
        bau(lambda: pariser_haus(b, 6, e, w, l, 7 + i, achsen=4), X0 + .1, y, -.1, -90)
    bau(lambda: pariser_haus(9.5, 6, 3, '#ecd6c0', '#a8b89a', 21, achsen=4), X1 + 4.85, .35, 0); box(X1 + 4.9, .2, 0, 8.6, .3, 2.7, mat('#8a4a3c', .6), .02); box(X1 + 4.9, .03, .6, 7.8, .04, 1.7, mat('#ffe0a0', .3, emit=.4), 0); [box(X1 + 1.05 + k * 1.93, .0, .6, .12, .06, 1.7, mat('#8a4a3c', .6), .008) for k in range(5)]; box(X1 + 5, -.75, -.12, 10, 2.7, .118, mat('#d9c29a', .85), .01)
    for i in range(3):                                                  # Erdgeschosse links: Laeden
        y = -.2 + i * 3.0
        c = ('#b5483c', '#4f7a5a', '#8a5a8a')[i]
        box(-6.62, y, -.1, .2, 2.6, 2.7, mat(c, .6), .02); box(-6.5, y, .5, .04, 2.2, 1.6, mat('#ffe0a0', .3, emit=.45), 0)
        for k in range(3):
            box(-6.47, y - 1.1 + k * 1.1, .5, .05, .06, 1.6, mat(c, .6), .006)
        for k in range(12):
            o = box(0, 0, 0, .9, .21, .02, mat((c, '#fff1d6')[k % 2], .9), 0); o.location = (-6.1, y - 1.2 + k * .218, 2.5); o.rotation_euler = (0, .45, 0)
        bau(lambda: text(('FLEURS', 'LIVRES', 'CAFÉ')[i], 0, 0, 0, .34, '#fff1d6', extrude=.008, font=FN), -6.5, y, 2.78, 90)
    H_ = neu(lambda: [box(-3.6, 44, -.3, 9, .3, 3.2, mat('#8fa890', 1, emit=.3), 0)] + [ball(-7 + i * .9, 43, 2.6 + .5 * (i % 3), 1.5, mat(('#8fae8a', '#a0ba94')[i % 2], 1, emit=.28), sub=3) for i in range(9)])
    licht_egal(H_)
    licht_egal(neu(lambda: eiffelturm(-4.4, 84, 25, '#b59a98', .42)))
    licht_egal(neu(lambda: [box(0, 130, -4, 220, .1, 90, verlauf([(0, '#ffe6c0'), (.2, '#f6dcd0'), (.45, '#a8d4ee'), (1, '#6fb4e8')], .95), 0)]))
    for x, y, z, s in ((-13, 110, 33, 3.2), (4, 112, 40, 4), (-22, 112, 22, 2.6)):
        licht_egal(neu(lambda: [ball(x + (k - 2) * s * .85, y, z + .3 * s * (k % 2), s * (1 - .16 * abs(k - 2)), mat('#ffffff', 1, emit=.75), scale=(1, .1, .72), sub=3) for k in range(5)]))
    with grp('kram'):
        # Laterne
        lm = mat('#2f4a50', .5, .3)
        x, y = X0 - 1.0, 1.6
        cyl(x, y, 0, .13, .25, lm, r2=.08, bevel=.02); cyl(x, y, .25, .04, 2.6, lm); cyl(x, y, 2.85, .1, .05, lm); cyl(x, y, 2.9, .1, .36, mat('#ffe6b0', .3, emit=.7), r2=.17, seg=6, smooth=False); cyl(x, y, 3.26, .2, .16, lm, r2=.03, seg=6, smooth=False); ball(x, y, 3.45, .035, lm, sub=2)
        # Bistrotisch mit zwei Stuehlen, Rad, Baeumchen, Tafel
        def bistro():
            me = mat('#3f7f86', .45, .4)
            cyl(0, 0, .72, .31, .025, mat('#fff1d6', .35), bevel=.008); cyl(0, 0, .02, .022, .7, me)
            for k in range(3):
                a = k * 2.094 + .5; tube([(0, 0, .12), (math.cos(a) * .24, math.sin(a) * .24, .015)], .014, me)
            cyl(.06, -.05, .745, .07, .008, WEISS_); cyl(.06, -.05, .752, .035, .055, WEISS_, r2=.045, bevel=.006); cyl(-.12, .08, .745, .1, .01, WEISS_); placed(croissant, -.12, .08, 40, z=.755)
        def stuhl():
            me, ge = mat('#3f7f86', .45, .4), mat('#e8c07a', .8, noise=.25, noise_scale=60)
            cyl(0, 0, .43, .2, .03, ge, bevel=.01)
            for a in (-.14, .14):
                tube([(a * 1.2, .19, 0), (a, .15, .43), (a * .95, .21, .88)], .012, me); tube([(a * 1.2, -.17, 0), (a, -.13, .43)], .012, me)
            tube([(-.133, .21, .88), (0, .23, .95), (.133, .21, .88)], .012, me); box(0, .205, .62, .24, .015, .2, ge, .03)
        bau(bistro, -1.55, -.75, .002); bau(stuhl, -1.95, -.35, .002, 50); bau(stuhl, -1.05, -.45, .002, -40)
        bau(lambda: fahrrad('#d9604a', '#f7e8cb'), -2.55, 3.1, -.1, 82)
        for x in (1.7, 3.05):
            cyl(x, -.32, 0, .17, .32, mat('#b5603c', .8), r2=.22, bevel=.015); cyl(x, -.32, .3, .022, .45, mat('#7a4f2e', .8)); ball(x, -.32, .95, .27, mat('#4f8f4a', .9, noise=.3, noise_scale=6), lumpy=.16)
            for i in range(9):
                a = i * 2.4; ball(x + math.cos(a) * .24, -.32 + math.sin(a) * .24, .86 + .03 * (i % 7), .024, mat('#f2b63c', .7), sub=2)
        def tafel():
            h = mat('#a5602c', .5, wood=True)
            for s in (-1, 1):
                o = box(0, 0, 0, .56, .03, .95, h, .01); o.location = (0, s * .13, .47); o.rotation_euler = (s * .27, 0, 0)
            o = box(0, 0, 0, .46, .02, .78, mat('#33504a', .95), .005); o.location = (0, -.155, .49); o.rotation_euler = (-.27, 0, 0)
            for t, z, q, c in (('CROISSANT', .74, .088, '#ffe27a'), ('BAGUETTE', .58, .092, '#fff6e6'), ('CAFÉ', .43, .1, '#fff6e6'), ('2 €', .26, .12, '#ff9fb0')):
                text(t, 0, -.17 + (z - .49) * .277 - .006, z, q, c, rot=(74.5, 0, 0), extrude=.001, font=FN)
        bau(tafel, 3.6, -1.35, 0, 16)
        cyl(X0 - .75, 5.5, 0, .5, 2.6, mat('#4f7a5a', .6), bevel=.02); cyl(X0 - .75, 5.5, 2.6, .62, .12, mat('#3f6a4a', .6), bevel=.02); ball(X0 - .75, 5.5, 2.72, .5, mat('#3f6a4a', .6), (1, 1, .75), sub=4)      # Litfasssaeule
        for i, c in enumerate(('#f2c46a', '#d9604a', '#8fc4d4', '#f3e0ba')):
            a = -2.3 + i * .75; o = box(0, 0, 0, .62, .012, 1.1, mat(c, .8), .004); o.location = (X0 - .75 + math.cos(a) * .5, 5.5 + math.sin(a) * .5, 1.45); o.rotation_euler = (0, 0, a + math.pi / 2)
    bl._world('#cfe6ff', '#fff0dc', .75); bl._sun((57, 0, -42), 4.2, '#ffe0ae', .9)
    return dict(cam=((-2.85, -5.4, 1.6), (.0, 0, 1.75), 24), ank={'laden': (2.35, .05, 0), 'du': (2.05, -.75, 0), 'auslage': (.5, .1, .72), 'tisch': (-1.55, -.75, .745), 'turm': (-4.4, 84, 0)})


WEISS_ = '#fff8ec'


# ================================================================ Oma
def oma(v):
    an_ = v == 'omal'
    X0, X1 = -6.0, 5.2
    bs = mat('#c9705a', .9, noise=.12, noise_scale=3)
    # Boden: Kiesweg, Beete, Wiese
    box(0, -4, -.2, 40, 26, .1, mat('#5f8a5a', .95, noise=.2, noise_scale=2), 0); grass(-6.2, -5.2, -.95, -.9, 900, '#6a9a5a', .1); grass(.95, -5.2, 6.2, -.9, 900, '#6a9a5a', .1)
    r = random.Random(3)
    F_ = [[], [], []]
    for j in range(17):
        for i in range(4):
            x, y = -.78 + i * .39 + (j % 2) * .12 + r.uniform(-.02, .02), -6.2 + j * .33
            a = [(x + math.cos(t) * .19 * r.uniform(.88, 1.04), y + math.sin(t) * .155 * r.uniform(.88, 1.04), -.085) for t in [k / 9 * 6.283 for k in range(9)]]; F_[r.randrange(3)].append(a)
    box(0, -3.5, -.19, 1.95, 6.2, .1, mat('#8f8478', .95, noise=.2, noise_scale=14), 0)
    for f, c in zip(F_, ('#c9b8a4', '#b8a898', '#d4c4ae')):
        flaeche(f, mat(c, .85, noise=.1, noise_scale=7))
    FL = [(-2.1, -.95, .98, 2.02), (2.0, 3.1, .98, 2.02)]              # Fenster links (geht spaeter an) und rechts
    with grp('haus'):
        w = mat('#f0dfc0', .92, noise=.08, noise_scale=2.4)
        wand(X0, X1, 0, 2.95, w, [(-.5, .5, 0, LH_)] + FL, t=.1)
        W_ = an_wand('x', 0, -1)
        for a, b in stuecke(X0, X1, [(0, 1.0)]):                          # Ziegelsockel
            n = round((b - a) / .24)
            for j in range(5):
                for i in range(n + 1):
                    u0, u1 = max(a, a + (i - .5 * (j % 2)) * (b - a) / n), min(b, a + (i + 1 - .5 * (j % 2)) * (b - a) / n)
                    if u1 - u0 > .03:
                        W_(u0 + .005, u1 - .005, 0, .05 + r.uniform(0, .008), -.1 + j * .125, .015 + j * .125, mat(r.choice(('#b5604a', '#a85642', '#c26e54', '#b0644c')), .9), .006)
            W_(a, b, 0, .04, -.1, .53, mat('#d9c4a4', .95), 0); W_(a, b, 0, .075, .53, .575, mat('#fff1d6', .7), .012)
        # Fachwerkbalken, Regenrinne, Dachkante mit Biberschwanz-Ziegeln
        hb = mat('#7a4a2c', .7, wood=True)
        for x in (X0 + .1, -2.75, .82, 3.75, X1 - .1):
            W_(x - .075, x + .075, 0, .035, .575, 2.95, hb, .006)
        for x0, x1 in ((X0, -.55), (.55, X1)):
            W_(x0, x1, 0, .034, 2.3, 2.42, hb, .006)
        W_(X0, X1, 0, .036, 2.83, 2.95, hb, .006)
        o = box(0, 0, 0, X1 - X0 + .8, 2.6, .08, mat('#6a3a2c', .8), 0); a = .72; o.location = ((X0 + X1) / 2, .62, 3.62); o.rotation_euler = (a, 0, 0)
        for j in range(9):
            for i in range(66):
                x = X0 - .3 + (i + .5 * (j % 2)) * .18; d = j * .27
                q = box(0, 0, 0, .172, .3, .022, mat(r.choice(('#a8503c', '#b85c44', '#96463a', '#c26a4c')), .85), .01, seg=2); q.location = (x, -.42 + d * math.cos(a), 2.86 + d * math.sin(a) + .02); q.rotation_euler = (a + .06, 0, 0)
        tube([(X0 - .3, -.52, 2.78), (X1 + .3, -.52, 2.74)], .055, mat('#8a9a9a', .5, .5)); tube([(X1 - .35, -.5, 2.74), (X1 - .35, -.1, 2.55), (X1 - .35, -.1, .0)], .04, mat('#8a9a9a', .5, .5))
        # Fenster mit Zimmer dahinter
        for k, (a, b, z0, z1) in enumerate(FL):
            c = (a + b) / 2
            bau(lambda: fenster(a - c, b - c, z0, z1, 0, '#fff6e6', .1), c, 0)
            for s in (-1, 1):                                              # Laeden
                box(c + s * .83, -.03, z0 - .03, .48, .04, z1 - z0 + .06, mat('#4f8a80', .7), .01)
                for j in range(9):
                    q = box(0, 0, 0, .36, .02, .07, mat('#3f7a70', .7), .004); q.location = (c + s * .83, -.056, z0 + .09 + j * .108); q.rotation_euler = (-.4, 0, 0)
                prism([(math.cos(t) * .03 * (16 * math.sin(t) ** 3) / 16 if False else .045 * (16 * math.sin(t) ** 3) / 16, .045 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [k_ / 22 * 6.283 for k_ in range(22)]], .012, mat('#f2c46a', .7), (c + s * .83, -.075, z1 - .12))
            lit = an_ and k == 0
            kiste(c, 1.7, 0, 2.4, .06, 2.7, mat('#eec890', .9), 0)
            for s in (-1, 1):
                kiste(c + s * 1.2, .9, 0, .06, 1.6, 2.7, mat('#eec890', .9), 0)
            kiste(c, .9, 2.6, 2.4, 1.6, .06, mat('#f6e4c0', .9), 0); kiste(c, .9, 0, 2.4, 1.6, .05, mat('#8a5a34', .7), 0)
            gm = mat('#fff6e4', .95)
            for s in (-1, 1):                                               # Gardinen
                tuch(lambda p, q: (c + s * (.53 - p * (.17 + .2 * (1 - q) ** 2)), .16 + .018 * math.sin(p * 19), z0 + .02 + (z1 - z0) * q), 26, 10, gm)
            tuch(lambda p, q: (c - .54 + 1.08 * p, .17 + .014 * math.sin(p * 44), z1 - .2 - .03 * abs(math.sin(p * 22)) * (1 - q) + .2 * q), 60, 3, gm)
            if k == 0:                                                       # Wohnzimmer: Lampe, Ohrensessel, Bilder, Regal
                lampenschirm(c + .1, .9, .78, .2, .24, an=2.4 if an_ else 0, c='#f2b65a', fuss=.26); cyl(c + .1, .9, .74, .3, .04, mat(HOLZ, .5, wood=True)); cyl(c + .1, .9, 0, .03, .74, mat(HOLZ, .5, wood=True))
                box(c - .55, 1.35, .3, .7, .4, .95, mat('#8a4f5a', .95), .12); bau(lambda: bild(0, 0, 0, .34, .28, 2), c - .3, 1.67, 1.55); bau(lambda: bild(0, 0, 0, .26, .32, 0), c + .15, 1.67, 1.5); bau(lambda: fotokinder(.26, .22, 1), c + .5, 1.67, 1.56)
                if an_:
                    point(c + .1, .85, 1.35, 34, '#ffc070', .1); point(c, .6, 2.2, 16, '#ffd090', .2)
        # Fensterbank: Strickzeug und Porzellanhund aus, Topf
        cyl(-1.83, .1, .99, .05, .09, mat('#5f8fb0', .5), r2=.06, bevel=.006)
        for i in range(5):
            ball(-1.83 + math.cos(i * 1.26) * .05, .1 + math.sin(i * 1.26) * .03, 1.13 + .02 * (i % 2), .03, mat(('#e2557a', '#fff3dc')[i % 2], .8), sub=2)
        loch('oma', 0, .05, 0, '#4f8a80', '#5f9c90', 'bogen')
        def diele():
            kasten(1.5, 1.6, 2.5, '#eec890', '#8a5a34', sockelf='#a8b89a')
            bau(lambda: hakenleiste(.7, (-.24, .0, .24), False), .2, 1.7); bau(lambda: mantel('#8a6f9a', None, .9, .19, 0, '#fff3dc', seed=3), -.04, 1.57, 1.69); bau(lambda: fotokinder(.3, .24, 0), -.45, 1.7, 1.5); laeufer(-.4, .4, .3, 1.3, '#8a4f5a', '#f0dca8', '#5f8fb0')
            if an_:
                q = ball(0, .9, 2.3, .09, mat('#fff1cc', .5, emit=2.6), sub=3); q.visible_shadow = False; point(0, .9, 2.15, 34, '#ffcb80', .1)
            else:
                point(0, .9, 2.15, 2.4, '#8f9fe0', .3)                      # Daemmerlicht in der dunklen Diele
        bau(diele)
        box(0, -.2, -.1, 1.35, .5, .12, mat('#c9b8a4', .9, noise=.08), .02); box(0, -.42, -.15, 1.7, .5, .09, mat('#b8a898', .9, noise=.08), .02)
        box(0, -.24, .02, .72, .36, .02, mat('#a9713c', 1, noise=.35, noise_scale=60), .008); text('OMA', 0, -.0, 0, .13, '#5a3420', extrude=.002, font=FN, rot=(0, 0, 0)).location = (0, -.26, .042)
        # Vordach, Hauslampe, Klingel, Kranz, Hausnummer
        for s in (-1, 1):
            tube([(s * .68, -.02, 2.12), (s * .68, -.5, 2.36)], .025, hb); box(s * .68, -.3, 2.36, .06, .6, .05, hb, .008)
        for s, x in ((-1, -.39), (1, .39)):
            for j in range(4):
                q = box(0, 0, 0, .27, .66, .025, mat(('#a8503c', '#b85c44')[(j + (s > 0)) % 2], .85), .008); q.location = (s * (.1 + j * .21), -.32, 2.8 - j * .108); q.rotation_euler = (0, s * .47, 0)
        prism([(-.74, 0), (.74, 0), (0, .4)], .05, mat('#e8d6b4', .85), (0, -.03, 2.42)); box(0, -.03, 2.38, 1.5, .09, .07, hb, .008)
        cyl(.68, -.03, 1.88, .05, .02, mat(GOLD, .45, .7), rot=(90, 0, 0)); cyl(.68, -.13, 1.72, .05, .15, mat('#ffe2a0', .4, emit=1.8 if an_ else .08), r2=.065, bevel=.008); cyl(.68, -.13, 1.87, .08, .05, mat('#3a4a4a', .5), r2=.02); tube([(.68, -.03, 1.95), (.68, -.13, 1.97), (.68, -.13, 1.9)], .008, mat('#3a4a4a', .5))
        cyl(.67, -.045, 1.45, .085, .014, mat('#3f77a8', .4), rot=(90, 0, 0)); text('7', .67, -.056, 1.45, .11, '#fff6e6', extrude=.001, font=FN)
        cyl(.68, -.045, 1.2, .035, .014, mat(GOLD, .45, .7), rot=(90, 0, 0)); ball(.68, -.06, 1.2, .016, mat(WEISS_, .4), sub=2)
    if an_:
        point(.68, -.24, 1.72, 9, '#ffc070', .05); spot(-1.52, .75, 1.7, (-1.7, -2.6, -.1), 130, '#ffc070', 74, .6, .15)
    with grp('kram'):
        for k, (a, b, z0, z1) in enumerate(FL):                              # Geranien
            c = (a + b) / 2
            box(c, -.2, z0 - .28, 1.12, .2, .19, mat('#8a5a34', .7, wood=True), .012)
            for i in range(15):
                ball(c - .5 + i * .072, -.2 + r.uniform(-.05, .05), z0 - .07 + r.uniform(0, .04), r.uniform(.06, .085), mat(('#3f7a4a', '#4f8a50')[i % 2], .9), lumpy=.25, sub=2)
            for i in range(24):
                ball(c + r.uniform(-.52, .52), -.25 + r.uniform(-.07, .07), z0 + r.uniform(-.06, .1), .034, mat(r.choice(('#d9422f', '#e2557a', '#d9422f', '#ff8fa0')), .8), sub=2)
        def bank():
            h = mat('#4f8a80', .6, wood=True)
            for q in range(3):
                box(0, -.12 - q * .13, .43, 1.35, .11, .035, h, .008); box(0, -.02 + .025 * q, .56 + q * .14, 1.35, .03, .1, h, .008)
            for s in (-1, 1):
                box(s * .58, -.38, 0, .07, .07, .62, h, .01); box(s * .58, -.03, 0, .07, .07, .95, h, .01); box(s * .58, -.2, .62, .09, .46, .04, h, .01)
            o = box(-.36, -.14, .465, .36, .13, .34, mat('#f2c46a', .95, noise=.08, noise_scale=20), .055, 8); o.rotation_euler.x = -.28
            tuch(lambda p, q: (.12 + .46 * p, -.41 + .36 * q, .475 + .006 * math.sin(p * 20)), 14, 8, mat('#8a6f9a', 1))
            korb_ = placed(lambda: korb(.28, .22, .14), .36, -.24, 0, z=.485)
            for i, c in enumerate(('#d9422f', '#5f8fb0', '#f2c46a')):
                ball(.29 + i * .07, -.24 + .03 * (i % 2), .64, .055, mat(c, 1, noise=.3, noise_scale=50), sub=3)
        bau(bank, 1.62, -.12, -.1, 0) if False else bau(bank, -3.65, -.12, -.1)
        for x, h, c, k in ((1.05, .55, '#b5603c', 3), (1.42, .8, '#5f8fb0', 5)):
            bau(lambda: zimmerpflanze(h, c, '#4f8a5a', k, k % 2), x, -.38, -.1)
        for x0 in (-5.4, 1.75):                                                # Rosen- und Lavendelbeet am Haus
            for i in range(11):
                x = x0 + i * .3
                if -4.4 < x < -2.9:
                    continue
                ball(x, -.42 + r.uniform(-.08, .08), .08 + r.uniform(0, .08), r.uniform(.17, .25), mat(r.choice(('#4a7a4a', '#5a8a50', '#3f6f48')), .95), lumpy=.3, sub=3)
                for q in range(5):
                    ball(x + r.uniform(-.16, .16), -.6 + r.uniform(-.06, .1), .2 + r.uniform(-.08, .16), .042, mat(r.choice(('#e2557a', '#fff3dc', '#8a6fc0', '#f2b63c')), .8), sub=2)
        # Zaun mit offenem Toerchen, Briefkasten, Giesskanne, Laternchen am Weg
        zm = mat('#fff3dc', .7)
        for x0, x1 in ((-6.2, -.95), (.95, 6.2)):
            for z in (.18, .55):
                box((x0 + x1) / 2, -4.6, z - .1, x1 - x0, .03, .06, zm, .006)
            for i in range(int((x1 - x0) / .16)):
                x = x0 + .08 + i * .16; prism([(-.045, 0), (.045, 0), (.045, .74), (0, .82), (-.045, .74)], .022, zm, (x, -4.63, -.1), (0, r.uniform(-1.2, 1.2), 0))
        for x in (-.95, .95):
            box(x, -4.6, -.1, .12, .12, 1.05, zm, .015); ball(x, -4.6, .99, .075, zm, sub=3)
        cyl(.95, -.95, -.1, .13, .24, mat('#7a9a9a', .5, .5), bevel=.01); tube([(1.07, -.95, .0), (1.25, -.95, .12), (1.33, -.95, .19)], .018, mat('#7a9a9a', .5, .5)); tube([(.83, -.95, .1), (.75, -.95, .05), (.76, -.95, -.05), (.83, -.95, -.05)], .012, mat('#7a9a9a', .5, .5))
        tree(-5.6, 1.9 - 3.6, 4.2, '#4a7a58', s=1.0) if False else None
    # Abendhimmel, ferne Haeuser, Baeume neben dem Haus
    licht_egal(neu(lambda: [box(0, 40, -6, 130, .1, 50, verlauf([(0, '#f2a878'), (.16, '#e0948a'), (.34, '#8a78b0'), (.7, '#4a5a9f'), (1, '#33458a')], .85), 0)]))
    for i in range(26):
        licht_egal([ball(r.uniform(-30, 30), 38, r.uniform(10, 26), .06, mat('#ffffff', emit=2), sub=1)])
    for x, y, h, c in ((-8.2, 1.5, 5.6, '#3f6a5a'), (7.6, 2.4, 6.2, '#44705c'), (-10.5, 5, 7, '#3a5f5a'), (10.5, 6, 6.6, '#3a5f5a')):
        tree(x, y, h, c, '#5a3a2c')
    bl._world('#7a86c8', '#d9a0a0', .62 if not an_ else .5); bl._sun((74, 0, 62), .9, '#ff9f7a', 3)
    flaechenlicht(-1, -6, 5, 6, 3, 60, '#8f9fe0', (0, 0, 1))
    return dict(cam=((1.15, -5.2, 1.5), (-.55, 0, 1.32), 25), ank={'tuer': (0, .05, 0), 'du': (.55, -1.25, -.1), 'ole': (-.05, -.75, -.03), 'fenster': (-1.525, 0, 1.5)}, exp=.12)


# ================================================================ DUs Zimmer
SCHWELLE = (.95, 0)


def bett_du(v):
    """Bett laengs der linken Wand: x -2.25..-1.25, y -2.55..-.55, Liegeflaeche z .52, darunter frei bis z .33 (Platz fuers Paket)."""
    w, h = mat('#fff3dc', .6), mat(EICHE, .5, wood=True)
    X, Y = -1.74, -1.55
    for y, hh in ((Y + 1.02, .98), (Y - 1.02, .66)):
        box(X, y, .06, 1.02, .06, hh, w, .025); box(X, y, .06 + hh - .01, 1.06, .09, .04, h, .012)
        for s in (-1, 1):
            cyl(X + s * .46, y, 0, .035, .08, h)
    for s in (-1, 1):
        box(X + s * .485, Y, .33, .04, 2.0, .14, w, .012)
    box(X, Y, .345, .94, 1.98, .05, '#d9b98a', 0); box(X, Y, .39, .92, 1.95, .13, mat('#fff8ec', .95), .045)
    dk = mat('#e8a03c', .95, noise=.07, noise_scale=16)
    tuch(lambda p, q: (X - .5 + 1.07 * p, Y - 1.0 + 1.42 * q, .575 + .018 * math.sin(p * 8 + q * 5) + .012 * math.sin(q * 21 + p * 3) - .2 * max(0, (p - .945) / .055) ** 1.3), 56, 40, dk)
    tuch(lambda p, q: (X - .49 + 1.0 * p, Y + .3 + .17 * q, .598 + .012 * math.sin(p * 9) - .05 * max(0, (p - .92) / .08) ** 2), 24, 4, mat('#fff0c9', .95))
    st = [(math.cos(k / 10 * 6.283) * .055 * (.45 if k % 2 else 1), math.sin(k / 10 * 6.283) * .055 * (.45 if k % 2 else 1)) for k in range(10)]
    S = []
    for i in range(4):
        for j in range(6):
            cx, cy = -.34 + i * .23, -.86 + j * .22 + (.1 if i % 2 else 0)
            p, q = (cx + .5) / 1.07, (cy + 1.0) / 1.42
            S.append([(X + cx + a, Y + cy + b, .586 + .018 * math.sin(p * 8 + q * 5) + .012 * math.sin(q * 21 + p * 3) - .2 * max(0, (p - .945) / .055) ** 1.3) for a, b in st])
    flaeche(S, mat('#3f77a8', .95))
    o = box(X, Y + .74, .5, .7, .42, .15, mat('#a8d0ea', .95), .07); o.rotation_euler.x = .2
    def teddy():
        m, m2 = mat('#b9824a', .95, noise=.15, noise_scale=30), mat('#e8c890', .95)
        ball(0, 0, .13, .105, m, (1, .9, 1.15), sub=4); ball(0, -.01, .3, .09, m, sub=4); ball(0, -.085, .28, .042, m2, (1, .8, .8), sub=3); ball(0, -.118, .295, .013, '#3a2430', sub=2); ball(0, -.075, .125, .062, m2, (1, .5, 1.2), sub=3)
        for s in (-1, 1):
            ball(s * .07, .0, .375, .032, m, sub=3); ball(s * .035, -.08, .33, .011, '#2a2430', sub=2); ball(s * .115, -.03, .18, .04, m, (1, 1, 1.7), sub=3); ball(s * .075, -.11, .045, .045, m, (1, 1.5, 1), sub=3)
    bau(teddy, X + .28, Y + .72, .6, 25, .85)


def zimmer(v):
    nacht_, abend = v in ('zimmern', 'zimmerk'), v == 'zimmera'
    zeit = 'n' if nacht_ else 'a' if abend else 't'
    X0, X1, Y0, H = -2.3, 2.3, -3.8, 2.6
    XT = SCHWELLE[0]
    wm = mat('#7fa8cf', .9, noise=.05, noise_scale=1.5)
    F_ = (-2.6, -1.4, .95, 2.1)                                          # Fenster rechts
    with grp('h'):
        lochwand('x', X0 - .1, X1 + .1, 0, -1, H, wm, [(XT, 1.0)])
        if v != 'zimmerk':
            loch('du', XT, .05, 0, '#e8a03c', '#f0b45a')
    with grp('l'):
        kiste(X0 - .05, Y0 / 2, 0, .1, -Y0, H, wm, 0)
    with grp('r'):
        wand(Y0, 0, X1, H, wm, [F_], t=.2, achse='y')
    with grp('v'):
        kiste(0, Y0 - .05, 0, X1 - X0 + .2, .1, H, wm, 0)
    licht_durch([box(0, Y0 / 2, H, X1 - X0 + .2, -Y0 + .2, .06, mat('#eaf2f6', .9), 0)])
    dielen(X0, X1, Y0, 0, '#c98d50', .16); box(XT, .05, 0, 1.0, .11, .013, mat(HOLZ, .5, wood=True), .003)      # Schwelle
    for x, y, a, b in ((X0 - .05, Y0 / 2, .1, -Y0 + .2), (X1 + .1, Y0 / 2, .2, -Y0 + .2), (0, Y0 - .05, X1 - X0 + .2, .1)):
        kiste(x, y, -.3, a, b, .3, mat('#6a4a30'), 0)                    # Sockel unter den Waenden: kein Licht durch die Dielenfugen
    r = random.Random(4)
    for g_, a in (('h', ('x', X0, X1, 0, -1)), ('l', ('y', Y0, 0, X0, 1)), ('r', ('y', Y0, 0, X1, -1)), ('v', ('x', X0, X1, Y0, 1))):
        with grp(g_):
            W_, Q_ = an_wand(*[a[0], a[3], a[4]]), punkt(a[0], a[3], a[4])
            L = [(XT, 1.0)] if g_ == 'h' else []
            for p, q in stuecke(a[1], a[2], L):
                W_(p, q, 0, .014, 0, .95, mat('#3f77a8', .7, noise=.05), 0); W_(p, q, 0, .045, .95, 1.0, mat('#fff3dc', .6), .01); W_(p, q, 0, .035, 0, .12, mat('#fff3dc', .6), .008)
            stuck(a[0], a[1], a[2], a[3], a[4], H)
            S = []
            for i in range(int((a[2] - a[1]) * 13)):                      # Sterne und Punkte
                u, z, s = r.uniform(a[1] + .08, a[2] - .08), r.uniform(1.1, H - .2), r.uniform(.014, .04)
                if g_ == 'h' and abs(u - XT) < .56 or g_ == 'r' and F_[0] - .2 < u < F_[1] + .2:
                    continue
                S.append([Q_(u + math.cos(k / 10 * 6.283 + u) * s * (.45 if k % 2 else 1), .003, z + math.sin(k / 10 * 6.283 + u) * s * (.45 if k % 2 else 1)) for k in range(10)])
            flaeche(S, mat('#ffe9a8', .8, emit=.25 if nacht_ else 0))
    # hinter der Tuer: der Flur
    bau(lambda: g_flur(zeit), XT, 0)
    with grp('bett'):
        bett_du(v)
    with grp('l2'):                                                      # ueber dem Bett: Rakete, Wimpel, Leiste
        def plakat():
            box(0, -.012, 0, .72, .02, .95, mat('#26356f', .8), .004); ball(.2, -.024, .74, .1, mat('#f2c46a', .8), (1, .06, 1), sub=3); cyl(.2, -.03, .74, .15, .004, mat('#e8a08a', .8), rot=(75, 12, 0))
            prism([(-.08, 0), (.08, 0), (.1, .22), (.06, .4), (0, .5), (-.06, .4), (-.1, .22)], .012, mat('#fff3dc', .7), (-.05, -.028, .24)); ball(-.05, -.038, .52, .04, mat('#5fb0d8', .3), (1, .2, 1), sub=3); prism([(-.055, 0), (.055, 0), (0, .12)], .013, mat('#d9422f', .7), (-.05, -.029, .63))
            for s in (-1, 1):
                prism([(0, 0), (s * .11, -.08), (s * .09, .1), (0, .17)][::s], .012, mat('#d9422f', .7), (-.05 + s * .08, -.027, .26))
            for k, c in ((.07, '#f2b63c'), (.04, '#fff3c4')):
                ball(-.05, -.028 - (.07 - k) * .2, .2, k, mat(c, .7, emit=.2), (.8, .08, 1.6), sub=3)
            for i in range(14):
                ball(r.uniform(-.32, .32), -.024, r.uniform(.05, .9), r.uniform(.005, .012), WEISS_, (1, .2, 1), sub=1)
        bau(plakat, X0, -1.0, 1.25, 90)
        P_ = [(X0 + .05, -3.4 + i * .27, 2.36 - .13 * math.sin(i / 12 * math.pi)) for i in range(13)]
        tube(P_, .005, '#a5662f')
        for i, p in enumerate(P_[:-1]):
            q = P_[i + 1]; flaeche([[(p[0], p[1] + .03, p[2] - .004), (p[0], q[1] - .03, q[2] - .004), (p[0] + .012, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 - .2)]], mat(('#d9604a', '#f2b63c', '#7fae5a', '#e58aa0')[i % 4], .9))
        box(X0 + .1, -2.15, 1.5, .2, .95, .03, mat(EICHE, .5, wood=True), .006); bau(lambda: buecher(-.42, .1, -.09, 0, 6, .15, .2), X0, -2.15, 1.53, 90)
        ball(X0 + .1, -1.95, 1.62, .085, mat('#e8743a', .6), sub=4); prism([(-.12, 0), (.12, 0), (.17, .07), (-.17, .07)], .09, mat('#8a4f26', .6, wood=True), (X0 + .1, -1.7, 1.53), (0, 0, 90)) if False else None
        # Nachttisch mit Lampe
        bau(lambda: (box(0, -.17, 0, .36, .32, .46, mat('#fff3dc', .6), .012), box(0, -.335, .25, .3, .014, .16, mat('#e8a03c', .6), .008), ball(0, -.35, .33, .014, mat(GOLD, .42, .75), sub=2), box(0, -.17, .46, .4, .36, .025, mat(EICHE, .5, wood=True), .006)), -1.02, 0, 0)
        lampenschirm(-1.02, -.17, .485, .11, .15, an={'t': .15, 'a': 1.8, 'n': 0}[zeit], c='#f2c46a', fuss=.18)
        bau(lambda: (box(0, 0, 0, .13, .18, .025, mat('#d9604a', .7), .003), box(.01, 0, .025, .12, .17, .02, mat('#3f77a8', .7), .003)), -.93, -.27, .485, 20)
    with grp('regal'):                                                    # Regal zwischen Bett und Tuer
        w = mat('#fff3dc', .6)
        bx, bb = -.27, .92
        for z in (0, .4, .8, 1.2):
            box(bx, -.16, z, bb, .32, .035, w, .006)
        for s in (-1, 0, 1):
            box(bx + s * (bb / 2 - .015), -.16, 0, .03, .32, 1.235, w, .006)
        box(bx, -.012, 0, bb, .02, 1.2, mat('#5f8fb8', .8), 0)
        for x, z, c in ((-.23, .035, '#d9604a'), (.23, .035, '#7fae5a'), (.23, .435, '#f2b63c')):
            box(bx + x, -.18, z, .38, .27, .25, mat(c, .9, noise=.1, noise_scale=30), .025); box(bx + x, -.318, z + .14, .11, .01, .035, w, .008)
        buecher(bx - .42, bx - .04, -.17, .435, 3); buecher(bx + .04, bx + .3, -.17, .835, 8)
        for i, c in enumerate(('#d9604a', '#5f8fb0', '#f2b63c', '#7fae5a')):
            box(bx - .36 + (i % 3) * .11 + (.05 if i == 3 else 0), -.17, .835 + (.1 if i == 3 else 0), .1, .1, .1, mat(c, .7, wood=True), .01, i * 9)
        cyl(bx - .28, -.17, 1.235, .08, .02, mat(HOLZ, .5, wood=True), bevel=.004); ball(bx - .28, -.17, 1.4, .115, mat('#5fb0d8', .4, noise=.0), sub=4)
        for a, b, s in ((.4, .3, .06), (2.2, -.1, .07), (3.6, .5, .05), (5.0, -.4, .055), (4.4, .2, .06)):
            ball(bx - .28 + math.cos(a) * math.cos(b) * .085, -.17 + math.sin(a) * math.cos(b) * .085, 1.4 + math.sin(b) * .085, s * .72, mat('#7fae5a', .8), sub=3)
        tube([(bx - .28 + math.cos(t) * .13, -.17, 1.4 + math.sin(t) * .13) for t in [-1.57 + k / 14 * 3.4 for k in range(15)]], .006, mat(GOLD, .42, .75))
        for i in range(3):                                                 # Muscheln, Pokal, Dinosaurier
            ball(bx + .02 + i * .07, -.2, 1.255, .025, mat(('#fff0dc', '#f0c0a8', '#e8d0b0')[i], .6), (1.2, .8, .7), sub=2)
        cyl(bx + .32, -.17, 1.235, .045, .03, '#6a3f24'); cyl(bx + .32, -.17, 1.265, .01, .06, mat(GOLD, .42, .75)); cyl(bx + .32, -.17, 1.32, .025, .09, mat(GOLD, .42, .75), r2=.055, bevel=.004)
        bau(lambda: kinderbild_(1), bx - .2, 0, 1.75); bau(lambda: kinderbild_(3), bx + .2, 0, 1.78); bau(lambda: fotokinder(.26, .22, 1), bx + .02, 0, 2.14)
        bau(lambda: hakenleiste(.5, (-.16, .16), False), 1.88, 0, -.05); bau(lambda: mantel('#d9604a', '#f2c46a', .6, .16, 0, '#fff3dc', seed=1), 1.72, -.12, 1.64)
        bau(lambda: schuhpaar('#3f7fb8', 0, 0), 1.75, -.22, 0, 10)
    with grp('r2'):                                                       # Fenster mit Vorhaengen, Schreibtisch davor
        L = aussicht(-8, 9, 5.0, -1.4, 6.0, zeit)
        T = Matrix.Rotation(math.radians(-90), 4, 'Z')
        for o in L:
            o.matrix_basis = T @ o.matrix_basis
        c = (F_[0] + F_[1]) / 2
        bau(lambda: fenster(-.6, .6, F_[2], F_[3], 0, '#fff6e6'), X1, c, 0, -90)
        for s in (-1, 1):
            bau(lambda: vorhang(s * .74 - .13, s * .74 + .13, .8, 2.27, mat('#f2b63c', .95, noise=.05), 3, .026, -.1), X1, c, 0, -90)
        tube([(X1 - .1, c - .95, 2.29), (X1 - .1, c + .95, 2.29)], .013, mat(EICHE, .5, wood=True))
        def tisch():
            h = mat(EICHE, .5, wood=True)
            box(0, -.32, .7, 1.3, .6, .035, h, .01); box(.42, -.32, .06, .38, .54, .64, mat('#fff3dc', .6), .012)
            for i in range(3):
                box(.42, -.598, .09 + i * .205, .33, .014, .185, mat(('#d9604a', '#f2b63c', '#7fae5a')[i], .6), .008); ball(.42, -.612, .18 + i * .205, .014, WEISS_, sub=2)
            for y in (-.08, -.56):
                box(-.6, y, 0, .045, .045, .7, h, .006)
            box(-.15, -.34, .735, .22, .3, .01, WEISS_, .002, 7); box(-.38, -.3, .735, .2, .28, .02, mat('#3f77a8', .7), .004, -9); bau(lambda: [cyl(0, 0, 0, .04, .1, mat('#8a6f9a', .5), bevel=.005)] + [tube([(0, 0, .04), (math.cos(i * 1.3) * .035, math.sin(i * 1.3) * .03, .2)], .005, mat(q, .5)) for i, q in enumerate(('#d9604a', '#f2b63c', '#5f9f7a', '#3f7fb8'))], .12, -.16, .735)
            for i, q in enumerate(('#d9604a', '#7fae5a')):
                tube([(-.12 + i * .05, -.42, .748), (-.02 + i * .06, -.5, .748)], .005, mat(q, .5))
        bau(tisch, X1, c, 0, -90)
        def stuhl():
            m, h = mat('#7fae5a', .6), mat(EICHE, .5, wood=True)
            box(0, 0, .42, .38, .38, .035, m, .015)
            for a in (-.16, .16):
                for b in (-.16, .16):
                    box(a, b, 0, .035, .035, .42, h, .005)
                box(a, .175, .42, .035, .03, .42, h, .005)
            box(0, .175, .66, .34, .025, .16, m, .012)
        bau(stuhl, X1 - .86, c + .06, 0, 72)
    with grp('teppich'):
        cyl(.1, -1.9, 0, .92, .014, mat('#d9604a', 1, noise=.14, noise_scale=26), bevel=.005, seg=64)
        for q, c in ((.8, '#fff0d0'), (.66, '#e8a03c'), (.4, '#fff0d0'), (.3, '#3f77a8')):
            cyl(.1, -1.9, .002 + (.9 - q) * .004, q, .0135, mat(c, 1, noise=.12, noise_scale=26), bevel=.004, seg=64)
    with grp('spielzeug'):
        def zug_():
            for k, c in enumerate(('#d9422f', '#f2b63c', '#5f9f7a')):
                x = k * .21; box(x, 0, .035, .18, .09, .05, mat(c, .6, wood=True), .01)
                for a in (-.055, .055):
                    for b in (-.05, .05):
                        cyl(x + a, b, .03, .028, .014, mat('#3a3f55', .5), rot=(90, 0, 0)).location.z = .028
            cyl(-.03, 0, .085, .035, .11, mat('#3f77a8', .5), rot=(0, 90, 0)).location.z = .12; box(.055, 0, .085, .06, .085, .1, mat('#d9422f', .6), .008); cyl(-.06, 0, .15, .013, .05, '#3a3f55')
            ball(.21, 0, .115, .035, mat('#e58aa0', .6), sub=3); box(.42, 0, .085, .07, .07, .07, mat('#5fb0d8', .6), .01, 14)
        bau(zug_, .55, -1.35, .0, 24)
        for i, (x, y, z, c) in enumerate(((-.45, -2.75, 0, '#d9604a'), (-.32, -2.8, 0, '#5f8fb0'), (-.38, -2.76, .12, '#f2b63c'), (-.18, -2.68, 0, '#7fae5a'))):
            box(x, y, z, .115, .115, .115, mat(c, .7, wood=True), .012, i * 24)
        ball(1.75, -.75, .11, .11, mat('#f2f0e6', .6), sub=4)
        for i in range(7):
            a, b = i * 2.4, -.6 + i * .24; ball(1.75 + math.cos(a) * math.cos(b) * .078, -.75 + math.sin(a) * math.cos(b) * .078, .11 + math.sin(b) * .078, .037, mat('#3f77a8', .6), sub=2)
    c = (F_[0] + F_[1]) / 2
    # Licht
    if zeit == 't':
        bl._world('#f2f0f0', '#f2f0f0', .58); bl._sun((62, 0, 66), 4.6, '#ffe2ae', .8)
        dach(X0 - .3, X1 + .27, Y0 - .3, 2.6, H + .1)
        flaechenlicht(X1 - .1, c, 1.55, 1.2, 1.1, 30, '#eaf4ff', (-1, c + .4, .6)); flaechenlicht(0, -1.9, H - .1, 2.6, 2.6, 16, '#fff0d8', (0, -1.9, 0))
    elif zeit == 'a':
        bl._world('#d8c8d4', '#d8c8d4', .36)
        flaechenlicht(X1 - .1, c, 1.55, 1.2, 1.1, 8, '#c9a0d8', (-1, c + .4, .6)); flaechenlicht(0, -1.9, H - .1, 2.6, 2.6, 17, '#ffdcae', (0, -1.9, 0))
        point(-1.02, -.17, .76, 9, '#ffcf8c', .08); spot(-1.02, -.2, .8, (-1.3, -.7, .3), 20, '#ffcf8c', 140, .8, .08)
    else:
        bl._world('#5f7fe6', '#5f7fe6', .3); bl._sun((58, 0, 66), .55, '#8fa8ff', 1.5)
        dach(X0 - .3, X1 + .27, Y0 - .3, 2.6, H + .1)
        flaechenlicht(X1 - .1, c, 1.55, 1.2, 1.1, 9, '#7f96f0', (-1, c + .4, .6)); flaechenlicht(0, -2.2, H - .1, 2.6, 2.6, 5, '#7088f0', (0, -1.9, 0))
        point(XT + .15, 1.25, 2.2, 38, '#ffc070', .07)
    if v == 'zimmerk':
        # Tuer einen Spalt offen, unten steckt der Keil; Lichtstreifen faellt ueber den Boden zum Bett
        with grp('spalttuer'):
            bau(lambda: tuer('kassette', '#e8a03c', '#f0b45a', rahmen='#fff3dc', offen=-13, seite=1), XT, 0, 0)
        with grp('keil'):
            def keil():
                prism([(-.075, 0), (.075, 0), (.075, .042)], .05, mat('#e0b070', .6, wood=True), (0, 0, 0), bevel=.003)
                # Bleistiftdreieck auf der schraegen Seite
                D = [(.034, 0), (-.03, -.015), (-.03, .015)]   # Spitze zum dicken Ende, wie H.keil und Requisite holzkeil
                f = lambda a, b: (a, b, (a + .075) / .15 * .042 + .0045)
                for i in range(3):
                    tube([f(*D[i]), f(*D[(i + 1) % 3])], .0014, mat('#5a5560', .8))
            a = math.radians(13); L = .80
            bau(keil, XT + .428 - L * math.cos(a), .03 - .02 - L * math.sin(a) - .055, 0, 90 + 13)
        spot(1.6, 1.05, 1.95, (-.45, -1.3, 0), 900, '#ffc474', 50, .3, .03); flaechenlicht(1.4, 1.2, 2.3, .8, .8, 18, '#ffc474', (.6, 0, .9))
    camz = ((1.35, -3.6, 1.5), (-.45, 0, .92), 24)
    if v == 'zimmerk':
        camz = ((-.35, -3.55, 1.25), (.15, 0, .85), 25)
    return dict(cam=camz, ank={'tuer': (XT, .05, 0), 'du': (XT - .15, -.75, 0), 'bett': (-1.74, -1.55, .57), 'paket': (-1.62, -1.5, 0), 'keil': (XT + .428 - .8 * math.cos(math.radians(13)), -.23, 0), 'teppich': (.1, -1.9, .015), 'fenster': (X1, -2.0, 1.5)}, exp=.4 if nacht_ else .0)


def anmelden(g):
    global g_flur, kinderbild_
    g_flur = g['flurdahinter']
    kinderbild_ = leihen(globals(), 'e11_schule', ['kinderbild'])['kinderbild']
    g['BAU'].update(paris=paris, oma=oma, omal=oma, zimmer=zimmer, zimmera=zimmer, zimmern=zimmer, zimmerk=zimmer)
