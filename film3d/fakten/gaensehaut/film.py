"""Gänsehaut. Haut und Haare in Millimetern (1 Einheit = 1 mm), Menschen in Metern, Katze in Dezimetern. Geometrie ist eine Funktion des Bildes (lebt), kein Rig.
Werkzeug und Gewebematerialien aus muecke-sechs-nadeln/film.py übernommen."""
from kern import *
import math, random
import bpy; from mathutils import Vector, Matrix
A = np.asarray; PI = math.pi
# ================================================================= Werkzeug
def ez(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return x*x*(3-2*x)                     # weicher Uebergang 0..1
def raus(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return 1-(1-x)**3
def feder(f, a, tau=5., per=9.): x = max(0., f-a); return 0. if f < a else 1-math.exp(-x/tau)*math.cos(2*PI*x/per)
def nachwippen(f, a, tau=6., per=8.): x = f-a; return 0. if x < 0 else math.exp(-x/tau)*math.sin(2*PI*x/per)
def anfang():
    import bpy; bpy.app.handlers.frame_change_pre.clear()
def lebt(o, fn):
    """fn(f) -> Punkte des Netzes in Bild f"""
    import bpy
    def h(sc, dg=None):
        V = np.asarray(fn(sc.frame_current), 'f4'); o.data.vertices.foreach_set('co', V.ravel()); o.data.update()
    bpy.app.handlers.frame_change_pre.append(h); return o
def takt(fn):
    """fn(f) wird vor jedem Bild gerufen (Lage von Gruppen)"""
    import bpy; bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: fn(sc.frame_current))
def netz(name, V, F, m, farbe=None, idx=None, glatt=True):
    import bpy; me = bpy.data.meshes.new(name); me.from_pydata(A(V, 'f8').tolist(), [], [tuple(map(int, q)) for q in F]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    g = np.ones(len(me.polygons), bool) if glatt is True else A(glatt); me.polygons.foreach_set('use_smooth', g)
    for q in (m if isinstance(m, (list, tuple)) else [m]): me.materials.append(M(q) if isinstance(q, str) else q)
    if idx is not None: me.polygons.foreach_set('material_index', A(idx, 'i4'))
    if farbe is not None:
        c = me.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); C = np.ones((len(V), 4), 'f4'); C[:, :3] = farbe; c.data.foreach_set('color', C.ravel())
    return o
def vmat(name, **k):
    """Material, dessen Farbe aus dem Punktattribut 'farbe' kommt"""
    neu = name not in __import__('kern')._M; m = mat(name, **k)
    if neu: nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'; nt.links.new(a.outputs['Color'], p.inputs['Base Color'])
    return m
def rahmen(P, ref=(0, 0, 1)):
    P = A(P, 'f8'); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-12; N = np.zeros_like(P); n = A(ref, 'f8')
    for i in range(len(P)): n = n-T[i]*(n@T[i]); n = n/(np.linalg.norm(n)+1e-12); N[i] = n
    return T, N, np.cross(T, N)
def zugV(P, prof, ref=(0, 0, 1)):
    """Querschnitt (n,2) oder (m,n,2) entlang P: Koordinate 0 entlang ref, 1 quer dazu -> (m,n,3)"""
    T, N, B = rahmen(P, ref); prof = A(prof, 'f8'); prof = np.broadcast_to(prof, (len(P),)+prof.shape[-2:]); return A(P)[:, None]+prof[..., :1]*N[:, None]+prof[..., 1:]*B[:, None]
def zugF(m, n, zu=True): 
    I = np.arange(m*n).reshape(m, n); a = I[:-1]; b = I[1:]; r = -1; k = slice(None) if zu else slice(0, n-1); s = lambda q: np.roll(q, r, 1)[:, k]; return np.stack([a[:, k], b[:, k], s(b), s(a)], -1).reshape(-1, 4).tolist()
def zug(name, fn, m, farbe=None, deckel=True, deckel_mat=None, ref=(0, 0, 1)):
    """fn(f) -> (Pfad, Profil); Rohr mit eigenen, flachen Deckeln. m Material, deckel_mat Material der Schnittflaeche"""
    def bau(f): V = zugV(*fn(f), ref) if not callable(ref) else zugV(*fn(f), ref(f)); return V
    V = bau(1); M_, n = V.shape[:2]; F = zugF(M_, n); k = len(F); voll = lambda V: np.concatenate([V.reshape(-1, 3), V[0], V[-1]]) if deckel else V.reshape(-1, 3)
    if deckel: F = F+[tuple(range(M_*n+n-1, M_*n-1, -1))]+[tuple(range(M_*n+n, M_*n+2*n))]
    if farbe is not None and deckel: farbe = np.concatenate([farbe, farbe[:n], farbe[-n:]])
    o = netz(name, voll(V), F, [m, deckel_mat or m], farbe, [0]*k+[1]*(len(F)-k), [True]*k+[False]*(len(F)-k)); return lebt(o, lambda f: voll(bau(f)))
def kreis(n=12): a = np.arange(n)*2*PI/n; return np.stack([np.cos(a), np.sin(a)], 1)
def roehre(P, R, n=12): R = np.broadcast_to(A(R, 'f8'), (len(P),)); return zugV(P, kreis(n)[None]*R[:, None, None])
def glattweg(P, m=48):
    """Catmull-Rom durch die Punkte, gleichmaessig in m Punkte geteilt"""
    P = A(P, 'f8'); Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); t = np.linspace(0, 1, 14, endpoint=False)[:, None]; o = []
    for i in range(1, len(Q)-2): a, b, c, d = Q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    o = np.vstack(o+[P[-1:]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; u = np.linspace(0, L[-1], m); return np.stack([np.interp(u, L, o[:, k]) for k in range(3)], 1)
def haarV(W, D, r):
    """feine Haare: Wurzel W, Vektor D (mit Laenge), Dicke r -> 4 Punkte je Haar"""
    W = A(W, 'f8'); D = A(D, 'f8'); h = np.where(np.abs(D[:, 2:]) < .8*np.linalg.norm(D, axis=1)[:, None], [[0, 0, 1.]], [[1., 0, 0]]); a = np.cross(D, h); a /= np.linalg.norm(a, axis=1)[:, None]+1e-12; b = np.cross(D, a); b /= np.linalg.norm(b, axis=1)[:, None]+1e-12; r = np.broadcast_to(A(r, 'f8'), (len(W),))[:, None]
    return np.stack([W+a*r, W+(-.5*a+.87*b)*r, W+(-.5*a-.87*b)*r, W+D], 1).reshape(-1, 3)
def haarF(k): b = np.arange(k)*4; return np.concatenate([np.stack([b, b+1, b+3], 1), np.stack([b+1, b+2, b+3], 1), np.stack([b+2, b, b+3], 1)]).tolist()
def lerp(a, b, t): return A(a, 'f8')+(A(b, 'f8')-A(a, 'f8'))*t
F_ = lambda h: A(rgb(h))
def ico(sub=2):
    import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1.); b.verts.ensure_lookup_table(); V = A([v.co[:] for v in b.verts]); F = A([[v.index for v in q.verts] for q in b.faces]); b.free(); return V, F
def viele(name, Vp, Fp, k, m, fn=None, V=None, farbe=None):
    """k Kopien eines Netzes als ein Objekt; fn(f) -> (k*len(Vp),3)"""
    F = (A(Fp)[None]+np.arange(k)[:, None, None]*len(Vp)).reshape(-1, A(Fp).shape[1]).tolist(); o = netz(name, V if V is not None else fn(1), F, m, farbe)
    return lebt(o, fn) if fn else o
# ================================================================= Haut
def haut_mat(name='armhaut', farbe='#e6ae8c', dunkel='#dc9e7e', felder=4.6, tiefe=.016, sss=.35, sss_r=.35):
    """Hautfelderung (Furchen zwischen kleinen Rauten) + feine Poren; felder = Felder je mm"""
    m = mat(name, farbe, .46, sss=sss, sss_r=sss_r, lack=.18); nt = m.node_tree; n = nt.nodes; L = nt.links.new
    if n.get('fertig'): return m
    p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); p.inputs['Coat Roughness'].default_value = .35; tc = n.new('ShaderNodeTexCoord'); tc.name = 'fertig'; nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; mv = n.new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY_ADD'; mv.inputs[1].default_value = (.5, .5, .5); L(tc.outputs['Object'], nz.inputs['Vector']); L(nz.outputs['Color'], mv.inputs[0]); sk = n.new('ShaderNodeVectorMath'); sk.operation = 'MULTIPLY'; sk.inputs[1].default_value = (1., .62, 1.); L(tc.outputs['Object'], sk.inputs[0]); L(sk.outputs[0], mv.inputs[2])
    def vor(sc): v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.voronoi_dimensions = '2D'; v.inputs['Scale'].default_value = sc; L(mv.outputs[0], v.inputs['Vector']); r = n.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Max'].default_value = .24; L(v.outputs['Distance'], r.inputs['Value']); return r.outputs[0]
    a = vor(felder); b = vor(felder*2.7); f = n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = felder*9; L(tc.outputs['Object'], f.inputs['Vector']); s = n.new('ShaderNodeMath'); s.operation = 'MULTIPLY_ADD'; s.inputs[1].default_value = .45; L(b, s.inputs[0]); L(a, s.inputs[2]); s2 = n.new('ShaderNodeMath'); s2.operation = 'MULTIPLY_ADD'; s2.inputs[1].default_value = .25; L(f.outputs[0], s2.inputs[0]); L(s.outputs[0], s2.inputs[2])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .75; bp.inputs['Distance'].default_value = tiefe; L(s2.outputs[0], bp.inputs['Height']); L(bp.outputs[0], p.inputs['Normal']); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb(dunkel), 1); r.color_ramp.elements[1].color = (*rgb(farbe), 1); r.color_ramp.elements[0].position = .15; r.color_ramp.elements[1].position = 1.; g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = .5; L(tc.outputs['Object'], g.inputs['Vector']); q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = .9; q.inputs[2].default_value = .10; L(a, q.inputs[0]); mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; L(q.outputs[0], mm.inputs[0]); w = n.new('ShaderNodeMapRange'); w.inputs['From Min'].default_value = .3; w.inputs['From Max'].default_value = .7; w.inputs['To Min'].default_value = .45; w.inputs['To Max'].default_value = 1.1; L(g.outputs[0], w.inputs['Value']); L(w.outputs[0], mm.inputs[1]); L(mm.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); return m
def rauschen(seed, n=9, lo=2., hi=14.):
    q = np.random.default_rng(seed); k = q.uniform(lo, hi, n); p = q.uniform(0, 6.28, n); a = 1/np.sqrt(k); a /= a.sum(); return lambda x: sum(b*np.sin(c*x+d) for b, c, d in zip(a, k, p))
def ruhe(o, V): o.data.attributes.new('ruhe', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', A(V, 'f4').ravel()); return o
def _knoten(name, **k):
    m = mat(name, **k); nt = m.node_tree; n = nt.nodes
    if n.get('ruhe'): return m, None, None, None, None
    a = n.new('ShaderNodeAttribute'); a.attribute_name = 'ruhe'; a.name = 'ruhe'; t = n.new('ShaderNodeAttribute'); t.attribute_name = 'tief'; return m, n, nt.links.new, a, t
def _rampe(n, stufen):
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stufen): e.new(.5)
    for q, (p, c) in zip(e, stufen): q.position = p; q.color = (*rgb(c), 1)
    return r
def zell_mat(k=62.):
    """lebende Oberhaut: Zellen mit Kern, unten eine dunkle Keimschicht"""
    m, n, L, a, t = _knoten('zellen', farbe='#f0b8a4', rau=.33, sss=.25, sss_r=.03, lack=.35)
    if n is None: return m
    p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = k; v.inputs['Randomness'].default_value = .8; mv = n.new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY'; mv.inputs[1].default_value = (1, .7, 1.12); L(a.outputs['Vector'], mv.inputs[0]); L(mv.outputs[0], v.inputs['Vector']); r = _rampe(n, [(.0, '#8a4d8e'), (.22, '#9c5a94'), (.30, '#f2b39f'), (.62, '#f7c9b6'), (.80, '#fff0e4')]); L(v.outputs['Distance'], r.inputs[0])
    r2 = _rampe(n, [(0, '#ffffff'), (.55, '#ffffff'), (.86, '#c98aa6'), (1, '#a8668f')]); L(t.outputs['Fac'], r2.inputs[0]); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1; L(r.outputs[0], mx.inputs[6]); L(r2.outputs[0], mx.inputs[7]); L(mx.outputs[2], p.inputs['Base Color'])
    b = n.new('ShaderNodeBump'); b.invert = True; b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .35/k; L(v.outputs['Distance'], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def horn_mat():
    """Hornschicht: viele duenne, blasse Lagen"""
    m, n, L, a, t = _knoten('horn', farbe='#f6dcb8', rau=.4, sss=.2, sss_r=.02, lack=.3)
    if n is None: return m
    p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 1.; mv = n.new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY'; mv.inputs[1].default_value = (9, 9, 330); L(a.outputs['Vector'], mv.inputs[0]); L(mv.outputs[0], z.inputs['Vector']); r = _rampe(n, [(.35, '#d9a877'), (.5, '#f3d3a8'), (.65, '#fff1d8')]); L(z.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .008; L(z.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def leder_mat():
    m, n, L, a, t = _knoten('leder', farbe='#e07a78', rau=.38, sss=.25, sss_r=.05, lack=.3)
    if n is None: return m
    p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 1.; z.inputs['Detail'].default_value = 4; mv = n.new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY'; mv.inputs[1].default_value = (8, 8, 42); L(a.outputs['Vector'], mv.inputs[0]); L(mv.outputs[0], z.inputs['Vector']); r = _rampe(n, [(.30, '#b8414c'), (.5, '#dd6f6f'), (.70, '#f0a197')]); L(z.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .02; L(z.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def xgitter(a, b, n, dicht=()):
    x = np.linspace(a, b, 4000); d = np.ones_like(x)
    for c, w, k in dicht: d += k*np.exp(-((x-c)/w)**2)
def straehnen(name, fn, R, m, farbe=None):
    """Haare als Cycles-Kurven: fn(f) -> (n,k,3), R (n,k)"""
    P = A(fn(1), 'f4'); n, k, _ = P.shape; c = bpy.data.hair_curves.new(name); c.add_curves([k]*n); c.attributes['position'].data.foreach_set('vector', P.ravel()); a = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.broadcast_to(A(R, 'f4'), (n, k)).astype('f4').ravel())
    if farbe is not None: C = np.ones((n*k, 4), 'f4'); C[:, :3] = np.repeat(farbe, k, 0) if len(farbe) == n else farbe; c.attributes.new('farbe', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', C.ravel())
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); c.materials.append(m)
    def h(sc, dg=None):
        r = fn(sc.frame_current); c.attributes['position'].data.foreach_set('vector', A(r, 'f4').ravel()); c.update_tag()
    bpy.app.handlers.frame_change_pre.append(h); return o
