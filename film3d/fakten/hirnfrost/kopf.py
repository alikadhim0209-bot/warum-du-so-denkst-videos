"""Anatomical head for cutaways: right half, cut in the middle, face looks to -X, cut face looks to -Y. Units while building: cm, eye level z=0, cornea x=-.8.
 python3 fakten/hirnfrost/kopf.py        builds the meshes and the painted cut faces -> cache/fakten/hirnfrost/modelle/*.npz, *.png   (needs scikit-image, about 2-3 min)
All organs are signed distance fields (2D outline in the cut plane + shape to the side), turned into closed meshes; the outer skin is the CC0 MakeHuman head of 'lena' with an open mouth."""
import sys, os, math, time
HIER = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HIER)); Z = ROOT+'/cache/fakten/hirnfrost/modelle'
for p in (ROOT+'/fakten', ROOT, ROOT+'/lib'):
    if p not in sys.path: sys.path.insert(0, p)
import numpy as np, cv2
from scipy import ndimage as nd
H_ = .06; X0, X1, Y0, Y1, Z0, Z1 = -4.6, 18., -.6, 8.6, -15.6, 12.3; UNTEN = -15.
PX = 100                                                  # painted cut face: pixels per cm
# ------------------------------------------------------------------ outlines in the cut plane (x, z)
P = dict(
 mund=[(-1.32, -5.55), (-1.15, -6.3), (-.62, -6.15), (-.42, -5.35), (.15, -4.85), (1.1, -4.55), (2.2, -4.45), (3.3, -4.5), (4.3, -4.75), (5.3, -5.35), (6.0, -6.2), (6.35, -7.15), (6.75, -7.75), (7.15, -8.6), (6.6, -9.6), (6.2, -9.9), (5.9, -9.3), (4.5, -8.9), (2.6, -9.05), (1.45, -8.95), (.95, -8.4), (.65, -7.6), (.2, -7.2), (-.05, -7.6), (-.12, -8.4), (-.45, -8.1), (-.7, -7.45), (-1.6, -7.0), (-1.75, -6.3)],
 rachen=[(4.45, -.95), (5.4, -1.35), (6.5, -1.75), (7.35, -2.5), (7.75, -3.6), (7.85, -5.2), (7.95, -7.2), (8.0, -9.2), (8.0, -11.0), (7.75, -12.2), (7.45, -13.2), (7.5, -16.5), (6.0, -16.5), (6.05, -13.4), (6.35, -12.2), (6.55, -11.2), (6.5, -10.2), (6.75, -9.3), (7.2, -8.2), (7.35, -7.4), (7.25, -6.4), (6.85, -5.3), (6.0, -4.35), (4.9, -3.8), (4.4, -3.7), (4.2, -2.5)],
 nase=[(-3.05, -3.95), (-2.35, -4.02), (-1.75, -3.85), (-.6, -3.72), (1.2, -3.72), (3.0, -3.74), (4.6, -3.76), (5.2, -3.0), (5.2, -1.9), (4.75, -.95), (3.6, -.55), (3.05, .1), (2.5, .52), (1.2, .48), (.2, .3), (-.55, -.3), (-1.5, -1.6), (-2.6, -2.45), (-3.2, -2.95), (-3.35, -3.5)],
 keilbeinhoehle=[(3.75, .55), (4.6, .15), (5.3, -.1), (5.55, -.6), (5.0, -.95), (4.2, -.62), (3.65, -.15)],
 stirnhoehle=[(-1.25, .85), (-.75, 1.0), (-.72, 1.7), (-.95, 2.75), (-1.2, 2.6), (-1.32, 1.7)],
 # bone
 basis=[(-2.0, .75), (-1.75, 2.0), (-1.3, 4.2), (-.6, 4.2), (-.55, 2.0), (-.1, 1.15), (.9, .92), (2.6, .95), (3.4, 1.35), (4.25, 1.38), (4.55, .75), (5.05, .5), (5.45, .75), (5.62, 1.5), (5.95, 1.35), (6.35, .25), (7.0, -1.1), (7.65, -2.4), (8.05, -3.35), (7.75, -3.45), (7.1, -2.75), (6.2, -1.75), (5.2, -1.2), (4.3, -.95), (3.35, -.42), (2.9, .3), (2.4, .68), (.9, .66), (-.1, .5), (-.75, -.1), (-1.35, -1.2), (-1.65, -1.15), (-1.75, -.2)],
 gaumen=[(-1.25, -3.55), (-.7, -3.85), (.8, -3.84), (2.6, -3.86), (4.35, -3.92), (4.55, -4.05), (4.3, -4.22), (3.2, -4.18), (2.0, -4.14), (1.0, -4.22), (.3, -4.5), (-.2, -4.95), (-.45, -5.25), (-.85, -5.3), (-1.12, -5.0), (-1.2, -4.4)],
 kiefer=[(.02, -8.75), (.3, -8.55), (.72, -8.55), (.98, -8.95), (1.3, -9.6), (1.42, -10.25), (1.15, -10.72), (.62, -10.72), (.28, -10.35), (.22, -9.8), (.12, -9.3)],
 zahn_o=[(-1.12, -4.95), (-.98, -5.35), (-1.0, -5.75), (-.88, -6.05), (-.78, -6.02), (-.62, -5.6), (-.42, -5.2), (-.28, -4.6), (-.3, -3.98), (-.45, -4.05), (-.75, -4.45)],
 zahn_u=[(.0, -8.65), (-.02, -8.1), (.0, -7.6), (.08, -7.27), (.2, -7.3), (.38, -7.75), (.52, -8.3), (.62, -8.8), (.78, -9.6), (.68, -9.72), (.4, -9.3), (.15, -8.95)],
 zunge=[(.62, -7.55), (.72, -7.15), (1.2, -6.8), (2.1, -6.6), (3.2, -6.55), (4.3, -6.7), (5.3, -7.05), (6.0, -7.75), (6.35, -8.7), (6.3, -9.6), (6.05, -10.4), (5.5, -10.75), (4.4, -10.5), (3.2, -10.35), (2.1, -10.3), (1.5, -10.15), (1.5, -9.6), (1.75, -9.1), (1.95, -8.6), (1.55, -8.15), (1.0, -7.95)],
 zungenbein=[(4.95, -11.0), (5.45, -11.1), (5.6, -11.45), (5.45, -11.85), (5.1, -11.75), (4.9, -11.4)],
 kehldeckel=[(6.0, -11.5), (6.2, -10.7), (6.35, -9.8), (6.62, -8.95), (6.8, -8.85), (6.82, -9.3), (6.68, -10.2), (6.52, -11.0), (6.25, -11.65)],
 schildknorpel=[(5.15, -12.5), (5.45, -12.4), (5.75, -13.3), (5.8, -14.1), (5.5, -14.2), (5.25, -13.4)],
 ringknorpel=[(7.75, -12.6), (8.05, -12.5), (8.15, -13.4), (8.0, -14.1), (7.65, -14.0), (7.6, -13.2)],
 atlas=[(8.45, -4.2), (8.8, -4.15), (8.95, -4.6), (8.8, -5.15), (8.5, -5.1), (8.35, -4.65)],
 axis=[(9.1, -3.75), (9.45, -3.55), (9.85, -3.8), (10.0, -4.6), (10.15, -5.4), (10.4, -6.4), (10.35, -7.25), (9.6, -7.2), (8.85, -7.4), (8.75, -6.6), (8.95, -5.7), (9.02, -4.7)],
 c3=[(8.85, -7.75), (9.6, -7.5), (10.4, -7.6), (10.35, -8.75), (9.6, -8.7), (8.8, -8.95)], c4=[(8.8, -9.3), (9.55, -9.05), (10.35, -9.1), (10.25, -10.3), (9.5, -10.25), (8.7, -10.5)],
 c5=[(8.7, -10.85), (9.45, -10.6), (10.25, -10.65), (10.15, -11.85), (9.4, -11.85), (8.6, -12.1)], c6=[(8.6, -12.45), (9.35, -12.2), (10.15, -12.2), (10.15, -13.4), (9.4, -13.45), (8.6, -13.65)],
 c7=[(8.6, -14.0), (9.35, -13.8), (10.2, -13.75), (10.35, -16.0), (8.7, -16.0)],
 dorn1=[(12.0, -4.6), (12.4, -4.45), (12.6, -4.8), (12.4, -5.2), (12.0, -5.1)], dorn2=[(11.9, -5.75), (12.5, -5.7), (13.1, -6.3), (13.05, -7.0), (12.5, -7.0), (11.85, -6.5)],
 dorn3=[(11.85, -7.6), (12.3, -7.65), (12.7, -8.2), (12.5, -8.5), (11.8, -8.2)], dorn4=[(11.75, -9.1), (12.2, -9.2), (12.6, -9.8), (12.35, -10.05), (11.7, -9.7)],
 dorn5=[(11.65, -10.6), (12.1, -10.75), (12.6, -11.4), (12.3, -11.6), (11.6, -11.2)], dorn6=[(11.6, -12.1), (12.2, -12.3), (12.9, -13.0), (12.6, -13.3), (11.6, -12.8)], dorn7=[(11.7, -13.7), (12.5, -14.0), (13.6, -14.9), (13.3, -15.3), (11.7, -14.5)],
 kanal=[(10.35, -3.6), (10.55, -5.2), (10.7, -7.0), (10.6, -9.0), (10.45, -11.5), (10.4, -13.2), (10.55, -16.5), (11.65, -16.5), (11.5, -13.2), (11.55, -11.0), (11.7, -8.5), (11.8, -6.5), (11.85, -5.0), (11.75, -3.7), (11.2, -3.2)],
 # brain
 balken=[(3.55, 3.55), (3.1, 3.7), (2.85, 4.4), (3.15, 5.2), (4.1, 5.95), (5.6, 6.4), (7.2, 6.35), (8.7, 5.85), (9.8, 5.0), (10.25, 4.25), (10.05, 3.7), (9.55, 3.65), (9.3, 4.15), (8.5, 4.95), (7.2, 5.55), (5.7, 5.75), (4.5, 5.4), (3.75, 4.85), (3.6, 4.3), (3.85, 3.75)],
 mitte=[(3.75, 3.7), (3.55, 4.35), (3.75, 4.95), (4.5, 5.5), (5.7, 5.85), (7.2, 5.65), (8.5, 5.05), (9.3, 4.25), (9.6, 3.7), (9.3, 2.9), (8.6, 2.4), (7.2, 2.0), (6.3, 1.85), (5.6, 1.95), (5.2, 2.05), (4.7, 2.35), (4.2, 3.0)],
 hypophyse=[(4.62, .95), (5.0, .72), (5.4, .95), (5.45, 1.3), (5.28, 1.42), (5.45, 2.1), (5.25, 2.1), (5.12, 1.42), (4.75, 1.35)],
 stamm=[(6.55, 2.35), (7.0, 1.6), (6.75, 1.05), (6.75, .3), (7.05, -.55), (7.7, -1.2), (8.25, -1.55), (8.85, -2.5), (9.7, -3.6), (10.55, -5.0), (10.78, -7.0), (10.68, -9.0), (10.55, -11.5), (10.5, -13.2), (10.65, -16.5), (11.4, -16.5), (11.3, -13.2), (11.3, -11.0), (11.45, -8.5), (11.55, -6.5), (11.35, -4.6), (10.65, -3.2), (9.9, -2.1), (9.45, -1.2), (9.15, -.3), (9.1, .6), (9.25, 1.4), (9.5, 2.3), (9.15, 3.0), (8.0, 2.75)],
 kleinhirn=[(9.95, 1.9), (10.7, 2.45), (11.9, 2.35), (13.2, 1.85), (14.4, 1.05), (15.15, .15), (15.1, -.95), (14.3, -1.9), (13.1, -2.75), (11.9, -3.05), (11.1, -2.75), (10.75, -1.95), (10.55, -1.2), (9.95, -.75), (9.6, -.35), (9.65, .2), (9.5, 1.0)],
 gross=[(-1.4, 1.95), (.3, 1.45), (2.0, 1.42), (3.7, 1.75), (4.5, 2.2), (4.2, 3.0), (3.4, 3.5), (2.8, 4.4), (3.1, 5.25), (4.1, 6.05), (5.6, 6.5), (7.2, 6.45), (8.8, 5.95), (9.9, 5.1), (10.35, 4.25), (10.1, 3.6), (10.0, 3.05), (11.0, 2.95), (12.2, 2.75), (13.5, 2.2), (14.7, 1.4), (15.6, .55), (17.5, 0), (19, 4), (17, 11), (8, 13.5), (0, 11), (-3, 6)])
