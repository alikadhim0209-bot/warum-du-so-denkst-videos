"""Glass body for the falling-asleep film: skin (CC0 MakeHuman base), muscles, brain, spine, nerves. Metres, standing at the origin, face to -Y; everything is posed with a small forward kinematic in numpy, so every frame is one function call."""
from kern import *
import kern, os, sys, math
import numpy as np
A = np.asarray; PI = math.pi; MOD = kern.ROOT+'/cache/fakten/einschlafzucken/modelle'; os.makedirs(MOD, exist_ok=True)
KOPF = kern.ROOT+'/cache/fakten/hirnfrost/modelle'
def daten():
    p = MOD+'/koerper.npz'
    if not os.path.exists(p):
        import bpy, human as H; h = H.Human('glas', macro=dict(gender=.95, age=.45, muscle=.62, weight=.46, height=.60, proportions=.75)); h.standard_parts(None, None) if 0 else None
        me = h.body.data; V = A([v.co[:] for v in me.vertices]); F = A([list(q.vertices) for q in me.polygons]); b = h.rig.data.bones; N = h.bones; par = [N.index(b[n].parent.name) if b[n].parent else -1 for n in N]; W = h.W[:len(V)]
        np.savez(p, V=V, F=F, N=A(N), par=A(par), head=A([b[n].head_local[:] for n in N]), tail=A([b[n].tail_local[:] for n in N]), W=W)
    return np.load(p)
