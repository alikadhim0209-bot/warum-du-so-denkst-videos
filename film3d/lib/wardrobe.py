"""Believable garments for human.Human characters.

Pipeline per garment (see make_garment):
  1. shell : body rest mesh inflated by an ease map -> voxel remesh (even quads) -> smoothed -> cut along scalar fields
             (neckline, hem, cuffs, front opening, side/shoulder/armhole seams) = a sewn garment made of pattern pieces
  2. uv    : every pattern piece unwrapped flat, metric scale (1 UV unit = 1 m), grain along +V -> weave/knit/denim run correctly
  3. sim   : bpy cloth, rig animated from the A-pose into the final pose, collision with the body, settle
  4. bake  : simulated points -> pushed out of the layer below -> inverse skinning to the rest pose, so that the Armature modifier
             reproduces the simulated shape exactly in the final pose and follows small animation (idle, breathing)
  5. finish: attributes hem_d / seam_d / stitch coordinate for shader stitching, subsurf, solidify with doubled hems
No side effects on import; simulation results are cached as .npz in realtest/cache (delete the folder to re-simulate)."""
import math, os, hashlib, json
import numpy as np, bpy, bmesh
from mathutils import Matrix, Vector
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cache')

# ================================================================= numpy / mesh helpers
def _co(me): a = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', a); return a.reshape(-1, 3).astype('f8')
def _set(me, co): me.vertices.foreach_set('co', np.asarray(co, 'f4').ravel()); me.update()
def _no(me): a = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('normal', a); return a.reshape(-1, 3).astype('f8')
def _edges(me): a = np.empty(len(me.edges)*2, 'i4'); me.edges.foreach_get('vertices', a); return a.reshape(-1, 2)
def _ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def laplace(co, E, it=1, f=.5, w=None, pin=None):
    n = len(co); deg = np.bincount(E.ravel(), minlength=n)[:, None].clip(1); co = co.copy()
    for _ in range(it):
        s = np.zeros_like(co); np.add.at(s, E[:, 0], co[E[:, 1]]); np.add.at(s, E[:, 1], co[E[:, 0]])
        d = s/deg-co
        if w is not None: d = d*w[:, None]
        if pin is not None: d[pin] = 0
        co += f*d
    return co
def smooth_open(co, me, it=1, f=.5):
    """laplacian smoothing that does not shrink open borders (border points only slide along the border)"""
    E = _edges(me); cnt = np.zeros(len(E), int); le = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('edge_index', le); np.add.at(cnt, le, 1); be = cnt == 1; bv = np.zeros(len(co), bool); bv[E[be].ravel()] = True; Ei = E[~be]
    A = np.concatenate([Ei, Ei[:, ::-1]]); A = A[~bv[A[:, 0]]]; A = np.concatenate([A, E[be], E[be][:, ::-1]]); deg = np.bincount(A[:, 0], minlength=len(co))[:, None].clip(1); co = co.copy()
    for k in range(it*2):                                                            # Taubin lambda/mu: no volume loss
        s = np.zeros_like(co); np.add.at(s, A[:, 0], co[A[:, 1]]); co += (f if k % 2 == 0 else -f*.96)*(s/deg-co)
    return co
def _obj(name, me, col): ob = bpy.data.objects.new(name, me); col.objects.link(ob); return ob
def _attr(me, name, v):
    a = me.attributes.get(name) or me.attributes.new(name, 'FLOAT', 'POINT'); a.data.foreach_set('value', np.asarray(v, 'f4'))
def _get(me, name): a = np.empty(len(me.vertices), 'f4'); me.attributes[name].data.foreach_get('value', a); return a.astype('f8')
def _kd(P):
    k = KDTree(len(P)); [k.insert(p, i) for i, p in enumerate(P)]; k.balance(); return k

# ================================================================= body information in the rest pose
class Body:
    """Rest-pose geometry of a Human plus bone groups as numpy arrays."""
    def __init__(self, h):
        self.h = h; n = 13380; self.co = h.bl(h.V0)[:n]; me = h.body.data; self.faces = [tuple(p.vertices) for p in me.polygons]
        self.W = np.asarray(h.W[:n]); self.ix = {b: i for i, b in enumerate(h.bones)}; B = h.rig.data.bones
        self.J = {b: np.array(B[b].head_local) for b in h.bones}; self.T = {b: np.array(B[b].tail_local) for b in h.bones}
        self.E = np.array([[f[i], f[(i+1) % len(f)]] for f in self.faces for i in range(len(f))]); self.E = np.unique(np.sort(self.E, 1), axis=0)
        self.kd = _kd(self.co)
        g = lambda *k: sum(self.W[:, i] for b, i in self.ix.items() if b.startswith(k))
        self.arm = {S: sum(self.W[:, self.ix[b+S]] for b in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist')) for S in ('.L', '.R')}
        self.leg = g('upperleg', 'lowerleg', 'foot', 'toe'); self.hand = g('finger', 'metacarpal'); self.foot = g('foot', 'toe')
        self.headw = self.W[:, [i for b, i in self.ix.items() if b.startswith(('head', 'jaw', 'neck03', 'special', 'temporalis', 'oris', 'oculi', 'levator', 'risorius', 'orbicularis', 'tongue', 'eye'))]].sum(1)
    def weights_at(self, P, k=6):
        W = np.zeros((len(P), self.W.shape[1]))
        for i, p in enumerate(P):
            r = self.kd.find_n(p, k); w = np.array([1/(d*d+1e-5) for _, _, d in r]); W[i] = (self.W[[j for _, j, _ in r]]*(w/w.sum())[:, None]).sum(0)
        return W

def smooth_body(B, it=10):
    """body without nipples / navel / muscle creases: what cloth spans over"""
    w = np.clip(1-B.hand-B.foot, 0, 1); return laplace(B.co, B.E, it, .5, w)
def _normals(co, faces):
    f = np.array(faces); n = np.cross(co[f[:, 2]]-co[f[:, 0]], co[f[:, 3]]-co[f[:, 1]]); N = np.zeros_like(co)
    for k in range(4): np.add.at(N, f[:, k], n)
    return N/np.linalg.norm(N, axis=1, keepdims=True).clip(1e-9)

# ================================================================= shell building
def isocut(bm, f, tol=.22):
    """Cut a bmesh exactly along f==0 (f: dict-like per vertex layer 'f'). Vertices near the line are snapped onto it."""
    lay = f; sgn = lambda v: v[lay]
    for v in bm.verts:                                   # snap
        best = None
        for e in v.link_edges:
            o = e.other_vert(v); a, b = v[lay], o[lay]
            if a*b < 0:
                t = a/(a-b)
                if t < tol and (best is None or t < best[0]): best = (t, o.co.copy())
        if best: v.co = v.co.lerp(best[1], best[0]); v[lay] = 0.
    for e in list(bm.edges):
        a, b = e.verts; fa, fb = a[lay], b[lay]
        if fa*fb < 0:
            ne, nv = bmesh.utils.edge_split(e, a, fa/(fa-fb)); nv[lay] = 0.
    for fc in list(bm.faces):
        z = [l for l in fc.loops if l.vert[lay] == 0.]
        if len(z) >= 2 and len(fc.verts) > 3:
            pos = any(v[lay] > 0 for v in fc.verts); neg = any(v[lay] < 0 for v in fc.verts)
            if pos and neg:
                try: bmesh.utils.face_split(fc, z[0].vert, z[-1].vert if z[-1].vert not in [z[0].link_loop_next.vert, z[0].link_loop_prev.vert] else z[1].vert)
                except ValueError: pass

class Shell:
    """bmesh wrapper: cut(field) and drop(field) work on numpy scalar functions of the vertex positions."""
    def __init__(self, bm): self.bm = bm; self.lay = bm.verts.layers.float.new('f')
    def P(self): self.bm.verts.ensure_lookup_table(); self.bm.verts.index_update(); return np.array([v.co for v in self.bm.verts])
    def cut(self, fn, where=None):
        P = self.P(); f = fn(P); f = np.where(np.abs(f) < 1e-7, 1e-7, f)
        if where is not None: m = where(P); f = np.where(m, f, 1.)     # outside: constant sign, no crossing
        if where is not None:
            # avoid artificial crossings at the border of the mask
            for e in self.bm.edges:
                a, b = e.verts[0].index, e.verts[1].index
                if m[a] != m[b]: f[a if not m[a] else b] = abs(f[a if not m[a] else b])*np.sign(f[b if not m[a] else a])
        for v, x in zip(self.bm.verts, f): v[self.lay] = float(x)
        isocut(self.bm, self.lay)
    def drop(self, fn):
        """delete faces whose centre has fn < 0"""
        fs = list(self.bm.faces); c = np.array([f.calc_center_median() for f in fs]); m = fn(c) < 0
        bmesh.ops.delete(self.bm, geom=[f for f, k in zip(fs, m) if k], context='FACES')
        bmesh.ops.delete(self.bm, geom=[v for v in self.bm.verts if not v.link_faces], context='VERTS')
    def largest(self, n=1):
        seen = set(); comps = []; self.bm.faces.index_update()
        for f in self.bm.faces:
            if f.index in seen: continue
            st = [f]; seen.add(f.index); c = []
            while st:
                q = st.pop(); c.append(q)
                for e in q.edges:
                    for g in e.link_faces:
                        if g.index not in seen: seen.add(g.index); st.append(g)
            comps.append(c)
        comps.sort(key=len, reverse=True); kill = [f for c in comps[n:] for f in c]
        if kill: bmesh.ops.delete(self.bm, geom=kill, context='FACES'); bmesh.ops.delete(self.bm, geom=[v for v in self.bm.verts if not v.link_faces], context='VERTS')

def voxel_shell(B, ease, voxel, zmin=None, skirt=None, keep_legs=True, neck_top=None, smooth=8):
    """ease: per body vertex offset (m). skirt=(z_top, z_hem, flare, extra) replaces the legs by a closed cone. Returns Shell."""
    co = smooth_body(B); N = _normals(co, B.faces); co = co+N*ease[:, None]
    me = bpy.data.meshes.new('tmp'); vis = np.ones(len(co), bool)
    if skirt: vis &= ~((co[:, 2] < skirt[0]-.02) & (B.arm['.L']+B.arm['.R']+B.hand < .5))
    fs = [f for f in B.faces if all(vis[i] for i in f)]; me.from_pydata(co.tolist(), [], fs); bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    if skirt:
        zt, zh, flare, extra = skirt; m = (np.abs(co[:, 2]-zt) < .05) & (B.arm['.L']+B.arm['.R']+B.hand < .5); 
        band = (co[:, 2] > zt-.14) & (co[:, 2] < zt+.03) & (B.arm['.L']+B.arm['.R']+B.hand < .5); q = co[band][:, :2]; c = np.array([0., (q[:, 1].min()+q[:, 1].max())/2]); q = q-c
        th = np.linspace(0, 2*np.pi, 96, endpoint=False); d = np.stack([np.sin(th), -np.cos(th)], 1)
        sup = (q @ d.T).max(0)                                                       # support function = convex outline of the hips
        # outline point from support function (Minkowski), slightly rounded
        ds = (np.roll(sup, -1)-np.roll(sup, 1))/(2*(th[1]-th[0])); tdir = np.stack([np.cos(th), np.sin(th)], 1); out = d*sup[:, None]+tdir*ds[:, None]
        rings = []; zs = np.linspace(zt+.035, zh-.03, 14)
        for i, z in enumerate(zs):
            t = (zs[0]-z)/(zs[0]-zs[-1]); k = -.012+(extra+.012)*_ss(0, .25, t); r = out+d*(k+flare*t)
            rings.append([bm.verts.new((c[0]+a, c[1]+b, z)) for a, b in r])
        for a, b in zip(rings, rings[1:]):
            for i in range(96): j = (i+1) % 96; bm.faces.new((a[i], b[i], b[j], a[j]))
        bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    ob = _obj('tmp', me, bpy.context.scene.collection); m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = 0
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me2 = bpy.data.meshes.new_from_object(ev)
    c2 = laplace(_co(me2), _edges(me2), smooth, .5); _set(me2, c2); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    bm = bmesh.new(); bm.from_mesh(me2); bpy.data.meshes.remove(me2); return Shell(bm)

# ================================================================= pattern pieces, seams, UVs
def finish_shell(sh, name, col, panel_fn, seam_extra=None, sleeves=(), rib_skip=None):
    """bmesh -> object with panel ids, seams, metric UVs, attributes hem_d, seam_d, stitch_s."""
    bm = sh.bm; bm.normal_update()
    bmesh.ops.dissolve_degenerate(bm, dist=.0008, edges=bm.edges)
    bm.verts.layers.float.remove(sh.lay); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    ob = _obj(name, me, col); n = len(me.polygons); c = np.empty(n*3, 'f4'); me.polygons.foreach_get('center', c); c = c.reshape(-1, 3).astype('f8'); no = np.empty(n*3, 'f4'); me.polygons.foreach_get('normal', no); no = no.reshape(-1, 3)
    pid = panel_fn(c, no); a = me.attributes.new('panel', 'INT', 'FACE'); a.data.foreach_set('value', pid.astype('i4'))
    ef = [[] for _ in range(len(me.edges))]
    for p in me.polygons:
        for li in p.loop_indices: ef[me.loops[li].edge_index].append(p.index)
    co = _co(me); E = _edges(me); hem = np.array([len(x) == 1 for x in ef]); seam = np.array([len(x) == 2 and pid[x[0]] != pid[x[1]] for x in ef])
    if seam_extra is not None: seam |= seam_extra(co, E, pid, ef)
    me.edges.foreach_set('use_seam', seam); _unwrap(ob, pid, c, sleeves)
    for nm, m in (('hem_d', hem), ('seam_d', seam)):
        s = E[m]
        if len(s) == 0: _attr(me, nm, np.full(len(co), 9.)); continue
        if nm == 'hem_d' and rib_skip is not None:
            s2 = s[~rib_skip(co[s].mean(1))]; k2 = _kd(co[s2].mean(1)); _attr(me, 'rib_d', [k2.find(p)[2] for p in co])
        pts = np.concatenate([co[s[:, 0]]*(1-t)+co[s[:, 1]]*t for t in (0, .25, .5, .75)]); kd = _kd(pts); _attr(me, nm, [kd.find(p)[2] for p in co])
    return ob
def _unwrap(ob, pid, fc, sleeves=()):
    me = ob.data
    if 'UVMap' not in me.uv_layers: me.uv_layers.new(name='UVMap')
    vl = bpy.context.view_layer; vl.objects.active = ob; [o.select_set(o is ob) for o in vl.objects]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.001, fill_holes=True); bpy.ops.object.mode_set(mode='OBJECT')
    L = len(me.loops); uv = np.empty(L*2, 'f4'); me.uv_layers['UVMap'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2).astype('f8'); lv = np.empty(L, 'i4'); me.loops.foreach_get('vertex_index', lv); co = _co(me)
    lp = np.empty(L, 'i4'); 
    for p in me.polygons: lp[p.loop_start:p.loop_start+p.loop_total] = p.index
    # islands: panel ids are islands here (seams run along panel borders)
    # connected components inside one panel
    comp = _face_components(me, pid)
    for k in np.unique(comp):
        lm = comp[lp] == k; P = co[lv[lm]]; U = uv[lm]
        # best affine fit UV->3D grain: grain = +z for body/legs, arm axis for sleeves
        Pc = P-P.mean(0); g = np.array([0, 0, 1.])
        w, vec = np.linalg.eigh(Pc.T @ Pc); ax = vec[:, 2]
        if pid[np.nonzero(comp == k)[0][0]] in sleeves: g = ax*np.sign(ax[2])                    # sleeve
        t = Pc @ g; Uc = U-U.mean(0); G = np.linalg.lstsq(Uc, t, rcond=None)[0]; a = math.atan2(G[0], G[1]); R = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]); U2 = Uc @ R.T
        # metric scale from areas
        fi = np.nonzero(comp == k)[0]; A3 = A2 = 0
        full = np.empty((L, 2)); full[lm] = U2
        for i in fi[::max(1, len(fi)//600)]:
            p = me.polygons[i]; q = full[p.loop_start:p.loop_start+p.loop_total]; A2 += abs(np.sum(q[:, 0]*np.roll(q[:, 1], -1)-np.roll(q[:, 0], -1)*q[:, 1]))/2; A3 += p.area
        uv[lm] = U2*math.sqrt(A3/max(A2, 1e-12))+[k*1.37, k*.71]
    me.uv_layers['UVMap'].data.foreach_set('uv', uv.astype('f4').ravel()); me.update()
def _face_components(me, pid):
    n = len(me.polygons); par = np.arange(n); ef = {}
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for p in me.polygons:
        for li in p.loop_indices:
            e = me.loops[li].edge_index
            if e in ef:
                q = ef[e]
                if not me.edges[e].use_seam: par[f(p.index)] = f(q)
            else: ef[e] = p.index
    r = np.array([f(i) for i in range(n)]); return np.unique(r, return_inverse=True)[1]

# ================================================================= garment patterns (all dimensions in metres)
def _arm_fields(B):
    out = {}
    for S in ('.L', '.R'):
        s = 1 if S == '.L' else -1; A, E, W = B.J['upperarm01'+S], B.J['lowerarm01'+S], B.J['wrist'+S]; out[S] = (s, A, E, W)
    return out
def _top_panels(B, side_y=0., shoulder_in=.0):
    """panel function + cut fields for torso front/back and sleeves"""
    ar = _arm_fields(B); z_arm = B.J['upperarm01.L'][2]
    def armhole(S):
        w = laplace(B.arm[S][:, None], B.E, 6, .5)[:, 0]        # armhole = iso line of the (smoothed) arm weight
        def f(P):
            out = np.empty(len(P))
            for i, p in enumerate(P):
                r = B.kd.find_n(p, 10); k = np.array([1/(d*d+2e-4) for _, _, d in r]); out[i] = (w[[j for _, j, _ in r]]*k).sum()/k.sum()
            return out-.42-shoulder_in
        return f
    zlow = lambda P: P[:, 2] > z_arm-.30
    fy = lambda P: P[:, 1]-side_y-.02*_ss(z_arm-.02, z_arm+.05, P[:, 2])
    def sleeve_under(S):
        s, A, E, W = ar[S]
        def f(P):   # plane through the arm axis, vertical: splits the sleeve lengthwise, only the lower half becomes a seam
            t = np.where((P-E) @ ((E-A)/np.linalg.norm(E-A)) < 0, 0, 1)
            d1 = (E-A)/np.linalg.norm(E-A); d2 = (W-E)/np.linalg.norm(W-E); n1 = np.cross(d1, [0, 0, 1.]); n1 /= np.linalg.norm(n1); n2 = np.cross(d2, [0, 0, 1.]); n2 /= np.linalg.norm(n2)
            return np.where(t == 0, (P-E) @ n1, (P-E) @ n2)
        return f
    return ar, armhole, zlow, fy, sleeve_under
def top_shell(h, B, name, col, ease_t=.014, ease_a=.012, voxel=.0085, length=.10, cuff=-.005, neck=(.006, .55), skirt=None, front=None, armhole_ease=.0, extra_ease=None, shoulder_in=.0):
    """jumper / shirt / coat body.  length: hem below the hip joint (or skirt hem z); cuff: sleeve end past the wrist joint;
    neck=(dz, slope): neckline plane above neck01; front=None (closed) or function z -> half opening x (left, right)."""
    ar, armhole, zlow, fy, under = _top_panels(B, shoulder_in=shoulder_in); wa = B.arm['.L']+B.arm['.R']; co = B.co
    ease = ease_t*(1-wa)+ease_a*wa
    for S, (s, A, E, W) in ar.items():                                            # sleeve widens a little to the shoulder, cuff keeps ease
        d = np.linalg.norm(co-A, axis=1); ease += armhole_ease*np.exp(-(d/.09)**2)
    if extra_ease is not None: ease = ease+extra_ease(co, wa)
    ease = np.where(B.headw > .5, .0, ease); hz = B.J['upperleg01.L'][2]
    sh = voxel_shell(B, ease, voxel, skirt=skirt); N0 = B.J['neck01']
    zhem = skirt[1] if skirt else hz-length
    notarm = lambda P: ~((np.abs(P[:, 0]) > np.abs(ar['.L'][1][0])+.0) & (P[:, 2] > hz-.05) & (np.abs(P[:, 0]) > .20))
    for S, (s, A, E, W) in ar.items():
        d = (W-E)/np.linalg.norm(W-E); p = W+d*cuff; onarm = lambda P, s=s, E=E, d=d: (s*P[:, 0] > abs(E[0])-.02) & ((P-E) @ d > .04) & (P[:, 2] > E[2]-.26)
        f = lambda P, p=p, d=d: -((P-p) @ d); sh.cut(f, onarm); sh.drop(lambda P, f=f, o=onarm: np.where(o(P), f(P), 1.))
    neckzone = lambda P: (np.abs(P[:, 0]) < .125) & (P[:, 2] > N0[2]-.10)
    fn = lambda P: -((P[:, 2]-N0[2]-neck[0])-neck[1]*(P[:, 1]-N0[1])+ (neck[2] if len(neck) > 2 else 0)*np.abs(P[:, 0]))
    sh.cut(fn, neckzone); sh.drop(lambda P: np.where(neckzone(P), fn(P), 1.))
    fh = lambda P: P[:, 2]-zhem-.012*np.cos(np.clip(P[:, 0]/.2, -1, 1)*np.pi)*0; sh.cut(fh, notarm); sh.drop(lambda P: np.where(notarm(P), fh(P), 1.)); sh.largest(1)
    if front:
        for sg in (1, -1):
            ff = lambda P, sg=sg: sg*P[:, 0]-front(P[:, 2], sg); w = lambda P: P[:, 1] < B.J['spine02'][1]-.02; sh.cut(ff, w)
        sh.drop(lambda P: np.where(P[:, 1] < B.J['spine02'][1]-.02, np.maximum(P[:, 0]-front(P[:, 2], 1), -P[:, 0]-front(P[:, 2], -1)), 1.)); sh.largest(1)
    for S in ar: sh.cut(armhole(S))
    body = lambda P: (armhole('.L')(P) < 0) & (armhole('.R')(P) < 0)
    sh.cut(fy, body)
    def panel(c, no):
        pid = np.where(fy(c) < 0, 0, 1)
        if front: pid = np.where((pid == 0) & (c[:, 0] > 0), 4, pid)
        low = c[:, 2] < ar['.L'][1][2]-.30
        for k, S in ((2, '.L'), (3, '.R')):
            pid = np.where(armhole(S)(c) > 0, k, pid)
        return pid
    def seam_extra(co, E, pid, ef):
        """under-arm seam: cheapest edge path along the lower side of the sleeve, armhole -> cuff"""
        import heapq
        s_ = np.zeros(len(E), bool); hv = np.zeros(len(co), bool); av = {2: np.zeros(len(co), bool), 3: np.zeros(len(co), bool)}
        for e, x in zip(E, ef):
            if len(x) == 1: hv[e] = True
        for k, S in ((2, '.L'), (3, '.R')):
            s, A, El, W = ar[S]; ins = [n for n, x in enumerate(ef) if any(pid[q] == k for q in x)]; nb = {}
            t = np.clip((co-A) @ (El-A)/((El-A) @ (El-A)), -.5, 1)[:, None]; t2 = np.clip((co-El) @ (W-El)/((W-El) @ (W-El)), 0, 1.3)[:, None]; ax = np.where(t2 > 0, El+(W-El)*t2, A+(El-A)*t); d = co-ax; d /= np.linalg.norm(d, axis=1)[:, None]
            low = np.array([-s*.35, .25, -.9]); low /= np.linalg.norm(low); cost = 1+25*(1-d @ low)
            for n in ins:
                a, b = map(int, E[n]); L = np.linalg.norm(co[a]-co[b])*(cost[a]+cost[b]); nb.setdefault(a, []).append((b, L, n)); nb.setdefault(b, []).append((a, L, n))
                if len({int(pid[q]) for q in ef[n]}) > 1: av[k][[a, b]] = True
            src = [v for v in nb if av[k][v]]; v0 = min(src, key=lambda v: cost[v]+co[v][2]*20); D = {v0: 0.}; pr = {}; Q = [(0., v0)]; end = None
            while Q:
                dd, v = heapq.heappop(Q)
                if dd > D[v]: continue
                if hv[v]: end = v; break
                for w, L, n in nb[v]:
                    if dd+L < D.get(w, 1e9) and not av[k][w]: D[w] = dd+L; pr[w] = (v, n); heapq.heappush(Q, (dd+L, w))
            while end is not None and end != v0: end, n = pr[end]; s_[n] = True
        return s_
    return finish_shell(sh, name, col, panel, seam_extra, (2, 3), lambda c: (np.abs(c[:, 0]) < .16) & (c[:, 2] > N0[2]-.12))

def trouser_shell(h, B, name, col, ease_w=.006, ease_t=.014, hem_r=.092, waist=.075, hem=.030, voxel=.0085, knee_r=.0):
    """trousers: body offset above the knee, straight tubes below; hem = height of the hem above the floor (rest pose), hem_r = half hem width"""
    hz = B.J['upperleg01.L'][2]; co = B.co; ease = ease_w+(ease_t-ease_w)*_ss(hz+.02, hz-.12, co[:, 2]); c2 = smooth_body(B, 14); N = _normals(c2, B.faces); c2 = c2+N*ease[:, None]
    zk = B.J['lowerleg01.L'][2]+.05; me = bpy.data.meshes.new('tmp'); vis = (co[:, 2] > zk-.02) & (co[:, 2] < hz+waist+.12) & (B.arm['.L']+B.arm['.R']+B.hand < .5)
    me.from_pydata(c2.tolist(), [], [f for f in B.faces if all(vis[i] for i in f)]); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    for S in ('.L', '.R'):
        s = 1 if S == '.L' else -1; K, F = B.J['lowerleg01'+S], B.J['foot'+S]; th = np.linspace(0, 2*np.pi, 56, endpoint=False); d = np.stack([np.sin(th), -np.cos(th)], 1); rings = []
        zs = np.linspace(zk+.03, hem-.03, 18)
        for z in zs:
            t = (K[2]-z)/(K[2]-F[2]); zz = max(z, F[2]+.05); side = (s*co[:, 0] > 0) & (B.leg > .5) & (B.hand < .1); tol = np.partition(np.abs(co[side][:, 2]-zz), 30)[30]; m = side & (np.abs(co[:, 2]-zz) <= tol)
            q = co[m][:, :2]; c = np.array([(q[:, 0].min()+q[:, 0].max())/2, (q[:, 1].min()+q[:, 1].max())/2]); sup = ((q-c) @ d.T).max(0)+ease_t
            k = _ss(-.05, .75, t); r = np.maximum(sup, (hem_r*k+ knee_r*(1-k))*np.array([math.hypot(.92*a, 1.08*b) for a, b in d])); ds = (np.roll(r, -1)-np.roll(r, 1))/(2*(th[1]-th[0])); td = np.stack([np.cos(th), np.sin(th)], 1); out = d*r[:, None]+td*ds[:, None]*.8
            rings.append([bm.verts.new((c[0]+a, c[1]+b, z)) for a, b in out])
        for a, b in zip(rings, rings[1:]):
            for i in range(56): j = (i+1) % 56; bm.faces.new((a[i], b[i], b[j], a[j]))
        bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); ob = _obj('tmp', me, bpy.context.scene.collection); m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); _set(me2, laplace(_co(me2), _edges(me2), 8, .5)); bpy.data.objects.remove(ob); bm = bmesh.new(); bm.from_mesh(me2); bpy.data.meshes.remove(me2); sh = Shell(bm)
    zw = hz+waist; f = lambda P: -(P[:, 2]-zw-.12*(P[:, 1]-B.J['root'][1])); sh.cut(f); sh.drop(f); g = lambda P: P[:, 2]-hem-.10*(P[:, 1]+.03)*0; sh.cut(g); sh.drop(g); sh.largest(1)
    K, F, U = B.J['lowerleg01.L'], B.J['foot.L'], B.J['upperleg01.L']
    def yc(P):
        z = P[:, 2]; return np.interp(z, [0, F[2]+.05, K[2], U[2], U[2]+.2], [F[1]+.012, F[1]+.012, K[1]+.02, U[1]+.012, U[1]+.02])
    crotch = hz-.02
    fy = lambda P: P[:, 1]-yc(P); sh.cut(fy); sh.cut(lambda P: P[:, 0])
    panel = lambda c, no: np.where(c[:, 0] > 0, 0, 2)+np.where(fy(c) < 0, 0, 1)
    return finish_shell(sh, name, col, panel)

