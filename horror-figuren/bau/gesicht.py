"""Baukasten fuer einzigartige Figuren: Kopfform, Kiefer, Kinn, Augen, Nase, Mund, Ohren, Wangen, Stirn, Koerperbau.
Aufruf: form(kopf='dreieck', kiefer='kantig', augen='schmal', ...) ergibt das form-Woerterbuch fuer Figur(). Werte duerfen Listen sein ('hakennase' + 'schmal')."""
__all__ = ["form", "TEILE"]
KOPF = {
 'oval': {'head/head-oval': 1.0}, 'rund': {'head/head-round': 1.2, 'head/head-fat-incr': .5, 'head/head-scale-vert-decr': .4}, 'eckig': {'head/head-square': 1.2, 'head/head-scale-horiz-incr': .25},
 'lang': {'head/head-rectangular': 1.0, 'head/head-scale-vert-incr': 1.1, 'head/head-scale-horiz-decr': .45}, 'dreieck': {'head/head-invertedtriangular': 1.2, 'forehead/forehead-temple-incr': .5}, 'birne': {'head/head-triangular': 1.1, 'head/head-fat-incr': .5},
 'raute': {'head/head-diamond': 1.2}, 'schmal': {'head/head-scale-horiz-decr': 1.0, 'head/head-fat-decr': .5}, 'breit': {'head/head-scale-horiz-incr': .9, 'head/head-square': .4}, 'flach': {'head/head-scale-vert-decr': 1.1, 'head/head-scale-horiz-incr': .4},
 'eierkopf': {'forehead/forehead-scale-vert-incr': 1.2, 'head/head-oval': .8, 'head/head-invertedtriangular': .4}, 'hager': {'head/head-fat-decr': 1.2, 'head/head-rectangular': .6}}
KIEFER = {
 'weich': {'chin/chin-bones-decr': .8, 'chin/chin-prominent-decr': .4}, 'kantig': {'chin/chin-bones-incr': 1.3, 'chin/chin-width-incr': .7, 'chin/chin-jaw-drop-incr': .4}, 'spitz': {'chin/chin-triangle': 1.0, 'chin/chin-width-decr': .9, 'chin/chin-bones-decr': .6},
 'breit': {'chin/chin-width-incr': 1.4, 'chin/chin-bones-incr': .5}, 'fliehend': {'chin/chin-prominent-decr': 1.2, 'chin/chin-prognathism-decr': .8, 'chin/chin-height-decr': .6}, 'vor': {'chin/chin-prominent-incr': 1.1, 'chin/chin-prognathism-incr': .6},
 'lang': {'chin/chin-height-incr': 1.2}, 'kurz': {'chin/chin-height-decr': 1.0}, 'grube': {'chin/chin-cleft-incr': 1.4, 'chin/chin-width-incr': .5}, 'doppel': {'neck/neck-double-incr': 1.2, 'chin/chin-prominent-decr': .5, 'chin/chin-bones-decr': .5}, 'normal': {}}
L = 'lr:eyes/eye-'
AUGEN = {
 'gross': {L+'scale-incr': 1.7, L+'height2-incr': .7}, 'riesig': {L+'scale-incr': 2.2, L+'height2-incr': 1.0}, 'mittel': {L+'scale-incr': .9, L+'height2-incr': .3}, 'klein': {L+'scale-incr': .1, L+'height2-incr': .3}, 'winzig': {L+'scale-decr': .5},
 'schmal': {L+'scale-incr': 1.1, L+'height1-decr': .5, L+'height2-decr': .7, L+'height3-decr': .5}, 'mandel': {L+'scale-incr': 1.2, L+'corner2-up': 1.2, L+'corner1-down': .5, L+'height2-decr': .1}, 'haengend': {L+'scale-incr': 1.2, L+'corner2-down': 1.4, L+'height3-incr': .2},
 'schlupf': {L+'scale-incr': .9, L+'eyefold-down': 1.0, L+'eyefold-convex': .8, L+'height2-decr': .2}, 'epikanthus': {L+'scale-incr': 1.1, L+'epicanthus-in': 1.0, L+'corner2-up': .6, L+'eyefold-convex': .6}, 'tief': {L+'scale-incr': .8, L+'push1-in': .8, L+'push2-in': .7}, 'vorstehend': {L+'scale-incr': 1.6, L+'push1-out': .8, L+'push2-out': .6, L+'height2-incr': .7},
 'eng': {L+'trans-in': 1.0}, 'weit': {L+'trans-out': 1.0}, 'hochsitzend': {L+'trans-up': .8}, 'tiefsitzend': {L+'trans-down': .8}, 'saecke': {L+'bag-incr': 1.4, L+'bag-out': .6}}
