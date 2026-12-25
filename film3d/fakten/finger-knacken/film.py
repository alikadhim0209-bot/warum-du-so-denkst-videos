"""Finger knacken: real hands -> glass hand -> cut-open knuckle joint -> bubble -> doctor -> glass hands -> sofa.
needs: pip install shapely scikit-image"""
from kern import *
from kern import _M, _mesh
import math, random
import bpy
from mathutils import Matrix, Vector
rnd = random.Random
# ================================================================= shaders
def _nt(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); return m, nt, p, nt.nodes.new, nt.links.new
def glashaut(farbe='#bfe9ff', rand='#ffffff', dichte=.10, randk=.75, name='glashaut'):
    """thin glass skin without refraction: clear in the middle, bright towards the silhouette, with highlights (cheap and clean)"""
    if name in _M: return _M[name]
    m, nt, p, N, L = _nt(name); nt.nodes.remove(p); out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL')
    lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.6; L(lw.outputs['Facing'], pw.inputs[0]); mr = N('ShaderNodeMapRange'); mr.inputs[3].default_value = dichte; mr.inputs[4].default_value = randk; L(pw.outputs[0], mr.inputs[0])
    geo = N('ShaderNodeNewGeometry'); bf = N('ShaderNodeMath'); bf.operation = 'MULTIPLY_ADD'; bf.inputs[1].default_value = -.75; bf.inputs[2].default_value = 1; L(geo.outputs['Backfacing'], bf.inputs[0]); fa = N('ShaderNodeMath'); fa.operation = 'MULTIPLY'; L(mr.outputs[0], fa.inputs[0]); L(bf.outputs[0], fa.inputs[1])
    tr = N('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (.93, .975, 1, 1); em = N('ShaderNodeEmission'); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb(farbe), 1); r.color_ramp.elements[1].color = (*rgb(rand), 1); L(lw.outputs['Facing'], r.inputs[0]); L(r.outputs[0], em.inputs[0]); em.inputs[1].default_value = .85
    gl = N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .12; a = N('ShaderNodeMixShader'); L(fa.outputs[0], a.inputs[0]); L(tr.outputs[0], a.inputs[1]); L(em.outputs[0], a.inputs[2]); b = N('ShaderNodeMixShader'); fr = N('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.35; q = N('ShaderNodeMath'); q.operation = 'MULTIPLY'; L(fr.outputs[0], q.inputs[0]); L(bf.outputs[0], q.inputs[1]); L(q.outputs[0], b.inputs[0]); L(a.outputs[0], b.inputs[1]); L(gl.outputs[0], b.inputs[2]); L(b.outputs[0], out.inputs[0])
    _M[name] = m; return m
def halo(name, farbe='#ffb21a', k=3.):
    """soft glowing ball: opaque in the middle, fades to nothing at the edge. nodes['k'].outputs[0] = strength (animate)"""
    m, nt, p, N, L = _nt(name); nt.nodes.remove(p); out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; i = N('ShaderNodeMath'); i.operation = 'SUBTRACT'; i.inputs[0].default_value = 1; L(lw.outputs['Facing'], i.inputs[1]); pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2; L(i.outputs[0], pw.inputs[0])
    v = N('ShaderNodeValue'); v.name = 'k'; v.outputs[0].default_value = 1.; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.use_clamp = True; L(pw.outputs[0], mu.inputs[0]); L(v.outputs[0], mu.inputs[1]); g = N('ShaderNodeNewGeometry'); nb = N('ShaderNodeMath'); nb.operation = 'MULTIPLY_ADD'; nb.inputs[1].default_value = -1; nb.inputs[2].default_value = 1; L(g.outputs['Backfacing'], nb.inputs[0]); m2 = N('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L(mu.outputs[0], m2.inputs[0]); L(nb.outputs[0], m2.inputs[1])
    t = N('ShaderNodeBsdfTransparent'); e = N('ShaderNodeEmission'); e.inputs[0].default_value = (*rgb(farbe), 1); e.inputs[1].default_value = k; x = N('ShaderNodeMixShader'); L(m2.outputs[0], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(e.outputs[0], x.inputs[2]); L(x.outputs[0], out.inputs[0]); return m
def glimmen(m, paare):
    v = m.node_tree.nodes['k'].outputs[0]
    for f, k in paare: v.default_value = k; v.keyframe_insert('default_value', frame=f)
# ================================================================= bones of the hand (metres)
def knochen(L, w, art, m='bein', n=40, k=44):
    """one hand bone along +Z (origin at its base), palm side = -X, width along Y. art: 'mhk' metacarpal | 'glied' phalanx | 'end' distal phalanx. w = width of the base"""
    S = np.linspace(0, 1, k); V = []
    g = lambda s, c, b: math.exp(-((s-c)/b)**2)
    for s in S:
        z = s*L
        if art == 'mhk': wy = .47+.55*g(s, -.02, .16)+.40*g(s, .90, .12); wx = .52+.50*g(s, -.02, .15)+.42*g(s, .88, .13); cx = .055*L*math.sin(math.pi*s)*.9-.10*w*g(s, .9, .12)
        elif art == 'glied': wy = .56+.46*g(s, .0, .17)+.26*g(s, .93, .11); wx = .42+.36*g(s, .0, .17)+.16*g(s, .92, .12); cx = .035*L*math.sin(math.pi*s)
        else: wy = .44+.58*g(s, .0, .20)+.24*g(s, .86, .16); wx = .34+.38*g(s, .0, .18)+.02*g(s, .86, .16); cx = .02*L*math.sin(math.pi*s)
        e0 = min(1, s/.055); e1 = min(1, (1-s)/(.10 if art != 'mhk' else .12)); cap = math.sqrt(max(0, 1-(1-e0)**2.4))*math.sqrt(max(0, 1-(1-e1)**2)); cap = max(cap, .02)
        for q in range(n):
            a = 2*math.pi*q/n; ca, sa = math.cos(a), math.sin(a); rx, ry = wx*w/2*cap, wy*w/2*cap; dz = 0
            if art != 'mhk' and art != 'end' and s > .80: gr = min(1, (s-.80)/.12); rx *= 1-.16*gr*math.exp(-(sa/.35)**2); dz = .035*L*gr*(abs(sa)**1.5-.5)*(e1 < 1)          # two condyles with a groove
            if art != 'mhk' and s < .06: dz = -.06*w*(1-e0)                                                                                                                    # hollow base
            if ca < 0 and .15 < s < .8: rx *= .86                                                                                                                                 # flat palm side
            V.append((cx+rx*ca, ry*sa, z+dz))
    F = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]+[tuple(range(n))[::-1], tuple((k-1)*n+i for i in range(n))]
    import kern; return kern._mesh('knochen', V, F, beinmat() if m == 'bein' else m)
def beinmat(): return mat('bein', '#f3e3bf', .42, sss=0, lack=.25, relief=.35, korn=220, fleck=.45, fleck_farbe='#dcc08a')
def kiesel(p, gr, seed, m=None):
    o = kugel(1, p, m or beinmat(), gr, 3); g = np.random.default_rng(seed); q = g.random(3)*6
    for v in o.data.vertices: c = v.co; v.co = c*(1+.13*math.sin(2.3*c.x+q[0])*math.sin(2.1*c.y+q[1])+.08*math.sin(3.1*c.z+q[2]))
    return o
BREITE = {1: .0150, 2: .0150, 3: .0155, 4: .0140, 5: .0125}
def skelett(h, side='L'):
    """bones placed on the rig of a MakeHuman hand, follow its pose. returns dict name -> object, joints = world points"""
    S = '.'+side; rig = h.rig; bpy.context.view_layer.update(); B = rig.data.bones; J = lambda n, t=False: np.array(B[n+S].tail_local if t else B[n+S].head_local)
    w = J('wrist'); f = J('finger3-1')-w; ac = J('finger2-1')-J('finger5-1'); pn = np.cross(f, ac); tip = J('finger3-3', True)-J('finger3-1'); f = f/np.linalg.norm(f); pn *= np.sign((tip-f*(tip @ f)) @ pn); pn /= np.linalg.norm(pn); ac = ac/np.linalg.norm(ac); obs = {}; gel = {}
    def setz(o, a, b, dors, bone):
        z = Vector(b-a).normalized(); x = Vector(dors); x = (x-z*x.dot(z)).normalized(); y = z.cross(x); M_ = Matrix((x, y, z)).transposed().to_4x4(); M_.translation = Vector(a); pb = rig.pose.bones[bone+S]; o.parent = rig; o.parent_type = 'BONE'; o.parent_bone = bone+S; bpy.context.view_layer.update(); o.matrix_world = rig.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ M_
    for k in range(1, 6):
        P = [J(f'finger{k}-{j}') for j in (1, 2, 3)]+[J(f'finger{k}-3', True)]; d = -pn if k > 1 else ac-pn*.45; bw = BREITE[k]; lift = -pn*.0025 if k > 1 else 0*pn
        if k > 1:
            a = w+f*.030+ac*(3.45-k)*.0105; b = P[0]+lift; e = (b-a)/np.linalg.norm(b-a); o = knochen(np.linalg.norm(b-a)+.0045, bw*1.05, 'mhk'); setz(o, a, b, d, 'wrist'); obs[f'm{k}'] = o
        for j in range(3):
            a, b = P[j]+lift*(1-.3*j), P[j+1]+lift*(.7-.3*j)*(j < 2); L_ = np.linalg.norm(b-a); e = (b-a)/L_; art = ('glied', 'glied', 'end')[j]
            if k == 1 and j == 0: art = 'mhk'
            s0, s1 = (.0062 if not (k == 1 and j == 0) else .001), (.0040 if j < 2 else -.0030)
            if j == 2: a0 = a+e*s0; b0 = b-e*.004
            else: a0 = a+e*s0; b0 = b+e*s1
            o = knochen(np.linalg.norm(b0-a0), bw*(1.02, .92, .78)[j], art); setz(o, a0, b0, d, f'finger{k}-{j+1}'); obs[f'f{k}{j+1}'] = o; gel[(k, j+1)] = (f'finger{k}-{j+1}'+S, a+e*.0015)
    for i, (u, v, gr) in enumerate([(.016, .014, (.0075, .006, .0065)), (.021, .003, (.0075, .0065, .010)), (.020, -.0075, (.0072, .0065, .0085)), (.012, -.0165, (.0062, .0062, .0065)), (.0045, .0095, (.0075, .0065, .0085)), (.0045, -.0025, (.0075, .0065, .0075)), (.0035, -.0135, (.0062, .006, .0065)), (.022, .0185, (.0065, .006, .0065))]):
        o = kiesel((0, 0, 0), (gr[1], gr[0], gr[2]), i); a = w+f*u*1.15+ac*v-pn*.002; setz(o, a, a+f, -pn, 'wrist'); o.scale = o.scale; o.matrix_world = o.matrix_world @ Matrix.Diagonal((gr[1], gr[0], gr[2], 1)); obs[f'c{i}'] = o
    e = J('lowerarm01'); A = (e-w)/np.linalg.norm(e-w)
    for n, s, r in (('speiche', .011, 1.35), ('elle', -.013, .95)):        # forearm stumps
        o = knochen(.12, .021*r, 'mhk'); a = w+ac*s+A*.003-pn*.002; setz(o, a, a+A, -pn, 'lowerarm02'); obs[n] = o
    return obs, gel
def gelenkpunkt(h, gel, k, j=1):
    b, p = gel[(k, j)]; pb = h.rig.pose.bones[b]; return h.rig.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ Vector(p)
# ================================================================= the knuckle joint, cut lengthwise (1 unit = 1 cm; z up = finger tip, -x = back of the hand, +x = palm side, cut plane y = 0, camera at -y)
from shapely.geometry import Polygon, LineString, Point, MultiPolygon
from shapely import prepared, contains_xy
from shapely.ops import unary_union
sm = lambda a, b, x: (lambda u: u*u*(3-2*u))(np.clip((x-a)/(b-a), 0, 1))
RK, KN, SP0 = .75, .10, .055          # radius of the metacarpal head, cartilage thickness, gap at rest (all enlarged, radius true: 7 mm)
def glattpoly(P, n=8, zu=True):       # closed smooth curve through points (catmull rom)
    P = np.asarray(P, float); Q = []; k = len(P)
    for i in range(k):
        a, b, c, d = P[i-1], P[i], P[(i+1) % k], P[(i+2) % k]
        for t in np.linspace(0, 1, n, endpoint=False): Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return Q
def bogenpkt(c, r, a0, a1, n): return [(c[0]+r*math.cos(a), c[1]+r*math.sin(a)) for a in np.radians(np.linspace(a0, a1, n))]
def _formen():
    """outlines at rest. phalanx in its own place (gap SP0)"""
    F = {}; UN, OB = -4.2, 4.6
    kopf = bogenpkt((0, 0), RK, 205, -42, 40); hals = [(.60, -.72), (.50, -1.05), (.44, -1.7), (.43, -2.6), (.46, UN)]; F['mhk'] = Polygon(kopf+hals+[(-.50, UN), (-.47, -2.6), (-.47, -1.6), (-.52, -.95), (-.63, -.55)]).buffer(.03).buffer(-.03)
    r = RK+SP0; R2 = 1.02; cz = r+KN*0-R2             # shallower socket: radius 10 mm
    pf = bogenpkt((0, cz), R2, 137, 47, 30)           # joint surface of the phalanx, from the back to the palm
    F['ph'] = Polygon([(-.80, pf[0][1]+.10)]+pf[1:-1]+[(.80, pf[-1][1]+.10), (.72, 1.12), (.52, 1.42), (.41, 1.95), (.37, 2.8), (.39, OB), (-.41, OB), (-.40, 2.8), (-.44, 1.95), (-.55, 1.45), (-.74, 1.15)]).buffer(.045).buffer(-.045)
    o = Polygon(bogenpkt((0, 0), RK+.001, 196, -36, 50)+bogenpkt((0, 0), RK-KN, -30, 188, 50)).buffer(.02).buffer(-.02).intersection(F['mhk'].buffer(.004)); F['kn_u'] = o
    band = Polygon(bogenpkt((0, cz), R2-.05, 140, 44, 40)+bogenpkt((0, cz), R2+KN, 46, 138, 40)); F['kn_o'] = band.intersection(F['ph'].buffer(.002)).buffer(-.012).buffer(.012)
    for k in ('kn_u', 'kn_o'):
        if F[k].geom_type != 'Polygon': F[k] = max(F[k].geoms, key=lambda g: g.area)
    # inside of the joint: fluid space with a fold on both sides
    F['raum'] = Polygon(glattpoly([(-.70, .86), (-.90, .80), (-.95, .45), (-.89, .05), (-.74, -.32), (-.60, -.42), (.60, -.60), (.78, -.45), (.90, -.05), (.95, .40), (.90, .78), (.70, .88), (0, 1.2)])).union(Polygon(bogenpkt((0, 0), .92, 150, 30, 20))).buffer(.03).buffer(-.03)
    F['syn'] = F['raum'].buffer(.055); F['kap'] = Polygon(glattpoly([(-.60, 1.62), (-.88, 1.22), (-1.06, .80), (-1.09, .30), (-.99, -.25), (-.72, -.82), (-.55, -1.12), (.55, -1.35), (.78, -.98), (1.02, -.45), (1.10, .10), (1.10, .80), (.92, 1.25), (.60, 1.62)])).union(F['syn'].buffer(.05))
    F['platte'] = Polygon(glattpoly([(.78, 1.20), (.93, .80), (.97, .35), (.95, -.10), (.84, -.55), (.80, -.95), (.90, -1.02), (1.06, -.60), (1.17, -.05), (1.19, .55), (1.12, 1.05), (.94, 1.36)]))
    zz = np.linspace(UN, OB, 60)
    xh = lambda z: -1.28-.13*np.exp(-((z-.1)/.8)**2)+.10*sm(.8, 2.6, z)+.030*np.sin(z*9)*np.exp(-((z-.2)/.7)**2); xp = lambda z: 1.92-.13*sm(-.6, .9, z)+.10*np.exp(-((z-2.4)/.9)**2)-.10*np.exp(-((z-1.12)/.22)**2)
    st = lambda a, b: Polygon([(a(z), z) for z in zz]+[(b(z), z) for z in zz[::-1]])
    F['haut'] = st(xh, xp); F['leder'] = st(lambda z: xh(z)+.045, lambda z: xp(z)-.055); F['fett'] = st(lambda z: xh(z)+.15, lambda z: xp(z)-.17)
    s0 = lambda z: -1.165+.045*np.exp(-((z-.3)/.9)**2)*-1+.40*sm(1.0, 2.6, z)*.55+.05*sm(-.8, -3, z); F['streck'] = st(lambda z: s0(z)-.05, lambda z: s0(z)+.05)
    b0 = lambda z: 1.30-.16*sm(.7, 2.6, z)-.06*sm(-.6, -2.5, z); F['beuge1'] = st(lambda z: b0(z)-.075, lambda z: b0(z)+.065); F['beuge2'] = st(lambda z: b0(z)+.095, lambda z: b0(z)+.245)
    return F
_F = {}
def formen():
    if not _F: _F.update(_formen())
    return _F
def _ring(P, ds):
    L = P.exterior; n = max(8, int(L.length/ds)); q = np.array([L.interpolate(i/n, normalized=True).coords[0] for i in range(n)]); d = np.roll(q, -1, 0)-np.roll(q, 1, 0); d /= np.linalg.norm(d, axis=1)[:, None]+1e-9; no = np.stack([-d[:, 1], d[:, 0]], 1)
    return q, no*(1 if Polygon(q).exterior.is_ccw else -1)          # inward normals
def platte(name, P, m, y=0., tiefe=.25, b=.014, ds=.035, gitter=.07, rel=None):
    """flat tissue layer: polygon in the cut plane with a small rounded rim, `tiefe` deep. Front face has inner points, so it can be bent. rel(x, z) = extra height of the face"""
    from scipy.spatial import Delaunay; obs = []; V = []; F_ = []; vf = []; ff = []
    for G in (P.geoms if P.geom_type == 'MultiPolygon' else [P]):
        if G.area < 1e-3: continue
        rings = [Polygon(G.exterior)]+[Polygon(r) for r in G.interiors]; R2 = []
        for ri, R in enumerate(rings):
            q, no = _ring(R, ds); no = no if ri == 0 else -no; n = len(q); o = len(V)
            for off, yy in ((0, y+tiefe), (0, y+b), (b*.3, y+b*.3), (b, y)): V += [(x, yy, z) for x, z in q+no*off]
            for k in range(3): F_ += [(o+k*n+i, o+k*n+(i+1) % n, o+(k+1)*n+(i+1) % n, o+(k+1)*n+i) for i in range(n)]
            R2.append(q+no*b)
        inner = G.buffer(-b*1.05); x0, z0, x1, z1 = G.bounds; g = np.stack(np.meshgrid(np.arange(x0, x1, gitter), np.arange(z0, z1, gitter)), -1).reshape(-1, 2)+np.random.default_rng(1).uniform(-.2, .2, (len(np.arange(x0, x1, gitter))*len(np.arange(z0, z1, gitter)), 2))*gitter; ig = G.buffer(-b-gitter*.45); g = g[contains_xy(ig, g[:, 0], g[:, 1])] if len(g) and not ig.is_empty else np.zeros((0, 2))
        Q = np.concatenate(R2+[g]); T = Delaunay(Q).simplices; c = Q[T].mean(1); pr = G.buffer(-b*.9); T = T[contains_xy(pr, c[:, 0], c[:, 1])]; o = len(vf); nb = sum(map(len, R2)); h = np.zeros(len(Q))
        if rel is not None: h[nb:] = rel(Q[nb:, 0], Q[nb:, 1])
        vf += [(x, y-hh, z) for (x, z), hh in zip(Q, h)]; a = Q[T]; e1, e2 = a[:, 1]-a[:, 0], a[:, 2]-a[:, 0]; s = e1[:, 0]*e2[:, 1]-e1[:, 1]*e2[:, 0]; ff += [tuple(o+t) if ss > 0 else tuple(o+t[::-1]) for t, ss in zip(T, s)]
    k = len(V); return _mesh(name, V+vf, F_+[tuple(k+i for i in f) for f in ff], m)
def rueckseite(name, P, m, tiefe=1., n=26, y=0.):
    """rounded back of a cut body: the outline shrinks towards the middle line while it goes back"""
    q, no = _ring(P, .05); c = P.representative_point(); V = []; F_ = []; N = len(q); mitte = np.array([[x*.0+0, z] for x, z in q])
    for a in np.linspace(0, math.pi/2, n): V += [(x*math.cos(a), y+tiefe*math.sin(a)*min(1, abs(x)*2), z) for x, z in q]
    F_ = [(j*N+i, (j+1)*N+i, (j+1)*N+(i+1) % N, j*N+(i+1) % N) for j in range(n-1) for i in range(N)]; return _mesh(name, V, F_, m)
def kuppel(name, c, r, a0, a1, m, n=60, k=40, rund=1.):
    """part of a sphere behind the cut plane (joint surface)"""
    V = []; F_ = []
    for j in range(k):
        for a in np.radians(np.linspace(a0, a1, n)): p = math.pi/2*j/(k-1)*rund; x, z = r*math.cos(a), r*math.sin(a); V.append((c[0]+x*math.cos(p), r*math.sin(p)*max(0, math.cos(a))**0*math.sqrt(max(0, x*x))/r, c[1]+z))
    return _mesh(name, V, [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(k-1) for i in range(n-1)], m)
def drehhaelfte(name, prof, m, n=40, flach=1.):
    """half of a body of revolution about the z axis behind the cut plane, prof = [(x, z)] on the +x side; left side mirrored"""
    V = [(x*math.cos(a), flach*abs(x)*math.sin(a), z) for a in np.linspace(0, math.pi, n) for x, z in prof]; k = len(prof); return _mesh(name, V, [(j*k+i, (j+1)*k+i, (j+1)*k+i+1, j*k+i+1) for j in range(n-1) for i in range(k-1)], m)
def _schwamm(name, P, seed=1, zelle=.115, tiefe=.16, y0=-.004):
    """real spongy bone: distorted open lattice (marching cubes) inside the outline, denser near the joint"""
    from skimage.measure import marching_cubes; h = .017; x0, z0, x1, z1 = P.bounds; X = np.arange(x0-2*h, x1+2*h, h); Z = np.arange(z0-2*h, z1+2*h, h); Y = np.arange(0, tiefe+h, h); xx, yy, zz = np.meshgrid(X, Y, Z, indexing='ij'); g = np.random.default_rng(seed); ph = g.random(12)*6.28
    wa = lambda i, a, b: .035*np.sin(a*9+ph[i])*np.cos(b*7+ph[i+1])+.018*np.sin(a*23+b*17+ph[i+2]); k = 2*math.pi/(zelle*2); u, v, w = xx+wa(0, zz, yy), yy+wa(3, xx, zz), (zz+wa(6, xx, yy))*.72
    f = np.sin(k*u)*np.cos(k*v)+np.sin(k*v)*np.cos(k*w)+np.sin(k*w)*np.cos(k*u)+.25*np.sin(k*1.7*u+ph[9])*np.sin(k*1.9*w+ph[10]); dg = np.abs(zz-RK); dick = .52+.38*np.exp(-(dg/.55)**2); F3 = dick-np.abs(f)
    from scipy.ndimage import distance_transform_edt; ins = contains_xy(P, xx[:, 0].ravel(), zz[:, 0].ravel()).reshape(len(X), len(Z)); sd = (distance_transform_edt(ins)-distance_transform_edt(~ins))*h; F3 = np.minimum(F3, sd[:, None]*14); F3 = np.pad(F3, ((0, 0), (1, 0), (0, 0)), constant_values=-.6); ve, fa, _, _ = marching_cubes(F3, 0, spacing=(h, h, h)); ve += (X[0], y0-h, Z[0]); return _mesh(name, ve, fa[:, ::-1], M_('schwamm'))
def M_(n):
    if n in _M: return _M[n]
    D = dict(rinde=dict(farbe='#f7ecd0', rau=.38, lack=.35, relief=.12, korn=14, fleck=.2, fleck_farbe='#ead7a8'), schwamm=dict(farbe='#f2dfb4', rau=.5, lack=.15, relief=.1, korn=30, fleck=.3, fleck_farbe='#e2bf86'), mark=dict(farbe='#b8432f', rau=.35, lack=.5, relief=.3, korn=8, fleck=.5, fleck_farbe='#d98a4a'), knorp=dict(farbe='#cfe9f5', rau=.10, lack=1., sss=0, fleck=.18, korn=8, fleck_farbe='#b9dcee'),
     haut_o=dict(farbe='#e0a283', rau=.45, relief=.35, korn=9, fleck=.25, fleck_farbe='#d28f72'), haut_s=dict(farbe='#c98768', rau=.5), leder=dict(farbe='#f0a78f', rau=.36, lack=.3, relief=.3, korn=10, fleck=.4, fleck_farbe='#e58874'), kap=dict(farbe='#ead9cc', rau=.35, lack=.4, relief=.35, korn=7, fleck=.35, fleck_farbe='#d9b8a8'), syn=dict(farbe='#e8606c', rau=.18, lack=.9, relief=.25, korn=9, fleck=.4, fleck_farbe='#f08a8c'), faser=dict(farbe='#e4e6df', rau=.35, lack=.4, relief=.3, korn=6, fleck=.3, fleck_farbe='#c9d2cf'))
    if n == 'fett': return mat('fett', '#f8c64e', .28, lack=.5, relief=.12, korn=10, fleck=.35, fleck_farbe='#f3ab35')
    if n == 'sehne':          # fibres along the finger
        m, nt, p, N, L = _nt('sehne'); tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (26, 26, 1.1); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.; nz.inputs['Detail'].default_value = 4; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], nz.inputs['Vector']); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = (*rgb('#c9cfd2'), 1); r.color_ramp.elements[1].color = (*rgb('#fbfaf4'), 1); L(nz.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .02; L(nz.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = .28; p.inputs['Coat Weight'].default_value = .5; _M[n] = m; return m
    return mat(n, **D[n])
def fluidmat(name='saft', farbe='#ffe98f', alpha=.46):
    """clear, slightly yellow joint fluid as a thin sheet: tinted, strong wet highlights. value node 'fuell' = x up to which it has flowed (object space)"""
    m, nt, p, N, L = _nt(name); I = p.inputs; I['Base Color'].default_value = (*rgb(farbe), 1); I['Roughness'].default_value = .06; I['Coat Weight'].default_value = 1; I['Emission Color'].default_value = (*rgb('#ffe27a'), 1); I['Emission Strength'].default_value = .22
    tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.name = 'lauf'; mp.inputs['Scale'].default_value = (2.2, 1, 7); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 2; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], nz.inputs['Vector']); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .55; b.inputs['Distance'].default_value = .05; L(nz.outputs[0], b.inputs['Height']); L(b.outputs[0], I['Normal'])
    sx = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sx.inputs[0]); v = N('ShaderNodeValue'); v.name = 'fuell'; v.outputs[0].default_value = 9.; lt = N('ShaderNodeMath'); lt.operation = 'LESS_THAN'; L(sx.outputs[0], lt.inputs[0]); L(v.outputs[0], lt.inputs[1]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = alpha; L(lt.outputs[0], mu.inputs[0]); L(mu.outputs[0], I['Alpha']); return m
class Gelenk:
    """the whole cut model. werte(f) -> dict(g=extra gap in cm, b=bend in degrees, e=necking of the soft tissue 0..1, z=tremble)"""
    def __init__(s, werte, haut=True, tiefe=1.35):
        F = formen(); s.F = F; s.werte = werte; s.weich = []; s.fest = bpy.data.objects.new('glied', None); bpy.context.scene.collection.objects.link(s.fest); s.saft = fluidmat()
        kn = lambda z: 1.; U = F['mhk']; O = F['ph']; ku, ko = F['kn_u'], F['kn_o']; d = lambda a, *b: a.difference(unary_union(b)); eps = .008
        st = [F['streck'], F['beuge1'], F['beuge2']]; kap, syn, raum = F['kap'], F['syn'], F['raum']; pl = F['platte']; kno = unary_union([U, O])
        rng = np.random.default_rng(3); fx = rng.uniform((-1.5, -4.3), (2.1, 4.7), (900, 2)); from scipy.spatial import cKDTree; tr = cKDTree(fx)
        def lappen(x, z): D, _ = tr.query(np.stack([x, z], 1), 2); return .045*np.sqrt(np.clip((D[:, 1]-D[:, 0])/.10, 0, 1))
        if haut:
            s._w(rueckseite('haut_aussen', F['haut'], M_('haut_o'), tiefe)); s._w(platte('haut', d(F['haut'], F['leder']), M_('haut_s'), 0, .1)); s._w(platte('leder', d(F['leder'], F['fett']), M_('leder'), .0, .1))
            s._w(platte('fett', d(F['fett'], kap, *[q.buffer(eps) for q in st], kno, pl), M_('fett'), .02, .15, gitter=.026, rel=lappen))
            for q, y in zip(st, (0, 0, 0)): s._w(platte('sehne', d(q, pl, kap), M_('sehne'), -.012, .15))
        s._w(platte('kapsel', d(kap, syn, kno.buffer(eps), pl), M_('kap'), -.004, .5)); s._w(platte('innenhaut', d(syn, raum, kno.buffer(eps), pl.buffer(eps)), M_('syn'), -.012, .4)); s._w(platte('faserplatte', d(pl, syn, kno), M_('faser'), -.014, .3))
        s._w(s._mulde(d(raum, Point(0, 9))))                                                                     # pink back wall of the joint space
        # bones: shell, spongy inside, cartilage
        for nm, B, K, ob in (('u', U, ku, None), ('o', O, ko, s.fest)):
            inn = d(B, K).buffer(-.075); inn = max(inn.geoms, key=lambda g: g.area) if inn.geom_type != 'Polygon' else inn; P = [platte('rinde', d(d(B, K.buffer(.004)), inn), M_('rinde'), -.03, .3), platte('mark', inn.buffer(.02), M_('mark'), .115, .05), s._schwammobj(nm, inn), platte('knorpel', K, M_('knorp'), -.036, .2, b=.022)]
            if ob:
                for q in P: q.parent = ob
        q = drehhaelfte('kopf', bogenpkt((0, 0), RK-.002, 90, -36, 40)+[(.60, -.72), (.50, -1.05), (.45, -1.7), (.45, -4.2)], M_('knorp')); cz = RK+SP0-1.02; p = drehhaelfte('pfanne', bogenpkt((0, cz), 1.02+.001, 90, 47, 30)+[(.79, .95), (.72, 1.12), (.52, 1.42), (.41, 1.95), (.38, 4.6)], M_('knorp')); p.parent = s.fest
        s.sheet = s._w(platte('saft', d(raum, U.buffer(-.01), O.buffer(-.01)), s.saft, .03, .01, b=.004, gitter=.03, rel=lambda x, z: 0*x)); s._bind()
        bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: s.stelle(sc.frame_current)); s.stelle(1)
    def _w(s, o): s.weich.append(o); return o
    def _schwammobj(s, nm, inn):          # cached on disk, takes seconds
        p = f'{W}/finger-knacken/_schwamm_{nm}.npz'
        if os.path.exists(p): z = np.load(p); return _mesh('schwamm', z['v'], z['f'], M_('schwamm'))
        o = _schwamm('schwamm', inn, 1+(nm == 'o')); v = np.array([q.co for q in o.data.vertices]); f = np.array([list(q.vertices) for q in o.data.polygons]); os.makedirs(os.path.dirname(p), exist_ok=True); np.savez(p, v=v, f=f); return o
    def _mulde(s, P):
        q, no = _ring(P.buffer(.012), .05); c = np.array([0, .3]); N = len(q); V = []; n = 14
        for a in np.linspace(0, 1, n): V += [(x, .02+.95*math.sin(a*math.pi/2), z) for x, z in c+(q-c)*math.cos(a*math.pi/2)]
        return _mesh('mulde', V, [(j*N+i, j*N+(i+1) % N, (j+1)*N+(i+1) % N, (j+1)*N+i) for j in range(n-1) for i in range(N)], M_('syn'))
    def _bind(s):
        import shapely; s.R = []
        for o in s.weich:
            v = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3).astype(float); pts = shapely.points(v[:, 0], v[:, 2]); a = shapely.distance(s.F['mhk'].buffer(-.02), pts); b = shapely.distance(s.F['ph'].buffer(-.02), pts); w = a/(a+b+1e-6); w = np.where(v[:, 2] > 2.6, 1, np.where(v[:, 2] < -1.8, 0, w)); w = np.clip(w, 0, 1); f = sm(.0, 1., w)*.6+w*.4; s.R.append((o, v, f, np.exp(-((v[:, 2]-.82)/.42)**2)*sm(.75, 1.15, np.abs(v[:, 0]))))
    def stelle(s, f):
        q = dict(g=0, b=0, e=0, z=0); q.update(s.werte(f)); s.q = q; b = math.radians(q['b']); s.fest.rotation_euler = (0, b, 0); s.fest.location = (q['g']*math.sin(b)+q['z'], 0, q['g']*math.cos(b))
        for o, v, w, h in s.R:
            a = w*b; x = v[:, 0]*(1-q['e']*h); z = v[:, 2]; c, si = np.cos(a), np.sin(a); X = x*c+z*si; Z = -x*si+z*c; r = np.stack([X+w*q['g']*math.sin(b)+w*q['z'], v[:, 1], Z+w*q['g']*math.cos(b)], 1); o.data.vertices.foreach_set('co', r.astype('f4').ravel()); o.data.update()
