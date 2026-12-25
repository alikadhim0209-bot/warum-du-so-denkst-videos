"""Strand hair for Cycles (Blender hair curves + Principled Hair BSDF), generated directly with numpy.

    import hair
    hair.setup_render()                                    # once per scene (curve shape / bounces)
    hair.groom(h, 'long_wavy', color='brown', seed=1)      # AFTER h.pose() and after h.proxy('outfit_..','outfit')
    hair.brows(h, color='brown'); hair.lashes(h); hair.fuzz(h); hair.beard(h, 'full_short', color='brown')

Everything is computed in the rest space of bone 'head' (so collisions with the currently posed shoulders and the
real gravity direction are respected) and then bone-parented to 'head': later head rotations move the hair rigidly.
Head regions are defined in the (character independent) UV layout of the MakeHuman base mesh, in 'image units'
(1/1000 of the skin texture, about 0.9 mm on the head): u = towards chin, s = |distance from the face midline|.
Deterministic: every function takes a seed."""
import math, os, sys
import numpy as np, bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
MID = 516.7                                               # image row of the face midline in the skin texture
COLORS = dict(black=(.955, .05), darkbrown=(.87, .10), brown=(.76, .15), lightbrown=(.57, .20), darkblond=(.37, .25), blond=(.21, .3),
              auburn=(.68, 1.1), red=(.45, 1.7), grey=(.10, .1), white=(.03, .1))
def _deep(m, p=1.45): return 1-(1-m)**p                                   # sparse hairs look lighter than a full groom: absorb a bit more
def _nz(v, eps=1e-9): return v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), eps)
def _ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def _color(c):
    if isinstance(c, str): return COLORS[c]
    if isinstance(c, (tuple, list)): return float(c[0]), float(c[1])
    return float(c), .8

# ------------------------------------------------------------------ head surface
class _Noise:
    """cheap smooth 3D noise: sum of random plane waves, about -1..1"""
    def __init__(s, rng, freq, n=9):
        k = _nz(rng.normal(size=(n, 3)))*freq*rng.uniform(.6, 1.4, (n, 1))*2*np.pi; s.k = k.astype('f4'); s.p = rng.uniform(0, 6.283, n).astype('f4'); s.n = n
    def __call__(s, X): return np.sin(X@s.k.T+s.p).sum(-1)*(1.6/s.n**.5/1.4)
class Head:
    """Evaluated (posed, expressed, subdivided) body surface in the rest space of the head bone + SDF for collisions."""
    def __init__(s, human, below=.12, colliders=(), voxel=.006, sdf=True, V=None):
        s.h = human; rig = human.rig; ob = human.body if V is None else s._alt(human, V); pb = rig.pose.bones['head']; bpy.context.view_layer.update()
        s.M = pb.bone.matrix_local@pb.matrix.inverted()                       # rig space (posed) -> head rest space
        R = (rig.matrix_world@pb.matrix@pb.bone.matrix_local.inverted()).to_3x3().normalized()
        s.down = np.array(R.inverted()@Vector((0, 0, -1)), 'f4')
        hz = pb.bone.head_local.z
        mods = [(m, m.show_viewport, getattr(m, 'levels', None)) for m in ob.modifiers]
        for m in ob.modifiers:
            if m.type == 'MASK': m.show_viewport = False
            if m.type == 'SUBSURF': m.show_viewport = True; m.levels = 2
        s.co, tri, uv = s._mesh(ob, True)
        for m, a, l in mods:
            m.show_viewport = a
            if l is not None: m.levels = l
        if V is not None: me = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
        keep = s.co[tri][:, :, 2].min(1) > hz-below-.25; tri, uv = tri[keep], uv[keep]
        s.tri = tri; s.uv = np.stack([uv[..., 0]*1000, (1-uv[..., 1])*1000], -1)   # image units (u, k)
        a, b, c = (s.co[tri[:, i]] for i in range(3)); fn = np.cross(b-a, c-a); s.area = np.linalg.norm(fn, axis=1)*.5
        vn = np.zeros_like(s.co); [np.add.at(vn, tri[:, i], fn) for i in range(3)]; s.vn = _nz(vn)
        s.head = (s.uv[:, :, 0].min(1) > 636) & (s.uv[:, :, 1].min(1) > 150) & (s.uv[:, :, 1].max(1) < 880) & (s.uv[:, :, 0].max(1) < 992) & (np.abs(s.co[tri][:, :, 0]).max(1) < .13) & (s.co[tri][:, :, 2].min(1) > hz-.13)   # (the hands share that texture range)
        s.uvb = BVHTree.FromPolygons([(x, y, 0) for x, y in s.uv[s.head].reshape(-1, 2)], np.arange(s.head.sum()*3).reshape(-1, 3).tolist())
        s.hid = np.nonzero(s.head)[0]
        s.ear = (s.at(845, MID-160)[0]+s.at(845, MID+160)[0])/2; s.tri_pt = s.at(760, MID)[0]; s.brow = s.at(815, MID)[0]; s.chin = s.at(945, MID)[0]
        s.wid = abs(s.at(800, MID-130)[0][0]-s.at(800, MID+130)[0][0])/2
        s.bvh = BVHTree.FromPolygons(s.co.tolist(), tri.tolist())
        C = s.ear+np.array([0, 0, .04]); s.C = C
        hit = s.bvh.ray_cast(Vector(C+np.array([0, .6, .82])*.4), Vector((0, -.6, -.82)))[0]; s.crown = np.array(hit) if hit else C+np.array([0, .06, .09])
        s.top = s.co[tri[s.head]].reshape(-1, 3)[:, 2].max()
        if sdf: s._sdf(colliders, voxel, s.C[2]-.04-below)
    @staticmethod
    def _alt(human, V):
        """temporary body copy with other vertex positions (MakeHuman space), e.g. closed eyes"""
        o = human.body.copy(); o.data = human.body.data.copy(); human.col.objects.link(o)
        if o.data.shape_keys: o.shape_key_clear()
        o.data.vertices.foreach_set('co', human.bl(V)[:len(o.data.vertices)].astype('f4').ravel()); o.data.update(); return o
    def _mesh(s, ob, need_uv=False):
        dg = bpy.context.evaluated_depsgraph_get(); dg.update(); e = ob.evaluated_get(dg); me = e.to_mesh()
        co = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        me.calc_loop_triangles(); n = len(me.loop_triangles); tv = np.empty(n*3, 'i4'); me.loop_triangles.foreach_get('vertices', tv); uv = None
        if need_uv:
            tl = np.empty(n*3, 'i4'); me.loop_triangles.foreach_get('loops', tl)
            U = np.empty(len(me.loops)*2, 'f4'); me.uv_layers['UVMap'].data.foreach_get('uv', U); uv = U.reshape(-1, 2)[tl].reshape(-1, 3, 2)
        L = s.h.rig.matrix_world.inverted()@ob.matrix_world; M = np.array(s.M@L, 'f4'); e.to_mesh_clear()
        return co@M[:3, :3].T+M[:3, 3], tv.reshape(-1, 3), uv
    def at(s, u, k):
        """3D point + normal + triangle at texture position (image units)"""
        l, n, i, d = s.uvb.find_nearest((u, k, 0)); q = s.uv[s.head][i] if not hasattr(s, '_uh') else s._uh[i]
        if not hasattr(s, '_uh'): s._uh = s.uv[s.head]
        T = np.array([[q[0][0], q[1][0], q[2][0]], [q[0][1], q[1][1], q[2][1]], [1, 1, 1]], 'f8')
        try: w = np.linalg.solve(T, [l.x, l.y, 1])
        except np.linalg.LinAlgError: w = np.ones(3)/3
        t = s.tri[s.hid[i]]; return (s.co[t]*w[:, None]).sum(0), _nz((s.vn[t]*w[:, None]).sum(0)), (s.hid[i], w)
    def _sdf(s, colliders, h, zmin):
        """signed distance to body + colliders on a grid (negative inside)"""
        co, tri = [s.co], [s.tri]; k = len(s.co)
        for ob in colliders: c, t, _ = s._mesh(ob); co.append(c); tri.append(t+k); k += len(c)
        co = np.concatenate(co); tri = np.concatenate(tri); tri = tri[co[tri][:, :, 2].max(1) > zmin-.05]
        bvh = BVHTree.FromPolygons(co.tolist(), tri.tolist())
        lo = np.array([-.2, s.C[1]-.2, zmin]); hi = np.array([.2, s.C[1]+.21, s.top+.05]); H = 2*h
        def ev(X):
            o = np.empty(len(X), 'f4')
            for i, p in enumerate(X.tolist()):
                l, n, _, d = bvh.find_nearest(p); o[i] = d if (p[0]-l[0])*n[0]+(p[1]-l[1])*n[1]+(p[2]-l[2])*n[2] >= 0 else -d
            return o
        nc = np.ceil((hi-lo)/H).astype(int)+1; g = np.stack(np.meshgrid(*[np.arange(n) for n in nc], indexing='ij'), -1); D = ev((lo+g.reshape(-1, 3)*H)).reshape(nc)
        # refine to h, evaluating exactly only close to the surface
        nf = (nc-1)*2+1; F = np.zeros(nf, 'f4'); F[::2, ::2, ::2] = D; F[1::2, ::2, ::2] = (D[1:]+D[:-1])/2
        F[:, 1::2, ::2] = (F[:, 2::2, ::2]+F[:, :-2:2, ::2])/2; F[:, :, 1::2] = (F[:, :, 2::2]+F[:, :, :-2:2])/2
        m = np.abs(F) < .022; m[::2, ::2, ::2] = False; ix = np.argwhere(m); F[m] = ev(lo+ix*h)
        G = np.stack(np.gradient(F, h), -1); s.lo, s.vox = lo.astype('f4'), h; s.grid = np.concatenate([F[..., None], G], -1).astype('f4').reshape(-1, 4); s.gn = nf
    def dist(s, X):
        """(signed distance, outward gradient) for points X (n,3)"""
        q = (X-s.lo)/s.vox; q = np.clip(q, 0, s.gn-1.001); i = q.astype('i4'); f = (q-i).astype('f4'); nx, ny, nz = s.gn; b = (i[:, 0]*ny+i[:, 1])*nz+i[:, 2]
        fx, fy, fz = f[:, :1], f[:, 1:2], f[:, 2:]; g = s.grid
        c0 = (g[b]*(1-fz)+g[b+1]*fz)*(1-fy)+(g[b+nz]*(1-fz)+g[b+nz+1]*fz)*fy; b = b+ny*nz
        c1 = (g[b]*(1-fz)+g[b+1]*fz)*(1-fy)+(g[b+nz]*(1-fz)+g[b+nz+1]*fz)*fy; r = c0*(1-fx)+c1*fx
        return r[:, 0], _nz(r[:, 1:])
    def push(s, P, off):
        """push all points at least off away from the surface; P (n,k,3), off broadcastable to (n,k)"""
        n, k, _ = P.shape; X = P.reshape(-1, 3); d, g = s.dist(X); o = np.broadcast_to(off, (n, k)).reshape(-1)
        return (X+g*np.clip(o-d, 0, None)[:, None]).reshape(n, k, 3)
    def exact(s, P, m, off, js):
        """exact (BVH) version of push for the strands in mask m, evaluated at the point indices js and interpolated in between: the grid is too
        coarse around the ears, where short hair would otherwise vanish under the skin"""
        ix = np.nonzero(m)[0]; Q = P[ix][:, js]; D = np.zeros((len(ix)*len(js), 3), 'f4'); o = np.tile(np.asarray(off, 'f8')[js], len(ix)); near = s.bvh.find_nearest
        for i, p in enumerate(Q.reshape(-1, 3).tolist()):
            l, n, _, d = near(p, .02)
            if l is None: continue
            h = (p[0]-l[0])*n[0]+(p[1]-l[1])*n[1]+(p[2]-l[2])*n[2]
            if h < o[i]: h = o[i]-(h if h < 0 else d); D[i] = (n[0]*h, n[1]*h, n[2]*h)
        D = D.reshape(len(ix), len(js), 3); D = np.concatenate([D, D[:, -1:]], 1); jj = np.append(js, P.shape[1]); r = np.arange(P.shape[1]); a = np.searchsorted(jj, r, 'right').clip(1, len(jj)-1)-1; f = np.clip((r-jj[a])/(jj[a+1]-jj[a]), 0, 1)[None, :, None]
        P[ix] += D[:, a]*(1-f)+D[:, a+1]*f; return P
    def scatter(s, rng, per_cm2, dens, box=None):
        """random surface points; dens(u, s, k)->0..1. returns dict(p, n, u, s, k, tri, w)"""
        c = s.uv.mean(1); m = s.head.copy()
        if box: m &= (c[:, 0] > box[0]) & (c[:, 0] < box[1])
        ix = np.nonzero(m)[0]; A = s.area[ix]; n = rng.poisson(A.sum()*1e4*per_cm2); t = ix[np.searchsorted(np.cumsum(A)/A.sum(), rng.random(n)).clip(0, len(ix)-1)]
        a = np.sqrt(rng.random(n)); b = rng.random(n); w = np.stack([1-a, a*(1-b), a*b], 1); uv = (s.uv[t]*w[..., None]).sum(1); d = dens(uv[:, 0], np.abs(uv[:, 1]-MID), uv[:, 1])
        m = rng.random(n) < d; t, w, uv = t[m], w[m], uv[m]; v = s.tri[t]
        return dict(p=(s.co[v]*w[..., None]).sum(1).astype('f4'), n=_nz((s.vn[v]*w[..., None]).sum(1)).astype('f4'), u=uv[:, 0], s=np.abs(uv[:, 1]-MID), k=uv[:, 1], tri=t, w=w)
