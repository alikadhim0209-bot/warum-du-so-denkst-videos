"""Kamerafahrten Bahnsteig bei Nacht (Folge 6)."""
def Q(id, *S, **k):
    if id in sys.argv[sys.argv.index('--fahrt') + 1].split(',') or 'alle' in sys.argv:
        fahrt('e6_bahnhof', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if '--final' in sys.argv else 0, 'samples': 10 if '--final' in sys.argv else 5, **k})
Q('n_tot', ((-6.5, -5.5, 1.8), (.5, .6, 1.3), 26))
Q('n_nah', ((1.5, -2.2, 1.15), (-.1, .1, .95), 32), ((1.3, -2.2, 1.15), (-.1, .1, .95), 32))
Q('n_prof', ((-2.2, -.3, 1.05), (0, .1, .9), 35))
