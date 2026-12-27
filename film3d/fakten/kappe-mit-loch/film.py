"""Warum deine Kulikappe ein Loch hat. Anatomy: 1 unit = 1 cm, closed end of the cap points down into the airway. Coronal cut (front half taken away, camera at -y) except s3 (sagittal)."""
from kern import *
from kern import _mesh
import kern, math, random
import numpy as np
L_K = 4.8; R_LOCH = .165                                          # cap: length, radius of the hole
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x, float)-a)/(b-a), 0, 1))
def r_kappe(z): return .395+.095*np.clip(np.asarray(z, float)/L_K, 0, 1)+.028*ss(L_K-.42, L_K-.34, z)
# ================================================================= tools
def halb(obs, innen, y=0.):
    """bakes the objects with their front half (y < 0) removed; cut face gets material `innen`"""
    out = []; c = None
    for o in obs:
        for m in list(o.modifiers):
            if m.type == 'EDGE_SPLIT': o.modifiers.remove(m)
        c = schnitt(o, (0, y, 0), (0, -1, 0), innen); q = mesh(o); e = q.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(38); out.append(q)
    return out
def zug(weg, w, d, m, name='zug', n=28, potenz=3.2):
    """sweeps a rounded rectangle along a path in the xz plane: w = width in y, d = thickness, both one value per point"""
    import bpy; from scipy.interpolate import CubicSpline
    P = np.array(weg, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, s[-1], 90); C = CubicSpline(s, P)(u); T = CubicSpline(s, P)(u, 1); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([T[:, 1], -T[:, 0]], 1)
    W = np.interp(u, s, w); D = np.interp(u, s, d); e = .09; end = np.sqrt(np.clip(1-(1-np.clip(np.minimum(u, s[-1]-u)/e, 0, 1))**2, 1e-4, 1)); a = np.linspace(0, 2*math.pi, n, endpoint=False); c, z = np.cos(a), np.sin(a); f = lambda q: np.sign(q)*np.abs(q)**(2/potenz)
    V = [(C[i, 0]+N[i, 0]*f(c[k])*D[i]/2*end[i], f(z[k])*W[i]/2*end[i], C[i, 1]+N[i, 1]*f(c[k])*D[i]/2*end[i]) for i in range(len(u)) for k in range(n)]
    F = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(u)-1) for k in range(n)]+[tuple(range(n))[::-1], tuple((len(u)-1)*n+k for k in range(n))]
    import bmesh; o = _mesh(name, V, F, m); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o
def fkey(o, name, paare, art='weich'):
    """keys the value of shape key `name` of object o"""
    return key(o.data.shape_keys, f'key_blocks["{name}"].value', paare, art)
def fest(o):
    """writes loc / rot / scale into the mesh so that bump textures are not stretched"""
    import bpy; from mathutils import Matrix; bpy.context.view_layer.update(); o.data = o.data.copy(); o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4); return o
def geist(name, farbe, mitte=.12, rand=.9, rau=.15, leucht=0., schaerfe=.45):
    """x-ray look: see-through in the middle, dense at the outline (cheap, no refraction)"""
    import bpy; m = mat(name, farbe, rau, lack=.6, leucht=leucht); nt = m.node_tree
    if nt.nodes.get('geist'): return m
    p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); T = nt.nodes.new('ShaderNodeBsdfTransparent'); X = nt.nodes.new('ShaderNodeMixShader'); X.name = 'geist'; L = nt.nodes.new('ShaderNodeLayerWeight'); L.inputs['Blend'].default_value = schaerfe; R = nt.nodes.new('ShaderNodeMapRange')
    R.inputs['To Min'].default_value = mitte; R.inputs['To Max'].default_value = rand; nt.links.new(L.outputs['Facing'], R.inputs['Value']); nt.links.new(R.outputs[0], X.inputs[0]); nt.links.new(T.outputs[0], X.inputs[1]); nt.links.new(p.outputs[0], X.inputs[2]); nt.links.new(X.outputs[0], out.inputs[0]); return m
def perlen(P, r, m='luft', f0=1, sub=2):
    """beads with one position per frame: P[frame, bead] = (x, y, z, size)"""
    import bpy; q = kugel(r, (0, 0, 0), m, sub=sub); me = q.data; bpy.data.objects.remove(q); P = np.asarray(P); n = P.shape[0]; O = []
    from _facerig import put
    for k in range(P.shape[1]):
        o = bpy.data.objects.new(f'perle{k}', me); bpy.context.scene.collection.objects.link(o); O.append(o); f = np.arange(n)+f0
        for c in range(3): put(o, 'location', c, f, P[:, k, c]); put(o, 'scale', c, f, np.maximum(P[:, k, 3], 1e-4))
    return O
def bahn(mitte, radius, N, n, dauer, seed=1, f0=1, f1=None, flach=.75, wirbel=1.):
    """beads that follow a tube: mitte(u) = centre line, radius(u) = free radius, u = 0..1 in `dauer` frames; visible from the frame at which the front arrives"""
    g = np.random.default_rng(seed); u0 = (np.arange(n)+g.uniform(0, .8, n))/n; a0 = g.uniform(0, 2*np.pi, n); q = np.sqrt(g.uniform(.0, .95, n)); s = g.uniform(.65, 1.15, n); P = np.zeros((N, n, 4))
    for i in range(N):
        f = i+1-f0; u = (f/dauer+u0) % 1; an = (f/dauer+u0) >= 1 if f0 > 1 else np.ones(n, bool); C = mitte(u); R = radius(u)*q; a = a0+wirbel*2*u; P[i, :, :3] = C; P[i, :, 0] += R*np.cos(a); P[i, :, 1] += R*np.sin(a)*flach; P[i, :, 3] = s*np.clip(np.minimum(u, 1-u)/.05, 0, 1)*an*(1 if f1 is None else np.clip((f1-i)/6, 0, 1))
    return P
# ================================================================= pen cap and pen
def kappe(farbe='#1457d8', loch=True, schnittbild=False, innen='#7fb0ff'):
    """pen cap along z: closed end at z = 0, open rim at z = L_K, clip on the -x side. Returns a group"""
    m = mat('kappe'+farbe, farbe, .22, lack=.6); t = .085; Z = np.linspace(.13, L_K-.45, 14); Z = np.r_[Z, L_K-.42, L_K-.39, L_K-.36, L_K-.34, L_K-.05]; aus = [(float(r_kappe(0))-.115, 0)]+[(float(r_kappe(0))-.115+.115*math.sin(a), .115-.115*math.cos(a)) for a in np.linspace(.25, math.pi/2, 6)]+[(float(r_kappe(z)), z) for z in Z]+[(float(r_kappe(L_K))-.012, L_K-.012), (float(r_kappe(L_K))-.035, L_K)]
    ri = lambda z: float(.395+.095*z/L_K-t); inn = [(ri(L_K)+.012, L_K), (ri(L_K), L_K-.02)]+[(ri(z), z) for z in np.linspace(L_K-.5, .22, 8)]+[(ri(0)-.02, .15), (ri(0)-.07, .125)]
    prof = [(R_LOCH+.02, 0)]+aus+inn+[(R_LOCH+.015, .125), (R_LOCH, .11), (R_LOCH, .02)] if loch else [(0, 0)]+aus+inn+[(0, .125)]
    k = dreh(prof, m, 128, 'kappe', zu=loch)
    c = zug([(-.30, .16), (-.50, .15), (-.63, .30), (-.655, .62), (-.655, 1.6), (-.64, 2.6), (-.625, 3.3), (-.60, 3.62)], [.34, .34, .33, .31, .28, .25, .24, .26], [.15, .15, .14, .12, .105, .10, .11, .17], m, 'clip'); O = [k, c]
    if schnittbild: O = halb([k], mat('kappenschnitt'+innen, innen, .45))+halb([c], mat('kappenschnitt'+innen, innen, .45), .006)
    return gruppe(O, name='kappe')
# ================================================================= airway, coronal section
def halbrohr(z, ai, bi, ao, bo, mats=('schleimhaut', 'schnitt_wand', 'aussen'), nt=56, r=.035, name='rohr', tief=0.):
    """back half of a tube cut open at y = 0. ai(z, th), bi: inner half axes, ao, bo: outer; th = 0 at +x, pi/2 at the back, pi at -x. Rounded cut edges. Returns the object; form(ai2, ..) gives coordinates for shape keys"""
    z = np.asarray(z, float); th = np.linspace(0, math.pi, nt); q = np.linspace(0, math.pi/2, 5)
    def form(ai, bi, ao, bo):
        R = []
        for zz in z:
            ex = lambda f: np.broadcast_to(np.asarray(f(zz, th), float), th.shape)
            Ai, Bi, Ao, Bo = ex(ai), ex(bi), ex(ao), ex(bo); y = lambda B: tief+r+(B-r)*np.sin(th)
            I = np.stack([Ai*np.cos(th), y(Bi)], 1); O = np.stack([Ao*np.cos(th), y(Bo)], 1)
            li = np.stack([-Ai[-1]-r*(1-np.cos(q)), tief+r*(1-np.sin(q))], 1); lo = np.stack([-Ao[-1]+r*(1-np.sin(q)), tief+r*(1-np.cos(q))], 1); ri_ = np.stack([Ai[0]+r*(1-np.cos(q)), tief+r*(1-np.sin(q))], 1); ro = np.stack([Ao[0]-r*(1-np.sin(q)), tief+r*(1-np.cos(q))], 1)
            mid = lambda a, b: np.stack([a+(b-a)*np.linspace(0, 1, 6)[1:-1, None]][0:1], 0)[0]
            loop = np.concatenate([I, li[1:], mid(li[-1], lo[0]), lo, O[::-1][1:-1], ro[::-1], mid(ro[0], ri_[-1]), ri_[::-1][:-1]]); R.append(np.c_[loop, np.full(len(loop), zz)])
        return np.array(R)
    X = form(ai, bi, ao, bo); nz, nl, _ = X.shape; k = lambda i, j: i*nl+j % nl; F = [(k(i, j), k(i, j+1), k(i+1, j+1), k(i+1, j)) for i in range(nz-1) for j in range(nl)]+[tuple(range(nl))[::-1], tuple(k(nz-1, j) for j in range(nl))]
    o = _mesh(name, X.reshape(-1, 3), F, None); ms = [M(m) if isinstance(m, str) and m in FERTIG else m for m in mats]
    for m in ms: o.data.materials.append(m)
    n1 = nt+2; seg = np.array([0 if j < n1 or j >= nl-3 else (2 if nt+4+4+4 < j < nt+4+4+4+nt-1 else 1) for j in range(nl)]); o.data.polygons.foreach_set('material_index', [int(v) for v in np.tile(seg, nz-1)]+[1, 1]); return o, form
