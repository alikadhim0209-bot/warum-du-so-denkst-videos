"""Photoreal SKIN / EYES / MOUTH for the MakeHuman bodies of human.py (Cycles).

    import skin
    h = Human('anna', ...); h.standard_parts(...)
    skin.apply_skin(h, 'young_caucasian_female', oiliness=.4, freckles=.3)
    skin.apply_eyes(h, 'blue')               # replaces the MakeHuman eyeballs
    skin.apply_mouth(h)
    skin.look_at(h, (0, -2, 1.6))            # AFTER h.pose(...)

How it works: all MakeHuman bodies share one topology + UV layout, so the head UV island is
rasterised once (cache/skin/canon_*.npz: canonical 3D position per texel, eyelid/lip ring coordinates,
pore cells).  Per person a head colour / height / fold / roughness map (about 0.17 mm per texel; fold = real displacement for wrinkles, lid crease, lip roll) is painted in
that anatomical space, cached as PNG, and layered in the shader over the cleaned MakeHuman 2K skin.
Everything is deterministic; nothing happens on import.
Needs numpy, scipy (BSD) and opencv-python-headless (Apache-2.0)."""
import os, json, math, hashlib
import numpy as np, bpy
from mathutils import Vector, Matrix, Quaternion
import human as _H

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cache', 'skin')
U0, V0, UW, VH = .636, .144, .364, .680          # head island crop in UV space
VERSION = 1
BAKE = 2                                         # raise when the painted head maps must be rebuilt everywhere
SRC = open(os.path.abspath(__file__)).read()     # read once at import: a running render must not store old maps under the key of a newer file


# ------------------------------------------------------------------ human.py workaround
def _add_target(V, name, w):
    """human.add_target with correctly delta-decoded indices AND values."""
    if abs(w) < 1e-4: return False
    t = _H.read_pack('targets.pack'); i = t['meta']['targets'].get(name)
    if i is None: return False
    s, n, sc = i; sl = slice(s, s+n)
    if n:
        d = np.stack([(t[c+'lo'][sl].astype('u2') | (t[c+'hi'][sl].astype('u2') << 8)).astype('i2') for c in 'xyz'], 1)
        np.add.at(V, np.cumsum(t['idx'][sl].astype(np.int64)), np.cumsum(d.astype(np.int64), 0)*sc*w)
    return True


def fix_targets():
    """Probe human.add_target; patch it only if it decodes the (delta encoded) target pack wrongly. Call before Human()."""
    k = 'macrodetails/caucasian-male-young'; a = np.zeros((19158, 3)); b = a.copy(); _add_target(b, k, 1.)
    try: _H.add_target(a, k, 1.)
    except IndexError: pass
    if np.allclose(a, b, atol=1e-6): return False
    _H.add_target = _add_target; return True


# ------------------------------------------------------------------ topology
_topo = {}
def topo():
    """Shared topology info: UV islands, rings of verts around eyes / mouth."""
    if _topo: return _topo
    import scipy.sparse as sp
    from scipy.sparse.csgraph import connected_components
    b = _H.read_pack('base.pack'); f = b['faceVerts'].reshape(-1, 4).astype(np.int64); fu = b['faceUVs'].reshape(-1, 4).astype(np.int64)
    n = len(b['uvs'])//2; A = sp.coo_matrix((np.ones(fu.size), (fu.ravel(), np.roll(fu, -1, 1).ravel())), shape=(n, n))
    isl = connected_components(A, False)[1][fu[:, 0]]
    Q = _H.to_bl(b['positions'].reshape(-1, 3).astype('f8')); nv = len(Q)
    E = sp.coo_matrix((np.ones(f.size), (f.ravel(), np.roll(f, -1, 1).ravel())), shape=(nv, nv)).tocsr(); E = ((E+E.T) > 0).tocsr()
    # islands: identify by content, 0 = head
    cen = {i: Q[np.unique(f[isl == i])].mean(0) for i in np.unique(isl)}; cnt = {i: int((isl == i).sum()) for i in cen}
    head = isl[np.nonzero((f == 0).any(1))[0][0]]                       # vertex 0 lies next to the eye
    small = [i for i in cen if cnt[i] == 293]; eL = max(small, key=lambda i: cen[i][0]); eR = min(small, key=lambda i: cen[i][0]); mouth = next(i for i in cen if cnt[i] == 398)
    hv = np.zeros(nv, bool); hv[np.unique(f[isl == head])] = True
    def rings(i, k):
        iv = np.zeros(nv, bool); iv[np.unique(f[isl == i])] = True; cur = np.nonzero(iv & hv)[0]; seen = iv.copy(); out = []
        for _ in range(k):
            out.append(cur); seen[cur] = True; m = np.zeros(nv, bool)
            for v in cur: m[E[v].indices] = True
            cur = np.nonzero(m & hv & ~seen)[0]
        return out
    _topo.update(f=f, fu=fu, isl=isl, head=head, eL=eL, eR=eR, mouth=mouth, Q=Q, E=E, eyeL=rings(eL, 16), eyeR=rings(eR, 16), lips=rings(mouth, 16), headv=hv)
    return _topo


def _raster(uvpx, tris, attr, w, h):
    """Rasterise triangles (texture space, px) with interpolated attributes. Pure numpy, a few seconds."""
    out = np.zeros((h, w, attr.shape[1]), 'f4'); mask = np.zeros((h, w), bool)
    for t in tris:
        p = uvpx[t]; x0, y0 = np.floor(p.min(0)-.5).astype(int); x1, y1 = np.ceil(p.max(0)+.5).astype(int)
        x0 = max(x0, 0); y0 = max(y0, 0); x1 = min(x1, w-1); y1 = min(y1, h-1)
        if x1 < x0 or y1 < y0: continue
        d = (p[1, 0]-p[0, 0])*(p[2, 1]-p[0, 1])-(p[2, 0]-p[0, 0])*(p[1, 1]-p[0, 1])
        if abs(d) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(x0, x1+1)+.5, np.arange(y0, y1+1)+.5)
        b1 = ((X-p[0, 0])*(p[2, 1]-p[0, 1])-(p[2, 0]-p[0, 0])*(Y-p[0, 1]))/d; b2 = ((p[1, 0]-p[0, 0])*(Y-p[0, 1])-(X-p[0, 0])*(p[1, 1]-p[0, 1]))/d
        m = (b1 >= -.02) & (b2 >= -.02) & (b1+b2 <= 1.02)
        if m.any():
            v = (1-b1-b2)[m, None]*attr[t[0]]+b1[m, None]*attr[t[1]]+b2[m, None]*attr[t[2]]
            yy, xx = Y[m].astype(int), X[m].astype(int); out[yy, xx] = v; mask[yy, xx] = True
    return out, mask


_canon = {}
def canon(res=3072):
    """Canonical head texel maps: pos (m, eye height ~ .728), ringE, ringM, mask, pore cell distances f1,f2 (m)."""
    if res in _canon: return _canon[res]
    os.makedirs(CACHE, exist_ok=True); fn = os.path.join(CACHE, f'canon_{VERSION}_{res}.npz')
    if not os.path.exists(fn):
        from scipy.ndimage import distance_transform_edt
        from scipy.spatial import cKDTree
        T = topo(); b = _H.read_pack('base.pack'); n = 13380; Q = T['Q'][:n]
        ob = _H.make_mesh('_canon', Q, np.full(len(T['f']), 4), T['f'].ravel(), T['fu'].ravel(), b['uvs']); me = ob.data
        def attr(rings, far=16.):
            a = np.full(n, far, 'f4')
            for i, r in enumerate(rings): a[r] = i
            return a
        eL, eR = attr(T['eyeL']), attr(T['eyeR'])
        for nm, a in (('rE', np.minimum(eL, eR)), ('rM', attr(T['lips']))):
            me.attributes.new(nm, 'FLOAT', 'POINT').data.foreach_set('value', a)
        me.attributes.new('isl', 'FLOAT', 'FACE').data.foreach_set('value', (T['isl'] == T['head']).astype('f4'))
        bpy.context.scene.collection.objects.link(ob); m = ob.modifiers.new('s', 'SUBSURF'); m.levels = 3; m.render_levels = 3
        dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); em = ev.to_mesh()
        nl = len(em.loops); vi = np.empty(nl, 'i4'); em.loops.foreach_get('vertex_index', vi); uv = np.empty(nl*2, 'f4'); em.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
        co = np.empty(len(em.vertices)*3, 'f4'); em.vertices.foreach_get('co', co); co = co.reshape(-1, 3); g = lambda k, c: (lambda a: (em.attributes[k].data.foreach_get('value', a), a)[1])(np.empty(c, 'f4'))
        A = np.concatenate([co, g('rE', len(co))[:, None], g('rM', len(co))[:, None]], 1)[vi]
        fi = np.nonzero(g('isl', len(em.polygons)) > .5)[0]; st = fi[:, None]*4
        h = res; w = int(round(res*UW/VH)); px = np.stack([(uv[:, 0]-U0)/UW*w, (1-(uv[:, 1]-V0)/VH)*h], 1)
        tris = np.concatenate([st+[0, 1, 2], st+[0, 2, 3]])
        O, mask = _raster(px, tris, A, w, h); ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
        i = distance_transform_edt(~mask, return_distances=False, return_indices=True); O = O[i[0], i[1]]
        # pore / micro relief cells: blue-noise-ish random texel subset
        P = O[..., :3]; rng = np.random.default_rng(7); yy, xx = np.nonzero(mask); gx = np.linalg.norm(np.gradient(P, axis=1), axis=2); gy = np.linalg.norm(np.gradient(P, axis=0), axis=2); area = (gx*gy)[yy, xx]
        s = P[yy, xx][rng.choice(len(yy), 330000, p=area/area.sum())]                 # ~ 2.4 / mm2 before thinning
        keep = np.ones(len(s), bool); tr = cKDTree(s); pr = tr.query_pairs(.00055, output_type='ndarray'); keep[pr[:, 1]] = False; s = s[keep]; tr = cKDTree(s)
        d, k = tr.query(P[yy, xx], k=2, workers=2); f1 = np.zeros((h, w), 'f4'); f2 = f1.copy(); cid = np.zeros((h, w), 'i4'); f1[yy, xx] = d[:, 0]; f2[yy, xx] = d[:, 1]; cid[yy, xx] = k[:, 0]
        np.savez(fn, pos=P.astype('f4'), rE=O[..., 3], rM=O[..., 4], mask=mask, f1=f1, f2=f2, cid=cid, mm=np.median(np.sqrt(area))*1000, npore=len(s))
    z = np.load(fn); _canon[res] = {k: z[k] for k in z.files}; return _canon[res]


# ------------------------------------------------------------------ painting helpers (canonical space, metres)
EYE = np.array([.0308, -.1390, .7284]); MOUTHZ = .6610; NOSE = np.array([0, -.1677, .6922])
HEME = np.array([.10, .92, .62], 'f4'); MELA = np.array([.42, .80, 1.25], 'f4'); BLUE = np.array([1.0, .72, .42], 'f4')

