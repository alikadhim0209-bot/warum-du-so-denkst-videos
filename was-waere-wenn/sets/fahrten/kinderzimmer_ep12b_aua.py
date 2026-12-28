"""Folge 12, Kapitel 07 aua: b07_tuer: Puppenhaus-Schnitt, Trennwand mit Tueroeffnung quer zur Rueckwand (x -.2, vorderer Pfosten y 0), links Zimmer, rechts Flur, gleicher Ausschnitt wie die Laterne. Danach Bettkante, Tuer offen, warme Abendsonne: DU (-1.68, 1.4), Papa (-.98, 1.4)."""
if ANSICHT == 'a' and any(_w.startswith('b07') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _F07 = '--final' in sys.argv

    def _in07(o, x0, x1, y0, y1, z0, z1):
        if o.type not in ('MESH', 'CURVE', 'FONT'):
            return False
        P = [o.matrix_world @ bl.Vector(c) for c in o.bound_box]
        return all(x0 <= p.x <= x1 and y0 <= p.y <= y1 and z0 <= p.z <= z1 for p in P)
    def V07(id, *S, **k):
        fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _F07 else 0, 'samples': 6 if _F07 else 3, **k})
    bpy.context.view_layer.update()
    if any(_w.startswith('b07_t') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
        _weg07 = [o for o in bpy.data.objects if _in07(o, .02, 2.985, -1.7, 2.45, -.06, 2.9) and max((o.matrix_world @ bl.Vector(c)).z for c in o.bound_box) > .03 or _in07(o, -1.75, 1.6, -.95, .95, -.05, .06)]      # Schreibtisch, Truhe, Ball, Teppich
        for _o in _weg07:
            _o.hide_render = True
        _alt07 = set(bpy.data.objects); _X, _tr = -.2, '#fff6e6'
        _gelb, _rost = mat('#f2b866', noise=.05), mat('#c9713e')
        for _y0, _y1, _z0 in ((1.08, B, 0), (-.06, 1.08, 2.1)):                                             # Trennwand: links blau, rechts Flur
            _ym, _d = (_y0 + _y1) / 2, _y1 - _y0
            box(_X - .03, _ym, _z0, .06, _d, H - _z0, mat('#7fbfe2', noise=.05), 0); box(_X + .03, _ym, _z0, .06, _d, H - _z0, _gelb, 0)
            if not _z0:
                box(_X + .07, _ym, 0, .025, _d, .95, _rost, 0); box(_X + .08, _ym, .95, .05, _d, .05, _tr, .01); box(_X - .07, _ym, 0, .025, _d, 1.0, mat('#3b7cc0'), 0); box(_X - .08, _ym, 1.0, .05, _d, .06, _tr, .01)
        for _y in (0, 1.05):
            box(_X, _y, 0, .17, .1, 2.13, _tr, .012)                                                          # Pfosten
        box(_X, .525, 2.06, .172, 1.16, .1, _tr, .012); box(_X, .525, -.004, .15, 1.0, .012, mat('#a8653a', wood=True), 0)
        for _i, _z in enumerate((.78, .9, 1.01, 1.09, 1.16, 1.24)):
            box(_X + .03, -.0515, _z, .06 if _i % 2 else .045, .004, .011, ['#e23b30', '#3f7fd1'][_i % 2], 0)
        def _blatt07():
            box(-.46, 0, .012, .9, .045, 2.03, mat('#fbeccb', .6), .01)
            for _z, _h in ((.18, .72), (1.05, .82)):
                box(-.46, -.024, _z, .62, .012, _h, mat('#ecd3a0', .6), .005)
            ball(-.83, -.06, 1.0, .035, mat('#e0a83a', .25, .7), sub=3)
        place(_blatt07, _X - .08, 1.0, 0, -8)
        _yb = 1.95                                                                                            # Flur rechts
        box(1.5, _yb + .05, 0, 3.3, .1, H, _gelb, 0); box(1.5, _yb - .02, 0, 3.3, .03, .95, _rost, 0); box(1.5, _yb - .03, .95, 3.3, .05, .05, _tr, .01); box(1.5, _yb - .03, 0, 3.3, .05, .12, _tr, .01)
        box(1.45, .45, .0, 2.9, 1.0, .015, mat('#c23f4a', 1, noise=.15, noise_scale=20), .005)
        picture(.55, _yb, 1.4, .5, .6, '#8fd0ff', '#ffe28a')
        box(1.75, _yb - .02, 1.62, 1.0, .04, .12, mat('#c98746', wood=True), .012)                            # Garderobe
        for _i, _c in enumerate(('#e2453a', '#3f7fd1', '#5db04a')):
            tube([(1.42 + _i * .33, _yb - .05, 1.68), (1.42 + _i * .33, _yb - .12, 1.66), (1.42 + _i * .33, _yb - .13, 1.7)], .012, '#ffd23e')
            box(1.42 + _i * .33, _yb - .11, 1.02 + .1 * (_i % 2), .26, .09, .62 - .1 * (_i % 2), mat(_c, .95, noise=.1), .045)
        for _i, _c in enumerate(('#4a2f22', '#ff8a3a')):
            for _s in (-1, 1):
                ball(1.5 + _i * .4 + _s * .07, _yb - .2, .05, .06, _c, scale=(.8, 1.7, .8), sub=3)
        V07('b07_tuer', ((1.12, -3.25, 1.34), (-.42, .1, 1.2), 28), ((.86, -3.05, 1.34), (-.36, .1, 1.21), 28))
        for _o in set(bpy.data.objects) - _alt07:
            bpy.data.objects.remove(_o)
        for _o in _weg07:
            _o.hide_render = False
    # Tuerblatt um die Angel (DX1, B) in den Raum drehen
    bpy.context.view_layer.update()
    _T07 = Matrix.Translation((DX1 - .005, B - .05, 0)) @ Matrix.Rotation(math.radians(96), 4, 'Z') @ Matrix.Translation((-(DX1 - .005), -(B - .02), 0))
    for _o in [o for o in bpy.data.objects if _in07(o, -.01, DX1 + .02, B - .12, B + .12, .005, DH)]:
        _o.matrix_basis = _T07 @ _o.matrix_basis
    # Rahmen auch zum Flur hin, Schwelle
    for _x in (DX0 - .045, DX1 + .045):
        box(_x, B + .135, 0, .1, .05, DH + .05, '#fff6e6', .012)
    box((DX0 + DX1) / 2, B + .06, -.003, DX1 - DX0, .16, .008, mat('#a8653a', wood=True), 0)
    # warmes Licht am spaeten Nachmittag
    _s07 = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN'][0]
    _s07.data.energy, _s07.data.color, _s07.rotation_euler = 2.9, rgb('#ffb468')[:3], tuple(math.radians(v) for v in (58, 0, -44))
    bl._world('#ffe6cc', '#ffe6cc', .6)
    for _k, _m in list(bl._mats.items()):
        if _k[0] == '#8fd2ff':
            for _n in _m.node_tree.nodes:
                if _n.type == 'VALTORGB':
                    for _i, _e in enumerate(_n.color_ramp.elements):
                        _e.color = rgb(('#ffb765', '#ffe0a0')[_i % 2])
    area(.46, B + .8, 2.6, .9, 30, '#ffdca0')

    for _o in [o for o in bpy.data.objects if _in07(o, -1.13, -.88, 1.24, 1.42, .06, .4)]:                   # Ringelsocke sieht zwischen Papas Beinen wie ein drittes Bein aus
        _o.hide_render = True
    V07('b07_bett', ((.55, -1.75, 1.42), (-1.15, 1.5, 1.36), 26), ((.05, -1.55, 1.38), (-1.25, 1.5, 1.37), 26))        # beide auf der Bettkante
    V07('b07_papa', ((-1.55, -.75, 1.24), (-.73, 1.45, 1.26), 47), ((-1.48, -.62, 1.23), (-.74, 1.45, 1.26), 47))         # Papa nah, DU daneben
    V07('b07_fuss', ((-1.2, -.35, .42), (-1.5, 1.1, .26), 33), ((-1.4, -.35, .42), (-1.64, 1.1, .26), 33))          # Schuhe unter der Bettkante
    V07('b07_nix', ((-1.8, -1.75, 1.5), (-1.62, 1.5, 1.7), 27), ((-1.78, -1.55, 1.5), (-1.66, 1.5, 1.72), 27))        # DU mit dem vollen Bild
    V07('b07_ende', ((-2.5, -1.3, 1.32), (-1.44, 1.5, 1.67), 27), ((-2.4, -1.05, 1.3), (-1.5, 1.5, 1.68), 27.5))         # Hand auf der Schulter