class Koerper:
    def __init__(s):
        D = daten(); s.V, s.F, s.par, s.H, s.T = D['V'], D['F'], D['par'], D['head'], D['tail']; s.N = [str(n) for n in D['N']]; s.i = {n: k for k, n in enumerate(s.N)}; W = D['W']; o = np.argsort(-W, 1)[:, :5]; w = np.take_along_axis(W, o, 1); s.wi, s.ww = o, w/w.sum(1, keepdims=True)
        s.ordn = []; rest = set(range(len(s.N)))
        while rest:
            for k in sorted(rest):
                if s.par[k] < 0 or s.par[k] not in rest: s.ordn.append(k); rest.discard(k)
        from mathutils.bvhtree import BVHTree; s.baum = BVHTree.FromPolygons([tuple(q) for q in s.V], [tuple(map(int, f)) for f in s.F]); s._kd = None
    def fk(s, d):
        """{bone: (rx, ry, rz) degrees about world axes in the rest pose} -> R, t per bone: p' = R p + t"""
        R = np.zeros((len(s.N), 3, 3)); t = np.zeros((len(s.N), 3)); L = {s.i[k]: v for k, v in d.items() if k != 'ort'}
        for k in s.ordn:
            p = s.par[k]; Rp, tp = (np.eye(3), A(d.get('ort', (0, 0, 0)), float)) if p < 0 else (R[p], t[p]); r = np.eye(3)
            if k in L: x, y, z = (math.radians(q) for q in L[k]); cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z); r = A([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])@A([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])@A([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
            R[k] = Rp@r; t[k] = Rp@s.H[k]+tp-R[k]@s.H[k]
        return R, t
    def lbs(s, P, wi, ww, K): R, t = K; q = np.einsum('nkij,nj->nki', R[wi], P)+t[wi]; return (q*ww[..., None]).sum(1)
    def haut(s, K): return s.lbs(s.V, s.wi, s.ww, K)
    def gewicht(s, P):
        """skin weights for free points = those of the closest skin points"""
        from scipy.spatial import cKDTree; s._kd = s._kd or cKDTree(s.V); d, j = s._kd.query(P, k=4); g = 1/(d+.004); g /= g.sum(1, keepdims=True); W = np.zeros((len(P), len(s.N)))
        for a in range(4):
            for b in range(5): np.add.at(W, (np.arange(len(P)), s.wi[j[:, a], b]), g[:, a]*s.ww[j[:, a], b])
        o = np.argsort(-W, 1)[:, :5]; w = np.take_along_axis(W, o, 1); return o, w/w.sum(1, keepdims=True)
    def j(s, n): return s.H[s.i[n]]
    def tief(s, p, d):
        """distance from an inner point to the skin in direction d"""
        from mathutils import Vector; q, _, _, L = s.baum.ray_cast(Vector(p)+Vector(d)*.002, Vector(d), .4); return L+.002 if q else .05
def norm_(v): v = A(v, float); return v/(np.linalg.norm(v, axis=-1, keepdims=True)+1e-12)
def spl(P, n): from scipy.interpolate import CubicSpline; P = A(P, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1)**.7+1e-6)]; return CubicSpline(s, P)(np.linspace(0, s[-1], n))
# name, (joint a, joint b) or list of points, u range, direction (outwards = +x for the left side), half width, inner depth 0..1, outer depth, tendon length
FRONT, HINT, AUS, INN = (0, -1, 0), (0, 1, 0), (1, 0, 0), (-1, 0, 0)
def _mix(*q): return tuple(norm_(sum(A(a, float)*w for a, w in q)))
MUSKEL = [
 ('deltaV', ('clavicle+', 'lowerarm01'), (.0, .52), _mix((FRONT, 1), (AUS, .35), ((0, 0, 1), .4)), .62, .30, .93), ('deltaM', ('upperarm01', 'lowerarm01'), (-.13, .52), _mix((AUS, 1), ((0, 0, 1), .55)), .66, .30, .94), ('deltaH', ('upperarm01', 'lowerarm01'), (-.06, .50), _mix((HINT, 1), (AUS, .4), ((0, 0, 1), .3)), .60, .30, .93),
 ('bizeps', ('upperarm01', 'lowerarm01'), (.20, 1.04), _mix((FRONT, 1), (INN, .1)), .74, .22, .95), ('trizeps', ('upperarm01', 'lowerarm01'), (.16, .98), _mix((HINT, 1), (AUS, .15)), .80, .22, .95), ('brach', ('upperarm01', 'lowerarm01'), (.45, 1.05), _mix((AUS, 1), (FRONT, .2)), .42, .30, .92),
 ('arm1', ('lowerarm01', 'wrist'), (-.10, .82), _mix((AUS, 1), (FRONT, .6)), .66, .22, .95), ('arm2', ('lowerarm01', 'wrist'), (-.04, .86), _mix((FRONT, 1), (INN, .55)), .66, .22, .95), ('arm3', ('lowerarm01', 'wrist'), (-.03, .84), _mix((HINT, 1), (AUS, .15)), .70, .22, .95), ('arm4', ('lowerarm01', 'wrist'), (-.02, .80), _mix((INN, 1), (HINT, .5)), .60, .25, .93),
 ('rectus', ('upperleg01', 'lowerleg01'), (.04, .95), FRONT, .44, .42, .95), ('vastL', ('upperleg01', 'lowerleg01'), (.12, .94), _mix((AUS, 1), (FRONT, .55)), .60, .28, .95), ('vastM', ('upperleg01', 'lowerleg01'), (.36, .97), _mix((INN, 1), (FRONT, .9)), .50, .28, .95),
 ('addu', ('upperleg01', 'lowerleg01'), (.10, .74), _mix((INN, 1), (HINT, .15)), .52, .25, .90), ('beugA', ('upperleg01', 'lowerleg01'), (.14, 1.03), _mix((HINT, 1), (AUS, .6)), .50, .24, .94), ('beugI', ('upperleg01', 'lowerleg01'), (.14, 1.03), _mix((HINT, 1), (INN, .6)), .50, .24, .94),
 ('tibial', ('lowerleg01', 'foot'), (.05, .84), _mix((FRONT, 1), (AUS, .75)), .52, .28, .94), ('peron', ('lowerleg01', 'foot'), (.06, .82), _mix((AUS, 1), (HINT, .25)), .42, .30, .94), ('wadeA', ('lowerleg01', 'foot'), (-.04, .72), _mix((HINT, 1), (AUS, .5)), .60, .20, .95), ('wadeI', ('lowerleg01', 'foot'), (-.04, .76), _mix((HINT, 1), (INN, .55)), .60, .20, .95), ('soleus', ('lowerleg01', 'foot'), (.30, .93), HINT, .52, .25, .80)]