def haarnetz(W, az, La, wi, kr, r, phi=None, k=11, n=6, seit=None):
    """viele gebogene Haare als Rohre. W (h,3) Wurzel, az Richtung in der Flaeche, La Laenge, wi Winkel zur Haut (rad) an der Wurzel, kr Biegung zur Spitze (rad, negativ = neigt sich), r Dicke, phi Neigung der Haut um x. -> (h,k,n,3)"""
    h = len(W); s = np.linspace(0, 1, k); th = wi[:, None]+kr[:, None]*s[None]**1.3; ds = (La/(k-1))[:, None]; hd = np.stack([np.cos(az), np.sin(az), 0*az], 1); a = np.c_[np.zeros(h), np.cumsum((np.cos(th[:, 1:])+np.cos(th[:, :-1]))/2*ds, 1)]; z = np.c_[np.zeros(h), np.cumsum((np.sin(th[:, 1:])+np.sin(th[:, :-1]))/2*ds, 1)]
    P = hd[:, None]*a[..., None]; P[..., 2] += z; N = -hd[:, None]*np.sin(th)[..., None]; N[..., 2] += np.cos(th); B = np.broadcast_to(np.stack([-np.sin(az), np.cos(az), 0*az], 1)[:, None], N.shape)
    if seit is not None: P = P+B*(seit[:, None]*s[None]**2)[..., None]
    rr = r[:, None]*np.interp(s, [0, .15, .6, 1], [1.15, 1, .75, .08])[None]; K = kreis(n); V = P[:, :, None]+(N[:, :, None]*K[None, None, :, :1]+B[:, :, None]*K[None, None, :, 1:])*rr[..., None, None]
    if phi is not None: c, s_ = np.cos(phi)[:, None, None], np.sin(phi)[:, None, None]; V = np.stack([V[..., 0], V[..., 1]*c+V[..., 2]*s_, -V[..., 1]*s_+V[..., 2]*c], -1)
    return V+A(W)[:, None, None]
def vieleF(h, k, n): f = A(zugF(k, n)); return (f[None]+np.arange(h)[:, None, None]*(k*n)).reshape(-1, 4).tolist()
def haar_mat(name='haerchen', farbe='#8a5a2c', e=1.): return mat(name, farbe, .30, lack=.45, sss=.15, sss_r=.05*e)
ARM_R = 27.
def arm_haut(x, phi):
    """Unterarm entlang x: Radius nimmt zum Handgelenk (+x) ab, leichte Muskelwoelbung"""
    R = ARM_R*(1-.0022*x)+.35*np.sin(x*.21+1)*np.cos(phi*3)+.10*np.sin(x*.9+phi*7); return np.stack([x, R*np.sin(phi)*1.12, R*np.cos(phi)-ARM_R], -1)
def haut_punkte(n, seed, x=(-42, 42), ph=(-1.25, 1.25), min_d=2.6, frei=None):
    """Haarwurzeln gleichmaessig verstreut (Poisson)"""
    g = np.random.default_rng(seed); P = np.zeros((0, 2))
    for _ in range(n*60):
        q = A([g.uniform(*x), g.uniform(*ph)])
        if len(P) and (((P-q)*A([1, ARM_R]))**2).sum(1).min() < min_d**2: continue
        P = np.vstack([P, q])
        if len(P) >= n: break
    return P
def unterarm(e, auf, P, seed=3, L=(8, 12), ruhe_w=22., steh_w=72., dick=.075, hub=.95, breit=1.05, nx=330, nph=230, x=(-60, 62), farbe='#8a5a2c', felder=1.5, zusatz=None):
    """Hautflaeche mit Haaren. auf(f, x, phi, i) -> Aufrichtung je Haar 0..1 (darf ueberschwingen). e = Groesse eines Millimeters in der Szene (Material)"""
    from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix
    g = np.random.default_rng(seed); h = len(P); X = np.linspace(*x, nx); ph = np.linspace(-1.75, 1.75, nph); XX, PP = np.meshgrid(X, ph); V0 = arm_haut(XX.ravel(), PP.ravel()); W0 = arm_haut(P[:, 0], P[:, 1]); nor = np.stack([0*PP.ravel(), np.sin(PP.ravel()), np.cos(PP.ravel())], 1); nh = np.stack([0*P[:, 1], np.sin(P[:, 1]), np.cos(P[:, 1])], 1)
    T = cKDTree(V0).query_ball_point(W0, breit*2.6); I = np.concatenate([A(q, 'i8') for q in T]); J = np.repeat(np.arange(h), [len(q) for q in T]); d = np.linalg.norm(V0[I]-W0[J], axis=1)/breit; w = np.exp(-d**2*1.35)-.13*np.exp(-((d-1.75)/.45)**2); S = coo_matrix((w, (I, J)), (len(V0), h)).tocsr(); gr = g.uniform(.75, 1.2, h)
    IDX = np.arange(nx*nph).reshape(nph, nx); F = np.stack([IDX[:-1, :-1], IDX[:-1, 1:], IDX[1:, 1:], IDX[1:, :-1]], -1).reshape(-1, 4).tolist(); m = haut_mat('unterarm', '#e9b496', '#df9f83', felder=felder, tiefe=.10*e, sss=.32, sss_r=1.2*e); st = lambda f: A(auf(f, P[:, 0], P[:, 1], np.arange(h)), 'f8')
    haut = netz('unterarm', V0, F, m); lebt(haut, lambda f: V0+nor*(S@(st(f)*gr*hub))[:, None])
    La = g.uniform(*L, h); az = g.normal(0, .30, h); kr = g.uniform(-.55, -.12, h); jr = np.radians(g.normal(0, 5, h)); js = np.radians(g.normal(0, 6, h)); r = dick*g.uniform(.8, 1.2, h); se = g.normal(0, .8, h); k, n = 12, 6
    def hf(f):
        a = st(f); wi = np.radians(ruhe_w)+jr+(np.radians(steh_w-ruhe_w)+js-jr)*a; kk = kr*(1.25-.55*np.clip(a, 0, 1)); az_ = az
        if zusatz: wi, kk, az_ = zusatz(f, wi, kk, az)
        return haarnetz(W0+nh*(a*gr*hub*.93-.25)[:, None], az_, La, wi, kk, r, P[:, 1], k, n, se).reshape(-1, 3)
    hh = netz('haerchen', hf(1), vieleF(h, k, n), haar_mat('haerchen'+farbe, farbe, e)); lebt(hh, hf); return haut, hh
# ================================================================= Lena mit Kopfhoerern (Meter)
def tshirt(h, farbe='#ffffff', unten=.86):
    """glatte Huelle um den Oberkoerper mit kurzen Aermeln, laeuft mit dem Skelett (nach muecke-sechs-nadeln)"""
    import bmesh; from mathutils.bvhtree import BVHTree; b = h.body; ob = h.rig.data.bones; V = A([v.co[:] for v in b.data.vertices]); s1_, e1 = A(ob['upperarm01.L'].head_local), A(ob['lowerarm01.L'].head_local); ax = e1-s1_; W = V.copy(); W[:, 0] = np.abs(V[:, 0]); arm_ = ((W-s1_)@ax)/(ax@ax); halt = np.zeros(len(V)); gi = {g.index for g in b.vertex_groups if g.name.split('.')[0].rstrip('0123456789-') in ('lowerarm', 'wrist', 'metacarpal', 'finger')}
    for v in b.data.vertices: halt[v.index] = sum(g.weight for g in v.groups if g.group in gi)
    hals = A(ob['neck01'].head_local); hd = np.linalg.norm((V-(hals+A([0, -.012, .0])))*A([1, .95, 1.1]), axis=1); drin = (V[:, 2] > unten)*(V[:, 2] < hals[2]+.05)*(halt < .2)*((arm_ < .60)|(W[:, 0] < .155))*(hd > .080)*((V[:, 2] < hals[2]-.030)|(W[:, 0] > .070))
    me = b.data.copy(); o = bpy.data.objects.new('hemd', me); bpy.context.scene.collection.objects.link(o); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not drin[v.index]], context='VERTS'); bm.verts.ensure_lookup_table(); rest = set(bm.verts); teile = []
    while rest:
        st_ = [rest.pop()]; te = list(st_)
        while st_:
            for e_ in st_.pop().link_edges:
                for w_ in e_.verts:
                    if w_ in rest: rest.remove(w_); st_.append(w_); te.append(w_)
        teile.append(te)
    bmesh.ops.delete(bm, geom=[v for te in sorted(teile, key=len)[:-1] for v in te], context='VERTS'); gl = lambda k: [bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True) for _ in range(k)]; gl(14)
    for _ in range(170):
        N_ = {v: sum((e_.other_vert(v).co for e_ in v.link_edges if e_.is_boundary), Vector())/max(1, sum(e_.is_boundary for e_ in v.link_edges)) for v in bm.verts if v.is_boundary}
        for v, c_ in N_.items(): v.co = v.co.lerp(c_, .5)
    gl(4); bm.normal_update(); T = BVHTree.FromPolygons([tuple(q) for q in V], [tuple(p.vertices) for p in b.data.polygons])
    for i_ in range(22):
        gl(4)
        for v in bm.verts:
            p, n, _, d = T.find_nearest(v.co); k_ = (v.co-p).dot(n)
            u_ = .0085
            if k_ < u_: v.co += n*(u_-k_)
    bm.normal_update()
    from scipy.ndimage import minimum_filter, maximum_filter, gaussian_filter; bm.verts.ensure_lookup_table(); C = A([v.co[:] for v in bm.verts]); Nr = A([v.normal[:] for v in bm.verts]); ru = np.abs(C[:, 0]) < .165; nx_, nz_ = 100, 160; gx = np.linspace(-.17, .17, nx_); z0, z1 = C[:, 2].min(), hals[2]-.05; gz = np.linspace(z0, z1, nz_); ix = np.clip(((C[:, 0]+.17)/.34*(nx_-1)).round().astype(int), 0, nx_-1); iz = np.clip(((C[:, 2]-z0)/(z1-z0)*(nz_-1)).round().astype(int), 0, nz_-1)
    from scipy.interpolate import griddata
    for vz in (-1, 1):          # vorn, hinten
        m = ru*(Nr[:, 1]*vz > .15); GX, GZ = np.meshgrid(gx, gz); H = griddata(C[m][:, [0, 2]], C[m, 1]*vz, (GX, GZ), 'nearest'); K = maximum_filter(H, (1, 27)); K = np.maximum.accumulate((K+gz[:, None]*(-.55))[::-1], 0)[::-1]-gz[:, None]*(-.55); K = gaussian_filter(K, (7, 9)); w = (1-ez_a(np.abs(C[:, 0]), .09, .16))*(1-ez_a(C[:, 2], z1-.13, z1-.03)); ziel = K[iz, ix]; C[m, 1] += vz*(np.maximum(0, ziel[m]-C[m, 1]*vz)*w[m])
    tz = np.linspace(z0, z1, 60); bw = A([np.abs(C[(np.abs(C[:, 2]-q) < .012)*(np.abs(C[:, 0]) < .21), 0]).max(initial=.1) for q in tz]); br = np.interp(hals[2]-.20, tz, bw)*.76; k_ = np.clip(br/bw, .97, 1.4)*(tz < hals[2]-.20)+1*(tz >= hals[2]-.20); k_ = gaussian_filter(k_, 3); u = np.abs(C[:, 0]) < .22; C[u, 0] *= np.interp(C[u, 2], tz, k_)
    for v, c_ in zip(bm.verts, C): v.co = c_
    gl(6)
    for _ in range(90):
        N_ = {v: sum((e_.other_vert(v).co for e_ in v.link_edges if e_.is_boundary), Vector())/max(1, sum(e_.is_boundary for e_ in v.link_edges)) for v in bm.verts if v.is_boundary}
        for v, c_ in N_.items(): v.co = v.co.lerp(c_, .5)
    gl(3)
    kr_ = [v for v in bm.verts if v.is_boundary and abs(v.co.x) < .115 and v.co.z > hals[2]-.12]   # Halsausschnitt: glatte, symmetrische Kurve
    if len(kr_) > 10:
        Q = A([v.co[:] for v in kr_]); cy = (Q[:, 1].max()+Q[:, 1].min())/2; th = np.arctan2(Q[:, 0], -(Q[:, 1]-cy)); B_ = np.stack([np.cos(k*th) for k in range(4)], 1); r_ = np.hypot(Q[:, 0], Q[:, 1]-cy); rf = B_@np.linalg.lstsq(B_, r_, rcond=None)[0]; zf = B_@np.linalg.lstsq(B_, Q[:, 2], rcond=None)[0]
        for v, a_, rr, zz in zip(kr_, th, rf, zf): v.co = (rr*math.sin(a_), cy-rr*math.cos(a_), zz)
    ea = ax/np.linalg.norm(ax); q1 = np.cross(ea, [0, 1, 0]); q1 /= np.linalg.norm(q1); q2 = np.cross(ea, q1); fs = lambda w: np.stack([np.ones_like(w), np.cos(w), np.sin(w), np.cos(2*w), np.sin(2*w)], 1); m = (np.abs(arm_-.55) < .07)*(halt < .3)*(V[:, 0] > .15); D_ = V[m]-s1_; bw_ = np.arctan2(D_@q2, D_@q1); br_ = np.hypot(D_@q2, D_@q1); cf = np.linalg.lstsq(fs(bw_), br_, rcond=None)[0]   # Aermelsaum: sauberer Ring um den Oberarm
    for v in [v for v in bm.verts if v.is_boundary and abs(v.co.x) > .15 and v.co.z > unten+.10]:
        se = 1 if v.co.x > 0 else -1; d_ = A([v.co.x*se, v.co.y, v.co.z])-s1_; w_ = math.atan2(d_@q2, d_@q1); rr = float((fs(A([w_]))@cf)[0])+.013; c_ = s1_+ax*.55+(q1*math.cos(w_)+q2*math.sin(w_))*rr; v.co = (c_[0]*se, c_[1], c_[2])
    gl(3); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
    for r_ in range(5):       # nach dem Glaetten wieder vor die Haut schieben
        gl(2)
        for v in bm.verts:
            if abs(v.co.x) < .135 and v.co.z < hals[2]-.12: continue      # vorn haengt der Stoff frei (Koerper darunter ist ausgeblendet)
            p, n, _, d = T.find_nearest(v.co); k_ = (v.co-p).dot(n); u_ = .009
            if k_ < u_: v.co += n*(u_-k_)
    bm.normal_update(); grat = lambda x: (1-abs(math.sin(x)))**1.6; ach = A(ob['upperarm01.L'].head_local)-A([.0, 0, .06])
    for v in [v for v in bm.verts if not v.is_boundary]:      # Falten: haengend am Bauch, strahlend aus der Achsel
        q = v.co; x = abs(q.x); d = math.hypot(x-ach[0], q.z-ach[2]); w = math.atan2(q.z-ach[2], x-ach[0]); se = 1 if q.x > 0 else -1
        f1 = grat(q.x*31+1.3*math.sin(q.z*11+q.x*5)+.6)*float(ez(ach[2]-q.z, .0, .22)); f2 = grat(w*4.2+se*.5+.35*math.sin(d*30))*math.exp(-(d/.085)**2)*min(1, d/.03)
        v.co += v.normal*(.0145*f1+.0125*f2)
    gl(1)
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(mat('hemd', farbe, .92, relief=.5, korn=34, fleck=.18))
    for g in b.vertex_groups: o.vertex_groups.new(name=g.name) if g.name not in o.vertex_groups else None
    a = o.modifiers.new('rig', 'ARMATURE'); a.object = h.rig; so = o.modifiers.new('d', 'SOLIDIFY'); so.thickness = .004; so.offset = 1; su = o.modifiers.new('s', 'SUBSURF'); su.levels = su.render_levels = 1; o.parent = b.parent; weg = b.vertex_groups.new(name='unterm_hemd'); inn = drin*(arm_ < .32)*(hd > .086)*((V[:, 2] < hals[2]-.030)|(W[:, 0] > .080))*(V[:, 2] > unten+.02); weg.add([int(i) for i in np.nonzero(inn)[0]], 1., 'REPLACE'); ma = b.modifiers.new('verdeckt', 'MASK'); ma.vertex_group = weg.name; ma.invert_vertex_group = True; ma.show_viewport = False; return o
