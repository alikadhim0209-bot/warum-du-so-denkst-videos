"""Folge 17: DUs Zimmer (Umbau von e6_zimmer, Ansicht da / kinderzimmer: blau mit Sternen). Meter, x rechts, y nach hinten, z hoch. Boden z 0, Raum x -3..3, y -2,4..2,4, Decke 2,95, nach vorn (-y) offen.
Ansichten: t = Montagmorgen 7:40, helles neutrales Licht, Waescheberg | n = Nacht, nur die Nachttischlampe, Mond, aufgeraeumt.
FENSTER: Loch in der Rueckwand y 2,4, Mitte x 0,30, x -0,85..1,45, z 0,80..2,40, zwei Fluegel, KEIN Glas; dahinter freier Himmel, unten Zaun (y 12) und Apfelbaum (2,7, 10,5).
  Vorhang (Gruppe vorhang): links x -1,25..-0,83, rechts 1,43..1,83, y 2,27, z 0,5..2,62. Fahrt t_gesichtov = t_gesicht ohne Vorhang (wenn die Engine ihn wehen laesst).
BETT x -2,43..-0,37, y 1,33..2,37. BETTKANTE vorn y 1,33, SITZHOEHE z 0,60. Plaetze: mama (-1,72, 1,42, 0,60), du (-0,98, 1,42, 0,60), Blick -90.
WECKER auf dem Nachttisch: Zifferblattmitte (-2,60, 2,015, 0,672), Radius 0,062, schaut nach -y; ohne Zeiger. NACHTTISCHLAMPE Schirmmitte (-2,82, 2,17, 0,95).
KOMMODE rechte Wand, Front x 2,50, y 0,0..1,15, Platte z 0,92; zweite Schublade von oben 0,34 herausgezogen (Mitte (2,30, 0,575, 0,62)).
Standorte: du (0,35, -0,2) | wuehlt (1,72, 0,5) Blick 0 | hund (-0,1, 0,1), frei r 0,5 | fenster (0,3, 1,75) Blick 90 | tuer (2,42, 2,4) zu."""
from e17_klhilfe import *
from e6_g2hilfe import quelle
KZ = {'__file__': __file__, '__name__': 'kz'}
exec(compile(quelle('kinderzimmer', bis='# ================= a: Tag'), 'kinderzimmer.py', 'exec'), KZ)
KZ['mat'] = lambda c, *a, **k: mat(c, *a, **k) if isinstance(c, str) else c
dots, poster, rocket, football, regal, disc, ceiling, place = [KZ[k] for k in ('dots', 'poster', 'rocket', 'football', 'regal', 'disc', 'ceiling', 'place')]
W, D, H = 6.0, 4.8, 2.95
B = D / 2
FE = (.30, 2.3, .80, 1.6)                                               # Fenster: Mitte x, Breite, Unterkante, Hoehe
TX = 2.42
BX, BY = -1.4, B - .55                                                  # Bettmitte
WECK = (-2.60, 2.015, .672, .062)
TR = '#fff6e6'


def bodenhoehe(x, y):
    """Garten draussen: vom Haus weg erst tief, dann ansteigende Wiese."""
    return -2.7 + 1.75 * ah.sm(5, 14, np.asarray(y, float)) + 2.0 * ah.sm(14, 60, np.asarray(y, float)) + .08 * ah.rau(np.asarray(x) * .4, np.asarray(y) * .4)


