"""Einschlafzucken. Models: koerper.py (glass body), schlaf.py (bedroom, sleeper), cut head from hirnfrost/film.py."""
from kern import *
import kern, os, sys, math, random, importlib.util
import numpy as np
D_ = os.path.dirname(os.path.abspath(__file__)); D_ in sys.path or sys.path.insert(0, D_)
from schlaf import *; from schlaf import _h
from koerper import *
from koerper import _netz
# ================================================================= glass body, ready to animate
def geist(name='geist', rand='#ffffff', staerke=.9, exp=2.2, farbe='#f4fbff'):
    import bpy
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; o = N('ShaderNodeOutputMaterial'); tr = N('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*rgb(farbe), 1); e = N('ShaderNodeEmission'); e.inputs[0].default_value = (*rgb(rand), 1); lw = N('ShaderNodeLayerWeight'); pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = exp; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = staerke; ge = N('ShaderNodeNewGeometry'); s = N('ShaderNodeMath'); s.operation = 'SUBTRACT'; s.inputs[0].default_value = 1; L(ge.outputs['Backfacing'], s.inputs[1]); m2 = N('ShaderNodeMath'); m2.operation = 'MULTIPLY'
    mx = N('ShaderNodeMixShader'); L(lw.outputs['Facing'], pw.inputs[0]); L(pw.outputs[0], mu.inputs[0]); L(mu.outputs[0], m2.inputs[0]); L(s.outputs[0], m2.inputs[1]); L(m2.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'; kern._M[name] = m; return m
def leucht_mat(name, farbe, glut, kraft=5., rau=.32, attr='an'):
    """material whose glow comes from a per-vertex attribute"""
    if name in kern._M: return kern._M[name]
    m = mat(name, farbe, rau, sss=.0, lack=.4); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = N('ShaderNodeAttribute'); a.attribute_name = attr; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = kraft; L(a.outputs['Fac'], mu.inputs[0]); L(mu.outputs[0], p.inputs['Emission Strength']); p.inputs['Emission Color'].default_value = (*rgb(glut), 1); m.cycles.emission_sampling = 'NONE'; return m
def knochen_mat():
    """bone; where the attribute `schnitt` is 1: spongy cut face"""
    if 'knochen_s' in kern._M: return kern._M['knochen_s']
    m = mat('knochen_s', '#f3e6c9', .45, relief=.1, korn=60, lack=.15); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = N('ShaderNodeAttribute'); a.attribute_name = 'schnitt'; t = N('ShaderNodeTexCoord'); v = N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 420; L(t.outputs['Object'], v.inputs['Vector']); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .15; e[0].color = (*rgb('#c8604c'), 1); e[1].position = .5; e[1].color = (*rgb('#f6dcb8'), 1); L(v.outputs['Distance'], r.inputs[0]); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(a.outputs['Fac'], mx.inputs[0]); mx.inputs['A'].default_value = (*rgb('#f3e6c9'), 1); L(r.outputs[0], mx.inputs['B']); L(mx.outputs['Result'], p.inputs['Base Color']); return m
def hirn_mat():
    """brain colour with values blau (asleep) and rot (alarm)"""
    if 'hirn3' in kern._M: return kern._M['hirn3']
    import bpy; m = mat('hirn3', '#eeb0a6', .3, sss=.0, lack=.5); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = N('ShaderNodeAttribute'); a.attribute_name = 'furche'; r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .1; e[0].color = (*rgb('#f2b4a9'), 1); e[1].position = .85; e[1].color = (*rgb('#a03a44'), 1); L(a.outputs['Fac'], r.inputs[0]); r2 = N('ShaderNodeValToRGB'); e = r2.color_ramp.elements; e[0].position = .1; e[0].color = (*rgb('#5a78c8'), 1); e[1].position = .85; e[1].color = (*rgb('#1c2c66'), 1); L(a.outputs['Fac'], r2.inputs[0]); v = N('ShaderNodeValue'); v.name = 'blau'; v.outputs[0].default_value = 0; w = N('ShaderNodeValue'); w.name = 'rot'; w.outputs[0].default_value = 0; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(v.outputs[0], mx.inputs[0]); L(r.outputs[0], mx.inputs['A']); L(r2.outputs[0], mx.inputs['B']); my = N('ShaderNodeMix'); my.data_type = 'RGBA'; L(w.outputs[0], my.inputs[0]); L(mx.outputs['Result'], my.inputs['A']); my.inputs['B'].default_value = (*rgb('#ff1a10'), 1); L(my.outputs['Result'], p.inputs['Base Color']); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .9; L(w.outputs[0], mu.inputs[0]); L(mu.outputs[0], p.inputs['Emission Strength']); p.inputs['Emission Color'].default_value = (*rgb('#ff1a10'), 1); return m
def dreh_auf(a, b):
    """smallest rotation that turns direction a to b"""
    a, b = norm_(a), norm_(b); v = np.cross(a, b); c = a@b; K = A([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3)+K+K@K/(1+c+1e-9)
def achsdreh(ax, w): x, y, z = norm_(ax); c, s = math.cos(w), math.sin(w); K = A([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3)+s*K+(1-c)*K@K
class Glas(Koerper):
    def fk(s, d):
        R = np.zeros((len(s.N), 3, 3)); t = np.zeros((len(s.N), 3)); L = {s.i[k]: v for k, v in d.items() if k in s.i}; Z = d.get('ziel', {}); Z = {s.i[k]: v for k, v in Z.items()}
        for k in s.ordn:
            p = s.par[k]; Rp, tp = (d.get('dreh', np.eye(3)), A(d.get('ort', (0, 0, 0)), float)) if p < 0 else (R[p], t[p]); r = L.get(k)
            if r is not None and np.ndim(r) == 1: x, y, z = (math.radians(q) for q in r); r = achsdreh((0, 0, 1), z)@achsdreh((0, 1, 0), y)@achsdreh((1, 0, 0), x)
            if k in Z: r = dreh_auf(Z[k][0], Rp.T@norm_(Z[k][1]))@(np.eye(3) if r is None else r)       # ziel: {bone: (rest direction, wanted world direction)}
            R[k] = Rp if r is None else Rp@r; t[k] = Rp@s.H[k]+tp-R[k]@s.H[k]
        return R, t
    def pose(s, arm_L=(.18, .02, -1), unter_L=(.05, -.02, -1), arm_R=(-.18, .02, -1), unter_R=(-.05, -.02, -1), bein_L=(.05, 0, -1), knie_L=(.03, 0, -1), bein_R=(-.05, 0, -1), knie_R=(-.03, 0, -1), griff_L=.25, griff_R=.25, hand_L=None, hand_R=None, ort=(0, 0, 0), kopf=(0, 0, 0), brust=(0, 0, 0)):
        Z = {}; d = dict(ort=ort, ziel=Z, head=kopf, spine03=brust); sg = dict(L=1, R=-1)
        for S, a, u, b, k_, h in (('L', arm_L, unter_L, bein_L, knie_L, hand_L), ('R', arm_R, unter_R, bein_R, knie_R, hand_R)):
            for n, m, v in (('upperarm01', 'lowerarm01', a), ('lowerarm01', 'wrist', u), ('upperleg01', 'lowerleg01', b), ('lowerleg01', 'foot', k_)): Z[f'{n}.{S}'] = (s.j(f'{m}.{S}')-s.j(f'{n}.{S}'), v)
            f = norm_(s.j(f'finger3-1.{S}')-s.j(f'wrist.{S}')); q = s.j(f'finger2-1.{S}')-s.j(f'finger5-1.{S}'); ax = norm_(np.cross(f, np.cross(q, f))); ax = norm_(q); g = dict(L=griff_L, R=griff_R)[S]; Z[f'wrist.{S}'] = (f, h if h is not None else u)
            for i in range(2, 6):
                for j_, w in ((1, 60), (2, 75), (3, 45)): d[f'finger{i}-{j_}.{S}'] = achsdreh(ax, math.radians(w*g)*s.fing)
        return s.fk(d)
    fing = 1.
class Figur:
    """glass body with all parts; setzen(K, spannung, schlaff, blass, an) moves everything"""
    def __init__(s, rippen_=(1, -1), schnitt=False, nerven=('beinR',), hirn=True, hautm=None):
        import bpy; k = s.k = Glas(); K0 = k.fk({}); s.starr = []; s.skin = _netz('glashaut', k.haut(K0), hautflaechen(k), hautm or geist()); u = s.skin.modifiers.new('s', 'SUBSURF'); u.levels = 0; u.render_levels = 1
        for q in ('visible_diffuse', 'visible_glossy', 'visible_shadow'): setattr(s.skin, q, False)
        s.mus = Muskeln(k); s.mo = s.mus.obj(); w = s.w = Wirbel(k); (v, f), (v2, f2) = w.bauen(0, 0); km = knochen_mat()
        def dazu(name, V, F, m, attr=None):
            o = _netz(name, V, F, m); wi, ww = k.gewicht(A(V)); s.starr.append((o, A(V), wi, ww))
            for a, b in (attr or {}).items(): att(o, a, b)
            return o
        s.dazu = dazu
        if schnitt:                             # sagittal cut through the spine: the half towards -x is gone
            v2[:, 0] = np.maximum(v2[:, 0], .0005); v[:, 0] = np.maximum(v[:, 0], (A(w.teil) % 6)*.00025)
        s.wirbel = dazu('wirbel', v, f, km, dict(schnitt=(v[:, 0] <= (A(w.teil) % 6)*.00025+1e-6).astype('f4') if schnitt else 0*v[:, 0])); dazu('disk', v2, f2, mat('disk', '#bfe3ee', .25, lack=.6))
        nm = leucht_mat('nerv_an', '#ffce1f', '#fff3a0', 6.); s.nerv = []
        def nerv(name, P, r, n=10): R_ = np.broadcast_to(A(r, float), (len(P),)); q = roehre(P, R_, n); o = dazu(name, q.reshape(-1, 3), rohrF(*q.shape[:2]).tolist(), nm); att(o, 'an', np.zeros(len(P)*n)); s.nerv.append((name, o, P, R_, n)); return o
        C, r = w.mark(); s.C = C; nerv('mark', C, r, 14); zc = np.linspace(w.z[18], w.z[24]-.006, 30); nerv('cauda', np.stack([w.punkt(q, np.interp(q, [w.z[-1], w.z[18]], [.0245, .0185])*.82+.0065) for q in zc]), np.linspace(.0068, .0050, 30), 12); s.N = {}
        for S in 'LR':
            if 'bein'+S in nerven:
                s.N[S] = P = nervenbahn(k, w, S); nerv('bein'+S, P, np.interp(np.linspace(0, 1, 90), [0, .1, .5, 1], [.0022, .0042, .0044, .0022])); [nerv(f'ast{i}{S}', Q, np.linspace(.0020, .0007, 14), 6) for i, Q in enumerate(aeste(k, w, S))]
            if 'arm'+S in nerven: s.N['a'+S] = P = armnerv(k, w, S); nerv('arm'+S, P, np.linspace(.0035, .0018, 80))
        r_ = np.random.default_rng(4)
        for i in range(2, 22):                  # short nerve roots
            for sg in ((1,) if schnitt else (1, -1)): p = w.punkt(w.z[i], .018); nerv('wurzel', spl([p, p+A([sg*.018, .002, -.006]), p+A([sg*.045, -.004, -.018])], 10), np.linspace(.0022, .001, 10), 6)
        for i, (P, r) in enumerate(rippen(k, w)):
            if (1 if i % 2 else -1) in rippen_: q = roehre(P, r); dazu('rippe', q.reshape(-1, 3), rohrF(*q.shape[:2]).tolist(), km, dict(schnitt=np.zeros(q.shape[0]*q.shape[1])))
        for V, F in knochen(k, w): dazu('knochen', V, F, km, dict(schnitt=np.zeros(len(V))))
        if hirn:
            for n, (V, F, fu) in gehirn_teile(k).items(): o = dazu(n, V, F.tolist(), hirn_mat() if n != 'stamm' else leucht_mat('stamm_an', '#f1c79a', '#ffe36a', 3.)); s.starr[-1] = (o, V, None, None); fu is not None and att(o, 'furche', fu); n == 'stamm' and att(o, 'an', np.zeros(len(V)))
    def teile(s): return [s.skin, s.mo]+[q[0] for q in s.starr]
    def setzen(s, K, spannung=0., schlaff=0., blass=0., an=0., fest=False, unten=(0, 1, 0)):
        setz(s.skin, s.k.haut(K)); setz(s.mo, s.mus.form(K, spannung, schlaff, unten)); w = lambda x: (lambda n: float(x(n) if callable(x) else x.get(n, 0.) if isinstance(x, dict) else x)); s.mus.wert(s.mo, 'blass', w(blass)); s.mus.wert(s.mo, 'an', w(an))
        if not fest:
            R, t = K; h = s.k.i['head']
            for o, V, wi, ww in s.starr: setz(o, V@R[h].T+t[h] if wi is None else s.k.lbs(V, wi, ww, K))
    def glut(s, fn):
        """fn(name, u (0..1 along the nerve)) -> glow 0..1"""
        for name, o, P, R_, n in s.nerv: att(o, 'an', np.repeat(np.clip(fn(name, np.linspace(0, 1, len(P))), 0, 1.5), n))
def liegend(obs, hoehe=0.):
    """group that lays the standing world down: head towards +X, face up (+Z), the left side looks to -Y"""
    import bpy; from mathutils import Matrix; g = gruppe([], (0, 0, 0), 'liegend')
    for o in obs:
        if o.parent is None: o.parent = g
    g.matrix_world = Matrix(((0, 0, 1, 0), (-1, 0, 0, 0), (0, -1, 0, hoehe), (0, 0, 0, 1))); return g
def liege(k, K, br=.46, z0=-.10, z1=2.02, dick=.20, farbe='#6f9ae0', basis=None):
    """white mattress block with a dent that fits the body; .tief(f) = extra depth of the dent"""
    V = k.haut(K); nx, nz = 90, 170; X = np.linspace(-br, br, nx); Z = np.linspace(z0, z1, nz); y0 = np.percentile(V[:, 1], 98)-.035 if basis is None else basis; H = np.full((nz, nx), -9.); ix = np.round((V[:, 0]+br)/(2*br)*(nx-1)).astype(int); iz = np.round((V[:, 2]-z0)/(z1-z0)*(nz-1)).astype(int); g = (ix >= 0)*(ix < nx)*(iz >= 0)*(iz < nz); np.maximum.at(H, (iz[g], ix[g]), V[g, 1])
    from scipy.ndimage import gaussian_filter, maximum_filter; H = maximum_filter(H, 5); XX, ZZ = np.meshgrid(X, Z)
    rund = lambda: np.clip((np.maximum(np.abs(XX)/br, np.abs(ZZ-(z0+z1)/2)/((z1-z0)/2))-.955)/.045, 0, 1)**2*.022
    def top(t=0.): return np.stack([XX, gaussian_filter(y0+np.maximum(0, H+.006+t-y0), 2.2)+rund(), ZZ], -1)
    F = rohr_gitter(nz, nx); o = _netz('liege', top().reshape(-1, 3), F, stoff_mat('liege', farbe, None, korn=50, relief=.2))
    b = box((2*br-.004, dick, z1-z0-.004), (0, y0+dick/2+.018, (z0+z1)/2), stoff_mat('liege', farbe, None, korn=50, relief=.2), .03); kd = [box((2*br+.004, .010, z1-z0+.004), (0, y0+q, (z0+z1)/2), mat('keder_w', '#f4f8ff', .7), .005) for q in (.028, dick)]; return o, top, y0, [o, b]+kd
def rohr_gitter(nz, nx): j, i = np.meshgrid(np.arange(nz-1), np.arange(nx-1), indexing='ij'); a = (j*nx+i).ravel(); return np.stack([a, a+1, a+nx+1, a+nx], -1)

# ================================================================= shots
def szene_bett(wachlage=True, boden=True):
    anfang(); licht_nacht(); h, Mo = jonas(); return h, Mo, bettgestell(boden)
def s1(t):
    import bpy; pl, fa = t.wort('plötzlich'), t.wort('fällst'); h, Mo, halb = szene_bett(); auf = pl+4; los = auf+3; lider(Mo, lambda f: max(1-ez(f, pl+2, pl+5), 0) if f > 22 else 1.); z_ = lambda f: math.sin(f*.95)
    beine(Mo, lambda f: None if f < los+5 else (lambda w: dict(L=(.10*w, -.34*w-.10*w*z_(f), .34*w+.10*w*z_(f), -25*w), R=(-.12*w, -.22*w+.10*w*z_(f), .26*w-.10*w*z_(f), -15*w)))(ez(f, los+5, los+16)))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=2, blinks=False); Mo.set_pose(h, 'steht', 0, arm_L=ARM(), arm_R=ARM(), head=(2, 0, 6)); Mo.set_pose(h, 'steht', 8, blend=18, arm_L=ARM(), arm_R=ARM(), head=(4, 4, 15), neck=(0, 2, 4)); Mo.emotion(h, 'schlaeft', 0); Mo.emotion(h, 'schrei', pl+2, blend=3); Mo.look(h, None, 0)
        Mo.set_pose(h, 'steht', auf-5, blend=6, arm_L=WURF(.02, -.17), arm_R=WURF(.10, -.17)); i = 0          # narrow at first: the hands have to pass between the two open mattress halves
        for f in range(los+9, t.N+4, 6): i += 1; Mo.set_pose(h, 'steht', f, blend=6, arm_L=WURF(.16 if i % 2 else -.12, -.02), arm_R=WURF(-.10 if i % 2 else .16, .02), head=(-6, 5*(-1)**i, 4*(-1)**i))
    d = Decke(oben=1.31); P = koerperpunkte(h, [1])[0]; H = d.H(P); d.bauen(d.V(H)); ki = kissen(); himmel(); W = []; rng = random.Random(4)
    for q in range(9): W.append((wolke((0, 0, 0), rng.uniform(.8, 1.5), q), rng.uniform(-2.6, 2.6), rng.uniform(4, 22), 1+rng.uniform(-3.0, 2.6)))
    fall = lambda f, g=1.: 0. if f < los else g*(.5*13*((f-los)/24)**2+.9*(f-los)/24)
    from common import area; sch = area((0, -2.2, 2.0), (0, 0, 1.1), 1.6, .1, (1, .95, .88), 'fall'); sch.visible_camera = False; sch.constraints.clear(); sch.rotation_euler = (math.radians(68), 0, 0); key(sch.data, 'energy', [(1, .1), (los, .1), (los+8, 125), (t.N, 210)])
    def bewegen(f):
        sch.location = (.1, fall(f)-2.4, 2.1); klappe(halb, 96*raus(f, auf, auf+6)+8*wipp(f, auf+6, 6, 9)); y = fall(f); h.rig.location = (.10*math.sin(max(0, f-los-8)*.12), y, .0); h.rig.rotation_euler = (math.radians(-14*ez(f, los+7, t.N)), math.radians(22*ez(f, los+5, t.N+6)), 0)
        x = max(0, f-los-6)/24; w = ez(f, los+7, los+17); atm = .004*math.sin(f*.16)*np.exp(-((d.XX/.25)**2+((d.ZZ-1.2)/.3)**2)); V = d.V(H-atm); ph = f*.62; V[..., 1] += fall(f, .70)-.05*ez(f, los-2, los+2)-.12*w+w*(.13*np.sin(d.XX*6+ph)+.11*np.sin(d.ZZ*5-ph*1.2)+.05*np.sin(d.XX*9-d.ZZ*7+ph)); c = V.reshape(-1, 3).mean(0); a = w*x*1.1; V = V-c; V[..., 0] *= 1-.18*w; R = achsdreh((.5, .15, 1), a*.9); V = V@R.T+c+A([1.25, 0, -.80])*(x*1.25); setz(d.o, V)
        ki.location = (-.95*x*x-.45*x, LIEGE-.02+fall(f, 1.12), 1.74+2.6*x); ki.rotation_euler = (-1.4*x, .8*x, -1.9*x)
        for o, x_, y_, z in W: o.location = (x_, y_-max(0, f-auf)*.16, z)
    takt(bewegen); kamera([(1, (.05, -1.52, 1.47), (.02, 0, 1.50)), (pl-4, (0, -1.72, 1.42), (0, 0, 1.44)), (auf+1, (0, -2.6, 1.12), (0, 0, 1.10)), (auf+9, (0, -2.75, 1.05), (0, .5, 1.02)), (t.N, (.05, .9, 1.10), (.12, 5, 1.02))], 50, hand=.5)
def s2(t):
    ru, he = t.wort('ruck'), t.wort('hellwach'); h, Mo, halb = szene_bett(); a = ru-1; lider(Mo, lambda f: 1-ez(f, a+3, a+6) if f < he-9 else max(ez(f, he-9, he-6)*(1-ez(f, he-3, he)), 0)); k = lambda f: puls(f, a, 3, 5)
    beine(Mo, lambda f: None if f < a else dict(L=(.10*k(f), -.42*k(f), .30*k(f), -20*k(f)), R=(-.08*k(f), -.62*k(f), .52*k(f), -30*k(f))))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=2, blinks=False); Mo.set_pose(h, 'steht', 0, arm_L=ARM(), arm_R=ARM(), head=(4, 4, 15), neck=(0, 2, 4)); Mo.emotion(h, 'schlaeft', 0); Mo.set_pose(h, 'steht', a-2, blend=4, arm_L=WURF(-.05, .04), arm_R=WURF(.05, .04), head=(12, 0, 0), neck=(12, 0, 0), chest=(9, 0, 0)); Mo.emotion(h, 'geschockt', a+1, blend=3); Mo.set_pose(h, 'steht', a+9, blend=5, arm_L=KRALLE, arm_R=KRALLE, head=(2, 0, 0), neck=(2, 0, 0)); Mo.set_pose(h, 'steht', he-2, blend=5, arm_L=KRALLE, arm_R=KRALLE, head=(7, -3, -6), neck=(8, 0, 0), chest=(4, 0, 0)); Mo.emotion(h, 'wach', he-3, blend=3); Mo.look(h, (.0, -1.3, 1.45), 0); Mo.look(h, (.6, -1.2, 1.5), he+9, head=.4); Mo.look(h, (-.5, -1.2, 1.5), he+18, head=.4)
    ho = lambda f: -.13*puls(f, a, 3, 3.2)+.018*wipp(f, a+10, 6, 7); import bpy
    h.rig.rotation_mode = 'XYZ'; key(h.rig, 'location', [(f, (0, ho(f), 0)) for f in range(1, t.N+1)], 'linear'); d = Decke(oben=1.31); fr = list(range(1, min(t.N, a+34)+1)); PP = koerperpunkte(h, fr); HH = [d.H(p) for p in PP]; ki = kissen()
    G = []; alt = HH[0]; v = 0*alt
    for f, H in zip(fr, HH):                    # the cloth is thrown up with the body and sinks back slower
        soll = H; neu = alt+v*.80+.030*(f > a+3); v = np.where(neu < soll, neu-alt, soll-alt); alt = np.minimum(neu, soll); v = np.clip(v, -.12, .05); G.append(alt.copy())
    d.bauen(d.V(G[0])); bt = gruppe([o for o in bpy.context.scene.objects if o.parent is None and o.type == 'MESH' and o.name.startswith(('box',)) and o.location[1] < .6 and abs(o.location[0]) < .65 and abs(o.location[2]-.93) < 1.4], (0, 0, 0), 'gestell')
    def bewegen(f): w = wipp(f, a+8, 5, 5); setz(d.o, d.V(G[min(len(G), f)-1])); ki.location = (0, LIEGE-.02-.10*puls(f, a+1, 3, 3), 1.72+.02*puls(f, a+1, 3, 4)); ki.rotation_euler = (.25*puls(f, a+2, 3, 3), 0, .10*wipp(f, a+3, 6, 9)); bt.location = (.010*w, .012*w, 0); [setattr(g, 'rotation_euler', (0, 0, .012*w)) for g in halb]
    takt(bewegen); kamera([(1, (0, -1.75, .10), (0, .0, 1.12)), (a, (0, -1.70, .18), (0, 0, 1.14)), (a+5, (0, -1.95, .30), (0, -.05, 1.16)), (he-6, (0, -1.60, .75), (0, 0, 1.32)), (he+2, (.0, -.98, 1.36), (0, -.05, 1.60)), (t.N, (.0, -.86, 1.42), (0, -.05, 1.63))], 46, hand=.8)
def s3(t):
    import bpy; anfang(); studio(s=.45, mitte=(0, 0, .05)); ke = t.wort('kennen'); hz = [mat('buche', '#e2b277', .42, relief=.08, korn=60, fleck=.3, lack=.3), mat('buche2', '#cf9a5c', .42, relief=.08, korn=60, fleck=.3, lack=.3)]; F_ = ['#e8452f', '#2f7be0', '#f5b921', '#27a765', '#8a4fd0', '#f07a1f']; ruhig = (2, 4); rng = random.Random(2)
    def koerper_teile(H, farbe):
        k = dreh([(0, 0), (.0135, .0015), (.0175, .012), (.0165, .030), (.0105, .046), (.0, .049)], mat('hemd'+farbe, farbe, .35, lack=.4), 40, loc=(0, 0, 0)); kp = kugel(.0150, (0, 0, .061), hz[0], sub=4); au = [kugel(.0021, (q*.0055, -.0138, .063), mat('punkt', '#2a1c12', .3), (1, .5, 1.3), 3) for q in (-1, 1)]; zu = [schlauch([(q*.0055-.0028, -.0141, .0628), (q*.0055, -.0148, .0615), (q*.0055+.0028, -.0141, .0628)], .0006, mat('punkt', '#2a1c12', .3)) for q in (-1, 1)]; mu = kugel(.0028, (0, -.0142, .0550), mat('mund', '#a3261f', .4), (1, .4, 1.2), 3); mz = kugel(.0156, (0, .0006, .0618), mat('haar'+str(H), ['#5a3620', '#2c2019', '#c98d3a'][H % 3], .5), (1.02, 1.02, 1.0), 4); schnitt(mz, (0, -.004, .064), (0, -.75, -.66), None, .2); return gruppe([k, kp]+au+zu+[mu, mz]), au, zu, mu
    for i in range(6):
        x, y = (i % 3-1)*.132, (.115 if i < 3 else -.125); f0 = ke-1+[0, 2, 0, 5, 0, 8][i]; w = 0 if i in ruhig else 1; g = []; L, B = .200, .105
        g.append(box((B, L, .016), (0, 0, .030), hz[i % 2], .004)); g.append(box((B+.010, .010, .092), (0, L/2+.004, .046), hz[i % 2], .005)); g.append(box((B+.010, .010, .056), (0, -L/2-.004, .028), hz[i % 2], .005)); g.append(box((B-.010, L-.008, .020), (0, 0, .047), mat('matr', '#f5f7fb', .8), .006)); g.append(box((.066, .038, .014), (0, .072, .062), mat('kiss', '#dfe9fb', .8), .0065))
        G, au, zu, mu = koerper_teile(i, F_[i]); G.location = (0, -.012, .066); G.rotation_euler = (-PI/2, 0, 0) if 0 else (math.radians(-90), 0, 0); G.scale = (1.18,)*3; r = rausch(i+3, 6, 40, 130); n1, n2 = 46, 60; U = np.linspace(-1, 1, n1); Vv = np.linspace(-.099, .040, n2); XX, YY = np.meshgrid(U*(B/2+.008), Vv); k_ = np.clip((np.abs(XX)-B/2-.001)/.008, 0, 1); Hh = .060+.026*np.exp(-(XX/.024)**2)*np.clip((YY+.075)/.05, .35, 1)+.0016*r(XX+YY*.7)-.030*k_; dk = _netz('deckchen', np.stack([XX, YY, Hh], -1).reshape(-1, 3), rohr_gitter(n2, n1), stoff_mat('dk'+str(i), F_[(i+2) % 6], '#fff6e6', .012, korn=400)); att(dk, 'streifen', XX.ravel()); so = dk.modifiers.new('d', 'SOLIDIFY'); so.thickness = .004; g.append(dk); e = gruppe(g, (0, 0, 0)); G.parent = e; e.location = (x, y, 0); base = np.stack([XX, YY, Hh], -1)
        def bew(f, G=G, au=au, zu=zu, mu=mu, dk=dk, base=base, f0=f0, w=w, e=e, YY=YY, x=x, y=y, i=i):
            s = w*(raus(f, f0, f0+4)+.18*wipp(f, f0+4, 5, 6)); at_ = .0015*math.sin(f*.25+i); G.rotation_euler = (math.radians(-90+78*s), 0, 0); G.location = (0, -.012+.030*s*0+.0*s, .066+at_+w*.030*puls(f, f0, 3, 3)); G.location[1] = -.012+.005*s; offen = w and f >= f0+2
            for q in au+[mu]: q.scale = tuple(z*(1. if offen else 0.) for z in ((1, .5, 1.3) if q is not mu else (1, .4, 1.2)))
            for q in zu: q.scale = (0., 0., 0.) if offen else (1, 1, 1)
            V = base.copy(); hoch = np.clip((YY+.099)/.139, 0, 1); V[..., 2] += w*.050*puls(f, f0, 3, 5)*np.sin(PI*hoch)**1.0+at_*.6*np.sin(PI*hoch); V[..., 1] -= s*.030*hoch**2; V[..., 2] += s*.010*hoch**4; setz(dk, V); e.location = (x, y, w*.012*puls(f, f0, 2, 2))
        takt(bew)
    bo = box((3, 3, .02), (0, 0, -.0105), mat('boden', '#8ccdf0', .55), .0); kamera([(1, (-.24, -.80, .74), (-.020, -.02, .030)), (t.N, (.18, -.76, .66), (.012, -.02, .035))], 50)
def s4(t):
    anfang(40); studio(s=1.0, mitte=(1.0, 0, .1), key=.9); mu, lo = t.wort('muskeln'), t.wort('locker'); F = Figur(nerven=()); k = F.k; Ks = k.pose(arm_L=(.20, -.02, -1), unter_L=(.10, -.10, -1), arm_R=(-.24, .0, -1), griff_L=.25); o, top, y0, T = liege(k, Ks, .48); g = liegend(F.teile()+T, 0.)
    def bew(f):
        l = ez(f, lo, lo+12); an = .35*(1-l)+.65*ez(f, mu-2, mu+3)*(1-l)+.06*math.sin(f*2.1)*(1-l)*(f > mu); si = .034*l-.010*ez(f, mu-2, mu+3)*(1-l); K = k.pose(arm_L=(.20+.10*l, -.02-.03*l, -1), unter_L=(.10+.06*l, -.16*(1-l)-.09*l, -1), hand_L=(.10+.08*l, -.14*(1-l)-.03*l, -1), arm_R=(-.24, .0, -1), bein_L=(.05+.03*l, -.03*(1-l), -1), knie_L=(.03+.06*l, .03*(1-l), -1), griff_L=.55*(1-l)+.10*l, ort=(0, si, 0), kopf=(0, 0, 8*l)); F.setzen(K, spannung=an, schlaff=1.15*l, blass=.62*l, an=.10*ez(f, mu-2, mu+3)*(1-l)); setz(o, top(si))
    takt(bew); kamera([(1, (2.02, -.86, .74), (1.22, -.16, .03)), (mu-2, (1.62, -.92, .70), (.86, -.15, .03)), (t.N, (1.26, -.96, .66), (.58, -.13, .0))], 44)
def hirn():
    """film.py of hirnfrost as a module"""
    if 'hirnfilm' not in sys.modules: s = importlib.util.spec_from_file_location('hirnfilm', kern.HIER+'/hirnfrost/film.py'); m = importlib.util.module_from_spec(s); sys.modules['hirnfilm'] = m; s.loader.exec_module(m)
    return sys.modules['hirnfilm']
def schlafkopf(blau=.86):
    """cut head from hirnfrost, brain asleep (blue)"""
    Hf = hirn(); k = Hf.kopfschnitt(); aus = []
    for n in ('grosshirn', 'kleinhirn', 'balken', 'mitte', 'hypophyse'):
        for m in k[n].data.materials:
            if m.name in aus: continue
            aus.append(m.name); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); I = p.inputs['Base Color']; bw = N('ShaderNodeRGBToBW'); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .10; e[0].color = (*rgb('#152a6e'), 1); e[1].position = .75; e[1].color = (*rgb('#6f97ea'), 1); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[0].default_value = blau
            if I.is_linked: q = I.links[0].from_socket; L(q, bw.inputs[0]); L(q, mx.inputs['A'])
            else: bw.inputs[0].default_value = I.default_value; mx.inputs['A'].default_value = I.default_value
            L(bw.outputs[0], r.inputs[0]); L(r.outputs[0], mx.inputs['B']); L(mx.outputs['Result'], I)
    return k, Hf
STAMM = [(8.0, 2.0), (7.9, .8), (8.0, -.4), (8.7, -1.5), (9.5, -2.7), (10.4, -3.9), (10.95, -5.2), (11.15, -7.0), (11.1, -9.0), (10.95, -11.5)]
def nervennetz(m_f, m_z, n=46, seed=5):
    """fine fibres and star-shaped nerve cells on the cut face of the brain stem (cm)"""
    r = np.random.default_rng(seed); ax = spl(A([(x, 0, z) for x, z in STAMM]), 200); T = norm_(np.gradient(ax, axis=0)); N = np.stack([T[:, 2], 0*T[:, 0], -T[:, 0]], 1); br = np.interp(np.linspace(0, 1, 200), [0, .12, .35, .5, .62, 1], [.95, 1.05, .95, .55, .36, .30]); V, F, AN, nv = [], [], [], 0; P = lambda i, q, y: ax[int(i)]+N[int(i)]*q*br[int(i)]+A([0, y, 0])
    fas = []
    def rohr_(pts, r0, r1, wer):
        nonlocal nv; p = spl(pts, 26); q = roehre(p, np.linspace(r0, r1, 26), 7); V.append(q.reshape(-1, 3)); F.append(rohrF(26, 7)+nv); nv += 182; AN.append((wer, np.repeat(np.linspace(0, 1, 26), 7), p))
    for i in range(n): a = r.uniform(0, 150); L_ = r.uniform(30, 60); q0 = r.uniform(-.82, .82); rohr_([P(min(199, a+L_*u), np.clip(q0+r.normal()*.18, -.88, .88), -.07-.10*r.random()) for u in np.linspace(0, 1, 5)], .020, .013, ('faser', i))
    Zl = []; lagen = [(18, -.45), (30, .40), (44, -.10), (56, .55), (62, -.55), (74, .10), (86, .52), (92, -.45), (106, .0), (124, .1), (146, -.1)]
    for j, (a, q0) in enumerate(lagen):
        c = P(a, q0, -.20); Zl.append(c)
        for w in np.linspace(0, 2*PI, 7)[:-1]+r.uniform(-.3, .3, 6): L_ = r.uniform(.42, .75); d = A([math.cos(w), -.06, math.sin(w)]); e = A([-d[2], 0, d[0]]); rohr_([c+d*.08, c+d*L_*.35+e*r.normal()*.05, c+d*L_*.7+e*r.normal()*.10, c+d*L_+e*r.normal()*.12], .052, .011, ('zelle', j))
    V, F = np.concatenate(V)*.1, np.concatenate(F); o = _netz('nervennetz', V, F.tolist(), m_f); att(o, 'an', np.zeros(len(V))); som = []
    for j, c in enumerate(Zl): q = kugel(1, tuple(c*.1), None, (.0135, .0105, .0135), 4); q.data.materials.append(m_z); att(q, 'an', np.zeros(len(q.data.vertices))); som.append(q)
    def glut(fz, ff):
        att(o, 'an', np.concatenate([np.full(182, fz(w[1])) if w[0] == 'zelle' else ff(w[1], u) for w, u, _ in AN]))
        for j, q in enumerate(som): g = fz(j); att(q, 'an', np.full(len(q.data.vertices), g)); s = 1+.35*min(1, g); q.scale = (.0135*s, .0105*s, .0135*s)
    return o, som, glut
def kopf_dreh(obs, ort=(0, 0, 0), s=1.):
    import bpy; g = gruppe([], (0, 0, 0), 'kopf')
    for o in obs:
        if o.parent is None: o.parent = g
    g.rotation_euler = (0, PI/2, 0); g.scale = (s,)*3; g.location = ort; return g
def in_welt(x, z, y=0., s=1.): return (z*.1*s, y*.1*s, -x*.1*s)                            # head cm -> world after kopf_dreh
def s5(t):
    import bpy; from common import area; from mathutils import Vector
    anfang(); fe, hs, fl = t.wort('feuern'), t.wort('hirnstamm'), t.wort('falschen'); studio(s=1.3, mitte=(0, 0, -.6), key=.8); k, Hf = schlafkopf(); m_f = leucht_mat('faser_an', '#ffc81c', '#fff0a0', 4.5); m_z = leucht_mat('zelle_an', '#ff9d1c', '#fff6c0', 7.); o, som, glut = nervennetz(m_f, m_z); g = kopf_dreh([q for q in k.values() if hasattr(q, 'location')]+[o]+som)
    for m in k['stamm'].data.materials: p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value = (*rgb('#ffd21c'), 1); [(setattr(p.inputs['Emission Strength'], 'default_value', v), p.inputs['Emission Strength'].keyframe_insert('default_value', frame=f)) for f, v in ((1, 0.), (hs-2, 0.), (hs+3, .30), (hs+12, .08), (fl-1, .08), (fl+2, .45), (t.N, .12))]
    for m in k['stamm'].data.materials:
        nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); I = p.inputs['Base Color']; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.; mx.inputs['B'].default_value = (*rgb('#a8566a'), 1)
        if I.is_linked: L(I.links[0].from_socket, mx.inputs['A'])
        else: mx.inputs['A'].default_value = I.default_value
        L(mx.outputs['Result'], I)
    einzel = {2: fe, 5: fe+5, 8: fe+9, 0: fe+14, 6: fe+19, 3: fe+25}
    def bew(f):
        fz = lambda j: (puls(f, einzel[j], 2, 5) if j in einzel else 0)*.8+puls(f, fl+[0, 3, 1, 5, 2, 0, 4, 1, 3, 6, 8][j], 2, 9)*1.3+(.55*(.5+.5*math.sin(f*1.9+j*2)) if f > fl+8 else 0)
        def ff(i, u): c = ((f*.045+i*.37) % 1.6)-.3; ruhe_ = .22*np.exp(-((u-c)/.10)**2)*(f > fe); c2 = (f-fl-(i % 5))/9; return ruhe_+(1.2*np.exp(-((u-c2)/.22)**2)*(f >= fl)+.35*(f > fl+4)*(.5+.5*math.sin(f*2.3+i)) if f >= fl else 0*u)
        glut(fz, ff)
    takt(bew); q = area(Vector((-.25, -.5, -.95)), Vector(in_welt(9.2, -2)), .25, .01, (1, .85, .3), 'blitz'); q.visible_camera = False; key(q.data, 'energy', [(1, .01), (fl, .01), (fl+3, 9.), (fl+9, 3.), (fl+13, 7.), (t.N, 3.)])
    kamera([(1, (.05, -5.3, -.55), (.02, 0, -.55)), (fe+2, in_welt(8.6, -1.6, -26), in_welt(8.8, -1.4)), (hs+4, in_welt(9.2, -1.7, -19), in_welt(9.2, -1.4)), (t.N, in_welt(9.2, -1.4, -13.5), in_welt(9.1, -1.2))], 50)
