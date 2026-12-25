"""Airbag short. Module frame (metres): z = towards the driver, -x = 12 o'clock, can bottom at z = 0, pad at z = .09, rim centre at z = .095.
The bag is a real cloth simulation (own small XPBD solver in C, below), baked to PC2 files in cache/ and replayed with a keyed time."""
from kern import *
import kern, math, random, ctypes, subprocess, struct
import numpy as np
CA = kern.W+'/airbag-dreissig-millisekunden'; os.makedirs(CA, exist_ok=True); PI = math.pi
# ================================================================= cloth
SOLVER = 3         # raise after a change of the solver: old bakes are ignored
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
RADFORM = [(.42, .24), (.60, .26), (.63, .90), (.80, .99), (1.60, .87), (1.68, 1.0), (1.76, 1.08), (1.85, 1.10), (1.95, 1.06), (2.0, .95), (1.98, .84)]
def tuch(name, start, N, druck, sub=60, grav=((0, 0),), pull=(0, 0, -1), dehn=1e-7, stauch=.1, bieg=.1, damp=.15, fr=.02, kugeln=None, selbst=0., masse=.01, form=RADFORM, vor=0):
    """runs or loads one simulation: float32 array frames x verts x 3 (dm)"""
    p = f'{CA}/sim{SOLVER}_{name}.npy'
    if os.path.exists(p): return np.load(p, mmap_mode='r')
    X, F, S = sacknetz(); n = len(X); rng = np.random.default_rng(5); ed = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); ed = ed[rng.permutation(len(ed))].astype('i4'); M_ = {}
    for t in F:
        for i in range(3): M_.setdefault(tuple(sorted((int(t[i]), int(t[(i+1) % 3])))), []).append(int(t[(i+2) % 3]))
    bp = np.array([v for v in M_.values() if len(v) == 2], 'i4'); L = lambda e: np.hypot(*(X[e[:, 0]]-X[e[:, 1]]).T); h = L(ed).mean(); lb = L(bp); lb = np.where(lb < h*1.2, h*1.6, lb); w = np.where((S < 0) & (np.hypot(*X.T) < .62), 0., 1/masse)
    ip = lambda a: np.interp(np.arange(N), *zip(*a)); K = np.zeros((N, 0, 4)) if kugeln is None else kugeln; Q = [np.array(a, 'f8') for a in (L(ed), lb, w, start, ip(druck), ip(grav), np.tile(np.array(pull, float), (N, 1)), form, K)]; o = np.empty((N, n, 3), 'f4'); c = lambda a: a.ctypes.data_as(ctypes.c_void_p); d = ctypes.c_double; t0 = time.time()
    _lib().lauf(n, len(F), c(F), len(ed), c(ed), c(Q[0]), len(bp), c(bp), c(Q[1]), c(Q[2]), c(Q[3]), N, sub, c(Q[4]), c(Q[5]), c(Q[6]), d(dehn), d(stauch), d(bieg), d(damp), len(form), c(Q[7]), d(fr), K.shape[1], c(Q[8]), d(selbst), c(o)); print(f'Tuch {name}: {time.time()-t0:.1f} s, r {np.hypot(o[-1, :, 0], o[-1, :, 1]).max():.2f} z {o[-1, :, 2].max():.2f}', flush=True)
    np.save(p[:-4]+f'.{os.getpid()}.npy', o); os.replace(p[:-4]+f'.{os.getpid()}.npy', p); return np.load(p, mmap_mode='r')
