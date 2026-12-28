"""Kamerafahrten e8_rummel (Folge 8, REGIE.md 3.2). ELF = die elf Leute im Halbkreis um EDDA in Kapitel 15 (Abstand 1,0 bis 2,2 m).
Fahrten mit _frei: dasselbe Bild ohne drehende Teile (Rad und Gondeln), dazu die freigestellten Bilder aus  python3 sets/e8_rummel.py --view d --rad"""
_W = lambda a, b, n: [tuple(tuple(round(p + (q - p) * i / (n - 1), 4) for p, q in zip(a[j], b[j])) for j in (0, 1)) + (a[2],) for i in range(n)]      # Lattenzaun: Stuetzbilder dazwischen, sonst fehlt der Boden hinter den Latten
ELF = [(-3.3, 2.98), (-1.0, 3.6), (-3.05, 3.75), (-2.15, 4.0), (-4.2, 3.3), (-1.55, 4.55), (-3.9, 4.2), (-.6, 4.3), (-3.0, 4.85), (-2.2, 5.1), (-4.35, 2.95)]
_f = {}
_E, _D, _K = (-2.25, 2.95, 0, 1.54, -80, '#ff8a1f'), (-1.2, 2.95, 0, 1.7, -80, '#1f9d8f'), (2.7, 3.2, 0, 1.58, -100, '#8a2f3f')
_S = [(-3.2, 3.5, 0, 1.75, -60, '#6a8ab0'), (-4.2, 3.9, 0, 1.7, -40, '#b06a5a'), (-5.2, 3.6, 0, 1.8, -20, '#6aa070')]
_O = [(-12.2 + 1.5 * i, 3.2, 0, 1.75, -90, '#7a5a8a') for i in range(5)]
_M = [(1.2, 1.9, 0, 1.7, 60, '#c94a6a'), (3.9, 2.9, 0, 1.75, 90, '#4a6a9a'), (5.2, 2.7, 0, 1.8, 90, '#5a8a5a'), (-6.5, .4, 0, 1.7, 20, '#a07a4a'), (-3.0, -1.2, 0, 1.75, 40, '#6a5a9a'), (6.6, 1.0, 0, 1.7, 120, '#9a5a5a')]
if ANSICHT == 'z':
    _f = {'z_du': (_W(((.9, -2.3, 1.45), (0, .4, 1.3), 31), ((.65, -2.25, 1.45), (0, .4, 1.3), 31), 4), [(0, .55, 0, 1.7, -90, '#1f9d8f')]),
          'z_tot': (_W(((-3.8, -7.5, 1.6), (.6, .4, 1.4), 27), ((-3.3, -7.5, 1.6), (.6, .4, 1.4), 27), 4), [(0, .55, 0, 1.7, -90, '#1f9d8f')])}
else:
    _v = ANSICHT
    _alle = {
        'tot': ([((-14, -58, 1.7), (0, 6, 19), 24), ((-11, -58, 1.7), (0, 6, 19), 24)], [_E, _D, _K]),
        'rad': ([((-1.0, -5, 1.4), (0, 6, 21), 24)], []),
        'gel': ([((-.4, -.7, 1.45), (-1.8, 2.95, 1.12), 28), ((-.8, -.7, 1.45), (-1.8, 2.95, 1.12), 28)], [_E, _D] + _S),
        'geln': ([((-1.1, .85, 1.36), (-2.1, 2.95, 1.28), 32), ((-1.25, .75, 1.36), (-2.1, 2.95, 1.28), 32)], [_E] + _S),
        'einst': ([((-3.6, -2.4, 1.55), (.7, 4.5, 1.2), 27), ((-3.1, -2.4, 1.55), (.7, 4.5, 1.2), 27)], [_E, _D, _K, (.0, 5.0, .3, 1.7, -90, '#dddddd')]),
        'hebel': ([((.6, .3, 1.45), (2.5, 3.2, 1.18), 30), ((.8, .25, 1.45), (2.5, 3.2, 1.18), 30)], [_K]),
        'pulth': ([((1.35, 1.55, 1.55), (1.92, 3.05, 1.02), 34)], [], {'vorher': lambda: [setattr(o, 'hide_render', True) for o in HEBEL], 'nachher': lambda: [setattr(o, 'hide_render', False) for o in HEBEL]}),
        'hand': ([((.0, 1.75, 1.42), (.0, 4.5, 1.06), 27), ((.3, 1.75, 1.42), (.3, 4.5, 1.06), 27)], [_K]),      # Teil C: KOSCHEL haelt DU die Hand hin, vor dem Gelaender
        'neben': ([((.95, -.7, 1.42), (-.2, 4.5, 1.2), 29), ((1.2, -.7, 1.42), (.1, 4.5, 1.2), 29)], [_K]),      # Teil C: KOSCHEL laeuft neben der Gondel her
        'pult': ([((1.35, 1.55, 1.55), (1.92, 3.05, 1.02), 34)], []),
        'stand': ([((1.9, -.9, 1.5), (4.1, 4.0, 1.2), 28), ((2.2, -1.0, 1.5), (4.1, 4.0, 1.2), 28)], [_K, _M[1], _M[2]]),
        'platz': ([((-9, -9.5, 2.2), (1.4, 3.6, 1.5), 26), ((-8.4, -9.6, 2.2), (1.4, 3.6, 1.5), 26)], [_E, _D, _K] + _M),
        'kasse': ([((6.3, 1.9, 1.5), (7.8, 5.2, 1.75), 32)], []),
        'orgel': ([((-16.6, -5.4, 1.6), (-10.9, 2.3, 1.3), 26), ((-16.1, -5.6, 1.6), (-10.9, 2.3, 1.3), 26)], _O + [(-14.5, .6, .34, 1.7, 0, '#1f9d8f')]),
        'eimer': ([((-12.9, -2.1, 1.75), (-14.4, .6, 1.62), 30), ((-13.1, -2.2, 1.75), (-14.4, .6, 1.62), 30)], [(-14.5, .6, .34, 1.7, 0, '#1f9d8f')]),
        'poli': ([((-15.3, -1.9, 1.45), (-17.2, 1.6, 1.3), 30), ((-15.0, -1.85, 1.45), (-17.2, 1.6, 1.3), 30)], [(-17.2, 1.6, 0, 1.85, 0, '#2c4a86')]),
        'fern': ([((-14, -21.5, 1.6), (-2.2, 3, 1.25), 95)], [_E] + [(a, b, 0, 1.7, -90, '#7a8aa0') for a, b in ELF]),
        'kisten': ([((-6.5, -4, 1.6), (-1.5, 4, 1.2), 28), ((-6.1, -4.1, 1.6), (-1.5, 4, 1.2), 28)], [(-1.7, 3.9, 0, 1.8, -60, '#3f7f5a')]),
    }
    _erlaubt = {'t': 'tot rad gel geln einst hebel pult stand platz kasse orgel eimer fern neben pulth hand', 'd': 'tot gel geln hebel stand platz orgel poli', 'x': 'tot hebel kisten'}[_v].split()
    _f = {_v + '_' + k: _alle[k] for k in _erlaubt}

    def _frei(an):
        for o in RAD + GONDELN:
            o.hide_render = an
        bpy.context.view_layer.update()
    if any(w.endswith('_frei') for w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
        _f[_v + '_tot_frei'] = (*_alle['tot'], {'vorher': lambda: _frei(True), 'nachher': lambda: _frei(False)})
fahrten('e8_rummel', _f)
