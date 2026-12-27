"""Solved grips and free hand paths for single shots (repairs).  Nothing here changes the shared motion module unless `fuehre` is called in this process.
 g = Halt(h, side)                          numbers of one hand (works for people of actors.py and for props_hand.hand)
 r = g.loese(kontakte, abstand, O0, ruhe)   finger angles + pose of the thing in the hand so that the pads touch the wished points and no skin is inside the thing
 fuehre(h, side, fn)                        fn(frame, goal, fingers, poser) -> (goal, fingers): full control of wrist and fingers at every frame (rig space)
 folge(h, side, ob, O, frames)              keys the thing to the hand, O = pose of the thing in the rest space of the hand"""
import math, numpy as np
from mathutils import Matrix, Vector
import props_hand as ph
_r = ph._rots
def _rv(v): n = np.linalg.norm(v); return np.eye(3) if n < 1e-9 else ph._rot(np.asarray(v)/n, n)
class Halt:
    def __init__(s, h, side): s.h, s.side = h, side; s.G = ph.Griff(h, side); s.f, s.p, s.a = s.G.f, s.G.p, s.G.a; s.wr = s.G.wr; s.k = s.G.k
    def haut(s, k, q, ein=0.):
        G = s.G; K = G.kette(k, q, ein); F = G.F[k]; P = G.J[k]; Y = [F['x']]+[c+(F['x']-P[j]) @ D.T for j, (D, c) in enumerate(K)]; X = sum(F['w'][:, j, None]*Y[j] for j in range(4)); D, c = K[2]; return X, c+D @ (F['pad']-P[2]), D @ F['pn'], K
    def loese(s, kontakte, abstand, O0, ruhe, frei=(), wo=2., reg=.5, handteller=True, fest=False):
        """kontakte {finger: (point, outward surface normal) in the frame of the thing}; the skin of the finger touches there (option third entry: 'seite' = side of the last joint instead of the pad).
        abstand(points in the thing frame, finger) -> distance to the surface (negative = inside).  O0 = 4x4 start pose of the thing in the hand.  ruhe {finger: (a, b, c) or (a, b, c, in) for the thumb} degrees."""
        from scipy.optimize import least_squares
        O0 = np.array(O0, float); fs = [1, 2, 3, 4, 5]; x0 = np.array([v for k in fs for v in (tuple(ruhe[k])+(0,) if k > 1 else ruhe[1])], float); R0 = O0[:3, :3]
        def teile(x): O = O0.copy(); O[:3, :3] = _rv(x[20:23]) @ R0; O[:3, 3] = O0[:3, 3]+x[23:26]*.01; return O, {k: x[i*4:i*4+4] for i, k in enumerate(fs)}
        def res(x, voll=False):
            O, A = teile(x); e = []; info = {}
            for k in fs:
                q = A[k]; X, pad, pn, K = s.haut(k, q[:3], q[3] if k == 1 else 0.); Z = (X-O[:3, 3]) @ O[:3, :3]; d = abstand(Z, k); e.append(np.clip(-d-.0006, 0, .02)*(400 if len(d) else 0)); info[k] = float(d.min())
                if k in kontakte:
                    c = kontakte[k]; t = O[:3, :3] @ np.asarray(c[0], float)+O[:3, 3]; n = O[:3, :3] @ np.asarray(c[1], float)
                    if len(c) > 2: D, j = K[2]; L = s.G.J[k][3]-s.G.J[k][2]; dd = D @ L; m = X[s.G.F[k]['seg'] == 2]; u = (m-j) @ dd/(dd @ dd); m = m[(u > .35) & (u < .95)]; pad = m[np.argsort(m @ n)[:4]].mean(0); pn = -n
                    e += [(pad-t)*500*(1 if len(c) < 3 else .8), [(1+pn @ n)*3.]]; info[k] = (round(info[k]*1000, 1), round(float(np.linalg.norm(pad-t))*1000, 1))
                else: info[k] = round(info[k]*1000, 1)
            if handteller: Z = (s.G.teller-O[:3, 3]) @ O[:3, :3]; d = abstand(Z, 0); e.append(np.clip(-d-.0006, 0, .02)*400); info[0] = round(float(d.min())*1000, 1)
            w = np.array([1., 1, 1, .6]*5); e.append((x[:20]-x0)*w/25*reg); e += [x[20:23]*wo*.4, x[23:26]*wo*.1]; 
            for k in (2, 3, 4, 5): q = A[k]; e.append([max(0, .3*q[1]-q[2])/15, max(0, q[2]-1.0*q[1])/15])
            return info if voll else np.concatenate([np.ravel(v) for v in e])
        lo = np.array([-30., -5, -5, -50]+[-22, 0, 0, -1]*4+[-1.5]*3+[-8]*3); hi = np.array([55., 60, 65, 62]+[85, 105, 70, 1]*4+[1.5]*3+[8]*3)
        r = least_squares(res, np.clip(np.concatenate([x0, np.zeros(6)]), lo+1e-3, hi-1e-3), bounds=(lo, hi), x_scale=np.array([12.]*20+[.3]*3+[1.]*3), diff_step=1e-3, max_nfev=80); O, A = teile(r.x)
        print('griff', s.h.name, s.side, 'Wert', round(float(r.cost), 2), '(tiefster Punkt mm, Abstand Kontakt mm)', res(r.x, True), {k: [round(float(z)) for z in v] for k, v in A.items()}, flush=True); return O, A