def sim_auf(): X, F, S = sacknetz(); return tuch('auf', gefaltet(X, S), 70, [(0, .5), (10, 1.2), (34, 1.2), (40, .8)])
LOCH = [(2.12, a) for a in (PI-.62, PI+.62)]        # vents in the back sheet: flat radius (dm), angle; pi = 12 o'clock
def stoff(name='sackstoff', farbe='#f4f5f7', alpha=1.):
    """woven nylon: weave + soft crumple from the flat position (uv), stitched seam rings"""
    import bpy
    m = mat(name, farbe, .62, sss=0); nt = m.node_tree; N = nt.nodes; L = nt.links.new; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); p.inputs['Sheen Weight'].default_value = .25; p.inputs['Alpha'].default_value = alpha
    uv = N.new('ShaderNodeUVMap'); ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L(uv.outputs[0], ln.inputs[0]); r = ln.outputs['Value']
    def band(r0, b): a = N.new('ShaderNodeMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = r0; L(r, a.inputs[0]); c = N.new('ShaderNodeMath'); c.operation = 'ABSOLUTE'; L(a.outputs[0], c.inputs[0]); d = N.new('ShaderNodeMath'); d.operation = 'LESS_THAN'; d.inputs[1].default_value = b; L(c.outputs[0], d.inputs[0]); return d.outputs[0]
    su = None
    for r0, b in ((3.30, .018), (3.38, .018), (1.02, .018), (1.10, .018)):
        x = band(r0, b)
        if su is None: su = x
        else: q = N.new('ShaderNodeMath'); q.operation = 'MAXIMUM'; L(su, q.inputs[0]); L(x, q.inputs[1]); su = q.outputs[0]
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb(farbe), 1); mx.inputs[7].default_value = (*rgb('#9fb0c4'), 1); L(su, mx.inputs[0]); L(mx.outputs[2], p.inputs['Base Color'])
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
        t = np.interp(f, *zip(*zeit)); i = int(min(len(B)-2, max(0, math.floor(t)))); u = min(1, max(0, t-i)); P = (B[i][ring]*(1-u)+B[i+1][ring]*u)*.1; c = P.mean(0); q = P-c; n = np.linalg.svd(q)[2][2]; w = np.cross(q, np.roll(q, -3, 0)).sum(0); n = n*(-1 if n @ w > 0 else 1); o.append((f, c, n))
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
        L.append([(.1700*math.cos(a+w), .1700*math.sin(a+w), .095+h) for w, h in ((-.008, -.0035), (0, 0), (.008, .0035))])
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
def paketlinie(auf=0.):
    """centre line of the folded bag from the clamped mouth to the middle of the front sheet; auf 0..1 lifts the lower folds"""
    P = [(47, 27.5), (50.5, 29), (52, 33), (53, 38), (55+6*auf, 43+1*auf)]; n = 8; z0, z1 = 47., 87.; rng = random.Random(8); Z = [z0+(z1-z0)*i/(n-1) for i in range(n)]
    if auf: d = np.array([0]+[q for q in (1.9, 1.7, 1.35, .95, .6, .45, .35)]); d = d*(1-auf)*0+d; c = np.cumsum(d); Z = [z0+3*auf+(z1+7*auf-z0-3*auf)*x/c[-1] for x in c]
    for i in range(n):
        out = i % 2 == 0; a, b = (66.5, 9.) if i else (62, 9.); a, b = (a, b) if out is False else (b, a)
        # layer runs from r=b to r=a: even layers inwards
        r0, r1 = (66.5, 9.) if i % 2 == 0 else (9., 66.5); r1 = 0 if i == n-1 else r1; r0 += rng.uniform(-1.5, 1.); R = np.linspace(r0, r1, 14); w = 1.+2.2*auf*(i < 5); ph = rng.uniform(0, 6)
        P += [(r, Z[i]+w*.45*math.sin(r*.17+ph)*math.sin(PI*k/13)+(.0 if i < n-1 else 0)) for k, r in enumerate(R)]
        if i < n-1: q = (Z[i+1]-Z[i])/2; s = -1 if i % 2 == 0 else 1; P += [(R[-1]+s*min(q, 3.4)*math.sin(PI*t), Z[i]+q-q*math.cos(PI*t)) for t in (.2, .4, .6, .8)]
    return P
