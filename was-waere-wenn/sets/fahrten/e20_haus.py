"""Kamerafahrten e20_haus (Folge 20)."""
from e8_g2hilfe import F
F_ = {
    'l': {
        'zettel': ([((.88, 12.16, .27), (-.45, 5.0, 3.72), 13.5), ((.80, 12.0, .26), (-.45, 5.0, 3.8), 13.5)], []),
        'tot': ([((6.5, 20.5, 1.7), (-.4, 7.0, 6.6), 19), ((5.7, 19.8, 1.7), (-.4, 7.0, 6.7), 19)], []),
    },
    'z': {'nah': ([((.40, 11.88, .78), (.352, 11.392, .085), 34), ((.39, 11.86, .74), (.352, 11.392, .085), 34)], [])},
}
STR = ([((-1.6, -3.6, 1.7), (.3, 9, 3.0), 22), ((-1.1, -3.2, 1.7), (.3, 9, 3.1), 22)], [])      # von der Strasse, fuer b h t e
F('e20_haus', {n + '_' + ANSICHT: v for n, v in F_.get(ANSICHT, {'str': STR}).items()})
# ---- Kapitel 08 papier ----
_L = ANKER['loch']
K08 = {
    'l': {
        'k08_uwe': ([((3.5, 14.6, 1.35), (-.1, 10.6, 2.5), 21), ((3.0, 14.2, 1.3), (-.1, 10.6, 2.7), 21)], [(.95, 11.75, .05, 1.94, -160, '#3a5f8f')]),
        'k08_amt': ([((-2.9, 14.4, 1.45), (.55, 10.9, .95), 25), ((-2.5, 14.0, 1.4), (.55, 10.9, .92), 25)], [(1.0, 11.0, .05, 1.76, 120, '#33548a')]),
        'k08_zieh': ([((-.75, 12.75, .42), (.5, 11.1, .72), 25), ((-.6, 12.6, .4), (.5, 11.1, .72), 25)], [(.95, 10.95, .05, 1.76, 120, '#33548a')]),
    },
    'f': {'k08_leiter': ([((4.7, 11.3, 7.5), (.2, 4.4, 8.05), 23), ((4.2, 10.8, 7.35), (.2, 4.4, 8.15), 23)], [(1.02, 5.05, 5.2, 1.8, 120, '#2a3050')]),
          'k08_leitertot': ([((2.0, 19.6, 1.6), (1.9, 6.5, 5.7), 19), ((2.2, 18.9, 1.6), (1.9, 6.5, 5.8), 19)], [])},
    'z': {
        'k08_hoch': ([((.33, 12.0, .3), (.45, 10.6, 1.18), 24), ((.33, 11.93, .3), (.45, 10.6, 1.22), 24)], [(.55, 10.6, .05, 1.76, 90, '#33548a')]),
        'k08_tiefe': ([((_L[0] + .5, _L[1] + .9, _L[2] - .5), (.35, 11.2, .1), 30), ((_L[0] + .6, _L[1] + 1.2, _L[2] - 1.3), (.35, 11.2, .1), 33)], [(1.0, 10.9, .05, 1.76, 90, '#33548a'), (-.6, 11.9, .05, 1.94, 0, '#3a5f8f')]),
    },
}
F('e20_haus', {n + '_' + ANSICHT: v for n, v in K08.get(ANSICHT, {}).items()})
# ---- Kapitel 09 vier ----
if ANSICHT == 'z':
    F('e20_haus', {'k09_muetze_z': ([((.0, 14.9, 5.2), (.1, 11.3, .55), 26), ((.05, 14.7, 4.7), (.1, 11.3, .6), 26)], [(-.6, 11.5, .05, 1.94, 30, '#3a5f8f'), (1.2, 11.5, .05, 1.76, 150, '#33548a')])})
# ---- Kapitel 07 ruck ---- Haus nicht im Bild (kommt freigestellt aus platten/, siehe sets/e20_bild.py und shots3d/_bild.js), Seil malt H.seil. SPRITE=1 rechnet die Freisteller neu
import e20_bild as eb20
def _haus_hin(ort, dreh=0, kipp=0):
    N_ = Matrix.Translation(Vector(ort)) @ Matrix.Rotation(math.radians(kipp), 4, 'Y') @ Matrix.Rotation(math.radians(dreh), 4, 'Z') @ Matrix.Translation(-LOCH)
    global _JETZT
    for o in _HAUS:
        if o.parent is None: o.matrix_world = N_ @ _JETZT.inverted() @ o.matrix_world
    _JETZT = N_; bpy.context.view_layer.update()
