"""Was passiert, wenn das Aufzugseil reisst? Models first (ropes, cabin, governor, safety gear, Otis platform), then one function per shot. Units: metres (governor: 1 = wheel radius)."""
from kern import *
import kern, math, random
from math import sin, cos, pi, exp, radians as rad
import numpy as np
UNSCHAERFE = .4
A_ = np.array
# ================================================================= helpers
def st(x, a, b): q = min(1, max(0, (x-a)/(b-a))) if b != a else float(x >= a); return q*q*(3-2*q)
def fahrt(N, fn, lens=60, fstop=None, scharf=None):
    """camera with one key per frame: fn(f) -> (position, target[, lens])"""
    import bpy; w = fn(1); c = kamera([(1, w[0], w[1], w[2] if len(w) > 2 else lens)], lens, fstop, scharf, hand=0); z = bpy.data.objects['ziel']; d = c.data
    for f in range(0, N+2):
        w = fn(f); c.location = w[0]; z.location = w[1]; d.lens = w[2] if len(w) > 2 else lens
        c.keyframe_insert('location', frame=f); z.keyframe_insert('location', frame=f); d.keyframe_insert('lens', frame=f)
    for o in (c, z, d):
        for k in kurven(o):
            for q in k.keyframe_points: q.interpolation = 'LINEAR'
    return c
def hand(f, s=1.): return A_([sin(f*.071+1)+.5*sin(f*.17), 0, sin(f*.059+2)+.5*sin(f*.143+1)])*.004*s
def stoss(f, f0, a=.02, d=5., w=1.9): return a*exp(-(f-f0)/d)*sin((f-f0)*w) if f >= f0 else 0.
def bahn(o, was, fn, N, i=-1, f0=0): return key(o, was, [(f, fn(f)) for f in range(f0, N+2)], 'linear', i)
def morph(o, st_):
    """st_ = [(frame, vertices)]: linear blend through these shapes (first = the mesh itself)"""
    o.shape_key_add(name='basis', from_mix=False)
    for i, (f, V) in enumerate(st_):
        if i == 0: continue
        k = o.shape_key_add(name=f'k{i}', from_mix=False); k.data.foreach_set('co', np.asarray(V, 'f4').ravel()); k.slider_max = 1
        for g, v in [(st_[i-1][0], 0), (f, 1)]+([(st_[i+1][0], 0)] if i+1 < len(st_) else []): k.value = v; k.keyframe_insert('value', frame=g)
    sk = o.data.shape_keys
    if sk.animation_data:
        for c in kurven(sk):
            for q in c.keyframe_points: q.interpolation = 'LINEAR'
    return o
def netz(o, w=32):
    import bpy; o = mesh(o); o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons)); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = rad(w); return o
def platte(umrisse, y0, y1, m, kante=.004, name='platte', seg=2):
    """flat part in the picture plane (x, z) from y0 to y1 with rounded edges; first outline = outside, others = holes"""
    import bpy; c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(1e-5, (y1-y0)/2-kante); c.bevel_depth = kante; c.bevel_resolution = seg; c.offset = -kante
    for U in umrisse:
        s = c.splines.new('POLY'); s.points.add(len(U)-1); s.use_cyclic_u = True; s.use_smooth = False
        for p, (x, z) in zip(s.points, U): p.co = (x, z, 0, 1)
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (pi/2, 0, 0); o.location = (0, (y0+y1)/2, 0); c.materials.append(M(m) if isinstance(m, str) else m); return netz(o)
def kreis(r, x=0, z=0, n=72, a0=0, a1=2*pi, zu=True): return [(x+r*sin(a), z+r*cos(a)) for a in np.linspace(a0, a1, n, endpoint=not zu)]
def rund(P, r, n=5):
    """polygon with rounded corners"""
    Q = []; P = [A_(p, float) for p in P]
    for i, p in enumerate(P):
        a, b = P[i-1]-p, P[(i+1) % len(P)]-p; la, lb = np.linalg.norm(a), np.linalg.norm(b); k = min(r, la*.45, lb*.45); a, b = p+a/la*k, p+b/lb*k
        Q += [tuple((1-u)**2*a+2*u*(1-u)*p+u*u*b) for u in np.linspace(0, 1, n)]
    return Q
def rechteck(x0, x1, z0, z1, r=.01): return rund([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], r)
def schraube(p, r=.012, achse='y', m='stahl', h=None):
    """hexagon head with washer, looking to -y (or up for achse z)"""
    h = h or r*.8; a = zyl(r*1.45, r*.25, (0, 0, r*.12), m, n=32); b = zyl(r, h, (0, 0, h/2+r*.2), m, n=6); c = zyl(r*.55, r*.3, (0, 0, h+r*.3), m, n=20); g = gruppe([a, b, c]); g.location = p
    g.rotation_euler = {'y': (pi/2, 0, .3), 'z': (0, 0, .3), 'x': (0, -pi/2, .3), '-x': (0, pi/2, .3)}[achse]; return g
