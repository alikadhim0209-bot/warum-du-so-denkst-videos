"""Kamerafahrten Stadion (Folge 6). Gemeinsame Kameras stehen in sets/e6_haus_bau.py."""
N, v = 'e6_stadion', ANSICHT
H.kameras(N, v, {'m': 'tot halb', 'a': 'tot halb tuer kfen', 'o': 'tot'}[v])
H.Q(N, v + '_weit', ((18, -46, 19), (.6, 2, 1.5), 28))
if v == 'm':
    H.Q(N, 'm_spur', ((4.4, -3.6, .85), (2.6, -.5, .35), 30), ((4.1, -3.6, .85), (2.6, -.5, .35), 30))
if v == 'a':
    H.Q(N, 'a_tafel', ((-3.5, -16, 3.2), (-22, 42, 20), 95))
