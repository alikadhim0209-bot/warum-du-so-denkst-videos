"""Kamerafahrten im Garten (Version 2). Achtung: je Ansicht (a, b, c) baut garten.py eine eigene Kulisse."""
if ANSICHT == 'a':
    # seitlich an der Feier entlang, leicht schraeg
    fahrt('garten', 'f1', [{'pos': (-2.6, -4.6, 1.7), 'ziel': (.5, .6, 1.15), 'linse': 28}, {'pos': (-1.5, -4.7, 1.6), 'ziel': (.6, .6, 1.15), 'linse': 28}])
    # ---------- Kapitel "opa" (shots3d/03_opa.js) ----------
    def L(id, *P, **k):
        fahrt('garten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 0, **k})
    L('p1', ((-1.6, -3.7, 2.2), (.85, 1.9, .9), 31), ((-1.25, -3.3, 2.05), (.85, 1.9, .9), 31))        # von oben ueber Opas Schulter zur Tafel
    L('p2', ((-.9, -3.5, .85), (.45, -.2, 1.2), 29), ((-.4, -3.55, .85), (.5, -.2, 1.2), 29))         # tief, seitlich
    L('p3', ((-.95, -2.5, 1.46), (.36, -.1, 1.17), 32), ((-.75, -2.4, 1.44), (.38, -.1, 1.17), 32))      # ueber Opas Schulter auf die Nachbarin
    L('p4', ((1.55, -2.35, 1.5), (.05, -.2, 1.18), 31), ((1.35, -2.1, 1.44), (.05, -.2, 1.18), 31))    # Opa nah
    L('p5', ((.42, -2.75, 1.22), (1.22, .1, 1.16), 36), ((.32, -2.7, 1.2), (.38, -.3, 1.12), 36), ((.22, -2.6, 1.18), (-.36, -.65, 1.06), 36))   # Schwenk: Nachbarin -> Opa
