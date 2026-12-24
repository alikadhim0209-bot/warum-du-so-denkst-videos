"""Folge 8, Kulissen Gruppe 1: gemeinsame Helfer (Rummel, Oben, Stadion, Bushaltestelle, Sportplatz, Treppe). Keine eigene Kulisse.
Fahrten mit Probe wie in Folge 7 (sets/e7_g2hilfe.py): E7_PROBE=<ordner> python3 sets/<name>.py --view t --fahrt t_tot  rechnet nur kleine Bilder mit Testfiguren."""
import os, sys, math, random
import numpy as np
import bpy, bmesh
import bl
from bl import mat, M, rgb, cyl, ball, tube, text, prism, ROOT
from mathutils import Vector, Matrix
from e7_g1hilfe import box, fein, bau, neu, licht_egal, walze, flaechen, wand, verlauf, lk
from e7_g2hilfe import kopie, verschmelzen, sonnen_weg, quelle, fahrten
from e5_winter import kahl as _kahl, drin, grenzen, fort

# Halme, Laub, Tupfen: gezeichnet, aber ohne Tiefe (sonst lauter winzige Luecken in der Fahrt)
OHNE_TIEFE = ('halme', 'laubz', 'lawn')
_geo_roh = bl._geometrie


def _geometrie():
    weg = [o for o in bpy.context.scene.objects if o.name.split('.')[0] in OHNE_TIEFE and o.visible_camera]
    for o in weg:
        o.visible_camera = False
    bpy.context.view_layer.update()
    r = _geo_roh()
    for o in weg:
        o.visible_camera = True
    return r


bl._geometrie = _geometrie


def netz(V, F, m, name='n', glatt=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(V, [], F)
    ob = lk(bpy.data.objects.new(name, me), m)
    if glatt:
        for p in me.polygons:
            p.use_smooth = True
    return ob


_ico = {}


def tupfen(P, m, r=.05, sub=1, scale=(1, 1, 1), var=0.0, name='tupfen'):
    """Sehr viele kleine Kugeln als EIN Netz (Gluehbirnen, Mandeln, Beeren)."""
    if not len(P):
        return None
    if sub not in _ico:
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=max(1, sub), radius=1)
        _ico[sub] = (np.array([v.co[:] for v in bm.verts]), np.array([[v.index for v in f.verts] for f in bm.faces]))
        bm.free()
    v, f = _ico[sub]
    P = np.asarray(P, float).reshape(-1, 3)
    n = len(P)
    R = np.broadcast_to(np.asarray(r, float), (n,)).copy()
    if var:
        R *= np.random.default_rng(3).uniform(1 - var, 1 + var, n)
    V = (v[None] * np.asarray(scale)[None, None]) * R[:, None, None] + P[:, None]
    F = (f[None] + (np.arange(n) * len(v))[:, None, None]).reshape(-1, 3)
    me = bpy.data.meshes.new(name)
    me.vertices.add(n * len(v)); me.vertices.foreach_set('co', V.reshape(-1))
    me.loops.add(len(F) * 3); me.loops.foreach_set('vertex_index', F.reshape(-1))
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, len(F) * 3, 3))
    me.update(calc_edges=True)
    for p in me.polygons:
        p.use_smooth = True
    return lk(bpy.data.objects.new(name, me), m)


