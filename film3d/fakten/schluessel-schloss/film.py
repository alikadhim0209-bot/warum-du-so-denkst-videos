"""Warum nur dein Schlüssel deine Tür öffnet. Studio units: 1 = 10 mm, key axis = +x (key comes from the left), pins below the core (German mounting).
Heights of all pins are computed from the lower edge of the key (stift_hoehe), so every pin rests on the key in every frame."""
from kern import *
import kern, bpy, math, random
from mathutils import Vector
PX = [.55+.38*i for i in range(6)]; RICHTIG = (.10, .25, .05, .20, .30, .15); FALSCH = (.20, .10, .05, .30, .15, .25); LANG = (.30, .45, .25, .40, .50, .35)
RK = .65; ZU, ZO = -.45, .40; LK = 2.96; ANSCHLAG = -.05; RS = .145; STOPF = -2.20
# ================================================================= mechanics
def kante(x, K):                     # lower edge of the blade at distance x behind the shoulder
    if x > LK: return 9.
    t = max([0.]+[d-max(0., abs(x-p)-.05) for p, d in zip(PX, K)]); return max(ZU+t, ZU+(x-(LK-.36))*1.18)
def stift_hoehe(i, s, K):            # tip of core pin i when the key is shifted by s (0 = fully in, negative = further out)
    if K is None: return ANSCHLAG
    return min(ANSCHLAG, min(kante(PX[i]+dx-s, K)+max(0., abs(dx)-.045) for dx in np.linspace(-RS, RS, 30)))
# ================================================================= materials
def _streifen(m, sk):                # stretches the noise of a material: brushed / milled metal
    nt = m.node_tree
    if nt.nodes.get('Mapping'): return m
    nz = next(q for q in nt.nodes if q.type == 'TEX_NOISE'); l = nz.inputs['Vector'].links[0]; src = l.from_socket; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = sk; nt.links.new(src, mp.inputs[0])
    for q in nt.nodes:
        if q.type == 'TEX_NOISE': nt.links.new(mp.outputs[0], q.inputs['Vector'])
    return m
def MM(n):
    if n == 'nickel': return _streifen(mat(n, '#c3c8ce', .27, 1., relief=.10, korn=22, lack=.15), (.12, 1, 1))
    if n == 'nickelschnitt': return _streifen(mat(n, '#aeb7c2', .46, .75, relief=.22, korn=26, fleck=.10), (.15, 1, 1.4))
    if n == 'bohrung': return mat(n, '#77818d', .4, .85)
    if n == 'gold': return _streifen(mat(n, '#eab03a', .24, 1., relief=.08, korn=24, lack=.2), (.15, 1, 1))
    if n == 'goldschnitt': return _streifen(mat(n, '#f6c552', .42, .65, relief=.20, korn=26, fleck=.08), (.15, 1, 1.4))
    if n == 'kanal': return _streifen(mat(n, '#d79a2c', .36, .85, relief=.12, korn=24), (.12, 1, 1.5))
    if n == 'kernstift': return mat(n, '#ef7a33', .22, .8, lack=.5)
    if n == 'gehaeusestift': return mat(n, '#3d73d8', .22, .75, lack=.5)
    if n == 'feder': return mat(n, '#eef2f6', .16, 1.)
    if n == 'silber': return _streifen(mat(n, '#cfd5dc', .27, .62, relief=.10, korn=26, lack=.35), (.1, 1, 1))
    if n == 'schluesselstahl': return _streifen(mat(n, '#a9b1ba', .3, .85, relief=.14, korn=26, lack=.2), (.1, 1, 1))
    if n == 'bundstahl': return _streifen(mat(n, '#7d858f', .34, .9, relief=.14, korn=26), (.1, 1, 1))
    if n == 'rot': return _streifen(mat(n, '#e3202a', .34, .55, relief=.30, korn=30, lack=.5), (.1, 1, 1))
    if n == 'gruen': return _streifen(mat(n, '#17b04a', .34, .55, relief=.30, korn=30, lack=.5), (.1, 1, 1))
    if n.startswith('linie_') and n not in kern._M:       # light only, no reflections: keeps its colour
        m = mat(n, dict(linie_gruen='#08e03c', linie_rot='#ff0d08')[n], .9, leucht=1.15); next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (0, 0, 0, 1); return m
    if n == 'linie_gruen': return mat(n, '#12e048', leucht=1.5)
    if n == 'linie_rot': return mat(n, '#ff0f0a', leucht=1.25)
    return M(n)
# ================================================================= building
def glattkante(o, w=32): e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(w); return o
def fest(o, m=None):
    q = mesh(o)
    return q
def strang(P, a, b, m, f=0., achse='x', name='strang'):
    """extrudes the closed outline P (list of 2d points, ccw) from a to b with a bevel f at both ends. achse x: (y, z) outline, y: (x, z) outline"""
    P = np.array(P, float); n = len(P); d = np.roll(P, -1, 0)-P; d /= np.linalg.norm(d, axis=1)[:, None]; no = np.stack([d[:, 1], -d[:, 0]], 1); k = no+np.roll(no, 1, 0); k /= np.maximum((k*k).sum(1)/2, .55)[:, None]
    if (P[:, 0]*np.roll(P[:, 1], -1)-P[:, 1]*np.roll(P[:, 0], -1)).sum() < 0: k = -k
    rings = [(a, P)] if not f else [(a, P-k*f), (a+f*.3, P-k*f*.3), (a+f, P), (b-f, P), (b-f*.3, P-k*f*.3), (b, P-k*f)]
    if not f: rings.append((b, P))
    V = []; F = []
    for h, R in rings: V += [(h, u, v) if achse == 'x' else (u, h, v) for u, v in R]
    for r in range(len(rings)-1): F += [(r*n+i, r*n+(i+1) % n, (r+1)*n+(i+1) % n, (r+1)*n+i) for i in range(n)]
    F += [tuple(range(n))[::-1], tuple(range((len(rings)-1)*n, len(rings)*n))]
    import bmesh; o = kern._mesh(name, V, F, m); o.data.polygons[-1].use_smooth = o.data.polygons[-2].use_smooth = False; q = bmesh.new(); q.from_mesh(o.data); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(o.data); q.free(); return o
def weg(*o):
    for q in o: bpy.data.objects.remove(q)
def umriss(d=0.):                    # euro profile outline (y, z): round part 17 mm, web 10 mm with a round lower edge
    R, h = .85+d, .5+d; z0 = -math.sqrt(R*R-h*h); a0 = math.atan2(z0, h); P = [(R*math.cos(a), R*math.sin(a)) for a in np.linspace(a0, 2*math.pi+math.pi-a0-2*math.pi, 72)]
    P += [(-h, z) for z in np.linspace(z0, -1.95, 8)[1:-1]]+[(h*math.cos(a), -1.95+h*math.sin(a)) for a in np.linspace(math.pi, 2*math.pi, 28)]+[(h, z) for z in np.linspace(-1.95, z0, 8)[1:-1]]; return P