# ================================================================= simulation + bake
CLOTH = {  # mass kg/vertex-ish, stiffnesses, damping
 'knit':   dict(mass=.35, tension=12, shear=4, bend=.6, damp=6, air=2, friction=9),
 'fine':   dict(mass=.22, tension=22, shear=6, bend=.25, damp=4, air=2, friction=6),
 'denim':  dict(mass=.45, tension=55, shear=25, bend=3.5, damp=8, air=1, friction=8),
 'twill':  dict(mass=.32, tension=40, shear=16, bend=1.2, damp=6, air=1, friction=6),
 'coat':   dict(mass=.55, tension=45, shear=18, bend=9., damp=10, air=2, friction=7),
 'scarf':  dict(mass=.25, tension=12, shear=3, bend=.35, damp=6, air=2, friction=12)}
def _vg(ob, name, w):
    g = ob.vertex_groups.get(name) or ob.vertex_groups.new(name=name); g.remove(list(range(len(ob.data.vertices))))
    q = np.round(np.clip(w, 0, 1)*40).astype(int)
    for k in np.unique(q):
        if k: g.add(np.nonzero(q == k)[0].tolist(), k/40, 'REPLACE')
    return name
def bone_matrices(h):
    """per bone 4x4 rest->posed (world) of the current pose"""
    pb = h.rig.pose.bones; b = h.rig.data.bones; return np.array([np.array(h.rig.matrix_world @ pb[n].matrix @ b[n].matrix_local.inverted()) for n in h.bones])
def skin_matrices(h, W): return np.einsum('vb,bij->vij', W, bone_matrices(h))
def deform(h, W, P): M = skin_matrices(h, W); return np.einsum('vij,vj->vi', M[:, :3, :3], P)+M[:, :3, 3]
def undeform(h, W, Q): M = skin_matrices(h, W); return np.einsum('vij,vj->vi', np.linalg.inv(M[:, :3, :3]), Q-M[:, :3, 3])
def collider(h, B, inflate=0., drop=None, extra=(), thick=.003, friction=8., smooth=3):
    """invisible collision copy of the body (rest coords, armature deformed); inflate: float or per-vertex offset; drop: vertex mask to leave out"""
    co = smooth_body(B, smooth) if np.any(inflate) else B.co; N = _normals(co, B.faces); co = co+N*(np.broadcast_to(inflate, len(co))[:, None]); W = B.W; faces = B.faces
    if drop is not None: faces = [f for f in faces if not any(drop[i] for i in f)]
    me = bpy.data.meshes.new('col'); pts = [co]; ws = [W]; fs = list(faces); off = len(co)
    for ob in extra:                                                                      # e.g. shoes (rest coords + rig weights in vertex groups)
        c = _co(ob.data); pts.append(c); w = np.zeros((len(c), len(h.bones))); names = {g.index: g.name for g in ob.vertex_groups}; ix = B.ix
        for v in ob.data.vertices:
            for g in v.groups:
                if names[g.group] in ix: w[v.index, ix[names[g.group]]] = g.weight
        ws.append(w); fs += [tuple(i+off for i in p.vertices) for p in ob.data.polygons]; off += len(c)
    me.from_pydata(np.concatenate(pts).tolist(), [], fs); ob = _obj(h.name+'_collider', me, h.col); h._skin(ob, np.concatenate(ws)); ob.hide_render = True
    m = ob.modifiers.new('col', 'COLLISION'); ob.collision.thickness_outer = thick; ob.collision.thickness_inner = .02; ob.collision.cloth_friction = friction; ob.collision.damping = .6; ob.collision.use_culling = True
    return ob
def trunk_copy(h, g, inflate=.002, z_max=None):
    """smoothed copy of a garment without its sleeves (rest coords + rig weights): the layer underneath as collision body for the next garment"""
    me = g.ob.data; pid = np.empty(len(me.polygons), 'i4'); me.attributes['panel'].data.foreach_get('value', pid); fs = [f for f, p in zip(g.faces, pid) if p not in (2, 3)]
    if z_max is not None: fs = [f for f in fs if g.rest0[list(f)][:, 2].max() < z_max]
    c = _co(me); c = laplace(c, g.E, 6, .5)+_no(me)*inflate; u = np.unique(np.concatenate([list(f) for f in fs])); ix = np.full(len(c), -1); ix[u] = np.arange(len(u)); m2 = bpy.data.meshes.new('trunk'); m2.from_pydata(c[u].tolist(), [], [tuple(int(ix[i]) for i in f) for f in fs]); ob = _obj('trunk', m2, h.col); h._skin(ob, g.W[u]); ob.hide_render = True; return ob
def simulate(h, ob, W, pose_fn, colliders, fabric='knit', pin=None, shrink=None, grow=0., shrink_max=.0, f_pose=28, f_end=52, quality=6, self_col=False, pin_k=1., gravity=1., verbose=True, fabric_over=None):
    """Runs the cloth simulation while the rig goes rest -> pose; returns world positions at the last frame."""
    import time; t0 = time.time(); sc = bpy.context.scene; F = dict(CLOTH[fabric], **(fabric_over or {})); sc.frame_start = 1; sc.frame_end = f_end
    h.rig.animation_data_clear(); from cast import rest_pose; sc.frame_set(1); rest_pose(h, 1); rest_pose(h, 2); pose_fn(f_pose); _linear(h.rig); sc.frame_set(1)
    h._skin(ob, W); m = ob.modifiers.new('cloth', 'CLOTH'); s = m.settings; s.quality = quality; s.mass = F['mass']; s.tension_stiffness = s.compression_stiffness = F['tension']; s.shear_stiffness = F['shear']; s.bending_stiffness = F['bend']
    s.tension_damping = s.compression_damping = F['damp']; s.shear_damping = F['damp']; s.bending_damping = .5; s.air_damping = F['air']; s.effector_weights.gravity = gravity
    if pin is not None: s.vertex_group_mass = _vg(ob, 'pin', pin); s.pin_stiffness = pin_k
    if shrink is not None: s.vertex_group_shrink = _vg(ob, 'shrink', shrink); s.shrink_min = -grow; s.shrink_max = shrink_max
    elif grow: s.shrink_min = -grow
    c = m.collision_settings; c.collision_quality = 5 if h.spec['pose'].get('sit') else 3; c.distance_min = .003; c.use_self_collision = self_col; c.self_distance_min = .003; c.friction = F['friction']
    m.point_cache.frame_start = 1; m.point_cache.frame_end = f_end
    for f in range(1, f_end+1): sc.frame_set(f)
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = _co(ev.data); mw = np.array(ob.matrix_world); q = q @ mw[:3, :3].T+mw[:3, 3]
    ob.modifiers.clear(); [ob.vertex_groups.remove(g) for g in list(ob.vertex_groups)]; ob.parent = None
    if verbose: print(f'  sim {ob.name}: {len(q)} verts {time.time()-t0:.0f}s')
    return q
def seat_clamp(q, E, seat, y0=-.30, y1=.34):
    """sitting pose: cloth that hangs below the seat plane is laid flat on the seat (y0..y1 = depth of the seat); coat tails behind it stay"""
    k = _ss(y0-.08, y0+.02, q[:, 1])*(1-_ss(y1, y1+.06, q[:, 1]))*(np.abs(q[:, 0]) < .34)*(q[:, 2] > seat-.40); d = np.maximum(0, seat+.002-q[:, 2])*k; m = d > .001
    for _ in range(3): d = np.maximum(d*(1-.0*m), laplace(d[:, None], E, 2, .5)[:, 0])
    q = q.copy(); q[:, 2] += np.where(m, d, np.minimum(d, .02)); return q