def linien(polys, r, m, res=1, zu=False):
    """Viele Rohre (Streben, Kabel, Netze) als EIN Objekt."""
    cu = bpy.data.curves.new('linien', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', r, res
    for pts in polys:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            sp.points[i].co = (*p, 1)
        sp.use_cyclic_u = zu
    return lk(bpy.data.objects.new('linien', cu), m)


# ---------- November ----------
LAUB = ('#d9972e', '#c8702a', '#e3b545', '#a8552a')


def laub(punkte, m_cols=LAUB, s=.075, hoch=.03, z=.006):
    """Einzelne Blaetter auf dem Boden. punkte = [(x, y)] oder [(x, y, z)]"""
    G = {c: ([], []) for c in m_cols}
    for p in punkte:
        x, y = p[0], p[1]
        zz = (p[2] if len(p) > 2 else 0) + z
        V, F = G[random.choice(m_cols)]
        a, q = random.random() * 6.28, s * random.uniform(.6, 1.25)
        c, d = math.cos(a) * q, math.sin(a) * q
        h1, h2 = random.uniform(0, hoch), random.uniform(0, hoch)
        i = len(V)
        V += [(x - c, y - d, zz), (x - d * .55, y + c * .55, zz + h1), (x + c, y + d, zz + h2 * .5), (x + d * .55, y - c * .55, zz + h2)]
        F.append((i, i + 1, i + 2, i + 3))
    for c, (V, F) in G.items():
        if F:
            netz(V, F, mat(c, .9), 'laubz')


def laubflaeche(x0, y0, x1, y1, n, frei=None, **k):
    P = []
    while len(P) < n:
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        if frei and frei(x, y):
            n -= 1
            continue
        P.append((x, y))
    laub(P, **k)


def laubecke(x, y, r, n=60, **k):
    """Zusammengewehtes Laub"""
    laub([(x + random.gauss(0, r), y + random.gauss(0, r * .6)) for _ in range(n)], hoch=.07, **k)


def kahlbaum(x, y, h=6.0, s=1.0, seed=0, c='#7d5a44', blaetter=0, cols=('#e8b93c', '#f0ca55', '#d99a2e'), r=.13):
    """Kahler Baum; blaetter > 0: so viele gelbe Blatttupfen haengen noch (Birke)."""
    N = neu(lambda: _kahl(0, 0, h, s, c, seed=seed, snow=False))
    N = verschmelzen(N)
    if blaetter:
        o = N[0]
        co = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', co)
        co = co.reshape(-1, 3); co = co[co[:, 2] > h * .5]
        rg = np.random.default_rng(seed + 5)
        P = co[rg.integers(0, len(co), blaetter)] + rg.normal(0, r * 1.1, (blaetter, 3))
        for j, cc in enumerate(cols):
            N.append(tupfen(P[j::len(cols)], mat(cc, .9), r, 1, (1, 1, .7), .35, 'krone'))
    for o in N:
        o.matrix_basis = Matrix.Translation((x, y, 0)) @ o.matrix_basis
    return N


def halme(x0, y0, x1, y1, n, cols=('#a9a24e', '#8f9a45', '#c0b05e'), h=.06, frei=None):
    """Kurzes Gras als Halme, ohne Tiefe."""
    for c in cols:
        V, F = [], []
        for _ in range(n // len(cols)):
            x, y = random.uniform(x0, x1), random.uniform(y0, y1)
            if frei and frei(x, y):
                continue
            a, q, i = random.random() * 6.28, random.uniform(.5, 1.3) * h, len(V)
            dx, dy = math.cos(a) * .012, math.sin(a) * .012
            V += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + random.uniform(-.03, .03), y + random.uniform(-.03, .03), q)]
            F.append((i, i + 1, i + 2))
        if F:
            netz(V, F, mat(c, .9), 'halme')


def pappel(x, y, h=9.0, seed=0, c='#80624c', blaetter=60):
    """Schlanke kahle Pappel, oben noch ein paar gelbe Blaetter"""
    R = random.Random(seed * 31 + 7)
    P = [[(x, y, 0), (x + .04, y, h * .5), (x, y, h * .97)]]
    A = []
    for i in range(34):
        z = h * (.16 + .74 * i / 34)
        a, L = R.uniform(0, 6.28), (h * .1 + h * .09 * math.sin(math.pi * i / 34)) * R.uniform(.7, 1.1)
        p1 = (x + math.cos(a) * L * .32, y + math.sin(a) * L * .32, z + L * .75)
        p2 = (x + math.cos(a) * L * .42, y + math.sin(a) * L * .42, z + L * 1.6)
        A.append([(x, y, z), p1, p2])
        for q in (-.5, .6):
            A.append([p1, (p1[0] + math.cos(a + q) * L * .16, p1[1] + math.sin(a + q) * L * .16, p1[2] + L * .7)])
    m = mat(c, .9, noise=.25, noise_scale=5)
    cyl(x, y, 0, .15, h * .6, m, r2=.09, seg=12)
    N = [linien(P, .07, m, 2), linien(A, .034, m)]
    if blaetter:
        Q = [R.choice(A)[1:] for _ in range(blaetter)]
        Q = [q[-1] for q in Q]
        N.append(tupfen([(a + R.gauss(0, .12), b + R.gauss(0, .12), d + R.gauss(0, .15)) for a, b, d in Q], mat('#e3b03a', .9), .1, 1, (1, 1, .8), .3, 'krone'))
    return N


