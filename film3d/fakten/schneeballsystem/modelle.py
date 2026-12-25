"""models of the pyramid scheme short: painted wooden pawns as swarms, cut-open tower with coin pipes, globe"""
from kern import *
import kern, math, random, os
import bpy
from mathutils import Vector, Matrix, Euler
A = lambda q: np.array(q, float); PI = math.pi; DA = os.path.dirname(os.path.abspath(__file__))
ez = lambda f, a, b: (lambda u: u*u*(3-2*u))(np.clip((np.asarray(f, float)-a)/np.maximum(1e-6, np.asarray(b, float)-a), 0, 1))
lin = lambda f, a, b: np.clip((np.asarray(f, float)-a)/np.maximum(1e-6, b-a), 0, 1)
FARBE = dict(rot='#e3131b', blau='#1565e0', gelb='#ffbf0a', gruen='#12a645', orange='#ff7a08', hell='#ffb01c')
def takt(fn):
    """fn(frame) is called on every frame change"""
    import bpy
    def h(sc, *_): fn(sc.frame_current)
    bpy.app.handlers.frame_change_pre.append(h); fn(1)
def anfang():
    import bpy
    bpy.app.handlers.frame_change_pre.clear()
    def tief(sc, *_): sc.cycles.transparent_max_bounces = 40
    bpy.app.handlers.frame_change_pre.append(tief)
