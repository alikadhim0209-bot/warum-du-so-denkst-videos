"""Warum Muenzen Rillen am Rand haben. All models in cm (1 unit = 10 mm); scenes with hands are in metres, models hang in a group scaled .01.
Coin = closed relief mesh (invented design), axis +z, origin in the middle."""
from kern import *
import kern, bpy, bmesh, math, random
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
import cv2
pi = math.pi; R0, H0 = 1.5, .30; NR = 100                 # old silver coin 30 x 3 mm, hundred ridges
def jedes(fn): fn(1); bpy.app.handlers.frame_change_pre.append(lambda s, *a: fn(s.frame_current))
def bahn(P, art='weich'):
    def f(x):
        if x <= P[0][0]: return P[0][1]
        for (a, u), (b, v) in zip(P, P[1:]):
            if x <= b: t = (x-a)/(b-a); return u+(v-u)*(t if art == 'linear' else t*t*(3-2*t))
        return P[-1][1]
    return f
# ================================================================= meshes
def netz(name, V, Q, m=None, attr=None, glatt=True, mi=None, tri=None):
    """fast mesh from arrays: V (n, 3), Q (k, 4), tri (k, 3)"""
    V = np.asarray(V, 'f4'); Q = np.asarray(Q, 'i4').reshape(-1, 4); T = np.asarray(tri if tri is not None else [], 'i4').reshape(-1, 3); me = bpy.data.meshes.new(name); nl = Q.size+T.size; nf = len(Q)+len(T)
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(nl); me.loops.foreach_set('vertex_index', np.concatenate([Q.ravel(), T.ravel()])); me.polygons.add(nf); me.polygons.foreach_set('loop_start', np.concatenate([np.arange(len(Q))*4, Q.size+np.arange(len(T))*3]).astype('i4'))
    if mi is not None: me.polygons.foreach_set('material_index', np.asarray(mi, 'i4'))
    me.polygons.foreach_set('use_smooth', [bool(glatt)]*nf); me.update(calc_edges=True); me.validate()
    for k, a in (attr or {}).items(): me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(a, 'f4').ravel())
    for q in (m if isinstance(m, (list, tuple)) else [m]):
        if q is not None: me.materials.append(M(q) if isinstance(q, str) else q)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def kanten(o, w=34): e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(w); return o
def leer(loc=(0, 0, 0), rot=(0, 0, 0), kinder=(), name='g', skala=1.):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.rotation_euler = rot; e.scale = (skala,)*3
    for o in kinder: o.parent = e
    return e
def weg(*o):
    for q in o: bpy.data.objects.remove(q)
def minus(o, w, m=None):               # fast exact cut for the dense coin meshes
    b = o.modifiers.new('schnitt', 'BOOLEAN'); b.object = w; b.operation = 'DIFFERENCE'; b.solver = 'MANIFOLD'; b.material_mode = 'TRANSFER'; w.hide_render = True; w.visible_camera = False; return b
def klotz(gr, loc, m, name='klotz'): return box(gr, loc, m, r=0, name=name)
# ================================================================= coin designs (height maps 0..1, square, invented)
_H = {}
def _fett(m, r):                       # flat mask -> rounded, inflated relief
    d = cv2.distanceTransform((m > 127).astype('u1'), cv2.DIST_L2, 5); return np.sin(np.clip(d/r, 0, 1)*pi/2)
