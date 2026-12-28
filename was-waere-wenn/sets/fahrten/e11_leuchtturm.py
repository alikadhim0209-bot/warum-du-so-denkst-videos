"""Fahrten Leuchtturm (Folge 11, Kapitel 16-19). Ansicht n = Nachmittag (Kap. 16 Anfang), s = Sturm (16 Ende bis 19). Testfigur blau = DU (1.45), weiss = Nils (1.85). Jede Fahrt heisst n_... bzw. s_..."""
_D, _T = '#4f8fd0', ('tuer', 0, .10, 0, -90, '#3f8f86')
_K = lambda v: v
_st, _si = (.05, -.55, 0, 1.45, 90, _D), (.0, -.50, 0, 1.45, -90, _D, .05)
_bog = lambda c, r, z0, z1, W, l, zz: [((c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)), z0 + (z1 - z0) * i / (len(W) - 1)), (c[0], c[1], zz), l) for i, g in enumerate(W)]
_f = lambda A_, B_, n: [(tuple(a + (b - a) * i / n for a, b in zip(A_[0], B_[0])), tuple(a + (b - a) * i / n for a, b in zip(A_[1], B_[1])), A_[2] + (B_[2] - A_[2]) * i / n) for i in range(n + 1)]
N = {
    # Kap. 16, erstes Bild: Flug um den Turm, ringsum nur Meer
    'n_flug': ([((23 * math.cos(math.radians(-150 + i * 5.6)), 2.4 + 23 * math.sin(math.radians(-150 + i * 5.6)), 13.5 - i * 1.05), (0, 1.8, 7.4), 22.5) for i in range(9)], [_T, _st]),
    # Totale vom Wasser, langsam heran: ganzer Turm mit Treppe
    'n_tot': (_f(((-7.4, -17.6, .9), (.4, 2, 6.9), 20), ((-6.2, -16.0, .9), (.4, 2, 6.9), 20), 1), [_T, _st]),
    # DU kommt heraus, schaut sich um: halber Kreis auf der Plattform
    'n_kreis': (_bog((0, -1.2), 3.6, 1.5, 1.35, (-158, -142, -126, -110, -94, -78, -62), 28, 1.2), [_T, (0, -1.3, 0, 1.45, -80, _D)]),
    # Gegenblick: ueber DUs Schulter aufs leere Meer
    'n_gegen': ([((.95, -.35, 1.85), (-.5, -12, .2), 25), ((.5, -.3, 1.85), (-.5, -12, .2), 25)], [(.1, -1.9, 0, 1.45, -90, _D)]),
    # "Hier ist kein Hut": DU mit Paket auf der Schwelle, seitlich am Gelaender vorbei
    'n_seite': (_f(((3.7, -2.1, 1.3), (.1, -.5, .8), 28), ((3.3, -3.0, 1.3), (.1, -.5, .8), 28), 1), [_T, _si]),
}
S_ = {
    # Sturm-Totale: dunkle See, Lampe brennt, DU klein auf der Schwelle
    's_tot': (_f(((-8.0, -17.6, 2.2), (.4, 2, 6.9), 20), ((-6.8, -16.0, 2.1), (.4, 2, 6.9), 20), 1), [_T, _si]),
    # Flug: von weit draussen, der Turm ist das einzige Licht
    's_flug': ([((26 * math.cos(math.radians(-62 - i * 5.2)), 2.4 + 26 * math.sin(math.radians(-62 - i * 5.2)), 9.5 - i * .75), (0, 1.8, 7.2), 23) for i in range(9)], [_T, _si]),
    # DU sitzt mit Hut und Karton an der Tuer, langsam heran (Kap. 16 Ende, 17)
    's_sitz': (_f(((-1.3, -3.7, 1.0), (.1, -.4, .75), 31), ((-.8, -2.9, .9), (.1, -.4, .72), 32), 1), [_T, _si]),
    # Hand und Keile von oben schraeg (Kap. 17: Tasche leer, drei Holzkeile auf den Steinplatten)
    's_keile': ([((-.35, -2.35, 1.2), (.5, -1.15, 0), 34), ((-.2, -2.325, 1.15), (.5, -1.15, 0), 35), ((-.05, -2.3, 1.1), (.5, -1.15, 0), 36)], [_T, _si]),
    # DU ruettelt: Gesicht im Halbprofil, hinten das Meer (Kap. 18)
    's_ruettel': ([((-1.75, -1.75, 1.4), (.05, -.35, 1.12), 31), ((-1.6, -1.925, 1.38), (.05, -.35, 1.12), 31), ((-1.45, -2.1, 1.36), (.05, -.35, 1.12), 31)], [_T, _st]),
    # DU dreht sich um: von vorn, Tuer im Ruecken
    's_dreht': ([((.55, -3.2, 1.3), (0, -.5, 1.1), 32), ((.25, -2.9, 1.28), (0, -.5, 1.1), 33)], [_T, (.05, -.75, 0, 1.45, -90, _D)]),
    # Gegenblick: nichts, nur Meer. Kamera steht in der Tuer, schaut ueber DU hinaus
    's_gegen': ([((-.75, -.35, 1.9), (.9, -14, .2), 24), ((-.35, -.32, 1.88), (.6, -14, .3), 24)], [(.15, -1.9, 0, 1.45, -90, _D)]),
    # Blick ohne DU (nach dem Augenzumachen): sinkt langsam, die Welle steht an der Treppe
    's_leer': ([((0, -1.6, 1.55), (0, -14, .1), 22), ((0, -1.9, 1.35), (0, -14, .1), 22)], []),
    # Welle an der Treppe holt den Karton: tief, seitlich, Stufen vorn
    's_treppe': (_f(((-2.6, -6.4, 1.1), (.3, -2.6, .15), 27), ((-1.6, -6.8, 1.1), (.3, -2.6, .15), 27), 1), [_T, (.1, -1.6, 0, 1.45, -90, _D)]),
    # Klopfen, zwei Zentimeter: ganz nah an Tuerblatt und Faust (Kap. 19)
    's_klopf': ([((-.95, -.85, 1.32), (.12, -.02, 1.12), 42), ((-.8, -.78, 1.28), (.12, -.02, 1.12), 45)], [_T]),
    # Nils macht auf: DU und Nils im Profil, Licht faellt heraus
    's_offen': (_f(((-2.6, -2.5, 1.5), (0, -.35, 1.25), 30), ((-2.0, -2.2, 1.45), (0, -.3, 1.3), 31), 1), [(.0, -.95, 0, 1.45, 90, _D), (0, .15, 0, 1.85, -90, '#f3eee2')]),
}
# ---------- Teil C, Kapitel 16 Zeile 1 bis 6 ----------
N.update({
    # Tuer nah von vorn: DU in der Oeffnung, Klack, Gesichter
    'n_c_tuer': (_f(((-1.0, -2.45, 1.24), (.04, -.1, .98), 29), ((-.7, -2.2, 1.2), (.06, -.1, 1.0), 30), 1), [_T, _st]),
    # Schloss von rechts: Ring brennt ein, die Hand zieht die Klinke ab
    'n_c_schloss': ([((1.02, -.95, 1.2), (.3, -.05, .97), 38), ((.92, -.98, 1.18), (.3, -.05, .97), 40)], [_T, (-.12, -.45, 0, 1.45, 80, _D)]),
})
S_.update({
    # Paket auf dem Schoss, Hut heraus und auf die Nase
    's_c_schoss': (_f(((-.85, -2.45, 1.32), (.05, -.7, .64), 31), ((-.55, -2.3, 1.22), (.05, -.7, .66), 32), 1), [_T, _si]),
})
# ---------- Teil C, Kapitel 16 Zeile 7 bis 12 und Kapitel 17 ----------
S_.update({
    # DU auf der Schwelle, Gesicht unter der Krempe, sehr langsam heran (mehrfach genutzt)
    's_c_nah': (_f(((-.55, -2.6, .92), (0, -.5, .72), 33), ((-.26, -1.8, .84), (0, -.5, .74), 35), 1), [_T, _si]),
    # Finger am gelben Zettel auf dem Karton
    's_c_zettel': (_f(((.0, -2.8, 1.0), (.3, -.6, .6), 32), ((.42, -1.62, .56), (.64, -.72, .2), 36), 1), [_T, _si]),
})
# ---------- Teil C, Kapitel 15 Ende ----------
N.update({
    # Blick aus der Tuer: Steinplatten, Stufen, Gelaender, dahinter Meer (als `hinter` fuer die Abstellkammer)
    'n_c_schwelle': ([((-.08, -.02, 1.5), (-.04, -3.6, .35), 17), ((.08, -.02, 1.5), (.04, -3.6, .35), 17)], [(.0, -1.5, 0, 1.45, -90, _D)]),
})
fahrten('e11_leuchtturm', S_ if ANSICHT == 's' else N)
# Teil D (Kap. 18, 19): Gesicht am Tuerblatt, Profil mit Spalt, Nils in der Tuer
if ANSICHT == 's':
    fahrten('e11_leuchtturm', {
        's_d_ohr': (_f(((1.2, -1.72, 1.22), (.04, -.44, 1.12), 34), ((1.0, -1.55, 1.2), (.04, -.42, 1.13), 35), 1), [_T, _st]),
        's_d_profil': (_f(((2.05, -1.2, 1.3), (.05, -.4, 1.14), 30), ((1.7, -1.1, 1.27), (.05, -.38, 1.15), 31), 1), [_T, _st]),
        's_d_faust': (_f(((1.36, -1.0, 1.16), (-.1, -.06, 1.0), 38), ((1.08, -.86, 1.12), (-.1, -.03, .99), 40), 1), [_T, (-.1, -.62, 0, 1.45, 88, _D)]),
        's_d_schwelle': (_f(((1.35, -1.75, .62), (.04, -.2, .2), 34), ((1.15, -1.6, .58), (.04, -.2, .22), 35), 1), [_T, _st, (.05, .3, 0, 1.85, -90, '#f3eee2')]),
        's_d_offen': (_f(((2.75, -2.7, 1.5), (.05, -.45, 1.2), 30), ((2.15, -2.35, 1.45), (.05, -.4, 1.25), 31), 1), [_T, (.0, -1.05, 0, 1.45, 90, _D), (.05, .3, 0, 1.85, -90, '#f3eee2')]),
        's_d_nils': (_f(((.92, -1.75, 1.3), (.06, .15, 1.36), 33), ((.76, -1.5, 1.32), (.06, .15, 1.42), 34), 1), [(.05, .3, 0, 1.85, -90, '#f3eee2')]),
    })
