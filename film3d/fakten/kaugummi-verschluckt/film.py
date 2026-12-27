"""Kaugummi verschluckt: a chewing gum travels mouth -> oesophagus -> stomach -> gut -> toilet.
Needs scikit-image (pip install scikit-image) for the organ models: they are distance fields turned into meshes; `tiefe` (0 = inner surface .. 1 = outer surface)
is stored per vertex, so the cut face shows mucosa / connective tissue / muscle with crisp borders. Scene units: see each model."""
from kern import *
import kern, math, random
import numpy as np
sin, cos, pi = math.sin, math.cos, math.pi
# ================================================================= tools
def smoothstep(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b+(a-b)*h-k*h*(1-h)
def smax(a, b, k): return -smin(-a, -b, k)
def ein(f, a, b):                                   # eased 0..1 between two frames
    return float(smoothstep(a, b, f))
def feder(f, a, d=10, w=1.5):                       # springy 0 -> 1 that starts at frame a
    x = max(0., (f-a)/d); return 1-math.exp(-4.2*x)*cos(w*2*pi*x) if x > 0 else 0.
class Rausch:
    """smooth 3d noise (sum of sines, cheap and the same for every frame)"""
    def __init__(s, seed, n=14, lo=.6, hi=1.8):
        g = np.random.default_rng(seed); d = g.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; s.k = (d*g.uniform(lo, hi, n)[:, None]).astype('f4'); s.p = g.uniform(0, 6.28, n).astype('f4'); s.a = 1.6/math.sqrt(n)
    def __call__(s, X, Y, Z, f=1.):
        o = np.zeros(np.broadcast(X, Y, Z).shape, 'f4')
        for k, p in zip(s.k, s.p): o += np.sin((X*k[0]+Y*k[1]+Z*k[2])*f*3+p)
        return o*s.a
def setzen(me, v, f, attr=None, mi=None):
    """(re)fills a mesh from arrays: v (n,3), f (m,3|4), attr = {name: per vertex float}"""
    v = np.asarray(v, 'f4'); f = np.asarray(f, 'i4'); k = f.shape[1]
    if len(me.vertices) != len(v) or len(me.polygons) != len(f):
        me.clear_geometry(); me.vertices.add(len(v)); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(len(f), dtype='i4')*k)
        me.vertices.foreach_set('co', v.ravel()); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
        if mi is not None: me.polygons.foreach_set('material_index', np.asarray(mi, 'i4'))
    else: me.vertices.foreach_set('co', v.ravel())
    for n, a in (attr or {}).items(): q = me.attributes.get(n) or me.attributes.new(n, 'FLOAT', 'POINT'); q.data.foreach_set('value', np.asarray(a, 'f4'))
    me.update()
def netz(name, v, f, m, attr=None, mi=None):
    import bpy; me = bpy.data.meshes.new(name); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    for q in (m if isinstance(m, (list, tuple)) else [m]): me.materials.append(M(q) if isinstance(q, str) else q)
    setzen(me, v, f, attr, mi); return o
def live(fn):
    """fn(frame) runs before every frame (and now): for meshes that are computed per frame"""
    import bpy
    def h(sc, *a): fn(sc.frame_current)
    bpy.app.handlers.frame_change_pre.append(h); fn(1); return fn
def gemerkt(name, fn):
    """keeps an expensive mesh in cache/ (key = name + source of the model functions)"""
    import hashlib, inspect; q = hashlib.md5((name+''.join(inspect.getsource(f) for f in (magen_teile, magen, nah, huelle, spline))+repr(MAGEN_C[::9])+repr(DARM_C[::9])+repr(ROHR_C[::9])).encode()).hexdigest()[:12]; d = kern.W+'/_netze'; os.makedirs(d, exist_ok=True); p = f'{d}/{q}.npz'
    if os.path.exists(p): z = np.load(p); return z['v'], z['f'], dict(tiefe=z['t'])
    v, f, a = fn(); np.savez(p[:-4]+f'.{os.getpid()}.npz', v=v, f=f, t=a['tiefe']); os.replace(p[:-4]+f'.{os.getpid()}.npz', p); return v, f, a
def huelle(feld, lo, hi, h, tief=None):
    """distance field -> triangles. feld(X, Y, Z) negative inside; tief(v) -> attribute dict for the vertices"""
    from skimage.measure import marching_cubes
    n = [int((b-a)/h)+1 for a, b in zip(lo, hi)]; ax = [np.linspace(a, a+(k-1)*h, k, dtype='f4') for a, k in zip(lo, n)]; X, Y, Z = np.meshgrid(*ax, indexing='ij'); d = feld(X, Y, Z)
    v, f, _, _ = marching_cubes(np.pad(d, 1, constant_values=max(h, float(d.max()))), 0., spacing=(h,)*3); v = (v+np.array(lo, 'f4')-h).astype('f4'); f = f[:, ::-1]
    return v, f, (tief(v) if tief else {})
def nah(P, C, R, stufen=None):
    """tapered tube around the polyline C (k,3) with radii R: returns distance and position 0..1 of the closest place"""
    sh = P[0].shape; d = np.full(sh, 1e9, 'f4'); u = np.zeros(sh, 'f4'); k = len(C)
    for i in range(k-1):
        a, b = C[i], C[i+1]; ab = b-a; L = float(ab @ ab)+1e-12; t = np.clip(((P[0]-a[0])*ab[0]+(P[1]-a[1])*ab[1]+(P[2]-a[2])*ab[2])/L, 0, 1)
        q = np.sqrt((P[0]-a[0]-t*ab[0])**2+(P[1]-a[1]-t*ab[1])**2+(P[2]-a[2]-t*ab[2])**2)-(R[i]+(R[i+1]-R[i])*t); m = q < d; d[m] = q[m]; u[m] = ((i+t)/(k-1))[m]
    return d, u
def spline(P, n):
    """smooth curve through the points, n samples with even spacing"""
    from scipy.interpolate import CubicSpline; P = np.asarray(P, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1)**.5)]; c = CubicSpline(s, P, bc_type='natural'); q = c(np.linspace(0, s[-1], n*8)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]
    return np.stack([np.interp(np.linspace(0, L[-1], n), L, q[:, i]) for i in range(q.shape[1])], 1)
def rinne(C, ri, ra, falten=None, offen=True, n=56, ab=0., Ca=None, aussen=None):
    """swept wall along a curve in the xz plane, front half (towards -y) cut away when offen. ri, ra = inner / outer radius per station; falten(u, phi) = height of the folds
    returns vertices, quads, attribute tiefe. ab = shift of the cut plane"""
    C = np.asarray(C, float); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([T[:, 2], 0*T[:, 0], -T[:, 0]], 1); B = np.array([0, 1., 0]); m = len(C); u = np.linspace(0, 1, m)
    if offen: ph = np.linspace(0, pi, n)
    else: ph = np.linspace(0, 2*pi, 2*n, endpoint=False)
    fo = falten(u[:, None], ph[None]) if falten else np.zeros((m, len(ph))); r1 = ri[:, None]-fo; r2 = np.repeat(ra[:, None], len(ph), 1)-(aussen(u[:, None], ph[None]) if aussen else 0); Ca = C if Ca is None else np.asarray(Ca, float)
    P = lambda r, C=C: C[:, None]+r[..., None]*(np.cos(ph)[None, :, None]*N[:, None]+np.sin(ph)[None, :, None]*B)
    I, O = P(r1), P(r2, Ca)
    if offen:
        k = 9; t = np.linspace(0, 1, k+2)[1:-1]; w = (ra-ri)[:, None]*.12; rund = lambda t: np.maximum(0, 1-t/.10)**2+np.maximum(0, 1-(1-t)/.10)**2
        def rand(a, b): e = a[:, None]*(1-t)[None, :, None]+b[:, None]*t[None, :, None]; e[..., 1] += w*rund(t)[None]; return e
        I[:, 0, 1] += w[:, 0]*1.0; I[:, -1, 1] += w[:, 0]*1.0; O[:, 0, 1] += w[:, 0]*1.0; O[:, -1, 1] += w[:, 0]*1.0
        ring = np.concatenate([I, rand(I[:, -1], O[:, -1]), O[:, ::-1], rand(O[:, 0], I[:, 0])], 1); td = np.r_[np.zeros(n), t, np.ones(n), t[::-1]]; q = ring.shape[1]
        V = ring.reshape(-1, 3); i, j = np.meshgrid(np.arange(m-1), np.arange(q), indexing='ij'); a = i*q+j; b = i*q+(j+1) % q; F = np.stack([a, b, b+q, a+q], -1).reshape(-1, 4); at = np.tile(td, m)
    else:
        q = 2*n; V = np.concatenate([I.reshape(-1, 3), O.reshape(-1, 3)]); i, j = np.meshgrid(np.arange(m-1), np.arange(q), indexing='ij'); a = i*q+j; b = i*q+(j+1) % q; F = np.stack([a, b, b+q, a+q], -1).reshape(-1, 4); F = np.concatenate([F, F[:, ::-1]+m*q]); at = np.r_[np.zeros(m*q), np.ones(m*q)]
    V = V.copy(); V[:, 1] += ab; return V, F, dict(tiefe=at)
# ================================================================= materials
def _lager(nt, stufen, fac):
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stufen): e.new(.5)
    for q, (p, c) in zip(e, stufen): q.position = p; q.color = (*rgb(c), 1)
    nt.links.new(fac, r.inputs[0]); return r
def wandmat(name='wand', innen='#f0868c', innen2='#e0646e', naht='#ffd9c4', muskel='#b8272f', muskel2='#8e1620', aussen='#d8505a', korn=9., nass=.8, adern=.55, sss=.25, faser=(1, 1, 5)):
    """organ wall: colour by depth (attribute tiefe), wet, with fine vessels under the mucosa and muscle fibres on the cut"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = mat(name, innen, .24, sss=sss, sss_r=.05, lack=nass); nt = m.node_tree; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); new = nt.nodes.new
    at = new('ShaderNodeAttribute'); at.attribute_name = 'tiefe'; tc = new('ShaderNodeTexCoord'); n1 = new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = korn*.35; n1.inputs['Detail'].default_value = 3; L(tc.outputs['Object'], n1.inputs['Vector'])
    ad = new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .10; L(n1.outputs[0], ad.inputs[0]); L(at.outputs['Fac'], ad.inputs[2]); su = new('ShaderNodeMath'); su.operation = 'SUBTRACT'; su.inputs[1].default_value = .05; L(ad.outputs[0], su.inputs[0])       # slightly wavy borders between the layers
    ram = _lager(nt, [(0, innen), (.20, innen), (.24, naht), (.36, naht), (.41, muskel), (.66, muskel2), (.70, muskel), (.93, muskel), (.97, aussen)], su.outputs[0])
    # mucosa: blotches + thin vessels
    n2 = new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = korn*.5; L(tc.outputs['Object'], n2.inputs['Vector']); b1 = _lager(nt, [(.35, '#ffffff'), (.65, '#d9909a')], n2.outputs[0])
    mx = new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = .75; L(ram.outputs[0], mx.inputs['A']); L(b1.outputs[0], mx.inputs['B'])
    vo = new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = korn*.45; wa = new('ShaderNodeTexNoise'); wa.inputs['Scale'].default_value = korn*.6; L(tc.outputs['Object'], wa.inputs['Vector']); mv = new('ShaderNodeVectorMath'); mv.operation = 'MULTIPLY_ADD'; mv.inputs[1].default_value = (3./korn,)*3; L(wa.outputs[1], mv.inputs[0]); L(tc.outputs['Object'], mv.inputs[2]); L(mv.outputs[0], vo.inputs['Vector'])
    vr = _lager(nt, [(0, '#d8606e'), (.05, '#ffffff')], vo.outputs['Distance']); nur = new('ShaderNodeMapRange'); nur.inputs['From Min'].default_value = .02; nur.inputs['From Max'].default_value = .10; nur.inputs['To Min'].default_value = adern; nur.inputs['To Max'].default_value = 0; L(at.outputs['Fac'], nur.inputs['Value'])
    m2 = new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; L(nur.outputs[0], m2.inputs['Factor']); L(mx.outputs['Result'], m2.inputs['A']); L(vr.outputs[0], m2.inputs['B']); L(m2.outputs['Result'], p.inputs['Base Color'])
    mp = new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = faser; L(tc.outputs['Object'], mp.inputs[0]); n3 = new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = korn*1.6; n3.inputs['Detail'].default_value = 4; L(mp.outputs[0], n3.inputs['Vector']); bu = new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .30; bu.inputs['Distance'].default_value = .25/korn; L(n3.outputs[0], bu.inputs['Height']); L(bu.outputs[0], p.inputs['Normal'])
    return m
def fluessig(name='saft', farbe='#fff0a0', rand='#fff6c8', klar=.80, spiegel=.9, rau=.03):
    """clear coloured liquid without refraction: quick, no noise. klar = how much light passes"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); new = nt.nodes.new; L = nt.links.new; out = new('ShaderNodeOutputMaterial'); tr = new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*rgb(farbe), 1)
    di = new('ShaderNodeBsdfPrincipled'); di.inputs['Base Color'].default_value = (*rgb(farbe), 1); di.inputs['Roughness'].default_value = .15; di.inputs['Emission Color'].default_value = (*rgb(rand), 1); di.inputs['Emission Strength'].default_value = .12; m1 = new('ShaderNodeMixShader'); m1.inputs[0].default_value = 1-klar; L(tr.outputs[0], m1.inputs[1]); L(di.outputs[0], m1.inputs[2])
    gl = new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = rau; fr = new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.33; mu = new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = spiegel; ge = new('ShaderNodeNewGeometry'); vo = new('ShaderNodeMath'); vo.operation = 'SUBTRACT'; vo.inputs[0].default_value = 1; L(ge.outputs['Backfacing'], vo.inputs[1]); mb = new('ShaderNodeMath'); mb.operation = 'MULTIPLY'; L(fr.outputs[0], mb.inputs[0]); L(vo.outputs[0], mb.inputs[1]); L(mb.outputs[0], mu.inputs[0]); m2 = new('ShaderNodeMixShader'); L(mu.outputs[0], m2.inputs[0]); L(m1.outputs[0], m2.inputs[1]); L(gl.outputs[0], m2.inputs[2]); L(m2.outputs[0], out.inputs[0]); kern._M[name] = m; return m
