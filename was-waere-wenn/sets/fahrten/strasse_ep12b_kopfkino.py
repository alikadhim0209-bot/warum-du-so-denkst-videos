"""Folge 12, Kapitel 13 kopfkino: Fahrten b13_*. Reihenfolge = Jahreszeit: erst August (Becker allein), dann Stuehle und Kasse, dann September (tiefes Licht, buntes Laub, Bus).
b13_busbild: kein Fahrt-Ordner, sondern der fahrende Reisebus als Einzelbilder nach build/ep12-gedanken/b13_bus/ (Auftrag: auftrag.json dort, schreibt B13_AUFTRAG=1 im Kapitel)."""
_w13 = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
if ANSICHT == 'a' and any(_w.startswith('b13') for _w in _w13):
    FIN13 = '--final' in sys.argv

    def F13(id, *S, **k):
        fahrt('strasse', 'b13_' + id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 5 if FIN13 else 0, 'samples': 6 if FIN13 else 3, **k})

    class Neu13:
        def __enter__(self):
            self.a = set(bpy.data.objects); self.o = []; return self

        def __exit__(self, *e):
            self.o = [o for o in bpy.data.objects if o not in self.a]

    def gruppe13(fn, x, y, z=0, rot=0):
        with Neu13() as c:
            fn()
        e = bpy.data.objects.new('e', None); e.location, e.rotation_euler = (x, y, z), (0, 0, math.radians(rot))
        bpy.context.scene.collection.objects.link(e)
        for o in c.o:
            if o.parent is None:
                o.parent = e
        return e, c.o

    def zeigen13(L, an):
        for o in L:
            o.hide_render = not an

    # ---------- Frau Beckers Klappstuhl (Sitz .42, schaut nach +y) ----------
    def klappstuhl():
        st, hz = mat('#d9dee8', .3, .7), mat('#c98748', wood=True)
        for s in (-1, 1):
            tube([(s * .27, .3, .02), (s * .27, -.2, .62)], .016, st); tube([(s * .27, -.3, .02), (s * .27, .24, .42), (s * .27, .27, .44)], .016, st)
            tube([(s * .27, .24, .42), (s * .27, -.18, .4), (s * .27, -.34, 1.0)], .016, st)
            box(s * .3, .02, .62, .06, .44, .03, hz, .012)
        for i in range(6):                                                    # gestreifter Stoff, haengt etwas durch
            c = ('#e8453c', '#fff4de')[i % 2]; x = -.225 + i * .09
            prism([(-.2, .41), (0, .375), (.24, .41), (.24, .424), (0, .39), (-.2, .424)], .088, mat(c, .9), (x, .0, 0), (0, 0, 90))
            o = box(x, -.27, .42, .088, .016, .56, mat(c, .9), .004); o.rotation_euler = (math.radians(15), 0, 0)
    BK = gruppe13(klappstuhl, -.9, -3.0, .14, -28)
    F13('tot', ((.5, -6.85, 1.55), (1.9, 5, 3.9), 23), ((-.7, -6.6, 1.35), (1.9, 5, 4.3), 22.5), ((-1.75, -5.7, 1.2), (2.1, 5, 4.75), 22))

    # ---------- Stuehle in Reihen: Zuschauer schauen zum Haus (+y) ----------
    with Neu13() as STUHL:
        def stuhl(f):
            m, st = mat(f, .5), mat('#8f97ad', .3, .7)
            box(0, 0, .43, .42, .4, .035, m, .015); o = box(0, -.21, .62, .42, .03, .26, m, .014); o.rotation_euler = (math.radians(9), 0, 0)
            for s in (-1, 1):
                tube([(s * .2, .19, 0), (s * .2, -.17, .45), (s * .2, -.24, .9)], .013, st); tube([(s * .2, -.22, 0), (s * .2, .17, .44)], .013, st)
        _r = random.Random(13)
        for j, y in enumerate((2.0, 1.05, .1, -.85)):
            for i in range(12):
                x = -.95 + i * .66 + (.5 if i > 5 else 0)
                gruppe13(lambda: stuhl(('#e8453c', '#3f7fd1', '#ffc531', '#4f9a45', '#f07f22', '#fff4de')[(i * 5 + j * 2) % 6]), x + _r.uniform(-.03, .03), y + _r.uniform(-.03, .03), 0, _r.uniform(-7, 7))
    # ---------- Kasse: Tisch mit Tuch, Geldkassette, Preisschild ----------
    KX, KY, KZ = .3, -3.25, .14
    with Neu13() as KASSE:
        def kasse():
            hz = mat('#c98748', wood=True)
            for sx in (-1, 1):
                for sy in (-1, 1):
                    box(sx * .5, sy * .24, 0, .05, .05, .7, hz, .008)
            box(0, 0, .7, 1.16, .62, .035, hz, .01)
            tu = mat('#fff4de', .9, noise=.05); box(0, 0, .733, 1.2, .66, .012, tu, .004)
            for i in range(12):                                               # Tuch haengt vorn herunter, rot-weiss
                box(-.55 + i * .1, -.332, .5 - .02 * (i % 2), .098, .012, .245 + .02 * (i % 2), mat(('#e8453c', '#fff4de')[i % 2], .9), .003)
            gr, dk = mat('#3f8a5a', .35, .3), mat('#22463a', .5)               # Kassette, offen, Deckel nach rechts geklappt
            for (x, y, a, b) in ((0, -.115, .34, .012), (0, .115, .34, .012), (-.164, 0, .012, .24), (.164, 0, .012, .24)):
                box(x - .02, y, .745, a, b, .1, gr, .003)
            box(-.02, 0, .747, .33, .23, .006, dk, 0)
            o = box(.26, 0, .84, .19, .25, .014, gr, .004); o.rotation_euler = (0, math.radians(-62), 0); o.location = (.2, 0, .92)
            for i, (x, y) in enumerate(((-.1, .02), (-.05, .06), (.04, .03), (.08, -.03), (-.02, -.05), (-.11, -.05))):
                cyl(x - .02, y, .753 + .004 * i, .03, .008, mat('#ffd45a', .25, .8), seg=24)
            prism([(-.15, 0), (.15, 0), (.15, .2), (-.15, .2)], .008, mat('#fffbe9', .8), (-.42, -.2, .745), (-14, 0, 0))
            o = text('1 €', -.42, -.222, .84, .15, '#d9342b', rot=(76, 0, 0), extrude=.002)
        gruppe13(kasse, KX, KY, KZ)
    zeigen13(BK[1], False)
    KS = [((.62, -6.0, 1.86), (-.04, -3.1, 1.2), 34), ((.2, -5.6, 1.78), (-.06, -3.1, 1.18), 35)]
    F13('reihen', ((-.7, -6.7, 3.4), (2.6, 5, 5.0), 20.5), ((.0, -6.78, 3.05), (2.8, 5, 4.85), 20.5), ((.7, -6.8, 2.7), (3.0, 5, 4.7), 20.5), flicken=6 if FIN13 else 0)
    F13('kasse', *KS)

    # ---------- Gegenseite fuer Blicke nach -y (wirft keinen Schatten) ----------
    zeigen13(STUHL.o + KASSE.o, False); zeigen13(BK[1], True)
    if {'b13_leute', 'b13_becker'} & set(_w13):
        with Neu13() as G13:
            for _s in (-1, 1):
                box(_s * 21, -3.7, .05, 28, 3.0, .09, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02); box(_s * 26, -2.13, -.05, 20, .16, .19, '#c3c1c4', .02)
            lawn(-13, -8.4, 13, -5.3, 42); flowers(-11, -7.1, -1.2, -6.8, 60, h=.3); flowers(1.6, -7.1, 11, -6.8, 60, h=.3)

            def _haus13(w, wall, roof, sh, h=5.6):
                house(0, 3, w, 6, h, wall, roof, 0, 2, 3, True, sh)
                for f in range(2):
                    for c in range(3):
                        if f or c != 1:
                            xx = (c - 1) * w / 3; box(xx, -.22, f * h / 2 + h / 2 * .32 - .3, .95, .2, .18, mat('#b5653a', wood=True), .03)
                            geranien(xx - .42, xx + .42, -.22, f * h / 2 + h / 2 * .32 - .1, 6, ('#ff7fa0', '#ffd23e', '#ffffff'))
            FA13 = []
            for _x, _wd, _a in ((-9.6, 6.4, ('#bfe0a0', '#c65a3a', '#fff0d8')), (-.6, 6.6, ('#eef2ee', '#c2503c', '#3f6f9a')), (8.8, 6.2, ('#f7b0a0', '#a9483a', '#fff0d8')), (18.5, 6.4, ('#a8d4ea', '#cf5638', '#fff0d8')), (-19, 6.6, ('#ffe09a', '#a9483a', '#3f7fd1'))):
                FA13 += gruppe13(lambda: _haus13(_wd, *_a), _x, -12.6, 0, 180)[1]
            _L = []
            for _a in ((-13, -11), (-10.4, -3.6), (-.8, .1), (2.4, 6.6), (8.6, 13)):
                if _a[1] - _a[0] > 1:
                    _L += made(hedge, _a[0], -7.5, _a[1], -7.5, 1.0, .6, '#4a9a3c')
            for _x, _y, _h, _s in ((-4.9, -14, 6.2, 1.5), (4.2, -13.5, 6.4, 1.5), (13.6, -13, 6.2, 1.5), (-14.3, -13, 6.2, 1.5)):
                _L += made(tree, _x, _y, _h, '#4f9e35', s=_s)
            leafify(_L, .19, 1.5)
            for _x in range(-30, 34, 7):
                made(tree, _x, -24, 7, '#458f33', s=2)
            for ang, w, h, c in [(-90, 60, 19, '#86c069'), (-62, 58, 18, '#92c871'), (-118, 58, 18, '#7ab765')]:
                hill(ang, 125, w, h, c, lump=.2)
            lamp_post(9.5, -5.0, 4.2)
        for _o in G13.o:
            _o.visible_shadow = _o.visible_diffuse = False
        _co = bpy.data.collections.new('gegenseite13'); bpy.context.scene.collection.children.link(_co)
        for _o in G13.o:
            if _o.type in ('MESH', 'CURVE') and (_o.matrix_world.translation.y < -7 or _o in FA13 and _o.type == 'MESH'):
                _co.objects.link(_o)
        _d = bpy.data.lights.new('gegensonne', 'SUN'); _d.energy, _d.angle, _d.color = 3.2, .03, rgb('#fff0d2')[:3]
        _o = bpy.data.objects.new('gegensonne', _d); _o.rotation_euler = (math.radians(-50), 0, math.radians(25)); bpy.context.scene.collection.objects.link(_o)
        _o.light_linking.receiver_collection = _co
        zeigen13(BK[1], False)
        F13('leute', ((1.5, 3.3, 1.4), (-.3, -4, 1.72), 27), ((.75, 2.5, 1.36), (-.25, -4, 1.72), 27))
        zeigen13(BK[1], True)
        F13('becker', ((.55, .35, 1.36), (-.86, -3, .98), 30), ((-.05, -.75, 1.26), (-.9, -3, 1.06), 32))
        zeigen13(G13.o, False)

    # ---------- September: tiefe warme Sonne, buntes Laub, Blaetter am Boden, Reisebus ----------
    def _bus13(lack, streif):
        """Reisebus: Schnauze x = 0, Heck x = -8.8, Mitte y = 0, 2,4 breit, 3,05 hoch. Tuer (Leer: x -1.05 bis -1.95) auf der Seite -y. Rueckgabe (Aufbau, Raeder, Tuerblatt)."""
        with Neu13() as A:
            L_, W_, D_, CH, GL = mat(lack, .3), mat('#fff6e6', .35), mat('#262a40', .7), mat('#d9dfe9', .2, .75), mat('#8fc6e4', .1, alpha=.38)
            hw = 1.2
            for s in (-1, 1):                                                 # Seitenwaende mit Fensteroeffnung, Tuerloch auf -y
                for a, b in (((-8.75, -2.0), (-1.0, -.12)) if s < 0 else ((-8.75, -.12),)):
                    box((a + b) / 2, s * (hw - .04), .42, b - a, .08, 1.05, L_, .03)
                    box((a + b) / 2, s * (hw - .035), 2.42, b - a, .085, .5, W_, .03)
                    box((a + b) / 2, s * (hw + .004), 1.18, b - a - .04, .02, .13, streif, .006); box((a + b) / 2, s * (hw + .004), .98, b - a - .04, .02, .06, mat('#ffd23e', .4), .006)
                for x in (-8.7, -7.35, -6.05, -4.75, -3.45, -2.05) + ((-.95,) if s < 0 else (-1.35,)) + (-.16,):
                    box(x, s * (hw - .04), 1.4, .1, .075, 1.1, D_, .015)
                box(-4.4, s * (hw - .05), 1.45, 8.5, .012, .99, GL, 0)
                for x in (-6.7, -5.4, -4.1, -2.8):                            # Lichtstreifen auf den Scheiben
                    prism([(-.18, 0), (-.02, 0), (.36, .95), (.2, .95)], .004, mat('#ffffff', .5, emit=.3, alpha=.22), (x, s * (hw - .035), 1.47))
                for x in (-4.6, -3.5, -5.6):
                    box(x, s * (hw + .003), .5, .95, .012, .42, mat(tint(lack, .9), .4), .01)
                box(-8.4, s * (hw + .004), .7, .5, .015, .25, D_, .01)
            box(-1.5, -hw + .035, 2.45, 1.0, .085, .47, W_, .03)            # Blende ueber der Tuer
            box(-4.4, 0, .4, 8.6, 2.3, .1, D_, .02); box(-4.6, 0, .95, 8.0, 2.2, .05, mat('#5a6078', .9), 0)
            prism([(-8.78, 2.86), (-.3, 2.86), (-.12, 2.9), (-.4, 3.04), (-8.6, 3.05), (-8.8, 2.96)], 2.36, W_, bevel=.04)
            box(-5.4, 0, 3.03, 1.7, 1.3, .16, mat('#e8ebf2', .5), .05)
            box(-8.76, 0, .42, .08, 2.36, 2.46, L_, .03); box(-8.81, 0, 1.6, .03, 1.9, .9, mat('#33476a', .15), .02)
            prism([(-.16, .42), (.0, .46), (.06, .8), (.02, 1.38), (-.1, 1.4), (-.16, 1.4)], 2.36, L_, bevel=.03)       # Front
            prism([(-.02, 1.38), (.02, 1.38), (-.2, 2.62), (-.24, 2.62)], 2.2, GL); prism([(-.24, 2.55), (-.06, 2.55), (-.2, 2.95), (-.3, 2.95)], 2.32, W_, bevel=.02)
            for y in (-.35, .4):
                tube([(.03, y, 1.42), (-.06, y + .5, 2.0)], .012, D_)
            for s in (-1, 1):
                box(.03, s * .85, .72, .08, .42, .2, mat('#fff3c0', .15, emit=.7), .05); box(.02, s * 1.1, .74, .06, .1, .15, mat('#ff9a2e', .3, emit=.4), .02)
                box(-8.8, s * 1.0, .8, .05, .2, .4, mat('#c92a20', .2, emit=.6), .03)
                tube([(-.05, s * 1.15, 2.55), (.2, s * 1.36, 2.5), (.2, s * 1.36, 2.3)], .025, D_); box(.2, s * 1.36, 1.85, .1, .22, .46, D_, .05)
            box(.06, 0, .42, .05, 1.5, .2, D_, .02); box(.09, 0, .46, .015, .5, .12, mat('#fbfbf5', .5), .005); text('EIN B 13', .101, 0, .525, .1, '#2a2f4a', rot=(90, 0, 90), extrude=.002)
            for i in range(6):                                                # Sitze, Vorhaenge, Fahrerplatz
                for s in (-1, 1):
                    x = -2.7 - i * .98; box(x, s * .72, 1.0, .16, .86, 1.02, mat('#3f7fd1', .9), .06); box(x + .02, s * .72, 1.86, .1, .5, .2, W_, .04)
            box(-.95, .62, 1.0, .16, .6, .95, mat('#2f3550', .9), .05); tube([(-.42 + math.cos(i / 20 * 6.283) * .06, .62 + math.sin(i / 20 * 6.283) * .22, 1.42 + math.cos(i / 20 * 6.283) * .2) for i in range(20)], .016, D_, True)
            box(-.3, 0, 1.0, .3, 2.2, .36, mat('#3b3f55', .8), .05)
            box(-1.5, -.95, .36, .86, .4, .06, mat('#b9c0cf', .5), .01); box(-1.5, -.75, .62, .86, .34, .06, mat('#b9c0cf', .5), .01)      # Stufen
            box(-1.5, -.4, .42, .9, .04, 2.0, mat('#8b93ad', .9), 0); tube([(-1.92, -1.05, .9), (-1.92, -.6, 1.7)], .02, mat('#ffd23e', .4))
            for x in (-2.55, -6.95):                                          # Radkaesten
                for s in (-1, 1):
                    cyl(0, 0, 0, .6, .1, D_, rot=(90, 0, 0), seg=40).location = (x, s * 1.165, .5)
        with Neu13() as T:
            box(-.45, 0, .42, .9, .05, 2.02, L_, .02); box(-.45, -.012, 1.25, .74, .05, 1.08, GL, .02); box(-.45, -.03, 1.2, .8, .02, .05, D_, .005); tube([(-.8, -.05, .9), (-.8, -.05, 1.25)], .014, CH)
        rd = []
        for x in (-2.55, -6.95):
            for s in (-1, 1):
                def rd1():
                    cyl(0, 0, 0, .5, .3, mat('#23263a', .85), rot=(90, 0, 0), bevel=.06).location = (0, 0, 0)
                    cyl(0, 0, 0, .3, .32, CH, rot=(90, 0, 0), bevel=.02).location = (0, 0, 0); cyl(0, 0, 0, .1, .36, mat(lack, .4), rot=(90, 0, 0), bevel=.02).location = (0, 0, 0)
                    for i in range(6):
                        a = i * 1.0472; cyl(0, 0, 0, .045, .335, D_, rot=(90, 0, 0), seg=16).location = (math.cos(a) * .2, 0, math.sin(a) * .2)
                e, _ = gruppe13(rd1, x, s * 1.06, .5); rd.append(e)
        def kopf(L, ort=(0, 0, 0)):
            e = bpy.data.objects.new('e', None); e.location = ort; bpy.context.scene.collection.objects.link(e)
            for o in L:
                if o.parent is None:
                    o.parent = e
            return e
        auf, tuer = kopf(A.o), kopf(T.o, (-1.05, -1.17, 0))
        tuer.parent = auf; alles = kopf([auf] + rd)
        return alles, auf, rd, tuer

    if {'b13_bus', 'b13_kassesept', 'b13_schluss', 'b13_busbild'} & set(_w13):
        HERBST = {'#5fb53a': '#e0902e', '#8ed04b': '#f0bd3c', '#3d8f34': '#a9742c', '#4f9e35': '#c9803a', '#458f33': '#b88a3c'}
        for _k, _m in list(_mats.items()):
            if _k[0] in HERBST and _m.use_nodes:
                _b = _m.node_tree.nodes.get('Principled BSDF')
                if not _b.inputs['Base Color'].is_linked:
                    _b.inputs['Base Color'].default_value = rgb(HERBST[_k[0]])
        for _o in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN']:
            bpy.data.objects.remove(_o)
        light_day(sun=(64, 0, -56), power=3.9, sky='#7fb4e6', sky2='#ffe6bf', ambient=.6, warm='#ffcf94', soft=1.5)
        _r = random.Random(9); _V = {}
        for _i in range(900):                                                 # Laub am Boden: flache Blaetter in vier Farben, am Bordstein dichter
            _q = _r.random(); _x = _r.uniform(-11, 9); _y = _r.uniform(-5, 2.8) if _q < .55 else _r.choice((-2.35, -1.9, 2.75, 3.1)) + _r.gauss(0, .1); _z = .152 if _y < -2.2 or _y > 3 else .012
            _a, _s = _r.random() * 6.28, _r.uniform(.05, .1); _c = _r.choice(('#e0902e', '#f0bd3c', '#c4532a', '#a9742c')); V, F = _V.setdefault(_c, ([], [])); _n = len(V)
            for _u, _v, _h in ((-1, 0, 0), (-.2, .5, .014), (1, 0, .02), (-.2, -.5, .006)):
                V.append((_x + (_u * math.cos(_a) - _v * math.sin(_a)) * _s, _y + (_u * math.sin(_a) + _v * math.cos(_a)) * _s, _z + _h))
            F.append((_n, _n + 1, _n + 2, _n + 3))
        for _c, (V, F) in _V.items():
            mesh(V, F, mat(_c, .8), 'laub13')
        zeigen13(BK[1], False); zeigen13(STUHL.o + KASSE.o, True)
    if {'b13_bus', 'b13_kassesept', 'b13_schluss'} & set(_w13):
        _b = _bus13('#2f9fb5', '#ffffff'); _b[0].location = (-2.5, 1.55, 0); _b[3].rotation_euler = (0, 0, 0)     # der erste Bus steht schon
        F13('bus', ((-2.5, -6.7, 1.75), (-3.9, -.6, 1.62), 21), ((-2.0, -6.45, 1.68), (-3.6, -.6, 1.6), 21.5))
        F13('kassesept', ((1.35, -5.6, 1.74), (-.08, -3.1, 1.22), 33), ((1.05, -5.35, 1.68), (-.05, -3.1, 1.22), 34.5))
        F13('schluss', ((2.75, -5.3, 1.3), (3.5, 7, 6.0), 22), ((2.95, -4.9, 1.3), (3.6, 7, 6.05), 22))

    # ---------- Fahrender Bus als Einzelbilder ----------
    if 'b13_busbild' in _w13:
        sys.path.insert(0, os.path.join(ROOT, 'engine')); import fahrt as _fk
        _dir = os.path.join(ROOT, 'build', 'ep12-gedanken', 'b13_bus'); _A = json.load(open(os.path.join(_dir, 'auftrag.json'))); _F = json.load(open(os.path.join(FAHRTEN, 'strasse_b13_bus', 'fahrt.json')))
        s = bpy.context.scene
        for _o in list(s.objects):
            if _o.type != 'LIGHT':
                _o.hide_render = True
        _g = box(-4, -.3, -.1, 40, 7, .1, '#737a92', 0); _g.is_shadow_catcher = True
        _b, _auf, _rd, _tu = _bus13('#f07f3a', '#ffffff')
        r = s.render; r.resolution_x, r.resolution_y, r.film_transparent, r.use_border, r.use_crop_to_border = 1440, 810, True, True, False
        r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.compression = 'PNG', 'RGBA', 30
        s.cycles.samples, r.use_persistent_data = (7 if FIN13 else 4), True
        s.cycles.use_adaptive_sampling, s.cycles.adaptive_threshold = True, .04
        c = camera((0, 0, 0), (0, 1, 0), 28); _nur = os.environ.get('BUS_NUR'); _nur = _nur and [int(v) for v in _nur.split(',')]
        for _i, (_u, _x, _nick, _tuer) in enumerate(zip(_A['u'], _A['x'], _A['nick'], _A['tuer'])):
            if _nur and _i not in _nur:
                continue
            _f = os.path.join(_dir, 'b%03d.png' % _i)
            if os.path.exists(_f) and os.path.getmtime(_f) > os.path.getmtime(os.path.join(_dir, 'auftrag.json')) and not _nur:
                continue
            _p, _B, _l = _fk.pose(_F, _u)
            from mathutils import Matrix
            c.matrix_world = Matrix(((_B[0][0], -_B[1][0], -_B[2][0], _p[0]), (_B[0][1], -_B[1][1], -_B[2][1], _p[1]), (_B[0][2], -_B[1][2], -_B[2][2], _p[2]), (0, 0, 0, 1)))
            c.data.lens = _l * 36 / 1920
            _b.location = (_x, _A['y'], 0)
            _auf.matrix_basis = Matrix.Translation((-2.55, 0, .5)) @ Matrix.Rotation(math.radians(_nick), 4, 'Y') @ Matrix.Translation((2.55, 0, -.5))     # Nase taucht ein, Drehpunkt Vorderachse
            for _e in _rd:
                _e.rotation_euler = (0, _x / .5, 0)
            _tu.location = (-1.05 + .97 * max(0, _tuer - .25) / .75, -1.17 - .16 * min(1, _tuer / .25), 0)            # Tuer schwenkt aus und gleitet nach vorn
            bpy.context.view_layer.update(); _q = [world_to_camera_view(s, c, Vector((_x + a, _A['y'] + b, z))) for a in (.6, -8.9) for b in (-1.7, 2.6) for z in (0, 3.3)]; _q = [q for q in _q if q.z > .3]
            r.border_min_x, r.border_max_x = max(0, min(q.x for q in _q) - .02 if len(_q) == 8 else 0), min(1, max(q.x for q in _q) + .02); r.border_min_y, r.border_max_y = max(0, min(q.y for q in _q) - .03), min(1, max(q.y for q in _q) + .02)
            r.filepath = _f; bpy.ops.render.render(write_still=True)
        print('BUSBILD fertig', flush=True)
