"""Goldbarren mit grauem Kern. Units: 1 = 10 mm (people shots: metres). Cast kilo bar 80 x 40 x 18 mm, local axes: x = length, y = width, z = thickness, emblem on +z (up = +x).
The core is a simple demonstration body, not a construction plan. Sound waves are exact: circular fronts from a virtual source, folded at the reflecting face."""
from kern import *
import kern, bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler
L, B, H = 8., 4., 1.8; KL, KB, KH = 7.36, 3.36, 1.20; HAUT = (H-KH)/2; MASS = [1.]   # MASS: size of one unit in the scene, the depth of the relief follows it
sm = lambda a, b, f: (lambda x: x*x*(3-2*x))(min(1., max(0., (f-a)/max(1e-6, b-a))))
def folge(P, f):
    if f <= P[0][0]: return P[0][1]
    for (a, x), (b, y) in zip(P, P[1:]):
        if f <= b: return x+(y-x)*sm(a, b, f)
    return P[-1][1]
def jedes(fn): bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: fn(sc.frame_current)); fn(1)
def sichtbar(obs, f0, f1):
    for o in obs:
        for f, v in ((0, True), (f0, False), (f1+1, True)):
            if f == 0 and f0 <= 1: v = False
            o.hide_render = v; o.keyframe_insert('hide_render', frame=f)
        for c in kurven(o):
            if c.data_path == 'hide_render':
                for k in c.keyframe_points: k.interpolation = 'CONSTANT'
def alle(e):
    Q = [e]
    for o in Q: Q += list(o.children)
    return [o for o in Q if o.type != 'EMPTY']