def bild_krone(S=1400):                # crown, branches, ring of pearls
    if 'krone' in _H: return _H['krone']
    c = S/2; u = S/2; I = Image.new('L', (S, S)); d = ImageDraw.Draw(I); P = lambda x, y: (c+x*u, c-y*u); k = lambda x, y, r: d.ellipse((*P(x-r, y+r), *P(x+r, y-r)), fill=255)
    zack = [(-.42, -.20)]; Z = [(-.52, .22), (-.27, .34), (0, .42), (.27, .34), (.52, .22)]; T = [(-.36, .02), (-.13, .06), (.13, .06), (.36, .02)]
    for i, z in enumerate(Z): zack.append(z); zack += [T[i]] if i < 4 else []
    d.polygon([P(*q) for q in zack+[(.42, -.20)]], fill=255); band = Image.new('L', (S, S)); e = ImageDraw.Draw(band); e.rounded_rectangle((*P(-.46, -.17), *P(.46, -.33)), 18, fill=255)
    for x, y in Z: k(x, y+.05, .062)
    A = _fett(np.array(I), .035*S/2)*.62; B = _fett(np.array(band), .03*S/2)*.85; h = np.maximum(A, B); st = Image.new('L', (S, S)); e = ImageDraw.Draw(st)
    for i, x in enumerate((-.33, -.165, 0, .165, .33)):
        q = .045; e.polygon([P(x-q, -.25), P(x, -.25+q), P(x+q, -.25), P(x, -.25-q)], fill=255) if i % 2 == 0 else e.ellipse((*P(x-.036, -.214), *P(x+.036, -.286)), fill=255)
    h = np.maximum(h, (h > .2)*.85+_fett(np.array(st), .02*S/2)*.3*(np.array(st) > 0)); L = Image.new('L', (S, S)); e = ImageDraw.Draw(L)
    for s in (-1, 1):                  # two branches with leaves
        for a in np.linspace(-82, 28, 12):
            r = .66; w = math.radians(a); x, y = r*math.cos(w), r*math.sin(w)
            for dr, da in ((.055, 34), (-.055, -34)):
                t = w+pi/2; ax = np.array([math.cos(t-math.radians(da)), math.sin(t-math.radians(da))]); n = np.array([-ax[1], ax[0]]); m = np.array([x, y])+dr*np.array([math.cos(w), math.sin(w)])+ax*.05
                e.polygon([P(s*(m+ax*.075*math.cos(q)+n*.026*math.sin(q))[0], (m+ax*.075*math.cos(q)+n*.026*math.sin(q))[1]) for q in np.linspace(0, 2*pi, 20)], fill=255)
        e.line([P(s*.66*math.cos(q), .66*math.sin(q)) for q in np.radians(np.linspace(-84, 34, 40))], fill=255, width=9)
    h = np.maximum(h, _fett(np.array(L), .018*S/2)*.55); D = Image.new('L', (S, S)); e = ImageDraw.Draw(D)
    for a in np.linspace(0, 2*pi, 64, endpoint=False): x, y = .855*math.cos(a), .855*math.sin(a); e.ellipse((*P(x-.026, y+.026), *P(x+.026, y-.026)), fill=255)
    h = np.maximum(h, _fett(np.array(D), .024*S/2)*.6); yy, xx = np.mgrid[:S, :S]; r = np.hypot(xx-c, yy-c)/u; h = np.maximum(h, np.clip((r-.915)/.03, 0, 1)*.85)
    _H['krone'] = cv2.GaussianBlur(h.astype('f4'), (0, 0), 1.6); return _H['krone']
def bild_wert(t, S=1100):              # large numeral, fine rays, raised rim
    if t in _H: return _H[t]
    c = S/2; u = S/2; F = lambda g: ImageFont.truetype(ROOT+'/assets/fonts/Montserrat-900.ttf', int(g*u)); I = Image.new('L', (S, S)); d = ImageDraw.Draw(I); d.text((c, c+.02*u), t, 255, F(1.02 if len(t) == 1 else .86), 'mm'); h = _fett(np.array(I), .05*u)*.9
    yy, xx = np.mgrid[:S, :S]; x, y = (xx-c)/u, (yy-c)/u; r = np.hypot(x, y); st = np.clip(np.sin(np.arctan2(y, x)*48), 0, 1)*np.clip((r-.70)/.02, 0, 1)*np.clip((.85-r)/.02, 0, 1); h = np.maximum(h, st*.35); h = np.maximum(h, np.clip((r-.90)/.03, 0, 1)*.95)
    _H[t] = cv2.GaussianBlur(h.astype('f4'), (0, 0), 1.4); return _H[t]
# ================================================================= edges: depth 0..1 over the angle a (and height v 0..1)
def rillen(n, runde=.75): return lambda a, v: np.clip(.5-.5*np.cos(a*n), 0, 1)**runde
def ohne(f, a0, a1):                   # bald part between two angles
    def g(a, v): x = (a-a0) % (2*pi); return np.where(x < (a1-a0), .92, f(a, v))
    return g
