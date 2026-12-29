"""Fahrten e17_stadt, Namen <ansicht>_<name>. tot = DER gemeinsame Ausschnitt (01, 02, 05, 07, 09, 11), in jeder Ansicht gleich."""
from functools import partial
import e11_bhilfe
from e11_bhilfe import zug, kreis
_F = partial(e11_bhilfe.F, 'e17_stadt', ANSICHT, **({} if '--final' in sys.argv else {'flicken': 0}))      # Entwurf ohne Flicken, sonst dreimal so lang
_F('tot', ((8, -172, 92), (8, -14, 0), 31), ((8, -160, 86), (8, -14, 0), 31))
_F('nah', ((14, -92, 46), (9, -20, 0), 32), ((13, -82, 41), (9, -18, 0), 32))
_F('schild', ((52, -66, 34), (74, 10, 0), 32), ((58, -58, 30), (80, 14, 0), 32))
_F('weit', ((-20, -120, 58), (70, 20, 0), 30), ((-10, -112, 55), (82, 20, 0), 30))
for _t in ('f', 'g08', 'g09', 'g10', 'g11', 'g12'):
    _p = os.path.join(ROOT, 'sets', 'fahrten', 'e17_stadt_%s.py' % _t)
    if os.path.exists(_p):
        exec(compile(open(_p, encoding='utf-8').read(), _p, 'exec'))
