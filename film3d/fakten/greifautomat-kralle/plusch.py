"""Plush animals (own design): body from a distance field, sewn colour panels, seams with thread, short pile of real fibres.
All rest coordinates in cm, origin = centre of the head, looks to -y. SKALA turns them into metres. `Tier` keeps the rest shape and is re-shaped every frame by any function P -> P (squash, dents of the claw fingers)."""
from kern import *
import kern, bpy
from mathutils import Matrix, Vector
SKALA = .0094
CACHE = kern.W+'/greifautomat-kralle'
smin = lambda a, b, k: np.minimum(a, b)-np.maximum(k-np.abs(a-b), 0)**2/(4*k)
smax = lambda a, b, k: -smin(-a, -b, k)
def stufe(x, a, b): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def ell(P, c, r): q = (P-np.array(c))/np.array(r); k0 = np.linalg.norm(q, axis=-1); k1 = np.linalg.norm(q/np.array(r), axis=-1); return k0*(k0-1)/np.maximum(k1, 1e-6)
def kap(P, a, b, ra, rb): a, b = np.array(a, float), np.array(b, float); d = b-a; h = np.clip(((P-a) @ d)/(d @ d), 0, 1); return np.linalg.norm(P-a-h[..., None]*d, axis=-1)-(ra+(rb-ra)*h)
def spiegel(P): Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); return Q
OHR = dict(fuchs=((2.75, .55, 2.5), (4.55, .75, 7.0)), hase=((1.7, .5, 2.8), (3.0, .9, 10.6)), baer=((3.5, .4, 3.0), (3.9, .4, 3.7)))
def ohrform(Q, art):
    a, b = OHR[art]
    if art == 'baer': d = ell(Q, (3.75, .4, 3.35), (1.75, .8, 1.75)); return smax(d, -ell(Q, (3.75, -.55, 3.35), (1.05, .62, 1.05)), .25)
    w = np.array(b)-np.array(a); L = np.linalg.norm(w); w /= L; s = np.array((0, 1., 0)); s -= w*(s @ w); s /= np.linalg.norm(s); q = np.cross(s, w); X = Q-np.array(a); u = X @ w; v = X @ s; t = X @ q; h = np.clip(u/L, -.1, 1)
    breit = (2.05*(1-h)**.8+.42) if art == 'fuchs' else (.95+.75*np.sin(np.pi*np.clip(h, 0, 1)*.85))
    d = np.sqrt((t/breit)**2+(v/.62)**2+(np.maximum(u-L*.94, 0)/.5)**2); d = (d-1)*.6*np.minimum(breit, 1.); mulde = np.sqrt((t/(breit*.62))**2+((v+.62)/.52)**2+((u-L*.42)/(L*.42))**2); return smax(d, -(mulde-1)*.45, .2)
def koerper(P, art='fuchs'):
    Q = spiegel(P); d = ell(P, (0, 0, 0), (4.6, 4.05, 3.75)); d = smin(d, ell(Q, (2.75, -.95, -1.05), (2.3, 2.2, 1.95)), 1.4)
    if art == 'fuchs': d = smin(d, kap(Q, (3.6, -.4, -1.3), (5.35, -.25, -1.75), 1.15, .30), .9)             # cheek tufts
    d = smin(d, ell(P, (0, -3.75, -1.05), (1.75, 1.75, 1.25) if art == 'fuchs' else (1.7, 1.2, 1.25)), .9)
    d = smin(d, ohrform(Q, art), .35); b = smin(kap(P, (0, .35, -4.6), (0, .45, -9.0), 2.0, 3.15), ell(P, (0, -.25, -9.0), (3.1, 3.1, 2.9)), .8); d = smin(d, b, .55)
    d = smin(d, kap(Q, (2.1, -.2, -5.5), (3.75, -1.9, -8.2), .95, 1.12), .3); d = smin(d, smin(kap(Q, (1.9, -.6, -10.7), (2.7, -3.6, -11.2), 1.5, 1.3), ell(Q, (2.85, -4.1, -10.75), (1.38, 1.15, 1.75)), .5), .35)
    if art == 'fuchs':
        s = np.full(P.shape[:-1], 9.); T = [(1.0, 3.0, -11.0, 1.0), (3.6, 4.3, -10.6, 1.7), (5.6, 4.1, -8.4, 2.05), (6.1, 3.6, -5.8, 1.65), (5.6, 3.2, -3.6, .35)]
        for a, b in zip(T, T[1:]): s = smin(s, kap(P, a[:3], b[:3], a[3], b[3]), .6)
        d = smin(d, s, .3)
    else: d = smin(d, ell(P, (0, 3.6, -10.2), (1.2, 1.2, 1.2)), .3)
    return d
