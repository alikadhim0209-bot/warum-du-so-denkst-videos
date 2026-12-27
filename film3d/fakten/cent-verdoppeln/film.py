"""Eine Million sofort oder ein Cent, der sich verdoppelt? Metres are true metres; every heap has the size of its real number of coins (2^(n-1) coins of 346 mm3, packed at 60 %)."""
from kern import *
import bpy, math, random
from mathutils import Vector, Matrix, Quaternion
import kern, common
HERE = os.path.dirname(os.path.abspath(__file__)); PHYS = W+'/cent-verdoppeln/_phys'; TEX = ROOT+'/assets/'
R, D = .008125, .00167
# ================================================================= small helpers
def neu(): bpy.app.handlers.frame_change_pre.clear()
def jedes(fn):
    """fn(frame) runs before every frame"""
    h = lambda sc, *a: fn(sc.frame_current); bpy.app.handlers.frame_change_pre.append(h); fn(1); return h
ss = lambda x, a=0., b=1.: (lambda u: u*u*(3-2*u))(np.clip((np.asarray(x, float)-a)/(b-a), 0, 1))
def feder(f, f0, d=8, ueber=1.4):
    """0 -> 1 with a little overshoot, starts at frame f0"""
    u = np.clip((np.asarray(f, float)-f0)/d, 0, 1)-1; return u*u*((ueber+1)*u+ueber)+1
def qmul(a, b):
    a, b = np.asarray(a), np.asarray(b); w, x, y, z = np.moveaxis(a, -1, 0); W_, X, Y, Z = np.moveaxis(b, -1, 0)
    return np.stack([w*W_-x*X-y*Y-z*Z, w*X+x*W_+y*Z-z*Y, w*Y-x*Z+y*W_+z*X, w*Z+x*Y-y*X+z*W_], -1)
def qrot(q, v): w = q[..., :1]; u = q[..., 1:]; t = 2*np.cross(u, v); return v+w*t+np.cross(u, t)
def qachse(ax, a): ax = np.asarray(ax, float); ax = ax/np.linalg.norm(ax, axis=-1, keepdims=True); a = np.asarray(a, float)[..., None]; return np.concatenate([np.cos(a/2), ax*np.sin(a/2)], -1)
def qz(n): n = np.asarray(n, float); q = np.stack([1+n[:, 2], -n[:, 1], n[:, 0], 0*n[:, 0]], -1); return q/np.linalg.norm(q, axis=1, keepdims=True)      # turns +z to n
def verein(obs, name, f=None):
    """evaluated meshes -> one mesh (material slots of the first object with one)"""
    dg = bpy.context.evaluated_depsgraph_get(); V = []; F = []; k = 0; mats = []; MI = []
    for o in obs:
        e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); n = len(me.vertices); ms = list(me.materials) or [None]; v = np.empty(n*3); me.vertices.foreach_get('co', v); mw = np.array(o.matrix_world); V.append(v.reshape(-1, 3) @ mw[:3, :3].T+mw[:3, 3]); F += [tuple(i+k for i in p.vertices) for p in me.polygons]
        for m in ms:
            if m not in mats: mats.append(m)
        MI += [mats.index(ms[min(p.material_index, len(ms)-1)]) for p in me.polygons]; k += n; bpy.data.meshes.remove(me); bpy.data.objects.remove(o)
    q = kern._mesh(name, np.concatenate(V), F, None, False); [q.data.materials.append(m) for m in mats if m]; q.data.polygons.foreach_set('material_index', MI); return q
def glaetten(o, grad=35): o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons)); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(grad); return o
def foto(name, farbe, nor=None, skala=1., rau=.45, ton=None, lack=0., staerke=.6, drehen=0):
    """photo texture, box projection in object coordinates; skala = metres per tile"""
    if name in kern._M: return kern._M[name]
    m = mat(name, '#ffffff', rau, lack=lack); nt = m.node_tree; N = nt.nodes; L = nt.links.new; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/skala,)*3; mp.inputs['Rotation'].default_value = (0, 0, math.radians(drehen)); L(tc.outputs['Object'], mp.inputs[0])
    def img(f, cs): i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(TEX+f, check_existing=True); i.image.colorspace_settings.name = cs; i.projection = 'BOX'; i.projection_blend = .15; L(mp.outputs[0], i.inputs[0]); return i.outputs[0]
    c = img(farbe, 'sRGB')
    if ton: x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*[q*1.0 for q in ton], 1); L(c, x.inputs[6]); c = x.outputs[2]
    L(c, p.inputs['Base Color'])
    if nor: b = N.new('ShaderNodeNormalMap'); b.inputs[0].default_value = staerke; L(img(nor, 'Non-Color'), b.inputs[1]); L(b.outputs[0], p.inputs['Normal'])
    return m
