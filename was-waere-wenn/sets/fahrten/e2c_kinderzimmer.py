"""Zimmer des Helden am Abend (Folge 2, Kapitel 14 "kopfhoerer"), Fahrten e2c_kh*.
Nur wenn eine kh-Fahrt verlangt ist: Der Schreibtisch steht an der vierten Wand (y = -2.4), der Held sitzt davor mit dem Gesicht zur Wand und dem Ruecken zur Tuer.
Sitz (-.35, -1.28), Sitzhoehe .45; Tuer x 0...92, y 2.4, Hoehe 2.08. kh5z und kh6: Tuer geschlossen."""
if ANSICHT == 'b' and any(_w.startswith('e2c_kh') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN = '--final' in sys.argv

    def KH(id, *S, **k):
        fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 6 if _FIN else 0, **k})

    def _neu(f):
        _a = set(bpy.data.objects)
        f()
        return [o for o in bpy.data.objects if o not in _a]

    bpy.context.view_layer.update()
    # ---------- alter Schreibtisch und Stuhl weg (stehen hinten am Fenster) ----------
    for _o in list(bpy.data.objects):
        _p = _o.matrix_world.translation
        if _o.type in ('MESH', 'CURVE') and 1.3 < _p.x < 2.96 and 1.2 < _p.y < 2.27 and -.01 < _p.z < 1.3:
            bpy.data.objects.remove(_o)
    # Leseecke unter dem Fenster statt des Schreibtischs
    def _ecke():
        ball(2.1, 1.75, .27, .46, mat('#ff7a5a', .95, noise=.08), scale=(1.05, .95, .62), lumpy=.12); ball(2.14, 1.98, .55, .33, mat('#ff8f6e', .95, noise=.08), scale=(1.15, .6, .85), lumpy=.1)
        o = box(1.98, 1.68, .5, .36, .3, .12, mat('#ffd23e', .95), .05, 20); o.rotation_euler = (math.radians(12), 0, math.radians(20))
        for i, c in enumerate(('#59b8e6', '#fff0c9', '#5db04a', '#e8553c')):
            box(1.42, 1.98, i * .045, .28, .22, .043, mat(c, .8), .006, i * 9 - 12)
        cyl(2.72, 2.1, 0, .16, .3, mat('#ffd23e', .6), r2=.19, bevel=.01)
        for i, c in enumerate(('#e8553c', '#8fd0f5', '#fff0c9')):
            cyl(2.67 + i * .05, 2.1, .1, .025, .55, mat(c, .8), rot=(i * 4 - 4, i * 7 - 7, 0), seg=16)
    _neu(_ecke)

    # ---------- Schreibtisch an der vierten Wand ----------
    TX_, TY_ = -.35, -2.02                                      # Mitte der Tischplatte, 1.5 x .62, Oberkante .75
    def _tisch():
        wd, w2 = mat('#e0a358', .5, wood=True), mat('#c98746', wood=True)
        box(TX_, TY_, .7, 1.5, .62, .05, wd, .02)
        box(TX_ - .5, TY_, 0, .44, .56, .7, w2, .015)
        for i, c in enumerate(('#59b8e6', '#ffd23e', '#ff7a5a')):
            box(TX_ - .5, TY_ + .285, .05 + i * .215, .38, .03, .19, mat(c), .015); ball(TX_ - .5, TY_ + .31, .145 + i * .215, .02, '#ffffff', sub=2)
        box(TX_ + .7, TY_, 0, .05, .56, .7, w2, .012)
        # links (aus Sicht der Kamera vorn): Lampe, Stifte; Mitte frei; rechts: kleine Musikanlage mit Knopf und Lichtern
        r = mat('#ff5f4a', .4)
        cyl(TX_ - .66, TY_ - .02, .75, .085, .025, r, bevel=.008); tube([(TX_ - .66, TY_ - .02, .77), (TX_ - .74, TY_ - .04, 1.0), (TX_ - .61, TY_ + .06, 1.17)], .012, r)
        cyl(TX_ - .58, TY_ + .1, 1.09, .1, .12, r, r2=.035, rot=(-14, 24, 0)); ball(TX_ - .595, TY_ + .115, 1.09, .045, mat('#fff1b8', emit=2.5), sub=3)
        cyl(TX_ - .34, TY_ - .14, .75, .042, .1, mat('#8a5fd0'), bevel=.006)
        for i, c in enumerate(('#ffd23e', '#e8553c', '#5db04a')):
            cyl(TX_ - .35 + i * .014, TY_ - .14, .78, .006, .14, mat(c), rot=(0, i * 9 - 9, 0), seg=8)
        box(TX_ - .02, TY_ - .02, .75, .3, .22, .012, '#fff6e0', .003, 6); box(TX_ + .03, TY_ - .01, .762, .2, .14, .012, '#3f7fd1', .003, -8)
        g = mat('#3b4a7a', .45)
        box(TX_ + .5, TY_ - .06, .75, .34, .22, .14, g, .025); box(TX_ + .5, TY_ + .052, .775, .3, .008, .09, mat('#55659a', .5), .006)
        o = cyl(TX_ + .59, TY_ + .065, .79, .032, .03, mat('#fff0d2', .4), rot=(90, 0, 0), bevel=.004); o.location.z = .82
        for i, c in enumerate(('#7cf08a', '#7cf08a', '#ffe25a', '#ff8a4a')):
            box(TX_ + .4 + i * .032, TY_ + .058, .79 + 0, .02, .006, .02 + .014 * i, mat(c, .4, emit=1.6), 0)
    TISCH = _neu(_tisch)

    # ---------- Hocker mit niedriger Lehne: Hinterkopf und Kopfhoerer bleiben von der Tuer aus frei ----------
    def _stuhl():
        x, y = -.35, -1.28
        for a in range(5):
            t = a * 1.2566 + .3
            tube([(x, y, .1), (x + math.cos(t) * .23, y + math.sin(t) * .23, .06)], .016, mat('#4a5070', .4)); ball(x + math.cos(t) * .23, y + math.sin(t) * .23, .035, .034, '#2b2f55', sub=2)
        cyl(x, y, .08, .025, .32, mat('#4a5070', .4))
        box(x, y, .385, .44, .42, .065, mat('#5db04a', .9), .032)
        box(x, y + .23, .5, .36, .055, .2, mat('#5db04a', .9), .027); box(x, y + .215, .4, .05, .03, .2, mat('#4a5070', .4), .008)
    _neu(_stuhl)

    # ---------- vierte Wand: Poster, Pinnwand, Regal ----------
    WAND = gegenwand(-2.4, 6.0, H, mat('#6fa6d8', noise=.05), sockel=mat('#3b7cc0'), sockelh=1.0, leiste='#fff6e6', tuer=None, bilder=[(1.0, 1.4, .5, .62, '#ff8a4a'), (1.62, 1.52, .42, .42, '#7cc65c')])
    def _vorn():
        Y = -2.4
        box(-.35, Y + .02, 1.28, .95, .03, .62, mat('#d9a25a', .9, noise=.12, noise_scale=40), .01)                    # Pinnwand
        for x, z, w, h, c, r in ((-.66, 1.5, .24, .3, '#ffd23e', 4), (-.36, 1.34, .26, .2, '#fff0c9', -5), (-.33, 1.6, .2, .24, '#8fd0f5', 3), (-.06, 1.4, .24, .34, '#ff8fa8', -3)):
            o = box(x, Y + .04, z, w, .008, h, mat(c, .9), .002); o.rotation_euler = (0, math.radians(r), 0); ball(x, Y + .05, z + h - .03, .014, mat('#e8553c', .4), sub=2)
        for x, z in ((-.66, 1.65), (-.06, 1.57)):
            disc(x, Y + .047, z, .06, mat('#ff7a3c', .9), .004); disc(x, Y + .05, z, .03, mat('#fff6e0', .9), .004)
        dots(-2.85, -.95, 1.2, H - .15, .3, Y + .004, '#d6effa', .026, True); dots(.3, 2.85, 1.2, H - .15, .3, Y + .004, '#d6effa', .026, True); dots(-.85, .25, 2.05, H - .15, .3, Y + .004, '#d6effa', .026, True)
        disc(1.0, Y + .068, 1.71, .15, mat('#ffe28a', .9), .004); disc(1.62, Y + .068, 1.73, .1, mat('#fff0c9', .9), .004)
        box(-1.75, Y + .13, 1.35, 1.0, .22, .04, mat('#d99a52', wood=True), .012); books(-2.2, Y + .13, 1.39, 8); football(-1.55, Y + .13, .1)
        bpy.data.objects[-1]
        rocket(-1.36, Y + .13, 1.4, .8, '#59b8e6', '#ffd23e')
        box(1.35, Y + .22, 0, 1.1, .4, .62, mat('#59b8e6', .6), .02); box(1.35, Y + .22, .62, 1.16, .44, .05, mat('#ffd23e', .6), .015)
        for i, c in enumerate(('#ff7a5a', '#ffd23e')):
            box(1.08 + i * .54, Y + .43, .08, .5, .03, .48, mat(c, .7), .015); ball(1.08 + i * .54, Y + .455, .32, .022, '#ffffff', sub=2)
        for i, c in enumerate(('#e8553c', '#5db04a', '#8a5fd0')):
            box(.95 + i * .19, Y + .2, .67, .15, .15, .15, mat(c), .015, i * 9)
        cyl(1.68, Y + .22, .67, .06, .11, '#e07a3f', r2=.08, bevel=.006); ball(1.68, Y + .22, .86, .13, mat('#4fa04a', .8, noise=.3), lumpy=.3, sub=3)
    _alt = set(bpy.data.objects)
    _vorn()
    for _o in bpy.data.objects:                                 # football() baut am Boden: aufs Bord heben
        if _o not in _alt and -1.68 < _o.location.x < -1.42 and _o.location.z < .3:
            _o.location.z += 1.39
    _vw = [o for o in bpy.data.objects if o not in _alt]
    for _o in _vw:
        _o.visible_shadow = _o.visible_diffuse = _o.visible_glossy = False
    WAND = WAND + _vw

    def _wand(an):
        for o in WAND:
            o.visible_camera = an

    # ---------- Licht: heller als das alte Abendbild, warm aus dem Flur, Schreibtischlampe vorn ----------
    bpy.context.scene.view_settings.exposure = .42
    bl._world('#8fa6f0', '#8fa6f0', .55)
    point(TX_ - .5, TY_ + .2, 1.05, 9, '#ffcf8a', .08)
    for _o in bpy.context.scene.objects:                        # Flurlampe zahmer, sonst brennt der Flur aus
        if _o.type == 'LIGHT' and _o.data.type == 'AREA' and _o.location.y > 3:
            _o.data.energy = 24
    # Tuerlaibung, Schwelle und Flurseite der Wand
    def _laibung():
        t = mat('#fff1da', .6)
        for x in (DX0 + .006, DX1 - .006):
            box(x, B + .075, 0, .014, .13, DH, t, 0)
        box((DX0 + DX1) / 2, B + .075, DH - .014, DX1 - DX0, .13, .016, t, 0); box((DX0 + DX1) / 2, B + .06, -.03, DX1 - DX0 + .02, .26, .036, mat('#a8683a', .6, wood=True), .004)
        for x0, x1 in ((-2.0, DX0 - .09), (DX1 + .09, 3.0)):
            box((x0 + x1) / 2, B + .13, 0, x1 - x0, .02, H - .15, mat('#b07a48', .9), 0); box((x0 + x1) / 2, B + .15, 0, x1 - x0, .03, .95, mat('#9a5434', .9), 0); box((x0 + x1) / 2, B + .16, .95, x1 - x0, .05, .05, '#c9ab84', .01)
        box((DX0 + DX1) / 2, B + .134, DH + .09, 1.13, .02, H - DH - .24, mat('#b07a48', .9), 0)
        for x in (DX0 - .045, DX1 + .045):
            box(x, B + .14, 0, .1, .05, DH + .05, '#c9ab84', .012)
        box((DX0 + DX1) / 2, B + .14, DH, DX1 - DX0 + .19, .05, .1, '#c9ab84', .012)
    LAIB = _neu(_laibung)
    SPALT = box((DX0 + DX1) / 2, B - .03, .008, DX1 - DX0 - .04, .03, .008, mat('#ffb65e', 1, emit=2.5), 0)      # Licht unter der geschlossenen Tuer
    FLURWAND = [_o for _o in bpy.data.objects if _o.type in ('MESH', 'CURVE') and _o.matrix_world.translation.y > 3.7]
    area(-.6, -2.3, 1.7, 1.2, 9, '#ffd9a8', rot=(70, 0, 0))    # weicher Lampenschein ins Gesicht des Helden

    # ---------- Tuerblatt (Angel rechts bei x = .915, y = 2.37, geht ins Zimmer auf) ----------
    _T0 = Matrix.Translation((DX1 - .005, B - .03, 0)) @ Matrix.Rotation(math.radians(74), 4, 'Z')
    _p0 = _T0.inverted()
    BLATT = []
    for _o in bpy.data.objects:
        _q = _p0 @ _o.matrix_world.translation
        if _o.type == 'MESH' and -.95 < _q.x < -.05 and abs(_q.y) < .08 and 0 < _q.z < 2.05 and _o.matrix_world.translation.y < 2.36:
            BLATT.append((_o, _p0 @ _o.matrix_world))
    print('  Tuerblatt: %d Teile' % len(BLATT))

    def _tuer(grad):
        """0 = zu, 74 = offen wie im Set, None = weg"""
        T = Matrix.Translation((DX1 - .005, B - .03, 0)) @ Matrix.Rotation(math.radians(grad or 0), 4, 'Z')
        for o, m in BLATT:
            o.matrix_world = T @ m
            o.hide_render = grad is None
        SPALT.hide_render = grad != 0
        bpy.context.view_layer.update()

    ANKER.update(sitz=(-.35, -1.28, 0), irmi=(.42, 2.3, 0), irmischulter=(.2, 2.4, 0), schwelle=(.46, 2.4, 0), pult=(TX_, TY_, .75))
    _tuer(84)
    _wand(False)
    KH('e2c_kh1', ((.56, -3.6, 1.38), (-.1, .6, 1.07), 31), ((.46, -3.25, 1.35), (-.12, .6, 1.08), 31))          # tiefer Raum: Held vorn links, Irmi hinten rechts in der Tuer
    KH('e2c_kh3', ((-.12, .35, 1.4), (.44, 2.4, 1.16), 33), ((-.02, .6, 1.38), (.44, 2.4, 1.2), 33))              # Irmi nah in der Tuer
    _wand(True)
    KH('e2c_kh4', ((1.95, -1.9, 1.26), (-.45, -1.2, 1.1), 32), ((1.68, -1.9, 1.25), (-.45, -1.2, 1.12), 32))      # Held nah, seitlich
    for _o in FLURWAND:                                         # die Kamera steht hinter der Flurwand
        _o.visible_camera = False
    _spot = [_o for _o in bpy.context.scene.objects if _o.type == 'LIGHT' and _o.data.type == 'SPOT' and _o.location.y > 3]
    _emp = bpy.data.collections.new('ohne_flurwand')              # der Lichtkeil steht neben der Kamera: er soll die Flurseite der Wand nicht ausbrennen
    for _o in bpy.context.scene.objects:
        if _o.type != 'LIGHT' and _o not in LAIB:
            _emp.objects.link(_o)
    for _o in _spot:
        _o.light_linking.receiver_collection = _emp
    KH('e2c_kh2', ((1.06, 4.3, 1.95), (-.04, -.6, 1.12), 31), ((.98, 4.0, 1.9), (-.06, -.6, 1.1), 31))            # ueber Irmis Schulter auf den Hinterkopf
    for _o in _spot:
        _o.light_linking.receiver_collection = None
    for _o in FLURWAND:
        _o.visible_camera = True
    _wand(False)
    _tuer(None)
    KH('e2c_kh5', ((-.3, -.75, 1.28), (.36, 2.4, 1.02), 28), ((-.18, -.3, 1.24), (.4, 2.4, 1.02), 28))             # langsam auf die Tuer zu, Oeffnung leer (Blatt als 2D davor)
    _tuer(0)
    KH('e2c_kh5z', ((-.3, -.75, 1.28), (.36, 2.4, 1.02), 28), ((-.18, -.3, 1.24), (.4, 2.4, 1.02), 28))            # gleicher Weg, Tuer zu
    KH('e2c_kh6', ((.62, -3.5, 1.3), (-.38, .6, 1.16), 34), ((.52, -3.12, 1.27), (-.4, .6, 1.17), 34))              # Held von vorn fuer den Schluss, hinter ihm die geschlossene Tuer