def rand_euro(t):
    if t == '1': return lambda a, v: rillen(165)(a, v)*(((a/(2*pi)*3) % 1) > .42)
    if t in ('50', '10'): return lambda a, v: np.clip((np.cos(a*(44 if t == '50' else 36))-.15)*2.2, 0, 1)
    if t == '20': return lambda a, v: np.exp(-(((a/(2*pi)*7) % 1-.5)/.035)**4)
    S = (2600, 90); I = Image.new('L', S); d = ImageDraw.Draw(I); f = ImageFont.truetype(ROOT+'/assets/fonts/Montserrat-800.ttf', 62)
    for i in range(4): d.text((S[0]*(i+.5)/4, 45), 'ZWEI EURO', 255, f, 'mm')
    B = cv2.GaussianBlur(np.array(I).astype('f4')/255, (0, 0), 1.2)
    return lambda a, v: np.maximum(rillen(200)(a, v)*.55, 1.3*B[np.clip(((1-v)*89), 0, 89).astype(int), ((a/(2*pi)) % 1*(S[0]-1)).astype(int)])
# ================================================================= materials
def _p(m): return next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
def praege(name, hell, dunkel, rau=.24, frisch=None):
    """struck metal: dark patina in the recesses (attribute pat), hairline scratches, soft dents"""
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes.new; L = nt.links.new; p = _p(m); at = n('ShaderNodeAttribute'); at.attribute_name = 'pat'; tc = n('ShaderNodeTexCoord'); nz = n('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], nz.inputs['Vector'])
    ma = n('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = .30; ma.inputs[2].default_value = -.15; L(nz.outputs[0], ma.inputs[0]); ad = n('ShaderNodeMath'); ad.use_clamp = True; L(ma.outputs[0], ad.inputs[0]); L(at.outputs['Fac'], ad.inputs[1]); mx = n('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb(hell), 1); mx.inputs[7].default_value = (*rgb(dunkel), 1); L(ad.outputs[0], mx.inputs[0]); L(mx.outputs[2], p.inputs['Base Color'])
    p.inputs['Metallic'].default_value = 1; mr = n('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rau; mr.inputs['To Max'].default_value = min(.8, rau+.3); L(ad.outputs[0], mr.inputs[0]); L(mr.outputs[0], p.inputs['Roughness'])
    mp = n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3, 60, 60); mp.inputs['Rotation'].default_value = (0, 0, .5); s2 = n('ShaderNodeTexNoise'); s2.inputs['Scale'].default_value = 1.5; s2.inputs['Detail'].default_value = 3; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], s2.inputs['Vector']); b = n('ShaderNodeBump'); b.inputs['Strength'].default_value = .10; b.inputs['Distance'].default_value = .01; L(s2.outputs[0], b.inputs['Height'])
    b2 = n('ShaderNodeBump'); b2.inputs['Strength'].default_value = .22; b2.inputs['Distance'].default_value = .02; L(nz.outputs[0], b2.inputs['Height']); L(b.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], p.inputs['Normal']); kern._M[name] = m; return m
def gestreckt(name, farbe, rau, metall, sk, **k):    # brushed / filed metal
    neu = name not in kern._M; m = mat(name, farbe, rau, metall, **k)
    if neu:
        nt = m.node_tree; nz = next(q for q in nt.nodes if q.type == 'TEX_NOISE'); src = nz.inputs['Vector'].links[0].from_socket; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = sk; nt.links.new(src, mp.inputs[0])
        for q in nt.nodes:
            if q.type == 'TEX_NOISE': nt.links.new(mp.outputs[0], q.inputs['Vector'])
    return m
def SILBER(): return praege('silber', '#e6e9ec', '#4b4a4c', .23)
def GOLD(): return praege('gold', '#ffc23d', '#8a4a10', .2)
def FRISCH(): return gestreckt('frisch', '#f7f9fc', .30, .85, (.12, 3, 1), relief=.35, korn=16)
def euromat(a): return dict(g=praege('nordisch', '#e9b93f', '#7c5414', .27), s=praege('kupfernickel', '#cfd3d8', '#585c63', .26), m=praege('messing', '#e6c065', '#7a5a20', .26))[a]
def EISEN():
    if 'eisen' in kern._M: return kern._M['eisen']
    m = praege('eisen', '#c9ccd2', '#2c2a2b', .30); return m
