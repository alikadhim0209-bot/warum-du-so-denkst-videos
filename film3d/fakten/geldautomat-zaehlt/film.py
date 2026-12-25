"""Zwei Scheine kleben zusammen: merkt das der Geldautomat? Machine units: 1 = 10 cm. x = depth (customer front at x = 0, rear at 8.5), y = width (the removed side wall is at y = -1.5), z = height.
Way of a note: cassette (pick end at x = PX) -> up the shaft at x = SX -> round the big drum -> left along z = ZB: thickness gauge at MX, diverter at WX, slot at x = 0. The extra compartment hangs below the diverter.
Everything that moves is a function of the frame (anim): notes are real bending sheets recomputed for every frame on the path."""
from kern import *
import kern, bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler
PX, SX, ZB, MX, WX, RT = 5.72, 6.35, 9.6, 4.98, 3.15, .60; KZ = [1.35+1.56*i for i in range(4)]; YS = -1.5; NL, NB = .77, 1.44; FACH = (1.35, 7.62)
GRUEN, FARBEN = 100, [20, 10, 50, 100]
# ================================================================= per-frame animation
ANIM = []
def _tick(sc, *a):
    for fn in ANIM: fn(sc.frame_current)
def start(): ANIM.clear(); bpy.app.handlers.frame_change_pre.clear(); bpy.app.handlers.frame_change_pre.append(_tick)
def anim(fn): ANIM.append(fn); fn(1); return fn
def weich(x): x = np.clip(x, 0, 1); return x*x*(3-2*x)
def lauf(P, art='weich'):              # eased function through (frame, value) points
    def f(x):
        if x <= P[0][0]: return P[0][1]
        for (a, u), (b, v) in zip(P, P[1:]):
            if x <= b:
                q = (x-a)/(b-a); q = weich(q) if art == 'weich' else q if art == 'linear' else 1-(1-q)**3; return u+(v-u)*q
        return P[-1][1]
    return f
def feder_(f, a, amp=1., w=1.1, d=3.5): return 0. if f < a else amp*math.exp(-(f-a)/d)*math.sin((f-a)*w)
# ================================================================= materials
def bildmat(name, img, rau=.5, leucht=0., lack=0.):
    if name in kern._M: return kern._M[name]
    m = mat(name, '#ffffff', rau, lack=lack); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img, check_existing=True); t.extension = 'EXTEND'
    nt.links.new(t.outputs[0], p.inputs['Base Color'])
    if leucht: nt.links.new(t.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = leucht
    return m
def scheinmat(b, seed=1, rueck=False):
    from props_gfx import graphic; return bildmat(f'schein{b}_{seed}_{rueck}', graphic('geldschein', betrag=b, seed=seed), .55)
KANTE = {5: '#b9c0bd', 10: '#d98a80', 20: '#7ea6d6', 50: '#eab06a', 100: '#8fc47c', 200: '#e2c667'}
def stapelmat(b):                      # edge of a pile: fine lines of paper and print
    n = f'stapel{b}'
    if n in kern._M: return kern._M[n]
    m = mat(n, '#f4efe2', .75); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); L = nt.links.new; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (17, .5, 1.6); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = .72; r = nt.nodes.new('ShaderNodeValToRGB')
    E = r.color_ramp.elements; E[0].position = .36; E[1].position = .62; E[0].color = (*rgb(KANTE[b]), 1); E[1].color = (*rgb('#fbf7ea'), 1); e = E.new(.47); e.color = (*[(x+y)/2 for x, y in zip(rgb(KANTE[b]), rgb('#efe6cf'))], 1); L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], nz.inputs[0]); L(nz.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); return m
def bandmat():                         # toothed belt: marks run with the value node 'lauf'
    if 'band' in kern._M: return kern._M['band']
    m = mat('band', '#f3ead2', .6); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); L = nt.links.new; uv = nt.nodes.new('ShaderNodeUVMap'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); v = nt.nodes.new('ShaderNodeValue'); v.name = 'lauf'; a = nt.nodes.new('ShaderNodeMath'); a.operation = 'SUBTRACT'; w = nt.nodes.new('ShaderNodeMath'); w.operation = 'DIVIDE'; w.inputs[1].default_value = .11; k = nt.nodes.new('ShaderNodeMath'); k.operation = 'FRACT'; r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'LINEAR'
    E = r.color_ramp.elements; E[0].position = .0; E[0].color = (*rgb('#c9a765'), 1); E[1].position = .30; E[1].color = (*rgb('#fbf2dc'), 1); e = E.new(.24); e.color = (*rgb('#c9a765'), 1)
    L(uv.outputs[0], s.inputs[0]); L(s.outputs[0], a.inputs[0]); L(v.outputs[0], a.inputs[1]); L(a.outputs[0], w.inputs[0]); L(w.outputs[0], k.inputs[0]); L(k.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); return m
def MM(n):
    F = dict(gehaeuse=dict(farbe='#dfe5ea', rau=.34, lack=.35), innen=dict(farbe='#b8c6d2', rau=.6), wandschnitt=dict(farbe='#ffffff', rau=.5), blau=dict(farbe='#1668d8', rau=.28, lack=.5), blau_tief=dict(farbe='#0d3f8c', rau=.35, lack=.3), kassette=dict(farbe='#23262b', rau=.42, lack=.25, relief=.05, korn=60), kassschnitt=dict(farbe='#4a5058', rau=.55), orange=dict(farbe='#ff7414', rau=.5, lack=.15), orange_g=dict(farbe='#ff6a10', rau=.34, lack=.4), platte=dict(farbe='#46658c', rau=.42, metall=.35, lack=.2),
             stahl=dict(farbe='#d3d8de', rau=.22, metall=1.), edel=dict(farbe='#c3c9d0', rau=.33, metall=1., relief=.05, korn=80), fachgrau=dict(farbe='#8c99a6', rau=.45, lack=.2), fachschnitt=dict(farbe='#c5ced6', rau=.5), schwarz=dict(farbe='#17191c', rau=.4, lack=.2), platine=dict(farbe='#0f7a45', rau=.35, lack=.5), gold=dict(farbe='#e6b84a', rau=.25, metall=1.), papier=dict(farbe='#fdfdfb', rau=.75), sauger=dict(farbe='#1c1d20', rau=.5, lack=.35), dunkel=dict(farbe='#2b323b', rau=.5))
    if n in F: return mat('a_'+n, **F[n])
    return bandmat() if n == 'band' else M(n)
# ================================================================= mesh collector
def rund(w, h, r, c=(0, 0), n=6):      # rounded rectangle outline, ccw
    r = min(r, w/2-1e-4, h/2-1e-4); return [(c[0]+sx*(w/2-r)+r*math.cos(a), c[1]+sz*(h/2-r)+r*math.sin(a)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(np.linspace(a0, a0+90, n))]
def kreis(r, n=48, c=(0, 0), z=0, h=0.): return [(c[0]+q*math.cos(a), c[1]+q*math.sin(a)) for a in np.linspace(0, 2*math.pi, n, endpoint=False) for q in [r+h*math.cos(z*a)]]
class Netz:
    """collects solid parts (own materials) in one mesh"""
    def __init__(s): s.V = []; s.F = []; s.I = []; s.M = []; s.n = 0
    def rein(s, V, F, m, T=None):
        V = np.asarray(V, float); V = V if T is None else V @ np.array(T.to_3x3()).T+np.array(T.translation); m = MM(m) if isinstance(m, str) else m
        if m not in s.M: s.M.append(m)
        s.V.append(V); s.F += [tuple(q+s.n for q in f) for f in F]; s.I += [s.M.index(m)]*len(F); s.n += len(V); return s
    def strang(s, P, a, b, m, f=0., achse='y', T=None, kappe=None, loch=None):
        """extrudes outline P along achse from a to b, bevel f; loch = inner outline with the same number of points (ring)"""
        P = np.array(P, float); n = len(P)
        def innen(P, sgn=1):
            d = np.roll(P, -1, 0)-P; d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; no = np.stack([d[:, 1], -d[:, 0]], 1); k = no+np.roll(no, 1, 0); k /= np.maximum((k*k).sum(1)/2, .55)[:, None]
            return k*(1 if (P[:, 0]*np.roll(P[:, 1], -1)-P[:, 1]*np.roll(P[:, 0], -1)).sum() > 0 else -1)
        k = innen(P); R = [(a, P)] if not f else [(a, P-k*f), (a+f*.3, P-k*f*.3), (a+f, P), (b-f, P), (b-f*.3, P-k*f*.3), (b, P-k*f)]
        if not f: R.append((b, P))
        o = dict(y=lambda h, u, v: (u, h, v), x=lambda h, u, v: (h, u, v), z=lambda h, u, v: (u, v, h))[achse]; V = [o(h, *q) for h, Q in R for q in Q]; e = len(R)-1; F = [(r*n+i, r*n+(i+1) % n, (r+1)*n+(i+1) % n, (r+1)*n+i) for r in range(e) for i in range(n)]
        if loch is None: K = [tuple(range(n))[::-1], tuple(range(e*n, e*n+n))]
        else:
            z = len(V); L = np.array(loch, float); V += [o(h, *q) for h in (a, b) for q in L]; F += [(z+i, z+(i+1) % n, z+n+(i+1) % n, z+n+i) for i in range(n)]; K = [q for i in range(n) for j in [(i+1) % n] for q in ((i, j, z+j, z+i), (e*n+i, e*n+j, z+n+j, z+n+i))]
        s.rein(V, F, m, T); z = s.n-len(V); mk = MM(kappe) if isinstance(kappe, str) else kappe or (MM(m) if isinstance(m, str) else m)
        if mk not in s.M: s.M.append(mk)
        s.F += [tuple(q+z for q in f) for f in K]; s.I += [s.M.index(mk)]*len(K); return s
    def kasten(s, gr, loc, m, r=.03, f=None, T=None): return s.strang(rund(gr[0], gr[2], r, (loc[0], loc[2])), loc[1]-gr[1]/2, loc[1]+gr[1]/2, m, min(r*.6, gr[1]*.3) if f is None else f, 'y', T)
    def walze(s, r, a, b, m, c=(0, 0), achse='y', f=.01, n=40, T=None, z=0, h=0.): return s.strang(kreis(r, n, c, z, h), a, b, m, f, achse, T)
    def dreh(s, P, m, c=(0, 0, 0), achse='y', n=40, T=None):
        W = np.linspace(0, 2*math.pi, n, endpoint=False); V = []; o = dict(y=lambda x, z, h: (x, h, z), z=lambda x, y, h: (x, y, h), x=lambda y, z, h: (h, y, z))[achse]
        for r, h in P: V += [np.add(o(max(r, 1e-5)*math.cos(a), max(r, 1e-5)*math.sin(a), h), c) for a in W]
        return s.rein(V, [(i*n+q, i*n+(q+1) % n, (i+1)*n+(q+1) % n, (i+1)*n+q) for i in range(len(P)-1) for q in range(n)], m, T)
    def rohr(s, P, r, m, n=10, zu=False, T=None):   # tube along points
        P = np.asarray(P, float); G = np.gradient(P, axis=0); G /= np.linalg.norm(G, axis=1)[:, None]; u = np.cross(G[0], (.3, .9, .2)); V = []
        for p, g in zip(P, G): u = u-g*(u @ g); u /= np.linalg.norm(u); w = np.cross(g, u); V += [p+r*(math.cos(a)*u+math.sin(a)*w) for a in np.linspace(0, 2*math.pi, n, endpoint=False)]
        k = len(P); return s.rein(V, [(i*n+q, i*n+(q+1) % n, (i+1)*n+(q+1) % n, (i+1)*n+q) for i in range(k-1) for q in range(n)]+[tuple(range(n)), tuple(range((k-1)*n, k*n))], m, T)
    def fertig(s, name='teil', loc=(0, 0, 0), winkel=33, sauber=True):
        me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(s.V).tolist(), [], s.F); [me.materials.append(m) for m in s.M]; me.polygons.foreach_set('material_index', s.I); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
        if sauber: b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
        me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(winkel); o.location = loc; return o
