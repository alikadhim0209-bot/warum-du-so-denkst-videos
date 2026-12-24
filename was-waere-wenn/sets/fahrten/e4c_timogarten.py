"""Kameras in Timos Garten fuer Kapitel gurke (Folge 4, Teil C). Aufbau und Moebel wie bei Teil B.
a, zuerst: kommt, beet, werk, schraube (Nacht; nur Schrauben und Glaeser liegen auf der Terrasse, Reihe y 1.95).
Danach wird gemaeht: Grill weg, der Maeher der Kulisse weg (DU schiebt ihn als Figur), Streifen x -1.5..3, y -4.5..2.5, .5 m breit, laufen in x-Richtung.
b: maeh, tot (Terrassenlicht an, Timo steht draussen). a: morgen (gleiche Geometrie, Morgenlicht). Final: a-Nacht, a-morgen und b getrennt rechnen."""
_W = sys.argv[sys.argv.index('--fahrt') + 1].split(',')


def G(id, *P, **k):
    if len(P) == 2:                                         # Mitte immer selbst rendern wie in fahrten/e4b_timogarten.py (Lichterkette, Zaun)
        m = lambda a, b: tuple(round((x + y) / 2, 4) for x, y in zip(a, b))
        P = (P[0], (m(P[0][0], P[1][0]), m(P[0][1], P[1][1]), (P[0][2] + P[1][2]) / 2), P[1])
    fahrt('e4c_timogarten', id, [dict(pos=p, ziel=z, linse=l) for p, z, l in P], **{'flicken': 4 if '--final' in sys.argv else 0, **k})


def _da(*ids):
    return 'alle' in _W or any(i in _W for i in ids)


if ANSICHT == 'a' and _da('kommt', 'beet', 'werk', 'schraube'):
    _st = mat('#c4cde0', .35, .5)
    for i in range(12):                                     # Schrauben der Groesse nach
        x, l, q = -3.55 + i * .088, .05 + i * .0125, .007 + i * .0012
        for o, y in ((cyl(x, 1.95, .02, q, l, _st, r2=.003, seg=10, rot=(90, 0, 0)), 1.95 - l / 2), (cyl(x, 1.95, .02, q * 2.3, .014, _st, seg=14, rot=(90, 0, 0)), 1.957)):
            o.location = (x, y, .022 + q)
    for i, c in enumerate(('#e8553c', '#ffd23e', '#5fae3d', '#3f8fd0')):    # Glaeser, auch der Groesse nach
        x, r, h = -2.36 + i * .17, .045 + i * .009, .09 + i * .025
        cyl(x, 2.35, .004, r, h, mat('#cfe6f2', .15, emit=.1), seg=24); cyl(x, 2.35, .004 + h, r * 1.06, .024, c, seg=24)
        for j in range(14): box(x + math.cos(j * 2.4) * r * .96, 2.35 + math.sin(j * 2.4) * r * .96, .02 + (j % 5) * h * .16, .012, .012, .024, _st, 0, j * 40)
    point(-2.6, 1.0, 1.9, 14, '#ffdca8', .4)
    G('kommt', ((-.75, -2.3, 1.32), (1.35, 1.9, 1.0), 31), ((-.6, -2.05, 1.32), (1.35, 1.9, 1.02), 31))
    G('beet', ((1.0, 1.15, 1.25), (-1.05, 3.5, .78), 29), ((.8, 1.2, 1.2), (-1.05, 3.5, .78), 29))
    G('werk', ((-1.62, .1, 1.12), (-2.92, 2.45, .64), 29), ((-1.75, .25, 1.08), (-2.92, 2.45, .64), 29))
    G('schraube', ((-3.55, 1.2, .62), (-2.95, 1.98, .06), 30), ((-3.3, 1.2, .62), (-2.8, 1.98, .06), 30))

