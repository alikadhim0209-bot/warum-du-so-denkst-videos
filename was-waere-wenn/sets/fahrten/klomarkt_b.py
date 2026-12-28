"""Teil B, Kapitel 03 brunnen: Kennungen b_br... Alle 9 Uhr. b_br_leer und b_br_keiner halten Lores Stuhl (1.62, 7.3) aus dem Bild."""
F.update({
    'b_br_maul': ([((-.80, -4.05, 1.44), (.02, -3.06, 1.28), 34), ((-.83, -4.20, 1.62), (.04, -3.09, 1.13), 30.5), ((-.86, -4.36, 1.80), (.06, -3.12, .98), 27)], [], zustand(9)),                    # Fischmaul ganz nah, dahinter abgewandte Koepfe
    'b_br_rund': ([((3.1, -9.6, 5.7), (-.35, -2.4, .25), 42), ((2.4, -9.3, 5.45), (-.35, -2.4, .25), 38)], _r, zustand(9)),                                 # Brunnen in der Mitte, die Schlange drum herum
    'b_br_ruf': ([((.06, 4.45, 1.42), (.06, 6.7, 1.20), 35), ((.06, 4.85, 1.42), (.04, 6.7, 1.24), 35)], [_du, _bm], zustand(9)),                   # DU ruft in die Schlange
    'b_br_hahn': ([((.42, 4.72, 1.42), (-.50, 6.5, 1.24), 30), ((.36, 4.86, 1.42), (-.54, 6.5, 1.25), 30)], [_du, _bm], zustand(9)),                # DU, Buergermeister, dazwischen die Tuer
    'b_br_blick': ([((-.62, 4.85, 1.42), (-.95, 6.4, 1.32), 36), ((-.60, 4.90, 1.42), (-.42, 7.5, 1.40), 33)], [_bm], zustand(9)),                   # seine Augen, dann mit dem Blick zur Tuer
    'b_br_knie': ([((-.55, 5.1, .70), (.05, 6.6, .48), 36), ((-.48, 5.2, .95), (.05, 6.6, .86), 36)], [_du], zustand(9)),
    'b_br_zu': ([((-.42, 7.4, 1.42), (.02, 6.4, 1.22), 29), ((-.32, 7.3, 1.40), (.02, 6.4, 1.24), 30)], [_du], zustand(9)),                           # Augen zu, hinten plaetschert es
    'b_br_luft': ([((2.62, 7.45, 1.12), (-.30, 5.40, 1.72), 28), ((2.48, 7.38, 1.12), (-.38, 5.42, 1.74), 28)], [_du, _bm], zustand(9)),                 # Platz fuer Kreidezahlen links oben
    'b_br_turm': ([((-2.7, -6.6, 1.55), (.3, 8, 5.0), 24), ((-2.5, -6.0, 1.65), (.3, 8, 5.2), 24)], [], zustand(9)),                                  # Brunnen, Leute, Turmuhr
    'b_br_plan': ([((1.74, 5.50, 1.56), (1.36, 7.93, 1.64), 34), ((1.62, 5.95, 1.58), (1.38, 7.93, 1.68), 36)], [], zustand(9)),
    'b_br_finger': ([((1.42, 6.05, 1.74), (1.235, 7.93, 1.900), 80), ((1.38, 6.12, 1.75), (1.215, 7.93, 1.900), 84)], [], zustand(9)),
    'b_br_leer': ([((1.15, 5.70, 1.52), (-.12, 7.10, .52), 29), ((1.00, 5.85, 1.46), (-.10, 7.10, .50), 29)], [], zustand(9)),                            # die Schwelle, wo sonst jemand steht
    'b_br_tuer': ([((-.72, 6.02, 1.34), (-.04, 7.55, 1.42), 33), ((-.63, 6.14, 1.32), (-.02, 7.55, 1.36), 33)], [], zustand(9)),                         # Klinke und rotes Schild
    'b_br_keiner': ([((-.38, 3.55, 1.68), (-.42, 7.2, .80), 39), ((-.38, 3.70, 1.64), (-.42, 7.2, .79), 39)], [_du, _bm], zustand(9)),              # alle sehen auf den leeren Platz
})

