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
# --- Teil B, Kapitel 09 erste Haelfte (nur auf Namen, nicht bei 'alle') ---
_BA = {
    't_b_thermo': ([((2.1, -3.1, 1.78), (.62, -.3, 1.52), 33), ((1.78, -2.95, 1.74), (.64, -.3, 1.52), 33)], [_T, (.48, -.45, Z0, 1.45, 35, _D)]),
    't_b_spass': (_f(((-5.6, -11.8, 1.75), (-1.6, -6.2, .75), 28), ((-3.6, -12.6, 1.6), (-1.0, -6.2, .8), 28), 2), [(-2.6, -7.6, 0, 1.85, -90, _B)] + _K),
    't_b_nah': ([((-2.3, -9.6, 1.5), (-1.5, -6.8, 1.28), 31), ((-1.9, -9.5, 1.45), (-1.45, -6.8, 1.3), 31)], [(-1.9, -6.9, 0, 1.45, -90, _D), (-.9, -6.8, 0, 1.85, -90, _B)]),
    't_b_ring': ([((-.8, -2.45, 1.72), (.3, -.1, 1.36), 33), ((-.55, -2.2, 1.66), (.32, -.1, 1.36), 33)], [_T, (.75, -.55, Z0, 1.45, 150, _D)]),
    't_b_pfeife': ([((-1.8, -8.75, 1.6), (-1.0, -6.8, 1.5), 34), ((-1.6, -8.6, 1.58), (-1.0, -6.8, 1.5), 34)], [(-1.0, -6.8, 0, 1.85, -100, _B)]),
    't_b_ganznah': ([((-2.45, -8.55, 1.32), (-1.9, -6.9, 1.17), 36), ((-2.28, -8.28, 1.27), (-1.9, -6.9, 1.17), 36)], [(-1.9, -6.9, 0, 1.45, -110, _D)]),
}
if 'alle' not in sys.argv: fahrten('e11_eis', _BA)
# ---- Teil B, zweite Haelfte (Z11 bis Z19) ----
if 'alle' not in sys.argv: fahrten('e11_eis', {
    # b_wind: DU halbnah im Schnee, Gesicht zu uns
    't_b_wind': ([((1.5, -9.1, 1.32), (1.15, -6.2, 1.08), 30), ((.95, -8.9, 1.3), (1.2, -6.2, 1.1), 30)], []),
    # b_umriss: ueber DUs Schulter auf die gelbe Tuer
    't_b_umriss': (_f(((.5, -10.6, 1.75), (4.3, -5.2, 1.1), 28), ((1.5, -10.1, 1.65), (4.7, -5.2, 1.12), 28), 2), [_G]),
    # b_gelb: Tuer frontal, langsam heran
    't_b_gelb': ([((4.8, -10.7, 1.2), (5.55, -5.2, 1.12), 30), ((5.15, -9.9, 1.2), (5.6, -5.2, 1.1), 30)], [_G]),
    # b_mess: Tuer von rechts vorn, ganze Figuren davor
    't_b_mess': ([((7.2, -9.7, 1.4), (5.45, -5.6, 1.02), 29), ((6.5, -10.0, 1.36), (5.45, -5.6, 1.02), 29)], [_G]),
    # b_keil: tief und nah auf den Holzkeil unter dem linken Fluegel
    't_b_keil': ([((4.72, -6.45, .46), (5.44, -5.32, .13), 32), ((4.95, -6.15, .34), (5.45, -5.31, .1), 32)], [_G]),
    # b_keil2: ganz nah von schraeg oben auf den Keil am halb offenen Fluegel
    't_b_keil2': ([((4.98, -6.62, .58), (5.27, -5.78, .05), 34), ((5.05, -6.46, .5), (5.27, -5.78, .05), 34)], [_G]),
    # b_zug: halbnah vor dem linken Fluegel (Prueferin beugt sich, DU zieht den Keil)
    't_b_zug': ([((3.7, -8.5, 1.2), (5.55, -5.95, 1.0), 31), ((4.1, -8.35, 1.15), (5.55, -5.95, .96), 31)], [_G]),
    # b_station: Stationstuer, ganze Figuren auf dem Gitterrost
    't_b_station': ([((2.5, -5.0, 1.55), (-.05, -.5, 1.4), 29), ((2.0, -5.2, 1.5), (0, -.5, 1.4), 29)], [_T, _du]),
    # b_lauf: vor DU her, von der Station zur gelben Tuer
    't_b_lauf': (_f(((3.3, -5.4, 1.35), (.9, -2.5, 1.12), 29), ((6.0, -8.9, 1.32), (3.9, -5.8, 1.02), 29), 4), []),
    # b_durch: genau hinter den Paaren, rechter Tuerpfosten frei
    't_b_durch': ([((6.05, -9.2, 1.6), (5.85, -5.3, 1.05), 30), ((6.1, -8.7, 1.52), (5.9, -5.3, 1.04), 30)], [_G]),
})
# b_thermo3: von rechts oben ueber das Gelaender auf DU und das Thermometer, nichts davor
if 'alle' not in sys.argv: fahrten('e11_eis', {'t_b_thermo3': ([((1.95, -2.7, 2.32), (.58, -.25, 1.56), 36), ((1.72, -2.55, 2.26), (.60, -.25, 1.57), 36)], [_T, (.42, -.46, Z0, 1.45, 35, _D)])})
# ---- Teil C (Kap. 17) ----
fahrten('e11_eis', {
    # c_trag: gelbe Doppeltuer auf dem Eis; gleicher Bildaufbau wie e11_wueste_t_c_trag
    't_c_trag': ([((5.32, -9.5, 1.2), (5.42, -5.2, 1.12), 28), ((5.62, -9.3, 1.2), (5.62, -5.2, 1.12), 28)], [_G]),
})