def naht_d(P, art):                     # distance to the sewn lines: crown to tail, belly line, collar
    d = np.where((P[..., 1] > -2.6) | (P[..., 2] < -4.4), np.abs(P[..., 0]), 9.); d = np.where((P[..., 2] > 1.6) | (P[..., 1] > 1.5) | (P[..., 2] < -4.8), d, 9.); return np.where(np.abs(P[..., 0]) > 1.5, 9., d)
FARBEN = dict(fuchs=('#f0700f', '#fff3e0', '#4a2413', '#ffc9ae'), gruen=('#3fbf5a', '#f3ffe6', '#1d6b3a', '#c9f5b8'), blau=('#2f8fe8', '#eef8ff', '#1c4d9c', '#bfe4ff'), rosa=('#ff78a8', '#fff0f4', '#c23a72', '#ffd0df'), lila=('#9a6bea', '#f6efff', '#5a35a8', '#dccbff'), gelb=('#ffc52e', '#fffbe6', '#b87410', '#ffeaa8'))
def faerben(P, art, farbe):
    H, W_, D, I = [np.array(rgb(q)) for q in FARBEN[farbe]]; x = np.abs(P[:, 0]); y, z = P[:, 1], P[:, 2]; C = np.tile(H, (len(P), 1)); kopf = z > -4.1; k = lambda m: m & np.ones(len(P), bool)
    if art == 'fuchs': weiss = kopf & (y < .6) & (z < -1.15+.42*np.maximum(x-1.0, 0)**1.15) & (x < 5.6)
    else: weiss = kopf & (((x/1.75)**2+((z+1.05)/1.3)**2 < 1) & (y < -3.3))
    C[weiss] = W_; C[k(~kopf & (y < -.3) & ((x/1.95)**2+((z+8.3)/2.9)**2 < 1) & (z > -11.1))] = W_
    a, b = map(np.array, OHR[art]); Q = np.stack([x, y, z], 1); u = (Q-a) @ (b-a)/((b-a) @ (b-a)); ohr = (z > 2.2) & (u > .05); w = (b-a)/np.linalg.norm(b-a); t = np.linalg.norm((Q-a-np.outer(np.clip(u, 0, 1), b-a))[:, [0, 2]], axis=1); br = 2.05*(1-np.clip(u, 0, 1))**.8+.42 if art == 'fuchs' else np.full(len(P), 1.25)
    if art == 'baer': C[(np.linalg.norm(Q-np.array((3.75, -.4, 3.35)), axis=1) < 1.15) & (y < .15)] = I
    else:
        if art == 'fuchs': C[ohr & (u > .70)] = D
        C[ohr & (u > .06) & (u < .80) & (t < br*.60) & (y < .45+.2*u)] = I
    C[(z < -7.35-.0*x) & (x > 2.75) & (y < -.6) & (z > -9.6)] = D; C[(z < -9.0) & (y < -3.55)] = D if art == 'fuchs' else W_
    if art == 'fuchs': C[(P[:, 0] > 4.0) & (z > -5.9) & (z < -3.0) & (y > 2.0)] = W_
    r = np.exp(-(((x-3.35)/.95)**2+((z+.85)/.62)**2)*1.6)*(y < -1)*kopf*.55; C = C*(1-r[:, None])+np.array(rgb('#ff8f86'))*r[:, None]; return C
