"""Fahrten Schule (Kurzgeschichte Nachsitzen), hochkant."""
def _z(a, za, b, zb, linse, n=2, l2=None):
    m = lambda p, q, u: tuple(round(s + (t - s) * u, 4) for s, t in zip(p, q))
    return [{'pos': m(a, b, i / (n - 1)), 'ziel': m(za, zb, i / (n - 1)), 'linse': linse + ((l2 or linse) - linse) * i / (n - 1)} for i in range(n)]


for _k, _s in {
    'milo': _z((.55, 7.2, 1.42), (-.2, 3.6, 1.0), (.42, 6.75, 1.38), (-.2, 3.6, 1.02), 30),           # von der Tafel auf Milo und die Klasse
    'milonah': _z((.2, 6.35, 1.2), (-.32, 4.35, 1.02), (.1, 6.05, 1.2), (-.32, 4.35, 1.04), 32),
    'voss': _z((-.32, 3.9, 1.35), (.1, 7.2, 1.5), (-.25, 4.4, 1.38), (.1, 7.2, 1.52), 29),              # Milos Blick auf Herrn Voss
    'klasse': _z((.2, 7.75, 1.95), (0, 2.5, .85), (.1, 7.3, 1.85), (0, 2.5, .88), 25),                    # ganze Klasse
    'flur': _z((-.6, -2.7, 1.55), (2.5, .1, 1.35), (.1, -2.4, 1.5), (2.5, .1, 1.35), 27),                 # Flur, Tuer rechts
    'tuer': _z((2.35, -2.6, 1.55), (2.3, 1, 1.3), (2.4, -1.75, 1.52), (2.0, 2, 1.28), 28),                # frontal auf die Tuer, dann hinein
    'hinein': _z((2.7, -.75, 1.62), (.2, 6.4, 1.1), (2.35, .45, 1.6), (.1, 6.4, 1.05), 27, 3),             # durch die offene Tuer auf das Pult
    'pult': _z((.75, 4.6, 1.5), (-.05, 6.75, 1.05), (.55, 5.0, 1.46), (-.05, 6.75, 1.07), 28),             # Pult halbnah: Kocher, Teller
    'zuihr': _z((-.7, 7.35, 1.5), (1.5, 2.2, 1.25), (-.5, 6.95, 1.5), (1.3, 2.2, 1.28), 29),               # vom Pult zur Tuer: die Direktorin
    'drei': _z((.1, 4.35, 1.6), (0, 6.7, 1.02), (.05, 4.75, 1.55), (0, 6.7, 1.04), 25),                    # alle drei am Pult
    'melden': _z((-1.6, 7.3, 1.5), (.6, 3.2, .95), (-1.2, 7.0, 1.48), (.6, 3.2, .98), 27),
}.items():
    fahrt('k4_schule', 'k4_' + _k, _s, flicken=1 if '--final' not in sys.argv else 4)
# ---- Kurzgeschichte Klassenfotos (k07): Fotowand im Flur rechts neben der Tuer (x 4.4 .. 7.4), Klasse vor der Tafel
for _k, _s in {
    'wand': _z((5.5, -2.75, 1.6), (5.95, 0, 1.95), (5.7, -2.2, 1.65), (5.95, 0, 1.98), 25),
    'brueder': _z((5.6, -2.85, 1.45), (5.75, 0, 1.2), (5.75, -2.7, 1.45), (5.75, 0, 1.2), 19),
    'orgel': _z((5.7, -2.88, 1.4), (5.75, 0, 1.3), (5.78, -2.8, 1.4), (5.75, 0, 1.3), 15),
    'vortuer': _z((1.35, 3.3, 1.45), (2.4, 0, 1.2), (1.6, 2.6, 1.42), (2.42, 0, 1.2), 28),
    'reihen': _z((-.25, 3.7, 1.6), (0, 7.4, 1.2), (-.12, 4.2, 1.56), (0, 7.4, 1.22), 25),
    'adam': _z((-.75, 5.3, 1.5), (.0, 7.2, 1.32), (-.55, 5.6, 1.5), (.0, 7.2, 1.34), 30),
}.items():
    fahrt('k4_schule', 'k7_' + _k, _s, flicken=1 if '--final' not in sys.argv else 4)
