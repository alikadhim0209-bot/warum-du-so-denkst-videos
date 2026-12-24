"""Kamerafahrten Laufbahn Sportfest (Folge 2, Teil B). Laeufer knien bei x -.55, y .55 + 1.1 * i, Blick +x. DU auf dem Podest (PX, PY, PZ)."""
if ANSICHT == 'tag':
    def L(id, *P, **k):
        fahrt('e2b_sportplatz', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 1 if '--final' in sys.argv else 0, 'exposure': 0, **k})
    L('e2b_s1', ((3.9, -2.5, .62), (-.7, 3.7, .92), 28), ((3.2, -2.1, .7), (-.8, 3.7, .95), 28))          # Reihe der Laeufer schraeg von vorn, tief
    L('e2b_s2', ((.35, 2.15, 2.2), (-1.72, 4.4, 1.86), 32), ((.1, 2.45, 2.18), (-1.74, 4.4, 1.92), 32))   # Halbnah auf DU am Podest
    L('e2b_s3', ((4.6, -7.6, 6.2), (.9, 4.4, .3), 28), ((5.2, -9.4, 7.3), (1.0, 4.4, .3), 28))          # hohe Totale, zieht zurueck
    L('e2b_s4', ((1.25, -3.2, 1.3), (-.5, 4.6, 1.12), 28), ((.7, -3.0, 1.35), (-.55, 4.6, 1.12), 28))      # entlang der Startlinie
    L('e2b_s5', ((-5.0, 5.9, 2.6), (2.0, 4.1, 1.05), 28), ((-4.4, 5.7, 2.5), (2.2, 4.1, 1.05), 28))        # ueber DUs Schulter auf Laeufer und Ziel
