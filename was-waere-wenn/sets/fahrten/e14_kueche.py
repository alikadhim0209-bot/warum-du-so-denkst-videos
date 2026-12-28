"""Fahrten der Kueche (Folge 14). c_ = Teil C, b_ = Teil B (bitte am Ende anfuegen)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e14_kueche', ANSICHT)
PAPA = (1.85, '#8fc4e8')
if ANSICHT == 'n':
    _F('test', *zug((.3, -2.9, 2.0), (.3, .2, .0), (.3, -2.6, 2.0), (.3, .2, 0), 28, 2))
