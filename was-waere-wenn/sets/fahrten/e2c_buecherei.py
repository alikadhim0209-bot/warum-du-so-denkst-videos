"""Kamerafahrten Schulbuecherei (Folge 2, Kapitel "null"), Kennung e2c_buch1..3."""
def _B(id, *S, **k):
    fahrt('e2c_buecherei', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 5 if '--final' in sys.argv else 0, **k})


if ANSICHT == 'a':
    _B('e2c_buch1', ((-2.75, -1.95, 1.52), (.35, .85, .95), 27), ((-2.2, -2.05, 1.46), (.3, .85, .95), 27))          # Totale schraeg am Tisch entlang
    _B('e2c_buch2', ((1.95, -1.5, 1.36), (-.05, 1.0, 1.02), 32), ((1.7, -1.35, 1.32), (-.05, 1.0, 1.02), 32))        # Halbnah auf die Plaetze hinter dem Tisch
    _B('e2c_buch3', ((-1.9, 2.05, 1.5), (.45, -.7, .98), 27), ((-1.6, 2.1, 1.45), (.45, -.7, .98), 27))              # Gegenrichtung: ueber den Tisch zu Ausleihe und Tuer
