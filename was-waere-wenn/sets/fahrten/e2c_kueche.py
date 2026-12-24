"""Kueche am Abend und in der Nacht (Folge 2, Teil C): Kapitel 16 "karten" (e2c_ka*, oben) und 17 "nacht" (e2c_na*, darunter)."""
# ---------- Kapitel 16 "karten" (shots3d/16_karten.js), Fahrten e2c_ka*: nur die Tischlampe; ka10n = Lampe aus ----------
_KW = [_w for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',') if _w.startswith('e2c_ka')]
if ANSICHT == 'a' and (_KW or any(_w.startswith('e2c_na') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(','))):   # beide Kapitel: links vom Tisch steht der Handwagen statt des Stuhls
    bpy.context.view_layer.update()

    def _weg(x0, x1, y0, y1, z0, z1):
        for _o in [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and max(o.dimensions) < 1.0]:
            _c = sum(((_o.matrix_world @ Vector(c)) for c in _o.bound_box), Vector()) / 8
            if x0 < _c.x < x1 and y0 < _c.y < y1 and z0 < _c.z < z1:
                bpy.data.objects.remove(_o)
    _weg(TX - 1.2, TX - .57, TY - .3, TY + .3, 0, 1.0)
if ANSICHT == 'a' and _KW:
    _weg(TX - .42, TX + .35, TY - .3, TY + .3, .765, 1.0)                       # Obstschale und Becher weg: ruhiger Tisch
    _dk = [o for o in bpy.data.objects if o.type == 'MESH' and (sum(((o.matrix_world @ Vector(c)).y for c in o.bound_box)) / 8) > 4.2 and o not in FLUR.o and o not in GARTEN2.o]
    for _o in bpy.data.objects:                                                 # Decke und Waende halten das Mondlicht ab, es kommt nur durchs Fenster
        if _o.type == 'MESH' and _o not in _dk and not _o.visible_shadow and max(_o.dimensions) > 5:
            _o.visible_shadow = True
    for _o in _dk:
        _o.visible_shadow = False
        _gr = max(_o.dimensions) > 9
        if not _gr and _o.matrix_world.translation.z > 2:
            _o.hide_render = True
        else:
            _o.data.materials.clear(); _o.data.materials.append(mat('#22357f', 1, emit=.8) if _gr else mat('#16285a', 1, emit=.15))
    noshadow(ball(-.12, 7.0, 2.62, .2, mat('#fff6d8', 1, emit=1.6), sub=4)); noshadow(ball(-.12, 7.2, 2.62, .34, mat('#4f6cc0', 1, emit=.6), (1, .05, 1), sub=4))
    for i in range(26):
        noshadow(ball(-2.6 + (i * 1.37) % 5.4, 7.25, 1.6 + (i * .53) % 2.4, .014 + .008 * (i % 3), mat('#e6eeff', 1, emit=1.5), sub=2))
    for _m in bpy.data.materials:                                               # Haengelampe und Backofen sind aus
        for _n in (_m.node_tree.nodes if _m.use_nodes else ()):
            if _n.type == 'BSDF_PRINCIPLED' and (_n.inputs['Emission Strength'].default_value > 2.5 or abs(_n.inputs['Emission Strength'].default_value - .55) < .001):
                _n.inputs['Emission Strength'].default_value = 0

    group(lambda: picture(0, 0, 1.5, .62, .5, '#8fd0ff', '#ffe28a'), -3.495, .95, 0, 90); group(lambda: picture(0, 0, 1.62, .4, .5, '#ffb38a', '#fff3d6', frame='#fff3dc'), -3.495, .2, 0, 90)      # linke Wand
    box(-3.2, .45, 0, .42, .62, .3, mat('#d99a56', .7, wood=True), .02)

    def _abend(lampe):
        for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
            bpy.data.objects.remove(o)
        l = bpy.data.lights.new('mond', 'SUN'); l.energy = 2.5 if lampe else 9; l.color = rgb('#b9ccff')[:3]; l.angle = math.radians(1.2)
        o = bpy.data.objects.new('mond', l); o.rotation_euler = (Vector((1.45, .75, .8)) - Vector((WX, YB, 1.72))).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
        area(WX, YB + .12, 1.7, 1.1, 12 if lampe else 20, '#7f9cff', rot=(90, 0, 180))
        area(.9, -2.6, 2.6, 2.4, 24 if lampe else 12, '#8f9ff0' if lampe else '#6f8cf0', rot=(48, 0, 0))
        area(DX, 3.8, 2.7, 1.4, 10 if lampe else 4, '#8f9ff0')                   # Flur
        _world('#5a6cc8' if lampe else '#3550b0', '#5a6cc8' if lampe else '#3550b0', .34 if lampe else .3)
        if lampe:
            point(2.16, .84, 1.22, 20, '#ffb45c', .08)                          # die Tischlampe selbst
            area(1.9, .3, 2.8, 1.6, 22, '#ffb860')                             # ihr Widerschein von der Decke
        bpy.context.scene.view_settings.exposure = .2 if lampe else .1

    def K16(id, *S, **k):
        fahrt('kueche', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 5 if '--final' in sys.argv else 0, **k})
    _abend(True)
    K16('e2c_ka1', ((.3, -2.05, 1.45), (1.33, 1.5, 1.03), 26), ((.5, -2.05, 1.44), (1.33, 1.5, 1.03), 26))        # Tuer, Tisch und Irmi: der Wagen kommt herein
    K16('e2c_ka2', ((1.9, -1.4, 1.26), (2.72, .62, 1.16), 34), ((1.98, -1.25, 1.02), (2.78, .62, .74), 34), ((2.05, -1.1, .85), (2.82, .6, .36), 34))   # Irmi: vom Gesicht hinunter zum nassen Mantel
    K16('e2c_ka3', ((1.18, .42, 1.2), (2.55, .47, 1.06), 32), ((1.3, .42, 1.18), (2.55, .47, 1.06), 32))              # Thermoskanne, dahinter Irmi
    K16('e2c_ka4', ((-.95, -.55, 1.52), (2.2, .67, 1.2), 42), ((-.83, -.52, 1.5), (2.2, .67, 1.19), 42))             # ueber DU auf Irmi
    K16('e2c_ka5', ((1.72, -.5, 1.22), (2.74, .62, 1.12), 32), ((1.82, -.4, 1.21), (2.76, .62, 1.12), 32))          # Irmi nah
    K16('e2c_ka6', ((2.12, -.66, 1.34), (.99, .62, 1.37), 30), ((2.0, -.54, 1.34), (.97, .62, 1.37), 30))              # DU nah
    K16('e2c_ka7', ((2.8, .5, 1.32), (1.0, .62, 1.24), 31), ((2.6, .52, 1.3), (1.0, .62, 1.24), 31))             # Irmis Blick auf die Karte
    K16('e2c_ka8', ((1.45, -2.45, 1.32), (1.8, .75, 1.0), 28), ((1.75, -2.45, 1.32), (1.83, .75, 1.0), 28))         # beide im Profil
    K16('e2c_ka9', ((.85, .5, 1.6), (2.35, .64, 1.0), 26), ((.92, .52, 1.58), (2.35, .64, 1.0), 26))               # DUs Blick auf den Tisch
    _K10 = (((.75, -2.75, 1.45), (1.72, .95, 1.02), 27), ((.95, -2.7, 1.44), (1.74, .95, 1.02), 27))
    K16('e2c_ka10', *_K10)                                                      # ganzer Tisch mit Tuer
    if 'e2c_ka10n' in _KW:
        _abend(False); K16('e2c_ka10n', *_K10)                                  # dieselbe Fahrt, Lampe aus

