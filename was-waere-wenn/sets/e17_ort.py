"""Folge 17: Stadtgrenze am Ortsschild (Umbau von ortsschild, Bus aus e14_busbau). Meter, x rechts, y nach hinten, z hoch.
Ansicht a. DIE KANTE IST DIE EBENE x = 0: links (x < 0, Stadt) Regen, nass, grau, Pfuetzen | rechts (x > 0) staubtrocken und sonnig. Boden, Schatten, Schild, Buslack und Himmel sind dort geteilt.
STRASSE entlang x, y 0,6..7,2, Oberkante z 0 (Bus steht darauf), Mittelstreifen y 3,9. Bankett vorn y -0,6..0,6, Wiese davor y < -0,6, dahinter y > 7,8.
SCHILD "Heiterau / 2000 Einwohner": Mitte (0, -0,35), Tafel x -0,8..0,8, z 1,02..1,80, Pfosten x +-0,62, lesbar von -y.
BUS: Mitte (0, 5,6), Front zeigt nach -x (in den Regen), x -5,5..5,5, y 4,35..6,85, Dach z 2,98; Boden innen z 0,36. Zur Kamera (-y) zeigt die linke Seite, Fensterebene y 4,39. Fenster z 1,12..2,36.
FENSTER (x): fahrer -4,98..-3,90 | -3,78..-2,50 | -2,40..-1,12 | -1,02..0,26 | 0,36..1,64 | 1,74..3,02 | mann 3,12..4,40.
MANN hinten: Sitz Mitte (3,76, 4,62), Sitzhoehe z 0,82, Blick 180; Kopf frei x 3,2..4,35, z 1,15..1,95 (oben Klappfensterholm z 1,97..2,00). FAHRER: Sitz (-4,35, 4,98), Sitzhoehe z 0,92, Blick 180.
WISCHER vorn an der Scheibe x -5,49: Drehpunkte (-5,49, 4,85, 1,13) und (-5,49, 5,95, 1,13), Laenge 0,9."""
from e17_klhilfe import *
from e6_g2hilfe import quelle
BUSQ = quelle('e14_busbau', [("enumerate((-3.1, -2.3, -1.5, 1.6, 2.4, 3.2))", "enumerate((-3.1, -2.3, -1.5, 1.5, 2.55, 3.76))"),
                             ("_k(-5.566, -5.55, -.26, .26, .56, .67, mat('#f7f3e6', .5), .006); text('WW B 600'", "_k(-5.566, -5.55, -.26, .26, .56, .67, mat('#f7f3e6', .5), .006); text('HE 22'")])
exec(compile(BUSQ, 'e14_busbau.py', 'exec'))
BUS_Y = 5.6
SO = ah.sm


