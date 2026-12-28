"""Fahrten e16_haus, Teil F (01, 02). Wird am Ende von e16_haus.py ausgefuehrt: _F, zug, P, DU, MAMA, PA, _v ... kommen von dort."""
# ==================== Teil F (Kapitel 01, 02) ====================
if ANSICHT == 't':
    # Bild 1 (01 Z1): Kamera laeuft rueckwaerts vor DU her, nah, Ausschnitt 1,5 m haengt an der STUFE. Stufe 0, 1,5, 3
    def _renn(s, ab, zh, hoch, kx=.1, zx=0):
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        ky_ = max(y - ab, -6.64)
        return ((kx, ky_, z + zh + .4), (zx, y, z + zh), (y - ky_) * 20.25 / hoch)
    _F('f_renn', _renn(0, 1.75, 1.07, 1.5), _renn(1.5, 1.8, 1.11, 1.52), _renn(3, 1.8, 1.17, 1.55), puppen=[P(DU, 0, -4.02, .36)])
    _F('f_blitz', ((.1, -6.62, 2.86), (0, -5.5, 2.52), 11.2), ((.08, -6.6, 2.86), (0, -5.45, 2.52), 11.5), puppen=[P(DU, 0, -5.5, 1.44)])
    _F('f_unten', *zug((1.45, -.55, 1.05), (-.2, -5, 1.62), (1.2, -.85, 1.02), (-.15, -5, 1.67), 24, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_oben', *zug((.25, -3.6, 2.5), (.02, -5.86, 2.72), (.12, -3.95, 2.6), (.02, -5.86, 2.76), 27, 2), puppen=[P(DU, 0, -5.86, 1.44)])
    _F('f_los', ((.05, -3.6, 2.55), (.36, -5.6, 3.0), 17), ((.0, -3.55, 2.5), (.4, -5.4, 2.85), 17), puppen=[P(DU, .5, -5.4, 2.2)])   # 01 Z5: Absprung auf dem Handlauf, Haende und Haare im Bild
    _F('f_rutsch', ((2.0, -3.75, 1.75), (.4, -5.45, 2.45), 17), ((2.05, -2.75, 1.65), (.38, -4.6, 2.1), 17.6), ((2.05, -1.6, 1.5), (.3, -3.7, 1.7), 19), ((1.95, -.5, 1.4), (.25, -3.0, 1.03), 25), puppen=[P(DU, .35, -2.85)])
    _F('f_oma', *zug((.08, -2.2, 1.2), (-1.0, -.6, 1.06), (-.08, -2.02, 1.17), (-1.0, -.6, 1.08), 28, 2), puppen=[P(MAMA, -1.0, -.62)])
    _F('f_duoma', *zug((1.0, -2.75, 1.25), (-.5, -.5, .92), (.75, -2.5, 1.22), (-.5, -.5, .93), 30, 2), puppen=[P(DU, .0, -.8), P(MAMA, -1.0, -.62)])
elif ANSICHT == 's':   # naeher am Flur als s_haus, gleiche Blickrichtung (01 Z6: eine hoch, eine runter)
    _F('f_flur', ((8.6, -1.55, .75), (0, -1.55, .55), 34), ((8.2, -1.45, .72), (0, -1.45, .5), 34), puppen=[P(DU, 0, -1.0)])
    # Totale wie s_haus, dann in einem Zug heran an den Flur (01 Z6)
    _F('f_heran', ((15.7, 1.3, .75), (0, 1.3, .2), 34), ((12.0, -.3, .75), (0, -.3, .38), 34), ((8.6, -1.55, .75), (0, -1.55, .55), 34), ((8.2, -1.45, .72), (0, -1.45, .5), 34), puppen=[P(DU, 0, -1.0)])
# ==================== Teil F, Kapitel 04 schild ====================
if ANSICHT == 't':   # DU kniet links neben Omas leerem Stuhl, das Schild lehnt daran wie auf einer Staffelei
    _F('k04_malen', *zug((-.35, -2.45, 1.0), (-1.25, -.62, .86), (-.44, -2.3, .98), (-1.24, -.62, .86), 28, 2), puppen=[P(DU, -1.56, -.8, -.35)])
# ==================== Kapitel 02 rente (k02_...) ====================
if ANSICHT == 't':
    def _k02r(s):   # Kamera laeuft rueckwaerts die Treppe hoch, neun gleich weit entfernte Stuetzen (Stufe 0..8), Weg u = Stufe / 8. (Stufe, Abstand, Zielhoehe, seitlich Kamera, seitlich Ziel, Ausschnitt)
        q = [(0, 1.9, 1.08, .1, 0, 1.55), (4, 1.88, 1.17, .1, 0, 1.55), (6, 1.6, 1.26, .28, -.05, 1.55), (8, 1.0, 1.36, .42, -.08, 1.36)]
        a, b = next((a, b) for a, b in zip(q, q[1:]) if s <= b[0])
        ab, zh, kx, zx, ho = [u + (v - u) * (s - a[0]) / (b[0] - a[0]) for u, v in zip(a[1:], b[1:])]
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        k = max(y - ab, -6.64)
        return ((kx, k, z + zh + .3), (zx, y, z + zh), (y - k) * 20.25 / ho)
    _F('k02_renn', *[_k02r(i) for i in range(9)], puppen=[P(DU, 0, -4.02, .36)])
    _F('k02_heft', *zug((-.02, -6.1, 2.86), (.53, -6.1, 2.36), (.04, -6.1, 2.79), (.53, -6.09, 2.36), 47, 2), puppen=[])                      # auf das Heft am Gelaender des Absatzes, darunter der Flur
    _F('k02_aufzug', *zug((.82, -2.75, 1.38), (2.0, -4.75, 1.14), (.92, -3.05, 1.34), (2.0, -4.85, 1.12), 22, 2), puppen=[P(DU, 1.84, -5.45)])      # Gitter, Schild, Knopf, DU rechts
    _F('k02_bank', *zug((.34, -4.1, 2.5), (-.02, -6.4, 2.13), (.2, -4.3, 2.48), (-.02, -6.4, 2.13), 18.5, 2), puppen=[P(PA, 0, -6.1, 1.44)])     # Bank am Absatz, ganze Figur
    _F('k02_sitz', ((-1.62, -5.66, 2.72), (.02, -6.3, 2.18), 17), ((-1.5, -5.68, 2.6), (.0, -6.27, 2.0), 19.5), puppen=[P(PA, 0, -6.4, 1.44)])     # von der Seite: Oberschenkel waagerecht, Fuesse auf der Tasche
elif ANSICHT == 'h2':
    _F('k02_rauf', *zug((.95, -1.5, 1.4), (-1.15, -3.75, .86), (.7, -1.75, 1.4), (-1.15, -3.7, 1.06), 25, 2), puppen=[P(PA, -1.2, -3.2)])
    _F('k02_licht', *zug((-.2, -3.75, 1.5), (.45, 0, 1.0), (.1, -3.35, 1.45), (.5, 0, .98), 25, 2), puppen=[P(PA, 1.2, -.5)])      # Tuer der Zwillinge ganz bis zur Schwelle, Schalter
    _F('k02_tief', *zug((.2, -2.3, .36), (-.3, 0, .42), (.05, -2.1, .4), (-.24, 0, .46), 32, 2), puppen=[P(PA, -.33, -.5), P(PA, .36, -.45)])
    _F('k02_zwill', *zug((.2, -3.2, 1.38), (.02, -.3, 1.12), (.1, -2.85, 1.38), (.02, -.3, 1.16), 27, 2), puppen=[P(PA, -.36, -.5), P(PA, .38, -.45)])
    _F('k02_schlau', *zug((-.75, -.9, 1.45), (.95, -2.35, 1.22), (-.5, -1.1, 1.45), (.95, -2.35, 1.27), 28, 2), puppen=[P(PA, .75, -2.2)])
elif ANSICHT == 'h3':
    _F('k02_leiter', *zug((1.95, -3.5, 1.45), (.1, -1.2, 1.5), (1.8, -3.4, 1.55), (.1, -1.15, 1.85), 21, 2), puppen=[P(PA, 0, -1.55, .56)])
elif ANSICHT == 'd':
    _F('k02_schalter', *zug((1.05, -1.95, .92), (0, 0, .6), (.85, -1.7, .86), (0, 0, .64), 29, 2), puppen=[P(PA, 0, 0, -.75)])
# Blitz durch die Stockwerke (01 Z1): DU kommt oben an der Treppe an, ueberall derselbe Bildpunkt: Fusspunkt (-1.2, -3.3), Ausschnitt 1,98 m
if ANSICHT in ('h1', 'h2', 'h3'):
    _F('f_blitz', ((-1.05, -1.4, 1.38), (-1.2, -3.3, 1.04), 18.8), ((-1.07, -1.36, 1.38), (-1.2, -3.26, 1.04), 18.8), puppen=[P(PA, -1.2, -3.3)])
elif ANSICHT == 'd':
    _F('f_blitz', ((.3, -1.75, 1.05), (0, 0, .7), 23), ((.22, -1.5, 1.02), (0, 0, .7), 23), puppen=[P(PA, 0, 0, -.75)])
# ==================== Kapitel 06 ballon (k06_...) ====================
if ANSICHT == 'v':
    _F('k06_haustuer', *zug((1.3, -2.95, 1.5), (1.42, -6.6, 1.12), (1.31, -3.15, 1.49), (1.43, -6.6, 1.1), 25, 2), puppen=[P(MAMA, 1.75, -6.0), P((1.84, '#b0492f'), 1.05, -5.7)])
    _F('k06_oma', *zug((.85, -2.7, 1.42), (1.42, 0, 1.1), (.92, -2.5, 1.42), (1.42, 0, 1.12), 29, 2), puppen=[P((1.58, '#3f9360'), 1.45, .1)])
# ==================== Kapitel 05 schlauchboot (Flur voll, v): Freitag ist es noch viel voller. Eigene Sachen, nur in diesen Fahrten sichtbar; das Boot steht hier hoeher und quer ====================
if ANSICHT == 'v' and any('k05_' in w for w in sys.argv):
    _vorher = set(bpy.data.objects)
    _K = lambda x, y, w, d, h, rot=0, z=0, **k: bau(lambda: karton(w, d, h, **k), x, y, z, rot)
    def _koffer(c, b=.62, h=.2, d=.42):
        box(0, 0, 0, b, d, h, mat(c, .6, noise=.12, bump=.1), .03); m = mat('#e0b878', .6)
        for s in (-1, 1):
            box(s * b * .3, 0, -.001, .05, d + .008, h + .006, m, .004)
        box(0, -d / 2 - .01, h * .42, .14, .03, .02, '#5a3a28', .008)
    with grp('k05'):
        # Boot quer vor Papa, auf drei Kartons; Papa ist bis zur Brust dahinter, nur Kopf und Arme frei. Oberkante z 1.16
        _K(-1.6, -2.5, .5, .4, .2, 6); _K(-1.03, -2.46, .5, .42, .21, -5, c='#d3a56a'); _K(-.46, -2.48, .5, .4, .2, 8, c='#c08a52')
        bau(lambda: bau(schlauchboot, 0, 0, 0, 0), -1.02, -2.5, .2 + .48, -6, kipp=(80, 0))
        # Turm rechts von ihm (im Bild links), Turm links an der Wand
        _K(-.16, -3.05, .58, .5, .5, 7, zeichen=1); _K(-.18, -3.07, .5, .44, .42, -10, .5, c='#d3a56a', zeichen=2); bau(lambda: _koffer('#4f7f8f'), -.16, -3.05, .92, 12); bau(lambda: _koffer('#a8502f', .5), -.18, -3.05, 1.125, -9)
        _K(-1.66, -3.35, .42, .5, .55, -4); _K(-1.66, -3.33, .4, .44, .45, 5, .55, c='#c08a52', zeichen=0); _K(-1.68, -3.33, .34, .36, .3, -8, 1.0, c='#d3a56a')
        # Vordergrund links im Bild, angeschnitten (x > 1.4: sieht keine Kamera aus 06 bis 11)
        _K(1.72, -1.78, .6, .55, .52, 5, zeichen=2); _K(1.7, -1.8, .52, .48, .42, -9, .52, c='#d3a56a', zeichen=1); bau(lambda: _koffer('#d9a03a', .56), 1.7, -1.78, .94, 14); bau(lambda: _koffer('#3f8f86', .5), 1.7, -1.78, 1.145, -6)
        # flach auf dem Boden, unter .35 (steht in 06 bis 11 unter der Bildkante)
        bau(lambda: _koffer('#8a3f3a', .62, .17), -.32, -1.86, 0, 24); bau(lambda: _koffer('#d9a03a', .5, .15), -.3, -1.84, .175, 6); _K(-1.02, -1.78, .5, .42, .3, -16, offen=True, c='#c08a52'); _K(.3, -3.2, .44, .36, .26, 14, c='#d3a56a', zeichen=0); _K(.16, -2.5, .4, .34, .28, -20, zeichen=1)
        # Fahrrad quer im Gang, Sessel in der Luecke, Ski flach ueber den Boden: es bleibt nur ein Spalt fuer Mama
        from e10_g1hilfe import fahrrad as _rad
        bau(lambda: _rad('#d9483f'), 1.35, -3.5, .01, 7)
        def _sessel():
            c, d = mat('#5f8f7a', .95, noise=.15, noise_scale=30, bump=.2), mat('#4c7563', .95, noise=.15, noise_scale=30)
            box(0, 0, .1, .82, .74, .22, d, .05); box(0, -.05, .3, .5, .6, .16, c, .06); box(0, .3, .26, .8, .2, .68, c, .08)
            for s in (-1, 1):
                box(s * .34, -.02, .22, .17, .7, .4, c, .07)
                for t in (-1, 1):
                    cyl(s * .32, t * .28, 0, .03, .11, mat('#6b4326', .5), seg=16)
        bau(_sessel, 1.3, -2.72, 0, -24)
        for _i, _c in enumerate(('#2f8f86', '#e8a23c')):
            bau(lambda: (box(0, 0, 0, 1.75, .075, .022, mat(_c, .35), .008), box(.05, 0, .022, .28, .07, .05, '#2a2d3f', .012)), .62 + .06 * _i, -1.98 - .11 * _i, .012, -9 + 6 * _i)
    _mein = [o for o in bpy.data.objects if o not in _vorher and o.type != 'LIGHT']
    for o in gruppen('boot'):
        o.hide_render = True
    _F('k05_voll', *zug((-.08, -.2, 1.34), (.02, -3.0, .84), (-.16, -.42, 1.32), (-.16, -3.0, .88), 19, 2), puppen=[P(PA, -1.02, -2.98), P(MAMA, .6, -2.3)])
    _F('k05_papa', *zug((-.3, -.7, 1.34), (-1.0, -2.95, 1.2), (-.4, -.95, 1.34), (-1.0, -2.95, 1.23), 24, 2), puppen=[P(PA, -1.02, -2.98)])
    _F('k05_dir', *zug((.72, -.3, 1.4), (-.3, -2.6, 1.14), (.64, -.42, 1.39), (-.33, -2.6, 1.15), 23, 2), puppen=[P(PA, -1.02, -2.98), P(MAMA, .4, -1.9)])
    for o in gruppen('boot'):
        o.hide_render = False
    for o in _mein:                                      # die Fahrten danach sehen davon nichts
        o.hide_render = True
# ==================== Kapitel 03 skischuhe ====================
if ANSICHT == 't':   # nah an Papas Zettel, dann zurueck in den Ausschnitt von t_tot
    _F('k03_zettel', ((1.02, -2.45, 1.3), (1.24, -.62, 1.27), 29), ((.93, -2.75, 1.36), (.95, -.42, 1.23), 28), ((.84, -3.05, 1.42), (.55, -.2, 1.16), 27), ((.75, -3.4, 1.47), (.1, 0, 1.05), 25), puppen=[P(PA, 1.3, -.62)])
