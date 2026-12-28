"""Fahrten im Bus (Folge 14, Teil C)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e14_bus', ANSICHT)
PAPA, BECK = (1.85, '#8fc4e8'), (1.6, '#e2557a')
_li, _heck, _fr, _ka, _re = gruppen('links'), gruppen('heck', 'sitze'), gruppen('front'), gruppen('kabine'), gruppen('rechts')
_du, _pa, _be = P(DU, -3.95, .42, .36), P(PAPA, -4.33, -.62, .36, 'sitz'), P(BECK, -2.1, .53, .36, 'sitz')
# vorn: aus dem Gang nach vorn, Papa von hinten, DU daneben, Schild und Uhr oben
_F('vorn', *zug((-1.5, .16, 1.78), (-5.2, -.05, 1.72), (-2.15, .12, 1.76), (-5.2, -.02, 1.78), 24, 3), puppen=[_du, _pa])
# seite: quer von der Fahrerseite (Wand links weg): Papa vorn links, DU, dahinter Tuer und Fenster
_F('seite', *zug((-3.7, -3.5, 1.68), (-4.05, .4, 1.52), (-3.95, -3.0, 1.66), (-4.1, .4, 1.55), 30, 3), puppen=[_du, _pa], ohne=_li)
# ueber: ueber Papas Schulter auf DU, dahinter der ganze Bus
_F('ueber', *zug((-5.05, -1.02, 1.78), (-3.7, .45, 1.42), (-4.95, -.8, 1.74), (-3.72, .45, 1.42), 27, 3), puppen=[_du, _pa, _be], ohne=_fr + _li)
# papa: von der Tuer auf Papa, dahinter Fahrerfenster
_F('papa', *zug((-3.6, .95, 1.72), (-4.5, -.62, 1.5), (-3.8, .7, 1.68), (-4.45, -.62, 1.5), 32, 3), puppen=[_pa])
