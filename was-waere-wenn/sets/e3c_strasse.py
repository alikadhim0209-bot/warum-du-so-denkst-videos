"""Wohnstrasse in Obernicken mit Kreuzung und Ententeich (Folge 3, Kapitel post und ohren), Tag. Meter, x rechts, y nach hinten, z hoch.
Fahrbahn      x -2.5..2.5, y -14..35.5 (z 0); Querstrasse y -4..1, x -40..40
Gehwege       |x| 2.5..4.3 (z .12), Bordsteinkante |x| = 2.5; an der Querstrasse y 1..2.6 und y -5.6..-4
Ecken         Standplatz Nordost-Ecke (3.4, 1.8, .12); Hauskante des Eckladens SCHREIBWAREN bei (4.6, 2.7), Ladentuer y = 7.05
              Strassenschild (2.85, 1.4): "Teichgasse" / "Lindenweg"; Hauskante gegenueber (-4.6, 2.7)
Haustueren    T1 links y = 4, T2 rechts y = 10, T3 links y = 16, T4 rechts y = 21.6, T5 links y = 23.6 (Tuerblatt bei |x| = 4.6, Schwelle z .27)
              Briefkaesten an der Wand daneben, Schlitz z 1.45: K1 (-4.42, 5.0), K2 (4.42, 9.0), K3 (-4.42, 17.0), dazu Messingschlitz in jeder Tuer (z 1.24)
              Standplatz davor: |x| = 3.6. Tueren gehen nach aussen auf: tuer_auf('T1', 80) in der Fahrten-Datei VOR fahrt() (0 = wieder zu); Fluegel schwenkt vom Briefkasten weg
Teich         Wasser z -.25, x -9..9, y 36..52; Ufer in Strassenmitte y = 36 (Rampe ab y 35, Mitte x -3..3 frei), Steg (-5.9, 35.4..38.6, z .1),
              Bank (5.6, 34.7) mit Blick zum Teich, Entenhaus (-4.2, 43.5), Schild "Sackgasse" klein bei (3.35, 32.4)
Rueckblick    kleiner Platz y -20..-14, Linde mit Rundbank (-6.5, -16.6), Haeuser mit Front nach +y bei y = -20, zweite Reihe -29, Turm (2.6, -39.5, Front y -37.3), 20,6 m hoch
Laternen      (-2.8, 8.9), (2.8, 17.6), (-2.8, 26.6), (2.8, -6.6). Postkasten (gelb) (-3.0, 12.2)
Licht         Sonne von rechts vorn (+x, -y), links liegende Fronten sonnig; zwei schattenlose Fuelllichter hellen die Gegenseiten auf.
Bauteile (haus, dach, baum ...) stammen aus sets/markt.py und sind hier Kopien."""
import numpy as np
import bl
from bl import *
from mathutils import Matrix
from e3c_turm import turm

reset(33)
rs = np.random.RandomState(7)

# ------------------------------------------------------------------ Gruppen / Platzieren (aus markt.py)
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


# ------------------------------------------------------------------ Massen-Mesh (numpy, aus markt.py)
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


def H(y):
    return 0.0 if np.ndim(y) == 0 else np.zeros(np.shape(y))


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
    global _pom
    if _pom is None:
        o = ball(0, 0, 0, 1, '#ffffff', sub=2)
        if _stack:
            _stack[-1].remove(o)
        _pom = np.array([v.co for v in o.data.vertices]), [tuple(p.vertices) for p in o.data.polygons]
        _pom[0][:] *= np.where(np.arange(len(_pom[0])) < 12, 1.12, .9)[:, None]; bpy.data.objects.remove(o)
    v, f = _pom
    r *= .92; m = n * 3
    leaves(np.stack([rs.uniform(x0, x1, m), rs.uniform(y0 - .02, y1 + .02, m), rs.uniform(z0 - .1, z1 - .03, m)], 1), np.stack([rs.uniform(-.6, .6, m), rs.uniform(-1, .2, m), np.ones(m)], 1), r * 2.1, HGR)
    q = r * rs.uniform(.7, 1.25, n)
    R = np.zeros((n, 3, 3))
    for i in range(3):
        R[:, i, i] = q
    loc = np.stack([rs.uniform(x0, x1, n), rs.uniform(y0, y1, n), rs.uniform(z0, z1, n)], 1)
    return multi(v, f, R, loc, pick(cols, n), vmat(.9, 0))


_pom = None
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
            box(s * w / 2, -.045, -.04, .09, .11, h + .08, fr, .015, seg=1)
        for z in (-.05, h - .04):
            box(0, -.05, z, w + .09, .13, .09, fr, .015, seg=1)
        box(0, -.05, 0, .055, .09, h, fr, 0)
        for z in (.36, .68):
            box(0, -.05, h * z, w, .08, .04, fr, 0)
        if sh:
            for s in (-1, 1):
                box(s * (w / 2 + .27), -.05, -.03, .4, .06, h + .06, mat(sh, .7), .015, seg=1)
                for i in range(7):
                    box(s * (w / 2 + .27), -.09, .06 + i * (h - .1) / 7, .3, .03, .05, mat(sh, .7), 0)
        if box_:
            box(0, -.24, -.3, w + .1, .26, .22, mat('#a4592f', wood=True), .025, seg=1)
            ball(0, -.24, -.06, 1, mat('#4f9a3c', .9, noise=.3, noise_scale=9), scale=(w / 2 + .05, .17, .12), lumpy=.35, sub=2)
        else:
            box(0, -.12, -.12, w + .22, .22, .07, fr, .015, seg=1)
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
TILE_F = [(0, 1, 2, 3, 4, 5, 6)] + [(i, 7 + i, 7 + (i + 1) % 7, (i + 1) % 7) for i in range(2, 6)]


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


ROT = ['#d2573a', '#c24b33', '#dd6a46', '#b8452f', '#cf6040']
BRN = ['#a8553a', '#98492f', '#b56344', '#8c4230']
BLU = ['#5d7396', '#526788', '#6b82a6', '#4a5d7d']
ORA = ['#e2803f', '#d57236', '#eb9150', '#c96830']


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