def kopie(o, loc=None, rot=None): q = o.copy(); bpy.context.scene.collection.objects.link(q); q.location = loc if loc is not None else o.location; q.rotation_euler = rot or o.rotation_euler; return q
def knochen(P, r):                     # path with rounded corners: points (x, z) -> dense polyline
    P = [np.array(p, float) for p in P]; Q = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        u = (a-b)/np.linalg.norm(a-b); w = (c-b)/np.linalg.norm(c-b); th = math.acos(np.clip(u @ w, -1, 1)); rr = r if np.isscalar(r) else r[len(Q) % len(r)]; t = min(rr/math.tan(th/2), .48*np.linalg.norm(a-b), .48*np.linalg.norm(c-b)); q = t*math.tan(th/2)
        if th > 3.1: Q.append(b); continue
        m = b+(u+w)/np.linalg.norm(u+w)*q/math.sin(th/2); A = b+u*t-m; B = b+w*t-m; g = math.acos(np.clip(A @ B/q/q, -1, 1)); Q += [m+(A*math.sin((1-k)*g)+B*math.sin(k*g))/math.sin(g) for k in np.linspace(0, 1, 14)]
    return np.array(Q+[P[-1]])
class Weg:
    """arc length parametrised path in the x-z plane"""
    def __init__(s, P, r=.3): s.P = knochen(P, r); s.L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(s.P, axis=0), axis=1))]); s.l = s.L[-1]; s.d0 = s.P[1]-s.P[0]; s.d0 /= np.linalg.norm(s.d0); s.d1 = s.P[-1]-s.P[-2]; s.d1 /= np.linalg.norm(s.d1)
    def __call__(s, q):
        q = np.asarray(q, float); p = np.stack([np.interp(q, s.L, s.P[:, 0]), np.interp(q, s.L, s.P[:, 1])], -1); return p+np.minimum(q, 0)[..., None]*s.d0+np.maximum(q-s.l, 0)[..., None]*s.d1
    def bei(s, x=None, z=None):         # arc length at which x or z is reached first
        k = s.P[:, 0]-x if x is not None else s.P[:, 1]-z; i = np.nonzero(np.sign(k[:-1]) != np.sign(k[1:]))[0][0]; return s.L[i]+(s.L[i+1]-s.L[i])*abs(k[i])/(abs(k[i])+abs(k[i+1]))
# ================================================================= notes
def _uv(me, nu, nv):                    # u runs along the travel (0.77), v across (1.44); picture lies with its long side across
    pass
def schein(fn, b=GRUEN, seed=1, d=.008, nu=28, nv=14, rand='#f6f1e2'):
    """bending sheet. fn(f) -> (nu, nv, 3) middle surface (first index = travel direction, second = across) or None = hidden"""
    A = lambda i, j: i*nv+j; n = nu*nv; F = []; U = []; I = []; uv = lambda i, j: (j/(nv-1), i/(nu-1))
    for i in range(nu-1):
        for j in range(nv-1):
            q = [(i, j), (i+1, j), (i+1, j+1), (i, j+1)]; F.append([A(*x) for x in q]); U += [(1-uv(*x)[0], uv(*x)[1]) for x in q]; I.append(0); q = q[::-1]; F.append([n+A(*x) for x in q]); U += [uv(*x) for x in q]; I.append(0)
    R = [(i, 0) for i in range(nu)]+[(nu-1, j) for j in range(1, nv)]+[(i, nv-1) for i in range(nu-2, -1, -1)]+[(0, j) for j in range(nv-2, 0, -1)]
    for x, y in zip(R, R[1:]+R[:1]): F.append([A(*x), n+A(*x), n+A(*y), A(*y)]); U += [(0, 0)]*4; I.append(1)
    me = bpy.data.meshes.new('schein'); me.from_pydata([(0, 0, 0)]*(2*n), [], F); me.materials.append(scheinmat(b, seed)); me.materials.append(mat('scheinrand'+rand, rand, .8)); me.polygons.foreach_set('material_index', I); me.polygons.foreach_set('use_smooth', [i == 0 for i in I]); l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.array(U, 'f4').ravel()); o = bpy.data.objects.new('schein', me); bpy.context.scene.collection.objects.link(o); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(50)
    def setze(f):
        C = fn(f); o.hide_render = C is None
        if C is None: return
        C = np.asarray(C, float); N = np.cross(np.gradient(C, axis=0), np.gradient(C, axis=1)); N /= np.maximum(np.linalg.norm(N, axis=2), 1e-9)[..., None]; me.vertices.foreach_set('co', np.concatenate([C+N*d/2, C-N*d/2]).astype('f4').ravel()); me.update()
    anim(setze); return o
def am_weg(w, s, nu=28, nv=14, hoch=0., wellig=.006, seed=0, y=0.):
    """note with its middle at arc length s; hoch = distance from the path (normal), number or function(U, V)"""
    u = np.linspace(-NL/2, NL/2, nu); v = np.linspace(-NB/2, NB/2, nv); p = w(s+u); g = w(s+u+.004)-w(s+u-.004); g /= np.linalg.norm(g, axis=1)[:, None]; n = np.stack([g[:, 1], -g[:, 0]], 1); U, V = np.meshgrid(u, v, indexing='ij'); h = hoch(U, V) if callable(hoch) else hoch
    h = h+wellig*np.sin(U*5+V*3.1+seed)*np.cos(V*4.2+seed*2); C = np.empty((nu, nv, 3)); C[..., 0] = p[:, :1]+n[:, :1]*h; C[..., 1] = V+y; C[..., 2] = p[:, 1:]+n[:, 1:]*h; return C
def eck(U, V, oben=.10, ecke=-1, l=.42):    # opening of the free front corner (front = +U)
    a = np.clip((U/NL+ecke*V/NB-(.5-l))/l, 0, 1); return oben*a**1.7
def fahrend(w, s, **k): kw = dict(b=k.pop('b', GRUEN), seed=k.pop('sd', 1), d=k.pop('d', .008)); return schein(lambda f: None if s(f) is None else am_weg(w, s(f), **k), **kw)
def paar(w, s, auf=lambda f: .06, dicht=.012, d=.008, versatz=.07, b=GRUEN, rolle=None, ecke=-1):
    """two notes stuck together: the second lies on top, shifted, its front corner stands open by auf(f)"""
    k = lambda f, h: None if s(f) is None else h(f)
    a = schein(lambda f: k(f, lambda f: am_weg(w, s(f), hoch=-dicht*.5)), b, 1, d); c = schein(lambda f: k(f, lambda f: am_weg(w, s(f)-versatz, hoch=lambda U, V: dicht*.5+eck(U, V, auf(f), ecke), y=.035)), b, 2, d); return a, c
def stapel(b, L, d=.030, seed=1, vorn=True, name='stapel'):
    """pile of upright notes: faces look to +x, front face at x = 0, reaches back to -L"""
    rng = random.Random(seed); V = []; F = []; n = int(L/d); k = 0; me = Netz(); E = stapelmat(b)
    for i in range(n):
        x1 = -i*d; x0 = x1-d*.80; dy = rng.gauss(0, .011); dz = max(0, rng.gauss(.004, .008)); t = rng.gauss(0, .006); me.rein([(x, y+dy, z+dz+t*y) for x in (x0, x1) for y, z in ((-NB/2, 0), (NB/2, 0), (NB/2, NL), (-NB/2, NL))], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], E)
    o = me.fertig(name, sauber=False); o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons)); T = [o]
    if vorn: q = schein(lambda f: _stehend(0.004), b, seed % 4+1, .006, 4, 4); T.append(q)
    return T
def _stehend(x, z0=0., nu=4, nv=4): U, V = np.meshgrid(np.linspace(0, NL, nu), np.linspace(-NB/2, NB/2, nv), indexing='ij'); return np.stack([np.full_like(U, x), V, U+z0], -1)
# ================================================================= rollers, belts
DREHT = []                              # (object, radius, sense)
def rolle(r, b, name='rolle', gummi='orange', zahn=0, teile=1, achse=(-.62, 1.0)):
    """ribbed rubber roll(s) with steel hub on a shaft along y, origin on the axis"""
    n = Netz(); z = zahn or max(14, int(r*110)); B = b/teile; ab = np.linspace(-(b*1.5 if teile > 1 else 0), (b*1.5 if teile > 1 else 0), teile)
    for y in ab:
        n.strang(kreis(r-.012, z*4, z=z, h=.010), y-B/2, y+B/2, gummi, .012); n.walze(r*.60, y-B/2-.018, y+B/2+.018, 'stahl', f=.008, n=32)
        for a in np.linspace(0, 2*math.pi, 5, endpoint=False): n.walze(r*.10, y-B/2-.026, y-B/2-.012, 'schwarz', (r*.40*math.cos(a), r*.40*math.sin(a)), f=.003, n=12)
    n.walze(r*.22, achse[0], achse[1], 'stahl', f=.01, n=20); o = n.fertig(name); o['r'] = r; return o
def setz(o, x, z, sinn=1, y=0., neu=True): q = kopie(o) if neu else o; q.location = (x, y, z); q.hide_render = False; DREHT.append((q, o['r'], sinn)); return q
def riemen(A, B, r, ys=(-.45, 0, .45), b=.13, d=.022, sinn=1):
    """flat belts round two rollers of radius r with centres A, B (x, z)"""
    A, B = np.array(A, float), np.array(B, float); g = (B-A)/np.linalg.norm(B-A); a = math.atan2(g[1], g[0]); o = lambda R: [(*(B+R*np.array((math.cos(t), math.sin(t)))),) for t in np.linspace(a-math.pi/2, a+math.pi/2, 14)]+[(*(B+R*np.array((-g[1], g[0]))+(A-B)*k),) for k in np.linspace(0, 1, 22)[1:-1]]+[(*(A+R*np.array((math.cos(t), math.sin(t)))),) for t in np.linspace(a+math.pi/2, a+1.5*math.pi, 14)]+[(*(A+R*np.array((g[1], -g[0]))+(B-A)*k),) for k in np.linspace(0, 1, 22)[1:-1]]
    P, Q = np.array(o(r+d)), np.array(o(r)); n = len(P); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([P, P[:1]]), axis=0), axis=1))]); L = L/L[-1]*round(L[-1]/.11)*.11; V = []; F = []; U = []
    for y in ys:
        k = len(V); V += [(x, yy, z) for R in (P, Q) for yy in (y-b/2, y+b/2) for x, z in R]
        for i in range(n):
            j = (i+1) % n
            for a0, a1 in ((0, 1), (2, 3), (0, 2), (1, 3)): F.append((k+a0*n+i, k+a0*n+j, k+a1*n+j, k+a1*n+i)); U += [(sinn*L[i], 0), (sinn*L[i+1], 0), (sinn*L[i+1], 1), (sinn*L[i], 1)]
    me = bpy.data.meshes.new('riemen'); me.from_pydata(V, [], F); me.materials.append(bandmat()); l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.array(U, 'f4').ravel()); b_ = bmesh.new(); b_.from_mesh(me); bmesh.ops.recalc_face_normals(b_, faces=b_.faces); b_.to_mesh(me); b_.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = bpy.data.objects.new('riemen', me); bpy.context.scene.collection.objects.link(o); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(40); return o
def antrieb(weg):                       # weg(f) = distance the notes have travelled: turns all rollers and moves the belt marks
    D = list(DREHT); v = bandmat().node_tree.nodes['lauf']
    def f_(f):
        s = weg(f); v.outputs[0].default_value = s
        for o, r, q in D: o.rotation_euler.y = q*s/r
    anim(f_)