"""Teil B, Kapitel 04 busch: 9.20 Uhr, zustand(9.35). Busch (-11.2, 5.3), Polizist (-10.4, 4.7)."""
_z4 = zustand(9.35)
F.update({
    'b_bu_uhr': ([((-3.3, 1.2, 1.7), (.0, 7.9, 8.7), 32), ((-3.2, 1.35, 1.7), (.0, 7.8, 7.0), 32), ((-3.0, 1.6, 1.7), (.0, 7.5, 4.0), 31), ((-2.7, 1.9, 1.65), (-.1, 7.0, 1.7), 30)], [_du, _bm], _z4),      # von der Turmuhr herunter zur Tuer
    'b_bu_held': ([((-9.35, 4.45, .34), (-11.25, 5.3, .40), 34), ((-9.7, 4.35, .38), (-11.25, 5.3, .39), 34)], [], _z4),                                          # der Busch als Held, von unten
    'b_bu_platz': ([((-.42, 3.75, 1.5), (-.02, 6.7, 1.12), 33), ((-.36, 4.0, 1.5), (.02, 6.7, 1.12), 33)], [_du, _bm], _z4),                                 # Jule haelt den Platz frei
    'b_bu_weit': ([((-11.3, 4.3, 4.7), (-4.2, 6.0, .9), 23), ((-11.0, 4.3, 4.5), (-4.3, 6.0, .9), 23)], [(-4.8, 5.3, 0, 1.58, 180, _D)], _z4),                 # DU winzig
    'b_bu_fuss': ([((-6.5, 3.75, .36), (-6.6, 5.2, .26), 34), ((-7.15, 3.75, .36), (-7.25, 5.2, .26), 34)], [(-6.7, 5.2, 0, 1.58, 180, _D)], _z4),             # Schuhe, Kamera geht mit
    'b_bu_polizist': ([((-7.3, 4.0, 1.5), (-10.5, 4.85, 1.0), 31), ((-8.0, 4.15, 1.55), (-10.5, 4.8, 1.32), 33)], [(-10.4, 4.7, 0, 1.9, 0, _B)], _z4),
    'b_bu_dugegen': ([((-10.75, 5.25, 1.62), (-9.2, 4.65, 1.2), 34), ((-10.55, 5.2, 1.6), (-9.2, 4.65, 1.22), 34)], [(-9.2, 4.6, 0, 1.58, 180, _D)], _z4),
    'b_bu_beide': ([((-8.6, 7.1, 1.75), (-10.45, 4.72, 1.02), 27), ((-8.7, 6.95, 1.72), (-10.5, 4.75, .98), 27)], [(-10.4, 4.7, 0, 1.9, 0, _B), (-9.2, 4.6, 0, 1.58, 180, _D)], _z4),
    'b_bu_zurueck': ([((-4.65, 4.05, 1.25), (-9.0, 5.1, .70), 30), ((-4.2, 4.05, 1.25), (-8.6, 5.1, .70), 30)], [(-10.4, 4.7, 0, 1.9, 0, _B)], _z4),
    'b_bu_nur': ([((-.38, 4.45, 1.42), (-.02, 6.6, 1.2), 33), ((-.33, 4.7, 1.42), (.0, 6.6, 1.22), 33)], [_du, _bm], _z4),
    'b_bu_wann': ([((.12, 4.92, 1.42), (-.52, 6.55, 1.2), 27), ((.10, 5.06, 1.42), (-.54, 6.55, 1.22), 27)], [_du, _bm], _z4),
    'b_bu_eins': ([((.66, 6.02, 1.40), (-.98, 6.33, 1.25), 36), ((.20, 6.08, 1.38), (-.98, 6.32, 1.26), 36)], [_bm], _z4),                                       # Buergermeister, sehr langsam auf die Augen
    'b_bu_elf': ([((-.86, 7.14, 1.34), (-.98, 6.3, 1.23), 23), ((-.86, 7.14, 1.36), (-.98, 6.3, 1.23), 25), ((-.86, 7.14, 1.85), (-.92, 5.6, 1.40), 24), ((-.86, 7.14, 2.4), (-.55, .9, .5), 23), ((-.86, 7.14, 2.5), (-.55, .9, .5), 23)], [_bm] + _r, _z4),  # nah, dann hoch: die Schlange
})