# hairline polygons (s, u): inside = hair. Front centre -> temple -> sideburn -> around the ear -> nape
HAIRLINES = dict(
    female=[(0, 780), (22, 779), (44, 778), (64, 780), (80, 788), (90, 801), (98, 816), (109, 832), (119, 846), (127, 850), (133, 838), (139, 820), (150, 809), (168, 806), (184, 811), (194, 828), (200, 850), (206, 874), (220, 898), (250, 912), (300, 917), (420, 918)],
    male=[(0, 770), (24, 769), (46, 764), (64, 759), (79, 765), (90, 784), (98, 806), (108, 832), (115, 858), (128, 866), (134, 846), (139, 825), (150, 814), (168, 811), (184, 816), (194, 831), (201, 851), (209, 873), (224, 893), (250, 903), (300, 907), (420, 908)],
    old=[(0, 748), (25, 745), (46, 735), (64, 724), (80, 736), (92, 770), (100, 804), (110, 832), (118, 850), (128, 856), (134, 842), (139, 822), (150, 810), (168, 807), (184, 812), (194, 828), (201, 852), (208, 876), (222, 896), (250, 908), (300, 912), (420, 913)])
def _hairline(kind):
    """signed distance (image units, positive inside the hair region) as function of (s,u)"""
    pts = np.array(HAIRLINES[kind], 'f8'); q = np.concatenate([pts, [[420, 500], [-50, 500], [-50, pts[0, 1]]]])
    def f(S, U):
        X = np.stack([S, U], -1); a, b = pts[:-1], pts[1:]; d = np.full(len(X), 1e9)
        for p, r in zip(a, b): e = r-p; t = np.clip(((X-p)@e)/(e@e), 0, 1); d = np.minimum(d, np.linalg.norm(X-p-t[:, None]*e, axis=1))
        ins = np.zeros(len(X), bool)
        for p, r in zip(q, np.roll(q, -1, 0)):
            c = (p[1] > U) != (r[1] > U); ins ^= c & (S < (r[0]-p[0])*(U-p[1])/((r[1]-p[1]) or 1e-9)+p[0])
        return np.where(ins, d, -d)
    return f

# ------------------------------------------------------------------ strand tools
def _nearest(A, B, chunk=6000):
    """index of the nearest row of B for every row of A"""
    o = np.empty(len(A), 'i4'); A = A.astype('f4'); B = B.astype('f4'); bb = (B*B).sum(1)
    for i in range(0, len(A), chunk): o[i:i+chunk] = (bb-2*A[i:i+chunk]@B.T).argmin(1)
    return o
def _flow(H, p, d, L, k, target, off, hook=None, cling=None):
    """integrate strands: target(p, d, s, t)->(direction, stiffness 0..1); off(s)-> min distance from the skin"""
    P = np.empty((len(p), k+1, 3), 'f4'); P[:, 0] = p; st = (L/k)[:, None].astype('f4')
    for i in range(k):
        s = st[:, 0]*(i+1); T, a = target(p, d, s, (i+1)/k); a = np.asarray(a).reshape(-1, 1) if np.ndim(a) else a
        d = _nz(d*a+_nz(T)*(1-a)); q = p+d*st; D, g = H.dist(q); q = q+g*np.clip(off(s)-D, 0, st[:, 0]*.9)[:, None]
        if cling: q = q-g*(np.clip(D-off(s), 0, st[:, 0])*cling(q))[:, None]
        if hook: q = hook(q, s)
        d = _nz(q-p).astype('f4'); q = p+d*st; P[:, i+1] = q; p = q
    return P
def _cut(P, K, r):
    """end every strand where it first comes within r of K (or at its closest approach) and resample it"""
    n, k, _ = P.shape; D = np.linalg.norm(P-K, axis=2); e = np.where((D < r).any(1), (D < r).argmax(1), D.argmin(1)).clip(3, k-1); x = np.linspace(0, 1, k)[None]*e[:, None]; j = np.minimum(x.astype(int), k-2); f = (x-j)[..., None]; i = np.arange(n)[:, None]; return (P[i, j]*(1-f)+P[i, j+1]*f).astype('f4')