def glatt(pts, n=8):
    """closed centripetal catmull-rom"""
    p = np.asarray(pts, float); k = len(p); out = []
    for i in range(k):
        a, b, c, d = p[i-1], p[i], p[(i+1) % k], p[(i+2) % k]; ta = 0; tb = ta+np.linalg.norm(b-a)**.5; tc = tb+np.linalg.norm(c-b)**.5; td = tc+np.linalg.norm(d-c)**.5
        for t in np.linspace(tb, tc, n, endpoint=False):
            A1 = (tb-t)/(tb-ta)*a+(t-ta)/(tb-ta)*b; A2 = (tc-t)/(tc-tb)*b+(t-tb)/(tc-tb)*c; A3 = (td-t)/(td-tc)*c+(t-tc)/(td-tc)*d; B1 = (tc-t)/(tc-ta)*A1+(t-ta)/(tc-ta)*A2; B2 = (td-t)/(td-tb)*A2+(t-tb)/(td-tb)*A3; out.append((tc-t)/(tc-tb)*B1+(t-tb)/(tc-tb)*B2)
    return np.array(out)
def sd2(pts, gx, gz, n=8):
    """signed distance (cm, negative inside) to a smooth closed outline on the grid gx x gz"""
    q = glatt(pts, n) if n > 1 else np.asarray(pts, float); X, Z = np.meshgrid(gx, gz, indexing='ij'); d = np.full(X.shape, 1e9, 'f4'); s = np.zeros(X.shape, bool)
    for a, b in zip(q, np.roll(q, -1, 0)):
        e = b-a; wx, wz = X-a[0], Z-a[1]; t = np.clip((wx*e[0]+wz*e[1])/(e @ e+1e-12), 0, 1); d = np.minimum(d, (wx-t*e[0])**2+(wz-t*e[1])**2)
        s ^= ((a[1] > Z) != (b[1] > Z)) & (X < (b[0]-a[0])*(Z-a[1])/(b[1]-a[1]+1e-30)+a[0])
    return (np.sqrt(d)*np.where(s, -1, 1)).astype('f4')
