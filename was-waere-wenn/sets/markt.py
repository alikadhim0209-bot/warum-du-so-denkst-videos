"""Marktplatz beim Stadtfest mit Bergstrasse und Brunnen (Hauptkulisse).
Welt: Platz x -14..14, y -19..9 (z=0). Bergstrasse steigt ab y=12 nach +y an, oben (y>34) Brunnenplatz, dahinter Kirche.
Westen: Fachwerkhaeuser + Buden, Osten: Hecke mit Blumenbeet, Suedost-Ecke frei fuer die Huepfburg.
Ansichten: a Totale, b Strasse von unten, c oben am Brunnen, d Halbtotale Buehne/Buden, e Hecke, f Bordstein, g Huepfburg-Ecke.
"""
import numpy as np
import bl
from bl import *
from mathutils import Matrix, Euler

reset(11)
rs = np.random.RandomState(5)
WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None

# ------------------------------------------------------------------ Gruppen / Platzieren
_stack = []
_link0 = bl._link


def _mylink(ob, m=None):
    _link0(ob, m)
    if _stack:
        _stack[-1].append(ob)
    return ob


bl._link = _mylink


class At:
    """with At(x,y,z,rot,scale) as g:  alles darin wird gemeinsam verschoben/gedreht; g.obs = Objekte."""
    def __init__(s, x=0, y=0, z=0, rot=0, scale=1):
        s.m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(scale, 4)

    def __enter__(s):
        s.obs = []
        _stack.append(s.obs)
        return s

    def __exit__(s, *a):
        _stack.pop()
        for o in s.obs:
            o.matrix_basis = s.m @ o.matrix_basis
        if _stack:
            _stack[-1].extend(s.obs)


def merge(obs):
    """Objekte zu einem Mesh verschmelzen (fuer Kopien). Gibt das Mesh zurueck, Originale verschwinden."""
    bm = bmesh.new()
    mats = []
    dg = None
    for o in obs:
        if o.type != 'MESH':
            dg = dg or bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)) if o.name else None
        else:
            me = o.data
        n0 = len(bm.faces)
        v0 = len(bm.verts)
        bm.from_mesh(me)
        bm.verts.ensure_lookup_table()
        bm.faces.ensure_lookup_table()
        mw = o.matrix_basis.copy()
        for v in bm.verts[v0:]:
            v.co = mw @ v.co
        m = o.data.materials[0]
        if m not in mats:
            mats.append(m)
        i = mats.index(m)
        for f in bm.faces[n0:]:
            f.material_index = i
    me = bpy.data.meshes.new('merged')
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    for o in obs:
        bpy.data.objects.remove(o)
    return me


def proto(fn):
    g = At()
    with g:
        fn()
    for st in _stack:
        for o in g.obs:
            if o in st:
                st.remove(o)
    return merge(g.obs)


def put(me, x, y, z=0, rot=0, s=1):
    ob = bpy.data.objects.new('i', me)
    ob.location = (x, y, z)
    ob.rotation_euler = (0, 0, math.radians(rot))
    ob.scale = (s, s, s) if not isinstance(s, tuple) else s
    return _mylink(ob)


# ------------------------------------------------------------------ Massen-Mesh (numpy)
def vmat(rough=.8, var=.12, scale=14, bump=0.0, key={}):
    k = (rough, var, scale, bump)
    if k in key:
        return key[k]
    m = bpy.data.materials.new('v')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    b.inputs['Roughness'].default_value = rough
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'Col'
    out = at.outputs['Color']
    if var or bump:
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 3
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        mr = nt.nodes.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value = .3
        mr.inputs['From Max'].default_value = .7
        mr.inputs['To Min'].default_value = 1 - var
        mr.inputs['To Max'].default_value = 1 + var
        nt.links.new(n.outputs[0], mr.inputs['Value'])
        vm = nt.nodes.new('ShaderNodeVectorMath')
        vm.operation = 'SCALE'
        nt.links.new(out, vm.inputs[0])
        nt.links.new(mr.outputs[0], vm.inputs['Scale'])
        out = vm.outputs[0]
        if bump:
            bp = nt.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            nt.links.new(n.outputs[0], bp.inputs['Height'])
            nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    nt.links.new(out, b.inputs['Base Color'])
    key[k] = m
    return m


def multi(tv, tf, R, loc, col, m, smooth=True):
    """Vorlage (Punkte tv, Flaechen tf) N-mal: R (N,3,3) mit Spalten = Achsen, loc (N,3), col (N,3) linear."""
    tv = np.asarray(tv, float)
    N = len(loc)
    if not N:
        return None
    nv = len(tv)
    V = np.einsum('nij,vj->nvi', R, tv) + np.asarray(loc)[:, None, :]
    lv = np.concatenate([np.asarray(f) for f in tf])
    lt = np.array([len(f) for f in tf])
    L = (lv[None] + (np.arange(N) * nv)[:, None]).ravel()
    tot = np.tile(lt, N)
    st = np.concatenate([[0], np.cumsum(tot)[:-1]])
    me = bpy.data.meshes.new('multi')
    me.vertices.add(N * nv)
    me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(len(L))
    me.loops.foreach_set('vertex_index', L.astype(np.int32))
    me.polygons.add(len(tot))
    me.polygons.foreach_set('loop_start', st.astype(np.int32))
    me.polygons.foreach_set('loop_total', tot.astype(np.int32))
    me.polygons.foreach_set('use_smooth', np.full(len(tot), smooth))
    C = np.ones((N, nv, 4), np.float32)
    C[:, :, :3] = np.asarray(col)[:, None, :]
    a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    a.data.foreach_set('color', C.ravel())
    me.update(calc_edges=True)
    me.validate()
    return _mylink(bpy.data.objects.new('multi', me), m)


def lin(cols):
    return np.array([rgb(c)[:3] for c in cols])


def pick(cols, n, jit=.08):
    c = lin(cols)[rs.randint(0, len(cols), n)]
    return np.clip(c * (1 + rs.uniform(-jit, jit, (n, 1))), 0, 1)


def rotz(a, sx=1, sy=1, sz=1):
    a = np.asarray(a, float)
    R = np.zeros((len(a), 3, 3))
    R[:, 0, 0] = np.cos(a) * sx
    R[:, 1, 0] = np.sin(a) * sx
    R[:, 0, 1] = -np.sin(a) * sy
    R[:, 1, 1] = np.cos(a) * sy
    R[:, 2, 2] = sz
    return R


# ------------------------------------------------------------------ Gelaende
Y0, Y1, GRAD = 12.0, 34.0, .27


def H(y):
    k = .7
    sp = lambda t: k * np.logaddexp(0, np.asarray(t, float) / k)
    r = GRAD * (sp(y - Y0) - sp(y - Y1))
    return float(r) if np.ndim(r) == 0 else r


ZTOP = H(60)
ST = 3.2           # halbe Strassenbreite


def hgrid(x0, x1, y0, y1, res, m, dz=0.0):
    nx, ny = max(1, int((x1 - x0) / res)), max(1, int((y1 - y0) / res))
    X, Y = np.meshgrid(np.linspace(x0, x1, nx + 1), np.linspace(y0, y1, ny + 1))
    V = np.stack([X.ravel(), Y.ravel(), H(Y.ravel()) + dz], 1)
    F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    me = bpy.data.meshes.new('hg')
    me.from_pydata(V.tolist(), [], F)
    bl._smooth(me)
    return _mylink(bpy.data.objects.new('hg', me), m)


# Pflasterstein-Vorlage: runder Quader
def stone_tpl(n=14):
    a, f = [], []
    ring = []
    for i in range(n):
        t = (i + .5) / n * 2 * math.pi
        c, q = math.cos(t), math.sin(t)
        e = 2 / 3.2                         # Superellipse: weiches Viereck
        ring.append((.5 * math.copysign(abs(c) ** e, c), .5 * math.copysign(abs(q) ** e, q)))
    for k_, z in ((1, -.35), (1.0, -.08), (.9, .045), (.62, .11)):
        a += [(x * k_, y * k_, z) for x, y in ring]
    for k in range(3):
        for i in range(n):
            j = (i + 1) % n
            f.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    f.append(tuple(3 * n + i for i in range(n)))
    return a, f


def cobbles(x0, x1, y0, y1, inside, cols, s=.25, arc=.42, wl=3.2, dz=0.0):
    """Pflaster in Segmentboegen; inside(x,y)->bool-Maske."""
    ny, nx = int((y1 - y0) / s) + 6, int((x1 - x0) / s) + 1
    j, i = np.meshgrid(np.arange(ny), np.arange(nx), indexing='ij')
    x = x0 + (i + .5 * (j % 2)) * s + rs.uniform(-.018, .018, i.shape)
    ph = x / wl * 2 * np.pi
    y = y0 - .5 + j * s + arc * np.abs(np.cos(ph / 2)) + rs.uniform(-.014, .014, i.shape)
    sl = -arc * np.sin(ph / 2) * np.sign(np.cos(ph / 2)) * np.pi / wl
    x, y, sl = x.ravel(), y.ravel(), sl.ravel()
    k = inside(x, y)
    x, y, sl = x[k], y[k], sl[k]
    n = len(x)
    a = np.arctan(sl) + rs.uniform(-.06, .06, n)
    R = rotz(a, 1, 1, 1)
    q = s * rs.uniform(.86, .95, n)
    R[:, :, 0] *= q[:, None]
    R[:, :, 1] *= (s * rs.uniform(.86, .95, n))[:, None]
    R[:, :, 2] *= .2
    g = (H(y + .05) - H(y - .05)) / .1          # Neigung
    R[:, 2, 0] = R[:, 1, 0] * g
    R[:, 2, 1] = R[:, 1, 1] * g
    loc = np.stack([x, y, H(y) - .022 + dz + rs.uniform(-.006, .006, n)], 1)
    tv, tf = stone_tpl()
    # grossflaechige Farbflecken
    c = pick(cols, n, .1)
    big = .5 + .5 * np.sin(x * .55 + 1.3 * np.sin(y * .4)) * np.sin(y * .47 + .8)
    c *= (.9 + .18 * big)[:, None]
    return multi(tv, tf, R, loc, c, vmat(.72, .1, 9))


SQ_COLS = ['#d6b68d', '#c8a684', '#e0c39a', '#ba9f8c', '#ceb196', '#b89c90']
STR_COLS = ['#b8aaa4', '#a89c9e', '#c8b8a8', '#9d9396', '#bdab9c']
grout = mat('#8a7264', 1, noise=.2)
hgrid(-90, 90, -110, 110, 1.6, mat('#79b84a', 1, noise=.25, noise_scale=.25), -.12)
hgrid(-15, 15, -20, 11.8, .8, grout, -.02)
hgrid(-6, 6, 11, 34, .4, mat('#8c7d78', 1, noise=.2), -.02)
hgrid(-12, 12, 33.6, 50, .6, mat('#8c7d78', 1, noise=.2), -.021)
cobbles(-14.2, 14.2, -19.6, 9, lambda x, y: (y < 9) & (y > -19.4) & (np.abs(x) < 14) & ~((x > 11.6) & (y < 8.4) & (y > -9.2)), SQ_COLS)
cobbles(-3.3, 3.3, 9, 34.4, lambda x, y: (np.abs(x) < ST - .02) & (y >= 9) & (y < 34.4), STR_COLS, s=.25, arc=.5, wl=6.6)
cobbles(-11.5, 11.5, 34.4, 49.5, lambda x, y: (y >= 34.4), STR_COLS + SQ_COLS[:2], s=.25)

# Gehwege (Platten) + Bordsteine
pl_t = [(-.5, -.5, -.5), (.5, -.5, -.5), (.5, .5, -.5), (-.5, .5, -.5), (-.5, -.5, .4), (.5, -.5, .4), (.5, .5, .4), (-.5, .5, .4),
        (-.47, -.47, .5), (.47, -.47, .5), (.47, .47, .5), (-.47, .47, .5)]
pl_f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10), (7, 4, 8, 11), (8, 9, 10, 11)]


def slabs(cells, cols, thick=.3, top=.14):
    c = np.array(cells, float)      # x,y,sx,sy
    n = len(c)
    R = np.zeros((n, 3, 3))
    g = (H(c[:, 1] + .05) - H(c[:, 1] - .05)) / .1
    R[:, 0, 0] = c[:, 2]
    R[:, 1, 1] = c[:, 3]
    R[:, 2, 1] = c[:, 3] * g
    R[:, 2, 2] = thick
    loc = np.stack([c[:, 0], c[:, 1], H(c[:, 1]) + top - thick / 2 + rs.uniform(-.004, .004, n)], 1)
    return multi(pl_t, pl_f, R, loc, pick(cols, n, .08), vmat(.8, .08, 7), smooth=False)