# ---------- Kapitel 17 "nacht" (shots3d/17_nacht.js), Fahrten e2c_na*: Mondlicht durchs Fenster, sieben Uhr warmes Morgenlicht ----------
_NW = [_w for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',') if _w.startswith('e2c_na')]
if ANSICHT == 'a' and _NW:
    _NF = '--final' in sys.argv
    _sc = bpy.context.scene
    bpy.context.view_layer.update()
    _WM = {}                                                                 # Leuchtstoffe: Werte bei Tag merken
    for _o in bpy.data.objects:                                              # Obstschale und Becher vom Tisch (dort stehen Wecker und Kanne)
        if _o in TA.o and _o.type in ('MESH', 'CURVE'):
            _b = [_o.matrix_world @ Vector(c) for c in _o.bound_box]
            if min(v.z for v in _b) > .742 and max(v.z for v in _b) - min(v.z for v in _b) > .02:
                _o.hide_render = True
    _draus = [o for o in bpy.data.objects if o.type == 'MESH' and o.name not in ('',) and (sum(((o.matrix_world @ Vector(c)).y for c in o.bound_box)) / 8) > 4.2 and o not in FLUR.o and o not in GARTEN2.o]
    for _o in _draus:
        _o.visible_shadow = False
    for _o in bpy.data.objects:                                              # Decke und Seitenwaende werfen nachts wieder Schatten: Licht kommt nur durchs Fenster
        if _o.type == 'MESH' and not _o.visible_shadow and _o not in _draus and max(_o.dimensions) > 5:
            _o.visible_shadow = True
    _himmel = [o for o in _draus if max(o.dimensions) > 9]
    _wolken = [o for o in _draus if o not in _himmel and (o.matrix_world.translation.z > 2)]
    _busch = [o for o in _draus if o not in _himmel and o not in _wolken]
    _mond = noshadow(ball(-.12, 7.0, 2.62, .2, mat('#fff6d8', 1, emit=1.6), sub=4)); _hof = noshadow(ball(-.12, 7.2, 2.62, .34, mat('#4f6cc0', 1, emit=.6), (1, .05, 1), sub=4))
    _sterne = [noshadow(ball(-2.6 + (i * 1.37) % 5.4, 7.25, 1.6 + (i * .53) % 2.4, .014 + .008 * (i % 3), mat('#e6eeff', 1, emit=1.5), sub=2)) for i in range(26)]
    _MA = {k: mat(c, 1, emit=e) for k, c, e in (('hn', '#22357f', .8), ('bn', '#16285a', .15), ('hm', '#ffcf9a', .7), ('bm', '#7fae52', .2))}
    _blende = box(.87, 3.9, -.5, .03, 2.3, 3.6, _MA['hn'], 0); _blende.visible_shadow = False; _himmel.append(_blende)   # Aussenwand des Flurs, durchs Fenster sichtbar
    for _o in bpy.data.objects:                                              # Stuhllehne: Leiste und Pfosten lagen in einer Ebene (schwarze Flecken)
        if _o.type == 'MESH' and .3 < max(_o.dimensions) < .5:
            _b = [_o.matrix_world @ Vector(c) for c in _o.bound_box]
            if 2.7 < sum(v.x for v in _b) / 8 < 3.2 and abs(sum(v.y for v in _b) / 8 - TY) < .1 and .8 < min(v.z for v in _b) < .84:
                _o.scale = tuple(q * f for q, f in zip(_o.scale, (1.04, 1.2, 1.03)))

    def _zeiger(std):                                                        # Wanduhr ueber der Tuer: Zifferblatt ueberdecken, eigene Zeiger
        cyl(0, -.05, -.02, .1, .01, mat('#fff6e4', .5), rot=(90, 0, 0))
        for a, l, w in ((std * 30, .058, .008), ((std % 1) * 360, .088, .006)):
            a = math.radians(a); tube([(0, -.066, -.02), (l * math.sin(a), -.066, -.02 + l * math.cos(a))], w, '#2f3550')
    _U = {q: group(lambda: _zeiger(q), DX, YB - .03, 2.5, 0, .8) for q in (.2, 7.02)}

    def _uhrzeit(q):
        for z, objs in _U.items():
            vis(objs, z == q)

    def _aus():
        for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
            o.hide_render = True

    def _lampenaus(an):                                                       # Haengelampe und Backofen dunkel
        for m in bpy.data.materials:
            if m.use_nodes:
                for n in m.node_tree.nodes:
                    if n.type == 'BSDF_PRINCIPLED':
                        q = n.inputs['Emission Strength']
                        if q.default_value > 2.5 or abs(q.default_value - .55) < .001:
                            q.default_value = 0

    def _stoff(objs, m):
        for o in objs:
            o.data.materials.clear(); o.data.materials.append(m)

    def _strahl(richt, power, farbe, weich):
        l = bpy.data.lights.new('mond', 'SUN'); l.energy = power; l.color = rgb(farbe)[:3]; l.angle = math.radians(weich)
        o = bpy.data.objects.new('mond', l); o.rotation_euler = Vector(richt).to_track_quat('-Z', 'Y').to_euler(); _sc.collection.objects.link(o)

    def nacht(ziel=(1.98, .62, .76), hell=1.0):
        """Mondstrahl von der Fenstermitte auf ziel."""
        _uhrzeit(.2); _aus(); _lampenaus(0); _stoff(_himmel, _MA['hn']); _stoff(_busch, _MA['bn'])
        for o in _wolken: o.hide_render = True
        for o in [_mond, _hof] + _sterne: o.hide_render = False
        _strahl(Vector(ziel) - Vector((WX, YB, 1.72)), 9 * hell, '#b9ccff', 1.2)
        area(WX, YB + .12, 1.7, 1.1, 20 * hell, '#7f9cff', rot=(90, 0, 180))
        area(1.2, -2.6, 2.6, 2.4, 11 * hell, '#6f8cf0', rot=(48, 0, 0))
        _world('#3f58b8', '#3f58b8', .46 * hell)
        _sc.view_settings.exposure = .1

    def morgen():
        _uhrzeit(7.02); _aus(); _lampenaus(0); _stoff(_himmel, _MA['hm']); _stoff(_busch, _MA['bm'])
        for o in _wolken + [_mond, _hof] + _sterne: o.hide_render = True
        _strahl(Vector((1.98, .5, .76)) - Vector((WX, YB, 1.72)), 7, '#ffc06a', 1.5)
        area(WX, YB + .12, 1.7, 1.1, 40, '#ffd59a', rot=(90, 0, 180))
        area(.6, -2.2, 2.6, 3, 34, '#ffe2b8', rot=(40, 0, 0))
        _world('#ffe6c4', '#ffe6c4', .5)
        _sc.view_settings.exposure = .1

    def N(id, licht, *S, **k):
        if id in _NW:
            licht()
            fahrt('kueche', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if _NF else 0, 'samples': 10 if _NF else 4, **k})
    _T1 = (((-1.5, -2.55, 1.62), (1.0, 1.0, 1.02), 28), ((-1.12, -2.25, 1.54), (1.06, 1.0, 1.02), 28))
    def _nacht1():                                                            # nur na1: Blende als dunkle Hauswand statt heller Himmelsflaeche in der rechten Scheibe
        nacht(); _stoff([_blende], mat('#121f4c', 1, emit=.12))
    N('e2c_na1', _nacht1, *_T1)                                                 # Totale: Fenster mit Mond, Tisch, Tuer
    N('e2c_na1m', morgen, *_T1)                                               # dieselbe Totale um sieben
    N('e2c_na2', nacht, ((2.8, -2.1, 1.22), (.62, .75, 1.04), 29), ((2.5, -2.05, 1.2), (.58, .75, 1.04), 29))    # vom Tisch zurueck: Held, drei Matratzen, Fenster
    _T3 = ((2.86, -.34, 1.3), (1.2, .62, 1.17), 28)
    N('e2c_na3a', lambda: nacht((1.45, .75, .8)), _T3)                        # ein Uhr (steht)
    N('e2c_na3b', lambda: nacht((2.1, .62, .76)), _T3)                        # drei Uhr
    N('e2c_na3c', lambda: nacht((2.9, .9, .7), .85), _T3)                     # fuenf Uhr
    N('e2c_na3m', morgen, _T3)                                                # sieben Uhr
    N('e2c_na4', nacht, ((2.0, -1.4, 1.4), (1.36, .62, 1.17), 30), ((1.8, -1.35, 1.38), (1.34, .62, 1.17), 30))   # Held im Profil mit der Kanne
    _T5 = (((1.24, .6, 1.0), (1.92, .6, .83), 38), ((1.33, .6, .985), (1.92, .6, .83), 38))
    N('e2c_na5', nacht, *_T5)                                                 # sein Blick: Tischplatte nah, gegenueber der leere Stuhl
    N('e2c_na5m', morgen, *_T5)
    _T6 = (((2.4, -.5, 1.38), (1.02, .62, 1.33), 34), ((2.16, -.3, 1.38), (1.0, .62, 1.35), 34))
    N('e2c_na6', nacht, *_T6)                                                 # langer Blick auf den Helden
    N('e2c_na6m', morgen, *_T6)
    N('e2c_na8m', morgen, ((-.38, -1.05, 1.98), (1.55, .6, 1.08), 31), ((-.28, -1.1, 1.96), (1.57, .6, 1.08), 31))        # ueber seine Schulter auf den Tisch
    N('e2c_na9m', morgen, ((1.12, .6, 1.4), (1.68, .6, .75), 36), ((1.2, .6, 1.32), (1.69, .6, .75), 36))            # sein Blick auf die Karte
