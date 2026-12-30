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
    'v_oben': ([((5.2, -10.5, 9.4), (.4, 7.2, .2), 25), ((2.7, -8.0, 5.9), (-.8, 5.6, .35), 25), ((-.3, -5.7, 3.1), (-2.2, 2.7, .95), 26), ((-2.0, -4.2, 1.75), (-2.9, .8, 1.32), 28)], [_so, (3.0, .2, 0, 1.8, -90, _W)]),
    'v_tafel': ([((-4.9, -4.5, 1.55), (-2.65, .5, 1.28), 30), ((-4.0, -2.75, 1.5), (-2.78, .5, 1.36), 31)], [_so]),
    'v_sommer': ([((-.35, -3.3, 1.5), (-2.0, .2, 1.22), 31), ((-1.05, -2.45, 1.45), (-2.0, .2, 1.3), 32)], [(-2.0, -.2, 0, 1.68, -70, _S)]),
    'v_wieland': ([((4.9, -4.1, .28), (3.0, .3, .95), 25), ((4.35, -4.15, .75), (3.0, .3, 1.15), 25.5), ((3.6, -4.1, 1.42), (3.0, .3, 1.28), 26)], [(3.0, .2, 0, 1.8, -90, _W), (4.5, .5, 0, 1.75, 180, _P), (1.0, .4, 0, 1.6, 0, _S), (2.2, -.6, 0, 1.1, 40, _D)]),
    'v_streit': (_kreis((1.75, -.1), 3.9, 1.46, (-116, -99, -82, -65), 29, 1.18), [(3.0, .2, 0, 1.8, 190, _W), (1.6, -.1, 0, 1.75, 0, _P), (.6, -.4, 0, 1.45, 10, _D)]),
    'v_lachen': ([((x - .35, -2.75, 1.35), (x, -.3, 1.22), 33) for x in (-1.3, .6, 2.5, 4.4)], [(-1 + i * .83, -.3, 0, h, -90, c) for i, (h, c) in enumerate(((1.45, _D), (1.75, _P), (1.6, _S), (1.7, _M), (1.5, _S), (1.8, _P), (1.3, _W)))]),
    # ---- Tag 70
    'k_tafel': ([((-3.3, -4.4, 2.3), (-1.9, 2.0, .72), 26), ((-2.55, -3.3, 2.05), (-1.75, 2.0, .82), 26)], [_so]),
    'k_becken': ([((.4, 2.8, .28), (9, 3.7, .02), 29), ((1.75, 3.1, .44), (9, 3.1, .02), 28.5)], [(5, 1.8, 0, 1.15, 60, _D)]),
    'k_pfiff': ([((5.7, -2.5, 1.5), (3.85, .9, 1.2), 30), ((5.0, -1.75, 1.45), (3.8, .9, 1.3), 31)], [(3.4, .6, 0, 1.68, 0, _S)]),
    # ---- nach dem Regen
    'n_tafel': ([((-5.0, -4.2, 1.75), (-2.1, 1.2, 1.08), 28), ((-4.0, -3.1, 1.65), (-2.2, 1.0, 1.2), 28.5)], [_so]),
    'n_becken': ([((-2.1, .5, 1.0), (4.4, 7.4, -.1), 25), ((-.6, .95, .74), (5.4, 7.4, -.1), 26)], []),
}
fahrten('e17_freibad', {k: v for k, v in F.items() if k[0] == ANSICHT})

