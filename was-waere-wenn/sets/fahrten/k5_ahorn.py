"""Fahrten Ahornstrasse, Almas Zimmer, Buero (Kurzgeschichte Bus), hochkant."""
def _z(a, za, b, zb, linse, n=2, l2=None):
    m = lambda p, q, u: tuple(round(s + (t - s) * u, 4) for s, t in zip(p, q))
    return [{'pos': m(a, b, i / (n - 1)), 'ziel': m(za, zb, i / (n - 1)), 'linse': linse + ((l2 or linse) - linse) * i / (n - 1)} for i in range(n)]


_B = {'tisch': _z((.1, -3.4, 1.55), (.05, 1.2, 1.12), (.05, -2.75, 1.5), (.05, 1.2, 1.14), 27), 'nah': _z((.35, -1.35, 1.5), (0, 1.2, 1.28), (.25, -1.0, 1.48), (0, 1.2, 1.3), 30),
      'tafel': _z((-.4, -.6, 1.7), (-1.2, 2.9, 1.78), (-.7, .1, 1.72), (-1.2, 2.9, 1.8), 31)}
_F = {
    's': {'tot': _z((2.2, -14.5, 2.0), (-.2, 6, 3.3), (1.4, -12.6, 1.9), (-.2, 6, 3.4), 27),                 # Haus, Fenster, Bus davor
          'fenster': _z((.7, -4.2, 2.5), (0, 6.5, 4.75), (.5, -2.6, 2.7), (0, 6.5, 4.8), 34),                 # hinauf auf Almas Fenster
          'nahf': _z((.5, 1.2, 4.0), (0, 6.5, 4.78), (.35, 2.2, 4.15), (0, 6.5, 4.8), 34),
          'runter': _z((-.45, 6.15, 5.3), (.9, -2, .9), (-.35, 5.9, 5.2), (.9, -2, 1.0), 26),                 # aus Almas Fenster hinunter auf den Bus
          'fahrer': _z((6.55, -2.2, 2.15), (4.0, -.45, 1.75), (6.35, -1.9, 2.1), (4.0, -.45, 1.75), 29),      # Fahrer von vorn-rechts (Bus Mitte 0.6)
          'innen': _z((-26, -1.2, 1.85), (-31, -1.05, 1.55), (-10, -1.2, 1.85), (-15, -1.05, 1.55), 25, 5),   # im fahrenden Bus nach hinten
          'steht': _z((4.35, -1.45, 2.0), (-1, -1.1, 1.5), (4.1, -1.4, 1.95), (-1, -1.1, 1.52), 24),           # im stehenden Bus nach hinten
          'vorbei': _z((-.6, -8.6, 1.4), (.2, 2, 2.1), (.4, -8.2, 1.4), (.2, 2, 2.1), 27)},
    'z': {'gang': _z((.45, -4.95, 1.75), (0, 3, 1.15), (.35, -4.0, 1.68), (0, 3, 1.2), 26), 'boden': _z((.75, -2.9, .5), (-.05, -1.6, .34), (.7, -2.1, .5), (-.05, -.7, .34), 30),
          'hand': _z((.35, 1.35, 1.5), (-.1, 3, 1.62), (.25, 1.6, 1.5), (-.1, 3, 1.64), 30)},
    'b': _B, 'c': _B,
}
for _k, _s in _F[ANSICHT].items():
    fahrt('k5_ahorn', 'k5%s_%s' % (ANSICHT, _k), _s, flicken=1 if '--final' not in sys.argv else 4)
