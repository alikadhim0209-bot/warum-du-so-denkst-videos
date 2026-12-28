"""Kamerafahrten am Ortsschild. Lader: fuehrt alle Dateien e3c_schild_*.py aus (eine je Kapitel, z. B. e3c_schild_schild.py).
flicken=2 genuegt hier: Restluecken sitzen zwischen Grashalmen und werden mit Grasfarbe gefuellt.
Hier selbst stehen nur die Testfahrten t1..t6. Standplaetze und Masse: Kopf von sets/e3c_schild.py."""
import glob


def _L(id, *P, **k):
    fahrt('e3c_schild', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 2 if '--final' in sys.argv else 0, **k})


if ANSICHT == 'a':
    _L('t1', ((2.9, -6.9, 1.55), (1.5, 3, 1.35), 27), ((2.2, -6.5, 1.5), (1.2, 3, 1.35), 27))              # Totale quer
    _L('t2', ((2.3, -1.0, 1.5), (.1, 2.7, 1.75), 32), ((1.7, -.6, 1.55), (.05, 2.7, 1.8), 32))             # Schild nah
    _L('t3', ((6.6, -.6, 1.6), (-6, 2.2, 1.75), 29), ((5.7, -.4, 1.55), (-6, 2.4, 1.75), 29))              # Blick aufs Dorf
    _L('t4', ((-4.6, .2, 1.6), (8, 1.0, 1.4), 28), ((-3.8, .3, 1.55), (8, 1.0, 1.4), 28))                  # Blick ins Weite, Schild-Rueckseite links
    _L('t5', ((5.6, 8.6, 1.5), (1.6, -1.5, 1.2), 27), ((4.9, 8.3, 1.45), (1.4, -1.5, 1.2), 27))            # aus der Weide zurueck
    _L('t6', ((13, -11, 5.6), (-3.5, 5, 1.6), 27), ((11.6, -10.4, 5.0), (-3.5, 5, 1.7), 27))               # hoch und weit weg

for _d in sorted(glob.glob(os.path.join(ROOT, 'sets', 'fahrten', 'e3c_schild_*.py'))):
    exec(compile(open(_d).read(), _d, 'exec'), globals())