def s6(t):
    import bpy; anfang(40); studio(s=1.1, mitte=(0, 0, 1.2), key=.9); st, ra, rm, be = t.wort('stoß'), t.wort('rast'), t.wort('rückenmark'), t.wort('bein'); F = Figur(rippen_=(1,), schnitt=True, nerven=('beinR', 'beinL')); k = F.k; W0 = np.concatenate([F.C[:-3], F.N['R']]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(W0, axis=0), axis=1))]; Lc = L[len(F.C)-4]; Lg = L[-1]
    s_ = lambda f: float(np.interp(f, [1, st, ra, rm, be-9, be-1, be+30], [-.05, .0, .055, .19, Lc+.02, Lg-.02, Lg+.9])); wi, ww = k.gewicht(W0); ball = [kugel(1, (0, 0, 0), mat('funke'+str(i), '#fff6b8', .3, leucht=[14, 6, 3, 2, 1.5, 1][i]), sub=3) for i in range(6)]; hot = 'rectus.R vastL.R vastM.R'.split(); from common import area; li = area((0, -.4, 1.5), (0, 0, 1.5), .06, 1.4, (1, .86, .35), 'funkenlicht'); li.visible_camera = False; li.constraints.clear()
    def K_(f): w = raus(f, be, be+5)-.25*ez(f, be+5, be+11); return k.pose(arm_L=(.24, .0, -1), arm_R=(-.34, .02, -1), unter_R=(-.16, -.02, -1), bein_R=(-.08, -.62*w, -1), knie_R=(-.04, -.10*w, -1), griff_R=.25)
    def bew(f):
        K = K_(f); h = puls(f, be-1, 3, 40); F.setzen(K, spannung={n: .95*h for n in hot}, an={n: .45*h*(1+.25*math.sin(f*1.7)) for n in hot}, schlaff=lambda n: 0 if n in hot and f >= be-1 else .25, blass=lambda n: 0 if n in hot and f >= be-1 else .10); x = s_(f); P = k.lbs(W0, wi, ww, K)
        for i, b in enumerate(ball): q = x-i*.020; p = [np.interp(np.clip(q, 0, Lg), L, P[:, j]) for j in range(3)]; b.location = p; g = (.021*(1+.18*math.sin(f*2.7))*(1-.13*i))*(1 if 0 <= q <= Lg+.0 else 0)*ez(f, st-3, st+2); b.scale = (g, g, g*1.25)
        li.location = A(ball[0].location)+A([-.10, -.10, 0]); g_ = lambda l: 1.2*np.exp(-np.maximum(0, x-l)/.10)*(l <= x+.004)+.10*(l <= x)
        F.glut(lambda n, u: g_(u*L[len(F.C)-1]) if n == 'mark' else g_(Lc+u*(Lg-Lc)) if n == 'beinR' else (h*1.1*np.exp(-((u-((f*.12) % 1))/.3)**2)+h*.4 if n.startswith('ast') and n.endswith('R') else 0*u))
    takt(bew); kamera([(1, (-.50, -.66, 1.80), (.0, -.02, 1.70)), (ra, (-.52, -.64, 1.66), (.0, .0, 1.60)), (rm+3, (-.62, -.72, 1.42), (.0, .0, 1.36)), (be-6, (-.70, -.86, 1.12), (-.05, -.0, 1.02)), (be+3, (-.84, -1.12, .92), (-.12, -.10, .74)), (t.N, (-.80, -1.14, .90), (-.12, -.12, .73))], 46, hand=.5)