def text(s, gr, loc, m, rot=(pi/2, 0, 0), tief=.002, schrift='Montserrat-800.ttf'):
    import bpy; c = bpy.data.curves.new('text', 'FONT'); c.body = s; c.size = gr; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = tief; c.font = bpy.data.fonts.load(ROOT+'/assets/fonts/'+schrift, check_existing=True); o = bpy.data.objects.new('text', c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; c.materials.append(M(m) if isinstance(m, str) else m); return o
def feder(p0, p1, r, d, w, m='stahl', name='feder', roh=False):
    """coil spring from p0 to p1; roh=True returns only the points"""
    p0, p1 = A_(p0, float), A_(p1, float); T = p1-p0; L = np.linalg.norm(T); T /= L; N = np.cross(T, [0, 1, 0.01]); N /= np.linalg.norm(N); B = np.cross(T, N); n = int(w*14)
    P = A_([p0+T*L*(.04+.92*i/n)+r*(N*cos(2*pi*w*i/n)+B*sin(2*pi*w*i/n)) for i in range(n+1)]); return P if roh else rohrnetz(P, d, m, 8, name)
def rahmen(P):
    """parallel frames along points"""
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.zeros_like(P); q = A_([1., 0, 0]) if abs(T[0][0]) < .8 else A_([0, 1., 0])
    for i, t in enumerate(T): q = q-t*(q@t); q = q/np.linalg.norm(q); N[i] = q
    return T, N, np.cross(T, N)
def rohr_v(P, r, n):
    T, N, B = rahmen(P); a = np.linspace(0, 2*pi, n, endpoint=False); r = np.broadcast_to(np.asarray(r, float), (len(P),)); return (P[:, None]+r[:, None, None]*(np.cos(a)[None, :, None]*N[:, None]+np.sin(a)[None, :, None]*B[:, None])).reshape(-1, 3)
def rohr_f(k, n, o=0): return [(o+i*n+j, o+i*n+(j+1) % n, o+(i+1)*n+(j+1) % n, o+(i+1)*n+j) for i in range(k-1) for j in range(n)]+[tuple(o+j for j in range(n))[::-1], tuple(o+(k-1)*n+j for j in range(n))]
def rohrnetz(P, r, m, n=12, name='rohr'):
    P = np.asarray(P, float); o = kern._mesh(name, rohr_v(P, r, n), rohr_f(len(P), n), m); return o
# ================================================================= ropes
class Seil:
    """stranded rope with an end that can fray. v(P, a, w): vertices for the centre line P (n points), a = spread of the strands (scalar 0..1), w = spread of every single wire (array 0..1)"""
    def __init__(s, n, L, r, litzen=6, draehte=6, frans=.10, steig=7.5, seed=1, kern_=True, dick=.30, weit=1.):
        s.n, s.L, s.r, s.m, s.nw, s.Lf = n, L, r, litzen, litzen*draehte, frans; s.d = draehte; s.sp = steig*r; g = np.random.default_rng(seed); s.S = np.linspace(0, L, n); s.k = kern_; s.rl = r/3 if litzen == 6 else r*.485; s.ro = r-s.rl; s.dick = dick; s.weit = weit
        s.an = g.uniform(-.9, .9, s.nw); s.sw = g.uniform(.35, 1.15, s.nw); s.la = g.uniform(.65, 1.15, s.nw); s.ph = g.uniform(0, 2*pi, s.nw); s.bi = g.uniform(-1, 1, (s.nw, 2)); s.sl = g.uniform(.7, 1.3, litzen); s.q = 10
    def v(s, P, a=0., w=0.):
        P = np.asarray(P, float); T, N, B = rahmen(P); q = np.clip((s.S-(s.L-s.Lf))/s.Lf, 0, 1); V = []; w = np.broadcast_to(np.asarray(w, float), (s.nw,)); c = np.linspace(0, 2*pi, 8, endpoint=False); C = []
        def ring(M_, e1, e2, r): return (M_[:, None]+r[:, None, None]*(np.cos(c)[None, :, None]*e1[:, None]+np.sin(c)[None, :, None]*e2[:, None])).reshape(-1, 3)
        a = np.broadcast_to(np.asarray(a, float), (s.m,)); tap = 1-.55*q**2*min(1, a.mean()*1.5)
        for k in range(s.m):
            f = 2*pi*k/s.m+2*pi*s.S/s.sp*(1-.35*a[k]*q); e1 = np.cos(f)[:, None]*N+np.sin(f)[:, None]*B; e2 = -np.sin(f)[:, None]*N+np.cos(f)[:, None]*B; M_ = P+e1*(s.ro+a[k]*s.sl[k]*q**1.6*s.Lf*.30*s.weit)[:, None]; C.append((M_, e1, e2)); V.append(ring(M_, e1, e2, s.rl*1.03*tap))
        if s.k: V.append(ring(P, N, B, np.full(s.n, s.rl)*tap))
        i0 = np.searchsorted(s.S, s.L-s.Lf)
        for j in range(s.nw):
            k = j % s.m; M_, e1, e2 = C[k]; u = np.linspace(0, 1, s.q); x = s.L-s.Lf+u*s.Lf*.999; X = A_([[np.interp(x, s.S, Z[:, i]) for i in range(3)] for Z in (M_, e1, e2, T)]).transpose(0, 2, 1); d = X[1]*cos(s.an[j])+X[2]*sin(s.an[j]); g = w[j]*s.sw[j]*s.weit
            Q = X[0]+(d*(u**1.7*g*.62)[:, None]+X[3]*(-u**2*g*.30+u*(s.la[j]-1)*.5*min(1, w[j]*2))[:, None]+(X[1]*s.bi[j, 0]+X[2]*s.bi[j, 1])*(np.sin(u*5+s.ph[j])*u*g*.10)[:, None])*s.Lf+(X[1]*cos(s.ph[j])+X[2]*sin(s.ph[j]))*s.rl*.45
            V.append(ring(Q, X[1], X[2], np.linspace(1, .8, s.q)*s.rl*s.dick))
        return np.concatenate(V)
    def bau(s, P, a=0., w=0., m='seilstahl', name='seil'):
        F = []; o = 0; U = []
        for k in range(s.m+s.k): F += rohr_f(s.n, 8, o); o += s.n*8; U += [(j/8, i*s.L/(s.n-1)) for i in range(s.n) for j in range(8)]
        for k in range(s.nw): F += rohr_f(s.q, 8, o); o += s.q*8; U += [(j/8, 0) for i in range(s.q) for j in range(8)]
        ob = kern._mesh(name, s.v(P, a, w), F, m); uv = ob.data.uv_layers.new(name='UVMap'); L = ob.data.loops; I = np.empty(len(L), int); L.foreach_get('vertex_index', I); X = A_(U)[I]
        ls = np.empty(len(ob.data.polygons), int); ob.data.polygons.foreach_get('loop_start', ls); lt = np.empty(len(ls), int); ob.data.polygons.foreach_get('loop_total', lt); q = X.reshape(-1, 2); 
        for a0, n in zip(ls, lt):
            if n == 4 and q[a0:a0+4, 0].max()-q[a0:a0+4, 0].min() > .5: z = q[a0:a0+4, 0]; z[z < .5] += 1
        uv.data.foreach_set('uv', q.ravel().astype('f4'))
        if m == 'seilstahl' and s.nw: ob.data.materials.append(M('draht')); nv = (s.m+s.k)*s.n*8; ob.data.polygons.foreach_set('material_index', [int(I[a0] >= nv) for a0 in ls])
        return ob
def streifen(name, farbe, dunkel, rau, metall, sp, litzen=8, tiefe=.4, abst=.001, marke=0., mfarbe='#ffffff', mlen=.05, wert='off', schief=1.):
    """material for round things with uv (angle, length): twisted strands as stripes + relief; node `off` (length) lets the pattern run along; marke = distance of white marks"""
    if name in kern._M: return kern._M[name]
    m = mat(name, farbe, rau, metall); nt = m.node_tree; n = nt.nodes; L = nt.links.new; p = next(q for q in n if q.type == 'BSDF_PRINCIPLED')
    def ma(op, a, b=None):
        q = n.new('ShaderNodeMath'); q.operation = op
        for i, x in enumerate((a, b)):
            if x is None: continue
            if isinstance(x, (int, float)): q.inputs[i].default_value = x
            else: L(x, q.inputs[i])
        return q.outputs[0]
    tc = n.new('ShaderNodeTexCoord'); se = n.new('ShaderNodeSeparateXYZ'); L(tc.outputs['UV'], se.inputs[0]); of = n.new('ShaderNodeValue'); of.name = wert; of.outputs[0].default_value = 0; l = ma('SUBTRACT', se.outputs['Y'], of.outputs[0])
    h = ma('ABSOLUTE', ma('SINE', ma('MULTIPLY', ma('ADD', ma('MULTIPLY', se.outputs['X'], litzen*schief), ma('MULTIPLY', l, litzen/sp)), pi))); h = ma('POWER', h, .6); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb(dunkel), 1); mx.inputs[7].default_value = (*rgb(farbe), 1); L(h, mx.inputs[0]); out = mx.outputs[2]
    if marke:
        k = ma('LESS_THAN', ma('FRACT', ma('ADD', ma('DIVIDE', l, marke), 100)), mlen/marke); m2 = n.new('ShaderNodeMix'); m2.data_type = 'RGBA'; L(k, m2.inputs[0]); L(out, m2.inputs[6]); m2.inputs[7].default_value = (*rgb(mfarbe), 1); out = m2.outputs[2]
    L(out, p.inputs['Base Color']); b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = tiefe; b.inputs['Distance'].default_value = abst; L(h, b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def seilfarben():
    streifen('seilstahl', '#c4cad1', '#5c646d', .30, 1., .05, 6, .5, .0006); streifen('hanf', '#e0b878', '#94642c', .85, 0., .05, 7, .8, .002)
def extraseil(P, r=.007, marke=.5, mlen=.05, name='extraseil', ph=0.):
    """thin orange governor rope: tube with running pattern; returns (object, material)"""
    P = np.asarray(P, float); n = 14; m = streifen(name, '#ff7a12', '#b33c00', .38, .1, r*9, 6, .7, r*.25, marke, '#ffffff', mlen); o = kern._mesh(name, rohr_v(P, r, n), rohr_f(len(P), n), m); S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])+ph; uv = o.data.uv_layers.new(name='UVMap')
    for pl in o.data.polygons:
        js = [o.data.loops[i].vertex_index for i in pl.loop_indices]; a = [j % n for j in js]; w = max(a)-min(a) > n/2 and len(js) == 4
        for li, j, q in zip(pl.loop_indices, js, a): uv.data[li].uv = ((q+(n if w and q < n/2 else 0))/n, S[j//n])
    return o, m
def laufen(m, fn, N): nt = m.node_tree; key(nt, 'nodes["off"].outputs[0].default_value', [(f, fn(f)) for f in range(0, N+2)], 'linear')
def biegen(p0, L, n, th, ph=0., auf=1):
    """inextensible rope: th(u) = angle to the vertical along the length, ph = plane of the bend, auf 1 = standing, -1 = hanging"""
    u = np.linspace(0, 1, n); t = th(u); d = L/(n-1); x = np.concatenate([[0], np.cumsum(np.sin((t[1:]+t[:-1])/2))])*d; z = np.concatenate([[0], np.cumsum(np.cos((t[1:]+t[:-1])/2))])*d; return A_(p0)+np.stack([x*cos(ph), x*sin(ph), z*auf], 1)
# ================================================================= rails, cabin
FERTIG.update(kabine_aussen=dict(farbe='#e9edf0', rau=.38, lack=.3), rahmen=dict(farbe='#33475c', rau=.38, metall=.25, lack=.35), blech=dict(farbe='#cfd6dc', rau=.30, metall=.9), holz_warm=dict(farbe='#d98a45', rau=.42, lack=.35, relief=.12, korn=7, fleck=.35, fleck_farbe='#b9682c'), gelb_tief=dict(farbe='#e08a00', rau=.4, lack=.3), schnittflaeche=dict(farbe='#a7b4c1', rau=.42, metall=.35, relief=.10, korn=300), wand_creme=dict(farbe='#f1dcb8', rau=.45, lack=.15), boden=dict(farbe='#3b4149', rau=.6, relief=.3, korn=120), gelb=dict(farbe='#ffc21a', rau=.33, lack=.4), rot=dict(farbe='#e3241f', rau=.33, lack=.45), orange=dict(farbe='#ff7a12', rau=.35, lack=.3),
    knopf=dict(farbe='#eef1f3', rau=.3, metall=.3), led=dict(farbe='#fff6e2', leucht=1.8), daemm=dict(farbe='#ffd76a', rau=.9, relief=.5, korn=60), beton_hell=dict(farbe='#cfd2d2', rau=.85, relief=.35, korn=14, fleck=.12), beton_schnitt=dict(farbe='#a9b0b6', rau=.9, relief=.4, korn=30, fleck=.35), tuer=dict(farbe='#8fa3b5', rau=.34, metall=.75), schwarz=dict(farbe='#1c1f24', rau=.45), schiene=dict(farbe='#b9c0c8', rau=.30, metall=1., relief=.05, korn=60), seilstahl=dict(), draht=dict(farbe='#f4f7fa', rau=.35, metall=.3, leucht=.25), hanf=dict())
farben = seilfarben
def schiene(x, z0, z1, richtung=1, y=0.):
    """T guide rail: blade 16 mm points to the cabin (direction +1 = to the right), foot 89 mm"""
    P = [(0, -.045), (.010, -.045), (.012, -.010), (.062, -.008), (.062, .008), (.012, .010), (.010, .045), (0, .045)]; v = [(x+richtung*a, y+b, z) for z in (z0, z1) for a, b in P]; n = 8; f = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))]; o = kern._mesh('schiene', v, f, 'schiene', False)
    if richtung < 0: o.data.flip_normals()
    return fase(o, .0015, 2)
