"""Fahrten Ortsausgang (Folge 11, Kapitel 22). Testfiguren: weiss/schwarz = Nils (1.85), blau = DU, rot = Mama, lila = Frau Becker, braun = Herr Brandt."""
_N, _nz = '#2c2c38', lambda x: gh(x, .6)
_Z = [(-1.0, 1.55, 0, 1.45, 10, '#4f8fd0'), (-1.9, .75, 0, 1.72, 15, '#c8506a'), (-2.5, -.35, 0, 1.62, 25, '#8a5fc8'), (-1.7, -1.35, 0, 1.85, 35, '#8a5a3a')]
_f = lambda A_, B_, n: [(tuple(a + (b - a) * i / n for a, b in zip(A_[0], B_[0])), tuple(a + (b - a) * i / n for a, b in zip(A_[1], B_[1])), A_[2] + (B_[2] - A_[2]) * i / n) for i in range(n + 1)]
_bog = lambda c, r, z, W, l, zz: [((c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)), z), (c[0], c[1], zz), l) for g in W]
_oben = (0, YS, SITZ - .42, 1.85, 180, _N)
_weg = lambda x: (x, .6, _nz(x), 1.85, 0, _N)
F = {
    # Totale von hinten ueber die Zuschauer: Schild, Nils oben, dahinter die lange Strasse
    'a_tot': (_f(((-8.6, -.9, 1.9), (4, 1.3, 1.5), 27), ((-7.0, -.7, 1.8), (4, 1.4, 1.55), 27), 3), _Z + [_oben]),
    # Nils sitzt oben und guckt alle an: von unten, Himmel dahinter
    'a_oben': ([((-3.4, .7, 1.4), (.0, 2.72, 2.72), 32), ((-2.9, 1.15, 1.45), (.0, 2.72, 2.76), 32)], [_oben]),
    # sein Blick: Zuschauer von oben, dahinter das Dorf mit Turm
    'a_blick': (_f(((-.15, 2.75, 3.1), (-2.1, .1, 1.0), 21), ((-.3, 2.6, 3.05), (-3.6, .2, 1.35), 21), 3), _Z),
    # Kreis um die Zuschauer: Gesichter im Abendlicht, nacheinander Mama, Frau Becker, Herr Brandt, DU
    'a_kreis': (_bog((-1.8, .1), 4.0, 1.5, (-62, -46, -30, -14, 2, 18), 30, 1.3), _Z),
    # Nils springt auf der anderen Seite herunter: seitlich, tief, Grenze und Loewenzahn vorn
    'a_sprung': (_f(((1.4, -3.2, .75), (.35, 2.4, 1.35), 27), ((2.3, -2.9, .75), (.45, 2.3, 1.3), 27), 1), [(1.1, 2.6, 0, 1.85, 0, _N), _Z[0]]),
    # er geht: Kamera faehrt an der Schulter von DU vorbei ueber die Grenze, die Strasse bis zum Horizont (Nils bei 10, 20, 50 m; im Film eine Figur)
    'a_weg': (_f(((-3.4, -.9, 1.75), (18, .7, 1.45), 32), ((-1.4, -.7, 1.7), (30, .6, 1.75), 40), 2), [_Z[0], _weg(10), _weg(20), _weg(50)]),
    # Tele: der Hut wird immer kleiner (30, 75, 140 m)
    'a_fern': (_f(((-.6, -.6, 1.7), (60, .6, 2.6), 70), ((1.0, -.5, 1.7), (60, .6, 2.6), 78), 1), [_weg(30), _weg(75), _weg(140)]),
    # DU klopft ans Ortsschild: nah, Tafel gross im Bild
    'a_klopf': ([((-2.5, 3.5, 1.45), (-.1, 2.45, 1.5), 30), ((-2.1, 3.3, 1.45), (-.1, 2.45, 1.5), 31)], [(-.5, 1.85, 0, 1.45, 20, '#4f8fd0')]),
    # Holzkeil faellt auf die Strasse: tief am Asphalt, hinten klein das Schild und die Zuschauer
    'a_keil': (_f(((40.2, -.35, _nz(40) + .38), (30, .75, _nz(30) + .75), 36), ((39.7, -.2, _nz(40) + .34), (30, .75, _nz(30) + .75), 38), 1), [(38, .6, _nz(38), .12, 0, '#c9a26e')] + _Z),
    # Schluss: Flug zurueck und hoch, Dorf im Ruecken, Strasse in die Sonne
    'a_flug': (_f(((-4.8, -1.0, 2.9), (9, .9, 1.6), 26), ((-16.5, -5.4, 8.6), (12, 1, 1.2), 24), 7), _Z + [_weg(50)]),
}
fahrten('e11_schild', F)
# Teil D (Kap. 22): Gesichter nah, Nils von hinten nah
_g = lambda a, b, u: tuple(p + (q - p) * u for p, q in zip(a, b))
fahrten('e11_schild', {
    # Schwenk ueber drei Gesichter, wie Nils sie ansieht: Mama, Frau Becker, Herr Brandt
    'a_d_reihe': ([(p, z, 38) for p, z in (((.0, .15, 1.5), (-1.9, .75, 1.36)), ((-.02, .1, 1.5), (-2.15, .3, 1.36)), ((-.05, 0, 1.5), (-2.5, -.35, 1.33)), ((-.02, -.12, 1.52), (-2.15, -.85, 1.42)), ((.05, -.25, 1.54), (-1.7, -1.35, 1.5)))], _Z),
    'a_d_du': (_f(((.28, .72, 1.3), (-1.0, 1.55, 1.12), 34), ((.1, .84, 1.26), (-1.0, 1.55, 1.13), 35), 1), [_Z[0], _Z[1]]),
    # Sprung: hoch genug fuer den Hut, sinkt mit Nils hinunter
    'a_d_sprung': (_f(((1.15, -2.5, .95), (.35, 2.5, 1.85), 20), ((2.0, -2.4, .85), (.62, 2.5, 1.3), 23.5), 3), [(1.1, 2.6, 0, 1.85, 0, _N), _oben, _Z[0]]),
    # Nils klettert: von hinten, ganz im Bild, die Kamera steigt ein wenig mit
    'a_d_klettern': (_f(((-3.75, .95, 1.4), (0, 2.75, 1.42), 26), ((-3.6, 1.05, 1.5), (0, 2.75, 1.72), 26), 1), [(-.2, 2.75, .4, 1.85, 0, _N)]),
    # DU klopft: von der Strassenmitte aus, Gesicht im Profil, Tafel daneben
    'a_d_klopf': (_f(((-2.35, .12, 1.4), (-.22, 2.2, 1.46), 32), ((-2.02, .42, 1.38), (-.22, 2.18, 1.42), 33), 1), [(-.52, 2.08, 0, 1.45, 0, '#4f8fd0')]),
    # Keil gross im Vordergrund, dahinter Strasse, Schild und Zuschauer
    'a_d_keil': (_f(((38.98, .02, _nz(39) + .24), (37.0, .66, _nz(37) + .13), 34), ((38.8, .1, _nz(38.8) + .2), (37.0, .66, _nz(37) + .13), 36), 1), [(38, .5, _nz(38), .12, 0, '#c9a26e')] + _Z),
    # hinter Nils auf der Strasse: Hand in die Tasche, etwas faellt
    'a_d_tele': (_f(((34.6, -.5, _nz(34.6) + 1.15), (38.6, .62, _nz(38.6) + 1.0), 36), ((35.0, -.4, _nz(35) + 1.12), (38.6, .62, _nz(38.6) + 1.0), 37), 1), [_weg(38.4)]),
})
