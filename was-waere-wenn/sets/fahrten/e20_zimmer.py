"""Kamerafahrten e20_zimmer (Folge 20). s = schief."""
from e8_g2hilfe import F
TOT = ([((-.75, -3.55, .95), (.3, 1.2, 1.42), 20), ((-.65, -3.3, .95), (.3, 1.2, 1.42), 20)], [(-.35, -.55, .05, 1.45, -90, '#eeb52c')])
F('e20_zimmer', {'tot_' + ANSICHT: TOT})
# ---- Kapitel 08 papier ----
if ANSICHT == 's':
    F('e20_zimmer', {'k08_streit_s': ([(RAUM(.1, -3.1, 1.15), RAUM(.35, .4, .95), 24), (RAUM(.2, -2.9, 1.15), RAUM(.35, .4, .95), 24)], [(*RAUM(-.75, -.4), 1.45, -30, '#eeb52c'), (*RAUM(1.1, -.3), 1.8, 170, '#b0492f')]),
                     'k08_teppich_s': ([(RAUM(2.6, -2.7, .55), RAUM(-.2, .2, .75), 24), (RAUM(2.5, -2.4, .55), RAUM(-.2, .2, .75), 24)], [(*RAUM(.2, -.3), 1.8, 180, '#b0492f')])})
