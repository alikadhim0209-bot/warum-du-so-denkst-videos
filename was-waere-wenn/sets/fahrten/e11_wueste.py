"""Fahrten Wueste (Folge 11, Kapitel 01). Testfiguren: rot = Paketbote (1.85), blau = DU (1.45)."""
_D, _B, _T = '#4f8fd0', '#e0a03a', ('tuer', 0, .02, .05, -90, '#9a7a5a')
_h = lambda x, y, z: (x, y, float(hoehe(np.array([x]), np.array([y]))[0]) + z)
_bog = lambda c, r, z, W, l, zz: [((c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)), z), (c[0], c[1], zz), l) for g in W]
_du, _bote, _rot = (.05, -.5, 0, 1.45, 90, _D), (-1.35, -1.55, 0, 1.85, 40, _B), ('tuer', 5.0, -.9, 0, -90, '#d8362f')
F = {
    # erste Einstellung des Films: DU nah am Tuergriff (Gesicht im Halbprofil), dann zieht die Kamera weg und hoch, bis nur noch Wueste da ist
    't_auftakt': ([((-1.6, -1.35, 1.28), (-.02, -.42, 1.12), 32), ((-1.9, -2.05, 1.36), (.1, -.36, 1.16), 29), ((-2.3, -3.2, 1.5), (.1, -.2, 1.25), 28), ((-3.3, -5.4, 1.85), (.2, 0, 1.4), 27), ((-4.4, -8.2, 2.5), (.3, .4, 1.6), 26), ((-5.5, -11.4, 3.5), (.4, .8, 1.8), 25), ((-6.5, -15, 4.8), (.4, 1.2, 2.0), 24)], [_T, _du]),
    # DU ruettelt: von der Wandseite, Gesicht zur Kamera, hinten Duenen
    't_ruettel': ([((2.3, -1.6, 1.3), (-.05, -.3, 1.15), 32), ((1.95, -2.0, 1.26), (-.05, -.3, 1.15), 32)], [_T, _du]),
    # DU geht einmal um die Huette: hinten ist keine Tuer, nur ein Schild (DU laeuft von +x nach -x an der Rueckwand entlang)
    't_hinten': ([(_h(3.2, 7.4, 1.5), (.2, 2.6, 1.15), 28), (_h(1.7, 7.8, 1.5), (-.1, 2.6, 1.15), 28), (_h(.2, 7.9, 1.5), (-.5, 2.6, 1.15), 28)], [(.9, 3.5, H_(.9, 3.5), 1.45, 230, _D)]),
    # die Spur: DU verschwindet hinten um die Ecke, vorn geht die Huettentuer auf und Beine in Hausschuhen tragen die rote Tuer hinaus
    't_spur': ([((5.6, -4.6, 1.5), (.9, .4, 1.15), 27), ((4.5, -5.3, 1.45), (.9, .3, 1.15), 27)], [_T, (2.05, 3.0, H_(2.05, 3.0), 1.45, 150, _D), ('tuer', 1.2, -1.1, 0, -90, '#d8362f')]),
    # Gespraech DU und Paketbote: halber Kreis
    't_kreis': (_bog((-.65, -1.15), 3.3, 1.42, (-150, -134, -118, -102, -86, -70, -54), 30, 1.1), [_T, (.05, -.75, 0, 1.45, 210, _D), _bote]),
    # seitlich mit Vordergrund (Kisten, Regenmesser) vorbei auf beide
    't_seite': ([((-3.9, -3.3, 1.12), (-.5, -1.0, 1.1), 30), ((-3.0, -4.0, 1.18), (-.5, -1.0, 1.1), 30), ((-2.0, -4.4, 1.22), (-.5, -1.0, 1.1), 30)], [_T, (.05, -.75, 0, 1.45, 210, _D), _bote]),
    # Blick nach links, Blick nach rechts: nur Sand (Kamera an der Huette, schaut ins Leere)
    't_links': ([((1.9, -2.3, 1.5), (-9, -5.2, 1.3), 26), ((1.5, -2.45, 1.5), (-9, -6.2, 1.3), 26)], [(-.75, -2.6, 0, 1.45, 200, _D)]),
    't_rechts': ([((-1.5, -2.5, 1.5), (9, -7.6, 1.3), 26), ((-1.1, -2.65, 1.5), (9, -6.6, 1.3), 26)], [(1.05, -3.2, 0, 1.45, -20, _D)]),
    # Gegenblick von der Tuer nach draussen: DU und Bote von vorn/ueber die Schulter, dahinter die Leere
    't_gegen': ([((1.1, -.5, 1.62), (-1.2, -5.0, 1.05), 27), ((.6, -.42, 1.62), (-1.0, -5.0, 1.05), 27)], [(.55, -2.35, 0, 1.45, 205, _D), (-1.25, -3.0, 0, 1.85, 20, _B)]),
    # die rote Tuer steht da: Schwenk von der Huette hinueber
    't_rot': ([((.4, -5.6, 1.45), (.8, -.4, 1.25), 27), ((1.2, -5.7, 1.45), (2.6, -.6, 1.2), 27), ((2.1, -5.6, 1.45), (4.3, -.8, 1.15), 27)], [_T, _rot, (2.6, -2.0, 0, 1.45, 25, _D)]),
    # nah an der roten Tuer, Hand an die Klinke
    't_rotnah': ([((2.3, -3.1, 1.4), (4.9, -1.1, 1.08), 31), ((2.65, -2.85, 1.35), (4.9, -1.1, 1.1), 31)], [_rot, (4.9, -1.45, 0, 1.45, 80, _D)]),
    # Flug ueber die Duenen herunter zur Huette
    't_flug': ([(tuple(a + (b - a) * i / 8 for a, b in zip((-17, -24, 11.5), (-4.6, -7.4, 2.0))), tuple(a + (b - a) * i / 8 for a, b in zip((-1, 6, 1.0), (.6, 0, 1.45))), 25 + i / 4) for i in range(9)], [_T, _rot, _du, _bote]),
    # ---- Kapitel 01, Bau (Teil A), nur ergaenzt ----
    # ganz nah: schwarzer Ring und Klinke an der Huettentuer, DUs Gesicht rechts angeschnitten
    't_a_ring': ([((-.22, -1.12, 1.2), (.4, -.1, 1.04), 32), ((-.04, -.98, 1.16), (.42, -.1, 1.03), 32)], [_T, (.78, -.42, 0, 1.45, 150, _D)]),
    # DU ruettelt noch mal, Gesicht zu uns, rechts tief dahinter die Duenen: dort laeuft unscharf die rote Tuer
    't_a_fern': ([((-1.75, -1.0, 1.28), (.55, -.36, 1.12), 31), ((-1.45, -1.05, 1.27), (.6, -.4, 1.13), 31)], [_T, (.76, -.42, 0, 1.45, 160, _D), ('tuer', 9, 1.2, 0, -90, '#d8362f')]),
    # von oben auf das Klemmbrett, dahinter unscharf die untere Haelfte der Huettentuer (Hausschuhe laufen zurueck)
    't_a_block': ([((.0, -2.75, 1.62), (-.22, -1.0, .72), 31), ((-.06, -2.6, 1.6), (-.2, -1.0, .74), 31)], [_T, (-.25, -1.25, 0, 1.45, 215, _D), (-1.1, -1.75, 0, 1.85, 30, _B)]),
    # nah auf den Paketboten
    't_a_bote': ([((.35, -1.95, 1.42), (-1.35, -1.55, 1.42), 33), ((.12, -1.9, 1.44), (-1.35, -1.55, 1.44), 33)], [(-1.35, -1.55, 0, 1.85, -10, _B)]),
    # ganz nah am rechten Pfosten der roten Tuer: DUs Aermel streift ueber die nasse Farbe
    't_a_aermel': ([((5.5, -2.2, .9), (5.4, -.95, .74), 46), ((5.36, -2.12, .88), (5.35, -.95, .74), 46)], [_rot, (5.1, -1.0, 0, 1.45, 90, _D)]),
}
fahrten('e11_wueste', F)
# ---- Teil C (Kap. 16, 17) ----
_N, _P = ('tuer', 2.6, -2.6, .3, -90, '#d8362f'), (3.9, -2.9, 0, 1.85, 180, _B)
fahrten('e11_wueste', {
    # c_bote: der Paketbote trifft in der Wueste eine Tuer auf zwei Beinen (0 bis .25), am Ende (.5 bis 1) sieht man dahinter DU an der Huettentuer ruetteln
    't_c_bote': ([((2.2, -5.9, 1.35), (3.2, -2.7, 1.12), 28), ((2.7, -5.2, 1.12), (3.15, -2.65, .95), 28), ((3.2, -5.5, 1.3), (3.1, -2.5, 1.1), 28), ((3.8, -5.95, 1.45), (2.8, -2.1, 1.18), 28), ((4.4, -6.3, 1.5), (2.37, -1.73, 1.2), 28)], [_T, _du, _N, _P]),
    # c_trag: rote Tuer steht oder geht; gleicher Bildaufbau wie e11_strand_t_c_trag und e11_eis_t_c_trag
    't_c_trag': ([((4.72, -5.2, 1.2), (4.82, -.9, 1.12), 28), ((5.02, -5.0, 1.2), (5.02, -.9, 1.12), 28)], [_rot]),
})