"""Teil B, Kapitel 05 schlagloch (Kennungen b_sl...). 9.36 Uhr. Papas Auto steht bei AUTO_ORT (8.2, -1.2), Schnauze nach Westen, Fahrerseite und platter Reifen nach Sueden (zu uns).
Der Cafetisch (10, -.6) steckt sonst im Kofferraum, der Tisch (8, -3.4) steht vor dem Reifen: beide sind in diesem Kapitel weggeraeumt (nachher stehen sie wieder).
_sl5('leer') = Platz ohne Auto (das fahrende Auto kommt als Bildfolge aus ep13-ein-klo/teile, gerechnet von teile/auto_bilder.py), 'ganz' = Reifen heil, 'platt' = wie zustand(auto=True), 'klappe' = dazu Heckklappe offen."""
_SL5 = {}
globals().update({n: zustand.__globals__[n] for n in 'bpy math mat ball box tube gruppe BEWEGT AUTO AUTO_ORT Vector _auto'.split()})   # hier gilt von selbst nur zustand


def _sl5(art, uhr=9.6):
    Z = zustand(uhr, auto=art in ('platt', 'klappe'))['vorher']

    def tische():
        if 'tische' not in _SL5:
            _SL5['tische'] = L = []
            for o in bpy.context.scene.objects:
                if o.type in ('MESH', 'CURVE'):
                    B = [o.matrix_world @ Vector(c) for c in o.bound_box]; q = [(min(v[i] for v in B), max(v[i] for v in B)) for i in range(2)]
                    if any(x - 1.15 < q[0][0] and q[0][1] < x + 1.15 and y - .6 < q[1][0] and q[1][1] < y + .6 for x, y in ((10.0, -.6), (8.0, -3.4))) and o.parent is not AUTO:
                        L.append(o)
        return _SL5['tische']

    def vor():
        bpy.context.view_layer.update(); Z()
        for o in tische():
            o.hide_render = True
        neu = set(bpy.data.objects)
        if art == 'ganz':
            e = gruppe('auto_b05', AUTO_ORT, lambda: _auto(False)); e.rotation_euler = (0, 0, math.radians(200))
        if art == 'klappe':
            e = gruppe('auto_b05', AUTO_ORT, _klappe5); e.rotation_euler = AUTO.rotation_euler
        if art != 'leer':
            _muttern5(BEWEGT.get('auto_b05', AUTO), art != 'ganz')
        if art != 'leer':
            _SL5['lack'] = _lack5(BEWEGT.get('auto_b05', AUTO) if art == 'ganz' else AUTO)
        _SL5['neu'] = set(bpy.data.objects) - neu; bpy.context.view_layer.update()

    def nach():
        for o, me in _SL5.pop('lack', ()):                                    # AUTO wieder wie in klomarkt.py
            o.data = me; [o.modifiers.remove(m) for m in list(o.modifiers) if m.name == 'WN5']
        for o in list(_SL5.pop('neu', ())):
            bpy.data.objects.remove(o)
        BEWEGT.pop('auto_b05', None)
        for o in tische():
            o.hide_render = False
        zustand()['vorher']()
    return {'vorher': vor, 'nachher': nach}


