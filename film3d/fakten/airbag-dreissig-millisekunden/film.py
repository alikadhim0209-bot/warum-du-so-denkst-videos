"""Airbag short. Module frame (metres): z = towards the driver, -x = 12 o'clock, can bottom at z = 0, pad at z = .09, rim centre at z = .095.
The bag is a real cloth simulation (own small XPBD solver in C, below), baked to PC2 files in cache/ and replayed with a keyed time."""
from kern import *
import kern, math, random, ctypes, subprocess, struct
import numpy as np
CA = kern.W+'/airbag-dreissig-millisekunden'; os.makedirs(CA, exist_ok=True); PI = math.pi
# ================================================================= cloth
SOLVER = 11         # raise after a change of the solver: old bakes are ignored
def _lib():
    p = f'{CA}/tuch{SOLVER}'
    if not os.path.exists(p+'.so'): open(p+'.c', 'w').write(_C.split('/*C')[1].split('C*/')[0]); subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', '-o', p+f'.{os.getpid()}.so', p+'.c', '-lm']); os.replace(p+f'.{os.getpid()}.so', p+'.so')
    return ctypes.CDLL(p+'.so')
def sacknetz(R=3.5, K=36, mund=.5):
    """two sewn discs, uniform triangles. unit dm. returns flat positions, triangles, side (+1 front, -1 back, 0 seam)"""
    P = [(0, 0)]; st = [0]; F = []
    for k in range(1, K+1): st.append(len(P)); P += [(R*k/K*math.cos(2*PI*j/(6*k)), R*k/K*math.sin(2*PI*j/(6*k))) for j in range(6*k)]
    ix = lambda k, j: 0 if k == 0 else st[k]+j % (6*k)
    for k in range(1, K+1):
        for s in range(6):
            for q in range(k):
                a, b, c = ix(k, s*k+q), ix(k, s*k+q+1), ix(k-1, s*(k-1)+q); F.append((a, b, c))
                if q < k-1: F.append((b, ix(k-1, s*(k-1)+q+1), c))
    P = np.array(P); n = len(P); r = np.hypot(*P.T); rim = r > R-1e-6; m = np.full(n, -1); hin = np.where(~rim & (r >= mund-1e-6))[0]; m[hin] = n+np.arange(len(hin)); m[rim] = np.where(rim)[0]
    H = [(m[a], m[c], m[b]) for a, b, c in F if min(m[a], m[b], m[c]) >= 0]; S = np.concatenate([np.where(rim, 0, 1), -np.ones(len(hin))]); return np.concatenate([P, P[hin]]), np.array(F+H, 'i4'), S
def gefaltet(X, S, ri=.20, ra=.60, lagen=5, z0=.50, z1=.86):
    rng = np.random.default_rng(3); r = np.hypot(*X.T); th = np.arctan2(X[:, 1], X[:, 0]); R = r.max(); s = np.where(S < 0, r/R, 2-r/R); rr = ri+(ra-ri)*np.abs((s*lagen % 2)-1); rr = np.where(S > 0, np.minimum(rr, r), rr); z = z0+(z1-z0)*s/2
    k = np.clip((r-.5)/.35, 0, 1); b = S < 0; rr = np.where(b, .5*(1-k)+rr*k, rr); z = np.where(b, .26+(z-.26)*k, z); o = np.stack([rr*np.cos(th), rr*np.sin(th), z], 1); return o+rng.normal(0, .012, o.shape)*(~(b & (r < .62)))[:, None]
RADFORM = [(0, .45), (.46, .45), (.48, .27), (.60, .26), (.63, .90), (.80, .99), (1.60, .87), (1.68, 1.0), (1.76, 1.08), (1.85, 1.10), (1.95, 1.06), (2.0, .95), (1.98, .84)]
def tuch(name, start, N, druck, sub=60, grav=((0, 0),), pull=(0, 0, -1), dehn=1e-7, stauch=.1, bieg=.1, damp=.15, fr=.02, kugeln=None, selbst=0., masse=.01, form=RADFORM, ziel=None, zug=((0, 0),)):
    """runs or loads one simulation: float32 array frames x verts x 3 (dm)"""
    p = f'{CA}/sim{SOLVER}_{name}.npy'
    if os.path.exists(p): return np.load(p, mmap_mode='r')
    X, F, S = sacknetz(); n = len(X); rng = np.random.default_rng(5); ed = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); ed = ed[rng.permutation(len(ed))].astype('i4'); M_ = {}
    for t in F:
        for i in range(3): M_.setdefault(tuple(sorted((int(t[i]), int(t[(i+1) % 3])))), []).append(int(t[(i+2) % 3]))
    bp = np.array([v for v in M_.values() if len(v) == 2], 'i4'); L = lambda e: np.hypot(*(X[e[:, 0]]-X[e[:, 1]]).T); h = L(ed).mean(); lb = L(bp); lb = np.where(lb < h*1.2, h*1.6, lb); w = np.where((S < 0) & (np.hypot(*X.T) < .62), 0., 1/masse)
    rr = np.hypot(*X.T); zi = np.where((S > 0) & (rr < 1.12))[0].astype('i4'); zl = np.full(len(zi), 3.15)        # tether straps behind the inner seam
    ip = lambda a: np.interp(np.arange(N), *zip(*a)); K = np.zeros((N, 0, 4)) if kugeln is None else kugeln; Q = [np.array(a, 'f8') for a in (L(ed), lb, w, start, ip(druck), ip(grav), np.tile(np.array(pull, float), (N, 1)), form, K, start if ziel is None else ziel, ip(zug))]; o = np.empty((N, n, 3), 'f4'); c = lambda a: a.ctypes.data_as(ctypes.c_void_p); d = ctypes.c_double; t0 = time.time()
    _lib().lauf(n, len(F), c(F), len(ed), c(ed), c(Q[0]), len(bp), c(bp), c(Q[1]), c(Q[2]), c(Q[3]), N, sub, c(Q[4]), c(Q[5]), c(Q[6]), d(dehn), d(stauch), d(bieg), d(damp), len(form), c(Q[7]), d(fr), K.shape[1], c(Q[8]), len(zi), c(zi), c(zl), c(Q[9]), c(Q[10]), d(selbst), c(o)); print(f'Tuch {name}: {time.time()-t0:.1f} s, r {np.hypot(o[-1, :, 0], o[-1, :, 1]).max():.2f} z {o[-1, :, 2].max():.2f}', flush=True)
    o = np.concatenate([np.array(start, 'f4')[None], o]); np.save(p[:-4]+f'.{os.getpid()}.npy', o); os.replace(p[:-4]+f'.{os.getpid()}.npy', p); return np.load(p, mmap_mode='r')
def sim_auf():
    """deployment from the folded packet; near the end the cloth is drawn to a cleanly inflated bag, so that no twisted fold survives"""
    X, F, S = sacknetz(); r = np.hypot(*X.T); k = np.clip((r-.62)/.6, 0, 1); k = k*k*(3-2*k); rng = np.random.default_rng(1); z = np.where(S > 0, 1.5, np.where(S < 0, .26*(1-k)+1.40*k, 1.45))+rng.normal(0, .01, len(X))*(S >= 0)
    R = tuch('rund', np.c_[X, z], 60, [(0, .3)], damp=.5)[-1]; Z = np.array(R, 'f8'); th = np.arctan2(X[:, 1], X[:, 0]); from scipy.ndimage import gaussian_filter1d as gf
    q = np.round(r/3.5*36).astype(int); lauf_ = np.where(S < 0, q, 72-q); prof = np.array([(np.hypot(*Z[lauf_ == j, :2].T).mean(), Z[lauf_ == j, 2].mean()) for j in range(6, 73)]); prof[-1, 0] = 0      # mouth -> seam -> middle of the front sheet; averaged round the axis = no corners along the mesh directions
    m = np.r_[prof, prof[-2::-1]*[-1, 1]]; m = gf(m, 2.2, axis=0)[:len(prof)]; m[:4] = prof[:4]; k_ = np.clip(lauf_-6, 0, 66); falte = .023*np.exp(-((lauf_-36)/7.)**2)*np.sin(40*th+1.3*np.sin(3*th))+.02*np.exp(-((lauf_-40)/16.)**2)*np.sin(13*th+2); rr = m[k_, 0]*(1+falte*.6); ziel = np.c_[rr*np.cos(th), rr*np.sin(th), m[k_, 1]+falte*.5]; ziel[(S < 0) & (r < .62)] = Z[(S < 0) & (r < .62)]
    return tuch('auf', gefaltet(X, S), 70, [(0, .5), (10, 1.2), (20, 1.1), (30, .4), (40, .3)], ziel=ziel, zug=[(0, 0), (12, 0), (17, .0006), (24, .008), (30, .05), (70, .05)])
LOCH = [(2.90, a) for a in (PI-.50, PI+.50)]        # vents in the back sheet: flat radius (dm), angle; pi = 12 o'clock
def stoff(name='sackstoff', farbe='#f4f5f7', alpha=1.):
    """woven nylon: weave + soft crumple from the flat position (uv), stitched seam rings"""
    import bpy
    m = mat(name, farbe, .62, sss=0); nt = m.node_tree; N = nt.nodes; L = nt.links.new; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); p.inputs['Sheen Weight'].default_value = .25; p.inputs['Alpha'].default_value = alpha
    uv = N.new('ShaderNodeUVMap'); ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L(uv.outputs[0], ln.inputs[0]); r = ln.outputs['Value']
    def band(r0, b): a = N.new('ShaderNodeMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = r0; L(r, a.inputs[0]); c = N.new('ShaderNodeMath'); c.operation = 'ABSOLUTE'; L(a.outputs[0], c.inputs[0]); d = N.new('ShaderNodeMath'); d.operation = 'LESS_THAN'; d.inputs[1].default_value = b; L(c.outputs[0], d.inputs[0]); return d.outputs[0]
    su = None
    for r0, b in ((3.33, .010), (3.39, .010), (.99, .010), (1.05, .010)):
        x = band(r0, b)
        if su is None: su = x
        else: q = N.new('ShaderNodeMath'); q.operation = 'MAXIMUM'; L(su, q.inputs[0]); L(x, q.inputs[1]); su = q.outputs[0]
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb(farbe), 1); mx.inputs[7].default_value = (*rgb('#aeb9c6'), 1); L(su, mx.inputs[0]); L(mx.outputs[2], p.inputs['Base Color'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5.5; nz.inputs['Detail'].default_value = 3; L(uv.outputs[0], nz.inputs['Vector']); wv = N.new('ShaderNodeTexChecker'); wv.inputs['Scale'].default_value = 60; L(uv.outputs[0], wv.inputs['Vector'])
    b1 = N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .35; b1.inputs['Distance'].default_value = .006; L(nz.outputs[0], b1.inputs['Height']); b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .12; b2.inputs['Distance'].default_value = .0006; L(wv.outputs[1], b2.inputs['Height']); L(b1.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], p.inputs['Normal']); return m
def sack(name, zeit, halb=False, loecher=True, material=None, dick=.0016, stufe=1, B=None, art='linear'):
    """bag object replaying simulation `name`; zeit = [(shot frame, simulation frame), ..]. halb: only the half behind the plane y = 0. Returns object (and the vent frames helper)"""
    import bpy
    B = np.load(f'{CA}/sim{SOLVER}_{name}.npy', mmap_mode='r') if B is None else B; X, F, S = sacknetz(); pc = f'{CA}/{name}{SOLVER}.pc2'
    if not os.path.exists(pc):
        t = pc+str(os.getpid())
        with open(t, 'wb') as f: f.write(struct.pack('<12siiffi', b'POINTCACHE2\0', 1, B.shape[1], 0., 1., B.shape[0])); f.write((np.asarray(B)*.1).astype('<f4').tobytes())
        os.replace(t, pc)
    keep = np.ones(len(F), bool); c = X[F].mean(1); ry = X[F][:, :, 1].min(1)
    if halb: keep &= ry > -1e-6
    if loecher:
        for r, a in LOCH: d = np.hypot(X[:, 0]-r*math.cos(a), X[:, 1]-r*math.sin(a)); v = (d < .17) & (S < 0); keep &= ~v[F].any(1)
    o = _nm = kern._mesh('sack', np.asarray(B[0])*.1, F[keep], material or stoff()); me = o.data
    u = me.uv_layers.new(name='UVMap'); li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); u.data.foreach_set('uv', X[li].ravel().astype('f4'))
    q = o.modifiers.new('zeit', 'MESH_CACHE'); q.cache_format = 'PC2'; q.filepath = pc; q.play_mode = 'CUSTOM'; q.time_mode = 'FRAME'; q.interpolation = 'LINEAR'; key(o, 'modifiers["zeit"].eval_frame', zeit, art)
    s = o.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = stufe
    if dick: s = o.modifiers.new('dicke', 'SOLIDIFY'); s.thickness = dick; s.offset = 0
    return o
def anker(name, zeit, r, a, N, art='linear', schritt=1):
    """follows a point of the back sheet: list of (frame, position, normal) in module metres"""
    B = np.load(f'{CA}/sim{SOLVER}_{name}.npy', mmap_mode='r'); X, F, S = sacknetz(); d = np.hypot(X[:, 0]-r*math.cos(a), X[:, 1]-r*math.sin(a))+(S >= 0)*9; ring = np.where((d > .15) & (d < .32))[0]; an = np.arctan2(X[ring, 1]-r*math.sin(a), X[ring, 0]-r*math.cos(a)); ring = ring[np.argsort(an)]; o = []
    for f in range(1, N+1, schritt):
        t = np.interp(f, *zip(*zeit)); i = int(min(len(B)-2, max(0, math.floor(t)))); u = min(1, max(0, t-i)); P = (B[i][ring]*(1-u)+B[i+1][ring]*u)*.1; c = P.mean(0); q = P-c; n = np.linalg.svd(q)[2][2]; w = np.cross(q, np.roll(q, -3, 0)).sum(0); n = n*(-1 if n @ np.array((-.5, math.sin(a)*.4, -.8)) < 0 else 1); n = n*.45+np.array((-.45, math.sin(a)*.5, -.75)); o.append((f, c, n/np.linalg.norm(n)))
    return o
def loch(name, zeit, k, N):
    """reinforced rim + dark opening on vent k, follows the cloth; returns (group, last position, last normal)"""
    from mathutils import Vector
    A = anker(name, zeit, *LOCH[k], N); ring = dreh([(.0165, -.0012), (.030, -.0010), (.031, 0), (.030, .0018), (.0175, .0022), (.0160, .0010)], mat('lochrand', '#dfe5ec', .6, relief=.2, korn=900), 64, 'lochrand'); naht = [schlauch([(.0272*math.cos(q+dq), .0272*math.sin(q+dq), .0021) for dq in (-.05, 0, .05)], .0005, mat('faden', '#8296b0', .6)) for q in np.linspace(0, 2*PI, 34, endpoint=False)]
    g = gruppe([ring]+naht, name='loch'); g.rotation_mode = 'QUATERNION'
    for f, c, n in A: g.location = c+n*.001; g.rotation_quaternion = Vector(n).to_track_quat('Z', 'Y'); g.keyframe_insert('location', frame=f); g.keyframe_insert('rotation_quaternion', frame=f)
    return g, A[-1][1], A[-1][2]
# ================================================================= tools
def halbdreh(poly, m, a0=0., a1=PI, innen=None, n=72, name='halb', hart=38, spiegel=None):
    """closed (r, z) polygon in mm swept from angle a0 to a1; the end faces are the cut faces. spiegel = second polygon with the same number of points: shape key 'form'"""
    import bpy, bmesh
    def pts(P): return [(max(r, 0)*.001*math.cos(a), max(r, 0)*.001*math.sin(a), z*.001) for a in np.linspace(a0, a1, n+1) for r, z in P]
    k = len(poly); f = [(i*k+q, i*k+(q+1) % k, (i+1)*k+(q+1) % k, (i+1)*k+q) for i in range(n) for q in range(k)]; o = kern._mesh(name, pts(poly), f+[tuple(range(k)), tuple(n*k+q for q in range(k))[::-1]], m) if False else None
    me = bpy.data.meshes.new(name); me.from_pydata(pts(poly), [], f+[tuple(range(k))[::-1], tuple(n*k+q for q in range(k))]); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); m = M(m) if isinstance(m, str) else m; me.materials.append(m); me.materials.append(m if innen is None else M(innen) if isinstance(innen, str) else innen)
    me.polygons.foreach_set('use_smooth', [True]*len(f)+[False]*2); me.polygons.foreach_set('material_index', [0]*len(f)+[1]*2)
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    if spiegel: o.shape_key_add(name='Basis'); s = o.shape_key_add(name='form'); s.data.foreach_set('co', np.array(pts(spiegel), 'f4').ravel())
    e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(hart); return o