def bohrer(z0, z1, r=.157, xs=PX, m='bohrung'): return [zyl(r, z1-z0, (x, 0, (z0+z1)/2), MM(m), kante=1e-4, n=48) for x in xs]
def gehaeuse(teil=None, x_schnitt=None):
    """housing of one side, x 0..3. teil 'hinten' (y > 0 stays) | 'vorn' | None; x_schnitt = cross cut, larger x stays"""
    g = strang(umriss(), 0, 3., MM('nickel'), .035, name='gehaeuse'); loch = zyl(RK+.006, 3.4, (1.5, 0, 0), MM('bohrung'), 'x', 1e-4, 128); senk = zyl(.732, .2, (.02, 0, 0), MM('bohrung'), 'x', 1e-4, 128); W = [loch, senk]+bohrer(-2.7, -.4); bohren(g, *W)
    if teil: W.append(schnitt(g, (0, 0, 0), (0, -1 if teil == 'hinten' else 1, 0), MM('nickelschnitt'), 12))
    if x_schnitt is not None: W.append(schnitt(g, (x_schnitt, 0, 0), (-1, 0, 0), MM('nickelschnitt'), 12))
    q = fest(g); weg(*W); return glattkante(q)
def _kanalprofil(c=.014):            # keyway outline (y, z) with one rib on each side
    w = .11+c; zo, zu = ZO+c, ZU-.02; r = .055+c
    return [(-w, zu), (w, zu), (w, -.12+c), (r, -.10+c), (r, .0-c), (w, .02-c), (w, zo-.02), (w-.02, zo), (-w+.02, zo), (-w, zo-.02), (-w, .24-c), (-r, .22-c), (-r, .10+c), (-w, .08+c)]
def kern_(teil=None, x_schnitt=None):
    r = RK; k = dreh([(0, 0), (.69, 0), (.715, .025), (.715, .095), (r, .10), (r, 2.97), (r-.03, 3.0), (0, 3.0)], MM('gold'), 128, 'kern', achse='x'); bpy.context.view_layer.update(); k = fest(k); W = [strang(_kanalprofil(), -.2, 3.2, MM('kanal'))]; bohren(k, *W)
    trichter = strang([(-.17, -.52), (.17, -.52), (.17, .46), (-.17, .46)], -.05, .025, MM('kanal')); W.append(trichter); b = bohrer(-.8, ANSCHLAG+.0, m='kanal'); bohren(k, *b); W += b
    if teil: W.append(schnitt(k, (0, 0, 0), (0, -1 if teil == 'hinten' else 1, 0), MM('goldschnitt'), 12))
    if x_schnitt is not None: W.append(schnitt(k, (x_schnitt, 0, 0), (-1, 0, 0), MM('goldschnitt'), 12))
    q = fest(k); weg(*W); null(q); return glattkante(q)
def null(q):                         # applies the matrix: origin on the axis, local = world
    q.data.transform(q.matrix_world); q.matrix_world.identity(); q.location = (0, 0, 0); q.rotation_euler = (0, 0, 0); q.scale = (1, 1, 1); q.data.update(); return q
def schluessel(K, m='silber', kopf=0, x_schnitt=None, ringloch=True):
    """key: shoulder at x = 0, blade to +x, bow to -x. Lower edge of the blade = kante()"""
    xs = np.arange(0, LK+1e-6, .004); zs = [kante(min(x, LK), K) for x in xs]; U = [(xs[0], zs[0])]
    for i in range(1, len(xs)-1):
        if abs((zs[i+1]-zs[i])-(zs[i]-zs[i-1])) > 1e-5: U.append((xs[i], zs[i]))
    U.append((xs[-1], zs[-1])); U = [p for i, p in enumerate(U) if i == 0 or math.dist(p, U[i-1]) > .012]
    S = [(LK, .06), (LK-.10, .22), (LK-.32, ZO), (0.02, ZO), (0, ZO+.02), (0, .62), (-.12, .66), (-.34, .60)]
    if kopf == 0: H = [(-1.62+1.22*math.copysign(abs(math.cos(a))**.72, math.cos(a)), 1.16*math.copysign(abs(math.sin(a))**.80, math.sin(a))) for a in np.radians(np.linspace(38, 322, 60))]
    elif kopf == 1: H = [(-1.6+1.18*math.cos(a), 1.12*math.sin(a)) for a in np.radians(np.linspace(32, 328, 60))]
    else: H = [(-1.55+1.2*math.cos(a)*(1+.05*math.cos(6*a)), 1.18*math.sin(a)*(1+.05*math.cos(6*a))) for a in np.radians(np.linspace(34, 326, 72))]
    P = U+S+H+[(-.34, -.60), (-.12, -.66), (0, -.62)]
    o = strang(P, -.11, .11, MM(m), .022, 'y', 'schluessel'); W = [box((LK+.8, .12, .14), (LK/2-.1, -.115, .16), MM(m), r=0), box((LK+.8, .12, .10), (LK/2-.1, .115, -.05), MM(m), r=0)]
    if ringloch: W.append(zyl(.20, 1, (-2.42, 0, 0), MM(m), 'y', 1e-4, 48))
    for s in (-1, 1):                # sunk field on the bow
        k = .74; W.append(strang([(-1.42+(x+1.62)*.60, z*k) for x, z in H][::1], s*.11-.022, s*.11+.022, MM(m), 0, 'y'))
    bohren(o, *W)
    if x_schnitt is not None: W.append(schnitt(o, (x_schnitt, 0, 0), (-1, 0, 0), mat(m+'_schnitt', {'gruen': '#3fdc72', 'rot': '#ff5a55'}.get(m, '#dfe3e8'), .45, .3), 12))
    q = fest(o); weg(*W); return glattkante(q, 28)
def kernstift(i):
    l = LANG[i]; D = [(r, -l+RK-math.sqrt(RK*RK-r*r)) for r in (0, .04, .08, .115)]
    return dreh(D+[(RS, -l+.035), (RS, -.118), (RS-.012, -.10), (.055, -.010), (.035, 0), (0, 0)], MM('kernstift'), 48, 'kernstift', (PX[i], 0, 0))