# last layer index n-1 = 7 is odd: it would run outwards, so the packet uses its mirrored order (see _paket)
def _paket(auf=0.):
    P = [(47, 27.5), (50.5, 29), (52, 33), (52.5, 38), (47, 45.6+auf)]; n = 7; rng = random.Random(8); z0, z1 = 47.5, 87.; w = np.array([0, 2.2, 1.9, 1.3, .8, .55, .45] if auf else [0]+[1]*6, float); w = (w*auf+np.array([0]+[1.]*6)*(1-auf)); c = np.cumsum(w); Z = z0+4.5*auf+(z1+6*auf-z0-4.5*auf)*c/c[-1]
    P += [(30, Z[0]+.3), (12, Z[0])]; q = (Z[1]-Z[0])/2; r_in, r_out = 9., 66.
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
    r = N.new('ShaderNodeValToRGB'); E = r.color_ramp.elements; E[0].color = (*rgb('#ff4a08'), 1); E[1].color = (*rgb('#ffd45a'), 1); E[0].position = .38; E[1].position = .62; L(nz.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Emission Color']); h = N.new('ShaderNodeValue'); h.name = 'hitze'; h.outputs[0].default_value = 3.4; k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L(d.outputs[0], k.inputs[0]); L(h.outputs[0], k.inputs[1]); L(k.outputs[0], p.inputs['Emission Strength']); return m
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
def hand_auf(loc, dir=(-1, .25, 0), hoch=.034, curl=None, sleeve='#2f6f78', kipp=0.):
    """man's right hand resting with the heel and palm on a horizontal surface; loc = point under the palm. Returns group"""
    import bpy, props_hand; vor = set(bpy.data.objects); d = np.array(dir, float); d /= np.linalg.norm(d); w = np.array(loc)-d*.062+np.array((0, 0, hoch)); h = props_hand.hand({}, tuple(w), tuple(d+np.array((0, 0, -.12+kipp))), (0, 0, -1), who='mann', sleeve=sleeve, curl=curl or {1: (.35*57, 8, 10, 8), 2: (3, 10, 14, 8), 3: (0, 9, 13, 8), 4: (-3, 10, 14, 9), 5: (-8, 12, 16, 10)}, skin_kw=dict(res=1024))
    neu = [o for o in bpy.data.objects if o not in vor and o.parent is None and o.type in ('MESH', 'ARMATURE', 'CURVES', 'CURVE')]; return gruppe(neu, name='hand')
# ================================================================= shots
def s1(t):
    studio(s=.30, mitte=(0, 0, .09), key=1.); O = kranz()+speichen()+nabe()+saeule(); p = [polster()]+hupe_zeichen(); d = t.wort('drückst')+2; P = gruppe(p); H = hand_auf((.018, .004, .0955), (-1, .22, 0)); H2 = gruppe([H]); G = gruppe(O+[P, H2])
    key(H2, 'location', [(1, (.004, -.004, .036)), (d-1, (0, 0, .001)), (d+1, (0, 0, -.0045)), (t.wort('Hupe'), (0, 0, -.0045)), (t.N, (0, 0, -.003))], 'rein'); key(P, 'location', [(1, (0, 0, 0)), (d-1, (0, 0, 0)), (d+1, (0, 0, -.005)), (t.N, (0, 0, -.004))], 'raus')
    kamera([(1, (.26, -.33, .46), (.012, 0, .10)), (d, (.24, -.30, .43), (.012, 0, .10)), (t.N, (.20, -.27, .37), (.01, 0, .10))], 50)
def s2(t):
    studio(s=.16, mitte=(0, 0, .03), key=1.05); D = dose(); Gh = gehaeuse(); hin = alle(D)+alle(Gh)+[paket()]+kabel(); vor = alle(dose(True))+alle(gehaeuse(True))+[paket(True)]; V = gruppe(vor); u = t.wort('unter'); e = t.wort('Treibsatz')
    H = hand_auf((.010, .047, .0955), (-1, .10, 0))
    key(V, 'location', [(1, (0, 0, 0)), (u, (0, 0, 0)), (u+9, (-.10, -.20, -.10))], 'rein'); key(V, 'rotation_euler', [(1, (0, 0, 0)), (u, (0, 0, 0)), (u+9, (.5, -.2, -1.1))], 'rein'); sichtbar_gruppe(vor, 0, u+10)
    m = tablettenstoff(); fwert(m, 'front', [(1, 0), (e, 0), (e+7, 34), (t.N, 34)]); fwert(m, 'hitze', [(1, 0), (e, 0), (e+6, 1.6), (e+12, .7), (t.N, 1.1)])
    kamera([(1, (.16, -.42, .33), (.005, 0, .09)), (u+8, (.05, -.44, .13), (0, 0, .045)), (t.N, (-.02, -.33, .07), (0, 0, .032))], 58)
def sichtbar_gruppe(obs, f0, f1):
    for o in obs: sichtbar(o, f0, f1)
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
  const R*druck,const R*grav,const R*pull,R dehn,R stauch,R bieg,R damp,int nl,const R*P,R fr,int nk,const R*K/*N*nk*5: x y z r id(1=)*/,R selbst,float*out){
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