cells = []
for sgn in (-1, 1):
    for iy in range(int((34 - 9.2) / .5)):
        yy = 9.45 + iy * .5
        for ix in range(4):
            xx = ST + .22 + (ix + .5) * .5
            cells.append((sgn * xx, yy, .485, .485))
    for ix in range(17):
        for iy in range(4):
            xx = ST + 2.22 + (ix + .5) * .5
            cells.append((sgn * xx, 9.45 + iy * .5, .485, .485))
slabs(cells, ['#d9b48c', '#cfa67f', '#dfbf99', '#c79f7e'])
kerbs = []
for sgn in (-1, 1):
    kerbs += [(sgn * (ST + .1), 9.0 + .5 + i * .9, .2, .885) for i in range(28)]
kx = [(sgn * (ST + .1 + i * .9), 9.1, .885, .2) for sgn in (-1, 1) for i in range(1, 13)]
slabs(kerbs, ['#cfc4bb', '#c2b6ae', '#d8cdc2'], .32, .15)
slabs(kx, ['#cfc4bb', '#c2b6ae', '#d8cdc2'], .32, .15)
for sgn in (-1, 1):
    cyl(sgn * (ST + .28), 9.2, -.1, .27, .25, mat('#cfc4bb', noise=.1), bevel=.02)

# ------------------------------------------------------------------ Haeuser
T1, T2, T3 = '#7a4527', '#5f3520', '#8c5430'


def beam(x0, z0, x1, z1, y, w, m, t=.1):
    """Balken in der Fassadenebene."""
    d = math.hypot(x1 - x0, z1 - z0)
    me_ob = box(0, 0, 0, d, t, w, m, .012, seg=1)
    me_ob.location = ((x0 + x1) / 2, y, (z0 + z1) / 2)
    me_ob.rotation_euler = (0, -math.atan2(z1 - z0, x1 - x0), 0)
    return me_ob


FL_T = None


def blossoms(n, x0, x1, y0, y1, z0, z1, cols, r=.045):
    """Bluetenpolster fuer Blumenkaesten."""
    t = (1 + 5 ** .5) / 2
    v = np.array([(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]) / 1.9
    f = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    q = r * rs.uniform(.7, 1.25, n)
    R = np.zeros((n, 3, 3))
    for i in range(3):
        R[:, i, i] = q
    loc = np.stack([rs.uniform(x0, x1, n), rs.uniform(y0, y1, n), rs.uniform(z0, z1, n)], 1)
    return multi(v, f, R, loc, pick(cols, n), vmat(.9, 0))


GER = ['#ff4d5e', '#ff6fa3', '#ffd23e', '#ff8a3c']
_wp = {}


def win_mesh(w, h, sh, box_):
    """Fenster (Aussenflaeche y=0, zeigt nach -y, x mittig, z=0 = Brust)."""
    k = (w, h, sh, box_)
    if k in _wp:
        return _wp[k]

    def f():
        fr = mat('#fff4df', .6)
        box(0, .0, 0, w, .06, h, mat('#5f9fc4', .15, emit=.08), 0)
        for s in (-1, 1):       # Vorhaenge
            box(s * w * .34, -.028, h * .02, w * .26, .02, h * .96, mat('#ffe9c9', .9), 0)
        for s in (-1, 1):
            box(s * w / 2, -.045, -.04, .09, .11, h + .08, fr, .015, seg=2)
        for z in (-.05, h - .04):
            box(0, -.05, z, w + .09, .13, .09, fr, .015, seg=2)
        box(0, -.05, 0, .055, .09, h, fr, .01, seg=1)
        for z in (.36, .68):
            box(0, -.05, h * z, w, .08, .04, fr, .01, seg=1)
        if sh:
            for s in (-1, 1):
                box(s * (w / 2 + .27), -.05, -.03, .4, .06, h + .06, mat(sh, .7), .015, seg=2)
                for i in range(7):
                    box(s * (w / 2 + .27), -.09, .06 + i * (h - .1) / 7, .3, .03, .05, mat(sh, .7), .008, seg=1)
        if box_:
            box(0, -.24, -.3, w + .1, .26, .22, mat('#a4592f', wood=True), .025, seg=2)
            ball(0, -.24, -.06, 1, mat('#4f9a3c', .9, noise=.3, noise_scale=9), scale=(w / 2 + .05, .17, .12), lumpy=.35, sub=3)
        else:
            box(0, -.12, -.12, w + .22, .22, .07, fr, .015, seg=2)
    _wp[k] = proto(f)
    return _wp[k]


def fassade(w, z0, fh, floors, cols, sh, tm, flow=.7, y=0.0, ww=.86, brace=True, wh=1.25):
    """Fachwerk-Obergeschosse auf der Ebene y (Vorderseite -y). z0 = Unterkante."""
    for f in range(floors):
        z = z0 + f * fh
        beam(-w / 2, z + .1, w / 2, z + .1, y - .03, .2, tm, .14)
        beam(-w / 2, z + fh - .08, w / 2, z + fh - .08, y - .03, .15, tm, .12)
        cw = w / cols
        for i in range(cols + 1):
            x = -w / 2 + i * cw
            x = min(max(x, -w / 2 + .09), w / 2 - .09)
            beam(x, z + .1, x, z + fh - .1, y - .03, .16, tm, .12)
        for i in range(cols):
            xc = -w / 2 + (i + .5) * cw
            edge = i in (0, cols - 1)
            beam(xc - cw / 2, z + .84, xc + cw / 2, z + .84, y - .02, .12, tm, .1)
            # Kreuz unter dem Fenster
            if brace:
                if (i + f) % 2 == 0:
                    beam(xc - cw / 2 + .1, z + .2, xc + cw / 2 - .1, z + .8, y - .012, .09, tm, .08)
                    beam(xc - cw / 2 + .1, z + .8, xc + cw / 2 - .1, z + .2, y - .008, .09, tm, .08)
                else:
                    beam(xc - .25, z + .2, xc - .25, z + .8, y - .012, .09, tm, .08)
                    beam(xc + .25, z + .2, xc + .25, z + .8, y - .012, .09, tm, .08)
            bx = random.random() < flow
            put(win_mesh(ww, wh, sh, bx), xc, y - .03, z + .98)
            if bx:
                blossoms(26, xc - ww / 2, xc + ww / 2, y - .42, y - .16, z + .88, z + 1.04, random.choice([GER[:1], GER[1:2], GER[:3], ['#ffffff', '#ff6fa3']]))


TILE_V = [(-.5, 0, 0), (.5, 0, 0), (.5, .72, 0), (.33, .92, 0), (0, 1, 0), (-.33, .92, 0), (-.5, .72, 0)]
TILE_V = TILE_V + [(x, y, -1) for x, y, z in TILE_V]
TILE_F = [(0, 1, 2, 3, 4, 5, 6)] + [(i, 7 + i, 7 + (i + 1) % 7, (i + 1) % 7) for i in range(7)]


def dach(w, d, z, rh, cols, over=.4, tile=.3):
    """Satteldach, First laeuft entlang y; w = Hausbreite (x), d = Tiefe."""
    hw = w / 2 + over
    k = rh / (w / 2)
    zr = z + rh + .1
    L = hw * math.hypot(1, k)
    D = d + 2 * over
    base = mat('#6b3a28', .9)
    for s in (-1, 1):
        o = box(0, 0, 0, L, D, .1, base, 0)
        o.location = (s * hw / 2, 0, zr - k * hw / 2)
        o.rotation_euler = (0, s * math.atan(k), 0)
        nr, nc = int(L / (tile * .8)), int(D / tile)
        j, i = np.meshgrid(np.arange(nr), np.arange(nc + 1), indexing='ij')
        j, i = j.ravel(), i.ravel()
        yv = -D / 2 + (i + .5 * (j % 2)) * D / nc
        t = (j / nr) * L
        dn = np.array([s, 0, -k]) / math.hypot(1, k)
        nn = np.array([s * k, 0, 1]) / math.hypot(1, k)
        dv = dn + nn * .07
        n = len(j)
        R = np.zeros((n, 3, 3))
        R[:, 1, 0] = D / nc * .97
        R[:, :, 1] = dv * tile * 1.18
        R[:, :, 2] = nn * .035
        loc = np.stack([dn[0] * t + nn[0] * .06, yv, zr + dn[2] * t + nn[2] * .06], 1)
        kk = np.abs(yv) < D / 2 + .02
        multi(TILE_V, TILE_F, R[kk], loc[kk], pick(cols, kk.sum(), .12), vmat(.75, .06, 8), smooth=False)
        # Ortgang
        for yy in (-D / 2 - .02, D / 2 + .02):
            tube([(0, yy, zr + .02), (s * hw, yy, zr - k * hw + .02)], .075, mat('#8c5430', wood=True))
    n = int(D / .34)
    for i in range(n + 1):
        cyl(0, -D / 2 + i * D / n, zr - .08, .13, .37, mat(cols[i % len(cols)], .75), rot=(90, 0, 0), seg=12).location.z = zr + .06


def giebel(w, z, rh, y, tm, wall):
    """Fachwerk im Giebeldreieck."""
    k = rh / (w / 2)
    beam(-w / 2, z + .02, w / 2, z + .02, y - .04, .2, tm, .14)
    beam(-w / 2 + .1, z + .08, -.02, z + rh - .1, y - .03, .15, tm, .1)
    beam(w / 2 - .1, z + .08, .02, z + rh - .1, y - .03, .15, tm, .1)
    zz = z + rh * .56
    hw = (z + rh - zz) / k
    beam(-hw, zz, hw, zz, y - .03, .13, tm, .1)
    beam(0, zz, 0, z + rh - .1, y - .03, .12, tm, .1)
    for s in (-1, 1):
        beam(s * .62, z + .1, s * .62, zz, y - .02, .13, tm, .1)
        beam(s * w * .36, z + .1, s * .66, zz - .1, y - .018, .1, tm, .08)
    put(win_mesh(.7, .8, None, True), 0, y - .03, z + .45)
    blossoms(18, -.32, .32, y - .42, y - .16, z + .36, z + .5, GER[:2])


def tuer(x, y, c='#2f7f78', z=0):
    fr = mat('#c7a486', noise=.12)
    for s in (-1, 1):
        box(x + s * .62, y - .06, z, .2, .22, 2.3, fr, .03)
    box(x, y - .06, z + 2.28, 1.5, .26, .24, fr, .03)
    box(x, y - .02, z, 1.06, .1, 2.28, mat(c, .5), .02)
    for i in range(2):
        for zz, hh in ((.2, .8), (1.15, .85)):
            box(x - .25 + i * .5, y - .08, z + zz, .36, .04, hh, mat(c, .4), .02)
    ball(x + .38, y - .13, z + 1.05, .05, mat('#ffcf4a', .3, .7))
    box(x, y - .4, z - .5, 1.5, .8, .5 + .12, mat('#b9a89c', noise=.12), .03)


def markise(w, d, z, y, c1, c2='#fff2dc', drop=.55, n=None):
    """Gestreifte Markise vor Ebene y, haengt nach -y."""
    n = n or max(5, int(w / .38) | 1)
    sw = w / n
    a = math.atan2(drop, d)
    L = math.hypot(d, drop)
    for i in range(n):
        x = -w / 2 + (i + .5) * sw
        m = mat(c1 if i % 2 == 0 else c2, .85)
        o = box(x, 0, 0, sw, L, .05, m, 0)
        o.location = (x, y - d / 2, z - drop / 2)
        o.rotation_euler = (a, 0, 0)
        box(x, y - d - .012, z - drop - .14, sw, .03, .16, m, 0)
        cyl(x, y - d - .012, z - drop - .15 - .015, sw / 2, .022, m, seg=16, rot=(90, 0, 0)).location.z = z - drop - .14


def schaufenster(x, y, w, h, c, z=.55):
    fr = mat(c, .6)
    box(x, y, z, w, .06, h, mat('#ffd996', .3, emit=.35), 0)
    # Auslage
    for i in range(int(w / .3)):
        q = random.uniform(.16, .34)
        box(x - w / 2 + .2 + i * .3, y - .06, z + .04, .18, .08, q, mat(random.choice(['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#ff8fb0', '#8a5fd0'])), .02, seg=1)
    box(x, y - .06, z + h * .52, w, .1, .05, mat('#8c5430', wood=True), .01)
    for i in range(int(w / .36)):
        ball(x - w / 2 + .24 + i * .36, y - .06, z + h * .52 + .14, .1, mat(random.choice(['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#ff8fb0'])), sub=2, scale=(1, .5, 1))
    for s in (-1, 1):
        box(x + s * w / 2, y - .055, z - .04, .12, .14, h + .08, fr, .02)
    box(x, y - .06, z - .08, w + .1, .18, .12, fr, .02)
    box(x, y - .06, z + h - .04, w + .1, .18, .12, fr, .02)
    box(x, y - .06, z - .55, w + .1, .1, .5, fr, .02)


def haus(w, d, fl, wall, roof, tm=T1, sh=None, gable=True, cols=3, laden=None, door='#2f7f78', eg='#e8c9a0', rh=None, sides=2, schild=None, aw='#e8483c', tief=2.6, chimney=True):
    """Fachwerkhaus, Vorderseite bei y=0 nach -y, Tiefe nach +y. fl = Obergeschosse."""
    tm = mat(tm, .8, wood=True)
    wm = mat(wall, .9, noise=.08, noise_scale=1.6)
    em = mat(eg, .9, noise=.1, noise_scale=1.6)
    h0, fh, j = 2.95, 2.6, .18
    cy = d / 2
    box(0, cy, -tief, w + .1, d + .1, tief + .42, mat('#a08d86', .95, noise=.25, noise_scale=3), .03)
    box(0, cy, 0, w, d, h0, em, .02)
    zt = h0 + fl * fh
    box(0, cy, h0, w + 2 * j, d + 2 * j, fl * fh, wm, .02)
    n = int(w / .8)                                    # Balkenkoepfe unter der Auskragung
    for i in range(n + 1):
        box(-w / 2 + .1 + i * (w - .2) / n, -.12, h0 - .16, .16, .36, .16, tm, .02, seg=1)
    W, D = w + 2 * j, d + 2 * j
    fassade(W, h0, fh, fl, cols, sh, tm, y=-j)
    if sides:
        for r, xx in ((90, W / 2), (-90, -W / 2)):
            if sides == 'l' and r == 90 or sides == 'r' and r == -90:
                continue
            with At(xx, cy, 0, r):
                fassade(D, h0, fh, fl, 2, sh, tm, flow=.4)
                for s in (-1, 1):
                    put(win_mesh(.86, 1.25, sh, False), s * d * .24, 0.0 - .03 + j, 1.0)
    if gable:
        rh = rh or W * .5
        for yy in (-j, d + j):
            pass
        prism([(-W / 2, 0), (W / 2, 0), (0, rh)], D, wm, (0, cy, zt))
        giebel(W, zt, rh, -j, tm, wm)
        with At(0, cy, 0):
            dach(W, D, zt, rh, roof)
    else:
        rh = rh or D * .46
        with At(0, cy, 0, 90):
            prism([(-D / 2, 0), (D / 2, 0), (0, rh)], W, wm, (0, 0, zt))
            dach(D, W, zt, rh, roof)
        k = rh / (D / 2)
        for i in range(max(1, cols - 1)):              # Gauben
            gx = (i - (max(1, cols - 1) - 1) / 2) * W / max(1, cols - 1) * .8
            gz, gy = zt + .55, -j + .35
            box(gx, gy + .8, gz - .4, 1.15, 1.8, 1.45, wm, .02)
            put(win_mesh(.62, .8, None, False), gx, gy - .1, gz + .12)
            for s in (-1, 1):
                beam(gx + s * .5, gz - .1, gx + s * .5, gz + 1.05, gy - .11, .12, tm, .08)
            beam(gx - .56, gz + 1.0, gx + .56, gz + 1.0, gy - .11, .12, tm, .08)
            with At(gx, gy + .8, 0):
                prism([(-.58, 0), (.58, 0), (0, .5)], 1.8, wm, (0, 0, gz + 1.05))
                dach(1.16, 1.8, gz + 1.05, .5, roof, over=.16, tile=.22)
    if chimney:
        cx, cyy = (w * .24, d * .6)
        box(cx, cyy, zt + .3, .55, .55, rh * 1.02, mat('#b5563c', noise=.25, noise_scale=8), .02)
        box(cx, cyy, zt + rh * 1.02 + .3, .7, .7, .14, mat('#d8c5b0'), .02)
        for s in (-1, 1):
            cyl(cx + s * .13, cyy, zt + rh * 1.02 + .44, .09, .22, '#c2562f')
    # Erdgeschoss
    if laden:
        dx = w * .5 - .95
        tuer(dx, 0, door)
        lw = w - 2.6
        schaufenster(-w / 2 + .35 + lw / 2, -.02, lw, 1.65, laden)
        with At(-w / 2 + .35 + lw / 2, 0, 0):
            markise(lw + .5, 1.05, 2.78, -.04, aw)
        if schild:
            box(-w / 2 + .35 + lw / 2, -.36, h0 + .02, lw, .06, .4, mat(laden), .02)
            text(schild, -w / 2 + .35 + lw / 2, -.41, h0 + .22, .3, mat('#fff2dc'))
    else:
        for i in range(cols):
            x = (i - (cols - 1) / 2) * w / cols
            if i == cols // 2:
                tuer(x, 0, door)
            else:
                put(win_mesh(.86, 1.25, sh, True), x, -.03, 1.02)
                blossoms(26, x - .4, x + .4, -.42, -.16, .92, 1.08, GER)
    # Wandlaterne
    lx = w * .5 - .25
    tube([(lx, 0, 2.3), (lx, -.3, 2.42), (lx, -.3, 2.3)], .02, mat('#2f3550'))
    cyl(lx, -.3, 2.02, .07, .24, mat('#ffe2a0', emit=1.2), r2=.1)
    cyl(lx, -.3, 2.26, .13, .07, '#2f3550', r2=.02)


ROT = ['#d2573a', '#c24b33', '#dd6a46', '#b8452f', '#cf6040']
BRN = ['#a8553a', '#98492f', '#b56344', '#8c4230']
BLU = ['#5d7396', '#526788', '#6b82a6', '#4a5d7d']
ORA = ['#e2803f', '#d57236', '#eb9150', '#c96830']

# Nordseite (Blick a): links und rechts der Strasse (Eckhaeuser)
with At(-8.7, 11.1):
    haus(7.0, 6, 2, '#ffdf9e', ROT, T1, '#3d8f86', True, 3, laden='#b8433a', schild='BÄCKEREI', aw='#e8483c', eg='#f2c98f')
with At(8.7, 11.1):
    haus(7.0, 6, 2, '#ffd0b0', BRN, T2, '#4a78b8', False, 3, laden='#2f7f78', schild='BLUMEN', aw='#2f9a8c', eg='#f0b896', door='#b8433a')
with At(-15.9, 11.6):
    haus(6.2, 6, 1, '#cfe3c4', ORA, T1, '#c65a3a', True, 3, sides=0)
with At(15.9, 11.6):
    haus(6.2, 6, 2, '#fff0c4', BLU, T3, '#c65a3a', True, 3, sides=0)
# Westseite (Front nach +x)
for yy, a in ((4.9, dict(w=6.4, d=6, fl=2, wall='#f7c6a2', roof=BRN, tm=T2, sh='#4f8f5a', gable=False, cols=3)),
              (-2.2, dict(w=6.6, d=6, fl=2, wall='#fff0c9', roof=ROT, tm=T1, sh='#c4503c', gable=True, cols=3, laden='#3f6fb0', schild='EISDIELE', aw='#4a8fe0')),
              (-9.2, dict(w=6.4, d=6, fl=1, wall='#bfe0d8', roof=ORA, tm=T1, sh='#ffffff', gable=False, cols=3)),
              (-16.2, dict(w=6.6, d=6, fl=2, wall='#ffd98f', roof=ROT, tm=T2, sh='#2f7f78', gable=True, cols=3))):
    with At(-14.4, yy, 0, 90):
        haus(sides=2, **a)
# Suedseite (Front nach +y)
for xx, a in ((-9.6, dict(w=7, d=6, fl=2, wall='#ffc9a8', roof=BRN, tm=T2, sh='#3d8f86', gable=False, cols=3, laden='#c4503c', schild='CAFÉ', aw='#ffb03a')),
              (-2.3, dict(w=6.6, d=6, fl=2, wall='#fff0c4', roof=ROT, tm=T1, sh='#4a78b8', gable=True, cols=3)),
              (4.9, dict(w=6.8, d=6, fl=2, wall='#c9e2b8', roof=ORA, tm=T1, sh='#c4503c', gable=True, cols=3, laden='#7a4fae', schild='BUCHLADEN', aw='#8a5fd0')),
              (12.1, dict(w=6.8, d=6, fl=1, wall='#ffdf9e', roof=BRN, tm=T2, sh='#2f7f78', gable=False, cols=3))):
    with At(xx, -19.8, 0, 180):
        haus(sides=0, **a)
# Ostseite hinter der Hecke (Front nach -x)
for yy, a in ((6.6, dict(w=6.4, d=6, fl=2, wall='#ffe2ac', roof=ROT, tm=T1, sh='#3d8f86', gable=True, cols=3)),
              (-1.0, dict(w=7.0, d=6, fl=1, wall='#f7bfa0', roof=BLU, tm=T2, sh='#fff0d8', gable=False, cols=3)),
              (-8.8, dict(w=6.4, d=6, fl=2, wall='#fff0c4', roof=ORA, tm=T1, sh='#4a78b8', gable=True, cols=3)),
              (-15.6, dict(w=6.4, d=6, fl=1, wall='#cfe3c4', roof=ROT, tm=T2, sh='#c4503c', gable=False, cols=3))):
    with At(18.6 if yy > -12 else 15.2, yy, 0, -90):
        haus(sides=2, **a)
# Bergstrasse: West (Front nach +x) und Ost (Front nach -x)
SW = [(20.2, dict(w=5.6, d=5.4, fl=1, wall='#f9b99a', roof=ORA, tm=T2, sh='#3d8f86', gable=True, cols=3, door='#3f6fb0')),
      (26.2, dict(w=5.6, d=5.4, fl=2, wall='#fff0c4', roof=ROT, tm=T1, sh='#4f8f5a', gable=False, cols=3, door='#b8433a')),
      (32.0, dict(w=5.2, d=5.4, fl=1, wall='#bfe0d8', roof=BRN, tm=T2, sh='#c4503c', gable=True, cols=3, door='#8a5fd0'))]
SO = [(20.2, dict(w=5.6, d=5.4, fl=2, wall='#ffe2ac', roof=ROT, tm=T2, sh='#c4503c', gable=True, cols=3, door='#2f7f78')),
      (26.2, dict(w=5.6, d=5.4, fl=1, wall='#c9e2b8', roof=BLU, tm=T1, sh='#fff0d8', gable=False, cols=3, door='#e2803f')),
      (32.0, dict(w=5.2, d=5.4, fl=2, wall='#ffc4a6', roof=ORA, tm=T1, sh='#4a78b8', gable=True, cols=3, door='#b8433a'))]
for lst, x, r in ((SW, -5.4, 90), (SO, 5.4, -90)):
    for yy, a in lst:
        with At(x, yy, H(yy) + .22, r):
            haus(sides=2, tief=3.4, **a)


# ------------------------------------------------------------------ Laub
LEAF_V = [(0, -.5, 0), (.28, -.05, .07), (0, .55, -.05), (-.28, -.05, .07), (0, 0, .0)]
LEAF_F = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]


