"""Kamerafahrten auf dem Sportplatz Obernicken. Lader: fuehrt alle Dateien sets/fahrten/e3c_sportplatz_*.py im selben Namensraum aus (eine Datei je Kapitel,
z. B. e3c_sportplatz_spiel.py, e3c_sportplatz_frage.py: dort nur fahrt('e3c_sportplatz', 'id', [...])-Aufrufe, Koordinaten stehen oben in sets/e3c_sportplatz.py).
Aufruf: python3 sets/e3c_sportplatz.py --fahrt id[,id2 ...] [--final]     Fuer Bilder ohne Zwischenflicken: flicken=0. Hier selbst nur Testfahrten t1..t8."""
import glob
N_ = 'e3c_sportplatz'
_fahrt, _geo = fahrt, fahrt.__globals__['_geometrie']


def _geometrie_ohne_teppich():
    """Kurze Halme sind duenner als ein Bildpunkt: fuer die Zwischenbilder gelten sie als Bodentextur, sonst meldet fahrt() ueberall Luecken und wird langsam."""
    for o in TEPPICH:
        o.hide_render = True
    try:
        return _geo()
    finally:
        for o in TEPPICH:
            o.hide_render = False


if not os.environ.get('MIT_HALMEN'):
    fahrt.__globals__['_geometrie'] = _geometrie_ohne_teppich


def fahrt(name, id, stuetzen, **k):
    """Wie in bl.py, aber der Entwurf rechnet keine Flicken (15 s statt Minuten)."""
    k.setdefault('flicken', 3 if '--final' in sys.argv else 0)
    return _fahrt(name, id, stuetzen, **k)


fahrt(N_, 't1', [{'pos': (-38.6, -2.6, 1.5), 'ziel': (-45, .3, 1.25), 'linse': 26}, {'pos': (-39.4, -2.0, 1.45), 'ziel': (-45, .3, 1.25), 'linse': 26}])                 # rotes Tor
fahrt(N_, 't2', [{'pos': (38.4, 2.4, 1.5), 'ziel': (45, -.2, 1.2), 'linse': 26}, {'pos': (39.3, 1.8, 1.45), 'ziel': (45, -.2, 1.2), 'linse': 26}])                       # gruenes Tor, Lotte dahinter
fahrt(N_, 't3', [{'pos': (-46.2, 1.0, 1.75), 'ziel': (-30, 0, 1.15), 'linse': 24}, {'pos': (-45.4, .7, 1.65), 'ziel': (-30, 0, 1.15), 'linse': 24}])                      # aus dem roten Tor nach +x
fahrt(N_, 't4', [{'pos': (8, -1.5, 1.6), 'ziel': (-20, 1, 1.5), 'linse': 28}, {'pos': (7.0, -1.4, 1.6), 'ziel': (-20, 1, 1.5), 'linse': 28}])                             # laengs nach -x
fahrt(N_, 't5', [{'pos': (4, 19, 1.7), 'ziel': (7.5, 30, 2.2), 'linse': 26}, {'pos': (5, 19.4, 1.7), 'ziel': (8, 30, 2.2), 'linse': 26}])                                # Tribuene
fahrt(N_, 't6', [{'pos': (50.3, -3.4, 1.15), 'ziel': (51.3, 1.2, .95), 'linse': 30}, {'pos': (50.8, -3.1, 1.12), 'ziel': (51.4, 1.2, .95), 'linse': 30}])               # Lotte-Winkel nach +y
fahrt(N_, 't7', [{'pos': (54.6, -.6, 1.15), 'ziel': (50.2, 1.3, .98), 'linse': 30}, {'pos': (54.2, -.4, 1.12), 'ziel': (50.2, 1.3, .98), 'linse': 30}])                   # Lotte-Winkel nach -x, durchs Netz aufs Feld
fahrt(N_, 't8', [{'pos': (50.0, -1.8, 1.45), 'ziel': (62, 12.6, 3.6), 'linse': 36}, {'pos': (50.3, -1.5, 1.5), 'ziel': (62, 12.6, 4.1), 'linse': 36}])                  # Daecher und Turm
for _p in sorted(glob.glob(os.path.join(ROOT, 'sets', 'fahrten', N_ + '_*.py'))):
    exec(compile(open(_p).read(), _p, 'exec'), globals())
