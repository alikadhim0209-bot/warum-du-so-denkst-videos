"""Kamerafahrten eure Gondel, Folge 8. Der erste Buchstabe ist die Ansicht: u unten, n tiefe Sonne, s Sonne weg, b blaue Stunde."""
from e8_g2hilfe import F, DU, EDDA
_st = [(-.48, .05, 0, EDDA[0], -30, EDDA[1]), (.48, .05, 0, DU[0], -150, DU[1])]
_ba = [(-.48, .74, 0, EDDA[0], -90, EDDA[1], .45), (.48, .74, 0, DU[0], -90, DU[1], .45)]
_ra = [(.85, -.45, 0, DU[0], -60, DU[1])]


def _aus(L):
    return {'vorher': lambda: [setattr(o, 'hide_render', True) for o in L], 'nachher': lambda: [setattr(o, 'hide_render', False) for o in L]}


_T = {
    'tot': ([((-2.8, -6.4, 1.9), (.1, 0, 1.15), 28), ((-2.3, -6.4, 1.9), (.1, 0, 1.15), 28)], _st),
    'paar': ([((.4, -3.05, 1.45), (0, .05, 1.2), 28), ((.1, -3.05, 1.45), (0, .05, 1.2), 28)], _st),
    'edda': ([((.55, -1.98, 1.4), (-.46, .05, 1.27), 32), ((.4, -1.98, 1.4), (-.46, .05, 1.27), 32)], _st),
    'du': ([((-.55, -1.98, 1.44), (.48, .05, 1.36), 32), ((-.4, -1.98, 1.44), (.48, .05, 1.36), 32)], _st),
    'stange': ([((.05, -1.2, 1.35), (0, 0, 1.22), 40)], []),
    'dach': ([((-.35, -1.35, 1.3), (.02, 0, 2.2), 28)], []),
    'boden': ([((.08, -1.62, 1.32), (-.02, -.16, .06), 30)], [(-.48, .05, 0, .3, -30, '#d8433a'), (.48, .05, 0, .3, -150, '#2f6fbf')], _aus(BUEGEL)),
    'bank': ([((.15, -2.75, 1.22), (0, .7, .98), 28), ((.15, -2.5, 1.22), (0, .7, .98), 28)], _ba),
    'be': ([((.25, -1.05, 1.24), (-.5, .74, 1.1), 30), ((.16, -1.05, 1.24), (-.5, .74, 1.1), 30)], _ba),      # Teil C: Edda bzw. DU nah auf der Bank
    'bd': ([((-.25, -1.05, 1.28), (.5, .74, 1.18), 30), ((-.16, -1.05, 1.28), (.5, .74, 1.18), 30)], _ba),
    'rand': ([((-1.9, -2.9, 1.25), (.95, -.35, 1.35), 28), ((-1.7, -2.9, 1.25), (.95, -.35, 1.35), 28)], _ra, _aus(VORN_AUS + NACHBAR)),
    'randnah': ([((.1, -2.75, 1.42), (.86, -.45, 1.34), 31), ((.25, -2.7, 1.42), (.86, -.45, 1.34), 31)], _ra, _aus(VORN_AUS + NACHBAR)),  # Teil D, 22: DU am Rand nah, beide Haende im Bild
    'nahe': ([((-.1, -1.62, 1.28), (-.6, .66, 1.14), 31), ((-.2, -1.55, 1.28), (-.62, .66, 1.14), 31)], _ba),  # Teil D, 23: EDDA auf der Bank nah
    'nahd': ([((.02, -1.62, 1.36), (.5, .74, 1.24), 31), ((.12, -1.55, 1.36), (.52, .74, 1.24), 31)], _ba),  # Teil D, 23: DU auf der Bank nah
    'blick': ([((.3, -1.65, 1.62), (1.1, 6, 1.2), 28), ((.42, -1.6, 1.62), (1.2, 6, 1.2), 28)], _ba),
    'turm': ([((0, 1.4, 1.6), (147, 330, -20), 120)], []),
}
_N = {'u': 'paar bank be bd', 'w': 'bank', 'n': 'tot paar edda du stange dach boden bank rand', 's': 'tot paar edda du stange dach bank rand randnah', 'b': 'tot bank blick turm nahe nahd'}
F('e8_gondel', {ANSICHT + '_' + k: _T[k] for k in _N[ANSICHT].split()})
