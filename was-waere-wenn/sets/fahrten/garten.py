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
# ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
if ANSICHT == 'c' and any(_w.startswith('e2') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN2 = '--final' in sys.argv; bpy.context.view_layer.update()

    def Z(id, *S, **k):
        fahrt('garten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN2 else 0, 'samples': 6 if _FIN2 else 3, **k})
    Z('e2s1', ((.9, -3.6, 1.55), (-1.3, 2.0, 1.05), 28), ((.4, -3.7, 1.5), (-1.3, 2.0, 1.05), 28))    # Gartenhaus
    Z('e2s2', ((-.1, -.35, 1.35), (-1.5, 2.0, 1.1), 32))                               # an der Tuer
    if 'e2h' in sys.argv[sys.argv.index('--fahrt') + 1]:                                # Hecke zu Herrn Quast, quer durch den Garten
        hedge(-7, 1.05, 7, 1.05, 1.2, .7, '#4d9a3a')
        Z('e2h1', ((-1.5, -2.7, 1.55), (.1, 1.0, 1.2), 28), ((-.95, -2.75, 1.5), (.1, 1.0, 1.22), 28))   # beide
        Z('e2h2', ((-.95, -1.0, 1.52), (.42, 1.5, 1.42), 31))                          # Quast
        Z('e2h3', ((1.35, .55, 1.62), (-.35, -.35, 1.15), 31))                         # DU
        Z('e2h4', ((.1, -.55, 1.5), (.45, 1.5, 1.45), 36))                             # Quast nah