_JETZT = T_
def _seile():
    L = []; bpy.context.view_layer.update(); dg_ = bpy.context.evaluated_depsgraph_get()
    for o in bpy.context.scene.objects:
        if o in _HAUS or o.type not in ('MESH', 'CURVE'): continue
        B = [o.matrix_world @ Vector(tuple(q.co)[:3]) for sp in o.data.splines for q in (sp.points or sp.bezier_points)] if o.type == 'CURVE' else [o.matrix_world @ Vector(c) for c in o.bound_box]; x, y, z = [[p[i] for p in B] for i in range(3)]
        if min(z) < .75 and max(z) > 2.5 and min(x) > -1.9 and max(x) < 1.1 and min(y) > 1 and max(y) < 11.7: L.append(o)
        if os.environ.get('SEILTEST') and max(z) - min(z) > 6 and max(x) - min(x) < 3: print('BILD?', o.name, [round(v, 2) for v in (min(x), max(x), min(y), max(y), min(z), max(z))], o in L)
    return L
def _k07(bild_, kam, ort=None, dreh=0, kipp=0, licht=None):
    """vorher: Haus an den Ort, freistellen, dann unsichtbar."""
    def f():
        eb20.weg(_seile())
        if ort: _haus_hin(ort, dreh, kipp)
        if os.environ.get('SPRITE'): eb20.bild(bild_, _HAUS, kam, tuple(_JETZT @ LOCH), float(os.environ.get('SPRITE')))
        eb20.weg(_HAUS)
        if bild_ in ('k07_fuge', 'k10_setzt'):
            for o in _HAUS: o.visible_shadow = o.visible_diffuse = False
    return f
def _k07n():
    eb20.da(_HAUS)
    for o in _HAUS: o.visible_shadow = o.visible_diffuse = True
K07 = {
    'h': {
        'k07_fuge': ([((2.7, 7.35, .34), (.75, 9.4, .24), 28), ((2.45, 7.5, .3), (.75, 9.4, .26), 28)], [], (ZX, ZY, .16)),
        'k07_hoch': ([((-1.9, -5.6, 1.5), (.2, 9, 4.0), 24), ((-1.4, -5.2, 1.5), (.2, 9, 4.3), 24)], [(2.9, 3.9, .14, 1.75, 90, '#6f8f5a')], (ZX, ZY, 3.0)),
    },
    'l': {'k07_ruck': ([((1.7, 19.6, 1.5), (-.35, 6.0, 5.3), 18.5), ((1.5, 19.2, 1.5), (-.35, 6.0, 5.4), 18.5)], [], None)},
}
F('e20_haus', {n + '_' + ANSICHT: (v[0], v[1], {'vorher': _k07(n, v[0][0], v[2]), 'nachher': _k07n}) for n, v in K07.get(ANSICHT, {}).items()})
# ---- Kapitel 03 flur ----
if ANSICHT == 'b':
    F('e20_haus', {n + '_b': v for n, v in {
        'k03_stapler': ([((-.7, 4.3, 1.55), (.0, 9, 1.35), 20), ((-.3, 4.8, 1.5), (.1, 9, 1.3), 20)], [(-1.4, 7.9, 0, 2.0, 0, '#e8a23a'), (1.7, 8.2, 0, 1.45, 180, '#eeb52c')]),
        'k03_uwe': ([((.2, 5.9, 1.5), (.35, 8.6, 1.3), 25), ((.25, 6.2, 1.48), (.35, 8.6, 1.3), 25)], [(-.2, 8.1, 0, 1.94, -20, '#3a5f8f'), (1.0, 8.1, 0, 1.45, 200, '#eeb52c')]),
        'k03_zaun': ([((1.9, 9.1, 1.35), (-.9, 5.6, .95), 24), ((1.65, 8.8, 1.32), (-.9, 5.6, .95), 24)], [(-.55, 6.9, 0, 1.45, 100, '#eeb52c'), (1.7, 4.55, 0, 1.57, 100, '#3f9360')]),
    }.items()})
# ---- Kapitel 04 stein ---- DU laeuft am eigenen Haus vorbei
if ANSICHT == 'b':
    F('e20_haus', {'k04_lauf_b': ([((6.7, .9, 1.25), (7.3, 6.6, 1.2), 26), ((8.6, .9, 1.25), (9.2, 6.6, 1.2), 26), ((10.4, .9, 1.25), (11.0, 6.6, 1.2), 26)], [(7.6, 4.68, .14, 1.45, 0, '#eeb52c')])})