# ================================================================= gauge
def _zifferblatt():
    from PIL import Image, ImageDraw, ImageFont; import props_gfx as G; p = kern.W+'/geldautomat_uhr.png'; os.makedirs(kern.W, exist_ok=True); S = 1024; im = Image.new('RGB', (S, S), (252, 252, 250)); d = ImageDraw.Draw(im); c = S/2
    seg = lambda a, b, R0, R1, col: (d.pieslice([c-R1, c-R1, c+R1, c+R1], a-90, b-90, fill=col), d.ellipse([c-R0, c-R0, c+R0, c+R0], fill=(252, 252, 250)))
    seg(-28, 28, 285, 440, (38, 188, 84)); d.pieslice([c-440, c-440, c+440, c+440], 52-90, 128-90, fill=(230, 34, 36)); d.ellipse([c-285, c-285, c+285, c+285], fill=(252, 252, 250))
    for a in range(-130, 131, 10):
        t = math.radians(a-90); l = 70 if a % 30 == 0 else 38; d.line([c+math.cos(t)*470, c+math.sin(t)*470, c+math.cos(t)*(470-l), c+math.sin(t)*(470-l)], fill=(30, 34, 40), width=12 if l > 50 else 6)
    for a, s, col in ((0, '1', (20, 140, 60)), (90, '2', (205, 26, 30))): t = math.radians(a-90); d.text((c+math.cos(t)*215, c+math.sin(t)*215), s, font=G.F('inter9', 170), fill=col, anchor='mm')
    im.save(p); return p