def _linear(rig):
    try:
        ad = rig.animation_data
        for lay in ad.action.layers:
            for st in lay.strips:
                for cb in st.channelbags:
                    for fc in cb.fcurves:
                        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
    except Exception: pass
def push_out(q, E, inner, margin=.004, it=4, mask=None):
    """keep points outside an inner surface (BVHTree or list of them)"""
    q = q.copy(); inner = inner if isinstance(inner, (list, tuple)) else [inner]
    for k in range(it):
        mv = np.zeros(len(q), bool)
        for bv in inner:
            for i, p in enumerate(q):
                if mask is not None and not mask[i]: continue
                r = bv.find_nearest(Vector(p), .06)
                if r[0] is None: continue
                d = (Vector(p)-r[0]).dot(r[1])
                if d < margin and (d > -.045): q[i] = np.array(r[0]+r[1]*margin); mv[i] = True
        if not mv.any(): break
        if k < it-1: w = laplace(mv.astype(float)[:, None], E, 2, .6)[:, 0].clip(0, 1); q = laplace(q, E, 2, .5, w)
    return q
def limit_curvature(q, me, lo=.0014, hi=.0035, it=25):
    """relaxes only creases that are sharper than the cloth's stiffness allows (crumples, spikes); soft folds stay untouched"""
    E = _edges(me); q0 = q
    for _ in range(it):
        d = smooth_open(q, me, 1, .5) if False else laplace(q, E, 1, 1.)-q; bd = _get(me, 'hem_d') < 1e-5; mg = np.linalg.norm(d, axis=1); mg[bd] = 0; w = _ss(lo, hi, mg); w = np.maximum(w, laplace(w[:, None], E, 2, .7)[:, 0]); w[bd] = 0; q = q+.5*w[:, None]*d
    return q
def push_deep(q, E, bv, margin=.004, depth=.13, it=5):
    """sitting: cloth that was pulled through the bent hips is brought back to the body surface and smoothed there"""
    q = q.copy()
    for k in range(it):
        mv = np.zeros(len(q))
        for i, p in enumerate(q):
            r = bv.find_nearest(Vector(p), depth)
            if r[0] is None: continue
            d = (Vector(p)-r[0]).dot(r[1])
            if d < margin and (r[0]-Vector(p)).length <= max(abs(d)*1.25, .006): q[i] = np.array(r[0]+r[1]*margin); mv[i] = 1
        if k < it-1: w = laplace(mv[:, None], E, 6, .6)[:, 0].clip(0, 1); q = laplace(q, E, 10, .5, w)
    return q
def soft_push(q, E, inner, margin=.004, it=4, spread=50):
    """push_out with a smooth, wide displacement field: the outer layer hangs over the inner one instead of shrink-wrapping its hems"""
    for _ in range(it):
        d = push_out(q, E, inner, margin, 1)-q; m = np.linalg.norm(d, axis=1)
        if m.max() < 1e-4: break
        s = laplace(d, E, spread, .5); k = np.linalg.norm(s, axis=1).max(); q = q+s*min(6., m.max()/max(k, 1e-6))*.7
    return push_out(q, E, inner, margin)
def bvh_posed(h, ob_or_mesh, co=None):
    """BVH of an object as currently posed"""
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob_or_mesh.evaluated_get(dg); mw = np.array(ev.matrix_world); c = _co(ev.data) @ mw[:3, :3].T+mw[:3, 3]; return BVHTree.FromPolygons(c.tolist(), [tuple(p.vertices) for p in ev.data.polygons])
def smooth_weights(W, E, it=6): return (lambda x: x/x.sum(1, keepdims=True).clip(1e-9))(laplace(W, E, it, .5).clip(0))

# ================================================================= cached garment build
VERSION = 'w8'
def _key(h, *a):
    pose = {k: v for k, v in h.spec['pose'].items() if not (a[0] == 'trousers' and k.startswith(('arm', 'clav', 'neck', 'head', 'eyes', 'chest')))}; bd = {k: v for k, v in h.spec['detail'].items() if not k.startswith(('eye', 'nose', 'mouth', 'cheek', 'chin', 'ears', 'forehead', 'head/'))}
    return hashlib.md5(json.dumps([VERSION, h.name, h.spec['macro'], bd, pose, round(h.spec.get('sole', 0), 4), a], sort_keys=True, default=str).encode()).hexdigest()[:12]
def _save(p, ob, W, posed):
    me = ob.data; L = len(me.loops); lv = np.empty(L, 'i4'); me.loops.foreach_get('vertex_index', lv); uv = np.empty(L*2, 'f4'); me.uv_layers['UVMap'].data.foreach_get('uv', uv); n = len(me.polygons)
    sz = np.empty(n, 'i4'); me.polygons.foreach_get('loop_total', sz); pid = np.empty(n, 'i4'); me.attributes['panel'].data.foreach_get('value', pid)
    os.makedirs(CACHE, exist_ok=True); np.savez_compressed(p, co=_co(me), lv=lv, uv=uv, sz=sz, pid=pid, hem_d=_get(me, 'hem_d'), seam_d=_get(me, 'seam_d'), rib_d=_get(me, 'rib_d') if 'rib_d' in me.attributes else _get(me, 'hem_d'), W=W.astype('f4'), posed=posed)
def _load(p, name, col):
    d = np.load(p); me = bpy.data.meshes.new(name); sz = d['sz']; me.vertices.add(len(d['co'])); me.vertices.foreach_set('co', d['co'].astype('f4').ravel()); me.loops.add(len(d['lv'])); me.loops.foreach_set('vertex_index', d['lv']); me.polygons.add(len(sz)); me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(sz)[:-1]]).astype('i4')); me.update(calc_edges=True)
    u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', d['uv']); a = me.attributes.new('panel', 'INT', 'FACE'); a.data.foreach_set('value', d['pid']); _attr(me, 'hem_d', d['hem_d']); _attr(me, 'seam_d', d['seam_d']); _attr(me, 'rib_d', d['rib_d']); me.polygons.foreach_set('use_smooth', np.ones(len(sz), bool)); me.update()
    return _obj(name, me, col), d['W'].astype('f8'), d['posed']

def relax_uv(me, co, fsel=None, it=400):
    """spring relaxation of an existing metric UV layout: edge and diagonal lengths approach the cloth's real lengths (no stretched weave)"""
    L = len(me.loops); lv = np.empty(L, 'i4'); me.loops.foreach_get('vertex_index', lv); uv = np.empty(L*2, 'f4'); me.uv_layers['UVMap'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2).astype('f8'); n = len(me.polygons); st = np.empty(n, 'i4'); me.polygons.foreach_get('loop_start', st); sz = np.empty(n, 'i4'); me.polygons.foreach_get('loop_total', sz)
    f = np.nonzero(fsel)[0] if fsel is not None else np.arange(n); key = np.round(uv*5e4).astype(np.int64); K = lv.astype(np.int64)*(1 << 40)+((key[:, 0]*73856093) ^ (key[:, 1]*19349663)) % (1 << 40); _, first, ui = np.unique(K, return_index=True, return_inverse=True); U = uv[first].copy(); P = co[lv[first]]; e = []
    for k in np.unique(sz[f]):
        q = f[sz[f] == k]; I = ui[st[q][:, None]+np.arange(k)]
        for a in range(k): e.append(np.stack([I[:, a], I[:, (a+1) % k]], 1))
        if k == 4: e += [I[:, [0, 2]], I[:, [1, 3]]]
    e = np.unique(np.sort(np.concatenate(e), 1), axis=0); e = e[e[:, 0] != e[:, 1]]; l0 = np.linalg.norm(P[e[:, 0]]-P[e[:, 1]], axis=1); e = e[l0 > 1e-4]; l0 = l0[l0 > 1e-4]; dg = np.bincount(e.ravel(), minlength=len(U)).clip(1)[:, None]; vel = np.zeros_like(U)
    for i in range(it):
        d = U[e[:, 1]]-U[e[:, 0]]; l = np.linalg.norm(d, axis=1).clip(1e-6); g = d*np.clip((l-l0)/l, -2, .9)[:, None]*.5; D = np.zeros_like(U)
        for c in (0, 1): D[:, c] = np.bincount(e[:, 0], g[:, c], len(U))-np.bincount(e[:, 1], g[:, c], len(U))
        vel = vel*.9+D/dg*1.2; U = U+vel*.5
    m = np.zeros(L, bool); m[np.concatenate([np.arange(a, a+b) for a, b in zip(st[f], sz[f])])] = True; uv[m] = U[ui[m]]; me.uv_layers['UVMap'].data.foreach_set('uv', uv.astype('f4').ravel()); me.update()
def sleeve_uv(B, me):
    """metric cylindrical UVs for the sleeve panels (2 left, 3 right): v along the arm, u around it, seam on the under side"""
    co = _co(me); L = len(me.loops); lv = np.empty(L, 'i4'); me.loops.foreach_get('vertex_index', lv); uv = np.empty(L*2, 'f4'); me.uv_layers['UVMap'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); n = len(me.polygons); pid = np.empty(n, 'i4'); me.attributes['panel'].data.foreach_get('value', pid); sz = np.empty(n, 'i4'); me.polygons.foreach_get('loop_total', sz); fp = np.repeat(np.arange(n), sz)
    for k, S, s in ((2, '.L', 1), (3, '.R', -1)):
        A, E, W = B.J['upperarm01'+S], B.J['lowerarm01'+S], B.J['wrist'+S]; l1, l2 = np.linalg.norm(E-A), np.linalg.norm(W-E); d1, d2 = (E-A)/l1, (W-E)/l2; m = pid[fp] == k; lm = np.nonzero(m)[0]; P = co[lv[lm]]; h1 = (P-A) @ d1; h2 = (P-E) @ d2; low = _ss(-.05, .05, h1-l1)[:, None]; v = h1*(1-low[:, 0])+(l1+h2)*low[:, 0]; ax = (A+np.outer(h1, d1))*(1-low)+(E+np.outer(h2, d2))*low; q = P-ax
        d = (d1+d2)/np.linalg.norm(d1+d2); dn = np.array([-s*.35, .25, -.9]); dn -= d*(dn @ d); dn /= np.linalg.norm(dn); sd = np.cross(d, dn); a = np.arctan2(q @ sd, -(q @ dn)); r_ = np.linalg.norm(q, axis=1); c = np.polyfit(v, r_, 1); R = np.clip(np.polyval(c, v), .03, .14)
        f = fp[lm]; mx = np.full(n, -9.); mn = np.full(n, 9.); np.maximum.at(mx, f, a); np.minimum.at(mn, f, a); a = np.where((mx[f]-mn[f] > np.pi) & (a < 0), a+2*np.pi, a); new = np.stack([a*R+20+k*3, -v+31], 1)
        nx = lm+1; endl = np.cumsum(sz)[fp[lm]]; nx = np.where(nx == endl, endl-sz[fp[lm]], nx); l3 = np.linalg.norm(co[lv[lm]]-co[lv[nx]], axis=1); ok = l3 > .002; best = None
        for cand in (uv[lm].copy(), new):                                                 # relax both layouts, keep the one that is truer to the cloth
            uv[lm] = cand; me.uv_layers['UVMap'].data.foreach_set('uv', uv.astype('f4').ravel()); relax_uv(me, co, pid == k, 700); t_ = np.empty(L*2, 'f4'); me.uv_layers['UVMap'].data.foreach_get('uv', t_); t_ = t_.reshape(-1, 2); err = np.sqrt((np.log((np.linalg.norm(t_[lm]-t_[nx], axis=1)[ok]+1e-6)/l3[ok])**2).mean())
            if best is None or err < best[0]: best = (err, t_[lm].copy())
        uv[lm] = best[1]
    me.uv_layers['UVMap'].data.foreach_set('uv', uv.astype('f4').ravel()); me.update()

class Garment:
    """result of make_garment: .ob (mesh in REST coordinates, rig-driven), .rest0 (pattern shape before simulation), .posed (world, final pose), .W, .bvh (posed surface)"""
    def __init__(self, ob, rest0, posed, W): self.ob = ob; self.rest0 = rest0; self.posed = posed; self.W = W; self.E = _edges(ob.data); self.faces = [tuple(p.vertices) for p in ob.data.polygons]; self._rebvh()
    def _rebvh(self):
        self.bvh = BVHTree.FromPolygons(self.posed.tolist(), self.faces); self.kd0 = None; me = self.ob.data; pid = np.empty(len(me.polygons), 'i4'); me.attributes['panel'].data.foreach_get('value', pid)
        if self.ob.name.endswith(('top', 'coat')): xm = np.abs(self.rest0[:, 0]).max()*.66; pid = np.array([2 if abs(self.rest0[f[0]][0]) > xm else p for f, p in zip(self.faces, pid)])      # cuffs may carry a body panel id
        self.trunk = BVHTree.FromPolygons(self.posed.tolist(), [f for f, p in zip(self.faces, pid) if p not in (2, 3)]) if self.ob.name.endswith(('top', 'coat')) else self.bvh; self.sleeve_v = np.zeros(len(self.posed), bool)
        if self.trunk is not self.bvh:
            for f, p in zip(self.faces, pid):
                if p in (2, 3): self.sleeve_v[list(f)] = True
    def at(self, rest_point):
        """posed point + frame (x along width, up, normal) for a point given on the rest pattern"""
        if self.kd0 is None: self.kd0 = _kd(np.where(self.sleeve_v[:, None], 99., self.rest0))
        nb = [j for _, j, _ in self.kd0.find_n(rest_point, 14)]; p = self.posed[nb].mean(0); A = self.rest0[nb]-self.rest0[nb].mean(0); Q = self.posed[nb]-p
        U, _, Vt = np.linalg.svd(A.T @ Q); R = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T; loc, n, _, _ = self.trunk.find_nearest(Vector(p)); n = np.array(n)
        up = R @ [0, 0, 1.]; up -= n*(up @ n); up /= np.linalg.norm(up); return np.array(loc), np.cross(up, n), up, n

