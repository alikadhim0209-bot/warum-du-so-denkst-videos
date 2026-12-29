"""Folge 17: Freibad. Meter: x rechts, y nach hinten, z hoch, Beckenrand z 0. Masse, Anker, Fahrten: sets/E17_FREIBAD.md
Zustaende (--view):  v heisser Sommertag, Becken voll (Wasser z -.12) | k Tag 70: nur 8 cm Wasser (z -1.62), Kalkraender, Rasen gelb | n nach dem Regen, wieder voll, alles gruen und feucht
TAFEL "TAGE OHNE REGEN", Mitte (-3.2, .6), Holz x -3.95..-2.45, z .75..2.25, schaut nach -y. FREIE FLAECHE fuer die Kreidezahl (1.30 x .95 m):
  o = (-3.85, .565, 1.76) Ecke oben links    r = (1.30, 0, 0) nach rechts    u = (0, 0, -.95) nach unten       -> H.TAFEL in ep17-wetter/shots3d/_h.js
  Schreiber steht bei (-2.2, 0).
BECKEN x -12.5..12.5, y 2..12, Grund z -1.7. Bahnen laufen entlang x. Startbloecke links (x -13), Sprungbrett rechts: y 7, Brett x 10.9..15.4, Oberkante z 1.06. Leitern: vorn x -8.6 und 8.6, hinten x -8.6 und 8.6.
PLATTEN z 0 (+-4 mm): y -6..2 fuer x -20..20, seitlich bis x +-17, hinten bis y 15. Frei fuer Figuren: x -5..8, y -5..1.8.
WIESE ab y 15 (z = H_(x, y), 0 bis .1). Bademeisterstuhl (-5.4, 13.6), Sitz z 1.62. Kasse (-12.5, 19.5), Kiosk (9.5, 19.5), Hecke y 33, dahinter Stadt.
Wasser und Tiefe: die Wasserflaeche zaehlt als feste Flaeche, Figuren im Becken tauchen dort ein (welt z -1.7 = stehen am Grund, z -1.05 = schwimmen).
Fahrten: sets/fahrten/e17_freibad.py. Aufruf: python3 sets/e17_freibad.py --fahrt v_oben,v_tafel   (immer nur EIN Zustand je Aufruf; --view ergibt sich aus dem Namen)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_a = sys.argv
if '--view' not in _a:
    _a += ['--view', _a[_a.index('--fahrt') + 1][0] if '--fahrt' in _a and _a[_a.index('--fahrt') + 1] != 'alle' else 'v']
from e11_ahilfe import *
import e9_g1hilfe as g9

VIEW = _a[_a.index('--view') + 1]
assert VIEW in 'vkn', 'Zustand v, k oder n'
VOLL, DUERR, FEUCHT = VIEW in 'vn', VIEW == 'k', VIEW == 'n'
reset(17)
bpy.context.scene.cycles.transparent_max_bounces = 24
BX, Y0, Y1, BT = 12.5, 2., 12., 1.7
WZ = -.12 if VOLL else -1.62
je = lambda v, k, n: {'v': v, 'k': k, 'n': n}[VIEW]
ROT, GELB, BLAU, WEISS, TUERK, ORANGE, ROSA, GRUEN = '#ef4f43', '#ffc531', '#2f86cf', '#fff4df', '#35b5ae', '#ff8a3a', '#ff86ab', '#58b368'
CHROM = lack('#c9d5dc', '#8d8378', .12 if not DUERR else .3, .22, .85)
WL, WLx, WLy = holz('#fff6e4', '#e6dac0', 'z', alt=.12), holz('#fff6e4', '#e6dac0', 'x', alt=.12), holz('#fff6e4', '#e6dac0', 'y', alt=.12)
HZx, HZy, HZz = (holz('#b97a45', '#8a5630', c, alt=.35) for c in 'xyz')


# ================================================================ Boden
def _rechteck(x, y, x0, x1, y0, y1):
    """Abstand zum Rechteck, innen negativ."""
    return np.maximum(np.maximum(x0 - x, x - x1), np.maximum(y0 - y, y - y1))


def platten(x, y):
    return np.minimum(_rechteck(x, y, -20, 20, -6, 2), _rechteck(x, y, -17, 17, 1, 15))


def hoehe(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    d = platten(x, y); r = np.hypot(x, y - 8)
    z = -.01 + sm(0, 2.5, d) * (.045 + .05 * fbm(x / 3.1, y / 3.1, 3, 3)) + .012 * rau(x * 1.7, y * 1.7, 9) * sm(0, .5, d)
    z = z + sm(17, 32, y) * .35 * (1 + .5 * rau(x / 9, y / 9, 5)) * sm(3, 9, d)                                  # die Liegewiese steigt leicht an
    f = sm(46, 210, r)
    z = z + f * (7.5 + 17 * np.maximum(0, .35 + .8 * rau(x / 95, y / 95, 12) + .3 * rau(x / 37, y / 37, 13))) + sm(38, 60, r) * .8 * rau(x / 14, y / 14, 14)
    z = np.where(d < -.45, -.4, z)
    return np.where(_rechteck(x, y, -BX - .4, BX + .4, Y0 - .4, Y1 + .4) < 0, -2.6, z)


H_ = lambda x, y: float(hoehe(np.array([x]), np.array([y]))[0])
GR = je(('#7cc443', '#5da838', '#a3cf58'), ('#dcbf68', '#bf9b4e', '#a9a15a'), ('#62bd46', '#43993a', '#86d158'))


def bodenfarbe(x, y, z):
    c = misch(hexf(GR[0]), hexf(GR[1]), np.clip(.5 + .7 * fbm(x / 5, y / 5, 21, 3), 0, 1))
    c = misch(c, hexf(GR[2]), np.clip(.9 * rau(x / 2.2, y / 2.2, 22), 0, 1) * .7)
    kahl = sm(.18, .5, rau(x / 3.2, y / 3.2, 23) + .3 * rau(x * 1.2, y * 1.2, 24)) * (.85 if DUERR else .16)
    c = misch(c, hexf('#b98f62'), kahl * (np.hypot(x, y) < 60))
    r = np.hypot(x, y - 8); i = np.floor((x + 14 * np.sin(y / 60)) / 44) * 7 + np.floor((y + 11 * np.sin(x / 50)) / 34) * 13      # Felder in der Ferne
    F = np.array([hexf(q) for q in je(('#e9cd62', '#8cc152', '#c5d667', '#6fae4c', '#dfbf5a'), ('#e6c878', '#d2ad5e', '#c9b36a', '#b7a25a', '#dcb968'), ('#8fcb58', '#6fb84e', '#b9d766', '#58a648', '#a5cf5c'))])
    c = misch(c, F[(np.abs(i) % 5).astype(int)], sm(64, 78, r) * .85)
    return misch(c, hexf(je('#9ed0c0', '#dcd2b0', '#b4d8cf')), sm(120, 620, r) * .75)


gelaende(hoehe, punktfarbe(.95, .12, 3., bump=.25, bscale=9, spec=.2), bodenfarbe, (0, 8), 900, 330, 640, .5)

# Halme: vorn an den Platten dicht, nach hinten lockerer
_n = je(15000, 13000, 19000)


def _wo(rng, n):
    u = rng.random(n); x = rng.uniform(-28, 28, n); y = 15 + 18.5 * u ** 1.7; k = rng.random(n)
    x = np.where(k < .22, np.sign(x) * (17 + 11 * rng.random(n) ** 1.6), x); y = np.where(k < .22, rng.uniform(-9, 15.5, n), y)
    ok = platten(x, y) > .06
    if DUERR:
        ok &= rau(x / 3.2, y / 3.2, 23) < .28
    return x[ok], y[ok]


halme(_n, _wo, hoehe, je(('#7fc846', '#5fae38', '#a6d65c'), ('#e2c878', '#cfae5c', '#b9a566'), ('#66c44a', '#46a03c', '#92d860')), je((.045, .11), (.05, .13), (.06, .15)), 5, .009, biege=.8)
# Halme und Kraut an der Plattenkante und in den Fugen
halme(je(700, 900, 900), lambda r, n: (lambda t, s: (np.where(s, r.uniform(-17, 17, n), np.sign(t) * 17.12), np.where(s, 15.1, np.abs(t) * 13 + 2)))(r.uniform(-1, 1, n), r.random(n) < .55), lambda x, y: x * 0., (GR[0], GR[1]), (.08, .2), 6, .008, seed=8)
_u = np.random.default_rng(5); _fx = np.round(_u.uniform(-40, 40, 260)) / 2; _fy = _u.uniform(-6, 1.4, 260); _t = _u.random(260) < .5
_fx, _fy = np.where(_t, _fx, _u.uniform(-20, 20, 260)), np.where(_t, _fy, np.round(_fy * 2) / 2)
_ok = (np.abs(_fx - 1) > 7) | (_u.random(260) < .28)
halme(260, lambda r, n: (_fx[_ok], _fy[_ok]), lambda x, y: x * 0 - .012, je(('#6fb544', '#8cc650'), ('#cfae5c', '#a89a58'), ('#5fbd46', '#86d158')), (.02, .06), 5, .005, seed=6)


# ================================================================ Nasse Stellen: ein Bild fuer alle Platten (1 Pixel = 1,25 cm)
def nassbild():
    X0, X1, YA, YB, m = -20., 20., -6., 15., 80
    w, h = int((X1 - X0) * m), int((YB - YA) * m)
    X, Y = np.meshgrid(np.linspace(X0, X1, w), np.linspace(YA, YB, h)); B = np.zeros((h, w), 'f4')
    n1 = rau(X / 1.1, Y / 1.1, 31) + .45 * rau(X * 2.3, Y * 2.3, 32); d = _rechteck(X, Y, -BX - .45, BX + .45, Y0 - .45, Y1 + .45)
    if VIEW == 'v':
        B = sm(.5, -.1, d - .25 - 1.0 * n1)
    if FEUCHT:
        B = np.clip(.42 + .28 * rau(X / 2.5, Y / 2.5, 33) + .5 * sm(.12, .42, n1), 0, 1)
    r = random.Random(4)

    def klecks(x, y, rx, ry, a=0., s=1., e=1.4):
        i0, i1, j0, j1 = [int(max(0, v)) for v in ((x - 1.5 * max(rx, ry) - X0) * m, (x + 1.5 * max(rx, ry) - X0) * m + 1, (y - 1.5 * max(rx, ry) - YA) * m, (y + 1.5 * max(rx, ry) - YA) * m + 1)]
        P, Q = X[j0:j1, i0:i1] - x, Y[j0:j1, i0:i1] - y; c, q = math.cos(a), math.sin(a)
        k = np.hypot((P * c + Q * q) / rx, (-P * q + Q * c) / ry) + .12 * rau(P / rx * 2 + x * 9, Q / ry * 2 + y * 9, 34)
        B[j0:j1, i0:i1] = np.maximum(B[j0:j1, i0:i1], s * sm(e * .8, .72, k))

    def fuesse(P, g=1., s0=1.):
        """nasse Fussspuren entlang P, trocknen unterwegs"""
        L = [math.dist(a, b) for a, b in zip(P, P[1:])]; ges, t, k = sum(L), 0., 0
        while t < ges:
            q, i = t, 0
            while q > L[i]:
                q -= L[i]; i += 1
            a = math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); f = q / L[i]; s = 1 if k % 2 else -1
            x, y = P[i][0] + (P[i + 1][0] - P[i][0]) * f - math.sin(a) * s * .085 * g, P[i][1] + (P[i + 1][1] - P[i][1]) * f + math.cos(a) * s * .085 * g
            st = s0 * (1 - .8 * t / ges); a += -s * .12
            for u, v, rx, ry in [(.055, 0, .062, .043), (-.075, 0, .036, .031), (-.01, -s * .016, .06, .02)] + [(.125 - .008 * abs(j - 1), (.036 - .018 * j) * s, .013 - .0012 * j, .010) for j in range(5)]:
                klecks(x + (u * math.cos(a) - v * math.sin(a)) * g, y + (u * math.sin(a) + v * math.cos(a)) * g, rx * g, ry * g, a, st, 1.2)
            t += .56 * g; k += 1
    if VIEW == 'v':
        for P, g in (([(-8.6, 1.4), (-7.4, .2), (-5.6, -1.6), (-4.6, -5.5)], 1.), ([(8.6, 1.4), (7.2, .3), (5.2, -.9), (2.4, -2.2), (-.4, -4.8)], .8), ([(.4, 1.5), (-.6, .4), (-1.2, -1.2), (-1.0, -3.6)], .75), ([(5.6, 1.5), (5.9, -.4), (6.8, -2.8), (7.0, -5.5)], 1.)):
            fuesse(P, g)
        for i in range(34):
            x, y = r.uniform(-14, 14), 1.7 - abs(r.gauss(0, 2.2)); q = r.uniform(.05, .32)
            if y > -5.9:
                klecks(x, y, q * r.uniform(1, 1.7), q, r.uniform(0, 3), r.uniform(.6, 1))
        for i in range(420):
            x, y = r.uniform(-15, 15), 1.7 - abs(r.gauss(0, 1.8))
            if y > -5.9:
                klecks(x, y, r.uniform(.012, .035), r.uniform(.012, .03), 0, r.uniform(.5, 1))
    im = bpy.data.images.new('nass', w, h, float_buffer=False, is_data=True)
    im.pixels.foreach_set(np.stack([B, B, B, B * 0 + 1], 2).astype('f4').ravel()); im.pack()
    return im


NASS = nassbild()


def nassfaktor(k):
    """Knoten: Wert 0..1 aus dem Nassbild an der Weltstelle"""
    s = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], s.inputs[0]); q = k.n('CombineXYZ')
    k.l(k.r('DIVIDE', k.r('ADD', s.outputs[0], 20.), 40.), q.inputs[0]); k.l(k.r('DIVIDE', k.r('ADD', s.outputs[1], 6.), 21.), q.inputs[1])
    t = k.n('TexImage'); t.image = NASS; t.extension = 'EXTEND'; k.l(q.outputs[0], t.inputs[0])
    return t.outputs[0]


def plattenstoff():
    """Waschbeton: Kiesel in warmem Zement, jede Platte mit eigenem Ton, nasse Stellen dunkler und glatt"""
    k = Knoten('platten'); a = k.n('Attribute', attribute_name='f').outputs['Color']
    v = k.n('TexVoronoi'); v.inputs['Scale'].default_value = 62; k.l(k.n('NewGeometry').outputs['Position'], v.inputs['Vector'])
    s = k.n('SeparateColor'); k.l(v.outputs['Color'], s.inputs[0])
    kies = k.rampe(s.outputs[0], (0., '#a08a78'), (.35, '#cdb79e'), (.7, '#e6d6c0'), (1., '#b9a79c'))
    c = k.mix(k.rampe(v.outputs['Distance'], (.42, .42), (.62, 0.)), a, kies)
    c = k.mix(k.rampe(k.rauschen(1.3, 6), (.42, .22), (.62, 0.)), c, rgb('#7d6756'))
    if DUERR:
        c = k.mix(k.rampe(k.rauschen(.7, 5), (.4, 0.), (.62, .42)), c, rgb('#e0c48e'))
    w = nassfaktor(k); c = k.mix(k.r('MULTIPLY', w, .62), c, k.mix(1., c, rgb('#8d7a7c'), 'MULTIPLY'))
    k.l(c, k.b.inputs['Base Color']); k.l(k.r('SUBTRACT', .88, k.r('MULTIPLY', w, .83 if FEUCHT else .56)), k.b.inputs['Roughness']); k.b.inputs['Specular IOR Level'].default_value = .8 if FEUCHT else .5
    b = k.n('Bump'); b.inputs['Distance'].default_value = .006; k.l(k.r('SUBTRACT', .5, k.r('MULTIPLY', w, .5 if FEUCHT else .4)), b.inputs['Strength']); k.l(v.outputs['Distance'], b.inputs['Height']); b.invert = True; k.l(b.outputs[0], k.b.inputs['Normal'])
    return k.m


def plattenlegen(m, g=.5, fuge=.016):
    """einzelne Gehwegplatten, jede leicht gekippt, versetzt und anders getoent"""
    rng = np.random.default_rng(7); C = []
    for i in range(int(40 / g)):
        for j in range(int(21 / g)):
            x, y = -20 + (i + .5) * g, -6 + (j + .5) * g
            if float(platten(np.array(x), np.array(y))) < -.1 and _rechteck(x, y, -BX - .8, BX + .8, Y0 - .8, Y1 + .8) > .05:
                C.append((x, y))
    m0 = len(C); C = np.array(C); a_ = np.full((m0, 2), g / 2)
    f = [(-13.25 + .5 * i, y) for i in range(54) for y in (1.215, 12.785)]; q_ = [(x, 1.25 + .5 * i) for i in range(24) for x in (-13.285, 13.285) if 1.4 < 1.25 + .5 * i < 12.6]
    C = np.concatenate([C, f, q_]); a_ = np.concatenate([a_, [(.25, .215)] * len(f), [(.215, .25)] * len(q_)])
    n = len(C); e = np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)], float); V = []
    h = rng.uniform(-.004, .003, n); kx, ky = rng.normal(0, .0045, n), rng.normal(0, .0045, n); dreh = rng.normal(0, .006, n)
    if DUERR:
        h += (rng.random(n) < .1) * rng.uniform(.004, .012, n)
    for a, z in ((fuge / 2, -.06), (fuge / 2, -.010), (fuge / 2 + .004, -.003), (fuge / 2 + .012, 0.)):
        p = e[None] * (a_[:, None] - a); c, s = np.cos(dreh)[:, None], np.sin(dreh)[:, None]
        px, py = p[..., 0] * c - p[..., 1] * s, p[..., 0] * s + p[..., 1] * c
        V.append(np.stack([C[:, None, 0] + px, C[:, None, 1] + py, h[:, None] + z + px * kx[:, None] + py * ky[:, None]], 2))
    V = np.stack(V, 1).reshape(-1, 3); q = np.array([(12, 13, 14, 15)] + [(4 * l + i, 4 * l + (i + 1) % 4, 4 * l + 4 + (i + 1) % 4, 4 * l + 4 + i) for l in range(3) for i in range(4)])
    o = roh(V, (q[None] + 16 * np.arange(n)[:, None, None]).reshape(-1, 4), m, 4, 'platten')
    T = np.array([hexf(c) for c in ('#d8c3a5', '#cfb596', '#dfcdb2', '#d3b7a0', '#c6b29c', '#dcc0a2')])[rng.integers(0, 6, n)] * rng.uniform(.93, 1.05, (n, 1))
    farbe(o, np.repeat(T, 16, 0))


plattenlegen(plattenstoff())
_fug = mat(je('#8f7f63', '#b79a6c', '#6f6a4c'), .98, color2=je('#7d8a54', '#a58a5c', '#5f7f42'), noise_scale=2.2, bump=.3)
for x, y, a, b in ((0, -2.35, 40, 7.3), (-14.95, 7.6, 4.1, 14.8), (14.95, 7.6, 4.1, 14.8), (0, 13.85, 26.4, 2.3)):
    box(x, y, -.13, a, b, .117, _fug, 0)
_ks = [(x, 15.06, -.12, .98, .1, .135, 0) for x in np.arange(-16.5, 17, 1.)] + [(s * 17.06, y, -.12, .1, .98, .135, 0) for s in (-1, 1) for y in np.arange(2.5, 15, 1.)] + [(s * 18.55 + d, 2.06, -.12, .98, .1, .135) for s in (-1, 1) for d in (-1, 0, 1)] + [(s * 20.06, y, -.12, .1, .98, .135) for s in (-1, 1) for y in np.arange(-5.5, 2, 1.)]
kisten([q[:6] + (random.uniform(-.7, .7),) for q in _ks], mat('#bfae9b', .9, noise=.2, noise_scale=5), .012)


# ================================================================ Becken
def fliesen(achse, c1, c2, fuge, g=.25, wasser=True):
    """Keramikfliesen in Weltmassen; unter Wasser mit Lichtnetz, im trockenen Becken mit Kalkraendern und Staub"""
    k = Knoten('fliesen'); s = k.n('SeparateXYZ'); P = k.n('NewGeometry').outputs['Position']; k.l(P, s.inputs[0]); q = k.n('CombineXYZ')
    k.l(s.outputs[achse[0].upper()], q.inputs[0]); k.l(s.outputs[achse[1].upper()], q.inputs[1])
    t = k.n('TexBrick', offset=0., squash=1.); k.l(q.outputs[0], t.inputs['Vector'])
    for n, v in (('Scale', 1.), ('Mortar Size', .009), ('Mortar Smooth', .3), ('Bias', 0.), ('Brick Width', g), ('Row Height', g)):
        t.inputs[n].default_value = v
    t.inputs['Color1'].default_value, t.inputs['Color2'].default_value, t.inputs['Mortar'].default_value = rgb(c1), rgb(c2), rgb(fuge)
    c = k.mix(k.rampe(k.rauschen(.55, 4), (.35, .16), (.6, 0.)), t.outputs['Color'], rgb('#3f9fc0')); rauh = .22
    if wasser:                                                            # Kaustik: helle, verzogene Maschen in zwei Groessen
        nz = k.n('TexNoise'); nz.inputs['Scale'].default_value = .9; k.l(P, nz.inputs['Vector'])
        netz_ = None
        for sk, b, st, v0 in ((1.25, .085, 1., (0, 0, 0)), (2.1, .10, .55, (7.3, 2.1, 4))):
            ad = k.n('VectorMath', operation='MULTIPLY_ADD'); ad.inputs[1].default_value = (.8, .8, .8); k.l(nz.outputs[1], ad.inputs[0]); k.l(P, ad.inputs[2])
            a2 = k.n('VectorMath', operation='ADD'); a2.inputs[1].default_value = v0; k.l(ad.outputs[0], a2.inputs[0])
            v = k.n('TexVoronoi', feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value = sk; k.l(a2.outputs[0], v.inputs['Vector'])
            f = k.r('MULTIPLY', k.r('POWER', k.rampe(v.outputs['Distance'], (0., 1.), (b * 2.2, 0.)), 2.2), st); netz_ = f if netz_ is None else k.r('MAXIMUM', netz_, f)
        netz_ = k.r('MULTIPLY', netz_, k.rampe(k.rauschen(.35, 2), (.34, .35), (.6, 1.))); st = je(.85, .3, .55)
        c = k.mix(k.r('MULTIPLY', netz_, st), c, rgb('#f6ffff')); k.l(k.mix(1., rgb('#dffcff'), rgb('#ffffff')), k.b.inputs['Emission Color']); k.l(k.r('MULTIPLY', netz_, .28 * st), k.b.inputs['Emission Strength'])
    if DUERR:
        z = s.outputs[2]; w = k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(1.4, 4), .5), .16); zz = k.r('ADD', z, w)
        staub = k.r('MULTIPLY', k.rampe(k.rauschen(1.1, 6, (1, 1, .35)), (.33, .42), (.64, .85)), k.rampe(k.r('MULTIPLY', k.r('ADD', z, 1.7), .58), (.03, .4), (.12, 1.))) if achse != 'xy' else k.rampe(k.rauschen(.8, 6), (.44, 0.), (.7, .5))
        c = k.mix(staub, c, rgb('#dcc79c'))
        if achse != 'xy':
            for z0, d, st in ((-1.53, .05, .95), (-1.34, .018, .7), (-1.05, .014, .55), (-.72, .014, .5), (-.40, .012, .4), (-.15, .022, .65)):   # Kalkkante und alte Wasserstaende
                a = k.r('DIVIDE', k.r('ABSOLUTE', k.r('SUBTRACT', k.r('ADD', z, k.r('MULTIPLY', w, .25)), z0)), d); c = k.mix(k.r('MULTIPLY', k.r('SUBTRACT', 1., a, True), st), c, rgb('#fbf3e0'))
            c = k.mix(k.rampe(k.rauschen(2.6, 4, (3, 3, .12)), (.56, 0.), (.7, .4)), c, rgb('#b99a68'))                 # Laufspuren
        rauh = .55
    k.l(c, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = rauh
    b = k.n('Bump', invert=True); b.inputs['Strength'].default_value = .35; b.inputs['Distance'].default_value = .012; k.l(t.outputs['Fac'], b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal'])
    return k.m


_F = ('#8fdcea', '#7ed2e4', '#d9f6f8'); FB, FX, FY = fliesen('xy', *_F), fliesen('xz', *_F), fliesen('yz', *_F)
_D = ('#2f7fc0', '#2872b4', '#a8d6ea'); DB, DX, DY = fliesen('xy', *_D), fliesen('xz', *_D), fliesen('yz', *_D)


def platte(P, m):
    return roh(P, [(0, 1, 2, 3)], m, 4, 'fl')


platte([(-BX, Y0, -BT), (BX, Y0, -BT), (BX, Y1, -BT), (-BX, Y1, -BT)], FB)
for y, s in ((Y0, 1), (Y1, -1)):
    P = [(-BX, y, -BT), (BX, y, -BT), (BX, y, -.06), (-BX, y, -.06)]; platte(P if s < 0 else P[::-1], FX)
    P = [(-BX, y + s * .003, -.46), (BX, y + s * .003, -.46), (BX, y + s * .003, -.21), (-BX, y + s * .003, -.21)]; platte(P if s < 0 else P[::-1], DX)
for x, s in ((-BX, 1), (BX, -1)):
    P = [(x, Y0, -BT), (x, Y1, -BT), (x, Y1, -.06), (x, Y0, -.06)]; platte(P if s > 0 else P[::-1], FY)
    P = [(x + s * .003, Y0, -.46), (x + s * .003, Y1, -.46), (x + s * .003, Y1, -.21), (x + s * .003, Y0, -.21)]; platte(P if s > 0 else P[::-1], DY)
BAHN = (3.25, 5.75, 8.25, 10.75)
for y in BAHN:                                                            # Bahnlinien mit Querbalken
    platte([(-10.5, y - .125, -BT + .003), (10.5, y - .125, -BT + .003), (10.5, y + .125, -BT + .003), (-10.5, y + .125, -BT + .003)], DB)
    for x in (-10.5, 10.5):
        platte([(x - .125, y - .5, -BT + .004), (x + .125, y - .5, -BT + .004), (x + .125, y + .5, -BT + .004), (x - .125, y + .5, -BT + .004)], DB)
    for x, s in ((-BX, 1), (BX, -1)):
        P = [(x + s * .005, y - .125, -1.25), (x + s * .005, y + .125, -1.25), (x + s * .005, y + .125, -.21), (x + s * .005, y - .125, -.21)]; platte(P if s > 0 else P[::-1], DY)
        P = [(x + s * .006, y - .5, -.75), (x + s * .006, y + .5, -.75), (x + s * .006, y + .5, -.5), (x + s * .006, y - .5, -.5)]; platte(P if s > 0 else P[::-1], DY)
for x in (-6, 6):                                                         # Bodenablauf
    cyl(x, 7, -BT, .24, .014, CHROM, bevel=.004)
    kisten([(x - .15 + i * .05, 7, -BT + .008, .018, .34, .008) for i in range(7)], mat('#33506a', .6), 0)
# Beckenrand: runde helle Steine, davor die Ueberlaufrinne mit Rost
RS = lack('#fbf1dc', '#c9ae84', .25 if not DUERR else .32, .5, 0., 2.2, .1)


def rand():
    L = []
    for i in range(50):
        for y, s in ((Y0, -1), (Y1, 1)):
            L.append((-BX + (i + .5) * .5, y + s * .135, -.10, .492, .33, .115, random.uniform(-.25, .25)))
    for i in range(21):
        for x, s in ((-BX, -1), (BX, 1)):
            L.append((x + s * .135, Y0 - .02 + (i + .5) * .478, -.10, .33, .47, .115, random.uniform(-.25, .25)))
    o = kisten(L, RS, .028); o.modifiers[0].segments = 3; o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool))
    RO = mat('#eef4f2', .45, noise=.08, noise_scale=5); L = []
    for i in range(int(26.7 / .05)):
        for y in (Y0 - .43, Y1 + .43):
            L.append((-13.33 + i * .05, y, -.03, .028, .235, .026))
    for i in range(int(10.7 / .05)):
        for x in (-BX - .43, BX + .43):
            L.append((x, Y0 - .33 + i * .05, -.03, .235, .028, .026))
    kisten(L, RO, 0)
    L = [(0, y + d, -.05, 27.2, .02, .052) for y in (Y0 - .43, Y1 + .43) for d in (-.13, .13)] + [(x + d, 7, -.05, .02, 10.6, .052) for x in (-BX - .43, BX + .43) for d in (-.13, .13)]
    kisten(L, CHROM, .004)
    for y in (Y0 - .43, Y1 + .43):
        box(0, y, -.2, 27.2, .24, .08, mat('#2c4a5c', .7), 0)
    for x in (-BX - .43, BX + .43):
        box(x, 7, -.2, .24, 10.6, .08, mat('#2c4a5c', .7), 0)


rand()
for x in (-10.5, -1.0, 6.8):                                              # Tiefe auf dem Rand
    text('1,70 m', x, Y0 - .15, .0158, .17, mat('#2f7fc0', .6), rot=(0, 0, 0), extrude=.0006)
    text('1,70 m', x + 1, Y1 + .15, .0158, .17, mat('#2f7fc0', .6), rot=(0, 0, 0), extrude=.0006)


# ---------- Wasser ----------
def wasserstoff():
    k = Knoten('wasser'); b = k.b.inputs; P = k.n('NewGeometry').outputs['Position']
    lw = k.n('LayerWeight'); lw.inputs['Blend'].default_value = .5; fl = k.r('POWER', lw.outputs['Facing'], 3.)
    c = k.mix(k.rampe(k.rauschen(.33, 3), (.35, 0.), (.65, 1.)), rgb(je('#25a9cf', '#5f9f8c', '#2f9fc6')), rgb(je('#43c4dc', '#83b89c', '#58c2d4')))
    k.l(c, b['Base Color']); b['Roughness'].default_value = .045; b['IOR'].default_value = 1.36
    k.l(k.r('ADD', je(.34, .30, .42), k.r('MULTIPLY', fl, je(.56, .45, .52)), True), b['Alpha'])                             # verlinkt: gilt fuer die Tiefe als feste Flaeche
    h = k.r('ADD', k.r('MULTIPLY', k.rauschen(1.5, 3), 1.), k.r('MULTIPLY', k.rauschen(5.2, 2), .28)); bp = k.n('Bump'); bp.inputs['Strength'].default_value = je(.5, .1, .32); bp.inputs['Distance'].default_value = .09
    k.l(h, bp.inputs['Height']); k.l(bp.outputs[0], b['Normal']); return k.m


_x, _y = np.meshgrid(np.linspace(-BX, BX, 201), np.linspace(Y0, Y1, 81)); _q = np.arange(80 * 201).reshape(80, 201)[:, :-1].ravel()
_h = je(.016, .001, .010) * (fbm(_x / 1.3, _y / 1.3, 41, 3) + .5 * np.sin(_x * 2.1 + _y * 1.3 + 2 * rau(_x / 3, _y / 3, 42)))
WAS = roh(np.stack([_x, _y, WZ + _h], 2), np.stack([_q, _q + 1, _q + 202, _q + 201], 1), wasserstoff(), 4, 'wasser', True); WAS.visible_shadow = False


def schlick(x, y):
    """Tag 70: angewehter Staub und trockener Schlamm am Grund, ragt an den Raendern und als flache Inseln aus dem Wasser"""
    x, y = np.asarray(x, float), np.asarray(y, float); d = np.minimum(np.minimum(x + BX, BX - x), np.minimum(y - Y0, Y1 - y)); n = fbm(x / 2.6, y / 2.2, 81, 4)
    return -BT + .005 + .17 * sm(1.5, .1, d - .9 * n) + .19 * sm(.18, .62, fbm(x / 3.6, y / 2.0, 87, 4)) + .012 * rau(x * 2.5, y * 2.5, 85) - .02


def schlickstoff():
    k = Knoten('schlick'); z = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], z.inputs[0]); c = k.rampe(k.rauschen(1.8, 6), (.35, '#c9a873'), (.65, '#e3cb9a'))
    v = k.n('TexVoronoi', feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value = 4.2; w = k.n('VectorMath', operation='ADD'); q = k.n('TexNoise'); q.inputs['Scale'].default_value = 3.; P = k.n('NewGeometry').outputs['Position']; k.l(P, q.inputs['Vector']); s_ = k.n('VectorMath', operation='SCALE'); s_.inputs['Scale'].default_value = .25; k.l(q.outputs[1], s_.inputs[0]); k.l(P, w.inputs[0]); k.l(s_.outputs[0], w.inputs[1]); k.l(w.outputs[0], v.inputs['Vector'])
    trocken = k.rampe(k.r('MULTIPLY', k.r('ADD', z.outputs[2], 1.64), 8.), (.12, 0.), (.55, 1.)); riss = k.r('MULTIPLY', k.rampe(v.outputs['Distance'], (0., 1.), (.045, 0.)), trocken)       # Trockenrisse
    c = k.mix(k.r('MULTIPLY', k.r('SUBTRACT', 1., trocken), .55), c, rgb('#8a7148')); c = k.mix(k.r('MULTIPLY', riss, .75), c, rgb('#7a5c38')); k.l(c, k.b.inputs['Base Color'])
    k.l(k.r('SUBTRACT', .95, k.r('MULTIPLY', k.r('SUBTRACT', 1., trocken), .55)), k.b.inputs['Roughness']); b = k.n('Bump', invert=True); b.inputs['Strength'].default_value = .7; b.inputs['Distance'].default_value = .02; k.l(riss, b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal']); return k.m


if DUERR:
    roh(np.stack([_x, _y, schlick(_x, _y)], 2), np.stack([_q, _q + 1, _q + 202, _q + 201], 1), schlickstoff(), 4, 'schlick', True)


# ---------- Leitern, Trennleine ----------
def leiter(x, y, s):
    for d in (-.25, .25):
        tube([(x + d, y - s * .62, 0), (x + d, y - s * .62, .62), (x + d, y - s * .56, .80), (x + d, y - s * .42, .90), (x + d, y - s * .2, .90), (x + d, y - s * .05, .82), (x + d, y + s * .07, .66), (x + d, y + s * .07, -1.2), (x + d, y + s * .01, -1.28)], .022, CHROM)
        cyl(x + d, y - s * .62, 0, .045, .014, CHROM, bevel=.004)
    kisten([(x, y + s * .075, z, .5, .1, .03) for z in (-1.12, -.8, -.48, -.17)], CHROM, .008)


for x in (-8.6, 8.6):
    leiter(x, Y0, 1); leiter(x, Y1, -1)


def trennleine(y):
    n = 150
    if DUERR:                                                             # liegt schlaff am Grund
        P = [(-11.6 + 20.5 * t, y - 1.1 + .9 * math.sin(t * 9) +   .35 * math.sin(t * 23), max(WZ + .01, float(schlick(-11.6 + 20.5 * t, y - 1.1 + .9 * math.sin(t * 9) + .35 * math.sin(t * 23))) + .05)) for t in np.linspace(0, 1, n)]
    else:
        P = [(-BX + 25 * t, y + .07 * math.sin(t * 17), WZ + .012 + .008 * math.sin(t * 60)) for t in np.linspace(0, 1, n)]
    tube(P, .012, '#f3e6c8'); K = {0: [], 1: []}
    for i in range(1, n - 1):
        K[(i // 8) % 2].append(P[i])
    for j, c in ((0, ROT), (1, WEISS)):
        v = bmesh.new(); bmesh.ops.create_cone(v, cap_ends=True, segments=12, radius1=.055, radius2=.055, depth=.11); bmesh.ops.bevel(v, geom=[e for e in v.edges if len(e.link_faces) == 2 and any(len(f.verts) > 4 for f in e.link_faces)], offset=.015, segments=1, affect='EDGES')
        me = bpy.data.meshes.new('kork'); v.to_mesh(me); v.free(); me.materials.append(mat(c, .5))
        for p in K[j]:
            o = bpy.data.objects.new('kork', me); o.location = p; o.rotation_euler = (0, math.pi / 2, .1 * math.sin(p[0] * 2)); bpy.context.scene.collection.objects.link(o)


trennleine(9.5)


# ================================================================ Tafel
def tafel():
    gr = holz('#a9683a', '#74431f', 'z', alt=.3); gx = holz('#a9683a', '#74431f', 'x', alt=.3)
    S = 1.5; cx, cy = -3.2, .6
    kisten([(cx + s * .56, cy + .055, -.02, .1, .1, 2.42, random.uniform(-1, 1)) for s in (-1, 1)], gr, .012)                       # Pfosten
    kisten([(cx + s * .56, cy + .055, 0, .17, .17, .05) for s in (-1, 1)], mat('#6c727c', .45, .7), .01)                              # Pfostenschuhe
    for s in (-1, 1):
        for a, b in ((-.065, -.065), (.065, .065), (-.065, .065), (.065, -.065)):
            cyl(cx + s * .56 + a, cy + .055 + b, .048, .012, .012, mat('#c9ccd2', .35, .8), seg=6)
        kisten([(cx + s * .56, cy + .30, .02, .06, .62, .06, 0, -48)], gr, .008)                                                      # Stuetzen hinten
    kisten([(cx, cy + .008, .76 + i * .1487, 1.48, .02, .145) for i in range(10)], gx, .003)                                          # Bretter hinten
    k = Knoten('schiefer'); f = k.rauschen(1.7, 6, (1, 1, 2.4)); c = k.rampe(f, (.3, '#28564a'), (.7, '#35695a'))
    c = k.mix(k.rampe(k.rauschen(1.5, 3, (.7, 1, 1.5), rot=(0, .35, 0)), (.46, 0.), (.72, .20)), c, rgb('#dfe9dc')); c = k.mix(k.rampe(k.rauschen(7, 5, (.25, 1, 2.2), rot=(0, .2, 0)), (.5, 0.), (.75, .07)), c, rgb('#e8efe2'))   # alte Kreide, verwischt
    k.l(c, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .82; k.b.inputs['Specular IOR Level'].default_value = .25
    box(cx, cy - .013, .79, 1.42, .024, 1.42, k.m, .002)
    y = cy - .025
    kisten([(cx, y - .012, 2.25 - .045, S, .06, .05, .15), (cx, y - .012, .75, S, .06, .05, -.1)], gx, .008); kisten([(cx + s * (S / 2 - .025), y - .012, .795, .05, .06, 1.415, 0, 0, .1 * s) for s in (-1, 1)], gr, .008)
    kisten([(cx, y + .085, 2.262, 1.70, .20, .03, 0, 8), (cx, y + .075, 2.29, 1.74, .11, .026, 0, 8)], gx, .006)                          # Regenbrett oben, wirft keinen Schatten auf die Schrift
    kisten([(cx + .1, y - .075, .735, 1.15, .1, .02), (cx + .1, y - .122, .738, 1.15, .012, .04)], gx, .004)                            # Kreideablage
    for i, (x, c, L) in enumerate(((-.3, '#fbf8ee', .075), (-.18, '#ffd76a', .05), (.22, '#fbf8ee', .06), (.3, '#ff9fb4', .045))):
        o = cyl(0, 0, 0, .0085, L, mat(c, 1), seg=12, bevel=.002); o.rotation_euler = (0, math.pi / 2, .4 * i); o.location = (cx + x, y - .08, .7645)
    box(cx + .52, y - .078, .756, .13, .06, .038, mat('#ffcf55', 1, noise=.3, noise_scale=40, bump=.5), .012, 8)                         # Schwamm
    tube([(cx + .62, y - .07, .77), (cx + .70, y - .055, .68), (cx + .735, y - .05, .9), (cx + .735, y - .045, 1.05)], .004, '#e9dcc0')
    kr = Knoten('schrift'); g = kr.rauschen(30, 5); kr.l(kr.rampe(g, (.28, '#cfdccf'), (.5, '#fffef4')), kr.b.inputs['Base Color']); kr.b.inputs['Roughness'].default_value = .95
    kr.b.inputs['Emission Color'].default_value = rgb('#fffdf0'); kr.b.inputs['Emission Strength'].default_value = .10
    text('TAGE OHNE', cx, y - .0008, 2.095, .245, kr.m, extrude=.0012); text('REGEN', cx, y - .0008, 1.885, .245, kr.m, extrude=.0012)
    kisten([(cx + s * .47, y - .0008, 1.878, .2, .003, .012, 0, 0, 2 * s) for s in (-1, 1)], kr.m, 0)


tafel()


# ================================================================ Sprungbrett, Startbloecke
def sprungturm():
    """1-m-Brett, y 7, Brett ragt nach -x ueber das Becken"""
    b = lack('#2f86cf', '#b06a40', .2, .4); L = []
    for x, h in ((13.55, .93), (14.75, .93)):
        for s in (-1, 1):
            tube([(x + .0, 7 + s * .36, 0), (x, 7 + s * .30, h)], .045, b); cyl(x, 7 + s * .36, 0, .085, .018, b, bevel=.005)
        L += [(x, 7, h - .045, .1, .74, .07), (x, 7, .32, .05, .62, .05)]
    L += [(14.15, 7 + s * .30, .86, 1.5, .05, .07) for s in (-1, 1)]; kisten(L, b, .012)
    cyl(13.35, 7 - .33, .955, .055, .66, mat('#4b5666', .5, .4), rot=(90, 0, 0)).location = (13.35, 7, .955)                             # Rolle
    n = 26; V, F = [], []
    for i in range(n + 1):
        x = 15.35 - 4.45 * i / n; z = 1.03 - .05 * max(0, (13.35 - x) / 2.45) ** 2
        V += [(x, 6.74, z - .035), (x, 7.26, z - .035), (x, 7.26, z + .02), (x, 6.74, z + .02)]
        if i:
            q = 4 * (i - 1); F += [(q + j, q + (j + 1) % 4, q + 4 + (j + 1) % 4, q + 4 + j) for j in range(4)]
    F += [(0, 3, 2, 1), (4 * n, 4 * n + 1, 4 * n + 2, 4 * n + 3)]
    o = netz(V, F, lack('#ef4f43', '#c9ae84', .15, .5)); m = o.modifiers.new('b', 'BEVEL'); m.width, m.segments = .008, 2
    P = []
    for i in range(n + 1):
        x = 15.3 - 4.36 * i / n; z = 1.0515 - .05 * max(0, (13.35 - x) / 2.45) ** 2; P += [(x, 6.78, z), (x, 7.22, z)]
    netz(P, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], mat('#3fa7c9', .98, noise=.25, noise_scale=60, bump=.5))      # rauher Belag
    for i in (0, 1):
        x = 11.02 + i * .12; z = 1.053 - .05 * ((13.35 - x) / 2.45) ** 2; box(x, 7, z - .001, .05, .43, .003, ROT, 0)
    for s in (-1, 1):                                                                                                                  # Gelaender und Leiter
        tube([(13.3, 7 + s * .37, .9), (13.3, 7 + s * .40, 1.85), (13.42, 7 + s * .40, 1.98), (14.75, 7 + s * .40, 1.98), (15.25, 7 + s * .38, 1.9), (15.5, 7 + s * .33, 1.35), (15.98, 7 + s * .30, 0)], .024, CHROM)
        tube([(13.3, 7 + s * .40, 1.45), (15.44, 7 + s * .37, 1.45)], .016, CHROM); tube([(14.75, 7 + s * .37, .9), (14.75, 7 + s * .40, 1.98)], .02, CHROM)
    kisten([(15.93 - .115 * i - .0, 7, .2 + i * .26, .16, .6, .03) for i in range(4)], CHROM, .008)


sprungturm()


def startblock(nr):
    m = lack('#35b5ae', '#c9b48c', .2, .45); w = lack('#fbf1dc', '#c9ae84', .2, .5)
    prism([(-.27, 0), (.22, 0), (.27, .46), (-.27, .58)], .5, m, bevel=.03); o = box(0, 0, .52, .62, .58, .06, w, .02); o.rotation_euler.y = .2
    o = box(.0, 0, .565, .54, .5, .022, mat('#3a7fae', .95, noise=.25, noise_scale=50, bump=.4), .006); o.rotation_euler.y = .2
    for s in (-1, 1):
        text(str(nr), 0, s * .252, .29, .3, mat('#fff8e8', .6), rot=(90, 0, 0 if s < 0 else 180), extrude=.003)
    text(str(nr), .249, 0, .25, .28, mat('#fff8e8', .6), rot=(90, 0, 90), extrude=.012); text(str(nr), -.272, 0, .3, .3, mat('#fff8e8', .6), rot=(90, 0, -90), extrude=.003)
    for s in (-1, 1):
        tube([(.24, s * .2, .40), (.36, s * .2, .37), (.36, -s * 0 + s * .2, .37)], .014, CHROM)
    tube([(.36, -.2, .37), (.36, .2, .37)], .014, CHROM)


for i, y in enumerate((3.25, 5.75, 8.25, 10.75)):
    gruppe(lambda: startblock(i + 1), -BX - .36 - .3, y)

# ================================================================ Bademeisterstuhl (aus e11_strand), Dusche, Ringe, Baenke
_s = open(os.path.join(ROOT, 'sets', 'e11_strand.py')).read()
exec(compile(_s[_s.index('def stuhl():'):_s.index('SX, SY = ')], 'e11_strand.py', 'exec'))
gruppe(stuhl, -5.4, 13.6, 0, 5)


def ringstaender():
    tube([(0, 0, 0), (0, 0, 1.75)], .035, lack('#fff4df', '#b06a40', .3)); cyl(0, 0, 0, .13, .03, CHROM, bevel=.008)
    box(0, -.02, .82, .78, .035, .84, lack('#fff4df', '#c9ae84', .25), .03); rettungsring(0, -.075, 1.24, 'y', .27, .055)
    tube([(.2, -.08, 1.0), (.26, -.1, .75), (.1, -.09, .62), (.24, -.08, .52), (.12, -.08, .42)], .009, '#e9d9b4')


gruppe(ringstaender, 1.9, 13.3); gruppe(ringstaender, -16.2, 3.0, 0, 60); gruppe(ringstaender, 15.6, 11.2, 0, -62)


def dusche():
    p = fliesen('xz', '#ffd9a0', '#ffcf8c', '#fff6e4', .1, False); box(0, 0, 0, .34, .2, 2.15, p, .02); box(0, 0, 2.15, .42, .28, .06, lack(WEISS, '#c9ae84', .2), .015)
    tube([(0, -.1, 1.95), (0, -.32, 2.02), (0, -.42, 1.96)], .02, CHROM); cyl(0, -.44, 1.88, .1, .05, CHROM, r2=.03, bevel=.006)
    cyl(0, -.13, 1.1, .05, .04, CHROM, rot=(90, 0, 0)); box(0, -.155, 1.09, .16, .02, .03, CHROM, .006)
    box(0, -.5, -.02, 1.0, 1.0, .05, mat('#cfd6d2', .6, noise=.12), .02); cyl(0, -.5, .028, .09, .006, CHROM)


gruppe(dusche, -10.9, .2, .0, 0); gruppe(dusche, 11.6, 14.3, .0, 0)


def bank_(c1, c2):
    m = holz(c1, c2, 'x', alt=.25); kisten([(0, -.17 + i * .115, .43, 1.9, .1, .035, random.uniform(-.2, .2)) for i in range(4)] + [(0, .27 + i * .03, .56 + i * .14, 1.9, .03, .11, 0, -12) for i in range(3)], m, .01)
    for s in (-1, 1):
        g = lack('#4c5a66', '#a4532c', .3, .5); tube([(s * .72, -.2, 0), (s * .72, -.18, .42), (s * .72, .2, .42), (s * .72, .36, .98)], .022, g); tube([(s * .72, .22, .42), (s * .72, .34, 0)], .022, g)


for x, c, d in ((-10.6, '#e8604a', '#b8402e'), (-1.7, '#f2b437', '#c98a22'), (5.6, '#3f9fc9', '#2c7499'), (13.4, '#58b368', '#3d8a4c')):
    gruppe(lambda: bank_(c, d), x, 14.2, 0, random.uniform(-3, 3))


def eimer_(c):
    m = lack(c, '#a4532c', .25); cyl(0, 0, .12, .2, .55, m, r2=.23, bevel=.012); cyl(0, 0, .645, .215, .03, mat('#3b4048', .8)); ring(0, 0, .67, .23, .016, m, 'z'); tube([(0, .25, 0), (0, .25, .95)], .025, CHROM)


gruppe(lambda: eimer_('#f2b437'), 3.6, 14.3); gruppe(lambda: eimer_('#58b368'), -15.6, 14.1); gruppe(lambda: eimer_(ROT), -17.6, .2); gruppe(lambda: eimer_('#f2b437'), 12.2, .6)


# ================================================================ Laub, Baeume, Hecken
def blaetter(P, N, g, cols, seed=1):
    """viele kleine Blaetter an Punkten P mit Normalen N"""
    rng = np.random.default_rng(seed); n = len(P); nn = N + rng.normal(0, .5, (n, 3)); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9
    t = np.cross(nn, rng.normal(0, 1, (n, 3))); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9; b = np.cross(nn, t); s = g * rng.uniform(.6, 1.2, (n, 1))
    Q = np.stack([P - t * s * .75, P + b * s * .4 + nn * s * .12, P + t * s * .75, P - b * s * .4 + nn * s * .12], 1); c = rng.choice(len(cols), n)
    for j, f in enumerate(cols):
        i = c == j
        if i.any():
            roh(Q[i].reshape(-1, 3), np.arange(i.sum() * 4), mat(f, .82), 4, 'laub')


LAUB = je(('#5da63c', '#7cc050', '#3f8636', '#95cc58'), ('#9aa84a', '#b9ba58', '#758b40', '#bda24c'), ('#4fae44', '#74c850', '#348c3c', '#92da5e'))
KERN = je('#3f7a34', '#6f7a3a', '#33783a')


def kugelpunkte(rng, n):
    v = rng.normal(0, 1, (n, 3)); return v / np.linalg.norm(v, axis=1, keepdims=True)


def baum_(x, y, h=6., s=1.8, seed=0, dicht=1., cols=None, leaf=.17):
    r = random.Random(seed * 7 + 3); rng = np.random.default_rng(seed + 50); z0 = H_(x, y) - .05; st = mat('#8a6244', .95, noise=.4, noise_scale=7, bump=.8); g = h * .036
    P = [(x + r.uniform(-.02, .02) * i, y + r.uniform(-.02, .02) * i, z0 + h * .6 * i / 6) for i in range(7)]
    for a, b, r0, r1 in zip(P, P[1:], np.linspace(1.25, .72, 6), np.linspace(1.1, .62, 6)):
        o = cyl(0, 0, 0, g * r0, math.dist(a, b) * 1.06, st, r2=g * r1, seg=14); v = Vector(b) - Vector(a); o.location = (Vector(a) + Vector(b)) / 2; o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
    cyl(x, y, z0 - .1, g * 2.1, .35, st, r2=g * 1.2, seg=14)
    for a in (r.uniform(0, 2), r.uniform(2, 4), r.uniform(4, 6)):
        tube([(x, y, z0 + h * .42), (x + math.cos(a) * s * .35, y + math.sin(a) * s * .35, z0 + h * .58), (x + math.cos(a) * s * .8, y + math.sin(a) * s * .8, z0 + h * .70)], g * .42, st)
    B = [(x, y, z0 + h * .84, s * .78)]
    for i in range(9):
        a = i * .698 + r.uniform(-.25, .25); q = s * r.uniform(.62, .86); B.append((x + math.cos(a) * q, y + math.sin(a) * q, z0 + h * (.66 if i % 2 else .8) + r.uniform(-.2, .2), s * r.uniform(.42, .58)))
    B.append((x + r.uniform(-.2, .2), y, z0 + h * .84 + s * .62, s * .5)); Ps, Ns = [], []
    for a, b, c, q in B:
        if not DUERR or r.random() < .75:
            ball(a, b, c, q * .84, mat(KERN, .95, noise=.35, noise_scale=3), lumpy=.35, sub=3)
        n = int((520 if DUERR else 760) * dicht * (q / leaf) ** 2 / 28); v = kugelpunkte(rng, n); Ps.append(v * (q * rng.uniform(.78, 1.14, (n, 1))) + (a, b, c)); Ns.append(v)
    blaetter(np.concatenate(Ps), np.concatenate(Ns), leaf, cols or LAUB, seed)


def hecke_(x0, y0, x1, y1, h=1.6, t=.9, leaf=.10, per=70, seed=0):
    """geschnittene Hecke, leicht wellig, aus Blaettern um einen dunklen Kern"""
    L = math.dist((x0, y0), (x1, y1)); a = math.atan2(y1 - y0, x1 - x0); rng = np.random.default_rng(seed + 9); n = int(L * (2 * h + t) * per); u = rng.uniform(0, L, n); w = rng.uniform(0, 2 * h + t, n)
    beul = .10 * rau(u / 1.1, w / 1.1, 60 + seed) + .05 * rau(u * 2.1, w * 2.1, 61); hh = h + .12 * rau(u / 2.4, u * 0, 62 + seed)
    v = np.where(w < h, -t / 2 - beul, np.where(w < h + t, w - h - t / 2, t / 2 + beul)); z = np.where(w < h, w / h * hh, np.where(w < h + t, hh + beul, (w - h - t) / h * hh))
    nv = np.where(w < h, -1., np.where(w < h + t, 0., 1.)); nz = np.where((w >= h) & (w < h + t), 1., .15); c, s = math.cos(a), math.sin(a)
    X, Y = x0 + u * c - v * s, y0 + u * s + v * c; Z = hoehe(X, Y) + z
    blaetter(np.stack([X, Y, Z], 1), np.stack([-nv * s, nv * c, nz], 1), leaf, LAUB, seed + 3)
    k = max(1, int(L / 2.5)); kisten([(x0 + (i + .5) * L / k * c, y0 + (i + .5) * L / k * s, H_(x0 + (i + .5) * L / k * c, y0 + (i + .5) * L / k * s) - .1, L / k + .02, t * .86, h + .02, math.degrees(a)) for i in range(k)], mat(KERN, .95, noise=.35, noise_scale=3), .06)


hecke_(-29, 33.4, 29, 33.4, 1.9, 1.1, .13, 46, 1); hecke_(-28.6, 33, -28.6, -8, 1.8, 1.0, .13, 40, 2); hecke_(28.6, -17, 28.6, 33, 1.8, 1.0, .13, 40, 3)
for i, (x, y, h, s) in enumerate(((-23.5, 26.5, 7.2, 2.6), (-16.8, 30.8, 6.6, 2.3), (-6.2, 30.2, 6.0, 2.1), (3.2, 31.2, 7.0, 2.5), (17.6, 29.4, 6.8, 2.5), (24.4, 25, 7.4, 2.7), (25.2, 14.6, 6.4, 2.3), (24.8, 4.6, 7.0, 2.5), (-24.6, 15.5, 6.8, 2.4), (-24.2, 5.2, 6.4, 2.3), (-25, -4.5, 6.8, 2.4), (25.4, -4.4, 6.6, 2.4))):
    baum_(x, y, h, s, i, 1.0, None, .2)
for i, (x, y, h, s) in enumerate(((-34, 38, 8, 3.2), (-20, 41, 7, 2.8), (-1.5, 39.5, 6.6, 2.7), (11, 38.5, 7.4, 2.8), (22, 41, 8, 3.1), (34, 32, 8, 3.1), (36, 12, 8, 3.2), (35, -4, 7.4, 3.), (33, -12, 7.6, 3.1), (-36, 20, 8, 3.2), (-35, 2, 7.4, 3.))):
    baum_(x, y, h, s, 40 + i, .55, None, .3)


# ================================================================ Schirme, Handtuecher, Kleinkram
def stoff(c, durch=.35):
    """Markisenstoff: feines Gewebe, laesst Licht durch"""
    k = Knoten('stoff'); f = k.rauschen(90, 2); g = k.rauschen(1.6, 4, welt=False)
    q = k.mix(k.rampe(f, (.3, .16), (.6, 0.)), rgb(c), rgb(ton(c, .72))); q = k.mix(k.rampe(g, (.35, .16), (.6, 0.)), q, rgb(ton(c, .8)))
    if DUERR:
        q = k.mix(.32, q, rgb('#e6d3a4'))
    k.l(q, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .92; k.b.inputs['Specular IOR Level'].default_value = .15
    tr = k.n('BsdfTranslucent'); k.l(q, tr.inputs[0]); mi = k.n('MixShader'); mi.inputs[0].default_value = durch; out = k.t.nodes['Material Output']
    k.l(k.b.outputs[0], mi.inputs[1]); k.l(tr.outputs[0], mi.inputs[2]); k.l(mi.outputs[0], out.inputs[0]); return k.m


_st = {}
STF = lambda c: _st.setdefault(c, stoff(c))


def schirm(x, y, c1, c2, R=1.25, h=2.15, neig=(6, 8), dreh=0, zu=0., seed=0, z=None):
    """Sonnenschirm, 8 Bahnen, zu = 0 offen .. 1 geschlossen (dazwischen haengt er schlaff)"""
    def f():
        ph = random.Random(seed); n, m_ = 48, 7; V, F, I = [(0, 0, h + .02)], [], []
        for j in range(1, m_ + 1):
            q = j / m_
            for i in range(n):
                a = i / n * 6.2832; t = (i % 6) / 6; bauch = 4 * t * (1 - t); knick = ph.uniform(-.03, .03) * zu
                r = R * q * (1 - .80 * zu) * (1 - (.055 + .25 * zu) * bauch * q); fall = .46 * q ** 1.6 + zu * q * (1.0 * R + .12 * math.sin(a * 3 + seed)) - .035 * bauch * q * (1 - zu)
                V.append((math.cos(a) * r, math.sin(a) * r, h + .02 - fall + knick))
        for i in range(n):
            F.append((0, 1 + i, 1 + (i + 1) % n)); I.append((i // 6) % 2)
            for j in range(m_ - 1):
                F.append((1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n)); I.append((i // 6) % 2)
        g = len(V); u = 1 + (m_ - 1) * n
        for i in range(n):                                                 # Volant mit Bogen
            a, b, c = V[u + i]; t = (i % 6) / 6; V.append((a * 1.008, b * 1.008, c - .10 - .07 * math.sin(t * math.pi)))
        for i in range(n):
            F.append((u + i, g + i, g + (i + 1) % n, u + (i + 1) % n)); I.append(1 - (i // 6) % 2)
        netz(V, F, [STF(c1), STF(c2)], True, I, 'schirm')
        tube([(0, 0, -.25), (0, 0, h + .1)], .021, WL); ball(0, 0, h + .13, .035, mat(c1, .6), sub=2)
        if zu < .5:
            for i in range(8):
                a = i * .7854; k = (1 - .8 * zu); tube([(0, 0, h - .34), (math.cos(a) * R * .5 * k, math.sin(a) * R * .5 * k, h - .155 - zu * .5 * R)], .006, mat('#d9dce0', .4, .7))
    return gruppe(f, x, y, H_(x, y) if z is None else z, dreh, neig=neig)


def handtuch(x, y, rot, c1, c2, art=0, L=1.75, b=.85, seed=0, z=None):
    """liegt auf dem Boden, folgt ihm, mit Falten und Fransen"""
    a = math.radians(rot); nu, nv = 14, 30; V, F, I = [], [], []; r = random.Random(seed); e1, e2 = r.uniform(-.05, .05), r.uniform(-.06, .06)
    X, Y = [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            u, v = (i / nu - .5) * b, (j / nv - .5) * L; u += e1 * math.sin(v * 3 + seed); v += e2 * math.sin(u * 5 + seed); X.append(x + u * math.cos(a) - v * math.sin(a)); Y.append(y + u * math.sin(a) + v * math.cos(a))
    X, Y = np.array(X), np.array(Y); f = .022 * np.maximum(0, rau(X * 2.6, Y * 2.6, 70 + seed)) + .012 * np.maximum(0, np.sin(X * 9 + 3 * rau(X * 2, Y * 2, 71 + seed)))
    Z = (hoehe(X, Y) + .055 if z is None else X * 0 + z + .012) + f
    for j in range(nv):
        for i in range(nu):
            q = j * (nu + 1) + i; F.append((q, q + 1, q + nu + 2, q + nu + 1))
            I.append([(j // 3) % 2, int(j in (2, 3, 26, 27) or i in (0, 13)), (i // 2) % 2, int(((i - 6.5) / 4) ** 2 + ((j - 14.5) / 8) ** 2 < 1)][art])
    m = [mat(c, .98, noise=.14, noise_scale=45, bump=.35) for c in (c1, c2)]; o = netz(list(zip(X, Y, Z)), F, m, True, I, 'tuch'); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .016


def tasche(c, c2):
    box(0, 0, 0, .46, .2, .32, mat(c, .95, noise=.15, noise_scale=30, bump=.3), .07); box(0, -.10, .1, .46, .012, .07, mat(c2, .95), .004)
    for s in (-1, 1):
        tube([(-.13, s * .07, .3), (-.11, s * .08, .46), (0, s * .08, .52), (.11, s * .08, .46), (.13, s * .07, .3)], .012, mat(c2, .9))
    ball(.08, 0, .32, .09, mat(WEISS, .95, noise=.2, noise_scale=20), (1.3, .8, .7), lumpy=.3, sub=3)


def kuehlbox(c):
    box(0, 0, 0, .46, .3, .3, mat(c, .5), .035); box(0, 0, .3, .48, .32, .07, mat(WEISS, .5), .025); tube([(-.25, 0, .3), (-.25, -.0, .44), (.25, 0, .44), (.25, 0, .3)], .012, mat(WEISS, .5))


def wasserball(x, y, z, r=.19, luft=1.):
    me = ball(x, y, z + r * luft, r, mat(WEISS, .35), (1 + .25 * (1 - luft), 1 + .25 * (1 - luft), luft), sub=4)
    for c in (ROT, GELB, BLAU):
        me.data.materials.append(mat(c, .35))
    for p in me.data.polygons:
        a = math.atan2(p.center.y, p.center.x) + math.pi; k = int(a / (math.pi / 3)) % 6; p.material_index = (0, 1, 0, 2, 0, 3)[k] if abs(p.center.z) < r * .95 else 0
    me.rotation_euler = (.6, .5, random.random() * 6); return me


def schlappen(x, y, rot, c, c2, z=.004):
    def f():
        for s in (-1, 1):
            o = cyl(0, 0, 0, .5, .022, mat(c, .9, noise=.1, noise_scale=40), seg=28, bevel=.006); o.scale = (.095, .25, 1); o.location = (s * .065, s * .02, .011); o.rotation_euler.z = -s * .12
            tube([(s * .065 - .034, s * .02 + .01, .02), (s * .065 - .02, s * .02 + .05, .045), (s * .065, s * .02 + .085, .022), (s * .065 + .02, s * .02 + .05, .045), (s * .065 + .034, s * .02 + .01, .02)], .007, mat(c2, .7))
    gruppe(f, x, y, z, rot)


def schwimmring(x, y, z, c, c2, R=.33, r=.105, platt=1., neig=(0, 0), dreh=0):
    def f():
        for k in range(8):
            P = [(math.cos(a) * R, math.sin(a) * R, r * platt) for a in np.linspace(k * .7854, (k + 1) * .7854, 7)]; tube(P, r, mat((c, c2)[k % 2], .35))
        cyl(R, 0, r * 1.9, .012, .03, mat(WEISS, .5), seg=10)
    L = gruppe(f, x, y, z, dreh, neig=neig)
    if platt < 1:
        for o in L:
            o.matrix_basis = Matrix.Translation((0, 0, z)) @ Matrix.Diagonal((1, 1, platt, 1)) @ Matrix.Translation((0, 0, -z)) @ o.matrix_basis
    return L


_c = [(ROT, WEISS), (BLAU, WEISS), (GELB, ORANGE), (TUERK, WEISS), (ROSA, WEISS), (ORANGE, WEISS), (GRUEN, GELB), (BLAU, GELB), (ROT, GELB), ('#8f6fd0', WEISS)]
_S = [(-15.2, 17.2), (-8.4, 17.0), (-4.9, 18.4), (-1.6, 17.0), (1.5, 18.8), (4.4, 17.2), (13.6, 17.4), (16.8, 18.6), (-18.8, 20.6), (-6.4, 21.8), (-1.2, 22.4), (3.6, 22.6), (15.2, 23.2), (-15.4, 25.2), (-9.6, 26.4), (-2.6, 27), (4.4, 27.2), (10.2, 26.6), (19.8, 22.4), (20.2, 9.2), (21, 2.4), (-20.6, 8.2), (-21, .6), (20.6, 14.6), (-20.4, 13.4)]
for i, (x, y) in enumerate(_S):
    r_ = random.Random(i); a, b = _c[i % 10]
    if DUERR:
        if i in (1, 3, 5, 6, 8, 11, 14, 19):
            schirm(x, y, a, b, 1.2, 2.0, (r_.uniform(4, 13), r_.uniform(-14, 14)), r_.uniform(0, 45), (.62, .42, .7, .5, 1., .45, .8, .55)[(1, 3, 5, 6, 8, 11, 14, 19).index(i)], i)
        if i in (3, 11):
            handtuch(x + .9, y - .5, r_.uniform(-20, 20), '#d9b58a', '#f0e2c4', i % 4, seed=i)
        continue
    if FEUCHT and i % 3 == 1:
        schirm(x, y, a, b, 1.2, 2.1, (r_.uniform(-3, 3), r_.uniform(-4, 4)), 0, .96, i); continue
    schirm(x, y, a, b, r_.uniform(1.15, 1.45), r_.uniform(2.0, 2.3), (r_.uniform(-4, 12), r_.uniform(-12, 12)), r_.uniform(0, 45), 0, i)
    if FEUCHT:
        continue
    for k in range(1 + i % 2 + (i % 5 == 0)):
        c, d = _c[(i * 3 + k * 4 + 1) % 10]; handtuch(x - .75 + k * 1.15 + r_.uniform(-.1, .1), y - .35 - .5 * (k % 2), r_.uniform(-22, 22), c, d, (i + k) % 4, seed=i * 3 + k)
    if i % 2 == 0:
        gruppe(lambda: tasche(*_c[(i + 5) % 10]), x + .25, y + .75, H_(x, y + .7) + .03, r_.uniform(-40, 40))
    if i % 3 == 0:
        gruppe(lambda: kuehlbox(_c[(i + 2) % 10][0]), x - 1.5, y + .3, H_(x - 1.5, y) + .02, r_.uniform(-30, 30))
if VIEW == 'v':
    for i, (x, y) in enumerate(((-11.6, 16.3), (-6.6, 15.9), (.2, 16.1), (6.6, 16.3), (11.4, 16.4), (-13, 22.6), (7.2, 23.8), (-19.4, 17.2), (18.9, 16.6), (-3.6, 24.6), (19.2, 5.6), (-19, 4.4), (-19.4, -2.2), (22.6, -2))):
        c, d = _c[(i * 7 + 3) % 10]; handtuch(x, y, random.Random(i + 90).uniform(-50, 50), c, d, i % 4, seed=60 + i)
    wasserball(-3.2, 16.4, H_(-3.2, 16.4)); wasserball(8.9, 16.0, H_(8.9, 16)); wasserball(-6.9, .9, .0, .17)
    schwimmring(-10.2, 16.6, H_(-10.2, 16.6) + .03, ROSA, WEISS); schwimmring(9.6, .9, .02, GELB, ORANGE); schwimmring(-16.0, 1.2, .02, TUERK, WEISS)
    for x, y, a, c, d in ((-6.1, 1.25, 12, BLAU, GELB), (6.3, 1.32, -25, ROT, WEISS), (10.4, 1.2, 40, GRUEN, WEISS), (-7.3, 15.6, 100, ORANGE, BLAU), (-13.4, 1.1, -10, ROSA, WEISS)):
        schlappen(x, y, a, c, d, H_(x, y) + .04 if y > 15 else .004)
    for x, y, a, c, d in ((-7.4, -1.6, 14, ORANGE, WEISS), (9.8, -1.4, -12, BLAU, WEISS), (-11.8, -2.6, -70, GELB, ROT)):
        handtuch(x, y, a, c, d, 0, z=.0, seed=int(x) + 30)
if DUERR:                                                                 # am Grund: Laub, platter Ring, schlaffer Ball
    schwimmring(4.4, 6.6, max(WZ - .04, float(schlick(4.4, 6.6))), ROSA, WEISS, .36, .10, .55, dreh=20); wasserball(-1.8, 8.2, max(WZ - .05, float(schlick(-1.8, 8.2))), .2, .62); wasserball(-7.0, 16.2, H_(-7, 16.2), .19, .55)
    rng = np.random.default_rng(3); n = 620; X, Y = rng.uniform(-12.2, 12.2, n), 2.2 + 9.6 * rng.random(n) ** 1.5; blaetter(np.stack([X, Y, np.maximum(WZ, schlick(X, Y)) + .014], 1), np.tile((0, 0, 1.), (n, 1)) * 4, .06, ('#b98a3c', '#8f6f34', '#d2a548', '#9a5f30'), 5)
    n = 520; X, Y = rng.uniform(-19, 19, n), rng.uniform(-5.9, 1.4, n); ok = (np.abs(X - 1.4) > 6) | (rng.random(n) < .4); X, Y = X[ok], Y[ok]; blaetter(np.stack([X, Y, X * 0 + .014], 1), np.tile((0, 0, 1.), (len(X), 1)) * 4, .045, ('#b98a3c', '#8f6f34', '#d2a548', '#9a5f30'), 6)


# ================================================================ Kasse, Kiosk, Fahnen
def streifendach(w, d, h, c1, c2, n=7, volant=.16):
    """Zeltdach mit Streifen, Mitte im Ursprung, Unterkante z 0"""
    ec = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; V, F, I = [], [], []; m = 6
    for s in range(4):
        a, b = Vector(ec[s]), Vector(ec[(s + 1) % 4])
        for i in range(n):
            for j in range(m):
                P = []
                for u, t in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                    p = a.lerp(b, u / n) * (1 - t / m * .96); P.append((p.x, p.y, h * (t / m) ** 1.35))
                q = len(V); V += P; F.append((q, q + 1, q + 2, q + 3)); I.append(i % 2)
            nb = 5
            for j in range(nb):
                P = []
                for u, o in ((j, 0), (j + 1, 0), (j + 1, 1), (j, 1)):
                    p = a.lerp(b, (i + u / nb) / n); P.append((p.x * 1.004, p.y * 1.004, -(volant * (.6 + .4 * math.sin(u / nb * math.pi))) if o else .0))
                q = len(V); V += P; F.append((q + 3, q + 2, q + 1, q)); I.append(i % 2)
    o = netz(V, F, [STF(c1), STF(c2)], True, I, 'dach'); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02
    ball(0, 0, h + .04, .09, mat(GELB, .4), sub=3)


def leuchtglas(c='#8fc9dc'):
    return mat(c, .12, emit=.12)


def kasse():
    w = (holz('#ffd777', '#eab84a', 'z', alt=.2), holz('#fff0cf', '#ead6a8', 'z', alt=.2)); W, D, H = 2.7, 2.3, 2.45
    wand((-W / 2, -D / 2), (W / 2, -D / 2), .12, H, w, .15, .03, [(.45, 1.75, .98, 1.98)], .002, seed=2); wand((W / 2, -D / 2), (W / 2, D / 2), .12, H, w, .15, .03, [(.6, 1.7, 1.05, 1.95)], .002, seed=3)
    wand((-W / 2, D / 2), (-W / 2, -D / 2), .12, H, w, .15, .03, [(.6, 1.7, 1.05, 1.95)], .002, seed=4); wand((W / 2, D / 2), (-W / 2, D / 2), .12, H, w, .15, .03, (), .002, seed=5)
    box(0, 0, 0, W + .16, D + .16, .13, mat('#b9a48c', .9, noise=.2, noise_scale=5), .02); dunkelraum(-W / 2 + .1, W / 2 - .1, -D / 2 + .1, D / 2 - .1, .14, H - .05, '#8a6a48', '#5a4a48')
    kisten([(a * W / 2, b * D / 2, .1, .11, .11, H - .1) for a in (-1, 1) for b in (-1, 1)], WL, .012); x0 = -W / 2 + 1.1
    kisten([(x0, -D / 2 - .03, .9, 1.46, .06, .09), (x0, -D / 2 - .03, 1.97, 1.46, .06, .09)], WLx, .008); kisten([(x0 + s * .69, -D / 2 - .03, .95, .09, .06, 1.05) for s in (-1, 1)], WL, .008); kisten([(x0, -D / 2 - .16, .93, 1.6, .34, .045)], HZx, .012)
    o = box(x0, -D / 2 + .03, 1.25, 1.28, .012, .72, leuchtglas(), 0); box(x0 + .1, -D / 2 - .16, .975, .2, .14, .09, mat('#4a5a68', .5, .3), .015); cyl(x0 - .42, -D / 2 - .18, .975, .055, .13, mat('#ff8a5c', .5), r2=.065)
    for k in range(5):
        a = k * 1.257; tube([(x0 - .42, -D / 2 - .18, 1.08), (x0 - .42 + .06 * math.cos(a), -D / 2 - .18 + .05 * math.sin(a), 1.28)], .004, '#4d9a3a'); ball(x0 - .42 + .06 * math.cos(a), -D / 2 - .18 + .05 * math.sin(a), 1.29, .032, mat((ROSA, GELB, WEISS)[k % 3], .8), sub=2)
    text('KASSE', 0, -D / 2 - .12, 2.29, .34, mat('#fff8e8', .6), extrude=.012); box(0, -D / 2 - .07, 2.09, 1.7, .07, .42, lack('#e8513f', '#c9ae84', .2, .5), .05)
    box(.85, -D / 2 - .03, 1.15, .52, .03, .74, HZx, .01); box(.85, -D / 2 - .05, 1.19, .44, .012, .66, mat('#2f5d50', .85), .004)
    for i, (z, L) in enumerate(((1.74, .3), (1.62, .24), (1.5, .33), (1.38, .2), (1.27, .28))):
        box(.67 + L / 2, -D / 2 - .058, z, L, .003, .028 if i else .05, mat('#f3f2e2', .9), 0)
    L = gruppe(lambda: streifendach(W + .9, D + .9, 1.15, ROT, WEISS, 9), 0, 0, H + .1)
    fahne(0, 0, H + 1.95, .8, .5, GELB, 15, .06, ROT); tube([(0, 0, H + 1.2), (0, 0, H + 1.97)], .018, WL)


gruppe(kasse, -12.5, 19.5, H_(-12.5, 19.5) - .03, 14)
# Drehkreuz und Gitter neben der Kasse
gruppe(lambda: ([tube([(x, 0, 0), (x, 0, 1.05)], .03, CHROM) for x in (0, 1.1)], [tube([(0, 0, z), (.55, -.0, z - .08)], .02, CHROM) for z in (.95, .6)], [tube([(1.1 + i * .16, 0, .12), (1.1 + i * .16, 0, 1.0)], .012, lack('#2f86cf', k_=.2)) for i in range(20)], [tube([(1.1, 0, z), (4.2, 0, z)], .02, lack('#2f86cf', k_=.2)) for z in (.12, 1.02)]), -10.6, 19.3, H_(-10.6, 19.3), 14)


def kiosk():
    w = (holz('#58bcb4', '#3f9a92', 'z', alt=.2), holz('#7fd0c6', '#5fb3a8', 'z', alt=.2)); W, D, H = 4.4, 2.6, 2.7
    wand((-W / 2, -D / 2), (W / 2, -D / 2), .12, H, w, .16, .03, [(.35, 3.2, 1.0, 2.15)], .002, seed=12); wand((W / 2, -D / 2), (W / 2, D / 2), .12, H, w, .16, .03, (), .002, seed=13); wand((-W / 2, D / 2), (-W / 2, -D / 2), .12, H, w, .16, .03, [(.7, 1.7, 1.1, 2.0)], .002, seed=14); wand((W / 2, D / 2), (-W / 2, D / 2), .12, H, w, .16, .03, (), .002, seed=15)
    box(0, 0, 0, W + .16, D + .16, .13, mat('#b9a48c', .9, noise=.2, noise_scale=5), .02); dunkelraum(-W / 2 + .1, W / 2 - .1, -D / 2 + .1, D / 2 - .1, .14, H - .05, '#9a7a54', '#7a5a4a')
    kisten([(a * W / 2, b * D / 2, .1, .12, .12, H - .1) for a in (-1, 1) for b in (-1, 1)], WL, .012); xm = -W / 2 + 1.775
    kisten([(xm, -D / 2 - .24, .95, 3.1, .56, .06)], HZx, .015); kisten([(xm + s * 1.35, -D / 2 - .3, .55, .06, .4, .42) for s in (-1, 1)], WL, .01)
    kisten([(xm, D / 2 - .32, 1.3, 3.0, .3, .04), (xm, D / 2 - .32, 1.72, 3.0, .3, .04)], HZx, .008)                                    # Regale innen
    r = random.Random(2)
    for z in (1.34, 1.76):
        for i in range(15):
            cyl(xm - 1.38 + i * .195, D / 2 - .34, z, .045, r.uniform(.14, .27), mat(r.choice((ROT, GELB, GRUEN, ORANGE, BLAU, ROSA)), .4), r2=.03, seg=14)
    for i, c in enumerate((ROT, GELB, WEISS)):                                                                                          # Ketchup, Senf, Majo
        cyl(xm - .9 + i * .13, -D / 2 - .3, 1.01, .04, .17, mat(c, .4), bevel=.01, seg=20); cyl(xm - .9 + i * .13, -D / 2 - .3, 1.18, .02, .05, mat(c, .4), r2=.005, seg=12)
    box(xm + .8, -D / 2 - .28, 1.01, .5, .34, .26, mat('#d9e2e6', .25, .6), .03); box(xm + .1, -D / 2 - .3, 1.01, .34, .24, .05, mat('#d9a05c', .9), .02)
    for i in range(9):                                                                                                                  # Markise
        x0, x1 = xm - 1.62 + i * .36, xm - 1.62 + (i + 1) * .36; V = [(x, -D / 2 - .02 - 1.15 * t, 2.52 - .55 * t - .06 * math.sin(t * 3.14)) for t in np.linspace(0, 1, 7) for x in (x0, x1)]; F = [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(6)]
        V += [((x0 + (x1 - x0) * q), -D / 2 - 1.175, 1.97 - (.10 + .08 * math.sin(q * math.pi))) for q in np.linspace(0, 1, 6)]; V += [((x0 + (x1 - x0) * q), -D / 2 - 1.17, 1.97) for q in np.linspace(0, 1, 6)]; F += [(14 + j, 15 + j, 21 + j, 20 + j) for j in range(5)]
        o = netz(V, F, STF((GELB, WEISS)[i % 2]), True); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .012
    for s in (-1, 1):
        tube([(xm + s * 1.6, -D / 2 - .03, 1.85), (xm + s * 1.6, -D / 2 - 1.14, 1.98)], .016, CHROM)
    kisten([(0, 0, H, W + .7, D + .8, .14, 0, 1.5)], holz('#fff6e4', '#e6dac0', 'x'), .02); box(.0, -.1, H + .14, W + .5, D + .5, .04, mat('#d9694c', .9, noise=.2, noise_scale=6), .01)
    box(.0, -D / 2 - .34, H + .0, 2.6, .08, .66, lack('#ef4f43', '#c9ae84', .2, .5), .08); text('KIOSK', 0, -D / 2 - .395, H + .33, .5, mat('#fff8e8', .6), extrude=.015)
    box(1.65, -D / 2 - .035, 1.0, .72, .04, 1.2, HZz, .012); box(1.65, -D / 2 - .06, 1.05, .63, .014, 1.1, mat('#2f5d50', .85), .004)
    for i in range(7):
        box(1.42 + .13, -D / 2 - .07, 2.0 - i * .125, .22 + .05 * (i * 7 % 4), .004, .035, mat(('#f3f2e2', '#ffd98a')[i == 0], .9), 0); box(1.87, -D / 2 - .07, 2.0 - i * .125, .08, .004, .035, mat('#f3f2e2', .9), 0)
    # Riesentuete auf dem Dach
    prism([(-.36, 0), (.36, 0), (.5, .85), (-.5, .85)], .5, lack('#ef4f43', '#c9ae84', .15, .55), (1.45, 0, H + .16), bevel=.03); box(1.45, -.27, H + .42, .5, .03, .3, mat(WEISS, .6), .05)
    r = random.Random(8); kisten([(1.45 + r.uniform(-.36, .36), r.uniform(-.16, .16), H + .8, .1, .1, r.uniform(.35, .7), r.uniform(-9, 9), r.uniform(-10, 10), r.uniform(-14, 14)) for _ in range(22)], mat('#ffcb52', .7, noise=.18, noise_scale=6), .015)


gruppe(kiosk, 9.5, 19.5, H_(9.5, 19.5) - .03, -10)


def stehtisch():
    cyl(0, 0, 0, .25, .03, CHROM, bevel=.008); cyl(0, 0, .03, .03, 1.03, CHROM); cyl(0, 0, 1.06, .38, .035, mat('#f6ead2', .6, noise=.1), bevel=.012)


for x, y in ((6.6, 17.6), (12.6, 16.9)):
    gruppe(stehtisch, x, y, H_(x, y)); schirm(x, y, TUERK, WEISS, 1.0, 2.25, (2, -3), 10, .75 if DUERR else 0, 5)
_w = (ROT, GELB, BLAU, WEISS, GRUEN, ORANGE)
_m = [(-16.6, 15.6), (-9.2, 15.5), (-2.0, 15.6), (5.2, 15.5), (12.6, 15.5), (18.6, 15.6)]
for i, (x, y) in enumerate(_m):
    z = H_(x, y); tube([(x, y, z - .2), (x, y, z + 4.6)], .04, WL); ball(x, y, z + 4.65, .07, mat(GELB, .4), sub=3); fahne(x + .04, y, z + 4.5, 1.15, .7, (TUERK, ORANGE, ROSA)[i % 3], 18 if not DUERR else -70, .10, (GELB, WEISS, GELB)[i % 3])
for (a, b), (c, d) in zip(_m, _m[1:]):
    wimpel((a, b, H_(a, b) + 3.7), (c, d, H_(c, d) + 3.7), _w, .55 if not DUERR else .8, .40, .27)


# ---------- Blumenkuebel ----------
def kuebel(cols, b=1.2):
    box(0, 0, 0, b, .45, .42, holz('#c98a52', '#96602f', 'x'), .02); r = random.Random(int(b * 100)); P = [(r.uniform(-b * .45, b * .45), r.uniform(-.16, .16), .40 + r.uniform(0, .16)) for _ in range(9)]
    rng = np.random.default_rng(3); v = kugelpunkte(rng, 420); i = rng.integers(0, 9, 420); blaetter(np.array(P)[i] + v * .15 * rng.uniform(.6, 1.2, (420, 1)), v, .07, LAUB, 2)
    if not DUERR:
        for _ in range(46):
            p = r.choice(P); a, e = r.uniform(0, 6.28), r.uniform(.2, 1.4); ball(p[0] + math.cos(a) * math.cos(e) * .19, p[1] + math.sin(a) * math.cos(e) * .19, p[2] + math.sin(e) * .19, r.uniform(.026, .042), mat(r.choice(cols), .8), (1, 1, .7), sub=2)


for x, y, a, c in ((-13.6, 14.4, 0, (ROT, ROSA, WEISS)), (-7.7, 14.4, 0, (GELB, ORANGE, WEISS)), (8.6, 14.4, 0, (ROSA, '#b98cf0', WEISS)), (-16.4, 6.8, 90, (ROT, GELB)), (16.5, 3.4, 90, (ORANGE, ROSA))):
    gruppe(lambda: kuebel(c), x, y, 0, a)
if not DUERR:                                                              # Gaensebluemchen auf der Wiese
    r = random.Random(3); P = [(r.uniform(-26, 26), 15.3 + 12 * r.random() ** 1.6) for _ in range(420)]; V = []
    for j, c in enumerate(('#ffffff', '#ffd23e')):
        Q = [p for i, p in enumerate(P) if (i % 4 == 0) == bool(j)]; blaetter(np.array([(x, y, H_(x, y) + .09) for x, y in Q for _ in range(3)]), np.tile((0, -.4, 2.5), (3 * len(Q), 1)), .05, (c,), j)

# ================================================================ Stadt und Himmel
g9.fein()
WD = [('#f6dfb2', '#c65a3a'), ('#ffd98a', '#a8482f'), ('#c9d3f0', '#8f4a5a'), ('#a9d8d0', '#b3533a'), ('#f2b98a', '#a8482f'), ('#f3c6c0', '#7f4a3a')]
for i, (x, y) in enumerate(((-38, 46), (-29, 50), (-20.5, 47), (-12, 51), (-3.5, 47.5), (5, 52), (13.5, 47), (22, 51), (31, 46), (41, 40), (45, 27), (47, 14), (46, 1), (48, -10), (-46, 32), (-48, 18), (-47, 5), (-24, 60), (-8, 62), (9, 63), (26, 62))):
    g9.haus(x, y, math.degrees(math.atan2(-x, y)) * .75 + (14 if i % 2 else -12), 7, 6, 4.9 + i % 3 * .5, *WD[i % 6], H_(x, y) - .4, cols=3, shutters=('#3f8f88', '#e8705a', '#fff3dc')[i % 3], timber=i % 4 == 1)


def kirche():
    w = mat('#f7ecd2', .9, noise=.08, noise_scale=1.4); box(0, 0, 0, 4.2, 4.2, 13, w, .05); box(5.6, .4, 0, 9, 6.2, 6.4, w, .05); prism([(-3.5, 0), (3.5, 0), (0, 3.6)], 9.2, mat('#a8482f', .9, noise=.25, noise_scale=5, bump=.4), (5.6, .4, 6.4), (0, 0, 90))
    cyl(0, 0, 13, 3.0, 7.5, mat('#4f8f86', .7, noise=.2, noise_scale=2), r2=.05, seg=8, smooth=False).rotation_euler.z = math.pi / 8; ball(0, 0, 20.6, .28, mat('#e8b83a', .3, .8), sub=3)
    for a in (0, 90):
        q = math.radians(a); x, y = math.sin(q) * 2.13, -math.cos(q) * 2.13; box(x, y, 9.6, 1.0, .08, 2.2, mat('#4a4350', .8), .02, a); cyl(x * -1 if a else x, y, 8.0, .8, .06, mat('#fbf4e0', .6), rot=(90, 0, a)); 
for q in [0]:
    gruppe(kirche, 17.5, 74, H_(17.5, 74) - .5, 12)
for i in range(46):                                                       # Baumgruppen auf den Huegeln
    r = random.Random(i); a, d = math.radians(r.uniform(-20, 200)), r.uniform(80, 210); x, y = math.cos(a) * d, 8 + math.sin(a) * d; s = r.uniform(2, 4.2); ball(x, y, H_(x, y) + s * .7, s, mat(r.choice(je(('#5fa04a', '#4c8f44', '#78b055'), ('#a59a50', '#8f8a48', '#b8a558'), ('#4fa048', '#3f8f44', '#6ab552'))), .95, noise=.3, noise_scale=1.2), (1, 1, 1.15), lumpy=.35, sub=3)



def haufenwolken(liste, hell, dunkel, e):
    """bauschige Haufenwolken: unten flach und bläulich, oben rund und hell"""
    k = Knoten('wolke'); n = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Normal'], n.inputs[0]); c = k.rampe(k.r('ADD', k.r('MULTIPLY', n.outputs[2], .5), .5), (.25, dunkel), (.75, hell))
    k.b.inputs['Base Color'].default_value = (.16, .17, .2, 1); k.b.inputs['Roughness'].default_value = 1; k.b.inputs['Specular IOR Level'].default_value = 0; k.l(c, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = e
    for j, (w, d, z, s) in enumerate(liste):
        r = random.Random(j + 5); a = math.radians(w); cx, cy = math.cos(a) * d, math.sin(a) * d
        for i in range(16):
            u = r.uniform(-1, 1) if i > 6 else (i - 3) / 3.2; h = (1 - u * u); q = s * (.30 + .42 * h) * r.uniform(.75, 1.15)
            zz = z + (r.uniform(.0, .85) * h * s if i > 6 else 0) + q * .42; v = r.uniform(-.3, .3) * s
            o = ball(cx + math.sin(a) * u * s * 1.7 + math.cos(a) * v, cy - math.cos(a) * u * s * 1.7 + math.sin(a) * v, zz, q, k.m, (1, 1, .82), lumpy=.22, sub=4)


if VIEW == 'v':
    ZUR = sonne(-128, 54, 4.7, '#ffeccb', .6); himmel([(0, '#dff3ff'), (.10, '#aadcfb'), (.45, '#4fa9ee'), (1, '#3585da')], .72, ZUR, '#fff2c8', 40, .5); EX = -.16
    haufenwolken([(116, 190, 54, 11), (80, 210, 70, 12), (50, 190, 48, 9), (150, 190, 56, 11), (18, 190, 58, 11)], '#ffffff', '#c4dcf0', .92); nebel('#cfe8f4', .0022, 2, 60, 35, .4)
elif VIEW == 'k':
    ZUR = sonne(-122, 58, 5.0, '#ffe0ac', .5); himmel([(0, '#fbeecb'), (.10, '#e2e6d4'), (.4, '#8fc3e2'), (1, '#5b9fd4')], .70, ZUR, '#fff0c0', 14, .7); EX = -.20
    nebel('#f2e0b4', .0034, 2, 50, 28, .45)
else:
    ZUR = sonne(-140, 40, 3.0, '#ffe9cc', 5.); himmel([(0, '#eef2ee'), (.10, '#cfe4ee'), (.4, '#8dbfe4'), (1, '#6ba5d8')], 1.0, ZUR, '#fff4dc', 5, .6); EX = -.10
    haufenwolken([(122, 180, 42, 14), (99, 200, 54, 16), (68, 190, 44, 15), (42, 180, 56, 13), (157, 180, 48, 14), (16, 170, 42, 13), (84, 190, 86, 15)], '#f7f3ec', '#a9b9cc', .88); nebel('#dfe9ea', .0042, 2, 45, 22, .5)
for o in bpy.data.objects:                                                 # Wolken werfen kein Licht zurueck
    if o.type == 'MESH' and o.location.length > 150:
        o.visible_shadow = o.visible_diffuse = False
camera(*{'v': ((1.5, -9.5, 6.4), (-.4, 7, .2), 24), 'k': ((-1.0, -4.2, 2.3), (0, 7, .1), 24), 'n': ((1.0, -5.2, 1.9), (-.4, 7, .6), 24)}[VIEW])
ANK = {'tafel': (-3.2, .6, 0), 'schreiber': (-2.2, 0, 0), 'sommer': (-2.0, -.2, 0), 'wieland': (3.0, .2, 0), 'streit2': (1.6, -.1, 0), 'streit3': (.6, -.4, 0), 'kindrand': (5, 1.8, 0), 'pfiff': (3.4, .6, 0), 'becken': (0, 7, WZ), 'brett': (11.2, 7, 1.02), 'stuhl': (-5.4, 13.6, 1.62), 'kasse': (-12.5, 17.8, .1), 'kiosk': (9.2, 17.4, .1)}
render('e17_freibad', VIEW, ANK, exposure=EX)
