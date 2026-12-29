"""Fahrten Opas Schlafzimmer (Kurzgeschichte Wecker), hochkant."""
def _z(a, za, b, zb, linse, n=2, l2=None):
    m = lambda p, q, u: tuple(round(s + (t - s) * u, 4) for s, t in zip(p, q))
    return [{'pos': m(a, b, i / (n - 1)), 'ziel': m(za, zb, i / (n - 1)), 'linse': linse + ((l2 or linse) - linse) * i / (n - 1)} for i in range(n)]


for _k, _s in {
    'wecker': _z((1.12, -2.95, 1.12), (1.06, 0, .84), (1.12, -2.6, 1.06), (1.06, 0, .82), 32),       # Anfang und Schluss: Wecker vorn, Opas Gesicht dahinter
    'sitzt': _z((-.9, -3.2, 1.7), (.75, -.1, .95), (-.6, -2.9, 1.62), (.75, -.1, .97), 29),          # Opa im Bett, setzt sich auf
    'steht': _z((-.75, -3.75, 1.3), (-.35, 0, 1.12), (-.6, -3.35, 1.3), (-.3, 0, 1.14), 27),         # Opa zieht die Jacke an, Haken hinten
    'briefe': _z((.42, .25, 1.72), (.42, 2.2, 1.72), (.42, .55, 1.72), (.42, 2.2, 1.72), 31),
    'nah': _z((1.0, -2.0, 1.02), (1.08, 0, .74), (1.02, -1.75, .98), (1.1, 0, .74), 34),             # Opa schlaeft
}.items():
    fahrt('k2_zimmer', 'k2_' + _k, _s, flicken=1 if '--final' not in sys.argv else 4)
