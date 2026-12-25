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
    zack = [(-.37, -.18)]; Z = [(-.44, .20), (-.235, .32), (0, .40), (.235, .32), (.44, .20)]; T = [(-.31, .02), (-.115, .06), (.115, .06), (.31, .02)]
    for i, z in enumerate(Z): zack.append(z); zack += [T[i]] if i < 4 else []
    d.polygon([P(*q) for q in zack+[(.37, -.18)]], fill=255); band = Image.new('L', (S, S)); e = ImageDraw.Draw(band); e.rounded_rectangle((*P(-.41, -.15), *P(.41, -.31)), 18, fill=255)
    for x, y in Z: k(x, y+.05, .062)
    A = _fett(np.array(I), .035*S/2)*.62; B = _fett(np.array(band), .03*S/2)*.85; h = np.maximum(A, B); st = Image.new('L', (S, S)); e = ImageDraw.Draw(st)
    for i, x in enumerate((-.29, -.145, 0, .145, .29)):
        q = .045; e.polygon([P(x-q, -.23), P(x, -.23+q), P(x+q, -.23), P(x, -.23-q)], fill=255) if i % 2 == 0 else e.ellipse((*P(x-.036, -.196), *P(x+.036, -.264)), fill=255)
    h = np.maximum(h, (h > .2)*.85+_fett(np.array(st), .02*S/2)*.3*(np.array(st) > 0)); L = Image.new('L', (S, S)); e = ImageDraw.Draw(L)
    for s in (-1, 1):                  # two branches with leaves
        for a in np.linspace(-80, 26, 13):
            r = .70; w = math.radians(a); x, y = r*math.cos(w), r*math.sin(w)
            for dr, da in ((.045, 30), (-.045, -30)):
                t = w+pi/2; ax = np.array([math.cos(t-math.radians(da)), math.sin(t-math.radians(da))]); n = np.array([-ax[1], ax[0]]); m = np.array([x, y])+dr*np.array([math.cos(w), math.sin(w)])+ax*.05
                e.polygon([P(s*(m+ax*.075*math.cos(q)+n*.026*math.sin(q))[0], (m+ax*.075*math.cos(q)+n*.026*math.sin(q))[1]) for q in np.linspace(0, 2*pi, 20)], fill=255)
        e.line([P(s*.70*math.cos(q), .70*math.sin(q)) for q in np.radians(np.linspace(-84, 34, 40))], fill=255, width=9)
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
def SILBER(): return praege('silber', '#f6f8fb', '#5a5a60', .24)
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
def befeilt(o, d, R=R0, winkel=90., H=1.2, m=None, kipp=0.):   # cutter that has filed the edge flat by the depth d at the angle `winkel` (child of the coin)
    w = klotz((R*2.4, R*2, H), (0, 0, 0), m or FRISCH(), 'feilfläche'); a = math.radians(winkel); w.parent = o; w.rotation_euler = (kipp, 0, a-pi/2); w['a'] = a; w['k'] = kipp; w['R'] = R; minus(o, w); kanten(o, 40); tiefe_(w, d); return w
def backen(o, *w): bpy.context.view_layer.update(); q = mesh(o); weg(*w); return q       # static cuts become a plain mesh: ten times faster per frame
def tiefe_(w, d): r = w['R']*2-d; w.location = (r*math.cos(w['a'])*math.cos(w['k']), r*math.sin(w['a'])*math.cos(w['k']), r*math.sin(w['k']))
def stufen(o, w, D, fn, N):            # filing in steps: one plain mesh per depth, shown when fn(frame) has reached it. Returns the empty that carries them
    L = []; bpy.context.view_layer.update()
    for d in D:
        tiefe_(w, d); bpy.context.view_layer.update(); g = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(g)); q = bpy.data.objects.new('muenze_stufe', me); bpy.context.scene.collection.objects.link(q); L.append(q)
    weg(o, w); vor = None
    for f in range(1, N+1):
        i = int(np.argmin([abs(d-fn(f)) for d in D]))
        if i != vor:
            for j, q in enumerate(L): q.hide_render = j != i; q.keyframe_insert('hide_render', frame=f)
        vor = i
    return leer(kinder=L, name='muenze')
def klein(k=.01):                      # scenes in metres: bump heights are world lengths
    for m in kern._M.values():
        for q in m.node_tree.nodes:
            if q.type == 'BUMP': q.inputs['Distance'].default_value *= k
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
# ================================================================= helpers for the shots
SP = '/tmp'
def sprung(cam, f, N, a0, a1, z0, z1=None, lens=None):      # hard cut inside a shot at frame f, then a push until N
    z = cam.constraints[0].target; ln = lens or cam.data.lens
    for o, was, v0, v1 in ((cam, 'location', a0, a1), (z, 'location', z0, z1 or z0), (cam.data, 'lens', ln, ln)):
        setattr(o, was, v0); o.keyframe_insert(was, frame=f); setattr(o, was, v1); o.keyframe_insert(was, frame=N)
        for c in kurven(o):
            if c.data_path == was:
                for q in c.keyframe_points: q.interpolation = 'CONSTANT' if abs(q.co.x-(f-1)) < .5 else 'SINE'
def sicht(obs, f0=None, f1=None):      # visible only from f0 to f1-1
    for o in obs:
        if f0: o.hide_render = True; o.keyframe_insert('hide_render', frame=1); o.hide_render = False; o.keyframe_insert('hide_render', frame=f0)
        else: o.hide_render = False; o.keyframe_insert('hide_render', frame=1)
        if f1: o.hide_render = True; o.keyframe_insert('hide_render', frame=f1)
def stoss(cam, F, staerke, achse=(0, 0, 1)):                 # knocks that die away
    for f in range(1, bpy.context.scene.frame_end+1): u = sum(math.exp(-(f-h)/2.2)*math.cos((f-h)*2.4) for h in F if f >= h)*staerke; cam.delta_location = Vector(achse)*u; cam.keyframe_insert('delta_location', frame=f)
def neue_objekte(fn):
    v = set(bpy.data.objects); r = fn(); return r, [o for o in bpy.data.objects if o not in v]
def hand_(k, **kw):                    # hand as objects under one empty at the wrist
    from props_hand import hand; h, O = neue_objekte(lambda: hand(**kw)); bpy.context.view_layer.update(); return h, gruppe([o for o in O if o.parent is None], kw['wrist'], k)
def physik(teile, wand, N, g=300., takt=1., start=None):
    """rigid bodies: teile = [(R, H, location, rotation)] discs in cm, wand = [(V, faces)] fixed meshes in cm. Returns matrices[frame][i], frame 1..N. start[i] = frame at which the disc is let go"""
    sc = bpy.context.scene; e0 = sc.frame_end; bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.collection = bpy.data.collections.new('rb'); w.substeps_per_frame = 30; w.solver_iterations = 30; w.point_cache.frame_start = 1; w.point_cache.frame_end = N+2; sc.gravity = (0, 0, -g); w.time_scale = takt; O = []
    def dazu(o, art, form, **k):
        w.collection.objects.link(o); r = o.rigid_body; r.type = art; r.collision_shape = form; r.use_margin = True; r.collision_margin = .008
        for a, b in k.items(): setattr(r, a, b)
    for V, F in wand: o = kern._mesh('wand', V, F); O.append(o); dazu(o, 'PASSIVE', 'MESH', friction=.7, restitution=.25)
    T = []
    for i, (R, H, l, r) in enumerate(teile):
        o = zyl(R, H, l, None, kante=.02, n=32); o.modifiers.clear(); o.rotation_euler = r; O.append(o); T.append(o); dazu(o, 'ACTIVE', 'CONVEX_HULL', friction=.5, restitution=.35, mass=.0075*R*R*H*30, linear_damping=.03, angular_damping=.12)
        if start and start[i] > 1: rb = o.rigid_body; rb.kinematic = True; rb.keyframe_insert('kinematic', frame=1); rb.keyframe_insert('kinematic', frame=start[i]-1); rb.kinematic = False; rb.keyframe_insert('kinematic', frame=start[i])
    A = {}; sc.frame_end = N+2
    for f in range(1, N+1): sc.frame_set(f); d = bpy.context.evaluated_depsgraph_get(); A[f] = [o.evaluated_get(d).matrix_world.copy() for o in T]
    bpy.ops.rigidbody.world_remove(); weg(*O); sc.frame_end = e0; sc.frame_set(1); return A
def folge(o, A, i, vor=None):          # plays matrices back (local to the parent)
    o.rotation_mode = 'QUATERNION'; q0 = None
    for f in sorted(A):
        l, q, _ = A[f][i].decompose()
        if q0 and q.dot(q0) < 0: q.negate()
        q0 = q; o.location = l; o.rotation_quaternion = q; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
    for c in kurven(o):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
def glanz(name, paare, farbe='#ff1c10', k=2.):               # animated glow of a material
    p = _p(kern._M[name]); p.inputs['Emission Color'].default_value = (*rgb(farbe), 1); e = p.inputs['Emission Strength']; b = p.inputs['Base Color']; b0 = np.array(b.default_value); b1 = np.array((*rgb(farbe), 1))
    for f, v in paare: b.default_value = b0+(b1-b0)*min(1, v); b.keyframe_insert('default_value', frame=f); e.default_value = v*k; e.keyframe_insert('default_value', frame=f)