def _clump(P, root_feat, rng, m, w, jitter=.0, spread=.35):
    """pull strands towards m random centre strands; w (n,k+1) or (k+1). returns P, centre index"""
    n = len(P); c = rng.choice(n, min(m, n), replace=False); f = root_feat+rng.normal(size=root_feat.shape)*jitter; i = _nearest(f, root_feat[c])
    off = (P[:, :1]-P[c[i], :1])*spread; return P+np.broadcast_to(w, P.shape[:2])[..., None]*(P[c[i]]+off-P), i
def _smooth(P, it=1, a=.5):
    for _ in range(it): P[:, 1:-1] += a*((P[:, :-2]+P[:, 2:])/2-P[:, 1:-1])
    return P
def _frames(P, C):
    T = np.empty_like(P); T[:, 1:-1] = P[:, 2:]-P[:, :-2]; T[:, 0] = P[:, 1]-P[:, 0]; T[:, -1] = P[:, -1]-P[:, -2]; T = _nz(T)
    R = P-C; R = _nz(R-(R*T).sum(-1, keepdims=True)*T, 1e-6); return T, R, np.cross(T, R)
def _radius(n, k, r, rng, tip=.25, start=.8):
    t = np.linspace(0, 1, k); f = 1-(1-tip)*np.clip((t-start)/(1-start), 0, 1)**1.3; return (r*rng.normal(1, .13, n).clip(.6, 1.5)[:, None]*f).astype('f4')

def hair_material(name='hair', roughness=.42, radial=.58, coat=0., rand_color=.06, rand_rough=.08, offset=2.5, ior=1.55, ash=.30):
    """Principled Hair (Chiang) with an explicit absorption coefficient. Per point attributes hair_mel (melanin 0..1, Cycles' scale) and hair_red
    (0 = brown eumelanin, 1 = red pheomelanin, >1 dyed red), hair_ash (1 = neutral grey absorption, used for white hairs) drive the colour; ash 0..1 pulls the absorption towards neutral, because
    pure melanin multiply scattered through a dense groom turns far more orange than photographed hair.
    The highlight is deliberately soft (roughness .42, radial .58, nearly no random roughness): sharp lobes on sub-pixel strands glitter from frame to frame."""
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links; N = nt.nodes.new; o = N('ShaderNodeOutputMaterial'); b = N('ShaderNodeBsdfHairPrincipled'); b.model = 'CHIANG'; b.parametrization = 'ABSORPTION'
    for k, v in {'Roughness': roughness, 'Radial Roughness': radial, 'Coat': coat, 'Random Roughness': rand_rough, 'Offset': math.radians(offset), 'IOR': ior}.items(): b.inputs[k].default_value = v
    def math_(op, *a):
        q = N('ShaderNodeMath'); q.operation = op
        for i, x in enumerate(a):
            if isinstance(x, (int, float)): q.inputs[i].default_value = x
            else: L.new(x, q.inputs[i])
        return q.outputs[0]
    A = {}
    for a in ('hair_mel', 'hair_red', 'hair_ash'): q = N('ShaderNodeAttribute'); q.attribute_name = a; A[a] = q.outputs['Fac']
    rnd = N('ShaderNodeHairInfo').outputs['Random']; qty = math_('MULTIPLY', math_('LOGARITHM', math_('MAXIMUM', math_('SUBTRACT', 1., A['hair_mel']), .0001), math.e), -1.); qty = math_('MULTIPLY', qty, math_('ADD', 1.-rand_color, math_('MULTIPLY', rnd, 2*rand_color)))
    eu, ph = np.array([.506, .841, 1.653]), np.array([.343, .733, 1.924]); eu, ph = eu*(1-ash)+eu.mean()*ash*.92, ph*(1-ash*.6)+ph.mean()*ash*.6; vec = N('ShaderNodeCombineXYZ')
    for i in range(3):
        a = math_('ADD', float(eu[i]), math_('MULTIPLY', A['hair_red'], float(ph[i]-eu[i]))); a = math_('ADD', a, math_('MULTIPLY', A['hair_ash'], math_('SUBTRACT', float(eu.mean()*[1.04, .99, .97][i]), a))); L.new(math_('MAXIMUM', math_('MULTIPLY', qty, a), .0), vec.inputs[i])
    L.new(vec.outputs[0], b.inputs['Absorption Coefficient']); L.new(b.outputs[0], o.inputs['Surface']); return m
def _attach(human, ob):
    """parent to bone 'head' so that data in rest space follows the pose"""
    b = human.rig.data.bones['head']; ob.parent = human.rig; ob.parent_type = 'BONE'; ob.parent_bone = 'head'
    ob.matrix_parent_inverse = (b.matrix_local@Matrix.Translation((0, b.length, 0))).inverted(); return ob
def _curves(human, key, P, R, mel, red, mat, ash=0.):
    """build the Blender hair curves object. P (n,k,3) head rest space, R (n,k) radius, mel/red (n,) or (n,k)"""
    n, k, _ = P.shape; c = bpy.data.hair_curves.new(f'{human.name}_{key}'); c.add_curves([k]*n); N = n*k
    c.attributes['position'].data.foreach_set('vector', P.astype('f4').ravel())
    def put(nm, v):
        a = c.attributes.get(nm) or c.attributes.new(nm, 'FLOAT', 'POINT'); a.data.foreach_set('value', np.broadcast_to(np.asarray(v, 'f4').reshape(n, -1) if np.ndim(v) else np.full((1, 1), v, 'f4'), (n, k)).astype('f4').ravel())
    put('radius', R); put('hair_mel', mel); put('hair_red', red); put('hair_ash', ash); c.materials.append(mat); c.update_tag()
    ob = bpy.data.objects.new(c.name, c); human.col.objects.link(ob); human.parts[key] = ob; _attach(human, ob)
    if key == 'hair': _follow_nape(human, ob, P)
    return ob
def _follow_nape(human, ob, P, longest=.06):
    """the hair hangs rigidly on the head bone, but the skin of the nape bends with the neck: short strands there follow their skin
    (otherwise they vanish inside the neck when the head bows)"""
    from mathutils.kdtree import KDTree
    b = human.parts['body']; g = b.vertex_groups.get('head'); n, k, _ = P.shape
    if g is None: return
    nv = len(b.data.vertices); co = np.empty(nv*3, 'f4'); b.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); hw = np.array([next((q.weight for q in v.groups if q.group == g.index), 0.) for v in b.data.vertices], 'f4')
    kd = KDTree(nv); [kd.insert(p, i) for i, p in enumerate(co.tolist())]; kd.balance(); R = P[:, 0].astype('f4'); w = np.zeros(n, 'f4'); L = np.linalg.norm(np.diff(P, axis=1), axis=2).sum(1)
    for i in np.nonzero((L < longest) & (R[:, 2] < np.percentile(R[:, 2], 60)))[0]: w[i] = 1.-min(1., np.mean([hw[j] for _, j, _ in kd.find_n(R[i].tolist(), 3)]))
    w = np.where(w > .01, 1., 0.).astype('f4')
    if not w.any(): return
    c = ob.data; a = c.attributes.new('nape_root', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.repeat(R, k, 0).ravel()); a = c.attributes.new('nape', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.repeat(w, k))
    t = bpy.data.node_groups.new(ob.name+'_nape', 'GeometryNodeTree'); t.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); t.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry'); N = t.nodes; lk = t.links.new
    i, o, s = N.new('NodeGroupInput'), N.new('NodeGroupOutput'), N.new('GeometryNodeSetPosition'); oi = N.new('GeometryNodeObjectInfo'); oi.transform_space = 'RELATIVE'; oi.inputs['Object'].default_value = b
    r = N.new('GeometryNodeInputNamedAttribute'); r.data_type = 'FLOAT_VECTOR'; r.inputs['Name'].default_value = 'nape_root'; m = N.new('GeometryNodeInputNamedAttribute'); m.data_type = 'FLOAT'; m.inputs['Name'].default_value = 'nape'
    pr = N.new('GeometryNodeProximity'); pr.target_element = 'FACES'; lk(oi.outputs['Geometry'], pr.inputs[0]); src = next(q for q in pr.inputs if q.name in ('Sample Position', 'Source Position')); lk(r.outputs['Attribute'], src)
    def vm(op): q = N.new('ShaderNodeVectorMath'); q.operation = op; return q
    def ma(op, x, y): q = N.new('ShaderNodeMath'); q.operation = op; lk(x, q.inputs[0]); q.inputs[1].default_value = y; return q.outputs[0]
    d = vm('SUBTRACT'); lk(pr.outputs['Position'], d.inputs[0]); lk(r.outputs['Attribute'], d.inputs[1]); u = vm('NORMALIZE'); lk(d.outputs[0], u.inputs[0]); e = vm('SCALE'); lk(u.outputs[0], e.inputs[0]); dist = ma('SUBTRACT', pr.outputs['Distance'], .0008); lk(ma('MAXIMUM', dist, 0.), e.inputs['Scale'])
    q = N.new('FunctionNodeBooleanMath'); q.operation = 'AND'; lk(ma('GREATER_THAN', m.outputs['Attribute'], .5), q.inputs[0]); lk(ma('LESS_THAN', pr.outputs['Distance'], .035), q.inputs[1])
    lk(i.outputs[0], s.inputs['Geometry']); lk(q.outputs[0], s.inputs['Selection']); lk(e.outputs[0], s.inputs['Offset']); lk(s.outputs[0], o.inputs[0]); mo = ob.modifiers.new('nape', 'NODES'); mo.node_group = t; print('  nape strands', int(w.sum()), 'of', n)