def tischholz(): return foto('tischholz', 'innen/tex/floor.oak_diff.jpg', 'innen/tex/floor.oak_nor_gl.jpg', 1.1, .42, (1.55, 1.42, 1.22), .25, .35)
# ================================================================= the coin
def kupfer(name='cent', kern_=False):
    """copper that differs from coin to coin: random per instance plus the attribute `cf` of merged tiles"""
    if name in kern._M: return kern._M[name]
    m = mat(name, '#d9804f', .28, 1.); nt = m.node_tree; N = nt.nodes; L = nt.links.new; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); oi = N.new('ShaderNodeObjectInfo'); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'cf'
    ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L(oi.outputs['Random'], ad.inputs[0]); L(at.outputs['Fac'], ad.inputs[1]); fr = N.new('ShaderNodeMath'); fr.operation = 'FRACT'; L(ad.outputs[0], fr.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb('#a95a35'), 1); r.color_ramp.elements[1].color = (*rgb('#f0a073'), 1); e = r.color_ramp.elements.new(.45); e.color = (*rgb('#dc7f50'), 1); L(fr.outputs[0], r.inputs[0])
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 420; nz.inputs['Detail'].default_value = 4; L(tc.outputs['Object'], nz.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .19; mr.inputs[4].default_value = .42; L(nz.outputs[0], mr.inputs[0]); L(mr.outputs[0], p.inputs['Roughness'])
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = .35; L(r.outputs[0], x.inputs[6]); L(nz.outputs[0], x.inputs[7]); L(x.outputs[2], p.inputs['Base Color']); return m
def fernkupfer(): # coins far away in daylight: brighter, so that the mountain reads as copper and not as earth
    if 'fern' in kern._M: return kern._M['fern']
    m = kupfer().copy(); m.name = 'fern'; kern._M['fern'] = m
    for q in m.node_tree.nodes:
        if q.type == 'VALTORGB':
            for e, c in zip(q.color_ramp.elements, ('#a8481f', '#ec7d42', '#ffc79a')): e.color = (*rgb(c), 1)
        if q.type == 'BSDF_PRINCIPLED': q.inputs['Metallic'].default_value = .55
        if q.type == 'MAP_RANGE': q.inputs[3].default_value = .16; q.inputs[4].default_value = .34
    return m
def feldkupfer(): # sunken field of the coin: darker, duller
    if 'centfeld' in kern._M: return kern._M['centfeld']
    m = kupfer().copy(); m.name = 'centfeld'; kern._M['centfeld'] = m
    for q in m.node_tree.nodes:
        if q.type == 'VALTORGB':
            for e in q.color_ramp.elements: e.color = tuple(x*y for x, y in zip(e.color, (.60, .50, .46, 1)))
        if q.type == 'MAP_RANGE': q.inputs[3].default_value = .34; q.inputs[4].default_value = .55
    return m
def kernmat():
    """heap below the real coins: coin sized cells"""
    if 'kern' in kern._M: return kern._M['kern']
    m = mat('kern', '#8a4526', .45, .8); nt = m.node_tree; N = nt.nodes; L = nt.links.new; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 75; L(tc.outputs['Object'], v.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb('#6d331b'), 1); r.color_ramp.elements[1].color = (*rgb('#b8643c'), 1); s = N.new('ShaderNodeSeparateColor'); L(v.outputs['Color'], s.inputs[0]); L(s.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = 1; b.inputs['Distance'].default_value = .004; b.invert = True; L(v.outputs['Distance'], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def schrift(t, gr, dick, fase_=0., fn='Montserrat-900.ttf', m=None, aufl=6, name='schrift'):
    c = bpy.data.curves.new(name, 'FONT'); c.body = t; c.font = bpy.data.fonts.load(ROOT+'/assets/fonts/'+fn, check_existing=True); c.size = gr; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = dick/2; c.bevel_depth = fase_; c.bevel_resolution = 1; c.resolution_u = aufl; o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o)
    if m is not None: c.materials.append(M(m) if isinstance(m, str) else m)
    return o
def cent(lod=0):
    """one-cent coin of our own design, 16.25 x 1.67 mm: raised rim, big 1, CENT, ring of pearls; back = flower. lod 0 macro, 1 near, 2 mass"""
    m = kupfer(); t = D/2; w = .00072; hf = .00024; f = t-hf; n = (160, 48, 14)[lod]; k = .00013
    if lod == 2: P = [(0, -f), (R-w, -f), (R-w*.7, -t), (R, -t+k), (R, t-k), (R-w*.7, t), (R-w, f), (0, f)]
    else: P = [(0, -f), (R-w-.00012, -f), (R-w, -t), (R-k, -t), (R, -t+k), (R, t-k), (R-k, t), (R-w, t), (R-w-.00012, f), (0, f)]
    O = [dreh(P, m, n, 'cent')]; me = O[0].data; me.materials.append(feldkupfer())
    for q in me.polygons: q.material_index = int(abs(q.center.z) < f*1.02 and abs(q.normal.z) > .99)
    if lod == 2:
        a = [(-.0016, -.0042), (.0016, -.0042), (.0016, .0044), (-.0002, .0044), (-.0032, .0022), (-.0032, .0004), (-.0016, .0012)]
        for s in (1, -1): z = s*(f+.00015); V = [(x*s, y, z) for x, y in a]+[(x*s, y, s*f*.98) for x, y in a]; q = len(a); O.append(kern._mesh('eins', V, [tuple(range(q))[::s]]+[(i, i+q, (i+1) % q+q, (i+1) % q) for i in range(q)], m, False))
    else:
        g = .00026; a = schrift('1', .0098, g, .00006 if lod == 0 else 0, m=m, aufl=8 if lod == 0 else 2); a.location = (0, .00125, f+g*.2); b = schrift('CENT', .0036, g, .00004 if lod == 0 else 0, m=m, aufl=6 if lod == 0 else 1); b.location = (0, -.0043, f+g*.2); O += [a, b]
        if lod == 0: O += [kugel(.00021, (.00685*math.cos(q*math.pi/30), .00685*math.sin(q*math.pi/30), f), m, (1, 1, .7), 2) for q in range(60) if not 41 < q < 49]
        for q in range(8): c = q*math.pi/4; o = kugel(.0021, (.0036*math.cos(c), .0036*math.sin(c), -f), m, (1, .42, .09), 3 if lod == 0 else 2); o.rotation_euler = (0, 0, c); O.append(o)
        O.append(kugel(.0012, (0, 0, -f), m, (1, 1, .16), 3 if lod == 0 else 2))
    bpy.context.view_layer.update(); o = verein(O, f'cent{lod}'); return glaetten(mesh(o), 40)
def fernvorbild():
    o = vorbild(2); o.data.materials.clear(); o.data.materials.append(fernkupfer()); o.data.polygons.foreach_set('material_index', [0]*len(o.data.polygons)); return o
def vorbild(lod): o = mesh(cent(lod)); o.name = f'vorbild{lod}'; o.hide_render = True; o.location = (0, 0, -500); return o
# ================================================================= instances
def _gn(protos):
    g = bpy.data.node_groups.new('streu', 'GeometryNodeTree'); g.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry'); N = g.nodes; L = g.links.new; i = N.new('NodeGroupInput'); o = N.new('NodeGroupOutput'); J = N.new('GeometryNodeJoinGeometry'); L(J.outputs[0], o.inputs[0]); mp = N.new('GeometryNodeMeshToPoints'); L(i.outputs[0], mp.inputs[0])
    def attr(n, t): a = N.new('GeometryNodeInputNamedAttribute'); a.data_type = t; a.inputs['Name'].default_value = n; return next(s for s in a.outputs if s.enabled and s.name == 'Attribute')
    q = attr('q', 'QUATERNION'); s = attr('s', 'FLOAT'); w = attr('w', 'INT')
    for k, p in enumerate(protos):
        oi = N.new('GeometryNodeObjectInfo'); oi.inputs['Object'].default_value = p; ins = N.new('GeometryNodeInstanceOnPoints'); cmp = N.new('FunctionNodeCompare'); cmp.data_type = 'INT'; cmp.operation = 'EQUAL'; I = [x for x in cmp.inputs if x.enabled]; L(w, I[0]); I[1].default_value = k
        L(mp.outputs[0], ins.inputs['Points']); L(cmp.outputs[0], ins.inputs['Selection']); L(next(x for x in oi.outputs if x.name == 'Geometry'), ins.inputs['Instance']); L(q, ins.inputs['Rotation']); L(s, ins.inputs['Scale']); L(ins.outputs[0], J.inputs[0])
    return g
def setze(o, P, Q, S=None, W_=None):
    me = o.data; n = len(P); P = np.asarray(P, 'f4')
    if len(me.vertices) != n: me.clear_geometry(); me.vertices.add(n)
    for nm, t in (('q', 'QUATERNION'), ('s', 'FLOAT'), ('w', 'INT')):
        if nm not in me.attributes: me.attributes.new(nm, t, 'POINT')
    me.attributes['position'].data.foreach_set('vector', P.ravel()); me.attributes['q'].data.foreach_set('value', np.asarray(Q, 'f4').ravel()); me.attributes['s'].data.foreach_set('value', np.ones(n, 'f4') if S is None else np.asarray(S, 'f4')); me.attributes['w'].data.foreach_set('value', np.zeros(n, 'i4') if W_ is None else np.asarray(W_, 'i4')); me.update(); me.update_tag()
def streu(P, Q, protos, S=None, W_=None, name='muenzen'):
    """one instance of protos[W_] per point"""
    o = bpy.data.objects.new(name, bpy.data.meshes.new(name)); bpy.context.scene.collection.objects.link(o); setze(o, P, Q, S, W_); m = o.modifiers.new('streu', 'NODES'); m.node_group = _gn(protos); return o
# ================================================================= heaps
def _phys(n):
    f = f'{PHYS}/{n}.npz'
    if not os.path.exists(f): subprocess.check_call([sys.executable, HERE+'/physik.py', n])
    d = np.load(f); return d['P'], d['Q']
KACHEL = .22
def bett(lagen=.0085):
    """settled coins of one tile (22 x 22 cm): xy, height below the mean surface, rotation"""
    P, Q = _phys('bett'); P, Q = P[-1], Q[-1]; top = np.percentile(P[:, 2], 93); k = (np.abs(P[:, 0]) < KACHEL/2) & (np.abs(P[:, 1]) < KACHEL/2) & (P[:, 2] > top-lagen); return P[k]-(0, 0, top), Q[k]
def belag(hoehe, x0, x1, y0, y1, seed=1, lagen=.0085, maske=None, eps=.004):
    """covers the height field hoehe(x, y) with settled coins: P, Q, normals"""
    B, Bq = bett(lagen); g = np.random.default_rng(seed); P = []; Q = []
    for i in range(int(math.floor(x0/KACHEL)), int(math.ceil(x1/KACHEL))):
        for j in range(int(math.floor(y0/KACHEL)), int(math.ceil(y1/KACHEL))):
            a = g.integers(4)*math.pi/2; q = np.array([math.cos(a/2), 0, 0, math.sin(a/2)]); p = qrot(q[None], B); p[:, 0] += (i+.5)*KACHEL; p[:, 1] += (j+.5)*KACHEL; P.append(p); Q.append(qmul(np.broadcast_to(q, Bq.shape), Bq))
    P = np.concatenate(P); Q = np.concatenate(Q); x, y = P[:, 0], P[:, 1]; k = (x > x0) & (x < x1) & (y > y0) & (y < y1)
    if maske is not None: k &= maske(x, y)
    P, Q = P[k], Q[k]; return auflegen(hoehe, P, Q, eps)
def auflegen(hoehe, P, Q, eps=.004):
    x, y = P[:, 0], P[:, 1]; h = hoehe(x, y); n = np.stack([-(hoehe(x+eps, y)-hoehe(x-eps, y))/(2*eps), -(hoehe(x, y+eps)-hoehe(x, y-eps))/(2*eps), np.ones_like(x)], 1); n /= np.linalg.norm(n, axis=1, keepdims=True); return np.stack([x, y, h], 1)+n*P[:, 2:], qmul(qz(n), Q)
def feldnetz(hoehe, x0, x1, y0, y1, n=120, tief=.006, m=None, name='kern', maske=None):
    X = np.linspace(x0, x1, n); Y = np.linspace(y0, y1, n); xx, yy = np.meshgrid(X, Y); z = hoehe(xx.ravel(), yy.ravel())-tief; V = np.stack([xx.ravel(), yy.ravel(), z], 1); F = [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(n-1) for i in range(n-1) if maske is None or maske(X[i], Y[j])]; return kern._mesh(name, V, F, m or kernmat())
def wellen(seed, x, y, L=.3):
    g = np.random.default_rng(seed); s = 0
    for k in range(6): a = g.uniform(0, 6.28); f = 6.28/L*(.7+.5*k); s = s+np.sin((x*math.cos(a)+y*math.sin(a))*f+g.uniform(0, 6.28))/(1+k)
    return s*.35
def kegel(rad, ho, seed=1, uneben=.03):
    """heap of repose with a round tip and an uneven foot"""
    def h(x, y): r = np.hypot(x, y); a = np.arctan2(y, x); q = r/(rad*(1+.035*np.sin(3*a+seed)+.02*np.sin(7*a+2*seed))); z = ho*1.07*(1-np.sqrt(q*q+.012)); return np.where(z > -.02*ho, z+uneben*ho*wellen(seed, x, y, rad*.7)*np.clip(1.15-q, 0, 1), z)
    return h
# ================================================================= things
def tisch(z=0., gr=(1.5, .9), loc=(0, 0), dick=.032): o = box((gr[0], gr[1], dick), (loc[0], loc[1], z-dick/2), tischholz(), .006, 'tisch'); return o
def _schein_mat(seed=1):
    import props as pp; return pp.imgmat(pp.graphic('geldschein', betrag=100, seed=seed))
def buendel_ding(seed=1):
    import props_dinge as Q; b = Q.MB(1); Q.buendel(b, 100, (0, 0, 0), 0, 58, seed); return Q.done(b, 'buendel', (0, 0, 0))
class Koffer:
    """hard shell case 50 x 36 x 14 cm, origin = middle of its base, front = -Y; .deckel = empty at the hinge (rotation x: 0 closed, -1.85 open)"""
    def __init__(s, geld=True, loc=(0, 0, 0), dreh_=0., auf=-1.85):
        B, T, HU, HD = .50, .36, .088, .052; sw = mat('kofferschwarz', '#17181b', .34, lack=.35, relief=.12, korn=900); fu = mat('futter', '#8f1f2c', .85, relief=.3, korn=500); al = M('stahl')
        def schale(h, oben):
            a = box((B, T, h), (0, 0, 0), sw, .017, 'schale'); a.modifiers['fase'].segments = 5; a = mesh(a); i = mesh(box((B-.012, T-.012, h), (0, 0, .006 if not oben else -.006), fu, .012, 'innen')); a.data.materials.append(fu); c = bohren(a, i); a = mesh(a); bpy.data.objects.remove(i); return glaetten(a, 30)
        u = schale(HU, False); u.location = (0, 0, HU/2); d = schale(HD, True); d.location = (0, 0, HU+HD/2); O = [u]; X = [d]
        def rahmen(z, m=al):
            pts = []; r = .017
            for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)): pts += [(sx*(B/2-r)+r*math.cos(math.radians(a0+q)), sy*(T/2-r)+r*math.sin(math.radians(a0+q)), z) for q in (0, 30, 60, 90)]
            return schlauch(pts, .0034, m, zyklisch=True, n=6, name='rahmen')
        O.append(rahmen(HU-.0026)); X.append(rahmen(HU+.0026))
        for x in (-.15, .15):          # snap locks: body below, hasp on the lid
            O += [box((.046, .008, .030), (x, -T/2-.003, HU-.022), al, .002), box((.026, .006, .012), (x, -T/2-.008, HU-.026), M('dunkelstahl'), .0015)]; X += [box((.030, .006, .022), (x, -T/2-.004, HU+.010), al, .002)]
        O += [schlauch([(-.062, -T/2-.002, .046), (-.060, -T/2-.030, .046), (-.045, -T/2-.040, .046), (.045, -T/2-.040, .046), (.060, -T/2-.030, .046), (.062, -T/2-.002, .046)], .0075, M('plastik_schwarz'), n=8)]+[box((.022, .010, .024), (x, -T/2-.003, .046), al, .002) for x in (-.062, .062)]
        for x in (-B/2, B/2):
            for y in (-T/2, T/2): e = box((.030, .030, .030), (x*.945, y*.925, .0148), al, .010); O.append(e)
        s.geld = []
        if geld:
            bd = [buendel_ding(q) for q in (1, 2, 3)]; g = random.Random(4); hh = max(v.co.z for v in bd[0].data.vertices); s.oben = HU-.004; k = 0
            for l in (1, 0):
                for i in range(3):
                    for j in range(4):
                        o = bpy.data.objects.new('bund', bd[k % 3].data); k += 1; bpy.context.scene.collection.objects.link(o); o.location = ((i-1)*.153+g.uniform(-.0015, .0015), (j-1.5)*.0815+g.uniform(-.001, .001), s.oben-hh*(l+1)+g.uniform(0, .004)*(1-l)+(.004 if l == 0 else 0)); o.rotation_euler = (0, 0, g.uniform(-.02, .02)+(math.pi if g.random() < .5 else 0)); s.geld.append(o)
            O += [box((B-.02, T-.02, .05), (0, 0, .031), M('papier', farbe='#7f9a78'), .001)]; O += s.geld; [bpy.data.objects.remove(o) for o in bd]
        s.deckel = gruppe(X, (0, T/2, HU), 'deckel'); s.deckel.rotation_euler = (auf, 0, 0); s.g = gruppe(O+[s.deckel], (0, 0, 0), 'koffer'); s.g.location = loc; s.g.rotation_euler = (0, 0, dreh_)
    def klappe(s, paare, art='weich'): key(s.deckel, 'rotation_euler', [(f, (a, 0, 0)) for f, a in paare], art)