# ================================================================= bench with coin, file and hand (s1, s12), metres; coin centre at C
C = Vector((0, 0, 4.6)); GIER = -.50; KI = .34; FG = .42
def licht_bank(s=.05): return studio(s=s, mitte=(0, 0, .046), key=.48, fuell=.85, kante=1.2)
_G = Matrix.Rotation(GIER, 3, 'Z'); FN = _G @ Vector((0, -math.sin(KI), math.cos(KI))); FT = _G @ Vector((1, 0, 0)); FX = (FT*math.cos(FG)+FN.cross(FT)*math.sin(FG)).normalized(); FM = Matrix((FX, FN.cross(FX), FN)).transposed()      # file axis, normal of the filed face
def feile_an(fe, c, r, x, z, wipp=0.): fe.location = c+FN*(r+.225+z)+FX*(x+.4); fe.rotation_euler = (FM @ Matrix.Rotation(wipp, 3, 'Y')).to_euler()
TT = -3.                              # table top, low enough for the whole hand
BL = (-1.5, 4.6, -4.6, .15)            # wooden block in front of the hand, top at z = 0
def block(G, m): x0, x1, y0, y1 = BL; b = box((x1-x0, y1-y0, -TT), ((x0+x1)/2, (y0+y1)/2, TT/2), m, r=.12, name='block'); b.parent = G; return b
def rundkuppe(h, S, k=2, ab=.5, st=.9, r=1.):      # the finger tip of the kit is angular in an extreme macro: draws the end of the last bone onto an ellipsoid
    o = [q for q in bpy.data.objects if q.type == 'MESH' and q.name.startswith('hand'+S) and len(q.data.vertices) > 9000][0]; me = o.data; V = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3).astype(float)
    g = o.vertex_groups[f'finger{k}-3.{S}'].index; w = np.zeros(len(V)); b = h.rig.data.bones[f'finger{k}-3.{S}']; a, e = np.array(b.head_local), np.array(b.tail_local); L = np.linalg.norm(e-a); d = (e-a)/L
    for v in me.vertices:
        for q in v.groups:
            if q.group == g: w[v.index] = q.weight
    t = (V-a) @ d; I = np.nonzero((w > .5) & (t > ab*L))[0]; X = V[I]; z = t[I]; ring = X[z < z.min()+.25*(z.max()-z.min())]; c = ring.mean(0); c = c+d*((a+d*z.min()-c) @ d); Y = X-c-np.outer((X-c) @ d, d); q, _, ax = np.linalg.svd(Y-Y.mean(0), full_matrices=False); u, v = ax[0], ax[1]
    A = np.abs((ring-c) @ u).max()*r, np.abs((ring-c) @ v).max()*r, z.max()-z.min(); K = np.c_[(X-c) @ u/A[0], (X-c) @ v/A[1], np.maximum((X-c) @ d, 0)/A[2]]; l = np.linalg.norm(K, axis=1); m = np.clip(K[:, 2]/.25, 0, 1); m = st*m*m*(3-2*m); f = 1+m*(1/np.maximum(l, .2)-1)
    print('kuppe mm', np.round(np.array(A)*1000, 1), len(I), 'f %.2f..%.2f' % (f.min(), f.max())); V[I] = c+(X-c)*f[:, None]; me.vertices.foreach_set('co', V.astype('f4').ravel()); me.update()
def haltehand(R=1.5, oeffnen=None):
    c = C*.01; ax = Vector((math.sin(-GIER)*-1, -math.cos(GIER), 0)); ax = (Matrix.Rotation(GIER, 3, 'Z') @ Vector((0, -1, 0))); qu = Matrix.Rotation(GIER, 3, 'Z') @ Vector((1, 0, 0)); P = lambda u, z, d: tuple(c+qu*u*.01+Vector((0, 0, z*.01))+ax*d*.01)
    r = R/1.5; h, H = hand_('halt', contacts={1: P(-.88*(R+.50), -.47*(R+.50), .02), 2: P(.985*(R+.60), -.17*(R+.60), -.10), 3: P(.62*(R+.64), -.78*(R+.64), -.10)}, wrist=(-.095, .060, -.020), dir=(.80, -.10, .60), palm=(-.05, -.98, -.05), side='L', curl={1: (0, 10, 18, 20), 4: (0, 58, 74, 46), 5: (0, 62, 78, 48)}, who='mann', sleeve='#6b6f76', skin_kw=dict(res=2048, blotches=.12, redness=.3, sss=.2, bump=.5, fold=.35, warmth=.25, brightness=.96)); rundkuppe(h, 'L', ab=.33)
    pb = h.rig.pose.bones['finger2-3.L']; pb.rotation_quaternion = pb.rotation_quaternion @ Matrix.Rotation(math.radians(-85), 3, 'Y').to_quaternion()      # nail turned away from the camera
    return h, H
def hub(P):                            # P = [(frame, x of the file, height above the coin)]
    return bahn([(f, x) for f, x, _ in P]), bahn([(f, z) for f, _, z in P])
def s1(t):                             # the file robs the coin, then the thumb flicks it up
    licht_bank(); G = leer(skala=.01); N = t.N; fb = t.wort('beklauen'); fu = t.wort('und'); fz = t.wort('bezahlen'); tisch_ = tisch(TT, 60, 30, y0=8, bretter=5)
    for o in tisch_: o.parent = G
    block(G, gestreckt('holzblock', '#a8703f', .5, 0, (.35, 5, 5), relief=.22, korn=2.4, fleck=.7, fleck_farbe='#7a4a26', lack=.15))
    tf = bahn([(1, .05), (fu, .15)], 'linear'); a = muenze(nr=200); a = stufen(a, befeilt(a, .03, kipp=KI), np.linspace(.05, .15, 9), tf, N); a.parent = G; a.location = C; a.rotation_euler = (pi/2, 0, GIER)
    h, H = haltehand(); fe, _ = feile(); fe.parent = G; X, Z = hub([(1, -1.0, 0), (9, 2.6, 0), (15, -2.2, .10), (16, -2.3, 0), (27, 2.7, 0), (33, -2.0, .10), (34, -2.1, 0), (fb+9, 2.6, 0), (fu, 3.4, .4), (fu+12, 15, 3.5)])
    def neu(f):
        d = tf(f); feile_an(fe, C, R0-d, X(f), Z(f), 0 if f < fu else -.12)
    jedes(neu); zug = lambda f: 1. if X(f+1) > X(f)+.05 and Z(f) < .02 else .0
    q = lambda f: C+Vector((random.uniform(-.45, .45), random.uniform(-.3, 0)-.2, R0-.15)); riesel(q, 1, fu, 170, lambda x, y: (.22*max(0, 1-math.hypot(x-.35, y+.75)/1.4) if BL[0] < x < BL[1] and BL[2] < y < BL[3] else TT), g=.035, v0=(.05, -.03, .03), eltern=G, takt=zug); haufen(130, (.35, -.75, 0), 1.25, .3, eltern=G)
    V, Q = spanform(2.6, .10, .34, .15, .012, .16, 140, 8); gr = netz('grosser_span', V-V.mean(0), Q, spanmat()); gr.parent = G; key(gr, 'location', [(1, (0, 0, -9)), (fb-1, (0, 0, -9))], 'ruck')
    for f in range(fb, N+1): u = f-fb; gr.location = (1.0+.022*u, -2.3-.02*u, 5.7-.03*u-.0085*u*u); gr.rotation_euler = (.35+.05*u, .4+.05*u, .13*u); gr.keyframe_insert('location', frame=f); gr.keyframe_insert('rotation_euler', frame=f)
    for c in kurven(gr):
        for k in c.keyframe_points: k.interpolation = 'LINEAR' if k.co.x >= fb else 'CONSTANT'
    flug = lambda f: max(0, f-fz)
    for f in range(fz-1, N+1): u = flug(f); a.location = C+Vector((.05*u, 0, .95*u-.026*u*u)); a.rotation_euler = (pi/2+.62*u, 0, GIER); a.keyframe_insert('location', frame=f); a.keyframe_insert('rotation_euler', frame=f)
    for c in kurven(a):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
    pb = h.rig.pose.bones['finger1-1.L']; q0 = pb.rotation_quaternion.copy(); ax = Matrix.Rotation(math.radians(-24), 3, 'X').to_quaternion()
    for f, v in ((1, 0), (fz-5, 0), (fz-1, -.35), (fz+2, 1.), (N, .7)): pb.rotation_quaternion = q0.slerp(q0 @ ax, v) if v >= 0 else q0.slerp(q0 @ ax.inverted(), -v); pb.keyframe_insert('rotation_quaternion', frame=f)
    zf = lambda f: .01*(C.z+(.95*flug(f)-.026*flug(f)**2)*.93); K = [(1, (.018, -.128, .094), (.001, 0, .0425)), (fu, (.004, -.110, .086), (.001, 0, .0435)), (fz, (0, -.110, .084), (.001, 0, .0420))]; K += [(f, (.0, -.110-.0008*(f-fz), .084+(zf(f)-.046)*.80), (.0005*(f-fz), 0, zf(f)-.005)) for f in range(fz+3, N+1, 3)]; kamera(K, 60, fstop=26, scharf=(0, -.010, .05), hand=.3); klein()
