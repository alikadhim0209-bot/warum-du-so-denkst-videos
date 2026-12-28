"""Folge 12, Kapitel 07 aua: Gehweg der Familie (y 3..4.7, z .14), Papa geht nach rechts (+x) auf y 3.35 und trifft die Laterne bei x -4.5."""
_W07 = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
if ANSICHT == 'a' and any(_w.startswith('b07') for _w in _W07):
    _F07 = '--final' in sys.argv

    def _G07(fn, x, y, rot):
        alt = set(bpy.data.objects); fn(); neu = [o for o in bpy.data.objects if o not in alt]
        e = bpy.data.objects.new('e', None); e.location, e.rotation_euler = (x, y, 0), (0, 0, math.radians(rot)); bpy.context.scene.collection.objects.link(e)
        for o in neu:
            if o.parent is None:
                o.parent = e
        return neu
    _alt07 = set(bpy.data.objects)
    # Strasse nach links verlaengern, damit der Blick entlang nicht ins Leere geht
    for _s in (-1, 1):
        box(_s * 21, -3.7, .05, 28, 3.0, .09, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02); box(_s * 24, 3.86, .05, 22, 1.7, .09, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02)
        box(_s * 26, -2.13, -.05, 20, .16, .19, '#c3c1c4', .02); box(_s * 26, 2.93, -.05, 20, .16, .19, '#c3c1c4', .02)
    for _i in list(range(-24, -14)) + list(range(15, 25)):
        box(_i * 1.9 - .5, .4, 0, 1.0, .11, .006, mat('#f3f0e2', .9), 0)
    nachbar(-26.5, 6.6, '#9fd2c0', '#d1573a', '#fff0d8')
    for _x, _c in ((-19, ('#ffe09a', '#a9483a', '#3f7fd1')), (-9.6, ('#bfe0a0', '#c65a3a', '#fff0d8')), (-28.5, ('#a8d4ea', '#cf5638', '#fff0d8'))):
        _G07(lambda: house(0, 3, 6.6, 6, 5.6, _c[0], _c[1], 0, 2, 3, True, _c[2]), _x, -12.6, 180)
    _L07 = made(hedge, -26, -7.5, -5, -7.5, 1.0, .6, '#4a9a3c') + made(hedge, -22, 5.2, -13, 5.2, .95, .6, '#3f8a33')
    for _x, _y, _h, _s in ((-14.3, -13, 6.2, 1.5), (-24, -13, 6.4, 1.5), (-36, 1.5, 7, 2.3), (-33, 9, 7, 2), (-33, -8, 7, 2), (-22, 10.5, 6.4, 1.5), (-40, -3, 7, 2.2), (-40, 6, 7, 2.2)):
        _L07 += made(tree, _x, _y, _h, '#4f9e35', s=_s)
    leafify(_L07, .19, 1.5)
    for _a, _w, _h, _c in ((180, 60, 17, '#86c069'), (-150, 58, 18, '#92c871'), (160, 58, 18, '#7ab765')):
        hill(_a, 125, _w, _h, _c, lump=.2)
    lamp_post(-14.5, 3.35, 4.2)
    for _o in set(bpy.data.objects) - _alt07:                                  # aendert Licht und Schatten der Kulisse nicht
        if hasattr(_o, 'visible_shadow'):
            _o.visible_shadow = _o.visible_diffuse = False

    def P07(id, *S, **k):
        fahrt('strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _F07 else 0, 'samples': 5 if _F07 else 3, **k})
    P07('b07_schuh', *[((-10.8 + 1.2 * _u, 1.6, .37), (-10.75 + 1.2 * _u, 3.5, .29), 64) for _u in (0, .25, .5, .75, 1)])          # Schuhe, faehrt mit
    P07('b07_vorn', ((2.55, 2.55, 1.18), (-.6, 3.72, 1.12), 27), ((3.75, 2.55, 1.18), (.6, 3.72, 1.12), 27))              # von vorn, rueckwaerts mit
    P07('b07_seite', ((.5, .15, 1.2), (.95, 3.6, 1.18), 30), ((1.75, .1, 1.2), (2.2, 3.6, 1.18), 30))                     # von der Fahrbahn, Haus der Familie
    P07('b07_tot', ((-3.5, .05, 1.34), (-4.98, 3.4, 1.24), 28), ((-3.75, .2, 1.34), (-4.92, 3.4, 1.25), 28))             # Laterne, halbtotal
    P07('b07_nah', ((-4.1, 1.15, 1.5), (-4.85, 3.35, 1.44), 31), ((-4.2, 1.3, 1.5), (-4.85, 3.35, 1.45), 31))             # Laterne, nah
