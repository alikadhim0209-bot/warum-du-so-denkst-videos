"""Fahrten Ortsschild (Folge 17). weg(): Reserve 25 %, geplanter Weg = k.weg([0, .8])."""
from functools import partial
_F = partial(BH.F, 'e17_ort', ANSICHT, flicken=9 if '--final' in sys.argv else 2)
MA, FA = P(ALT17, 3.76, 4.62, .82, 'sitz'), P(PAPA17, -4.35, 4.98, .92, 'sitz')
_F('seite', *weg((-3.1, -5.4, 1.6), (-1.7, 5.0, 1.5), (2.7, -5.2, 1.6), (1.3, 5.0, 1.5), 25, 7), puppen=[MA, FA])
_F('mann', *weg((3.1, 1.75, 1.65), (3.72, 4.6, 1.6), (3.42, 2.2, 1.62), (3.74, 4.6, 1.6), 30), puppen=[MA, FA])
# vorn: Kamera steht im Regen und schaut schraeg zur Sonnenseite; die Wolke reicht hier ueber den ganzen Bus (muss die letzte Fahrt sein)
_F('vorn', *weg((-7.3, .9, 1.75), (-4.7, 4.9, 1.62), (-6.75, 1.5, 1.72), (-4.72, 4.9, 1.62), 30, 5), puppen=[MA, FA], vorher=lambda: himmelsgrenze(.95))
