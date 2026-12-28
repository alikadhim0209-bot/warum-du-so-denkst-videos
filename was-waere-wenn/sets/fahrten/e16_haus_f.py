"""Fahrten e16_haus, Teil F (01, 02). Wird am Ende von e16_haus.py ausgefuehrt: _F, zug, P, DU, MAMA, PA, _v ... kommen von dort."""
# ==================== Teil F (Kapitel 01, 02) ====================
if ANSICHT == 't':
    # Kamera laeuft rueckwaerts vor DU her. Der Ausschnitt bleibt gleich gross (1,39 m hoch) und gleich hoch ueber der Stufe: So sieht man DU wachsen. (Stufe, Abstand, seitlich Kamera, seitlich Ziel)
    def _renn(s, ab, kx=.1, zx=0, hoch=1.39):
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        ky_ = max(y - ab, -6.64)
        return ((kx, ky_, z + 1.62), (zx, y, z + 1.33), (y - ky_) * 20.25 / hoch)
    _F('f_renn', _renn(0, 1.85), _renn(1.2, 1.85), _renn(2.4, 1.85), _renn(3.6, 1.85), _renn(4.8, 1.8, .16, -.02), _renn(6, 1.6, .28, -.05), _renn(7, 1.3, .38, -.08, 1.3), _renn(8, 1.0, .42, -.08, 1.12), puppen=[P(DU, 0, -4.02, .36)])
    _F('f_unten', *zug((1.45, -.55, 1.45), (-.2, -5, 1.5), (1.2, -.85, 1.42), (-.15, -5, 1.55), 24, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_oben', *zug((.25, -3.6, 2.5), (.02, -5.86, 2.72), (.12, -3.95, 2.6), (.02, -5.86, 2.76), 27, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_rutsch', ((4.4, -4.6, 1.8), (0, -4.7, 1.78), 21), ((4.2, -4.1, 1.6), (0, -4.1, 1.45), 22), ((3.8, -3.3, 1.25), (0, -3.25, 1.0), 25), ohne=_r, puppen=[P(DU, .35, -2.85)])
    _F('f_oma', *zug((.08, -2.2, 1.2), (-1.0, -.6, 1.0), (-.08, -2.02, 1.17), (-1.0, -.6, 1.02), 30, 2), puppen=[P(MAMA, -1.0, -.62)])
    _F('f_duoma', *zug((1.0, -2.75, 1.25), (-.5, -.5, .92), (.75, -2.5, 1.22), (-.5, -.5, .93), 30, 2), puppen=[P(DU, .0, -.8), P(MAMA, -1.0, -.62)])