def gehaeusestift(i): return dreh([(0, -.5), (.12, -.5), (RS, -.475), (RS, -.028), (RS-.006, -.018), (.122, 0), (0, 0)], MM('gehaeusestift'), 48, 'gehaeusestift', (PX[i], 0, 0))
def feder(i=None, L0=.80, L1=1.45, r=.112, d=.0185, w=8.5):
    """coil spring, origin at the lower end. Shape key 'lang' 0..1 = length L0..L1 (wire keeps its thickness)"""
    N = 260; k = 8; T = np.linspace(0, 1, N); ges = w+2.4
    def netz(L):
        th = T*ges*2*math.pi; q = np.clip((T*ges-1.2)/w, 0, 1); z = d+q*(L-2*d-2*2.1*d)+np.clip(T*ges/1.2, 0, 1)*2.1*d+np.clip((T*ges-1.2-w)/1.2, 0, 1)*2.1*d; V = []
        C = np.stack([r*np.cos(th), r*np.sin(th), z], 1); G = np.gradient(C, axis=0); G /= np.linalg.norm(G, axis=1)[:, None]; e = np.stack([np.cos(th), np.sin(th), 0*th], 1); b = np.cross(G, e)
        for a in np.linspace(0, 2*math.pi, k, endpoint=False): V.append(C+d*(math.cos(a)*e+math.sin(a)*b))
        return np.stack(V, 1).reshape(-1, 3)
    F = [(i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j) for i in range(N-1) for j in range(k)]+[tuple(range(k)), tuple((N-1)*k+j for j in range(k))[::-1]]
    o = kern._mesh('feder', netz(L0), F, MM('feder')); o.shape_key_add(name='Basis'); s = o.shape_key_add(name='lang'); s.data.foreach_set('co', netz(L1).ravel()); o['L0'], o['L1'] = L0, L1; o.location = (PX[i] if i is not None else 0, 0, STOPF); return o
def stopfen(i): return dreh([(0, -2.435), (.12, -2.435), (.15, -2.41), (.15, STOPF-.01), (.14, STOPF), (0, STOPF)], MM('gold'), 40, 'stopfen', (PX[i], 0, 0))
class Paare:
    """all six pin pairs with springs"""
    def __init__(s, idx=range(6)): s.i = list(idx); s.k = {i: kernstift(i) for i in s.i}; s.g = {i: gehaeusestift(i) for i in s.i}; s.f = {i: feder(i) for i in s.i}; s.p = [stopfen(i) for i in s.i]
    def setze(s, frame, hoehen):     # hoehen {i: tip height}; everything below follows
        for i in s.i:
            z = hoehen[i]; u = z-LANG[i]; s.k[i].location.z = z; s.k[i].keyframe_insert('location', index=2, frame=frame); s.unten(i, frame, u)
    def unten(s, i, frame, u):
        s.g[i].location.z = u; s.g[i].keyframe_insert('location', index=2, frame=frame); kb = s.f[i].data.shape_keys.key_blocks['lang']; L = u-.5-STOPF; kb.slider_min = -1; kb.slider_max = 2; kb.value = (L-s.f[i]['L0'])/(s.f[i]['L1']-s.f[i]['L0']); kb.keyframe_insert('value', frame=frame)
    def fahrt(s, N, weg, K, wippe=None):    # weg(frame) = shift of the key
        for f in range(1, N+1): s.setze(f, {i: stift_hoehe(i, weg(f), K)+(wippe(i, f) if wippe else 0) for i in s.i})
        for o in list(s.k.values())+list(s.g.values()):
            for c in kurven(o):
                for q in c.keyframe_points: q.interpolation = 'LINEAR'
def bahn(P):                         # eased function through (frame, value) points
    def f(x):
        if x <= P[0][0]: return P[0][1]
        for (a, u), (b, v) in zip(P, P[1:]):
            if x <= b: t = (x-a)/(b-a); return u+(v-u)*t*t*(3-2*t)
        return P[-1][1]
    return f
def fahre(o, N, fn, i=0, was='location'):
    for f in range(1, N+1): getattr(o, was)[i] = fn(f); o.keyframe_insert(was, index=i, frame=f)
def ringe(farbe, hoehen, idx=range(6), r=.160, d=.036):    # glowing ring round the joint of every pair
    R = {}
    for i in idx: bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=d, major_segments=48, minor_segments=10, location=(PX[i], 0, hoehen[i]-LANG[i])); o = bpy.context.object; o.data.materials.append(MM(farbe)); R[i] = o
    return R
def an(o, f, puls=1.7):               # appears with a pop at frame f
    key(o, 'scale', [(1, (.001,)*3), (f-1, (.001,)*3), (f+2, (puls, puls, puls)), (f+7, (1, 1, 1))])
def schliessbart(x=3.5, b=.9):       # cam ring with nose (points up at rotation 0), axis x, origin on the axis
    A = [(.84*math.cos(a), .84*math.sin(a)) for a in np.radians(np.linspace(112, 428, 60))]; P = A+[(.23, 1.40), (.17, 1.49), (.0, 1.5), (-.17, 1.49), (-.23, 1.40)]
    o = strang(P, -b/2, b/2, mat('bart', '#8d949c', .32, 1., relief=.1, korn=20), .03, name='bart'); w = zyl(.42, 2, (0, 0, 0), MM('bohrung'), 'x', 1e-4); bohren(o, w); q = fest(o); weg(w); q.location.x = x; return glattkante(q)
def bruecke():                        # web that joins both halves below the cam, with the hole for the fixing screw
    P = [(y, z) for y, z in umriss() if z < -1.62]; o = strang(P, 2.95, 4.05, MM('nickel'), .0); w = zyl(.21, 3, (3.5, 0, -2.02), MM('bohrung'), 'y', 1e-4, 48); bohren(o, w); q = fest(o); weg(w); return glattkante(q)
def rundpfeil(r, a0, a1, d=.05, m='licht_weiss', x=0.):   # curved arrow round the x axis (angles in degrees, seen from -x), closed body
    A = np.radians(np.linspace(a0, a1, 40)); s = 1 if a1 > a0 else -1; V = []; F = []; R = [d]*40; ex = [(a1+s*.1, d*2.7), (a1+s*math.degrees(d*5/r), .001)]; A = list(A)+[math.radians(q) for q, _ in ex]; R += [q for _, q in ex]
    for a, q in zip(A, R):
        for b in np.linspace(0, 2*math.pi, 14, endpoint=False): rr = r+q*math.cos(b); V.append((x+q*.7*math.sin(b), -rr*math.cos(a), rr*math.sin(a)))
    F = [(i*14+j, i*14+(j+1) % 14, (i+1)*14+(j+1) % 14, (i+1)*14+j) for i in range(len(A)-1) for j in range(14)]+[tuple(range(14))]; return kern._mesh('rundpfeil', V, F, M(m))
def laengs(key_=None, K=None, idx=range(6), bart=True):
    """lengthwise section: back half of housing and core, whole pins, whole key"""
    g = gehaeuse('hinten'); k = kern_('hinten'); p = Paare(idx); s = schluessel(K, key_) if key_ else None
    if bart: schliessbart(3.52)
    return g, k, p, s
