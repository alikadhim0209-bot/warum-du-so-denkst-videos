"""Teil C, Kapitel "hecke": Kamerafahrten im Garten (Ansicht tag). Achse Quast (hinten) - DU (vorn); die Kamera bleibt immer links davon (x kleiner)."""
if ANSICHT == 'tag' and any(_w.startswith('e2c_he') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    # ---------- Gegenseite fuer Blicke nach -y: vor Ort Front nach -y gebaut, dann um 180 Grad gedreht (y = -6.4) ----------
    with neu() as _g:
        hecke(-15, 13, 0, 1.3, .5, 1500, '#458f3a')
        for _x, _y, _h, _s, _c in ((-9.5, 3.2, 5.2, 1.5, '#58aa3a'), (-3.2, 4.4, 5.6, 1.5, '#4f9e35'), (3.6, 3.4, 4.8, 1.35, '#58aa3a'), (9.6, 4.6, 5.4, 1.5, '#4f9e35')):
            baum(_x, _y, _h, _s, _c, zweige=False, blatt=380)
        for _x, _r, _b in ((-7.4, .6, ('#ff7fab', '#ffd0df')), (-1.0, .55, ('#ffffff', '#fff0b0')), (1.9, .6, ('#b98cf0', '#e0c8ff')), (6.4, .55, ('#ffd23e', '#fff0b0'))):
            busch(_x, -.75, _r, bl=_b)
        for _x, _w, _r in ((-6.4, '#ffe09a', '#cf5638'), (.8, '#9fd2c0', '#d1573a'), (7.6, '#f7a48c', '#a9483a')):
            house(_x, 11, 6.2, 5, 5.0, _w, _r, 0, 2, 3, False, '#fff0d8')
        for _i in range(11):
            ball(-30 + _i * 6, 26, 1.2, 2.6 + (_i % 3) * .5, mat('#4f9e4a', .95, noise=.3), lumpy=.3, sub=3)
    gruppe(_g.o, 0, -6.4, 180)

    # Laub auch auf der Rueckseite der beiden vorhandenen Hecken (die Kulisse belaubt nur, was von vorn zu sehen ist)
    bpy.context.view_layer.update()
    _ms = []
    for _c in ('#7fcb4e', '#5fae3d', '#458f33'):
        _o = laub([o for o in bpy.data.objects if 'r' in o.keys() and abs(o.location.y - 5.55) < .02][:6], 6, (_c,), .06); _ms.append(_o[0].data)
    for _hy, _n in ((4.6, 900), (5.55, 800)):
        _ks = [o for o in bpy.data.objects if 'r' in o.keys() and o.parent is None and abs(o.location.y - _hy) < .02 and .2 < o['r'] < .6]
        _z = 0
        for _ in range(_n * 6):
            if _z >= _n:
                break
            _b = random.choice(_ks); _v = random.choice(_b.data.vertices); _nn = _v.normal
            if _nn.y < .1 or _nn.z < -.4:
                continue
            _p = _b.location + Vector(_v.co[q] * _b.scale[q] for q in range(3))
            if any(q is not _b and (_p - q.location).length < q['r'] * .93 for q in _ks):
                continue
            _o = _instanz(random.choice(_ms), *_p, random.uniform(.7, 1.35))
            _o.rotation_euler = (_nn + Vector((random.uniform(-.4, .4), random.uniform(-.4, .4), .3))).to_track_quat('Z', 'Y').to_euler()
            _z += 1

    def H(id, *P, **k):
        fahrt('e2b_garten', 'e2c_he' + id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 1, **k})
    H('1', ((.1, -.25, 1.95), (3.05, 4.7, 1.42), 28), ((.4, .2, 1.88), (3.05, 4.7, 1.42), 28))              # Totale: DU von hinten, Quast ueber der Hecke
    H('2', ((.15, 2.55, 1.6), (3.3, 4.55, 1.5), 30), ((.5, 2.58, 1.59), (3.3, 4.6, 1.52), 30))            # Zweier im Profil ueber die Hecke
    H('3', ((1.7, 3.3, 1.7), (3.55, 5.3, 1.7), 30), ((1.95, 3.55, 1.73), (3.5, 5.3, 1.76), 30))        # Quast halbnah bis nah, Stapel rechts
    H('4', ((1.45, 2.2, 1.62), (3.4, 5.3, 1.66), 32), ((1.62, 2.5, 1.63), (3.4, 5.3, 1.7), 32))           # ueber die Schulter von DU auf Quast
    H('5', ((1.75, 5.85, 2.05), (3.35, 3.7, 1.35), 27), ((1.95, 5.75, 2.0), (3.35, 3.7, 1.35), 27))        # Gegenschuss ueber Quasts Schulter auf DU
    H('6', ((1.9, 4.95, 1.62), (3.15, 3.7, 1.3), 31), ((2.1, 4.85, 1.56), (3.15, 3.7, 1.3), 31))           # DU nah
    H('7', ((1.15, -.1, 1.35), (-.1, 4.4, 1.35), 34), ((.6, .55, 1.32), (-.15, 4.4, 1.33), 34))            # Rueckblick: Irmi auf der Bank, Quast hinter der hohen Hecke
    H('8', ((1.3, 7.05, 2.27), (-.15, 3.3, 1.3), 28), ((1.15, 7.0, 2.23), (-.2, 3.3, 1.28), 28))             # Rueckblick: ueber Quasts Schulter auf ihren Ruecken

# ---------- Kapitel "null" (Teil C): Irmis dunkles Gartenhaus bei Nacht ----------
if ANSICHT == 'nacht' and any(_w.startswith('e2c_null') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    bpy.context.view_layer.update()
    _dk = mat('#26345f', .25)
    for _o in bpy.data.objects:                                     # Irmi schlaeft: Fenster, Herz, Laterne und Innenlicht am Gartenhaus aus
        _q = _o.matrix_world.translation if _o.type == 'LIGHT' else _o.matrix_world @ (sum((Vector(_c) for _c in _o.bound_box), Vector()) / 8)
        if not (GX0 - .4 < _q.x < GX1 + .4 and GY0 - .7 < _q.y < GY1 + .1 and _q.z < 4.5):
            continue
        if _o.type == 'LIGHT' and _o.data.type != 'SUN':
            _o.data.energy = 0
        elif _o.type in ('MESH', 'CURVE'):
            for _s in _o.material_slots:
                _n = _s.material and _s.material.node_tree and _s.material.node_tree.nodes.get('Principled BSDF')
                if _n and _n.inputs['Emission Strength'].default_value > .3:
                    _s.material = _dk
    fahrt('e2b_garten', 'e2c_nullg1', [dict(pos=(1.0, -4.4, 1.7), ziel=(-2.2, 2.6, 1.3), linse=29), dict(pos=(.5, -3.7, 1.62), ziel=(-2.25, 2.6, 1.32), linse=29)], flicken=5 if '--final' in sys.argv else 0)
