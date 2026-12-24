"""Kamerafahrten Lindenstrasse (Folge 6). Gemeinsame Kameras stehen in sets/e6_haus_bau.py."""
N, v = 'e6_linde', ANSICHT
H.kameras(N, v, {'t': 'tot', 'n': 'tot tuer', 'l': 'tot halb', 'w': 'tot', 'm': 'tot halb tuer tuern'}[v])
if v == 't':
    H.Q(N, 't_klingel', ((1.35, -1.3, 1.5), (.85, 0, 1.4), 45))
if v == 'l':
    H.Q(N, 'l_ole', ((-1.0, -.6, 1.4), (.5, -3.7, 1.3), 30), ((-.7, -.6, 1.4), (.5, -3.7, 1.3), 30))
if v in 'lw':
    H.Q(N, v + '_matte', ((.7, -2.4, 1.15), (0, -.2, .2), 32), ((.4, -2.4, 1.15), (0, -.2, .2), 32))
if v in 'ln':
    H.Q(N, v + '_weit', ((.4, -3.5, 1.7), (14, -3.65, 1.2), 35))
if v == 'w':
    H.Q(N, 'w_nah', ((1.1, -1.9, .9), (-.1, -.5, .75), 35), ((.8, -1.9, .9), (-.1, -.5, .75), 35))
    H.Q(N, 'w_becker', ((-1.8, -2.2, 1.45), (1.6, 1.6, 1.3), 30), ((-1.4, -2.2, 1.45), (1.6, 1.6, 1.3), 30))
if v == 'n':
    H.Q(N, 'n_fern', ((9.0, -3.5, 1.45), (34, -3.6, .95), 85))