def trunk_weights(B, me, co, W, E):
    """body panels below the armpit must not follow the arms (hems near the hands would spike when an arm is lifted)"""
    pid = np.empty(len(me.polygons), 'i4'); me.attributes['panel'].data.foreach_get('value', pid); sl = np.zeros(len(co), bool)
    for f, p in zip(me.polygons, pid):
        if p in (2, 3): sl[list(f.vertices)] = True
    sl |= np.abs(co[:, 0]) > abs(B.J['lowerarm01.L'][0])-.03                              # cuffs count as sleeve whatever their panel id is
    a = [i for b, i in B.ix.items() if b.startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal', 'hand'))]; z = B.J['upperarm01.L'][2]; k = _ss(z-.13, z-.24, co[:, 2])*~sl; k = np.where(sl, 0, k)
    W = W.copy(); W[:, a] *= (1-k)[:, None]; s = W.sum(1); bad = s < 1e-3; W[bad, B.ix['root']] = 1; return W/W.sum(1, keepdims=True)
def make_garment(h, B, key, shell_fn, spec, colliders, fabric, inner=(), pin=None, pin_k=1., shrink=None, shrink_max=.1, grow=0., self_col=True, f_pose=24, f_end=42, quality=5, margin=.004, fabric_over=None, smooth=1, wfix=None, cache=True, tag=None, hem_smooth=30, limit=None, spread=0):
    """shell_fn(**spec) -> object in rest pose; pin/shrink: functions (rest co, hem_d) -> weights; inner: list of BVHTree the cloth must stay outside of"""
    from cast import pose_member
    if h.spec['pose'].get('sit'): f_pose = max(f_pose, 46); f_end = max(f_end, f_pose+26); quality = max(quality, 7); grow = max(grow, .06) if key == 'trousers' else grow; tag = [tag, 'sit2']      # the way down to the seat is long: slower, or cloth tunnels through the thighs
    kk = _key(h, key, spec, fabric, fabric_over, shrink_max, grow, f_pose, f_end, quality, bool(pin), bool(shrink), self_col, tag, pin_k); p = os.path.join(CACHE, f'{h.name}_{key}_{kk}.npz')
    if cache and os.path.exists(p): ob, W, q = _load(p, f'{h.name}_{key}', h.col)
    else:
        ob = shell_fn(**spec); ob.name = f'{h.name}_{key}'; co = _co(ob.data); E = _edges(ob.data); hd = _get(ob.data, 'hem_d'); W = B.weights_at(co)
        if wfix: W = wfix(co, W)
        W = smooth_weights(W, E, 10); C = colliders() if callable(colliders) else colliders
        q = simulate(h, ob, W, lambda f: pose_member(h, frame=f), C, fabric, pin=pin(co, hd) if pin else None, shrink=shrink(co, hd) if shrink else None, grow=grow, shrink_max=shrink_max, self_col=self_col, pin_k=pin_k, f_pose=f_pose, f_end=f_end, quality=quality, fabric_over=fabric_over)
        for c in ([C] if not isinstance(C, (list, tuple)) else C): bpy.data.objects.remove(c)
        _save(p, ob, W, q)
    if key in ('top', 'coat'): sleeve_uv(B, ob.data)
    h.rig.animation_data_clear(); bpy.context.scene.frame_set(1); pose_member(h); E = _edges(ob.data)
    if h.spec['pose'].get('sit'): q = seat_clamp(push_deep(q, E, _body_bvh(h, B)[0]), E, h.spec['pose']['seat'])
    if smooth: q = smooth_open(q, ob.data, smooth, .55)
    if hem_smooth:                                                                         # real hems are folded and pressed: no crumpled borders
        k = (1-_ss(.008, .055, _get(ob.data, 'hem_d')))[:, None]; q = q*(1-k)+smooth_open(q, ob.data, hem_smooth, .6)*k
    if limit: q = limit_curvature(q, ob.data, *limit)
    if inner: q = soft_push(q, E, list(inner), margin, spread=spread) if spread else push_out(q, E, list(inner), margin)
    if limit and inner: q = push_out(limit_curvature(q, ob.data, *limit[:2], 8), E, list(inner), margin*.8)
    if key in ('top', 'coat'): relax_uv(ob.data, q, it=700)                                # weave / knit scale follows the finished cloth surface
    rest0 = _co(ob.data)
    if key in ('top', 'coat'): W = trunk_weights(B, ob.data, rest0, W, E)
    g = Garment(ob, rest0, q, W); _set(ob.data, undeform(h, W, q)); h._skin(ob, W); h.parts[key] = ob; return g

def finish_cloth(h, ob, thick=.0022, hem_w=.022, levels=1, hem_factor=2.0):
    """subsurf + solidify, hems are doubled (vertex group 'thick')"""
    s = ob.modifiers.new('subsurf', 'SUBSURF'); s.levels = 0; s.render_levels = levels; s.boundary_smooth = 'PRESERVE_CORNERS'
    d = _get(ob.data, 'hem_d'); m = ob.modifiers.new('solid', 'SOLIDIFY'); m.thickness = thick*hem_factor; m.offset = -1; m.vertex_group = _vg(ob, 'thick', 1/hem_factor+(1-1/hem_factor)*(1-_ss(hem_w-.004, hem_w+.003, d))); m.use_rim = True; m.use_even_offset = False
    return ob

# ================================================================= sewn-on parts, generated on the simulated surface (posed space -> rest by inverse skinning)
def _attach(h, g, name, V, F, uv=None, mats=None, attrs=None, sub=1, solid=None, rigid=False, wrap=None):
    """V: posed world points lying on garment g -> object following the rig (weights copied from the nearest garment vertices)"""
    V = np.asarray(V, float)
    if g is None: W = Body(h).weights_at(undeform_guess(h, V)) if False else None
    k = _kd(np.where(g.sleeve_v[:, None], 99., g.posed)) if not hasattr(g, '_kdp') else g._kdp      # never the sleeve hanging beside a pocket
    g._kdp = k
    W = np.zeros((len(V), len(h.bones)))
    if rigid: r = k.find_n(V.mean(0), 6); W[:] = g.W[[j for _, j, _ in r]].mean(0)
    else:
        for i, p in enumerate(V): r = k.find_n(p, 4); w = np.array([1/(d*d+1e-5) for *_, d in r]); W[i] = (g.W[[j for _, j, _ in r]]*(w/w.sum())[:, None]).sum(0)
    me = bpy.data.meshes.new(name); me.from_pydata(undeform(h, W, V).tolist(), [], F); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    if uv is not None:
        u = me.uv_layers.new(name='UVMap'); lv = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', lv); U = np.asarray(uv, 'f8')[lv].copy()
        if wrap:                                                                           # closed rings: unwrap the last column so that the texture does not run backwards there
            for p_ in me.polygons:
                sl = slice(p_.loop_start, p_.loop_start+p_.loop_total); x_ = U[sl, 0]
                if x_.max()-x_.min() > wrap*.5 and x_.max() < wrap*1.01: U[sl, 0] = np.where(x_ < wrap*.5, x_+wrap, x_)
        u.data.foreach_set('uv', U.astype('f4').ravel())
    for a, v in (attrs or {}).items(): _attr(me, a, v)
    me.update(); ob = _obj(f'{h.name}_{name}', me, h.col); h._skin(ob, W); h.parts[name] = ob
    if sub: s = ob.modifiers.new('subsurf', 'SUBSURF'); s.levels = 0; s.render_levels = sub
    if solid: s = ob.modifiers.new('solid', 'SOLIDIFY'); s.thickness = solid; s.offset = 1
    return ob
def _grid_faces(n, m, off=0, closed=False, flip=False):
    F = []
    for i in range(n if closed else n-1):
        for j in range(m-1):
            a, b, c, d = i*m+j, ((i+1) % n)*m+j, ((i+1) % n)*m+j+1, i*m+j+1; F.append(tuple(x+off for x in ((a, b, c, d) if not flip else (d, c, b, a))))
    return F
def _join(parts):
    V = []; F = []; U = []; o = 0
    for v, f, u in parts: V.append(np.asarray(v)); U.append(np.asarray(u)); F += [tuple(i+o for i in q) for q in f]; o += len(v)
    return np.concatenate(V), F, np.concatenate(U)
def _smooth1(P, it=6, closed=False):
    P = np.asarray(P, float).copy()
    for _ in range(it):
        if closed: P = P*.5+(np.roll(P, 1, 0)+np.roll(P, -1, 0))*.25
        else: P[1:-1] = P[1:-1]*.5+(P[:-2]+P[2:])*.25
    return P
def _resample(P, n, closed=False):
    P = np.asarray(P, float); Q = np.concatenate([P, P[:1]]) if closed else P; s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); t = np.linspace(0, s[-1], n+1)[:-1] if closed else np.linspace(0, s[-1], n)
    return np.stack([np.interp(t, s, Q[:, k]) for k in range(3)], 1), t
def _snap(bv, p, off):
    r = bv.find_nearest(Vector(p)); n = np.array(r[1]); return np.array(r[0])+n*off, n
def boundary_loops(ob):
    me = ob.data; cnt = {}
    for p in me.polygons:
        for k in p.edge_keys: cnt[k] = cnt.get(k, 0)+1
    nb = {}
    for (a, b), c in cnt.items():
        if c == 1: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
    seen = set(); loops = []
    for s in nb:
        if s in seen: continue
        L = [s]; seen.add(s); cur = s
        while True:
            nx = [x for x in nb[cur] if x not in seen]
            if not nx: break
            cur = nx[0]; seen.add(cur); L.append(cur)
        loops.append(L)
    return loops
def neck_loop(g, B):
    """indices of the neckline boundary (closed garment)"""
    L = boundary_loops(g.ob); z = [g.rest0[l][:, 2].mean() if len(l) > 20 else -9 for l in L]; return L[int(np.argmax(z))]
def neck_axis(h):
    pb = h.rig.pose.bones; a = np.array(h.rig.matrix_world @ pb['neck01'].head); b = np.array(h.rig.matrix_world @ pb['head'].head); return a, b
def neckband(h, g, B, name='collar', height=.03, gap=.004, thick=.0035, fold=0., lean=.0, body_bvh=None, n=120):
    """knitted band on the neckline: height; fold>0 -> roll neck folded back down by that length"""
    loop = neck_loop(g, B); P, t = _resample(_smooth1(g.posed[loop], 5, True), n, True); a, b = neck_axis(h); ax = (b-a)/np.linalg.norm(b-a); m = 12; V = np.zeros((n, m, 3)); bb = body_bvh
    tot = height+fold; T = np.linspace(0, tot, m if not fold else 22); m = len(T); V = np.zeros((n, m, 3)); rnd = np.random.default_rng(3); ph = rnd.random(8)*6.28
    c = P.mean(0)
    for i, p in enumerate(P):
        o = p-c; o -= ax*(o @ ax); o /= np.linalg.norm(o)
        for j, s in enumerate(T):
            if s <= height: up = s; out = 0
            else: up = height-(s-height); out = .0055+.009*_ss(0, fold, s-height)
            if fold and abs(s-height) < .008: up = height-abs(s-height)*.5+0; out = np.interp(s-height, [-.008, 0, .008], [0, .003, .006])
            q = p+ax*up; qq = p*(1-.65*_ss(0, .02, up))+(c+o*np.linalg.norm(p-c)*.62)*.65*_ss(0, .02, up)+ax*up; rr = bb.find_nearest(Vector(qq)); w = _ss(.0, .022, up); tgt = np.array(rr[0]+rr[1]*(gap+.003*math.sin(3*2*math.pi*i/n+ph[0])*w)); base = q*(1-w)+tgt*w
            wob = (.002*math.sin(5*2*math.pi*i/n+ph[1]+up*60)+.0015*math.sin(9*2*math.pi*i/n+ph[2]))*(1 if out else .3); V[i, j] = base+o*(out+wob)
    for _ in range(10): V[:, 1:] = V[:, 1:]*.5+.25*(np.roll(V, 1, 0)[:, 1:]+np.roll(V, -1, 0)[:, 1:])
    for i in range(n):                                                                     # keep a few soft irregular creases
        for j in range(1, m): o = V[i, j]-c; o -= ax*(o @ ax); o /= np.linalg.norm(o); V[i, j] += o*(.0016*math.sin(7*2*math.pi*i/n+ph[3]+T[j]*50)+.0012*math.sin(13*2*math.pi*i/n+ph[4]-T[j]*80))*_ss(0, .015, T[j])
    uv = np.stack([np.repeat(t, m), np.tile(T, n)], 1); hd = np.tile(np.minimum(T, tot-T), n)
    ob = _attach(h, g, name, V.reshape(-1, 3), _grid_faces(n, m, closed=True), uv, wrap=float(t[-1]+t[1]), attrs=dict(hem_d=hd*0+.01, seam_d=hd*0+9), sub=1, solid=-thick); return ob
def shirt_collar(h, g, B, body_bvh, name='shirtcollar', stand=.030, fall=.045, spread=.055, open_=.012, n=90, thick=.0012, raise_=.0, on_neck=False, lean=.42, hug=1., over=None, close=None, under=None, luft=.006):
    """pointed shirt collar around the neck, open at the front centre; g = garment that carries it; luft = air between stand and skin (m)"""
    a, b = neck_axis(h); ax = (b-a)/np.linalg.norm(b-a); loop = neck_loop(g, B); P = _smooth1(g.posed[loop], 8, True); c = P.mean(0); fr = -np.array(h.rig.matrix_world.to_3x3() @ Vector((0, 1, 0))); fr -= ax*(fr @ ax); fr /= np.linalg.norm(fr); si = np.cross(ax, fr); si /= np.linalg.norm(si)
    ang = np.array([math.atan2((p-c) @ si, (p-c) @ fr) for p in P]); o = np.argsort(ang % (2*np.pi)); P = P[o]; ang = (ang % (2*np.pi))[o]; q, t = _resample(P[(ang > .02) & (ang < 2*np.pi-.02)], n); V = np.zeros((n, 20, 3)); L = t[-1]
    prof = np.concatenate([np.linspace(0, stand, 7), stand+np.linspace(.003, 1, 13)]); 
    for i, p in enumerate(q):
        e = min(t[i], L-t[i]); k = math.exp(-(e/.035)**2); fl = fall+spread*.45*k; o_ = p-c; o_ -= ax*(o_ @ ax); o_ /= np.linalg.norm(o_)
        if on_neck: hit = body_bvh.ray_cast(Vector(c+ax*(raise_+(p-c) @ ax*.6)+o_*.16), Vector(-o_), .2); p = np.array(hit[0])+o_*.007-ax*raise_ if hit[0] is not None else p
        tan = si*(1 if t[i] < L/2 else -1)
        base0 = p+ax*raise_
        for j in range(20):
            if j < 7: u = stand*j/6; r = body_bvh.find_nearest(Vector(base0+ax*u)); w = _ss(0, .02, u)*hug; s_ = (base0+ax*u)*(1-w)+np.array(r[0]+r[1]*luft)*w; V[i, j] = s_; top = s_
            else: f = (j-6)/13; d = f*fl; V[i, j] = top+o_*(.0045*math.sin(min(1, f*6)*math.pi/2)+d*lean)-ax*(d*.95-.002*math.sin(min(1, f*6)*math.pi))+tan*(-d*.25*k)
    for _ in range(8): V[1:-1] = V[1:-1]*.5+.25*(V[2:]+V[:-2])
    if close is not None:                                                                  # buttoned: both collar halves meet at the front centre
        for sg_, sl in ((0, range(n)), (n-1, range(n-1, -1, -1))):
            d_ = [close*(1 if (V[sg_, j]-c) @ si > 0 else -1)*(1+(0 if j < 7 else (j-6)/13)*2.2)-(V[sg_, j]-c) @ si for j in range(20)]
            for q_, i in enumerate(sl):
                if q_ > n//3: break
                V[i] += np.outer(d_, si)*math.exp(-((t[i] if sg_ == 0 else L-t[i])/.022)**2)
    if under:                                                                              # collar leaf disappears inside the jumper: radial clamp to the inner face of the neckband
        dr = np.zeros((n, 20))
        for i in range(n):
            for j in range(4, 20):
                q_ = V[i, j]; a0 = c+ax*((q_-c) @ ax); o_ = q_-a0; R_ = np.linalg.norm(o_); o_ /= R_; hs = [x for x in (bv.ray_cast(Vector(a0), Vector(o_), .25)[3] for bv in under) if x]
                if hs: dr[i, j] = min(0, min(hs)-.0045-R_)
        dr = np.minimum(dr, 0); 
        for _ in range(3): dr = np.minimum(dr, np.minimum(np.roll(dr, 1, 0), np.roll(dr, -1, 0))*.9)
        for j in range(18, 3, -1): dr[:, j] = np.minimum(dr[:, j], dr[:, j+1]*.62)
        for i in range(n):
            for j in range(4, 20): q_ = V[i, j]; a0 = c+ax*((q_-c) @ ax); o_ = q_-a0; V[i, j] = q_+o_/np.linalg.norm(o_)*dr[i, j]
        for i in range(n):                                                                 # ... but never into the neck: the skin would show through the leaf
            for j in range(4, 20):
                r = body_bvh.find_nearest(Vector(V[i, j])); d_ = (V[i, j]-np.array(r[0])) @ np.array(r[1])
                if d_ < .0055: V[i, j] += np.array(r[1])*(.0055-d_)
    uv = np.stack([np.repeat(t, 20), np.tile(np.linspace(0, stand+fall, 20), n)], 1); j = np.tile(np.arange(20), n); ii = np.repeat(t, 20)
    if over:
        F_ = _grid_faces(n, 20); E_ = np.unique(np.sort(np.array([[f[a_], f[(a_+1) % 4]] for f in F_ for a_ in range(4)]), 1), axis=0); V0_ = V.reshape(-1, 3); D_ = np.zeros_like(V0_)
        for _ in range(3):                                                                 # smooth displacement field instead of single points: keeps the stiff collar shape
            d_ = push_out(V0_+D_, E_, over, .003, 1, mask=j >= 7)-(V0_+D_); D_ = D_+laplace(d_, E_, 40, .5)*1.9
        V = (V0_+D_).reshape(n, 20, 3)
    hd = np.where(j >= 7, np.minimum(np.minimum((19-j)/13*fall, ii), L-ii), .05)
    return _attach(h, g, name, V.reshape(-1, 3), _grid_faces(n, 20), uv, attrs=dict(hem_d=hd, seam_d=hd*0+9), sub=1, solid=-thick)
def coat_edges(g, B, z_break):
    """ordered index chains of an open coat: left front edge (bottom->top), neckline (left->right), right edge (top->bottom)"""
    L = max(boundary_loops(g.ob), key=len); r = g.rest0[L]; hemz = r[:, 2].min()+.012; front = r[:, 1] < B.J['spine02'][1]-.02
    zt = r[front][:, 2].max(); top = r[:, 2]
    # corners: the front-edge vertices with largest z on each side
    x = r[:, 0]; edgeL = np.nonzero((x > 0) & front & (top > hemz))[0]; edgeR = np.nonzero((x < 0) & front & (top > hemz))[0]; return L, edgeL, edgeR