def setup_render(scene=None, shape='RIBBONS', subdiv=2, bounces=8):
    """curve + path settings that suit the grooms (use bounces=12 for blond/white hair in stills). Hair is sub-pixel detail: use at
    least 96-128 samples and adaptive_threshold <= .01 for finals, otherwise the denoiser paints the strands into smears."""
    s = scene or bpy.context.scene; s.cycles_curves.shape = shape; s.cycles_curves.subdivisions = subdiv
    s.cycles.max_bounces = bounces; s.cycles.transmission_bounces = bounces; s.cycles.glossy_bounces = min(bounces, 6); s.cycles.transparent_max_bounces = 16; s.cycles.sample_clamp_indirect = 4
    s.cycles.denoising_prefilter = 'ACCURATE'; s.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'

# ------------------------------------------------------------------ head hair
def groom(human, style='long_wavy', color='brown', grey=0., seed=1, density=1., hairline=None, colliders=None, length=1., radius=None, key='hair', **kw):
    """Strand hair. style: long_wavy | bob | short_side | short_grey | bun_grey | curly. color: name from COLORS, melanin 0..1 or
    (melanin, redness). grey: share of white hairs 0..1. density scales the strand count, length the hair length.
    colliders: objects the hair must stay out of (default for the long styles: the outfit/top/shirt/collar/coat/lapels/scarf parts). Returns the curves object."""
    rng = np.random.default_rng(seed); f = dict(long_wavy=_long_wavy, short_side=_short_side, short_grey=_short_grey, bun_grey=_bun, curly=_curly, bob=_bob)[style]
    if colliders is None: colliders = [human.parts[k] for k in ('outfit', 'top', 'shirt', 'collar', 'coat', 'lapels', 'scarf') if k in human.parts and human.parts[k].type == 'MESH' and style in ('long_wavy', 'bob')]
    P, R, var, melf = f(human, rng, density, length, colliders, hairline, **kw)
    n, k, _ = P.shape; m, red = _color(color); mel = np.clip(m*(1+var), 0, .99)
    g = np.zeros(n, bool)
    if grey > 0: g = rng.random(n) < grey
    M = np.where(g[:, None], rng.uniform(.012, .075, n)[:, None], mel[:, None]*melf); Rd = np.where(g, .2, red*rng.uniform(.85, 1.15, n))
    if radius: R = R*radius
    return _curves(human, key, P, R, M, np.repeat(Rd[:, None], k, 1), hair_material(f'{human.name}_{key}', **(dict(roughness=.44) if grey > .5 else {})), np.where(g, .9, .55 if color in ('grey', 'white') else 0.))
def _roots(H, rng, per_cm2, line, soft=7, noise=5., extra=None):
    """scalp roots with an irregular soft hairline. adds 'e' = distance inside the hairline (image units)"""
    f = _hairline(line); n1, n2 = _Noise(rng, 60), _Noise(rng, 170)
    def dens(u, s, k):
        X = np.stack([u, k, np.zeros_like(u)], -1)*.001; e = f(s, u)+noise*n1(X)*.6+noise*.5*n2(X); front = _ss(105, 80, s)
        d = _ss(-4, soft+11*front, e)*.985+.015*_ss(-9, 0, e)
        return d*(extra(u, s, k) if extra else 1)
    r = H.scatter(rng, per_cm2, dens, (630, 925)); r['e'] = f(r['s'], r['u']); return r
def _part(H, p, x0, xc=0.):
    """horizontal vector away from the parting (front hairline -> crown) / the crown whorl, and distance to it"""
    A = np.array([x0, H.tri_pt[1]-.02], 'f4'); B = np.array([x0*.6+xc, H.crown[1]], 'f4'); X = p[:, :2]; e = B-A; t = np.clip((X-A)@e/(e@e), 0, 1); q = A+t[:, None]*e; v = X-q
    return v, np.linalg.norm(v, axis=1), t
def _bob(human, rng, density, length, colliders, line, **kw):
    """chin length bob with a side part and soft volume (long_wavy with other defaults, takes the same keywords) - also good for older women"""
    return _long_wavy(human, rng, density*.9, length, colliders, line, **{**dict(part=-.030, end=-.030, wave=.55, volume=1.35, face=.55), **kw})
def _drape(H, P, L, z, rng, rest=.022):
    """end strands soon after they first touch the shoulders / collar (below height z) so that the tips do not pile up there"""
    n, k, _ = P.shape; D = H.dist(P.reshape(-1, 3))[0].reshape(n, k); hit = (D < .0045) & (P[..., 2] < z); st = L/(k-1); e = np.where(hit.any(1), hit.argmax(1)+rest*rng.uniform(.3, 1.6, n)/st, k-1).clip(3, k-1)
    x = np.linspace(0, 1, k)[None]*e[:, None]; j = np.minimum(x.astype(int), k-2); f = (x-j)[..., None]; i = np.arange(n)[:, None]; return (P[i, j]*(1-f)+P[i, j+1]*f).astype('f4'), e*st
def _locks(P, feat, rng, levels, mask=None):
    """nested clumping. levels: [(count, weight (k+1,) or (n,k+1), spread, jitter)] from big to small. Returns P and the centre index per level"""
    ids = []
    for m, w, sp, jt in levels:
        w = np.broadcast_to(w, P.shape[:2]); P, i = _clump(P, feat, rng, m, w if mask is None else w*mask[:, None], jt, sp); ids.append((i, m))
    return P, ids
