"""The claw (metres; origin = plane of the three finger hinges, rope upwards). Bell cranks: the star on the rod lifts the inner ends of the fingers, the tips close.
zu = 0 open (16 cm) .. 1 closed; everything follows from it."""
from kern import *
import kern, bpy
from mathutils import Matrix, Vector
C = .01; RP = 3.8; HEBEL = 2.73; W1 = 21.5; WEG = 43.; WINKEL = (90, 210, 330)       # hinge radius, lever, lever angle closed, swing, finger directions
FK = [(0, 0), (.95, -.75), (1.75, -1.9), (2.25, -3.4), (2.35, -5.0), (1.95, -6.5), (1.0, -7.8), (-.3, -8.75), (-1.7, -9.25)]
theta = lambda zu: WEG*(1-zu)            # degrees outward
stern_z = lambda zu: HEBEL*math.sin(math.radians(W1-theta(zu)))
def glatt(P, n=60):                      # catmull rom, even steps
    P = np.array(P, float); Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); o = []
    for i in range(1, len(Q)-2):
        for t in np.linspace(0, 1, 24, endpoint=False): a, b, c, d = Q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(P[-1]); o = np.array(o); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; u = np.linspace(0, L[-1], n); return np.stack([np.interp(u, L, o[:, k]) for k in range(P.shape[1])], 1)
FKURVE = glatt(FK, 60)
def finger_rz(zu):                       # inner face of the finger in the claw frame: radius, height (cm)
    a = math.radians(theta(zu)); c, s = math.cos(a), math.sin(a); P = FKURVE; T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); I = P+np.stack([T[:, 1], -T[:, 0]], 1)*.19; return np.stack([RP+I[:, 0]*c-I[:, 1]*s, I[:, 0]*s+I[:, 1]*c], 1)
def bogen(P, m, a0=0., a1=360., n=64, name='bogen', innen=None, hart=38):
    """lathe over an angle range (degrees), closed profile polygon, solid cut faces"""
    import bmesh; P = [(max(r, 1e-5), z) for r, z in P]; k = len(P); voll = a1-a0 >= 359.9; A = np.radians(np.linspace(a0, a1, n, endpoint=not voll)); V = [(r*math.cos(a), r*math.sin(a), z) for a in A for r, z in P]; F = []
    for i in range(n if voll else n-1):
        j = (i+1) % n; F += [(i*k+q, j*k+q, j*k+(q+1) % k, i*k+(q+1) % k) for q in range(k)]
    o = kern._mesh(name, V, F, m); b = bmesh.new(); b.from_mesh(o.data)
    if not voll:
        b.verts.ensure_lookup_table()
        for i in (0, n-1): b.faces.new([b.verts[i*k+q] for q in range(k)]).material_index = 1 if innen else 0
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-6); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    if innen: o.data.materials.append(M(innen) if isinstance(innen, str) else innen)
    e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(hart); return o
def _r(P, r=.08, seg=4):                 # rounds the corners of a closed profile
    Q = []; n = len(P); P = [np.array(p, float) for p in P]
    for i in range(n):
        a, b, c = P[i-1], P[i], P[(i+1) % n]; u = a-b; v = c-b; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        if b[0] < 1e-4: Q.append(tuple(b)); continue
        d = min(r, lu*.45, lv*.45); p, q = b+u/lu*d, b+v/lv*d; Q += [tuple((1-t)**2*p+2*t*(1-t)*b+t*t*q) for t in np.linspace(0, 1, seg)]
    return Q
