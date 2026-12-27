"""Fahrten Bauwagen (Folge 11, Kapitel 23, Schluss des Films). Testfigur blau = DU (1.45) mit Broetchentuete."""
_D = '#4f8fd0'
_T, _K = ('tuer', 0, .02, ZB, -90, '#c9503a'), ('tuer', KX, .02, KZ, -90, '#3f8fe0')
_h = lambda x, y: (x, y, H_(x, y))
_du = (*_h(.05, -1.35), 1.45, 90, _D)
_f = lambda A_, B_, n: [(tuple(a + (b - a) * i / n for a, b in zip(A_[0], B_[0])), tuple(a + (b - a) * i / n for a, b in zip(A_[1], B_[1])), A_[2] + (B_[2] - A_[2]) * i / n) for i in range(n + 1)]
_bog = lambda c, r, z, W, l, zz: [((c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)), z), (c[0], c[1], zz), l) for g in W]
F = {
    # erstes Bild: Nebelwiese, Bauwagen und Klohaeuschen, langsam heran
    'm_tot': (_f(((-3.6, -10.4, 1.5), (-.6, .3, 1.65), 25), ((-3.0, -8.9, 1.5), (-.6, .3, 1.65), 25), 1), [_T]),
    # DU kommt aus dem Klo
    'm_klo': ([((-2.5, -3.6, 1.35), (-4.1, -.3, 1.2), 29), ((-3.0, -3.8, 1.35), (-4.1, -.3, 1.2), 29)], [(*_h(KX, -.95), 1.45, -70, _D)]),
    # Schwenk mit DU hinueber zum Bauwagen, Graeser und Pfuetzen vorn
    'm_schwenk': (_f(((-3.4, -5.4, 1.2), (-3.6, -.6, 1.2), 27), ((-.6, -5.6, 1.3), (.2, -.4, 1.45), 27), 5), [_T, (*_h(-1.9, -1.5), 1.45, 0, _D)]),
    # seitlich mit Vordergrund: am Saegebock vorbei auf die Tuer
    'm_seite': (_f(((4.6, -3.3, 1.15), (.3, -.6, 1.3), 28), ((3.0, -4.0, 1.2), (.2, -.6, 1.3), 28), 2), [_T, _du]),
    # Kreis um DU vor der Tuer: DU wartet, rennt nicht hinein
    'm_kreis': (_bog((.05, -1.2), 3.1, 1.4, (-160, -144, -128, -112, -96, -80, -64), 29, 1.2), [_T, _du]),
    # Keil und Spalt: nah auf die Schwelle, Lichtstreifen
    'm_keil': ([((-1.0, -2.2, 1.1), (.05, -.08, .72), 34), ((-.7, -1.85, 1.0), (.1, -.08, .70), 36)], [_T]),
    # Gegenblick aus der Tuer: DU mit der Tuete, dahinter Nebel und tiefe Sonne
    'm_gegen': ([((-.35, -.1, 1.95), (.6, -5, 1.35), 26), ((-.05, -.25, 1.9), (.6, -5, 1.35), 27)], [(*_h(.1, -2.5), 1.45, 90, _D)]),
    # Klopfen oder nicht: Gesicht im Profil an der Tuer, Fenster warm daneben
    'm_nah': (_f(((-2.2, -2.3, 1.45), (.25, -.5, 1.5), 32), ((-1.6, -2.3, 1.5), (.2, -.45, 1.55), 33), 1), [_T, (.0, -.55, .185, 1.45, 90, _D)]),
    # letztes Bild: hoch und zurueck, Wagen, Rohbau, Kran, alles im Nebel
    'm_flug': (_f(((-1.2, -5.2, 1.7), (.2, 0, 1.6), 27), ((-4.8, -13.4, 6.2), (.5, 2, 1.7), 24), 8), [_T, _du]),
}
fahrten('e11_wagen', F)
# Teil D (Kap. 23): Schluss, DUs Gesicht im Lichtspalt; Knoechel am Tuerblatt
fahrten('e11_wagen', {
    'm_d_keil': (_f(((1.3, -2.05, 1.2), (.2, -.1, .98), 34), ((1.02, -1.62, 1.06), (.27, -.1, .84), 36), 2), [_T]),
    'm_d_licht': (_f(((1.32, -1.8, 1.42), (.06, -.44, 1.3), 34), ((1.02, -1.46, 1.4), (.04, -.44, 1.32), 36), 2), [_T, (-.04, -.54, .185, 1.45, 74, _D)]),
})