# ------------------------------------------------------------------ aus strasse.py
def lines3d(polys, r, m):
    cu = bpy.data.curves.new('net', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 1
    for pts in polys:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            sp.points[i].co = (*p, 1)
    return _mylink(bpy.data.objects.new('net', cu), M(m))


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


def bike(x, y, c='#e2453a'):
    r = .3
    for dx in (-.48, .48):
        tube([(x + dx + math.cos(i / 30 * 6.283) * r, y, r + math.sin(i / 30 * 6.283) * r) for i in range(30)], .022, '#2f3550', True)
        lines3d([[(x + dx, y, r), (x + dx + math.cos(i / 10 * 6.283) * r, y, r + math.sin(i / 10 * 6.283) * r)] for i in range(10)], .004, '#dfe5f0')
        cyl(x + dx, y - .03, r - .03, .035, .06, '#dfe5f0', rot=(90, 0, 0))
    m = mat(c, .35)
    A, B, C, D, E_ = (x - .48, y, .3), (x - .08, y, .27), (x - .2, y, .68), (x + .33, y, .72), (x + .48, y, .3)
    for p in ([A, B, C, A], [B, D, C], [D, E_]):
        tube(p, .02, m)
    tube([C, (x - .23, y, .82)], .013, '#dfe5f0'); tube([D, (x + .3, y, .9)], .013, '#dfe5f0')
    box(x - .24, y, .8, .24, .12, .06, '#8a4b2d', .025)
    tube([(x + .3, y, .9), (x + .22, y - .2, .92)], .014, '#2f3550'); tube([(x + .3, y, .9), (x + .22, y + .2, .92)], .014, '#2f3550')
    box(x + .5, y, .62, .24, .28, .2, mat('#c98a4a', wood=True), .03)
    cyl(x - .08, y - .05, .2, .08, .03, '#39415c', rot=(90, 0, 0)).location.z = .27


def tonne(x, y, c, rot=0):
    box(x, y, .06, .5, .52, .86, mat(c, .55), .06, rot)
    box(x, y - .02, .92, .56, .6, .09, mat(tint(c, .85), .5), .035, rot)
    for d in (-.2, .2):
        cyl(x + d, y + .24, .0, .08, .06, '#2a2f4a', rot=(0, 90, 0)).location.z = .08



# ------------------------------------------------------------------ neue Bauteile
TUEREN = {}


def fensterreihe(a, b, y, z, sh, kasten=True, h=1.3, col=None):
    """Fenster im Wandstueck a..b (x), so viele wie passen."""
    L = b - a
    if L < 1.5:
        return
    n = 2 if L > 3.7 else 1
    ww = min(1.3, max(.62, L / n - (1.05 if sh else .5)))
    for i in range(n):
        xc = a + (i + .5) * L / n
        put(win_mesh(round(ww, 2), h, sh, kasten), xc, y, z)
        if kasten:
            blossoms(int(30 * ww), xc - ww / 2, xc + ww / 2, y - .38, y - .13, z - .1, z + .07, col or random.choice([GER[:1], GER[1:2], GER[:3], ['#ffffff', '#ff6fa3']]))


def laterne_wand(x, z=2.0, y=0):
    tube([(x, y, z + .3), (x, y - .28, z + .4), (x, y - .28, z + .28)], .018, mat('#2f3550'))
    cyl(x, y - .28, z, .07, .23, mat('#ffe2a0', emit=1.0), r2=.1, seg=16)
    cyl(x, y - .28, z + .23, .13, .07, '#2f3550', r2=.02, seg=16)


def haustuer(tx, k, tc, nr, vordach, wall, kasten=True):
    """Haustuer mit Flur dahinter. k = Seite des Briefkastens (+-1), Angel gegenueber. Gibt (Tuerblatt, Angel x) zurueck."""
    fr = mat('#fff4df', .6)
    for s in (-1, 1):
        box(tx + s * .6, -.05, .12, .16, .2, 2.33, fr, .02)
    box(tx, -.05, 2.36, 1.42, .24, .16, fr, .03)
    box(tx, -.02, .2, 1.1, .3, .07, mat('#b9a89c', noise=.12), .015)
    box(tx, -.24, .02, 1.3, .36, .19, mat('#cdb7a0', .9, noise=.12), .03)                    # Stufe
    o = box(tx, -.24, .21, .8, .3, .025, mat('#8a5a3c', 1, noise=.3, noise_scale=30), .01)    # Fussmatte
    # Flur: Boden, Rueckwand, Garderobe, Bild, Lampe
    box(tx, 1.13, .27, 1.04, .04, 2.1, mat('#ffcf8a', .9, emit=.18), 0)
    box(tx, .6, .245, 1.04, 1.1, .03, mat('#a86f3f', wood=True), 0)
    box(tx, .6, .275, .6, 1.0, .012, mat('#d9483a', .95), 0)
    box(tx - k * .2, 1.09, 1.55, .34, .03, .3, mat('#8a5a33', wood=True), .01); box(tx - k * .2, 1.07, 1.59, .27, .02, .22, mat('#6fb3d9'), 0)
    box(tx + k * .27, 1.07, 1.72, .34, .04, .06, mat('#8a5a33', wood=True), .01)
    box(tx + k * .3, 1.03, 1.12, .24, .1, .6, mat('#3f8f88', .9), .05)
    cyl(tx, .6, 2.2, .14, .14, mat('#fff0c0', emit=1.4), r2=.07, seg=20)
    # Blatt
    with At() as g:
        c2 = tint(tc, .82)
        box(tx, -.03, .285, .995, .07, 2.06, mat(tc, .5), .015)
        for s in (-1, 1):
            box(tx + s * .235, -.07, .42, .36, .03, .66, mat(c2, .5), .02)
        box(tx, -.07, 1.38, .8, .03, .8, mat(tint(tc, 1.12), .5), .02)
        box(tx, -.085, 1.45, .64, .02, .66, mat('#ffe2a0', .2, emit=.3), 0)
        box(tx, -.095, 1.45, .04, .025, .66, mat(tc, .5), 0); box(tx, -.095, 1.76, .64, .025, .04, mat(tc, .5), 0)
        box(tx, -.075, 1.17, .4, .03, .13, mat('#ffc83a', .3, .5), .012); box(tx, -.093, 1.215, .28, .012, .035, '#3a3040', 0)     # Briefschlitz
        ball(tx + k * .4, -.12, 1.2, .045, mat('#ffcf4a', .3, .6), sub=3); cyl(tx + k * .4, -.09, 1.165, .02, .07, mat('#ffcf4a', .3, .6), rot=(90, 0, 0), seg=10)
        box(tx, .015, .3, .9, .02, 2.0, mat(tint(tc, 1.1), .6), 0)
        ball(tx + k * .4, .06, 1.2, .04, mat('#ffcf4a', .3, .6), sub=2)
    # Briefkasten, Hausnummer, Klingel
    if kasten:
        x = tx + k * 1.0; bc = mat('#e2453a' if tc not in ('#d9482f', '#c4503c') else '#3f7fd1', .45)
        box(x, -.09, 1.08, .4, .16, .42, bc, .035)
        prism([(-.23, 0), (.23, 0), (.2, .1), (-.2, .1)], .22, bc, (x, -.1, 1.49), bevel=.02)
        box(x, -.176, 1.43, .28, .012, .035, '#2a2338', 0); box(x, -.178, 1.17, .22, .012, .13, '#fff6e2', .004)
        text('Post', x, -.187, 1.235, .1, '#2a2f4a', extrude=.002)
        box(x, -.02, 1.78, .3, .05, .26, '#2f6fd6', .02); text(str(nr), x, -.052, 1.91, .2, '#ffffff', extrude=.004)
        box(tx + k * .77, -.02, 1.35, .08, .05, .14, '#fff6e2', .01); ball(tx + k * .77, -.05, 1.42, .022, '#e2453a', sub=2)
    laterne_wand(tx - k * .95, 1.95)
    if vordach:
        rm, wm = mat(vordach, .85, noise=.2, noise_scale=7), mat('#8a5a33', wood=True)
        prism([(-.86, 0), (.86, 0), (0, .42)], .7, mat('#fff4df', .8), (tx, -.36, 2.72))
        for s in (-1, 1):
            o = box(0, 0, 0, 1.08, .86, .07, rm, .02, seg=1); o.location = (tx + s * .47, -.4, 2.94); o.rotation_euler = (0, s * math.atan(.42 / .86), 0)
            tube([(tx + s * .74, -.03, 2.3), (tx + s * .74, -.62, 2.7)], .035, wm); box(tx + s * .74, -.36, 2.66, .08, .72, .07, wm, .01)
    return g.obs, tx - k * .5


def haus(w=6, d=6, fl=1, wall='#ffdf9e', roof=ROT, sh='#3f9f98', gable=True, tx=0, tc='#d9482f', cols=3, timber=False, tm=T1, seiten=(1, 1),
         flur=False, k=1, nr=1, laden=None, rh=None, chimney=True, sockel='#c98a5c', vordach=None, quader=False, kaesten=.7, tile=.3, gauben=0):
    """Wohnhaus, Vorderseite bei y=0 nach -y, Tiefe nach +y, x mittig. tx = Tuermitte. laden = (Schild, Holzfarbe, Markise). seiten = Fenster (links -x, rechts +x)."""
    wm = mat(wall, .9, noise=.06, noise_scale=1.8, bump=.04); tmm = mat(tm, .8, wood=True); ws = mat('#fff0d8', .8)
    h0, fh, j, cy = 3.0, 2.6, .14 if timber else 0, d / 2
    zt = h0 + fl * fh
    W, D = w + 2 * j, d + 2 * j
    if flur:
        a, b = tx - .52, tx + .52
        box(0, cy + .6, 0, w, d - 1.2, h0, wm, 0)
        box((a - w / 2) / 2, .6, 0, a + w / 2, 1.2, h0, wm, 0); box((b + w / 2) / 2, .6, 0, w / 2 - b, 1.2, h0, wm, 0)
        box(tx, .6, 2.36, 1.04, 1.2, h0 - 2.36, wm, 0); box(tx, .6, 0, 1.04, 1.2, .25, wm, 0)
        for x0, x1 in ((-w / 2 - .04, a), (b, w / 2 + .04)):
            box((x0 + x1) / 2, -.0, 0, x1 - x0, .12, .5, mat(sockel, .9, noise=.12, noise_scale=5), .03)
    else:
        box(0, cy, 0, w, d, h0, wm, 0)
        box(0, 0, 0, w + .08, .12, .5, mat(sockel, .9, noise=.12, noise_scale=5), .03)
    for s in (-1, 1):
        box(s * w / 2, cy, 0, .12, d + .08, .5, mat(sockel, .9, noise=.12, noise_scale=5), .03)
    box(0, d, 0, w + .08, .12, .5, mat(sockel, .9, noise=.12, noise_scale=5), .03)
    box(0, cy, h0, W, D, fl * fh, wm, 0)
    box(0, cy, h0 - .1, W + .12, D + .12, .15, tmm if timber else ws, .02)
    if quader:
        for xx, s in ((-w / 2, 1), (w / 2, -1)):
            for i in range(int((zt - .5) / .42)):
                a = .42 if i % 2 else .27
                box(xx + s * (a / 2 - .04), -.01, .52 + i * .42, a, .1, .385, ws, .025, seg=1); box(xx - s * .01, a / 2 - .04, .52 + i * .42, .1, .69 - a, .385, ws, .025, seg=1)
    # Obergeschoss vorn
    if fl:
        if timber:
            fassade(W, h0, fh, fl, cols, sh, tmm, y=-j, flow=kaesten)
        else:
            for f in range(fl):
                for i in range(cols):
                    c = random.random() < kaesten
                    a = -w / 2 + .25 + i * (w - .5) / cols
                    fensterreihe(a, a + (w - .5) / cols, -.03, h0 + f * fh + .82, sh, c, 1.32)
    # Seiten
    for s, an in zip((-1, 1), seiten):
        if not an:
            continue
        with At(s * w / 2, cy, 0, 90 * s):
            if an != 'laden':
                for i in range(2):
                    fensterreihe(-d / 2 + .2 + i * (d - .4) / 2, -d / 2 + .2 + (i + 1) * (d - .4) / 2, -.03, 1.12, sh, an == 2)
            if fl and timber:
                with At(0, -j, 0):
                    fassade(D, h0, fh, fl, 2, sh, tmm, flow=.5 if an == 2 else .2)
            else:
                for f in range(fl):
                    for i in range(2):
                        fensterreihe(-d / 2 + .2 + i * (d - .4) / 2, -d / 2 + .2 + (i + 1) * (d - .4) / 2, -.03, h0 + f * fh + .82, sh, an == 2, 1.32)
    # Dach
    if gable:
        rh = rh or W * .5
        prism([(-W / 2, 0), (W / 2, 0), (0, rh)], D, wm, (0, cy, zt))
        if timber:
            giebel(W, zt, rh, -j, tmm, wm)
        else:
            put(win_mesh(.72, .85, None, True), 0, -.03, zt + .5); blossoms(18, -.33, .33, -.4, -.14, zt + .42, zt + .56, GER[:2])
            box(0, -.01, zt - .06, W + .06, .1, .13, ws, .02)
        with At(0, cy, 0):
            dach(W, D, zt, rh, roof, tile=tile)
    else:
        rh = rh or D * .46
        with At(0, cy, 0, 90):
            prism([(-D / 2, 0), (D / 2, 0), (0, rh)], W, wm, (0, 0, zt)); dach(D, W, zt, rh, roof, tile=tile)
        box(0, -j - .36, zt - .24, W + .7, .08, .16, ws, .02)
        o = cyl(0, 0, 0, .08, W + .8, mat('#a8653f', .4, .3), rot=(0, 90, 0), seg=16); o.location = (0, -j - .44, zt - .2)
        for i in range(gauben):
            gx, gz, gy = (i - (gauben - 1) / 2) * w / gauben * .8, zt + .5, -j + .35
            box(gx, gy + .8, gz - .4, 1.2, 1.8, 1.45, wm, .02); put(win_mesh(.66, .82, None, True), gx, gy - .11, gz + .1); blossoms(16, gx - .3, gx + .3, gy - .48, gy - .24, gz, gz + .14, GER[:2])
            prism([(-.6, 0), (.6, 0), (0, .5)], 1.8, wm, (gx, gy + .8, gz + 1.05))
            with At(gx, gy + .8, 0):
                dach(1.2, 1.8, gz + 1.05, .5, roof, over=.16, tile=.24)
    if chimney:
        cx, cyy = w * .24, d * .62
        box(cx, cyy, zt + .3, .6, .6, rh * 1.0, mat('#b5563c', noise=.25, noise_scale=8), .02); box(cx, cyy, zt + rh + .3, .74, .74, .14, '#e8d5c0', .02)
        for s in (-1, 1):
            cyl(cx + s * .14, cyy, zt + rh + .44, .09, .22, '#c2562f', seg=14)
    # Erdgeschoss vorn
    if laden:
        name, lc, aw = laden
        s = 1 if tx < 0 else -1                                # Schaufenster auf der anderen Seite der Tuer
        a, b = (tx + .85, w / 2 - .4) if s > 0 else (-w / 2 + .4, tx - .85)
        lw, lx = b - a, (a + b) / 2
        schaufenster(lx, -.02, lw, 1.65, lc, .6)
        with At(lx, 0, 0):
            markise(lw + .35, .85, 2.82, -.04, aw, drop=.4)
        box(0, -.06, 2.78, w - .3, .1, .44, mat(lc, .6), .03); text(name, 0, -.125, 3.0, .32, mat('#fff3d2', emit=.15), extrude=.02)
        leaf = haustuer(tx, -s, tc, nr, None, wall, False)
    else:
        l0, r0 = (tx - .85, tx + 1.3) if k > 0 else (tx - 1.3, tx + .85)
        fensterreihe(-w / 2 + .25, l0, -.03, 1.12, sh); fensterreihe(r0, w / 2 - .25, -.03, 1.12, sh)
        if flur:
            leaf = haustuer(tx, k, tc, nr, vordach, wall)
        else:
            box(tx, -.03, .1, 1.3, .16, 2.4, '#fff4df', .03); box(tx, -.08, .2, 1.0, .12, 2.15, mat(tc, .5), .02)
            for zz, hh in ((.4, .7), (1.3, .85)):
                box(tx, -.15, zz, .7, .03, hh, mat(tint(tc, .84), .5), .02)
            ball(tx + .38, -.18, 1.2, .045, mat('#ffcf4a', .3, .6), sub=2); box(tx, -.3, 0, 1.3, .5, .2, mat('#cdb7a0', .9, noise=.12), .03)
            leaf = None
    return leaf


def hier(x, y, rot, name=None, **kw):
    with At(x, y, 0, rot) as g:
        r = haus(flur=bool(name), **kw)
    if name:
        TUEREN[name] = dict(obs=r[0], angel=g.m @ Vector((r[1], -.03, 0)), k=1 if r[1] < kw.get('tx', 0) else -1, grad=0)
    return g


def tuer_auf(name, grad):
    """Haustuer nach aussen oeffnen, 0 = zu, 90 = im rechten Winkel zur Wand."""
    T = TUEREN[name]
    q = Matrix.Translation(T['angel']) @ Matrix.Rotation(math.radians(-T['k'] * (grad - T['grad'])), 4, 'Z') @ Matrix.Translation(-T['angel'])
    for o in T['obs']:
        o.matrix_basis = q @ o.matrix_basis
    T['grad'] = grad


def klon(obs, x, y, z=0, rot=0, s=1):
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in obs:
        c = bpy.data.objects.new('k', o.data); c.matrix_basis = m @ o.matrix_basis; _mylink(c)


def zaun(x0, y0, x1, y1, h=.85, c='#fff4de', z=0.0):
    """Lattenzaun, beliebige Richtung."""
    L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); n = int(L / .19)
    t = (np.arange(n) + .5) / n
    tv = [(-.06, -.02, 0), (.06, -.02, 0), (.06, -.02, .9), (0, -.02, 1), (-.06, -.02, .9)]; tv += [(p[0], .02, p[2]) for p in tv]
    tf = [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, 5 + i, 5 + (i + 1) % 5, (i + 1) % 5) for i in range(5)]
    multi(tv, tf, rotz(np.full(n, a), 1, 1, h), np.stack([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, np.full(n, z + .06)], 1), pick([c], n, .03), vmat(.7, .04), False)
    m = mat(c, .7); w = math.degrees(a)
    for zz in (.22, .66):
        box((x0 + x1) / 2 + math.sin(a) * -.035, (y0 + y1) / 2 + math.cos(a) * .035, z + h * zz, L, .035, .08, m, .008, w)
    for q in (0, 1):
        x, y = x0 + (x1 - x0) * q, y0 + (y1 - y0) * q
        box(x, y, z, .12, .12, h + .16, m, .02, w); ball(x, y, z + h + .2, .075, m, sub=3)


