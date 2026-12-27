"""Fahrten Strand (Folge 11, Kapitel 07). Testfiguren: blau = DU (1.45), orange = Bademeister (1.85)."""
_D, _B = '#4f8fd0', '#e0503a'
_K, _G = ('tuer', 0, .02, .12, -90, '#3f86c9'), ('tuer', TX, TY, TZ, 90, '#3f9f5a')
_z = lambda x, y: H_(x, y)
_w, _ws = (-2.7, -2.6, _z(-2.7, -2.6), 1.85, -10, _B), (SX, SY + .05, H_(SX, SY), 1.85, -85, _B, 1.64)
_du, _si = (.05, -.5, .12, 1.45, 90, _D), (.9, -4.6, _z(.9, -4.6), 1.45, -88, _D, .06)
_bog = lambda c, r, z, W, l, zz: [((c[0] + r * math.cos(math.radians(g)), c[1] + r * math.sin(math.radians(g)), z), (c[0], c[1], zz), l) for g in W]
F = {
    # Ankunft: DU kommt aus der Kabine, Kamera zieht zurueck, ringsum nur Strand
    't_ankunft': ([((1.1, -3.2, 1.35), (0, -.2, 1.3), 29), ((1.9, -5.0, 1.45), (-.1, -.2, 1.35), 28), ((2.9, -7.2, 1.6), (-.3, -.2, 1.4), 27), ((4.0, -9.6, 1.85), (-.6, -.2, 1.4), 26)], [_K, (.05, -.75, .12, 1.45, -90, _D)]),
    # nah an der Kabinentuer, DU ruettelt, Gesicht im Halbprofil
    't_ruettel': ([((-1.7, -2.3, 1.42), (.06, -.4, 1.22), 32), ((-1.35, -2.55, 1.38), (.06, -.4, 1.22), 32)], [_K, _du]),
    # Bademeister schaut zu: ueber seine Schulter vom Stuhl aus zur Kabine
    't_waerter': ([((-6.9, -5.6, 2.35), (-1.2, -1.2, 1.35), 30), ((-6.3, -6.0, 2.2), (-1.2, -1.2, 1.4), 30)], [_K, _du, _ws]),
    # Gespraech am Stuhl: halber Kreis
    't_kreis': (_bog((-1.75, -2.65), 3.4, 1.42, (-140, -124, -108, -92, -76, -60, -44), 30, 1.1), [_K, _w, (-.8, -2.7, _z(-.8, -2.7), 1.45, 170, _D)]),
    # Gegenblick: von der Kabine aufs Meer, da steht die gruene Tuer
    't_gegen': ([((-.75, -.35, 1.62), (1.6, -14, .3), 27), ((-.35, -1.3, 1.55), (1.5, -14, .35), 28)], [_G, _si]),
    # DU sitzt im Sand, Kamera zieht seitlich vorbei, Eimer im Vordergrund, dahinter Meer und Tuer
    't_sitz': ([((3.6, -3.3, .95), (.9, -5.9, .55), 29), ((3.0, -2.75, 1.0), (1.0, -6.4, .55), 29), ((2.2, -2.3, 1.05), (1.1, -7, .55), 29)], [_G, _si]),
    # die gruene Tuer im Wasser, knapp ueber der Wasserflaeche heran
    't_gruen': ([((-1.9, -10.6, .62), (1.2, -14, .45), 28), ((-1.2, -11.3, .7), (1.2, -14, .5), 28), ((-.4, -11.8, .78), (1.2, -14, .55), 28)], [_G, (.95, -13.3, _z(.95, -13.3), 1.45, -80, _D)]),
    # an den Spuren entlang vom Wasser zur alten Kabine
    't_spuren': ([((1.9, -10.0, 1.25), (.5, -7.0, 0), 27), ((1.75, -8.4, 1.25), (.35, -5.2, .1), 27), ((1.6, -6.8, 1.25), (.2, -3.2, .4), 27), ((1.5, -5.4, 1.3), (.1, -1.0, .8), 27)], [_K]),
    # Totale vom Wasser aus, seitlich
    't_tot': ([((6.8, -13.5, 1.5), (-.8, -2.5, 1.3), 26), ((5.6, -14.4, 1.5), (-.8, -2.5, 1.3), 26)], [_K, _G, _w, (.4, -1.8, 0, 1.45, 200, _D)]),
    # Flug vom Meer herein
    't_flug': ([(tuple(a + (b - a) * i / 8 for a, b in zip((13, -30, 9.5), (3.6, -11.2, 2.0))), tuple(a + (b - a) * i / 8 for a, b in zip((-1, -2, .5), (-.4, -1.0, 1.3))), 25 + i / 4) for i in range(9)], [_K, _G, _ws, _si]),
}
fahrten('e11_strand', F)
# ---- Teil C (Kap. 17) ----
fahrten('e11_strand', {
    # c_trag: gruene Tuer im Wasser, Blick vom Strand hinaus; gleicher Bildaufbau wie e11_wueste_t_c_trag
    't_c_trag': ([((TX + .28, TY + 4.3, TZ + 1.32), (TX + .18, TY, TZ + 1.14), 28), ((TX - .02, TY + 4.1, TZ + 1.32), (TX - .02, TY, TZ + 1.14), 28)], [_G]),
})
