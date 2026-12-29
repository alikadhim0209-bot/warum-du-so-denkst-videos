"""Kamerafahrten e20_flur (Folge 20). Name endet immer auf den Zustand: tot_t, nah_a ... Neue Fahrt: Zeile in ALLE (gilt in jedem Zustand) oder JE['t']. Bei s ist der Raum gekippt: Kamera in Weltmass, Ziele besser mit RAUM(...)."""
from e8_g2hilfe import F
_D = (*ANKER['neben'], 1.45, -80, '#eeb52c')
ALLE = {
    'tot': ([((.75, -3.0, 1.4), (.2, 1.5, .95), 22), ((.55, -2.75, 1.38), (.2, 1.5, .95), 22)], [_D]),
    'zettel': ([((.62, .15, .42), (.2, 1.55, .16), 30), ((.52, .3, .38), (.2, 1.55, .16), 30)], []),
}
F('e20_flur', {n + '_' + ANSICHT: v for n, v in ALLE.items()})