# ================================================================= materials
def metall(name, farbe, rau=(.16, .34), metall=1., delle=.25, dkorn=1.1, kratz=.35, strich=None, tief=.55, lack=0.):
    """cast / ground metal: soft dents, fine scratches in two directions, uneven roughness. strich = (x, y, z) stretch of the ground marks"""
    if name in kern._M: return kern._M[name]
    m = mat(name, farbe, .3, metall, lack=lack); nt = m.node_tree; N = nt.nodes; K = nt.links.new; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord').outputs['Object']
    def rausch(sk, scale, detail=3, rot=(0, 0, 0)):
        mp = N.new('ShaderNodeMapping'); mp.vector_type = 'TEXTURE' if any(rot) else 'POINT'; mp.inputs['Scale'].default_value = tuple(1/q for q in sk) if any(rot) else sk; mp.inputs['Rotation'].default_value = rot; K(tc, mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; K(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def rampe(x, a, b, va, vb): r = N.new('ShaderNodeMapRange'); K(x, r.inputs[0]); [r.inputs[i].__setattr__('default_value', v) for i, v in ((1, a), (2, b), (3, va), (4, vb))]; return r.outputs[0]
    nor = None
    def bump(x, st, d):
        nonlocal nor; b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = d*MASS[0]; K(x, b.inputs['Height'])
        if nor is not None: K(nor, b.inputs['Normal'])
        nor = b.outputs[0]
    if delle: bump(rausch((1, 1, 1), dkorn, 2), min(1, delle), .16)
    if kratz:
        for sk, rot, s in (((.8, 18, 18), (0, 0, .75), 1.7), ((.7, 15, 15), (0, 0, -.9), 1.9), ((.9, 20, 20), (0, 0, 1.35), 1.5)): bump(rampe(rausch(sk, s, 1, rot), .745, .79, 0, 1), min(1, kratz), .006)
    if strich: bump(rausch(strich, 9, 4), tief, .035)
    K(rampe(rausch((1, 1, 1), 1.1, 3), .3, .7, *rau), p.inputs['Roughness'])
    if nor is not None: K(nor, p.inputs['Normal'])
    return m
def G(n):
    if n == 'gold': return metall(n, (1., .56, .105), (.18, .235), delle=.16, dkorn=.75, kratz=.5)
    if n == 'goldrelief': return metall(n, (1., .62, .15), (.10, .16), delle=0, kratz=.1)
    if n == 'goldmatt': return metall(n, (.93, .52, .10), (.42, .50), delle=0, kratz=.25)
    if n == 'goldschnitt': return metall(n, (1., .60, .13), (.34, .42), .88, delle=0, kratz=0, strich=(.05, 3.2, 3.2), tief=.13)
    if n == 'grau': return metall(n, '#74787c', (.44, .56), .6, delle=.05, kratz=.5, strich=(.10, 2.4, 2.4))
    if n == 'grauflaeche': return metall(n, '#7b7f83', (.42, .54), .6, delle=0, kratz=.5, strich=(.07, 3., 3.))
    if n == 'stahl': return metall(n, '#dfe5ea', (.22, .28), 1., delle=0, kratz=0)
    if n == 'messing': return metall(n, '#d8983a', (.20, .25), 1., delle=0, kratz=.1)
    if n == 'tisch': return mat(n, '#cfe6f3', .32, lack=.25)
    if n == 'schwarz': return mat(n, '#1d2126', .42, lack=.2)
    if n == 'griff': return mat(n, '#2a3a4a', .5)
    if n == 'gel': return mat(n, '#c9f1ff', .03, glas=.9, ior=1.36)
    return M(n)
def licht(n, farbe='#ffffff', st=2.):          # pure light: keeps its colour
    if n in kern._M: return kern._M[n]
    m = mat(n, farbe, .9, leucht=st); next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (0, 0, 0, 1); return m
def schein(n, farbe, st=1.5, a=.4):            # transparent light
    if n in kern._M: return kern._M[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = a; t = nt.nodes.new('ShaderNodeBsdfTransparent'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*rgb(farbe), 1); e.inputs[1].default_value = st
    nt.links.new(t.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0]); kern._M[n] = m; return m
def buehne(s=5., mitte=(0, 0, 0), key=1., fuell=.8, karten=True, **k):
    """studio plus two long light cards and a dark card that only the metal sees"""
    studio(s=s, mitte=mitte, key=key*.62, fuell=fuell, **k); c = Vector(mitte)
    if karten:
        for ort, gr, st in (((-1.5, -2.0, .9), (.28, 2.4), 7.), ((1.9, -1.5, .3), (.18, 2.2), 4.5), ((0, -.6, 2.6), (2.2, .5), 4.), ((0, 3.2, 1.3), (5., 1.7), 1.7)):
            o = bpy.data.objects.new('karte', bpy.data.meshes.new('karte')); w, h = gr[0]*s/2, gr[1]*s/2; o.data.from_pydata([(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [], [(0, 1, 2, 3)]); o.data.materials.append(licht(f'karte{st}', '#fff6e6', st)); bpy.context.scene.collection.objects.link(o); o.location = c+Vector(ort)*s; o.rotation_euler = (c-o.location).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = False; o.visible_diffuse = False; o.visible_shadow = False
def karte(ort, ziel, gr, st):
    w, h = gr[0]/2, gr[1]/2; o = kern._mesh('karte', [(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [(0, 1, 2, 3)], licht(f'karte{st}', '#fff3df', st)); o.location = ort; o.rotation_euler = (Vector(ziel)-Vector(ort)).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = o.visible_diffuse = o.visible_shadow = False; return o
def tisch(z, r=9., m='tisch', loc=(0, 0)): return dreh([(0, -.8), (r-.3, -.8), (r, -.6), (r, -.22), (r-.22, 0), (0, 0)], G(m), 160, 'tisch', (loc[0], loc[1], z))
# ================================================================= the bar
def umriss(l, b, r, n=14):                     # rounded rectangle, ccw
    P = []
    for cx, cy, a0 in ((l/2-r, b/2-r, 0), (-l/2+r, b/2-r, 90), (-l/2+r, -b/2+r, 180), (l/2-r, -b/2+r, 270)): P += [(cx+r*math.cos(math.radians(a0+90*i/n)), cy+r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
    return P
def rohling(l=L, b=B, h=H, r=.42, k=.26, mulde=.05, schraeg=.055, m='gold', name='barren'):
    """closed, softly rounded cast body: narrower on top, top slightly sunk in the middle"""
    def ring(ein, z):                          # outline drawn in by `ein`
        t = 1+schraeg*(-z/h); rr = max(.02, r-ein*.6); return [(x*t, y*t, z) for x, y in umriss(l-2*ein, b-2*ein, rr)]
    R = []; Z = h/2; W = [i/10 for i in range(11)]
    for s in (.10, .3, .5, .68, .82, .92): R.append([(x*s, y*s, -Z) for x, y, _ in ring(k, -Z)])
    for w in W: a = math.pi/2*w; R.append(ring(k*(1-math.sin(a)), -Z+k*(1-math.cos(a))))
    for w in (.2, .4, .6, .8): R.append(ring(0, -Z+k+(h-2*k)*w))
    for w in W: a = math.pi/2*w; R.append(ring(k*(1-math.cos(a)), Z-k+k*math.sin(a)))
    top = ring(k, Z)
    for s in (.985, .96, .92, .86, .78, .66, .5, .3, .10): R.append([(x*s, y*s, Z-mulde*sm(1., .84, s)) for x, y, _ in top])
    n = len(R[0]); V = [p for q in R for p in q]; F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(R)-1) for j in range(n)]+[tuple(range(n))[::-1], tuple(range((len(R)-1)*n, len(R)*n))]
    return kern._mesh(name, V, F, G(m))
ZIEGE = [(0, .20), (.06, .25), (.075, .44), (.15, .66), (.29, .80), (.44, .80), (.33, .66), (.255, .46), (.215, .24), (.36, .245), (.52, .13), (.37, .045), (.215, .065), (.19, -.12), (.135, -.34), (.105, -.47), (.06, -.60), (0, -.80)]
def ziege(gr=1.15, loc=(0, 0, 0), tief=.05):
    """raised invented emblem: goat head seen from the front (up = +x) plus a frame line"""
    c = bpy.data.curves.new('ziege', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = tief; c.bevel_depth = .028; c.bevel_resolution = 3; c.resolution_u = 8
    def linie(P, art='AUTO'):
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(P)-1); s.use_cyclic_u = True
        for q, p in zip(s.bezier_points, P): q.co = (*p, 0); q.handle_left_type = q.handle_right_type = art
    xy = lambda x, y: (y*gr, -x*gr); linie([xy(*p) for p in ZIEGE]+[xy(-x, y) for x, y in ZIEGE[-2:0:-1]])
    for s in (-1, 1): linie([xy(s*(.105+.045*math.cos(a)*1.0), .005+.026*math.sin(a)+s*0-.3*(.045*math.cos(a))) for a in np.linspace(0, 2*math.pi, 8, endpoint=False)]); linie([xy(s*.045+.018*math.cos(a), -.37+.026*math.sin(a)) for a in np.linspace(0, 2*math.pi, 6, endpoint=False)])
    o = bpy.data.objects.new('ziege', c); bpy.context.scene.collection.objects.link(o); c.materials.append(G('goldrelief')); o.location = loc; bpy.context.view_layer.update(); return mesh(o)
def rahmen(z, l=6.5, b=2.62, r=.30, d=.045):
    P = umriss(l, b, r, 8); c = bpy.data.curves.new('rahmen', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = d; c.bevel_resolution = 4; s = c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u = True
    for q, p in zip(s.points, P): q.co = (*p, z, 1)
    o = bpy.data.objects.new('rahmen', c); bpy.context.scene.collection.objects.link(o); c.materials.append(G('goldrelief')); return mesh(o)
def praegung(ab=None):
    z = H/2-.05; P = umriss(6.5, 2.62, .30, 8); n = len(P); f = kern._mesh('feld', [(x, y, z+h) for h in (-.1, .008) for x, y in P], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], G('goldmatt'), False)
    O = [ziege(1.32, (.15, 0, z+.045)), rahmen(z+.02), f]
    if ab: schnitt(O, *ab, G('goldrelief')); O = [mesh(o) for o in O]
    return O
def kernblock(l=KL, b=KB, h=KH, m='grau'): return rohling(l, b, h, .20, .07, 0, 0, m, 'kern')
def teil(falsch=True, ab=None, emblem=True, hohl=False, spiel=.012):
    """piece of the bar; ab = (point, normal): everything on the side of the normal is gone. Returns [gold.., core]. hohl = without the core"""
    g = rohling(); O = [g]; k = None
    if ab: schnitt(g, *ab, G('goldschnitt'))
    if falsch: w = kernblock(KL+2*spiel, KB+2*spiel, KH+2*spiel, 'goldschnitt'); bohren(g, w)
    if ab or falsch: O = [mesh(g)]
    if falsch: bpy.data.objects.remove(w)
    for o in O: e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(35)
    if falsch and not hohl:
        k = kernblock()
        if ab: p, n = ab; schnitt(k, Vector(p)+Vector(n)*.004, n, G('grauflaeche')); k = mesh(k)
        e = k.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(35)
    if emblem: O += praegung(ab)
    return O+([k] if k else [])
def leg(obs, loc=(0, 0, 0), rot=(0, 0, 0), s=1.):  # group around the local origin
    g = gruppe(obs); g.location = loc; g.rotation_euler = rot; g.scale = (s,)*3; return g
STEHT = Matrix(((0, -1, 0), (0, 0, -1), (1, 0, 0)))   # upright, emblem towards the camera (-y)
def stehend(g): e = gruppe([g]) if g.parent is None else g; g.rotation_euler = STEHT.to_euler(); return g
# ================================================================= tools
def draht_bauen(x=7.): return [schlauch([(-x, 0, 0), (0, 0, 0), (x, 0, 0)], .035, G('stahl'))]
def pruefkopf(kabel=True):
    """probe, contact face at z = 0, axis +z"""
    a = dreh([(0, 0), (.44, 0), (.50, .06), (.50, .95), (.54, 1.0), (.54, 1.12)], G('stahl'), 64); b = dreh([(.54, 1.08), (.66, 1.12), (.70, 1.25), (.70, 1.5), (.65, 1.56), (.65, 1.66), (.70, 1.72), (.70, 1.96), (.65, 2.02), (.65, 2.12), (.70, 2.18), (.70, 3.9), (.62, 4.15), (.34, 4.3), (.30, 4.9), (.16, 5.0), (0, 5.0)], G('griff'), 64, zu=False)
    c = kabel and schlauch([(0, 0, 4.9), (.05, 0, 5.8), (.7, .4, 7.2), (2.4, .9, 8.4), (5.5, 1.2, 9)], .13, G('schwarz')); r = dreh([(.70, 3.2), (.745, 3.24), (.745, 3.42), (.70, 3.46)], licht('ringblau', '#35b8ff', 1.2), 64); return gruppe([a, b, r]+([c] if kabel else []), name='pruefkopf')
def tropfen(r=.5): return kugel(1., (0, 0, 0), G('gel'), (r, r, r), 4, 'gel')
class Welle:
    """wave fronts in the cut plane y = y0. Source above the surface z = oben; path(f) = travelled distance"""
    def __init__(s, x, oben, y0, dicke=.05, winkel=24, vq=1.05, m=None, name='welle'):
        s.x, s.o, s.y, s.d, s.w, s.v = x, oben, y0, dicke, math.radians(winkel), vq; n = 49; s.n = n; s.ob = kern._mesh(name, [(0, i, k) for k in range(4) for i in range(n)], [(a*n+i, a*n+i+1, b*n+i+1, b*n+i) for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)) for i in range(n-1)], m or licht('welleweiss', '#ffffff', 2.4))
    def stell(s, weg, falt, teil='beide', staerke=1.):
        """weg = distance travelled, falt = depth of the mirror. teil: hin | rueck | beide"""
        P = []; r = s.v+weg
        for i in range(s.n):
            u = -1+2*i/(s.n-1); a = u*s.w; d = r*math.cos(a)-s.v; zur = d > falt; z = 2*falt-d if zur else d; ok = 0 < z and weg > 0 and (teil == 'beide' or (teil == 'rueck') == zur); h = s.d*staerke*(1-u**6)*.5 if ok else 0; z = max(z, 0)
            nx, nz = math.sin(a), (math.cos(a) if zur else -math.cos(a)); P.append((s.x+r*math.sin(a), s.o-z, nx*h, nz*h))
        Y = [.3 if nx == 0 and nz == 0 else 0 for _, _, nx, nz in P]; V = [(x+a*nx, s.y+b+c, z+a*nz) for a, b in ((-1, -.03), (1, -.03), (1, .01), (-1, .01)) for (x, z, nx, nz), c in zip(P, Y)]
        s.ob.data.vertices.foreach_set('co', np.array(V, 'f4').ravel()); s.ob.data.update()
class Anzeige:
    """dark screen with a green line; origin = middle of the screen, faces -y"""
    def __init__(s, b=2.5, h=1.7):
        s.b, s.h = b, h; g = [box((b+.36, .34, h+.36), (0, .19, 0), mat('gehaeuse', '#4a545e', .4, lack=.3), r=.12), box((b, .04, h), (0, 0, 0), mat('schirm', '#04130f', .16, lack=.6), r=.015)]
        for i in range(1, 6): g.append(box((.012, .01, h-.1), (-b/2+b*i/6, -.022, 0), licht('netz', '#0c4a38', .8), r=0))
        for i in range(1, 4): g.append(box((b-.1, .01, .012), (0, -.022, -h/2+h*i/4), licht('netz', '#0c4a38', .8), r=0))
        s.k = [zyl(.09, .1, (b/2-.25-i*.3, -.02, -h/2-.09), G('schwarz'), 'y') for i in range(2)]
        n = 160; s.n = n; s.li = kern._mesh('linie', [(i, k, 0) for k in range(2) for i in range(n)], [(i, i+1, n+i+1, n+i) for i in range(n-1)], licht('linie', '#2dff7a', 2.6)); s.ro = kern._mesh('linierot', [(i, k, 0) for k in range(2) for i in range(n)], [(i, i+1, n+i+1, n+i) for i in range(n-1)], licht('linierot', '#ff2418', 3.)); s.gh = kern._mesh('geist', [(i, k, 0) for k in range(2) for i in range(n)], [(i, i+1, n+i+1, n+i) for i in range(n-1) if (i//2) % 2 == 0], licht('geist', '#1f9c58', .9)); s.pu = kugel(.055, (0, -.05, 0), licht('punkt', '#eaffef', 4.), sub=2); s.g = gruppe(g+s.k+[s.li, s.ro, s.gh, s.pu], name='anzeige')
    def stell(s, x, spitzen, rot=(), geist=None):
        """x = 0..1 how far the beam has run; spitzen = [(place 0..1, height 0..1)]; rot = index of the peaks drawn red"""
        b, h, n = s.b-.24, s.h-.4, s.n; u = np.linspace(0, 1, n); q = np.minimum(u, max(x, 1e-4)); form = lambda q, p: np.exp(-((q-p)/.013)**2)-.28*np.exp(-((q-p-.030)/.012)**2)
        y = .012*np.sin(q*310)+sum(a*form(q, p) for p, a in spitzen); X = -b/2+b*q; Z = -h/2+.10+y*(h-.15); dx = np.gradient(X)+1e-9; dz = np.gradient(Z); l = np.hypot(dx, dz)+1e-9; nx, nz = -dz/l*.022, dx/l*.022
        def setz(o, an, yy): a = an.astype(float); o.data.vertices.foreach_set('co', np.stack([np.r_[X-nx*a, X+nx*a], np.full(2*n, yy), np.r_[Z-nz*a, Z+nz*a]], 1).astype('f4').ravel()); o.data.update()
        r = np.zeros(n, bool)
        for i in rot: r |= np.abs(q-spitzen[i][0]) < .055
        if geist: u = np.linspace(geist[0]-.05, geist[0]+.06, n); Xg = -b/2+b*u; Zg = -h/2+.10+geist[1]*form(u, geist[0])*(h-.15); s.gh.data.vertices.foreach_set('co', np.stack([np.r_[Xg-.012, Xg+.012], np.full(2*n, -.030), np.r_[Zg, Zg]], 1).astype('f4').ravel())
        else: s.gh.data.vertices.foreach_set('co', np.zeros(6*n, 'f4'))
        s.gh.data.update(); setz(s.li, ~r, -.035); setz(s.ro, r, -.04); s.pu.location = (X[-1], -.05, Z[-1])
def kamsprung(cam, f, N, a, b, lens):            # hard cut inside the shot
    z = cam.constraints[0].target
    for o, was, v0, v1 in ((cam, 'location', a[0], b[0]), (z, 'location', a[1], b[1]), (cam.data, 'lens', lens, lens)):
        setattr(o, was, v0); o.keyframe_insert(was, frame=f); setattr(o, was, v1); o.keyframe_insert(was, frame=N)
        for c in kurven(o):
            if c.data_path == was:
                for q in c.keyframe_points: q.interpolation = 'CONSTANT' if abs(q.co.x-(f-1)) < .5 else 'SINE'
# ================================================================= shots
def s1(t):          # upright bar, the wire runs through it from top to bottom, the front half tips over: grey
    buehne(6., (0, 0, 0)); karte((15, -7.5, 5), (0, 0, 1), (7, 13), 1.9); karte((13, -9, -7), (0, 0, -2), (5, 5), 1.1); i, g = t.wort('innen'), t.wort('grau')
    hi = leg(teil(True, ((0, 0, 0), (0, 0, 1)), False)); vo = leg(teil(True, ((0, 0, .11), (0, 0, -1)))); stehend(hi); stehend(vo)
    du = kern._mesh('spalt', [(-y*.985, -y0, x*.99) for y0 in (.01, .10) for x, y in umriss(L, B, .42)], [tuple(range(60))[::-1], tuple(range(60, 120))]+[(j, (j+1) % 60, 60+(j+1) % 60, 60+j) for j in range(60)], mat('spaltdunkel', '#191307', .9)); P = umriss(L+.003, B+.003, .42); n = len(P); fu = kern._mesh('naht', [(-y*(1-.0034*k), .004-.118*k, x*(1-.0034*k)) for k in (0, 1) for x, y in P], [(j, (j+1) % n, n+(j+1) % n, n+j) for j in range(n)], G('gold'), False); base = np.array([v.co[:] for v in fu.data.vertices])
    dr = gruppe(draht_bauen()); weg = lambda f: 3.55-7.9*(sm(-14, i-2, f)-sm(-14, i-2, 1))/(1-sm(-14, i-2, 1))
    def lauf(f):
        z = weg(f); V = base.copy(); V[:, 2] = np.minimum(V[:, 2], z); fu.data.vertices.foreach_set('co', V.astype('f4').ravel()); fu.data.update(); fu.hide_render = f > i-3; du.hide_render = f > i-2; dr.location = (.35*math.sin(f*1.9), -.055, z)
    jedes(lauf); sichtbar(alle(dr), 1, i+1)
    A = gruppe([], (0, -.03, -4.0)); vo.parent = A; vo.matrix_parent_inverse = Matrix.Translation((0, .03, 4.0)); key(A, 'rotation_euler', [(1, (0, 0, 0)), (i-2, (0, 0, 0)), (g+1, (math.radians(104), 0, 0)), (g+4, (math.radians(98), 0, 0)), (g+7, (math.radians(104), 0, 0))], 'rein')
    sp = random.Random(4)
    for q in range(26):                          # small gold chips at both ends of the wire
        c = kugel(sp.uniform(.03, .06), m=G('goldrelief'), gr=(1, .5, 1.6), sub=1); f0 = 1+q; sd = sp.choice((-1, 1)); vx, vy = sd*sp.uniform(.04, .12), -sp.uniform(.02, .12)
        for f in range(f0, f0+15): d = f-f0; c.location = (sd*2.0+vx*d, vy*d, weg(f0)+.05*d-.022*d*d); c.rotation_euler = (d*.8, d*.5, 0); c.keyframe_insert('location', frame=f); c.keyframe_insert('rotation_euler', frame=f)
        sichtbar([c], f0, f0+14)
    W = gruppe([hi, A, fu, dr, du]); key(W, 'rotation_euler', [(1, (0, math.radians(-7), math.radians(37))), (i, (0, math.radians(-5), math.radians(24))), (g+3, (0, math.radians(-2), math.radians(5))), (t.N, (0, math.radians(-2), math.radians(1)))])
    kamera([(1, (1.0, -17.2, 2.2), (0, 0, -.35)), (i, (.6, -16.6, 1.8), (0, 0, -.45)), (g+3, (.1, -17.2, 1.2), (0, 0, -.75)), (t.N, (0, -16.3, 1.0), (0, 0, -.35))], 62)
def s2(t):          # exploded: two golden shells, grey core between
    buehne(6.5, (0, 0, 0)); a, w = t.wort('Gold'), t.wort('Wolfram')
    ob = leg(teil(True, ((0, 0, 0), (0, 0, -1)), hohl=True)); un = leg(teil(True, ((0, 0, 0), (0, 0, 1)), False, hohl=True)); ke = leg([kernblock()])
    key(ob, 'location', [(1, (0, 0, .25)), (a-5, (0, 0, .6)), (a+5, (0, 0, 3.0)), (t.N, (0, 0, 3.15))], 'raus'); key(un, 'location', [(1, (0, 0, -.25)), (a-5, (0, 0, -.6)), (a+5, (0, 0, -3.0)), (t.N, (0, 0, -3.15))], 'raus')
    key(ob, 'rotation_euler', [(1, (0, 0, 0)), (a+5, (math.radians(16), 0, 0)), (t.N, (math.radians(20), 0, 0))]); key(ke, 'rotation_euler', [(1, (0, 0, 0)), (w-3, (0, 0, 0)), (w+13, (0, 0, math.radians(90))), (t.N, (0, 0, math.radians(97)))], 'federnd'); key(ke, 'scale', [(1, (1, 1, 1)), (w-3, (1, 1, 1)), (w+8, (1.12,)*3)])
    W = gruppe([ob, un, ke], (0, 0, .7)); key(W, 'rotation_euler', [(1, (0, 0, math.radians(-62))), (t.N, (0, 0, math.radians(-28)))], 'linear')
    kamera([(1, (0, -22.5, 8.2), (.25, 0, .1)), (a+5, (0, -27, 9), (0, 0, -.3)), (t.N, (0, -26, 8.2), (0, 0, -.3))], 60)
def s3(t):          # balance: true bar left, false bar right
    buehne(9, (0, 0, 3)); w, k = t.wort('Waage'), t.wort('kaum'); Z0 = 7.2; A = 3.75; me = G('messing')
    tisch(-1.6, 8.5); dreh([(0, -1.6), (2.0, -1.6), (2.0, -1.4), (1.5, -1.15), (.55, -.9), (.32, -.2), (.28, 3), (.40, 3.3), (.28, 3.6), (.26, Z0-.5), (.45, Z0-.35), (.45, Z0-.1), (0, Z0-.1)], me, 96, loc=(0, 1.6, 0))
    pl = flaeche(lambda u, v: ((2.2+1.0*v)*math.sin((u-.5)*1.35), 1.0, Z0+(2.2+1.0*v)*math.cos((u-.5)*1.35)), 40, 6, mat('skala', '#fbf7ea', .5)); so = pl.modifiers.new('d', 'SOLIDIFY'); so.thickness = .12
    for j in range(-6, 7): a = j*.085; q = box((.045 if j else .08, .03, .34 if j % 3 else .5), (2.92*math.sin(a), .92, Z0+2.92*math.cos(a)), licht('strichrot', '#d8141c', .7) if not j else mat('strich', '#20252b', .5), r=0); q.rotation_euler = (0, a, 0)
    box((.3, 1.0, .3), (0, 1.3, Z0+.0), me, r=.08); box((.22, .3, 2.6), (0, 1.25, Z0+1.2), me, r=.06)
    P = [(-A-.25, -.10), (-A, -.20), (-1.6, -.26), (-.55, -.42), (0, -.5), (.55, -.42), (1.6, -.26), (A, -.20), (A+.25, -.10), (A+.25, .10), (A, .2), (1.6, .30), (.55, .46), (0, .5), (-.55, .46), (-1.6, .30), (-A, .2), (-A-.25, .10)]
    n = len(P); ba = kern._mesh('balken', [(x, y, z) for y in (-.16, .16) for x, z in P], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, n+i, n+(i+1) % n, (i+1) % n) for i in range(n)], me, False); fase(ba, .05)
    ze = dreh([(0, .3), (.09, .3), (.075, 1.2), (.02, 2.75), (0, 2.8)], G('schwarz'), 24, loc=(0, -.05, 0)); na = zyl(.26, .6, (0, 0, 0), G('stahl'), 'y'); BA = gruppe([ba, ze, na]); BA.location = (0, .3, Z0)
    S = []
    for sd in (-1, 1):
        pan = dreh([(0, -.12), (2.6, -.12), (2.95, .10), (3.05, .42), (3.12, .46), (3.12, .54), (3.0, .54), (2.88, .16), (2.55, 0), (0, 0)], me, 128); ob = [pan, zyl(.1, .5, (0, 0, Z0), G('stahl'), 'y')]
        for a in (90, 210, 330): p = Vector((3.05*math.cos(math.radians(a)), 3.05*math.sin(math.radians(a)), .5)); ob.append(schlauch([(0, 0, Z0), p], .045, G('stahl')))
        S.append(gruppe(ob))
    def barr(f): r = leg(teil(f, ((-.4, 0, 0), (1, 0, 0)))); r.rotation_euler = (0, 0, -math.pi/2); return r    # cut face towards the camera
    li, re = barr(False), barr(True)
    def lauf(f):
        w0 = w+1; an = 7.5 if f < w0 else .75+6.75*math.exp(-(f-w0)/5.2)*math.cos((f-w0)*.42); a = math.radians(-an); BA.rotation_euler = (0, a, 0); pos = []
        for sd, g in zip((-1, 1), S): x, z = sd*A*math.cos(a), -sd*A*math.sin(a); g.location = (x, .3, z); pos.append((x, z)); g.rotation_euler = (0, math.radians(2.2)*math.sin(f*.5+sd)*math.exp(-max(0, f-w0)/9), 0)
        li.location = (pos[0][0], -1.9, pos[0][1]+H/2); d = min(1, (f-1)/(w0-1)); re.location = (pos[1][0], -1.9, pos[1][1]+H/2+.85*(1-d*d))      # bars stand in the middle of the pans, the rear thread runs behind them; the right one drops from between the threads
    jedes(lauf)
    kamera([(1, (1.5, -45, 9.5), (0, 0, 2.0)), (w+3, (1.0, -43, 8.5), (0, 0, 2.1)), (t.N, (0, -39, 7.5), (0, 0, 2.7))], 60)
def s4(t):          # three cubes of the same size drop on rubber
    buehne(8, (0, 0, 2)); g, fa = t.wort('Größe'), t.wort('fast'); X = (-4.15, 0, 4.15); tisch(0, 10.5); gu = mat('gummiblau', '#39b6ee', .45, lack=.2); D = (1.25, 1.25, .48); O = []
    for x, m, d in zip(X, ('goldschnitt', 'grau', 'stahl'), D):
        P = umriss(3.7, 3.7, .5, 8); n = len(P); Z = np.linspace(0, 3, 17); V = []; r = .18
        for z in Z: e = r*(1-math.sqrt(max(0, 1-(1-min(1, min(z, 3-z)/r))**2))); V += [(a*(1-e/1.85), b*(1-e/1.85), z) for a, b in P]
        k = kern._mesh('kissen', V, [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(16) for i in range(n)]+[tuple(range(n))[::-1], tuple(range(16*n, 17*n))], gu); k.location.x = x; bas = np.array(V)
        w = box((3, 3, 3), (x, 0, 0), G({'goldschnitt': 'gold'}.get(m, m)), r=.16); w.rotation_euler = (0, 0, 0); O.append((w, k, bas, d, x))
    def lauf(f):
        for i, (w, k, bas, d, x) in enumerate(O):
            u = f-g; tief = 0 if u < 0 else d*(1-math.exp(-u/2.6)*math.cos(u*.55)); V = bas.copy(); q = tief/3; v = bas[:, 2]/3; bau = 1+.42*q*np.sin(np.pi*v)**.8+.06*q; V[:, 0] *= bau; V[:, 1] *= bau; V[:, 2] *= 1-q; k.data.vertices.foreach_set('co', V.astype('f4').ravel()); k.data.update()
            h = 0 if u >= 0 else min(5.2, .030*u*u+.05*-u); w.location.z = 3-tief+1.5+h; w.rotation_euler = (math.radians(1.5)*math.sin(f*.2+i)*(u < 0), 0, math.radians(14)+math.radians(5)*math.sin(f*.13+i)*min(1, h/3))
    jedes(lauf)
    y = -1.9; z = 3-1.25+3; ln = [box((.5, .05, .07), (-5.7+i*.76, y-.1, z+.02), licht('strichweiss', '#ffffff', 2.2), r=.01) for i in range(16)]
    for i, q in enumerate(ln): key(q, 'scale', [(1, (0, 0, 0)), (fa-6+i//2, (0, 0, 0)), (fa-3+i//2, (1, 1, 1))], 'federnd')
    kamera([(1, (4, -42, 8.5), (0, 0, 2.4)), (g+3, (2.5, -41, 7.5), (0, 0, 1.9)), (fa+6, (-1.5, -38, 7), (-.1, 0, 1.6)), (t.N, (-3, -36.5, 6.6), (-.1, 0, 1.6))], 60)
def s5(t):          # magnet comes, touches, leaves empty; only the paper clip jumps
    buehne(6, (0, 0, 1)); m, ni, n2 = t.wort('Magnet'), t.wort('nichts'), t.wort('nicht'); tisch(-H/2, 7.5); ba = leg(teil(True, ((2.2, 0, 0), (1, 0, 0)))); ba.rotation_euler = (0, 0, math.radians(-128)); ba.location = (-1.0, 1.4, 0)
    ro = mat('magnetrot', '#e01f22', .28, lack=.6); bl = G('stahl'); R = 1.15; d = .42
    def bogen(a0, a1, z0=None, mm=ro):          # square bar bent into a horse shoe
        Q = []
        if z0 is not None: Q += [(R*math.cos(0), z0[0]), (R*math.cos(0), z0[1])]
        return Q
    pfad = [(R, z) for z in np.linspace(.9, 2.6, 8)]+[(R*math.cos(a), 2.6+R*1.12*math.sin(a)) for a in np.linspace(0, math.pi, 40)[1:-1]]+[(-R, z) for z in np.linspace(2.6, .9, 8)]
    def band(P, mm):
        P = np.array(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([-T[:, 1], T[:, 0]], 1); q = umriss(2*d, 2*d, .10, 3); n = len(q); V = [(p[0]+nn[0]*a, b, p[1]+nn[1]*a) for p, nn in zip(P, N) for a, b in q]; return kern._mesh('magnet', V, [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(P)-1) for j in range(n)]+[tuple(range(n))[::-1], tuple(range((len(P)-1)*n, len(P)*n))], mm)
    def glatt(o): e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(38); return o
    b2 = bmesh.new; o1 = band(pfad, ro); pol = [band([(s*R, z) for z in np.linspace(0, .9, 5)], bl) for s in (-1, 1)]
    for o in [o1]+pol: q = bmesh.new(); q.from_mesh(o.data); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(o.data); q.free(); glatt(o)
    fa = schlauch([(0, 0, 4.25), (0, 0, 9), (0, 0, 22)], .035, mat('faden', '#f7f3e8', .8)); oe = rohr(.26, .16, .14, (0, 0, 4.42), bl, 'y', 32); MG = gruppe(o1 and [o1]+pol+[fa, oe]); mx = Vector((-.75, .75, H/2+.02))
    key(MG, 'location', [(1, mx+Vector((.4, 0, 2.6))), (m+3, mx+Vector((0, 0, .02))), (m+5, mx+Vector((0, 0, .16))), (m+7, mx+Vector((0, 0, 0))), (n2-7, mx), (n2+8, mx+Vector((.35, -.4, 2.3))), (t.N, mx+Vector((.35, -.4, 2.45)))], 'weich'); key(MG, 'rotation_euler', [(1, (0, math.radians(7), math.radians(24))), (m+3, (0, 0, math.radians(18))), (n2-7, (0, 0, math.radians(18))), (n2, (0, math.radians(-5), math.radians(22))), (n2+6, (0, math.radians(5), math.radians(26))), (t.N, (0, math.radians(-2), math.radians(24)))])
    kl = [(-.32, 0, -.9), (-.32, 0, .95), (-.16, 0, 1.18), (0, 0, 1.22), (.16, 0, 1.18), (.32, 0, .95), (.32, 0, -1.1), (.20, .02, -1.38), (.02, .03, -1.45), (-.16, .02, -1.38), (-.22, .03, -1.1), (-.22, .03, .6), (-.12, .03, .82), (0, .03, .86), (.12, .03, .82), (.2, .03, .6), (.2, .03, -.7)]
    cl = schlauch(kl, .05, G('stahl')); K = gruppe([cl]); a = Vector((2.25, -2.9, -H/2+.06)); f0 = n2+1
    def lauf(f):
        u = sm(f0, f0+5, f)**1.5; bpy.context.view_layer.update(); zi = MG.matrix_world @ Vector((R, -.1, -1.05)); zi = MGp(f) @ Vector((R, -d-.02, -.55)); K.location = a.lerp(zi, u)+Vector((0, -1.2*math.sin(math.pi*u), .06*math.sin(f*2.2)*(f0-7 < f < f0)))
        A = Euler((math.radians(-90), 0, math.radians(35))).to_quaternion(); Bq = Euler((0, math.radians(8+5*math.sin(f*.5)), math.radians(24))).to_quaternion(); K.rotation_mode = 'QUATERNION'; K.rotation_quaternion = A.slerp(Bq, u)
    cu = {(c.data_path, c.array_index): c for c in kurven(MG)}
    def MGp(f): return Matrix.Translation([cu['location', i].evaluate(f) for i in range(3)]) @ Euler([cu['rotation_euler', i].evaluate(f) for i in range(3)]).to_matrix().to_4x4()
    jedes(lauf)
    kamera([(1, (2.2, -23, 7.2), (.1, 0, 2.2)), (m+6, (1.6, -21.5, 6.2), (.0, 0, 1.5)), (n2-6, (1.4, -20.8, 5.8), (-.1, 0, 1.4)), (t.N, (1.0, -21.5, 5.6), (-.1, 0, 2.0))], 60)
def s6(t):          # section: the light of a hand-held device ends in the golden skin
    buehne(4.5, (0, 0, 0)); se, ha = t.wort('sehen'), t.wort('Haut'); leg(teil(True, ((0, 0, 0), (0, -1, 0)), emblem=False)); gr = mat('geraet', '#a7b0b8', .42, lack=.25); du = G('griff')
    zo = H/2-.05; k = [box((1.9, 1.5, 2.3), (0, .55, 2.75), gr, r=.28), box((1.96, 1.2, .5), (0, .55, 2.6), du, r=.16), dreh([(.36, 0), (.42, .02), (.62, .75), (.78, 1.05), (.78, 1.3), (.30, 1.3), (.30, .5)], du, 64, loc=(0, .55, .5)), box((1.25, .1, .85), (0, -.22, 3.25), mat('schirm', '#04130f', .16, lack=.6), r=.05), box((.75, .7, 3.2), (.9, .8, 4.6), du, r=.25)]; k[-1].rotation_euler = (0, math.radians(38), 0)
    ba = [box((.16, .03, .12+.09*i), (-.42+.21*i, -.29, 3.03+.045*i), licht('linie', '#2dff7a', 2.2), r=.01) for i in range(5)]
    for i, q in enumerate(ba): key(q, 'scale', [(1, (1, 1, .2)), (ha+i, (1, 1, .2)), (ha+3+i, (1, 1, 1))], 'federnd')
    GG = gruppe(k+ba); key(GG, 'location', [(1, (.5, 0, 1.6)), (t.wort('Geräte'), (0, 0, zo+.0)), (t.N, (0, 0, zo))])
    ke = dreh([(.30, 0), (.40, .62), (0, .62), (0, 0)][:2]+[(.30, .62), (.22, 0)], schein('strahl', '#48d2ff', 3.2, .55), 64, loc=(0, .0, zo)); ke.scale = (0, 0, 0); ke.location = (0, .55, zo+.0)
    n = 60; fl = kern._mesh('fleck', [(i, k, 0) for k in range(2) for i in range(n)], [(i, i+1, n+i+1, n+i) for i in range(n-1)], licht('fleckblau', '#38ccff', 2.6)); f2 = kern._mesh('fleck2', [(i, k, 0) for k in range(2) for i in range(n)], [(i, i+1, n+i+1, n+i) for i in range(n-1)], licht('fleckhell', '#e6fbff', 3.2))
    u = np.linspace(-1, 1, n)
    def lauf(f):
        a = sm(se-1, se+5, f); b = .35+3.0*sm(ha-9, ha+5, f); fl_ = .92+.08*math.sin(f*1.7); tief = (HAUT-.06)*a
        for o, s, y in ((fl, 1., -.012), (f2, .42, -.018)): h = tief*s*fl_*(1-np.abs(u)**(3 if s == 1 else 2)); X = u*b*(1 if s == 1 else .8); o.data.vertices.foreach_set('co', np.stack([np.r_[X, X], np.full(2*n, y), np.r_[np.full(n, zo-.012), zo-.012-h]], 1).astype('f4').ravel()); o.data.update()
        L1.data.energy = 120*a
    d = bpy.data.lights.new('blau', 'POINT'); d.color = rgb('#48c8ff'); d.shadow_soft_size = .15; L1 = bpy.data.objects.new('blau', d); bpy.context.scene.collection.objects.link(L1); L1.location = (0, -.55, zo+.35); L1.visible_camera = False
    lk = [schlauch([(x*.2, -.03, zo+.95), (x*.42, -.03, zo+.02)], .05, licht('fleckblau')) for x in ()]
    st = [kern._mesh('strahl', [(-.32, -.03, 0), (.32, -.03, 0), (.42, -.03, 1), (-.42, -.03, 1)], [(0, 1, 2, 3)], schein('strahl', '#48d2ff', 3.2, .55))]; st[0].location = (0, 0, zo)
    key(st[0], 'scale', [(1, (1, 1, 0)), (se-2, (1, 1, 0)), (se+3, (1, 1, .5))], 'raus')
    jedes(lauf); kamera([(1, (.8, -17, 4.2), (0, 0, 1.6)), (se, (.4, -14.5, 2.2), (0, 0, .75)), (ha, (.2, -11.5, .9), (0, 0, -.05)), (t.N, (.1, -10.6, .5), (0, 0, -.25))], 60)
PX = -2.2; TZ = H/2-.05                       # place of the probe, height of the surface under it
def pruefstand(falsch, y=0.):
    return leg(teil(falsch, ((0, 0, 0), (0, -1, 0)), emblem=False))
def anzeige_hin():
    a = Anzeige(); a.g.location = (-.05, .5, TZ+1.55); box((.22, .22, .7), (-.05, .8, TZ+.36), G('schwarz'), r=.05); zyl(.6, .12, (-.05, .9, TZ+.06), G('schwarz')); return a
KN = ((-1.0, -18.2, 2.8), (-1.15, 0, .75))
def wellen(n=3, m=None, name='w', winkel=20): return [Welle(PX, TZ, 0., .06-.012*i, winkel, 1.25, m, name) for i in range(n)]
def s8(t):          # probe, gel, sound into real gold
    buehne(4.5, (0, 0, .5)); sc, ul = t.wort('schickt'), t.wort('Ultraschall'); pruefstand(False); p = pruefkopf(); tr = tropfen(); h = folge
    key(p, 'location', [(1, (PX, 0, TZ+1.5)), (sc-2, (PX, 0, TZ+.62)), (sc+5, (PX, 0, TZ+.05)), (t.N, (PX, 0, TZ+.05))], 'weich')
    W1 = [wellen(3, name=f'w{j}') for j in range(3)]; tief = TZ+H/2
    def lauf(f):
        q = sm(sc-1, sc+5, f); wob = 1+.05*math.sin(f*.9)*(1-q); tr.scale = ((.36+.42*q)*wob, (.36+.42*q)*wob, (.42-.36*q)/wob); tr.location = (PX, 0, TZ+.36-.32*q)
        for j, S in enumerate(W1):
            for i, w in enumerate(S): w.stell((f-ul-j*14)*.062-i*.17, tief, 'hin')
    jedes(lauf); kamera([(1, (-.6, -16.5, 4.8), (PX+.6, 0, 1.7)), (ul-2, (-1, -14.5, 3.0), (PX+.6, 0, 1.0)), (t.N, (PX+.9, -11.6, 1.6), (PX+.5, 0, .05))], 60)
def echo(t, falsch, f0, v, rein=None, rot=None):
    """common picture of s9 and s10: same speed axis on the screen, the height of the peak and its place come from the wave"""
    a = anzeige_hin(); p = pruefkopf(); p.location = (PX, 0, TZ+.05); g = tropfen(); g.scale = (.78, .78, .06); g.location = (PX, 0, TZ+.04); tief = TZ+H/2; T0 = .10; sk = .72/(2*tief); W = wellen(3); R = wellen(3, licht('wellerot', '#ff1a10', 2.6), 'r') if falsch else []; kt = TZ-KH/2
    def lauf(f):
        s = v(f)
        for i, w in enumerate(W): w.stell(s-i*.16, tief, staerke=.6 if falsch and s > kt else 1.)
        for i, w in enumerate(R): w.stell(s-i*.16, kt, 'rueck', 1.7)
        sp = [(T0, .55)]+([(T0+2*kt*sk, .95)] if falsch else [])+[(T0+2*tief*sk, .40 if falsch else .95)]
        a.stell(0 if s < -.2 else min(1, T0+s*sk) if s > 0 else T0*(1+s/.2), sp, (1,) if falsch and rot and f >= rot else (), (T0+2*tief*sk, .95) if falsch else None)
    jedes(lauf); return a
def s9(t):          # real gold: one late echo
    buehne(4.5, (0, 0, .5)); pruefstand(False); e, h = t.wort('Echo'), t.wort('hinten'); tief = TZ+H/2
    v = lambda f: -.2+(tief+.2)*(f-1)/(e-1) if f < e else tief+tief*(f-e)/(h+2-e) if f < h+2 else 2*tief+(f-h-2)*.05
    echo(t, False, 1, v); kamera([(1, (PX+.9, -12.6, 1.8), (PX+.6, 0, .2)), (12, *KN), (t.N, (-1.05, -17.4, 2.6), (-1.15, 0, .75))], 60)
def s10(t):         # false bar slides in: early red echo from the core
    buehne(4.5, (0, 0, .5)); fa, vo, k = t.wort('falschen'), t.wort('vorher'), t.wort('Kern'); alt, neu = pruefstand(False), pruefstand(True); kt = TZ-KH/2; tief = TZ+H/2
    key(alt, 'location', [(1, (0, 0, 0)), (fa+9, (-9.5, 0, 0))], 'weich'); key(neu, 'location', [(1, (9.5, 0, 0)), (fa+9, (0, 0, 0))], 'weich'); sichtbar(alle(alt), 1, fa+9)
    st = vo-8; v = lambda f: -.2 if f < st else -.2+(kt+.2)*(f-st)/8 if f < vo else kt+(f-vo)*kt/9 if f < vo+9 else 2*kt+(f-vo-9)*.060
    echo(t, True, st, v, rot=vo+8); rk = kern._mesh('grenze', [(x, -.02, KH/2+z) for z in (-.022, .022) for x in np.linspace(-KL/2, KL/2, 60)], [(i, i+1, 61+i, 60+i) for i in range(59)], licht('grenzerot', '#ff1a10', 2.4)); key(rk, 'scale', [(1, (0, 1, 0)), (vo-1, (0, 1, 0)), (vo+2, (1, 1, 1))], 'raus'); rk.location.z = 0
    kamera([(1, (-1.05, -17.4, 2.6), (-1.15, 0, .75)), (vo-3, *KN), (k, (-1.1, -16.4, 2.2), (-1.15, 0, .70)), (t.N, (-1.1, -16.0, 2.1), (-1.15, 0, .70))], 60)
def stab(x, m, mi, l=16.):                       # upright rod with an open channel towards the camera
    ra, ri = 1.45, .98; a0 = math.radians(40); P = [(ra*math.sin(a), ra*math.cos(a)) for a in np.linspace(a0-math.pi, math.pi-a0, 49)]; Q = [(ri*math.sin(a), ri*math.cos(a)) for a in np.linspace(math.pi-a0*1.2, a0*1.2-math.pi, 49)]; R = P+Q; n = len(R)
    Z = [-l/2, l/2]; o = kern._mesh('stab', [(a, b, z) for z in Z for a, b in R], [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[(i, i+1, n-2-i, n-1-i) for i in range(48)]+[(n+i+1, n+i, 2*n-1-i, 2*n-2-i) for i in range(48)], G(m)); o.data.materials.append(G(mi))
    for i, p in enumerate(o.data.polygons[:n]): p.material_index = int(i >= 48)
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(35); o.location.x = x; return o
def s11(t):         # current: first through the bar, then the race in two rods
    buehne(6, (0, 0, 0)); s, v, w, le, sch = t.wort('Strom'), t.wort('verraten'), t.wort('Wolfram'), t.wort('leitet'), t.wort('schlechter'); ge = licht('ladung', '#ffe93a', 2.6); rng = random.Random(3)
    # part 1: measuring tips on the false bar, charges run through skin and core
    b = leg(teil(True, ((0, 0, 0), (0, -1, 0)), emblem=False)); sp = []
    for sd, f in ((-1, '#e0262a'), (1, '#20242a')):
        q = gruppe([dreh([(0, 0), (.05, .06), (.13, .5), (.13, 1.1)], G('stahl'), 32), dreh([(.13, 1.0), (.34, 1.1), (.40, 1.3), (.34, 1.5), (.38, 1.8), (.38, 4.4), (.2, 4.7), (0, 4.7)], mat('spitze'+f, f, .35, lack=.4), 48), schlauch([(0, 0, 4.6), (sd*.1, 0, 5.6), (sd*1.2, .3, 7.5), (sd*3, .5, 10)], .13, mat('spitze'+f, f, .35, lack=.4))]); q.rotation_euler = (0, math.radians(sd*20), 0); sp.append(q); key(q, 'location', [(1, (sd*1.9, .02, TZ+1.0)), (s-1, (sd*1.9, .02, TZ))], 'rein')
    T1 = [kugel(.075, m=ge, sub=2) for _ in range(46)]; U1 = [(rng.random(), rng.uniform(-.09, .09), rng.random() < .62, rng.uniform(-.5, .5)) for _ in T1]
    X = 1.75; r1, r2 = stab(-X, 'gold', 'goldschnitt'), stab(X, 'grau', 'grauflaeche'); atom = [mat('atomgold', '#d98a12', .3, .5, lack=.3), mat('atomgrau', '#5a6068', .4, .4, lack=.2)]; AT = []
    for sd, m in zip((-1, 1), atom):
        for i in range(27):
            for j in ((-1, 0, 1) if i % 2 else (-.5, .5)): AT.append(kugel(.17, (sd*X+j*.56, .60, -7.8+i*.6), m, sub=3))
    T2 = [(kugel(.125, m=ge, sub=2), sd, rng.random(), rng.uniform(-.62, .62), rng.random()*6) for sd in (-1, 1) for _ in range(34)]; f1 = w; sichtbar(alle(b)+[o for q in sp for o in alle(q)]+T1, 1, f1-1); sichtbar([r1, r2]+AT+[q[0] for q in T2], f1, 999)
    hin = lambda f: 0 if f < f1 else (f-f1)*.24                                                # distance in gold; tungsten 18/45 of it
    def lauf(f):
        for o, (u, dz, haut, k) in zip(T1, U1):
            q = (u+(0 if f < s else (f-s)*(.030 if haut else .012))) % 1; x = -1.9+3.8*q; e = min(1, q/.08, (1-q)/.08); tz = TZ-.13-dz*.8 if haut else TZ-.13-(.75+k*.5)*math.sin(math.pi*q)**.6; o.location = (x, -.06, tz); a = e*(sm(s-2, s+3, f)); o.scale = (a, a, a)
        for o, sd, u, x, ph in T2:
            g = hin(f)*(1 if sd < 0 else .4); z = -8+(u*16+g) % 16; st = .10 if sd < 0 else .20; o.location = (sd*X+x+st*math.sin(z*(2.1 if sd < 0 else 5)+ph), -.15+.25*math.cos(z*3+ph), z)
            zit = 1+(.12 if sd > 0 else 0)*math.sin(f*2.3+ph); o.scale = (zit, zit, zit*(2.3 if sd < 0 else 1.))
    jedes(lauf); c = kamera([(1, (.6, -20.5, 3.6), (0, 0, 1.4)), (f1-1, (.1, -16.8, 2.4), (0, 0, .9))], 60); kamsprung(c, f1, t.N, ((3.0, -23.5, -2.2), (0, 0, -1.2)), ((-2.2, -20.5, 2.6), (0, 0, .6)), 60)

# ================================================================= people (metres)
def faerbe(o, farbe):                            # gives a garment another colour, keeps the weave
    for i, m in enumerate(o.data.materials):
        m = m.copy(); o.data.materials[i] = m; p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); s = p.inputs['Base Color']; L_ = m.node_tree.links
        for l in list(s.links): L_.remove(l)
        s.default_value = (*rgb(farbe), 1)
def kopfhoerer_an(h, e):
    c = Vector((e[0], e[1]+.098, e[2]-.010)); dg = bpy.context.evaluated_depsgraph_get(); V = []
    for o in bpy.data.objects:                   # measure the head at ear height: the cups sit where the ears are
        if o.type == 'MESH' and o.name.startswith('karim') and not o.hide_render:
            ev = o.evaluated_get(dg); me = ev.to_mesh(); V += [q for q in (ev.matrix_world @ v.co for v in me.vertices) if abs(q.x-c.x) < .13 and abs(q.y-c.y) < .05 and c.z-.03 < q.z < c.z+.20]; ev.to_mesh_clear()
    X_ = [q.x for q in V if q.z < c.z+.03]; hb = (max(X_)-min(X_))/2; c.x = (max(X_)+min(X_))/2; ho = max(q.z for q in V)-c.z; print('KOPF', hb, ho, c[:], e[:])
    sw = mat('kh', '#20262d', .4, lack=.3); O = [schlauch([(c.x+(hb+.006)*math.cos(a), c.y, c.z+.02+(ho-.012)*math.sin(a)) for a in np.linspace(0, math.pi, 15)], .0095, sw)]
    for s in (-1, 1): O += [dreh([(0, 0), (.030, 0), (.036, .006), (.036, .020), (.030, .027), (0, .028)], sw, 48, loc=(c.x+s*(hb+.002), c.y, c.z), achse='x'), dreh([(0, .0), (.031, 0), (.034, .008), (.030, .014), (0, .014)], mat('polster', '#3c4650', .8), 48, loc=(c.x+s*(hb-.006), c.y, c.z), achse='x'), dreh([(0, 0), (.018, 0), (.018, .002), (0, .002)], licht('khblau', '#35b8ff', 1.1), 32, loc=(c.x+s*(hb+.031), c.y, c.z), achse='x')]
    for o in O[1:]:
        if o.location.x < c.x: o.rotation_euler = (0, -math.pi/2, 0)
    g = gruppe(O, tuple(c)); bpy.context.view_layer.update(); k = g.constraints.new('CHILD_OF'); k.target = h.rig; k.subtarget = 'head'; b = h.rig.pose.bones['head']; k.inverse_matrix = (h.rig.matrix_world @ b.matrix).inverted(); return g
def quader(m, h): m, h = np.array(m), np.array(h); return lambda P: (lambda q: np.linalg.norm(np.maximum(q, 0), axis=-1)+np.minimum(q.max(-1), 0))(np.abs(P-m)-h)
def zylinder(r, z0, z1): return lambda P: (lambda a, b: np.hypot(np.maximum(a, 0), np.maximum(b, 0))+np.minimum(np.maximum(a, b), 0))(np.hypot(P[..., 0], P[..., 1])-r, np.abs(P[..., 2]-(z0+z1)/2)-(z1-z0)/2)
def greife(h, prop, arm, org, ziele, ding, rest=(), frei={}, spiel=.03, fest=2.):
    """The right hand really holds the prop: finger joints, place and tilt are solved so that the finger tips lie ON the surface and no part of the hand is inside of it.
    arm = arm data, org = origin of the prop seen from the palm centre (world axes, metres), ziele {finger 1-5: point beside the surface, prop axes}, ding / rest = distance functions. Returns the solved arm data"""
    import motion as Mo; from scipy.optimize import minimize; f, pl, ac, c = (np.array(v) for v in Mo._hand_axes(h, 'R')); FA = Mo._finger_axes(h, 'R'); B = h.rig.data.bones; H_ = {k: np.array([*(B[f'finger{k}-{j}.R'].head_local for j in (1, 2, 3)), B[f'finger{k}-3.R'].tail_local]) for k in range(1, 6)}; w = np.array(B['wrist.R'].head_local)
    rot = lambda ax, a: (lambda x, K: np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K @ K)(ax, np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])); AX = {k: [np.array(FA[f'finger{k}-{j}.R']) for j in (1, 2, 3)] for k in range(1, 6)}; IN = np.array(FA['in'])
    fr = lambda a, b: (lambda x, y: np.stack([x, np.cross(y, x), y], 1))(*(lambda x, y: (x, (y-x*(x @ y))/np.linalg.norm(y-x*(x @ y))))(a/np.linalg.norm(a), b)); D0 = fr(np.array(arm['dir'], float)*(-1, 1, 1), np.array(arm['palm'], float)*(-1, 1, 1)) @ fr(f, pl).T
    RAD = {k: np.array([.0100, .0088, .0080, .0070]) if k > 1 else np.array([.0125, .0105, .0095, .0080]) for k in range(1, 6)}; N0 = {1: (0, .2, .3, .3), 2: (0, .6, .7, .4), 3: (0, .65, .75, .45), 4: (0, .7, .8, .5), 5: (0, .75, .85, .5)} | frei; T_ = np.linspace(0, 1, 6)
    Q = np.array([c+f*u+ac*v-pl*.004 for u in (-.05, -.03, -.01, .01) for v in (-.03, -.01, .01, .03)])       # palm
    def kette(k, q):
        R = rot(IN if k == 1 else pl, q[0]) @ rot(AX[k][0], q[1]); P = [H_[k][0], H_[k][0]+R @ (H_[k][1]-H_[k][0])]; R = R @ rot(AX[k][1], q[2]); P.append(P[-1]+R @ (H_[k][2]-H_[k][1])); R = R @ rot(AX[k][2], q[3]); P.append(P[-1]+R @ (H_[k][3]-H_[k][2])); return np.array(P)
    def lage(x): D = rot(np.array((1., 0, 0)), x[3]) @ rot(np.array((0, 1., 0)), x[4]) @ rot(np.array((0, 0, 1.)), x[5]) @ D0; return D, np.array(org)+x[:3]*.01
    def kosten(x, zeig=False):
        D, o = lage(x); welt = lambda P: (P-c) @ D.T-o; e = .15*np.sum(x[:3]**2)*(.01/spiel)**2+fest*np.sum(x[3:6]**2); al = lambda P: np.min([g(P) for g in (ding, *rest)], 0); e += 4e4*np.sum(np.maximum(0, .009-al(welt(Q)))**2)
        for k in range(1, 6):
            q = x[6+(k-1)*4:10+(k-1)*4]; P = welt(kette(k, q)); S = np.concatenate([P[i]+(P[i+1]-P[i])*T_[:, None] for i in range(3)]); r = np.concatenate([RAD[k][i]+(RAD[k][i+1]-RAD[k][i])*T_ for i in range(3)]); d = al(S)-r; e += 1e5*np.sum(np.minimum(0, d)**2)+.08*np.sum((q-N0[k])**2)+.3*q[0]**2+.3*(q[3]-.6*q[2])**2*(k > 1)
            if k in ziele: be = (ding(S)-r)[-6:].min(); e += 3e5*be**2+4e3*np.sum((S[-2]-np.array(ziele[k]))**2)
            if zeig: print('  Finger', k, 'Abstand zum Ding mm', round(float((ding(S)-r)[-6:].min())*1000, 1), 'tiefster Punkt', round(float(d.min())*1000, 1), 'Winkel', [round(math.degrees(v)) for v in q])
        return e
    lo, hi = [], []
    for k in range(1, 6): lo += [-.5, -.5, -.1, -.1] if k == 1 else [-.22, -.15, 0, 0]; hi += [.8, .8, .9, 1.1] if k == 1 else [.22, 1.5, 1.75, 1.1]
    r = minimize(kosten, np.clip([0]*6+[v for k in range(1, 6) for v in N0[k]], [-9]*6+lo, [9]*6+hi), bounds=[(-spiel*100, spiel*100)]*3+[(-.6, .6)]*3+list(zip(lo, hi)), method='L-BFGS-B', options=dict(maxiter=400, maxfun=60000)); x = r.x; D, o = lage(x); print('GRIFF', h.name, round(float(r.fun), 2), 'Lage', [round(float(v), 3) for v in o], 'Drehung', [round(math.degrees(v)) for v in x[3:6]]); kosten(x, True)
    F_ = {}
    for k in range(1, 6):
        q = x[6+(k-1)*4:10+(k-1)*4]
        for j, M_ in enumerate((rot(IN if k == 1 else pl, q[0]) @ rot(AX[k][0], q[1]), rot(AX[k][1], q[2]), rot(AX[k][2], q[3]))): F_[f'finger{k}-{j+1}.R'] = Matrix(M_.tolist())
    h._festgriff = F_
    if not hasattr(Mo, '_arm_alt'):
        Mo._arm_alt = Mo._apply_arm
        def neu(h_, P, s, *a, **k_):
            z = Mo._arm_alt(h_, P, s, *a, **k_)
            if s == 'R' and hasattr(h_, '_festgriff'): P.local.update(h_._festgriff); P.flush()
            return z
        Mo._apply_arm = neu
    Mo._empty(h, 'R'); M_ = Matrix(D.T.tolist()).to_4x4(); M_.translation = Vector(c+D.T @ o); hl = bpy.data.objects.new('halter', None); bpy.context.scene.collection.objects.link(hl); b = B['wrist.R']; k = hl.constraints.new('CHILD_OF'); k.target = h.rig; k.subtarget = 'wrist.R'; k.inverse_matrix = b.matrix_local.inverted() @ M_; prop.parent = hl
    d_, p_ = D @ f, D @ pl; return dict(arm, dir=(-d_[0], d_[1], d_[2]), palm=(-p_[0], p_[1], p_[2])), hl
def manschette(h, s='R', teile=(('top', .0030), ('coat', .0075)), ab=-.115, voll=-.050, ende=-.012):
    """sleeve and shirt cuff lie around the wrist instead of standing open like a funnel. teile = (garment, distance to the skin); distances along the forearm, 0 = wrist"""
    B = h.rig.data.bones; e, w = (np.array(B[n+s].head_local) for n in ('lowerarm01.', 'wrist.')); a = (w-e)/np.linalg.norm(w-e); u = np.cross(a, (0, 1., 0)); u /= np.linalg.norm(u); v = np.cross(a, u)
    def lese(o): c = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('co', c); return c.reshape(-1, 3).astype('f8')
    def pol(c): d = c-w; t = d @ a; x, y = d @ u, d @ v; return t, np.hypot(x, y), np.arctan2(y, x)
    t, r, p = pol(lese(h.body)); m = (t > -.16) & (t < .012) & (r < .07); t, r, p = t[m], r[m], p[m]
    def haut(T, P): d = ((T[:, None]-t)/.010)**2+((P[:, None]-p+math.pi) % (2*math.pi)-math.pi)**2/.35**2; g = np.exp(-d/2)+1e-9; return (g*r).sum(1)/g.sum(1)
    for n, frei in teile:
        o = bpy.data.objects[f'{h.name}_{n}']; c = lese(o); T, R_, P = pol(c); m = (T > ab) & (T < .13) & (R_ < .13); T, R_, P = T[m], R_[m], P[m]; k = np.clip((T-ab)/(voll-ab), 0, 1); k = k*k*(3-2*k)
        lang = max(1e-4, T.max()-voll); en = ende-(.014 if n == 'coat' else 0); T2 = np.where(T > voll, voll+(T-voll)*min(1, (en-voll)/lang), T); z = haut(T2, P)+frei; print('MANSCHETTE', n, len(T), 'Ende', round(T.max(), 3), 'Radius', round(float(R_[T > voll].mean()), 3), '->', round(float(z[T > voll].mean()), 3)); R2 = R_+(z-R_)*k
        c[m] = w+T2[:, None]*a+(R2*np.cos(P))[:, None]*u+(R2*np.sin(P))[:, None]*v; o.data.vertices.foreach_set('co', c.astype('f4').ravel()); o.data.update()
def s7(t):          # Karim listens into the bar
    import motion as Mo; from actors import eyes; MASS[0] = .0130; buehne(1.2, (0, 0, 1.4), key=.8, fuell=.6, karten=False); h = mensch('karim', None); Mo.idle(h, 0, t.N, seed=3, amount=.5, blinks=True); bpy.context.view_layer.update(); e = eyes(h); ho, hi = t.wort('hören'), t.wort('hinein')
    for o in bpy.data.objects:
        if o.name.startswith(('karim_coat', 'karim_lapels', 'karim_collar', 'karim_pocket')): faerbe(o, '#eef2f5')
        if o.name.startswith('karim_cup'): o.hide_render = True
    kopfhoerer_an(h, e); E_ = .0125; p = pruefkopf(False); p.scale = (E_,)*3; W8 = math.radians(8)
    g, hl = greife(h, p, dict(space='sh', at=(-.03, -.39, -.32), dir=(-.35, -.35, -.87), palm=(-.86, -.10, .38), pole=(.8, .35, -.6), still=1), (.050, -.035, -.085), {1: (-.006, -.0165, .030), 2: (.013, .011, .034), 3: (.001, .0175, .027)}, zylinder(.70*E_, .0135, .049), (zylinder(.0066, 0, .014), quader((-.018, 0, -H*E_/2), (.052, .029, H*E_/2)), quader((0, 0, -.5-H*E_), (1, 1, .5))), {4: (0, .9, 1.0, .6), 5: (0, 1.0, 1.05, .6)})
    Mo.emotion(h, 'neutral', 0); Mo.emotion(h, 'misstrauisch', hi-2, 1.); sc = bpy.context.scene; x, y, z = g['at']
    def posen(d=(0, 0, 0)):                      # d: the frown moves the shoulders, the hand has to stay on the bar
        Mo.clear(h, 'pose'); Mo.set_pose(h, 'haelt_hoch', 0, chest=(10, 0, 2), neck=(4, 0, 0), arm_R=dict(g, at=(x, y, z+.06))); Mo.set_pose(h, 'haelt_hoch', 2, blend=ho-1, chest=(10, 0, 2), neck=(5, 0, 0), arm_R=g); Mo.set_pose(h, 'haelt_hoch', hi-3, blend=8, chest=(10, 0, 2), neck=(5, 0, 0), head=(0, 8, 9), arm_R=dict(g, at=(x-d[0], y+d[1], z+d[2])))
    def ort(f): sc.frame_set(f); bpy.context.view_layer.update(); return hl.matrix_world.translation.copy()
    posen(); d = Vector((0, 0, 0))
    for _ in range(3): d += ort(ho+5)-ort(t.N); posen(d)
    bahn = []
    for f in range(1, t.N+1): sc.frame_set(f); bpy.context.view_layer.update(); bahn.append(hl.matrix_world.copy())
    ruhe = min((m.translation for m in bahn), key=lambda q: q.z).copy(); oben = ruhe.z-.0004; ruhe = bahn[ho+4].translation.copy(); print('SPITZE', tuple(ruhe), 'Weg mm', [round((m.translation-ruhe).length*1000, 1) for m in bahn[::4]], 'Neigung', [round(math.degrees(m.to_quaternion().to_matrix().col[2].angle(Vector((0, 0, 1)))), 1) for m in bahn[::8]])
    zt = oben-H*.0125; box((1.6, .60, .70), (0, ruhe.y-.02, zt-.362), mat('platte', '#dfe7ec', .35, lack=.3), r=.008); box((.30, .20, .012), (ruhe.x-.0, ruhe.y, zt-.006), mat('matte', '#4d5862', .85, relief=.3, korn=200), r=.005)
    ba = leg(teil(True), s=.0125); ba.location = (ruhe.x-.018, ruhe.y, zt+H/2*.0125); ba.rotation_euler = (0, 0, math.radians(8))
    Mo.look(h, tuple(ruhe), 0); Mo.look(h, (.12, -2.5, e[2]-.05), hi+1, head=.15); gesichtslicht((e[0], e[1], e[2]-.1), .8); m = ((e[0]+ruhe.x)/2, -.1)
    zm = ruhe.z+.15; kamera([(1, (.24, -2.50, ruhe.z+.40), (m[0], -.1, zm+.01)), (t.N, (.10, -2.20, ruhe.z+.36), (m[0], -.12, zm))], 60)
def s12(t):         # the seller; the front half slips, the last picture is the bar of the first picture
    import motion as Mo; from actors import eyes; MASS[0] = .0130; buehne(1.2, (0, 0, 1.4), key=.8, fuell=.6, karten=False); metall('grauflaeche', '#4c5054', (.60, .70), .25, delle=0, kratz=.3, strich=(.07, 3., 3.)); metall('goldschnitt', (.80, .42, .06), (.48, .56), .88, delle=0, kratz=0, strich=(.05, 3.2, 3.2), tief=.13); h = mensch('viktor', 'anzug'); Mo.idle(h, 0, t.N, seed=5); bpy.context.view_layer.update(); e = eyes(h); au, ec, sw = t.wort('Außen'), t.wort('echt'), t.wort('schwört')
    hi = leg(teil(True, ((0, 0, 0), (0, 0, 1)), False)); vo = leg(teil(True, ((0, 0, .03), (0, 0, -1)))); g = gruppe([hi, vo]); key(vo, 'location', [(1, (0, 0, 0)), (ec, (0, 0, 0)), (ec+4, (-1.5, 0, .02)), (ec+6, (-1.3, 0, .02)), (t.N, (-1.55, 0, .02))], 'rein')
    g.rotation_mode = 'QUATERNION'; g.rotation_quaternion = STEHT.to_quaternion(); prop = gruppe([g], name='barren'); E_ = .0135; prop.scale = (E_,)*3
    SA, hl = greife(h, prop, dict(space='sh', at=(.02, -.31, .05), dir=(.50, -.06, .866), palm=(0, -1, -.05), pole=(.2, .3, -1)), (-.008, -.042, .012), {1: (.017, -.0202, .010), 2: (-.034, .003, .028), 3: (-.034, .003, .008), 4: (-.034, .003, -.012), 5: (-.034, .003, -.032)}, quader((0, -.0007, 0), (B*E_/2, H*E_/2+.0007, L*E_/2)), fest=3.)
    manschette(h); x, y, z = SA['at']; Mo.set_pose(h, 'zeigt_schein', 0, arm_R=dict(SA, at=(x, y+.03, z-.05))); Mo.set_pose(h, 'zeigt_schein', au-4, blend=8, arm_R=SA, head=(2, 4, 5))
    Mo.emotion(h, 'ueberheblich', 0, 1.2); Mo.emotion(h, 'strahlt', sw, 1.2); Mo.emotion(h, 'geschockt', ec+3, 1.2); Mo.look(h, (0, -4, e[2]), 0); Mo.look(h, prop, ec+3); gesichtslicht(e, .9)
    bpy.context.scene.frame_set(1); bpy.context.view_layer.update(); print('BARREN', prop.matrix_world.translation[:], tuple(e)); q = prop.matrix_world.translation
    bpy.context.scene.frame_set(t.N); bpy.context.view_layer.update(); q = prop.matrix_world.translation.copy(); print('ENDE', tuple(q))
    kamera([(1, (.10, -1.85, e[2]-.04), (-.10, 0, e[2]-.16)), (ec-2, (-.02, -1.60, e[2]-.06), (-.115, 0, e[2]-.15)), (ec+7, (-.03, -1.56, e[2]-.06), (-.115, 0, e[2]-.15)), (t.N, (q.x+.02, q.y-.30, q.z+.03), (q.x, q.y, q.z-.008))], 60)
    ka = karte((0, -2, 1.4), tuple(q), (1., .46), 1.5); sc = bpy.context.scene      # the light card stands where the front of the bar mirrors it: warm gold at every angle
    for f in range(1, t.N+1):
        sc.frame_set(f); bpy.context.view_layer.update(); b = prop.matrix_world.translation; n = (hl.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized(); d = (b-sc.camera.matrix_world.translation).normalized(); r_ = d-2*d.dot(n)*n; ka.location = b+r_*1.7+Vector((0, 0, .10)); ka.rotation_euler = (b-ka.location).to_track_quat('Z', 'Y').to_euler(); ka.keyframe_insert('location', frame=f); ka.keyframe_insert('rotation_euler', frame=f)