def rund(P, r=.6, seg=3):
    """rounds the corners of a polygon (mm)"""
    P = [np.array(p, float) for p in P]; o = []
    for i, p in enumerate(P):
        a, b = P[i-1]-p, P[(i+1) % len(P)]-p; la, lb = np.linalg.norm(a), np.linalg.norm(b); q = min(r, la*.45, lb*.45); A, B = p+a/la*q, p+b/lb*q
        o += [tuple((1-t)**2*A+2*t*(1-t)*p+t*t*B) for t in np.linspace(0, 1, seg+1)]
    return o
def band(P, d):
    """open centre line (mm) -> closed polygon with thickness d"""
    P = np.array(P, float); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; n = np.stack([-t[:, 1], t[:, 0]], 1)*d/2; return [tuple(q) for q in np.concatenate([P+n, (P-n)[::-1]])]
def loft(ringe, m=None, name='loft', kappen=True, sub=1):
    """closed body through rings of points with equal count"""
    n = len(ringe[0]); v = [p for r in ringe for p in r]; f = [(i*n+q, i*n+(q+1) % n, (i+1)*n+(q+1) % n, (i+1)*n+q) for i in range(len(ringe)-1) for q in range(n)]
    if kappen: f += [tuple(range(n))[::-1], tuple((len(ringe)-1)*n+q for q in range(n))]
    o = kern._mesh(name, v, f, m); import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    if sub: s = o.modifiers.new('sub', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def oval(c, u, v, a, b, e=2.4, n=24):
    """superellipse ring round c in the plane of unit vectors u, v"""
    c, u, v = (np.array(q, float) for q in (c, u, v)); s = lambda x: math.copysign(abs(x)**(2/e), x); return [tuple(c+u*a*s(math.cos(t))+v*b*s(math.sin(t))) for t in np.linspace(0, 2*PI, n, endpoint=False)]
def verbinde(obs, name='gross'):
    """joins evaluated meshes to one object"""
    import bpy; obs = [mesh(o) if (o.type != 'MESH' or len(o.modifiers)) else o for o in obs]
    with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
    obs[0].name = name; return obs[0]
def draehte(linien, r, m, name='draht'):
    """many thin poly lines as one curve object"""
    import bpy; c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 1
    for P in linien: s = c.splines.new('POLY'); s.points.add(len(P)-1); s.points.foreach_set('co', np.c_[np.array(P, 'f4'), np.ones(len(P), 'f4')].ravel())
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); c.materials.append(M(m) if isinstance(m, str) else m); return o
def halb(o, seite=1, innen=None):
    """static cut at y = 0; seite 1 keeps the back (y > 0). Returns a plain mesh"""
    import bpy; c = schnitt(o, (0, 0, 0), (0, -seite, 0), M(innen) if isinstance(innen, str) else innen, gr=2.); q = mesh(o); bpy.data.objects.remove(c); return q
def fwert(m, name, paare, art='linear'):
    """keys a Value node called `name` in material m"""
    n = m.node_tree.nodes[name]; s = n.outputs[0]
    for f, v in paare: s.default_value = v; s.keyframe_insert('default_value', frame=f)
    for fc in kurven(m.node_tree):
        for k in fc.keyframe_points: k.interpolation = dict(linear='LINEAR', weich='SINE')[art]
def sichtbar(o, f0, f1=10**6):
    for f, v in ((0, True), (f0, False), (f1, True)): o.hide_render = v; o.keyframe_insert('hide_render', frame=f)
# ================================================================= steering wheel
LEDER = lambda: mat('leder', '#23262b', .46, relief=.35, korn=700); POLSTER = lambda: mat('polster', '#30343b', .5, relief=.28, korn=520, lack=.08); KERN = lambda: mat('schaumkern', '#5a616b', .75, relief=.2, korn=400)
def _pad(z=lambda r: 95-3.2*(r/76)**2): r = np.linspace(0, 70, 10); return [(q, z(q)) for q in r]+[(75, 91.0), (78.4, 89), (80, 85.5), (80, 70), (77.6, 70), (77.4, 84), (74, 87.6)]+[(q, z(q)-4) for q in r[::-1]]
def hupe_zeichen():
    """small raised horn symbol, flat on the pad, upright for the driver (up = -x)"""
    m = mat('zeichen', '#d9dee4', .4); o = []; z = .0962
    H = [(-.0135, -.0022), (-.0035, -.0022), (.006, -.0072), (.006, .0072), (-.0035, .0022), (-.0135, .0022)]; o.append(prisma([(-b, a) for a, b in H], z-.0012, z, m))
    for r in (.0055, .0095, .0135): o.append(schlauch([(-r*math.sin(a), .0085+r*.55*math.cos(a)+.000, z-.0003) for a in np.linspace(-.8, .8, 7)], .00065, m))
    return o
def prisma(P, z0, z1, m=None, name='prisma'): n = len(P); return kern._mesh(name, [(*p, z0) for p in P]+[(*p, z1) for p in P], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], m, glatt=False)
def kranz(m=None):
    """rim: 370 mm, oval grip with thumb rests and a sewn seam inside"""
    n = 144; R = []
    for i in range(n):
        a = 2*PI*i/n; d = sum(math.exp(-((math.atan2(math.sin(a-c), math.cos(a-c)))/.16)**2) for c in (PI-.98, PI+.98)); ra, rb = .0148+.0022*d, .0165+.0012*d; R.append(oval((.185*math.cos(a), .185*math.sin(a), .095), (math.cos(a), math.sin(a), 0), (0, 0, 1), ra, rb, 2.1, 20))
    o = loft(R+[R[0]], m or LEDER(), 'kranz', False); L = []
    for i in range(230):
        a = 2*PI*i/230; c, s = math.cos(a), math.sin(a)
        if any(abs(math.atan2(math.sin(a-q), math.cos(a-q))) < .17 for q in (0, PI/2, -PI/2)): continue
        d = sum(math.exp(-((math.atan2(math.sin(a-q), math.cos(a-q)))/.16)**2) for q in (PI-.98, PI+.98)); L.append([((.1700-.0022*d)*math.cos(a+w), (.1700-.0022*d)*math.sin(a+w), .095+h) for w, h in ((-.008, -.0035), (0, 0), (.008, .0035))])
    return [o, draehte(L, .0007, mat('naht', '#b9c2cc', .6))]
def speichen(m=None):
    O = []
    for a, b0, b1 in ((PI/2, .030, .019), (-PI/2, .030, .019), (0, .026, .020)):
        u = np.array((math.cos(a), math.sin(a), 0)); v = np.array((-math.sin(a), math.cos(a), 0)); R = [oval(u*r+np.array((0, 0, z)), v, (0, 0, 1), w, d, 3.2, 20) for r, z, w, d in ((.060, .074, b0*1.15, .011), (.085, .076, b0, .011), (.115, .080, b0*.80, .010), (.145, .087, b1, .009), (.176, .094, b1*1.05, .009))]; O.append(loft(R, m or mat('speiche', '#3a3f47', .42, relief=.15, korn=500), 'speiche'))
        z = lambda r: np.interp(r, (.085, .115, .145), (.087, .090, .096)); I = [oval(u*r+np.array((0, 0, z(r))), v, u*0+np.array((0, 0, 1)), w, .0012, 3, 16) for r, w in ((.092, b0*.62), (.110, b0*.60), (.130, b1*.75), (.146, b1*.66))]; O.append(loft(I, 'stahl_matt' if a == 0 else 'plastik_schwarz', 'einlage'))
        if a:
            for k in (-1, 0, 1): p = u*(.106+.0*k)+v*(k*.0125); O.append(loft([oval(p+np.array((0, 0, .0905+h)), u, v, .0085*q, .0050*q, 3, 16) for h, q in ((0, 1), (.0016, 1), (.0024, .8))], mat('taste', '#59616c', .4), 'taste'))
    return O
def nabe():
    """plastic back cover behind the pad"""
    return [dreh([(.0445, -.030), (.060, -.026), (.074, .010), (.0795, .050), (.0795, .069), (.077, .069), (.0765, .050), (.071, .012), (.058, -.022), (.0445, -.026)], mat('rueckschale', '#2b2e34', .5, relief=.12, korn=500), name='nabe')]