def halme(P, h=.09, cols=('#6cbd38', '#97d64c', '#4fa233'), b=.016):
    """Grashalme auf Punkten P (N,3)."""
    n = len(P); q = h * rs.uniform(.6, 1.4, n)
    R = rotz(rs.uniform(0, 6.28, n)); R[:, :, 2] = np.stack([rs.uniform(-.4, .4, n), rs.uniform(-.4, .4, n), np.ones(n)], 1) * q[:, None]
    return multi([(-b, 0, 0), (b, 0, 0), (0, 0, 1)], [(0, 1, 2)], R, P, pick(cols, n, .08), vmat(.9, 0), False)


def streu(x0, y0, x1, y1, n):
    return np.stack([rs.uniform(x0, x1, n), rs.uniform(y0, y1, n), np.full(n, 0.0)], 1)


def topf(x, y, z=.12, s=1.0, cols=GER, pot='#d9703a'):
    cyl(x, y, z, .19 * s, .34 * s, pot, r2=.26 * s, bevel=.015, seg=24); cyl(x, y, z + .3 * s, .285 * s, .07 * s, pot, bevel=.015, seg=24)
    ball(x, y, z + .46 * s, .31 * s, mat('#4f9a3c', .9, noise=.3), lumpy=.1, sub=3, scale=(1, 1, .75))
    v = sphere_pts(150); v[:, 2] = np.abs(v[:, 2]) * 1.2 - .25; leaves(v * np.array([.31, .31, .235]) * s + (x, y, z + .46 * s), v, .1 * s, HGR)
    blossoms(46, x - .24 * s, x + .24 * s, y - .24 * s, y + .24 * s, z + .5 * s, z + .72 * s, cols, .05 * s)


def laterne(x, y, z=.12, h=3.6):
    c = mat('#26425a', .5)
    cyl(x, y, z, .15, .35, c, r2=.09, seg=20); cyl(x, y, z, .05, h, c, seg=16)
    for zz in (.35, 1.2, h - .5):
        cyl(x, y, z + zz, .078, .07, c, seg=16)
    tube([(x, y - .3, z + h - .35), (x, y + .3, z + h - .35)], .022, c)
    cyl(x, y, z + h, .13, .42, mat('#ffe9b0', .3, emit=.9), r2=.21, seg=6, smooth=False); cyl(x, y, z + h + .42, .28, .2, c, r2=.04, seg=6, smooth=False); ball(x, y, z + h + .66, .06, '#ffc02e', sub=2)