def leaves(P, N, size, cols):
    """Blaetter auf Punkten P mit Normalen N."""
    n = len(P)
    N = N + rs.normal(0, .45, (n, 3))
    N /= np.linalg.norm(N, axis=1)[:, None]
    t = np.cross(N, rs.normal(0, 1, (n, 3)))
    t /= np.linalg.norm(t, axis=1)[:, None]
    b = np.cross(N, t)
    q = size * rs.uniform(.7, 1.25, n)[:, None]
    R = np.stack([t * q, b * q, N * q], 2)
    c = pick(cols, n, .12)
    return multi(LEAF_V, LEAF_F, R, P, c, vmat(.85, 0), smooth=False)


def sphere_pts(n):
    v = rs.normal(0, 1, (n, 3))
    return v / np.linalg.norm(v, axis=1)[:, None]


GRN = ['#5fb23c', '#4c9c34', '#74c247', '#3f8a30', '#8ccf4e']
HGR = ['#4f9f38', '#3f8c33', '#63b344', '#357a2e', '#78c04c']


def baum(x, y, z=0, h=5.0, s=1.0, cols=GRN, trunk='#7d4d2e', dens=75, leaf=.15):
    tm = mat(trunk, .9, noise=.35, noise_scale=5, bump=.5)
    cyl(x, y, z - .1, .24 * s, h * .5, tm, r2=.15 * s)
    cyl(x, y, z - .1, .36 * s, .35, tm, r2=.22 * s)
    blobs = [(x, y, z + h * .82, 1.35 * s)]
    for i in range(7):
        a = i / 7 * 6.28 + random.random() * .5
        q = random.uniform(.85, 1.15) * s
        bz = z + h * random.uniform(.6, .82)
        blobs.append((x + math.cos(a) * q, y + math.sin(a) * q, bz, random.uniform(.8, 1.08) * s))
        tube([(x, y, z + h * .38), (x + math.cos(a) * q * .7, y + math.sin(a) * q * .7, bz - .3 * s)], .06 * s, tm)
    Ps, Ns = [], []
    dm = mat(cols[1], 1, noise=.3, noise_scale=3)
    B = np.array(blobs)
    for bx, by, bz, r in blobs:
        ball(bx, by, bz, r * .95, dm, lumpy=.14, sub=3)
        n = int(dens * 12.5 * r * r)
        v = sphere_pts(n)
        p = v * (r * rs.uniform(.93, 1.06, (n, 1))) + (bx, by, bz)
        d = np.linalg.norm(p[:, None, :] - B[None, :, :3], axis=2) / B[None, :, 3]
        k = (d > .9).all(1)
        Ps.append(p[k])
        Ns.append(v[k])
    return leaves(np.concatenate(Ps), np.concatenate(Ns), leaf * s ** .5, cols)