def saeule(l=.32): return [zyl(.021, l, (0, 0, -.030-l/2), 'stahl_matt'), dreh([(.0211, -.075), (.040, -.075), (.047, -.060), (.047, -.031), (.0211, -.031)], 'plastik_schwarz')]
def polster(m=None): return dreh([(r*.001, z*.001) for r, z in _pad()], m or POLSTER(), name='polster')
def klappen():
    """pad split along an H seam: (frame ring, upper flap, lower flap); flap origins sit on their hinges"""
    import bpy; rng = random.Random(4); w, h = .058, .056
    def rand(a, b, n, s): return [(a[0]+(b[0]-a[0])*i/n+rng.uniform(-s, s)*(0 < i), a[1]+(b[1]-a[1])*i/n+rng.uniform(-s, s)*(0 < i)) for i in range(n)]
    mitte = rand((0, -w), (0, w), 22, .0014); lk = rand((-h, -w), (0, -w), 9, .0009); rk = rand((0, w), (-h, w), 9, .0009); lk2 = rand((h, -w), (0, -w), 9, .0009); rk2 = rand((0, w), (h, w), 9, .0009)
    oben = lk+mitte+rk+[(-h, w)]; unten = lk2+mitte+rk2+[(h, w)]; O = []; bruch = mat('bruch', '#8f969f', .8, relief=.4, korn=900)
    for P, art, hx in ((oben, 'INTERSECT', -h), (unten, 'INTERSECT', h)):
        o = polster(); c = prisma(P, .05, .12, bruch); b = c.modifiers.new('t', 'TRIANGULATE'); b = o.modifiers.new('b', 'BOOLEAN'); b.object = c; b.operation = art; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'; o = mesh(o); bpy.data.objects.remove(c); o.data.transform(__import__('mathutils').Matrix.Translation((-hx, 0, -.088))); o.location = (hx, 0, .088); O.append(o)
    r = polster(); c = prisma([(-h, -w), (h, -w), (h, w), (-h, w)], .05, .12, bruch); b = r.modifiers.new('b', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'; r = mesh(r); bpy.data.objects.remove(c); return r, O[0], O[1]
# ================================================================= inflator, cut open (mm, half behind y = 0; vorn=True gives the front half)
def _paket(auf=0.):
    """centre line of the folded bag (mm) from the clamped mouth to the middle of the front sheet; auf 0..1 = gas lifts the lowest folds"""
    P = [(47, 27.5), (50.5+3*auf, 29), (52+9*auf, 33+1*auf), (52.5+11*auf, 38+4*auf), (47+8*auf, 45.6+9*auf)]; n = 7; rng = random.Random(8); z0, z1 = 47.5, 87.; w = np.array([0, 2.2, 1.9, 1.3, .8, .55, .45] if auf else [0]+[1]*6, float); w = (w*auf+np.array([0]+[1.]*6)*(1-auf)); c = np.cumsum(w); Z = z0+13*auf+(z1+6*auf-z0-13*auf)*c/c[-1]
    P += [(30, Z[0]+.3+1.5*auf), (12, Z[0])]; q = (Z[1]-Z[0])/2; r_in, r_out = 9., 66.
    for i in range(1, n):       # odd layers run outwards, even ones inwards; the last one (6) ends in the middle
        a, b = (r_in, r_out+rng.uniform(-1.8, .8)) if i % 2 else (last, 0. if i == n-1 else r_in+rng.uniform(-1.5, 2)); q = (Z[i]-Z[i-1])/2; s = -1 if i % 2 else 1; a0 = P[-1][0]; P += [(a0+s*min(q, 3.2)*math.sin(PI*t), Z[i-1]+q-q*math.cos(PI*t)) for t in (.12, .3, .5, .7, .88)]
        ph = rng.uniform(0, 6); A = .5+1.5*auf*(i < 4); P += [(a0+(b-a0)*k/14, Z[i]+A*math.sin(k*.75+ph)*math.sin(PI*k/14)) for k in range(0, 15)]; last = b
    P[-1] = (.0, P[-1][1]); return P
def paket(vorn=False, form=False):
    a = (PI, 2*PI) if vorn else (0, PI); m = mat('falten', '#f3f5f8', .7, relief=.25, korn=420); return halbdreh(band(_paket(0), 1.7), m, *a, innen=mat('faltenschnitt', '#ffffff', .75), hart=70, name='paket', spiegel=band(_paket(1.), 1.7) if form else None)
def dose(vorn=False, gluehen=False, tabletten=True):
    """returns dict of parts"""
    a = (PI, 2*PI) if vorn else (0, PI); O = {}; st = mat('dosenstahl', '#b9c4cf', .26, 1.); sn = mat('dosenschnitt', '#e9edf1', .42, .55); kf = mat('sieb', '#c98f55', .32, 1.); H = lambda P, m=st, i=sn, r=.6, **k: halbdreh(rund(P, r), m, *a, innen=i, **k)
    O['schale'] = H([(9.4, 0), (43, 0), (45, 2), (45, 29), (42.4, 29), (42.4, 3.4), (41.4, 2.6), (9.4, 2.6)]); O['deckel'] = H([(0, 41.4), (41.4, 41.4), (42.4, 40.4), (42.4, 37), (45, 37), (45, 42), (43, 44), (0, 44)]); O['flansch'] = H([(45, 23), (71, 23), (71, 25.6), (45, 25.6)]); O['klemmring'] = H([(45.2, 28.6), (57, 28.6), (57, 31), (45.2, 31)], 'stahl_matt')
    w0 = 2*PI/12; O['stege'] = [halbdreh([(42.4, 28.9), (45, 28.9), (45, 37.1), (42.4, 37.1)], st, a[0]+w0*(k+.27), a[0]+w0*(k+.73), sn, 6) for k in range(6)]
    O['rohr'] = [H([(7.6, -1), (9.4, -1), (9.4, 15), (7.6, 15)], r=.3), H([(7.6, 20), (9.4, 20), (9.4, 31), (8, 32.4), (0, 32.4), (0, 30.6), (7.6, 30.6)], r=.3)]+[halbdreh([(7.6, 15), (9.4, 15), (9.4, 20), (7.6, 20)], st, a[0]+PI/4*(k+.3), a[0]+PI/4*(k+.7), sn, 6) for k in range(4)]
    O['fuss'] = H([(0, 0), (7.4, 0), (7.4, 6.5), (5.6, 8), (5.6, 11), (0, 11)], 'stahl_matt', mat('glasperle', '#2f7f63', .2, lack=.6)); O['kappe'] = H([(4.6, 11), (5.6, 11), (5.6, 23), (4.6, 24), (0, 24), (0, 23.1), (4.6, 23.1)], 'messing', 'messing', .3); O['pille'] = H([(0, 11.3), (4.4, 11.3), (4.4, 22.6), (0, 22.6)], mat('pille', '#4a3a34', .8, relief=.4, korn=1500), mat('pille2', '#5b4438', .85, relief=.5, korn=1500), .3)
    O['stifte'] = [zyl(.0007, .030, (x, -.0004 if not vorn else .002, -.004), 'messing', n=16) for x in (-.0024, .0024)]; O['stecker'] = H([(0, -15), (6.6, -15), (6.9, -14), (6.9, -1.2), (0, -1.2)], 'plastik_gelb', mat('stecker2', '#e0a512', .5), .6)
    if vorn: return O
    # wire mesh: three layers of rings and uprights
    L = []
    for q, r in enumerate((32.9, 34.7, 36.5, 38.2)):
        L += [[(r*.001*math.cos(t), r*.001*math.sin(t), z*.001) for t in np.linspace(0, PI, 60)] for z in np.arange(3.6+q*.5, 41, 1.75)]; L += [[((r+.45*(-1)**(k+j))*.001*math.cos(t), (r+.45*(-1)**(k+j))*.001*math.sin(t), (3+j*1.75)*.001) for j in range(22)] for k, t in enumerate(np.arange(.012+q*.012, PI, .050))]
    O['sieb'] = draehte(L, .00042, kf); O['siebring'] = [H([(31.8, z), (39.4, z), (39.4, z+1.2), (31.8, z+1.2)], 'stahl_matt', r=.3) for z in (2.6, 40.2)]
    if tabletten: O['tabletten'] = tabletten_(gluehen)
    return O
def tabletten_(gluehen=False):
    """yellow propellant tablets dropped into the ring chamber (behind the cut); own material so that they can burn from the inside out"""
    import bpy
    p = f'{CA}/tabl2.npy'
    if os.path.exists(p): T = np.load(p)
    else:
        rng = random.Random(5); T = []; D = 5.3
        for k in range(1500):
            for _ in range(40):
                r = math.sqrt(rng.uniform(12.6**2, 29.2**2)); a = rng.uniform(.0, PI); x, y = r*math.cos(a), r*math.sin(a)
                if y > 2.0: break
            z = 5.0
            for q in T:
                d2 = (q[0]-x)**2+(q[1]-y)**2
                if d2 < D*D: z = max(z, q[2]+math.sqrt(D*D-d2))
            if z < 37.6: T.append((x, y, z))
        T = np.array(T); np.save(p, T)
    m = tablettenstoff(); rng = random.Random(2); P = dreh([(0, -.0014), (.0024, -.0014), (.0031, -.0009), (.0031, .0009), (.0024, .0014), (0, .0014)], m, 28); mesh_ = mesh(P); me = mesh_.data; bpy.data.objects.remove(mesh_); O = []
    for x, y, z in T: o = bpy.data.objects.new('tablette', me); bpy.context.scene.collection.objects.link(o); o.location = (x*.001, y*.001, z*.001); o.rotation_euler = (rng.uniform(-1.2, 1.2), rng.uniform(-1.2, 1.2), rng.uniform(0, 6)); O.append(o)
    print('Tabletten', len(O)); return O
def tablettenstoff():
    """yellow; a glow front (value node 'front', mm from the axis) turns everything inside it to orange heat"""
    m = mat('tablette', '#ffc62a', .55, relief=.3, korn=900); nt = m.node_tree; N = nt.nodes; L = nt.links.new
    if 'front' in N: return m
    p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); v = N.new('ShaderNodeValue'); v.name = 'front'; v.outputs[0].default_value = 0; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L(g.outputs['Position'], s.inputs[0]); c = N.new('ShaderNodeCombineXYZ'); L(s.outputs[0], c.inputs[0]); L(s.outputs[1], c.inputs[1]); l = N.new('ShaderNodeVectorMath'); l.operation = 'LENGTH'; L(c.outputs[0], l.inputs[0])
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; L(l.outputs['Value'], a.inputs[0]); a.inputs[1].default_value = -1000; L(v.outputs[0], a.inputs[2]); d = N.new('ShaderNodeMath'); d.operation = 'MULTIPLY'; d.use_clamp = True; d.inputs[1].default_value = 1/5.; L(a.outputs[0], d.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 420; L(g.outputs['Position'], nz.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); E = r.color_ramp.elements; E[0].color = (*rgb('#ff5a00'), 1); E[1].color = (*rgb('#ffb400'), 1); E[0].position = .38; E[1].position = .62; L(nz.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Emission Color']); h = N.new('ShaderNodeValue'); h.name = 'hitze'; h.outputs[0].default_value = 3.4; k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L(d.outputs[0], k.inputs[0]); L(h.outputs[0], k.inputs[1]); L(k.outputs[0], p.inputs['Emission Strength']); w = N.new('ShaderNodeMix'); w.data_type = 'RGBA'; kl = N.new('ShaderNodeMath'); kl.operation = 'MINIMUM'; kl.inputs[1].default_value = .93; L(k.outputs[0], kl.inputs[0]); w.inputs[6].default_value = (*rgb('#ffc62a'), 1); w.inputs[7].default_value = (.25, .02, 0, 1); L(kl.outputs[0], w.inputs[0]); L(w.outputs[2], p.inputs['Base Color']); return m
def alle(D):
    o = []
    for v in (D.values() if isinstance(D, dict) else D): o += alle(v) if isinstance(v, (list, tuple, dict)) else [v]
    return o
def gehaeuse(vorn=False, beule=False):
    """pad, tray, back cover, hub and shaft as cut halves"""
    a = (PI, 2*PI) if vorn else (0, PI); k = mat('kunstschnitt', '#6d7683', .6, relief=.15, korn=400); O = {}
    pd = _pad(); n = len(pd); z = lambda r: 95-3.2*(r/76)**2; kerbe = lambda P: [(r, h+(2.6 if (r < 1. and h < 92) else 0)) for r, h in P]; pb = [(r, h+8*math.cos(min(1, r/74)*PI/2)) for r, h in pd]; O['polster'] = halbdreh(kerbe(pd), POLSTER(), *a, innen=k, spiegel=kerbe(pb) if beule else None, name='polster')
    O['wanne'] = halbdreh(rund([(58, 25.8), (74, 25.8), (74, 86), (72, 86), (72, 27.8), (58, 27.8)], .7), 'plastik_grau', *a, innen=mat('wanneschnitt', '#b6bec8', .55)); O['schale'] = halbdreh(rund([(44, -34), (62, -29), (75, 8), (79.5, 50), (79.5, 68), (77, 68), (76.6, 50), (72.4, 9), (60, -25.6), (44, -30.6)], .8), mat('rueckschale', '#2b2e34', .5, relief=.12, korn=500), *a, innen=k)
    al = mat('alu', '#cdd4db', .35, 1.); as_ = mat('aluschnitt', '#dfe4ea', .5, .5, relief=.1, korn=300); O['nabe'] = halbdreh(rund([(14.2, -40), (24, -40), (26, -22), (70, -14), (73, 12), (70, 12), (66, -8), (30, -13), (30, -6), (14.2, -6)], 1.2), al, *a, innen=as_); O['welle'] = halbdreh(rund([(9, -190), (14, -190), (14, -10), (9, -10)], .5), 'stahl', *a, innen='schnittmetall'); return O
def kabel(paar=True, unten=-.19): return [schlauch([(x*.4, -.001, -.012), (x*1.2, -.002, -.030), (x*.6, -.001, -.075), (x, -.002, -.12), (x*.7, 0, unten)], .0016, 'plastik_gelb' if x > 0 else mat('kabel2', '#2f7de0', .35, lack=.3)) for x in (-.0032, .0032)]
def hand_auf(loc, dir=(-1, .25, 0), hoch=.034, daumen=(.052, .040), frei=.0085, sleeve='#2f6f78'):
    """man's right hand flat on the pad: finger tips and thumb are solved onto the domed surface. loc = point under the palm (module frame). Returns group"""
    import bpy, props_hand; vor = set(bpy.data.objects); d = np.array(dir, float); d /= np.linalg.norm(d); q = np.array((-d[1], d[0], 0)); L = np.array(loc, float); w = L-d*.062+np.array((0, 0, hoch)); z = lambda p: (95-3.2*min(1.3, np.hypot(p[0], p[1])/.076)**2)*.001+frei; K = {}
    for k, (l, s) in {1: daumen, 2: (.108, .030), 3: (.118, .008), 4: (.108, -.015), 5: (.084, -.036)}.items(): p = L+d*l+q*s; K[k] = (p[0], p[1], z(p))
    h = props_hand.hand(K, tuple(w), tuple(d+np.array((0, 0, -.10))), (0, 0, -1), who='mann', sleeve=sleeve, wander=False, skin_kw=dict(res=1024)); neu = [o for o in bpy.data.objects if o not in vor and o.parent is None and o.type in ('MESH', 'ARMATURE', 'CURVES', 'CURVE')]; return gruppe(neu, name='hand')
# ================================================================= shots
def daumenfalte(p=(-.4936, -.2832, 1.0735), r=.017):
    """irons out the sharp fold in the web of the thumb"""
    import bpy; o = bpy.data.objects['handR_body']; bpy.context.view_layer.update(); an = [m for m in o.modifiers if m.type in ('SUBSURF', 'MULTIRES', 'MASK')]; alt = [m.show_viewport for m in an]
    for m in an: m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).data; n = len(e.vertices); print('Hand', n, len(o.data.vertices), [m.type for m in o.modifiers]); V = np.empty(n*3, 'f4'); e.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
    for m, a in zip(an, alt): m.show_viewport = a
    if n != len(o.data.vertices): return
    g = o.vertex_groups.new(name='falte'); D = np.linalg.norm(V-np.array(p), axis=1)
    for i in np.where(D < r)[0]: g.add([int(i)], float(min(1, 1.6*(1-D[i]/r))), 'REPLACE')
    m = o.modifiers.new('falte', 'SMOOTH'); m.factor = .5; m.iterations = 40; m.vertex_group = 'falte'; k = next((i for i, q in enumerate(o.modifiers) if q.type == 'SUBSURF'), None)
    if k is not None: o.modifiers.move(len(o.modifiers)-1, k)
def s1(t):
    studio(s=.30, mitte=(0, 0, .09), key=1.); O = kranz()+speichen()+nabe()+saeule(); p = [polster()]+hupe_zeichen(); d = t.wort('drückst')+2; P = gruppe(p); H = hand_auf((.034, .004, .0955), (-1, .16, 0), hoch=.040, daumen=(.066, .052)); daumenfalte(); H2 = gruppe([H]); G = gruppe(O+[P, H2])
    key(H2, 'location', [(1, (.055, .020, .075)), (d-1, (0, 0, .001)), (d+1, (0, 0, -.0045)), (t.wort('Hupe'), (0, 0, -.0045)), (t.N, (0, 0, -.003))], 'rein'); key(P, 'location', [(1, (0, 0, 0)), (d-1, (0, 0, 0)), (d+1, (0, 0, -.005)), (t.N, (0, 0, -.004))], 'raus')
    kamera([(1, (.26, -.33, .46), (.012, 0, .10)), (d, (.24, -.30, .43), (.012, 0, .10)), (t.N, (.20, -.27, .37), (.01, 0, .10))], 50)
def s2(t):
    studio(s=.16, mitte=(0, 0, .03), key=1.05); D = dose(); Gh = gehaeuse(); hin = alle(D)+alle(Gh)+[paket()]+kabel(); vor = alle(dose(True))+alle(gehaeuse(True))+[paket(True)]; V = gruppe(vor); u = t.wort('unter'); e = t.wort('Treibsatz')
    H = hand_auf((.036, .050, .0955), (-1, .06, 0), hoch=.040, daumen=(.070, .040))
    key(V, 'location', [(1, (0, 0, 0)), (u, (0, 0, 0)), (u+9, (-.10, -.20, -.10))], 'rein'); key(V, 'rotation_euler', [(1, (0, 0, 0)), (u, (0, 0, 0)), (u+9, (.5, -.2, -1.1))], 'rein'); sichtbar_gruppe(vor, 0, u+10)
    m = tablettenstoff(); fwert(m, 'front', [(1, 0), (e, 0), (e+7, 34), (t.N, 34)]); fwert(m, 'hitze', [(1, 0), (e, 0), (e+6, 1.15), (e+12, .6), (t.N, .95)])
    kamera([(1, (.16, -.42, .33), (.005, 0, .09)), (u+8, (.05, -.44, .13), (0, 0, .045)), (t.N, (-.02, -.33, .07), (0, 0, .032))], 58)
def sichtbar_gruppe(obs, f0, f1):
    for o in obs: sichtbar(o, f0, f1)
def stell(g, art, kipp=0.):
    """turns a module group: 'profil' = driver side to the right (+x), 'front' = driver side to the camera (-y); 12 o'clock is up"""
    from mathutils import Matrix
    R = dict(profil=((0, 0, 1), (0, 1, 0), (-1, 0, 0)), front=((0, 1, 0), (0, 0, -1), (-1, 0, 0)))[art]; g.matrix_world = Matrix(R).to_4x4(); return g
def lampe(ort, farbe, paare, r=.004):
    import bpy; d = bpy.data.lights.new('lampe', 'POINT'); d.color = rgb(farbe); d.shadow_soft_size = r; o = bpy.data.objects.new('lampe', d); bpy.context.scene.collection.objects.link(o); o.location = ort; o.visible_camera = False
    key(d, 'energy', paare, 'linear'); return o
def leuchten(m, paare, farbe=None):
    p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); s = p.inputs['Emission Strength']
    if farbe: p.inputs['Emission Color'].default_value = (*rgb(farbe), 1)
    for f, v in paare: s.default_value = v; s.keyframe_insert('default_value', frame=f)
    for fc in kurven(m.node_tree):
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
def gasstoff(ri=.030, ra=.042):
    """gas: orange near the axis, light blue once it has passed the sieve"""
    m = mat('gas', '#7fe0ff', .5); nt = m.node_tree; N = nt.nodes; L = nt.links.new
    if 'grenze' in N: return m
    p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); g = N.new('ShaderNodeObjectInfo'); s = N.new('ShaderNodeVectorMath'); s.operation = 'MULTIPLY'; s.inputs[1].default_value = (1, 1, 0); L(g.outputs['Location'], s.inputs[0]); l_ = N.new('ShaderNodeVectorMath'); l_.operation = 'LENGTH'; L(s.outputs[0], l_.inputs[0]); hz = N.new('ShaderNodeSeparateXYZ'); L(g.outputs['Location'], hz.inputs[0]); ob = N.new('ShaderNodeMath'); ob.operation = 'GREATER_THAN'; ob.inputs[1].default_value = .0425; L(hz.outputs[2], ob.inputs[0]); l = N.new('ShaderNodeMath'); l.operation = 'ADD'; L(l_.outputs['Value'], l.inputs[0]); L(ob.outputs[0], l.inputs[1]); q = N.new('ShaderNodeMapRange'); q.name = 'grenze'; q.inputs[1].default_value = ri; q.inputs[2].default_value = ra; L(l.outputs['Value'], q.inputs[0])
    r = N.new('ShaderNodeValToRGB'); E = r.color_ramp.elements; E[0].color = (*rgb('#ff8a10'), 1); E[1].color = (*rgb('#6fdcff'), 1); e = E.new(.5); e.color = (*rgb('#ffe0a0'), 1); L(q.outputs[0], r.inputs[0]); dk = N.new('ShaderNodeMix'); dk.data_type = 'RGBA'; dk.inputs[0].default_value = .7; dk.inputs[7].default_value = (0, 0, 0, 1); L(r.outputs[0], dk.inputs[6]); L(dk.outputs[2], p.inputs['Base Color']); L(r.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .8; return m
def fahne(ort, richtung, f0, f1, n=40, laenge=.24, r=.011, dauer=13, streu=.35, seed=1, m=None, start=.012, voll=None):
    """jet of growing soft air balls out of a hole; voll = frame from which the jet doubles"""
    import bpy; from mathutils import Vector; rng = random.Random(seed); m = m or mat('fahne', '#8fe4ff', .6, leucht=.75, alpha=.62); proto = kugel(r, (0, 0, 0), m, sub=2); me = proto.data; bpy.data.objects.remove(proto); d = Vector(richtung).normalized(); u = d.orthogonal().normalized(); v = d.cross(u); O = []
    for k in range(n):
        o = bpy.data.objects.new('luft', me); bpy.context.scene.collection.objects.link(o); O.append(o); a = rng.uniform(0, 2*PI); s = math.sqrt(rng.random()); w = rng.uniform(.7, 1.2); ph = k/n*dauer; stark = voll is not None and k % 2 == 0
        for f in range(int(f0)-1, int(f1)+2):
            q = f-f0-ph; x = (q % dauer)/dauer; geb = f-x*dauer; an = q >= 0 and (not stark or geb >= voll); y = 1-(1-x)**1.7; W = laenge*w*(1.45 if voll is not None and geb >= voll else 1)
            o.location = Vector(ort)+d*(y*W)+(u*math.cos(a)+v*math.sin(a))*s*(start*.8+y*W*streu); g = (0 if not an else (.35+1.1*y)*min(1, (1-x)*3.2)*min(1, x*8)); o.scale = (g, g, g); o.keyframe_insert('location', frame=f); o.keyframe_insert('scale', frame=f)
        for c in kurven(o):
            for p in c.keyframe_points: p.interpolation = 'CONSTANT' if c.data_path == 'location' else 'LINEAR'
    return O
def uhr(r=.11):
    """stopwatch 0..100 on a 300 degree scale, faces -y, centre at the origin. returns (group, hand, arc) ; hand angle: uhr_winkel(ms)"""
    import bpy
    st = mat('uhrstahl', '#b4bdc7', .42, .9); O = [dreh([(0, -.012*r/.11), (r*1.02, -.012*r/.11), (r*1.10, -.004), (r*1.12, .006), (r*1.06, .014*r/.11), (r*1.0, .011*r/.11), (r*.985, .004*r/.11), (0, .004*r/.11)], st), dreh([(0, 0), (r*.985, 0), (r*.985, .0052*r/.11), (0, .0052*r/.11)], mat('blatt', '#fbfcfd', .5)), zyl(r*.10, r*.16, (0, r*1.18, 0), st, 'y'), zyl(r*.15, r*.10, (0, r*1.29, 0), st, 'y')]
    z = .0056*r/.11; tx = mat('ziffer', '#1b2733', .5); W = uhr_winkel
    for q in range(0, 101, 2): a = W(q); g = q % 10 == 0; l = r*(.13 if g else .065); b = box((r*(.022 if g else .012), l, .0008), (0, 0, 0), tx, 0); b.location = ((r*.955-l/2)*math.sin(a), (r*.955-l/2)*math.cos(a), z); b.rotation_euler = (0, 0, -a); O.append(b)
    font = bpy.data.fonts.load(sorted(glob_('*Bold*.ttf')+glob_('*.ttf'))[0]) if glob_('*.ttf') else None
    def schrift(s, p, h, m): c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = h; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .0004; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); o.location = (*p, z); c.materials.append(m); O.append(o); c.font = font or c.font
    for q in (0, 30, 50, 80, 100): a = W(q); R = r*.69; schrift(str(q), (R*math.sin(a), R*math.cos(a)), r*(.30 if q in (30, 100) else .20), mat('ziffer_rot', '#e0261f', .5) if q in (30, 100) else tx)
    schrift('Millisekunden', (0, r*.34), r*.125, tx); h = kern._mesh('zeiger', [(-r*.030, -r*.16, z*1.9), (r*.030, -r*.16, z*1.9), (r*.012, r*.86, z*1.9), (-r*.012, r*.86, z*1.9), (-r*.030, -r*.16, z*2.4), (r*.030, -r*.16, z*2.4), (r*.012, r*.86, z*2.4), (-r*.012, r*.86, z*2.4)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], 'plastik_rot', glatt=False)
    O.append(zyl(r*.075, z*1.6, (0, 0, z*2.3), 'plastik_rot')); B = []
    for i in range(50):       # filled arc behind the hand
        a0, a1 = W(i*2), W(i*2+2.05); q = kern._mesh('bogen', [(R*math.sin(a), R*math.cos(a), z*1.08) for R, a in ((r*.80, a0), (r*.94, a0), (r*.94, a1), (r*.80, a1))], [(3, 2, 1, 0)], mat('bogen', '#ff6a5e', .5), False); O.append(q); B.append(q)
    g = gruppe(O+[h], name='uhr'); g.rotation_euler = (PI/2, 0, 0); return g, h, B
