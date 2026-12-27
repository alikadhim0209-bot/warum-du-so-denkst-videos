"""Fahrten Nils' Zimmer (Folge 11)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_nils', ANSICHT)
_w, _h, _b, _d = gruppen('nw'), gruppen('nh'), gruppen('nb'), gruppen('nd')
_p = [P(DU, -1.15, .02), P(NILS, -2.05, .12)]
_F('tot', *zug((-.5, 2.75, 1.55), (-3.1, .25, .95), (-1.0, 2.35, 1.48), (-3.2, .3, 1.0), 25, 2), puppen=[P(NILS, -3.35, .75)])
_F('tuer', *zug((-4.0, 1.9, 1.5), (-.5, -.05, 1.08), (-3.4, 1.5, 1.46), (-.4, -.05, 1.12), 27, 2), puppen=[P(NILS, -1.0, .1)])
_F('kreis', *kreis(-1.62, .1, 2.3, 138, 52, 1.38, 1.18, 28, 11), puppen=_p)
_F('spalt', *zug((-2.6, 1.55, 1.5), (-.35, .1, 1.25), (-2.15, 1.25, 1.46), (-.32, .12, 1.3), 31, 2), puppen=[P(NILS, -.62, .32)])
_F('ueberdu', *zug((-.42, .5, 1.5), (-2.15, .05, 1.38), (-.62, .55, 1.48), (-2.1, .08, 1.42), 30, 2), puppen=_p, ohne=_d)
_F('uebernils', *zug((-3.55, 1.5, 1.72), (-1.2, .05, 1.15), (-3.25, 1.4, 1.68), (-1.15, .05, 1.18), 31, 2), puppen=_p)
_F('bank', *zug((-1.7, 2.45, 1.5), (-3.95, .8, 1.0), (-2.0, 1.95, 1.42), (-4.0, .8, 1.02), 28, 2), puppen=[P(NILS, -3.55, .5)])
_F('buendel', *zug((-1.75, .2, 1.05), (-.6, -1.05, .72), (-1.35, -.2, .95), (-.55, -1.05, .72), 31, 2))
_F('werkzeug', *zug((-1.9, .6, 1.5), (-3.2, 3.0, 1.25), (-2.9, .9, 1.46), (-3.5, 3.0, 1.3), 27, 3), puppen=[P(NILS, -3.3, 2.1)])
if ANSICHT == 'a':
    # a_boden (Kap. 02): tief, DU sitzt mit der abgerissenen Klinke vor der Tuer, Nils steht daneben
    _F('a_boden', *zug((-3.5, 1.55, .85), (-1.05, -.18, 1.0), (-3.1, 1.3, .85), (-1.05, -.15, .96), 24, 2), puppen=[P(DU, -1.05, .1), P(NILS, -1.75, -.45)])
    # a_platte (Kap. 04): dicht ueber der Hobelbank, dort entsteht der Keil
    _F('a_platte', *zug((-3.55, 1.5, 1.4), (-4.45, .95, .88), (-3.68, 1.42, 1.34), (-4.45, .95, .88), 38, 2))
