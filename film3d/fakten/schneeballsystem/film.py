"""Schneeballsystem: painted pawns multiply until they cover the globe in two layers; a cut-open tower pumps coins upwards and collapses"""
from kern import *
from modelle import *
import modelle as X, kern
from mathutils import Quaternion
TZ = 1.10                                       # height of the bar table in metres
HT = .100                                       # pawn height on the table
# ================================================================= Viktor behind the table (s1 = end of s12)
def tisch(z=TZ, r=.60, y=0., x=0., fein=3.4):
    h = holz('tisch', '#efcd98', '#ddb173', fein, (1, 11, 1), .38, .5); o = dreh([(0, z-.034), (r-.012, z-.034), (r, z-.024), (r, z-.010), (r-.010, z), (0, z)], h, 160, 'tisch', (x, y, 0)); f = dreh([(0, z-.7), (.05, z-.7), (.045, z-.10), (.14, z-.034), (0, z-.034)], M('plastik_weiss'), 48, 'fuss', (x, y, 0)); return [o, f]
def auflage(tief=.003):
    """hands of the kit pose lowered by 3 mm, so that the finger tips touch the table"""
    import _poses as PO; q = next(v for v in vars(PO).values() if isinstance(v, dict) and 'haende_tisch' in v)['haende_tisch']['arms']; return dict(arms={**q, 'at': (*q['at'][:2], q['at'][2]-tief)})
def viktor(t, ab, wort_, schief=False):
    """ab = frame from which he acts as in s1"""
    import motion as Mo, _poses as PO; from actors import eyes; Mo.EMO['grinst'] = PO._e(puller=.80, rt=.22, pa=.20, ur=.16, slit=(.30, .14), up=(.05, .42), inn=.05, _keep=.1, _blink=.6); PO.EMO_BODY['grinst'] = (1, 4, 2, 0, 0, 0, 1.5, 1, 0, 0, 0, .1); h = mensch('viktor', 'anzug', loc=(0, .50)); N = t.N
    with Mo.batch(h):
        Mo.idle(h, 0, N, seed=3, blinks=False); Mo.look(h, (0, -2.2, 1.52), 0, head=.5); Mo.emotion(h, 'grinst', 0)
        Mo.set_pose(h, 'haende_tisch', 0, table=TZ, lean=15, **auflage())
    return h, Mo, eyes(h)
def zwinkern(Mo, a, b):
    """only the left eye closes from frame a to b"""
    alt = getattr(Mo, '_face_orig', Mo._face); Mo._face_orig = alt
    def neu(h, frames, sp, gz):
        ch = alt(h, frames, sp, gz); z = A([float(ez(f, a, a+3)*(1-ez(f, b, b+4))) for f in frames]); k = 'eye-left-closure'; ch[k] = np.maximum(ch[k], .97*z); ch['eye-left-slit'] *= 1-z; ch['eye-left-opened-up'] *= 1-z; return ch
    Mo._face = neu
REIHE = A([((i-2.5)*.064, -.235-.010*abs(i-2.5), TZ) for i in range(6)]); ROT = A([0, -.335, TZ])
def sechs(ab, d=1.7, hoch=.42):
    """six blue pawns slam down one after the other behind the red one"""
    def fn(f):
        a = ab+np.arange(6)*d; u = np.clip((f-a+7)/7., 0, 1); z = hoch*(1-u**2); n = np.clip((f-a)/8., 0, 1); z = z+.022*np.abs(np.sin(n*PI*2))*(1-n)*(f > a); P = REIHE.copy(); P[:, 2] += z; q = 1-.16*np.sin(np.clip((f-a)/4., 0, 1)*PI); S = np.stack([HT*(2-q), HT*(2-q), HT*q], 1)*(f > a-7)[:, None]; R = np.stack([(1-u)*.9*np.where(np.arange(6) % 2, 1, -1), (1-u)*.5, .10*(np.arange(6)-2.5)], 1); return P, S, R
    schwarm(figur('blau'), 6, fn)
def roter(fn): schwarm(figur('rot'), 1, fn)
def muenzregen(ab, n=46, seed=2):
    g = np.random.default_rng(seed); X0 = np.stack([g.normal(0, .17, n), g.uniform(-.46, -.17, n), g.uniform(TZ+.55, TZ+.95, n)], 1); st = ab+g.uniform(-6, 10, n); W0 = g.uniform(-.5, .5, (n, 3)); yaw = g.uniform(0, 6, n); r = .019
    def fn(f):
        s = np.maximum(0, f-st)/24; z = X0[:, 2]-4.6*s*s; tl = np.sqrt((X0[:, 2]-TZ)/4.6); b = np.clip((s-tl)/.30, 0, 1); lz = .055*np.sin(b*PI)*(s > tl)+.0025; b2 = np.clip((s-tl-.30)/.18, 0, 1); lz = lz+.015*np.sin(b2*PI)*(b2 > 0); P = X0.copy(); P[:, 2] = np.where(s > tl, TZ+lz, z); P[:, :2] += W0[:, :2]*.12*np.minimum(1.6, b*1.2+b2*.4)[:, None]
        ru = b >= 1; ro = np.where(s > tl, (1-b)*2.5, 6*s)[:, None]*W0*2.4; ro[:, 2] = yaw+f*.1*(1-b); return P, r*(f >= st), ro
    schwarm(muenze(), n, fn)
KS1 = ((.045, -1.55, 1.50), (.0, 0, 1.210))    # last picture of s12 = first picture of s1
def s1(t):
    anfang(); studio(s=1.0, mitte=(0, .1, 1.45), key=.55, fuell=.62); tisch(r=.92, y=-.32); se, re = t.wort('sechs'), t.wort('reich'); zwinkern_da = (re+1, re+10); import motion as Mo; zwinkern(Mo, *zwinkern_da); h, Mo, e = viktor(t, 1, None)
    with Mo.batch(h):
        Mo.set_pose(h, 'haende_tisch', se-9, blend=6, table=TZ, lean=19, **auflage()); Mo.set_pose(h, 'haende_tisch', se+16, blend=9, table=TZ, lean=16, **auflage())
        Mo.set_pose(h, 'haende_tisch', re-6, blend=9, table=TZ, lean=21, **auflage())
        Mo.emotion(h, 'schmunzelt', t.wort('sagt'), 1.2); Mo.emotion(h, 'grinst', re-6, 1.12); Mo.look(h, (0, -.35, TZ), max(1, se-8), head=.25); Mo.look(h, (0, -2.2, 1.50), se+15, head=.5)
    gesichtslicht((e[0], e[1]-.12, e[2]-.06), .42); sechs(se-3)
    def rot(f): u = np.clip((f+1)/7, 0, 1); p = ROT.copy(); p[2] += .26*(1-u*u)+.03*abs(math.sin((f-re)*.6))*(f > re); return [p], HT*1.06, [.25*math.sin(f*.12)+(1-u)*2.2]
    roter(rot); muenzregen(re); kamera([(1, *KS1), (se+8, (.03, -1.51, 1.48), (0, 0, 1.200)), (t.wort('dann'), (-.05, -1.55, 1.49), (0, 0, 1.208)), (t.N, (-.02, -1.49, 1.495), (0, 0, 1.206))], 50)
# ================================================================= table from above: 1, 6, 36, 216
def ringe():
    B = A([(.150*math.cos(a), .150*math.sin(a), 0) for a in (PI/6+PI/3*np.arange(6))]); G_ = []; H = []
    for i in range(36): a = 2*PI*(i+.5)/36+PI/6-PI/6; G_.append((.262+.052*(i % 2), a))
    G_ = A([(r*math.cos(a), r*math.sin(a), 0) for r, a in G_]); n = [46, 51, 57, 62]; H = np.concatenate([[(r*math.cos(2*PI*(k+.5*(j % 2))/m), r*math.sin(2*PI*(k+.5*(j % 2))/m), 0) for k in range(m)] for j, (m, r) in enumerate(zip(n, (.375, .427, .479, .531)))]); return B, G_, A(H)
