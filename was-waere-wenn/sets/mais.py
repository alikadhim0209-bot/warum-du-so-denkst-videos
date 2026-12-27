"""Bausteine Maisfeld (Folge 12): Acker, Maispflanzen, Pflanzenreste, Maehdrescher, Nachtlicht.
Wird von maisnacht.py, maisfahrt.py, kabine.py und festplatz.py benutzt.  Masse in Metern.
Reihen laufen in y-Richtung, Abstand 0,75 m, Reihe j steht bei x = j*.75 + .375. Schneidwerk 8 Reihen = 6 m."""
from bl import *
import bl
import numpy as np


# ---------------------------------------------------------------- Boden
def _wert(x, y, seed):
    """Weiches Zufallsfeld, 1 Zelle = 1 Einheit, Werte -1..1 (fest je seed)."""
    rs = np.random.RandomState(seed)
    T = rs.uniform(-1, 1, (256, 256))
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = x - xi, y - yi
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    a, b, c, d = T[yi & 255, xi & 255], T[yi & 255, (xi + 1) & 255], T[(yi + 1) & 255, xi & 255], T[(yi + 1) & 255, (xi + 1) & 255]
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v


def hoehe(x, y):
    """Bodenhoehe: Reihendaemme, grobe Wellen, Schollen, Kruemel."""
    x, y = np.asarray(x, 'f8'), np.asarray(y, 'f8')
    damm = .022 * np.cos((x - .375) / .75 * 2 * np.pi)
    grob = .030 * _wert(x * .55, y * .4, 1) + .024 * _wert(x * 1.7, y * 1.5, 2)
    sch = _wert(x * 5.5, y * 5, 3)
    schollen = .030 * np.clip(sch, 0, 1) ** 1.4 * (1 + .6 * _wert(x * 2, y * 2, 7))
    fein = .010 * _wert(x * 14, y * 13, 4) + .006 * _wert(x * 33, y * 31, 5)
    return damm + grob + schollen + fein


def bz(x, y):
    return float(hoehe(x, y))


def _erde():
    m = bpy.data.materials.new('erde')
    m.use_nodes = True
    nt, N, L = m.node_tree, m.node_tree.nodes, m.node_tree.links
    b = N['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = .25
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'ton'
    tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 38; n1.inputs['Detail'].default_value = 8; n1.inputs['Roughness'].default_value = .68
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 3.2; n2.inputs['Detail'].default_value = 5
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 55; vo.inputs['Randomness'].default_value = 1
    for n in (n1, n2, vo):
        L.new(tc.outputs['Object'], n.inputs['Vector'])
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55
    L.new(n1.outputs[0], ad.inputs[0]); L.new(at.outputs['Fac'], ad.inputs[2])
    a2 = N.new('ShaderNodeMath'); a2.operation = 'MULTIPLY_ADD'; a2.inputs[1].default_value = .35
    L.new(n2.outputs[0], a2.inputs[0]); L.new(ad.outputs[0], a2.inputs[2])
    r = N.new('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    e[0].position, e[0].color = .28, rgb('#2a1a10')
    e[1].position, e[1].color = 1.12 if False else 1.0, rgb('#a98660')
    for p, c in ((.48, '#452d1c'), (.66, '#64452c'), (.84, '#85643f')):
        q = e.new(p); q.color = rgb(c)
    L.new(a2.outputs[0], r.inputs['Fac'])
    L.new(r.outputs['Color'], b.inputs['Base Color'])
    ro = N.new('ShaderNodeMapRange'); ro.inputs['To Min'].default_value, ro.inputs['To Max'].default_value = .62, 1
    L.new(a2.outputs[0], ro.inputs['Value']); L.new(ro.outputs[0], b.inputs['Roughness'])
    b1 = N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .75; b1.inputs['Distance'].default_value = .012
    L.new(n1.outputs[0], b1.inputs['Height'])
    b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .4; b2.inputs['Distance'].default_value = .008
    L.new(vo.outputs['Distance'], b2.inputs['Height']); L.new(b1.outputs[0], b2.inputs['Normal'])
    L.new(b2.outputs[0], b.inputs['Normal'])
    return m


def acker(x0, y0, x1, y1, fein=.03, mat_=None, tief=0.0):
    """Boden als Hoehenfeld mit eigenem Farbton je Punkt (Kuppen trocken und hell, Mulden feucht und dunkel)."""
    nx, ny = int((x1 - x0) / fein) + 1, int((y1 - y0) / fein) + 1
    X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
    Z = hoehe(X, Y) - tief
    me = bpy.data.meshes.new('acker')
    me.vertices.add(nx * ny)
    me.vertices.foreach_set('co', np.stack([X, Y, Z], -1).astype('f4').ravel())
    i = np.arange(nx * ny).reshape(ny, nx)
    q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel())
    me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4)); me.polygons.foreach_set('loop_total', np.full(len(q), 4))
    me.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
    me.update()
    a = me.attributes.new('ton', 'FLOAT', 'POINT')
    glatt = .022 * np.cos((X - .375) / .75 * 2 * np.pi) + .030 * _wert(X * .55, Y * .4, 1)
    a.data.foreach_set('value', np.clip(-.02 + (Z + tief - glatt) * 8.5 + .10 * _wert(X * .8, Y * .8, 9), -.3, .75).astype('f4').ravel())
    ob = bpy.data.objects.new('acker', me)
    return bl._link(ob, mat_ or _erde())


