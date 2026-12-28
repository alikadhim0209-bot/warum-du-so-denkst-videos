"""Fahrten e16_haus, Teil F (01, 02). Wird am Ende von e16_haus.py ausgefuehrt: _F, zug, P, DU, MAMA, PA, _v ... kommen von dort."""
# ==================== Teil F (Kapitel 01, 02) ====================
if ANSICHT == 't':
    # Kamera laeuft rueckwaerts vor DU her und weicht zurueck, je groesser DU wird; oben (Stirnwand y -6.8) faehrt sie dicht an das Gesicht. (Stufe, Abstand, Zielhoehe, Linse)
    def _renn(s, ab, zh, linse):
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        return ((.1, max(y - ab, -6.64), z + zh + .34), (0, y, z + zh), linse)
    _F('f_renn', _renn(0, 1.6, 1.03, 27), _renn(1.2, 1.7, 1.07, 27), _renn(2.4, 1.8, 1.11, 27), _renn(3.6, 1.85, 1.15, 27), _renn(4.8, 1.8, 1.2, 25.5), _renn(6, 1.6, 1.27, 23), _renn(7, 1.3, 1.36, 21), _renn(8, 1.0, 1.44, 19), puppen=[P(DU, 0, -4.02, .36)])
    _F('f_unten', *zug((1.45, -.55, 1.45), (-.2, -5, 1.5), (1.2, -.85, 1.42), (-.15, -5, 1.55), 24, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_oma', *zug((.05, -2.15, 1.12), (-1.0, -.6, .92), (-.12, -1.95, 1.1), (-1.0, -.6, .94), 33, 2), puppen=[P(MAMA, -1.0, -.62)])
    _F('f_duoma', *zug((1.0, -2.75, 1.25), (-.5, -.5, .92), (.75, -2.5, 1.22), (-.5, -.5, .93), 30, 2), puppen=[P(DU, .0, -.8), P(MAMA, -1.0, -.62)])