B_, H_ = .55, 2.15          # inner half width, height of the cabin
def kabine(knopf=True, dach=True):
    """cabin with the front cut away; returns (list of objects, dict of important objects)"""
    farben(); O = []; X = {}; a = O.append; y0, y1 = -.62, .62
    a(box((1.22, 1.24, .022), (0, 0, -.011), 'boden', .004)); a(box((1.22, 1.24, .035), (0, 0, -.040), 'holz', .004)); a(box((1.24, 1.26, .07), (0, 0, -.094), 'rahmen', .006))      # floor: rubber, wood, steel
    for s in (-1, 1):       # side walls: inner panel, insulation, outer sheet (visible at the cut)
        for z0, z1, m in ((.0, .10, 'blech'), (.108, .98, 'wand_creme'), (.988, H_, 'wand_creme')): a(box((.018, 1.24, z1-z0), (s*(B_+.009), 0, (z0+z1)/2), m, .003))
        a(box((.026, 1.236, H_), (s*(B_+.031), .002, H_/2), 'daemm', .001)); a(box((.014, 1.24, H_+.05), (s*(B_+.051), 0, H_/2), 'kabine_aussen', .003))
        for y in (-.35, 0, .35): a(box((.012, .05, H_), (s*(B_+.064), y, H_/2), 'kabine_aussen', .004))
    for x, w, m in ((-.372, .350, 'wand_creme'), (0, .380, 'holz_warm'), (.372, .350, 'wand_creme')):      # back wall panels
        for z0, z1 in ((.108, .98), (.988, H_)): a(box((w-.006, .02, z1-z0), (x, y1-.01, (z0+z1)/2), m, .004))
    a(box((1.1, .02, .10), (0, y1-.012, .05), 'blech', .003)); a(box((1.13, .02, H_), (0, y1+.012, H_/2), 'kabine_aussen', .002))
    a(schlauch([(-.46, y1-.075, .98), (.46, y1-.075, .98)], .017, 'stahl')); [a(schlauch([(x, y1-.075, .98), (x, y1-.02, .98)], .008, 'stahl')) for x in (-.40, .40)]; [a(kugel(.0172, (x, y1-.075, .98), 'stahl')) for x in (-.46, .46)]
    a(box((1.22, 1.24, .035), (0, 0, H_+.018), 'wand_creme', .004)); a(box((1.24, 1.26, .02), (0, 0, H_+.048), 'kabine_aussen', .004))        # ceiling
    for x in (-.27, .27): a(box((.40, .95, .012), (x, .05, H_-.004), 'blech', .004)); a(box((.36, .90, .012), (x, .05, H_-.009), 'led', .004))
    lx, lz = -.36, 1.90; a(zyl(.085, .018, (lx, y1-.030, lz), 'blech', 'y')); a(zyl(.072, .010, (lx, y1-.040, lz), 'schwarz', 'y')); a(rohr(.085, .074, .024, (lx, y1-.034, lz), 'stahl', 'y'))       # loudspeaker
    for i in range(-3, 4): a(box((2*math.sqrt(max(0, .073**2-(i*.020)**2)), .006, .006), (lx, y1-.047, lz+i*.020), 'stahl', .002))
    X['laut'] = (lx, y1-.06, lz)
    if knopf:       # car operating panel, turned to the viewer
        import bpy; w = -38; P = []; b = P.append; b(box((.185, .035, .92), (0, 0, 0), 'stahl', .008)); b(box((.165, .004, .90), (0, -.018, 0), 'blech', .002)); b(box((.13, .006, .095), (0, -.020, .375), 'schwarz', .004)); X['anzeige'] = text('9', .072, (-.012, -.0245, .375), 'licht_rot'); b(X['anzeige']); b(pfeil((.040, -.0245, .350), (.040, -.0245, .402), .004, 'licht_rot', 2.6))
        for i in range(10):
            x = -.040+.080*(i % 2); z = -.10+.082*(i//2); b(rohr(.0335, .028, .012, (x, -.024, z), 'stahl', 'y', 48)); m = 'knopf' if i < 9 else mat('knopf10', '#ff8a1a', .3, leucht=.25); k = zyl(.0275, .016, (0, 0, 0), m, 'y', .003, 48); k.location = (x, -.027, z); tx = text(str(i+1), .032, (x, -.0355, z-.0005), 'schwarz', tief=.0008); q = gruppe([k, tx]); b(q)
            if i == 9: X['zehn'] = q; X['zehn_m'] = m; X['zehn_ort'] = (x, -.036, z)
        b(rohr(.026, .021, .010, (0, -.024, -.20), 'stahl', 'y', 40)); b(zyl(.0205, .014, (0, -.026, -.20), 'gelb', 'y', .003, 40)); b(zyl(.012, .010, (0, -.022, -.30), 'stahl', 'y', n=32)); b(box((.003, .004, .014), (0, -.028, -.30), 'schwarz', 0))
        g = gruppe(P); g.location = (.462, -.16, 1.27); g.rotation_euler = (0, 0, rad(w)); a(g); a(box((.03, .17, .94), (.535, -.16, 1.27), 'blech', .004)); bpy.context.view_layer.update(); X['zehn_w'] = g.matrix_world @ __import__('mathutils').Vector(X['zehn_ort']); X['tafel'] = g
    # sling: uprights, crosshead, plank, roller guides
    for s in (-1, 1):
        x = s*.655; a(box((.012, .12, 2.80), (x-s*.030, 0, 1.03), 'rahmen', .003)); [a(box((.06, .012, 2.80), (x, y, 1.03), 'rahmen', .003)) for y in (-.054, .054)]
        for z in (2.36, -.33):
            a(box((.09, .15, .014), (s*.665, 0, z+.055), 'rahmen', .003)); a(box((.012, .10, .16), (s*.640, 0, z+.13), 'rahmen', .003))
            for y in (-.034, .034): r = zyl(.026, .022, (s*.725, y, z+.10), 'rot', 'z', .004, 48); a(r); a(zyl(.009, .034, (s*.725, y, z+.10), 'stahl', 'z', n=24))
            r = zyl(.036, .020, (s*.690, 0, z+.155), 'rot', 'y', .004, 48); a(r); a(zyl(.012, .034, (s*.690, 0, z+.155), 'stahl', 'y', n=24))
    for y in (-.075, .075):     # two channels of the crosshead
        s = 1 if y > 0 else -1; a(box((1.40, .010, .135), (0, y, 2.300), 'rahmen', .003)); [a(box((1.40, .050, .012), (0, y+s*.022, 2.300+q*.062), 'rahmen', .003)) for q in (-1, 1)]; [a(schraube((x, y-.006, 2.300+q), .011)) for x in (-.60, -.54, .54, .60) for q in (-.03, .03) if y < 0]
        a(box((1.40, .010, .15), (0, y, -.22), 'rahmen', .003)); [a(box((1.40, .050, .012), (0, y+s*.022, -.22+q*.07), 'rahmen', .003)) for q in (-1, 1)]
    if dach:
        [a(box((1.2, .04, .025), (0, y, H_+.070), 'kabine_aussen', .004)) for y in (-.52, .52)]; a(box((.22, .16, .09), (-.42, -.33, H_+.105), 'plastik_grau', .012)); a(schlauch([(-.42, -.25, H_+.10), (-.40, -.17, H_+.075), (-.20, -.15, H_+.068), (.1, -.16, H_+.068), (.40, -.30, H_+.07)], .010, 'schwarz')); a(zyl(.10, .05, (.40, -.36, H_+.085), 'plastik_grau')); [a(rohr(.092-.02*i, .084-.02*i, .008, (.40, -.36, H_+.113), 'stahl')) for i in range(4)]
        for s in (-1, 1): a(schlauch([(s*.57, .57, H_+.06), (s*.57, .57, H_+.33), (s*.57, .52, H_+.36), (s*.57, .10, H_+.36), (s*.57, .05, H_+.33), (s*.57, .05, H_+.06)], .013, 'gelb'))
        a(schlauch([(-.57, .57, H_+.355), (.57, .57, H_+.355)], .013, 'gelb')); a(schlauch([(-.57, .57, H_+.20), (.57, .57, H_+.20)], .010, 'gelb'))
    for x in (-.19, .19): a(box((.014, .15, .125), (x, 0, 2.432), 'rahmen', .003))        # hitch plate
    a(box((.42, .17, .018), (0, 0, 2.503), 'gelb', .004)); X['federn'] = []
    for i in range(5):
        x = SX[i]; k = feder((x, 0, 2.388), (x, 0, 2.492), .017, .0042, 5, 'stahl'); a(k); a(zyl(.007, .17, (x, 0, 2.45), 'stahl', n=24)); a(zyl(.020, .008, (x, 0, 2.384), 'stahl', n=32)); a(zyl(.013, .010, (x, 0, 2.374), 'stahl', n=6)); a(zyl(.013, .010, (x, 0, 2.517), 'stahl', n=6))
        h = dreh([(0, 2.522), (.0085, 2.522), (.0085, 2.550), (.0215, 2.562), (.0245, 2.575), (.0245, 2.640), (.0215, 2.655), (.0165, 2.662), (0, 2.662)], 'dunkelstahl', 40); h.location = (x, 0, 0); a(h); a(rohr(.0265, .024, .010, (x, 0, 2.605), 'messing', n=40)); X['federn'].append(k)
    return O, X
SX = [-.136, -.068, 0, .068, .136]; RS = .0135; Z0 = 2.655          # rope positions, radius, upper edge of the sockets
def ganzseil(x, z1=4.2, n=260, z0=Z0, rs=RS): s = Seil(n, z1-z0, rs, draehte=0); return s, s.bau([(x, 0, z) for z in np.linspace(z0, z1, n)])
def summen(o, s, x, f0, N, a=.012, z1=4.2, z0=Z0):
    """rope vibrates like a string from frame f0 on (standing wave)"""
    Z = np.linspace(z0, z1, s.n); S = [(1, s.v([(x, 0, z) for z in Z]))]
    for f in range(f0, min(N+2, f0+26)):
        k = a*exp(-(f-f0)/8)*sin((f-f0+.5)*2.1); S.append((f, s.v(np.stack([x+k*np.sin((Z-z0)/(z1-z0)*pi*3), 0*Z+.4*k*np.sin((Z-z0)/(z1-z0)*pi*3+.4), Z], 1))))
    S.insert(1, (f0-1, S[0][1])); return morph(o, S)
def rissseil(x, zb, N, fr, draht, z1=4.2, seite=1, start=None, litze=None, gross=1.):
    """rope that breaks at height zb in frame fr (None = holds). draht(f) -> spread of the single wires before the break"""
    unten = Seil(110, zb-Z0, RS, draehte=7, frans=.17*gross**.7, seed=3, dick=.36*gross, weit=1.35); oben = Seil(300, z1-zb, RS, draehte=7, frans=.17*gross**.7, seed=5, dick=.36*gross, weit=1.35); R = []
    def pu(f):
        if fr is None or f < fr: return biegen((x, 0, Z0), zb-Z0, 110, lambda u: 0*u)
        t = f-fr+.6; return biegen((x, 0, Z0), zb-Z0, 110, lambda u: seite*(1.0*u**1.3*(1-exp(-t/3))+1.3*u*exp(-t/9)*np.sin(t*1.15-2.2*u)), .35)
    def po(f):
        if fr is None or f < fr: return biegen((x, 0, z1), z1-zb, 300, lambda u: 0*u, 0, -1)
        t = f-fr+.6; return biegen((x, 0, z1), z1-zb, 300, lambda u: -seite*(.75*u**3*(1-exp(-t/3))+2.3*u**2*exp(-t/11)*np.sin(t*.95-3.4*u)), .25, -1)
    for s, p, z in ((unten, pu, 7), (oben, po, 11)):
        g = np.random.default_rng(z); wu = g.uniform(.6, 1, s.nw)
        def zust(f):
            if fr is not None and f >= fr: q = 1-exp(-(f-fr+1)/1.5); return s.v(p(f), .75*q, np.maximum(draht(f, s.nw, z), wu*q))
            d_ = draht(f, s.nw, z); return s.v(p(f), litze(f, s.m, z) if litze else 0, d_)
        fs = start if start else list(range(1, N+2)); V = [(f, zust(f)) for f in fs]; o = s.bau(p(fs[0]), 0, 0); o.data.vertices.foreach_set('co', V[0][1].astype('f4').ravel())
        if len(V) > 1: morph(o, V)
        R.append(o)
    return R
def einzeln_springen(zeiten):
    """wires that jump off one after another: list of (frame, number of the wire)"""
    def d(f, n, z):
        w = np.zeros(n); g = np.random.default_rng(z+50).permutation(n)
        for f0, i in zeiten:
            if f >= f0: w[g[i % n]] = min(1., (f-f0+1)/2.)*(1+.35*exp(-(f-f0)/4)*sin((f-f0)*1.7))
        return w
    return d
def zeigen(h, seite, punkt, vor=.0, tief=0.):
    """arm data so that the index finger tip reaches the world point (vor = metres short of it)"""
    from mathutils import Vector; mw = h.rig.matrix_world; p = mw.inverted() @ Vector(punkt); sh = h.rig.pose.bones['upperarm01.'+seite].head.copy(); d = (p-sh); d.z *= .45; d.normalize(); q = p-d*(.108+vor)-Vector((0, 0, tief)); K = h._mo.k['arm']; g = 1 if seite == 'L' else -1; at = (q-sh)/K; import _poses
    return dict(space='sh', at=(at.x*g, at.y, at.z), dir=(d.x*g, d.y, d.z), palm=(-.35, .1, -.93), pole=(.9, .5, -.75), **_poses.POINT)
def faerben(h, teil, farbe):
    """multiplies the colour of a garment"""
    for m in h.parts[teil].data.materials:
        if not m or not m.use_nodes: continue
        nt = m.node_tree
        for p in [q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED']:
            i = p.inputs['Base Color']; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*rgb(farbe), 1)
            if i.is_linked: nt.links.new(i.links[0].from_socket, x.inputs[6])
            else: x.inputs[6].default_value = i.default_value
            nt.links.new(x.outputs[2], i)
def innenlicht(staerke=1.):
    from common import area; from mathutils import Vector; l = area(Vector((0, -.1, 2.12)), Vector((0, -.1, 0)), .8, 10*staerke, (1, .95, .86), 'decke'); l.visible_camera = False; return l
def lena(**k):
    h = mensch('lena', 'drinnen', loc=(-.17, .10), dreh=22, **k); faerben(h, 'top', '#ffb21e'); return h
KAM_A = ((.10, -4.78, 2.08), (0, 0, 2.02))          # first picture of the film = last picture
# ================================================================= shots 1, 2, 12
def s1(t):
    import motion as Mo; studio(s=1.5, mitte=(0, 0, 1.8), key=.9); O, X = kabine(); fr = t.wort('reißt'); fz = t.wort('Zehn'); fu = t.wort('und')-1; [schiene(s*.81, -.5, 4.4, -s) for s in (-1, 1)]
    g = gruppe(O); h = lena(); h.rig.parent = g; innenlicht(); ZB = 2.98
    for i in (0, 1, 3, 4): s, o = ganzseil(SX[i]); summen(o, s, SX[i], fr, t.N, .010*(1 if i % 2 else -1))
    rissseil(SX[2], ZB, t.N, fr, einzeln_springen(DRAHT0+[(6, 3), (12, 4), (18, 5), (25, 6), (31, 7), (35, 8), (39, 9), (42, 10), (45, 11), (47, 12), (49, 13), (51, 14), (53, 15)]), litze=litzen(LITZE0+[(12, 1), (31, 4), (47, 2)]), gross=1.6)
    bahn(g, 'location', lambda f: (stoss(f, fr, .012, 8, 1.5), 0, stoss(f, fr, -.030, 9, 1.1)), t.N); bahn(g, 'rotation_euler', lambda f: (0, stoss(f, fr, .012, 10, .8), 0), t.N)
    for q in (2, 12, 25, 35, 45, 51): funken([(0, ZB)], q, t.N, .28, -.03, 7, q, 7)
    funken([(0, ZB)], fr, t.N, .6, -.03, 30, 9, 12); druck(t, h, X, fz); w = X['zehn_w']; Mo.look(h, tuple(w), 0, head=.3); Mo.look(h, (0, -.35, 3.2), fu, head=.9, blend=6); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'besorgt', fu); Mo.emotion(h, 'geschockt', fr-5, 1.3, blend=4); Mo.idle(h, 0, t.N, seed=2)
    Mo.set_pose(h, 'abwehr', fu+2, blend=8, head=(-10, 0, 0)); gesichtslicht((-.1, -.05, 1.58), 1.1)
    a, b = map(A_, KAM_A)
    def cam(f):
        u = st(f, fr, fr+9); v = (f-1)/t.N; p = a*(1-u)+A_((.42, -2.75, 3.02))*u; z = b*(1-u)+A_((.0, 0, 2.86))*u; return p+(0, .35*v*(1-u)+.004*max(0, f-fr-7), .02*v)+hand(f, 1), z+hand(f+40, .8)+(stoss(f, fr, .02, 5, 2.3), 0, stoss(f, fr, .03, 5, 1.9))
    fahrt(t.N, cam)
