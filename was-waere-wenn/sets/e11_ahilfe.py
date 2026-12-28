"""Folge 11, Aussenkulissen: gemeinsame Helfer (e11_wueste, e11_strand, e11_eis, e11_leuchtturm, e11_schild, e11_wagen). Keine eigene Kulisse.
  gelaende(fn, m, ...)      Boden oder Meer als Polarnetz: nah fein, bis zum Horizont; fn(x, y) -> Hoehe (numpy), farbe(x, y, z) -> (n, 3) sRGB 0..1
  kisten([...], m)          viele Bretter/Kloetze als ein Netz, jedes mit eigenem Farbton (holz())
  wand(a, b, z0, z1, ...)   Bretterwand mit Loechern (Tuer, Fenster)
  nebel(...)                Dunst in alle Materialien (Abstand + Hoehe)
  fahrten(name, D)          wie e7_g2hilfe.fahrten. Probe mit Testfiguren: E11_PROBE=<ordner> python3 sets/<name>.py --fahrt alle [--view a]
                            -> <ordner>/<name>_<id>_<nr>.png und ein Bogen <ordner>/<name>_<ansicht>.jpg; E11_BILDER=alle|enden|mitte
Testfiguren: (x, y, z, hoehe, blick, farbe[, sitzhoehe]);  Testtuer: ('tuer', x, y, z, blick, farbe, fluegel)"""
import bpy, bmesh, math, os, random, sys
import numpy as np
from mathutils import Matrix, Vector
import bl
from bl import *

TB, TH = 1.0, 2.07                                                      # Loch fuer die Tuer (Blatt .86 x 2.0, Rahmen .07)


# ---------- Zahlen ----------
def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


_perm = np.random.default_rng(77).permutation(4096)
_grad = np.random.default_rng(78).uniform(0, 6.2832, 4096)


