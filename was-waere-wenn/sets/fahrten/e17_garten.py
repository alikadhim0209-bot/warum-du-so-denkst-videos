"""Fahrten e17_garten. Namen: <ansicht>_<name>. Basis (F und G) hier, eigene Bloecke der Teile in e17_garten_f.py und e17_garten_g.py (gleiche Helfer).
_F(name, stuetze, stuetze, ..., puppen=[P(DU, x, y, z)], vorher=f)    Probe: E17_PROBE=<ordner> [E17_EINS=1]"""
from functools import partial
import e11_bhilfe
from e11_bhilfe import zug, kreis
WIELAND, MAMA, SOMMER, POMMES = (1.78, '#f2c02e'), (1.7, '#c8508a'), (1.7, '#ff8a3c'), (.55, '#d9b27a')
if os.environ.get('E17_PROBE'):
    os.environ['E11_PROBE'] = os.environ['E17_PROBE']
if os.environ.get('E17_EINS'):
    os.environ['E11_EINS'] = '1'
_F = partial(e11_bhilfe.F, 'e17_garten', ANSICHT, **({} if '--final' in sys.argv else {'flicken': 0}))      # Entwurf ohne Flicken, sonst dreimal so lang
_du_bank, _wi_bank = P(DU, 12.42, -4.0, 0, 'sitz'), P(WIELAND, 11.55, -4.0, 0, 'sitz')
# Basis: gilt in jeder Ansicht
_F('haus', *zug((3.6, -8.3, 1.75), (-.9, 0, 2.0), (2.9, -7.6, 1.7), (-.8, 0, 2.05), 24, 2), puppen=[P(DU, .35, -1.6), P(MAMA, -1.5, -3.6)])
_F('leine', *zug((1.9, -7.2, 1.35), (-1.6, -3.4, 1.35), (1.2, -6.8, 1.35), (-1.7, -3.4, 1.35), 28, 2), puppen=[P(MAMA, -1.5, -4.4)])
_F('stufe', *zug((1.7, -3.4, 1.0), (.0, -.6, .65), (1.4, -3.0, .95), (.0, -.6, .65), 29, 2), puppen=[P(DU, -.1, -.6, .1, 'sitz')])
_F('zaun', *zug((2.2, -5.9, 1.55), (8.5, -4.3, 1.35), (2.9, -5.6, 1.5), (9.0, -4.4, 1.6), 25, 2), puppen=[P(DU, 4.7, -4.7), P(WIELAND, 7.3, -4.4)])
_F('baum', *zug((8.2, -1.0, 1.5), (12.3, -5.2, 2.0), (8.9, -1.4, 1.45), (12.3, -5.2, 2.1), 24, 2), puppen=[_du_bank, _wi_bank])
_F('bank', *zug((12.0, -.35, 1.25), (12.0, -4.6, 1.15), (12.0, -1.0, 1.2), (12.0, -4.6, 1.15), 27, 2), puppen=[_du_bank, _wi_bank])
_F('tonnen', *zug((13.2, -7.2, 1.45), (16.9, -5.4, .9), (13.6, -4.2, 1.4), (16.9, -5.9, .9), 27, 3), puppen=[P(WIELAND, 15.7, -5.0)])
_F('wiese', *zug((6.0, -7.4, 1.9), (3.0, -40, 1.0), (6.0, -7.9, 2.2), (2.5, -40, 1.2), 26, 2), puppen=[P(DU, 2.0, -11)])
_F('fest', *zug((-3.0, -76, 2.4), (-2.0, -44, 3.4), (-1.0, -66, 2.0), (-1.0, -44, 3.6), 27, 3), puppen=[P(DU, x, y) for x, y in ((-10, -46), (-13, -48), (-16, -45))])
_F('buehne', *zug((-9.5, -46.5, 1.9), (-13.9, -37, 2.9), (-10.5, -44.8, 1.9), (-13.9, -37, 2.8), 26, 2), puppen=[P(DU, -13.8, -37.2, 1.0), P(SOMMER, -15.3, -37.1, 1.0)])
_F('fenster', *zug((-2.3, -1.0, 5.45), (11.0, -4.2, .5), (-1.8, -1.2, 5.3), (11.6, -3.8, .6), 38, 2), puppen=[P(MAMA, 11.0, -3.0)])
_F('nacht', *zug((1.2, -7.6, 1.5), (-2.3, 0, 4.7), (.4, -6.4, 1.6), (-2.3, 0, 4.8), 30, 2), puppen=[P(DU, -2.3, .75, 3.65)])
for _t in ('f', 'g', 'g08', 'g09', 'g10', 'g11', 'g12'):                                   # eigene Bloecke der Teile
    _p = os.path.join(ROOT, 'sets', 'fahrten', 'e17_garten_%s.py' % _t)
    if os.path.exists(_p):
        exec(compile(open(_p, encoding='utf-8').read(), _p, 'exec'))
        hundert({'t': 'ganz', 'f': 'null', 'b': 'rest', 'r': 'rest'}.get(ANSICHT, 'weg'))      # vorher= eines Teils (f_schuld) hat die Stroh-100 sonst fuer alle folgenden Fahrten ausgeschaltet