def litzen(zeiten):
    """whole strands that snap and spring outwards: list of (frame, number of the strand)"""
    def d(f, m, z):
        a = np.zeros(m)
        for f0, i in zeiten:
            if f >= f0: a[(i+(z == 11)*2) % m] = (1.15 if z == 7 else .95)*(1-exp(-(f-f0+1)/1.2))*(1+.45*exp(-(f-f0)/5)*sin((f-f0)*1.5))
        return a
    return d
LITZE0 = [(-9, 0), (-9, 3)]
DRAHT0 = [(-9, 0), (-9, 1), (-9, 2), (-9, 20), (-9, 21)]
def druck(t, h, X, fz, ende=False):
    """finger moves to button 10 (s1) / is raised to the first position (s12, ende=True)"""
    import motion as Mo; w = A_(X['zehn_w'])+(.045, 0, .035); Mo.set_pose(h, 'steht_frei', 0) if ende else None; bereit = zeigen(h, 'L', w, .045) if hasattr(h, '_mo') else None
    if not hasattr(h, '_mo'): Mo.set_pose(h, 'steht_frei', 0); bereit = zeigen(h, 'L', w, .045)
    if ende: Mo.set_pose(h, 'steht_frei', fz, blend=14, arm_L=bereit); return
    Mo.clear(h, 'pose'); Mo.set_pose(h, 'steht_frei', 0, arm_L=bereit); Mo.set_pose(h, 'steht_frei', fz-5, blend=5, arm_L=zeigen(h, 'L', w, -.006)); Mo.set_pose(h, 'steht_frei', fz+6, blend=8, arm_L=zeigen(h, 'L', w, .07))
    k = X['zehn']; z = tuple(k.location); key(k, 'location', [(1, z), (fz-1, z), (fz+1, (z[0], z[1]+.007, z[2])), (fz+7, (z[0], z[1]+.007, z[2])), (fz+10, z)]); m = X['zehn_m'].node_tree; p = next(q for q in m.nodes if q.type == 'BSDF_PRINCIPLED').name; key(m, f'nodes["{p}"].inputs["Emission Strength"].default_value', [(1, .1), (fz, .1), (fz+2, 3.2), (t.N, 3.0)])
def s2(t):
    studio(s=.8, mitte=(0, 0, 2.5), key=1.1); O, X = kabine(knopf=False); g = gruppe(O); fm = t.wort('mehreren'); [schiene(s*.81, -.5, 4.4, -s) for s in (-1, 1)]; S = []
    for k, i in enumerate((0, 1, 3, 4)):
        s, o = ganzseil(SX[i], 3.9, 230); summen(o, s, SX[i], fm+k*4, t.N, .016, 3.9); S.append(o)
        f = X['federn'][i]; z = f.location.copy(); key(f, 'scale', [(1, (1, 1, 1)), (fm+k*4-1, (1, 1, 1))])
    u = rissseil(SX[2], 2.98, t.N, -14, einzeln_springen([]))
    import bpy; bpy.data.objects.remove(u[1]); G = gruppe([g]+S+[u[0]]); G.location = (0, 0, 0)
    bahn(G, 'rotation_euler', lambda f: (0, .030*exp(-f/22)*sin(f*.33+.6), 0), t.N)
    fahrt(t.N, lambda f: (A_((-.95, -1.55, 3.55))*(1-(q := st(f, -20, t.N+20)))+A_((.75, -1.40, 3.28))*q+hand(f), A_((-.02, 0, 2.60))*(1-q)+A_((.02, 0, 2.66))*q+hand(f+30, .6)), 50)
def note(loc, gr, m, doppelt=False):
    O = []; k = kugel(.5, (0, 0, 0), m, (1.15, .55, .82)); k.rotation_euler = (0, rad(-20), 0); O.append(k); O.append(zyl(.075, 2.6, (.48, 0, 1.35), m, n=20))
    if doppelt: k2 = kugel(.5, (1.7, 0, .15), m, (1.15, .55, .82)); k2.rotation_euler = (0, rad(-20), 0); O += [k2, zyl(.075, 2.6, (2.18, 0, 1.5), m, n=20), platte([[(.41, 2.35), (2.25, 2.5), (2.25, 2.95), (.41, 2.8)]], -.09, .09, m, .03)]
    else: O.append(platte([rund([(.42, 2.65), (.60, 2.35), (1.15, 1.95), (1.22, 1.35), (1.02, 1.05), (1.0, 1.6), (.56, 1.95), (.42, 2.0)], .12)], -.08, .08, m, .03))
    g = gruppe(O); g.location = loc; g.scale = (gr,)*3; return g
def s12(t):
    import motion as Mo; studio(s=1.5, mitte=(0, 0, 1.8), key=.9); O, X = kabine(); fm = t.wort('Fahrstuhlmusik'); fn = t.wort('nichts'); [schiene(s*.81, -.5, 4.4, -s) for s in (-1, 1)]; g = gruppe(O); h = lena(); innenlicht()
    for i in (0, 1, 3, 4): ganzseil(SX[i])
    rissseil(SX[2], 2.98, t.N, None, einzeln_springen([(t.N-11, 0), (t.N-9, 1), (t.N-7, 2), (t.N-5, 20), (t.N-3, 21)]), litze=litzen([(t.N-14, 0), (t.N-9, 3)]), gross=1.6)
    Mo.set_pose(h, 'steht_frei', 0); Mo.idle(h, 0, t.N, seed=2); Mo.emotion(h, 'neutral', 0); Mo.look(h, (.1, -4, 1.6), 0); Mo.look(h, (-.36, .3, 1.95), fm-3, head=.7, blend=7); Mo.emotion(h, 'genervt', fm+3, 1.5); Mo.look(h, (.1, -4.5, 1.65), fm+22, head=.8, blend=6)
    druck(t, h, X, fn-6, True); Mo.look(h, tuple(X['zehn_w']), fn-4, head=.3, blend=8); Mo.emotion(h, 'freundlich', t.N-12); gesichtslicht((-.1, -.05, 1.58), 1.1); L = X['laut']; rng = random.Random(4)
    for i in range(9):
        f0 = fm-2+i*6; n = note((0, 0, 0), .058, mat(('noteA', 'noteB', 'noteC')[i % 3], ('#c0100c', '#17191d', '#c0100c')[i % 3], .3, lack=.4), i % 2 == 0); dx = rng.uniform(.10, .55); dz = rng.uniform(-.25, .12)
        def ort(f, f0=f0, dx=dx, dz=dz, i=i): u = max(0, (f-f0)/44); return (L[0]+dx*u*1.2+.035*sin(u*9+i), L[1]-.10-.75*u, L[2]+dz*u+.05*sin(u*11))
        bahn(n, 'location', ort, t.N); bahn(n, 'rotation_euler', lambda f, i=i: (0, .35*sin(f*.25+i), 0), t.N); bahn(n, 'scale', lambda f, f0=f0: (.058*st(f, f0, f0+5)*(1-st(f, f0+36, f0+44))+1e-5,)*3, t.N)
    a, b = map(A_, KAM_A); fahrt(t.N, lambda f: (a+A_((0, .30, 0))*(1-st(f, 1, t.N))+hand(f, 1)*(1-st(f, t.N-20, t.N))+hand(1, 1)*st(f, t.N-20, t.N), b+A_((0, 0, -.06))*(1-st(f, 1, t.N))+hand(41, .8)))

# ================================================================= shot 3: the shaft
def tuer(z, nr, y=.86):
    """landing door with frame and floor number on the back wall"""
    O = []; a = O.append; a(box((.98, .05, .05), (0, y, z+2.06), 'blech', .006)); [a(box((.05, .05, 2.08), (s*.465, y, z+1.04), 'blech', .006)) for s in (-1, 1)]; [a(box((.436, .03, 2.02), (s*.220, y+.015, z+1.02), 'tuer', .006)) for s in (-1, 1)]; a(box((1.0, .10, .035), (0, y-.02, z-.005), 'stahl', .004))
    a(text(str(nr), .52, (0, y-.012, z+2.50), 'zahl', tief=.004)); return O
def schacht(z0, z1, erste=8, stock=3.):
    FERTIG['zahl'] = dict(farbe='#ff7a12', rau=.5); a = box((2.10, .16, z1-z0), (0, .98, (z0+z1)/2), 'beton_hell', .004)
    for s in (-1, 1):
        box((.20, .60, z1-z0), (s*1.12, .62, (z0+z1)/2), 'beton_schnitt', .004); schiene(s*.81, z0, z1, -s)
        for k in np.arange(math.ceil(z0), z1, 1.): box((.12, .05, .06), (s*.875, 0, k+.4), 'rahmen', .006); box((.03, .90, .06), (s*.93, .45, k+.4), 'rahmen', .006); schraube((s*.875, -.028, k+.4), .012)
    for i in range(-1, 5):
        z = i*stock
        if z0-1 < z < z1: tuer(z, erste+i); [box((.36, .70, .24), (s*1.18, .55, z-.14), 'beton_hell', .01) for s in (-1, 1)]
