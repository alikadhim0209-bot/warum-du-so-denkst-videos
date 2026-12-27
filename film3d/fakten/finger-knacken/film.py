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
    m, nt, p, N, L = _nt(name); nt.nodes.remove(p); out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; i = N('ShaderNodeMath'); i.operation = 'SUBTRACT'; i.inputs[0].default_value = 1; L(lw.outputs['Facing'], i.inputs[1]); pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 3.6; L(i.outputs[0], pw.inputs[0])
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
        if art == 'mhk': wy = .47+.55*g(s, -.02, .16)+.50*g(s, .935, .085); wx = .52+.50*g(s, -.02, .15)+.52*g(s, .93, .09); cx = .055*L*math.sin(math.pi*s)*.9-.10*w*g(s, .9, .12)
        elif art == 'glied': wy = .56+.46*g(s, .0, .17)+.26*g(s, .93, .11); wx = .42+.36*g(s, .0, .17)+.16*g(s, .92, .12); cx = .035*L*math.sin(math.pi*s)
        else: wy = .44+.58*g(s, .0, .20)+.24*g(s, .86, .16); wx = .34+.38*g(s, .0, .18)+.02*g(s, .86, .16); cx = .02*L*math.sin(math.pi*s)
        e0 = min(1, s/.055); e1 = min(1, (1-s)/(.10 if art != 'mhk' else .105)); cap = math.sqrt(max(0, 1-(1-e0)**2.4))*math.sqrt(max(0, 1-(1-e1)**2)); cap = max(cap, .02)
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
            a = w+f*.030+ac*(3.45-k)*.0105; b = P[0]+lift; e = (b-a)/np.linalg.norm(b-a); o = knochen(np.linalg.norm(b-a)+.0036, bw*1.05, 'mhk'); setz(o, a, b, d, 'wrist'); obs[f'm{k}'] = o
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
        o = knochen(.20, .021*r, 'mhk'); a = w+ac*s+A*.003-pn*.002; setz(o, a, a+A, -pn, 'lowerarm02'); obs[n] = o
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
        Q = np.concatenate(R2+[g]); T = Delaunay(Q).simplices; c = Q[T].mean(1); pr = G.buffer(-b*.6); T = T[contains_xy(pr, c[:, 0], c[:, 1])]; o = len(vf); nb = sum(map(len, R2)); h = np.zeros(len(Q))
        if rel is not None: h[nb:] = rel(Q[nb:, 0], Q[nb:, 1])
        vf += [(x, y-hh, z) for (x, z), hh in zip(Q, h)]; a = Q[T]; e1, e2 = a[:, 1]-a[:, 0], a[:, 2]-a[:, 0]; s = e1[:, 0]*e2[:, 1]-e1[:, 1]*e2[:, 0]; ok = np.abs(s) > .06*np.maximum((e1**2).sum(1), (e2**2).sum(1))*.2; T, s = T[ok], s[ok]; ff += [tuple(o+t) if ss > 0 else tuple(o+t[::-1]) for t, ss in zip(T, s)]
    k = len(V); o = _mesh(name, V+vf, F_+[tuple(k+i for i in f) for f in ff], m)
    if rel is None: o.data.polygons.foreach_set('use_smooth', [min(p.vertices) < k for p in o.data.polygons])       # flat face: thin triangles would cancel the vertex normals (black spots)
    return o
def rueckseite(name, P, m, tiefe=1., n=26, y=0.):
    """rounded back of a cut body: the outline shrinks towards the middle line while it goes back"""
    q, no = _ring(P, .05); c = P.representative_point(); V = []; F_ = []; N = len(q); mitte = np.array([[x*.0+0, z] for x, z in q])
    for a in np.linspace(0, math.pi/2, n): V += [(.3+(x-.3)*math.cos(a), y+tiefe*math.sin(a), z) for x, z in q]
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
def _schwamm(name, P, seed=1, zelle=.115, tiefe=.16, y0=-.055):
    """real spongy bone: distorted open lattice (marching cubes) inside the outline, denser near the joint"""
    from skimage.measure import marching_cubes; h = .017; x0, z0, x1, z1 = P.bounds; X = np.arange(x0-2*h, x1+2*h, h); Z = np.arange(z0-2*h, z1+2*h, h); Y = np.arange(0, tiefe+h, h); xx, yy, zz = np.meshgrid(X, Y, Z, indexing='ij'); g = np.random.default_rng(seed); ph = g.random(12)*6.28
    wa = lambda i, a, b: .035*np.sin(a*9+ph[i])*np.cos(b*7+ph[i+1])+.018*np.sin(a*23+b*17+ph[i+2]); k = 2*math.pi/(zelle*2); u, v, w = xx+wa(0, zz, yy), yy+wa(3, xx, zz), (zz+wa(6, xx, yy))*.72
    f = np.sin(k*u)*np.cos(k*v)+np.sin(k*v)*np.cos(k*w)+np.sin(k*w)*np.cos(k*u)+.25*np.sin(k*1.7*u+ph[9])*np.sin(k*1.9*w+ph[10]); dg = np.abs(zz-RK); dick = .52+.38*np.exp(-(dg/.55)**2); F3 = dick-np.abs(f)
    from scipy.ndimage import distance_transform_edt; ins = contains_xy(P, xx[:, 0].ravel(), zz[:, 0].ravel()).reshape(len(X), len(Z)); sd = (distance_transform_edt(ins)-distance_transform_edt(~ins))*h; F3 = np.minimum(F3, sd[:, None]*14); F3 = np.pad(F3, ((0, 0), (1, 0), (0, 0)), constant_values=-.6); ve, fa, _, _ = marching_cubes(F3, 0, spacing=(h, h, h)); ve += (X[0], y0-h, Z[0]); return _mesh(name, ve, fa[:, ::-1], M_('schwamm'))