def licht(s=2.6, mitte=(1.5, 0, -.8), **k): return studio(s=s, mitte=mitte, **{**dict(key=.95, fuell=.9, kante=.9), **k})
# ================================================================= studio shots
def s4(t):                            # six pairs hold the core, each on a spring
    licht(); g, k, p, _ = laengs(); ff = t.wort('Feder'); f0 = t.wort('Stiftpaare'); fh = t.wort('fest')
    def w(i, f):
        a = f-(f0+i*3); b = f-ff-i*.8; z = 0.
        if 0 <= a < 9: z -= .17*math.sin(math.pi*a/9)
        if b >= 0: z -= .34*math.exp(-b/7)*abs(math.sin(b*.55))
        return z
    p.fahrt(t.N, lambda f: 0, None, w)
    R = ringe('linie_rot', [ANSCHLAG]*6)
    for i, o in R.items():            # where the steel pin blocks: the edge of the core
        o.location.z = -RK; an(o, fh+i); 
    kamera([(1, (-1.4, -8.2, .55), (1.05, 0, -1.12)), (t.N, (2.3, -9.3, .1), (1.52, 0, -1.30))], 62)
def s5(t):                            # the brass pins come out: different lengths
    licht(); g, k, p, _ = laengs(bart=False); p.fahrt(t.N, lambda f: 0, None); fv = t.wort('verschieden'); a = 2
    for i in range(6):
        o = p.k[i]; o.animation_data_clear(); z0 = ANSCHLAG; q = (PX[i]-1.5)*1.04+1.5; g_ = 1.08; z1 = -.95+LANG[i]*g_; h = fv+i*2     # out together, tips level; then all stand on one line and the lengths show
        key(o, 'location', [(1, (PX[i], -.05, z0)), (a+10, (q, -1.3, z0)), (fv-7, (q, -1.5, z0-.02)), (fv, (q, -1.5, z1)), (h+1, (q, -1.5, z1)), (h+4, (q, -1.62, z1+.13)), (h+8, (q, -1.5, z1)), (t.N, (q, -1.5, z1))]); key(o, 'scale', [(1, (1, 1, 1)), (a+10, (g_,)*3)])
    ln = box((2.45, .30, .035), (1.5, -1.5, -.97), M('plastik_weiss'), r=.012)
    key(ln, 'scale', [(1, (.001,)*3), (fv-6, (.001,)*3), (fv, (1, 1, 1))])
    kamera([(1, (.7, -10.2, .4), (1.46, 0, -1.26)), (t.N, (2.0, -9.6, .6), (1.5, 0, -1.20))], 62, fstop=.45, scharf=(1.5, -1.4, -.7))
def _rand(z=-RK, m='licht_weiss', y=-.008, h=.026, x0=.12, x1=2.97): return box((x1-x0, .012, h), ((x0+x1)/2, y, z), MM(m), r=0)
def s6(t):                            # wrong key: five joints off the edge, the core jams
    licht(); g, k, p, s = laengs('rot', FALSCH); f1 = t.wort('ragen'); fu = t.wort('über'); fr = t.wort('Rand'); fk = t.wort('klemmt'); b = bahn([(1, -2.5), (f1+1, 0)]); fahre(s, t.N, b); p.fahrt(t.N, b, FALSCH)
    e = {i: stift_hoehe(i, 0, FALSCH) for i in range(6)}; R = ringe('linie_rot', e, [i for i in range(6) if abs(e[i]-LANG[i]+RK) > .01])
    for n, (i, o) in enumerate(R.items()): an(o, fu+n*2)
    l = _rand(); key(l, 'scale', [(1, (.001, 1, 1)), (f1, (.001, 1, 1)), (fu, (1, 1, 1))])
    G = gruppe([k, s]+list(p.k.values())); st = 4.; key(G, 'rotation_euler', [(1, (0, 0, 0)), (fk-1, (0, 0, 0))]+[(fk+1+q*2, (math.radians(st*v), 0, 0)) for q, v in enumerate((1.2, -.4, 1.1, -.3, .9, .7))], 'linear')
    fc = t.wort('der'); a = rundpfeil(1.42, 58, 122, .06, x=-1.5); key(a, 'scale', [(1, (.001,)*3), (fc-1, (.001,)*3), (fc, (1, 1, 1))], 'ruck')
    key(a, 'rotation_euler', [(1, (.35, 0, 0)), (fc, (.35, 0, 0)), (fk+1, (-.10, 0, 0)), (fk+3, (.12, 0, 0)), (fk+5, (-.08, 0, 0)), (fk+7, (.06, 0, 0)), (fk+9, (-.05, 0, 0)), (t.N, (-.02, 0, 0))])
    c = kamera([(1, (-2.0, -9.3, .75), (1.05, 0, -1.15)), (fr, (-.7, -8.9, .5), (1.30, 0, -1.24)), (fc-1, (-.4, -8.3, .45), (1.40, 0, -1.16))], 62); sprung(c, fc, t.N, ((-8.6, -8.4, 2.9), (-.30, 0, -1.05)), 62)       # cut to the front: the bow hits the stop
def s7(t):                            # right key: macro, pins hop and settle
    licht(); g, k, p, s = laengs('gruen', RICHTIG); fg = t.wort('genau'); fa = t.wort('richtigen'); b = bahn([(1, -2.75), (fa, -2.3), (t.wort('Kerbe'), -.72), (fg-1, -.38), (fg+4, 0)]); fahre(s, t.N, b)
    p.fahrt(t.N, b, RICHTIG)
    kamera([(1, (.0, -5.6, .15), (.55, 0, -.72)), (fg, (1.75, -4.9, .05), (1.72, 0, -.86)), (t.N, (2.0, -4.6, .0), (1.80, 0, -.86))], 62)
def s8(t):                            # all joints on the edge
    licht(); g, k, p, s = laengs('gruen', RICHTIG); p.fahrt(2, lambda f: 0, RICHTIG); fa = t.wort('alle'); fe = t.wort('Rand')
    e = {i: stift_hoehe(i, 0, RICHTIG) for i in range(6)}; assert all(abs(e[i]-LANG[i]+RK) < 1e-6 for i in e), e
    l = _rand(m='linie_gruen', h=.03); l.location.x = .1; l.data.transform(__import__('mathutils').Matrix.Translation((1.425, 0, 0))); key(l, 'scale', [(1, (.001, 1, 1)), (fa, (.001, 1, 1)), (fe, (1, 1, 1))])
    for i, o in ringe('linie_gruen', e).items(): an(o, round(fa+(fe-fa)*(PX[i]-.1)/2.9))
    kamera([(1, (1.9, -5.4, .0), (1.75, 0, -.95)), (t.N, (.7, -9.2, .35), (1.42, 0, -1.28))], 62)
