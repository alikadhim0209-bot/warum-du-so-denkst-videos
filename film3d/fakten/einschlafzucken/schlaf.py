"""Bedroom of the falling-asleep film. The sleeper is a standing cast member, "lying" = the camera looks from -Y: y points DOWN into the mattress, z towards the head end, x = width of the bed. Metres."""
from kern import *
import kern, os, sys, math, random
import numpy as np
A = np.asarray; PI = math.pi
from koerper import _netz, setz, att, rohrF, roehre, spl, norm_, MOD
def ez(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return x*x*(3-2*x)
def raus(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return 1-(1-x)**3
def rein(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return x*x
def wipp(f, a, tau=6., per=8.): x = f-a; return 0. if x < 0 else math.exp(-x/tau)*math.sin(2*PI*x/per)
def puls(f, a, auf=2., ab=8.): x = f-a; return 0. if x < 0 else min(1., x/auf)*math.exp(-max(0., x-auf)/ab)
def takt(fn):
    """fn(f) runs before every frame"""
    import bpy; bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: fn(sc.frame_current)); fn(1); return fn
def anfang(tief=24):
    import bpy; bpy.app.handlers.frame_change_pre.clear(); bpy.app.handlers.frame_change_post.clear(); takt(lambda f: setattr(bpy.context.scene.cycles, 'transparent_max_bounces', tief))
def rausch(seed, n=9, lo=2., hi=14.):
    r = np.random.default_rng(seed); k = r.uniform(lo, hi, n)*r.choice([-1, 1], n); p = r.uniform(0, 6.28, n); return lambda x: sum(np.sin(x*a+b) for a, b in zip(k, p))/n
# ------------------------------------------------------------------ materials
def stoff_mat(name, farbe, farbe2=None, breite=.024, korn=260., relief=.25):
    """cotton; with farbe2: stripes along the rest coordinates (attribute ruhe, x)"""
    if name in kern._M: return kern._M[name]
    m = mat(name, farbe, .88, relief=relief, korn=korn)
    if farbe2:
        nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = N('ShaderNodeAttribute'); a.attribute_name = 'streifen'; s = N('ShaderNodeMath'); s.operation = 'MULTIPLY'; s.inputs[1].default_value = PI/breite; L(a.outputs['Fac'], s.inputs[0]); c = N('ShaderNodeMath'); c.operation = 'COSINE'; L(s.outputs[0], c.inputs[0]); r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = -.08; r.inputs['From Max'].default_value = .08; L(c.outputs[0], r.inputs[0]); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(r.outputs[0], mx.inputs[0]); mx.inputs['A'].default_value = (*rgb(farbe), 1); mx.inputs['B'].default_value = (*rgb(farbe2), 1); L(mx.outputs['Result'], p.inputs['Base Color'])
    return m
# ------------------------------------------------------------------ pyjama: loose shell around the body, follows the skeleton
def kleid(h, name, m, art):
    import bpy; from scipy.sparse import coo_matrix, diags; from scipy.sparse.csgraph import connected_components; from mathutils.bvhtree import BVHTree; from mathutils import Vector
    b = h.body; ob = h.rig.data.bones; J = lambda n: A(ob[n].head_local); V = A([v.co[:] for v in b.data.vertices]); F = A([p.vertices[:] for p in b.data.polygons]); gn = {g.index: g.name for g in b.vertex_groups if g.name in h.bones}; p_ = f'{MOD}/kleid_{h.key}_{art}.npz'
    if not os.path.exists(p_):
        W = {}
        for v in b.data.vertices:
            for g in v.groups:
                if g.group in gn: W.setdefault(gn[g.group].split('.')[0], np.zeros(len(V)))[v.index] += g.weight
        sm = lambda *k: sum((w for n, w in W.items() if n.rstrip('0123456789-') in k), np.zeros(len(V))); ax_ = np.abs(V[:, 0]); s0, e0 = J('upperarm01.L'), J('lowerarm01.L'); X = V.copy(); X[:, 0] = ax_; t = ((X-s0)@(e0-s0))/((e0-s0)@(e0-s0)); hu, kn = J('upperleg01.L'), J('lowerleg01.L'); hz = J('neck01')
        arm = sm('upperarm', 'lowerarm', 'wrist', 'metacarpal', 'finger', 'shoulder') > .5
        if art == 'hemd': hd = np.linalg.norm((V-(hz+A([0, -.012, 0])))*A([1, .95, 1.1]), axis=1); drin = (V[:, 2] > hu[2]+.015)*(V[:, 2] < hz[2]+.05)*(hd > .088)*((V[:, 2] < hz[2]-.035)|(ax_ > .075))*np.where(arm, t < .66, True); abst, lose = .015, .010
        else: drin = (V[:, 2] < hu[2]+.075)*(V[:, 2] > kn[2]+.40*(hu[2]-kn[2]))*(sm('lowerarm', 'wrist', 'metacarpal', 'finger', 'upperarm') < .05); abst, lose = .009, .022
        f = F[drin[F].all(1)]; idx = np.unique(f); neu = np.full(len(V), -1); neu[idx] = np.arange(len(idx)); f = neu[f]; E = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); n = len(idx); G = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (n, n)); _, lab = connected_components(G+G.T); gross = np.bincount(lab).argmax(); f = f[(lab[f] == gross).all(1)]; u = np.unique(f); idx = idx[u]; neu = np.full(n, -1); neu[u] = np.arange(len(u)); f = neu[f]; n = len(u)
        E = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]), 1); E, c = np.unique(E, axis=0, return_counts=True); rb = E[c == 1]; adj = lambda E: (lambda M: diags(1/np.maximum(1, A(M.sum(1)).ravel()))@M)(coo_matrix((np.ones(2*len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr()); Mi, Mr = adj(E), adj(rb); rand = np.zeros(n, bool); rand[rb.ravel()] = True; P = V[idx].copy(); R0 = P.copy()
        for _ in range(170): P[rand] = (P+.5*(Mr@P-P))[rand]
        T = BVHTree.FromPolygons([tuple(q) for q in V], [tuple(map(int, q)) for q in F]); saum = np.zeros(n)
        saum = np.clip((hu[2]-.02-R0[:, 2])/.20, 0, 1)*lose if art == 'hose' else np.clip((hu[2]+.20-R0[:, 2])/.2, 0, 1)*lose+np.where(arm[idx], np.clip(t[idx]/.6, 0, 1)*.008, 0); soll = abst+saum
        for _ in range(26):
            for _ in range(4): P[~rand] = (P+.5*(Mi@P-P))[~rand]
            for i in range(n):
                q, nn, _, d = T.find_nearest(Vector(P[i])); k = (Vector(P[i])-q).dot(nn)
                if k < soll[i]: P[i] += A(nn)*(soll[i]-k)
        wa = np.clip(sm('upperarm', 'lowerarm')[idx]*1.3, 0, 1)*(P[:, 0] > 0)+np.clip(sm('upperarm', 'lowerarm')[idx]*1.3, 0, 1)*(P[:, 0] <= 0); wa = wa*wa*(3-2*wa); s = np.abs(P[:, 0])*(1-wa)+wa*(s0[0]+t[idx]*np.linalg.norm(e0-s0)); r1 = rausch(5, 7, 14, 50); r2 = rausch(9, 7, 9, 40); P += (P-A([T.find_nearest(Vector(q))[0][:] for q in P]))*(.35*r1(P[:, 2:3]+.5*P[:, :1])+.35*r2(P[:, :1]*1.4-P[:, 2:3]*.4)); np.savez(p_, P=P, f=f, idx=idx, s=s)
    D = np.load(p_); f_ = D['f']; Ek = np.sort(np.concatenate([f_[:, [0, 1]], f_[:, [1, 2]], f_[:, [2, 3]], f_[:, [3, 0]]]), 1); Ek, c_ = np.unique(Ek, axis=0, return_counts=True); rn = np.zeros(len(D['P']), bool); rn[Ek[c_ == 1].ravel()] = True
    hals_ = (art == 'hemd')*(np.abs(D['P'][:, 0]) < .17)*(D['P'][:, 2] > J('spine01')[2]); rn[Ek[rn[Ek].any(1)].ravel()] = True
    for _ in range(2): r2_ = rn.copy(); r2_[Ek[rn[Ek].any(1)].ravel()] = True; rn = rn | (r2_ & ~hals_.astype(bool))
    DP = D['P'].copy()
    r0_ = np.zeros(len(DP), bool); r0_[Ek[c_ == 1].ravel()] = True; ga, gb, rm, u0, ue, ab, lo_ = ('upperarm01.L', 'lowerarm01.L', .092, .14, .64, .012, .007) if art == 'hemd' else ('upperleg01.L', 'lowerleg01.L', .135, .22, .60, .012, .014)
    s_, e_ = J(ga), J(gb); lg = np.linalg.norm(e_-s_); ax = (e_-s_)/lg          # sleeve ends from the real cross section of the limb (the smoothed edge ring had collapsed)
    for sg in (1, -1):
        f_g = A([sg, 1, 1]); q_ = DP*f_g; b_ = V[D['idx']]*f_g; t_ = ((b_-s_)@ax)/lg; ra = b_-s_-(t_*lg)[:, None]*ax; wt = np.linalg.norm(ra, axis=1); arm_ = (b_[:, 0] > .02)*(wt < rm)*(t_ > u0); k_ = r0_*arm_*(t_ > ue-.18)
        tz = np.where(k_, ue, np.minimum(t_, ue-.025)); u_ = (np.where(k_, 1., np.clip((t_-u0)/.20, 0, 1))*arm_)[:, None]; u_ = u_*u_*(3-2*u_); ziel = s_+(tz*lg)[:, None]*ax+ra/np.maximum(wt, 1e-6)[:, None]*(wt+ab+lo_*np.clip((tz-u0)/.4, 0, 1))[:, None]; DP = (q_+(ziel-q_)*u_)*f_g
    h.hide(D['idx'][~rn]); o = _netz(name, DP, D['f'], m); att(o, 'streifen', D['s']); gr = {}
    s_, e_ = J('upperarm01.L'), J('lowerarm01.L'); Q_ = DP.copy(); Q_[:, 0] = np.abs(Q_[:, 0]); t_ = ((Q_-s_)@(e_-s_))/((e_-s_)@(e_-s_)); weit = np.linalg.norm(Q_-s_-t_[:, None]*(e_-s_), axis=1)
    for new, old in enumerate(D['idx']):
        aermel = art == 'hemd' and t_[new] > .30 and weit[new] < .15 and sum(g.weight for g in b.data.vertices[int(old)].groups if gn.get(g.group, '').startswith('upperarm')) > (.25 if t_[new] < .45 else .04)      # the cuff follows the arm only, no tips pulled towards the chest
        for g in b.data.vertices[int(old)].groups:
            if aermel and g.group in gn and not gn[g.group].startswith('upperarm'): continue
            if g.group in gn: gr.setdefault(gn[g.group], []).append((new, g.weight))
    for g, L in gr.items():
        q = o.vertex_groups.new(name=g)
        for i, w in L: q.add([i], w, 'REPLACE')
    a = o.modifiers.new('rig', 'ARMATURE'); a.object = h.rig; so = o.modifiers.new('d', 'SOLIDIFY'); so.thickness = .0035; so.offset = 1; su = o.modifiers.new('s', 'SUBSURF'); su.levels = 0; su.render_levels = 1; o.parent = h.rig; return o
def emos():
    import _poses as Po
    Po.EMO['schlaeft'] = Po._e(clo=1.08, inn=1.0, up=.9, puller=.22, op=.05, _blink=0, _keep=0, _brow=0); Po.EMO['offen'] = Po._e(clo=1.08, op=.16, inn=.10, _blink=0, _keep=0, _brow=0); Po.EMO['schrei'] = Po._e(up=1.5, inn=1.7, ext=.3, wide=1.05, op=.85, pa=.3, el=.2, _blink=0, _keep=0, _brow=0); Po.EMO['wach'] = Po._e(up=1.5, inn=1.6, ext=.25, wide=1.4, op=.34, pa=.35, el=.15, _blink=0, _keep=0, _brow=0)
    Po.EMO['fragend'] = Po._e(up=1.0, inn=1.35, wide=.35, puller=.12, pa=.18, _blink=.6, _keep=0, _brow=0); Po.EMO['beruhigt'] = Po._e(up=.75, inn=1.0, puller=.62, pa=.35, rt=.10, _blink=.5, _keep=0, _brow=0)
    for k in ('schlaeft', 'offen', 'schrei', 'wach', 'fragend', 'beruhigt'): Po.EMO_BODY[k] = (0,)*12
def jonas(pose='steht', detail='mid', hose=True):
    import bpy, motion as Mo, actors; emos(); h = actors.actor('jonas', None, pose=pose, seed=1, detail=detail, clothes=False); m = stoff_mat('pyjama', '#fff1df', '#ef5a3c', .021)
    for n_ in [n_ for q_ in bpy.data.materials if q_.use_nodes for n_ in q_.node_tree.nodes if n_.type == 'BSDF_PRINCIPLED']: n_.subsurface_method = 'BURLEY'      # same look, a sixth faster
    h.kleider = [kleid(h, 'hemd', m, 'hemd')]+([kleid(h, 'hose', m, 'hose')] if hose else []); return h, Mo
def lider(Mo, zu):
    """eyes really closed by zu(f) 0..1 (from muecke-sechs-nadeln)"""
    if not hasattr(Mo, '_face0'): Mo._face0 = Mo._face
    alt = Mo._face0
    def neu(h, frames, sp, gz):
        ch = alt(h, frames, sp, gz); z = A([zu(f) for f in frames])
        for s_ in ('left', 'right'): ch[f'eye-{s_}-closure'] = np.maximum(ch[f'eye-{s_}-closure'], .97*z); ch[f'eye-{s_}-slit'] *= 1-z; ch[f'eye-{s_}-opened-up'] *= 1-z
        return ch
    Mo._face = neu
def beine(Mo, fn):
    """fn(f) -> {'L': (dx, dy, dz, foot pitch), 'R': ..}: moves the feet away from the resting pose, knees go up (-y)"""
    from mathutils import Vector, Matrix
    if not hasattr(Mo, '_solve0'): Mo._solve0 = Mo._solve
    alt = Mo._solve0
    def neu(h, f, *a, **k):
        P = alt(h, f, *a, **k); d = fn(f) if fn else None
        if d:
            for S, q in d.items():
                T = P.pos('foot.'+S)+Vector(q[:3]); u, l, w = 'upperleg01.'+S, 'lowerleg01.'+S, 'foot.'+S; ax = P.head(l)-P.head(u); D = P.D[w].copy(); P.two_bone(u, l, w, T, Vector(((.35 if S == 'L' else -.35), -1, .05)), rest_hinge=Vector((0, -1, 0)).cross(ax.normalized())); P.D[w] = D@Matrix.Rotation(math.radians(q[3]), 3, 'X')
            P.C = {}; P._p = {}
        return P
    Mo._solve = neu
def _h(c, t=(8, 12, 14), i=10): import _poses as Po; return Po._h(c, t, i)
ARM = lambda x=0., z=0.: dict(space='sh', at=(.144+x, -.062, -.50+z), dir=(-.07, -.05, -1), palm=(-.50, 1, 0), pole=(1, .25, 0), still=1, **_h((10, 13, 16, 20), (0, 0, 2), -12))          # arm lies next to the body, on the blanket
WURF = lambda hoch=.0, x=0.: dict(space='sh', at=(.30+x, -.30, .16+hoch), dir=(.45, -.45, .85), palm=(.2, -1, .1), pole=(1, .5, -.4), still=1, **_h((6, 8, 12, 16), (0, 2, 4), -6))
KRALLE = dict(space='sh', at=(.240, .010, -.44), dir=(.1, .05, -1), palm=(-.30, 1, 0), pole=(1, -.35, .1), still=1, **_h((38, 43, 45, 47), (0, 2, 4), -10))
# ------------------------------------------------------------------ the bed
LIEGE = .135; MD = .20; B2 = .56; Z0, Z1 = -.16, 2.02
def bettgestell(boden=True, matratze=True):
    """light wooden frame (rounded planks), headboard with slats, floor with a hole under the bed. returns the two mattress halves as groups that hinge at the side rails"""
    hz = mat('esche', '#d9a86a', .45, relief=.12, korn=14, fleck=.45, fleck_farbe='#c48c4c', lack=.15); y = LIEGE+MD*.55; aus = []
    for s in (-1, 1): box((.045, .20, Z1-Z0+.10), (s*(B2+.030), y, (Z0+Z1)/2), hz, .012)
    box((2*B2+.105, .22, .05), (0, y-.01, Z0-.05), hz, .014); box((2*B2+.105, .62, .055), (0, y-.19, Z1+.055), hz, .018)
    for s in (-1, 1):
        for z in (Z0-.05, Z1+.055): box((.07, .55, .07), (s*(B2+.03), y+.10, z), hz, .014)
    if matratze:
        m = stoff_mat('matratze', '#cfdcf3', None, korn=40, relief=.3); r_ = rausch(3, 6, 6, 18)
        for s in (-1, 1):
            o = box((B2-.003, MD, Z1-Z0-.01), (0, 0, 0), m, .028, 'matratze'); o.modifiers['fase'].segments = 5; kd = [box((B2-.002, .012, Z1-Z0), (0, q*MD/2*.86, 0), mat('keder', '#5d86d6', .7), .006) for q in (-1, 1)]; g = gruppe([o]+kd, (0, 0, 0)); 
            for q in [o]+kd: q.matrix_parent_inverse.identity(); q.location = (-s*(B2/2), MD/2+q.location[1], 0)
            g.location = (s*B2, LIEGE, (Z0+Z1)/2); aus.append(g)
    if boden:
        d = mat('diele', '#39517f', .5, relief=.2, korn=6, fleck=.4, fleck_farbe='#2b3f69', lack=.2); L = 3.4; w = .30; x = -2.4
        while x < 2.4:
            for a, b in ((-L, Z0-.10), (Z0-.10, Z1+.10), (Z1+.10, L+1.4)):
                if a == Z0-.10 and abs(x+w/2) < B2+.0: continue
                box((w-.001, .04, b-a), (x+w/2, .92, (a+b)/2), d, .005)
            x += w
    return aus
def klappe(halb, w):
    """opens the trapdoor: w degrees"""
    for g, s in zip(halb, (-1, 1)): g.rotation_euler = (0, 0, math.radians(-s*w))
def nachttisch():
    hz = mat('esche', '#d9a86a', .45); box((.42, .40, .40), (B2+.36, .62, 1.72), mat('tisch', '#e6c08d', .45, relief=.1, korn=12, fleck=.3), .02); m = mat('schirm', '#ffd9a0', .8, leucht=1.4); dreh([(.085, 0), (.095, .0), (.075, .17), (.065, .17)], m, 48, loc=(B2+.36, .40, 1.75), achse='y'); return
def licht_nacht(s=1., warm=1.):
    from common import area; from mathutils import Vector
    studio('#16336b', '#24509a', s=1.4, mitte=(0, 0, 1.2), key=.0, kante=.0, fuell=.16*s)
    for ort, ziel, gr, st, fa in (((-1.7, -2.4, 2.9), (0, 0, 1.3), 1.0, 62, (.42, .62, 1.)), ((1.5, -1.1, 2.1), (0, 0, 1.55), .5, 26*warm, (1., .66, .34)), ((.2, -2.9, .4), (0, 0, 1.), 2.2, 30, (.52, .70, 1.)), ((0, -2.4, 1.9), (0, 0, 1.65), .8, 12, (1., .88, .78))):
        q = area(Vector(ort), Vector(ziel), gr, st*s, fa, 'nacht'); q.visible_camera = False
# ------------------------------------------------------------------ blanket / pillow / sheet
NX, NZ = 120, 150
def koerperpunkte(h, frames, ohne=('L', 'R')):
    """evaluated body points (without arms) for several frames"""
    import bpy; sc = bpy.context.scene; vl = [(o, o.hide_viewport) for o in sc.objects]; b = h.body; mo = [(m, m.show_viewport) for m in b.modifiers]
    for o, _ in vl: o.hide_viewport = o not in (b, h.rig)
    for m, _ in mo: m.show_viewport = m.type == 'ARMATURE'
    gi = {g.index for g in b.vertex_groups if g.name.split('.')[0].rstrip('0123456789-') in ('upperarm', 'lowerarm', 'wrist', 'metacarpal', 'finger') and g.name[-1] in ohne}; weg = A([sum(g.weight for g in v.groups if g.group in gi) for v in b.data.vertices]) < .3; aus = []; hd = list(bpy.app.handlers.frame_change_pre); bpy.app.handlers.frame_change_pre.clear()
    for f in frames: sc.frame_set(int(f)); ev = b.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.data; c = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', c); M_ = A(b.evaluated_get(bpy.context.evaluated_depsgraph_get()).matrix_world); P = c.reshape(-1, 3)@M_[:3, :3].T+M_[:3, 3]; aus.append(P[weg[:len(P)]] if len(P) == len(weg) else P)
    bpy.app.handlers.frame_change_pre.extend(hd)
    for o, v in vl: o.hide_viewport = v
    for m, v in mo: m.show_viewport = v
    sc.frame_set(1); return aus
class Decke:
    """blanket as a height field over the body: H(points) -> height; netz: quilted blanket + turned-down edge as one sheet"""
    def __init__(s, oben=1.33, unten=-.12, breite=.66, farbe='#4a7bd0'):
        s.oben, s.unten, s.br = oben, unten, breite; s.X = np.linspace(-breite, breite, NX); s.Z = np.linspace(unten, oben, NZ); s.XX, s.ZZ = np.meshgrid(s.X, s.Z); r1, r2, r3 = rausch(61, 6, 5, 16), rausch(62, 6, 6, 22), rausch(63, 7, 14, 40)
        s.falten = .013*r1(s.XX*1.3+s.ZZ*.9)*1.6+.010*r2(s.ZZ*1.7-s.XX*.8)*1.6+.005*r3(s.XX*.7+s.ZZ*1.1); q = .175; s.stepp = .010*(1-np.exp(-(np.minimum(np.abs((s.XX/q+.5) % 1-.5), np.abs((s.ZZ/q) % 1-.5)*1.)*q/.018)**2)); s.o = None
        s.farbe = farbe
    def H(s, P):
        from scipy.ndimage import minimum_filter, gaussian_filter
        H = np.full((NZ, NX), LIEGE-.022); ix = np.round((P[:, 0]+s.br)/(2*s.br)*(NX-1)).astype(int); iz = np.round((P[:, 2]-s.unten)/(s.oben-s.unten)*(NZ-1)).astype(int); g = (ix >= 0)*(ix < NX)*(iz >= 0)*(iz < NZ+3); np.minimum.at(H, (iz[g].clip(0, NZ-1), ix[g]), P[g, 1]-.020); H = gaussian_filter(minimum_filter(H, (11, 13)), (4.5, 4.5)); H = H-.016+s.falten-s.stepp; k = np.clip((np.abs(s.XX)-B2-.012)/(s.br-B2-.012), 0, 1); return H+.26*k**.7*(k > 0)
    def V(s, H, dx=0., dz=0.):
        k = np.clip((np.abs(s.XX)-B2-.01)/(s.br-B2-.01), 0, 1); return np.stack([np.sign(s.XX)*(np.abs(s.XX)-k*.045), H, s.ZZ], -1)
    def bauen(s, V):
        F = []; m = stoff_mat('decke', s.farbe, None, korn=70, relief=.18); m2 = stoff_mat('umschlag', '#cfe0fb', None, korn=70, relief=.15); j, i = np.meshgrid(np.arange(NZ-1), np.arange(NX-1), indexing='ij'); a = j*NX+i; F = np.stack([a, a+1, a+NX+1, a+NX], -1).reshape(-1, 4); s.o = _netz('decke', V.reshape(-1, 3), F, [m, m2]); s.o.data.polygons.foreach_set('material_index', (np.repeat(np.arange(NZ-1), NX-1) > NZ-19).astype('i4')); d = s.o.modifiers.new('d', 'SOLIDIFY'); d.thickness = .022; d.offset = 0; u = s.o.modifiers.new('s', 'SUBSURF'); u.levels = 0; u.render_levels = 1; return s.o
def kissen(cz=1.72, tiefe=1., farbe='#dbe6fb'):
    n = 110; u = np.linspace(-1, 1, n); U, W = np.meshgrid(u, u); f = (1-np.abs(U)**3.2).clip(0)**.5*(1-np.abs(W)**3.2).clip(0)**.5; x = .41*U*(1-.05*W**2); z = .27*W*(1-.06*U**2); r = rausch(12, 6, 8, 26); d = np.exp(-((x/.13)**2+((z+.03)/.14)**2)**1.3)*tiefe; w = np.arctan2(z+.03, x); ra = np.hypot(z+.03, x); fal = .009*np.sin(w*13+2*np.sin(w*3))*np.exp(-((ra-.21)/.08)**2)*tiefe
    o_ = -.150*f+.115*d-fal*f+.005*r(x*2+z)*f; un = .035*f; V = np.concatenate([np.stack([x, o_, z], -1).reshape(-1, 3), np.stack([x, un, z], -1).reshape(-1, 3)]); j, i = np.meshgrid(np.arange(n-1), np.arange(n-1), indexing='ij'); a = (j*n+i).ravel(); F = np.stack([a, a+1, a+n+1, a+n], -1); o = _netz('kissen', V, np.concatenate([F, F[:, ::-1]+n*n]), stoff_mat('kissen', farbe, None, korn=70, relief=.18)); rnd = roehre(np.concatenate([V[:n*n].reshape(n, n, 3)[0], V[:n*n].reshape(n, n, 3)[1:, -1], V[:n*n].reshape(n, n, 3)[-1, ::-1][1:], V[:n*n].reshape(n, n, 3)[::-1, 0][1:]]), .006, 8, (0, 1, .01)); _ = _netz('kissenrand', rnd.reshape(-1, 3), rohrF(*rnd.shape[:2]), mat('keder', '#5d86d6', .7)); g = gruppe([o, _], (0, 0, 0)); g.location = (0, LIEGE-.02, cz); return g
# ------------------------------------------------------------------ sky below the bed
def wolke(loc, gr, seed=1):
    r = np.random.default_rng(seed); m = mat('wolke', '#ffffff', 1., sss=.0, leucht=.55); g = []
    for i in range(11): x = r.uniform(-1, 1); q = kugel(1, (x*gr, r.uniform(-.15, .15)*gr, r.uniform(-.25, .35)*gr*(1-abs(x))), m, (gr*(.55-.28*abs(x))*r.uniform(.85, 1.2),)*3, 4); g.append(q)
    e = gruppe(g, (0, 0, 0)); e.location = loc
    for q in g: q.visible_shadow = False
    return e
def himmel(y=26., gr=30.):
    """bright sky far below: emissive plane with a gradient"""
    import bpy; m = bpy.data.materials.new('himmel'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; o = N('ShaderNodeOutputMaterial'); e = N('ShaderNodeEmission'); t = N('ShaderNodeTexCoord'); g = N('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/gr*2.2,)*3; L(t.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], g.inputs[0]); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb('#2f9fe0'), 1); r.color_ramp.elements[1].color = (*rgb('#c9efff'), 1); L(g.outputs[0], r.inputs[0]); L(r.outputs[0], e.inputs[0]); L(e.outputs[0], o.inputs[0]); e.inputs[1].default_value = 1.; m.cycles.emission_sampling = 'NONE'
    p = _netz('himmel', [(-gr, 0, -gr), (gr, 0, -gr), (gr, 0, gr), (-gr, 0, gr)], [(0, 1, 2, 3)], m); p.location = (0, y, 1); return p
