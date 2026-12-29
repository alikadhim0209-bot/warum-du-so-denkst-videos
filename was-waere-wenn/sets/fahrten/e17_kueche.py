"""Fahrten der Kueche (Folge 17). Standorte: DU (Stuhl links) (-1.36, .22) Sitz .5, BLANK (Stuhl rechts) (.16, .18), MAMA am Herd (-1.3, 1.45) oder (.75, 1.2), DU vor dem Koerbchen (2.25, .95), Koerbchen (2.95, 1.75)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e17_kueche', ANSICHT)
PAPA, BLANK, SOMMER_ = (1.82, '#8fc4e8'), (1.84, '#3f86a8'), (1.7, '#f0792b')
_du, _bl = P(DU, -1.36, .22), P(BLANK, .16, .18)
# ---- 02 ----
_F('tisch', *zug((.55, -3.05, 1.55), (-.35, .5, 1.05), (.1, -2.35, 1.42), (-.5, .4, 1.08), 27, 3), puppen=[_du, _bl, P(MAMA, -1.3, 1.45)])
_F('du', *zug((.35, -1.15, 1.28), (-1.3, .3, 1.08), (-.05, -.85, 1.22), (-1.34, .28, 1.1), 31, 2), puppen=[_du])
_F('blank', *zug((-1.55, -1.2, 1.3), (.1, .3, 1.15), (-1.25, -.95, 1.28), (.12, .3, 1.18), 31, 2), puppen=[_bl])
_F('karte', *zug((-.95, -.95, 1.5), (-.3, .25, .95), (-.82, -.72, 1.4), (-.28, .25, .95), 33, 2), puppen=[_bl])
# ---- 03 ----
_F('koerb', *zug((1.25, -.95, 1.55), (2.55, 1.6, .75), (1.75, -.25, 1.05), (2.75, 1.7, .5), 28, 3), puppen=[P(DU, 2.2, .75)])
_F('mama', *zug((-.55, -.75, 1.42), (.6, 1.9, 1.38), (-.3, -.35, 1.42), (.62, 1.9, 1.42), 29, 2), puppen=[P(MAMA, .85, 1.25), P(SOMMER_, .35, 9.0, -.12)])
_F('zaun', *zug((1.75, 2.9, 1.3), (.6, 9.0, 1.0), (1.35, 4.4, 1.22), (.4, 9.0, 1.12), 32, 3), puppen=[P(SOMMER_, .35, 9.0, -.12)])
_F('zwei', *zug((.75, -1.7, 1.42), (1.6, 1.0, 1.08), (1.2, -1.35, 1.4), (1.7, 1.0, 1.1), 29, 2), puppen=[P(MAMA, .95, 1.2), P(DU, 2.2, .95)])
_F('dunah', *zug((3.05, -.75, 1.18), (1.85, 1.6, 1.16), (2.75, -.3, 1.2), (1.85, 1.6, 1.2), 30, 2), puppen=[P(DU, 2.2, .95)])
_F('mamanah', *zug((2.0, -.35, 1.45), (.8, 1.6, 1.42), (1.8, -.1, 1.45), (.8, 1.6, 1.45), 32, 2), puppen=[P(MAMA, .95, 1.2)])
_F('weit', *zug((-2.6, -2.9, 1.75), (1.2, 1.6, .95), (-1.9, -2.6, 1.6), (1.4, 1.6, .9), 25, 3), puppen=[P(DU, 2.2, .95), P(MAMA, .95, 1.2)])
# ---- 04 ---- Karten am Kuehlschrank; DU haelt Mama die Karte hin (Stuhl links DU, Mama steht rechts vom Tisch)
_F('karten', *zug((-1.75, -.55, 1.5), (-3.1, 1.75, 1.42), (-2.15, .1, 1.48), (-3.12, 1.77, 1.42), 32, 2))
_F('vorlesen', *zug((.95, -2.1, 1.45), (.75, .9, 1.12), (.75, -1.55, 1.42), (.75, .9, 1.16), 29, 2), puppen=[P(DU, 1.35, .75), P(MAMA, .35, .9)])
_F('kuehl', *zug((-3.02, 1.1, 1.43), (-3.12, 1.78, 1.41), (-3.04, 1.17, 1.42), (-3.12, 1.78, 1.41), 38, 2))
for _t in ('g', 'g08', 'g12'):                                                              # eigene Bloecke von Teil G
    _p = os.path.join(ROOT, 'sets', 'fahrten', 'e17_kueche_%s.py' % _t)
    if os.path.exists(_p):
        exec(compile(open(_p, encoding='utf-8').read(), _p, 'exec'))
