"""Fahrten Garten, Folge 9 (Sonntagnachmittag, Sonne 27 Grad von links, Licht nach +.97/+.24). Boden z 0.
Muendung Monika (-2.7, 1.4, 1.15), Strahl nach +x auf y 1.4. Gartenklo (2D) vorher (3.0, 1.6, .05) auf der Platte, nachher (6.8, 1.9, .06) im Beet.
GEPRUEFTE STANDORTE: DU (.9, .85), ENTE (1.35, .7), PAPA (-4.9, .7), WIEBKE am Ende (.55, 1.25), BECKER (6.0, 1.2). Nur in sonne: PAPA (-3.95, .55), DU gross rechts vorn (-.9, 3.0); die Sonne steht genau ueber dem Tank.
Gartenbank (-2.6, 3.9), Sitz .48, darauf ein Poliertuch."""
_grund = [P(DU, .9, .85), ente_puppe(1.35, .7), P(PAPA, -4.9, .7)]


def F(id, a, b, linse, weg=None, art=0, puppen=()):
    S = [(a, b, linse)]
    if weg:
        S.append(((ran if art == 0 else quer)(a, b, weg), b, linse))
    Q('e9_garten', id, *S, puppen=puppen)


F('tot', (-6.3, -5.2, 1.95), (.1, 2.0, 1.0), 26, .7, 1, _grund)
F('monika', (-2.2, -1.9, 1.45), (-4.2, 1.5, 1.0), 30, .3, 0, _grund)
F('du', (-1.0, -1.4, 1.4), (.9, 1.0, 1.05), 31, .2, 0, _grund + [P(WIEBKE, .55, 1.25)])
F('sonne', (.45, 2.65, .8), (-4.6, 1.4, 2.0), 26, None, 0, [P(PAPA, -3.95, .55), P(DU, -.9, 3.0)])
F('strahl', (-6.6, -.9, 1.85), (1.0, 1.7, 1.2), 25, .4, 0, _grund)
F('beet', (4.0, -2.6, 1.6), (6.8, 1.8, 1.0), 28, .4, 1, [P(BECKER, 6.0, 1.2), (6.8, 1.9, .06, 2.1, '#8fae7a', 'steh')])
F('e9b_boden', (-1.9, -2.6, 2.35), (.35, .75, .25), 30, None, 0, [P(DU, -.75, .55)])          # 09 Z2: Rueckblick, Schatten mit Helm im Gras (Teil B)


_teile = {}


def _schub(i):
    """09 Z6: Monika rollt in zwei Schueben je 11 cm nach -x, Raeder drehen mit. Zustand i = 0..6, jede Fahrt rueckt vom vorigen Zustand weiter: immer alle sieben zusammen und nichts anderes im selben Aufruf rechnen."""
    from mathutils import Matrix, Vector
    W = (0, .045, .09, .11, .155, .2, .22)

    def f():
        bpy.context.view_layer.update()
        if not i:                                                # Teile einmal bestimmen (gedreht passen die Kisten nicht mehr)
            for o in bpy.context.scene.objects:
                if o.type not in ('MESH', 'CURVE', 'FONT') or o.parent:
                    continue
                K = [o.matrix_world @ Vector(q) for q in o.bound_box]
                (a, b), (c, e), (g, h) = [(min(q[j] for q in K), max(q[j] for q in K)) for j in range(3)]
                if a > -5.95 and b < -2.55 and c > .6 and e < 2.2 and g > -.05 and h < 1.6:
                    _teile[o.name] = a > -4.76 and b < -3.64 and h < 1.06 and (e < 1.02 or c > 1.78)
            return
        d, x0 = W[i] - W[i - 1], -4.2 - W[i - 1]
        for n, rad in _teile.items():
            o, M = bpy.data.objects[n], Matrix.Translation((-d, 0, 0))
            if rad:
                M = M @ Matrix.Translation((x0, 0, .5)) @ Matrix.Rotation(-d / .5, 4, 'Y') @ Matrix.Translation((-x0, 0, -.5))
            o.matrix_world = M @ o.matrix_world
        bpy.context.view_layer.update()
    return f


for _i in range(7):
    Q('e9_garten', f'e9b_schub{_i}', ((-5.6, -3.7, 1.75), (-1.55, 1.6, .95), 26), vorher=_schub(_i))          # 09 Z6 (Teil B), nur zusammen: --fahrt e9b_schub0,...,e9b_schub6