def s3(t):
    import motion as Mo; fa = t.wort('alle'); fs = t.wort('sackt')-3; studio(s=2.2, mitte=(0, 0, 0), key=1.1); schacht(-7.5, 7.5, 9); O, X = kabine(knopf=True); h = lena(); h.rig.parent = (g := gruppe(O)); innenlicht().parent = g; L = gesichtslicht((-.1, -.05, 1.58), 1.2); [setattr(q, 'parent', g) for q in L]
    sinkt = lambda f: -.5*7.2*(max(0, f-fs)/24)**2-.02*(f >= fa)*min(1, (f-fa)/6)
    for i in (0, 1, 3, 4):
        d = fa+[0, 2, 0, 1, 1][i]; zb = 3.02+.16*((i*7) % 3); u, o = rissseil(SX[i], zb, t.N, d, einzeln_springen([]), 6.5, 1 if i > 2 else -1); u.parent = g
        bahn(o, 'location', lambda f, d=d: (0, 0, 2.6*st(f, d+2, d+16)), t.N)
    u, o = rissseil(SX[2], 2.98, t.N, -30, einzeln_springen([]), 6.5); u.parent = g; o.hide_render = True
    ex, m = extraseil([(.955, .08, z) for z in np.linspace(-7.5, 7.5, 60)], .011, .6, .09); ex2, m2 = extraseil([(.955, .26, z) for z in np.linspace(-7.5, 7.5, 60)], .009, .6, .09, 'extraseil2'); laufen(m, lambda f: sinkt(f), t.N); laufen(m2, lambda f: -sinkt(f), t.N)
    a = box((.30, .05, .05), (.80, .08, -.10), 'gelb', .01); b = box((.05, .06, .10), (.955, .07, -.10), 'gelb', .01); [setattr(q, 'parent', g) for q in (a, b)]
    bahn(g, 'location', lambda f: (stoss(f, fa, .010, 6, 1.7), 0, sinkt(f)), t.N); h.rig.location.z = 0; bahn(h.rig, 'location', lambda f: (h.rig.location.x, h.rig.location.y, .10*st(f, fs+2, fs+16)), t.N)
    Mo.set_pose(h, 'steht_frei', 0); Mo.set_pose(h, 'abwehr', fa+1, blend=6); Mo.idle(h, 0, t.N, seed=3); Mo.emotion(h, 'besorgt', 0); Mo.emotion(h, 'geschockt', fa, 1.3, blend=3); Mo.look(h, (0, -.3, 3.2), 0); Mo.look(h, (.2, -4, 1.0), fs+3)
    def cam(f): z = sinkt(f-2.2)*.95; return A_((.35, -5.9, 1.95+z))+hand(f)+(stoss(f, fa, .02, 5, 2.2), 0, 0), A_((.03, 0, 1.62+z))+hand(f+20)+(0, 0, stoss(f, fa, .03, 5, 2.))
    fahrt(t.N, cam, 60)
# ================================================================= governor (1 = radius of the rope groove, seen from -y, angles clockwise from the top)
def pol(r, w): return (r*sin(w), r*cos(w))
ZAHN = 12
def regler(halter=True):
    """returns dict: rad (group that turns), gewichte [groups that swing], tief"""
    farben(); R = []; a = R.append
    a(dreh([(.84, -.13), (1.055, -.13), (1.075, -.11), (1.075, -.085), (1.0, -.050), (.955, -.025), (.945, 0), (.955, .025), (1.0, .050), (1.075, .085), (1.075, .11), (1.055, .13), (.84, .13), (.82, .11), (.82, -.11)], 'gelb', 128, achse='y'))
    a(platte([kreis(.84, n=120)]+[kreis(.135, *pol(.56, i*pi/3+.2), n=40) for i in range(6)], .035, .085, 'gelb_tief', .012)); a(dreh([(.86, -.142), (.90, -.142), (.905, -.128), (.855, -.128)], 'stahl', 128, achse='y')); a(dreh([(1.015, -.142), (1.045, -.142), (1.05, -.128), (1.01, -.128)], 'stahl', 128, achse='y')); [a(schraube((*pol(.30, i*pi/3)[:1], .03, pol(.30, i*pi/3)[1]), .022)) for i in range(6)]
    a(zyl(.21, .16, (0, -.02, 0), 'dunkelstahl', 'y', .02)); a(zyl(.10, .34, (0, -.02, 0), 'stahl', 'y', .015)); a(schraube((0, -.18, 0), .062, m='messing')); rad_ = gruppe(R); G = []
    form = lambda: [pol(r, w) for r, w in [(.30, -.30), (.38, -.42), (.50, -.36), (.565, -.20)]]+[pol(.575, w) for w in np.linspace(-.05, 1.55, 26)]+[pol(.605, 1.62), pol(.635, 1.72), pol(.640, 1.80), pol(.560, 1.88), pol(.47, 1.86)]+[pol(.40+.03*sin((w)*2), w) for w in np.linspace(1.70, .35, 20)]+[pol(.33, .15), pol(.29, -.08)]
    for i in range(2):      # flyweights
        b0 = i*pi; pin = pol(.43, 0); P = [(x-pin[0], z-pin[1]) for x, z in form()]; w = platte([P, kreis(.052, n=32)], -.155, -.045, 'rot', .016, 'gewicht', 3); n = [w, platte([kreis(.075, n=40), kreis(.050, n=32)], -.170, -.150, 'stahl', .004)]
        q = pol(.49, 1.05); n.append(zyl(.030, .05, (q[0]-pin[0], -.165, q[1]-pin[1]), 'stahl', 'y', .006, 32)); q2 = pol(.485, .55); n.append(platte([rund([pol(.445, .35), pol(.525, .35), pol(.53, .85), pol(.445, .85)], .03)], -.166, -.150, 'stahl_matt', .005)); n[-1].location = (n[-1].location[0]-pin[0], n[-1].location[1], n[-1].location[2]-pin[1])
        dreher = gruppe(n); dreher.location = (pin[0], 0, pin[1]); e = gruppe([dreher, zyl(.047, .26, (pin[0], -.08, pin[1]), 'stahl', 'y', .008, 40), schraube((pin[0], -.205, pin[1]), .030, m='messing')]); e.rotation_euler = (0, b0, 0); e.parent = rad_; G.append(dreher)
    # fixed ring with inner teeth (ratchet: steep faces stop a clockwise turning hook)
    Z = []
    for i in range(ZAHN): w = 2*pi*i/ZAHN; Z += [pol(.655, w), pol(.735, w+.015)]+[pol(.735-.080*(u**1.4), w+.03+u*(2*pi/ZAHN-.05)) for u in np.linspace(0, 1, 7)[:-1]]
    ring = platte([kreis(.805, n=140), Z[::-1]], -.165, -.040, 'rahmen', .008, 'ring'); F = [ring, platte([kreis(.800, n=140), kreis(.760, n=140)], -.180, -.160, 'stahl_matt', .006)]
    if halter:
        for s in (-1, 1): F += [platte([rund([(s*.755, .13), (s*1.34, .17), (s*1.34, -.17), (s*.755, -.13)][::s], .03)], -.235, -.178, 'rahmen', .012), schraube((s*.86, -.235, .05), .032), schraube((s*.86, -.235, -.05), .032), box((.16, .62, 1.9), (s*1.33, .06, -.55), 'rahmen', .02), schraube((s*1.33, -.25, 0), .045), box((.34, .74, .06), (s*1.33, .06, -1.50), 'rahmen', .02)]
        F += [zyl(.085, .5, (0, .30, 0), 'stahl', 'y'), box((2.9, .10, .30), (0, .42, 0), 'rahmen', .02)]
    return dict(rad=rad_, gewichte=G, fest=gruppe(F))
def reglerseil(u=5., o_=5., r=.05, seite=1, name='extraseil', marke=1.6):
    """orange rope over the wheel: down on both sides"""
    P = [(-1, 0, -u+q) for q in np.linspace(0, u, 40)[:-1]]+[(-cos(w), 0, sin(w)) for w in np.linspace(0, pi, 90)]+[(1, 0, -q) for q in np.linspace(0, o_, 40)[1:]]; return extraseil(P, r, marke, .17, name)
AUF = rad(-15.5)          # angle at which the hooks sit in the teeth
def s5(t):
    fk = t.wort('klappen'); fb = t.wort('blockieren')+2; studio(s=1.5, mitte=(0, 0, 0), key=1.05); G = regler(); o, m = reglerseil(3.4, 3.4)
    # turning angle: faster and faster, dead stop at the tooth
    tip = 1.75; ziel = 2*pi/ZAHN; w = lambda f: 2.4*(f/24)+1.5*(min(f, fk+8)/24)**2+(0 if f < fk+8 else 3.0*((fk+8)/24)*(f-fk-8)/24); e = w(fb); ende = math.ceil((e+tip)/ziel)*ziel-tip-.03; k = ende/e
    dr = lambda f: k*w(f) if f <= fb else ende+.028*exp(-(f-fb)/4)*sin((f-fb)*2.2)
    bahn(G['rad'], 'rotation_euler', lambda f: (0, dr(f), 0), t.N); laufen(m, lambda f: dr(f), t.N)
    for g in G['gewichte']: bahn(g, 'rotation_euler', lambda f: (0, AUF*(st(f, fk, fk+9)*.86+.14*st(f, fb-3, fb)+.04*stoss(f, fk+9, 1, 4, 1.3)) if f > fk-1 else AUF*.02*sin(f), 0), t.N)
    funken([(pol(.70, (ende+tip+i*pi)))[0:2] for i in range(2)], fb, t.N, .9, -.2)
    bahn(G['fest'], 'rotation_euler', lambda f: (0, stoss(f, fb, .012, 4, 2.4), 0), t.N)
    fahrt(t.N, lambda f: (A_((1.3, -7.6, .75))*(1-(q := st(f, 1, fb)))+A_((-.35, -6.75, .30))*q+hand(f, 3)+(stoss(f, fb, .06, 4, 2.3), 0, stoss(f, fb, .07, 4, 1.8)), A_((0, 0, -.42+.08*q))+hand(f+30, 2)+(stoss(f, fb, .03, 4, 2.), 0, stoss(f, fb, .04, 4, 2.5))), 62)
def funken(orte, f0, N, gr=1., y=0., n=26, seed=3, dauer=11, richtung=None, je=0):
    """glowing sparks that fly off from points (x, z); je = keep spraying for so many frames"""
    import bpy; FERTIG['funke'] = dict(farbe='#ffb52e', leucht=9.); g = random.Random(seed); p = kugel(.012*gr, (0, 0, 0), 'funke', sub=1); me = p.data; bpy.data.objects.remove(p)
    for x, z in orte:
        for i in range(n):
            o = bpy.data.objects.new('funke', me); bpy.context.scene.collection.objects.link(o); a = g.uniform(0, 2*pi) if richtung is None else richtung+g.gauss(0, .55); v = g.uniform(.3, 1.)*gr*.11; vy = -g.uniform(.0, .06)*gr; s0 = f0+(g.uniform(0, je) if je else 0); d = dauer*g.uniform(.5, 1); s0 = int(s0); o.rotation_mode = 'QUATERNION'; o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=s0-1)
            from mathutils import Vector
            for f in range(s0, min(N+1, int(s0+d)+1)+1):
                q = f-s0; vx, vz = v*cos(a), v*sin(a)-.006*gr*q; o.location = (x+v*cos(a)*q, y+vy*q, z+v*sin(a)*q-.003*gr*q*q); o.rotation_quaternion = Vector((vx, vy, vz)).to_track_quat('Z', 'Y'); e = max(0, 1-q/d); o.scale = (e*.8, e*.8, e*4); [o.keyframe_insert(c, frame=f) for c in ('location', 'scale', 'rotation_quaternion')]
            o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=int(s0+d)+2)