def lapel_and_collar(h, g, B, front, z_break, z_top, body_bvh, width=.085, collar_fall=.07, stand=.032, name='lapels', thick=.0035, inner=None, n=46, m=13):
    """notched lapels + collar, folded over the simulated coat.  front(z, side) is the opening used for the shell."""
    par = []; bv = g.bvh; kd0 = _kd(g.rest0); N0 = B.J['neck01']; ends = {}; hdA = []
    bidx = set(max(boundary_loops(g.ob), key=len)); bl = np.array(sorted(bidx)); br = g.rest0[bl]; yb = B.J['spine02'][1]-.02
    for sg in (1, -1):
        sel = bl[(sg*br[:, 0] > 0) & (br[:, 1] < yb) & (br[:, 2] > z_break) & (np.abs(sg*br[:, 0]-front(br[:, 2], sg)) < .006)]
        sel = sel[np.argsort(g.rest0[sel][:, 2])]; E, t = _resample(_smooth1(g.posed[sel], 10), n); T = np.gradient(E, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; V = np.zeros((n, m, 3)); L = t[-1]
        for i in range(n):
            s = i/(n-1); w = width*(_ss(-.02, .80, s)**.8)*(1-.10*_ss(.9, 1, s)); p, nr = _snap(bv, E[i], 0); d = np.cross(nr, T[i]); d *= np.sign(d @ (g.posed[kd0.find(g.rest0[sel[min(len(sel)-1, int(s*len(sel)))]]+np.array([sg*.03, 0, 0]))[1]]-p) or 1); q = p; V[i, 0] = E[i]
            up = T[i]*(.35*_ss(.75, 1, s))                                             # notch: top edge rises outwards
            for j in range(1, m):
                st = w/(m-1); q2, nr = _snap(bv, q+(d+up*0)*st, 0); dd = q2-q; dd /= max(np.linalg.norm(dd), 1e-9); d = dd-nr*(dd @ nr); q = q2; u = j/(m-1); V[i, j] = q+nr*(.0050+.0060*math.exp(-j*st/.014)+.0015*u)-T[i]*(.022*u*_ss(.55, 1., s)*0)
        V = V.reshape(-1, 3); uv = np.stack([np.repeat(t, m)*0+np.tile(np.linspace(0, 1, m), n)*width, np.repeat(t, m)], 1)+[7*sg, 0]; jj = np.tile(np.arange(m), n)/(m-1); si = np.repeat(np.arange(n), m)/(n-1); hd = np.minimum((1-jj)*width*_ss(-.02, .8, si), (1-si)*L)
        par.append((V, _grid_faces(n, m, flip=sg > 0), uv)); hdA.append(hd); ends[sg] = V[(n-1)*m:(n-1)*m+m]
    # collar along the neckline
    neck = bl[(br[:, 2] > z_top-.05) & ~((br[:, 1] < yb) & (np.abs(np.abs(br[:, 0])-np.where(br[:, 0] > 0, front(br[:, 2], 1), front(br[:, 2], -1))) < .004))]; r = g.rest0[neck]; c0 = np.array([0, r[:, 1].mean(), 0]); an = np.arctan2(r[:, 0], -(r[:, 1]-c0[1])) % (2*np.pi); P = g.posed[neck[np.argsort(an)]]; nn = 90; mm = 20; Q, t = _resample(_smooth1(P, 12), nn)
    a, b = neck_axis(h); ax = (b-a)/np.linalg.norm(b-a); c = Q.mean(0); V = np.zeros((nn, mm, 3)); L = t[-1]
    for i, p in enumerate(Q):
        e = min(t[i], L-t[i]); k = _ss(.0, .07, e); o = p-c; o -= ax*(o @ ax); o /= np.linalg.norm(o); st = stand*(.25+.75*k); fl = collar_fall*(1-.10*(1-k))
        for j in range(mm):
            if j < 6: q = p+ax*st*j/5-o*.004*math.sin(j/5*math.pi/2); top = q
            else: f = (j-5)/(mm-6); d = f*fl; q = top+o*(.010*math.sin(min(1, f*4)*math.pi/2)+d*.35)+ax*(.003*math.sin(min(1, f*4)*math.pi)-d*.93)
            V[i, j] = q
    V = V.reshape(-1, 3); j = np.tile(np.arange(mm), nn); out = j >= 9; F = _grid_faces(nn, mm); E = np.unique(np.sort(np.array([[f[a_], f[(a_+1) % 4]] for f in F for a_ in range(4)]), 1), axis=0)
    V = np.where(out[:, None], push_out(V, E, bv, .0065, 5, mask=out), V); V[j < 6] = push_out(V, E, body_bvh, .012, 1, mask=j < 6)[j < 6]; V = laplace(V, E, 2, .4, (j > 0)*1.)
    tt = np.repeat(t, mm); hd = np.where(j >= 6, np.minimum(np.minimum((mm-1-j)/(mm-6)*collar_fall, tt), L-tt), .06); uv = np.stack([tt, np.tile(np.linspace(0, stand+collar_fall, mm), nn)], 1)+[0, 5]
    par.append((V, F, uv)); hdA.append(hd); V, F, uv = _join(par); hd = np.concatenate(hdA)
    return _attach(h, g, name, V, F, uv, attrs=dict(hem_d=hd, seam_d=hd*0+9), sub=1, solid=thick)
def _chain(g, B, front, z_break):
    """ordered vertex chain of an open coat: left break point -> up the front edge -> neckline -> down to the right break point"""
    L = np.array(max(boundary_loops(g.ob), key=len)); r = g.rest0[L]; yb = B.J['spine02'][1]-.02; fr = lambda sg: np.where((sg*r[:, 0] > 0) & (r[:, 1] < yb) & (np.abs(sg*r[:, 0]-front(r[:, 2], sg)) < .012), np.abs(r[:, 2]-z_break), 9.)
    a, b = int(np.argmin(fr(1))), int(np.argmin(fr(-1))); n = len(L); c1 = [(a+k) % n for k in range((b-a) % n+1)]; c2 = [(a-k) % n for k in range((a-b) % n+1)]; c = max((c1, c2), key=lambda c: r[c][:, 2].min()); return L[c]
def tailored_collar(h, g, B, front, z_break, z_top, inner, name='lapels', lapel=.088, gorge=.052, tip=.034, fall=.062, stand=.030, thick=.0030, gap=.0022, slope=.30, drop=.060, n=170, m=18, iters=130, stitch_gap=.0):
    """Notched lapels + collar as one relaxed leaf.  A clean roll line (break point -> neck -> break point) is faired through the coat edge and the coat follows it;
    a band of cloth hanging from that line is relaxed (constant width, bending, collision with the coat), then lapels and collar are cut out of the band with a real gorge seam and notch.
    lapel: width at the tip; gorge: length of the sewn part of the gorge; tip: collar edge at the notch; fall / stand: collar at the back neck; inner: BVHTree list (neck, jumper collar)."""
    ch = _chain(g, B, front, z_break); C, t = _resample(g.posed[ch], n); R, _ = _resample(g.rest0[ch], n); R = g.rest0[ch][np.minimum(np.searchsorted(np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g.posed[ch], axis=0), axis=1))]), t), len(ch)-1)]
    yb = B.J['spine02'][1]-.02; isf = (R[:, 1] < yb) & (np.abs(np.abs(R[:, 0])-np.where(R[:, 0] > 0, front(R[:, 2], 1), front(R[:, 2], -1))) < .010); L = t[-1]; half = t < L/2
    iL = int(np.nonzero(isf & half)[0].max()); iR = int(np.nonzero(isf & ~half)[0].min()); a, b = neck_axis(h); ax = (b-a)/np.linalg.norm(b-a); k = _ss(-.01, .10, t-t[iL])*_ss(-.01, .10, t[iR]-t)
    F = C+ax*(stand*k)[:, None]; F = F*1.; F0 = F.copy()
    for _ in range(3):
        F = _smooth1(F, 30); F += (_smooth1(F0-F, 60))*.6
        for i in np.nonzero(k > .15)[0]:
            for bv in inner: F[i] = _out(bv, F[i], .010)
    F = _smooth1(F, 10); F[0], F[-1] = F0[0], F0[-1]; F, t = _resample(F, n); L = t[-1]; k = _ss(-.01, .10, t-t[iL])*_ss(-.01, .10, t[iR]-t)
    # the coat edge follows the faired roll line
    D = np.zeros((len(g.posed), 1)); fv = [i for i in range(n) if k[i] < .02]; tc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(g.posed[ch], axis=0), axis=1))]); tc *= L/tc[-1]; FF = np.stack([np.interp(tc, t, F[:, c]) for c in range(3)], 1); kk = np.interp(tc, t, k); ed = _ss(0, .03, tc)*_ss(0, .03, L-tc)*(1-_ss(.02, .4, kk)); dv = np.zeros((len(g.posed), 3)); dv[ch] = (FF-g.posed[ch])*ed[:, None]; q = dv.copy()
    for _ in range(60): q = laplace(q, g.E, 1, .6); q[ch] = dv[ch]
    d0 = _get(g.ob.data, 'hem_d'); q *= (1-_ss(.03, .09, d0))[:, None]; g.posed = g.posed+q; _set(g.ob.data, undeform(h, g.W, g.posed)); g._rebvh(); g.__dict__.pop('_kdp', None)
    T = np.gradient(F, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; c = F[k > .5].mean(0); o = F-c; o -= np.outer(o @ ax, ax); o /= np.linalg.norm(o, axis=1)[:, None].clip(1e-6); nc = np.array([_snap(g.trunk, p, 0)[1] for p in F])
    N = nc*(1-k[:, None])+(o+.25*ax)*k[:, None]; N = _smooth1(N, 25); N -= T*np.einsum('ij,ij->i', N, T)[:, None]; N /= np.linalg.norm(N, axis=1)[:, None]; d = np.cross(T, N); Wm = max(lapel, fall+.03)+.008; du = Wm/(m-1); u = np.arange(m)*du
    P = F[:, None]+d[:, None]*u[None, :, None]+N[:, None]*(.007*(1-np.exp(-u/.006)))[None, :, None]; bv = g.bvh; grav = np.array([0, 0, -.0006]); S0 = np.linalg.norm(P[1:]-P[:-1], axis=2)
    for it in range(iters):
        P[:, 1:] += grav*k[:, None, None]; Q = P.copy(); Q[:, 1:-1] += .45*((P[:, 2:]+P[:, :-2])/2-P[:, 1:-1]); Q[1:-1, 1:] += .35*((P[2:, 1:]+P[:-2, 1:])/2-P[1:-1, 1:]); P = Q; P[:, 0] = F
        if it % 2 == 0 or it > iters-6:
            for i in range(n):
                for j in range(1, m):
                    r = bv.find_nearest(Vector(P[i, j]), .035)
                    if r[0] is None: continue
                    dd = (Vector(P[i, j])-r[0]).dot(r[1])
                    if dd < gap: P[i, j] = r[0]+r[1]*(gap if dd > -.03 else 0)
                    elif j > 1: P[i, j] -= np.array(r[1])*min(.0015, (dd-gap)*.35)
        for j in range(1, m): e = P[:, j]-P[:, j-1]; P[:, j] = P[:, j-1]+e/np.linalg.norm(e, axis=1)[:, None].clip(1e-9)*du
    def band(sv, wv):
        x = np.clip(np.asarray(sv)/L*(n-1), 0, n-1.001); y = np.clip(np.asarray(wv)/du, 0, m-1.001); i = x.astype(int); j = y.astype(int); fx = (x-i)[..., None]; fy = (y-j)[..., None]; return (P[i, j]*(1-fx)+P[i+1, j]*fx)*(1-fy)+(P[i, j+1]*(1-fx)+P[i+1, j+1]*fx)*fy
    parts = []; hds = []; sds = []; hh_ = R[:, 2]-z_top; sL = np.interp(-drop, hh_[1:iL+1], t[1:iL+1]); sR = np.interp(-drop, hh_[iR:-1][::-1], (L-t[iR:-1])[::-1]); print('  gorge', round(float(sL), 3), round(float(sR), 3), 'of', round(float(t[iL]), 3), 'top z', np.round(hh_[[iL, iR]], 3)); th = math.atan(slope); tipL = np.array([-math.sin(th), math.cos(th)]); te = th*0+math.radians(70)-th; tipC = np.array([math.sin(te), math.cos(te)])*tip; gs = -slope*gorge
    na, nb = 64, 17; A, Bb = np.meshgrid(np.linspace(0, 1, na), np.linspace(0, 1, nb), indexing='ij')
    for sg, s0 in ((1, sL), (-1, sR)):                                                    # lapels
        w = Bb*lapel; top = s0-slope*w+.004*_ss(gorge, lapel, w); sv = A*top; wv = w*(np.clip(A, 1e-3, 1)**.80)*(1+.05*np.sin(A*np.pi)); sv = sv+.0*A; V = band(sv if sg > 0 else L-sv, wv); outer = lapel*(np.clip(A, 1e-3, 1)**.80)*(1+.05*np.sin(A*np.pi))-wv
        hd = np.minimum(outer, np.where(w > gorge, top-sv, 9)); sd = np.where(w <= gorge+.002, top-sv, 9.); parts.append((V.reshape(-1, 3), _grid_faces(na, nb, flip=sg < 0), np.stack([wv+7*sg, sv], -1).reshape(-1, 2))); hds.append(hd.ravel()); sds.append(sd.ravel())
    nc_ = 150; A, Bb = np.meshgrid(np.linspace(0, 1, nc_), np.linspace(0, 1, nb), indexing='ij'); f = Bb*(gorge+tipC[1]); w1 = gorge+tipC[1]
    fr = np.where(f <= gorge, -slope*f, gs+(f-gorge)/max(tipC[1], 1e-6)*tipC[0]); e0 = np.minimum(A, 1-A)*L; ww = fall+(w1-fall)*np.exp(-(e0/.07)**2)                  # collar
    sv = (sL+fr)*(1-A)+(L-sR-fr)*A; wv = Bb*ww; V = band(sv, wv); hd = np.minimum(ww-wv, np.where(f > gorge, np.minimum(A, 1-A)*(L-sL-sR), 9)); sd = np.where(f <= gorge+.002, np.minimum(A, 1-A)*(L-sL-sR), 9.)
    parts.append((V.reshape(-1, 3), _grid_faces(nc_, nb), np.stack([sv, 5-wv], -1).reshape(-1, 2))); hds.append(hd.ravel()); sds.append(sd.ravel())
    idx = np.nonzero(k > .06)[0]; kd = _kd(C); V = []; uv = []                           # inner stand: roll line down to the neck seam
    for i in idx:
        q0 = F[i]; q1 = C[kd.find(F[i]-ax*stand*k[i])[1]]-o[i]*.001
        for j in range(6): x = j/5; V.append(q0*(1-x)+q1*x-o[i]*(.003*math.sin(x*math.pi)+.0012)); uv.append((t[i], 5+x*stand))
    parts.append((np.array(V), _grid_faces(len(idx), 6, flip=True), uv)); hds.append(np.full(len(V), .05)); sds.append(np.full(len(V), 9.))
    V, Fc, uv = _join(parts); return _attach(h, g, name, V, Fc, uv, attrs=dict(hem_d=np.concatenate(hds), seam_d=np.concatenate(sds)), sub=1, solid=thick)
def patch(h, g, name, rest_point, w, l, off=.004, tilt=0., nx=16, ny=10, thick=.002, round_=.0, flap=.0):
    """rectangular sewn-on piece (pocket, flap, welt) centred on a pattern point; flap>0 lifts the lower edge"""
    p, x, up, n = g.at(rest_point); ca, sa = math.cos(math.radians(tilt)), math.sin(math.radians(tilt)); X = x*ca+up*sa; Y = up*ca-x*sa; V = []; uv = []; hd = []
    for i in range(nx):
        for j in range(ny):
            u, v = i/(nx-1)-.5, j/(ny-1)-.5; q, nr = _snap(g.trunk, p+X*u*w+Y*v*l, off+flap*(.5-v)); V.append(q); uv.append((u*w+11, v*l)); hd.append(min((.5-abs(u))*w, (.5-abs(v))*l))
    V = np.array(V); uu, vv = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(-1, 1, ny), indexing='ij'); uu, vv = uu.ravel(), vv.ravel()
    A_ = np.stack([uu*0+1, uu, vv, uu*uu, uu*vv, vv*vv], 1); V = A_ @ np.linalg.lstsq(A_, V, rcond=None)[0]                # interfaced cloth is stiff: smooth quadratic patch instead of every coat wrinkle
    for _ in range(3): d_ = np.array([_out(g.trunk, q, .0025) for q in V])-V; dn = np.linalg.norm(d_, axis=1).max(); V = V+A_ @ np.linalg.lstsq(A_, d_, rcond=None)[0]+n*min(.004, dn*.35)
    G = V.reshape(nx, ny, 3); return _attach(h, g, name, G.reshape(-1, 3), _grid_faces(nx, ny), uv, attrs=dict(hem_d=hd, seam_d=np.array(hd)*0+9), sub=1, solid=thick)
def buttons(h, g, name, rest_points, r=.010, off=.004, holes=4):
    """four-hole buttons with rim"""
    par = []
    for rp in rest_points:
        p, x, up, n = g.at(rp); p, n = _snap(g.trunk, p, off); prof = [(0, .0012), (.45, .0012), (.68, .0014), (.80, .0026), (.92, .0028), (1, .0018), (1, 0), (.9, -.001)]; N = 28; V = []; F = []
        for q, z in prof:
            for k in range(N): a = 2*math.pi*k/N; V.append(p+(x*math.cos(a)+up*math.sin(a))*r*max(q, 1e-4)+n*z)
        F = _grid_faces(len(prof), N, flip=True); F += [(i*N+N-1, i*N, (i+1)*N, (i+1)*N+N-1) for i in range(len(prof)-1)]; par.append((V, F, np.zeros((len(V), 2))))
        for hx, hy in ((-.2, -.2), (.2, -.2), (-.2, .2), (.2, .2)):                     # thread
            c = p+x*hx*r+up*hy*r+n*.0014; V = [c+(x*math.cos(a)+up*math.sin(a))*r*.09+n*z for z in (0, .0004) for a in np.linspace(0, 2*math.pi, 9)[:-1]]; par.append((V, _grid_faces(2, 8, flip=True)+[tuple(range(8, 16))], np.ones((len(V), 2))))
    V, F, uv = _join(par); return _attach(h, g, name, V, F, uv, sub=0, rigid=False)

# ================================================================= fabric textures (numpy, tileable) and shaders
_tex = {}
def _blur(a, s):
    """periodic gaussian blur via FFT; s = sigma px or (sy, sx)"""
    sy, sx = (s, s) if np.isscalar(s) else s; fy = np.fft.fftfreq(a.shape[0])[:, None]; fx = np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*np.pi**2*((fy*sy)**2+(fx*sx)**2)), a.shape)
def _norm(a, lo=.5, hi=99.5): p, q = np.percentile(a, [lo, hi]); return np.clip((a-p)/(q-p+1e-9), 0, 1)
def tile_knit(n=1024, wales=8, courses=11, rib=False, seed=1):
    """stockinette (or 2x2 rib) made of slanted yarn legs with twist"""
    rng = np.random.default_rng(seed); y, x = np.mgrid[0:n, 0:n]/n; U = x*wales; V = y*courses; H = np.zeros((n, n)); jit = rng.normal(0, .035, (courses, wales, 2, 3))
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            i = (np.floor(U)+di).astype(int); j = (np.floor(V)+dj).astype(int); im, jm = i % wales, j % courses
            for k, s in enumerate((-1, 1)):
                J = jit[jm, im, k]; cx = i+.5+s*.245+J[..., 0]; cy = j+.5+J[..., 1]; a = -s*(.40+J[..., 2]); dx = U-cx; dy = (V-cy)*.80; c, si = np.cos(a), np.sin(a); al = -dx*si+dy*c; ac = dx*c+dy*si
                r2 = (ac/.285)**2+(al/.78)**2; h = np.sqrt(np.clip(1-r2, 0, 1))*(1+.22*al); tw = .06*np.sin((al*2.2+ac*2.0*s)*2*math.pi*2.2); H = np.maximum(H, np.where(r2 < 1, h+tw*h, 0))
    if rib: p = np.cos(U/wales*2*math.pi*2)*.5+.5; p = _ss(.25, .6, p); H = H*(.45+.55*p)+.55*p-.1
    nz = _blur(rng.normal(size=(n, n)), 1.2); H = H+.10*nz/nz.std()*.35; return _norm(H, .2, 99.9)
