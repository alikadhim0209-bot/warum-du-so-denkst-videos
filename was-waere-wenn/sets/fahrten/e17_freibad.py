"""Fahrten Freibad (Folge 17). Erster Buchstabe = Zustand: v voll, k Tag 70, n nach dem Regen. Immer nur einen Zustand je Aufruf:
  python3 sets/e17_freibad.py --view v --fahrt alle          (Entwurf)        ... --fahrt v_tafel --final   (fertig)
Probe mit Testfiguren: E11_PROBE=<ordner> E11_BILDER=alle python3 sets/e17_freibad.py --view v --fahrt alle
Jede Fahrt ist rund 25 % laenger als gebraucht: mit k.weg([.1, .85]) o. ae. einen Teil nehmen. GEPRUEFTE STANDORTE stehen als Testfiguren (x, y, z, hoehe, blick, farbe) hinter jeder Fahrt."""
_S, _W, _D, _M, _P = '#e2557a', '#f2c230', '#d8432f', '#4f9f7a', '#4f6fa8'          # Sommer, Wieland, DU, Mama, Papa
_so = (-2.2, 0, 0, 1.68, 150, _S)


def _kreis(c, r, z, W, linse, zz):
    return [((c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)), z), (c[0], c[1], zz), linse) for g in W]


F = {
    # ---- voll
    'v_oben': ([((5.2, -10.5, 9.4), (.4, 7.2, .2), 25), ((3.4, -8.6, 6.6), (-.4, 6.2, .3), 25), ((.6, -6.2, 3.7), (-1.9, 3.4, .8), 26), ((-2.0, -4.2, 1.75), (-2.9, .8, 1.32), 28)], [_so, (3.0, .2, 0, 1.8, -90, _W)]),
    'v_tafel': ([((-4.9, -4.5, 1.55), (-2.65, .5, 1.28), 30), ((-4.0, -2.75, 1.5), (-2.78, .5, 1.36), 31)], [_so]),
    'v_sommer': ([((-.35, -3.3, 1.5), (-2.0, .2, 1.22), 31), ((-1.05, -2.45, 1.45), (-2.0, .2, 1.3), 32)], [(-2.0, -.2, 0, 1.68, -70, _S)]),
    'v_wieland': ([((4.9, -4.1, .28), (3.0, .3, .95), 25), ((4.35, -4.15, .75), (3.0, .3, 1.15), 25.5), ((3.6, -4.1, 1.42), (3.0, .3, 1.28), 26)], [(3.0, .2, 0, 1.8, -90, _W), (4.5, .5, 0, 1.75, 180, _P), (1.5, .4, 0, 1.6, 0, _S), (2.2, -.6, 0, 1.1, 40, _D)]),
    'v_streit': (_kreis((1.75, -.1), 3.9, 1.46, (-116, -99, -82, -65), 29, 1.18), [(3.0, .2, 0, 1.8, 190, _W), (1.6, -.1, 0, 1.75, 0, _P), (.6, -.4, 0, 1.45, 10, _D)]),
    'v_lachen': ([((x - .35, -2.75, 1.35), (x, -.3, 1.22), 33) for x in (-1.3, .6, 2.5, 4.4)], [(-1 + i * .83, -.3, 0, h, -90, c) for i, (h, c) in enumerate(((1.45, _D), (1.75, _P), (1.6, _S), (1.7, _M), (1.5, _S), (1.8, _P), (1.3, _W)))]),
    # ---- Tag 70
    'k_tafel': ([((-3.3, -4.4, 2.3), (-1.9, 2.0, .72), 26), ((-2.55, -3.3, 2.05), (-1.75, 2.0, .82), 26)], [_so]),
    'k_becken': ([((1.2, 2.75, .30), (8.6, 4.7, -.10), 29), ((2.35, 3.0, .48), (8.8, 4.7, -.06), 29.5)], [(5, 1.8, 0, 1.15, 60, _D)]),
    'k_pfiff': ([((5.7, -2.5, 1.5), (3.85, .9, 1.2), 30), ((5.0, -1.75, 1.45), (3.8, .9, 1.3), 31)], [(3.4, .6, 0, 1.68, 0, _S)]),
    # ---- nach dem Regen
    'n_tafel': ([((-5.0, -4.2, 1.75), (-2.1, 1.2, 1.08), 28), ((-4.0, -3.1, 1.65), (-2.2, 1.0, 1.2), 28.5)], [_so]),
    'n_becken': ([((-2.1, .5, 1.0), (4.4, 7.4, -.1), 25), ((-.6, .95, .74), (5.4, 7.4, -.1), 26)], []),
}
fahrten('e17_freibad', {k: v for k, v in F.items() if k[0] == ANSICHT})