def M_(n):
    if n in _M: return _M[n]
    D = dict(rinde=dict(farbe='#f7ecd0', rau=.38, lack=.35, relief=.12, korn=14, fleck=.2, fleck_farbe='#ead7a8'), schwamm=dict(farbe='#f2dfb4', rau=.5, lack=.15, relief=.1, korn=30, fleck=.3, fleck_farbe='#e2bf86'), mark=dict(farbe='#b8432f', rau=.35, lack=.5, relief=.3, korn=8, fleck=.5, fleck_farbe='#d98a4a'), knorp=dict(farbe='#cfe9f5', rau=.10, lack=1., sss=0, fleck=.18, korn=8, fleck_farbe='#b9dcee'),
     haut_o=dict(farbe='#e6ab8a', rau=.45, relief=.5, korn=22, fleck=.3, fleck_farbe='#d9957a'), haut_s=dict(farbe='#c98768', rau=.5), leder=dict(farbe='#f0a78f', rau=.36, lack=.3, relief=.3, korn=10, fleck=.4, fleck_farbe='#e58874'), kap=dict(farbe='#ead9cc', rau=.35, lack=.4, relief=.35, korn=7, fleck=.35, fleck_farbe='#d9b8a8'), syn=dict(farbe='#f0707a', rau=.18, lack=.9, relief=.25, korn=9, fleck=.4, fleck_farbe='#f08a8c'), faser=dict(farbe='#e4e6df', rau=.35, lack=.4, relief=.3, korn=6, fleck=.3, fleck_farbe='#c9d2cf'))
    if n == 'fett': return mat('fett', '#ffd257', .30, lack=.35, relief=.05, korn=6, fleck=.3, fleck_farbe='#f3ab35')
    if n == 'knorp':          # smooth, bluish white, a band of light can run over it (value node 'glanz' = x of the band)
        m, nt, p, N, L = _nt('knorp'); I = p.inputs; I['Base Color'].default_value = (*rgb('#c6e6f6'), 1); I['Roughness'].default_value = .10; I['Coat Weight'].default_value = 1; I['Coat Roughness'].default_value = .04; tc = N('ShaderNodeNewGeometry'); sx = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Position'], sx.inputs[0]); v = N('ShaderNodeValue'); v.name = 'glanz'; v.outputs[0].default_value = -9; a = N('ShaderNodeMath'); a.operation = 'SUBTRACT'; L(sx.outputs[0], a.inputs[0]); L(v.outputs[0], a.inputs[1]); b = N('ShaderNodeMath'); b.operation = 'MULTIPLY'; L(a.outputs[0], b.inputs[0]); L(a.outputs[0], b.inputs[1]); c = N('ShaderNodeMath'); c.operation = 'MULTIPLY'; c.inputs[1].default_value = -9; L(b.outputs[0], c.inputs[0]); e = N('ShaderNodeMath'); e.operation = 'EXPONENT'; L(c.outputs[0], e.inputs[0]); q = N('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = 1.5; q.inputs[2].default_value = .03; L(e.outputs[0], q.inputs[0]); L(q.outputs[0], I['Emission Strength']); I['Emission Color'].default_value = (.75, .95, 1, 1); _M[n] = m; return m
    if n == 'sehne':          # fibres along the finger
        m, nt, p, N, L = _nt('sehne'); tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (26, 26, 1.1); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.; nz.inputs['Detail'].default_value = 4; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], nz.inputs['Vector']); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = (*rgb('#c9cfd2'), 1); r.color_ramp.elements[1].color = (*rgb('#fbfaf4'), 1); L(nz.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .02; L(nz.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = .28; p.inputs['Coat Weight'].default_value = .5; _M[n] = m; return m
    return mat(n, **D[n])
def fluidmat(name='saft', farbe='#fff0a0', alpha=.62):
    """clear, slightly yellow joint fluid as a thin sheet: tinted, strong wet highlights. value node 'fuell' = x up to which it has flowed (object space)"""
    m, nt, p, N, L = _nt(name); I = p.inputs; I['Base Color'].default_value = (*rgb(farbe), 1); I['Roughness'].default_value = .06; I['Coat Weight'].default_value = 1; I['Emission Color'].default_value = (*rgb('#ffe88a'), 1); I['Emission Strength'].default_value = .38
    tc = N('ShaderNodeTexCoord'); s0 = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], s0.inputs[0]); an = N('ShaderNodeMath'); an.operation = 'ARCTAN2'; L(s0.outputs[0], an.inputs[0]); L(s0.outputs[2], an.inputs[1]); ab = N('ShaderNodeVectorMath'); ab.operation = 'LENGTH'; L(tc.outputs['Object'], ab.inputs[0]); lf = N('ShaderNodeValue'); lf.name = 'lauf'; su = N('ShaderNodeMath'); su.operation = 'SUBTRACT'; L(an.outputs[0], su.inputs[0]); L(lf.outputs[0], su.inputs[1])
    cb = N('ShaderNodeCombineXYZ'); L(su.outputs[0], cb.inputs[0]); L(ab.outputs['Value'], cb.inputs[2]); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3.2, 1, 17); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.; nz.inputs['Detail'].default_value = 1.5; nz.inputs['Distortion'].default_value = .7; L(cb.outputs[0], mp.inputs[0]); L(mp.outputs[0], nz.inputs['Vector']); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .9; b.inputs['Distance'].default_value = .06; L(nz.outputs[0], b.inputs['Height']); L(b.outputs[0], I['Normal']); L(b.outputs[0], I['Coat Normal'])
    cr = N('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .36; cr.color_ramp.elements[1].position = .66; cr.color_ramp.elements[0].color = (*rgb('#ffd84f'), 1); cr.color_ramp.elements[1].color = (*rgb('#fffbe2'), 1); L(nz.outputs[0], cr.inputs[0]); L(cr.outputs[0], I['Base Color']); L(cr.outputs[0], I['Emission Color'])
    sx = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sx.inputs[0]); v = N('ShaderNodeValue'); v.name = 'fuell'; v.outputs[0].default_value = 9.; q1 = N('ShaderNodeMath'); q1.operation = 'SUBTRACT'; L(ab.outputs['Value'], q1.inputs[0]); q1.inputs[1].default_value = .835; q2 = N('ShaderNodeMath'); q2.operation = 'MULTIPLY'; L(q1.outputs[0], q2.inputs[0]); L(q1.outputs[0], q2.inputs[1]); q3 = N('ShaderNodeMath'); q3.operation = 'MULTIPLY_ADD'; L(q2.outputs[0], q3.inputs[0]); q3.inputs[1].default_value = 16; L(sx.outputs[0], q3.inputs[2]); lt = N('ShaderNodeMath'); lt.operation = 'LESS_THAN'; L(q3.outputs[0], lt.inputs[0]); L(v.outputs[0], lt.inputs[1]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = alpha; L(lt.outputs[0], mu.inputs[0]); L(mu.outputs[0], I['Alpha']); return m
def wischmat(m0, name='wisch'):
    """copy of a material that is only there below z = value node 'z' (cut that runs down), with a bright edge"""
    m = m0.copy(); m.name = name; nt = m.node_tree; N, L = nt.nodes.new, nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); g = N('ShaderNodeNewGeometry'); sx = N('ShaderNodeSeparateXYZ'); L(g.outputs['Position'], sx.inputs[0]); v = N('ShaderNodeValue'); v.name = 'z'; v.outputs[0].default_value = 9; d = N('ShaderNodeMath'); d.operation = 'SUBTRACT'; L(v.outputs[0], d.inputs[0]); L(sx.outputs[2], d.inputs[1]); a = N('ShaderNodeMath'); a.operation = 'GREATER_THAN'; a.inputs[1].default_value = 0; L(d.outputs[0], a.inputs[0]); L(a.outputs[0], p.inputs['Alpha']); e = N('ShaderNodeMapRange'); e.inputs[1].default_value = 0; e.inputs[2].default_value = .16; e.inputs[3].default_value = 5; e.inputs[4].default_value = 0; L(d.outputs[0], e.inputs[0]); L(e.outputs[0], p.inputs['Emission Strength']); p.inputs['Emission Color'].default_value = (.8, .95, 1, 1); return m
def wert(m, node, paare, art='weich'):
    v = m.node_tree.nodes[node].outputs[0]
    for f, k in paare: v.default_value = k; v.keyframe_insert('default_value', frame=f)
    ip, ea = dict(weich=('SINE', 'EASE_IN_OUT'), linear=('LINEAR', 'AUTO'), raus=('CUBIC', 'EASE_OUT'))[art]
    for c in kurven(m.node_tree):
        if f'"{node}"' in c.data_path:
            for k in c.keyframe_points: k.interpolation = ip; k.easing = ea
def jedes(fn): bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: fn(sc.frame_current)); fn(1)
def folge(paare, f):          # eased value through (frame, value)
    if f <= paare[0][0]: return paare[0][1]
    for (a, x), (b, y) in zip(paare, paare[1:]):
        if f <= b: return x+(y-x)*float(sm(a, b, f))
    return paare[-1][1]