def s7(t):
    import bpy; anfang(); tr, fl = t.wort('tritt'), t.wort('fliegt'); k = Glas(); licht_nacht(.9); D = fensterbein(k, 'L', mitte_u=.62); halb = bettgestell(False); w = mat('beinhaut', '#dfa283', .48, sss=.12, sss_r=.008, relief=.12, korn=140, fleck=.2, fleck_farbe='#d18c70'); rd = mat('hautrand', '#ffcf9a', .4, lack=.4); b = _netz('bein', D['V'], D['T'].tolist(), [w, rd]); b.data.polygons.foreach_set('material_index', D['mi'].astype('i4')); mus = Muskeln(k, seiten='L', nur='rectus vastL vastM addu beugA beugI'.split()); mo = mus.obj(); kn = [(_netz('kn', v, f, knochen_mat()), v)+k.gewicht(v) for v, f in knochen(k, Wirbel_(k))[:3]]; [att(q[0], 'schnitt', np.zeros(len(q[1]))) for q in kn]
    a = tr-2; hoch = lambda f: raus(f, a, a+6)-.98*ez(f, a+8, a+19)+.05*wipp(f, a+6, 5, 6); y_ = LIEGE-.088
    def K_(f): h = hoch(f); return k.pose(bein_L=(.05, -.46-.10*h-.012*math.sin(f*.3), -1), knie_L=(.05, .44-1.10*h, -1), ort=(-.10, y_, 0), hand_L=None)
    from scipy.ndimage import gaussian_filter, minimum_filter; dk = Decke(oben=.52, unten=-.12, breite=.70); wi, ww = D['wi'], D['ww']; ho0 = None; r1 = rausch(3, 6, 3, 8)
    HH = {}; alt = None; v = 0.
    for f in range(1, t.N+1):
        P = k.lbs(D['V'][::3], wi[::3], ww[::3], K_(f)); H = dk.H(P); H = gaussian_filter(minimum_filter(H, (9, 27)), (6, 11))-.048          # one soft tent over the foot, no ridge per toe
        if alt is None: alt = H; v = 0*H
        neu = alt+np.clip(v, -.055, .02)*.72+.005; HH[f] = H
    fw = a+4                                         # the kick itself throws the blanket: it goes up with the foot, is braked by the air and sails down
    def bew(f):
        K = K_(f); h = puls(f, a-1, 3, 12); setz(b, k.lbs(D['V'], wi, ww, K)); setz(mo, mus.form(K, {n: 1.25*h for n in ('rectus.L', 'vastL.L', 'vastM.L')}, .25*(1-h))); mus.wert(mo, 'an', lambda n: .55*h if n[:4] in ('rect', 'vast') else 0)
        for o, V, i_, w_ in kn: setz(o, k.lbs(V, i_, w_, K))
        V = dk.V(HH[min(f, fw)]); x = max(0, f-fw)/24; q = ez(f, fw, fw+9); c = V.reshape(-1, 3).mean(0)
        if x > 0: ph = f*.42; U = V-c; U[..., 1] = U[..., 1]*(1-.45*q)+q*(.07*np.sin(U[..., 0]*6+ph)+.06*np.sin(U[..., 2]*7-ph*1.1)+.10*(U[..., 0]**2+U[..., 2]**2)/.3*math.cos(ph*.5)); R = achsdreh((.5, .1, 1), -.42*q*math.sin(min(x, 1.6)*1.5)); V = U@R.T+c+A([-(.15*x+.24*x*x), -(1.05*(1-math.exp(-3.6*x))-.66*x), -.10*x])
        setz(dk.o, V)
    dk.bauen(dk.V(HH[1])); takt(bew); wa = box((6, .05, 6), (-2.2, 0, 1), mat('wand', '#26498c', .8, relief=.1, korn=20), 0); wa.rotation_euler = (0, 0, PI/2); liegend([o for o in bpy.context.scene.objects if o.type != 'CAMERA']); from common import area; q = area((.2, -1.9, 1.3), (.55, 0, .1), .8, 30, (1, .9, .8), 'beinlicht'); q.visible_camera = False
    kamera([(1, (-.42, -1.02, .92), (.50, .0, .06)), (a, (-.40, -.98, .88), (.50, .0, .08)), (a+9, (-.74, -1.50, 1.02), (.40, .0, .36)), (t.N, (-.66, -1.36, .92), (.42, .0, .28))], 40, hand=.8)