def s9(t):                            # cross section through pair five: the core turns
    xs = PX[4]; studio(s=2.4, mitte=(xs, 0, -.8), key=.55, fuell=.62, dreh=200); 
    for o in bpy.data.objects:
        if o.type == 'LIGHT' and o.name.startswith('key'): o.location = Vector((xs-6, 4.5, 6))
    gehaeuse(x_schnitt=xs); k = kern_(x_schnitt=xs); s = schluessel(RICHTIG, 'gruen', x_schnitt=xs-.0); p = Paare([4]); p.fahrt(2, lambda f: 0, RICHTIG); fd = t.wort('dreht')
    G = gruppe([k, s, p.k[4]]); key(G, 'rotation_euler', [(1, (0, 0, 0)), (fd-1, (0, 0, 0)), (t.wort('Kern')+6, (math.radians(-96), 0, 0)), (t.N, (math.radians(-90), 0, 0))])
    a = rundpfeil(1.12, 62, 118, .05, x=xs-.1); key(a, 'rotation_euler', [(1, (0, 0, 0)), (fd-1, (0, 0, 0)), (t.wort('Kern')+6, (math.radians(-58), 0, 0))])
    kamera([(1, (xs-7.6, 3.0, 1.3), (xs, 0, -.92)), (t.N, (xs-7.2, 1.2, .8), (xs, 0, -.80))], 53)
def s3(t):                            # whole cylinder, front half slides away, the core glows
    licht(3.4, (2.4, 0, -.6)); gehaeuse('hinten'); v = gehaeuse('vorn'); kern_(); p = Paare(); p.setze(1, {i: ANSCHLAG for i in range(6)}); schliessbart(3.5).rotation_euler.x = math.radians(150); bruecke()
    g2 = strang(umriss(), 4., 7., MM('nickel'), .035); k2 = dreh([(0, 0), (.69, 0), (.715, .025), (.715, .095), (RK, .10), (RK, .2), (0, .2)], MM('gold'), 96, achse='x'); k2.location.x = 6.92
    fd = t.wort('drehbarer'); key(v, 'location', [(1, (0, 0, 0)), (3, (0, 0, 0)), (15, (-.1, -1.1, -.35)), (24, (-.7, -4.6, -3.6))])
    a = rundpfeil(1.05, 20, 160, .055, x=-.25); key(a, 'scale', [(1, (.001,)*3), (fd-1, (.001,)*3), (fd+5, (1, 1, 1))], 'federnd'); key(a, 'rotation_euler', [(1, (.5, 0, 0)), (fd, (.5, 0, 0)), (t.N, (-.55, 0, 0))])
    km = MM('gold'); ps = next(q for q in km.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); ps.inputs['Emission Color'].default_value = (*rgb('#ffb52a'), 1); e = ps.inputs['Emission Strength']
    for f, x in ((1, 0), (fd-2, 0), (fd+4, .9), (fd+14, .25), (t.wort('Kern')+3, .8), (t.N, .35)): e.default_value = x; e.keyframe_insert('default_value', frame=f)
    kamera([(1, (-5.6, -7.6, 2.2), (1.25, 0, -1.15)), (t.N, (-4.4, -9.6, 1.9), (1.15, 0, -1.15))], 60)

def _korn(m, sk): return _streifen(m, sk)
def s10(t):                           # mortise lock, open side: the cam nose pushes the bolt back. Same viewing direction as s9 (key axis = +y), so the nose also turns to the left at the top
    studio(s=8.5, mitte=(1.5, 0, 2), key=.75, fuell=.75); X1 = 5.4; HB = _korn(mat('tuerholz', '#d9a263', .6, relief=.3, korn=1.6, fleck=.55, fleck_farbe='#b87a3c'), (3.2, 3.2, .22)); blech = mat('blech', '#8f98a3', .36, .9, relief=.12, korn=3); kasten = mat('kasten', '#59636f', .42, .85, relief=.12, korn=3)
    tuer = box((22, 3.4, 44), (X1-11, .8, 2), HB, r=.12); loch = box((9.3, 4, 17), (X1-4.6, -1.35, 4.2), HB, r=0); bohren(tuer, loch)
    zarge = box((14, 3.4, 44), (X1+.35+7, .8, 2), HB, r=.12); n1 = box((3.4, 4, 2.3), (X1+1.4, -1.25, 2.1), HB, r=0); n2 = box((2.6, 4, 2.3), (X1+1.2, -1.25, 9.2), HB, r=0); bohren(zarge, n1, n2)
    rueck = box((9.0, .16, 16.6), (X1-4.55, .72, 4.2), kasten, r=.03)
    for g, l in (((9.0, 1.5, .16), (X1-4.55, -.02, 12.5)), ((9.0, 1.5, .16), (X1-4.55, -.02, -4.1)), ((.16, 1.5, 16.6), (X1-9.05, -.02, 4.2))): box(g, l, blech, r=.03)
    stulp = [box((.28, 1.9, b-a), (X1-.02, 0, (a+b)/2), MM('nickel'), r=.05) for a, b in ((-7, 1.06), (3.14, 8.05), (10.35, 15))]; sb = [box((.16, 1.9, b-a), (X1+.42, 0, (a+b)/2), MM('nickel'), r=.04) for a, b in ((-4, .98), (3.22, 8.0), (10.4, 14))]
    # cylinder behind the cam, core stub with key section
    cyl = strang([(-u, v) for u, v in umriss(.0)], .47, 2.2, MM('nickelschnitt'), .03, 'y'); steg = strang([(-u, v) for u, v in umriss(-.004) if v < -1.55], -.42, .5, MM('nickelschnitt'), .02, 'y'); sch = zyl(.26, .3, (0, -.46, -2.02), 'stahl', 'y'); 
    A = np.radians(np.linspace(112, 428, 60)); P = [(.80*math.cos(a), .80*math.sin(a)) for a in A]+[(.24, 1.38), (.19, 1.47), (.10, 1.5), (-.10, 1.5), (-.19, 1.47), (-.24, 1.38)]
    bart = strang(P, -.45, .45, mat('bart', '#ff9a3c', .3, .45, relief=.08, korn=9, lack=.4), .04, 'y'); kopf = zyl(.52, .98, (0, 0, 0), MM('goldschnitt'), 'y'); ks = strang([(-u, v*.98) for u, v in _kanalprofil(0)], -.515, .4, mat('gruen_schnitt', '#25c95a', .4, .3), .0, 'y'); G = gruppe([bart, kopf, ks])
    # contact: wall of the notch lies against the nose, computed from the turned outline
    zb = 1.12; Q = []; PP = P+P[:1]
    for (a, b), (c, d) in zip(PP, PP[1:]): Q += [(a+(c-a)*u, b+(d-b)*u) for u in np.linspace(0, 1, 40, endpoint=False)]
    Q = np.array(Q)
    def links(al): c, s_ = math.cos(al), math.sin(al); x = Q[:, 0]*c-Q[:, 1]*s_; z = Q[:, 0]*s_+Q[:, 1]*c; k = z > zb; return (x[k].min(), x[k].max()) if k.any() else (9, -9)
    al = np.radians(np.linspace(-80, 80, 641)); LR = [links(a) for a in al]; w0 = min(l for l, _ in LR)+2.0; fr = t.wort('Riegel'); fg = t.wort('gleitet'); fz = t.wort('zurück'); dreh_ = bahn([(1, -118), (fg+2, -43), (fz+6, 46), (t.N, 74)])
    def stand(a): return min(0., min([links(b)[0]-w0 for b in al if b <= a] or [0.]))
    B = {f: stand(math.radians(dreh_(f))) for f in range(1, t.N+1)}; w1 = max(l[1]-min(0, stand(a)) for a, l in zip(al[::8], LR[::8]) if l[1] > -9)+.05
    print('Riegelweg', B[t.N], 'Aussparung', w0, w1)
    R = [(-.55, zb), (w0, zb), (w0, zb+.44), (w1, zb+.44), (w1, zb), (X1+1.94, zb), (X1+2.0, zb+.06), (X1+2.0, 3.04), (X1+1.94, 3.1), (-.55, 3.1)]; rie = strang(R, -.68, .62, mat('riegel', '#c2cad4', .30, .6, relief=.22, korn=3, lack=.3), .035, 'y')
    nut = box((2.7, .5, .42), (3.0, -.75, 2.45), MM('nickel'), r=0); bohren(rie, nut); stift = zyl(.17, 1.5, (1.95+.0, 0, 2.45), 'messing', 'y')     # guide pin in a slot
    for f in range(1, t.N+1): G.rotation_euler = (0, -math.radians(dreh_(f)), 0); G.keyframe_insert('rotation_euler', frame=f); rie.location = (B[f], 0, 0); rie.keyframe_insert('location', frame=f)
    # latch with spring and follower
    F = [(-1.2, 8.75), (2.6, 8.75), (2.6, 8.15), (X1+1.0, 8.15), (X1+1.15, 8.3), (X1+1.15, 10.1), (X1+1.0, 10.25), (2.6, 10.25), (2.6, 9.65), (-1.2, 9.65)]; strang(F, -.6, .6, MM('nickel'), .04, 'y'); fe = feder(None, 2.3, 2.3, .62, .06, 7); fe.rotation_euler = (0, math.pi/2, 0); fe.location = (.25, 0, 9.2)
    nuss = zyl(.95, 1.2, (0, 0, 6.4), 'messing', 'y'); vk = box((.8, 3, .8), (0, 0, 6.4), MM('bohrung'), r=0); bohren(nuss, vk); box((.42, 1.1, 1.9), (-.62, .02, 7.65), 'messing', r=.06)
    for x, z in ((-3.1, 11.8), (4.5, 11.8), (-3.1, -3.4), (4.5, -3.4)): zyl(.22, 1.5, (x, 0, z), 'stahl', 'y')
    kamera([(1, (4.6, -31, 5.6), (3.05, 0, -.55)), (t.N, (2.6, -28.5, 4.6), (3.05, 0, -.45))], 62)       # nearly still, so that the way of the bolt is seen
