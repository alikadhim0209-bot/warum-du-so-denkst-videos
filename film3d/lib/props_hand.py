"""A real (MakeHuman) hand with skin for the inserts.
hand(contacts, wrist, dir, palm, side='R', ...) places the wrist, points the hand and solves the finger joints so that the finger tips reach the given world points."""
import math, os
import numpy as np, bpy
from mathutils import Matrix, Vector, Quaternion
from scipy.optimize import minimize
import props as p
def _frame(f, n): f = np.asarray(f, float)/np.linalg.norm(f); n = np.asarray(n, float); n = n-f*(n @ f); n /= np.linalg.norm(n); return np.stack([f, n, np.cross(f, n)], 1)
def _rot(ax, a): ax = ax/np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K @ K
def _anlegen(h, S, box, tg, A, FK, R, t, pn, ac):
    """close the hand round a solid box: every finger pad touches its point on the surface, no skin inside the box.  box = (4x4 world matrix, lo, hi); changes A, returns the new wrist pose"""
    from scipy.optimize import least_squares
    M, lo, hi = np.array(box[0]), np.asarray(box[1], float), np.asarray(box[2], float); Mi = np.linalg.inv(M); V = np.array([tuple(x) for x in h.bl(h.V0)[:13380]]); W = h.W[:13380]
    nm = [f'finger{k}-{j}{S}' for k in range(1, 6) for j in (1, 2, 3)]; col = [h.bones.index(n) for n in nm]; hv = [i for i, b in enumerate(h.bones) if b.endswith(S) and any(q in b for q in ('finger', 'wrist', 'metacarpal'))]; use = np.nonzero(W[:, hv].sum(1) > .6)[0]
    X0, w = V[use], W[use][:, col]; J = {k: [np.array(h.rig.data.bones[f'finger{k}-{j}{S}'].head_local) for j in (1, 2, 3)]+[np.array(h.rig.data.bones[f'finger{k}-3{S}'].tail_local)] for k in range(1, 6)}
    pad = {}
    for k in tg:       # skin of the finger pad: on the bending side of the last bone, a little behind the tip
        a, b = J[k][2], J[k][3]; d = b-a; L = np.linalg.norm(d); d /= L; s = pn if k > 1 else pn*.45-ac; s = s-d*(s @ d); s /= np.linalg.norm(s); q = X0-a; u = q @ d/L; m = (w[:, (k-1)*3+2] > .7) & (u > .45) & (u < 1.05); g = np.where(m, q @ s-.35*np.abs(q @ np.cross(d, s))-.004*np.abs(u-.80), -9); pad[k] = np.argsort(-g)[:6]
    def pose(x):
        Y = np.zeros_like(X0); rest = 1-w.sum(1)
        for k in range(1, 6):
            q = x[(k-1)*4:k*4]; _, ax, sp = FK[k]; P = J[k]; D = np.eye(3); c = P[0]
            for j, D_ in enumerate((_rot(sp, q[0]) @ _rot(ax[0], q[1]), _rot(ax[1], q[2]), _rot(ax[2], q[3]))):
                if j: c = c+D @ (P[j]-P[j-1])
                D = D @ D_; Y += w[:, (k-1)*3+j, None]*((X0-P[j]) @ D.T+c)
        Y += rest[:, None]*X0; r = x[20:23]; n = np.linalg.norm(r); Q = (_rot(r, n) if n > 1e-9 else np.eye(3)) @ R; o = np.array(h.rig.data.bones['wrist'+S].head_local); return (Y-o) @ Q.T+R @ o+t+x[23:26]*.01, Q, o
    x0 = np.concatenate([np.concatenate([A[k] for k in range(1, 6)]), np.zeros(6)]); T = {k: Mi[:3, :3] @ np.asarray(v, float)+Mi[:3, 3] for k, v in tg.items()}
    LO = np.array([-.6, -.6, -.3, -.3]+[-.22, -.15, .02, .02]*4+[-.9]*3+[-5.]*3); HI = np.array([.7, .7, .8, .8]+[.22, 1.5, 1.7, 1.0]*4+[.9]*3+[5.]*3); x0 = np.clip(x0, LO+1e-6, HI-1e-6)
    def cost(x):
        Y = pose(x)[0] @ Mi[:3, :3].T+Mi[:3, 3]; q = np.maximum(lo-Y, Y-hi).max(1); e = [np.clip(-q, 0, None)*900]
        for k in T: d = Y[pad[k]].mean(0)-T[k]; e.append(d*np.array((700, 260, 160)))
        f = x[4:20].reshape(4, 4); e += [(x[:4]-(0, .1, .15, .2))*.25, (f[:, 3]-.62*f[:, 2])*.8, np.diff(f[:, 1])*.45, np.diff(f[:, 2])*.45, f[:, 0]*.6, x[20:23]*.25, x[23:26]*.05]; return np.concatenate(e)
    r = least_squares(cost, x0, bounds=(LO, HI), method='trf', max_nfev=60, x_scale='jac'); x = r.x
    for k in range(1, 6): A[k] = x[(k-1)*4:k*4]
    Y, Q, o = pose(x); Z = Y @ Mi[:3, :3].T+Mi[:3, 3]; q = np.maximum(lo-Z, Z-hi).max(1); print('griff: tiefste Stelle mm', round(float(q.min())*1000, 1), 'Abstand mm', {k: round(float(q[w[:, (k-1)*3:(k-1)*3+3].sum(1) > .6].min())*1000, 1) for k in range(1, 6)}, 'Wert', round(float(r.cost), 2))
    return Q, R @ o+t+x[23:26]*.01-Q @ o
