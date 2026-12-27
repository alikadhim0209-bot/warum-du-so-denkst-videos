"""Sprinkler: a small glass bulb holds the water back. Sprinkler units: 1 = 1 cm, origin = centre of the valve seat, z up."""
from kern import *
import kern, bpy
import os
from mathutils import Vector, Matrix, Euler, noise
pi = math.pi
# ================================================================= tools
def netz(P, m, zu_v=True, name='netz', split=38, deckel=False):
    """closed grid: P[j][i] = point, i runs around (closed), j along the profile (closed when zu_v); deckel = fan caps at both ends"""
    k = len(P); n = len(P[0]); v = [p for r in P for p in r]; f = [(j*n+i, j*n+(i+1) % n, ((j+1) % k)*n+(i+1) % n, ((j+1) % k)*n+i) for j in range(k if zu_v else k-1) for i in range(n)]
    if deckel: f += [tuple(range(n)), tuple((k-1)*n+i for i in range(n))]
    import bmesh; o = kern._mesh(name, v, f, m); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons)); e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(split); return o
def ring(profil, m, n=96, name='ring', loc=(0, 0, 0), zu=True):
    """lathe whose radius may be a function of the angle"""
    A = [2*pi*i/n for i in range(n)]; o = netz([[((r(a) if callable(r) else r)*math.cos(a), (r(a) if callable(r) else r)*math.sin(a), z(a) if callable(z) else z) for a in A] for r, z in profil], m, zu, name); o.location = loc; return o
def leiste(pfad, breite, dicke, m, name='leiste', rund=.35):
    """bar with rounded cross-section along a path in the xz plane; breite = y, dicke = in the plane"""
    P = [Vector((p[0], 0, p[1])) for p in pfad]; Q = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for t in np.linspace(0, 1, 10, endpoint=False): Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q.append(P[-1]); S = []; sg = lambda x: math.copysign(abs(x)**rund, x)
    for i, q in enumerate(Q): T = (Q[min(len(Q)-1, i+1)]-Q[max(0, i-1)]).normalized(); N = Vector((-T.z, 0, T.x)); S.append([q+N*sg(math.cos(a))*dicke/2+Vector((0, 1, 0))*sg(math.sin(a))*breite/2 for a in [2*pi*k/28 for k in range(28)]])
    return netz(S, m, False, name, 50, True)
