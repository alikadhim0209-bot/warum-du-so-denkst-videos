"""Fahrten e18_bach. Namen <ansicht>_<name>. Probe: E11_PROBE=<ordner> [E11_EINS=1]"""
from functools import partial
import e11_bhilfe
from e11_bhilfe import zug, kreis
_F = partial(e11_bhilfe.F, 'e18_bach', ANSICHT, **({} if '--final' in sys.argv else {'flicken': 0}))
_zwei = [P(PAPA, -1.05, 0), P(PAPA, 1.05, 0)]
if ANSICHT in 'tn':
    _F('weit', *zug((1.4, -8.2, 2.1), (0, 0, 1.45), (.6, -7.2, 1.9), (0, 0, 1.4), 27, 2), puppen=_zwei)
    _F('halb', *zug((-.35, -4.5, 1.35), (0, 0, .9), (.1, -3.9, 1.3), (0, 0, .92), 30, 2), puppen=_zwei)
    _F('nah', *zug((.14, -2.6, .95), (0, 0, .82), (.03, -2.05, .95), (.02, 0, .8), 33, 2), puppen=_zwei)
    _F('tief', *zug((.25, -3.6, .1), (0, .2, 1.15), (.1, -3.1, .06), (0, .2, 1.2), 26, 2), puppen=_zwei)