def s12(t):                            # same picture with a one euro coin: the file costs more
    licht_bank(); G = leer(skala=.01); N = t.N; ff = t.wort('feilen'); fF = t.wort('Feile', 1) if False else [1+round(q['start']*FPS)-t.f0 for q in t.w if norm(q['word']) == 'feile'][-1]; fm = t.wort('mehr'); fz = t.wort('Münze')
    tisch_ = tisch(TT, 60, 30, y0=8, bretter=5); block(G, gestreckt('holzblock', '#a8703f', .5, 0, (.35, 5, 5), relief=.22, korn=2.4, fleck=.7, fleck_farbe='#7a4a26', lack=.15))
    for o in tisch_: o.parent = G
    R = 1.1625; c = C+Vector((0, 0, R0-R)); tf = bahn([(fz+2, 0), (fz+3, .022), (N, .055)], 'linear'); a = euro('1', 1.2); a = stufen(a, befeilt(a, -.05, R, kipp=KI), (-.2, .022, .033, .044, .055), lambda f: tf(f) if f > fz+2 else -.2, N); a.parent = G; a.location = C; a.rotation_euler = (pi/2, 0, GIER)
    h, H = haltehand(R*1.0); fe, _ = feile(); fe.parent = G
    X, Z = hub([(1, -4.5, 1.6), (ff+3, -2.2, .02), (ff+6, -2.0, .0), (ff+10, -2.2, .28), (fF, -2.3, .42), (fz-2, -2.2, .35), (fz+2, -1.6, 0), (N+2, 2.0, 0)])
    wk = lambda f: math.exp(-(f-fz+3)/7)*math.sin((f-fz+3)*1.25)*.16 if f >= fz-3 else 0
    def neu(f): d = tf(f); feile_an(fe, C, R-d, X(f), Z(f), .03*math.sin(f*.5) if f < fz else 0); a.rotation_euler = (pi/2+wk(f), wk(f)*.6, GIER)
    jedes(neu); riesel(lambda f: C+Vector((random.uniform(-.4, .4), -.2, R-.05)), fz+2, N, 70, lambda x, y: 0 if BL[0] < x < BL[1] and BL[2] < y < BL[3] else TT, g=.035, v0=(.05, -.03, .03), eltern=G, m=euromat('m'))
    rg = random.Random(7); T = [(R, .233, (1.3+rg.uniform(-.8, .8), -1.9+rg.uniform(-.6, .5), 11+i*.6), (rg.uniform(-.8, .8), rg.uniform(-.8, .8), 0)) for i in range(6)]; bo = ([(-40, -40, TT), (40, -40, TT), (40, 40, TT), (-40, 40, TT), (BL[0], BL[2], 0), (BL[1], BL[2], 0), (BL[1], BL[3], 0), (BL[0], BL[3], 0), (BL[0], BL[2], TT), (BL[1], BL[2], TT), (BL[1], BL[3], TT), (BL[0], BL[3], TT)], [(0, 1, 2, 3), (4, 5, 6, 7), (4, 8, 9, 5), (5, 9, 10, 6), (6, 10, 11, 7), (7, 11, 8, 4)])
    A = physik(T, [bo], N, 900, 1., [max(1, fF-3+i*3) for i in range(6)])
    for i in range(6):
        o = euro('1', .55); o.parent = G; folge(o, A, i); sicht([o], max(2, fF-3+i*3))
    kamera([(1, (.006, -.112, .086), (.002, 0, .0425)), (fF, (.010, -.142, .098), (.003, -.003, .029)), (fz-3, (.012, -.142, .098), (.003, -.003, .029)), (N, (.018, -.128, .094), (.001, 0, .0425))], 60, fstop=18, scharf=(0, -.012, .05), hand=.3); klein()
# ================================================================= studio shots, cm
def buch(mk, HH, ms, f0, N, loc, dr0, dr1, dr2, platten=None, auf=.98):      # coin that opens like a book at the frame f0; mk() -> closed coin; platten = [(y0, y1, z0, z1, material)] on the cut faces
    B = leer(loc); key(B, 'rotation_euler', [(1, (0, 0, dr0)), (f0-1, (0, 0, dr1)), (N, (0, 0, dr2))]); hy = HH/2-.03
    for s in (-1, 1):                  # s = side that stays
        o = mk(); w = klotz((6, 6, 6), (-3*s, 0, 0), ms); minus(o, w); kanten(o, 40); K = [backen(o, w)]
        for y0, y1, z0, z1, m in platten or []: K.append(klotz((.004, y1-y0, z1-z0), (-s*.0025, (y0+y1)/2, (z0+z1)/2), m, 'platte'))
        q = leer(kinder=K); q.rotation_euler = (pi/2, 0, 0); q.location = (0, -hy, 0); e = leer((0, hy, 0), kinder=[q]); e.parent = B
        key(e, 'rotation_euler', [(1, (0, 0, 0)), (f0-2, (0, 0, 0)), (f0+7, (0, 0, s*auf*.9)), (max(N, f0+20), (0, 0, s*auf))], 'federnd')
    return B
def schnittm(name, farbe): return gestreckt(name, farbe, .36, .75, (3, 9, .5), relief=.55, korn=7, fleck=.35)
def s2(t):                             # both coins open like a book: solid metal right through
    studio(s=2.6, mitte=(0, 0, 0), key=.50, fuell=.75, kante=1.2); N = t.N; fs = t.wort('Silber'); fg = t.wort('Gold')
    buch(lambda: muenze(H=.36, m=SILBER(), seed=4, nr=190), .36, schnittm('schnitt_silber', '#c9d0d8'), fs, N, (-.55, 0, 1.36), .75, .2, -.12)
    buch(lambda: muenze(H=.36, m=GOLD(), seed=6, nr=190), .36, schnittm('schnitt_gold', '#f0b32c'), fg, N, (.55, -.5, -1.22), -.8, -.2, .12)
    kamera([(1, (1.6, -14.2, 1.3), (.0, 0, -.98)), (N, (-.3, -13.3, .6), (0, 0, -.80))], 62)
def zahnstange(x0, x1, L, s, tz):      # section of the big file: toothed side at x0 (towards -x), body to x1, along z, one tooth = s
    n = int(L/s); P = []
    for i in range(n): z = -L/2+i*s; P += [(x0+tz, z), (x0, z+s*.10), (x0+tz*.22, z+s*.30)]
    return P+[(x0+tz, L/2), (x1, L/2), (x1, -L/2)]
def prisma(P, y0, y1, m, ms, schraeg=0., name='prisma'):     # outline (x, z) extruded along y, front cap with material ms
    P = np.array(P, float); n = len(P); V = np.concatenate([np.stack([P[:, 0], 0*P[:, 0]+y, P[:, 1]+schraeg*(y-y0)], 1) for y in (y0, y1)]); F = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n)), tuple(range(n, 2*n))[::-1]]; o = kern._mesh(name, V, F, m); o.data.materials.append(ms); o.data.polygons[n].material_index = 1
    q = bmesh.new(); q.from_mesh(o.data); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(o.data); q.free(); return kanten(o, 30)