def an_knochen(h, o, bone='head'):
    """haengt o (in Ruhelage der Figur gebaut) an einen Knochen"""
    o.parent = h.rig; o.parent_type = 'BONE'; o.parent_bone = bone; b = h.rig.data.bones[bone]; o.matrix_parent_inverse = (b.matrix_local@Matrix.Translation((0, b.length, 0))).inverted(); return o
def haarbogen(y, z, w, sonst):
    """aeusserer Umriss der Frisur (Ruhelage) ueber dem Scheitel: Abstand von (0, y, z) je Winkel w"""
    from scipy.spatial import ConvexHull; from scipy.ndimage import gaussian_filter1d
    c = bpy.data.objects['lena_hair'].data; P = np.empty(len(c.points)*3, 'f4'); c.attributes['position'].data.foreach_get('vector', P); P = P.reshape(-1, 3); P = P[np.abs(P[:, 1]-y) < .016]; a = np.arctan2(P[:, 2]-z, P[:, 0]); r = np.hypot(P[:, 0], P[:, 2]-z); ws = np.linspace(0, PI, 37); R = A([np.percentile(r[m], 98) if (m := np.abs(a-q) < .06).sum() > 20 else sonst for q in ws]); R = np.maximum(R, R[::-1]); X = np.stack([R*np.cos(ws), R*np.sin(ws)], 1); hu = np.sort(ConvexHull(np.vstack([X, [[0, -.05]]])).vertices); hu = hu[hu < 37]
    tau = np.linspace(0, 1, 400); H = np.stack([np.interp(tau, hu/36, X[hu, i]) for i in (0, 1)], 1); R = np.interp(ws, np.arctan2(H[:, 1], H[:, 0]), np.hypot(H[:, 0], H[:, 1])); return np.interp(w, ws, gaussian_filter1d(R, 1.6, mode='nearest'))-.002
def kopfhoerer(h):
    """grosse weisse Kopfhoerer ohne Marke: Buegel mit Polster, Schalen, Ohrpolster, silberne Gelenke"""
    b = h.body; V = A([v.co[:] for v in b.data.vertices]); e = h.rig.data.bones['eye.L'].head_local; ze, ye = e.z, e.y; top = V[:, 2].max(); m = (np.abs(V[:, 2]-ze+.005) < .012)*(np.abs(V[:, 1]-ye-.085) < .02); bx = float(np.abs(V[m, 0]).max()) if m.any() else .075; mi = A([0, ye+.088, ze-.018]); Ho = top-mi[2]+.030; Br = bx+.028
    weiss = mat('kh_weiss', '#f7f8fa', .22, lack=.7); grau = mat('kh_polster', '#d9dde3', .7, relief=.25, korn=300); sil = M('stahl'); O = []; w = np.linspace(-.02, PI+.02, 70); Rh = haarbogen(mi[1], mi[2]+.02, w, .092); rad = np.stack([np.cos(w), 0*w, np.sin(w)], 1); B = A([0, mi[1], mi[2]+.02])+rad*(Rh+.0155)[:, None]; n = 20; a = np.arange(n)*2*PI/n; pr = lambda x, y: np.stack([np.sign(np.cos(a))*np.abs(np.cos(a))**.6*x, np.sign(np.sin(a))*np.abs(np.sin(a))**.6*y], 1)
    O.append(netz('buegel', zugV(B, pr(.0050, .0155), (0, 0, 1)).reshape(-1, 3), zugF(70, n), weiss)); q = B[9:61]-rad[9:61]*.0110; O.append(netz('buegelpolster', zugV(q, pr(.0065, .0150), (0, 0, 1)).reshape(-1, 3), zugF(52, n), grau))   # Polster liegt auf dem Haar auf
    for s in (1, -1):
        def sch(prof, mm, z=0.):   # Drehkoerper um x, leicht oval
            o = dreh(prof, mm, 64, 'schale'); o.scale = (1.16, 1, 1); o.rotation_euler = (0, s*PI/2, 0); o.location = (s*(bx-.014), mi[1], mi[2]); o.modifiers.remove(o.modifiers['kanten']) if 'kanten' in o.modifiers else None; O.append(o); return o
        sch([(.018, .002), (.024, .000), (.034, .002), (.0385, .008), (.0385, .014), (.034, .020), (.018, .020)], grau); sch([(0, .016), (.036, .016), (.0410, .019), (.0420, .025), (.0405, .034), (.034, .041), (.024, .044), (0, .0455)], weiss); sch([(0, .0450), (.0215, .0436), (.0225, .0448), (.0215, .0462), (0, .0466)], sil)
        G = A([(s*Br*1.0, mi[1], mi[2]+.055), (s*(Br+.004), mi[1], mi[2]+.030), (s*(Br+.004), mi[1], mi[2]+.008)]); O.append(netz('gelenk', roehre(glattweg(G, 20), .0052, 12).reshape(-1, 3), zugF(20, 12), sil))
    return [an_knochen(h, o) for o in O]
def armhaare(h, auf, side='L', n=420, seed=2, L=(.010, .016), dick=.00011, farbe='#80552e', oben=None):
    """echte Haerchen auf dem Unterarm der Figur, haften am verformten Netz. auf(f) -> 0..1"""
    b = h.body; gi = {g.index for g in b.vertex_groups if g.name in (f'lowerarm01.{side}', f'lowerarm02.{side}')}; me = b.data; W = np.zeros(len(me.vertices))
    for v in me.vertices: W[v.index] = sum(g.weight for g in v.groups if g.group in gi)
    g = np.random.default_rng(seed); PL = [p for p in me.polygons if min(W[i] for i in p.vertices) > .55 and (oben is None or oben(p))]; ar = A([p.area for p in PL]); T = g.choice(len(PL), n, p=ar/ar.sum()); FI = A([(list(PL[t].vertices)+[PL[t].vertices[0]])[:4] for t in T]); bc = g.dirichlet((1, 1, 1, 1), n); La = g.uniform(*L, n); st = g.uniform(.0, .30, n); nz = g.normal(0, .22, (n, 3)); r = dick*g.uniform(.8, 1.2, n)
    def bau(f):
        ev = b.evaluated_get(bpy.context.evaluated_depsgraph_get()); m2 = ev.data; k = len(m2.vertices); c = np.empty(k*3, 'f4'); m2.vertices.foreach_get('co', c); c = c.reshape(-1, 3); no = np.empty(k*3, 'f4'); m2.vertices.foreach_get('normal', no); no = no.reshape(-1, 3); P = (c[FI]*bc[..., None]).sum(1); N = (no[FI]*bc[..., None]).sum(1); N /= np.linalg.norm(N, axis=1)[:, None]; pb = h.rig.pose.bones; ax = A((pb[f'wrist.{side}'].head-pb[f'lowerarm01.{side}'].head).normalized()); D = ax+nz*.6; D -= N*(D*N).sum(1)[:, None]; D /= np.linalg.norm(D, axis=1)[:, None]; e = auf(f); s = np.linspace(0, 1, 7)[None, :, None]; an = np.radians(20+58*e)+st*.3; d0 = (D*np.cos(an)[:, None]+N*np.sin(an)[:, None])[:, None]*La[:, None, None]; return P[:, None]+d0*s+(D[:, None]*.25-N[:, None]*.20*(1-.6*e))*La[:, None, None]*s**2
    o = straehnen('armhaare', bau, r[:, None]*np.interp(np.linspace(0, 1, 7), [0, .6, 1], [1, .8, .15])[None], mat('armhaar', farbe, .4)); o.parent = b.parent; o.matrix_world = b.matrix_world.copy(); hh = bpy.app.handlers; fn = hh.frame_change_pre.pop(); hh.frame_change_post.append(fn); return o
def leichte_haut(h, sss=True):
    """Rauschknoten der Haut durch ihren Mittelwert ersetzen (Poren kommen aus der gebackenen Karte): spart rund ein Drittel der Rechenzeit"""
    for m in h.body.data.materials:
        nt = m.node_tree
        for n in [n for n in nt.nodes if n.type == 'TEX_NOISE']:
            for l in list(n.outputs[0].links)+list(n.outputs[1].links):
                q = l.to_socket; nt.links.remove(l); d = q.default_value if hasattr(q, 'default_value') else None
                if isinstance(d, float): q.default_value = .5
            nt.nodes.remove(n)
        for n in [n for n in nt.nodes if n.type == 'BUMP']:      # Mikrorelief ohne Rauschen ist flach
            if not n.inputs['Normal'].links and any(l.to_node.type == 'BUMP' for l in n.outputs[0].links): nt.nodes.remove(n)
        for n in nt.nodes:
            if n.type == 'BSDF_PRINCIPLED':
                n.subsurface_method = 'BURLEY'      # Random Walk ist viel langsamer
                if not sss: n.inputs['Subsurface Weight'].default_value = 0
def duenner(o, jede=1, k=14, breiter=1.):
    """macht die Frisur schneller: nur jede zweite Straehne, k statt 45 Punkte, dafuer dicker"""
    c = o.data; n = len(c.curves); weg = [i for i in range(n) if i % jede]; c.remove_curves(indices=weg) if weg else None; n = len(c.curves); of = np.empty(n+1, 'i4'); c.curve_offset_data.foreach_get('value', of); sz = np.diff(of); neu = np.minimum(sz, k); art = {'FLOAT': ('value', 1), 'FLOAT_VECTOR': ('vector', 3), 'FLOAT_COLOR': ('color', 4), 'FLOAT2': ('vector', 2)}; D = {}
    q = of[:-1, None]+np.linspace(0, 1, k)[None]*(sz-1)[:, None]; mk = np.arange(k)[None] < neu[:, None]; q = np.where((sz < k)[:, None], of[:-1, None]+np.minimum(np.arange(k)[None], (sz-1)[:, None]), q)[mk]; a = np.floor(q).astype(int); b = np.minimum(a+1, of[-1]-1); w = (q-a)[:, None]; b = np.where(w[:, 0] > 0, b, a)
    for t_ in c.attributes:
        if t_.domain == 'POINT' and t_.data_type in art: f, m = art[t_.data_type]; x = np.empty(of[-1]*m, 'f4'); t_.data.foreach_get(f, x); x = x.reshape(-1, m); D[t_.name] = (f, x[a]*(1-w)+x[b]*w)
    c.resize_curves([int(x) for x in neu])
    for na, (f, x) in D.items(): c.attributes[na].data.foreach_set(f, (x*(breiter if na == 'radius' else 1)).astype('f4').ravel())
    c.update_tag(); return o
def lena(t, seed=2, blinks=True, farbe='#24407e', detail='mid'):
    import motion as Mo, actors; bpy.app.handlers.frame_change_post.clear(); h = actors.actor('lena', 'drinnen', pose='steht', seed=1, detail=detail, clothes=False); h.hemd = tshirt(h, farbe); h.kh = kopfhoerer(h); [duenner(o) for o in bpy.data.objects if o.name == 'lena_hair']; leichte_haut(h); return h, Mo, A(actors.eyes(h))
# ================================================================= Hautblock im Schnitt (mm). z = 0 Oberflaeche, Schnitt bei y = 0, Blick aus -y. Haare lehnen nach rechts
XE = A([-1.95, .55, 3.05]); TH0 = math.radians(47); LB = 3.0; DTH = math.radians(24); HUB = .72; MUSK = (1.62, 1.50, -.42)   # Austritt der Haare, Neigung, Balglaenge, Drehung, Huegel; Muskel: Ansatz am Balg (Tiefe), Versatz oben (x, z)
DV = A([-math.cos(TH0), 0, -math.sin(TH0)])                            # Richtung Austritt -> Zwiebel
def balg_r(s):
    """Aussenradius des Haarbalgs, s = Abstand vom Austritt entlang der Achse"""
    return np.interp(s, [-.1, 0, .25, .9, 1.62, 2.1, 2.45, 2.72, 2.92, 3.05], [.40, .36, .27, .25, .30, .27, .34, .43, .36, .10])
def achs(P, i):
    """Laenge entlang und Abstand quer (rechts oben positiv) zur Achse von Haar i"""
    dx, dz = P[..., 0]-XE[i], P[..., 2]; return dx*DV[0]+dz*DV[2], dx*(-DV[2])+dz*DV[0]