def H_(x, y):
    """Gelaende: Strasse eben, Bankett, flache Mulden, hinten Huegel."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    a = ah.sm(-.6, -2.2, y) + ah.sm(7.8, 9.6, y); a = np.clip(a, 0, 1)
    gr = np.minimum(np.exp(-((y + 1.5) / .55) ** 2) + np.exp(-((y - 9.) / .6) ** 2), 1) * -.16
    return a * (.07 + .09 * ah.rau(x * .5, y * .5) + .03 * ah.rau(x * 2.1, y * 2.1, 4)) + gr + ah.sm(16, 90, y) * (2.4 + 2.6 * ah.rau(x * .02, y * .02, 7)) - (1 - a) * .035


def asphalt():
    """Eine Decke, zwei Wetter: links nasser Spiegel mit echten Pfuetzen, rechts hellgrau, staubig, rissig."""
    k = K('asphalt'); p = E15._pos(k); f = k.r('LESS_THAN', p[0], 0.)
    korn = k.rauschen(95, 3); fl = k.rauschen(.8, 6); spur = k.r('ADD', k.r('POWER', 2.718, k.r('MULTIPLY', k.r('POWER', k.r('SUBTRACT', p[1], 4.55), 2.), -9.)), k.r('POWER', 2.718, k.r('MULTIPLY', k.r('POWER', k.r('SUBTRACT', p[1], 6.55), 2.), -9.)))
    tr = k.mix(k.rampe(fl, (.35, 0.), (.65, 1.)), rgb('#a39c94'), rgb('#8d8782')); tr = k.mix(k.rampe(korn, (.4, .35), (.6, 0.)), tr, rgb('#6f6a66')); tr = k.mix(k.r('MULTIPLY', spur, .25), tr, rgb('#77726f'))
    rand = k.r('ADD', k.rampe(p[1], (.0, 1.), (1., 0.)), 0.)
    st = k.r('MULTIPLY', k.rampe(k.rauschen(1.6, 7, (.5, 1.4, 1)), (.4, 0.), (.68, 1.)), .75); tr = k.mix(st, tr, rgb('#d4bd92'))
    v = k.n('TexVoronoi', feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value = .85; mp = k.n('Mapping'); k.l(k.n('NewGeometry').outputs['Position'], mp.inputs[0]); k.l(k.r('MULTIPLY', k.rauschen(2.5, 4), .5), mp.inputs['Location']); k.l(mp.outputs[0], v.inputs['Vector'])
    riss = k.r('MULTIPLY', k.r('LESS_THAN', v.outputs[0], .0075), k.rampe(k.rauschen(.5, 2), (.5, 0.), (.56, 1.))); tr = k.mix(k.r('MULTIPLY', riss, .8), tr, rgb('#3f3a38'))
    pf = k.r('ADD', fl, k.r('MULTIPLY', spur, .055)); pf = k.rampe(pf, (.535, 0.), (.56, 1.))
    na = k.mix(k.rampe(korn, (.4, .4), (.6, 0.)), rgb('#4c4f57'), rgb('#33353c')); na = k.mix(pf, na, rgb('#2b2e36'))
    k.l(k.mix(f, tr, na), k.b.inputs['Base Color'])
    rn = k.r('SUBTRACT', .30, k.r('MULTIPLY', pf, .275)); k.l(k.r('ADD', k.r('MULTIPLY', f, rn), k.r('MULTIPLY', k.r('SUBTRACT', 1., f), .93)), k.b.inputs['Roughness'])
    k.l(k.r('ADD', .4, k.r('MULTIPLY', k.r('MULTIPLY', f, pf), .5)), k.b.inputs['Specular IOR Level'])
    b = k.n('Bump'); b.inputs['Distance'].default_value = .006; k.l(k.r('SUBTRACT', korn, riss), b.inputs['Height']); k.l(k.r('MULTIPLY', k.r('SUBTRACT', 1., k.r('MULTIPLY', f, pf)), .5), b.inputs['Strength']); k.l(b.outputs[0], k.b.inputs['Normal'])
    return k.m


def erdfarbe(x, y, z):
    n = np.clip(ah.fbm(x * .35, y * .35, 3) * .8 + .5, 0, 1); m = np.clip(ah.fbm(x * 1.5, y * 1.5, 6) * .9 + .5, 0, 1)
    l = ah.misch(ah.misch(ah.hexf('#4f8a42'), ah.hexf('#3f7238'), n), ah.hexf('#3f3a2a'), np.clip(m - .72, 0, 1) * 2.4); r = ah.misch(ah.misch(ah.hexf('#c2b45a'), ah.hexf('#a9ab4c'), n), ah.hexf('#d2ad74'), np.clip(m - .5, 0, 1) * 1.7)
    sb = np.exp(-((np.abs(y - 3.9) - 3.9) / .75) ** 4)                            # Bankett: Schotter und Erde
    l = ah.misch(l, ah.hexf('#5a5046'), sb); r = ah.misch(r, ah.hexf('#d9c29a'), sb); return np.where((x < 0)[:, None], l, r)


def boden():
    ys = np.concatenate([np.linspace(-14, -3, 34), np.linspace(-2.9, .6, 44), np.linspace(.8, 7, 20), np.linspace(7.2, 12, 40), np.linspace(12.5, 40, 50), np.geomspace(42, 400, 34)])
    xs = np.concatenate([-np.geomspace(400, 14, 40), np.linspace(-13.7, -.12, 95)]); m = ah.punktfarbe(.95, .22, 2.2, .5, 9.)
    for s in (0, 1):                                                       # zwei Haelften, die genau bei x 0 aneinanderstossen
        X = np.concatenate([xs, [-1e-4]]) if s == 0 else -np.concatenate([xs, [-1e-4]])[::-1]
        XX, YY = np.meshgrid(X, ys); XX, YY = XX.ravel(), YY.ravel(); n = len(X); Z = H_(XX, YY); i, j = np.meshgrid(np.arange(n - 1), np.arange(len(ys) - 1)); q = (j * n + i).ravel()
        o = ah.roh(np.stack([XX, YY, Z], 1), np.stack([q, q + 1, q + n + 1, q + n], 1), m, 4, 'boden', True); ah.farbe(o, erdfarbe(XX, YY, Z))
    a = asphalt(); r = random.Random(4); U = np.linspace(-90, 90, 400)
    for x0, x1 in ((-90, 0), (0, 90)):
        U = np.linspace(x0, x1, 240); V = []
        for y, w in ((.6, 1), (.75, 0), (7.05, 0), (7.2, 1)):
            V.append(np.stack([U, y + w * .06 * ah.rau(U * 1.7, np.full(240, y * 3.)), np.full(240, -.035 if w else 0.)], 1))
        V = np.concatenate(V); F_ = [(j * 240 + i, j * 240 + i + 1, (j + 1) * 240 + i + 1, (j + 1) * 240 + i) for j in range(3) for i in range(239)]; ah.roh(V, F_, a, 4, 'strasse')
    w = anstrich('#efece2', .7, .5, .9, '#8f8b86'); nass_links(w, None, .62, .2)
    kiste(-45, .98, .0005, 90, .1, .003, w, 0); kiste(45, .98, .0005, 90, .1, .003, w, 0); kiste(0, 6.95, .0005, 180, .1, .003, w, 0)
    for i in range(-14, 14):
        kiste(1.5 + i * 3., 3.05, .0005, 1.5, .11, .003, w, 0)


def pflanzen():
    zone = lambda y0, y1, x0, x1: (lambda g, n: (g.uniform(x0, x1, n), g.uniform(y0, y1, n)))
    for (x0, x1), cols in (((-13, -.02), ('#57a048', '#43893f', '#6cb352')), ((.02, 13), ('#c9b85e', '#a8a84a', '#dcc87e'))):
        ah.halme(9000, zone(-9, -.95, x0, x1), H_, cols, (.07, .19), 4, .008, 5); ah.halme(6000, zone(8.1, 14, x0, x1), H_, cols, (.09, .24), 4, .01, 6)
        ah.halme(330, zone(-1.8, -.8, x0, x1), H_, cols, (.25, .5), 7, .008, 8); ah.halme(420, zone(8, 9.6, x0, x1), H_, cols, (.3, .62), 8, .01, 9)
    r = random.Random(6)
    for i in range(110):                                                    # links satte Bluemchen, rechts Disteln und Strohblumen
        x, y = r.uniform(-9, 9), r.choice((r.uniform(-7, -1.2), r.uniform(8.3, 11))); z = float(H_(x, y)); h = r.uniform(.14, .3)
        cyl(x, y, z, .006, h, '#3f7a3a' if x < 0 else '#a89a56', seg=5); ball(x, y, z + h, .032, mat(r.choice(('#e8ecff', '#ffd23e', '#b98cd8')) if x < 0 else r.choice(('#d9a441', '#c9b27a', '#b0764a'))), (1, 1, .6), sub=2)
    P_ = [(r.uniform(-12, 12), r.choice((r.uniform(-.55, .5), r.uniform(7.3, 7.8)))) for _ in range(240)]
    ah.steine([(x, y, float(H_(x, y)) + .005, r.uniform(.012, .038)) for x, y in P_], ['#a89a86', '#8f8578', '#c4b294'], 1, 3)


def schild():
    m, g = metall('#c4c9d0', .38), anstrich('#ffd21f', .42, .28, .35, '#d9d2c0'); s = anstrich('#23232c', .45, .1, .2)
    y = -.35
    for d in (-.62, .62):
        z = float(H_(d, y)); cyl(d, y, z - .1, .036, 1.98 - z, m, bevel=.006); cyl(d, y, 1.88, .039, .02, mat('#3a3f4a', .6))
        for q in (1.16, 1.64):
            box(d, y - .03, q, .1, .02, .045, m, .004); [cyl(d + a, y - .062, q + .018, .009, .008, m, rot=(90, 0, 0), seg=12) for a in (-.035, .035)]
    # zwei Haelften: die Trennung laeuft als Schattierung genau durch die Mitte
    box(0, y - .045, 1.02, 1.6, .022, .78, s, .05); box(0, y - .052, 1.045, 1.55, .018, .73, g, .04)
    text('Heiterau', 0, y - .064, 1.505, .335, s, extrude=.002); text('2000 Einwohner', 0, y - .064, 1.185, .158, s, extrude=.002)


def fernblick():
    """Links die Stadt im Regen, rechts Felder in der Sonne. Rechts und links sind eigene Farben, keine Durchmischung."""
    r = random.Random(8)
    for x, y, w, wall, roof, a in ((-7.5, 26, 6, '#e6cfa2', '#a8463a', 0), (-14.5, 28, 6.4, '#e8a98e', '#8a4a44', 0), (-22, 27, 6, '#a9c8bd', '#a8483a', 0), (-30, 30, 7, '#ecd696', '#7a4438', 0), (-11, 40, 6.5, '#cfd6e0', '#9a4436', 0), (-19.5, 42, 6, '#e8b894', '#a8463a', 0), (-39, 35, 7, '#dcc3a0', '#8a4a3a', 0), (-28, 46, 7, '#c8d8c0', '#a04a3a', 0)):
        z = float(H_(x, y)); bau(lambda: (house(0, 0, w, 5, 5, wall, roof, 0, 2, 3, True, r.choice(('#3f7f78', '#4f6f9a', '#7a4a3a')), lit=.35), box(w * .24, .6, 5.3, .5, .5, w * .3, mat('#a55a44', noise=.2), .02)), x, y, z)
    z = float(H_(-16, 52)); box(-16, 52, z, 4, 4, 13, mat('#d9c79f', .85, noise=.1), .08); cyl(-16, 52, z + 13, 3.2, 4.4, '#a0483a', r2=.05, seg=4, smooth=False); cyl(-16, 49.95, z + 9.8, 1.2, .12, '#f6eeda', rot=(90, 0, 0))
    for i in range(26):
        x = r.uniform(-52, -3.5) if i % 2 else r.uniform(5, 60); y = r.uniform(17, 24) if i < 8 else r.uniform(34, 70); z = float(H_(x, y)); q = r.uniform(1.6, 2.7)
        if x > 0 and y < 30:
            x += 7
        m = mat(r.choice(('#3f7a3a', '#35683a', '#4a8443')) if x < 0 else r.choice(('#9aa84a', '#86994a', '#b0a850')), 1, noise=.35, noise_scale=1.6, bump=.5); cyl(x, y, z - .2, .16, q, '#6a4f3a', r2=.1)
        for j in range(5):
            ball(x + r.uniform(-.9, .9), y + r.uniform(-.6, .6), z + q * r.uniform(.95, 1.7), q * r.uniform(.38, .56), m, lumpy=.36, sub=4)
    for i in range(7):                                                        # Strohballen auf dem Stoppelfeld
        x, y = 5 + i * 4.3 + r.uniform(-1, 1), r.uniform(15, 28); z = float(H_(x, y)); o = cyl(x, y, z, .62, 1.1, mat('#e0c06a', .95, color2='#c49a48', noise_scale=14, bump=.8), rot=(90, 0, r.uniform(-40, 40)), bevel=.06); o.location.z = z + .6
    L = []
    for i in range(10):                                                      # Weidezaun rechts, Leitpfosten beidseits
        x = 2.2 + i * 2.1; z = float(H_(x, 12.2)); L.append((x, 12.2, z - .2, .1, .1, 1.25, r.uniform(-8, 8), r.uniform(-3, 3), r.uniform(-3, 3)))
        for q in (.42, .8):
            L.append((x + 1.05, 12.16, z + q, 2.15, .035, .1, 0, 0, r.uniform(-1.6, 1.6)))
    ah.kisten(L, ah.holz('#c09a6c', None, 'x', .9, .5), .006)
    for x in (-8.6, 8.6, -21, 21):
        y = 7.75; z = float(H_(x, y)); box(x, y, z, .1, .05, .95, mat('#f4f1e8', .6), .02); box(x, y - .002, z + .66, .102, .05, .16, mat('#24242c', .6), .004); box(x, y - .028, z + .7, .045, .004, .09, mat('#ffb03a', .3), .004)
    for a, d, q, h, c in ((130, 190, 80, 22, '#4a7350'), (110, 210, 80, 26, '#547d58'), (155, 170, 70, 20, '#446a4c'), (70, 210, 80, 24, '#b0b062'), (48, 190, 75, 20, '#c4b468'), (22, 170, 70, 18, '#a3a858')):
        ball(math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, -4, q, mat(c, 1, noise=.18, noise_scale=.06), (1, 1, h / q), sub=5)


def teilen(L):
    """Alles in L an x 0 in nass und trocken teilen."""
    for o in L:
        for s in getattr(o, 'material_slots', ()):
            nass_links(s.material, None, .62, .2, .25, .18)


def bauen(v):
    start(17); boden(); pflanzen()
    fernblick(); L = neu(schild); teilen(L)
    vor = set(bpy.data.materials.keys())
    with grp('bus'):
        B_ = bau(lambda: bus(0, 0, tuer=0), 0, BUS_Y)
    aussen = lambda k, p: k.r('MAXIMUM', k.r('GREATER_THAN', k.r('ABSOLUTE', k.r('SUBTRACT', p[1], BUS_Y)), 1.2), k.r('MAXIMUM', k.r('GREATER_THAN', p[2], 2.64), k.r('LESS_THAN', p[0], -5.44)))
    for n in list(bpy.data.materials.keys()):
        if n not in vor:
            nass_links(bpy.data.materials[n], aussen, .66, .07, .5, .22)
    # kleine Rinnsale am Schweller und Staubwolke: Engine. Licht: Sonne ohne x-Anteil, damit die Schattenkante genau auf x 0 liegt
    himmel_geteilt([(0, '#c2ccd4'), (.12, '#a3b0bd'), (.5, '#748294'), (1, '#5a677a')], [(0, '#fbeecb'), (.1, '#cfe6f2'), (.35, '#86c4ee'), (1, '#4a98dc')], .7, .025)
    ah.sonne(-90, 41, 4.6, '#ffe2ae', .12); s = bpy.context.scene.collection.objects[-1]
    c = kiste(-300, -40, -20, 600, .1, 140, mat('#000000'), 0); c.visible_camera = c.visible_diffuse = c.visible_glossy = c.visible_transmission = False
    welt_ohne_mis()
    for x in (-3.6, -1.2, 1.6, 3.8):
        area(x, BUS_Y, 2.55, 1.0, 14 if x < 0 else 9, '#ffe6bd')
    flaechenlicht(-8, -8, 7, 9, 5, 1100, '#c3d2e6', (-4, 4, 1))                                                          # graues Regenlicht links, damit das Nasse lesbar bleibt
    ANK.update({'kante': (0, 0, 0), 'schild': (0, -.35, 1.4), 'bus': (0, BUS_Y, 0), 'mann': (3.76, 4.62, .82), 'fahrer': (-4.35, 4.98, .92), 'fenster_mann_lu': (3.16, 4.39, 1.16), 'fenster_mann_ro': (4.36, 4.39, 1.96), 'fenster_fahrer_lu': (-4.94, 4.39, 1.16), 'fenster_fahrer_ro': (-3.94, 4.39, 2.32),
                'wischer1': (-5.49, 4.85, 1.13), 'wischer2': (-5.49, 5.95, 1.13), 'wiese_nass': (-2.5, -1.9, 0), 'wiese_trocken': (2.5, -1.9, 0)})
    fertig('e17_ort', v, ((0, -7.2, 1.75), (0, 5, 1.55), 24), 0)


for v in ansicht('a'):
    bauen(v)