def Wirbel_(k): w = Wirbel(k); w.bauen(0, 0); return w
def traum(s=1., r=1.75):
    """dream bubble: ring of cloud puffs around a disc of sky (centre at 0, looks to -Y); returns group and small clouds"""
    import bpy; rng = random.Random(8); m = mat('traumwolke', '#eaf2ff', .95, leucht=.10); T = []; n = 26
    for i in range(n): a = i*2*PI/n+rng.uniform(-.05, .05); ra = rng.uniform(1.0, 1.10); g = rng.choice((.22, .30, .38, .46))*r/1.75; T.append(kugel(1, (math.cos(a)*r*ra, rng.uniform(-.14, .06), math.sin(a)*r*ra), m, (g,)*3, 4)); T.append(kugel(1, (math.cos(a+.1)*r*1.22, .16, math.sin(a+.1)*r*1.22), m, (g*.8,)*3, 4))
    sm = bpy.data.materials.new('traumhimmel'); sm.use_nodes = True; nt = sm.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; o = N('ShaderNodeOutputMaterial'); e = N('ShaderNodeEmission'); tc = N('ShaderNodeTexCoord'); g = N('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.62/r,)*3; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], g.inputs[0]); rp = N('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .35; rp.color_ramp.elements[0].color = (*rgb('#1f7fd0'), 1); rp.color_ramp.elements[1].color = (*rgb('#bdeaff'), 1); L(g.outputs[0], rp.inputs[0]); L(rp.outputs[0], e.inputs[0]); L(e.outputs[0], o.inputs[0]); sm.cycles.emission_sampling = 'NONE'
    a = np.arange(96)*2*PI/96; d = _netz('traumscheibe', np.stack([np.cos(a)*r*1.03, 0*a+.55*r, np.sin(a)*r*1.03], 1), [tuple(range(96))], sm); T.append(d); return T
def s8(t):
    import bpy; from mathutils import Vector; tm, su = t.wort('träumt'), t.wort('sturz'); anfang(); studio(s=1.6, mitte=(0, 0, 0), key=.9); from common import area; k, Hf = schlafkopf(); S = .98; kopf_dreh([q for q in k.values() if hasattr(q, 'location')], (-.35, .0, -1.0), S); C = A([.10, .55, 1.40]); h, Mo = jonas(); r = 1.42
    lider(Mo, lambda f: 0.); beine(Mo, lambda f: dict(L=(.12, -.30-.14*math.sin(f*.8), .34+.14*math.sin(f*.8), -20), R=(-.12, -.30+.14*math.sin(f*.8), .30-.14*math.sin(f*.8), -20)))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=3, blinks=False); Mo.set_pose(h, 'steht', 0, arm_L=WURF(), arm_R=WURF(.1)); Mo.emotion(h, 'schrei', 0)
        for i, f in enumerate(range(3, t.N+6, 6)): Mo.set_pose(h, 'steht', f, blend=6, arm_L=WURF(.18 if i % 2 else -.16), arm_R=WURF(-.16 if i % 2 else .18), head=(-4, 5*(-1)**i, 0))
    T = traum(r=r); ki = kissen(); st = [(kugel(1, (0, 0, 0), mat('traumwolke', '#eaf2ff'), sub=4), p, q) for p, q in ((A([.62, -.10, .02]), .085), (A([.52, -.05, .22]), .13))]; wl = [wolke((0, 0, 0), g, i+20) for i, g in enumerate((.20, .26, .17, .23, .15))]; G = gruppe([], (0, 0, 0), 'traum'); fi = gruppe([], (0, 0, 0), 'figur'); h.rig.parent = fi; fi.parent = G; ki.parent = G
    for o in T+wl: o.parent = G
    for q in st: q[0].scale = (0, 0, 0)
    def bew(f):
        w = raus(f, tm-1, tm+7)*(1+.0)+.12*wipp(f, tm+7, 6, 9); w = max(w, .001); G.location = tuple(A([.45, -.1, .1])*(1-min(1, w))+C*min(1, w)+A([.012*math.sin(f*.2), 0, .02*math.sin(f*.17)])); G.scale = (w,)*3
        for i, (o, p, q) in enumerate(st): g = q*(raus(f, tm-7+3*i, tm-2+3*i)+.2*wipp(f, tm-2+3*i, 5, 7)); o.location = tuple(p); o.scale = (g,)*3
        s = ez(f, su-4, su+4); x = f/24; fi.scale = (1.12,)*3; ro = 1.15+.35*math.sin(x*2.1)+.45*s; fi.rotation_euler = (.25, ro, .25*math.sin(x*3)); c = A([0, -.05, 1.0]); from mathutils import Euler; z = 0.42*(1-s)-.10*s-.30*ez(f, su+4, t.N); fi.location = Vector((0, -.10, z))-(Euler(fi.rotation_euler).to_matrix()@Vector(c))*1.12; ki.location = (.50+.08*math.sin(x*4), .30, .62+.10*math.sin(x*3)-.3*s); ki.rotation_euler = (x*1.5, x*2.2, .5); ki.scale = (.62,)*3; v = .055+.075*s
        for i, o in enumerate(wl): u = ((i*.31+f*v*.55) % 1); X = [-.85, .95, .15, -.45, 1.05][i]; o.location = (X, .70, -1.15+2.3*u); g = min(1, u/.12, (1-u)/.12); o.scale = (max(.001, g),)*3
    takt(bew); q = area(Vector((-1.2, -3.2, 3.0)), Vector((.1, .4, 1.6)), 1.4, 95, (1, .95, .9), 'traumlicht'); q.visible_camera = False
    kamera([(1, (.0, -5.0, -.1), (.12, 0, -.50)), (tm+4, (.0, -7.2, .45), (.08, 0, .42)), (su-4, (.06, -6.7, .85), (.10, 0, .74)), (t.N, (.10, -4.9, 1.40), (.10, 0, 1.16))], 50)