# ================================================================= safety gear at the lower cabin frame, seen from the shaft wall (x = depth of the cabin, rail at x = 0, rope at x = SEILX)
SEILX = -.34; PIV = .19; TAN = .1353; HUB = .074          # rope, lever pivot, slope of the wedge, lift until contact
def fang(offen=True, fuss=False, z0=-1.6, z1=1.8, wand=True, breit=(-.235, .62)):
    """returns dict: hebel, stange, keile [(object, side)], rollen, schiene material. offen = housing cut open"""
    farben(); D = {}; import bpy
    ms = streifen('schiene_lauf', '#dfe4e9', '#aab3bc', .33, .85, .9, 1, .12, .0006, .30, '#8c979f', .012, schief=0); D['schiene_m'] = ms
    b = kern._mesh('blatt', [(x, y, z) for z in (z0, z1) for x, y in ((-.012, -.045), (.012, -.045), (.012, .050), (-.012, .050))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0), (4, 5, 6, 7)], ms, False); uv = b.data.uv_layers.new(name='UVMap')
    for li in b.data.loops: uv.data[li.index].uv = (.25, b.data.vertices[li.vertex_index].co.z)
    if fuss: box((.110, .014, z1-z0), (0, -.052, (z0+z1)/2), 'schiene', .003)
    K = []; H = []; R = []
    for s in (-1, 1):
        aus = lambda z: .067-(z+.02)*TAN; n = 26; z = np.linspace(-.02, .15, n*2+1); P = [(s*(.022+(.0030 if i % 2 else 0)), q) for i, q in enumerate(z)]+rund([(s*.0225, .1525), (s*(aus(.15)-.010), .1525), (s*(aus(-.02)-.010), -.02)], .004)[5:]
        k = platte([P if s > 0 else P[::-1]], -.034, .034, 'rot', .0016, 'keil'); K.append((k, s)); k2 = platte([rechteck(min(s*.027, s*.045), max(s*.027, s*.045), .010, .100, .004)], -.0365, -.033, 'rot', .001)
        k2.parent = k; k2.matrix_parent_inverse = k.matrix_world.inverted(); b2 = schraube((s*.036, -.037, .030), .0055); b2.parent = k; b2.matrix_parent_inverse = k.matrix_world.inverted()
        for i in range(8): z_ = -.005+i*.021; r = zyl(.0047, .060, (s*(aus(z_)-.005), 0, z_), 'messing', 'y', .0008, 24); R.append((r, s, tuple(r.location)))
        Q = [(s*aus(-.03), -.03), (s*aus(.25), .25), (s*.155, .25), (s*.155, -.03)]; Q = rund(Q if s < 0 else Q[::-1], .005)
        H.append(platte([Q], -.040, .040, 'schnittflaeche' if offen else 'rahmen', .002, 'gehaeuse')); H.append(platte([rund([(s*.155, .252), (s*.163, .252), (s*.163, -.032), (s*.155, -.032)][::s], .001)], -.046, .046, 'rahmen', .001)); [H.append(schraube((s*.128, -.041, q), .010)) for q in (.02, .11, .20)]
    if not offen: H.append(platte([rechteck(-.160, .160, -.032, .252, .012)], -.060, -.040 if not fuss else -.046, 'rahmen', .003)) if not fuss else [H.append(platte([rechteck(min(s*.060, s*.160), max(s*.060, s*.160), -.032, .252, .008)], -.056, -.040, 'rahmen', .003)) for s in (-1, 1)]
    for z in (-.036, .256): [H.append(box((.120, .092, .010), (s*.103, 0, z), 'rahmen', .002)) for s in (-1, 1)]
    if wand:            # cabin frame and wall behind
        x0, x1 = breit; H.append(box((x1-x0, .02, .66), ((x0+x1)/2, .075, .08), 'traeger', .006)); [H.append(box((x1-x0, .05, .022), ((x0+x1)/2, .055, z), 'traeger', .005)) for z in (.40, -.24)]; [H.append(schraube((x, .064, z), .012)) for x in (x0+.05, -.21, .25, x1-.05) for z in (.34, -.19) if x0 < x < x1]
        H.append(box((x1-x0, .03, 2.46), ((x0+x1)/2, .10, 1.60), 'kabine_aussen', .006)); [H.append(box((.05, .02, 2.36), (x, .078, 1.63), 'kabine_aussen', .008)) for x in np.arange(x0+.10, x1, .22)]; H.append(box((x1-x0, .012, .05), ((x0+x1)/2, .066, .47), 'orange', .004))
    # yoke, rod, lever
    J = [platte([rund([(s*.018, -.050), (s*.075, -.050), (s*.075, -.027), (s*.018, -.027)][::s], .004)], -.034, .034, 'gelb', .002) for s in (-1, 1)]+[box((.150, .012, .024), (0, -.056, -.0385), 'gelb', .003)]+[box((.018, .03, .022), (s*.062, -.045, -.0385), 'gelb', .002) for s in (-1, 1)]; J += [zyl(.0075, .125, (0, -.060, -.108), 'stahl', n=32), zyl(.013, .012, (0, -.060, -.058), 'stahl', n=6), box((.030, .030, .034), (0, -.062, -.168), 'stahl_matt', .005)]
    D['joch'] = gruppe(J); hz = -.170; D['hz'] = hz
    L = platte([rund([(PIV+.035, hz-.024), (PIV+.035, hz+.024), (.02, hz+.022), (SEILX+.04, hz+.014), (SEILX-.03, hz+.014), (SEILX-.03, hz-.014), (SEILX+.04, hz-.014), (.02, hz-.022)], .014), kreis(.011, 0, hz, 28), kreis(.012, PIV, hz, 28), rechteck(SEILX-.018, SEILX+.022, hz-.006, hz+.006, .0055)], -.098, -.080, 'gelb', .003, 'hebel')
    b = gruppe([L]); b.location = (0, 0, 0); e = gruppe([], (PIV, 0, hz)); L.parent = e; L.matrix_parent_inverse = e.matrix_world.inverted(); q = [zyl(.021, .010, (0, -.102, hz), 'stahl', 'y', n=40), schraube((0, -.106, hz), .009)]
    for o in q: o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted()
    D['hebel'] = e; H += [zyl(.013, .20, (PIV, -.02, hz), 'stahl', 'y', n=36), schraube((PIV, -.106, hz), .015), box((.075, .16, .09), (PIV, .0, hz), 'traeger', .008)]
    D['klemme'] = gruppe([box((.034, .034, .060), (SEILX, -.060, hz), 'stahl_matt', .005), zyl(.0052, .05, (SEILX, -.090, hz), 'stahl', 'y', n=28), schraube((SEILX, -.104, hz), .008, m='messing'), schraube((SEILX, -.077, hz+.020), .005), schraube((SEILX, -.077, hz-.020), .005)])
    D['keile'] = K; D['rollen'] = R; D['fest'] = H; return D
def fang_stellen(D, wink, N, zug=lambda f: 0.):
    """wink(f) = tilt of the lever; everything else follows from it. Returns lift(f)"""
    hub = lambda f: PIV*sin(wink(f)); bahn(D['hebel'], 'rotation_euler', lambda f: (0, wink(f), 0), N); bahn(D['joch'], 'location', lambda f: (0, 0, hub(f)), N); bahn(D['klemme'], 'location', lambda f: (0, 0, (PIV-SEILX)*math.tan(wink(f))), N)
    for k, s in D['keile']: y = k.location.copy(); bahn(k, 'location', lambda f, s=s, y=y: (y.x-s*hub(f)*TAN, y.y, y.z+hub(f)), N)
    for r, s, p in D['rollen']: bahn(r, 'location', lambda f, s=s, p=p: (p[0]-s*hub(f)*TAN*.5, p[1], p[2]+hub(f)*.5), N)
    return hub
FERTIG['traeger'] = dict(farbe='#6f86a0', rau=.42, metall=.2, lack=.3)
WMAX = math.asin(HUB/PIV)
def s4(t):
    fo = t.wort('dreht')+3; studio(s=1.1, mitte=(-.35, 0, 1.6), key=1.); D = fang(False, True, -4, 2.6, breit=(-.235, .75)); alles = [o for o in __import__('bpy').data.objects if o.parent is None and o.type in ('MESH', 'EMPTY') and o.name.split('.')[0] not in ('blatt',) and o.visible_camera and 'schiene' not in str(o.data and [m.name for m in o.data.materials])]
    g = gruppe(alles); w = lambda f: .10*(f/24)+.42*(f/24)**2; bahn(g, 'location', lambda f: (0, 0, -w(f)), t.N); laufen(D['schiene_m'], lambda f: 0, t.N)
    k = .17; R = regler(); o, m = reglerseil(18, 26, .046, marke=2.2); G = gruppe([R['rad'], R['fest'], o]); G.scale = (k,)*3; G.location = (SEILX-k, -.060, 2.45); bahn(R['rad'], 'rotation_euler', lambda f: (0, w(f)/k, 0), t.N); laufen(m, lambda f: w(f)/k, t.N)
    box((1.5, .16, .10), (-.35, .10, 2.45-1.58*k-.0), 'rahmen', .01); 
    for x in np.arange(-.0, .1, 1.): [box((.20, .05, .06), (x, -.01, z), 'rahmen', .006) for z in (.9, 1.9)]
    def cam(f): u = st(f, 7, fo+2); v = st(f, fo, t.N); return A_((-.45, -1.75, .06-w(f)*(1-u)))*(1-u)+A_((-.42-.18*(1-v), -1.42+.12*v, 2.46))*u+hand(f, .8), A_((-.12, 0, -.12-w(f)))*(1-u)+A_((SEILX-k, 0, 2.385))*u+hand(f+9, .6)
    fahrt(t.N, cam, 60)
def s6(t):
    f0 = t.wort('steht'); studio(s=1.1, mitte=(-.1, 0, .3), key=1.05); D = fang(False, True, -4, 5); import bpy; fest = {'blatt', 'schiene'}
    alles = [o for o in bpy.data.objects if o.parent is None and o.type in ('MESH', 'EMPTY') and not (o.name.split('.')[0] == 'blatt' or (o.type == 'MESH' and o.dimensions.z > 5))]; g = gruppe([o for o in alles if o.name not in ('key', 'rim')])
    v = 1.0; hin = lambda f: -v*(min(f, f0)-1)/24+(-.0); weiter = lambda f: 0 if f < f0 else .222*min(1, (f-f0)/(t.N-f0))**.85
    wink = lambda f: math.atan(weiter(f)/(PIV-SEILX)); fang_stellen(D, wink, t.N); bahn(g, 'location', lambda f: (0, 0, hin(f)-weiter(f)), t.N)
    zs = lambda f: hin(f)+(stoss(f, f0, .006, 4, 2.) if f >= f0 else 0); ex, m = extraseil([(SEILX, -.060, z) for z in np.linspace(-6, 6, 60)], .012, 0, .05); laufen(m, zs, t.N)
    mz = .42; ma = gruppe([zyl(.021, .085, (SEILX, -.060, mz), 'plastik_weiss', n=40), zyl(.0225, .010, (SEILX, -.060, mz+.045), 'rot', n=40), zyl(.0225, .010, (SEILX, -.060, mz-.045), 'rot', n=40)]); bahn(ma, 'location', lambda f: (0, 0, zs(f)), t.N)
    st_ = box((.30, .012, .062), (-.085, .070, mz), 'rot', .004); st2 = box((.30, .012, .036), (-.085, .066, mz), 'plastik_weiss', .004)
    for q in (st_, st2): q.parent = g; q.matrix_parent_inverse = g.matrix_world.inverted()
    [box((.26, .05, .07), (0, .0, z), 'rahmen', .006) for z in np.arange(-5, 4, .75)]
    zc = hin(f0); p = pfeil((.27, -.30, zc+.86), (.27, -.30, zc+.42), .028, 'rot'); bahn(p, 'scale', lambda f: (1e-4 if f < f0+8 else 1, 1e-4 if f < f0+8 else 1, max(1e-4, st(f, f0+8, f0+16))), t.N); bahn(p, 'location', lambda f: (.27, -.30, zc+.86-.20*st(f, f0+8, t.N)-.03*abs(sin((f-f0)*.35))), t.N)
    def cam(f): z = hin(f-1.5 if f < f0 else f); u = st(f, f0, t.N); return A_((-.25, -3.25+.35*u, .30+z))+hand(f, .8)+(0, 0, stoss(f, f0, .02, 4, 2)), A_((.02, 0, .13+z))+hand(f+11, .8)
    fahrt(t.N, cam, 60)
