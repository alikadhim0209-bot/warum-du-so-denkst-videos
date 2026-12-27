"""Fahrten Zahnarzt (Folge 11)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_zahnarzt', ANSICHT)
_du, _arzt = (SITZ[0], SITZ[1], SITZ[2], 1.45, '#2f8f8f', 'sitz'), P((1.8, '#f4f1ea'), *ARZT[:2])
# rein: in der Tueroeffnung, geradeaus ins Zimmer; auch als Bild HINTER einer offenen Tuer (04)
_F('rein', *zug((0, .06, 1.4), (0, 4.4, 1.22), (0, .5, 1.4), (.04, 4.4, 1.2), 25, 2), puppen=[_arzt])
# tot: DU sitzt im Stuhl, Zahnarzt daneben, Uhr im Bild, langsam heran (07)
_F('tot', *zug((-.24, -.6, 1.5), (-.06, 2.6, 1.2), (.0, .05, 1.44), (-.04, 2.6, 1.22), 25, 3), puppen=[_du, _arzt], ohne=gruppen('v'))
# nah: Gesicht im Stuhl, Lampe oben
_F('nah', *zug((-.2, .28, 1.36), (.27, 2.4, 1.28), (.0, .66, 1.32), (.27, 2.4, 1.28), 28, 2), puppen=[_du])