def muskel_mat():
    """red fibres along the muscle, cream tendons at the ends; values: an (glow), blass (pale)"""
    if 'muskelfaser' in kern._M: return kern._M['muskelfaser']
    m = mat('muskelfaser', '#d01c22', .30, sss=.12, sss_r=.006, lack=.5); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); at = N('ShaderNodeAttribute'); at.attribute_name = 'faser'
    mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3.0, 8.5, 1); L(at.outputs['Vector'], mp.inputs[0]); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.; nz.inputs['Detail'].default_value = 4; L(mp.outputs[0], nz.inputs['Vector'])
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .32; e[0].color = (*rgb('#8d0a14'), 1); e[1].position = .66; e[1].color = (*rgb('#ee4138'), 1); q = e.new(.5); q.color = (*rgb('#cf1c24'), 1); L(nz.outputs[0], r.inputs[0])
    t = N('ShaderNodeAttribute'); t.attribute_name = 'sehne'; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(t.outputs['Fac'], mx.inputs[0]); L(r.outputs[0], mx.inputs['A']); mx.inputs['B'].default_value = (*rgb('#f7e6cf'), 1)
    b = N('ShaderNodeAttribute'); b.attribute_name = 'blass'; m2 = N('ShaderNodeMix'); m2.data_type = 'RGBA'; L(b.outputs['Fac'], m2.inputs[0]); L(mx.outputs['Result'], m2.inputs['A']); m2.inputs['B'].default_value = (*rgb('#f0a79c'), 1); L(m2.outputs['Result'], p.inputs['Base Color'])
    a = N('ShaderNodeAttribute'); a.attribute_name = 'an'; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 1.6; L(a.outputs['Fac'], mu.inputs[0]); L(mu.outputs[0], p.inputs['Emission Strength']); p.inputs['Emission Color'].default_value = (*rgb('#ff1408'), 1)
    bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .002; L(nz.outputs[0], bu.inputs['Height']); L(bu.outputs[0], p.inputs['Normal']); return m