def _netz(art, h=.135):
    fp = f'{CACHE}/tier2_{art}_{h}.npz'
    if os.path.exists(fp): q = np.load(fp); return q['V'], q['F'], q['N']
    from skimage.measure import marching_cubes; lo = np.array((-7.4, -6.6, -13.6)); hi = np.array((8.6, 7.2, 12.0 if art == 'hase' else 8.2)); G = [np.arange(a, b, h) for a, b in zip(lo, hi)]; D = np.empty([len(g) for g in G], 'f4')
    for i, x in enumerate(G[0]): P = np.stack(np.meshgrid([x], G[1], G[2], indexing='ij'), -1)[0]; D[i] = koerper(P, art)+.17*np.exp(-(naht_d(P, art)/.16)**2)
    V, F, _, _ = marching_cubes(D, 0, spacing=(h,)*3); V = V+lo; F = F[:, ::-1]; e = .02; N = np.stack([koerper(V+e*np.eye(3)[i], art)-koerper(V-e*np.eye(3)[i], art) for i in range(3)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-9
    f = V[F]; n = np.cross(f[:, 1]-f[:, 0], f[:, 2]-f[:, 0]); F = F if (n*N[F[:, 0]]).sum() > 0 else F[:, ::-1]; os.makedirs(CACHE, exist_ok=True); np.savez(fp, V=V, F=F, N=N); return V, F, N
def strahl(o, d, art):                 # surface point from inside
    o = np.array(o, float); d = np.array(d, float); d /= np.linalg.norm(d); t = 0
    for _ in range(80): t += max(.01, -float(koerper((o+d*t)[None], art)[0])*.7)
    return o+d*t
def fellstoff(weich=True):
    n = 'fell' if weich else 'fellgrund'
    if n in kern._M: return kern._M[n]
    m = mat(n, '#ffffff', .85); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'; L = nt.links.new; L(a.outputs['Color'], p.inputs['Base Color']); p.inputs['Sheen Weight'].default_value = .35; p.inputs['Sheen Roughness'].default_value = .4; p.inputs['Specular IOR Level'].default_value = .15
    if weich: b = nt.nodes.new('ShaderNodeAttribute'); b.attribute_name = 'nor'; v = nt.nodes.new('ShaderNodeVectorTransform'); v.vector_type = 'NORMAL'; v.convert_from = 'OBJECT'; v.convert_to = 'WORLD'; nn = nt.nodes.new('ShaderNodeVectorMath'); nn.operation = 'NORMALIZE'; L(b.outputs['Vector'], v.inputs[0]); L(v.outputs[0], nn.inputs[0]); L(nn.outputs[0], p.inputs['Normal'])
    return m
_DATEN = {}
def _daten(art, farbe, haare, flor):    # rest shape: vertices, fibres, eyes, threads
    k = (art, farbe, haare, flor)
    if k in _DATEN: return _DATEN[k]
    V, F, N = _netz(art); C = faerben(V, art, farbe); rng = np.random.default_rng(5); f = V[F]; A = np.linalg.norm(np.cross(f[:, 1]-f[:, 0], f[:, 2]-f[:, 0]), axis=1); i = rng.choice(len(F), haare, p=A/A.sum()); w = rng.dirichlet((1, 1, 1), haare)[:, :, None]; W0 = (V[F[i]]*w).sum(1); n = (N[F[i]]*w).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-9
    ab = np.minimum(1, naht_d(W0, art)/.30)
    for a in AUGEN[art]: ab = np.minimum(ab, stufe(np.linalg.norm(W0-a[0], axis=1), a[1]*.8, a[1]*1.25))
    kopf = W0[:, 2] > -4; ab = np.where(kopf & (W0[:, 1] < -4.3) & (np.abs(W0[:, 0]) < 1.6), ab*.45, ab)
    c = faerben(W0+rng.normal(0, .035, W0.shape), art, farbe)*rng.uniform(.80, 1.13, (haare, 1)); zug = np.array((0, .30, -.55))+rng.normal(0, .42, (haare, 3)); zug += .5*np.stack([np.sin(W0[:, 2]*1.9+W0[:, 1]), np.sin(W0[:, 0]*1.7), np.sin(W0[:, 0]*2.1+W0[:, 2]*1.3)], 1); zug -= n*(zug*n).sum(1, keepdims=True); L = flor*rng.uniform(.65, 1.2, haare)*(.12+.88*ab); H = np.stack([W0-n*.05]+[W0+n*(L*s*(1-.30*s))[:, None]+zug*(L*s*s*.75)[:, None] for s in (.4, .75, 1.)], 1)
    q = dict(V=V, F=F, N=N, C=C, H=H, HN=n, HC=np.clip(c, 0, 1)); _DATEN[k] = q; return q
def _augen(art):
    y = {'fuchs': ((2.02, .62), .80), 'hase': ((2.0, .5), .78), 'baer': ((1.8, .45), .66)}[art]; o = []
    for s in (1, -1): p = strahl((0, 0, y[0][1]), (s*y[0][0], -3.55, 0), art); o.append((p, y[1]))
    return o
AUGEN = {a: _augen(a) for a in OHR}
def faden_netz(P, r, k=6):              # thin tube through points -> verts, faces
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-9; a = np.cross(T, (.31, .52, .79)); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(T, a); w = np.arange(k)*2*np.pi/k; R = np.ones(len(P)); R[0] = R[-1] = .35; V = (P[:, None]+(a[:, None]*np.cos(w)[None, :, None]+b[:, None]*np.sin(w)[None, :, None])*(r*R)[:, None, None]).reshape(-1, 3); F = [(i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j) for i in range(len(P)-1) for j in range(k)]; return V, F
def _faeden(art, farbe):
    """seam stitches, embroidered mouth, eyebrows: list of (points, radius, colour)"""
    A = []; H, W_, D, I = FARBEN[farbe]; naht = D
    for w in np.radians(np.arange(62, 206, 7.5)):          # crown and back of the head
        for s in (-1, 1): p = strahl((s*.05, 0, 0), (0, -math.cos(w), math.sin(w)), art); q = strahl((s*.25, 0, 0), (s*.02, -math.cos(w+.05), math.sin(w+.05)), art); A.append(([p*.965, (p+q)/2*.985, q*.965], .055, naht)) if s > 0 else None
    z = lambda x: -1.62-.42*math.sin(min(1, abs(x)/1.0)*math.pi*.80)+(.22 if abs(x) > .95 else 0)
    M_ = [strahl((0, -2.2, z(x)), (x*.95, -2.2, 0), art) for x in np.linspace(-1.15, 1.15, 23)]; A.append((M_, .075, '#3a1a10')); A.append(([strahl((0, -2.2, zz), (0, -1, 0), art) for zz in np.linspace(-1.64, -.9, 6)], .075, '#3a1a10'))
    for s in (1, -1): A.append(([strahl((0, 0, 1.6), (s*x, -3.4, .35+.22*math.sin((x-1.3)/1.1*math.pi)), art) for x in np.linspace(1.35, 2.35, 7)], .085, D))
    for z in np.arange(-6.0, -10.6, -.62): p = strahl((0, 0, z), (-.03, -1, 0), art); q = strahl((.22, 0, z-.18), (.05, -1, 0), art); A.append(([p, (p+q)/2+(0, -.03, 0), q], .05, I))
    for s in (1, -1):
        for dx in (-.42, .0, .42): A.append(([strahl((s*2.85+dx, -3.6, -10.6), (0, -1, k), art) for k in (-.2, .1, .4, .6)], .07, W_ if art == 'fuchs' else D))      # toes
    return A
class Tier:
    def __init__(s, art='fuchs', farbe='fuchs', haare=70000, flor=.42, dick=.030, proto=None):
        """one animal; proto = other Tier whose data is shared (cheap copy that keeps the shape of the proto)"""
        s.art = art; s.e = bpy.data.objects.new('tier', None); bpy.context.scene.collection.objects.link(s.e); s.obs = []
        if proto:
            for o in proto.obs: q = o.copy(); bpy.context.scene.collection.objects.link(q); q.parent = s.e; s.obs.append(q)
            for k in proto.kinder: q = k.copy(); bpy.context.scene.collection.objects.link(q); q.parent = next(b for a, b in zip(proto.obs, s.obs) if a == k.parent)
            return
        d = s.d = _daten(art, farbe, haare, flor); s.V = d['V']; o = s.o = kern._mesh('pluesch', s.V*SKALA, d['F'], fellstoff(False)); a = o.data.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[d['C']*.8, np.ones(len(s.V))].astype('f4').ravel()); s.obs.append(o); s.h = None
        if haare:
            c = bpy.data.hair_curves.new('fell'); n = len(d['H']); c.add_curves([4]*n); s.P = d['H'].reshape(-1, 3); c.attributes['position'].data.foreach_set('vector', (s.P*SKALA).astype('f4').ravel()); r = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.tile(np.array((1.1, 1., .75, .25))*dick*SKALA, n).astype('f4'))
            f = c.attributes.new('farbe', 'FLOAT_COLOR', 'CURVE'); f.data.foreach_set('color', np.c_[d['HC'], np.ones(n)].astype('f4').ravel()); q = c.attributes.new('nor', 'FLOAT_VECTOR', 'CURVE'); q.data.foreach_set('vector', d['HN'].astype('f4').ravel()); c.materials.append(fellstoff(True)); s.h = bpy.data.objects.new('fell', c); bpy.context.scene.collection.objects.link(s.h); s.obs.append(s.h)
        s.faden = []; J = {}
        for P, r, fa in _faeden(art, farbe):
            V, F = faden_netz(P, r); b = J.setdefault(fa, [[], [], 0]); b[0].append(V); b[1] += [tuple(i+b[2] for i in f) for f in F]; b[2] += len(V)
        for fa, (V, F, _) in J.items(): V = np.concatenate(V); q = kern._mesh('faden', V*SKALA, F, mat('garn'+fa, fa, .7)); s.faden.append((q, V)); s.obs.append(q)
        s.teile = []; schwarz = mat('knopf', '#0b0706', .05, lack=1.); hell = mat('knopfrand', '#5a2f18' if art == 'fuchs' else '#2b2b33', .25, lack=.6)
        for p, r in AUGEN[art]:
            n = p/np.linalg.norm(p*np.array((1, 1.3, 1)))*np.array((1, 1.3, 1)); n = Vector(n).normalized(); R = r*SKALA
            g = dreh([(0, -.35*R), (.80*R, -.30*R), (1.0*R, -.05*R), (.97*R, .16*R), (.82*R, .42*R), (.55*R, .60*R), (.25*R, .68*R), (0, .70*R)], schwarz, 48, 'auge'); k = dreh([(.93*R, -.2*R), (1.13*R, -.12*R), (1.16*R, .02*R), (1.08*R, .12*R), (.95*R, .12*R)], hell, 48, 'augenrand'); g.modifiers.clear(); s._teil([g, k], p, n)
        p = strahl((0, -2.5, -.62), (0, -1, .10), art); q = SKALA*.92; pr = [(0, 0), (.5, .02), (.85, .22), (.95, .45), (.7, .62), (.3, .66), (0, .67)]
        nase = kugel(1, (0, 0, 0), mat('nase', '#24100b', .16, lack=.9), sub=4)
        v = np.array([tuple(w.co) for w in nase.data.vertices]); v = np.c_[v[:, 0]*(1+.28*v[:, 2])*.82, v[:, 1]*.55, v[:, 2]*.55+.10*np.abs(v[:, 0])]*q; nase.data.vertices.foreach_set('co', v.astype('f4').ravel()); s._teil([nase], p+np.array((0, -.12, .05)), None)
        for q in s.obs: q.parent = s.e
    def _teil(s, L, p, n):
        e = bpy.data.objects.new('teil', None); bpy.context.scene.collection.objects.link(e); e.rotation_mode = 'QUATERNION'; R0 = n.to_track_quat('Z', 'Y') if n is not None else Matrix.Identity(3).to_quaternion(); e.location = Vector(p)*SKALA; e.rotation_quaternion = R0
        for o in L: o.parent = e; s.obs.append(o)
        s.obs.append(e); e.parent = s.e; s.teile.append((e, np.array(p, float), R0)); [s.obs.remove(o) for o in L]; s.kinder = getattr(s, 'kinder', [])+L
    def forme(s, fn, raus=0.):
        """fn: rest points (n, 3) in cm -> new points in cm. raus = eyes pop out by so many cm"""
        s.o.data.vertices.foreach_set('co', (fn(s.V)*SKALA).astype('f4').ravel()); s.o.data.update()
        if s.h: s.h.data.attributes['position'].data.foreach_set('vector', (fn(s.P)*SKALA).astype('f4').ravel()); s.h.data.update_tag()
        for q, V in s.faden: q.data.vertices.foreach_set('co', (fn(V)*SKALA).astype('f4').ravel()); q.data.update()
        for i, (e, p, R0) in enumerate(s.teile):
            X = fn(np.array([p, p+(.3, 0, 0), p+(0, 0, .3), p-(.3, 0, 0), p-(0, 0, .3)])); x = Vector(X[1]-X[3]).normalized(); z = Vector(X[2]-X[4]); y = z.cross(x).normalized(); z = x.cross(y); R = Matrix((x, y, z)).transposed().to_quaternion(); n = y if i > 1 else (R @ R0) @ Vector((0, 0, 1)); m = R @ R0; r = raus if i < 2 else raus*.3
            e.location = (Vector(X[0])+((-y if i > 1 else n)*r))*SKALA; e.rotation_quaternion = m; k = 1+.22*raus if i < 2 else 1; e.scale = (k, k, k)
def jedes_bild(fn):
    """fn(frame) runs at every frame change (also for a single test frame)"""
    def h(sc, dg=None): fn(sc.frame_current)
    bpy.app.handlers.frame_change_pre.append(h); return h