def _long_wavy(human, rng, density, length, colliders, line, part=.022, end=.05, wave=1., tuck=0, volume=1., face=1.):
    """shoulder length loose waves in nested locks. part: x offset (m) of the parting, end: how far below the chin the tips are,
    tuck: side (+1 left/-1 right/0) tucked behind the ear, face: 1 = locks frame the temples, 0 = hair kept off the face"""
    H = Head(human, below=.12+end+.05, colliders=colliders); r = _roots(H, rng, 210*density, line or 'female', 6, 4); k = 44
    _, rho, _ = _part(H, r['p'], part); m = rng.random(len(rho)) < .5+.5*np.exp(-(rho/.007)**2); r = {a: b[m] for a, b in r.items()}; p, N = r['p'], r['n']; n = len(p)   # denser roots along the parting, or the scalp shines through
    z1, z2 = _Noise(rng, 40), _Noise(rng, 130); q0 = p*[0, 1, 0]; v, rho, t = _part(H, p+np.array([.0014, 0, 0])*z1(q0)[:, None]+np.array([.0011, 0, 0])*z2(q0)[:, None], part)
    side = np.where(v[:, 0] >= 0, 1., -1.).astype('f4'); fl = rng.random(n) < .5*np.clip(1.15-rho/.0060, 0, 1); side[fl] *= -1; v[fl, 0] *= -1; front = _ss(.0, -.075, p[:, 1]-H.C[1])
    c = np.zeros((n, 3), 'f4'); c[:, :2] = _nz(v); c[:, 1] = np.where(side == tuck, c[:, 1]+.55*front, c[:, 1]*(1-.75*front)+.26*front)+.10; c[:, 0] += side*.15; lw = _ss(H.tri_pt[2]+.006, H.brow[2]+.006, p[:, 2])[:, None]; c = _nz(c)*(1-lw)+lw*(np.array([0, .62, -.75])+H.down*.2); c = _nz(c-(c*N).sum(1, keepdims=True)*N)
    big = _Noise(rng, 14); mid = _Noise(rng, 45); c = _nz(c+.14*np.stack([mid(p+.3*i) for i in range(3)], -1)); feat = np.concatenate([p, side[:, None]*.05], 1)
    m1, m2, m3 = int(190*density**.5), int(1900*density**.5), int(8500*density**.7); cB = rng.choice(n, m2, replace=False); iB = _nearest(feat, feat[cB]); lb = rng.normal(0, 1, (m2, 4))[iB]
    zend = H.chin[2]-end*length+.014*big(p)+.013*lb[:, 0]+rng.normal(0, .007, n)+.030*front*_ss(.10, .03, rho); drop = np.clip(p[:, 2]-zend, .02, None)
    lat = np.clip(H.wid+.02-np.abs(p[:, 0]), 0, None)*(p[:, 2] > H.ear[2]); L = (drop+.75*lat+.01)*rng.normal(1, .02, n).clip(.8, 1.1); short = rng.random(n) < .05; L[short] *= rng.uniform(.45, .9, short.sum())
    baby = (r['e'] < 9) & (r['s'] < 104) & (rng.random(n) < .5); L[baby] = np.minimum(L[baby], rng.uniform(.006, .030, baby.sum())); u1 = rng.random(n); near = _ss(0, .05, rho); layer = np.clip(.45*np.clip(1-rho/.13, 0, 1)+.25*u1+.35*_ss(-1.2, 1.2, lb[:, 1]), 0, 1).astype('f4')
    th = volume*(.0030+.0135*layer)*(.45+.70*near); fly = rng.random(n) < .012; th[fly] += rng.uniform(.002, .007, fly.sum())
    up0 = np.exp(-(rho/.006)**2); d0 = _nz(N*(.30+.22*near+.75*up0*rng.uniform(.4, 1.3, n))[:, None]+c*(.85-.35*up0)[:, None]); down = H.down; ca = H.C[:2].astype('f4'); phm = np.radians(np.where(side == tuck, 70, 72-20*face)+3*lb[:, 2]+rng.normal(0, 2, n)+5*mid(p*.6)); tk = (side == tuck) & (tuck != 0)
    zf0, zf1 = H.tri_pt[2]-.002, H.brow[2]+.004; ez = H.ear[2]
    def target(q, d, s, t):
        w = np.exp(-(s/.045)**2)[:, None]; r = np.zeros_like(q); r[:, :2] = _nz(q[:, :2]-ca); return c*w*1.1+down*(1-w)+c*.06-r*(.30*_ss(ez+.01, ez-.06, q[:, 2]))[:, None], .72
    def off(s): return th*(1-np.exp(-(s/.032)**1.6))+.0006
    def cling(q): return .45*_ss(ez-.05, ez+.02, q[:, 2])
    def hook(q, s):
        w = _ss(zf0, zf1, q[:, 2])*.5; x = (q[:, 0]-ca[0])*side; y = -(q[:, 1]-ca[1]); ph = np.arctan2(np.maximum(x, -.02), y); rr = np.hypot(x, y); pm = phm.copy()
        pm[tk] += np.radians(34)*_ss(ez+.085, ez+.010, q[tk, 2]); pm[~tk] += np.radians(16)*face*_ss(ez+.0, ez-.075, q[~tk, 2])
        dp = np.clip(pm-ph, 0, .35)*w; ph = ph+dp; q = q.copy(); m = dp > 0; q[m, 0] = ca[0]+side[m]*rr[m]*np.sin(ph[m]); q[m, 1] = ca[1]-rr[m]*np.cos(ph[m]); return q
    P = _flow(H, p-N*.0008, d0, L, k, target, off, hook, cling); P, L = _drape(H, P, L, H.chin[2]-.01, rng); P = _smooth(P, 6); T = np.linspace(0, 1, k+1, dtype='f4'); S = T*L[:, None]; kf = (~fly).astype('f4')
    P, ids = _locks(P, feat, rng, [(m1, .60*_ss(.12, .85, T), .55, .002), (m2, .80*_ss(.06, .75, T)*rng.uniform(.75, 1, n)[:, None], .42, .0006), (m3, .85*_ss(.03, .55, T)*rng.uniform(.6, 1, n)[:, None], .35, .0002)], kf); (i1, _), (i2, _), (i3, _) = ids
    ph1 = (1.5*big(p*1.2)+.6*side+rng.normal(0, .55, m1)[i1]+rng.normal(0, .38, m2)[i2]+rng.normal(0, .12, m3)[i3])[:, None]; lam = (rng.uniform(.085, .108, m1)[i1]*rng.normal(1, .035, m2)[i2])[:, None]
    _, Rn, B = _frames(P, np.append(H.C[:2], 0)*[1, 1, 0]+P*[0, 0, 1]); a = wave*(.0105*_ss(.03, .20, S))*(rng.uniform(.75, 1.2, m1)[i1]*rng.normal(1, .16, m2)[i2].clip(.5, 1.5)*_ss(.05, .15, L))[:, None]; q = 2*np.pi*S/lam+ph1
    P = P+(B*(a*np.sin(q))[..., None]+Rn*(a*.60*np.cos(q))[..., None])
    a2 = .00042*_ss(.02, .12, S)*(1+3.5*fly*_ss(.05, .15, L))[:, None]*rng.gamma(1.6, .625, n)[:, None]
    for f0 in (18, 37):
        q = f0*S*2*np.pi+rng.uniform(0, 6.28, n)[:, None]; q2 = f0*1.2*S*2*np.pi+rng.uniform(0, 6.28, n)[:, None]; P = P+(B*(a2*np.sin(q))[..., None]+Rn*(a2*np.sin(q2))[..., None]); a2 = a2*.45
    P = H.push(P.astype('f4'), .0004+.0016*_ss(0, .02, S)*u1[:, None]); P[:, 0] = p-N*.0008
    hl = _ss(.6, 1.9, rng.normal(0, 1, m2))[i2]                                     # a few lighter locks
    var = .07*big(p*2)+rng.normal(0, .06, m1)[i1]+rng.normal(0, .12, m2)[i2]+rng.normal(0, .08, m3)[i3]+rng.normal(0, .07, n)-.14*hl; return P, _radius(n, k+1, .000056, rng)*np.where(baby | fly, .62, 1)[:, None].astype('f4'), var, 1.10-.26*T[None]**1.2
def _short_side(human, rng, density, length, colliders, line, sweep=1, top=.050, fade=1., back=0., thin=0., tex=1., vol=1., side=.012, crown=0.):
    """modern men's cut: top brushed to one side and back (sweep +1 = to the character's left, back = more to the back) with a lifted front,
    sides lying flat and fading towards ears and nape. thin = density loss on top (older men), tex = separation of the locks, vol = height"""
    H = Head(human, below=.03, voxel=.005); _n = _Noise(rng, 35)
    def ex(u, s, k): return 1-thin*_ss(818, 750, u)*(.8+.2*_n(np.stack([u, k, 0*u], -1)*.001))
    r = _roots(H, rng, 118*density, line or 'male', 6+10*thin, 4+3*thin, ex if thin else None)
    if crown:          # extra roots round the whorl and along the side parting (crown = how many times more): the hair runs apart there and the scalp would shine through
        x = _roots(H, rng, 118*density*crown, line or 'male', 6, 4); xp = x['p']; el = np.arctan2(xp[:, 2]-H.C[2], np.hypot(xp[:, 0]-H.C[0], (xp[:, 1]-H.C[1])*.85)); m = rng.random(len(xp)) < np.maximum(np.exp(-(np.linalg.norm(xp-H.crown, axis=1)/.030)**2), np.exp(-((el-.72)/.20)**2)*_ss(-.005, -.030, (xp[:, 0]-H.C[0])*sweep)); r = {a: np.concatenate([b, x[a][m]]) for a, b in r.items()}
    p, N = r['p'], r['n']; n = len(p); k = 16; big = _Noise(rng, 16); mid = _Noise(rng, 45); C = H.C
    el = np.arctan2(p[:, 2]-C[2], np.hypot(p[:, 0]-C[0], (p[:, 1]-C[1])*.85)); topw = _ss(.46, .84, el+.05*mid(p)+.10*_ss(0, -.08, p[:, 1]-C[1])); front = _ss(-.02, -.095, p[:, 1]-C[1])*topw
    # combing field: to the side/back in front of the whorl, radial (with a little swirl) behind it, down and back on the sides
    rad = _nz((p-H.crown)*[1, 1, .3]); rad = _nz(rad+.45*np.cross(rad, [0, 0, -sweep])); wb = _ss(H.crown[1]-.045, H.crown[1]+.015, p[:, 1])[:, None]; ct = _nz(np.array([.85*sweep, .42+1.1*back, .05])+.16*np.stack([mid(p*.7+i) for i in range(3)], -1))*(1-wb)+rad*wb
    c = ct*topw[:, None]+np.array([0, .42, -1.])*(1-topw[:, None]); c = _nz(c-(c*N).sum(1, keepdims=True)*N); e = np.clip(r['e'], 0, 60); low = np.where(r['s'] > 104, 1., 0)
    m1, m2, m3 = int(230*density**.5), int(1500*density**.5), int(6500*density**.7); i2 = _nearest(p+rng.normal(size=p.shape)*.0010, p[rng.choice(n, m2, replace=False)]); g = rng.normal(0, 1, (m2, 5)).clip(-2, 2)[i2]
    Ls = np.where(low > 0, .0036+(side-.0036)*(_ss(1, 40, e) if fade else _ss(-4, 12, e)), side*(.45+.55*_ss(0, 14, e))); L = (Ls*(1-topw)+top*topw*(.72+.36*_ss(.02, -.08, p[:, 1]-C[1])))*(1+.08*big(p*2)+.09*g[:, 3]*topw)*rng.normal(1, .05, n).clip(.7, 1.2)*length*(1-.38*topw*_ss(.015, .05, (p[:, 0]-C[0])*sweep))*(.40+.60*_ss(0, 12, r['e']+5*(1-topw)))
    c2 = _nz(c+g[:, :3]*(tex*(.05+.15*topw*_ss(0, 16, r['e'])))[:, None]+rng.normal(size=(n, 3))*.045); c2 = _nz(c2-(c2*N).sum(1, keepdims=True)*N); lift = np.clip(.22+.20*topw+.30*front*(1-.4*back)+.07*tex*g[:, 4]*topw, .1, .9); d0 = _nz(N*lift[:, None]+c2*(1-lift*.6)[:, None])
    th = (.0010+topw*(.004+.009*rng.random(n)+.0022*tex*g[:, 3])+.0016*rng.random(n))*vol; th = np.clip(th, .0006, None)
    def over(q): return _ss(.84, .42, np.arctan2(q[:, 2]-C[2], np.hypot(q[:, 0]-C[0], (q[:, 1]-C[1])*.85)))     # hair that has passed over the edge hangs down
    def target(q, d, s, t): return c2+H.down*(.30+.25*t+1.7*over(q)*topw)[:, None]+N*(.42*front*(1-t)**1.5*vol)[:, None], .70
    def off(s): return th*(1-np.exp(-(s/.018)**1.4))+.0004
    def cling(q): return .25*(1-topw)+.45*topw*over(q)
    P = _flow(H, p-N*.0008, d0, L, k, target, off, None, cling); P = _smooth(P, 2); T = np.linspace(0, 1, k+1, dtype='f4'); tw = (.10+.90*topw)[:, None]
    P, ids = _locks(P, p, rng, [(m1, .22*tex*_ss(.1, 1, T)*tw*topw[:, None], .6, .001), (m2, .55*(.4+.6*tex)*_ss(.05, 1, T)*tw*rng.uniform(.6, 1, n)[:, None], .45, .0006), (m3, .62*_ss(0, .8, T)*tw*rng.uniform(.4, 1, n)[:, None], .4, .0003)]); (i1, _), (i2, _), (i3, _) = ids
    fly = rng.random(n) < .012; fr = (.00018+.00030*topw+.0012*fly*topw)[:, None]*T; S = T*L[:, None]
    for ax in range(3): P[..., ax] += fr*np.sin(S*150+rng.uniform(0, 6.28, n)[:, None])
    P = H.push(P.astype('f4'), .0003+.0006*T); P = H.exact(P, topw < .5, .0002+.0009*T, [1, 3, 6, 10, 14]); P[:, 0] = p-N*.0008
    var = .06*big(p*2)+rng.normal(0, .07, m2)[i2]+rng.normal(0, .05, m3)[i3]+rng.normal(0, .05, n); return P, _radius(n, k+1, .000050, rng, .3, .7), var, 1.05-.10*T[None]