# ---- Kapitel 10 fenster ---- ballons, setzt: Haus als Freisteller; ecke, papa, lauf: Haus steht, Leiter an der Rinne
_RI = ANKER['rinne']
def _leiter10():
    if '_L10' in globals(): return
    globals()['_L10'] = 1; h_ = mat('#d9a45e', .6, wood=True, noise=.2); a, b = Vector((3.55, 7.35, 0)), Vector((3.75, 8.72, 4.25)); d_ = b - a; q_ = Vector((1, -.1, 0)).normalized() * .22
    for s in (-1, 1): tube([tuple(a + q_ * s), tuple(b + q_ * s)], .035, h_)
    for i in range(1, 14): c_ = a + d_ * (i / 14); tube([tuple(c_ - q_), tuple(c_ + q_)], .022, h_)
K10 = {
    't': {'k10_ballons': ([((-2.6, -7.0, 1.5), (.6, 9, 5.6), 21), ((-2.2, -6.5, 1.5), (.6, 9, 5.9), 21)], [], {'vorher': _k07('k10_ballons', ((-2.6, -7.0, 1.5), (.6, 9, 5.6), 21), (ZX, ZY, 4.6), 0, 4), 'nachher': lambda: (_k07n(), _haus_hin(*((ZX, ZY, .26), 0, -3.2)))})},
    'e': {'k10_setzt': ([((-1.6, -3.9, 1.5), (.35, 9, 3.0), 23), ((-1.2, -3.4, 1.5), (.35, 9, 2.9), 23)], [], {'vorher': _k07('k10_setzt', ((-1.6, -3.9, 1.5), (.35, 9, 3.0), 23)), 'nachher': _k07n})},
}
if ANSICHT == 't':
    K10['t'].update({'k10_leute': ([((.25, 8.3, 3.7), (.1, 3.7, 1.15), 25), ((.25, 8.3, 2.5), (.1, 3.7, 1.2), 25)], [(1.7, 3.9, .14, 1.75, 90, '#6f8f5a')])})
    K10['t'].update({'k10_ecke': ([((-.9, 1.9, 1.5), (3.6, 9, 3.9), 21), ((-.5, 2.2, 1.5), (3.7, 9, 4.1), 21)], [], {'vorher': _leiter10}),
                     'k10_papa': ([((1.3, 5.2, 4.1), (4.1, 8.6, 4.15), 25), ((1.5, 5.4, 4.15), (4.1, 8.6, 4.2), 25)], [(3.7, 8.1, 2.55, 1.8, -20, '#b0492f')], {'vorher': _leiter10}),
                     'k10_lauf': ([((1.7, 4.6, 3.7), (4.6, 9.0, 4.9), 22), ((1.7, 4.6, 3.7), (4.75, 9.0, 5.6), 22), ((1.7, 4.6, 3.7), (4.9, 9.0, 6.2), 22)], [(3.7, 8.1, 2.55, 1.8, -20, '#b0492f')], {'vorher': _leiter10})})
F('e20_haus', {n + '_' + ANSICHT: v for n, v in K10.get(ANSICHT, {}).items()})
# ---- Kapitel 02 toaster ---- Sportwagen an der Regenrinne, Gassi vor dem Nachbarhaus (noch keine Geschenke im Fenster, siehe k02_ in e20_haus.py)
if ANSICHT == 'b':
    F('e20_haus', {n + '_b': v for n, v in {
        'k02_rinne': ([((.6, .4, 1.25), (2.9, 8.6, 3.35), 21), ((1.2, .9, 1.25), (3.0, 8.6, 3.45), 21)], [(1.7, 5.0, .14, 1.8, 60, '#c0504a')]),
        'k02_gassi': ([((7.2, -2.0, 1.15), (8.2, 4.9, 2.0), 23), ((8.8, -1.8, 1.15), (9.4, 4.9, 2.0), 23)], [(7.4, 4.68, .14, 1.8, 0, '#c0504a')]),
        'k02_treff': ([((8.7, -.35, 1.25), (9.15, 4.8, 1.5), 23), ((8.8, -.1, 1.25), (9.15, 4.8, 1.5), 23)], [(8.2, 4.65, .14, 1.8, 0, '#c0504a'), (10.0, 4.6, .14, 1.75, 180, '#6f8f5a')]),
        'k02_papa': ([((8.95, 2.0, 1.5), (8.25, 4.65, 1.6), 30), ((8.85, 2.15, 1.5), (8.25, 4.65, 1.62), 30)], [(8.2, 4.65, .14, 1.8, -40, '#c0504a')]),
    }.items()})
