"""Fahrten Bushaltestelle, Folge 9 (Morgensonne 26 Grad von der Strasse her, Licht nach -.5/+.75). Gehweg z 0, Fahrbahn z -.12.
GEPRUEFTE STANDORTE: DU (.2, .35), WIEBKE vor ihm (.2, -.35). Vorher am Mast: WIEBKE (-.5, .3), Ruecken zum Mast (-.9, .35); FRAU (-1.55, .75). Laster y -2.6 von +x nach -x, Pfuetze Mitte (.2, -1.6, -.108).
mastfrei = mast ohne H, Linie und Fahrplan, falls die Schilder als 2D schaukeln sollen. Mitten: H (-.9, .27, 2.59) Halbmesser .36, Linie (-.9, .3, 2.07) .62 x .24, Fahrplan (-.9, .27, 1.46) .4 x .62, alle zeigen nach -y."""
_zwei = [P(DU, .2, .35), P(WIEBKE, .2, -.35)]
_mast = [P(DU, .2, .35), P(WIEBKE, -.5, .3), P(BECKER, -1.55, .75)]


def F(id, a, b, linse, weg=None, art=0, puppen=(), vorher=None):
    S = [(a, b, linse)]
    if weg:
        S.append(((ran if art == 0 else quer)(a, b, weg), b, linse))
    Q('e9_bushalt', id, *S, puppen=puppen, vorher=vorher)


F('tot', (-4.4, -4.2, 1.7), (.4, .5, 1.1), 26, .6, 1, _mast)
F('mast', (-2.3, -2.6, 1.5), (-.75, .32, 1.5), 30, .2, 0, _mast)
F('prof', (-2.7, -.55, 1.45), (.6, 0, 1.1), 29, .3, 0, _zwei)
F('hinten', (1.5, -4.0, .85), (.15, -.3, 1.15), 29, None, 0, _zwei)
F('boden', (-1.4, -1.0, 1.8), (.2, .5, .1), 31, None, 0, ())
F('mastfrei', (-2.3, -2.6, 1.5), (-.75, .32, 1.5), 30, .2, 0, _mast, lambda: zeigen(SCHILDER, False))
