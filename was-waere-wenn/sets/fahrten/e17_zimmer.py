"""Fahrten DUs Zimmer (Folge 17). weg(): Reserve 25 %, geplanter Weg = k.weg([0, .8])."""
from functools import partial
_F = partial(BH.F, 'e17_zimmer', ANSICHT, flicken=9 if '--final' in sys.argv else 2)
DS = P(DU17, .35, -.2)
if ANSICHT == 't':
    g_ = weg((.58, -5.0, 1.3), (.32, .2, 1.3), (.42, -4.2, 1.26), (.33, .2, 1.25), 74)
    _F('gesicht', *g_, puppen=[DS])
    _F('wuehlt', *weg((-.75, -2.55, 1.3), (1.85, .55, .82), (-.35, -2.2, 1.22), (1.85, .55, .82), 30), puppen=[P(DU17, 1.72, .5)])
    _F('boden', *weg((-1.05, -1.75, .25), (.1, .5, .3), (-.45, -1.75, .25), (.12, .5, .28), 26, 5), puppen=[])
    _F('wecker', *weg((-2.5, .72, .84), (-2.64, 2.1, .7), (-2.53, 1.02, .8), (-2.63, 2.1, .7), 52, 5))
    _F('gesichtov', *g_, puppen=[DS], vorher=lambda: zeigen(gruppen('vorhang'), False))               # muss die letzte sein: Vorhang weg
else:
    ZW = [P(MAMA17, -1.72, 1.42, .6, 'sitz'), P(DU17, -.98, 1.42, .6, 'sitz')]
    _F('bett', *weg((-2.0, -1.75, 1.32), (-.98, 1.5, 1.02), (-1.86, -1.35, 1.28), (-1.02, 1.5, 1.04), 30), puppen=ZW)
    _F('bettnah', *weg((-1.05, -1.3, 1.3), (-1.33, 1.42, 1.2), (-1.12, -.95, 1.28), (-1.33, 1.42, 1.2), 38), puppen=ZW)
    _F('fenster', *weg((.95, -1.15, 1.5), (.34, 2.2, 1.4), (.72, -.7, 1.46), (.34, 2.2, 1.4), 30), puppen=[P(DU17, .3, 1.7)])
    _F('licht', *weg((-.5, -3.5, 1.7), (-1.45, 1.6, .98), (-.85, -2.85, 1.55), (-1.55, 1.6, .98), 27), puppen=[])
if ANSICHT == 'n':   # Folge 19, Kapitel 12: Radio auf dem Nachttisch, DU auf der Bettkante
    _F('e19c_radio', *weg((-1.45, -1.2, 1.36), (-2.1, 1.7, 1.06), (-1.6, -.85, 1.32), (-2.15, 1.7, 1.06), 30), puppen=[])
if ANSICHT == 'n':   # Folge 19, Kapitel 05 (Teil A): DU steht nachts im Bett (-1.1, 1.75), Radio auf dem Nachttisch, Papa davor (.75, 1.2)
    _F('e19a_uebt', *weg((.55, -2.75, 1.45), (-.75, 1.5, 1.2), (.4, -2.35, 1.42), (-.72, 1.5, 1.22), 28), puppen=[])
