"""Fahrten: der Bus vor eurem Haus (Folge 14, Teil C, Kap. 09 Ende und 10). o = Bus steht, os = ohne Bus (Kamera faehrt mit dem Bus vor)."""
from functools import partial
import e11_bhilfe
from e11_bhilfe import P, DU, zug, gruppen
_AUSSEN = ('schicht', 'abdruck', 'matte', 'spalt', 'flanke', 'innen')


def _F(n, *S, puppen=(), **k):      # alles im Bus wandert mit dem Bus-Nullpunkt (geplant fuer (4.9, 3.0, .08))
    d = lambda p: p if n in _AUSSEN else (p[0], p[1] + B[1] - 3.0, p[2] + B[2] - .08)
    e11_bhilfe.F('e14_halt', ANSICHT, n, *[(d(a), d(b), c) for a, b, c in S], puppen=[(*d(q[:3]), *q[3:]) for q in puppen], **k)
PAPA, BECK = (1.85, '#8fc4e8'), (1.6, '#e2557a')
_g = bb.gruppen
if ANSICHT == 'os':
    for n, k in (('flanke', 'pa'), ('innen', 'pi')):      # genau die Kamera der freigestellten Busbilder, 14 m Anfahrt
        (x, y, z), (a, b, c), l = VOR[k]
        _F(n, *[((x + d, y, z), (a + d, b, c), l) for d in (14, 10.5, 7.5, 4.8, 2.4, 1.0, 0)], flicken=12)
else:
    _li, _heck, _fr, _ka, _re, _st, _fa, _rd, _ks, _da = [_g(q) for q in ('links', 'heck', 'front', 'kabine', 'rechts', 'stangen', 'frontaussen', 'raeder', 'kasse', 'dach')]
    _du, _pa, _be = P(DU, .65, 3.58, .44), P(PAPA, .57, 2.38, .44, 'sitz'), P(BECK, 2.0, 3.55, .44, 'sitz')
    # du: DU nah, dahinter Tuer, Fenster und das Brot
    _F('du', *zug((-.25, 1.75, 1.72), (.85, 3.62, 1.50), (-.08, 2.05, 1.68), (.83, 3.62, 1.52), 30, 3), puppen=[_du], ohne=_li + _ka + _fr + _fa + _rd + _ks)
    # dug: DU gegen das Businnere (kein Fenster zum Garten im Bild)
    _F('dug', *zug((-1.0, 3.12, 1.62), (.75, 3.52, 1.50), (-.72, 3.16, 1.60), (.75, 3.52, 1.51), 33, 3), puppen=[_du], ohne=_fr + _fa + _ka + _ks + _re)
    # papa: Papa nah, von DUs Seite, er schaut her
    _F('papa', *zug((.95, 4.75, 1.72), (.5, 2.38, 1.66), (.88, 4.4, 1.70), (.5, 2.38, 1.68), 32, 3), puppen=[_pa], ohne=_re + _ks + _rd)
    # papav: Papa schraeg von vorn, er schaut auf die Strasse
    _F('papav', *zug((-.62, 4.15, 1.76), (.5, 2.38, 1.68), (-.42, 3.95, 1.74), (.5, 2.38, 1.70), 32, 3), puppen=[_pa], ohne=_re + _fr + _fa + _rd + _ks)
    # ueber: ueber Papas Schulter auf DU
    _F('ueber', *zug((1.25, .55, 2.05), (.62, 3.5, 1.52), (1.12, .8, 2.0), (.64, 3.5, 1.53), 31, 3), puppen=[_du, _pa], ohne=_li + _ka + _rd + _st + _da)
    # schicht: draussen am Spalt entlang: Haus, Brot, Zaun, Bus
    _F('schicht', *zug((-2.35, 4.75, 2.05), (2.6, 5.0, 1.75), (-1.5, 4.68, 1.98), (2.6, 4.95, 1.8), 25, 4))
    # hocke: Papa hockt vor DU, Profil, dahinter Tuer und Garten
    _F('hocke', *zug((.95, .1, 1.62), (.95, 3.5, 1.32), (.95, .75, 1.56), (.95, 3.5, 1.34), 31, 3), puppen=[P(DU, .5, 3.55, .44), P((1.45, '#8fc4e8'), 1.4, 3.4, .44)], ohne=_li + _ka + _ks + _rd + _da + _st)
    # hdu, hpapa: Schuss und Gegenschuss auf Augenhoehe
    _F('hdu', *zug((2.05, 2.55, 1.56), (.5, 3.6, 1.40), (1.85, 2.72, 1.54), (.5, 3.6, 1.42), 33, 3), puppen=[P(DU, .5, 3.55, .44)], ohne=_li + _st + _ka)
    _F('hpapa', *zug((-.1, 2.5, 1.56), (1.4, 3.45, 1.40), (.08, 2.65, 1.54), (1.4, 3.45, 1.42), 33, 3), puppen=[P((1.45, '#8fc4e8'), 1.4, 3.4, .44)], ohne=_li + _st + _ks + _ka + _fr + _fa)
    # becker: aus der Tuer nach hinten in den Gang
    _F('becker', *zug((-.35, 2.75, 1.85), (2.1, 3.42, 1.45), (-.05, 2.82, 1.80), (2.1, 3.42, 1.47), 30, 3), puppen=[_be, P(DU, .5, 3.6, .44)], ohne=_fr + _ka + _ks + _st)
    # uhr: Uhr vorn, nah
    _F('uhr', *zug((.65, 3.22, 2.40), (-.32, 3.40, 2.54), (.45, 3.30, 2.46), (-.32, 3.42, 2.56), 36, 2), ohne=_st)
    # ende: aus dem Gang auf die beiden, die Uhr darueber
    _F('ende', *zug((3.2, 3.02, 1.72), (-.3, 3.3, 1.95), (2.7, 3.05, 1.72), (-.3, 3.32, 1.98), 27, 3), puppen=[P(DU, .5, 3.55, .44), P((1.45, '#8fc4e8'), 1.2, 3.4, .44)], ohne=_st)
    # raus: DUs Blick durch die Tuer auf das Haus
    _F('raus', *zug((.98, 2.6, 1.72), (.25, 9.5, 1.85), (.66, 3.75, 1.66), (.12, 9.5, 1.72), 27, 4), ohne=_ks + _ka + _st)
    # abdruck: eingedrueckter Rasen, Zettel
    _F('abdruck', *zug((-.35, 5.35, 1.62), (2.1, 6.45, .02), (.25, 5.25, 1.5), (2.3, 6.4, .02), 28, 3))
    # matte: vom Tor zur Fussmatte
    _F('matte', *zug((.25, 5.0, 1.45), (0, 9.1, .75), (.16, 8.1, .72), (0, 9.05, .19), 29, 5, 36))
    # spalt: ganz nah, wo die Kruste fast das Dach beruehrt
    _F('spalt', *zug((-1.35, 5.0, 2.45), (1.9, 4.5, 2.95), (-.75, 4.85, 2.6), (1.9, 4.42, 3.0), 33, 3))
    # hand: Papas Hand am Schluessel
    _F('hand', *zug((.85, 3.35, 1.86), (-.02, 2.38, 1.26), (.78, 3.2, 1.80), (-.02, 2.38, 1.26), 34, 2), puppen=[_pa], ohne=_ks + _st)