def neue_form(o, X, name):
    if not o.data.shape_keys: o.shape_key_add(name='Basis')
    k = o.shape_key_add(name=name, from_mix=False); k.slider_min = -2; k.slider_max = 3; k.data.foreach_set('co', np.asarray(X, 'f4').ravel()); k.value = 0; return k
WAND = lambda: mat('schnitt_wand', '#d9535b', .38, lack=.35, relief=.35, korn=9, fleck=.45, fleck_farbe='#c23f4b')
AUSSEN = lambda: mat('aussen', '#b8404a', .45, lack=.2, relief=.4, korn=7, fleck=.4)
INNEN = lambda: mat('innenwand', '#f0948f', .22, sss=.12, lack=.8, relief=.22, korn=7, fleck=.35, fleck_farbe='#e0706f')
def rippe(z, spange=.62): return .5+.5*np.cos(2*math.pi*np.asarray(z)/spange)
def luftroehre(z0=-3.2, z1=8.5, ai=None, spange=.62, breit=1.02, druesen=True, extra=None):
    """trachea with cut cartilage rings; ai(z, th) = inner half width. Rings bulge into the lumen at the sides, soft wall at the back"""
    ai = ai or (lambda z, th: .60); seite = lambda th: np.clip(np.abs(np.cos(th))*1.6-.35, 0, 1)
    f = lambda a: (lambda z, th: a(z, th)-.035*rippe(z, spange)*seite(th)+.012*np.sin(3.1*z+2*th)); aus = lambda z, th: breit+.02*np.sin(2.3*z)+.02*rippe(z, spange)
    Z = np.arange(z0, z1, .045); o, form = halbrohr(Z, f(ai), lambda z, th: .58+.012*np.sin(5*th+z*2), aus, lambda z, th: .92, (INNEN(), WAND(), AUSSEN())); R = []
    kn = mat('knorpelschnitt', '#e6f1f0', .2, lack=.8, fleck=.25, korn=14, fleck_farbe='#c3dbe0')
    for i in range(int(math.ceil((z0+.1)/spange)), int((z1-.1)/spange)+1):
        for s in (-1, 1): q = kugel(1, (s*(.835+.01*math.sin(i*2.1+s)), .012, i*spange+.015*math.sin(i*1.7+s)), kn, (.098+.008*math.sin(i*3+s), .045, .205+.012*math.sin(i*5+s)), 4, 'spange'); R.append(q)
    if druesen:
        dm = mat('druese', '#8f2f3a', .4, lack=.4, relief=.5, korn=5, fleck=.6, fleck_farbe='#c05a5e')
        for s in (-1, 1): q = fest(kugel(1, (s*1.45, .0, 2.3), dm, (.66, .8, 2.9), 5, 'druese')); R += halb([q], mat('druesenschnitt', '#9c3542', .35, lack=.5, relief=.6, korn=5, fleck=.9, fleck_farbe='#cf6a6c'), .06)
    return o, (lambda a: form(f(a), lambda z, th: .58+.012*np.sin(5*th+z*2), aus, lambda z, th: .92)), R
def eng(z, th, lock=.0):
    """lumen that hugs the cap (rim at z = L_K), swollen lips above and below the contact"""
    k = ss(1.4, 3.7, z)*(1-ss(L_K+.02, L_K+.5, z)); a = .60*(1-k)+(r_kappe(z)+.045)*k; a = a-.10*np.exp(-((z-L_K-.33)/.22)**2); clip = np.exp(-((math.pi-np.asarray(th))/.42)**2)*ss(-.2, .3, z)*(1-ss(3.5, 4.1, z)); return a*(1-clip)+np.maximum(a, .765)*clip
def weit(z, th): return .635+.10*np.exp(-((math.pi-np.asarray(th))/.42)**2)
# ----------------------------------------------------------------- larynx: conus, vocal folds, ventricle, vestibular folds
def stimme(z, th, auf=0.):
    """inner half width from the trachea up through the glottis (vocal folds at z = 7.6)"""
    a = np.interp(z, [6.2, 6.6, 7.0, 7.3, 7.5, 7.62, 7.70, 7.80, 7.95, 8.10, 8.25, 8.45, 8.65, 8.9, 9.4, 10.2, 11.5, 14], [.60, .585, .52, .42, .34, .315, .36, .62, .74, .70, .53, .47, .52, .66, .84, 1.0, 1.1, 1.15]); return np.maximum(a, auf)
def kehlkopf(z1=14.):
    """trachea with the larynx on top, cut in the coronal plane"""
    ai = lambda z, th: stimme(z, th) if z > 6.2 else .605
    o, form, R = luftroehre(z1=6.0, z0=-1.5, ai=ai, druesen=True)
    import bpy; bpy.data.objects.remove(o); spange = .62; seite = lambda th: np.clip(np.abs(np.cos(th))*1.6-.35, 0, 1); br = lambda z, th: np.interp(z, [5.2, 6.4, 7.6, 9.4, 11, 14], [1.02, 1.42, 1.78, 1.85, 1.75, 1.7])+.02*np.sin(2.3*z); rp = lambda z: .035*rippe(z)*(1-ss(5.6, 6.2, z))
    f = lambda a: (lambda z, th: a(z, th)-rp(z)*seite(th)+.010*np.sin(3.1*z+2*th)); tiefe = lambda z, th: .60+.25*ss(6.5, 10, z)+.012*np.sin(5*th+z*2); aus = lambda z, th: .95+.4*ss(6, 9, z); Z = np.arange(-1.5, z1, .04); o, form = halbrohr(Z, f(ai), tiefe, br, aus, (INNEN(), WAND(), AUSSEN())); kn = mat('knorpelschnitt'); bm = mat('stimmband', '#f6ddd2', .18, lack=.9, fleck=.2, korn=9, fleck_farbe='#eebfb4'); mu = mat('muskelschnitt', '#a8232f', .35, lack=.5, relief=.6, korn=11, fleck=.5)
    for s in (-1, 1):
        R += [kugel(1, (s*1.02, .012, 6.42), kn, (.17, .05, .40), 4, 'ringknorpel'), kugel(1, (s*1.47, .012, 8.45), kn, (.13, .05, 1.15), 5, 'schildknorpel'), kugel(1, (s*.86, .012, 7.32), mu, (.30, .035, .24), 4, 'stimmmuskel')]; R[-2].rotation_euler = (0, s*.10, 0); R[-1].rotation_euler = (0, s*.35, 0)
        b = schlauch([(s*.42, .06, 7.55), (s*.40, .5, 7.55), (s*.30, .78, 7.56)], .062, bm, name='band'); R.append(b); R[-1]['s'] = s
    return o, (lambda a: form(f(a), tiefe, br, aus)), R
# ----------------------------------------------------------------- lungs
def lunge(s, m, H=6.4, name='lunge'):
    """one lung, seen from the front (s = -1: viewer's left = the body's right lung with three lobes, s = 1: two lobes, notch for the heart). Origin = middle"""
    U = np.linspace(0, 2*math.pi, 220, endpoint=False); T = np.linspace(-math.pi/2+1e-3, math.pi/2-1e-3, 170); u, t = np.meshgrid(U, T); ct = np.cos(t)**.72; x = np.cos(u)*ct; y = np.sin(u)*ct; z = np.sign(np.sin(t))*np.abs(np.sin(t))**.9
    w = 1-.42*ss(-.1, 1.0, z); X = x*3.15*w*s*1.; lat = X*s; med = lat < 0; X = np.where(med, s*(-1.75*np.tanh(-lat/1.75*1.0)), X); Y = y*2.5*(1-.35*ss(0, 1, z)); Z = z*H; Z = np.where(z < 0, -H*.86*np.tanh(-Z/H*1.55)/np.tanh(1.55), Z); X = X-s*.55*ss(.2, 1, z)                                   # apex leans inwards
    unten = ss(-.55, -1.0, z); Z = Z+unten*1.5*np.clip(1-(lat/2.9)**2-(Y/2.7)**2, 0, 1)-unten*.7*np.clip(lat/2.75, 0, 1)
    if s > 0: X = X+s*1.25*np.exp(-((Z+2.6)/1.7)**2-((Y+1.8)/1.5)**2)*(lat < .8)*np.clip((.8-lat)/1.2, 0, 1)
    d1 = (Z-(-1.9+1.05*Y+(.25*lat)))/1.45; rille = .26*np.exp(-(d1/.13)**2)
    if s < 0: d2 = Z-(.55+.12*lat); rille = np.maximum(rille, .24*np.exp(-(d2/.13)**2)*ss(.0, .5, d1))
    n = np.sqrt((X/2.6)**2+(Y/2.4)**2+1e-6); X = X-rille*X/2.6/np.maximum(n, .3); Y = Y-rille*Y/2.4/np.maximum(n, .3); k = len(U)
    F = [(j*k+i, j*k+(i+1) % k, (j+1)*k+(i+1) % k, (j+1)*k+i) for j in range(len(T)-1) for i in range(k)]
    if s < 0: F = [q[::-1] for q in F]
    o = _mesh(name, np.stack([X, Y, Z], -1).reshape(-1, 3), F, m); return o