def scheibe(r, y, img, c=(0, 0), leucht=0., name='scheibe'):   # picture disc looking to -y
    n = 64; V = [(c[0], y, c[1])]+[(c[0]+r*math.cos(a), y, c[1]+r*math.sin(a)) for a in np.linspace(0, 2*math.pi, n, endpoint=False)]; me = bpy.data.meshes.new(name); me.from_pydata(V, [], [(0, 1+i, 1+(i+1) % n) for i in range(n)]); l = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for k in p.loop_indices: v = V[me.loops[k].vertex_index]; l.data[k].uv = (.5+.5*(v[0]-c[0])/r, .5+.5*(v[2]-c[1])/r)
    me.materials.append(bildmat('b_'+os.path.basename(img), img, .35, leucht, .3)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
HE, HZ = .055, .125                     # lift of the gauge roller for one / two notes (exaggerated)
def messstelle(hub, r=.13):
    """fixed roller below, spring loaded feeler roller above, dial gauge. hub(f) = lift. Returns the dial needle"""
    x = MX; ru = rolle(r, 1.0, 'messrolle_u', 'edel', 60); setz(ru, x, ZB-r-.004, -1, neu=False); ro = rolle(r, .34, 'tastrolle', 'orange', 22, 1, (-.30, .30)); DREHT.append((ro, r, 1)); y0 = -.50; Y = -.62
    gp = np.array((x+.62, ZB+.36)); a0 = math.atan2(ZB+r-gp[1], x-gp[0]); La = math.hypot(ZB+r-gp[1], .62); n = Netz()      # forked lever, origin in the pivot
    for y in (-.27, .27):
        P = [(-La, 0), (0, 0)]; n.strang([(-La+.075*math.cos(t), .075*math.sin(t)) for t in np.linspace(math.pi/2, 1.5*math.pi, 14)]+[(.09*math.cos(t), .09*math.sin(t)) for t in np.linspace(-math.pi/2, math.pi/2, 14)], y-.025, y+.025, 'edel', .008)
    n.walze(.045, -.36, 1., 'stahl', n=20); n.walze(.07, -.34, -.30, 'schwarz', n=6, f=.006); n.kasten((.10, .56, .05), (-La*.55, 0, .05), 'edel', .015); he = n.fertig('hebel', (gp[0], 0, gp[1]))
    fz = lambda n_, L, R, w, d: [(R*math.cos(q*w*2*math.pi), R*math.sin(q*w*2*math.pi), q*L) for q in np.linspace(0, 1, n_)]
    F = Netz().rohr(fz(150, 1., .055, 7, .012), .013, 'stahl', 8).fertig('druckfeder', (gp[0]-La*.42, 0, 0), sauber=False)
    zx, zz = x-.02, ZB+1.32; R = .56; g = Netz(); g.dreh([(R-.045, Y+.02), (R-.045, Y-.05), (R-.02, Y-.075), (R+.02, Y-.07), (R+.05, Y-.03), (R+.05, Y+.18), (R, Y+.22), (0, Y+.22)], 'edel', (zx, 0, zz), n=72); g.dreh([(.085, zz-R-.22), (.085, zz-R-.02), (.11, zz-R), (.11, zz-R+.1)], 'edel', (zx, Y+.10, 0), 'z', 28); g.kasten((.30, .95, .16), (zx, Y+.68, zz), 'dunkel', .03); g.walze(.035, zz-R-.23, zz-R-.12, 'schwarz', (zx, Y+.10), 'z'); g.kasten((.16, 1.2, .16), (gp[0]-La*.42, .42, gp[1]+.36), 'dunkel', .03); g.fertig('messuhr'); scheibe(R-.03, Y-.0, _zifferblatt(), (zx, zz), .25)
    ta = Netz(); ta.walze(.032, 0, .62, 'stahl', achse='z', n=20); ta.dreh([(0, -.03), (.03, -.02), (.045, .02), (.032, .05)], 'orange_g', achse='z', n=20); ta.kasten((.10, .50, .045), (0, .20, -.05), 'edel', .012); st = ta.fertig('taster', (zx, Y+.10, 0))
    z = Netz(); z.strang([(-.030, -.10), (.030, -.10), (.017, .38), (0, .46), (-.017, .38)], Y-.045, Y-.030, 'schwarz', .003); z.walze(.055, Y-.06, Y-.02, 'edel', n=24); ze = z.fertig('zeiger', (zx, 0, zz)); ze.rotation_mode = 'XYZ'
    lampe = Netz().dreh([(.075, -.05), (.075, .02), (.05, .06), (0, .075)], mat('ampel', '#22c455', leucht=1.2), achse='z', n=28).fertig('lampe', (zx+.0, Y+.1, zz+R+.09)); lm = kern._M['ampel']; lp = next(q for q in lm.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
    def f_(f):
        h = hub(f); q = math.asin(h/La*.98); he.rotation_euler.y = -(a0+math.pi)+q*1.0 if False else 0; dz = h; ang = a0+math.pi; b = math.atan2((gp[1]-(ZB+r+h)), .62); he.rotation_euler.y = -b; cx = gp[0]-La*math.cos(b); cz = gp[1]-La*math.sin(b); ro.location = (cx, 0, cz); st.location.z = cz+.09; zf = gp[1]-La*.42*math.sin(b)+.07; F.location.z = zf; F.scale.z = gp[1]+.29-zf
        w = -120+120*min(1, h/HE) if h < HE else 90*min(1.4, (h-HE)/(HZ-HE)); ze.rotation_euler.y = math.radians(w); c = (*rgb('#ff2018' if h > (HE+HZ)/2 else '#22d458' if h > HE*.7 else '#5a6a60'), 1); lp.inputs['Emission Color'].default_value = c; lp.inputs['Base Color'].default_value = c; lp.inputs['Emission Strength'].default_value = 2.2 if h > HE*.7 else .1
    anim(f_); return dict(zeiger=ze, zentrum=(zx, zz), lampe=lampe)
def hubkurve(w, laufe, h1=HE, zittern=.004, auf=.05):
    """lift of the feeler from the notes that pass: laufe = [(s function, height)]"""
    sm = w.bei(x=MX)
    def h(f):
        v = 0.
        for s, H in laufe:
            q = s(f)
            if q is None: continue
            u = NL/2-abs(q-sm); v = max(v, H*weich(u/auf+.5))
        return v+(zittern*math.sin(f*2.1)*(v > HE*.5))
    return h
# ================================================================= diverter
def weiche(auf):
    """orange comb wedge, hinge at (WX, ZB-.07), points to the right; auf(f) 0 = way to the slot, 1 = tips up, way down"""
    n = Netz()
    for y in (-.62, -.225, .225, .62): n.strang([(-.10, -.02), (-.06, .055), (.02, .075), (1.0, .055), (1.06, .043), (1.0, .030), (.72, -.02), (.42, -.12), (.16, -.24), (-.02, -.27), (-.10, -.16)], y-.075, y+.075, 'orange_g', .014)
    n.walze(.055, -.80, 1.0, 'stahl', n=24); n.kasten((.12, 1.36, .10), (.12, 0, -.13), 'orange_g', .03); n.walze(.09, -.82, -.76, 'schwarz', n=6, f=.008); o = n.fertig('weiche', (WX, 0, ZB-.085)); anim(lambda f: setattr(o, 'rotation_euler', (0, math.radians(-21*auf(f)), 0))); return o
# ================================================================= paths
def weg_kassette(i): z = KZ[i]+.2; return Weg([(PX+.03, z), (PX+.03, z+NL*.9), (SX, z+NL*1.75), (SX, ZB), (WX+1.1, ZB), (-3., ZB)], [.5, .5, RT, .1])
def weg_unten(): return Weg([(PX+2, ZB), (WX+1.0, ZB), (WX+.45, ZB-.30), (WX-.28, ZB-1.35), (WX-.30, ZB-2.4)], .55)
def weg_gerade(): return Weg([(PX+3, ZB), (-4., ZB)], .1)
# ================================================================= cassette
def huelle(gr, w, m, ms, offen_y=True):
    """box shell with real wall thickness w, side at -y removed (cut face light), top closed. origin: x 0..gx, y -gy/2..gy/2, z 0..gz"""
def kassette(i=0, b=20, stapel_L=3.0, feder=True, led=True, griff=True, druck=lambda f: 0., seed=1):
    """45 x 20 x 13.5 cm, pick end at x = 4.5; near side wall cut away. Returns dict with the moving parts"""
    vor = set(bpy.data.objects); X, B, H, w = 4.5, 1.0, 1.36, .075; n = Netz(); ka, ks = 'kassette', 'kassschnitt'; y0 = -B
    n.strang([(0, 0), (X, 0), (X, H), (0, H)], y0, B, ka, 0, loch=[(w, w), (X-w, w), (X-w, H-w), (w, H-w)], kappe=ks)                 # ring wall, cut face in front
    n.strang([(0, 0), (X, 0), (X, H), (0, H)], B-.002, B+w, ka, .01); o = n.fertig('kassette')
    f = strang_obj([(-.79, .17), (.79, .17), (.79, 1.6), (-.79, 1.6)], X-.30, X+.4, 'x', ka); bohren(o, f); o = mesh(o); bpy.data.objects.remove(f); o.name = 'kassette'; o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons))
    d = Netz()
    for y in (-.35, .35): d.kasten((X-.4, .06, .06), (X/2, y, w+.02), 'stahl', .012)                                     # slide rails under the pile
    for x in np.linspace(.30, X-.45, 9): d.kasten((.05, 2.0, .035), (x, 0, H+.012), ka, .01)                              # ribs on top
    for x in (.12, X-.12): [d.dreh([(.045, y0-.022), (.045, y0-.006), (.036, y0)], 'stahl', (x, 0, z), n=6) for z in (.035, H-.035)]
    if griff: d.rohr([(0, y, z) for y, z in ()] or [(-.0, -.42, .68), (-.18, -.42, .68), (-.26, -.34, .68), (-.27, 0, .68), (-.26, .34, .68), (-.18, .42, .68), (0, .42, .68)], .055, 'edel')
    d.fertig('kasstteile')
    lm = mat(f'led{i}', KANTE[b], .4, leucht=.0); L = Netz().kasten((X-.5, .05, .055), (X/2, y0-.012, H-.037), lm, .02).fertig('led'); S = stapel(b, stapel_L, seed=seed); pl = Netz().kasten((.09, 1.66, 1.02), (0, 0, w+.54), 'orange_g', .03).kasten((.10, .9, .5), (-.09, 0, w+.54), 'dunkel', .03).fertig('druckplatte')
    fe = [Netz().rohr([(q, .16*math.cos(q*9*2*math.pi), .16*math.sin(q*9*2*math.pi)) for q in np.linspace(0, 1, 220)], .02, 'stahl', 8).fertig('feder', (w, y, w+.54), sauber=False) for y in (-.45, .45)]
    def f_(f):
        x = X-w-.02+druck(f)
        for q in S: q.location = (x, 0, w+.05)
        xp = x-stapel_L-.06; pl.location.x = xp
        for q in fe: q.scale.x = max(.05, xp-w-.13)
    anim(f_); teile = [q for q in bpy.data.objects if q not in vor]; g = gruppe([q for q in teile if q.parent is None], name=f'kass{i}'); return dict(g=g, stapel=S, led=next(q for q in lm.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'], teile=teile)
def strang_obj(P, a, b, achse, m, f=0.): return Netz().strang(P, a, b, m, f, achse).fertig('werkzeug')
def knitter(x, y, z, dreh_, seed, b, gross=.10, kipp=(0, 0), riss=False):   # one crumpled note lying at (x, y, z)
    r = np.random.default_rng(seed); nu, nv = 24, 36; U, V = np.meshgrid(np.linspace(-NL/2, NL/2, nu), np.linspace(-NB/2, NB/2, nv), indexing='ij'); h = np.zeros_like(U)
    for k in range(7): a = r.uniform(0, 6.3); q = r.uniform(3, 9); h += gross*r.uniform(.2, .5)*np.abs(((U*math.cos(a)+V*math.sin(a))*q/3+r.uniform(0, 9)) % 2-1)
    h -= h.min(); h += r.uniform(-.1, .1)*U+gross*1.4*(V/NB)**2; c, s = math.cos(dreh_), math.sin(dreh_); C = np.stack([x+c*U-s*V, y+s*U+c*V, z+h+kipp[0]*U+kipp[1]*V], -1); return schein(lambda f: C, b, seed % 4+1, .007, nu, nv)
def extrafach(deckel=None, voll=5, dazu=False):
    """grey box 30 x 18 x 11 cm at FACH, near wall cut away. deckel(f) 0 open .. 1 closed or None (no lid)"""
    x0, z0 = FACH; X, B, H, w = 3.0, .92, 1.12, .07; n = Netz(); n.strang([(x0, z0+H), (x0, z0), (x0+X, z0), (x0+X, z0+H), (x0+X-w, z0+H), (x0+X-w, z0+w), (x0+w, z0+w), (x0+w, z0+H)], -B, B, 'fachgrau', 0, kappe='fachschnitt'); n.strang(rund(X, H, .02, (x0+X/2, z0+H/2)), B-.01, B+w, 'fachgrau', .01); n.kasten((X+.10, .07, .09), (x0+X/2, B+.03, z0+H), 'fachgrau', .03)
    for x in (x0-.02, x0+X+.02): n.kasten((.09, 2*B, .08), (x, 0, z0+H), 'fachgrau', .03)
    for x in np.linspace(x0+.4, x0+X-.4, 6): n.kasten((.06, .04, H-.2), (x, B-.02, z0+H/2), 'fachgrau', .015)
    n.fertig('extrafach')
    rng = random.Random(4); Q = [(x0+.75, .12, 0, .3, 10), (x0+1.55, -.15, .06, 1.3, 20), (x0+2.2, .1, .02, -.5, 50), (x0+1.05, -.05, .14, 2.1, 20), (x0+1.9, .12, .20, .8, 10), (x0+1.35, .05, .26, -.2, 50)]
    [knitter(x, y, z0+w+z, d-.0, 11+k, b, .13) for k, (x, y, z, d, b) in enumerate(Q[:voll])]
    if dazu:                            # the stuck pair from before lies on top
        for k in (0, 1): knitter(x0+1.62-.06*k, -.10+.05*k, z0+w+.50+.02*k, .32, 40, GRUEN, .06)
    if deckel:
        d = Netz(); d.kasten((X+.06, 1.86, .07), (0, -.93, 0), 'fachgrau', .025); d.kasten((1.1, .16, .10), (0, -1.82, .03), 'orange_g', .04); d.walze(.05, -X/2, X/2, 'stahl', (.0, .0), 'x')
        for x in np.linspace(-1.1, 1.1, 5): d.kasten((.05, 1.5, .03), (x, -.9, .045), 'fachgrau', .012)
        o = d.fertig('deckel', (x0+X/2, B+.02, z0+H+.07)); anim(lambda f: setattr(o, 'rotation_euler', (math.radians(-108*(1-deckel(f))), 0, 0))); return o
# ================================================================= mechanism between cassettes and slot
def transport(unten=True, x0=.30, platte=True, schacht=True):
    
    r3 = _dreier(.10); T = []
    def paar_(x, z=ZB): setz(r3, x, z+.128, 1); setz(r3, x, z-.128, -1)
    paar_(5.42)
    A, B_ = 4.45, x0+.05                                           # upper run without a gap, lower run open above the compartment
    setz(r3, A, ZB+.128, 1); setz(r3, 2.95, ZB+.128, 1); setz(r3, 1.6, ZB+.128, 1); setz(r3, B_, ZB+.128, 1); riemen((B_, ZB+.128), (A, ZB+.128), .10, (-.45, .45), sinn=-1); setz(r3, 4.45, ZB-.128, -1); setz(r3, 2.92, ZB-.128, -1); setz(r3, 1.6, ZB-.128, -1); setz(r3, B_, ZB-.128, -1); riemen((B_, ZB-.128), (2.92, ZB-.128), .10, sinn=1)
    if schacht:
        tr = rolle(RT-.02, .30, 'trommel', 'orange', 46, 1, (-.62, 1.0)); tr3 = kopie(tr); bpy.data.objects.remove(tr3); setz(tr, SX-RT, ZB-RT, -1, neu=False)
        for y in (-.42, .42): setz(rolle(RT-.02, .16, 'trommel2', 'orange', 46), SX-RT, ZB-RT, -1, y=0, neu=False).data.transform(Matrix.Translation((0, y, 0)))
        g = Netz(); a = np.linspace(-.05, math.pi/2+.02, 30); m = (SX-RT, ZB-RT)                                                  # curved outer guide
        for y in (-.62, -.21, .21, .62): g.strang([(m[0]+(RT+.05)*math.cos(q), m[1]+(RT+.05)*math.sin(q)) for q in a]+[(m[0]+(RT+.11)*math.cos(q), m[1]+(RT+.11)*math.sin(q)) for q in a[::-1]], y-.045, y+.045, 'edel', .006)
        for q in (.35, 1.2): g.walze(.03, -.68, 1., 'stahl', (m[0]+(RT+.12)*math.cos(q), m[1]+(RT+.12)*math.sin(q)), n=16)
        g.fertig('leitblech'); setz(r3, SX+.128, 8.75, 1); setz(r3, SX+.128, 1.7, 1); [setz(r3, SX+.128, z, 1) for z in (3.4, 5.1, 6.8)]; riemen((SX+.128, 1.7), (SX+.128, 8.75), .10, (-.45, .45), sinn=-1)
        ab = rolle(.16, .26, 'abzug', 'orange', 18, 1, (-.55, 1.0)); ab.hide_render = True
        for i, z in enumerate(KZ): setz(ab, PX+.20, z+.42, -1); setz(r3, SX-.128, z+1.45, -1); setz(r3, SX-.128, z+1.80 if i < 3 else 8.55, -1); riemen((SX-.128, z+1.45), (SX-.128, z+1.80 if i < 3 else 8.55), .10, sinn=1)
    if platte:
        p = Netz(); q = [(x0-.1, ZB-.55), (SX-.95, ZB-.55), (SX-.60, ZB-.9), (SX-.60, 1.2), (SX+.55, 1.2), (SX+.55, ZB+.72), (SX+.2, ZB+1.0), (x0-.1, ZB+1.0)] if schacht else [(x0-.1, ZB-.55), (8.2, ZB-.55), (8.2, ZB+1.0), (x0-.1, ZB+1.0)]
        p.strang(q, 1.0, 1.07, 'platte', .02)
        for x, z in [(x0+.12, ZB-.38), (2.2, ZB-.40), (x0+.12, ZB+.82), (1.8, ZB+.82), (3.4, ZB+.82), (5.9, ZB+.8)]+([(SX+.40, z) for z in np.arange(1.6, 9, 1.2)]+[(SX-.45, z) for z in np.arange(2.2, 9, 1.56)] if schacht else []): p.dreh([(0, .955), (.055, .955), (.07, .97), (.07, 1.0)], 'stahl', (x, 0, z), n=20); p.kasten((.10, .02, .018), (x, .955, z), 'schwarz', .004)
        p.fertig('grundplatte')
        if schacht or True:                                                                                                      # motor with timing belt behind the head, cable loom
            m = Netz(); m.walze(.30, .30, .94, 'schwarz', (1.05, ZB+.62), f=.03); m.walze(.31, .42, .50, 'edel', (1.05, ZB+.62)); m.walze(.05, .10, .30, 'stahl', (1.05, ZB+.62)); m.walze(.13, .14, .26, 'edel', (1.05, ZB+.62), z=18, h=.008, n=72); m.fertig('motor')
    return T
def _dreier(r):                         # three narrow rolls on one shaft
    n = Netz(); z = 16
    for y in (-.45, 0, .45): n.strang(kreis(r-.006, z*4, z=z, h=.005), y-.09, y+.09, 'orange', .01); n.walze(r*.55, y-.105, y+.105, 'stahl', f=.006, n=24)
    n.walze(.032, -.70, 1.0, 'stahl', n=16, f=.008); n.walze(.055, -.70, -.665, 'schwarz', n=6, f=.006); o = n.fertig('rollensatz'); o['r'] = r; o.hide_render = True; o.location = (0, 40, 0); return o
# ================================================================= housing
def _aussen(): return [(.12, 0), (0, .12), (0, 10.95), (.70, 14.45), (.85, 14.75), (1.15, 14.9), (8.30, 14.9), (8.5, 14.7), (8.5, .12), (8.38, 0)]
def _ein(P, d):
    P = np.array(P, float); g = np.roll(P, -1, 0)-P; g /= np.linalg.norm(g, axis=1)[:, None]; n = np.stack([-g[:, 1], g[:, 0]], 1); s = 1 if (P[:, 0]*np.roll(P[:, 1], -1)-P[:, 1]*np.roll(P[:, 0], -1)).sum() > 0 else -1; k = n+np.roll(n, 1, 0); k /= ((k*k).sum(1)/2)[:, None]; return (P+k*d*s).tolist()
NEIG = math.atan2(.70, 3.5)
def gehaeuse(wand=None, klappe=lambda f: 0., gesicht=None, bon=None, tiefe=3.5, schlitz_offen=True):
    """shell with 1.2 cm walls, blue front, tilted screen with a pixel face, slot with shutter, receipt slit above it. wand(f) = (dx, dy) of the side panel or None (removed)"""
    A = _aussen(); w = .12; n = Netz(); n.strang(A, YS, tiefe, 'gehaeuse', 0, loch=_ein(A, w), kappe='wandschnitt'); n.strang(A, tiefe-.01, tiefe+w, 'gehaeuse', .02); o = n.fertig('gehaeuse', winkel=25)
    for p in o.data.polygons:                                   # inside faces get their own paint
        c = p.center; x, z = c.x, c.z
        if abs(c.y-(YS+tiefe)/2) < .3 and .1 < x < 8.4 and .1 < z < 14.8: p.material_index = len(o.data.materials)-1 if False else p.material_index
    fr = Netz(); F0 = [(-.05, 8.55), (-.05, 10.95), (.655, 14.47), (.80, 14.80), (1.13, 14.95), (1.9, 14.95), (1.9, 14.89), (1.15, 14.89), (.86, 14.74), (.71, 14.44), (.01, 10.94), (.01, 8.55)]; fr.strang(F0, YS, tiefe+w, 'blau', 0); f = fr.fertig('front', winkel=25)
    lw = [strang_obj(rund(1.86, .34, .06, (0, ZB)), -.4, .5, 'x', 'dunkel'), strang_obj(rund(.92, .07, .02, (0, BONZ)), -.4, .5, 'x', 'dunkel')]+([strang_obj([(YS-.2, ZB-.32), (-.9, ZB-.32), (-.9, ZB+.32), (YS-.2, ZB+.32)], -.3, .3, 'x', 'dunkel')] if schlitz_offen else []); sb = Netz().kasten((.5, 3.6, 2.9), (0, 0, 0), 'dunkel', .1).fertig('sw'); sb.location = (.35, 1.0, 12.75); sb.rotation_euler = (0, NEIG, 0); bpy.context.view_layer.update()
    for q in (o, f): bohren(q, *lw, sb)
    o = mesh(o); f = mesh(f); [q.data.polygons.foreach_set('use_smooth', [False]*len(q.data.polygons)) for q in (o, f)]; [bpy.data.objects.remove(q) for q in lw+[sb]]; T = [o, f]; i = Netz(); I = _ein(A, w+.004); i.strang(I, YS+.02, tiefe-.02, 'innen', 0, loch=_ein(A, w+.012)); q = i.fertig('auskleidung'); wz = strang_obj([(-1.6, ZB-.4), (1.6, ZB-.4), (1.6, BONZ+.2), (-1.6, BONZ+.2)], -.5, .5, 'x', 'dunkel'); w2 = strang_obj([(-1.0, 11.2), (3.0, 11.2), (3., 14.3), (-1., 14.3)], -.5, 1.2, 'x', 'dunkel'); bohren(q, wz, w2); q = mesh(q); bpy.data.objects.remove(wz); bpy.data.objects.remove(w2); T.append(q)
    b = Netz(); b.kasten((.03, 5.0, 9.0), (0, 0, 0), 'innen', .01) if False else None; b.strang(_ein(A, w+.02), tiefe-.03, tiefe-.01, 'innen', 0); T.append(b.fertig('rueckwand'))
    s = Netz(); s.strang(rund(2.2, .62, .12, (0, ZB)), -.17, -.03, 'edel', .03, 'x', loch=[(y, z) for y, z in rund(1.70, .20, .06, (0, ZB))]); s.strang(rund(1.14, .24, .06, (0, BONZ)), -.13, -.03, 'schwarz', .02, 'x', loch=rund(.88, .035, .012, (0, BONZ))); s.strang(rund(1.3, .10, .03, (0, ZB+.42)), -.09, -.03, mat('led_gruen', '#39f07a', leucht=2.6), .012, 'x'); s.strang(rund(.7, .34, .07, (2.2, ZB+.75)), -.12, -.03, 'schwarz', .02, 'x', loch=rund(.56, .05, .02, (2.2, ZB+.75))); s.strang(rund(.56, .05, .02, (2.2, ZB+1.0)), -.09, -.03, mat('led_blau', '#4fc3ff', leucht=2.6), .01, 'x'); T.append(s.fertig('blenden'))
    k = Netz(); k.kasten((.035, 1.70, .21), (0, 0, -.105), 'schwarz', .012).kasten((.05, 1.5, .03), (-.01, 0, -.19), mat('warn', '#ffd21f', .4), .01); kl = k.fertig('klappe', (-.145, 0, ZB+.10)); anim(lambda f: setattr(kl, 'rotation_euler', (0, math.radians(84*klappe(f)), 0))); T.append(kl)
    p = Netz(); p.strang([(-.95, 8.42), (-1.0, 8.50), (-.98, 8.56), (0, 8.78), (0, 8.30), (-.3, 8.24)], 1.15, 3.2, 'blau', .04)               # shelf with blank keys, no digits
    for a in range(4):
        for c in range(4): x = -.80+a*.20; p.kasten((.15, .30, .06), (x, 1.55+c*.40, 8.60+(x+.98)*.224), 'edel', .02)
    T.append(p.fertig('ablage')); g = None
    e = bpy.data.objects.new('schirm', None); bpy.context.scene.collection.objects.link(e); e.location = (.20, 1.0, 12.75); e.rotation_euler = (0, NEIG, 0); bpy.context.view_layer.update(); G = []        # screen in its own frame, looks to -x
    r = Netz(); r.kasten((.10, 3.5, 2.8), (0, 0, 0), 'schwarz', .05); r.kasten((.04, 3.2, 2.5), (-.045, 0, 0), mat('schirmblau', '#0b4fc4', .15, leucht=1.0, lack=1.), .02); G.append(r.fertig('bildschirm')); px = mat('pixel', '#eaffff', leucht=2.4); a = []
    for y in (-.62, .62): u = Netz(); u.strang(rund(.46, .78, .08), -.012, .012, px, .004, 'x'); a.append(u.fertig('auge', (-.075, y, .30)))
    u = Netz(); u.strang(rund(1.0, .17, .06), -.012, .012, px, .004, 'x'); mu = u.fertig('mund', (-.075, 0, -.62)); G += a+[mu]
    for q in G: q.parent = e
    T.append(e)
    if gesicht:
        def f_(f):
            y, z, lid, br, w_ = gesicht(f)
            for q, y0 in zip(a, (-.62, .62)): q.location.y = y0+y; q.location.z = .30+z; q.scale.z = lid
            mu.location.y = y*1.15; mu.scale.y = br; mu.location.z = -.62+z; mu.rotation_euler.x = w_
        anim(f_)
    if wand:
        P = Netz(); P.strang(A, YS-.13, YS-.01, 'gehaeuse', .03); P.strang(rund(6.6, 10.6, .3, (4.6, 6.3)), YS-.145, YS-.12, mat('sicke', '#cfd8e0', .4, lack=.3), .012); [P.kasten((1.6, .04, .10), (6.6, YS-.14, 10.4-.3*k), 'dunkel', .04) for k in range(4)]; P.strang(rund(8.0, .5, .1, (4.25, .75)), YS-.15, YS-.12, 'blau', .01); P.kasten((.16, .10, 1.1), (1.75, YS-.17, 6.2), 'edel', .05)
        P = P.fertig('seitenwand', winkel=25); anim(lambda f: setattr(P, 'location', (wand(f)[0], wand(f)[1], 0))); T.append(P)
    return T
BONZ = 10.42
def innenleben():                       # electronics behind the screen, receipt printer, frame rails, cables
    n = Netz(); n.kasten((1.4, 3.2, 2.5), (1.75, 1.05, 12.75), 'dunkel', .08); n.kasten((.05, 2.2, 1.9), (2.6, .2, 12.7), 'platine', .02)
    n.kasten((3.0, .06, 2.3), (4.7, .35, 12.75), 'platine', .03); rng = random.Random(3)
    for k in range(26): x, z = 3.45+rng.random()*2.5, 11.8+rng.random()*1.9; gr = rng.choice([(.34, .34), (.16, .10), (.12, .22), (.5, .16)]); n.kasten((gr[0], .09, gr[1]), (x, .28, z), rng.choice(['schwarz', 'schwarz', 'gold', 'edel', 'dunkel']), .012)
    for x in (3.5, 3.8, 5.8): n.walze(.09, .06, .32, 'blau', (x, 13.65), f=.02, n=24)
    n.kasten((1.5, 1.5, 1.7), (7.3, .2, 12.6), 'edel', .06); [n.kasten((1.1, .03, .07), (7.3, -.56, 12.1+k*.22), 'schwarz', .02) for k in range(6)]
    n.kasten((5.0, .16, .16), (5.7, -1.30, 11.85), 'edel', .02); n.kasten((8.0, .16, .16), (4.3, 1.4, 11.10), 'edel', .02); n.kasten((.16, .16, 11.6), (7.95, -1.30, 6.0), 'edel', .02); n.kasten((.16, .16, 9.0), (.75, 1.2, 4.7), 'edel', .02)
    for z in [KZ[0]-.10]+[k+1.42 for k in KZ]: n.kasten((5.3, .10, .07), (3.2, -1.12, z), 'edel', .015); n.kasten((5.3, .10, .07), (3.2, 1.2, z), 'edel', .015)
    for k, (m, d) in enumerate((('plastik_rot', 0), ('plastik_gelb', .07), ('plastik_blau', .14), ('schwarz', .21))): n.rohr(kurve([(5.9, .3, 11.8+d), (6.5, -.2, 11.45), (7.15+d, -.5, 11.2), (7.25+d, -.6, 9.5), (7.2+d, -.5+d, 6.0), (7.25+d, -.45, 2.0), (6.7, -.2, 1.0+d)]), .032, m, 8)
    n.fertig('innenleben'); return n
def kurve(P, n=14): 
    P = [np.array(p, float) for p in P]; Q = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]; Q += [.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for t in np.linspace(0, 1, n, endpoint=False)]
    return Q+[P[-1]]
def druckwerk(strip=None):
    """receipt roll behind the slit; strip(f) = length of paper outside (paper bends down at its end)"""
    n = Netz(); n.walze(.42, -.38, .38, 'papier', (1.75, BONZ+.42), f=.01, n=64); n.walze(.13, -.42, .42, 'dunkel', (1.75, BONZ+.42)); [n.kasten((.9, .05, .85), (1.6, y, BONZ+.35), 'dunkel', .05) for y in (-.50, .50)]; n.kasten((.35, .9, .30), (.55, 0, BONZ+.17), 'dunkel', .04); n.walze(.07, -.45, .45, 'orange', (.62, BONZ-.09)); n.fertig('drucker')
    from PIL import Image, ImageDraw; p = kern.W+'/geldautomat_bon.png'; im = Image.new('RGB', (400, 1400), (253, 253, 250)); d = ImageDraw.Draw(im); rng = random.Random(2)
    for i in range(24): y = 60+i*54; w = rng.choice([300, 220, 260, 150]); d.rectangle([50, y, 50+w, y+16], fill=(150, 156, 164)); (i % 3 == 0) and d.rectangle([300, y, 352, y+16], fill=(110, 116, 126))
    im.save(p); m = bildmat('bon', p, .7); return m
def bon(laenge, m, B=.80, zug=.42):     # printed strip that comes out of the slit to -x and bends down with its length
    nu, nv = 60, 6; V0 = np.linspace(-B/2, B/2, nv); F = [(i*nv+j, (i+1)*nv+j, (i+1)*nv+j+1, i*nv+j+1) for i in range(nu-1) for j in range(nv-1)]; me = bpy.data.meshes.new('bon'); me.from_pydata([(0, 0, 0)]*(nu*nv), [], F); l = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for k in p.loop_indices: i, j = divmod(me.loops[k].vertex_index, nv); l.data[k].uv = (j/(nv-1), 1-i/(nu-1))
    me.materials.append(m); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = bpy.data.objects.new('bon', me); bpy.context.scene.collection.objects.link(o); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .012
    def f_(f):
        L = max(.01, laenge(f)); q = np.linspace(0, L, nu); a = np.cumsum(np.full(nu, L/(nu-1)))*.0; ang = zug*.16*(q/1.0)**1.6+.04*np.sin(q*3+f*.35)*min(1, L); dx = -np.cos(ang); dz = -np.sin(ang); h = L/(nu-1); x = -.10+np.concatenate([[0], np.cumsum(dx[:-1]*h)]); z = BONZ+np.concatenate([[0], np.cumsum(dz[:-1]*h)]); C = np.empty((nu, nv, 3)); C[..., 0] = x[::-1][:, None]; C[..., 1] = V0[None]; C[..., 2] = z[::-1][:, None]+.03*(V0[None]/B*2)**2*np.linspace(1, 0, nu)[:, None]*min(1, L); me.vertices.foreach_set('co', C.astype('f4').ravel()); me.update()
    anim(f_); return o
# ================================================================= whole machine
def automat(voll=True, hub=lambda f: 0., auf=lambda f: 0., weg=lambda f: 0., dazu=False, kass=range(4), druck=lambda f: 0., papier=None, **k):
    DREHT.clear(); vor = set(bpy.data.objects); D = dict(teile=gehaeuse(**k)); D['kass'] = {}
    if voll:
        transport(); D['mess'] = messstelle(hub); D['weiche'] = weiche(auf); extrafach(dazu=dazu); innenleben()
        for i in kass: c = kassette(i, FARBEN[i], [3.0, 2.5, 3.2, 2.7][i], druck=druck, seed=i+1); c['g'].location = (PX-4.5, 0, KZ[i]); D['kass'][i] = c
    m = druckwerk(); D['bon'] = bon(papier, m) if papier else None; antrieb(weg); D['alle'] = [o for o in bpy.data.objects if o not in vor and o.parent is None]; return D
def in_metern(obs, loc=(0, 0, 0), dreh_=0.): g = gruppe(obs, name='automat'); g.scale = (.1, .1, .1); g.location = loc; g.rotation_euler = (0, 0, math.radians(dreh_)); return g
def innenlicht(z=(3., 9.), e=60, x=4., m=1.):       # m = .01 when the machine is scaled to metres
    from common import area
    for q in z: a = area(Vector((x, -5.5, q+1.5)), Vector((x, 0, q)), 3.2, e*m, (1, .98, .94), 'innen'); a.visible_camera = False

# ================================================================= shots
def maschine(t, sicht, ziel, lens=50, **k): pass
def rotlicht(ort, f0, e=60, g=1.5):       # warning light that comes on at f0 and pulses
    from common import area; z = Vector(ort); a = area(z+Vector((-1.2, -2.4, 1.6)), z, g, 0, (1, .10, .06), 'warnung'); a.visible_camera = False; anim(lambda f: setattr(a.data, 'energy', 0 if f < f0 else e*(.62+.38*math.cos((f-f0)*.75)))); return a
def locker():     # arm hangs clear of the coat, back of the hand to the front, fingers softly curled
    import _poses; return dict(_poses.HANDS['haengt'], at=(.115, -.07, -.545), dir=(-.02, -.12, -1), palm=(-1, 1.4, 0), **_poses._h((12, 17, 22, 27), (8, 12, 14), 12))
def karim(t, loc, dreh_, seed=4, pose='steht'):
    import motion as Mo; from actors import eyes; h = mensch('karim', None, loc=loc, dreh=dreh_); weg_ = [k for k, o in h.parts.items() if getattr(o, 'name', '').startswith('karim_cup')]; [bpy.data.objects.remove(h.parts.pop(k)) for k in weg_]; Mo.set_pose(h, 'steht', 0, arm_L=locker(), arm_R=locker()); Mo.idle(h, 0, t.N, seed=seed); return h, eyes(h), Mo
HOCH = .52                               # close shots at the slot: the machine stands higher so that slot and face are together
def am_schlitz(t, klappe, papier=None, g=None):
    studio(s=1.1, mitte=(-.1, 0, 1.5), key=.42, fuell=.62); D = automat(False, klappe=klappe, gesicht=g, papier=papier, schlitz_offen=False); return D
KAM = ((-.47, -.60, 1.78), (-.140, .04, 1.535)); KAM2 = ((-.46, -.56, 1.765), (-.147, .04, 1.530)); NAH = ((-.236, -.214, 1.628), (-.056, -.005, 1.484)); LK = 37
def s1(t):          # two notes stick together in the slot, the corner snaps open and shut, Karim cannot believe his luck, then they are pulled back
    start(); g, k, sch = t.wort('Geld'), t.wort('kleben'), t.wort('Schenkt'); w = weg_gerade(); s0 = w.bei(x=0); x = lauf([(1, .42), (k-6, .70), (k+4, .68), (sch, .70), (sch+10, .84), (sch+16, .84), (g-6, .98), (g, 1.02), (g+7, -.75)]); z = lauf([(g+2, 1.), (g+5, 0.), (g+30, 0)])
    D = am_schlitz(t, lambda f: 1. if f < g+4 else max(0, 1-(f-g-4)/2.5), None, grinsen(g-1, t.N+20, sch+9))
    ecke = lambda f: .16+.20*max(0, math.sin((f-1)*.55))*(f < k) if f < k-2 else .16+.55*math.sin(math.pi*min(1, (f-k+2)/9)) if f < k+7 else .13+.03*math.sin(f*.9)+sum(h_*math.sin(math.pi*(f-a_)/l_) for a_, l_, h_ in ((k+10, 8, .34), (k+20, 7, .20), (sch, 10, .25), (sch+15, 9, .30)) if a_ < f < a_+l_)
    a, b = paar(w, lambda f: s0+x(f), lambda f: ecke(f)*z(f), .014, .010, .10); G = in_metern([o for o in bpy.data.objects if o.parent is None and o.type != 'LIGHT'], (0, 0, HOCH))
    h, e, Mo = karim(t, (-.315, .245), 42); gesichtslicht(e, .8); Z = (-.05, 0, HOCH+.96); Mo.look(h, Z, 0, head=.8); Mo.emotion(h, 'freundlich', 0, 1.2); Mo.emotion(h, 'geschockt', k, 1.1, blend=5); Mo.emotion(h, 'strahlt', sch, 1.5, blend=6); Mo.emotion(h, 'geschockt', g+4, 1.4, blend=4)
    kamera([(1, *NAH), (sch-7, (-.219, -.196, 1.612), (-.061, -.004, 1.484)), (sch+7, *KAM), (t.N, *KAM2)], LK)
def nein(t, f1):    # pixel face shakes its head: (y, z, lid, mouth width, mouth tilt)
    def g(f):
        q = max(0, 1-abs(f-f1)/9) if f > f1 else 1; return .34*math.sin((f-1)*.75)*q, 0, .12 if f in (f1+11, f1+12) else (.8 if f < f1+6 else 1), 1.1 if f < f1+8 else 1.25, 0
    return g
def s2(t):          # the screen says no, then the side wall slides away and the camera dives in
    start(); d = t.wort('drinnen'); a = lauf([(d-7, 0), (d+9, 1)]); studio(s=1.4, mitte=(.4, 0, .8), key=.8); weg = lambda f: f*.09; D = automat(wand=lambda f: (9.6*a(f)**1.5, -.35*min(1, a(f)*6)), gesicht=nein(t, 17), weg=weg); innenlicht(m=.01)
    G = in_metern([o for o in bpy.data.objects if o.parent is None and not (o.type == 'LIGHT' and o.name[:3] in ('key', 'rim'))]); h, e, Mo = karim(t, (-.50, .15), 40); gesichtslicht(e, .7); Mo.look(h, (.02, .1, 1.27), 0); Mo.emotion(h, 'strahlt', 0, 1.1); Mo.emotion(h, 'besorgt', 10, 1.4); Mo.set_pose(h, 'achselzucken', 6, arm_L=locker()); Mo.look(h, (.3, -.2, 1.0), d); Mo.emotion(h, 'geschockt', d, 1.3)
    kamera([(1, (-1.15, -1.78, 1.62), (-.13, .05, 1.36)), (18, (-1.13, -1.95, 1.60), (-.10, .05, 1.30)), (d+3, (-.60, -3.0, 1.35), (.22, 0, .98)), (t.N, (-.05, -2.5, 1.12), (.40, 0, .84))], 50)
def s3(t):          # ride up along the four cassettes: they light up one after the other, then the springs push the piles
    start(); k = t.wort('Kassetten'); s = t.wort('Scheine'); studio(s=8, mitte=(4, 0, 6)); hu = lambda f: -.32*(1-weich((f-s)/3))+feder_(f, s+3, .10, .9, 4); D = automat(druck=hu, weg=lambda f: f*.05); innenlicht((3., 6.5), 70)
    for i, c in D['kass'].items():
        f0 = k-2+i*5; f1 = -2+i*7; x0, y0, z0 = c['g'].location
        def f_(f, c=c, f0=f0, f1=f1, x0=x0, y0=y0, z0=z0): q = weich((f-f0)/3); c['led'].default_value = q*(1.5 if f > f0+8 else 2.4); c['g'].location = (x0, y0-5.2*(1-weich((f-f1)/7))**1.4+feder_(f, f1+7, .12, 1.3, 2.5)-.75*math.sin(math.pi*np.clip((f-f0+1)/10, 0, 1)), z0)
        anim(f_)
    kamera([(1, (10.8, -12.5, 6.6), (4.25, -.3, 3.9)), (k-4, (10.0, -12.4, 7.6), (4.25, -.3, 4.7)), (s-3, (9.5, -11.8, 8.0), (4.25, -.3, 5.0)), (t.N, (8.2, -9.0, 8.8), (4.35, -.3, 5.5))], 50)
def abzug_szene(t):
    """two cassettes side by side seen from the pick end (at x = 0): suckers left, rollers right"""
    studio(s=2.6, mitte=(-.5, 0, .9)); DREHT.clear(); Y = (-1.06, 1.06); K = []
    for i, y in enumerate(Y): c = kassette(i, (50, 100)[i], 3.4, led=False, seed=i+2); c['g'].location = (-4.5, y, 0); K.append(c)
    return Y, K
def s4(t):          # left: suckers peel off the front note, right: rollers push it up; from 'einzeln' on in time
    start(); Y, K = abzug_szene(t); s_, r_, e_ = t.wort('Sauger'), t.wort('Rollen'), t.wort('einzeln'); z0 = .125; X0 = -.085; TAKT = 10
    SZ = [(3, 1.)]+[(e_-2+TAKT*q, .8) for q in range(4)]; zc = z0+.50                                        # suction strokes
    def hubs(f):      # (dx of the cups, dz, pull 0..1, stroke index)
        for q in range(len(SZ)-1, -1, -1):
            if f >= SZ[q][0]: break
        else: return .30, 0, -1, 0
        u = (f-SZ[q][0])/(1. if q else 1.6); return .30*(1-weich(u/2.2)) if u < 2.5 else .42*weich((u-2.5)/3.5), .0 if u < 5 else .55*weich((u-5)/3)*(1-weich((u-8.)/2)), u-2.5, q
    y = Y[0]
    def note(q):
        f0, _ = SZ[q]; sc = 1. if q else 1.6
        def fn(f):
            u = (f-f0)/sc-2.2
            if u < 0 or u > 12 and q < 3: return None
            U, V = np.meshgrid(np.linspace(0, NL, 26), np.linspace(-NB/2, NB/2, 34), indexing='ij'); p = weich(u/3.2); r = weich((u-1.6)/3.); hoch = 0 if u < 2.8 else .055*(u-2.8)**2.3; b = np.exp(-((U-.50)**2/.030+(np.abs(V)-.33)**2/.030)); X = X0+.006+.42*(p*b*(1-r)+r*(.80+.20*b))*(1 if u < 9 else 1); X = X-.20*r*(1-np.clip(U/NL, 0, 1))**1.5+.02*np.sin(V*6+f)*r; return np.stack([X, V+y, U+z0+hoch], -1)
        return fn
    [schein(note(q), 50, q % 4+1, .012, 26, 34) for q in range(len(SZ))]
    n = Netz()                                                                                              # sucker beam: two bellows cups on tubes, hoses
    for v in (-.33, .33):
        n.dreh([(.02, .02), (.135, .0), (.15, .012), (.10, .06), (.075, .085), (.10, .11), (.105, .125), (.07, .15), (.095, .175), (.095, .195), (.055, .22), (.055, .30), (0, .30)], 'sauger', (0, v, .50), 'x', 40); n.walze(.045, .28, .62, 'stahl', (v, .50), 'x', n=20); n.walze(.075, .30, .40, 'orange_g', (v, .50), 'x', n=6, f=.012); n.rohr(kurve([(.62, v, .50), (.76, v, .47), (.84, v-.15, .30), (.80, v-.5, .02), (.70, -1.1, -.35), (.6, -1.3, -1.2)]), .045, mat('luftschlauch', '#3fb6ff', .2, lack=.5), 12)
    n.kasten((.12, .95, .11), (.55, 0, .50), 'edel', .03); n.walze(.05, .45, 3.2, 'stahl', (.60, .0), 'z', n=20) if False else None; ar = n.fertig('saugerarm'); anim(lambda f: setattr(ar, 'location', (X0+.012+hubs(f)[0], y, z0+hubs(f)[1])))
    y2 = Y[1]; R0 = [r_, r_+10]+[e_-2+TAKT*q for q in range(4)]; r = .19; w = Weg([(X0+.02, z0), (X0+.02, z0+1.25), (X0+.45, z0+2.2), (X0+.45, 7)], .8)
    def lw(f): return sum(1.45*weich((f-f0)/8.5) for f0 in R0)
    ro = rolle(r, .30, 'abzugrolle', 'orange', 22, 2, (-.80, .80)); [setz(ro, X0+.03+r, z0+.40, -1, y2, neu=False)]; kl = rolle(.14, .22, 'klemmrolle', 'orange', 18, 3, (-.80, .80)); setz(kl, X0+.03+.14, z0+1.52-.34, -1, y2, neu=False); kl2 = rolle(.14, .22, 'klemmrolle2', 'stahl', 18, 3, (-.80, .80)); setz(kl2, X0+.01-.14, z0+1.52, 1, y2, neu=False) if False else bpy.data.objects.remove(kl2)
    h = Netz(); [h.kasten((.10, .06, 1.55), (X0+.20, y2+q, z0+.78), 'edel', .03) for q in (-.80, .80)]; h.kasten((.10, 1.66, .10), (X0+.42, y2, z0+1.50), 'edel', .03); h.walze(.19, y2+.84, y2+1.02, 'schwarz', (X0+.22, z0+.40)); h.fertig('rollenbock')
    for q, f0 in enumerate(R0): fahrend(w, lambda f, f0=f0, q=q: None if f < f0 or f > f0+22 else NL/2+1.45*weich((f-f0)/8.5) if f < f0+6 else NL/2+1.45*weich(6/8.5)+(f-f0-6)*.30, b=GRUEN, sd=q % 4+1, d=.012, y=y2, wellig=.012)
    antrieb(lw); L = Netz(); 
    kamera([(1, (3.3, -3.9, 2.5), (.0, -1.02, .78)), (r_-4, (3.5, -3.6, 2.7), (.0, -.95, .82)), (r_+7, (4.3, -1.6, 2.7), (.05, .95, 1.05)), (e_-3, (4.5, -1.7, 2.8), (.05, .85, 1.10)), (e_+8, (7.7, -3.3, 4.0), (-.05, .06, 1.22)), (t.N, (7.4, -2.6, 3.8), (-.05, .06, 1.25))], 47)
def messen(t, laufe, weg, zitter=.004, noten=None):
    DREHT.clear(); studio(s=2.4, mitte=(MX, 0, ZB+.3), key=1.); w = weg_gerade(); h = hubkurve(w, laufe, zittern=zitter); transport(schacht=False); M_ = messstelle(h); antrieb(weg); return w, M_
def s5(t):          # single notes run through the gauge, a click for each: the needle jumps to green
    start(); w = weg_gerade(); sm = w.bei(x=MX); v = .052; A = [t.wort('gemessen')-1, t.wort('dick')+6, t.wort('ist')+3]; L = [(lambda f, a=a: sm-NL/2+(f-a)*v) for a in A]; w, M_ = messen(t, [(s, HE) for s in L], lambda f: f*v)
    for q, s in enumerate(L): fahrend(w, s, b=[20, 50, 100][q], sd=q+1, d=.014, wellig=.010, seed=q)
    kamera([(1, (MX-1.1, -5.4, ZB+1.75), (MX+.12, 0, ZB+.72)), (t.N, (MX-.5, -4.6, ZB+1.55), (MX+.04, 0, ZB+.74))], 55)
def s7(t):          # two at once: feeler rises twice as far, needle hits the red field, red light
    start(); w = weg_gerade(); sm = w.bei(x=MX); d = t.wort('doppelt'); a = d-3; s = lambda f: sm-NL/2+(f-a)*.030 if f < a+4 else sm-NL/2+.12+(f-a-4)*.012; vs = .05; k = lauf([(a, 0), (a+4, 1.0), (a+6, 1.12), (a+9, 1)]); DREHT.clear()
    studio(s=2.4, mitte=(MX, 0, ZB+.3)); transport(schacht=False); M_ = messstelle(lambda f: HZ*k(f)+(.016*math.sin(f*1.9) if f > a+6 else 0)); antrieb(s); auf = lambda f: .16+.05*math.sin(f*.45) if f < a-2 else max(.02, .16-(f-a+2)*.03); paar(w, s, auf, .020, .014, vs)
    rotlicht((MX, -.4, ZB+.6), d, 330, 1.8); kamera([(1, (MX+.5, -3.0, ZB+1.45), (MX+1.15, 0, ZB+.22)), (d-6, (MX-.1, -4.4, ZB+1.6), (MX+.22, 0, ZB+.68)), (d+2, (MX-.3, -4.7, ZB+1.6), (MX+.08, 0, ZB+.76)), (d+6, (MX-.3, -4.3, ZB+1.5), (MX+.04, 0, ZB+.80)), (t.N, (MX-.15, -3.35, ZB+1.35), (MX+.05, 0, ZB+.72))], 55)
def s6(t):          # 1 = 1 mm: edge of a note, a coin like a wall next to it, caliper jaws
    start(); studio(s=5, mitte=(0, 0, 0)); sc, ze = t.wort('Schein'), t.wort('Zehntel'); R = 11.6; Xc = -2.05
    mu = Netz(); mu.dreh([(0, -1.0), (R-1.3, -1.0), (R-1.05, -1.17), (R-.18, -1.17), (R, -1.0), (R, 1.0), (R-.18, 1.17), (R-1.05, 1.17), (R-1.3, 1.0), (0, 1.0)], mat('muenzgold', '#e0a83c', .27, 1., relief=.08, korn=3), achse='x', n=360); mu.dreh([(0, -1.02), (R*.64, -1.02), (R*.66, -1.0), (R*.66, 1.0), (R*.64, 1.02), (0, 1.02)], mat('muenzsilber', '#c9cdd2', .27, 1., relief=.08, korn=3), achse='x', n=200)
    for a in np.linspace(0, 2*math.pi, 220, endpoint=False): mu.rein(np.array([(x, (R+dr)*math.cos(a+da), (R+dr)*math.sin(a+da)) for x in (-.95, .95) for dr, da in ((-.05, -.008), (.10, -.003), (.10, .003), (-.05, .008))]), [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (0, 3, 2, 1), (4, 5, 6, 7)], mat('muenzgold', '#e0a83c'))
    mu.fertig('muenze', (Xc, R*.72, -R*.70), 25)
    rng = np.random.default_rng(5); nu, nv = 90, 220; U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); f_u = rng.normal(0, 1, (nu, nv)); import cv2; g1 = cv2.GaussianBlur(f_u, (0, 0), 6)*10; g2 = cv2.GaussianBlur(rng.normal(0, 1, (nu, nv)), (0, 0), 1.4)*3; ein = lauf([(1, 0), (sc+7, 1)], 'raus')
    dk = t.wort('dick')
    def blatt(f): z = 3.0*(ein(f)-1)*1.6; q = .05*math.sin(f*.5)+(.16*math.sin((f-dk)*2.1)*math.exp(-(f-dk)/7) if f > dk else 0); return np.stack([.62+.018*g1+q*(1-V)*np.linspace(1, .4, nu)[:, None], -.9+18*V+.02*g2*(V < .02), -7+U*9.2+z], -1)
    import cv2 as _; o = schein(blatt, GRUEN, 1, .12, nu, nv, '#f3edda'); m = o.data.materials[1]; nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (30, 30, 4); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.; nz.inputs['Detail'].default_value = 6; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .8; bu.inputs['Distance'].default_value = .05; L = nt.links.new; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], nz.inputs[0]); L(nz.outputs[0], bu.inputs['Height']); L(bu.outputs[0], p.inputs['Normal'])
    F = Netz()                                                                                              # cotton fibres that stick out of the edge
    for k in range(130): z = rng.uniform(-6.8, 2.1); x = .62+rng.uniform(-.05, .05); a = rng.uniform(-1, 1); l = rng.uniform(.05, .22); F.rohr([(x, -.88, z), (x+a*l*.3, -.92-l*.5, z+rng.uniform(-.05, .05)), (x+a*l, -.95-l, z+rng.uniform(-.14, .14))], rng.uniform(.004, .009), mat('faser', '#fbf6e6', .7), 5)
    fa = F.fertig('fasern', sauber=False); anim(lambda f: setattr(fa, 'location', (.05*math.sin(f*.5)+(.16*math.sin((f-dk)*2.1)*math.exp(-(f-dk)/7) if f > dk else 0), 0, 3.0*(ein(f)-1)*1.6)))
    J = []
    for sg in (-1, 1):
        n = Netz(); P = [(0, -.30), (0, .20), (sg*.16, .34), (sg*.42, .46), (sg*.55, .75), (sg*.55, 6.), (sg*1.35, 6.), (sg*1.35, .30), (sg*1.1, -.10), (sg*.55, -.40), (sg*.12, -.42)]; n.strang(P, -2.4, -.0, mat('messstahl', '#cdd3da', .25, 1., relief=.05, korn=6), .06); n.kasten((.34, .05, 1.5), (sg*.95, -2.41, 2.3), mat('messrot', '#ff3b22', .35, lack=.3), .08); J.append(n.fertig('backe'))
    zu = lauf([(1, 1.9), (ze-12, 1.3), (ze+3, 0), (ze+6, .10), (ze+9, 0), (ze+12, .05), (ze+14, 0), (dk-2, 0), (dk+4, .35)]); 
    def f_(f):
        for sg, o_ in zip((-1, 1), J): o_.location = (.62+sg*(.075+zu(f)*(1. if sg > 0 else .30)), .4, .25+(3.4*weich((ze-8-f)/14)))
    anim(f_)
    kamera([(1, (-3.6, -10.5, 2.4), (-1.6, 0, -.2)), (ze-4, (1.1, -9.6, 2.1), (-.55, 0, .15)), (dk-2, (1.7, -7.6, 1.5), (-.05, 0, .3)), (t.N, (.9, -7.2, 1.7), (-.15, 0, .3))], 50)