def heckenblock(x0, x1, y0, y1, h, dens=330, leaf=.1, cols=HGR):
    m = mat('#2f7030', 1, noise=.3, noise_scale=4)
    box((x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0, h, m, .22, seg=4)
    Ps, Ns = [], []

    def face(n, f):
        u, v = rs.uniform(0, 1, n), rs.uniform(0, 1, n)
        p, nn = f(u, v)
        Ps.append(p)
        Ns.append(np.tile(nn, (n, 1)))
    dx, dy = x1 - x0, y1 - y0
    wob = lambda a, b: .05 * np.sin(a * 3.1) * np.sin(b * 4.3)
    face(int(dens * dy * h), lambda u, v: (np.stack([x0 - .02 + wob(u * dy, v * h) + rs.uniform(-.03, .03, len(u)), y0 + u * dy, v * h], 1), (-1, 0, .25)))
    face(int(dens * dy * h * .3), lambda u, v: (np.stack([x1 + .02 + 0 * u, y0 + u * dy, v * h], 1), (1, 0, .25)))
    face(int(dens * dx * dy), lambda u, v: (np.stack([x0 + u * dx, y0 + v * dy, h + wob(u * dx, v * dy) + rs.uniform(-.03, .03, len(u))], 1), (0, 0, 1)))
    for yy, s in ((y0, -1), (y1, 1)):
        face(int(dens * dx * h), lambda u, v: (np.stack([x0 + u * dx, yy + s * .02 + 0 * u, v * h], 1), (0, s, .25)))
    P, N = np.concatenate(Ps), np.concatenate(Ns)
    # Kanten abrunden
    r = .2
    c = np.clip(P, [x0 + r, y0 + r, -9], [x1 - r, y1 - r, h - r])
    v = P - c
    l = np.linalg.norm(v, axis=1)
    k = l > r
    P[k] = c[k] + v[k] / l[k][:, None] * (r + rs.uniform(-.02, .04, (k.sum(), 1)))
    return leaves(P, N, leaf, cols)


# Blumen: Stiel + Bluete (Margerite / Tulpe)
def blumen(P, h, cols, r=.075, kind='mix'):
    """P (N,3) Bodenpunkte -> Liste von Objekten."""
    n = len(P)
    out = []
    hh = h * rs.uniform(.75, 1.2, n)
    a = rs.uniform(0, 6.28, n)
    lean = rs.uniform(-.1, .1, (n, 2))
    top = P + np.stack([lean[:, 0] * hh, lean[:, 1] * hh, hh], 1)
    st = [(-.5, 0, 0), (.5, 0, 0), (.35, 0, 1), (-.35, 0, 1), (0, -.5, 0), (0, .5, 0), (0, .35, 1), (0, -.35, 1)]
    R = np.zeros((n, 3, 3))
    R[:, 0, 0] = R[:, 1, 1] = .02
    R[:, :, 2] = top - P
    out.append(multi(st, [(0, 1, 2, 3), (4, 5, 6, 7)], R, P, pick(HGR, n), vmat(.85, 0), False))
    # Blaetter
    m = n * 4
    pi = np.repeat(np.arange(n), 4)
    aa = rs.uniform(0, 6.28, m)
    N = np.stack([np.cos(aa) * .9, np.sin(aa) * .9, np.full(m, .7)], 1)
    pp = P[pi] + np.stack([np.cos(aa) * .05, np.sin(aa) * .05, hh[pi] * rs.uniform(.12, .65, m)], 1)
    out.append(leaves(pp, N, h * .34, HGR))
    # Bluetenblaetter
    np_ = 7
    pet = [(0, 0, 0), (.32, .35, .12), (.42, .75, .16), (0, 1.0, .1), (-.42, .75, .16), (-.32, .35, .12)]
    V, F = [], []
    for i in range(np_):
        t = i / np_ * 2 * math.pi
        o = len(V)
        for x, y, z in pet:
            V.append((x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t), z))
        F.append(tuple(range(o, o + 6)))
    tilt = rs.uniform(.35, .95, n)              # Bluete zur Kamera/Sonne geneigt
    q = r * rs.uniform(.8, 1.3, n)
    NN = np.stack([-tilt, rs.uniform(-.3, .3, n), np.ones(n)], 1)
    NN /= np.linalg.norm(NN, axis=1)[:, None]
    t1 = np.cross(NN, np.stack([np.cos(a), np.sin(a), 0 * a], 1))
    t1 /= np.linalg.norm(t1, axis=1)[:, None]
    t2 = np.cross(NN, t1)
    R = np.stack([t1 * q[:, None], t2 * q[:, None], NN * q[:, None]], 2)
    out.append(multi(V, F, R, top, pick(cols, n, .05), vmat(.8, 0), False))
    c8 = [(math.cos(i * math.pi / 4) * .34, math.sin(i * math.pi / 4) * .34, .05) for i in range(8)] + [(0, 0, .3)]
    out.append(multi(c8, [(i, (i + 1) % 8, 8) for i in range(8)], R, top, pick(['#ffb92e', '#ffcf4a'], n), vmat(.8, 0)))
    return out


# ------------------------------------------------------------------ Girlanden, Lichter, Ballons
FEST = ['#e8483c', '#ffc02e', '#2f9ad8', '#43a84f', '#ff7fae', '#fff2dc', '#8a5fd0']


def wimpel(a, b, sag=.6, size=.34, step=.42, cols=FEST):
    a, b = np.array(a, float), np.array(b, float)
    L = np.linalg.norm(b - a)
    n = max(3, int(L / step))
    t = np.linspace(0, 1, n * 2 + 1)
    P = a + (b - a) * t[:, None]
    P[:, 2] -= sag * 4 * t * (1 - t)
    tube([tuple(p) for p in P], .012, mat('#fff2dc'))
    k = (np.arange(n) + .5) / n
    C = a + (b - a) * k[:, None]
    C[:, 2] -= sag * 4 * k * (1 - k)
    d = (b - a) / L
    R = np.zeros((n, 3, 3))
    R[:, :, 0] = d * size * .82
    sw = rs.uniform(-.25, .25, n)
    nx = np.array([-d[1], d[0], 0])
    R[:, :, 2] = np.array([0, 0, size * 1.15]) + nx * sw[:, None] * size
    R[:, :, 1] = nx * .01
    tan = -sag * 4 * (1 - 2 * k)
    R[:, 2, 0] += tan / L * size * .82
    c = lin(cols)[np.arange(n) % len(cols)]
    return multi([(-.5, 0, 0), (.5, 0, 0), (0, 0, -1), (-.5, 1, 0), (.5, 1, 0), (0, 1, -1)], [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], R, C, c, vmat(.85, 0), False)


def lichter(a, b, sag=.5, step=.5):
    a, b = np.array(a, float), np.array(b, float)
    n = max(3, int(np.linalg.norm(b - a) / step))
    t = np.linspace(0, 1, n + 1)
    P = a + (b - a) * t[:, None]
    P[:, 2] -= sag * 4 * t * (1 - t)
    tube([tuple(p) for p in P], .012, mat('#2f3550'))
    for i, p in enumerate(P[1:-1]):
        ball(p[0], p[1], p[2] - .08, .06, mat(['#ffe28a', '#ffd06a', '#fff0b8'][i % 3], .4, emit=1.6), sub=2)


def ballons(x, y, z, n=9, h=2.0, s=1.0, cols=FEST[:5]):
    for i in range(n):
        a = i * 2.4
        q = .18 * math.sqrt(i) * s * 1.35
        bx, by, bz = x + math.cos(a) * q, y + math.sin(a) * q, z + h - .05 * i * s + random.uniform(-.1, .2) * s
        c = mat(cols[i % len(cols)], .22)
        o = ball(bx, by, bz, .2 * s, c, scale=(1, 1, 1.18), sub=3)
        cyl(bx, by, bz - .27 * s, .035 * s, .04 * s, c, r2=.01)
        tube([(bx, by, bz - .24 * s), ((bx * 2 + x) / 3, (by * 2 + y) / 3, z + h * .5), (x, y, z)], .006, mat('#fff2dc'))


# ------------------------------------------------------------------ Buehne
def zylm(c1, c2, r, h, n, z=0):
    """zweifarbig gestreifter Zylindermantel"""
    for i in range(n):
        a = i / n * 2 * math.pi
        box(math.cos(a) * r, math.sin(a) * r, z, .02, 2 * math.pi * r / n, h, mat(c1 if i % 2 else c2), 0, math.degrees(a))


SH = .75