# ---- Kurzgeschichte Zehner (k06, hochkant): Turm hinter dem Becken, Mitte x 3, Plattform Oberkante z 10.04, Kante y 11.6, Lampe (3, 13.6, 12.6). k6_ Tag, k6d_ Nacht ohne Licht, k6n_ Nacht mit Flutlicht (je Aufruf nur eine Sorte)
_w6 = sys.argv[sys.argv.index('--fahrt') + 1].split(',') if '--fahrt' in sys.argv else []
if ANSICHT == 'v' and any(re.match(r'k6[nd]?_', _q) for _q in _w6):
    _nacht, _an = any(re.match(r'k6[nd]_', _q) for _q in _w6), any(_q.startswith('k6n_') for _q in _w6)
    _bet, _weiss, _blau, _gel = mat('#d9c8ac', .9, noise=.05), mat('#9fb4bd' if not _nacht else '#8fa3ad', .95, noise=.08, noise_scale=20), mat('#3f8fc9', .7), mat('#e2557a', .6)
    for _x in (2.0, 4.0):
        for _y in (13.4, 15.2):
            box(_x, _y, 0, .42, .42, 13.4 if _y > 14 else 9.8, _bet, .05)
    for _z, _vorn in ((4.8, 12.0), (9.8, 11.6)):
        box(3, (_vorn + 15.6) / 2, _z, 2.7, 15.6 - _vorn, .24, _weiss, .05); box(3, _vorn + .03, _z - .02, 2.74, .12, .27, _blau, .03)
        for _s in (-1, 1):
            for _h in (.5, 1.0):
                tube([(3 + _s * 1.28, 12.7, _z + .24 + _h), (3 + _s * 1.28, 15.5, _z + .24 + _h)], .035, _gel)
            for _y in (12.7, 14.1, 15.5):
                cyl(3 + _s * 1.28, _y, _z + .24, .035, 1.0, _gel)
    for _s in (-1, 1):
        tube([(3 + _s * .35, 15.9, .0), (3 + _s * .35, 15.9, 11.2)], .045, _gel)
    for _i in range(34):
        tube([(2.65, 15.9, .3 + _i * .3), (3.35, 15.9, .3 + _i * .3)], .028, _gel)
    box(3, 15.2, 13.2, 2.4, .3, .22, _bet, .05); box(3, 14.4, 13.06, .2, 1.8, .16, _bet, .04)
    box(3, 13.6, 12.66, 1.2, .42, .44, mat('#4f6fa8', .6), .08)                                     # Flutlicht
    box(3, 13.6, 12.61, 1.04, .32, .06, mat('#fff3c4', .4, emit=6) if _an else mat('#8a93a6', .4), .02)
    if _nacht:
        for _o in bpy.context.scene.objects:
            if _o.type == 'LIGHT': _o.data.energy *= .05 if _o.data.type == 'SUN' else .3
        for _m in bpy.data.materials:                                                               # Wolken und Dunst leuchten von selbst: nachts dunkelblau
            if _m.node_tree and ('wolke' in _m.name.lower() or 'nebel' in _m.name.lower() or 'dunst' in _m.name.lower()):
                for _n in _m.node_tree.nodes:
                    if _n.type == 'VALTORGB':
                        for _e, _c in zip(_n.color_ramp.elements, ((.012, .018, .07, 1), (.045, .06, .17, 1))): _e.color = _c
                    if _n.type == 'EMISSION' and not _n.inputs[0].links: _n.inputs[0].default_value = (.02, .03, .1, 1)
        _world('#1b2550', '#2f3c74', .55 if _an else .8)
        if _an:
            for _p, _e, _g in (((3, 12.6, 12.4), 130, 1.2), ((3, 3, 13), 3600, 5)):
                _l = bpy.data.lights.new('flut', 'AREA'); _l.energy, _l.size, _l.color = _e, _g, (1, .9, .7)
                _lo = bpy.data.objects.new('flut', _l); _lo.location = _p; bpy.context.scene.collection.objects.link(_lo)
    _K6 = {'unten': ((1.2, -3.2, 1.4), (3, 13, 6.6), (1.5, -2.4, 1.4), (3, 13, 7.0), 24),
           'oben': ((.4, 8.6, 11.9), (3, 13.2, 11.1), (.8, 8.9, 11.8), (3, 13.2, 11.2), 27),
           'nah': ((2.3, 8.9, 11.5), (3.05, 13, 11.25), (2.4, 9.4, 11.5), (3.05, 13, 11.3), 33),
           'kante': ((3.1, 12.0, 11.75), (2.9, 7.3, 2.0), (3.0, 11.8, 11.75), (2.7, 7.0, 1.0), 24),       # Dieters Blick hinunter
           'leute': ((-.2, 4.2, 1.2), (-1.5, 13, 1.5), (-.6, 5.0, 1.2), (-1.5, 13, 1.55), 26),          # Badegaeste am hinteren Beckenrand
           'kind': ((-.7, 9.3, 1.1), (-1.3, 12.6, .95), (-.8, 9.7, 1.1), (-1.3, 12.6, .97), 32),
           'stuhl': ((-4.0, 9.3, 1.3), (-5.2, 13.6, 2.0), (-4.2, 9.8, 1.35), (-5.2, 13.6, 2.05), 29),
           'leiter': ((8.2, 11.6, 9.3), (3, 15.6, 9.6), (7.6, 11.9, 9.5), (3, 15.6, 9.9), 28),
           'sprung': ((9.8, 1.6, 5.4), (2.6, 9.4, 6.0), (9.4, 1.8, 4.6), (2.6, 8.6, 4.4), 24),
           'kiosk': ((6.6, 13.6, 1.5), (9.3, 19.4, 1.75), (7.1, 14.4, 1.5), (9.3, 19.4, 1.8), 27)}
    for _i, (_a, _za, _b, _zb, _li) in _K6.items():
        for _v in ('k6_', 'k6n_', 'k6d_'):
            fahrt('e17_freibad', _v + _i, [{'pos': _a, 'ziel': _za, 'linse': _li}, {'pos': _b, 'ziel': _zb, 'linse': _li}], flicken=1 if '--final' not in sys.argv else 4)