class Gelenk:
    """the whole cut model. werte(f) -> dict(g=extra gap in cm, b=bend in degrees, e=necking of the soft tissue 0..1, z=tremble)"""
    def __init__(s, werte, haut=True, tiefe=1.35, vorn=False):
        F = formen(); s.F = F; s.werte = werte; s.weich = []; s.fest = bpy.data.objects.new('glied', None); bpy.context.scene.collection.objects.link(s.fest); s.saft = fluidmat()
        kn = lambda z: 1.; U = F['mhk']; O = F['ph']; ku, ko = F['kn_u'], F['kn_o']; d = lambda a, *b: a.difference(unary_union(b)); eps = .008
        st = [F['streck'], F['beuge1'], F['beuge2']]; kap, syn, raum = F['kap'], F['syn'], F['raum']; pl = F['platte']; kno = unary_union([U, O])
        rng = np.random.default_rng(3); fx = np.array([(-1.5+.21*i+.105*(j % 2), -4.3+.18*j) for i in range(19) for j in range(51)])+rng.uniform(-.065, .065, (969, 2)); from scipy.spatial import cKDTree; tr = cKDTree(fx)
        def lappen(x, z): D, _ = tr.query(np.stack([x, z], 1), 3); u = np.clip(1-(D[:, 0]/.17)**2, 0, 1); v = np.clip((D[:, 1]-D[:, 0])/.05, 0, 1); return .085*np.sqrt(u)*(.55+.45*v*(2-v))
        if haut:
            s._w(rueckseite('haut_aussen', F['haut'], M_('haut_o'), tiefe)); s._w(platte('haut', d(F['haut'], F['leder']), M_('haut_s'), 0, .1, ds=.022, b=.008)); s._w(platte('leder', d(F['leder'], F['fett']), M_('leder'), .0, .1, ds=.022))
            s._w(platte('grund', d(F['leder'].buffer(-.02), syn.buffer(-.02)), mat('grund', '#f0b45a', .6, leucht=.18), .125, .05))
            s._w(platte('fett', d(F['fett'], kap, *[q.buffer(eps) for q in st], kno, pl).buffer(-.024).buffer(.022), M_('fett'), .02, .15, gitter=.026, rel=lappen))
            for q, y in zip(st, (0, 0, 0)): s._w(platte('sehne', d(q, pl, kap), M_('sehne'), -.05, .2, b=.024, ds=.022))
        s._w(platte('kapsel', d(kap, syn, kno.buffer(eps), pl), M_('kap'), -.02, .5, b=.025)); s._w(platte('innenhaut', d(syn, raum, kno.buffer(eps), pl.buffer(eps)), M_('syn'), -.045, .4, b=.02)); s._w(platte('faserplatte', d(pl, syn, kno), M_('faser'), -.05, .3, b=.035))
        s._w(s._mulde(d(raum, Point(0, 9))))                                                                     # pink back wall of the joint space
        # bones: shell, spongy inside, cartilage
        for nm, B, K, ob in (('u', U, ku, None), ('o', O, ko, s.fest)):
            inn = d(B, K).buffer(-.075); inn = max(inn.geoms, key=lambda g: g.area) if inn.geom_type != 'Polygon' else inn; P = [platte('rinde', d(d(B, K.buffer(.004)), inn), M_('rinde'), -.085, .35, b=.028), platte('mark', inn.buffer(.02), M_('mark'), .10, .05), s._schwammobj(nm, inn), platte('knorpel', K.buffer(-.042).buffer(.042), M_('knorp'), -.10, .3, b=.034, ds=.025)]
            if ob:
                for q in P: q.parent = ob
        q = drehhaelfte('kopf', bogenpkt((0, 0), RK-.002, 90, -36, 40)+[(.60, -.72), (.50, -1.05), (.45, -1.7), (.45, -4.2)], M_('knorp')); cz = RK+SP0-1.02; p = drehhaelfte('pfanne', bogenpkt((0, cz), 1.02+.001, 90, 47, 30)+[(.79, .95), (.72, 1.12), (.52, 1.42), (.41, 1.95), (.38, 4.6)], M_('knorp')); p.parent = s.fest
        s.vorn = None
        if vorn: s.vorn = s._w(rueckseite('haut_vorn', F['haut'], wischmat(M_('haut_o')), -tiefe, y=-.11))
        s.sheet = s._w(platte('saft', d(raum, U.buffer(-.01), O.buffer(-.01)), s.saft, .03, .01, b=.004, gitter=.03, rel=lambda x, z: 0*x)); s._bind()
        bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: s.stelle(sc.frame_current)); s.stelle(1)
    welle = None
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
            v = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3).astype(float); pts = shapely.points(v[:, 0], v[:, 2]); a = shapely.distance(s.F['mhk'].buffer(-.02), pts); b = shapely.distance(s.F['ph'].buffer(-.02), pts); w = a/(a+b+1e-6); w = np.clip(w, 0, 1); w = w+(1-w)*sm(.9, 2.8, v[:, 2]); w = w*(1-sm(-.5, -2.0, v[:, 2])); f = sm(.0, 1., w)*.6+w*.4; s.R.append((o, v, f, np.exp(-((v[:, 2]-.82)/.42)**2)*sm(.75, 1.15, np.abs(v[:, 0]))))
    def stelle(s, f):
        q = dict(g=0, b=0, e=0, z=0); q.update(s.werte(f)); s.q = q; b = math.radians(q['b']); s.fest.rotation_euler = (0, b, 0); s.fest.location = (q['g']*math.sin(b)+q['z'], 0, q['g']*math.cos(b))
        for o, v, w, h in s.R:
            a = w*b; x = v[:, 0]*(1-q['e']*h); z = v[:, 2]; c, si = np.cos(a), np.sin(a); X = x*c+z*si; Z = -x*si+z*c; we = s.welle(f) if s.welle else None
            if we: rr = np.hypot(X, Z-.9)+1e-6; am = we[1]*np.exp(-((rr-we[0])/.35)**2)*np.exp(-we[0]/4)*np.minimum(1, rr); X = X+am*X/rr; Z = Z+am*(Z-.9)/rr
            r = np.stack([X+w*q['g']*math.sin(b)+w*q['z'], v[:, 1], Z+w*q['g']*math.cos(b)], 1); o.data.vertices.foreach_set('co', r.astype('f4').ravel()); o.data.update()
# ================================================================= real hands
LINKS = dict(contacts={}, wrist=(0, 0, 0), dir=(.0, .0, 1), palm=(0, 1, .0), side='L', curl={1: (30, -14, 2, 2), 2: (9, 3, 8, 5), 3: (0, -2, 2, 1), 4: (-5, 5, 9, 6), 5: (-14, 8, 12, 8)}, who='mann', sleeve='#1f6f74', seed=4, skin_kw=dict(res=2048, redness=.35))
def linke(glas=False, **kw):
    from props_hand import hand; h = hand(**{**LINKS, **kw}); return h
def rechte(**kw):
    from props_hand import hand
    return hand(**{**dict(contacts={1: (-.018, -.040, .205)}, wander=False, wrist=(.088, .024, .180), dir=(-1, -.10, .02), palm=(.10, -1, 0), side='R', curl={1: (10, 20, 30, 25), 2: (0, 62, 88, 48), 3: (0, 66, 90, 50), 4: (0, 70, 92, 52), 5: (0, 74, 92, 52)}, who='mann', sleeve='#1f6f74', seed=4, skin_kw=dict(res=2048, redness=.35)), **kw})
