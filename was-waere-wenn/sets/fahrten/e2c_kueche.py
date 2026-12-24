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
    K16('e2c_ka1', ((-.95, -1.35, 1.35), (1.72, 1.75, .98), 26), ((-.6, -1.55, 1.35), (1.72, 1.6, .98), 26))        # Tuer, Tisch und Irmi: der Wagen kommt herein
    K16('e2c_ka2', ((1.95, -1.15, 1.2), (2.8, .62, 1.08), 34), ((2.0, -1.1, 1.0), (2.8, .62, .72), 34), ((2.05, -1.05, .85), (2.82, .6, .36), 34))   # Irmi: vom Gesicht hinunter zum nassen Mantel
    K16('e2c_ka3', ((1.42, .1, 1.08), (2.5, .58, .97), 33), ((1.56, .16, 1.06), (2.5, .58, .97), 33))              # Thermoskanne, dahinter Irmi
    K16('e2c_ka4', ((-.1, .02, 1.5), (1.95, .72, 1.1), 34), ((.02, .06, 1.48), (1.98, .72, 1.1), 34))             # ueber DU auf Irmi
    K16('e2c_ka5', ((1.72, -.5, 1.22), (2.74, .62, 1.12), 32), ((1.82, -.4, 1.21), (2.76, .62, 1.12), 32))          # Irmi nah
    K16('e2c_ka6', ((2.0, -.5, 1.3), (.95, .62, 1.24), 31), ((1.9, -.4, 1.3), (.93, .62, 1.24), 31))              # DU nah
    K16('e2c_ka7', ((2.62, .5, 1.24), (1.0, .62, 1.13), 30), ((2.46, .52, 1.23), (1.0, .62, 1.13), 30))             # Irmis Blick auf die Karte
    K16('e2c_ka8', ((1.45, -2.45, 1.32), (1.8, .75, 1.0), 28), ((1.75, -2.45, 1.32), (1.83, .75, 1.0), 28))         # beide im Profil
    K16('e2c_ka9', ((.95, .5, 1.62), (2.35, .66, .84), 27), ((1.0, .52, 1.6), (2.35, .66, .86), 27))               # DUs Blick auf den Tisch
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
    _MA = {k: mat(c, 1, emit=e) for k, c, e in (('hn', '#22357f', .8), ('bn', '#16285a', .15), ('hm', '#ffd9a0', .95), ('bm', '#8fbf55', .3))}
    _lichter = []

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
        _aus(); _lampenaus(0); _stoff(_himmel, _MA['hn']); _stoff(_busch, _MA['bn'])
        for o in _wolken: o.hide_render = True
        for o in [_mond, _hof] + _sterne: o.hide_render = False
        _strahl(Vector(ziel) - Vector((WX, YB, 1.72)), 9 * hell, '#b9ccff', 1.2)
        area(WX, YB + .12, 1.7, 1.1, 20 * hell, '#7f9cff', rot=(90, 0, 180))
        area(1.2, -2.6, 2.6, 2.4, 11 * hell, '#6f8cf0', rot=(48, 0, 0))
        _world('#3550b0', '#3550b0', .3 * hell)
        _sc.view_settings.exposure = .1

    def morgen():
        _aus(); _lampenaus(0); _stoff(_himmel, _MA['hm']); _stoff(_busch, _MA['bm'])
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
    N('e2c_na1', nacht, *_T1)                                                 # Totale: Fenster mit Mond, Tisch, Tuer
    N('e2c_na1m', morgen, *_T1)                                               # dieselbe Totale um sieben
    N('e2c_na2', nacht, ((2.75, -2.0, 1.16), (.62, .75, .92), 30), ((2.45, -1.95, 1.14), (.58, .75, .92), 30))    # vom Tisch zurueck: Held, drei Matratzen, Fenster
    _T3 = ((2.72, -.22, 1.2), (1.2, .62, 1.07), 30)
    N('e2c_na3a', lambda: nacht((1.45, .75, .8)), _T3)                        # ein Uhr (steht)
    N('e2c_na3b', lambda: nacht((2.1, .62, .76)), _T3)                        # drei Uhr
    N('e2c_na3c', lambda: nacht((2.9, .9, .7), .85), _T3)                     # fuenf Uhr
    N('e2c_na3m', morgen, _T3)                                                # sieben Uhr
    N('e2c_na4', nacht, ((1.95, -1.2, 1.32), (1.3, .62, 1.07), 33), ((1.75, -1.15, 1.3), (1.28, .62, 1.07), 33))   # Held im Profil mit der Kanne
    _T5 = (((1.24, .6, 1.0), (1.92, .6, .83), 38), ((1.33, .6, .985), (1.92, .6, .83), 38))
    N('e2c_na5', nacht, *_T5)                                                 # sein Blick: Tischplatte nah, gegenueber der leere Stuhl
    N('e2c_na5m', morgen, *_T5)
    _T6 = (((2.3, -.42, 1.28), (1.02, .62, 1.22), 36), ((2.08, -.24, 1.27), (1.0, .62, 1.23), 36))
    N('e2c_na6', nacht, *_T6)                                                 # langer Blick auf den Helden
    N('e2c_na6m', morgen, *_T6)
    N('e2c_na8m', morgen, ((.12, -.2, 1.72), (1.7, .66, .9), 32), ((.22, -.28, 1.7), (1.7, .64, .9), 32))        # ueber seine Schulter auf den Tisch
    N('e2c_na9m', morgen, ((1.12, .6, 1.4), (1.68, .6, .75), 36), ((1.2, .6, 1.32), (1.69, .6, .75), 36))            # sein Blick auf die Karte
