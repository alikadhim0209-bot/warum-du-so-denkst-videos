"""Fahrten Zahnarzt (Folge 11)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_zahnarzt', ANSICHT, flicken=8 if '--final' in sys.argv else 4)          # duenner Lampenarm deckt viel auf: mehr Stuetzen und Flicken
_du, _arzt = (SITZ[0], SITZ[1], SITZ[2], 1.45, '#2f8f8f', 'sitz'), P((1.8, '#f4f1ea'), *ARZT[:2])
# rein: in der Tueroeffnung, geradeaus ins Zimmer; auch als Bild HINTER einer offenen Tuer (04)
_F('rein', *zug((0, .06, 1.4), (0, 4.4, 1.34), (0, .34, 1.4), (.03, 4.4, 1.36), 25, 4), puppen=[_arzt])
# tot: DU sitzt im Stuhl, Zahnarzt daneben, Uhr im Bild, langsam heran (07)
_F('tot', *zug((-.26, -.8, 1.5), (-.06, 2.6, 1.26), (.0, -.2, 1.46), (-.04, 2.6, 1.33), 25, 4), puppen=[_du, _arzt], ohne=gruppen('v'))
# nah: Gesicht im Stuhl, Lampe oben
_F('nah', *zug((-.2, -.05, 1.38), (.27, 2.4, 1.48), (.0, .35, 1.34), (.27, 2.4, 1.53), 28, 4), puppen=[_du], ohne=gruppen('v'))
# ---- Teil B ----
# b_nass: wie tot, aber tiefer gezielt: Uhr oben, Lache auf dem Boden unten im Bild (07)
_F('b_nass', *zug((-.52, -1.3, 1.48), (0, 2.5, 1.02), (-.34, -.98, 1.43), (.02, 2.5, 1.02), 24, 2), puppen=[_du, _arzt], ohne=gruppen('v'))
# ---- Folge 15, Kapitel 01 (Teil D): ohne den festen Stuhl, der bewegte Stuhl kommt aus der Engine (ep15-montag/shots3d/01_zahnarzt.js) ----
import math as _m
def _um(a, h, d=1.45, zh=0, c=(.3, 2.45)):
    a = _m.radians(a)
    return (c[0] + _m.sin(a) * d, c[1] - _m.cos(a) * d, h), (c[0] - .16 * _m.cos(a), c[1] - .16 * _m.sin(a), h + zh)
_o = gruppen('v')
def _vor(v=False):                                                      # Moebel, die die Engine bewegt oder die im Weg stehen, ganz weg (samt Schatten)
    for o in gruppen('stuhl', 'wagen', 'hocker') + (gruppen('lampe') if v else []):
        o.hide_render = True
    for o in gruppen('v'):
        d = o.dimensions; o.visible_camera = v and not (min(d) < .02 and .95 < sorted(d)[1] < 1.02 and max(d) > 2)   # Riegel im Tuerloch bleibt unsichtbar
if ANSICHT == 'r':
    # d_start: Kamera faehrt mit dem Stuhl hoch, runter, dreht sich mit (0 / .25 / .5 / .75 / 1)
    _F('d_start', *[(*_um(a, h, d), 27) for a, h, d in ((-9, 1.18, 1.98), (-5, 1.40, 1.9), (0, 1.08, 1.86), (20, 1.18, 1.8), (-16, 1.25, 1.74))], ohne=_o, vorher=_vor)
    _F('d_tot', *zug((-.62, -1.05, 1.42), (-.05, 2.6, 1.12), (-.36, -.6, 1.38), (-.05, 2.6, 1.16), 25, 3), ohne=_o, vorher=_vor)
    _F('d_gurt', *zug((-.75, .12, 1.36), (-.08, 2.5, 1.18), (-.45, .36, 1.34), (-.06, 2.5, 1.18), 27, 3), ohne=_o, vorher=_vor)
    # d_auf: DUs Blick hinauf zum Fahrer
    _F('d_auf', *zug((.78, 1.30, 1.0), (-.62, 2.6, 1.46), (.62, 1.42, 1.02), (-.62, 2.6, 1.46), 26, 3), ohne=_o, vorher=_vor)
    _F('d_knopf', *zug((.22, .28, 1.4), (-.42, 2.5, 1.24), (-.12, .5, 1.38), (-.42, 2.5, 1.26), 27, 3), ohne=_o, vorher=_vor)
    # d_leer: vom Fenster zur offenen Tuer links, rechts der leere Stuhl
    _F('d_leer', *zug((-1.35, 4.25, 1.45), (.5, .6, .92), (-1.2, 4.0, 1.38), (.46, .6, .92), 24, 3), ohne=gruppen('h'), vorher=lambda: _vor(True))
# Folge 17, Teil F, 05 wolke: Zahnarzt kniet mit Blumen vor dem Stuhl
if ANSICHT == 'a':
    _F('e17_kniet', *zug((-1.35, .35, 1.25), (.05, 2.9, 1.0), (-.95, .75, 1.15), (.08, 2.9, 1.02), 27, 2), puppen=[_du], ohne=gruppen('v'))