def garten(v):
    z = lambda x, y: float(bodenhoehe(x, y))
    ah.gelaende(bodenhoehe, ah.punktfarbe(.95, .18, .8, .3), lambda x, y, q: ah.misch(ah.misch(ah.hexf('#7db64e'), ah.hexf('#68a340'), np.clip(ah.fbm(x * .3, y * .3, 3) * .9 + .5, 0, 1)), ah.hexf('#a8c46a'), ah.sm(16, 60, y)), (0, 9), 140, 90, 160, .3)
    ah.halme(9000, lambda g, n: (g.uniform(-9, 12, n), g.uniform(4, 16, n)), bodenhoehe, ('#7fbf4a', '#69a83e', '#94cc58'), (.08, .2), 4, .012)
    lattenzaun17([(-16, 12.3), (-2, 12), (12, 12), (22, 12.6)], z, 1.35)
    obstbaum(2.7, 10.5, z(2.7, 10.5), 3.9, 1.75, dicht=120, blatt=.17)
    r = random.Random(5)
    for i in range(16):                                                   # Hecken und Baeume weit hinten
        x = -46 + i * 6.3 + r.uniform(-1.5, 1.5); y = r.uniform(38, 52); q = r.uniform(1.6, 3.1); c = r.choice(('#5f9444', '#6fa54e', '#4f843c')); m = mat(c, 1, noise=.3, noise_scale=2)
        for j in range(4):
            ball(x + r.uniform(-1.6, 1.6), y, z(x, y) + q * r.uniform(.4, .9), q * r.uniform(.5, .75), m, lumpy=.35, sub=3)
    for i in range(16):
        x, y = r.uniform(-8, 9), r.uniform(8, 11.6)
        if abs(x - 2.7) > .9:
            q = z(x, y); cyl(x, y, q, .008, .2, '#5a9a3a', seg=5); ball(x, y, q + .21, .045, mat(r.choice(('#ffffff', '#ffd23e', '#ff8aa8'))), (1, 1, .5), sub=2)


def huelle(v):
    n = v == 'n'
    wm = putz('#7fbbe0' if not n else '#77afd6', .16, fein=.45); low = anstrich('#3f7dbd', .5, .22, .45, '#9cc4e4', .2); tr = anstrich(TR, .42, .2, .5, '#d9c49c', .25)
    x0, x1, z0, z1 = FE[0] - FE[1] / 2, FE[0] + FE[1] / 2, FE[2], FE[2] + FE[3]
    with grp('h'):
        wand(-W / 2 - .1, W / 2 + .1, B, H, wm, [(x0, x1, z0, z1), (TX - .5, TX + .5, 0, 2.07)], t=.2)
        W_ = an_wand('x', B, -1)
        for a, b in ((-W / 2, x0 - .1), (x1 + .1, TX - .52), (TX + .52, W / 2)):
            W_(a, b, 0, .02, 0, 1.0, low, 0); W_(a, b, 0, .05, 1.0, 1.055, tr, .012); W_(a, b, 0, .04, 0, .13, tr, .01)
        W_(x0 - .1, x1 + .1, 0, .02, 0, z0 - .05, low, 0); W_(x0 - .1, x1 + .1, 0, .04, 0, .13, tr, .01)
        W_(-W / 2, W / 2, 0, .07, H - .1, H, tr, .02)
    bretter(-W / 2, W / 2, -B - .4, B, 'y', '#c98f58', .17, seed=8, rough=.42)
    for s, g in ((-1, 'l'), (1, 'r')):
        with grp(g):
            kiste(s * (W / 2 + .1), -.1, 0, .2, D + .4, H, wm, 0); W_ = an_wand('y', s * W / 2, -s)
            W_(-B - .3, B, 0, .02, 0, 1.0, low, 0); W_(-B - .3, B, 0, .05, 1.0, 1.055, tr, .012); W_(-B - .3, B, 0, .04, 0, .13, tr, .01); W_(-B - .3, B, 0, .07, H - .1, H, tr, .02)
    st = mat('#d8effa', .8, emit=.12) if not n else mat('#e8f6c4', .8, emit=.32)                                 # Sterne, nachts leuchten sie leicht nach
    dots(-W / 2 + .1, x0 - .1, 1.22, H - .2, .3, B - .003, st, .027, True); dots(x1 + .12, TX - .55, 1.22, H - .2, .3, B - .003, st, .027, True); dots(x0, W / 2 - .06, z1 + .14, H - .14, .3, B - .003, st, .024, True)
    for s in (-1, 1):
        place(lambda: dots(-B - .2, B - .1, 1.22, H - .2, .3, -.003, st, .027, True), s * W / 2, 0, 0, -90 * s)
    ceiling(W, D, H, '#e4eef2')
    with grp('tuer'):
        tuer_ = lambda: tuer('kassette', '#f6e6c4', '#ecd6a8', rahmen=TR, offen=0)
        bau(tuer_, TX, B - .01); kiste(TX, B + .16, 0, 1.1, .04, 2.1, '#6a5a4a', 0)
        for i, z in enumerate((.78, .9, 1.01, 1.09, 1.16, 1.24, 1.38)):                                          # Messstriche am Rahmen
            box(TX - .465, B - .014, z, .05 if i % 2 else .036, .004, .009, ('#e23b30', '#3f7fd1')[i % 2], 0)
        o = prism([(math.cos(k / 10 * 6.283 + 1.57) * .15 * (.5 if k % 2 else 1), math.sin(k / 10 * 6.283 + 1.57) * .15 * (.5 if k % 2 else 1)) for k in range(10)], .012, mat('#ffc83a', .7), (TX, B - .045, 1.5), (0, 8, 0), .004)