def hand(contacts, wrist, dir, palm, side='R', curl=None, who='frau', sleeve='#6d7f8c', skin_kw=None, arm=.16, seed=2, wander=True, box=None):
    """contacts {1: thumb tip, 2: index, .. 5: little} world points (None = free finger with curl[k] degrees); wrist = world point; dir = finger direction; palm = palm normal (world)"""
    import human as H, skin
    mac = dict(frau=dict(gender=0., age=.54, muscle=.45, weight=.45, height=.5), mann=dict(gender=1., age=.65, muscle=.55, weight=.5, height=.5), oma=dict(gender=0., age=.9, muscle=.4, weight=.45, height=.45), opa=dict(gender=1., age=.86, muscle=.5, weight=.55, height=.5), kind=dict(gender=1., age=.27, muscle=.4, weight=.5, height=.5))[who]
    h = H.Human('hand'+side, macro=dict(proportions=.6, **mac)); S = '.'+side; B = h.rig.data.bones; pt = lambda n, t=False: np.array(B[n+S].tail_local if t else B[n+S].head_local); J = {k: [pt(f'finger{k}-{j}') for j in (1, 2, 3)]+[pt(f'finger{k}-3', True)] for k in range(1, 6)}
    w = pt('wrist'); f = J[3][0]-w; f /= np.linalg.norm(f); ac = J[2][0]-J[5][0]; pn = np.cross(f, ac); tip = J[3][3]-J[3][0]; pn *= np.sign((tip-f*(tip @ f)) @ pn); pn /= np.linalg.norm(pn); ac = ac/np.linalg.norm(ac)
    R = _frame(dir, palm) @ _frame(f, pn).T; t = np.asarray(wrist, float)-R @ w; inv = lambda x: R.T @ (np.asarray(x, float)-t); rots = {}; curl = curl or {}
    FK = {}
    for k in range(1, 6):
        P = J[k]; d = [P[i+1]-P[i] for i in range(3)]; d = [x/np.linalg.norm(x) for x in d]
        if k > 1: ax = [np.cross(x, pn) for x in d]; sp = pn
        else: s = pn*.45-ac; ax = [np.cross(x, s) for x in d]; sp = np.cross(d[0], ax[0])
        def fk(q, P=P, ax=ax, sp=sp): D = _rot(sp, q[0]) @ _rot(ax[0], q[1]); c = P[0]+D @ (P[1]-P[0]); D = D @ _rot(ax[1], q[2]); c = c+D @ (P[2]-P[1]); D = D @ _rot(ax[2], q[3]); return c+D @ (P[3]-P[2])
        FK[k] = (fk, ax, sp)
    tg = {k: v for k, v in contacts.items() if v is not None}; A = {k: np.radians(curl.get(k, (0, 20, 28, 18))) for k in range(1, 6)}
    for it in range(14 if wander else 1):       # solve the fingers, then let the wrist follow the remaining error
        res = {}
        for k in tg:
            T = inv(tg[k]); fk = FK[k][0]; a0 = A[k] if k in curl else np.array([0, .4, .5, .35] if k > 1 else [0, .1, .2, .2]); lo = [-.30, -.20, 0, 0] if k > 1 else [-.8, -.7, -.2, -.25]; hi = [.30, 1.6, 1.8, 1.2] if k > 1 else [.8, .8, .9, 1.1]
            r = minimize(lambda q: np.sum((fk(q)-T)**2)*1e4+(.012 if k not in curl else .5)*np.sum((q-a0)**2)+(.05*(q[3]-.62*q[2])**2 if k > 1 else 0), np.clip(A[k], lo, hi), bounds=list(zip(lo, hi)), method='L-BFGS-B'); A[k] = r.x; res[k] = R @ (T-fk(r.x))
        if not res: break
        e = np.mean(list(res.values()), 0)
        if np.linalg.norm(e) < 2e-4: break
        t = t+e*(1 if wander else 0)
    if box: R, t = _anlegen(h, S, box, tg, A, FK, R, t, pn, ac)
    print('hand: Restfehler mm', {k: round(float(np.linalg.norm(v))*1000, 1) for k, v in res.items()})
    for k in range(1, 6):
        a = A[k]; _, ax, sp = FK[k]
        for j, M in enumerate((_rot(sp, a[0]) @ _rot(ax[0], a[1]), _rot(ax[1], a[2]), _rot(ax[2], a[3]))): rots[f'finger{k}-{j+1}{S}'] = M
    for n, M in rots.items(): pb = h.rig.pose.bones[n]; Bm = pb.bone.matrix_local.to_3x3(); pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (Bm.inverted() @ Matrix(M.tolist()) @ Bm).to_quaternion()
    M = Matrix(R.tolist()).to_4x4(); M.translation = Vector(t); h.rig.matrix_world = M
    # keep hand and forearm only
    W = h.W[:13380]; ix = [i for i, b in enumerate(h.bones) if b.endswith(S) and any(q in b for q in ('finger', 'wrist', 'metacarpal', 'lowerarm'))]; h.hide(np.nonzero(W[:, ix].sum(1) < .5)[0])
    kw = dict(brightness=.84, **dict(frau=dict(skin='young_caucasian_female', tone='light'), mann=dict(skin='middleage_caucasian_male', tone='olive'), oma=dict(skin='old_caucasian_female', tone='light', age_wrinkles=.85), opa=dict(skin='old_caucasian_male', tone='light', age_wrinkles=.7), kind=dict(skin='young_caucasian_male', tone='light'))[who]); skin.apply_skin(h, **{**dict(res=1024, subdiv=3, oiliness=.3, redness=.5, seed=seed, seal=False), **kw, **(skin_kw or {})})
    # sleeve round the forearm
    e = pt('lowerarm01'); A = w-e; L = np.linalg.norm(A); A /= L; V = np.array([x for x in h.bl(h.V0)[:13380]]); fa = W[:, [i for i, b in enumerate(h.bones) if b in ('lowerarm02'+S, 'lowerarm01'+S)]].sum(1) > .5; Q = V[fa]; s = (Q-e) @ A; rad = np.linalg.norm(Q-e-s[:, None]*A, axis=1); u = np.cross(A, pn); u /= np.linalg.norm(u); v = np.cross(A, u); th = np.linspace(0, 2*math.pi, 97); g = np.random.default_rng(seed); rows = []; a1 = L-.035
    for i, q in enumerate(np.linspace(a1, a1-arm-.06, 90)):
        m = np.abs(s-q) < .014; r0 = (np.percentile(rad[m], 96) if m.any() else .045); hem = .0025 if q > a1-.022 else 0; rr = r0+.0065+hem+.0025*np.sin(q*170+2.2*np.sin(th+.5)+g.random()*.15)+.0016*np.sin(3*th+q*60); rows.append(e+A*q+rr[:, None]*(np.cos(th)[:, None]*u+np.sin(th)[:, None]*v))
    X = np.array(rows); inn = X[:14][::-1]-0; c0 = e+A*np.linspace(a1, a1-arm-.06, 90)[:14][::-1][:, None]; inn = c0[:, None]+(inn-c0[:, None])*.93; X = np.concatenate([inn, X]); b = p.MB(1); uv = np.stack(np.broadcast_arrays(th[None]*.035, np.arange(len(X))[:, None]*.0024), -1); b.grid((X.reshape(-1, 3) @ R.T+t).reshape(X.shape), p.texmat('aermel'+sleeve, 'Fabric031_1K-JPG_Color.jpg', 'Fabric031_1K-JPG_NormalGL.jpg', .10, sleeve, (.8, .95), 1.2, .2, 1.5), uv, True); o = b.obj('aermel', p._col()); h.rig['hand_seite'] = side; h.rig['aermel'] = o.name; h.rig['kontakt'] = ''.join(str(k) for k in tg); bpy.context.view_layer.update(); return h
