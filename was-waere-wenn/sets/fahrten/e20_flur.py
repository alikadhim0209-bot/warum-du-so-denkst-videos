"""Kamerafahrten e20_flur (Folge 20). Name endet immer auf den Zustand: tot_t, nah_a ... Neue Fahrt: Zeile in ALLE (gilt in jedem Zustand) oder JE['t']. Bei s ist der Raum gekippt: Kamera in Weltmass, Ziele besser mit RAUM(...)."""
from e8_g2hilfe import F
_D = (*ANKER['neben'], 1.45, -80, '#eeb52c')
ALLE = {
    'tot': ([((.75, -3.0, 1.4), (.2, 1.5, .95), 22), ((.55, -2.75, 1.38), (.2, 1.5, .95), 22)], [_D]),
    'zettel': ([((.62, .15, .42), (.2, 1.55, .16), 30), ((.52, .3, .38), (.2, 1.55, .16), 30)], []),
}
F('e20_flur', {n + '_' + ANSICHT: v for n, v in ALLE.items()})
# ---- Kapitel 08 papier ----
if ANSICHT == 's':
    F('e20_flur', {n + '_s': v for n, v in {
        'k08_loch': ([(RAUM(.35, -.35, 1.75), RAUM(.12, 1.55, .12), 27), (RAUM(.32, -.1, 1.6), RAUM(.12, 1.55, .12), 27)], [(*RAUM(-.35, 1.5), .5, 0, '#eeb52c')]),
        'k08_du': ([(RAUM(.62, -.85, .72), RAUM(-.2, 1.9, .66), 27), (RAUM(.55, -.6, .7), RAUM(-.2, 1.9, .66), 28)], [(*RAUM(-.05, 1.05), .7, -80, '#eeb52c'), (*RAUM(-.75, 2.0), 1.0, -70, '#e2557a')]),
        'k08_wand': ([(RAUM(1.2, -1.2, 1.35), RAUM(2.35, 1.0, 1.0), 26), (RAUM(1.3, -1.0, 1.35), RAUM(2.35, 1.0, 1.0), 26)], [(*RAUM(2.7, .75), 1.3, -120, '#b0492f')]),
    }.items()})