cm = lambda P: [(r*C, z*C) for r, z in P]
def stoffe():
    return dict(chrom=mat('chrom', '#eef2f6', .28, 1.), chrom2=mat('chrom2', '#c4ccd4', .30, 1.), kern=mat('eisenkern', '#59636f', .32, 1.), schale=mat('schale', '#dfe5ea', .14, 1.), schnitt=mat('schnittrot', '#ff5a3c', .45), stab=mat('stabstahl', '#dfe4e8', .13, 1.), rohr=mat('fuehrung', '#f5c64a', .28, 1.), stern=mat('stern', '#2f7de0', .25, .35, lack=.6), bolzen=mat('bolzen', '#ffcf4d', .30, 1.), spule=mat('spulenkoerper', '#20242b', .4))
def kupfer():
    """copper wire whose glow is keyed: returns material; keys through leucht()"""
    if 'spulendraht' in kern._M: return kern._M['spulendraht']
    m = mat('spulendraht', '#ff6a2c', .17, .88, lack=.5); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value = (1, .50, .05, 1); p.inputs['Emission Strength'].default_value = 0
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); v = nt.nodes.new('ShaderNodeValue'); v.name = v.label = 'glanz'; v.outputs[0].default_value = 9.; d = nt.nodes.new('ShaderNodeMath'); d.operation = 'SUBTRACT'; a = nt.nodes.new('ShaderNodeMath'); a.operation = 'ABSOLUTE'; r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = 0; r.inputs[2].default_value = .008; r.inputs[3].default_value = 1.5; r.inputs[4].default_value = 0
    s = nt.nodes.new('ShaderNodeValue'); s.name = s.label = 'strom'; s.outputs[0].default_value = 0; ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; L = nt.links.new; L(tc.outputs['Object'], sp.inputs[0]); L(sp.outputs['Z'], d.inputs[0]); L(v.outputs[0], d.inputs[1]); L(d.outputs[0], a.inputs[0]); L(a.outputs[0], r.inputs[0]); L(r.outputs[0], ad.inputs[0]); L(s.outputs[0], ad.inputs[1]); L(ad.outputs[0], p.inputs['Emission Strength']); return m
def wert(m, name, paare, art='weich'):   # keys a named value node
    s = m.node_tree.nodes[name].outputs[0]; ip = dict(weich='SINE', linear='LINEAR', ruck='CONSTANT')[art]
    for f, v in paare: s.default_value = v; s.keyframe_insert('default_value', frame=f)
    for c in kern.kurven(s):
        if name in c.data_path:
            for k in c.keyframe_points: k.interpolation = ip
def ringe(liste, r, m, k=8, name='draht'):   # many arcs in one mesh: (radius, z, a0, a1)
    V = []; F = []
    for R, z, a0, a1 in liste:
        n = max(3, int(abs(a1-a0)/5)); A = np.radians(np.linspace(a0, a1, n)); o = len(V); w = np.arange(k)*2*np.pi/k
        for a in A: V += [((R+r*math.cos(q))*math.cos(a), (R+r*math.cos(q))*math.sin(a), z+r*math.sin(q)) for q in w]
        F += [(o+i*k+j, o+i*k+(j+1) % k, o+(i+1)*k+(j+1) % k, o+(i+1)*k+j) for i in range(n-1) for j in range(k)]; F += [tuple(o+j for j in range(k))[::-1], tuple(o+(n-1)*k+j for j in range(k))]
    o = kern._mesh(name, V, F, m); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(60); return o
def fingernetz(m):
    P = FKURVE; n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); N = np.stack([-T[:, 1], T[:, 0]], 1); V = []; F = []; K = 16; u = np.linspace(0, 1, n)
    b = .52-.20*u+.17*np.exp(-((u-.93)/.08)**2); b[-3:] *= (.93, .74, .38); d = .20-.05*u; d[-2:] *= (.85, .5)
    for i in range(n):
        for q in range(K):
            w = 2*math.pi*(q+.5)/K; e = .45; y = b[i]*np.sign(math.cos(w))*abs(math.cos(w))**e; h = d[i]*np.sign(math.sin(w))*abs(math.sin(w))**e; p = P[i]+N[i]*h; V.append((p[0]*C, y*C, p[1]*C))
    F = [(i*K+j, i*K+(j+1) % K, (i+1)*K+(j+1) % K, (i+1)*K+j) for i in range(n-1) for j in range(K)]+[tuple(range(K))[::-1], tuple((n-1)*K+j for j in range(K))]; o = kern._mesh('finger', V, F, m); import bmesh; bb = bmesh.new(); bb.from_mesh(o.data); bmesh.ops.recalc_face_normals(bb, faces=bb.faces); bb.to_mesh(o.data); bb.free(); return o