if _da('maeh', 'tot', 'morgen'):
    import numpy as np
    _X0, _X1, _Y0, _Y1 = -1.5, 3.0, -4.5, 2.5
    for _o in list(bpy.context.scene.objects):
        if _o.type not in ('MESH', 'CURVE'): continue
        if _o.name.startswith('halme'):
            v = np.empty(len(_o.data.vertices) * 3, 'f4'); _o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3, 3)
            m = (v[:, 0, 0] > _X0) & (v[:, 0, 0] < _X1) & (v[:, 0, 1] > _Y0) & (v[:, 0, 1] < _Y1); v[m, :, 2] = -.1
            _o.data.vertices.foreach_set('co', v.ravel()); _o.data.update(); continue
        b = [_o.matrix_world @ Vector(c) for c in _o.bound_box]; x, y = sum(p.x for p in b) / 8, sum(p.y for p in b) / 8; g = max(_o.dimensions)
        if g < 1.4 and (math.hypot(x - GX, y - GY) < .62 or math.hypot(x + .72, y - 1.55) < .3 or math.hypot(x + 2.75, y - 3.62) < .85 and x > -3.4 and y > 3.2 and max(p.z for p in b) > .1 and not (3.8 < y < 4.05 and g < .45)):
            bpy.data.objects.remove(_o)
    _rng = np.random.default_rng(8)
    for i in range(14):
        y0, hell = _Y0 + i * .5, i % 2 == 0
        box((_X0 + _X1) / 2, y0 + .25, -.02, _X1 - _X0, .5, .022, mat('#9ed65c' if hell else '#4a9438', .95, noise=.06, noise_scale=6), 0)
        for c in (('#b4e672', '#9cd458') if hell else ('#529c3a', '#438a30')):
            n = 3600; p = np.stack([_rng.uniform(_X0, _X1, n), _rng.uniform(y0 + .01, y0 + .49, n)], 1); a = _rng.uniform(0, 6.28, n); d = np.stack([np.cos(a), np.sin(a)], 1) * .011
            v = np.zeros((n, 3, 3)); v[:, 0, :2] = p - d; v[:, 1, :2] = p + d; v[:, 2, :2] = p + np.stack([np.full(n, .028 if hell else -.028), _rng.normal(0, .006, n)], 1); v[:, 2, 2] = _rng.uniform(.02, .045, n)
            me = bpy.data.meshes.new('halme'); me.from_pydata(v.reshape(-1, 3).tolist(), [], [(3 * j, 3 * j + 1, 3 * j + 2) for j in range(n)]); me.materials.append(mat(c, .9)); bpy.context.scene.collection.objects.link(bpy.data.objects.new('halme', me))
    if ANSICHT == 'b':
        G('maeh', ((1.35, -4.0, 1.3), (-.15, -1.0, .88), 29), ((1.5, -3.85, 1.28), (-.05, -1.0, .88), 29))
        G('tot', ((2.75, -5.0, 3.15), (-.35, -.35, .3), 26), ((2.45, -5.05, 3.15), (-.35, -.35, .3), 26))
    if ANSICHT == 'a' and _da('morgen'):
        for _o in list(bpy.context.scene.objects):          # Morgen: Mond, Sterne und Nachtlichter weg
            if _o.type == 'LIGHT' or _o.type == 'MESH' and _o.matrix_world.translation.length > 55 and max(_o.dimensions) < 6: bpy.data.objects.remove(_o)
        for _m in bpy.data.materials:
            _b = _m.node_tree.nodes.get('Principled BSDF') if _m.use_nodes else None
            if _b and _b.inputs['Emission Strength'].default_value > 1: _b.inputs['Emission Strength'].default_value = .25
        l = bpy.data.lights.new('sun', 'SUN'); l.energy, l.color, l.angle = 3.4, rgb('#ffdcae')[:3], math.radians(3); o = bpy.data.objects.new('sun', l)
        o.rotation_euler = Vector((-.62, .55, -.5)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
        _world('#7fc0f4', '#ffe9cc', .8)
        G('morgen', ((1.2, -4.15, 1.75), (-.45, -.35, 1.0), 28), ((1.0, -3.95, 1.72), (-.5, -.35, 1.02), 28), exposure=.05)
