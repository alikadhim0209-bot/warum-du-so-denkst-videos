"""Fahrten e16_haus, Teil F (01, 02). Wird am Ende von e16_haus.py ausgefuehrt: _F, zug, P, DU, MAMA, PA, _v ... kommen von dort."""
# ==================== Teil F (Kapitel 01, 02) ====================
if ANSICHT == 't':
    # Kamera laeuft rueckwaerts vor DU her. Startet nah (T-Shirt), weicht ab Stufe 2 zurueck: Fuesse, Stufen und Gelaender im Bild, Ausschnitt haengt an der STUFE, nicht an DU: Er waechst sichtbar nach oben hinaus.
    # Ab Stufe 6 kommt die Stirnwand (y -6.8) naeher: Die Kamera endet nah am Gesicht. (Stufe, Abstand, Zielhoehe ueber der Stufe, Ausschnitt in m, seitlich Kamera, seitlich Ziel)
    def _renn(s, ab, zh, hoch, kx=.1, zx=0):
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        ky_ = max(y - ab, -6.64)
        return ((kx, ky_, z + zh + .45), (zx, y, z + zh), (y - ky_) * 20.25 / hoch)
    _F('f_renn', _renn(0, 1.75, 1.08, 1.5), _renn(1, 1.8, 1.04, 1.6), _renn(2, 1.9, .93, 1.98), _renn(3.6, 1.9, .93, 1.98), _renn(4.8, 1.8, .93, 1.98, .16, -.02), _renn(6, 1.5, .93, 1.98, .24, -.05), _renn(7, 1.22, .95, 1.95, .32, -.08), _renn(7.5, 1.06, 1.17, 1.6, .36, -.08), _renn(8, .9, 1.4, 1.22, .4, -.08), puppen=[P(DU, 0, -4.02, .36)])
    _F('f_unten', *zug((1.45, -.55, 1.45), (-.2, -5, 1.5), (1.2, -.85, 1.42), (-.15, -5, 1.55), 24, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_oben', *zug((.25, -3.6, 2.5), (.02, -5.86, 2.72), (.12, -3.95, 2.6), (.02, -5.86, 2.76), 27, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_rutsch', ((2.0, -3.75, 1.75), (.4, -5.45, 2.45), 17), ((2.05, -2.75, 1.65), (.38, -4.6, 1.95), 18.5), ((2.05, -1.6, 1.5), (.3, -3.7, 1.35), 21), ((1.95, -.5, 1.4), (.25, -3.0, 1.03), 25), puppen=[P(DU, .35, -2.85)])
    _F('f_oma', *zug((.08, -2.2, 1.2), (-1.0, -.6, 1.0), (-.08, -2.02, 1.17), (-1.0, -.6, 1.02), 30, 2), puppen=[P(MAMA, -1.0, -.62)])
    _F('f_duoma', *zug((1.0, -2.75, 1.25), (-.5, -.5, .92), (.75, -2.5, 1.22), (-.5, -.5, .93), 30, 2), puppen=[P(DU, .0, -.8), P(MAMA, -1.0, -.62)])
elif ANSICHT == 's':   # naeher am Flur als s_haus, gleiche Blickrichtung (01 Z6: eine hoch, eine runter)
    _F('f_flur', ((8.6, -1.55, .75), (0, -1.55, .55), 34), ((8.2, -1.45, .72), (0, -1.45, .5), 34), puppen=[P(DU, 0, -1.0)])
    # Totale wie s_haus, dann in einem Zug heran an den Flur (01 Z6)
    _F('f_heran', ((15.7, 1.3, .75), (0, 1.3, .2), 34), ((12.0, -.3, .75), (0, -.3, .38), 34), ((8.6, -1.55, .75), (0, -1.55, .55), 34), ((8.2, -1.45, .72), (0, -1.45, .5), 34), puppen=[P(DU, 0, -1.0)])
# ==================== Teil F, Kapitel 04 schild ====================
if ANSICHT == 't':   # DU kniet links neben Omas leerem Stuhl, das Schild lehnt daran wie auf einer Staffelei
    _F('k04_malen', *zug((-.25, -2.35, .98), (-1.2, -.62, .68), (-.4, -2.1, .94), (-1.18, -.62, .68), 30, 2), puppen=[P(DU, -1.56, -.8, -.35)])
# ==================== Kapitel 02 rente (k02_...) ====================
if ANSICHT == 't':
    _F('k02_heft', *zug((-.02, -6.1, 2.86), (.53, -6.1, 2.36), (.04, -6.1, 2.79), (.53, -6.09, 2.36), 47, 2), puppen=[])                      # auf das Heft am Gelaender des Absatzes, darunter der Flur
    _F('k02_gel', *zug((2.0, -5.35, 2.72), (.25, -6.08, 2.62), (1.75, -5.5, 2.75), (.25, -6.08, 2.66), 31, 2), puppen=[P(PA, .2, -6.1, 1.44)])      # von aussen auf DU hinter dem Gelaender
    _F('k02_bank', *zug((.34, -4.35, 2.55), (-.02, -6.5, 2.12), (.18, -4.6, 2.5), (-.02, -6.5, 2.14), 23, 2), puppen=[P(PA, 0, -6.1, 1.44)])     # Bank am Absatz, ganze Figur
elif ANSICHT == 'h2':
    _F('k02_rauf', *zug((.95, -1.5, 1.4), (-1.15, -3.75, .75), (.7, -1.75, 1.4), (-1.15, -3.7, .95), 26, 2), puppen=[P(PA, -1.2, -3.2)])
    _F('k02_tief', *zug((.2, -2.3, .36), (-.3, 0, .42), (.05, -2.1, .4), (-.24, 0, .46), 32, 2), puppen=[P(PA, -.33, -.5), P(PA, .36, -.45)])
    _F('k02_zwill', *zug((.2, -3.2, 1.38), (.02, -.3, 1.12), (.1, -2.85, 1.38), (.02, -.3, 1.16), 27, 2), puppen=[P(PA, -.36, -.5), P(PA, .38, -.45)])
    _F('k02_schlau', *zug((-.75, -.9, 1.45), (.95, -2.35, 1.22), (-.5, -1.1, 1.45), (.95, -2.35, 1.27), 28, 2), puppen=[P(PA, .75, -2.2)])
elif ANSICHT == 'd':
    _F('k02_schalter', *zug((1.05, -1.95, .92), (0, 0, .6), (.85, -1.7, .86), (0, 0, .64), 29, 2), puppen=[P(PA, 0, 0, -.75)])