class Block:
    """zug(f) -> Anspannung je Haar (3,), auf(f, W) -> Aufrichtung der hinteren Haare"""
    def __init__(s, zug=None, x=(-5.0, 4.75), unten=-5.0, hinten=3.6, fett=-3.55, nx=330, haare=True, hinterhaare=26, fasern=420, seed=4, nerv=False, muskeln=True, muskel_alpha=1.):
        s.zug = zug or (lambda f: np.zeros(3)); s.hub = lambda f: 1.; s.x = x; s.u = unten; s.h = hinten; h1 = rauschen(seed, 9, 2, 14); h2 = rauschen(seed+1, 7, 9, 24); h3 = rauschen(seed+2, 6, 1.2, 5); s.teile = []; s.leucht = {}
        s.oben = lambda X: .030*h1(X); s.horn = lambda X: s.oben(X)-.075*(1+.35*h1(X*3+2)); s.basal = lambda X: s.oben(X)*.6-.30-.075*2.1*h2(X); s.fz = lambda X: fett+.16*h3(X); g = np.random.default_rng(seed); X = np.linspace(*x, nx)
        # Haare auf der Flaeche hinter dem Schnitt
        P = []; 
        for _ in range(4000):
            if len(P) >= hinterhaare: break
            q = A([g.uniform(x[0]+.5, x[1]-.5), g.uniform(.95, hinten-.35)]); 
            if all(np.hypot(*(q-p)) > .72 for p in P): P.append(q)
        s.W = A(P) if P else np.zeros((0, 2)); s.wv = g.uniform(.8, 1.1, len(s.W))
        for nm, zo, zu, k, m in (('horn', s.oben, s.horn, 6, horn_mat()), ('zellen', s.horn, s.basal, 14, zell_mat(24)), ('leder', s.basal, s.fz, 70, leder_mat()), ('fettgrund', s.fz, lambda X: 0*X+unten, 16, M('fett', korn=7, sss_r=.1))):
            t = np.linspace(0, 1, k); Z = zo(X)[None]*(1-t[:, None])+zu(X)[None]*t[:, None]; V = np.stack([np.broadcast_to(X, Z.shape), 0*Z, Z], -1).reshape(-1, 3); I = np.arange(k*nx).reshape(k, nx); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); c = V[F].mean(1); loch = np.zeros(len(F), bool)
            for i in range(3): a, q = achs(c, i); loch |= (a > .0)*(a < LB+.02)*(np.abs(q) < balg_r(a)-.05)
            if haare: F = F[~loch]
            o = s.teil(nm, V, F.tolist(), m); o.data.attributes.new('tief', 'FLOAT', 'POINT').data.foreach_set('value', np.repeat(t, nx).astype('f4'))
        Y = np.r_[0, np.linspace(0, 1, 60)[1:]**1.25*hinten]; ff = rauschen(seed+5, 6, 1.5, 7); H = s.oben(X)[None]+.03*ff(Y)[:, None]*np.clip(Y/.2, 0, 1)[:, None]; V = np.stack([np.broadcast_to(X, H.shape), np.broadcast_to(Y[:, None], H.shape), H], -1).reshape(-1, 3); I = np.arange(len(Y)*nx).reshape(len(Y), nx); F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); c = V[F].mean(1)
        if haare: F = F[~np.any([((c[:, 0]-xe+.02)/.20)**2+(c[:, 1]/.13)**2 < 1 for xe in XE], 0)]
        s.teil('oberseite', V, F.tolist(), haut_mat('blockhaut', '#efbd9f', '#dc9e80', felder=2.6, tiefe=.028, sss=.25, sss_r=.15))
        for e, xx in ((-1, x[0]), (1, x[1])):          # Seiten: Oberhaut, Lederhaut, Fett als Baender
            for zo, zu, m in ((s.oben, s.basal, zell_mat(24)), (s.basal, s.fz, leder_mat()), (s.fz, lambda X: 0*X+unten, M('fett', korn=7, sss_r=.1))):
                yy = np.linspace(0, hinten, 24); zz = np.linspace(0, 1, 16); a, b = float(zo(A([xx]))[0]), float(zu(A([xx]))[0]); V = np.stack([np.full((16, 24), xx), np.broadcast_to(yy, (16, 24)), a+(b-a)*np.broadcast_to(zz[:, None], (16, 24))], -1).reshape(-1, 3); s.teil('seite', V, zugF(16, 24, False), m)
        s.fasern(g, fasern, fett, haare); s.fettzellen(g, x, unten); s.gefaesse(x)
        if haare: [s.balg(i) for i in range(3)]; s.schaefte()
        if len(s.W): s.hinterhaare(g)
        if muskeln and haare: s.muskel = [s.muskelbau(i) for i in range(3)]
        if nerv: s.nervbau()
    # ---- gemeinsame Verformung
    def feld(s, P, f):
        e = s.zug(f); P = A(P, 'f8').copy(); x, y, z = P[..., 0], P[..., 1], P[..., 2]; tief = np.clip(-z/.7, 0, 1); tief = tief*tief*(3-2*tief); W = 0; D = np.zeros(P.shape); ab = np.exp(-(np.clip(y, 0, None)/1.3)**2)*np.clip((z-s.u)/1.2, 0, 1)
        rand = np.clip((x-s.x[0])/.5, 0, 1)*np.clip((s.x[1]-x)/.5, 0, 1)
        for i in range(3):
            a, q = achs(P, i); sa = np.clip(a, 0, LB); d2 = (a-sa)**2+q**2; w = np.exp(-(d2/.75)**1.2); an = DTH*e[i]; dx, dz = x-XE[i], z; c, s_ = math.cos(an), math.sin(an); D[..., 0] += w*(dx*c-dz*s_-dx); D[..., 2] += w*(dx*s_+dz*c-dz); W = W+w
        D *= (tief*ab*rand/np.maximum(1, W))[..., None]; return P+D+np.stack([0*x, 0*x, s.huegel(x, y, z, f, e)*rand], -1)
    def huegel(s, x, y, z, f, e):
        t = np.exp(np.clip(z, None, 0)/2.6)*np.clip((z-s.u)/1.5, 0, 1); H = 0; e = e*s.hub(f)
        for i in range(3): H = H+e[i]*(HUB*np.exp(-(((x-XE[i])/.62)**2+(y/.70)**2))-.12*np.exp(-(((x-XE[i]-MUSK[1]*.86)/.34)**2+(y/.55)**2)))
        if len(s.W) and np.ndim(x):
            m = z > -1.2; em = float(np.mean(e)); xs, ys = x[m], y[m]; h = np.zeros(xs.shape)
            for (a, b), v in zip(s.W, s.wv): h += v*np.exp(-(((xs-a)/.40)**2+((ys-b)/.40)**2))
            H = H+0.; H[m] += .62*em*h*np.clip(ys/.4, 0, 1)
        return H*t
    def teil(s, name, V, F, m, farbe=None): V = A(V, 'f8'); o = ruhe(netz(name, V, F, m, farbe), V); s.teile.append(o); return lebt(o, lambda f: s.feld(V, f))
    def fasern(s, g, n, fett, frei):
        VV = []; CC = []; FF = []; k = 0; pal = [F_(q) for q in ('#f3b4a8', '#e98d86', '#d9616a', '#f8cfc2', '#e47c7c', '#c94b58')]
        for i in range(n):
            L = g.uniform(.5, 1.7); xm = g.uniform(*s.x); zm = g.uniform(fett+.1, -.5); nk = rauschen(1000+i, 4, 6/L*.6, 14/L); w = np.linspace(-.5, .5, 26); r = g.uniform(.018, .042); P = np.stack([xm+w*L, np.full(26, g.uniform(-.3, .6)*r), zm+g.uniform(-.35, .35)*w*L+nk(w*L)*L*.10], 1); ok = (P[:, 0] > s.x[0]+.02)*(P[:, 0] < s.x[1]-.02)*(P[:, 2] < s.basal(P[:, 0])-r)*(P[:, 2] > s.fz(P[:, 0])+r)
            if frei:
                for j in range(3): a, q = achs(P, j); ok &= ~((a > -.4)*(a < LB+.1)*(np.abs(q) < balg_r(a)+r))
            best = max((list(q) for q in np.split(np.arange(26), np.where(np.diff(ok.astype(int)))[0]+1) if ok[q[0]]), key=len, default=[])
            if len(best) < 7: continue
            P = P[best]; m = len(P); V = roehre(P, r*np.sin(PI*np.linspace(.04, .96, m))**.45, 7).reshape(-1, 3); VV.append(V); FF += (A(zugF(m, 7))+k).tolist(); k += len(V); CC.append(np.tile(pal[g.integers(len(pal))]*g.uniform(.9, 1.1), (len(V), 1)))
        s.teil('fasern', np.vstack(VV), FF, vmat('fasern_m', rau=.32, sss=.2, sss_r=.05, lack=.45), np.vstack(CC).clip(0, 1))
    def fettzellen(s, g, x, unten):
        Vk, Fk = ico(3); P = []
        for i in range(420): q = g.uniform(.17, .32); xx = g.uniform(x[0]+.1, x[1]-.1); P.append((xx, g.uniform(-.03, .06), g.uniform(unten+.1, s.fz(A([xx]))[0]-q*.7), q))
        P = A(P); V = P[:, None, :3]+Vk[None]*P[:, None, 3:]*A([1, .45, .92]); V[..., 0] = V[..., 0].clip(x[0], x[1]); V[..., 2] = V[..., 2].clip(unten, None); s.teil('fettzellen', V.reshape(-1, 3), (A(Fk)[None]+np.arange(len(P))[:, None, None]*len(Vk)).reshape(-1, 3).tolist(), M('fett', korn=4, sss_r=.12))
    def rohr(s, name, P, R, m, k=60, n=12): P = glattweg(P, k); R = np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(np.atleast_1d(R))), np.atleast_1d(R)); return s.teil(name, roehre(P, R, n).reshape(-1, 3), zugF(k, n), m)
    def gefaesse(s, x):
        for dz, m, ph, r in ((-3.30, 'ader_rot', .4, .085), (-3.52, 'ader_blau', 1.9, .10)):
            X = np.linspace(*x, 14); s.rohr('ader', [(a, -.05, dz+.10*math.sin(a*1.3+ph)) for a in X], r, m, 160)
        for i in range(3): e = A([XE[i], 0, 0])+DV*(LB-.12); s.rohr('kapa', [(e[0]-.55, -.05, -3.28), (e[0]-.35, -.07, e[2]-.42), (e[0]-.05, -.09, e[2]-.12), (e[0]+.02, -.08, e[2]+.08)], [.05, .04, .03], 'ader_rot', 40, 8); s.rohr('kapv', [(e[0]+.45, -.05, -3.45), (e[0]+.28, -.07, e[2]-.45), (e[0]+.08, -.09, e[2]-.15), (e[0]+.05, -.08, e[2]+.06)], [.055, .045, .03], 'ader_blau', 40, 8)
    def balg(s, i):
        """halbierter Schlauch: aeussere Bindegewebshuelle, helle Wurzelscheide, innere Scheide, Zwiebel mit Papille, Talgdruese"""
        k = 110; a = np.linspace(-.02, LB+.05, k); C = A([XE[i], 0, 0])+DV*a[:, None]; R = balg_r(a); bo = 1-ez_a(a, 2.35, 2.9)
        def halb(ra, ri, nm, m, y0):          # Halbring im Schnitt, Kanten zur Kamera leicht gerundet
            n = 15; w = np.linspace(0, PI, n); ru = .012; Q = []
            for rA, rI in zip(ra, ri):
                d = max(rA-rI, .004); au = [(rA*math.cos(q), rA*math.sin(q)) for q in w]; inn = [(rI*math.cos(q), rI*math.sin(q)) for q in w[::-1]]; mi = [(-(rI+d*.75), -ru), (-(rI+d*.25), -ru)]; m2 = [((rI+d*.25), -ru), ((rI+d*.75), -ru)]; Q.append(au+mi+inn+m2)
            Q = A(Q); u = A([-DV[2], 0, DV[0]]); V = C[:, None]+Q[..., :1]*u+Q[..., 1:]*A([0, 1, 0]); V[..., 1] += y0; V[..., 2] = np.minimum(V[..., 2], .012-y0*.5); o = s.teil(nm, V.reshape(-1, 3), zugF(k, Q.shape[1]), m); return o
        halb(R+.02, np.maximum(R-.055, .02), 'huelle', mat('huelle', '#f6b8a4', .3, sss=.25, sss_r=.05, lack=.4), -.016); halb(np.maximum(R-.045, .03), np.maximum(R-.135-.05*(a > 2.4), .012), 'scheide', mat('scheide', '#ffe6c8', .32, sss=.3, sss_r=.05, lack=.4), -.010); halb(np.maximum(R-.128, .02), np.maximum(R-.155-.03*(a > 2.4), .008), 'innen', mat('innen', '#e8a35c', .35, lack=.4), -.006)
        # Zwiebel: Haarmatrix, unten offen ueber der Papille
        zk = np.linspace(2.18, 2.93, 40); zr = np.interp(zk, [2.18, 2.35, 2.55, 2.75, 2.88, 2.93], [.075, .12, .20, .235, .19, .10]); o = s.teil('zwiebel', roehre(A([XE[i], .02, 0])+DV*zk[:, None], zr, 18).reshape(-1, 3), zugF(40, 18), mat('zwiebel', '#7a4a2a', .34, lack=.4, relief=.3, korn=14, fleck=.5, fleck_farbe='#4a2814')); Vk, Fk = ico(3); q = A([XE[i], -.14, 0])+DV*2.80; s.teil('papille', Vk*A([.085, .08, .11])+q, Fk, mat('papille', '#e23b42', .3, lack=.5, sss=.2, sss_r=.03))
        g = np.random.default_rng(30+i); VV = []
        for j in range(16): w = g.uniform(0, 2*PI); d = g.uniform(0, 1)**.5; c = A([XE[i], 0, 0])+DV*(.86+.27*d*math.sin(w))+A([-DV[2], 0, DV[0]])*(.41+.15*d*math.cos(w)); VV.append(Vk*g.uniform(.085, .125)*A([1, .75, 1])+c+A([0, .02+.03*(1-d)-.05, 0]))
        s.teil('talg', np.vstack(VV), (A(Fk)[None]+np.arange(16)[:, None, None]*len(Vk)).reshape(-1, 3).tolist(), M('fett', farbe='#fbe29a', korn=9, sss_r=.06))
    def schaefte(s, L=6.6, r=.064):
        """Haarschaft unten im Feld, oben frei: Winkel aus der Anspannung"""
        s.wank = lambda f: np.zeros(3); ku = 40; ko = 44; k = ku+ko; n = 10; R = np.r_[np.full(ku, r), r*np.interp(np.linspace(0, 1, ko), [0, .5, 1], [1, .8, .10])]
        for i in range(3):
            def bau(f, i=i):
                e = s.zug(f)[i]; U = A([XE[i], -.0, 0])+DV*np.linspace(2.3, .0, ku)[:, None]; U = s.feld(U, f); U[:, 1] = -.01; t0 = U[-1]-U[-6]; w0 = math.atan2(t0[2], t0[0]); w1 = math.radians(24+46*e)+s.wank(f)[i]; q = np.linspace(0, 1, ko+1)[1:]; w = w0+(w1-w0)*(1-np.exp(-q*7))-math.radians(20)*q*(1.15-.5*min(1, max(0, e))); st = L/ko; O = U[-1]+np.cumsum(np.stack([np.cos(w), 0*w, np.sin(w)], 1)*st, 0); return roehre(np.vstack([U, O]), R, n).reshape(-1, 3)
            o = netz('schaft', bau(1), zugF(k, n), mat('schaft', '#7b4a22', .28, lack=.6, relief=.25, korn=30)); lebt(o, bau); s.teile.append(o)
    def hinterhaare(s, g):
        h = len(s.W); La = g.uniform(4., 6.4, h); az = g.normal(0, .22, h); kr = g.uniform(-.5, -.15, h); r = np.full(h, .050)*g.uniform(.85, 1.1, h); j = np.radians(g.normal(0, 4, h)); se = g.normal(0, .4, h)
        def bau(f): e = float(np.mean(s.zug(f))); W = np.c_[s.W, .62*e*s.hub(f)*s.wv*.95-.12]; return haarnetz(W, az, La, np.radians(26+44*e)+j, kr*(1.2-.5*e), r, None, 14, 7, se).reshape(-1, 3)
        o = netz('hinterhaare', bau(1), vieleF(h, 14, 7), mat('schaft', '')); lebt(o, bau); s.teile.append(o)
    def muskel_enden(s, i, f): a, dx, dz = MUSK; u = A([-DV[2], 0, DV[0]]); P = s.feld(A([[XE[i], 0, 0]+DV*a+u*(balg_r(a)-.02), [XE[i]+dx, 0, dz]]), f); return P[0], P[1]
    def muskelbau(s, i, n=11, k=46):
        """Faserbuendel mit Bauch und hellen Sehnenenden; wird beim Verkuerzen dicker"""
        g = np.random.default_rng(60+i); pa, pb = s.muskel_enden(i, 1); L0 = np.linalg.norm(pb-pa); fa = [(math.sqrt(g.uniform(.05, 1)) if j else 0, j*2.4) for j in range(n)]; u = np.linspace(0, 1, k); m = mat('muskel_%d' % i, '#c9202c', .30, sss=.2, sss_r=.05, lack=.6, relief=.3, korn=16, leucht=.0001); p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value = (*rgb('#ff2a20'), 1); s.leucht[i] = p.inputs['Emission Strength']
        def bau(f):
            a, b = s.muskel_enden(i, f); L = np.linalg.norm(b-a); d = (b-a)/L; q = np.cross([0, 1, 0], d); e = s.zug(f)[i]; dick = .158*(L0/L)**2.1; C = a+(b-a)*u[:, None]-q*(np.sin(PI*u)*.13*max(0, 1-e*1.3))[:, None]*np.sign(q[2]); V = []
            for rad, w in fa: h = rad*dick*(np.sin(PI*np.clip(u, .0, 1))**.55*.85+.22); W = w+1.6*u; V.append(roehre(C+q*(h*np.cos(W))[:, None]+A([0, 1, 0])*(h*np.sin(W)*.75-.06)[:, None], dick*(.17+.23*np.sin(PI*u)**.6), 8))
            return np.concatenate([v.reshape(-1, 3) for v in V])
        F = vieleF(n, k, 8); c = np.clip(np.minimum(u, 1-u)/.10, 0, 1); o = netz('muskel', bau(1), F, m); lebt(o, bau)
        p2 = mat('sehne', '#ffd9c4', .3, lack=.5)
        def sehne(f):
            a, b = s.muskel_enden(i, f); d = (b-a)/np.linalg.norm(b-a); q = np.cross([0, 1, 0], d); V = []
            for w in (-.5, -.2, .1, .42): t = np.linspace(0, 1, 12)[:, None]; e2 = b+d*.16+q*w*.45; V.append(roehre(b-d*.18+A([0, -.06, 0])+(e2-b+d*.18+A([0, .03, 0]))*t, np.linspace(.055, .022, 12), 6))
            return np.concatenate([v.reshape(-1, 3) for v in V])
        o2 = netz('sehnen', sehne(1), vieleF(4, 12, 6), p2); lebt(o2, sehne); s.teile += [o, o2]; return o
    def nerv_weg(s, i, f):
        a, b = s.muskel_enden(i, f); m = a+(b-a)*.45; q = A([XE[i]+.95, 0, -3.9]); return glattweg([(q[0]+.35, -.10, s.u+.05), (q[0]+.2, -.13, -4.2), (q[0], -.16, -3.2), (m[0]+.32, -.20, (m[2]-3.2)/2-.05), (m[0]+.05, -.24, m[2]-.12)], 70)
    def nervbau(s):
        s.puls = lambda f: 0; gl = mat('blitz', '#fff27a', .4, leucht=3.2)
        for i in range(3):
            def bau(f, i=i): return roehre(s.nerv_weg(i, f), np.linspace(.085, .045, 70), 10).reshape(-1, 3)
            o = netz('nerv', bau(1), zugF(70, 10), M('nerv', sss_r=.05)); lebt(o, bau); s.teile.append(o)
            def end(f, i=i):
                a, b = s.muskel_enden(i, f); e = s.nerv_weg(i, f)[-1]; V = []
                for w in (.18, .34, .55, .74): z = a+(b-a)*w+A([0, -.20, 0]); t = np.linspace(0, 1, 14)[:, None]; V.append(roehre(e+(z-e)*t+A([0, -.03, -.10])*np.sin(PI*t), np.linspace(.038, .030, 14)*(1+.8*(t[:, 0] > .92)), 7))
                return np.concatenate([v.reshape(-1, 3) for v in V])
            o = netz('nervende', end(1), vieleF(4, 14, 7), M('nerv', sss_r=.05)); lebt(o, end); s.teile.append(o)
            def blitz(f, i=i): c = s.puls(f); u = np.linspace(0, 1, 70); w = np.exp(-((u-c)/.09)**2)+np.exp(-((u-c+.32)/.07)**2)*.8; return roehre(s.nerv_weg(i, f)-A([0, .02, 0]), np.linspace(.085, .045, 70)*(.3+1.75*w)*(w > .08)+1e-5, 10).reshape(-1, 3)
            o = netz('blitz', blitz(1), zugF(70, 10), gl); lebt(o, blitz)