class Kalender:
    """tear-off calendar 15 x 20 cm, faces -Y, origin = middle of the back. blaetter = numbers from front to back; reiss(i, frame) tears sheet i"""
    def __init__(s, blaetter, loc=(0, 0, 0), gr=1.):
        rt = mat('kalrot', '#d8262b', .4, lack=.4); pa = mat('kalpapier', '#fbfaf4', .75); tx = mat('kalschrift', '#1b1d22', .6); s.b = []; O = [box((.156, .006, .206), (0, -.003, 0), mat('kalpappe', '#b98b5c', .8), .002), box((.150, .012, .168), (0, -.012, -.014), pa, .001, 'block'), box((.156, .020, .026), (0, -.014, .087), rt, .003)]
        O += [rohr(.006, .0035, .003, (0, -.004, .112), M('stahl'), 'y')]
        for i, z in enumerate(blaetter):
            y = -.0188-.0006*(len(blaetter)-1-i); n = 14; V = [(-.074+.148*a/6, 0, -.166*b/n) for b in range(n+1) for a in range(7)]; F = [(b*7+a, b*7+a+1, (b+1)*7+a+1, (b+1)*7+a) for b in range(n) for a in range(6)]; bl = kern._mesh('blatt', V, F, pa); zt = schrift(str(z), .118 if len(str(z)) < 2 else .098, .0002, m=tx); tg = schrift('TAG', .026, .0002, fn='Montserrat-800.ttf', m=rt); 
            for q, zz in ((zt, -.100), (tg, -.030)): q.rotation_euler = (math.pi/2, 0, 0); q.location = (0, -.0005, zz)
            g = gruppe([bl, zt, tg], (0, 0, 0), 'blattgr'); g.location = (0, y, .072); g.scale = (.985,)*3; s.b.append(g)
        s.g = gruppe(O+s.b, (0, 0, 0), 'kalender'); s.g.location = loc; s.g.scale = (gr,)*3
    def reiss(s, i, f, dauer=13):
        g = s.b[i]; p = g.location.copy(); key(g, 'location', [(max(1, f-1), p), (f+2, p+Vector((.004, -.012, .004))), (f+dauer, p+Vector((.10, -.13, -.55)))], 'rein'); key(g, 'rotation_euler', [(max(1, f-1), (0, 0, 0)), (f+3, (-.5, .1, 0)), (f+dauer, (-1.7, .9, .7))])
        for q in [g]+list(g.children): q.hide_render = False; q.keyframe_insert('hide_render', frame=1); q.hide_render = True; q.keyframe_insert('hide_render', frame=f+dauer)
def tassenglas():
    if 'tglas' in kern._M: return kern._M['tglas']
    m = mat('tglas', '#ffffff', .02); nt = m.node_tree; N = nt.nodes; L = nt.links.new; out = next(q for q in N if q.type == 'OUTPUT_MATERIAL'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; ra = N.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].color = (.97, .99, 1, 1); ra.color_ramp.elements[1].color = (.12, .36, .52, 1); ra.color_ramp.elements[0].position = .50; L(lw.outputs['Facing'], ra.inputs[0])
    tr = N.new('ShaderNodeBsdfTransparent'); L(ra.outputs[0], tr.inputs[0]); gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .03; fr = N.new('ShaderNodeMapRange'); fr.inputs[1].default_value = .35; fr.inputs[3].default_value = .05; fr.inputs[4].default_value = .42; mx = N.new('ShaderNodeMixShader'); L(lw.outputs['Facing'], fr.inputs[0]); L(fr.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); return m
def tasse():
    """clear glass mug 8 x 9 cm"""
    r = .04; w = .0032; g = tassenglas(); o = dreh([(0, 0), (r-.004, 0), (r, .004), (r, .0885), (r-.0012, .090), (r-w+.0008, .090), (r-w, .0885), (r-w, .0085), (r-w-.003, .006), (0, .006)], g, 96, 'tasse'); h = schlauch([(r-.001, 0, .072), (r+.016, 0, .074), (r+.027, 0, .058), (r+.024, 0, .034), (r+.010, 0, .021), (r-.001, 0, .022)], .0046, g, n=10); return gruppe([o, h], (0, 0, 0), 'tasse')

def farbe(name, c, rau=.5, **k): return mat(name, c, rau, **k)
def wand(y, c='#6fbbe8', fenster=None, h=(-.5, 3.2), b=3.): 
    """painted wall, front side at y; fenster = (x0, x1, z0, z1)"""
    m = farbe('wand'+c, c, .85, relief=.12, korn=60)
    if not fenster: return [box((2*b, .1, h[1]-h[0]), (0, y+.05, sum(h)/2), m, .001, 'wand')]
    x0, x1, z0, z1 = fenster; w = M('plastik_weiss'); O = [box((x0+b, .1, h[1]-h[0]), ((x0-b)/2, y+.05, sum(h)/2), m, .001), box((b-x1, .1, h[1]-h[0]), ((x1+b)/2, y+.05, sum(h)/2), m, .001), box((x1-x0, .1, z0-h[0]), ((x0+x1)/2, y+.05, (z0+h[0])/2), m, .001), box((x1-x0, .1, h[1]-z1), ((x0+x1)/2, y+.05, (h[1]+z1)/2), m, .001)]
    t = .05
    for a, c_ in (((x1-x0+2*t, .06, t), ((x0+x1)/2, y, z0)), ((x1-x0+2*t, .06, t), ((x0+x1)/2, y, z1)), ((t, .06, z1-z0), (x0, y, (z0+z1)/2)), ((t, .06, z1-z0), (x1, y, (z0+z1)/2)), ((t*.7, .05, z1-z0), ((x0+x1)/2, y+.02, (z0+z1)/2))): O.append(box(a, c_, w, .006, 'rahmen'))
    O.append(box((x1-x0+.2, .16, .03), ((x0+x1)/2, y-.04, z0-.035), w, .006)); return O
def jonas(pose='steht', **k): 
    import motion as Mo; h = mensch('jonas', 'drinnen', pose, **k); return h, Mo
# hands clasped behind the back: no hand in the picture (crossed arms and hand on hip of the shared poses float beside the body)
RUECKEN = dict(arms=dict(space='hip', at=(-.075, .150, .085), dir=(-.82, .12, -.50), palm=(0, 1, .1), pole=(1, .75, -.1), still=1, curl=(24, 28, 32, 36), thumb=(8, 10, 12), thumb_in=8, joints=(1., 1.25, .8), spread=0))
HAENGT = dict(arm_L='haengt', arm_R='haengt')        # seated behind the table with the arms down: sleeves stay clear of the table top
AUFLEGEN = dict(arms=dict(space='table', at=(.100, -.450, .0325), dir=(-.55, -.83, 0), palm=(-.04, 0, -1), pole=(.75, .55, -.6), curl=(2, 3, 4, 6), thumb=(0, 0, 0), thumb_in=-10, joints=(1, 1, .8), spread=2))        # flat hands on the lid, measured: pads 1-2 mm above it, nothing inside
ZURUECK = dict(arms=dict(space='sh', at=(.185, -.170, -.235), dir=(-.12, -.95, .05), palm=(-.6, 0, -1), pole=(.35, 1, -.2), curl=(14, 18, 22, 28), thumb=(6, 8, 10), thumb_in=8, joints=(1., 1.25, .8), spread=0))        # on the way down: back over the table edge first
TZ = .74                       # table top in the shots with Jonas
def tischszene(t, fenster=None, kal=None, s=.7): studio(s=s, mitte=(0, .1, 1.05), fuell=.62, key=.62); O = wand(1.35, fenster=fenster); tisch(TZ, (1.7, .85), (0, -.07)); return O
def handmuenze(ort):
    """right hand that pinches a coin by its rim, face to the camera; returns the group, origin = coin"""
    import props_hand as ph; vor = set(bpy.data.objects); c = Vector(ort)
    ph.hand({1: (c.x+R+.0035, c.y+.0040, c.z-.0040), 2: (c.x-R-.0030, c.y+.0055, c.z+.0030)}, (c.x+.012, c.y+.066, c.z-.098), (-.06, -.38, .92), (.10, -.92, -.34), side='R', curl={3: (0, 48, 62, 38), 4: (0, 62, 70, 40), 5: (0, 70, 72, 42)}, who='mann', sleeve='#2f6f78', wander=True)
    m = cent(0); m.rotation_euler = (math.pi/2, 0, 0); m.location = c; return gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], ort, 'handmuenze'), m
FE = (-.78, 1.0, 1.02, 2.35)
KS = ((-.33, -.10, TZ), .22)     # case on the table
KAM_S = ((-.20, -.74, 1.19), (-.33, -.07, .895))      # first picture = last picture
def s1(t):          # lid springs open over the money, he has no eyes for it: a single cent drops in front of him and dances on its rim
    neu(); tischszene(t, fenster=FE); box((60, 40, .1), (0, 24, -.05), farbe('gras', '#4c9634', .9), 0); n = t.wort('Nein'); c = t.wort('Cent'); d = t.wort('diesen'); K = Koffer(loc=KS[0], dreh_=KS[1])
    K.klappe([(1, -.55), (t.wort('Million')-2, -.95), (t.wort('Million')+5, -2.0), (t.wort('Million')+9, -1.78), (t.wort('Million')+13, -1.86), (t.N, -1.86)])
    h, Mo = jonas('sitzt', loc=(.13, .74)); Mo.idle(h, 0, t.N, seed=2); Mo.emotion(h, 'ueberheblich', 0); Mo.set_pose(h, 'sitzt', 0, **HAENGT); Mo.emotion(h, 'strahlt', d, 1., 8); e = eyes_(h); gesichtslicht(e, .42)
    Mo.look(h, (-.35, 0, .9), 0); Mo.look(h, (.055, -.30, .75), n)
    key(h.rig, 'location', [(1, (-.22, .53, 0)), (n-8, (-.22, .53, 0)), (n+6, (.075, .64, -.385)), (t.N, (.075, .64, -.385))])      # starts where s12 ends, bends down to the table top while the camera whips
    ort = Vector((.055, -.30, TZ)); m = cent(0); la = n+7
    def fn(f):
        u = f-la; hh = .010*4*(u/7)*(1-u/7) if 0 < u < 7 else (.0030*4*((u-7)/4)*(1-(u-7)/4) if 7 <= u < 11 else 0); hh = .22*(1-(max(0, f-la+7)/7)**2) if u <= 0 else hh
        v = max(0, c+4-f); w = -.085*v-.0125*v*v+.16*math.sin((f-c)*.42)*math.exp(-max(0, f-c)/26); k = .14*math.exp(-max(0, u)/14)*math.sin(u*.9) if u > 0 else .5+.10*u
        m.rotation_euler = (math.pi/2-k, 0, w); m.location = ort+Vector((0, 0, R+hh)); m.hide_render = f < n-2
    jedes(fn)
    L = common.area(ort+Vector((-.01, -.26, .035)), ort+Vector((0, 0, .01)), .12, .06, (1, .95, .85), 'blitz'); L.visible_camera = False; key(L, 'data.energy', [(1, .02), (c+1, .02), (c+5, .9), (c+13, .15), (t.N, .15)])
    kamera([(1, *KAM_S), (n-7, (-.24, -.60, 1.10), (-.335, -.08, .875)), (n+7, (.040, -.450, .775), (.056, 0, .744)), (d+4, (.050, -.420, .762), (.057, 0, .738)), (c+3, (.055, -.392, .7565), (.058, 0, .740)), (t.N, (.057, -.384, .7555), (.058, 0, .740))], 50, fstop=9, scharf=None)
    cam = bpy.context.scene.camera; f = gruppe([], (-.33, -.07, .85), 'scharf'); key(f, 'location', [(1, (-.33, -.10, .85)), (n-5, (-.33, -.10, .85)), (n+7, ort), (t.N, ort)]); cam.data.dof.focus_object = f
    key(cam, 'data.dof.aperture_fstop', [(1, 9), (n-6, 9), (n+6, 20), (t.N, 20)])
def eyes_(h): from actors import eyes; return Vector(eyes(h))
def huepf(o, a, b, f0, d=9, hoch=.016, dreh_=1):
    """hop from a to b with a small second bounce, one full flip"""
    a, b = Vector(a), Vector(b); z0 = o.rotation_euler.z
    for f in [1]+list(range(max(1, f0-1), f0+d+7)):
        u = min(1, max(0, (f-f0)/d)); v = min(1, max(0, (f-f0-d)/5)); p = a.lerp(b, float(ss(u))); p.z += hoch*4*u*(1-u)+hoch*.18*4*v*(1-v); o.location = p; o.rotation_euler = (2*math.pi*dreh_*u, 0, z0+.5*u); o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
        o.hide_render = f <= f0; o.keyframe_insert('hide_render', frame=f)
