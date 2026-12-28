"""Kamerafahrten ziegelei (Folge 2)."""
def Q(id, *S, **k):
    fahrt('ziegelei', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 6 if '--final' in sys.argv else 3, **k})
Q('a1', ((-3.6, -5.2, 1.35), (.2, 12, 5.6), 23), ((-2.6, -5.0, 1.3), (.2, 12, 5.6), 23))      # Schornstein ueber allem
Q('a2', ((-2.2, -2.7, 1.45), (.35, .6, 1.2), 28), ((-1.6, -2.8, 1.4), (.35, .6, 1.2), 28))      # Dreiergruppe
Q('a3', ((1.7, -2.0, 1.4), (-.3, .3, 1.28), 32))                                           # Gegenseite nah
Q('a4', ((-1.3, 4.6, 1.5), (.2, 0, 1.1), 27))                                              # zurueck: Publikum hinter DU
Q('a5', ((-7, -8.5, 6.2), (.5, 30, 3.5), 26))                                              # Totale von oben