def nagelmat():
    if 'nagel' in _M: return _M['nagel']
    m, nt, p, N, L = _nt('nagel'); a = N('ShaderNodeAttribute'); a.attribute_name = 'laenge'; r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (*rgb('#f4dcd0'), 1); e[1].position = .2; e[1].color = (*rgb('#d9a083'), 1); q = e.new(.93); q.color = (*rgb('#d89c80'), 1); q = e.new(.97); q.color = (*rgb('#ecd6c4'), 1); L(a.outputs['Fac'], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .22; p.inputs['Coat Weight'].default_value = .6; _M['nagel'] = m; return m
def naegel(h, side, wer=(1, 2, 3, 4, 5), skala=1.):
    """finger nails: curved plates laid onto the evaluated skin of the last joints, parented to the bones"""
    from mathutils.bvhtree import BVHTree; S = '.'+side; rig = h.rig; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ev = h.body.evaluated_get(dg); me = ev.to_mesh(); mw = h.body.matrix_world; bv = BVHTree.FromPolygons([mw @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons]); ev.to_mesh_clear(); B = rig.data.bones; J = lambda n, t=False: Vector(B[n+S].tail_local if t else B[n+S].head_local); w = J('wrist'); f = (J('finger3-1')-w).normalized(); ac = J('finger2-1')-J('finger5-1'); pn = f.cross(ac); tip = J('finger3-3', True)-J('finger3-1'); pn = pn*(1 if (tip-f*tip.dot(f)).dot(pn) > 0 else -1); pn.normalize(); ac.normalize()
    for k in wer:
        n = f'finger{k}-3'; pb = rig.pose.bones[n+S]; X = rig.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted(); a, b = J(n), J(n, True); e = b-a; L_ = e.length; e.normalize(); d = -pn if k > 1 else (ac-pn*.45); d = (d-e*d.dot(e)).normalized(); q = e.cross(d); br = BREITE[k]*.42*skala; A = X @ a; E = (X.to_3x3() @ e).normalized(); D = (X.to_3x3() @ d).normalized(); Q = (X.to_3x3() @ q).normalized(); V = []; ls = []; nu, nv = 13, 15; ok = True; C = A+E*L_*.62
        l0, l1 = L_*.30, L_*.80
        for j in range(nv):
            for i in range(nu):
                u, v = -1+2*i/(nu-1), j/(nv-1); wi = br*(.82+.18*math.sin(math.pi*min(1, v*1.1+.1)))*(1-.0*v); zz = l0+(l1-l0)*v-(.0028*u**2 if v > .5 else -.0016*u*u)*abs(2*v-1); o = A+E*zz+Q*wi*u+D*.02; hit = bv.ray_cast(o, -D, .04)
                p = hit[0] if hit[0] is not None else (V[-1] if V else o-D*.012); V.append(p+D*(.00055+.0003*(v > .85)-.0010*abs(u)**4-.0008*(v < .05)-.0004*(v > .97))); ls.append(v)
        # smooth so that the plate is a clean arch
        P = np.array(V).reshape(nv, nu, 3)
        for _ in range(6): P[1:-1] = .5*P[1:-1]+.25*(P[2:]+P[:-2])
        o = _mesh('nagel', P.reshape(-1, 3), [(j*nu+i, j*nu+i+1, (j+1)*nu+i+1, (j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)], nagelmat()); at = o.data.attributes.new('laenge', 'FLOAT', 'POINT'); at.data.foreach_set('value', ls); so = o.modifiers.new('dick', 'SOLIDIFY'); so.thickness = .0005; so.offset = 0; o.parent = rig; o.parent_type = 'BONE'; o.parent_bone = n+S; bpy.context.view_layer.update(); o.matrix_world = Matrix.Identity(4)
def glashand(h, side='L'):
    g, gel = skelett(h, side); h.body.data.materials.clear(); h.body.data.materials.append(glashaut())
    for o in list(bpy.data.objects):
        if o.name.startswith('aermel') and (o.matrix_world.translation-h.rig.location).length < 9 and not o.hide_render: o.hide_render = True
    return g, gel
def gelenklicht(h, gel, m, r=.0085, wer=None, side='L'):
    O = []
    for (k, j), _ in gel.items():
        if wer and (k, j) not in wer: continue
        if j == 1 and k == 1: continue
        o = kugel(r*(1.15, .9, .75)[j-1], gelenkpunkt(h, gel, k, j), m, sub=3, name='licht'); O.append(o)
        o.parent = h.rig; o.parent_type = 'BONE'; o.parent_bone = gel[(k, j)][0]; bpy.context.view_layer.update(); mw = Matrix.Translation(gelenkpunkt(h, gel, k, j)); o.matrix_world = mw
    return O
def mehr_durchsicht(n=24): bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: setattr(sc.cycles, 'transparent_max_bounces', n))
def achse_welt(h, bone):          # direction of a bone in world space
    pb = h.rig.pose.bones[bone]; return (h.rig.matrix_world.to_3x3() @ (pb.tail-pb.head)).normalized()
def s1(t):
    studio(s=.13, mitte=(0, 0, .10), fuell=.7); l = linke(); r = rechte(); naegel(l, 'L'); naegel(r, 'R', (1,)); gesichtslicht((0, 0, .1), .25); k = t.wort('knackt'); N = t.N; g = np.random.default_rng(2).uniform(-1, 1, 200)
    # the pulling hand rises a little and trembles, gives way on "knackt"; the finger is stretched with it
    base = r.rig.matrix_world.copy(); lb = l.rig.matrix_world.copy(); pb = l.rig.pose.bones['finger3-1.L']; ax = (pb.bone.matrix_local.inverted().to_3x3() @ (Vector(l.rig.data.bones['finger3-1.L'].tail_local)-Vector(l.rig.data.bones['finger3-1.L'].head_local))).normalized()
    pb['x'] = 0
    def st(f):
        zug = float(sm(2, 24, f))*.0035+float(sm(24, k-1, f))*.0025; sn = 0 if f < k else (1-math.exp(-(f-k+1)/1.2)*math.cos((f-k+1)*1.1)); z = zug+.0125*sn; zl = zug*.35+.0045*sn; zi = .00035*g[int(f)]*(sm(12, k-2, f) if f < k else 0); r.rig.matrix_world = Matrix.Translation((zi, 0, z+zi)) @ Matrix.Translation((.088, .02, .18)) @ Matrix.Rotation(-.05*float(sm(2, 24, f))-.05*sn, 4, 'Y') @ Matrix.Translation((-.088, -.02, -.18)) @ base; pb.location = ax*(z-zl); l.rig.matrix_world = Matrix.Translation((zi*.5, 0, zl)) @ Matrix.Rotation(.035*sn, 4, 'Y') @ lb
    # short white dashes burst from the knuckle on "knackt"
    kn = l.rig.matrix_world @ pb.bone.head_local; m = mat('strahl', '#ffffff', .4, leucht=1.3)
    for i in range(9):
        a = math.radians(-80+i*160/8)*1.0+math.pi*0; d = Vector((math.sin(a), 0, math.cos(a)*.9)); d = d if i % 2 == 0 else d*1.0; o = zyl(.0011, .012 if i % 2 else .017, (0, 0, 0), m, kante=.001, n=20); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); c0 = Vector((kn.x+.002, -.034, kn.z+.006)); d.x *= 1.0
        key(o, 'location', [(k-1, c0+d*.012), (k, c0+d*.018), (k+7, c0+d*.040)], 'raus'); key(o, 'scale', [(k-1, (0, 0, 0)), (k, (1, 1, .7)), (k+2, (1, 1, 1)), (k+7, (0, 0, 0))], 'linear')
    jedes(st); c = kamera([(1, (.05, -.53, .15), (.012, 0, .112)), (k-1, (.0, -.455, .14), (.008, 0, .122)), (N, (-.01, -.44, .14), (.008, 0, .124))], 58); ruck(c, k, .010)
def s2(t):
    studio(s=.13, mitte=(0, 0, .10)); h = linke(); g, gel = glashand(h); N = t.N; w = t.wort('nichts'); P = gelenkpunkt(h, gel, 3); m = halo('gluehen', '#ffae1a', 2.4); gelenklicht(h, gel, m, .013, [(3, 1)]); glimmen(m, [(1, 0), (6, .55), (10, .3), (15, .75), (w, .6), (N, .85)])
    base = h.rig.matrix_world.copy(); jedes(lambda f: setattr(h.rig, 'matrix_world', Matrix.Rotation(-.42*(1-folge([(1, 0), (N, 1)], f))+.10, 4, 'Z') @ base)); q = P
    kamera([(1, (0, -.52, .14), (.008, 0, .105)), (w-2, (0, -.44, .13), (.004, 0, .105)), (N, (q.x, q.y-.105, q.z+.006), tuple(q))], 58)
CZ = RK+SP0-1.02
def spaltpunkt(x, y, u, g):          # point in the gap, u = 0 metacarpal side .. 1 finger side
    a = math.sqrt(max(1e-4, RK**2-x*x-y*y)); b = CZ+g+math.sqrt(max(1e-4, 1.02**2-x*x-y*y)); return (x, y, a+(b-a)*u)
