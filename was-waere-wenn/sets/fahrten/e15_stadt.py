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
    'd_regen': ('mo', _zw(((9.6, -3.5, 1.35), (10.35, 1.4, 1.2), 28), ((10.3, -2.5, 1.3), (10.85, 1.4, 1.33), 28), 2), [(*DUR, 1.45, -95, _D)], _an),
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
    'd_katze': ('di', _zw(((29.1, -3.75, 1.6), (31.2, 3.0, 2.22), 27), ((29.55, -2.7, 1.9), (31.15, 2.9, 2.55), 28), 2), [(32.2, 1.9, 0, 1.75, 150, _RO), (30.0, 1.1, 0, 1.45, 60, _D), (AST[0], AST[1], AST[2], .45, 180, '#c98a4a')], _an),
    # Leiter von (38.55, 3.72, 0) nach (38.55, 4.57, 2.70); Quast daneben
    'd_leiter': ('di', _zw(((36.9, -2.5, 1.35), (38.2, 4.4, 1.32), 27), ((37.4, -1.1, 1.75), (38.45, 4.5, 2.3), 29), 2), [('leiter',), (37.45, 3.2, 0, 1.8, 40, _K), (39.6, 2.6, 0, 1.45, 120, _D)], _an),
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
# ---- Folge 15, Kapitel 02 (Teil D) ----
_E02 = {
    # Pilot (43.0, 2.75) und Friseur (44.2, 2.75) vor Haus 11, beide drehen ihr Los um
    'd_nachbarn': (_zw(((43.15, -.75, 1.42), (43.6, 2.8, 1.28), 27), ((43.5, .0, 1.4), (43.62, 2.8, 1.3), 27), 2), [(43.0, 2.75, 0, 1.86, -70, _K), (44.2, 2.75, 0, 1.8, -110, _RO)], {}),
    # nah auf den Mann bei (2.55, 1.2), Hand im Bild vor dem Strich, DU links
    'd_handstrich': (_zw(((1.7, -2.05, 1.38), (2.5, 1.2, 1.7), 26), ((1.85, -1.75, 1.4), (2.6, 1.2, 1.73), 26), 2), [(1.5, .75, 0, 1.45, 60, _D), (2.55, 1.2, 0, 1.8, -120, _RO)], {}),
}
for _n, _q in _E02.items():
    if ANSICHT == 'mo' and _n in _w:
        bpy.context.scene.view_settings.exposure = EX
        fahrten('e15_stadt', {_n: _q})


# ---------- Kapitel 05 feuerwehr, Z14 (shots3d/_05b.js): Fahrten d5_…_<ansicht>. Die Marke des Tages fehlt hier, die Engine malt sie unter dem Pinsel ----------
def _d5_ohne_marke(n):
    L = []; bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o.type not in ('MESH', 'FONT', 'CURVE') or o.hide_render:
            continue
        B = [o.matrix_world @ mathutils_Vector(q) for q in o.bound_box]; lo, hi = [min(b[i] for b in B) for i in range(3)], [max(b[i] for b in B) for i in range(3)]
        if lo[0] > SX - .4 and hi[0] < SX + .4 and SY - .1 < lo[1] and hi[1] < SY + .1 and PEGEL0 + n - .13 < lo[2] and hi[2] < PEGEL0 + n + .7 and not (hi[0] - lo[0] > .05 and hi[2] - lo[2] < .02):
            L.append(o)
    return L