def balken(a, b, br, di, m, r=.05, achse_y=True):   # bar between two points in the xz plane (cm)
    a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.linalg.norm(d); o = box((L*C, br*C, di*C), ((a[0]+b[0])/2*C, 0, (a[1]+b[1])/2*C), m, r=r*C); o.rotation_euler = (0, -math.atan2(d[1], d[0]), 0); return o
class Kralle:
    """schnitt: False = closed shell, True = front half of the shell taken away (coil with a window), 'klapp' = front half is there as s.vorn to be moved"""
    def __init__(s, schnitt=False, seil=.6, einfach=False, dreh_=0.):
        S = stoffe(); s.schnitt = schnitt; s.g = gruppe([], name='kralle'); O = []; z0, z1 = 2.75, 9.75; kap_ = [(3.0, z0), (3.0, z1-.55), (2.75, z1-.12), (2.2, z1+.1), (.35, z1+.1), (.35, z1-.16), (2.1, z1-.16), (2.55, z1-.36), (2.74, z1-.7), (2.74, z0)]
        if schnitt: hinten = bogen(cm(kap_), S['schale'], 0, 180, 60, 'schale', S['schnitt']); O.append(hinten)
        if schnitt != True: s.vorn = bogen(cm(kap_), S['schale'], 180, 360, 60, 'schale_v', S['schnitt']); O.append(s.vorn)
        if not schnitt: O.append(bogen(cm(kap_), S['schale'], 0, 180, 60, 'schale'))
        O.append(bogen(cm(_r([(.75, 2.35), (3.25, 2.35), (3.25, 2.75), (.75, 2.75)], .08)), S['chrom2'], n=96)); O.append(bogen(cm(_r([(3.0, 2.75), (3.12, 2.75), (3.12, 3.05), (3.0, 3.05)], .03)), S['chrom'], 0, 180 if schnitt else 360, 96))
        O.append(bogen(cm(_r([(0, 9.8), (.62, 9.8), (.62, 10.25), (.35, 10.45), (.35, 11.0), (0, 11.0)], .08)), S['bolzen'], n=40))
        if schnitt:
            f = 38          # half window of the coil
            O.append(bogen(cm([(.66, 3.05), (.80, 3.05), (.80, 8.95), (.66, 8.95)]), S['rohr'], -90+f+16, 270-f-16, 50, 'fuehrungsrohr'))
            for z in (3.05, 8.6): O.append(bogen(cm(_r([(.82, z), (2.62, z), (2.62, z+.22), (.82, z+.22)], .05)), S['spule'], -90+f, 270-f, 60, 'flansch'))
            O.append(bogen(cm([(.0, 7.22), (.61, 7.22), (.61, 9.55), (0, 9.55)]), S['kern'], n=48, name='kern'))
            n = 26; dz = 5.30/n; r = dz*.485; W = [(R*C, (3.30+dz*(i+.5))*C, -90+f, 270-f) for i in range(n) for R in (2.42,)]; dr = dz*.93; R = 2.42-dr; q = 1
            while R > .95:
                for i in range(n-(q % 2)): zz = (3.30+dz*(i+.5+.5*(q % 2)))*C; W += [(R*C, zz, -90+f, -90+f+5), (R*C, zz, 265-f, 270-f)]
                R -= dr; q += 1
            s.draht = ringe(W, r*C, kupfer(), 10); O.append(s.draht); O.append(bogen(cm([(.86, 3.28), (2.40, 3.28), (2.40, 8.58), (.86, 8.58)]), mat('drahtdunkel', '#7a2408', .5, .3), -90+f+.6, 270-f-.6, 60, 'wickel')); s.f = f
        for w in WINKEL:                     # ears that carry the hinges
            L = []
            for y in (-.68, .68): b = balken((3.05, 2.55), (RP+.02, 0), .20, 1.05, S['chrom2'], .09); b.location.y = y*C; L.append(b)
            q = zyl(.20*C, 1.9*C, (RP*C, 0, 0), S['bolzen'], 'y', .05*C, 24); L.append(q); [L.append(zyl(.36*C, .14*C, (RP*C, y*C, 0), S['bolzen'], 'y', .04*C, 6)) for y in (-.92, .92)]
            e = gruppe(L); e.rotation_euler = (0, 0, math.radians(w)); O.append(e)
        s.stern = gruppe([], name='stern'); St = [bogen(cm(_r([(0, -.42), (1.0, -.42), (1.0, .34), (.6, .5), (0, .5)], .1)), S['stern'], n=60)]
        stab = zyl(.60*C, 5.35*C, (0, 0, (5.35/2+.5)*C), S['stab'], 'z', .09*C, 64); St.append(stab); St += [bogen(cm(_r([(.55, 4.9+k*.32), (.606, 4.9+k*.32), (.606, 5.0+k*.32), (.55, 5.0+k*.32)], .01)), S['rohr'], n=48) for k in (0, 1)]
        for w in WINKEL:
            L = []
            for y in (-.42, .42): b = balken((.7, 0), (1.75, 0), .20, .62, S['stern'], .08); b.location.y = y*C; L.append(b)
            L.append(zyl(.13*C, 1.25*C, (1.27*C, 0, 0), S['bolzen'], 'y', .03*C, 20)); e = gruppe(L); e.rotation_euler = (0, 0, math.radians(w)); St.append(e)
        for q in St: q.parent = s.stern
        O.append(s.stern); s.finger = []; lev = (-HEBEL*math.cos(math.radians(W1)), HEBEL*math.sin(math.radians(W1)))
        for w in WINKEL:
            halt = gruppe([], name='halt'); halt.rotation_euler = (0, 0, math.radians(w)); d = bpy.data.objects.new('gelenk', None); bpy.context.scene.collection.objects.link(d); d.parent = halt; d.location = (RP*C, 0, 0)
            for q in (fingernetz(S['chrom']), balken((0, 0), (lev[0]*.98, lev[1]*.98), .36, .42, S['chrom'], .12), zyl(.42*C, .60*C, (0, 0, 0), S['chrom'], 'y', .08*C, 32)): q.parent = d
            s.finger.append(d); O.append(halt)
        V = []; k = 7; self_n = 7*22
        s.feder_n = self_n; A = np.linspace(0, 7*2*math.pi, self_n); s.fA = A; s.feder = ringe([], .001, S['rohr']) if False else kern._mesh('feder', [(0, 0, 0)]*(self_n*k), [(i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j) for i in range(self_n-1) for j in range(k)], mat('federstahl', '#f4f7fa', .15, 1.)); O.append(s.feder)
        if seil:
            O.append(kern._mesh('seil', *seilnetz(seil), mat('seil', '#b9c0c8', .35, .8))); O.append(schlauch([((1.5+.55*math.cos(a))*C, .55*math.sin(a)*C, (9.9+a*.30)*C) for a in np.arange(0, seil/C/.30-9.9, .7)], .16*C, mat('kabelrot', '#e8303a', .35, lack=.4), n=6))
        for q in O: q.parent = s.g
        s.stelle(0)
    def stelle(s, zu, einzeln=None):
        """pose without keys (called by a frame handler). einzeln = own zu per finger"""
        z = stern_z(zu); s.stern.location = (0, 0, z*C)
        for i, d in enumerate(s.finger): d.rotation_euler = (0, -math.radians(theta(zu if einzeln is None else einzeln[i])), 0)
        a, b = z+.45, 2.38; k = 7; T = s.fA; r = .075; R = .84; h = a+(b-a)*T/T[-1]; w = np.arange(k)*2*np.pi/k; V = np.stack([(R+r*np.cos(w))[None]*np.cos(T)[:, None], (R+r*np.cos(w))[None]*np.sin(T)[:, None], h[:, None]+r*np.sin(w)[None]], -1); s.feder.data.vertices.foreach_set('co', (V*C).astype('f4').ravel()); s.feder.data.update(); s.zu = zu
