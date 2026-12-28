"""Fahrten Sportplatz bei Nacht, Folge 9. s_ = Spiel, r_ = Radstaender, r_tot1 = r_tot, nur noch das rote Rad (die Kulisse trennt gemischte Aufrufe selbst).
Das Netz des vorderen Tores ist echte Geometrie: Figuren im Tor (y > 6) stehen richtig dahinter, DU bei y 4.7 davor.
Abweichungen vom Plan: s_tot zielt auf x -.2 statt 1.0 (dann sind beide hinteren Masten im Bild); s_tor steht weiter links bei (-3.2, 2.9) und faehrt nur 25 cm, sonst steht DU genau vor Wiebke; die Anzeigetafel ist dort links oben im Bild; s_wurst steht bei (9.5, 1.5) statt (9.9, 1.6), damit der Pfosten der Bude DU nicht anschneidet und Frau Becker und die Standuhr ins Bild kommen."""
from e9_g2hilfe import F9, P, DU, WIEBKE, BECKER
_S = 'e9_sportnacht'
_tor = [P(DU, -.7, 4.7), P(WIEBKE, .3, 6.9)]
_rad = [P(WIEBKE, -9.15, 1.4), P(DU, -8.25, 1.4)]
_schlange = [P(DU, 8.0, 3.4), P(BECKER, 9.4, 4.6, .04)] + [P((1.5 + .1 * (i % 3), ('#c9a0d8', '#e8b050', '#7fb0e0')[i % 3]), 7.4 - .62 * i, 3.4 + .06 * (i % 2)) for i in range(3)]
if SPIEL:
    F9(_S, 's_tot', (-4.5, -6.5, 2.6), (-.2, 9, 1.6), 24, .9, 1, [P(DU, .2, 1.6), P(WIEBKE, .3, 6.9)])
    F9(_S, 's_boden', (-1.2, -1.6, 2.3), (.2, 2.0, .2), 28, puppen=[P(DU, .2, 1.6)])
    F9(_S, 's_tor', (-3.2, 2.9, 1.5), (.2, 6.3, 1.2), 29, .25, 1, _tor)
    F9(_S, 's_tornah', (1.9, 2.9, 1.55), (-.2, 5.6, 1.35), 31, .2, 0, _tor)
    F9(_S, 's_stand', (4.6, .9, 1.6), (8.6, 3.9, 1.15), 28, .5, 1, _schlange)
    F9(_S, 's_wurst', (9.5, 1.5, 1.4), (7.9, 4.7, 1.15), 30, puppen=_schlange)
else:
    F9(_S, 'r_tot1' if EINRAD else 'r_tot', (-5.6, -3.6, 1.7), (-9.0, 1.9, 1.1), 27, .5, 0, _rad[1:] if EINRAD else _rad)
    if not EINRAD:
        F9(_S, 'r_prof', (-8.4, -2.0, 1.45), (-8.7, 1.4, 1.15), 30, .2, 0, _rad)
        F9(_S, 'r_du', (-7.3, -.6, 1.3), (-8.2, 1.3, 1.15), 33, puppen=_rad)