def welle(name, a='#f6c9c4', b='#089bff', weich=1.2, leucht=1.1):
    """material that turns from a to glowing b behind a front which runs along the attribute `weg`; key it with front(m, ..)"""
    m = mat(name, a, .25, lack=.6); nt = m.node_tree
    if nt.nodes.get('front'): return m
    p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); A = nt.nodes.new('ShaderNodeAttribute'); A.attribute_name = 'weg'; V = nt.nodes.new('ShaderNodeValue'); V.name = 'front'; V.outputs[0].default_value = -5; S = nt.nodes.new('ShaderNodeMath'); S.operation = 'SUBTRACT'; D = nt.nodes.new('ShaderNodeMath'); D.operation = 'DIVIDE'; D.use_clamp = True; D.inputs[1].default_value = weich; X = nt.nodes.new('ShaderNodeMix'); X.data_type = 'RGBA'; X.inputs[6].default_value = (*rgb(a), 1); X.inputs[7].default_value = (*rgb(b), 1); E = nt.nodes.new('ShaderNodeMath'); E.operation = 'MULTIPLY'; E.inputs[1].default_value = leucht
    L = nt.links.new; L(V.outputs[0], S.inputs[0]); L(A.outputs['Fac'], S.inputs[1]); L(S.outputs[0], D.inputs[0]); L(D.outputs[0], X.inputs[0]); L(X.outputs[2], p.inputs['Base Color']); p.inputs['Emission Color'].default_value = (*rgb(b), 1); L(D.outputs[0], E.inputs[0]); L(E.outputs[0], p.inputs['Emission Strength']); return m
def front(m, paare, art='linear'): return key(m.node_tree, 'nodes["front"].outputs[0].default_value', paare, art)
def bronchien(m, oben=(0, 0, -3.0), gabel=(0, 0, -7.0), r0=1.0, seed=4):
    """bronchial tree as one mesh with the attribute `weg` = distance from the start"""
    g = np.random.default_rng(seed); V = []; F = []; W = []; tips = []
    def rohr_(P, R, w0, n=12):
        P = np.array(P, float); d = np.linalg.norm(np.diff(P, axis=0), axis=1); s = np.r_[0, np.cumsum(d)]; T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; h = np.array([0, 1., .13]); o = sum(map(len, V)); vv = []
        for p, t, r in zip(P, T, R): a = np.cross(t, h); a /= np.linalg.norm(a); b = np.cross(t, a); vv += [p+r*(math.cos(q)*a+math.sin(q)*b) for q in np.linspace(0, 2*math.pi, n, endpoint=False)]
        V.append(np.array(vv)); W.extend(np.repeat(s+w0, n)); F.extend([(o+i*n+k, o+i*n+(k+1) % n, o+(i+1)*n+(k+1) % n, o+(i+1)*n+k) for i in range(len(P)-1) for k in range(n)]); return s[-1]+w0
    def bogen_(a, d0, b, k=9): a, b, d0 = map(np.array, (a, b, d0)); L = np.linalg.norm(b-a); u = np.linspace(0, 1, k)[:, None]; c = a+d0*L*.5; return (1-u)**2*a+2*u*(1-u)*c+u*u*b
    def ast(p, d, L, r, w, gen, C, H):
        q = p+d*L; e = lambda q: np.sum(((q-C)/H)**2)
        for _ in range(6):
            if e(q) < .80: break
            q = q+(C-q)*.14
        P = bogen_(p, d, q); w1 = rohr_(P, np.linspace(r, r*.76, 9)*(1+.05*np.sin(np.arange(9)*2.6)), w); dd = P[-1]-P[-2]; dd /= np.linalg.norm(dd)
        if gen == 0: tips.append((q, w1)); return
        ax = np.cross(dd, g.normal(size=3)); ax[1] *= .45; ax /= np.linalg.norm(ax)
        for v in (1, -1): a = math.radians(g.uniform(24, 42))*v; n = dd*math.cos(a)+np.cross(np.cross(dd, ax), dd)*0+ax*math.sin(a); ast(q, n/np.linalg.norm(n), L*g.uniform(.70, .86), r*.70, w1, gen-1, C, H)
    z = np.linspace(oben[2], gabel[2], 60); w = rohr_([(0, 0, q) for q in z], r0*(1+.045*np.cos(2*math.pi*z/.62)), 0, 40); G = np.array(gabel, float)
    for zi, r, lob in ((np.array([-1.75, 0, -9.0]), .66, [((-.35, 0, .93), 2.0, (-3.0, 0, -7.0), (1.35, .9, 2.5)), ((-.95, -.2, -.1), 1.7, (-4.6, -.2, -10.0), (1.45, .9, 1.35)), ((-.5, .1, -.86), 2.3, (-3.9, .1, -12.9), (1.9, .9, 1.75))]), (np.array([2.35, 0, -8.7]), .52, [((.30, 0, .95), 2.1, (3.2, 0, -7.2), (1.4, .9, 2.7)), ((.55, .1, -.83), 2.5, (4.3, .1, -12.2), (1.75, .9, 2.4))])):
        P = bogen_(G+(0, 0, .7), (zi-G)*.35/np.linalg.norm(zi-G)+(0, 0, -.35), zi, 26); s = np.linspace(0, 1, 26); w1 = rohr_(P, (r0*.92*(1-ss(0, .45, s))+r*ss(0, .45, s))*(1+.04*np.cos(2*math.pi*s*7)), w-.7, 28)
        for d, L, C, H in lob: d = np.array(d); ast(zi-.15*d, d/np.linalg.norm(d), L, r*.72, w1, 5, np.array(C), np.array(H))
    o = _mesh('bronchien', np.concatenate(V), F, m); a = o.data.attributes.new('weg', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.array(W, 'f4')); return o, tips
def blaeschen(tips, m, r=.15):
    """clusters of air sacs at the ends of the tree, one mesh"""
    import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1); v0 = np.array([v.co for v in b.verts]); f0 = [[v.index for v in f.verts] for f in b.faces]; b.free(); g = np.random.default_rng(2); V = []; F = []; W = []
    for q, w in tips:
        for _ in range(3): c = q+g.normal(size=3)*r*.8; k = len(V)*len(v0); V.append(v0*r*g.uniform(.7, 1.1)+c); F += [[i+k for i in f] for f in f0]; W += [w+.3]*len(v0)
    o = _mesh('blaeschen', np.concatenate(V), F, m); a = o.data.attributes.new('weg', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.array(W, 'f4')); return o
# ----------------------------------------------------------------- lungs cut open like the airway
def lungen(unten=-10.2, x=3.75):
    m = mat('pleura', '#ee8a92', .25, lack=.7, relief=.15, korn=3, fleck=.3); sch = mat('lungenschnitt', '#f7a3a6', .5, lack=.25, relief=.5, korn=7, fleck=.45, fleck_farbe='#e9808a'); O = []
    for s in (-1, 1): q = halb([lunge(s, m)], sch, .02)[0]; q.location = (s*x, 0, unten); O.append(q)
    return O
# ----------------------------------------------------------------- rigid bronchoscope with forceps
def bronchoskop():
    """steel tube (tip at z = 0) with light, forceps rod and two jaws. Returns (group, forceps group, jaw a, jaw b)"""
    st = mat('chirurgenstahl', '#dfe5ea', .28, metall=1.); T = dreh([(.245, .03), (.30, 0), (.315, .02), (.315, 16), (.245, 16)], st, 64, 'tubus'); ring = dreh([(.245, .02), (.285, -.012), (.285, .05), (.245, .05)], mat('lichtring', '#fff6d8', leucht=9.), 48, 'lichtring')
    marken = [dreh([(.3155, z), (.3185, z), (.3185, z+.05), (.3155, z+.05)], mat('marke', '#30363d', .5), 48, 'marke') for z in np.arange(1, 9, 1.)]
    stab = schlauch([(0, 0, 10), (0, 0, .4), (.02, 0, -.2), (.20, 0, -.75), (.32, 0, -1.02)], .075, st, name='stab'); ge = zyl(.125, .26, (.32, 0, -1.05), st, 'y', name='gelenk'); J = []
    for q in (-1, 1): b = zug([(0, .02), (q*.10, -.14), (q*.15, -.34), (q*.10, -.55), (q*.045, -.70)], [.20, .24, .27, .27, .20], [.12, .115, .10, .09, .085], st, 'backe'); b.location = (.32, 0, -1.05); J.append(b)
    Z = gruppe([stab, ge]+J, name='zange'); G = gruppe([T, ring]+marken+[Z], name='bronchoskop'); return G, Z, J
# ----------------------------------------------------------------- head of a child, cut in the middle (sagittal), face to the left
def glatt(P, n=140, zu=True):
    from scipy.interpolate import CubicSpline
    P = np.array(P, float); Q = np.r_[P, P[:1]] if zu else P; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1)**.6)]; return CubicSpline(s, Q, bc_type='periodic' if zu else 'natural')(np.linspace(0, s[-1], n, endpoint=not zu))
