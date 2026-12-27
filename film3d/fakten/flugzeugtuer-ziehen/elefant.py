"""Elefant (Schulterhöhe etwa 1,55 m, für die Kabine verkleinert). Stirn im Ursprung (0, 0, 1.45), blickt nach +x."""
from kabine import *
from kabine import _nt
def _smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def _netz():
    p = f'{K.W}/elefant_v3.npz'
    if os.path.exists(p): d = np.load(p); return d['v'], d['f']
    from skimage.measure import marching_cubes; s = .02; X, Y, Z = np.meshgrid(np.arange(-2.75, .16, s), np.arange(-.72, .74, s), np.arange(-.06, 1.96, s), indexing='ij'); Pn = np.stack([X, Y, Z], -1)
    def el(c, r): q = (Pn-c)/r; n = np.linalg.norm(q, axis=-1); g = np.linalg.norm(q/r, axis=-1); return n*(n-1)/np.maximum(g, 1e-6)
    def ka(a, b, ra, rb): a, b = np.array(a, float), np.array(b, float); u = np.clip(((Pn-a) @ (b-a))/((b-a) @ (b-a)), 0, 1); return np.linalg.norm(Pn-a-u[..., None]*(b-a), axis=-1)-(ra+(rb-ra)*u)
    D = el((-.36, 0, 1.42), (.33, .27, .34)); add = lambda q, k: _smin(D, q, k)
    for y in (-.10, .10): D = add(el((-.18, y, 1.52), (.17, .13, .17)), .05)                    # Stirnhöcker
    D = add(el((-.27, 0, 1.17), (.22, .23, .20)), .10); D = add(ka((-.16, 0, 1.20), (-.085, 0, 1.02), .145, .115), .07); D = add(el((-.40, 0, 1.02), (.15, .11, .12)), .08)                 # Wangen, Rüsselansatz, Unterkiefer
    D = add(ka((-.55, 0, 1.38), (-1.0, 0, 1.25), .27, .38), .16); D = add(el((-1.45, 0, 1.12), (.80, .45, .52)), .16); D = add(el((-2.05, 0, 1.12), (.48, .41, .50)), .14); D = add(el((-1.0, 0, 1.15), (.38, .42, .45)), .14)
    for y in (-.24, .24):
        for x, k in ((-1.02, 0), (-2.12, 1)): D = add(ka((x, y, .85), (x+(.03, -.05)[k], y*1.02, .42), .20, .135), .10); D = add(ka((x+(.03, -.05)[k], y*1.02, .42), (x, y*1.02, .06), .130, .140), .05); D = add(el((x+.02, y*1.02, .045), (.165, .155, .075)), .04)
    for y in (-1, 1): D = np.maximum(D, -(np.linalg.norm((Pn-np.array((-.185, y*.268, 1.335)))/np.array((1, .8, .8)), axis=-1)-.040)) if False else add(el((-.20, y*.215, 1.365), (.075, .050, .062)), .035)       # Augenwulst
    D = np.maximum(D, -Z); v, f, *_ = marching_cubes(D, 0, spacing=(s,)*3); v = v+np.array((-2.75, -.72, -.06)); np.savez(p, v=v.astype('f4'), f=f); return v, f
def haut():
    """graubraune Haut: große Falten (gestrecktes Rauschen), feine Voronoi-Schollen, Staub"""
    if 'elefantenhaut' in K._M: return K._M['elefantenhaut']
    m = mat('elefantenhaut', '#8d857e', .74); n, L, p = _nt(m); tc = n.new('ShaderNodeTexCoord'); N = []
    def knoten(art, sc, mapsc=(1, 1, 1), **e):
        mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = mapsc; L(tc.outputs['Object'], mp.inputs[0]); q = n.new(art); q.inputs['Scale'].default_value = sc; L(mp.outputs[0], q.inputs['Vector']); [setattr(q, a, b) for a, b in e.items()]; return q
    vo = knoten('ShaderNodeTexVoronoi', 78, (1, 1, 1.7), feature='DISTANCE_TO_EDGE'); r = n.new('ShaderNodeMapRange'); r.inputs[2].default_value = .16; L(vo.outputs[0], r.inputs[0]); fa = knoten('ShaderNodeTexNoise', 7, (1., 1., 4.2)); fa.inputs['Detail'].default_value = 6; fa.inputs['Distortion'].default_value = .9
    b1 = n.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .85; b1.inputs['Distance'].default_value = .055; L(fa.outputs[0], b1.inputs['Height']); b2 = n.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .40; b2.inputs['Distance'].default_value = .004; L(r.outputs[0], b2.inputs['Height']); L(b1.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], p.inputs['Normal'])
    fl = knoten('ShaderNodeTexNoise', 2.6); fl.inputs['Detail'].default_value = 5; c = n.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .32; c.color_ramp.elements[1].position = .68; c.color_ramp.elements[0].color = (*rgb('#6f6964'), 1); c.color_ramp.elements[1].color = (*rgb('#a0958b'), 1); L(fl.outputs[0], c.inputs[0]); mu = n.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = .22; L(c.outputs[0], mu.inputs[6]); L(r.outputs[0], mu.inputs[7]); L(mu.outputs[2], p.inputs['Base Color']); return m
