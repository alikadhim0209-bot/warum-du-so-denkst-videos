"""Kamerafahrten im Kindergarten (Version 2). Raum: x -4.2..4.2, y -4.3..2.8, z 0..3.1 (vorn um 1,3 m verlaengert).
Regal mit Rekorder hinten rechts (Rekorder: 2.45, 2.5, Taste 2.35 / 2.4 / .97), Uhr im Regenbogen (.05, 2.74, 1.88), steht auf zehn nach zehn.
Vierte Wand y = -4.3: Bank der Ausgeschiedenen (x -2.6..0.8, y -3.98, Sitz .3), Garderobe, Tuer rechts. Freie Flaeche: Teppich um (0, .25), Halbachsen 2.25 x 1.45."""
if ANSICHT == 'a':
    YV = -4.3

    def _still(o, schatten=False):
        o.visible_shadow, o.visible_diffuse, o.visible_glossy = schatten, False, False
        return o

    # ---------- heller: mehr Umgebungslicht, matte Dielen ----------
    _world('#fff6e6', '#fff4e2', .66)
    bpy.context.scene.view_settings.exposure = .15
    for _k, _m in list(_mats.items()):
        if len(_k) == 10 and _k[9]:
            _b = next(n for n in _m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
            _b.inputs['Roughness'].default_value = .85
            _b.inputs['Specular IOR Level'].default_value = .15

    # ---------- Raum nach vorn verlaengern ----------
    _wm, _tm = mat('#ffd27a', noise=.05, noise_scale=1.5), mat('#3fb0a4', noise=.05)
    _n = int(W / .32)
    for _i in range(_n + 1):
        _c = random.choice([0, .06, .12, .18])
        _q = '#%02x%02x%02x' % tuple(int(int('e3a968'[j:j + 2], 16) * (1 - _c)) for j in (0, 2, 4))
        _o = box(-W / 2 + (_i + .5) * W / (_n + 1), -3.72, -.1, W / (_n + 1) - .008, 1.42, .1, mat(_q, .85, wood=True), .004)
    for _s in (-1, 1):
        _still(box(_s * (W / 2 + .1), -3.75, 0, .2, 1.5, 3.1, _wm, 0))
        _still(box(_s * (W / 2 - .012), -3.6, 0, .025, 1.6, 3.1 * .36, _tm, 0))
        _still(box(_s * (W / 2 - .03), -3.6, 3.1 * .36, .06, 1.6, .06, '#ffffff', .01))
        _still(box(_s * (W / 2 - .03), -.75, 0, .06, 7.1, .12, '#ffffff', .01))
    _still(box(0, -3.75, 3.1, W + .4, 1.5, .1, mat('#fff0d2', .95), 0))
    for _y in (-2.4, YV + .1):
        _still(box(0, _y, 2.98, W, .16, .13, mat('#c98a4e', wood=True), .015))

    # ---------- vierte Wand ----------
    gegenwand(YV, W, 3.1, _wm, sockel=_tm, sockelh=3.1 * .36, tuer=(2.55, mat('#f2574c', .6)))
    _y = YV + .03
    _L = []
    _a = _L.append
    # rundes Tuerfenster
    _a(cyl(2.55, YV + .1, 1.55, .19, .03, '#fff6e6', rot=(90, 0, 0))); _a(cyl(2.55, YV + .115, 1.55, .15, .03, mat('#8fd6ff', .4, emit=.25), rot=(90, 0, 0)))
    # Garderobe: Brett, Haken, Jacken, Beutel, Schildchen
    _a(box(-.9, _y + .02, 1.18, 3.5, .06, .12, mat('#e6b071', .6, wood=True), .012))
    _jk = [('#f2473f', 0), ('#2f8fdc', 1), ('#ffb52e', 0), ('#9a5fd6', 1), ('#37a86b', 0), ('#ff7fab', 1), ('#3fb0c8', 0)]
    for _i, (_c, _art) in enumerate(_jk):
        _x = -2.42 + _i * .5
        _a(ball(_x, _y + .08, 1.24, .022, '#ffc23e', sub=2))
        _a(box(_x, _y + .012, 1.4, .2, .02, .2, '#fff6e6', .01))
        if _i % 3 == 0:
            _a(ball(_x, _y + .03, 1.5, .065, mat(BUNT[_i % 6], .9), (1, .25, 1), sub=2))
        elif _i % 3 == 1:
            _a(prism([(-.07, 0), (.07, 0), (0, .13)], .015, mat(BUNT[_i % 6]), (_x, _y + .03, 1.435)))
        else:
            _a(box(_x, _y + .03, 1.44, .11, .015, .11, BUNT[_i % 6], .004, 0))
        if _art == 0:                                                       # Jacke
            _o = cyl(_x, _y + .13, .72, .17, .5, mat(_c, .95, noise=.08), r2=.09, seg=24); _o.scale = (1, .55, 1); _a(_o)
            for _s in (-1, 1):
                _a(tube([(_x + _s * .09, _y + .14, 1.16), (_x + _s * .19, _y + .15, 1.0), (_x + _s * .2, _y + .16, .8)], .05, mat(_c, .95, noise=.08)))
            _a(box(_x, _y + .225, .74, .012, .01, .42, '#fff3dc', .002))
        else:                                                               # Turnbeutel
            _a(tube([(_x - .04, _y + .09, 1.24), (_x - .07, _y + .1, 1.06)], .008, '#fff3dc')); _a(tube([(_x + .04, _y + .09, 1.24), (_x + .07, _y + .1, 1.06)], .008, '#fff3dc'))
            _a(ball(_x, _y + .13, .94, .15, mat(_c, .95), (1, .62, 1.05), lumpy=.06)); _a(cyl(_x, _y + .12, 1.04, .05, .07, mat(_c, .95), r2=.08))
    # Bank, darunter Hausschuhe
    _hz = mat('#e6b071', .6, wood=True)
    _a(box(-.9, YV + .32, .25, 3.4, .36, .05, _hz, .012))
    for _x in (-2.5, -1.43, -.37, .7):
        _a(box(_x, YV + .32, 0, .05, .32, .25, _hz, .01))
    for _i, _c in enumerate(['#ff7fab', '#2f8fdc', '#ffb52e', '#37a86b', '#f2473f']):
        for _s in (-1, 1):
            _a(ball(-2.2 + _i * .62 + _s * .07, YV + .36, .045, .06, mat(_c, .8), (.85, 1.6, .7), sub=2))
    # Messlatte: Giraffe zwischen Garderobe und Tuer
    _a(box(1.35, _y, .35, .26, .02, 1.25, mat('#ffd23e', .9), .01))
    for _i in range(9):
        _a(box(1.35 - .07 * (_i % 2), _y + .015, .48 + _i * .125, .12 if _i % 2 else .08, .012, .016, '#8a4b2d', 0))
        _a(ball(1.4 + .03 * (_i % 3), _y + .014, .54 + _i * .125, .035, mat('#d98a2e', .9), (1, .2, 1), sub=2))
    _a(ball(1.35, _y + .02, 1.72, .17, mat('#ffd23e', .9), (1.15, .3, .85))); _a(ball(1.35, _y + .06, 1.65, .1, mat('#ffe9b0', .9), (1.3, .3, .7)))
    for _s in (-1, 1):
        _a(cyl(1.35 + _s * .07, _y + .02, 1.84, .014, .1, '#8a4b2d')); _a(ball(1.35 + _s * .07, _y + .02, 1.95, .026, '#d98a2e', sub=2))
        _a(ball(1.35 + _s * .06, _y + .07, 1.76, .018, '#26233a', sub=2)); _a(ball(1.35 + _s * .19, _y + .02, 1.8, .05, mat('#ffd23e', .9), (1, .3, .6), sub=2))
    # Kinderbilder ueber der Garderobe (gespiegelt an die vierte Wand gehaengt)
    for _x, _z, _c, _f, _r in ((-2.3, 2.1, '#dff1ff', '#f2473f', 4), (-1.5, 2.16, '#fff6e0', '#37a86b', -3), (-.7, 2.08, '#ffe9ef', '#2f8fdc', 2), (.1, 2.14, '#eaf8dc', '#ffb52e', -4)):
        _a(box(_x, _y, _z - .22, .56, .015, .44, _c, 0)); _a(ball(_x - .1, _y + .012, _z, .12, mat(_f, .95), (1, .08, 1), sub=3)); _a(prism([(-.13, 0), (.13, 0), (0, .2)], .01, mat(BUNT[(int(_x * 10)) % 6], .95), (_x + .12, _y + .014, _z - .14)))
        _a(box(_x, _y + .012, _z + .18, .1, .008, .05, '#ff9a2e', 0))
    # niedriges Regal rechts vorn mit Tieren
    _a(box(3.75, YV + .3, 0, .8, .42, .55, _hz, .02)); _a(ball(3.6, YV + .3, .7, .15, mat('#a8683a', 1, noise=.1), (1, .8, 1))); _a(ball(3.6, YV + .32, .92, .11, mat('#a8683a', 1, noise=.1)))
    for _s in (-1, 1):
        _a(ball(3.6 + _s * .08, YV + .3, 1.01, .04, mat('#a8683a', 1), sub=2)); _a(ball(3.6 + _s * .04, YV + .42, .95, .014, '#26233a', sub=2))
    _a(ball(3.6, YV + .42, .89, .045, mat('#ffe2b8', 1), sub=2)); _a(ball(3.98, YV + .3, .66, .11, mat('#2f8fdc', .5)))
    for _o in _L:
        _still(_o, _o.location.z < .8)                                      # Bank, Regal, Schuhe werfen Schatten, die Wandsachen nicht
        _o.visible_diffuse = True
    # Licht nur fuer die Gegenseite (Flaechenlicht ueber der Raummitte, schaut nach vorn unten)
    area(-.3, -1.2, 2.85, 1.6, 30, '#fff1d8', (math.radians(-48), 0, 0))
    wimpel((-4.2, -3.6, 2.95), (0, -3.9, 2.98), .3, 15, .2); wimpel((0, -3.9, 2.98), (4.2, -3.6, 2.95), .3, 15, .2)

    # ---------- Wanduhr im Regenbogen: zehn nach zehn, die ganze Runde lang ----------
    _ux, _uz, _uy = .05, 1.88, Y - .03
    cyl(_ux, _uy, _uz, .29, .05, mat('#f2473f', .5), rot=(90, 0, 0), seg=48, bevel=.012); cyl(_ux, _uy - .02, _uz, .245, .04, mat('#ffffff', .6, emit=.1), rot=(90, 0, 0), seg=48)
    for _i in range(12):
        _w = _i * math.pi / 6
        ball(_ux + math.sin(_w) * .2, _uy - .045, _uz + math.cos(_w) * .2, .016 if _i % 3 else .024, mat('#26233a', .6), (1, .3, 1), sub=2)
    for _w, _l, _b in ((-55, .12, .022), (60, .185, .016)):
        prism([(-_b, -.02), (_b, -.02), (_b * .7, _l), (-_b * .7, _l)], .012, mat('#26233a', .6), (_ux, _uy - .055, _uz), (0, _w, 0))
    ball(_ux, _uy - .06, _uz, .024, '#f2473f', (1, .5, 1), sub=2)

    # ---------- Spielzeug im vorderen Raum: Klotzturm (Vordergrund der ersten Fahrt), Kleinkram am Teppichrand ----------
    _z = 0
    for _i, (_s, _c) in enumerate(((.27, '#f2473f'), (.23, '#ffd23e'), (.2, '#2f8fdc'), (.16, '#37a86b'))):
        box(-2.5, -1.25, _z, _s, _s, _s, mat(_c, .6), .02, 12 + _i * 23); _z += _s
    prism([(-.1, 0), (.1, 0), (0, .17)], .14, mat('#ff7fab', .6), (-2.5, -1.25, _z), (0, 0, .5), .01)
    box(-2.15, -1.42, 0, .16, .16, .16, mat('#9a5fd6', .6), .02, 35)

    # ---------- Kapitel "stopptanz" (shots3d/04_stopptanz.js) ----------
    def L(id, *P, **k):
        fahrt('kindergarten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 0, **k})
    L('sto1', ((-3.35, -1.95, .78), (.2, .5, .72), 26), ((-2.7, -2.65, 1.0), (.2, .5, .74), 26), ((-1.8, -3.05, 1.25), (.2, .5, .74), 26))     # lange Fahrt am Klotzturm vorbei
    L('sto2', ((1.05, .7, 1.24), (2.62, 2.3, 1.2), 31), ((1.4, 1.0, 1.18), (2.58, 2.35, 1.14), 31))          # Rekorder und Hand
    area(-.9, -1.9, 2.8, 1.8, 48, '#fff4e0', (-50, 0, 0))     # Bank: Fuelllicht nur fuer sto3
    _N = max((o for o in bpy.data.objects if o.type == 'LIGHT' and abs(o.location.y + 1.9) < .01), key=lambda o: o.data.energy)
    L('sto3', ((.35, -1.55, .9), (-.95, -4.0, .66), 28), ((-.15, -1.7, .84), (-1.0, -4.0, .64), 28))            # Bank der Ausgeschiedenen
    bpy.data.objects.remove(_N)
    L('sto4', ((1.5, -1.95, .95), (-.1, .2, .72), 30), ((1.05, -2.05, .9), (-.1, .2, .72), 30))                 # DU halbnah von rechts
    L('sto5', ((.3, -1.45, .26), (.95, .5, .68), 28), ((.55, -1.5, .26), (.9, .5, .68), 28))                    # tief: Luft unter den Fuessen
    L('sto6', ((-1.42, -1.4, .84), (-.75, .4, .8), 32), ((-1.17, -.95, .8), (-.78, .4, .78), 32))              # Nase an Nase
    L('sto7', ((-1.0, -2.25, .95), (-.3, 1.2, .82), 27), ((-.75, -2.1, .93), (-.3, 1.2, .82), 27))               # vor dem Regenbogen mit Uhr, ganze Figuren
    L('sto8', ((-1.7, -3.5, 1.35), (.1, .4, .6), 26), ((-1.4, -3.6, 1.35), (.1, .4, .6), 26))                   # Buehne: Huepfen, Setzen, Gehen
    L('sto9', ((.45, -1.0, .16), (.02, -.1, .15), 42), ((.14, -1.08, .15), (.02, -.1, .15), 42))                # Fuesse
    _will = sys.argv[sys.argv.index('--fahrt') + 1]
    if _will == 'alle' or 'sto10' in _will.split(','):                      # Klotzturm dicht vor der Kamera, nur fuer die Fahrt neben den Fuessen
        _T = [box(.18, -1.13, _i * .15, .15, .15, .15, mat(_c, .6), .02, _i * 21 + 8) for _i, _c in enumerate(('#2f8fdc', '#f2473f', '#ffd23e'))]
    if _will == 'alle' or 'sto10' in _will.split(','):
        L('sto10', *[((_x - .28, -1.42 - .05 * (_i % 2), .22), (_x, -.6, .2), 31) for _i, _x in enumerate((-1.1, -.5, .1, .7, 1.3))], **({'flicken': 9} if '--final' in sys.argv else {}))  # dicht neben den Fuessen her
        for _o in _T:
            bpy.data.objects.remove(_o)
    L('sto11', ((-.35, -1.6, .66), (.25, 1.4, 1.33), 30), ((-.12, -1.55, .64), (.25, 1.4, 1.33), 30))           # ueber DUs Schulter nach oben
    L('sto12', ((1.95, 1.85, 1.2), (-.3, -.7, .68), 26), ((1.2, 1.7, 1.05), (-.3, -.8, .7), 26), ((.35, 1.35, .92), (-.3, -1.1, .72), 26))      # rueckwaerts durch die stehenden Kinder
