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