def weide(x, y, h=5.2, s=1.0, n=170):
    """Trauerweide: Stamm, Krone, haengende Zweige."""
    tm = mat('#8a6238', .9, noise=.35, noise_scale=5, bump=.5)
    cyl(x, y, -.2, .34 * s, h * .55, tm, r2=.2 * s, seg=18)
    for i in range(6):
        a = i * 1.05; tube([(x, y, h * .45), (x + math.cos(a) * .7 * s, y + math.sin(a) * .7 * s, h * .72), (x + math.cos(a) * 1.5 * s, y + math.sin(a) * 1.5 * s, h * .84)], .07 * s, tm)
    ball(x, y, h * .8, 1.75 * s, mat('#5f9f38', 1, noise=.3, noise_scale=3), scale=(1, 1, .62), lumpy=.2)
    P, N, T = [], [], []
    for i in range(n):
        a, r0, r1 = rs.uniform(0, 6.283), 1.6 * s * math.sqrt(rs.uniform(.15, 1)), 0
        r1 = r0 + rs.uniform(.5, .95) * s; top = h * .8 + 1.05 * s * math.sqrt(max(.02, 1 - (r0 / (1.8 * s)) ** 2)); bot = rs.uniform(.35, 1.9)
        m = int((top - bot) / .085); t = np.linspace(0, 1, m)
        r = r0 + (r1 - r0) * np.sqrt(t); z = top - (top - bot) * t ** 1.5
        d = np.array([math.cos(a), math.sin(a)])
        p = np.stack([x + d[0] * r, y + d[1] * r, z], 1); P.append(p + rs.normal(0, .035, p.shape))
        g = np.gradient(p, axis=0); T.append(g / np.linalg.norm(g, axis=1)[:, None]); N.append(np.tile([d[0], d[1], .3], (m, 1)))
    P, N, T = map(np.concatenate, (P, N, T)); k = len(P)
    N = N + rs.normal(0, .5, N.shape); T = T + rs.normal(0, .25, T.shape); T /= np.linalg.norm(T, axis=1)[:, None]
    B = np.cross(N, T); B /= np.linalg.norm(B, axis=1)[:, None]; N = np.cross(T, B); q = rs.uniform(.15, .24, (k, 1)) * s
    multi([(0, -.5, 0), (.17, 0, .05), (0, .6, 0), (-.17, 0, .05)], [(0, 1, 2, 3)], np.stack([B * q, T * q, N * q], 2), P, pick(['#8fc746', '#7ab83c', '#a6d458', '#68a636'], k, .1), vmat(.85, 0), False)


