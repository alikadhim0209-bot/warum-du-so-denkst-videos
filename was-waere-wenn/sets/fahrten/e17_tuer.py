"""Fahrten Haustuer und Gurkenfeld (Folge 17). weg(): Reserve 25 %, geplanter Weg = k.weg([0, .8])."""
from functools import partial
_F = partial(BH.F, 'e17_tuer', ANSICHT, flicken=9 if '--final' in sys.argv else 2)
HA, DF = P(HARMS17, 0, .75), P(DU17, .3, -1.1)
if ANSICHT == 'a':
    DRAUS = gruppen('h', 'tuer', 'klappe', 'blatt', 'fassade')                 # Kamera steht in der Tuer: Wand und Blatt unsichtbar
    _F('ueber', *weg((-.6, -3.2, 1.78), (.22, .75, 1.16), (-.5, -2.85, 1.74), (.2, .75, 1.18), 31), puppen=[HA, DF])
    _F('bauer', *weg((.32, -1.15, 1.5), (.04, .75, 1.32), (.2, -.8, 1.46), (.03, .75, 1.34), 26), puppen=[HA], ohne=DRAUS)
    _F('glas', *weg((.2, -.22, 1.34), (.6, 1.05, 1.1), (.32, .12, 1.28), (.58, 1.05, 1.12), 34), puppen=[HA], ohne=DRAUS)
    _F('du', *weg((.1, 1.25, 1.42), (.3, -1.1, 1.08), (.18, .85, 1.36), (.3, -1.1, 1.1), 34), puppen=[DF], ohne=DRAUS)
elif ANSICHT == 'd':
    _F('gurke', *weg((-.3, 3.55, 1.34), (.14, 5.25, 1.2), (-.1, 3.95, 1.3), (.13, 5.25, 1.18), 34))
    _F('korb', *weg((-.35, 3.1, 1.75), (.85, 5.6, .5), (.05, 3.45, 1.6), (.92, 5.6, .45), 30))
else:
    b_ = [((-.62, -2.5, .3), (.02, -.03, .98), 29), ((-.55, -2.28, .3), (.03, -.18, .72), 29), ((-.46, -2.0, .3), (.06, -.36, .36), 29), ((-.4, -1.82, .3), (.08, -.42, .22), 29), ((-.36, -1.72, .3), (.08, -.43, .2), 29)]
    _F('brief', *b_, puppen=[P(DU17, .45, -.95)])
    _F('briefauf', *b_, puppen=[], ohne=gruppen('klappe'))