def platte(polys, m, vorn=-.03, hinten=.3, r=.04, name='platte'):
    """flat shape in the xz plane with rounded edges, from y = vorn to y = hinten; further polygons are holes"""
    import bpy; c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = (hinten-vorn)/2-r; c.bevel_depth = r; c.bevel_resolution = 3; c.offset = -r
    for P in polys: q = c.splines.new('POLY'); q.points.add(len(P)-1); q.points.foreach_set('co', np.c_[P, np.zeros(len(P)), np.ones(len(P))].ravel()); q.use_cyclic_u = True
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, (vorn+hinten)/2, 0); c.materials.append(M(m) if isinstance(m, str) else m); return o
LUFTWEG = [(-14.35, 48.15), (-13.6, 49.3), (-12.9, 50.8), (-11.4, 52.1), (-9.0, 52.4), (-6.6, 51.4), (-5.0, 50.6), (-3.9, 49.6), (-3.45, 48.0), (-3.4, 45.5), (-3.35, 43.0), (-3.45, 41.3), (-3.95, 40.3), (-4.22, 39.2), (-4.22, 38.0), (-4.12, 36.5), (-3.92, 34.0), (-3.72, 31.5), (-3.45, 28.0), (-3.2, 25), (-4.45, 25), (-4.7, 28.0), (-5.0, 31.5), (-5.2, 34.0), (-5.42, 36.5), (-5.60, 38.0), (-5.66, 39.2), (-5.68, 40.3), (-5.72, 41.2), (-5.62, 42.4), (-5.30, 44.0), (-5.45, 45.6), (-6.3, 47.0), (-7.6, 47.75), (-9.6, 47.8), (-11.4, 47.2), (-12.35, 46.3), (-12.5, 46.6), (-11.9, 47.6), (-10.0, 48.35), (-7.6, 48.45), (-6.0, 47.95), (-5.2, 47.2), (-4.95, 47.5), (-5.6, 48.6), (-7.2, 49.2), (-10.0, 49.25), (-12.2, 48.9), (-13.4, 48.2)]
def kinderkopf():
    import bpy, bmesh, human as H; b = H.read_pack('base.pack'); V = b['positions'].reshape(-1, 3).astype('f8').copy(); H.macro_shape(V, gender=.5, age=.30, muscle=.45, weight=.5, height=.5, proportions=.6, child=True); B = H.to_bl(V)[:13380]*100; P = np.stack([B[:, 1], B[:, 0], B[:, 2]], 1)
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in P]
    for f in b['faceVerts'].astype(int).reshape(-1, 4):
        if P[f, 2].max() < 24 or P[f, 1].max() < -1e-3 or np.abs(P[f, 1]).max() > 11.5: continue
        try: bm.faces.new([vs[i] for i in f][::-1])
        except ValueError: pass
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, .04, 0), plane_no=(0, -1, 0), clear_outer=True, dist=1e-4); K = {}
    for e in bm.edges:
        if e.is_boundary and all(abs(v.co.y-.04) < 1e-3 for v in e.verts):
            a, c = e.verts; K.setdefault(a, []).append(c); K.setdefault(c, []).append(a)
    a = max(K, key=lambda v: v.co.z); prof = [a]; vor = None; cur = min(K[a], key=lambda v: v.co.x); ende = [a, cur]                                                           # walk both ways from the crown
    def lauf(cur, vor):
        L = [cur]
        while True:
            n = [v for v in K[cur] if v is not vor and v not in L]
            if not n: return L
            vor, cur = cur, (n[0] if len(n) == 1 else min(n, key=lambda v: v.co.z)); L.append(cur)
    links = lauf(cur, a); rechts = lauf(max(K[a], key=lambda v: v.co.x), a); pr = np.array([(v.co.x, v.co.z) for v in links[::-1]+[a]+rechts]); bm.verts.ensure_lookup_table(); me = bpy.data.meshes.new('kopf'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); haut = mat('kinderhaut', '#f0bd9f', .45, sss=.15, sss_r=.3, relief=.05, korn=8); me.materials.append(haut); o = bpy.data.objects.new('kopf', me); bpy.context.scene.collection.objects.link(o); q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2
    return pr