def s9(t):
    import bpy; anfang(40); id_, lo, mu, ec, fa = t.wort('idee'), t.wort('lockere'), t.wort('muskeln'), t.wort('echtem'), t.wort('fallen'); studio(s=1.0, mitte=(1.4, 0, .1), key=.9); F = Figur(nerven=('armL', 'armR')); k = F.k; kw = dict(arm_R=(-.40, .0, -1), unter_R=(-.02, .04, -1)); K0 = k.pose(arm_L=(.30, .0, -1), unter_L=(.12, -.05, -1), **kw); o, top, y0, T = liege(k, K0, .36); g = liegend(F.teile()+T); hm = hirn_mat()
    import koerper as Ko; F.dazu; v = hm.node_tree.nodes['rot'].outputs[0]; b = hm.node_tree.nodes['blau'].outputs[0]; b.default_value = .75; b.keyframe_insert('default_value', frame=1); b.keyframe_insert('default_value', frame=ec-3); b.default_value = 0; b.keyframe_insert('default_value', frame=ec+2)
    for f, x in ((1, 0), (ec-2, 0), (ec+2, 1), (ec+6, .25), (ec+10, 1), (ec+14, .35), (ec+18, 1), (t.N, .6)): v.default_value = x; v.keyframe_insert('default_value', frame=f)
    lerp = lambda a, b, x: tuple(A(a, float)+(A(b, float)-A(a, float))*x)
    def bew(f):
        l = ez(f, lo-2, lo+10); gr = raus(f, fa-1, fa+4); pd = .10*wipp(f, lo+9, 14, 16)*(1-gr); a1 = lerp((.30, .0, -1), (.85, .34, -.62), l); u1 = lerp((.12, -.05, -1), (.22, 1., -.28+pd), l); a1 = lerp(a1, (.62, .10, -.75), gr); u1 = lerp(u1, (-.06, .52, -.85), gr); auf = -.050*puls(f, fa-1, 3, 9); si = .022*l*(1-gr)+auf
        K = k.pose(arm_L=a1, unter_L=u1, griff_L=.22*(1-gr)+1.05*gr, griff_R=.2+.8*gr, hand_L=lerp(u1, (-.55, .45, -.7), gr), kopf=(-8*l+14*gr, 0, 10*l*(1-gr)), ort=(0, si, 0), **kw); sp = 1.05*gr+.04*math.sin(f*2.3)*gr; sl = max(.25, 1.25*l)*(1-gr); F.setzen(K, spannung=sp, schlaff=sl, blass=(.2+.55*l)*(1-gr), an=.14*gr); setz(o, top(si)); r_ = ((f*.055) % 1.3)
        F.glut(lambda n, u: (1.1*np.exp(-((u-(1-(f-mu)/14))/.10)**2) if mu <= f < fa-3 else 1.2*np.exp(-((u-(f-fa+3)/7)/.16)**2) if f >= fa-3 else .35*np.exp(-((u-r_)/.10)**2)) if n.startswith('arm') else 0*u)
    takt(bew); kamera([(1, (2.42, -.86, .86), (1.42, -.12, .0)), (lo, (2.20, -1.06, .66), (1.36, -.24, -.06)), (mu+6, (2.14, -1.10, .56), (1.36, -.27, -.09)), (ec-1, (2.36, -.74, .62), (1.70, -.06, .03)), (fa-3, (2.32, -.76, .60), (1.68, -.07, .02)), (fa+5, (2.36, -1.02, .70), (1.38, -.20, -.05)), (t.N, (2.28, -1.0, .66), (1.36, -.21, -.05))], 46)