def ruessel(P, R, name='ruessel', nu=36):
    """Rüssel durch die Punkte P (gleiche Anzahl je Haltung) mit Ringfalten"""
    from mathutils.geometry import interpolate_bezier; Q = [np.array(p, float) for p in P]; T = [Q[1]-Q[0]]+[(Q[i+1]-Q[i-1])/2 for i in range(1, len(Q)-1)]+[Q[-1]-Q[-2]]; C = []
    for i in range(len(Q)-1): C += [np.array(q) for q in interpolate_bezier(Q[i], Q[i]+T[i]/3, Q[i+1]-T[i+1]/3, Q[i+1], 25)][:-1]
    C.append(Q[-1]); C = np.array(C); n = len(C); v = []; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); ax = np.array((0, 1., 0))
    for i in range(n):
        t = C[min(n-1, i+1)]-C[max(0, i-1)]; t /= np.linalg.norm(t); a = ax-t*(ax @ t); a /= np.linalg.norm(a); b = np.cross(t, a); u = i/(n-1); r = float(np.interp(u, np.linspace(0, 1, len(R)), R)); r *= 1+.035*math.sin(i*2*math.pi/5.5)+.02*math.sin(i*1.7)
        if i == n-1: r *= .8
        for w in np.linspace(0, 2*math.pi, nu, endpoint=False): v.append(C[i]+r*(a*math.cos(w)*1.02+b*math.sin(w)*(.92 if math.sin(w) < 0 else 1.)))
    v += [C[-1]-t*.03]; return np.array(v), [(i*nu+j, i*nu+(j+1) % nu, (i+1)*nu+(j+1) % nu, (i+1)*nu+j) for i in range(n-1) for j in range(nu)]+[((n-1)*nu+j, (n-1)*nu+(j+1) % nu, n*nu) for j in range(nu)]
R_RU = (.125, .108, .092, .078, .066, .057, .050, .046)
HAENGT = [(-.13, 0, 1.14), (-.075, 0, .98), (-.055, 0, .80), (-.06, 0, .62), (-.075, 0, .46), (-.13, 0, .33), (-.22, 0, .31)]
def ohr(s, m):
    """großes Ohr, Ursprung am Ansatz, steht nach hinten-aussen; s = +1 linke Seite (+y)"""
    A = [(0, .20), (.10, .27), (.26, .29), (.42, .22), (.50, .05), (.46, -.14), (.34, -.30), (.20, -.40), (.09, -.36), (.03, -.20), (0, -.05)]; n, k = 48, 12; T = np.linspace(0, len(A)-1, n); from scipy.interpolate import CubicSpline; cs = CubicSpline(range(len(A)), np.array(A)); R = cs(T); c = np.array((.02, .02))
    def fn(u, v): p = c+(R[min(n-1, int(round(u*(n-1))))]-c)*max(v, .02); d = p[0]; return (-.012*math.sin(p[1]*22+d*6)*d*3-.10*d*d, s*d, p[1]+.012*math.sin(d*26))
    o = flaeche(fn, n, k, m, 'ohr'); o.data.flip_normals() if s > 0 else None; q = o.modifiers.new('dicke', 'SOLIDIFY'); q.thickness = .022; q.offset = 0; z = o.modifiers.new('glatt', 'SUBSURF'); z.levels = z.render_levels = 1; return o
def elefant(name='E', haltungen=None):
    """gibt dict: wurzel (Empty), kopf (= wurzel), ruessel mit Formen, ohren [rechts, links], lider"""
    v, f = _netz(); m = haut(); k = K._mesh('elefant', v, f, m); s = k.modifiers.new('weich', 'SMOOTH'); s.iterations = 4; w = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(w); T = [k]; H = haltungen or [HAENGT]
    a, q = ruessel(H[0], R_RU); r = K._mesh('ruessel', a, q, m); T.append(r); r.shape_key_add(name='B'); KB = []
    for i, h in enumerate(H[1:]): b = r.shape_key_add(name=f'h{i+1}'); b.data.foreach_set('co', ruessel(h, R_RU)[0].astype('f4').ravel()); KB.append(b)
    OH = []
    for s in (-1, 1):
        o = ohr(s, m); o.location = (-.50, s*.235, 1.46); T.append(o); OH.append(o)
        i = v[(abs(v[:, 0]+.175) < .02) & (abs(v[:, 2]-1.36) < .02) & (v[:, 1]*s > 0)]; ya = float((i[:, 1]*s).max())-.020; T.append(kugel(.031, (-.170, s*ya, 1.362), mat('elefantenauge', '#2a1608', .06, lack=1.))); l = kugel(.0355, (-.172, s*ya, 1.362), m); T.append(l); l.rotation_euler = (s*-.35, .0, 0)
        b = bmesh.new(); b.from_mesh(l.data); bmesh.ops.delete(b, geom=[x for x in b.verts if x.co.z < .006], context='VERTS'); b.to_mesh(l.data); b.free(); u = l.copy(); u.data = l.data.copy(); bpy.context.scene.collection.objects.link(u); u.rotation_euler = (math.pi+s*.55, 0, 0); T.append(u)
        z = [(-.17, s*.115, 1.03), (-.07, s*.150, .97), (.02, s*.160, .96)]; T.append(schlauch(z, .024, mat('stosszahn', '#efe3c6', .32, lack=.4, fleck=.15), [1, .85, .3], 'stosszahn'))
    T.append(schlauch([(-2.47, 0, 1.30), (-2.56, 0, 1.05), (-2.55, 0, .75)], .028, m, [1.3, .8, .5], 'schwanz'))
    for o in T: o.parent = w
    return dict(w=w, k=k, r=r, form=KB, ohren=OH)