def _short_grey(human, rng, density, length, colliders, line, sweep=-1, **kw):
    """older man: thinner, receding, softly combed back and to the side"""
    return _short_side(human, rng, density*.75, length, colliders, line or 'old', sweep, **{**dict(top=.045, fade=0, back=.6, thin=.45, tex=.6, vol=.7, side=.022), **kw})
def _bun(human, rng, density, length, colliders, line, loose=1.):
    """hair combed back into a low-high twisted knot (older woman), a few loose strands at the temples and nape"""
    H = Head(human, below=.10); r = _roots(H, rng, 100*density, line or 'female', 6, 4); p, N = r['p'], r['n']; n = len(p); k = 34; big = _Noise(rng, 15); mid = _Noise(rng, 55)
    ax = _nz(np.array([0, .95, .22])); hit = H.bvh.ray_cast(Vector((H.C+ax*.4).tolist()), Vector((-ax).tolist()))[0]; K = np.array(hit if hit else H.C+ax*.1)
    a0 = _nz(p-H.C); ak = _nz(K-H.C); ang = np.arccos(np.clip(a0@ak, -1, 1)); L = np.clip(ang*np.linalg.norm(p-H.C, axis=1)*1.25+.01, .012, None); lay = rng.random(n); th = (.0025+.0095*lay+.003*big(p))*(.6+.4*_ss(0, 1.2, ang)); th = np.clip(th, .001, None)
    c0 = _nz(K-p); c0 = _nz(c0-(c0*N).sum(1, keepdims=True)*N); c0 = _nz(c0+.10*np.stack([mid(p+i) for i in range(3)], -1)); lo = rng.random(n) < (.0025*loose+.045*loose*np.exp(-((r['s']-101)/8)**2)*(r['e'] < 9))*_ss(84, 92, r['s'])
    def target(q, d, s, t): v = _nz(K-q); D, g = H.dist(q); v = v-(v*g).sum(1, keepdims=True)*g*.85; v[lo] = H.down+N[lo]*.12; return v, .55
    def off(s): return th*(1-np.exp(-(s/.03)**1.3))+.0005
    L[lo] = rng.uniform(.03, .085, lo.sum()); P = _flow(H, p-N*.0008, _nz(c0*.9+N*.33), L, k, target, off); P[~lo] = _cut(P[~lo], K, .013); L[~lo] = np.linalg.norm(np.diff(P[~lo], axis=1), axis=2).sum(1); P = _smooth(P, 3); T = np.linspace(0, 1, k+1, dtype='f4')
    P, i = _clump(P, p, rng, 1500, .55*np.sin(np.pi*np.clip(T*1.05, 0, 1))*(~lo)[:, None]*rng.uniform(.3, 1, n)[:, None], .001, .6); S = T*L[:, None]; fr = (.0005+.0022*lo)[:, None]*_ss(.01, .05, S)*rng.gamma(2, .5, n)[:, None]
    for a in range(3): P[..., a] += fr*np.sin(S*(60+25*a)+rng.uniform(0, 6.28, n)[:, None])
    P = H.push(P.astype('f4'), .0004+.0008*T); P[:, 0] = p-N*.0008
    # the knot: a rope of twisted strands laid in a spiral around the axis through K
    m = int(11000*density); e1 = _nz(np.cross(ax, [0, 0, 1])); e2 = np.cross(e1, ax); st = rng.random(m); seg = rng.uniform(.25, .5, m); u = np.clip(st[:, None]*(1.02)-.1+seg[:, None]*T[None], 0, 1); th0 = u*2*np.pi*2.35+.6
    rr = .0275-.0225*u**1.1; hgt = -.003+.019*u**.7; cen = K+(rr*np.cos(th0))[..., None]*e1+(rr*np.sin(th0))[..., None]*e2+hgt[..., None]*ax
    tg = _nz(np.gradient(cen, axis=1)); b1 = _nz(ax-(tg*ax).sum(-1, keepdims=True)*tg); b2 = np.cross(tg, b1); rho = .0118*np.sqrt(rng.uniform(.25, 1.05, m))[:, None]*(1-.35*u)*(.55+.45*_ss(0, .12, u))*(1+.10*np.sin(th0*3+1)); lk = rng.integers(0, 14, m); q = lk[:, None]*2*np.pi/14+rng.normal(0, .16, m)[:, None]+u*9.
    B = cen+(rho*np.cos(q))[..., None]*b1+(rho*np.sin(q))[..., None]*b2; fz = (rng.gamma(1.2, .0005, m)[:, None])*np.sin(np.pi*T)
    for a in range(3): B[..., a] += fz*np.sin(T*(9+4*a)+rng.uniform(0, 6.28, m)[:, None])
    fly = rng.random(m) < .02; B[fly] += (T[None]**2*rng.uniform(.004, .014, fly.sum())[:, None])[..., None]*_nz(rng.normal(size=(fly.sum(), 3))+ax)[:, None]; B = H.push(B.astype('f4'), .001)
    var = np.concatenate([.10*big(p*2)+rng.normal(0, .08, n), rng.normal(0, .07, m)+.03*(lk % 3-1)]); return np.concatenate([P, B]), np.concatenate([_radius(n, k+1, .00005, rng, .5, .9), _radius(m, k+1, .00005, rng, .4, .85)]), var, 1.03-.05*T[None]