def finger(A):
    """angles -> finger vector of motion._apply_arm"""
    x = np.zeros(24); x[8:11] = A[1][:3]; x[11] = A[1][3]
    for i in range(4): x[12+i*3:15+i*3] = A[i+2][:3]
    return x
# ---- distance functions (thing frame, metres)
def stift_d(r, l0, l1):
    """pen along +z, tip region is thinner"""
    def d(Z, k): z = Z[:, 2]; R = np.interp(z, [0, .010, .024, .032], [.0005, .0019, .0040, r]); return np.where((z > l0) & (z < l1), np.hypot(Z[:, 0], Z[:, 1])-R, .05)
    return d
def scheibe_d(r, h):
    """disc round z, z from 0 to h"""
    def d(Z, k): a = np.hypot(Z[:, 0], Z[:, 1])-r; b = np.maximum(-Z[:, 2], Z[:, 2]-h); return np.maximum(a, b)
    return d
# ---- hands of the people of actors.py
_W = {}
def fuehre(h, side, fn):
    import motion as M
    if not _W:
        so, ao = M._solve, M._apply_arm
        def solve(h_, f, *a, **k): _W['f'] = f; return so(h_, f, *a, **k)
        def arm(h_, P, s, goal, fi, tips=None, rel=None):
            q = _W.get((id(h_), s))
            if q: r = q(_W['f'], goal, np.array(fi, float), P); goal, fi = r[:2]; rel = None if len(r) < 3 or r[2] else rel; tips = None if len(r) < 3 or r[2] else tips
            return ao(h_, P, s, goal, fi, tips, rel)
        M._solve, M._apply_arm = solve, arm; _W['an'] = 1
    _W[id(h), side] = fn; h._mo.lower = {}
def hand_m(h, P, side): n = 'wrist.'+side; return Matrix.Translation(P.pos(n)) @ P.Dof(n).to_4x4() @ Matrix.Translation(-P.head(n))      # rest space of the hand -> rig space
def ziel(h, side, H, pole):
    """goal for a wanted matrix H (rest space of the hand -> rig space)"""
    H = Matrix(H); D = H.to_3x3(); return (H @ h.rig.data.bones['wrist.'+side].head_local, D.to_quaternion(), Vector(pole).normalized())
def misch(g0, g1, t):
    if t <= 0: return g0
    if t >= 1: return g1
    a, b = g0[1], g1[1]; return (g0[0].lerp(g1[0], t), a.slerp(b if a.dot(b) >= 0 else -b, t), (g0[2]*(1-t)+g1[2]*t).normalized())