smin = lambda a, b, k: np.minimum(a, b)-np.maximum(k-np.abs(a-b), 0)**2/(4*k)
smax = lambda a, b, k: np.maximum(a, b)+np.maximum(k-np.abs(a-b), 0)**2/(4*k)
st = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def kissen(s, y, r, w):
    """rounded body: outline s, inner radius r, half width w to the side"""
    return (np.sqrt((np.maximum(r+s, 0)/r)**2+(y/w)**2)-1)*min(r, w)
def kapsel(X, Y, Z, a, b, ra, rb=None):
    rb = ra if rb is None else rb; e = [b[i]-a[i] for i in range(3)]; t = np.clip(((X-a[0])*e[0]+(Y-a[1])*e[1]+(Z-a[2])*e[2])/sum(q*q for q in e), 0, 1); return np.sqrt((X-a[0]-t*e[0])**2+(Y-a[1]-t*e[1])**2+(Z-a[2]-t*e[2])**2)-(ra+(rb-ra)*t)
def kette(X, Y, Z, pts, r, k=.2):
    d = None
    for (a, ra), (b, rb) in zip(zip(pts, r), zip(pts[1:], r[1:])): q = kapsel(X, Y, Z, a, b, ra, rb); d = q if d is None else smin(d, q, k)
    return d