def _lack5(auto):
    """Karosserie aufhuebschen, ohne klomarkt.py zu aendern: Innenraum ausgehoehlt (dunkel, statt tuerkiser Platte bis zum Hals) und nach Winkel glatt schattiert (keine weissen Dreiecke auf den Fasen). Gibt [(Objekt, altes Netz)] zurueck."""
    alt = []
    for o in auto.children:
        if o.type != 'MESH' or not o.data.vertices:
            continue
        a, b = [[f(v.co[i] for v in o.data.vertices) for i in range(3)] for f in (min, max)]
        if b[0] - a[0] < 1.2 or b[1] - a[1] < 1.2 or b[2] - a[2] < .1:
            continue
        neu = o.data.copy()
        if b[2] - a[2] > .5:                                                   # der Aufbau: Loch zwischen den Tueren
            q = bpy.data.objects.new('q5', neu); w = box(-.27, 0, .75, 1.86, 1.30, .60, mat('#2f2c3a', .95), 0); w.parent = None
            bpy.context.scene.collection.objects.link(q); m = q.modifiers.new('B', 'BOOLEAN'); m.object, m.operation, m.solver, m.material_mode = w, 'DIFFERENCE', 'EXACT', 'TRANSFER'
            bpy.context.view_layer.update(); neu = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(q); bpy.data.objects.remove(w)
        neu.polygons.foreach_set('use_smooth', [True] * len(neu.polygons)); neu.set_sharp_from_angle(angle=math.radians(50))
        alt.append((o, o.data)); o.data = neu; m = o.modifiers.new('WN5', 'WEIGHTED_NORMAL'); m.keep_sharp, m.weight = True, 100
    assert len(alt) >= 2, len(alt)
    return alt


def _muttern5(auto, platt=True):
    """Fuenf dunkle Radmuttern je Radkappe, damit man sieht, dass sich die Raeder drehen. Gibt {(vorn, seite): [Kugeln]} zurueck."""
    R, m = {}, mat('#59606e', .5)
    for x, v in ((-1.02, 0), (1.04, 1)):
        for s_ in (-1, 1):
            R[v, s_] = L = []; z = .31 - (.075 if platt and v and s_ > 0 else 0)
            for i in range(5):
                a = i / 5 * 6.283 + .3; o = ball(0, 0, 0, .021, m, (1, .6, 1), sub=2); o.location = (x + math.cos(a) * .1, s_ * .833, z + math.sin(a) * .1); o.parent = auto; L.append(o)
    return R


def _klappe5():
    """Heckklappe, hochgestellt: haengt am hinteren Dachrand (lokal x -1.02, z 1.40)."""
    la, ch = mat('#6fb7c9', .28, .1), mat('#d5dde4', .25, .8); w = math.radians(58); P = lambda u, y: (-1.02 - u * math.cos(w), y, 1.42 + u * math.sin(w))
    tube([P(0, -.56), P(.62, -.60), P(.62, .60), P(0, .56)], .036, la, True); tube([P(.40, -.59), P(.40, .59)], .03, la); tube([P(.60, -.12), P(.66, 0), P(.60, .12)], .014, ch)
    o = box(0, 0, 0, .24, 1.16, .05, la, .02); o.location = P(.52, 0); o.rotation_euler = (0, w, 0)
    for s_ in (-1,):                                                           # Daempfer nur auf der abgewandten Seite, sonst laeuft er durchs Gesicht
        tube([(-1.22, s_ * .58, 1.06), P(.34, s_ * .58)], .010, ch)


