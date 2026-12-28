"""Fahrten e16_haus. Namen <ansicht>_<name>. Teil G: unten eigener Block."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e16_haus', ANSICHT)
PA = (1.8, '#4f6fa8')
_l, _r, _h, _v, _d = gruppen('l'), gruppen('r', 'aufzug'), gruppen('h'), gruppen('v'), gruppen('decke')
if ANSICHT in 'tvf':
    _du = P(DU, .0, -.5)
    _F('tot', *zug((.9, -3.5, 1.5), (-.1, 0, 1.05), (.5, -3.3, 1.45), (-.05, 0, 1.05), 25, 2), puppen=[_du, P(MAMA, -.9, -1.4)])
    _F('treppe', *zug((1.5, -.6, 1.5), (-.2, -5, 1.3), (1.1, -1.0, 1.45), (-.1, -5, 1.4), 25, 2), puppen=[P(DU, 0, -4.02, .36)])
    _F('absatz', *zug((.1, -3.3, 1.6), (-.05, -6.6, 2.0), (.05, -3.7, 1.8), (-.05, -6.6, 2.05), 27, 2), puppen=[P(DU, 0, -6.0, 1.44)])
    _F('voraus', *zug((.0, -4.6, 1.75), (0, -2.4, .75), (.0, -6.45, 2.95), (0, -4.2, 1.75), 26, 4), puppen=[P(DU, 0, -3.74, .18)])
    _F('seite', *zug((1.75, -2.2, 1.3), (0, -4.5, 1.15), (1.85, -2.9, 1.6), (0, -5.1, 1.6), 23, 3), puppen=[P(DU, 0, -4.02, .36)])
    _F('hinab', *zug((.05, -1.3, 1.75), (0, 1.6, -.9), (.03, -.6, 1.65), (0, 1.8, -1.3), 26, 2), puppen=[P(DU, 0, 1.2, -1.1)])
    _F('tuerseite', *zug((1.9, -1.5, 1.35), (-.2, -.2, 1.05), (1.6, -1.2, 1.32), (-.1, -.1, 1.1), 28, 2), puppen=[_du])
    _F('aufzug', *zug((-.2, -3.2, 1.45), (2.3, -4.6, 1.3), (.6, -3.6, 1.42), (2.3, -4.6, 1.35), 27, 2), puppen=[])
elif ANSICHT == 'h1':
    _F('vorhang', *zug((.3, -3.4, 1.5), (.9, 0, 1.35), (.7, -2.7, 1.5), (.95, 0, 1.4), 27, 2), puppen=[P(PA, .55, -.55)])
    _F('rauf', *zug((1.6, -.8, 1.5), (-1.1, -4.2, .5), (1.2, -1.1, 1.45), (-1.1, -4.2, .7), 26, 2), puppen=[P(PA, -1.2, -3.2)])
elif ANSICHT == 'h2':
    _F('licht', *zug((-.3, -3.4, 1.5), (.35, 0, 1.2), (.1, -2.8, 1.45), (.4, 0, 1.25), 26, 2), puppen=[P(PA, 1.1, -.6)])
    _F('zwillinge', *zug((.55, -3.0, 1.45), (0, 0, 1.15), (.3, -2.4, 1.4), (0, 0, 1.2), 28, 2), puppen=[P(PA, -.28, .45), P(PA, .3, .55)])
elif ANSICHT == 'h3':
    _F('leiter', *zug((1.5, -3.2, 1.4), (.1, -1.0, 1.5), (1.1, -2.9, 1.5), (.1, -1.0, 1.75), 25, 2), puppen=[P(PA, 0, -1.4, .84)])
    _F('luke', *zug((.1, -2.4, .7), (0, -.75, 2.6), (.1, -2.2, .8), (0, -.75, 2.75), 25, 2), puppen=[P(PA, 0, -1.05, 1.68)])
elif ANSICHT == 'd':
    _F('blick', *zug((1.9, -2.7, 1.25), (-.1, .2, .9), (1.2, -2.6, 1.15), (0, .2, 1.0), 27, 2), puppen=[P(PA, 0, 0, -.75)])
    _F('weit', *zug((.35, -2.3, .95), (0, .3, .85), (1.5, -6.5, 3.0), (0, 1, 1.1), 26, 4), puppen=[P(PA, 0, 0, -.75)])
elif ANSICHT in ('s', 'sf'):
    _pp = [P(DU, 0, ky(q) + KT / 2, -KH * q) for q in (1, 5)] + [P(DU, 0, -1.0), P(DU, 0, -4.58, .72), P(DU, 0, 6.2, KZ)]
    # haus: DER Ausschnitt fuer 01, 04, 07, 11 (nur ein Hauch Bewegung). treppe: naeher an der Kellertreppe. linie: gleitet von oben links nach rechts unten zur elften Stufe
    _F('haus', ((15.7, 1.3, .75), (0, 1.3, .2), 34), ((15.3, 1.42, .75), (0, 1.42, .18), 34), puppen=_pp)
    _F('treppe', ((8.2, 1.3, .1), (0, 1.3, -.45), 33), ((7.6, 1.5, .0), (0, 1.5, -.55), 33), puppen=_pp)
    _F('linie', *zug((8.4, -3.4, 1.7), (0, -3.4, 1.3), (8.2, 6.0, -.9), (0, 6.0, -1.3), 33, 5), puppen=_pp)
# ==================== Teil F (Kapitel 01, 02) ====================
if ANSICHT == 't':
    # Kamera laeuft rueckwaerts vor DU her und weicht zurueck, je groesser DU wird; oben (Stirnwand y -6.8) faehrt sie dicht an das Gesicht. (Stufe, Abstand, Zielhoehe, Linse)
    def _renn(s, ab, zh, linse):
        y, z = (-3.32, 0) if s <= 0 else (-3.6 - .28 * (s - .5), .18 * s)
        return ((.1, max(y - ab, -6.64), z + zh + .34), (0, y, z + zh), linse)
    _F('f_renn', _renn(0, 1.6, 1.03, 27), _renn(1.2, 1.7, 1.07, 27), _renn(2.4, 1.8, 1.11, 27), _renn(3.6, 1.85, 1.15, 27), _renn(4.8, 1.8, 1.2, 25.5), _renn(6, 1.6, 1.27, 23), _renn(7, 1.3, 1.36, 21), _renn(8, 1.0, 1.44, 19), puppen=[P(DU, 0, -4.02, .36)])
    _F('f_oma', *zug((.05, -2.15, 1.12), (-1.0, -.6, .92), (-.12, -1.95, 1.1), (-1.0, -.6, .94), 33, 2), puppen=[P(MAMA, -1.0, -.62)])
    _F('f_duoma', *zug((1.0, -2.75, 1.25), (-.5, -.5, .92), (.75, -2.5, 1.22), (-.5, -.5, .93), 30, 2), puppen=[P(DU, .0, -.8), P(MAMA, -1.0, -.62)])
for _t in ('f', 'g'):                                   # eigene Bloecke der Teile: e16_haus_f.py, e16_haus_g.py
    _p = os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'fahrten', 'e16_haus_%s.py' % _t)
    if os.path.exists(_p):
        exec(compile(open(_p, encoding='utf-8').read(), _p, 'exec'))