def ez_a(a, x0, x1): q = np.clip((a-x0)/(x1-x0), 0, 1); return q*q*(3-2*q)
# ================================================================= Katze (Dezimeter), schaut nach -x, Kopf zur Kamera (-y) gedreht
def _smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b+(a-b)*h-k*h*(1-h)
def _ell(X, Y, Z, c, r): x, y, z = (X-c[0])/r[0], (Y-c[1])/r[1], (Z-c[2])/r[2]; k = np.sqrt(x*x+y*y+z*z)+1e-9; return (k-1)*min(r)
def _kaps(X, Y, Z, P):          # Kette aus (x, y, z, r)
    d = None
    for a, b in zip(P, P[1:]):
        a, b = A(a, 'f8'), A(b, 'f8'); v = b[:3]-a[:3]; t = np.clip(((X-a[0])*v[0]+(Y-a[1])*v[1]+(Z-a[2])*v[2])/(v@v), 0, 1); q = np.sqrt((X-a[0]-t*v[0])**2+(Y-a[1]-t*v[1])**2+(Z-a[2]-t*v[2])**2)-(a[3]+(b[3]-a[3])*t); d = q if d is None else np.minimum(d, q)
    return d
def _netzform(fn, lo, hi, h):
    from skimage.measure import marching_cubes; ax = [np.arange(a, b+h, h) for a, b in zip(lo, hi)]; G = np.meshgrid(*ax, indexing='ij'); v, f, _, _ = marching_cubes(fn(*G), 0., spacing=(h,)*3); return v+A(lo), f[:, ::-1]
def _rumpf(X, Y, Z):
    d = _smin(_ell(X, Y, Z, (-1.15, 0, 2.02), (.95, .74, .88)), _ell(X, Y, Z, (.1, 0, 1.98), (1.35, .72, .78)), .35); d = _smin(d, _ell(X, Y, Z, (1.35, 0, 2.05), (.92, .74, .88)), .35); d = _smin(d, _kaps(X, Y, Z, [(-1.6, 0, 2.35, .62), (-2.15, -.10, 2.95, .50)]), .35)
    for s in (1, -1):
        d = _smin(d, _kaps(X, Y, Z, [(-1.42, .36*s, 1.75, .42), (-1.50, .38*s, 1.05, .28), (-1.44, .38*s, .32, .20)]), .22); d = _smin(d, _ell(X, Y, Z, (-1.60, .38*s, .17), (.36, .25, .19)), .10)
        d = _smin(d, _kaps(X, Y, Z, [(1.42, .40*s, 1.78, .58), (1.20, .43*s, 1.08, .34), (1.72, .42*s, .66, .20), (1.62, .42*s, .28, .19)]), .22); d = _smin(d, _ell(X, Y, Z, (1.44, .42*s, .17), (.38, .25, .19)), .10)
    return d
def _kopf(X, Y, Z):          # schaut nach -y, Mitte 0
    d = _ell(X, Y, Z, (0, 0, 0), (.80, .70, .68)); X = np.abs(X); d = _smin(d, _ell(X, Y, Z, (.36, -.28, -.22), (.38, .36, .34)), .20); d = _smin(d, _ell(X, Y, Z, (.14, -.62, -.22), (.21, .20, .17)), .10); d = _smin(d, _ell(X, Y, Z, (0, -.52, -.38), (.20, .20, .14)), .10); d = _smin(d, _ell(X, Y, Z, (0, -.56, -.02), (.14, .20, .16)), .14)
    return np.maximum(d, .27-np.sqrt((X-.32)**2+(Y+.72)**2+(Z-.10)**2)) # Augenhoehlen
def _ohr(X, Y, Z):
    return None
def normalen(V, F): n = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]]); N = np.zeros_like(V); [np.add.at(N, F[:, i], n) for i in range(3)]; return N/(np.linalg.norm(N, axis=1)[:, None]+1e-12)*(1 if ((V-V.mean(0))*N).sum() > 0 else -1)
def streuen(V, F, n, g, gew=None):
    ar = np.linalg.norm(np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]]), axis=1); ar = ar*(gew(V[F].mean(1)) if gew else 1); T = g.choice(len(F), n, p=ar/ar.sum()); r = np.sqrt(g.random(n)); q = g.random(n); return F[T], np.stack([1-r, r*(1-q), r*q], 1)