def s10(t):
    import bpy, actors; from mathutils import Vector; from common import area; anfang(); ni, me, ha = t.wort('nicht'), t.wort('meistens'), t.wort('harmlos'); studio('#16336b', '#24509a', s=1.4, mitte=(0, 0, 1.2), key=.0, kante=.0, fuell=.16); h, Mo = jonas('sitzt'); e = A(actors.eyes(h)); print('AUGEN', e)
    for ort, ziel, gr, st, fa in (((-1.8, -1.6, 2.3), e, 1.0, 46, (.45, .64, 1.)), ((1.3, -.9, 1.7), e, .5, 24, (1., .68, .36)), ((0, -2.4, 1.5), e, .9, 16, (1., .9, .8))): q = area(Vector(ort), Vector(ziel), gr, st, fa, 'nacht'); q.visible_camera = False
    KI = dict(space='chest', at=(.175, -.37, -.20), dir=(-.80, -.42, .10), palm=(-.25, .95, .1), pole=(.9, .1, -.6), still=1, **_h((10, 13, 13, 16), (10, 12, 12), -2))
    lider(Mo, lambda f: ez(f, ha+1, ha+5))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=5, blinks=True); Mo.set_pose(h, 'sitzt', 0, arm_L=KI, arm_R=KI); Mo.emotion(h, 'fragend', 0); Mo.look(h, (-.35, -2, 1.45), 0, head=.4); Mo.look(h, (.0, -2.2, float(e[2])), 14, head=.7); Mo.set_pose(h, 'sitzt', ni-3, blend=6, arm_L=KI, arm_R=KI, clav=(0, -11, -3), head=(-3, 4, 9)); Mo.set_pose(h, 'sitzt', ni+8, blend=7, arm_L=KI, arm_R=KI, head=(3, 0, 0)); Mo.emotion(h, 'beruhigt', ni-3, blend=6); Mo.set_pose(h, 'sitzt', me+2, blend=8, arm_L=KI, arm_R=KI, head=(2, 0, 0)); Mo.emotion(h, 'beruhigt', me+5, blend=7); Mo.emotion(h, 'schlaeft', ha+4, blend=6)
    hz = mat('esche', '#d9a86a', .45, relief=.12, korn=14, fleck=.45, fleck_farbe='#c48c4c', lack=.15); box((1.35, .06, .62), (0, .66, .90), hz, .02); box((6, .05, 5), (0, 1.0, 1.5), mat('wand', '#2a4f96', .85, relief=.12, korn=20), 0); box((1.2, 1.6, .22), (0, .25, .345), stoff_mat('matratze', '#cfdcf3', None, korn=40), .04)
    rh = mat('fenster', '#0c2358', .5, leucht=.25); fz = z_f = float(e[2])+.46; box((.44, .03, .34), (.24, .965, fz), hz, .012); box((.38, .03, .28), (.24, .955, fz), rh, .004); md = kugel(.062, (.31, .935, fz+.02), mat('mond', '#fff0b8', .6, leucht=1.6), (1, .2, 1), 4); md2 = kugel(.055, (.282, .922, fz+.036), rh, (1, .2, 1), 4); [kugel(.007, (.24+a_, .936, fz+b_), mat('mond', '#fff0b8', .6, leucht=1.6), (1, .3, 1), 2) for a_, b_ in ((-.13, .07), (-.07, -.06), (-.15, -.03), (-.03, .09), (.14, -.09))]
    k2 = kissen(0, .2); k2.rotation_euler = (math.radians(78), 0, 0); k2.location = (0, .50, .86); K1 = kissen(0, .25); r1 = rausch(5, 6, 6, 18); n = 90; U = np.linspace(-1, 1, n); XX, YY = np.meshgrid(U*.66, U*.46-.42); Zb = .555+.18*np.exp(-((np.abs(XX)-.10)/.17)**4)*np.clip((YY+.96)/.2, 0, 1)-.42*np.clip((-.74-YY)/.14, 0, 1)**1.5-.10*np.clip((np.abs(XX)-.42)/.2, 0, 1)+.022*r1(XX+YY*1.4); dk = _netz('schossdecke', np.stack([XX, YY, Zb], -1).reshape(-1, 3), rohr_gitter(n, n), stoff_mat('decke', '#4a7bd0', None, korn=70, relief=.18)); so = dk.modifiers.new('d', 'SOLIDIFY'); so.thickness = .03
    g = gruppe([], (0, .02, .56), 'huefte'); bpy.context.view_layer.update(); [(setattr(q_, 'parent', g), setattr(q_, 'matrix_parent_inverse', g.matrix_world.inverted())) for q_ in (h.rig, dk)]
    from mathutils import Matrix, Euler             # the pillow is carried by both hands: rigid frame from wrists and middle fingers, frame by frame
    def griff():
        B = h.rig.pose.bones; M_ = h.rig.matrix_basis; q = [M_@B[n].head for n in ('wrist.L', 'wrist.R', 'finger3-1.L', 'finger3-1.R')]; x = (q[0]-q[1]).normalized(); m = (q[0]+q[1])/2; y = (q[2]+q[3])/2-m; y = (y-x*y.dot(x)).normalized(); z_ = x.cross(y); return Matrix(((x.x, y.x, z_.x, m.x), (x.y, y.y, z_.y, m.y), (x.z, y.z, z_.z, m.z), (0, 0, 0, 1)))
    KM = []
    for f in range(1, t.N+1): bpy.context.scene.frame_set(f); bpy.context.view_layer.update(); KM.append(griff())
    K0_ = Matrix.LocRotScale(Vector((0, -.255, .825)), Euler((math.radians(-70), 0, 0)), Vector((.62,)*3)); K0_ = KM[0].inverted()@g.matrix_world.inverted()@K0_ if 0 else KM[0].inverted()@K0_; gi_ = g.matrix_world.inverted(); KM = [gi_@m@K0_ for m in KM]; K1.parent = g
    def bew(f):
        w = rein(f, ha+2, ha+12); g.rotation_euler = (math.radians(-24*w+3*wipp(f, ha+12, 4, 6)), 0, 0); K1.matrix_local = KM[min(t.N, max(1, int(f)))-1]
    takt(bew); z = float(e[2]); kamera([(1, (.10, -1.85, z+.08), (0, 0, z-.17)), (ni+8, (.05, -1.95, z+.08), (0, 0, z-.17)), (ha, (.0, -1.60, z+.08), (0, 0, z-.14)), (t.N, (.0, -1.32, z+.22), (0, .16, z-.16))], 50)