def s8(t):          # the comb wedge flips up, the pair rushes in and is sent down
    start(); k = t.wort('klappt'); studio(s=3, mitte=(WX, 0, ZB)); DREHT.clear(); transport(); extrafach(); auf = lauf([(k-1, 0), (k+3, 1)], 'raus'); weiche(lambda f: auf(f)+feder_(f, k+3, .16, 1.5, 3)); messstelle(lambda f: HZ if f < 10 else 0); w = weg_unten(); s0 = w.bei(x=WX+1.5)
    s = lauf([(1, s0-.35), (k+2, s0+.05), (k+9, s0+.62), (t.N+1, s0+1.95)]); paar(w, s, lambda f: .05+.11*(1-weich((f-k-2)/9))+.015*math.sin(f), .018, .012); antrieb(s); rotlicht((WX+1, 0, ZB), 1, 70, 2.)
    kamera([(1, (WX+3.0, -4.6, ZB+2.0), (WX+.95, 0, ZB-.05)), (k+4, (WX+2.1, -4.4, ZB+1.35), (WX+.55, 0, ZB-.1)), (t.N, (WX+1.4, -4.6, ZB+.65), (WX+.05, 0, ZB-.62))], 47)
def s9(t):          # the pair sails into the compartment, the lid shuts
    start(); l, x_ = t.wort('landen'), t.wort('Extrafach'); studio(s=3.2, mitte=(2.85, 0, 8.1)); zu = lauf([(x_-1, 0), (x_+5, 1), (x_+8, .955), (x_+11, 1)]); extrafach(zu); land = l+6; q = lauf([(1, .10), (land, 1)], 'linear'); cx, cz = FACH[0]+1.5, FACH[1]
    def blatt(k):
        def fn(f):
            p = q(f); r = 1-p; U, V = np.meshgrid(np.linspace(-NL/2, NL/2, 24), np.linspace(-NB/2, NB/2, 30), indexing='ij'); wob = math.sin(p*9.5)*r; W = .10*np.cos(V*3+p*8)*(1 if r else 0)*r**.4+.05*np.sin(U*5+V*2+f*.5)*r+.035*np.sin(V*5+1)*np.cos(U*4)*(1-r); off = k*.016+(eck(U, V, .16+.12*wob if r else .16, -1, .5) if k else 0)
            E_ = Euler((wob*.55, .25*r+wob*.35+.02, .30+r*1.1), 'XYZ').to_matrix(); C = np.stack([U-(.09 if k else 0), V+(.05 if k else 0), W+off], -1) @ np.array(E_).T; return C+np.array((cx+.12+wob*.35, -.12+wob*.2, cz+.62+2.1*r**1.15))
        return fn
    for k in (0, 1): schein(blatt(k), GRUEN, k+1, .010, 24, 30)
    P = kern._mesh('titel', [(FACH[0]+.5, 0, 0)]*4, [(0, 1, 2, 3)]) if False else None
    ruck = lambda f: feder_(f, x_+5, .07, 1.6, 2.5)
    kamera([(1, (3.9, -7.2, 12.8), (2.85, -.1, 9.1)), (land, (3.6, -7.3, 11.8), (2.87, -.1, 8.45)), (x_+5, (3.4, -7.4, 11.3), (2.87, -.05, 8.40)), (t.N, (3.15, -5.9, 10.3), (2.87, -.05, 8.30))], 50)