def s7(t):
    f0 = t.wort('Hebel')-2; studio(s=.6, mitte=(-.1, 0, .0), key=1.1); D = fang(True, False, -2, 2); wink = lambda f: WMAX*(.10*st(f, 1, f0)+.72*st(f, f0, f0+9)+.05*stoss(f, f0+9, 1, 3, 1.6)+.10*st(f, f0+10, t.N)); fang_stellen(D, wink, t.N)
    zs = lambda f: (PIV-SEILX)*math.tan(wink(f)); ex, m = extraseil([(SEILX, -.060, z) for z in np.linspace(-2, 2, 60)], .0085, .24, .035); laufen(m, zs, t.N); laufen(D['schiene_m'], lambda f: 1.1*f/24, t.N)
    p = pfeil((SEILX-.0, -.13, -.02), (SEILX, -.13, .15), .011); bahn(p, 'scale', lambda f: (1e-4 if f < f0-3 else 1, 1e-4 if f < f0-3 else 1, max(1e-4, st(f, f0-3, f0+4))), t.N); bahn(p, 'location', lambda f: (SEILX, -.13, .0+zs(f)*.9), t.N)
    fahrt(t.N, lambda f: (A_((-.55, -1.95, .42))*(1-(q := st(f, 1, t.N)))+A_((-.40, -1.75, .33))*q+hand(f, .4), A_((-.085, 0, -.115))*(1-q)+A_((-.085, 0, -.075))*q+hand(f+8, .3)), 60)
def s8(t):
    f1 = t.wort('klemmen')+3; fe = t.wort('Schienen')+7; studio(s=.35, mitte=(0, 0, .1), key=1.15); D = fang(True, False, -3, 3); wink = lambda f: math.asin(min(.999, HUB*(.42+.18*st(f, 1, f1-9)+.40*st(f, f1-9, f1))/PIV)); fang_stellen(D, wink, t.N)
    v = lambda f: 1.4*(1 if f < f1 else max(0, 1-(f-f1)/(fe-f1))**1.2); W = np.cumsum([0]+[v(f)/24 for f in range(1, t.N+4)]); laufen(D['schiene_m'], lambda f: float(W[f]), t.N); ex, m = extraseil([(SEILX, -.060, z) for z in np.linspace(-2, 2, 60)], .0085, .24, .035)
    for s in (-1, 1): funken([(s*.016, .10+q*.045) for q in range(3)], f1, t.N, .16, -.05, 16, 5+s, 9, pi/2, fe-f1-2)
    r = lambda f, k: .006*sin(f*k)*(st(f, f1-1, f1+1)*(1-st(f, fe-2, fe+1)))+stoss(f, fe, .008, 4, 2.2)
    fahrt(t.N, lambda f: (A_((.10, -.86, .20))*(1-(q := st(f, 1, t.N+6)))+A_((-.035, -.62, .150))*q+hand(f, .25)+(r(f, 2.7), 0, r(f, 2.1)), A_((0, 0, .060))*(1-q)+A_((0, 0, .075))*q+hand(f+8, .2)+(r(f, 2.3)*.7, 0, r(f, 1.9))), 60)

# ================================================================= Elisha Otis 1854
FERTIG.update(balken=dict(farbe='#b97a3f', rau=.6, relief=.45, korn=8, fleck=.5, fleck_farbe='#8f5526'), bohle=dict(farbe='#d29a5c', rau=.6, relief=.4, korn=10, fleck=.45, fleck_farbe='#b07a3e'), eisen=dict(farbe='#3a4048', rau=.45, metall=.85, relief=.12, korn=50), federstahl=dict(farbe='#6f8296', rau=.28, metall=1.), zylinder=dict(farbe='#15161c', rau=.22, lack=.6), hutband=dict(farbe='#7a1420', rau=.45), halle=dict(farbe='#e9f3f1', rau=.6), halle2=dict(farbe='#cfe6ea', rau=.7), gold=dict(farbe='#e6b24a', rau=.25, metall=1.), beil=dict(farbe='#b4c0cc', rau=.32, metall=1.))
def halle():
    """bright exhibition hall: iron arches, glass bars, far away and pale"""
    farben(); studio('#7cc4ea', '#f3efe0', s=1.7, mitte=(0, 0, 1.6), key=1.1)
    for k, y in enumerate((5, 8.5, 12, 15.5)):
        m = 'halle' if k < 2 else 'halle2'; R = 3.6
        for rr, d in ((R, .10), (R-.55, .06)): schlauch([(rr*sin(a), y, 1.2+rr*cos(a)) for a in np.linspace(-pi/2, pi/2, 17)], d, m)
        for a in np.linspace(-pi/2, pi/2, 15): schlauch([(R*sin(a), y, 1.2+R*cos(a)), ((R-.55)*sin(a+.11), y, 1.2+(R-.55)*cos(a+.11))], .035, m)
        for s in (-1, 1): zyl(.16, 9, (s*(R-.28), y, -3.3), m); zyl(.26, .25, (s*(R-.28), y, 1.15), m)
    for a in np.linspace(-pi/2, pi/2, 13): schlauch([(3.6*sin(a), 5, 1.2+3.6*cos(a)), (3.6*sin(a), 17, 1.2+3.6*cos(a))], .045, 'halle')
    for z in (-.6, -1.0): box((9, .10, .12), (0, 12.2, z), 'halle2', .02)
ZT = .10; BX = .80          # pitch of the teeth, x of the tooth tips
def zahnschiene(z0=-1.6, z1=4.6):
    for s in (-1, 1):
        P = []; n0 = int(z0/ZT); n1 = int(z1/ZT)
        for i in range(n0, n1): P += [(s*(BX+.060), i*ZT), (s*BX, i*ZT-.002), (s*BX, i*ZT-.018)]        # flat top edge, slope below: the spring end rests on top
        P = [(s*(BX+.105), n0*ZT)]+[(q[0], q[1]) for q in P]+[(s*(BX+.105), (n1-1)*ZT)]; platte([P[::s]], -.055, .055, 'eisen', .003); box((.17, .20, z1-z0), (s*(BX+.185), 0, (z0+z1)/2), 'balken', .012)
        for z in np.arange(z0+.3, z1, .8): schraube((s*(BX+.185), -.10, z), .022, m='eisen')
def buehne():
    """open platform with posts, crossbeam and spring brackets"""
    O = []; a = O.append
    for i in range(7): a(box((1.50, .196, .045), (0, -.60+.2*i, -.022), 'bohle', .008))
    for y in (-.62, 0, .62): a(box((1.52, .10, .13), (0, y, -.112), 'balken', .012))
    a(box((1.54, .025, .16), (0, -.715, -.09), 'eisen', .006)); [a(schraube((q, -.728, -.09), .016, m='eisen')) for q in (-.65, -.3, 0, .3, .65)]
    for s in (-1, 1):
        a(box((.11, .12, 2.24), (s*.675, 0, 1.12), 'balken', .012)); a(box((.13, .145, .10), (s*.675, 0, .06), 'eisen', .006)); a(schraube((s*.675, -.075, .06), .018, m='eisen'))
        b = box((.07, .07, .50), (s*.51, 0, 2.03), 'balken', .01); b.rotation_euler = (0, s*rad(45), 0); a(b); a(box((.16, .15, .12), (s*.665, 0, 2.27), 'eisen', .006)); [a(schraube((s*(.665+q), -.078, 2.27), .016, m='eisen')) for q in (-.04, .04)]
        a(box((.05, .10, .10), (s*.46, 0, 2.375), 'eisen', .006)); a(box((.07, .15, .022), (s*.46, 0, 2.462), 'eisen', .005)); [a(zyl(.009, .13, (s*.46, y, 2.40), 'stahl', n=20)) for y in (-.06, .06)]
    a(box((1.52, .14, .17), (0, 0, 2.265), 'balken', .012)); return O
def blatt(b, N, f):
    """leaf spring: b(f) = bow 1 (rope pulls) .. 0 (released). Three leaves, ends grow outwards when it flattens"""
    O = []; n = 60
    for k, (l, w) in enumerate(((.835, .075), (.60, .070), (.36, .065))):
        def V(q, l=l, w=w, k=k):
            u = np.linspace(-1, 1, n); X = u*(l-.055*q*(l/.835)); Z = 2.440-.012*k+.225*q*(.5+.5*np.cos(np.clip(X/.62, -1.15, 1.15)*pi))-(.0*q); h = .0055; r = []
            for i in range(n):
                s = max(0, abs(X[i])-.74)*(k == 0); r += [(X[i], -w, Z[i]-h-s*0), (X[i], w, Z[i]-h), (X[i], w, Z[i]+h), (X[i], -w, Z[i]+h)]
            return A_(r)
        F = [(i*4+j, i*4+(j+1) % 4, i*4+4+(j+1) % 4, i*4+4+j) for i in range(n-1) for j in range(4)]+[(3, 2, 1, 0), (n*4-4, n*4-3, n*4-2, n*4-1)]; o = kern._mesh('blatt', V(b(f[0])), F, 'federstahl', False)
        if len(f) > 1: morph(o, [(q, V(b(q))) for q in f])
        O.append(o)
    s = [rohr(.052, .034, .030, (0, 0, 2.492), 'eisen', 'y', 48), box((.055, .17, .050), (0, 0, 2.430), 'eisen', .008), schraube((0, -.085, 2.43), .013, m='messing')]; g = gruppe(s); bahn(g, 'location', lambda q: (0, 0, .225*b(q)), N); return O+[g]
def otis(kopf=None):
    """Viktor as Otis: long black coat, red waistcoat, beard, cravat, top hat. Returns (person, hat group)"""
    import bpy, copy, actors, cast, people_a as PA; from mathutils import Matrix, Vector
    D = PA.VIKTOR_DRINNEN; O = dict(shoes=PA._SHOE_V, trousers=copy.deepcopy(D['trousers']), top=copy.deepcopy(D['top']), shirt=copy.deepcopy(D['shirt']), coat=copy.deepcopy(cast.OUTFITS['karim']['coat']))
    O['trousers']['mat'].update(color=(.09, .085, .08), color2=(.05, .05, .05)); O['top']['mat'].update(color=(.16, .03, .035), color2=(.22, .05, .05), melange=.1); O['coat']['mat'].update(color=(.022, .022, .028), color2=(.012, .012, .016))
    actors.CAST['viktor']['outfits']['gehrock'] = PA._by_dict(O); actors.CAST['viktor']['look']['beard'] = dict(style='full_short', color='darkbrown', grey=.35, seed=4, density=1.3, length=2.2)
    h = mensch('viktor', 'gehrock', loc=(0, .06), dreh=0); e = actors.eyes(h); c = Vector((e[0], e[1]+.088, e[2]+.085))
    hut = dreh([(0, .175), (.092, .175), (.099, .168), (.097, .150), (.092, .08), (.094, .012), (.100, .004), (.150, .010), (.156, .016), (.150, .000), (.100, -.008), (.090, -.012), (.086, .10), (0, .12)][::-1], 'zylinder', 96); band = dreh([(.0935, .012), (.0965, .014), (.0945, .046), (.0915, .046)], 'hutband', 96); g = gruppe([hut, band]); g.scale = (.97, 1.14, 1); a = gruppe([g]); a.location = c; a.rotation_euler = (rad(-5), 0, 0); bpy.context.view_layer.update()
    def an(o, bone): mw = o.matrix_world.copy(); o.parent = h.rig; o.parent_type = 'BONE'; o.parent_bone = bone; bpy.context.view_layer.update(); o.matrix_world = mw
    an(a, 'head'); y = e[1]; F = []           # cravat and buttons
    from mathutils.bvhtree import BVHTree; dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(h.parts['top'], dg); mw = h.parts['top'].matrix_world
    for i in range(6):
        z = e[2]-.29-.075*i; tr = bv.ray_cast(mw.inverted() @ Vector((e[0]*.3, -1, z)), Vector((0, 1, 0)))
        if tr[0] is not None: p = mw @ tr[0]; k = zyl(.0095, .007, (p[0], p[1]-.003, p[2]), 'gold', 'y', .002, 28); an(k, 'spine02')
    z = e[2]-.180; k = [kugel(.5, (s*.036, 0, .0), 'zylinder', (.066, .030, .040), 3) for s in (-1, 1)]+[kugel(.5, (0, -.006, 0), 'zylinder', (.030, .032, .030), 3)]; k += [platte([rund([(s*.004, -.004), (s*.050, -.075), (s*.018, -.090), (-s*.004, -.02)][::-s], .006)], -.004, .004, 'zylinder', .002) for s in (-1, 1)]; q = gruppe(k); q.location = (e[0]*.6, y-.018, z); bpy.context.view_layer.update(); an(q, 'neck01'); return h, g