# ================================================================= real hands
LINKS = dict(contacts={}, wrist=(0, 0, 0), dir=(.0, .0, 1), palm=(0, 1, .0), side='L', curl={1: (30, -14, 2, 2), 2: (9, 3, 8, 5), 3: (0, -2, 2, 1), 4: (-5, 5, 9, 6), 5: (-14, 8, 12, 8)}, who='mann', sleeve='#1f6f74', seed=4)
def linke(glas=False, **kw):
    from props_hand import hand; h = hand(**{**LINKS, **kw}); return h
def rechte(**kw):
    from props_hand import hand
    return hand(**{**dict(contacts={1: (-.018, -.040, .205)}, wander=False, wrist=(.088, .024, .180), dir=(-1, -.10, .02), palm=(.10, -1, 0), side='R', curl={1: (10, 20, 30, 25), 2: (0, 62, 88, 48), 3: (0, 66, 90, 50), 4: (0, 70, 92, 52), 5: (0, 74, 92, 52)}, who='mann', sleeve='#1f6f74', seed=4), **kw})
def s1(t):
    studio(s=.13, mitte=(0, 0, .10)); l = linke(); r = rechte(); gesichtslicht((0, 0, .1), .35)
    kamera([(1, (.0, -.62, .16), (.012, 0, .095)), (t.N, (0, -.55, .15), (.012, 0, .10))], 58)
def s2(t):
    studio(s=.13, mitte=(0, 0, .10)); h = linke(); g, gel = skelett(h); h.body.data.materials.clear(); h.body.data.materials.append(glashaut())
    for o in list(bpy.data.objects):
        if o.name.startswith('aermel'): o.hide_render = True
    kamera([(1, (.0, -.62, .16), (.012, 0, .095)), (t.N, (0, -.55, .15), (.012, 0, .10))], 58)
def s3(t):
    studio(s=2.2, mitte=(0, 0, .5)); fk = t.wort('Gelenk'); N = t.N
    G = Gelenk(lambda f: dict(b=16*math.sin(math.pi*np.clip((f-4)/(N*.62), 0, 1))**2)); kamera([(1, (-1.6, -11.5, 2.0), (.28, 0, .75)), (N, (1.0, -8.6, 1.5), (.2, 0, .8))], 62)