class Blase:
    """flat gas cavity between the two joint surfaces. k(f) = size 0..1"""
    def __init__(s, G, k, y0=-.07, seed=2):
        s.G, s.k, s.y0 = G, k, y0; n, m_ = 72, 30; s.n = n; g = np.random.default_rng(seed); s.ph = g.random(6)*6.28; s.uv = [(a, r) for r in np.linspace(0, math.pi, m_) for a in np.linspace(0, 2*math.pi, n, endpoint=False)]
        s.o = _mesh('blase', [(0, 0, 0)]*len(s.uv), [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(m_-1) for i in range(n)], None); s.o.data.materials.append(glashaut('#c9f1ff', '#2f9fe6', .80, .97, 'blase')); jedes(s.stelle)
    def stelle(s, f):
        k = max(1e-3, s.k(f)); g = s.G.werte(f).get('g', 0); V = []
        for a, r in s.uv:
            ir = 1+.10*math.sin(2*a+s.ph[0]+f*.05)+.07*math.sin(3*a+s.ph[1]-f*.07)+.05*math.sin(5*a+s.ph[2]+f*.09); rr = math.sin(r)**.8*ir; x = .56*k*rr*math.cos(a); y = s.y0+.13*min(1, k*1.6)*rr*math.sin(a); _, _, z = spaltpunkt(x*.98, 0, .5, g); h = (SP0+g+.10*abs(x))*.40*min(1, .25+k)*(k > .002); V.append((x, y, z+h*math.cos(r)*(1+.12*math.sin(4*x/.5+s.ph[3]+f*.06))))
        s.o.data.vertices.foreach_set('co', np.array(V, 'f4').ravel()); s.o.data.update(); s.o.hide_render = k < .01
def gaspunkte(G, n=150, r=.013, zu=None, hell=None, seed=5, xm=.80):
    """dissolved gas in the gap: dots that tremble; zu(f) 0..1 = they rush to the middle and vanish"""
    g = np.random.default_rng(seed); m = mat('gas', '#38b9ff', .25, lack=.6, leucht=.55); pr = kugel(r, (0, 0, 0), m, sub=2); me = pr.data; bpy.data.objects.remove(pr); O = []; P = [(g.uniform(-xm, xm), g.uniform(-.045, -.005), g.uniform(.12, .88), g.random(4)*6.28, g.uniform(.6, 1.25)) for _ in range(n)]
    for _ in P: o = bpy.data.objects.new('gas', me); bpy.context.scene.collection.objects.link(o); O.append(o)
    def st(f):
        sp = G.werte(f).get('g', 0); z = zu(f) if zu else 0
        for o, (x, y, u, ph, s) in zip(O, P):
            k = float(sm(abs(x)*.55, abs(x)*.55+.45, z)); xx = x*(1-.72*k)+.012*math.sin(f*.21+ph[0]); uu = np.clip(u+.07*math.sin(f*.17+ph[1]), .08, .92); uu = uu+(.5-uu)*k; o.location = spaltpunkt(xx, 0, uu, sp); o.location.y = y; q = s*(1-float(sm(.75, 1, k)))*(1+(hell(f) if hell else 0)); o.scale = (q, q, q)
    jedes(st); return O
def ruck(c, f0, st, seed=1):          # camera kick that dies away within half a second
    g = np.random.default_rng(seed); d = g.uniform(-1, 1, (12, 3)); c.delta_location = (0, 0, 0)
    for i in range(12): c.delta_location = Vector(d[i]*[1, .3, 1.4])*st*math.exp(-i/2.6)*(i > 0 or 1); c.keyframe_insert('delta_location', frame=f0+i)
    c.delta_location = (0, 0, 0); c.keyframe_insert('delta_location', frame=f0-1); c.keyframe_insert('delta_location', frame=f0+12)
MITTE = (.28, 0, .78)
def s3(t):
    studio(s=2.2, mitte=(0, 0, .5)); N = t.N; k = t.wort('Knorpelflächen')
    G = Gelenk(lambda f: dict(b=20*float(sm(12, 30, f)-sm(32, 50, f))), vorn=True); wert(G.saft, 'fuell', [(1, -9)]); wert(G.vorn.data.materials[0], 'z', [(1, 2.7), (13, -3.6)], 'linear'); wert(M_('knorp'), 'glanz', [(k-4, -2.2), (k+16, 2.4)], 'linear')
    kamera([(1, (-3.6, -11.8, 1.9), (.3, 0, .8)), (18, (-2.4, -10.2, 1.8), (.28, 0, .8)), (N, (1.6, -6.2, 1.9), (.1, 0, .82))], 62)
def s4(t):
    studio(s=2.2, mitte=(0, 0, .5)); N = t.N; a, b = t.wort('ein'), t.wort('Gelenkflüssigkeit')+10
    G = Gelenk(lambda f: dict(g=.10)); wert(G.saft, 'fuell', [(a, -.75), (b, .95), (b+3, 9)], 'linear'); wert(G.saft, 'lauf', [(1, 0), (N, 1.5)], 'linear')
    kamera([(1, (1.5, -5.2, 1.8), (.1, 0, .82)), (int(N*.4), (.5, -3.0, 1.45), (.0, 0, .78)), (N, (-.5, -1.9, 1.2), (.0, 0, .78))], 62)
def s5(t):
    studio('#ffe48a', '#fffbe0', s=1.2); g = np.random.default_rng(3); m = mat('gas5', '#35bdff', .16, lack=1., leucht=.35); N = t.N; w = t.wort('Gas')
    u = kugel(6, (0, 1, -7.45), M_('knorp'), sub=6); o = kugel(8, (0, 1, 9.5), M_('knorp'), sub=6)
    pr = kugel(.036, (0, 0, 0), m, sub=3); me = pr.data; bpy.data.objects.remove(pr); P = [(g.uniform((-1.7, -2.2, -1.1), (1.7, 2.6, 1.15)), g.random(6)*6.28, g.uniform(.65, 1.3)) for _ in range(620)]; O = []
    for _ in P: q = bpy.data.objects.new('gas', me); bpy.context.scene.collection.objects.link(q); O.append(q)
    e = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    for f, v in ((1, .25), (w-2, .25), (w+4, 2.4), (w+14, .7)): e.default_value = v; e.keyframe_insert('default_value', frame=f)
    def st(f):
        p = 1+.55*math.exp(-((f-w-4)/4.)**2)
        for q, (x, h, s) in zip(O, P): q.location = x+.06*np.sin(f*.13*(1+.3*np.sin(h[:3]))+h[:3])+.022*np.sin(f*.55+h[3:]); q.scale = (s*p,)*3
    jedes(st); kamera([(1, (.5, -5.4, .25), (0, 0, 0)), (N, (-.35, -4.0, -.1), (0, 0, .02))], 50, fstop=.6, scharf=(0, -.6, 0))
def s6(t):
    studio(s=2.2, mitte=(0, 0, .5)); N = t.N; z = t.wort('ziehst'); h = t.wort('haften'); zug = lambda f: float(sm(z-3, z+14, f)); g = np.random.default_rng(1).uniform(-1, 1, 200)
    G = Gelenk(lambda f: dict(g=.035*zug(f), e=.13*zug(f)+.03*float(sm(h, h+10, f)), z=.012*zug(f)*g[int(f)])); gaspunkte(G, 90)
    p = pfeil((-.02, -.55, 1.30), (-.02, -.55, 2.35), .10, mat('pfeil', '#ffffff', .3, leucht=.12, lack=.5), 2.6); key(p, 'scale', [(1, (.7, .7, .25)), (z-2, (.7, .7, .3)), (z+8, (1, 1, 1)), (h, (1, 1, 1.06)), (N, (1, 1, 1.12))], 'weich')
    kamera([(1, (2.4, -9.4, 2.2), (.25, 0, 1.0)), (N, (1.0, -6.6, 1.7), (.12, 0, .95))], 62)