from mathutils import Vector as mathutils_Vector
_D5 = {'mo': 1, 'di': 2, 'mi': 3}.get(ANSICHT)
if _D5 and any(q.startswith('d5_') for q in _w):
    _m5 = _d5_ohne_marke(_D5); print('d5: Marke', _D5, len(_m5), 'Teile aus', flush=True)
    for _o in _m5:
        _o.hide_render = True
    bpy.context.view_layer.update()
    _w5, _e5 = FLUSS_Z, dict(exposure=EX + .3)
    fahrten('e15_stadt', {k + '_' + ANSICHT: v for k, v in {
        # vom Damm schraeg hinunter: Boot kommt von rechts vorn; die rote 4 liegt ueber der Bildkante
        'd5_damm': (_zw(((67.6, -10.6, 4.3), (74.0, -5.6, -.35), 29), ((68.1, -10.1, 4.0), (74.0, -5.5, -.25), 29), 2), [(73.0, -5.4, _w5 + .1, 1.7, 0, _RO)], _e5),
        # Malerin im Boot, halbnah; Oberkante bleibt unter der roten 4
        'd5_mal': (_zw(((75.1, -8.5, _w5 + 1.6), (73.5, -5.0, _w5 + .78), 30), ((74.8, -8.1, _w5 + 1.45), (73.55, -5.0, _w5 + .76), 30), 2), [(73.0, -5.4, _w5 + .1, 1.7, 0, _RO)], _e5),
        # Hand und Pinsel nah
        'd5_hand': (_zw(((74.75, -6.75, _w5 + .75), (73.95, -4.66, _w5 + .22), 32), ((74.55, -6.45, _w5 + .68), (73.97, -4.66, _w5 + .25), 32), 2), [], _e5),
        # feste Kamera fuer Mo und Di: das Wasser steigt im Bild, Oberkante unter der roten 4
        'd5_stab': (_zw(((75.55, -9.3, _w5 + 1.7), (73.62, -4.7, _w5 + (.68 if ANSICHT == 'mo' else .62)), 43), ((75.4, -9.0, _w5 + 1.62), (73.65, -4.7, _w5 + (.69 if ANSICHT == 'mo' else .63)), 43), 2), [(73.0, -5.4, _w5 + .1, 1.7, 0, _RO)], _e5),
        # Mi: Hand malt die 3, danach hinauf zur roten 4
        'd5_drei': ([((75.45, -7.35, 2.35), (74.8, -4.66, 1.82), 30), ((75.4, -7.3, 2.45), (74.72, -4.66, 1.88), 30), ((75.0, -7.3, 2.85), (74.3, -4.64, 2.5), 31), ((74.75, -7.2, 3.1), (74.05, -4.64, 3.0), 32)], [], _e5),
    }.items()})
    for _o in _m5:
        _o.hide_render = False
# ---------- Kapitel 05a: eigene nahe Fahrten (di): Katze nah, DU fragt (Strich darueber), Quast sehr sicher ----------
_G5a = {'d_katzenah': _zw(((30.1, -.35, 3.05), (30.95, 2.35, 3.6), 32), ((30.35, .1, 3.25), (31.0, 2.35, 3.58), 32), 2),
        'd_frage': _zw(((39.95, .15, .95), (39.3, 2.9, 1.38), 29), ((39.75, .55, 1.02), (39.35, 2.9, 1.44), 29), 2),
        'd_sicher': _zw(((38.1, .4, 1.3), (37.5, 3.2, 1.7), 31), ((37.85, .85, 1.38), (37.5, 3.2, 1.74), 31), 2)}
for _k, _S in _G5a.items():
    if ANSICHT == 'di' and _k in _w:
        fahrten('e15_stadt', {_k: (_S, [(AST[0], AST[1], AST[2], .45, 180, '#c98a4a')] if _k == 'd_katzenah' else [(37.45, 3.2, 0, 1.8, -80, _K), (39.6, 2.6, 0, 1.45, 170, _D)], {})})
# ---------- Kapitel 01: DU halbnah im Regen (Strich ueber dem Kopf), Jackentasche ohne halbes Gesicht ----------
_G01 = {'d1_nah': _zw(((12.45, -2.35, 1.12), (10.9, 1.2, 1.08), 29), ((12.1, -1.95, 1.12), (10.9, 1.2, 1.06), 29), 2),
        'd1_tasche': _zw(((10.45, -.62, .66), (10.82, .9, .47), 42), ((10.6, -.4, .62), (10.8, .9, .46), 42), 2)}
for _k, _S in _G01.items():
    if ANSICHT == 'mo' and _k in _w:
        fahrten('e15_stadt', {_k: (_S, [(*DUR, 1.45, -95, _D)], {})})
