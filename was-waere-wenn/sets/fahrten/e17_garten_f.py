"""Fahrten e17_garten, Teil F (Kapitel 01 bis 06)."""
_pm = P(POMMES, -1.0, -5.25)
if ANSICHT == 'g':
    # 01: Sturm an der Leine, Pommes auf der Socke, DU oben am Fenster
    _F('f_sturm', *zug((2.6, -8.2, .75), (-1.4, -3.6, 1.35), (1.5, -7.6, .85), (-1.5, -3.6, 1.4), 26, 2), puppen=[P(MAMA, -1.5, -4.6), _pm])
    _F('f_pommes', *zug((-.15, -7.3, .34), (-1.05, -5.2, .38), (-.45, -6.75, .30), (-1.05, -5.2, .34), 32, 2), puppen=[_pm])
    _F('f_duoben', *zug((-1.35, -3.5, 4.55), (-2.3, .3, 4.95), (-1.7, -2.6, 4.7), (-2.3, .3, 4.98), 32, 2), puppen=[P(DU, -2.3, .45, 3.95)])
    _F('f_laken', *zug((1.9, -8.0, 1.0), (-1.5, -3.8, 1.5), (1.1, -7.2, 1.1), (-1.6, -3.8, 1.45), 27, 2), puppen=[P(MAMA, -1.5, -4.6), _pm])
    _F('f_ponah', *zug((-.75, -6.75, .36), (-1.03, -5.2, .33), (-.86, -6.25, .34), (-1.03, -5.2, .33), 36, 2), puppen=[_pm])
if ANSICHT == 't':
    # 01 Z7: hinter DU, die ganze Stadt auf der Wiese, hinten Haus und Apfelbaum
    _F('f_bettel', *zug((1.0, -42.6, .8), (.2, -30, 2.1), (.7, -41.3, .95), (.1, -30, 2.2), 24, 2), puppen=[P(DU, 0, -38)] + [P(MAMA, x, -34) for x in (-6, -3, 3, 6)], vorher=lambda: hundert('weg'))
    _F('f_schuld', *zug((.55, -38.4, 1.3), (-.1, -34, 1.42), (.2, -37.6, 1.32), (-.1, -34, 1.45), 30, 2), puppen=[P(MAMA, x, -34) for x in (-1.0, 0, 1.0)], vorher=lambda: hundert('weg'))
if ANSICHT == 'g':
    # 02 Z8: DU grinst in den Himmel. 03 Z2: DU auf der Stufe, Pommes in der Tuer. DU sitzt (0, -1.25), Fuesse auf dem Rasen bei y -1.75
    _F('f_himmel', *zug((.75, -4.6, 1.05), (.05, -1.2, 1.35), (.45, -3.6, .98), (.05, -1.2, 1.42), 32, 2), puppen=[P(DU, 0, -2.0)])
    _F('f_trotzdem', *zug((2.9, -4.7, 1.25), (.05, -.8, .85), (1.55, -3.35, .72), (-.05, -1.45, .55), 30, 4), puppen=[P(DU, -.3, -1.0, .06, 'sitz'), P(POMMES, .1, .1, .17)], vorher=lambda: tuer(True))
    _F('f_schuh', *zug((1.05, -3.2, .42), (-.1, -1.65, .33), (.7, -2.75, .38), (-.12, -1.65, .32), 34, 2), puppen=[P(DU, -.3, -1.0, .06, 'sitz')], vorher=lambda: tuer(True))
    # 05: die Wolke ueber dem Apfelbaum. steig = vom Zaun hinauf, blank = Blank vor dem Baum, abend siehe m
    _F('f_steig', *zug((3.4, -7.0, 1.35), (8.0, -4.6, 1.2), (5.2, -7.4, 2.1), (11.8, -5.0, 4.3), 26, 4), puppen=[P(WIELAND, 9.4, -4.4)])
    _F('f_wolke', *zug((9.0, -9.6, 1.6), (12, -5, 4.6), (10.1, -9.2, 1.9), (12, -5, 5.1), 30, 2), puppen=[])
    _F('f_blank', *zug((7.4, -7.7, 1.35), (9.7, -4.8, 1.85), (7.9, -7.2, 1.35), (9.8, -4.8, 2.0), 25, 2), puppen=[P((1.84, '#3f86a8'), 9.4, -5.0)])
    _F('f_igel', *zug((1.2, -7.9, 1.35), (4.0, -4.2, 1.15), (2.0, -7.2, 1.32), (4.1, -4.2, 1.2), 27, 2), puppen=[P(DU, 3.2, -4.4), P((1.78, '#d8533f'), 4.6, -4.0)])
if ANSICHT == 'm':
    _F('f_abend', *zug((3.3, -14.2, 2.0), (4.4, 0, 3.6), (3.1, -13.6, 2.0), (4.5, 0, 3.7), 21, 2), puppen=[P(DU, -2.3, .45, 3.95)])
    _F('f_haus', *zug((5.0, -22.5, 2.2), (6.0, 0, 5.2), (5.0, -20.5, 2.0), (6.2, 0, 5.6), 21, 2), puppen=[])
if ANSICHT == 't':
    # 06: Tonnen, Super, Zaungespraech
    _F('f_klopf', *zug((14.0, -6.6, 1.35), (16.7, -5.0, 1.0), (14.5, -5.4, 1.3), (16.7, -4.7, 1.05), 27, 3), puppen=[P(WIELAND, 15.75, -4.9), P(DU, 15.3, -3.8)])
    _F('f_super', *zug((9.6, -.7, 1.15), (11.6, -4.0, 1.75), (10.0, -1.3, 1.12), (11.7, -4.4, 2.1), 24, 2), puppen=[P(DU, 10.6, -2.9), P(WIELAND, 11.9, -3.2)])
    _F('f_zaunrede', *zug((7.6, -8.2, 1.55), (5.4, -3.2, 1.85), (7.0, -7.4, 1.5), (5.2, -3.2, 1.9), 25, 2), puppen=[P(MAMA, 5.2, -4.0), P(WIELAND, 6.9, -3.9)])
    _F('f_fensterdu', *zug((-.7, -3.6, 4.5), (-2.3, .3, 4.95), (-1.3, -2.8, 4.7), (-2.3, .3, 4.98), 34, 2), puppen=[P(DU, -2.3, .45, 3.95)])