def auge_mat():
    m = mat('katzenauge', '#ffffff', .05, lack=1.); nt = m.node_tree; n = nt.nodes
    if n.get('ring'): return m
    tc = n.new('ShaderNodeTexCoord'); se = n.new('ShaderNodeSeparateXYZ'); se.name = 'ring'; L = nt.links.new; L(tc.outputs['Object'], se.inputs[0]); co = n.new('ShaderNodeCombineXYZ'); x2 = n.new('ShaderNodeMath'); x2.operation = 'MULTIPLY'; x2.name = 'schlitz'; x2.inputs[1].default_value = 1.25; L(se.outputs['X'], x2.inputs[0]); L(x2.outputs[0], co.inputs[0]); L(se.outputs['Z'], co.inputs[1]); le = n.new('ShaderNodeVectorMath'); le.operation = 'LENGTH'; L(co.outputs[0], le.inputs[0]); r = _rampe(n, [(0, '#050505'), (.44, '#050505'), (.50, '#f3e33a'), (.70, '#b7cf2c'), (.86, '#5c7a14'), (.92, '#101008')]); L(le.outputs['Value'], r.inputs[0]); p = next(q for q in n if q.type == 'BSDF_PRINCIPLED'); L(r.outputs[0], p.inputs['Base Color']); L(r.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .25; return m
def katze(buckel, fell, augen=None, dichte=1., schatten=None, kopfdreh=-32, schwanz=None, schwarz=1.):
    """buckel(f), fell(f) 0..1, augen(f) Oeffnung .6..1.2. schatten = Material: alles einfarbig. Gibt alle Objekte zurueck"""
    g = np.random.default_rng(12); O = []; VR, FR = _netzform(_rumpf, (-3.0, -1.2, -.1), (2.8, 1.2, 3.8), .075); VK, FK = _netzform(_kopf, (-1., -1.05, -.9), (1., .85, .85), .045); schwanz = schwanz or buckel
    def rw(V, f):
        a = buckel(f); W = V.copy(); x, z = V[:, 0], V[:, 2]; o = ez_a(z, .5, 1.9); W[:, 2] += a*(.95*np.exp(-((x-.15)/1.25)**2)+.10)*o; W[:, 0] = x*(1-.17*a)-.10*a*o; k = ez_a(-x, 1.5, 2.2)*ez_a(z, 1.8, 2.8); W[:, 2] -= .30*a*k; W[:, 0] += .22*a*k; W[:, 2] += .020*math.sin(f*.23)*o; return W
    yaw = math.radians(kopfdreh)
    def kw(V, f):
        a = buckel(f); r = .10*a+.02*math.sin(f*.17); c, s = math.cos(yaw), math.sin(yaw); W = V.copy(); W = np.stack([W[:, 0], W[:, 1]*math.cos(r)-W[:, 2]*math.sin(r), W[:, 1]*math.sin(r)+W[:, 2]*math.cos(r)], 1); W = np.stack([W[:, 0]*c-W[:, 1]*s, W[:, 0]*s+W[:, 1]*c, W[:, 2]], 1); return W*1.06+A([-2.42+.42*a, -.30, 3.42-.42*a+.02*math.sin(f*.23)])
    ks = 60; us = np.linspace(0, 1, ks)
    def sw(f):
        a = schwanz(f); q = math.sin(f*.28)*.12*(1-a*.6); P0 = [(1.95, 0, 2.35), (2.55, 0, 2.05), (2.95, .05, 1.35), (3.25, .05+q, .80), (3.75, .05+q*2, .85)]; P1 = [(1.62, 0, 2.55), (2.02, 0, 3.15), (2.12, 0, 4.0), (2.10+q*.3, 0, 4.9), (2.22+q*.6, 0, 5.65)]; return glattweg(lerp(P0, P1, a), ks)
    RS = np.interp(us, [0, .1, .9, 1], [.26, .20, .15, .05]); FS = A(zugF(ks, 12)); FS = np.vstack([FS[:, :3], FS[:, [0, 2, 3]]]); teile = [(VR, FR, rw), (VK, FK, kw), (roehre(sw(1), RS, 12).reshape(-1, 3), FS, lambda V, f: roehre(sw(f), RS, 12).reshape(-1, 3))]
    haut = schatten or mat('katzenhaut', '#4d535c', .8)
    for (V, F, w), nm in zip(teile, ('rumpf', 'kopf', 'schwanz')): o = netz('katze_'+nm, w(V, 1), F.tolist(), haut); lebt(o, lambda f, V=V, w=w: w(V, f)); O.append(o)
    # ------ Fell
    ns = rauschen(5, 6, 1.5, 6); hell, dunkel, bauch = F_('#a4abb5'), F_('#41464f'), F_('#eceef0'); hm = schatten or vmat('fell_m', rau=.55, lack=.05)
    def farbe(Vr, art):
        x, y, z = Vr.T
        if art == 0: s = np.sin(x*5.6+1.2*ns(z*1.4)+.6*np.sin(z*2.2)); w = ez_a(s, .05, .55); c = hell+(dunkel-hell)*w[:, None]*.92; b = ez_a(1.45-z+.15*ns(x*2), 0, .28)*(z > .9)*(np.abs(y) < .62); b = np.maximum(b, ez_a(.42-z, 0, .15)); b = np.maximum(b, ez_a(-x-1.75, 0, .3)*ez_a(2.6-z, 0, .4)); return c+(bauch-c)*b[:, None]
        if art == 1: s = np.sin(np.abs(x)*17+z*3)*ez_a(z, .22, .40)+np.sin(z*13+np.abs(x)*5)*ez_a(np.abs(x), .42, .6)*(z < .2); c = hell+(dunkel-hell)*(ez_a(s, .1, .6)*.9)[:, None]; b = np.maximum(ez_a(-z-.05, 0, .16)*ez_a(-y, .30, .5), ez_a(-z-.30, 0, .15)); return c+(bauch-c)*b[:, None]
        s = np.sin(x*36); return np.where((s > .1)[:, None]|(x > .86)[:, None], dunkel, hell)
    for art, n, lang in ((0, 52000, .44), (1, 24000, .15), (2, 17000, .52)):
        n = int(n*dichte); V, F, w = teile[art]; V1 = w(V, 1); FI, bc = streuen(V, F, n, g, (lambda c: np.where(c[:, 1] < .15, 1., .35)) if art == 0 else None); Pr = (V[FI]*bc[..., None]).sum(1); Lh = lang*g.uniform(.65, 1.15, n)
        if art == 0: Lh = Lh*np.interp(Pr[:, 2], [.1, .5, 1.3, 1.9], [.15, .30, .72, 1.]); Fl = np.stack([ez_a(Pr[:, 2], .8, 1.8)*1.+.05, 0*Lh, -.30-.8*(1-ez_a(Pr[:, 2], .8, 1.8))], 1); cr = farbe(Pr, 0)
        elif art == 1: Lh = Lh*np.interp(Pr[:, 1], [-.8, -.55, -.2, .3], [.22, .40, .85, 1.35]); nase = A([0, -.75, -.10]); Fl = Pr-nase; cr = farbe(Pr, 1); weg = np.minimum(np.hypot(Pr[:, 0]-.32, Pr[:, 2]-.10), np.hypot(Pr[:, 0]+.32, Pr[:, 2]-.10)) < .27; Lh = np.where(weg*(Pr[:, 1] < -.2), .012, Lh)
        else: u = FI[:, 0]//12/(ks-1); Lh = Lh*np.interp(u, [0, .1, .85, 1], [.7, .9, 1.1, 1.0]); Fl = None; cr = farbe(np.stack([u, u, u], 1), 2)
        j = g.normal(0, .28, (n, 3)); hub = g.uniform(.75, 1.1, n); s5 = np.linspace(0, 1, 5); sp = np.stack([cr*q for q in (.42, .62, .85, 1.0, 1.12)], 1).reshape(-1, 3).clip(0, 1)*g.uniform(.85, 1.12, (n, 1, 1)).repeat(5, 1).reshape(-1, 1)
        def bau(f, V=V, F=F, w=w, FI=FI, bc=bc, Lh=Lh, Fl=Fl, j=j, hub=hub, art=art):
            W = w(V, f); N = normalen(W, F); P = (W[FI]*bc[..., None]).sum(1); Nn = (N[FI]*bc[..., None]).sum(1); Nn /= np.linalg.norm(Nn, axis=1)[:, None]+1e-9
            if art == 2: C_ = sw(f); Nn = P-C_[FI[:, 0]//12]; Nn /= np.linalg.norm(Nn, axis=1)[:, None]+1e-9; T = np.gradient(C_, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; fl = T[FI[:, 0]//12]
            elif art == 1: c, s = math.cos(yaw), math.sin(yaw); fl = np.stack([Fl[:, 0]*c-Fl[:, 1]*s, Fl[:, 0]*s+Fl[:, 1]*c, Fl[:, 2]], 1)
            else: fl = Fl
            D = fl/(np.linalg.norm(fl, axis=1)[:, None]+1e-9)+j; D = D-Nn*(D*Nn).sum(1)[:, None]; D /= np.linalg.norm(D, axis=1)[:, None]+1e-9; e = fell(f)*hub*(.55 if art == 1 else 1.); e = np.clip(e, 0, 1.12); an = np.radians(9+68*e)[:, None, None]; bi = np.radians(12-2*e)[:, None, None]*s5[None, :, None]*2; q = s5[None, :, None]*Lh[:, None, None]*(1+.22*e[:, None, None]); return P[:, None]+(D[:, None]*np.cos(an-bi)+Nn[:, None]*np.sin(an-bi))*q
        O.append(straehnen('fell%d' % art, bau, np.array([.0105, .0100, .0085, .006, .0015])*(1. if art != 1 else .72)/math.sqrt(max(.5, min(1, dichte))), hm, None if schatten else sp))
    # ------ Ohren, Augen, Nase, Schnurrhaare (im Kopfraum)
    def am_kopf(nm, V, F, m, c=None): V = A(V, 'f8'); o = netz(nm, kw(V, 1), F, m, c); lebt(o, lambda f: kw(V, f)); O.append(o); return o
    for s in (1, -1):
        nu, nv = 24, 16; U, Vv = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv)); br = .33*(1-Vv**1.7)+.012; X = s*(.45+.17*Vv)+U*br; Z = .40+.78*Vv-.10*(1-Vv)*np.abs(U)-.12*s*U*(1-Vv); Y = .02+.17*(1-U**2)*(1-Vv*.6)-.02
        P = np.stack([X, Y, Z], -1).reshape(-1, 3); o = am_kopf('ohr', P, zugF(nv, nu, False), schatten or vmat('ohr_m', rau=.7), np.where((np.abs(U) < .72)[..., None]*(Vv[..., None] < .85), F_('#f0a7a4'), F_('#5a606a')).reshape(-1, 3)); so = o.modifiers.new('d', 'SOLIDIFY'); so.thickness = .035
        nn = 900; uu = g.uniform(-1, 1, nn); vv = g.uniform(0, 1, nn); uu = np.where(g.random(nn) < .6, np.sign(uu)*(1-.18*np.abs(uu)), uu); bb = .33*(1-vv**1.7)+.012; R = np.stack([s*(.45+.17*vv)+uu*bb, .02+.17*(1-uu**2)*(1-vv*.6)+.02, .40+.78*vv-.10*(1-vv)*np.abs(uu)-.12*s*uu*(1-vv)], 1); D = np.stack([.09*uu+s*.02, .02+0*uu, .12+0*uu], 1)*g.uniform(.6, 1.2, (nn, 1)); O.append(straehnen('ohrhaar', lambda f, R=R, D=D: np.stack([kw(R+D*q, f) for q in (0, .35, .7, 1)], 1), np.array([.008, .008, .006, .001]), hm, None if schatten else np.tile(dunkel*1.3, (nn*4, 1))))
        if not schatten:
            au = kugel(1., (0, 0, 0), auge_mat(), sub=4, name='auge'); O.append(au)
            def lage(f, au=au, s=s): c = kw(A([[s*.32, -.44, .10], [s*.32+s*.10, -1.44, .10]]), f); d = Vector(c[1]-c[0]); k = .285*(1+.10*((augen(f) if augen else 1)-1)); au.matrix_world = Matrix.Translation(Vector(c[0]))@(-d).to_track_quat('Y', 'Z').to_matrix().to_4x4()@Matrix.Diagonal((k, k, k, 1))
            takt(lage); lage(1)
            # Oberlid: Kugelkappe, faehrt hoch
            Vl, Fl_ = ico(4); kp = Vl[:, 2] > -.02; idx = -np.ones(len(Vl), int); idx[kp] = np.arange(kp.sum()); Fq = [tuple(idx[q]) for q in A(Fl_) if kp[q].all()]; Vq = Vl[kp]*.300
            def lid(f, Vq=Vq, s=s): o_ = augen(f) if augen else 1.; an = math.radians(-8+84*min(1.15, o_)); an = -an+math.radians(30); c, q = math.cos(an), math.sin(an); W = np.stack([Vq[:, 0], Vq[:, 1]*c-Vq[:, 2]*q, Vq[:, 1]*q+Vq[:, 2]*c], 1); return kw(W+A([s*.32, -.43, .10]), f)
            o = netz('lid', lid(1), Fq, mat('katzenlid', '#5b616b', .8)); lebt(o, lid); O.append(o)
    if not schatten:
        Vk, Fk = ico(3); W = Vk*A([.095, .06, .062]); W[:, 0] *= 1+.5*(Vk[:, 2] > 0)*.4; am_kopf('nase', W+A([0, -.765, -.115]), Fk, mat('katzennase', '#e98f93', .28, lack=.6)); 
        for s in (1, -1):
            Q = glattweg([(0, -.80, -.17), (s*.012, -.805, -.26), (s*.10, -.79, -.325), (s*.20, -.72, -.30)], 24); am_kopf('mund', roehre(Q, .011, 6).reshape(-1, 3), zugF(24, 6), mat('katzenmund', '#3a2a2c', .5))
            for i in range(6): a = -.30+.12*i; Q = glattweg([(s*.17, -.77, -.20-.03*(i % 3)), (s*.62, -.92, -.20+a*.45), (s*1.25, -.82, -.24+a*1.1)], 20); am_kopf('schnurr', roehre(Q, np.linspace(.0085, .002, 20), 5).reshape(-1, 3), zugF(20, 5), mat('schnurr', '#ffffff', .3))
    return O
