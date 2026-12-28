"""Fahrten e16_haus, Teil F (01, 02). Wird am Ende von e16_haus.py ausgefuehrt: _F, zug, P, DU, MAMA, PA, _v ... kommen von dort."""
# ==================== Teil F (Kapitel 01, 02) ====================
if ANSICHT == 't':
    # Kamera laeuft rueckwaerts vor DU her. Ausschnitt 1,55 m hoch, steigt langsamer als DU waechst: Name auf dem T-Shirt immer ueber den Untertiteln, der Kopf kommt mit jeder Stufe hoeher. (Stufe, Abstand, Zielhoehe, seitlich Kamera, seitlich Ziel, Ausschnitt)
    def _renn(s, ab, zh, kx=.1, zx=0, hoch=1.55):
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        ky_ = max(y - ab, -6.64)
        return ((kx, ky_, z + zh + .3), (zx, y, z + zh), (y - ky_) * 20.25 / hoch)
    _F('f_renn', _renn(0, 1.9, 1.08), _renn(1.2, 1.9, 1.1), _renn(2.4, 1.9, 1.13), _renn(3.6, 1.88, 1.17), _renn(4.8, 1.8, 1.21, .16, -.02), _renn(6, 1.6, 1.26, .28, -.05), _renn(7, 1.3, 1.31, .38, -.08, 1.45), _renn(8, 1.0, 1.4, .42, -.08, 1.24), puppen=[P(DU, 0, -4.02, .36)])
    _F('f_unten', *zug((1.45, -.55, 1.45), (-.2, -5, 1.5), (1.2, -.85, 1.42), (-.15, -5, 1.55), 24, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_oben', *zug((.25, -3.6, 2.5), (.02, -5.86, 2.72), (.12, -3.95, 2.6), (.02, -5.86, 2.76), 27, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_rutsch', ((2.0, -3.75, 1.75), (.4, -5.45, 2.45), 17), ((2.05, -2.75, 1.65), (.38, -4.6, 1.95), 18.5), ((2.05, -1.6, 1.5), (.3, -3.7, 1.35), 21), ((1.95, -.5, 1.4), (.25, -3.0, 1.03), 25), puppen=[P(DU, .35, -2.85)])
    _F('f_oma', *zug((.08, -2.2, 1.2), (-1.0, -.6, 1.0), (-.08, -2.02, 1.17), (-1.0, -.6, 1.02), 30, 2), puppen=[P(MAMA, -1.0, -.62)])
    _F('f_duoma', *zug((1.0, -2.75, 1.25), (-.5, -.5, .92), (.75, -2.5, 1.22), (-.5, -.5, .93), 30, 2), puppen=[P(DU, .0, -.8), P(MAMA, -1.0, -.62)])
elif ANSICHT == 's':   # naeher am Flur als s_haus, gleiche Blickrichtung (01 Z6: eine hoch, eine runter)
    _F('f_flur', ((8.6, -1.55, .75), (0, -1.55, .55), 34), ((8.2, -1.45, .72), (0, -1.45, .5), 34), puppen=[P(DU, 0, -1.0)])