def setz(me, x, y, z=0, rot=(0, 0, 0), s=1.0):
    o = bpy.data.objects.new(me.name, me)
    o.location, o.rotation_euler, o.scale = (x, y, z), rot, (s, s, s) if isinstance(s, (int, float)) else s
    bpy.context.scene.collection.objects.link(o)
    return o


def schollen(x0, y0, x1, y1, n, rnd, gross=.055, erde=None):
    """Lose Erdklumpen: viele kleine, wenige grosse, halb im Boden."""
    from mathutils import noise as mn
    ms = []
    m = erde or _erde()
    for k in range(9):
        me = bpy.data.meshes.new('kl%d' % k); bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
        off = Vector((k * 7.1, 3, 1))
        for v in bm.verts:
            v.co *= 1 + .38 * mn.noise(v.co * 1.4 + off) + .16 * mn.noise(v.co * 3.7 + off)
            v.co.z *= .72
        bm.to_mesh(me); bm.free(); bl._smooth(me)
        a = me.attributes.new('ton', 'FLOAT', 'POINT')
        a.data.foreach_set('value', [.12 + .22 * v.co.z for v in me.vertices])
        me.materials.append(m); ms.append(me)
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        r = gross * (.12 + .88 * rnd.random() ** 3.2)
        setz(rnd.choice(ms), x, y, bz(x, y) + r * .25, (rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(0, 6.28)), r)