def _schnapp(f0, ziel=.24): return lambda f: .035+(ziel-.035)*(0 if f < f0 else 1-math.exp(-(f-f0+1)/1.1)*math.cos((f-f0+1)*1.15))
def s7(t):
    studio(s=2.2, mitte=(0, 0, .5)); N = t.N; w = t.wort('schnappen'); gg = _schnapp(w); g = np.random.default_rng(1).uniform(-1, 1, 200)
    G = Gelenk(lambda f: dict(g=gg(f), e=.16 if f < w else .16-.05*(1-math.exp(-(f-w)/3)), z=.012*g[int(f)] if f < w else 0)); gaspunkte(G, 130)
    c = kamera([(1, (-.9, -5.2, 1.5), (0, 0, .92)), (w-1, (-.75, -4.8, 1.45), (0, 0, .92)), (w+3, (-.7, -5.3, 1.5), (0, 0, 1.0)), (N, (-.4, -4.9, 1.4), (0, 0, .98))], 62); ruck(c, w, .10)
def s8(t):
    studio(s=2.2, mitte=(0, 0, .5)); N = t.N; d, fa, b, e = t.wort('Druck'), t.wort('fällt'), t.wort('Gasblase'), t.wort('entsteht')
    G = Gelenk(lambda f: dict(g=.24, e=.11)); gaspunkte(G, 210, zu=lambda f: float(sm(b-9, e+3, f))); Blase(G, lambda f: folge([(b-3, 0), (b+5, .62), (e, .86), (N, 1.)], f))
    m = mat('pfeil', '#ffffff', .3, leucht=.12, lack=.5)
    for a, z in (((0, -.42, 1.78), (0, -.42, 1.12)), ((0, -.42, .02), (0, -.42, .68))): p = pfeil(a, z, .07, m, 2.5); key(p, 'scale', [(1, (1, 1, 1)), (d, (1, 1, 1)), (fa+6, (.25, .25, .02)), (fa+7, (0, 0, 0))])
    kamera([(1, (.7, -3.7, 1.35), (0, 0, .90)), (N, (-.6, -2.9, 1.15), (0, 0, .90))], 62)
def welle(f0, mitte, m, y=-.5, v=.32, dicke=.05, n=3):
    """bright rings that run outwards from the gap"""
    for i in range(n):
        o = dreh([(.965, -.02), (1, -.04), (1.0, .04), (.965, .02)], m, 96, 'ring', mitte, 'y'); o.location = (mitte[0], y, mitte[2]); a = f0+i*3; key(o, 'scale', [(a-1, (0, 0, 0)), (a, (.3, .3, 1)), (a+22, (5.2, 5.2, 1))], 'raus')
def s9(t):
    studio(s=2.2, mitte=(0, 0, .5)); N = t.N; w = t.wort('knackt'); G = Gelenk(lambda f: dict(g=.24, e=.11)); Blase(G, lambda f: 1+.10*math.exp(-max(0, f-w)/4)*math.sin((f-w)*1.3)*(f >= w)); gaspunkte(G, 60)
    G.welle = lambda f: ((f-w)*.42, .10) if f >= w else None
    m = halo('blitz', '#ffffff', 2.4); o = kugel(1, (0, -.35, .92), m, (1.2, .3, .7)); glimmen(m, [(1, 0), (w-1, 0), (w+1, .55), (w+6, 0)]); welle(w, (0, 0, .9), mat('ringe', '#f4fcff', .4, leucht=1.2, alpha=.8))
    c = kamera([(1, (1.9, -9.6, 1.9), (.2, 0, .95)), (w-1, (1.5, -8.6, 1.8), (.2, 0, .95)), (N, (.9, -7.9, 1.6), (.2, 0, .95))], 62); ruck(c, w, .14, 4)
def uhr(r=1.35):
    """plain wall clock in the xz plane, faces -y. returns (group, minute hand, hour hand)"""
    w = M('plastik_weiss'); s = mat('uhrschwarz', '#22262b', .4); P = [dreh([(0, 0), (r*.97, 0), (r*1.03, .05*r), (r*1.05, .12*r), (r*1.0, .17*r), (r*.95, .13*r), (r*.93, .07*r), (0, .07*r)][::1], w, 128, 'uhr', achse='y')]; P[0].rotation_euler = (math.pi/2, 0, 0)
    for i in range(12): a = i*math.pi/6; o = box((.045*r if i % 3 else .075*r, .02*r, .15*r if i % 3 else .20*r), (0, 0, 0), s, .008*r); o.location = (math.sin(a)*.78*r, -.08*r, math.cos(a)*.78*r); o.rotation_euler = (0, a, 0); P.append(o)
    def z(l, b, y, m): o = _mesh('zeiger', [(-b, 0, -.16*r), (b, 0, -.16*r), (b*.55, 0, l), (-b*.55, 0, l), (-b, -.02*r, -.16*r), (b, -.02*r, -.16*r), (b*.55, -.02*r, l), (-b*.55, -.02*r, l)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m, False); o.location = (0, y, 0); fase(o, .006*r, 2); P.append(o); return o
    st = z(.46*r, .045*r, -.10*r, s); mi = z(.72*r, .032*r, -.14*r, mat('uhrrot', '#e3262b', .35, lack=.4)); P.append(zyl(.06*r, .1*r, (0, -.13*r, 0), s, 'y')); return gruppe(P), mi, st
def s10(t):
    studio(s=2.4, mitte=(0, 0, .5)); N = t.N; a, b = t.wort('klappt')-4, t.wort('Minuten')+4
    G = Gelenk(lambda f: dict(g=folge([(a, .24), (b, .0)], f), e=folge([(a, .11), (b, 0)], f))); Blase(G, lambda f: folge([(a, 1), (b-10, 0)], f)); gaspunkte(G, 120, zu=lambda f: 1-folge([(a+4, 0), (b-6, 1)], f))
    u, mi, st = uhr(1.22); u.location = (1.44, -1.1, 3.0); key(mi, 'rotation_euler', [(a, (0, 0, 0)), (b, (0, math.radians(120), 0))]); key(st, 'rotation_euler', [(a, (0, math.radians(60), 0)), (b, (0, math.radians(70), 0))])
    kamera([(1, (.0, -13.2, 1.9), (.80, 0, 1.45)), (N, (.55, -12.6, 1.6), (.84, 0, 1.40))], 58)
def haende_paar(k=1.):
    l = linke(wrist=(-.070, 0, 0), dir=(.045, 0, 1), curl={**LINKS['curl'], 1: (14, 0, 8, 8)}); g1, e1 = glashand(l); r = linke(side='R', wrist=(.070, 0, 0), dir=(-.045, 0, 1), curl={**LINKS['curl'], 1: (14, 0, 8, 8)}); g2, e2 = glashand(r, 'R'); return (l, e1, 'L'), (r, e2, 'R')
def s12(t):
    studio(s=.17, mitte=(0, 0, .10)); H = haende_paar(); N = t.N; w = t.wort('keiner'); m = halo('gruen', '#2fe06a', 2.6); glimmen(m, [(1, 0), (w-2, 0), (w+3, 1.5), (w+12, .8), (N, .95)]); mehr_durchsicht(20)
    for h, e, sd in H:
        gelenklicht(h, e, m, .0082, side=sd)
        for k in range(2, 6):
            for j in (1, 2):
                pb = h.rig.pose.bones[f'finger{k}-{j}.{sd}']; q0 = pb.rotation_quaternion.copy(); jv = lambda n: Vector(h.rig.data.bones[n+'.'+sd].head_local); a = pb.bone.matrix_local.to_3x3().inverted() @ (jv('finger5-1')-jv('finger2-1')).normalized()
                from mathutils import Quaternion
                for f in range(1, N+1, 2):
                    x = (f-w-4-(k-2)*2)/12; an = .30*math.sin(math.pi*2*x)*(0 < x < 1); pb.rotation_quaternion = q0 @ Quaternion(a, an*(1 if sd == 'L' else -1)); pb.keyframe_insert('rotation_quaternion', frame=f)
    b = box((.34, .004, .0035), (0, -.055, .22), mat('balken', '#eafcff', .3, leucht=6), .0015); sch = _mesh('schein', [(-.17, -.055, 0), (.17, -.055, 0), (.17, -.055, .05), (-.17, -.055, .05)], [(0, 1, 2, 3)], mat('schein', '#bdf2ff', .5, leucht=.9, alpha=.22))
    key(b, 'location', [(1, (0, -.055, .235)), (w, (0, -.055, -.01)), (w+3, (0, -.055, -.12)), (w+7, (0, -.055, -.30))]); key(sch, 'location', [(1, (0, 0, .235)), (w, (0, 0, -.01)), (w+3, (0, 0, -.12)), (w+7, (0, 0, -.30))])
    kamera([(1, (.04, -.68, .16), (0, 0, .058)), (N, (-.03, -.69, .16), (0, 0, .066))], 56)
def als_mesh(obs, name):          # joins evaluated objects into one mesh datablock with their materials
    import bmesh; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); V = []; F_ = []; MI = []; ms = []
    for o in obs:
        ev = o.evaluated_get(dg); me = ev.to_mesh(); k = len(V); V += [tuple(o.matrix_world @ v.co) for v in me.vertices]; mm = o.data.materials[0]
        if mm not in ms: ms.append(mm)
        F_ += [tuple(k+i for i in p.vertices) for p in me.polygons]; MI += [ms.index(mm)]*len(me.polygons); ev.to_mesh_clear()
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F_); [me.materials.append(q) for q in ms]; me.polygons.foreach_set('material_index', MI); me.polygons.foreach_set('use_smooth', [True]*len(F_)); me.update(); return me
def s13(t):
    studio(s=.6, mitte=(0, .3, .1)); N = t.N; w = t.wort('keinen'); h = linke(); g, gel = glashand(h); h.body.modifiers['subsurf'].render_levels = h.body.modifiers['subsurf'].levels = 1 if 'subsurf' in h.body.modifiers else 1
    gm = mat('gelenkgruen', '#35e070', .4, leucht=.0); e = next(q for q in gm.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']; e.default_value = .5; e.keyframe_insert('default_value', frame=1)
    for f, v in ((w-2, .5), (w+4, 1.3), (N, .8)): e.default_value = v; e.keyframe_insert('default_value', frame=f)
    ks = [kugel(.0062 if j == 1 else .0048, gelenkpunkt(h, gel, k, j), gm, sub=2) for (k, j) in gel if not (k == 1 and j == 1)]
    band = [mesh(schlauch([(.0262*math.cos(a)+.001, .0195*math.sin(a), -.012) for a in np.linspace(0, 2*math.pi, 16, endpoint=False)], .0055, mat('band', '#ffc61a', .35, lack=.4), zyklisch=True))]
    glashaut('#d5f1ff', '#ffffff', .20, .9); me1 = als_mesh([h.body]+list(g.values())+ks, 'hand1'); me2 = als_mesh([h.body]+list(g.values())+ks+band, 'hand2')
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'CURVE'): bpy.data.objects.remove(o)
    bo = _mesh('boden', [(-20, -3, -.065), (20, -3, -.065), (20, 40, -.065), (-20, 40, -.065)], [(0, 1, 2, 3)], mat('boden', '#6fbfea', 1., leucht=.42)); O = []; k = 0
    for r in range(8):
        for c in range(-6, 7):
            o = bpy.data.objects.new('hand', me2 if (r*13+c+6) % 5 == 2 else me1); bpy.context.scene.collection.objects.link(o); O.append((o, c*.16+(r % 2)*.08, r*.24, r, c)); k += 1
    def st(f):
        for o, x, y, r, c in O: ph = f*.24-(c*.55+r*.7); o.location = (x, y, .035*math.sin(ph)); o.rotation_euler = (0, .06*math.sin(ph+1), .10*math.sin(c*2.1+r))
    jedes(st); mehr_durchsicht(48); kamera([(1, (-.40, -.56, .38), (-.06, .16, .055)), (N, (.32, -.50, .36), (.08, .16, .055))], 46)
