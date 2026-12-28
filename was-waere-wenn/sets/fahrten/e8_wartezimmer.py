"""Kamerafahrten Wartezimmer, Folge 8 (Ansicht a).
STUEHLE: Orte der zwoelf Stuehle (Requisit e8_stuhl, Sitz z .45), gleiche Reihenfolge vorher/nachher, in shots3d/_h.js dieselben Zahlen.
In der Fahrt aerztin die zwei vordersten Stuehle der Liste nachher (1.6, -.2) und (2.5, -.25) weglassen, sie stehen direkt vor der Kamera.
vorher: alle unter 2,35 m von DU (-.45, 1.7). nachher: alle unter 2,35 m von der Aerztin (3.0, 1.5)."""
from e8_g2hilfe import F, DU, EDDA
STUEHLE = {
    'vorher': [(-1.4, 2.45), (-2.2, 2.4), (-1.45, 1.35), (-2.3, 1.25), (-1.7, .35), (-.75, .3), (1.3, 2.45), (1.45, 1.35), (.55, .35), (1.4, .3), (.45, 2.6), (-.45, 2.6)],
    'nachher': [(1.0, 2.4), (1.85, 2.6), (2.7, 2.65), (1.0, 1.45), (1.9, 1.5), (1.2, .5), (2.1, .6), (2.95, .5), (3.6, 2.4), (3.65, .6), (1.6, -.2), (2.5, -.25)],
}
_F = ('#c94a6a', '#8a5fd0', '#d9a52e', '#3f7fc0', '#7a8a5a', '#d9734a')
_leute = lambda w: [(x, y, 0, 1.66 + (i % 4) * .05, -90 + (i * 37 % 60) - 30, _F[i % 6], .45) for i, (x, y) in enumerate(STUEHLE[w])]
_paar = [(-.45, 1.7, 0, 1.70, -90, DU[1], .44), (.45, 1.7, 0, 1.54, -90, EDDA[1], .44)]
_arzt = (3.0, 1.5, 0, 1.76, -120, '#f4f4f0')
F('e8_wartezimmer', {
    'tot': ([((-3.1, -4.2, 2.42), (.4, 1.5, .8), 26), ((-2.6, -4.2, 2.42), (.4, 1.5, .8), 26)], _paar + _leute('vorher')),
    'bank': ([((.55, -1.2, 1.3), (0, 1.75, 1.0), 29), ((.4, -1.05, 1.3), (0, 1.75, 1.0), 29)], _paar + [p for p in _leute('vorher') if p[1] > .4]),
    'aerztin': ([((1.55, -1.5, 1.88), (2.8, 1.6, 1.18), 29), ((1.62, -1.35, 1.88), (2.8, 1.6, 1.18), 29)], [_arzt] + [p for p in _leute('nachher') if p[1] > .55]),
    'boden': ([((-1.7, -2.6, 1.35), (.9, 1.6, .35), 28)], _paar + _leute('nachher')),
    'edda': ([((1.5, -.7, 1.35), (2.35, 1.3, 1.15), 32)], [(2.35, 1.3, 0, 1.54, -120, EDDA[1])]),
})