def HOLZ(): return gestreckt('griffholz', '#a9642f', .42, 0, (6, 6, .7), relief=.25, korn=3, fleck=.75, fleck_farbe='#6b3614', lack=.35)
# ================================================================= the coin
def _probe(B, x, y):                   # bilinear sample of map B at x, y in -1..1
    S = B.shape[0]; return cv2.remap(B, ((x+1)*.5*(S-1)).astype('f4'), ((1-y)*.5*(S-1)).astype('f4'), cv2.INTER_LINEAR)
def muenze(R=R0, H=H0, kante=None, tiefe=.032, motiv='krone', relief=.036, unrund=.010, n=1200, nr=170, m=None, kern_r=0, m2=None, seed=1, form='formrand', alt=True, ne=8, basis=None):
    """closed coin. kante = depth function of the edge. basis = second edge function: gives the shape key 'rillen' from basis to kante. kern_r: inner metal m2 up to this radius"""
    B = bild_krone() if motiv == 'krone' else bild_wert(motiv); K = np.clip((cv2.GaussianBlur(B, (0, 0), 14)-B)*2.6+.34*(1-B)*(1 if alt else .3), 0, 1).astype('f4'); rg = np.random.default_rng(seed); a = np.linspace(0, 2*pi, n, endpoint=False)
    U = 1+unrund*(.6*np.sin(2*a+rg.random()*6)+.35*np.sin(3*a+rg.random()*6)+.25*np.sin(5*a+rg.random()*6)); f = .022*H/.3+.012; h = H/2; rr = np.linspace(0, 1, nr+1)[1:]; ri = R-f*1.25
    X = np.cos(a)[None]*rr[:, None]*ri/R; Y = np.sin(a)[None]*rr[:, None]*ri/R; z = _probe(B, X, Y)-1; k = _probe(K, X, Y); dell = np.zeros_like(z)
    if alt:
        for _ in range(16): w, q, s = rg.uniform(0, 2*pi), rg.uniform(.2, .98), rg.uniform(.012, .05); dell -= rg.uniform(.04, .16)*np.exp(-((X-q*math.cos(w))**2+(Y-q*math.sin(w))**2)/s**2)
    z = z*relief+dell*relief*1.2; v = np.linspace(0, 1, ne); E0 = [(1-.5*(1-math.cos(q)), math.sin(q)) for q in np.linspace(0, pi/2, 5)[1:]]
    def aufbau(kf):
        Ri = []; xy = lambda r: (np.cos(a)*r*U, np.sin(a)*r*U)
        for i, r in enumerate(rr): x, y = xy(r*ri); Ri.append((x, y, h+z[i], k[i]))
        def rand(vv, zug, zz):
            t = kf(a, np.full(n, vv)) if kf else 0*a; x, y = xy(R-f*1.25*(1-zug)-tiefe*t*zug**2); return (x, y, 0*a+zz, np.clip(.10+.55*t*zug, 0, 1) if kf else 0*a+.16)
        for q in (.5, .85): Ri.append(rand(1, q, h-f*(1-math.sqrt(1-q*q))-relief*.15))
        for vv in v[::-1]: Ri.append(rand(vv, 1., -h+f+vv*(H-2*f)))
        for q in (.85, .5): Ri.append(rand(0, q, -h+f*(1-math.sqrt(1-q*q))+relief*.15))
        for i in range(len(rr)-1, -1, -1): x, y = xy(rr[i]*ri); Ri.append((x, y, -h-z[i], k[i]))
        return Ri
    Ri = aufbau(basis if basis else kante); V = np.concatenate([np.stack([q[0], q[1], q[2]+0*a], 1) for q in Ri]+[[[0, 0, h+z[0].mean()], [0, 0, -h-z[0].mean()]]]); pat = np.concatenate([q[3]+0*a for q in Ri]+[[.2, .2]]); m_ = len(Ri); i = np.arange(n); j = (i+1) % n; Q = np.concatenate([np.stack([r*n+i, (r+1)*n+i, (r+1)*n+j, r*n+j], 1) for r in range(m_-1)]); T = np.concatenate([np.stack([0*i+m_*n, i, j], 1), np.stack([0*i+m_*n+1, (m_-1)*n+j, (m_-1)*n+i], 1)]); mi = None
    if kern_r: innen = np.concatenate([np.full(n, (r < nr*kern_r) or (m_-2-r < nr*kern_r)) for r in range(m_-1)]); mi = np.concatenate([innen*1, np.ones(2*n)])
    o = netz('muenze', V, Q, [m or SILBER()]+([m2] if m2 else []), dict(pat=pat), mi=mi, tri=T)
    if basis is not None:
        W = np.concatenate([np.stack([q[0], q[1], q[2]+0*a], 1) for q in aufbau(kante)]+[V[-2:]]); o.shape_key_add(name='Basis'); s = o.shape_key_add(name='rillen'); s.data.foreach_set('co', W.astype('f4').ravel())
    return o