# ---- Kapitel 01 zettel ---- raus: von DUs Gesicht am offenen Fenster rueckwaerts weg (u 0..0.05 fast still, dann Flug), seil: am Seil hinunter
if ANSICHT == 'l':
    _raus = [OBEN(DX + .02 + .1 * i, WY - d_, 5.02 + h_) for i, (d_, h_) in enumerate(((1.42, .02), (1.62, .03), (2.3, 0), (3.7, -.15), (6.0, -.4), (9.0, -.9), (12.5, -1.6), (15.8, -1.9), (17.6, -1.6)))]
    _hin = [OBEN(DX + a, WY + .5, z_) for a, z_ in ((0, 4.98), (0, 4.98), (.05, 4.95), (.2, 4.75), (.7, 4.2), (1.5, 3.3), (2.0, 2.2), (2.2, .9), (2.3, -.9))]
    _sl = lambda u: tuple(mix_ + (b_ - mix_) * u for mix_, b_ in zip((-1.1, 1.6, 9.0), (ZX, ZY, .2)))
    # Sinkflug: runde Kurve durch fuenf Punkte, je drei Stuetzbilder (weniger flimmert an Dachkanten)
    _P5 = [(*_raus[7], *_hin[7], 19), (*_raus[8], *_hin[8], 16.5), (5.4, 19.6, 9.0, -.5, 2.6, 7.9, 16.3), (3.2, 19.4, 6.6, -.5, 3.6, 7.3, 16), (1.9, 18.4, 3.6, -.4, 5.0, 6.9, 15.5), (1.3, 17.2, 1.5, -.4, 6.0, 6.2, 15), (1.1, 16.4, .9, -.4, 6.4, 5.8, 15)]
    def _cr(a, b, c, d, t): return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
    _sinkt = [(q[:3], q[3:6], q[6]) for i in range(4) for t in (1 / 3, 2 / 3, 1) for q in [tuple(_cr(*[_P5[i + m][w] for m in range(4)], t) for w in range(7))]]
    K01 = {'k01_raus': ([(_raus[i], _hin[i], (30, 30, 29, 28, 26, 25, 24, 23, 22)[i]) for i in range(9)], []),
           'k01_flug': ([(_raus[i], _hin[i], (30, 30, 29, 28, 26, 24, 21.5, 19, 16.5)[i]) for i in range(9)], []),
           'k01_ab': ([(_raus[i], _hin[i], (30, 30, 29, 28, 26, 24, 21.5, 19, 16.5)[i]) for i in range(9)] + _sinkt, []),   # wie k01_flug (u 0..0.4), dann weiter am Seil hinunter bis in den Garten
           'k01_seil': ([((1.7, 6.0, 5.9), _sl(.0), 22), ((1.9, 7.4, 5.1), _sl(.22), 22), ((1.95, 8.9, 4.0), _sl(.45), 22), ((1.8, 10.4, 2.7), _sl(.68), 23), ((1.45, 11.7, 1.4), _sl(.9), 25), ((1.12, 12.35, .62), _sl(1.0), 28)], []),
           'k01_riesig': ([((.80, 11.80, .40), (.34, 11.18, .205), 27), ((.72, 11.70, .36), (.34, 11.18, .205), 27)], [])}
    F('e20_haus', {n + '_l': v for n, v in K01.items()})