def s3(t):                             # section through the edge, 1 unit = 1 mm: every tooth peels a curl
    studio(s=2.6, mitte=(0, 0, 0), key=.60, fuell=.75); N = t.N; f0 = t.wort('feilten'); fr = t.wort('bisschen'); fe = t.wort('ab')
    k = 10.; o = muenze(nr=220, n=1600, relief=.05); o.scale = (k,)*3; o.location = (-15.0, 0, 0); ms = gestreckt('schnitt_silber3', '#c3cad3', .38, .7, (2, 1, 9), relief=.55, korn=9, fleck=.3)
    v = klotz((8, 4, 2), (0, -2, 0), ms); v.parent = o; minus(o, v); v2 = klotz((4, 8, 2), (-1.0, 0, 0), ms); v2.parent = o; minus(o, v2); bpy.context.view_layer.update(); o = mesh(o); weg(v, v2); w = klotz((3, 6, 2), (3, 0, 0), FRISCH()); w.parent = o; w['a'] = 0.; w['R'] = 1.5; w['k'] = 0.; minus(o, w); kanten(o, 40)
    d = bahn([(1, .06), (f0, .14), (fr+3, .70), (N, .80)]); M0 = o.matrix_world.copy(); o = stufen(o, w, np.linspace(.006, .08, 12), lambda f: d(f)/k, N); o.matrix_world = M0; s, tz = 1.05, .52; ef = gestreckt('feilschnitt', '#7f858e', .42, .8, (1, 1, 6), relief=.12, korn=6, fleck=.3); L = 26
    fl = prisma(zahnstange(0, 2.6, L, s, tz), 0, 6, EISEN(), ef, .25, 'feile_gross'); fl.data.attributes.new('pat', 'FLOAT', 'POINT').data.foreach_set('value', [.35]*len(fl.data.vertices))
    per = max(7., (fe+4-1)/3.); weg_z = lambda f: 4.2-9.5*(((f-1)/per) % 1 if ((f-1)/per) % 1 < .74 else .74*(1-(((f-1)/per) % 1-.74)/.26)**1.5)/.74; ab = lambda f: 0 if ((f-1)/per) % 1 < .74 else .9*math.sin(pi*(((f-1)/per) % 1-.74)/.26)
    gx = [.05]
    def neu(f): fl.location = (-d(f)-.10+ab(f), 0, weg_z(f))
    jedes(neu); K = []                 # curls sit in the gullets while the file cuts, then drop
    m = spanmat(); rg = random.Random(2); Pz = [-13+i*s for i in range(int(L/s))]; SP_ = []
    for i, zz in enumerate(Pz[4:24]):
        V, Q = spanform(rg.uniform(1.2, 1.9), .09, rg.uniform(.24, .34), rg.uniform(.45, .7), .022, rg.uniform(.03, .10), 70, i); q = netz('locke', V, Q, m); q['z'] = zz+s*.02; q['i'] = i; SP_.append((q, rg.uniform(-.2, .7), rg.uniform(-.25, .25), rg.uniform(.8, 1.15)))
    S0, SP_ = SP_, []                  # every stroke has its own curls, so the old ones go on falling
    for cyc in range(int((N-1)/per)+1):
        f_c = 1+cyc*per; Z_ = [(g, weg_z(g)) for g in np.arange(f_c, f_c+per*.735, .25)]
        for q, *r in S0:
            ein = next((g for g, z in Z_ if z+q['z'] < 1.35), None)
            if ein is None or weg_z(f_c)+q['z'] < -1.3: continue
            p = q.copy(); bpy.context.scene.collection.objects.link(p); p['ein'] = float(ein); p['los'] = float(next((g for g, z in Z_ if z+q['z'] < -1.6), Z_[-1][0])); SP_.append((p, *r))
    weg(*[q for q, *_ in S0])
    def locken(f):
        for n_, (q, y, kipp, gr) in enumerate(SP_):
            zf = weg_z(f)+q['z']; ein, los = q['ein'], q['los']; a = min(1, max(0, (f-ein)/3.2))
            if a <= 0 or f-los > 34: q.scale = (.001,)*3; q.location = (0, 50, 0); continue
            x = -d(f)-.10+.02; p = Vector((x, y-.45, zf+.16))
            if f > los: v = f-los; p = Vector((-d(los)-.08-.035*v*(1+n_ % 3), y-.55-.05*v, weg_z(los)+q['z']+.16-.09*v-.010*v*v))
            q.scale = (max(.001, a)*gr,)*3; q.location = p; q.rotation_euler = (pi/2, kipp+.18*(f-(los or f)), .15*(n_ % 3))
    jedes(locken); z0 = [(-15+15.0*math.cos(q)*1., -.02, 0) for q in (0,)]; ln = [(-.9, -.12, 1.50), (-.22, -.12, 1.46), (-.02, -.12, 1.22), (.0, -.12, 0), (-.02, -.12, -1.22), (-.22, -.12, -1.46), (-.9, -.12, -1.50)]; schlauch([(x, y, z) for x, y, z in ln[:3]]+[(0, -.12, z) for z in (.8, .4, 0, -.4, -.8)]+ln[4:], .035, mat('linie', '#ffffff', .6, leucht=1.2))
    c = kamera([(1, (-2.6, -14.5, 2.6), (-1.05, 0, -.75)), (N, (-1.9, -12.2, 1.9), (-.95, 0, -.65))], 60); stoss(c, [1+per*(i+.1) for i in range(4)]+[1+per*(i+.4) for i in range(4)], .035, (.4, 0, 1))
def s4(t):                             # crucible cut open: shavings slump into a mirror of silver
    studio(s=4., mitte=(0, 0, 2.2), key=1.0, fuell=.95); N = t.N; fs = t.wort('Späne'); fe = t.wort('ein')
    G = [(0, 0), (1.55, 0), (1.75, .12), (2.35, 2.6), (2.75, 4.7), (2.80, 5.0), (2.72, 5.12), (2.52, 5.12), (2.42, 4.9), (2.05, 2.6), (1.45, .75), (1.15, .5), (0, .42)]; ton_ = mat('ton', '#a39c94', .8, relief=.35, korn=5, fleck=.4, fleck_farbe='#6f6862'); t_ = dreh(G, ton_, 128, 'tiegel'); schnitt(t_, (0, 0, 0), (0, -1, 0), mat('tonschnitt', '#d9b79a', .75, relief=.25, korn=6, fleck=.25), 20)
    innen = lambda z: np.interp(z, [.42, .75, 2.6, 4.9], [1.0, 1.45, 2.05, 2.42]); sm = mat('schmelze', '#f4f6fa', .05, 1.); _p(sm).inputs['Emission Color'].default_value = (*rgb('#fff1e2'), 1); _p(sm).inputs['Emission Strength'].default_value = .16
    n = 64; nz = 26; V0 = None; th = np.linspace(0, pi, n)
    def see(z):                        # half pool up to the height z, with a raised rim, front face in the cut
        V = []; F = []; zs = np.linspace(.43, z, nz)
        for q in zs: r = innen(q)-.004; V += [(r*math.cos(a), max(.0, r*math.sin(a))-.004, q) for a in th]
        for s_ in (.8, .5, .2, .01): r = innen(z)-.004; V += [(r*s_*math.cos(a), r*s_*math.sin(a)-.004, z+.10*(1-s_**2)) for a in th]
        return np.array(V)
    K = nz+4; Q = [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(K-1) for i in range(n-1)]; V = see(1.); o = netz('see', V, Q, sm); zi = bahn([(1, .45), (fs, .7), (fe-1, 1.1), (fe+7, 2.35), (N, 2.4)])
    front = netz('front', np.zeros((2*nz, 3)), [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(nz-1)], gestreckt('schmelze_f', '#f4f7fb', .14, .45, (.7, 1, 2.4), relief=.10, korn=2.2, fleck=.8, fleck_farbe='#8c98a8', lack=.6))
    def neu(f):
        z = zi(f); o.data.vertices.foreach_set('co', see(z).astype('f4').ravel()); o.data.update(); zs = np.linspace(.43, z+.10, nz); W = []
        for q in zs: r = innen(min(q, z))-.004; e = 0 if q <= z else 1; r = r*(math.sqrt(max(0, 1-(q-z)/.1)) if e else 1); W += [(-r, -.006, q), (r, -.006, q)]
        front.data.vertices.foreach_set('co', np.array(W).astype('f4').ravel()); front.data.update()
    jedes(neu); rg = random.Random(3); P = spannetze(2.3); O = []
    for i in range(330):               # heap that slumps
        z = .7+3.2*rg.random()**.9; r = innen(min(z, 4.8))*.90*math.sqrt(rg.random())*(1 if z < 3 else 1-(z-3)*.6); a = rg.uniform(.03, pi-.03); q = bpy.data.objects.new('sp', rg.choice(P)); bpy.context.scene.collection.objects.link(q); q.rotation_euler = [rg.uniform(0, 6) for _ in range(3)]; s = rg.uniform(.7, 1.2); f1 = fe-5+(z/4)*5+rg.uniform(-2, 2)
        x, y = r*math.cos(a), .10+r*math.sin(a)*.9; key(q, 'location', [(1, (x, y, z)), (f1-3, (x, y, z-.12)), (f1+5, (x*.7, y*.8, 1.5))], 'rein'); key(q, 'scale', [(1, (s,)*3), (f1, (s,)*3), (f1+5, (.01,)*3)], 'rein')
    E_ = leer(); key(E_, 'location', [(1, (0, 0, 0)), (fe-6, (0, 0, 0)), (fe+3, (0, 0, -2.6))], 'rein')
    riesel(lambda f: Vector((.9+random.uniform(-.5, .5), .7+random.uniform(-.3, .3), 8.6)), 1, fs+4, 90, lambda x, y: 3.7, k=2.3, g=.05, v0=(-.05, 0, -.18), seed=8, eltern=E_); P2 = [q for q in bpy.data.objects if q.name.startswith('riesel')]
    for q in P2: q.scale = (1, 1, 1); q.keyframe_insert('scale', frame=fe-1); q.scale = (0, 0, 0); q.keyframe_insert('scale', frame=fe+3)
    kohle = mat('kohle', '#3a2620', .8, relief=.6, korn=3); glut = gestreckt('glut', '#ff3204', .8, 0, (1, 1, 1), relief=.7, korn=9, fleck=.95, fleck_farbe='#2a0f08', leucht=0); p = _p(glut); L = glut.node_tree.links; L.new(p.inputs['Base Color'].links[0].from_socket, p.inputs['Emission Color'])
    for f in range(1, N+1, 3): p.inputs['Emission Strength'].default_value = .55+.2*math.sin(f*.9); p.inputs['Emission Strength'].keyframe_insert('default_value', frame=f)
    schale = dreh([(0, -3.3), (2.6, -3.3), (4.3, -1.3), (4.55, -.85), (4.75, -.85), (4.8, -1.0), (4.5, -1.5), (2.75, -3.6), (0, -3.6)], gestreckt('schale', '#4d535c', .45, .9, (1, 1, 1), relief=.25, korn=5), 128, 'schale', (0, .3, 0)); [schlauch([(x, y, -3.3), (x*1.25, y*1.25, -6.5)], .22, schale.data.materials[0]) for x, y in ((-2.2, -1.2), (2.2, -1.2), (0, 2.6))]
    for i in range(130): a = rg.uniform(0, 2*pi); r = 4.1*math.sqrt(rg.random()); q = kugel(rg.uniform(.35, .6), (r*math.cos(a), r*math.sin(a)*.8+.4, -.62+rg.uniform(-.3, .25)-.18), glut if rg.random() < .7 else kohle, (1, rg.uniform(.7, 1), rg.uniform(.6, .9)), 3); q.rotation_euler = (rg.random()*3, rg.random()*3, 0)
    for x in (-3.4, -2.75, 2.85, 3.5): feuer((x, .3+rg.random(), -.4), 2.6*rg.uniform(.7, 1.1), .5, 5, seed=int(x*10), licht=60)
    kamera([(1, (1.8, -17.4, 7.6), (0, 0, 1.55)), (N, (.6, -15.6, 7.0), (0, 0, 1.55))], 60)