def _curly(human, rng, density, length, colliders, line, ext=.062, coil=.0030, pitch=.0085, droop=.35):
    """afro-textured coils: bunches of strands sharing one helix, rounded silhouette, soft shorter hairline"""
    H = Head(human, below=.05); r = _roots(H, rng, 85*density, line or 'female', 9, 7); p, N = r['p'], r['n']; n = len(p); big = _Noise(rng, 13); mid = _Noise(rng, 40); m = int(2300*density**.5); ctr = rng.choice(n, m, replace=False); i = _nearest(p+rng.normal(size=p.shape)*.0012, p[ctr]); k0 = 16; k = 80
    pc = p[ctr]; Nc = N[ctr]; o = _nz(pc-(H.C-np.array([0, 0, .015]))); e = r['e'][ctr]; el = o[:, 2]; Lc = ext*length*(.42+.58*_ss(0, 26, e))*(.72+.38*_ss(-.2, .85, el))*(1+.12*big(pc))*rng.normal(1, .13, m).clip(.6, 1.35)
    dv = _nz(o*.8+Nc*.4+.33*np.stack([mid(pc+j*.7) for j in range(3)], -1)+rng.normal(size=(m, 3))*.20); w1 = rng.normal(size=(m, 3))
    def target(q, d, s, t): return dv+H.down*droop*(t*2.2)+w1*.25*np.sin(t*5+np.arange(m)*1.7)[:, None], .7
    th = rng.uniform(.002, .016, m)
    def off(s): return th*(1-np.exp(-(s/.02)**1.5))+.001
    A = _smooth(_flow(H, pc-Nc*.0008, _nz(Nc+dv*.5), Lc, k0, target, off), 2); x = np.linspace(0, k0, k+1); j = np.minimum(x.astype(int), k0-1); f = (x-j)[None, :, None]; A = A[:, j]*(1-f)+A[:, j+1]*f; A = _smooth(A, 6); T = np.linspace(0, 1, k+1, dtype='f4')
    TT, U, V = _frames(A, H.C-np.array([0, 0, .02])); hand = np.where(rng.random(m) < .5, 1, -1); rad = coil*rng.gamma(9, 1/9, m)*(1+.25*_ss(26, 0, e)*-1); pit = pitch*rng.normal(1, .16, m).clip(.6, 1.5); pc0 = rng.uniform(0, 6.28, m)
    ls = rng.normal(1, .07, n).clip(.7, 1.2)*(1-.45*(rng.random(n) < .12)); Ti = np.clip(T[None]*ls[:, None], 0, 1); S = Ti*Lc[i][:, None]; ix = Ti*k; j = np.minimum(ix.astype(int), k-1); f = (ix-j)[..., None]; g = lambda Z: Z[i[:, None], j]*(1-f)+Z[i[:, None], j+1]*f
    a = hand[i][:, None]*2*np.pi*S/pit[i][:, None]+pc0[i][:, None]+rng.normal(0, .42, n)[:, None]+.5*np.sin(S*70+rng.uniform(0, 6.28, n)[:, None]); R = rad[i][:, None]*rng.normal(1, .16, n)[:, None]*_ss(.0, .012, S)*(1.08-.35*Ti)
    P = g(A)+(R*np.cos(a))[..., None]*g(U)+(R*np.sin(a))[..., None]*g(V); w = _ss(0, .02, S)[..., None]; ro = p-p[ctr[i]]; P = P+ro[:, None]*(1-.82*w)
    fz = (.0006+.0040*(rng.random(n) < .05))[:, None]*_ss(.004, .04, S)
    for q in range(3): P[..., q] += fz*np.sin(S*(150+40*q)+rng.uniform(0, 6.28, n)[:, None])
    P = H.push(P.astype('f4'), .0004+.0008*T); P[:, 0] = p-N*.0008
    var = .04*big(p*2)+rng.normal(0, .03, m)[i]; return P, _radius(n, k+1, .00005, rng, .45, .9), var, 1.02-.05*T[None]

# ------------------------------------------------------------------ facial hair
def _tube(human, key, P, R, mel, red, sides=4, shapes=None, rough=.35):
    """thin tapered mesh tubes (for hairs that must follow shape keys). shapes: {key name: P2}"""
    n, k, _ = P.shape; an = np.arange(sides)*2*np.pi/sides
    def geo(P):
        T, U, B = _frames(P, P.mean(1, keepdims=True)-np.array([0, .3, .1])); return (P[:, :, None]+R[:, :, None, None]*(U[:, :, None]*np.cos(an)[:, None]+B[:, :, None]*np.sin(an)[:, None])).reshape(-1, 3).astype('f4')
    base = (np.arange(n)[:, None, None]*k+np.arange(k-1)[None, :, None])*sides; j = np.arange(sides); j2 = (j+1) % sides
    F = np.stack([base+j, base+j2, base+sides+j2, base+sides+j], -1).reshape(-1, 4); me = bpy.data.meshes.new(f'{human.name}_{key}'); co = geo(P)
    me.vertices.add(len(co)); me.vertices.foreach_set('co', co.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype('i4')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', (np.arange(len(F))*4).astype('i4')); me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); m = bpy.data.materials.new(me.name)
    if m.node_tree is None: m.use_nodes = True
    b = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); mm = float(np.mean(mel)); a = np.exp(-(-math.log(max(1-mm, 1e-4))/max(1, 1.1))*np.array([.38, .60, 1.0])*3.6); b.inputs['Base Color'].default_value = (*[float(x) for x in a], 1)
    b.inputs['Roughness'].default_value = rough; me.materials.append(m); ob = bpy.data.objects.new(me.name, me); human.col.objects.link(ob); human.parts[key] = ob; _attach(human, ob)
    for nm, P2 in (shapes or {}).items():
        if not me.shape_keys: ob.shape_key_add(name='Basis')
        kb = ob.shape_key_add(name=nm); kb.data.foreach_set('co', geo(P2).ravel()); kb.value = 0
    return ob
def _heads(human, keys):
    """[current head] + one per extra expression {name: expression dict (same meaning as Human.shape_key)}"""
    out = [(None, Head(human, sdf=False))]
    for nm, ex in (keys or {}).items(): out.append((nm, Head(human, sdf=False, V=human.V+human.express(ex)-human.V0)))
    return out
_BROW = np.array([[12, 829.6, 2.3], [16, 828.0, 3.3], [21, 826.2, 3.8], [28, 824.2, 3.7], [36, 822.8, 3.3], [42, 822.6, 2.8], [48, 823.8, 2.2], [55, 826.6, 1.8], [62, 830.0, 1.4], [69, 833.6, 1.0]])
def brows(human, color='brown', grey=0., seed=1, density=1., thickness=1., length=1., keys=None, u=0., key='brows'):
    """strand eyebrows. thickness scales the band height, u shifts it (image units, + = down). With keys={name: expression} mesh tubes with
    those shape keys are made (animate value together with Human.shape_key), otherwise hair curves."""
    res = []
    for nm, H in _heads(human, keys):
        rng = np.random.default_rng(seed+50); Pa = []
        for sg in (1, -1):
            m = int(640*density*max(1., thickness)); q = rng.beta(1.05, 1.25, m)*57+12; c = np.interp(q, _BROW[:, 0], _BROW[:, 1])+u; hw = np.interp(q, _BROW[:, 0], _BROW[:, 2])*thickness
            v = np.clip(rng.normal(.0, .5, m), -.95, 1.1); keep = rng.random(m) < (.32+.68*_ss(12, 20, q))*(1-.74*_ss(38, 58, q)); Ln = length*(.0052+.0020*np.exp(-((q-28)/14)**2))*rng.normal(1, .16, m).clip(.55, 1.4)*(1-.35*_ss(50, 69, q)); lift = rng.uniform(.10, .40, m)
            an = np.radians(np.interp(q, [12, 17, 24, 34, 48, 69], [70, 48, 25, 9, -5, -19])+v*-1*np.interp(q, [12, 22, 40, 69], [2, 16, 26, 14])+rng.normal(0, 9, m)); bend = np.radians(rng.normal(-14, 9, m)); zz = rng.uniform(.0002, .0011, m)
            for i in range(m):                                                    # an: 90 = up, 0 = outwards
                if not keep[i]: continue
                S, U0 = q[i], c[i]+v[i]*hw[i]; p, N, _ = H.at(U0, MID-sg*S); po, _, _ = H.at(U0, MID-sg*(S+2)); out = _nz(po-p); up = _nz(np.cross(N, out)*sg); up = up if up[2] > 0 else -up; L = [p-N*.0004]; x = p
                for j in range(1, 7):
                    t = j/6; a = an[i]+bend[i]*t; d = _nz(out*math.cos(a)+up*math.sin(a)+N*lift[i]*(1-1.3*t)); x = x+d*Ln[i]/6; l, nn, _, dd = H.bvh.find_nearest(x.tolist()); w = min(1, t*2)*zz[i]; e = (Vector(x.tolist())-l).dot(nn)
                    if e < w: x = np.array(l+nn*w)
                    L.append(x)
                Pa.append(L)
        res.append((nm, np.array(Pa, 'f4')))
    P = res[0][1]; n = len(P); m, red = _color(color); m = _deep(min(.97, m*1.08+.07)); g = rng.random(n) < grey; mel = np.where(g, .06, np.clip(m*rng.normal(1, .07, n), 0, .98)); R = _radius(n, 7, .000043, rng, .12, .3)
    if keys: return _tube(human, key, P, R, mel, red, 4, dict(res[1:]))
    return _curves(human, key, P, R, mel, red, hair_material(human.name+'_'+key, .42, .58), np.where(g, .85, 0.))
