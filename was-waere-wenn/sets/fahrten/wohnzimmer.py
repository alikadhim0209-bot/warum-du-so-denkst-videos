"""Kamerafahrten im Wohnzimmer (Version 2, Ansicht a). Raum: x -3.5..3.5, y -4.4..2.5 (nach vorn verlaengert, vierte Wand bei y = -4.4), z 0..2.9.
Sofa hinten links (Vorderkante y 1.27), Fenster hinten rechts (x 2.0), Stehlampe (.62, 2.05), Teppich um (-.2, .1), Regal links (y -.15..1.35).
Neu: niedriger Tisch TISCH (Platte z .46), Spielzeug vorn links, Anrichte rechts, Gegenwand mit Tuer und Messlatte. Kapitel "wohnzimmer": woh1-woh15."""
TISCH = (1.38, -.5, .46)
if ANSICHT == 'a':
    _still0 = lambda o: (setattr(o, 'visible_shadow', False), setattr(o, 'visible_diffuse', False), setattr(o, 'visible_glossy', False), o)[-1]
    # ---------- Licht: heller, kuehler ----------
    _world('#fff9f0', '#fff6e8', .8)
    bpy.context.scene.view_settings.exposure = .16
    # ---------- Raum nach vorn verlaengern ----------
    for _o in list(bpy.context.scene.objects):                              # Dielen verdoppeln, matt
        if _o.type == 'MESH' and _o.dimensions.y > 5 and _o.dimensions.z < .12 and _o.dimensions.x < .5 and _o.location.z < 0:
            _c = _o.copy(); _c.location.y -= _o.dimensions.y; bpy.context.scene.collection.objects.link(_c)
            for _m in _o.data.materials:
                _b = next(n for n in _m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
                _b.inputs['Roughness'].default_value, _b.inputs['Specular IOR Level'].default_value = .8, .15
    OBEN, UNTEN, STREIF, LEISTE = mat('#fdefd2', .95), mat('#a5d3c6', .9, noise=.04), mat('#f8dcaa', .95), '#ffffff'
    box(0, 2.494, 1.07, 7, .012, 1.83, OBEN, 0); box(0, 2.474, 0, 7, .012, 1.04, UNTEN, 0)
    for _i in range(24):
        _x = -3.36 + _i * .29
        if not 1.0 < _x < 3.0 or True:
            box(_x, 2.488, 1.07, .085, .006, 1.83, STREIF, 0)
    for _s in (-1, 1):
        box(_s * 3.494, -1.0, 1.07, .012, 7, 1.83, OBEN, 0); box(_s * 3.474, -1.0, 0, .012, 7, 1.04, UNTEN, 0)
        box(_s * 3.6, -3.7, 0, .2, 2.0, 2.9, OBEN, 0)
        for _i in range(24):
            box(_s * 3.487, 2.4 - _i * .29, 1.07, .006, .085, 1.83, STREIF, 0)
        box(_s * 3.462, -1.0, 1.04, .064, 6.98, .068, LEISTE, .01); box(_s * 3.462, -1.0, .001, .064, 6.98, .128, LEISTE, .01)
    _still0(box(0, -.95, 2.9, 7.4, 7.3, .1, '#fffaf0', 0))                    # Decke
    # Kassetten in der unteren Wandhaelfte
    for _i in range(9):
        _x = -3.1 + _i * .78
        box(_x, 2.462, .2, .6, .014, .68, mat('#b9dfd3', .9), .01)
    # ---------- draussen vor dem Fenster ----------
    def _g(c, e=.55):
        return mat(c, 1, emit=e)
    _r = lambda o: _still0(o)
    _r(box(2.0, 2.428, .87, 1.42, .004, 1.4, _g('#a8dcff', .6), 0))
    _r(prism([(-.71, 0), (.71, 0), (.71, .52), (.4, .62), (.1, .5), (-.25, .66), (-.55, .55), (-.71, .5)], .004, _g('#8fcf6f'), (2.0, 2.421, .87)))
    _r(prism([(-.71, 0), (.71, 0), (.71, .3), (.3, .36), (-.2, .26), (-.71, .38)], .004, _g('#6fbb55'), (2.0, 2.415, .87)))
    _r(prism([(-.17, 0), (.17, 0), (.17, .3), (0, .46), (-.17, .3)], .004, _g('#ffe2a0'), (2.38, 2.412, 1.2)))
    _r(prism([(-.22, .28), (.22, .28), (0, .5)], .004, _g('#d9573f'), (2.38, 2.409, 1.2)))
    for _x, _z, _q in [(1.52, 1.5, .17), (1.65, 1.42, .14), (1.4, 1.4, .13), (1.55, 1.62, .13)]:
        _r(ball(_x, 2.412, _z, _q, _g('#4f9e45', .4), (1, .02, 1), sub=2))
    _r(box(1.53, 2.413, 1.05, .05, .004, .32, _g('#8a5a33', .4), 0))
    for _x, _z, _q in [(2.2, 2.0, .09), (2.32, 2.03, .11), (2.45, 1.99, .08), (1.75, 2.12, .07), (1.85, 2.13, .085)]:
        _r(ball(_x, 2.415, _z, _q, _g('#ffffff', .8), (1.2, .02, .8), sub=2))
    for _i, _q in enumerate(['#ff7a8a', '#ffd23e', '#ff9d5c']):              # Blumentoepfe auf der Fensterbank
        cyl(1.52 + _i * .2, 2.3, .80, .05, .09, mat('#e07a3f', .7), r2=.065, bevel=.006)
        for _j in range(5):
            _a = _j * 1.26; ball(1.52 + _i * .2 + .035 * math.cos(_a), 2.3 + .035 * math.sin(_a), .95 + .02 * (_j % 2), .03, mat(_q, .8), sub=2)
        ball(1.52 + _i * .2, 2.3, .915, .05, mat('#5aa83c', .9), (1, 1, .6), sub=2, lumpy=.2)
    for _z in (.845, 2.31):                                                  # Fensterrahmen neu davor (die alten Kreuzungen sind deckungsgleich und werden schwarz)
        box(2.0, 2.408, _z, 1.62, .1, .1, LEISTE, .012)
    for _x in (1.25, 2.75):
        box(_x, 2.41, .84, .1, .096, 1.56, LEISTE, .012)
    box(2.0, 2.392, .9, .062, .03, 1.42, LEISTE, .008); box(2.0, 2.391, 1.545, 1.46, .028, .062, LEISTE, .008)
    # ---------- Rueckwand und Sofa ----------
    for _x, _z, _w, _h, _c, _c2 in [(-2.85, 1.35, .42, .54, '#ffd98a', '#e8553c'), (-2.72, 2.02, .36, .3, '#c9b0f0', '#fff3d6'), (.62, 2.06, .34, .44, '#ffb0a0', '#fff3d6')]:
        picture(_x, 2.47, _z, _w, _h, _c, _c2, frame='#ffffff' if _x > 0 else '#8a5a33')
    cyl(-.42, 2.45, 2.25, .19, .05, mat('#e8553c', .5), rot=(90, 0, 0)); cyl(-.42, 2.42, 2.25, .155, .03, mat('#fff6e0', .5), rot=(90, 0, 0))
    box(-.42, 2.395, 2.25, .016, .01, .11, '#2b2a4a', .002); box(-.38, 2.395, 2.243, .08, .01, .016, '#2b2a4a', .002)
    _d = mat('#f6b54a', .95, noise=.15, noise_scale=20)                      # Decke ueber der Lehne
    box(-2.05, 2.14, 1.015, .55, .36, .03, _d, .012); box(-2.05, 1.975, .66, .55, .03, .37, _d, .012)
    for _i in range(6):
        cyl(-2.28 + _i * .092, 1.972, .6, .012, .07, mat('#fff1d6', .9))
    box(-1.5, 1.74, .61, .36, .14, .36, mat('#fff1d6', .95), .07, 4)
    # ---------- Regal links: oben drauf ----------
    cyl(-3.2, 1.15, 1.9, .09, .16, mat('#4f8fc0', .6), r2=.11, bevel=.01)
    for _i in range(10):
        _a = _i * .63; _o = ball(-3.2 + .1 * math.cos(_a), 1.15 + .1 * math.sin(_a), 2.12 + .05 * (_i % 3), .13, mat('#57a84a', .8, noise=.2), (.25, .5, 1), sub=2); _o.rotation_euler = (.5 * math.sin(_a), .5 * math.cos(_a), _a)
    ball(-3.18, .62, 2.12, .15, mat('#5aa9d9', .5)); ball(-3.12, .58, 2.16, .1, mat('#6fbb55', .7), lumpy=.3); cyl(-3.18, .62, 1.9, .09, .04, '#8a5a33')
    box(-3.18, .15, 1.9, .3, .4, .1, mat('#e8553c', .8), .01); box(-3.18, .16, 2.0, .26, .34, .08, mat('#ffbf3a', .8), .01)
    # ---------- Tisch ----------
    _tx, _ty, _tz = TISCH
    _hz = mat('#b5743c', .55, wood=True)
    box(_tx, _ty, _tz - .05, 1.34, .76, .05, _hz, .02); box(_tx, _ty, _tz - .13, 1.2, .62, .08, mat('#9c6236', .6, wood=True), .01)
    for _x in (-.58, .58):
        for _y in (-.29, .29):
            cyl(_tx + _x, _ty + _y, 0, .032, _tz - .05, _hz, r2=.045)
    box(_tx, _ty, _tz, .62, .8, .006, mat('#ffffff', .95), 0); box(_tx, _ty - .4, _tz - .1, .62, .006, .105, mat('#ffffff', .95), 0)
    for _i in range(5):
        box(_tx - .24 + _i * .12, _ty - .404, _tz - .08, .05, .004, .05, mat('#e8553c', .95), 0)
    for _x, _y, _q in [(-.5, .24, '#4f8fc0'), (.5, .22, '#ffbf3a')]:         # Tassen und Teller der Eltern
        cyl(_tx + _x, _ty + _y, _tz, .085, .012, mat('#ffffff', .4), r2=.1); cyl(_tx + _x, _ty + _y, _tz + .012, .035, .07, mat(_q, .5), r2=.042, bevel=.004)
        cyl(_tx + _x, _ty + _y, _tz + .075, .036, .004, '#6b4226')
    # ---------- Spielzeug vorn links ----------
    _kl = ['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#8a5fd0', '#ff8fae']
    for _i, (_x, _y, _z, _r0) in enumerate([(-2.35, -1.55, 0, 8), (-2.16, -1.5, 0, -14), (-2.27, -1.53, .15, 20), (-2.25, -1.52, .3, -8), (-1.95, -1.8, 0, 32), (-2.5, -1.95, 0, -20)]):
        box(_x, _y, _z, .15, .15, .15, mat(_kl[_i], .55, wood=False), .015, _r0)
        text('ABCDUO'[_i], _x, _y - .077, _z + .075, .1, '#ffffff', extrude=.002) if abs(_r0) < 9 else None
    for _i in range(5):                                                      # Ringpyramide
        cyl(-1.62, -1.35, .03 + _i * .055, .12 - _i * .016, .055, mat(_kl[_i], .45), bevel=.02)
    cyl(-1.62, -1.35, 0, .13, .03, '#fff1d6', bevel=.01); ball(-1.62, -1.35, .335, .04, '#fff1d6')
    _hx, _hy = -2.75, -1.1                                                   # Holzente auf Raedern
    box(_hx, _hy, .05, .3, .12, .03, mat('#c98a52', .6, wood=True), .01); ball(_hx, _hy, .17, .1, mat('#ffd23e', .6), (1.25, .7, .85)); ball(_hx + .1, _hy, .29, .065, mat('#ffd23e', .6)); cyl(_hx + .16, _hy, .28, .024, .06, mat('#ff7a2f', .6), r2=.012, rot=(0, 90, 0))
    for _a in (-.1, .1):
        for _b2 in (-.075, .075):
            cyl(_hx + _a, _hy + _b2, .045, .045, .03, mat('#e8553c', .5), rot=(90, 0, 0))
    ball(-.95, -1.75, .1, .1, mat('#ff8fae', .5)); ball(.2, -2.0, .07, .07, mat('#4db4ff', .5))
    # ---------- rechte Wand: Anrichte ----------
    _k = mat('#c98a52', .55, wood=True)
    box(3.22, -1.5, .12, .46, 1.7, .66, _k, .02); box(3.2, -1.5, .78, .52, 1.78, .045, mat('#9c6236', .5, wood=True), .012)
    for _i in range(3):
        box(2.985, -2.05 + _i * .55, .17, .03, .5, .56, mat('#dca06a', .55, wood=True), .012); ball(2.96, -2.05 + _i * .55 + .17, .47, .022, '#ffd23e', sub=3)
    for _y in (-2.2, -.8):
        cyl(3.05, _y, 0, .025, .13, '#5a3a22'); cyl(3.38, _y, 0, .025, .13, '#5a3a22')
    box(3.2, -1.95, .825, .26, .5, .3, mat('#e8553c', .5), .04); cyl(3.06, -2.05, .975, .08, .02, mat('#fff1d6', .8), rot=(0, 90, 0)); cyl(3.06, -1.83, 1.02, .03, .03, '#ffd23e', rot=(0, 90, 0)); cyl(3.06, -1.83, .92, .03, .03, '#ffd23e', rot=(0, 90, 0))
    cyl(3.2, -.95, .825, .08, .2, mat('#4f8fc0', .4), r2=.05, bevel=.01)
    for _i in range(7):
        _a = _i * .9; ball(3.2 + .1 * math.cos(_a), -.95 + .1 * math.sin(_a), 1.2 + .05 * (_i % 3), .055, mat(('#ff7a8a', '#ffd23e', '#ffffff')[_i % 3], .8), sub=2, lumpy=.15); tube([(3.2, -.95, 1.0), (3.2 + .1 * math.cos(_a), -.95 + .1 * math.sin(_a), 1.18)], .008, '#5aa83c')
    for _y, _z, _w, _h, _q in [(-1.5, 1.4, .62, .5, '#8fd0ff'), (-.75, 1.5, .4, .5, '#ffd98a'), (-2.3, 1.55, .4, .42, '#ffb38a'), (.55, 1.45, .7, .55, '#a9e0b0')]:
        box(3.47, _y, _z, .045, _w, _h, mat('#8a5a33', wood=True), .012); box(3.445, _y, _z + .045, .012, _w - .09, _h - .09, _q, 0); ball(3.44, _y - _w * .15, _z + _h * .62, .05, '#fff3d6', (.12, 1, 1), sub=2)
    # ---------- vierte Wand ----------
    gegenwand(-4.4, 7.0, 2.9, OBEN, sockel=UNTEN, sockelh=1.04, leiste=mat('#ffffff', .8), tuer=(1.75, mat('#d98a4a', .55, wood=True)), bilder=[(-.35, 1.5, .8, .6, '#8fd0ff'), (.55, 1.62, .4, .5, '#ffb38a')])
    for _i in range(24):
        _x = -3.36 + _i * .29
        if 1.15 < _x < 2.35 or -.8 < _x < .8:
            _still0(box(_x, -4.392, 2.2, .085, .006, .7, STREIF, 0)) if not 1.15 < _x < 2.35 else None
        else:
            _still0(box(_x, -4.392, 1.07, .085, .006, 1.83, STREIF, 0))
    _still0(prism([(-.34, 0), (.34, 0), (.1, .2), (-.1, .1)], .008, mat('#ffe28a'), (-.35, -4.335, 1.56), (0, 0, 180))); _still0(prism([(-.15, 0), (.15, 0), (0, .24)], .008, mat('#e8553c'), (.55, -4.335, 1.68), (0, 0, 180)))
    # Messlatte neben der Tuer (nur ein Strich: 1 Jahr), Haken mit Jacken, Kommode, Pflanze, Schuhe
    box(.98, -4.355, .3, .2, .02, 1.5, mat('#ffe08a', .8), .008)
    for _i in range(14):
        box(.98 + (.05 if _i % 2 else .03), -4.342, .38 + _i * .1, .1 if _i % 2 else .14, .006, .012, '#2b2a4a', 0)
    box(.98, -4.34, .77, .2, .006, .025, '#e8453c', 0)
    box(-2.45, -4.16, .1, 1.3, .42, .72, _k, .02); box(-2.45, -4.15, .82, 1.38, .48, .045, mat('#9c6236', .5, wood=True), .012)
    for _i in range(3):
        box(-2.88 + _i * .43, -3.94, .16, .39, .03, .58, mat('#dca06a', .55, wood=True), .012); ball(-2.88 + _i * .43, -3.92, .62, .022, '#ffd23e', sub=3)
    cyl(-2.85, -4.15, .865, .12, .03, '#8a5a33'); cyl(-2.85, -4.15, .89, .018, .25, '#8a5a33'); cyl(-2.85, -4.15, 1.12, .17, .22, mat('#ffd98a', .9, emit=.6), r2=.1)
    for _i, (_h, _q) in enumerate(((.26, '#4f8fc0'), (.3, '#d9573f'), (.24, '#f3c24a'), (.28, '#4f8a5a'))):
        box(-2.4 + _i * .065, -4.18, .865, .055, .2, _h, mat(_q, .8), .006)
    cyl(-1.98, -4.15, .865, .07, .13, mat('#e2557a', .5), r2=.09, bevel=.01); ball(-1.98, -4.15, 1.07, .14, mat('#57a84a', .8), lumpy=.3)
    box(-1.3, -4.34, 1.62, .8, .05, .12, mat('#9c6236', .55, wood=True), .012)
    for _x, _q in ((-1.55, '#e2557a'), (-1.28, '#3f7fd1'), (-1.05, '#ffbf3a')):
        ball(_x, -4.28, 1.66, .026, '#ffd23e', sub=2); _o = cyl(_x, -4.26, .95 if _x < -1.1 else 1.25, .16 if _x < -1.1 else .1, .66 if _x < -1.1 else .38, mat(_q, .95, noise=.1), r2=.07, seg=24); _o.scale = (1, .5, 1)
    group_x, group_y = 2.95, -4.0
    plant(group_x, group_y, 1.25, '#4f8fc0')
    box(1.75, -3.85, 0, 1.0, .5, .02, mat('#4da89f', 1, noise=.2, noise_scale=30), .008)
    # zweites Fensterlicht: heller Fleck auf dem Boden vor Opa
    _d2 = bpy.data.lights.new('fensterlicht', 'AREA'); _d2.energy, _d2.size, _d2.color = 26, 1.3, rgb('#e8f4ff')[:3]
    _o = bpy.data.objects.new('fensterlicht', _d2); _o.location = (2.0, 2.3, 1.7); _o.rotation_euler = (math.radians(-62), 0, 0); bpy.context.scene.collection.objects.link(_o)
    area(-1.2, -3.2, 2.75, 2.5, 26, '#fff4e0')

    # ---------- Kapitel "wohnzimmer" ----------
    def L(id, *P, **k):
        fahrt('wohnzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': {'woh1': 1, 'woh2': 1, 'woh5': 1, 'woh7': 1, 'woh8': 2, 'woh10': 2, 'woh12': 1}.get(id, 0) if '--final' in sys.argv else 0, **k})
    L('woh1', ((-2.95, -2.35, .34), (-.55, .1, .42), 28), ((-2.0, -2.2, .4), (-.5, .15, .42), 28), ((-1.25, -1.35, .5), (-.5, .2, .46), 28))        # am Spielzeug vorbei zum Kind
    L('woh2', ((2.75, -3.6, 1.75), (-.35, .75, .75), 25), ((2.2, -3.75, 1.7), (-.35, .75, .75), 25))                                             # Totale von rechts vorn
    L('woh3', ((-.5, -2.1, 1.38), (-1.95, .25, 1.3), 30), ((-.8, -2.05, 1.36), (-1.95, .25, 1.3), 30))                                            # Mama, Platz fuer die Kanne auf ihrem Kopf
    L('woh4', ((-1.05, -1.0, 1.3), (.3, .75, 1.32), 30), ((-.85, -1.15, 1.28), (.3, .75, 1.32), 30))                                               # Papa
    L('woh5', ((-.2, .55, 1.1), (2.0, 1.55, 1.0), 29), ((.35, .0, 1.08), (2.0, 1.6, 1.0), 29))                                                    # Opa am Fenster, an der Lampe vorbei
    L('woh6', ((-.1, -.75, .5), (-1.05, 1.1, .5), 29), ((-.35, -.3, .5), (-1.05, 1.1, .5), 29))                                                    # Kind am Sofa
    L('woh7', ((-1.18, 2.02, 1.1), (-.35, -1.0, 1.14), 22), ((-1.05, 1.94, 1.06), (-.35, -1.0, 1.12), 22))                                       # vom Sofa zurueck: alle gucken
    L('woh8', ((-2.7, -2.1, 1.35), (.0, .7, .95), 26), ((-1.5, -2.35, 1.4), (.1, .7, 1.0), 26), ((-.2, -2.2, 1.35), (.3, .7, .95), 26))             # lange Fahrt durch die stehende Welt
    L('woh9', ((.05, -2.05, .98), (1.3, -.1, .84), 28), ((.42, -2.1, .94), (1.3, -.1, .84), 28))                                                # Tisch
    L('woh10', ((-1.7, -2.0, .42), (-1.2, .6, .5), 27), ((-.2, -2.1, .42), (.1, .4, .5), 27), ((1.0, -2.1, .45), (1.0, .2, .5), 27))                # tief, seitlich mit dem Kind mit
    L('woh11', ((1.05, -1.6, .5), (.2, .6, 1.13), 26), ((.95, -1.45, .5), (.2, .6, 1.13), 26))                                                  # Papa von unten
    L('woh12', ((-.9, -2.6, 1.45), (1.5, 1.1, .85), 28), ((.3, -1.55, 1.2), (1.9, 1.5, .95), 28), ((.72, -.5, 1.14), (2.0, 1.65, 1.02), 28))          # durchs Durcheinander auf Opa zu
    L('woh13', ((1.22, .12, .99), (2.04, 1.6, .9), 40))                                                                                       # Opas Tasse nah
    L('woh14', ((3.22, 1.62, 1.42), (.44, .43, .62), 25), ((3.12, 1.56, 1.4), (.44, .43, .62), 25))                                               # an Opas Kopf vorbei aufs Kind
    L('woh15', ((.72, 1.12, .62), (.52, -.4, .48), 30), ((.6, .98, .6), (.52, -.4, .48), 30))                                                      # Kind neben dem Tisch, von hinten im Raum gesehen
# ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
if ANSICHT == 'a' and any(_w.startswith('e2') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN2 = '--final' in sys.argv; bpy.context.view_layer.update()

    def Z(id, *S, **k):
        fahrt('wohnzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN2 else 0, 'samples': 6 if _FIN2 else 3, **k})
    Z('e2w1', ((.35, -1.35, 1.2), (-1.35, 1.6, .68), 29), ((-.05, -1.45, 1.15), (-1.35, 1.6, .68), 29))   # Sofa
    Z('e2w2', ((-.45, -.75, 1.12), (-1.35, 1.6, .86), 33))
# ---- Kurzgeschichte Nummer 48 (k08, hochkant)
if ANSICHT == 'a':
    for _i, (_a, _za, _b, _zb, _li) in {'tot': ((.25, -4.25, 2.5), (0, .5, .95), (.15, -3.9, 2.4), (0, .5, .98), 19),
            'pohl': ((.35, -3.3, 1.3), (0, -.9, .98), (.25, -2.95, 1.28), (0, -.9, 1.0), 31),
            'fenster': ((.5, -2.0, 1.5), (1.9, 1.7, 1.2), (.75, -1.7, 1.5), (1.95, 1.7, 1.2), 27),
            'klopf': ((-1.0, -1.7, 1.5), (.2, 2.4, 1.3), (-.75, -1.2, 1.48), (.2, 2.4, 1.32), 27),
            'haustuer': ((.55, -1.2, 1.5), (1.65, -4.4, 1.25), (.75, -1.7, 1.48), (1.7, -4.4, 1.28), 27)}.items():
        fahrt('wohnzimmer', 'k8_' + _i, [{'pos': _a, 'ziel': _za, 'linse': _li}, {'pos': _b, 'ziel': _zb, 'linse': _li}], flicken=1 if '--final' not in sys.argv else 4)