def _ss(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def _noise3(P, scale, seed, oct=1, gain=.5):
    """Smooth value noise in [-1,1]; P (...,3) metres, scale = feature size in metres. Works in row chunks to keep memory low."""
    if P.ndim == 3 and P.shape[0] > 256: return np.concatenate([_noise3(P[i:i+256], scale, seed, oct, gain) for i in range(0, P.shape[0], 256)]).astype('f4')
    rng = np.random.default_rng(seed); n = 48; out = 0; amp = 1.; tot = 0
    for o in range(oct):
        L = rng.uniform(-1, 1, (n, n, n)).astype('f4'); q = (P/scale*(2**o)+rng.uniform(0, n, 3)).astype('f4'); i = np.floor(q); f = q-i; f = f*f*(3-2*f); i = i.astype('i4')
        x0, y0, z0 = (i[..., k] % n for k in range(3)); x1, y1, z1 = (x0+1) % n, (y0+1) % n, (z0+1) % n; fx, fy, fz = f[..., 0], f[..., 1], f[..., 2]
        a = (L[x0, y0, z0]*(1-fx)+L[x1, y0, z0]*fx)*(1-fy)+(L[x0, y1, z0]*(1-fx)+L[x1, y1, z0]*fx)*fy
        c = (L[x0, y0, z1]*(1-fx)+L[x1, y0, z1]*fx)*(1-fy)+(L[x0, y1, z1]*(1-fx)+L[x1, y1, z1]*fx)*fy
        out = out+amp*(a*(1-fz)+c*fz); tot += amp; amp *= gain
    return (out/tot*1.6).astype('f4')
def _blob(P, c, r, sym=True):
    """gaussian blob, r scalar or per-axis radius; sym mirrors in x"""
    r = np.broadcast_to(np.asarray(r, 'f4'), 3); g = lambda c: np.exp(-sum(((P[..., k]-np.float32(c[k]))/r[k])**2 for k in range(3))); a = g(c)
    return np.maximum(a, g([-c[0], c[1], c[2]])) if sym and abs(c[0]) > 1e-6 else a
def _nblur(img, w, s):
    """normalised gaussian blur (inpaints where w=0)"""
    import cv2
    num = cv2.GaussianBlur(img*w[..., None], (0, 0), s); d = cv2.GaussianBlur(w, (0, 0), s); return num/np.maximum(d, 1e-5)[..., None], d
def _spline(pts, n=160):
    from scipy.interpolate import CubicSpline
    p = np.asarray(pts, 'f8'); t = np.linspace(0, 1, len(p)); return CubicSpline(t, p, axis=0)(np.linspace(0, 1, n))

def _wrinkles(age, seed):
    """Wrinkle strokes: (polyline in front view (x,z), depth mm, width mm). age 0..1 (0 = 25 years, 1 = 85)."""
    r = np.random.default_rng(seed+11); L = []; a = age; ex, ez = EYE[0], EYE[2]
    def add(p, depth, width, sym=True, wob=.0006):
        p = np.asarray(p, 'f8')
        for s in ((1, -1) if sym else (1,)):
            q = p.copy(); q[:, 0] *= s; q += r.normal(0, wob, q.shape); L.append((q, depth*r.uniform(.75, 1.2), width))
    # lid crease is always there
    # forehead
    for i, z in enumerate((.757, .7655, .7745, .783, .791)):
        w = r.uniform(.030, .043); add([(-w, z-.004), (-w*.55, z+.001), (-w*.1, z-.0015), (w*.45, z+.001), (w, z-.0045)], (.05+.62*a)*(1-.10*i), .62+.42*a, sym=False, wob=.0011)
        if a > .25: k = r.uniform(-.02, .02); add([(k-.012, z+.004), (k, z+.0045), (k+.013, z+.0038)], .28*a, .5, sym=False)
    if a > .2:
        for _ in range(int(26*a)): x = r.uniform(-.036, .036); z = r.uniform(.753, .796); l = r.uniform(.005, .015); add([(x-l, z-.0022*(abs(x-l)/.03)), (x, z+r.uniform(-.0006, .0006)), (x+l, z-.0022*(abs(x+l)/.03))], .20*a, .34, sym=False, wob=.0004)
        for _ in range(int(16*a)): an = math.radians(r.uniform(-48, 48)); q = r.uniform(.004, .013); l = r.uniform(.005, .011); o = np.array([.0465, .7268]); d = np.array([math.cos(an), math.sin(an)]); add([o+d*q, o+d*(q+l*.5), o+d*(q+l)], .20*a, .30, wob=.0005)
    # glabella
    add([(.0085, .7345), (.0075, .741), (.0088, .749)], .05+.62*a, .7+.6*a); add([(-.008, .7285), (0, .7272), (.008, .7285)], .32*a, .7, sym=False)
    # crow's feet (radiating from the outer canthus)
    for an, ln in ((32, .013), (14, .017), (-3, .018), (-20, .016), (-38, .013)):
        an = math.radians(an+r.uniform(-5, 5)); ln *= .55+.6*a; o = np.array([.0485, .7268]); d = np.array([math.cos(an), math.sin(an)]); n = np.array([-d[1], d[0]])
        add([o+d*.001, o+d*ln*.5+n*.0009, o+d*ln-n*.0008], .03+.45*a, .4+.35*a)
    # under eye: arcs below the lower lid + tear trough
    for k, (dz, dp) in enumerate(((.0098, .16), (.0125, .26), (.0155, .30), (.019, .28))):
        w = .0125-.0004*k; add([(ex-w, ez-dz+.0045), (ex-w*.45, ez-dz+.0006), (ex+w*.35, ez-dz+.0004), (ex+w*1.1, ez-dz+.005)], .025+dp*a*1.2, .45+.35*a)
    add([(.0135, .7215), (.020, .7150), (.0275, .7115), (.036, .7105)], .10+.42*a, 1.5+1.0*a)
    # nasolabial fold, marionette, mouth corner
    add([(.0165, .6960), (.0215, .6900), (.0275, .6800), (.0310, .6690), (.0325, .6590)], .10+.45*a, 1.4+.8*a)
    add([(.0287, .6585), (.0305, .6500), (.0315, .6405), (.0308, .6330)], .02+.38*a, 1.2+1.1*a)
    add([(.0245, .6609), (.0275, .6598), (.0295, .6580)], .12+.3*a, 1.1)
    # cheek lines (old only), upper lip lines
    if a > .35:
        for k in range(5): x = .041+.0058*k+r.uniform(-.0015, .0015); add([(x-.004, .705-r.uniform(0, .008)), (x, .690), (x+.0005, .672), (x-.003, .655+r.uniform(0, .01))], .06*(a-.35)/.65, .8)
        for x in np.linspace(-.021, .021, 13): add([(x*.96, .6700), (x+r.uniform(-.0005, .0005), .6735), (x*1.04, .6775-r.uniform(0, .003))], r.uniform(.04, .22)*(a-.35)/.65, .42, sym=False, wob=.0005)
    # chin crease
    add([(-.016, .6455), (-.008, .6472), (0, .6476), (.008, .6472), (.016, .6455)], .10+.35*a, 1.6, sym=False)
    # neck rings
    for z in (.6395, .627): add([(-.055, z+.012), (-.035, z+.003), (0, z-.002), (.035, z+.003), (.055, z+.012)], .10+.6*a, 1.1+.7*a, sym=False, wob=.0015)
    return L

def _wrinkle_field(P, age, seed):
    """height (mm, negative) of all strokes evaluated per texel"""
    from scipy.spatial import cKDTree
    H = np.zeros(P.shape[:2], 'f4'); front = (P[..., 1] < -.045); wob = np.stack([_noise3(P, .011, seed+31, 2), _noise3(P, .011, seed+32, 2)], -1)*.0009; var = np.clip(.85+.35*_noise3(P, .009, seed+33, 2), .3, 1.3)
    X = P[..., [0, 2]]+wob
    for pts, dep, wid in _wrinkles(age, seed):
        s = _spline(pts); lo, hi = s.min(0)-.006, s.max(0)+.006; m = front & (X[..., 0] > lo[0]) & (X[..., 0] < hi[0]) & (X[..., 1] > lo[1]) & (X[..., 1] < hi[1])
        yy, xx = np.nonzero(m)
        if not len(yy): continue
        d, k = cKDTree(s).query(X[yy, xx], distance_upper_bound=.006, workers=2); ok = np.isfinite(d); d = d[ok]*1000; t = k[ok]/(len(s)-1); yy, xx = yy[ok], xx[ok]
        fade = _ss(0, .38, np.minimum(t, 1-t))*var[yy, xx]; q = d/(wid*1.35)
        v = -dep*fade*(np.exp(-q*q*1.4)*.70+np.exp(-(q*3)**2)*.18-.20*np.exp(-((q-1.9)/.8)**2)); H[yy, xx] += v.astype('f4')
    return H


def _skin_paths(skin, bare=False): return _H.tex('skin_'+skin+('_bare' if bare else ''))

def _load(path, lin=True):
    import cv2
    im = cv2.imread(path)[..., ::-1].astype('f4')/255
    return np.where(im <= .04045, im/12.92, ((im+.055)/1.055)**2.4).astype('f4') if lin else im
def _srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x*12.92, 1.055*x**(1/2.4)-.055)

