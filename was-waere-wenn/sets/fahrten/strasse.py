"""Kamerafahrten auf der Wohnstrasse (Version 2)."""
# ---------- Folge 12 Teil B: eigene Dateien <set>_ep12b*.py, Fahrten b* ----------
if any(_w.startswith('b') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    import glob as _gl
    for _p in sorted(_gl.glob(os.path.join(ROOT, 'sets', 'fahrten', 'strasse_ep12b*.py'))):
        exec(compile(open(_p).read(), _p, 'exec'), globals())
# ---------- Kapitel "pause" (shots3d/05_pause.js), Fahrten pau* ----------
# Nur wenn eine pau-Fahrt verlangt ist: Gegenseite der Strasse, laengere Strasse, ein echtes 3D-Auto (AUTO: Kuehler bei x = 0, Spur y = -.85).
_S4 = any(_w[:2] in ('sn', 'sd', 'sf', 'sp', 'sl') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(','))
if ANSICHT == 'a' and any(_w.startswith(('pau', 'e2')) or _S4 for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN = '--final' in sys.argv
    _want = sys.argv[sys.argv.index('--fahrt') + 1].split(',')

    def P(id, *S, **k):
        fahrt('strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN else 0, **k})

    class pcap:
        def __enter__(self):
            self.a = set(bpy.data.objects); self.o = []; return self

        def __exit__(self, *e):
            self.o = [o for o in bpy.data.objects if o not in self.a]

    def pgroup(fn, x, y, z=0, rot=0):
        with pcap() as c:
            fn()
        e = bpy.data.objects.new('e', None); e.location, e.rotation_euler = (x, y, z), (0, 0, math.radians(rot))
        bpy.context.scene.collection.objects.link(e)
        for o in c.o:
            if o.parent is None:
                o.parent = e
        return c.o

    # ----- Strasse verlaengern, Gegenseite ausstatten -----
    with pcap() as _G:
        for _s in (-1, 1):
            box(_s * 21, -3.7, .05, 28, 3.0, .09, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02)
            box(_s * 24, 3.86, .05, 22, 1.7, .09, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02)
            box(_s * 26, -2.13, -.05, 20, .16, .19, '#c3c1c4', .02); box(_s * 26, 2.93, -.05, 20, .16, .19, '#c3c1c4', .02)
        for _i in list(range(-24, -14)) + list(range(15, 25)):
            box(_i * 1.9 - .5, .4, 0, 1.0, .11, .006, mat('#f3f0e2', .9, noise=.15, noise_scale=15), 0)
        lawn(-13, -8.4, 13, -5.3, 42)
        flowers(-11, -7.1, -1.2, -6.8, 60, h=.3); flowers(1.6, -7.1, 11, -6.8, 60, h=.3)

        def _haus(w, wall, roof, sh, h=5.6):
            house(0, 3, w, 6, h, wall, roof, 0, 2, 3, True, sh)
            for f in range(2):
                for c in range(3):
                    if f or c != 1:
                        xx = (c - 1) * w / 3
                        box(xx, -.22, f * h / 2 + h / 2 * .32 - .3, .95, .2, .18, mat('#b5653a', wood=True), .03)
                        geranien(xx - .42, xx + .42, -.22, f * h / 2 + h / 2 * .32 - .1, 6, ('#ff7fa0', '#ffd23e', '#ffffff'))
        FASS = []
        for _x, _w, _a in ((-9.6, 6.4, ('#bfe0a0', '#c65a3a', '#fff0d8')), (-.6, 6.6, ('#eef2ee', '#c2503c', '#3f6f9a') if _S4 else ('#ffd9a0', '#b5533a', '#3f9f98')), (8.8, 6.2, ('#f7b0a0', '#a9483a', '#fff0d8')), (18.5, 6.4, ('#a8d4ea', '#cf5638', '#fff0d8')), (-19, 6.6, ('#ffe09a', '#a9483a', '#3f7fd1'))):
            FASS += pgroup(lambda: _haus(_w, *_a), _x, -12.6, 0, 180)
        nachbar(20.2, 6.6, '#f7c48c', '#a9483a', '#3f7fd1'); nachbar(-26.5, 6.6, '#9fd2c0', '#d1573a', '#fff0d8')
        _L = []
        for _a in ((-13, -11), (-10.4, -3.6), (-1.2 + .4, .1), (2.4, 6.6), (8.6, 13)):
            if _a[1] - _a[0] > 1:
                _L += made(hedge, _a[0], -7.5, _a[1], -7.5, 1.0, .6, '#4a9a3c')
        for _x, _y, _h, _s in ((-4.9, -14, 6.2, 1.5), (4.2, -13.5, 6.4, 1.5), (13.6, -13, 6.2, 1.5), (-14.3, -13, 6.2, 1.5), (30, -9, 7, 2), (33, 1.5, 7, 2.3), (30, 10, 7, 2), (-33, -8, 7, 2), (-36, 1.5, 7, 2.3), (-33, 9, 7, 2)):
            _L += made(tree, _x, _y, _h, '#4f9e35', s=_s)
        leafify(_L, .19, 1.5)
        for _x in range(-30, 34, 7):
            made(tree, _x, -24, 7, '#458f33', s=2)
        for ang, w, h, c in [(-90, 60, 19, '#86c069'), (-62, 58, 18, '#92c871'), (-118, 58, 18, '#7ab765'), (0, 60, 17, '#86c069'), (-30, 58, 18, '#92c871'), (180, 60, 17, '#86c069'), (-150, 58, 18, '#92c871')]:
            hill(ang, 125, w, h, c, lump=.2)
        lamp_post(9.5, -5.0, 4.2)
        box(-5.9, -5.6, .0, 1.7, .5, .45, mat('#b5703a', wood=True), .03); box(-5.9, -5.85, .45, 1.7, .08, .5, mat('#c98748', wood=True), .03)
    for _o in _G.o:
        _o.visible_shadow = _o.visible_diffuse = False
    # Fassaden der Gegenseite liegen im Schatten: eigene Sonne nur fuer sie
    _co = bpy.data.collections.new('gegenseite'); bpy.context.scene.collection.children.link(_co)
    for _o in _G.o:
        if _o.type in ('MESH', 'CURVE') and _o.matrix_world.translation.y < -7 or _o in FASS and _o.type == 'MESH':
            _co.objects.link(_o)
    _d = bpy.data.lights.new('gegensonne', 'SUN'); _d.energy, _d.angle, _d.color = 3.2, .03, rgb('#fff0d2')[:3]
    _o = bpy.data.objects.new('gegensonne', _d); _o.rotation_euler = (math.radians(-50), 0, math.radians(25)); bpy.context.scene.collection.objects.link(_o)
    _o.light_linking.receiver_collection = _co

    # ----- Auto: x vorn, Ursprung Mitte unten; 3,9 x 1,66 x 1,6 m -----
    def _auto():
        RT, DU_, CHR = mat('#ee4638', .28), mat('#2b2f48', .7), mat('#dfe5ee', .2, .75)
        hw = .83
        prism([(-1.9, .3), (1.86, .3), (1.95, .46), (1.93, .74), (1.72, .9), (.95, 1.0), (-1.62, 1.0), (-1.9, .86), (-1.95, .5)], 2 * hw, RT, bevel=.075)
        box(0, 0, .2, 3.3, 1.4, .14, DU_, .03)
        for s in (-1, 1):                                     # Zierleiste, Schweller, Tuerfuge, Griff, Spiegel
            box(0, s * (hw + .004), .56, 3.6, .03, .035, CHR, .008)
            box(-.02, s * (hw + .002), .3, 1.9, .03, .07, DU_, .01)
            for x in (.62, -.52):
                box(x, s * (hw + .001), .38, .014, .012, .56, '#a82a22', 0)
            box(-.34, s * (hw + .02), .82, .2, .04, .035, CHR, .012)
            tube([(.66, s * hw, .97), (.68, s * (hw + .13), 1.03)], .016, CHR); ball(.68, s * (hw + .17), 1.07, .085, RT, (.55, 1, .75), sub=3)
            box(.632, s * (hw + .17), 1.03, .01, .12, .08, mat('#bfe6ff', .1, emit=.2), .004)
        # Dach und Holme (Fenster offen, damit man den Fahrer sieht)
        prism([(-1.32, 1.54), (.16, 1.54), (.26, 1.57), (.12, 1.66), (-.5, 1.7), (-1.2, 1.66), (-1.4, 1.58)], 1.36, RT, bevel=.045)
        for s in (-1, 1):
            tube([(.9, s * .74, .97), (.2, s * .63, 1.6)], .036, RT); tube([(-.52, s * .77, .98), (-.52, s * .64, 1.58)], .036, RT); tube([(-1.62, s * .73, .97), (-1.32, s * .62, 1.6)], .05, RT)
        for s in (-1, 1):                                     # Fensterkante, dazu dunkles Innenleben
            tube([(.92, s * .76, 1.0), (-1.62, s * .76, 1.0)], .024, CHR)
        box(-.55, 0, .99, 2.0, 1.4, .03, mat('#3b3f55', .8), .01)
        GL = mat('#d8f0ff', .1, alpha=.12)
        o = prism([(-.7, 0), (.7, 0), (.6, .92), (-.6, .92)], .006, GL, (.89, 0, .98), (0, 0, 90)); o.rotation_euler = (math.radians(-48), 0, math.radians(90))
        for a, b in ((-.17, .05), (.08, .025)):               # Lichtstreifen auf der Frontscheibe
            o = prism([(-b, 0), (b, 0), (b + .2, .86), (-b + .2, .86)], .003, mat('#ffffff', .4, emit=.3, alpha=.2), (.9, 0, .99), (0, 0, 90)); o.rotation_euler = (math.radians(-48), 0, math.radians(90)); o.location.y = a
        for s in (-1, 1):
            tube([(.45, s * .1, 1.02), (.62, s * .1 + .34, 1.03)], .009, DU_)
        # Innenraum
        box(.62, 0, .96, .3, 1.36, .09, mat('#3b3f55', .7), .03)
        for s in (-1, 1):
            o = box(-.78, s * .36, .9, .16, .5, .46, mat('#e9c79a', .9), .07); o.rotation_euler = (0, math.radians(-10), 0)
            box(-.87, s * .36, 1.36, .1, .24, .15, mat('#e9c79a', .9), .045)
        o = tube([(math.cos(i / 24 * 6.283) * .17, math.sin(i / 24 * 6.283) * .17, 0) for i in range(24)], .018, DU_, True); o.location, o.rotation_euler = (.33, .36, 1.1), (0, math.radians(62), 0)
        tube([(.33, .36, 1.1), (.56, .36, 1.0)], .02, DU_)
        # Gesicht: runde Lampen, Grill, Stossstange, Schild
        for s in (-1, 1):
            cyl(1.8, s * .56, .72, .155, .16, CHR, rot=(0, 82, 0), bevel=.02).location.x = 1.86
            ball(1.93, s * .56, .72, .13, mat('#fff3c0', .15, emit=.55), (.45, 1, 1), sub=4)
            cyl(1.9, s * .56, .5, .05, .05, mat('#ff9a2e', .3, emit=.2), rot=(0, 90, 0), bevel=.01)
            ball(-1.93, s * .62, .7, .1, mat('#c92a20', .2, emit=.35), (.35, .8, 1.3), sub=3)
        for i in range(5):
            box(1.93, 0, .6 + i * .05, .03, .62 - abs(i - 2) * .07, .022, CHR, .008)
        for x in (1.98, -1.98):
            tube([(x - math.copysign(.24, x), -hw - .01, .42), (x, -hw + .1, .42), (x, hw - .1, .42), (x - math.copysign(.24, x), hw + .01, .42)], .055, CHR)
        box(2.04, 0, .34, .02, .5, .12, mat('#fbfbf5', .5), .01); text('EIN M 100', 2.054, 0, .4, .095, '#2a2f4a', rot=(90, 0, 90), extrude=.003)
        box(-2.04, 0, .34, .02, .5, .12, mat('#fbfbf5', .5), .01)
        for x in (1.2, -1.2):                                 # Raeder
            for s in (-1, 1):
                cyl(x, s * (hw - .16), .34, .4, .36, DU_, rot=(90, 0, 0), seg=40).location = (x, s * (hw - .14), .36)
                o = cyl(0, 0, 0, .32, .22, mat('#23263a', .85), rot=(90, 0, 0), bevel=.04); o.location = (x, s * (hw - .08), .32)
                o = cyl(0, 0, 0, .2, .03, CHR, rot=(90, 0, 0), bevel=.01); o.location = (x, s * (hw + .04), .32)
                o = ball(0, 0, 0, .09, RT, (1, .4, 1), sub=3); o.location = (x, s * (hw + .06), .32)
                for i in range(5):
                    a = i * 1.2566; o = cyl(0, 0, 0, .026, .02, DU_, rot=(90, 0, 0), seg=14); o.location = (x + math.cos(a) * .135, s * (hw + .056), .32 + math.sin(a) * .135)

    def autobild(id, pos, ziel, linse):
        """Nur das Auto samt Schatten (durchsichtig) aus einer festen Kamera, zum Hineinfahren: build/fahrten/strasse_<id>/auto.png"""
        s = bpy.context.scene; r = s.render; c = camera(pos, ziel, linse)
        rest = [o for o in s.objects if o not in AUTO.o and o.type in ('MESH', 'CURVE', 'FONT')]
        for o in rest:
            o.is_shadow_catcher = True
        r.resolution_x, r.resolution_y, r.film_transparent = 1920, 1080, True
        r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
        s.cycles.samples = 32 if _FIN else 6
        with open(os.path.join(ROOT, 'build', 'render.lock'), 'w') as lk:
            fcntl.flock(lk, fcntl.LOCK_EX)
            r.filepath = os.path.join(FAHRTEN, 'strasse_' + id, 'auto.png'); bpy.ops.render.render(write_still=True)
        r.film_transparent = False
        for o in rest:
            o.is_shadow_catcher = False
        bpy.data.objects.remove(c)

    # ----- ohne Auto -----
    TOT, STR = ((6.9, -9.4, 4.7), (.35, .3, .95), 32), ((-.35, -6.6, 1.25), (-.05, 0, 1.45), 28)
    P('pau1', ((-4.5, -3.85, .85), (.1, -2.95, .8), 28), ((-3.0, -4.35, 1.0), (.15, -2.95, .8), 28), ((-1.5, -4.75, 1.15), (.25, -2.95, .8), 28))       # Gehweg, am Blumenkuebel vorbei
    P('pau2', ((-.35, -5.3, .75), (1.0, 0, .75), 28))                                                                                                       # tief hinter DU, Ball rollt weg (steht)
    P('pau3', TOT)                                                                                                                                         # Totale von oben (steht)
    P('pau4', ((-6.4, -1.0, 1.0), (1.2, -.7, .78), 30), ((-3.4, -1.0, .98), (1.2, -.7, .78), 30), ((-.55, -1.0, .95), (1.2, -.7, .78), 30))                 # Blick des Autos: rast auf DU zu
    P('pau11', STR)                                                                                                                                        # Strasse seitlich, Opas Fenster rechts oben (steht)
    # ----- mit Auto -----
    if any(_w in _want for _w in ('alle', 'pau3', 'pau11', 'pau5', 'pau6', 'pau7', 'pau8', 'pau9', 'pau10')):
        with pcap() as AUTO:
            pgroup(_auto, -2.04, -.85)
        for _i, _k in (('pau3', TOT), ('pau11', STR)):
            if _i in _want:
                autobild(_i, *_k)
        P('pau5', ((-4.6, -2.9, 1.2), (.7, -.85, .8), 28), ((-2.6, -3.0, 1.1), (.75, -.85, .75), 28), ((-.7, -3.2, 1.0), (.75, -.85, .7), 28), ((.9, -3.35, .95), (.7, -.85, .7), 28))   # lang am Auto entlang bis zur Luecke
        P('pau6', ((1.75, -3.45, 1.28), (-.35, -.8, .98), 30), ((1.5, -3.3, 1.26), (-.35, -.8, .98), 30))                                                   # Klopfen, Fahrer hinter der Scheibe
        P('pau7', ((.95, -3.4, .72), (.95, -.9, .72), 28), ((.9, -3.45, .64), (.95, 1.0, 1.76), 28))                                                       # Schwenk hoch zum Vogel und zu Opas Fenster
        P('pau8', ((1.05, -1.95, .2), (.36, -.85, .19), 31))                                                                                               # Schuhe (steht)
        P('pau9', ((-.95, .4, 1.42), (-2.05, -1.15, 1.2), 24))                                                                                              # durchs Auto auf DU (steht)
        P('pau10', ((.85, -5.0, 1.32), (-1.2, -.9, 1.12), 32), ((.5, -4.75, 1.3), (-1.2, -.9, 1.12), 32))                                                    # ueber DUs Schulter zum Fahrer
    # ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
    P('e2r1', ((-4.6, -5.0, 1.45), (.3, -.7, 1.0), 27), ((-3.6, -5.1, 1.45), (.6, -.7, 1.0), 27))       # Strasse quer, Wagen
    P('e2r2', ((-6.2, -1.5, 1.25), (1.5, -.7, .75), 28))                                              # laengs
    P('e2r3', ((1.9, -3.1, 1.5), (-.1, 3.4, 1.2), 26), ((1.3, -3.3, 1.5), (-.1, 3.4, 1.2), 26))          # vor dem Haus
    P('e2r4', ((-1.4, .4, 1.6), (.2, 3.9, 1.35), 29))                                                 # Haustuer

# ================= Folge 4 (ep04-strasse): sd Tag, sn Nacht, sl Nacht mit Licht in allen Fenstern, sf Strassenfest, sp Pfuetze nach dem Gewitter =================
# Fahrbahn y -1.9..2.85, Gehweg der Familie y 3..4.7 (Zaun y 5, Tor x 1.6), Gehweg Petersen y -2.2..-5.2 (Haus Petersen: Tuer x -.6, y -9.6). Laternen mit Pulli: (-4.5, 3.35), (4.0, -2.6), (9.5, -5).
if ANSICHT == 'a' and _S4:
    _A = sys.argv[sys.argv.index('--fahrt') + 1][:2]
    lamp_post(4.0, -2.6, 4.2, on=_A in ('sn', 'sl'))
    for _x, _y in ((-4.5, 3.35), (4.0, -2.6), (9.5, -5.0)):
        schaum(_x, _y)
    for _k, _m in list(_mats.items()):                                      # Bordstein dunkler, damit die Linie auffaellt
        if len(_k) == 10 and _k[8] == 0 and _k[5] == 6.0 and _k[4] == .08 and _k[0] in [tint('#c3c1c4', _q) for _q in (.93, 1, 1.05)] + ['#c3c1c4']:
            for _l in _m.node_tree.nodes:
                if _l.type == 'VALTORGB':
                    for _e in _l.color_ramp.elements:
                        _e.color = [v * .4 for v in _e.color[:3]] + [1]
    for _y in (-2.13, 2.93):                                                # Schneckenlinie auf beiden Bordsteinen
        box(0, _y, .1415, 72, .1, .004, mat('#ffffff', .8, emit=.25 if _A in ('sn', 'sl') else 0), 0)
    if _A == 'sf':
        def _bt():
            box(0, 0, .72, 2.3, .62, .05, mat('#e0a55c', .6, wood=True), .012); box(0, 0, .771, 2.2, .64, .006, mat('#ffffff', .9), 0)
            for _i in range(8):
                box(-.98 + _i * .28, 0, .777, .12, .645, .004, mat('#e2453a', .9), 0)
            for _s in (-1, 1):
                box(_s * .85, 0, 0, .06, .5, .72, mat('#3f7f5a'), .01)
        for _x in (-3.7, -1.2, 1.3, 3.8):
            pgroup(_bt, _x, 1.75)
        for _i in range(14):
            kuchen3d(-4.55 + _i * .7, 1.7 + .1 * (_i % 2), .78, _i)
        def _bank():
            box(0, 0, .44, 1.7, .32, .05, mat('#e0a55c', .6, wood=True), .012); [box(_s * .65, 0, 0, .06, .28, .44, mat('#3f7f5a'), .01) for _s in (-1, 1)]
        pgroup(_bank, -.1, -.3); pgroup(_bank, -6.3, .6, 0, 70)
        for _a, _b in (((-9, 4.2, 4.2), (-2, -2.0, 4.6)), ((-2, -2.0, 4.6), (4.0, 4.2, 4.4)), ((4.0, 4.2, 4.4), (10, -2, 4.4)), ((-7, 4.4, 3.7), (7, 4.4, 3.7))):
            _p = [tuple(_a[j] + (_b[j] - _a[j]) * i / 26 - (.55 * math.sin(i / 26 * 3.1416) if j == 2 else 0) for j in range(3)) for i in range(27)]
            tube(_p, .012, '#ffffff')
            for _i in range(1, 26):
                _o = prism([(-.12, 0), (.12, 0), (0, -.24)], .008, mat(('#e2453a', '#ffd23e', '#4f8fd0', '#ffffff', '#5fae3d')[_i % 5]), _p[_i], (0, 0, math.degrees(math.atan2(_b[1] - _a[1], _b[0] - _a[0]))))
    if _A == 'sp':
        cyl(.1, .75, .0, 1, .012, mat('#a8d8f5', .02, .35), seg=60).scale = (3.1, 1.25, 1); cyl(-2.3, 1.5, .0, 1, .011, mat('#a8d8f5', .02, .35), seg=50).scale = (1.2, .6, 1)
        def _ant():
            tube([(0, 0, 0), (0, 0, 1.9)], .025, mat('#aeb6c6', .3, .7))
            for _i, _w in enumerate((.95, .8, .65, .5)):
                tube([(-_w / 2, 0, 1.85 - _i * .28), (_w / 2, 0, 1.85 - _i * .28)], .016, mat('#aeb6c6', .3, .7))
        _q = pgroup(_ant, 0, 0); _q[0].parent.location = (-.75, .95, .12); _q[0].parent.rotation_euler = (math.radians(-8), math.radians(78), math.radians(14))
        for _t in range(5):
            tree_l = ball(random.uniform(-3, 3), random.uniform(-1.5, 2.4), .03, .1, random.choice(['#5fb53a', '#3d8f34']), scale=(1, .6, .2), sub=2)
        _q = pgroup(lambda: tonne(0, 0, '#3f7fd1', 0), 0, 0); _q[0].parent.location = (3.0, 1.2, .3); _q[0].parent.rotation_euler = (0, math.radians(94), math.radians(25))
    if _A in ('sn', 'sl'):
        for _o in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type in ('SUN',)]:
            bpy.data.objects.remove(_o)
        nacht(licht='alle' if _A == 'sl' else ())
        bpy.context.scene.view_settings.exposure = .12
        for _o in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'POINT' and abs(o.location.x - 2.75) < .1 and o.location.z > 4]:
            bpy.data.objects.remove(_o)
        for _k, _m in list(_mats.items()):
            if len(_k) == 10 and _k[0] == '#ffcf7a' and _A == 'sn':
                _m.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value = 0
            if len(_k) == 10 and _k[0] == '#fff1b8':
                _m.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value = 5
        for _x, _y in ((-4.5, 3.35), (4.0, -2.6), (9.5, -5.0)):
            point(_x, _y - .02, 4.0, 110, '#ffc67a', .22)
        if _A == 'sl':
            for _x, _y, _z in ((-1.1, 6.2, 1.6), (3.9, 6.2, 1.6), (-7.6, 6.9, 1.8), (-.6, -8.2, 1.8), (8.8, -8.2, 1.8), (-9.6, -8.2, 1.8), (11.2, 6.9, 1.8)):
                area(_x, _y, _z, 2.2, 60, '#ffcf8a', (math.radians(80 if _y > 0 else -80), 0, 0))
    _C = dict(
        w1=(((6.6, -8.4, 4.3), (.1, .5, .95), 28), ((5.5, -8.7, 4.1), (.1, .5, .95), 28)),                 # Totale von oben, Familienseite
        m2=(((-1.75, -4.3, 1.4), (.1, .6, 1.15), 29), ((-.95, -4.45, 1.36), (.1, .6, 1.15), 29)),          # Mitte der Strasse, halbtotal
        l3=(((-7.2, .9, 1.45), (.6, .25, 1.05), 28), ((-6.2, .85, 1.4), (.6, .25, 1.05), 28)),             # die Strasse entlang nach rechts
        r4=(((6.2, -.6, 1.45), (-1.0, .7, 1.1), 28), ((5.3, -.55, 1.4), (-1.0, .7, 1.1), 28)),             # die Strasse entlang nach links
        k5=(((-2.7, .75, 1.35), (-4.35, 3.2, 1.05), 29), ((-2.95, .95, 1.35), (-4.35, 3.2, 1.05), 29)),    # Laterne mit Pulli
        p6=(((1.2, 3.9, 1.6), (-.5, -4.5, 1.35), 28), ((.7, 3.75, 1.55), (-.5, -4.5, 1.35), 28)),          # hinueber zu Petersen
        f7=(((-3.15, 1.2, 1.0), (-3.72, 2.95, .12), 34),),                                                 # Fuesse und weisse Linie
        h8=(((-1.3, -3.6, .95), (.7, 7.5, 3.0), 25), ((-.7, -3.7, .95), (.7, 7.5, 3.0), 25)),              # an der Hausfront hoch
        n9=(((.85, -1.9, 1.5), (0, .4, 1.32), 34), ((.6, -1.95, 1.48), (0, .4, 1.32), 34)),                # DU nah in der Mitte
        z0=(((-.2, 1.9, 1.4), (-1.5, 4.6, 1.0), 30), ((-.45, 2.0, 1.4), (-1.5, 4.6, 1.0), 30)),            # Zaun der Familie: Plan
    )
    if _A == 'sf':                                                          # DU steht auf der Bank
        _C['n9'] = (((.95, -3.0, 1.35), (-.02, -.3, 1.62), 33), ((.7, -3.05, 1.33), (-.02, -.3, 1.62), 33))
    for _k, _v in _C.items():
        P(_A + _k, *_v, samples=5 if _FIN else 3)
# ---------- Folge 3 (shots3d/09_post.js), Fahrten n* : nur wenn verlangt ----------
if ANSICHT == 'a' and any(_w.startswith('n') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def N(id, *S, **k):
        fahrt('strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
    N('n1', ((-2.6, -6.5, 1.35), (-.7, 0, 1.3), 28), ((-1.9, -6.6, 1.35), (-.4, 0, 1.3), 28))            # Gehweg: Post, Filz
    N('n2', ((2.6, -6.3, 1.4), (-.5, 0, 1.2), 28), ((2.2, -6.2, 1.38), (-.6, 0, 1.2), 28))                # Gegenseite: graues Auto
    # Ententeich am Ende der Strasse (erst nach n1/n2 bauen)
    _T = (7.3, -.3)
    for _i in range(26):
        _a = _i / 26 * 6.283
        ball(_T[0] + math.cos(_a) * 2.95, _T[1] + math.sin(_a) * 2.05, .0, .34, mat(('#6cbd38', '#7fca48', '#5fae3d')[_i % 3], .95), scale=(1.3, 1.1, .45), sub=3)
    _o = cyl(_T[0], _T[1], .0, 2.9, .1, mat('#5cc0e6', .12), seg=64); _o.scale = (1, .69, 1)
    for _r, _q, _z in ((2.1, '#74cdee', .096), (1.2, '#8bd9f4', .106)):
        _o = cyl(_T[0] - .2, _T[1] + .1, _z, _r, .008, mat(_q, .12), seg=64); _o.scale = (1, .62, 1)
    for _x, _y in ((4.75, 1.0), (5.3, 1.45), (9.6, 1.0), (9.9, .5), (8.8, 1.5), (4.6, -1.2)):
        for _j in range(4):
            _h = .7 + (_j * 37 % 5) * .1; cyl(_x + _j * .09, _y + (_j % 2) * .08, 0, .014, _h, mat('#5fae3d'), seg=8); cyl(_x + _j * .09, _y + (_j % 2) * .08, _h - .05, .035, .2, mat('#8a5a32'), seg=12, bevel=.012)
    for _x, _y in ((6.0, -1.3), (8.7, -1.2), (6.3, .8)):
        cyl(_x, _y, .1, .2, .015, mat('#4fa23a', .7), seg=24)
    N('n3', ((3.9, -6.6, 1.9), (7.1, 0, .75), 28), ((4.3, -6.3, 1.8), (7.15, 0, .75), 28))                # Ententeich