def hanfseil(P, a, w, n, L, seed=2, r=.022): s = Seil(n, L, r, litzen=3, draehte=16, frans=min(.16, L*.8), steig=6.5, seed=seed, kern_=False, dick=.13, weit=1.1); o = s.bau(P, 0, 0, 'hanf'); return s, o
def s9(t):
    import motion as Mo; halle(); zahnschiene(); O = buehne(); O += blatt(lambda f: 1, t.N, [1]); s, o = hanfseil([(0, 0, z) for z in np.linspace(2.72, 5.2, 200)], 0, 0, 200, 2.48); O.append(o); h, hut = otis(); O.append(h.rig); g = gruppe(O); fo = t.wort('Otis'); ff = t.wort('Fangbremse'); fe = t.wort('Elisha')
    bahn(g, 'location', lambda f: (.006*sin(f*.16), 0, .010*sin(f*.23)-.85*(1-st(f, -14, 46))), t.N); Mo.set_pose(h, 'steht_hand_huefte', 0, mirror=True); Mo.idle(h, 0, t.N, seed=5); Mo.emotion(h, 'ueberheblich', 0); Mo.look(h, (.4, -3.5, 1.2), 0); Mo.look(h, (0, -4, 1.45), fe)
    import _poses; hutgriff = dict(space='head', at=(.165, -.075, .135), dir=(-.55, -.10, .82), palm=(-.80, .15, -.45), pole=(1, -.1, -.35), **_poses._h((22, 26, 30, 34), (8, 10, 12), 14)); hoch = dict(space='sh', at=(.10, -.20, .47), dir=(-.05, -.10, 1), palm=(-.4, -.9, 0), pole=(1, .2, -.4), **_poses.POINT)
    Mo.set_pose(h, 'steht_frei', fo-9, blend=10, arm_R=hutgriff); Mo.emotion(h, 'strahlt', fo); Mo.set_pose(h, 'steht_frei', ff-10, blend=9, arm_R=hoch, head=(-6, 0, 4)); Mo.look(h, (.0, -.5, 2.6), ff-8, head=.6, blend=6); Mo.look(h, (.1, -4, 1.4), t.N-9, head=.6); gesichtslicht((0, -.05, 1.68), 1.5)
    fahrt(t.N, lambda f: (A_((.85, -5.6, .80))*(1-(q := st(f, 1, t.N)))+A_((-.45, -5.0, 1.15))*q+hand(f, 1.2), A_((.02, 0, 1.45))*(1-q)+A_((0, 0, 1.78))*q+hand(f+9)), 60)
def s10(t):
    halle(); fk = t.wort('kappen')+1; zc = 0.; L = .60; r = .024; n = 90
    def lage(f, oben):
        if f < fk: d = .0022*sin(f*1.1); return biegen((0, 0, L if oben else -L), L, n, lambda u: 0*u+d*np.sin(u*pi)*4, 0, -1 if oben else 1)
        q = f-fk+1; return biegen((0, 0, L+.10*(1-exp(-q/3)) if oben else -L-.012*q*q-.02*q), L, n, (lambda u: -.9*u**2*exp(-q/6)*np.sin(q*1.0-2*u)-.15*u) if oben else (lambda u: -(.9*(1-exp(-q/3)))*u**1.5-.5*u*np.sin(q*.9)), .3, -1 if oben else 1)
    for oben, sd in ((True, 2), (False, 6)):
        s, o = hanfseil(lage(1, oben), 0, 0, n, L, sd, r); g = np.random.default_rng(sd).uniform(.5, 1, s.nw); lose = np.random.default_rng(sd+1).random(s.nw) < .10
        def zust(f): return s.v(lage(f, oben), 0 if f < fk else .8*(1-exp(-(f-fk+1)/1.6)), lose*(.35+.03*sin(f)) if f < fk else np.maximum(lose*.35, g*(1-exp(-(f-fk+1)/1.3))))
        V = [(f, zust(f)) for f in range(1, t.N+2)]; o.data.vertices.foreach_set('co', V[0][1].astype('f4').ravel()); morph(o, V)
    # felling axe: head with wedge shape, ash handle
    def kopf(u, v): a = 2*pi*u; return 0, 0, 0
    pr = [(-.150, .008, .093), (-.10, .013, .070), (-.02, .024, .046), (.05, .026, .044), (.085, .024, .046)]; V = []; F = []          # x, half thickness (z), half width (y)
    for q, d, w in pr: V += [(q, -w, -d), (q, w, -d), (q, w, d), (q, -w, d)]
    for i in range(len(pr)-1): F += [(i*4+j, i*4+4+j, i*4+4+(j+1) % 4, i*4+(j+1) % 4) for j in range(4)]
    F += [(0, 1, 2, 3), (len(pr)*4-1, len(pr)*4-2, len(pr)*4-3, len(pr)*4-4)]; kp = kern._mesh('axt', V, F, 'rot', False); import bmesh; b = bmesh.new(); b.from_mesh(kp.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(kp.data); b.free(); fase(kp, .003, 3)
    schneide = kern._mesh('schneide', [(-.2065, -.116, 0), (-.2065, .116, 0)]+[(-.150, y, z) for z in (-.008, .008) for y in (-.093, .093)], [(0, 1, 3, 2), (1, 0, 4, 5), (0, 2, 4), (1, 5, 3), (2, 3, 5, 4)], 'beil', False)
    st_ = schlauch([(.035, .12, 0), (.035, .0, 0), (.036, -.15, .0), (.042, -.35, .0), (.040, -.60, .0), (.050, -.80, 0)], .019, 'bohle', [.8, 1, .95, .9, 1, 1.2]); a = gruppe([kp, schneide, st_]); a.rotation_mode = 'XYZ'
    def ort(f):
        if f < fk-4: q = st(f, 1, fk-5); return .29+.04*q
        if f <= fk+1: q = (f-fk+4)/5; return .33-.41*q**1.6
        return -.08-.05*(1-exp(-(f-fk-1)/2))
    bahn(a, 'location', lambda f: (ort(f), 0, .015+.10*max(0, ort(f))), t.N); bahn(a, 'rotation_euler', lambda f: (rad(56), rad(-10)*max(0, ort(f))/.39-rad(2), 0), t.N)
    bahn_ = [(.0, 0)]; FERTIG['faser'] = dict(farbe='#e8c88c', rau=.8); g = random.Random(8)
    for i in range(46):
        ln = g.uniform(.012, .035); o = schlauch([(0, 0, 0), (ln*.5, .004, ln*.2), (ln, 0, 0)], .0009, 'faser'); v = A_([-g.uniform(-.6, 1.6), -g.uniform(.0, 1.), g.uniform(-.5, 1.2)])*.022; bahn(o, 'location', lambda f, v=v: tuple(v*max(0, f-fk)*(1-.02*max(0, f-fk))+A_([0, -.01, -.0009*max(0, f-fk)**2])), t.N); bahn(o, 'scale', lambda f: (1,)*3 if f >= fk else (1e-5,)*3, t.N); bahn(o, 'rotation_euler', lambda f, i=i: (f*.3+i, f*.4*(i % 3), i), t.N)
    fahrt(t.N, lambda f: (A_((.16, -1.12+.10*st(f, 1, fk), .10))+hand(f, .5)+(-stoss(f, fk, .022, 3, 2.2), 0, stoss(f, fk, .012, 3, 2.)), A_((.025, 0, -.075))+hand(f+4, .3)+(-stoss(f, fk, .016, 3, 2.4), 0, 0)), 60)
def s11(t):
    import motion as Mo; halle(); zahnschiene(); ff = t.wort('fiel')-1; fh = ff+5; O = buehne(); b = lambda f: 1 if f < ff else max(0, 1-(f-ff+1)/2.5) if f < ff+3 else .06*exp(-(f-ff-3)/4)*abs(sin((f-ff)*1.4)); O += blatt(b, t.N, list(range(ff-1, min(t.N, ff+20)))); h, hut = otis(); O.append(h.rig)
    s = Seil(80, .62, .022, litzen=3, draehte=16, frans=.13, steig=6.5, seed=6, kern_=False, dick=.13, weit=1.1); P = lambda f: biegen((0, 0, 2.525+.225*(b(f)-0)), .62, 80, lambda u: (1.6+1.35*st(f, 1, ff+10))*u**.9+.25*np.sin(f*.5-3*u)*u*exp(-f/22), .35); w = np.random.default_rng(1).uniform(.5, 1, s.nw); V = [(f, s.v(P(f), .8, w)) for f in range(1, t.N+2)]; o = s.bau(P(1), .8, w, 'hanf'); morph(o, V); O.append(o); g = gruppe(O)
    # spring end rests on a tooth after exactly one pitch: z of the spring end 2.4345 -> next tooth top below
    ende = math.floor((2.434-.02)/ZT)*ZT-2.434+.004; ende = ende if ende < -.05 else ende-ZT; sinkt = lambda f: 0 if f < ff else ende*min(1, ((f-ff)/(fh-ff))**2)+stoss(f, fh, .008, 3, 2.4)
    bahn(g, 'location', lambda f: (0, 0, sinkt(f)), t.N); Mo.set_pose(h, 'steht_frei', 0); Mo.set_pose(h, 'achselzucken', fh+12, blend=9); Mo.idle(h, 0, t.N, seed=5); Mo.emotion(h, 'ueberheblich', 0); Mo.emotion(h, 'geschockt', ff, .7, blend=3); Mo.emotion(h, 'strahlt', fh+9); Mo.look(h, (.1, -4, 1.6), 0); gesichtslicht((0, -.05, 1.62), 1.5)
    z0 = hut.location.copy(); T_ = 17
    bahn(hut, 'location', lambda f: (z0.x, z0.y, z0.z+(0 if f < fh-3 or f > fh+T_-3 else .17*4*(q := (f-fh+3)/T_)*(1-q))+stoss(f, fh+T_-3, .012, 3, 1.8)), t.N); bahn(hut, 'rotation_euler', lambda f: (0, rad(13)*st(f, fh-3, fh+T_-3)+rad(4)*stoss(f, fh+T_-3, 1, 4, 1.7), 0), t.N)
    for s_ in (-1, 1): funken([(s_*BX, 2.434+ende)], fh, t.N, .5, -.09, 12, 5+s_, 8)
    fahrt(t.N, lambda f: (A_((.60, -5.35+.35*st(f, fh, t.N), 1.60+sinkt(f-1)*.8))+hand(f, 1.1), A_((0, 0, 1.60+.06*st(f, fh, t.N)+sinkt(f-1)*.8))+hand(f+9)+(stoss(f, fh, .02, 4, 2), 0, stoss(f, fh, .05, 4, 2.1))), 60)
