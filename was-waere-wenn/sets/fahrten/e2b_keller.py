"""Kamerafahrten im Keller (Folge 2, Teil B). Stapel x -1,05..1,05, y -0,05..0,92, Kopf von DU links bei (-1.4, .1, .1)."""
if ANSICHT == 'nacht':
    F_K = 4 if '--final' in sys.argv else 1
    # c1 langsam seitlich heran
    fahrt('e2b_keller', 'e2b_c1', [{'pos': (-1.7, -3.2, 1.15), 'ziel': (-.2, .3, .72), 'linse': 28}, {'pos': (-1.5, -2.2, .85), 'ziel': (-.75, .3, .52), 'linse': 28}], flicken=F_K)
    # c2 steht: Halbtotale mit Treppe rechts (Regieplan katzen S1)
    fahrt('e2b_keller', 'e2b_c2', [{'pos': (-1.0, -3.6, 1.35), 'ziel': (.75, .4, .92), 'linse': 27}])
    # c3 vom Gesicht zurueck in die Totale (Regieplan katzen S2/S3)
    fahrt('e2b_keller', 'e2b_c3', [{'pos': (-2.05, -1.75, .62), 'ziel': (-1.3, .15, .42), 'linse': 32}, {'pos': (-1.6, -2.7, .95), 'ziel': (-.75, .3, .55), 'linse': 29}, {'pos': (-.9, -3.7, 1.3), 'ziel': (-.1, .5, .74), 'linse': 26}], flicken=F_K)