def euro(t, fein=1., **k):             # simplified euro coins, sizes in cm
    D, H = {'2': (2.575, .22), '1': (2.325, .233), '50': (2.425, .238), '20': (2.225, .214), '10': (1.975, .193)}[t]; mm = dict(m=euromat('g')) if t in ('50', '20', '10') else dict(m=euromat('m'), m2=euromat('s'), kern_r=.70) if t == '1' else dict(m=euromat('s'), m2=euromat('m'), kern_r=.72)
    return muenze(**{**dict(R=D/2, H=H, kante=rand_euro(t), tiefe=dict([('2', .014), ('1', .018), ('50', .035), ('10', .032), ('20', .05)])[t], motiv=t, relief=.014, unrund=0, n=int(1320*fein), nr=int(120*fein), alt=False, ne=30 if t == '2' and fein > .9 else 5), **mm, **k})
def befeilt(o, d, R=R0, winkel=90., H=1.2, m=None):   # cutter that has filed the edge flat by the depth d at the angle `winkel` (child of the coin)
    w = klotz((R*2.4, R*2, H), (0, 0, 0), m or FRISCH(), 'feilfläche'); a = math.radians(winkel); w.parent = o; w.rotation_euler = (0, 0, a-pi/2); w['a'] = a; w['R'] = R; minus(o, w); kanten(o, 40); tiefe_(w, d); return w
def tiefe_(w, d): r = w['R']*2-d; w.location = (r*math.cos(w['a']), r*math.sin(w['a']), 0)
# ================================================================= the file: blade along x (tip at -x), teeth on both flat sides
def zahnrelief(x, y, s=.115, w=25., kreuz=True):
    t = math.tan(math.radians(w)); p = ((x+y*t)/s) % 1; z = np.where(p < .82, p/.82, (1-p)/.18)       # slow rise, steep front
    if kreuz: q = ((x-y*math.tan(math.radians(42)))/(s*1.15)) % 1; z = z*(1-.55*np.clip(1-np.abs(q-.5)/.22, 0, 1))
    return z
