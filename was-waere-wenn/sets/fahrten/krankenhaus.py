"""Kamerafahrten krankenhaus (Version 2)."""
if any(_w.startswith('cs') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):               # Kapitel "schule": zwei Babybetten (steht)
    fahrt('krankenhaus', 'cs1', [{'pos': (1.3, -2.6, 1.6), 'ziel': (.3, .6, .85), 'linse': 28}], samples=4 if '--final' in sys.argv else 3)

# ---------- Folge 4 (ep04-strasse) ----------
def Q4(id, *S, **k):
    fahrt('krankenhaus', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
_W4 = sys.argv[sys.argv.index('--fahrt') + 1]
if ANSICHT == 'a' and _W4[:2] == 'sk':
    Q4('sk1', ((1.35, -1.9, 1.45), (-1.2, 1.2, .85), 28), ((.85, -2.0, 1.4), (-1.2, 1.2, .85), 28))      # Bett mit Stuhl davor
    Q4('sk2', ((-.1, -.35, 1.25), (-1.45, 1.7, .95), 32), ((-.3, -.45, 1.25), (-1.45, 1.7, .95), 32))      # Petersen nah
    Q4('sk3', ((-2.55, .25, 1.35), (-.4, 1.1, .95), 28))                                              # Gegenseite: DU