def springen(farbe, ziel, eltern, start, h, d=9, hoch=.13, z=0., fein=True):
    """pawns leap out of the nearest parent"""
    q = np.argmin(((ziel[:, None]-eltern[None])**2).sum(-1), 1); V = eltern[q]; ya = np.random.default_rng(len(ziel)).uniform(-.4, .4, len(ziel))
    def fn(f):
        u = lin(f, start, start+d); s, _, sq = hops(f, start, d); P = V+(ziel-V)*(u*(2-u))[:, None]; P = P+A([0, 0, 1])*(hoch*4*u*(1-u))[:, None]; P[:, 2] += z; S = np.stack([h*s*(2-sq), h*s*(2-sq), h*s*sq], 1); return P, S, ya+(1-u)*5
    schwarm(figur(farbe, fein), len(ziel), fn)
def s2(t):
    anfang(); studio(s=.75, mitte=(0, 0, .1), key=.62, fuell=.7); tisch(0.); B, G_, H = ringe(); je, we, se = t.wort('je'), t.wort('weiter'), t.wort('sechs'); h = .082; g = np.random.default_rng(1)
    schwarm(figur('rot'), 1, lambda f: ([(0, 0, .02*abs(math.sin((f-1)*.35)))], h*1.25, [0]))
    springen('blau', B, np.zeros((1, 3)), np.full(6, -8.)+np.arange(6)*2.2, h, 8, .11); springen('gelb', G_, B, je-3+(np.arange(36) % 6)*1.0+g.uniform(0, 1.5, 36), h, 9, .15); r = np.hypot(H[:, 0], H[:, 1]); springen('gruen', H, G_, t.wort('und')+(r-.37)*34+g.uniform(0, 5, 216), h, 9, .15, fein=False)
    kamera([(1, (.05, -.62, .62), (0, -.01, .03)), (je-4, (.03, -.72, .74), (0, -.01, .03)), (je+9, (-.02, -1.08, 1.12), (0, -.02, 0)), (t.wort('und')+2, (-.03, -1.14, 1.20), (0, -.02, 0)), (we+8, (.05, -1.86, 1.96), (0, -.08, 0)), (t.N, (.09, -1.95, 2.04), (0, -.08, 0))], 50)