# ---------------------------------------------------------------- materials
def lackholz(name, f):
    """painted wood: clear coat, faint brush lines"""
    import bpy
    if 'lh'+name in kern._M: return kern._M['lh'+name]
    m = mat('lh'+name, f, .30, lack=.9); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (7, 7, 45); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.; nz.inputs['Detail'].default_value = 3
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .16; b.inputs['Distance'].default_value = .02; L = nt.links.new; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], nz.inputs[0]); L(nz.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def holz(name, hell, dunkel, skala=3., streck=(1, 9, 9), rau=.42, lack=.25):
    """light wood with stretched grain"""
    if 'ho'+name in kern._M: return kern._M['ho'+name]
    m = mat('ho'+name, hell, rau, lack=lack); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); N = nt.nodes.new; L = nt.links.new; tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = tuple(skala*q for q in streck); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1; nz.inputs['Detail'].default_value = 6; nz.inputs['Distortion'].default_value = .6
    r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = (*rgb(dunkel), 1); r.color_ramp.elements[1].color = (*rgb(hell), 1); L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], nz.inputs[0]); L(nz.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .12; b.inputs['Distance'].default_value = .02; L(nz.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def klarglas(name='klar', farbe='#d6f3ff', kraft=.55, mitte=.10):
    """cheap clear glass: transparent, edges and reflections visible"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; o = N('ShaderNodeOutputMaterial'); t = N('ShaderNodeBsdfTransparent'); g = N('ShaderNodeBsdfPrincipled'); g.inputs['Base Color'].default_value = (*rgb(farbe), 1); g.inputs['Roughness'].default_value = .16; g.inputs['Coat Weight'].default_value = 1.; g.inputs['Emission Color'].default_value = (*rgb(farbe), 1); g.inputs['Emission Strength'].default_value = .12
    w = N('ShaderNodeLayerWeight'); w.inputs[0].default_value = .5; pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.6; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = kraft; mu.inputs[2].default_value = mitte; mu.use_clamp = True; mx = N('ShaderNodeMixShader')
    L(w.outputs['Facing'], pw.inputs[0]); L(pw.outputs[0], mu.inputs[0]); L(mu.outputs[0], mx.inputs[0]); L(t.outputs[0], mx.inputs[1]); L(g.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); kern._M[name] = m; return m
GOLD = lambda: mat('gold', '#ffb81c', .20, 1.)
# ---------------------------------------------------------------- pawn, coin
PROFIL = [(0, 0), (.245, 0), (.272, .022), (.278, .05), (.270, .078), (.232, .105), (.205, .150), (.165, .250), (.128, .370), (.104, .500), (.098, .560), (.145, .580), (.168, .602), (.168, .618), (.145, .640), (.098, .660), (0, .67)]
def weg(o): import bpy; bpy.data.objects.remove(o)
def vereint(obs, name):
    """one mesh out of several (modifiers applied, transforms baked)"""
    import bpy, bmesh; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); b = bmesh.new(); M_ = []; out = bpy.data.meshes.new(name)
    for o in obs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); k = len(M_)
        for q in o.data.materials: M_.append(q)
        me.polygons.foreach_set('material_index', [p.material_index+k for p in me.polygons]); b.from_mesh(me); bpy.data.meshes.remove(me)
    b.to_mesh(out); b.free(); [out.materials.append(q) for q in M_]; out.polygons.foreach_set('use_smooth', [True]*len(out.polygons)); [weg(o) for o in obs]; o = bpy.data.objects.new(name, out); bpy.context.scene.collection.objects.link(o); return o
def figur(farbe='rot', fein=True, m=None, augen=True):
    """pawn, 1 high, foot radius .28, looks to -y"""
    m = m or lackholz(farbe, FARBE[farbe]); P = [dreh(PROFIL, m, 64 if fein else 20, 'k'), kugel(.192, (0, 0, .808), m, sub=4 if fein else 2, name='kopf')]
    if augen:
        s = mat('auge', '#0b0c10', .12, lack=1.); w = mat('glanz', '#ffffff', .3, leucht=.9)
        for x in (-1, 1):
            e = kugel(.040, (x*.068, -.176, .826), s, (1, .42, 1.32), 3 if fein else 1); e.rotation_euler = (0, 0, x*.38); P.append(e)
            if fein: P.append(kugel(.0125, (x*.068+.012, -.1945, .846), w, (1, .5, 1), 2))
    return vereint(P, 'figur_'+farbe)
def muenze(fein=True):
    """coin, radius 1, thickness .24, only a raised rim and a plain step, lies flat"""
    o = dreh([(0, -.075), (.70, -.075), (.74, -.10), (.80, -.10), (.84, -.12), (.97, -.12), (1, -.09), (1, .09), (.97, .12), (.84, .12), (.80, .10), (.74, .10), (.70, .075), (0, .075)], GOLD(), 40 if fein else 20, 'mz'); return vereint([o], 'muenze')
def schwarm(proto, n, fn, name='schwarm'):
    """n instances of proto; fn(frame) -> (P [n,3], S scalar | [n] | [n,3], R euler [n,3] or yaw [n]); scale 0 = not there"""
    import bpy; proto.location = (0, 0, 0); proto.hide_render = True; me = bpy.data.meshes.new(name); me.vertices.add(n); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    me.attributes.new('sk', 'FLOAT_VECTOR', 'POINT'); me.attributes.new('dr', 'FLOAT_VECTOR', 'POINT'); me.attributes.new('an', 'BOOLEAN', 'POINT')
    g = bpy.data.node_groups.new(name, 'GeometryNodeTree'); g.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); N = g.nodes.new; L = g.links.new
    i, u = N('NodeGroupInput'), N('NodeGroupOutput'); ip = N('GeometryNodeInstanceOnPoints'); oi = N('GeometryNodeObjectInfo'); oi.inputs['Object'].default_value = proto; oi.inputs['As Instance'].default_value = True
    def at(nm, ty): q = N('GeometryNodeInputNamedAttribute'); q.data_type = ty; q.inputs[0].default_value = nm; return q.outputs[0]
    L(i.outputs[0], ip.inputs['Points']); L(oi.outputs['Geometry'], ip.inputs['Instance']); L(at('sk', 'FLOAT_VECTOR'), ip.inputs['Scale']); L(at('dr', 'FLOAT_VECTOR'), ip.inputs['Rotation']); L(at('an', 'BOOLEAN'), ip.inputs['Selection']); L(ip.outputs[0], u.inputs[0]); o.modifiers.new('gn', 'NODES').node_group = g
    def setz(f):
        P, S, R = fn(f); P = np.broadcast_to(np.asarray(P, 'f4'), (n, 3)); S = np.asarray(S, 'f4'); S = np.broadcast_to(S if S.ndim == 2 else np.broadcast_to(S, (n,))[:, None], (n, 3)); R = np.asarray(R, 'f4')
        if R.ndim < 2: y = np.broadcast_to(R, (n,)); R = np.stack([0*y, 0*y, y], 1)
        me.vertices.foreach_set('co', np.ascontiguousarray(P).ravel()); me.attributes['sk'].data.foreach_set('vector', np.ascontiguousarray(S).ravel()); me.attributes['dr'].data.foreach_set('vector', np.ascontiguousarray(R).ravel()); me.attributes['an'].data.foreach_set('value', (np.abs(S).min(1) > 1e-5)); me.update()
    takt(setz); return o
def euler(X, Y, Z):
    """euler angles of frames given by their axes [n,3]"""
    return np.stack([np.arctan2(Y[:, 2], Z[:, 2]), np.arcsin(np.clip(-X[:, 2], -1, 1)), np.arctan2(X[:, 1], X[:, 0])], 1)
def quer(Q):
    """quaternions [n,4] wxyz -> euler"""
    w, x, y, z = Q.T; return np.stack([np.arctan2(2*(y*z+w*x), 1-2*(x*x+y*y)), np.arcsin(np.clip(2*(w*y-x*z), -1, 1)), np.arctan2(2*(x*y+w*z), 1-2*(y*y+z*z))], 1)
def hops(f, a, d=7, h=1.):
    """jump up from nothing: scale and height at frame f for start frames a"""
    u = lin(f, a, a+d); s = np.where(u <= 0, 0, np.minimum(1, u*2.2)); q = np.clip((f-a-d)/5., 0, 1); return s*(1+.0*u), 4*h*u*(1-u), 1-.22*np.sin(q*PI)*(1-q)*(u >= 1)
# ---------------------------------------------------------------- tower: four drums, back half, open to the front (-y)
RT = [1.24, .85, .54, .30]; ZT = [0, .50, .98, 1.42, 1.80]; BAND = ['gruen', 'gelb', 'blau', 'rot']; SEK = 6; OBEN = ZT[-1]
def sektor(prof, stoffe, schnittstoff, a0, a1, n, name):
    """closed profile [(r, z)..] swept from a0 to a1; stoffe = material index per profile edge"""
    k = len(prof); W_ = np.linspace(a0, a1, n+1); v = [(r*math.cos(a), r*math.sin(a), z) for a in W_ for r, z in prof]; f = []; mi = []
    for i in range(n):
        for j in range(k): q = (j+1) % k; f.append((i*k+j, (i+1)*k+j, (i+1)*k+q, i*k+q)); mi.append(stoffe[j])
    o = _mesh0(name, v, f, mi, [tuple(range(k)), tuple(range(n*k+k-1, n*k-1, -1))], len(schnittstoff)-1, schnittstoff); return o
def _mesh0(name, v, f, mi, caps, ci, mats):
    import bpy, bmesh; me = bpy.data.meshes.new(name); me.from_pydata(v, [], f+caps); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', mi+[ci]*len(caps)); b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(35); return o
def turmteile():
    """[(object, tier, 'wand' | 'platte', sector)], all standing"""
    aus = holz('turm', '#f3d6a2', '#dcb173', 2.2, (3.2, 3.2, .7), .4, .4); innen = mat('innen', '#17324f', .55, lack=.2); hirn = holz('stirn', '#fbe6bd', '#e3b877', 5., (1, 1, 5), .55, .1); O = []
    for e in range(4):
        R, z0, z1 = RT[e], ZT[e], ZT[e+1]; band = lackholz(BAND[e], FARBE[BAND[e]]); w = .062; d = .07; mats = [aus, innen, band, hirn]; g = .0
        wand = [(R-w, z0), (R+.006, z0), (R+.022, z0+.010), (R+.022, z0+.052), (R+.010, z0+.066), (R, z0+.072), (R, z1-d), (R-w, z1-d)]; sw = [0, 0, 0, 0, 0, 0, 0, 1]
        pl = [(0, z1-d), (R+.012, z1-d), (R+.030, z1-d+.012), (R+.034, z1-d*.5), (R+.030, z1-.012), (R+.014, z1), (0, z1)]; sp = [1, 2, 2, 2, 2, 0, 0]
        for s in range(SEK):
            a0, a1 = PI*s/SEK+g, PI*(s+1)/SEK-g; O.append((sektor(wand, sw, mats, a0, a1, 16, f'wand{e}{s}'), e, 'wand', s)); O.append((sektor(pl, sp, mats, a0, a1, 16, f'platte{e}{s}'), e, 'platte', s))
    return O
def podest(r=2.5):
    return dreh([(0, -.12), (r-.02, -.12), (r, -.10), (r, -.03), (r-.03, 0), (0, 0)], mat('podest', '#e6eef6', .45, lack=.15), 160, 'podest')
def ringplatz(e, n, r, versatz=0): a = PI*(np.arange(n)+.5+versatz)/n; return np.stack([r*np.cos(a), r*np.sin(a), 0*a+ZT[e+1]], 1)
HO = dict(gruen=.185, gelb=.250, blau=.300, rot=.46)
def turmfiguren():
    """places of all pawns of the back half: 108 green, 18 yellow, 3 blue"""
    return dict(gruen=np.concatenate([ringplatz(0, 32, .925), ringplatz(0, 36, 1.045), ringplatz(0, 40, 1.165)]), gelb=ringplatz(1, 18, .700), blau=ringplatz(2, 3, .425))
def blick(P, seed=1, streu=.35):
    """yaw: pawns look outwards, turned a bit towards the camera"""
    r = np.random.default_rng(seed); a = np.arctan2(P[:, 1], P[:, 0]); aussen = a+PI/2; return np.where(P[:, 0] > 0, 1, -1)*.55*np.abs(np.cos(a))+r.uniform(-streu, streu, len(P))+0*aussen
def rund(P, r=.11, n=10):
    """polyline with rounded corners, evenly sampled"""
    P = [A(p) for p in P]; Q = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        u, w = a-b, c-b; lu, lw = np.linalg.norm(u), np.linalg.norm(w); k = min(r, lu*.48, lw*.48); p0, p1 = b+u/lu*k, b+w/lw*k; Q += [(1-t)**2*p0+2*t*(1-t)*b+t*t*p1 for t in np.linspace(0, 1, n)]
    Q.append(P[-1]); Q = A(Q); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); return Q, s
def rohre():
    """course of the four pipes: green outer inlets -> inside, yellow -> outside next to them"""
    R = []; y = -.012
    for s in (-1, 1):
        R.append(rund([(s*1.045, y-.02, ZT[1]+.10), (s*1.045, y, .19), (s*.0575, y, .19), (s*.0575, y, 1.54), (s*.178, y, 1.70), (s*.178, y, OBEN+.035)])); R.append(rund([(s*.695, y-.02, ZT[2]+.10), (s*.695, y, .70), (s*.172, y, .70), (s*.172, y, 1.50), (s*.262, y, 1.66), (s*.262, y, OBEN+.035)]))
    return R
RR = .050
def rohrnetz(P, r=RR, m=None, name='rohr', n=28):
    Q = P; T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; B = A([0, 1, 0]); N = np.cross(B, T); N /= np.linalg.norm(N, axis=1)[:, None]; B2 = np.cross(T, N); a = np.linspace(0, 2*PI, n, endpoint=False); k = len(Q)
    v = (Q[:, None]+r*(np.cos(a)[None, :, None]*N[:, None]+np.sin(a)[None, :, None]*B2[:, None])).reshape(-1, 3); f = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(k-1) for j in range(n)]; return kern._mesh(name, v, f, m)
def leitungen():
    """glass pipes with brass funnels and collars. Returns courses and objects"""
    g = klarglas('rohrglas', '#e2f8ff', .62, .07); ms = mat('messing_ring', '#e0a83c', .22, 1.); C = rohre(); O = []
    for i, (Q, s) in enumerate(C):
        O.append(rohrnetz(Q, m=g)); x = Q[0]; t = dreh([(RR, -.02), (RR+.012, -.02), (RR+.014, 0), (RR+.046, .045), (RR+.052, .052), (RR+.046, .058), (RR+.036, .052), (RR, .004)], ms, 48, 'trichter', tuple(x)); O.append(t)
        O.append(rohr(RR+.014, RR-.001, .022, tuple(Q[-1]), ms, 'z', 48))
        for z in ((ZT[1]-.035, ZT[2]-.035, ZT[3]-.035) if i % 2 == 0 else (ZT[2]-.035, ZT[3]-.035)):
            for j in np.where((Q[:-1, 2]-z)*(Q[1:, 2]-z) < 0)[0][:3]: u = (z-Q[j, 2])/(Q[j+1, 2]-Q[j, 2]); p = Q[j]+(Q[j+1]-Q[j])*u; O.append(rohr(RR+.013, RR-.001, .088, tuple(p), ms, 'z', 48))
    return C, O
def auf(Q, s, u): return np.stack([np.interp(u, s, Q[:, k]) for k in range(3)], -1)
def haufen(n=130, rm=.262, r=.043, seed=4, frei=.125):
    """coins dropped one by one on the top plate round the red pawn: rest positions and tilts"""
    g = np.random.default_rng(seed); K = 120; H = np.zeros((K, K)); ax = np.linspace(-.36, .36, K); X, Y = np.meshgrid(ax, ax, indexing='ij'); P = []; E = []
    for i in range(n):
        bs = None
        for _ in range(26):
            a = g.uniform(0, 2*PI); q = frei+(rm-frei)*g.random()**.9; x, y = q*math.cos(a), q*math.sin(a)*1.
            if y < -.01: y = -y
            m = (X-x)**2+(Y-y)**2 < (r*.93)**2; z = np.percentile(H[m], 88)+q*.55
            if bs is None or z < bs[0]: bs = (z, x, y, m, q)
        z, x, y, m, q = bs; z = np.percentile(H[m], 88); H[m] = np.maximum(H[m], z+r*.235); P.append((x, y, OBEN+z+r*.125)); d = min(.5, z*2.2); an = math.atan2(y, x); E.append((g.normal(0, .10)-d*math.sin(an)*.5, g.normal(0, .10)+d*math.cos(an)*.5, g.uniform(0, 6)))
    return A(P), A(E)
# ---------------------------------------------------------------- collapse: rigid bodies, computed once
SIM = W+'/schneeballsystem/einsturz10.npz'
def einsturz():
    if not os.path.exists(SIM): os.makedirs(os.path.dirname(SIM), exist_ok=True); subprocess.run([sys.executable, DA+'/einsturz.py'], check=True)
    return np.load(SIM)
def glieder():
    """straight pieces of the pipes for the collapse: (centre, length)"""
    L = []
    for s in (-1, 1):
        for x, z0, z1 in ((1.045, .22, .58), (.0575, .22, .62), (.0575, .66, 1.05), (.0575, 1.09, 1.5), (.172, .74, 1.10), (.172, 1.14, 1.48), (.695, .74, 1.06)): L.append(((s*x, -.012, (z0+z1)/2), z1-z0))
    return L
# ---------------------------------------------------------------- globe, radius 1 (unit), Europe turned to -y by `drehen`
def richtung(lat, lon): la, lo = np.radians(lat), np.radians(lon); return np.stack([np.cos(la)*np.sin(lo), -np.cos(la)*np.cos(lo), np.sin(la)], -1)      # lon 0 looks to -y
def landwert():
    import cv2; g = cv2.imread(DA+'/welt.png', 0).astype('f4')/255; e = cv2.imread(DA+'/europa.png', 0).astype('f4')/255; return g, e
def globus():
    import bpy, cv2; g, e = landwert(); G = cv2.GaussianBlur(g, (0, 0), 3.2); E_ = cv2.GaussianBlur(e, (0, 0), 7)
    def netz(la, lo, bild, la0, la1, lo0, lo1, name, aussparen=False):
        LA, LO = np.meshgrid(la, lo, indexing='ij'); h, w = bild.shape; mx = ((LO-lo0)/(lo1-lo0)*w-.5).astype('f4'); my = ((la1-LA)/(la1-la0)*h-.5).astype('f4'); v = cv2.remap(bild, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); v = np.clip((v-.35)/.3, 0, 1); v = v*v*(3-2*v); V = richtung(LA, LO)*(1+.0075*v[..., None]); a, b = LA.shape
        i = np.arange(a*b).reshape(a, b); F = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
        if aussparen: cl = (LA[:-1, :-1]+LA[1:, 1:]).ravel()/2; cn = (LO[:-1, :-1]+LO[1:, 1:]).ravel()/2; F = F[~((cl > 34) & (cl < 66) & (cn > -15) & (cn < 35))]
        me = bpy.data.meshes.new(name); me.vertices.add(a*b); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.loops.add(len(F)*4); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F))*4); me.polygons.foreach_set('loop_total', np.full(len(F), 4)); me.polygons.foreach_set('use_smooth', [True]*len(F)); uv = me.uv_layers.new(name='UV'); q = np.stack([(LO.ravel()-lo0)/(lo1-lo0), (LA.ravel()-la0)/(la1-la0)], 1)[F.ravel()]; uv.data.foreach_set('uv', q.astype('f4').ravel()); me.update(calc_edges=True); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
    def stoff(name, datei, bl):
        m = mat('glob'+name, '#0f62cf', .22, lack=.8); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); N = nt.nodes.new; L = nt.links.new; t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(datei); t.image.colorspace_settings.name = 'Non-Color'; t.extension = 'EXTEND'; t.interpolation = 'Cubic'
        r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb('#0f6be0'), 1); r.color_ramp.elements[0].position = .18; r.color_ramp.elements[1].color = (*rgb('#79c843'), 1); r.color_ramp.elements[1].position = .62; q = r.color_ramp.elements.new(.40); q.color = (*rgb('#f4e6b4'), 1); q = r.color_ramp.elements.new(.24); q.color = (*rgb('#4fb4f2'), 1); L(t.outputs[0], r.inputs[0])
        nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 5; tc = N('ShaderNodeTexCoord'); L(tc.outputs['Object'], nz.inputs[0]); hs = N('ShaderNodeHueSaturation'); mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = .82; mr.inputs[4].default_value = 1.12; L(nz.outputs[0], mr.inputs[0]); L(mr.outputs[0], hs.inputs['Value']); L(r.outputs[0], hs.inputs['Color']); L(hs.outputs[0], p.inputs['Base Color']); return m
    T = os.path.dirname(SIM); os.makedirs(T, exist_ok=True); cv2.imwrite(T+'/w.png', (cv2.GaussianBlur(g, (0, 0), 1.5)*255).astype('u1')); cv2.imwrite(T+'/e.png', (cv2.GaussianBlur(e, (0, 0), 5)*255).astype('u1'))
    a = netz(np.arange(-90, 90.01, .4), np.arange(-180, 180.01, .5), G, -90, 90, -180, 180, 'welt', True); a.data.materials.append(stoff('w', T+'/w.png', 1)); b = netz(np.linspace(34, 66, 640), np.linspace(-15, 35, 760), E_, 34, 66, -15, 35, 'europa'); b.data.materials.append(stoff('e', T+'/e.png', 1)); return gruppe([a, b], name='globus')
def staender():
    """wooden foot, brass arc and axis pins (globe centre = origin, foot below)"""
    ms = M('messing'); h = holz('fuss', '#a5622f', '#7d431c', 3.); n = A(richtung(90, 0)); bo = [(1.13*math.cos(a), .0, 1.13*math.sin(a)) for a in np.linspace(math.radians(90), math.radians(-90), 40)]; o = schlauch(bo, .032, ms); st = zyl(.045, .24, (0, 0, -1.24), ms); fu = dreh([(0, -1.62), (.52, -1.62), (.55, -1.59), (.55, -1.53), (.47, -1.49), (.36, -1.47), (.16, -1.42), (.09, -1.34), (.075, -1.30), (0, -1.30)], h, 96, 'fuss'); return [o, st, fu, zyl(.05, .10, (0, 0, 1.10), ms), zyl(.05, .10, (0, 0, -1.10), ms)]
def aufkugel(D, dreht=0.):
    """euler angles for pawns that stand on the sphere at directions D and look towards the viewer (-y) as far as possible"""
    v = A([0, -1, .15])-D*(D @ A([0, -1, .15]))[:, None]; v /= np.linalg.norm(v, axis=1)[:, None]+1e-9; Y = -v; X = np.cross(Y, D); c, s = np.cos(dreht)[..., None] if np.ndim(dreht) else math.cos(dreht), np.sin(dreht)[..., None] if np.ndim(dreht) else math.sin(dreht); return euler(X*c+Y*s, Y*c-X*s, D)
def fibonacci(n, streu=.13): i = np.arange(n)+.5; z = 1-2*i/n; a = PI*(1+5**.5)*i; r = np.sqrt(1-z*z); D = np.stack([r*np.cos(a), r*np.sin(a), z], 1)+np.random.default_rng(8).normal(0, streu*math.sqrt(4*PI/n), (n, 3)); return D/np.linalg.norm(D, axis=1)[:, None]