# ---------------------------------------------------------------- Mais
def blattmat(c, c2, durch=.42, name='blatt'):
    """Trockenes Maisblatt: laesst Licht durch (Gegenlicht der Scheinwerfer), feine Laengsstreifen, Flecken."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt, N, L = m.node_tree, m.node_tree.nodes, m.node_tree.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .62; b.inputs['Specular IOR Level'].default_value = .3
    tc, oi = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeObjectInfo')
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 5; n.inputs['Detail'].default_value = 5
    L.new(tc.outputs['Object'], n.inputs['Vector'])
    s = N.new('ShaderNodeMath'); s.operation = 'MULTIPLY_ADD'; s.inputs[1].default_value = .35
    L.new(oi.outputs['Random'], s.inputs[0]); L.new(n.outputs[0], s.inputs[2])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .42, .85
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = rgb(c), rgb(c2)
    L.new(s.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
    t = N.new('ShaderNodeBsdfTranslucent'); L.new(r.outputs['Color'], t.inputs['Color'])
    mx = N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = durch
    L.new(b.outputs[0], mx.inputs[1]); L.new(t.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N['Material Output'].inputs['Surface'])
    return m


def halm_teile(V, F, I, x, y, h, rnd, blaetter=11, kolben=True, stufen=9):
    def add(vs, fs, m):
        n = len(V); V.extend(vs); F.extend([tuple(n + i for i in f) for f in fs]); I.extend([m] * len(fs))
    lx, ly = rnd.uniform(-.12, .12), rnd.uniform(-.12, .12)
    kn = 6                                                                      # Stiel mit Knoten, leicht krumm
    wx, wy = rnd.uniform(-.03, .03), rnd.uniform(-.03, .03)

    def mitte(t):
        return x + lx * t * t + wx * math.sin(t * 5), y + ly * t * t + wy * math.sin(t * 4), h * t
    vs, fs, eck = [], [], 6
    for k in range(kn + 1):
        t = k / kn; cx, cy, cz = mitte(t); r = .0135 * (1 - .68 * t)
        vs += [(cx + math.cos(q / eck * 6.283) * r, cy + math.sin(q / eck * 6.283) * r, cz) for q in range(eck)]
        if k:
            a = (k - 1) * eck; fs += [(a + q, a + (q + 1) % eck, a + eck + (q + 1) % eck, a + eck + q) for q in range(eck)]
    add(vs, fs, 0)
    a0 = rnd.random() * 6.28
    for k in range(blaetter):
        t = .08 + .84 * k / blaetter + rnd.uniform(-.015, .015)
        a = a0 + (k % 2) * math.pi + rnd.uniform(-.45, .45)
        L, w = rnd.uniform(.55, .9) * (1.12 - .45 * abs(t - .5)), rnd.uniform(.028, .043)
        steil, fall = rnd.uniform(.55, 1.15), rnd.uniform(.9, 2.3) + (1.0 if t < .35 else 0)      # untere Blaetter haengen schlaff
        kreis, dreh, well = rnd.uniform(-.5, .5), rnd.uniform(-1.3, 1.3), rnd.uniform(4, 9)
        knick = rnd.uniform(.35, .8) if rnd.random() < .45 else 9
        cx, cy, cz = mitte(t)
        px, py, pz, wi, vs, fs = cx, cy, cz, steil, [], []
        for s in range(stufen + 1):
            u = s / stufen
            aa = a + kreis * u
            if s:
                wi -= fall / stufen * (1 + 2.2 * (u > knick and u < knick + 1.5 / stufen))
                d = L / stufen
                px += math.cos(aa) * math.cos(wi) * d; py += math.sin(aa) * math.cos(wi) * d; pz += math.sin(wi) * d
            ww = w * (min(1, .55 + u * 3) * (1 - u ** 2.6)) + .0015
            tw = dreh * u * u
            sx, sy, sz = -math.sin(aa) * math.cos(tw), math.cos(aa) * math.cos(tw), math.sin(tw)
            wl = .35 * ww * math.sin(u * well * 3.1)
            zz = max(.015, pz)
            vs += [(px - sx * ww, py - sy * ww, max(.01, zz - sz * ww + ww * .45 + wl)), (px, py, zz), (px + sx * ww, py + sy * ww, max(.01, zz + sz * ww + ww * .45 - wl))]
            if s:
                j = 3 * s; fs += [(j - 3, j - 2, j + 1, j), (j - 2, j - 1, j + 2, j + 1)]
        q = rnd.random()
        add(vs, fs, (2 if q < .35 else 1) if t > .35 else 1)
    if kolben:                                                                  # Kolben in trockenen Lieschen, haengt etwas
        for _ in range(1 if rnd.random() < .8 else 2):
            a, tt = rnd.random() * 6.28, rnd.uniform(.40, .52)
            cx, cy, cz = mitte(tt); ng = rnd.uniform(.35, 1.5)
            ux, uy, uz = math.cos(a) * math.sin(ng), math.sin(a) * math.sin(ng), math.cos(ng)
            qx, qy, qz = -math.sin(a), math.cos(a), 0
            rx, ry, rz = qy * uz - qz * uy, qz * ux - qx * uz, qx * uy - qy * ux
            ringe, seg = [(0, .012), (.03, .028), (.10, .034), (.17, .029), (.22, .013), (.25, .004)], 9
            nackt = rnd.random() < .4
            vs = []
            for zz, rr in ringe:
                for i in range(seg):
                    w_ = i / seg * 6.283; rr2 = rr * (1 + .06 * (i % 2))
                    c1, c2 = math.cos(w_) * rr2, math.sin(w_) * rr2
                    vs.append((cx + ux * (zz + .02) + qx * c1 + rx * c2, cy + uy * (zz + .02) + qy * c1 + ry * c2, cz + uz * (zz + .02) + qz * c1 + rz * c2))
            fs = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(5) for i in range(seg)]
            n = len(fs); add(vs, fs[:n // 5 * 2], 1); add(vs, fs[n // 5 * 2:], 3 if nackt else 1)
    cx, cy, cz = mitte(1)
    for k in range(7):                                                          # Fahne: duenne, haengende Rispen
        a = k * .9 + a0; L = rnd.uniform(.12, .24) if k else .26
        st = 1.35 if not k else rnd.uniform(.5, 1.0)
        pts = [(cx, cy, cz - .01)]
        for s in range(1, 5):
            st -= .22 if k else .02
            pts.append((pts[-1][0] + math.cos(a) * math.cos(st) * L / 4, pts[-1][1] + math.sin(a) * math.cos(st) * L / 4, pts[-1][2] + math.sin(st) * L / 4))
        vs, fs = [], []
        for s, (ax, ay, az) in enumerate(pts):
            r = .0035 * (1 - s / 5.5)
            vs += [(ax - math.sin(a) * r, ay + math.cos(a) * r, az), (ax + math.sin(a) * r, ay - math.cos(a) * r, az), (ax, ay, az + r * 1.4)]
            if s:
                j = 3 * s; fs += [(j - 3, j - 2, j + 1, j), (j - 2, j - 1, j + 2, j + 1), (j - 1, j - 3, j, j + 2)]
        add(vs, fs, 0)


_MM = []


def maismats():
    if not _MM or _MM[0].name not in bpy.data.materials:
        _MM[:] = [mat('#a88a4e', .75, noise=.35, noise_scale=9), blattmat('#8d713c', '#cdb272'), blattmat('#6f7c34', '#a9a254'), mat('#dba03a', .5, noise=.2, noise_scale=30)]
    return _MM


def neu():
    _MM.clear()


def mais_mesh(name, punkte, seed, blaetter=11, kolben=True, stufen=9, h=(2.2, 2.65)):
    rnd = random.Random(seed)
    V, F, I = [], [], []
    for x, y in punkte:
        halm_teile(V, F, I, x, y, rnd.uniform(*h), rnd, blaetter, kolben, stufen)
    me = bpy.data.meshes.new(name)
    me.from_pydata(V, [], F)
    for m in maismats():
        me.materials.append(m)
    me.polygons.foreach_set('material_index', I)
    me.polygons.foreach_set('use_smooth', [True] * len(F))
    return me


def reste(x0, y0, x1, y1, n, rnd, frei=None):
    """Lose Blaetter, Lieschen und Stielstuecke auf dem Boden."""
    ms = []
    for k in range(10):
        r2 = random.Random(300 + k); V, F = [], []
        L, w = r2.uniform(.12, .45), r2.uniform(.012, .034); st, a, z, x, y = r2.uniform(-.2, .5), 0, .012, 0, 0
        for s in range(9):
            u = s / 8; ww = w * (1 - (2 * u - 1) ** 4 * .85) + .001
            V += [(x + math.sin(a) * ww, y - math.cos(a) * ww, max(.004, z + ww * .5 * math.sin(s * 1.3 + k))), (x, y, max(.004, z)), (x - math.sin(a) * ww, y + math.cos(a) * ww, max(.004, z + ww * .5 * math.cos(s * 1.7)))]
            if s:
                j = 3 * s; F += [(j - 3, j - 2, j + 1, j), (j - 2, j - 1, j + 2, j + 1)]
            a += r2.uniform(-.3, .3); st += r2.uniform(-.35, .28); st = max(-.6, min(.7, st)); z = max(.006, z + math.sin(st) * L / 8); x += math.cos(a) * L / 8; y += math.sin(a) * L / 8
        me = bpy.data.meshes.new('rest%d' % k); me.from_pydata(V, [], F); me.materials.append(maismats()[1]); me.polygons.foreach_set('use_smooth', [True] * len(F)); ms.append(me)
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if frei and frei(x, y):
            continue
        if rnd.random() < .13:
            L = rnd.uniform(.08, .3)
            o = cyl(0, 0, 0, .009, L, maismats()[0], seg=7); o.location = (x, y, bz(x, y) + .012); o.rotation_euler = (math.pi / 2 + rnd.uniform(-.06, .06), 0, rnd.uniform(0, 6.28))
        else:
            setz(rnd.choice(ms), x, y, bz(x, y) + .002, (rnd.uniform(-.12, .12), rnd.uniform(-.12, .12), rnd.uniform(0, 6.28)), rnd.uniform(.7, 1.25))


def stoppeln(reihen, y0, y1, rnd, abst=.17):
    for j in reihen:
        y = y0
        while y < y1:
            x = j * .75 + .375 + rnd.uniform(-.03, .03); h = rnd.uniform(.10, .22)
            o = cyl(0, 0, 0, .0125, h, maismats()[0], r2=.011, seg=7); o.location = (x, y, bz(x, y) + h / 2 - .02); o.rotation_euler = (rnd.uniform(-.28, .05), rnd.uniform(-.14, .14), 0)
            y += abst * rnd.uniform(.75, 1.3)


# ---------------------------------------------------------------- Maehdrescher
def lack(c, name='lack'):
    """Lack mit Staub: unten und in Flecken matt und erdig."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    ge, n = N.new('ShaderNodeNewGeometry'), N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.6; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .65
    tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], n.inputs['Vector'])
    sp = N.new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Position'], sp.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 2.6, .2; L.new(sp.outputs['Z'], mr.inputs['Value'])
    ma = N.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = .24; L.new(mr.outputs[0], ma.inputs[0]); L.new(n.outputs[0], ma.inputs[2])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .56, .92; L.new(ma.outputs[0], r.inputs['Fac'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value, mx.inputs[7].default_value = rgb(c), rgb('#8f7450'); L.new(r.outputs['Color'], mx.inputs[0]); L.new(mx.outputs[2], b.inputs['Base Color'])
    m2 = N.new('ShaderNodeMapRange'); m2.inputs['To Min'].default_value, m2.inputs['To Max'].default_value = .32, .95; L.new(r.outputs['Color'], m2.inputs['Value']); L.new(m2.outputs[0], b.inputs['Roughness'])
    return m


def _huelle():
    return set(bpy.data.objects)


def leer(name, loc=(0, 0, 0), eltern=None):
    e = bpy.data.objects.new(name, None); e.location = loc
    bpy.context.scene.collection.objects.link(e); e.parent = eltern
    return e


def _an(e, alt, achse=(0, 0, 0)):
    """Alles, was seit `alt` neu ist und noch keine Eltern hat, an die Leer-Achse e haengen (Kinder in Weltmassen gebaut)."""
    for o in set(bpy.data.objects) - alt:
        if o.parent is None and o is not e:
            o.parent = e; o.location = Vector(o.location) - Vector(achse)


class Maschine:
    """m = Maschine(); m.stell(x, y, weg)   Spitzen der Abteiler bei y - 1.05; y = Vorderkante Schneidwerk, faehrt nach -y.
    m.vorn = Teile vor dem Fahrer, m.sitz = Punkt fuer den Fahrer (relativ), m.lampen = Lampenpunkte (relativ)."""

    def __init__(s, licht=1.0, fahrer=None):
        s.wurzel = leer('maschine'); alt0 = _huelle()
        rot, gelb, dunkel, creme = lack('#c8392a'), lack('#e2ae2c', 'lack2'), mat('#24262f', .7, noise=.2), lack('#e9dcc0', 'lack3')
        stahl = mat('#b9bcc4', .32, .85, noise=.18, noise_scale=8)
        s.vorn, s.raeder, s.lampen = [], [], []
        # Schneidwerk
        box(0, .80, .32, 6.3, .10, .92, rot, .03); box(0, .72, 1.22, 6.34, .26, .07, rot, .025)
        box(0, .55, .26, 6.1, .75, .06, stahl, .015)
        for q in (-3.13, 3.13):
            prism([(-.95, .18), (.85, .22), (.85, 1.27), (.35, 1.2), (-.4, .75), (-1.0, .32)], .05, rot, (q, 0, 0), (0, 0, 90), .012)
        alt = _huelle(); sch = leer('schnecke', (0, .38, .62), s.wurzel); s.schnecke = sch       # Schnecke: Rohr mit echter Wendel, links und rechts gegenlaeufig
        o = cyl(0, 0, 0, .11, 6.05, stahl, rot=(0, 90, 0)); o.location = (0, .38, .62)
        for sg in (-1, 1):
            V, F, n = [], [], 200
            for i in range(n + 1):
                x = sg * (.1 + 2.9 * i / n); a = sg * i / n * 6.283 * 6.5
                V += [(x, math.cos(a) * .10, math.sin(a) * .10), (x, math.cos(a) * .27, math.sin(a) * .27), (x + .012, math.cos(a) * .27, math.sin(a) * .27)]
                if i:
                    j = 3 * i; F += [(j - 3, j - 2, j + 1, j), (j - 2, j - 1, j + 2, j + 1)]
            me = bpy.data.meshes.new('wendel'); me.from_pydata(V, [], F); me.materials.append(stahl); me.polygons.foreach_set('use_smooth', [True] * len(F))
            ob = bpy.data.objects.new('wendel', me); ob.location = (0, .38, .62); bpy.context.scene.collection.objects.link(ob)
        _an(sch, alt | {sch}, (0, .38, .62))
        for i in range(9):                                                                          # 9 Abteiler, vorn flach und spitz
            x = -3 + i * .75; m = gelb if i % 2 else rot
            V, F, prof = [], [], [(-1.05, .10, .015, .02), (-.85, .15, .06, .07), (-.5, .27, .13, .16), (-.1, .42, .17, .24), (.45, .56, .17, .30)]
            for y, z, bx, bzz in prof:
                V += [(x + math.cos(q / 10 * 6.283) * bx, y, z + math.sin(q / 10 * 6.283) * bzz * .6) for q in range(10)]
            for k in range(4):
                F += [(k * 10 + q, k * 10 + (q + 1) % 10, (k + 1) * 10 + (q + 1) % 10, (k + 1) * 10 + q) for q in range(10)]
            F.append(tuple(range(9, -1, -1)))
            me = bpy.data.meshes.new('abteiler'); me.from_pydata(V, [], F); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(F)); bl._link(bpy.data.objects.new('abteiler', me))
        for i in range(8):                                                                          # Pflueckschienen
            box(-2.625 + i * .75, -.05, .24, .10, .9, .05, stahl, .01)
        # Rumpf
        box(0, 1.75, .62, 1.45, 1.9, .85, dunkel, .08)
        box(0, 4.1, 1.15, 2.95, 4.6, 1.6, rot, .12); box(0, 4.5, 2.7, 2.8, 3.4, .75, rot, .12)
        for q in (-1, 1):
            box(q * 1.49, 4.1, 1.62, .03, 4.2, .16, creme, .008); box(q * 1.485, 4.4, 1.95, .02, 1.6, .5, dunkel, .02)
            prism([(-1.7, 0), (1.7, 0), (2.0, .5), (-2.0, .5)], .05, rot, (q * 1.42, 4.5, 3.42), (0, 0, 90), .01)
        prism([(-1.4, 0), (1.4, 0), (1.65, .5), (-1.65, .5)], .05, rot, (0, 2.85, 3.42), (0, 0, 0), .01)
        cyl(1.05, 3.1, 3.5, .06, .75, dunkel); cyl(1.05, 3.1, 4.2, .075, .1, dunkel)
        for q, y, r, w in ((-1.72, 2.55, .98, .66), (1.72, 2.55, .98, .66), (-1.42, 5.9, .62, .42), (1.42, 5.9, .62, .42)):
            alt = _huelle(); e = leer('rad', (q, y, r), s.wurzel); s.raeder.append((e, r))
            reifen = mat('#191a20', .95, noise=.35, noise_scale=5, color2='#4a3a2b')
            o = cyl(0, 0, 0, r * .93, w, reifen, rot=(0, 90, 0), bevel=.08, seg=56); o.location = (q, y, r)
            o = cyl(0, 0, 0, r * .5, w + .03, gelb, rot=(0, 90, 0), bevel=.03); o.location = (q, y, r)
            o = cyl(0, 0, 0, r * .17, w + .12, dunkel, rot=(0, 90, 0), bevel=.02); o.location = (q, y, r)
            for i in range(22):
                a = i / 22 * 6.283
                for sg in (-1, 1):
                    aa = a + (sg > 0) * .143; o = box(0, 0, 0, w * .52, .07, .075, reifen, .012); o.location = (q + sg * w * .24, y + math.cos(aa) * r * .955, r + math.sin(aa) * r * .955); o.rotation_mode = 'XYZ'; o.rotation_euler = (aa - math.pi / 2, 0, sg * .5)
                    o.rotation_euler = (Euler((aa - math.pi / 2, 0, 0)).to_matrix() @ Euler((0, 0, sg * .5)).to_matrix()).to_euler()
            _an(e, alt | {e}, (q, y, r))
        # Kabine: Rahmen, Scheibe leicht spiegelnd, Innenlicht
        yk = 1.3; s.yk = yk
        box(0, yk + 1.0, 1.95, 1.86, .08, 1.62, mat('#8a6a48', .85), .02); box(0, yk + .2, 1.80, 2.02, 1.85, .16, dunkel, .04)
        box(0, yk + .1, 3.55, 2.3, 2.2, .17, creme, .07); box(0, yk + .1, 3.50, 2.0, 1.9, .06, dunkel, .02)
        s.sitz = (0, yk + .42, 2.02)
        box(0, yk + .66, 2.0, .56, .5, .42, mat('#3a3f4c', .9), .08); box(0, yk + .88, 2.35, .54, .14, .72, mat('#3a3f4c', .9), .06); box(0, yk + .87, 3.02, .3, .1, .2, mat('#3a3f4c', .9), .05)
        for q in (-1, 1):
            s.vorn.append(box(q * .97, yk - .78, 1.9, .075, .075, 1.68, dunkel, .02)); box(q * .97, yk + .95, 1.9, .075, .075, 1.68, dunkel, .02); box(q * .985, yk + .1, 1.9, .03, 1.7, .42, rot, .01)
        s.vorn.append(box(0, yk - .80, 1.80, 2.02, .1, .40, rot, .04)); s.vorn.append(box(0, yk - .82, 2.19, 1.9, .12, .035, dunkel, .012)); s.vorn.append(box(0, yk - .84, 3.42, 2.14, .14, .17, creme, .04))
        s.vorn.append(tube([(-.72, yk - .87, 2.225), (.2, yk - .885, 2.25)], .012, dunkel))         # Wischer
        for q in (-1, 1):
            tube([(q * 1.02, yk - .7, 3.3), (q * 1.5, yk - .95, 3.25), (q * 1.5, yk - .95, 2.9)], .02, dunkel); box(q * 1.5, yk - .95, 2.42, .24, .06, .52, dunkel, .03)
            tube([(q * 1.15, yk - .5, 1.85), (q * 1.15, yk - .5, 2.75), (q * 1.15, yk + .7, 2.75), (q * 1.15, yk + .7, 1.85)], .018, gelb)
        for k in range(5):
            box(1.28, yk - .35 + k * .02, .55 + k * .27, .42, .22, .03, dunkel, .008)
        l = bpy.data.lights.new('innen', 'AREA'); l.energy, l.size, l.color = 16 * licht, .5, rgb('#ffd9a0')[:3]; o = bpy.data.objects.new('innen', l); o.location = (0, yk - .25, 3.46); o.rotation_euler = (math.radians(-18), 0, 0); bpy.context.scene.collection.objects.link(o)
        # sechs Scheinwerfer
        lampe = mat('#fff1c8', .3, emit=14)
        for x, z, r in ((-.86, 3.80, .10), (-.52, 3.80, .10), (.52, 3.80, .10), (.86, 3.80, .10), (-1.22, 1.98, .13), (1.22, 1.98, .13)):
            y = yk - (.88 if z > 3 else -.02)
            o = cyl(0, 0, 0, r * 1.25, .15, dunkel, rot=(90, 0, 0), bevel=.02); o.location = (x, y + .05, z)
            ball(x, y - .02, z, r, lampe, scale=(1, .4, 1), sub=3); s.lampen.append((x, y - .08, z))
            l = bpy.data.lights.new('s', 'SPOT'); l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size, l.color = 950 * licht, math.radians(80), .8, .10, rgb('#ffe6b4')[:3]
            o = bpy.data.objects.new('s', l); o.location = (x, y - .16, z); o.rotation_euler = Vector((x * .35, -1, -.24 if z > 3 else -.06)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
        ball(0, yk + .1, 3.80, .09, mat('#ff9a2f', .3, emit=4), sub=3)
        _an(s.wurzel, alt0 | {s.wurzel})

    def stell(s, x, y, weg=None, nick=0, hub=0):
        """weg = gefahrene Strecke in m (dreht Raeder und Schnecke), nick in rad, hub in m."""
        s.wurzel.location = (x, y, hub); s.wurzel.rotation_euler = (nick, 0, 0)
        if weg is not None:
            for e, r in s.raeder:
                e.rotation_euler = (weg / r, 0, 0)                                                  # faehrt nach -y: oben laeuft nach vorn
            s.schnecke.rotation_euler = (weg * 5.2, 0, 0)


from mathutils import Euler


# ---------------------------------------------------------------- Himmel, Licht
def nacht(k=.5, mond=.55, oben='#070b22', unten='#1c2656'):
    bl._sun((42, 0, -38), mond, '#9db4ff', 1.2)
    bl._world(oben, unten, k)


def sterne(n=260, seed=4, r=300, zmin=.05):
    rnd = random.Random(seed); V, F = [], []
    for _ in range(n):
        a, el = rnd.uniform(-1.3, 1.3), rnd.uniform(zmin, 1.0); g = r * .0009 * (.4 + rnd.random() ** 3 * 1.4)
        p = Vector((math.sin(a) * math.cos(el), math.cos(a) * math.cos(el), math.sin(el))) * r; u = p.cross(Vector((0, 0, 1))).normalized() * g; v = u.cross(p).normalized() * g
        i = len(V); V += [tuple(p + u), tuple(p + v), tuple(p - u), tuple(p - v)]; F.append((i, i + 1, i + 2, i + 3))
    me = bpy.data.meshes.new('sterne'); me.from_pydata(V, [], F); me.materials.append(mat('#dfe6ff', emit=1.1)); o = bl._link(bpy.data.objects.new('sterne', me))
    o.visible_diffuse = o.visible_glossy = o.visible_shadow = False
    return o


def baeume(x0, x1, y, n, rnd, r=2.4, c=('#0f1a22', '#13212b')):
    for i in range(n):
        ball(x0 + (x1 - x0) * i / n + rnd.uniform(-.6, .6), y + rnd.uniform(-3, 3), r * rnd.uniform(.3, .9), r * rnd.uniform(.75, 1.35), mat(rnd.choice(c), 1, noise=.3), lumpy=.35, sub=3)