# ================================================================= the tower
def fallschirm():
    """red pawn's exit: canopy of twelve gores, lines, money bag"""
    n = 96; k = 12
    def fn(u, v): a = 2*PI*u; th = v*PI*.47+.02; q = abs(math.sin(a*k/2)); r = .52*math.sin(th)*(1-.055*(1-q)*v); return (r*math.cos(a), r*math.sin(a), .40*math.cos(th)-.05*q*v**3+.02*(1-q)*v)
    o = flaeche(fn, n, 26, None, 'schirm', True); ro, we = mat('schirm_rot', '#ff2a2a', .55), mat('schirm_weiss', '#ffffff', .55); o.data.materials.append(ro); o.data.materials.append(we); o.data.polygons.foreach_set('material_index', [(i % n)*k//n % 2 for i in range(len(o.data.polygons))]); d = o.modifiers.new('dick', 'SOLIDIFY'); d.thickness = .008; L = [o]; fd = mat('faden', '#f5f5f5', .6)
    for i in range(k): p = A(fn((i+.0)/k, 1)); L.append(schlauch([p, p*.5+A([0, 0, -.24]), (0, 0, -.52)], .0035, fd, n=4))
    sa = mat('sack', '#c79a5b', .85, relief=.5, korn=60, fleck=.25); s = dreh([(0, 0), (.10, .004), (.155, .05), (.165, .11), (.14, .18), (.085, .235), (.045, .262), (.040, .275), (.062, .305), (.075, .325), (.055, .322), (0, .30)], sa, 48, 'sack'); st = dreh([(.040, .258), (.052, .262), (.052, .276), (.040, .28)], mat('kordel', '#7a4a1c', .7), 32, 'kordel'); G_ = gruppe([s, st], name='sackg')
    mz = muenze(); mz.scale = (.055,)*3; mz.location = (.0, -.158, .11); mz.rotation_euler = (PI/2-.15, 0, 0); mz.parent = G_; return gruppe(L, name='schirmg'), G_
def muenzlauf(C, t0, v=.066, abst=.125, r=.044, stopp=None, n=60, mund=True):
    """coins run up through the pipes, front coin enters at t0; stopp = frame at which the supply ends"""
    for i, (Q, s) in enumerate(C):
        L_ = s[-1]; g = np.random.default_rng(i); w0, w1 = g.uniform(0, 6, 30), g.uniform(.10, .22, 30); w0, w1 = np.concatenate([w0, w0[::-1]]), np.concatenate([w1, w1[::-1]])
        def fn(f, Q=Q, s=s, L_=L_, w0=w0, w1=w1, i=i):
            u = (f-t0-i*1.5)*v-np.arange(n)*abst; u = np.where((u > L_) & (n*abst > L_), u, u); se = (u > -.02) & (u < L_+.015)
            if stopp: se &= (np.arange(n)*abst < (stopp-t0)*v)
            P = auf(Q, s, np.clip(u, 0, L_)); P[:, 1] += .004; yw = .75*np.sin(w0+w1*f); return P, r*np.where(se, 1, 0), np.stack([np.full(n, PI/2)+.25*np.sin(w0+.13*f), 0*yw, yw], 1)
        schwarm(muenze(False), n, fn)
def turm(t, figuren=True):
    podest(); T = turmteile(); C, L = leitungen(); F = turmfiguren(); return T, C, L, F
def stehen(F, extra=None):
    for n, P in F.items():
        ya = blick(P, len(P)); g = np.random.default_rng(len(P)); ph = g.uniform(0, 6, len(P))
        schwarm(figur(n, n != 'gruen'), len(P), (extra or {}).get(n) or (lambda f, P=P, ya=ya, ph=ph, n=n: (P, HO[n], np.stack([.05*np.sin(f*.3+ph), .06*np.sin(f*.23+ph), ya], 1))))
def wuerfe(C, F, t0, r=.034):
    """pawns next to the funnels throw a coin in"""
    P = F['gruen']; k = np.where(np.abs(P[:, 0]) > .70)[0]; S = P[k]+A([0, 0, .17]); g = np.random.default_rng(9); st = t0+g.uniform(0, 24, len(k)); Z = np.stack([np.sign(S[:, 0])*1.045, np.full(len(k), -.03), np.full(len(k), ZT[1]+.13)], 1); d = 9.
    def fn(f): u = np.clip((f-st)/d, 0, 1); q = S+(Z-S)*u[:, None]; q[:, 2] += .30*4*u*(1-u); return q, r*((f > st) & (u < 1)), np.stack([f*.5+st, 0*st, st], 1)
    schwarm(muenze(False), len(k), fn)
    P = F['gelb']; k = np.where(np.abs(P[:, 0]) > .40)[0]; S2 = P[k]+A([0, 0, .22]); st2 = t0+2+g.uniform(0, 26, len(k)); Z2 = np.stack([np.sign(S2[:, 0])*.695, np.full(len(k), -.03), np.full(len(k), ZT[2]+.13)], 1)
    def fn2(f): u = np.clip((f-st2)/d, 0, 1); q = S2+(Z2-S2)*u[:, None]; q[:, 2] += .34*4*u*(1-u); return q, r*1.1*((f > st2) & (u < 1)), np.stack([f*.5+st2, 0*st2, st2], 1)
    schwarm(muenze(False), len(k), fn2)
def turmlicht(): studio(s=1.9, mitte=(0, -.2, 1.0), key=.60, fuell=.70)
def s3(t):
    anfang(); turmlicht(); T, C, L, F = turm(t); za, wa, ob = t.wort('zahlen'), t.wort('wandert'), t.wort('oben')
    P = F['gruen']; ya = blick(P, 108); ph = np.random.default_rng(1).uniform(0, 24, 108)
    def gr(f): u = np.clip((f-za+4-ph)/9, 0, 1); Q = P.copy(); Q[:, 2] += .05*4*u*(1-u); return Q, HO['gruen'], ya
    stehen(F, dict(gruen=gr)); wuerfe(C, F, za-5); muenzlauf(C, za-3, .082, .115)
    HP, HE = haufen(); n = len(HP); a = np.concatenate([np.linspace(wa+4, t.N-2, n)]); g = np.random.default_rng(2); M_ = A([Q[-1] for Q, _ in C])[g.integers(0, 4, n)]
    def hf(f): u = np.clip((f-a+7)/7, 0, 1); q = M_+(HP-M_)*u[:, None]; q[:, 2] += .20*4*u*(1-u); return q, .043*(u > 0), HE+np.stack([(1-u)*6, (1-u)*3, 0*u], 1)
    schwarm(muenze(), n, hf)
    def rt(f): w = ez(f, wa+4, t.N); return [(0, 0, OBEN+.015*abs(math.sin(f*.5))*w)], HO['rot'], np.stack([[0], [.07*math.sin(f*.45)*w], [.3*math.sin(f*.10)]], 1)
    roter(rt)
    kamera([(1, (-1.75, -3.7, 1.95), (-.70, 0, .42)), (za+8, (-1.45, -3.6, 1.75), (-.62, 0, .40)), (wa+4, (-.40, -6.9, 2.75), (0, 0, 1.02)), (t.N, (.25, -4.5, 2.75), (0, 0, 1.55))], 56)
def beben(f, kr): return .020*math.sin(f*1.25)*min(1., f/kr*1.3)*(f < kr) if kr > 0 else 0.
def kippe(P, w): return np.stack([P[..., 0]+w*P[..., 2], P[..., 1], P[..., 2]-w*P[..., 0]], -1)
def ueber_kante(L, r):
    """what leaves the stage (radius r) flies on and falls past its edge instead of landing on an invisible floor"""
    L = np.array(L, float); R = np.hypot(L[..., 0], L[..., 1]) > r; R[:2] = False
    for i in np.where(R.any(0))[0]:
        k = int(np.argmax(R[:, i])); s = np.arange(len(L)-k)/24; v = (L[k, i]-L[k-1, i])*24; L[k:, i] = L[k, i]+v*s[:, None]; L[k:, i, 2] -= 3.75*s*s
    return L
def truemmer(T, D, f0, dy=0., rohrglas=True, frei=-99., rand=None):
    """pieces, pawns, coins and pipes follow the computed collapse; f0 = frame of the crack"""
    L, Q = D['L'], D['Q']; L = L if rand is None else ueber_kante(L, rand); nt, nf, nm = int(D['nt']), int(D['nf']), int(D['nm']); K = lambda f: min(len(L)-1., max(0., f-f0)); d = A([0, dy, 0])
    for o, *_ in T: P = np.array([v.co for v in o.data.vertices]); o.data.transform(Matrix.Translation(-Vector((P.min(0)+P.max(0))/2))); o.rotation_mode = 'QUATERNION'
    def st(f):
        k = int(K(f)); w = beben(f, f0); B = Quaternion((0, 1, 0), w)
        for i, (o, *_) in enumerate(T): o.location = B @ Vector((L[k, i]+d).tolist()); o.rotation_quaternion = B @ Quaternion(Q[k, i].tolist())
    takt(st); F = turmfiguren(); j = nt
    for n, P in F.items():
        ya = blick(P, len(P)); m = len(P); h = HO[n]
        def fn(f, j=j, m=m, h=h, ya=ya):
            k = int(K(f)); q = Q[k, j:j+m]; R = euler_m(q, ya); return kippe(L[k, j:j+m]+d-R[1]*.45*h, beben(f, f0)), h*(L[k, j:j+m, 1]+dy > frei)*(np.hypot(L[k, j:j+m, 0], L[k, j:j+m, 1]+dy) < (5.85 if dy else 99)), R[0]
        schwarm(figur(n, n != 'gruen'), m, fn); j += m
    schwarm(muenze(False), nm, lambda f, j=j: (kippe(L[int(K(f)), j:j+nm]+d, beben(f, f0)), .043*(L[int(K(f)), j:j+nm, 1]+dy > frei), quer(Q[int(K(f)), j:j+nm]))); j += nm
    g = klarglas('rohrglas', '#e2f8ff', .62, .07)
    for i, (c, l) in enumerate(glieder()):
        o = rohr(RR, RR*.9, l, (0, 0, 0), g, n=28); o.rotation_mode = 'QUATERNION'
        def ro(f, o=o, i=i, j=j): k = int(K(f)); o.location = Vector((L[k, j+i]+d).tolist()); o.rotation_quaternion = Quaternion(Q[k, j+i].tolist()); o.hide_render = f < f0+3 or not rohrglas
        takt(ro)
def euler_m(q, ya):
    """rotation q after an own yaw; returns euler angles and the z axis"""
    w, x, y, z = q.T; R = np.stack([np.stack([1-2*(y*y+z*z), 2*(x*y-w*z), 2*(x*z+w*y)], 1), np.stack([2*(x*y+w*z), 1-2*(x*x+z*z), 2*(y*z-w*x)], 1), np.stack([2*(x*z-w*y), 2*(y*z+w*x), 1-2*(x*x+y*y)], 1)], 1); c, s = np.cos(ya)[:, None], np.sin(ya)[:, None]; Xa, Ya, Za = R[:, :, 0], R[:, :, 1], R[:, :, 2]; return euler(Xa*c+Ya*s, Ya*c-Xa*s, Za), Za
def ruhiger_haufen():
    HP, HE = haufen(); schwarm(muenze(), len(HP), lambda f: (HP, .043, HE))
def klemmbrett():
    b = [box((.30, .018, .40), (0, 0, 0), holz('klemm', '#b87a3e', '#8f5a2a', 9.), .008), box((.25, .004, .33), (0, -.012, -.02), M('papier'), .001), box((.13, .022, .045), (0, -.018, .185), M('stahl'), .008)]+[box((.17 if i % 3 else .11, .003, .010), (-.02 if i % 3 else -.05, -.0145, .08-.045*i), mat('strich', '#9db0c4', .7), 0) for i in range(5)]+[kugel(.052, (s*.150, -.012, -.02), lackholz('gruen', FARBE['gruen']), (.8, .8, 1), 4) for s in (-1, 1)]+[schlauch([(s*.150, .0, -.02), (s*.215, .10, .02), (s*.10, .24, .10)], .026, lackholz('gruen', FARBE['gruen'])) for s in (-1, 1)]; return gruppe(b, name='brett')
def s8(t):
    anfang(); turmlicht(); T, C, L, F = turm(t); stehen(F); ruhiger_haufen(); roter(lambda f: ([(0, 0, OBEN)], HO['rot'], [0])); ni, na = t.wort('niemand'), t.wort('nach'); p = A([-1.62, -.62, 0]); h = .50
    def dreh_(f): return -1.05*math.sin(ez(f, 1, 10)*PI/2)+2.05*ez(f, 13, 23)-1.75*ez(f, ni+3, ni+13)+.6*ez(f, na-1, t.N)
    schwarm(figur('gruen'), 1, lambda f: ([p+A([0, 0, .025*abs(math.sin(f*.25))])], h, np.array([[.05, .07*math.sin(f*.2), dreh_(f)]])))
    b = klemmbrett(); b.scale = (.50,)*3
    def br(f): a = dreh_(f)*.55; b.location = p+A([.0, 0, .225])+A([math.sin(a)*.118, -math.cos(a)*.118, .025*abs(math.sin(f*.25))]); b.rotation_euler = (-.24, .05, a)
    takt(br); g = np.random.default_rng(5); fu = mat('flusen', '#a89c8c', .95); n = 60; ST = []
    for i in range(n): a = g.normal(0, 1, 3); a /= np.linalg.norm(a); u = np.cross(a, g.normal(0, 1, 3)); u /= np.linalg.norm(u); q = g.uniform(.55, 1.02); ST.append(schlauch([.115*q*(a*math.cos(w)+u*math.sin(w)*g.uniform(.8, 1.1)) for w in np.linspace(0, g.uniform(2.5, 5.5), 7)], .0032, fu, n=4))
    sb = gruppe(ST, name='staub'); key(sb, 'location', [(1, (-.2, -1.35, .12)), (t.N+4, (-2.75, -1.05, .12))], 'linear')
    for f in range(1, t.N+1, 2): sb.rotation_euler = (0, -.36*f, .2); sb.keyframe_insert('rotation_euler', frame=f)
    Q, s = C[0]; v0 = 1.55
    def mz(f): u = max(.0, v0-max(0, f-8)*.0185*(1+(f-8)*.045)); q = auf(Q, s, A([max(u, .33)])); return q, .042, np.array([[PI/2+f*.12, 0, .6*math.sin(f*.4)]])
    schwarm(muenze(), 1, mz); kamera([(1, (-2.28, -2.55, .68), (-1.38, -.25, .20)), (ni, (-2.18, -2.42, .66), (-1.44, -.25, .19)), (t.N, (-2.04, -2.12, .62), (-1.48, -.3, .19))], 44)
def s9(t):
    anfang(); turmlicht(); kr, zu = t.wort('kracht'), t.wort('zusammen'); podest(); T = turmteile(); C, L = leitungen(); D = einsturz(); truemmer(T, D, kr, rand=2.47)
    LG = gruppe(L, name='leitungen')
    def weg_(f):
        LG.rotation_euler = (0, beben(f, kr), 0)
        for o in L: o.hide_render = f >= kr+3
    takt(weg_); SG, SA = fallschirm()
    def flug(f):
        u = max(0, f-kr)/24; w = ez(f, kr+1, kr+8); return A([.62*u*u/(u+.35)+.03*math.sin(u*5), -.55*w, OBEN-.30*u-.10*(1-math.exp(-u*5))]), w, .16*math.sin(f*.35)*w
    def rot(f): p, w, k = flug(f); b = beben(f, kr); return [kippe(p, b)], HO['rot'], np.array([[0, k+b*2.5, .25*w]])
    roter(rot)
    def sch(f): p, w, k = flug(f); s = float(ez(f, kr, kr+6)); q = min(1., .25+s); SG.location = p+A([.5*math.sin(k)*s, 0, .43+.60*s]); SG.scale = (max(.001, 1.15*s*q), max(.001, 1.15*s*q), max(.001, 1.15*s)); SG.rotation_euler = (0, k, 0); SA.location = p+A([.25, -.12, .02]); SA.rotation_euler = (0, -.25+k, .1); SA.scale = (max(.001, .95*float(ez(f, kr-1, kr+3))),)*3
    takt(sch); c = kamera([(1, (.30, -7.4, 1.75), (0, 0, 1.12)), (kr-2, (.18, -6.7, 1.70), (0, 0, 1.12)), (kr+10, (0, -8.0, 1.75), (.06, 0, 1.48)), (t.N, (-.12, -7.9, 1.75), (.10, 0, 1.52))], 54); zi = bpy.data.objects['ziel']
    def ruck(f): c.delta_location = (.05*math.exp(-(f-kr)/3)*math.cos((f-kr)*2.4) if f >= kr else 0, 0, .09*math.exp(-(f-kr)/3)*math.sin((f-kr)*2.9+.6) if f >= kr else 0)
    takt(ruck)
    g = np.random.default_rng(7); n = 90; a = g.uniform(PI*.95, PI*2.05, n); v = np.stack([np.cos(a)*g.uniform(.5, 3., n), np.sin(a)*g.uniform(.5, 2.4, n), g.uniform(.8, 4.2, n)], 1); S0 = np.stack([np.cos(a)*1.0, .1+0*a, g.uniform(.1, 1.3, n)], 1); W0 = g.uniform(-14, 14, (n, 3)); gr = g.uniform(.4, 1.3, n); sp = box((.030, .012, .11), (0, 0, 0), holz('stirn', '#fbe6bd', '#e3b877', 5., (1, 1, 5), .55, .1), .003)
    def spaene(f): s = max(0, f-kr-1)/24; P = S0+v*s; P[:, 2] -= 3.75*s*s; li = P[:, 2] < .012; P[:, 2] = np.maximum(P[:, 2], .012); return P, gr*(f > kr+1), np.where(li[:, None], np.stack([0*a+PI/2, 0*a, a], 1), W0*s)
    schwarm(sp, n, spaene)
# ================================================================= living room, 7776 pawns
TX, TY = -.62, -.10                              # coffee table, start of the wave
def zimmer():
    import innen; from props import MB; wand = mat('wand', '#f6ead6', .8); bo = holz('parkett', '#d9a66b', '#b9824a', 1.6, (1.2, 14, 1), .4, .3); box((4.3, 5.2, .1), (0, -.3, -.05), bo, 0); box((4.3, .12, 4.2), (0, 2.21, 2.1), wand, 0); [setattr(box((.12, 5.2, 4.2), (x, -.3, 2.1), wand, 0), 'visible_shadow', False) for x in (-2.21, 2.21)]
    w = M('plastik_weiss'); [box(s, p, w, .008) for s, p in (((4.18, .02, .10), (0, 2.14, .05)), ((.02, 4, .10), (-2.14, .2, .05)), ((.02, 4, .10), (2.14, .2, .05)))]
    b = MB(12); innen.sofa(b, dict(sofa=innen.fabric('sofa', '#2f86c9', 'floor.carpet-wool', 2.6, .9, .9, .3, .35, .8), eiche=M('holz')), w=1.95, seed=4); so = b.obj('sofa', bpy.context.scene.collection); so.location = (-.95, 1.62, 0)
    he = mat('himmel', '#bfe6ff', 1., leucht=1.1); box((1.30, .02, 1.10), (-.95, 2.146, 1.85), he, 0); [box(s, p, w, .010) for s, p in (((1.42, .06, .07), (-.95, 2.12, 2.42)), ((.07, .05, 1.10), (-1.62, 2.124, 1.83)), ((.07, .05, 1.10), (-.28, 2.124, 1.83)), ((.045, .05, 1.1), (-.95, 2.12, 1.85)), ((1.62, .24, .045), (-.95, 2.04, 1.275)))]
    rg = holz('regal', '#c98f55', '#a56d38', 2.5, (6, 6, 1)); [box((.035, .32, 1.85), (x, 1.97, .925), rg, .004) for x in (.62, 1.92)]; [box((1.33, .32, .035), (1.27, 1.97, z), rg, .004) for z in (.10, .53, .96, 1.39, 1.85)]; box((1.33, .015, 1.85), (1.27, 2.12, .925), rg, 0)
    g = random.Random(4); fa = ['#d8433b', '#2c7fb8', '#f2b134', '#3f9b6c', '#7a4fa3', '#f0e6d2', '#e2723b']
    for z in (.1175, .5475, .9775):
        x = .68+g.uniform(0, .05)
        while x < 1.55+.25*g.random(): d = g.uniform(.025, .055); H = g.uniform(.22, .33); f = g.choice(fa); box((d, .20, H), (x+d/2, 2.0, z+H/2), mat('buch'+f, f, .6), .003); x += d+.002
    box((.92, .05, 2.05), (-0, 2.13, 1.02), w, .01) if 0 else None; te = tisch(.46, .42, TY, TX); return so
def flaechen(so):
    """7776 places: floor, carpet, sofa, table, window sill, shelf"""
    a = .0455; X_, Y_ = np.meshgrid(np.arange(-2.1, 2.1, a), np.arange(-2.8, 2.1, a*.866), indexing='ij'); X_ = X_+(np.arange(X_.shape[1]) % 2)*a/2; P = np.stack([X_.ravel(), Y_.ravel(), 0*X_.ravel()], 1); g = np.random.default_rng(3); P[:, :2] += g.normal(0, .0035, (len(P), 2)); im = lambda x0, x1, y0, y1: (P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 1] > y0) & (P[:, 1] < y1)
    P = P[~(im(-1.98, .08, 1.12, 2.2) | im(.58, 1.96, 1.78, 2.2) | (np.hypot(P[:, 0]-.42, P[:, 1]-.78) < .135) | (np.hypot(P[:, 0]-TX, P[:, 1]-TY) < .15))]
    dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene; S = []
    for x in np.arange(-1.88, -.02, .05):
        for y in np.arange(1.18, 2.02, .05):
            ok, p, n, *_ = sc.ray_cast(dg, (x, y, 1.26), (0, 0, -1))
            if ok and n[2] > .86 and p[2] > .3: S.append(tuple(p))
    T = [(q[0]+TX, q[1]+TY, .46) for q in ((x, y) for x in np.arange(-.40, .41, .048) for y in np.arange(-.40, .41, .048)) if math.hypot(*q) < .385]; F_ = [(x, y, 1.2975) for x in np.arange(-1.70, -.18, .05) for y in (1.965, 2.03)]; R_ = [(x, y, z+.0175) for z in (.53, .96, 1.39) for x in np.arange(.68, 1.88, .05) for y in (1.835, 1.875)]
    D = [(.68+.066*i, 1.86, 1.8675) for i in range(18)]; O_ = A(S+T+F_+R_); r = np.hypot(P[:, 0]-TX, P[:, 1]-TY); P = P[np.argsort(r+.0*r)]; n = 7776-len(O_)-len(D); print('Figuren', len(P), 'Boden frei', n, 'Sofa', len(S), 'gesamt', len(O_)+len(D)+min(n, len(P))); return np.concatenate([P[:n], O_]), A(D)
def s4(t):
    anfang(); studio(s=2.4, mitte=(0, -.2, 1.0), key=.50, fuell=.85); so = zimmer(); bpy.context.view_layer.update(); P, D = flaechen(so); fu, ac = t.wort('fünf'), t.wort('achttausend'); g = np.random.default_rng(1); n = len(P); d = np.hypot(P[:, 0]-TX, P[:, 1]-TY)+P[:, 2]*.55; st = 1+(d-.35)/3.3*(ac-8)+g.uniform(0, 3, n); st[d < .5] -= 9; ya = np.arctan2(P[:, 0], -(P[:, 1]+3.0))*-.5+g.uniform(-.5, .5, n); h = .088; ph = g.uniform(0, 6.3, n)
    def fn(f): s, z, q = hops(f, st, 6, .11); Q = P.copy(); w = np.sin(np.clip((f-st-9)/7., 0, 1)*PI)*.012; Q[:, 2] += z+w; k = h*s; return Q, np.stack([k*(2-q), k*(2-q), k*q], 1), np.stack([.05*np.sin(f*.4+ph), .05*np.sin(f*.33+ph), ya], 1)
    schwarm(figur('orange', False), n, fn); m = len(D); sd = np.full(m, -5.); kipp = ac-5+np.arange(m)*1.15
    def fd(f):
        s = np.maximum(0, f-kipp)/24; th = np.minimum(1.35, 26*s*s+0*s); fl = np.maximum(0, s-.22); H_ = 1.8675-.03; b = np.clip(fl/np.sqrt(H_/4.9), 0, 1.6); z = np.where(b < 1, 1.8675-4.9*fl*fl, .06+.10*np.sin(np.clip((b-1)/.6, 0, 1)*PI)); Q = D.copy(); Q[:, 2] = np.where(fl > 0, z, D[:, 2]); Q[:, 1] -= .05*np.minimum(1, s*5)+.95*np.minimum(fl, .85); Q[:, 0] += .05*np.sin(np.arange(m)*2.)*fl; return Q, h*1.12, np.stack([th+fl*7, 0*th, .1*np.sin(np.arange(m))], 1)
    schwarm(figur('orange'), m, fd)
    import motion as Mo; from actors import eyes; v = mensch('viktor', 'anzug', loc=(.42, .78))
    with Mo.batch(v): Mo.idle(v, 0, t.N, seed=5); Mo.emotion(v, 'strahlt', 0); Mo.emotion(v, 'geschockt', fu+4, 1.2); Mo.set_pose(v, 'steht_frei', 0); Mo.set_pose(v, 'abwehr', fu+3, blend=8, chest=(-8, 0, 0)); Mo.look(v, (0, -.6, .3), 0, head=.7); Mo.look(v, (1.3, 1.2, 1.4), ac+3, head=.8); Mo.look(v, (.2, -2.4, 1.3), t.N-13, head=.8)
    v.rig.location.z += .03; e = eyes(v); gesichtslicht(e, .5)
    kamera([(1, (-.45, -1.45, .92), (-.50, .1, .42)), (fu+5, (-.12, -2.05, 1.00), (-.12, .4, .72)), (ac, (.05, -2.75, 1.12), (.22, .8, .90)), (t.N, (.16, -2.05, 1.22), (.58, 1.0, 1.10))], 34)
# ================================================================= globe
MITTE = dict(lat=51.0, lon=10.2); HF = .0185
GRENZE = A([(8.6, 54.9), (9.4, 54.8), (10.0, 54.5), (11.0, 54.1), (12.4, 54.4), (13.6, 54.6), (14.2, 53.9), (14.4, 53.2), (14.6, 52.4), (14.7, 51.6), (15.0, 51.0), (14.3, 51.0), (12.9, 50.4), (12.2, 50.2), (12.6, 49.5), (13.8, 48.7), (13.0, 47.7), (11.6, 47.5), (10.3, 47.4), (9.6, 47.6), (7.6, 47.6), (7.7, 48.4), (8.2, 49.0), (6.7, 49.2), (6.2, 50.0), (6.0, 51.0), (6.1, 51.8), (7.0, 52.4), (7.1, 53.5), (8.5, 53.7), (8.9, 54.1)])      # rough outline of Germany
def deutschland():
    """places of the crowd in s5, sorted by distance from the middle"""
    import cv2; a = .0083; c = richtung(MITTE['lat'], MITTE['lon']); o = np.cross([0, 0, 1], c); o /= np.linalg.norm(o); n = np.cross(c, o); I, J = np.meshgrid(np.arange(-26, 27), np.arange(-28, 29), indexing='ij'); g = np.random.default_rng(5); x = ((I+.5*(J % 2))*a).ravel(); y = (J*a*.866).ravel(); x = x+g.normal(0, a*.09, len(x)); y = y+g.normal(0, a*.09, len(y)); D = c+x[:, None]*o+y[:, None]*n; D /= np.linalg.norm(D, axis=1)[:, None]; la = np.degrees(np.arcsin(D[:, 2])); lo = np.degrees(np.arctan2(D[:, 0], -D[:, 1])); G = GRENZE.astype('f4').reshape(-1, 1, 2); ok = np.array([cv2.pointPolygonTest(G, (float(p), float(q)), False) >= 0 for p, q in zip(lo, la)]); q = np.hypot(x, y); k = np.argsort(q[ok]); return D[ok][k], q[ok][k], (c, o, n)
def globuslicht(): studio(s=1.25, mitte=(0, 0, 0), key=.62, fuell=.62)
def s5(t):
    anfang(); globuslicht(); G_ = globus(); St = staender(); ze, mi = t.wort('zehn'), t.wort('Millionen'); D, q, (c, o, n) = deutschland(); g = np.random.default_rng(2); takt(lambda f: [setattr(o, 'hide_render', f > 7) for o in (St[0], St[3])]); st = ze-6+(q/q.max())**.8*22+g.uniform(0, 3, len(D)); ya = g.uniform(-.5, .5, len(D)); E_ = aufkugel(D, ya); print('Menge', len(D))
    def fn(f): s, z, k = hops(f, st, 5); z = z*.022+.004*np.abs(np.sin(f*.35+ya*9))*(f > st+7); h = HF*s; return D*(1.0072+z)[:, None], np.stack([h*(2-k), h*(2-k), h*k], 1), E_
    schwarm(figur('orange'), len(D), fn)
    # some at the North Sea coast fall into the water
    la = np.degrees(np.arcsin(D[:, 2])); lo = np.degrees(np.arctan2(D[:, 0], -D[:, 1])); K = np.where((la > 53.0) & (lo < 9.3))[0]; K = np.tile(K, 6)[:24]; m = len(K); S = D[K]; zl = np.stack([g.uniform(4.6, 7.9, m), g.uniform(54.05, 55.9, m)], 1); Z = richtung(zl[:, 1], zl[:, 0]); a = mi-6+np.arange(m)*1.15; R0 = aufkugel(S)
    def fall(f): u = np.clip((f-a)/9, 0, 1); p = S+(Z-S)*u[:, None]; p = p/np.linalg.norm(p, axis=1)[:, None]*(1.007+.030*4*u*(1-u)-.030*np.clip((f-a-9)/4, 0, 1))[:, None]; return p, HF*1.1*((f > a) & (f < a+13)), R0+np.stack([-u*5, u*2, 0*u], 1)
    schwarm(figur('orange'), m, fall); ri = vereint([dreh([(.82, 0), (.92, .10), (1, .0)], mat('gischt', '#ffffff', .4, leucht=.35), 40, 'ring', zu=True)], 'ring'); X_ = np.cross(np.tile(n, (m, 1)), Z); X_ /= np.linalg.norm(X_, axis=1)[:, None]; RZ = euler(X_, np.cross(Z, X_), Z)
    def ringe_(f): u = np.clip((f-a-8)/10, 0, 1); return Z*1.0006, np.stack([.003+.013*u, .003+.013*u, .03*(1-u)], 1)*((u > 0) & (u < 1))[:, None], RZ
    schwarm(ri, m, ringe_)
    b = c*1.0; ob = c-n*.01; k0 = A([.7, -4.4, 2.3]); k1 = c*1.40-n*.32+o*.05; k2 = c*1.29-n*.26-o*.03
    kamera([(1, tuple(k0), (0, 0, -.10)), (4, tuple(k0*.95), (0, 0, -.06)), (ze+4, tuple(k1*1.10), tuple(ob)), (mi, tuple(k1), tuple(c-n*.004)), (t.N, tuple(k2), tuple(c+n*.004-o*.012))], 46)
NG = 9000; HG = .066
def lagen():
    """first layer everywhere, second layer on 57 percent of the globe (13.06 against 8.3 billion), standing on the heads of the first"""
    D = fibonacci(NG); c = richtung(12., 48.); k = D @ c; return D, k > np.sort(k)[int(NG*(1-.574))]
def s6(t):
    anfang(); globuslicht(); G_ = globus(); st_ = staender(); dz, mi, zw = t.wort('dreizehn'), t.wort('Milliarden'), t.wort('dreizehn', 1); D, oben_ = lagen(); g = np.random.default_rng(3); c = richtung(51, 10); w = np.arccos(np.clip(D @ c, -1, 1)); a1 = dz-7+w/PI*24+g.uniform(0, 3, NG); D2 = D[oben_]; k = richtung(12., 48.); a2 = zw+2+np.arccos(np.clip(D2 @ k, -1, 1))/1.72*(mi+10-zw)+g.uniform(0, 5, len(D2)); E1, E2 = aufkugel(D, g.uniform(-.5, .5, NG)), aufkugel(D2, g.uniform(-.5, .5, len(D2))); e = gruppe([G_], name='alles')
    def sack(f): u = max(0, f-mi-2); return -.085*(1-math.exp(-u/3.)*math.cos(u*.9)) if u else 0.
    def f1(f): s, z, q = hops(f, a1, 6); h = HG*s; return D*(1.005+z*.10)[:, None]+A([0, 0, sack(f)]), np.stack([h*1.3*(2-q), h*1.3*(2-q), h*q], 1), E1
    def f2(f): u = np.clip((f-a2)/7, 0, 1); s = np.minimum(1, u*2.5); q = 1-.2*np.sin(np.clip((f-a2-7)/5, 0, 1)*PI); h = HG*s; return D2*(1.005+HG*.985+.22*(1-u*u))[:, None]+A([0, 0, sack(f)]), np.stack([h*1.3*(2-q), h*1.3*(2-q), h*q], 1), E2
    schwarm(figur('orange', False), NG, f1); schwarm(figur('hell', False), len(D2), f2)
    def ab(f): e.location = (0, 0, sack(f)); e.rotation_euler = (0, .02*math.sin(max(0, f-mi)*.9)*math.exp(-max(0, f-mi)/8), 0)
    takt(ab); W_ = lambda a, r, z: (r*math.sin(a), -r*math.cos(a), z)
    kamera([(1, W_(.55, 5.0, 1.5), (0, 0, -.06)), (dz+10, W_(.18, 5.25, 1.1), (0, 0, -.08)), (mi, W_(-.30, 5.7, 1.0), (0, 0, -.16)), (t.N, W_(-.50, 5.4, .9), (0, 0, -.16))], 46)
def s7(t):
    anfang(); studio(s=.62, mitte=(0, -.55, .95), key=.60, fuell=.70); nur, ac, me = t.wort('nur'), t.wort('acht'), t.wort('Menschen'); g = np.random.default_rng(4); n = 26000; D = fibonacci(n); HK = .046; k = D[:, 2] > .60; D = D[k & (D[:, 1] < .42)]; m = len(D); print('nah', m)
    ku = kugel(1.0, (0, 0, 0), mat('meer7', '#0f6be0', .25, lack=.8), sub=7); E1 = aufkugel(D, g.uniform(-.6, .6, m)); E2 = aufkugel(D, g.uniform(-.6, .6, m)); ph = g.uniform(0, 6.3, m)
    schwarm(figur('orange', True), m, lambda f: (D*(1.0+.010*np.abs(np.sin(np.clip((f-ac-ph*.6)/8, 0, 1)*PI)))[:, None], HK, E1)); mo = lackholz('orange', FARBE['orange']); p = next(q for q in mo.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value = (*rgb('#ff7a14'), 1); es = p.inputs['Emission Strength']
    for f, v in ((1, 0), (ac-2, 0), (ac+4, .42), (ac+12, .10), (t.N, .12)): es.default_value = v; es.keyframe_insert('default_value', frame=f)
    # second layer: painted, then only glass outlines
    kl = klarglas('figurglas', '#eafaff', .62, .015); x = D[:, 0]; wa = nur-4+(x-x.min())/(np.ptp(x))*9+g.uniform(0, 2, m); hoch = (t.wort('Milliarden')+g.uniform(0, 16, m)); v = g.uniform(.5, 1.2, m); dr = g.normal(0, .05, (m, 3))
    farbig = figur('orange', True, lackholz('hell', FARBE['hell'])); glas = figur('orange', True, kl, augen=False); R_ = 1+HK*.985
    da = D[:, 1] > -.565+.012*np.sin(D[:, 0]*40); schwarm(farbig, m, lambda f: (D*R_, HK*da*(1-ez(f, wa, wa+3))*(f < wa+3), E2))
    def fg(f): s = np.maximum(0, f-hoch)/24; h = .42*v*s*s+.16*v*s; return D*(R_+h)[:, None]+dr*(s*s)[:, None], HK*da*ez(f, wa, wa+3)*(1+.25*np.sin(np.clip((f-wa)/6, 0, 1)*PI)), E2+np.stack([.5*np.sin(ph+s*2)*np.minimum(1, s), .5*np.cos(ph+s*2)*np.minimum(1, s), 0*s], 1)
    schwarm(glas, m, fg); kamera([(1, (.16, -1.22, 1.050), (.02, -.45, .930)), (nur, (.09, -1.20, 1.050), (.0, -.45, .930)), (t.N, (-.10, -1.24, 1.080), (-.01, -.45, .965))], 46)
# ================================================================= last round, stamp, alien
def tasche():
    """tiny pocket turned inside out"""
    m = mat('futter', '#ffffff', .8, relief=.2, korn=60); o = flaeche(lambda u, v: ((.02+.105*math.sin(min(1, v*1.25)*PI/2)*(1-.25*v))*math.cos(2*PI*u), .030*math.sin(2*PI*u)*(1-.35*v)-.03*v,   .03-.21*v), 20, 10, m, 'tasche', True); k = kugel(.072, (0, -.026, -.170), m, (1, .42, .55), 2); return vereint([o, k], 'tasche')
def s10(t):
    anfang(); studio(s=1.9, mitte=(0, -.6, .5), key=.62, fuell=.70); podest(6.0); T = turmteile(); truemmer(T, einsturz(), -200, 2.55, False, 1.15); le, gr, lr = t.wort('letzte'), t.wort('größte'), t.wort('leer')
    h = .19; a = .108; R_ = A([[0, .98, 0]]); B = A([((i-2.5)*.15, .72, 0) for i in range(6)]); G_ = A([((i-5.5)*a, .44-j*.105, 0) for j in range(3) for i in range(12)]); H = A([((i-8.5)*a, .02-j*.105, 0) for j in range(12) for i in range(18)]); g = np.random.default_rng(6); ph = g.uniform(0, 3, 216)
    schwarm(figur('rot'), 1, lambda f: (R_, h*1.35, np.array([[0, .06*math.sin(f*.3), 0]]))); schwarm(figur('blau'), 6, lambda f: (B, h*1.1, np.zeros(6))); schwarm(figur('gelb'), 36, lambda f: (G_, h, np.zeros(36)))
    traur = lambda f: float(ez(f, lr, lr+6))
    def zg(f): u = np.clip((f-le-ph)/11, 0, 1); return .20*4*u*(1-u)+.05*np.sin(np.clip((f-lr-ph*.5)/6, 0, 1)*PI)
    schwarm(figur('gruen'), 216, lambda f: (H+A([0, 0, 1])*zg(f)[:, None], h, np.stack([np.full(216, .16*traur(f)), .04*np.sin(f*.2+ph), 0*ph], 1)))
    for s in (-1, 1):
        def ta(f, s=s): u = np.clip((f-lr-ph*.5)/5, 0, 1); q = np.where(u <= 0, 0, u*(1+.5*np.sin(u*PI))); return H+A([s*.215*h, -.13*h, .36*h])+A([0, 0, 1])*zg(f)[:, None], np.stack([h*1.15*q, h*1.15*q, h*1.15*q], 1), np.stack([0*ph+.05*np.sin(f*.5+ph), 0*ph-s*.55, 0*ph+s*.45], 1)
        schwarm(tasche(), 216, ta)
    we = mat('klammerrot', '#ff1a14', .4, leucht=.7); K = []; x0, x1, y0, y1 = 1.06, 1.06, .115, -1.235
    for s in (-1, 1): Q, _ = rund([(s*.86, y0, .02), (s*x0, y0, .02), (s*x0, y1, .02), (s*.86, y1, .02)], .07); K.append(rohrnetz(Q, .022, we, n=16))
    kl = gruppe(K, (0, (y0+y1)/2, .02), 'klammer'); key(kl, 'scale', [(1, (0, 0, 0)), (gr-3, (0, 0, 0)), (gr-2, (1.35, 1.35, 1)), (gr+5, (1, 1, 1))], 'raus')
    kamera([(1, (.35, -1.7, 1.45), (.0, .75, .12)), (le+3, (.22, -2.35, 2.05), (0, .35, .06)), (gr+1, (.0, -4.8, 4.0), (0, -.27, .0)), (lr-5, (-.03, -4.65, 3.80), (0, -.30, .0)), (lr+5, (-.08, -2.50, .92), (.02, -1.02, .10)), (t.N, (-.12, -2.30, .74), (.02, -1.02, .125))], 48)
def prospekt():
    """flyer without text: colourful pyramid"""
    import cv2; w, h = 1200, 900; im = np.full((h*2, w*2, 3), 255, 'u1'); im[:] = (250, 243, 226)[::-1]; cx = w; F = [('rot', 0, .25), ('blau', .25, .5), ('gelb', .5, .75), ('gruen', .75, 1)]; hx = lambda c: tuple(int(FARBE[c][i:i+2], 16) for i in (5, 3, 1)); y0, y1, b = 170, 1620, 900
    for a in np.linspace(0, 2*PI, 24, endpoint=False): cv2.fillPoly(im, [np.int32([(cx, 820), (cx+3000*math.cos(a), 820+3000*math.sin(a)), (cx+3000*math.cos(a+.13), 820+3000*math.sin(a+.13))])], (170, 222, 255))
    for c, u, v in F: Y0, Y1 = y0+(y1-y0)*u+12, y0+(y1-y0)*v-12; cv2.fillPoly(im, [np.int32([(cx-b*u-5, Y0), (cx+b*u+5, Y0), (cx+b*v, Y1), (cx-b*v, Y1)])], hx(c), cv2.LINE_AA)
    p = os.path.dirname(X.SIM)+'/prospekt.png'; cv2.imwrite(p, cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)); m = mat('prospekt', '#ffffff', .35, lack=.4); nt = m.node_tree; q = next(z for z in nt.nodes if z.type == 'BSDF_PRINCIPLED'); ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = bpy.data.images.load(p); nt.links.new(ti.outputs[0], q.inputs['Base Color']); B, H_ = .30, .225
    o = flaeche(lambda u, v: ((u-.5)*B, (v-.5)*H_, .0022+.007*max(0, u-.8)**2*25*.6), 40, 30, m, 'prospekt'); uv = o.data.uv_layers.new(name='UV')
    for l in o.data.loops: c = o.data.vertices[l.vertex_index].co; uv.data[l.index].uv = (c.x/B+.5, c.y/H_+.5)
    return o
def verbot(r=.086):
    """flat ink print: ring with bar, one surface"""
    import cv2; n = 900; im = np.zeros((n, n), 'u1'); cv2.circle(im, (n//2, n//2), 372, 255, 100, cv2.LINE_AA); cv2.line(im, (n//2-255, n//2-255), (n//2+255, n//2+255), 255, 96, cv2.LINE_AA); g = np.random.default_rng(3); k = cv2.GaussianBlur(g.random((n, n)).astype('f4'), (0, 0), 5); k = (k-k.min())/(k.max()-k.min()); im = (im*np.clip(.84+.9*(k-.25), .5, 1)).astype('u1'); p = os.path.dirname(X.SIM)+'/verbot.png'; cv2.imwrite(p, im)
    m = mat('stempelrot', '#d80812', .6); nt = m.node_tree; q = next(z for z in nt.nodes if z.type == 'BSDF_PRINCIPLED'); ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = bpy.data.images.load(p); ti.image.colorspace_settings.name = 'Non-Color'; nt.links.new(ti.outputs[0], q.inputs['Alpha']); o = kern._mesh('verbot', [(-r, -r, .0034), (r, -r, .0034), (r, r, .0034), (-r, r, .0034)], [(0, 1, 2, 3)], m); uv = o.data.uv_layers.new(name='UV')
    for l, c in zip(o.data.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[l.index].uv = c
    return gruppe([o], name='verbotg')
def weich(P, k):
    from scipy.interpolate import PchipInterpolator; P = A(P); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); t = np.linspace(0, s[-1], 130); return [tuple(q) for q in np.stack([PchipInterpolator(s, P[:, i])(t) for i in (0, 1)], 1)]
def stempel():
    rh = holz('stempel', '#d42a22', '#a81712', 14., (4, 4, 1), .25, .9); o = dreh(weich([(0, .034), (.088, .034), (.094, .040), (.094, .066), (.086, .076), (.050, .088), (.026, .110), (.020, .140), (.026, .165), (.044, .185), (.050, .210), (.044, .234), (.024, .248), (0, .251)], 5), rh, 96, 'stempel'); g = zyl(.090, .020, (0, 0, .024), M('gummi'), kante=.002); r = zyl(.084, .014, (0, 0, .0075), mat('gummirot', '#8e0d10', .5), kante=.001); me = dreh([(.0945, .046), (.0965, .048), (.0965, .058), (.0945, .060)], M('messing'), 96, 'reif'); return gruppe([o, g, r, me], name='stempelg')
def s11(t):
    anfang(); studio(s=.42, mitte=(0, 0, .08), key=.62, fuell=.70); ve = t.wort('verboten')+2; tisch(0., .75, .08, fein=8.); P = gruppe([prospekt()], name='pg')      # the flyer slides in alone, no hand
    V = verbot(); S = stempel(); V.location = (-.012, 0, 0)
    def fn(f):
        u = 1-(1-float(np.clip((f+5)/(ve-2), 0, 1)))**3; st = float(np.clip((f-ve)/7, 0, 1)); P.location = (.34*(1-u), -.08*(1-u), .004*math.sin(st*PI)); P.rotation_euler = (0, 0, -.05-.42*(1-u)+.03*math.sin(st*PI*2)*(1-st))
        a, b = ve-6, ve; w = float(np.clip((f-a)/(b-a), 0, 1))**2; auf_ = float(ez(f, ve+4, ve+11)); S.location = (-.012+.05*auf_, .02*auf_, .0056+.62*(1-w)+.60*auf_+.02*math.sin(f*.3)*(1-w)); S.rotation_euler = (.25*(1-w)-.15*auf_, .12*(1-w)+.2*auf_, 0); q = 1-.10*math.sin(np.clip((f-ve)/4, 0, 1)*PI); S.scale = (2-q, 2-q, q); V.hide_render = False; V.scale = (1, 1, 1) if f >= ve else (.001,)*3
    takt(fn); c = kamera([(1, (-.10, -.60, .64), (.015, -.045, .03)), (ve, (-.05, -.53, .57), (.005, -.035, .035)), (t.N, (0, -.45, .55), (.0, -.04, .01))], 48); g = c
    takt(lambda f: setattr(c, 'delta_location', (0, 0, .018*math.exp(-(f-ve)/2.5)*math.cos((f-ve)*2.6) if f >= ve else 0)))
def ausserirdischer():
    """friendly green comic creature, upper body, .40 high, looks to -y. Returns (group, head group, lids)"""
    ha = mat('alien', '#5fd236', .32, sss=.15, sss_farbe=(.3, 1, .2), sss_r=.02, lack=.6, relief=.10, korn=60, fleck=.25, fleck_farbe='#3fae2a'); du = mat('alien2', '#2f9a2a', .35, lack=.5); hell = mat('alien3', '#c9f59a', .4, lack=.4)
    ko = dreh([(0, 0), (.085, 0), (.098, .02), (.100, .06), (.088, .11), (.060, .15), (.040, .170), (0, .172)], ha, 64, 'leib'); ba = kugel(.075, (0, -.040, .062), hell, (.85, .75, .95)); ar = [schlauch([(s*.045, .0, .128), (s*.125, -.045, .085), (s*.105, -.115, .030), (s*.075, -.150, .022)], .019, ha, [1, .9, .8, .9]) for s in (-1, 1)]; fi = [kugel(.0125, (s*.075+dx, -.176+abs(dx)*.35, .0115), ha, (.9, 1.75, .9), 4) for s in (-1, 1) for dx in (-.019, 0, .019)]+[kugel(.027, (s*.075, -.149, .019), ha, (1.12, .95, .72), 5) for s in (-1, 1)]+[kugel(.0115, (s*.047, -.150, .0110), ha, (1.5, 1.1, .9), 4) for s in (-1, 1)]
    K = [kugel(.112, (0, 0, .085), ha, (1.14, .95, .93), 5)]; au = mat('alienauge', '#07080c', .05, lack=1.); gl = mat('glanz', '#ffffff', .3, leucht=.9); L = []; GL = ausserirdischer.glanz = []
    for s in (-1, 1):
        e = kugel(.044, (s*.050, -.080, .098), au, (.92, .62, 1.18), 5); e.rotation_euler = (.05, s*-.28, s*.38); K.append(e); gk = [kugel(.0085, (0, 0, 0), gl, (1, .5, 1), 3), kugel(.0045, (0, 0, 0), gl, (1, .5, 1), 3)]; gk[0].location = (s*.050+.014, -.1075, .122); gk[1].location = (s*.050-.010, -.110, .083); K += gk; GL += gk
        l = kugel(.0475, (0, 0, 0), ha, (.95, .68, 1.20), 5); l.location = (s*.050, -.080, .098); l.rotation_euler = (.05, s*-.28, s*.38); L.append(l); K.append(l)
        K.append(schlauch([(s*.045, 0, .175), (s*.060, .004, .225), (s*.088, -.004, .262)], .0065, ha)); K.append(kugel(.019, (s*.090, -.005, .270), mat('kugelgelb', '#ffd21f', .2, lack=.8, leucht=.25), sub=4)); K.append(kugel(.012, (s*.092, -.066, .045), mat('wange', '#ff8f7a', .5), (1.2, .4, .8), 3))
    K.append(schlauch([(-.028, -.0985, .036), (-.012, -.104, .028), (.012, -.104, .028), (.028, -.0985, .036)], .0035, du)); K += [kugel(.0045, (s*.0, -.105, .062), du, sub=2) for s in (1,)]
    kg = gruppe(K, (0, 0, 0), 'alienkopf'); g = gruppe([ko, ba]+ar+fi, name='alien'); kg.parent = g; kg.location = (0, -.005, .165); return g, kg, L
def s12(t):
    anfang(); studio(s=1.0, mitte=(0, .1, 1.45), key=.55, fuell=.62); tisch(r=.92, y=-.32); au, se = t.wort('Außerirdische'), t.wort('sechs'); import motion as Mo; zwinkern(Mo, 900, 901); h, Mo, e = viktor(t, se, None)
    with Mo.batch(h):
        Mo.set_pose(h, 'haende_tisch', 0, table=TZ, lean=17, **auflage()); Mo.set_pose(h, 'haende_tisch', se-8, blend=8, table=TZ, lean=19, **auflage()); Mo.set_pose(h, 'haende_tisch', se+12, blend=9, table=TZ, lean=15, **auflage()); Mo.look(h, (.36, -.10, TZ+.25), 0, head=.8); Mo.look(h, (0, -.35, TZ), se-8, head=.25); Mo.look(h, (0, -2.2, 1.52), se+10, head=.5); Mo.emotion(h, 'schmunzelt', 0, 1.2); Mo.emotion(h, 'grinst', se-6)
    gesichtslicht((e[0], e[1]-.12, e[2]-.06), .42); g, kg, L = ausserirdischer(); al = A([.500, -.150, TZ]); g.scale = (1.12,)*3
    def fn(f):
        z = .018*abs(math.sin(f*.22)); g.location = al+A([0, 0, 0]); g.rotation_euler = (0, 0, -.50); k = float(ez(f, au, au+7)); kg.rotation_euler = (.10*math.sin(f*.15), .42*k+.04*math.sin(f*.3), -.35*math.sin(ez(f, 1, 12)*PI)-.30*k); b = max(math.sin(np.clip((f-q)/6, 0, 1)*PI) for q in (4, au+3, au+13))
        for q in ausserirdischer.glanz: q.scale = (float(np.clip(1-3*b, .001, 1)),)*3      # no highlight on a closed lid
        for l in L: l.location.z = .098+.044*(1-b); l.location.y = -.080+.036*(1-b); l.scale = (.95*(.45+.55*b), .68*(.35+.65*b), 1.20*(.25+.75*b))
    takt(fn); sechs(se); roter(lambda f: ([ROT+A([0, 0, .012*abs(math.sin(f*.3))])], HT*1.06, [.45*(1-ez(f, se-6, se))]))
    kamera([(1, (.175, -1.12, 1.42), (.500, -.15, 1.235)), (t.wort('jetzt'), (.205, -1.16, 1.43), (.490, -.15, 1.235)), (au+10, (.14, -1.38, 1.46), (.335, -.1, 1.208)), (se-1, (.05, -1.60, 1.50), (.02, 0, 1.210)), (t.N, *KS1)], 50)