def himmel(stufen, k=.7, glut=None, gc='#ffd27a', gp=40, gs=.6):
    """Himmel mit Farbstufen [(0 Horizont .. 1 oben, farbe)], dazu weicher Schein um die Richtung glut."""
    w = bpy.data.worlds.new('w8')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    out, bg, tc, sp, r = N('ShaderNodeOutputWorld'), N('ShaderNodeBackground'), N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    while len(e) < len(stufen):
        e.new(.5)
    for q, (p, c) in zip(e, stufen):
        q.position = p
    for q, (p, c) in zip(e, stufen):
        q.color = rgb(c)
    L(tc.outputs['Generated'], sp.inputs[0]); L(sp.outputs['Z'], r.inputs['Fac'])
    col = r.outputs['Color']
    if glut:
        dt, pw, ml, mc = N('ShaderNodeVectorMath'), N('ShaderNodeMath'), N('ShaderNodeMath'), N('ShaderNodeMix')
        dt.operation = 'DOT_PRODUCT'
        dt.inputs[1].default_value = Vector(glut).normalized()
        L(tc.outputs['Generated'], dt.inputs[0])
        pw.operation, pw.use_clamp = 'POWER', True
        L(dt.outputs['Value'], pw.inputs[0]); pw.inputs[1].default_value = gp
        ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = gs
        L(pw.outputs[0], ml.inputs[0])
        mc.data_type = 'RGBA'
        L(ml.outputs[0], mc.inputs[0]); L(col, mc.inputs[6]); mc.inputs[7].default_value = rgb(gc)
        col = mc.outputs[2]
    L(col, bg.inputs['Color'])
    lp, mx = N('ShaderNodeLightPath'), N('ShaderNodeMix')
    mx.data_type = 'FLOAT'
    mx.inputs[2].default_value, mx.inputs[3].default_value = k, 1.0
    L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(mx.outputs[0], bg.inputs['Strength']); L(bg.outputs[0], out.inputs[0])


def sonne(richtung, kraft, farbe='#fff0d2', weich=2.0, schatten=True):
    """Sonne nach Lichtrichtung (wohin das Licht laeuft)"""
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy, l.color, l.angle, l.use_shadow = kraft, rgb(farbe)[:3], math.radians(weich), schatten
    o = bpy.data.objects.new('sun', l)
    o.rotation_euler = Vector(richtung).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def wolke(x, y, z, s, c='#ffffff', e=.4):
    m = mat(c, 1, emit=e)
    for i in range(8):
        t = (i - 3.5) / 3.5
        licht_egal(ball(x + t * 1.9 * s, y + random.uniform(-.3, .3) * s, z + (1 - t * t) * .5 * s * random.uniform(.5, 1.2), (.42 + .5 * (1 - t * t)) * s * random.uniform(.8, 1.1), m, scale=(1.2, .8, .7), lumpy=.08, sub=3))


def fernhaus(x, y, w=8, d=7, h=7, wall='#e8c8a0', dach='#a8543c', rot=0, fenster='#8fb4d0', an=0.0, stock=3, sp=4, first=True):
    """Einfaches Haus fuer weit hinten: wenige Flaechen. an = Anteil erleuchteter Fenster."""
    def f():
        box(0, 0, 0, w, d, h, mat(wall, .95, noise=.05, noise_scale=1), 0)
        rh = d * .5 if first else w * .4
        if first:
            prism([(-d / 2 - .3, 0), (d / 2 + .3, 0), (0, rh)], w + .5, mat(dach, .9, noise=.2, noise_scale=1.5), (0, 0, h), (0, 0, 90))
        else:
            prism([(-w / 2 - .3, 0), (w / 2 + .3, 0), (0, rh)], d + .5, mat(dach, .9, noise=.2, noise_scale=1.5), (0, 0, h))
        A, B, R_ = [], [], []
        fh = h / stock
        for i in range(stock):
            for j in range(sp):
                cx, z0 = (j + .5) * w / sp - w / 2, i * fh + fh * .28
                a, b = min(.55, w / sp * .28), fh * .5
                q = [(cx - a, -d / 2 - .04, z0), (cx + a, -d / 2 - .04, z0), (cx + a, -d / 2 - .04, z0 + b), (cx - a, -d / 2 - .04, z0 + b)]
                (B if random.random() < an else A).append(q)
                R_.append([(cx - a - .12, -d / 2 - .02, z0 - .12), (cx + a + .12, -d / 2 - .02, z0 - .12), (cx + a + .12, -d / 2 - .02, z0 + b + .1), (cx - a - .12, -d / 2 - .02, z0 + b + .1)])
        flaechen(R_, mat('#fff3dc', .8))
        if A:
            flaechen(A, mat(fenster, .4, emit=.12))
        if B:
            flaechen(B, mat('#ffd27a', .5, emit=1.7))
        box(w * .25, 0, h + rh * .5, .7, .7, rh * .5 + .8, mat('#9a5a48', .9), 0)
    return bau(f, x, y, 0, rot)


def huegel(x, y, w, d, h, c, lump=.12):
    o = ball(x, y, -2, 1, mat(c, 1, noise=.18, noise_scale=4), lumpy=lump, sub=5)
    o.scale = (w, d, h)
    return o


def rohrzug(P, r, m, zu=False):
    return tube(P, r, m, zu)