_pf, _pt = (8.72, -1.39, .1, 1.35, 200, _B), (8.1, -2.75, 0, 1.78, 130, _B)                          # Puppen: Papa am Steuer, Papa am Reifen
F.update({
    'b_slauto': ([((6.7, -5.2, 1.45), (8.1, -1.55, .95), 30), ((7.35, -4.0, 1.38), (8.2, -1.4, 1.06), 30)], [_pf], _sl5('ganz')),                 # Z1/2 Papa sitzt schon im Auto
    'b_slweg': ([((6.2, -5.8, 1.35), (8.0, -1.4, .95), 27), ((6.2, -5.8, 1.4), (6.2, -1.2, 1.5), 27), ((6.2, -5.75, 1.45), (4.9, .5, 2.7), 28), ((6.2, -5.7, 1.5), (3.0, 3.2, 5.2), 33), ((6.2, -5.6, 1.6), (0, 7.79, 9.05), 46)], [], {**_sl5('leer'), 'flicken': 5}),   # faehrt links hinaus, Blick hoch zur Turmuhr
    'b_slda': ([((7.0, -5.5, 1.2), (9.0, -.9, .85), 30), ((6.9, -5.3, 1.15), (8.5, -1.2, .8), 30)], [], _sl5('leer')),                              # rollt von rechts herein
    'b_slrad': ([((6.45, -4.0, .36), (7.60, -2.1, .17), 35), ((6.5, -3.9, .34), (7.56, -2.1, .16), 36)], [], _sl5('leer')),                       # der platte Reifen, ganz unten
    'b_slseite': ([((7.6, -4.7, 1.42), (8.2, -1.6, .95), 30), ((7.72, -4.36, 1.41), (8.32, -1.6, .98), 30)], [_pf], _sl5('platt')),                   # sitzt sehr gerade
    'b_slsagt': ([((7.95, -3.15, 1.26), (8.6, -1.5, 1.14), 32), ((8.02, -2.95, 1.26), (8.62, -1.5, 1.15), 32)], [_pf], _sl5('platt')),
    'b_slvorn': ([((6.0, -1.25, 1.36), (8.6, -1.36, 1.12), 38), ((6.3, -1.27, 1.34), (8.65, -1.37, 1.15), 41)], [_pf], _sl5('platt')),               # von vorn durch die Scheibe
    'b_slauge': ([((7.97, -2.63, 1.25), (8.46, -1.48, 1.195), 95), ((7.99, -2.58, 1.25), (8.46, -1.48, 1.195), 112)], [_pf], _sl5('platt')),            # nur die Augen
    'b_sldu': ([((1.75, 5.35, 1.38), (-.10, 6.72, 1.16), 30), ((1.62, 5.45, 1.38), (-.08, 6.72, 1.18), 31)], [_du], _sl5('platt')),                     # DU ruft von der Tuer hinueber
    'b_slbm': ([((-.30, 4.65, 1.42), (-.50, 6.4, 1.2), 32), ((-.38, 4.8, 1.42), (-.56, 6.4, 1.24), 32)], [_du, _bm], _sl5('platt')),
    'b_slheck': ([((8.5, -4.6, 1.42), (9.55, -.8, 1.0), 30), ((8.65, -4.2, 1.42), (9.6, -.8, 1.02), 30)], [(10.2, -.6, 0, 1.78, 200, _B)], _sl5('klappe')),
    'b_slbueck': ([((5.6, -4.85, .55), (7.9, -2.78, .63), 26.5), ((5.75, -4.72, .62), (8.03, -2.63, .70), 26.5)], [_pt], _sl5('klappe')),                      # von unten, der Reifen und Papa
    'b_slsteht': ([((6.45, -5.55, 1.3), (7.7, -2.5, .86), 26.5), ((6.55, -5.4, 1.32), (7.75, -2.5, .87), 26.5)], [_pt], _sl5('klappe')),                   # letztes Bild
})