_LID_UP = np.array([[493.5, 838.2], [490.5, 836.8], [487.5, 835.6], [484.5, 834.8], [481.5, 834.6], [478.5, 834.8], [477.0, 835.2], [475.5, 835.7], [473.8, 837.0]])   # (k, u) front edge of the lid margins, left eye
_LID_LO = np.array([[490.5, 842.0], [487.5, 842.6], [484.5, 842.9], [481.5, 842.9], [478.5, 842.7], [476.5, 842.2], [473.8, 841.7]])
def lashes(human, color='black', seed=1, density=1., length=1., keys=None, lower=True, key='lashes', female=None):
    """curved tapering lashes on both lids. keys={'blink': {'eye-left-closure':1,'eye-right-closure':1}} adds shape keys of the same name
    (mesh tubes) so that the lashes close with the lids. length 1 = female 9 mm; use about .75 for men."""
    res = []; b = human.rig.data.bones
    for nm, H in _heads(human, keys):
        rng = np.random.default_rng(seed+70); Pa = []; Ra = []; ref = res and [H0.at(837, MID-g*22)[0][2]-H.at(837, MID-g*22)[0][2] for g in (1, -1)]; H0 = H if not res else H0
        for sg, eb in ((1, 'eye.L'), (-1, 'eye.R')):
            E = np.array(b[eb].head_local, 'f8')
            for up in ((True, False) if lower else (True,)):
                lid = _LID_UP if up else _LID_LO; m = int((135 if up else 62)*density); cl = int(m/3.2); tc = np.sort(rng.random(cl)); tc = np.linspace(.03, .985, cl)+rng.normal(0, .006, cl); ci = rng.integers(0, cl, m)
                q = np.clip(tc[ci]+rng.normal(0, .011, m), 0, 1); f = np.linspace(0, 1, len(lid)); kk, uu = np.interp(q, f, lid[:, 0]), np.interp(q, f, lid[:, 1])+rng.uniform(-.3, .4, m)*(1 if up else -1); fan = (tc-.45)[ci]*1.15+rng.normal(0, .07, m)
                ln = length*np.where(up, .0083*(.62+.42*np.sin(np.pi*np.clip(q*.85+.12, 0, 1))), .0050*(.6+.45*q))*rng.normal(1, .14, m).clip(.5, 1.25); curl = rng.normal(1.25 if up else .55, .13, m); drop0 = rng.normal(-.22 if up else -.62, .06, m); rk = rng.normal(1, .1, m)
                if res and up: cl_ = float(np.clip(ref[0 if sg > 0 else 1]/.007, 0, 1)); drop0 = drop0-.55*cl_; curl = curl*(1-.45*cl_)      # closed lid: lashes point down
                for i in range(m):
                    k0 = kk[i] if sg > 0 else 2*MID-kk[i]; p, N, _ = H.at(uu[i], k0); o = _nz(p-E); lat = _nz(np.cross([0, 0, 1], o)); lat = lat if lat[0]*sg > 0 else -lat; upv = _nz(np.cross(o, lat)); upv = upv if upv[2] > 0 else -upv
                    f0 = _nz(o+lat*fan[i]); L = [p-f0*.0004]; x = p
                    for j in range(1, 9):
                        t = j/8; a = drop0[i]+curl[i]*t**1.25; x = x+(f0*math.cos(a)+upv*math.sin(a))*ln[i]/8; L.append(x)
                    Pa.append(L); Ra.append((.000062 if up else .000045)*rk[i])
        res.append((nm, np.array(Pa, 'f4')))
    P = res[0][1]; t = np.linspace(0, 1, 9); R = (np.array(Ra)[:, None]*(1-.88*t**1.5)).astype('f4'); m, red = _color(color); return _tube(human, key, P, R, max(m, .93), red, 5, dict(res[1:]), .3)
def _short(H, r, d, L, k, rng, lift, curl=0.):
    """short hairs lying on the skin: d direction, L length, lift 0..1 off the skin"""
    p, N = r['p'], r['n']; n = len(p); d = _nz(d-(d*N).sum(1, keepdims=True)*N); P = np.empty((n, k+1, 3), 'f4'); P[:, 0] = p-N*.0004; x = p.copy(); w = _nz(rng.normal(size=(n, 3))); ph = rng.uniform(0, 6.28, n)
    for j in range(1, k+1):
        t = j/k; e = _nz(d*(1-lift)[:, None]+N*(lift*(1.25-.6*t))[:, None]+(curl*np.sin(ph+4.2*t))[:, None]*w); x = x+e*(L/k)[:, None]; P[:, j] = x
    return P
def _flowdir(r, H, rng, a=.35):
    """natural facial hair direction: down, away from the midline on the lips, backwards towards the ears on the cheeks"""
    p = r['p']; sx = np.sign(p[:, 0]); d = np.zeros((len(p), 3), 'f4'); d[:, 2] = -1; lip = _ss(902, 894, r['u'])*_ss(46, 30, r['s']); d[:, 0] += sx*(.15+.75*lip); d[:, 1] += .35*_ss(45, 95, r['s']); return d+rng.normal(size=d.shape)*a*.5+a*np.stack([_Noise(rng, 60)(p) for _ in range(3)], -1)
_BEARD = [(0, 886.5), (18, 887.5), (30, 890), (40, 893), (52, 897), (66, 893), (84, 884), (98, 873), (108, 860), (114, 846), (127, 850), (137, 866), (141, 892), (140, 915), (128, 932), (105, 948), (70, 972), (40, 982), (0, 985)]
def _inpoly(q, S, U):
    ins = np.zeros(len(S), bool)
    for p, r in zip(q, np.roll(q, -1, 0)): c = (p[1] > U) != (r[1] > U); ins ^= c & (S < (r[0]-p[0])*(U-p[1])/((r[1]-p[1]) or 1e-9)+p[0])
    d = np.full(len(S), 1e9); X = np.stack([S, U], -1)
    for a, b in zip(q[:-1], q[1:]): e = b-a; t = np.clip(((X-a)@e)/(e@e), 0, 1); d = np.minimum(d, np.linalg.norm(X-a-t[:, None]*e, axis=1))
    return np.where(ins, d, -d)
def beard(human, style='stubble', color='brown', grey=0., seed=1, density=1., length=1., key='beard'):
    """style 'stubble' (1-2.5 mm shadow) or 'full_short' (about 10 mm, soft neck line, moustache)."""
    H = Head(human, sdf=False); rng = np.random.default_rng(seed+90); full = style == 'full_short'; q = np.array(_BEARD, 'f8'); n1 = _Noise(rng, 70)
    def dens(u, s, k):
        e = _inpoly(q, s, u)+2.2*n1(np.stack([u, k, 0*u], -1)*.001); mu = _ss(40, 30, s)*_ss(903, 899, u); d = _ss(-3, (9 if full else 14)-7*mu, e+2*mu); d *= 1+.0*mu; lip = ((s/33)**2+((u-908.5)/11.5)**2); d *= _ss(.98, 1.14, lip)
        d *= 1-.75*np.exp(-((s-17)/6)**2-((u-925)/5)**2)*(not full)-.35*np.exp(-((s-17)/6)**2-((u-925)/5)**2)*full; return d*(1-.45*_ss(948, 972, u))
    r = H.scatter(rng, (95 if full else 62)*density, dens, (835, 991)); n = len(r['p']); e = _inpoly(q, r['s'], r['u']); d = _flowdir(r, H, rng, .30)
    if full: L = length*(.0022+.0070*_ss(0, 22, e+15*_ss(46, 36, r['s'])*_ss(904, 898, r['u'])))*(1+.35*_ss(930, 945, r['u'])*_ss(30, 10, r['s'])-.15*_ss(900, 892, r['u']))*rng.normal(1, .18, n).clip(.4, 1.5); P = _short(H, r, d, L, 7, rng, rng.uniform(.25, .60, n), .35)
    else: L = length*rng.uniform(.0008, .0024, n); P = _short(H, r, d, L, 3, rng, rng.uniform(.3, .7, n), .1)
    k = P.shape[1]
    if full: P, _ = _clump(P, r['p'], rng, n//9, .45*np.linspace(0, 1, k), .0005, .6)
    m, red = _color(color); m = _deep(m); g = rng.random(n) < grey; mel = np.where(g, .04, 1-(1-m)**rng.normal(1.0, .16, n).clip(.5, 1.6)); return _curves(human, key, P, _radius(n, k, .000052, rng, .35, .5), mel, red*1.2+.05, hair_material(human.name+'_'+key, .43, .62), np.where(g, .85, 0.))
def fuzz(human, seed=1, density=1., length=1., color=.12, key='fuzz'):
    """very fine pale vellus hair on cheeks, jaw, forehead, upper lip and neck - only visible in rim / grazing light"""
    H = Head(human, sdf=False); rng = np.random.default_rng(seed+130); f = _hairline('female')
    def dens(u, s, k):
        lip = _ss(1.0, 1.2, (s/33)**2+((u-908.5)/12.5)**2); eye = _ss(1., 1.4, ((s-34)/22)**2+((u-838)/14)**2); nose = 1-.8*_ss(15, 9, s)*_ss(845, 855, u)*_ss(892, 886, u); ear = _ss(134, 128, s)+_ss(200, 206, s)*0; return lip*eye*nose*ear*_ss(8, -3, f(s, u))*(.55+.45*_ss(60, 90, s))
    r = H.scatter(rng, 55*density, dens, (745, 991)); n = len(r['p']); L = length*rng.gamma(6, 1/6, n)*(.0011+.0013*_ss(55, 100, r['s'])+.0008*_ss(790, 765, r['u'])); d = _flowdir(r, H, rng, .35); P = _short(H, r, d, L, 4, rng, rng.uniform(.25, .7, n), .15)
    m, red = _color(color); return _curves(human, key, P, _radius(n, 5, .000011, rng, .3, .3), m, .6, hair_material(human.name+'_'+key, .40, .60))