def buehne():
    wd = mat('#c98548', .7, wood=True)
    dk = mat('#8c5430', .8, wood=True)
    W, D = 6.6, 3.8
    for i in range(20):                                 # Dielen
        c = ['#cf8d50', '#c27f44', '#d99a5c'][i % 3]
        box(0, -D / 2 + (i + .5) * D / 20, SH - .1, W, D / 20 - .012, .1, mat(c, .65, wood=True), .008, seg=1)
    box(0, 0, 0, W - .1, D - .1, SH - .1, mat('#7a4527', .9), 0)
    for i in range(22):                                 # Blende vorn + hinten + Seiten
        c = mat(['#e8483c', '#fff0d2'][i % 2], .8)
        x = -W / 2 + (i + .5) * W / 22
        box(x, -D / 2 - .02, 0, W / 22 - .01, .05, SH - .1, c, .01, seg=1)
        box(x, D / 2 + .02, 0, W / 22 - .01, .05, SH - .1, mat(['#b5703a', '#a56432'][i % 2], .8, wood=True), .01, seg=1)
    for s in (-1, 1):
        for i in range(12):
            box(s * (W / 2 + .02), -D / 2 + (i + .5) * D / 12, 0, .05, D / 12 - .01, SH - .1, mat(['#e8483c', '#fff0d2'][i % 2], .8), .01, seg=1)
    box(0, -D / 2 - .05, SH - .14, W + .1, .08, .16, mat('#ffc02e', .6), .03)
    n = 15
    for i in range(n):
        ball(-W / 2 + (i + .5) * W / n, -D / 2 - .1, SH - .06, .055, mat('#fff0b8', emit=1.8), sub=2)
    for i in range(3):                                  # Treppe rechts
        box(W / 2 + .3 + i * .28, -.6, 0, .28, 1.1, SH - .2 - i * .2, wd, .02)
    # Pfosten, Rueckwand (Vorhang), Dach
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(sx * (W / 2 - .15), sy * (D / 2 - .15), SH, .18, .18, 3.0, dk, .03)
    vh = ['#a82f52', '#b8375c']
    for i in range(26):
        cyl(-W / 2 + .35 + i * (W - .7) / 25, D / 2 - .28, SH, .14, 2.95, mat(vh[i % 2], .9), seg=16)
    for i in range(30):
        box(-W / 2 + .1 + (i + .5) * (W - .2) / 30, D / 2 - .1, SH, (W - .2) / 30 - .008, .05, 3.0, mat(['#b5703a', '#a56432', '#c27f44'][i % 3], .8, wood=True), .006, seg=1)
    # Sonne auf dem Vorhang
    cyl(0, D / 2 - .47, SH + 1.35, .62, .04, mat('#ffc02e', .7), rot=(90, 0, 0))
    for i in range(12):
        a = i / 12 * 6.283
        o = prism([(-.13, .72), (.13, .72), (0, 1.08)], .04, mat('#ffc02e', .7), (0, D / 2 - .47, SH + 1.37))
        o.rotation_euler = (0, a, 0)
    text('♪', 0, D / 2 - .52, SH + 1.37, .9, mat('#a82f52')) if False else None
    # Notenzeichen aus Koerpern
    nm = mat('#a82f52', .7)
    for s in (-1, 1):
        ball(s * .22 - .06, D / 2 - .52, SH + 1.18, .11, nm, scale=(1.2, .4, .85), sub=3)
        box(s * .22 + .04, D / 2 - .52, SH + 1.18, .045, .05, .52, nm, .01)
    box(.04, D / 2 - .52, SH + 1.62, .48, .05, .11, nm, .01)
    # Dach: gestreift, Giebelform
    zt = SH + 3.0
    ns = 17
    for sy, dd in ((-1, D / 2 + .45), (1, D / 2 + .3)):
        a = math.atan2(.95, dd)
        L = math.hypot(dd, .95)
        for i in range(ns):
            sw = (W + .7) / ns
            x = -(W + .7) / 2 + (i + .5) * sw
            o = box(0, 0, 0, sw, L, .06, mat('#e8483c' if i % 2 == 0 else '#fff0d2', .85), 0)
            o.location = (x, sy * dd / 2, zt + .5)
            o.rotation_euler = (a * -sy, 0, 0)
            if sy < 0:
                box(x, -dd - .01, zt - .16, sw, .04, .2, mat('#e8483c' if i % 2 == 0 else '#fff0d2', .85), 0)
                cyl(x, -dd - .01, 0, sw / 2, .03, mat('#e8483c' if i % 2 == 0 else '#fff0d2', .85), seg=16, rot=(90, 0, 0)).location.z = zt - .16
    for sx in (-1, 1):
        with At(sx * (W / 2 + .1), 0, 0, 90):
            prism([(-D / 2 - .2, 0), (D / 2 + .1, 0), (0, .9)], .05, mat('#ffc02e', .8), (0, 0, zt + .02))
    # Schild
    box(0, -D / 2 - .55, zt + .1, 4.1, .1, .78, mat('#2f6fb0', .6), .12)
    box(0, -D / 2 - .53, zt + .05, 4.26, .08, .88, mat('#ffc02e', .6), .14)
    text('STADTFEST', 0, -D / 2 - .62, zt + .48, .66, mat('#fff2dc'), extrude=.03)
    lichter((-W / 2, -D / 2 + .1, zt - .1), (0, -D / 2 + .1, zt - .1), .35, .4)
    lichter((0, -D / 2 + .1, zt - .1), (W / 2, -D / 2 + .1, zt - .1), .35, .4)
    # Technik und Instrumente am Rand / hinten
    bk = mat('#2f3550', .6)
    for s in (-1, 1):
        box(s * (W / 2 - .55), -D / 2 + .5, SH, .62, .5, 1.15, bk, .05)
        for zz, r in ((.38, .22), (.86, .15)):
            cyl(s * (W / 2 - .55), -D / 2 + .24, SH + zz - .02, r, .04, mat('#525c7d', .5), rot=(90, 0, 0)).location.z = SH + zz
            cyl(s * (W / 2 - .55), -D / 2 + .215, SH + zz, r * .45, .04, mat('#ffc02e', .5), rot=(90, 0, 0)).location.z = SH + zz
    # Schlagzeug hinten
    cyl(-1.75, .95, 0, .42, .42, mat('#e8483c', .35), rot=(90, 0, 0)).location.z = SH + .44
    cyl(-1.75, .73, 0, .38, .03, mat('#fff0d2', .6), rot=(90, 0, 0)).location.z = SH + .44
    cyl(-1.75, .71, 0, .2, .03, mat('#ffc02e', .6), rot=(90, 0, 0)).location.z = SH + .44
    for x, y, z, r in ((-2.4, .85, .55, .22), (-1.15, .8, .6, .2), (-1.95, 1.0, .98, .17), (-1.5, 1.0, .98, .16)):
        cyl(x, y, SH + z - .1, r, .24, mat('#e8483c', .35))
        cyl(x, y, SH + z + .14, r * 1.02, .02, mat('#fff0d2', .6))
        cyl(x, y, SH, .02, z, mat('#c9ccd8', .3, .7))
    for x in (-2.75, -.8):
        cyl(x, .9, SH, .016, 1.35, mat('#c9ccd8', .3, .7))
        cyl(x, .9, SH + 1.33, .28, .025, mat('#ffcf4a', .3, .6), rot=(8, 6, 0), r2=.05)
    # Kontrabass rechts hinten
    wm = mat('#b5602c', .35)
    ball(1.95, 1.0, SH + .55, .36, wm, scale=(1, .4, 1.1))
    ball(1.95, 1.0, SH + 1.0, .27, wm, scale=(1, .45, 1))
    box(1.95, .93, SH + 1.1, .07, .06, .95, mat('#5f3520'), .02)
    ball(1.95, .93, SH + 2.08, .07, mat('#5f3520'))
    box(1.95, .83, SH + .3, .03, .02, 1.5, '#fff0d2', 0)
    # Notenstaender
    for x in (.75, 2.7):
        cyl(x, .55, SH, .015, .95, bk)
        cyl(x, .55, SH, .16, .03, bk, r2=.02)
        o = box(x, .52, 0, .42, .03, .3, bk, .01)
        o.location = (x, .52, SH + 1.05)
        o.rotation_euler = (math.radians(-20), 0, 0)
        o = box(x, .5, 0, .36, .02, .26, '#fff2dc', 0)
        o.location = (x, .495, SH + 1.06)
        o.rotation_euler = (math.radians(-20), 0, 0)
    # Blumenkuebel vor der Buehne
    for x in (-2.9, -1.0, 1.0, 2.9):
        cyl(x, -D / 2 - .5, 0, .2, .32, '#e07a3f', r2=.27, bevel=.02)
        ball(x, -D / 2 - .5, .38, .3, mat('#4f9a3c', .9, noise=.3), lumpy=.3, sub=3, scale=(1, 1, .6))
        blossoms(34, x - .26, x + .26, -D / 2 - .74, -D / 2 - .3, .42, .6, GER, .055)


BX, BY, BR = -7.0, 4.4, 24
with At(BX, BY, 0, BR) as G_BUEHNE:
    buehne()


def buehne_pt(dx, dy, z=SH):
    a = math.radians(BR)
    return (BX + dx * math.cos(a) - dy * math.sin(a), BY + dx * math.sin(a) + dy * math.cos(a), z)


# ------------------------------------------------------------------ Karussell
def pferd(c, mane, sat):
    m = mat(c, .4)
    mm = mat(mane, .6)
    ball(0, 0, 0, .3, m, scale=(1.35, .55, .72), sub=3)
    o = ball(.34, 0, .24, .16, m, scale=(.8, .6, 1.7), sub=3)
    o.rotation_euler = (0, math.radians(28), 0)
    o = ball(.52, 0, .45, .12, m, scale=(1.5, .7, .85), sub=3)
    o.rotation_euler = (0, math.radians(30), 0)
    for s in (-1, 1):
        cyl(.43, s * .05, .52, .03, .1, m, r2=.005, seg=8)
        ball(.55, s * .075, .48, .02, '#2f3550', sub=2)
    for i in range(6):
        ball(.36 - i * .035, 0, .5 - i * .075, .065, mm, scale=(1, .6, 1), sub=2)
    for i in range(4):
        ball(-.42 - i * .05, 0, .04 - i * .08, .075 - i * .008, mm, scale=(1, .7, 1.3), sub=2)
    for x, bend in ((.26, 1), (-.26, -1)):
        for s in (-1, 1):
            k = bend * (1 if s > 0 else .5)
            tube([(x, s * .09, -.1), (x + .12 * k, s * .09, -.28), (x + .02 * k, s * .09, -.46)], .042, m)
            ball(x + .03 * k, s * .09, -.47, .052, '#ffc02e', sub=2)
    ball(-.02, 0, .12, .17, mat(sat, .6), scale=(1.1, 1.02, .7), sub=3)
    box(-.02, 0, -.12, .16, .36, .22, mat(sat, .6), .05)
    ball(-.16, 0, .25, .06, '#ffc02e', scale=(.6, 1.6, 1), sub=2)
    tube([(.62, .06, .4), (.3, .12, .28), (.62, -.06, .4)], .012, '#e8483c')


def kegel(r, z, h, n, c1, c2, r0=.0, prof=((0, 1), (.3, .62), (.62, .3), (1, 0))):
    """gestreiftes Zeltdach"""
    for ci in (0, 1):
        V, F = [], []
        for i in range(ci, n, 2):
            a0, a1 = i / n * 2 * math.pi, (i + 1) / n * 2 * math.pi
            o = len(V)
            for q, hh in prof:
                rr = r0 + (r - r0) * q
                for a in (a0, (a0 + a1) / 2, a1):
                    b = 1.0 if a != (a0 + a1) / 2 else 1.015
                    V.append((math.cos(a) * rr * b, math.sin(a) * rr * b, z + h * hh))
            for k in range(len(prof) - 1):
                for e in range(2):
                    F.append((o + k * 3 + e, o + (k + 1) * 3 + e, o + (k + 1) * 3 + e + 1, o + k * 3 + e + 1))
        me = bpy.data.meshes.new('k')
        me.from_pydata(V, [], F)
        _mylink(bpy.data.objects.new('k', me), mat((c1, c2)[ci], .8))


def karussell():
    R = 2.7
    gd = mat('#ffc02e', .35, .3)
    cyl(0, 0, 0, R + .1, .16, mat('#2f6fb0', .6), seg=64, bevel=.02)
    cyl(0, 0, .16, R, .16, mat('#e8483c', .6), seg=64, bevel=.03)
    cyl(0, 0, .3, R - .06, .04, mat('#d99a5c', .6, wood=True), seg=64)
    n = 28
    for i in range(n):
        a = i / n * 6.283
        ball(math.cos(a) * (R + .02), math.sin(a) * (R + .02), .24, .055, mat('#fff0b8', emit=1.6), sub=2)
    # Mittelsaeule mit bunten Feldern
    for i in range(8):
        a = i / 8 * 360
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        box(ca * .78, sa * .78, .34, .06, .68, 2.75, mat(['#2f9a8c', '#ffe2ac'][i % 2], .5), .02, a)
        box(ca * .82, sa * .82, 1.2, .05, .4, 1.1, mat(['#ffe2ac', '#ff7fae'][i % 2], .3), .1, a)
        a2 = math.radians(a + 22.5)
        cyl(math.cos(a2) * .84, math.sin(a2) * .84, .34, .045, 2.75, gd, seg=12)
    cyl(0, 0, .3, .8, 2.8, mat('#ffe2ac', .5), seg=8)
    # Dach
    zt = 3.05
    cyl(0, 0, zt, R + .12, .06, mat('#ffe2ac', .7), seg=48)
    kegel(R + .3, zt + .3, 1.5, 24, '#e8483c', '#fff0d2')
    for i in range(24):
        a = (i + .5) / 24 * 360
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        c = mat(['#e8483c', '#fff0d2'][i % 2], .8)
        w = 2 * math.pi * (R + .28) / 24 + .01
        box(ca * (R + .28), sa * (R + .28), zt - .05, .05, w, .4, mat(['#2f6fb0', '#ffc02e'][i % 2], .6), .01, a, seg=1)
        o = cyl(ca * (R + .28), sa * (R + .28), 0, w / 2, .038, mat(['#2f6fb0', '#ffc02e'][i % 2], .6), seg=16)
        o.rotation_euler = Euler((0, math.radians(90), math.radians(a)))
        o.location.z = zt - .05
        ball(ca * (R + .34), sa * (R + .34), zt + .15, .06, mat('#fff0b8', emit=2), sub=2)
    ball(0, 0, zt + 1.88, .16, gd)
    cyl(0, 0, zt + 1.85, .02, .7, gd)
    prism([(0, 0), (.55, .16), (0, .32)], .02, mat('#e8483c'), (0, 0, zt + 2.2))
    P = [('#fff4e0', '#e2803f', '#2f9ad8'), ('#e9b27a', '#7a4527', '#e8483c'), ('#9fd3e6', '#fff0d2', '#ff7fae'), ('#ffb7c9', '#a82f52', '#ffc02e')]
    ms = [proto(lambda p=p: pferd(*p)) for p in P]
    for i in range(8):
        a = i / 8 * 2 * math.pi + .22
        x, y = math.cos(a) * 1.95, math.sin(a) * 1.95
        z = 1.28 + .2 * math.sin(i * 2.4)
        cyl(x, y, .32, .03, 2.8, gd, seg=12)
        put(ms[i % 4], x, y, z, math.degrees(a) + 90, 1.28)


KX, KY = 6.1, 2.6
with At(KX, KY) as G_KAR:
    karussell()


