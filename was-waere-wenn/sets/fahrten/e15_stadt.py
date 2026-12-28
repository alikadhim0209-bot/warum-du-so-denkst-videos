"""Fahrten in der Kleinstadt, Folge 15. Jede Fahrt gibt es in jeder Ansicht: in ihrer Grundansicht heisst sie d_name, in jeder anderen d_name_<ansicht>
(--view flut --fahrt d_flut, --view mo --fahrt d_flut_mo, --view di --fahrt d_stab_di). --fahrt alle rechnet nur die in ALLE genannten.
Testpuppen (x, y, z, hoehe, blick, farbe) stehen nur in der Probe (E11_PROBE)."""
from e11_ahilfe import fahrten
import math as _m
_D, _RO, _BE, _K, _V = '#e8b92f', '#c98a3a', '#d9a05a', '#7fb0e0', '#e0806a'


def _zw(a, b, n):
    return [tuple(tuple(p + (q - p) * i / (n - 1) for p, q in zip(u, v)) if isinstance(u, tuple) else u + (v - u) * i / (n - 1) for u, v in zip(a, b)) for i in range(n)]


_T7, _H9 = TUER[7], HX[9]
_weg = dict(vorher=lambda: sued(False), nachher=lambda: sued(True))
_an = {}
G = {
    # DU rennt aus der Praxistuer (8.6, 3) und bleibt bei (10.9, .9) stehen, Blick zur Kamera; dahinter freie Hauswand mit Strich
    'd_regen': ('mo', _zw(((9.75, -3.0, 1.2), (10.45, 1.4, 1.5), 29), ((10.35, -2.2, 1.25), (10.85, 1.4, 1.5), 29), 2), [(*DUR, 1.45, -95, _D)], _an),
    # DU steht wie in d_regen; Jackentasche rechts (im Bild links), Hoehe .62
    'd_tasche': ('mo', _zw(((10.55, -.75, .86), (10.86, .9, .72), 36), ((10.68, -.35, .8), (10.84, .9, .68), 36), 2), [(*DUR, 1.45, -95, _D)], _an),
    # dieselbe Strasse, gleiche Blickrichtung wie d_regen, Kamera ueber dem Wasser; Bett treibt von links nach rechts (Anker bett_von, bett_bis)
    'd_flut': ('flut', _zw(((8.3, -7.4, 4.3), (12.3, 3., 2.75), 25), ((9.2, -6.3, 4.1), (12.6, 3., 2.8), 25), 2), [], _an),
    # die ganze Strasse entlang, Kamera ueber dem Wasser (07 Z10 und Z11: d_flutlang_do und d_flutlang ueberblenden)
    'd_flutlang': ('flut', _zw(((18.5, -5.6, 4.5), (36., 3.4, 2.5), 25), ((21.0, -5.0, 4.2), (37.5, 3.4, 2.55), 25), 2), [], _an),
    # 7:00, Leute oder nur Lose an den Haustueren (Anker vor3 .. vor15, schlitz3 .. schlitz15)
    'd_flug': ('mo', _zw(((16.5, -8.0, 8.4), (28., 3.6, .7), 25), ((26.5, -7.6, 7.2), (38.5, 3.8, .9), 25), 6), [(TUER[n], YW - .95, 0, 1.75, -90, c) for n, c in ((3, _RO), (7, _D), (9, _K), (11, _V), (13, _BE), (15, _K))], _weg),
    # Haustuer Nr. 7 von aussen, Schlitz z 1.10; Hand oder Los von rechts
    'd_tuer': ('mo', _zw(((_T7 + .75, YW - 2.0, 1.4), (_T7 - .02, YW, 1.14), 32), ((_T7 + .42, YW - 1.2, 1.28), (_T7, YW, 1.1), 32), 2), [], _an),
    # DU fragt, alle zeigen in den Himmel; der Mann bei (2.55, 1.2) haelt die Hand hoch: im Bild genau vor dem Strich
    'd_fragen': ('mo', _zw(((.9, -2.9, 1.2), (1.5, 1.6, 1.52), 26), ((1.6, -2.55, 1.2), (2.05, 1.6, 1.54), 26), 2), [(1.5, .75, 0, 1.45, 60, _D), (2.55, 1.2, 0, 1.8, -120, _RO), (.35, 1.5, 0, 1.7, -60, _K), (-.75, 1.1, 0, 1.65, -30, _V)], _an),
    # acht Wartende, der erste an der Friseurtuer (-3.6, 3), das Ende links
    'd_schlange': ('mo', _zw(((-13.2, -1.7, 1.45), (-10.4, 2.1, 1.2), 28), ((-5.4, -1.7, 1.42), (-4.0, 2.4, 1.2), 28), 6), [(-4.55 - .9 * i, 1.85 + .1 * (i % 2), 0, (1.7, 1.8, 1.6, 1.75)[i % 4], 0, (_K, _RO, _V, _BE)[i % 4]) for i in range(8)], _an),
    # Katze auf dem Ast (Anker ast), Feuerwehr unten bei (32.2, 1.9), DU (30.2, 1.0)
    'd_katze': ('di', _zw(((29.2, -3.2, 1.55), (31.2, 3.0, 2.55), 27), ((29.75, -1.9, 2.0), (31.15, 2.9, 3.05), 28), 2), [(32.2, 1.9, 0, 1.75, 150, _RO), (30.0, 1.1, 0, 1.45, 60, _D), (AST[0], AST[1], AST[2], .45, 180, '#c98a4a')], _an),
    # Leiter von (38.55, 3.72, 0) nach (38.55, 4.57, 2.70); Quast daneben
    'd_leiter': ('di', _zw(((36.9, -2.3, 1.5), (38.2, 4.4, 1.9), 29), ((37.4, -1.1, 1.75), (38.45, 4.5, 2.3), 29), 2), [('leiter',), (37.45, 3.2, 0, 1.8, 40, _K), (39.6, 2.6, 0, 1.45, 120, _D)], _an),
    # von der Leiterspitze zurueck und hinauf, bis die ganze Strasse mit allen Strichen im Bild ist
    'd_zurueck': ('di', [((37.4 + 19.5 * _m.sin(u * 1.5708) ** 1.15, -1.1 - 6.2 * u, 1.9 + 2.7 * u ** 1.3), (38.5 - 3.5 * u ** .8, 4.55 - .9 * u, 2.55 + .1 * u), 29 - 5 * u) for u in [i / 9 for i in range(10)]], [('leiter',), (37.45, 3.2, 0, 1.8, 40, _K), (39.6, 2.6, 0, 1.45, 120, _D)], _an),
    # Messstab, je Ansicht anderer Pegel; gleiche Kamera zum Ueberblenden
    'd_stab': ('mo', _zw(((77.3, -12.0, 3.9), (74.5, -4.6, 1.45), 30), ((76.2, -10.4, 3.55), (74.2, -4.6, 1.4), 30), 2), [], dict(exposure=EX + .3)),
    # von der 3 hinauf zur roten 4
    'd_stabhoch': ('mi', _zw(((75.15, -7.7, 2.35), (74.08, -4.6, 1.75), 32), ((74.95, -7.4, 2.75), (74.05, -4.6, 2.85), 32), 3), [], dict(exposure=EX + .3)),
    # nah auf die rote 4, fuer 3.90 m (do) und 4 m (rot)
    'd_stabrot': ('do', _zw(((75.5, -8.9, 3.75), (74.05, -4.6, 2.82), 36), ((75.05, -7.6, 3.5), (74.0, -4.6, 2.86), 36), 2), [], dict(exposure=EX + .3)),
    # Gespraech auf dem Gehweg vor Haus 11
    'd_kreis': ('mi', [((43.6 + 2.8 * _m.cos(_m.radians(g)), 1.5 + 2.8 * _m.sin(_m.radians(g)), 1.36), (43.6, 1.5, 1.14), 28) for g in (-140, -123, -106, -90, -74, -57, -40)], [(43.1, 1.5, 0, 1.45, 0, _D), (44.1, 1.5, 0, 1.8, 180, _K)], _an),
}
ALLE = {'mo': ['d_regen', 'd_tasche', 'd_flut', 'd_flug', 'd_tuer', 'd_fragen', 'd_schlange', 'd_stab'], 'di': ['d_katze', 'd_leiter', 'd_zurueck', 'd_stab'], 'mi': ['d_kreis', 'd_stab', 'd_stabhoch'], 'do': ['d_flut', 'd_flutlang', 'd_stab', 'd_stabrot'], 'rot': ['d_stab', 'd_stabrot'], 'flut': ['d_flut', 'd_flutlang'], 'gut': ['d_stab', 'd_flut'], 'so': []}
_w = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
_probe = os.environ.get('E11_PROBE')
_F = {}
for _k, (_v, _S, _P, _R) in G.items():
    _n = _k if ANSICHT == _v else _k + '_' + ANSICHT
    if _n in _w or 'alle' in _w and _k in ALLE[ANSICHT]:
        _R = dict(_R)
        if any(p[0] == 'leiter' for p in _P):                              # Probeleiter
            _P = [p for p in _P if p[0] != 'leiter']
            if _probe and not os.environ.get('E11_LEER') and not os.environ.get('E15_LEITER'):
                leiter()
        _F[_n] = (_S, _P, _R)
_h = lambda n: [_F[n][2].pop(k, None) for k in ('vorher', 'nachher')]
for _n in list(_F):
    _a, _b = _h(_n)
    bpy.context.scene.view_settings.exposure = EX
    if _a: _a()
    fahrten('e15_stadt', {_n: _F[_n]})
    if _b: _b()