def griff(z=ZB):                         # man's right hand that takes the note at the slot: thumb on top, fingers below (machine units: 1 = 10 cm)
    import props_hand; vor = set(bpy.data.objects); c = z/10; x = -.1385; props_hand.hand({1: (x+.0069, -.0179, c+.0122), 2: (x+.0229, -.0079, c-.0103), 3: (x+.0169, .0121, c-.0113), 4: (x+.0049, .0301, c-.0133)}, (x-.1093, -.051, c-.0064), (.95, .1775, .0554), (-.05, .72, .7315), side='R', curl={5: (0, 34, 44, 28)}, who='mann', sleeve='#3b3634', wander=True)
    g = gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], name='hand'); g.scale = (10, 10, 10); return g
def s10(t):         # one ride with the new note: rollers, drum, gauge on green, flap down, slot, hand
    start(); z, e_ = t.wort('zieht'), t.wort('einen'); studio(s=9, mitte=(3, 0, 9)); i = 3; w = weg_kassette(i); s0 = NL/2; se = w.bei(x=-.80); sm = w.bei(x=MX); s = lauf([(1, s0), (z-2, s0+.12), (e_+3, se), (e_+9, se), (t.N+2, se+1.0)]); hub = hubkurve(w, [(s, HE)], auf=.12); auf = lauf([(e_-16, 1), (e_-11, 0)], 'raus'); D = automat(dazu=True, hub=hub, auf=auf, weg=s, klappe=lambda f: weich((f-e_+7)/4)); innenlicht((7., 10.), 60)
    fahrend(w, s, b=GRUEN, sd=1, d=.014, wellig=.008); g = griff(); hx = lauf([(1, -4.5), (e_-14, -4.5), (e_+4, .20), (e_+9, .20), (t.N+2, -.80)]); anim(lambda f: setattr(g, 'location', (hx(f), 0, 0)))
    P = []
    for f in np.linspace(1, t.N, 9): q = float(s(f+1)); p = w(q); r = weich((f-e_+12)/16); P.append((round(f), (p[0]+1.5-2.6*r, -8.2+1.3*r, p[1]+1.7), (p[0]-.25-.1*r, 0, p[1]+.05-.05*r)))
    c = kamera([P[0], P[-1]], 44); z_ = c.constraints[0].target; [q.animation_data_clear() for q in (c, z_)]
    def f_(f): r = weich((f-e_+14)/16); p = np.mean([w(float(s(f+d))) for d in range(-7, 9)], axis=0); v = weich((p[1]-8.2)/1.2); c.location = (p[0]+3.4-2.4*v-2.6*r, -6.1-.1*v-.3*r, p[1]+1.5+2.2*v-1.2*r); z_.location = (p[0]-.1-.35*r, 0, p[1]+.0-.2*r)
    anim(f_)
