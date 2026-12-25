"""Eigene Stimme: why your voice sounds strange in recordings. Models: ohr.py (ear, larynx) and ../hirnfrost/kopf.py (cut head); both are built once into cache/."""
from kern import *
import kern, os, sys, math, random, importlib.util, subprocess
import numpy as np
D_ = os.path.dirname(os.path.abspath(__file__)); Z = kern.ROOT+'/cache/fakten/eigene-stimme/modelle'
_s = importlib.util.spec_from_file_location('hfilm', kern.HIER+'/hirnfrost/film.py'); hf = importlib.util.module_from_spec(_s); _s.loader.exec_module(hf); K = hf.K; C = .1; cm = hf.cm; st = K.st
sys.path.insert(0, D_)
if not os.path.exists(Z+'/kehl.png'): subprocess.check_call([sys.executable, D_+'/ohr.py'])
import ohr as O
PI = math.pi; A_ = lambda *q: np.array(q, float)
BLAU, ORANGE, GOLD = '#e6fbff', '#ff6200', '#ffb000'
def ez(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return x*x*(3-2*x)
def takt(*fn):
    """functions called with the frame number after every frame change (meshes that change their shape)"""
    import bpy; h = bpy.app.handlers.frame_change_post; h.clear(); h.append(lambda sc, dg=None: [q(sc.frame_current) for q in fn]); [q(1) for q in fn]
def glanz(name, farbe, leucht=.5, **k): return mat(name, farbe, k.pop('rau', .25), leucht=leucht, lack=.5, **k)
def attr(o, name, w, art='FLOAT'):
    a = o.data.attributes.new(name, art, 'POINT'); a.data.foreach_set('value' if art == 'FLOAT' else 'vector', np.asarray(w, 'f4').ravel())
def punkte(o): v = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('co', v); return v.reshape(-1, 3)
# ------------------------------------------------------------------ warm waves that run through bone (attributes weg = distance from the source, wm = mask)
def wellenmat(m, k=2.6, farbe=ORANGE, leucht=.20, breite=(-.1, .7), saum=1.6, grund=.12):
    """adds travelling bands to a material: value nodes w_an, w_phase, w_front"""
    nt = m.node_tree
    if nt.nodes.get('w_an'): return m
    N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); an, ph, fr = (hf.regler(nt, n) for n in ('w_an', 'w_phase', 'w_front')); a = N('ShaderNodeAttribute'); a.attribute_name = 'weg'; b = N('ShaderNodeAttribute'); b.attribute_name = 'wm'
    def ma(op, x, y=None, z=None):
        q = N('ShaderNodeMath'); q.operation = op
        for i, w in enumerate((x, y, z)):
            if w is None: continue
            if isinstance(w, (int, float)): q.inputs[i].default_value = w
            else: L(w, q.inputs[i])
        return q.outputs[0]
    d = a.outputs['Fac']; si = ma('SINE', ma('SUBTRACT', ma('MULTIPLY', d, k), ph.outputs[0])); r = N('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = breite; L(si, r.inputs[0]); band = ma('MULTIPLY_ADD', r.outputs[0], 1-grund, grund)
    r2 = N('ShaderNodeMapRange'); r2.interpolation_type = 'SMOOTHSTEP'; L(ma('SUBTRACT', fr.outputs[0], d), r2.inputs[0]); r2.inputs['From Max'].default_value = saum; w = ma('MULTIPLY', ma('MULTIPLY', ma('MULTIPLY', band, r2.outputs[0]), an.outputs[0]), b.outputs['Fac'])
    I = p.inputs['Base Color']; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; A, B = [i for i in mx.inputs if i.type == 'RGBA'][:2]
    if I.is_linked: L(I.links[0].from_socket, A)
    else: A.default_value = I.default_value
    B.default_value = (*rgb(farbe), 1); L(w, mx.inputs[0]); L(next(o for o in mx.outputs if o.type == 'RGBA'), I); p.inputs['Emission Color'].default_value = (*rgb(farbe), 1); L(ma('MULTIPLY', w, leucht), p.inputs['Emission Strength']); return m
def wellen(ms, an, front, tempo=.55):
    for m in ms: hf.wert(m, 'w_an', an); hf.wert(m, 'w_front', front, 'linear'); hf.wert(m, 'w_phase', [(0, 0.), (400, 400*tempo)], 'linear')
# ------------------------------------------------------------------ the cut head
KEHL = A_(6.75, 0, -13.1); TEILE = hf.TEILE
def ruhefarbe(m):
    """painted cut faces stick to the moving mesh"""
    nt = m.node_tree
    if nt.nodes.get('ruhe_'): return m
    n = nt.nodes.new('ShaderNodeAttribute'); n.name = 'ruhe_'; n.attribute_name = 'ruhe'
    for q in nt.nodes:
        if q.type == 'TEX_COORD':
            for l in list(q.outputs['Object'].links): nt.links.new(n.outputs['Vector'], l.to_socket)
    return m
def kieferfeld(v):
    """lower jaw turns around the joint; 1 = about 6 degrees open"""
    x, y, z = v.T; lin = np.interp(x, [-3, -1.3, .2, 5.5, 7.5], [-6.75, -6.65, -6.55, -5.8, -4.6]); w = st(-.12, .45, lin-z)*st(7.7, 5.2, x)*st(-14.5, -10.5, z); a = .105*w; dx, dz = x-7.4, z+3.0; q = np.zeros_like(v); q[:, 0] = dx*np.cos(a)+dz*np.sin(a)*-1*-1-dx; q[:, 2] = -dx*np.sin(a)*-1+dz*np.cos(a)-dz; q[:, 0] = dx*np.cos(a)-dz*np.sin(a)-dx; q[:, 2] = dx*np.sin(a)+dz*np.cos(a)-dz; return q
def zitterfeld(v, n=13, amp=.17):
    """ripple that runs around the skull: two shape keys, sine and cosine"""
    x, y, z = v.T; dx, dz = x-7., z-2.6; r = np.sqrt(dx*dx+dz*dz)+1e-6; w = st(-11, -5, z)*st(2.5, 7.5, r); th = np.arctan2(dz, dx); q = [np.zeros_like(v), np.zeros_like(v)]
    for i, s in enumerate((np.sin(n*th), np.cos(n*th))): q[i][:, 0] = amp*w*s*dx/r; q[i][:, 2] = amp*w*s*dz/r
    return q
class Kopf:
    """cut head that can speak, tremble and glow. beben / mund / wellen take key lists"""
    def __init__(s, ohne=()):
        s.k = hf.kopfschnitt(ohne); s.key = {}; s.wm = []
        for n, o in s.k.items():
            v = punkte(o); n != 'zunge' and attr(o, 'ruhe', v, 'FLOAT_VECTOR'); [ruhefarbe(m) for m in o.data.materials]; o.shape_key_add(name='Basis'); kb = {}
            f = [('mund', kieferfeld(v))] if n in ('gewebe', 'knochen', 'zunge', 'schneidezahn', 'zaehne') else []; z = zitterfeld(v); f += [('sin', z[0]), ('cos', z[1])] if np.abs(z[0]).max() > .01 else []
            for a, d in f: q = o.shape_key_add(name=a); q.data.foreach_set('co', (v+d).ravel()); q.value = 0; kb[a] = q
            s.key[n] = kb
            if n in ('knochen', 'gewebe', 'knorpel', 'zaehne', 'schneidezahn'):
                g = dict(knochen=1., knorpel=.9, gewebe=.42, zaehne=.35, schneidezahn=.35)[n]; attr(o, 'weg', np.linalg.norm(v*(1, .5, 1)-KEHL, axis=1)); w = np.full(len(v), g)
                if n == 'gewebe': w = g*np.clip(st(-7.5, -10.5, v[:, 2])+st(1.4, .3, v[:, 2])*0, 0, 1)
                attr(o, 'wm', w); s.wm += [wellenmat(m) for m in o.data.materials if m.name not in [q.name for q in s.wm]]
        s.falten()
    def falten(s):
        """the vocal fold of the far side, seen from the middle, with the pocket above it"""
        m = mat('stimmlippe', '#fff4e2', .16, sss=.2, sss_r=.02, lack=.9); t = mat('taschenfalte', '#e88a8a', .2, sss=.2, sss_r=.02, lack=.7); s.lippe = schlauch([cm(6.05, .30, -12.98), cm(6.5, .22, -13.08), cm(7.0, .22, -13.14), cm(7.52, .32, -13.10)], .17*C, m, [.7, 1, 1, .7], 'lippe'); s.tasche = schlauch([cm(6.15, .42, -12.35), cm(6.6, .34, -12.42), cm(7.45, .42, -12.45)], .17*C, t, [.7, 1, .7], 'tasche'); s.k['lippe'] = s.lippe; s.k['tasche'] = s.tasche
    def flattern(s, f0, f1, hub=.16):
        for f in range(int(f0), int(f1)+1): a = min(1, (f-f0)/3, (f1-f)/3); s.lippe.location = cm(0, 0, hub*a*(1 if (f//2) % 2 else -1)); s.lippe.scale = (1, 1, 1); s.lippe.keyframe_insert('location', frame=f)
    def beben(s, paare, tempo=1.35):
        """paare = (frame, strength)"""
        a, b = int(paare[0][0]), int(paare[-1][0]); F = [q[0] for q in paare]; W = [q[1] for q in paare]
        for n, kb in s.key.items():
            if 'sin' in kb: hf.skey(kb['sin'], [(f, float(np.interp(f, F, W))*math.cos(f*tempo)) for f in range(a, b+1)], 'linear'); hf.skey(kb['cos'], [(f, -float(np.interp(f, F, W))*math.sin(f*tempo)) for f in range(a, b+1)], 'linear')
    def mund(s, paare):
        for kb in s.key.values(): 'mund' in kb and hf.skey(kb['mund'], paare)
def sprechen(f0, f1, zu=.0, seed=1):
    """jaw values like speech: opens every 4 to 5 frames"""
    r = random.Random(seed); P = [(max(1, f0-3), zu)]; f = f0
    while f < f1: P += [(f, r.uniform(.75, 1.15)), (f+3, r.uniform(.05, .35))]; f += 6
    return P
# ------------------------------------------------------------------ sound in air: rings that run along a path (cm)
def torus(R, r, m, name='ring', bogen=2*PI, n=72): zu = bogen > 6.28; P = [(R*math.cos(a), R*math.sin(a), 0) for a in (np.linspace(0, bogen, 13)[:-1] if zu else np.linspace(-bogen/2, bogen/2, 9))]; o = schlauch(P, r, m, None if zu else [.2, .8, 1, 1, 1, 1, 1, .8, .2], name, zu); o.data.resolution_u = 8; o.data.bevel_resolution = 4; return o
def ringe(weg, gross, f0, f1, dauer, alle=5, dick=.10, m=None, flach=1., ein=.12, aus=.12, s=C):
    """rings travelling along weg = [(x, y, z) ..]; gross = [(u, radius), ..]; a new one every `alle` frames, visible from f0 (first one starts) to f1"""
    from mathutils import Vector; m = m or glanz('schall', BLAU, .85, rau=.2); at = hf.bahn(weg); gu = [q[0] for q in gross]; gr = [q[1] for q in gross]; aus_ = []; j = f0
    while j < f1:
        o = torus(1., dick, m); o.rotation_mode = 'QUATERNION'; aus_.append(o)
        for f in range(max(0, int(j)-1), int(min(j+dauer, f1))+3):
            u = (f-j)/dauer; p, d = at(u); R = float(np.interp(u, gu, gr)); e = min(1, max(0, u/ein), max(0, (1-u)/aus)) if 0 <= u <= 1 and f <= f1+1 else 0; o.location = tuple(np.array(p)*s); o.scale = (R*s*e, R*s*e*flach, R*s*e); o.rotation_quaternion = Vector(d).to_track_quat('Z', 'Y')
            for w in ('location', 'scale', 'rotation_quaternion'): o.keyframe_insert(w, frame=f)
        for c in kurven(o):
            for q in c.keyframe_points: q.interpolation = 'LINEAR'
        j += alle
    return aus_
# ------------------------------------------------------------------ the ear
def ohrmat(name='ohrschnitt'):
    import bpy
    if name in kern._M: return kern._M[name]
    m = mat(name, rau=.34, lack=.25, sss=.1, sss_r=.02); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord'); se = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], se.inputs[0]); co = N('ShaderNodeCombineXYZ'); B = O.B
    for i, (ach, a, b) in enumerate((('X', B[0], B[0]+int((B[1]-B[0])*O.PX)/O.PX), ('Z', B[5]-int((B[5]-B[4])*O.PX)/O.PX, B[5]))): r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = b; L(se.outputs[ach], r.inputs[0]); L(r.outputs[0], co.inputs[i])
    t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(Z+'/ohr.png', check_existing=True); t.extension = 'EXTEND'; L(co.outputs[0], t.inputs[0]); L(t.outputs[0], p.inputs['Base Color']); h = N('ShaderNodeTexImage'); h.image = bpy.data.images.load(Z+'/ohr_h.png', check_existing=True); h.image.colorspace_settings.name = 'Non-Color'; h.extension = 'EXTEND'; L(co.outputs[0], h.inputs[0]); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .7; b.inputs['Distance'].default_value = .012; L(h.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def netzteil(name, m, idx=None, s=C):
    import bpy; R = np.load(f'{Z}/{name}.npz'); v, t = R['v'], R['t']; me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); n = len(t); me.loops.add(3*n); me.loops.foreach_set('vertex_index', t.ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, 3*n, 3, dtype='i4'))
    for q in (m if isinstance(m, list) else [m]): me.materials.append(q)
    if idx is not None: me.polygons.foreach_set('material_index', idx(R).astype('i4'))
    me.polygons.foreach_set('use_smooth', [True]*n); me.update(calc_edges=True); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.scale = (s,)*3; return o
def ohrblock():
    haut = mat('ohrhaut', '#eeb294', .42, sss=.3, sss_r=.03, relief=.12, korn=9, fleck=.15, fleck_farbe='#e39a80'); hohl = mat('ohrhohl', '#e98c86', .22, sss=.2, sss_r=.02, lack=.6, relief=.2, korn=5); rand = mat('ohrrand', '#d98f86', .4)
    def idx(R): t = R['t']; k = R['kappe']; h = R['hohl'][t].mean(1) > .5; return np.where(k, 0, np.where(h, 2, np.where(R['haut'][t].mean(1) > .4, 1, 3)))
    o = netzteil('ohrblock', [ohrmat(), haut, hohl, rand], idx); v = punkte(o); import cv2; kn = cv2.imread(Z+'/ohr_k.png', 0)/255.; i = np.clip(((v[:, 0]-O.B[0])*O.PX).astype(int), 0, kn.shape[1]-1); j = np.clip(((O.B[5]-v[:, 2])*O.PX).astype(int), 0, kn.shape[0]-1); wm = kn[j, i]*(v[:, 1] < .3); attr(o, 'wm', wm); attr(o, 'weg', np.linalg.norm(v-A_(-3.6, 0, -9.5), axis=1)); m = wellenmat(ohrmat(), 3.6); return o
KNO = lambda: mat('gehoerknochen', '#f8efd8', .28, sss=.2, sss_r=.02, lack=.6, relief=.12, korn=8)
def trommelfell(y0=0.):
    """ear drum: shallow cone, leans; shape key `aus` pushes it inwards"""
    n, k = 40, 14; V = []; F = []
    for i in range(k+1):
        r = i/k
        for j in range(n): a = PI*j/(n-1); V.append((.60*r*math.cos(a), .60*r*math.sin(a), .17*(1-r)))
    F = [(i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j) for i in range(k) for j in range(n-1)]; o = kern._mesh('trommelfell', V, F, mat('trommelfell', '#ffd9d2', .2, sss=.3, sss_r=.03, lack=.9)); w = o.modifiers.new('d', 'SOLIDIFY'); w.thickness = .035; w.offset = 0; from mathutils import Matrix, Vector
    a = Vector((.34, 0, -1.12)).normalized(); o.matrix_world = Matrix.Translation(cm(-4.75, 0, -2.28)) @ Matrix(((-a.x, 0, a.z*-1), (0, 1, 0), (-a.z, 0, a.x))).to_4x4() @ Matrix.Scale(C, 4); o.shape_key_add(name='Basis'); v = punkte(o); q = o.shape_key_add(name='aus'); r = np.linalg.norm(v[:, :2], axis=1)/.60; v[:, 2] += .20*(1-r**2); q.data.foreach_set('co', v.ravel()); o.data.shape_keys.key_blocks['aus'].value = 0; return o
def schneckengang(R0=.66, r0=.215, n=130, dreh_=2.5, hoch=.55): return [((R0*math.exp(-.105*a)*math.cos(a), R0*math.exp(-.105*a)*math.sin(a), hoch*(a/(dreh_*2*PI))**1.15), r0*math.exp(-.085*a)) for a in np.linspace(0, dreh_*2*PI, n)]
def innenohr(m=None):
    """cochlea with 2.5 turns, vestibule, three semicircular canals, nerve (cm, positions of ohr.py)"""
    from mathutils import Vector; m = m or mat('schnecke', '#cdbdf0', .2, sss=.25, sss_farbe=(.8, .6, 1), sss_r=.02, lack=.9); x, y, z = O.SCHN; P = schneckengang(); e = schlauch([p for p, r in P], 1., m, [r for p, r in P], 'schnecke'); e.data.resolution_u = 3; e.data.bevel_resolution = 7; e.scale = (C, C, C); e.location = cm(x, y+.12, z); e.rotation_euler = (math.radians(72), 0, math.radians(-14)); aus = [e]
    aus.append(schlauch([cm(x+.50, y+.22, z+.02), cm(x+.10, y+.30, z+.62), cm(-3.0, .12, -1.72), cm(-3.02, .12, -1.45)], .23*C, m, [.75, .9, 1.25, .9], 'vorhof')); aus.append(kugel(.24*C, cm(-3.12, .08, -1.92), m, (.85, 1, 1)))
    for (a, b, c), ro, R in (((-2.80, .02, -1.10), (PI/2, 0, .25), .36), ((-2.86, .25, -1.12), (PI/2, 0, 1.75), .34), ((-3.05, .18, -1.36), (.35, .3, 0), .32)): t = torus(R, .072, m, 'bogengang'); t.scale = (C, C, C); t.location = cm(a, b, c); t.rotation_euler = ro; aus.append(t)
    g = mat('hoernerv', '#ffd23a', .3, sss=.15, sss_r=.02, lack=.5)
    for i in range(5): d = (i-2)*.075; aus.append(schlauch([cm(x+.15, .18, z+.05+d*.5), cm(-1.9, .16+.03*(i % 2), -2.05+d), cm(-1.45, .16, -1.90+d*1.1), cm(-.95, .15, -1.82+d*1.2)], .062*C, g, None, 'hoernerv'))
    return aus
def mittelohr():
    k = KNO(); return dict(hammer=netzteil('hammer', k), amboss=netzteil('amboss', k), steig=netzteil('steigbuegel', k), fell=trommelfell())
def schwingen(mo, f0, f1, tempo=1.7, hub=1.):
    """drum and the three bones move together, the stirrup pumps"""
    from mathutils import Vector
    piv = dict(hammer=A_(-4.5, 0, -1.12), amboss=A_(-4.05, 0, -1.1)); fell = mo['fell'].data.shape_keys.key_blocks['aus']; P = []
    for f in range(int(f0)-1, int(f1)+2):
        a = hub*math.sin((f-f0)*tempo)*min(1, max(0, (f-f0)/2)); P.append((f, a))
        for n in ('hammer', 'amboss'): o = mo[n]; w = a*.13; p = piv[n]*C; o.rotation_euler = (0, -w, 0); r = o.rotation_euler.to_matrix() @ Vector(p); o.location = tuple(A_(*p)-A_(*r)); o.keyframe_insert('rotation_euler', frame=f); o.keyframe_insert('location', frame=f)
        mo['steig'].location = cm(.095*a, 0, 0); mo['steig'].keyframe_insert('location', frame=f)
    hf.skey(fell, P, 'linear')
# ------------------------------------------------------------------ larynx (coronal cut)
def kehlkopf(tiefe=1.7):
    """two halves, front cut open; returns the shape key blocks `offen` of both sides"""
    import bpy; nz, ny = 260, 26; m = mat('kehl_kappe', rau=.3, lack=.35, sss=.1, sss_r=.02); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); at = N('ShaderNodeAttribute'); at.attribute_name = 'bild'
    for n, wo in (('kehl', 'c'), ('kehl_h', 'h')):
        t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{Z}/{n}.png', check_existing=True); t.extension = 'EXTEND'; L(at.outputs['Vector'], t.inputs[0])
        if wo == 'c': L(t.outputs[0], p.inputs['Base Color'])
        else: t.image.colorspace_settings.name = 'Non-Color'; b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .7; b.inputs['Distance'].default_value = .02; L(t.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    schleim = mat('kehl_schleim', '#ea8e8a', .16, sss=.3, sss_r=.04, lack=.9, relief=.1, korn=5); weiss = mat('kehl_lippe', '#fff3e0', .12, sss=.25, sss_r=.03, lack=1.); aussen = mat('kehl_aussen', '#c4474c', .35, lack=.4, relief=.3, korn=6); Kb = []; P0, P1 = O.luftprofil(0.), O.luftprofil(1.35); ok = (P0[:, 1] > -3.3) & (P0[:, 1] < 3.2); P0, P1 = P0[ok], P1[ok]; nz = len(P0)
    aussenx = lambda z: float(np.interp(z, [-3.4, -2.2, -.8, .6, 2.2, 3.3], [1.95, 2.0, 2.2, 2.3, 2.45, 2.55]))
    for s in (-1, 1):
        def bau(PP):        # inner wall over the depth: slit is spindle shaped, closed at the front end
            V = []
            for j in range(ny):
                v = j/(ny-1); g = math.sin(PI*min(1, .30+.70*v))**.8 if v < 1 else 0
                for i in range(nz): x = P0[i, 0]+(PP[i, 0]-P0[i, 0])*g; z = P0[i, 1]+(PP[i, 1]-P0[i, 1])*g; x = x*(1-.75*st(.80, 1., v)*(1-min(1, abs(z)/3)*.3)); V.append((s*x, v*tiefe, z))
            return V
        def kap(PP):
            V = []; g = math.sin(PI*.30)**.8
            for k in range(28):
                u = (k/27)**1.25
                for i in range(nz): x = P0[i, 0]+(PP[i, 0]-P0[i, 0])*g; z = P0[i, 1]+(PP[i, 1]-P0[i, 1])*g; V.append((s*(x+(aussenx(P0[i, 1])-x)*u), 0, z+(P0[i, 1]-z)*u))
            return V
        F = lambda n, m_: [((j*m_+i, j*m_+i+1, (j+1)*m_+i+1, (j+1)*m_+i) if s > 0 else (j*m_+i+1, j*m_+i, (j+1)*m_+i, (j+1)*m_+i+1)) for j in range(n-1) for i in range(m_-1)]
        w = kern._mesh('wand', bau(P0), F(ny, nz), schleim); w.data.materials.append(weiss); q = np.array([abs(P0[i, 1]+.03) < .16 and P0[i, 0] < .33 for i in range(nz-1)]); w.data.polygons.foreach_set('material_index', np.tile(q, ny-1).astype('i4')); c = kern._mesh('kappe', kap(P0), F(28, nz), m); R0 = np.array(kap(P0)); attr(c, 'bild', np.stack([(R0[:, 0]-O.KB[0])/(O.KB[1]-O.KB[0]), (R0[:, 2]-O.KB[2])/(O.KB[3]-O.KB[2]), 0*R0[:, 0]], 1), 'FLOAT_VECTOR')
        for o, fn in ((w, bau), (c, kap)): o.shape_key_add(name='Basis'); k = o.shape_key_add(name='offen'); k.data.foreach_set('co', np.array(fn(P1), 'f4').ravel()); k.value = 0; Kb.append(k)
        attr(c, 'weg', np.linalg.norm(R0, axis=1)); attr(c, 'wm', np.full(len(R0), .8)); Zs = np.linspace(-3.3, 3.2, 40); a = kern._mesh('aussen', [(s*aussenx(z)*(1-.35*(v**3)), v*tiefe*1.15, z) for v in np.linspace(0, 1, 14) for z in Zs], [(j*40+i, j*40+i+1, (j+1)*40+i+1, (j+1)*40+i) for j in range(13) for i in range(39)], aussen); rd = kern._mesh('deckel', [(s*(x0+(aussenx(z)*(1-.35*(v**3))-x0)*u), v*tiefe, z) for z, x0 in ((3.2, P0[-1, 0]), (-3.3, P0[0, 0])) for v in np.linspace(0, 1, 14) for u in np.linspace(0, 1, 8)], [(b*112+j*8+i, b*112+j*8+i+1, b*112+(j+1)*8+i+1, b*112+(j+1)*8+i) for b in (0, 1) for j in range(13) for i in range(7)], schleim)
    kern._mesh('rueckwand', [(x, tiefe*.97, z) for z in (-3.3, 3.2) for x in (-1.3, 1.3)], [(0, 1, 3, 2)], schleim); wellenmat(m, 3.2); return Kb, m
# ------------------------------------------------------------------ cochlea, opened from above (1 unit = 2 mm)
SP = dict(R0=2.05, b=.118, a0=.47, c=.098, T=2.5*2*PI)
def sp(th): return SP['R0']*np.exp(-SP['b']*th), SP['a0']*np.exp(-SP['c']*th), .95*(th/SP['T'])**1.2       # radius, half width, height
def offene_schnecke():
    """bone with a spiral groove (height field) and the membrane that runs in it; returns bone, membrane, (sin, cos) shape keys"""
    n, m = 900, 420; ph = np.linspace(0, 2*PI, n, endpoint=False); r = np.concatenate([np.linspace(.0, 2.75, 340), np.linspace(2.76, 3.35, 80)]); R, F_ = np.meshgrid(r, ph, indexing='ij'); base = .95*np.interp(R, *(lambda t: (sp(t)[0][::-1], (t/SP['T'])[::-1]**1.2))(np.linspace(0, SP['T'], 200))); best = np.full(R.shape, 9.); tief = np.zeros(R.shape)
    for k in range(3):
        th = F_+2*PI*k; ok = th <= SP['T']; c, a, h = sp(np.minimum(th, SP['T'])); u = np.sqrt((R-c)**2+(np.maximum(th-SP['T'], 0)*c)**2)/a; best = np.where(u < best, u, best); tief = np.maximum(tief, np.where(u < 1, 1.25*a*np.sqrt(np.clip(1-u**2, 0, 1))**.8, 0))
    X, Y = R*np.cos(F_), R*np.sin(F_); rng = np.random.default_rng(4); fe = K.nd.gaussian_filter(rng.standard_normal((700, 700)).astype('f4'), 5.5)+.6*K.nd.gaussian_filter(rng.standard_normal((700, 700)).astype('f4'), 10)*1.8; fe /= fe.std(); nz = K.nd.map_coordinates(fe, [(X+3.5)*100, (Y+3.5)*100], order=1); por = st(.55, 1.0, nz)*st(1.35, 1.9, best)*st(1.15, 1.5, R); rand = 3.05+.10*np.sin(F_*3+1)+.06*np.sin(F_*7); zz = base-tief-.13*por; f = np.clip((R-2.75)/.6, 0, 1); zz = zz-1.5*st(.3, 1., f)**1.0*1.; X = np.where(f > 0, (2.75+(rand-2.75)*np.minimum(1, f*2.2))*np.cos(F_), X); Y = np.where(f > 0, (2.75+(rand-2.75)*np.minimum(1, f*2.2))*np.sin(F_), Y)
    V = np.stack([X, Y, zz], -1).reshape(-1, 3); j, i = np.meshgrid(np.arange(len(r)-1), np.arange(n), indexing='ij'); j, i = j.ravel(), i.ravel(); q = np.stack([j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n], 1); mk = mat('sknochen', '#f6ecd2', .42, sss=.15, sss_r=.05, lack=.2, relief=.12, korn=14); o = kern._mesh('sknochen', V, q, mk); nt = mk.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(w for w in nt.nodes if w.type == 'BSDF_PRINCIPLED')
    def farbe(name, hexa, von): a = N('ShaderNodeAttribute'); a.attribute_name = name; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; P_, Q_ = [w for w in mx.inputs if w.type == 'RGBA'][:2]; L(von, P_) if not isinstance(von, tuple) else setattr(P_, 'default_value', von); Q_.default_value = (*rgb(hexa), 1); L(a.outputs['Fac'], mx.inputs[0]); return next(w for w in mx.outputs if w.type == 'RGBA')
    L(farbe('gang', '#ef8f97', farbe('pore', '#b5523c', (*rgb('#f7edd4'), 1))), p.inputs['Base Color']); attr(o, 'gang', st(1.02, .94, best)); attr(o, 'pore', np.clip(por*1.1+.8*st(.4, .8, f)*st(.3, .8, nz), 0, 1)); d = np.sqrt((V[:, 0]+.0)**2+V[:, 1]**2); attr(o, 'weg', 3.6-d); attr(o, 'wm', st(.98, 1.15, best)*1.); wellenmat(mk, 3.4, leucht=.2, saum=.8, grund=.0)
    # membrane with rows of hair cells
    nt_, nq = 900, 15; T = np.linspace(.05, SP['T']-.12, nt_); c, a, h = sp(T); V = []; W = []; F = []
    def ort(th, q, hoch=0.): c, a, h = sp(th); rr = c+q*a*1.0; return A_(rr*math.cos(th), rr*math.sin(th), h-.40*a+hoch*a)
    for t_ in T:
        for i in range(nq): q = -1+2*i/(nq-1); V.append(ort(t_, q, .16*math.exp(-((q+.35)/.3)**2))); W.append((t_, 1-q*q))
    F = [(j*nq+i, j*nq+i+1, (j+1)*nq+i+1, (j+1)*nq+i) for j in range(nt_-1) for i in range(nq-1)]; idx = [0]*len(F); L_ = 0; t_ = .1; S = []
    while t_ < SP['T']-.2: S.append(t_); t_ += .115*sp(t_)[1]/sp(t_)[0]*2.2
    ico = [(0, 0, 1)]+[(math.cos(w), math.sin(w), z) for z in (.72, 0., -.2) for w in np.linspace(0, 2*PI, 8, endpoint=False)]
    for t_ in S:
        for q, g in ((-.42, .085), (.02, .07), (.22, .07), (.42, .07)):
            c, a, h = sp(t_); p0 = ort(t_, q, .14*math.exp(-((q+.35)/.3)**2)); k0 = len(V)
            for x, y, z in ico: e = 1 if z == 1 else (.72 if z == .72 else 1); V.append(p0+A_(x*g*a*1.15*e, y*g*a*1.15*e, (z*.30 if z > 0 else z*.1)*a)); W.append((t_, 1-q*q))
            for b in range(3):
                for w in range(8): F.append((k0, k0+1+w, k0+1+(w+1) % 8) if b == 0 else (k0+1+(b-1)*8+w, k0+1+b*8+w, k0+1+b*8+(w+1) % 8, k0+1+(b-1)*8+(w+1) % 8)); idx.append(1 if q < -.3 else 2)
    ms = [mat('membran', '#ffd9a6', .3, sss=.2, sss_r=.03, lack=.7), mat('haar1', '#ff6f91', .25, lack=.7), mat('haar2', '#b06be0', .25, lack=.7)]; V = np.array(V); W = np.array(W); o2 = kern._mesh('membran', V, F, None)
    for q in ms: o2.data.materials.append(q)
    o2.data.polygons.foreach_set('material_index', np.array(idx, 'i4')); u = W[:, 0]/SP['T']; huelle = .05+st(.42, .80, u)*1.; attr(o2, 'glut', st(.50, .82, u)); o2.shape_key_add(name='Basis'); keys = []; av = sp(W[:, 0])[1]
    for fn in (np.sin, np.cos): q = V.copy(); q[:, 2] += .62*av*W[:, 1]*huelle*fn(W[:, 0]*3.0); kb = o2.shape_key_add(name=fn.__name__); kb.data.foreach_set('co', q.astype('f4').ravel()); kb.value = 0; keys.append(kb)
    for q in ms:
        nt = q.node_tree; p = next(w for w in nt.nodes if w.type == 'BSDF_PRINCIPLED'); v = hf.regler(nt, 'an'); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'glut'; mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; nt.links.new(v.outputs[0], mu.inputs[0]); nt.links.new(a.outputs['Fac'], mu.inputs[1]); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; P_, Q_ = [w for w in mx.inputs if w.type == 'RGBA'][:2]; P_.default_value = p.inputs['Base Color'].default_value; Q_.default_value = (*rgb('#ff5a00'), 1); nt.links.new(mu.outputs[0], mx.inputs[0]); nt.links.new(next(w for w in mx.outputs if w.type == 'RGBA'), p.inputs['Base Color']); p.inputs['Emission Color'].default_value = (*rgb('#ff5a00'), 1); nt.links.new(mu.outputs[0], p.inputs['Emission Strength'])
    return o, o2, keys, ms, mk
# ================================================================== shots
def szene(obs, von, bis):
    """shows objects only between two frames (hard cut inside a shot)"""
    for o in obs:
        if o.hide_render: continue
        for f, v in ((0, von > 1), (von, False), (bis+1, True)): o.hide_render = v; o.keyframe_insert('hide_render', frame=f)
        for c in kurven(o):
            if c.data_path == 'hide_render':
                for k in c.keyframe_points: k.interpolation = 'CONSTANT'
def schnittkameras(liste, *mehr):
    """[(first frame, camera), ..]: hard cuts; further frame functions behind it"""
    import bpy
    def um(f): bpy.context.scene.camera = [c for a, c in liste if a <= max(1, f)][-1]
    takt(um, *mehr)
def alles(): import bpy; return set(bpy.context.scene.objects)
def glashaut(): hf.geist('haut_geist', '#d4f1ff', .035, .7, 2.6); return hf.nahhaut()
def ohr_nah(gr=2.3, vorn=-1.7):
    """inner ear of the near side, enlarged, floats in front of the cut plane at its true place"""
    from mathutils import Matrix; import bpy; vor = alles(); innenohr(); x, y, z = O.SCHN; bpy.context.view_layer.update(); e = bpy.data.objects.new('ohrgruppe', None); bpy.context.scene.collection.objects.link(e)
    for o in alles()-vor-{e}:
        if o.parent is None: o.parent = e
    e.matrix_world = Matrix(((0, gr, 0, O.XC*C), (gr, 0, 0, vorn*C-gr*x*C), (0, 0, gr, (1-gr)*z*C), (0, 0, 0, 1))); return e
MUNDWEG = [(-1.6, -.2, -6.6), (-4, -.4, -6.9), (-8, -.6, -7.3), (-13, -.8, -7.8)]
def aussenkopf(P):
    """whole head from outside, same skin as the cut one; speaks"""
    m = mat('kopfhaut', '#efb596', .45, sss=.3, sss_r=.03, relief=.10, korn=7, fleck=.16, fleck_farbe='#e59d84'); o = hf.hautkopf(m); v = punkte(o); o.shape_key_add(name='Basis'); q = o.shape_key_add(name='mund'); q.data.foreach_set('co', (v+kieferfeld(v)).ravel()); hf.skey(q, P); hf.augen(); b = mat('braue', '#4a2f20', .7)
    for s in (-1, 1): schlauch([cm(-1.62, 1.3*s, 1.55), cm(-1.70, 2.2*s, 1.95), cm(-1.35, 3.6*s, 2.12), cm(-.45, 4.8*s, 1.75)], .24*C, b, [.8, 1.1, .9, .2], 'braue')
    return o
def s2(t):          # speaking: the mouth opens, the folds flutter, two waves start
    studio(s=1.35, mitte=cm(6.8, 0, -1.2)); k = Kopf(); r = t.wort('reden'); d = t.wort('doppelt'); k.mund([(1, .1)]+sprechen(max(4, r-3), t.N)); k.flattern(r-2, t.N+1); ringe(MUNDWEG, [(0, 1.0), (1, 4.4)], d-3, t.N+1, 17, 4, .10)
    wellen(k.wm, [(1, 0.), (d-3, 0.), (d, 1.)], [(d-3, 0.), (d+11, 24.)]); k.beben([(1, 0.), (d+3, 0.), (d+8, .85), (t.N+1, .95)])
    kamera([(1, cm(-6, -40, -8), cm(3.4, 0, -8.2)), (d-4, cm(-9, -53, -6), cm(4.4, 0, -7.4)), (t.N, cm(-13, -58, -5), cm(1.6, 0, -6.9))], 62)
def s4(t):          # the folds themselves, then the whole skull trembles and the warm wave climbs to the inner ear
    studio(s=1.35, mitte=cm(5, 0, -1.2)); vor = alles(); x = t.wort('weil'); sch = t.wort('schädel'); kb, m = kehlkopf(); T_ = 8.
    for q in kb: hf.skey(q, [(f, .5-.5*math.cos(f*2*PI/T_)) for f in range(0, x+2)], 'linear')
    wellen([m], [(1, .0), (3, .9)], [(1, .2), (x-6, 6.)], .8); luft = ringe([(0, .55, -3.6), (0, .55, -1.2), (0, .55, .2), (0, .55, 1.4), (0, .55, 3.6)], [(0, .7), (.35, .42), (.47, .13), (.62, .5), (1, 1.0)], -18, x+1, 22, 8, .10, flach=.55, s=1.); teil1 = alles()-vor; v2 = alles(); g = gruppe([q for q in teil1 if q.parent is None]); g.scale = (.42,)*3; g.location = cm(4, 0, -4)
    k = Kopf(ohne=('hypophyse',)); glashaut(); e = ohr_nah(); k.mund(sprechen(x, t.N, seed=3)); k.flattern(x-1, t.N+1); wellen(k.wm, [(1, 1.)], [(x-4, 0.), (sch+4, 16.), (t.N, 26.)], .75); k.beben([(x-1, .1), (sch-1, .3), (sch+3, 1.25), (t.N+1, 1.15)]); m = kern._M['schnecke']; hf.faerben(m, 'an', (0, 0, 0), (99, 99, 99), ORANGE, .8); hf.wert(m, 'an', [(1, 0.), (sch+4, 0.), (sch+8, 1.1), (sch+13, .6), (t.N, 1.1)])
    teil2 = alles()-v2; szene(teil1, 1, x-1); szene(teil2-{e}, x, t.N+5); a = kamera([(1, cm(1.0, -40, 7), cm(4, 0, -6.6)), (x, cm(5.0, -31, 6), cm(4, 0, -5.8))], 62); b = kamera([(x, cm(-6, -44, -9), cm(4.8, 0, -8.6)), (sch+4, cm(-10, -56, -3), cm(5.8, 0, -5.4)), (t.N, cm(-9, -46, -1), cm(6.6, -2, -4.4))], 62); schnittkameras([(1, a), (x, b)])
def s5(t):          # inside the opened cochlea: low notes move the innermost turn
    studio(s=3.0, mitte=(0, 0, 0)); kn = t.wort('knochen'); ti = t.wort('tiefe'); o, m2, keys, ms, mk = offene_schnecke(); wellen([mk], [(1, .0), (kn-4, .0), (kn, 1.)], [(1, 0.), (kn-4, 0.), (kn+12, 4.2)], .42)
    amp = lambda f: .12*ez(f, kn, kn+6)+.88*ez(f, ti-6, ti+3)
    for i, (kb, fn) in enumerate(zip(keys, (math.cos, math.sin))): hf.skey(kb, [(f, amp(f)*fn(f*.62)*(1 if i == 0 else -1)) for f in range(0, t.N+2)], 'linear')
    for q in ms: hf.wert(q, 'an', [(1, 0.), (ti-6, .05), (ti+2, 1.1), (t.N, .95)])
    kamera([(1, (-1.6, -7.6, 8.6), (0, -.55, -.1)), (ti-3, (.4, -6.6, 7.2), (0, -.35, .1)), (t.N, (1.6, -4.9, 5.6), (0, -.15, .35))], 58)

# ------------------------------------------------------------------ the phone (cm, own design, front looks to -Y, stands upright, middle at 0)
def platte(w, h, d, R, r, m, name='platte', hart=True):
    """rounded slab: corner radius R, soft edge r"""
    n = 9; V = []; F = []; lag = [(-d/2, r), (-d/2+.3*r, .3*r), (-d/2+r, 0), (d/2-r, 0), (d/2-.3*r, .3*r), (d/2, r)]
    for y, i in lag:
        for cx, cz, a0 in ((1, 1, 0), (-1, 1, PI/2), (-1, -1, PI), (1, -1, 1.5*PI)):
            for a in np.linspace(a0, a0+PI/2, n): V.append((cx*(w/2-R)+(R-i)*math.cos(a), y, cz*(h/2-R)+(R-i)*math.sin(a)))
    k = 4*n; F = [(j*k+i, j*k+(i+1) % k, (j+1)*k+(i+1) % k, (j+1)*k+i) for j in range(len(lag)-1) for i in range(k)]+[tuple(range(k))[::-1], tuple(range((len(lag)-1)*k, len(lag)*k))]; o = kern._mesh(name, V, F, m); import bmesh; b_ = bmesh.new(); b_.from_mesh(o.data); bmesh.ops.recalc_face_normals(b_, faces=b_.faces); b_.to_mesh(o.data); b_.free()
    if hart: e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(35)
    return o
def handy(offen=False, N=60, laut=None, seed=1, ruhig=.12):
    """phone with a dancing sound wave on the screen; offen = lower right corner cut open, shows the microphone. laut(f) 0..1. returns (back plate, everything hangs on it; dict)"""
    alu = mat('handy_alu', '#c9d2da', .28, metall=1.); ru = mat('handy_rueck', '#27303c', .3, lack=.5); gl = mat('handy_glas', '#0a0d14', .06, lack=1.); sc = mat('handy_schirm', '#0b2566', .18, lack=.6, leucht=.55); ba = mat('handy_balken', '#7fe3ff', .3, leucht=1.5); w, h, d = 7.2, 15., .86; aus = {}
    rueck = platte(w, h, .3, 1.05, .14, ru, 'handy'); rueck.data.transform(__import__('mathutils').Matrix.Translation((0, d/2-.15, 0))); T = [rueck]; rand = platte(w+.02, h+.02, d-.04, 1.06, .14, alu, 'rand', False); inn = platte(w-.44, h-.44, d*1.4, .86, .02, alu, 'inn', False); bohren(rand, inn); T += [rand, inn]
    loch = [zyl(.11, 1.2, (2.35, -.02, -h/2), ru, 'z')]+[zyl(.07, 1.2, (q, -.02, -h/2), ru, 'z') for q in (-1.5, -1.85, -2.2, -2.55)]; bohren(rand, *loch); w_ = rand.modifiers.new('k', 'EDGE_SPLIT'); w_.split_angle = math.radians(30); T += loch
    front = platte(w-.40, h-.40, .16, .88, .05, gl, 'glas', not offen); front.location = (0, -d/2+.10, 0); schirm = platte(w-.72, h-.72, .06, .74, .02, sc, 'schirm', not offen); schirm.location = (0, -d/2+.0, 0); T += [front, schirm]
    if offen:
        s_ = zyl(4.3, 4, (3.75, 0, -7.6), mat('glasbruch', '#9fc4d8', .3), 'y', n=128); bohren(front, s_); bohren(schirm, s_); T.append(s_); pl = platte(w-.5, 4.6, .12, .8, .02, mat('platine', '#0f7a4a', .4, lack=.4, relief=.1, korn=4), 'platine'); pl.location = (0, .12, -4.95); ak = platte(w-1.1, 6.2, .34, .3, .08, mat('akku', '#3b414b', .45), 'akku'); ak.location = (0, .02, .8); T += [pl, ak]
        r = random.Random(4); gd = mat('kontakt', '#f0c257', .25, metall=1.); ch = mat('chip', '#17191e', .35, lack=.3)
        for i in range(26):
            x, z = r.uniform(.2, 3.0), r.uniform(-6.6, -3.6); g_ = (r.uniform(.12, .5), .12, r.uniform(.12, .4))
            if abs(x-2.35) > .75 or z > -5.4: T.append(box(g_, (x, .02, z), r.choice([ch, gd, ch]), .02))
        kap = dreh([(.13, .5), (.13, .70), (.40, .70), (.46, .62), (.46, .05), (.42, 0), (0, 0)][::-1], mat('kapsel', '#e9edf0', .2, metall=1.), 48, 'kapsel', zu=False); kap.location = (2.35, -.12, -6.42); kap.rotation_euler = (PI, 0, 0); mem = zyl(.34, .05, (2.35, -.60, -6.75), mat('mikromembran', '#ffcf5a', .2, metall=1.), 'y'); ring_ = torus(.36, .05, gd); ring_.location = (2.35, -.62, -6.75); ring_.rotation_euler = (PI/2, 0, 0); T += [kap, mem, ring_]; aus.update(kapsel=kap, membran=mem, mring=ring_)
    r = random.Random(seed); nb = 19
    for i in range(nb):
        x = (i-(nb-1)/2)*.30; hu = .35+.65*math.exp(-((i-(nb-1)/2)/5.5)**2); b = box((.17, .05, 1.), (x, -d/2-.05, 1.0), ba, 0); fase(b, .04, 2); T.append(b); p1, p2 = r.uniform(0, 6), r.uniform(.7, 1.25)
        for f in range(0, N+3, 2): l = 1. if laut is None else laut(f); a = ruhig+(1-ruhig)*l*abs(math.sin(f*p2*.62+p1)*math.sin(f*.31+i*.55)); b.scale = (1, 1, .16+3.3*hu*a); b.keyframe_insert('scale', frame=f)
    for o in T[1:]: o.parent = rueck
    rueck['prop'] = 'handy'; return rueck, aus
def kapselzittern(q, f0, f1, hub=.05):
    for n in ('membran', 'mring', 'kapsel'):
        o = q[n]; p = o.location.copy()
        for f in range(int(f0), int(f1)+1): o.location = (p[0]+hub*(1 if f % 2 else -1), p[1], p[2]+hub*.6*(1 if (f//2) % 2 else -1)); o.keyframe_insert('location', frame=f)
def seil(weg, dick, m, nu=220, nv=20, name='seil'):
    """rope of sound: weg(u, f) -> point, dick(u, f) -> radius; returns object and frame function"""
    F = [(j*nv+i, j*nv+(i+1) % nv, (j+1)*nv+(i+1) % nv, (j+1)*nv+i) for j in range(nu-1) for i in range(nv)]; U = np.linspace(0, 1, nu); a = np.linspace(0, 2*PI, nv, endpoint=False); o = kern._mesh(name, np.zeros((nu*nv, 3))+np.arange(nu*nv)[:, None]*1e-4, F, m)
    def um(f):
        P = np.array([weg(u, f) for u in U], float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-9; up = A_(.15, 1, .1); B1 = np.cross(T, up); B1 /= np.linalg.norm(B1, axis=1)[:, None]+1e-9; B2 = np.cross(T, B1); R = np.array([max(1e-5, dick(u, f)) for u in U])[:, None, None]; V = P[:, None]+R*(np.cos(a)[None, :, None]*B1[:, None]+np.sin(a)[None, :, None]*B2[:, None]); o.data.vertices.foreach_set('co', V.astype('f4').ravel()); o.data.update()
    return o, um
def s7(t):          # the phone only gets the rings from the mouth, the warm wave stays inside
    studio(s=1.35, mitte=cm(0, 0, -3)); k = Kopf(ohne=('hypophyse', 'mitte', 'balken')); ha = t.wort('handy'); nu = t.wort('nur'); lu = t.wort('luft'); k.mund([(1, .8)]+sprechen(4, t.N, seed=5)); k.flattern(1, t.N+1); g, q = handy(True, t.N); g.scale = (C,)*3; g.location = cm(-10.6, -1.4, -2.2); g.rotation_euler = (0, -.42, .10); import bpy; bpy.context.view_layer.update(); mi = g.matrix_world @ __import__('mathutils').Vector((2.35, -.05, -7.4)); mi = A_(*mi)/C
    ringe([(-1.7, -.2, -6.6), (-3.0, -.6, -6.9), tuple((mi+A_(-3.0, -.6, -6.9))/2+A_(0, 0, -.35)), tuple(mi+A_(.25, 0, -.55)), tuple(mi+A_(-.1, 0, .2))], [(0, .8), (.35, 1.35), (.8, .55), (1, .13)], -12, t.N+1, 15, 4, .10, ein=.08, aus=.02); kapselzittern(q, 3, t.N+1)
    wellen(k.wm, [(1, .9), (nu, 1.), (t.N, 1.)], [(1, 22.), (t.N, 26.)], .75); k.beben([(1, .7), (t.N+1, .7)]); kamera([(1, cm(-10, -45, -9), cm(-1.8, 0, -7.4)), (lu, cm(-10, -39, -10), cm(-3.0, 0, -7.8)), (t.N, cm(-10, -33, -10.5), cm(-4.4, 0, -8.0))], 62)
def s8(t):          # the wide golden band goes in, a thin thread comes out
    studio(s=1.3, mitte=(0, 0, 0)); du = t.wort('dünner'); ho = t.wort('höher'); g, q = handy(False, t.N, seed=4); g.scale = (.112,)*3; W = .62; n_ = A_(math.sin(W), 0, math.cos(W)); M_ = A_(.20, 0, .10)
    for f in range(0, t.N+2): a = ez(f, ho-2, ho+1); h_ = .05*abs(math.sin(f*1.05))*(.3+.7*a); g.location = (M_[0]+.02*math.sin(f*1.7), 0, M_[2]+h_); g.rotation_euler = (0, W+.06*a*math.sin(f*2.1), .22); g.keyframe_insert('location', frame=f); g.keyframe_insert('rotation_euler', frame=f)
    gold = glanz('gold', GOLD, .22, rau=.18); fad = glanz('faden', '#d8f8ff', .9, rau=.2); an = hf.bahn([(-1.25, -.35, 2.3), (-.74, -.40, 1.35), (-.88, -.40, .3), (-.86, -.30, -.90), tuple(M_+n_*-1.20+A_(-.03, -.04, 0)), tuple(M_+n_*-.75)])
    def dg(u, f): e = 1-.82*ez(f, du-1, du+5)*st(.10, .75, u); return (.36*e*(.60+.40*math.sin(u*34-f*.75)))*(1-.62*st(.66, .90, u))*st(0, .02, 1.0-u)
    o1, u1 = seil(lambda u, f: an(u)[0]+A_(.05*math.sin(u*9-f*.4), 0, 0), dg, gold, 260, 28); ab = hf.bahn([tuple(M_+n_*.7), tuple(M_+n_*.95), tuple(M_+n_*1.10), (.55, -.10, 1.35), (.25, -.15, 1.65), (.30, -.15, 2.1), (.2, -.1, 2.9)])
    def wf(u, f): a = ez(f, ho-3, ho+3); p, d = ab(u); return p+A_(1, 0, -.25)*(.06+.10*a)*st(.10, .3, u)*math.sin(u*(44+36*a)-f*1.9)
    lauf = lambda f: .25+.75*ez(f, du-6, du+7); o2, u2 = seil(wf, lambda u, f: .024 if u < lauf(f) else 1e-5, fad, 420, 10); takt(u1, u2); kamera([(1, (-1.2, -5.6, .1), (.0, 0, -.16)), (du, (-.5, -5.7, .1), (.10, 0, -.10)), (t.N, (.7, -5.5, .3), (.18, 0, .04))], 62)
# ================================================================== people
def person(t, wer, seed=1, outfit='drinnen', pose='steht', loc=(0, 0), dreh=0., zu=None, blinks=True):
    """actor with idle motion; zu(f) = eyes shut 0..1"""
    import motion as Mo; from actors import eyes; h = mensch(wer, outfit, pose=pose, loc=loc, dreh=dreh)
    if not hasattr(Mo, '_face0'):
        Mo._face0 = Mo._face
        def neu(h, frames, sp, gz):
            ch = Mo._face0(h, frames, sp, gz); fn = getattr(h, 'zu', None)
            if fn:
                z = np.array([fn(f) for f in frames])
                for s_ in ('left', 'right'): ch[f'eye-{s_}-closure'] = np.maximum(ch[f'eye-{s_}-closure'], .97*z); ch[f'eye-{s_}-slit'] *= 1-z; ch[f'eye-{s_}-opened-up'] *= 1-z
            for u, k in getattr(h, 'extra', {}).items(): ch[u] = ch[u]+np.interp(frames, [q[0] for q in k], [q[1] for q in k])
            return ch
        Mo._face = neu
    h.zu = zu; Mo.idle(h, 0, t.N, seed=seed, blinks=blinks and zu is None); return h, Mo, eyes(h)
import_h = lambda c, th=(10, 12, 14), tin=22, j=(.8, 1.05, .7): dict(curl=c, thumb=th, thumb_in=tin, joints=j, spread=0)
PHONE = import_h((4, 5, 6, 8), (10, 14, 18), 26, (.8, 1., .8))
AM_OHR = dict(space='head', at=(.150, -.150, -.055), dir=(-.12, .12, .98), palm=(-.72, -.69, -.05), pole=(.70, -.05, -1), **PHONE)
WEG = dict(space='sh', at=(-.070, -.380, .020), dir=(-.10, -.10, .98), palm=(-.55, .82, .05), pole=(.65, .30, -1), **PHONE)
def telefon(t, h, Mo, seed=1, laut=None):
    g, q = handy(False, t.N, laut, seed); g.scale = (.01,)*3; Mo.attach(h, g, 'R', 'phone', rot=(0, 0, 0), offset=(.03, .004, 0), fingers=False); return g
def schallringe(quelle, richtung, f0, f1, alle=6, dauer=16, r=(.03, .15), weite=.26, dick=.045):
    """rings in metres that leave a small loudspeaker; quelle(f) -> point"""
    from mathutils import Vector; m = glanz('schall', BLAU, .85, rau=.2); d = A_(*richtung); d /= np.linalg.norm(d); j = f0
    while j < f1:
        o = torus(1., dick, m); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(d).to_track_quat('Z', 'Y'); p = A_(*quelle(max(1, j)))
        for f in range(max(0, int(j)-1), int(min(j+dauer, f1))+3): u = (f-j)/dauer; e = min(1, u/.12, (1-u)/.35) if 0 <= u <= 1 and f <= f1+1 else 0; R = r[0]+(r[1]-r[0])*u; e = max(e, 0); o.location = tuple(p+d*weite*u); o.scale = (R*e**.3 if e else 0, R*e**.3 if e else 0, R*e); o.keyframe_insert('location', frame=f); o.keyframe_insert('scale', frame=f)
        for c in kurven(o):
            for q in c.keyframe_points: q.interpolation = 'LINEAR'
        j += alle
def klang(g, f0, f1, **k):
    """rings out of the upper end of the phone"""
    import bpy; sc = bpy.context.scene; sc.frame_set(max(1, int(f0)+4)); bpy.context.view_layer.update(); M_ = A_(*[list(r) for r in g.evaluated_get(bpy.context.evaluated_depsgraph_get()).matrix_world]); sc.frame_set(1); o = M_[:3, 3]+M_[:3, 2]*7.9; u = M_[:3, 2]/np.linalg.norm(M_[:3, 2]); schallringe(lambda f: o+A_(0, -.02, 0)-u*.012, u*.35+A_(0, -1, 0), f0, f1, 5, 16, (.010, .062), .05, .06)
def zimmer():
    """bright living room of the film3d kit, sofa"""
    import set_wohnung, bpy; S = set_wohnung.build('tag'); bpy.context.scene.view_settings.exposure = S['exposure']; return S
def s1(t):          # own voice message: what is that?
    import bpy, actors, set_wohnung; S = zimmer(); w = t.wort('wer'); d = t.wort('denkst'); h, Mo, e = person(t, 'lena', 3, pose='sitzt'); actors.place(h, S['marks']['sofa_l']); bpy.context.view_layer.update(); e = actors.eyes(h); g = telefon(t, h, Mo)
    with Mo.batch(h): Mo.set_pose(h, 'sitzt', 0, arm_R=AM_OHR, head=(0, -4, 0)); Mo.set_pose(h, 'sitzt', w, blend=5, arm_R=WEG, chest=(-5, 0, 0)); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'misstrauisch', d-6, blend=5); Mo.emotion(h, 'geschockt', w, blend=3); Mo.look(h, tuple(A_(*e)+A_(-.10, -.45, -.16)), w, head=.35)
    klang(g, -14, w-3); klang(g, w+3, t.N+1)
    a = math.radians(S['marks']['sofa_l'][3]); v = A_(math.sin(a), -math.cos(a), 0); r = A_(v[1], -v[0], 0); E = A_(*e); set_wohnung.light_actor(tuple(e), S['marks']['sofa_l'][3], tuple(E+v*1.3), 'tag'); kamera([(1, tuple(E+v*1.04+r*.18+A_(0, 0, .02)), tuple(E+A_(0, 0, -.13))), (w-2, tuple(E+v*.86+r*.15), tuple(E+A_(0, 0, -.08))), (w+4, tuple(E+v*1.40+r*.15), tuple(E+A_(0, 0, -.13))), (t.N, tuple(E+v*1.32+r*.12), tuple(E+A_(0, 0, -.12)))], 55)
def s6(t):          # full and warm
    studio(s=.55, mitte=(0, 0, 1.5), key=.8, fuell=.7); vo = t.wort('voll'); wa = t.wort('warm'); h, Mo, e = person(t, 'lena', 4, zu=lambda f: ez(f, wa-3, wa+2)); BR = dict(space='chest', at=(-.045, -.158, -.085), dir=(-.86, .12, .48), palm=(.10, 1, .02), pole=(.9, .0, -.75), still=1, **import_h((12, 14, 18, 22), (8, 10, 12), 8, (1, 1, .8))); AR = dict(space='sh', at=(.21, -.33, -.10), dir=(.35, -.75, .55), palm=(-.10, -.15, 1), pole=(.5, .6, -1), **import_h((9, 13, 17, 22), (4, 6, 8), 0, (1, 1.2, .8)))
    h.extra = {'mouth-open': [(1, .05), (5, .22), (9, .06), (13, .26), (18, .08), (vo, .10), (vo+4, .40), (vo+12, .34), (wa, .20), (wa+4, .44), (t.N, .40)]}
    with Mo.batch(h): Mo.set_pose(h, 'steht', 0, arm_R=BR, arm_L='haengt'); Mo.set_pose(h, 'steht', vo-4, blend=9, arm_R=BR, arm_L=AR, head=(-5, 3, 0), chest=(-3, 0, 0)); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'geruehrt', vo)
    E = A_(*e); gesichtslicht(e, 1.1, 1); og = glanz('band_o', ORANGE, .2, rau=.2); bl = glanz('band_b', BLAU, .7, rau=.2); go = glanz('gold', GOLD, .22, rau=.18); mx = lambda f: ez(f, vo-3, vo+3)
    def bahn_(ver): return lambda u, f: (lambda a: A_(E[0]+(.33+.02*math.sin(a*2))*math.cos(a), E[1]+.10+.30*math.sin(a), E[2]-.225+.15*(u-.5)+ver*(1-mx(f))*(.5+.5*math.sin(a*1.0+1))+.012*math.sin(a*5-f*.4)))(-3.6+u*5.2)
    lauf = lambda f, u: st(0, .06, ez(f, -22, vo+2)*1.12-u)*st(0, .05, u)
    _, u1 = seil(bahn_(.075), lambda u, f: .029*lauf(f, u)*(1-mx(f))*(.68+.32*math.sin(u*60-f*.7)), og, 320); _, u2 = seil(bahn_(-.055), lambda u, f: .012*lauf(f, u)*(1-mx(f))*(.6+.4*math.sin(u*130-f*1.3)), bl, 300, 12); _, u3 = seil(bahn_(0), lambda u, f: (.030+.014*st(.45, .7, u))*mx(f)*(1+.12*math.sin(f*.55))*st(0, .05, u)*st(0, .05, 1-u)*(.72+.28*math.sin(u*64-f*.7)), go, 320, 24); takt(u1, u2, u3)
    kamera([(1, (E[0]-.34, E[1]-1.12, E[2]-.02), (E[0], E[1], E[2]-.17)), (t.N, (E[0]+.26, E[1]-1.0, E[2]-.02), (E[0], E[1], E[2]-.155))], 55)
def s3(t):          # through the air around the cheek, then into the ear canal
    studio(s=.55, mitte=(0, 0, 1.5), key=.8, fuell=.7); vor = alles(); x = t.wort('ins')-1; h, Mo, e = person(t, 'jonas', 5); E = A_(*e); au = t.wort('außen')
    r = random.Random(3); h.extra = {'mouth-open': [(f, r.uniform(.25, .55) if i % 2 else .06) for i, f in enumerate(range(0, x+4, 3))]}
    with Mo.batch(h): Mo.set_pose(h, 'steht', 0, arm_L='haengt', arm_R='haengt'); Mo.emotion(h, 'freundlich', 0)
    gesichtslicht(e, 1.2, -1); W = [(-2.6, -.4, -6.6), (-5.6, -3.4, -6.5), (-5.0, -8.6, -5.8), (.2, -11.4, -4.6), (4.6, -11.4, -3.4), (7.4, -10.2, -2.7), (7.9, -7.6, -2.5)]
    ringe([(E[0]/.01+y, E[1]/.01+x_, E[2]/.01+z) for x_, y, z in W], [(0, .9), (.25, 2.1), (.65, 2.2), (.92, 1.0), (1, .6)], -14, x+2, 30, 5, .085, ein=.06, aus=.05, s=.01); teil1 = alles()-vor; v2 = alles()
    o = ohrblock(); mo = mittelohr(); io = innenohr(); schwingen(mo, x+3, t.N+1, 1.9); ringe([(-10.6, -.1, -2.1), (-8.6, -.05, -2.3), (-7.0, -.02, -2.32), (-6.2, 0, -2.24), (-5.6, 0, -2.18), (-4.95, 0, -2.25)], [(0, 1.7), (.38, .75), (.55, .40), (1, .42)], x-9, t.N+2, 13, 3, .10, ein=.05, aus=.03); teil2 = alles()-v2
    q = .5; g = gruppe([w for w in teil2 if w.parent is None]); g.scale = (q,)*3; g.location = (0, 0, 1.5); P = lambda x_, y, z: (x_*C*q, y*C*q, 1.5+z*C*q); m = kern._M['schnecke']; hf.faerben(m, 'an', (0, 0, 0), (99, 99, 99), '#8fe9ff', .35); hf.wert(m, 'an', [(1, 0.), (x+9, 0.), (x+13, .8), (t.N, .5)])
    szene(teil1, 1, x-1); szene(teil2-{g}, x, t.N+5); a = kamera([(1, (E[0]-.52, E[1]-.80, E[2]+.02), (E[0]-.02, E[1]+.02, E[2]-.085)), (au, (E[0]-.73, E[1]-.61, E[2]+.02), (E[0]-.03, E[1]+.03, E[2]-.075)), (x, (E[0]-.88, E[1]-.33, E[2]+.01), (E[0]-.04, E[1]+.05, E[2]-.065))], 62)
    b = kamera([(x, P(-6.0, -21, -1.2), P(-5.7, 0, -2.6)), (t.N, P(-4.3, -17, -1.4), P(-4.7, 0, -2.55))], 62); schnittkameras([(1, a), (x, b)])
def stern(gr=1., m=None):
    """five-pointed star, 1 unit across, puffy"""
    V = [(0, -.13, 0), (0, .13, 0)]+[((.5 if i % 2 == 0 else .235)*math.sin(i*PI/5), 0, (.5 if i % 2 == 0 else .235)*math.cos(i*PI/5)) for i in range(10)]
    F = [(0, 2+(i+1) % 10, 2+i) for i in range(10)]+[(1, 2+i, 2+(i+1) % 10) for i in range(10)]; o = kern._mesh('stern', V, F, m or mat('stern', '#ffc917', .22, lack=.8, leucht=.18), False); o.scale = (gr,)*3; fase(o, .035, 3); return o
def hopp(o, f, gr): key(o, 'scale', [(1, (0, 0, 0)), (f-1, (0, 0, 0)), (f+5, (gr,)*3)], 'federnd')
def hoerer(h, e, farbe='#ff7a2f'):
    """big headphones without a brand, sit on the head bone. call before any pose"""
    import bpy; E = A_(*e); w = mat('kh_weiss', '#f4f5f6', .3, lack=.4); f = mat('kh_farbe'+farbe, farbe, .3, lack=.5); p = mat('kh_polster', '#2b2d33', .7); O_ = E+A_(0, .088, -.022)
    T = [schlauch([tuple(O_+A_(.092*math.cos(a), .004, .135*math.sin(a))) for a in np.linspace(.18, PI-.18, 11)], .0085, w, None, 'buegel')]
    for s in (-1, 1):
        for r, d, q, m in ((.038, .018, .083, p), (.040, .020, .098, w), (.030, .006, .111, f)): T.append(zyl(r, d, tuple(O_+A_(s*q, 0, -.002)), m, 'x', d*.3))
    bpy.context.view_layer.update(); b = h.rig.pose.bones.get('head') or next(q for q in h.rig.pose.bones if q.name.startswith('head')); inv = (h.rig.matrix_world @ b.matrix).inverted()
    for o in T: c = o.constraints.new('CHILD_OF'); c.target = h.rig; c.subtarget = b.name; c.inverse_matrix = inv
    return T
def wuerfel(foto=None):
    """grey loudspeaker cube, 8 cm, cone to -Y; foto = picture on the back (+Y). origin = middle of the base"""
    import bpy; k = box((.08, .08, .08), (0, 0, .042), mat('wuerfel', '#8f98a3', .45, lack=.15), .009); lo = zyl(.030, .03, (0, -.04, .042), mat('membran_ls', '#23262b', .6), 'y'); bohren(k, lo); T = [k, lo]
    for q in (dreh([(.0345, -.001), (.0345, .003), (.029, .003), (.029, -.001)], mat('sicke', '#d6dbe0', .3, metall=.6), 64, 'ring'), dreh([(0, -.014), (.008, -.014), (.030, -.003), (.030, 0), (.008, -.010), (0, -.010)], mat('membran_ls'), 64, 'konus')): q.rotation_euler = (PI/2, 0, 0); q.location = (0, -.040, .042); T.append(q)
    T.append(kugel(.011, (0, -.034, .042), mat('kalotte', '#3f8fe8', .25, lack=.6), (1, .6, 1)))
    if foto:
        m = mat('foto', '#ffffff', .4); nt = m.node_tree; i = nt.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(foto, check_existing=True); a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'bild'; nt.links.new(a.outputs['Vector'], i.inputs[0]); nt.links.new(i.outputs[0], next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color']); n = .031
        o = kern._mesh('foto', [(n, .0435, .042-n), (-n, .0435, .042-n), (-n, .0435, .042+n), (n, .0435, .042+n)], [(0, 1, 2, 3)], m, False); attr(o, 'bild', A_((.2, .24, 0), (.8, .24, 0), (.8, .9, 0), (.2, .9, 0)), 'FLOAT_VECTOR'); T += [o, box((.069, .0024, .069), (0, .0415, .042), mat('fotopapier', '#ffffff', .5), .0006)]
    return gruppe(T)
def foto_karim():
    f = Z+'/karim.png'
    if not os.path.exists(f): subprocess.check_call([sys.executable, os.path.abspath(__file__), 'foto', f], env=dict(os.environ, PYTHONPATH=os.pathsep.join(q for q in sys.path if q)))
    return f
ZT = 1.12
def tisch(z=ZT):
    m = mat('tisch', '#c98246', .4, lack=.3, fleck=.25, fleck_farbe='#b06c34', korn=6); box((1.5, .55, .04), (0, -.52, z-.02), m, .012); box((1.46, .03, z-.04), (0, -.765, (z-.04)/2), mat('tischfront', '#a8672f', .5, lack=.15), .006)
def s9(t):          # the test: rate the voices, nobody says that your own is among them
    studio(s=.8, mitte=(0, -.2, 1.35), key=.8, fuell=.75); x = t.wort('keiner'); ei = t.wort('eigene'); da = t.wort('dabei'); fo = foto_karim(); h, Mo, e = person(t, 'karim', 6); hoerer(h, e); tisch(); W = [wuerfel(fo if i == 4 else None) for i in range(6)]; X = [-.30+.12*i for i in range(6)]; Y = -.60; r = 24
    with Mo.batch(h): Mo.set_pose(h, 'steht', 0, arm_L='haengt', arm_R='haengt', head=(3, 0, 0)); Mo.emotion(h, 'neutral', 0); Mo.emotion(h, 'schmunzelt', x-4); Mo.emotion(h, 'strahlt', da-2); [Mo.look(h, (X[i], Y, ZT+.05), max(0, 2+i*7), head=.35) for i in range(6)]; Mo.look(h, (.14, -1.6, 1.66), x, head=.6)
    for i, w in enumerate(W):
        P = [(1, (X[i], Y, ZT))]
        for f in range(2+i*7, x-6, 42): P += [(f, (X[i], Y, ZT)), (f+3, (X[i], Y, ZT+.045)), (f+6, (X[i], Y, ZT))]; schallringe(lambda f_, i=i: (X[i], Y-.045, ZT+.042), (0, -1, .10), f+2, f+4, 9, 16, (.02, .062), .17)
        key(w, 'location', P)
        for k in range((3, 2, 4, 3, 5, 2)[i]): o = stern(); o.location = (X[i], Y, ZT+.118+k*.031); hopp(o, 6+i*7+k*2, .036)
    if x+4 < ei: schallringe(lambda f: (X[4], Y-.045, ZT+.042), (0, -1, .1), x, ei-6, 6, 16, (.02, .062), .17)
    key(W[4], 'rotation_euler', [(1, (0, 0, 0)), (ei-3, (0, 0, 0)), (ei+6, (0, 0, PI))], 'federnd'); gesichtslicht(e, 1., -1)
    a = kamera([(1, (-.24, -1.85, 1.62), (-.07, -.35, 1.35)), (x, (.10, -1.72, 1.60), (.05, -.35, 1.36))], 50); b = kamera([(x, (.42, -1.75, 1.46), (.08, -.4, 1.36)), (ei-2, (.36, -1.66, 1.42), (.10, -.45, 1.35)), (t.N, (.25, -1.52, 1.40), (.11, -.45, 1.335))], 50); schnittkameras([(1, a), (x, b)])
def s10(t):         # five stars for myself, three from the others
    studio(s=.8, mitte=(0, -.2, 1.35), key=.8, fuell=.75); sc = t.wort('schöner'); an = t.wort('andere'); k, Mo, ek = person(t, 'karim', 6, loc=(-.215, .02), dreh=8); l, _, el = person(t, 'lena', 8, loc=(.225, .13), dreh=-8); hoerer(k, ek); hoerer(l, el, '#2f9fe0'); tisch(ZT); w = wuerfel(foto_karim()); w.location = (0, -.66, ZT); w.rotation_euler = (0, 0, PI)
    key(w, 'scale', [(1, (1.35,)*3)]+[(4+i*4, (1.35, 1.35, 1.35*(1.07 if i % 2 else .96))) for i in range(t.N//4)])
    for v, n_, bis in ((-1, 5, sc+4), (1, 3, an+4)): schallringe(lambda f, v=v: (v*.05, -.66, ZT+.06), (v, .2, .35), 2, bis, 7, 14, (.02, .05), .13)
    for x, n, f in ((-.155, 5, sc-3), (.155, 3, an-3)):
        for i in range(n): o = stern(); o.location = (x, -.66, ZT+.042+i*.062); hopp(o, max(3, f+i*3), .074)
    with Mo.batch(k, l):
        H = dict(arm_L='haengt', arm_R='haengt')
        for h in (k, l): Mo.set_pose(h, 'steht', 0, **H); Mo.look(h, (0, -.66, 1.15), 0, head=.4)
        Mo.emotion(k, 'freundlich', 0); Mo.emotion(k, 'strahlt', sc-3); Mo.emotion(l, 'neutral', 0); Mo.emotion(l, 'misstrauisch', an-4)
        for i, a in enumerate((9, -5, 8, -3)): Mo.set_pose(k, 'steht', sc+i*8, blend=7, head=(a, 5, 0), **H)
        for i, a in enumerate((9, -8, 8)): Mo.set_pose(l, 'steht', an+i*8, blend=7, head=(0, a, 0), **H)
    gesichtslicht(ek, .7, -1); gesichtslicht(el, .7, 1); kamera([(1, (-.20, -1.95, 1.58), (-.03, -.3, 1.31)), (an-4, (-.08, -1.82, 1.56), (-.03, -.3, 1.32)), (t.N, (.14, -1.72, 1.56), (.0, -.3, 1.32))], 50)
def s11(t):         # the others know that voice; last frame = first frame of s1
    import bpy, actors, set_wohnung; S = zimmer(); ha = t.wort('handy'); er = t.wort('ertragen'); ja = t.wort('jahren'); m = S['marks']['sofa_l']; h, Mo, e = person(t, 'lena', 3, pose='sitzt'); actors.place(h, m); j, _, ej = person(t, 'jonas', 9, pose='sitzt'); actors.place(j, (m[0]+.60, m[1], *m[2:])); bpy.context.view_layer.update(); e = actors.eyes(h); ej = actors.eyes(j); g = telefon(t, h, Mo)
    HA = dict(space='sh', at=(.255, -.105, .030), dir=(.93, .22, -.10), palm=(-.10, .12, -1), pole=(.3, -.5, -1), **import_h((14, 17, 20, 24), (8, 10, 12), 6))
    with Mo.batch(h, j):
        Mo.set_pose(h, 'sitzt', 0, arm_R=WEG, chest=(-3, 0, 0)); Mo.emotion(h, 'misstrauisch', 0); Mo.look(h, tuple(A_(*e)+A_(-.10, -.45, -.16)), 0, head=.4); Mo.look(h, tuple(ej), er+5, head=.5); Mo.emotion(h, 'schmunzelt', er+8); Mo.look(h, None, ja-3); Mo.emotion(h, 'freundlich', ja); Mo.set_pose(h, 'sitzt', ja-4, blend=12, arm_R=AM_OHR, head=(0, -4, 0))
        Mo.set_pose(j, 'sitzt', 0); Mo.emotion(j, 'neutral', 0); Mo.look(j, tuple(e), 0, head=.6); Mo.emotion(j, 'schmunzelt', er-4)
        for i, a in enumerate((12, -3, 9, 0)): Mo.set_pose(j, 'sitzt', er-2+i*8, blend=8, arm_R=HA, head=(a, 0, 0), chest=(2, 0, 6))
    klang(g, ha-10, ja-4); a = math.radians(m[3]); v = A_(math.sin(a), -math.cos(a), 0); r = A_(v[1], -v[0], 0); E = A_(*e); J = (E+A_(*ej))/2; set_wohnung.light_actor(tuple(e), m[3], tuple(E+v*1.3), 'tag'); gesichtslicht(ej, .35, 1)
    kamera([(1, tuple(J+v*2.35+A_(-.05, 0, .04)), tuple(J+A_(-.10, 0, -.20))), (er+14, tuple(J+v*2.2+A_(-.10, 0, .04)), tuple(J+A_(-.11, 0, -.18))), (ja+4, tuple(E+v*1.3+r*.20+A_(.05, 0, .02)), tuple(E+A_(.04, 0, -.13))), (t.N, tuple(E+v*1.04+r*.18+A_(0, 0, .02)), tuple(E+A_(0, 0, -.13)))], 55)
if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[1] == 'foto':
    import bpy; reset(); t = type('T', (), dict(N=5))(); studio('#ffd27a', '#ffe9b8', s=.55, mitte=(0, 0, 1.5), key=.8, fuell=.8); h, Mo, e = person(t, 'karim', 2, zu=lambda f: 0.); Mo.set_pose(h, 'steht', 0); Mo.emotion(h, 'strahlt', 0); gesichtslicht(e, 1.); kamera([(1, (e[0], e[1]-1.2, e[2]), (e[0], e[1], e[2]-.03))], 105, hand=0); einstellen(.5, 16); r = bpy.context.scene.render; r.resolution_x = r.resolution_y = 512; bpy.context.scene.frame_set(1); r.filepath = sys.argv[2]; bpy.ops.render.render(write_still=True)