def fenster17(v):
    fenster_ein('fenster', FE[0], B, FE[2], 0, FE[1], FE[3], 2, (), .2, '#fff8ea', glas=False)
    zb = FE[2] + FE[3] + .2; h = holz_('#b9783f', 'x', .4)
    tube([(FE[0] - 1.66, B - .13, zb), (FE[0] + 1.6, B - .13, zb)], .017, h)
    for s in (-1, 1):
        ball(FE[0] + s * 1.63, B - .13, zb, .035, h, sub=3)
    m = K_stoff('#f7bd3a'); m2 = K_stoff('#fff1c8')
    with grp('vorhang'):
        for s in (-1, 1):
            a, b = (-1.27, -.81) if s < 0 else (1.41, 1.84)
            def f(u, q, a=a, b=b, s=s):                                    # oben gerafft, unten etwas weiter, jede Falte anders
                x = a + (b - a) * u; e = 1 + .16 * (1 - q); x = (x - (a if s < 0 else b)) * e + (a if s < 0 else b)
                return (x, B - .13 + (.036 + .012 * math.sin(u * 9 + s)) * math.sin(u * 6.283 * 4.6 + .5 * math.sin(q * 2.4 + s)) * (1.2 - .45 * q), .5 + (zb - .52) * q + .008 * math.sin(u * 14))
            o = tuch(f, 80, 16, m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .006
            def g(u, q, f=f):
                x, y, z = f(u, q * .035); return x, y - .004, z
            tuch(g, 80, 3, m2)
            for i in range(6):
                x = a + (b - a) * (i + .5) / 6; tube([(x + .021 * math.cos(t), B - .13, zb + .021 * math.sin(t)) for t in [k / 14 * 6.283 for k in range(14)]], .004, messing(), True)
    # Fensterbrett: Kaktus, Marmeladenglas mit Steinen, Spielzeugboot
    y, z = B - .09, FE[2]
    cyl(-.62, y, z, .045, .08, mat('#d9795c', .9), r2=.06, bevel=.005); ball(-.62, y, z + .14, .055, mat('#5f9f5a', .8, noise=.2), (1, 1, 1.4)); ball(-.6, y - .02, z + .215, .017, '#ff8fb0', sub=2)
    cyl(1.2, y, z, .045, .1, mat('#cfe6ec', .1, alpha=.35), bevel=.006); r = random.Random(2)
    for i in range(16):
        ball(1.2 + r.uniform(-.026, .026), y + r.uniform(-.026, .026), z + .02 + i * .0035, .015, mat(r.choice(('#9a8f86', '#c9bba4', '#6f7a86', '#b5705a')), .6), (1.2, 1, .8), sub=2)


def bett17(v):
    """Kopfende links. Matratze oben z .56, Decke .60, vorn haengt sie ueber. Mitte im Ursprung."""
    w, f = holz_('#d39a55', 'x', .45), holz_('#e2ae6c', 'x', .45); wz = holz_('#d39a55', 'z', .45); mh = K_stoff('#fbf1dc')
    box(-1.0, 0, 0, .07, 1.0, .98, wz, .03); box(1.0, 0, 0, .07, 1.0, .64, wz, .03)
    for s in (-1, 1):
        box(0, s * .46, .14, 1.95, .05, .26, w, .015)
        for q in (-1., 1.):
            ball(q, s * .46, 1.0 if q < 0 else .66, .05, w, sub=3)
    for x in (-.48, .48):
        box(x, -.49, .17, .9, .03, .19, f, .012); ball(x, -.515, .265, .022, mat('#3f7fd1', .4), sub=3)
    box(0, 0, .3, 1.9, .9, .25, mh, .08)
    from mathutils import noise as mn
    # Kissen
    def kissen(u, q):
        a, b = u * 2 - 1, q * 2 - 1; k = (1 - abs(a) ** 4) * (1 - abs(b) ** 4); return a * .2, b * .33, k ** .5 * .085 + .02 * mn.noise(Vector((a * 2, b * 2, 4))) * k
    for sgn in (1, -.5):
        o = tuch(lambda u, q: (kissen(u, q)[0], kissen(u, q)[1], kissen(u, q)[2] * sgn), 22, 26, stoff('#9fd4f2', '#c4e6f8', 1, .05)); o.location = (-.73, .02, .62); o.rotation_euler = (0, math.radians(-16), math.radians(0 if v == 'n' else 11))
    mu = K('decke'); p = mu.n('Attribute', attribute_name='uvd').outputs['Vector']; sp = mu.n('SeparateXYZ'); mu.l(p, sp.inputs[0])
    # Sterne: gerades Raster, jede zweite Reihe versetzt; r(Winkel) als Fuenfstern
    s_ = .23; row = mu.r('FLOOR', mu.r('DIVIDE', sp.outputs[1], s_)); xx = mu.r('ADD', mu.r('DIVIDE', sp.outputs[0], s_), mu.r('MULTIPLY', mu.r('MODULO', mu.r('ADD', row, 20.), 2.), .5))
    a = mu.r('SUBTRACT', mu.r('FRACT', mu.r('ADD', xx, 20.)), .5); b = mu.r('SUBTRACT', mu.r('FRACT', mu.r('ADD', mu.r('DIVIDE', sp.outputs[1], s_), 20.)), .5)
    rad = mu.r('SQRT', mu.r('ADD', mu.r('MULTIPLY', a, a), mu.r('MULTIPLY', b, b))); g = mu.r('ADD', .17, mu.r('MULTIPLY', mu.r('COSINE', mu.r('MULTIPLY', mu.r('ARCTAN2', a, b), 5.)), .055))
    col = mu.mix(mu.r('LESS_THAN', rad, g), rgb('#f28b32'), rgb('#fff0c9')); col = mu.mix(mu.rampe(mu.rauschen(3, 5), (.42, 0.), (.75, .3)), col, rgb('#a84f18'))
    mu.l(col, mu.b.inputs['Base Color']); mu.b.inputs['Roughness'].default_value = .96; mu.b.inputs['Sheen Weight'].default_value = .3; E15._bump(mu, mu.r('ADD', mu.rauschen(190, 2), mu.rauschen(7, 4)), .25, .005)
    n = v == 'n'
    def decke(u, q):
        x = -.46 + 1.42 * u; l = q * 1.42                                    # Bogenlaenge von hinten (y .46) nach vorn, ueber die Kante hinab
        if not n:
            x += .12 * math.sin(q * 2.6) * (1 - u)
        d = Vector((x * 2.3, l * 2.3, 1 if n else 7)); fa = mn.noise(d) * (.018 if n else .05) + max(0, 1 - abs(mn.noise(d * 1.8)) * 3) * (.012 if n else .04)
        ob = .605 + .02 * math.sin(min(1, u * 1.02) * 3.14)
        if l < .94:
            y, z = .46 - l, ob + fa * (.5 if l > .74 and n else 1)
        else:
            t = min(1, (l - .94) / .14); y = -.48 - .055 * math.sin(t * 1.571); z = ob - .055 * (1 - math.cos(t * 1.571)) - max(0, l - 1.06) + fa * .3; y -= .012 * math.sin(x * 17) * t
        return x, y, z
    o = tuch(decke, 90, 84, mu.m); at = o.data.attributes.new('uvd', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', np.array([(-.46 + 1.42 * i / 90, j / 84 * 1.42, 0) for j in range(85) for i in range(91)], 'f4').ravel())
    q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .035; q.offset = -1
    um = K_stoff('#fff0c9')                                                 # umgeschlagener Saum am Kopfende
    def saum(u, q):
        x, y, z = decke(u * .12 - .02, q); return x, y, z + .012 + .02 * math.sin(u * 3.14)
    o = tuch(saum, 8, 84, um); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .014


def wecker():
    """Doppelglockenwecker, Zifferblatt ohne Zeiger, Vorderseite -y, Mitte des Blatts im Ursprung (y 0)."""
    r = WECK[3]; m = anstrich('#d8432f', .3, .2, .4, '#c9c4ba', 0, .4); me = metall(); d = mat('#2b2f45', .6)
    cyl(0, .034, -.032, r * 1.16, .064, m, rot=(90, 0, 0), bevel=.012, seg=48); cyl(0, .0015, -.0015, r, .003, mat('#fffaf0', .5, emit=.05), rot=(90, 0, 0), seg=48)
    tube([(math.sin(t) * r * 1.05, -.001, math.cos(t) * r * 1.05) for t in [i / 40 * 6.283 for i in range(40)]], .005, me, True)
    for i in range(60):
        a = i / 60 * 6.283; l, w = (r * .16, r * .045) if i % 5 == 0 else (r * .06, r * .016)
        o = box(0, 0, 0, w, .0012, l, d, 0); o.location = (math.sin(a) * (r * .93 - l / 2), -.0012, math.cos(a) * (r * .93 - l / 2)); o.rotation_euler = (0, a, 0)
    for i in range(12):
        a = (i + 1) / 12 * 6.283; text(str(i + 1), math.sin(a) * r * .63, -.0014, math.cos(a) * r * .63, r * .22, d, extrude=.0004, font='Baloo2-ExtraBold.ttf')
    for s in (-1, 1):
        o = ball(s * .042, .034, .082, .03, me, (1, 1, .75), sub=3); o.rotation_euler = (0, s * .5, 0); tube([(s * .03, .034, .055), (s * .042, .034, .08)], .004, me); tube([(s * .04, .034, -.055), (s * .055, .034, -.082)], .006, me)
    tube([(0, .034, .065), (0, .034, .1)], .003, me); ball(0, .034, .104, .009, me, sub=2); tube([(-.03, .034, .1), (-.02, .034, .125), (.02, .034, .125), (.03, .034, .1)], .003, me)


def nachttisch(v):
    w = anstrich('#c98a4c', .42, .3, .6, '#ecd0a0', .2); x, y = -2.71, B - .25
    box(x, y, .06, .5, .44, .5, w, .015); box(x, y, .55, .54, .47, .025, holz_('#b0713a', 'x', .4), .008); box(x, y - .225, .33, .42, .02, .18, anstrich('#e0a662', .42), .008); ball(x, y - .245, .42, .018, messing(), sub=3)
    box(x, y - .222, .1, .42, .006, .19, '#4a3322', 0); bau(lambda: buecher(-.18, .1, 0, 0, 6, .14, .16), x, y - .12, .1)
    for s in (-1, 1):
        for q in (-1, 1):
            cyl(x + s * .21, y + q * .18, 0, .02, .07, w)
    s = lampenschirm(-2.82, 2.17, .575, .115, .15, an=2.6 if v == 'n' else .12, c='#ffd592', fuss=.3); licht_durch([s])
    bau(wecker, WECK[0], WECK[1], WECK[2], 0)
    cyl(-2.72, 2.0, .575, .028, .09, mat('#cfe6ec', .08, alpha=.4), bevel=.004)
    box(-2.5, 2.24, .575, .13, .19, .025, mat('#3f6fa8', .8), .004, 14); box(-2.5, 2.24, .6, .12, .18, .02, mat('#d9624a', .8), .004, 4)


def kommode17(v):
    """Front -y, Mitte unten im Ursprung, Rueckwand y 0; 1.15 breit, .5 tief, .92 hoch. Zweite Schublade von oben offen."""
    w = anstrich('#f2e2c2', .42, .3, .6, '#c9a070', .25); a = holz_('#b0713a', 'x', .4); g = messing(); r = random.Random(4); T_ = .48; t = v == 't'
    for s in (-1, 1):
        box(s * .56, -T_ / 2, .06, .03, T_, .83, w, .006); [cyl(s * .5, q, 0, .025, .07, a, r2=.03) for q in (-.07, -T_ + .06)]
    box(0, -T_ / 2, .06, 1.1, T_ - .01, .02, w, 0); box(0, -.01, .06, 1.1, .02, .83, w, 0); box(0, -T_ / 2 - .01, .885, 1.2, T_ + .05, .035, a, .01)
    F_ = ['#f0894a', '#5fb0d8', '#f2c23c', '#7cc070']; zz = [.09, .29, .49, .69]
    for i in range(4):
        auf = (.34 if i == 2 else .07 if i == 1 else 0) if t else 0; y = -T_ - .008 - auf; f = anstrich(F_[i], .45, .25, .5, '#f6ead0')
        if not t:
            f = anstrich(F_[i], .45, .25, .5, '#f6ead0')
        box(0, -T_ / 2, zz[i] - .013, 1.09, T_ - .02, .014, w, 0); box(0, y, zz[i], 1.08, .022, .185, f, .008)
        for s in (-1, 1):
            tube([(s * .3 - .05, y - .012, zz[i] + .1), (s * .3 - .04, y - .035, zz[i] + .095), (s * .3 + .04, y - .035, zz[i] + .095), (s * .3 + .05, y - .012, zz[i] + .1)], .006, g)
        if auf > .02:                                                         # Kasten der Schublade
            h = holz_('#d9b27a', 'x', .6); box(0, y + .22, zz[i] + .005, 1.05, .42, .01, h, 0)
            for s in (-1, 1):
                box(s * .52, y + .22, zz[i], .014, .42, .13, h, .003)
        if i == 2 and t:
            for k, (c, c2, q) in enumerate((('#d8566e', '#ffd9de', 1), ('#3f7fb8', None, 0), ('#f6ecd6', '#6fae5f', 1), ('#7a5fae', None, 0), ('#f2b63c', '#fff3dc', 3), ('#5fa89a', None, 0))):
                knaeuel(-.42 + k * .165, y + .17 + .05 * (k % 2), zz[i] + .03, .13, stoff(c, c2, q, .035), 20 + k, .85)
            o = bau(lambda: hemd(stoff('#e8553c', '#ffe2b0', 1, .05), None, .8, 3), .27, y - .12, zz[i] + .2, 6, 1, (-84, 0))       # Hemd haengt vorn heraus
            for s, x in ((1, -.3), (-1, -.18)):
                bau(lambda: socke_(K_stoff('#3f6f9f'), K_stoff('#f2b63c'), 1, 4), x, y - .035, zz[i] + .06, 6 * s, 1, (-86, 0))
    # oben drauf
    z = .92; ball(-.36, -.24, z + .16, .11, mat('#4f9fd0', .5, color2='#7fb45a', noise_scale=8), sub=4); tube([(-.36 + math.cos(q) * .125, -.24, z + .16 + math.sin(q) * .125) for q in [-1.9 + i * .22 for i in range(16)]], .005, g); cyl(-.36, -.24, z, .06, .02, a, bevel=.006); cyl(-.36, -.24, z + .015, .01, .035, g)
    bau(lambda: buecher(.02, .34, 0, 0, 9, .16, .22), 0, -.2, z); box(.36, -.2, z, .02, .15, .16, g, .003)
    bau(lambda: rocket(0, 0, 0, .7, '#59b8e6', '#ffd23e'), .47, -.22, z + .02)
    box(-.1, -.36, z, .16, .1, .06, holz_('#c98746', 'x'), .006)
    if t:
        knaeuel(-.04, -.22, z + .06, .1, stoff('#f0f0ea', '#5f8fd0', 1, .03), 41, .6)


def waesche():
    """Waescheberg rechts hinten vor dem Fenster, dazu einzelne Stuecke auf dem Boden."""
    F_ = [('#d8566e', '#ffd9de', 1), ('#3f7fb8', None, 0), ('#f6ecd6', '#6fae5f', 1), ('#7a5fae', None, 0), ('#f2b63c', '#fff3dc', 3), ('#5fa89a', None, 0), ('#e8553c', '#f8e2c0', 2), ('#8fb8d8', None, 0), ('#c96a3a', None, 0), ('#f3e6cc', '#3f6fa8', 1), ('#4a5a8a', None, 0)]
    r = random.Random(12); cx, cy = .98, 1.28; i = 0
    for n, R, z in ((9, .36, 0), (6, .22, .13), (3, .1, .27), (1, 0, .38)):
        for k in range(n):
            a = k / n * 6.283 + r.uniform(-.2, .2) + z * 5; c, c2, q = F_[i % len(F_)]; i += 1
            knaeuel(cx + math.cos(a) * R * 1.15, cy + math.sin(a) * R * .8, z, .2 * r.uniform(.85, 1.1), stoff(c, c2, q, .04), i, .62, 1.25)
    bau(lambda: hemd(stoff('#f6ecd6', '#3f7fb8', 1, .055), None, 1, 5, True), .72, .72, 0, 24); bau(lambda: hose(K_stoff('#4f6f9f'), .95, 6), 1.55, .92, 0, -118)
    bau(lambda: hemd(stoff('#6fae5f', '#f2ead0', 3, .05), None, .95, 8), -.75, .75, 0, -38); bau(lambda: hose(K_stoff('#c96a3a'), .95, 9, True), 1.2, .02, 0, 62)
    bau(lambda: hemd(K_stoff('#d8566e'), None, .9, 13), -1.35, -.35, 0, 100)
    for c, c2, x, y, a in (('#3f6f9f', '#f2b63c', .55, .42, 30), ('#5f9f5a', '#f6ecd6', -.62, -.42, -70), ('#f2b63c', '#7a5fae', .72, -.62, 140), ('#7a5fae', '#f6ecd6', -.4, .88, 10), ('#4a4f6a', '#d9624a', 1.62, -.4, 200), ('#5fb0d8', '#fffaf0', -1.1, .25, 75)):
        bau(lambda: socke_(K_stoff(c), K_stoff(c2), 1, int(a)), x, y, 0, a)
    o = knaeuel(-.95, .05, 0, .17, stoff('#8fb8d8', '#f6ecd6', 1, .04), 33, .55, 1.4); o = knaeuel(.45, 1.0, 0, .15, K_stoff('#f2b63c'), 35, .6)
    knaeuel(-.55, 1.72, .62, .15, stoff('#e8553c', '#f8e2c0', 2, .04), 36, .5)


def kram(v):
    n = v == 'n'
    with grp('l'):
        place(regal, -W / 2 + .2, -.4, 0, 90)
        place(lambda: (poster(0, 0, 0, .9, .64, '#ffcf5a'), disc(-.2, -.02, .36, .15, mat('#ff8a4a')), disc(-.2, -.024, .36, .24, mat('#e8553c'), .004, 1, .2), disc(.2, -.02, .2, .09, mat('#59b8e6')), disc(.27, -.02, .47, .05, mat('#8a5fd0'))), -W / 2 + .001, -.4, 1.6, 90)
    poster(-2.0, B, 1.5, .62, .86, '#26356f'); rocket(-2.0, B - .03, 1.72, 1.3, flat=.12)
    for x, z, q, c in ((-2.2, 2.2, .055, '#ffb03a'), (-1.8, 1.7, .04, '#6cc4e8'), (-2.2, 1.62, .016, '#ffffff'), (-1.8, 2.24, .014, '#ffffff'), (-2.18, 1.94, .012, '#ffffff')):
        disc(x, B - .02, z, q, mat(c))
    def blatt_(art):                                                       # Kinderzeichnungen, mit Klebeband
        zettel(.24, .3, '#fffaf0', 0, None, art); y = -.014
        if art == 1:
            disc(.05, y, .22, .035, mat('#ffc83a', .9)); prism([(-.09, 0), (.03, 0), (.03, .07), (-.03, .12), (-.09, .07)], .002, mat('#d9624a', .9), (0, y, .05)); box(0, y, .035, .2, .002, .015, mat('#7fb45a', .9), 0)
        else:
            for i, c in enumerate(('#d8432f', '#f2b63c', '#5f9f5a', '#4f8fd0')):
                tube([(math.cos(q) * (.09 - i * .014), y, .09 + math.sin(q) * (.13 - i * .016)) for q in [k / 14 * 3.1416 for k in range(15)]], .006, mat(c, .9))
        box(0, -.018, .285, .07, .003, .03, mat('#f6e6a8', .6, alpha=.95), 0, 3)
    bau(lambda: blatt_(1), -1.48, B, 1.62, 0, 1, (0, -4)); bau(lambda: blatt_(2), -1.5, B, 2.02, 0, 1, (0, 3))
    with grp('r'):
        bau(lambda: kommode17(v), W / 2, .575, 0, -90)
        bau(lambda: bild(0, 0, 0, .56, .42, 2), W / 2, .55, 1.62, -90)
        KZ['schreibtisch'](n) if False else None
        place(lambda: KZ['schreibtisch'](n), W / 2 - .36, -1.35, 0, -90)
        place(lambda: poster(0, 0, 0, .7, .5, '#ff9a6a'), W / 2 - .001, -1.35, 1.5, -90)
    # runder Teppich, Ball, Zug, Kloetze
    m1, m2 = flausch('#e8794a', '#b0502c'), flausch('#f6e4bc', '#cfae78'); X, Y = -.05, .1
    for q, m, z in ((1, m1, .012), (.8, m2, .014), (.66, m1, .016)):
        cyl(X, Y, 0, 1, z, m, seg=72).scale = (1.5 * q, .95 * q, 1)
    football(-2.3, -1.5, .125)
    for i, (x, y, z, c) in enumerate(((-2.35, 1.05, 0, '#e8553c'), (-2.17, 1.0, 0, '#5db04a'), (-2.27, 1.03, .15, '#ffd23e'), (-2.5, .98, 0, '#59b8e6'))):
        box(x, y, z, .15, .15, .15, mat(c, .6), .016, i * 23)
    if n:                                                                  # abends: Hausschuhe, Sachen fuer morgen auf dem Hocker
        schuhpaar('#c8553a', -.62, 1.12, 0, 14); 
    else:
        bau(lambda: schuh('#e2a43a', s=.86), -1.75, -.1, 0, 70); bau(lambda: schuh('#e2a43a', s=.86), -1.55, .62, 0, 200)
    P_ = [(-2.9 + i * .3, B - .06, 2.76 - .1 * math.sin(i / 19 * 12.57) ** 2) for i in range(20)]; tube(P_, .005, '#8a5a33')
    for i, p in enumerate(P_[:-1]):
        prism([(-.08, 0), (.08, 0), (0, -.15)], .006, K_stoff(('#ff6f5a', '#ffd23e', '#7cc65c', '#f08aa8')[i % 4]), (p[0] + .15, p[1], (p[2] + P_[i + 1][2]) / 2), (random.uniform(-8, 8), 0, 0))


def bauen(v):
    start(17); n = v == 'n'
    garten(v); huelle(v); fenster17(v); bau(lambda: bett17(v), BX, BY); nachttisch(v); kram(v)
    if not n:
        waesche()
        bl._world('#9fd0f2', '#e6f3fb', .72)
        ah.sonne(-128, 47, 2.5, '#fff6e8', 1.6)
        flaechenlicht(FE[0], B + .35, 1.65, 2.1, 1.5, 85, '#f2f8ff', (.2, -1.5, .3)); flaechenlicht(0, -2.2, 2.8, 3.4, 1.6, 48, '#fff8ee', (0, .8, .7)); point(-2.6, 1.3, 1.3, 11, '#fff4e4', .2)
        x = -.02
    else:
        himmel_n = [(0, '#5d79c8'), (.12, '#3c55a8'), (.5, '#1a2766'), (1, '#111a4a')]
        ah.himmel(himmel_n, .2); r = random.Random(3)
        zm = ah.sonne(80, 40, 1.1, '#a9c0ff', 1.0); dach(-W / 2 - .3, W / 2 + .3, -8, B + .2, H + .12)
        p = Vector((-.2, 1.0, .215)).normalized() * 100; licht_egal([ball(p.x, p.y, p.z, 3.1, mat('#fff6d8', 1, emit=.95, noise=.16, noise_scale=.35), sub=4)])
        S_ = [ball(q.x, q.y, q.z, r.uniform(.09, .24), mat('#ffffff', 1, emit=1.5), sub=1) for q in [Vector((r.uniform(-1, 1), 1, r.uniform(.1, .75))).normalized() * 110 for _ in range(90)]]; licht_egal(S_)
        point(-2.82, 2.13, .97, 34, '#ffb866', .07); point(-2.66, 1.55, 1.42, 30, '#ffb866', .16); flaechenlicht(-1.6, -.3, 2.6, 2.2, 1.4, 8, '#ffcf96', (-1.4, 1.4, .6)); flaechenlicht(FE[0], B + .3, 1.6, 2.0, 1.5, 15, '#8fabff', (.2, -.8, 0)); flaechenlicht(.6, -2.6, 2.2, 2.6, 1.4, 6, '#93a8ea', (-.4, 1.2, .7))
        x = .25
    welt_ohne_mis()
    ANK.update({'du': (.35, -.2, .016), 'wuehlt': (1.72, .5, 0), 'hund': (-.1, .1, .016), 'mama_sitz': (-1.72, 1.42, .6), 'du_sitz': (-.98, 1.42, .6), 'am_fenster': (.3, 1.75, 0), 'tuer': (TX, B, 0), 'wecker': WECK[:3], 'lampe': (-2.82, 2.17, .95), 'schublade': (2.3, .575, .62), 'baum': (2.7, 10.5, 1.0), 'fenstermitte': (FE[0], B, FE[2] + FE[3] / 2)})
    fertig('e17_zimmer', v, ((.0, -4.6, 1.45), (0, 1, 1.2), 26), x)


for v in ansicht('tn'):
    bauen(v)
