"""Fahrten Kapitel 23 ufer (e23*), Ansicht leer. DU auf der Parkbank (-6.35, -5.2), Irmi gegenueber (-6.25, -3.6). Achse: Kamera immer auf der Seite -x -> Irmi links, DU rechts.
Irmis Klappstuhl auf dem Steg ist nur fuer diese Fahrten ausgeblendet (sie hat ihn mitgebracht)."""
if ANSICHT == 'leer':
    _st = []
    bpy.context.view_layer.update()
    for _o in bpy.context.scene.objects:
        if _o.type in ('MESH', 'CURVE') and not _o.hide_render:
            _c = [_o.matrix_world @ Vector(b) for b in _o.bound_box]
            if all(abs(p.x) < .6 and abs(p.y - 8.5) < .7 and -.02 < p.z < 1.3 for p in _c) and max(p.z for p in _c) > .1:
                _st.append(_o)
    # Lila Blume vor DUs Fuessen (verdeckt in e23g den Schuh); Weg 4,5 cm tiefer (sonst schwarze Schattenkante am Rand)
    _wg = []
    for _o in bpy.context.scene.objects:
        if _o.type == 'MESH' and not _o.hide_render:
            _c = [_o.matrix_world @ Vector(b) for b in _o.bound_box]
            _d = [max(p[i] for p in _c) - min(p[i] for p in _c) for i in range(3)]
            _m = [sum(p[i] for p in _c) / 8 for i in range(3)]
            if max(_d) < .3 and math.hypot(_m[0] + 6.47, _m[1] + 4.55) < .3:
                _st.append(_o)
            if _d[0] > 70 and _d[1] < 45 and len(_o.data.polygons) == 80:
                _wg.append(_o)
    if any(w.startswith('e23') or w == 'alle' for w in _wi):
        print('GZ', json.dumps({'%g,%g' % (x / 2, y / 2): round(gz(x / 2, y / 2), 3) for x in range(-18, 9) for y in range(-16, 1)}), 'STUHL+BLUME', len(_st), 'WEG', len(_wg), flush=True)

    def U(id, *P, **k):
        for o in _st:
            o.hide_render = True
        for o in _wg:
            o.location.z -= .045
        E(id, *P, **k)
        for o in _st:
            o.hide_render = False
        for o in _wg:
            o.location.z += .045
    U('e23a', ((-10.4, -3.0, 2.3), (-6.0, -4.4, 1.35), 28), ((-9.8, -3.1, 2.2), (-6.0, -4.4, 1.38), 28))        # Totale im Profil
    U('e23b', ((-9.1, -4.2, 1.95), (-6.2, -4.4, 1.7), 33), ((-8.8, -4.25, 1.95), (-6.2, -4.4, 1.72), 33))      # beide halbnah im Profil
    U('e23c', ((-8.4, -7.7, 2.3), (-6.15, -4.1, 1.6), 44), ((-8.2, -7.4, 2.25), (-6.15, -4.1, 1.6), 44))        # ueber DU auf Irmi
    U('e23d', ((-8.4, -1.1, 2.05), (-6.2, -4.75, 1.68), 44), ((-8.2, -1.4, 2.05), (-6.2, -4.75, 1.7), 44))      # ueber Irmi auf DU
    U('e23e', ((-7.6, -5.75, 1.92), (-6.3, -3.65, 1.68), 37), ((-7.27, -5.28, 1.9), (-6.27, -3.65, 1.7), 37))   # Irmi gross
    U('e23f', ((-7.65, -2.95, 1.95), (-6.38, -5.12, 1.82), 36), ((-7.35, -3.5, 1.93), (-6.38, -5.15, 1.88), 34))   # DU gross
    U('e23g', ((-7.45, -3.7, 1.2), (-6.5, -4.9, .76), 36), ((-7.36, -3.82, 1.16), (-6.5, -4.9, .76), 36))         # der eine Schuh
    U('e23h', ((-7.0, -4.3, 1.95), (-4.4, -4.5, 1.72), 34), ((-6.7, -4.3, 1.95), (-4.4, -4.5, 1.76), 34))       # Quast und Pelin
    U('e23i', ((1.9, -1.0, 1.9), (3.4, -3.3, 1.62), 33), ((2.1, -1.3, 1.9), (3.4, -3.3, 1.66), 33))              # Mama im Klappstuhl
    U('e23k', ((-7.1, -5.13, 1.74), (-6.25, -3.6, 1.74), 35), ((-6.96, -4.87, 1.72), (-6.25, -3.6, 1.75), 34))  # Irmi ganz nah, Lippen
    U('e23l', ((-7.15, -3.85, 1.93), (-6.35, -5.2, 1.9), 30), ((-7.05, -4.0, 1.92), (-6.35, -5.2, 1.92), 28))   # DU ganz nah
    U('e23m', ((-7.5, -1.2, 2.1), (-5.75, -5.2, 1.5), 34), ((-7.3, -1.5, 2.05), (-5.75, -5.2, 1.52), 34))       # Bank von vorn: beide in einer Decke
    U('e23n', ((-7.75, -2.85, 1.85), (-6.2, -5.1, 1.62), 34))                                                   # DU halbnah, Hosentasche
    U('e23p', ((-9.6, -10.8, 3.2), (-5.2, -2.0, 1.2), 32), ((-9.2, -10.2, 3.1), (-5.2, -2.0, 1.2), 32))         # von hinten, See