def glob_(p): import glob; return glob.glob(f'{kern.ROOT}/assets/fonts/{p}')+glob.glob(f'{kern.ROOT}/assets/props/fonts/{p}')
uhr_winkel = lambda ms: math.radians(-150+3.*ms)
def uhr_laeuft(h, B, paare, N):
    """hand and arc follow [(frame, ms), ..]"""
    for f, v in paare: h.rotation_euler = (0, 0, -uhr_winkel(v)); h.keyframe_insert('rotation_euler', frame=f)
    for c in kurven(h):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
    fr = np.arange(1, N+1); v = np.interp(fr, *zip(*paare))
    for i, b in enumerate(B): n = np.where(v >= i*2+1)[0]; sichtbar(b, int(fr[n[0]]) if len(n) else 10**5)
def rad_offen(auf=None, sauber=True):
    """wheel with the torn pad; auf = [(frame, degrees)] for the flaps. returns the list of parts"""
    r, a, b = klappen(); O = kranz()+speichen()+nabe()+saeule()+[r, a, b]; O.append(dreh([(.030, .022), (.0735, .022), (.0735, .086), (.0715, .086), (.0715, .025), (.030, .025)], 'plastik_grau'))
    for o, s in ((a, -1), (b, 1)): key(o, 'rotation_euler', [(f, (0, s*math.radians(w), 0)) for f, w in (auf or [(1, 128)])], 'raus')
    return O
def s5(t):
    studio(s=.11, mitte=(0, 0, .02), key=.8, fuell=.6); D = dose(); Gh = gehaeuse(); paket(); kabel(); b = t.wort('blitzt'); br = t.wort('Treibsatz'); m = tablettenstoff(); fwert(m, 'front', [(1, 0), (b, 0), (b+3, 11), (br, 16), (t.wort('brennt')+4, 40), (t.N, 40)]); fwert(m, 'hitze', [(1, .95), (t.wort('brennt'), 1.1), (t.N, .9)])
    leuchten(M_('pille'), [(1, 0), (b-1, 0), (b, 9), (b+3, 5), (b+9, 2), (t.N, .6)], '#ffd070'); leuchten(M_('pille2'), [(1, 0), (b-1, 0), (b, 9), (b+3, 5), (b+9, 2), (t.N, .6)], '#ffd070')
    rng = random.Random(3); fm = mat('funke', '#fff0b8', leucht=6.); F = []
    for k in range(22):
        a = rng.uniform(0, 2*PI); l = rng.uniform(.010, .024)*(1.2 if abs(math.cos(a)) > .7 else .75); o = dreh([(0, 0), (.0009, .0015), (0, l)], fm, 8, loc=(0, -.0015, .0175)); o.rotation_euler = (0, a, 0); key(o, 'scale', [(1, (0, 0, 0)), (b-1, (0, 0, 0)), (b+1, (1.6, 1.6, 1)), (b+4, (1, 1, 1.25)), (b+7+k % 4, (0, 0, 1.4))], 'linear'); F.append(o)
    lampe((0, -.022, .020), '#ffdf9a', [(1, 0), (b-1, 0), (b, .5), (b+3, .22), (b+9, .05), (br, .06), (t.wort('brennt')+4, .20), (t.N, .16)]); br2 = t.wort('brennt')
    for o in D['tabletten']:
        r = math.hypot(o.location[0], o.location[1])*1000; f = br+(br2+6-br)*(r-12)/18; q = rng.uniform(.30, .5); key(o, 'scale', [(1, (1, 1, 1)), (f+3, (1, 1, 1)), (max(f+14, br2+10), (q, q, q)), (t.N+4, (q*.8,)*3)], 'weich')
        z = o.location[2]; key(o, 'location', [(f+4, tuple(o.location)), (max(f+15, br2+11), (o.location[0], o.location[1], .0045+(z-.0045)*.72))], 'weich')
    g = gasstoff(); H = strom_xz([(12, 14), (20, 22), (27, 30), (24, 38)], 26, .0011, g, br, t.N, 15, .005)
    kamera([(1, (.05, -.40, .085), (0, 0, .026)), (b, (.03, -.36, .07), (0, 0, .024)), (t.N, (-.03, -.27, .05), (0, 0, .024))], 60)
def M_(n): return kern._M[n]
def strom_xz(P, n, r, m, f0, f1, dauer, streu, seed=1, y=.004, seiten=(1, -1), einmal=False):
    """particles on both sides of the axis just behind the cut plane; P in mm (r, z)"""
    O = []
    for i, s in enumerate(seiten): O += strom([(s*a*.001, y, b*.001) for a, b in P], n, r, m, f0, f1, dauer, streu, seed=seed+i*7, einmal=einmal)
    for o in O:       # nothing may leave through the cut plane
        for c in kurven(o):
            if c.data_path == 'location' and c.array_index == 1:
                for k in c.keyframe_points: k.co[1] = max(-.0002, k.co[1])
    return O
def s6(t):
    studio(s=.13, mitte=(0, 0, .04), key=.95, fuell=.7); D = dose(); Gh = gehaeuse(beule=True); p = paket(form=True); kabel(); g = gasstoff(); st, si, sa = t.wort('strömt'), t.wort('Sieb'), t.wort('Sack'); m = tablettenstoff(); fwert(m, 'front', [(1, 40), (t.N, 40)]); fwert(m, 'hitze', [(1, .95), (t.N, .7)]); rng = random.Random(3)
    for o in D['tabletten']: q = rng.uniform(.3, .5); o.location[2] = .0045+(o.location[2]-.0045)*.72; key(o, 'scale', [(1, (q, q, q)), (t.N, (q*.45,)*3)], 'linear')
    lampe((0, -.022, .020), '#ffb45a', [(1, .16), (t.N, .08)])
    strom_xz([(12, 16), (20, 26), (27, 20), (24, 12), (16, 10)], 26, .0012, g, -30, t.N, 22, .005, 3)
    for k, (z, dz) in enumerate(((8, 0), (15, 1), (22, 2), (30, 3))): strom_xz([(22, z), (30, z+dz), (36, z+dz+1), (40.4, 26+k), (41, 33), (47, 33.5), (54, 37), (52, 44+k), (40, 49), (22, 52+k), (5, 54)], 15, .00125, g, st-2-k, t.N, 30, .0016, 11+k)
    rus = mat('russ', '#17130f', .9)
    for k in range(34):       # soot stops at the mesh
        s = 1 if k % 2 else -1; o = kugel(rng.uniform(.0007, .0013), (0, 0, 0), rus, (1, rng.uniform(.6, 1), rng.uniform(.6, 1)), 1); z = rng.uniform(6, 38)*.001; f = si-9+rng.uniform(0, 22); r1 = rng.uniform(31.0, 32.6)*.001; y = rng.uniform(-.0006, .004); key(o, 'location', [(1, (s*.016, y, z*.7+.004)), (max(2, f-9), (s*.018, y, z*.7+.004)), (f, (s*r1, y, z)), (t.N, (s*r1, y, z-.0012))], 'rein'); key(o, 'scale', [(1, (0, 0, 0)), (max(2, f-9), (0, 0, 0)), (max(3, f-6), (1, 1, 1))], 'linear')
    k = p.data.shape_keys.key_blocks['form']; q = Gh['polster'].data.shape_keys.key_blocks['form']
    for b in (k, q): 
        for f, v in ((1, 0), (si+4, .06), (sa, .30), (sa+7, 1.0), (t.N, .92)): b.value = v; b.keyframe_insert('value', frame=f)
    kamera([(1, (.045, -.25, .035), (.012, 0, .024)), (si, (.075, -.20, .045), (.034, 0, .028)), (sa+2, (.06, -.27, .075), (.030, 0, .050)), (t.N, (.03, -.33, .085), (.012, 0, .058))], 60)
def s7(t):
    studio(s=.35, mitte=(0, 0, 0)); sim_auf(); r = t.wort('reißt'); O = rad_offen([(1, .6), (4, 2.2), (6, 1.0), (r-7, 3.2), (r-5, 1.6), (r-3, 6), (r-1, 4), (r, 10), (r+5, 138), (r+9, 122), (r+13, 130)]); B = sack('auf', [(1, 0), (r-1, 0), (r+5, 2.6), (t.N, 7.5)], loecher=False); g = gruppe(O+[B]); rng = random.Random(4); bm = mat('bruch', '#8f969f', .8, relief=.4, korn=900)
    for k in range(26): o = kugel(rng.uniform(.0014, .0036), (0, 0, 0), bm, (1, rng.uniform(.4, 1), rng.uniform(.3, .7)), 1); a = rng.uniform(0, 2*PI); y = rng.uniform(-.05, .05); v = rng.uniform(.08, .30); o.parent = g; key(o, 'location', [(1, (0, y, .085)), (r, (0, y, .090)), (r+16, (v*math.cos(a)+.05, y+v*math.sin(a), .12+rng.uniform(.1, .5)))], 'raus'); key(o, 'rotation_euler', [(1, (0, 0, 0)), (t.N, (rng.uniform(-9, 9), rng.uniform(-9, 9), 3))], 'linear'); sichtbar(o, r)
    stell(g, 'front'); kamera([(1, (.10, -.80, .12), (0, 0, 0)), (r, (.07, -.72, .10), (0, 0, 0)), (r+7, (.13, -1.12, .16), (0, 0, .0)), (t.N, (.17, -1.22, .19), (0, 0, .0))], 60)
def s8(t):
    studio(s=.62, mitte=(.2, 0, .1)); sim_auf(); p = t.wort('prall'); O = rad_offen(); ms = [(1, 6), (p-22, 14.5), (p-8, 21), (p, 27), (p+6, 36), (t.N, 60)]; B = sack('auf', ms); L = [loch('auf', ms, k, t.N)[0] for k in (0, 1)]; g = gruppe(O+[B]+L); stell(g, 'profil')
    u, h, b = uhr(.125); u.location = (.225, -.10, .41); uhr_laeuft(h, b, [(1, 1), (p, 30), (t.N, 30)], t.N); key(u, 'scale', [(1, (1, 1, 1)), (p-1, (1, 1, 1)), (p+2, (1.10, 1.10, 1.10)), (p+7, (1, 1, 1))], 'weich')
    kamera([(1, (.46, -1.45, .34), (.19, 0, .17)), (p, (.42, -1.78, .24), (.185, 0, .065)), (t.N, (.36, -1.72, .20), (.185, 0, .07))], 60)
def lider(Mo, wer, zu):
    """eyelids of this person follow zu(f) 0..1 all the way down (motion.py closes them fully only in its own short blinks)"""
    alt = Mo._face
    def neu(h, frames, sp, gz):
        ch = alt(h, frames, sp, gz)
        if h is not wer: return ch
        z = np.array([zu(f) for f in frames])
        for q in ('left', 'right'): ch[f'eye-{q}-closure'] = np.maximum(ch[f'eye-{q}-closure'], .97*z); ch[f'eye-{q}-slit'] *= 1-z; ch[f'eye-{q}-opened-up'] *= 1-z
        return ch
    Mo._face = neu
def s9(t):
    import motion as Mo; from actors import eyes; studio(s=.5, mitte=(0, 0, 1.6)); h = mensch('jonas', 'drinnen', detail='close'); b, e = t.wort('Blinzeln'), t.wort('hundert'); print('Blinzeln', b, e, t.N); w = lambda x: (lambda q: q*q*(3-2*q))(min(1, max(0, x))); lider(Mo, h, lambda f: (lambda u: min(w((u-.04)/.40), w((1-u)/.42)))((f-b)/(e+2-b))); Mo.idle(h, 0, t.N, seed=2, blinks=False, amount=.4); Mo.emotion(h, 'neutral', 0);
    q = eyes(h); gesichtslicht(q, 1.); Mo.look(h, (q[0]+.02, -3, q[2]-.05), 0); u, z, B = uhr(.030); u.location = (q[0], q[1]-.07, q[2]+.074); uhr_laeuft(z, B, [(1, 0), (b, 0), (e+2, 100), (t.N, 100)], t.N); key(u, 'scale', [(1, (1, 1, 1)), (e+1, (1, 1, 1)), (e+4, (1.1, 1.1, 1.1)), (e+9, (1, 1, 1))], 'weich')
    kamera([(1, (q[0]+.03, q[1]-.53, q[2]+.03), (q[0], q[1], q[2]+.008)), (t.N, (q[0]+.012, q[1]-.46, q[2]+.022), (q[0], q[1], q[2]+.010))], 62)
def s10(t):
    studio(s=.6, mitte=(.2, 0, 0)); sim_auf(); l = t.wort('Löcher'); ms = [(1, 40), (t.N, 66)]; O = rad_offen(); B = sack('auf', ms); g = gruppe(O+[B]); L = [loch('auf', ms, k, t.N) for k in (0, 1)]
    for q, _, _ in L: q.parent = g
    stell(g, 'profil'); import bpy; bpy.context.view_layer.update(); R = g.matrix_world.to_3x3()
    from mathutils import Vector
    for k, (_, p, n) in enumerate(L): strahl(R @ Vector(p), R @ Vector(n), l-1, t.N, .34, .015, .065, k+1, [(0, .4), (3, 1.25), (9, 1.05), (20, 1.15)])
    kamera([(1, (1.05, -1.35, .30), (.20, 0, .0)), (max(4, l-9), (-.20, -1.60, .42), (.18, 0, .02)), (l, (-.86, -1.15, .86), (.10, 0, .06)), (t.N, (-.93, -.92, .92), (.09, 0, .09))], 60)
def frontlicht(ziel, s, w=14.):
    from common import area; from mathutils import Vector; z = Vector(ziel); a = area(z+Vector((.4*s, -3*s, .3*s)), z, 1.6*s, w*s*s, (1, 1, 1), 'front'); a.visible_camera = False; a.visible_glossy = False; return a
