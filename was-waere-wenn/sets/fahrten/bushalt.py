"""Kamerafahrten bushalt (Version 2)."""

# ---------- Folge 4 (ep04-strasse) ----------
def Q4(id, *S, **k):
    fahrt('bushalt', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
_W4 = sys.argv[sys.argv.index('--fahrt') + 1]
if ANSICHT == 'b':
    Q4('sh1', ((-2.6, -4.6, 1.5), (.9, .5, 1.05), 27), ((-1.7, -4.8, 1.45), (.9, .5, 1.05), 27))        # Kinder links, Erwachsene rechts
    Q4('sh2', ((.7, -2.2, 1.35), (2.3, 1.3, 1.1), 28), ((1.1, -2.3, 1.3), (2.3, 1.3, 1.1), 28))          # Bank mit den Zeitungen
    Q4('sh3', ((2.2, -2.4, 1.4), (.2, .4, 1.15), 29), ((1.8, -2.5, 1.38), (.2, .4, 1.15), 29))            # DU und Lehrerin
# ---------- Folge 12, Kapitel 14 (Teil D): der Dienstag ----------
if ANSICHT == 'b' and _W4.startswith('e12d'):
    Q4('e12d_h1', ((-.1, -2.75, 1.45), (.55, .6, 1.38), 26), ((.3, -2.55, 1.42), (.6, .6, 1.4), 26))