# ================================================================== closing the fingers onto a surface
# greifen(h, obj)  after hand(..) and after the object stands in its place: opens / closes the fingers until the skin touches the object (press = 1 mm), thumb opposite.  See its docstring.
# Griff = the numbers behind it, also used by motion.attach (people of actors.py).  Everything is computed in the rest space of the rig, angles in degrees.
def _rots(ax, a):
    """rotation matrices about one axis for an array of degrees"""
    a = np.radians(np.asarray(a, float)); ax = ax/np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3)+np.sin(a)[..., None, None]*K+(1-np.cos(a))[..., None, None]*(K @ K)
def flaechen(obs, zu=None):
    """BVH of all visible meshes of the objects (children included) in world space, or in the space given by the 4x4 matrix `zu` (world -> there): (tree, points, triangles)"""
    from mathutils.bvhtree import BVHTree
    obs = [obs] if isinstance(obs, bpy.types.Object) else list(obs); A = []; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for o in obs: A += [q for q in [o, *o.children_recursive] if q not in A and q.type in ('MESH', 'CURVE', 'SURFACE', 'FONT') and not q.hide_render]
    V = []; T = []; n = 0
    for o in A:
        ev = o.evaluated_get(dg); me = ev.to_mesh()
        if me is None or not len(me.polygons): continue
        v = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', v); M = np.array(zu @ o.matrix_world if zu is not None else o.matrix_world); V.append(v.reshape(-1, 3) @ M[:3, :3].T+M[:3, 3]); me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', t); T.append(t.reshape(-1, 3)+n); n += len(me.vertices); ev.to_mesh_clear()
    if not V: return None, None, None
    V = np.concatenate(V); T = np.concatenate(T); return BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True), V, T