N = 'nose/nose-'
NASE = {
 'normal': {}, 'stups': {N+'point-up': .25, N+'scale-vert-decr': .55, N+'curve-concave': .25, N+'volume-incr': .35, N+'point-width-incr': .8}, 'haken': {N+'hump-incr': 1.6, N+'point-down': 1.1, N+'scale-vert-incr': .6, N+'scale-depth-incr': .6}, 'knolle': {N+'volume-incr': 1.2, N+'point-width-incr': 1.4, N+'width3-incr': .8},
 'lang': {N+'scale-vert-incr': 1.4, N+'scale-depth-incr': .5}, 'kurz': {N+'scale-vert-decr': 1.2}, 'breit': {N+'width1-incr': .8, N+'width2-incr': 1.0, N+'width3-incr': 1.2, N+'flaring-incr': .8, N+'nostrils-width-incr': .8}, 'schmal': {N+'scale-horiz-decr': 1.0, N+'width1-decr': .7, N+'width3-decr': .7},
 'gerade': {N+'greek-incr': 1.2, N+'hump-decr': .5}, 'gross': {N+'scale-horiz-incr': .9, N+'scale-vert-incr': .8, N+'scale-depth-incr': 1.0}, 'winzig': {N+'scale-horiz-decr': .9, N+'scale-vert-decr': 1.0, N+'scale-depth-decr': 1.0, N+'point-up': .5}, 'flach': {N+'scale-depth-decr': 1.2, N+'width1-incr': .9, N+'width2-incr': .6}, 'schief': {'asym/asym-nose-1-l': 1.2, 'asym/asym-nose-3-l': .9, N+'hump-incr': .7}, 'spitz': {N+'point-width-decr': 1.1, N+'volume-decr': .9, N+'scale-depth-incr': .6}}
M = 'mouth/mouth-'
MUND = {
 'normal': {}, 'breit': {M+'scale-horiz-incr': 1.4}, 'klein': {M+'scale-horiz-decr': 1.1}, 'voll': {M+'lowerlip-volume-incr': 1.1, M+'upperlip-volume-incr': 1.1, M+'lowerlip-height-incr': .6, M+'upperlip-height-incr': .6}, 'duenn': {M+'lowerlip-height-decr': 1.0, M+'upperlip-height-decr': 1.1, M+'lowerlip-volume-decr': .7, M+'upperlip-volume-decr': .8},
 'herz': {M+'cupidsbow-incr': 1.4, M+'scale-horiz-decr': .6, M+'lowerlip-volume-incr': .8}, 'schmoll': {M+'lowerlip-volume-incr': 1.4, M+'lowerlip-ext-down': .5, M+'scale-horiz-decr': .4}, 'runter': {M+'angles-down': 1.2}, 'hoch': {M+'angles-up': 1.0}, 'tief': {M+'trans-down': .7}, 'hochsitzend': {M+'trans-up': .7}, 'ueberbiss': {M+'upperlip-middle-down': .8, M+'trans-forward': .5, 'chin/chin-prognathism-decr': .6}, 'schief': {'asym/asym-mouth-1-l': 1.3, 'asym/asym-mouth-2-l': .8}}