def tile_twill(n=1024, ends=64, herring=0, seed=2):
    """2/1 twill; returns height and warp mask (1 = warp yarn on top)"""
    rng = np.random.default_rng(seed); y, x = np.mgrid[0:n, 0:n]/n; U = x*ends; V = y*ends; i = np.floor(U).astype(int); j = np.floor(V).astype(int); fu, fv = U-i-.5, V-j-.5
    k = i if not herring else np.where((i//herring) % 2 == 0, i, -i-1); top = ((k+j) % 3) != 0 if not herring else ((k+j) % 4) < 2
    wv = rng.normal(0, 1, ends); wf = rng.normal(0, 1, ends); h = np.where(top, np.sqrt(np.clip(1-(fu*2)**2, 0, 1))+.12*wv[i % ends], np.sqrt(np.clip(1-(fv*2)**2, 0, 1))*.75+.12*wf[j % ends])
    fib = _blur(rng.normal(size=(n, n)), (3, .8)); h = h+.16*fib/fib.std(); return _norm(_blur(h, .8)), _blur(top.astype(float), .7), (wv[i % ends]*.5+.5*_blur(rng.normal(size=(n, n)), (90, 1.5))/_blur(rng.normal(size=(n, n)), (90, 1.5)).std())
def tile_wool(n=1024, seed=3, fibres=26000):
    """felted melton: thousands of short curved fibres"""
    rng = np.random.default_rng(seed); H = np.zeros((n, n)); C = np.zeros((n, n)); a = rng.random(fibres)*2*np.pi; x = rng.random(fibres)*n; y = rng.random(fibres)*n; cur = rng.normal(0, .035, fibres); v = rng.random(fibres); col = rng.normal(0, 1, fibres)
    for s in range(46):
        xi = np.floor(x).astype(int) % n; yi = np.floor(y).astype(int) % n; H[yi, xi] = np.maximum(H[yi, xi], v); C[yi, xi] = np.where(H[yi, xi] <= v, col, C[yi, xi]); x += np.cos(a); y += np.sin(a); a += cur
    big = _blur(rng.normal(size=(n, n)), 14); return _norm(_blur(H, .9)+.28*big/big.std()*.25), _blur(C, .8)
def _img(name, arr):
    im = bpy.data.images.get(name)
    if im: return im
    h, w = arr.shape[:2]; px = np.ones((h, w, 4), 'f4'); 
    for c in range(3): px[..., c] = arr[..., min(c, arr.shape[2]-1)] if arr.ndim == 3 else arr
    im = bpy.data.images.new(name, w, h, alpha=False, float_buffer=False); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.clip(px, 0, 1).ravel()); im.pack(); return im
def _fab(kind):
    """(image name, RGB array: height, mask, streak) ; tile size in m"""
    if kind not in _tex:
        if kind == 'knit': h = tile_knit(); a = np.stack([h, h, h], 2)
        elif kind == 'rib': h = tile_knit(rib=True, seed=5); a = np.stack([h, h, h], 2)
        elif kind in ('denim', 'twill', 'poplin'): h, t, s = tile_twill(); a = np.stack([h, t, np.clip(.5+s*.16, 0, 1)], 2)
        elif kind == 'herring': h, t, s = tile_twill(ends=64, herring=16, seed=6); a = np.stack([h, t, np.clip(.5+s*.16, 0, 1)], 2)
        elif kind == 'wool': h, c = tile_wool(); a = np.stack([h, np.clip(.5+c*.25, 0, 1), h], 2)
        _tex[kind] = a.astype('f4')
    return _img('fab_'+kind, _tex[kind])
class _NT:
    def __init__(s, m): s.nt = m.node_tree; s.p = next(n for n in s.nt.nodes if n.type == 'BSDF_PRINCIPLED')
    def n(s, t, **k):
        x = s.nt.nodes.new('ShaderNode'+t)
        for a, v in k.items(): setattr(x, a, v)
        return x
    def l(s, a, b): s.nt.links.new(a, b)
    def math(s, op, a, b=None, c=None, clamp=False):
        x = s.n('Math', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: s.l(v, x.inputs[i])
        return x.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        x = s.n('Mix', data_type='RGBA', blend_type=mode)
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            elif isinstance(v, tuple): x.inputs[i].default_value = (*v[:3], 1)
            else: s.l(v, x.inputs[i])
        return x.outputs[2]
    def attr(s, name): return s.n('Attribute', attribute_name=name).outputs['Fac']
    def ss(s, a, b, x): m = s.n('MapRange', interpolation_type='SMOOTHSTEP'); m.inputs[1].default_value = a; m.inputs[2].default_value = b; s.l(x, m.inputs[0]); return m.outputs[0]
TILE = dict(knit=.044, rib=.044, denim=.032, twill=.026, poplin=.020, herring=.075, wool=.075)
def fabric_mat(name, kind, color, color2=None, tile=None, depth=None, rough=.88, sheen=.35, sheen_rough=.45, stitch=(), stitch_color=None, stitch_len=.0034, rib_w=0., wash=0., melange=.0, seams=True, pill=0., spec=.25, vary=.10):
    """Woven / knitted cloth. color/color2 linear RGB (color2: weft or second yarn). tile: size of one texture repeat (m); stitch: distances from the hem (m);
    rib_w: width of knitted ribbing at hems (m); wash: denim fading 0..1; melange: yarn colour variation."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    N = _NT(m); p = N.p; tile = tile or TILE[kind]; depth = depth if depth is not None else dict(knit=.0016, rib=.0022, denim=.00022, twill=.00016, poplin=.0001, herring=.00035, wool=.0008)[kind]
    uv = N.n('UVMap', uv_map='UVMap').outputs[0]; nz = N.n('TexNoise'); nz.inputs['Scale'].default_value = 9; nz.inputs['Detail'].default_value = 3; N.l(uv, nz.inputs['Vector'])
    ofs = N.n('VectorMath', operation='MULTIPLY_ADD'); N.l(nz.outputs['Color'], ofs.inputs[0]); ofs.inputs[1].default_value = (tile*.10,)*3 if kind in ('knit', 'rib') else (tile*.05,)*3; N.l(uv, ofs.inputs[2])
    def tx(k, t):
        mp = N.n('Mapping'); mp.inputs['Scale'].default_value = (1/t, 1/t, 1); N.l(ofs.outputs[0], mp.inputs['Vector']); i = N.n('TexImage', interpolation='Cubic'); i.image = _fab(k); N.l(mp.outputs[0], i.inputs['Vector']); s = N.n('SeparateColor'); N.l(i.outputs['Color'], s.inputs[0]); return s.outputs
    A = tx(kind, tile); h, mask, streak = A[0], A[1], A[2]; hem = N.attr('hem_d'); seam = N.attr('seam_d')
    if rib_w:
        R = tx('rib', TILE['rib']*tile/TILE['knit']); f = N.ss(rib_w-.001, rib_w+.001, N.attr('rib_d')); mx = N.n('Mix', data_type='FLOAT'); N.l(f, mx.inputs[0]); N.l(R[0], mx.inputs[2]); N.l(h, mx.inputs[3]); h = mx.outputs[0]
    c1 = color; c2 = color2 or tuple(x*.72 for x in color[:3]); big = N.n('TexNoise'); big.inputs['Scale'].default_value = 5; big.inputs['Detail'].default_value = 5; big.inputs['Roughness'].default_value = .6; N.l(uv, big.inputs['Vector'])
    if kind in ('knit', 'rib'):
        col = N.mix(N.math('POWER', h, .75 if kind == 'rib' or rib_w else 1.), tuple(x*.42 for x in c1[:3]), c1); 
        fz = N.n('TexNoise'); fz.inputs['Scale'].default_value = 900; fz.inputs['Detail'].default_value = 2; N.l(uv, fz.inputs['Vector']); col = N.mix(N.math('MULTIPLY', N.ss(.35, .75, fz.outputs[0]), .35+melange), col, tuple(min(1, x*1.25+.02) for x in c1[:3]))
        if melange: v = N.n('TexNoise'); v.inputs['Scale'].default_value = 260; mpv = N.n('Mapping'); mpv.inputs['Scale'].default_value = (1, 2.4, 1); N.l(uv, mpv.inputs['Vector']); N.l(mpv.outputs[0], v.inputs['Vector']); col = N.mix(N.math('MULTIPLY', N.ss(.45, .65, v.outputs[0]), melange), col, c2)
    elif kind == 'wool':
        col = N.mix(mask, c2, tuple(min(1, x*1.22) for x in c1[:3])); col = N.mix(.22, col, c1); fl = N.n('TexNoise'); fl.inputs['Scale'].default_value = 520; fl.inputs['Detail'].default_value = 3; fl.inputs['Roughness'].default_value = .65; N.l(uv, fl.inputs['Vector'])
        col = N.mix(N.math('MULTIPLY', N.ss(.50, .68, fl.outputs[0]), .42), col, tuple(x*.62 for x in c2[:3])); col = N.mix(N.math('MULTIPLY', N.math('SUBTRACT', 1., N.ss(.30, .45, fl.outputs[0])), .40), col, tuple(min(1, x*1.5+.03) for x in c1[:3]))
    else:
        warp = N.mix(streak, tuple(x*.62 for x in c1[:3]), tuple(min(1, x*1.38) for x in c1[:3])); col = N.mix(mask, c2, warp); col = N.mix(N.math('MULTIPLY', N.math('SUBTRACT', 1., h), .55), col, tuple(x*.25 for x in c1[:3]))
    if wash:
        geo = N.n('NewGeometry'); wn = N.n('TexNoise'); wn.inputs['Scale'].default_value = 26; wn.inputs['Detail'].default_value = 8; wn.inputs['Roughness'].default_value = .7; mpw = N.n('Mapping'); mpw.inputs['Scale'].default_value = (1.6, .5, 1); N.l(uv, mpw.inputs['Vector']); N.l(mpw.outputs[0], wn.inputs['Vector'])
        w = N.math('MULTIPLY', N.math('ADD', N.attr('fade'), N.math('MULTIPLY', N.ss(.45, .72, wn.outputs[0]), .30)), wash); edge = N.math('MULTIPLY', N.math('SUBTRACT', 1., N.ss(.0005, .006, seam)), .30*wash); w = N.math('ADD', w, edge, clamp=True); col = N.mix(w, col, tuple(x*.30+y*.70 for x, y in zip(c1[:3], (.52, .60, .68))))
    hsv = N.n('HueSaturation'); N.l(col, hsv.inputs['Color']); vv = N.n('MapRange'); vv.inputs[1].default_value = .3; vv.inputs[2].default_value = .7; vv.inputs[3].default_value = 1-vary; vv.inputs[4].default_value = 1+vary; N.l(big.outputs[0], vv.inputs[0]); N.l(vv.outputs[0], hsv.inputs['Value']); col = hsv.outputs[0]
    # height stack in metres
    H = N.math('MULTIPLY', h, depth)
    if seams:
        g = N.math('SUBTRACT', 1., N.ss(0., .0022, seam)); H = N.math('SUBTRACT', H, N.math('MULTIPLY', g, .0016)); pk = N.n('TexNoise'); pk.inputs['Scale'].default_value = 130; N.l(uv, pk.inputs['Vector']); H = N.math('ADD', H, N.math('MULTIPLY', N.math('MULTIPLY', N.math('SUBTRACT', 1., N.ss(.002, .014, seam)), pk.outputs[0]), .0011)); col = N.mix(N.math('MULTIPLY', g, .45), col, tuple(x*.3 for x in c1[:3]))
    if stitch:
        sp = N.n('SeparateXYZ'); N.l(uv, sp.inputs[0]); ph = N.math('FRACT', N.math('DIVIDE', N.math('ADD', sp.outputs[0], sp.outputs[1]), stitch_len)); dash = N.math('MULTIPLY', N.ss(.10, .2, ph), N.math('SUBTRACT', 1., N.ss(.72, .82, ph)))
        for q in stitch:
            line = N.math('SUBTRACT', 1., N.ss(.0003, .0006, N.math('ABSOLUTE', N.math('SUBTRACT', hem, q)))); groove = N.math('SUBTRACT', 1., N.ss(.0004, .0025, N.math('ABSOLUTE', N.math('SUBTRACT', hem, q)))); th = N.math('MULTIPLY', line, dash)
            H = N.math('ADD', N.math('SUBTRACT', H, N.math('MULTIPLY', groove, .0009)), N.math('MULTIPLY', th, .0007)); col = N.mix(th, col, stitch_color or tuple(x*.7 for x in c1[:3]))
    b = N.n('Bump'); b.inputs['Strength'].default_value = 1.; b.inputs['Distance'].default_value = 1.; N.l(H, b.inputs['Height']); N.l(b.outputs[0], p.inputs['Normal']); N.l(col, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = spec if kind not in ('wool', 'herring', 'knit', 'rib') else spec*.5; p.inputs['Sheen Weight'].default_value = sheen; p.inputs['Sheen Roughness'].default_value = sheen_rough; p.inputs['Sheen Tint'].default_value = (*[min(1, x*.6+.4) for x in c1[:3]], 1); return m
def leather_mat(name, color, rough=.42, grain=950, depth=.00035, wear=.25, image=None, coat=.0, stitch=0.):
    """grained leather with pores, creases and polished highlights; image multiplies an existing texture"""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    N = _NT(m); p = N.p; tc = N.n('TexCoord'); o = tc.outputs['Object']; v = N.n('TexVoronoi', feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value = grain; N.l(o, v.inputs['Vector']); g = N.ss(0, .35, v.outputs[0]); n = N.n('TexNoise'); n.inputs['Scale'].default_value = 60; n.inputs['Detail'].default_value = 7; N.l(o, n.inputs['Vector'])
    col = N.mix(N.math('MULTIPLY', N.ss(.45, .75, n.outputs[0]), wear), tuple(color), tuple(min(1, x*1.9+.02) for x in color)); col = N.mix(N.math('MULTIPLY', N.math('SUBTRACT', 1., g), .5), col, tuple(x*.35 for x in color))
    if image: t = N.n('TexImage'); t.image = bpy.data.images.load(image, check_existing=True); bw = N.n('RGBToBW'); N.l(t.outputs['Color'], bw.inputs[0]); r = N.n('MapRange'); r.inputs[1].default_value = .02; r.inputs[2].default_value = .4; r.inputs[3].default_value = .35; r.inputs[4].default_value = 1.35; N.l(bw.outputs[0], r.inputs[0]); hv = N.n('HueSaturation'); N.l(col, hv.inputs['Color']); N.l(r.outputs[0], hv.inputs['Value']); col = hv.outputs[0]
    H = N.math('ADD', N.math('MULTIPLY', g, depth), N.math('MULTIPLY', n.outputs[0], depth*2.5))
    if stitch:                                                                             # saddle stitch along the edges + burnished edge
        hem = N.attr('hem_d'); sp = N.n('SeparateXYZ'); N.l(o, sp.inputs[0]); ph = N.math('FRACT', N.math('DIVIDE', N.math('ADD', sp.outputs[0], N.math('MULTIPLY', sp.outputs[2], .93)), .0042)); dd = N.math('ABSOLUTE', N.math('SUBTRACT', hem, stitch)); th = N.math('MULTIPLY', N.math('SUBTRACT', 1., N.ss(.0003, .0007, dd)), N.math('MULTIPLY', N.ss(.12, .22, ph), N.math('SUBTRACT', 1., N.ss(.70, .82, ph))))
        H = N.math('ADD', N.math('SUBTRACT', H, N.math('MULTIPLY', N.math('SUBTRACT', 1., N.ss(.0004, .0022, dd)), .0009)), N.math('MULTIPLY', th, .0007)); col = N.mix(th, col, tuple(min(1, x*4+.05) for x in color)); col = N.mix(N.math('MULTIPLY', N.math('SUBTRACT', 1., N.ss(0., .0012, hem)), .7), col, tuple(x*.4 for x in color))
    b = N.n('Bump'); b.inputs['Distance'].default_value = 1; N.l(H, b.inputs['Height']); N.l(b.outputs[0], p.inputs['Normal']); N.l(col, p.inputs['Base Color'])
    rr = N.n('MapRange'); rr.inputs[1].default_value = .3; rr.inputs[2].default_value = .7; rr.inputs[3].default_value = rough-.1; rr.inputs[4].default_value = rough+.14; N.l(n.outputs[0], rr.inputs[0]); N.l(rr.outputs[0], p.inputs['Roughness']); p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .2; return m
def horn_mat(name='button_horn', color=(.05, .03, .02)):
    m = leather_mat(name, color, rough=.25, grain=30, depth=.00005, wear=.9); return m
def set_mat(ob, m): ob.data.materials.clear(); ob.data.materials.append(m); return ob

# ================================================================= scarf, bags, cup
def _body_bvh(h, B, inflate=0.):
    co = B.co+_normals(B.co, B.faces)*inflate; return BVHTree.FromPolygons(deform(h, B.W, co).tolist(), B.faces), deform(h, B.W, co)
def scarf(h, B, carrier, statics, mat, name='scarf', rx=.105, ry=.130, height=.30, turns=1, tail=(.045, .50, .17), voxel=.0095, fringe=True, seed=4, thick=.0045, frames=46, cache=True, tail_side=1):
    """A soft scarf: a wide tube dropped over the head level onto the shoulders (cloth simulation, natural folds) + one hanging tail with fringe.
    statics: list of (posed vertices, faces) used as collision (body, coat). carrier: Garment that gives the rig weights."""
    k = _key(h, name, 's2', rx, ry, height, tail, voxel, seed, frames, tail_side, [len(q) for q, _ in statics], round(float(carrier.posed.sum()), 1)); p = os.path.join(CACHE, f'{h.name}_{name}_{k}.npz'); a, b = neck_axis(h); rng = np.random.default_rng(seed)
    n = int(2*math.pi*(rx+ry)/2/voxel); m = int(height/voxel); th = np.linspace(0, 2*np.pi, n, endpoint=False); c = a*.35+b*.65; z0 = a[2]+.030; V = []; ph = rng.random(6)*6.28
    for i in range(n):
        for j in range(m):
            v = j/(m-1); w = 1-.17*v*v+.05*math.sin(3*th[i]+ph[0]+v*5)+.04*math.sin(5*th[i]+ph[1]-v*7)+.10*(1-v)**2; tl = .025*math.cos(th[i])*(1-v)
            V.append((c[0]+math.sin(th[i])*rx*w, c[1]-math.cos(th[i])*ry*w-.012, z0+v*height-tl))
    F = _grid_faces(n, m, closed=True, flip=True); uv = np.array([(i*voxel, j*voxel) for i in range(n) for j in range(m)]); off = len(V)
    fronts = [(BVHTree.FromPolygons(np.asarray(q).tolist(), f), f) for q, f in statics]; tx, tl, tw = tail; nt = int(tw/voxel); mt = int(tl/voxel)
    for i in range(nt):
        for j in range(mt):
            u = i/(nt-1)-.5; x = c[0]+tail_side*tx+u*tw*(.50+.50*min(1, j*voxel/.20)); zt = a[2]-.012-j*voxel; yy = []
            for q, f in fronts:
                hit = q.ray_cast(Vector((x, -1.5, zt)), Vector((0, 1, 0)))
                if hit[0] is not None: yy.append(hit[0].y)
            V.append((x, (min(yy) if yy else c[1]-ry)-.012-.004*math.sin(u*14+ph[2]), zt))
    F += _grid_faces(nt, mt, off); uv = np.concatenate([uv, [(i*voxel+3, -j*voxel) for i in range(nt) for j in range(mt)]]); V = np.array(V, float)
    if cache and os.path.exists(p): Q = np.load(p)['q']
    else:
        import time; t0 = time.time(); sc = bpy.context.scene; me = bpy.data.meshes.new('sc'); me.from_pydata(V.tolist(), [], F); ob = _obj('sc', me, h.col); cols = []
        for q, f in statics:
            mc = bpy.data.meshes.new('st'); mc.from_pydata(np.asarray(q).tolist(), [], f); o = _obj('st', mc, h.col); o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .004; o.collision.cloth_friction = 14; o.collision.damping = .8; cols.append(o)
        pin = np.zeros(len(V)); jt = np.tile(np.arange(mt), nt); pin[off:] = (jt < 3)*1.
        cm = ob.modifiers.new('cloth', 'CLOTH'); s = cm.settings; Fz = CLOTH['scarf']; s.quality = 6; s.mass = Fz['mass']; s.tension_stiffness = s.compression_stiffness = Fz['tension']; s.shear_stiffness = Fz['shear']; s.bending_stiffness = Fz['bend']; s.air_damping = 3; s.vertex_group_mass = _vg(ob, 'pin', pin)
        cs = cm.collision_settings; cs.collision_quality = 3; cs.distance_min = .004; cs.use_self_collision = True; cs.self_distance_min = .0045; cs.friction = 12; cm.point_cache.frame_end = frames; sc.frame_start = 1; sc.frame_end = frames
        for f in range(1, frames+1): sc.frame_set(f)
        Q = _co(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data); [bpy.data.objects.remove(o) for o in cols+[ob]]; sc.frame_set(1); os.makedirs(CACHE, exist_ok=True); np.savez_compressed(p, q=Q); print(f'  sim scarf {len(Q)} verts {time.time()-t0:.0f}s')
    E = np.unique(np.sort(np.array([[f[a_], f[(a_+1) % 4]] for f in F for a_ in range(4)]), 1), axis=0); Q = laplace(Q, E, 2, .5); rim = np.concatenate([[1-_ss(.0, .035, min(j, m-1-j)*voxel) for i in range(n) for j in range(m)], np.zeros(nt*mt)]); Q = laplace(Q, E, 14, .5, rim); Q = push_out(Q, E, [BVHTree.FromPolygons(np.asarray(q_).tolist(), f_) for q_, f_ in statics], .008, 3); hd = np.concatenate([[min(j, m-1-j)*voxel for i in range(n) for j in range(m)], [min(min(i, nt-1-i), mt-1-j)*voxel for i in range(nt) for j in range(mt)]])
    ob = _attach(h, carrier, name, Q, F, uv, wrap=n*voxel, attrs=dict(hem_d=hd, seam_d=hd*0+9), sub=1, solid=-thick); relax_uv(ob.data, Q, it=250); set_mat(ob, mat); ob.modifiers['solid'].offset = 0
    if fringe:                                                                              # twisted tassels on the tail end
        par = []; T = Q[off:].reshape(nt, mt, 3); step = max(1, int(round(.009/voxel)))
        for i in range(0, nt, step):
            e = T[i, -1]; d = T[i, -1]-T[i, -6]; d /= np.linalg.norm(d)
            for s_ in range(1):
                L = .060+rng.normal(0, .005); sw = rng.normal(0, .10, 3); N_ = 10; R = 6; C = np.array([e-d*.004+(d*u+np.array([0, 0, -1])*u*u*.5+sw*u*u*.35)*L for u in np.linspace(0, 1, N_)]); X = np.cross(d, [0, 1, .01]); X /= np.linalg.norm(X); Y = np.cross(d, X); r0 = .0024
                Vv = [C[q]+(X*math.cos(2*math.pi*k_/R+q*.9)+Y*math.sin(2*math.pi*k_/R+q*.9))*r0*(1+.25*math.sin(q*2.1)+.5*max(0, q-7)/3) for q in range(N_) for k_ in range(R)]; par.append((Vv, _grid_faces(N_, R)+[(q*R+R-1, q*R, (q+1)*R, (q+1)*R+R-1) for q in range(N_-1)], [(k_*.002, q*.006) for q in range(N_) for k_ in range(R)]))
        A, G, U = _join(par); fo = _attach(h, carrier, name+'_fringe', A, G, U, attrs=dict(hem_d=np.full(len(A), .05), seam_d=np.full(len(A), 9.)), sub=1); set_mat(fo, mat)
    return ob
def _hull2(P):
    P = sorted(map(tuple, P)); 
    def half(P):
        H = []
        for p in P:
            while len(H) > 1 and (H[-1][0]-H[-2][0])*(p[1]-H[-2][1])-(H[-1][1]-H[-2][1])*(p[0]-H[-2][0]) <= 0: H.pop()
            H.append(p)
        return H
    a, b = half(P), half(P[::-1]); return np.array(a[:-1]+b[:-1])
def strap_path(points, p_top, p_low, width=.03, half=.055):
    """taut strap over a shoulder: convex hull of a slice of the clothed body through p_top (shoulder) and p_low (bag). Returns ordered 3D points, front side first."""
    p_top, p_low = np.asarray(p_top), np.asarray(p_low); d = p_top-p_low; d /= np.linalg.norm(d); f = np.array([0, -1., 0]); f -= d*(f @ d); f /= np.linalg.norm(f); nrm = np.cross(d, f); rel = points-p_low; s = np.abs(rel @ nrm) < width*.7; q = np.stack([rel[s] @ f, rel[s] @ d], 1); q = q[q[:, 1] > -.02]
    H = _hull2(np.concatenate([q, [[half, 0], [-half, 0]]])); i = np.argmax(H[:, 0]-H[:, 1]*3); H = np.roll(H, -i, 0); H3 = p_low+H[:, :1]*f+H[:, 1:]*d
    return H3, f, d, nrm
def ribbon(path, side, w, m=5, crown=.0):
    n = len(path); T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; S = side-T*(T @ side)[:, None]; S /= np.linalg.norm(S, axis=1)[:, None]; N = np.cross(S, T); V = np.array([path[i]+S[i]*(j/(m-1)-.5)*w+N[i]*crown*(1-(2*j/(m-1)-1)**2) for i in range(n) for j in range(m)]); return V, _grid_faces(n, m), np.array([((j/(m-1)-.5)*w, i*.01) for i in range(n) for j in range(m)])
def rounded_box(name, sx, sy, sz, r=.02, sag=.01, col=None, seg=4):
    """soft bag body: bevelled, slightly slumped box; origin at the top centre"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); [setattr(v, 'co', Vector((v.co.x*sx, v.co.y*sy, (v.co.z-.5)*sz))) for v in bm.verts]; bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=seg, affect='EDGES', profile=.5); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True)
    for v in bm.verts:
        t = -v.co.z/sz; v.co.y *= .62+.55*math.sin(min(1, t*1.15)*math.pi*.55); v.co.x *= .94+.08*t; v.co.y += sag*math.sin(v.co.x*31+2)*math.sin(t*9)*.5; v.co.z += -.006*math.cos(v.co.x/sx*math.pi)*(t < .2)
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); return _obj(name, me, col)
def metal_mat(name='bag_metal', color=(.62, .47, .26), rough=.28):
    """brushed brass / nickel for rings and buckles"""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    N = _NT(m); N.p.inputs['Base Color'].default_value = (*color, 1); N.p.inputs['Metallic'].default_value = 1; n = N.n('TexNoise'); n.inputs['Scale'].default_value = 300; r = N.n('MapRange'); r.inputs[3].default_value = rough-.08; r.inputs[4].default_value = rough+.18; N.l(n.outputs[0], r.inputs[0]); N.l(r.outputs[0], N.p.inputs['Roughness']); return m
def _bag_body(sx, sy, sz, n=72, m=30, slump=1., seed=1):
    """soft leather body: superellipse sections, fuller at the bottom, sagging top edge, dented faces. returns (V, F, section function)"""
    rng = np.random.default_rng(seed); ph = rng.random(6)*6.28; th = np.linspace(0, 2*np.pi, n, endpoint=False)
    def sec(t, th):                                                                        # t: 0 top .. 1 bottom
        a = sx/2*(.93+.07*_ss(0, .6, t)-.02*_ss(.85, 1, t)); b = sy/2*(.34+.66*_ss(-.05, .75, t)**.8); e = .42; c, s_ = np.cos(th), np.sin(th); x = a*np.sign(c)*np.abs(c)**e; y = b*np.sign(s_)*np.abs(s_)**(e*1.35)
        y = y*(1+slump*(.05*np.sin(x*30+ph[0]+t*4)+.05*np.sin(x*17-t*9+ph[1]))); z = -t*sz-slump*.007*np.cos(x/sx*np.pi)*(1-t)**2+slump*.003*np.sin(x*24+ph[2])*(1-t); return np.stack([x, y, z*np.ones_like(x)], -1)
    ts = np.concatenate([[0, .012, .035], np.linspace(.07, .93, m-6), [.965, .988, 1.]]); ins = np.interp(ts, [0, .012, .035, .07, .93, .965, .988, 1.], [.80, .93, .985, 1, 1, .985, .93, .80]); V = []
    for t, k in zip(ts, ins): q = sec(t, th); w = 1-k; q[:, 0] -= np.sign(q[:, 0])*np.minimum(np.abs(q[:, 0]), w*sy*.55); q[:, 1] *= k; V.append(q)
    V = np.concatenate(V); F = [(i*n+k, (i+1)*n+k, (i+1)*n+(k+1) % n, i*n+(k+1) % n) for i in range(len(ts)-1) for k in range(n)]; F = [f[::-1] for f in F]; F += [tuple(range(n)), tuple(range((len(ts)-1)*n, len(ts)*n))[::-1]]; return V, F, sec
def _bag_flap(sx, sy, sz, sec, drop=.62, n=44, m=26, gap=.0022):
    """flap: from the back edge over the top, down the front (local -y), rounded lower corners"""
    V = []; hd = []
    for j in range(m):
        s_ = j/(m-1); 
        for i in range(n):
            u = 2*i/(n-1)-1; x = u*sx/2*.985; lim = drop*(1-.30*max(0, (abs(u)-.72)/.28)**2.2); arc = s_*(lim+sy*.40/sz); top = sy*.40/sz
            if arc < top: q = arc/top; y = sy*.20*(1-2*q); z = -.007*math.cos(x/sx*math.pi)+.0045*math.sin(q*math.pi)+gap
            else:
                t = arc-top; b = sy/2*(.34+.66*float(_ss(-.05, .75, t))**.8); y = -(b*(1-abs(u)**5*.35)+gap+.0025*math.sin(min(1, t/.2)*math.pi/2)+.004*float(_ss(.75, 1, s_))*abs(u)**2); z = -t*sz-.007*math.cos(x/sx*math.pi)*(1-t)**2
                if t < .06: k = t/.06; y = y*k+(-sy*.20)*(1-k)
            V.append((x, y, z)); hd.append(min((1-abs(u))*sx/2, (1-s_)*lim*sz))
    return np.array(V), _grid_faces(m, n), np.array(hd)
def _torus(c, X, Y, R1, R2, r, n=28, k=8, half=False):
    Zz = np.cross(X, Y); V = []; 
    for i in range(n): a = 2*math.pi*i/n; o = X*math.cos(a)*R1+Y*math.sin(a)*R2; d = o/np.linalg.norm(o); V += [c+o+(d*math.cos(b)+Zz*math.sin(b))*r for b in np.linspace(0, 2*math.pi, k, endpoint=False)]
    return np.array(V), [(i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+(j+1) % k, i*k+(j+1) % k) for i in range(n) for j in range(k)]
def leather_bag(h, name, size, mat, flap=True, metal=None, seed=1, rings=()):
    """satchel in local coordinates (x wide, front = -y, origin = top centre): body, flap with topstitching, strap tabs, rings, turn lock.  Returns list of objects"""
    sx, sy, sz = size; metal = metal or metal_mat(); V, F, sec = _bag_body(sx, sy, sz, seed=seed); out = []; X, Y, Z = np.eye(3)
    def mk(nm, V, F, m, sub=1, solid=None, hd=None):
        me = bpy.data.meshes.new(nm); me.from_pydata(np.asarray(V).tolist(), [], F); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); _attr(me, 'hem_d', hd if hd is not None else np.full(len(V), .05)); me.update(); o = _obj(f'{h.name}_{name}{nm}', me, h.col); set_mat(o, m); out.append(o)
        if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = 0; q.render_levels = sub
        if solid: q = o.modifiers.new('solid', 'SOLIDIFY'); q.thickness = solid; q.offset = 1
        return o
    zz = V[:, 2]; mk('', V, F, mat, hd=np.abs(np.abs(V[:, 0])-sx*.47)+.004*0)
    if flap:
        v, f, hd = _bag_flap(sx, sy, sz, sec); mk('_flap', v, [q[::-1] for q in f], mat, solid=.0024, hd=hd); i = np.argmin(np.abs(v[:, 0])+np.abs(hd-.030)+9*(v[:, 1] > 0)); c = v[i]-Y*.0055
        a, b = _torus(c, X, Z, .013, .009, .0022); bx = [(c+X*x+Z*z+Y*y) for y in (.0025, -.0012) for x, z in ((-.013, -.009), (.013, -.009), (.013, .009), (-.013, .009))]; v3, f3, _ = _join([(a, b, np.zeros((len(a), 2))), (np.array(bx), [(0, 1, 2, 3)[::-1], (4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (0, 1, 5, 4), (3, 7, 6, 2)], np.zeros((8, 2))), _torus(c-Y*.004, X*.35, Z, .012, .0075, .0016)+(np.zeros((224, 2)),)]); mk('_lock', v3, f3, metal, 0)
    par = []; tabs = []
    for r in rings:
        r = np.asarray(r, float); par.append(_torus(r, X if abs(r[0]) < sx*.3 else Y, Z, .017, .012, .0020)+(np.zeros((224, 2)),)); w = .011; T_ = X if abs(r[0]) < sx*.3 else Y; q = [(r+T_*x+Z*(z-.012)+np.cross(T_, Z)*y) for y in (-.0032, .0032) for z in (.004, -.006, -.016, -.030) for x in (-w, 0, w)]; f = _grid_faces(4, 3)+_grid_faces(4, 3, 12, flip=True); tabs.append((np.array(q), f, np.zeros((24, 2))))
    if par: v, f, _ = _join(par); mk('_rings', v, f, metal, 0); v, f, _ = _join(tabs); mk('_tabs', v, f, mat, 1, .0018, np.tile([.001, .011, .001], len(v)//3))
    return out
def cloth_fuzz(h, key, per_cm2=25, length=.0025, width=.00006, color=(.5, .4, .3), seed=7, z_min=None, lift=0., curl=.8, max_n=260000):
    """Thousands of real protruding fibres (thin mesh blades) on a garment part: breaks the CG-clean silhouette of wool and knitwear, glows in back light.
    They carry the garment's rig weights and so follow every animation.  z_min: only above this rest height (m)."""
    ob = h.parts[key]; me = ob.data; co = _co(me); ix = {b: i for i, b in enumerate(h.bones)}; gi = {g.index: ix[g.name] for g in ob.vertex_groups if g.name in ix}; Wq = np.zeros((len(co), len(ix)))
    for v in me.vertices:
        for q in v.groups:
            if q.group in gi: Wq[v.index, gi[q.group]] = round(q.weight*50)/50
    M = np.einsum('vb,bij->vij', Wq/Wq.sum(1, keepdims=True).clip(1e-9), bone_matrices(h)); rest_z = co[:, 2].copy(); co = np.einsum('vij,vj->vi', M[:, :3, :3], co)+M[:, :3, 3]     # work in the posed space
    me.calc_loop_triangles(); tr = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', tr); tr = tr.reshape(-1, 3); keep = np.ones(len(tr), bool)
    if z_min is not None: keep &= rest_z[tr].mean(1) > z_min
    if 'mask' in ob.modifiers:
        g = ob.vertex_groups[ob.modifiers['mask'].vertex_group].index; sh = np.array([any(q.group == g and q.weight > .5 for q in v.groups) for v in me.vertices]); keep &= sh[tr].all(1)
    tr = tr[keep]; a, b, c_ = co[tr[:, 0]], co[tr[:, 1]], co[tr[:, 2]]; fn = np.cross(b-a, c_-a); ar = np.linalg.norm(fn, axis=1)/2; n = int(min(max_n, ar.sum()*1e4*per_cm2)); rng = np.random.default_rng(seed); t = rng.choice(len(tr), n, p=ar/ar.sum()); r1 = np.sqrt(rng.random(n)); r2 = rng.random(n); w3 = np.stack([1-r1, r1*(1-r2), r1*r2], 1)
    no = np.zeros_like(co); [np.add.at(no, tr[:, q], fn) for q in range(3)]; no /= np.linalg.norm(no, axis=1)[:, None].clip(1e-12); P = (co[tr[t]]*w3[..., None]).sum(1); N = (no[tr[t]]*w3[..., None]).sum(1); N /= np.linalg.norm(N, axis=1)[:, None].clip(1e-9); rv = rng.normal(size=(n, 3)); rv -= N*(rv*N).sum(1)[:, None]; rv /= np.linalg.norm(rv, axis=1)[:, None].clip(1e-9); L = length*rng.lognormal(-.15, .5, n)[:, None]; lean = rng.uniform(.2, 1.5, n)[:, None]
    d = N+rv*lean; d /= np.linalg.norm(d, axis=1)[:, None]; bend = np.cross(N, rv)*rng.normal(0, curl, n)[:, None]-N*rng.uniform(0, .55, n)[:, None]; P = P+N*(lift-.0004); sd = np.cross(d, rng.normal(size=(n, 3))); sd /= np.linalg.norm(sd, axis=1)[:, None].clip(1e-9); lev = [(0, 1.), (.38, .9), (.72, .65), (1., 0)]; V = []
    for x, k in lev[:-1]: q = P+d*L*x+bend*L*x*x*.6; V += [q-sd*width*k/2, q+sd*width*k/2]
    V.append(P+d*L+bend*L*.6); V = np.stack(V, 1); Mi = np.linalg.inv(M[tr[t, 0]][:, :3, :3]); V = np.einsum('fij,fkj->fki', Mi, V-M[tr[t, 0]][:, None, :3, 3]).reshape(-1, 3); o = np.arange(n)*7; Q = np.concatenate([np.stack([o, o+1, o+3, o+2], 1), np.stack([o+2, o+3, o+5, o+4], 1)]); T = np.stack([o+4, o+5, o+6], 1); lv = np.concatenate([Q.ravel(), T.ravel()]); sz = np.concatenate([np.full(len(Q), 4), np.full(n, 3)])
    fm = bpy.data.meshes.new(key+'_fuzz'); fm.vertices.add(len(V)); fm.vertices.foreach_set('co', V.astype('f4').ravel()); fm.loops.add(len(lv)); fm.loops.foreach_set('vertex_index', lv.astype('i4')); fm.polygons.add(len(sz)); fm.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(sz)[:-1]]).astype('i4')); fm.update(calc_edges=True)
    fo = _obj(f'{h.name}_{key}_fuzz', fm, h.col); src = tr[t, 0]; order = np.argsort(src, kind='stable'); names = {g.index: g.name for g in ob.vertex_groups}; bones = set(h.bones); by = {}
    st = np.searchsorted(src[order], np.arange(len(co)+1))
    for v in me.vertices:
        fs = order[st[v.index]:st[v.index+1]]
        if len(fs):
            for q in v.groups:
                if names[q.group] in bones: by.setdefault((names[q.group], round(q.weight*50)), []).append(fs)
    for (nm, w), fs in by.items():
        if w: g = fo.vertex_groups.get(nm) or fo.vertex_groups.new(name=nm); f = np.concatenate(fs); g.add((f[:, None]*7+np.arange(7)).ravel().tolist(), w/50, 'REPLACE')
    m = fo.modifiers.new('rig', 'ARMATURE'); m.object = h.rig; m.use_deform_preserve_volume = False; fo.parent = h.rig; h.parts[key+'_fuzz'] = fo; nm = f'{h.name}_{key}_fuzz'; mt = bpy.data.materials.new(nm)
    if mt.node_tree is None: mt.use_nodes = True
    N_ = _NT(mt); nt = mt.node_tree; df = N_.n('BsdfDiffuse'); tl = N_.n('BsdfTranslucent'); mx = N_.n('MixShader'); mx.inputs[0].default_value = .45; cc = (*[min(1, x*1.15+.01) for x in color[:3]], 1); df.inputs[0].default_value = cc; tl.inputs[0].default_value = cc; N_.l(df.outputs[0], mx.inputs[1]); N_.l(tl.outputs[0], mx.inputs[2]); out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); N_.l(mx.outputs[0], out.inputs['Surface']); nt.nodes.remove(N_.p); set_mat(fo, mt); return fo