# ------------------------------------------------------------------ Buden
def bude(w, c1, c2, name, ware, schildc):
    """Marktstand, Theke nach -y, Tiefe 1.7"""
    wd, dk = mat('#c98548', .75, wood=True), mat('#8c5430', .8, wood=True)
    D = 1.7
    n = int(w / .2)
    for i in range(n):
        box(-w / 2 + (i + .5) * w / n, -D / 2, .06, w / n - .012, .06, .86, mat(['#c98548', '#bb783e', '#d6955a'][i % 3], .75, wood=True), .01, seg=1)
    box(0, -D / 2 + .1, .9, w + .16, .72, .07, mat('#e0a566', .6, wood=True), .02)
    for s in (-1, 1):
        box(s * w / 2, 0, .06, .06, D, .86, wd, .01)
        for y in (-D / 2, D / 2):
            box(s * w / 2, y, 0, .11, .11, 2.35 + (.45 if y > 0 else 0), dk, .02)
    # Rueckwand mit Regal
    for i in range(int(w / .28)):
        box(-w / 2 + (i + .5) * w / int(w / .28), D / 2, .1, w / int(w / .28) - .01, .05, 2.3, mat(['#a8683a', '#9c5e33'][i % 2], .85, wood=True), .01, seg=1)
    for z in (1.25, 1.75):
        box(0, D / 2 - .16, z, w - .1, .28, .05, wd, .01)
    with At(0, 0, 0):
        markise(w + .5, D + .75, 2.95, D / 2 + .15, c1, c2, .7)
    box(0, -D / 2 - .72, 2.4, w * .9, .07, .5, mat(schildc, .6), .08)
    text(name, 0, -D / 2 - .775, 2.65, min(.36, w * 1.35 / len(name)), mat('#fff2dc'), extrude=.02)
    ware(w, D)


def w_zucker(w, D):
    for i in range(7):
        x = -w / 2 + .3 + i * (w - .6) / 6
        c = ['#ff9cc8', '#ffc4de', '#a9defa'][i % 3]
        cyl(x, -D / 2 + .05, .97, .012, .4, '#fff2dc', seg=8)
        ball(x, -D / 2 + .05, 1.42, .17, mat(c, 1, noise=.12, noise_scale=14, bump=.4), lumpy=.35, sub=3, scale=(1, 1, 1.15))
    for z in (1.3, 1.8):
        for i in range(int(w / .27)):
            c = ['#ff7fae', '#ffd23e', '#5fc0e8', '#8fd06a', '#e8483c'][(i + int(z * 10)) % 5]
            x = -w / 2 + .25 + i * .27
            cyl(x, D / 2 - .17, z, .085, .22, mat(c, .4))
            cyl(x, D / 2 - .17, z + .22, .09, .04, '#fff2dc')
    cyl(.55, .1, .9, .3, .2, mat('#c9ccd8', .3, .6), r2=.36)


def w_obst(w, D):
    fr = [('#e8483c', .062), ('#ffa02e', .062), ('#8fd04a', .062), ('#ffd23e', .06), ('#a8457a', .05)]
    n = 5
    for i in range(n):
        x = -w / 2 + (i + .5) * w / n
        c, r = fr[i]
        o = box(x, -D / 2 - .02, .97, w / n - .07, .52, .1, mat('#b5703a', wood=True), .015)
        for a in range(5):
            for b in range(6):
                ball(x - .17 + a * .085, -D / 2 - .2 + b * .08, 1.08 + b * .014 + random.uniform(0, .02), r, mat(c, .4, noise=.12), sub=2)
    for i in range(int(w / .4)):
        x = -w / 2 + .3 + i * .4
        for z in (1.3, 1.8):
            cyl(x, D / 2 - .16, z, .13, .16, mat('#d9a05c', noise=.2, noise_scale=20), r2=.16)
            ball(x, D / 2 - .16, z + .17, .14, mat(random.choice(['#6fb23c', '#e8483c', '#ffa02e', '#8a5fd0'])), lumpy=.4, sub=3, scale=(1, 1, .6))


def brezel(x, y, z, s=.16):
    pts = []
    for i in range(25):
        t = i / 24 * 2 * math.pi
        pts.append((x + s * math.sin(t) * (1 + .15 * math.cos(2 * t)), y, z + s * .85 * math.cos(t)))
    m = mat('#b8642a', .45)
    tube(pts, s * .17, m, True)
    tube([(x - s * .8, y - .01, z + s * .3), (x + s * .25, y - .03, z - s * .78)], s * .14, m)
    tube([(x + s * .8, y - .01, z + s * .3), (x - s * .25, y - .03, z - s * .78)], s * .14, m)


def herz(x, y, z, s, c):
    pts = []
    for i in range(24):
        t = i / 24 * 2 * math.pi
        pts.append((s * .062 * 16 * math.sin(t) ** 3, s * .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))))
    prism(pts, .04, mat('#8c4a24', .7), (x, y, z))
    prism([(a * .72, b * .72) for a, b in pts], .05, mat(c, .6), (x, y, z))
    tube([(x - s * .4, y, z + s * .6), (x, y, z + s * 1.7), (x + s * .4, y, z + s * .6)], .008, mat('#e8483c'))


def w_brezel(w, D):
    for i in range(int(w / .42)):
        brezel(-w / 2 + .3 + i * .42, -D / 2 - .1, 2.12 - .02, .13)
        tube([(-w / 2 + .3 + i * .42, -D / 2 - .1, 2.2), (-w / 2 + .3 + i * .42, -D / 2 - .1, 2.4)], .006, mat('#fff2dc'))
    for i in range(5):
        x = -w / 2 + .35 + i * (w - .7) / 4
        cyl(x, -D / 2 + .06, .97, .16, .1, mat('#d9a05c', noise=.2, noise_scale=20), r2=.2)
        for k in range(6):
            a = k * 1.05
            ball(x + math.cos(a) * .1, -D / 2 + .06 + math.sin(a) * .1, 1.1 + .02 * k, .075, mat('#c9752f', .5, noise=.2), scale=(1.3, .9, .8), sub=2)
    for i in range(int(w / .5)):
        herz(-w / 2 + .35 + i * .5, D / 2 - .1, 1.55 + .25 * (i % 2), .17, FEST[(i * 2) % 5])