def seilnetz(L, r=.0016, n=6):           # twisted steel rope
    V = []; F = []; N = int(L/.0022); k = 6
    for s in range(n):
        o = len(V)
        for i in range(N):
            a = 2*math.pi*s/n+i*.33; c = np.array((r*math.cos(a), r*math.sin(a), .105+i*.0022)); V += [(c[0]+r*.62*math.cos(q), c[1]+r*.62*math.sin(q), c[2]) for q in np.arange(k)*2*math.pi/k]
        F += [(o+i*k+j, o+i*k+(j+1) % k, o+(i+1)*k+(j+1) % k, o+(i+1)*k+j) for i in range(N-1) for j in range(k)]
    return V, F
def feldlinien(paare, dichte=5, f=1.45, name='feld', y=-.032):
    """magnetic field lines in the picture plane: light blue loops through the core and round the coil, dashes run along. paare = keys of the strength 0..1"""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; out = N('ShaderNodeOutputMaterial'); mx = N('ShaderNodeMixShader'); tr = N('ShaderNodeBsdfTransparent'); em = N('ShaderNodeEmission'); em.inputs[0].default_value = (*rgb('#d4f6ff'), 1); em.inputs[1].default_value = 1.7; at = N('ShaderNodeAttribute'); at.attribute_name = 'u'; ph = N('ShaderNodeValue'); ph.name = 'phase'; st = N('ShaderNodeValue'); st.name = 'kraft'
    a = N('ShaderNodeMath'); a.operation = 'SUBTRACT'; fr = N('ShaderNodeMath'); fr.operation = 'FRACT'; mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = .85; mr.inputs[3].default_value = .12; mr.inputs[4].default_value = 1.; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(at.outputs['Fac'], a.inputs[0]); L(ph.outputs[0], a.inputs[1]); L(a.outputs[0], fr.inputs[0]); L(fr.outputs[0], mr.inputs[0]); L(mr.outputs[0], mu.inputs[0]); L(st.outputs[0], mu.inputs[1]); a2 = N('ShaderNodeAttribute'); a2.attribute_name = 'sicht'; m2 = N('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L(mu.outputs[0], m2.inputs[0]); L(a2.outputs['Fac'], m2.inputs[1]); L(m2.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    V = []; F = []; U = []; B = []; k = 6
    for s in (1, -1):
        for i in range(dichte):
            b = 3.55+1.05*i; h = 3.6+.62*i; n = 90; A = np.linspace(0, 2*math.pi, n); x0 = b/2; X = x0-(b/2)*np.cos(A)+.12+.10*i; Z = 6.0+h*np.sin(A)*(1+.0*A); X = np.where(X < .5, .5-(.5-X)*.4, X); P = np.stack([s*X, np.full(n, y/C+.0*A), Z], 1); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); q = np.cross(T, (0, 1, 0)); o = len(V); r = .062
            for j in range(n):
                for w in np.arange(k)*2*math.pi/k: V.append((P[j]+(q[j]*math.cos(w)+np.array((0, 1, 0))*math.sin(w))*r)*C); U.append(A[j]/2/math.pi*(4+i)); B.append(float(np.clip(max((abs(P[j][0])-3.0)/.5, (P[j][2]-9.6)/.6, (2.4-P[j][2])/.6), 0, 1)))
            F += [(o+j*k+c, o+j*k+(c+1) % k, o+(j+1)*k+(c+1) % k, o+(j+1)*k+c) for j in range(n-1) for c in range(k)]
    o = kern._mesh(name, V, F, m); o.data.attributes.new('u', 'FLOAT', 'POINT').data.foreach_set('value', U); o.data.attributes.new('sicht', 'FLOAT', 'POINT').data.foreach_set('value', B); o.visible_shadow = False; o.visible_glossy = False; o.visible_diffuse = False; wert(m, 'kraft', paare); wert(m, 'phase', [(1, 0), (240, 14)], 'linear'); return o
