"""A real (MakeHuman) hand with skin for the inserts.
hand(contacts, wrist, dir, palm, side='R', ...) places the wrist, points the hand and solves the finger joints so that the finger tips reach the given world points."""
import math, os
import numpy as np, bpy
from mathutils import Matrix, Vector, Quaternion
from scipy.optimize import minimize
import props as p
def _frame(f, n): f = np.asarray(f, float)/np.linalg.norm(f); n = np.asarray(n, float); n = n-f*(n @ f); n /= np.linalg.norm(n); return np.stack([f, n, np.cross(f, n)], 1)
def _rot(ax, a): ax = ax/np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K @ K
def hand(contacts, wrist, dir, palm, side='R', curl=None, who='frau', sleeve='#6d7f8c', skin_kw=None, arm=.16, seed=2, wander=True):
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
    X = np.array(rows); inn = X[:14][::-1]-0; c0 = e+A*np.linspace(a1, a1-arm-.06, 90)[:14][::-1][:, None]; inn = c0[:, None]+(inn-c0[:, None])*.93; X = np.concatenate([inn, X]); b = p.MB(1); uv = np.stack(np.broadcast_arrays(th[None]*.035, np.arange(len(X))[:, None]*.0024), -1); b.grid((X.reshape(-1, 3) @ R.T+t).reshape(X.shape), p.texmat('aermel'+sleeve, 'Fabric031_1K-JPG_Color.jpg', 'Fabric031_1K-JPG_NormalGL.jpg', .10, sleeve, (.8, .95), 1.2, .2, 1.5), uv, True); o = b.obj('aermel', p._col()); bpy.context.view_layer.update(); return h