def rauschen(form, sigma, seed=0):
    r = np.random.default_rng(seed); q = max(1, int(sigma/3)); a = cv2.GaussianBlur(r.standard_normal((form[0]//q+1, form[1]//q+1)).astype('f4'), (0, 0), sigma/q); a = cv2.resize(a, (form[1], form[0]), interpolation=cv2.INTER_CUBIC); return a/a.std()
# ------------------------------------------------------------------ outer skin -> distance field
def rohkopf(offen=.5):
    f = Z+'/roh.npz'
    if os.path.exists(f): return np.load(f)
    import bpy, human, cast; bpy.ops.wm.read_factory_settings(use_empty=True); c = cast.CAST['lena']; h = human.Human('kopf', c['macro'], c['detail'], {'mouth-open': offen}); h.standard_parts(None, None); out = {}
    for k in ('body', 'eyes'):
        o = h.parts[k]
        for m in o.modifiers:
            if m.type == 'SUBSURF': m.levels = 2 if k == 'body' else 1
        bpy.context.view_layer.update(); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); me.calc_loop_triangles(); q = np.empty(len(me.loop_triangles)*3, 'i8'); me.loop_triangles.foreach_get('vertices', q); out[k] = (np.stack([v[:, 1], -v[:, 0], v[:, 2]], 1)*100, q.reshape(-1, 3))
    a = out['eyes'][0]; m = np.array([a[:, 0].mean(), 0, a[:, 2].mean()]); d = {}
    for k, (v, q) in out.items():
        v = v-m; q = q[v[q][:, :, 2].max(1) > -20]; u, i = np.unique(q, return_inverse=True); d[k+'_v'] = v[u]; d[k+'_f'] = i.reshape(-1, 3)
    np.savez(f, **d); return d
def achsen(h=H_, b=None):
    b = b or (X0, X1, Y0, Y1, Z0, Z1); return [np.arange(b[2*i], b[2*i+1], h).astype('f4') for i in range(3)]
def hautfeld():
    f = Z+'/hautfeld.npy'
    if os.path.exists(f): return np.load(f)
    from scipy.spatial import cKDTree; R = rohkopf(); v, t = R['body_v'], R['body_f']; gx, gy, gz = achsen(); nx, ny, nz = map(len, (gx, gy, gz)); T = v[t]; ok = (T[:, :, 1].max(1) > Y0-1); T = T[ok]; zaehl = np.zeros((nx, ny+1, nz), 'i2')
    a, b, c = T[:, 0], T[:, 1], T[:, 2]; eps = 1.37e-5
    for A, B, C in zip(a, b, c):                          # crossings along y -> inside / outside
        i0, i1 = np.searchsorted(gx, (min(A[0], B[0], C[0])-eps, max(A[0], B[0], C[0])-eps)); k0, k1 = np.searchsorted(gz, (min(A[2], B[2], C[2])-eps, max(A[2], B[2], C[2])-eps))
        if i1 <= i0 or k1 <= k0: continue
        x = gx[i0:i1, None]+eps; z = gz[None, k0:k1]+eps; det = (B[2]-C[2])*(A[0]-C[0])+(C[0]-B[0])*(A[2]-C[2])
        if abs(det) < 1e-12: continue
        l1 = ((B[2]-C[2])*(x-C[0])+(C[0]-B[0])*(z-C[2]))/det; l2 = ((C[2]-A[2])*(x-C[0])+(A[0]-C[0])*(z-C[2]))/det; l3 = 1-l1-l2; m = (l1 >= 0) & (l2 >= 0) & (l3 >= 0)
        if m.any(): y = l1*A[1]+l2*B[1]+l3*C[1]; I, K = np.nonzero(m); J = np.clip(np.ceil((y[m]-Y0)/H_), 0, ny).astype(int); np.add.at(zaehl, (I+i0, J, K+k0), 1)
    n = zaehl.sum(1, keepdims=True); innen = ((n-np.cumsum(zaehl, 1)) % 2 == 1)[:, :ny]; d = (nd.distance_transform_edt(~innen)-nd.distance_transform_edt(innen)).astype('f4')*H_
    N = [T.reshape(-1, 3)]                                # exact distance near the skin
    for q in range(5): u = np.random.default_rng(q).random((len(T), 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1-u, u); N.append(a+(b-a)*u[:, :1]+(c-a)*u[:, 1:])
    tree = cKDTree(np.concatenate(N)); I = np.nonzero(np.abs(d) < .2); q, _ = tree.query(np.stack([gx[I[0]], gy[I[1]], gz[I[2]]], 1), workers=4); d[I] = np.where(innen[I], -1, 1)*np.maximum(q-.012, 0); d = nd.gaussian_filter(d, .8); np.save(f, d); return d
# ------------------------------------------------------------------ field -> mesh with a flat cut face
def netz(f, ax, name, kappe=True, dezim=None):
    from skimage.measure import marching_cubes; gx, gy, gz = ax; h = gx[1]-gx[0]; j = int(np.searchsorted(gy, -1e-4)) if kappe else 0; f = f[:, j:]
    f = np.pad(f, 1, constant_values=.5*h+1e-3); v, t, _, _ = marching_cubes(f, 0.); t = t[:, ::-1]; cap = v[:, 1] < .999 if kappe else np.zeros(len(v), bool)
    v = v-1; v = np.stack([gx[0]+v[:, 0]*h, gy[j]+v[:, 1]*h, gz[0]+v[:, 2]*h], 1)
    if kappe: v[cap, 1] = 0.; v[~cap, 1] = np.maximum(v[~cap, 1], 0)
    kt = cap[t].all(1); np.savez(f'{Z}/{name}.npz', v=v.astype('f4'), t=t.astype('i4'), kappe=kt); print(f'{name}: {len(v)} Punkte, {len(t)} Dreiecke, Schnittfläche {kt.sum()}', flush=True)
def bauen():
    t0 = time.time(); D = hautfeld(); ax = achsen(); gx, gy, gz = ax; X = gx[:, None, None]; Y = gy[None, :, None]; A = np.abs(Y); Zz = gz[None, None, :]; s = {k: sd2(q, gx, gz)[:, None, :] for k, q in P.items()}; print('Umrisse', round(time.time()-t0), flush=True)
    # skin solid without the mouth bag and the eye sockets
    fuell = np.maximum(sd2([(-1.25, -5.35), (-.6, -3.2), (2, -1.8), (6, -2.4), (8.3, -4.5), (8.3, -8.6), (7, -9.4), (1.5, -9.2), (.25, -9.05), (-.1, -8.2), (-.2, -6.9), (-1.2, -6.3)], gx, gz)[:, None, :], A-6.); auge = np.sqrt((X-.75)**2+(A-3.05)**2+(Zz-.0)**2)-1.72; K = np.minimum(D, np.where(D < 3, np.maximum(fuell, -(D+0)*0-9), 9)); aussen = np.minimum(np.minimum(D, fuell), np.maximum(auge, -(X+.35)))
    aussen = np.maximum(aussen, UNTEN-Zz); aussen = nd.gaussian_filter(aussen, .6)
    # hollow spaces
    mund3 = np.empty(D.shape, 'f4')
    for j, y in enumerate(gy): dz = min(.45*(abs(y)/2.2)**2, .45); sh = nd.shift(s['mund'][:, 0], (min(abs(y)/2.6, 1.4)**2*1.6/H_, 0), order=1, mode='nearest'); mund3[:, j] = np.maximum(sh, nd.shift(sh, (0, -dz/H_), order=1, mode='nearest'))
    mund3 = smax(mund3, A-3.45-.2*st(1, 5, X), .5); wo = [(x, y, -4.55) for x, y in BOGEN_O]+[(4.6, 3.0, -4.6)]; wu = [(x, y, -8.72+.05*i) for i, (x, y) in enumerate(BOGEN_U)]+[(5.4, 2.95, -8.3)]
    mund3 = smax(mund3, -np.where(A > .3, np.minimum(kette(X, A, Zz, wo, [.45, .45, .46, .5, .54, .56, .56, .5]), kette(X, A, Zz, wu, [.42, .42, .45, .5, .55, .58, .6, .55])), 9), .15)
    rachen = kissen(s['rachen'], A, .75, 1.35); rachen = np.where(Zz < -11.5, kissen(s['rachen'], A, .72, .85), rachen)
    nase = smax(s['nase'], A-(.55+.85*st(-2.6, 0, X)-.35*st(-1.2, .5, Zz)), .25)
    def muschel(x0, x1, z, dick, ab, y0): u = np.clip((X-x0)/(x1-x0), 0, 1); zz = z+.28*np.sin(u*np.pi)-.12*u; rr = dick*(.45+.55*np.maximum(np.sin(np.clip(u*1.08+.06, 0, 1)*np.pi), 0)**.6); r = np.sqrt(((X-np.clip(X, x0, x1)))**2+((Zz-zz)/1.05)**2+(np.maximum(A-y0, 0)*0+np.minimum(A-y0, 0))**2); return smin(r-rr, np.maximum(np.abs(Zz-zz-.25-.35*np.maximum(A-y0, 0))-.13, np.maximum(y0-A, np.abs(X-(x0+x1)/2)-(x1-x0)/2)), .12)
    muscheln = np.minimum(np.minimum(muschel(-.1, 4.1, -2.95, .47, 0, .62), muschel(.9, 4.15, -1.55, .43, 0, .58)), muschel(2.2, 3.9, -.42, .26, 0, .55)); nase = smax(nase, -muscheln, .08)
    luft = smin(smin(nase, rachen, .15), mund3, .12); nebenh = np.minimum(kissen(s['keilbeinhoehle'], A, .45, .9), kissen(s['stirnhoehle'], A, .2, 1.3))
    # brain space
    boden = np.where(X < 3.2, 2.05, np.where(X < 9.2, -1.1, .9)); boden = nd.gaussian_filter1d(np.broadcast_to(boden, (len(gx), 1, 1)).astype('f4'), .5/H_, axis=0); schaedelinnen = D+1.28
    mitboden = sd2([(-3, 1.25), (.9, 1.0), (2.6, 1.02), (3.4, 1.42), (4.25, 1.45), (4.55, .85), (5.05, .6), (5.4, .85), (5.65, 1.6), (6.0, 1.4), (6.45, .3), (7.1, -1.05), (7.75, -2.35), (8.2, -3.4), (8.3, -4.2), (11.75, -4.6), (11.8, -3.75), (12.7, -3.5), (14.2, -2.6), (15.6, -1.2), (18.5, .5), (19, 14), (-6, 14)], gx, gz, 1)[:, None, :]
    w = st(1.0, 2.6, A); hinten = st(8.5, 10, X); lat = np.where(X > 9, sd2([(9, -3.3), (12, -3.2), (14, -2.3), (15.6, -1.0), (19, 1), (19, 14), (3, 14), (3, -3.3)], gx, gz, 1)[:, None, :], boden-Zz); hoehle = smax(schaedelinnen, mitboden*(1-w)+lat*w, .5)
    # bone
    kalotte = np.maximum(np.maximum(D+.58, -(D+1.22)), -hoehle-.0); schale = smax(D+.55, -hoehle, .06); dach = np.maximum(schale, -(Zz-np.interp(gx, [-4, -1.2, 0, 7, 9, 12, 14, 18], [.9, .9, 1.2, -1.8, -2.6, -3.7, -3.4, -2.2])[:, None, None]))
    dach = np.maximum(dach, -(D+1.0+3*0) if False else -99); hinterkante = sd2([(11.6, -3.75), (12.8, -3.95), (14.3, -3.2), (15.7, -1.9), (16.8, 0), (22, 0), (22, 15), (-8, 15), (-8, 1.0), (6, -1.9), (8.6, -3.4)], gx, gz, 1)[:, None, :]; dick = np.maximum(-(hoehle), hoehle-(.62+.25*np.exp(-((X-15.8)**2+(Zz+.6)**2)/.8))); schaedel = np.maximum(np.maximum(dick, D+.42), hinterkante)
    vorn = st(2.0, 3.2, X); orb = np.sqrt(((X-1.0)/2.2)**2+((A-3.05)/1.95)**2+((Zz-.05)/1.75)**2)-1
    kn = [np.where(X > -9, schaedel, 9)]; kn.append(np.maximum(s['basis'], A-1.3)); kn.append(np.maximum(sd2([(0, 1.5), (4, 1.6), (9, -1.0), (9.5, -3), (7.8, -3.4), (5, -1.5), (3, -.3), (0, .9)], gx, gz)[:, None, :], np.abs(A-3.)-2.0))
    gp = np.empty(D.shape, 'f4')                          # palate + upper jaw: vault goes down to the sides
    for j, y in enumerate(gy): a = abs(y); q = sd2([(-1.25+.62*(a/1.55)**2*1.0, -3.45), (.8, -3.84), (4.35, -3.9), (4.5, -4.05), (4.2, -4.22-.95*(a/2.5)**2), (2., -4.14-.95*(a/2.5)**2), (.5, -4.4-.6*(a/2.5)**2), (-.3+.6*(a/1.55)**2, -5.2), (-.95+.62*(a/1.55)**2, -5.25)], gx, gz) if j % 4 == 0 or j == 0 else q; gp[:, j] = q
    oberk = smax(gp, A-3.1, .3); alv = kette(X, A, Zz, [(-.75, 0, -4.6), (-.55, .9, -4.6), (.3, 1.9, -4.7), (1.8, 2.55, -4.75), (4.2, 2.95, -4.7)], [.42]*5); kn.append(np.where(A < .5, np.minimum(s['gaumen'], np.maximum(oberk, -(X-.2))), np.minimum(oberk, alv)))
    kn.append(np.maximum(kette(X, A, Zz, [(-.9, 1.9, -1.8), (.3, 3.4, -2.4), (1.6, 4.9, -2.0), (4.2, 5.75, -1.7), (7.2, 5.9, -1.55)], [.45, .75, .65, .38, .38]), D+.3)); kn.append(np.maximum(np.maximum(orb-.16, -orb), -(X+1.35))); kn.append(np.maximum(kette(X, A, Zz, [(-.7, 1.35, .3), (-.95, 1.4, -1.6), (-.5, 1.8, -3.3), (.8, 2.5, -4.2)], [.38, .42, .5, .6]), D+.3))
    ast = kette(X, A, Zz, [(.75, 0, -9.7), (.95, 1.1, -9.75), (1.7, 2.35, -9.7), (3.2, 3.35, -9.45), (5.2, 4.25, -9.0), (6.9, 4.8, -8.2), (7.3, 5.1, -5.8), (7.7, 5.35, -2.9)], [.62, .62, .62, .66, .72, .68, .55, .42]); kron = kette(X, A, Zz, [(5.6, 4.6, -7.4), (5.5, 4.95, -4.8), (5.2, 5.1, -3.0)], [.6, .42, .22]); alvu = kette(X, A, Zz, [(.4, 0, -8.9), (.6, 1.0, -8.9), (1.5, 1.95, -8.8), (3.0, 2.6, -8.7), (5.2, 3.3, -8.5)], [.42]*5); kn.append(np.where(A < .5, np.minimum(s['kiefer'], np.maximum(smin(smin(ast, kron, .5), alvu, .5), -(X-1.0)*0-9+18*st(.1, .5, A)*0+9)), np.maximum(smin(smin(ast, kron, .5), alvu, .5), D+.22)))
    for k in ('axis', 'c3', 'c4', 'c5', 'c6', 'c7'): kn.append(smax(s[k], A-.95, .25))
    for k in ('atlas', 'zungenbein'): kn.append(smax(s[k], A-.9, .2))
    for i in range(1, 8): kn.append(kissen(s[f'dorn{i}'], A, .3, .55))
    knochen = kn[0]
    for q in kn[1:]: knochen = np.minimum(knochen, q)
    del kn, gp; zahnf = lambda k, a: smax(s[k], A-a, .1); knochen = np.maximum(np.maximum(knochen, -nebenh), -np.minimum(hoehle, smax(s['kanal'], A-.75, .3))); knochen = np.maximum(knochen, -smin(nase, rachen, .1)+.14*st(.15, .5, A)); knochen = np.maximum(np.maximum(knochen, -np.minimum(orb, 9)), UNTEN-Zz+.0); knochen = np.maximum(knochen, -mund3+.12*st(.15, .5, A)); knochen = np.maximum(knochen, -(orb))
    zo, zu = zahnf('zahn_o', .4), zahnf('zahn_u', .3); knochen = np.maximum(np.maximum(knochen, -zo), -zu)
    print('Knochen', round(time.time()-t0), flush=True); knochen = nd.gaussian_filter(knochen, .5); netz(knochen, ax, 'knochen')
    knorpel = np.minimum(np.minimum(kissen(s['kehldeckel'], A, .16, 1.0), smax(s['schildknorpel'], A-1.6, .2)), smax(s['ringknorpel'], A-1.0, .2)); band = np.full((len(gx), 1, len(gz)), 9., 'f4')
    for a, b in (('axis', 'c3'), ('c3', 'c4'), ('c4', 'c5'), ('c5', 'c6'), ('c6', 'c7')): band = np.minimum(band, np.maximum(np.maximum(s[a]+s[b]-.62, -s[a]), -s[b]))
    knorpel = np.minimum(knorpel, smax(band, A-.9, .2)); netz(np.maximum(nd.gaussian_filter(knorpel, .5), UNTEN-Zz), ax, 'knorpel')
    zunge = np.maximum(kissen(s['zunge'], A, 1.15, 2.35), A-2.3); hirnraum = np.minimum(hoehle, smax(s['kanal'], A-.75, .3))
    gewebe = np.maximum(np.maximum(aussen, -luft), -hirnraum); gewebe = np.maximum(gewebe, -np.maximum(kissen(s['zunge'], A, 1.15, 2.42)-.02, -(-(Zz+8.0)))) ; gewebe = np.maximum(gewebe, -nebenh); gewebe = np.maximum(gewebe, -(knochen+.015)); gewebe = np.maximum(gewebe, -(np.minimum(zo, zu)+.01)); gewebe = np.maximum(gewebe, -(knorpel+.01)); gewebe = np.maximum(gewebe, -np.maximum(auge, D-.2)); netz(gewebe, ax, 'gewebe')
    netz(np.maximum(nd.gaussian_filter(zunge, .6), -np.minimum(knochen, 9)-0), ax, 'zunge'); print('Gewebe', round(time.time()-t0), flush=True); del gewebe
    # membrane that lines the brain space (cream), then the brain
    netz(np.maximum(np.maximum(hirnraum, -(hirnraum+.09)), UNTEN-Zz), ax, 'hirnhaut'); hirn(D, hoehle, s, ax); print('Gehirn', round(time.time()-t0), flush=True); zaehne(); print('fertig', round(time.time()-t0), 's')
def labyrinth(form, h, welle, seed=3, n=14):
    """winding ridges: noise filtered to one wavelength and pushed to +-1 again and again"""
    k = np.sqrt(sum(np.meshgrid(*[np.fft.fftfreq(q, h)**2 for q in form[:2]], np.fft.rfftfreq(form[2], h)**2, indexing='ij'))).astype('f4')*welle; band = np.exp(-((k-1)/.22)**2).astype('f4'); u = np.random.default_rng(seed).standard_normal(form).astype('f4')
    for i in range(n): u = np.fft.irfftn(np.fft.rfftn(u)*band, s=form, axes=(0, 1, 2)).astype('f4'); u = np.tanh(u/u.std()*1.4)
    u = np.fft.irfftn(np.fft.rfftn(u)*band, s=form, axes=(0, 1, 2)).astype('f4'); return u/u.std()
def hirn(D, hoehle, s, ax):
    gx, gy, gz = ax; X = gx[:, None, None]; Y = gy[None, :, None]; A = np.abs(Y); Zz = gz[None, None, :]; q = 2; form = tuple(int(np.ceil(n/q/8)*8) for n in D.shape); L = labyrinth(form, H_*q, 1.85); L = nd.zoom(L, q, order=1)[:D.shape[0], :D.shape[1], :D.shape[2]]
    g = np.sqrt(sum(np.square(d) for d in np.gradient(L, H_)))+.35; ab = np.abs(L)/g; del g, L             # distance to the nearest furrow line
    dc = s['balken']; ring = np.abs(np.mod(dc-1.02+.16*np.sin(X*1.9), 1.02)-.0); ring = np.minimum(ring, 1.02-ring); w = st(1.15, 1.7, dc)*1.+st(.5, 1.1, A); w = np.clip(w, 0, 1); ab = ring*(1-w)+ab*w
    med = np.maximum(s['gross'], 0*A-9); wl = st(.8, 2.4, A); unten = np.where(X < 3.1, 2.25, np.where(X < 9., -.85, 1.5+.12*(9-X)*0)); unten = nd.gaussian_filter1d(np.broadcast_to(unten, (len(gx), 1, 1)).astype('f4'), .35/H_, axis=0); huelle = smax(D+1.5, med*(1-wl)+np.maximum(unten-Zz, -9)*wl, .7); huelle = smax(huelle, .07-Y, .12)
    syl = np.maximum(np.abs((Zz-(1.0+(X-3.)*.42+.25*np.sin(X)))*.92), np.maximum(3.0-X, X-10.)); syl = np.where(A > 3.6, syl, 9.); ab = np.minimum(ab, syl*.8)
    tief = np.clip(1+huelle/1.15, 0, 1); f = smax(huelle, .035+.03*tief-ab-np.maximum(-huelle-.9, 0)*2, .34); f = nd.gaussian_filter(f, .7); v = np.clip(ab/.42, 0, 1)
    netz(f, (gx, gy, gz), 'grosshirn'); R = np.load(Z+'/grosshirn.npz'); i = [(R['v'][:, a]-o)/H_ for a, o in enumerate((X0, Y0, Z0))]; h1 = nd.map_coordinates(huelle, i, order=1); np.savez(Z+'/grosshirn.npz', **R, furche=np.clip(-h1/.55, 0, 1).astype('f4')); del f, ab, tief, v
    kopf = [('balken', .22, .9, 0), ('stamm', .8, 1.15, 0), ('hypophyse', .22, .4, 0), ('mitte', .9, 1.3, 0)]
    for n, r, wd, _ in kopf: f = kissen(s[n], A, r, wd); f = np.maximum(f, UNTEN-Zz) if n == 'stamm' else (np.maximum(np.maximum(f, -(s['balken']+0*A-.0)), -(s['stamm']+0*A)) if n == 'mitte' else f); f = f+0*D[:, :, :]; netz(f, (gx, gy, gz), n)
    # cerebellum: fine leaves, three deep fissures
    cx, cz = 10.6, .15; w_ = np.arctan2(Zz-cz, X-cx); rr = np.sqrt((X-cx)**2+(Zz-cz)**2); welle = np.abs(np.sin(w_*17+.5*np.sin(rr*2)))**.6; k0 = kissen(s['kleinhirn'], A*0, 1, 1); lat = smax(s['kleinhirn']+.55*np.maximum(A-3.2, 0)**2*.3-.35*st(1., 2.6, A), A-4.6, 1.); lat = smax(lat, D+1.45, .4)
    blatt = np.abs(np.sin((Zz*1.0+.28*X+.25*A)*np.pi/.36))**.7; w2 = st(.3, 1.2, A); f = lat+(.11*(1-welle))*(1-w2)+.09*(1-blatt)*w2
    for a in (1.15, .38, -.55, -1.25): f = smax(f, .05-np.abs(np.sin(w_-a))*rr*np.where(np.cos(w_-a) > 0, 1, 9)-.045-np.maximum(3.1+.5*np.cos(a*3)-rr, 0)*2, .2)
    f = np.maximum(f, -(s['stamm']-.06+0*A)*np.where(A < 1.0, 1, 1)-0*A); netz(nd.gaussian_filter(f, .5), (gx, gy, gz), 'kleinhirn')
def zahnform(b, t, h, stufe):
    """one tooth as (vertices, faces): crown with rounded cusps, biting edge at z=0, root upwards; b = width, t = depth"""
    from skimage.measure import marching_cubes; q = .028; x = np.arange(-t*.75, t*.75, q)[:, None, None]; y = np.arange(-b*.72, b*.72, q)[None, :, None]; z = np.arange(-.12, h+.1, q)[None, None, :]; u = z/h; kb = np.interp(u, [-.1, .0, .1, .25, .42, .55, .8, 1], [.80, .86, .97, 1., .86, .74, .55, .3]); kt = np.interp(u, [-.1, .0, .1, .25, .42, .55, .8, 1], [.72, .84, .97, 1., .9, .78, .55, .3] if stufe else [.22, .3, .5, .8, 1., .88, .62, .3])
    r = (np.abs(x/(t/2*kt))**2.8+np.abs(y/(b/2*kb))**2.8)**(1/2.8); f = (r-1)*min(b, t)/2; hk = .13*stufe*(1-np.cos(2*np.pi*(x/t))*np.cos(2*np.pi*(y/b if stufe > 1.1 else 0*y)))/2 if stufe else .03*(y/b)**2; f = smax(f, hk-z, .12); f = smax(f, z-h, .1)
    v, f, _, _ = marching_cubes(np.pad(nd.gaussian_filter(f, .7), 1, constant_values=.1), 0.); return (v-1)*q+np.array([x.min(), y.min(), z.min()]), f[:, ::-1]
BOGEN_O = [(-.88, 0), (-.72, .75), (-.3, 1.42), (.35, 1.92), (1.15, 2.3), (2.25, 2.62), (3.4, 2.85)]; BOGEN_U = [(.12, 0), (.25, .55), (.55, 1.1), (1.1, 1.55), (1.85, 1.95), (2.95, 2.35), (4.1, 2.65)]
def zaehne():
    """teeth of one side: the first incisor is cut open, the others are whole; they stand on two arcs"""
    ax = achsen(.025, (-1.5, 1.2, -.1, .5, -10.2, -3.6)); gx, gy, gz = ax; A = np.abs(gy)[None, :, None]; f = np.minimum(smax(sd2(P['zahn_o'], gx, gz)[:, None, :], A-.36, .14), smax(sd2(P['zahn_u'], gx, gz)[:, None, :], A-.27, .12)); netz(f, ax, 'schneidezahn'); V = []; F = []; n0 = 0
    G = [(.66, .62, 2.1, 0), (.72, .75, 2.3, 0), (.68, .85, 2.0, 1), (.68, .88, 2.0, 1), (1.0, 1.0, 1.9, 1.3), (.95, 1.0, 1.8, 1.3)]; bo, bu = BOGEN_O, BOGEN_U
    for oben, B in ((1, bo), (0, bu)):
        for i, (b, t, h, stufe) in enumerate(G):
            x, y = B[i+1]; a, c = B[i], B[min(i+2, 6)]; r = math.atan2(c[1]-a[1], c[0]-a[0]); b = b*(1 if oben else .92 if i else .8); v, q = zahnform(b*.97, t*(1 if oben else .92), h, stufe); R = r-math.pi/2; co, si = math.cos(R), math.sin(R); z0 = -5.98+.05*(i > 0)+.03*i if oben else -7.32-.06*i
            w = np.stack([x+v[:, 0]*co-v[:, 1]*si, y+v[:, 0]*si+v[:, 1]*co, z0+v[:, 2]*(1 if oben else -1)], 1); V.append(w); F.append(n0+(q if oben else q[:, ::-1])); n0 += len(w)
    np.savez(Z+'/zaehne.npz', v=np.concatenate(V).astype('f4'), t=np.concatenate(F).astype('i4'), kappe=np.zeros(sum(map(len, F)), bool))
# ------------------------------------------------------------------ painted cut faces
def malen(D, ax):
    t0 = time.time()
    from kern import rgb; srgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], 'f4')/255; gx, gy, gz = ax; j0 = int(np.searchsorted(gy, -1e-4)); w, h = int((X1-X0)*PX), int((Z1-Z0)*PX); px = X0+(np.arange(w)+.5)/PX; pz = Z1-(np.arange(h)+.5)/PX
    fu = sd2([(-1.25, -5.35), (-.6, -3.2), (2, -1.8), (6, -2.4), (8.3, -4.5), (8.3, -8.6), (7, -9.4), (1.5, -9.2), (.25, -9.05), (-.1, -8.2), (-.2, -6.9), (-1.2, -6.3)], gx, gz); inn = np.minimum(D[:, j0], fu) < 0; sch = cv2.resize(inn.astype('f4'), None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC) > .5; dd = (nd.distance_transform_edt(~sch)-nd.distance_transform_edt(sch)).astype('f4')*H_/3; dd = nd.gaussian_filter(dd, 1.5)[1::3, 1::3]
    d = nd.map_coordinates(dd, np.meshgrid((px-X0)/H_, (pz-Z0)/H_, indexing='ij'), order=3).T.astype('f4'); s = {k: cv2.resize(sd2(P[k], px[::4], pz[::4]).T, (w, h), interpolation=cv2.INTER_CUBIC) for k in P}; Xp, Zp = np.meshgrid(px, pz)
    n1 = rauschen((h, w), 3, 1); n2 = rauschen((h, w), 9, 2); n3 = rauschen((h, w), 28, 3); fein = rauschen((h, w), 1.2, 4)
    def misch(a, b, t): return a*(1-t[..., None])+b*t[..., None]
    def flaeche(c): return np.broadcast_to(srgb(c), (h, w, 3)).copy()
    def sichern(name, im, hoehe=None): print(name, round(time.time()-t0)); cv2.imwrite(f'{Z}/{name}.png', (np.clip(im[..., ::-1], 0, 1)*255).astype('u1')); hoehe is None or cv2.imwrite(f'{Z}/{name}_h.png', (np.clip(hoehe, 0, 1)*255).astype('u1'))
    def fasern(winkel, frequenz, seed, laenge=26):       # stretched noise along a direction field: muscle
        r = np.random.default_rng(seed).standard_normal((h//2, w//2)).astype('f4'); r = cv2.GaussianBlur(r, (0, 0), frequenz); a = cv2.resize(winkel.astype('f4'), (w//2, h//2)); mx, mz = np.meshgrid(np.arange(w//2, dtype='f4'), np.arange(h//2, dtype='f4')); acc = 0; c_, s_ = np.cos(a), -np.sin(a)
        for t in np.linspace(-laenge, laenge, 27): acc = acc+cv2.remap(r, mx+c_*t.astype('f4') if False else (mx+c_*np.float32(t)), mz+s_*np.float32(t), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        acc = cv2.resize(acc, (w, h)); return acc/acc.std()
    # tissue: skin, fat lobes, muscle, mucous lining
    im = flaeche('#c4383c'); win = np.where(Xp > 11, np.pi/2+.35*(Xp-13)*.3, np.where(Zp < -9.4, .12, np.pi/2-.5)); fa = fasern(nd.gaussian_filter(win.astype('f4')[::8, ::8], 6).repeat(8, 0).repeat(8, 1)[:h, :w], 1.6, 5); im = im*(1+.13*np.clip(fa, -2, 2))[..., None]; im = misch(im, srgb('#f2b9a4'), .45*st(1.2, 2.2, fa)); fettd = .34+.18*st(-1.5, -4, Zp)*st(6, 0, Xp)+.03*n3+.16*st(1.5, 3, Zp)+.25*st(-9.8, -10.6, Zp)*st(8, 5, Xp)+.35*st(12.5, 14, Xp)*st(-2, -4, Zp)
    v = cv2.distanceTransform((np.abs(rauschen((h, w), 7, 8)) > .10).astype('u1'), cv2.DIST_L2, 3)/PX; fett = flaeche('#f7c65c')*(1-.16*np.exp(-v/.02))[..., None]*(1+.04*n2)[..., None]; fettd = fettd*(1-.75*np.exp(-((Xp+1.3)**2+(Zp+5.9)**2)/2.2)-.7*np.exp(-((Xp+.6)**2+(Zp+8.3)**2)/.8)); im = misch(im, fett, st(-fettd-.05, -fettd+.03, d)); haut = flaeche('#f0b796')*(1+.025*n1)[..., None]; im = misch(im, haut, st(-.17, -.13, d)); im = misch(im, srgb('#d98a6c'), st(-.045, -.02, d))
    luft = np.minimum(np.minimum(s['mund'], s['rachen']), s['nase']); im = misch(im, srgb('#ee8b8b')*(1+.0*n1[0, 0]), st(.30, .22, luft)*st(-.1, -.2, d)); im = misch(im, srgb('#d4545c'), st(.07, .03, luft)*st(-.05, -.1, d)); weich = s['gaumen']; im = misch(im, srgb('#f5dcc0'), st(.10, .04, np.minimum(np.minimum(weich, s['kiefer']), s['basis']))*.6); sichern('gewebe', im, .5+.10*np.clip(fa, -2, 2)*st(-.5, -.6, d)+.12*np.exp(-v/.03)*-1*st(-fettd-.05, -fettd+.03, d))
    # bone: hard rim, spongy middle
    kn = np.load(Z+'/_knochen_mitte.npy') if os.path.exists(Z+'/_knochen_mitte.npy') else None; R = np.load(Z+'/knochen.npz'); maske = np.zeros((h, w), 'u1'); tri = R['v'][R['t'][R['kappe']]]; pts = np.stack([(tri[..., 0]-X0)*PX, (Z1-tri[..., 2])*PX], -1).round().astype('i4')
    for q in pts: cv2.fillConvexPoly(maske, q, 1)
    maske = cv2.morphologyEx(maske, cv2.MORPH_CLOSE, np.ones((3, 3), 'u1')); tief = cv2.distanceTransform(maske, cv2.DIST_L2, 5)/PX; tief = cv2.GaussianBlur(tief, (0, 0), 2); schw = rauschen((h, w), 2.6, 11)+.5*rauschen((h, w), 5, 12); loch = st(.35, .85, schw)*st(.13, .21, tief); im = flaeche('#f6ecd2')*(1+.02*n1)[..., None]; im = misch(im, srgb('#ecc79a'), .75*st(.12, .2, tief)); im = misch(im, srgb('#b9573f'), .72*loch); sichern('knochen', im, .8-.6*loch)
    # tongue: fan of muscle fibres from the chin, pink coat
    zx, zz = 1.45, -10.1; wi = np.arctan2(Zp-zz, Xp-zx); fa = fasern(wi, 1.5, 21, 34); q = -s['zunge']; im = flaeche('#c8434a')*(1+.15*np.clip(fa, -2, 2))[..., None]; im = misch(im, srgb('#f1a9a0'), .5*st(.9, 2.0, fa)); im = misch(im, srgb('#ef8f92'), st(.26, .16, q)); im = misch(im, srgb('#e2737c'), st(.07, .03, q)); sichern('zunge', im, .5+.12*np.clip(fa, -2, 2)*st(.2, .3, q))
    # tooth: enamel, dentine, pulp
    q = -np.minimum(s['zahn_o'], s['zahn_u']); kr = ((Zp < -4.95) & (Zp > -5.99-.4)) | ((Zp < -7.2) & (Zp > -8.45)); im = flaeche('#f3dfae')*(1+.02*n1)[..., None]; im = misch(im, srgb('#ffffff'), st(.115, .085, q)*kr); im = misch(im, srgb('#dd4d52'), st(.13, .17, q)); sichern('schneidezahn', im)
    # cerebellum: white tree on grey bark
    baum = np.zeros((h, w), 'u1'); zu = lambda a: (int((a[0]-X0)*PX*4), int((Z1-a[1])*PX*4)); r = np.random.default_rng(4); gb = np.zeros((h, w), 'f4')
    def zweig(p, a, l, dk, t):
        e = (p[0]+l*math.cos(a), p[1]+l*math.sin(a)); m = ((p[0]+e[0])/2-.06*l*math.sin(a), (p[1]+e[1])/2+.06*l*math.cos(a)); cv2.polylines(baum, [np.array([[int(q*4) for q in ((c[0]-X0)*PX, (Z1-c[1])*PX)] for c in (p, m, e)], 'i4')], False, 255, max(1, int(dk*PX)), cv2.LINE_AA, 2)
        if t: n = 4 if t == 3 else 3; [zweig((p[0]+(e[0]-p[0])*u, p[1]+(e[1]-p[1])*u), a+sg*r.uniform(.45, .75), l*r.uniform(.34, .46), dk*.42, t-1) for i, u in enumerate(np.linspace(.4, .92, n)) for sg in ((1, -1) if t > 1 else ((-1)**i,))]; zweig(e, a+r.uniform(-.2, .2), l*.42, dk*.55, t-1)
    for a, l in ((1.45, 1.35), (.95, 1.9), (.42, 2.8), (-.05, 3.0), (-.5, 2.5), (-.95, 2.1), (-1.45, 1.5)): zweig((10.35, .1), a, l*.92, .17, 3)
    kern_ = np.exp(-((Xp-10.7)**2+(Zp-.1)**2)/.35); weiss = np.clip(cv2.GaussianBlur(baum, (0, 0), 1.2).astype('f4')/255+1.4*st(.35, .7, kern_), 0, 1)*st(.10, .2, -s['kleinhirn']); im = flaeche('#d98a83')*(1+.03*n1)[..., None]; im = misch(im, srgb('#b95f60'), st(.12, .02, -s['kleinhirn'])*.6); im = misch(im, srgb('#fff3df'), weiss); sichern('kleinhirn', im, .4+.25*weiss)
    # white bridge, brain stem, middle part
    fa = fasern(np.where(Zp < -1.2, np.pi/2+.35, np.pi/2-.1), 1.6, 31, 30); im = flaeche('#fbe9cf')*(1+.03*np.clip(fa, -2, 2))[..., None]; sichern('balken', im, .5+.05*fa); bruecke = np.exp(-(((Xp-7.45)/.75)**2+((Zp-.1)/.95)**2)**2); im = flaeche('#f4d3b0')*(1+.045*np.clip(fa, -2, 2))[..., None]; im = misch(im, srgb('#eab392'), bruecke*.85); im = misch(im, srgb('#c96a62'), .5*st(.10, .03, -s['stamm'])); sichern('stamm', im, .5+.08*fa)
    im = flaeche('#c97e78')*(1+.03*n2)[..., None]; th = np.sqrt(((Xp-7.1)/1.45)**2+((Zp-3.35-.1*(Xp-7))/.85)**2); im = misch(im, srgb('#edb7a3'), st(1.06, .98, th)); im = misch(im, srgb('#f3cdb6'), .8*st(.36, .2, np.sqrt(((Xp-6.5)/1.3)**2+(Zp-3.5)**2))); fx = np.abs(np.sqrt(((Xp-6.9)/2.75)**2+((Zp-3.0)/1.95)**2)-1)*2.2; im = misch(im, srgb('#fff0d8'), st(.2, .13, fx)*(Zp > 2.6)); im = misch(im, srgb('#9c4a50'), .55*st(.0, .35, (Xp-6.2)*.25+(2.9-Zp))*st(1.0, 1.15, th)); sichern('mitte', im, .5+.3*st(1.06, .8, th))
if __name__ == '__main__': os.makedirs(Z, exist_ok=True); rohkopf(); D = hautfeld(); {'malen', 'zaehne'} & set(sys.argv) or bauen(); 'zaehne' in sys.argv and (zaehne(), sys.exit()); 'netze' in sys.argv or malen(D, achsen())