def _netz(name, V, F, m, glatt=True):
    import bpy; me = bpy.data.meshes.new(name); me.from_pydata(A(V, float).tolist(), [], A(F).tolist() if isinstance(F, np.ndarray) else [tuple(map(int, f)) for f in F]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.polygons.foreach_set('use_smooth', [glatt]*len(me.polygons))
    for q in (m if isinstance(m, (list, tuple)) else [m]): me.materials.append(M(q) if isinstance(q, str) else q)
    return o
def att(o, name, v, art='FLOAT'):
    a = o.data.attributes.get(name) or o.data.attributes.new(name, art, 'POINT'); a.data.foreach_set('vector' if art == 'FLOAT_VECTOR' else 'value', A(v, 'f4').ravel())
def setz(o, V): o.data.vertices.foreach_set('co', A(V, 'f4').ravel()); o.data.update()
def rohrF(m, n):
    i, j = np.meshgrid(np.arange(m-1), np.arange(n), indexing='ij'); a = i*n+j; b = i*n+(j+1) % n; return np.stack([a, b, b+n, a+n], -1).reshape(-1, 4)
def rahmen(P, ref):
    T = norm_(np.gradient(P, axis=0)); N = norm_(ref-(ref*T).sum(1, keepdims=True)*T); return T, N, np.cross(T, N)
def roehre(P, R, n=12, ref=(0, -1, .01)):
    P = A(P, float); T, N, B = rahmen(P, np.broadcast_to(A(ref, float), P.shape)); a = np.arange(n)*2*PI/n; R = np.broadcast_to(A(R, float), (len(P),)); return P[:, None]+R[:, None, None]*(np.cos(a)[None, :, None]*N[:, None]+np.sin(a)[None, :, None]*B[:, None])
class Muskeln:
    """all limb muscles; form(K, spannung, schlaff, unten) -> points. spannung / schlaff: dict name -> 0..1 or a number"""
    st, n = 26, 22
    def __init__(s, k, nur=None, seiten='LR'):
        s.k = k; s.L = []; u = np.linspace(0, 1, s.st); a = np.arange(s.n)*2*PI/s.n
        for sg, S in ((1, 'L'), (-1, 'R')):
            if S not in seiten: continue
            for q in MUSKEL:
                name, (ja, jb), (u0, u1), d, br, ti, au = q
                if nur and name not in nur: continue
                d = A(d, float); 
                if ja == 'clavicle+': a0 = k.j('upperarm01.L')+A([-.035, 0, .012])
                else: a0 = k.j(ja+'.L')
                a1 = k.j(jb+'.L'); P0 = a0+(a1-a0)*(u0+(u1-u0)*u)[:, None]; ax = norm_(a1-a0); dd = norm_(d-ax*(d@ax)); ta = np.cross(ax, dd); tiefe = A([min(k.tief(p, dd), .13) for p in P0]); breit = A([min(k.tief(p, ta), .12)+min(k.tief(p, -ta), .12) for p in P0])/2
                from scipy.ndimage import gaussian_filter1d as g; tiefe, breit = g(tiefe, 1.6, mode='nearest'), g(breit, 1.6, mode='nearest'); prof = np.clip(np.sin(PI*np.clip(u*1.0, 0, 1)), 0, 1)**.62; prof = np.maximum(prof, .13); c = tiefe*(ti+au)/2; hr = tiefe*(au-ti)/2; aussen = tiefe*au
                C = P0+dd*(aussen-hr*prof)[:, None]-dd*0; f = A([sg, 1, 1]); C, dd2, ta2 = C*f, dd*f, ta*f; wi, ww = k.gewicht(C); 
                s.L.append(dict(name=name+'.'+S, C=C, wi=wi, ww=ww, d=np.broadcast_to(dd2, C.shape), ta=np.broadcast_to(ta2, C.shape), hr=hr*prof, hb=np.minimum(breit*br, .055)*np.maximum(prof, .16), prof=prof))
        nm = len(s.L); s.F = np.concatenate([rohrF(s.st, s.n)+i*s.st*s.n for i in range(nm)]); s.u, s.a = u, a; s.namen = [q['name'] for q in s.L]; cap = [[tuple(range(i*s.st*s.n+s.n-1, i*s.st*s.n-1, -1)), tuple(range((i+1)*s.st*s.n-s.n, (i+1)*s.st*s.n))] for i in range(nm)]; s.Fl = s.F.tolist()+[c for q in cap for c in q]
        s.WI = np.concatenate([q['wi'] for q in s.L]); s.WW = np.concatenate([q['ww'] for q in s.L]); s.C = np.concatenate([q['C'] for q in s.L]); s.D = np.concatenate([q['d'] for q in s.L]); s.TA = np.concatenate([q['ta'] for q in s.L])
    def obj(s, m=None):
        o = _netz('muskeln', s.form(s.k.fk({})), s.Fl, m or muskel_mat()); nm = len(s.L); U, An = np.meshgrid(s.u, s.a/2/PI, indexing='ij'); fa = np.stack([np.stack([U+i*3.7, np.abs(An*2-1)*2+i*1.9, 0*U], -1) for i in range(nm)]); att(o, 'faser', fa, 'FLOAT_VECTOR'); t = np.clip((np.abs(U*2-1)-.80)/.16, 0, 1); att(o, 'sehne', np.stack([t*t*(3-2*t)]*nm)); att(o, 'blass', np.zeros((nm,)+U.shape)); att(o, 'an', np.zeros((nm,)+U.shape)); return o
    def wert(s, o, name, w): att(o, name, np.repeat(A([w(n) if callable(w) else w.get(n, 0.) for n in s.namen], 'f4'), s.st*s.n))
    def form(s, K, spannung=0., schlaff=0., unten=(0, 1, 0)):
        R, t = K; C = s.k.lbs(s.C, s.WI, s.WW, K); rot = lambda v: norm_((np.einsum('nkij,nj->nki', R[s.WI], v)*s.WW[..., None]).sum(1)); D, TA = rot(s.D), rot(s.TA); un = A(unten, float); out = []
        for i, q in enumerate(s.L):
            j = slice(i*s.st, (i+1)*s.st); g = lambda x: float(x(q['name']) if callable(x) else x.get(q['name'], 0.) if isinstance(x, dict) else x); sp, sl = g(spannung), g(schlaff); pr = q['prof']; b = np.exp(-((s.u-.5)/.20)**2); ringe = 1+.012*np.sin(s.u*60+i)
            hr = q['hr']*(1+sp*(.55*b-.12)-sl*.30*pr)*ringe; hb = q['hb']*(1+sp*(.30*b-.12)+sl*.22*pr)*ringe; mitte = C[j]+D[j]*(-sp*(.50*b-.12)*q['hr'])[:, None]+un*(sl*(.010+.35*q['hr'])*pr*np.exp(-((s.u-.5)/.3)**2))[:, None]; c_, s_ = np.cos(s.a), np.sin(s.a); ex = lambda x: np.sign(x)*np.abs(x)**.88
            out.append(mitte[:, None]+D[j][:, None]*(hr[:, None]*ex(c_)[None])[..., None]+TA[j][:, None]*(hb[:, None]*ex(s_)[None])[..., None])
        return np.stack(out).reshape(-1, 3)
# ---------------------------------------------------------------- spine, cord, nerves
class Wirbel:
    def __init__(s, k):
        s.k = k; n = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head']; J = A([k.j(q) for q in n]); y = {0: .052, 1: .050, 2: .044, 3: .040, 4: .046, 5: .030, 6: .020, 7: .012, 8: .010}
        J = J+A([[0, 0, 0] for i in range(9)]); 
        def rueck(z): return -k.tief((0, 0, z), (0, -1, 0)), k.tief((0, 0, z), (0, 1, 0))
        Z = np.linspace(k.j('root')[2]-.01, k.j('head')[2]+.035, 60); bk = A([k.baum.ray_cast((0, .5, z), (0, -1, 0), 1.)[0][1] for z in Z]); from scipy.ndimage import gaussian_filter1d as g
        dep = np.interp(Z, [k.j('root')[2], k.j('spine03')[2], k.j('spine01')[2], k.j('neck02')[2], k.j('head')[2]+.035], [.062, .054, .056, .056, .078]); s.Z = Z; s.Y = g(bk-dep, 3, mode='nearest'); s.kurve = np.stack([0*Z, s.Y, Z], 1)                   # centre of the vertebral bodies
    def punkt(s, z, y=0.): return A([0, float(np.interp(z, s.Z, s.Y))+y, z])
    def bauen(s, m, mb):
        """24 vertebrae (body, arch, spinous process, transverse processes) + discs; returns points / faces per material"""
        z1, z0 = s.k.j('head')[2]+.012, s.k.j('root')[2]+.045; h = np.r_[np.linspace(.0135, .0165, 7), np.linspace(.020, .026, 12), np.linspace(.029, .033, 5)]; h *= (z1-z0)/h.sum(); z = z1-np.r_[0, np.cumsum(h)]; V, F, V2, F2 = [], [], [], []; s.teil = []; nv = nv2 = 0; a = np.arange(20)*2*PI/20
        def dazu(P, L): 
            nonlocal nv; m_, n_ = P.shape[:2]; s.teil.extend([len(V)]*(m_*n_)); V.append(P.reshape(-1, 3)); F.extend((rohrF(m_, n_)+nv).tolist()); F.append(tuple(range(nv+n_-1, nv-1, -1))); F.append(tuple(range(nv+(m_-1)*n_, nv+m_*n_))); nv += m_*n_
        for i in range(24):
            zo, zu = z[i], z[i+1]; hh = zo-zu; c = s.punkt((zo+zu)/2); T = norm_(s.punkt(zo)-s.punkt(zu)); N = norm_(np.cross((1, 0, 0), T)); r = np.interp(i, [0, 6, 18, 23], [.0105, .0125, .0185, .0245]); q = A([-.40, -.36, -.2, 0, .2, .36, .40])*hh; rr = r*A([.86, .98, .92, .86, .92, .98, .86]); P = c+q[:, None, None]*T+rr[:, None, None]*(1.12*np.cos(a)[None, :, None]*A([1, 0, 0])+.82*np.sin(a)[None, :, None]*N); dazu(P, 0)
            rt = r*.25; hi = N if N[1] > 0 else -N; h0 = c+hi*(r*.8+.013); L_ = np.interp(i, [0, 6, 7, 18, 23], [.012, .022, .028, .024, .026]); dn = np.interp(i, [0, 6, 12, 18, 23], [.2, .4, 1.2, .5, .2])
            dazu(roehre(spl([h0, h0+norm_(hi-T*dn*.5)*L_*.5, h0+norm_(hi-T*dn)*L_], 6), [rt*1.5, rt*1.3, rt*1.1, rt*1.1, rt*1.4, rt*.7], 8, (1, 0, 0)), 0)
            for sg in (-1, 1): dazu(roehre(spl([c+hi*r*.55+A([sg*r*.75, 0, 0]), c+hi*(r*.8+.006)+A([sg*(r*.75+.004), 0, 0]), h0], 7), rt*1.15, 8, T), 0); dazu(roehre(spl([c+hi*(r*.8+.004)+A([sg*(r*.7+.003), 0, 0]), c+hi*(r*.8+.012)+A([sg*(r*.9+.013), 0, 0]), c+hi*(r*.8+.018)+A([sg*(r+.020), 0, 0])], 6), [rt*1.3, rt*1.1, rt, rt, rt*1.2, rt*.6], 8, T), 0)
            c2 = s.punkt(zu); q2 = A([-.11, -.05, .05, .11])*hh; r2 = r*A([.88, .98, .98, .88]); P = c2+q2[:, None, None]*T+r2[:, None, None]*(1.12*np.cos(a)[None, :, None]*A([1, 0, 0])+.82*np.sin(a)[None, :, None]*N); V2.append(P.reshape(-1, 3)); F2.extend((rohrF(4, 20)+nv2).tolist()+[tuple(range(nv2+19, nv2-1, -1)), tuple(range(nv2+60, nv2+80))]); nv2 += 80
        # sacrum
        z_ = np.linspace(z[-1]-.004, z[-1]-.10, 8); P = np.stack([s.punkt(max(q, s.Z[0]), .010*i_*.35)+A([0, 0, min(0, q-s.Z[0])]) for i_, q in enumerate(z_)]); dazu(P[:, None]+np.linspace(.046, .010, 8)[:, None, None]*(np.cos(a)[None, :, None]*A([1, 0, 0])+.34*np.sin(a)[None, :, None]*A([0, 1, 0])), 0); s.z = z
        return (np.concatenate(V), F), (np.concatenate(V2), F2)
    def mark(s, n=60):
        """cord: from the brain stem to the first lumbar vertebra"""
        zo, zu = s.k.j('head')[2]+.045, s.z[19]-.01 if hasattr(s, 'z') else 1.1; Z = np.linspace(zo, zu, n); r = np.interp(np.linspace(0, 1, n), [0, .12, .2, .6, .85, .93, 1], [.0065, .0062, .0068, .0055, .0064, .0045, .0012])
        rr = np.interp(Z, [s.z[-1], s.z[18], s.z[6], s.z[0]], [.0245, .0185, .0125, .0105]); return np.stack([s.punkt(q, w*.82+.0065) for q, w in zip(Z, rr)]), r
def nervenbahn(k, w, S='R'):
    """cauda equina -> femoral nerve -> front thigh muscle (one side), rest pose"""
    sg = -1 if S == 'R' else 1; C, _ = w.mark(); f = A([sg, 1, 1]); hu, kn = k.j('upperleg01.L'), k.j('lowerleg01.L'); zl = w.z[21]; a = w.punkt(zl, .024); o = lambda u, v, x=0.: hu+(kn-hu)*u+A([x, -v, 0])
    v = lambda u: k.tief(hu+(kn-hu)*u, (0, -1, 0)); P = [C[-3], a, w.punkt(zl-.02, .016)+A([.022, 0, 0]), A([.060, a[1]-.030, zl-.065]), A([.082, hu[1]-.045, hu[2]+.055]), o(.02, v(.02)*.80, -.004), o(.16, v(.16)*.62, .0), o(.34, v(.34)*.50, .004), o(.52, v(.52)*.52, .006)]; return spl(A(P)*f, 90)
def aeste(k, w, S='R', n=9, seed=3):
    r = np.random.default_rng(seed); N = nervenbahn(k, w, S); hu, kn = k.j('upperleg01.'+S), k.j('lowerleg01.'+S); aus = []
    for i in range(n):
        j = 58+int(i*30/n); p = N[j]; T = norm_(N[j]-N[j-2]); an = r.uniform(-1.3, 1.3); d = A([math.sin(an), -abs(math.cos(an))*.55, 0]); L = .045+.03*r.random(); q = [p, p+T*L*.4+d*L*.20, p+T*L*.8+d*L*.42+r.normal(size=3)*.003, p+T*L*1.2+d*L*.55+r.normal(size=3)*.004]; aus.append(spl(q, 14))
    return aus
def armnerv(k, w, S='L'):
    f = A([1 if S == 'L' else -1, 1, 1]); a, b, c = k.j('upperarm01.L'), k.j('lowerarm01.L'), k.j('wrist.L'); p = w.punkt(w.z[5], .016); return spl(A([p, p+A([.03, -.012, -.012]), a+A([-.05, -.005, .0]), a+(b-a)*.15+A([-.012, -.006, -.012]), a+(b-a)*.6+A([-.014, -.008, 0]), b+A([-.008, -.018, 0]), b+(c-b)*.5+A([0, -.008, 0]), c+A([0, -.004, 0])])*f, 80)
def gehirn_teile(k):
    """brain from the hirnfrost head model (cm, one half) -> metres in the glass head: {name: (V, F)}, both halves"""
    e = (k.j('eye.L')+k.j('eye.R'))/2; aus = {}
    for n in ('grosshirn', 'kleinhirn', 'stamm'):
        R = np.load(f'{KOPF}/{n}.npz'); v, t, ka = R['v'], R['t'], R['kappe']; t = t[~ka] if n != 'stamm' or 1 else t; s = .0099
        P = np.stack([v[:, 1], v[:, 0], v[:, 2]], 1)*s; P[:, 1] += e[1]-.004; P[:, 2] += e[2]; Q = P*A([-1, 1, 1]); fu = R['furche'] if 'furche' in R.files else None; aus[n] = (np.concatenate([P, Q]), np.concatenate([t[:, ::-1], t+len(P)]), None if fu is None else np.concatenate([fu, fu]))
    return aus
def rippen(k, w):
    """10 pairs of ribs hugging the inside of the skin + breastbone: list of (path, radius)"""
    aus = []; hs = k.j('spine01')[2]
    for i in range(10):
        z0 = w.z[7+i]-.004; p = w.punkt(z0, .022)
        for sg in (-1, 1):
            Q = []
            for j, a in enumerate(np.linspace(-78, 84-(max(0, i-6)*22), 13)):
                a = math.radians(a); z = z0-.055*(j/12)**1.2-.045*math.sin(PI*j/12)-(0 if i < 6 else -.03*(j/12)); c = A([0, float(np.interp(z, w.Z, w.Y))-.055, z]); d = A([sg*math.cos(a), -math.sin(a), 0]); L = k.tief(c, d); arm = .150-.004*abs(i-4) if L > .15 else L-.018; Q.append(c+d*min(arm, L-.016))
            Q[0] = p+A([sg*.024, .0, 0]); aus.append((spl(Q, 40), .0048))
    return aus
def fensterbein(k, S='R', dick=.006, mitte_u=.60, gr=(.052, .085)):
    """opaque leg (skin with real thickness) with a rounded window over the front thigh; returns object in rest pose plus skinning weights"""
    import bpy, bmesh
    p = f'{MOD}/bein_{S}_{mitte_u}_{gr[0]}_{gr[1]}.npz'
    if not os.path.exists(p):
        hu, kn = k.j('upperleg01.'+S), k.j('lowerleg01.'+S); sg = -1 if S == 'R' else 1; keep = (k.V[:, 0]*sg > .004) & (k.V[:, 2] < hu[2]-.0); F = [f for f in k.F if keep[f].all()]; o = _netz('bein', k.V, F, mat('x')); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; o = mesh(o); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = dick; s.offset = -1; o = mesh(o)
        b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS'); b.to_mesh(o.data); b.free(); o.data.materials.clear(); o.data.materials.append(mat('x'))
        c = hu+(kn-hu)*mitte_u; d = norm_(A([sg*.55, -1, 0])); from mathutils import Vector, Matrix; z = norm_(kn-hu); x = norm_(np.cross(z, d)); n = 48; a = np.arange(n)*2*PI/n; ex = lambda q: np.sign(q)*np.abs(q)**.5; R_ = np.stack([ex(np.cos(a))*gr[0], ex(np.sin(a))*gr[1]], 1); P = np.stack([c+x*u[0]+z*u[1]+d*t for t in (.03, .16) for u in R_]); w = _netz('stanze', P, [(j, (j+1) % n, n+(j+1) % n, n+j) for j in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))], mat('rand')); bm = bmesh.new(); bm.from_mesh(w.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(w.data); bm.free()
        q = o.modifiers.new('b', 'BOOLEAN'); q.object = w; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; q.material_mode = 'TRANSFER'; o = mesh(o); me = o.data; me.calc_loop_triangles(); V = A([v.co[:] for v in me.vertices]); T = A([t.vertices[:] for t in me.loop_triangles]); mi = A([t.material_index for t in me.loop_triangles]); wi, ww = k.gewicht(V); np.savez(p, V=V, T=T, mi=mi, wi=wi, ww=ww)
        for q in (o, w): bpy.data.objects.remove(q)
    return np.load(p)

def knochen(k, w):
    """long bones, kneecaps, pelvis: list of (V, F, bone the part belongs to is found by weights)"""
    aus = []
    def rohr_(P, R, n=14, ref=(0, -1, .01)): q = roehre(spl(P, 40), np.interp(np.linspace(0, 1, 40), np.linspace(0, 1, len(R)), R), n, ref); m_ = len(q); aus.append((q.reshape(-1, 3), rohrF(m_, n).tolist()+[tuple(range(n-1, -1, -1)), tuple(range((m_-1)*n, m_*n))]))
    for sg, S in ((1, 'L'), (-1, 'R')):
        J = lambda n: k.j(n+'.'+S); hu, kn, fu = J('upperleg01'), J('lowerleg01'), J('foot'); a, b, c = J('upperarm01'), J('lowerarm01'), J('wrist'); x = A([sg, 0, 0])
        rohr_([hu-x*.030+A([0, .002, .012]), hu-x*.004+A([0, .002, -.004]), hu+(kn-hu)*.10+x*.010, hu+(kn-hu)*.5+A([0, -.010, 0]), hu+(kn-hu)*.90, hu+(kn-hu)*.985], [.004, .021, .015, .020, .0135, .0125, .0125, .0145, .024, .025, .006]); rohr_([kn-(kn-hu)*.0-A([0, 0, .012]), kn+(fu-kn)*.12, kn+(fu-kn)*.5, kn+(fu-kn)*.95], [.006, .025, .021, .014, .0115, .0105, .010, .011, .016, .006])
        rohr_([kn+(fu-kn)*.10+x*.026+A([0, .012, 0]), kn+(fu-kn)*.5+x*.024+A([0, .010, 0]), kn+(fu-kn)*.98+x*.018], [.004, .009, .005, .005, .005, .008, .004]); pa = kn+A([0, -k.tief(kn, (0, -1, 0))*.72, .012]); V, F = [], []; q = kugel_(pa, (.019, .010, .022)); aus.append(q)
        rohr_([a-x*.012+A([0, 0, .006]), a+(b-a)*.08, a+(b-a)*.5, a+(b-a)*.97], [.004, .019, .016, .011, .010, .0095, .010, .015, .005]); d = norm_(np.cross(c-b, (0, 0, 1))); rohr_([b+(c-b)*.02+d*.008, b+(c-b)*.5+d*.011, b+(c-b)*.97+d*.008], [.004, .009, .006, .006, .006, .009, .004]); rohr_([b-(c-b)*.02-d*.006, b+(c-b)*.5-d*.009, b+(c-b)*.95-d*.008], [.004, .011, .008, .006, .005, .006, .003])
        # hip bone: curved wing with thickness + rami
        hinten = w.punkt(w.z[-1]-.01, .020)+x*.040; oben = A([sg*.128, hu[1]+.012, hu[2]+.115]); vorn = A([sg*.118, hu[1]-.055, hu[2]+.060]); pf = hu+A([-sg*.012, 0, .018]); n1, n2 = 26, 12; U = np.linspace(0, 1, n1); cr = spl([hinten, (hinten+oben)/2+A([sg*.018, .010, .030]), oben, vorn], n1); un = spl([hinten+A([0, -.004, -.060]), pf+A([-sg*.02, .030, .012]), pf, pf+A([sg*.006, -.022, .010])], n1); v = np.linspace(0, 1, n2)[None, :, None]; P = cr[:, None]*(1-v)+un[:, None]*v; nx = A([sg, -.35, .1]); P = P-nx*(.020*np.sin(PI*v)*np.sin(PI*U)[:, None, None]); di = (.0032+.004*(1-np.sin(PI*np.clip(v, .0, 1)))); P1, P2 = P+nx*di, P-nx*di; Q = np.concatenate([P1, P2[:, ::-1]], 1); rnd = Q.reshape(-1, 3); m_ = 2*n2; aus.append((rnd, rohrF(n1, m_).tolist()+[tuple(range(m_-1, -1, -1)), tuple(range((n1-1)*m_, n1*m_))]))
        sy = A([sg*.007, hu[1]-.050, hu[2]-.030]); rohr_([pf+A([-sg*.012, -.010, 0]), (pf+sy)/2+A([0, -.012, .012]), sy], [.013, .010, .008, .010, .012]); rohr_([sy, sy+A([sg*.030, .030, -.045]), pf+A([-sg*.018, .030, -.055]), pf+A([-sg*.012, .022, -.005])], [.010, .007, .008, .013, .011, .010])
    return aus
def kugel_(c, gr, n=20):
    th = np.linspace(.02, PI-.02, n); ph = np.arange(n)*2*PI/n; P = np.stack([np.sin(th)[:, None]*np.cos(ph)[None], np.sin(th)[:, None]*np.sin(ph)[None], np.cos(th)[:, None]*np.ones(n)[None]], -1)*A(gr)+A(c); return P.reshape(-1, 3), rohrF(n, n).tolist()+[tuple(range(n-1, -1, -1)), tuple(range((n-1)*n, n*n))]
def hautflaechen(k):
    """skin faces that can be seen from outside (no mouth cavity, no eye sockets)"""
    p = MOD+'/aussen.npy'
    if not os.path.exists(p):
        from mathutils import Vector; r = np.random.default_rng(1); D = norm_(r.normal(size=(90, 3))); ok = np.ones(len(k.F), bool)
        for i, f in enumerate(k.F):
            c = k.V[f].mean(0)
            if c[2] < k.j('neck02')[2]: continue
            n = norm_(np.cross(k.V[f[1]]-k.V[f[0]], k.V[f[2]]-k.V[f[0]])); d = D[D@n > .15]; frei = sum(k.baum.ray_cast(Vector(c+n*.0006), Vector(q), .5)[0] is None for q in d); ok[i] = frei > .22*len(d)
        np.save(p, ok)
    return k.F[np.load(p)]
