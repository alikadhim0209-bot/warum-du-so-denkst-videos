"""Kamerafahrten im Garten der Folge 2 (Teil B). Jede Ansicht (tag, nacht, morgen) hat dieselbe Geometrie, morgens ist die Gartenhaustuer offen."""
def L(id, *P, **k):
    fahrt('e2b_garten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 1, **k})


if ANSICHT == 'nacht':
    L('e2b_n1', ((-.2, -9.6, 2.3), (-.9, 4, 2.6), 25), ((.9, -9.0, 2.1), (.6, 4, 2.7), 25), flicken=4 if '--final' in sys.argv else 2)                 # Totale ueber den Garten
    L('e2b_n2', ((3.0, 1.6, 2.55), (4.5, 6.5, 3.62), 30), ((3.35, 2.5, 2.75), (4.5, 6.5, 3.68), 30))         # Quasts Fenster, leicht von unten
    L('e2b_n3', ((1.75, 3.4, 3.65), (4.55, 6.5, 3.62), 32), ((2.15, 3.35, 3.65), (4.6, 6.5, 3.62), 32))      # seitlich halbnah
    # ---------- Kapitel "schnarchen" (Plan) ----------
    L('sn2', ((-.2, -1.5, 1.15), (1.7, 3.6, 1.05), 30), ((.5, -1.4, 1.15), (1.8, 3.6, 1.05), 30))            # Rasen halbnah, tief
    L('sn3', ((2.75, 4.2, 3.75), (4.5, 6.6, 3.72), 33))                                                     # Quast nah (steht)
if ANSICHT == 'morgen':
    L('sn6', ((1.3, -3.6, 1.75), (-2.0, 2.8, 1.15), 28), ((.7, -2.9, 1.65), (-2.1, 2.8, 1.15), 28))         # ueber Schultern zum Gartenhaus
    L('sn8', ((-2.0, -.3, 1.5), (.9, .6, 1.35), 30))                                                        # Zuhoerer (steht)
    L('e2b_m1', ((-.75, -1.7, 1.45), (-2.85, 2.3, 1.3), 30), ((-1.25, -1.3, 1.42), (-2.9, 2.3, 1.28), 30))    # Gartenhaustuer
if ANSICHT == 'tag':
    L('e2b_t1', ((-1.15, 1.6, 1.5), (3.25, 4.45, 1.32), 31), ((-.7, 1.9, 1.48), (3.3, 4.5, 1.32), 31))         # Hecke
