"""Fahrten am Ortsschild (Folge 3)."""
def Q(id, *S, **k):
    fahrt('ortsschild', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 6 if '--final' in sys.argv else 3, **k})
Q('stadt', ((1.9, -3.6, 1.45), (-1.0, 6, 1.75), 26), ((1.0, -3.7, 1.45), (-1.0, 6, 1.75), 26))      # Schild, dahinter die Stadt
Q('nah', ((.9, -1.6, 1.4), (-1.3, 5, 1.45), 30), ((.5, -1.5, 1.4), (-1.3, 5, 1.45), 30))
Q('weide', ((-1.9, 1.0, 1.4), (1.6, -9, 1.35), 27), ((-1.2, .9, 1.4), (1.6, -9, 1.35), 27))         # Gegenseite: die Kuh
Q('weit', ((-5.0, -7.2, 1.0), (1.2, 4, 2.0), 23), ((-4.0, -7.4, 1.0), (1.2, 4, 2.0), 23))