# ================================================================= Glaskoerper mit Sympathikus (Dezimeter)
def glas_mat(name='glaskoerper'):
    import kern
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); n = nt.nodes.new; L = nt.links.new; out = n('ShaderNodeOutputMaterial'); tr = n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*rgb('#d5e9f6'), 1); em = n('ShaderNodeEmission'); em.inputs[0].default_value = (*rgb('#ffffff'), 1); em.inputs[1].default_value = 1.; lw = n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; po = n('ShaderNodeMath'); po.operation = 'POWER'; po.inputs[1].default_value = 2.0; L(lw.outputs['Facing'], po.inputs[0]); mu = n('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = .85; mu.inputs[2].default_value = .10; L(po.outputs[0], mu.inputs[0]); mx = n('ShaderNodeMixShader'); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); kern._M[name] = m; return m
def glaskoerper():
    """glatte Glaspuppe ohne Gesicht (nach kaugummi-verschluckt). Gibt Knochenpunkte in Dezimetern zurueck"""
    import human as H; from mathutils.bvhtree import BVHTree; h = H.Human('glas', macro=dict(gender=.45, age=.5, muscle=.5, weight=.42, height=.55, proportions=.7)); o = h.body; bpy.context.view_layer.update(); me = o.data; n = len(me.vertices); co = np.empty(n*3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); F = [tuple(p.vertices) for p in me.polygons]; keep = co[:, 2] > .55; bv = BVHTree.FromPolygons([tuple(v) for v in co], F); top = co[:, 2].max(); mi = A([0, float(np.median(co[co[:, 2] > top-.12, 1])), top-.11])
    for i in np.nonzero(co[:, 2] > top-.27)[0]: d = Vector(co[i]-mi); d.z *= .4; d.normalize(); keep[i] = bv.ray_cast(Vector(co[i])+d*.0015, d, .2)[0] is None
    F = [f for f in F if all(keep[i] for i in f)]; b = netz('glaskoerper', co*10, F, glas_mat()); q = b.modifiers.new('g', 'SMOOTH'); q.factor = .5; q.iterations = 14; u = b.modifiers.new('s', 'SUBSURF'); u.levels = u.render_levels = 1; B = {k.name: (A(k.head_local)*10, A(k.tail_local)*10) for k in h.rig.data.bones}; bpy.data.objects.remove(o); bpy.data.objects.remove(h.rig); return B, top*10
def hirn(c, r, blitz):
    """zwei Haelften mit Windungen, Kleinhirn, Stamm. blitz(f) -> Leuchten"""
    V, F = ico(6); g = [np.random.default_rng(9).normal(size=(12, 3))*k for k in (4.2,)][0]; ph = np.arange(12)*1.7; warp = np.stack([sum(np.sin(V@g[(i+j) % 12]*.8+ph[i]) for i in range(4)) for j in range(3)], 1)*.10; q = sum(np.sin((V+warp)@g[i]*1.35+ph[i]) for i in range(12))/3.2; ri = np.abs(q); fu = 1-np.exp(-(ri/.16)**1.4); W = V*A([.70, .98, .74]); W[:, 2] = np.where(W[:, 2] < -.25, -.25+(W[:, 2]+.25)*.45, W[:, 2]); sp = np.exp(-(V[:, 0]/.055)**2)*(V[:, 2] > -.3); W = W*(1-.095*(1-fu)-.16*sp)[:, None]
    col = F_('#c8606c')+(F_('#f6b3b0')-F_('#c8606c'))*fu[:, None]*(1-.6*sp[:, None]); m = vmat('hirn_m', rau=.3, lack=.5, sss=.2, sss_r=.05); p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value = (*rgb('#ff9a1a'), 1); O = [netz('hirn', W*r+c, F, m, col)]; V3, F3 = ico(4); K = V3*A([.50, .34, .26])*(1-.05*(np.cos(V3[:, 2:]*26) > .3)); O.append(netz('kleinhirn', K*r+c+A([0, .52, -.50])*r, F3, mat('kleinhirn', '#d98a86', .35, lack=.4))); takt(lambda f: setattr(p.inputs['Emission Strength'], 'default_value', blitz(f))); return O
# ================================================================= Einstellungen
E_MM = .001
def note(gr=.02, m=None):
    """Achtelnote"""
    m = m or mat('note', '#ffffff', .3, lack=.5, leucht=.35); a = kugel(.32, (0, 0, 0), m, (1.15, .45, .85), 3); a.rotation_euler = (0, -.35, 0); b = box((.09, .09, 1.5), (.31, 0, .80), m, .03); Q = glattweg([(.33, 0, 1.50), (.48, 0, 1.18), (.80, 0, .98), (.78, 0, .55)], 24); c = netz('fahne', zugV(Q, kreis(8)[None]*A([1, .6])*np.linspace(.13, .02, 24)[:, None, None], (0, 0, 1)).reshape(-1, 3), zugF(24, 8), m); g = gruppe([a, b, c]); g.scale = (gr,)*3; return g
def arm_szene(auf, P, za=1.36, **k):
    hh = unterarm(E_MM, auf, P, **{**dict(dick=.11, hub=1.2, felder=1.5, farbe='#d39a4e'), **k}); next(q for q in hh[0].data.materials[0].node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Subsurface Weight'].default_value = .10; g = gruppe(hh); g.scale = (E_MM,)*3; g.location = (0, 0, za); return g
def lena_hinten(t, seed, emo):
    """Lena unscharf hinter dem Arm"""
    h, Mo, e = lena(t); leichte_haut(h, False); H_ = duenner(bpy.data.objects['lena_hair'], 1, 14, 1.7).data; H_.materials.clear(); H_.materials.append(mat('haar_unscharf', '#2b1a12', .38)); h.rig.location.y += .60; h.rig.location.x += .035; h.rig.location.z -= .10; bpy.context.view_layer.update(); return h, Mo, e+A([.035, .60, -.10])
def s1(t):
    anfang(); an, st, auf = t.wort('Arm'), t.wort('stehen'), t.wort('auf'); studio(s=.35, mitte=(0, .1, 1.42), key=.6, kante=1.7, fuell=.6); h, Mo, e = lena_hinten(t, 2, None); gesichtslicht(tuple(e), .4); P = haut_punkte(260, 5, ph=(-1.15, 1.15)); g = np.random.default_rng(1).uniform(-3, 3, len(P))
    def au(f, x, ph, i): w = st-4+(x+26)/52*(auf+5-st)+g; return np.array([feder(f, q, 3.2, 11) for q in w])+.05*np.sin(f*1.9+i*2.1)*(.35+.65*(i % 3 == 0))+(1-ez(f, st-10, st-4))*.30*np.maximum(0, np.sin((f+4)/12*2*PI-x*.10))**2     # im Takt der Musik zucken sie schon
    arm_szene(au, P, L=(10, 15)); lider_zu(Mo, lambda f: 1-ez(f, an-4, an+2))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=2, blinks=False); Mo.emotion(h, 'geniesst', 0); Mo.set_pose(h, 'steht_frei', 0)
        for i, f in enumerate(range(1, an-6, 9)): Mo.set_pose(h, 'steht_frei', f, blend=8, head=((7, 5, 7), (-3, -4, -6))[i % 2])
        Mo.set_pose(h, 'steht_frei', an-6, blend=8, head=(10, 0, 0)); Mo.emotion(h, 'geschockt', an-2, blend=6); Mo.look(h, (0, .05, 1.33), an-5, head=.3)
    for i, (f0, x, s) in enumerate(((-24, .13, 1), (-6, -.11, -1), (13, .145, 1), (30, -.125, -1))):
        n = note(.017+.003*(i % 2)); key(n, 'location', [(f0, (e[0]+x*.75, e[1]-.09, e[2]-.03)), (f0+42, (e[0]+x*1.05, e[1]-.13, e[2]+.21))], 'linear'); key(n, 'rotation_euler', [(f0, (0, -.3*s, 0)), (f0+14, (0, .3*s, 0)), (f0+28, (0, -.3*s, 0)), (f0+42, (0, .3*s, 0))]); g0 = n.scale[0]; key(n, 'scale', [(f0, (0, 0, 0)), (f0+7, (g0,)*3), (f0+34, (g0,)*3), (f0+42, (0, 0, 0))])
    kamera([(1, (-.014, -.150, 1.388), (.006, .10, 1.383)), (an, (-.010, -.118, 1.380), (0, .1, 1.369)), (t.N, (.012, -.086, 1.3735), (.002, .05, 1.360))], 43, fstop=28, scharf=(0, -.003, 1.362))
def lider_zu(Mo, zu):
    alt = getattr(Mo, '_face0', None) or Mo._face; Mo._face0 = alt; import _poses as Po
    Po.EMO['geniesst'] = Po._e(puller=.55, ur=.10, inn=.45, up=.15, pa=.08, _keep=.1, _brow=.1); Po.EMO_BODY['geniesst'] = (0,)*12
    def neu(h, frames, sp, gz):
        ch = alt(h, frames, sp, gz); z = A([zu(f) for f in frames])
        for s_ in ('left', 'right'): ch[f'eye-{s_}-closure'] = np.maximum(ch[f'eye-{s_}-closure'], .97*z); ch[f'eye-{s_}-slit'] *= 1-z; ch[f'eye-{s_}-opened-up'] *= 1-z
        return ch
    Mo._face = neu
def raum(m=(0, 0, 1.45)):
    """helle, sonnige Wand mit schraegem Fensterlicht"""
    studio('#ffe9c4', '#ffd79a', s=.75, mitte=m, key=.75, fuell=.42); w = mat('wand', '#ecc994', .9, relief=.12, korn=7); netz('wand', [(-3, 1.05, -.5), (3, 1.05, -.5), (3, 1.05, 4), (-3, 1.05, 4)], [(0, 1, 2, 3)], w, glatt=[False]); s = mat('sonne', '#ffe3ae', .9, leucht=.12)
    for i in range(2):
        for j in range(3): x0, z0 = -.62+i*.47, 1.02+j*.44; k = lambda x, z: (x+.32*(z-1.2), 1.045, z-.20*x); netz('sonnenfleck', [k(x0, z0), k(x0+.42, z0), k(x0+.42, z0+.39), k(x0, z0+.39)], [(0, 1, 2, 3)], s, glatt=[False])
def finger(c): import _poses as Po; return Po._h(c, (8, 12, 14), 10)
def thermometer(c, auf):
    """grosses Wandthermometer ohne Schrift: helles Brett, Glasrohr, rote Saeule. auf(f) -> Stand 0..1"""
    c = A(c); H = .19; brett = box((.105, .016, .50), tuple(c), mat('th_brett', '#fbfbf7', .4, lack=.5), r=.030); rot = mat('th_rot', '#e8201c', .25, lack=.8, leucht=.08); grau = mat('th_strich', '#38424c', .5); z0 = c[2]-.165
    for i in range(13): L = .030 if i % 3 == 0 else .018; box((L, .003, .0042), (c[0]+.018+L/2, c[1]-.009, z0+.055+i*.026), grau, r=.001)
    kugel(.026, (c[0]-.010, c[1]-.020, z0), rot); w = np.linspace(0, 1, 2); ro = lambda f: zugV(np.stack([0*w+c[0]-.010, 0*w+c[1]-.018, z0+w*(.02+.35*auf(f))], 1), kreis(16)*.0085, (0, 1, 0)).reshape(-1, 3); o = netz('th_saeule', ro(1), zugF(2, 16), rot); lebt(o, ro); kugel(.0085, (c[0]-.010, c[1]-.018, z0+.02), rot)
    k = kugel(.0085, (0, 0, 0), rot); st = lambda f: setattr(k, 'location', (c[0]-.010, c[1]-.018, z0+.02+.35*auf(f))); takt(st); st(1)
def s2(t):
    anfang(); ga, ka = t.wort('gar'), t.wort('kalt'); h, Mo, e = lena(t); raum((0, 0, e[2]-.1)); gesichtslicht(tuple(e), .8); thermometer((.222, e[1]+.30, e[2]+.035), lambda f: .30+.45*ez(f, 1, ga)+.22*feder(f, ka-2, 4, 10)+.006*math.sin(f*.9))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=5, blinks=False); Mo.set_pose(h, 'steht_frei', 0, head=(9, 6, -4)); Mo.emotion(h, 'besorgt', 0); Mo.look(h, (.25, -.35, e[2]-.40), 0, head=.4); Mo.emotion(h, 'geschockt', ga-2, blend=4); Mo.look(h, (.40, -.30, e[2]+.03), ga-6, head=.55, blend=5); Mo.look(h, (.02, -1.5, e[2]), ka-2, head=.9, blend=4); Mo.set_pose(h, 'steht_frei', ka-3, blend=6, head=(-3, 9, 0), clav=(0, -9, 0))
    kamera([(1, (.07, e[1]-1.22, e[2]-.01), (.052, e[1], e[2]-.050)), (t.N, (.03, e[1]-1.10, e[2]+.0), (.046, e[1], e[2]-.045))], 60)
def s3(t):
    anfang(); a, b = t.wort('stecken'), t.wort('schräg'); studio(s=5, mitte=(0, 0, 0)); w = lambda f: .16*math.sin((f-b)*.55)*math.exp(-max(0, f-b)/16)*(f >= b); B = Block(lambda f: A([0, 0, 0.])); B.wank = lambda f: A([.03*math.sin(f*.4), .03*math.sin(f*.4+1)+w(f)*1.3, .03*math.sin(f*.4+2)])
    V = Block(haare=False, muskeln=False, hinten=3.3, hinterhaare=17, seed=9, fasern=260); g = gruppe(V.teile); g.location = (0, -3.3, 0); key(g, 'location', [(a-3, (0, -3.3, 0)), (a+4, (0, -5.0, -2.2)), (a+11, (0, -9.5, -17))], 'rein'); key(g, 'rotation_euler', [(a-3, (0, 0, 0)), (a+11, (.75, 0, 0))], 'rein')
    kamera([(1, (-3.5, -14.5, 9.5), (.2, -1.2, .9)), (a+2, (-1.8, -17., 7.), (.1, -.8, .3)), (b+3, (1.0, -19, 2.6), (.1, 0, -.3)), (t.N, (.9, -12.5, .2), (-.5, 0, -.95))], 60)
def s4(t):
    anfang(); m, ha = t.wort('Muskel'), t.wort('hängt'); studio(s=4, mitte=(0, 0, -1)); z = lambda f: .20*math.sin(PI*min(1, max(0, (f-ha)/12)))+.42*math.sin(PI*min(1, max(0, (f-m)/15)))**1.3; B = Block(lambda f: A([.15, 1, .15])*z(f)); B.wank = lambda f: A([1, 1.2, .8])*.03*np.sin(f*.35+A([0, 1, 2]))
    takt(lambda f: setattr(B.leucht[1], 'default_value', .02+.95*ez(f, m-2, m+3)*(1-.35*math.sin((f-m)*.5)**2)+.25*math.sin(PI*min(1, max(0, (f-ha)/12)))))
    kamera([(1, (-2.6, -10.8, .6), (.1, 0, -.85)), (m, (1.6, -8.7, .9), (.35, 0, -.88)), (t.N, (3.2, -7.8, 1.2), (.5, 0, -.88))], 60)
def s6(t):
    anfang(); sp, fr = t.wort('spannt'), t.wort('fragen'); studio(s=5, mitte=(0, 0, -.5)); g = lambda f: (.52*feder(f, sp+2, 4, 14)+.12*ez(f, fr-12, fr+4))+.02*math.sin(f*2.3)*(f > sp+4); B = Block(lambda f: np.ones(3)*g(f), nerv=True); B.puls = lambda f: ((f-1+6)/10 if f <= sp+3 else ((f-sp-3) % 13)/8.5); B.wank = lambda f: .02*np.sin(f*.4+A([0, 1, 2]))
    takt(lambda f: [setattr(B.leucht[i], 'default_value', .02+.55*ez(f, sp, sp+3)*(.7+.3*math.sin(f*.9))) for i in range(3)]); kamera([(1, (-1.5, -21.5, 3.4), (-.1, 0, -.55)), (t.N, (1.2, -17.5, 1.6), (-.05, 0, -.75))], 60)
def s7(t):
    anfang(); r, hu = t.wort('richtet'), t.wort('Hügel'); studio(s=4, mitte=(0, 0, .5)); g = lambda f: .18+.84*ez(f, r-2, r+22)+.05*nachwippen(f, r+20, 7, 9); B = Block(lambda f: np.ones(3)*g(f)*A([.96, 1, .97])); B.hub = lambda f: .22+1.0*feder(f, hu-3, 3.5, 12); B.wank = lambda f: .02*np.sin(f*.4+A([0, 1, 2])); [setattr(B.leucht[i], 'default_value', .25) for i in range(3)]
    kamera([(1, (.2, -10.5, -.9), (.25, 0, -.95)), (r+18, (1.6, -12.8, 1.0), (.55, 0, .30)), (hu, (2.4, -9.6, 1.7), (.6, 0, .12)), (t.N, (2.8, -8.4, 1.9), (.65, 0, .10))], 60)
def s8(t):
    anfang(); k, gr = t.wort('Katze'), t.wort('größer'); studio(s=4, mitte=(0, 0, 2.6)); b = lambda f: feder(f, k-1, 3., 13)*(1-.12)+.12*ez(f, gr-2, gr+4); fe = lambda f: .02+.16*ez(f, k, k+5)+.85*feder(f, gr-1, 2.6, 10); O = katze(b, fe, lambda f: .60+.55*ez(f, k-2, k+2)-.5*math.sin(PI*min(1, max(0, (f-33)/5))), schwanz=lambda f: .82*feder(f, k+1, 4, 14)+.18*ez(f, gr-2, gr+4)); g = gruppe([o for o in O if o.name[:4] != 'auge']); hop = lambda f: .55*math.sin(PI*min(1, max(0, (f-k)/8))); au = [o for o in O if o.name[:4] == 'auge']
    def h(f): g.location = (0, 0, hop(f)); [setattr(o, 'matrix_world', Matrix.Translation((0, 0, hop(f)))@o.matrix_world) for o in au]
    takt(h); kamera([(1, (-3.8, -21.5, 4.2), (.25, 0, 2.0)), (k+6, (-2.8, -20.5, 4.0), (-.1, 0, 2.3)), (gr-3, (-2.2, -18.6, 3.9), (-.15, 0, 2.35)), (gr+5, (-1.7, -20.4, 3.7), (-.2, 0, 2.45)), (t.N, (-1.4, -20., 3.6), (-.2, 0, 2.45))], 60); b_ = zyl(3.55, .30, (-.1, 0, -.17), mat('podest', '#d8f0fc', .35, lack=.5), kante=.08); b_.scale = (1, .55, 1)