def s2(t):          # macro: a second coin jumps out of the first, the calendar turns
    neu(); studio(s=.16, mitte=(0, .02, .02), fuell=.85, key=.8); wand(.21, h=(-.4, 1)); tisch(0, (1.6, .42), (0, 0)); v = t.wort('verdoppelt'); d = t.wort('dreißig'); a = cent(0); b = bpy.data.objects.new('b', a.data); bpy.context.scene.collection.objects.link(b); [b.modifiers.new('k', 'EDGE_SPLIT')]; z = D/2
    a.rotation_euler = (0, 0, .15); key(a, 'location', [(1, (0, 0, z)), (v, (0, 0, z)), (v+8, (-.0098, 0, z)), (t.N, (-.0098, 0, z))], 'raus'); b.rotation_euler = (0, 0, -.35); huepf(b, (0, 0, z), (.0098, -.001, z), v, 11, .020)
    key(a, 'rotation_euler', [(1, (0, 0, .5)), (v-1, (0, 0, .15)), (t.N, (0, 0, .10))]); K = Kalender([1, 2, 3, 4, 5, 6], (0, .204, .066), .52); K.reiss(0, v, 12)
    for i in range(1, 6):
        g = K.b[i]; w = -(1.05-.17*i); key(g, 'rotation_euler', [(1, (0, 0, 0)), (d-3+i, (0, 0, 0)), (d+4+i, (w, 0, 0)), (d+9+i, (w*.45, 0, 0)), (d+14+i, (w*.8, 0, 0)), (d+22+i, (0, 0, 0)), (t.N+10, (0, 0, 0))])
    kamera([(1, (.012, -.098, .058), (0, .03, .0085)), (v+6, (.004, -.108, .060), (0, .03, .0105)), (t.N, (-.006, -.094, .054), (0, .03, .0120))], 33, fstop=16, scharf=(0, -.002, 0))
def finger(ort, sleeve='#2f6f78'):
    """hand from the right with a stretched index finger, tip at ort"""
    import props_hand as ph; vor = set(bpy.data.objects); c = Vector(ort); ph.hand({2: tuple(c)}, (c.x+.105, c.y+.095, c.z+.100), (-.66, -.58, -.52), (-.30, -.20, -.93), side='L', curl={1: (0, 30, 30, 20), 3: (0, 66, 80, 45), 4: (0, 72, 84, 45), 5: (0, 74, 84, 45)}, who='mann', sleeve=sleeve, wander=True); return gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], ort, 'finger')
def s3(t):          # two, four, eight: copies hop out, a finger pats them
    neu(); studio(s=.2, mitte=(0, .10, .02), fuell=1.15, key=1.3); wand(.78, h=(-.4, 1)); tisch(0, (1.6, 1.45), (0, .05)); K = Koffer(loc=(.07, .345, 0), dreh_=-.16); z = D/2; g = .0095; p = cent(0); G = []
    X = [(-g, 0), (g, 0)]; f0 = [-20, t.wort('Zwei')+1, t.wort('vier'), t.wort('acht')]; O = []; rng = random.Random(1)
    def neu_(a, b, f):
        o = bpy.data.objects.new('c', p.data); bpy.context.scene.collection.objects.link(o); o.modifiers.new('k', 'EDGE_SPLIT'); o.rotation_euler = (0, 0, rng.uniform(-.5, .5)); o.location = (*b, z); O.append(o)
        if f: huepf(o, (*a, z), (*b, z), f, 8, .018)
    p.hide_render = True; neu_(None, X[0], 0); neu_(X[0], X[1], f0[1])
    for q in list(X): neu_(q, (q[0], -.0195), f0[2]+(1 if q[0] > 0 else 0)); X.append((q[0], -.0195))
    for q in list(X): b = (q[0]+(4*g if q[0] > 0 else -4*g)*.5, q[1]); neu_(q, b, f0[3]+rng.randint(0, 2)); X.append(b)
    w = t.wort('süß'); F = finger((0, 0, 0)); Z = .0018; k = [(1, (.16, .12, .10)), (f0[3]+9, (.16, .12, .10)), (w-3, (.030, -.008, .018))]
    for i, x in enumerate((.028, .010, -.009, -.027)): k += [(w-1+i*4, (x, -.008, Z)), (w+i*4, (x, -.008, Z))]+([(w+2+i*4-.5, (x-.008, -.008, .0095))] if i < 3 else [(t.N, (x, -.008, Z))])     # the pad touches the coin (measured), the last pat stays
    key(F, 'location', k); k2 = [(1, (0, 0, 0))]
    kamera([(1, (.004, -.088, .076), (0, .018, .006)), (f0[2]-1, (.004, -.091, .078), (0, .018, .010)), (f0[2]+4, (.002, -.110, .098), (0, .024, .012)), (f0[3]-1, (.002, -.112, .099), (0, .024, .012)), (f0[3]+4, (-.006, -.140, .128), (.002, .036, .019)), (t.N, (-.010, -.130, .118), (.002, .034, .018))], 37, fstop=14, scharf=(0, -.01, 0))
def kreisel(o, m, f0, ende, r=R, D_=D):
    """Euler's disc: coin at m circles on its rim, faster and flatter until it lies"""
    ph = 0
    for f in range(f0, ende+3):
        u = min(1, (f-f0)/(ende-f0)); th = .95*(1-u)**.6; ph += .9+1.9*u; n = Vector((math.sin(th)*math.cos(ph), math.sin(th)*math.sin(ph), math.cos(th))); q = Quaternion((math.cos(th/2), -math.sin(th/2)*math.sin(ph), math.sin(th/2)*math.cos(ph), 0)); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; o.location = Vector((m[0], m[1], 0))+Vector((0, 0, r*math.sin(th)+D_/2*math.cos(th))); o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
def s4(t):          # 512 real coins (rigid bodies) rush into a glass mug
    neu(); studio(s=.2, mitte=(0, 0, .05), fuell=.95, key=.85); wand(.42, h=(-.4, 1)); tisch(0, (1.6, .8), (0, .02)); K = Koffer(loc=(.33, .20, 0), dreh_=-.5); Kalender([10], (-.055, .414, .118), .9); tasse().rotation_euler = (0, 0, -.5); P, Q = _phys('tasse'); p = vorbild(1); z = t.wort('zehn'); fu = t.wort('fünf'); nn = len(P); o = streu(P[0], Q[0], [p])
    def lauf(f): x = min(nn-1.001, 2+max(0, f-1)*.80); i = int(x); u = x-i; q0, q1 = Q[i], Q[i+1]; q1 = q1*np.sign((q0*q1).sum(1, keepdims=True)+1e-9); q = q0*(1-u)+q1*u; setze(o, P[i]*(1-u)+P[i+1]*u, q/np.linalg.norm(q, axis=1, keepdims=True))
    jedes(lauf); c = cent(0); c.rotation_mode = 'QUATERNION'; a = Vector((-.010, -.030, .094)); b = Vector((-.034, -.074, R)); f1 = fu-6
    for f in range(1, f1+8):
        u = max(0, (f-f1)/7); q = a.lerp(b, u); q.z = a.z+(b.z-a.z)*u*u+.012*4*u*(1-u)*(1-u*.5); c.location = q; c.rotation_quaternion = Quaternion((1, .3, 0), .5+u*6.6); c.hide_render = f < f1; [c.keyframe_insert(w, frame=f) for w in ('location', 'rotation_quaternion', 'hide_render')]
    kreisel(c, (-.034, -.074), f1+8, t.N+3)
    kamera([(1, (.09, -.36, .150), (.002, 0, .030)), (z+4, (.05, -.34, .125), (.002, 0, .024)), (t.N, (-.03, -.315, .110), (-.004, 0, .018))], 46, fstop=16, scharf=(0, -.035, .05))
def zimmer(kal=None, y=1.5): 
    fl = foto('dielen', 'innen/tex/floor.oak_diff.jpg', 'innen/tex/floor.oak_nor_gl.jpg', 1.6, .42, (1.45, 1.32, 1.12), .2, .4); box((9, 9, .1), (0, y-4, -.05), fl, .001); O = wand(y, '#6fbbe8', h=(0, 3.4), b=4); O.append(box((8, .02, .10), (0, y-.01, .05), M('plastik_weiss'), .004)); return Kalender(kal, (-.40, y-.004, 1.52), 2.2) if kal else None
def wachshaufen(rad, ho, f0, seed=3, k0=.794, dauer=9, regen=700, lod=2, hoch=1.6):
    """heap that jumps from half to full volume at frame f0, with coins raining onto it. Returns the scale function"""
    h = kegel(rad, ho, seed); P, Q = belag(h, -rad*1.1, rad*1.1, -rad*1.1, rad*1.1, seed, maske=lambda x, y: h(x, y) > .004); p = vorbild(lod); o = streu(P, Q, [p]); core = feldnetz(h, -rad*1.06, rad*1.06, -rad*1.06, rad*1.06, 130, .007); n = len(P); g = np.random.default_rng(seed); ax = g.normal(size=(n, 3)); am = g.normal(0, .5, n); ph = g.uniform(0, 6.28, n)
    r = rad*np.sqrt(g.uniform(0, .75, regen)); a = g.uniform(0, 6.28, regen); T = np.stack([r*np.cos(a), r*np.sin(a), np.zeros(regen)], 1); T[:, 2] = h(T[:, 0], T[:, 1])+.004; land = g.uniform(f0+1, f0+dauer+9, regen); ax2 = g.normal(size=(regen, 3)); sp = g.uniform(6, 16, regen); qn = qmul(qz(np.stack([T[:, 0]*ho/rad, T[:, 1]*ho/rad, np.full(regen, rad)], 1)/np.linalg.norm(np.stack([T[:, 0]*ho/rad, T[:, 1]*ho/rad, np.full(regen, rad)], 1), axis=1, keepdims=True)), qachse(g.normal(size=(regen, 3)), g.normal(0, .3, regen)))
    kf = lambda f: k0+(1-k0)*float(feder(f, f0, dauer, 1.1))
    def fn(f):
        k = kf(f); v = abs(kf(f+.5)-kf(f-.5))*60; X = P*(k, k, 1); X[:, 2] = P[:, 2]-h(P[:, 0], P[:, 1])*(1-k); X[:, 2] += min(.03, v*.012)*np.abs(np.sin(ph+f*1.7)); q = qmul(qachse(ax, am*min(1.6, v)*np.sin(ph+f*1.3)), Q) if v > .02 else Q
        d = np.clip((land-f)/FPS, 0, 9); Y = T*(k, k, k); Y[:, 2] += 4.9*d*d+d*1.2; s = ((d < math.sqrt(hoch/4.9)) & (f >= f0-6)).astype('f4'); q2 = qmul(qachse(ax2, sp*d), qn); setze(o, np.concatenate([X, Y]), np.concatenate([q, q2]), np.concatenate([np.ones(n), s])); core.scale = (k,)*3
    jedes(fn); return kf
def s5(t):          # knee-high heap, then the case laughs with its lid
    neu(); studio(s=1.3, mitte=(0, 0, .8), fuell=.75, key=.72, kante=.6); K = zimmer([20], 1.35); z = t.wort('zwanzig'); la = t.wort('lacht'); de = t.wort('Der'); wachshaufen(.75, .5, z, 3)
    h, Mo = jonas('steht', loc=(.34, .80), dreh=-.1); Mo.idle(h, 0, t.N, seed=4); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'strahlt', z, 1., 5); Mo.set_pose(h, 'steht', 0, **RUECKEN); Mo.look(h, (0, 0, .4), 0, head=.9); Mo.look(h, (.05, -1.2, .3), de+2, head=.9); Mo.emotion(h, 'genervt', la-2, 1., 6); e = eyes_(h); gesichtslicht(e, .5)
    C = Koffer(loc=(-.42, -1.00, 0), dreh_=.06); auf = -1.85; C.klappe([(1, auf), (de+3, auf), (de+8, auf-.12), (la-3, auf)]+[(la-3+4*i+(0 if i % 2 else 0), (-.28, -1.35)[i % 2]) for i in range(1, 7)]+[(t.N, -1.0)]); k = [(1, (0, 0, .06)), (la-2, (0, 0, .06))]+[(la-2+4*i, (-.10 if i % 2 else .05, 0, .06+.05*(-1)**i)) for i in range(1, 6)]+[(t.N, (-.02, 0, .06))]; key(C.g, 'rotation_euler', k); key(C.g, 'location', [(1, (-.44, -.92, 0)), (de, (-.44, -.92, 0)), (la-3, (-.02, -1.27, 0))]+[(la-3+2*i, (-.02, -1.27, .028*(i % 2))) for i in range(1, 12)])
    kamera([(1, (-.10, -3.0, 1.20), (.02, .1, .60)), (z+8, (-.06, -3.05, 1.12), (.02, .1, .60)), (de-3, (-.04, -2.95, 1.05), (.03, .1, .60)), (la-4, (-.12, -2.55, .52), (.03, 0, .47)), (t.N, (-.10, -2.40, .46), (.03, 0, .47))], 38)