def geist(name='geist', farbe='#dff4ff', rand='#ffffff', staerke=.95, exp=2.2):
    """glass skin: only the outline glows, the middle stays clear"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); new = nt.nodes.new; L = nt.links.new; out = new('ShaderNodeOutputMaterial'); tr = new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*rgb('#f8fdff'), 1); em = new('ShaderNodeEmission'); em.inputs[0].default_value = (*rgb(rand), 1); em.inputs[1].default_value = 1.
    lw = new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; po = new('ShaderNodeMath'); po.operation = 'POWER'; po.inputs[1].default_value = exp; L(lw.outputs['Facing'], po.inputs[0]); mu = new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = staerke; L(po.outputs[0], mu.inputs[0])
    mx = new('ShaderNodeMixShader'); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); gl = new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .08; m2 = new('ShaderNodeMixShader'); m2.inputs[0].default_value = .0; L(mx.outputs[0], m2.inputs[1]); L(gl.outputs[0], m2.inputs[2]); L(m2.outputs[0], out.inputs[0]); kern._M[name] = m; return m
def gummimat(name='kaugummi', farbe='#ff5fa8', tief='#f0408e', rau=.34, lack=.45, leucht=0.):
    if name in kern._M: return kern._M[name]
    m = mat(name, farbe, rau, sss=.35, sss_farbe=(1, .35, .45), sss_r=.10, lack=lack, relief=.35, korn=7, fleck=.35, fleck_farbe=tief)
    if leucht: p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value = (*rgb(farbe), 1); p.inputs['Emission Strength'].default_value = leucht
    return m
# ================================================================= chewing gum: soft chewed lump, radius about 1, folds and tooth dents
_G = {}
def gummi_form(seed=1, h=.055, zaehne=True):
    if (seed, h, zaehne) in _G: return _G[seed, h, zaehne]
    g = np.random.default_rng(seed); L = [((0, 0, 0), .62)]+[(tuple(np.clip(g.normal(size=3), -1.3, 1.3)*np.array([.36, .28, .24])), g.uniform(.34, .50)) for _ in range(7)]; N = Rausch(seed+40, 10, .5, 1.1); K = Rausch(seed+70, 9, .45, .9); K2 = Rausch(seed+90, 9, .5, 1.)
    dell = [(np.array([x, -.10+.05*x*x, .80]), .30) for x in (-.62, -.18, .26, .68)]
    def feld(X, Y, Z):
        d = np.full(X.shape, 9., 'f4')
        for (a, b, c), r in L: d = smin(d, np.sqrt((X-a)**2+((Y-b)*1.05)**2+((Z-c)*1.15)**2)-r, .22)
        d += .045*N(X, Y, Z, .9); f = K(X, Y, Z, .8); d += .085*np.exp(-(f/.10)**2)*smoothstep(-.3, .5, K2(X, Y, Z, .7)); f2 = K2(X, Y, Z, 1.1); d += .05*np.exp(-(f2/.10)**2)*smoothstep(-.2, .6, -K(X, Y, Z, .5))
        if zaehne:
            for c, r in dell: d = smax(d, r-np.sqrt((X-c[0])**2+((Y-c[1])*.55)**2+(Z-c[2])**2), .10)
        return d
    v, f, _ = huelle(feld, (-1.35, -1.2, -1.1), (1.35, 1.2, 1.1), h); v -= (v.max(0)+v.min(0))/2; v /= np.abs(v).max(); _G[seed, h, zaehne] = v, f; return v, f
def gummi(r=.5, seed=1, m=None, loc=(0, 0, 0), h=.055, zaehne=True, name='gummi'):
    v, f = gummi_form(seed, h, zaehne); o = netz(name, v*r, f, m or gummimat()); o.location = loc; return o
# ================================================================= stomach (1 unit = 10 cm): fundus top right in the picture, exit (pylorus) lower left
MAGEN_C = spline([(.30, 0, 1.02, .30), (.36, 0, .78, .47), (.40, 0, .30, .50), (.30, 0, -.22, .47), (.02, 0, -.62, .40), (-.36, 0, -.72, .29), (-.66, 0, -.60, .17), (-.82, 0, -.50, .10)], 46)
ROHR_C = spline([(0, 0, 5.4, .10), (-.12, 0, 3.6, .10), (-.27, 0, 2.2, .10), (-.27, 0, 1.4, .10), (-.10, 0, .98, .12), (.16, 0, .72, .16)], 40)
DARM_C = spline([(-.80, 0, -.51, .085), (-.92, 0, -.47, .17), (-1.10, 0, -.46, .20), (-1.27, 0, -.62, .19), (-1.32, 0, -.95, .18), (-1.30, 0, -1.5, .18)], 24)
PF = np.array([-.835, 0, -.497])                                                                  # middle of the pylorus
def magen_teile(P, falten=.055, pfoertner=.0, seed=3, darm=True, welle=None):
    """returns (hollow, wall, thickness) distance fields. pfoertner = opening radius 0..0.09"""
    X, Y, Z = P; C = MAGEN_C[:, :3].astype('f4'); R = MAGEN_C[:, 3].copy(); d1, u = nah(P, C, R); d2, _ = nah(P, ROHR_C[:, :3].astype('f4'), ROHR_C[:, 3]); hohl = smin(d1, d2, .10); dick = .085+.05*smoothstep(.62, .95, u)
    if darm:
        d3, u3 = nah(P, DARM_C[:, :3].astype('f4'), DARM_C[:, 3]); a = np.sqrt((X-PF[0])**2+(Y-PF[1])**2+(Z-PF[2])**2); hohl = smin(hohl, d3, .05); e = X-PF[0]; w = np.exp(-(a/.27)**4); hohl = hohl+(.105-pfoertner)*np.exp(-(e/.055)**2)*w
        dick = dick+(.06-dick)*smoothstep(.0, -.12, e)+.075*np.exp(-(e/.09)**2)*w
    glatt = hohl
    if falten:                                       # rugae: thick winding folds that run along the stomach
        i = np.clip((u*(len(C)-1)).astype(int), 0, len(C)-2); T = (C[i+1]-C[i]); T /= np.linalg.norm(T, axis=-1, keepdims=True)+1e-9; q = (X-C[i][..., 0])*T[..., 2]-(Z-C[i][..., 2])*T[..., 0]; ph = np.arctan2(Y, q); N = Rausch(seed, 12, .5, 1.3)
        w = ph*8+2.4*N(X, Y, Z, .95)+1.2*N(X, Y, Z, 2.1); g = 1-np.abs(np.sin(w/2))**1.5; g = g*np.clip(.85+.35*N(X, Y, Z, 1.7), .3, 1.3); m = smoothstep(.0, .10, u)*smoothstep(1., .80, u)*smoothstep(.0, .10, d2); m = np.maximum(m, .55*smoothstep(.0, .1, d2)*(u < .03)); hohl = hohl+falten*g*m
        if darm: hohl = hohl+.03*(.5+.5*np.cos(u3*95))**2*smoothstep(.18, .3, u3)*smoothstep(0, .06, d1-d3)
    return hohl, glatt, dick
_MG = {}
def magen(offen=True, h=.014, pfoertner=0., darm=True, m=None, falten=.15, unten=-1.5, oben=2.3):
    k = (offen, h, pfoertner, darm, falten, unten, oben)
    if k not in _MG:
        def feld(X, Y, Z):
            hohl, glatt, dick = magen_teile((X, Y, Z), falten if offen else 0, pfoertner, darm=darm); d = smax(glatt-dick, -hohl, .012) if offen else glatt-dick
            if offen: d = smax(d, -Y, .016)
            return smax(smax(d, Z-oben, .02), unten-Z, .02)
        def tief(v): P = tuple(v[:, i].astype('f4') for i in range(3)); hohl, glatt, dick = magen_teile(P, falten if offen else 0, pfoertner, darm=darm); return dict(tiefe=np.clip(hohl/(dick+hohl-glatt), 0, 1)) if offen else dict(tiefe=np.ones(len(v)))
        _MG[k] = gemerkt(repr(k), lambda: huelle(feld, (-1.62, -.05 if offen else -.75, unten-.05), (1.08, .75, oben+.05), h, tief))
    v, f, a = _MG[k]; return netz('magen', v, f, m or wandmat(korn=9, adern=.22), a)
def magensaft(stand, m=None, h=.02, wellen=None):
    """liquid in the open stomach below height `stand`; wellen(X, Y) -> height offset"""
    def feld(X, Y, Z):
        hohl, _, _ = magen_teile((X, Y, Z), .15, 0., darm=False); return smax(smax(hohl-.004, Z-stand-(wellen(X, Y) if wellen else 0), .02), .012-Y, .012)
    v, f, a = huelle(feld, (-1., -.02, -1.15), (1., .6, stand+.12), h); return netz('saft', v, f, m or fluessig())
# ================================================================= gut (same units and place as the stomach)
KOLON_P = [(-1.18, 0, -3.62), (-1.24, 0, -3.1), (-1.27, 0, -2.3), (-1.20, 0, -1.66), (-.90, 0, -1.45), (-.35, 0, -1.56), (.30, 0, -1.55), (.86, 0, -1.28), (1.18, 0, -1.36), (1.29, 0, -2.2), (1.28, 0, -3.0), (1.10, 0, -3.62), (.66, 0, -3.72), (.38, 0, -3.42), (.08, 0, -3.44), (.0, 0, -3.9), (0, 0, -4.5)]
def kolon(offen=False, m=None, y=0.):
    C = spline(KOLON_P, 520); L = np.linalg.norm(np.diff(C, axis=0), axis=1).sum(); s = np.linspace(0, L, len(C)); eng = smoothstep(L-2.6, L-1.6, s); R = .235-.055*eng; R = R*np.sqrt(np.clip(1-np.clip(1-s/.22, 0, 1)**2, .0004, 1))
    def hau(u, ph): t = np.exp(-((np.mod(ph-.4, 2*pi/3)-pi/3)/.16)**2); b = 1-np.abs(np.sin(pi*u*L/.36+.0*ph))**.55; return (.070*b*(1-.45*eng[:, None])+.030*t*(1-b))*np.clip(s/.2, 0, 1)[:, None]
    v, f, a = rinne(C, R, R+.035, hau, offen, 44, y, aussen=hau); return netz('kolon', v, f, m or wandmat('kolonwand', '#f3a08c', '#e07a6a', '#ffe0cc', '#c8503f', '#a83a30', '#e8806a', korn=9, adern=.25), a), C
_DD = {}
def schlingen(seed=5, n=520, lo=(-1.06, -.38, -3.50), hi=(1.06, .28, -1.70), r=.128):
    """small bowel: a line that keeps growing inside the frame of the colon until it lies in loops"""
    pf = f'{kern.W}/_netze/darm_{seed}_{n}_{lo}_{hi}_{r}.npy'.replace(' ', '')
    if seed in _DD: return _DD[seed]
    if os.path.exists(pf): _DD[seed] = np.load(pf); return _DD[seed]
    g = np.random.default_rng(seed); lo, hi = np.array(lo)+r, np.array(hi)-r; c = (lo+hi)/2; rz = np.linspace(hi[2], lo[2]+.1, 5); W = [(sx*(hi[0]-.12)*(1 if (k % 2 == 0) == (sx > 0) else 1)*q, .14*(-1)**k, z) for k, z in enumerate(rz) for sx, q in (((-1, 1), (-1, .35), (1, .35), (1, 1)) if k % 2 == 0 else ((1, 1), (1, .35), (-1, .35), (-1, 1)))]; P = spline(W, n)+g.normal(size=(n, 3))*.02; a0, a1 = P[0].copy(), P[-1].copy()
    l0 = np.linalg.norm(np.diff(P, axis=0), axis=1).mean(); I = np.arange(n); weit = np.abs(I[:, None]-I[None]) > 9
    for it in range(900):
        l = l0+(.066-l0)*min(1, it/650); D = P[:, None]-P[None]; d = np.sqrt((D**2).sum(-1))+1e-6; w = np.where(weit & (d < 2.12*r), (2.12*r-d)/d, 0); F = (D*w[..., None]).sum(1)*.22
        e = np.diff(P, axis=0); q = np.linalg.norm(e, axis=1)+1e-6; k = (e*((q-l)/q)[:, None])*.45; F[:-1] += k; F[1:] -= k; F[1:-1] += .16*(P[:-2]+P[2:]-2*P[1:-1]); P = P+np.clip(F, -.03, .03)+g.normal(size=P.shape)*.002*(it < 500); P = np.clip(P, lo, hi); P[0], P[-1] = a0, a1
    _DD[seed] = spline(P[::3], 900); os.makedirs(os.path.dirname(pf), exist_ok=True); np.save(pf, _DD[seed]); return _DD[seed]
def duenndarm(m=None, r=.128):
    """closed tube along the free 3d line (parallel frames)"""
    C = schlingen(r=r); n = 18; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.zeros_like(C); q = np.cross(T[0], (0, 1, .3)); N[0] = q/np.linalg.norm(q)
    for i in range(1, len(C)): q = N[i-1]-T[i]*(N[i-1] @ T[i]); N[i] = q/np.linalg.norm(q)
    B = np.cross(T, N); ph = np.linspace(0, 2*pi, n, endpoint=False); s = np.arange(len(C)); rr = r*(1-.07*(.5+.5*np.cos(s*.62))**3-.06*np.sin(s*.045)); V = C[:, None]+rr[:, None, None]*(np.cos(ph)[None, :, None]*N[:, None]+np.sin(ph)[None, :, None]*B[:, None]); i, j = np.meshgrid(np.arange(len(C)-1), np.arange(n), indexing='ij'); a = i*n+j; b = i*n+(j+1) % n
    return netz('duenndarm', V.reshape(-1, 3), np.stack([a, b, b+n, a+n], -1).reshape(-1, 4)[:, ::-1], m or wandmat('darmwand', '#f7a8a0', aussen='#f59a94', muskel='#ee8880', korn=10, adern=.3), dict(tiefe=np.ones(len(C)*n))), C
def rumpf(m=None, hoehe=12.2, z=-15.1, y=.10):
    """glass mannequin around the organs"""
    import human as H, bpy; from mathutils import Matrix
    h = H.Human('rumpf', macro=dict(gender=.75, age=.5, muscle=.5, weight=.42, height=.55, proportions=.7)); o = h.body; bpy.context.view_layer.update(); me = o.data; n = len(me.vertices); co = np.empty(n*3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); q = bpy.data.meshes.new('rumpf_m')
    F = [tuple(p.vertices) for p in me.polygons]; keep = co[:, 2] > .55; from mathutils.bvhtree import BVHTree; from mathutils import Vector; bv = BVHTree.FromPolygons([tuple(v) for v in co], F); top = co[:, 2].max(); mitte = np.array([0, float(np.median(co[co[:, 2] > top-.12, 1])), top-.11])
    for i in np.nonzero(co[:, 2] > top-.27)[0]:       # vertices with skin further out belong to eye sockets, mouth, nostrils
        d = Vector(co[i]-mitte); d.z *= .4; d.normalize(); hit = bv.ray_cast(Vector(co[i])+d*.0015, d, .2); keep[i] = hit[0] is None
    F = [f for f in F if all(keep[i] for i in f)]; q.from_pydata([tuple(v) for v in co], [], F); q.update(); q.polygons.foreach_set('use_smooth', [True]*len(q.polygons)); b = bpy.data.objects.new('glasrumpf', q); bpy.context.scene.collection.objects.link(b)
    s = b.modifiers.new('glatt', 'SMOOTH'); s.factor = .5; s.iterations = 14; u = b.modifiers.new('sub', 'SUBSURF'); u.levels = u.render_levels = 1; b.scale = (hoehe,)*3; b.location = (0, y, z); q.materials.append(m or geist()); bpy.data.objects.remove(o); bpy.data.objects.remove(h.rig); return b
# ================================================================= oesophagus with muscle wave (1 unit = 2 cm)
def speiseroehre(zg, auf, kraft=None, m=None):
    """zg(f) = height of the gum, auf(f) = opening 0..1 of the lower ring (at z = -5). Mesh is computed per frame"""
    zs = np.r_[np.linspace(5, -4.4, 190), np.linspace(-4.4, -5.35, 50)[1:]]; k = 60; w = np.linspace(0, 1, k)[1:]; R0 = 2.6
    glocke_z = -5.35-.55*np.sin(w*pi/2)**1.6-3.4*w**3; mat_ = m or wandmat('speise', '#f58f92', '#e0646e', korn=2.2, adern=.14, faser=(1, 1, 3)); ob = [None]
    def bau(f):
        g = zg(f); o = auf(f); d = zs-g; ri = .17+.27*np.exp(-(d/.42)**2)+.13*np.exp(-((d+.75)/.6)**2)-.13*np.exp(-((d-.92)/.42)**2)-.04*smoothstep(.9, 2., d)                 # wide around the lump, squeezed above it
        s = np.exp(-((zs+5.)/.26)**2); ri = ri*(1-s)+s*(.045+.42*o); ri = np.maximum(ri, .04)
        dick = .21+.12*np.exp(-((d-.95)/.45)**2)+.10*np.exp(-((zs+5.)/.30)**2)*(1-.5*o)
        rb = ri[-1]+(R0-ri[-1])*(1-np.cos(w*pi/2)); r = np.r_[ri, rb]; z = np.r_[zs, glocke_z]; p = np.stack([r, z], 1); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; dd = np.r_[dick, np.full(len(w), dick[-1])]; ra = r-t[:, 1]*dd; za = z+t[:, 0]*dd
        eng = np.clip(1-(r-.04)/.42, 0, 1); C = np.stack([0*z, 0*z, z], 1); Ca = np.stack([0*z, 0*z, za], 1); fern = np.r_[np.ones(len(zs)), 1-w][:, None]
        def falten(u, ph): return np.minimum(.075*(.35+.65*eng[:, None]), r[:, None]*.42)*(.5+.5*np.cos(9*ph+.5*np.sin(z[:, None]*1.7)+.6))**1.2*fern+.05*(1-fern)*(.5+.5*np.cos(26*ph+2*np.sin(3*r[:, None])))
        return rinne(C[::-1], r[::-1], ra[::-1], lambda u, ph: falten(u, ph)[::-1], True, 72, 0, Ca[::-1])
    def neu(f):
        v, q, a = bau(f)
        if ob[0] is None: ob[0] = netz('speiseroehre', v, q, mat_, a)
        else: setzen(ob[0].data, v, q)
    live(neu); return ob[0]
# ================================================================= pylorus passage (1 unit = 2 cm): stomach end top right -> small bowel lower left
PASS_C = spline([(3.6, 0, 5.4), (2.6, 0, 3.4), (1.75, 0, 1.75), (.85, 0, .62), (0, 0, 0), (-.75, 0, -.62), (-1.22, 0, -1.6), (-1.30, 0, -2.9), (-1.2, 0, -4.4)], 420); PASS_L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(PASS_C, axis=0), axis=1))]; PASS_0 = float(PASS_L[np.argmin(np.linalg.norm(PASS_C, axis=1))])
def auf_weg(s):                                      # place on the passage, s = way from the pylorus (positive = already in the small bowel)
    q = np.clip(PASS_0+s, 0, PASS_L[-1]); return np.array([np.interp(q, PASS_L, PASS_C[:, i]) for i in range(3)])
def passage(welle, auf, m=None):
    """welle(f) = place of the muscle ring that squeezes (way from the pylorus), auf(f) = opening of the pylorus 0..1"""
    s = PASS_L-PASS_0; ob = [None]; mat_ = m or wandmat('passage', korn=2.4, adern=.12, faser=(1, 1, 1)); N = Rausch(8, 12, .5, 1.2)
    def neu(f):
        w, o = welle(f), auf(f); r0 = np.where(s < 0, .50+.95*smoothstep(0, -2.7, s), .50+.16*smoothstep(0, .9, s)); ring = np.exp(-(s/.26)**2); sq = np.exp(-((s-w)/.42)**2)*smoothstep(.1, -.35, w); r = r0*(1-.62*sq); r = r*(1-ring)+ring*(.05+.44*o); dick = .24-.05*smoothstep(0, 1, s)+.26*np.exp(-(s/.30)**2)*(1-.35*o)+.20*sq
        T = np.gradient(PASS_C, axis=0)
        def falten(u, ph):
            S = s[:, None]; a = .16*smoothstep(-.25, -1.1, S)*(.5+.5*np.cos(8*ph+1.4*np.sin(S*1.3+ph)))**1.3; b = .15*smoothstep(.35, .8, S)*np.exp(-((np.mod(S+.05*np.sin(3*ph), .42)-.21)/.075)**2); c = .10*np.exp(-(S/.3)**2)*(.5+.5*np.cos(9*ph))*(.5+.5*o); return np.minimum(a+b+c, r[:, None]*.45)
        v, q, a = rinne(PASS_C, r, r+dick, falten, True, 72)
        if ob[0] is None: ob[0] = netz('passage', v, q, mat_, a)
        else: setzen(ob[0].data, v, q)
    live(neu); return ob[0]
# ================================================================= classroom, Lena (metres)
TISCH = (0, -.56, .76)                                # desk: middle of the top, 70 x 50 cm, edge towards the camera at y = -.81
def schulbank(alt=True):
    import bpy; x, y, z = TISCH; hz = mat('buche', '#dfae72', .38, lack=.35, relief=.12, korn=9, fleck=.35, fleck_farbe='#c98f52'); st = mat('gestell', '#3f78b8', .3, lack=.5)
    pl = box((.70, .50, .025), (x, y, z-.0125), hz, .006, 'platte'); O = [pl]
    for sx in (-1, 1):
        O.append(schlauch([(x+sx*.30, y+.20, .02), (x+sx*.30, y+.20, z-.045), (x+sx*.30, y+.10, z-.030), (x+sx*.30, y-.10, z-.030), (x+sx*.30, y-.17, z-.045), (x+sx*.30, y-.20, .02)], .0125, st))
    O.append(schlauch([(x-.30, y+.17, z-.05), (x+.30, y+.17, z-.05)], .010, st)); return O
def klasse():
    """bright wall, green board, window light"""
    from common import area; from mathutils import Vector
    wand = box((9, .1, 7), (0, 2.3, 2.4), mat('klassenwand', '#f6ead0', .8), 0); tafel = box((2.3, .03, 1.15), (.25, 2.22, 1.55), mat('tafel', '#1f6b4c', .55, fleck=.35, fleck_farbe='#2f7f5e', korn=6), .01); rah = [box((2.4, .05, .05), (.25, 2.21, 1.55+q*.60), mat('leiste', '#c8955a', .5), .01) for q in (-1, 1)]+[box((.05, .05, 1.25), (.25+q*1.18, 2.21, 1.55), mat('leiste', '#c8955a', .5), .01) for q in (-1, 1)]
    k = mat('kreide', '#f7f7f0', .9); rng = random.Random(4)
    strich = lambda P: schlauch([(a, 2.20, b) for a, b in P], .009, k)
    strich([(-.55+.20*cos(q*pi/8), 1.72+.20*sin(q*pi/8)) for q in range(17)]); [strich([(-.55+.25*cos(a), 1.72+.25*sin(a)), (-.55+.36*cos(a), 1.72+.36*sin(a))]) for a in [q*pi/4 for q in range(8)]]
    strich([(.55, 1.25), (.55, 1.62), (.80, 1.85), (1.05, 1.62), (1.05, 1.25), (.55, 1.25)]); strich([(.55, 1.62), (1.05, 1.62)]); strich([(.74, 1.25), (.74, 1.45), (.87, 1.45), (.87, 1.25)])
    box((.10, .16, 1.9), (-1.75, 2.15, 1.75), mat('fensterrahmen', '#ffffff', .4), .01); fe = box((1.2, .02, 1.8), (-2.4, 2.24, 1.75), mat('himmel', '#bfe6ff', .5, leucht=1.6), 0); return wand
def lena(pose='sitzt'):
    h = mensch('lena', 'drinnen', 'sitzt', detail='mid'); return h
# ================================================================= inside the small bowel (radius about 1)
TUNNEL = spline([(0, -4, 0), (0, 0, 0), (.5, 4.5, .15), (2.6, 9., .3), (4.6, 13.5, -.4), (4.2, 18., -1.5)], 560)
def im_tunnel(s): n = len(TUNNEL)-1; q = np.clip(s, 0, 1)*n; return np.array([np.interp(q, np.arange(n+1), TUNNEL[:, i]) for i in range(3)])
def tunnel(eng, zotten=62000):
    """eng(f, u) = factor of the radius along the tube (muscle wave). Folds run across, villi stand on them"""
    C = TUNNEL; m = len(C); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.cross(T, (0, 0, 1.)); N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(N, T); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; u = L/L[-1]; n = 120; ph = np.linspace(0, 2*pi, n, endpoint=False); g = np.random.default_rng(4)
    pit = .78; k = np.floor(L/pit); a0 = g.uniform(0, 6.28, 200)[k.astype(int)]; a1 = g.uniform(.75, 1.15, 200)[k.astype(int)]
    def rad(Li, a0, a1, p): x = np.mod(Li, pit)/pit-.5+.05*np.sin(3*p+a0); return 1.02-.34*a1*np.exp(-(x/.13)**2)*(.62+.38*np.cos(p-a0))+.02*np.sin(5*p+Li*2)
    R = rad(L[:, None], a0[:, None], a1[:, None], ph[None]); i, j = np.meshgrid(np.arange(m-1), np.arange(n), indexing='ij'); a = i*n+j; b = i*n+(j+1) % n; F = np.stack([a, b, b+n, a+n], -1).reshape(-1, 4)
    wm = wandmat('tunnelwand', '#f58c90', '#d95a66', korn=5, adern=.3, sss=0.); ob = [None, None]; vm = mat('zotten', '#ff9f9c', .3, lack=.5, fleck=.4, fleck_farbe='#ee6f78', korn=4)
    # villi: small rounded fingers, five sides, three rings + tip
    zi = g.integers(0, m-1, zotten); zt = g.uniform(0, 1, zotten); zp = g.uniform(0, 6.28, zotten); zh = g.uniform(.055, .10, zotten); zw = g.uniform(.015, .022, zotten); lean = g.normal(size=(zotten, 3))*.22; ua = L[zi]+zt*(L[zi+1]-L[zi])
    prof = [(0, 1.), (.5, .95), (.85, .7), (1., .12)]; sa = np.linspace(0, 2*pi, 5, endpoint=False); q = len(prof)*5; f1 = [(r*5+c, r*5+(c+1) % 5, r*5+5+(c+1) % 5, r*5+5+c) for r in range(3) for c in range(5)]; VF = (np.array(f1)[None]+np.arange(zotten)[:, None, None]*q).reshape(-1, 4)
    def neu(f):
        e = eng(f, u); P = C[:, None]+(R*e[:, None])[..., None]*(np.cos(ph)[None, :, None]*N[:, None]+np.sin(ph)[None, :, None]*B[:, None])
        c0 = C[zi]+zt[:, None]*(C[zi+1]-C[zi]); nn, bb = N[zi], B[zi]; e0 = np.interp(ua, L, e); r = rad(ua, a0[zi], a1[zi], zp)*e0; rd = np.cos(zp)[:, None]*nn+np.sin(zp)[:, None]*bb; fuss = c0+(r+.012)[:, None]*rd; ax = -rd+lean+.35*np.sin(f*.22+ua*1.6)[:, None]*T[zi]+.12*np.cos(f*.17+zp*2)[:, None]*nn; ax /= np.linalg.norm(ax, axis=1)[:, None]; s1 = np.cross(ax, T[zi]); s1 /= np.linalg.norm(s1, axis=1)[:, None]; s2 = np.cross(ax, s1)
        W = np.concatenate([(fuss+ax*(zh*h)[:, None])[:, None]+(zw*w)[:, None, None]*(np.cos(sa)[None, :, None]*s1[:, None]+np.sin(sa)[None, :, None]*s2[:, None]) for h, w in prof], 1).reshape(-1, 3)
        if ob[0] is None: ob[0] = netz('tunnel', P.reshape(-1, 3), F, wm, dict(tiefe=np.zeros(m*n))); ob[1] = netz('zotten', W, VF, vm)
        else: setzen(ob[0].data, P.reshape(-1, 3), F); setzen(ob[1].data, W, VF)
    live(neu); return ob
# ================================================================= block of stomach wall with a film of mucus (1 unit = 1 cm)
def _hoehe(x, y): return .10*np.sin(1.7*x+.9*np.sin(1.1*y))*np.cos(1.3*y+.4)+.045*np.sin(4.1*x+2*np.sin(2.2*y))+.03*np.cos(5.3*y+2.1*x)
def magenwand_block(bx=3.4, by=1.7, tief=1.55, m=None):
    nx, ny, nz = 220, 110, 40; x = np.linspace(-bx, bx, nx); y = np.linspace(-by, by, ny); k = .07
    X, Y = np.meshgrid(x, y, indexing='ij'); rand = np.minimum(np.minimum(bx-np.abs(X), by-np.abs(Y)), k); Z = _hoehe(X, Y)-(k-np.sqrt(np.maximum(0, k*k-(k-rand)**2))); g = .035*np.maximum(0, np.sin(9*X+np.sin(5*Y)*1.2)*np.sin(8.4*Y+np.sin(4*X)))**2; Z = Z-g*(rand >= k)
    V = [np.stack([X, Y, Z], -1).reshape(-1, 3)]; i, j = np.meshgrid(np.arange(nx-1), np.arange(ny-1), indexing='ij'); a = i*ny+j; F = [np.stack([a, a+ny, a+ny+1, a+1], -1).reshape(-1, 4)]; A = [np.zeros(nx*ny)]; off = nx*ny
    for P0, um in ((np.stack([x, 0*x-by], 1), 0), (np.stack([x, 0*x+by], 1), 1), (np.stack([0*y-bx, y], 1), 1), (np.stack([0*y+bx, y], 1), 0)):
        n = len(P0); t = np.linspace(0, 1, nz); top = _hoehe(P0[:, 0], P0[:, 1])-k; z = top[:, None]*(1-t)+(-tief+.05*np.sin(P0[:, :1]*2+P0[:, 1:]))*t; q = np.stack([np.repeat(P0[:, :1], nz, 1), np.repeat(P0[:, 1:], nz, 1), z], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(n-1), np.arange(nz-1), indexing='ij'); a = i*nz+j+off; f = np.stack([a, a+1, a+nz+1, a+nz], -1).reshape(-1, 4); V.append(q); F.append(f if not um else f[:, ::-1]); A.append(np.tile(.02+.96*t, n)); off += len(q)
    return netz('block', np.concatenate(V), np.concatenate(F), m or wandmat('blockwand', '#f4878d', '#e0646e', korn=2.6, adern=.3, faser=(.35, 1, 3)), dict(tiefe=np.concatenate(A)))
def schleimfilm(weg, bx=3.36, by=1.66, dick=.20, m=None):
    """clear film on the block; the lump at weg(f) = (x, y, depth) presses a dent and pushes a small wave ahead"""
    nx, ny = 200, 90; x = np.linspace(-bx, bx, nx); y = np.linspace(-by, by, ny); X, Y = np.meshgrid(x, y, indexing='ij'); rand = np.minimum(np.minimum(bx-np.abs(X), by-np.abs(Y)), .16)/.16; ob = [None]; i, j = np.meshgrid(np.arange(nx-1), np.arange(ny-1), indexing='ij'); a = i*ny+j; F = np.stack([a, a+ny, a+ny+1, a+1], -1).reshape(-1, 4)
    H0 = _hoehe(X, Y)+.012; mm = m or fluessig('schleim', '#fafffd', '#ffffff', .95, 1.2, .02); K = [(k, 0) for k in range(nx)]
    ix = np.r_[np.arange(nx)*ny, (nx-1)*ny+np.arange(1, ny), (np.arange(nx-2, -1, -1))*ny+ny-1, np.arange(ny-2, 0, -1)]; R = np.stack([ix, np.roll(ix, -1), np.roll(ix, -1)+nx*ny, ix+nx*ny], -1)[:, ::-1]
    def neu(f):
        px, py, t = weg(f); d = np.sqrt((X-px)**2+(Y-py)**2); bug = np.sqrt((X-px-.62)**2+((Y-py)*.8)**2); D = dick*np.sqrt(np.maximum(0, 1-(1-rand)**2))*(1+.12*np.sin(1.3*X+f*.05)*np.sin(1.9*Y)); D = D*(1-.75*t*np.exp(-(d/.55)**4))+.13*t*np.exp(-(bug/.26)**2)+.05*t*np.cos((d-.6)*9-f*.9)*np.exp(-((d-.9)/.6)**2)*(d > .4); D = np.maximum(D, .006)
        V = np.concatenate([np.stack([X, Y, H0+D], -1).reshape(-1, 3), np.stack([X, Y, H0], -1).reshape(-1, 3)]); Q = np.concatenate([F, R])
        if ob[0] is None: ob[0] = netz('film', V, Q, mm)
        else: setzen(ob[0].data, V, Q)
    live(neu); return ob[0]
# ================================================================= gum threads and enzymes (free scale)
def faeden(n=9, seed=3, r=.115, m=None):
    g = np.random.default_rng(seed); O = []; m = m or gummimat('faden', '#ff9cc0', '#f576a6', .30, .6)
    for k in range(n):
        N = [Rausch(seed*50+k*3+i, 8, .12, .42) for i in range(3)]; t = np.linspace(-3.4, 3.4, 420); y0, z0 = g.uniform(-.7, .9), g.uniform(-1.25, 1.25); w = g.uniform(-.5, .5); P = np.stack([t+.75*N[0](t, 0*t+k, 0*t), y0+.8*N[1](t, 0*t+k, 0*t+3), z0+w*t+1.05*N[2](t, 0*t+k, 0*t+7)], 1); C = spline(P[::4], 520); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; q = np.cross(T, (0, 1., .2)); q /= np.linalg.norm(q, axis=1)[:, None]; b = np.cross(T, q)
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; rr = r*(.72+.34*np.abs(np.sin(L*pi/.235))**.7); ph = np.linspace(0, 2*pi, 14, endpoint=False); V = C[:, None]+rr[:, None, None]*(np.cos(ph)[None, :, None]*q[:, None]+np.sin(ph)[None, :, None]*b[:, None]); i, j = np.meshgrid(np.arange(len(C)-1), np.arange(14), indexing='ij'); a = i*14+j; bb = i*14+(j+1) % 14; O.append((netz('faden', V.reshape(-1, 3), np.stack([a, bb, bb+14, a+14], -1).reshape(-1, 4)[:, ::-1], m), V.reshape(-1, 3).copy(), C))
    return O
def enzym(r=.4, seed=1, m=None):
    """globular protein with a cleft that opens towards -x"""
    N = Rausch(seed+11, 12, .8, 1.5); g = np.random.default_rng(seed); K = [g.normal(size=3) for _ in range(16)]; K = [k/np.linalg.norm(k)*.46 for k in K]
    def feld(X, Y, Z):
        d = np.sqrt(X*X+Y*Y+Z*Z)-.72
        for k in K: d = smin(d, np.sqrt((X-k[0])**2+(Y-k[1])**2+(Z-k[2])**2)-.36, .16)
        t = np.sqrt((X+.72)**2+(Z*1.5)**2+(Y*.30)**2)-.50; return smax(d, -t, .10)+.012*N(X, Y, Z, 1.6)
    v, f, _ = huelle(feld, (-1.15,)*3, (1.15,)*3, .05); return netz('enzym', v*r, f, m or mat('enzym', '#2a62f0', .28, sss=.2, lack=.6, relief=.3, korn=5, fleck=.4, fleck_farbe='#1636b8'))
# ================================================================= toilet, cut lengthwise (1 unit = 10 cm, rim at z = 0, floor at z = -4)
KLO_T = spline([(-.10, 0, -1.9), (.16, 0, -2.42), (.80, 0, -2.80), (1.42, 0, -2.42), (1.62, 0, -1.78), (2.04, 0, -1.36), (2.50, 0, -1.70), (2.62, 0, -2.6), (2.62, 0, -5.2)], 60)
def _klo(P):
    X, Y, Z = P; q = np.sqrt((X/1.22)**2+Y*Y); a = np.interp(Z, [-2.7, -2.42, -2.25, -1.9, -1.4, -.9, -.45, -.2, .3], [-.35, 0, .28, .52, .78, 1.10, 1.36, 1.44, 1.44]).astype('f4'); schale = (q-a)*.86; rohr_, u = nah(P, KLO_T.astype('f4'), np.full(len(KLO_T), .40)); hohl = smin(schale, rohr_, .12)
    wand = smin(np.maximum(schale-.15, Z+.02), rohr_-.13, .16); rand = np.sqrt(np.maximum(np.abs(q-1.60)-.05, 0)**2+np.maximum(np.abs(Z+.13)-.03, 0)**2)-.15; kanal = np.sqrt(np.maximum(np.abs(q-1.62)-.02, 0)**2+(Z+.13)**2)-.075
    fx = X-.95; f_ = np.sqrt((fx/2.0)**2+Y*Y)-(.80+.16*smoothstep(-3.3, -4., Z)+.55*smoothstep(-2.6, -1.0, Z)); fuss = np.maximum(np.maximum(f_, Z+2.0), -(f_+.13)); fuss = np.maximum(fuss, -np.minimum(schale, rohr_))
    d = smin(smin(wand, rand, .06), fuss, .10); return smax(smax(d, -np.maximum(hohl, Z-.5), .03), -kanal, .02), hohl, u, rohr_
_KM = {}
def klo():
    from skimage.measure import marching_cubes
    ker = mat('keramik', '#ffffff', .12, lack=1.); 
    if not _KM: _KM['v'] = huelle(lambda X, Y, Z: smax(smax(_klo((X, Y, Z))[0], -Y, .02), -4.-Z, .02), (-2.4, -.05, -4.1), (3.2, 1.95, .15), .032)
    v, f, _ = _KM['v']; import bpy; bruch = mat('keramik_schnitt', '#e9d9c3', .7); mi = (np.abs(v[f][:, :, 1]).max(1) < .012).astype(int); o = netz('klo', v, f, [ker, bruch], mi=mi)
    # cistern with lid, seat, floor, drain
    k = [box((1.15, 1.75, 2.0), (2.75, .875, 1.28), ker, .10, 'kasten'), box((.95, 1.75, 1.8), (2.75, .775, 1.32), ker, 0, 'innen')]; bohren(k[0], k[1]); k[0].data.materials.append(bruch); schnitt(k[0], (0, .0, 0), (0, -1, 0), bruch)
    dk = box((1.27, .95, .14), (2.75, .475, 2.36), ker, .05); st = box((.75, .5, .60), (2.45, .25, .08), ker, .06); kn = zyl(.17, .08, (2.75, .45, 2.46), 'stahl')
    sitz = netz_ring(1.46, 1.78, 1.22, .10, mat('sitz', '#ffffff', .25, lack=.6)); sitz.location = (0, .0, .13)
    bo = box((8, 3., .35), (.6, 1.5, -4.19), mat('fliese', '#cfe3ec', .3, lack=.5), .02); return o
def netz_ring(ri, ra, sx, dz, m):
    n = 60; ph = np.linspace(0, pi, n); pr = [(ri, -dz/2), (ri+.03, dz/2), (ri+.08, dz/2+.04), (ra-.08, dz/2+.04), (ra-.02, dz/2), (ra, -dz/2)]; V = [(r*sx*cos(a), r*sin(a), z) for a in ph for r, z in pr]; k = len(pr); F = [(i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j) for i in range(n-1) for j in range(k)]; o = _mesh_('sitz', V, F+[tuple(range(k))[::-1], tuple((n-1)*k+j for j in range(k))], m); o.modifiers.new('e', 'EDGE_SPLIT').split_angle = .7; return o
_mesh_ = kern._mesh
def spuelwasser(stand, steig, fall, front):
    """flush, every surface level: stand(f) = level in the bowl, steig(f) = in the rising limb of the bend, fall(f) = top of the water behind the apex, front(f) = its lower end"""
    m = fluessig('klowasser', '#9fdcff', '#d8f4ff', .62, 1.2, .02); ob = [None]; h = .05; ax = [np.arange(a, b, h, dtype='f4') for a, b in ((-1.9, 3.15), (-.02, 1.6), (-5., -.6))]; G = np.meshgrid(*ax, indexing='ij'); X, Y, Z = G; _, hohl, u, ro = _klo(G); hohl = hohl.astype('f4'); from skimage.measure import marching_cubes
    ut, ua = [float(nah((np.float32([[[x]]]), np.float32([[[0]]]), np.float32([[[z]]])), KLO_T.astype('f4'), np.full(len(KLO_T), .40))[1].ravel()[0]) for x, z in ((.80, -2.80), (2.04, -1.36))]; im = (ro < .06) & (u > ut); ab = im & (u > ua)
    def neu(f):
        w = .035*np.sin(X*4+f*.55)*np.cos(Y*3-f*.3)+.02*np.sin(X*9-f*.8); d = Z-np.where(ab, fall(f), np.where(im, steig(f), stand(f)))-w*np.where(im, .5, 1); d = np.where(ab, np.maximum(d, front(f)-Z+w), d); d = np.maximum(np.maximum(np.maximum(d, hohl+.012), .02-Y), -4.34-Z); v, q, _, _ = marching_cubes(np.pad(d, 1, constant_values=1.), 0., spacing=(h,)*3); v = v+np.array([-1.9, -.02, -5.])-h
        if ob[0] is None: ob[0] = netz('klowasser', v, q[:, ::-1], m)
        else: ob[0].data.clear_geometry(); setzen(ob[0].data, v, q[:, ::-1])
    live(neu); return ob[0]
def klowasser(stand, voll):
    """stand(f) = level in the bowl, voll(f) = 0..1 how far the pipe behind the bend is filled"""
    m = fluessig('klowasser', '#9fdcff', '#d8f4ff', .62, 1.2, .02); ob = [None]; h = .05; ax = [np.arange(a, b, h, dtype='f4') for a, b in ((-1.9, 3.15), (-.02, 1.6), (-5., -.6))]; G = np.meshgrid(*ax, indexing='ij'); _, hohl, u, ro = _klo(G); hohl = hohl.astype('f4'); from skimage.measure import marching_cubes
    def neu(f):
        s, w = stand(f), voll(f); X, Y, Z = G; lv = Z-s-.035*np.sin(X*4+f*.55)*np.cos(Y*3-f*.3)-.02*np.sin(X*9-f*.8); r = np.maximum(ro, -(u-.45)*6); r = np.maximum(r, (u-w)*6+.12*np.sin(X*14+f)); d = np.minimum(lv, r+.02) if w > .5 else np.maximum(lv, (u-.62)*4); d = np.maximum(np.maximum(np.maximum(d, hohl+.012), .02-Y), -4.34-Z); v, q, _, _ = marching_cubes(np.pad(d, 1, constant_values=1.), 0., spacing=(h,)*3); v = v+np.array([-1.9, -.02, -5.])-h
        if ob[0] is None: ob[0] = netz('klowasser', v, q[:, ::-1], m)
        else: ob[0].data.clear_geometry(); setzen(ob[0].data, v, q[:, ::-1])
    live(neu); return ob[0]
# ================================================================= head and throat, cut down the middle (1 unit = 10 cm, face to the left)
def _kontur(P, n=400):
    P = np.asarray(P+[P[0]], float); from scipy.interpolate import CubicSpline; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1)**.6)]; c = CubicSpline(s, P, bc_type='periodic'); q = c(np.linspace(0, s[-1], n*6)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = np.linspace(0, L[-1], n, endpoint=False); return np.stack([np.interp(t, L, q[:, 0]), np.interp(t, L, q[:, 1])], 1)
KX, KZ, KA = (-1.6, 1.6), (-2.6, 2.2), 320            # picture area and pixels per unit of the painted cut
PROFIL = [(-.24, -2.9), (-.26, -2.1), (-.30, -1.62), (-.36, -1.42), (-.30, -1.22), (-.44, -1.10), (-.74, -1.08), (-.98, -1.00), (-1.10, -.82), (-1.02, -.64), (-1.14, -.52), (-1.13, -.40), (-1.00, -.32), (-1.15, -.24), (-1.14, -.12), (-1.06, -.03), (-1.20, .00), (-1.38, .08), (-1.28, .24), (-1.10, .56), (-1.02, .72), (-1.10, .90), (-1.10, 1.25), (-.90, 1.62), (-.45, 1.90), (.10, 1.98), (.65, 1.84), (1.05, 1.45), (1.20, .95), (1.14, .45), (.98, .02), (.92, -.5), (.94, -1.1), (1.02, -1.7), (1.14, -2.3), (1.2, -2.9), (.5, -3.0)]
MUND = [(-1.16, -.36), (-1.00, -.27), (-.88, -.10), (-.62, .04), (-.25, .05), (.08, -.04), (.20, -.20), (.24, .10), (.36, .18), (.46, .0), (.50, -.5), (.51, -.9), (.44, -1.10), (.30, -1.02), (.10, -1.00), (-.05, -.92), (-.35, -.84), (-.70, -.74), (-.90, -.62), (-.98, -.44)]
NASE = [(-1.22, .02), (-1.12, .20), (-.98, .48), (-.60, .60), (-.15, .56), (.18, .40), (.34, .22), (.40, .05), (.30, .05), (.14, .14), (-.30, .18), (-.70, .16), (-1.00, .08), (-1.12, .0)]
KEHLE_L = [(.24, -.98), (.14, -1.20), (.10, -1.5), (.08, -2.1), (.08, -2.9)]          # windpipe (in front)
KEHLE_S = [(.47, -.85), (.44, -1.15), (.42, -1.5), (.42, -2.1), (.42, -2.9)]          # gullet (behind)
def kopf_karte():
    """paints the cut face and returns (image name, distance maps of the hollows)"""
    import cv2, bpy; w, h = int((KX[1]-KX[0])*KA), int((KZ[1]-KZ[0])*KA); px = lambda P: np.stack([(np.asarray(P)[:, 0]-KX[0])*KA, (KZ[1]-np.asarray(P)[:, 1])*KA], 1)
    def dist(P, kontur=True):
        m = np.zeros((h, w), 'u1'); cv2.fillPoly(m, [np.round(px(_kontur(P) if kontur else P)*16).astype('i4')], 255, cv2.LINE_AA, 4); m = (m > 127).astype('u1'); return (cv2.distanceTransform(1-m, cv2.DIST_L2, 5)-cv2.distanceTransform(m, cv2.DIST_L2, 5)).astype('f4')/KA
    Zg, Xg = np.mgrid[0:h, 0:w].astype('f4'); Xg = Xg/KA+KX[0]; Zg = KZ[1]-Zg/KA
    def ell(x, z, a, b, r=0): c, s_ = cos(r), sin(r); u, v = (Xg-x)*c+(Zg-z)*s_, -(Xg-x)*s_+(Zg-z)*c; return (np.sqrt((u/a)**2+(v/b)**2)-1)*min(a, b)
    def weg(P, r): d, _ = nah((Xg, 0*Xg, Zg), np.array([(x, 0, z) for x, z in spline(P, 60)], 'f4'), np.linspace(r[0], r[1], 60)); return d
    N = Rausch(5, 16, .8, 2.2); n1 = N(Xg, 0*Xg, Zg, 1.6); n2 = N(Xg, 0*Xg+3, Zg, 4.5); prof = dist(PROFIL); mund = dist(MUND); nase = dist(NASE); luft = weg(KEHLE_L, (.085, .10)); speise = weg(KEHLE_S, (.05, .045)); hohl = np.minimum.reduce([smin(mund, luft, .05), nase, smin(mund, speise, .05)])
    B = np.empty((h, w, 3), 'f4'); B[:] = rgb('#e9857f')                                        # soft tissue
    def leg(d, c, weich=.006, kraft=1.): a = (np.clip(.5-d/weich, 0, 1)*kraft)[..., None]; B[:] = B*(1-a)+np.array(rgb(c), 'f4')*a
    leg(.35+n1*.5, '#d76b69', .5); leg(np.abs(np.mod(Xg*.8+Zg*2.2+n1*.35, .16)-.08)-.012, '#c95a5c', .02, .5)          # muscle grain
    leg(-prof-.085, '#f7cf8d', .02); leg(-prof-.035, '#f4bfa0', .01)                                                     # fat, then skin rim (drawn from inside to the edge)
    B2 = B.copy(); inn = prof+.16                                                                # skull
    hirn = np.maximum(np.maximum(prof+.25, .70-Zg+.10*np.sin(Xg*3)-.28*smoothstep(.2, .9, Xg)*1.), -ell(-1.05, .75, .30, .22)); knochen = np.maximum(hirn-.085, prof+.13)
    leg(knochen, '#f3e6c6'); leg(np.maximum(knochen+.03, -(hirn-.03)), '#e2bf90'); leg(hirn-.012, '#b9484f'); leg(hirn, '#f0a9a6'); g = np.abs(np.sin(n1*3.2+Xg*5.5+1.5*np.sin(Zg*6+n1)))-.16; leg(np.maximum(g, hirn+.03), '#d07a7e', .05); bal = np.maximum(np.abs(ell(.05, 1.02, .55, .34))-.045, .98-Zg); leg(bal, '#fbe3d8', .012); kl = ell(.74, .60, .25, .20, -.4); leg(np.maximum(kl, hirn), '#e99a94', .012); leg(np.maximum(np.maximum(np.abs(np.sin((Xg*.8+Zg)*26+n1*2))-.3, kl+.02), hirn), '#c96f70', .1); st = weg([(.36, .72), (.50, .35), (.66, -.05), (.76, -.6), (.79, -1.4), (.86, -2.9)], (.10, .055)); leg(st-.03, '#a9434a'); leg(st, '#fbe6bf', .012)
    for i in range(9): z = -.02-i*.325; x = .585+.055*max(0, i-3)*.35; d = ell(x, z, .105, .13); d = np.maximum(np.abs(Xg-x)-.085, np.abs(Zg-z)-.115)-.02; leg(d-.0, '#f6ead0', .01); leg(np.maximum(d+.035, .0*d-.1), '#e9c79b', .03, .8); leg(np.maximum(np.abs(Xg-x)-.085, np.abs(Zg-z+.1625)-.022)-.015, '#dcc3cf', .01)
    leg(np.maximum(ell(-.42, .115, .56, .045), -.0*Xg-1), '#f6ead0'); leg(ell(-.94, -.86, .10, .15, .25), '#f6ead0'); leg(ell(-.94, -.86, .06, .10, .25), '#e9c79b', .02); leg(ell(-.05, -1.12, .09, .04, .3), '#f6ead0')     # palate, jaw, hyoid
    for d in ((.03+luft-.10),): leg(np.maximum(np.maximum(d, -(luft-.012)), -.95-(-Zg)*-1 if False else Zg+1.15), '#fbeecb', .01)
    leg(np.maximum(np.maximum(luft-.075, Zg+1.12), np.abs(np.mod(Zg, .16)-.08)-.058), '#efd9a6', .01)
    leg(hohl-.035, '#ffb3b0', .01); leg(hohl-.004, '#f47f86', .012); leg(speise-.10, '#b3262f', .01, 1.) if False else None
    ring = np.maximum(np.maximum(speise-.105, -(speise-.045)), Zg+1.2); leg(ring, '#b3262f', .01)
    leg(prof+.034, '#000000', .0001, 0); a = np.clip(.5+(prof+.05)/.012, 0, 1)[..., None]; B[:] = B*(1-a)+np.array(rgb('#f2b394'), 'f4')*a
    im = bpy.data.images.new('schnittbild', w, h, float_buffer=False); srgb = np.where(B <= .0031308, B*12.92, 1.055*np.clip(B, 1e-6, 1)**(1/2.4)-.055); q = np.ones((h, w, 4), 'f4'); q[..., :3] = srgb[::-1]; im.pixels.foreach_set(q.ravel()); im.update(); im.pack(); return im, prof, hohl
def kopf():
    """half head behind the plane y = 0; hollows go .3 deep"""
    from scipy.ndimage import map_coordinates; import bpy; im, prof, hohl = kopf_karte()
    def les(K, X, Z): return map_coordinates(K, [np.clip((KZ[1]-Z)*KA, 0, K.shape[0]-1), np.clip((X-KX[0])*KA, 0, K.shape[1]-1)], order=1)
    def feld(X, Y, Z):
        x, z = X[:, 0, :], Z[:, 0, :]; p = les(prof, x, z)[:, None, :]; q = les(hohl, x, z)[:, None, :]; tief = .80-.38*smoothstep(-.7, -1.3, Z); r = .55-.2*smoothstep(-.7, -1.3, Z); d = np.sqrt(np.maximum(p+r, 0)**2+np.maximum(Y-tief+r, 0)**2)+np.minimum(np.maximum(p+r, Y-tief+r), 0)-r; c = np.sqrt(np.maximum(q+.05, 0)**2+np.maximum(Y-.26+.12, 0)**2)-.05; c = np.where(Y > .14, np.sqrt(np.maximum(q+.10, 0)**2+(Y-.14)**2)-.12+.02, q); return smax(smax(smax(d, -c, .02), -Y, .015), -2.45-Z, .02)
    v, f, _ = huelle(feld, (-1.5, -.05, -2.5), (1.35, .85, 2.1), .02)
    m = mat('kopfschnitt', '#ffffff', .30, lack=.45, relief=.22, korn=16); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; t.extension = 'EXTEND'; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); co = nt.nodes.new('ShaderNodeCombineXYZ'); L = nt.links.new; L(tc.outputs['Object'], sp.inputs[0])
    for a, b, (lo, hi) in (('X', 0, KX), ('Z', 1, KZ)): mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = lo; mr.inputs['From Max'].default_value = hi; mr.clamp = False; L(sp.outputs[a], mr.inputs['Value']); L(mr.outputs[0], co.inputs[b])
    L(co.outputs[0], t.inputs[0]); L(t.outputs[0], p.inputs['Base Color']); return netz('kopf', v, f, m)
def scheibe(form, tief=.24, y0=-.004, innen=None, rand=None, rr=.035, name='scheibe'):
    """thick soft slab whose outline form(f) -> (n, 2) may change per frame: flat cut face with a pink rim, rounded edge"""
    import mathutils; P0 = form(1); n = len(P0); tri = mathutils.geometry.tessellate_polygon([[mathutils.Vector((a, b, 0)) for a, b in P0]]); F = []; ob = [None]; prof = [(rr, 0.), (rr*.55, .004), (rr*.18, rr*.35), (0, rr*.9), (0, tief)]; k = len(prof)
    F = [(a, a, b, c) for a, b, c in tri]; T = [(a, b, c) for a, b, c in tri]; Q = []
    for i in range(k-1):
        for j in range(n): a = n+i*n+j; b = n+i*n+(j+1) % n; Q += [(a, b, b+n), (a, b+n, a+n)]
    FF = np.array(T+Q); mi = np.r_[np.zeros(len(T), int), np.ones(len(Q), int)]
    def neu(f):
        P = np.asarray(form(f)); t = np.roll(P, -1, 0)-np.roll(P, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None]+1e-9; no = np.stack([t[:, 1], -t[:, 0]], 1); s_ = np.sign((P[:, 0]*np.roll(P[:, 1], -1)-np.roll(P[:, 0], -1)*P[:, 1]).sum()); no = no*s_; R = [np.stack([P[:, 0]-no[:, 0]*a, 0*P[:, 0]+y0+b, P[:, 1]-no[:, 1]*a], 1) for a, b in prof]; V = np.concatenate([R[0]]+R)
        if ob[0] is None: ob[0] = netz(name, V, FF, [innen or mat('zungenmuskel', '#d9525c', .28, sss=.2, lack=.55, relief=.35, korn=9, fleck=.4, fleck_farbe='#c23c49'), rand or mat('zungenhaut', '#ff9aa0', .22, sss=.2, lack=.7, relief=.3, korn=30)], mi=mi)
        else: setzen(ob[0].data, V, FF)
    live(neu); import bpy; bpy.context.view_layer.update(); return ob[0]
ZUNGE = {   # tongue outlines, same number of points: rest / pushes back / swallows (closes the mouth cavity from the front, base goes back)
 'ruhe': [(-.88, -.50), (-.74, -.36), (-.45, -.27), (-.12, -.27), (.12, -.42), (.22, -.66), (.18, -.88), (.02, -.98), (-.25, -.92), (-.60, -.78), (-.84, -.62)],
 'heben': [(-.90, -.38), (-.76, -.18), (-.48, -.12), (-.15, -.24), (.10, -.44), (.21, -.68), (.18, -.88), (.02, -.98), (-.25, -.92), (-.60, -.78), (-.86, -.58)],
 'schluck': [(-.90, -.34), (-.76, -.12), (-.48, .00), (-.12, .00), (.20, -.16), (.38, -.44), (.36, -.78), (.12, -.94), (-.22, -.90), (-.60, -.78), (-.86, -.56)]}
def zunge(folge):
    """folge = [(frame, name), ..]"""
    K = {k: _kontur(v, 160) for k, v in ZUNGE.items()}
    def form(f):
        for (a, x), (b, y) in zip(folge, folge[1:]):
            if a <= f <= b: t = ein(f, a, b); return K[x]*(1-t)+K[y]*t
        return K[folge[0][1]] if f < folge[0][0] else K[folge[-1][1]]
    return scheibe(form, .20, name='zunge')
def kopf_kleinteile(klapp):
    """teeth, soft palate, epiglottis (klapp(f) = 0 open .. 1 lies on the windpipe)"""
    za = mat('zahn', '#fffdf4', .15, sss=.1, lack=.9); z = []
    for pts in ([(-1.03, -.14), (-1.05, -.26), (-1.02, -.385), (-.985, -.37), (-.95, -.24), (-.955, -.14)], [(-1.01, -.62), (-1.02, -.52), (-1.00, -.425), (-.965, -.43), (-.93, -.53), (-.94, -.62)]): K = _kontur(pts, 60); z.append(scheibe(lambda f, K=K: K, .10, -.006, za, za, .012, 'zahn'))
    E = _kontur([(.16, -.92), (.10, -.80), (.13, -.62), (.22, -.52), (.25, -.56), (.20, -.68), (.21, -.80), (.24, -.90)], 80); D = np.array([.19, -.90])
    def ep(f): a = -1.45*klapp(f); c, s_ = cos(a), sin(a); q = E-D; return np.stack([q[:, 0]*c-q[:, 1]*s_, q[:, 0]*s_+q[:, 1]*c], 1)+D
    e = scheibe(ep, .16, -.007, mat('knorpel_e', '#f6d9a8', .3, lack=.4), mat('zungenhaut', '#ff9aa0', .22, sss=.2, lack=.7, relief=.3, korn=30), .018, 'kehldeckel'); return z+[e]
# ================================================================= shots
def licht(mitte, s=1., key=1., kante=1.):
    """same key + rim light as studio(), for a second place in the same shot"""
    from common import area; from mathutils import Vector; m = Vector(mitte)
    for o in (area(m+Vector((-2.2, -3., 3.2))*s, m, 2.2*s, 190*s*s*key, (1, .965, .91), 'key2'), area(m+Vector((2.8, 1.8, 2.2))*s, m, 1.4*s, 150*s*s*kante, (.86, .94, 1), 'rim2')): o.visible_camera = False
GB = 1                                               # shape of the pale lump
def blass(): return gummimat('blass', '#ffb0cd', '#f78fb8', .30, .55)
def rollen(o, tempo=.05, seed=0):
    live(lambda f: setattr(o, 'rotation_euler', (seed+.6*sin(f*tempo), seed*2+f*tempo*.7, .4*sin(f*tempo*1.3+seed))))
def farbton(ob, farbe, fak=1.):
    """tints all materials of an object (multiply)"""
    for sl in ob.material_slots:
        nt = sl.material.node_tree
        for p in [q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED']:
            I = p.inputs['Base Color']; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = fak; mx.inputs['B'].default_value = (*rgb(farbe), 1)
            if I.links: nt.links.new(I.links[0].from_socket, mx.inputs['A'])
            else: mx.inputs['A'].default_value = I.default_value
            nt.links.new(mx.outputs['Result'], I)
def sicht(obs, a, b):
    """objects are rendered only in frames a..b"""
    for o in obs: key(o, 'hide_render', [(1, not a <= 1), (a, False), (b+1, True)] if a > 1 else [(1, False), (b+1, True)], 'ruck')
SANFT = {'mouth-corner-puller': .39, 'mouth-upward-retraction': .20, 'mouth-elevation': .10, 'mouth-open': .16, 'mouth-depression-retraction': .12, 'nose-left-elevation': .02, 'nose-right-elevation': .02, 'eye-left-slit': .34, 'eye-right-slit': .31}      # softer laugh: no hard folds beside the mouth, mouth still open
def lena_im_bild(N, stimmung, blick, kaugummi, lachen=1.5):
    """Lena at the desk; stimmung = [(frame, name, strength)]; gum between the teeth in the frames kaugummi = (a, b)"""
    import bpy, motion as Mo; Mo.EMO['lacht'] = dict(Mo.EMO['lacht'], **SANFT); h = mensch('lena', 'drinnen', 'sitzt'); Mo.idle(h, 0, N, seed=2); Mo.set_pose(h, 'haende_tisch', 0, table=.765)
    for f, n, st in stimmung: Mo.emotion(h, n, f, strength=st)
    e = Mo.eye_point(h, 1); Mo.look(h, blick(e), 0, head=.55)
    for k in ('top', 'collar'): farbton(h.parts[k], '#ffc21f')
    g = gummi(.0145, 5, h=.06); g.rotation_euler = (.5, .35, .3); a, b = kaugummi; P = []; sc = bpy.context.scene; z = h.parts['teeth']
    def zaehne(f): sc.frame_set(f); ev = z.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); co = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); ev.to_mesh_clear(); M_ = np.array(z.matrix_world); return co @ M_[:3, :3].T+M_[:3, 3]
    co = zaehne(a); I = np.nonzero(co[:, 1] < co[:, 1].min()+.012)[0]; mx = float(np.median(co[I, 0])); I = I[np.abs(co[I, 0]-mx) < .012]; zz = np.sort(co[I, 2]); k = int(np.argmax(np.diff(zz))); m0 = (zz[k]+zz[k+1])/2; ob, un = I[co[I, 2] > m0], I[co[I, 2] < m0]
    ank = lambda co: .35*co[ob].mean(0)+.65*co[un].mean(0); ab = np.array([mx, co[I, 1].min()+.014, zz[k]+.40*(zz[k+1]-zz[k])+.001])-ank(co)      # fixed teeth points carry the gum: no jumping
    for f in range(a, b+1): P.append((f, tuple(float(q) for q in ank(zaehne(f))+ab)))
    print('zahnluecke', [(f, round(1000*p[1]), round(1000*p[2])) for f, p in P]); sc.frame_set(1); return h, e, g, P
def s1(t):          # Lena laughs with the gum in her mouth -> cut into the head: it slips over the tongue into the throat
    import bpy; studio(s=1.2, mitte=(0, 0, 1.1), key=.42, kante=.6, fuell=.62); klasse(); schulbank(); c = t.wort('rutscht')-1
    h, e, g, P = lena_im_bild(t.N, [(0, 'lacht', 1.5), (t.wort('lachst')+4, 'lacht', 1.6), (t.wort('und'), 'lacht', 1.4), (t.wort('Kaugummi')-1, 'lacht', 1.6)], lambda e: (.05, e[1]-1.2, e[2]), (1, c)); key(g, 'location', P, 'linear'); gesichtslicht(e, .55)
    sicht([o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE', 'CURVES')], 1, c); O = np.array([40., 0, 0]); alt = set(bpy.context.scene.objects)
    kopf(); r, k = t.wort('rutscht'), t.wort('Hals'); zunge([(c, 'ruhe'), (r+3, 'heben'), (r+9, 'heben'), (k-1, 'schluck'), (k+9, 'schluck'), (k+17, 'ruhe')]); kopf_kleinteile(lambda f: ein(f, k-8, k-2)*(1-ein(f, k+9, k+16)))
    g2 = gummi(.15, 2, h=.07); W = spline([(-.72, .07, -.18), (-.45, .07, -.04), (-.10, .07, -.12), (.22, .07, -.12), (.42, .06, -.50), (.44, .05, -.95), (.42, .04, -1.45), (.42, .04, -2.1)], 200); Z = [(c, 0), (r+3, .06), (r+9, .30), (k, .52), (k+5, .66), (t.N+6, 1.)]
    live(lambda f: (setattr(g2, 'location', tuple(O+W[int(np.interp(f, *zip(*Z))*199)])), setattr(g2, 'rotation_euler', (.2, np.interp(f, *zip(*Z))*7, 0)), setattr(g2, 'scale', (1-.25*ein(f, k+2, k+8),)*2+(1+.25*ein(f, k+2, k+8),))))
    neu = [o for o in bpy.context.scene.objects if o not in alt and o.type == 'MESH']; gruppe([o for o in neu if o != g2], tuple(O)); [setattr(o, 'matrix_parent_inverse', __import__('mathutils').Matrix.Identity(4)) for o in neu if o != g2]; sicht(neu, c+1, t.N+1); licht(O, 1.7, .8)
    m = P[0][1]; kamera([(1, (.05, e[1]-.52, m[2]+.03), (0, e[1], m[2]+.032)), (c, (.03, e[1]-.38, m[2]+.02), (0, e[1], m[2]+.022)), (c+1, tuple(O+(-.3, -6.6, -.15)), tuple(O+(-.22, 0, -.10))), (t.N, tuple(O+(.15, -4.9, -.75)), tuple(O+(.08, 0, -.75)))], 62)
def s2(t):          # glass body, the gum sinks
    import bpy; studio(s=3, mitte=(0, 0, 1)); mg = magen(False, h=.02, unten=-1.5, oben=5.); ko, _ = kolon(y=-.15); du, _ = duenndarm(); ru = rumpf(); g = gummi(.27, 2, gummimat('leuchtgummi', '#ff3f9e', '#ff1f86', leucht=1.6), h=.07); G = gruppe([mg, ko, du, ru, g]); key(G, 'rotation_euler', [(1, (0, 0, -.30)), (t.N, (0, 0, .22))])
    ro = spline([(p[0], p[1]-.19, p[2]) for p in ROHR_C[:, :3]], 200); live(lambda f: setattr(g, 'location', tuple(ro[int(np.interp(f, [1, t.N], [.30, .86])*199)])))
    for q, a, p in ((mg, .012, 0), (du, .015, 2), (ko, .010, 4)): live(lambda f, q=q, a=a, p=p: setattr(q, 'scale', (1+a*sin(f*.25+p), 1+a*sin(f*.25+p+1), 1+a*.6*sin(f*.25+p+2))))
    kamera([(1, (0, -9.2, 3.0), (0, 0, 2.35)), (t.wort('sieben'), (0, -13.5, 1.0), (0, 0, .6)), (t.N, (0, -14.5, .1), (0, 0, -.05))], 58)
def s3(t):          # the muscle ring presses the gum down, the lower ring opens
    studio(s=1.6, mitte=(0, 0, -2)); m = t.wort('Magen'); W = [(1, 2.9), (t.wort('drückt'), .2), (m-4, -3.7), (m+2, -4.7), (m+6, -5.55), (t.N+1, -7.15)]; zg = lambda f: float(np.interp(f, *zip(*W))); speiseroehre(zg, lambda f: ein(f, m-5, m+2)*(1-ein(f, m+7, m+13)))
    g = gummi(.40, 2, h=.07); live(lambda f: (setattr(g, 'location', (.02*sin(f*.4), .0, zg(f))), setattr(g, 'rotation_euler', (.15*sin(f*.2), .25*sin(f*.23), 0)), setattr(g, 'scale', (.95, .95, 1.08))))
    d = t.wort('drückt'); P = [pfeil((q*1.02, -.12, 0), (q*.60, -.12, 0), .05) for q in (-1, 1)]; G = gruppe(P)
    for p in P: key(p, 'scale', [(1, (0, 0, 0)), (d-1, (0, 0, 0)), (d+4, (1, 1, 1)), (m-3, (1, 1, 1)), (m, (0, 0, 0))])
    live(lambda f: setattr(G, 'location', (0, 0, zg(f)+.95))); kamera([(1, (.9, -6.4, 3.1), (0, 0, 2.55)), (d, (.5, -6.0, .5), (0, 0, -.05)), (m, (.1, -6.4, -4.0), (0, 0, -4.5)), (t.N, (-.2, -7.4, -5.6), (0, 0, -6.1))], 62)
def saftblasen(n, lo, hi, r, seed=1, m=None, tempo=1.):
    g = np.random.default_rng(seed); m = m or mat('blase', '#ffe48a', .10, lack=1., leucht=.35); lo, hi = np.array(lo, float), np.array(hi, float)
    for i in range(n):
        o = kugel(r*g.uniform(.4, 1.3), (0, 0, 0), m, sub=3, name='blase'); p = lo+(hi-lo)*g.uniform(size=3); v = g.uniform(.5, 1.2)*tempo; live(lambda f, o=o, p=p, v=v, i=i: setattr(o, 'location', (p[0]+.06*(hi[0]-lo[0])*sin(f*.07*v+i), p[1], lo[2]+(p[2]-lo[2]+f*v*.004*(hi[2]-lo[2])) % (hi[2]-lo[2]))))
def s4(t):          # in the stomach: sugar and flavour come off
    studio(s=1.3); magen(); st = -.12; magensaft(st, wellen=lambda X, Y: .012*np.sin(X*14)*np.cos(Y*9)); C = np.array([.10, .0, st-.15]); g = gummi(.20, 2, h=.05); zu, ar = t.wort('Zucker'), t.wort('Aroma'); R = np.random.default_rng(3)
    ort = lambda f: C+np.array([.04*sin(f*.11), 0, .02*sin(f*.19)+.50*max(0, 1-f/7)**2-.06*math.exp(-((f-10)/4)**2)]); dreh_ = lambda f: (.35*sin(f*.06), f*.022, .3*sin(f*.05)); live(lambda f: (setattr(g, 'location', tuple(ort(f))), setattr(g, 'rotation_euler', dreh_(f))))
    from mathutils import Euler; v, _ = gummi_form(2, .05); w = mat('zucker', '#ffffff', .25, lack=.6, leucht=.25); gr = mat('aroma', '#1fd66a', .12, lack=.8, leucht=.30); I = R.permutation(np.nonzero(v[:, 1] < .15)[0])
    def teil(i, k, start, dauer, m, zucker):
        p0 = v[i]*.20*1.03; r = R.uniform(.010, .017) if zucker else R.uniform(.013, .024); o = box((2*r, 2*r, 2*r), (0, 0, 0), m, r*.3) if zucker else kugel(r, (0, 0, 0), m, sub=3); ri = p0/np.linalg.norm(p0); ri[1] = -abs(ri[1])*.25; a = R.uniform(-.5, .5); sp = R.normal(size=3)*.1; w1 = R.uniform(.18, .42); st_ = start+R.uniform(-2, 13)
        def zug(f):
            x = max(0., (f-st_)/dauer); q = np.array(Euler(dreh_(min(f, st_))).to_matrix() @ __import__('mathutils').Vector(p0)); d = ri*w1*(1-math.exp(-2.4*x))+np.array([a*.10*sin(4*x+k), -.02*x, (.02 if zucker else .30)*x+.03*sin(5*x+k)]); o.location = tuple(ort(f)+q+d); e = max(0, 1-max(0, x-.35)/.65) if zucker else max(0, 1-max(0, x-.5)/.5); sch = min(1, f/6) if not zucker else 1; o.scale = (e*sch,)*3; o.rotation_euler = (sp[0]*f, sp[1]*f+k, sp[2]*f)
        live(zug)
    for k in range(70): teil(I[k], k, zu, 26, w, True)
    for k in range(34): teil(I[100+k], k, ar, 26, gr, False)
    saftblasen(14, (-.35, .02, -.75), (.55, .02, st-.03), .012, 4); kamera([(1, (.25, -4.6, .35), (.12, 0, .05)), (12, (.2, -3.4, .10), (.10, 0, -.10)), (t.N, (.06, -1.65, -.10), (.09, 0, -.24))], 60)
def dehnen(o, v, a, w=.24):
    """pulled apart like real gum: the two ends stay lumps, the middle becomes a thin string. a = how far the ends move out"""
    x = v[:, 0]; n = 1-min(.86, 1.25*abs(a))*np.exp(-(np.abs(x+.05)/.36)**2.4) if a > 0 else 1-.35*a*np.exp(-(x/.5)**2); q = v.copy(); q[:, 0] = x+a*np.tanh((x+.05)/w)*(1 if a > 0 else .5); q[:, 1] = v[:, 1]*n; q[:, 2] = v[:, 2]*n-.16*max(a, 0)*np.exp(-(q[:, 0]/.5)**2)
    o.data.vertices.foreach_set('co', q.astype('f4').ravel()); o.data.update()
def saftwelt(s=2.): studio(s=s, oben='#ffc22e', unten='#fff0a4', fuell=.9)
def s5(t):          # only the tough base is left: pulled long, snaps back
    saftwelt(1.6); v, _ = gummi_form(GB, .035); v = v*.80; g = gummi(.80, GB, blass(), h=.035); z = t.wort('zähe')+3; a = lambda f: (.80*ein(f, -16, 16)+.05*sin(f*.55)*ein(f, 12, 18)) if f < z else .80*(1-feder(f, z, 9, 1.6))
    live(lambda f: (dehnen(g, v, a(f)), setattr(g, 'rotation_euler', (.25*sin(f*.07), -.66+.05*sin(f*.1), .10*sin(f*.09))), setattr(g, 'location', (0, 0, .05*sin(f*.13)))))
    saftblasen(26, (-1.7, -.6, -2.6), (1.7, 1.6, 2.6), .07, 7, tempo=1.6); kamera([(1, (-1.5, -7.6, .9), (0, 0, 0)), (14, (-.9, -8.7, .7), (0, 0, 0)), (z, (-.2, -8.3, .5), (0, 0, 0)), (t.N, (.7, -5.2, .3), (0, 0, 0))], 58)
def s6(t):          # enzymes cannot grip the gum threads
    saftwelt(2.); F = faeden(8, 3, .15); ni = t.wort('nicht'); E = [((-.18, -1.0, .15), ni-11, (-.30, -.35, .9), 1), ((.42, -1.0, .40), ni, (.25, -.40, .85), 2), ((.10, -1.0, -.55), ni+11, (.45, -.55, .60), 3)]
    sto = []
    for (p, f0, w, sd) in E:
        P = np.array(p); A = np.concatenate([q[2] for q in F]); i = int(np.argmin(((A-P)*np.array([1, .35, 1])).__pow__(2).sum(1))); K = A[i]; r = .56 if sd == 2 else .42; e = enzym(r, sd); w = np.array(w); w = w/np.linalg.norm(w); n = w; an = K+n*(r*.62+.10); sto.append((K, f0)); s0 = an+n*np.array([1.9, 1.0, 1.9]); ry = math.atan2(-n[2], n[0])
        def zug(f, e=e, an=an, s0=s0, f0=f0, w=w, ry=ry, sd=sd):
            if f <= f0: x = (max(0, (f-(f0-17))/17)); p = s0+(an-s0)*(x**1.5); rot = (0, ry+.6*(1-x), 0)
            else: x = (f-f0)/14; ab = np.array([n[0]*.7+(.55 if sd == 2 else -.4 if sd == 1 else .5), -.55, n[2]*.75]); p = an+ab*(1.05*(1-math.exp(-1.9*x))+.12*x)+np.array([0, 0, -.12*x]); rot = (.35*x, ry+(1.25 if sd != 1 else -1.25)*(1-math.exp(-1.6*x)), .2*x)
            q = math.exp(-abs(f-f0)/1.6)*.22; e.location = tuple(p+np.array([.04*sin(f*.2+sd), 0, .04*sin(f*.17+sd)])); e.rotation_euler = rot; e.scale = (1-q, 1+q*.5, 1+q*.5)
        live(zug)
    def wackel(f):
        for k, (o, V, C) in enumerate(F):
            q = V.copy(); q[:, 2] += .035*np.sin(V[:, 0]*1.3+f*.12+k); q[:, 1] += .03*np.cos(V[:, 0]*1.7+f*.10+k*2)
            for K, f0 in sto:
                if f > f0: x = f-f0; q += np.exp(-(((V-K)/.55)**2).sum(1))[:, None]*np.array([-.20, .10, -.10])*(math.exp(-x/7)*cos(x*.95-1.2)*1.5)
            o.data.vertices.foreach_set('co', q.astype('f4').ravel()); o.data.update()
    live(wackel); saftblasen(12, (-1.6, .8, -2.4), (1.6, 2.4, 2.4), .06, 9, tempo=1.5); kamera([(1, (.9, -6.4, .5), (0, 0, 0)), (t.N, (-.25, -5.2, .1), (.05, 0, -.05))], 56, fstop=.35, scharf=(0, -.9, 0))
def s7(t):          # no hold on the slippery film
    studio(s=2.4); magenwand_block(4.2, 1.7, 1.7); ni, gl = t.wort('nicht'), t.wort('glitschig'); W = [(1, -1.05), (10, -1.0), (ni-2, -.80), (ni+7, .05), (gl-1, .16), (gl+4, .45), (gl+10, 1.35), (t.N, 3.3), (t.N+2, 4.)]
    from scipy.interpolate import PchipInterpolator; fx = PchipInterpolator(*zip(*W)); py = -.55; weg = lambda f: (float(fx(f)), py, float(ein(f, 4, 10)))
    schleimfilm(weg, 4.16, 1.66, .20); g = gummi(.66, GB, blass(), h=.05); hh = lambda x: float(_hoehe(np.array(x), np.array(py)))
    def zug(f):
        x = weg(f)[0]; v = (float(fx(f+.5))-float(fx(f-.5))); fall = 1.25*max(0, 1-(f-1)/6.)**1.4; q = .22*math.exp(-max(0, f-7)/5)*cos((f-7)*.95) if f >= 7 else -.08; kl = .05*sin(f*.35)*(f > 14)*(f < gl); g.location = (x, py, hh(x)+.44+fall); g.scale = (1+q*.5+min(.35, v*.5), 1+q*.5, .82*(1-q)-min(.15, v*.2)); g.rotation_euler = (0, -.10+kl+min(.5, v*.55)*.5-.10*sin(f*.25)*(f > ni)*math.exp(-abs(f-ni-7)/6), .25+x*.18)
    import bpy; nur = bpy.data.collections.new('ohne_film'); [nur.objects.link(o) for o in bpy.context.scene.objects if o.type == 'MESH' and not o.name.startswith('film')]        # lamps do not mirror in the film (burnt white glint)
    for o in bpy.context.scene.objects:
        if o.type == 'LIGHT': o.light_linking.receiver_collection = nur
    live(zug); kamera([(1, (-1.0, -7.2, 1.9), (-.75, 0, -.05)), (ni, (-.5, -6.6, 1.5), (-.45, 0, -.02)), (gl, (.1, -6.3, 1.2), (.1, 0, -.02)), (t.N, (1.5, -6.4, 1.3), (1.0, 0, -.05))], 56)
def s8(t):          # muscle wave pushes it through the pylorus
    studio(s=1.8); a, d = t.wort('schieben'), t.wort('Dünndarm'); W = [(1, -2.3), (a, -1.85), (d-5, -.70), (d, .0), (d+7, 1.15), (t.N+3, 2.9)]; sg = lambda f: float(np.interp(f, *zip(*W))); passage(lambda f: min(sg(f)-1.12, -.32) if f > a-8 else -4, lambda f: ein(f, d-9, d-2)*(1-ein(f, d+4, d+10)))
    g = gummi(.44, GB, blass(), h=.06); live(lambda f: (setattr(g, 'location', tuple(auf_weg(sg(f))+np.array([0, .02, -.10*(sg(f) < -.6)]))), setattr(g, 'rotation_euler', (.1, .6+sg(f)*.8, .2)), setattr(g, 'scale', (1, 1, 1)))); p = [auf_weg(sg(q)) for q in (1, d, t.N)]
    kamera([(1, (1.6, -8.4, 1.9), (1.15, 0, 1.0)), (a, (1.2, -8.0, 1.6), (.95, 0, .75)), (d, (.1, -7.0, .4), (-.05, 0, .0)), (t.N, (-.9, -7.2, -1.0), (-.80, 0, -.95))], 58)
def s9(t):          # flight behind it through the small bowel
    import bpy; studio(s=.6, oben='#ffb0a8', unten='#ffb0a8', fuell=1.1, key=0., kante=0.); w = lambda f: .20+.40*(f-1)/t.N; tunnel(lambda f, u: 1-.20*np.exp(-((u-w(f)+.055)/.022)**2)+.03*np.sin(u*60-f*.3)); g = gummi(.44, GB, gummimat('blasshell', '#ffb0cd', '#f78fb8', .30, .55, .22), h=.06); live(lambda f: (setattr(g, 'location', tuple(im_tunnel(w(f))+np.array([.05*sin(f*.3), 0, -.12+.04*sin(f*.4)]))), setattr(g, 'rotation_euler', (f*.09, .3*sin(f*.12), f*.03))))
    L = []
    for dx, e, r in ((-.115, 34, .35), (-.03, 50, .25), (.075, 85, .3), (.17, 110, .4)): l = bpy.data.lights.new('innen', 'POINT'); l.energy = e; l.color = (1, .95, .90); l.shadow_soft_size = r; o = bpy.data.objects.new('innen', l); bpy.context.scene.collection.objects.link(o); o.visible_camera = False; live(lambda f, o=o, dx=dx: setattr(o, 'location', tuple(im_tunnel(w(f)+dx)+np.array([0, 0, .50])))); L.append(o)
    kamera([(f, tuple(im_tunnel(w(f)-.125)+np.array([0, 0, .16])), tuple(im_tunnel(w(f)+.02))) for f in range(1, t.N+6, 5)], 27, hand=0)
def s10(t):         # whole gut from the front, colon opened
    studio(s=2.2, mitte=(0, 0, -2.6)); ko, C = kolon(True, y=-.12); du, _ = duenndarm(); L = len(C)-1; w = lambda f: np.interp(f, [1, t.wort('Dickdarm'), t.N], [.035, .17, .40]); g = gummi(.20, 2, gummimat('blassglut', '#ff8fbe', '#ff6fa8', .30, .5, .35), h=.07); live(lambda f: (setattr(g, 'location', tuple(C[int(w(f)*L)]+np.array([.015*sin(f*.7), -.14, .02*sin(f*.5)]))), setattr(g, 'rotation_euler', (0, f*.12, .2)))); R = random.Random(5); br = mat('rest', '#a8693c', .45, sss=.2, lack=.3, relief=.4, korn=14)
    for u in (.012, .055, .30, .345, .47, .53, .60, .66, .71): v, f_ = gummi_form(3, .065, False); o = netz('rest', v*np.array([1.1, .9, .9])*R.uniform(.09, .13), f_, br); p = C[int(u*L)]; o.rotation_euler = (R.random()*3, R.random()*3, 0); live(lambda f, o=o, p=p, u=u: setattr(o, 'location', (p[0]+.02*sin(f*.3+u*40), -.10, p[2]-.03+.02*sin(f*.25+u*30))))
    for q, a, p in ((du, .012, 2),): live(lambda f: setattr(q, 'scale', (1+a*sin(f*.35+p), 1, 1+.4*a*sin(f*.35+p+2))))
    kamera([(1, (-1.5, -7.6, -2.6), (-.55, 0, -2.75)), (t.N, (.35, -9.6, -2.1), (0, 0, -2.75))], 60)
def s11(t):         # and gone
    studio(s=3.4, mitte=(.6, 0, -1), key=.75, fuell=.75); klo(); dr = t.wort('draußen'); ab_ = dr+8; st_ = lambda f: -1.78+.31*ein(f, 4, 18)-.53*ein(f, dr-6, dr+9); fa_ = lambda f: -.80-.085*max(0, f-ab_)**2 if f > ab_ else st_(f)+(-.80-st_(f))*ein(f, 7, 17)
    spuelwasser(st_, lambda f: max(-2.0+.05*math.sin((f-ab_)*.9)*math.exp(-(f-ab_)/5), fa_(f)) if f > ab_ else fa_(f), fa_, lambda f: -1.35-.085*max(0, f-7)**2); v = gummi(.26, GB, blass(), h=.07)
    W = [(1, (-.35, .16, -1.62)), (10, (.12, .42, -1.5)), (18, (-.30, .55, -1.42)), (dr-9, (-.42, .2, -1.55)), (dr-3, (.05, .12, -2.15)), (dr+1, (.80, .10, -2.72)), (dr+4, (1.50, .10, -2.2)), (dr+7, (2.04, .10, -1.40)), (dr+9, (2.50, .10, -1.85)), (dr+12, (2.62, .10, -3.15)), (dr+15, (2.62, .10, -4.9)), (t.N+4, (2.62, .1, -6.5))]; from scipy.interpolate import PchipInterpolator; pw = PchipInterpolator([a for a, _ in W], np.array([b for _, b in W])); live(lambda f: (setattr(v, 'location', tuple(map(float, pw(f))) if f < t.N-4 else (2.62, .1, -60)), setattr(v, 'rotation_euler', (f*.15, f*.22, 0))))
    ws = fluessig('strahl', '#d6f1ff', '#ffffff', .45, 1.4, .02); R = random.Random(2)
    for i in range(24):
        a = .34+(pi-.80)*i/23+R.uniform(-.03, .03); r0 = 1.42; P = [(r*1.22*cos(a+.22*k), r*sin(a+.22*k), z) for k, (r, z) in enumerate([(1.56, -.13), (1.40, -.33), (1.14, -.80), (.86, -1.22), (.52, -1.70)])]; o = schlauch(P, .036*R.uniform(.6, 1.7), ws, [.8, 1.5, 1.0, 1.5, 1.9]); key(o, 'data.bevel_factor_end', [(1, .0), (R.randint(2, 4), 0.), (R.randint(9, 13), 1.)], 'rein'); key(o, 'data.bevel_factor_start', [(1, 0.), (dr-4, 0.), (dr+8, 1.)]); wackeln(o, 'location', .02, 6, i)
    saftblasen(26, (-1., .03, -2.2), (1.0, .03, -1.55), .035, 3, mat('schaum', '#ffffff', .2, lack=.5), 3.)
    kamera([(1, (.3, -16.5, .8), (.55, 0, -1.25)), (dr-6, (.3, -12.2, .2), (.55, 0, -1.75)), (t.N, (1.3, -10.6, -.6), (1.45, 0, -2.25))], 58)
def klumpen_lauf(N, f0, f1, fk, n=26, r=.108, seed=4):
    """small physics: lumps fall through the gullet into the stomach, then stick together to a ball in front of the exit. returns pos[frame][i]"""
    from scipy.ndimage import map_coordinates; h = .04; lo = np.array([-1., -.05, -1.3]); ax = [np.arange(a, b, h, dtype='f4') for a, b in ((-1., 1.1), (-.05, .7), (-1.3, 2.4))]; G = np.meshgrid(*ax, indexing='ij'); D = magen_teile(G, .15, 0., darm=False)[0]; g = np.random.default_rng(seed); gr = np.gradient(D, h); les = lambda K, P: map_coordinates(K, ((P-lo)/h).T, order=1, mode='nearest')
    st = np.linspace(-13, f1, n)+g.uniform(-.6, .6, n); P = np.tile([-.27, .10, 2.2], (n, 1))+g.normal(size=(n, 3))*.03; V = np.zeros((n, 3)); A = []; rr = r*g.uniform(.85, 1.1, n); S = 8; Zi = np.array([-.10, .04, -.60]); kk = np.arange(n)+.5; ph = np.arccos(1-2*kk/n); th = pi*(1+5**.5)*kk; kug = np.stack([np.cos(th)*np.sin(ph), np.sin(th)*np.sin(ph)*.8, np.cos(ph)], 1)*np.where(kk > 7, .235, .09)[:, None]
    for f in range(-14, N+1):
        for _ in range(S):
            an = st <= f; V[an, 2] -= .055/S; na = P[:, 2] < -.35; V[na] *= .985; V *= .998
            if f >= fk-14: k = ein(f, fk-14, fk); V[an] = V[an]*(1-.30*k)+((Zi+kug-P)*.17*k)[an]
            Q = P+V*an[:, None]*(1/S)*1.
            for _ in range(3):
                d = Q[:, None]-Q[None]; l = np.sqrt((d**2).sum(-1))+1e-6; m = (rr[:, None]+rr[None])*(.90-.42*ein(f, fk-14, fk)); fr = an & (Q[:, 2] < .85); w = np.where((l < m) & fr[:, None] & fr[None], (m-l)/l*.5, 0); np.fill_diagonal(w, 0); Q += (d*w[..., None]).sum(1)*.7
                q = les(D, Q)+rr*.80; b = (q > 0) & an; nn = np.stack([les(k, Q) for k in gr], 1); nn /= np.linalg.norm(nn, axis=1)[:, None]+1e-6; Q[b] -= nn[b]*q[b][:, None]*.8; Q[:, 1] = np.clip(Q[:, 1], .03-.25*ein(f, fk-14, fk), .45)
            V = np.where(an[:, None], np.clip((Q-P)*S, -.22, .22), V)*np.where(an, .995, 1)[:, None]; P = Q
        
        if f >= 1: A.append(np.where(an[:, None], P, 9.))
    return np.array(A), st, rr
def s12(t):         # many gums make a clump that gets stuck
    from common import area; studio(s=1.3); magen(); magensaft(-.52, wellen=lambda X, Y: .01*np.sin(X*15)); st_, sl, k = t.wort('ständig'), t.wort('schluckt'), t.wort('Klumpen'); A, st, rr = klumpen_lauf(t.N, st_, sl+6, k); n = A.shape[1]
    F = [('g_rosa', '#ff5fa8', '#f0408e'), ('g_weiss', '#ffffff', '#e4eef5'), ('g_gruen', '#4fd98a', '#2fbf70'), ('g_blau', '#4aa3ff', '#2f86ec'), ('g_gelb', '#ffd23f', '#f5b81f')]; R = random.Random(6)
    for i in range(n):
        g = gummi(rr[i]*1.24, 1+i % 6, gummimat(*F[(i+i//5) % 5]), h=.09); a, b, c = [R.uniform(0, 6) for _ in range(3)]
        def zug(f, g=g, i=i, a=a, b=b, c=c):
            p = A[min(f, t.N)-1][i]; w = ein(f, k+2, k+8); s_ = w*math.exp(-((f-k-6)/26)**2)*.05; an = sin((f-k)*.75); Z = np.array([-.10, .04, -.60]); d = p-Z; wi = an*s_*2.2; p = Z+np.array([d[0]*cos(wi)-d[2]*sin(wi), d[1], d[0]*sin(wi)+d[2]*cos(wi)])+np.array([-.035*abs(an)*w, 0, 0]) if f >= k and p[0] < 5 else p; g.location = tuple(p); q = min(1., max(0., (f-st[i])/30)); g.rotation_euler = (a+q*5, b+q*4, c)
        live(zug)
    l = area((-1.6, -1.6, -.2), (-.4, 0, -.6), .7, 1., (1, .12, .08), 'rot'); l.visible_camera = False; key(l, 'data.energy', [(1, 0.), (k-2, 0.), (k+6, 95.), (k+14, 45.), (k+22, 95.), (t.N, 60.)]); kamera([(1, (.2, -5.2, .75), (.05, 0, .55)), (sl, (.0, -4.8, .15), (-.02, 0, .02)), (k-2, (-.15, -4.2, -.25), (-.12, 0, -.32)), (k+5, (-.22, -3.3, -.38), (-.17, 0, -.50)), (t.N, (-.28, -2.95, -.36), (-.18, 0, -.50))], 58)
def altgummi(m, r, loc, seed):
    v, f = gummi_form(seed, .035); v = v*np.array([1, .9, -.60]); N = Rausch(seed+5, 14, 1.2, 2.6); v = v*(1+.10*N(v[:, 0], v[:, 1], v[:, 2], 1.)[:, None]*np.array([1, 1, .6])); oben = smoothstep(.05, .45, v[:, 2]); v[:, :2] *= (1+.35*oben)[:, None]        # squashed against the wood, wider foot
    o = netz('altgummi', v*r, f[:, ::-1], m); o.location = loc; return o
def s13(t):         # the only one that sticks: under the desk. finger taps it, camera swings up to Lena
    import bpy, props_hand as PH, motion as Mo; from common import area; studio(s=1.2, mitte=(0, 0, 1.1), key=.42, kante=.6, fuell=.62); klasse(); schulbank(); kl, sb = t.wort('klebt'), t.wort('Schulbank'); c = sb+5
    h, e, g, P = lena_im_bild(t.N, [(0, 'lacht', 1.5)], lambda e: (.05, e[1]-1.2, e[2]), (c, t.N)); key(g, 'location', P, 'linear'); gesichtslicht(e, .55); zu = TISCH[2]-.025; q = np.array([.01, -.735, zu-.004])
    grau = mat('altgrau', '#efa3bb', .45, relief=.4, korn=170, fleck=.4, fleck_farbe='#d488a0'); altgummi(grau, .029, tuple(q), 2); altgummi(mat('altgruen', '#8fc7a0', .8, relief=.8, korn=130, fleck=.6, fleck_farbe='#6f8069'), .013, (.058, -.712, zu-.002), 4); altgummi(mat('altrosa', '#b98f96', .8, relief=.8, korn=130, fleck=.6, fleck_farbe='#8f6a70'), .012, (-.045, -.762, zu-.002), 3)
    H = PH.hand({2: tuple(q+(.004, .002, -.016))}, tuple(q+(.05, .085, -.135)), (-.25, -.35, .9), (.1, -.92, -.35), 'R', curl={1: (0, 25, 30, 20), 3: (0, 70, 85, 50), 4: (0, 78, 90, 55), 5: (0, 80, 90, 55)}, who='frau', sleeve='#e8b020'); b = H.rig.location.copy(); T = lambda x, y, z: (b[0]+x, b[1]+y, b[2]+z); key(H.rig, 'location', [(1, T(.012, .02, -.05)), (kl-3, T(.01, .012, -.022)), (kl, T(0, 0, 0)), (kl+3, T(.004, .006, -.016)), (kl+7, T(0, 0, 0)), (kl+10, T(.004, .006, -.014)), (kl+15, T(0, 0, 0)), (sb-4, T(0, 0, 0)), (sb+4, T(.06, .10, -.16))]); l = area((.15, -1.1, .42), tuple(q), .25, 2.2, (1, .96, .9), 'unten'); l.visible_camera = False
    m = P[-1][1]; kamera([(1, (.05, -1.02, .565), (.008, -.72, zu-.012)), (kl, (.03, -.99, .575), (.008, -.725, zu-.012)), (sb, (.0, -.985, .59), (.005, -.73, zu-.01)), (c, (.0, -1.12, .80), (0, -.6, .95)), (c+7, (.05, e[1]-.66, m[2]+.02), (0, e[1], m[2]+.04)), (t.N, (.05, e[1]-.52, m[2]+.03), (0, e[1], m[2]+.032))], 62)