def s11(t):                           # field of keys, rows flip up from the front to the back
    studio(s=16, mitte=(0, 6, 1), key=.8); f0 = t.wort('Zehntausende'); rng = random.Random(4)
    boden = box((400, 700, .2), (0, 250, -.1), mat('boden', '#5cb3e8', .85), r=0); V = []
    from mathutils import Matrix
    def steh(o): o.data.transform(Matrix.Translation((0, 0, 2.86)) @ Matrix.Rotation(-math.pi/2, 4, 'Y')); return o
    for i in range(12):
        while True:
            K = [rng.choice((.05, .10, .15, .20, .25, .30)) for _ in range(6)]
            if all(abs(a-b) <= .2 for a, b in zip(K, K[1:])) and len(set(K)) > 3: break
        o = steh(schluessel(K, 'silber', i % 3)); V.append(o.data); bpy.data.objects.remove(o)
    g = steh(schluessel(RICHTIG, 'gruen')); key(g, 'rotation_euler', [(1, (0, 0, .75)), (f0, (0, 0, -.05)), (t.N, (0, 0, .12))]); 
    for r_ in range(74):
        e = bpy.data.objects.new('reihe', None); bpy.context.scene.collection.objects.link(e); y = r_*2.5+(2.5 if r_ else 0); n = 12+int(r_*.5)
        for c in range(-n, n+1):
            if r_ == 0 and c == 0: continue
            o = bpy.data.objects.new('k', rng.choice(V)); bpy.context.scene.collection.objects.link(o); o.parent = e; o.location = (c*3.1+(1.55 if r_ % 2 else 0), rng.uniform(-.1, .1), 0); o.rotation_euler.z = rng.uniform(-.16, .16)
        e.location = (0, y if r_ else 0, .13); fa = 2+r_*8 if r_ < 4 else f0-7+(r_-4)*1.15 if r_ < 16 else f0+6.8+(r_-16)*.5
        key(e, 'rotation_euler', [(1, (-math.pi/2, 0, 0)), (max(2, fa), (-math.pi/2, 0, 0)), (max(2, fa)+9, (0, 0, 0))], 'federnd')
    kamera([(1, (1.6, -13.2, 8.8), (0, 0, 2.0)), (f0-3, (.8, -13.5, 10.0), (0, .6, 1.3)), (t.N-6, (0, -35, 45), (0, 9, 0), 42), (t.N, (0, -36, 47), (0, 9.3, 0), 42)], 60)
# ================================================================= door scenes (metres)
SCHLOSS = Vector((0, -.010, 1.05))
def tuer(nah=True):
    """door with round rosette, cylinder and lever handle; key axis +y at SCHLOSS. Returns (group of core, group of key) in studio units, scaled to metres"""
    weiss = mat('tuerlack', '#23808a', .36, lack=.3, relief=.05, korn=30); wand = mat('wand', '#e9c78c', .85, relief=.12, korn=90); zarg = mat('zargenlack', '#aebcc4', .35, lack=.2)
    bl = box((.90, .04, 2.05), (.38, .02, 1.02), weiss, r=.002); L = [box((.62, .03, h), (.38, -.004, z), weiss, r=0) for h, z in ((.92, 1.50), (.56, .52))]
    for h, z in ((.92, 1.50), (.56, .52)):
        if not nah: a = box((.62, .012, h), (.38, -.001, z), weiss, r=.005); b = box((.56, .02, h-.06), (.38, -.004, z), weiss, r=.004); bohren(a, b)
    for q in L: bpy.data.objects.remove(q)
    for x in (-.115, .875): box((.09, .06, 2.14), (x, .0, 1.07), zarg, r=.004)
    box((1.08, .06, .09), (.38, .0, 2.085), zarg, r=.004); box((3, .05, 3), (-1.66, .045, 1.5), wand, r=0); box((3, .05, 3), (2.42, .045, 1.5), wand, r=0); box((1.2, .05, 1.2), (.38, .045, 2.76), wand, r=0)
    g = gehaeuse(); g.data.materials[0] = MM('nickel'); k = kern_(); ro = rohr(2.75, .3, .8, (0, 0, 0), MM('nickel'), 'x'); ro.location = (.62, 0, -.80); bpy.context.view_layer.update(); ro = fest(ro); aus = strang(umriss(.03), -1, 2, MM('bohrung')); bohren(ro, aus); ro = glattkante(fest(ro)); weg(aus)
    dr = [dreh([(0, 0), (2.7, 0), (2.7, .55), (2.4, .8), (1.2, .85), (1.1, 1.0), (.95, 2.0), (0, 2.0)], MM('nickel'), 96, achse='x')]; dr[0].rotation_euler = (0, -math.pi/2, 0); dr[0].location = (1.0, 0, 7.2); dr.append(schlauch([(-1, 0, 7.2), (-3.6, 0, 7.2), (-4.7, -.5, 7.2), (-5.0, -2.0, 7.2), (-5.0, -6, 7.2), (-4.9, -11.5, 7.15)], .92, MM('nickel'), n=24))
    E = gruppe([g, k, ro]+dr); E.rotation_euler = (0, 0, math.pi/2); E.scale = (.01,)*3; E.location = SCHLOSS; bpy.context.view_layer.update(); return E, k
