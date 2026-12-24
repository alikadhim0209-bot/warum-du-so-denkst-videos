"""Kamerafahrten bahnsteig (Folge 2)."""
def Q(id, *S, **k):
    fahrt('bahnsteig', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 6 if '--final' in sys.argv else 3, **k})
Q('a1', ((-3.4, -3.6, 1.5), (.3, .6, 1.15), 27), ((-2.7, -3.8, 1.45), (.3, .6, 1.15), 27))      # Gleis 2, Leute warten
Q('a2', ((1.5, -2.2, 1.3), (-.1, .1, 1.15), 30))                                             # DU nah
