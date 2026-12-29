"""Fahrt Fotowand (Folge 17): 4,5 m seitlich im Abstand 1,1 m, dazu 25 % Reserve. Geplanter Weg = k.weg([0, .8])."""
from functools import partial
_F = partial(BH.F, 'e17_foto', ANSICHT, flicken=9 if '--final' in sys.argv else 2)
_F('reihe', *weg((.05, -1.13, 1.55), (.27, 0, 1.53), (4.5, -1.13, 1.55), (4.55, 0, 1.53), 29, 11))
