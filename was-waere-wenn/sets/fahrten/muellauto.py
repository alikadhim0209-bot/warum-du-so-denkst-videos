"""Kamerafahrten muellauto (Version 2). Masse innen: x -2.6..2.6, Rueckwand y=1.1, vorn offen, Decke 2.3; Mulde (0,.25,.55).
Blick nach -y: vorher gegenseite() aufrufen (steht in sets/muellauto.py), Kamera dann bei y > -1.05 lassen."""
if ANSICHT == 'innen':
    # --- Probefahrten der Kulisse (Kulissenbauer) ---
    fahrt('muellauto', 'e4e_probe1', [{'pos': (.4, -2.75, 1.42), 'ziel': (.05, .5, .98), 'linse': 27}, {'pos': (-.05, -2.6, 1.38), 'ziel': (0, .5, .98), 'linse': 27}])
    fahrt('muellauto', 'e4e_probe2', [{'pos': (1.25, -1.75, 1.35), 'ziel': (-.75, .55, .85), 'linse': 30}, {'pos': (.95, -1.6, 1.3), 'ziel': (-.8, .55, .85), 'linse': 30}])
    # --- ab hier Kapitelfahrten (Kapitelbauer "papier") ---
    _f = lambda n, a, b=None, **q: fahrt('muellauto', 'e4e_p%d' % n, [dict(zip(('pos', 'ziel', 'linse'), k)) for k in ((a, b) if b else (a,))], **{'flicken': 4 if '--final' in sys.argv else 0, **q})
    _f(8, ((1.0, -2.75, 1.5), (-.1, .5, .98), 27), ((.05, -2.6, 1.4), (-.12, .5, .98), 27))        # Totale, seitlich vorbei
    _f(9, ((2.0, -1.75, 1.4), (-.25, .4, 1.05), 28), ((1.75, -1.75, 1.38), (-.3, .4, 1.05), 28))   # vom Fussende
    _f(10, ((.42, -1.8, 1.44), (-.7, .3, 1.17), 28), ((.22, -1.52, 1.42), (-.76, .3, 1.17), 29))   # Petersen, heran bis nah, Koepfe ganz im Bild
    _f(11, ((-1.32, -1.72, 1.72), (.0, .74, 1.34), 27), ((-1.14, -1.6, 1.67), (.02, .74, 1.34), 28)) # ueber Petersens Schulter auf DU
    _f(12, ((.3, -.85, 1.3), (.05, .35, .86), 40), ((.22, -.78, 1.28), (.05, .35, .86), 40))       # die Haende
