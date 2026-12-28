"""Kamerafahrten e5_klasse (Folge 5). Zustand steckt im ersten Buchstaben (t, n, m), siehe sets/e5_klasse.py. Erste Zahl gleich = gleiche Kamera."""
_K = {
    '1': [((2.9, -3.0, 1.75), (-1.0, 1.3, 1.05), 26), ((2.4, -3.1, 1.75), (-1.0, 1.3, 1.05), 26)],
    '2': [((-.5, -2.6, 1.4), (-3.0, -.8, 1.15), 29), ((-.7, -2.7, 1.4), (-3.0, -.8, 1.15), 29)],
    '3': [((-2.35, -1.25, 1.25), (-3.3, -1.05, 1.05), 36)],
    '4': [((1.5, .3, 1.5), (-.45, 3.4, 1.6), 29), ((1.2, .2, 1.5), (-.45, 3.4, 1.6), 29)],
    '5': [((-.9, 3.0, 1.6), (.7, -1.4, 1.0), 28)] if ZU == 't' else [((1.2, -2.4, 1.4), (3.5, -.5, 1.1), 30)],
    '6': [((.45, .95, 1.4), (1.95, 2.4, .92), 31), ((.55, .8, 1.35), (1.95, 2.4, .92), 31)],
    '7': [((-2.65, 1.75, 1.75), (-3.8, 2.05, 1.8), 38)],
    '8': [((-.8, -.9, 1.4), (-3.6, .2, 1.5), 29), ((-1.0, -1.1, 1.4), (-3.6, .2, 1.5), 29)],
    '9': [((-.5, -3.0, 1.35), (-.5, .9, 1.05), 28)],
    '10': [((1.05, -1.35, 1.45), (-.5, .9, 1.15), 36)],
    '11': [((1.35, -.15, 1.5), (-1.3, .95, 1.25), 32)],
    '12': [((-2.4, -.15, 1.65), (.4, .95, 1.15), 32)],
    '13': [((1.15, .9, .8), (-.6, 3.2, .62), 31), ((.85, .8, .8), (-.6, 3.2, .62), 31)],
    '14': [((-1.75, 1.55, .85), (-.55, 3.15, .72), 36)],
    '15': [((.35, 2.05, .82), (-.85, 3.2, .82), 37)],
    '16': [((-1.5, 2.05, .78), (-.35, 3.2, .68), 38)],
    '17': [((2.7, -2.2, .85), (-1.5, 2.4, .95), 26), ((2.2, -2.5, .85), (-1.5, 2.4, .95), 26)],
    '18': [((1.1, 3.1, 1.0), (-3.5, 1.5, 1.2), 28)],
    '10_e5d': [((1.05, -1.35, 1.45), (-.5, .9, 1.15), 36), ((.80, -1.02, 1.42), (-.5, .9, 1.15), 36)],  # Kapitel 22: sanft heran
    '11_e5d': [((1.42, .0, 1.5), (-1.3, .95, 1.25), 32), ((1.28, -.38, 1.5), (-1.3, .95, 1.25), 32)],  # seitlich
    '12_e5d': [((-2.4, -.15, 1.65), (.4, .95, 1.15), 32), ((-2.2, -.42, 1.62), (.4, .95, 1.15), 32)],  # seitlich und heran
    '10n_e5d': [((.75, -.9, 1.45), (-.48, .9, 1.33), 36), ((.57, -.64, 1.45), (-.48, .9, 1.33), 36)],  # Umarmung nah
    '11n_e5d': [((1.48, -.34, 1.38), (-.66, .88, 1.11), 32), ((1.28, -.22, 1.37), (-.66, .88, 1.11), 32)],  # ueber DUs Ruecken auf Papa
    '12n_e5d': [((-2.1, -.03, 1.6), (.2, .87, 1.2), 32), ((-1.9, .05, 1.57), (.2, .87, 1.2), 32)],  # ueber Papas Ruecken auf DU
}
fahrten('e5_klasse', {ZU + n: (S,) for n, S in _K.items()})
# Kapitel 23: eigene Fahrten zu 14, 15, 16 (gleiche Blickrichtung, etwas weiter weg, Koepfe samt Muetze ganz im Bild) und Nahbild zum Schluss (steht; Sonne genau hinter Papa im Fenster)
_E5D = {'n': {
    'n14_e5d': [((-2.09, 1.10, .9), (-.63, 3.15, .86), 36), ((-1.91, 1.34, .88), (-.63, 3.15, .86), 36)],
    'n14q_e5d': [((-2.18, 1.42, .84), (-.63, 3.15, .86), 36), ((-1.9, 1.16, .88), (-.63, 3.15, .86), 36)],
    'n15_e5d': [((.72, 1.70, .88), (-.87, 3.2, .93), 37), ((.52, 1.89, .87), (-.87, 3.2, .93), 37)],
    'n16_e5d': [((-2.04, 1.51, .84), (-.36, 3.2, .88), 38), ((-1.84, 1.71, .82), (-.36, 3.2, .88), 38)],
}, 'm': {
    'm14_e5d': [((-2.05, 1.15, .88), (-.55, 3.15, .88), 36), ((-1.87, 1.39, .87), (-.55, 3.15, .88), 36)],
    'm18_e5d': [((1.3, 3.2, .8), (-3.5, 1.13, 1.05), 41)],
}}
fahrten('e5_klasse', {i: (S,) for i, S in _E5D.get(ZU, {}).items()})
# ==== Folge 15 „Montag“ (Kapitel 02, auch fuer 11): Regentag. Fahrten t_d_...  Vorher wird die Kulisse umgebaut: kein Schnee, kein Kuehlschrank, zwei Reihen Einzeltische.
# Erste Reihe Tische y 1.25, Kinder y .75, x 1.9 und -1.85 (Mitte frei).  Zweite Reihe Tische y -.65 (Platte .705), Plaetze y -1.15, Sitz .465:  x 1.9  .65  -.6 (Becker, OHNE Stuhl: malt die Engine)  -1.85.  Dritte Reihe y -2.45 / -2.95
# Tafel leer y 3.385, Brandt (.55, 2.75).  Fenster y .1 und 2.0; gegenueber x -9.5 das Krankenhaus, offenes OP-Fenster Mitte (y .1), Bruestung z 1.0, Oberkante 2.4, Boden drinnen .45, Kind bei (-9.95, .1, .45). Strich 2.70
_KW = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
if ZU == 't' and any(q.startswith('t_d_') for q in _KW):
    fort([o for o in aussen if o.name in bpy.data.objects])
    fort(-3.79, -2.1, -1.8, -.62, -.1, 2.0); fort(-3.0, -2.1, -1.5, .15, -.1, 2.0); fort(-3.3, -3.0, -1.8, -1.5, .2, 2.0)
    fort(-3.8, -3.4, -1.3, -.7, 1.5, 2.0)                             # Kabel
    fort(-3.86, -3.7, -2.95, -1.75, 1.2, 2.45)                       # Schautafel Ei
    fort(-2.8, 2.0, 3.38, 3.52, 2.5, 3.0)                            # Kalender
    fort(-3.9, -3.83, 1.3, 2.7, 2.02, 2.68)                          # Papiersterne
    for y in FY: fort(-3.99, -3.72, y - .665, y + .665, 1.29, 1.52)  # Frost
    fort(-3.35, 3.3, -3.35, 1.75, -.02, 1.02)                        # alte Tische, Stuehle, Ranzen
    fort(2.3, 2.95, 3.38, 3.52, 2.4, 3.0)                            # Uhr
    for o in [q for q in bpy.context.scene.objects if q.type == 'LIGHT']:
        if o.name.startswith('sp') or (o.location.x < -2.5 and abs(o.location.y - ky) < .3): o.hide_render = True
        elif o.data.type == 'SUN': o.data.energy *= .45; o.data.color = rgb('#dfe8f2')[:3]
    _world('#93a0b0', '#c4ccd4', .62)
    for _x in (-1.6, 1.6): area(_x, .2, 2.75, .8, 26, '#ffdfae')
    _r2 = random.Random(15)
    def _tisch(x, y, i, stuhl=True, rot=0):
        def f():
            desk(1.0)
            if stuhl: place(lambda: chair(['#e8553c', '#3f8fd0', '#ffb52e', '#5db04a'][i % 4]), 0, -.5, 0, 180)
            book(-.32, .08, .705, .19, .26, .03, ['#3f7fd1', '#5db04a', '#e8553c', '#8a5fd0'][i % 4], 8 - i * 3)
            box(.06, .0, .705, .22, .3, .01, '#fff6e0', .002, -6 + i * 4)
            pencils(.38, .14, .705, ['#ffd23e', '#ff6f91', '#6cc4e8', '#ff7a4a'][i % 4])
        place(f, x, y, 0, rot)
    for i, (x, y) in enumerate(((1.9, 1.25), (-1.85, 1.25), (1.9, -.65), (.65, -.65), (-.6, -.65), (-1.85, -.65), (1.3, -2.45), (.05, -2.45), (-1.25, -2.45), (-2.5, -2.45))):
        _tisch(x, y, i, i != 4, (1.5, -1, 0, 1, 0, -1.5, 2, -2, 1, 0)[i])
    place(lambda: schoolbag('#3f7fd1', '#ffd23e'), 1.3, -.95, 0, 14); place(lambda: schoolbag('#5db04a', '#ffb52e'), -2.5, -.95, 0, -12); place(lambda: schoolbag('#8a5fd0', '#ff8a5c'), 2.55, .95, 0, -8)
    # niedriges Regal, wo der Kuehlschrank war: Farbtoepfe, Atlas, Pflanze
    stelle(lambda: (box(0, -.17, 0, 1.1, .34, .82, mat('#c98746', wood=True), .012), box(0, -.345, .06, 1.0, .012, .7, mat('#8f5a2c', wood=True), 0), box(0, -.33, .4, 1.0, .05, .03, mat('#c98746', wood=True), .004),
                    books(-.48, -.24, .44, 9), books(-.05, -.24, .09, 8), box(-.3, -.2, .1, .3, .24, .22, mat('#6cc4e8'), .03), box(.3, -.2, .44, .26, .22, .2, mat('#ffcf5a'), .03), plant(.32, -.16, .55, '#e8553c'), pencils(-.3, -.15, .82), pencils(-.12, -.18, .82, '#3f7fd1')), -3.8, -1.15, 0, 90)
    # ---- draussen: Gasse im Regen, Krankenhaus gegenueber ----
    def _haus():
        X, Y0, Hz = -9.5, .1, 8.6
        putz, putz2 = mat('#e6dfcf', .9, noise=.12, noise_scale=1.1, bump=.12), mat('#b9b2a6', .92, noise=.18, noise_scale=2.2, bump=.2)
        br, z0, z1 = 1.15, 1.0, 2.4
        for a, b, c, d in ((-14, Y0 - br, 0, Hz), (Y0 + br, 16, 0, Hz), (Y0 - br, Y0 + br, 0, z0), (Y0 - br, Y0 + br, z1, Hz)):
            box(X - .15, (a + b) / 2, c, .3, b - a, d - c, putz, 0)
        box(X + .03, (Y0 - br - 14) / 2, 0, .08, 14 + Y0 - br, .62, putz2, .01); box(X + .03, (Y0 + br + 16) / 2, 0, .08, 16 - Y0 - br, .62, putz2, .01); box(X + .03, Y0, 0, .08, 2 * br, .62, putz2, .01)
        box(X + .08, 1, 3.72, .22, 30, .1, mat('#cfc6b4', .85), .02); box(X + .14, 1, Hz, .5, 30, .22, mat('#a8a092', .85), .03)
        # OP-Raum
        kachel = mat('#bfe6dc', .35, noise=.05, noise_scale=2, emit=.8)
        box(X - 2.6, Y0, .3, .1, 5, 3, kachel, 0); box(X - 1.4, Y0 - 2.3, .3, 2.4, .1, 3, kachel, 0); box(X - 1.4, Y0 + 2.3, .3, 2.4, .1, 3, kachel, 0); box(X - 1.4, Y0, .35, 2.4, 4.6, .1, '#8fa8a4', 0); box(X - 1.4, Y0, 3.2, 2.4, 4.6, .1, '#e9f4f1', 0)
        for i in range(9): box(X - 2.54, Y0 - 2 + i * .5, .4, .01, .014, 2.8, '#8fc4b8', 0)
        for i in range(6): box(X - 2.54, Y0, .7 + i * .42, .01, 4.6, .014, '#8fc4b8', 0)
        cyl(X - 1.7, Y0 + .62, 2.12, .42, .12, mat('#e9edf2', .3, .4), r2=.3); cyl(X - 1.7, Y0 + .62, 2.1, .36, .03, mat('#fffbe0', .3, emit=3.2)); cyl(X - 1.7, Y0 + .62, 2.2, .03, 1.0, '#c9ced9')
        box(X - 2.35, Y0 - .75, .45, .4, 1.0, 1.35, mat('#eef3f4', .4), .02); [box(X - 2.14, Y0 - .75, .62 + i * .4, .02, .9, .32, mat('#9fd0e0', .2), .005) for i in range(3)]
        point(X - 1.2, Y0, 2.7, 26, '#eafff6', .3)
        # Fensterrahmen, Fluegel nach innen offen
        w = mat('#fffaf0', .5)
        for s in (-1, 1): box(X - .03, Y0 + s * (br - .03), z0, .2, .08, z1 - z0, w, .01); box(X - .5, Y0 + s * (br - .05), z0 + .06, .9, .05, z1 - z0 - .12, mat('#cfe9ef', .1, alpha=.35), .01)
        box(X - .03, Y0, z1 - .06, .2, 2 * br, .08, w, .01); box(X + .06, Y0, z0 - .06, .34, 2 * br + .2, .08, w, .015)
        # andere Fenster
        for zz, h in ((1.0, 1.4), (4.25, 1.5), (6.5, 1.4)):
            for j in range(-5, 6):
                y = Y0 + j * 2.75
                if j == 0 and zz == 1.0 or not -13 < y < 15: continue
                an = _r2.random() < .42
                box(X + .0, y, zz, .06, 1.35, h, mat('#ffe2a0' if an else '#56687c', .15, emit=.75 if an else .02), 0); box(X + .05, y, zz, .05, .06, h, w, .005); box(X + .05, y, zz + h * .62, .05, 1.35, .05, w, .005)
                for s in (-1, 1): box(X + .04, y + s * .69, zz - .02, .08, .08, h + .04, w, .008)
                box(X + .04, y, zz + h, .08, 1.46, .07, w, .008); box(X + .09, y, zz - .08, .22, 1.6, .07, w, .012)
        # blauer Strich 2.70 m ueber der Strasse, abgeblaettert
        y = -14.
        while y < 16:
            L = _r2.uniform(.35, 1.5); hh = _r2.uniform(.075, .105); box(X + .004, y + L / 2, 2.7 - hh / 2, .012, L, hh, mat('#2f6fc0', .85, noise=.25, noise_scale=6), 0); y += L + (_r2.uniform(.03, .16) if _r2.random() < .5 else -.01)
        box(X + .07, Y0, 3.02, .1, 4.3, .56, mat('#2f7f74', .5), .03); text('KRANKENHAUS', X + .13, Y0, 3.3, .44, mat('#fffdf4', .5, emit=.25), rot=(90, 0, 90), extrude=.01, font=F)
        tube([(X + .16, 3.0, 0), (X + .16, 3.0, 8.6)], .055, mat('#8f9aa2', .4, .5)); tube([(X + .16, -5.3, 0), (X + .16, -5.3, 8.6)], .055, mat('#8f9aa2', .4, .5))
        # Gasse: Gehwege, nasser Asphalt, Pfuetzen, Laterne
        box(-6.7, 1, -.2, 5.6, 34, .16, mat('#4a4f58', .16, noise=.3, noise_scale=1.6, bump=.12), 0); box(-8.7, 1, -.2, 1.5, 34, .2, mat('#8d8f92', .3, noise=.2, noise_scale=2, bump=.1), .02); box(-4.6, 1, -.2, 1.2, 34, .2, mat('#8d8f92', .3, noise=.2, noise_scale=2, bump=.1), .02)
        for i in range(9): ball(-6.7 + _r2.uniform(-1.1, 1.1), -4 + i * 1.3, -.04, _r2.uniform(.35, .8), mat('#7f93a6', .03, .1), scale=(1, 1.5, .012), sub=3)
        tube([(-8.25, -2.1, 0), (-8.25, -2.1, 3.3), (-7.9, -2.1, 3.55)], .05, '#3a4048'); ball(-7.85, -2.1, 3.42, .16, mat('#ffe7b0', .3, emit=3), sub=3)
        box(-20, 1, -.3, 20, 60, .05, '#8a9098', 0)
    geist(neu(_haus))
    def _zw(a, b, n):
        return [tuple(tuple(p + (q - p) * i / (n - 1) for p, q in zip(u, v)) if isinstance(u, tuple) else u + (v - u) * i / (n - 1) for u, v in zip(a, b)) for i in range(n)]
    fahrten('e5_klasse', {q: (S, {'flicken': 6}) if q == 't_d_drueben' else (S,) for q, S in {
        't_d_tafel': _zw(((1.0, -1.0, 1.62), (-.2, 3.4, 1.42), 25), ((.45, -.35, 1.55), (-.2, 3.4, 1.46), 25), 2),            # Einsatz: Tafel, Brandt, zwei Ruecken
        't_d_reihe': _zw(((2.15, .84, 1.24), (1.95, -1.15, 1.0), 25), ((-.75, .84, 1.24), (-.95, -1.15, 1.0), 25), 5),          # an der zweiten Reihe entlang
        't_d_ranzen': [((-.98, .62, .72), (-.42, -.4, .52), 30), ((-.86, .56, .95), (-.5, -.7, .78), 30), ((-.72, .5, 1.18), (-.6, -1.15, 1.06), 30)],
        't_d_brandt': _zw(((-.35, .1, 1.14), (-.1, 2.7, 1.3), 24), ((-.15, .62, 1.18), (-.02, 2.7, 1.33), 24), 2),
        't_d_becker': _zw(((.75, .08, 1.2), (-.72, -1.14, 1.07), 23), ((.5, -.12, 1.18), (-.72, -1.14, 1.1), 23), 2),
        't_d_drueben': _zw(((-2.0, .47, 1.6), (-9.5, .14, 2.02), 42), ((-3.05, .46, 1.62), (-9.5, .14, 2.08), 44), 4),
        't_d_klasse': _zw(((2.6, 2.6, 1.75), (-.7, -1.1, .85), 23), ((2.0, 2.2, 1.65), (-.7, -1.1, .9), 23), 2),              # Totale auf die Kinder (fuer 11)
        't_d_opa11': _zw(((.02, -2.8, 1.52), (.05, 2.7, 1.1), 24), ((.04, -2.35, 1.48), (.1, 2.7, 1.14), 24), 2),              # Teil E, 11 Z11: zwischen Opa und Kind hindurch auf Brandt vor der Tafel
        't_d_opa8': _zw(((.85, .4, 1.2), (-.2, -1.55, 1.0), 25), ((.75, .22, 1.18), (-.2, -1.53, 1.02), 25), 2),              # Teil E, 11 Z8: Opa in der rechten Bildhaelfte
    }.items()})
