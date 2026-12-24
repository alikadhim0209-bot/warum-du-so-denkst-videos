"""Fahrten Aula, Folge 9. v_ = Vorstellung, b_ = Buffet (die Kulisse trennt gemischte Aufrufe selbst).
Lakenecken fuer H.laken: oben links (-1.9, 1.39, 2.45), oben rechts (1.9, 1.39, 2.45), unten links (-1.9, 1.39, .45), unten rechts (1.9, 1.39, .45); von hinten (v_hinten) y 1.41 und seitenverkehrt.
Abweichung vom Plan: v_hinten steht 50 cm weiter hinten (y 3.0 statt 2.5), DU (-.75, 2.1), JULE (.9, 2.5); sonst verdeckt DU sie ganz."""
from e9_g2hilfe import F9, P, DU, JULE, BRANDT
_S = 'e9_aula'
_K = lambda i: (1.4 + .08 * (i * 5 % 4), ('#c9a0d8', '#e8b050', '#7fb0e0', '#e0806a')[i % 4])
_saal = [P(_K(i + j), -2.4 + i * 1.2 + (j % 2) * .6, y, 0, 'sitz') for j, y in enumerate((-2.4, -1.4)) for i in range(4)] + [P(_K(3), -1.2, -.4, 0, 'sitz')]
if DUNKEL:
    F9(_S, 'v_laken', (0, -2.9, 1.55), (0, 1.4, 1.4), 30, puppen=[P(_K(i), -1.8 + i * 1.2, -1.4, 0, 'sitz') for i in range(4)])
    F9(_S, 'v_saal', (2.3, -3.0, 1.7), (-.6, 1.4, 1.3), 25, .4, 0, _saal)
    F9(_S, 'v_hinten', (-2.4, 3.0, 1.5), (.5, 2.1, 1.1), 28, .2, 1, [P(DU, -.75, 2.1), P(JULE, .9, 2.5)])
else:
    F9(_S, 'b_tisch', (-.5, -1.9, 1.45), (1.6, .5, 1.0), 30, .3, 0, [P(DU, 1.0, -.05)])
    F9(_S, 'b_saal', (2.6, 1.7, 1.7), (-.4, -2.4, 1.1), 25, .3, 0, _saal + [P(DU, 1.0, -.05), P(BRANDT, -.6, .3)])
