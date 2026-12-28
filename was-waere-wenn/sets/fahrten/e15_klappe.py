"""Fahrten Klappenhaus innen (Folge 15, Teil E). Mit E11_PROBE=<ordner> kleine Bilder mit Testpuppen."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e15_klappe', ANSICHT)
_v, _h, _l, _r, _d = gruppen('v', 'vk', 'vorn'), gruppen('h', 'hk', 'ofen', 'hinten'), gruppen('l', 'telefon'), gruppen('r'), gruppen('decke')
_du, _opa = P(DU, -.35, 3.0), P((1.72, '#7a8f5a'), .42, 3.02)
_opat = P((1.72, '#7a8f5a'), -.6, .3)
_alle = [_du, _opa, P(MAMA, -.95, 2.75), P(BECKER, .98, 2.75), P(BRANDT, -1.3, 2.3), P(NILS, 1.3, 2.25), P(BOTE, 0, 2.35)]
# tot: Totale, ganz langsam heran, beide Fenster, Rad mittig, Platz fuer sieben
_F('tot', *zug((-.25, -1.9, 1.62), (0, 3.2, 1.02), (-.1, -1.25, 1.55), (0, 3.2, 1.05), 23, 2), puppen=_alle if ANSICHT == 'd' else [P(DU, .95, 1.9, .45, 'sitz')], ohne=_v)
_F('stuhl', *zug((.0, -.55, 1.34), (1.25, 2.1, 1.0), (.25, -.15, 1.28), (1.32, 2.1, 1.03), 27, 3), puppen=[P(DU, .95, 1.9, .45, 'sitz')], ohne=_v)
_F('telefon', *zug((-.15, -.75, 1.46), (-.3, 3.2, 1.05), (-.22, -.45, 1.42), (-.28, 3.2, 1.08), 26, 3), puppen=[P(DU, -1.38, 2.75), P((1.72, '#7a8f5a'), 1.45, 2.7)], ohne=_v if ANSICHT == 'm' else gruppen('v', 'vk', 'vorn', 'stuhl'))
_F('flussfenster', *zug((-.55, 1.45, 1.42), (2, 2.05, .98), (-.15, 1.65, 1.36), (2, 2.05, 1.0), 26, 2), puppen=[] if ANSICHT == 'd' else [P(DU, .95, 1.9, .45, 'sitz')], ohne=gruppen('stuhl') if ANSICHT == 'd' else ())
if ANSICHT == 'd':
    # rad: halbnah schraeg, DU haengt daran
    _F('rad', *zug((1.5, 1.25, 1.42), (-.12, 3.3, 1.02), (1.05, 1.0, 1.38), (-.1, 3.3, 1.05), 27, 3), puppen=[_du], ohne=gruppen('stuhl'))
    _F('radnah', *zug((.95, 2.0, 1.36), (-.1, 3.6, 1.14), (.72, 1.85, 1.33), (-.12, 3.6, 1.16), 30, 2), puppen=[_du], ohne=gruppen('stuhl'))
    _F('kreis', *kreis(0, 3.0, 2.35, 222, 318, 1.42, 1.18, 28, 9), puppen=_alle[:4], ohne=gruppen('stuhl'))
    # ruecken: hinter dem Rad hervor zur Tuer, Vorderwand voll zu sehen
    _F('ruecken', *zug((.78, 3.78, 1.52), (-.55, .2, 1.15), (.55, 3.45, 1.48), (-.6, .2, 1.2), 25, 3), puppen=[_du, _opat])
    # gesichter: durch das Rad auf alle, Rueckwand weg
    _F('gesichter', *zug((-.5, 5.3, 1.45), (0, 2.6, 1.15), (.45, 5.15, 1.42), (0, 2.6, 1.18), 28, 3), puppen=_alle, ohne=_h)
    _F('stiefel', *zug((.35, 2.35, 1.3), (-.6, .3, 1.15), (-.15, 1.5, .42), (-.62, .3, .22), 29, 4), puppen=[_opat])
    _F('tuer', *zug((-.35, 2.75, 1.38), (-.6, .1, 1.18), (-.5, 2.05, 1.34), (-.6, .1, 1.2), 28, 3), puppen=[_opat])
    _F('stadtfenster', *zug((.55, 1.95, 1.5), (-2, 1.92, 1.22), (-.35, 1.92, 1.5), (-2.4, 1.94, 1.16), 27, 4), puppen=[P((1.72, '#7a8f5a'), -1.35, 2.62), P(DU, -1.3, 1.22)])
    _F('stadtnah', *zug((-1.2, 1.92, 1.52), (-6, 1.96, .55), (-1.72, 1.92, 1.5), (-6, 1.98, .5), 28, 3))
    _F('leck', *zug((.55, .55, .95), (2, 1.75, .62), (.75, 1.55, .9), (2, 2.05, .62), 27, 3), puppen=[P(DU, 1.42, .95)], ohne=gruppen('stuhl'))
    _F('leckalle', *zug((-.2, .55, 1.25), (2, 2.1, .72), (.05, .85, 1.2), (2, 2.1, .72), 25, 2), puppen=[P(DU, 1.42, .95)], ohne=gruppen('stuhl'))
    _F('boden', *zug((-.2, -.55, .98), (0, 2.6, .62), (.15, .0, .92), (0, 2.7, .66), 24, 3), puppen=[P(w, x, y, .12, 'sitz') for w, x, y in ((DU, -.35, 2.7), (NILS, .35, 2.75), (MAMA, -1.05, 2.5), (BECKER, 1.0, 2.6), (BRANDT, -1.5, 1.95), (BOTE, 1.45, 1.95))], ohne=gruppen('v', 'vk', 'vorn', 'stuhl'))
    # loch: vom Kasten bis ganz hinten an den Bolzen
    _y = (2.35, 3.0, 3.4, 3.62, 3.74, 3.84, 3.98, 4.15, 4.35, 4.55, 4.72)
    _F('loch', *[((BOLZ[0] + (3.8 - q) * .16 * (q < 3.8), q, BOLZ[2] + max(0, 3.8 - q) * .28), (BOLZ[0], 5.0 if q > 3.7 else 3.9 + (q - 2.35) * .4, BOLZ[2]), 30) for q in _y])
# Teil E, Nachtrag: ganze Koerper am Rad von der Seite
if ANSICHT == 'd':
    _F('seite', *zug((1.86, 2.05, 1.18), (-.12, 3.2, .92), (1.72, 2.3, 1.16), (-.1, 3.22, .94), 20, 2), puppen=[_du], ohne=gruppen('stuhl'))
    _F('seitel', *zug((-1.86, 1.75, 1.32), (.2, 3.25, 1.02), (-1.6, 1.95, 1.3), (.2, 3.25, 1.05), 23, 2), puppen=[_du, _opa], ohne=gruppen('stuhl'))
# 09 Z12: Untersicht auf den Fahrer in der Tuer
if ANSICHT == 'd':
    _F('held', *zug((-.28, 1.9, .98), (-.6, .2, 1.3), (-.46, 1.5, 1.0), (-.6, .2, 1.36), 27, 2), puppen=[P((1.8, '#e8eef4'), -.6, .35)])
if ANSICHT == 'd':
    _F('pegel', *zug((.55, 1.75, 1.32), (2.03, 2.32, 1.1), (.82, 1.9, 1.28), (2.03, 2.32, 1.1), 27, 2), ohne=gruppen('stuhl'))
    _F('haengt', *zug((1.9, 1.75, 1.12), (-.1, 3.2, 1.02), (1.84, 1.9, 1.1), (-.1, 3.2, 1.03), 18, 2), puppen=[_du], ohne=gruppen('stuhl'))
    _F('fieber', *zug((1.35, 1.5, 1.5), (.25, 2.95, 1.42), (1.05, 1.85, 1.47), (.27, 2.95, 1.44), 31, 2), puppen=[_opa], ohne=gruppen('stuhl'))
# Teil E, Kapitel 10 und 11
if ANSICHT == 'd':
    _F('e_sitz', *zug((1.0, .85, .86), (.3, 2.8, .62), (.86, 1.05, .82), (.3, 2.8, .62), 25, 2), puppen=[P(OPA, .35, 2.75, .0, 'sitz')] if 'OPA' in globals() else (), ohne=gruppen('stuhl'))
    _F('e_bohr', *zug((.35, 1.55, 1.25), (-.9, 3.4, .82), (.1, 1.7, 1.2), (-.92, 3.45, .8), 27, 2), ohne=gruppen('stuhl'))
if ANSICHT == 'm':
    _F('e_gegen', *zug((1.97, 1.55, 1.12), (.9, 1.95, 1.02), (1.93, 1.75, 1.1), (.9, 1.93, 1.02), 21, 2), ohne=_r)
    _F('e_uhr', *zug((-1.0, 1.92, 1.5), (-6, 1.96, 1.5), (-1.5, 1.92, 1.5), (-6, 1.98, 1.62), 30, 2))
    _F('e_ohr', *zug((-.35, 1.9, 1.24), (-1.5, 2.85, 1.12), (-.45, 2.0, 1.22), (-1.5, 2.85, 1.12), 30, 2), ohne=gruppen('stuhl'))