def flamme_m():
    if 'flamme' in kern._M: return kern._M['flamme']
    m = bpy.data.materials.new('flamme'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); n = nt.nodes.new; L = nt.links.new; out = n('ShaderNodeOutputMaterial'); at = n('ShaderNodeAttribute'); at.attribute_name = 'h'; r = n('ShaderNodeValToRGB'); c = r.color_ramp
    c.elements[0].color = (*rgb('#ffe98a'), 1); c.elements[0].position = .05; c.elements[1].color = (*rgb('#ff3a0c'), 1); c.elements[1].position = .95; e = c.elements.new(.45); e.color = (*rgb('#ffab1c'), 1)
    em = n('ShaderNodeEmission'); em.inputs[1].default_value = 1.55; tr = n('ShaderNodeBsdfTransparent'); lw = n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; mr = n('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .05; mr.inputs['To Max'].default_value = .75; mx = n('ShaderNodeMixShader')
    L(at.outputs['Fac'], r.inputs[0]); L(r.outputs[0], em.inputs[0]); L(lw.outputs['Facing'], mr.inputs['Value']); L(mr.outputs[0], mx.inputs[0]); L(em.outputs[0], mx.inputs[1]); L(tr.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); kern._M['flamme'] = m; return m
def feuer(loc, hoehe=.32, r=.10, n=9, staerke=lambda f: 1., seed=1, licht=6.):
    """tongues of flame, height follows staerke(f)"""
    rg = random.Random(seed); K = 22; N = 18; A = np.linspace(0, 2*pi, N, endpoint=False); U = np.linspace(0, 1, K); P = []; F = []; H = []
    for i in range(n): F += [(i*K*N+j*N+q, i*K*N+j*N+(q+1) % N, i*K*N+(j+1)*N+(q+1) % N, i*K*N+(j+1)*N+q) for j in range(K-1) for q in range(N)]; H += [u for u in U for _ in range(N)]
    Q = [((0, 0) if i == 0 else (r*.80*math.cos(i*2.4), r*.80*math.sin(i*2.4)), (.92, .55, .72, .45)[i % 4]*rg.uniform(.9, 1.1) if i else 1., rg.uniform(0, 9), rg.uniform(.75, 1.1)) for i in range(n)]; o = kern._mesh('feuer', [(0, 0, 0)]*(n*K*N), F, None); o.data.materials.append(flamme_m()); at = o.data.attributes.new('h', 'FLOAT', 'POINT'); at.data.foreach_set('value', H); o.location = loc
    me0 = o.data
    l = bpy.data.lights.new('feuerlicht', 'POINT'); l.color = (1, .55, .2); l.shadow_soft_size = r; lo = bpy.data.objects.new('feuerlicht', l); bpy.context.scene.collection.objects.link(lo); lo.location = Vector(loc)+Vector((0, 0, hoehe*.6))
    def neu(f):
        s = staerke(f); X = []
        for (x, y), h, ph, w in Q:
            hh = hoehe*h*s*(1+.22*math.sin(f*.55+ph*3)+.13*math.sin(f*1.13+ph)); b = r*.47*w*(.35+.65*min(1, s*1.3))*(1 if s > .02 else 0); prof = np.sqrt(np.clip(U*6, 0, 1))*(1-U)**.95*(1+.75*np.sin(U*2.9)); sw = U**1.4
            dx = r*sw*(.75*np.sin(U*5-f*.62+ph)+.4*np.sin(U*9-f*1.05+ph*2)); dy = r*sw*(.6*np.cos(U*4.4-f*.57+ph*1.7)); zu = 1-.75*U*.6
            rr = (b*prof)[:, None]*(1+.16*np.sin(3*A[None]+U[:, None]*7-f*.7+ph)); X.append(np.stack([(x*zu+dx)[:, None]+rr*np.cos(A)[None], (y*zu+dy)[:, None]+rr*np.sin(A)[None], np.repeat((U*hh)[:, None], N, 1)], 2))
        o.data.vertices.foreach_set('co', np.array(X).reshape(-1).astype('f4')); o.data.update(); o.hide_render = s <= .02; l.energy = licht*s*(1+.18*math.sin(f*1.3)+.12*math.sin(f*2.1+1))
    jedes(neu); return o

# ================================================================= rim to the camera (s6, s8)
def stehend(o, gier=.0, loc=(0, 0, 0)):      # coin axis = world x (turned by gier), spin with o.rotation_euler.z; the edge angle w looks at the camera when spin = -pi/2 - w
    e = leer(loc, (0, pi/2, 0), [o]); return leer(loc=(0, 0, 0), rot=(0, 0, gier), kinder=[e])
def lupe(R=1.05):                      # gold framed glass, axis = y, origin in the middle of the lens
    c = 2.3*R; P = [(R*q, -(math.sqrt(c*c-R*R*q*q)-math.sqrt(c*c-R*R))-.03) for q in np.linspace(0, 1, 14)]; P += [(r, -z) for r, z in P[::-1]]; l = dreh(P, mat('linse', '#ffffff', 0., glas=1., ior=1.38), 96, 'linse', achse='y'); l.modifiers.clear()
    r = dreh([(R-.01, -.10), (R+.05, -.13), (R+.13, -.09), (R+.16, 0), (R+.13, .09), (R+.05, .13), (R-.01, .10)], GOLD(), 96, 'fassung', achse='y'); r.data.attributes.new('pat', 'FLOAT', 'POINT')
    g = dreh([(0, 0), (.09, 0), (.10, .25), (.17, .30), (.17, .42), (.13, .50), (.17, .9), (.21, 1.9), (.17, 2.9), (.10, 3.1), (0, 3.14)], HOLZ(), 48, 'stiel', (0, 0, -R-.10)); g.rotation_euler = (pi, 0, 0); return leer(kinder=[l, r, g], name='lupe')
def s6(t):                             # smooth filed edge: the magnifier finds nothing
    studio(s=2., mitte=(0, 0, 0), key=.55, fuell=.8, kante=1.2); N = t.N; fg = t.wort('glatten'); fk = t.wort('kaum'); fa = t.wort('auf')
    a = muenze(nr=190, n=1400); w = befeilt(a, .045, winkel=180, m=gestreckt('frisch_alt', '#dfe3e9', .26, .95, (.12, 3, 1), relief=.12, korn=12)); a = backen(a, w); G = stehend(a, .24); key(a, 'rotation_euler', [(1, .1), (fk+3, pi/2-.05), (N, pi/2+.25)], i=2)
    l = lupe(.80); L = leer(kinder=[l]); key(L, 'location', [(1, (-1.0, -2.35, 1.7)), (fg+5, (.30, -2.35, .95)), (fk-1, (.34, -2.35, -.55)), (fk+5, (.36, -2.35, .10)), (N, (.36, -2.35, .05))]); key(L, 'rotation_euler', [(1, (0, .7, 0)), (fg+5, (0, .45, 0)), (fk-1, (0, .30, 0)), (fk+4, (0, .75, .1)), (fk+8, (0, .10, -.1)), (fk+12, (0, .62, .1)), (fk+16, (0, .30, 0)), (N, (0, .38, 0))])
    kamera([(1, (.3, -9.8, .9), (.10, 0, -.48)), (N, (-.1, -8.2, .5), (.14, 0, -.40))], 62)
def s8(t):                             # one stroke, seven ridges gone
    studio(s=2., mitte=(0, 0, 0), key=.5, fuell=.8, kante=1.2); N = t.N; ff = t.wort('feilt'); fh = t.wort('hinterlässt'); fs = t.wort('sofort'); fk = t.wort('kahle'); fe = t.wort('Stelle'); w0 = math.radians(40); GI = .25
    kahl = gestreckt('kahl', '#f2f5fa', .28, .85, (.12, 3, 1), relief=.3, korn=16); d = bahn([(ff, 0), (ff+8, .046)]); a = muenze(kante=rillen(NR, .8), nr=170, n=1600); a = stufen(a, befeilt(a, .0, winkel=180, m=kahl), (-.05, .015, .025, .035, .046), lambda f: d(f) if f > ff else -.05, N); G = stehend(a, GI)
    s0 = pi/2-w0; key(a, 'rotation_euler', [(1, s0), (fh, s0), (fs-1, s0+.35), (fk, pi/2), (N, pi/2+.02)], i=2)      # +spin turns the upper rim point to the front
    fe_, _ = feile(griff=False); fe_.parent = G; w = w0; no = Vector((0, -math.cos(w), math.sin(w))); tg = Vector((0, math.sin(w), math.cos(w))); M_ = Matrix(((1, 0, 0), tuple(-tg), tuple(no))).transposed(); 
    if M_.determinant() < 0: M_ = Matrix(((1, 0, 0), tuple(tg), tuple(no))).transposed()
    fe_.rotation_euler = M_.to_euler(); X = bahn([(1, 5.2), (ff-1, 3.0), (ff+9, -3.2), (fh+3, -4.6), (fh+13, -15)]); Zf = bahn([(1, .5), (ff-1, 0), (ff+9, 0), (fh+3, .5), (fh+12, 2.5)])
    def neu(f): fe_.location = no*(R0-d(f)+.232+Zf(f))+Vector((X(f), 0, 0))
    jedes(neu); q = lambda f: Matrix.Rotation(GI, 3, 'Z') @ (no*(R0+.03)+Vector((random.uniform(-.2, .2), 0, random.uniform(-.3, .3)))); riesel(q, ff, ff+9, 90, lambda x, y: -9, k=1.25, g=.022, v0=(-.05, -.06, .05), streu=.6)
    glanz('kahl', [(1, 0), (fk-1, 0), (fk+2, 1), (fk+6, .15), (fe, 1), (fe+5, .2), (fe+9, 1), (N, .8)], k=.55)
    kamera([(1, (1.2, -9.4, 1.2), (.15, 0, -.15)), (fh, (.8, -8.6, 1.0), (.12, 0, -.15)), (fk, (.30, -5.6, .3), (.27, -1.4, -.22)), (N, (.10, -4.7, .2), (.27, -1.4, -.17))], 62)
# ================================================================= the press (s7)
def ring_zahn(ra=3., H=1.1):           # steel collar with a toothed bore
    n = 1600; a = np.linspace(0, 2*pi, n, endpoint=False); ri = R0-.032*rillen(NR, .8)(a, 0)+.004; P = [(ri+.05, 0), (ri, .05), (ri, H-.05), (ri+.05, H), (ra-.10, H), (ra, H-.10), (ra, .10), (ra-.10, 0)]; V = np.concatenate([np.stack([np.cos(a)*r, np.sin(a)*r, 0*a+z], 1) for r, z in P]); i = np.arange(n); j = (i+1) % n; k = len(P); Q = np.concatenate([np.stack([r*n+i, r*n+j, ((r+1) % k)*n+j, ((r+1) % k)*n+i], 1) for r in range(k)]); o = netz('ring', V, Q[:, ::-1], gestreckt('ringstahl', '#8b95a3', .27, 1., (1, 1, 1), relief=.05, korn=20), None)
    q = bmesh.new(); q.from_mesh(o.data); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(o.data); q.free(); return o
def s7(t):                             # the metal is squeezed into the teeth of the collar
    studio(s=3.2, mitte=(0, 0, .8), key=.55, fuell=.8, kante=1.2); N = t.N; fr = t.wort('Rillen'); fk = t.wort('kamen'); r = ring_zahn(); y = -.72; w = klotz((9, 6, 6), (0, y-3, 0), gestreckt('ringschnitt', '#ff8a3c', .4, .3, (1, 1, 4), relief=.2, korn=8)); minus(r, w); kanten(r, 30); st = gestreckt('stempel', '#6f7988', .24, 1., (1, 1, .1), relief=.1, korn=20)
    a = muenze(kante=rillen(NR, .8), basis=lambda q, v: 0*q+1.3, n=1600, nr=150); s = a.data.shape_keys.key_blocks['rillen']; key(s, 'value', [(1, 0), (fr-1, 0), (fr+2, 1)], 'linear')
    ob = dreh([(0, 0), (1.44, 0), (1.47, .03), (1.47, 1.5), (1.9, 1.6), (2.0, 1.7), (2.0, 5.2), (0, 5.2)], st, 128, 'stempel_o'); un = dreh([(0, -5), (1.47, -5), (1.47, -.03), (1.44, 0), (0, 0)], st, 128, 'stempel_u'); z0 = .55
    key(ob, 'location', [(1, (0, 0, 2.9)), (fr-5, (0, 0, 2.2)), (fr, (0, 0, z0+.135)), (fk-3, (0, 0, z0+.135)), (fk+5, (0, 0, 3.8)), (N, (0, 0, 4.6))], 'rein'); key(un, 'location', [(1, (0, 0, z0-.15)), (fr-1, (0, 0, z0-.15)), (fr, (0, 0, z0-.165)), (fk-1, (0, 0, z0-.165)), (fk+8, (0, 0, 1.30)), (N, (0, 0, 1.36))]); key(a, 'location', [(1, (0, 0, z0)), (fr-1, (0, 0, z0)), (fr, (0, 0, z0-.015)), (fk-1, (0, 0, z0-.015)), (fk+8, (0, 0, 1.45)), (N, (0, 0, 1.51))]); key(a, 'rotation_euler', [(1, (0, 0, 0)), (fk+6, (0, 0, 0)), (N+6, (0, 0, .5))])
    c = kamera([(1, (2.4, -11.6, 5.4), (0, 0, .55)), (fk, (1.6, -10.4, 4.9), (0, -.2, .45)), (N, (-.9, -10.0, 5.1), (0, -.2, .78))], 60); stoss(c, [fr], .11)
# ================================================================= today's small change
def welt_netz(o, k=100.):              # evaluated mesh of o in cm
    bpy.context.view_layer.update(); d = bpy.context.evaluated_depsgraph_get(); q = o.evaluated_get(d); me = q.to_mesh(); V = np.zeros(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', V); M_ = np.array(o.matrix_world); V = V.reshape(-1, 3) @ M_[:3, :3].T+M_[:3, 3]; F = [tuple(p.vertices) for p in me.polygons]; q.to_mesh_clear(); return V*k, F
def s9(t):                             # coins drop into the palm; then the one euro coin opens: three layers, no silver, no gold
    N = t.N; fk = t.wort('Kleingeld'); fw = t.wort('weder'); fs = t.wort('Silber'); fg = t.wort('Gold'); alle0 = set(bpy.data.objects); studio(s=.075, mitte=(0, 0, .03), key=1.1, fuell=1.1); G = leer(skala=.01)
    from props_hand import hand; h = hand(contacts={}, wrist=(.045, .085, -.004), dir=(-.42, -.90, -.04), palm=(.0, -.02, 1), side='R', curl={1: (-10, 6, 12, 10), 2: (4, 26, 24, 14), 3: (0, 28, 26, 16), 4: (-3, 32, 28, 16), 5: (-7, 36, 30, 18)}, who='frau', sleeve='#c9772f', wander=False, skin_kw=dict(res=2048)); V, F = welt_netz(h.body)
    W = [('1', (.3, .5)), ('50', (-.6, .1)), ('20', (.9, 1.6)), ('2', (.0, 1.4)), ('10', (-.8, 1.1)), ('10', (.5, 2.2)), ('50', (.6, .9)), ('1', (-.3, .9))]; rg = random.Random(4); MA = {'2': (1.2875, .22), '1': (1.1625, .233), '50': (1.2125, .238), '20': (1.1125, .214), '10': (.9875, .193)}
    T = [(*MA[w], (x+.4, y+.6, 5.0+.5*i+(2. if i > 4 else 0)), (rg.uniform(-.7, .7), rg.uniform(-.7, .7), 0)) for i, (w, (x, y)) in enumerate(W)]; fall = [1, 1, 3, 5, 8, fk-6, fk-4, fk-2]; A = physik(T, [(V, F)], fw+1, 700, 1., fall)
    for i, (w, _) in enumerate(W):
        o = euro(w, .62); o.parent = G; folge(o, A, i)
        o['fallmuenze'] = 1; sicht([o], fall[i] if fall[i] > 1 else None, fw)
    eins = [o for o in bpy.data.objects if o not in alle0]; alt = set(bpy.data.objects); k = .01
    messing = schnittm('schnitt_messing', '#e0b64a'); grau = schnittm('schnitt_kn', '#b7bec6'); nik = schnittm('schnitt_nickel', '#6f7780'); nord = schnittm('schnitt_nordisch', '#c79326'); R = 1.1625; H = .233; r = .70*(R-.03); h_ = H/2
    P = [(-r, r, -h_+.012, -.038, grau), (-r, r, -.038, .038, nik), (-r, r, .038, h_-.012, grau)]
    B1 = buch(lambda: euro('1', .9), H, messing, fs, N, (-.35, 0, 1.25), .9, .25, -.1, P, .95); B2 = buch(lambda: euro('50', .9), .238, nord, fg, N, (.40, 0, -1.25), -1.0, -.3, .1, None, .95); S = leer(kinder=[B1, B2]); S.scale = (k*1.12,)*3; S.location = (0, 0, .03)
    z = [o for o in bpy.data.objects if o not in alt]; sicht([o for o in eins if o.type != 'LIGHT' and 'fallmuenze' not in o], None, fw); sicht([o for o in z if o.name.startswith(('muenze', 'platte'))], fw)
    c = kamera([(1, (.050, -.150, .220), (.012, .014, -.012)), (fw-1, (.040, -.115, .185), (.014, .018, -.006))], 58, hand=.3); sprung(c, fw, N, (.018, -.160, .040), (-.004, -.148, .036), (0, 0, .0175), (0, 0, .0200), 62); klein()
def s10(t):                            # five edges, all different; the fake wobbles in between
    studio(s=5., mitte=(0, 0, 1), key=.55, fuell=.8, kante=1.2); N = t.N; fr = t.wort('Rillen'); ft = t.wort('trotzdem'); ff = t.wort('Fälschern'); fa = t.wort('Arbeit'); box((400, 300, .4), (0, 120, -.2), mat('boden', '#66b9ea', .55), r=0)
    for i, w in enumerate(('2', '1', '50', '20', '10')):
        o = euro(w, 1.); R = {'2': 1.2875, '1': 1.1625, '50': 1.2125, '20': 1.1125, '10': .9875}[w]; G = stehend(o, 0, (0, 0, R)); G.location = ((i-2)*.66, 0, 0); G.rotation_euler = (0, 0, -(i-2)*.05); key(o, 'rotation_euler', [(1, .3*i), (ft+8, .3*i+2.2), (N, .3*i+3.3)], i=2)
    rg = np.random.default_rng(5); ph = np.cumsum(rg.uniform(.35, 1.8, 61)); ph = ph/ph[-1]*2*pi; am = rg.uniform(.1, 1, 61)
    krumm = lambda a, v: np.where(np.interp(a, np.r_[0, ph], np.r_[0, np.arange(1, 62)]) % 1 > .45, am[np.clip(np.searchsorted(ph, a), 0, 60)], 0); fm = muenze(1.2, .30, krumm, .085, '1', .012, .05, 1100, 130, praege('blei', '#8f959b', '#4d5257', .5), seed=3); K = leer(kinder=[fm]); a0 = ff-6
    for f in range(1, N+1):            # rolls in from the right, tumbles and falls towards the camera
        u = min(1, max(0, (f-a0)/(fa-a0+2))); x = 5.2-5.0*(1-(1-u)**1.6); v = max(0, f-fa-1); kip = .10*math.sin(f*1.1)*u if v == 0 else 0; fall = min(pi/2, .02*v*v+.03*v); nach = .10*math.exp(-(v-9)/2.5)*abs(math.sin((v-9)*1.0)) if v > 9 else 0; th = fall-nach+kip; R = 1.2
        K.rotation_euler = (pi/2-th if False else pi/2+th*-1, 0, .25*(1-u)); fm.rotation_euler = (0, 0, x/R); K.location = (x, -1.75-.55*min(1, v/7)**.8, max(.16, R*math.cos(th)+.15*math.sin(abs(th)))); [q.keyframe_insert('rotation_euler', frame=f) for q in (K, fm)]; K.keyframe_insert('location', frame=f)
    kamera([(1, (-2.6, -8.6, 3.6), (-.35, 0, .55)), (ft, (-.9, -8.6, 3.7), (.0, 0, .45)), (ff+2, (.8, -9.4, 4.4), (.05, -.4, .2)), (N, (1.0, -9.0, 4.6), (.05, -.5, .15))], 60)
# ================================================================= people
def laib(l=.085, b=.052, h=.075):      # loaf with three cuts, flat below
    a = np.linspace(0, 2*pi, 96, endpoint=False); q = np.linspace(0, pi/2, 40); A, P = np.meshgrid(a, q); x = l*np.sin(P)**.85*np.cos(A); y = b*np.sin(P)**.85*np.sin(A); z = h*np.cos(P)**.75; s = np.zeros_like(x)
    for c in (-.040, 0, .040): d = (x-c-.35*y)/.0085; s += np.exp(-d*d)*np.clip(1-(np.abs(y)/.036)**4, 0, 1)
    z = z*(1-.10*s)+.0012*np.sin(x*170)*np.sin(y*210)*np.sin(P)-.0; pat = np.clip(1-s*1.2, 0, 1); V = np.stack([x, y, z], 2).reshape(-1, 3); n = 96; i = np.arange(n); j = (i+1) % n; Q = np.concatenate([np.stack([r*n+i, (r+1)*n+i, (r+1)*n+j, r*n+j], 1) for r in range(39)]); m = mat('kruste', '#f3cf92', .62, relief=.35, korn=90)
    if not m.node_tree.nodes.get('pat'):
        nt = m.node_tree; at = nt.nodes.new('ShaderNodeAttribute'); at.name = 'pat'; at.attribute_name = 'pat'; r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb('#ecd3a4'), 1); r.color_ramp.elements[1].color = (*rgb('#8a5426'), 1); nt.links.new(at.outputs['Fac'], r.inputs[0]); nt.links.new(r.outputs[0], _p(m).inputs['Base Color'])
    return netz('laib', V, Q, m, dict(pat=pat.ravel()))
def s5(t):                             # the buyer's hand puts the lighter coin on the board, the trader checks it and is happy
    import motion as Mo, props_dinge as D; from actors import eyes; from common import area; N = t.N; fb = t.wort('bezahlten'); fg = t.wort('ganz'); fn = t.wort('normal'); fr = t.wort('Rest'); alt = set(bpy.data.objects)
    studio(s=1.2, mitte=(0, 0, 1.4), key=.42, fuell=.62); h = mensch('viktor', 'drinnen'); e = eyes(h); Mo.idle(h, 0, N, seed=3); gesichtslicht(e, 1.05); TZ = e[2]-.385; YB = e[1]-.60
    import props as p; hz = p.texmat('stand', 'walnut_col.jpg', 'walnut_nor.jpg', .22, None, (.45, .65), .9, .85, .80, 1.15)
    def brett_(gr, loc, r=.004):
        o = box(gr, loc, hz, r=r); u = o.data.uv_layers.new(name='UVMap'); g = random.random()
        for l in o.data.loops: v = o.data.vertices[l.vertex_index].co; u.data[l.index].uv = (v.x+g, v.y+v.z+g) if gr[2] < gr[0] else (v.z+g, v.x+v.y+g)
        return o
    for i in range(4): brett_((1.7, .118, .03), (0, YB+.06+i*.12-.12, TZ-.015))
    brett_((1.7, .03, .16), (0, YB-.13, TZ-.10))
    for i in range(9): brett_((1.6, .02, .112), (0, e[1]+.62, e[2]-.62+i*.11))
    for z in (-.235, .035):            # shelves with loaves behind him
        brett_((1.6, .22, .022), (0, e[1]+.49, e[2]+z))
        for x, r in ((-.33, .2), (-.17, -.2), (.16, .3), (.32, -.1)): b = laib(); b.location = (x, e[1]+.47, e[2]+z+.011); b.rotation_euler = (0, 0, r)
    mk = [box((.13, .5, .012), (-.65+.13*i, YB+.30, e[2]+.52), mat('stoffr', '#d8432f', .85, relief=.2, korn=60) if i % 2 else mat('stoffw', '#f6efe0', .85, relief=.2, korn=60), r=.003) for i in range(11)]
    for x, y, r in ((.13, .10, 1.2), (.33, .03, 1.0)): b = laib(); b.location = (x, YB+y, TZ); b.rotation_euler = (0, 0, r)
    k = .01; mz = (-.05, YB-.02, TZ)       # part one: macro at the board
    G = leer(mz, (0, 0, .5), skala=k); a = muenze(nr=170); a = backen(a, befeilt(a, .10, winkel=60)); a.parent = G
    from props_hand import hand; P = Vector(mz); ho, H = hand_('kauf', contacts={2: tuple(P+Vector((0, -.005, .0070)))}, wrist=tuple(P+Vector((.012, -.155, .062))), dir=(-.04, .95, -.30), palm=(.0, -.30, -.95), side='R', curl={1: (0, 24, 30, 24), 3: (0, 62, 82, 46), 4: (0, 68, 86, 48), 5: (0, 72, 88, 50)}, who='mann', sleeve='#7d8086', skin_kw=dict(res=2048))
    B = leer(mz, kinder=[]); key(H, 'location', [(1, H.location+Vector((.010, -.046, 0))), (fb+7, H.location.copy()), (fb+9, H.location.copy()), (fg+5, H.location+Vector((.005, -.03, .02)))]); key(G, 'location', [(1, P+Vector((.010, -.046, .0016))), (fb+7, P+Vector((0, 0, .0016))), (N, P+Vector((0, 0, .0016)))])
    hell = area(P+Vector((-.15, -.2, .3)), P, .15, .35, (1, .95, .88), 'macro'); hell.visible_camera = False
    fc = fg+1; sicht([o for o in H.children_recursive]+[a], None, fc)
    m2 = muenze(nr=150); m2 = backen(m2, befeilt(m2, .10, winkel=60)); G2 = leer(skala=k, kinder=[m2]); m2.rotation_euler = (pi/2, 0, 0); sicht([m2], fc); G2['prop'] = 'muenze'
    haelt_muenze(h, G2, .015)
    Mo.look(h, (e[0]-.12, e[1]-.33, e[2]-.10), 0); Mo.emotion(h, 'misstrauisch', 0, 1.3); Mo.emotion(h, 'erleichtert', fn+1, 1.5); Mo.look(h, (e[0]+.05, -4, e[2]-.05), fn+6)
    c = kamera([(1, (-.200, P.y+.075, TZ+.075), (-.05, P.y-.022, TZ-.006)), (fc-1, (-.170, P.y+.070, TZ+.066), (-.05, P.y-.010, TZ-.004))], 58, hand=.3); sprung(c, fc, N, (e[0]-.10, e[1]-1.16, e[2]+.02), (e[0]-.07, e[1]-1.02, e[2]-.01), (e[0]-.05, e[1], e[2]-.115), (e[0]-.072, e[1], e[2]-.10), 58); klein()
def zange(h, L, s='R', pad=.006):      # angles that open index finger and thumb exactly by L (m) between the pads: curl, joints, thumb, thumb_in
    import motion as Mo; from scipy.optimize import minimize; F_ = Mo._finger_axes(h, s); b = h.rig.data.bones; q = '.'+s; ax_ = {n: np.array(v)/np.linalg.norm(v) for n, v in F_.items()}; F_ = ax_
    from props_hand import _rot; rot = lambda ax, a: _rot(ax, math.radians(a)); seg = lambda n: np.array(b[n+q].tail_local-b[n+q].head_local); a2 = np.array(b['finger2-1'+q].head_local); a1 = np.array(b['finger1-1'+q].head_local)
    def fk(v):
        D = np.eye(3); x = a2.copy()
        for j in (1, 2, 3): D = D @ rot(F_[f'finger2-{j}{q}'], v[j-1]); x = x+D @ seg(f'finger2-{j}')
        E = rot(F_['in'], v[6]); y = a1.copy()
        for j in (1, 2, 3): E = E @ rot(F_[f'finger1-{j}{q}'], v[2+j]); y = y+E @ seg(f'finger1-{j}')
        return x, D @ seg('finger2-3'), y, E @ seg('finger1-3')
    v0 = np.array([38, 42, 26, 6, 10, 12, 26.])
    def fehler(v):
        x, dx, y, dy = fk(v); l = x-y; n = np.linalg.norm(l); l = l/n; return ((n-L-2*pad)*1000)**2*2+6*((dx @ l/np.linalg.norm(dx))+.25)**2+6*((dy @ l/np.linalg.norm(dy))-.35)**2+.0012*np.sum((v-v0)**2)
    v = minimize(fehler, v0, method='L-BFGS-B', bounds=[(5, 80), (8, 95), (0, 60), (-15, 40), (-10, 45), (-10, 50), (-10, 55)]).x; x, dx, y, dy = fk(v); print('zange', np.round(v), 'Abstand mm', round(1000*np.linalg.norm(x-y), 1)); return v
def haelt_muenze(h, G, R=.015):        # coin held by its rim between the pads of thumb and forefinger beside the face
    import motion as Mo; v = zange(h, 2*R); c0 = float(v[0]); Mo.set_pose(h, 'haelt_hoch', 0, arm_R=dict(space='sh', at=(-.020, -.300, .115), dir=(.12, -.22, .95), palm=(.55, -.78, -.10), pole=(.45, .45, -1), curl=(c0, c0+14, c0+24, c0+32), thumb=tuple(map(float, v[3:6])), thumb_in=float(v[6]), joints=(1., float(v[1])/c0, float(v[2])/c0), spread=0))
    for n, inf in (('finger2-3.R', 1.), ('finger1-3.R', .5)): c = G.constraints.new('COPY_LOCATION'); c.target = h.rig; c.subtarget = n; c.head_tail = 1.; c.influence = inf
    c = G.constraints.new('DAMPED_TRACK'); c.target = h.rig; c.subtarget = 'finger2-3.R'; c.head_tail = 1.; c.track_axis = 'TRACK_Z'; G.location = (0, 0, 0); G.rotation_euler = (0, 0, 0)
def dunkle_brille(h, e):               # dark glasses, fixed to the head
    G = []; gm = mat('brillenglas', '#0b0c10', .30, .0); fm = mat('brillenrahmen', '#1a1416', .25, lack=.6); w, hh = .027, .021
    for s in (-1, 1):
        P = [(s*.0335+w*math.copysign(abs(math.cos(a))**.8, math.cos(a)), hh*math.copysign(abs(math.sin(a))**.8, math.sin(a))-.004) for a in np.linspace(0, 2*pi, 48, endpoint=False)]; y = lambda x: -.030+3.2*x*x
        V = [(x, y(x), z) for x, z in P]+[(s*.0335, y(s*.0335)-.0015, -.004)]; G.append(netz('glas', V, np.zeros((0, 4)), gm, tri=[(i, (i+1) % 48, 48) for i in range(48)])); G.append(schlauch([V[i] for i in range(0, 48, 2)], .0019, fm, zyklisch=True)); G.append(schlauch([(s*.060, y(.060), .004), (s*.071, -.012, .005), (s*.077, .030, .004), (s*.079, .075, .001), (s*.078, .095, -.012)], .0019, fm))
    G.append(schlauch([(-.0085, y(.008), .0), (0, y(0)-.002, .003), (.0085, y(.008), .0)], .0017, fm)); g = leer(tuple(e), kinder=G); bpy.context.view_layer.update(); b = next(n for n in ('head', 'Head') if n in h.rig.pose.bones); M0 = g.matrix_world.copy(); c = g.constraints.new('CHILD_OF'); c.target = h.rig; c.subtarget = b; c.inverse_matrix = (h.rig.matrix_world @ h.rig.pose.bones[b].matrix).inverted(); return g
def s11(t):                            # Ruth feels the edge: ridged, smooth, ridged
    import motion as Mo; from actors import eyes; from common import area; N = t.N; fb = t.wort('blinde'); fe = t.wort('ertasten'); fw = t.wort('Wert'); studio(s=1.2, mitte=(0, 0, 1.4), key=.40, fuell=.62, oben='#6fbfe8', unten='#d9f1fc')
    h = mensch('ruth', 'drinnen'); e = eyes(h); br = dunkle_brille(h, e); Mo.idle(h, 0, N, seed=5); gesichtslicht(e, 1.); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'strahlt', fb+4, .8); Mo.look(h, (e[0]+.12, -3, e[2]+.12), 0)
    a = euro('1', .8); G2 = leer(skala=.01, kinder=[a]); a.rotation_euler = (pi/2, 0, 0); haelt_muenze(h, G2, .0116); fc = fe-2
    Q = Vector((3, 0, 1.0)); GG = leer(Q, skala=.01); b = euro('1', 1.3); st = stehend(b, .55); st.parent = GG; R = 1.1625*.01; key(b, 'rotation_euler', [(1, -.4), (fc, -.4), (N, 2.0)], i=2)
    d1 = Matrix.Rotation(.55, 3, 'Z') @ Vector((1, 0, 0)); fr_ = Matrix.Rotation(.55, 3, 'Z') @ Vector((0, -1, 0)); ho, H = hand_('tast', contacts={2: tuple(Q+(d1*-.42+Vector((0, 0, .91)))*(R+.0052)), 1: tuple(Q+(d1*.30-Vector((0, 0, .95)))*(R+.0062))}, wrist=tuple(Q+Vector((.140, .040, .050))), dir=(-.92, -.25, -.22), palm=(-.25, .15, -.95), side='R', curl={3: (0, 34, 40, 22), 4: (0, 42, 48, 26), 5: (0, 50, 56, 30)}, who='oma', sleeve='#a9576b', skin_kw=dict(res=2048))
    L = [area(Q+Vector((-.16, -.22, .22)), Q, .16, 1.5, (1, .96, .9), 'k'), area(Q+Vector((.2, .1, .2)), Q, .1, .9, (.86, .94, 1), 'r'), area(Q+Vector((.12, -.25, .02)), Q, .2, .9, (.95, .97, 1), 'f')]
    for l in L: l.visible_camera = False
    c = kamera([(1, (e[0]-.12, e[1]-1.05, e[2]-.02), (e[0]-.05, e[1], e[2]-.10)), (fc-1, (e[0]-.08, e[1]-.88, e[2]-.04), (e[0]-.045, e[1], e[2]-.095))], 58, hand=.3); sprung(c, fc, N, tuple(Q+Vector((-.020, -.130, .022))), tuple(Q+Vector((-.004, -.108, .018))), tuple(Q+Vector((.004, 0, -.008))), tuple(Q+Vector((.004, 0, -.006))), 60); klein()