def s9(t):
    anfang(); r = t.wort('Rest'); studio(s=70, mitte=(0, 0, 0)); P = haut_punkte(330, 5, x=(-105, 105), ph=(-1.15, 1.15), min_d=3.0); unterarm(1., lambda f, x, ph, i: 1+.05*np.sin(f*1.3+i), P, x=(-135, 135), nx=560, nph=170, dick=.13, hub=1.15, L=(10, 14), farbe='#9a662f'); g = np.random.default_rng(3); n = 21000; x = g.uniform(-125, 125, n); ph = g.uniform(-1.6, 1.6, n); W = arm_haut(x, ph); N = np.stack([0*x, np.sin(ph), np.cos(ph)], 1); L = g.uniform(26, 42, n); j = g.normal(0, .16, (n, 3)); los = r-4+(x+62)/110*24+g.uniform(-2.5, 2.5, n)+2*np.sin(ph*5); q = np.linspace(0, 1, 6)[None, :, None]; dr = np.stack([g.uniform(1.5, 4., n), g.normal(0, .5, n)-.5, g.uniform(.1, .7, n)], 1); sp = g.uniform(-.09, .09, n); cl = F_('#6b3f1e')*g.uniform(.65, 1.5, (n, 1))+g.uniform(0, .02, (n, 1)); hx = np.round(x/5+2*np.sin(ph*3)); bu = np.stack([0*x, .25*np.sin(hx*7.1), 0*x], 1)
    def bau(f):
        wi = .10*np.sin(f*.33+x*.055+ph*2)+.05*np.sin(f*.7+x*.12); D = A([1, 0, 0])+j+bu; D[:, 1] += wi; D -= N*(D*N).sum(1)[:, None]; D /= np.linalg.norm(D, axis=1)[:, None]; a = np.radians(30)+wi*.8; s = np.clip(f-los, 0, None); le = np.clip(1-s/11, 0, 1)**.7; T = D*np.cos(a)[:, None]+N*np.sin(a)[:, None]; T[:, 1] += np.sin(sp*s)*1.0; P0 = W+dr*(s+.05*s*s)[:, None]; return P0[:, None]+(T[:, None]*q-N[:, None]*.22*q**2)*(L*le)[:, None, None]
    c = np.stack([cl*z for z in (.35, .55, .85, 1.1, 1.3, 1.45)], 1).reshape(-1, 3).clip(0, 1); straehnen('fell', bau, np.array([.20, .20, .18, .145, .085, .012]), vmat('armfell', rau=.42, lack=.15), c)
    def kam(x, d): p = A([x, -58, 118])*d; return tuple(p), (x*.9, 1, -6)
    c1, z1 = kam(-20, 1.36); c2, z2 = kam(20, 1.0); cam = kamera([(1, c1, z1), (r, (-14, -74, 138), (-12, 0, -5)), (r+22, (2, -92, 96), (2, 0, -2)), (t.N, (16, -92, 44), (14, 0, 2))], 50)
def s10(t):
    anfang(); pl, ge = t.wort('plustert'), t.wort('gefährlich'); h, Mo, e = lena(t); raum((0, 0, e[2]-.1)); gesichtslicht(tuple(e), .75); armhaare(h, lambda f: 1., n=260, L=(.011, .017), dick=.00012); armhaare(h, lambda f: 1., 'R', n=260, L=(.011, .017), dick=.00012)
    AR = lambda z, o=0.: dict(space='sh', at=(.17+o, -.16, -.40+z), dir=(.25, -.45, -.75), palm=(-.7, .5, -.1), pole=(1, .5, .2), still=1, **finger((34, 40, 44, 48)))
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=7, blinks=False); Mo.set_pose(h, 'steht_frei', 0); Mo.emotion(h, 'misstrauisch', 0); Mo.look(h, (0, -2, e[2]), 0); Mo.set_pose(h, 'steht_frei', pl-2, blend=8, arm_L=AR(.06, .05), arm_R=AR(.06, .05), clav=(0, -13, -4), head=(6, 0, 0)); Mo.emotion(h, 'wuetend', pl, blend=6); Mo.set_pose(h, 'steht_frei', ge-2, blend=7, arm_L=AR(.13, .09), arm_R=AR(.13, .09), clav=(0, -17, -6), head=(10, 0, 0)); Mo.emotion(h, 'wuetend', ge, 1.15, blend=4)
    sm = mat('schattenwurf', '#6b4630', .95); gr = lambda f: .32+.23*ez(f, 1, 12)+.15*ez(f, pl-2, pl+6)+.42*feder(f, ge-2, 4, 14); O = katze(lambda f: 1., lambda f: .5+.5*ez(f, ge-3, ge+4)+.04*math.sin(f*.8), schatten=sm, dichte=.5, kopfdreh=-32); g = gruppe(O); wf = lambda f: .098+.062*gr(f)
    def ziehen(f): k = wf(f); g.scale = (k, .0004, k); g.location = (.30*k, 1.040, e[2]-.02)
    takt(ziehen); ziehen(1); kamera([(1, (.06, e[1]-1.32, e[2]-.16), (0, e[1], e[2]+.035)), (t.N, (-.03, e[1]-1.16, e[2]-.20), (0, e[1], e[2]+.05))], 46)
def s11(t):
    anfang(); z, un = t.wort('zwölf'), t.wort('ungefähr'); studio(s=.35, mitte=(0, .1, 1.42), key=.6, kante=1.7, fuell=.6); h, Mo, e = lena_hinten(t, 2, None); gesichtslicht(tuple(e), .4); g = np.random.default_rng(8); X = np.linspace(-17, 17, 12); O_ = A([3, 8, 0, 10, 5, 1, 11, 7, 2, 9, 4]); P = np.stack([X+g.uniform(-.6, .6, 12), -.16+.22*np.sin(np.arange(12)*2.4)], 1); L_ = 6; wann = np.full(12, 999.); rest = [i for i in range(12) if i != L_]; g.shuffle(rest)
    for q, i in enumerate(rest): wann[i] = un-2+q*2.1
    zl = un-2+11*2.1+1; kn = lambda f: ez(f, zl+4, zl+8)*(1-ez(f, zl+12, t.N-3))
    def au(f, x, ph, i): a = A([feder(f, w, 2.6, 9) for w in wann]); a[L_] = feder(f, zl, 2.2, 9)*(1-1.05*kn(f)); return a+.03*np.sin(f*1.9+i*2.1)
    def zu(f, wi, kk, az): kk = kk.copy(); kk[L_] -= 1.5*kn(f)-.0; return wi, kk, az
    arm_szene(au, P, L=(13, 16), dick=.15, zusatz=zu, seed=6); lider_zu(Mo, lambda f: 0)
    with Mo.batch(h): Mo.idle(h, 0, t.N, seed=4, blinks=False); Mo.set_pose(h, 'steht_frei', 0, head=(10, 0, 0)); Mo.emotion(h, 'wuetend', 0, .8); Mo.look(h, (0, .05, 1.33), 0, head=.3); Mo.emotion(h, 'besorgt', z, blend=6); Mo.emotion(h, 'verlegen', int(zl+6), blend=5); Mo.look(h, (.0, -.6, 1.44), int(zl+9), head=.6)
    kamera([(1, (.010, -.084, 1.3755), (.002, .05, 1.362)), (int(zl+3), (.0, -.080, 1.3725), (.002, .05, 1.363)), (t.N, (-.010, -.104, 1.378), (.004, .08, 1.371))], 43, fstop=32, scharf=(0, -.003, 1.362))
def s5(t):
    anfang(); wk, ws, wg, al = t.wort('Kälte'), t.wort('Schreck'), t.wort('Gefühle'), t.wort('Alarm'); B, top = glaskoerper(); print({k: v[0].round(2).tolist() for k, v in B.items() if k.split('.')[0] in ('neck01', 'spine01', 'spine05', 'upperarm01', 'lowerarm01', 'wrist', 'head') and not k.endswith('R')}, top)
    studio('#1c86cf', '#8fd2f5', s=4, mitte=(0, 0, top-3)); st = lambda f, a, k: k*math.exp(-max(0, f-a)/4.5)*(f >= a); hirn(A([0, -.12, top-.98]), .92, lambda f: .02+st(f, wk, .30)+st(f, ws, .45)+st(f, wg, .60)+st(f, al, .8)); g = np.random.default_rng(4); Vk, Fk = ico(3); nm = M('nerv', sss_r=.03); kn = mat('wirbel', '#f3ead2', .4, sss=.2, sss_r=.1, lack=.3)
    # Wirbelsaeule und Rueckenmark
    zz = np.linspace(14.6, 7.2, 21); ym = lambda z: .42+.22*math.sin((z-8)*.75); W = []
    for z in zz: r = .20+.012*(14.6-z); W.append(np.concatenate([Vk*A([r*1.15, r*.85, .135])+A([0, ym(z), z]), Vk*A([r*2.0, .07, .06])+A([0, ym(z)+.20, z]), Vk*A([.06, .22, .07])+A([0, ym(z)+.36, z-.05])]))
    netz('wirbel', np.vstack(W), (A(Fk)[None]+np.arange(63)[:, None, None]*len(Vk)).reshape(-1, 3).tolist(), kn); wege = {}
    def faden(P, r0, r1, m=nm, k=70): P = glattweg(P, k); netz('nerv', roehre(P, np.linspace(r0, r1, k), 10).reshape(-1, 3), zugF(k, 10), m); return P
    faden([(0, .1, top-1.6), (0, .2, 15.1), (0, .25, 14.6)], .16, .12)
    for s in (1, -1):
        T_ = faden([(s*.10, .12, 15.1), (s*.40, .10, 14.4)]+[(s*(.46+.03*math.sin(z*2)), ym(z)-.22, z) for z in (13.4, 12.2, 11, 9.8, 8.6, 7.4)], .060, .045, k=120); netz('ganglien', np.vstack([Vk*A([.115, .10, .17])+T_[i] for i in range(14, 118, 8)]), (A(Fk)[None]+np.arange(13)[:, None, None]*len(Vk)).reshape(-1, 3).tolist(), nm)
        for i in range(14, 118, 8): faden([T_[i], (s*.30, T_[i][1]+.12, T_[i][2]+.05), (s*.12, ym(T_[i][2]), T_[i][2]+.10)], .028, .022, k=16)
        q = lambda n, k=0: A(B[n+'.L'][k])*A([s, 1, 1]); O_, E_, H_ = q('upperarm01'), q('lowerarm01'), q('wrist'); start = T_[22]; P = faden([start, start+A([s*.55, -.1, .25]), O_+A([-s*.1, 0, -.1]), lerp(O_, E_, .5), E_, lerp(E_, H_, .5), H_, H_+(H_-E_)*.28], .060, .028, k=150); wege[s] = np.vstack([A([[0, .0, top-1.5], [s*.10, .12, 15.1]]), T_[2:22], P]); wege[s, 'tief'] = T_
        ax = (H_-E_)/np.linalg.norm(H_-E_); qa = np.cross(ax, [0, 1, 0]); qa /= np.linalg.norm(qa); qb = np.cross(ax, qa)
        for i in range(56, 142, 3):
            w = g.uniform(0, 2*PI); L = g.uniform(.17, .28)*(1. if i < 96 else .62 if i < 112 else .42); d = qa*math.cos(w)+qb*math.sin(w); faden([P[i], P[i]+d*L*.45+ax*.16, P[i]+d*L+ax*.26+A(g.normal(0, .03, 3))], .020, .001, k=14)
    # Alarm: Lichtpunkte
    gl = mat('alarm', '#fff04a', .4, leucht=4.); L_ = {k: np.r_[0, np.cumsum(np.linalg.norm(np.diff(v, axis=0), axis=1))] for k, v in wege.items()}; V2, F2 = ico(3); n = 15
    for k, v in wege.items():
        def punkte(f, k=k, v=v):
            out = []
            for i in range(n):
                d = (f-al+1)*.52-i*.62+(-1.6 if k in (1, -1) else -1.2); r = .115*(0 < d < L_[k][-1])*(1-.35*d/L_[k][-1]); c = A([np.interp(d, L_[k], v[:, j]) for j in range(3)]); out.append(V2*r+c-A([0, .05, 0]))
            return np.concatenate(out)
        o = netz('punkte', punkte(1), (A(F2)[None]+np.arange(n)[:, None, None]*len(V2)).reshape(-1, 3).tolist(), gl); lebt(o, punkte)
    # Blitze im Kopf
    for a, k in ((wk, .8), (ws, 1.05), (wg, 1.35)):
        for j in range(5+int(k*2)):
            w = -1.25+2.5*j/(4+int(k*2)); d = A([math.sin(w), 0, math.cos(w)]); c = A([0, -.3, top-.98]); Q = [c+d*r+A([d[2], 0, -d[0]])*z for r, z in ((1.34, 0), (1.34+.13*k, .07), (1.34+.18*k, -.05), (1.34+.36*k, .02))]; o = netz('blitz', roehre(A(Q), A([.035, .05, .05, .008])*k**.5, 6).reshape(-1, 3), zugF(4, 6), gl); key(o, 'hide_render', [(1, True), (a, False), (a+6, True)], 'ruck')
    H_ = lerp(B['lowerarm01.L'][0], B['wrist.L'][0], .40); kamera([(1, (.9, -8.6, top-.7), (0, 0, top-1.05)), (wg, (-.5, -8.0, top-.9), (0, 0, top-1.15)), (al, (.1, -10.5, top-1.8), (.25, 0, top-2.1)), (al+9, (1.2, -9.0, 12.9), (1.7, -.3, 12.9)), (t.N, (H_[0]+.3, -6.6, H_[2]+.5), (H_[0]+.15, H_[1], H_[2]))], 50)
# ================================================================= Nachbehandlung der fertigen Bilder
def haare_beruhigen(sid, ordner, sicher, bis=1.):
    """duenne Haare vor Blau behalten nach dem Entrauschen Pixelglitzern: nur innerhalb des Haares mitteln, Rand und Rest bleiben. `sicher` = Ordner fuer die unbehandelten Bilder (aus ihnen wird immer neu gerechnet). bis = nur der obere Teil des Bildes. Vor dem dunklen Hemd (kein Glitzern) bleibt alles, wie es ist"""
    import cv2, os, glob, shutil; os.makedirs(f'{sicher}/{sid}', exist_ok=True)
    for p in sorted(glob.glob(f'{ordner}/{sid}/????.png')):
        o = f'{sicher}/{sid}/{os.path.basename(p)}'; shutil.copy2(p, o) if not os.path.exists(o) else None; im = cv2.imread(o).astype('f4'); b, g, r = im[..., 0], im[..., 1], im[..., 2]; bl = np.clip((b-r-10)/70, 0, 1); fest = ((1-bl) > .5).astype('u1'); dick = cv2.morphologyEx(fest, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))); dick = cv2.dilate(dick, np.ones((5, 5), 'u1'))
        w = (1-bl)**2; w[bl > .85] = 0; G = lambda x: cv2.GaussianBlur(x, (0, 0), 1.7); mi = np.stack([G(im[..., i]*w) for i in range(3)], -1)/(G(w)[..., None]+1e-3); m = ((1-bl) > .35).astype('f4')*(1-cv2.GaussianBlur(dick.astype('f4'), (0, 0), 2)); m[int(bis*len(m)):] = 0; H = lambda x: cv2.GaussianBlur(x.astype('f4'), (0, 0), 7); hell = H((bl > .85)&(g > 125)); m *= np.clip(hell/(hell+H((bl > .3)&(g <= 125))+1e-3)*2-1, 0, 1); cv2.imwrite(p, np.clip(im*(1-m[..., None])+mi*m[..., None], 0, 255).astype('u1'), [16, 2])