# ================================================================= the doll's house room: 3 x 4.5 x 3 m inside; 2^26 coins = 38.7 m3 -> 2.87 m deep
RB, RT, RH, PEGEL = 3., 4.5, 3., 2.87
def scheibe_kachel(tief=.016):
    """coins as they lie against a pane (front side = -y at 0): x, z in 0..L"""
    P, Q = _phys('scheibe'); P, Q = P[-1], Q[-1]; P = P-(0, -.022, 0); k = (P[:, 1] < tief) & (np.abs(P[:, 0]) < .115) & (P[:, 2] > .003) & (P[:, 2] < np.percentile(P[:, 2], 95)-.004); P, Q = P[k], Q[k]; P = P+(.115, 0, -.003); return P, Q, .23, float(P[:, 2].max())
def schnittwand(b, h, seed=1):
    P, Q, lx, lz = scheibe_kachel(); g = np.random.default_rng(seed); A = []; B = []
    off = g.uniform(0, lx, 999)
    for i in range(int(math.ceil(b/lx))+1):
        for j in range(int(math.ceil(h/lz))):
            p = P.copy(); q = Q.copy()
            if g.random() < .5: p[:, 0] = lx-p[:, 0]; q = q*(1, 1, -1, -1)       # mirrored in x
            A.append(p+(i*lx-b/2-off[j], 0, j*lz)); B.append(q)
    A = np.concatenate(A); B = np.concatenate(B); k = (np.abs(A[:, 0]) < b/2-.004) & (A[:, 2] < h) & (A[:, 2] > .006); return A[k], B[k]
def puppenhaus():
    """floor, three walls and ceiling, 12 cm thick, cut open at y = 0"""
    d = .12; aus = farbe('putz', '#f3efe6', .85, relief=.15, korn=40); inn = farbe('tapete', '#f6e3b0', .85); sn = farbe('schnittrand', '#d9564a', .6); O = []
    O.append(box((RB+2*d, RT+d, d), (0, (RT+d)/2, -d/2), aus, .004)); O.append(box((RB, RT, .02), (0, RT/2, .002), tischholz(), .001)); O.append(box((RB+2*d, RT+d, d), (0, (RT+d)/2, RH+d/2), aus, .004))
    for x in (-1, 1): O.append(box((d, RT+d, RH), (x*(RB+d)/2, (RT+d)/2, RH/2), aus, .004)); O.append(box((.01, RT, RH), (x*(RB/2-.005), RT/2, RH/2), inn, 0))
    O.append(box((RB, d, RH), (0, RT+d/2, RH/2), aus, .004)); O.append(box((RB, .01, RH), (0, RT-.005, RH/2), inn, 0))
    for gr, loc in (((RB+2*d, .02, d), (0, -.010, -d/2)), ((RB+2*d, .02, d), (0, -.010, RH+d/2)), ((d, .02, RH), (-(RB+d)/2, -.010, RH/2)), ((d, .02, RH), ((RB+d)/2, -.010, RH/2))): O.append(box(gr, loc, sn, .003, 'schnittflaeche'))
    return O
def glasmat():
    if 'pane' in kern._M: return kern._M['pane']
    m = mat('pane', '#d8f2ff', .02); nt = m.node_tree; N = nt.nodes; L = nt.links.new; out = next(q for q in N if q.type == 'OUTPUT_MATERIAL'); tr = N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (.90, .97, 1, 1); gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .12; fr = N.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.12; mx = N.new('ShaderNodeMixShader'); L(fr.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); return m
def scheibe():
    """pane in an aluminium frame in front of the cut (y = -0.05), shape key `beule` bulges it"""
    n = 30; V = []; 
    for j in range(n+1):
        for i in range(n+1): V.append((-RB/2+RB*i/n, 0, RH*j/n))
    F = [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(n) for i in range(n)]; o = kern._mesh('pane', V, F, glasmat()); o.shape_key_add(name='Basis'); k = o.shape_key_add(name='beule')
    for q, v in zip(k.data, V): q.co = (v[0], -.30*math.cos(v[0]/RB*math.pi)*math.sin(v[2]/RH*math.pi)**.8, v[2])
    a = M('stahl'); r = .05; fr = [box((RB+.10, .05, r), (0, 0, .0), a, .008), box((RB+.10, .05, r), (0, 0, RH), a, .008), box((r, .05, RH), (-RB/2-.02, 0, RH/2), a, .008), box((r, .05, RH), (RB/2+.02, 0, RH/2), a, .008)]; g = gruppe([o]+fr, (0, 0, 0), 'scheibe'); g.location = (0, -.05, 0); return g, k
def boden(): return box((40, 40, .1), (0, 0, -.17), farbe('grund', '#a9dcf5', .7, leucht=.30), 0)
def fall(P, n0, f0, f1, seed):   # coins raining inside the room behind the pane
    g = np.random.default_rng(seed); return np.stack([g.uniform(-RB/2+.05, RB/2-.05, n0), g.uniform(.0, .6, n0), np.zeros(n0)], 1), g.uniform(f0, f1, n0), g.normal(size=(n0, 3)), g.uniform(6, 16, n0)
def fuellung(pegel, regen=None, f0=1):
    """coins behind the pane up to pegel(f)"""
    P, Q = schnittwand(RB, PEGEL+.02, 5); w = lambda x, y: .035*wellen(8, x, y, 1.6); T, Tq = belag(w, -RB/2+.01, RB/2-.01, 0, 1.6, 4, .006); P[:, 1] += .004; top = w(P[:, 0], P[:, 1]); p = fernvorbild(); o = streu(P, Q, [p]); core = box((RB-.01, RT-.05, 1.), (0, RT/2+.03, -.5), kernmat(), 0); core.scale = (1, 1, 1); N0 = 900; X, tt, ax, sp = fall(P, N0, *(regen or (0, 1)), 3)
    g = np.random.default_rng(1); am = g.normal(0, .5, len(P)); axp = g.normal(size=(len(P), 3)); ph = g.uniform(0, 6.28, len(P))
    def fn(f):
        z = pegel(f); v = abs(pegel(f+.5)-pegel(f-.5)); k = P[:, 2] < z+top; Pk = P[k]; Qk = Q[k]
        if v > .004: u = min(1, v*9); Pk = Pk+np.stack([0*ph[k], 0*ph[k], .012*u*np.sin(ph[k]+f*2.1)], 1); Qk = qmul(qachse(axp[k], am[k]*u*np.sin(ph[k]+f*1.3)), Qk)
        Tz = T+(0, 0, z); d = (f-tt)/FPS; Y = X+0; Y[:, 2] = RH-.02-4.9*np.clip(d, 0, 9)**2-1.5*np.clip(d, 0, 9); s = ((d > 0) & (Y[:, 2] > z)).astype('f4') if regen else np.zeros(N0); q = qachse(ax, sp*np.clip(d, 0, 9)); setze(o, np.concatenate([Pk, Tz, Y]), np.concatenate([Qk, Tq, q]), np.concatenate([np.ones(len(Pk)+len(Tz)), s])); core.location.z = z-.5-.012; core.scale.z = 1
        core.location.z = (z-.012)/2; core.scale.z = max(.01, z-.012)
    jedes(fn); return o, core
def raumlicht(): l = common.area((0, 2.2, RH-.05), (0, 2.2, 0), 1.6, 50, (1, .96, .9), 'raum'); l.visible_camera = l.visible_glossy = False
def s6(t):          # day 27: the room fills up to a hand below the ceiling
    neu(); studio(s=2.4, mitte=(0, 0, 1.4), fuell=1.05); boden(); puppenhaus(); raumlicht(); g, k = scheibe(); z = t.wort('siebenundzwanzig'); mi = t.wort('Million'); fuellung(lambda f: PEGEL*(.5+.5*float(feder(f, z, 13, .25))), (z-9, z+8)); key(k, 'value', [(1, .0), (z+3, .0), (z+14, .42), (z+20, .34), (mi, .40), (mi+6, .36), (t.N, .46)])
    KL = Kalender([26, 27], (0, -.09, RH+.38), 3.4); KL.reiss(0, z-3, 14)
    h, Mo = jonas('steht', loc=(.62, -1.0), dreh=-.25); import actors; actors.place(h, (.62, -1.0, -.12, -.25, 'stand'));      # the floor is 12 cm lower than the room of coins
    Mo.idle(h, 0, t.N, seed=6); Mo.emotion(h, 'freundlich', 0); Mo.set_pose(h, 'steht', 0, **RUECKEN); Mo.look(h, (0, -.2, 3.2), 0, head=.9); Mo.emotion(h, 'genervt', z+6, 1., 6); Mo.look(h, (-.35, -2.2, .2), mi-4, head=.9); gesichtslicht(eyes_(h), .7)
    a = Vector((-.60, -1.35, -.12)); C = Koffer(loc=a, dreh_=.12); key(C.g, 'location', [(1, a), (mi-2, a), (mi+7, a+Vector((.10, -.62, 0))), (t.N, a+Vector((.10, -.64, 0)))], 'raus'); L = common.area(a+Vector((.3, -1.6, 1.4)), a+Vector((0, -.5, .2)), .5, .1, (1, .97, .9), 'blitz'); L.visible_camera = False; key(L, 'data.energy', [(1, 1), (mi+2, 1), (mi+6, 60), (mi+14, 18), (t.N, 18)])
    kamera([(1, (-.20, -5.0, 1.95), (-.02, 0, 1.72)), (z+4, (-.25, -5.2, 1.95), (-.05, 0, 1.70)), (mi-2, (-.12, -6.9, 1.85), (0, 0, 1.42)), (t.N, (-.10, -7.15, 1.80), (0, 0, 1.36))], 43)
def flut(t0, tempo=2.05, H0=PEGEL, drin=RT):
    """dam break: heap surface over (x, s) with s = distance in front of the room (negative: inside), time since the pane went"""
    def h(x, s, f):
        T = max(1e-3, (f-t0)/FPS); c = tempo*T; u = np.clip((2-s/c)/3, 0, 1); z = H0*u*u; front = 2*c*(1-.10*np.abs(x)-.05*np.sin(x*5+1)-.03*np.sin(x*13)); z = z+.16*np.sqrt(np.clip(front-s, 0, .25)/.25)*np.clip(s/.3, 0, 1); br = RB/2+.55*np.clip(s, 0, None)+.01; q = np.clip(1.-(np.abs(x)/br), 0, 1); z = np.where(s > 0, z*np.clip(q*3.2, 0, 1)**.7, z); z = z+.05*wellen(int(5), x+0*s, s-1.2*c, .9)*np.clip(z/.3, 0, 1); return np.where((s < front) & (z > .004) & ((s > 0) | (np.abs(x) < RB/2)), z, -.2)
    h.front = lambda x, f: 2*tempo*max(1e-3, (f-t0)/FPS)*(1-.10*np.abs(x)-.05*np.sin(x*5+1)-.03*np.sin(x*13)); return h