def w_limo(w, D):
    cl = ['#ffa02e', '#e8483c', '#8fd04a', '#ffd23e', '#ff7fae']
    for i in range(9):
        x = -w / 2 + .22 + i * (w - .44) / 8
        c = mat(cl[i % 5], .2, emit=.1)
        cyl(x, -D / 2 - .05, .97, .05, .2, c, seg=16)
        cyl(x, -D / 2 - .05, 1.17, .05, .1, c, r2=.02, seg=16)
        cyl(x, -D / 2 - .05, 1.27, .024, .03, '#fff2dc', seg=12)
    cyl(-w * .2, .0, .95, .22, .42, mat('#ffd98a', .2, emit=.15))
    cyl(-w * .2, .0, 1.37, .24, .05, mat('#8c5430'))
    for z in (1.3, 1.8):
        for i in range(int(w / .2)):
            c = mat(cl[(i // 3) % 5], .25)
            x = -w / 2 + .2 + i * .2
            cyl(x, D / 2 - .16, z, .055, .2, c, seg=12)
            cyl(x, D / 2 - .16, z + .2, .05, .1, c, r2=.02, seg=12)


BUD = {}
for key, x, y, r, a in (('zucker', -8.5, -1.9, 70, (2.6, '#ff7fae', '#fff2dc', 'ZUCKERWATTE', w_zucker, '#c23a72')),
                        ('obst', 9.3, -2.6, -72, (2.8, '#43a84f', '#fff2dc', 'OBST', w_obst, '#2f7a3f')),
                        ('brezel', 10.4, 7.0, -14, (2.7, '#ffb02e', '#fff2dc', 'BREZELN', w_brezel, '#a8502a')),
                        ('limo', .3, -17.0, 197, (2.6, '#2f9ad8', '#fff2dc', 'LIMO', w_limo, '#2f6fb0'))):
    with At(x, y, 0, r) as g:
        bude(*a)
    BUD[key] = g


# ------------------------------------------------------------------ Kleinkram
def kiste(x, y, z=0, rot=0, c='#d2935a', fill=None):
    with At(x, y, z, rot):
        for i in range(3):
            for s in (-1, 1):
                box(0, s * .2, .02 + i * .11, .6, .03, .09, mat(c, wood=True), .008, seg=1)
                box(s * .29, 0, .02 + i * .11, .03, .4, .09, mat(c, wood=True), .008, seg=1)
        box(0, 0, 0, .58, .4, .03, mat(c, wood=True), 0)
        if fill:
            for i in range(6):
                for j in range(4):
                    ball(-.22 + i * .088, -.13 + j * .088, .3 + random.uniform(0, .03), .055, mat(fill, .45), sub=2)


def fass(x, y, z=0, c='#a8683a', s=1.0):
    m = mat(c, .7, wood=True)
    cyl(x, y, z, .27 * s, .42 * s, m, r2=.33 * s, seg=24)
    cyl(x, y, z + .42 * s, .33 * s, .42 * s, m, r2=.27 * s, seg=24)
    for q in (.1, .38, .7):
        cyl(x, y, z + q * s, (.345 if q == .38 else .31) * s, .05 * s, mat('#4a4f66', .4, .5), seg=24)
    cyl(x, y, z + .84 * s, .24 * s, .01, mat('#c98548', wood=True))


def topf(x, y, z=0, s=1.0, cols=GER, pot='#d9703a'):
    cyl(x, y, z, .19 * s, .34 * s, pot, r2=.26 * s, bevel=.015)
    cyl(x, y, z + .3 * s, .285 * s, .07 * s, pot, bevel=.015)
    ball(x, y, z + .46 * s, .31 * s, mat('#4f9a3c', .9, noise=.3), lumpy=.3, sub=3, scale=(1, 1, .75))
    blossoms(46, x - .24 * s, x + .24 * s, y - .24 * s, y + .24 * s, z + .5 * s, z + .72 * s, cols, .05 * s)


def laterne(x, y, z=0, h=3.5):
    c = mat('#26425a', .5)
    cyl(x, y, z, .17, .35, c, r2=.1)
    cyl(x, y, z, .055, h, c)
    for zz in (.35, 1.2, h - .5):
        cyl(x, y, z + zz, .085, .07, c)
    tube([(x - .32, y, z + h - .35), (x + .32, y, z + h - .35)], .025, c)
    cyl(x, y, z + h, .13, .42, mat('#ffe9b0', .3, emit=.9), r2=.21, seg=6, smooth=False)
    cyl(x, y, z + h + .42, .28, .2, c, r2=.04, seg=6, smooth=False)
    ball(x, y, z + h + .66, .06, '#ffc02e')


def stehtisch(x, y, c='#fff2dc'):
    cyl(x, y, 0, .26, .04, '#4a4f66')
    cyl(x, y, 0, .035, 1.05, '#4a4f66')
    cyl(x, y, .62, .24, .45, mat(c, .9), r2=.4, seg=14)
    cyl(x, y, 1.05, .42, .04, mat(c, .9), bevel=.01)
    cyl(x - .14, y - .1, 1.09, .045, .16, mat('#ffa02e', .3))
    cyl(x + .15, y + .06, 1.09, .045, .16, mat('#e8483c', .3))
    ball(x + .02, y + .1, 1.18, .07, '#ff7fae')


def bierbank(x, y, rot=0, tc='#e8483c'):
    with At(x, y, 0, rot):
        box(0, 0, .72, 2.1, .52, .05, mat('#e0a04e', .6, wood=True), .012)
        box(0, 0, .755, 2.12, .2, .02, mat(tc, .9), .004)
        for s in (-1, 1):
            box(0, s * .55, .44, 2.1, .24, .045, mat('#e0a04e', .6, wood=True), .012)
            for q in (-1, 1):
                box(q * .8, s * .55, 0, .05, .2, .44, '#43705a', .01)
            box(s * .8, 0, 0, .05, .42, .72, '#43705a', .01)
        for i in range(4):
            cyl(-.75 + i * .48, .1 * (-1) ** i, .775, .045, .15, mat(['#ffa02e', '#ffd23e', '#e8483c', '#8fd04a'][i], .3), seg=16)
        topf(.02, 0, .775, .36)


with At() as G_KLEIN:       # alles, was auf dem Platz herumsteht (bei Bedarf ausblendbar)
    fass(-9.9, .1); fass(-10.4, -.4, s=.95); topf(-9.9, .1, .84, .7)
    stehtisch(-10.6, -4.6)
    topf(-12.9, -5.8, 0, 1.2); topf(-13.4, 1.4, .0, 1.2, GER[1:3])
    bierbank(-11.9, -.6, 82); bierbank(-11.7, -7.6, 88, '#2f9ad8'); bierbank(-9.0, -11.0, 80, '#ffc02e')
    fass(8.7, 7.6)
with At() as G_BALLONS:
    ballons(-9.5, .5, 0, 11, 3.1, 1.15)
with At() as G_OST:         # Sachen vor der Hecke, in Ansicht e weg
    kiste(8.0, -4.4, 0, 10, fill='#e8483c'); kiste(8.6, -4.75, 0, -8, fill='#ffa02e'); kiste(8.3, -4.6, .36, 30, '#c27f44', fill='#8fd04a')
    stehtisch(9.7, 4.4, '#ffe2ac'); topf(8.2, -.9, 0, 1.1)
with At() as G_ECKE:        # Rand der Huepfburg-Ecke
    wimpel((14.9, -10.8, 5.7), (.9, -19.5, 6.0), 1.0)
    lichter((15.0, -13.4, 5.2), (4.9, -19.5, 5.4), .7, .7)
    ballons(10.2, -9.7, 0, 13, 3.0, 1.2); ballons(2.3, -18.0, 0, 11, 3.0, 1.15)
    topf(9.4, -18.6, 0, 1.3); topf(1.55, -18.9, 0, 1.2, ['#ffffff', '#ff6fa3', '#8a5fd0'])
    bench(12.6, -13.0, -90); topf(12.6, -11.6, 0, 1.2); topf(12.7, -14.5, 0, 1.2, GER[1:3])
    kiste(-1.6, -16.2, 0, 12, fill='#ffd23e'); fass(-1.7, -17.0)
for s in (-1, 1):
    laterne(s * 4.85, 10.5, .14)
    laterne(s * 4.7, 24.0, H(24.0) + .12)
    laterne(s * 12.6, -9.8 if s > 0 else -.6, 0)
    for yy in (18.3, 22.4, 24.6, 28.6, 30.6):
        if rs.rand() < .75:
            topf(s * 4.95, yy, H(yy) + .12, .95, GER if rs.rand() < .5 else ['#ffffff', '#ff6fa3', '#8a5fd0'])
topf(-5.75, 10.6, .14, 1.2); topf(-11.9, 10.6, .14, 1.15); topf(5.6, 10.6, .14, 1.25); topf(6.2, 10.5, .14, .95, ['#ffffff', '#8a5fd0']); topf(10.9, 10.6, .14, 1.1)
with At(10.0, 10.6, .14):
    kiste(0, 0, 0, 5); topf(0, 0, .34, .7, ['#ffd23e'])
# Strassenschild
with At(-5.02, 12.7, 0, 90):
    box(0, .0, 2.35, 1.75, .05, .36, mat('#2f6fb0', .5), .03)
    text('BERGSTRASSE', 0, -.03, 2.53, .25, mat('#fff2dc'), extrude=.008)
with At(5.02, 12.7, 0, -90):
    box(0, .0, 2.35, 1.75, .05, .36, mat('#2f6fb0', .5), .03)
    text('BERGSTRASSE', 0, -.03, 2.53, .25, mat('#fff2dc'), extrude=.008)

# Wimpelketten ueber Platz und Strasse
with At() as G_WIMPEL:
    wimpel((-5.0, 11.0, 6.4), (5.0, 11.0, 6.4), 1.0)
    for yy, z in ((17.4, 5.6), (23.2, 5.6), (29.2, 5.4)):
        wimpel((-5.2, yy, H(yy) + z), (5.2, yy, H(yy) + z), 1.0)
with At() as G_WIMPEL2:
    wimpel((-14.0, 5.0, 8.0), (-5.2, 10.7, 7.9), .9)
    wimpel((5.2, 10.7, 7.4), (18.0, 6.6, 7.2), 1.2)
    lichter((-14.0, 1.8, 6.0), (-5.2, 10.6, 6.6), .7, .7)
with At() as G_WIMPEL3:
    wimpel((-14.0, -4.6, 7.2), (.2, -4.2, 6.7), .8, .4, .5)
    wimpel((.2, -4.2, 6.7), (14.6, -6.0, 7.2), .8, .4, .5)

# Konfetti
n = 900
cx, cyv = rs.uniform(-9, 9, n), rs.uniform(-15, 8.5, n)
R = rotz(rs.uniform(0, 6.28, n), .045, .06, 1)
multi([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [(0, 1, 2, 3)], R, np.stack([cx, cyv, np.full(n, .012)], 1), pick(FEST, n), vmat(.8, 0), False)

# ------------------------------------------------------------------ Hecke + Beet im Osten
HX = 12.1
hgrid(11.7, 18.4, -9.2, 8.5, .6, mat('#7dbb4a', 1, noise=.25, noise_scale=1.2), .0)
with At() as G_HECKE:
    heckenblock(HX, HX + 1.0, -9.0, 8.2, 2.0)
    for yy in np.arange(-9.2, 8.6, .62):                   # Rasenkante aus Stein
        box(11.62, yy, -.05, .16, .6, .16, mat(random.choice(['#cfc4bb', '#c2b6ae', '#d8cdc2']), .9, noise=.1), .03, seg=2)
grass(11.7, -5, 12.15, 8.2, 700, h=.1)
for yy in (-6.2, 1.8, 8.9):
    baum(15.0, yy, 0, 5.4 + rs.uniform(-.4, .5), 1.25)
# Beet: halbrund vor der Hecke, y -9.2 .. -4.6
BY0, BY1, BX0 = -7.9, -4.0, 9.6
erd = mat('#7a4a30', 1, noise=.35, noise_scale=7, bump=.6)
bm_pts = []
for i in range(41):
    t = i / 40 * math.pi
    bm_pts.append((HX - .1 - (HX - .1 - BX0) * math.sin(t) ** .7, (BY0 + BY1) / 2 - math.cos(t) * (BY1 - BY0) / 2))
me = bpy.data.meshes.new('beet')
me.from_pydata([(x, y, .13) for x, y in bm_pts], [], [tuple(range(len(bm_pts)))[::-1]])
_mylink(bpy.data.objects.new('beet', me), erd)
RAND = []
for i in range(len(bm_pts) - 1):
    (xa, ya), (xb, yb) = bm_pts[i], bm_pts[i + 1]
    L = math.hypot(xb - xa, yb - ya)
    ns = max(1, round(L / .3))
    for k in range(ns):
        t = (k + .5) / ns
        RAND.append(ball(xa + (xb - xa) * t, ya + (yb - ya) * t, .1, .16, mat(random.choice(['#cfc4bb', '#bfb2aa', '#d8cdc2', '#b3a6a2']), .9, noise=.15), scale=(1, 1.05, .85), lumpy=.18, sub=3))


def in_beet(x, y, m=.2):
    t = (y - (BY0 + BY1) / 2) / ((BY1 - BY0) / 2)
    ok = np.abs(t) < 1 - m / 2.2
    s = np.sqrt(np.clip(1 - t * t, 0, 1))
    return ok & (x > HX - .1 - (HX - .1 - BX0) * s ** .7 + m) & (x < HX - .15)


BEETX = 10.55        # hier steht Jule; alles mit kleinerem x ist Vordergrund
n = 900
px, py = rs.uniform(BX0, HX, n), rs.uniform(BY0, BY1, n)
k = in_beet(px, py)
px, py = px[k], py[k]
# Freiraum um die Figur
k = np.hypot((px - BEETX) / .33, (py + 5.95) / .5) > 1
px, py = px[k], py[k]
FC = [['#ff4d5e', '#ff6fa3'], ['#ffd23e', '#ff9a2e'], ['#ffffff', '#ffe28a'], ['#8a5fd0', '#b48af0'], ['#ff6fa3', '#ffc4de']]
zone = (np.floor((py - BY0) / .75).astype(int)) % 5
FGFL = []
for z in range(5):
    for front in (True, False):
        k = (zone == z) & ((px < BEETX - .1) == front)
        P = np.stack([px[k], py[k], np.full(k.sum(), .12)], 1)
        if len(P):
            o = blumen(P, .36 if front else .62, FC[z], .085)
            if front:
                FGFL += [q for q in o if q]
for yy in (-8.2, -3.85):
    for bx, by, br in ((11.35, yy, .42), (11.0, yy + .12, .3), (11.6, yy - .2, .36)):
        ball(bx, by, br * .75, br * .95, mat('#3f8c33', 1, noise=.3, noise_scale=4), lumpy=.15, sub=3)
        v_ = sphere_pts(420)
        v_ = v_[v_[:, 2] > -.6]
        leaves(v_ * br * rs.uniform(.92, 1.08, (len(v_), 1)) + (bx, by, br * .75), v_, .1, HGR)

def ring(r0, r1, z, h, m, n=8, bev=.035):
    """n-eckiger Ring (Brunnenrand)."""
    V, F = [], []
    for i in range(n):
        a = i / n * 2 * math.pi
        for q, zz in ((r1, z), (r1, z + h), (r0, z + h), (r0, z)):
            V.append((math.cos(a) * q, math.sin(a) * q, zz))
    for i in range(n):
        j = (i + 1) % n
        for k in range(4):
            F.append((i * 4 + k, j * 4 + k, j * 4 + (k + 1) % 4, i * 4 + (k + 1) % 4))
    bm = bmesh.new()
    vs = [bm.verts.new(v) for v in V]
    for f in F:
        bm.faces.new([vs[k] for k in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=3, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new('ring')
    bm.to_mesh(me)
    bm.free()
    return _mylink(bpy.data.objects.new('ring', me), m)


# ------------------------------------------------------------------ Oben: Brunnen, Linde, Kirche
BRX, BRY = 2.5, 36.7


def brunnen():
    st = mat('#d8b98f', .85, noise=.14, noise_scale=3)
    st2 = mat('#c4a27c', .85, noise=.16, noise_scale=3)
    cyl(0, 0, -.1, 2.15, .26, st2, seg=8, bevel=.04, smooth=False)
    R = 1.65
    n = 8
    for i in range(n):
        a = (i + .5) / n * 2 * math.pi
        w = 2 * R * math.tan(math.pi / n) + .12
        box(math.cos(a) * (R + .055), math.sin(a) * (R + .055), .28, .07, w * .6, .34, st2, .03, math.degrees(a))
        a2 = i / n * 2 * math.pi
        cyl(math.cos(a2) * (R + .16), math.sin(a2) * (R + .16), .15, .13, .62, st2, seg=16)
    ring(R - .12, R + .2, .1, .68, st)
    ring(R - .2, R + .36, .75, .15, st2, bev=.05)
    wa = mat('#3fb0dc', .08, emit=.12, noise=.18, noise_scale=3, bump=.15)
    cyl(0, 0, .3, R - .02, .34, wa, seg=8)
    cyl(0, 0, .15, .42, .75, st2, r2=.3, bevel=.02)
    cyl(0, 0, .9, .2, .75, st, r2=.16)
    cyl(0, 0, 1.6, .2, .2, st2, r2=.78)
    cyl(0, 0, 1.8, .82, .1, st, bevel=.03)
    cyl(0, 0, 1.87, .7, .045, wa)
    cyl(0, 0, 1.85, .13, .7, st2, r2=.1)
    cyl(0, 0, 2.5, .1, .1, st, r2=.3)
    cyl(0, 0, 2.6, .32, .07, st, bevel=.02)
    gd = mat('#ffc02e', .3, .45)
    ball(0, 0, 2.86, .2, gd)
    cyl(0, 0, 3.0, .06, .12, gd)
    prism([(math.sin(i * math.pi / 5) * (.34 if i % 2 == 0 else .15), math.cos(i * math.pi / 5) * (.34 if i % 2 == 0 else .15)) for i in range(10)], .12, gd, (0, 0, 3.36), (0, 0, -22.5), bevel=.02)
    jm = mat('#bfeeff', .1, emit=.35)
    for i in range(8):
        a = (i + .5) / 8 * 6.283
        pts = []
        for k in range(10):
            t = k / 9
            r = .72 + t * .62
            pts.append((math.cos(a) * r, math.sin(a) * r, 1.9 + .32 * t - 1.55 * t * t))
        tube(pts, .022, jm)
        ball(math.cos(a) * 1.34, math.sin(a) * 1.34, .67, .12, jm, scale=(1, 1, .3), sub=2, lumpy=.3)
    for i in range(8):
        a = (i) / 8 * 6.283
        if i % 2:
            with At(math.cos(a) * 1.74, math.sin(a) * 1.74, .9):
                topf(0, 0, 0, .55)


with At(BRX, BRY, ZTOP, 22.5) as G_BRUNNEN:
    brunnen()

with At(-.3, 52.6, ZTOP):       # Kirche
    wm = mat('#fbe3b8', .9, noise=.08, noise_scale=1.5)
    sm = mat('#cfa67f', .9, noise=.15)
    prism([(-4.2, 0), (4.2, 0), (4.2, 5.2), (0, 9.4), (-4.2, 5.2)], 12, wm, (0, 6, 0))
    with At(0, 6, 0):
        dach(8.4, 12, 5.2, 4.2, BLU, .35, .4)
    box(0, -1.4, 0, 3.6, 3.6, 10.2, wm, .05)
    for z in (4.6, 9.9):
        box(0, -1.4, z, 3.9, 3.9, .3, sm, .05)
    for sx in (-1, 1):
        for q in range(12):
            box(sx * 1.72, -3.12, .3 + q * .8, .5 if q % 2 else .34, .3, .5, sm, .03, seg=1)
    prism([(-.95, 0), (.95, 0), (.95, 2.1), (.55, 2.8), (0, 3.1), (-.55, 2.8), (-.95, 2.1)], .3, sm, (0, -3.15, 0))
    prism([(-.72, 0), (.72, 0), (.72, 2.0), (.4, 2.55), (0, 2.8), (-.4, 2.55), (-.72, 2.0)], .34, mat('#8a3f2c', .7, wood=True), (0, -3.17, 0))
    cyl(0, -3.24, 0, .95, .1, '#fff2dc', rot=(90, 0, 0)).location.z = 6.6
    cyl(0, -3.22, 0, 1.08, .1, '#c9912e', rot=(90, 0, 0)).location.z = 6.6
    for i in range(12):
        a = i / 12 * 6.283
        box(math.sin(a) * .78, -3.31, 6.56 + math.cos(a) * .78, .08, .03, .08, '#2f3550', 0)
    beam(0, 6.6, .38, 7.0, -3.32, .09, mat('#2f3550'), .03)
    beam(0, 6.6, -.2, 7.24, -3.32, .07, mat('#2f3550'), .03)
    for s in (-1, 1):
        prism([(-.32, 0), (.32, 0), (.32, 1.1), (0, 1.5), (-.32, 1.1)], .1, mat('#5a3a34'), (s * .62, -3.2, 8.1))
    with At(0, -1.4, 0, 22.5):
        kegel(2.55, 10.2, 5.2, 8, '#c24b33', '#cf5a3e', prof=((0, 1), (.35, .52), (.7, .16), (1, 0)))
        ball(0, 0, 15.45, .22, mat('#ffc02e', .3, .4))
        cyl(0, 0, 15.45, .04, .9, mat('#ffc02e', .3, .4))

baum(-4.7, 36.4, ZTOP, 6.5, 1.5, dens=170, leaf=.105)       # grosse Linde oben links (von unten gesehen)
baum(8.0, 42.0, ZTOP, 6.0, 1.5)
baum(-9.6, 46.5, ZTOP, 5.6, 1.4)
baum(8.6, 49.5, ZTOP, 5.4, 1.3)
hgrid(-14, -9.5, 34, 52, 1, mat('#79b84a', 1, noise=.25), .02)
with At(-4.7, 36.4, ZTOP):
    cyl(0, 0, 0, .95, .42, mat('#c98548', .7, wood=True), seg=8, smooth=False)       # Rundbank
    cyl(0, 0, .42, 1.05, .07, mat('#d99a5c', .6, wood=True), seg=8, smooth=False)
    cyl(0, 0, .45, .6, .1, erd, seg=8)
topf(5.6, 37.4, ZTOP, 1.3); topf(-3.6, 34.5, ZTOP, 1.2, ['#ffffff', '#ff6fa3', '#8a5fd0'])
laterne(5.4, 39.6, ZTOP)
wimpel((-5.4, 34.4, ZTOP + 5.0), (5.4, 34.4, ZTOP + 5.0), .8)
with At(-9.3, 36.5, ZTOP, 90):
    haus(6, 5, 1, '#ffd98f', BRN, T1, '#2f7f78', False, 3)
with At(10.2, 36.5, ZTOP, -90):
    haus(6, 5, 1, '#f7bfa0', ROT, T2, '#fff0d8', True, 3)

# ------------------------------------------------------------------ Ferne: Huegel, Wald, Wolken
def huegel(x, y, r, h, c, z=0):
    ball(x, y, z - h * .15, 1, mat(c, 1, noise=.16, noise_scale=1.1), scale=(r, r * .8, h), sub=5, lumpy=.12)


for a, dist, r, h, c in ((80, 125, 48, 26, '#6aa65a'), (112, 130, 45, 32, '#5f9d62'), (52, 135, 50, 30, '#74ad60'), (140, 120, 45, 24, '#7cb85a'), (20, 120, 45, 24, '#7cb85a'),
                         (180, 115, 45, 20, '#86bf5a'), (-10, 110, 40, 20, '#7cb85a'), (215, 120, 42, 17, '#7cb85a'), (245, 130, 46, 19, '#6fae5c'), (275, 125, 44, 16, '#86bf5a'), (305, 128, 48, 21, '#6aa65a'), (335, 118, 42, 18, '#7cb85a')):
    a = math.radians(a)
    huegel(math.cos(a) * dist, math.sin(a) * dist + 10, r, h, c)
for a in range(0, 360, 24):
    q = math.radians(a + rs.uniform(-8, 8))
    huegel(math.cos(q) * 205, math.sin(q) * 205, 55, rs.uniform(32, 52), ['#8db9b8', '#83aebb', '#9bc4b6'][a // 24 % 3])
wald = [proto(lambda c=c: (ball(0, 0, 2.6, 2.1, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), ball(1.0, .3, 1.7, 1.5, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), cyl(0, 0, -1, .35, 2.5, '#7a4f2e'))) for c in ('#5aa444', '#4a9340', '#6fb54c')]
for i in range(150):
    a = rs.uniform(0, 6.283)
    d_ = rs.uniform(38, 78)
    x, y = math.cos(a) * d_ * .95, math.sin(a) * d_ + 6
    if abs(x) < 24 and -28 < y < 62:
        continue
    put(wald[i % 3], x, y, H(y) if abs(x) < 40 else H(y) * .8, rs.uniform(0, 360), rs.uniform(.8, 1.5))
for x in (-19, -12, -5, 3, 9, 16, 22):
    put(wald[int(x) % 3], x, -31 + rs.uniform(-1.5, 1.5), 0, rs.uniform(0, 360), 1.35)
for x, y, z, s in ((-40, 120, 47, 5), (22, 130, 58, 5.5), (62, 110, 40, 4.5), (-80, 90, 45, 5), (-30, -120, 36, 5), (28, -130, 45, 5.5), (70, -90, 40, 5), (-75, -80, 42, 4.5), (110, 32, 42, 5), (100, -35, 36, 4), (105, 45, 40, 4), (-110, 0, 40, 5)):
    cloud(x, y, z, s)

# ------------------------------------------------------------------ Licht und Ansichten
light_day(sun=(52, 0, -48), power=3.7, sky='#4fb0f2', sky2='#cfeeff', ambient=.85, warm='#ffdca4', soft=1.6)
SUN = bpy.data.objects['sun']


def sonne(el, rz, p=3.7, c='#ffdca4'):
    SUN.rotation_euler = (math.radians(90 - el), 0, math.radians(rz))
    SUN.data.energy = p
    SUN.data.color = rgb(c)[:3]


def fuell(p, rz, c='#ffd9b0'):
    """warmes, schattenloses Fuelllicht fuer Ansichten im Schatten"""
    _sun = bpy.data.objects.get('fuell')
    if not _sun:
        l = bpy.data.lights.new('fuell', 'SUN')
        l.use_shadow = False
        _sun = bpy.data.objects.new('fuell', l)
        bpy.context.scene.collection.objects.link(_sun)
    _sun.data.color = rgb(c)[:3]
    _sun.data.energy = p
    _sun.rotation_euler = (math.radians(42), 0, math.radians(rz))


def weg(*groups):
    for g in groups:
        for o in g.obs:
            o.hide_render = True


def da(*groups):
    for g in groups:
        for o in g.obs:
            o.hide_render = False


def kam(loc, target, lens, focus=None, f=1.2):
    o = camera(loc, target, lens)
    if focus:
        o.data.dof.use_dof = True
        o.data.dof.focus_distance = focus
        o.data.dof.aperture_fstop = f
    return o


def P(x, y, dz=0):
    return (x, y, H(y) + dz)


if '--layout' in sys.argv:
    def render(name, view, anchors, **k):
        c = bpy.context.scene.camera
        bpy.context.view_layer.update()
        s_ = bpy.context.scene
        s_.render.resolution_x, s_.render.resolution_y = PLATE_W, PLATE_H
        print('LAY', view)
        for n_, p in anchors.items():
            q = world_to_camera_view(s_, c, Vector(p))
            print('LAY   %-12s x %5d y %5d ppm %4d' % (n_, q.x * PLATE_W - 96, (1 - q.y) * PLATE_H - 54, c.data.lens / 36 * PLATE_W / q.z))


# a: Totale von Sueden ueber den Platz auf Buehne, Karussell und Bergstrasse
sonne(46, -34)
kam((.2, -14.9, 2.0), (.2, 0, 2.55), 25)
render('markt', 'a', {
    'mitte': (.1, -7.8, 0), 'links': (-2.4, -7.7, 0), 'rechts': (2.7, -7.7, 0), 'buehne': buehne_pt(.2, -.9), 'buehne2': buehne_pt(-1.3, -.7), 'buehne3': buehne_pt(1.5, -.7),
    'karussell': (KX - .5, KY - 3.5, 0), 'vorne1': (-3.3, -8.3, 0), 'vorne2': (.2, -8.4, 0), 'vorne3': (3.5, -8.3, 0),
    'hinten1': (-3.0, -2.2, 0), 'hinten2': (2.2, -1.8, 0), 'hinten3': (-.4, .5, 0), 'strasse': (0, 11, H(11)), 'brunnen': P(-.2, 34.4)})

# b: vom Platz die Bergstrasse hinauf
sonne(42, -40)
weg(G_WIMPEL2, G_WIMPEL3)
kam((-.4, 2.2, 1.6), (0, 12, 2.0), 26)
render('markt', 'b', {
    'mitte': (-.2, 8.0, 0), 'links': (-2.0, 8.1, 0), 'rechts': (1.8, 8.1, 0), 'unten': (0, 7.7, 0), 'laster': P(0, 10.8), 'lastermitte': P(0, 20),
    'lasteroben': P(-.9, 33.4), 'brunnen': P(.4, 34.3), 'rollstuhl': P(-.1, 34.2)})
da(G_WIMPEL2, G_WIMPEL3)

# c: oben am Brunnen im Schatten der Linde, Blick die Strasse hinunter auf den Platz
sonne(52, -97)
fuell(.95, 165)
kam((-.5, 43.0, ZTOP + 2.4), (-.5, 33, ZTOP + 1.12), 28)
render('markt', 'c', {
    'brunnen': P(.3, 36.0), 'opa': P(-.15, 37.1), 'mitte': P(-.6, 36.9), 'links': P(.35, 37.5), 'rechts': P(-2.9, 37.3),
    'laster': P(-.6, 33.6), 'fahrer': P(-2.5, 36.0), 'strasse': P(0, 27), 'unten': (0, 7, 0)})

# d: Halbtotale auf dem Platz vor Buehne und Zuckerwattebude
sonne(48, -24)
fuell(0, 0)
weg(G_BALLONS)
kam((-1.9, -6.4, 1.3), (-7.0, 1.4, 1.42), 31, 5.2, 2.4)
render('markt', 'd', {
    'jule': (-4.6, -2.2, 0), 'mitte': (-4.5, -1.9, 0), 'links': (-5.7, -3.0, 0), 'rechts': (-3.3, -1.3, 0), 'buehne': buehne_pt(.2, -.9)}, exposure=.12)
da(G_BALLONS)

# e: Hecke mit freiem Streifen, Beet rechts. h1..h10 hintere Reihe, v1..v10 vordere Reihe
sonne(38, -78)
weg(G_KAR, BUD['brezel'], BUD['obst'], G_OST, G_WIMPEL2, G_WIMPEL3)
kam((2.4, -1.5, 1.5), (12, -1.5, 1.88), 25)
A = {'hecke': (11.0, .2, 0), 'mitte': (9.4, -1.2, 0), 'beet': (BEETX, -5.95, .13), 'jule': (BEETX, -5.95, .13)}
for i in range(10):
    A['h%d' % (i + 1)] = (11.15, 3.5 - i * .76, 0)
    A['v%d' % (i + 1)] = (10.15, 3.05 - i * .7, 0)
render('markt', 'e', A, fg=FGFL + [o for o in RAND if o.location.x < BEETX - .1])
da(G_KAR, BUD['brezel'], BUD['obst'], G_OST, G_WIMPEL2, G_WIMPEL3)

# f: am Bordstein unten an der Bergstrasse, im Hausschatten; Blick auf den Platz mit Karussell
sonne(36, -108)
fuell(.8, -150)
kam((-1.6, 14.0, 1.5), (3.75, 8.05, 1.36), 35, 5.6, 1.6)
render('markt', 'f', {
    'bordstein': P(3.3, 10.6, .15), 'du': P(3.3, 10.6, .15), 'opa': P(1.25, 9.25), 'links': P(3.1, 10.6), 'rechts': P(1.15, 9.15), 'mitte': P(2.1, 9.9)}, exposure=.15)

# g: Suedost-Ecke fuer die Huepfburg
sonne(44, -122)
fuell(0, 0)
weg(G_WIMPEL3)
kam((-.5, -6.6, 1.6), (6.6, -15.5, 1.75), 28)
render('markt', 'g', {
    'huepfburg': (6.3, -14.6, 0), 'mitte': (3.2, -11.0, 0), 'links': (5.4, -9.9, 0), 'rechts': (1.4, -12.0, 0), 'laster': (4.6, -12.6, 0)})