def _streu(Z, Q, frei, n=16):
    """the best candidates, but not all from the same spot"""
    o = []
    for i in np.argsort(Z)[:400]:
        if len(o) >= n: break
        if all(np.abs(Q[i]-Q[j]).max() > 1.5 for j in o) and frei(i): o.append(int(i))
    return o
class Griff:
    AUF, ZU = (-14, 0, 0), (84, 100, 68)                                    # open / closed limits of the three finger joints
    def __init__(s, h, side):
        S = '.'+side; B = h.rig.data.bones; n = 13380; pt = lambda x, t=False: np.array(B[x+S].tail_local if t else B[x+S].head_local, float); s.h, s.side = h, side; s.J = {k: [pt(f'finger{k}-{j}') for j in (1, 2, 3)]+[pt(f'finger{k}-3', True)] for k in range(1, 6)}; w = pt('wrist'); s.wr = w
        f = s.J[3][0]-w; f /= np.linalg.norm(f); ac = s.J[2][0]-s.J[5][0]; ac /= np.linalg.norm(ac); pn = np.cross(f, ac); tip = s.J[3][3]-s.J[3][0]; pn *= np.sign((tip-f*(tip @ f)) @ pn); pn /= np.linalg.norm(pn); ac = ac-f*(ac @ f)-pn*(ac @ pn); ac /= np.linalg.norm(ac); s.f, s.p, s.a = f, pn, ac; s.k = np.linalg.norm(s.J[3][0]-w)/.0943
        V = h.bl(h.V0)[:n]; b = _pack(); F_ = b['faceVerts'].astype(np.int64).reshape(-1, 4); W = h.W[:n]; ix = {q: i for i, q in enumerate(h.bones)}; hw = W[:, [i for q, i in ix.items() if q.endswith(S) and q.startswith(('finger', 'wrist', 'metacarpal'))]].sum(1); fk = F_[(hw[F_] > .3).all(1)]
        E = np.zeros((n, 3)); Q = np.zeros((n, 3)); c = np.zeros(n)          # limit surface of the subdivision: what the camera sees
        for i in range(4): np.add.at(E, fk[:, i], V[fk[:, (i+1) % 4]]+V[fk[:, (i+3) % 4]]); np.add.at(Q, fk[:, i], V[fk[:, (i+2) % 4]]); np.add.at(c, fk[:, i], 1)
        u = c >= 3; L = V.copy(); L[u] = ((c[u]**2)[:, None]*V[u]+2*E[u]+Q[u])/(c[u]*(c[u]+5))[:, None]; ed = np.unique(np.sort(np.concatenate([fk[:, [i, (i+1) % 4]] for i in range(4)]), 1), axis=0); X = np.concatenate([L[np.unique(fk)], L[fk].mean(1), L[ed].mean(1)]); WW = np.concatenate([W[np.unique(fk)], W[fk].mean(1), W[ed].mean(1)]); s.ax = {}; s.F = {}
        for k in range(1, 6):
            P = s.J[k]; d = [P[i+1]-P[i] for i in range(3)]; d = [x/np.linalg.norm(x) for x in d]; o = pn if k > 1 else pn*.45-ac; s.ax[k] = [np.cross(x, o)/np.linalg.norm(np.cross(x, o)) for x in d]
            w3 = WW[:, [ix[f'finger{k}-{j}{S}'] for j in (1, 2, 3)]]; m = w3.sum(1) > .55; x = X[m]; w3 = w3[m]; seg = w3.argmax(1); C = np.zeros_like(x)
            for j in range(3): q = seg == j; e = P[j+1]-P[j]; t = np.clip((x[q]-P[j]) @ e/(e @ e), 0, .88 if j == 2 else 1); C[q] = P[j]+t[:, None]*e
            pad = np.cross(s.ax[k][2], d[2]); q = (seg == 2) & (((x-C) @ pad)/np.maximum(np.linalg.norm(x-C, axis=1), 1e-9) > .75); s.F[k] = dict(x=x, w=np.c_[1-w3.sum(1), w3], seg=seg, C=C, pad=x[q].mean(0) if q.any() else P[3], pn=pad)
        d = s.J[1][1]-s.J[1][0]; s.ein = np.cross(d/np.linalg.norm(d), pn); s.ein /= np.linalg.norm(s.ein); fw = WW[:, [i for q, i in ix.items() if q.startswith('finger') and q.endswith(S)]].sum(1); s.teller = X[fw < .5]; a_ = np.array([w]*4+[s.J[1][0], s.J[2][0]+(s.J[1][0]-s.J[2][0])*.5]); z_ = np.array([s.J[k][0] for k in (2, 3, 4, 5)]+[s.J[1][1], s.J[2][0]]); tt = np.clip(np.einsum('nkj,kj->nk', s.teller[:, None]-a_, z_-a_)/np.sum((z_-a_)**2, 1), 0, 1); q_ = a_+tt[..., None]*(z_-a_); j_ = np.linalg.norm(s.teller[:, None]-q_, axis=2).argmin(1); s.tellerC = q_[np.arange(len(q_)), j_]
        s.basis = {k: [np.eye(3)]*3 for k in range(1, 6)}
    def kette(s, k, q, ein=0.):
        """(rotation, joint point) of the three segments for the joint angles q"""
        P = s.J[k]; L = s.basis[k]; D = np.eye(3); c = P[0]; o = []
        for j in range(3):
            R = L[j] @ _rots(s.ax[k][j], q[j])
            if j == 0 and ein: R = _rots(s.ein, ein) @ R
            D = D @ R; o.append((D, c)); c = c+D @ (P[j+1]-P[j])
        return o
    def tief(s, bvh, k, q, ein=0.):
        """how deep the surface lies under the skin, for each of the three segments (-.0005 = no contact; negative press = air under the skin, for thin sheets)"""
        K = s.kette(k, q, ein); F = s.F[k]; P = s.J[k]; Y = [F['x']]+[c+(F['x']-P[j]) @ D.T for j, (D, c) in enumerate(K)]; X = sum(F['w'][:, j, None]*Y[j] for j in range(4)); C = np.zeros_like(X); o = np.zeros(3)
        for j, (D, c) in enumerate(K): m = F['seg'] == j; C[m] = c+(F['C'][m]-P[j]) @ D.T
        d = X-C; l = np.linalg.norm(d, axis=1); ok = l > 1e-6; o -= .0005
        for i in np.nonzero(ok)[0]:
            r = bvh.ray_cast(C[i], d[i]/l[i], l[i]+.0005)
            if r[0] is not None: o[F['seg'][i]] = max(o[F['seg'][i]], l[i]-r[3])
        return o
    def schliessen(s, bvh, k, von=None, bis=None, press=.001, schritt=3.):
        """one finger from open (von) towards closed (bis): every joint stops when its segment or one further out touches, the outer joints go on.  -> (angles, {segments in contact})"""
        von = np.array(s.AUF if von is None else von, float); bis = np.array(s.ZU if bis is None else bis, float); q = von.copy(); fest = 0; K = set(); n = max(1, int(np.max(bis-von)/schritt)); T = s.tief(bvh, k, q)
        for _ in range(4):
            if T.max() <= press: break
            q[0] -= 6; T = s.tief(bvh, k, q)                                 # already in the thing: stretch the finger further back
        if T.max() > press: return q, {int(T.argmax())+1}
        st = (bis-von)/n
        for i in range(n*3):
            z = q.copy(); z[fest:] = np.minimum(z[fest:]+st[fest:], bis[fest:])
            if np.allclose(z, q): break
            T = s.tief(bvh, k, z)
            if T.max() > press:
                a, b = 0., 1.
                for _ in range(4):
                    m = (a+b)/2; U = s.tief(bvh, k, q+(z-q)*m)
                    if U.max() > press: b = m; T = U
                    else: a = m
                q = q+(z-q)*a; g = int(np.nonzero(T > press)[0].max()); K.add(g+1); fest = max(fest+1, g+1)
                if fest >= 3: break
            else: q = z
        return q, K
    def _daumenwolke(s, e, a, b, c):
        P = s.J[1]; A = s.ax[1]; L = s.basis[1]; D1 = _rots(s.ein, e) @ L[0] @ _rots(A[0], a); c1 = P[0]+D1 @ (P[1]-P[0]); D2 = D1 @ L[1] @ _rots(A[1], b); c2 = c1+D2 @ (P[2]-P[1]); D3 = D2 @ L[2] @ _rots(A[2], c); return c2+D3 @ (s.F[1]['pad']-P[2]), D3 @ s.F[1]['pn']
    def pinzette(s, n, dick):
        """best meeting of thumb and index pad on the two sides of a thin thing with normal n (fingers behind it, thumb in front): (curl of the index finger, contact point on the back, its error)"""
        g = np.meshgrid(np.arange(-52, 62, 7), np.arange(-26, 56, 9), np.arange(-4, 58, 12), np.arange(-6, 66, 14), indexing='ij'); e, a, b, c = [x.ravel().astype(float) for x in g]; X, N = s._daumenwolke(e, a, b, c); reg = ((e-20)/45)**2+((a-10)/40)**2+((b-14)/45)**2+((c-14)/45)**2; best = None
        for q in range(6, 40, 3) if n @ s.p > .7 else range(8, 66, 4):         # thing parallel to the palm: stretched fingers behind it, otherwise a pinch with bent fingers
            K = s.kette(2, (q, 1.1*q, .65*q))
            for seg, t in ((2, .55), (1, .85), (1, .5)):                      # tip pad, or further down the finger (a flat thing lying on the stretched index finger, thumb on top)
                D, p0 = K[seg]; L = s.J[2][seg+1]-s.J[2][seg]; pn = np.cross(s.ax[2][seg], L/np.linalg.norm(L)); F = s.F[2]; w = (F['seg'] == seg) & ((F['x']-F['C']) @ pn > 0); I = p0+D @ (t*L+pn*(np.percentile((F['x'][w]-F['C'][w]) @ pn, 90) if w.any() else .008)); m = (1-(D @ pn) @ n)*4+(.6 if seg == 1 else 0)+(q-24)**2/1500
                z = np.sum((X-I-n*dick)**2, 1)/.004**2+(1.2 if n @ s.p > .7 else 2.2)*(1+N @ n)+.55*reg; j = int(z.argmin())
                if best is None or z[j]+m < best[0]: best = (float(z[j]+m), q, I)
        return best
    def daumen(s, bvh, q0=(10, 12, 14), ein0=20., press=.001, gegen=None, ort=None, nah=.02, hoch=None, hoehe=0., flach=False):
        """thumb pad onto the surface, looking for the pose with the pad flat on it and opposite the fingers (gegen = mean direction in which the finger pads press; ort = wished contact point).  -> (angles, opposition angle, error in m)"""
        g = [np.array(x, float) for x in np.meshgrid(np.arange(-52, 62, 7), np.arange(-26, 56, 9), np.arange(-4, 58, 12), np.arange(-6, 66, 14), indexing='ij')]; e, a, b, c = [x.ravel() for x in g]; P = s.J[1]; X, N = s._daumenwolke(e, a, b, c); Z = np.full(len(X), 1e3)
        reg = ((e-ein0)/45)**2+((a-q0[0])/40)**2+((b-q0[1])/45)**2+((c-q0[2])/45)**2+(.5*np.clip((b-2*c-20)/30, 0, 9)**2)
        for i in range(len(X)):
            r = bvh.find_nearest(X[i], nah)
            if r[0] is None: continue
            n = np.array(r[1]); n = -n if flach and n @ gegen < 0 else n; v = X[i]-np.array(r[0]); h_ = v @ n; Z[i] = (h_/.004)**2*(1 if h_ > 0 else 1.5)+(max(0, r[3]-abs(h_))/.003)**2+2.2*(1+N[i] @ n)+reg[i]*.55+(2.4*(1-n @ gegen) if gegen is not None else 0)+(4*(n @ hoch)**2+((r[0] @ Vector(hoch)-hoehe)/.013)**2 if hoch is not None else 0)+(np.sum((np.array(r[0])-ort)**2)/.018**2 if ort is not None else 0)
        def frei(i):
            K = s.kette(1, (a[i], b[i], c[i]), e[i]); q = [K[1][1], K[2][1], K[2][1]+K[2][0] @ ((P[3]-P[2])*.8)]
            for u, v in zip(q, q[1:]):
                d = v-u; l = np.linalg.norm(d)
                if bvh.ray_cast(u, d/l, l)[0] is not None: return False
            return True
        best = None
        for i in _streu(Z, np.stack([e/9, a/9, b/12, c/14], 1), frei):
            if Z[i] > 900: break
            q = np.array([a[i], b[i], c[i]]); T = s.tief(bvh, 1, q, e[i]).max()
            for w, we, st in ((np.array([.8, .5, .3]), 0., 2.5), (np.zeros(3), 1., 2.)):          # small way until the skin just touches: bend, or swing across the palm
                for sg in (((1,) if T <= press else (-1,)) if not we else (1, -1)):
                    lo = 0.; hit = False
                    for d in np.arange(1, 11)*st*sg:
                        if (s.tief(bvh, 1, q+d*w, e[i]+d*we).max() > press) != (T > press): hi = d; hit = True; break
                        lo = d
                    if not hit: continue
                    if T > press: lo, hi = hi, lo
                    for _ in range(4):
                        m = (lo+hi)/2
                        if s.tief(bvh, 1, q+m*w, e[i]+m*we).max() > press: hi = m
                        else: lo = m
                    z = q+lo*w; ze = e[i]+lo*we; x, nn = s._daumenwolke(*[np.array([v]) for v in (ze, *z)]); r = bvh.find_nearest(x[0], .03)
                    if r[0] is None: continue
                    n = np.array(r[1]); n = -n if flach and n @ gegen < 0 else n; h_ = (x[0]-np.array(r[0])) @ n
                    k = Z[i]*.5+(lo/14)**2+(max(0, h_)/.003)**2*.5+2.2*(1+nn[0] @ n)+(2.4*(1-n @ gegen) if gegen is not None else 0)+(4*(n @ hoch)**2+((r[0] @ Vector(hoch)-hoehe)/.013)**2 if hoch is not None else 0)
                    if best is None or k < best[0]: best = (k, z, float(ze))
        return best
    def teller_tief(s, bvh):
        """how deep a surface lies inside the palm"""
        o = 0.
        for c, v in zip(s.tellerC, s.teller):
            l = float(np.linalg.norm(v-c))
            if l > 1e-6:
                r = bvh.ray_cast(c, (v-c)/l, l)
                if r[0] is not None: o = max(o, l-r[3])
        return o
    def strahlen(s, k, q):
        """[(point inside the flesh, way to the skin, direction)] for the palm and the first two segments of finger k"""
        K = s.kette(k, q); F = s.F[k]; P = s.J[k]; Y = [F['x']]+[c+(F['x']-P[j]) @ D.T for j, (D, c) in enumerate(K)]; X = sum(F['w'][:, j, None]*Y[j] for j in range(4)); C = np.zeros_like(X)
        for j, (D, c) in enumerate(K): m = F['seg'] == j; C[m] = c+(F['C'][m]-P[j]) @ D.T
        m = F['seg'] < 2; A = np.concatenate([s.tellerC, C[m]]); B = np.concatenate([s.teller, X[m]]); l = np.linalg.norm(B-A, axis=1); return [(a, float(w), Vector((b-a)/w)) for a, b, w in zip(A, B, l) if w > 1e-6]
    def ruecken(s, bvh, n, ks=(2, 3), q=None, teller=False, segs=(0, 1, 2), weit=.12):
        """shift along n that makes the thing just touch the skin of the fingers ks (angles q) and / or the palm"""
        n = np.asarray(n, float); X = [s.teller] if teller else []
        for k in ks: K = s.kette(k, q[k] if isinstance(q, dict) else q); F = s.F[k]; Y = [F['x']]+[c+(F['x']-s.J[k][j]) @ D.T for j, (D, c) in enumerate(K)]; X.append(sum(F['w'][:, j, None]*Y[j] for j in range(4))[np.isin(F['seg'], segs)])
        b = None
        for v in np.concatenate(X):
            r = bvh.ray_cast(v-n*weit, n, 2*weit)
            if r[0] is not None: b = max(weit-r[3], -1e9 if b is None else b)
        return b
