"""Fahrten Antarktis (Folge 11, Kapitel 09). Testfiguren: blau = DU (1.45), braun = Herr Brandt (1.85), bunt = Klasse (1.40), dunkel = Pruefer."""
_D, _B = '#4f8fd0', '#8a5a3a'; _C = ('#e2503c', '#59b38a', '#ffcf3a', '#8a5fc8', '#3f86c9')
_T, _G = ('tuer', 0, .02, Z0, -90, '#f0742a'), ('tuer', 5.6, -5.2, 0, -90, '#ffc62e', 2)
_K = [(-4.6 + i * 1.0, -6.2 - j * .8 - .25 * (i % 2), 0, 1.4, 20, _C[(i * 2 + j) % 5]) for i in range(7) for j in range(4)]
_R = [(-.5 + 2.6 * math.cos(g * .4488), -8 + 2.6 * math.sin(g * .4488), 0, 1.4, math.degrees(g * .4488) + 90, _C[g % 5]) for g in range(14)]
_du, _br = (.05, -.5, Z0, 1.45, 90, _D), (1.75, -2.5, 0, 1.85, 200, _B)
_P = [(4.5, -6.7, 0, 1.75, 90, '#39415c'), (5.6, -6.9, 0, 1.85, 90, '#39415c'), (6.7, -6.6, 0, 1.7, 110, '#39415c')]
_bog = lambda c, r, z, W, l, zz: [((c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)), z), (c[0], c[1], zz), l) for g in W]
_f = lambda A_, B_, n: [(tuple(a + (b - a) * i / n for a, b in zip(A_[0], B_[0])), tuple(a + (b - a) * i / n for a, b in zip(A_[1], B_[1])), A_[2] + (B_[2] - A_[2]) * i / n) for i in range(n + 1)]
F = {
    # Ankunft: Totale mit Klasse, Station und Eisbergen, langsam heran
    't_tot': (_f(((-3.6, -18.5, 2.1), (.6, 0, 1.9), 25), ((-1.6, -16.6, 1.9), (.6, 0, 1.9), 25), 2), [_T, _br, _du] + _K),
    # seitlich an Fahnen vorbei (Vordergrund) auf die Zweierreihen
    't_reihe': (_f(((10.6, -4.6, 1.5), (-1.5, -6.6, 1.0), 28), ((8.6, -8.6, 1.5), (-1.5, -6.4, 1.0), 28), 3), [_br] + _K),
    # DU ruettelt an der Stationstuer, nah
    't_ruettel': ([((-1.75, -2.3, 1.75), (.0, -.4, 1.5), 32), ((-1.35, -2.6, 1.7), (.0, -.4, 1.5), 32)], [_T, _du]),
    # Gegenblick von der Tuer: 28 Kinder gucken DU an
    't_gegen': ([((-.72, -.28, 2.15), (-.9, -8, .8), 26), ((-.3, -.25, 2.1), (-.9, -8, .8), 26)], [(.42, -1.0, Z0, 1.45, -90, _D), _br] + _K),
    # DU und Herr Brandt: halber Kreis
    't_kreis': (_bog((1.35, -3.0), 3.5, 1.45, (-146, -130, -114, -98, -82, -66, -50), 30, 1.15), [_T, (2.0, -3.0, 0, 1.85, 190, _B), (.7, -3.0, 0, 1.45, 0, _D)]),
    # alle laufen im Kreis, damit keiner festfriert: Kamera wandert aussen mit
    't_runde': (_bog((-.5, -8), 6.6, 1.7, (-72, -58, -44, -30, -16), 27, .8), _R + [(-.5, -8, 0, 1.85, 200, _B)]),
    # die gelbe Tuer steht auf dem Eis: Fahrt von der Station hinueber
    't_gelb': (_f(((.6, -11.6, 1.5), (2.2, -2.5, 1.35), 27), ((3.4, -12.2, 1.5), (5.4, -4.8, 1.25), 27), 3), [_T, _G] + _P + [(1.0, -5.0, 0, 1.45, 0, _D)]),
    # die drei Pruefer nah, Klemmbretter, unten klemmt der Keil
    't_pruefer': ([((2.6, -9.6, 1.5), (5.6, -5.9, 1.15), 30), ((3.2, -9.9, 1.45), (5.6, -5.9, 1.15), 30)], [_G] + _P),
    # Flug ueber Meer und Eisberge herein
    't_flug': (_f(((-21, -30, 12.5), (4, 14, 0), 24), ((-6.2, -13.2, 2.6), (.8, 0, 1.6), 26), 8), [_T, _G, _br] + _K),
}
fahrten('e11_eis', F)
# ---- Teil C (Kap. 17) ----
fahrten('e11_eis', {
    # c_trag: gelbe Doppeltuer auf dem Eis; gleicher Bildaufbau wie e11_wueste_t_c_trag
    't_c_trag': ([((5.32, -9.5, 1.2), (5.42, -5.2, 1.12), 28), ((5.62, -9.3, 1.2), (5.62, -5.2, 1.12), 28)], [_G]),
})