def stecke(o): o.rotation_euler = (0, 0, math.pi/2); o.scale = (.01,)*3; return o
def hand_am_schluessel():             # hand that holds the bow of the key at SCHLOSS
    import props_hand as ph; c = SCHLOSS+Vector((0, -.0275, 0)); before = set(bpy.data.objects)
    ph.hand({1: (c.x-.0115, c.y-.001, c.z+.001)}, (c.x+.040, c.y-.115, c.z+.016), (-.10, .98, -.12), (-.10, -.05, -1), side='R', curl={2: (0, 42, 72, 40), 3: (0, 50, 76, 40), 4: (0, 56, 76, 42), 5: (0, 60, 76, 42)}, who='mann', sleeve='#3b3634', wander=False)
    return [o for o in bpy.data.objects if o not in before and o.parent is None]
KAM1 = ((-.268, -.150, 1.118), (.004, -.040, 1.027)); L1 = 46; START = -.0305     # first picture = last picture: the tip is just entering the keyway
def s1(t, start=True):                # key slides in from the first picture on, turns a little, then three hard jerks against the pins
    licht_tuer(); E, k = tuer(); s = stecke(schluessel(FALSCH, 'schluesselstahl')); s.location = SCHLOSS; bpy.context.view_layer.update(); H = gruppe([s]+hand_am_schluessel(), SCHLOSS)
    b = t.wort('Schlüssel')+7; d = t.wort('drehst'); n = t.wort('nichts')
    for f in range(1, t.N+1): H.location = SCHLOSS+Vector((0, START*(1-min(1, (f-1)/(b-1)))**1.35+(.0004*math.sin(f*2.3) if f < b else 0), 0)); H.keyframe_insert('location', frame=f)
    R = [(1, 0), (d, 0), (d+4, 6), (d+7, 5), (d+10, 6.5), (d+16, 6), (n-3, 0)]; st = [n+1, n+8, n+15]         # RUCK: the three hits
    for f in st: R += [(f-2, -1), (f, 8), (f+1, 6.8), (f+3, -7), (f+4, -6)]
    R += [(st[-1]+8, 0), (t.N, 0)]
    key(H, 'rotation_euler', [(f, (0, math.radians(v), 0)) for f, v in R]); key(k, 'rotation_euler', [(f, (math.radians(v*.75), 0, 0)) for f, v in R])
    cam = kamera([(1, *KAM1), (d, (-.240, -.140, 1.106), (.004, -.036, 1.030)), (n, (-.222, -.132, 1.100), (.004, -.034, 1.032)), (t.N, (-.196, -.122, 1.092), (.003, -.030, 1.034))], L1, fstop=11)
    def stoss(f): return sum(math.exp(-(f-q)/1.7)*math.cos((f-q)*2.5)*v for h in st for q, v in ((h, 1), (h+3, -.7)) if f >= q)     # hit: cylinder shivers, camera gets a small knock
    z = E.location.copy()
    for f in range(1, t.N+1): u = stoss(f); E.rotation_euler = (math.radians(.35*u), math.radians(.9*u), math.pi/2); E.location = z+Vector((.0005*u, 0, .0003*u)); E.keyframe_insert('rotation_euler', frame=f); E.keyframe_insert('location', frame=f); cam.delta_location = (.0006*u, 0, .0016*u); cam.keyframe_insert('delta_location', frame=f)
def licht_tuer(): studio(s=.13, mitte=(0, -.03, 1.04), key=1.45, fuell=1.25)

def bund(n=7, m='bundstahl', seed=3):    # ring with keys, origin = top of the ring, hangs down; metres. Returns (group, [key empties])
    rng = random.Random(seed); R = .0155; bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=.0011, major_segments=64, minor_segments=10, location=(0, 0, -R), rotation=(0, math.pi/2, 0)); ring = bpy.context.object; ring.data.materials.append(MM('feder')); ring.data.polygons.foreach_set('use_smooth', [True]*len(ring.data.polygons)); E = []
    for i in range(n):
        K = [FALSCH, RICHTIG, (.15, .30, .20, .05, .10, .25), (.25, .05, .15, .30, .20, .10), (.10, .20, .30, .25, .05, .15)][i % 5]; k = schluessel(K, m, i % 3); k.data.transform(__import__('mathutils').Matrix.Translation((2.60, 0, 0))); k.scale = (.01,)*3; k.rotation_euler = (0, math.pi/2, 0); ph = (i-(n-1)/2)*.19; k.location = (0, 0, 0)
        e = gruppe([k], (0, 0, 0)); e.location = (0, R*math.sin(ph), -R-R*math.cos(ph)); e.rotation_euler = (0, math.radians((i-(n-1)/2)*15+rng.uniform(-3, 3)), math.radians(rng.uniform(-6, 6))); E.append(e)
    bpy.context.view_layer.update(); g = gruppe([ring]+E); g.scale = (1.15,)*3; return g, E
FINGER = dict(chest=(1, 0, 3), arm_R=dict(space='sh', at=(.020, -.330, .075), dir=(-.96, -.22, .16), palm=(-.10, .96, -.10), pole=(.8, .2, -1), curl=(8, 66, 72, 74), thumb=(18, 26, 30), thumb_in=30, joints=(.9, 1.2, .8), spread=0))
def haelt(h, g):                      # the ring hangs over the pointing finger and stays upright
    c = g.constraints.new('COPY_LOCATION'); c.target = h.rig; c.subtarget = 'finger2-2.R'; c.head_tail = .45; c.use_offset = True; g.location = (0, 0, .0105)
def hemd_zu():                        # skin below the shirt collar shows between shirt and sweater: give those faces the shirt cloth
    b = bpy.data.objects['karim_body']; c = bpy.data.objects['karim_shirtcollar']; b.data = b.data.copy(); b.data.materials.append(c.data.materials[0]); m = len(b.data.materials)-1
    from mathutils.kdtree import KDTree; V = [c.matrix_world @ v.co for v in c.data.vertices]; T = KDTree(len(V)); [T.insert(v, i) for i, v in enumerate(V)]; T.balance(); zm = sum(v.z for v in V)/len(V); ym = sum(v.y for v in V)/len(V); n = 0
    for f in b.data.polygons:
        q = b.matrix_world @ f.center; v, _, d = T.find(q)
        if d < .16 and q.z < zm+(.020 if q.y > ym-.012 else -.002): f.material_index = m; n += 1
    print('hemd_zu', n, 'faces')
