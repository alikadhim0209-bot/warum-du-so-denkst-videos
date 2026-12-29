# Fahrten 08 wind (Teil G), nur Ansicht f. Regel fuer die Kamera: Sobald Wind weht, schaut sie nach -x (Westen). Dann weht +y im Bild immer nach RECHTS, genau wie in H.laune('wind').
# Loeschfahrzeug = Bauteil aus sets/e15_wache.py (Folge 15). Mitte (-10.4, -53.6), Front zum Feuer (+x). Fuer andere Kapitel: vorher=_lf, sobald dieser Block geladen ist.
if ANSICHT == 'f':
    _DU8, _FW8, _LF8 = (-17.0, -47.0), (-5.6, -52.2), (-10.4, -53.6)
    _lfobj = []

    def _lf():
        """stellt das Loeschfahrzeug aus Folge 15 auf die Wiese (einmal bauen)"""
        if _lfobj:
            return
        s = open(os.path.join(ROOT, 'sets', 'e15_wache.py'), encoding='utf-8').read()
        g = {'__file__': os.path.join(ROOT, 'sets', 'e15_wache.py'), '__name__': 'wache'}
        exec(compile(s[:s.index('# ================================================================ Halle')], 'e15_wache.py', 'exec'), g)
        _lfobj.append(bau(lambda: g['loeschfahrzeug'](.25), *_LF8, H(*_LF8) - .02, 6))

    _g8 = partial(_F, vorher=_lf)
    _ring = [P(MAMA, _DU8[0] + 4.4 * math.cos(math.radians(a)), _DU8[1] + 4.4 * math.sin(math.radians(a))) for a in range(200, 380, 24)]
    _du = P(DU, *_DU8)
    # Z1 tief: Gras vor der verkohlten Null, Blick nach Westsuedwest
    _g8('g08_funke', *zug((5.4, -37.7, .30), (3.5, -44, .95), (4.9, -38.1, .24), (3.3, -44, .85), 28, 3))
    # Z2 weit: Feuerwehr ist da, vorn zwei Zuschauer, die sich umdrehen
    _g8('g08_wagen', *zug((2.6, -63.6, 1.5), (-6.0, -52, 1.6), (.9, -61.6, 1.55), (-5.4, -52, 1.55), 27, 3), puppen=[P(MAMA, *_FW8), P(WIELAND, -4.9, -58.9), P(SOMMER, 1.3, -57.6)])
    # Z2 halb: der Schlauch
    _g8('g08_schlauch', *zug((-2.3, -56.6, 1.25), (-5.0, -52, 1.12), (-2.7, -56.0, 1.2), (-4.8, -52, 1.05), 30, 3), puppen=[P(MAMA, *_FW8), (-3.9, -51.4, 0, .22, '#5fae3a', 'steh')])
    # Z3 tief: der Frosch; Z3 nah: der Blick ins Rohr
    _g8('g08_frosch', *zug((-4.75, -54.3, .30), (-4.55, -52.2, .36), (-4.55, -53.75, .26), (-4.45, -52.2, .3), 31, 3), puppen=[P(MAMA, *_FW8), (-4.3, -52.3, 0, .22, '#5fae3a', 'steh')])
    _g8('g08_rohr', *zug((-3.8, -54.4, 1.6), (-5.5, -52.2, 1.38), (-4.05, -54.05, 1.58), (-5.5, -52.2, 1.4), 38, 3), puppen=[P(MAMA, *_FW8)])
    # Z4 weit: vom Seil hinueber zu den Gaerten, Apfelbaum und Wolke
    _g8('g08_weg', *zug((-1.9, -58.6, 1.7), (6.2, -30, 3.6), (-1.3, -57.0, 1.75), (7.0, -30, 3.8), 29, 3), puppen=[P(MAMA, -2.2, -54.5)])
    # Z5, Z6, Z8 nah: DUs Gesicht von Osten
    _g8('g08_gesicht', *zug((-14.6, -47.9, 1.32), (-17, -46.95, 1.17), (-15.55, -47.55, 1.26), (-17, -46.97, 1.2), 36, 3), puppen=[_du])
    # Z5 tief: das Gras legt sich, dahinter haelt die Menge ihre Huete
    _g8('g08_gras', *zug((-5.6, -44.4, .42), (-13, -47.2, 1.0), (-6.3, -44.0, .5), (-13, -46.4, 1.05), 28, 3), puppen=[P(DU, x, y) for x, y in ((-10, -46), (-13, -48), (-12, -44), (-11, -49))])
    # Z6 tief und gross: das Feuer waechst, Blick nach Westen
    _g8('g08_feuer', *zug((9.6, -41.9, .4), (3.0, -41.2, 1.0), (8.6, -41.4, .36), (3.0, -40.6, 1.1), 27, 3))
    # Z6 weit: Rauch jagt von links (Brandfleck) nach rechts zu Zaun, Haus und Apfelbaum
    _g8('g08_rauch', *zug((28.4, -53.0, 8.4), (4.0, -29.0, 1.8), (26.8, -51.2, 7.8), (3.6, -28.0, 2.0), 24, 3))
    # Z8 sehr nah, schraeg von unten: DU sieht zu Papa hinauf
    _g8('g08_unten', *zug((-15.42, -45.95, .72), (-17, -47.0, 1.12), (-15.62, -46.08, .74), (-17, -47.0, 1.14), 33, 3), puppen=[_du])
    # Z7 halb: Papa gegen den Sturm, DU links im Bild
    _g8('g08_papa', *zug((-13.4, -45.5, 1.5), (-17.0, -45.45, 1.3), (-13.9, -45.5, 1.5), (-17.0, -45.45, 1.32), 32, 3), puppen=[_du, P(WIELAND, -16.9, -44.4)])
    # Z9 halb und nah: Frau Sommer kniet
    _g8('g08_knie', *zug((-13.2, -48.9, 1.1), (-17.0, -47.75, .95), (-13.8, -48.6, 1.08), (-17.0, -47.75, .95), 32, 3), puppen=[_du, P((1.25, '#ff8a3c'), -16.95, -48.6)])
    _g8('g08_bitte', *zug((-14.6, -46.95, 1.12), (-16.95, -48.55, 1.0), (-15.1, -47.3, 1.12), (-16.95, -48.55, 1.02), 37, 3), puppen=[_du, P((1.25, '#ff8a3c'), -16.95, -48.6)])
    # Z10 Kreis um DU: von hinten (Bild aus 01) ueber die Nordseite bis vor das Gesicht
    _g8('g08_kreis', *[((_DU8[0] + r * math.cos(math.radians(a)), _DU8[1] + r * math.sin(math.radians(a)), z), (_DU8[0] + .25 * math.cos(math.radians(a + 180)), _DU8[1] + .25 * math.sin(math.radians(a + 180)), 1.12), 25) for a, r, z in ((172, 2.3, .8), (148, 2.35, .85), (124, 2.4, .95), (100, 2.4, 1.05), (76, 2.4, 1.12), (52, 2.35, 1.18), (28, 2.2, 1.22), (4, 1.95, 1.25))], puppen=[_du, *_ring])
