"""Folge 2, Teil B, Kapitel startschuss: das zerstoerte Klassenzimmer. Truemmer nur, wenn ausschliesslich e2b_sta-Fahrten verlangt sind.
a: DU (.42, -.11) und Pelin (-.42, -.11) von hinten, Wittkamp (2.2 bzw. 1.8, 1.7), nah (1.2, 1.8), Schrank (Requisite) bei (-2.95, 3.05).  b: DU (-.42, .66), Pelin (.42, .66)."""
_WUNSCH = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
if all(_w.startswith('e2b_sta') for _w in _WUNSCH):
    _FIN = '--final' in sys.argv
    bpy.context.view_layer.update()

    def _mitte(o):
        return sum(((o.matrix_world @ Vector(c)) for c in o.bound_box), Vector()) / 8

    def _alle():
        return [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE', 'FONT') and not o.hide_render]

    def T(id, *S, **k):
        fahrt('klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if _FIN else 1, 'samples': 6 if _FIN else 3, **k})

    _R = random.Random(77)
    # Fenster: Kreuze und Laibung raus, nur Zacken im Rahmen
    _FY = (.1, 2.0) if ANSICHT == 'a' else (.4, 2.3)
    for _o in _alle():
        _c = _mitte(_o)
        if _c.x < -3.6 and 1.32 < _c.z < 2.68 and min(_o.dimensions) < .08 and .04 < sorted(_o.dimensions)[1] < .07 and max(_o.dimensions) > 1.0:
            _o.hide_render = True
    _glas = mat('#d9f4ff', .15, emit=.25)
    for _y in _FY:
        for _i in range(13):
            _a = _i / 13
            _p = [(-.64 + _a * 1.33, 0), (-.55 + _a * 1.33, 0), (-.6 + _a * 1.33 + _R.uniform(-.05, .05), _R.uniform(.06, .3))]
            place(lambda: prism(_p, .008, _glas), -3.72, _y, 1.33, 90)
        for _s in (-1, 1):
            for _i in range(5):
                _z = .1 + _i * .25
                _p = [(_s * .66, _z), (_s * .66, _z + .16), (_s * (.66 - _R.uniform(.08, .26)), _z + _R.uniform(.02, .14))]
                place(lambda: prism(_p, .008, _glas), -3.72, _y, 1.33, 90)

    def _frei(x, y):
        """Hier stehen Figuren: kein Schutt."""
        if ANSICHT == 'a':
            return abs(x) < .95 and -.6 < y < 1.0 or abs(x - 1.65) < .95 and abs(y - 1.8) < .4
        return abs(x) < 1.0 and -.4 < y < 1.0 or abs(abs(x) - 1.95) < .4 and abs(y - 1.42) < .4
    _putz, _staub = mat('#f7dfae', .95), [mat('#fff8ea', .9), mat('#fdf0d0', .9), mat('#eaf2ff', .9)]
    for _i in range(95):                                                        # Putzbrocken, Glas, lose Blaetter
        _x, _y = _R.uniform(-3.5, 3.5), _R.uniform(-2.6, 3.1)
        if _frei(_x, _y):
            continue
        if _i % 5 == 0:
            place(lambda: box(0, 0, 0, .21, .29, .004, _staub[_i % 3], 0), _x, _y, .008 + _i * .0002, _R.uniform(0, 180))
        elif _i % 5 < 3:
            place(lambda: prism([(-.05, 0), (.06, 0), (.01, .11)], .006, _glas), _x, _y, .012, _R.uniform(0, 180)); bpy.context.scene.objects[-1].rotation_euler.x += 0
        else:
            ball(_x, _y, .015, _R.uniform(.025, .075), _putz, lumpy=.5, scale=(1, 1, .6), sub=2)
    if ANSICHT == 'b':
        for _o in [o for o in _alle() if abs(_mitte(o).x) < .4 and .3 < _mitte(o).y < .95 and max((o.matrix_world @ Vector(c)).z for c in o.bound_box) < 1.05 and False]:
            _o.hide_render = True
        # zwei Bilder an der Pinnwand haengen schief, ein paar Baende liegen vor dem Regal
        for _i in range(7):
            book(.3 + _i * .44 + _R.uniform(-.1, .1), 2.75 + _R.uniform(-.15, .15), .01, .2, .27, .04, ['#e8553c', '#3f7fd1', '#ffbf3a', '#4da85c'][_i % 4], _R.uniform(0, 180))
        T('e2b_sta_b1', ((-.78, -1.12, 1.24), (-.28, .65, 1.1), 29), ((-.66, -.78, 1.2), (-.36, .65, 1.12), 29))
        T('e2b_sta_b3', ((-.2, -.62, 1.27), (-.458, .66, 1.255), 36))
        T('e2b_sta_b2', ((-.35, -2.8, 1.6), (.35, 1.0, 1.0), 28), ((.9, -2.1, 1.4), (.75, 1.42, .95), 30))
    if ANSICHT == 'a':
        for _o in _alle():                                                      # Tafel, Fluegel, Schrift weg; Pflanze macht Platz fuer den Schrank
            _c = _mitte(_o)
            if _c.y > 3.15 and -3.0 < _c.x < 2.3 and .9 < _c.z < 2.45 and _o.dimensions.x < 4.4 or _c.x < -2.95 and _c.y > 2.8 and _c.z < 2.0 and max(_o.dimensions) < 1.4:
                _o.hide_render = True
        box(-.45, 3.488, 1.0, 3.6, .012, 1.4, mat('#fff0cf', .95), 0)              # heller Fleck, wo die Tafel hing
        for _q in ((-.45, .985, 3.64, .03), (-.45, 2.385, 3.64, .03)):
            box(_q[0], 3.482, _q[1], _q[2], .01, _q[3], '#b9803f', 0)
        for _q in (-2.265, 1.365):
            box(_q, 3.482, 1.0, .03, .01, 1.4, '#b9803f', 0)
        for _x in (-1.9, 1.0):
            cyl(_x, 3.47, 2.16, .028, .05, '#5a5a66', rot=(90, 0, 0))
            box(_x, 3.476, 1.75, .012, .008, .36, '#c99a52', 0, 0)
        # die Tafel liegt in zwei Teilen am Boden
        def _stueck(b, s, kante):
            box(0, 0, 0, b, 1.3, .06, mat('#b8763a', wood=True), .02)
            box(0, 0, .055, b - .12, 1.16, .02, mat('#2c7a58', .9, noise=.16, noise_scale=1.6), .004)
            text(s, -.12, 0, .078, .46, mat('#f4fff4', .95), (0, 0, 0), .001, 'Baloo2-ExtraBold.ttf')
        for _o in place(lambda: _stueck(1.5, 'DO:', 1), -1.55, 2.6, .02, 3):
            pass
        for _o in place(lambda: _stueck(1.95, 'MATHE', -1), .32, 2.72, .03, -5):
            pass
        # Pult fuer zwei (wie in b), von hinten
        place(lambda: desk(1.7, top='#d2904c'), 0, .5, 0, 0)
        place(lambda: chair('#e8553c'), .42, -.1, 0, 180); place(lambda: chair('#3f8fd0'), -.42, -.1, 0, 180)
        box(.4, .45, .706, .26, .36, .006, '#fffaf0', 0, 4); box(-.42, .45, .706, .26, .36, .006, '#fffaf0', 0, -5)
        T('e2b_sta_a1', ((-.75, -3.4, 2.3), (-.02, 2.1, .95), 26), ((-.63, -3.02, 2.12), (0, 2.15, 1.0), 26))
        T('e2b_sta_a2', ((1.97, -.35, 1.45), (.72, 2.15, 1.25), 30), ((1.82, -.1, 1.42), (.74, 2.15, 1.27), 30))
        T('e2b_sta_a3', ((-1.35, .15, 1.45), (-3.8, 1.85, 1.75), 28))
        T('e2b_sta_a4', ((.45, -2.8, 1.5), (-.12, .7, 1.1), 29), ((.32, -2.7, 1.46), (-.15, .7, 1.1), 29))