_pk = {}
def _pack():
    import human as H
    if not _pk: _pk.update(H.read_pack('base.pack'))
    return _pk
def greifen(h, obj, side=None, finger=None, press=.001, daumen=True, weit=30., schieben=False):
    """Closes the fingers of a hand made with hand(..) onto the surface of obj (object, group or list), after the object got its place.
      h = ph.hand({1: .., 2: ..}, ..); muenze.location = ..; ph.greifen(h, muenze)               # the fingers named in `contacts` are set on the coin
      ph.greifen(h, dose, finger=(1, 2, 3, 4, 5))                                                 # all five wrap round the tin
    finger = fingers that shall touch (default: those that had a contact point); the others only give way when they are inside the thing.  press = how far the skin is pressed in (m).
    weit = degrees a finger may move from the pose it has.  Prints and returns the gap that is left per finger in mm (0 = touches, negative = still that deep inside); beyond +-2: move the wrist or the thing.
    When the palm itself is inside the thing, the way out is printed; schieben=True moves the hand (with its sleeve) that way first. Call it before the hand gets keyframes or a group."""
    side = side or h.rig.get('hand_seite', 'R'); S = '.'+side; bpy.context.view_layer.update(); G = Griff(h, side); pw = h.rig.pose.bones['wrist'+S]; Z = h.rig.matrix_world @ pw.matrix @ pw.bone.matrix_local.inverted(); bvh, _, _ = flaechen(obj, Z.inverted()); Q = {}
    if bvh is None: print('greifen: kein sichtbares Netz'); return {}
    d = G.ruecken(bvh, G.p, (), teller=True)
    if G.teller_tief(bvh) > .003 and d is not None and 0 < d < .06:
        v = Z.to_3x3() @ Vector(-G.p*(d-press)); print('greifen: Handteller steckt im Ding, Handgelenk verschieben um', tuple(round(x, 4) for x in v), '(gemacht)' if schieben else '')
        if schieben:
            for o in (h.rig, bpy.data.objects.get(h.rig.get('aermel', ''))):
                if o is not None: M_ = o.matrix_world.copy(); M_.translation += v; o.matrix_world = M_
            bpy.context.view_layer.update(); Z = h.rig.matrix_world @ pw.matrix @ pw.bone.matrix_local.inverted(); bvh, _, _ = flaechen(obj, Z.inverted())
    soll = set(finger if finger is not None else [int(k) for k in str(h.rig.get('kontakt', '12345'))])
    for k in range(1, 6):
        for j in (1, 2, 3): pb = h.rig.pose.bones[f'finger{k}-{j}{S}']; Bm = pb.bone.matrix_local.to_3x3(); G.basis[k] = [*G.basis[k][:j-1], np.array(Bm @ (pb.rotation_quaternion if pb.rotation_mode == 'QUATERNION' else pb.rotation_euler.to_quaternion()).to_matrix() @ Bm.inverted()), *G.basis[k][j:]]
    def abstand(k, q, ein=0.):
        K = G.kette(k, q, ein); D, c = K[2]; r = bvh.find_nearest(c+D @ (G.F[k]['pad']-G.J[k][2])); return r[3] if r[0] is not None else 9.
    for k in range(1, 6):
        if k == 1 and not daumen: continue
        T = G.tief(bvh, k, (0, 0, 0)).max(); W = [np.array([1., .8, .5])] if k > 1 else [np.array([1., .7, .4]), None]; best = None
        if k not in soll and T <= press*1.5: Q[k] = None; continue
        if abs(T-press) > 3e-4:
            for w in W:                                                      # flexion; for the thumb also the swing across the palm
                for sg in ((1, -1) if T <= press else (-1, 1)):
                    alt = 0.; pose = lambda d: (w*d, 0.) if w is not None else (np.zeros(3), d); treffer = None
                    for d in np.arange(1.5, weit+.1, 1.5)*sg:
                        q, e = pose(d); U = G.tief(bvh, k, q, e).max()
                        if (U > press) != (T > press): lo, hi = alt, d; treffer = 1; break
                        alt = d
                    if treffer:
                        for _ in range(5):
                            m = (lo+hi)/2; q, e = pose(m)
                            if (G.tief(bvh, k, q, e).max() > press) != (T > press): hi = m
                            else: lo = m
                        m = lo if T <= press else hi; q, e = pose(m); c = abs(m)+(200*abstand(k, q, e)/.01 if k in soll else 0)*.1
                        if best is None or c < best[0]: best = (c, q, e)
        if best is None: best = (0, np.zeros(3), 0.)
        if G.tief(bvh, k, best[1], best[2]).max() > press+.0008 or k == 1 and k in soll and G.tief(bvh, k, best[1], best[2]).max() <= 0:      # no small correction helps: open the finger completely and close it again
            if k > 1:
                q, K = G.schliessen(bvh, k, (-62, -70, -45), (30, 30, 20), press)
                if G.tief(bvh, k, q).max() < G.tief(bvh, k, best[1]).max(): best = (0, q, 0.)
            else:
                z = G.daumen(bvh, (0, 0, 0), 0., press, nah=.04); best = z or best
        q, e = best[1], best[2]; K = G.kette(k, q, e); U = G.tief(bvh, k, q, e).max(); r = -U if U > press+.0008 else 0. if U > 0 else abstand(k, q, e); Q[k] = round(float(r*1000), 1); L = [K[0][0], K[0][0].T @ K[1][0], K[1][0].T @ K[2][0]]
        for j in (1, 2, 3): pb = h.rig.pose.bones[f'finger{k}-{j}{S}']; Bm = pb.bone.matrix_local.to_3x3(); pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (Bm.inverted() @ Matrix(L[j-1].tolist()) @ Bm).to_quaternion()
    bpy.context.view_layer.update(); print('greifen: Restabstand mm', {k: v for k, v in Q.items() if v is not None}); return Q