def rau(x, y, s=0):
    """Glattes Rauschen -1..1 (numpy), s = Nummer."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    xf, yf = x - xi, y - yi

    def g(i, j):
        a = _grad[_perm[(_perm[(xi + i) & 4095] + yi + j + s * 131) & 4095]]
        return np.cos(a) * (xf - i) + np.sin(a) * (yf - j)
    u, v = xf ** 3 * (xf * (xf * 6 - 15) + 10), yf ** 3 * (yf * (yf * 6 - 15) + 10)
    return 1.5 * ((g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v)


def fbm(x, y, s=0, okt=4):
    return sum(rau(np.asarray(x) * 2 ** i, np.asarray(y) * 2 ** i, s + i) * .5 ** i for i in range(okt))


def hexf(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def misch(a, b, k):
    k = np.asarray(k)[..., None]
    return np.asarray(a) * (1 - k) + np.asarray(b) * k


def ton(c, k):
    return '#%02x%02x%02x' % tuple(int(max(0, min(255, v * 255 * k))) for v in hexf(c))


# ---------- Netze ----------
def netz(V, F, m=None, smooth=False, idx=None, name='n'):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in V], [], F)
    for q in (m if isinstance(m, (list, tuple)) else [m] if m else []):
        me.materials.append(M(q))
    if idx is not None:
        me.polygons.foreach_set('material_index', idx)
    if smooth:
        me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def roh(V, F, m, k, name='v', smooth=False):
    """Schnelles Netz: V (n, 3), F (m, k) Indizes."""
    V, F = np.asarray(V, 'f4').reshape(-1, 3), np.asarray(F, 'i4').reshape(-1, k)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype='i4'))
    me.update(calc_edges=True)
    if smooth:
        me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    me.materials.append(M(m))
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def farbe(o, C, name='f'):
    """Farbe je Punkt (sRGB 0..1) als Attribut."""
    C = np.clip(np.asarray(C, float), 0, 1)
    L = np.where(C <= .04045, C / 12.92, ((C + .055) / 1.055) ** 2.4)
    a = o.data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT')
    a.data.foreach_set('color', np.concatenate([L, np.ones((len(L), 1))], 1).astype('f4').ravel())
    return o


def gelaende(fn, m, farb=None, mitte=(0, 0), r1=900, nr=230, na=480, r0=.12, hoch=1.0, von=0., name='boden'):
    """Polarnetz um "mitte", Ringe werden nach aussen gleichmaessig groesser (Zelle ~ Bogenstueck, hoch>1 = innen feiner)."""
    R = von + r0 * np.exp(np.linspace(0, math.log(r1 / r0), nr) ** 1.0) if hoch == 1 else von + np.geomspace(r0, r1, nr)
    a = np.linspace(0, 2 * math.pi, na, endpoint=False)
    X = np.concatenate([[mitte[0]], (mitte[0] + R[:, None] * np.cos(a)).ravel()])
    Y = np.concatenate([[mitte[1]], (mitte[1] + R[:, None] * np.sin(a)).ravel()])
    Z = fn(X, Y)
    i = np.arange(na); j = (i + 1) % na
    F = np.concatenate([np.stack([1 + k * na + i, 1 + (k + 1) * na + i, 1 + (k + 1) * na + j, 1 + k * na + j], 1) for k in range(nr - 1)])
    o = roh(np.stack([X, Y, Z], 1), F, m, 4, name, True)
    if farb:
        farbe(o, farb(X, Y, Z))
    netz([(X[0], Y[0], Z[0])] + [(X[1 + q], Y[1 + q], Z[1 + q]) for q in i], [(0, 1 + q, 1 + (q + 1) % na) for q in range(na)], m, True) if farb is None else farbe(netz([(X[0], Y[0], Z[0])] + [(X[1 + q], Y[1 + q], Z[1 + q]) for q in i], [(0, 1 + q, 1 + (q + 1) % na) for q in range(na)], m, True), farb(X[:na + 1], Y[:na + 1], Z[:na + 1]))
    return o


def neu(fn, *a, **k):
    alt = set(bpy.data.objects.keys())
    fn(*a, **k)
    return [o for o in bpy.data.objects if o.name not in alt]


def gruppe(fn, x=0, y=0, z=0, rot=0, s=1.0, neig=(0, 0)):
    """fn() baut im Ursprung (Vorderseite -y), danach gemeinsam kippen (neig: um x, um y), drehen, skalieren, verschieben."""
    L = neu(fn)
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Rotation(math.radians(neig[0]), 4, 'X') @ Matrix.Rotation(math.radians(neig[1]), 4, 'Y') @ Matrix.Scale(s, 4)
    for o in L:
        if o.parent is None:
            o.matrix_basis = T @ o.matrix_basis
    return L


# ---------- Materialien ----------
class Knoten:
    """Kleiner Helfer fuer eigene Materialien."""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True
        s.t = s.m.node_tree; s.b = s.t.nodes.get('Principled BSDF')

    def n(s, art, **k):
        q = s.t.nodes.new('ShaderNode' + art)
        for a, v in k.items():
            setattr(q, a, v)
        return q

    def l(s, a, b):
        s.t.links.new(a, b)

    def r(s, op, a, b=0., klemm=False):
        q = s.n('Math', operation=op, use_clamp=klemm)
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                q.inputs[i].default_value = v
            else:
                s.l(v, q.inputs[i])
        return q.outputs[0]

    def mix(s, f, a, b, art='MIX'):
        q = s.n('Mix', data_type='RGBA', blend_type=art)
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (int, float, tuple)):
                q.inputs[i].default_value = v
            else:
                s.l(v, q.inputs[i])
        return q.outputs[2]

    def rauschen(s, scale, detail=4, streck=(1, 1, 1), rot=(0, 0, 0), welt=True, plus=None):
        v = s.n('NewGeometry').outputs['Position'] if welt else s.n('TexCoord').outputs['Object']
        mp = s.n('Mapping'); mp.inputs['Scale'].default_value = streck; mp.inputs['Rotation'].default_value = rot
        s.l(v, mp.inputs['Vector'])
        if plus is not None:
            s.l(plus, mp.inputs['Location'])
        q = s.n('TexNoise'); q.inputs['Scale'].default_value = scale; q.inputs['Detail'].default_value = detail
        s.l(mp.outputs[0], q.inputs['Vector'])
        return q.outputs[0]

    def rampe(s, f, *st):
        r = s.n('ValToRGB'); e = r.color_ramp.elements
        while len(e) < len(st):
            e.new(.5)
        for q, (p, c) in zip(e, st):
            q.position = p
        for q, (p, c) in zip(e, st):
            q.color = rgb(c) if isinstance(c, str) else (c, c, c, 1)
        s.l(f, r.inputs[0])
        return r.outputs[0]


_eig = {}


def _merk(fn):
    def g(*a, **k):
        key = (fn.__name__, a, tuple(sorted(k.items())), id(bpy.context.scene))
        if key not in _eig:
            _eig[key] = fn(*a, **k)
        return _eig[key]
    return g


@_merk
def holz(c, c2=None, achse='z', rough=.85, alt=.35):
    """Holz mit Maserung laengs "achse"; jedes Brett aus kisten() bekommt ueber das Attribut ton eigene Helligkeit. alt = Verwitterung."""
    k = Knoten('holz'); at = k.n('Attribute', attribute_name='ton')
    st = {'x': (.7, 9, 9), 'y': (9, .7, 9), 'z': (9, 9, .7)}[achse]
    ver = k.n('CombineXYZ'); k.l(k.r('MULTIPLY', at.outputs['Fac'], 37.), ver.inputs[0]); k.l(k.r('MULTIPLY', at.outputs['Fac'], 91.), ver.inputs[2])
    f = k.rauschen(2.2, 6, st, welt=False, plus=ver.outputs[0])
    col = k.rampe(f, (.32, ton(c2 or c, .62 if not c2 else 1)), (.5, ton(c, .9)), (.68, c))
    astl = k.rauschen(1.1, 2, (1, 1, 1), welt=False, plus=ver.outputs[0])
    col = k.mix(k.r('MULTIPLY', k.rampe(astl, (.55, 0.), (.75, 1.)), alt), col, rgb(ton(c, .55)))
    hell = k.r('ADD', k.r('MULTIPLY', at.outputs['Fac'], .42), .72)
    cv = k.n('CombineColor'); [k.l(hell, cv.inputs[i]) for i in range(3)]
    col = k.mix(1., col, cv.outputs[0], 'MULTIPLY')
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = rough
    bp = k.n('Bump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .01
    k.l(f, bp.inputs['Height']); k.l(bp.outputs[0], k.b.inputs['Normal'])
    return k.m


@_merk
def lack(c, rost='#a4532c', k_=.5, rough=.55, metal=0., scale=2.5, fein=.12):
    """Gestrichenes Blech oder Putz mit Gebrauchsspuren: Schmutzverlauf und Roststellen (k_ = wie viel, 0..1)."""
    k = Knoten('lack')
    f = k.rauschen(scale, 7); g = k.rauschen(scale * .4, 3)
    col = k.mix(k.r('MULTIPLY', k.rampe(g, (.35, 1.), (.65, 0.)), fein * 2), rgb(c), rgb(ton(c, .72)))
    a = .72 - .24 * k_
    s = k.rampe(f, (a, 0.), (min(.99, a + .05), 1.))
    col = k.mix(s, col, rgb(rost)) if k_ > 0 else col
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = rough; k.b.inputs['Metallic'].default_value = metal
    return k.m


@_merk
def punktfarbe(rough=.9, noise=.1, scale=2., bump=0., bscale=6., emit=0., riffel=None, spec=.5, attr='f', nass=None):
    """Farbe aus dem Punktattribut, dazu Rauschen; riffel = (Wellenlaenge m, Winkel, Staerke, Reichweite m): Sandriffel als Relief."""
    k = Knoten('pf'); a = k.n('Attribute', attribute_name=attr).outputs['Color']
    if noise:
        f = k.rauschen(scale, 5)
        a = k.mix(k.rampe(f, (.3, noise), (.7, 0.)), a, (0., 0., 0., 1.))
    h, nr = None, None
    if riffel:
        wl, w, st, weit = riffel
        g = k.n('NewGeometry').outputs['Position']; mp = k.n('Mapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(w)); mp.inputs['Scale'].default_value = (1, .3, 0); k.l(g, mp.inputs['Vector'])
        wv = k.n('TexWave'); wv.inputs['Scale'].default_value = .314 / wl; wv.inputs['Distortion'].default_value = 7.; wv.inputs['Detail'].default_value = 1.; wv.inputs['Detail Scale'].default_value = .35 / wl * .12
        k.l(mp.outputs[0], wv.inputs['Vector'])
        d = k.n('CameraData').outputs['View Distance']
        nah = k.r('POWER', 2.718, k.r('MULTIPLY', d, -1. / weit))
        fl = k.rampe(k.rauschen(.09, 2), (.38, .25), (.62, 1.))
        nah = k.r('MULTIPLY', nah, fl)
        bp = k.n('Bump'); bp.inputs['Distance'].default_value = .035; k.l(k.r('MULTIPLY', nah, st), bp.inputs['Strength']); k.l(wv.outputs[1], bp.inputs['Height'])
        a = k.mix(k.r('MULTIPLY', k.r('MULTIPLY', k.r('SUBTRACT', 1., wv.outputs[1]), nah), .16), a, (0.3, .14, .1, 1.))
        nr = bp.outputs[0]
    if bump:
        bp = k.n('Bump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .05
        k.l(k.rauschen(bscale, 4), bp.inputs['Height'])
        if nr:
            k.l(nr, bp.inputs['Normal'])
        nr = bp.outputs[0]
    k.l(a, k.b.inputs['Base Color'])
    if nr:
        k.l(nr, k.b.inputs['Normal'])
    if emit:
        k.l(a, k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = emit
    k.b.inputs['Roughness'].default_value = rough; k.b.inputs['Specular IOR Level'].default_value = spec
    if nass:                                                            # (z_nass, z_trocken, rauheit): darunter glaenzt es nass und spiegelt
        z = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], z.inputs[0]); u = k.n('MapRange'); u.interpolation_type = 'SMOOTHSTEP'
        k.l(k.r('ADD', z.outputs[2], k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(.5, 3), .5), .06)), u.inputs['Value'])
        for a_, v in (('From Min', nass[0]), ('From Max', nass[1]), ('To Min', nass[2]), ('To Max', rough)):
            u.inputs[a_].default_value = v
        k.l(u.outputs['Result'], k.b.inputs['Roughness']); w = k.n('MapRange')
        for a_, v in (('From Min', nass[2]), ('From Max', rough), ('To Min', .9), ('To Max', spec)):
            w.inputs[a_].default_value = v
        k.l(u.outputs['Result'], w.inputs['Value']); k.l(w.outputs['Result'], k.b.inputs['Specular IOR Level'])
    return k.m


def nebel(farbe_, dichte, h0=2., h1=40., start=10., oben=.4, hell=.95, ohne=()):
    """Dunst: Anteil waechst mit dem Abstand zur Kamera, nach oben (h0..h1) duenner bis auf "oben"."""
    for m in bpy.data.materials:
        if not m.use_nodes or m.name in ohne:
            continue
        t = m.node_tree; N, K = t.nodes, t.links
        aus = next((n for n in N if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
        if not aus or not aus.inputs['Surface'].links:
            continue
        von = aus.inputs['Surface'].links[0].from_socket

        def rechne(op, a, b, klemm=False):
            n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = klemm
            for i, v in enumerate((a, b)):
                if isinstance(v, (int, float)):
                    n.inputs[i].default_value = v
                else:
                    K.new(v, n.inputs[i])
            return n.outputs[0]
        c = N.new('ShaderNodeCameraData'); g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Position'], x.inputs[0])
        d = rechne('MAXIMUM', rechne('SUBTRACT', c.outputs['View Distance'], start), 0.)
        f = rechne('SUBTRACT', 1., rechne('POWER', 2.718, rechne('MULTIPLY', d, -dichte)))
        r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; K.new(x.outputs['Z'], r.inputs['Value'])
        for a, v in (('From Min', h0), ('From Max', h1), ('To Min', 1.), ('To Max', oben)):
            r.inputs[a].default_value = v
        f = rechne('MULTIPLY', f, r.outputs['Result'], True)
        lp = N.new('ShaderNodeLightPath'); f = rechne('MULTIPLY', f, lp.outputs['Is Camera Ray'])      # nur fuer die Kamera, das Licht bleibt
        e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = rgb(farbe_); e.inputs['Strength'].default_value = hell
        mi = N.new('ShaderNodeMixShader'); K.new(f, mi.inputs[0]); K.new(von, mi.inputs[1]); K.new(e.outputs[0], mi.inputs[2]); K.new(mi.outputs[0], aus.inputs['Surface'])


def himmel(stufen, k=.7, sonne=None, glut=None, breit=6., staerke=.6, licht=None):
    """Himmel: stufen [(Hoehe 0..1 = sin(Winkel), Farbe)], k = Umgebungslicht, sonne = Richtung (x, y, z), glut = Farbe des hellen Scheins um die Sonne."""
    w = bpy.data.worlds.new('himmel'); bpy.context.scene.world = w; w.use_nodes = True
    t = w.node_tree; t.nodes.clear(); N, L = t.nodes.new, t.links.new
    out, bg, tc, sp, r = N('ShaderNodeOutputWorld'), N('ShaderNodeBackground'), N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    while len(e) < len(stufen):
        e.new(.5)
    for q, (p, c) in zip(e, stufen):
        q.position = p
    for q, (p, c) in zip(e, stufen):
        q.color = rgb(c)
    L(tc.outputs['Generated'], sp.inputs[0]); L(sp.outputs['Z'], r.inputs[0]); col = r.outputs[0]
    if sonne:
        d = N('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; v = Vector(sonne).normalized(); d.inputs[1].default_value = v
        L(tc.outputs['Generated'], d.inputs[0])
        a = N('ShaderNodeMath'); a.operation = 'MAXIMUM'; L(d.outputs['Value'], a.inputs[0]); a.inputs[1].default_value = 0
        b = N('ShaderNodeMath'); b.operation = 'POWER'; L(a.outputs[0], b.inputs[0]); b.inputs[1].default_value = breit
        c = N('ShaderNodeMath'); c.operation = 'MULTIPLY'; L(b.outputs[0], c.inputs[0]); c.inputs[1].default_value = staerke
        mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(c.outputs[0], mx.inputs[0]); L(col, mx.inputs[6]); mx.inputs[7].default_value = rgb(glut); col = mx.outputs[2]
    L(col, bg.inputs[0]); L(bg.outputs[0], out.inputs[0])
    lp = N('ShaderNodeLightPath'); mx = N('ShaderNodeMix'); mx.data_type = 'FLOAT'; mx.inputs[2].default_value = k; mx.inputs[3].default_value = 1.
    L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(mx.outputs[0], bg.inputs['Strength'])


def sonne(azimut, hoehe, power, c='#ffe9c8', soft=1.5):
    """azimut = Welt-Grad, WO die Sonne steht (0 = +x, 90 = +y, -90 = -y). Gibt die Richtung zur Sonne zurueck."""
    bl._sun((90 - hoehe, 0, azimut + 90), power, c, soft)
    a, h = math.radians(azimut), math.radians(hoehe)
    return math.cos(a) * math.cos(h), math.sin(a) * math.cos(h), math.sin(h)


# ---------- Bauteile ----------
def kisten(L, m, bevel=.006, name='kisten', seed=3):
    """L = [(x, y, z_unten, sx, sy, sz[, drehz, kippx, kippy])] -> ein Netz, Attribut ton je Stueck zufaellig."""
    rng = np.random.default_rng(seed + len(L)); V, F, T = [], [], []
    e = np.array([(a, b, c) for a in (-.5, .5) for b in (-.5, .5) for c in (-.5, .5)])
    f = np.array([(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    for i, q in enumerate(L):
        x, y, z, a, b, c = q[:6]; rz, kx, ky = (list(q[6:]) + [0, 0, 0])[:3]
        P = e * (a, b, c)
        if rz or kx or ky:
            R = np.array((Matrix.Rotation(math.radians(rz), 3, 'Z') @ Matrix.Rotation(math.radians(kx), 3, 'X') @ Matrix.Rotation(math.radians(ky), 3, 'Y')))
            P = P @ R.T
        V.append(P + (x, y, z + c / 2)); F.append(f + 8 * i); T.append(np.full(8, rng.random()))
    o = roh(np.concatenate(V), np.concatenate(F), m, 4, name)
    at = o.data.attributes.new('ton', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.concatenate(T).astype('f4'))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width, b.segments, b.limit_method = bevel, 1, 'NONE'
    return o


def wand(a, b, z0, z1, m, breit=.14, dick=.025, loecher=(), wirr=.004, lage='v', fuge=.004, zoben=None, seed=1, zacken=0.):
    """Bretterwand von a nach b (Aussenseite rechts der Laufrichtung a->b, also a links, b rechts von aussen gesehen).
    loecher: [(u0, u1, z0, z1)] in Metern ab a. lage v = senkrecht, h = Stuelpschalung. zoben(u) = Oberkante (Giebel)."""
    rng = random.Random(seed); A, B = Vector(a), Vector(b); d = B - A; n = d.length; d = d / n; q = Vector((d.y, -d.x)); rot = math.degrees(math.atan2(d.y, d.x)); L = []; N_ = []; nr_ = [0]

    def stueck(u0, u1, h0, h1, w):
        if u1 - u0 < .008 or h1 - h0 < .01:
            return
        p = A + d * (u0 + u1) / 2 - q * (dick / 2 - w)
        L.append((p.x, p.y, h0, u1 - u0 - fuge, dick, h1 - h0, rot, -3.5 if lage == 'h' else 0, rng.uniform(-.25, .25) if lage == 'v' and wirr else 0)); N_.append(nr_[0])
    if lage == 'v':
        k = max(1, round(n / breit)); g = [0]
        for i in range(k):
            g.append(g[-1] + rng.uniform(.8, 1.2))
        g = [v / g[-1] * n for v in g]
        ecken = sorted(set(g + [v for l in loecher for v in l[:2]]))
        for u0, u1 in zip(ecken, ecken[1:]):
            if u1 - u0 < .008:
                continue
            um = (u0 + u1) / 2; nr_[0] = sum(v <= um for v in g); w = rng.uniform(-wirr, 0); top = (zoben(um) if zoben else z1) + rng.uniform(-zacken, 0); un = z0 + rng.uniform(0, zacken)
            S = [(un, top)]
            for l in loecher:
                if l[0] < um < l[1]:
                    S = [t for s0, s1 in S for t in ((s0, min(s1, l[2])), (max(s0, l[3]), s1)) if t[1] - t[0] > .01]
            for s0, s1 in S:
                stueck(u0, u1, s0, s1, w)
    else:
        z = z0
        while z < z1 - .02:
            h = min(breit, z1 - z); S = [(0, n)]
            for l in loecher:
                if l[2] < z + h * .5 < l[3]:
                    S = [t for s0, s1 in S for t in ((s0, min(s1, l[0])), (max(s0, l[1]), s1)) if t[1] - t[0] > .01]
            for s0, s1 in S:
                stueck(s0, s1, z, z + h + .012, rng.uniform(-wirr, 0))
            z += breit; nr_[0] += 1
    if isinstance(m, tuple):                                             # Streifen: Bretter wechseln die Farbe
        return [kisten([q for q, i in zip(L, N_) if i % len(m) == j], m[j], .004, 'wand', seed) for j in range(len(m))]
    return kisten(L, m, .004, 'wand', seed)


def wellblech(x0, x1, y0, y1, z0, z1, m, wl=.09, a=.014, name='blech', beulen=.0, achse='x'):
    """Wellblech: Rippen laufen von y0 (Hoehe z0) nach y1 (Hoehe z1); achse 'y' tauscht x und y."""
    n = int((x1 - x0) / wl * 8); X = np.linspace(x0, x1, n + 1); T_ = np.linspace(0, 1, 9)
    V = []
    for dz in (0, -.006):
        for t in T_:
            z = z0 + (z1 - z0) * t + a * np.cos(X / wl * 2 * math.pi) + dz + beulen * rau(X * 1.3, np.full(n + 1, t * 3.), 5)
            V.append(np.stack([X, np.full(n + 1, y0 + (y1 - y0) * t), z], 1) if achse == 'x' else np.stack([np.full(n + 1, y0 + (y1 - y0) * t), X, z], 1))
    V = np.concatenate(V); F = []
    w = n + 1
    for s in (0, 1):
        for j in range(8):
            for i in range(n):
                q = s * 9 * w + j * w + i; F.append((q, q + 1, q + w + 1, q + w) if s == 0 else (q, q + w, q + w + 1, q + 1))
    for j in (0, 8):
        for i in range(n):
            q = j * w + i; F.append((q, q + 9 * w, q + 9 * w + 1, q + 1))
    return roh(V, F, m, 4, name, True)


def rohr(P, r, m, zu=False):
    return tube(P, r, m, zu)


def rohre(Ls, r, m, fein=1):
    """Viele duenne Rohre/Seile als EIN Objekt: Ls = [[(x, y, z), ...], ...]."""
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = fein
    for P in Ls:
        sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
        for i, p in enumerate(P):
            sp.points[i].co = (*p, 1)
    o = bpy.data.objects.new('rohre', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(M(m))
    return o


def leine(a, b, durch=.3, n=14):
    """Punkte einer durchhaengenden Leine."""
    return [tuple(p + (q - p) * t - (durch * 4 * t * (1 - t) if k == 2 else 0) for k, (p, q) in enumerate(zip(a, b))) for t in np.linspace(0, 1, n)]


def wimpel(a, b, cols, durch=.35, d=.42, g=.24):
    """Wimpelkette zwischen zwei Punkten."""
    L = math.dist(a, b); P = leine(a, b, durch, 24); tube(P, .008, '#fff3dc'); n = int(L / d); w = math.atan2(b[1] - a[1], b[0] - a[0])
    for i in range(n):
        t = (i + .5) / n; q = leine(a, b, durch, 3); x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; z = a[2] + (b[2] - a[2]) * t - durch * 4 * t * (1 - t); s = random.uniform(-.09, .09)
        V = [(x - math.cos(w) * g * .42, y - math.sin(w) * g * .42, z), (x + math.cos(w) * g * .42, y + math.sin(w) * g * .42, z), (x - math.sin(w) * s, y + math.cos(w) * s, z - g)]
        o = netz(V, [(0, 1, 2)], mat(cols[i % len(cols)], .85)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .008


def ring(x, y, z, R, r, m, achse='y', n=36):
    """Reifen/Ring um eine Achse."""
    P = []
    for i in range(n):
        a = i / n * 6.2832; c, s = math.cos(a) * R, math.sin(a) * R
        P.append({'y': (x + c, y, z + s), 'x': (x, y + c, z + s), 'z': (x + c, y + s, z)}[achse])
    return tube(P, r, m, True)


def rettungsring(x, y, z, achse='y', R=.3, r=.065):
    ring(x, y, z, R, r, mat('#ff6a2e', .55), achse)
    for k in range(4):
        a0 = k * math.pi / 2 + .785
        P = []
        for i in range(7):
            a = a0 + (i - 3) * .07; c, s = math.cos(a) * R, math.sin(a) * R
            P.append((x + c, y, z + s) if achse == 'y' else (x, y + c, z + s))
        tube(P, r * 1.06, mat('#fff6e8', .6))
    P = []
    for i in range(41):
        a = i / 40 * 6.2832 + .785; q = R + r * (1.05 + .5 * abs(math.sin(2 * (a - .785)))); c, s = math.cos(a) * q, math.sin(a) * q
        P.append((x + c, y, z + s) if achse == 'y' else (x, y + c, z + s))
    tube(P, .011, mat('#f3e3bd', .9))


def fass(x, y, z, c='#c8553a', r=.29, h=.88, liegt=None, rost=.6):
    def f():
        m = lack(c, k_=rost); cyl(0, 0, 0, r, h, m, bevel=.012)
        for q in (.02, h * .34, h * .67, h - .03):
            ring(0, 0, q, r + .004, .014, m, 'z', 40)
        cyl(.13, .05, h - .005, .035, .02, mat('#6c6f78', .5, .5)); cyl(-.15, -.05, h - .005, .02, .02, mat('#6c6f78', .5, .5))
    if liegt is None:
        return gruppe(f, x, y, z, random.uniform(0, 360))
    L = neu(f); T = Matrix.Translation((x, y, z + r)) @ Matrix.Rotation(math.radians(liegt), 4, 'Z') @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Translation((0, 0, -h / 2))
    for o in L:
        o.matrix_basis = T @ o.matrix_basis
    return L


def kiste_holz(x, y, z, w=.6, d=.4, h=.36, rot=0, c='#c79a62', zu=True):
    def f():
        t = .022; L = []
        for s in (-1, 1):
            for k in range(3):
                L.append((0, s * (d / 2 - t / 2), .02 + k * h / 3, w, t, h / 3 - .012)); L.append((s * (w / 2 - t / 2), 0, .02 + k * h / 3, t, d - 2 * t, h / 3 - .012))
            L += [(s * (w / 2 - .04), q * (d / 2 + .008), 0, .05, .018, h) for q in (-1, 1)]
        L.append((0, 0, 0, w - .04, d - .04, .02))
        if zu:
            L += [(0, -d / 2 + (k + .5) * d / 4, h, w + .02, d / 4 - .008, .022) for k in range(4)]
        kisten(L, holz(c, achse='x'), .003)
    return gruppe(f, x, y, z, rot)


def seilrolle(x, y, z, r=.2, n=5, m='#e2cb98', rt=.02):
    P = [(x + math.cos(i / 28 * 6.2832) * (r - i / 28 * .028), y + math.sin(i / 28 * 6.2832) * (r - i / 28 * .028), z + rt + .006 * math.sin(i * 1.3)) for i in range(28 * n)]
    tube(P, rt, mat(m, .95, noise=.25, noise_scale=40))


def dunkelraum(x0, x1, y0, y1, z0, z1, boden='#4a3728', wandf='#2a2028'):
    """Dunkler Innenraum hinter einem Tuerloch (offen nach -y)."""
    w = mat(wandf, 1, noise=.2, noise_scale=2)
    box((x0 + x1) / 2, y1, z0, x1 - x0, .04, z1 - z0, w, 0)
    for x in (x0, x1):
        box(x, (y0 + y1) / 2, z0, .04, y1 - y0, z1 - z0, w, 0)
    box((x0 + x1) / 2, (y0 + y1) / 2, z1, x1 - x0 + .04, y1 - y0, .04, w, 0); box((x0 + x1) / 2, (y0 + y1) / 2, z0 - .04, x1 - x0 + .04, y1 - y0, .04, mat(boden, .9, wood=True), 0)


def halme(n, wo, hoehe, cols, h=(.3, .7), je=6, breit=.012, seed=4, biege=.6):
    """Graeser: wo(rng, n) -> x, y; hoehe(x, y) -> z."""
    rng = np.random.default_rng(seed); x, y = wo(rng, n); n = len(x)
    x, y = np.repeat(x, je), np.repeat(y, je); z = hoehe(x, y); N_ = len(x)
    a, q = rng.uniform(0, 6.283, N_), rng.uniform(*h, N_); dx, dy = np.cos(a), np.sin(a); o = rng.uniform(0, .07, N_)
    px, py = x + dx * o, y + dy * o; sx, sy = -dy * breit, dx * breit; b = q * biege * rng.uniform(.3, 1, N_)
    P = np.stack([np.stack([px - sx, py - sy, z - .03], 1), np.stack([px + sx, py + sy, z - .03], 1), np.stack([px + dx * b * .4 + sx * .7, py + dy * b * .4 + sy * .7, z + q * .65], 1), np.stack([px + dx * b * .4 - sx * .7, py + dy * b * .4 - sy * .7, z + q * .65], 1)], 1)
    S = np.stack([P[:, 3], P[:, 2], np.stack([px + dx * b, py + dy * b, z + q], 1)], 1)
    c = rng.integers(0, len(cols), N_)
    for j, k in enumerate(cols):
        i = c == j
        if i.any():
            roh(P[i].reshape(-1, 3), np.arange(i.sum() * 4), mat(k, .9), 4, 'laub'); roh(S[i].reshape(-1, 3), np.arange(i.sum() * 3), mat(k, .9), 3, 'laub')


def steine(P, cols, sub=2, seed=2, platt=.62):
    """P = [(x, y, z, r)]: rundliche, unregelmaessige Steine."""
    r_ = random.Random(seed)
    for x, y, z, r in P:
        o = ball(x, y, z, r, mat(r_.choice(cols), .92, noise=.28, noise_scale=3 / max(r, .05) * .4, bump=.3), (r_.uniform(.85, 1.3), r_.uniform(.8, 1.1), platt * r_.uniform(.8, 1.2)), lumpy=.42, sub=sub if r < .5 else 4)
        o.rotation_euler = (r_.uniform(-.2, .2), r_.uniform(-.2, .2), r_.uniform(0, 6))


def wolken(liste, c='#ffffff', e=.5, flach=.75, n=7):
    """[(winkel, entfernung, hoehe, groesse)]"""
    for ang, dist, z, s in liste:
        a = math.radians(ang)
        for i in range(n):
            k = i - (n - 1) / 2
            ball(math.cos(a) * dist + k * math.sin(a) * s * .8, math.sin(a) * dist - k * math.cos(a) * s * .8, z + random.uniform(0, .3) * s, s * (1.05 - abs(k) * .5 / (n / 2)) * random.uniform(.85, 1.1), mat(c, 1, emit=e), (1, 1, flach), lumpy=.1, sub=4)


def fahne(x, y, z, l, h, c, rot=0, wehen=.06, c2=None, dreieck=False):
    """Stoff an der Stange, weht nach rot (Welt-Grad)."""
    n = 14; V, F, I = [], [], []; a = math.radians(rot)
    for i in range(n + 1):
        u = i / n; w = wehen * math.sin(u * 7) * (u + .15); hh = h * (1 - u) if dreieck else h
        for k in range(5):
            v = k / 4; V.append((x + math.cos(a) * u * l - math.sin(a) * w, y + math.sin(a) * u * l + math.cos(a) * w, z - h / 2 + hh * (v - .5) - .10 * l * u * u + h * .5))
        if i:
            for k in range(4):
                F.append((5 * i - 5 + k, 5 * i + k, 5 * i + k + 1, 5 * i - 4 + k)); I.append(1 if c2 and k >= 2 else 0)
    o = netz(V, F, [mat(c, .85)] + ([mat(c2, .85)] if c2 else []), True, I, 'fahne')
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .012
    return o


def lampe(x, y, z, watt, c='#ffc98a', r=.08):
    """Punktlicht."""
    d = bpy.data.lights.new('lampe', 'POINT'); d.energy = watt; d.color = rgb(c)[:3]; d.shadow_soft_size = r
    o = bpy.data.objects.new('lampe', d); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o); return o


def zellen(x, y, g=1., s=0):
    """Gebrochener Fels: je Zelle eine eigene, schiefe Flaeche, etwa -1..1; g = Zellgroesse in m."""
    x, y = np.asarray(x, float) / g, np.asarray(y, float) / g; ix, iy = np.floor(x), np.floor(y); best = np.full(np.shape(x), 9.); w = np.zeros(np.shape(x))
    hs = lambda a, b, k: (np.sin(a * 127.1 + b * 311.7 + k * 74.7 + s * 19.3) * 43758.5453) % 1
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            a, b = ix + i, iy + j; dx, dy = x - a - hs(a, b, 1), y - b - hs(a, b, 2); d = dx * dx + dy * dy; n = d < best
            best = np.where(n, d, best); w = np.where(n, hs(a, b, 3) * 1.4 - .7 + (hs(a, b, 4) - .5) * dx * 1.3 + (hs(a, b, 5) - .5) * dy * 1.3, w)
    return w


def ufermat(c1='#8f8378', c2='#b5a895', wl=-1., nass=.55, alge='#5f7d3a', bump=.6, scale=1.6, attr=None):
    """Stein am Meer: oben trocken und rauh, darunter Seepocken, Algen, ganz unten dunkel und nass (glaenzt). wl = Wasserhoehe."""
    k = Knoten('ufer'); f = k.rauschen(scale, 6); g = k.rauschen(scale * 6, 4); z = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], z.inputs[0])
    n = k.n('NewGeometry'); nz = k.n('SeparateXYZ'); k.l(n.outputs['Normal'], nz.inputs[0])
    c = k.n('Attribute', attribute_name=attr).outputs['Color'] if attr else k.rampe(f, (.3, c1), (.7, c2))
    c = k.mix(k.rampe(g, (.36, .5), (.5, 0.)), c, rgb(ton(c1, .55))); h = k.r('ADD', k.r('SUBTRACT', z.outputs[2], wl), k.r('MULTIPLY', k.r('SUBTRACT', f, .5), .7))   # Hoehe ueber Wasser, zittrig
    band = lambda a, b, c_, d: k.rampe(k.r('ADD', k.r('MULTIPLY', h, .25), .25), (.25 + a * .25, 0.), (.25 + b * .25, 1.), (.25 + c_ * .25, 1.), (.25 + d * .25, 0.))
    c = k.mix(k.r('MULTIPLY', band(nass * .85, nass * 1.05, nass * 1.3, nass * 1.6), k.rampe(k.rauschen(22, 2), (.5, 0.), (.56, .8))), c, rgb('#e6dfcf'))   # Seepocken
    c = k.mix(k.r('MULTIPLY', band(-.1, .05, nass * .8, nass * 1.15), k.rampe(k.rauschen(3.2, 5), (.36, .25), (.56, .95))), c, k.rampe(k.rauschen(9, 3), (.3, ton(alge, .6)), (.7, ton(alge, 1.25))))
    c = k.mix(k.rampe(k.r('ADD', k.r('MULTIPLY', h, .5), .5), (.42, .75), (.62, 0.)), c, rgb('#23231f')); k.l(c, k.b.inputs['Base Color'])
    k.l(k.rampe(k.r('ADD', k.r('MULTIPLY', h, .5), .5), (.5 + nass * .4, .2), (.5 + nass * .8, .92)), k.b.inputs['Roughness'])
    b = k.n('Bump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .05; k.l(k.r('ADD', g, k.r('MULTIPLY', f, 1.5)), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal']); return k.m


def boot(c='#e2503c', c2='#fff6e4', innen='#c79a62'):
    """Ruderboot, laengs x, Bug +x, 3.5 m lang, Kiel z .02, Rand z .52."""
    n, m_ = 22, 9; V, F, I = [], [], []
    for i in range(n + 1):
        t = i / n * 2 - 1; b = .62 * (1 - abs(t) ** 2.4) ** .7 if t > -.98 else .3; b = max(b, .42 * (t < 0) * (1 - (t + 1) * 1.2)); hb = .52 + .22 * t ** 2 + (.12 * t if t > 0 else 0); kiel = .02 + .16 * max(0, t) ** 3
        for j in range(m_ + 1):
            a = (j / m_ - .5) * math.pi; V.append((t * 1.75, math.sin(a) * b, hb - (hb - kiel) * math.cos(a) ** .75))
        if i:
            for j in range(m_):
                q = (i - 1) * (m_ + 1) + j; F.append((q, q + 1, q + m_ + 2, q + m_ + 1)); I.append(1 if j in (0, m_ - 1) else 0)
    o = netz(V, F, [mat(c, .7, noise=.12, noise_scale=3), mat(c2, .7), mat(innen, .85, wood=True)], True, I); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035; s.offset = -1; s.material_offset = 2
    for j in (0, m_):
        tube([(V[i * (m_ + 1) + j][0], V[i * (m_ + 1) + j][1], V[i * (m_ + 1) + j][2] + .01) for i in range(n + 1)], .026, mat('#a9743f', .8, wood=True))
    kisten([(-.75, 0, .4, .26, 1.08, .035), (.35, 0, .4, .26, 1.1, .035), (-1.55, 0, .44, .3, .78, .035)], holz('#d9b07a', '#b0824c', 'y'), .008)
    for s in (-1, 1):
        kisten([(.1, s * .33, .5, 2.2, .05, .05, s * 4), (1.32, s * .41, .49, .5, .16, .025, s * 4)], holz('#e8cf9a', '#c9a66a', 'x'), .012)
    for s in (-1, 1):
        tube([(-.2, s * .6, .56), (-.2, s * .6, .68)], .016, '#6c6f78')


# ---------- Fahrten ----------
def _testtuer(x, y, z, blick, farbe_='#d8362f', fl=1):
    """Stellvertreter fuer die Tuer der Engine: Blatt .86 x 2.0 x .04, Rahmen .07 x .10."""
    b = fl * .86; r = math.radians(blick + 90); P = lambda u, v: (x + u * math.cos(r) - v * math.sin(r), y + u * math.sin(r) + v * math.cos(r)); m = mat(farbe_, .5)
    for u in (-b / 2 - .035, b / 2 + .035):
        box(*P(u, .05), z, .07, .1, 2.07, m, .008, blick + 90)
    box(*P(0, .05), z + 2.0, b + .15, .104, .071, m, .008, blick + 90)
    for k in range(fl):
        u = -b / 2 + .43 + k * .86; box(*P(u, .03), z, .85, .04, 2.0, m, .008, blick + 90)
        for q, h in ((.2, .7), (1.1, .7)):
            box(*P(u, .005), z + q, .6, .02, h, mat(ton(farbe_, .85), .5), .01, blick + 90)
        s = 1 if fl == 1 or k == 0 else -1; ball(*P(u + s * .34, -.03), z + 1.02, .04, mat('#e2ab3c', .3, .7), sub=3)


def fahrten(name, D, **k):
    from e7_g2hilfe import _puppe
    from PIL import Image, ImageDraw
    w = sys.argv[sys.argv.index('--fahrt') + 1].split(','); fin, probe = '--final' in sys.argv, os.environ.get('E11_PROBE'); B = []
    for id, (S, P, *R) in D.items():
        if 'alle' not in w and id not in w:
            continue
        R = dict(R[0]) if R else {}
        St = [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S]
        if not probe:
            bl.fahrt(name, id, St, **{'flicken': 9 if fin else int(os.environ.get('E11_FLICKEN', 0)), 'samples': 6 if fin else 3, **k, **R}); continue
        alt = set(bpy.data.objects)
        for p in ([] if os.environ.get('E11_LEER') else P):
            _testtuer(*p[1:]) if p[0] == 'tuer' else _puppe(*p)
        sc = bpy.context.scene; mass = float(os.environ.get('E11_MASS', .33)); bw, bh = int(960 * mass) * 2, int(540 * mass) * 2
        sc.render.resolution_x, sc.render.resolution_y, sc.cycles.samples = bw, bh, int(os.environ.get('E11_SAMPLES', 5))
        sc.cycles.use_adaptive_sampling = True; sc.render.use_persistent_data = True; sc.render.image_settings.file_format, sc.render.image_settings.color_mode = 'PNG', 'RGB'
        if 'exposure' in R:
            sc.view_settings.exposure = R['exposure']
        os.makedirs(probe, exist_ok=True)
        wahl = os.environ.get('E11_BILDER', 'enden'); I = list(range(len(St))) if wahl == 'alle' else [len(St) // 2] if wahl == 'mitte' else [0, len(St) - 1] if len(St) < 4 else [0, len(St) // 2, len(St) - 1]
        for i in I:
            f = os.path.join(probe, '%s_%s_%d.png' % (name, id, i)); bl._stuetzbild(St[i], f, mass, bw, bh)
            im = Image.open(f).convert('RGB'); ImageDraw.Draw(im).text((6, 4), '%s %d' % (id, i), fill=(255, 0, 80)); B.append(im)
        for o in set(bpy.data.objects) - alt:
            bpy.data.objects.remove(o)
    if B:
        s = int(os.environ.get('E11_SPALTEN', 3)); bw, bh = B[0].size; G = Image.new('RGB', (bw * s, bh * ((len(B) + s - 1) // s)))
        for i, im in enumerate(B):
            G.paste(im, (bw * (i % s), bh * (i // s)))
        p = os.path.join(probe, '%s_%s.jpg' % (name, bl.ANSICHT)); G.save(p, quality=90); print('BOGEN', p, G.size, flush=True)
