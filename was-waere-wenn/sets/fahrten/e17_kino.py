"""Fahrten Kino (Folge 17). weg(): Reserve 25 %, geplanter Weg = k.weg([0, .8])."""
from functools import partial
_F = partial(BH.F, 'e17_kino', ANSICHT, flicken=9 if '--final' in sys.argv else 2)
_C = ('#b5803c', '#5f7690', '#6f8a5a', '#a85a4a', '#4f7f8a', '#7a5f8a')
SITZ = lambda *L: [(*ANKER['r%dp%d' % (k, i)], 1.6 + .07 * ((k * 3 + i) % 4), _C[(k + i) % 6], 'sitz') for k, i in L]
VOLL = SITZ(*[(k, i) for k in range(1, 6) for i in range(1, 11) if (k * 7 + i * 3) % 5 and (k, i) != (2, 6)]) + [(*ANKER['alter'], *ALT17, 'sitz')]
_F('leinwand', *weg((.75, -7.6, 2.15), (.1, 0, 2.3), (.35, -6.9, 2.1), (.04, 0, 2.38), 26), puppen=[p for p in VOLL if p[1] > -6])
_F('saal', *weg((1.7, -1.05, 2.15), (.1, -5.4, 1.25), (.75, -1.2, 2.0), (.02, -5.4, 1.28), 23), puppen=VOLL)
_F('alter', *weg((.95, -1.75, 2.02), (.36, -3.95, 1.16), (.72, -2.1, 1.92), (.34, -3.95, 1.16), 36), puppen=VOLL)