def strahl(ort, richtung, f0, f1, laenge=.30, r0=.014, r1=.055, seed=0, staerke=((0, 1),), farbe='#a9ecff', tempo=.55):
    """gas jet: three nested soft cones, streaky noise runs along them. staerke = [(frame, 0..1.4)] scales length and density"""
    import bpy; from mathutils import Vector
    nm = f'strahl{seed}'; m = bpy.data.materials.new(nm); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links.new; N.clear(); out = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*rgb(farbe), 1); em.inputs[1].default_value = 1.15; L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    uv = N.new('ShaderNodeUVMap'); mp = N.new('ShaderNodeMapping'); mp.vector_type = 'POINT'; mp.inputs['Scale'].default_value = (5., 2.2, 1); L(uv.outputs[0], mp.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 3; nz.inputs['Distortion'].default_value = .6; L(mp.outputs[0], nz.inputs['Vector']); sp = N.new('ShaderNodeSeparateXYZ'); L(uv.outputs[0], sp.inputs[0])
    for f in (1, f1): mp.inputs['Location'].default_value = (seed*1.7, -f*tempo*.35, seed); mp.inputs['Location'].keyframe_insert('default_value', frame=f)
    def mth(op, a, b, cl=True): q = N.new('ShaderNodeMath'); q.operation = op; q.use_clamp = cl; [L(x, q.inputs[i]) if hasattr(x, 'links') else setattr(q.inputs[i], 'default_value', x) for i, x in enumerate((a, b))]; return q.outputs[0]
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; rand = mth('POWER', mth('SUBTRACT', 1., lw.outputs['Facing']), 1.5); ende = mth('POWER', mth('SUBTRACT', 1., sp.outputs[1]), 1.15); nn = mth('MULTIPLY', mth('SUBTRACT', nz.outputs[0], .30), 3.0); v = N.new('ShaderNodeValue'); v.name = 'staerke'; a = mth('MULTIPLY', mth('MULTIPLY', rand, ende), mth('MULTIPLY', nn, v.outputs[0], False)); L(mth('MULTIPLY', a, .92), mx.inputs[0])
    for fc in kurven(nt):
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
    O = []; st = [(f0-1, 0.)]+[(f0+f, w) for f, w in staerke]
    for j, (a_, b_) in enumerate(((1, 1), (.50, 1.1))):
        n, k = 40, 26; V = []; F = []; U = []
        for i in range(k):
            u = i/(k-1); rr = (r0+(r1-r0)*u**.8)*a_
            for q in range(n+1): w = 2*PI*q/n; V.append((rr*math.cos(w), rr*math.sin(w), u*laenge*b_)); U.append((q/n+j*.37, u))
        F = [(i*(n+1)+q, i*(n+1)+q+1, (i+1)*(n+1)+q+1, (i+1)*(n+1)+q) for i in range(k-1) for q in range(n)]; o = kern._mesh('strahl', V, F, m); uvl = o.data.uv_layers.new(name='UVMap'); li = np.empty(len(o.data.loops), 'i4'); o.data.loops.foreach_get('vertex_index', li); uvl.data.foreach_set('uv', np.array(U, 'f4')[li].ravel()); O.append(o); o.visible_shadow = False
    g = gruppe(O, name='strahl'); g.location = ort; g.rotation_mode = 'QUATERNION'; g.rotation_quaternion = Vector(richtung).to_track_quat('Z', 'Y'); key(g, 'scale', [(f, (min(1, .3+w*.7), min(1, .3+w*.7), max(.01, w))) for f, w in st], 'raus'); fwert(m, 'staerke', [(f, min(1.5, w*1.2)) for f, w in st]); return g
# ================================================================= crash test dummy (metres, hip at the origin, faces -x)
def weich(teile, vox, m, name, glatt=6):
    """melts ellipsoids / capsules into one smooth body"""
    import bpy; o = verbinde(teile, name); q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = vox; q.use_smooth_shade = True; w = o.modifiers.new('g', 'SMOOTH'); w.factor = .5; w.iterations = glatt; o = mesh(o); o.name = name; o.data.materials.clear(); o.data.materials.append(M(m) if isinstance(m, str) else m); return o
def kapsel(a, b, r0, r1, n=18): 
    from mathutils import Vector; a, b = Vector(a), Vector(b); d = (b-a); L = d.length; P = [(r0*math.sin(t), -r0*math.cos(t)) for t in np.linspace(0, PI/2, 8)]+[(r1*math.cos(t), L+r1*math.sin(t)) for t in np.linspace(0, PI/2, 8)]; o = dreh(P, None, 32, 'kapsel', a); o.modifiers.clear(); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
KOPF = [((.008, 0, .030), (.100, .077, .088)), ((-.030, 0, -.035), (.064, .058, .076)), ((-.046, 0, -.080), (.042, .042, .034)), ((-.097, 0, -.012), (.018, .0135, .030)), ((-.066, 0, .030), (.034, .055, .022)), ((.0, 0, -.06), (.05, .05, .06))]
def dummy(geist=None):
    """returns dict(ober=group rotating round the hip, kopf=group rotating round the neck, unten=[parts])"""
    gelb = geist or mat('dummygelb', '#ffbe14', .42, relief=.05, korn=60, lack=.15); gu = geist or M('gummi'); st = geist or M('stahl_matt'); E = lambda c, g: kugel(1., c, None, g, 4)
    k = weich([E(c, g) for c, g in KOPF], .005, gelb, 'dkopf', 5); T = [k]
    if not geist:
        T.append(schlauch([(.052*math.cos(a)*1.0+.045, .0795*math.sin(a), .030+.088*0+.0) for a in ()] or [(.030, .0775*math.sin(a), .030+.0885*math.cos(a)*.985) for a in np.linspace(0, 2*PI, 24, endpoint=False)], .0011, 'gummi', zyklisch=True))
        for s in (-1, 1): T += marke((.012, s*.074, .030), (0, s, 0), .027, k)
        for s in (-1, 1): e = kugel(.0125, (-.0835, s*.031, .004), 'gummi', (.42, 1, .75), 3); T.append(e)
        T.append(schlauch([(-.0868, -.021, -.066), (-.0895, 0, -.066), (-.0868, .021, -.066)], .0016, 'gummi'))
    K = gruppe(T, name='kopf'); hals = [dreh([(0, -.0085), (.038, -.0085), (.0415, -.005), (.0415, .005), (.038, .0085), (0, .0085)], gu, 48, loc=(0, 0, .540+i*.0215)) for i in range(5)]+[zyl(.044, .0045, (0, 0, .5505+i*.0215), st, n=48) for i in range(4)]+[zyl(.030, .03, (0, 0, .652), st, n=48)]
    brust = weich([E((.0, 0, .36), (.112, .160, .175)), E((.01, 0, .46), (.075, .150, .060)), E((0, .155, .465), (.058, .058, .055)), E((0, -.155, .465), (.058, .058, .055)), E((-.02, 0, .29), (.105, .145, .12))], .008, gelb, 'dbrust', 6); bauch = None if geist else weich([E((.0, 0, .13), (.105, .140, .15))], .010, gu, 'dbauch', 3)
    O = [brust]+hals; A = []
    for s in (-1, 1):
        if geist: break
        sh = (0, s*.215, .455); el = (-.075, s*.245, .205); hd = (-.300, s*.215, .150); A += [kapsel(sh, el, .046, .040), kapsel(el, hd, .038, .029)]; O += [zyl(.040, .035, (0, s*.195, .458), st, 'y', n=40), zyl(.033, .10, el, st, 'y', n=40)]; A.append(weich([E((hd[0]-.045, hd[1], hd[2]-.002), (.055, .036, .020)), E((hd[0]-.09, hd[1], hd[2]-.010), (.040, .032, .015)), E((hd[0]-.05, hd[1]-s*.036, hd[2]+.006), (.034, .013, .013))], .005, gelb, 'dhand', 3))
    for o in A:
        if not o.data.materials: o.data.materials.append(gelb)
    if not geist: O += A
    if not geist: O += marke((-.02, -.155, .33), (0, -1, 0), .030, brust)+gurt(brust)
    ob = gruppe(O+[K], name='ober'); K.parent = None; import bpy; K.parent = ob; K.location = (0, 0, .752)
    un = []
    if not geist:
        un = [bauch, weich([E((.02, 0, -.005), (.115, .165, .10))]+[kapsel((0, s*.09, -.02), (-.43, s*.105, .045), .080, .062) for s in (-1, 1)], .010, gelb, 'dbecken', 5)]+[kapsel((-.43, s*.105, .045), (-.60, s*.105, -.34), .055, .042) for s in (-1, 1)]
        for o in un[2:]: o.data.materials.append(gelb)
        for s in (-1, 1): un.append(zyl(.052, .14, (-.43, s*.105, .045), st, 'y', n=40))
        un.append(bandstreifen([(.13, -.15, .03), (.05, -.185, .055), (-.05, -.165, .085), (-.105, -.08, .095), (-.115, 0, .095), (-.105, .08, .095), (-.05, .165, .085), (.05, .185, .055)], .046, un[1]))
    return dict(ober=ob, kopf=K, unten=un, halsloc=(0, 0, .752))
def marke(p, n, r, ziel):
    """black and yellow quarter target, wrapped onto the body"""
    import bpy; from mathutils import Vector; q = Vector(n).to_track_quat('Z', 'Y'); O = []; ms = (mat('markeschwarz', '#121316', .5), mat('markehell', '#fff3c0', .5))
    for k in range(4):
        V = [(0, 0, 0)]; F = []; nr, na = 5, 10
        for i in range(1, nr+1): V += [(r*i/nr*math.cos(PI/2*(k+j/na)), r*i/nr*math.sin(PI/2*(k+j/na)), 0) for j in range(na+1)]
        F = [(0, 1+j, 2+j) for j in range(na)]+[(1+(i-1)*(na+1)+j, 1+i*(na+1)+j, 1+i*(na+1)+j+1, 1+(i-1)*(na+1)+j+1) for i in range(1, nr) for j in range(na)]; o = kern._mesh('marke', [tuple(q @ Vector(v)+Vector(p)+Vector(n)*.03) for v in V], F, ms[k % 2]); w = o.modifiers.new('w', 'SHRINKWRAP'); w.target = ziel; w.wrap_method = 'NEAREST_SURFACEPOINT'; w.offset = .0012; O.append(mesh(o))
    return O
def bandstreifen(P, b, ziel=None, m=None, off=.004, n=60, dick=.0022):
    """webbing along points, wrapped onto `ziel`"""
    from mathutils import Vector; P = [Vector(p) for p in P]; Q = []
    for i in range(len(P)-1):
        a, p, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for t in np.linspace(0, 1, 10, endpoint=False): Q.append(.5*((2*p)+(c-a)*t+(2*a-5*p+4*c-d)*t*t+(3*p-a-3*c+d)*t**3))
    Q.append(P[-1]); V = []; mitte = sum(P, Vector())/len(P)
    for i, q in enumerate(Q): t = (Q[min(i+1, len(Q)-1)]-Q[max(0, i-1)]).normalized(); w = q-mitte; w = (w-t*(w @ t)).normalized(); s = t.cross(w).normalized(); V += [tuple(q+s*b*(j/6-.5)) for j in range(7)]
    F = [(i*7+j, i*7+j+1, (i+1)*7+j+1, (i+1)*7+j) for i in range(len(Q)-1) for j in range(6)]; o = kern._mesh('gurt', V, F, m or mat('gurtstoff', '#4b5561', .7, relief=.3, korn=900))
    if ziel is not None: w = o.modifiers.new('w', 'SHRINKWRAP'); w.target = ziel; w.wrap_method = 'NEAREST_SURFACEPOINT'; w.wrap_mode = 'ABOVE_SURFACE'; w.offset = off
    e = o.modifiers.new('g', 'SMOOTH'); e.iterations = 4; d = o.modifiers.new('d', 'SOLIDIFY'); d.thickness = dick; d.offset = 1; return mesh(o)
def gurt(brust): return [bandstreifen([(.09, -.105, .485), (.03, -.105, .525), (-.045, -.095, .505), (-.10, -.065, .42), (-.128, -.02, .34), (-.128, .03, .26), (-.10, .10, .175)], .046, brust), bandstreifen([(.060, -.105, .512), (.16, -.115, .515), (.30, -.135, .505), (.46, -.155, .49)], .046)]
def sitz(x, z):
    st = mat('sitzstoff', '#46505c', .85, relief=.35, korn=260); kd = mat('sitzkeder', '#8f9aa6', .7); O = []
    def lehne(c, h0, h1, b0, b1, d, neig): return loft([oval((c+math.tan(neig)*(h-h0)+wx, 0, h), (1, 0, 0), (0, 1, 0), d*q, (b0+(b1-b0)*(h-h0)/(h1-h0))*q2, 3., 28) for h, q, q2, wx in ((h0, .55, .85, 0), (h0+.03, .95, 1, 0), (h0+(h1-h0)*.3, 1.05, 1, -.01), (h0+(h1-h0)*.6, 1, .97, 0), (h1-.05, .85, .92, 0), (h1, .45, .8, 0))], st, 'lehne')
    O.append(lehne(.205, -.10, .58, .25, .20, .070, .20)); O.append(lehne(.385, .63, .84, .13, .12, .048, .12)); O += [zyl(.007, .12, (.352+.0, s*.06, .61), 'stahl', n=24) for s in (-1, 1)]
    O.append(loft([oval((px, 0, -.145+dz), (0, 1, 0), (0, 0, 1), .25*q, .075*q2, 3, 28) for px, q, q2, dz in ((.24, .8, .6, 0), (.18, 1, 1, 0), (-.05, 1, 1.0, .005), (-.25, 1, 1.05, .02), (-.33, .97, .85, .02), (-.36, .8, .5, .015))], st, 'polster')); return gruppe(O, name='sitz')
HUEFTE = (.625, -.655)        # world x, z of the hip joint in the profile scene (hub at the origin, driver to the right)
def kopfzeit():
    _, T = kern.lade('airbag-dreissig-millisekunden'); ids = [s['id'] for s in T['shots']]; a, b = kern.Zeit(T, ids.index('s11')), kern.Zeit(T, ids.index('s12')); c = a.wort('ankommt')+3; n = a.N; e = n+b.wort('ab')+3
    return dict(n=n, N=n+b.N, kontakt=c, tief=e, winkel=[(1, 1.), (c, 12.), (c+10, 15.), (n, 18.), (n+b.wort('fängt'), 19.), (e, 28.), (n+b.N, 28.6)], nick=[(1, -4.), (c, 2.), (n, 5.), (e, 13.), (n+b.N, 14.)])
def kurve(P, f):
    from scipy.interpolate import PchipInterpolator; x, y = zip(*P); return PchipInterpolator(x, y)(np.clip(f, x[0], x[-1]))
def koerperlage(f, K): return float(kurve(K['winkel'], f)), float(kurve(K['nick'], f))
def sim_kopf():
    """bag with the head sinking in; one simulation for s11 and s12, frame k = shot frame k"""
    B = sim_auf(); Z = kopfzeit(); N = Z['N']+2; Q = []; SP = [(np.array(c), .9*min(g)) for c, g in KOPF[:1]]+[(np.array((.02, 0, .03)), .076), (np.array((-.015, 0, .035)), .078), (np.array((-.015, .03, .03)), .055), (np.array((-.015, -.03, .03)), .055), (np.array((-.032, 0, -.03)), .060), (np.array((-.048, 0, -.080)), .036), (np.array((-.098, 0, -.014)), .0145), (np.array((-.045, .022, .03)), .040), (np.array((-.045, -.022, .03)), .040), (np.array((-.033, .015, -.05)), .050), (np.array((-.033, -.015, -.05)), .050)]
    BR = [(np.array((.0, y, z)), .100) for y in (-.06, 0, .06) for z in (.30, .36, .42)]
    for f in range(1, N+1):
        w, n = (math.radians(q) for q in koerperlage(f, Z)); R = lambda a: np.array(((math.cos(a), 0, -math.sin(a)), (0, 1, 0), (math.sin(a), 0, math.cos(a)))); H = np.array((HUEFTE[0], 0, HUEFTE[1])); P = []
        for c, r in SP: p = H+R(w) @ (np.array((0, 0, .752))+R(n) @ c); P.append((-p[2]*10, p[1]*10, p[0]*10, r*10))
        for c, r in BR: p = H+R(w) @ c; P.append((-p[2]*10, p[1]*10, p[0]*10, r*10))
        Q.append(P)
    c, e = Z['kontakt'], Z['tief']; return tuch('kopf', np.array(B[60], 'f8'), N, [(0, .3), (c, .28), (c+12, .16), (Z['n'], .11), (e, .05), (N, .035)], kugeln=np.array(Q), damp=.35)
def puppe(t, versatz, geist=None, winkel=None):
    """dummy placed and keyed; versatz = simulation frame of shot frame 0"""
    Z = kopfzeit(); D = dummy(geist); o, k = D['ober'], D['kopf']; o.location = (HUEFTE[0], 0, HUEFTE[1])
    for f in range(1, t.N+1):
        w, n = winkel(f) if winkel else koerperlage(f+versatz, Z); o.rotation_euler = (0, -math.radians(w), 0); k.rotation_euler = (0, -math.radians(n), 0); o.keyframe_insert('rotation_euler', frame=f); k.keyframe_insert('rotation_euler', frame=f)
    if not geist:
        gruppe(D['unten'][1:]).location = (HUEFTE[0], 0, HUEFTE[1]); b = gruppe(D['unten'][:1]); b.location = (HUEFTE[0], 0, HUEFTE[1])
        for f in range(1, t.N+1): b.rotation_euler = (0, -math.radians((winkel(f) if winkel else koerperlage(f+versatz, Z))[0]*.75), 0); b.keyframe_insert('rotation_euler', frame=f)
    return D
def halbrad():
    """wheel, inflator and shaft cut at y = 0, without pad"""
    import bpy; alle_ = kranz()+speichen(); weg = [o for o in alle_ if o.name.startswith(('draht', 'taste'))]; W = [halb(o, 1, KERN()) for o in alle_ if o not in weg]; [bpy.data.objects.remove(o) for o in weg]; G = gehaeuse(); bpy.data.objects.remove(G.pop('polster')); D = dose(tabletten=False); return W+alle(G)+alle(D)+kabel()+[halbdreh([(185+5.5*math.cos(a)-0, 95+5.5*math.sin(a)) for a in np.linspace(0, 2*PI, 16, endpoint=False)], 'stahl', innen='schnittmetall')]
def aufprall(t, versatz, staerke):
    sim_kopf(); ms = [(1, 1+versatz), (t.N, t.N+versatz)]; B = sack('kopf', ms, halb=True, dick=.0034, material=stoff()); B.data.materials.append(mat('kante', '#ffffff', .8)); O = halbrad(); g = gruppe(O+[B]); L, p, n = loch('kopf', ms, 0, t.N); A = anker('kopf', ms, *LOCH[0], t.N); L.parent = g; stell(g, 'profil'); import bpy; bpy.context.view_layer.update(); R = g.matrix_world.to_3x3()
    from mathutils import Vector
    J = strahl(R @ Vector(A[0][1]), R @ Vector(A[0][2]), -20, t.N, .44, .018, .085, 5, [(q+20, w) for q, w in staerke])
    for f, c, m in A: J.location = R @ Vector(c); J.rotation_quaternion = (R @ Vector(m)).to_track_quat('Z', 'Y'); J.keyframe_insert('location', frame=f); J.keyframe_insert('rotation_quaternion', frame=f)
    return g, R, A
def innengas(A, R, N, n=60, tempo=26):
    """gas balls inside the cut bag drifting to the vent"""
    from mathutils import Vector
    z = R @ Vector(A[len(A)//2][1]); m = mat('innengas', '#8fdcff', .45, leucht=.55, alpha=.8); O = []
    for k, (x, h) in enumerate(((.33, -.12), (.30, .02), (.22, -.17), (.28, .10), (.16, -.08))): O += strom([(x, .06, h), (x*.75+.03, .08, h*.5+.05), (z[0]+.05, z[1]*.7, z[2]-.05), tuple(z)], n//5, .0058, m, -30, N, tempo+k*3, .028, seed=20+k)
    return O
def s11(t):
    studio(s=.75, mitte=(.3, 0, 0)); frontlicht((.3, 0, 0), .75); r = t.wort('raus'); Z = kopfzeit(); g, R, A = aufprall(t, 0, [(1, .55), (t.wort('ankommt')+3, .6), (r-2, .7), (r+3, 1.35), (t.N, 1.3)]); innengas(A, R, t.N); puppe(t, 0); s = sitz(0, 0); s.location = (HUEFTE[0], 0, HUEFTE[1])
    kamera([(1, (.52, -2.45, .16), (.33, 0, -.11)), (Z['kontakt'], (.42, -2.05, .10), (.29, 0, -.09)), (t.N, (.28, -1.85, .10), (.24, 0, -.055))], 60)
def s12(t):
    import bpy
    studio(s=.75, mitte=(.3, 0, 0)); frontlicht((.3, 0, 0), .75); n = kopfzeit()['n']; g, R, A = aufprall(t, n, [(1, 1.3), (t.wort('ab'), 1.1), (t.N, .45)]); innengas(A, R, t.N, 40, 34); puppe(t, n); s = sitz(0, 0); s.location = (HUEFTE[0], 0, HUEFTE[1]); st, z = t.wort('statt'), t.wort('zurückzuwerfen')
    gm = geiststoff('geist', '#ff4a3a', .85); W = [(1, 12), (z, 12.), (z+8, -7), (z+14, -4), (t.N+1, -5)]; Nk = [(1, 2), (z, 0), (z+7, -24), (t.N+1, -12)]; D = puppe(t, 0, gm, lambda f: (float(kurve(W, f)), float(kurve(Nk, f)))); obs = [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and o.data.materials and o.data.materials[0] == gm]
    B = np.load(f'{CA}/sim{SOLVER}_auf.npy', mmap_mode='r')[60]; X, F, S = sacknetz(); i = np.where((np.abs(X[:, 1]) < 1e-6) & (S >= 0))[0]; i = i[np.argsort(X[i, 0])]; P = [tuple(R @ __import__('mathutils').Vector(B[k]*.1)) for k in i[::2]]; L = schlauch(P, .0045, mat('geistlinie', '#ff4a3a', leucht=1.1)); obs.append(L)
    for o in obs: sichtbar(o, st)
    kamera([(1, (.28, -1.85, .10), (.24, 0, -.055)), (t.wort('ab'), (.26, -1.50, .08), (.25, 0, -.04)), (z, (.40, -1.95, .12), (.36, 0, -.08)), (t.N, (.43, -2.05, .13), (.38, 0, -.09))], 60)
def geiststoff(name, farbe, kraft=1., blend=.45, boden=.10):
    """see-through hull: bright towards the silhouette"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links.new; N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*rgb(farbe), 1); e.inputs[1].default_value = 1.; w = N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = blend; r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = boden; r.inputs[4].default_value = kraft; L(w.outputs['Facing'], r.inputs[0]); L(r.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); kern._M[name] = m; return m
# ================================================================= small car, front towards +x (metres), no brand
RADX = (.72, 3.12); RADR = .30
def _seg(P, q):
    """signed distance to polygon P (inside > 0) for points q (n, 2)"""
    P = np.array(P, float); d = np.full(len(q), 1e9); ins = np.zeros(len(q), bool)
    for a, b in zip(P, np.roll(P, -1, 0)): e = b-a; w = q-a; h = np.clip((w @ e)/(e @ e), 0, 1); d = np.minimum(d, np.hypot(*(w-h[:, None]*e).T)); c = ((a[1] > q[:, 1]) != (b[1] > q[:, 1])) & (q[:, 0] < (b[0]-a[0])*(q[:, 1]-a[1])/((b[1]-a[1]) if abs(b[1]-a[1]) > 1e-12 else 1e-12)+a[0]); ins ^= c
    return np.where(ins, d, -d)
def _tab(x, P): from scipy.interpolate import PchipInterpolator; a, b = zip(*P); return PchipInterpolator(a, b)(np.clip(x, a[0], a[-1]))
def karosserie(m, geist=False):
    """one lofted shell; glass, seams and black trim are drawn from signed distances stored per vertex"""
    xs = np.concatenate([np.linspace(.0, .16, 14, endpoint=False)**1.0, np.linspace(.16, 3.70, 150, endpoint=False), np.linspace(3.70, 3.90, 18)]); V = []
    n = 112
    for x in xs:
        e = min(1, x/.20); f = min(1, (3.90-x)/.34); rund_ = (1-(1-e)**2.6)**.5*(1-(1-f)**2.4)**.5; W = (.855*(.80+.20*rund_)) if rund_ > .02 else .855*.80
        W *= float(_tab(x, [(0, .97), (.7, 1.0), (2.2, 1.0), (3.1, .985), (3.9, .93)])); top = float(_tab(x, [(0, .93), (.10, 1.02), (.42, 1.30), (.70, 1.455), (1.35, 1.50), (2.02, 1.455), (2.42, 1.22), (2.78, .975), (3.1, .915), (3.5, .83), (3.78, .715), (3.9, .60)])); belt = float(_tab(x, [(0, .90), (.25, .97), (1.4, .945), (2.75, .905), (3.1, .845), (3.5, .755), (3.78, .655), (3.9, .56)])); sill = float(_tab(x, [(0, .36), (.12, .25), (.4, .21), (3.5, .19), (3.8, .22), (3.9, .30)])); h = max(0, top-belt); cab = min(1, h/.45); rw = W*(.93-.21*cab)
        P = [(0, sill), (W*.55, sill), (W*.90, sill+.015), (W*.985, sill+.10), (W*.99, .5*(sill+.1)+.5*(belt-.30)), (W*1.0, belt-.22), (W*.985, belt-.10), (W*.955, belt), (W*(.93-.07*cab), belt+h*.35), (W*(.90-.14*cab), belt+h*.68), (rw*(.985), belt+h*.88), (rw*.88, belt+h*.985), (rw*.55, top+.012*cab+.012), (0, top+.022*cab+.018)]
        from scipy.interpolate import PchipInterpolator; P = np.array(P); s_ = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); u = np.linspace(0, 1, n//2+1); q = np.stack([PchipInterpolator(np.linspace(0, 1, len(P)), P[:, k])(u) for k in (0, 1)], 1); ring = [(x, -a, b) for a, b in q]+[(x, a, b) for a, b in q[-2:0:-1]]; V.append(ring)
    V = np.array(V); nx = len(xs); v = V.reshape(-1, 3).copy()
    for x_, s_, k_ in ((3.9, 1, 1),): pass
    F = [(i*n+q, i*n+(q+1) % n, (i+1)*n+(q+1) % n, (i+1)*n+q) for i in range(nx-1) for q in range(n)]+[tuple(range(n))[::-1], tuple((nx-1)*n+q for q in range(n))]; o = kern._mesh('karosserie', v, F, m)
    x, y, z = v.T; ay = np.abs(y); xz = np.stack([x, z], 1); xy = np.stack([x, y], 1); seite = np.interp(z, (.9, 1.5), (.70, .545))
    fen = np.maximum(_seg([(.50, 1.02), (1.36, .995), (1.36, 1.385), (.92, 1.375), (.62, 1.27)], xz), _seg([(1.44, .993), (2.50, .985), (2.42, 1.075), (2.02, 1.365), (1.88, 1.392), (1.44, 1.39)], xz)); fen = np.minimum(fen, ay-seite); wind = _seg([(2.09, -.505), (2.73, -.635), (2.76, 0), (2.73, .635), (2.09, .505), (2.075, 0)], xy); wind = np.where(z > .93, wind, -1); heck = _seg([(.14, -.56), (.60, -.47), (.60, .47), (.14, .56)], xy); heck = np.where(z > 1.02, heck, -1); glas = np.maximum(np.maximum(fen, wind), heck)
    rad = np.min([np.hypot(x-q, z-RADR) for q in RADX], 0); schw = np.maximum(.37-rad, np.where(z < 1, .285-z, -1)); schw = np.where(ay > .3, schw, np.where(z < .5, .285-z, -1)); gr = np.where(x > 3.6, np.minimum(np.minimum(.47-ay, z-.335), .475-z), -1); schw = np.maximum(schw, gr)
    tuer = (_seg([(1.40, .30), (2.56, .30), (2.60, .60), (2.52, 1.02), (2.03, 1.425), (1.40, 1.44)], xz)); t2 = (_seg([(.98, .62), (1.40, .30), (1.40, 1.44), (.80, 1.42), (.62, 1.0)], xz)); haube = (_seg([(2.80, -.70), (3.62, -.62), (3.70, 0), (3.62, .62), (2.80, .70)], xy)); aus = lambda v, w: np.where(w, v, np.sign(v)+(v == 0)); sk = (ay > .5) & (rad > .39); f1, f2, f3, f4 = aus(tuer, sk), aus(t2, sk), aus(haube, (z > .60) & (ay < .72)), np.where(x > 3.4, z-.50, 1)
    for nm, a in (('glas', glas), ('schwarz', schw), ('f1', f1), ('f2', f2), ('f3', f3), ('f4', f4)): at = o.data.attributes.new(nm, 'FLOAT', 'POINT'); at.data.foreach_set('value', a.astype('f4'))
    W_ = [zyl(.355, .46, (q, s*.80, RADR), None, 'y', n=64) for q in RADX for s in (-1, 1)]
    if not geist: bohren(o, *W_); o = mesh(o); import bpy; [bpy.data.objects.remove(w) for w in W_]
    else: import bpy; [bpy.data.objects.remove(w) for w in W_]
    return o
def autolack(farbe='#e3221f'):
    """red paint, dark glass, black trim and seams from the vertex distances"""
    m = mat('autolack', farbe, .28, lack=.9); nt = m.node_tree; N = nt.nodes; L = nt.links.new
    if 'fertig' in m: return m
    m['fertig'] = 1; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); p.inputs['Metallic'].default_value = 0.
    def maske(nm, a, b): t = N.new('ShaderNodeAttribute'); t.attribute_name = nm; r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = a; r.inputs[2].default_value = b; L(t.outputs['Fac'], r.inputs[0]); return r.outputs[0]
    def linie(nm):
        t = N.new('ShaderNodeAttribute'); t.attribute_name = nm; a = N.new('ShaderNodeMath'); a.operation = 'ABSOLUTE'; L(t.outputs['Fac'], a.inputs[0]); q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = .0052; q.inputs[2].default_value = .0036; L(a.outputs[0], q.inputs[0]); return q.outputs[0]
    g, s, gr = maske('glas', -.001, .001), maske('schwarz', -.001, .001), maske('glas', -.020, -.018); f = linie('f1')
    for q in ('f2', 'f3', 'f4'): mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L(f, mx.inputs[0]); L(linie(q), mx.inputs[1]); f = mx.outputs[0]
    def mix(a, b, w, typ='RGBA'):
        q = N.new('ShaderNodeMix'); q.data_type = typ; i = dict(RGBA=(6, 7, 2), FLOAT=(2, 3, 0))[typ]
        for k, x in ((i[0], a), (i[1], b)):
            if hasattr(x, 'links'): L(x, q.inputs[k])
            else: q.inputs[k].default_value = x
        L(w, q.inputs[0]); return q.outputs[i[2]]
    c = (*rgb(farbe), 1); k = (*rgb('#1b1d21'), 1); gl = (*rgb('#24425c'), 1); x = mix(c, k, f); x = mix(x, k, s); x = mix(x, k, gr); L(mix(x, gl, g), p.inputs['Base Color']); y = mix(.28, .6, s, 'FLOAT'); y = mix(y, .5, gr, 'FLOAT'); L(mix(y, .05, g, 'FLOAT'), p.inputs['Roughness']); y = mix(.9, .0, s, 'FLOAT'); L(mix(y, .8, g, 'FLOAT'), p.inputs['Coat Weight']); return m
def rad_auto(x, s, geist=None):
    """tyre with shoulder grooves + five-spoke rim; s = side"""
    y = s*.755; gu = geist or mat('reifen', '#1d1e21', .75, relief=.15, korn=60); al = geist or mat('felge', '#c3cad2', .3, 1.); O = [dreh([(.205, -.085), (.235, -.097), (.280, -.095), (.297, -.080), (.300, -.045), (.294, -.043), (.294, -.036), (.300, -.034), (.300, .034), (.294, .036), (.294, .043), (.300, .045), (.297, .080), (.280, .095), (.235, .097), (.205, .085)], gu, 72, achse='y'), dreh([(.180, -.075), (.206, -.082), (.210, -.082), (.210, .082), (.206, .082), (.180, .075)], al, 72, achse='y')]
    if not geist:
        O.append(zyl(.175, .02, (0, -s*.02, 0), mat('radinnen', '#2a2d32', .7), 'y'))
        for k in range(5):
            a = 2*PI*k/5+.3; u = np.array((math.cos(a), 0, math.sin(a))); v = np.array((-math.sin(a), 0, math.cos(a)))
            for d in (-.16, .16): w = u*math.cos(d)+v*math.sin(d); O.append(loft([oval(w*q+np.array((0, s*h, 0)), (-w[2], 0, w[0]), (0, 1, 0), b, .010, 3, 12) for q, h, b in ((.03, .070, .020), (.10, .066, .013), (.19, .060, .016))], al, 'speiche', sub=1))
        O.append(zyl(.045, .03, (0, s*.066, 0), al, 'y', kante=.006, n=40))
    g = gruppe(O, name='rad'); g.location = (x, y, RADR); return g, O
def auto(geist=None):
    """returns (parts of the shell, wheel groups)"""
    if geist: K = karosserie(geist, True); R = [rad_auto(x, s, geist)[0] for x in RADX for s in (-1, 1)]; return [K], R
    O = [karosserie(autolack())]; ch = mat('chrom', '#dfe4e9', .12, 1.); gl = mat('scheinwerfer', '#eaf6ff', .08, lack=1., leucht=.35); sw = M('plastik_schwarz')
    for s in (-1, 1):
        O.append(kugel(1., (3.63, s*.615, .605), sw, (.150, .165, .083), 4)); O.append(kugel(1., (3.665, s*.625, .612), gl, (.135, .140, .066), 4)); O.append(kugel(1., (3.60, s*.60, .345), gl, (.10, .07, .036), 3))
        O.append(kugel(1., (.085, s*.66, .80), mat('ruecklicht', '#c01018', .15, lack=1.), (.085, .13, .115), 4)); a = loft([oval((2.38+dx, s*(.86+dy), 1.03), (1, 0, 0), (0, 0, 1), .055*q, .062*q, 2.6, 20) for dx, dy, q in ((.03, -.03, .35), (.02, .02, .9), (.0, .08, 1), (-.01, .13, .92), (-.015, .15, .5))], mat('lackrot', '#e3221f', .28, lack=.9), 'spiegel'); O.append(a)
        for x in (1.52, .98): O.append(loft([oval((x+dx, s*(.862+dy), .885-.0*dx), (0, 1, 0), (0, 0, 1), .010, .0115, 2.4, 12) for dx, dy in ((0, -.02), (.02, .012), (.09, .016), (.16, .012), (.18, -.02))], mat('lackrot', '#e3221f', .28, lack=.9), 'griff'))
    for z in (.385, .425): O.append(loft([oval((x, y, z), (1, 0, 0), (0, 0, 1), .012, .008, 3, 12) for x, y in ((3.80, -.42), (3.872, -.25), (3.888, 0), (3.872, .25), (3.80, .42))], ch, 'grill'))
    return O, [rad_auto(x, s) for x in RADX for s in (-1, 1)]
KNAUTSCH = .46
def knautschen(v):
    """front 1.05 m folds up; the cabin stays whole"""
    x, y, z = v.T.copy(); t = np.clip((x-2.80)/1.10, 0, 1); o = v.copy(); ob = np.clip((z-.50)/.30, 0, 1); n = lambda a, b, c, d: np.sin(a*x+b*y+c*z+d); w = np.sin(PI*np.clip(t*1.02, 0, 1))
    o[:, 0] = x-KNAUTSCH*t**1.25-.025*w*n(9, 7, 5, 1)*(1-t); vorn = np.clip((t-.78)/.22, 0, 1); front = 3.90-KNAUTSCH-.012*(1+n(0, 11, 13, 2)); o[:, 0] = np.minimum(o[:, 0]*(1-vorn)+vorn*(o[:, 0]*.45+front*.55), front)
    knick = np.where(t < .52, t/.52, (1-t)/.48); o[:, 2] = z+ob*(.27*np.clip(knick, 0, 1)**1.15+.022*w*n(21, 9, 0, .5))-(1-ob)*.02*w*n(17, 5, 3, 0); o[:, 1] = y*(1+.075*w*(1-.6*ob)+.028*w*n(24, 0, 12, 1.)); return o
def schluessel(o, fn, name='knautsch'):
    """shape key from a function of the rest position in the frame of the car"""
    me = o.data; n = len(me.vertices); a = np.empty(n*3, 'f4'); me.vertices.foreach_get('co', a); W = np.array(o.matrix_world); v = a.reshape(-1, 3) @ W[:3, :3].T+W[:3, 3]; q = (fn(v)-W[:3, 3]) @ np.linalg.inv(W[:3, :3]).T
    if not me.shape_keys: o.shape_key_add(name='Basis')
    k = o.shape_key_add(name=name); k.data.foreach_set('co', q.astype('f4').ravel()); return k
def puff(name, farbe, dichte=.5):
    """soft-edged cloud ball"""
    m = geiststoff(name, farbe, 0., .5, dichte); N = m.node_tree.nodes; L = m.node_tree.links.new; q = next(n for n in N if n.type == 'MAP_RANGE'); w = next(n for n in N if n.type == 'LAYER_WEIGHT'); q.interpolation_type = 'SMOOTHSTEP'; q.inputs[2].default_value = .8; d = N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (*rgb(farbe), 1); e = next(n for n in N if n.type == 'EMISSION'); e.inputs[1].default_value = .45; a = N.new('ShaderNodeAddShader'); L(d.outputs[0], a.inputs[0]); L(e.outputs[0], a.inputs[1]); mx = next(n for n in N if n.type == 'MIX_SHADER'); L(a.outputs[0], mx.inputs[2]); return m
def s3(t):
    import bpy; studio(s=2.3, mitte=(3.0, 0, .6), key=1.0); k = t.wort('kracht')+1; rng = random.Random(6); T, R = auto(); T = [mesh(o) for o in T]; bpy.context.view_layer.update(); K = [schluessel(o, knautschen) for o in T]; c = [(1, 0), (k, 0), (k+2, .55), (k+5, .92), (k+11, 1.0), (t.N, 1.03)]; f_ = lambda f: float(np.interp(f, *zip(*c)))
    for q in K:
        for f, v in c: q.value = v; q.keyframe_insert('value', frame=f)
    C = gruppe(T+[g for g, _ in R], name='auto'); N = gruppe([C], (3.12, 0, 0), 'nick'); v = .13
    for f in range(1, t.N+1): N.location = (3.12+(v*(f-k) if f < k else KNAUTSCH*f_(f)), 0, 0); N.keyframe_insert('location', frame=f)
    key(N, 'rotation_euler', [(1, (0, .0, 0)), (k-1, (0, .012, 0)), (k+7, (0, .105, 0)), (k+13, (0, .112, 0)), (k+27, (0, .010, 0)), (k+31, (0, .022, 0)), (t.N, (0, .012, 0))])
    for i, (g, O) in enumerate(R):
        for f in range(1, t.N+1): g.rotation_euler = (0, (v*min(f, k)+KNAUTSCH*f_(f)*.4)/RADR, 0); g.keyframe_insert('rotation_euler', frame=f)
        if i > 1: q = g.location.copy(); key(g, 'location', [(k, tuple(q)), (k+4, (q[0]-.10, q[1], q[2])), (t.N, (q[0]-.12, q[1], q[2]))])
    bt = mat('mauer', '#aeb4ba', .9, relief=.55, korn=7, fleck=.35); b = box((.62, 2.5, 1.75), (3.905+.31, 0, .875), bt, .035); b2 = box((.80, 2.7, .16), (3.905+.33, 0, 1.80), bt, .03)
    for q in (b, b2): key(q, 'location', [(1, tuple(q.location)), (k, tuple(q.location)), (k+1, (q.location[0]+.035, 0, q.location[2])), (k+7, tuple(q.location))], 'raus')
    st = box((9.5, 4.0, .22), (1.9, 0, -.112), mat('asphalt', '#6d747c', .85, relief=.35, korn=30, fleck=.25), .05); [box((1.0, .11, .006), (x, -1.25, .003), mat('linie', '#f7f7f4', .7), .002) for x in (-1.6, .4, 2.4)]
    gm = mat('scherbe', '#d9f2ff', .08, lack=1.); lr = mat('lackrot', '#e3221f', .28, lack=.9); gr = mat('broeckel', '#a2a8ae', .9)
    for i in range(64):
        m, gx = ((gm, .020), (lr, .030), (gr, .032), (M('plastik_schwarz'), .028))[i % 4]; r0 = rng.uniform(.5, 1.3)*gx; o = kugel(r0, (0, 0, 0), m, (1, rng.uniform(.5, 1), rng.uniform(.15, .6)), 1, 'splitter'); o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons)); p = np.array((3.82, rng.uniform(-.85, .85), rng.uniform(.3, .95))); vx = np.array((rng.uniform(-.050, -.008), rng.uniform(-.045, .045)+(-.02 if i % 3 else .0), rng.uniform(.010, .060)))
        g_ = 4.905/FPS**2; fl = lambda z0, v0: (v0+math.sqrt(v0*v0+4*g_*max(0, z0-r0*.5)))/(2*g_); td = fl(p[2], vx[2]); v2 = .22*(2*g_*td-vx[2]); t2 = v2/g_          # real fall, one small hop, then it lies on the road
        for f in range(k-1, t.N+1):
            d = max(0, f-k); a = min(d, td); b_ = min(max(0, d-td), t2); q = p+vx*(a+.35*b_); q[2] = p[2]+vx[2]*a-g_*a*a if d < td else r0*.5+v2*b_-g_*b_*b_; q[0] = min(q[0], 3.87); o.location = q; o.keyframe_insert('location', frame=f); w = a+.4*b_; o.rotation_euler = (w*vx[1]*9, w*vx[2]*7, i); o.keyframe_insert('rotation_euler', frame=f)
        sichtbar(o, k)
    import bpy; bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: setattr(sc.cycles, 'transparent_max_bounces', 100))          # 44 clear balls behind one another, otherwise the cloud gets black
    sm = puff('staub', '#e9ecee', .27); N_ = sm.node_tree.nodes; L_ = sm.node_tree.links; mx = next(n for n in N_ if n.type == 'MIX_SHADER'); ein_ = mx.inputs[0].links[0].from_socket; mu = N_.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L_.new(ein_, mu.inputs[0]); L_.new(mu.outputs[0], mx.inputs[0])          # the cloud spreads and gets thinner until it is clear
    for f in range(k-1, t.N+1): u = max(0, min(1, (f-k-7)/28)); mu.inputs[1].default_value = (1-u)**1.7; mu.inputs[1].keyframe_insert('default_value', frame=f)
    for i in range(44): o = kugel(.20*rng.uniform(.6, 1.3), (0, 0, 0), sm, sub=2); s_ = 1 if i % 2 else -1; p = (3.86, rng.uniform(-.8, .8), rng.uniform(.1, 1.1)); key(o, 'location', [(k-1, p), (k+12, (p[0]-rng.uniform(.0, .30), p[1]*1.5, p[2]+rng.uniform(.0, .35))), (t.N, (p[0]-rng.uniform(.0, .42), p[1]*1.7, p[2]+rng.uniform(.1, .5)))], 'raus'); key(o, 'scale', [(k-1, (.1,)*3), (k+8, (1,)*3), (t.N, (2.1,)*3)], 'raus'); sichtbar(o, k)
    kamera([(1, (3.5, -7.0, 1.9), (2.62, 0, .52)), (k, (4.15, -6.5, 1.75), (3.05, 0, .52)), (k+2, (4.30, -6.3, 1.68), (3.21, .0, .58)), (k+4, (4.22, -6.3, 1.72), (3.12, 0, .52)), (t.N, (4.70, -5.5, 1.70), (3.20, 0, .50))], 60)
KABEL = [(1.98, -.02, .300), (2.12, .06, .285), (2.36, .24, .30), (2.62, .36, .42), (2.60, .38, .62), (2.42, .38, .795), (2.33, .38, .860)]
def sensor():
    """control box with the opened acceleration chip; origin = box centre, forward = +x. returns (group, moving block)"""
    al = mat('gehaeusealu', '#9aa4ae', .38, 1., relief=.08, korn=300); O = []; b = box((.150, .115, .040), (0, 0, 0), al, .006); i = box((.138, .103, .050), (0, 0, .012), None, .004); bohren(b, i); b = mesh(b); import bpy; bpy.data.objects.remove(i); O.append(b)
    for x in (-1, 1): O += [box((.018, .115*.9, .006), (x*.080, 0, -.015), al, .0025)]+[zyl(.0045, .004, (x*.081, y, -.010), 'stahl', n=6) for y in (-.036, .036)]
    O.append(box((.136, .101, .003), (0, 0, -.004), mat('platine', '#157a4b', .4, lack=.4, fleck=.15, korn=200), .0006)); go = mat('gold', '#f0b93c', .25, 1.); si = mat('silizium', '#6b7ea6', .22, .75); si2 = mat('silizium_hell', '#aebfe0', .24, .8); L = []
    for k in range(9): y = -.044+k*.011; L.append([(-.064, y, -.0022), (-.050, y, -.0022), (-.046, y*.8, -.0022), (-.038, y*.8, -.0022)])
    for k in range(7): y = -.036+k*.012; L.append([(.040, y*.8, -.0022), (.050, y, -.0022), (.064, y, -.0022)])
    O.append(draehte(L, .0007, go, 'bahnen'))
    for x, y, a, c in ((-.056, .040, .010, .006), (-.056, -.040, .007, .005), (.056, .034, .008, .005), (.056, -.028, .010, .007), (.055, .004, .006, .010)): O.append(box((a, c, .005), (x, y, .000), M('plastik_schwarz') if a > .007 else mat('kondensator', '#c79a62', .5), .0008)); O += [box((a*1.25, c*.55, .002), (x, y, -.0018), 'stahl', .0004)]
    z = .0015; fr = box((.082, .078, .006), (0, 0, z), si, .001); fi = box((.070, .066, .02), (0, 0, z+.0085), None, .0); bohren(fr, fi); fr = mesh(fr); bpy.data.objects.remove(fi); O.append(fr); zz = z+.0032
    B = box((.034, .024, .0036), (0, 0, zz), go, .0006); lo = [zyl(.0011, .02, (x, y, zz), None, n=16) for x in np.linspace(-.013, .013, 6) for y in np.linspace(-.008, .008, 4)]; bohren(B, verbinde(lo)); B = mesh(B); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith('gross')]; blk = [B]
    for k in range(8):
        x = -.0145+k*.00415
        for s in (-1, 1): blk.append(box((.0011, .0135, .0032), (x, s*.0186, zz), go, .0002)); O.append(box((.0011, .0135, .0032), (x+.00207, s*.0246, zz), si2, .0002))
    for s in (-1, 1): O.append(box((.034, .0025, .0032), (.0015, s*.0320, zz), si2, .0004)); blk.append(box((.0095, .0022, .0032), (s*.0215, 0, zz), go, .0003))
    F = []       # two spring tongues: thin blades clamped at their ends, the block hangs in the middle
    for s in (-1, 1): f = loft([oval((s*.0262, y, zz), (1, 0, 0), (0, 0, 1), .00055, .0016, 4, 12) for y in np.linspace(-.028, .028, 21)], go, 'feder', sub=0); fk = f.shape_key_add(name='Basis'); fk = f.shape_key_add(name='biegung'); a = np.empty(len(f.data.vertices)*3, 'f4'); f.data.vertices.foreach_get('co', a); a = a.reshape(-1, 3); a[:, 0] += .01*(np.cos(PI*np.clip(a[:, 1]/.028, -1, 1))+1)/2; fk.data.foreach_set('co', a.ravel()); F.append((f, fk)); O.append(f); O += [box((.006, .004, .0036), (s*.0262, q*.030, zz), si2, .0006) for q in (-1, 1)]
    G = gruppe(blk, name='block'); g = gruppe(O+[G], name='sensor'); return g, G, [k for _, k in F]
def _strom():
    m = mat('stromgelb', '#ffb200', leucht=.95); next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.12, .04, 0, 1); return m
def s4(t):
    import bpy; s0 = (1.90, -.02, .34); studio(s=1.6, mitte=(2.1, 0, .6), key=.9); r, st = t.wort('Ruck'), t.wort('Strom'); g, B, F = sensor(); g.location = s0; fl = frontlicht(s0, .25, 9); bew = [(1, 0), (r-1, 0), (r+1, .0095), (r+4, -.0035), (r+7, .0055), (r+10, -.0015), (r+13, .002), (r+17, 0), (t.N, 0)]
    q = bpy.data.objects['ziel'] if 'ziel' in bpy.data.objects else None; key(B, 'location', [(f, (v, 0, 0)) for f, v in bew])
    for k in F: key_wert(k, [(f, v/.01) for f, v in bew])
    K, R = auto(geiststoff('huelle', '#f4fbff', .95, .42, .05)); A = [schlauch(KABEL, .0075, mat('kabelgrau', '#3a4654', .5)), schlauch(KABEL, .013, _strom())]; key(A[1], 'data.bevel_factor_end', [(1, 0), (st-1, 0), (st+13, 1), (t.N, 1)], 'linear'); sichtbar(A[1], st)
    rad = gruppe(kranz()+speichen()+nabe()+saeule(.55)+[polster()], name='lenkrad'); from mathutils import Matrix, Vector; c, s = math.cos(.42), math.sin(.42); rad.matrix_world = Matrix(((-s, 0, -c, 2.26), (0, 1, 0, .38), (-c, 0, s, .885), (0, 0, 0, 1)))
    m = POLSTER(); leuchten(m, [(1, 0), (st+12, 0), (st+14, 1.0), (t.N, .55)], '#ffae00')
    P = [Vector(p) for p in KABEL]; dot = kugel(.034, KABEL[0], mat('punkt', '#fff3a0', leucht=7.), sub=3); cu = A[1].data.splines[0].bezier_points; from mathutils.geometry import interpolate_bezier as ib; bpy.context.view_layer.update(); W = []
    for i in range(len(cu)-1): W += ib(cu[i].co, cu[i].handle_right, cu[i+1].handle_left, cu[i+1].co, 30)
    l = np.concatenate([[0], np.cumsum([(b-a).length for a, b in zip(W, W[1:])])]); l /= l[-1]
    for f in range(st-1, t.N+1): u = min(1, max(0, (f-st+1)/14)); dot.location = W[min(len(W)-1, int(np.searchsorted(l, u)))]; dot.keyframe_insert('location', frame=f)
    sichtbar(dot, st, st+15)
    kamera([(1, (1.83, -.275, .60), (1.905, -.02, .34)), (r, (1.86, -.225, .545), (1.905, -.02, .34)), (r+8, (1.87, -.26, .56), (1.91, -.02, .34)), (st-1, (1.35, -6.6, 2.0), (2.20, .1, .62)), (st+9, (1.10, -5.0, 1.8), (2.28, .28, .70)), (t.N, (.95, -2.7, 1.45), (2.26, .34, .66))], 60)
def key_wert(k, paare):
    for f, v in paare: k.value = v; k.keyframe_insert('value', frame=f)
def sim_schlaff(): B = sim_auf(); a = math.radians(25); return tuch('schlaff', np.array(B[60], 'f8'), 130, [(0, .3), (5, .15), (22, .015), (130, .004)], grav=[(0, .02), (16, .06), (130, .06)], pull=(math.cos(a), 0, -math.sin(a)), damp=.30, fr=.10, form=[(.0, .93), (.80, .99), (1.60, .87), (1.68, 1.0), (1.76, 1.08), (1.85, 1.10), (1.95, 1.06), (2.03, .95), (1.95, .82)], selbst=.05)
def _kopie(o):
    """evaluated copy of a posed garment"""
    import bpy; d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); q = bpy.data.objects.new('kopie', me); bpy.context.scene.collection.objects.link(q); q.matrix_world = o.matrix_world.copy(); return q
def s13(t):
    import bpy, motion as Mo; from actors import eyes; from mathutils import Matrix, Vector
    import actors; h = mensch('jonas', 'drinnen', pose='sitzt'); actors.place(h, (0, 0, .42, 0, 'sit')); bpy.context.view_layer.update(); e = eyes(h); studio(s=.8, mitte=(0, -.2, e[2]-.3)); sim_schlaff(); W = 'upperarm01.R'; bpy.context.view_layer.update(); B = h.rig.pose.bones; nm = next((n for n in (W, 'shoulder01.R') if n in B), None); sh = h.rig.matrix_world @ B[nm].head; print('Schulter', tuple(round(q, 3) for q in sh), 'Augen', tuple(round(q, 3) for q in e), 'sitz', getattr(h, 'seat', None))
    hu, vo = t.wort('hupst'), t.wort('vorbei'); a = math.radians(25); c, s = math.cos(a), math.sin(a); nab = Vector((0, sh[1]-.50, sh[2]-.13)); O = rad_offen([(1, 152)]); O[-3].hide_render = True; ms = [(1, 84), (hu, 96), (t.N, 128)]; S = sack('schlaff', ms); L = [loch('schlaff', ms, k, t.N) for k in (0, 1)]; g = gruppe(O+[S]+[q[0] for q in L]); R = Matrix(((0, -1, 0), (s, 0, c), (-c, 0, s))); M4 = R.to_4x4(); M4.translation = nab-R @ Vector((0, 0, .10)); g.matrix_world = M4
    Mo.idle(h, 0, t.N, seed=4, blinks=False, amount=.7); fl = dict(space='sh', dir=(-.42, -.62, .66), palm=(-.05, -.88, -.46), pole=(.75, .35, -1), **__import__('_poses')._h((8, 9, 11, 14), (4, 6, 8), 0, (1, 1, .8), 2.)); z = nab-Vector(sh); at = lambda d: (-(z[0]-0)*1.0-.0 if False else -abs(z[0]), z[1]+d*c, z[2]+d*s-.02)
    kor = Vector((0, 0, 0))
    def pose(q, tief=.035):
        def arm(d): v = Vector(at(d))+q; return dict(fl, at=tuple(v))
        Mo.clear(h, 'pose'); Mo.set_pose(h, 'zeigt', 0, arm_R=arm(.21)); Mo.set_pose(h, 'zeigt', max(2, hu-14), blend=9, arm_R=arm(.13)); Mo.set_pose(h, 'zeigt', hu-1, blend=3, arm_R=arm(tief)); Mo.set_pose(h, 'zeigt', hu+9, blend=5, arm_R=arm(.060)); Mo.set_pose(h, 'zeigt', vo-1, blend=3, arm_R=arm(.054))
    for _ in range(3):        # the pose data scale with the body: measure the palm and correct it onto the pad
        pose(kor); alt = kor; bpy.context.scene.frame_set(hu+6); bpy.context.view_layer.update(); P_ = lambda n: h.rig.matrix_world @ B[n].head; hd = (P_('wrist.R')+P_('finger3-1.R'))*.5; soll = nab+Vector((0, c, s))*.035; d = soll-hd; print('Hand daneben', tuple(round(x, 3) for x in d)); kor = kor+Vector((-d[0], d[1], d[2]))
    pose(alt, .056)        # measured with .035, pressed only as far as the cloth allows
    Mo.emotion(h, 'geschockt', 0, strength=.7); Mo.emotion(h, 'misstrauisch', max(2, hu-12)); Mo.emotion(h, 'genervt', vo+2); Mo.look(h, tuple(nab), 0, head=.6); Mo.look(h, (1.16, -.42, e[2]+.36), vo+3, head=.62); gesichtslicht(e, 1.)
    A = anker('schlaff', ms, *LOCH[0], t.N); p, n = Vector(A[vo-1][1]), Vector(A[vo-1][2]); strahl(M4 @ p, R @ n, vo, t.N, .26, .014, .055, 9, [(0, .5), (3, 1.2), (8, .8), (13, .15), (17, .0)], '#f2fbff')
    rng = random.Random(3); st = mat('flocke', '#ffffff', .9)
    for k in range(20): o = kugel(rng.uniform(.0014, .0030), (0, 0, 0), st, (1, 1, .5), 1); p = (rng.uniform(-.45, .45), rng.uniform(-.75, .15), e[2]+rng.uniform(-.45, .35)); key(o, 'location', [(1, p), (t.N, (p[0]+rng.uniform(-.04, .04), p[1]+rng.uniform(-.03, .03), p[2]-rng.uniform(.05, .14)))], 'linear')
    si = sitz(0, 0); si.rotation_euler = (0, 0, PI/2); si.location = (0, .03, .49)
    kamera([(1, (1.42, -.24, e[2]+.50), (0, -.255, e[2]-.20)), (hu, (1.36, -.24, e[2]+.46), (0, -.255, e[2]-.20)), (t.N, (1.28, -.34, e[2]+.42), (0, -.235, e[2]-.19))], 47)
_C = r'''/*C
// cloth for the airbag: small step XPBD, unit dm, z = towards the driver
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef double R;
static R kl(R a,R lo,R hi){return a<lo?lo:a>hi?hi:a;}
// lathe collider: polyline (r,z); pushes points to the +side (front) by thickness
static void linie(R*x,const R*P,int n,R th,R fr,const R*pv){
  R r=hypot(x[0],x[1]); R best=1e9,br=0,bz=0,nr=0,nz=0;
  for(int i=0;i<n-1;i++){R ax=P[2*i],az=P[2*i+1],bx=P[2*i+2]-ax,bz2=P[2*i+3]-az;R L=bx*bx+bz2*bz2;R t=kl(((r-ax)*bx+(x[2]-az)*bz2)/L,0,1);R cr=ax+t*bx,cz=az+t*bz2;R d=hypot(r-cr,x[2]-cz);
    if(d<best){best=d;br=cr;bz=cz;R l=sqrt(L);nr=-bz2/l;nz=bx/l;}}
  R s=(r-br)*nr+(x[2]-bz)*nz; if(best>.35&&s<0)return; R pen=th-(s>=0?best:-best); if(pen<=0)return; 
  R dr,dz; if(best>1e-6){R q=(s>=0?1:-1)/best;dr=(r-br)*q;dz=(x[2]-bz)*q;}else{dr=nr;dz=nz;}
  R c=r>1e-9?x[0]/r:1,si=r>1e-9?x[1]/r:0; x[0]+=dr*pen*c;x[1]+=dr*pen*si;x[2]+=dz*pen;
  for(int k=0;k<3;k++)x[k]-=(x[k]-pv[k])*fr;
}
void lauf(int n,int nf,const int*F,int ne,const int*E,const R*L,int nb,const int*B,const R*LB,const R*w,R*X,int N,int sub,
  const R*druck,const R*grav,const R*pull,R dehn,R stauch,R bieg,R damp,int nl,const R*P,R fr,int nk,const R*K,int nz,const int*Zi,const R*Zl,const R*Ziel,const R*zug,R selbst,float*out){
  R*x=malloc(sizeof(R)*3*n),*v=calloc(3*n,sizeof(R)),*p=malloc(sizeof(R)*3*n),*f=malloc(sizeof(R)*3*n);memcpy(x,X,sizeof(R)*3*n);
  R dt=1./sub; int HS=1<<16; int*head=malloc(4*HS),*nx=malloc(4*n);
  for(int fi=0;fi<N;fi++){ for(int s=0;s<sub;s++){
    R u=(s+1.)/sub; int f1=fi+1<N?fi+1:fi; R pr=druck[fi]*(1-u)+druck[f1]*u, g=grav[fi]*(1-u)+grav[f1]*u;
    memset(f,0,sizeof(R)*3*n);
    for(int t=0;t<nf;t++){int a=F[3*t],b=F[3*t+1],c=F[3*t+2];R e[3],h[3],q[3];for(int k=0;k<3;k++){e[k]=x[3*b+k]-x[3*a+k];h[k]=x[3*c+k]-x[3*a+k];}
      q[0]=e[1]*h[2]-e[2]*h[1];q[1]=e[2]*h[0]-e[0]*h[2];q[2]=e[0]*h[1]-e[1]*h[0];for(int k=0;k<3;k++){R z=q[k]*pr/6;f[3*a+k]+=z;f[3*b+k]+=z;f[3*c+k]+=z;}}
    for(int i=0;i<n;i++)for(int k=0;k<3;k++){ if(w[i]==0){p[3*i+k]=x[3*i+k];continue;} R G=(k==0?pull[3*fi]:k==1?pull[3*fi+1]:pull[3*fi+2])*g; v[3*i+k]=(v[3*i+k]+dt*(f[3*i+k]*w[i]+G))*exp(-damp*dt); p[3*i+k]=x[3*i+k]+dt*v[3*i+k];}
    for(int e=0;e<ne;e++){int a=E[2*e],b=E[2*e+1];R d[3],l=0;for(int k=0;k<3;k++){d[k]=p[3*a+k]-p[3*b+k];l+=d[k]*d[k];}l=sqrt(l)+1e-12;R C=l-L[e];R W=w[a]+w[b];if(W==0)continue;R al=(C>0?dehn:stauch)/(dt*dt);R la=C/(W+al)/l;for(int k=0;k<3;k++){p[3*a+k]-=w[a]*la*d[k];p[3*b+k]+=w[b]*la*d[k];}}
    for(int e=0;e<nb;e++){int a=B[2*e],b=B[2*e+1];R d[3],l=0;for(int k=0;k<3;k++){d[k]=p[3*a+k]-p[3*b+k];l+=d[k]*d[k];}l=sqrt(l)+1e-12;R C=l-LB[e];if(C>0)continue;R W=w[a]+w[b];if(W==0)continue;R la=C/(W+bieg/(dt*dt))/l;for(int k=0;k<3;k++){p[3*a+k]-=w[a]*la*d[k];p[3*b+k]+=w[b]*la*d[k];}}
    for(int e=0;e<nz;e++){int a=Zi[e];R d[3]={p[3*a],p[3*a+1],p[3*a+2]-.4};R l=sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);if(l>Zl[e])for(int k=0;k<3;k++)p[3*a+k]-=d[k]*(1-Zl[e]/l)*.5;}
    if(zug[fi]>0){R q=zug[fi];for(int i=0;i<n;i++)if(w[i]>0)for(int k=0;k<3;k++)p[3*i+k]+=q*(Ziel[3*i+k]-p[3*i+k]);}
    if(selbst>0&&s%2==0){ for(int i=0;i<HS;i++)head[i]=-1; R c=selbst;
      #define HASH(a,b,q) (((a)*73856093^(b)*19349663^(q)*83492791)&(HS-1))
      for(int i=0;i<n;i++){int h=HASH((int)floor(p[3*i]/c),(int)floor(p[3*i+1]/c),(int)floor(p[3*i+2]/c));nx[i]=head[h];head[h]=i;}
      for(int i=0;i<n;i++){int a=(int)floor(p[3*i]/c),b=(int)floor(p[3*i+1]/c),q=(int)floor(p[3*i+2]/c);for(int A=-1;A<2;A++)for(int Q=-1;Q<2;Q++)for(int Z=-1;Z<2;Z++)for(int j=head[HASH(a+A,b+Q,q+Z)];j>=0;j=nx[j])if(j>i){R d[3],l=0;for(int k=0;k<3;k++){d[k]=p[3*i+k]-p[3*j+k];l+=d[k]*d[k];}if(l>=c*c||l<1e-12)continue;l=sqrt(l);R W=w[i]+w[j];if(W==0)continue;R la=.5*(c-l)/W/l;for(int k=0;k<3;k++){p[3*i+k]+=w[i]*la*d[k];p[3*j+k]-=w[j]*la*d[k];}}}}
    for(int i=0;i<n;i++)if(w[i]>0){ if(nl)linie(p+3*i,P,nl,.03,fr,x+3*i);
      for(int k=0;k<nk;k++){const R*a=K+(fi*nk+k)*4,*b=K+(f1*nk+k)*4;R c[3],d[3],l=0;for(int q=0;q<3;q++){c[q]=a[q]*(1-u)+b[q]*u;d[q]=p[3*i+q]-c[q];l+=d[q]*d[q];}R r=a[3]*(1-u)+b[3]*u+.03;if(l<r*r&&l>1e-12){l=sqrt(l);for(int q=0;q<3;q++){p[3*i+q]+=d[q]*(r-l)/l;p[3*i+q]-=(p[3*i+q]-x[3*i+q]-(b[q]-a[q])*dt)*.3;}}}}
    for(int i=0;i<3*n;i++){v[i]=(p[i]-x[i])/dt; x[i]=p[i];}
    for(int i=0;i<n;i++){R q=hypot(hypot(v[3*i],v[3*i+1]),v[3*i+2]);if(q>2.5)for(int k=0;k<3;k++)v[3*i+k]*=2.5/q;}
  } for(int i=0;i<3*n;i++)out[fi*3*n+i]=(float)x[i]; }
  free(x);free(v);free(p);free(f);free(head);free(nx);
}
C*/'''