# ------------------------------------------------------------------ Boden: Wiese mit Teichmulde
def ab(x, y):
    """Abstand zum Teichufer in m (ungefaehr), innen negativ."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    r = ((np.abs(x) / 9) ** 3 + (np.abs(y - 44) / 8) ** 3) ** (1 / 3)
    return (r - 1) * 8 + .22 * np.sin(x * 1.3 + 1) * np.sin(y * .9) * (np.abs(x) > 3)


def bz(x, y):
    """Bodenhoehe am Teich."""
    d = ab(x, y); s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    return -.02 - .23 * s(1 - d) - .75 * s(-d / 2.6)


def boden(x0, x1, y0, y1, res, teich=False):
    nx, ny = max(1, round((x1 - x0) / res)), max(1, round((y1 - y0) / res))
    X, Y = np.meshgrid(np.linspace(x0, x1, nx + 1), np.linspace(y0, y1, ny + 1)); X, Y = X.ravel(), Y.ravel()
    Z = bz(X, Y) if teich else np.full(len(X), -.02)
    a = np.arange(ny)[:, None] * (nx + 1) + np.arange(nx)[None]; a = a.ravel()
    me = bpy.data.meshes.new('boden'); me.from_pydata(np.stack([X, Y, Z], 1).tolist(), [], np.stack([a, a + 1, a + nx + 2, a + nx + 1], 1).tolist())
    g = .5 + .5 * np.sin(X * .31 + 1.7 * np.sin(Y * .23)) * np.sin(Y * .27 + .6)
    C = lin(['#6fb740'])[0] * (1 - g)[:, None] + lin(['#86c94e'])[0] * g[:, None]
    if teich:
        d = ab(X, Y); sand = lin(['#e3c68e'])[0]; w = np.clip(1 - (d - .25) / .35, 0, 1)
        w = np.maximum(w, np.clip((3.6 - np.abs(X)) / .8, 0, 1) * np.clip((39 - Y) / 1, 0, 1) * (Y > 33))[:, None]; C = C * (1 - w) + sand * w
        t = np.clip(-d / 1.5, 0, 1)[:, None]; C = C * (1 - t) + lin(['#5a8a6a'])[0] * t
    col = np.ones((len(X), 4), np.float32); col[:, :3] = C
    q = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); q.data.foreach_set('color', col.ravel()); bl._smooth(me)
    return _mylink(bpy.data.objects.new('boden', me), vmat(.95, .1, 1.5))


TX, TY0, TY1 = 16, 33, 58
boden(-TX, TX, TY0, TY1, .2, True)
boden(-60, 60, -60, TY0, 1.5); boden(-60, -TX, TY0, TY1, 1.5); boden(TX, 60, TY0, TY1, 1.5); boden(-60, 60, TY1, 100, 1.5)
terrain(520, 520, mat('#7ac047', .95), z=-.35, res=2)
box(0, 44, -.35, 19.6, 17.8, .1, mat('#45bbe6', .2, emit=.14, noise=.12, noise_scale=.5, color2='#35a8da', bump=.04), 0)                   # Wasser

# ------------------------------------------------------------------ Fahrbahn, Gehwege, Platz
ASP = mat('#7a8199', .95, color2='#6c728b', noise=.1, noise_scale=1.4, bump=.12)
box(0, -1.5, -.1, 62, 5, .1, ASP, 0); box(0, 18.05, -.1, 5, 34.1, .1, ASP, 0); box(0, -9, -.1, 5, 10, .1, ASP, 0)
# ausgefranstes Ende: Schollen, die zum Wasser hin abkippen
V, FF = [], []
for i in range(61):
    x = -2.5 + i / 12; e = 35.45 + .05 * math.sin(i * .16 + 1) + .02 * math.sin(i * .41) - .16 * (abs(x) / 2.5) ** 6
    V += [(x, 35.09, 0), (x, e, -.2 * (e - 35.09) + .01), (x, e + .03, -.4)]
    if i:
        k = 3 * i; FF += [(k - 3, k, k + 1, k - 2), (k - 2, k + 1, k + 2, k - 1)]
me = bpy.data.meshes.new('kante'); me.from_pydata(V, [], [f[::-1] for f in FF]); me.materials.append(ASP); _mylink(bpy.data.objects.new('kante', me))
ws = mat('#f3f0e2', .9, noise=.13, noise_scale=12)
for y in np.arange(6.2, 34, 3.0):
    box(0, y, 0, .11, 1.4, .006, ws, 0)
for y in (-7.4, -10.4, -13.0):
    box(0, y, 0, .11, 1.4, .006, ws, 0)
for s in (-1, 1):
    for i in range(8):
        box(s * (4.4 + i * 3.2), -1.5, 0, 1.5, .11, .006, ws, 0)
for i in range(5):                                            # Zebrastreifen an der Ecke
    box(-2.0 + i * 1.0, 2.55, 0, .5, 1.9, .007, ws, 0)
box(1.25, -4.35, 0, 2.3, .28, .006, ws, 0)
PLC, KBC = ['#dcc3a0', '#d2b792', '#e6d0ae', '#d6bc9c'], ['#cfcbd0', '#c3c1c4', '#dad6d6']
Z, KY, KX = [], [], []
for s in (-1, 1):
    for y0, y1 in ((2.6, 34.4), (-14.0, -5.6)):
        n = round((y1 - y0) / .54); sy = (y1 - y0) / n
        Z += [(s * (2.66 + (i + .5) * .547), y0 + (j + .5) * sy, .53, sy - .017) for i in range(3) for j in range(n)]
    for y0 in (1.16, -5.6):
        Z += [(s * (2.66 + (i + .5) * .547), y0 + (j + .5) * .48, .53, .463) for i in range(51) for j in range(3)]
    KY += [(s * 2.58, 1.0 + (i + .5) * .94, .16, .92) for i in range(int(33.4 / .94))] + [(s * 2.58, -4 - (i + .5) * .94, .16, .92) for i in range(10)]
    KX += [(s * (2.66 + (i + .5) * .94), yy, .92, .16) for i in range(30) for yy in (1.08, -4.08)]
    for yy, h in ((18.0, 32.8), (-9.2, 9.6)):
        box(s * 3.5, yy, -.05, 1.6, h - .1, .13, '#9a8770', 0); box(s * 4.45, yy, -.05, .34, h, .16, mat('#cdb08a', .9, noise=.12, noise_scale=4), .01)
    for yy in (1.85, -4.85):
        box(s * 16.6, yy, -.05, 28, 1.4, .13, '#9a8770', 0)
    box(s * 17.6, 2.68, -.05, 26.4, .16, .16, mat('#cdb08a', .9, noise=.12, noise_scale=4), .01); box(s * 17.6, -5.68, -.05, 26.4, .16, .16, mat('#cdb08a', .9, noise=.12, noise_scale=4), .01)
slabs(Z, PLC, .16, .12); slabs(KY + KX, KBC, .22, .13)
G = [(s * 2.42, 1.2 + i * .3, .14, .28) for s in (-1, 1) for i in range(112)] + [(s * 2.42, -4.2 - i * .3, .14, .28) for s in (-1, 1) for i in range(32)]
G += [(s * (2.7 + i * .3), yy, .28, .14) for s in (-1, 1) for i in range(92) for yy in (.92, -3.92)]
slabs(G, ['#9a9db0', '#8f92a5', '#a5a8b8'], .1, .012)          # Rinne
Q = [(x, y, .74, .74) for x in np.arange(-14.6, 14.7, .76) for y in np.arange(-19.6, -13.9, .76)]
box(0, -17, -.1, 30, 6.2, .1, '#9a8770', 0); slabs(Q, ['#e0bf95', '#d6b288', '#e8cda6', '#d9b79a'], .12, .03)
S = streu(-2.35, -13.8, 2.35, 34.8, 1500); S[:, 2] = .001       # Splitt
multi([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0), (0, 0, .5)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], rotz(rs.uniform(0, 6, 1500), .028, .02, .008), S, pick(['#969cb2', '#666c84', '#a4aabf'], 1500), vmat(.9, 0), False)
for x, y, a, b in ((-1.2, 13.4, 1.3, 1.9), (1.1, 24.0, 1.5, 1.1), (1.2, 4.9, 1.0, .8), (-7, -2.6, 2.0, 1.0)):
    box(x, y, 0, a, b, .004, mat('#6a7088', .95, noise=.1, noise_scale=8), 0)
for x, y in ((-1.1, 7.6), (1.0, 19.0), (.9, -2.2), (-1.1, 29.5)):  # Kanaldeckel
    cyl(x, y, 0, .34, .008, '#4d5268'); cyl(x, y, 0, .28, .012, mat('#7a7f96', .6, .3))
    for i in range(5):
        box(x, y - .17 + i * .085, .01, .36, .03, .008, '#4d5268', 0)
L = np.concatenate([streu(-4.2, 3, -2.7, 33, 60), streu(2.7, 3, 4.2, 33, 60), streu(-2.4, 3, -2.0, 33, 50), streu(2.0, 3, 2.4, 33, 50)]); L[:120, 2] = .135; L[120:, 2] = .02
multi(LEAF_V, LEAF_F, rotz(rs.uniform(0, 6, 220), .09, .09, .3), L, pick(['#8ed04b', '#ffc24a', '#5fb53a', '#ff9a4a'], 220), vmat(.9, 0), False)

# ------------------------------------------------------------------ Haeuser
# Ecke rechts: Eckladen, Schaufenster zu beiden Strassen
hier(4.6, 5.35, -90, w=5.3, d=6.4, fl=1, wall='#fff0c4', roof=ROT, timber=True, sh='#3f9f98', tx=-1.75, tc='#2f7f78', laden=('SCHREIBWAREN', '#2f7f78', '#e8483c'), seiten=(0, 'laden'), cols=3, nr=2)
with At(4.6 + 3.2, 2.7, 0, 0):                                # Schaufenster zur Querstrasse
    schaufenster(0, -.02, 5.4, 1.65, '#2f7f78', .6)
    with At(0, 0, 0):
        markise(5.7, .85, 2.82, -.04, '#e8483c', drop=.4)
    box(0, -.06, 2.78, 6.1, .1, .44, mat('#2f7f78', .6), .03); text('PAPIER  STIFTE  POST', 0, -.125, 3.0, .32, mat('#fff3d2', emit=.15), extrude=.02)
# Ecke links: Haus T1
hier(-4.6, 5.5, 90, 'T1', w=5.6, d=6.4, fl=1, wall='#ffcf78', roof=BRN, sh='#3f7fd1', tx=-1.5, tc='#d9482f', nr=1, vordach='#cf5638', quader=True, seiten=(2, 1), gable=False, gauben=1)
hier(4.6, 11.1, -90, 'T2', w=5.4, d=6, fl=1, wall='#f7a990', roof=BLU, sh='#fff0d8', tx=1.1, tc='#2f7fb8', nr=4, vordach='#5d7396', gable=True, seiten=(1, 0))
hier(-4.6, 15.9, 90, 'T3', w=5.8, d=6, fl=2, wall='#a9dcc4', roof=ROT, sh='#c4503c', tx=.1, tc='#f0a52e', nr=3, vordach='#cf5638', gable=True, timber=True, seiten=(1, 0))
hier(4.6, 21.6, -90, 'T4', w=5.8, d=6, fl=1, wall='#ffe2ac', roof=ORA, timber=True, sh='#4f8f5a', tx=0, tc='#3f9f58', nr=6, vordach='#cf7038', gable=False)
hier(-4.6, 22.2, 90, 'T5', w=5.8, d=6, fl=1, wall='#ffc0c6', roof=BRN, sh='#fff0d8', tx=1.4, tc='#8a5fd0', nr=5, vordach='#a8553a', k=-1, gable=False, gauben=2, seiten=(0, 1))
hier(4.6, 28.2, -90, w=5.6, d=5.6, fl=0, wall='#a8d4ea', roof=ROT, sh='#fff0d8', tx=.9, tc='#d9482f', gable=True, rh=3.4)
hier(-4.6, 30.9, 90, w=5.0, d=5.4, fl=0, wall='#ffe08a', roof=ORA, sh='#3f9f98', tx=-.8, tc='#3f7fd1', gable=True, rh=3.2)
# zurueckgesetzte Haeuser in den Gaerten
hier(10.6, 16.3, -90, w=5.4, d=5, fl=1, wall='#e8b8d8', roof=BRN, sh='#fff0d8', tc='#3f9f98', chimney=False, seiten=(0, 0), tile=.36)
hier(-11.0, 10.6, 90, w=5.4, d=5, fl=1, wall='#fff0c4', roof=ROT, sh='#4f8f5a', tc='#d9482f', chimney=False, seiten=(0, 0), tile=.36)
# Querstrasse Nordseite und Suedseite
for x, r, a in ((15.8, 0, dict(w=6, fl=1, timber=True, tm=T2, wall='#f7c6a2', roof=ROT, sh='#3f7fd1', gable=False)), (23.0, 0, dict(w=6, fl=2, wall='#bfe0a0', roof=BRN, sh='#fff0d8', gable=True)),
                (-15.8, 0, dict(w=6, fl=2, timber=True, wall='#ffc9a8', roof=ORA, sh='#fff0d8', gable=True)), (-23.0, 0, dict(w=6, fl=1, wall='#bfe0d8', roof=ROT, sh='#c4503c', gable=False)),
                (15.6, 180, dict(w=6, fl=2, timber=True, wall='#ffdf9e', roof=BLU, sh='#3f9f98', gable=True)), (22.8, 180, dict(w=6, fl=1, wall='#f7b0a0', roof=ROT, sh='#fff0d8', gable=False)),
                (-15.6, 180, dict(w=6, fl=1, timber=True, wall='#bfe0d8', roof=ROT, sh='#fff0d8', gable=False)), (-22.8, 180, dict(w=6, fl=2, wall='#fff0c4', roof=ORA, sh='#4f8f5a', gable=True))):
    hier(x, 2.95 if not r else -5.95, r, d=5.6, tc=random.choice(['#d9482f', '#3f7fd1', '#3f9f98', '#f0a52e']), seiten=(1, 1), chimney=x % 2 > 1, tile=.36, **a)
hier(31.2, -1.5, -90, w=7, d=5.6, fl=1, timber=True, wall='#ffd0b0', roof=BRN, sh='#3f9f98', tc='#d9482f', gable=True, tile=.36); hier(-31.2, -1.5, 90, w=7, d=5.6, fl=1, wall='#ffe09a', roof=ROT, sh='#3f7fd1', tc='#3f9f98', gable=True, tile=.36)
# Suedteil der Strasse
hier(4.6, -8.6, -90, w=5.6, d=6.2, fl=1, wall='#c9e2b8', roof=ROT, timber=True, tm=T2, sh='#c4503c', tx=.9, tc='#d9482f', gable=False, seiten=(2, 1))
hier(-4.6, -8.6, 90, w=5.6, d=6.2, fl=1, wall='#ffc9a8', roof=ORA, sh='#3f9f98', tx=-1.7, tc='#8a4b2d', laden=('BÄCKEREI', '#a8472f', '#ffb03a'), gable=True, seiten=(1, 2), nr=8)
# Platz: Fronten nach +y, Gasse zum Turm bei x 0.4..4.8
for x, y, a in ((-11.6, -20.2, dict(w=6.2, fl=2, timber=True, wall='#bfe0d8', roof=ROT, sh='#c4503c', gable=True)), (-3.5, -20.2, dict(w=6.4, fl=1, wall='#fff0c4', roof=BRN, timber=True, sh='#3f7fd1', gable=False)),
                (8.2, -20.2, dict(w=6.4, fl=1, timber=True, tm=T2, wall='#f7bfa0', roof=ROT, sh='#fff0d8', gable=True)), (15.4, -20.2, dict(w=6.2, fl=1, wall='#ffe09a', roof=BLU, sh='#3f9f98', gable=False)),
                (-6.6, -29.4, dict(w=6.6, fl=2, wall='#ffd0b0', roof=ORA, sh='#3f9f98', gable=False)), (10.8, -29.4, dict(w=6.6, fl=2, wall='#c9e2b8', roof=BRN, sh='#fff0d8', gable=False)), (-15, -30, dict(w=6.6, fl=2, wall='#fff0c4', roof=ROT, sh='#c4503c', gable=True))):
    hier(x, y, 180, d=5.8, tc=random.choice(['#d9482f', '#3f7fd1', '#3f9f98', '#f0a52e']), seiten=(1, 1) if y > -25 else (0, 0), tile=.36 if y > -25 else .5, **a)
box(2.6, -27, -.1, 4.0, 14, .12, mat('#d9b98f', .95, noise=.12, noise_scale=3), 0); box(2.6, -38, -.1, 14, 12, .12, mat('#d9b98f', .95, noise=.12, noise_scale=3), 0)
TURM = turm(2.6, -39.5, 1, 180)

# ------------------------------------------------------------------ Gaerten
def garten(s, y0, y1, xf=8.0):
    """Vorgarten zwischen zwei Haeusern, s = Seite, Zaun am Gehweg mit Gartentor in der Mitte."""
    ym = (y0 + y1) / 2; x = s * 4.55
    for a, b in ((y0, ym - .55), (ym + .55, y1)):
        zaun(x, a, x, b)
        n = int((b - a) * 11); blumen(np.stack([s * rs.uniform(4.85, 5.35, n), rs.uniform(a + .1, b - .1, n), np.zeros(n)], 1), .5, ['#ff6f91', '#ffd23e', '#ffffff', '#b06fe0', '#ff8a3a'], .075)
    with At(x, ym, 0, 90):                                    # Tor
        zaun(-.45, 0, .45, 0, .8, '#3f9f98')
    slabs([(s * (5.0 + i * .62), ym, .54, .9) for i in range(int((xf - 4.6) / .62))], PLC, .1, .03)
    halme(np.concatenate([streu(*sorted((s * 4.65, s * (xf + .4)))[:1], y0, sorted((s * 4.65, s * (xf + .4)))[1], y1, int((y1 - y0) * (xf - 4.6) * 120))]), .1)


garten(-1, 8.5, 12.8, 10.4); garten(1, 14.1, 18.4, 10.0)
with At() as VB:
    baum(0, 0, 0, 4.6, .82, dens=62, leaf=.17)
with At() as VB2:
    baum(0, 0, 0, 5.4, 1.1, ['#74c247', '#5fb23c', '#8ccf4e', '#4c9c34'], dens=48, leaf=.2)
with At() as VL:                                              # Linde
    baum(0, 0, 0, 6.6, 1.55, ['#8ccf4e', '#74c247', '#a4dc5e', '#5fb23c'], dens=44, leaf=.19)
klon(VB.obs, -7.4, 11.9, rot=40); klon(VB.obs, 7.6, 15.2, rot=170, s=.95); klon(VB2.obs, -12.4, 16.2, rot=80); klon(VB2.obs, 12.6, 11, rot=10); klon(VB2.obs, 13, 22, rot=200); klon(VB2.obs, -12.8, 23, rot=300)
klon(VL.obs, -6.5, -16.6, rot=20); klon(VB.obs, 12.3, -15.6, rot=130); klon(VB2.obs, -13.5, -13.2, rot=130)
for x, y, r in ((12.1, 5.2, 0), (-12.1, 5.0, 90), (12.0, -8.4, 200), (-12.0, -8.6, 280), (19.4, 6.0, 30), (-19.4, 6.4, 100), (19.2, -9.6, 210), (-19.2, -9.2, 30), (27.6, 5.4, 10), (-27.6, 5.0, 250), (27.6, -8.4, 60), (-27.6, -8.8, 160)):
    klon(VB2.obs, x, y, rot=r, s=.9)
k = [(s * (12.0 + q), y) for s in (-1, 1) for q in (0, 7.3) for y in (3.0, -6.0)]
for x, y in k:                                                # Hecken in den Luecken der Querstrasse
    heckenblock(x - .65, x + .65, y - .25, y + .3, 1.15, 200, .12)
heckenblock(-5.3, -4.62, 25.5, 28.1, 1.1, 220, .11); heckenblock(4.62, 5.3, 24.8, 25.3, 1.1, 220, .11); heckenblock(4.62, 5.3, 31.3, 33.9, .9, 220, .11)
heckenblock(-5.2, -4.62, -13.6, -11.7, 1.1, 220, .11); heckenblock(4.62, 5.2, -13.6, -11.7, 1.1, 220, .11)
klon(VB.obs, -6.8, 26.8, rot=250, s=.9); klon(VB.obs, 7.4, 33.4, rot=100, s=.8)
for i in range(12):                                           # Rundbank um die Linde
    a = i * math.pi / 6; box(-6.5 + math.cos(a) * .95, -16.6 + math.sin(a) * .95, .4, .42, .48, .06, mat('#c98a4a', wood=True), .012, math.degrees(a)); cyl(-6.5 + math.cos(a) * .95, -16.6 + math.sin(a) * .95, 0, .035, .4, '#39415c', seg=8)

# ------------------------------------------------------------------ Strassenmoebel
for x, y in ((-2.85, 8.9), (2.85, 17.6), (-2.85, 26.6), (2.85, -6.6), (-13.5, 1.45), (13.5, -4.4)):
    laterne(x, y)
def pfahl(x, y, h, z=.12):
    cyl(x, y, z, .032, h, mat('#b9c0cf', .4, .4), seg=14); cyl(x, y, z, .06, .05, '#8a90a2', seg=14)
pfahl(2.85, 1.4, 2.75)                                        # Strassenschild an der Ecke
for r, t, zz in ((0, 'Lindenweg', 2.52), (-90, 'Teichgasse', 2.8), (180, 'Lindenweg', 2.52), (90, 'Teichgasse', 2.8)):
    with At(2.85, 1.4, 0, r):
        if r in (0, -90):
            box(.42, 0, zz - .13, .98, .035, .25, mat('#2f6fd6', .5), .015); 
        text(t, .42 if r in (0, -90) else -.42, -.022, zz, .185, '#ffffff', extrude=.003)
pfahl(3.35, 32.4, 1.75)                                       # Sackgasse, klein
box(3.35, 32.36, 1.5, .36, .03, .36, mat('#2f6fd6', .5), .02); box(3.35, 32.34, 1.54, .07, .015, .2, '#ffffff', 0); box(3.35, 32.335, 1.71, .22, .015, .075, '#e2453a', 0)
text('Sackgasse', 3.35, 32.345, 1.43, .075, '#2a2f4a', extrude=.002); box(3.35, 32.365, 1.385, .36, .02, .09, '#fff6e2', .005)
pfahl(-2.9, 31.4, 2.0)                                       # Warnschild: Enten
prism([(-.47, 0), (.47, 0), (0, .82)], .03, mat('#e2453a', .5), (-2.9, 31.36, 1.6), bevel=.01); prism([(-.33, 0), (.33, 0), (0, .575)], .012, mat('#ffffff', .6), (-2.9, 31.34, 1.68))
prism([(-.14, .1), (-.17, .19), (-.1, .16), (.02, .15), (.03, .22), (.07, .27), (.12, .26), (.18, .22), (.125, .205), (.125, .12), (.07, .06), (-.08, .06)], .008, '#2a2338', (-2.9, 31.332, 1.68))
with At(-3.0, 12.2, .12, 90):                                 # gelber Postkasten, zur Strasse
    box(0, 0, 0, .12, .12, .8, '#5a6078', .01); box(0, 0, .72, .54, .38, .7, mat('#ffcf1f', .45), .05); box(0, -.2, 1.2, .4, .03, .05, '#3a3f55', .01); text('POST', 0, -.2, 1.0, .16, '#2a2f4a')
with At(-4.28, 12.0, .12, 90):
    bike(-.9, .0, '#e2453a')
with At(4.2, 25.9, .12, 90):
    bike(0, 0, '#3f7fd1')
for x, y, c in ((-4.18, 20.0, '#3f7fd1'), (-4.18, 20.6, '#4f9a45'), (4.18, 13.3, '#4f9a45')):
    with At(x, y, .12, 90 if x < 0 else -90):
        tonne(0, 0, c)
hx, hy = 2.95, 12.4                                           # Hydrant
rd = mat('#e2453a', .4); cyl(hx, hy, .12, .13, .05, '#8f2a26'); cyl(hx, hy, .16, .095, .46, rd); cyl(hx, hy, .58, .12, .05, rd, bevel=.01); ball(hx, hy, .64, .1, rd, scale=(1, 1, .75), sub=3); cyl(hx, hy, .7, .03, .05, '#ffcf3f')
for s in (-1, 1):
    cyl(hx, hy + s * .11, .4, .05, .09, '#ffcf3f', rot=(90, 0, 0), seg=16)
for x, y, s, c in ((-4.3, 2.95, 1.1, GER[:2]), (4.32, 7.95, 1, GER[2:]), (4.3, 8.55, .8, ['#ffffff', '#ff6fa3']), (-4.32, 13.35, 1, ['#ffd23e', '#ffffff']), (-4.32, 18.5, .9, GER[:3]), (4.3, 18.95, 1, GER[1:3]), (4.3, 24.2, .85, GER[:1]), (-4.3, 24.75, 1, ['#b06fe0', '#ffffff']),
                   (-4.3, -11.0, 1, GER), (4.3, -6.1, 1, GER[:2]), (-2.4, -14.5, 1.3, GER), (2.4, -14.5, 1.3, GER[1:]), (11.1, 2.3, 1, GER), (-11.1, 2.35, 1, GER[1:])):
    topf(x, y, .12 if y > -14 else .03, s, c)
with At(8.6, -14.9, .03, 0):
    bench(0, 0, 180)
# Aufsteller vor dem Eckladen
with At(4.05, 5.9, .12):
    for r in (0, 180):
        with At(0, 0, 0, r):
            with At() as g:
                box(0, 0, 0, .52, .03, .86, mat('#a8683a', wood=True), .01); box(0, -.02, .1, .43, .02, .68, mat('#2f3a4a', .9), 0)
                text('HEFTE', 0, -.034, .62, .13, '#fff2dc', extrude=.002); text('KLEBER', 0, -.034, .45, .1, '#ffd23e', extrude=.002); text('JA!', 0, -.034, .24, .19, '#ff8fb0', extrude=.002)
            for o in g.obs:
                o.matrix_basis = Matrix.Translation((0, -.17, 0)) @ Matrix.Rotation(math.radians(-10), 4, 'X') @ o.matrix_basis

# ------------------------------------------------------------------ Teich
n = 26000; P = np.stack([rs.uniform(-TX, TX, n), rs.uniform(33, TY1, n), np.zeros(n)], 1); d = ab(P[:, 0], P[:, 1]); g = (d > .45) & ~((np.abs(P[:, 0]) < 4.3) & (P[:, 1] < 37)); P = P[g]; P[:, 2] = bz(P[:, 0], P[:, 1]) - .01
halme(P, .13, b=.02)


def am_ufer(n, d0, d1, x0=-13, x1=13, y0=33.5, y1=55, mitte=3.3):
    """Punkte im Uferstreifen, Strassenmitte bleibt frei."""
    X = np.stack([rs.uniform(x0, x1, n * 40), rs.uniform(y0, y1, n * 40)], 1); q = ab(X[:, 0], X[:, 1]); X = X[(q > d0) & (q < d1) & ~((np.abs(X[:, 0]) < mitte) & (X[:, 1] < 40)) & ~((np.abs(X[:, 0] + 5.9) < .8) & (X[:, 1] < 39))][:n]
    return np.concatenate([X, bz(X[:, 0], X[:, 1])[:, None]], 1)


blumen(am_ufer(260, .7, 2.6, y1=39), .36, ['#ffffff', '#ffd23e', '#ff7fab', '#b98cf0'], .07); blumen(am_ufer(120, .7, 2.2, y0=46), .4, ['#ffffff', '#ffd23e', '#ff7fab'], .09)
o = ball(0, 0, 0, 1, '#ffffff', lumpy=.25, sub=2); sv, sf = [tuple(v.co) for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o)
P = am_ufer(150, -.35, .3); q = rs.uniform(.1, .28, len(P)); R = rotz(rs.uniform(0, 6, len(P)), q * 1.3, q, q * .75); P[:, 2] = np.maximum(P[:, 2], -.3) + .02
multi(sv, sf, R, P, pick(['#c9c4cc', '#b3aeba', '#ddd2c4', '#a89fae'], len(P)), vmat(.9, .1, 4))


def schilf(x, y, r, n, h=1.6):
    a, q = rs.uniform(0, 6.283, n), r * np.sqrt(rs.uniform(0, 1, n)); P = np.stack([x + np.cos(a) * q, y + np.sin(a) * q * .7, np.full(n, -.5)], 1); hh = h * rs.uniform(.65, 1.15, n) + .3
    R = rotz(rs.uniform(-.8, .8, n), 1, 1, 1); le = rs.normal(0, .16, (n, 2)); R[:, :, 2] = np.stack([le[:, 0] * hh, le[:, 1] * hh, hh], 1)
    multi([(-.022, 0, 0), (.022, 0, 0), (.026, .02, .5), (-.018, .02, .5), (.1, .06, 1)], [(0, 1, 2, 3), (3, 2, 4)], R, P, pick(['#7fae3a', '#98c045', '#6b9f3a', '#b5c24e'], n), vmat(.9, 0), False)
    m = max(2, n // 11); K = R[:m].copy(); K[:, :, 2] *= .95
    multi([(-.01, 0, 0), (.01, 0, 0), (.01, 0, 1), (-.01, 0, 1), (0, -.01, 0), (0, .01, 0), (0, .01, 1), (0, -.01, 1)], [(0, 1, 2, 3), (4, 5, 6, 7)], K, P[:m], pick(['#8f9a40'], m), vmat(.9, 0), False)
    c = [(math.cos(i * .785) * .045, math.sin(i * .785) * .045, z) for z in (-.15, .15) for i in range(8)]
    multi(c, [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)] + [tuple(range(8, 16)), tuple(range(7, -1, -1))], np.tile(np.eye(3), (m, 1, 1)), P[:m] + K[:, :, 2], pick(['#8a4f2c', '#7a4526'], m), vmat(.9, 0))


for x, y, r, n, h in ((-4.2, 36.5, .55, 46, 1.35), (4.4, 36.7, .7, 60, 1.45), (7.4, 38.0, .9, 80, 1.7), (-8.0, 38.6, 1.0, 90, 1.8), (-8.9, 42, .9, 70, 1.8), (8.8, 43, 1.0, 80, 1.9), (-7.4, 49.6, 1.2, 90, 1.9), (2.5, 51.6, 1.4, 90, 1.7), (7.2, 50, 1.1, 80, 1.9), (-2.6, 51.7, 1.0, 70, 1.8)):
    schilf(x, y, r, n, h)
# Seerosen
ns = 74; X = []
while len(X) < ns:
    cx, cy, r = [(4.6, 39.4, 1.7), (-3.1, 39.8, 1.3), (6.2, 44.5, 1.6), (-6.6, 46.5, 1.6), (.8, 48.6, 2.0)][len(X) % 5]; a, q = rs.uniform(0, 6.283), r * math.sqrt(rs.uniform(0, 1)); x, y = cx + math.cos(a) * q, cy + math.sin(a) * q; r = rs.uniform(.15, .3)
    if ab(x, y) < -.6 and all(math.hypot(x - a_[0], y - a_[1]) > r + a_[2] for a_ in X):
        X.append((x, y, r))
    elif rs.rand() < .01:
        ns -= 1
X = np.array(X); n = len(X); pad = [(0, 0, .02)] + [(math.cos(.25 + i / 15 * 5.8), math.sin(.25 + i / 15 * 5.8), .03) for i in range(16)]
multi(pad, [(0, i, i + 1) for i in range(1, 16)], rotz(rs.uniform(0, 6, n), X[:, 2], X[:, 2], 1), np.stack([X[:, 0], X[:, 1], np.full(n, -.245)], 1), pick(['#5fae4a', '#4f9f45', '#78c052'], n), vmat(.6, .1, 5), False)
bl_ = X[::3]; m = len(bl_); V, FF = [], []
for ring, (cnt, el, l) in enumerate(((8, .35, 1.0), (6, .95, .8))):
    for i in range(cnt):
        t = i / cnt * 6.283 + ring * .4; e = np.array([math.cos(t) * math.cos(el), math.sin(t) * math.cos(el), math.sin(el)]); s_ = np.array([-math.sin(t), math.cos(t), 0]); k0 = len(V)
        V += [tuple(e * 0), tuple(e * l * .5 + s_ * .22), tuple(e * l), tuple(e * l * .5 - s_ * .22)]; FF.append((k0, k0 + 1, k0 + 2, k0 + 3))
multi(V, FF, rotz(rs.uniform(0, 6, m), .16, .16, .16), np.stack([bl_[:, 0], bl_[:, 1], np.full(m, -.2)], 1), pick(['#ff9fc4', '#ffffff', '#ffc4dc'], m), vmat(.8, 0), False)
for x, y, r in bl_:
    ball(x, y, -.15, .04, '#ffd23e', sub=2)
# Steg
pw = [mat(c, .7, wood=True) for c in ('#d29a62', '#c08855', '#dcaa72')]
for i in range(15):
    box(-5.9 + rs.uniform(-.02, .02), 35.5 + i * .215, .05, 1.1, .2, .06, pw[i % 3], .012, rs.uniform(-.6, .6))
for s in (-1, 1):
    box(-5.9 + s * .42, 37.0, -.06, .1, 3.1, .11, mat('#8a5533', wood=True), .01)
    for y in (36.9, 38.45):
        cyl(-5.9 + s * .56, y, -1, .07, 1.5, mat('#9a6038', wood=True), seg=16, bevel=.01)
# Entenhaus auf Pfaehlen
with At(-4.2, 43.5, 0, 12):
    w1, w2 = mat('#ffd98f', .8, wood=True), mat('#8a5533', wood=True)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(sx * .62, sy * .5, -1.1, .055, 1.15, w2, seg=12)
    box(0, 0, 0, 1.6, 1.3, .07, w2, .02)
    box(0, .1, .07, 1.0, .8, .62, w1, .02); prism([(-.5, 0), (.5, 0), (0, .42)], .8, w1, (0, .1, .69))
    for s in (-1, 1):
        o = box(0, 0, 0, .78, 1.02, .05, mat('#d9482f', .8, noise=.15), .015); o.location = (s * .31, .1, .92); o.rotation_euler = (0, s * math.atan(.84), 0)
    prism([(-.19, 0), (.19, 0), (.19, .24), (.13, .36), (0, .41), (-.13, .36), (-.19, .24)], .03, '#4a2f2a', (0, -.31, .09)); box(.34, -.305, .3, .2, .03, .2, '#ffffff', .01); box(.34, -.325, .33, .14, .02, .14, '#6fb3d9', 0)
    text('ENTE', 0, -.315, .63, .13, '#d9482f', extrude=.006)
    o = box(0, -.95, 0, .34, .8, .035, pw[0], .008); o.rotation_euler = (math.radians(24), 0, 0); o.location.z = -.11
    box(0, -.2, 1.1, .02, .02, .3, '#39415c', 0); prism([(0, 0), (.26, .07), (0, .15)], .012, '#ffd23e', (0, -.2, 1.24))
bench(5.6, 34.7, 180); box(6.75, 34.75, -.02, .42, .42, .6, mat('#3f9f98', .6), .04); box(6.75, 34.75, .57, .48, .48, .06, '#ffcf3f', .02)
weide(-11.4, 40.2, 5.6, 1.15); weide(11.6, 46.5, 5.8, 1.2)
for x, y, r, s in ((-13.5, 34.5, 20, 1), (12.4, 36.2, 200, 1), (-10.6, 53.4, 90, 1.1), (-4.5, 56.2, 0, 1.0), (3.4, 56.8, 140, 1.15), (10, 55, 250, 1.05)):
    klon(VB2.obs, x, y, rot=r, s=s)
for x, y, r in ((-3.4, 34.9, .34), (3.6, 34.9, .3), (4.1, 33.2, .3)):
    bush(x, y, r, '#5aa83c', 4); blossoms(20, x - r, x + r, y - r * .8, y + r * .4, r * .7, r * 1.3, ['#ff7fab', '#ffffff'], .04)

# ------------------------------------------------------------------ Ferne
wald = [proto(lambda c=c: (ball(0, 0, 2.6, 2.1, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), ball(1.0, .3, 1.7, 1.5, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), cyl(0, 0, -1, .35, 2.5, '#7a4f2e', seg=12))) for c in ('#5aa444', '#4a9340', '#6fb54c')]
for i in range(170):
    a = rs.uniform(0, 6.283); q = rs.uniform(0, 1); x, y = math.cos(a) * (40 + 24 * q), 10 + math.sin(a) * (56 + 24 * q)
    if abs(x) < 14 and y < -20:
        continue
    put(wald[i % 3], x, y, 0, rs.uniform(0, 360), rs.uniform(.9, 1.6))
for x in range(-30, 31, 5):
    put(wald[x % 3], x + rs.uniform(-1, 1), 63 + rs.uniform(-2, 2), 0, rs.uniform(0, 360), rs.uniform(1.0, 1.5))
for x, y in ((-17, 13), (18, 14), (-18, 21), (19, 23), (-17, 29), (15, 30), (-22, 12), (23, 13), (-14, 27), (16, 36), (-18, 37), (-20, 45), (20, 44), (-20, -14), (21, -15), (-20, -24), (20, -24), (-9, -36), (13, -37), (-16, -38), (20, -36)):
    put(wald[abs(int(x)) % 3], x, y, 0, rs.uniform(0, 360), rs.uniform(1.0, 1.4))


def huegel(x, y, r, h, c):
    ball(x, y, -h * .15, 1, mat(c, 1, noise=.16, noise_scale=1.1), scale=(r, r * .8, h), sub=5, lumpy=.12)


for a, dist, r, h, c in ((80, 135, 48, 24, '#7cb85a'), (112, 140, 45, 30, '#6fae5c'), (52, 145, 50, 28, '#86bf5a'), (140, 130, 45, 24, '#7cb85a'), (20, 130, 45, 24, '#7cb85a'), (180, 125, 45, 20, '#86bf5a'),
                         (-10, 125, 42, 20, '#86bf5a'), (215, 130, 42, 17, '#7cb85a'), (245, 140, 46, 17, '#6fae5c'), (275, 140, 44, 13, '#86bf5a'), (305, 138, 48, 19, '#6fae5c'), (335, 128, 42, 18, '#7cb85a')):
    a = math.radians(a); huegel(math.cos(a) * dist, math.sin(a) * dist + 10, r, h, c)
for a in range(0, 360, 24):
    q = math.radians(a + rs.uniform(-8, 8)); huegel(math.cos(q) * 215, math.sin(q) * 215, 55, rs.uniform(30, 48), ['#8db9b8', '#83aebb', '#9bc4b6'][a // 24 % 3])
for x, y, z, s in ((-38, 120, 40, 5), (18, 135, 52, 5.5), (62, 110, 40, 4.5), (-80, 90, 45, 5), (-34, -120, 38, 5), (34, -130, 44, 5.5), (70, -90, 40, 5), (-75, -80, 42, 4.5), (110, 32, 42, 5), (100, -35, 36, 4), (105, 65, 40, 4), (-110, 0, 40, 5), (-105, 40, 34, 4)):
    for i in range(8):
        t = (i - 3.5) / 3.5; o = ball(x + t * 2 * s * abs(y) / math.hypot(x, y), y - t * 2 * s * x * (1 if y > 0 else -1) / math.hypot(x, y), z + (1 - t * t) * .6 * s, (.45 + .5 * (1 - t * t)) * s * random.uniform(.85, 1.1), mat('#ffffff', 1, emit=.7), lumpy=.06)
        o.visible_shadow = o.visible_diffuse = False
for g in (VB, VB2, VL):
    for o in g.obs:
        bpy.data.objects.remove(o)

# ------------------------------------------------------------------ Licht
light_day(sun=(41, 0, 30), power=3.3, sky='#4fb0f2', sky2='#cfeeff', ambient=.75, warm='#ffe9c4', soft=1.5)


def fuell(p, rot, c='#ffe6c8'):
    """Fuelllicht ohne Schatten."""
    l = bpy.data.lights.new('fuell', 'SUN'); l.use_shadow = False; l.energy, l.color = p, rgb(c)[:3]
    o = bpy.data.objects.new('fuell', l); o.visible_glossy = False; o.rotation_euler = [math.radians(v) for v in rot]; bpy.context.scene.collection.objects.link(o)
    return o


F1 = fuell(1.1, (62, 0, 200)); F2 = fuell(.7, (62, 0, -60))
if os.environ.get('STATISTIK'):
    from collections import Counter
    c = Counter(); k = Counter()
    for o in bpy.data.objects:
        if o.type == 'MESH':
            c[o.name.split('.')[0]] += sum(len(p.vertices) - 2 for p in o.data.polygons); k[o.data.name] += 1
    print(c.most_common(14)); print(sorted(((sum(len(p.vertices) - 2 for p in bpy.data.meshes[n].polygons), z, n) for n, z in k.items()), reverse=True)[:14]); os._exit(0)
print('Dreiecke ca.', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH') // 1000, 'k, Objekte', len(bpy.data.objects), flush=True)

camera((1.5, -7.6, 2.5), (-.1, 20, 1.55), 30)
render('e3c_strasse', 'a', {'ecke': (3.4, 1.8, .12), 'eckelinks': (-3.4, 1.8, .12), 'auto': (1.1, .6, 0), 'mitte': (0, 6, 0), 'teich': (0, 40, -.25), 'ufer': (0, 35.6, -.1), 'steg': (-5.9, 38.0, .11), 'bank': (5.6, 34.7, 0),
                            'tuer1': (-3.6, 4, .12), 'tuer2': (3.6, 10, .12), 'tuer3': (-3.6, 16, .12), 'platz': (0, -16.5, .03)}, exposure=-.1)