def folge(h, side, ob, O, frames, ruhe=None, ab=None, bis=None):
    """ob follows the hand on these frames (ab / bis: outside of them it keeps the world matrix `ruhe`)"""
    import motion as M
    ob.rotation_mode = 'QUATERNION'; [ob.constraints.remove(c) for c in list(ob.constraints)]; ob.parent = None; l = None
    for f in frames:
        W = h.rig.matrix_world @ hand_m(h, M._solve(h, f), side) @ Matrix(np.array(O).tolist())
        if ab is not None and f < ab or bis is not None and f > bis: W = Matrix(ruhe)
        a, q, z = W.decompose(); q = -q if l is not None and q.dot(l) < 0 else q; l = q; ob.location, ob.rotation_quaternion, ob.scale = a, q, z
        for p in ('location', 'rotation_quaternion'): ob.keyframe_insert(p, frame=f)
def weich(x, a, b): u = min(1., max(0., (x-a)/(b-a))); return u*u*u*(u*(6*u-15)+10)
# ---- pen
def stiftgriff(g, r=.0046, hoch=.030, lang=.135):
    """pen (tip = origin, shaft +z) between thumb, index and the side of the middle finger, shaft resting in the web: (pose in the hand, angles)"""
    k = g.k; f, pn, a = g.f, g.p, g.a; web = g.G.J[2][0]+a*.013*k-pn*.001*k-f*.004*k; spitze = g.wr+(f*.150+pn*.062+a*.022)*k; z = web-spitze; z /= np.linalg.norm(z); x = a-z*(a @ z); x /= np.linalg.norm(x); y = np.cross(z, x); O0 = np.eye(4); O0[:3, 0], O0[:3, 1], O0[:3, 2], O0[:3, 3] = x, y, z, spitze
    u = lambda v: (lambda n: n/np.linalg.norm(n))(np.array((v @ x, v @ y, 0.))); ruecken = u(f*.75-pn*.65); daumen = u(a*.6+pn*.55-f*.55); mitte = u(-a*.9+pn*.45+f*.1); K = lambda n, h: (tuple(n*r+np.array((0, 0, h))), tuple(n))
    d0 = stift_d(r, .012, lang); d = lambda Z, i: d0(Z, i)
    return g.loese({1: K(daumen, hoch+.006), 2: K(ruecken, hoch), 3: (*K(mitte, hoch-.006), 'seite')}, d, O0, {1: (8, 16, 22, 26), 2: (42, 38, 16), 3: (52, 48, 24), 4: (60, 58, 32), 5: (62, 60, 34)}, wo=1., reg=.4)
def schreibhand(g, B, A, achse=(-.34, .46, .82), finger_=(.42, -.86, -.28)):
    """rotation (tip = origin, z up, rig axes, right hand) so that the pen leans to the shoulder and the edge of the hand just lies on the paper"""
    from scipy.optimize import least_squares
    sg = -1 if g.side == 'R' else 1; ax = np.array(achse)*(1, 1, 1); ax = ax*((1 if g.side == 'R' else -1), 1, 1); ax = ax/np.linalg.norm(ax); fd = np.array(finger_)*((1 if g.side == 'R' else -1), 1, 1); fd = fd/np.linalg.norm(fd)
    X = np.concatenate([g.haut(k, A[k][:3], A[k][3] if k == 1 else 0.)[0] for k in range(1, 6)]+[g.G.teller]); Bi = np.linalg.inv(B); X = X-B[:3, 3]; za = B[:3, 2]
    R0 = ph._frame(ax, fd) @ ph._frame(za, g.f).T
    def res(v): Q = _rv(v) @ R0; m = np.sort((X @ Q.T)[:, 2])[:12].mean(); return np.array([(m-.0002)*600, *((Q @ za-ax)*2.5), *((Q @ g.f-fd)*1.2), (Q @ g.p)[2]*0])
    r = min((least_squares(res, v0) for v0 in ([0, 0, 0], [.4, 0, 0], [-.4, 0, 0], [0, .4, 0], [0, -.4, 0])), key=lambda q: q.cost); Q = _rv(r.x) @ R0; print('schreibhand: tiefster Punkt mm', round(float((X @ Q.T)[:, 2].min())*1000, 1), 'Achse', (Q @ za).round(2), 'Finger', (Q @ g.f).round(2), 'Handfläche', (Q @ g.p).round(2)); M = np.eye(4); M[:3, :3] = Q; M[:3, 3] = -Q @ B[:3, 3]; return Matrix(M.tolist())
