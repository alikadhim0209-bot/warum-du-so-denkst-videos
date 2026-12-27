"""Fahrten Zahnarzt (Folge 11)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_zahnarzt', ANSICHT, flicken=8 if '--final' in sys.argv else 4)          # duenner Lampenarm deckt viel auf: mehr Stuetzen und Flicken
_du, _arzt = (SITZ[0], SITZ[1], SITZ[2], 1.45, '#2f8f8f', 'sitz'), P((1.8, '#f4f1ea'), *ARZT[:2])
# rein: in der Tueroeffnung, geradeaus ins Zimmer; auch als Bild HINTER einer offenen Tuer (04)
_F('rein', *zug((0, .06, 1.4), (0, 4.4, 1.34), (0, .34, 1.4), (.03, 4.4, 1.36), 25, 4), puppen=[_arzt])
# tot: DU sitzt im Stuhl, Zahnarzt daneben, Uhr im Bild, langsam heran (07)
_F('tot', *zug((-.26, -.8, 1.5), (-.06, 2.6, 1.26), (.0, -.2, 1.46), (-.04, 2.6, 1.33), 25, 4), puppen=[_du, _arzt], ohne=gruppen('v'))
# nah: Gesicht im Stuhl, Lampe oben
_F('nah', *zug((-.2, -.05, 1.38), (.27, 2.4, 1.48), (.0, .35, 1.34), (.27, 2.4, 1.53), 28, 4), puppen=[_du], ohne=gruppen('v'))
# ---- Teil B ----
# b_nass: wie tot, aber tiefer gezielt: Uhr oben, Lache auf dem Boden unten im Bild (07)
_F('b_nass', *zug((-.52, -1.3, 1.48), (0, 2.5, 1.02), (-.34, -.98, 1.43), (.02, 2.5, 1.02), 24, 2), puppen=[_du, _arzt], ohne=gruppen('v'))