E = 'lr:ears/ear-'
OHR = {'normal': {}, 'gross': {E+'scale-incr': 1.4}, 'klein': {E+'scale-decr': 1.2}, 'abstehend': {E+'wing-incr': 1.5, E+'scale-incr': .4}, 'anliegend': {E+'wing-decr': 1.0}, 'lang': {E+'scale-vert-incr': 1.4, E+'lobe-incr': 1.3}, 'kurz': {E+'scale-vert-decr': 1.2, E+'lobe-decr': 1.0}, 'spitz': {E+'shape-pointed': 1.4}, 'rund': {E+'shape-round': 1.2, E+'wing-incr': .7}}
C = 'lr:cheek/cheek-'
WANGE = {'normal': {}, 'pausbacken': {C+'volume-incr': 1.3, C+'inner-incr': .6}, 'hohl': {C+'volume-decr': 1.4, C+'inner-decr': .8, C+'bones-incr': .6}, 'hoch': {C+'bones-incr': 1.3, C+'trans-up': .5}, 'flach': {C+'bones-decr': 1.0}, 'haengend': {C+'volume-incr': .9, C+'trans-down': 1.0}}
F = 'forehead/forehead-'
STIRN = {'normal': {}, 'hoch': {F+'scale-vert-incr': 1.2}, 'niedrig': {F+'scale-vert-decr': 1.1}, 'wulst': {F+'nubian-decr': .8, 'eyebrows/eyebrows-trans-forward': 1.2, F+'trans-backward': .5}, 'gewoelbt': {F+'nubian-incr': 1.2, F+'trans-forward': .4}, 'schlaefen': {F+'temple-decr': 1.2}}
T = 'torso/torso-'
KOERPER = {'normal': {}, 'v': {T+'vshape-incr': 1.2, T+'scale-horiz-incr': .4, 'torso/measure-shoulder-dist-incr': .8}, 'birne': {'hip/hip-scale-horiz-incr': 1.0, 'torso/measure-shoulder-dist-decr': .8, 'buttocks/buttocks-volume-incr': .7}, 'bauch': {'stomach/stomach-pregnant-incr': .8, 'stomach/stomach-tone-decr': 1.0, T+'scale-depth-incr': .4}, 'schmal': {T+'scale-horiz-decr': .8, 'torso/measure-shoulder-dist-decr': .8, 'hip/hip-scale-horiz-decr': .5}, 'fass': {T+'scale-depth-incr': 1.0, T+'scale-horiz-incr': .9, 'stomach/stomach-tone-decr': .6}, 'langbeinig': {'legs/upperlegs-height-incr': .7, 'legs/lowerlegs-height-incr': .7, T+'scale-vert-decr': .4}, 'kurzbeinig': {'legs/upperlegs-height-decr': .6, 'legs/lowerlegs-height-decr': .6, T+'scale-vert-incr': .5}, 'kurzhals': {'neck/neck-scale-vert-decr': 1.0, 'neck/neck-scale-horiz-incr': .8, 'neck/neck-scale-depth-incr': .5}, 'schwanenhals': {'neck/neck-scale-vert-incr': 1.2, 'neck/neck-scale-horiz-decr': .5}, 'stiernacken': {'neck/neck-scale-horiz-incr': 1.4, 'neck/neck-back-scale-depth-incr': 1.0}, 'rundruecken': {'neck/neck-trans-forward': 1.0, 'torso/torso-trans-backward': .5}}
TEILE = dict(kopf=KOPF, kiefer=KIEFER, augen=AUGEN, nase=NASE, mund=MUND, ohr=OHR, wange=WANGE, stirn=STIRN, koerper=KOERPER)

def form(**w):
    """form(kopf='rund', augen=['klein', 'eng'], nase=('haken', .7), extra={...}): Staerke als (name, faktor)."""
    out = dict(w.pop('extra', {}))
    for art, v in w.items():
        for q in (v if isinstance(v, list) else [v]):
            n, f = q if isinstance(q, tuple) else (q, 1.)
            for k, x in TEILE[art][n].items(): out[k] = out.get(k, 0) + x*f
    return out

# Kraeftiger als im echten Leben, damit man die Unterschiede auch auf dem Handy sieht (Musterbogen: bau/labor.py)
for _d, _f in ((NASE, 1.75), (OHR, 1.3)):
    for _w in _d.values():
        for _k in _w: _w[_k] *= _f
NASE['haken'] = {N+'hump-incr': 2.6, N+'point-down': 1.1, N+'scale-vert-incr': .3, N+'scale-depth-incr': .9}
AUGEN.update({
 'gross': {L+'scale-incr': 2.1, L+'height2-incr': .8}, 'riesig': {L+'scale-incr': 3.3, L+'height2-incr': 1.4}, 'klein': {L+'scale-decr': .8}, 'winzig': {L+'scale-decr': 1.9},
 'schmal': {L+'scale-incr': .9, L+'height1-decr': 1.0, L+'height2-decr': 1.4, L+'height3-decr': 1.0}, 'mandel': {L+'scale-incr': 1.5, L+'corner2-up': 2.4, L+'corner1-down': 1.0}, 'haengend': {L+'scale-incr': 1.4, L+'corner2-down': 2.6, L+'corner1-up': .6},
 'schlupf': {L+'scale-incr': .9, L+'eyefold-down': 2.0, L+'eyefold-convex': 1.5, L+'height2-decr': .8}, 'epikanthus': {L+'scale-incr': 1.2, L+'epicanthus-in': 2.0, L+'corner2-up': 1.2, L+'eyefold-convex': 1.0, L+'height2-decr': .5},
 'tief': {L+'scale-incr': .6, L+'push1-in': 1.6, L+'push2-in': 1.4}, 'vorstehend': {L+'scale-incr': 2.4, L+'push1-out': 1.6, L+'push2-out': 1.2, L+'height2-incr': 1.0},
 'eng': {L+'trans-in': 2.0}, 'weit': {L+'trans-out': 2.0}, 'hochsitzend': {L+'trans-up': 1.6}, 'tiefsitzend': {L+'trans-down': 1.6}, 'ungleich': {'eyes/l-eye-scale-incr': 2.2, 'eyes/r-eye-scale-decr': 1.0, 'eyes/l-eye-trans-down': 1.0}})
