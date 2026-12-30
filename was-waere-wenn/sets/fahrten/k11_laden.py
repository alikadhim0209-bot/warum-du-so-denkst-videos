"""Fahrten Laden (Kurzgeschichte k11), hochkant."""
def _z(a, za, b, zb, linse):
    return [{'pos': a, 'ziel': za, 'linse': linse}, {'pos': b, 'ziel': zb, 'linse': linse}]


for _k, _s in {
    'tot': _z((.35, -3.1, 1.7), (.1, 3.6, 1.3), (.25, -2.5, 1.65), (.1, 3.6, 1.32), 23),              # ganzer Laden
    'regal': _z((-1.1, .7, 1.55), (-1.5, 3.7, 1.3), (-1.2, 1.1, 1.52), (-1.5, 3.7, 1.32), 27),          # Pfirsichregal
    'dose': _z((-1.05, 2.3, 1.6), (-1.35, 3.6, 1.5), (-1.12, 2.5, 1.6), (-1.35, 3.6, 1.5), 33),           # eine Dose vorn
    'theke': _z((1.3, .0, 1.55), (1.85, 3.4, 1.42), (1.4, .5, 1.52), (1.85, 3.4, 1.45), 29),              # Chef hinter der Theke
    'aepfel': _z((-.9, -1.9, 1.4), (-2.3, 1.0, 1.0), (-1.05, -1.5, 1.38), (-2.3, 1.0, 1.02), 27),
    'gang': _z((.9, -2.7, 1.5), (-.6, 2.4, 1.12), (.7, -2.1, 1.48), (-.6, 2.4, 1.15), 27),
}.items():
    fahrt('k11_laden', 'k11_' + _k, _s, flicken=1 if '--final' not in sys.argv else 4)