def lichtpunkte(K, paare, n=26, seed=1):
    """bright beads that run round the windings; returns update(f). paare = keys (frame, share 0..1)"""
    m = mat('ladung', '#fff27a', leucht=5.); rng = random.Random(seed); p = kugel(.105*C, (0, 0, 0), m, sub=2); L = []; f0, v = zip(*paare); dz = 5.30/26
    for i in range(n): o = p.copy(); bpy.context.scene.collection.objects.link(o); o.parent = K.g; L.append((o, i % 26, rng.random()))
    p.hide_render = True; a0, a1 = -90+K.f, 270-K.f
    def neu(f):
        s = float(np.interp(f, f0, v))
        for o, i, u in L: q = (u+f*.030) % 1; a = math.radians(a0+(a1-a0)*q); o.location = (2.52*C*math.cos(a), 2.52*C*math.sin(a), (3.30+dz*(i+.5))*C); o.scale = (s*min(1, q*20, (1-q)*20),)*3
    return neu
def griff(zu, mitte, dreh=None, breite=.95, weich=2.6, druck=0.):
    """function P -> P (cm, rest frame of the animal) that keeps the plush out of the three fingers. mitte = position of the head centre in the claw frame (cm), dreh = 3x3 rotation animal -> claw. Between the fingers the plush bulges out."""
    zu = [zu]*3 if np.isscalar(zu) else zu; R = np.eye(3) if dreh is None else np.asarray(dreh); mitte = np.asarray(mitte, float); FZ = [finger_rz(z) for z in zu]
    def fn(P):
        Q = P @ R.T+mitte; 
        for w, rz in zip(WINKEL, FZ):
            e = np.array((math.cos(math.radians(w)), math.sin(math.radians(w)))); rho = Q[:, 0]*e[0]+Q[:, 1]*e[1]; t = -Q[:, 0]*e[1]+Q[:, 1]*e[0]; r, z = rz[:, 0], rz[:, 1]; i = np.argsort(z); zt = z.min(); lim = np.interp(Q[:, 2], z[i], r[i]); unten = np.clip((zt-Q[:, 2])/1.6, 0, 1); lim = lim+unten**2*9+np.clip(Q[:, 2]/1.2, 0, 1)*9
            h = np.maximum(np.abs(t)-breite*.5, 0); lim = np.maximum(lim, .6)+(h/weich)**2*4.2; k = .7; neu = rho-(np.maximum(k-np.abs(rho-lim), 0)**2/(4*k)+np.maximum(rho-lim, 0)); d = np.where(rho > 0, neu-rho, 0); Q[:, 0] += e[0]*d; Q[:, 1] += e[1]*d
        if druck: a = np.arctan2(Q[:, 1], Q[:, 0]); g = druck*(.5-.5*np.cos(3*(a-math.pi/2)))*np.exp(-((Q[:, 2]-mitte[2]+.6)/3.2)**2); Q[:, :2] *= (1+g)[:, None]; Q[:, 2] += druck*1.6*np.clip((Q[:, 2]-mitte[2])/3, -1.2, 1.2)
        return (Q-mitte) @ R
    return fn