# ================================================================= people
def _faust(c, thumb=(20, 34, 34), tin=34): return dict(curl=c, thumb=thumb, thumb_in=tin, joints=(.75, 1.30, .75), spread=0)
def knackpose(dz=0., links=None, hoch=0.):
    """both hands in front of the chest: the left one upright with its back to the camera, the right fist round the middle finger"""
    return dict(arm_L=links or dict(space='mid', at=(.005, -.300, -.215+hoch), dir=(.05, -.10, 1), palm=(.05, 1, .05), pole=(.75, .35, -1), curl=(8, 1, 12, 16), thumb=(4, 6, 8), thumb_in=0, joints=(1, 1.2, .8), spread=4.), arm_R=dict(space='mid', at=(.012, -.335, -.150+dz+hoch), dir=(-1, .06, .10), palm=(-.05, 1, .02), pole=(.85, .35, -.8), **_faust((62, 66, 68, 70))))
def haarton(h, paare):
    """absorption of all hair on the head scaled: 1 = own colour, small = white"""
    for m in {q for o in h.col.objects if getattr(o.data, 'materials', None) for q in o.data.materials if q and q.node_tree}:
        nt = m.node_tree; b = next((q for q in nt.nodes if q.type == 'BSDF_HAIR_PRINCIPLED'), None)
        if not b or not b.inputs['Absorption Coefficient'].links: continue
        l = b.inputs['Absorption Coefficient'].links[0]; src = l.from_socket; q = nt.nodes.new('ShaderNodeVectorMath'); q.operation = 'SCALE'; nt.links.new(src, q.inputs[0]); nt.links.new(q.outputs[0], b.inputs['Absorption Coefficient']); v = nt.nodes.new('ShaderNodeValue'); v.name = 'ton'; nt.links.new(v.outputs[0], q.inputs['Scale']); wert(m, 'ton', paare)
def s11(t):
    import motion as Mo; from actors import eyes; studio(s=1.2, mitte=(0, 0, 1.35), key=.5, fuell=.55); N = t.N; k1, k2, li = t.wort('knackte'), t.wort('Jahre'), t.wort('linken'); h = mensch('viktor', 'anzug')
    weiss = mat('kittel', '#d3dade', .8, relief=.12, korn=90); alt = {m.name for n in ('coat', 'lapels') for m in h.parts[n].data.materials if m}
    for o in h.col.objects:
        if getattr(o.data, 'materials', None):
            for i, m in enumerate(o.data.materials):
                if m and m.name in alt: o.data.materials[i] = weiss
    with Mo.batch(h):
        Mo.idle(h, 0, N, seed=3); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'schmunzelt', k1+3); Mo.emotion(h, 'strahlt', li)
        Mo.set_pose(h, 'steht', 0, **knackpose())
        for k in (k1, k2): Mo.set_pose(h, 'steht', k-1, blend=3, **knackpose(.022)); Mo.set_pose(h, 'steht', k+6, blend=7, **knackpose())
        Mo.set_pose(h, 'steht', li-2, blend=9, arm_L=dict(space='mid', at=(.065, -.36, -.03), dir=(.04, -.10, 1), palm=(.05, -1, .05), pole=(.6, .3, -1), curl=(5, 6, 8, 12), thumb=(4, 6, 8), thumb_in=-4, joints=(1, 1.2, .8), spread=4.), arm_R=dict(space='mid', at=(.14, -.26, -.36), dir=(-.8, -.4, -.1), palm=(-.1, .6, -.6), pole=(.8, .4, -.8), curl=(18, 22, 26, 30), thumb=(8, 10, 12), thumb_in=6, joints=(1, 1.2, .8), spread=1.))
    haarton(h, [(1, 2.6), (k1, 2.6), (k1+3, .55), (k2, .55), (k2+3, .03)]); e = eyes(h); gesichtslicht(e, .45); Mo.look(h, (e[0], -3, e[2]-.05), 0); kamera([(1, (.18, e[1]-1.95, e[2]-.05), (0, 0, e[2]-.20)), (N, (-.05, e[1]-1.55, e[2]-.03), (0, 0, e[2]-.17))], 60)