# ---- Kapitel 06 dreihundert ---- Uwes Laster vor dem Haus (nur b): offene Pritsche, Netz voller Geschenke, das nach oben drueckt; die Raeder beruehren gerade noch den Boden
if ANSICHT == 'b':
    def _laster():
        if '_LKW' in globals(): return
        globals()['_LKW'] = 1; bl_, dk, gu, ch, gl_ = mat('#3a6fb0', .4, noise=.05), mat('#2a2f42', .5), mat('#23232c', .9), mat('#cfd6de', .3, .7), mat('#9fd0ee', .08, emit=.2); hz = mat('#a86d3d', .6, wood=True, noise=.2); r6 = random.Random(6)
        def bau_():
            box(.3, 0, .62, 6.0, 1.9, .16, dk, .03); box(-2.35, 0, .72, 1.5, 2.1, 1.55, bl_, .14); box(-2.25, 0, 2.25, 1.15, 1.9, .12, bl_, .05)
            box(-3.08, 0, 1.42, .08, 1.75, .66, gl_, .04); box(-3.12, 0, .8, .1, 1.9, .3, ch, .03)
            for s in (-1, 1):
                box(-2.4, s * 1.06, 1.45, .85, .03, .6, gl_, .03); box(-2.4, s * 1.07, 1.0, .5, .02, .05, ch, 0); ball(-3.13, s * .72, 1.12, .12, mat('#fff4d0', .2, emit=1.2), scale=(.4, 1, 1), sub=2)
                for x in (-2.2, 1.2, 2.3): cyl(x, s * .92, .42, .42, .28, gu, rot=(90, 0, 0), bevel=.05); cyl(x, s * 1.02, .42, .2, .1, ch, rot=(90, 0, 0), bevel=.02)
                box(1.1, s * 1.08, .82, 4.6, .06, .42, hz, .015)
                text('@alis.clips_22', 1.1, s * 1.125, 1.03, .34, '#ffffff', rot=(90, 0, 0 if s < 0 else 180), extrude=.004, align='CENTER')
                text('UWE - NUR GESCHENKE', -2.35, s * 1.066, .86, .1, '#ffffff', rot=(90, 0, 0 if s < 0 else 180), extrude=.003, align='CENTER')
            box(1.1, 0, .8, 4.6, 2.1, .06, hz, 0); box(3.38, 0, .82, .06, 2.1, .42, hz, .015); FA = ('#e2453a', '#2f8fdc', '#f2b632', '#37a86b', '#a05fc8', '#ff8ab0', '#40b7b5', '#fff4dc', '#ff8a3c')
            hg = lambda x, y: 1.55 + 1.25 * max(0, 1 - ((x - 1.1) / 2.35) ** 2) * max(0, 1 - (y / 1.15) ** 2) ** .6
            for i in range(9):
                for j in range(5):
                    for l_ in range(6):
                        x, y = -1.0 + i * .52 + r6.uniform(-.05, .05), -.86 + j * .43 + r6.uniform(-.04, .04); z = hg(x, y) - .22 - l_ * .34
                        if z < .9 or (l_ > 1 and 0 < j < 4 and i not in (0, 8)): continue
                        a, b = r6.sample(FA, 2); w = r6.uniform(.34, .46); q = r6.uniform(-20, 20); box(x, y, z - .15, w, w * .85, .3, mat(a, .45), .015, q); box(x, y, z - .155, .06, w * .85 + .01, .31, mat(b, .35), 0, q); box(x, y, z - .155, w + .01, .05, .31, mat(b, .35), 0, q)
            nt = mat('#e8dcc0', .9)
            for i in range(12): x = -1.2 + i * .42; tube([(x, -1.1, 1.0)] + [(x, -1.05 + k * .21, hg(x, -1.05 + k * .21) + .1) for k in range(11)] + [(x, 1.1, 1.0)], .014, nt)
            for j in range(6): y = -.95 + j * .38; tube([(-1.35, y, 1.0)] + [(-1.2 + k * .42, y, hg(-1.2 + k * .42, y) + .1) for k in range(12)] + [(3.4, y, 1.0)], .014, nt)
        gruppe(bau_, .9, 2.5, .0, 0)
    F('e20_haus', {'k06_emil_b': ([((-1.7, 8.75, 1.5), (.55, 4.2, 1.02), 24), ((-1.5, 8.5, 1.48), (.55, 4.2, 1.02), 24)], [(-.05, 6.3, .03, 1.41, 100, '#3a7fd0')], {'vorher': _laster}),
                   'k06_laster_b': ([((-2.7, 6.9, 1.25), (1.3, 2.6, 1.45), 22), ((-2.4, 6.6, 1.22), (1.4, 2.6, 1.5), 22)], [(-.9, 4.3, .14, 1.94, 100, '#3a5f8f')], {'vorher': _laster}),
                   'k06_uwe_b': ([((-.4, 7.4, 1.5), (1.0, 3.6, 1.72), 27), ((-.3, 7.1, 1.5), (1.0, 3.6, 1.74), 27)], [(.75, 4.35, .14, 1.94, 100, '#3a5f8f')], {'vorher': _laster})})