def s11(t):         # forgotten money: the belts pull three notes back, the flap goes up, they drop into the same compartment; Karim turns round too late
    start(); v, g_ = t.wort('vergessenes'), t.wort('Geld'); studio('#8fd0f4', '#eaf7ff', s=1.6, mitte=(.1, 0, 1.0), key=.75); w = weg_gerade(); w2 = weg_unten(); xb = WX+1.45; f1 = v-17; f2 = v+3; xs = lauf([(1, -.34), (4, -.36), (7, -.56), (11, -.46), (14, -.46), (17, -.62), (f1-1, -.58), (f1+2, -.66), (f1+6, .55), (f2, xb)]); sb = lauf([(f2, w2.bei(x=xb)), (g_+2, w2.bei(z=8.75))]); auf = lauf([(f2-3, 0), (f2+1, 1)], 'raus')
    D = automat(dazu=True, auf=auf, weg=lambda f: -xs(f) if f < f2 else -xb+sb(f)-sb(f2), klappe=lambda f: 1. if f < f1+8 else max(0, 1-(f-f1-8)/3)); innenlicht((8., 9.), 60, 2.5, .01)
    for q in range(3):
        def fn(f, q=q):
            h = -.045+q*.045
            if f < f2: x = xs(f); A = am_weg(w, w.bei(x=min(x+.06*q, 5.9)), hoch=h, seed=q); return A
            A = am_weg(w2, sb(f)-.06*q, hoch=h, seed=q); m = weich((f-g_+3)/6-.12*(2-q)); U, V = np.meshgrid(np.linspace(-NL/2, NL/2, 28), np.linspace(-NB/2, NB/2, 14), indexing='ij'); a = (.35, -.5, .1)[q]
            B = np.stack([FACH[0]+(1.75, 1.35, 1.55)[q]-U*math.cos(a)-V*math.sin(a), -.08+V*math.cos(a)-U*math.sin(a), FACH[1]+.74+.045*q+.05*np.cos(U*4+q)+.06*(V/NB)**2+.03*max(0, feder_(f, g_+2, 1, 1.2, 3))], -1); return A*(1-m)+B*m
        schein(fn, (100, 20, 50)[q], q+1, .012)
    from common import area
    in_metern([o for o in bpy.data.objects if o.parent is None and not (o.type == 'LIGHT' and o.name[:3] in ('key', 'rim'))]); h, e, Mo = karim(t, (-.33, .43), -50); gesichtslicht(e, .8, 1); Mo.set_pose(h, 'handy_schauen', 0, mirror=True, arm_L=locker()); telefon(h, Mo); Mo.emotion(h, 'schmunzelt', 0, 1.2); hd = (e[0]-.10, e[1]-.27, e[2]-.33); Mo.look(h, hd, 0); Mo.look(h, (-.02, -.05, .98), f1+1, head=.95, blend=4); Mo.emotion(h, 'geschockt', f1+3, 1.6, blend=4); print('TEILE', list(h.parts))
    kamera([(1, (-.70, -1.45, 1.44), (-.185, .10, 1.150)), (f1, (-.66, -1.38, 1.42), (-.180, .09, 1.130)), (f1+9, (-.30, -1.02, 1.36), (.03, 0, 1.03)), (f2, (.10, -.88, 1.27), (.27, 0, .90)), (t.N, (.16, -.72, 1.17), (.285, 0, .845))], 47)