def s7(t):          # day 28: the pane pops out, the coins bury the case
    neu(); studio(s=2.4, mitte=(0, 0, 1.4), fuell=1.05); boden(); puppenhaus(); raumlicht(); g, k = scheibe(); b = t.wort('später')+1; ge = t.wort('geschlagen'); dz = -.12
    o, core = fuellung(lambda f: PEGEL); key(k, 'value', [(1, .46), (b-5, .60), (b-1, 1.0), (b+3, .3), (t.N, .1)]); KL = Kalender([27, 28], (0, -.09, RH+.38), 3.4); KL.reiss(0, 2, 12)
    key(g, 'location', [(1, (0, -.05, 0)), (b-1, (0, -.06, 0)), (b+4, (.1, -1.1, .55)), (b+9, (.3, -2.9, 1.7)), (b+15, (.7, -6.0, 3.6)), (b+20, (1.2, -9.5, 5.6))], 'linear'); key(g, 'rotation_euler', [(1, (0, 0, 0)), (b-1, (0, 0, 0)), (b+20, (-1.9, .25, .5))], 'linear')
    zi = [(f, (.02*math.sin(f*2.6), 0, .012*math.sin(f*3.3))) for f in range(b-9, b)]; key(g, 'delta_location', [(1, (0, 0, 0))]+zi+[(b+1, (0, 0, 0))], 'linear')
    h = flut(b-1); G = np.random.default_rng(4); B, Bq = bett(.007); n0 = 150000; X = G.uniform(-3.1, 3.1, n0); S = G.uniform(-2.6, 5.6, n0); j = G.integers(len(B), size=n0); dzz = B[j, 2]*.9; q0 = qmul(qachse(np.tile((0, 0, 1.), (n0, 1)), G.uniform(0, 6.28, n0)), Bq[j]); ax = G.normal(size=(n0, 3)); ph = G.uniform(0, 6.28, n0); p = fernvorbild(); w = streu(np.zeros((1, 3)), [(1, 0, 0, 0)], [p]); km = kernmat(); nx, ny = 150, 190; XX = np.linspace(-3.1, 3.1, nx); SS = np.linspace(-RT+.05, 6.6, ny); xx, yy = np.meshgrid(XX, SS); wk = kern._mesh('wellenkern', np.stack([xx.ravel(), -yy.ravel(), 0*xx.ravel()-1], 1), [(a*nx+i, a*nx+nx+i, a*nx+nx+i+1, a*nx+i+1) for a in range(ny-1) for i in range(nx-1)], km)
    ns = 5000; sx = G.uniform(-1.5, 1.5, ns); sz = G.uniform(.1, 2.8, ns); st = b+G.uniform(0, 9, ns); vy = G.uniform(1.5, 6.5, ns); vx = sx*G.uniform(.1, 1.1, ns); vz = G.uniform(-.5, 2.6, ns); sa = G.normal(size=(ns, 3)); sp = G.uniform(6, 20, ns)
    nl = 7000; lu = G.uniform(-1, 1, nl); lg = G.exponential(.09, nl); lp = G.uniform(0, 6.28, nl); la = G.normal(size=(nl, 3)); lr = (G.random(nl) < .5)*1.; noten = []; an_ = b+11
    def fn(f):
        an = f >= b; o.hide_render = core.hide_render = an; w.hide_render = wk.hide_render = not an
        if not an: return
        T = (f-b+1)/FPS; s = (S+2.6+2.2*T) % 8.2-2.6; x = X*(1+.10*np.clip(s, 0, 4)/2); H = h(x, s, f); e = .02; hx = (h(x+e, s, f)-h(x-e, s, f))/(2*e); hs = (h(x, s+e, f)-h(x, s-e, f))/(2*e); m = H > .006; nn = np.stack([-np.clip(hx, -2, 2), np.clip(hs, -2.5, 2.5), np.ones(n0)], 1); nn /= np.linalg.norm(nn, axis=1, keepdims=True); P = np.stack([x, -s, H+dz], 1)+nn*dzz[:, None]; unr = .55*np.sin(ph+f*.55); q = qmul(qz(nn), qmul(qachse(ax, unr), q0)); P[:, 2] += .025*np.abs(np.sin(ph+f*.7))*(s > -.5)
        d = np.clip((f-st)/FPS, 0, 9); Y = np.stack([sx+vx*d, -.02-vy*d, sz+vz*d-4.9*d*d], 1); hh = h(Y[:, 0], -Y[:, 1], f)+dz; ok = (f > st) & (Y[:, 2] > np.maximum(hh, dz)); br = 1.5+.5*np.clip(h.front(0, f), 0, 9); lx = lu*br; lv = np.maximum(0, h.front(lx, f)*(1-.10*np.abs(lu)**3)-.10)+lg*min(1, T*3); L_ = np.stack([lx, -lv, np.full(nl, dz+.002)+.05*np.abs(np.sin(lp+f*.8))*(lg > .05)*min(1, T*2)], 1); lq = qachse(la, .5*lp+f*.45*lr)
        setze(w, np.concatenate([P[m], Y[ok], L_]), np.concatenate([q[m], qachse(sa, sp*d)[ok], lq]))
        for i_, s_ in enumerate(noten): s_.location.z = max(s_.location.z*0+dz+.05, float(h(np.array([s_.location.x]), np.array([-s_.location.y]), f)[0])+dz+.035+(.35 if i_ else .28)*math.sin(math.pi*float(np.clip((f-an_)/12, 0, 1))))
        z = h(xx.ravel(), yy.ravel(), f)+dz; z = z-.010-.16*np.clip(1-(z-dz)/.16, 0, 1)*(yy.ravel() > .02); V = np.stack([xx.ravel(), -yy.ravel(), z], 1); wk.data.vertices.foreach_set('co', V.astype('f4').ravel()); wk.data.update(); wk.data.update_tag()
    jedes(fn); C = Koffer(loc=(-.10, -1.75, dz), dreh_=.10, auf=-1.8); a = Vector((-.10, -1.75, dz)); an = b+11; C.klappe([(1, -1.8), (an, -1.8), (an+4, -.45), (an+9, 0), (t.N, 0)])
    for f in range(1, t.N+1):          # carried by the wave, sinks in until only the handle side looks out
        u = max(0, f-an); y = a.y-.115*u*math.exp(-u/16.); ob = float(h(np.array([a.x]), np.array([-y]), f)[0]) if f >= b else -1; q = float(ss(u, 0, 9)); C.g.location = (a.x+.012*u*math.exp(-u/12), y, max(a.z, a.z+max(0, ob)*.96-.075*q)); C.g.rotation_euler = (-.62*q, .16*q+.05*math.sin(u*.8)*q, .10+.24*q); C.g.keyframe_insert('location', frame=f); C.g.keyframe_insert('rotation_euler', frame=f)
    import props_dinge as Qd
    for i, (x0, y0, x1, y1, r) in enumerate(((-.25, -1.75, -.48, -3.05, .5), (.05, -1.75, .42, -3.15, -.6))):
        bm = Qd.MB(1); Qd.scheine(bm, 100, (0, 0, 0), Qd.rx(-90), 2+i, curl=.02, wave=.006); s_ = Qd.done(bm, 'schein', (0, 0, 0)); noten.append(s_); K = [(1, (x0, y0, dz+.07)), (an, (x0, y0, dz+.07)), (an+5, ((x0+x1)/2, (y0+y1)/2, .85)), (an+12, (x1, y1, .80)), (t.N+4, (x1, y1-.1, .52))]; [key(s_, 'location', [(f_, q_[c_]) for f_, q_ in K], i=c_) for c_ in (0, 1)]; key(s_, 'rotation_euler', [(1, (0, 0, r)), (an, (0, 0, r)), (an+6, (1.2, r, 2*r)), (an+12, (.25, -r*.3, 2*r)), (t.N, (.30, -r*.25, 2*r))])
    cam = kamera([(1, (.10, -6.9, 1.30), (0, 0, 1.55)), (b, (.08, -6.6, 1.20), (0, 0, 1.50)), (b+12, (.05, -6.4, 1.15), (0, -.8, 1.05)), (t.N, (.0, -5.95, 1.45), (0, -2.2, .30))], 42)
    for f in range(1, t.N+1): u = math.exp(-(f-b)/3.5)*math.cos((f-b)*2.2) if f >= b else 0; cam.delta_location = (.03*u, 0, .06*u); cam.keyframe_insert('delta_location', frame=f)
# ================================================================= studio pictures
def s8(t):          # the whole block copies itself: 1, 2, 4, 8 blocks
    neu(); studio(s=.32, mitte=(0, 0, .04), fuell=1.15); box((4, 4, .1), (0, 0, -.05), farbe('grund', '#a9dcf5', .6, leucht=.30), 0); p = [vorbild(1)]; g = np.random.default_rng(2); a = .0168; B = np.array([((i-1.5)*a+g.normal(0, .00016), (j-1.5)*a+g.normal(0, .00016), D*(k+.5)) for i in range(4) for j in range(4) for k in range(12)]); n = len(B); q1 = lambda: qachse(np.tile((0, 0, 1.), (n, 1)), g.uniform(0, 6.28, n)); QQ = np.concatenate([q1() for _ in range(8)]); L = 4*a+.010; f1, f2, f3 = t.wort('verdoppelt')+3, t.wort('ganze')-1, t.wort('Haufen'); hz = 12*D+.0004
    P0 = np.tile(B, (8, 1)); ix = np.repeat(np.arange(8), n); o = streu(P0, QQ, p); wl = np.tile(np.random.default_rng(5).uniform(0, 1, n), 8)
    def fn(f):
        u1, u2, u3 = [float(feder(f, a_, 9, 1.2)) for a_ in (f1, f2, f3)]; bit = lambda b: ((ix >> b) & 1).astype(float); X = P0.copy(); X[:, 0] += L*(bit(0)*u1-.5*u1); X[:, 1] -= L*(bit(1)*u2-.5*u2)+2*L*(bit(2)*u3-.5*u3); X[:, 2] += .0004*sum(bit(b)*(b+1)*np.clip(1-u, 0, 1) for b, u in enumerate((u1, u2, u3))); s = np.where((bit(0) > 0) & (f <= f1) | (bit(1) > 0) & (f <= f2) | (bit(2) > 0) & (f <= f3), 0, 1); setze(o, X, QQ, s)     # the tiny lifts: never exactly inside each other, coinciding faces render black
    jedes(fn); kamera([(1, (.07, -.170, .130), (0, 0, .002)), (f1, (.06, -.165, .125), (0, 0, .002)), (f1+8, (.10, -.275, .215), (0, 0, -.006)), (f2, (.10, -.275, .215), (0, 0, -.006)), (f2+8, (.12, -.33, .30), (0, 0, -.010)), (f3, (.12, -.325, .295), (0, 0, -.010)), (f3+8, (.13, -.42, .46), (0, 0, -.024)), (t.N, (.07, -.40, .43), (0, 0, -.024))], 44)
def waage():
    """brass balance, beam 40 cm; returns (beam empty, [pan empties], pointer height)"""
    ms = M('messing'); hz = .27; A0 = .098; rp = .046; kl = -.165; dreh([(0, 0), (.060, 0), (.062, .005), (.059, .011), (.044, .015), (.030, .022), (.016, .032), (.009, .048), (.0065, .08), (.0065, hz-.05), (.010, hz-.04), (.010, hz-.02), (.005, hz-.012), (.004, hz+.004), (0, hz+.004)], ms, 96, 'saeule'); 
    n = 40; top = []; bot = []
    for i in range(n+1): x = -A0+2*A0*i/n; w = .0035+.009*(1-abs(x)/A0)**1.3; top.append((x, w)); bot.append((x, -w*.55))
    A = top+bot[::-1]; k = len(A); V = [(x, y, z) for y in (-.004, .004) for x, z in A]; F = [tuple(range(k))[::-1], tuple(range(k, 2*k))]+[(i, (i+1) % k, (i+1) % k+k, i+k) for i in range(k)]; bk = kern._mesh('balken', V, F, ms, False); fase(bk, .0012, 2); ze = dreh([(0, 0), (.0020, .004), (.0012, .10), (0, .105)], M('plastik_rot'), 24, 'zeiger', (0, -.0125, 0)); ze.rotation_euler = (math.pi, 0, 0); kn = zyl(.009, .030, (0, 0, 0), ms, 'y', .002); E = gruppe([bk, ze, kn], (0, 0, 0), 'balken'); E.location = (0, 0, hz)
    sk = box((.060, .003, .017), (0, -.0085, hz-.112), M('plastik_weiss'), .001)
    for i in range(-3, 4): box((.0010, .001, .008 if i else .012), (i*.008, -.0103, hz-.112), M('plastik_schwarz') if i else M('plastik_rot'), 0)
    G = []
    for s in (-1, 1):
        pan = dreh([(0, kl), (rp*.7, kl), (rp*.92, kl+.005), (rp, kl+.012), (rp-.0012, kl+.0125), (rp*.89, kl+.0065), (rp*.7, kl+.002), (0, kl+.002)], ms, 96, 'schale'); O = [pan, zyl(.003, .016, (0, 0, .0), ms, 'y')]
        for q in range(3): c = q*2*math.pi/3+math.pi/2; O.append(schlauch([(0, 0, -.004), ((rp-.001)*math.cos(c), (rp-.001)*math.sin(c), kl+.012)], .0009, ms, n=6))
        g = gruppe(O, (0, 0, 0), 'schale'); G.append(g)
    return E, G, hz, kl+.002
