"""Kamerafahrten Kreisverkehr (Folge 6). Gemeinsame Kameras stehen in sets/e6_haus_bau.py."""
N, v = 'e6_kreisel', ANSICHT
H.kameras(N, v, {'t': 'tot halb tuer kfen mfen raus', 'n': 'tot halb', 'o': 'tot'}[v])
if v == 't':
    H.Q(N, 't_quer', ((-2.6, -14.2, 1.3), (.6, -6, 1.0), 30), ((-2.0, -14.2, 1.3), (.6, -6, 1.0), 30))
    H.Q(N, 't_boden', ((1.2, -10.8, .45), (-.6, -9.0, .25), 35))
    H.Q(N, 't_spur', ((2.6, -3.4, 2.6), (2.6, -.2, .1), 32))
if v == 'o':
    H.Q(N, 'o_nah', ((.1, -2.9, 2.4), (3.0, .9, 2.75), 28), ((.4, -2.9, 2.4), (3.0, .9, 2.75), 28))
if v == 't':                                                                                    # Teil A, hook: Pferdenase eine Handbreit neben der Hauskante, Matti links im Fenster
    H.Q(N, 't_e6anase', ((4.74, -3.0, 2.75), (4.12, .2, 3.72), 33))