def _lathe(prof, seg=64):
    V = [(r*math.cos(2*math.pi*k/seg), r*math.sin(2*math.pi*k/seg), z) for r, z in prof for k in range(seg)]; F = [(i*seg+k, i*seg+(k+1) % seg, (i+1)*seg+(k+1) % seg, (i+1)*seg+k) for i in range(len(prof)-1) for k in range(seg)]; return V, F
def follow(h, ob, bone):
    """rigidly attach an object placed in the current pose to a bone"""
    bpy.context.view_layer.update(); mw = ob.matrix_world.copy(); ob.parent = h.rig; ob.parent_type = 'BONE'; ob.parent_bone = bone; pb = h.rig.pose.bones[bone]; pm = h.rig.matrix_world @ pb.matrix @ Matrix.Translation((0, pb.bone.length, 0)); ob.matrix_parent_inverse = Matrix.Identity(4); ob.matrix_basis = pm.inverted() @ mw; bpy.context.view_layer.update(); return ob
def coffee_cup(h, side='.R', key='cup', tilt=(0, 0, 0), r=.0385, H=.108):
    """paper cup with kraft sleeve and lid, placed in the grip of the hand"""
    pb = h.rig.pose.bones; mw = h.rig.matrix_world; g = lambda n, t=False: np.array(mw @ (pb[n+side].tail if t else pb[n+side].head)); pts = [g(f'finger{i}-{j}', j == 3) for i in (2, 3, 4) for j in (1, 2, 3)]+[g('finger1-3', True), g('finger1-2')]; P = np.array(pts)[:, :2]
    # centre: least squares circle of the finger chain in the horizontal plane
    A = np.c_[2*P, np.ones(len(P))]; s = np.linalg.lstsq(A, (P**2).sum(1), rcond=None)[0]; c = s[:2]; zc = np.mean([g('finger3-2')[2], g('finger4-2')[2]]); R = math.sqrt(max(1e-6, s[2]+c @ c)); col = h.col; out = []
    print('  cup fit radius', round(R, 4))
    body = [(0.001, 0), (r*.74, 0), (r*.755, .002), (r*.76, .004), (r, H), (r*1.035, H+.0015), (r*1.045, H+.0035), (r*1.03, H+.0055), (r*.99, H+.004), (r*.97, H-.01)]; lid = [(r*1.035, H+.0005), (r*1.075, H+.001), (r*1.075, H+.0055), (r*1.03, H+.0070), (r*.985, H+.0075), (r*.965, H+.0165), (r*.94, H+.0185), (r*.90, H+.0185), (r*.88, H+.0150), (r*.86, H+.0135), (.001, H+.0135)]; k = lambda z: r*(.755+.245*(z/H)); slv = [(k(z)+.0004, z) for z in (.030,)]+[(k(z)+.0012, z) for z in (.0302, .05, .07, .0858)]+[(k(.086)+.0004, .086)]
    from common import simple_mat
    for nme, pr, colr, ro in (('cup', body, (.78, .76, .72, 1), .45), ('sleeve', slv, (.30, .17, .085, 1), .85), ('lid', lid, (.018, .017, .016, 1), .32)):
        V, F = _lathe(pr); me = bpy.data.meshes.new(nme); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); o = _obj(f'{h.name}_{key}_{nme}', me, col); m = simple_mat(f'{key}_{nme}', color=colr, rough=ro)
        if nme == 'sleeve':
            N = _NT(m); tc = N.n('TexCoord'); w = N.n('TexNoise'); w.inputs['Scale'].default_value = 420; w.inputs['Detail'].default_value = 5; N.l(tc.outputs['Object'], w.inputs['Vector']); N.l(N.mix(N.ss(.35, .7, w.outputs[0]), (.21, .115, .055), (.36, .22, .115)), N.p.inputs['Base Color']); b = N.n('Bump'); b.inputs['Distance'].default_value = .0003; N.l(w.outputs[0], b.inputs['Height']); N.l(b.outputs[0], N.p.inputs['Normal'])
        o.data.materials.append(m); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(50); o.location = (c[0], c[1], zc-.056); o.rotation_euler = [math.radians(t) for t in tilt]; bpy.context.view_layer.update(); follow(h, o, 'wrist'+side); h.parts[f'{key}_{nme}'] = o; out.append(o)
    return out
