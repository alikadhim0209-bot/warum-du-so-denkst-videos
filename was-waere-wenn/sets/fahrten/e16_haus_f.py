"""Fahrten e16_haus, Teil F (01, 02). Wird am Ende von e16_haus.py ausgefuehrt: _F, zug, P, DU, MAMA, PA, _v ... kommen von dort."""
# ==================== Teil F (Kapitel 01, 02) ====================
if ANSICHT == 't':
    # Bild 1 (01 Z1): Kamera laeuft rueckwaerts vor DU her, nah, Ausschnitt 1,5 m haengt an der STUFE. Stufe 0, 1,5, 3
    def _renn(s, ab, zh, hoch, kx=.1, zx=0):
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        ky_ = max(y - ab, -6.64)
        return ((kx, ky_, z + zh + .4), (zx, y, z + zh), (y - ky_) * 20.25 / hoch)
    _F('f_renn', _renn(0, 1.75, 1.07, 1.5), _renn(1.5, 1.8, 1.11, 1.52), _renn(3, 1.8, 1.17, 1.55), puppen=[P(DU, 0, -4.02, .36)])
    _F('f_blitz', ((.1, -6.62, 2.86), (0, -5.5, 2.52), 11.2), ((.08, -6.6, 2.86), (0, -5.45, 2.52), 11.5), puppen=[P(DU, 0, -5.5, 1.44)])
    _F('f_unten', *zug((1.45, -.55, 1.05), (-.2, -5, 1.62), (1.2, -.85, 1.02), (-.15, -5, 1.67), 24, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_oben', *zug((.25, -3.6, 2.5), (.02, -5.86, 2.72), (.12, -3.95, 2.6), (.02, -5.86, 2.76), 27, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_los', ((.05, -3.6, 2.55), (.36, -5.6, 3.0), 17), ((.0, -3.55, 2.5), (.4, -5.4, 2.85), 17), puppen=[P(DU, .5, -5.4, 2.2)])   # 01 Z5: Absprung auf dem Handlauf, Haende und Haare im Bild
    _F('f_rutsch', ((2.0, -3.75, 1.75), (.4, -5.45, 2.45), 17), ((2.05, -2.75, 1.65), (.38, -4.6, 2.1), 17.6), ((2.05, -1.6, 1.5), (.3, -3.7, 1.7), 19), ((1.95, -.5, 1.4), (.25, -3.0, 1.03), 25), puppen=[P(DU, .35, -2.85)])
    _F('f_oma', *zug((.08, -2.2, 1.2), (-1.0, -.6, 1.06), (-.08, -2.02, 1.17), (-1.0, -.6, 1.08), 28, 2), puppen=[P(MAMA, -1.0, -.62)])
    _F('f_duoma', *zug((1.0, -2.75, 1.25), (-.5, -.5, .92), (.75, -2.5, 1.22), (-.5, -.5, .93), 30, 2), puppen=[P(DU, .0, -.8), P(MAMA, -1.0, -.62)])
elif ANSICHT == 's':   # naeher am Flur als s_haus, gleiche Blickrichtung (01 Z6: eine hoch, eine runter)
    _F('f_flur', ((8.6, -1.55, .75), (0, -1.55, .55), 34), ((8.2, -1.45, .72), (0, -1.45, .5), 34), puppen=[P(DU, 0, -1.0)])
    # Totale wie s_haus, dann in einem Zug heran an den Flur (01 Z6)
    _F('f_heran', ((15.7, 1.3, .75), (0, 1.3, .2), 34), ((12.0, -.3, .75), (0, -.3, .38), 34), ((8.6, -1.55, .75), (0, -1.55, .55), 34), ((8.2, -1.45, .72), (0, -1.45, .5), 34), puppen=[P(DU, 0, -1.0)])
# ==================== Teil F, Kapitel 04 schild ====================
if ANSICHT == 't':   # DU kniet links neben Omas leerem Stuhl, das Schild lehnt daran wie auf einer Staffelei
    _F('k04_malen', *zug((-.35, -2.45, 1.0), (-1.25, -.62, .86), (-.44, -2.3, .98), (-1.24, -.62, .86), 28, 2), puppen=[P(DU, -1.56, -.8, -.35)])
# ==================== Kapitel 02 rente (k02_...) ====================
if ANSICHT == 't':
    def _k02r(s):   # Kamera laeuft rueckwaerts die Treppe hoch, neun gleich weit entfernte Stuetzen (Stufe 0..8), Weg u = Stufe / 8. (Stufe, Abstand, Zielhoehe, seitlich Kamera, seitlich Ziel, Ausschnitt)
        q = [(0, 1.9, 1.08, .1, 0, 1.55), (4, 1.88, 1.17, .1, 0, 1.55), (6, 1.6, 1.26, .28, -.05, 1.55), (8, 1.0, 1.36, .42, -.08, 1.36)]
        a, b = next((a, b) for a, b in zip(q, q[1:]) if s <= b[0])
        ab, zh, kx, zx, ho = [u + (v - u) * (s - a[0]) / (b[0] - a[0]) for u, v in zip(a[1:], b[1:])]
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        k = max(y - ab, -6.64)
        return ((kx, k, z + zh + .3), (zx, y, z + zh), (y - k) * 20.25 / ho)
    _F('k02_renn', *[_k02r(i) for i in range(9)], puppen=[P(DU, 0, -4.02, .36)])
    _F('k02_heft', *zug((-.02, -6.1, 2.86), (.53, -6.1, 2.36), (.04, -6.1, 2.79), (.53, -6.09, 2.36), 47, 2), puppen=[])                      # auf das Heft am Gelaender des Absatzes, darunter der Flur
    _F('k02_aufzug', *zug((.82, -2.75, 1.38), (2.0, -4.75, 1.14), (.92, -3.05, 1.34), (2.0, -4.85, 1.12), 22, 2), puppen=[P(DU, 1.84, -5.45)])      # Gitter, Schild, Knopf, DU rechts
    _F('k02_bank', *zug((.34, -4.1, 2.5), (-.02, -6.4, 2.13), (.2, -4.3, 2.48), (-.02, -6.4, 2.13), 18.5, 2), puppen=[P(PA, 0, -6.1, 1.44)])     # Bank am Absatz, ganze Figur
    _F('k02_sitz', ((-1.62, -5.66, 2.72), (.02, -6.3, 2.18), 17), ((-1.5, -5.68, 2.6), (.0, -6.27, 2.0), 19.5), puppen=[P(PA, 0, -6.4, 1.44)])     # von der Seite: Oberschenkel waagerecht, Fuesse auf der Tasche
elif ANSICHT == 'h2':
    _F('k02_rauf', *zug((.95, -1.5, 1.4), (-1.15, -3.75, .75), (.7, -1.75, 1.4), (-1.15, -3.7, .95), 26, 2), puppen=[P(PA, -1.2, -3.2)])
    _F('k02_licht', *zug((-.2, -3.75, 1.5), (.45, 0, 1.0), (.1, -3.35, 1.45), (.5, 0, .98), 25, 2), puppen=[P(PA, 1.2, -.5)])      # Tuer der Zwillinge ganz bis zur Schwelle, Schalter
    _F('k02_tief', *zug((.2, -2.3, .36), (-.3, 0, .42), (.05, -2.1, .4), (-.24, 0, .46), 32, 2), puppen=[P(PA, -.33, -.5), P(PA, .36, -.45)])
    _F('k02_zwill', *zug((.2, -3.2, 1.38), (.02, -.3, 1.12), (.1, -2.85, 1.38), (.02, -.3, 1.16), 27, 2), puppen=[P(PA, -.36, -.5), P(PA, .38, -.45)])
    _F('k02_schlau', *zug((-.75, -.9, 1.45), (.95, -2.35, 1.22), (-.5, -1.1, 1.45), (.95, -2.35, 1.27), 28, 2), puppen=[P(PA, .75, -2.2)])
elif ANSICHT == 'h3':
    _F('k02_leiter', *zug((1.95, -3.5, 1.45), (.1, -1.2, 1.5), (1.8, -3.4, 1.55), (.1, -1.15, 1.85), 21, 2), puppen=[P(PA, 0, -1.55, .56)])
elif ANSICHT == 'd':
    _F('k02_schalter', *zug((1.05, -1.95, .92), (0, 0, .6), (.85, -1.7, .86), (0, 0, .64), 29, 2), puppen=[P(PA, 0, 0, -.75)])
# Blitz durch die Stockwerke (01 Z1): DU kommt oben an der Treppe an, ueberall derselbe Bildpunkt: Fusspunkt (-1.2, -3.3), Ausschnitt 1,98 m
if ANSICHT in ('h1', 'h2', 'h3'):
    _F('f_blitz', ((-1.05, -1.4, 1.38), (-1.2, -3.3, 1.04), 18.8), ((-1.07, -1.36, 1.38), (-1.2, -3.26, 1.04), 18.8), puppen=[P(PA, -1.2, -3.3)])
elif ANSICHT == 'd':
    _F('f_blitz', ((.3, -1.75, 1.05), (0, 0, .7), 23), ((.22, -1.5, 1.02), (0, 0, .7), 23), puppen=[P(PA, 0, 0, -.75)])
# ==================== Kapitel 06 ballon (k06_...) ====================
if ANSICHT == 'v':
    _F('k06_haustuer', *zug((1.3, -2.95, 1.5), (1.42, -6.6, 1.12), (1.31, -3.15, 1.49), (1.43, -6.6, 1.1), 25, 2), puppen=[P(MAMA, 1.75, -6.0), P((1.84, '#b0492f'), 1.05, -5.7)])
    _F('k06_oma', *zug((.85, -2.7, 1.42), (1.42, 0, 1.1), (.92, -2.5, 1.42), (1.42, 0, 1.12), 29, 2), puppen=[P((1.58, '#3f9360'), 1.45, .1)])
# ==================== Kapitel 05 schlauchboot (Flur voll, v) ====================
if ANSICHT == 'v':
    _F('k05_voll', *zug((.3, -.35, 1.6), (-.25, -4.0, .95), (.2, -.6, 1.58), (-.3, -4.0, .95), 20, 2), puppen=[P(PA, -1.5, -2.9), P(MAMA, .45, -2.5)])
    _F('k05_papa', *zug((-.35, -1.0, 1.45), (-1.45, -2.9, 1.18), (-.45, -1.15, 1.42), (-1.45, -2.9, 1.2), 28, 2), puppen=[P(PA, -1.5, -2.9)])
    _F('k05_dir', *zug((.75, -.45, 1.45), (-.75, -2.7, 1.12), (.65, -.6, 1.43), (-.75, -2.7, 1.14), 25, 2), puppen=[P(PA, -1.5, -2.9), P(MAMA, .05, -1.9)])
# ==================== Kapitel 03 skischuhe ====================
if ANSICHT == 't':   # nah an Papas Zettel, dann zurueck in den Ausschnitt von t_tot
    _F('k03_zettel', ((1.02, -2.45, 1.34), (1.27, -.62, 1.38), 32), ((.93, -2.75, 1.38), (.95, -.42, 1.27), 29.5), ((.84, -3.05, 1.42), (.55, -.2, 1.16), 27), ((.75, -3.4, 1.47), (.1, 0, 1.05), 25), puppen=[P(PA, 1.3, -.62)])