def feile(L=15., B=1.5, D=.40, tz=.032, s=.115, griff=True, nx=1700, ny=84):
    """origin in the middle of the blade"""
    x = np.linspace(-L/2, L/2, nx); u = np.linspace(-1, 1, ny); zu = 1-.30*np.clip((-x-L*.18)/(L*.32), 0, 1)**1.6; X = np.repeat(x[:, None], ny, 1); Y = u[None]*B/2*zu[:, None]; an = np.clip((L/2-.7-X)/.25, 0, 1)*np.clip((1-np.abs(u))[None]/.05, 0, 1); z = zahnrelief(X, Y, s)*an; rg = np.random.default_rng(3); g = cv2.GaussianBlur(rg.random((nx//4, ny//4)).astype('f4'), (0, 0), 3); g = cv2.resize((g-g.min())/(np.ptp(g)+1e-6), (ny, nx)); z = z*(.72+.4*g); pat = np.clip(.95-1.05*z+.25*(g-.5), 0, 1); d = D/2*(1-.16*np.clip((-X-L*.2)/(L*.3), 0, 1)); kr = .055*np.clip(1-(1-np.abs(u))/.05, 0, 1)[None]**2
    O = np.stack([X, Y, d+z*tz-kr], 2); Un = np.stack([X, Y, -(d+z*tz-kr)], 2); V = np.concatenate([O.reshape(-1, 3), Un.reshape(-1, 3)]); k = nx*ny; i, j = np.meshgrid(np.arange(nx-1), np.arange(ny-1), indexing='ij'); a = (i*ny+j).ravel(); Q = [np.stack([a, a+ny, a+ny+1, a+1], 1), np.stack([k+a, k+a+1, k+a+ny+1, k+a+ny], 1)]; e = np.arange(nx-1)*ny; Q += [np.stack([e, k+e, k+e+ny, e+ny], 1), np.stack([e+ny-1, e+2*ny-1, k+e+2*ny-1, k+e+ny-1], 1)]; e = np.arange(ny-1); l = (nx-1)*ny; Q += [np.stack([e, e+1, k+e+1, k+e], 1), np.stack([l+e, k+l+e, k+l+e+1, l+e+1], 1)]
    o = netz('feile', V, np.concatenate(Q), EISEN(), dict(pat=np.concatenate([pat.ravel()]*2))); kanten(o, 30); T = [o]
    if griff:
        x0 = L/2; tang = strecke([(x0-.3, .62, .17), (x0+.5, .32, .15), (x0+1.5, .22, .13)], EISEN()); T.append(tang)
        T.append(dreh([(0, 0), (.42, 0), (.46, .05), (.46, .78), (.50, .84), (0, .84)], 'messing', 64, 'zwinge', (x0+.95, 0, 0), 'x')); T.append(dreh([(0, 0), (.50, 0), (.60, .15), (.62, .4), (.52, .9), (.50, 1.2), (.66, 2.4), (.80, 4.2), (.84, 5.6), (.76, 6.8), (.52, 7.6), (.2, 7.85), (0, 7.9)], HOLZ(), 72, 'griff', (x0+1.76, 0, 0), 'x'))
    return leer(kinder=T, name='feile'), T
def strecke(P, m):                     # flat bar through (x, half width, half thickness)
    V = []; F = []
    for x, b, d in P: V += [(x, -b, -d), (x, b, -d), (x, b, d), (x, -b, d)]
    for i in range(len(P)-1): F += [(i*4+j, i*4+(j+1) % 4, i*4+4+(j+1) % 4, i*4+4+j) for j in range(4)]
    o = netz('angel', V, F+[(0, 3, 2, 1), tuple(len(V)-4+j for j in range(4))], m, dict(pat=np.full(len(V), .55))); return fase(o, .03)
# ================================================================= shavings
def spanform(w=2.2, r0=.05, r1=.13, b=.07, d=.006, zug=.05, n=70, seed=1, V_only=False, bis=1.):
    """curled ribbon: w turns, radius r0 -> r1, width b, pitch zug. bis = grown part"""
    rg = np.random.default_rng(seed); t = np.linspace(0, bis, n); a = t*w*2*pi; r = r0+(r1-r0)*t+.006*np.sin(a*2.7+rg.random()*6); c = np.stack([r*np.cos(a), r*np.sin(a)], 1); q = c/np.linalg.norm(c, axis=1)[:, None]; bb = b*(1-.55*np.clip((t-.8)/.2, 0, 1))*(1+.16*np.sin(a*5+rg.random()*6)+.10*np.sin(a*13)); m = zug*a/(2*pi); K = 5; V = []
    for s in (1, -1):
        for u in np.linspace(-1, 1, K): V.append(np.stack([c[:, 0]+q[:, 0]*(s*d/2+.10*b*(1-u*u)), c[:, 1]+q[:, 1]*(s*d/2+.10*b*(1-u*u)), m+u*bb/2], 1))
    V = np.stack(V, 1); ring = list(range(K))+list(range(2*K-1, K-1, -1)); V = V[:, ring].reshape(-1, 3)
    if V_only: return V
    k = 2*K; i = np.arange(n-1)[:, None]*k; j = np.arange(k)[None]; Q = np.stack([i+j, i+(j+1) % k, i+k+(j+1) % k, i+k+j], 2).reshape(-1, 4); return V, Q
def spanmat(): return mat('span', '#f4f6f9', .22, .92, relief=.12, korn=30)
def spannetze(k=1., n=10, m=None):     # prototypes, centred
    rg = random.Random(5); L = []
    for i in range(n):
        V, Q = spanform(rg.uniform(.7, 2.6), .025*k, rg.uniform(.05, .10)*k, rg.uniform(.035, .075)*k, .005*k, rg.uniform(.0, .06)*k, 46, i); V = V-V.mean(0); o = netz(f'span{i}', V, Q, m or spanmat()); L.append(o.data); bpy.data.objects.remove(o)
    return L
def haufen(N, loc, r=.8, h=.35, k=1., seed=2, eltern=None, m=None):      # heap of shavings on z = loc.z
    rg = random.Random(seed); P = spannetze(k, m=m); O = []
    for i in range(N):
        q = r*math.sqrt(rg.random())*rg.uniform(.6, 1); a = rg.uniform(0, 2*pi); o = bpy.data.objects.new('sp', rg.choice(P)); bpy.context.scene.collection.objects.link(o); top = h*max(0, 1-(q/r)**1.4); o.location = (loc[0]+q*math.cos(a), loc[1]+q*math.sin(a), loc[2]+.04*k+top*rg.uniform(.55, 1)); o.rotation_euler = [rg.uniform(0, 6.3) for _ in range(3)]; s = rg.uniform(.7, 1.25); o.scale = (s,)*3; o.parent = eltern; O.append(o)
    return O
def riesel(quelle, f0, f1, N, boden, k=1., g=.045, streu=.35, v0=(0, 0, .02), seed=4, eltern=None, takt=None, m=None):
    """falling shavings: quelle(f) -> point, boden(x, y) -> height, g = cm per frame^2. takt(f) -> 0..1 how busy"""
    rg = random.Random(seed); P = spannetze(k, m=m); O = []; F = list(range(int(f0), int(f1)+1)); W = [max(.0, takt(f)) if takt else 1. for f in F]
    for i in range(N):
        f = rg.choices(F, W)[0] if sum(W) else F[0]; p = Vector(quelle(f)); v = Vector((rg.uniform(-1, 1)*streu*.08+v0[0], rg.uniform(-1, 1)*streu*.08+v0[1], v0[2]*rg.uniform(.2, 1.6))); o = bpy.data.objects.new('riesel', rg.choice(P)); bpy.context.scene.collection.objects.link(o); o.parent = eltern; O.append(o); r = Vector([rg.uniform(0, 6.3) for _ in range(3)]); w = Vector([rg.uniform(-.35, .35) for _ in range(3)]); s = rg.uniform(.6, 1.2); o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=f-1); o.scale = (s,)*3; o.keyframe_insert('scale', frame=f); h = f
        for _ in range(200):
            o.location = p; o.rotation_euler = r; o.keyframe_insert('location', frame=h); o.keyframe_insert('rotation_euler', frame=h); b = boden(p.x, p.y)+.04*k
            if p.z <= b+1e-6 and v.z <= 0: break
            v.z -= g; p = p+v; r = r+w; h += 1
            if p.z < b: p.z = b
        for c in kurven(o):
            for q in c.keyframe_points: q.interpolation = 'CONSTANT' if c.data_path == 'scale' else 'LINEAR'
    return O
# ================================================================= table
def tisch(z=0., x=40, y=26, m=None, y0=6., bretter=4, k=1., farbe='#8a5a36'):
    import props as p; m = m or p.texmat('tisch', 'walnut_col.jpg', 'walnut_nor.jpg', 16*k, None, (.34, .6), .9, 1.05, 1.5, 1.1, .12); O = []; rg = random.Random(3)
    for i in range(bretter):
        b = y/bretter; o = box((x, b-.05*k, 1.6*k), (0, y0-y/2+(i+.5)*b, z-.8*k), m, r=.09*k, name='brett'); u = o.data.uv_layers.new(name='UVMap'); dx, dy = rg.uniform(0, 9), rg.uniform(0, 9)
        for l in o.data.loops: v = o.data.vertices[l.vertex_index].co; u.data[l.index].uv = (v.x+dx, v.y+v.z+dy)
        O.append(o)
    return O