# ---- sheet of paper: thumb in front, fingers behind
def blattkante_d(w, unten, sg, dick=.0008):
    """sheet in the plane y = 0 (front -y), only the part inside its edge at sg*w/2 and above `unten` is forbidden: thumb in front, all others behind"""
    def d(Z, k): return np.maximum(np.maximum((Z[:, 1] if k != 1 else -Z[:, 1])-dick/2, sg*Z[:, 0]-w/2), unten-Z[:, 2])
    return d
def blattgriff(g, w, unten=-.03, z0=.035, tief=(.020, .050), richtung=(-.62, .05, .78), flaeche=(-.05, -1., .03), reg=.5, wo=.6):
    """hand at the side edge of an upright sheet (person's left hand = +x): (pose of the sheet in the hand, angles).  tief = how far thumb and fingers reach in from the edge"""
    sg = 1 if g.side == 'L' else -1; m = np.array((sg, 1, 1)); D = ph._frame(np.array(richtung)*m, np.array(flaeche)*m) @ ph._frame(g.f, g.p).T; O0 = np.eye(4); O0[:3, :3] = D.T
    ruhe = {1: (4, 10, 12, 6), 2: (14, 14, 8), 3: (15, 15, 9), 4: (17, 17, 10), 5: (20, 18, 11)}; pad = g.haut(3, ruhe[3])[1]; K = lambda x, z, n: ((sg*(w/2-x), n*.0005, z), (0, n, 0)); c3 = K(tief[1]+.006, z0+.018, 1); O0[:3, 3] = pad-O0[:3, :3] @ np.array(c3[0])
    return g.loese({1: K(tief[0], z0+.012, -1), 2: K(tief[1], z0+.040, 1), 3: c3, 4: K(tief[1]+.004, z0-.004, 1)}, blattkante_d(w, unten, sg), O0, ruhe, wo=wo, reg=reg)
def halte_blatt(h, ob, sides, w, frames, dreh=None, **k):
    """ob (sheet, already attached) keeps its place in the picture, the hands in `sides` hold it properly.  dreh(S) -> S may turn or move the sheet (rig space)"""
    import motion as M
    bpy_ = __import__('bpy'); bpy_.context.view_layer.update(); n = next(o for o in bpy_.data.objects if o.name.startswith(f'griff_{h.name}_') and o.name.endswith(ob.name)); al = n.name[len(f'griff_{h.name}_')]; q = n.constraints[0]
    Oa = {al: h.rig.data.bones['wrist.'+al].matrix_local @ q.inverse_matrix}; P = M._solve(h, frames[0]); S0 = hand_m(h, P, al) @ Oa[al]; GR = {}; mem = {}; alt = {}
    for s in sides: alt[s] = None; GR[s] = blattgriff(Halt(h, s), w, **k)
    def mk(s):
        Oi = Matrix(GR[s][0].tolist()).inverted(); x = finger(GR[s][1]); b = h.rig.data.bones['wrist.'+s].head_local
        def fn(f, goal, fi, P_):
            H_ = Matrix.Translation(goal[0]) @ goal[1].to_matrix().to_4x4() @ Matrix.Translation(-b)
            if s not in Oa: Oa[s] = H_.inverted() @ S0
            if f in mem and mem[f][0] != s: S = mem.pop(f)[1]
            else: S = H_ @ Oa[s]; S = dreh(S) if dreh else S; mem[f] = (s, S)
            return ziel(h, s, S @ Oi, goal[2]), x
        return fn
    erst = [s for s in M.SIDES if s in sides]
    for s in erst: fuehre(h, s, mk(s))
    M.bake(h); s = erst[-1]; folge(h, s, ob, GR[s][0], frames)
    return GR
