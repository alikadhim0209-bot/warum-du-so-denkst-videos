"""Fahrten Bahnuebergang (Kurzgeschichte Wecker), hochkant. n = Strom, d = Stromausfall: gleiche Fahrten, damit Bilder genau wiederkehren."""
def _z(a, za, b, zb, linse, n=3, l2=None):
    m = lambda p, q, u: tuple(round(s + (t - s) * u, 4) for s, t in zip(p, q))
    return [{'pos': m(a, b, i / (n - 1)), 'ziel': m(za, zb, i / (n - 1)), 'linse': linse + ((l2 or linse) - linse) * i / (n - 1)} for i in range(n)]


_F = {
    'tot':   _z((-2.2, -14, 2.5), (.2, 6, 3.4), (-1.4, -11.6, 2.2), (.2, 6, 3.2), 27),              # Totale nach +y, Dorf am Hang, Mond
    'tal':   _z((9, -20, 9.5), (-2, 60, 9), (6, -16, 8.6), (-2, 60, 9), 32),                         # von oben ueber das Tal
    'fuehrer': _z((-.5, 104, 2.95), (.5, 62, 2.3), (-.5, 46, 2.95), (.5, 4, 2.0), 38, 9),            # Fuehrerstand: Blick auf den Uebergang
    'kabine': _z((.75, 60, 3.0), (-.55, 61.75, 2.85), (.7, 34, 3.0), (-.55, 35.7, 2.87), 27, 5),     # Fuehrerstand: Gesicht von vorn-rechts
    'opa':   _z((4.2, 8.6, 1.25), (1.7, 2.9, 1.75), (3.8, 7.7, 1.3), (1.75, 2.9, 1.7), 28),          # Opa von vorn, der Zug rauscht rechts vorbei
    'opanah': _z((3.45, 6.3, 1.5), (2.2, 3.9, 1.55), (3.25, 5.9, 1.52), (2.25, 3.9, 1.57), 33),
    'ueber': _z((3.5, .9, 1.95), (.2, 22, 1.9), (3.2, 1.7, 1.85), (.2, 22, 1.95), 27),               # ueber Opas Schulter, Zug kommt
    'spalt': _z((-12.5, 2.4, 1.45), (0, 2.55, 2.05), (-11.4, 2.4, 1.4), (0, 2.45, 2.0), 38),         # laengs der Strasse: Bus | zwei Meter | Lok
    'bus':   _z((2.9, -7.0, 1.6), (2.9, 0, 1.8), (-2.7, -7.0, 1.6), (-2.7, 0, 1.8), 31, 4),             # Bus von der Seite, an allen zwoelf Leuten entlang
    'gegen': _z((.9, 7.4, 1.75), (.5, 0, 1.85), (.2, 6.3, 1.75), (0, 0, 1.85), 31),                    # vom Zug aus auf den Bus: die Gesichter
    'gruss': _z((5.0, 1.5, 1.6), (.9, 5.6, 2.2), (4.7, 1.9, 1.6), (.8, 5.6, 2.25), 28),                # hinter Opa auf das Lokfenster
    'tief':  _z((-1.0, 9.5, .55), (.3, 24, 2.2), (-.85, 8.7, .5), (.3, 24, 2.1), 28),                # tief im Gleis, die Lok kommt
    'weg':   _z((-1.7, 3.6, 1.35), (3.0, 8.6, 1.4), (-1.7, .6, 1.35), (3.0, 5.6, 1.4), 30, 3),          # Opa kommt am Gleis entlang auf uns zu
    'stehen': _z((5.6, -3.6, 1.5), (.6, 4.6, 1.9), (5.1, -2.9, 1.55), (.6, 4.6, 1.85), 28),          # Schranke, Opa daneben
}
for _k, _s in _F.items():
    fahrt('k2_gleis', 'k2%s_%s' % (ANSICHT, _k), _s, flicken=2 if '--final' not in sys.argv else 4)
