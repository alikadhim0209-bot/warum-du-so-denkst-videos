"""Haustueren am Abend (Folge 4, Teil C, Kapitel gurke). Nur Ansicht a.
TUER = Tuermitte am Boden vor der Schwelle; alle Fahrten haengen daran. In shots3d/12_gurke.js steht dieselbe Liste (T)."""
if ANSICHT == 'a':
    TUER = {'familie': (1.02, 7.0), 'links': (-7.6, 7.95), 'rechts': (11.2, 7.95)}
    bpy.context.view_layer.update()
    # ----- Abendlicht: tiefe Sonne, Fenster an, Lampe ueber jeder Tuer -----
    for _o in bpy.context.scene.objects:
        if _o.type == 'LIGHT' and _o.data.type == 'SUN':
            _o.data.energy, _o.data.color = 1.7, rgb('#ffab86')[:3]
    _world('#4a5cc0', '#ffb993', .6)
    _gl = [tuple(round(v, 3) for v in rgb(c)[:3]) for c in ('#bfe6ff', '#7fbbe0', '#cfeaff')]
    for _m in bpy.data.materials:
        b = _m.node_tree.nodes.get('Principled BSDF') if _m.use_nodes else None
        if not b: continue
        c = tuple(round(v, 3) for v in b.inputs['Base Color'].default_value[:3]); e = b.inputs['Emission Strength'].default_value
        if c in _gl[:2] and e: b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb('#ffc965'); b.inputs['Emission Strength'].default_value = 1.25
        elif c == tuple(round(v, 3) for v in rgb('#d6f0ff')[:3]) and e: b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb('#ffe3a0'); b.inputs['Emission Strength'].default_value = 1.3
        elif c == tuple(round(v, 3) for v in rgb('#fff1b8')[:3]) and e: b.inputs['Emission Strength'].default_value = 6
        elif c == tuple(round(v, 3) for v in rgb('#ffe2a0')[:3]) and e: b.inputs['Emission Strength'].default_value = 1.6
        elif c == (1, 1, 1) and e >= .5: b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb('#ffb7b0'); b.inputs['Emission Strength'].default_value = .35
    for n, (x, y) in TUER.items():
        s = -1 if n == 'familie' else 1; yy = y + (.38 if n == 'familie' else .1)
        box(x - s * .85, yy, 1.98, .09, .1, .16, '#2f3550', .01); ball(x - s * .85, yy - .1, 1.98, .1, mat('#ffe2a0', emit=5), sub=3)
        point(x - s * .8, yy - .45, 2.0, 26, '#ffc27a', .2)
    for _o in list(bpy.context.scene.objects):             # Gartentor der Familie steht offen (weg), sonst verdeckt es die Tuer
        if _o.type == 'MESH' and _o.name.startswith(('p', 'b')) and .9 < _o.matrix_world.translation.x < 2.3 and 4.98 < _o.matrix_world.translation.y < 5.06 and _o.matrix_world.translation.z < 1:
            bpy.data.objects.remove(_o)
    for _o in list(bpy.context.scene.objects):             # Luecke in der Hecke vor der rechten Tuer
        if _o.type not in ('MESH', 'FONT', 'CURVE'): continue
        x, y, z = _o.matrix_world.translation
        if _o.name.startswith('laub'):
            bm = bmesh.new(); bm.from_mesh(_o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if 10.45 < v.co.x < 11.95 and 4.3 < v.co.y < 6 and v.co.z < 2], context='VERTS'); bm.to_mesh(_o.data); bm.free()
        elif _o.name.startswith('s') and 10.5 < x < 11.9 and 4.6 < y < 5.8:
            bpy.data.objects.remove(_o)
    for n, c in (('links', '#7a5ac0'), ('rechts', '#d9693a')):   # Nachbartueren: Stufe, Matte, Rahmen, Weg, Kuebel, Hausnummer
        x, y = TUER[n]; s = 1 if n == 'links' else -1
        for d in (-.58, .58): box(x + d, y + .17, 0, .12, .12, 2.12, '#fff0d8', .02)
        box(x, y + .02, -.02, 1.35, .42, .11, mat('#d9b48c', .9, noise=.08), .03); box(x, y - .42, .0, .92, .46, .025, mat(c, 1, noise=.2, noise_scale=30), .01)
        for i in range(6): box(x + (i % 2) * .05, y - .95 - i * .42, -.01, .95, .37, .035, mat('#e0c7a2', .9, noise=.1), .03)
        box(x + s * .95, y + .17, 1.45, .3, .05, .26, '#2f6fd6', .02); text('5' if n == 'links' else '9', x + s * .95, y + .13, 1.58, .2, '#ffffff')
        cyl(x + s * .98, y - .05, 0, .16, .3, mat('#d9693a', .8), r2=.22, bevel=.02); leafify(made(bush, x + s * .98, y - .05, .3, '#4f9e35') or [], .07, 1.3)
        for b in [o for o in bpy.context.scene.objects if o.name.startswith('s') and abs(o.location.x - x - s * .98) < .5 and abs(o.location.y - y + .05) < .4 and len(o.data.vertices) > 500]: b.location.z += .28
    schaum(-4.5, 3.35)                                     # wie in der Strasse der Leitung: Laterne mit Pulli, Schneckenlinie auf den Bordsteinen
    for _y in (-2.13, 2.93): box(0, _y, .1415, 72, .1, .004, mat('#ffffff', .8), 0)
    point(-4.5, 3.1, 4.2, 60, '#ffd79a', .2)

    def A(id, *P, **k):
        fahrt('e4c_abend', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 3 if '--final' in sys.argv else 0, **k})
    def an(n, *P, **k):                                    # Standpunkte relativ zur Tuer
        x, y = TUER[n]; A(k.pop('id'), *[((x + a[0], y + a[1], a[2]), (x + b[0], y + b[1], b[2]), l) for a, b, l in P], **k)
    A('tot', ((1.45, -10.6, 4.2), (1.8, 7.6, 1.75), 26), ((1.85, -10.2, 4.1), (1.85, 7.6, 1.75), 26))           # drei Haeuser, drei Tueren
    an('rechts', ((-2.5, -2.1, 1.3), (.1, -.25, 1.02), 26), ((-2.25, -2.15, 1.28), (.12, -.25, 1.02), 26), id='rechts')
    an('links', ((2.5, -2.05, 1.25), (-.1, -.25, 1.05), 23), ((2.25, -2.15, 1.22), (-.12, -.25, 1.05), 23), id='links')
    an('familie', ((.95, -3.5, 1.5), (-.05, -.3, .98), 27), ((.75, -3.35, 1.45), (-.05, -.3, 1.0), 27), id='regal')   # durchs Gartentor
    an('familie', ((1.25, -2.05, 1.5), (-.38, -.3, 1.3), 30), ((1.1, -1.95, 1.48), (-.38, -.3, 1.32), 30), id='mama')
    an('familie', ((-1.45, -1.95, 1.45), (.45, -.4, 1.36), 30), ((-1.3, -1.9, 1.45), (.45, -.4, 1.36), 30), id='papa')
    A('zaun', ((2.45, 2.55, 1.72), (3.15, 5.4, 1.42), 30), ((2.7, 2.55, 1.7), (3.2, 5.4, 1.42), 30))         # Tuscheln ueber den Zaun