def karim(t, x=.30, y=-.62, dr=0):
    import motion as Mo; from actors import eyes; h = mensch('karim', None, loc=(x, y), dreh=dr); Mo.idle(h, 0, t.N, seed=4); hemd_zu(); return h, eyes(h), Mo
def pendeln(h, Mo, E, N, stoss):
    """the keys hang down from the ring and swing out (6 cm long: 10 frames to and fro, weaker and weaker); at frame `stoss` the hand shakes them once"""
    m = (len(E)-1)/2; a = FINGER['arm_R']; mit = lambda dx, dz: dict(FINGER, arm_R=dict(a, at=(a['at'][0]+dx, a['at'][1], a['at'][2]+dz)))
    Mo.set_pose(h, 'haelt_hoch', 0, **FINGER); Mo.set_pose(h, 'haelt_hoch', stoss, blend=4, **mit(.006, .022)); Mo.set_pose(h, 'haelt_hoch', stoss+4, blend=4, **mit(0, .004))
    s = lambda f, f0, A, p, w: A*math.exp(-(f-f0)/15)*math.sin((f-f0)*w+p) if f >= f0 else 0.
    for i, k in enumerate(E): k.rotation_euler.z = math.radians((i-m)*13)          # side by side on the ring, every key turned a little differently
    for i, k in enumerate(E): w = .62*(1+.05*math.sin(i*2.1)); key(k, 'rotation_euler', [(f, math.radians((i-m)*5.4+s(f, 0, 11, .8+.35*i, w)+s(f, stoss+3, 12+2*math.sin(i*1.7), .25*i, w)-s(stoss+3, stoss+3, 12+2*math.sin(i*1.7), .25*i, w)*max(0, min(1, (f-stoss)/3))*(f < stoss+3)*-1)) for f in range(1, N+1)], 'linear', i=1)
def s2(t):                            # fits, but it is the wrong one
    studio(s=1.2, mitte=(.2, -.6, 1.4), key=.36, fuell=.55); tuer(False); h, e, Mo = karim(t); ff = t.wort('falsche'); g, E = bund(7); g.rotation_euler.z = math.radians(-8)
    pendeln(h, Mo, E, t.N, ff-3); haelt(h, g); gesichtslicht(e); Mo.emotion(h, 'besorgt', 0); Mo.look(h, (e[0]-.14, e[1]-.30, e[2]-.26), 0); Mo.emotion(h, 'genervt', ff-3, 1.55); Mo.look(h, (e[0]+.05, -4, e[2]), ff-2)
    s = stecke(schluessel(FALSCH, 'schluesselstahl')); s.location = SCHLOSS
    kamera([(1, (e[0]-.20, e[1]-1.45, e[2]-.04), (e[0]-.05, e[1], e[2]-.15)), (t.N, (e[0]-.10, e[1]-1.14, e[2]-.02), (e[0]-.06, e[1], e[2]-.14))], 58)
def sprung(cam, f, N, K, lens=52):       # hard cut inside the shot: camera jumps to K at frame f, small push until N
    z = cam.constraints[0].target; a, b = Vector(K[0]), Vector(K[1])
    for o, was, v0, v1 in ((cam, 'location', a+(a-b)*.10, a), (z, 'location', b, b), (cam.data, 'lens', lens, lens)):
        setattr(o, was, v0); o.keyframe_insert(was, frame=f); setattr(o, was, v1); o.keyframe_insert(was, frame=N)
        for c in kurven(o):
            if c.data_path == was:
                for q in c.keyframe_points: q.interpolation = 'CONSTANT' if abs(q.co.x-(f-1)) < .5 else 'SINE'
def s12(t):                           # shakes the bunch with full conviction, then the wrong one goes in; last picture = first picture
    studio(s=1.2, mitte=(.2, -.6, 1.4), key=.36, fuell=.55); tuer(); vor = set(bpy.data.objects); h, e, Mo = karim(t); fe = t.wort('erwischst'); fi = t.wort('zuerst'); g, E = bund(8); g.rotation_euler.z = math.radians(-8)
    pendeln(h, Mo, E, t.N, fe); haelt(h, g); gesichtslicht(e); Mo.emotion(h, 'misstrauisch', 0); Mo.look(h, (e[0]-.14, e[1]-.30, e[2]-.26), 0); Mo.emotion(h, 'schmunzelt', fe, 1.7); Mo.look(h, (e[0]+.05, -4, e[2]), fe+4)
    weg_ = [o for o in bpy.data.objects if o not in vor or o.type == 'LIGHT']; wl = bpy.context.scene.world.node_tree.nodes['Background'].inputs['Strength']; w0 = wl.default_value
    s = stecke(schluessel(FALSCH, 'schluesselstahl')); s.location = SCHLOSS; bpy.context.view_layer.update(); H = gruppe([s]+hand_am_schluessel(), SCHLOSS); key(H, 'location', [(1, SCHLOSS+Vector((.006, -.064, -.005))), (fi, SCHLOSS+Vector((.006, -.064, -.005))), (t.N, SCHLOSS+Vector((0, START-.0008, 0)))], 'linear')
    for o in H.children_recursive: o.hide_render = True; o.keyframe_insert('hide_render', frame=1); o.hide_render = False; o.keyframe_insert('hide_render', frame=fi)
    from common import area; m = Vector((0, -.03, 1.04)); q = .13            # door light of s1 from the cut on, Karim and his lights leave
    neu = [area(m+Vector((-2.2, -3., 3.2))*q, m, 2.2*q, 190*q*q*1.45, (1, .965, .91), 'key'), area(m+Vector((2.8, 1.8, 2.2))*q, m, 1.4*q, 150*q*q, (.86, .94, 1), 'rim')]
    for os_, an_ in ((weg_, 0), (neu, 1)):
        for o in os_: o.visible_camera = o.visible_camera if o in weg_ else False; h0 = o.hide_render; o.hide_render = bool(an_ or h0); o.keyframe_insert('hide_render', frame=1); o.hide_render = bool(not an_ or h0); o.keyframe_insert('hide_render', frame=fi)
    for f, v in ((1, w0), (fi-1, w0), (fi, w0/.55*1.25), (t.N, w0/.55*1.25)): wl.default_value = v; wl.keyframe_insert('default_value', frame=f)
    cam = kamera([(1, (e[0]-.20, e[1]-1.32, e[2]-.06), (e[0]-.05, e[1], e[2]-.19)), (fi-1, (e[0]-.12, e[1]-1.12, e[2]-.03), (e[0]-.04, e[1], e[2]-.16))], 58, hand=.2); sprung(cam, fi, t.N, KAM1, L1)
