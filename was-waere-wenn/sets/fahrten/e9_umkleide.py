"""Fahrten Umkleide, Folge 9. h_ = Licht an, d_ = dunkel, d_ballons = dunkel mit offener Tuer (die Kulisse trennt gemischte Aufrufe selbst)."""
_S = 'e9_umkleide'
_z = 'h' if HELL else 'd'
_leute = [P(DU, .35, 1.05, 0, 'sitz'), ente_puppe(1.25, 1.1, .45)]
if OFFEN:
    F9(_S, 'd_ballons', (1.6, -2.2, 1.5), (-.8, .8, 1.1), 27, .3, 0, [P(PAPA, -.7, .7)])
else:
    F9(_S, _z + '_tot', (-1.7, -2.6, 1.55), (.3, 1.2, .95), 27, puppen=_leute)
    F9(_S, _z + '_du', (-.9, -1.1, 1.25), (.35, 1.0, 1.0), 31, puppen=_leute)
    F9(_S, _z + '_ente', (.2, -1.0, 1.05), (1.25, 1.2, .65), 31, puppen=_leute)
    if HELL:
        F9(_S, 'h_tuer', (1.4, -.6, 1.4), (-2.4, -.6, 1.15), 28, .2, 0, [P(BRANDT, -2.0, -.6)])