def innen_offen(pr, d):
    """profile moved inwards by d"""
    n = np.gradient(pr, axis=0); n = np.stack([-n[:, 1], n[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]+1e-9; c = np.array([-4, 50]); s = np.sign(((c-pr)*n).sum(1).mean()) or 1; return pr+n*d*s
def kopfschnitt():
    """half head with everything that lies in the middle plane"""
    pr = kinderkopf(); pr = glatt(pr, 420, False); pr = np.r_[pr, [(pr[-1, 0], 24.2), (pr[0, 0], 24.2)]] if pr[-1, 1] > 24.2 else pr; n = len(pr); LW = glatt(LUFTWEG, 260); rosa = INNEN(); fl = mat('halsfleisch', '#c9464f', .4, lack=.3, relief=.4, korn=3.5, fleck=.55, fleck_farbe='#a93340'); fett = mat('unterhaut', '#f6cf8a', .4, lack=.3, relief=.2, korn=6); kn = mat('schnittknochen', '#f3e8cf', .45, relief=.3, korn=8, fleck=.25, fleck_farbe='#dcc49a'); knr = mat('knorpelschnitt', '#e6f1f0', .2, lack=.8, fleck=.25, korn=14, fleck_farbe='#c3dbe0')
    off = lambda d: innen_offen(pr, d); platte([pr, LW], mat('kinderhaut'), .0, .85, .05, 'haut'); k = off(.22); platte([k, glatt(LUFTWEG, 260)], fett, -.02, .4, .03, 'unterhaut'); k = off(.55); platte([k, LW], fl, -.04, .4, .03, 'fleisch')
    hint = platte([off(.1)], rosa, .84, 1.0, .02, 'rueckwand')
    # skull, brain
    i = np.nonzero(pr[:, 1] > 50.6)[0]; i = i[(pr[i, 0] > -14.5)]; A = off(.62)[i]; I = off(1.12)[i]; basis = glatt([(-12.6, 53.0), (-10.4, 53.35), (-8.0, 53.0), (-6.6, 52.0), (-5.4, 51.8), (-4.2, 50.3), (-3.0, 48.9)], 40, False)
    platte([np.r_[A, I[::-1]]], kn, -.07, .4, .04, 'schaedel'); d = np.gradient(basis, axis=0); d = np.stack([-d[:, 1], d[:, 0]], 1); d /= np.linalg.norm(d, axis=1)[:, None]; platte([np.r_[basis+d*.2, (basis-d*.2)[::-1]]], kn, -.07, .4, .04, 'basis')
    g = off(1.3)[i]; oben = g[(g[:, 1] > 53.2)]; hirn = glatt(np.r_[oben[::7], [(2.6, 53.1), (.2, 53.0), (-1.6, 53.6), (-3.6, 53.3), (-6.0, 53.2), (-8.4, 53.9), (-11.0, 54.1)]], 200); hm = mat('hirnschnitt', '#efb0ae', .35, lack=.5, relief=.35, korn=2.2, fleck=.3, fleck_farbe='#e08d90'); platte([hirn], hm, -.09, .4, .10, 'hirn')
    rng = np.random.default_rng(5); fu = mat('furche', '#c4606b', .4, lack=.4); C = np.array([-4.6, 55.8])
    for k in range(0, 200, 7):
        p0 = hirn[k]; v = C-p0; L = np.linalg.norm(v)
        if L < 3.2: continue
        v = v/L; q = np.array([-v[1], v[0]]); l = rng.uniform(1.2, 2.6); schlauch([(p0+v*l*u+q*.22*math.sin(u*5+k))[[0, 0, 1]]*[1, 0, 1]+[0, -.085, 0] for u in (0, .33, .66, 1)], .05, fu, [1, 1, .8, .3], 'furche')
    balken = glatt([(-8.0, 54.9), (-7.4, 56.2), (-5.0, 57.0), (-2.4, 56.4), (-1.3, 55.2)], 30, False); schlauch([(x, -.08, z) for x, z in balken[::5]], .24, mat('balken', '#fbe6dc', .35, lack=.4), name='balken')
    platte([glatt([(-1.0, 52.2), (.4, 52.9), (2.2, 52.7), (3.1, 51.6), (2.3, 50.5), (.6, 50.2), (-.7, 50.9)], 60)], mat('kleinhirn', '#e79a9c', .35, lack=.5, relief=.9, korn=4), -.09, .4, .1, 'kleinhirn')
    mark = glatt([(-3.6, 53.0), (-3.4, 51.4), (-2.3, 49.8), (-1.4, 48.2), (-1.0, 45), (-.95, 41), (-.9, 36), (-.6, 30), (-.2, 24.4), (.3, 24.4), (-.1, 30), (-.45, 36), (-.45, 41), (-.4, 45), (-.6, 48.2), (-1.0, 50.2), (-1.7, 52.2)], 120); platte([mark], mat('mark', '#fbe3b4', .35, lack=.5), -.07, .4, .05, 'rueckenmark')
    for j in range(16):     # vertebrae with discs and spinous processes
        z = 47.6-1.42*j; x = np.interp(z, [25, 32, 40, 48], [-1.75, -2.05, -2.15, -2.35]); h = .52; w = .62; W_ = glatt([(x-w, z-h), (x-w*.92, z), (x-w, z+h), (x, z+h*.9), (x+w, z+h), (x+w*.92, z), (x+w, z-h), (x, z-h*.9)], 50); platte([W_], kn, -.07, .4, .06, 'wirbel')
        platte([glatt([(x-.55, z-.62), (x-.55, z-.80), (x+.55, z-.80), (x+.55, z-.62)], 30)], knr, -.05, .4, .03, 'scheibe')
        sx = np.interp(z, [25, 32, 40, 48], [.75, .4, .15, .1]); le = np.interp(z, [25, 34, 40, 48], [1.9, 1.3, .7, .75]); platte([glatt([(sx, z+.28), (sx+le*.6, z+.10), (sx+le, z-.30), (sx+le*.9, z-.50), (sx+le*.4, z-.36), (sx, z-.22)], 40)], kn, -.07, .4, .05, 'dorn')
    # jaw, teeth, palate, tongue
    platte([glatt([(-12.75, 44.9), (-12.0, 45.3), (-11.6, 44.6), (-11.5, 43.6), (-12.0, 43.0), (-12.6, 43.4)], 50)], kn, -.08, .4, .05, 'unterkiefer'); platte([glatt([(-13.0, 48.55), (-11, 48.95), (-7.2, 49.02), (-7.1, 48.72), (-11, 48.55), (-12.4, 47.6), (-12.85, 47.7)], 60)], kn, -.08, .4, .05, 'gaumen'); za = mat('zahn', '#ffffff', .1, lack=.9)
    platte([glatt([(-12.95, 47.7), (-12.98, 46.7), (-12.75, 46.15), (-12.55, 46.7), (-12.45, 47.6)], 40)], za, -.10, .5, .05, 'zahn'); platte([glatt([(-12.62, 45.1), (-12.68, 45.9), (-12.48, 46.3), (-12.25, 45.9), (-12.1, 45.2)], 40)], za, -.10, .5, .05, 'zahn')
    zu = mat('zunge', '#e2636c', .3, sss=.0, lack=.6, relief=.45, korn=5, fleck=.4); platte([glatt([(-12.1, 45.9), (-11.2, 46.95), (-9.5, 47.55), (-7.7, 47.5), (-6.45, 46.8), (-5.75, 45.5), (-5.6, 44.0), (-5.95, 42.7), (-6.6, 42.4), (-8.5, 43.1), (-10.9, 43.9), (-11.6, 45.0)], 90)], zu, -.09, .7, .10, 'zunge'); platte([glatt([(-7.1, 42.1), (-6.5, 42.2), (-6.35, 41.8), (-6.9, 41.65)], 30)], kn, -.08, .4, .04, 'zungenbein')
    # larynx, windpipe, gullet
    platte([glatt([(-5.78, 40.9), (-5.62, 41.9), (-5.25, 42.9), (-4.92, 43.7), (-4.86, 43.55), (-5.10, 42.6), (-5.40, 41.6), (-5.55, 40.8)], 50)], mat('kehldeckel', '#f9d9c4', .25, lack=.8), -.06, .75, .035, 'kehldeckel')
    platte([glatt([(-6.05, 41.1), (-5.88, 41.0), (-5.86, 39.2), (-6.10, 38.6), (-6.32, 39.4), (-6.25, 40.6)], 40)], knr, -.09, .4, .05, 'schildknorpel'); platte([glatt([(-6.0, 38.2), (-5.80, 38.2), (-5.72, 37.6), (-5.92, 37.6)], 30)], knr, -.09, .4, .04, 'ringknorpel'); platte([glatt([(-4.02, 39.6), (-3.82, 39.4), (-3.78, 38.0), (-3.92, 37.7), (-4.05, 38.4)], 40)], knr, -.09, .4, .04, 'ringplatte')
    for z in np.arange(36.9, 25, -.62): x = np.interp(z, [25, 28, 31.5, 34, 36.5, 38], [-4.45, -4.7, -5.0, -5.2, -5.42, -5.6]); kugel(1, (x-.24, -.03, z), knr, (.12, .07, .20), 4, 'spange')
    for z, m, r in ((39.05, mat('stimmband', '#fff0e6', .18, lack=.9), .10), (39.85, INNEN(), .15)): schlauch([(-5.7, .80, z), (-4.95, .62, z+.03), (-4.2, .80, z)], r, m, name='falte')
    sp = glatt([(-3.55, 40.6), (-3.62, 38), (-3.55, 36), (-3.4, 33), (-3.15, 29), (-2.95, 24.4)], 40, False); schlauch([(x, -.02, z) for x, z in sp[::4]], .20, mat('speiseroehre', '#d9777b', .35, lack=.5), name='speiseroehre'); schlauch([(x, -.20, z) for x, z in sp[::4]], .035, mat('spalt', '#7c1f2b', .5), name='spalt')
    return pr
def kopfweg(z):
    """centre line of throat and windpipe"""
    return np.interp(z, [25, 28, 31.5, 34, 36.5, 38, 39.2, 40.6, 42, 43.5, 46, 49], [-3.83, -4.08, -4.36, -4.56, -4.77, -4.90, -4.92, -4.85, -4.62, -4.36, -4.30, -4.35])
# ----------------------------------------------------------------- a litre of air
def liter(k=9.6):
    """clear cube with an animated blue filling: returns (group, filling); filling origin at the bottom"""
    import bpy; h = box((k, k, k), (0, 0, k/2), geist('wuerfelhuelle', '#ffffff', .10, .55, .05), .25, 'huelle'); e = k/2-.12; R = [box((k, .22, .22), (0, a*e, c), None, 0) for a in (-1, 1) for c in (.12, k-.12)]+[box((.22, k, .22), (a*e, 0, c), None, 0) for a in (-1, 1) for c in (.12, k-.12)]+[box((.22, .22, k), (a*e, c*e, k/2), None, 0) for a in (-1, 1) for c in (-1, 1)]
    for r in R: r.data.materials.append(mat('kante', '#ffffff', .15, lack=.5))
    q = k-.55; f = box((q, q, q), (0, 0, q/2), geist('literluft', '#0a8df0', .82, 1., .3, .12), .3, 'fuellung'); import bpy; f.data.transform(__import__('mathutils').Matrix.Translation((0, 0, q/2))); f.location = (0, 0, .27); return gruppe([h, f]+R, name='liter'), f
def schrift(text, gr, loc, m, dreh=(math.pi/2, 0, 0)):
    import bpy; c = bpy.data.curves.new('schrift', 'FONT'); c.body = text; c.size = gr; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .01; o = bpy.data.objects.new('schrift', c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = dreh; c.materials.append(m); return o
def pruefstand(t, f8):
    """clear tube with the cap in it and a flow meter whose ball climbs to eight litres per minute at frame f8"""
    glas = geist('klarrohr', '#dff3ff', .015, .75, .03); al = M('stahl_matt'); dk = mat('schwarzmatt', '#22262b', .4, lack=.2); rt = mat('kugelrot', '#ff3b22', .2, lack=.7)
    box((9.2, 6, .8), (0, 0, .4), mat('sockel', '#f2f4f6', .3, lack=.4), .2); O = rohr(.74, .62, 7.4, (1.9, 0, 4.7), glas)
    for z in (1.0, 8.3): dreh([(.60, z), (.98, z), (1.02, z+.08), (1.02, z+.42), (.98, z+.5), (.60, z+.5)], al, 64, loc=(1.9, 0, 0))
    K = kappe(); K.location = (1.9, 0, 2.3); dreh([(.505, 6.75), (.62, 6.72), (.62, 7.05), (.505, 7.02)], mat('dichtring', '#16181b', .5), 64, 'dichtring', (1.9, 0, 0))
    dreh([(.42, 1.2), (.52, 1.2), (.72, 8.2), (.62, 8.2)], glas, 64, 'messrohr', (-2.2, 0, 0)); [zyl(.80, .55, (-2.2, 0, z), al) for z in (1.1, 8.35)]; box((2.5, .16, 7.6), (-2.2, .95, 4.75), mat('skalenplatte', '#ffffff', .4), .06)
    zh = lambda l: 1.75+l*.58
    for l in range(0, 11): box((.62 if l % 2 == 0 else .36, .03, .055), (-3.05+(.0 if l % 2 == 0 else -.13), .86, zh(l)), dk, 0)
    for l in (2, 4, 6, 8, 10): schrift(str(l), .52, (-1.28, .85, zh(l)), dk if l != 8 else rt)
    schrift('l/min', .40, (-1.40, .85, zh(0)), dk); b = kugel(.36, (-2.2, 0, zh(0)), rt, sub=4); key(b, 'location', [(1, (-2.2, 0, zh(1.5))), (f8, (-2.2, 0, zh(8.35))), (f8+7, (-2.2, 0, zh(7.8))), (f8+13, (-2.2, 0, zh(8)))]); wackeln(b, 'location', .035, 3, 2)
    schlauch([(1.9, 0, 8.7), (1.9, 0, 9.3), (1.2, .4, 10.0), (0, 1.5, 10.1), (-1.6, .5, 10.0), (-2.2, 0, 9.4), (-2.2, 0, 8.5)], .30, geist('schlauchmat', '#bfe9ff', .35, .95), name='verbindung') if False else None
    def m(u): z = 9.6-8.2*u; return np.stack([1.9+0*u, 0*u, z], -1)
    def r(u): z = 9.6-8.2*u-2.3; return np.interp(z, [-1.2, -.3, .3, 1.0, 4.8, 5.4], [.40, .085, .085, .26, .32, .45])
    perlen(bahn(m, r, t.N, 120, 22), .085)

# ----------------------------------------------------------------- pen (cm, cap end at the origin, tip towards +z) and Jonas
def kuli(mit_kappe=True):
    """clear hexagonal ballpoint pen, cap posted on its back end. Returns (group in metres, cap group)"""
    klar = geist('sechskant', '#eef8ff', .30, .95, .12); tinte = mat('mine', '#1746c8', .25, lack=.5); a = np.linspace(0, 2*math.pi, 6, endpoint=False); V = [(.40*math.cos(q), .40*math.sin(q), z) for z in (.9, 13.0) for q in a]; F = [(i, (i+1) % 6, 6+(i+1) % 6, 6+i) for i in range(6)]+[tuple(range(6))[::-1], tuple(range(6, 12))]
    S = fase(_mesh('schaft', V, F, klar, False), .05, 2); O = [S, zyl(.15, 11.4, (0, 0, 7.3), tinte), dreh([(.36, 13.0), (.37, 13.05), (.20, 14.4), (.13, 14.5), (.13, 13.0)], M('messing')), dreh([(.0, 13.4), (.11, 13.4), (.11, 14.9), (.05, 15.35), (0, 15.4)], M('stahl')), dreh([(0, .55), (.30, .55), (.37, .62), (.37, 1.3), (0, 1.3)], mat('stopfen', '#1457d8', .25, lack=.5))]
    K = kappe(); g = gruppe(O+[K], name='kuli'); g.scale = (.01,)*3; return g, K
import motion as Mo, _poses
_poses.EMO['kau_zu'] = _poses._e(puller=.10, up=.20, inn=.25, pa=.35, op=.065, _keep=.05); _poses.EMO['kau_auf'] = _poses._e(puller=.06, up=.26, inn=.30, pa=.40, op=.23, _keep=.05)
_poses.EMO['kau_lacht'] = _poses._e(puller=.55, ur=.42, dr=.15, el=.12, op=.09, pa=.3, slit=.42, clo=.05, nel=.08, inn=.12, _blink=.8); _poses.EMO['saugt'] = _poses._e(up=.55, inn=.4, wide=.35, op=.11, pu=.45, pa=.2, _keep=0, _brow=.1); _poses.EMO['ertappt'] = _poses._e(up=(.95, .95), inn=(.7, .7), down=(-.6, -.6), wide=(1.0, 1.0), pa=.32, op=.07, _keep=0, _brow=.1, _blink=.5); _poses.EMO['schock'] = _poses._e(up=(.95, .95), inn=(.9, .9), down=(-.7, -.7), wide=(1.25, 1.25), op=.30, pa=.3, el=.1, _keep=0, _brow=.1, _blink=.4)
_poses.GRIPS['kuli'] = dict(at=(-.019, .050, .028), up=(1, 0, .12), front=(0, 1, 0), **_poses._h((50, 58, 64, 70), (16, 20, 20), 0, (1., .8, .5)))
_poses.GRIPS['klein'] = dict(_poses.GRIPS['klein'], up=(1, 0, .12))          # pen along the fingers, between the tips of thumb and index finger
ACHSE = np.array([.66, .58, .48])/np.linalg.norm([.66, .58, .48])                    # from the hand to the mouth
def arm_mund(at): f = ACHSE; return dict(space='head', at=tuple(at), dir=(-f[0], f[1], f[2]), palm=(-.35, .55, .75), pole=(.55, .15, -1), **{k: v for k, v in _poses.GRIPS['kuli'].items() if k in ('curl', 'thumb', 'thumb_in', 'joints', 'spread')})
def mund(h):
    """world point between the lips at the current frame"""
    pb = h.rig.pose.bones; mw = h.rig.matrix_world; return np.array((mw @ pb['oris05'].tail+mw @ pb['oris01'].tail)/2)
def jonas(t, seed=2, blinzeln=True):
    """Jonas chews on the cap: pen in the right hand, cap end between the teeth. Returns (human, pen, cap)"""
    import bpy, motion as Mo; h = mensch('jonas', 'drinnen'); g, K = kuli(); a = gruppe([], name='halter'); g.parent = a; g.location = (0, 0, .105); g.rotation_euler = (math.pi, 0, math.radians(75)); Mo.idle(h, 0, t.N, seed=seed, amount=.7, blinks=blinzeln); at = np.array([.09, -.21, -.16]); Mo.emotion(h, 'kau_zu', 0); Mo.set_pose(h, 'steht', 0, arm_R=arm_mund(at)); Mo.attach(h, a, 'R', 'klein', fingers='neu')
    for _ in range(4):
        bpy.context.scene.frame_set(1); bpy.context.view_layer.update(); m = mund(h)+np.array([-.007, .009, .000]); e = m-np.array(g.matrix_world.translation); print('MUND', np.round(m, 3), 'Fehler mm', np.round(e*1000, 1), flush=True)
        if np.linalg.norm(e) < .0015: break
        at = at+np.array([-e[0], e[1], e[2]])*.95; Mo.clear(h, 'pose'); Mo.set_pose(h, 'steht', 0, arm_R=arm_mund(at))
    h.arm_kau = arm_mund(at); return h, g, K, a
# ================================================================= shots
def kappe_sitzt(K): K.location = (0, .05, 0); return K
def kauen(h, g, fr, zu='kau_zu'):
    """bites at the frames `fr`: jaw drops, hand and pen dip, teeth close again"""
    R = [(1, (math.pi, 0, math.radians(75)))]; at = np.array(h.arm_kau['at'])
    for f in fr:
        Mo.emotion(h, 'kau_auf', f, blend=3); Mo.emotion(h, zu, f+4, blend=3); Mo.set_pose(h, 'steht', f, blend=4, arm_R=arm_mund(at-[0, 0, .007])); Mo.set_pose(h, 'steht', f+4, blend=4, arm_R=h.arm_kau); R += [(f, R[0][1]), (f+4, (math.pi+math.radians(6), 0, math.radians(75))), (f+8, R[0][1])]
    key(g, 'rotation_euler', R)
def gesicht(h):
    from actors import eyes; e = eyes(h); gesichtslicht(e, 1.); return e
def s1(t):          # thinks and chews
    studio(s=1.2, mitte=(0, 0, 1.5)); h, g, K, a = jonas(t); e = gesicht(h); k = t.wort('kaust')
    Mo.look(h, (e[0]+.9, -2.2, e[2]+.75), 0, head=.35)
    kauen(h, g, (1, 11, 21, k, k+10, t.wort('Kulikappe')+1, t.wort('Kulikappe')+11))
    kamera([(1, (-.14, e[1]-.86, e[2]-.05), (e[0]-.035, e[1], e[2]-.09)), (t.N, (-.10, e[1]-.62, e[2]-.08), (e[0]-.035, e[1], e[2]-.075))], 62)
def s2(t):          # laughs, breathes in, the cap is gone
    import bpy; studio(s=1.2, mitte=(0, 0, 1.5)); h, g, K, a = jonas(t, 2, False); e = gesicht(h); l, hol, w = t.wort('lachen'), t.wort('holen'), t.wort('weg'); m = mund(h)
    Mo.look(h, (e[0]+.15, -3, e[2]), 0, head=.4); Mo.emotion(h, 'schmunzelt', 0); Mo.emotion(h, 'kau_lacht', l-2, blend=5); Mo.emotion(h, 'saugt', t.wort('Luft'), blend=5); Mo.emotion(h, 'schock', w+2, blend=4)
    arm = dict(space='sh', at=(-.108, -.300, .150), dir=(-.62, -.10, .78), palm=(-.10, .98, .10), pole=(.55, .30, -1), **{k: v for k, v in _poses.GRIPS['kuli'].items() if k in ('curl', 'thumb', 'thumb_in', 'joints', 'spread')})
    bpy.context.scene.frame_set(1); bpy.context.view_layer.update(); q = K.matrix_world; ax = np.array(q.to_quaternion() @ __import__('mathutils').Vector((0, 0, 1))); weg_ = np.array(h.arm_kau['at'])+.055*np.array([-ax[0], ax[1], ax[2]])          # the pen first leaves the cap lengthwise, then the hand sinks
    print('ACHSE', np.round(ax, 2)); Mo.set_pose(h, 'steht', hol+4, blend=4, arm_R=arm_mund(weg_)); Mo.set_pose(h, 'steht', hol+8, blend=9, arm_R=arm); Mo.look(h, (e[0]-.13, e[1]-.33, e[2]+.03), w+1, head=.5); Mo.look(h, (0, e[1]-.9, e[2]+.01), w+12, head=.6)
    K2 = kappe(); bpy.context.scene.frame_set(hol+3); bpy.context.view_layer.update(); W = K.matrix_world.copy(); K2.matrix_world = W; v = W.to_quaternion() @ __import__('mathutils').Vector((0, 0, -1)); p0 = W.translation.copy(); f = hol+4
    for q, i in ((K, 0), (K2, 1)): 
        for c in q.children: key(c, 'hide_render', [(1, bool(i)), (f-1, bool(i)), (f, not i)]+([(w+1, True)] if i else []), 'ruck')
    key(K2, 'location', [(f, p0), (w-1, p0+v*.016), (w+1, p0+v*.045)], 'rein'); key(K2, 'scale', [(f, (.01,)*3), (w-1, (.0095,)*3), (w+1, (.004,)*3)])
    z = np.array(m)
    lu = t.wort('Luft'); st = mat('luftstrich', '#a8ecff', leucht=.9, alpha=.62)
    for i, (x, y, c, v) in enumerate(((.17, -.13, -.05, 0), (.13, -.20, .035, 3), (.15, -.10, .085, 5), (.10, -.22, -.075, 2), (.19, -.05, .01, 7), (.12, -.16, .0, 9), (.16, -.18, .06, 1), (.18, -.09, -.02, 4), (.09, -.26, -.03, 6), (.14, -.24, -.055, 8), (.17, -.16, .02, 3), (.13, -.12, .06, 9))):
        q = schlauch([z+(x, y, c), z+(x*.62, y*.75, c*.62+.012*math.sin(i*2)), z+(x*.28, y*.5, c*.2-.006*math.sin(i)), z+(.010, -.013, -.006), z+(.006, .03, -.004)], .0013, st, [.1, .7, 1, .8, .5], 'luftstrich')
        for d, dn in (('data.bevel_factor_end', 0), ('data.bevel_factor_start', 6)): key(q, d, [(lu+v-2+dn, .0), (lu+v+7+dn, 1.)], 'linear')
        for hv in ((1, True), (lu+v-2, False), (lu+v+13, True)): key(q, 'hide_render', [hv], 'ruck')
    kamera([(1, (-.10, e[1]-.72, e[2]-.07), (e[0]-.035, e[1], e[2]-.085)), (hol, (-.08, e[1]-.80, e[2]-.05), (e[0]-.03, e[1], e[2]-.085)), (w+3, (-.05, e[1]-.95, e[2]-.03), (e[0]-.04, e[1], e[2]-.07)), (t.N, (-.05, e[1]-.88, e[2]-.03), (e[0]-.04, e[1], e[2]-.07))], 62)
def s3(t):          # the cap slides past the open epiglottis into the windpipe
    studio(s=11, mitte=(-4, 0, 46), dreh=60); kopfschnitt(); K = kappe(); f = t.wort('rutschen'); w = t.wort('Kindern'); F = [(1, 42.9), (w, 42.7), (w+12, 41.8), (f-6, 41.0), (f-1, 40.6), (f+5, 35.0), (f+9, 32.2), (f+11, 32.4), (t.N, 32.3)]
    P = []
    for i, z in F: a, b = kopfweg(z+.3), kopfweg(z+L_K-.3); P.append((i, a, z, math.atan2(b-a, L_K-.6)))
    key(K, 'location', [(i, (x, .02, z)) for i, x, z, _ in P]); key(K, 'rotation_euler', [(i, (0, q, 0)) for i, _, _, q in P])
    kamera([(1, (-9.5, -58, 51), (-5.6, 0, 48.6)), (w+8, (-6.5, -36, 47), (-5.6, 0, 45.2)), (f, (-5.3, -23, 41.5), (-4.8, 0, 40.0)), (t.N, (-5.2, -20, 37), (-4.6, 0, 35.2))], 62)
def s4(t):          # the cap jams like a cork
    studio(s=2.6, mitte=(0, 0, 2.6), dreh=60); o, form, _ = luftroehre(ai=weit); neue_form(o, form(eng), 'eng'); K = kappe(); a, b = t.wort('steckt'), t.wort('Korken')
    fkey(o, 'eng', [(1, .0), (a-1, .1), (a+4, 1.25), (a+8, .92), (a+12, 1), (b, 1), (b+3, 1.12), (b+6, .97), (b+9, 1.08), (b+13, 1)]); key(K, 'location', [(1, (0, .05, 1.9)), (a, (0, .05, .05)), (a+2, (0, .05, -.10)), (a+5, (0, .05, .03)), (a+9, (0, .05, 0)), (b, (0, .05, 0)), (b+2, (0, .05, -.10)), (b+5, (0, .05, .05)), (b+8, (0, .05, -.05)), (b+12, (0, .05, 0))])
    kamera([(1, (3.0, -11.6, 6.0), (0, 0, 2.9)), (a+3, (1.6, -11.4, 4.8), (0, 0, 2.5)), (t.N, (-3.0, -9.6, 4.6), (0, 0, 2.7))], 62)
def staubecken(N, n=500, r=.092, vor=38, kaum=31, seed=3):
    """beads of air pour into a cap without a hole, pile up and swirl (small position based simulation)"""
    g = np.random.default_rng(seed); ri = lambda z: np.interp(z, [0, L_K, L_K+.35, L_K+1.0], [.31, .40, .44, .52]); X = np.zeros((n, 3)); V = np.zeros((n, 3)); X[:, 0] = g.uniform(-.28, .28, n); X[:, 1] = g.uniform(-.02, .3, n); X[:, 2] = np.sort(g.uniform(0, 1, n))*25+4.0; S = g.uniform(.75, 1.1, n); P = np.zeros((N, n, 4))
    for f in range(-vor, N):
        w = .10+.10*math.exp(-((f-kaum-4)/7)**2); Q = X.copy(); V[:, 2] += -.05; V += g.normal(size=(n, 3))*w*np.clip((5.2-X[:, 2])/2, 0, 1)[:, None]*[.8, .5, .9]; X += V
        for _ in range(8):
            D = X[:, None]-X[None]; d = np.linalg.norm(D, axis=2)+np.eye(n)*9; R = r*(S[:, None]+S[None]); o = np.clip(R-d, 0, None); q = (D/d[..., None]*o[..., None]*.42).sum(1); X += np.clip(q, -.09, .09)
            rr = ri(X[:, 2])-r*S; h = np.hypot(X[:, 0], X[:, 1]); k = np.where(h > rr, rr/np.maximum(h, 1e-6), 1); X[:, :2] *= k[:, None]; X[:, 1] = np.maximum(X[:, 1], -.03); u = X[:, 2] < .16+r*S; X[u, 2] = (.16+r*S)[u]
        V = np.clip(X-Q, -.42, .30)*.86
        if f >= 0: P[f, :, :3] = X; P[f, :, 3] = S
    return P
def s5(t):          # no hole: the air is stuck in the cap
    studio(s=2.6, mitte=(0, 0, 2.6), dreh=60); o, form, _ = luftroehre(ai=eng); K = kappe_sitzt(kappe('#8d959e', False, True, '#d3dae0')); f = t.wort('kaum'); perlen(staubecken(t.N, kaum=f), .092)
    for q in (-1, 1): r = kugel(1, (q*.548, -.03, L_K-.16), mat('glut', '#ff0d05', .4, leucht=.75), (.085, .06, .26), 4, 'glut'); key(r, 'scale', [(1, (0, 0, 0)), (f-1, (0, 0, 0))]+[(f+4+i*6, tuple(np.array((.085, .06, .26))*(1.25 if i % 2 == 0 else .85))) for i in range(5)])
    kamera([(1, (1.6, -11.6, 5.4), (0, 0, 3.4)), (f, (.6, -10.6, 4.4), (0, 0, 2.9)), (t.N, (-.8, -9.4, 4.0), (0, 0, 2.65))], 62)
def s6(t):          # the hole
    import bpy; studio(s=2.2); K = kappe(); K.location = (0, 0, -L_K/2); e = gruppe([K], name='dreh'); f = t.wort('Loch'); o = t.wort('oben')
    key(e, 'rotation_euler', [(1, (math.radians(-12), math.radians(-24), math.radians(-60))), (o, (math.radians(-50), math.radians(-14), math.radians(-25))), (f-2, (math.radians(-90), 0, 0))])
    d = bpy.data.lights.new('innen', 'POINT'); d.shadow_soft_size = .1; d.color = (.75, .93, 1); q = bpy.data.objects.new('innen', d); bpy.context.scene.collection.objects.link(q); q.parent = K; q.location = (0, 0, 1.0); key(d, 'energy', [(1, 5), (f-4, 10), (f, 260)])
    R = dreh([(R_LOCH+.012, -.012), (R_LOCH+.045, -.012), (R_LOCH+.045, .01), (R_LOCH+.012, .01)], mat('lochrand', '#bfeeff', leucht=3.), 64, 'lochrand'); R.parent = K; key(R, 'scale', [(1, (0, 0, 0)), (f-4, (0, 0, 0)), (f+2, (1.10, 1.10, 1)), (f+6, (1, 1, 1))])
    g = np.random.default_rng(1); n = 60; P = np.zeros((t.N, n, 4)); u0 = (np.arange(n)+g.uniform(0, .8, n))/n; w = g.uniform(0, 2*np.pi, n); q = g.uniform(.12, .75, n)
    for i in range(t.N): x = np.clip((i+1-(f-5))/11., 0, 9); u = (x-u0) % 1; an = (x >= u0); y = 1.2-6.2*u; v = np.clip((-y-2.45)/2.6, 0, None); P[i] = np.stack([(.05+v*q)*np.cos(w), y, (.05+v*q)*np.sin(w), g.uniform(1, 1)*(.6+.5*q)*an*np.clip((1-u)/.1, 0, 1)*np.clip(u/.05, 0, 1)], 1)
    perlen(P, .042, sub=4)
    kamera([(1, (.6, -9.6, 1), (0, 0, 0)), (o, (.4, -8.6, .6), (0, 0, 0)), (t.N, (0, -4.9, 0), (0, 0, -.06))], 62)
def s7(t):          # air goes through the hole down into the lungs
    studio(s=9, mitte=(0, 0, -5), dreh=60); luftroehre(ai=eng, z0=-3.2); kappe_sitzt(kappe(schnittbild=True)); f, l = t.wort('Luft'), t.wort('Lunge')
    m = welle('bronchien', '#fbe3da'); o, tips = bronchien(m); bl = blaeschen(tips, m); front(m, [(1, -1), (f+2, .5), (l+3, 13.), (t.N, 24)])
    def mitte(u): z = 9.5-13.2*u; return np.stack([0*u, .05+0*u, z], -1)
    def rad(u): z = 9.5-13.2*u; return np.interp(z, [-3.6, -1.2, -.25, .3, 1.0, 4.8, 5.4, 9.5], [.42, .34, .085, .085, .26, .32, .40, .46])
    perlen(bahn(mitte, rad, t.N, 230, 30), .082); L = lungen()
    for q in L: key(q, 'scale', [(1, (1, 1, 1)), (l-3, (.97, .97, .97)), (t.N, (1.08, 1.08, 1.06))])
    kamera([(1, (.8, -9.5, 2.2), (0, 0, 1.6)), (f-3, (.4, -10.5, .4), (0, 0, -.4)), (l+2, (-1.5, -44, -5), (0, 0, -7.4)), (t.N, (-2, -46, -5), (0, 0, -7.6))], 62)
def s8(t):          # eight litres per minute
    studio(s=16, mitte=(0, 0, 14), dreh=30); f, g, e = t.wort('mindestens'), t.wort('acht'), t.wort('durchpassen')-3; pruefstand(t, t.wort('Norm')+10); a = 10.4; i = 0
    for z, xs in ((0, (-1, 1)), (1, (-1, 0, 1)), (2, (-1, 0, 1))):
        for x in xs: G, q = liter(); G.location = (x*a, 0, z*a); ff = f+4+i*(e-f)/7; i += 1; key(q, 'scale', [(1, (.98, .98, .001)), (ff, (.98, .98, .001)), (ff+7, (1, 1, 1))], 'federnd'); key(G, 'scale', [(1, (1, 1, 1)), (ff+2, (1, 1, 1)), (ff+6, (1.05, 1.05, 1.05)), (ff+11, (1, 1, 1)), (max(ff+12, e+9+2*x+2*z), (1, 1, 1)), (max(ff+15, e+13+2*x+2*z), (1.06, 1.06, 1.06)), (max(ff+19, e+18+2*x+2*z), (1, 1, 1))])
    for z in (1, 2): box((32.2, 10.2, .34), (0, 0, z*a-.36), geist('regal', '#ffffff', .5, .9), .1)
    kamera([(1, (3.5, -23, 7.5), (-.3, 0, 4.0)), (t.wort('müssen'), (2.0, -21, 6.5), (-.3, 0, 4.2)), (g+8, (-9, -108, 24), (0, 0, 8.4)), (t.N, (-30, -97, 24), (.6, 0, 8.2))], 62)
def s9(t):          # a sitting adult breathes about as much
    studio(s=.75, mitte=(.1, 0, 1.0), dreh=40); import actors, cast, bpy; h = cast.build_body('jonas'); h.spec = dict(h.spec, pose=actors.sit_pose('jonas')); actors._fit_seat(h); cast.pose_member(h); q = mesh(h.body); [bpy.data.objects.remove(o) for o in list(h.col.objects) if o.type in ('MESH', 'CURVES') and o is not q]; q.data.materials.clear(); q.data.materials.append(geist('glasmensch', '#bfe6ff', .14, .97, .1))
    f = t.wort('atmet'); m = welle('bronchien', '#fbe3da'); o, tips = bronchien(m); bl = blaeschen(tips, m); front(m, [(1, -1), (f+5, -1), (f+22, 13), (t.N, 22)]); L = []; pl = mat('lunge9', '#f07f8a', .3, lack=.6, relief=.12, korn=3, fleck=.25)
    for s in (-1, 1): r = halb([lunge(s, pl)], mat('lungenschnitt', '#f7a3a6', .5, lack=.25, relief=.5, korn=7, fleck=.45, fleck_farbe='#e9808a'), .02)[0]; r.location = (s*3.85, 0, -10.2); L.append(r); key(r, 'scale', [(1, (1, 1, 1)), (f, (1, 1, 1)), (f+24, (1.13, 1.1, 1.12)), (t.N, (1.13, 1.1, 1.12))])
    dom = lambda x: 1.7*np.exp(-((x-3.9)/2.5)**2)+1.9*np.exp(-((x+3.9)/2.5)**2)
    zw = flaeche(lambda u, v: ((13.0*u-6.5)*(1-.3*v*v), 4.2*v, -15.75+float(dom(13.0*u-6.5))-3.0*abs(2*u-1)**6-2.2*v*v), 90, 24, mat('zwerchfell', '#c96a62', .4, lack=.5, relief=.4, korn=3), 'zwerchfell'); e = zw.modifiers.new('d', 'SOLIDIFY'); e.thickness = .42; key(zw, 'scale', [(1, (1, 1, 1)), (f, (1, 1, 1)), (f+24, (1.04, 1, 1.07)), (t.N, (1.04, 1, 1.07))])
    luft = rohr(1.0, .9, 7, (0, 0, .4), m); G = gruppe([o, bl, zw, luft]+L, name='brust'); G.scale = (.0200,)*3; G.location = (0, -.015, 1.115)
    x0 = .33; i = 0; W = []
    for z in range(4):
        for x in range(2): g, fu = liter(); g.scale = (.0098,)*3; g.location = (x0+x*.102, .06, .74+z*.102); ff = f+(7-i)*3.6; key(fu, 'scale', [(1, (1, 1, 1)), (ff, (1, 1, 1)), (ff+8, (.98, .98, .001))]); n0 = 2+(7-i)*2.4; key(g, 'scale', [(1, (.0098,)*3), (n0, (.0098,)*3), (n0+4, (.0108,)*3), (n0+9, (.0098,)*3)]); W.append((x0+x*.102, .06, .74+z*.102, ff)); i += 1
    box((.24, .2, .74), (x0+.051, .06, .365), mat('podest', '#eef3f7', .4, lack=.3), .015); box((.44, .40, .06), (0, .0, .40), mat('hocker', '#e9b872', .45, lack=.3), .025)
    e = actors.eyes(h); mu = (e[0], e[1]-.02, e[2]-.072); n = (e[0], e[1]-.035, e[2]-.045)
    for k, (x, y, z, ff) in enumerate(W): strom([(x, y-.05, z+.05), (x-.10, y-.20, z+.12), ((x+mu[0])/2-.02, e[1]-.16, (z+mu[2])/2+.10), (mu[0]+.04, e[1]-.10, mu[2]+.01), mu if k % 3 else n], 16, .0065, 'luft', ff, ff+26, 24, .014, seed=k, einmal=False)
    kamera([(1, (.80, -1.18, 1.06), (.375, 0, .88)), (f-10, (.70, -1.22, 1.04), (.365, 0, .885)), (f+5, (.40, -2.45, 1.20), (.12, 0, .96)), (t.N, (.20, -2.24, 1.16), (.125, 0, .975))], 62)
def s10(t):         # rigid tube and forceps take the cap out
    studio(s=4, mitte=(0, 0, 6), dreh=60); o, form, R = kehlkopf(); K = kappe_sitzt(kappe()); z, p, k, x = t.wort('Zeit'), t.wort('muss'), t.wort('Kappe'), t.wort('raus')
    neue_form(o, form(lambda z, th: stimme(z, th, .50) if z > 6.2 else .605), 'auf'); neue_form(o, form(lambda z, th: stimme(z, th, .68) if z > 4.4 else .605), 'weit'); fkey(o, 'auf', [(1, .0), (6, 0), (18, 1), (k, 1), (k+5, 0)]); fkey(o, 'weit', [(k, 0), (k+5, 1), (x+4, 1), (t.N, .3)])
    for b in R:
        if b.name.startswith('band'): sg = b['s']; key(b, 'location', [(6, (0, 0, 0)), (18, (sg*.17, 0, 0)), (k, (sg*.17, 0, 0)), (k+5, (sg*.33, 0, 0))])
    G, Z, J = bronchoskop(); G.location = (.12, .06, 12); hub = [(k-1, 0.), (k+3, .15), (x+4, 6.5), (t.N, 11.)]
    key(G, 'location', [(1, (.10, .06, 10.0)), (z+4, (.14, .06, 6.75)), (k-1, (.14, .06, 6.75))]+[(f, (.14, .06, 6.75+h)) for f, h in hub[1:]]); key(K, 'location', [(1, (0, .05, 0))]+[(f, (0, .05, h)) for f, h in hub])
    key(Z, 'location', [(1, (0, 0, 1.6)), (z+4, (0, 0, 1.6)), (p-3, (0, 0, -.62)), (t.N, (0, 0, -.62))])
    for q, j in zip((-1, 1), J): key(j, 'rotation_euler', [(1, (0, 0, 0)), (z+10, (0, 0, 0)), (z+22, (0, -q*.30, 0)), (p-1, (0, -q*.30, 0)), (p+3, (0, q*.02, 0))])
    import bpy; d = bpy.data.lights.new('spitze', 'SPOT'); d.energy = 260; d.spot_size = 1.5; d.shadow_soft_size = .15; d.color = (1, .95, .8); q = bpy.data.objects.new('spitze', d); bpy.context.scene.collection.objects.link(q); q.parent = G; q.location = (0, -.1, -.1)
    kamera([(1, (2.5, -13.5, 10.5), (0, 0, 8.4)), (p-14, (1.6, -9.0, 7.0), (.1, 0, 5.4)), (k, (1.2, -7.2, 6.6), (.1, 0, 5.1)), (t.N, (-.6, -12.5, 9.6), (0, 0, 8.4))], 62)
def s11(t):         # caught, and chews on
    studio(s=1.2, mitte=(0, 0, 1.5)); h, g, K, a = jonas(t, 2, False); e = gesicht(h); d, k, w = t.wort('du'), t.wort('Kaust'), t.wort('wieder'); C = (-.10, e[1]-.70, e[2]-.07)
    Mo.look(h, (e[0]+.9, -2.2, e[2]+.75), 0, head=.35); Mo.look(h, C, d, head=.75, blend=4); Mo.emotion(h, 'kau_auf', 0); Mo.emotion(h, 'kau_zu', 2, blend=3); Mo.emotion(h, 'ertappt', d+1, blend=3); Mo.emotion(h, 'schmunzelt', w-5, blend=5)
    Mo.set_pose(h, 'steht', w-2, blend=6, arm_R=h.arm_kau, clav=(0, -11, -3), head=(-1, 8, 0)); Mo.set_pose(h, 'steht', w+11, blend=7, arm_R=h.arm_kau); Mo.look(h, (e[0]+.9, -2.2, e[2]+.75), w+15, head=.35, blend=5)
    for f in (k, k+8, w+9, w+17): Mo.emotion(h, 'kau_auf', f, blend=3); Mo.emotion(h, 'kau_zu' if f != k+8 else 'schmunzelt', f+4, blend=3)
    kamera([(1, (-.10, e[1]-.66, e[2]-.08), (e[0]-.035, e[1], e[2]-.075)), (t.N, (-.14, e[1]-.86, e[2]-.05), (e[0]-.035, e[1], e[2]-.09))], 62)