def _dots(shape, P, prob, dens, rng, length, width, dirf, mm, rE=None):
    """Follicle strokes. prob: per-texel probability map, dens per cm2. returns coverage 0..1"""
    import cv2
    h, w = shape; gx = np.linalg.norm(np.gradient(P, axis=1), axis=2); gy = np.linalg.norm(np.gradient(P, axis=0), axis=2); ar = np.minimum(gx*gy, (mm*3e-3)**2)*prob; tot = ar.sum()*1e4*dens
    n = int(tot); c = np.cumsum(ar.ravel()); idx = np.searchsorted(c, rng.random(n)*c[-1]); yy, xx = np.unravel_index(np.minimum(idx, h*w-1), (h, w))
    img = np.zeros((h, w), np.uint8); an = rng.normal(0, .5, n); L = rng.uniform(.45, 1.25, n)*length/mm; dx, dy = dirf(yy, xx); c, s = np.cos(an), np.sin(an); dx, dy = dx*c-dy*s, dx*s+dy*c
    x0 = (xx*16).astype(int); y0 = (yy*16).astype(int); x1 = ((xx+dx*L)*16).astype(int); y1 = ((yy+dy*L)*16).astype(int); g = rng.integers(110, 256, n)
    for i in range(n): cv2.line(img, (int(x0[i]), int(y0[i])), (int(x1[i]), int(y1[i])), int(g[i]), 1, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(img.astype('f4')/255, (0, 0), max(.35, width/mm*.5))


TONES = dict(porcelain=(.70, .47, .37), fair=(.65, .42, .315), light=(.59, .365, .255), asian=(.55, .345, .225), olive=(.49, .30, .185), tan=(.41, .23, .135), brown=(.27, .140, .082), dark=(.185, .096, .060), deep=(.115, .062, .042))
_med = {}
def _tone_map(skin, im, tone):
    """re-tone a linear skin image: face median -> tone, painted chroma deviations halved (some source maps are extremely orange)"""
    if skin not in _med:
        a0 = _load(_skin_paths(skin)); s = a0.shape[0]; _med[skin] = np.median(a0[int(.40*s):int(.63*s), int(.835*s):int(.93*s)].reshape(-1, 3), 0)
    q = np.maximum(im, .0015)/_med[skin]; l = q.mean(-1, keepdims=True)*.35+np.median(q, -1, keepdims=True)*.65; c = 1. if _med[skin][0] > .4 else .35
    return np.clip(np.asarray(tone, 'f4')*l**(1. if c == 1. else .85)*(q/l)**(.75*c), .002, .93)

def bake_body(skin, tone):
    """toned full-body 2K map (cached)"""
    import cv2
    os.makedirs(CACHE, exist_ok=True); fn = os.path.join(CACHE, f'body_{skin}_'+hashlib.md5(json.dumps([VERSION, 2, tone]).encode()).hexdigest()[:10]+'.png')
    if not os.path.exists(fn): cv2.imwrite(fn, (np.clip(_srgb(_tone_map(skin, _load(_skin_paths(skin)), tone)), 0, 1)*255+.5).astype('u1')[..., ::-1])
    return fn


# ears: hair ends around them (image units s = distance from the face midline, u = from the crown down, same as hair.py); outside = no scalp dots
_HAAR_SEITE = np.array([(60, 600), (60, 770), (80, 789), (90, 803), (98, 816), (107, 829), (114, 836), (123, 838), (130, 832), (139, 818), (150, 807), (168, 804), (184, 809), (195, 826), (202, 848), (209, 870), (223, 889), (250, 902), (300, 907), (420, 908), (420, 600)], 'f8')
_ohr = {}
def ear_maps(res=3072):
    """(ear 0..1, occlusion 0..1, distance inside the side hairline in image units) per texel of the head maps; the two ears of the canonical head"""
    if res in _ohr: return _ohr[res]
    import cv2; from scipy.spatial import cKDTree; from mathutils.bvhtree import BVHTree
    fn = os.path.join(CACHE, f'ohr_{VERSION}_{BAKE}_{res}.npz')
    if not os.path.exists(fn):
        c = canon(res); P, mask, mm = c['pos'], c['mask'], float(c['mm']); h, w = mask.shape; D = np.zeros((19158, 3)); [_add_target(D, 'ears/l-ear-'+n, 1.) for n in ('wing-incr', 'flap-incr')]; Q = topo()['Q'][:13380]
        fl = (np.abs(D[:13380]).max(1) > 6e-3).astype('f4'); near = (Q[:, 0] > .03) & (np.abs(Q[:, 1]+.04) < .06) & (np.abs(Q[:, 2]-.712) < .06); t = cKDTree(Q[near]); fn_ = fl[near]; q = 4; p = P[::q, ::q]; hh, ww = p.shape[:2]
        A = np.abs(p)*[1, 0, 0]+p*[0, 1, 1]; box = (A[..., 0] > .045) & (np.abs(A[..., 1]+.04) < .045) & (np.abs(A[..., 2]-.712) < .045) & mask[::q, ::q]; ear = np.zeros((hh, ww), 'f4'); yy, xx = np.nonzero(box)
        d, k = t.query(A[yy, xx], k=4); wt = 1/(d+3e-4)**2; ear[yy, xx] = (fn_[k]*wt).sum(1)/wt.sum(1); ear = cv2.GaussianBlur(ear, (0, 0), 2.2/mm/q)
        # occlusion of the folds: short rays against the ear surface itself
        nr = np.cross(np.gradient(p, axis=1), np.gradient(p, axis=0)); nr /= np.linalg.norm(nr, axis=2, keepdims=True)+1e-12; ck = (np.abs(p[..., 0]) < .03) & (p[..., 1] < -.12) & (p[..., 2] > .74) & mask[::q, ::q]; nr *= np.sign(np.median(nr[ck][:, 1])*-1)
        id_ = np.full((hh, ww), -1); b2 = cv2.dilate(box.astype('u1'), np.ones((3, 3), 'u1')) > 0; id_[b2] = np.arange(b2.sum()); a = np.stack([id_[:-1, :-1], id_[:-1, 1:], id_[1:, 1:], id_[1:, :-1]], -1).reshape(-1, 4); a = a[(a >= 0).all(1)]; V = p[b2]; a = a[np.linalg.norm(V[a[:, 0]]-V[a[:, 2]], axis=1) < .006]
        bv = BVHTree.FromPolygons(V.tolist(), a.tolist()); rng = np.random.default_rng(1); R = rng.normal(size=(40, 3)); R /= np.linalg.norm(R, axis=1, keepdims=True); occ = np.zeros((hh, ww), 'f4'); step = 2; ys, xs = np.nonzero((ear > .02) | (cv2.dilate((ear > .3).astype('u1'), np.ones((15, 15), 'u1')) > 0)); m = (ys % step == 0) & (xs % step == 0); ys, xs = ys[m], xs[m]
        for y, x in zip(ys, xs):
            n = nr[y, x]; o = Vector((p[y, x]+n*.0006).tolist()); s = R+n*1.02; s /= np.linalg.norm(s, axis=1, keepdims=True); g = 0.
            for v in s.tolist():
                z = bv.ray_cast(o, Vector(v), .016)[3]
                if z is not None: g += 1-.5*z/.016
            occ[y, x] = g/len(s)
        g = np.zeros((hh, ww), 'f4'); g[ys, xs] = 1; occ = cv2.GaussianBlur(occ, (0, 0), 1.4)/np.maximum(cv2.GaussianBlur(g, (0, 0), 1.4), .02)
        up = lambda a: np.clip(cv2.resize(a.astype('f4'), (w, h), interpolation=cv2.INTER_LINEAR), 0, 1)
        U = (U0+(np.arange(ww)*q+.5)/w*UW)*1000; K = (1-(V0+VH*(1-(np.arange(hh)*q+.5)/h)))*1000; U, K = np.meshgrid(U, K); S = np.abs(K-516.7); X = np.stack([S, U], -1); L = _HAAR_SEITE; e = np.full((hh, ww), 1e9); ins = np.zeros((hh, ww), bool)
        for i, (a_, b_) in enumerate(zip(L, np.roll(L, -1, 0))):
            c_ = (a_[1] > U) != (b_[1] > U); ins ^= c_ & (S < (b_[0]-a_[0])*(U-a_[1])/((b_[1]-a_[1]) or 1e-9)+a_[0])
            if 1 <= i < len(L)-2: v = b_-a_; tt = np.clip(((X-a_)@v)/(v@v), 0, 1); e = np.minimum(e, np.linalg.norm(X-a_-tt[..., None]*v, axis=2))
        e = np.where(ins, e, -e); e = np.where(S < 74, np.maximum(e, 30*_ss(74, 62, S)+e*(1-_ss(74, 62, S))), e); e = cv2.resize(np.clip(e, -60, 60).astype('f4'), (w, h), interpolation=cv2.INTER_LINEAR)
        tmp = f'{fn}.{os.getpid()}.npz'; np.savez(tmp, ear=up(ear), occ=up(occ)*up(ear*1.5), e=e); os.replace(tmp, fn)
    z = np.load(fn); _ohr[res] = tuple(z[k] for k in ('ear', 'occ', 'e')); return _ohr[res]


TON2 = np.array([1., .972, 1.])            # HAUT 2: a little rosier, less yellow-olive
HAUT = int(os.environ.get('HAUT', 2))        # skin look: 2 = since 28 Dec 2026 (warm, even, only a breath of soft red), 1 = before (red patches on cheeks and nose, olive forehead); HAUT=1 for shots that are added to a film finished before that day

def bake_head(skin='young_caucasian_female', tone=(.65, .42, .315), age_wrinkles=.1, freckles=0., moles=.4, stubble=0., scalp_stubble=.35, redness=.5, under_eye=.4, lips=.5, lip_tint=None,
              pores=.5, blotches=.5, age_spots=None, hair_color=(.035, .022, .016), crease=1., seed=1, res=3072):
    """Paint the head maps. Returns dict(color=png, height=png16 (+-3 mm, bump), fold=png16 (+-3 mm, real displacement), rough=png(R rough offset, G wetness, B sss)). Cached by parameters."""
    import cv2
    age_spots = max(0., age_wrinkles-.45) if age_spots is None else age_spots
    key = hashlib.md5(json.dumps([VERSION, BAKE, SRC.split('\n# ---BAKE-END')[0].split('\nclass _N')[0], skin, tone, age_wrinkles, freckles, moles, stubble, scalp_stubble, redness, under_eye, lips, lip_tint, pores, blotches, age_spots, hair_color, crease, seed, res]+([HAUT] if HAUT > 1 else [])).encode()).hexdigest()[:12]
    fn = {k: os.path.join(CACHE, f'{skin}_{key}_{k}.png') for k in ('color', 'height', 'rough', 'fold')}
    if all(os.path.exists(f) for f in fn.values()): return fn
    c = canon(res); P, rE, rM, mask, mm = c['pos'], c['rE'], c['rM'], c['mask'], float(c['mm']); h, w = mask.shape; rng = np.random.default_rng(seed); X, Y, Z = P[..., 0], P[..., 1], P[..., 2]; aX = np.abs(X)
    sm = lambda f: cv2.resize(f(P[::4, ::4]), (w, h), interpolation=cv2.INTER_CUBIC)          # low frequency fields at 1/4 res
    n1 = sm(lambda p: _noise3(p, .022, seed+1, 3)); n2 = sm(lambda p: _noise3(p, .007, seed+2, 3)); n3 = sm(lambda p: _noise3(p, .0032, seed+3, 2)); n4 = _noise3(P, .0011, seed+4, 2); n5 = _noise3(P, .0005, seed+5, 1)
    # ---- base colour: MakeHuman map without scalp hair, painted eyeballs, lips, nostril reflections
    im = _load(_skin_paths(skin)); s = im.shape[0]; ba = _load(_skin_paths(skin, True)); ba = cv2.resize(ba, (s, s)) if ba.shape != im.shape else ba
    box = lambda a: cv2.resize(a[int(round((1-V0-VH)*s)):int(round((1-V0)*s)), int(round(U0*s)):int(round((U0+UW)*s))], (w, h), interpolation=cv2.INTER_CUBIC)
    im, ba = np.clip(box(_tone_map(skin, im, tone)), .002, .95), np.clip(box(_tone_map(skin, ba, tone)), .002, .95)
    hairline = .792-.35*np.maximum(aX-.045, 0)**1.0*1.0+.0035*n2                             # height of the front hairline
    ear = np.maximum(_ss(.073, .079, aX)*_ss(.655, .667, Z)*(1-_ss(.738, .75, Z))*(1-_ss(-.04, -.015, Y))*_ss(-.09, -.075, Y), 0)
    ear2, occ, seite = ear_maps(res)
    side = _ss(-.088, -.070, Y+.10*np.maximum(.735-Z, 0)*0)*_ss(.688, .705, Z)
    back = _ss(-.045, -.02, Y)*_ss(.60, .64, Z)
    scalp = np.clip(np.maximum(np.maximum(_ss(-.006, .008, Z-hairline), side), back), 0, 1)*(1-ear)
    hd = cv2.GaussianBlur(np.maximum(ba-im, 0).mean(-1), (0, 0), 2/mm); hd = _ss(.02, .075, hd/tone[0])*np.clip(1-_ss(-.115, -.095, Y)*0-(1-_ss(-.118, -.098, Y))*(1-_ss(.752, .768, Z)), 0, 1)*(1-ear)
    bad = np.clip(scalp*1.3+hd*1.5+(1-_ss(7.5, 10., rE))+(1-_ss(8.0, 10.5, rM)), 0, 1)
    nos = _blob(P, (.0065, -.151, .6865), (.0055, .007, .0042)); bad = np.clip(bad+_ss(.35, .7, nos)+_ss(.12, .5, _blob(P, (.0545, -.122, .730), (.0095, .022, .0085))), 0, 1)      # nostrils, painted eyeliner tail
    ok = (1-bad)*mask; ok = np.where(ok > .5, ok, 0).astype('f4'); q = 4; S1 = lambda a: cv2.resize(a, (w//q, h//q), interpolation=cv2.INTER_AREA); up = lambda a: cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC)
    lo, dn = _nblur(S1(im), S1(ok), 9); lo2, dn2 = _nblur(S1(im), S1(ok), 40); lo3, _ = _nblur(S1(im), S1(ok), 160); a1 = _ss(.05, .35, dn)[..., None]; a2 = _ss(.03, .25, dn2)[..., None]
    fill = up(lo*a1+(1-a1)*(lo2*a2+(1-a2)*lo3)); soft = cv2.GaussianBlur(im, (0, 0), 5); b = bad[..., None]*mask[..., None]
    base = (soft*.75+im*.25)*(1-b)+fill*b
    # flatten painted shadows a little: compress low-frequency luminance on the face
    seam = cv2.GaussianBlur((~mask & (Z < .69)).astype('f4'), (0, 0), 5/mm); inner = 1-np.clip(seam*2, 0, 1); lum = base.mean(-1, keepdims=True); L0 = np.median(lum[mask & (Z > .66) & (Y < -.09) & (rE > 14) & (rM > 14)])
    lowl = up(cv2.GaussianBlur(S1(lum[..., 0]), (0, 0), 25))[..., None]; base = base*np.power(np.clip(L0/np.maximum(lowl, .01), .4, 2.5), .45*inner[..., None])
    base = np.clip(base, .004, .95)
    # ---- pigment (log absorbance) fields
    dark = 'african' in skin; he = np.zeros((h, w), 'f4'); me = he.copy(); bl = he.copy(); R = redness*(.45 if dark else .55 if 'asian' in skin else 1.); blotches = blotches*(.7 if 'asian' in skin else 1.)
    cheek = _blob(P, (.043, -.128, .692), (.021, .03, .019)); alar = _blob(P, (.0175, -.147, .690), (.006, .008, .010)); tip = _blob(P, (0, -.166, .692), (.013, .014, .013)); chin = _blob(P, (0, -.15, .636), (.018, .02, .012)); lid = 1-_ss(4.5, 10, rE)
    front = 1-_ss(-.09, -.05, Y); wk = 1.
    if HAUT > 1: cheek = .62*_blob(P, (.046, -.122, .694), (.032, .045, .029)); alar *= .6; tip *= .7; wk = .35      # wide soft flush instead of patches
    he += R*(.52*cheek+.46*alar+.40*tip+.20*chin+.20*ear2+.12*_blob(P, (0, -.15, .745), (.012, .02, .012)))*(1+wk*(.45*n2+.25*n3))
    he += blotches*(.10*n1+.11*n2+.075*n3+.05*n4)*mask; me += blotches*(.07*np.roll(n1, 371, 0)+.05*np.roll(n2, 211, 0)+.03*np.roll(n3, 97, 1))
    me -= .10*wk*_blob(P, (0, -.15, .775), (.03, .05, .018))*front; me += .10*_blob(P, (0, -.14, .655), (.040, .04, .022))
    ue = _blob(P, (.0265, -.138, .7145), (.0125, .02, .0048)); bl += under_eye*(.36*ue+.18*_blob(P, (.0165, -.135, .725), (.004, .02, .008))); he += under_eye*.30*ue; me += under_eye*.16*ue
    ul = lid*(Z > .7284); me += .14*ul; he += .03*lid; bl += .22*ul+.14*lid; me += .04*lid
    # lash line / waterline / canthus
    rim = np.exp(-((rE-2.2)/1.1)**2); he += .30*rim+.16*np.exp(-((rE-4)/1.6)**2)*(Z < .7284); bl += .30*rim; me += .10*np.exp(-((rE-3.2)/1.4)**2); me += .25*np.exp(-((rE-3.8)/1.0)**2)*(Z > .7284)
    canth = _blob(P, (.0180, -.1375, .7262), (.0035, .006, .003)); he += .28*canth
    # meso-scale mottling seen in every real portrait: vessel blotches 1.5-4 mm, tiny pale / red specks, faint ephelides
    n6 = sm(lambda p: _noise3(p, .0021, seed+6, 2)); n7 = _noise3(P, .00075, seed+7, 2); he += blotches*(.145*np.clip(n3, -.6, 1)*(.45+1.1*np.clip(cheek+tip+alar+.5*chin, 0, 1))+.075*n6+.075*n7)*mask; me += blotches*(.055*np.roll(n6, 191, 0)+.045*np.roll(n7, 77, 1))*mask
    # folds are darker/redder
    W = _wrinkle_field(P, age_wrinkles, seed); he += np.clip(-W, 0, 1)*.26; me += np.clip(-W, 0, 1)*.12
    he += .40*_blob(P, (.0168, -.1435, .6895), (.0022, .004, .0062)); deep = _ss(.25, .8, nos)
    # nostril darkness, ear hollow
    # freckles, moles, age spots (points in 3D)
    from scipy.spatial import cKDTree
    ff = np.zeros((h, w), 'f4'); yy, xx = np.nonzero(mask & (Y < -.03) & (rE > 4) & (rM > 8)); pp = P[yy, xx]
    def spots(n, r0, r1, amp, region, soft=.35, mel=ff):
        pr = region[yy, xx]; k = rng.choice(len(yy), n, p=pr/pr.sum()); rad = np.exp(rng.uniform(math.log(r0), math.log(r1), n)); am = rng.uniform(.35, 1, n)*amp; t = cKDTree(pp[::1])
        for i, ra, a in zip(k, rad, am):
            j = np.asarray(t.query_ball_point(pp[i], ra*1.8)); d = np.linalg.norm(pp[j]-pp[i], axis=1)/ra+.22*n4[yy[j], xx[j]]+.16*n3[yy[j], xx[j]]; mel[yy[j], xx[j]] = np.maximum(mel[yy[j], xx[j]], a*(1-_ss(1-soft, 1+soft, d)))
    spots(420, .00018, .0005, .16, .15+1.*cheek+.5*_blob(P, (0, -.14, .77), (.05, .05, .02)), .5)
    if freckles > 0: spots(int(4200*freckles), .00016, .00075, .42*min(1, .5+freckles*.6), .05+1.*cheek+.9*_blob(P, (0, -.155, .71), (.02, .03, .018))+.35*_blob(P, (0, -.14, .77), (.05, .05, .02)), .55)
    if age_spots > 0: spots(int(70*age_spots), .0010, .0038, .42, .25+_blob(P, (.055, -.09, .74), (.03, .05, .04))+1.*_ss(.76, .79, Z), .35)
    mo = np.zeros((h, w), 'f4')
    if moles > 0: spots(max(1, int(9*moles)), .0005, .0012, 1.15, np.ones((h, w), 'f4')*(.3+front), .3, mo); spots(int(26*moles), .00025, .0005, .8, np.ones((h, w), 'f4'), .4, mo)
    me += ff+mo*1.1; he += ff*.12+mo*.3
    # tiny capillaries on cheeks / nose for older faces
    if age_wrinkles > .3: cap = np.abs(_noise3(P, .0024, seed+61, 2)); he += (age_wrinkles-.3)*1.1*wk*(1-_ss(.0, .10, cap))*np.clip(cheek+alar+tip, 0, 1)
    # pores as dark specks
    f1, f2 = c['f1'], c['f2']; pr = np.random.default_rng(3).uniform(.25, 1, int(c['npore']))[c['cid']]; pore = np.exp(-(f1/.00016)**2)*pr; pzone = np.clip(.25+.9*tip+.9*alar+.7*_blob(P, (.030, -.14, .700), (.018, .03, .016))+.45*_blob(P, (0, -.15, .76), (.03, .04, .02))+.4*chin, 0, 1)*(1-lid)*front
    me += pores*.85*pore*pzone; he += pores*.25*pore*pzone
    # ---- lips
    edge = rM+.28*n2+.22*n3+.22*n4; lp = 1-_ss(5.4, 7.5, edge); inn = 1-_ss(1.5, 4.2, rM)
    base = base*(1-lp[..., None]*.35)+fill*lp[..., None]*.35; tint = np.asarray(lip_tint if lip_tint is not None else (1, 1, 1), 'f4')
    lh = lp*(.12+.74*lips+.26*inn+.13*n3+.12*n4+.08*n6-.10*np.exp(-((rM-4.4)/1.1)**2))*(.55 if dark else 1.); me += lp*(.03+.34*(1-lips)+.10*inn+(.36*(1-lips)*(Z > MOUTHZ) if dark else 0)); bl += lp*((.12 if 'female' in skin else .24)+.22*inn); roll = np.exp(-((rM-7.6)/.7)**2)*(np.abs(X) < .02); me -= (.10 if 'female' in skin else .03)*roll
    # ---- stubble
    beard = np.maximum(_ss(.618, .628, Z)*0+1-_ss(.652, .668, Z), 1-_ss(.000, .010, np.abs(Z-.676)+np.maximum(aX-.030, 0)))      # chin/jaw + moustache
    jaw = (1-_ss(.655, .690, Z-.62*np.maximum(aX-.040, 0)))*_ss(.616, .634, Z)*(1-_ss(-.062, -.050, Y)); beard = np.clip(np.maximum(jaw, (1-_ss(.0055, .0095, np.abs(Z-.6765)))*(1-_ss(.026, .035, aX))), 0, 1)
    gap = np.exp(-((aX-.024)/.006)**2-((Z-.650)/.006)**2)*.6; beard = beard*(1-gap)*_ss(6.7, 7.8, rM+.5*n3+.3*n4)*(1-ear)*np.clip(.78+.35*n1+.18*n2, 0, 1)*front2(Y); hc = np.asarray(hair_color, 'f4')
    dirf = lambda y, x: (np.full(len(y), .95), np.sign(y-h/2)*0+np.random.default_rng(5).normal(0, .25, len(y)))
    cov = np.zeros((h, w), 'f4')
    if stubble > 0:
        cov = np.maximum(_dots((h, w), P, beard**1.6, 55+45*min(stubble, 1), rng, .15+.45*stubble, .08, dirf, mm), .8*_dots((h, w), P, beard**2.5, 60, rng, .10+.25*stubble, .07, dirf, mm))*min(1, .30+.75*stubble); bl += beard**1.3*stubble*.62*(1+.35*n2+.3*n6); me += beard*stubble*.10
    if scalp_stubble > 0:
        scalp = scalp*(1-_ss(.05, .5, ear2))*_ss(1, 13, seite+3*n3+2*n2)                    # only where hair grows: nothing on, in front of or behind the ear
        cd = _dots((h, w), P, scalp*np.clip(.9+.3*n1, 0, 1), 130, rng, .55, .08, dirf, mm); cov = np.maximum(cov, cd*scalp_stubble); bl += scalp*scalp_stubble*.16
    # ---- ear: folds and hollow in shade, rim a little warmer
    of = _ss(.09, .33, occ)*ear2; he += .30*of; me += .20*of; bl += .55*of
    # ---- compose
    col = base*np.exp(-(he[..., None]*HEME+lh[..., None]*np.array([.20, 1.0, .46], 'f4')+me[..., None]*MELA+bl[..., None]*BLUE*.62)); col = col*(1+.035*n5[..., None]+.03*n4[..., None]); col = col*(1-lp[..., None]*(1-tint))
    col = col*(1-deep[..., None]*np.array([.80, .93, .94], 'f4')); col = col*(1-cov[..., None]*.92)+hc*cov[..., None]*.92
    orig = im; k = inner[..., None]; col = np.where(mask[..., None], col*k+orig*(1-k), col); col = np.clip(col, .002, .92)
    lw = (np.exp(-((rE-5.2)/3.4)**2)*mask*(1-.55*(Z < .7284)))[..., None]; col = col*(1+lw*np.array([-.02, .055, .14], 'f4'))      # thin lid skin is mauve-beige; pure haemoglobin red bleeds to orange there
    # ---- height (mm)
    d = (f2-f1)*1000; cell = np.clip(d/.45, 0, 1)**.6; bumpy = np.clip(.45+.55*front, 0, 1)*(1-lp)*(1-.6*lid)
    F = W.copy(); H = W*(.35+.30*age_wrinkles); ag = max(0., age_wrinkles-.12)
    if ag > 0:      # secondary network of thin crossing lines, oriented like the relaxed skin tension lines
        rdg = lambda q, sc, sd: np.clip(1-np.abs(_noise3(q, sc, seed+sd, 2))*3.4, 0, 1)**1.6
        a3 = np.arctan2(Z-EYE[2], aX-.040); r3 = np.hypot(Z-EYE[2], aX-.040); reg = lambda c_, r_: _blob(P, c_, r_)
        H -= ag*(.26*rdg(P*np.array([.20, .3, 1.], 'f4'), .0036, 71)*reg((0, -.14, .775), (.06, .06, .022)) + .24*rdg(np.stack([a3*.012, r3*.16, X*0], -1), .0022, 72)*reg((.056, -.115, .728), (.013, .03, .017))
                 + .20*rdg(np.stack([X*1.+Z*.35, Y*.35, Z*.30], -1), .0044, 73)*reg((.046, -.12, .680), (.022, .05, .028)) + .16*rdg(np.stack([X*.4-Z*.8, Y*.3, Z*.4+X*.5], -1), .0034, 74)*reg((.040, -.13, .690), (.026, .05, .028)) + .22*rdg(P*np.array([.3, .3, 1.], 'f4'), .0040, 75)*(1-_ss(.60, .63, Z)))*(1-lp)
    H += .070*(cell-.6)*bumpy*(.6+pores)*(1+.6*pzone); H -= .30*pores*pore*pzone; H += (.040*n5+.040*n7+.028*n4)*bumpy*(.7+.15*age_wrinkles); H += (.045*n3+.10*n2)*(.45+.1*age_wrinkles)*mask*(1-lp)*(1-.6*lid)
    # crepey directional skin: lids, neck, forehead, cheeks
    rE_l = rE*.0012; ang = np.arctan2(Z-EYE[2], aX-EYE[0]); Ptmp = np.stack([rE_l*1.0, ang*.0045, X*0], -1); crepe = _noise3(Ptmp, .00085, seed+41, 2)*(1-_ss(9, 14, rE))*_ss(3.2, 5, rE); H += crepe*(.075+.13*age_wrinkles)
    fore = _blob(P, (0, -.14, .775), (.05, .05, .02)); H += _noise3(P*np.array([.12, .3, 1], 'f4'), .0013, seed+42, 2)*fore*(.02+.07*age_wrinkles)
    nk = 1-_ss(.60, .625, Z); H += _noise3(P*np.array([.25, .3, 1], 'f4'), .0016, seed+43, 2)*nk*(.04+.12*age_wrinkles)
    chk = _blob(P, (.055, -.10, .68), (.025, .05, .035)); H += _noise3(P*np.array([1, .35, .35], 'f4'), .0016, seed+44, 2)*chk*(.02+.03*age_wrinkles)
    # upper lid crease + fold above it, lower lid roll
    upz = _ss(.7290, .7315, Z); arch = np.exp(-((aX-.031)/.0125)**4); cz = 8.4+.8*((aX-.031)/.012)*0; g = rE-7.15-.12*n2
    F += crease*upz*arch*(-1.55*np.exp(-(g/.42)**2)+1.30*np.exp(-((g-1.15)/.85)**2)-.25*np.exp(-((g+1.2)/.9)**2)); H -= crease*upz*arch*.60*np.exp(-(g/.28)**2); he2 = crease*upz*arch*np.exp(-(g/.40)**2)*2.2
    col = col*np.exp(-he2[..., None]*np.array([.22, .55, .62], 'f4')); F += (1-upz)*arch*((.30+.25*age_wrinkles)*np.exp(-((rE-6.3)/1.1)**2)-(.22+.3*age_wrinkles)*np.exp(-((rE-8.7)/.8)**2))
    # lips: vertical creases + philtrum side roll
    lc = _noise3(np.stack([X*1.0, rM*.0002, X*0], -1), .00095, seed+45, 2); lc2 = _noise3(np.stack([X, rM*.0006, X*0+.01], -1), .0021, seed+46, 1); H += lp*(-.24*np.clip(np.abs(1-np.abs(lc)*2.2), 0, 1)**2*(.6+.7*age_wrinkles)+.07*lc2)*_ss(1.5, 3.5, rM); F += (.17 if 'female' in skin else .09)*roll+lp*.12*_ss(3, 5, rM)-.07*lp*np.clip(np.abs(1-np.abs(lc)*2.2), 0, 1)**2*_ss(2, 3.5, rM)+lp*.10*n3
    H += mo*.22*_ss(.5, 1, mo); H += cov*.05
    F += (.10+.10*age_wrinkles)*n2*mask*(1-lp)*(1-lid)                                 # soft tissue unevenness, breaks up the CAD-smooth cheeks
    F = cv2.GaussianBlur(F.astype('f4'), (0, 0), .30/mm); F *= inner*mask; H *= inner*mask; col = col*(1-(lp*np.clip(1-np.abs(lc)*2.2, 0, 1)**2*.10)[..., None])
    cav = (np.clip(.62-cell, 0, 1)*.30*(.7+.6*pzone)+np.clip(-n5, 0, 1)*.07)*bumpy*(1-lp); col = col*np.exp(-cav[..., None]*np.array([.45, .9, .9], 'f4'))
    # ---- roughness offset / wetness / sss
    tz = np.clip(.9*tip+.7*alar+.8*_blob(P, (0, -.15, .765), (.024, .05, .025))+.55*_blob(P, (0, -.16, .715), (.008, .03, .02))+.4*chin+.35*_blob(P, (.040, -.135, .708), (.012, .03, .008)), 0, 1)
    ro = .5-.30*tz+.12*cheek*(1-tz)+.10*n3+.08*n4+.06*n2+.10*pore*pzone; ro = ro*(1-lp)+lp*(.12+.12*n4+.10*np.clip(1-np.abs(lc)*2.2, 0, 1)); ro += .1*cov
    wet = np.exp(-((rE-1.4)/.8)**2)+canth*.15+(1-_ss(1.5, 3.2, rM))*.8; ro = ro*(1-np.clip(wet, 0, 1)); sss = np.clip(.5-.42*ear2+.15*tip-.10*lp-.45*cov-.2*scalp-.42*(1-_ss(5, 9, rE))-.45*_ss(.1, .5, nos), 0, 1)
    os.makedirs(CACHE, exist_ok=True); i8 = lambda a: (np.clip(a, 0, 1)*255+.5).astype('u1')
    cv2.imwrite(fn['color'], i8(_srgb(col))[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 2]); [cv2.imwrite(fn[k_], (np.clip(a_/6+.5, 0, 1)*65535+.5).astype('u2'), [cv2.IMWRITE_PNG_COMPRESSION, 2]) for k_, a_ in (('height', H), ('fold', F))]; cv2.imwrite(fn['rough'], i8(np.stack([ro, wet, sss], -1))[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 2])
    return fn

def front2(Y): return 1-_ss(-.060, -.045, Y)
# ---BAKE-END


# ------------------------------------------------------------------ node helpers
class _N:
    """tiny node-graph builder"""
    def __init__(s, name):
        old = bpy.data.materials.get(name)
        if old: bpy.data.materials.remove(old)
        s.m = bpy.data.materials.new(name)
        if s.m.node_tree is None: s.m.use_nodes = True
        s.t = s.m.node_tree; s.t.nodes.clear(); s.out = s.n('ShaderNodeOutputMaterial')
    def n(s, t, inp=None, **kw):
        x = s.t.nodes.new(t)
        if t == 'ShaderNodeBsdfPrincipled': x.subsurface_method = 'RANDOM_WALK_SKIN'      # plain RANDOM_WALK greys the colour of small parts
        for k, v in kw.items(): setattr(x, k, v)
        for k, v in (inp or {}).items(): s.set(x.inputs[k], v)
        return x
    def set(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        elif isinstance(v, bpy.types.Node): s.t.links.new(v.outputs[0], sock)
        else: sock.default_value = v
    def math(s, op, a, b=0., c=0., clamp=False): x = s.n('ShaderNodeMath', {0: a, 1: b, 2: c}, operation=op, use_clamp=clamp); return x.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        x = s.n('ShaderNodeMix', data_type='RGBA', blend_type=mode); s.set(x.inputs[0], f); s.set(x.inputs[6], a); s.set(x.inputs[7], b); return x.outputs[2]
    def fmix(s, f, a, b): x = s.n('ShaderNodeMix', data_type='FLOAT'); s.set(x.inputs[0], f); s.set(x.inputs[2], a); s.set(x.inputs[3], b); return x.outputs[0]
    def img(s, path, vec=None, data=False, ext='EXTEND', interp='Linear'):
        x = s.n('ShaderNodeTexImage', extension=ext, interpolation=interp); x.image = bpy.data.images.load(os.path.abspath(path), check_existing=True)
        if data: x.image.colorspace_settings.name = 'Non-Color'
        if vec is not None: s.set(x.inputs[0], vec)
        return x
    def noise(s, vec, scale, detail=2, rough=.5): return s.n('ShaderNodeTexNoise', {'Vector': vec, 'Scale': scale, 'Detail': detail, 'Roughness': rough}).outputs[0]


def _rest_attr(h, ob, co):
    a = ob.data.attributes.get('rest') or ob.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', co.astype('f4').ravel())


# ------------------------------------------------------------------ SKIN
def _hand_attr(human, ob):
    """point attribute 'hand': x = signed distance along the finger from the nearest joint (m), y = dorsal knuckle weight, z = hand mask"""
    T = topo(); n = 13380; P = human.bl(human.V0)[:n]; A = np.zeros((n, 3), 'f4'); B = human.rig.data.bones; hw = np.zeros(n)
    cnt = {i: int((T['isl'] == i).sum()) for i in np.unique(T['isl'])}
    for i in [k for k in cnt if cnt[k] == 1598]: hw[np.unique(T['f'][T['isl'] == i])] = 1
    tri = P[T['f'][:, [0, 1, 2]]]; fn = np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0]); vn = np.zeros((n, 3)); [np.add.at(vn, T['f'][:, k], fn) for k in range(4)]; vn /= np.linalg.norm(vn, axis=1, keepdims=True)+1e-12
    best = np.full(n, 9.)
    for s in 'LR':
        c = [np.array(B[f'finger{k}-1.{s}'].head_local) for k in (2, 5)]; wr = np.array(B['wrist.'+s].head_local); back = np.cross(c[0]-wr, c[1]-wr); back /= np.linalg.norm(back); back *= 1 if back[2] > 0 else -1     # palms face down in rest pose
        for k in range(1, 6):
            for j in (1, 2, 3):
                b = B.get(f'finger{k}-{j}.{s}')
                if b is None: continue
                h, t = np.array(b.head_local), np.array(b.tail_local); d = (t-h)/np.linalg.norm(t-h); q = P-h; al = q@d; lat = np.linalg.norm(q-al[:, None]*d, axis=1); D = np.hypot(al, np.maximum(lat-.006, 0)); m = (D < best) & (hw > 0); best[m] = D[m]; A[m, 0] = al[m]; A[m, 1] = (np.exp(-(D/.0085)**2)*np.clip(vn@back*1.4+.1, 0, 1)*(.45 if j == 1 else 1.))[m]
    A[:, 2] = hw; a = ob.data.attributes.get('hand') or ob.data.attributes.new('hand', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', A.ravel())

def _shift_body(human, d):
    """add a permanent vertex offset (metres, Blender axes) to the body mesh, its shape keys and human.V / V0, so that later shape_key() / proxy() calls agree"""
    me = human.body.data; co = np.empty(13380*3, 'f4')
    for tgt in ([k.data for k in me.shape_keys.key_blocks] if me.shape_keys else [me.vertices]): tgt.foreach_get('co', co); tgt.foreach_set('co', (co.reshape(-1, 3)+d).ravel())
    q = np.stack([d[:, 0], d[:, 2], -d[:, 1]], 1)*10.; human.V = human.V.copy(); human.V0 = human.V0.copy(); human.V[:13380] += q; human.V0[:13380] += q

def _seal_lips(human, limit=.0018):
    """MakeHuman's neutral mouth is about 1 mm open and renders as a black slit. If the mean gap is < limit, let the lips touch (soft falloff)."""
    T = topo(); L = T['lips']; me = human.body.data
    if me.get('lips_sealed'): return False
    V = human.bl(human.V)[:13380]; up = _lip_labels(); hw = np.abs(V[L[1], 0]).max()*.98; xs = np.linspace(-hw, hw, 25)
    def edge(ks, side, fn):         # inner lip outline of one side as a function of x
        i = np.concatenate([L[k] for k in ks]); i = i[up[i] == side]; o = np.argsort(V[i, 0]); x, z = V[i[o], 0], V[i[o], 2]
        return np.array([fn(z[np.abs(x-c) < .0035]) if (np.abs(x-c) < .0035).any() else np.interp(c, x, z) for c in xs])
    g01 = np.minimum(edge([0, 1], 1, np.min)-edge([0, 1], 0, np.max), .004); g2 = edge([2], 1, np.mean)-edge([2], 0, np.mean); mid = g01[5:20].mean()
    if mid > limit: return False
    gap = np.clip(np.maximum(g01+.0003, g2+.0004), 0, .0040)+.0011*_ss(.008, .014, np.abs(xs))*(1-_ss(.020, .024, np.abs(xs)))
    rk = np.full(13380, 99.)
    for k, i in enumerate(L[:10]): rk[i] = k
    i = np.nonzero(rk < 10)[0]; fall = 1-_ss(2.5, 9.5, rk[i]); g = np.interp(V[i, 0], xs, gap); d = np.zeros((13380, 3), 'f4'); d[i, 2] = np.where(up[i] == 1, -.55, .45)*g*fall
    _shift_body(human, d)
    me['lips_sealed'] = 1; me.update(); return True

def _lid_fold(human, amount):
    """Turn the MakeHuman upper lid (a plain shell) into a lid platform with a supratarsal fold: ring 7 sinks in, rings 8-10 hang over it."""
    T = topo(); me = human.body.data
    if amount <= 0 or me.get('lid_fold'): return False
    Q = T['Q']; mv = {6: (0, .0002, .0001), 7: (0, .0010, .0004), 8: (0, -.0005, -.0008), 9: (0, -.0003, -.0010), 10: (0, -.0001, -.0005)}; d = np.zeros((13380, 3), 'f4')
    for e, sg in (('eyeL', 1), ('eyeR', -1)):
        for k, m in mv.items():
            i = T[e][k]; x = (Q[i, 0]*sg-.0305)/.0150; w = np.exp(-x**4)*_ss(.7288, .7318, Q[i, 2]); d[i] += w[:, None]*np.array(m)*amount
    _shift_body(human, d)
    me['lid_fold'] = 1; me.update(); return True

def _lip_labels():
    """per vertex 1 = upper lip, 0 = lower lip (rings 0-9 around the mouth), propagated inwards from the outer rings where the side is unambiguous"""
    T = topo()
    if 'lipup' in T: return T['lipup']
    Q, L, E = T['Q'], T['lips'], T['E']; up = np.full(len(Q), -1, 'i1')
    for k in range(5, 10): up[L[k]] = Q[L[k], 2] > MOUTHZ-.0002
    for k in range(4, -1, -1):
        for v in L[k]: nb = E[v].indices; nb = nb[np.isin(nb, L[k+1])]; up[v] = 1 if len(nb) and up[nb].mean() > .5 else 0 if len(nb) and up[nb].mean() < .5 else int(Q[v, 2] > MOUTHZ)
    T['lipup'] = up; return up

def apply_skin(human, skin='young_caucasian_female', tone=None, brightness=1., saturation=1., warmth=0., oiliness=.35, age_wrinkles=None, freckles=0., moles=.4, stubble=0., scalp_stubble=.35,
               redness=.5, under_eye=.4, lips=None, lip_tint=None, pores=.5, blotches=.5, bump=1., sss=1., crease=None, hair_color=(.035, .022, .016), seed=1, res=3072, subdiv=3, fold=1., seal=True, **bake):
    """Photoreal skin on human.body.
    skin: catalog id without 'skin_' ({young,middleage,old}_{caucasian,asian,african}_{male,female}, ..2).
    tone: name from TONES (porcelain fair light asian olive tan brown dark deep) or linear RGB albedo of the face; default by skin name.
    brightness/saturation multiply, warmth -1..1 (blue..yellow).  oiliness 0 matte .. 1 sweaty.
    age_wrinkles 0 (25y) .. 1 (85y), default from the skin name.  freckles/moles/stubble/redness/under_eye/lips/pores/blotches 0..1.
    hair_color linear RGB of stubble follicles.  crease = upper lid crease depth (0 = monolid, 1 default).
    subdiv = render subdivision (3 portrait, 2 street shots).  fold = strength of the real displacement (wrinkles, lid crease).  seal closes a slightly open neutral mouth.  Returns the material (slot 0; slot 1 = inner mouth/eye socket)."""
    if age_wrinkles is None: age_wrinkles = {'y': .06, 'm': .38, 'o': .85}[skin[0]]
    dark = 'african' in skin; lips = (.62 if 'female' in skin else .30) if lips is None else lips
    tone = tone or ('dark' if dark else 'asian' if 'asian' in skin else 'fair' if 'female' in skin else 'light'); tone = TONES[tone] if isinstance(tone, str) else tone; tone = tuple(round(float(q), 4) for q in np.array(tone)*brightness*np.array([1+.10*warmth, 1, 1-.22*warmth]))
    if crease is None: crease = .55 if 'asian' in skin else 1.
    knoechel = 1.
    if HAUT > 1:
        if not dark: tone = tuple(round(float(q), 4) for q in np.array(tone)*TON2)
        redness, blotches, knoechel = redness*.55, blotches*.45, .6
    fn = bake_head(skin, tone, age_wrinkles=float(age_wrinkles), freckles=freckles, moles=moles, stubble=stubble, scalp_stubble=scalp_stubble, redness=redness, under_eye=under_eye, lips=lips, lip_tint=lip_tint,
                   pores=pores, blotches=blotches, hair_color=tuple(hair_color), crease=crease, seed=seed, res=res, **bake)
    ob = human.body; me = ob.data; T = topo(); seal and _seal_lips(human); _lid_fold(human, min(1.2, crease)); _rest_attr(human, ob, human.bl(human.V0)[:13380]); _hand_attr(human, ob)
    N = _N(human.name+'_skin'); uv = N.n('ShaderNodeUVMap', uv_map='UVMap'); mp = N.n('ShaderNodeMapping', {'Vector': uv, 'Location': (-U0/UW, -V0/VH, 0), 'Scale': (1/UW, 1/VH, 1)})
    rest = N.n('ShaderNodeAttribute', attribute_name='rest').outputs['Vector']; head = N.n('ShaderNodeAttribute', attribute_name='headmask').outputs['Fac']
    body = N.img(bake_body(skin, tone), uv).outputs[0]; hc = N.img(fn['color'], mp).outputs[0]; hh = N.img(fn['height'], mp, True, interp='Cubic').outputs[0]; hr = N.n('ShaderNodeSeparateColor', {0: N.img(fn['rough'], mp, True).outputs[0]})
    # body: mottling on top of the 2K map
    a = N.noise(rest, 45, 4, .6); b = N.noise(rest, 260, 3, .6); mot = N.math('ADD', N.math('MULTIPLY', N.math('SUBTRACT', a, .5), .55*blotches), N.math('MULTIPLY', N.math('SUBTRACT', b, .5), .40*blotches))
    bc = N.mix(1., body, N.n('ShaderNodeCombineColor', {0: N.math('SUBTRACT', 1., N.math('MULTIPLY', mot, .25)), 1: N.math('SUBTRACT', 1., mot), 2: N.math('SUBTRACT', 1., mot)}), 'MULTIPLY')
    hs = N.n('ShaderNodeSeparateXYZ', {0: N.n('ShaderNodeAttribute', attribute_name='hand').outputs['Vector']}); kn, hm_ = hs.outputs[1], hs.outputs[2]      # knuckles
    nv = N.n('ShaderNodeCombineXYZ', {0: N.math('ADD', hs.outputs[0], N.math('MULTIPLY', a, .0022)), 1: N.math('MULTIPLY', N.n('ShaderNodeSeparateXYZ', {0: rest}).outputs[1], .10)}); cr = N.math('ABSOLUTE', N.math('SUBTRACT', N.noise(nv, 620, 1), .5)); cr = N.math('MULTIPLY', N.math('SUBTRACT', 1., N.math('MULTIPLY', cr, 7.), clamp=True), kn)
    bc = N.mix(N.math('MULTIPLY', N.math('ADD', kn, N.math('MULTIPLY', cr, .5)), (.55 if 'african' not in skin else .35)*knoechel, clamp=True), bc, N.mix(1., bc, (.90, .66, .62, 1), 'MULTIPLY'))
    col = N.mix(head, bc, hc); col = N.n('ShaderNodeHueSaturation', {'Color': col, 'Saturation': saturation, 'Value': 1.}).outputs[0]
    # height in metres
    vor = N.math('ABSOLUTE', N.math('SUBTRACT', N.noise(rest, 900, 1), .5)); bh = N.math('ADD', N.math('MULTIPLY', N.math('MINIMUM', vor, .12), .00018), N.math('ADD', N.math('MULTIPLY', a, .00035), N.math('MULTIPLY', b, .00022+.0002*age_wrinkles)))
    bh = N.math('SUBTRACT', N.math('MULTIPLY', bh, N.math('ADD', 1., N.math('MULTIPLY', hm_, 1.1+1.5*age_wrinkles))), N.math('MULTIPLY', cr, .00030+.00025*age_wrinkles))
    hgt = N.fmix(head, bh, N.math('MULTIPLY', N.math('SUBTRACT', hh, .5), .006))
    micro = N.noise(rest, 5200, 1, .5)
    bn = N.n('ShaderNodeBump', {'Height': N.math('MULTIPLY', micro, .000022), 'Distance': 1., 'Strength': .6*bump}); 
    bn = N.n('ShaderNodeBump', {'Height': hgt, 'Distance': 1., 'Strength': min(1., bump), 'Normal': bn})
    # roughness: .30 oily .. .62 matte
    ro = N.fmix(head, N.math('ADD', .45, N.math('MULTIPLY', N.math('SUBTRACT', b, .5), .3)), hr.outputs[0]); ro = N.math('ADD', N.math('MULTIPLY', ro, .36), .42-.14*oiliness, clamp=True); wet = N.math('MULTIPLY', hr.outputs[1], head)
    ro = N.fmix(wet, ro, .10); sm = N.fmix(head, .5, hr.outputs[2])
    p = N.n('ShaderNodeBsdfPrincipled', {'Base Color': col, 'Roughness': ro, 'IOR': 1.42, 'Specular IOR Level': .5, 'Normal': bn, 'Subsurface Weight': min(1., sss)*.80, 'Subsurface Radius': (1., .34, .16) if not dark else (1., .42, .24), 'Subsurface IOR': 1.4, 'Subsurface Anisotropy': .8,
                                             'Subsurface Scale': N.math('MULTIPLY', N.math('ADD', N.math('MULTIPLY', sm, 1.1), .45), .0030*sss if not dark else .0021*sss),
                                             'Coat Weight': N.fmix(wet, N.math('MULTIPLY', N.math('SUBTRACT', 1., ro), .05+.38*oiliness), 1.), 'Coat Roughness': N.fmix(wet, .40-.17*oiliness, .05), 'Coat IOR': 1.45, 'Coat Normal': bn}, subsurface_method='RANDOM_WALK_SKIN')
    N.set(N.out.inputs[0], p)
    fo = N.math('MULTIPLY', N.math('MULTIPLY', N.math('SUBTRACT', N.img(fn['fold'], mp, True).outputs[0], .5), .006*fold), head)
    N.set(N.out.inputs[2], N.n('ShaderNodeDisplacement', {'Height': fo, 'Midlevel': 0., 'Scale': 1.})); N.m.displacement_method = 'DISPLACEMENT'      # wrinkles, lid crease and lip roll are real geometry
    # inner mouth / sockets
    I = _N(human.name+'_inner'); q = I.n('ShaderNodeBsdfPrincipled', {'Base Color': I.mix(I.noise(I.n('ShaderNodeAttribute', attribute_name='rest').outputs['Vector'], 220, 3), (.20, .035, .03, 1), (.36, .09, .075, 1)), 'Roughness': .22, 'Subsurface Weight': 1., 'Subsurface Radius': (1, .25, .15), 'Subsurface Scale': .002, 'Coat Weight': .6, 'Coat Roughness': .08}); I.set(I.out.inputs[0], q)
    me.materials.clear(); me.materials.append(N.m); me.materials.append(I.m); n = len(me.polygons)
    if n == len(T['isl']): me.polygons.foreach_set('material_index', np.isin(T['isl'], (T['eL'], T['eR'], T['mouth'])).astype('i4'))
    hm = me.attributes.get('headmask') or me.attributes.new('headmask', 'FLOAT', 'FACE')
    if n == len(T['isl']): hm.data.foreach_set('value', (T['isl'] == T['head']).astype('f4'))
    if 'subsurf' in ob.modifiers: ob.modifiers['subsurf'].render_levels = subdiv
    me.update(); return N.m


# ------------------------------------------------------------------ EYES
IRIS = dict(brown=((.105, .042, .016), (.235, .105, .038), (.020, .009, .005)), darkbrown=((.040, .017, .008), (.095, .040, .017), (.010, .005, .003)), hazel=((.16, .080, .025), (.20, .155, .062), (.030, .022, .014)),
            green=((.17, .105, .035), (.122, .142, .082), (.022, .030, .022)), blue=((.20, .17, .10), (.130, .190, .255), (.020, .034, .060)), grey=((.20, .175, .13), (.235, .275, .30), (.030, .038, .046)), amber=((.27, .125, .030), (.30, .17, .05), (.045, .022, .010)))
RL = 5.45                                                                                  # iris radius mm

def bake_eye(color='brown', redness=.35, age=0., seed=1, R=15., pupil=1.75, res=2048):
    """Front projection of one eyeball (+-R mm): iris with fibres/crypts/limbal ring and veined sclera. returns dict(color, height)"""
    import cv2
    key = hashlib.md5(json.dumps([VERSION, RL, 16, color, redness, age, seed, round(R, 2), pupil, res]).encode()).hexdigest()[:12]; fn = {k: os.path.join(CACHE, f'eye_{color}_{key}_{k}.png') for k in ('color', 'height')}
    if all(os.path.exists(f) for f in fn.values()): return fn
    os.makedirs(CACHE, exist_ok=True); rng = np.random.default_rng(seed*7+3); g = (np.arange(res)+.5)/res*2*R-R; x, y = np.meshgrid(g, -g); x = x.astype('f4'); y = y.astype('f4'); r = np.hypot(x, y); a = np.arctan2(y, x); t = (r-pupil)/(RL-pupil)
    P = lambda fa, fr, o=0: np.stack([np.cos(a)*fa+o, np.sin(a)*fa+o*.7, r*fr], -1)
    c0, c1, cl = (np.array(q, 'f4') for q in IRIS[color]); wa = _noise3(P(1.6, .5), 1., seed+1, 2)*.09
    aa = a+wa*np.clip(t, 0, 1); Q = lambda fa, fr, o=0: np.stack([np.cos(aa)*fa+o, np.sin(aa)*fa+o*.7, r*fr], -1)
    f1 = _noise3(Q(17, .30), 1., seed+2, 2); f2 = _noise3(Q(38, .45, 5), 1., seed+3, 2); fib = np.clip(1-np.abs(f1)*1.7, 0, 1)**1.6*.6+np.clip(1-np.abs(f2)*1.7, 0, 1)**1.5*.4
    big = _noise3(P(2.6, .35, 9), 1., seed+4, 2); col_r = .30+.05*_noise3(P(4, 0, 3), 1., seed+5, 2)                       # collarette radius
    k = np.clip(_ss(col_r-.10, col_r+.28, t+.10*f1), 0, 1); ic = c0*(1-k[..., None])+c1*k[..., None]; ic = ic*(.42+.95*fib+.22*big)[..., None]
    ring = np.exp(-((t-col_r)/.05)**2); ic = ic*(1+.40*ring)[..., None]; cry = np.clip(_noise3(P(5.5, 1.0, 2), 1., seed+6, 1)-.35, 0, 1)*np.exp(-((t-.42)/.20)**2); ic = ic*(1-.95*np.clip(cry*1.6, 0, .85))[..., None]
    fur = np.exp(-((t-.72-.02*big)/.012)**2)*.5+np.exp(-((t-.60-.02*big)/.010)**2)*.35; ic = ic*(1-.30*fur)[..., None]
    lim = _ss(.74, 1.02, t+.05*f1); ic = ic*(1-lim[..., None]*.88)+cl*lim[..., None]*.88; ruff = np.exp(-((t-.0)/.035)**2); ic = ic*(1-.85*ruff[..., None]); pup = 1-_ss(-.03, .005, t+.012*f1); ic = ic*(1-pup[..., None])+.0006*pup[..., None]
    # sclera
    p3 = np.stack([x, y, x*0+seed*3.1], -1); m1 = _noise3(p3, 3.2, seed+8, 3); m2 = _noise3(p3, .7, seed+9, 2); corner = _ss(5., 12.5, np.abs(x))
    sc = np.array([.56, .495, .435], 'f4')*(1-.28*max(0., age-.3))*(1+.05*m1+.02*m2)[..., None]; red = redness*(.12+1.0*corner)+.05*m1; sc = sc*np.exp(-np.clip(red, 0, 2)[..., None]*np.array([.12, .62, .60], 'f4')); sc = sc*np.exp(-(.05+.42*age)*np.array([.10, .22, .75], 'f4'))
    vein = np.zeros((res, res), np.uint8); px = res/(2*R)
    def walk(px0, py0, an, ln, wd, lev):
        n = int(ln/.22); X, Y = px0, py0; pts = [(X, Y)]; dr = 0
        for i in range(n):
            dr = dr*.72+rng.normal(0, .30); an2 = an+dr; X += math.cos(an2)*.22; Y += math.sin(an2)*.22; pts.append((X, Y))
            if lev < 3 and rng.random() < .045: walk(X, Y, an+rng.choice([-1, 1])*rng.uniform(.35, .9), ln*rng.uniform(.3, .6), wd*.65, lev+1)
        q = np.array(pts); q = np.stack([(q[:, 0]+R)*px, (R-q[:, 1])*px], 1); val = int(np.clip(70+130*wd*rng.uniform(.5, 1.2), 25, 230)); lay = np.zeros_like(vein); cv2.polylines(lay, [(q*16).astype(np.int32)], False, val, max(1, int(round(wd*3.2))), cv2.LINE_AA, 4); np.maximum(vein, lay, out=vein)
    for s in (-1, 1):
        for i in range(int(9+12*redness)): an0 = rng.uniform(-.95, .95); X0 = s*14.*math.cos(an0*.9); Y0 = 14.*math.sin(an0*.9)*.75; walk(X0, Y0, math.atan2(-Y0*.75+rng.normal(0, 1.5), -X0), rng.uniform(3.5, 8.5), rng.uniform(.35, 1.), 0)
    v = cv2.GaussianBlur(vein.astype('f4')/255, (0, 0), 1.3)+.7*cv2.GaussianBlur(vein.astype('f4')/255, (0, 0), 5); v = v*_ss(6.2, 9., r); sc = sc*np.exp(-(v*(.8+1.3*redness))[..., None]*np.array([.30, 1.15, 1.0], 'f4'))
    mixl = _ss(RL-.65, RL+.75, r+.16*m2+.14*m1); sc = sc*(1-.40*_ss(2.2, 6.2, np.abs(y+.6)))[..., None]*(1-.38*_ss(6.5, 12.5, np.abs(x)))[..., None]; sc2 = sc*(1-(1-_ss(RL, RL+1.8, r))[..., None]*np.array([.30, .24, .18], 'f4')); 
    if age > .5: arc = np.exp(-((r-RL+.55)/.45)**2)*(age-.5)*.8; ic = ic*(1-arc[..., None])+np.array([.36, .38, .38], 'f4')*arc[..., None]
    c = ic*(1-mixl[..., None])+sc2*mixl[..., None]; c = c*(1-.42*_ss(1.0, 4.2, y))[..., None]*(1-.16*(1-mixl))[..., None];      # contact shadow of the upper lid and lashes
    H = np.where(r < RL, .5+.35*(fib-.5)-.5*np.clip(cry*1.5, 0, .8)+.2*ring, .5+.04*m2+.05*v)
    cv2.imwrite(fn['color'], (np.clip(_srgb(c), 0, 1)*255+.5).astype('u1')[..., ::-1]); cv2.imwrite(fn['height'], (np.clip(H, 0, 1)*65535).astype('u2')); return fn


def _eye_fit(human, side):
    """eyeball centre + radius (mm). Starts at the bone head; shifted so that the lower lid just touches the iris and the upper lid
    covers its top, radius from the inner lid margin (rings 0..1)."""
    T = topo(); c = np.array(human.rig.data.bones['eye.'+side].head_local); V = human.bl(human.V0); q = V[T['eye'+side][2]]; m = np.argsort(np.abs(q[:, 0]-c[0])); mid = np.median(q[:, 2])
    zb = q[[i for i in m if q[i, 2] < mid][:2], 2].mean(); zt = q[[i for i in m if q[i, 2] > mid][:2], 2].mean(); want = max(zb+(RL-.25)*1e-3, zt-(RL-1.1)*1e-3) if zt-zb > .0085 else zt-(RL-1.9)*1e-3 if zt-zb > .0065 else (zt+zb)/2+.0006
    c = c+np.array([0, 0, np.clip(want-c[2], -.0035, .0035)]); d = np.linalg.norm(V[np.concatenate(T['eye'+side][0:2])]-c, axis=1); return c, float(np.percentile(d, 22))*1000

def _revolve(prof, seg=128):
    """prof (r,z) mm from front pole to back; returns verts (x right, y up, z forward) and quads"""
    an = np.arange(seg)/seg*2*np.pi; V = [(0, 0, prof[0][1])]
    for r, z in prof[1:]: V += [(r*math.cos(q), r*math.sin(q), z) for q in an]
    F = [(0, 1+i, 1+(i+1) % seg) for i in range(seg)]
    for k in range(len(prof)-2): F += [(1+k*seg+i, 1+(k+1)*seg+i, 1+(k+1)*seg+(i+1) % seg, 1+k*seg+(i+1) % seg) for i in range(seg)]
    return np.array(V, 'f8'), F

def _outward(me):
    """consistent outward normals per closed/open shell (glass and subsurface depend on them)"""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()

def _surf(r, R, bulge): return np.sqrt(np.maximum(R*R-r*r, 0))+bulge*np.where(r < 6.9, (1-np.minimum(r/6.9, 1)**2)**2, 0)

def apply_eyes(human, color='brown', redness=.35, age=None, pupil=1.75, seed=1, bulge=1.25, wetness=1., caruncle=True):
    """Replace the MakeHuman eyeballs by layered eyes: ball (concave textured iris, pupil, veined sclera) + wet refracting cornea shell
    + tear meniscus + caruncle. color: brown darkbrown hazel green blue grey amber. pupil radius mm (1.2 bright sun .. 2.6 dim).
    Everything is skinned to eye.L/eye.R (ball) or the lid weights (tear line), so posing the head or look_at() just works. Parts: 'eyes', 'cornea', 'tears'."""
    for k in ('eyes', 'cornea', 'tears'):
        o = human.parts.pop(k, None)
        if o: bpy.data.objects.remove(o, do_unlink=True)
    age = .15 if age is None else age; T = topo(); fits = {s: _eye_fit(human, s) for s in 'LR'}; R = np.mean([f[1] for f in fits.values()]); fn = bake_eye(color, redness, age, seed, 15.5, pupil)
    zl = math.sqrt(R*R-RL*RL); d = zl-.45
    iris = [(0, d-3.0), (pupil*.6, d-3.0), (pupil*.97, d-2.2), (pupil*.985, d-.10), (pupil, d+.16), (pupil+.12, d+.27)]+[(r, d+.27-.30*((r-pupil)/(RL-pupil))) for r in np.linspace(pupil+.3, RL-.1, 14)]
    ball = iris+[(RL+.12, _surf(RL+.12, R, 0)-.10)]+[(R*math.sin(q), R*math.cos(q)-.0) for q in np.linspace(math.asin((RL+.4)/R), math.pi*.80, 40)]
    shell = [(r, _surf(r, R+.07, bulge)) for r in np.linspace(0, 8., 26)]+[((R+.07)*math.sin(q), (R+.07)*math.cos(q)) for q in np.linspace(math.asin(8.2/R), math.pi*.62, 24)]
    def build(prof, key):
        Vs, Fs, G, L = [], [], [], []; o = 0
        for s in 'LR':
            v, f = _revolve(prof); w = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)*1e-3+fits[s][0]; Vs.append(w); Fs += [tuple(i+o for i in q) for q in f]; G.append(np.arange(o, o+len(v))); o += len(v); m = v.copy(); m[:, 0] *= (1 if s == 'L' else -1); L.append(m)
        me = bpy.data.meshes.new(f'{human.name}_{key}'); me.from_pydata(np.concatenate(Vs).tolist(), [], Fs); me.polygons.foreach_set('use_smooth', np.ones(len(Fs), bool)); ob = bpy.data.objects.new(me.name, me); human.col.objects.link(ob)
        L = np.concatenate(L); _outward(me)
        n = np.empty(len(me.polygons)*3, 'f4'); me.polygons.foreach_get('normal', n); c = np.empty(len(n), 'f4'); me.polygons.foreach_get('center', c); n = n.reshape(-1, 3); c = c.reshape(-1, 3); q = c[:, 0] > 0; ctr = np.where(q[:, None], fits['L'][0], fits['R'][0]); far = np.linalg.norm(c-ctr, axis=1) > (R-.3)*1e-3
        if ((n*(c-ctr)).sum(1)[far] < 0).mean() > .5: me.flip_normals()
        me.attributes.new('eyeP', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', L.astype('f4').ravel())
        for s, i in zip('LR', G): ob.vertex_groups.new(name='eye.'+s).add([int(q) for q in i], 1., 'REPLACE')
        m = ob.modifiers.new('rig', 'ARMATURE'); m.object = human.rig; ob.parent = human.rig; human.parts[key] = ob; return ob
    eb, co = build(ball, 'eyes'), build(shell, 'cornea')
    N = _N(human.name+'_eye'); P = N.n('ShaderNodeAttribute', attribute_name='eyeP').outputs['Vector']; uv = N.n('ShaderNodeVectorMath', {0: P, 1: (1/31., 1/31., 0)}, operation='MULTIPLY'); uv = N.n('ShaderNodeVectorMath', {0: uv.outputs[0], 1: (.5, .5, 0)}, operation='ADD').outputs[0]
    sep = N.n('ShaderNodeSeparateXYZ', {0: P}); r2 = N.math('SQRT', N.math('ADD', N.math('POWER', N.math('ABSOLUTE', sep.outputs[0]), 2.), N.math('POWER', N.math('ABSOLUTE', sep.outputs[1]), 2.))); isc = N.n('ShaderNodeMapRange', {0: r2, 1: RL-.5, 2: RL+.4}).outputs[0]
    bn = N.n('ShaderNodeBump', {'Height': N.math('MULTIPLY', N.img(fn['height'], uv, True).outputs[0], .00035), 'Distance': 1., 'Strength': .8})
    N.set(N.out.inputs[0], N.n('ShaderNodeBsdfPrincipled', {'Base Color': N.img(fn['color'], uv).outputs[0], 'Roughness': N.fmix(isc, .55, .42), 'Normal': bn, 'Specular IOR Level': .25, 'Subsurface Weight': N.math('MULTIPLY', isc, 1.), 'Subsurface Radius': (1., .55, .38), 'Subsurface Scale': .0016}))
    eb.data.materials.append(N.m)
    C = _N(human.name+'_cornea'); P = C.n('ShaderNodeAttribute', attribute_name='eyeP').outputs['Vector']; sep = C.n('ShaderNodeSeparateXYZ', {0: P}); r2 = C.math('SQRT', C.math('ADD', C.math('POWER', C.math('ABSOLUTE', sep.outputs[0]), 2.), C.math('POWER', C.math('ABSOLUTE', sep.outputs[1]), 2.)))
    out = C.n('ShaderNodeMapRange', {0: r2, 1: 5.6, 2: 6.8}).outputs[0]; nz = C.math('ADD', C.math('MULTIPLY', C.noise(P, 1.1, 2), .00010), C.math('MULTIPLY', C.noise(P, .28, 1), .00012)); bn = C.n('ShaderNodeBump', {'Height': C.math('MULTIPLY', nz, C.math('ADD', C.math('MULTIPLY', out, .9), .06)), 'Distance': 1., 'Strength': .5*wetness})
    glass = C.n('ShaderNodeBsdfGlass', {'IOR': 1.36, 'Roughness': 0., 'Normal': bn}); tr = C.n('ShaderNodeBsdfTransparent'); film = C.n('ShaderNodeMixShader', {0: C.n('ShaderNodeFresnel', {'IOR': 1.36, 'Normal': bn}).outputs[0], 1: tr.outputs[0], 2: C.n('ShaderNodeBsdfGlossy', {'Roughness': .045, 'Normal': bn}).outputs[0]})
    ball_ = C.n('ShaderNodeMixShader', {0: out, 1: glass.outputs[0], 2: film.outputs[0]}); lp = C.n('ShaderNodeLightPath'); sh = C.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray']); C.set(C.out.inputs[0], C.n('ShaderNodeMixShader', {0: sh, 1: ball_.outputs[0], 2: tr.outputs[0]}).outputs[0])
    co.data.materials.append(C.m); _tears(human, fits, R, caruncle); return eb


def _tears(human, fits, R, caruncle):
    """thin water bead where the lower lid touches the ball + pink caruncle in the inner corner"""
    T = topo(); B = human.bl(human.V); Vs, Fs, mi, WW = [], [], [], []; o = 0
    for s in 'LR':
        c = fits[s][0]; sg = 1 if s == 'L' else -1; ids = T['eye'+s][1]; p = B[ids]; zc = np.median(p[:, 2]); q = p[p[:, 2] < zc-.0007]; iq = ids[p[:, 2] < zc-.0007]; k = np.argsort(q[:, 0]*sg); q = q[k]; iq = iq[k]
        q = _spline_t(q, 60); wi = np.clip(np.round(np.linspace(0, len(iq)-1, 60)).astype(int), 0, len(iq)-1); d = q-c; d /= np.linalg.norm(d, axis=1, keepdims=True); ctr = c+d*(R*1e-3+.00012); t = np.gradient(ctr, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); up = np.cross(t, d); up *= np.sign(up[:, 2:3]); S = 10; taper = np.clip(np.minimum(np.linspace(0, 1, 60), np.linspace(1, 0, 60))*12, .15, 1)
        for i in range(60):
            for j in range(S): an = j/S*2*np.pi; Vs.append(ctr[i]+(d[i]*math.cos(an)*.00020+up[i]*math.sin(an)*.00034)*taper[i]); WW.append(human.W[iq[wi[i]]])
        for i in range(59): Fs += [(o+i*S+j, o+i*S+(j+1) % S, o+(i+1)*S+(j+1) % S, o+(i+1)*S+j) for j in range(S)]; mi += [0]*S
        o += 60*S
        if caruncle:
            i3 = T['eye'+s][3]; im = i3[np.argmin(B[i3, 0]*sg)]; i1 = ids[np.argmin(p[:, 0]*sg)]; m = B[im]*.30+B[i1]*.70+np.array([0, .0012, -.0002]); dd = m-c; m = c+dd*max(1., (R*1e-3-.0002)/np.linalg.norm(dd)); n, l = 22, 32; wob_ = np.random.default_rng(5).uniform(0, 6.28, 6)
            for i in range(n):
                for j in range(l): th, ph = i/(n-1)*np.pi, j/l*2*np.pi; Vs.append(m+np.array([.0026*math.sin(th)*math.cos(ph), .0010*math.sin(th)*math.sin(ph), .0017*math.cos(th)])*(1+.06*math.sin(3*ph+wob_[0]+2*th)+.05*math.sin(6*th+wob_[1])*math.sin(4*ph+wob_[2]))); WW.append(human.W[im])
            for i in range(n-1): Fs += [(o+i*l+j, o+(i+1)*l+j, o+(i+1)*l+(j+1) % l, o+i*l+(j+1) % l) for j in range(l)]; mi += [1]*l
            o += n*l
        # conjunctiva: closes the gap between lid margin and ball in the corners (visible when the eye turns)
        rg = T['eye'+s][0]; pr = B[rg]; ce = pr.mean(0); rg = rg[np.argsort(np.arctan2((pr[:, 2]-ce[2])*2.5, pr[:, 0]-ce[0]))]; pr = B[rg]; n = len(rg); SB, RO = 4, 7
        fr = (np.arange(n*SB)/SB); i0 = fr.astype(int) % n; i1 = (i0+1) % n; f = (fr % 1)[:, None]; pp = pr[i0]*(1-f)+pr[i1]*f; wv = human.W[rg][i0]*(1-f)+human.W[rg][i1]*f; dl = np.linalg.norm(pp-c, axis=1); u = (pp-c)/dl[:, None]; half = np.ptp(pr[:, 0])/2; corner = _ss(.62, 1., np.abs(pp[:, 0]-ce[0])/half); gap = np.clip((dl*1e3-R)/2.6, 0, 1.)*corner
        for k in range(RO):
            t = k/(RO-1); q = u+(np.array([0, -1., 0])-u)*(t*gap*.20)[:, None]; q /= np.linalg.norm(q, axis=1, keepdims=True); e = t*t*(3-2*t); rad = (dl+.0002)*(1-e)+(R*1e-3+.00012-.0004*(k == RO-1))*e; Vs += list(c+q*rad[:, None]); WW += list(wv)
        m_ = n*SB
        for k in range(RO-1): Fs += [(o+k*m_+j, o+k*m_+(j+1) % m_, o+(k+1)*m_+(j+1) % m_, o+(k+1)*m_+j) for j in range(m_)]; mi += [2]*m_
        o += RO*m_
    me = bpy.data.meshes.new(human.name+'_tears'); me.from_pydata([tuple(v) for v in Vs], [], Fs); me.polygons.foreach_set('use_smooth', np.ones(len(Fs), bool)); _outward(me); ob = bpy.data.objects.new(me.name, me); human.col.objects.link(ob); human._skin(ob, np.array(WW)); human.parts['tears'] = ob
    W = _N(human.name+'_tear'); g = W.n('ShaderNodeBsdfGlass', {'IOR': 1.33, 'Roughness': 0.}); t = W.n('ShaderNodeBsdfTransparent'); lp = W.n('ShaderNodeLightPath'); W.set(W.out.inputs[0], W.n('ShaderNodeMixShader', {0: W.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray']), 1: g.outputs[0], 2: t.outputs[0]}).outputs[0])
    K = _N(human.name+'_caruncle'); K.set(K.out.inputs[0], K.n('ShaderNodeBsdfPrincipled', {'Base Color': K.mix(K.noise(K.n('ShaderNodeNewGeometry').outputs['Position'], 1400, 3), (.48, .20, .175, 1), (.56, .29, .255, 1)), 'Roughness': .45, 'Subsurface Weight': 1., 'Subsurface Radius': (1, .3, .2), 'Subsurface Scale': .0012, 'Coat Weight': .45, 'Coat Roughness': .22})); J = _N(human.name+'_conj'); geo = J.n('ShaderNodeNewGeometry'); J.set(J.out.inputs[0], J.n('ShaderNodeBsdfPrincipled', {'Base Color': J.mix(J.noise(geo.outputs['Position'], 900, 3), (.48, .26, .225, 1), (.58, .40, .355, 1)), 'Roughness': .3, 'Subsurface Weight': .6, 'Subsurface Radius': (1, .45, .35), 'Subsurface Scale': .0010, 'Coat Weight': .9, 'Coat Roughness': .05}))
    me.materials.append(W.m); me.materials.append(K.m); me.materials.append(J.m); me.polygons.foreach_set('material_index', np.array(mi, 'i4')); me.update(); return ob

def _spline_t(p, n):
    from scipy.interpolate import PchipInterpolator
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1)+1e-7)]); return PchipInterpolator(d/d[-1], p, axis=0)(np.linspace(0, 1, n))


# ------------------------------------------------------------------ MOUTH
def apply_mouth(human, shade=.5, stain=.3):
    """Enamel teeth (translucent, slightly yellow, wet), gums and tongue. shade 0 dark .. 1 bleached, stain 0..1 yellow. Needs human.standard_parts()."""
    if 'teeth' in human.parts:
        ob = human.parts['teeth']; N = _N(human.name+'_teeth'); im = N.img(_H.tex('teeth_teeth_base'), N.n('ShaderNodeUVMap', uv_map=ob.data.uv_layers[0].name)); sc = N.n('ShaderNodeSeparateColor', {0: im.outputs[0]}, mode='HSV'); gum = N.n('ShaderNodeMapRange', {0: sc.outputs[1], 1: .22, 2: .5}).outputs[0]
        v = N.math('POWER', sc.outputs[2], .55); k = .62+.30*shade; en = N.mix(1., (k, k*(.94-.07*stain), k*(.84-.30*stain), 1), N.n('ShaderNodeCombineColor', {0: v, 1: v, 2: v}), 'MULTIPLY'); col = N.mix(gum, en, N.mix(.45, im.outputs[0], (.42, .13, .11, 1)))
        geo = N.n('ShaderNodeNewGeometry'); bn = N.n('ShaderNodeBump', {'Height': N.math('MULTIPLY', N.noise(geo.outputs['Position'], 700, 2), .0005), 'Distance': 1., 'Strength': .6})
        N.set(N.out.inputs[0], N.n('ShaderNodeBsdfPrincipled', {'Base Color': col, 'Roughness': N.fmix(gum, .20, .30), 'IOR': 1.55, 'Normal': bn, 'Subsurface Weight': .45, 'Subsurface Radius': (1, .75, .5), 'Subsurface Scale': .0010, 'Coat Weight': .35, 'Coat Roughness': .12, 'Alpha': im.outputs[1]})); ob.data.materials.clear(); ob.data.materials.append(N.m)
        px = N.n('ShaderNodeSeparateXYZ', {0: N.n('ShaderNodeAttribute', attribute_name='rest').outputs['Vector']}); back = N.n('ShaderNodeMapRange', {0: N.math('ABSOLUTE', px.outputs[0]), 1: .007, 2: .024}).outputs[0]
        co = np.empty(len(ob.data.vertices)*3, 'f4'); ob.data.vertices.foreach_get('co', co); _rest_attr(human, ob, co.reshape(-1, 3))
        pr = next(n for n in N.t.nodes if n.type == 'BSDF_PRINCIPLED'); N.set(pr.inputs['Base Color'], N.mix(back, N.mix(N.n('ShaderNodeMapRange', {0: N.noise(geo.outputs['Position'], 160, 1), 1: .35, 2: .65, 3: 0., 4: .35}).outputs[0], col, N.mix(1., col, (.93, .86, .72, 1), 'MULTIPLY')), N.mix(1., col, (.55, .42, .34, 1), 'MULTIPLY')))      # molars fall off into the dark mouth
    if 'tongue' in human.parts:
        ob = human.parts['tongue']
        if not ob.data.get('lowered'):       # the MakeHuman tongue floats at the upper teeth
            co = np.empty(len(ob.data.vertices)*3, 'f4'); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); co += np.array([0, .0035, -.0045], 'f4'); ob.data.vertices.foreach_set('co', co.ravel()); ob.data['lowered'] = 1; ob.data.update()
        N = _N(human.name+'_tongue'); im = N.img(_H.tex('tongue_tongue01'), N.n('ShaderNodeUVMap', uv_map=ob.data.uv_layers[0].name)); geo = N.n('ShaderNodeNewGeometry'); bn = N.n('ShaderNodeBump', {'Height': N.math('MULTIPLY', N.noise(geo.outputs['Position'], 1500, 2), .0004), 'Distance': 1., 'Strength': .7})
        N.set(N.out.inputs[0], N.n('ShaderNodeBsdfPrincipled', {'Base Color': N.mix(.5, im.outputs[0], (.45, .16, .14, 1)), 'Roughness': .35, 'Normal': bn, 'Subsurface Weight': 1., 'Subsurface Radius': (1, .3, .2), 'Subsurface Scale': .003, 'Coat Weight': .5, 'Coat Roughness': .12})); ob.data.materials.clear(); ob.data.materials.append(N.m)


# ------------------------------------------------------------------ GAZE
def look_at(human, target_world, amount=1., max_deg=28., frame=None, lids=True):
    """Turn both eyeballs towards a world-space point (call after pose(); again after changing the pose). Each eye aims on its own, so near
    targets converge naturally. amount 0..1, clamped to max_deg. frame=int keyframes. lids: upper/lower lids follow vertical gaze. returns (yaw,pitch) deg."""
    bpy.context.view_layer.update(); rig = human.rig; res = []; tgt = rig.matrix_world.inverted() @ Vector(target_world)
    for s in 'LR':
        pb = rig.pose.bones['eye.'+s]; par = pb.parent; M = par.matrix @ par.bone.matrix_local.inverted(); hd = M @ pb.bone.head_local; Rp = M.to_3x3().normalized(); f0 = Rp @ Vector((0, -1, 0)); d = (tgt-hd).normalized(); q = f0.rotation_difference(d); ang = min(q.angle*amount, math.radians(max_deg)); q = Quaternion(q.axis, ang) if q.angle > 1e-6 else Quaternion()
        pb.rotation_mode = 'QUATERNION'; pb.matrix = Matrix.Translation(hd) @ (q.to_matrix() @ Rp @ pb.bone.matrix_local.to_3x3()).to_4x4()
        loc = Rp.inverted() @ (q @ f0); pitch = math.degrees(math.asin(max(-1, min(1, loc.z)))); res.append((math.degrees(math.atan2(loc.x, -loc.y)), pitch))
        if frame is not None: pb.keyframe_insert('rotation_quaternion', frame=frame); pb.keyframe_insert('location', frame=frame)
        if lids:
            for bn, k in (('orbicularis03.'+s, .55), ('orbicularis04.'+s, .28)):
                if bn in rig.pose.bones: human.pose({bn: (-pitch*k, 0, 0)}, frame)
    bpy.context.view_layer.update(); return res