def sitzend(k, x, seed=1, y=0., z=0.):
    import actors; h = actors.actor(k, 'drinnen', pose='sitzt', seed=seed, detail='mid'); actors.place(h, (x, y, actors.SEAT+z, 0, 'sit')); return h
def saum(h, luft=.007):
    """seated: the shirt lies on top of the jeans (shirt and jeans passed through each other, the hem looked frayed)"""
    from mathutils.bvhtree import BVHTree; tr, to = h.parts['trousers'], h.parts['top']; n_ = len(to.data.vertices); E = np.empty(len(to.data.edges)*2, int); to.data.edges.foreach_get('vertices', E); E = E.reshape(-1, 2)
    mods = [(m, m.show_viewport) for o in (to, tr) for m in o.modifiers if m.type in ('SOLIDIFY', 'MASK')]
    for runde in range(5):
        [setattr(m, 'show_viewport', False) for m, b in mods]; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(tr, dg); me = to.evaluated_get(dg).data; inv = tr.matrix_world.inverted() @ to.matrix_world; mv = np.zeros(n_)
        if len(me.vertices) != n_: raise RuntimeError('saum: Hemd hat andere Punktzahl')
        for i in range(n_):
            c = inv @ me.vertices[i].co; q, n, _, d = bv.find_nearest(c, .03)
            if q is None: continue
            s = (c-q).dot(n)
            if s < luft and (c-q-n*s).length < .012: mv[i] = min(luft-s, .02)
        m0 = mv.copy()
        for q in range(10): a = np.zeros(n_); k = np.zeros(n_); np.add.at(a, E[:, 0], mv[E[:, 1]]); np.add.at(a, E[:, 1], mv[E[:, 0]]); np.add.at(k, E.ravel(), 1); mv = np.maximum(m0, a/np.maximum(k, 1)*.97)
        no = [v.normal.copy() for v in to.data.vertices]
        for i in np.nonzero(mv > .0002)[0]: v = to.data.vertices[i]; v.co = v.co+no[i]*mv[i]*.7
        if runde < 4:          # iron the crumples out, the next round lifts it again where it touches
            P = np.zeros(n_*3); to.data.vertices.foreach_get('co', P); P = P.reshape(-1, 3); k = np.zeros(n_); np.add.at(k, E.ravel(), 1); w = np.minimum(1, mv/.002)[:, None]*.6
            for q in range(14): a = np.zeros_like(P); np.add.at(a, E[:, 0], P[E[:, 1]]); np.add.at(a, E[:, 1], P[E[:, 0]]); P += (a/np.maximum(k, 1)[:, None]-P)*w
            to.data.vertices.foreach_set('co', P.ravel())
        to.data.update(); print('  saum', int((m0 > 0).sum()), round(float(m0.max())*1000, 1), 'mm', flush=True)
    # the jeans were hidden under the old hem: show them again up to 6 cm above the new one
    from mathutils.kdtree import KDTree; dg = bpy.context.evaluated_depsgraph_get(); me = to.evaluated_get(dg).data; F = {}
    for p in me.polygons:
        for e in p.edge_keys: F[e] = F.get(e, 0)+1
    W_ = [to.matrix_world @ v.co for v in me.vertices]; zu = min(v.z for v in W_)+.22; rand = sorted({i for e, k in F.items() if k == 1 for i in e if W_[i].z < zu}); kd = KDTree(len(rand)); [kd.insert(W_[i], n) for n, i in enumerate(rand)]; kd.balance()
    vt = tr.evaluated_get(dg).data.vertices; g = tr.vertex_groups['shown']; auf = [i for i in range(len(vt)) if kd.find(tr.matrix_world @ vt[i].co)[2] < .06]; g.add(auf, 1., 'REPLACE'); print('  rand', len(rand), 'auf', len(auf), flush=True)
    # the lap itself in jeans cloth, so that nothing shines through between waistband and hem
    b = h.body; f = b.copy(); f.data = b.data.copy(); f.name = 'schoss'; b.users_collection[0].objects.link(f); z = h.body_info.J['upperleg01.L'][2]; co = np.array([v.co for v in f.data.vertices])
    [f.modifiers.remove(m) for m in list(f.modifiers) if m.type in ('MASK', 'SUBSURF')]; g = f.vertex_groups.new(name='schoss_zone'); g.add(np.nonzero((abs(co[:, 0]) < .21) & (co[:, 2] > z-.10) & (co[:, 2] < z+.17))[0].tolist(), 1., 'REPLACE')
    m = f.modifiers.new('zone', 'MASK'); m.vertex_group = 'schoss_zone'; f.data.materials.clear(); f.data.materials.append(tr.data.materials[0]); f.hide_render = False
    f.data.polygons.foreach_set('material_index', np.zeros(len(f.data.polygons), int)); bpy.context.view_layer.update(); print('  schoss', len(f.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices), flush=True)
    [setattr(m, 'show_viewport', b) for m, b in mods]
def s14(t):
    import motion as Mo, innen; from props import MB; from actors import eyes; studio(s=1.5, mitte=(0, 0, 1.), key=.5, fuell=.6); N = t.N; w, l = t.wort('neben'), t.wort('leidet')
    b = MB(12); innen.sofa(b, dict(sofa=innen.fabric('sofa', '#e9b53c', 'floor.carpet-wool', 2.6, .9, .9, .3, .35, .8), eiche=M('holz')), w=1.9, seed=4); so = b.obj('sofa', bpy.context.scene.collection)
    j = sitzend('jonas', -.27); saum(j); a = sitzend('lena', .29, 2, -.07, .025); e, g = eyes(j), eyes(a)
    import _poses as PO; Mo.EMO['ekel'] = PO._e(clo=.80, slit=.75, down=.45, nel=.35, el=.35, op=.03, rt=.45, _keep=0, _brow=0, _blink=.2); PO.EMO_BODY['ekel'] = (-2, 8, 6, -4, 0, 0, -3, 9, 5, 0, 0, .3)          # squeezed eyes, shoulders up
    bl0 = Mo._blinks; Mo._blinks = lambda h, *q: list(bl0(h, *q))+(list(range(l+2, l+18, 2)) if h is a else [])          # she keeps her eyes shut
    with Mo.batch(j, a):
        Mo.idle(j, 0, N, seed=1); Mo.idle(a, 0, N, seed=5); Mo.emotion(j, 'schmunzelt', 0); Mo.emotion(j, 'strahlt', l+6); Mo.emotion(a, 'misstrauisch', 0); Mo.emotion(a, 'geschockt', w, 1.35, blend=3); Mo.emotion(a, 'ekel', l, 1.15, blend=4)
        Mo.set_pose(j, 'sitzt', 0, **knackpose(hoch=.075)); Mo.set_pose(j, 'sitzt', w-1, blend=3, **knackpose(.022, hoch=.075)); Mo.set_pose(j, 'sitzt', w+9, blend=7, **knackpose(hoch=.075))
        Mo.set_pose(a, 'sitzt', 0); Mo.set_pose(a, 'abwehr', l-3, blend=7, sit=True, chest=(-6, 7, -8), clav=(0, -13, 0)); Mo.look(j, (e[0], -.45, 1.0), 0); Mo.look(a, (e[0]+.1, -.35, 1.05), 0); Mo.look(a, (g[0]+.25, -1.6, 1.2), l-2)
    gesichtslicht(e, .4); gesichtslicht(g, .4, 1); kamera([(1, (.10, -2.75, 1.25), (.01, 0, .93)), (l+12, (.12, -2.35, 1.24), (.09, 0, .97)), (N, (-.27, -1.62, 1.103), (-.26, -.2, .983))], 54)