def klar(name, farbe='#ffffff', koerper=0., kfarbe=None, glanz=.05, rand=.9, rau=.02, leucht=0., exp=.35, rfarbe=None):
    """cheap glass / water without refraction: tinted see-through + body colour + mirror that grows towards the edge; rfarbe tints the grazing edge (reads as thickness)"""
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); n = nt.nodes.new; L = nt.links.new; out = n('ShaderNodeOutputMaterial'); tr = n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*rgb(farbe), 1); lw = n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = exp; cur = tr.outputs[0]
    if rfarbe: t2 = n('ShaderNodeBsdfTransparent'); t2.inputs[0].default_value = (*rgb(rfarbe), 1); mx = n('ShaderNodeMixShader'); L(lw.outputs['Facing'], mx.inputs[0]); L(cur, mx.inputs[1]); L(t2.outputs[0], mx.inputs[2]); cur = mx.outputs[0]
    if koerper:
        p = n('ShaderNodeBsdfPrincipled'); c = (*rgb(kfarbe or farbe), 1); p.inputs['Base Color'].default_value = c; p.inputs['Roughness'].default_value = .35; p.inputs['Emission Color'].default_value = c; p.inputs['Emission Strength'].default_value = leucht; mx = n('ShaderNodeMixShader'); mx.inputs[0].default_value = koerper; L(cur, mx.inputs[1]); L(p.outputs[0], mx.inputs[2]); cur = mx.outputs[0]; mx.name = 'koerper'; p.name = 'kern'
    g = n('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = rau; mr = n('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = glanz; mr.inputs['To Max'].default_value = rand; pw = n('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 3; L(lw.outputs['Facing'], pw.inputs[0]); L(pw.outputs[0], mr.inputs['Value'])
    mx = n('ShaderNodeMixShader'); L(mr.outputs[0], mx.inputs[0]); L(cur, mx.inputs[1]); L(g.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); kern._M[name] = m; return m
def halbieren(obs, y, m, d=.004):
    """cuts the front half off every part; planes are staggered a hair so that overlapping parts never share a face, sharp edges are found after the cut"""
    for i, o in enumerate(obs):
        for q in [q for q in o.modifiers if q.type == 'EDGE_SPLIT']: o.modifiers.remove(q)
        kern.schnitt(o, (0, y-i*d, 0), (0, -1, 0), m); e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(38)
def jedesbild(fn):
    """fn(frame) runs before every rendered frame"""
    fn(1); bpy.app.handlers.frame_change_pre.append(lambda s, *a: fn(s.frame_current))
def schwarm(proto, n, fn, m=None, name='schwarm'):
    """n copies of proto in one mesh; fn(f) -> positions (n,3), rotations (n,3,3) or None, scales (n,) or (n,3)"""
    me = proto.data; pv = np.array([v.co[:] for v in me.vertices]); pf = [tuple(p.vertices) for p in me.polygons]; k = len(pv); mm = m or (me.materials[0] if me.materials else None); bpy.data.objects.remove(proto)
    o = kern._mesh(name, np.tile(pv, (n, 1)), [tuple(q+i*k for q in p) for i in range(n) for p in pf], mm); d = o.data
    def neu(f):
        P, R, S = fn(f); S = np.asarray(S, float); S = S[:, None] if S.ndim == 1 else S; X = pv[None]*S[:, None, :]
        if R is not None: X = np.einsum('nij,nkj->nki', R, X)
        d.vertices.foreach_set('co', (X+np.asarray(P)[:, None]).reshape(-1).astype('f4')); d.update()
    jedesbild(neu); return o
def richt(V):
    """rotation matrices whose z axis is V (n,3)"""
    V = np.asarray(V, float); z = V/(np.linalg.norm(V, axis=1)[:, None]+1e-9); h = np.where(np.abs(z[:, 2:3]) > .9, [[1., 0, 0]], [[0, 0, 1.]]); x = np.cross(h, z); x /= np.linalg.norm(x, axis=1)[:, None]+1e-9; return np.stack([x, np.cross(z, x), z], 2)
def drehmat(ax, w):
    """rotation matrices about axes ax (n,3) by angles w (n,)"""
    ax = ax/np.linalg.norm(ax, axis=1)[:, None]; K = np.zeros((len(w), 3, 3)); K[:, 0, 1] = -ax[:, 2]; K[:, 0, 2] = ax[:, 1]; K[:, 1, 0] = ax[:, 2]; K[:, 1, 2] = -ax[:, 0]; K[:, 2, 0] = -ax[:, 1]; K[:, 2, 1] = ax[:, 0]; s = np.sin(w)[:, None, None]; c = np.cos(w)[:, None, None]; return np.eye(3)[None]+s*K+(1-c)*(K@K)
glatt = lambda x: (lambda q: q*q*(3-2*q))(min(1, max(0, x)))
def rampe(f, a, b): return glatt((f-a)/max(1e-6, b-a))
def leuchten(m, paare, knoten=None):
    """keys the emission strength of a principled material"""
    p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); s = p.inputs['Emission Strength']
    for f, v in paare: s.default_value = v; s.keyframe_insert('default_value', frame=f)
# ================================================================= materials
messing = lambda: mat('messing_s', '#f2bb4e', .27, 1., relief=.05, korn=9, fleck=.18, fleck_farbe='#dca03a')
messing_schnitt = lambda: mat('messing_schnitt', '#ffd978', .42, .35, relief=.06, korn=30)
stahl = lambda: mat('rohr_s', '#aeb6be', .3, 1., relief=.06, korn=6, fleck=.15)
stahl_schnitt = lambda: mat('stahl_schnitt', '#8f9ba6', .38, .55, relief=.08, korn=22)
glas = lambda: klar('glas_k', '#f4fcff', glanz=.07, rand=.95, rfarbe='#9fc4d2', exp=.3)
wasser = lambda: klar('wasser_k', '#7cc9ff', .62, '#1387e8', glanz=.06, rand=.6, leucht=.22, exp=.3)
strahl_m = lambda: klar('strahl_k', '#a9e0ff', .42, '#3fa9f5', glanz=.10, rand=.95, leucht=.25, exp=.4, rfarbe='#2b86d8')
tropfen_m = lambda: klar('tropfen_k', '#d3efff', .34, '#9fdcff', glanz=.16, rand=1., leucht=.5, exp=.45, rfarbe='#1f74c8')
rot = lambda: klar('rot_k', '#ff2a22', .72, '#ee0d12', glanz=.03, rand=.35, leucht=.45, exp=.3)
luft_m = lambda: _blase()
def _blase():
    """air bubble in red liquid: bright inside, dark red rim, sharp highlight"""
    if 'blase_k' in kern._M: return kern._M['blase_k']
    m = bpy.data.materials.new('blase_k'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); n = nt.nodes.new; L = nt.links.new; out = n('ShaderNodeOutputMaterial'); lw = n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; r = n('ShaderNodeValToRGB'); c = r.color_ramp; c.elements[0].color = (*rgb('#ffe9e4'), 1); c.elements[0].position = .12; c.elements[1].color = (*rgb('#7a0508'), 1); c.elements[1].position = .62; e = c.elements.new(.38); e.color = (*rgb('#ff9a90'), 1)
    em = n('ShaderNodeEmission'); g = n('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .03; mx = n('ShaderNodeMixShader'); mx.inputs[0].default_value = .16; L(lw.outputs['Facing'], r.inputs[0]); L(r.outputs[0], em.inputs[0]); L(em.outputs[0], mx.inputs[1]); L(g.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); kern._M['blase_k'] = m; return m
def wasser_schnitt():
    """cut face of standing water: deep blue with slowly moving lighter veins"""
    if 'ws' in kern._M: return kern._M['ws']
    m = bpy.data.materials.new('ws'); m.use_nodes = True; nt = m.node_tree; n = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = n('ShaderNodeTexCoord'); w = n('ShaderNodeTexNoise'); w.noise_dimensions = '4D'; w.inputs['Scale'].default_value = .42; w.inputs['Detail'].default_value = 2.; w.inputs['Distortion'].default_value = 1.6; W_ = w.inputs['W']
    for f, v in ((1, 0), (101, 3.2)): W_.default_value = v; W_.keyframe_insert('default_value', frame=f)
    r = n('ShaderNodeValToRGB'); c = r.color_ramp; c.elements[0].color = (*rgb('#0b62c4'), 1); c.elements[0].position = .30; c.elements[1].color = (*rgb('#2a97ef'), 1); c.elements[1].position = .72; e = c.elements.new(.505); e.color = (*rgb('#6cc8ff'), 1); e = c.elements.new(.47); e.color = (*rgb('#1a7fe0'), 1); e = c.elements.new(.54); e.color = (*rgb('#1a7fe0'), 1)
    L(tc.outputs['Object'], w.inputs['Vector']); L(w.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); L(r.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .35; p.inputs['Roughness'].default_value = .12; kern._M['ws'] = m; return m
# ================================================================= sprinkler
GL = 2.02; RI = .205                          # bulb length, inner radius
def ampulle_profil(d=0.):
    """outer outline of the glass bulb (round end down, sealed tip up); d = wall"""
    ra = .26-d; P = [(ra*math.sin(a), .26-ra*math.cos(a)) for a in np.linspace(0, pi/2, 10)]+[(ra*1.012, .6), (ra*1.018, .95), (ra*1.01, 1.25), (ra, 1.42)]
    P += [(ra*.965, 1.50), (ra*.86, 1.58), (ra*.68, 1.655), (ra*.48+.01*(d == 0), 1.72)]
    if d: return P+[(.05, 1.765), (0, 1.775)]
    return P+[(.098, 1.79), (.085, 1.86), (.088, 1.93), (.066, 1.985), (.03, 2.015), (0, GL)]
def ampulle(loc=(0, 0, -2.47), blase=.5):
    """bulb with red liquid and air bubble. returns dict; the bubble rides just in front of the liquid so that it is seen clearly"""
    x = Vector(loc); g = dreh(ampulle_profil(), glas(), 96, 'glas', x); f = dreh(ampulle_profil(.034), rot(), 96, 'rot', x); b = kugel(.128, x+Vector((0, -.125, 1.47)), luft_m(), (1, .95, 1.12), 4, 'blase'); return dict(glas=g, rot=f, blase=b)
def gewinde(a, z, p=.145, d=.075):
    q = ((z/p-a/(2*pi)) % 1.); return d*(1-abs(2*q-1))**.8
def teller(m, R=1.45, zacken=12, z=0.):
    """deflector: toothed, slightly dished plate, 1.2 mm"""
    n = 40*zacken; A = [2*pi*i/n for i in range(n)]
    def aus(a): q = (a*zacken/(2*pi)) % 1.; q = abs(q-.5)*2; k = glatt((q-.62)/.16); return R*(1-.36*k)*(1+.012*math.cos(2*pi*q))
    h = lambda r: -.13*(r/R)**2.2-.03*max(0, (r-1.2))
    o = []
    for s, t in ((.02, 0), (.3, 0), (.55, 0), (.75, 0), (.9, 0), (.975, 0), (1., .028), (1., .092), (.975, .12), (.9, .12), (.75, .12), (.55, .12), (.3, .12), (.02, .12)): o.append([(aus(a)*s*math.cos(a), aus(a)*s*math.sin(a), z-t+h(aus(a)*s)) for a in A])
    return netz(o, m, True, 'teller', 40)
def sprinkler(schnitt_y=None, amp=True, stopfen=True, m=None, fein=True):
    """pendent sprinkler; schnitt_y = cut plane (front half removed). dict: fest (list), stopfen (group), amp"""
    m = m or messing(); n = 192 if fein else 96; D = {}; A = 1.25
    hexr = lambda k: (lambda a: min(A/math.cos((a+pi/6) % (pi/3)-pi/6), A*1.105-k))
    kopf = ring([(.62, 0), (.80, 0), (.83, .03), (.83, .10), (1.12, .13), (hexr(.06), .16), (hexr(0), .24), (hexr(0), .58), (hexr(.06), .66), (1.0, .69), (.96, .72), (.96, .78), (.62, .78)], m, n, 'kopf')
    Z = np.linspace(.76, 1.95, 90 if fein else 30); kegel = lambda z: 1.05-.02*(z-.76)
    gw = ring([(.62, .76)]+[((lambda a, z=z: kegel(z)-gewinde(a, z)*min(1, (z-.76)*8, (1.95-z)*8+.2)), z) for z in Z]+[(.70, 1.99), (.62, 1.95)], m, n, 'gewinde')
    arme = [leiste([(s*x, z) for x, z in ((1.0, .16), (1.13, -.1), (1.24, -.55), (1.22, -1.2), (1.05, -1.9), (.74, -2.55), (.42, -2.98), (.2, -3.2))], .52, .27, m, 'arm') for s in (-1, 1)]
    boss = dreh([(0, -3.52), (.30, -3.52), (.36, -3.46), (.40, -3.3), (.43, -2.92), (.40, -2.74), (.34, -2.68), (0, -2.68)], m, 64, 'boss')
    niet = dreh([(0, -3.80), (.16, -3.79), (.25, -3.73), (.27, -3.64), (.27, -3.5), (0, -3.5)], m, 48, 'niet')
    schr = dreh([(0, -2.75), (.21, -2.75), (.21, -2.40), (.245, -2.38), (.245, -2.28), (.225, -2.26), (.17, -2.33), (.09, -2.43), (0, -2.47)], mat('schraube', '#cfd4d8', .3, 1.), 64, 'schraube')
    tl = teller(m, z=-3.53); D['fest'] = [kopf, gw, *arme, boss, niet, schr, tl]; D['teller'] = tl
    if stopfen:
        s = dreh([(0, .16), (.30, .16), (.44, .12), (.50, .04), (.50, -.06), (.74, -.06), (.76, -.08), (.76, -.17), (.73, -.20), (.52, -.23), (.44, -.32), (.40, -.52), (.36, -.56), (.17, -.56), (.13, -.53), (.12, -.44), (0, -.42)], mat('stopfen', '#e3e8ec', .2, 1.), 96, 'stopfen')
        d = ring([(.50, -.062), (.79, -.062), (.80, -.03), (.79, .0), (.50, .0)], mat('dichtung', '#18a08f', .35, 0., lack=.3), 96, 'dichtung'); D['stopfenteile'] = [s, d]
    if amp: D['amp'] = ampulle((0, 0, -2.46))
    if schnitt_y is not None: halbieren([*arme, schr, niet, tl, boss, gw, kopf], schnitt_y, messing_schnitt())
    return D
def alles(D): return D['fest']+D.get('stopfenteile', [])+(list(D['amp'].values()) if 'amp' in D else [])
def sprinkler_raum(loc, s=.017, **k):
    """sprinkler on the ceiling of a room in metres; loc = point on the ceiling"""
    D = sprinkler(fein=False, **k); r = dreh([(.9, .35), (1.0, -.0), (2.6, .28), (2.95, .42), (3.0, .55), (2.6, .55), (1.0, .5)], mat('rosette', '#f2f4f5', .3, 0., lack=.4), 96, 'rosette'); g = gruppe(alles(D)+[r]); g.scale = (s,)*3; g.location = Vector(loc)-Vector((0, 0, .55*s)); D['g'] = g; return D
def haken(r=.17, R=1.85, lang=2.7):
    """wire hook of a clothes hanger in the xz plane, origin = highest point of the inside of the bow (rests on the frame arm), tip on the +x side"""
    q = R+r; W = [(q*math.cos(a), 0, q*math.sin(a)-R) for a in np.linspace(-.35, pi+.62, 13)]+[(-q*.36, 0, -R-q*1.12), (-q*.03, 0, -R-q*1.45), (0, 0, -R-q*1.9), (0, 0, -R-q*lang)]
    d = mat('draht', '#d3dae0', .16, 1.); o = schlauch(W, r, d, name='haken', n=14); k = kugel(r*1.32, W[0], d, sub=3); return gruppe([o, k], name='haken_g')
# ================================================================= water, fire
def strahl(f0, dauer=8, z0=3.2, z1=-3.3, r=.56, m=None, n=64, k=60, unten=None, tempo=.55):
    """water jet that shoots down from z0 to z1 (front leaves z0 at frame f0); inside the canal (z > 0) it fills the bore"""
    A = np.linspace(0, 2*pi, n, endpoint=False); o = netz([[(math.cos(a)*r, math.sin(a)*r, z0-j*.01) for a in A] for j in range(k)], m or strahl_m(), False, 'strahl'); 
    # rebuild order: remove_doubles keeps the grid order because no points coincide
    def neu(f):
        z_ = z0+(z1-z0)*min(1, max(0, (f-f0)/dauer))**1.25; u = np.linspace(0, 1, k); Z = z0+(z_-z0)*u; Z[-1] = Z[-2]; aa, zz = np.meshgrid(A, Z); w = np.clip(-zz/1.0, 0, 1)
        rr = r*(1-.07*w)+w*r*.05*(np.sin(3*aa+zz*2.1+f*tempo*1.7)+.8*np.sin(5*aa-zz*3.3-f*tempo*1.2+1)+.7*np.sin(2*aa+zz*6.5+f*tempo*3.1)+.5*np.sin(9*aa+zz*1.4+f*tempo))
        kopf = np.clip((zz-z_)/.35, 0, 1) if z_ > z1+.02 else np.ones_like(zz); rr = rr*np.sqrt(np.clip(kopf, 0, 1)*(2-np.clip(kopf, 0, 1))+1e-4)
        zz = zz+(1-kopf)*.12*np.sin(4*aa+f); o.data.vertices.foreach_set('co', np.stack([rr*np.cos(aa), rr*np.sin(aa), zz], 2).reshape(-1).astype('f4')); o.data.update(); o.hide_render = f < f0
    jedesbild(neu); return o
def wurf(R0=1.45, z0=-3.6, v=.33, g=.0125, hoch=.0):
    """ballistic path of the spray: radius and height after tau frames"""
    return (lambda tau, k=1.: R0+v*k*tau), (lambda tau, k=1.: z0+hoch*tau-g*tau*tau/2)
def film(f0, z=-3.47, R=1.45, zacken=12, m=None, tau=5., v=.33, g=.0125, wachs=7):
    """thin sheet over the deflector that leaves the edge in fingers between the teeth"""
    n = zacken*20; k = 34; A = np.linspace(0, 2*pi, n, endpoint=False); o = netz([[(math.cos(a)*(.3+j*.1), math.sin(a)*(.3+j*.1), z) for a in A] for j in range(k)], m or strahl_m(), False, 'film', 80); rz, zz_ = wurf(R, z, v, g)
    def neu(f):
        w = min(1, max(.001, (f-f0)/wachs)); U = np.linspace(0, 1, k)[:, None]; finger = (.5+.5*np.cos(zacken*A+pi)[None])**.7; ende = R-.25+(tau*v+.1)*(.30+.70*finger)*(1+.10*np.sin(3*A+f*.5)+.08*np.sin(5*A-f*.7))[None]; r = .40+(ende-.40)*U*w
        t = np.clip((r-R)/v, 0, None); z_ = z+.07-.10*np.clip(r/R, 0, 1)**2-g*t*t/2+.028*np.sin(r*9-f*1.5+2*np.sin(3*A)[None])*np.clip(r/R, .3, 1)+.03*np.cos(zacken*A+pi)[None]*np.clip(r-R*.7, 0, .8)
        o.data.vertices.foreach_set('co', np.stack([r*np.cos(A)[None], r*np.sin(A)[None], z_], 2).reshape(-1).astype('f4')); o.data.update(); o.hide_render = f < f0
    jedesbild(neu); return o
def regen(n, f0, z=-3.55, R=1.45, zacken=12, v=.33, g=.0125, leben=26, gr=.075, m=None, seed=1, streu=.35, lang=1.7, eintakt=0., boden=None, zentren=((0, 0, 0),), stopp=None, grenze=None):
    """drops thrown off the deflector: umbrella of ballistic drops; several umbrellas (zentren) in one mesh"""
    rg = np.random.RandomState(seed); C = np.array(zentren, float); ci = np.arange(n) % len(C); a = (rg.randint(0, zacken, n)+.5)*2*pi/zacken+rg.normal(0, .075, n); kv = np.clip(rg.normal(.85, streu*.5, n), .12, 1.4); ph = rg.uniform(0, 1, n); s = gr*rg.uniform(.45, 1.25, n); hz = rg.normal(0, .02, n)*v/.33; d = np.stack([np.cos(a), np.sin(a), 0*a], 1)
    p = kugel(1, (0, 0, 0), sub=2)
    def fn(f):
        zy = np.floor((f-f0)/leben-ph); tau = ((f-f0)/leben-ph-zy)*leben; ok = (zy >= 0) & ((f-tau >= f0-1e-6)); 
        if stopp is not None: ok &= (f-tau) < stopp
        r = R*.93+v*kv*tau; zz = z+hz*tau-g*tau*tau/2; P = d*r[:, None]; P[:, 2] = zz; V = d*(v*kv)[:, None]; V[:, 2] = hz-g*tau; sp = np.linalg.norm(V, axis=1)/v
        if boden is not None: ok &= zz > boden
        if grenze is not None: ok &= (np.abs(P[:, 0]) < grenze[0]) & (P[:, 1] > grenze[1])
        S = s*ok*np.clip(tau/2, 0, 1); return P+C[ci], richt(V), np.stack([S, S, S*(1+(lang-1)*np.clip(sp, .3, 2.2))], 1)
    return schwarm(p, n, fn, m or tropfen_m(), 'regen')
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
    jedesbild(neu); return o
def splitter(loc, f0, m=None, n=46, seed=3, riss=7, kraft=1.):
    """the bulb broken into shards: from f0-riss fine cracks open, at f0 the pieces fly apart, fast first, then slow motion"""
    from scipy.interpolate import interp1d
    rg = np.random.RandomState(seed); pr = ampulle_profil(); L = np.cumsum([0]+[math.dist(a, b) for a, b in zip(pr, pr[1:])]); NA, NZ = 110, 84; S = np.linspace(0, L[-1], NZ); Rr = np.interp(S, L, [p[0] for p in pr]); Zz = np.interp(S, L, [p[1] for p in pr]); A = np.linspace(0, 2*pi, NA, endpoint=False)
    sd = np.stack([rg.uniform(0, 2*pi, n), np.sort(rg.uniform(0, L[-1], n))], 1); G = np.zeros((NZ-1, NA), int)
    for j in range(NZ-1):
        for i in range(NA): da = np.abs((A[i]-sd[:, 0]+pi) % (2*pi)-pi)*.30+.05*math.sin(j*.7+i*.3); G[j, i] = np.argmin(da**2+((S[j]-sd[:, 1])*(.9))**2)
    V = []; F = []; own = []; idx = {}
    def pt(k, j, i, inn):
        i %= NA; q = (k, j, i, inn)
        if q not in idx: r = max(.0, Rr[j]-(.03 if inn else 0)); idx[q] = len(V); V.append((r*math.cos(A[i]), r*math.sin(A[i]), Zz[j])); own.append(k)
        return idx[q]
    for j in range(NZ-1):
        for i in range(NA):
            k = G[j, i]; c = [(j, i), (j, i+1), (j+1, i+1), (j+1, i)]; F.append([pt(k, a, b, 0) for a, b in c]); F.append([pt(k, a, b, 1) for a, b in c][::-1])
            for (a, b), nb in (((c[0], c[1]), G[j-1, i] if j else -1), ((c[1], c[2]), G[j, (i+1) % NA]), ((c[2], c[3]), G[j+1, i] if j+2 < NZ else -1), ((c[3], c[0]), G[j, i-1])):
                if nb != k: F.append([pt(k, *a, 0), pt(k, *a, 1), pt(k, *b, 1), pt(k, *b, 0)])
    V = np.array(V); own = np.array(own); o = kern._mesh('splitter', V, F, m or klar('scherbe', '#f2fbff', .13, '#dff3ff', glanz=.28, rand=1., leucht=.25, rfarbe='#7fb4cc', exp=.5), False); o.location = loc; d = o.data; C = np.array([V[own == k].mean(0) if (own == k).any() else (0, 0, 0) for k in range(n)]); aus = C.copy(); aus[:, 2] = (C[:, 2]-1.)*.35; aus[:, :2] /= np.linalg.norm(aus[:, :2], axis=1)[:, None]+.03; vel = aus*rg.uniform(.7, 1.5, n)[:, None]+rg.normal(0, .18, (n, 3)); ax = rg.normal(0, 1, (n, 3)); om = rg.uniform(.6, 2.2, n)
    if len(d.vertices) != len(V): raise RuntimeError('splitter')
    def neu(f):
        q = f-f0; sp = .010*rampe(f, f0-riss, f0-1); e = kraft*(1.25*(1-math.exp(-max(0, q)/2.6))+.040*max(0, q)); X = V+(C*np.array([1, 1, .25])*sp*4)[own]
        if q > 0: Rm = drehmat(ax, om*e*1.6); Q = np.einsum('nij,nj->ni', Rm[own], V-C[own])+C[own]; X = Q+(vel*e)[own]; X[:, 2] -= .0016*q*q
        d.vertices.foreach_set('co', X.reshape(-1).astype('f4')); d.update(); o.hide_render = f < f0-riss
    jedesbild(neu); return o
def spritzer(loc, f0, n=110, m=None, seed=5, kraft=1., gr=.06):
    """red drops thrown out of the bursting bulb"""
    rg = np.random.RandomState(seed); a = rg.uniform(0, 2*pi, n); z = rg.uniform(.1, 1.7, n); d = np.stack([np.cos(a), np.sin(a), (z-.9)*.5+rg.normal(0, .15, n)], 1)*rg.uniform(.25, 1.25, n)[:, None]; P0 = np.stack([.12*np.cos(a), .12*np.sin(a), z], 1); s = gr*rg.uniform(.3, 1.3, n)**1.3
    def fn(f):
        q = max(0, f-f0); e = kraft*(1.2*(1-math.exp(-q/2.8))+.036*q); P = P0+d*e; P[:, 2] -= .0018*q*q; S = s*(q > 0); k = 1+1.3*math.exp(-q/4); return P+np.array(loc), richt(d), np.stack([S, S, S*k], 1)
    return schwarm(kugel(1, sub=2), n, fn, m or rot(), 'spritzer')
# ================================================================= shots
def _wasserrohr():
    """pipe above the ceiling with drop, halved; ceiling slab; water"""
    ro = dreh([(1.55, -16), (1.95, -16), (1.95, 16), (1.55, 16)], stahl(), 128, 'rohr', (0, 0, 8.2), 'x'); ab = dreh([(1.22, .95), (1.62, .95), (1.62, 7.2), (1.22, 7.2)], stahl(), 128, 'abzweig'); mu = dreh([(1.05, .80), (1.85, .80), (1.95, .90), (1.95, 2.5), (1.85, 2.6), (1.25, 2.6), (1.25, 1.95), (1.05, 1.95)], stahl(), 128, 'muffe')
    b1 = zyl(1.22, 6, (0, 0, 5.4), name='b1'); b2 = zyl(1.55, 40, (0, 0, 8.2), achse='x', name='b2'); b1.data.materials.append(stahl()); b2.data.materials.append(stahl()); kern.bohren(ro, b1); kern.bohren(ab, b2)
    nt = dreh([(1.62, 5.85), (1.95, 6.0), (2.0, 6.35), (1.62, 6.9)], stahl(), 96, 'naht')
    halbieren([ro, ab, mu, nt], 0, stahl_schnitt())
    w1 = zyl(1.545, 31.9, (0, 0, 8.2), wasser(), 'x', .001); w2 = zyl(1.215, 5.2, (0, 0, 4.6), wasser(), 'z', .001); w3 = zyl(.6, 3.0, (0, 0, 1.6), wasser(), 'z', .001)
    for w in (w2, w3): b = w1.modifiers.new('u', 'BOOLEAN'); b.object = w; b.operation = 'UNION'; b.solver = 'EXACT'; w.hide_render = True
    halbieren([w1], .06, wasser_schnitt()); return w1
def _decke(loch=1.98, breit=40):
    d = box((breit, 24, 1.25), (0, 0, .1), mat('decke', '#fbfbfa', .85, relief=.12, korn=5), r=.04, name='decke'); l = zyl(loch, 4, (0, 0, .1), mat('decke'), name='loch'); kern.bohren(d, l); halbieren([d], .03, mat('gips', '#e4ddd0', .9, relief=.5, korn=7, fleck=.25)); return d
def s2(t):          # section: water-filled pipe above the ceiling, closed sprinkler below
    studio(s=9, mitte=(0, 0, 4)); w, d = t.wort('Wasser'), t.wort('Druck'); D = sprinkler(0.); _wasserrohr(); _decke()
    r = dreh([(1.35, -.62), (2.7, -.70), (3.0, -.62), (3.05, -.52), (1.35, -.52)], mat('rosette', '#f2f4f5', .3, 0., lack=.4), 96, 'rosette'); halbieren([r], .02, mat('rosette'))
    rg = np.random.RandomState(4); n = 90; X = np.concatenate([np.stack([rg.uniform(-9, 9, 60), rg.uniform(-.25, -.02, 60), rg.uniform(6.9, 9.5, 60)], 1), np.stack([rg.uniform(-1.0, 1.0, 30), rg.uniform(-.25, -.02, 30), rg.uniform(2.2, 6.5, 30)], 1)]); ph = rg.uniform(0, 6, (n, 3)); s = rg.uniform(.03, .085, n)
    def fn(f): k = .5+1.6*(rampe(f, w-3, w+3)); return X+np.array([.09, 0, .09])*k*np.sin(f*.7*np.array([1, 1, 1.3])+ph), None, s
    schwarm(kugel(1, sub=2), n, fn, mat('schweb', '#d6f3ff', .3, leucht=1.1))
    for x in (-.55, .55):
        p = pfeil((x, -.45, 7.6), (x, -.45, 3.1), .17, kopf=2.6); key(p, 'scale', [(1, (0, 0, 0)), (w-1, (0, 0, 0)), (w+5, (1, 1, 1)), (w+11, (1, 1, .86)), (d, (1, 1, .86)), (d+4, (1.15, 1.15, 1.12)), (d+9, (1.05, 1.05, .98)), (t.N, (1.05, 1.05, 1.05))])
    st = D['stopfenteile']; g = gruppe(st+list(D['amp'].values())); key(g, 'location', [(1, (0, 0, 0)), (d, (0, 0, 0)), (d+2, (0, 0, -.05)), (d+5, (0, 0, 0))])
    kamera([(1, (3.0, -26, -6.0), (0, 0, -1.8)), (w+4, (1.8, -27, 5.5), (0, 0, 3.0)), (t.N, (.9, -24.5, 5.2), (0, 0, 3.3))], 60)
def s3(t):          # half sprinkler: the hook knocks on the glass, the glass holds the plug
    studio(s=3.2, mitte=(0, 0, -1)); g, z = t.wort('Glasröhrchen'), t.wort('zurück'); D = sprinkler(0.); w = zyl(.6, 4.2, (0, .0, 2.26), wasser(), kante=.002); halbieren([w], .03, wasser_schnitt())
    h = haken(); h.location = (-.70, .0, -2.38); h.rotation_euler = (0, 0, math.radians(62)); key(h, 'rotation_euler', [(1, (.10, -.05, 1.15)), (g-6, (-.10, .05, 1.15)), (g, (.0, -.05, 1.15)), (g+6, (.07, .05, 1.15)), (g+16, (-.05, -.03, 1.15)), (t.N, (.03, .02, 1.15))]); key(h, 'location', [(1, (-.78, 0, -2.38)), (g-5, (-.82, 0, -2.38)), (g, (-.62, 0, -2.38)), (g+5, (-.80, 0, -2.38)), (g+14, (-.72, 0, -2.38)), (t.N, (-.76, 0, -2.38))])
    A = gruppe(list(D['amp'].values())); key(A, 'rotation_euler', [(1, (0, 0, 0)), (g, (0, 0, 0)), (g+1, (0, .02, 0)), (g+3, (0, -.014, 0)), (g+5, (0, .008, 0)), (g+7, (0, 0, 0))])
    leuchten(rot(), [(1, .45), (g, .45), (g+3, 1.7), (g+14, .6)])
    S = gruppe(D['stopfenteile']); key(S, 'location', [(1, (0, 0, 0)), (z, (0, 0, 0))]+[(z+2*i, (.012*(-1)**i, 0, -.018*(i % 2))) for i in range(1, 8)])
    for x in (-.3, .3): p = pfeil((x, -.12, 2.3), (x, -.12, .5), .075, kopf=2.6); key(p, 'scale', [(1, (0, 0, 0)), (z-2, (0, 0, 0)), (z+4, (1, 1, 1)), (z+8, (1, 1, .85)), (z+12, (1, 1, 1.03))])
    kamera([(1, (3.6, -12.4, .4), (0, 0, -1.35)), (t.N, (-1.6, -11.0, -.5), (0, 0, -1.15))], 60)
def s4(t):          # macro: red liquid, the camera climbs to the bubble at the top
    studio(s=2.2, mitte=(0, 0, -1.4)); fl, l = t.wort('Flüssigkeit'), t.wort('Luftblase'); D = sprinkler(); b = D['amp']['blase']; x, y, z0 = b.location
    key(b, 'location', [(f, (.010*math.sin(f*.23), y, z0-.008+.008*math.sin(f*.31))) for f in range(1, t.N+1, 4)]); key(b, 'scale', [(1, (1, .95, 1.1)), (l-2, (1, .95, 1.1)), (l+3, (1.08, .95, 1.0)), (l+8, (.97, .95, 1.13)), (t.N, (1, .95, 1.1))])          # air is always at the top of the tube
    rg = np.random.RandomState(2); n = 26; X = np.stack([rg.uniform(-.16, .16, n), np.full(n, -.215), rg.uniform(0, 1.5, n)], 1); s = rg.uniform(.006, .014, n); v = rg.uniform(.006, .014, n)
    def fn(f): P = X.copy(); P[:, 2] = -2.3+(X[:, 2]+v*f*(1+.0*f)) % 1.5; P[:, 0] += .015*np.sin(f*.15+X[:, 2]*9); P[:, 1] = -np.sqrt(np.clip(.226**2-P[:, 0]**2, 0, 1)); return P, None, s*np.clip((-1.20-P[:, 2])/.08, 0, 1)*np.clip((P[:, 2]+2.26)/.04, 0, 1)          # beads only where the tube is straight
    schwarm(kugel(1, sub=2), n, fn, mat('perle', '#ff8a80', .2, leucht=.9))
    kamera([(1, (1.3, -3.6, -2.5), (0, 0, -2.05)), (fl+8, (.6, -3.9, -1.9), (0, 0, -1.75)), (t.N, (-.5, -3.1, -.9), (0, 0, -1.12))], 60, fstop=.28, scharf=(0, -.2, -1.4))
def s6(t):          # heat: the liquid swells, the bubble is squeezed away, then pressure on the glass
    k1, k2 = studio(s=2.2, mitte=(0, 0, -1.4), kante=1.6); k2.data.color = (1, .42, .12); dn, bl, v = t.wort('dehnt'), t.wort('Blase'), t.wort('verschwindet'); D = sprinkler(); b = D['amp']['blase']; x, y, z = b.location
    key(b, 'scale', [(1, (1, .95, 1.1)), (dn, (1, .95, 1.1)), (dn+5, (.86, .95, .92)), (bl, (.72, .95, .78)), (bl+4, (.78, .95, .74)), (v, (.52, .95, .55)), (v+8, (.0, .0, .0))]); key(b, 'location', [(1, (0, y, z)), (dn, (0, y, z)), (v, (0, y-.035, z+.055)), (v+8, (0, y-.06, z+.08))])
    leuchten(rot(), [(1, .45), (dn, .5), (v+6, .7), (t.N, .85)]); R = D['amp']['rot']; key(R, 'scale', [(1, (.97, .97, .985)), (dn, (.97, .97, .985)), (v+8, (1.02, 1.02, 1.0))])
    rg = np.random.RandomState(2); n = 40; X = np.stack([rg.uniform(-.17, .17, n), rg.uniform(0, 1.45, n)], 1); s = rg.uniform(.006, .014, n)
    def fn(f): q = .012*f+.0006*f*f; P = np.zeros((n, 3)); P[:, 2] = -2.28+(X[:, 1]+q*(.7+3*np.abs(X[:, 0]))) % 1.45; P[:, 0] = X[:, 0]+.02*np.sin(f*.3+X[:, 1]*9); P[:, 1] = -np.sqrt(np.clip(.232**2-P[:, 0]**2, 0, 1)); return P, None, s
    schwarm(kugel(1, sub=2), n, fn, mat('perle', '#ff9a80', .2, leucht=1.))
    _hitze(t, [(-.62, -.35, -3.3), (-.55, -.3, -2.4), (-.62, -.25, -1.4), (-.9, -.2, -.6)], .16); _hitze(t, [(.62, -.35, -3.4), (.68, -.3, -2.4), (.58, -.25, -1.5), (.95, -.2, -.6)], .16, 3)
    for q in (-1, 1): p = pfeil((q*.03, -.34, -1.62), (q*.40, -.34, -1.62), .030, kopf=2.6); key(p, 'scale', [(1, (0, 0, 0)), (v+7, (0, 0, 0)), (v+11, (1, 1, 1)), (v+14, (1, 1, .86)), (v+17, (1.1, 1.1, 1.1)), (v+20, (1.05, 1.05, .95))])
    kamera([(1, (.9, -3.5, -1.0), (0, 0, -1.25)), (t.N, (-.35, -3.0, -1.35), (0, 0, -1.40))], 60, fstop=.28, scharf=(0, -.2, -1.4))
def hitze_m():
    if 'hitze' in kern._M: return kern._M['hitze']
    m = bpy.data.materials.new('hitze'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); n = nt.nodes.new; L = nt.links.new; out = n('ShaderNodeOutputMaterial'); at = n('ShaderNodeAttribute'); at.attribute_name = 'h'; em = n('ShaderNodeEmission'); em.inputs[0].default_value = (*rgb('#ff7d1a'), 1); em.inputs[1].default_value = 1.35; tr = n('ShaderNodeBsdfTransparent'); mx = n('ShaderNodeMixShader'); L(at.outputs['Fac'], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); kern._M['hitze'] = m; return m
def _hitze(t, pfad, b=.1, seed=1, f0=-99, dauer=10, tempo=.35, n=70, stark=.95):
    """ribbon of hot air that flows along a path: soft edges, stripes running with the flow; its front starts at frame f0"""
    P = [Vector(p) for p in pfad]; Q = []
    for i in range(len(P)-1):
        a, q, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for u in np.linspace(0, 1, n//(len(P)-1), endpoint=False): Q.append(.5*((2*q)+(c-a)*u+(2*a-5*q+4*c-d)*u*u+(3*q-a-3*c+d)*u**3))
    Q = np.array([q[:] for q in Q]); K = len(Q); W = 9; o = kern._mesh('hitze', [(0, 0, 0)]*(K*W), [(j*W+i, j*W+i+1, (j+1)*W+i+1, (j+1)*W+i) for j in range(K-1) for i in range(W-1)], hitze_m()); at = o.data.attributes.new('h', 'FLOAT', 'POINT'); o.visible_shadow = False
    T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; blick = np.array([0, -1., .15]); S = np.cross(T, blick); S /= np.linalg.norm(S, axis=1)[:, None]+1e-6; u = np.linspace(-1, 1, W); s = np.linspace(0, 1, K)
    def neu(f):
        w = b*(.55+.6*s)[:, None]*u[None]; wob = b*.45*np.sin(s*11-f*tempo+seed); X = Q[:, None]+S[:, None]*(w+wob[:, None])[..., None]; front = 1.25*(f-f0)/dauer
        h = stark*(1-u[None]**2)**1.5*(.55+.45*np.sin(s*16-f*tempo*1.8+seed*2)[:, None]*np.cos(u*2.2+np.sin(s*7-f*.2)[:, None]))*np.clip(s/.12, 0, 1)[:, None]*np.clip((1-s)/.2, 0, 1)[:, None]*np.clip((front-s)/.2, 0, 1)[:, None]
        o.data.vertices.foreach_set('co', X.reshape(-1).astype('f4')); at_ = o.data.attributes['h']; at_.data.foreach_set('value', np.clip(h, 0, 1).reshape(-1).astype('f4')); o.data.update()
    jedesbild(neu); return o
def schrift(tx, h, m, loc=(0, 0, 0), tief=.02, fett=True):
    c = bpy.data.curves.new('txt', 'FONT'); c.body = tx; c.font = bpy.data.fonts.load(SCHRIFT); c.size = h; c.extrude = tief; c.bevel_depth = tief*.25; c.align_x = 'CENTER'; c.align_y = 'CENTER'; o = bpy.data.objects.new('txt', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o.rotation_euler = (pi/2, 0, 0); o.location = loc; return o
import glob
SCHRIFT = sorted(glob.glob(ROOT+'/assets/fonts/*old*.ttf')+glob.glob(ROOT+'/assets/fonts/*.ttf'))[0]
def thermometer(loc, fuellung):
    """glass thermometer on a white plate, scale 20..80; fuellung = [(frame, degrees)]"""
    x = Vector(loc); z = lambda g: -1.55+(g-20)*.055; T = [box((1.15, .12, 5.7), x+Vector((0, .12, .33)), mat('platte', '#fdfdfb', .4, lack=.4), .05, 'platte')]
    T += [dreh([(.0, -2.36), (.13, -2.33), (.24, -2.2), (.25, -2.05), (.17, -1.9), (.115, -1.8), (.115, 2.35), (.07, 2.45), (0, 2.47)], glas(), 64, 'tglas', x), dreh([(0, -2.32), (.12, -2.28), (.20, -2.17), (.205, -2.07), (.13, -1.93), (.07, -1.8), (.07, -1.55), (0, -1.55)], rot(), 48, 'tkugel', x)]
    s = dreh([(0, 0), (.07, 0), (.07, .97), (.04, 1), (0, 1)], rot(), 32, 'saeule', x+Vector((0, 0, -1.6))); key(s, 'scale', [(f, (1, 1, z(g)+1.6)) for f, g in fuellung], 'weich'); T.append(s); dk = mat('strich', '#27323c', .5)
    for g in range(20, 91, 5): l = .20 if g % 10 == 0 else .12; T.append(box((l, .02, .03), x+Vector((.19+l/2, .05, z(g))), dk, 0))
    r = mat('marke68', '#ff2318', .35, leucht=.25); T += [box((.30, .05, .055), x+Vector((-.29, .03, z(68))), r, .01), schrift('68°', .52, r, x+Vector((.04, .04, 2.66)), .006)]
    return T, z(68)
def s7(t):          # the thermometer reaches 68, the glass bursts
    studio(s=3.4, mitte=(0, 0, -1)); a, p = t.wort('achtundsechzig'), t.wort('platzt')+1; D = sprinkler(); A = D['amp']; T, _ = thermometer((-2.35, 0, -1.05), [(1, 44), (a+6, 65), (p-4, 68), (t.N, 68.5)]); A['blase'].hide_render = True
    leuchten(rot(), [(1, .7), (p-1, 1.5), (p+3, .55)])
    for q, f in ((A['glas'], p-7), (A['rot'], p)): key(q, 'hide_render', [(1, False), (f, True)], 'ruck')
    zi = [(1, (0, 0, 0)), (p-12, (0, 0, 0))]+[(p-12+i, (0, .010*(-1)**i, 0)) for i in range(1, 12)]+[(p, (0, 0, 0))]
    for q in ('glas', 'rot'): key(A[q], 'rotation_euler', zi, 'linear')
    splitter((0, 0, -2.46), p); spritzer((0, 0, -2.46), p)
    bl = bpy.data.lights.new('blitz', 'POINT'); bl.shadow_soft_size = .3; bo = bpy.data.objects.new('blitz', bl); bpy.context.scene.collection.objects.link(bo); bo.location = (0, -1.2, -1.4); key(bl, 'energy', [(1, 0), (p-1, 0), (p, 900), (p+3, 200), (p+7, 0)], 'linear')
    S = gruppe(D['stopfenteile']); key(S, 'location', [(1, (0, 0, 0)), (p, (0, 0, 0))]+[(p+i, (.01*(-1)**i, 0, -.006*i)) for i in range(1, t.N-p, 1)], 'linear')
    kamera([(1, (-.3, -15.6, -.7), (-.78, 0, -1.05)), (p-2, (-.6, -14.4, -.9), (-.78, 0, -1.10)), (p+3, (-.3, -11.4, -1.2), (-.10, 0, -1.25)), (t.N, (.5, -9.8, -1.5), (0, 0, -1.45))], 60)
def s8(t):          # plug tumbles out, the jet follows
    studio(s=3.4, mitte=(0, 0, -1.4)); fl, w = t.wort('fliegt'), t.wort('Wasser'); D = sprinkler(0., amp=False); S = gruppe(D['stopfenteile'], (0, 0, -.2)); f = fl
    key(S, 'location', [(1, (0, 0, -.2)), (f, (0, 0, -.2)), (f+3, (.05, -.15, -.75)), (f+8, (.25, -.8, -1.4)), (f+16, (.75, -2.0, -2.6)), (f+25, (1.7, -3.8, -5.4)), (f+33, (2.6, -5.6, -9.5))], 'linear'); key(S, 'rotation_euler', [(1, (0, 0, 0)), (f, (0, 0, 0)), (f+30, (9.5, 3.5, 2.))], 'linear')
    st = zyl(.6, 4.2, (0, 0, 2.4), wasser(), kante=.002); halbieren([st], .03, wasser_schnitt())
    b = kugel(.61, (0, .0, .28), wasser(), (1, 1, .2)); key(b, 'scale', [(1, (1, 1, .2)), (f, (1, 1, .2)), (w-6, (1, 1, .55)), (w-3, (.96, .96, .9)), (w, (.4, .4, .4))])
    strahl(w-4, 6, .4, -3.36); film(w+2); regen(1100, w+2, seed=3, gr=.06, lang=2.2)
    rg = np.random.RandomState(8); n = 40; a = rg.uniform(0, 2*pi, n); v = rg.uniform(.02, .07, n); f1 = rg.randint(f, w+8, n); s = rg.uniform(.03, .08, n)
    def fn(q): tau = np.clip(q-f1, 0, 99); P = np.stack([(.55+v*tau)*np.cos(a), (.55+v*tau)*np.sin(a), -.1-.02*tau-.009*tau**2], 1); return P, richt(np.stack([v*np.cos(a), v*np.sin(a), -.02-.018*tau], 1)), np.stack([s, s, s*1.7], 1)*(tau > 0)[:, None]
    schwarm(kugel(1, sub=2), n, fn, tropfen_m())
    kamera([(1, (2.6, -10.2, 1.4), (0, 0, -.35)), (f+4, (2.0, -10.6, .8), (.1, 0, -.9)), (w+8, (.6, -12.2, -.6), (0, 0, -1.7)), (t.N, (-.8, -13.2, -.8), (0, 0, -2.0))], 60)
def s9(t):          # the deflector turns the jet into rain
    studio('#1a86cf', '#86cdf2', s=4.5, mitte=(0, 0, -3)); tl, r = t.wort('Teller'), t.wort('Regen'); D = sprinkler(amp=False, stopfen=False); strahl(tl-8, 8, .3, -3.36); film(tl, wachs=8); regen(3200, tl+2, seed=4, leben=30, gr=.068, streu=.55, lang=2.4)
    kamera([(1, (1.5, -8.0, .8), (0, 0, -2.75)), (tl+2, (1.2, -8.2, -.6), (0, 0, -3.0)), (r, (.6, -13, -3.0), (0, 0, -3.3)), (t.N, (-.4, -18.5, -5.0), (0, 0, -4.0))], 60)
# ----------------------------------------------------------------- the doll's house hotel (1 = 10 cm)
RB, RH, RT = 3.0, 2.95, 2.5
def _mini(loc, ganz=True):
    D = _MINI.get('q')
    if D is None:
        m = messing(); T = [zyl(1.25, 1.2, (0, 0, .7), m, n=24), dreh([(1.0, 0), (2.6, .28), (3.0, .6), (1, .6)], mat('rosette', '#f2f4f5', .3), 24), teller(m, z=-3.5)]+[leiste([(q*x, z) for x, z in ((1.0, .16), (1.24, -.55), (1.22, -1.2), (.74, -2.55), (.2, -3.2))], .6, .4, m) for q in (-1, 1)]+[zyl(.4, .9, (0, 0, -3.1), m, n=24)]; D = _MINI['q'] = [mesh(o) for o in T]; _MINI['a'] = [mesh(zyl(.42, 2.2, (0, 0, -1.4), rot(), kante=.2, n=24))]
        for o in D+_MINI['a']: o.hide_render = True
    out = []
    for o in D+(_MINI['a'] if ganz else []):
        c = bpy.data.objects.new('mini', o.data); bpy.context.scene.collection.objects.link(c); c.matrix_world = Matrix.Translation(loc) @ Matrix.Scale(.125, 4) @ o.matrix_world; out.append(c)
    return out
_MINI = {}
def _korb(loc, s=1., papier=True, seed=1):
    """wire basket with crumpled paper, height 2.8, top radius 1.25 (dm) times s"""
    x = Vector(loc); dr = mat('korb', '#4a5560', .35, 1.); c = bpy.data.curves.new('korb', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .022*s; c.bevel_resolution = 1; ra = lambda z: .92+.33*z/2.8
    for k in range(26):
        for q in (-1, 1): sp = c.splines.new('POLY'); sp.points.add(12); [setattr(pt, 'co', (ra(z)*s*math.cos(a), ra(z)*s*math.sin(a), z*s, 1)) for pt, z, a in ((sp.points[i], 2.8*i/12, 2*pi*k/26+q*.75*i/12) for i in range(13))]
    o = bpy.data.objects.new('korb', c); bpy.context.scene.collection.objects.link(o); c.materials.append(dr); o.location = x
    for z, r in ((0.03, .055), (2.8, .075)): kr = schlauch([(ra(z)*s*math.cos(a), ra(z)*s*math.sin(a), z*s) for a in np.linspace(0, 2*pi, 16, endpoint=False)], r*s, dr, zyklisch=True); kr.location = x
    b = zyl(.9*s, .06*s, x+Vector((0, 0, .03*s)), dr, n=40)
    if papier:
        rg = random.Random(seed)
        for i in range(15):
            r = rg.uniform(.34, .48)*s; a = i*2.4; q = (0 if i % 5 == 0 else .55)*s; h = .45+.42*(i//3); k = kugel(r, x+Vector((q*math.cos(a), q*math.sin(a), h*s)), mat('knuell', '#fbf8ef', .85, leucht=.05), sub=3)
            for v in k.data.vertices: d = v.co.normalized(); v.co *= 1+.34*(noise.noise(d*2.6+Vector((i*7, 0, 0))))+.2*noise.noise(d*6+Vector((0, i*5, 0)))
            k.data.polygons.foreach_set('use_smooth', [False]*len(k.data.polygons)); k.rotation_euler = (i, i*2, 0)
def haus(flammen, spruehen):
    """three floors with three rooms each, open at the front; returns the sprinkler positions"""
    B = 3*RB; H = 3*RH; wd = mat('putz', '#fdf6e8', .8, relief=.1, korn=3); farb = ['#f7b9a4', '#a9dcc8', '#ffd98a', '#b9c8f5', '#ffc7d6', '#bfe5f7', '#ffe0b0', '#c9e8b0', '#e3c6f2']; P = []
    for k in range(4): x = -B/2+k*RB; box((.16, RT, H+.16), (x, 0, H/2), wd, .03)
    for k in range(4): box((B+.40, RT+.14, .18), (0, 0, k*RH), wd, .035)
    box((B+.7, RT+.3, .22), (0, 0, H+.17), mat('sims', '#e2553f', .5), .05); box((B+.16, .12, H), (0, RT/2, H/2), wd, .02)
    for j in range(3):
        for i in range(3):
            k = j*3+i; x = -RB+i*RB; z = j*RH+.09; box((RB-.17, .03, RH-.2), (x, RT/2-.08, z+RH/2-.09), mat(f'tapete{k}', farb[k], .8), 0); box((RB-.17, RT-.1, .04), (x, 0, z+.02), mat('parkett', '#b9793f', .4, relief=.1, korn=6, fleck=.4), 0); box((RB-.17, .05, .16), (x, RT/2-.11, z+.1), wd, .01)
            mitte = k == 4; q = -1 if (i+j) % 2 else 1; bx = x+(.62 if mitte else .55*q); decke_ = mat(f'decke{k}', ['#2f6fd0', '#e2553f', '#2d9c7d', '#7a4fc0', '#d8432f', '#2f6fd0', '#1f9aa8', '#e0862a', '#2f6fd0'][k], .85, relief=.3, korn=5)
            box((1.15, 1.75, .34), (bx, .25, z+.32), mat('bettholz', '#8a5630', .5), .05); box((1.07, 1.65, .30), (bx, .23, z+.60), mat('laken', '#ffffff', .8), .12); box((1.13, 1.12, .34), (bx, -.06, z+.61), decke_, .14); box((.78, .40, .22), (bx, .78, z+.80), mat('kissen', '#ffffff', .8), .10); box((1.25, .10, 1.15), (bx, 1.10, z+.62), mat('bettholz'), .05)
            if not mitte: box((.38, .38, .48), (bx-.95*q, .85, z+.26), mat('bettholz'), .03); zyl(.03, .32, (bx-.95*q, .85, z+.65), messing()); dreh([(.22, .75), (.13, 1.08), (.12, 1.08), (.21, .75)], mat('schirm', '#fff0c4', .6, leucht=.9), 32, loc=(bx-.95*q, .85, z))
            box((.62, .05, .46), (bx-(.95*q if not mitte else 1.3), RT/2-.10, z+1.75), mat('rahmen', '#fdfdfb', .5), .02); box((.50, .03, .34), (bx-(.95*q if not mitte else 1.3), RT/2-.14, z+1.75), decke_, .0)
            y = -.35; S = (x if not mitte else x-.10, y, z+RH-.30); P.append(S); _mini(S, not spruehen[k])
    # ground, door steps, sign
    box((B+3.2, RT+4.4, .3), (0, -.9, -.24), mat('rasen', '#7cc65a', .9, relief=.5, korn=7, fleck=.35), .12); box((B+.6, 1.2, .10), (0, -RT/2-.62, -.04), mat('gehweg', '#dcd8cf', .8, relief=.2, korn=6), .03)
    rt = mat('neon', '#ff3b2a', .35, leucht=.55)
    for i, c in enumerate('HOTEL'): schrift(c, 1.45, rt, ((i-2)*1.22, -.35, H+1.02), .10)
    for x in (-2.6, 0, 2.6): zyl(.045, .6, (x, -.2, H+.5), mat('stange', '#5b6670', .4, 1.))
    box((6.9, .10, .10), (0, -.2, H+.40), mat('stange'), .02)
    _korb((-1.0, -.72, 4*0+RH+.13), .36); 
    if flammen: feuer((-1.0, -.72, RH+.13+.85), 1.15, .36, 9, flammen, licht=60)
    return P
def nass(z0fn, x0, x1, y0, y1, m=None, hz=.05, n=40):
    """moving water surface over a rectangle, height z0fn(frame) (hidden when None)"""
    X = np.linspace(x0, x1, n); Y = np.linspace(y0, y1, n//2); xx, yy = np.meshgrid(X, Y); o = kern._mesh('nass', [(0, 0, 0)]*(n*(n//2)), [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(n//2-1) for i in range(n-1)], m or strahl_m())
    def neu(f):
        z = z0fn(f); o.hide_render = z is None
        if z is not None: zz = z+hz*(np.sin(xx*4+f*.7)*np.cos(yy*3-f*.5)+.5*np.sin(xx*9-f*1.1+yy*5)); o.data.vertices.foreach_set('co', np.stack([xx, yy, zz], 2).reshape(-1).astype('f4')); o.data.update()
    jedesbild(neu); return o
def schwall(f0, x0, x1, z0, y0=-RT/2, dauer=9, tief=.09, weit=1.5):
    """water that spills over the front edge of a floor and runs over the ground"""
    K = 34; N = 60; xx = np.linspace(x0, x1, N); o = kern._mesh('schwall', [(0, 0, 0)]*(K*N), [(j*N+i, j*N+i+1, (j+1)*N+i+1, (j+1)*N+i) for j in range(K-1) for i in range(N-1)], strahl_m()); fall = z0-tief; xm = (x0+x1)/2; rand = 1. if x1-x0 < 4 else .0
    def neu(f):
        w = max(.001, min(1, (f-f0)/dauer))**.8; rnd = 1+.16*np.sin(xx*2.3+1)+.10*np.sin(xx*5.1+f*.4); L_ = (fall*1.15+weit)*w*rnd; s = np.linspace(0, 1, K)[:, None]*L_[None]; hinaus = .34*np.clip(s/(fall*1.15), 0, 1)**.55; y = y0-hinaus-np.clip(s-fall*1.15, 0, None); z = np.where(s < fall*1.15, z0-fall*(s/(fall*1.15))**1.7, tief)+.045*np.sin(xx[None]*7+s*5-f*1.1)+.03*np.sin(xx[None]*15-s*8+f*1.5); e = np.clip((L_[None]-s)/.18, 0, 1); z = np.where(s > fall*1.15, .02+(z-.02)*np.sqrt(e), z)
        o.data.vertices.foreach_set('co', np.stack([xm+(xx[None]-xm)*(1+rand*(.16*np.sin(s*6-f*.8)+.10*np.sin(s*13-f*1.3+1)-.30*np.clip(s/(fall*1.15), 0, 1))), y, z], 2).reshape(-1).astype('f4')); o.data.update(); o.hide_render = f < f0
    jedesbild(neu); return o
def _hauslicht():
    _MINI.clear(); studio(s=8, mitte=(0, 0, 4.4), key=.8); from common import area
    a = area(Vector((0, -13, 6)), Vector((0, 0, 4.4)), 6, 900, (1, .97, .92), 'front'); a.visible_camera = False
def s10(t):         # film version: every sprinkler in the hotel goes off
    _hauslicht(); d, h = t.wort('duscht'), t.wort('Hotel'); P = haus(lambda f: 1.-.45*rampe(f, d+4, t.N), [True]*9)
    regen(2600, d, z=0, R=.17, v=.085, g=.0105, leben=22, gr=.021, grenze=(1.36, -.90), zentren=[(x, y, z-.46) for x, y, z in P], boden=-2.05, streu=.7, lang=3.0, seed=6)
    for j in range(3): nass(lambda f, j=j: None if f < d+5 else j*RH+.14+.30*rampe(f, d+5, h+4), -1.5*RB+.09, 1.5*RB-.09, -RT/2-.02, RT/2-.12, hz=.035, n=60)
    schwall(h-3, -1.5*RB, 1.5*RB, .40); schwall(h+1, -.9*RB, -.55*RB, RH+.42, dauer=14, tief=.05, weit=.1); schwall(h-1, .75*RB, 1.2*RB, 2*RH+.42, dauer=16, tief=.05, weit=.1)
    kamera([(1, (.5, -13.5, 4.6), (-.2, 0, 4.35)), (d+2, (.6, -17, 4.8), (0, 0, 4.4)), (d+13, (1.6, -31, 5.6), (0, 0, 4.15)), (t.N, (.9, -32.5, 5.6), (0, 0, 4.05))], 60)
def s11(t):         # reality: only the one above the fire
    _hauslicht(); e, f_ = t.wort('eine'), t.wort('Feuer'); sp = t.wort('sprüht')+2; P = haus(lambda f: 1.-.72*rampe(f, sp+8, f_)-.28*rampe(f, f_, f_+11), [k == 4 for k in range(9)])
    regen(900, sp, z=0, R=.17, v=.080, g=.0105, leben=22, gr=.021, grenze=(1.36, -.90), zentren=[(P[4][0], P[4][1], P[4][2]-.46)], boden=-2.05, streu=.75, lang=3.0, seed=6)
    nass(lambda f: None if f < sp+14 else RH+.12+.05*rampe(f, sp+14, t.N), -.5*RB+.09, .5*RB-.09, -RT/2, RT/2-.12, hz=.015); dampf((-1.0, -.75, RH+.9), f_-6, t.N)
    kamera([(1, (-.9, -32, 5.6), (0, 0, 4.1)), (sp, (-.5, -29, 5.4), (0, 0, 4.15)), (f_+2, (.1, -13.0, 4.7), (-.15, 0, 4.25)), (t.N, (.2, -11.4, 4.6), (-.2, 0, 4.2))], 60)
def dampf(loc, f0, f1, n=26, gr=.16, hoch=.055, seed=2):
    """soft white puffs of steam"""
    rg = np.random.RandomState(seed); ph = rg.uniform(0, 1, n); a = rg.uniform(0, 2*pi, n); s = gr*rg.uniform(.6, 1.3, n); leb = 26; m = klar('dampf', '#ffffff', .30, '#ffffff', glanz=0, rand=0, leucht=.6)
    nt = m.node_tree; k = nt.nodes['koerper']; lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .34; mr.inputs['To Max'].default_value = 0.; nt.links.new(lw.outputs['Facing'], mr.inputs['Value']); nt.links.new(mr.outputs[0], k.inputs[0])
    def fn(f): zy = np.floor((f-f0)/leb-ph*.8); u = (f-f0)/leb-ph*.8-zy; ok = (f >= f0) & (zy >= 0); r = gr*(.5+1.6*u); P = np.stack([r*np.cos(a+u*2), r*np.sin(a+u*2), hoch*leb*u], 1)+np.array(loc); return P, None, s*ok*(.5+1.7*u)*np.clip((1-u)*4, 0, 1)
    o = schwarm(kugel(1, sub=3), n, fn, m, 'dampf'); o.visible_shadow = False; return o
# ----------------------------------------------------------------- the hotel room (metres)
HD = 2.16; SPR = Vector((0, 0, HD)); SK = .024                  # ceiling height, sprinkler position, sprinkler scale
AUF = Vector((-.66, .0, -2.42))                                   # where the hook rests on the frame arm (sprinkler units)
def _raum(lampe=True):
    """ceiling, back wall with panelling, headboard, lamp, picture: simple and bright"""
    from common import hdri, area
    w = hdri('monochrome_studio_02_1k.hdr', .45, 30); wa = mat('wand', '#8fc7d6', .85, relief=.05, korn=20); ws = mat('weiss', '#fbfaf6', .55)
    box((7, 6.4, .1), (0, -.7, HD+.05), mat('zimmerdecke', '#fdfcf8', .9), 0); box((7, .1, 3), (0, 1.75, HD-1.5), wa, 0); box((7, .06, .12), (0, 1.68, HD-.06), ws, .02); box((7, .03, .05), (0, 1.69, HD-.16), ws, .01); box((.1, 6, 3), (-2.3, 0, HD-1.5), wa, 0)
    ho = mat('kopfteil', '#8c5a34', .5, relief=.2, korn=8, fleck=.4); box((1.9, .09, 1.0), (.95, 1.62, .72), ho, .03)
    for i in range(5): box((.34, .06, .74), (.27+i*.36, 1.58, .74), mat('polster', '#d9674a', .85, relief=.2, korn=60), .05)
    box((1.8, 2., .5), (.95, .6, .28), mat('bettdecke', '#fbfbf9', .85, relief=.2, korn=3), .12); 
    if lampe: box((.46, .40, .52), (-.42, 1.45, .26), ho, .02); zyl(.022, .34, (-.42, 1.45, .69), messing()); dreh([(.16, .82), (.10, 1.08), (.095, 1.08), (.155, .82)], mat('schirm', '#ffe9bd', .6, leucht=1.2), 48, loc=(-.42, 1.45, 0))
    else: box((7, .05, .16), (0, 1.69, .08), ws, .012); [box((.62, .03, .62), (-1.75+.78*i, 1.70, .52), wa, .02) for i in range(3)]; box((7, .04, .05), (0, 1.69, .92), ws, .012)
    box((.60, .035, .44), (.85, 1.68, 1.62), mat('rahmen', '#5a3b24', .4), .01); box((.50, .02, .34), (.85, 1.655, 1.62), mat('bild', '#f5b545', .7), 0); kugel(.075, (.76, 1.645, 1.64), mat('sonne', '#e2553f', .7), (1, .1, 1)); kugel(.2, (.95, 1.645, 1.47), mat('huegel', '#2d7f8c', .7), (1, .05, .3))
    box((7, 6.4, .1), (0, -.7, -.05), mat('teppich', '#c9b79c', .95, relief=.4, korn=60), 0)
    a = area(Vector((-2.0, -1.5, 1.75)), Vector((0, 0, 1.75)), 1.1, 40, (1, .96, .90), 'fenster'); b = area(Vector((1.7, -1.2, .7)), Vector((0, 0, 2.0)), 1.2, 6, (.92, .96, 1), 'fuell'); c = area(Vector((.6, 1.1, 2.0)), Vector((0, 0, 1.9)), .6, 8, (1, .9, .75), 'kante'); d = area(Vector((0, -.6, .15)), Vector((0, .3, 3)), 2.4, 15, (1, .97, .93), 'decke')
    for q in (a, b, c, d): q.visible_camera = False
def hemd_m(nass_=False):
    n = 'hemd_nass' if nass_ else 'hemd'
    if n in kern._M: return kern._M[n]
    m = mat(n, '#3b78bd' if nass_ else '#6fb0ea', .42 if nass_ else .85, lack=.12 if nass_ else 0.); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); N_ = nt.nodes.new; L = nt.links.new
    tc = N_('ShaderNodeAttribute'); tc.attribute_name = 'bahn'; a = N_('ShaderNodeMath'); a.operation = 'PINGPONG'; a.inputs[1].default_value = .0055; r = N_('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .0009; r.inputs['From Max'].default_value = .0014; mx = N_('ShaderNodeMix'); mx.data_type = 'RGBA'; c = [q for q in mx.inputs if q.type == 'RGBA']; c[0].default_value = (*rgb('#9cc4ea' if nass_ else '#f4f9ff'), 1); c[1].default_value = (*rgb('#3b78bd' if nass_ else '#6fb0ea'), 1)   # fine white stripes
    L(tc.outputs['Fac'], a.inputs[0]); L(a.outputs[0], r.inputs['Value']); L(r.outputs[0], mx.inputs[0]); L(next(q for q in mx.outputs if q.type == 'RGBA'), p.inputs['Base Color'])
    if not nass_: p.inputs['Sheen Weight'].default_value = .25
    return m
def bahn(o, werte):
    """cloth coordinate across the stripes, one value per vertex (metres)"""
    a = o.data.attributes.new('bahn', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.asarray(werte, 'f4')); return o
def hemd(nass_=False):
    """long-sleeved shirt with collar, placket and buttons on a wooden hanger; origin = the point of the hook that rests on the sprinkler. returns (group, [cloth objects])"""
    k = SK; H = haken(lang=2.35); H.scale = (k,)*3; T = [H]; zb = -(1.85+(1.85+.17)*2.35)*k; m = hemd_m(nass_); hz = mat('buegel', '#a8662f', .38, relief=.12, korn=22, fleck=.4, lack=.4)
    sch = lambda x: zb-.012-.40*abs(x)-.55*max(0, abs(x)-.05)**2                # shoulder line of the hanger
    bg = leiste([(x, sch(x)-.012) for x in np.linspace(-.205, .205, 15)], .030, .022, hz, 'buegel', .7); hu = dreh([(0, zb-.004), (.009, zb-.004), (.010, zb+.004), (.006, zb+.012), (0, zb+.012)], messing(), 32, 'huelse'); T += [bg, hu]
    N, K = 220, 90; A = np.linspace(0, 2*pi, N, endpoint=False); L = .78; eng = 1. if not nass_ else .86; rg = np.random.RandomState(3); ph = rg.uniform(0, 6, 12)
    def koerper(a, v):
        c, s = np.cos(a), np.sin(a); w = .212+.036*np.clip(v/.16, 0, 1)-.010*np.sin(v*pi)+.012*v; w = w*(eng+(1-eng)*np.clip(1-v*5, 0, 1)); x = w*np.sign(c)*np.abs(c)**.75; d = .019+(.058 if not nass_ else .036)*np.clip(v/.30, 0, 1)**.8; y = d*np.sign(s)*np.abs(s)**.8
        z0 = zb-.004-.40*np.sqrt(x*x+.0004)-.55*np.clip(np.abs(x)-.05, 0, None)**2; hals = np.clip(1-(x/.070)**2, 0, 1)**.5; z0 = z0-hals*np.where(s < 0, .072, .012)*np.clip(1-v*1.0, 0, 1); z = z0+(zb-L-z0)*v
        f = np.clip(v*2.4, 0, 1); st = 1.35 if nass_ else 1.; fa = .0165*st*f*np.sin(x*34+ph[0]+2.2*np.sin(v*3+ph[1]))+.008*st*f*np.sin(x*63+ph[2]+v*4)+.012*st*np.exp(-((np.abs(x)-.19+.10*v)/.05)**2)*np.sin(v*26+np.sign(x)*2+np.abs(x)*30)*np.clip(v*6, 0, 1)*np.clip(1.4-v*2.2, 0, 1)+.004*np.sin(v*31+x*22+ph[4])*np.clip(v*3, 0, 1)
        lei = np.exp(-(x/.022)**4)*(s < 0)                       # placket stays calmer
        y = y+np.sign(s)*fa*(1-.7*lei)+.010*v*np.sin(x*9+ph[5]); return x, y, z
    P = [[tuple(map(float, koerper(np.float64(a), np.float64(v)))) for a in A] for v in np.linspace(0, 1, K)]; hf = lambda x: min(1, max(0, (abs(x)-.058)/.02)); P = [[(x*(1-.004*hf(x)), y*(1-.96*hf(x)), z+.007*hf(x)) for x, y, z in P[0]]]+P
    ko = kern._mesh('hemdkoerper', [q for r in P for q in r], [(j*N+i, j*N+(i+1) % N, (j+1)*N+(i+1) % N, (j+1)*N+i) for j in range(K) for i in range(N)], m); rf = [(x, y) for x, y, z in P[30]]; bl = np.cumsum([0]+[math.dist(a, b) for a, b in zip(rf, rf[1:])]); bahn(ko, np.tile(bl, K+1)); T.append(ko); ST = [ko]
    # placket and buttons follow the front surface
    def vorn(x, v): a = -pi/2+math.asin(max(-1, min(1, x/.25)))*.9; lo, hi = -pi/2-1.2, -pi/2+1.2
    def front(x, v):
        lo, hi = -pi+.05, -.05
        for _ in range(26):
            mi = (lo+hi)/2
            if koerper(np.float64(mi), np.float64(v))[0] < x: lo = mi
            else: hi = mi
        return Vector(tuple(map(float, koerper(np.float64(mi), np.float64(v)))))
    pl = flaeche(lambda u, v: tuple(front(-.017+.034*u, .0+.985*v)+Vector((0, -.0035-.0012*math.sin(u*pi), 0))), 7, 70, m, 'leiste'); bahn(pl, [.0055+.034*i/6 for _ in range(70) for i in range(7)]); T.append(pl); ST.append(pl); kn = mat('knopf', '#fdfdfb', .25, lack=.6)
    for v in (.02, .17, .32, .47, .62, .77): q = front(0, v); b = dreh([(0, 0), (.0062, 0), (.0068, .0010), (.0062, .0022), (.0048, .0016), (0, .0016)], kn, 28, 'knopf', q+Vector((0, -.0085, 0)), 'z'); b.rotation_euler = (pi/2, 0, 0); T.append(b)
    # chest pocket
    ta = flaeche(lambda u, v: tuple(front(.055+.085*u, .235+(.135+.018*(1-abs(2*u-1)))*v)+Vector((0, -.0030, 0))), 14, 14, m, 'tasche'); bahn(ta, [.085*i/13 for _ in range(14) for i in range(14)]); T.append(ta); ST.append(ta)
    # collar: stand and turned-down leaf, open at the front
    def rand(q):          # q -1..1 runs from the left front over the back to the right front
        w = pi*(.5+q*.965); x = .062*math.sin(q*pi*.965)*1.05; y = .020*math.cos(q*pi*.965)*1.; tief = .5-.5*math.cos(q*pi*.965); return Vector((x, y-.006*tief, zb-.004-.40*math.sqrt(x*x+.0004)-.012-.060*tief**2.2))
    kr = [];
    for q in np.linspace(-1, 1, 61):
        c = rand(q); aus = Vector((math.sin(q*pi*.965), math.cos(q*pi*.965)*.8, 0)).normalized(); vo = max(0, abs(q)-.55)/.45; h = .030-.010*vo; b_ = .040+.030*vo**1.5; kr.append([c-Vector((0, 0, .006)), c+aus*.002+Vector((0, 0, h*.55)), c+aus*.003+Vector((0, 0, h)), c+aus*.0075+Vector((0, 0, h+.0025)), c+aus*.0125+Vector((0, 0, h-.004)), c+aus*(.016+.004*vo)+Vector((0, -.003*vo, h-b_*.55)), c+aus*(.019+.010*vo)+Vector((-math.copysign(.004, q)*vo, -.006*vo, h-b_))])
    ko2 = kern._mesh('kragen', [p for r in kr for p in r], [(i*7+j, i*7+j+1, (i+1)*7+j+1, (i+1)*7+j) for i in range(60) for j in range(6)], m); bahn(ko2, [i*.0045 for i in range(61) for j in range(7)]); T.append(ko2); ST.append(ko2)
    # sleeves with cuffs
    zs = lambda x: zb-.004-.40*x
    for q in (-1, 1):
        W = [Vector(p) for p in ((.150, 0, zs(.15)-.062), (.196, 0, zs(.196)-.070), (.232, .002, zs(.232)-.118), (.247, .006, zb-.32), (.252, .0, zb-.50), (.262, -.012, zb-.74))]; Wq = []
        for i in range(len(W)-1):
            a_, b_, c_, d_ = W[max(0, i-1)], W[i], W[i+1], W[min(len(W)-1, i+2)]
            for u in np.linspace(0, 1, 16, endpoint=False): Wq.append(.5*((2*b_)+(c_-a_)*u+(2*a_-5*b_+4*c_-d_)*u*u+(3*b_-a_-3*c_+d_)*u**3))
        Wq.append(W[-1]); LL = np.cumsum([0]+[(b_-a_).length for a_, b_ in zip(Wq, Wq[1:])]); LL /= LL[-1]
        def arm(u, v, q=q, mehr=0.):
            i = min(len(Wq)-2, max(0, int(np.searchsorted(LL, v, 'right')-1))); c = Wq[i].lerp(Wq[i+1], (v-LL[i])/(LL[i+1]-LL[i]+1e-9)); T_ = (Wq[min(len(Wq)-1, i+3)]-Wq[max(0, i-3)]).normalized(); N_ = Vector((-T_.z, 0, T_.x)); a = 2*pi*u
            r = (.060+.012*min(1, v*5)-.024*v)*(1 if not nass_ else .84); fl = .46+.10*math.sin(v*6+q); knit = .11*math.sin(v*40+3*math.cos(a)+q)*math.exp(-((v-.40)/.11)**2)+.07*math.sin(v*55+2*math.cos(a+1))*math.exp(-((v-.80)/.07)**2)+.06*math.sin(5*a+v*9+q*2)+.03*math.sin(9*a-v*13)
            if v > .90: knit *= max(0, 1-(v-.90)/.02); r = .044+.004*(v-.9)
            e = c+N_*((r+mehr)*(1+knit)*math.cos(a))+Vector((0, 1, 0))*((r*fl+mehr)*(1+1.5*knit)*math.sin(a)); return (q*e.x, e.y, e.z)
        ar = flaeche(arm, 64, 96, m, 'aermel', True); bahn(ar, [.011*32*i/64 for _ in range(96) for i in range(64)]); T.append(ar); ST.append(ar)
        man = flaeche(lambda u, v, q=q: arm(u, .905+.095*v, q, .003), 48, 8, m, 'manschette', True); bahn(man, [.05*j/7 for j in range(8) for i in range(48)]); T.append(man); ST.append(man)
    for o in ST:
        so = o.modifiers.new('dicke', 'SOLIDIFY'); so.thickness = .0016; so.offset = 1
        o.shape_key_add(name='Basis'); 
        for nm, fn in (('schwung', lambda c, t_: Vector((.10*t_*t_, 0, .012*t_*t_))), ('drall', lambda c, t_: Vector((-c.y*.0, .09*t_*t_*(1 if c.x > 0 else -1)*min(1, abs(c.x)/.2), 0)))):
            sk = o.shape_key_add(name=nm); sk.slider_min = -1.5; sk.slider_max = 1.5
            for i, v in enumerate(o.data.vertices): t_ = max(0, zb-v.co.z)/L; sk.data[i].co = v.co+fn(v.co, t_)
    return gruppe(T, name='hemd'), ST
def schwung(ST, paare, name='schwung'):
    for o in ST: b = o.data.shape_keys.key_blocks[name]; [(setattr(b, 'value', v), b.keyframe_insert('value', frame=f)) for f, v in paare]
def _spr(**k):
    D = sprinkler_raum(SPR, SK, **k); D['g'].rotation_euler = (0, 0, math.radians(-14)); bpy.context.view_layer.update(); D['ruhe'] = Matrix.Rotation(math.radians(-14), 4, 'Z') @ (AUF*SK)+D['g'].location; return D
def _greif(at, **k): from _poses import _h; return {**dict(space='sh', at=at, dir=(-.25, -.35, 1), palm=(-.75, -.55, .1), pole=(.8, -.35, -.7)), **_h((62, 66, 70, 74), (16, 20, 26), 30, (.8, 1.2, .75)), **k}
GIER = math.radians(-52)
def s1(t):          # Jonas hangs his shirt on the sprinkler
    import motion as Mo; from actors import eyes
    _raum(); D = _spr(); h_, sp = t.wort('hängst'), t.wort('Sprinkler'); G, ST = hemd(); z = D['ruhe']; w = GIER; a = h_-1; g0 = math.radians(-14)
    key(G, 'location', [(1, z+Vector((-.05, -.05, -.004))), (a, z+Vector((-.045, -.03, .022))), (a+5, z+Vector((.0, 0, .014))), (a+8, z), (t.N, z)]); key(G, 'rotation_euler', [(1, (.05, -.06, w)), (a+5, (-.02, .04, w)), (sp-2, (0, 0, w)), (sp+4, (.0, .07, w+.06)), (sp+12, (0, -.05, w-.04)), (sp+20, (0, .03, w)), (t.N, (0, -.01, w))])
    schwung(ST, [(1, -.3), (a+4, .5), (a+12, -.4), (sp, .1), (sp+7, .8), (sp+15, -.6), (sp+24, .4), (t.N, -.1)]); key(D['g'], 'rotation_euler', [(1, (0, 0, g0)), (sp-1, (0, 0, g0)), (sp+2, (.0, .07, g0)), (sp+5, (0, -.04, g0)), (sp+8, (0, 0, g0))])
    kamera([(1, (.22, -2.05, 1.66), (-.085, 0, 1.735)), (sp, (.14, -1.78, 1.74), (-.08, 0, 1.80)), (t.N, (.08, -1.50, 1.82), (-.065, 0, 1.880))], 60, fstop=3.2, scharf=(0, -.05, 2.0))
    if os.environ.get('OHNE'): return
    h = _jonas(t); Mo.set_pose(h, 'steht', 0, arm_L=_greif((.02, -.20, .415))); Mo.set_pose(h, 'steht', a, 7, arm_L=_greif((.055, -.16, .44))); Mo.set_pose(h, 'steht', sp-6, 12, arm_L=_greif((.13, -.07, .20), dir=(.0, -.3, 1))); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'strahlt', sp-3); Mo.look(h, tuple(z), 0); _aermel_weg()
def _aermel_weg():
    """the left lower jacket sleeve is always behind the shirt; without it nothing can poke through the cloth"""
    import bmesh
    for nm in ('jonas_coat', 'jonas_top'):
        o = bpy.data.objects[nm]; gs = {g.index for g in o.vertex_groups if g.name in ('lowerarm01.L', 'lowerarm02.L')}; bm = bmesh.new(); bm.from_mesh(o.data); d = bm.verts.layers.deform.active
        weg = [v for v in bm.verts if sum(v[d].get(g, 0) for g in gs) > .45]; bmesh.ops.delete(bm, geom=weg, context='VERTS'); bm.to_mesh(o.data); bm.free()
def _jonas(t):
    import motion as Mo; from actors import eyes
    h = mensch('jonas', 'drinnen', loc=(-.27, .12), dreh=16); Mo.idle(h, 0, t.N, seed=2); gesichtslicht(eyes(h), .55); print('Augen', eyes(h)); return h
def s5(t):          # the waste basket burns, hot air climbs to the ceiling and flows around the sprinkler
    _raum(False); from common import area; q = area(Vector((-1.4, -1.6, 1.5)), Vector((-.36, .3, .3)), .9, 26, (1, .97, .92), 'korblicht'); q.visible_camera = False; D = _spr(); br, hi, st = t.wort('brennt'), t.wort('Hitze'), t.wort('steigt'); G, ST = hemd(); G.location = D['ruhe']; G.rotation_euler = (0, 0, GIER+.25); x = Vector((-.36, -.12, 0))
    schwung(ST, [(1, 0), (st, .1), (st+10, .45), (t.N, .25)]); _korb(x, .1); feuer(x+Vector((0, 0, .235)), .42, .105, 13, lambda f: .16+.84*rampe(f, br-3, br+6), licht=9)
    for q, y, sd in ((-.075, .10, 1), (-.03, -.10, 2.5), (.02, .12, 4), (.06, -.05, 5.2), (.10, .14, 7)): _hitze(t, [x+Vector((q, 0, .50)), x+Vector((q*1.5, y*.4, 1.0)), x+Vector((q+.03, y*.6, 1.5)), x+Vector((q+.11, y, 1.92)), Vector((-.13+q*.3, abs(y)+.06, HD-.06-abs(q)*.3)), Vector((.12, abs(y)*1.4+.06, HD-.04-abs(q)*.4)), Vector((.46, abs(y)*1.6+.06, HD-.03-abs(q)*.5))], .042, sd, hi-4+abs(q)*30, st+5-hi, .55, 90, .62)
    rg = np.random.RandomState(3); n = 46; ph = rg.uniform(0, 1, n); r = rg.uniform(.01, .11, n); a = rg.uniform(0, 6.3, n)
    def fn(f): zy = f/30-ph; u = zy-np.floor(zy); P = np.stack([x.x+r*np.cos(a+u*4)*(1+u), x.y+r*np.sin(a+u*4), .45+1.3*u**1.2], 1); return P, None, .0035*(zy > 0)*(f > br)*np.clip((1-u)*3, 0, 1)
    schwarm(kugel(1, sub=1), n, fn, mat('funke', '#ff8a1f', leucht=4.))
    kamera([(1, (-.16, -1.55, .66), (-.35, 0, .40)), (br+6, (-.17, -1.62, .64), (-.34, 0, .47)), (hi-2, (-.14, -1.50, .66), (-.31, 0, .52)), (st+12, (.02, -1.75, 1.62), (-.08, 0, 1.80)), (t.N, (.0, -1.60, 1.72), (-.05, 0, 1.87))], 60)
def s12(t):         # and that is where the shirt hangs
    import motion as Mo; from actors import eyes
    _raum(); D = _spr(amp=False, stopfen=False); hg, he = t.wort('hängt'), t.wort('Hemd'); g = D['g']; G, ST = hemd(True); z = D['ruhe']; w = GIER
    key(G, 'location', [(1, z), (t.N-11, z), (t.N-5, z+Vector((-.03, -.02, .022))), (t.N, z+Vector((-.05, -.05, .004)))]); key(G, 'rotation_euler', [(1, (.02, 0, w)), (14, (-.02, .03, w)), (28, (.02, -.025, w)), (44, (0, .02, w)), (t.N, (.02, -.02, w))]); schwung(ST, [(1, .15), (14, -.2), (28, .2), (44, -.15), (t.N, .1)])
    for o in (strahl(-20, 5, .4, -3.36), film(-20), regen(1900, -60, v=1.15, g=.20, leben=22, gr=.085, streu=.6, lang=3.6, seed=7, boden=-60, grenze=(60, -46))): o.parent = g
    kamera([(1, (.08, -1.62, 1.78), (-.115, 0, 1.83)), (hg, (.14, -1.75, 1.74), (-.08, 0, 1.80)), (t.N, (.22, -2.05, 1.66), (-.085, 0, 1.735))], 60, fstop=3.2, scharf=(-.1, -.05, 1.9))
    # drops that fall off hem and sleeves; the big one lands on the forehead
    if os.environ.get('OHNE'): return
    h = _jonas(t); e = eyes(h); Mo.emotion(h, 'genervt', 0); Mo.emotion(h, 'traurig', he-2); Mo.look(h, (.5, -2., 1.5), 0); Mo.look(h, tuple(z-Vector((0, 0, .05))), hg-2, .7, 7); Mo.set_pose(h, 'steht', 0, arm_L=_greif((.13, -.07, .20), dir=(.0, -.3, 1))); Mo.set_pose(h, 'steht', he-5, 11, arm_L=_greif((.055, -.14, .44))); Mo.set_pose(h, 'steht', t.N-10, 9, arm_L=_greif((.02, -.20, .415)))
    st = Vector((e[0]+.03, e[1]-.03, e[2]+.055)); T = kugel(.013, st, tropfen_m(), (1, 1, 1.35), 4, 'tropfen'); f = he+3; key(T, 'location', [(1, st+Vector((0, 0, .26))), (f-5, st+Vector((0, 0, .26))), (f, st)], 'rein'); key(T, 'scale', [(1, (0, 0, 0)), (f-6, (0, 0, 0)), (f-4, (1, 1, 1.4)), (f, (1, 1, 1.3)), (f+1, (0, 0, 0))], 'linear')
    rg = np.random.RandomState(3); n = 22; a = rg.uniform(0, 6.3, n); v = rg.uniform(.004, .013, n); vz = rg.uniform(.004, .014, n); s = rg.uniform(.0015, .0036, n)
    def fn(q): tau = np.clip(q-f, 0, 99); return np.stack([st.x+v*np.cos(a)*tau, st.y-.01+v*np.sin(a)*tau*.8-.002*tau, st.z+vz*tau-.0011*tau**2], 1), None, s*(tau > 0)*(tau < 16)
    schwarm(kugel(1, sub=2), n, fn, tropfen_m()); _nassmachen(h); _aermel_weg()
def _nassmachen(h):
    """wet look: skin, hair and clothes shine"""
    for o in bpy.data.objects:
        if not any(k in o.name.lower() for k in ('jonas', 'body', 'skin', 'haut')) and o.parent is None: continue
        for sl in o.material_slots:
            m = sl.material
            if m is None or not m.use_nodes or m.name in kern._M: continue
            for q in m.node_tree.nodes:
                if q.type == 'BSDF_PRINCIPLED': q.inputs['Coat Weight'].default_value = .55; q.inputs['Coat Roughness'].default_value = .12
