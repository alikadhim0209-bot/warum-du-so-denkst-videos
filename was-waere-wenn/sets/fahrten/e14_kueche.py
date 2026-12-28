"""Fahrten der Kueche (Folge 14). c_ = Teil C, b_ = Teil B (bitte am Ende anfuegen)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e14_kueche', ANSICHT)
PAPA = (1.85, '#8fc4e8')
# ---- Teil B (Kap. 02) ----
if ANSICHT == 'n':
    # b_leit: LEITBILD "Lecker" (gleicher Aufbau in 05 und 07): Papa links mit der Dose, DU rechts
    _F('b_leit', *zug((.35, -2.35, 1.5), (.35, .5, 1.22), (.35, -1.95, 1.48), (.35, .5, 1.24), 28, 2), puppen=[])
# ---- Teil B, Kapitel 02 gurke (jede Fahrt nur in den Ansichten, die 02 braucht) ----
if ANSICHT in 'hmn':     # b_uhr: u 0 = Kuechentuer mit Uhr daneben, u 1 = Uhr gross. In h, m, n dieselbe Kamera (Zeitraffer durch Ueberblenden)
    _F('b_uhr', ((.35, -1.35, 1.45), (1.25, 2.2, 1.18), 27), ((.62, -.45, 1.62), (1.26, 2.3, 1.62), 30), ((.92, .45, 1.95), (1.27, 2.4, 2.1), 36), ((1.05, .95, 2.2), (1.27, 2.45, 2.38), 42), puppen=[P(PAPA, 1.25, 1.5)])
if ANSICHT == 'h':       # b_zeile: an der Kuechenzeile entlang auf Papa (-.72, 1.6), hinten Herd, Haube, Kuehlschrank; u 0 ganz, u 1 nah
    _F('b_zeile', *zug((1.45, -1.3, 1.4), (-1.05, 1.85, 1.0), (.55, .35, 1.5), (-.85, 1.75, 1.34), 29, 4, 33), puppen=[P(PAPA, -.72, 1.6)])
if ANSICHT in 'hn':      # b_brett: von oben auf das Brett (-.72, 2.04, .92)
    _F('b_brett', *zug((-.62, 1.60, 1.50), (-.72, 2.03, .92), (-.69, 1.70, 1.44), (-.72, 2.04, .92), 38, 2), puppen=[])
if ANSICHT == 'm':       # b_du: DU am Tisch (1.1, .15), hinten Tuer und Waschmaschine
    _F('b_du', *zug((-.35, -1.15, 1.3), (1.1, .5, 1.08), (.2, -.72, 1.22), (1.12, .3, 1.12), 30, 3, 33), puppen=[P(DU, 1.1, .15)])
if ANSICHT == 'n':
    _F('b_vier', *zug((.45, -1.75, .95), (-.35, .6, .78), (-.15, -1.15, 1.0), (-.6, .6, .85), 30, 3), puppen=[P((1.02, '#4f7fb8'), -.05, .3), P((1.3, '#8fc4e8'), -.85, .5)])
    _F('b_kuehl', *zug((-2.35, .2, 1.4), (-3.05, 1.8, 1.28), (-2.6, .5, 1.36), (-3.08, 1.8, 1.3), 35, 2), puppen=[])
    _F('b_spuele', *zug((1.05, -1.1, 1.4), (.4, 1.7, 1.08), (.7, -.35, 1.42), (.42, 1.7, 1.2), 29, 3), puppen=[P(PAPA, .05, 1.55), P(DU, .92, 1.35)])
if ANSICHT == 'n':
    _F('test', *zug((.3, -2.9, 2.0), (.3, .2, .0), (.3, -2.6, 2.0), (.3, .2, 0), 28, 2))