PATSCH = lambda hoch=0.: dict(space='sh', at=(.20, -.02-hoch, -.40), dir=(.12, -.05, -1), palm=(-.1, 1, .1), pole=(1, .25, .2), still=1, **_h((4, 5, 6, 8), (0, 2, 3), -4))
def s11(t):
    import bpy; fa, tr, ma, be = t.wort('fällst'), t.wort('triffst'), t.wort('mal'), t.wort('bett'); h, Mo, halb = szene_bett(); auf = tr+1; z_ = lambda f: math.sin(f*.75)
    lider(Mo, lambda f: max(puls(f, auf, 1, 2), ez(f, be+6, be+13))); b_ = lambda f: 1-ez(f, auf-3, auf+4)
    beine(Mo, lambda f: None if b_(f) <= 0 else (lambda w: dict(L=(.10*w, -.34*w-.12*w*z_(f), .34*w+.12*w*z_(f), -25*w), R=(-.12*w, -.24*w+.12*w*z_(f), .28*w-.12*w*z_(f), -15*w)))(b_(f)))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=2, blinks=False); Mo.set_pose(h, 'steht', 0, arm_L=WURF(), arm_R=WURF(.1)); Mo.emotion(h, 'schrei', 0)
        for i, f in enumerate(range(4, auf-7, 7)): Mo.set_pose(h, 'steht', f, blend=7, arm_L=WURF(.16 if i % 2 else -.14), arm_R=WURF(-.14 if i % 2 else .16), head=(-3, 5*(-1)**i, 4*(-1)**i))
        Mo.set_pose(h, 'steht', auf-3, blend=7, arm_L=WURF(-.12), arm_R=WURF(-.12), head=(3, 0, 0)); Mo.set_pose(h, 'steht', auf+13, blend=9, arm_L=ARM(), arm_R=ARM(), head=(3, 0, 0)); Mo.emotion(h, 'wach', auf+3, blend=5); Mo.emotion(h, 'misstrauisch', ma-6, blend=5); Mo.set_pose(h, 'steht', ma-4, blend=7, arm_L=ARM(), arm_R=ARM(), head=(3, 5, 30), neck=(0, 3, 10)); Mo.look(h, (.45, -.25, 1.66), ma-5, head=.5); Mo.look(h, None, be+6, head=.5); [Mo.set_pose(h, 'steht', q, blend=4, arm_L=PATSCH(z) , arm_R=ARM(), head=(3, 4, 22), neck=(0, 3, 7)) for q, z in ((be-7, .20), (be-1, .0), (be+4, .10), (be+8, .0))]; Mo.set_pose(h, 'steht', be+13, blend=8, arm_L=ARM(), arm_R=ARM(), head=(2, 0, 6)); Mo.emotion(h, 'schlaeft', be+7, blend=7)
    y0 = -1.55; T_ = auf-fa+3
    def ho(f):
        if f <= auf: u = max(0, f-(fa-3))/T_; return y0+(.012*f if 0 else .0)+(0-y0)*min(1, u**1.7)-.02*math.sin(f*.5)*(1-min(1, u))
        return .085*wipp(f, auf, 8, 14)          # sinks in, comes up, sinks in once more
    key(h.rig, 'location', [(f, (.05*math.sin(f*.2)*(f < auf-4), ho(f), 0)) for f in range(1, t.N+1)], 'linear'); h.rig.rotation_mode = 'XYZ'; key(h.rig, 'rotation_euler', [(f, (0, math.radians(9*(1-ez(f, fa, auf-1))*math.cos(f*.10)), 0)) for f in range(1, t.N+1)], 'linear'); d = Decke(oben=1.31); fr = list(range(auf, min(t.N, auf+34)+1, 2)); PP = koerperpunkte(h, [auf]+[t.N-2]); Hf_ = d.H(PP[1]); ki = kissen(1.70); r1 = rausch(4, 6, 3, 8); d.bauen(d.V(Hf_)); ld = auf+13; kl = ma-1
    for m_ in halb: pass
    def bew(f):
        dr = ho(f) if f >= auf else 0; u_ = min(1., max(0., (f-auf+1)/(ld-auf+1))); w = 1-u_; ph = f*.45; V = d.V(Hf_+dr*np.exp(-((d.XX/.4)**2+((d.ZZ-.9)/.8)**2))); la = np.clip(u_*u_*1.0-.10*w*np.exp(-((d.XX/.35)**2)), 0, 1)          # the blanket that was thrown up falls onto him from above
        V[..., 1] += -1.30*(1-la)+min(1, w*3)*(.05*np.sin(d.XX*6+ph)+.045*np.sin(d.ZZ*5-ph*1.2))*min(1, u_*4)-.045*wipp(f, ld, 5, 12)*np.exp(-((d.ZZ-.7)/.6)**2); V[..., 2] += -1.05*w**1.3; setz(d.o, V)
        u = min(1, max(0, f-(kl-13))/13); sp_ = wipp(f, auf, 8, 14); ki.location = (0, LIEGE-.02+.7*dr, 1.72); ki.scale = (1+.075*sp_, 1-.30*max(0, sp_), 1+.09*sp_); ki2.location = (.47-.04*u, (LIEGE-.10)*(u**2)+(-1.9)*(1-u**2)+.05*wipp(f, kl, 4, 6), 1.60+.15*(1-u)); ki2.rotation_euler = (2.0*(1-u), 1.6*(1-u)+.35, -.12); ki2.scale = (0, 0, 0)
        for g, s in zip(halb, (-1, 1)): g.rotation_euler = (0, 0, -s*.13*wipp(f, auf, 8, 14)+s*.05*puls(f, be+10, 2, 4))          # the mattress gives way in the middle
    ki2 = kissen(1.7, .4, '#ffd9a0'); takt(bew); kam_ = kamera([(1, (0, -3.75, 1.42), (0, 0, 1.36)), (fa+4, (0, -3.60, 1.38), (0, 0, 1.34)), (auf-2, (0, -2.45, 1.24), (0, 0, 1.24)), (auf+4, (0, -2.05, 1.32), (0, 0, 1.34)), (be+4, (.07, -1.95, 1.36), (.06, 0, 1.37)), (t.N, (.05, -1.52, 1.47), (.02, 0, 1.50))], 50, hand=.5)
    takt(lambda f: setattr(kam_, 'delta_location', (.012*wipp(f, auf, 3, 4.6), .05*wipp(f, auf, 4, 7), .022*wipp(f, auf, 3.5, 5))))