def shoulder_bag(h, garments, B, side=-1, mat=None, size=(.30, .095, .25), key='bag', low=(.0, .03, -.02), strap_w=.028, metal=None, lap_ok=True, yaw=14):
    """leather bag hanging at the hip on a taut strap over the shoulder (side=-1: her right)"""
    S = '.L' if side > 0 else '.R'; mw = h.rig.matrix_world; pb = h.rig.pose.bones; sh = np.array(mw @ pb['shoulder01'+S].head)*.45+np.array(mw @ pb['upperarm01'+S].head)*.55; hip = np.array(mw @ pb['upperleg01'+S].head); pts = np.concatenate([g.posed for g in garments]); torso = garments[-1]; arm = sum(torso.W[:, B.ix[b+S]] for b in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist')); P = torso.posed[arm < .35]
    lowp = hip+np.array([side*.0, 0, .02])+np.array(low)*[side, 1, 1]; near = P[(np.abs(P[:, 2]-lowp[2]) < .03)]; lowp[0] = (near[:, 0].max()+.030) if side > 0 else (near[:, 0].min()-.030); H3, f, d, nrm = strap_path(P, sh, lowp, half=size[0]*.5-.004); path, _ = _resample(H3, 150); path = _smooth1(path, 3); cen = path.mean(0); outw = path-cen; outw /= np.linalg.norm(outw, axis=1)[:, None]; path = path+outw*.004; path = np.array([_out(torso.bvh, q, .005) for q in path])
    lp = h.parts.get('lapels')
    if lap_ok and lp: bl = bvh_posed(h, lp); path = np.array([_out(bl, _out(bl, q, .011), .011) if (r_ := bl.find_nearest(Vector(q), .035))[0] is not None else q for q in path])
    path = _smooth1(path, 6)
    surf = [torso.bvh]+([bvh_posed(h, lp)] if lap_ok and lp else []); m_ = 5
    for it in range(4):                                                                    # lift the strap over everything seen from outside (coat, lapels, collar)
        lift = np.zeros(len(path))
        for i, q in enumerate(path):
            N_ = outw[i]
            for k_ in (-.5, -.25, 0, .25, .5):
                o_ = q+nrm*strap_w*k_
                for bv in surf:
                    hit = bv.ray_cast(Vector(o_+N_*.05), Vector(-N_), .05)
                    if hit[0] is not None: lift[i] = max(lift[i], .05-hit[3]+.0035)
        lift = np.maximum(lift, np.convolve(np.pad(lift, 4, 'edge'), np.ones(9)/9, 'valid')); path = path+outw*lift[:, None]
        if it < 3: path = _smooth1(path, 2)
    V, F, uv = ribbon(path, nrm, strap_w, 5, .0008); st = _attach(h, torso, key+'_strap', V, F, uv, sub=1, solid=.0032); set_mat(st, mat); st.modifiers['solid'].offset = 0
    rx = size[0]/2-.002; obs = leather_bag(h, key, size, mat, True, metal, rings=((rx, 0, -.012), (-rx, 0, -.012)))
    for o in obs: o.rotation_euler = (math.radians(3), math.radians(-side*4), math.radians(side*(90-yaw))); o.location = Vector(lowp)+Vector((side*(size[1]*.5-.012), 0, .006)); bpy.context.view_layer.update(); follow(h, o, 'pelvis'+S); h.parts[o.name.split('_', 1)[1]] = o
    return path
def _out(bv, q, m):
    r = bv.find_nearest(Vector(q), .08)
    if r[0] is None: return q
    d = (Vector(q)-r[0]).dot(r[1]); return np.array(r[0]+r[1]*m) if d < m else q
def hand_bag(h, carrier, mat, key='bag', size=(.27, .10, .19), drop=.135, metal=None):
    """small top-handle bag hanging from both hands"""
    pb = h.rig.pose.bones; mw = h.rig.matrix_world; g = lambda n: np.array(mw @ pb[n].head); c = (g('finger3-2.L')+g('finger3-2.R')+g('finger2-2.R')+g('finger2-2.L'))/4; w = size[0]; top = c+np.array([0, -.004, -.004]); par = []
    for y in (-.016, .016):
        u = np.linspace(-1, 1, 40); P = np.stack([top[0]+u*w*.30*np.sign(1)*np.abs(1-(1-np.abs(u))**2.2)**.6, np.full(40, top[1])+y*np.abs(u), top[2]-drop*np.abs(u)**2.6], 1); R = 8; T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; V = []
        for i in range(40): X = np.array([0, 1., 0]); Y = np.cross(T[i], X); V += [P[i]+(X*math.cos(2*math.pi*k/R)+Y*math.sin(2*math.pi*k/R))*.0052 for k in range(R)]
        par.append((V, _grid_faces(40, R)+[(q*R+R-1, q*R, (q+1)*R, (q+1)*R+R-1) for q in range(39)], np.zeros((len(V), 2))))
    V, F, uv = _join(par); me = bpy.data.meshes.new('handle'); me.from_pydata(V.tolist(), [], F); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); hd = _obj(f'{h.name}_{key}_handle', me, h.col); set_mat(hd, mat); obs = leather_bag(h, key, size, mat, True, metal, seed=3); bg = obs[0]
    for o in obs: o.location = Vector(top)+Vector((0, 0, -drop+.012))
    bpy.context.view_layer.update()
    for o in [hd]+obs: follow(h, o, 'wrist.R'); h.parts[o.name.split('_', 1)[1]] = o
    return bg

def carried_bag(h, mat, side='.R', key='bag', size=(.26, .09, .20), drop=.075, yaw=70, metal=None, out=.0):
    """satchel carried in the hanging hand by its top handle"""
    pb = h.rig.pose.bones; mw = h.rig.matrix_world; g = lambda n: np.array(mw @ pb[n].head); c = np.mean([g(f'finger{i}-{j}{side}') for i in (2, 3, 4, 5) for j in (2, 3)], 0); sg = 1 if side == '.L' else -1; ca, sa = math.cos(math.radians(sg*yaw)), math.sin(math.radians(sg*yaw)); X = np.array([ca, sa, 0]); Y = np.array([-sa, ca, 0]); top = c+np.array([sg*out, 0, .006]); w = size[0]*.27
    u = np.linspace(-1, 1, 48); P = np.stack([top+X*(a*w*(1+.10*(1-abs(a))))-np.array([0, 0, drop*abs(a)**3.2]) for a in u]); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; V = []; R = 10
    for i in range(48): B_ = np.cross(T[i], Y); k = 1+.35*_ss(.75, .35, abs(u[i])); V += [P[i]+(Y*math.cos(2*math.pi*q/R)+B_*math.sin(2*math.pi*q/R))*.0050*k for q in range(R)]
    me = bpy.data.meshes.new('handle'); me.from_pydata(np.array(V).tolist(), [], _grid_faces(48, R)+[(q*R+R-1, q*R, (q+1)*R, (q+1)*R+R-1) for q in range(47)]); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); _attr(me, 'hem_d', np.full(len(V), .05)); hd = _obj(f'{h.name}_{key}_handle', me, h.col); set_mat(hd, mat)
    obs = leather_bag(h, key, size, mat, True, metal, seed=5, rings=((w, 0, .004), (-w, 0, .004)))
    for o in obs: o.matrix_world = Matrix.Translation(Vector(top)+Vector((0, 0, -drop-.012))) @ Matrix(((ca, -sa, 0, 0), (sa, ca, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)))
    bpy.context.view_layer.update()
    for o in [hd]+obs: follow(h, o, 'wrist'+side); h.parts[o.name.split('_', 1)[1]] = o
    return obs
def stand_collar(h, g, B, body_bvh, name='lapels', stand=.030, fall=.060, thick=.0035, gap=.012):
    """round fold-over collar of a closed coat (open 2 cm at the front)"""
    ob = shirt_collar(h, g, B, body_bvh, name=name, stand=stand, fall=fall, spread=.03, thick=thick, hug=.25, lean=.5, over=[g.bvh]); return ob
def placket(h, g, B, x=.035, width=.07, name='placket', thick=.003, z_top=-.045, z_bot=None, n=90, m=8):
    """button band of a closed coat: one visible edge at rest x, the other side dives under the front"""
    r = g.rest0; zt = B.J['neck01'][2]+z_top; zb = r[:, 2].min()+.002; V = []; uv = []; hd = []
    for i in range(n):
        z = zb+(zt-zb)*i/(n-1); p, X, up, nr = g.at((x, -.2, z))
        for j in range(m):
            u = j/(m-1); q, nq = _snap(g.trunk, p-X*u*width, .0042-.0095*_ss(.45, 1, u)); V.append(q); uv.append((-u*width+13, z)); hd.append(min(u*width, (n-1-i)*.02))
    G = np.array(V).reshape(n, m, 3); G[1:-1] = G[1:-1]*.4+.3*(G[2:]+G[:-2]); return _attach(h, g, name, G.reshape(-1, 3), _grid_faces(n, m), uv, attrs=dict(hem_d=hd, seam_d=np.array(hd)*0+9), sub=1, solid=thick)

def poking(P, E, g, margin=.004, edge=.035, grow=2):
    """bool mask of points P (inner garment, posed) that touch or pierce the outer garment g away from its open borders"""
    hd = _get(g.ob.data, 'hem_d'); kd = _kd(g.posed); m = np.zeros(len(P), bool)
    for i, p in enumerate(P):
        r = g.bvh.find_nearest(Vector(p), .06)
        if r[0] is not None and (Vector(p)-r[0]).dot(r[1]) > -margin and hd[kd.find(r[0])[1]] > edge: m[i] = True
    for _ in range(grow): q = m.copy(); q[E[m[E[:, 0]]][:, 1]] = True; q[E[m[E[:, 1]]][:, 0]] = True; m = q
    return m
def mask_part(ob, hide, name='shown'):
    """hide vertices (bool array) of a garment that lie completely under another one"""
    _vg(ob, name, (~hide)*1.); m = ob.modifiers.new('mask', 'MASK'); m.vertex_group = name
    with bpy.context.temp_override(object=ob): bpy.ops.object.modifier_move_to_index(modifier='mask', index=0)
