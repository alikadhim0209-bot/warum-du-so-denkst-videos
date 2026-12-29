"""Fahrten Baeckerei am Hafen (Kurzgeschichte Brot), hochkant."""
def _z(a, za, b, zb, linse, n=2, l2=None):
    m = lambda p, q, u: tuple(round(s + (t - s) * u, 4) for s, t in zip(p, q))
    return [{'pos': m(a, b, i / (n - 1)), 'ziel': m(za, zb, i / (n - 1)), 'linse': linse + ((l2 or linse) - linse) * i / (n - 1)} for i in range(n)]


_F = {
    'i': {'ofen': _z((.12, -1.0, 1.42), (0, 2.4, 1.22), (.08, -.4, 1.38), (0, 2.4, 1.2), 30),                # Baecker vor der Glut, erstes und letztes Bild
          'glut': _z((.05, .75, 1.22), (0, 2.6, .98), (.03, 1.2, 1.18), (0, 2.6, .97), 32),                   # das Brot in der Glut, ganz nah
          'heraus': _z((.35, 1.85, 1.5), (-.15, -4, 1.3), (.25, 1.55, 1.48), (-.15, -4, 1.32), 27),           # aus dem Ofen heraus auf das Gesicht
          'stube': _z((.5, -4.6, 1.7), (-.2, 2, 1.25), (.3, -3.6, 1.62), (-.2, 2, 1.25), 27),
          'tafel': _z((-1.0, .2, 1.72), (-1.75, 2.9, 1.72), (-1.15, .75, 1.72), (-1.75, 2.9, 1.74), 32),
          'tonne': _z((.75, .1, 1.95), (1.62, 1.8, .6), (.85, .4, 1.85), (1.62, 1.8, .62), 32),
          'regal': _z((-.4, -.6, 1.5), (2.2, 1.1, 1.3), (.0, -.3, 1.5), (2.2, 1.2, 1.3), 29),
          'haken': _z((-.6, .4, 1.6), (-1.05, 2.9, 1.55), (-.7, .8, 1.6), (-1.05, 2.9, 1.55), 33)},
    'h': {'tuer': _z((3.1, -2.6, 1.55), (-2.1, .5, 1.45), (2.5, -2.1, 1.5), (-2.1, .5, 1.45), 27),             # Ladenfront von schraeg gegenueber
          'front': _z((2.9, .3, 1.7), (-2.2, .4, 1.55), (2.3, .3, 1.65), (-2.2, .4, 1.5), 25),
          'runter': _z((-.5, -6.2, 2.0), (.1, 20, .4), (-.4, -4.4, 1.9), (.1, 20, .35), 28),                   # die Strasse hinunter zum Hafen
          'dorf': _z((.6, 7.4, 1.6), (-.6, -3, 1.45), (.45, 6.3, 1.6), (-.6, -3, 1.5), 28),                    # vom Hafen her auf die Leute vor der Baeckerei
          'nele': _z((-.1, 1.9, 1.5), (-1.3, -.6, 1.42), (-.3, 1.6, 1.5), (-1.3, -.6, 1.42), 31),
          'kai': _z((-.6, 13.0, 2.7), (.2, 34, -.6), (-.4, 15.2, 2.5), (.2, 34, -.55), 26),                     # Kai mit sieben Pollern, Wasser
          'turm': _z((2.5, 21.5, 1.2), (11, 52, 5.2), (3.2, 22.6, 1.3), (11, 52, 5.8), 34),
          'dach': _z((2.4, -5.5, 2.2), (-3.4, 1.4, 5.2), (2.4, -4.9, 2.5), (-3.4, 1.4, 5.8), 26)},
}
for _k, _s in _F[ANSICHT].items():
    fahrt('k3_hafen', 'k3%s_%s' % (ANSICHT, _k), _s, flicken=1 if '--final' not in sys.argv else 4)