def telefon(h, Mo):
    n = Netz(); n.strang(rund(.072, .150, .011), -.0042, .0042, mat('telefon', '#15171b', .25, lack=.6), .0015); n.strang(rund(.066, .144, .008), -.0052, -.004, mat('telefonlicht', '#bfe4ff', .2, leucht=1.6), 0); o = n.fertig('telefon')
    try: o['prop'] = 'phone'; Mo.attach(h, o, 'L', 'phone')
    except Exception as x: print('telefon', repr(x))
def grinsen(a, b, bl=15):  # pixel face: glances down to the slot, blinks, grins while the slot stays shut
    q = lauf([(a, 0), (a+4, 1), (b-3, 1), (b+3, 0)]); y = lauf([(1, 0), (4, 0), (8, -.16), (a-2, -.16), (a+3, 0)]); return lambda f: (0, y(f), .12 if f in (bl, bl+1, a+9, a+10) else 1, 1+.75*q(f), 0)
def s12(t):         # same picture as the beginning: shutter opens, he beams; shuts; then a long receipt comes right up to his nose
    start(); h_, q_ = t.wort('höchstens'), t.wort('Quittung'); E_ = t.N-7; kl = lambda f: weich((f-2)/3) if f < h_ else max(0, 1-(f-h_)/2.5) if f < E_ else weich((f-E_)/3)
    pap = lauf([(q_-3, 0), (q_+3, .8), (q_+5, .9), (q_+11, 2.0), (q_+13, 2.05), (q_+18, 2.7), (t.N, 2.75)]); D = am_schlitz(t, kl, pap, grinsen(h_, E_)); w = weg_gerade(); s0 = w.bei(x=0); x = lauf([(1, -.75), (3, -.75), (9, .22), (14, .14), (20, .42), (h_-3, .46), (h_+1, -.75), (E_, -.75), (t.N, .20)]); paar(w, lambda f: None if h_+2 < f < E_ else s0+x(f), lambda f: .10, .014, .010, .10)
    in_metern([o for o in bpy.data.objects if o.parent is None and o.type != 'LIGHT'], (0, 0, HOCH)); h, e, Mo = karim(t, (-.315, .245), 42); gesichtslicht(e, .8); Z = (-.05, 0, HOCH+.96); Mo.look(h, Z, 0, head=.8); Mo.emotion(h, 'freundlich', 0, 1.2); Mo.emotion(h, 'strahlt', 3, 1.6, blend=5); Mo.emotion(h, 'besorgt', h_+1, 1.2, blend=4); Mo.look(h, (-.2, 0, HOCH+1.04), q_, head=.8); Mo.emotion(h, 'genervt', q_+6, 1.5, blend=6)
    kamera([(1, *KAM2), (t.N, *KAM)], LK)