def s9(t):          # all days so far on the left weigh as much as the one new day on the right
    neu(); studio(s=.32, mitte=(0, 0, .13), fuell=1.15); box((4, 4, .1), (0, 0, -.05), farbe('grund', '#a9dcf5', .6, leucht=.30), 0); E, G, hz, zb = waage(); g = np.random.default_rng(3); a = .0170; hexa = [(0, 0)]+[(a*math.cos(q*math.pi/3), a*math.sin(q*math.pi/3)) for q in range(6)]; tage = [1, 1, 2, 4, 8, 16]; far = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#0a84ff', '#bf5af2']; pd = .0011
    ta = t.wort('Tag'); al = t.wort('alle'); zu = t.wort('zusammen'); p = [vorbild(1)]; z = zb; PL = []; BD = []
    for i, m in enumerate(tage):
        PL += [(x+g.normal(0, .00015), y+g.normal(0, .00015), z+D*(k+.5), i) for k in range(m) for x, y in hexa]; z += m*D; b = dreh([(0, 0), (.0275, 0), (.0275, pd), (0, pd)], mat('band'+str(i), far[i], .5, leucht=.05), 6, 'band', (0, 0, z)); BD.append(b); z += pd
    PL = np.array(PL); PR = np.array([(x+g.normal(0, .00015), y+g.normal(0, .00015), zb+D*(k+.5)) for k in range(32) for x, y in hexa]); ql = qachse(np.tile((0, 0, 1.), (len(PL), 1)), g.uniform(0, 6.28, len(PL))); qr = qachse(np.tile((0, 0, 1.), (len(PR), 1)), g.uniform(0, 6.28, len(PR))); ol = streu(PL[:, :3], ql, p); er = streu(PR, qr, p); gl = gruppe(BD, (0, 0, 0)); au = ta+7
    for i, b in enumerate(BD):
        f = al-1+i*3; I = b.data.materials[0].node_tree.nodes; pr = next(q for q in I if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
        for ff, v in ((1, .05), (f, .05), (f+3, 2.2), (f+9, .8), (t.N, .8)): pr.default_value = v; pr.keyframe_insert('default_value', frame=ff)
        key(b, 'scale', [(1, (1, 1, 1)), (f, (1, 1, 1)), (f+3, (1.16, 1.16, 1.6)), (f+9, (1.05, 1.05, 1.2)), (t.N, (1.05, 1.05, 1.2))])
    def win(f):
        if f < au: return math.radians(15+.7*math.sin(f*.5))
        d = (f-au)/FPS; return math.radians(15)*math.exp(-d*2.3)*math.cos(d*6.4)
    def fn(f):
        w = win(f); E.rotation_euler = (0, -w, 0)              # left side down
        for s, gg in zip((-1, 1), G): gg.location = (s*.096*math.cos(w), 0, hz+s*.096*math.sin(w))
        for x in (gl, ol): x.location = G[0].location
        d = max(0, (au-f)/FPS); er.location = G[1].location+Vector((0, 0, 4.9*d*d*1.5+d*.7)); er.hide_render = f < ta-8
    jedes(fn); kamera([(1, (.12, -.72, .30), (0, 0, .125)), (au, (.06, -.68, .27), (0, 0, .120)), (t.N, (-.03, -.66, .24), (0, 0, .110))], 50)
def zaun(x0, x1, y, n):
    w = M('plastik_weiss'); O = []
    for i in range(n):
        x = x0+(x1-x0)*i/(n-1); V = [(-.045, -.012, 0), (.045, -.012, 0), (.045, -.012, .82), (0, -.012, .92), (-.045, -.012, .82)]; V += [(a, .012, c) for a, _, c in V]; q = kern._mesh('latte', V, [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)]+[(i_, i_+5, (i_+1) % 5+5, (i_+1) % 5) for i_ in range(5)], w, False); q.location = (x, 0, .02); O.append(fase(q, .006, 2))
    O += [box((x1-x0+.1, .025, .07), ((x0+x1)/2, .026, z), w, .006) for z in (.25, .65)]; g = gruppe(O, (0, 0, 0), 'zaun'); g.location = (0, y, 0); return g
def haus(loc):
    """white family house 9 x 8 m, door 2.1 m"""
    pu = farbe('hauswand', '#fbf7ec', .85, relief=.15, korn=6); dz = mat('dach', '#c9452f', .6, relief=.5, korn=3); ra = M('plastik_weiss'); gl = mat('fenster', '#3f7ea8', .05, lack=1.); O = [box((9, 8, 5.2), (0, 4, 2.6), pu, .03)]
    gi = kern._mesh('giebel', [(-4.5, .0, 5.2), (4.5, .0, 5.2), (0, .0, 8.6), (-4.5, 8, 5.2), (4.5, 8, 5.2), (0, 8, 8.6)], [(0, 1, 2), (4, 3, 5), (0, 2, 5, 3), (1, 4, 5, 2)], pu, False); O.append(gi)
    for s in (-1, 1):
        L = math.hypot(5.2, 3.93); a = math.atan2(3.93, 5.2); b = box((L, 8.9, .20), (s*2.6, 4, 6.72), dz, .03); b.rotation_euler = (0, s*a, 0); O.append(b)
        for q in range(12): u = (q+.5)/12; r = zyl(.07, 8.92, (s*5.2*u, 4, 8.80-3.93*u), dz, 'y', .01, 12); O.append(r)
    def fe(x, z, w=1.2, h=1.3): return [box((w+.2, .10, h+.2), (x, -.03, z), ra, .02), box((w, .06, h), (x, -.07, z), gl, .005), box((.06, .05, h), (x, -.10, z), ra, .005), box((w, .05, .06), (x, -.10, z), ra, .005), box((w+.4, .25, .07), (x, -.10, z-h/2-.12), ra, .01)]
    O += [box((1.25, .12, 2.2), (0, -.03, 1.1), ra, .02), box((1.0, .08, 2.1), (0, -.08, 1.05), mat('tuer', '#1f6fb5', .4, lack=.4), .02), kugel(.05, (.38, -.16, 1.05), 'messing'), box((1.9, .9, .10), (0, -.45, 2.45), dz, .03)]
    for x, z in ((-2.8, 1.5), (2.8, 1.5), (-2.8, 4.0), (0, 4.0), (2.8, 4.0), (0, 6.6)): O += fe(x, z)
    g = gruppe(O, (0, 0, 0), 'haus'); g.location = loc; return g
def wiese(y0=-14, y1=40):
    m = farbe('gras', '#4c9634', .9, fleck=.6, fleck_farbe='#67b043', relief=.6, korn=22); return box((90, 90, .2), (0, 10, -.1), m, 0)
TEIL = 4
def grosskachel(seed):
    """the settled tile cut into TEIL x TEIL small tiles, each a single mesh"""
    return [_kachel(seed, i, j) for i in range(TEIL) for j in range(TEIL)]
def _kachel(seed, i, j):
    P, Q = bett(.0075); st = KACHEL/TEIL; k = (np.floor((P[:, 0]+KACHEL/2)/st) == i) & (np.floor((P[:, 1]+KACHEL/2)/st) == j); P, Q = P[k]-((i+.5)*st-KACHEL/2, (j+.5)*st-KACHEL/2, 0), Q[k]; c = vorbild(2); me = c.data; n = len(me.vertices); v = np.empty(n*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); F = [tuple(p.vertices) for p in me.polygons]; m = len(P); V = (qrot(np.repeat(Q, n, 0), np.tile(v, (m, 1)))+np.repeat(P, n, 0)); FF = [tuple(i+k*n for i in f) for k in range(m) for f in F]; o = kern._mesh('kachel', V, FF, None, False); o.data.materials.append(fernkupfer()); a = o.data.attributes.new('cf', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.repeat(np.random.default_rng(seed*100+i*10+j).uniform(0, 1, m), n).astype('f4')); o.location = (0, 0, -600); o.hide_render = True; return o
def kachelberg(h, x0, x1, y0, y1, maske, seed=1, sk=2.6):
    """height field covered with merged tiles"""
    g = np.random.default_rng(seed); st = KACHEL/TEIL*.92*sk; X, Y = np.meshgrid(np.arange(x0, x1, st), np.arange(y0, y1, st)); x = X.ravel()+g.uniform(-.012, .012, X.size); y = Y.ravel()+g.uniform(-.012, .012, X.size); k = maske(x, y); x, y = x[k], y[k]; n = len(x); P, Q = auflegen(h, np.stack([x, y, g.uniform(-.006, .006, n)], 1), qachse(np.tile((0, 0, 1.), (n, 1)), g.uniform(0, 6.28, n)), .05); return P, qmul(Q, qachse(g.normal(size=(n, 3)), g.normal(0, .05, n)))
def berg(rad, ho):
    k = kegel(rad, ho, 5, .03); return lambda x, y: (lambda z: np.where(z > 0, z+(.10*wellen(11, x, y, 2.2)+.05*wellen(12, x, y, .8))*np.clip(z/.8, 0, 1), z))(k(x, y))