"""Teil B, Kapitel 06 baecker (Kennungen b_ba...): 10 Uhr, Papas Auto steht auf dem Platz. Baecker lehnt noerdlich am Brunnenrand (-.2, -.93), getrunken wird von Nordosten, Blick zur Tuer; die Schlange laeuft auf drei Seiten hinter ihm herum."""
_z6 = zustand(10, auto=True)
_bk, _ju, _be = (-.2, -.93, 0, 1.72, 95, '#f2dcb4'), (-.2, .4, 0, 1.45, -80, '#d86a5a'), (-.45, 6.6, 0, 1.55, 60, '#c78ab0')
F.update({
    'b_ba_uhr': ([((-1.2, -1.2, 2.0), (.15, 8, 4.95), 20), ((-1.0, -.8, 1.95), (.15, 8, 5.1), 20)], [_du, _bm] + _r, _z6),
    'b_ba_geld': ([((.0, 7.42, 1.36), (.0, 6.3, 1.18), 27), ((-.02, 7.28, 1.34), (.0, 6.3, 1.2), 27)], [_du, _be] + _r, _z6),
    'b_ba_zwei': ([((-.2, 7.46, 1.44), (-.20, 6.4, 1.14), 21.5), ((-.24, 7.44, 1.40), (-.22, 6.4, 1.15), 22)], [_du, _be] + _r, _z6),
    'b_ba_zehn': ([((-3.4, -9.0, 6.2), (.2, 4.5, 3.3), 20), ((-2.8, -8.0, 5.6), (.2, 4.5, 3.3), 20)], _r, _z6),
    'b_ba_reihe': ([((-2.0, 4.1, 1.35), (1.0, 3.8, 1.08), 30), ((-1.9, 3.2, 1.35), (1.1, 2.8, 1.08), 30), ((-1.8, 2.3, 1.35), (1.2, 1.8, 1.08), 30)], _r, _z6),
    'b_ba_frage': ([((-1.2, .85, 1.38), (.45, 1.70, 1.14), 31), ((-.95, 1.05, 1.36), (.45, 1.66, 1.16), 31)], _r, _z6),
    'b_ba_weit': ([((-.75, 3.2, 1.85), (-.1, -2.0, 1.1), 28), ((-.6, 1.9, 1.75), (-.1, -2.0, 1.12), 28)], [_bk], _z6),
    'b_ba_halb': ([((-1.0, 1.25, 1.5), (-.02, -1.4, 1.14), 30), ((-.7, .95, 1.48), (-.02, -1.4, 1.16), 30)], [_bk], _z6),
    'b_ba_glas': ([((-.6, .15, 1.25), (-.30, -.95, 1.12), 29), ((-.5, .05, 1.25), (-.33, -.95, 1.12), 29)], [_bk], _z6),
    'b_ba_rede': ([((-1.25, .95, 1.5), (-.02, -1.2, 1.10), 30), ((-1.12, .78, 1.48), (-.04, -1.2, 1.12), 30)], [_bk], _z6),
    'b_ba_schulter': ([((-1.75, .95, 1.5), (-.10, -.60, 1.02), 27), ((-1.62, .82, 1.5), (-.10, -.62, 1.04), 27)], [_bk, _ju], _z6),
    'b_ba_jule': ([((-.80, -1.0, 1.36), (-.12, .75, 1.10), 32), ((-.70, -.80, 1.34), (-.13, .75, 1.12), 32)], [_ju, _du], _z6),
    'b_ba_auf': ([((-.55, .25, 1.5), (-.2, -1.0, 1.3), 34), ((-.5, .1, 1.5), (-.2, -1.0, 1.32), 34)], [_bk], _z6),
    'b_ba_zeiger': ([((-.7, 4.7, 8.5), (0, 7.79, 9.15), 32), ((-.2, 5.1, 8.8), (0, 7.79, 9.15), 32)], [], _z6),
    'b_ba_minuten': ([((.35, 5.2, 9.3), (-.05, 7.79, 9.5), 38), ((.12, 5.6, 9.4), (-.05, 7.79, 9.55), 38)], [], _z6),
    'b_ba_rein': ([((-.55, 2.75, 1.6), (-.52, 7.5, 1.35), 28), ((-.50, 3.2, 1.57), (-.64, 7.5, 1.33), 27)], [_du, _bm], _z6),
    'b_ba_trinkt': ([((.95, .65, 1.60), (-.60, -1.1, 1.18), 31), ((.85, .50, 1.60), (-.62, -1.1, 1.20), 32)], [_bk], _z6),
    'b_ba_schluck': ([((.66, .16, 1.66), (-.66, -1.0, 1.16), 35), ((.84, .32, 2.02), (-.86, -1.1, 1.22), 31)], [_bk], _z6),
})