def s10(t):         # day 30: 310 m3 of coins in the front garden
    neu(); studio(s=9., mitte=(0, 2, 2), fuell=.9, key=.85, oben='#1f8fe0', unten='#c9ecff'); wiese(); z = t.wort('dreißig'); mi = t.wort('Millionen'); haus((1.2, 7.6, 0)); rad, ho = 9., 3.65; m0 = Vector((0, 3.0, 0)); h = berg(rad, ho); ma = lambda x, y: h(x, y) > .02; P, Q = kachelberg(h, -9.6, 9.6, -9.6, 9.6, ma); print('Kacheln', len(P)); ka = grosskachel(1); SK = np.full(len(P), 2.6); WK = np.random.default_rng(1).integers(len(ka), size=len(P)); o = streu(P, Q, ka, SK, WK); core = feldnetz(h, -9.6, 9.6, -9.6, 9.6, 170, .03); o.location = core.location = m0; H0 = h(P[:, 0], P[:, 1])
    kf = lambda f: .794+.206*float(feder(f, z, 12, .5))
    # the last wave of single coins runs out to his shoes
    g = np.random.default_rng(6); nw = 42000; wx = g.uniform(-3.4, 3.4, nw); wu = g.beta(1.4, 2.2, nw); B, Bq = bett(.006); j = g.integers(len(B), size=nw); wq = qmul(qachse(np.tile((0, 0, 1.), (nw, 1)), g.uniform(0, 6.28, nw)), Bq[j]); wa = g.normal(size=(nw, 3)); wp = g.uniform(0, 6.28, nw); wo = streu(np.zeros((1, 3)), [(1, 0, 0, 0)], [fernvorbild()]); NS = np.full(nw, 1.7)
    def fn(f):
        k = kf(f); X = P*(k, k, 1); X[:, 2] = H0*k+(P[:, 2]-H0); setze(o, X, Q, SK, WK); core.scale = (k,)*3
        u = float(ss(f, mi-7, mi+11)); reich = .15+2.75*u*(1-.10*np.abs(wx)-.12*np.sin(wx*4)); s = wu*reich; y = m0.y-rad*np.sqrt(np.clip(1-(wx/rad)**2, 0, 1))*k+.35-s; zz = .012+.11*np.clip(1-wu, 0, 1)**1.5*g.permutation(1)[0]+.10*(1-wu)*((wp/6.28)**2)*min(1, u*2+.2); v = 1. if 0 < u < 1 else 0.; setze(wo, np.stack([wx, y, zz+v*.02*np.abs(np.sin(wp+f))], 1), qmul(qachse(wa, .8*v*np.sin(wp+f*.9)), wq), NS)
    jedes(fn); Z = zaun(-3.2, 3.2, -6.05, 33); key(Z, 'rotation_euler', [(1, (0, 0, 0)), (z+3, (0, 0, 0)), (z+9, (1.05, 0, .02)), (z+13, (1.52, 0, .02)), (t.N, (1.50, 0, .02))]); Z.location.y = -5.55; key(Z, 'location', [(1, (0, -5.55, 0)), (z+3, (0, -5.55, 0)), (z+12, (0, -5.95, .03)), (t.N, (0, -5.95, .03))])
    h_, Mo = jonas('steht', loc=(.55, -8.35), dreh=.15, detail='close'); Mo.idle(h_, 0, t.N, seed=3); Mo.emotion(h_, 'strahlt', 0); Mo.set_pose(h_, 'steht', 0); Mo.look(h_, (.2, -12, 1.8), 0); Mo.emotion(h_, 'geschockt', z+2, 1., 5); Mo.set_pose(h_, 'abwehr', z+3); e = eyes_(h_); gesichtslicht(e, .5); Koffer(loc=(-.55, -8.75, 0), dreh_=.15)
    kamera([(1, (e.x-.10, e.y-1.0, e.z+.02), (e.x-.10, e.y, e.z-.06), 52), (z-1, (e.x-.12, e.y-1.05, e.z+.06), (e.x-.12, e.y, e.z-.06), 52), (z+15, (-.7, -14.6, 3.0), (.05, -2.5, 2.35), 36), (t.N, (-.95, -15.4, 3.3), (.05, -2.5, 2.35), 36)], 52)
def sparschwein():
    """pink ceramic pig, 18 cm, looks towards -Y/-X; origin between its feet"""
    ke = mat('schwein', '#f48fb0', .16, lack=1.); O = [kugel(1, (0, 0, .072), ke, (.078, .058, .056)), kugel(1, (-.066, 0, .080), ke, (.040, .042, .040)), dreh([(0, 0), (.0185, 0), (.0205, .004), (.0205, .020), (0, .020)], ke, 40, 'ruessel', (-.118, 0, .074), 'x')]
    for x, y in ((-.040, -.030), (-.040, .030), (.042, -.030), (.042, .030)): O.append(dreh([(0, 0), (.0135, 0), (.0155, .003), (.017, .045), (0, .05)], ke, 32, 'bein', (x, y, 0)))
    bpy.context.view_layer.update(); k = verein(O, 'schwein'); r = k.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .0016; r.use_smooth_shade = True; s = k.modifiers.new('s', 'SMOOTH'); s.iterations = 14; s.factor = .5; K = [mesh(k)]; du = mat('dunkel', '#3a1622', .4); sw = mat('auge', '#0c0c10', .08, lack=1.)
    for y in (-1, 1): K += [kugel(.0052, (-.0985, y*.0185, .0935), sw), kugel(.0016, (-.1030, y*.0185-.001, .0960), M('licht_weiss')), kugel(1, (-.1185, y*.0068, .0745), du, (.0014, .0032, .0046), 3)]
    for y in (-1, 1): e = dreh([(0, .030), (.004, .026), (.0125, .004), (.0125, 0), (0, 0)][::-1], ke, 32, 'ohr', (-.062, y*.026, .108)); e.scale = (.55, 1, 1); e.rotation_euler = (-y*.55, -.35, 0); K.append(e)
    K.append(box((.034, .0055, .004), (.004, 0, .1275), du, .0012)); K.append(schlauch([(.076, 0, .080), (.088, .004, .086), (.090, -.004, .094), (.083, -.003, .096), (.082, .005, .090), (.094, .006, .088)], .0026, ke)); return gruppe(K, (0, 0, 0), 'schwein')
def s11(t):         # the heap dissolves, the single cent fails to split, the pig tilts its head
    neu(); studio(s=.22, mitte=(0, .02, .05), fuell=.9, key=.8); wand(.72, h=(-.4, 1.2)); tisch(0, (1.6, 1.3), (0, .06)); S = sparschwein(); S.location = (.075, .360, 0); S.rotation_euler = (0, 0, .62); sf = t.wort('schafft'); ke = t.wort('keine')
    h = kegel(.26, .17, 7); P, Q = belag(h, -.29, .29, -.29, .29, 3, .012, maske=lambda x, y: h(x, y) > .003); m0 = np.array((-.22, .43, 0)); P = P+m0; o = streu(P, Q, [vorbild(2)]); core = feldnetz(h, -.28, .28, -.28, .28, 90, .009); core.location = tuple(m0); g = np.random.default_rng(3); n = len(P); T = sf-3+(1-P[:, 2]/P[:, 2].max())*8+g.uniform(0, 4, n); V = g.normal(size=(n, 3))*(.16, .12, .10)+(0, 0, .42)+(P-m0)*(1.2, .6, 0); ax = g.normal(size=(n, 3)); sp = g.uniform(5, 18, n)
    def fn(f):
        d = np.clip((f-T)/FPS, 0, 9); X = P+V*d[:, None]; X[:, 2] -= .25*d*d; s = np.clip(1-d/.62, 0, 1)**.7; setze(o, X, qmul(qachse(ax, sp*d), Q), s); k = 1-float(ss(f, sf-3, sf+8)); core.scale = (max(.001, .4+.6*k), max(.001, .4+.6*k), max(.001, k)); core.hide_render = k < .02
    jedes(fn); a = cent(0); b = bpy.data.objects.new('b', a.data); bpy.context.scene.collection.objects.link(b); b.modifiers.new('k', 'EDGE_SPLIT'); z = D/2; p0 = Vector((-.012, -.012, z)); f = ke; key(a, 'location', [(1, p0), (f-3, p0)]+[(f-2+i, p0+Vector((.0007*(-1)**i, 0, 0))) for i in range(6)]+[(f+5, p0+Vector((0, 0, D+.0003))), (f+8, p0+Vector((-.0030, 0, D+.0001))), (f+11, p0+Vector((-.0036, 0, D+.0001))), (f+13, p0+Vector((0, 0, D+.0003))), (f+14, p0+Vector((.0008, 0, D+.0010))), (f+16, p0), (t.N, p0)]); key(a, 'rotation_euler', [(1, (0, 0, .5)), (f, (0, 0, .12)), (f+11, (0, 0, .10)), (f+13, (0, 0, .12)), (f+14, (0, .10, .12)), (f+17, (0, -.08, .12)), (f+20, (0, 0, .12)), (t.N, (0, 0, .12))])
    b.rotation_euler = (0, 0, -.25); key(b, 'location', [(1, p0), (f+5, p0), (f+8, p0+Vector((.0030, 0, 0))), (f+11, p0+Vector((.0036, 0, 0))), (f+13, p0), (t.N, p0)])
    for fr, hi in ((1, True), (f+5, False), (f+14, True)): b.hide_render = hi; b.keyframe_insert('hide_render', frame=fr)
    key(S, 'rotation_euler', [(1, (0, 0, .62)), (f+13, (0, 0, .62)), (f+21, (.12, .04, .78)), (t.N, (.13, .04, .78))], 'federnd')
    kamera([(1, (-.018, -.200, .092), (.010, .05, .024)), (f, (-.013, -.104, .042), (-.002, .05, .003)), (t.N, (-.012, -.094, .037), (-.002, .05, .001))], 28, fstop=20, scharf=(-.012, -.010, .004))
def DECKEL(Mo, h, ge, N):
    """his left hand takes the side of the lid (thumb on top, fingers below the edge) and lifts it; the hand follows the arc of the lid. The right hand goes back to the lap"""
    ab = ZURUECK['arms']; ru = HAENGT['arm_R']; w0 = dict(AUFLEGEN['arms'], at=(.150, -.400, .095), dir=(-.40, -.90, .10)); GR = dict(curl=(38, 42, 46, 50), thumb=(6, 14, 16), thumb_in=26, joints=(1., 1.05, .8), spread=0)
    def an(w, los=0.):
        y, z = .040-.18, .024; q = Vector((.272+los, .18+y*math.cos(w)+z*math.sin(w), .088-y*math.sin(w)+z*math.cos(w))); c, s = math.cos(KS[1]), math.sin(KS[1]); x, y = KS[0][0]+q.x*c-q.y*s, KS[0][1]+q.x*s+q.y*c
        return dict(space='table', at=(x+.22, y-.53, q.z+los*.6), dir=(-.52, -.84, .05-.4*w*0), palm=(-.80, .45, .28), pole=(.8, .5, -.6), **GR)
    P = lambda f, b, l, r_: Mo.set_pose(h, 'haende_tisch', f, blend=b, table=TZ, arm_L=l, arm_R=r_)
    P(ge-9, 4, an(0, .05), dict(w0, at=(.150, -.400, .235))); P(ge-5, 5, an(0), ab); P(ge+1, 3, an(0), ru); P(ge+4, 5, an(.34), ru); P(ge+9, max(1, N-ge-9), an(.55), ru)
def s12(t):         # he hugs the case, sees the mountain outside, the smile falls; the last picture is the first one again
    neu(); tischszene(t, fenster=FE); si = t.wort('siebenundzwanzig'); ge = t.wort('getauscht'); K = Koffer(loc=KS[0], dreh_=KS[1]); K.klappe([(1, 0), (ge+4, 0), (ge+9, -.34), (t.N, -.55)])
    h_ = berg(9., 3.65); m0 = Vector((1.5, 13.5, 0)); P, Q = kachelberg(h_, -9.4, 9.4, -9.4, 2.5, lambda x, y: h_(x, y) > .3); o = streu(P, Q, grosskachel(1), np.full(len(P), 2.6), np.random.default_rng(1).integers(TEIL*TEIL, size=len(P))); c = feldnetz(h_, -9.4, 9.4, -9.4, 9.4, 120, .03); o.location = c.location = m0; box((60, 40, .1), (0, 24, -.05), farbe('gras', '#4c9634', .9), 0); common.area((-6, 3, 9), (1.5, 11, 1), 5, 5200, (1, .96, .88), 'sonne').visible_camera = False
    m = cent(1); m.location = (.03, -.34, TZ+D/2); m.rotation_euler = (0, 0, .2)
    h, Mo = jonas('sitzt', loc=(-.22, .53), detail='close'); Mo.idle(h, 0, t.N, seed=2); Mo.emotion(h, 'strahlt', 0); Mo.set_pose(h, 'haende_tisch', 0, table=TZ+.140, **AUFLEGEN); DECKEL(Mo, h, ge, t.N); Mo.look(h, (.0, -1.4, 1.2), 0); Mo.look(h, (1.1, 1.6, 1.45), si-2, head=.95, blend=12); Mo.emotion(h, 'traurig', si+9, 1., 7); Mo.look(h, (.12, -.3, .8), ge+3, head=.8, blend=8); e = eyes_(h); gesichtslicht(e, .42)
    kamera([(1, (-.10, -1.02, 1.24), (-.13, .3, 1.09)), (si+8, (-.08, -.88, 1.25), (-.11, .3, 1.12)), (ge+2, (-.08, -.86, 1.25), (-.11, .3, 1.11)), (t.N, *KAM_S)], 50, fstop=9); f = gruppe([], e, 'scharf'); key(f, 'location', [(1, e), (ge+2, e), (t.N, (-.33, -.10, .85))]); bpy.context.scene.camera.data.dof.focus_object = f
