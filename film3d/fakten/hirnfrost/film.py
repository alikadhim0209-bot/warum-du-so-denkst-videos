"""Hirnfrost: why ice stings in the forehead. Head model: kopf.py (run it once, it fills cache/fakten/hirnfrost/modelle)."""
from kern import *
import kern, os, sys, math, random
import numpy as np
D_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D_); Z = kern.ROOT+'/cache/fakten/hirnfrost/modelle'
if not os.path.exists(Z+'/mitte.png'): import subprocess; subprocess.check_call([sys.executable, D_+'/kopf.py'])
import kopf as K
C = .1                                                     # one unit = 10 cm; everything about the head is written in cm and scaled here
cm = lambda x, y, z: (x*C, y*C, z*C)
AUSSEN = dict(gewebe=dict(farbe='#e88d8c', rau=.22, sss=.25, sss_r=.03, lack=.6, relief=.25, korn=2.2, fleck=.3, fleck_farbe='#d5656b'), knochen=dict(farbe='#f1e4c6', rau=.45, relief=.12, korn=3, fleck=.2, fleck_farbe='#e2cc9f'), zunge=dict(farbe='#ec8489', rau=.3, sss=.25, sss_r=.03, lack=.45, relief=.5, korn=7), knorpel=dict(farbe='#cfe6ee', rau=.2, lack=.7), hirnhaut=dict(farbe='#f3dcc0', rau=.35, lack=.4),
 grosshirn=dict(farbe='#eeb0a6', rau=.28, sss=.2, sss_r=.03, lack=.55, relief=.08, korn=3), balken=dict(farbe='#fbe9cf', rau=.35, lack=.4), stamm=dict(farbe='#f1cfae', rau=.3, lack=.5), hypophyse=dict(farbe='#e58f6d', rau=.3, lack=.5), mitte=dict(farbe='#d99a90', rau=.3, lack=.5), kleinhirn=dict(farbe='#dc958c', rau=.3, lack=.5), schneidezahn=dict(farbe='#fdfaf0', rau=.12, lack=.8), zaehne=dict(farbe='#fdf9ee', rau=.14, lack=.8, sss=.1, sss_r=.02))
RAU = dict(knochen=.55, gewebe=.3, zunge=.3)
def regler(nt, name, wert=0.):
    v = nt.nodes.new('ShaderNodeValue'); v.name = v.label = name; v.outputs[0].default_value = wert; return v
def maske(nt, mitte, radien, weich=.35, wellig=.25, korn=1.6):
    """soft blob 0..1 around a point (object coordinates in cm)"""
    N = nt.nodes.new; L = nt.links.new; tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Location'].default_value = [-a/b for a, b in zip(mitte, radien)]; mp.inputs['Scale'].default_value = [1/b for b in radien]; L(tc.outputs['Object'], mp.inputs[0]); ln = N('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L(mp.outputs[0], ln.inputs[0])
    nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = korn; L(tc.outputs['Object'], nz.inputs['Vector']); a = N('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = wellig*2; a.inputs[2].default_value = -wellig; L(nz.outputs[0], a.inputs[0]); b = N('ShaderNodeMath'); b.operation = 'ADD'; L(ln.outputs['Value'], b.inputs[0]); L(a.outputs[0], b.inputs[1])
    r = N('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Min'].default_value = 1; r.inputs['From Max'].default_value = 1-weich; L(b.outputs[0], r.inputs[0]); return r.outputs[0]
def faerben(m, name, mitte, radien, farbe, leucht=0., **kw):
    """adds a colour patch to a material; its strength is the value node `name` (0..1)"""
    nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); v = regler(nt, name); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(maske(nt, mitte, radien, **kw), mu.inputs[0]); L(v.outputs[0], mu.inputs[1]); I = p.inputs['Base Color']; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; A, B = [i for i in mx.inputs if i.type == 'RGBA'][:2]
    if I.is_linked: L(I.links[0].from_socket, A)
    else: A.default_value = I.default_value
    B.default_value = (*rgb(farbe), 1); L(mu.outputs[0], mx.inputs[0]); L(next(o for o in mx.outputs if o.type == 'RGBA'), I)
    if leucht: e = N('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = leucht; L(mu.outputs[0], e.inputs[0]); p.inputs['Emission Color'].default_value = (*rgb(farbe), 1); L(e.outputs[0], p.inputs['Emission Strength'])
    return v
def wert(m, name, paare, art='weich'):
    """keys a value node made by faerben / regler"""
    v = m.node_tree.nodes[name].outputs[0]
    for f, x in paare: v.default_value = x; v.keyframe_insert('default_value', frame=f)
    for fc in kurven(m.node_tree):
        if name in fc.data_path:
            for k in fc.keyframe_points: k.interpolation = dict(weich='SINE', linear='LINEAR', ruck='CONSTANT')[art]
def bildmat(name):
    """painted cut face, projected along y"""
    import bpy
    if 'kappe_'+name in kern._M: return kern._M['kappe_'+name]
    m = mat('kappe_'+name, rau=RAU.get(name, .34), lack=.25 if name != 'knochen' else .05, sss=.12, sss_r=.02); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord'); se = N('ShaderNodeSeparateXYZ'); ru = N('ShaderNodeAttribute'); ru.attribute_name = 'ruhe'; L(ru.outputs['Vector'] if name == 'zunge' else tc.outputs['Object'], se.inputs[0]); co = N('ShaderNodeCombineXYZ')
    for i, (ach, a, b) in enumerate((('X', K.X0, K.X1), ('Z', K.Z0, K.Z1))): r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = a+int((b-a)*K.PX)/K.PX if i == 0 else b; r.inputs['From Min'].default_value = a if i == 0 else b-int((b-a)*K.PX)/K.PX; L(se.outputs[ach], r.inputs[0]); L(r.outputs[0], co.inputs[i])
    t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{Z}/{name}.png', check_existing=True); t.extension = 'EXTEND'; L(co.outputs[0], t.inputs[0]); L(t.outputs[0], p.inputs['Base Color'])
    if os.path.exists(f'{Z}/{name}_h.png'): h = N('ShaderNodeTexImage'); h.image = bpy.data.images.load(f'{Z}/{name}_h.png', check_existing=True); h.image.colorspace_settings.name = 'Non-Color'; h.extension = 'EXTEND'; L(co.outputs[0], h.inputs[0]); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .8; b.inputs['Distance'].default_value = .012; L(h.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    return m
def teil(name, m=None, kappe=None, spiegeln=False, ohne_kappe=False):
    """loads one organ (cm, scaled by C). material 0 = natural surface, 1 = cut face"""
    import bpy; R = np.load(f'{Z}/{name}.npz'); v, t, k = R['v'], R['t'], R['kappe']
    if ohne_kappe: t = t[~k]; k = k[~k]
    u = np.unique(t[k]) if k.any() else np.zeros(0, int); neu = np.full(len(v), -1); neu[u] = len(v)+np.arange(len(u)); t = t.copy(); t[k] = neu[t[k]]; v2 = np.concatenate([v, v[u]]); me = bpy.data.meshes.new(name); me.vertices.add(len(v2)); me.vertices.foreach_set('co', v2.astype('f4').ravel()); n = len(t)
    me.loops.add(3*n); me.loops.foreach_set('vertex_index', t.astype('i4').ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, 3*n, 3, dtype='i4')); me.materials.append(m or mat('aussen_'+name, **AUSSEN[name]))
    if k.any(): me.materials.append(kappe or (bildmat(name) if os.path.exists(f'{Z}/{name}.png') else me.materials[0])); me.polygons.foreach_set('material_index', k.astype('i4'))
    me.polygons.foreach_set('use_smooth', [True]*n); me.update(calc_edges=True)
    if name == 'zunge': a = me.attributes.new('ruhe', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', v2.astype('f4').ravel())
    if 'furche' in R.files: a = me.attributes.new('furche', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.concatenate([R['furche'], R['furche'][u]]))
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.scale = (C, C*(-1 if spiegeln else 1), C); return o
def hirnfarbe(m):
    """dark blood red down in the furrows"""
    nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = N('ShaderNodeAttribute'); a.attribute_name = 'furche'; r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .12; e[0].color = (*rgb('#f0b5aa'), 1); e[1].position = .85; e[1].color = (*rgb('#a8424a'), 1); L(a.outputs['Fac'], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); return m
TEILE = 'gewebe knochen knorpel zunge hirnhaut grosshirn balken stamm hypophyse mitte kleinhirn schneidezahn zaehne'.split()
def kopfschnitt(ohne=()):
    """the head cut in the middle: dict of organs"""
    k = {n: teil(n) for n in TEILE if n not in ohne}
    if 'grosshirn' in k and not kern._M['aussen_grosshirn'].get('f'): hirnfarbe(kern._M['aussen_grosshirn'])['f'] = 1
    return k
# ------------------------------------------------------------------ outside view: see-through head with the nerve
def geist(name, farbe, dicht=.10, rand=.75, kraft=2.2, rau=.25):
    """see-through material: almost clear where it faces the camera, dense at the edges (cheap, no glass)"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Base Color'].default_value = (*rgb(farbe), 1); p.inputs['Roughness'].default_value = rau; p.inputs['Coat Weight'].default_value = .3; lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = kraft; L(lw.outputs['Facing'], pw.inputs[0]); r = N('ShaderNodeMapRange'); r.inputs['To Min'].default_value = dicht; r.inputs['To Max'].default_value = rand; L(pw.outputs[0], r.inputs[0])
    ge = N('ShaderNodeNewGeometry'); s = N('ShaderNodeMath'); s.operation = 'SUBTRACT'; s.inputs[0].default_value = 1; L(ge.outputs['Backfacing'], s.inputs[1]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(r.outputs[0], mu.inputs[0]); L(s.outputs[0], mu.inputs[1]); L(mu.outputs[0], p.inputs['Alpha']); kern._M[name] = m; return m
def hautkopf(m):
    """whole outer head (both sides)"""
    import bpy; R = np.load(Z+'/roh.npz'); v, f = R['body_v'].copy(), R['body_f']; f = f[(v[f][:, :, 2].min(1) > -16.5) & (np.abs(v[f][:, :, 1]).max(1) < 11)]; o = kern._mesh('haut', v, f, m); o.scale = (C, C, C); return o
def augen():
    R = np.load(Z+'/roh.npz'); v, f = R['eyes_v'], R['eyes_f']; aus = []
    for s in (-1, 1):
        aus.append(kugel(1.42*C, cm(.78, 3.05*s, 0), mat('auge', '#fbfaf6', .12, lack=.8), sub=5)); aus.append(kugel(.62*C, cm(-.32, 3.07*s, 0), mat('iris', '#3f8f86', .2, lack=1.), (.55, 1, 1), 4)); aus.append(kugel(.3*C, cm(-.60, 3.08*s, 0), mat('pupille', '#0c0c10', .1, lack=1.), (.4, 1, 1), 3))
    return aus
NERV = dict(   # one side, y to the side (cm): points, radii
 wurzel=([(8.0, 1.2, -.3), (7.4, 1.8, -.25), (6.9, 2.3, -.35)], [.30, .27, .30]),
 ast1=([(6.2, 2.45, -.1), (5.2, 2.35, .45), (3.6, 2.3, 1.05), (2.2, 2.6, 1.72), (.6, 2.75, 1.86), (-.7, 2.7, 1.80), (-1.62, 2.68, 2.05), (-1.86, 2.7, 3.0), (-1.62, 2.85, 4.4), (-1.0, 3.0, 5.9), (.2, 3.1, 7.5)], [.24, .20, .19, .18, .17, .16, .15, .14, .12, .09, .05]),
 ast2=([(6.15, 2.6, -.55), (5.2, 2.5, -1.0), (4.3, 2.35, -1.5), (3.9, 2.2, -2.3), (3.85, 2.0, -3.3), (3.7, 1.85, -4.15), (3.0, 1.65, -4.42), (2.0, 1.35, -4.42), (1.0, .95, -4.5), (.1, .5, -4.72)], [.25, .22, .20, .18, .17, .16, .15, .13, .10, .06]),
 ast2b=([(4.3, 2.4, -1.45), (3.0, 2.8, -1.75), (1.2, 2.9, -1.85), (-.6, 2.8, -1.95), (-1.0, 2.5, -2.7)], [.17, .15, .13, .11, .06]),
 ast3=([(6.5, 2.7, -.8), (6.5, 3.1, -2.2), (6.4, 3.9, -4.4), (6.0, 4.4, -6.6), (5.2, 4.2, -8.4), (3.4, 3.5, -9.2), (1.4, 2.2, -9.5), (.3, 1.4, -9.7)], [.25, .21, .18, .17, .15, .13, .11, .06]))
def zweige(name, punkte, m, s, n=5, seed=1, laenge=1.3):
    """thin twigs at the last part of a branch"""
    rng = random.Random(seed); aus = []; k = len(punkte)
    for i in range(n):
        a = punkte[k-1-i % max(1, k//2)]; q = [a]; d = np.array([rng.uniform(-.35, .1), rng.uniform(-.7, .7), rng.uniform(.4, 1)]) if name == 'ast1' else np.array([rng.uniform(-.8, .5), rng.uniform(-1, .3), rng.uniform(-.1, .02)]); d /= np.linalg.norm(d)
        for j in range(4): a = tuple(np.array(a)+d*laenge/4+np.array([rng.uniform(-.1, .1) for _ in range(3)])*(1, 1, .3)); q.append(a)
        aus.append(schlauch([cm(x, y*s, z) for x, y, z in q], .055*C, m, [1, .8, .6, .4, .15], 'zweig'))
    return aus
def knoten(s=-1, m=None):
    """trigeminal ganglion: flat bean about 2 cm, slightly lumpy"""
    import bpy; o = kugel(1, cm(6.55, 2.5*s, -.45), m or 'nerv', (1.0*C, .42*C, .62*C), 5, 'knoten'); o.rotation_euler = (0, math.radians(28), 0); x = bpy.data.textures.new('beule', 'CLOUDS'); x.noise_scale = .55; d = o.modifiers.new('beule', 'DISPLACE'); d.texture = x; d.strength = .22; d.mid_level = .5; return o
def nerv(s=-1, zweig=True):
    """trigeminal nerve of one side; every branch has its own material (value nodes 'an' = glow)"""
    aus = {}
    for n, (p, r) in NERV.items():
        blass = n in ('ast3', 'ast2b'); m = mat('nerv_'+n, '#e9cf74' if blass else '#ffd21c', .3, sss=.15, sss_r=.02, lack=.5); aus[n] = schlauch([cm(x, y*s, z) for x, y, z in p], C, m, r, n); aus[n].data.bevel_resolution = 6
        if zweig and n in ('ast1', 'ast2'): aus[n+'z'] = zweige(n, p, m, s, 7 if n == 'ast1' else 5, 3, 1.5 if n == 'ast1' else .9)
    aus['knoten'] = knoten(s, mat('nerv_knoten', '#ffc61a', .3, sss=.15, sss_r=.02, lack=.5, relief=.3, korn=9)); return aus
# ------------------------------------------------------------------ things that move inside the head
def zungenformen(o):
    """shape keys of the tongue: heben (carries the ice), flach (pressed against the palate), senken"""
    v = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); x, y, z = v.T; st = K.st; o.shape_key_add(name='Basis')
    oben = np.interp(x, [.6, .72, 1.2, 2.1, 3.2, 4.3, 5.3, 6., 6.35], [-7.5, -7.15, -6.8, -6.6, -6.55, -6.7, -7.05, -7.75, -8.7]); ziel = np.interp(x, [.4, .8, 1.3, 2.2, 3.3, 4.3, 5.2, 6., 6.4], [-6.3, -5.35, -4.80, -4.52, -4.55, -4.84, -5.55, -6.9, -8.7]); w = np.clip((z+9.6)/(oben+9.6), 0, 1)**1.3
    for n, d in (('heben', .92*np.exp(-((x-2.5)/2.1)**2)*w), ('flach', (ziel-oben)*w*(1-.25*(y/2.3)**2)), ('schluck', (ziel-oben)*w*np.exp(-((x-2.2)/1.5)**2)*.8), ('welle', (ziel-oben)*w*np.exp(-((x-4.2)/1.2)**2)*.85)):
        k = o.shape_key_add(name=n); q = v.copy(); q[:, 2] += d; q[:, 0] += .10*d*(n == 'flach'); k.data.foreach_set('co', q.ravel()); k.value = 0
    return o.data.shape_keys.key_blocks
def skey(kb, paare, art='weich'):
    """keys a shape key (kern.key cannot do that: the animation sits on data.shape_keys)"""
    ip, ea = dict(weich=('SINE', 'EASE_IN_OUT'), linear=('LINEAR', 'AUTO'), federnd=('BACK', 'EASE_OUT'), raus=('CUBIC', 'EASE_OUT'))[art]; kb.slider_min = -2; kb.slider_max = 3
    for f, v in paare: kb.value = v; kb.keyframe_insert('value', frame=f)
    for fc in kurven(kb.id_data):
        if f'"{kb.name}"' in fc.data_path:
            for q in fc.keyframe_points: q.interpolation = ip; q.easing = ea
def eisstueck():
    """half a lump of vanilla ice (2.6 cm), cut like the head"""
    f = Z+'/eis.npz'
    if not os.path.exists(f):
        ax = K.achsen(.03, (-1.7, 1.7, -.3, 1.3, -1.0, 1.0)); X, Y, Zz = ax[0][:, None, None], ax[1][None, :, None], ax[2][None, None, :]; r = np.random.default_rng(5); n = K.nd.gaussian_filter(r.standard_normal((114, 54, 67)).astype('f4'), 4.5); n /= n.std(); n2 = K.nd.gaussian_filter(r.standard_normal((114, 54, 67)).astype('f4'), 1.6); n2 /= n2.std()
        d = ((np.abs(X/1.32)**2.2+np.abs(Y/1.1)**2.2+np.abs((Zz)/.66)**2.2)**(1/2.2)-1)*.65; K.netz(d+.07*n[:len(ax[0]), :len(ax[1]), :len(ax[2])]+.014*n2[:len(ax[0]), :len(ax[1]), :len(ax[2])], ax, 'eis')
    AUSSEN['eis'] = dict(farbe='#efe6d3', rau=.34, sss=.3, sss_farbe=(.7, .85, 1), sss_r=.04, lack=.5, relief=.6, korn=5); return teil('eis', kappe=mat('eis_kappe', '#f1e8d2', .45, sss=.3, sss_farbe=(.7, .85, 1), sss_r=.04, lack=.3, relief=.5, korn=9, fleck=.14, fleck_farbe='#e2dccb'))
def kaelte(k, kalt=None, stirn=None):
    """colour patches: cold palate (light blue), aching forehead (red)"""
    for m in (k['gewebe'].data.materials[0], k['gewebe'].data.materials[1]):
        if kalt: faerben(m, 'kalt', (2.3, .3, -4.35), (2.35, 2.6, .62), '#8fe0ff', .22, weich=.45, wellig=.12); wert(m, 'kalt', kalt)
        if stirn: faerben(m, 'stirn', (-2.05, 0, 3.4), (1.3, 2.6, 2.1), '#f01208', .35, weich=.75, wellig=.06, korn=.8); wert(m, 'stirn', stirn, 'linear')
def gaumen_z(x, y=0): return float(np.interp(x, [.15, 1.1, 2.2, 3.3, 4.3, 5.3], [-4.85, -4.55, -4.45, -4.5, -4.75, -5.35]))-.35*(y/2.2)**2
def reif(f0, dauer=14, n=46, weg=None, seed=2):
    """frost needles growing from the palate"""
    rng = random.Random(seed); m = mat('reif', '#e9fbff', .08, lack=1., leucht=.12, sss=.2, sss_farbe=(.6, .85, 1), sss_r=.03); aus = []
    for i in range(n):
        x = rng.uniform(.75, 3.9); y = rng.uniform(.03, 1.15)**1.4; z = gaumen_z(x, y)+.05; h = rng.uniform(.18, .50)*(1-.35*y); a = rng.uniform(0, 6.28); o = dreh([(.0, 0), (.055, 0), (.075, -.35*h), (0, -h)][::-1], m, 6, 'reif'); o.location = cm(x, y, z); o.rotation_euler = (rng.uniform(-.5, .5), rng.uniform(-.5, .5), a); d = abs(x-2.3)*3; s = C
        paare = [(1, (0, 0, 0)), (f0+d, (0, 0, 0)), (f0+d+dauer*rng.uniform(.5, 1), (s, s, s))]
        if weg: paare += [(weg+rng.uniform(0, 8), (s, s, s)), (weg+10+rng.uniform(0, 8), (0, 0, 0))]
        key(o, 'scale', paare, 'raus'); aus.append(o)
    return aus
def bahn(punkte):
    """even walk along a smooth path: function u (0..1) -> (point, direction)"""
    P = [np.array(p, float) for p in punkte]; Q = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for t in np.linspace(0, 1, 16, endpoint=False): Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q = np.array(Q+[P[-1]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; L /= L[-1]
    def at(u): u = min(1, max(0, u)); p = np.array([np.interp(u, L, Q[:, k]) for k in range(3)]); q = np.array([np.interp(min(1, u+.02), L, Q[:, k])-np.interp(max(0, u-.02), L, Q[:, k]) for k in range(3)]); return p, q
    return at
def impuls(punkte, r, m, f0, f1, laenge=None, schweif=5):
    """a glowing drop with a tail that runs along a path (cm)"""
    from mathutils import Vector; at = bahn(punkte); L_ = sum(np.linalg.norm(np.subtract(a, b)) for a, b in zip(punkte, punkte[1:])); aus = []
    for i in range(schweif):
        o = kugel(1, (0, 0, 0), m, sub=3, name='impuls'); o.rotation_mode = 'QUATERNION'; g = r*C*(1-.8*i/schweif); aus.append(o)
        for f in range(int(f0)-1, int(f1)+3):
            u = (f-f0)/(f1-f0)-i*r*.95/L_; p, d = at(u); e = 1 if 0 <= u <= 1 else 0; o.location = cm(*p); o.scale = (g*e, g*e, g*1.7*e); o.rotation_quaternion = Vector(d).to_track_quat('Z', 'Y')
            for w in ('location', 'scale', 'rotation_quaternion'): o.keyframe_insert(w, frame=f)
        for c in kurven(o):
            for q in c.keyframe_points: q.interpolation = 'LINEAR'
    return aus
def seite(p, s=-1): return [(x, y*s, z) for x, y, z in p]
def aufleuchten(n, namen, paare, farbe=None, staerke=.3):
    """lets branches of the nerve glow"""
    for a in namen:
        m = kern._M['nerv_'+a]; p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); v = regler(m.node_tree, 'an'); N = m.node_tree.nodes.new; L = m.node_tree.links.new; I = p.inputs['Base Color']; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; A, B = [i for i in mx.inputs if i.type == 'RGBA'][:2]
        if I.is_linked: L(I.links[0].from_socket, A)
        else: A.default_value = I.default_value
        c = (*rgb(farbe or '#ffd21c'), 1); B.default_value = c; L(v.outputs[0], mx.inputs[0]); L(next(o for o in mx.outputs if o.type == 'RGBA'), I); e = N('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = staerke; L(v.outputs[0], e.inputs[0]); p.inputs['Emission Color'].default_value = c; L(e.outputs[0], p.inputs['Emission Strength']); wert(m, 'an', paare)
def schmerz(f0, bis=None, mitte=(-2.15, -.3, 3.4), n=5, r0=.8, laenge=2.3, schritt=31, start=180):
    """red bolts that jump out of the forehead"""
    import bpy; aus = []; m = mat('schmerz', '#d90400', .35, lack=.4, leucht=.18)
    for i in range(n):
        a = math.radians(start+(i-(n-1)/2)*schritt); L_ = laenge*(1.0 if i % 2 == 0 else .72); w = .27; pf = [(0, -w*.55), (.42*L_, -w), (.40*L_, -w*.05), (L_, 0), (.50*L_, w*1.5), (.52*L_, w*.45), (0, w*.55)]; k = len(pf); v = [(x, y, z) for y in (-.07, .07) for x, z in pf]; o = kern._mesh('blitz', v, [tuple(range(k))[::-1], tuple(range(k, 2*k))]+[(q, (q+1) % k, k+(q+1) % k, k+q) for q in range(k)], m, False); fase(o, .03, 2)
        o.location = cm(mitte[0]+r0*math.cos(a), mitte[1], mitte[2]-.35*math.cos(a)*0+r0*(1.5 if schritt == 31 else 1)*math.sin(a)); o.rotation_euler = (0, -a, 0); P = [(1, (0, 0, 0)), (f0, (0, 0, 0)), (f0+4+i % 2, (C, C, C))]; q = f0+9
        while q < (bis or 400): P += [(q, (C*.72, C, C*.9)), (q+4, (C*1.08, C, C))]; q += 9
        if bis: P += [(bis+5, (0, 0, 0))]
        key(o, 'scale', P, 'weich'); aus.append(o)
    return aus
OBEN = ([.6, .72, 1.2, 2.1, 3.2, 4.3, 5.3, 6., 6.35], [-7.5, -7.15, -6.8, -6.6, -6.55, -6.7, -7.05, -7.75, -8.7]); ZIEL = ([.4, .8, 1.3, 2.2, 3.3, 4.3, 5.2, 6., 6.4], [-6.3, -5.35, -4.80, -4.52, -4.55, -4.84, -5.55, -6.9, -8.7])
def zunge_oben(x, sk, we):
    """height of the tongue in the cut for the values of the shape keys schluck and welle (see zungenformen)"""
    o = np.interp(x, *OBEN); return o+(np.interp(x, *ZIEL)-o)*(sk*.8*math.exp(-((x-2.2)/1.5)**2)+we*.85*math.exp(-((x-4.2)/1.2)**2))
RAND = (-1.3, -6.95)         # edge of the cup on the lower lip
def schluckkoerper(m, stufen):
    """sip of tea: runs over the edge of the cup, over the lower teeth and lies on the tongue, later pressed between tongue and palate; stufen = (frame, tail, front, schluck, welle): way from the cup to the throat, tongue keys at that frame"""
    ns, nr = 80, 18
    def form(a, b, sk, we):
        X = [-1.0, -.45, .1, .5, .85, 1.3, 1.9, 2.6, 3.4, 4.2, 5.0]; B = [-6.98, -7.1, -7.18, -7.2, *(zunge_oben(x, sk, we) for x in X[4:])]; P = [(RAND[0]-.35, 0, RAND[1]+.16)]; D = [.30]
        for x, z, d in zip(X, B, [.30, .32, .38, .46, .52, .6, .62, .62, .6, .54, .5]):
            g = gaumen_z(x)-z+.06 if x > .5 else 9; d = min(d, max(.1, g)); P.append((x, 0, z-.05+d/2)); D.append(d)
        P += [(5.9, 0, -6.9), (6.7, 0, -8.2), (7.25, 0, -9.8), (7.0, 0, -11.8), (6.8, 0, -14.6)]; D += [.62, .8, .8, .75, .7]; at = bahn(P); q = np.array(P); LP = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; LP /= LP[-1]; V = []
        for i in range(ns):
            w = i/(ns-1); u = a+(b-a)*w; p, d = at(u); d = d/np.linalg.norm(d); n = np.array((-d[2], 0, d[0])); e = min(1, (1-w)/.16); e = math.sqrt(1-(1-e)**2)
            if a > .005: q_ = min(1, w/.22); e *= math.sqrt(1-(1-q_)**2)
            r = np.interp(u, LP, D)/2*e*(1+.05*math.sin(w*17+a*30)); t = np.interp(u, [0, .12, .25, .5, 1], [.7, 1.2, 1.7, 1.2, .8])
            for j in range(nr): g = math.pi*j/(nr-1); V.append(p+n*r*math.cos(g)+np.array((0, .02+t*e*math.sin(g), 0)))
        return np.array(V)
    F = [(i*nr+j, i*nr+j+1, (i+1)*nr+j+1, (i+1)*nr+j) for i in range(ns-1) for j in range(nr-1)]+[(i*nr, (i+1)*nr, (i+1)*nr+nr-1, i*nr+nr-1) for i in range(ns-1)]; o = kern._mesh('schluck', form(*stufen[0][1:]), F, m); o.scale = (C, C, C); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = 1.; o.shape_key_add(name='Basis'); fr = [q[0] for q in stufen]
    for i, (f, *w) in enumerate(stufen[1:], 1): k = o.shape_key_add(name=f'stufe{i}'); k.data.foreach_set('co', form(*w).astype('f4').ravel()); skey(k, [(fr[i-1], 0.), (f, 1.)]+([(fr[i+1], 0.)] if i+1 < len(fr) else []), 'linear')
    return o
def tasse(s, N):
    """white cup, cut open like the head, on the lower lip: tilted so far that the tea runs over the edge, then tilted back and taken away; the tea stays level and keeps its amount"""
    c = dreh([(0, 0), (2.3, 0), (2.75, .35), (3.6, 3.0), (3.9, 6.3), (3.78, 6.42), (3.62, 6.3), (3.32, 3.1), (2.5, .75), (0, .6)], mat('porzellan', '#ffffff', .12, lack=.8)); schnitt(c, (0, .02, 0), (0, -1, 0), mat('scherben', '#e9d9c0', .6)); c.scale = (C, C, C)
    I = [(-3.62, 6.3), (-3.32, 3.1), (-2.5, .75), (0, .61), (2.5, .75), (3.32, 3.1), (3.62, 6.3), (3.78, 6.42)]; ns = 60; weich = lambda f, P: next((a[1]+(b[1]-a[1])*(.5-.5*math.cos(math.pi*(f-a[0])/(b[0]-a[0]))) for a, b in zip(P, P[1:]) if a[0] <= f <= b[0]), P[-1][1])
    def koerper(th, ort, h):
        Q = [(ort[0]+x*math.cos(th)+z*math.sin(th), ort[1]-x*math.sin(th)+z*math.cos(th)) for x, z in I]; Q.append((Q[-1][0], Q[-1][1]+3)); V = []
        for (x0, z0), (x1, z1) in zip(Q, Q[1:]):
            if z0 < h: V.append((x0, z0))
            if (z0-h)*(z1-h) < 0: u = (h-z0)/(z1-z0); V.append((x0+(x1-x0)*u, h))
        if len(V) < 3: return V, 0.
        V = np.array(V); x, z = V.T; return V, abs(np.dot(x, np.roll(z, 1))-np.dot(z, np.roll(x, 1)))/2
    def lage(f):
        th = weich(f, [(1, 1.03), (s-2, 1.07), (s+8, .80), (s+20, .55)]); dx, dz = weich(f, [(1, 0), (s+6, 0), (s+20, -2.6)]), weich(f, [(1, 0), (s+6, 0), (s+20, -1.2)]); return th, (RAND[0]+dx-3.78*math.cos(th)-6.42*math.sin(th), RAND[1]+dz+3.78*math.sin(th)-6.42*math.cos(th))
    menge = koerper(*lage(1), RAND[1]+.30)[1]; te = None; m = mat('tee', '#d07a12')
    for f in range(1, N+2):
        th, ort = lage(f); soll = menge-.9*min(1, f/s); lo, hi = ort[1]-4, ort[1]+7
        for _ in range(40): h = (lo+hi)/2; lo, hi = (h, hi) if koerper(th, ort, h)[1] < soll else (lo, h)
        if f <= s: h = max(h, RAND[1]+.18)
        V = koerper(th, ort, h)[0]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(V, axis=0), axis=1))]; u = np.linspace(0, L[-1], ns); R = np.c_[np.interp(u, L, V[:, 0]), np.interp(u, L, V[:, 1])]; co = [(x, y, z) for y in (.03, 2.6) for x, z in R]
        key(c, 'location', [(f, cm(ort[0], 0, ort[1]))]); key(c, 'rotation_euler', [(f, (0, th, 0))])
        if te is None: te = kern._mesh('tee_tasse', co, [tuple(range(ns)), *((k, (k+1) % ns, ns+(k+1) % ns, ns+k) for k in range(ns))], m, False); te.scale = (C, C, C); te.shape_key_add(name='Basis')
        k = te.shape_key_add(name=f'b{f}'); k.data.foreach_set('co', np.array(co, 'f4').ravel()); skey(k, [(f-1, 0.), (f, 1.), (f+1, 0.)], 'linear')
    return c, te
# ================================================================== shots inside the head
def s2(t):          # the ice is lifted against the palate, the spot freezes
    studio(s=1.35, mitte=cm(6.8, 0, -1.2)); k = kopfschnitt(); g = t.wort('gaumen'); f = g-3; z = zungenformen(k['zunge']); skey(z['heben'], [(1, 0.), (max(6, f-22), .0), (f, 1.)], 'weich'); e = eisstueck()
    key(e, 'location', [(1, cm(2.0, .02, -6.05)), (max(6, f-22), cm(2.05, .02, -6.02)), (f, cm(2.25, .02, -5.10)), (t.N, cm(2.3, .02, -5.08))], 'weich'); e.rotation_euler = (0, .06, 0); kaelte(k, [(1, 0.), (f, 0.), (f+9, 1.)]); reif(f+1, 12)
    kamera([(1, cm(5.0, -58, 1), cm(6.6, 0, -2.4)), (16, cm(4.0, -46, -2), cm(5.4, 0, -3.0)), (g, cm(.2, -21, -7.0), cm(2.2, 0, -5.55)), (t.N, cm(-.6, -18.5, -7.2), cm(2.2, 0, -5.5))], 62)
def s9(t):          # ice out, tongue up, the palate gets warm again
    studio(s=1.1, mitte=cm(3, 0, -4)); k = kopfschnitt(); z = zungenformen(k['zunge']); w = t.wort('weg'); g = t.wort('gaumen'); a = t.wort('wärme'); e = eisstueck(); skey(z['heben'], [(1, .75), (w, .5), (w+8, 0.)]); skey(z['flach'], [(1, 0.), (t.wort('zunge')+3, 0.), (g+3, 1.), (g+8, .93), (g+13, 1.), (a+10, .95), (a+20, 1.)])
    key(e, 'location', [(1, cm(2.2, .02, -5.35)), (w-2, cm(1.8, .02, -5.6)), (w+3, cm(-.7, .02, -6.75)), (w+10, cm(-9.5, .02, -7.9))], 'linear'); key(e, 'scale', [(1, (C, C, C)), (w-3, (C, C, C)), (w+2, (1.08*C, C, .74*C)), (w+10, (C, C, .85*C))]); key(e, 'rotation_euler', [(1, (0, .05, 0)), (w+2, (0, -.2, 0)), (w+10, (0, -.9, 0))])
    kaelte(k, [(1, 1.), (a, 1.), (a+16, 0.)]); reif(-30, 6, weg=a-4); glut = mat('warm', '#ff9a3c', leucht=1.4)
    for i in range(3): p = pfeil(cm(2.1+i*1.2, -.3, -7.9), cm(2.1+i*1.2, -.3, -6.0), .15*C, mat('waermepfeil', '#ff8a2a', .3, leucht=.9, lack=.4)); key(p, 'scale', [(1, (0, 0, 0)), (a+i*3, (0, 0, 0)), (a+i*3+7, (1, 1, 1))], 'federnd'); wackeln(p, 'location', .008, 2.2, i)
    kamera([(1, cm(-1.2, -21, -7.6), cm(1.7, 0, -5.8)), (w+10, cm(-1.0, -22, -8.0), cm(1.6, 0, -5.7)), (t.N, cm(1.2, -19, -8.2), cm(2.7, 0, -5.7))], 62)
def s10(t):         # a warm sip runs along the palate, the red spot fades
    studio(s=1.35, mitte=cm(5, 0, -1.5)); k = kopfschnitt(); z = zungenformen(k['zunge']); a = t.wort('auch'); s = t.wort('schluck'); tee = mat('tee', '#d07a12', .06, lack=1., sss=.3, sss_farbe=(1, .5, .1), sss_r=.05); skey(z['schluck'], [(1, -.3), (s, -.3), (s+7, .9), (s+13, .5)]); skey(z['welle'], [(1, 0.), (s+4, 0.), (s+11, .9), (s+18, .2)])
    schluckkoerper(tee, [(1, 0., .19, -.3, 0.), (s, 0., .33, -.3, 0.), (s+2, .06, .36, -.07, 0.), (s+3, .09, .38, .17, 0.), (s+5, .13, .42, .67, .05), (s+10, .26, .60, .75, .85), (s+15, .46, .80, .5, .55), (s+22, .70, .97, .5, .2)]); tasse(s, t.N); kaelte(k, stirn=[(1, 1.), (a-1, .95), (a+9, 0.)]); schmerz(-20, a+1)
    kamera([(1, cm(-5.0, -40, -7.0), cm(-1.3, 0, -4.4)), (s, cm(-5, -41, -6), cm(-.9, 0, -3.8)), (t.N, cm(-3, -47, -2.5), cm(1.9, 0, -1.6))], 62)
# ================================================================== the nerve in front of the cut head
def nahhaut():
    """glass-like skin of the near half"""
    import bpy; R = np.load(Z+'/roh.npz'); v, f = R['body_v'].copy(), R['body_f']; q = v[f]; x, y, z = q[:, :, 0], q[:, :, 1], q[:, :, 2]; f = f[(z.min(1) > -15) & (y.max(1) <= .0) & (np.abs(y).max(1) < 11)]
    mund = (np.linalg.norm((v[f].mean(1)-[3.2, 0, -5.6])/[5.2, 5.0, 3.6], axis=1) < 1) & (v[f].mean(1)[:, 0] > -1.2); f = f[~mund]; o = kern._mesh('haut', v, f, geist('haut_geist', '#bfe9ff', .03, .55, 2.8)); o.scale = (C, C, C); return o
def nahauge():
    m = mat('auge', '#fbfaf6', .1, lack=.9); return [kugel(1.25*C, cm(.78, -3.05, 0), m, sub=5), kugel(.60*C, cm(-.24, -3.07, 0), mat('iris', '#3f8f86', .2, lack=1.), (.55, 1, 1), 4), kugel(.3*C, cm(-.48, -3.08, 0), mat('pupille', '#0c0c10', .1, lack=1.), (.4, 1, 1), 3)]
def nervenkopf(haut=True):
    k = kopfschnitt(); k['nerv'] = nerv(); k['auge'] = nahauge()
    if haut: k['haut'] = nahhaut()
    return k
def lauf(name, r=.05):
    return [(x, -y, z) for x, y, z in NERV[name][0]], max(NERV[name][1])+r
def s6(t):          # one branch lights up down to the palate, the other one up to the forehead
    studio(s=1.35, mitte=cm(6.8, 0, -1.2)); k = nervenkopf(); g = t.wort('gaumen'); s = t.wort('stirn'); blau = mat('glut_blau', '#12a8ff', .25, leucht=.35, lack=.6); gelb = mat('glut_orange', '#ff4a08', .25, leucht=.3, lack=.6)
    for n, f, m in (('ast2', g-9, blau), ('ast1', s-10, gelb)):
        p, r = lauf(n); o = schlauch([cm(*q) for q in p], C, m, [q+.045 for q in NERV[n][1]], 'glut'); d = o.data; d.bevel_factor_mapping_end = 'SPLINE'; key(o, 'data.bevel_factor_end', [(1, 0.), (f, 0.), (f+12, 1.)], 'weich'); o.hide_render = True; o.keyframe_insert('hide_render', frame=1); o.hide_render = False; o.keyframe_insert('hide_render', frame=f)
        aufleuchten(None, [n], [(1, 0.), (f+4, 0.), (f+14, 1.)], '#12a8ff' if n == 'ast2' else '#ff4a08')
    aufleuchten(None, ['knoten'], [(1, 0.), (t.wort('ast'), .0), (t.wort('ast')+4, 1.), (t.wort('ast')+12, .25), (g-8, .25), (g-4, .9), (g+4, .2), (s-9, .2), (s-5, .9), (s+4, .3)], '#ffe000', .5); kaelte(k, [(1, 0.), (g+1, 0.), (g+8, 1.)])
    kamera([(1, cm(-1, -50, 2), cm(5.0, 0, -1.2)), (g, cm(-6, -44, 0), cm(3.6, 0, -1.6)), (t.N, cm(-13, -43, 3), cm(2.9, 0, .8))], 62)
def s7(t):          # macro: both signals run into the ganglion
    studio(s=.32, mitte=cm(6.3, -2.5, -.4)); import bpy; f = t.wort('treffen'); kn = t.wort('knoten'); strang = {}; rng = random.Random(4)
    for n, (p, r) in NERV.items():                      # each branch = bundle of fibres in a thin see-through sleeve
        if n == 'ast2b': continue
        p = [q for q in p][:4 if n != 'wurzel' else 3]; P = [np.array((x, -y, z)) for x, y, z in p]; P = P if n != 'wurzel' else P[::-1]; P[0] = P[0]*.5+np.array((6.55, -2.2, -.45))*.5; N_ = 9; blass = n == 'ast3'
        for i in range(N_):
            a0 = i/(N_-1)*6.283*(N_-1)/N_; rr = 0 if i == N_-1 else .62; q = []
            for j in range(len(P)*3-2):
                u = j/3; a = int(min(len(P)-2, u)); w = P[a]*(1-(u-a))+P[a+1]*(u-a); ang = a0+u*.8; R0 = (1.25 if n == 'wurzel' else 1.)*r[min(a, len(r)-1)]*rr; q.append(cm(w[0]+.25*R0*math.sin(ang), w[1]+R0*math.cos(ang), w[2]+R0*math.sin(ang)))
            schlauch(q, .085*C*(1.2 if n == 'wurzel' else 1), mat('faser_blass' if blass else 'faser_'+n, '#e3c878' if blass else {'ast2': '#1aa0f5', 'ast1': '#ff6a1e'}.get(n, '#ffd21c'), .28, sss=.2, sss_r=.01, lack=.7), None, 'faser')
    b = knoten(-1, mat('nerv_knoten', '#ffbf1c', .3, sss=.2, sss_r=.02, lack=.6, relief=.35, korn=16)); b.scale = tuple(1.12*q for q in b.scale); b = mesh(b); schnitt(b, cm(6.55, -2.72, -.45), (0, -1, 0), mat('knoten_schnitt', '#ffd86a', .4, sss=.2, sss_r=.02, lack=.4, relief=.4, korn=26, fleck=.35, fleck_farbe='#f4a93a')); zl = mat('nervenzelle', '#ff9a3d', .22, sss=.3, sss_r=.02, lack=.8); zk = mat('zellkern', '#a63a1c', .25, lack=.8); zellen = []
    for _ in range(900):
        x, z = rng.uniform(-1, 1), rng.uniform(-1, 1); r = rng.uniform(.075, .115); px, pz = 6.55+x*.86, -.45+z*.48; ca, sa = math.cos(.49), math.sin(.49); wx, wz = 6.55+x*.86*ca+z*.48*sa, -.45-x*.86*sa+z*.48*ca
        if x*x+z*z < .86 and all((wx-c[0])**2+(wz-c[1])**2 > (r+c[2]+.018)**2 for c in zellen): zellen.append((wx, wz, r))
    for i, (x, z, r) in enumerate(zellen): kugel(r*C, cm(x, -2.72, z), zl, (1, .55, 1), 3); kugel(r*.36*C, cm(x, -2.72-r*.5, z), zk, (1, .5, 1), 2)
    rot = mat('impuls_rot', '#f01408', .2, leucht=.55, lack=.7); hell = mat('impuls_hell', '#ff2a08', .2, leucht=.5, lack=.7); Q2 = [q for q in lauf('ast2')[0]][:4][::-1]+[(6.3, -2.9, -.66)]; Q1 = [q for q in lauf('ast1')[0]][:4][::-1]+[(6.4, -2.9, -.16)]
    for d in (0, 11, 22): impuls(Q2, .26, mat('impuls_blau', '#0a62e6', .2, leucht=.5, lack=.7), max(1, f-10+d), f+7+d, None, 4)
    for d in (0, 11, 22): impuls(Q1, .31, hell, max(1, f-10+d), f+7+d, None, 4)
    for m in (zl, kern._M['knoten_schnitt']):
        v = regler(m.node_tree, 'blink'); p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value = (*rgb('#ff4a1c'), 1); m.node_tree.links.new(v.outputs[0], p.inputs['Emission Strength']); wert(m, 'blink', [(1, 0.), (f+5, 0.), (f+8, .9), (f+13, .15), (kn, .2), (kn+3, 1.3), (kn+9, .3), (kn+13, 1.1)])
    kamera([(1, cm(3.0, -12.6, 1.9), cm(5.75, -2.4, -.55)), (kn, cm(4.8, -10.0, .5), cm(6.35, -2.6, -.6)), (t.N, cm(5.3, -9.1, .4), cm(6.5, -2.6, -.6))], 62, 5.6, cm(6.3, -2.7, -.45))
def s8(t):          # the signal goes on to the brain, which looks at the forehead
    studio(s=1.35, mitte=cm(6.8, 0, -1.2)); k = nervenkopf(); v = t.wort('verwechselt'); a = t.wort('adresse'); rot = mat('impuls_rot', '#f01408', .2, leucht=.55, lack=.7); W = [(6.4, -2.5, -.4), (7.4, -1.8, -.25), (8.2, -.5, -.1), (8.4, -.12, 1.6), (7.6, -.12, 3.4), (6.6, -.12, 6.0), (6.3, -.12, 8.2), (6.0, -.12, 9.2)]
    for d in (-6, 0, 6): impuls(W, .24, rot, max(1, v-12+d), v+2+d, .2)
    aufleuchten(None, ['ast2'], [(1, 1.)], '#12a8ff'); aufleuchten(None, ['ast1'], [(1, 0.), (v, 0.), (v+5, 1.)], '#f01208', .4); kaelte(k, [(1, 1.), (t.N, 1.)], [(1, 0.), (v+2, 0.), (v+5, 1.2), (v+9, .8), (a, 1.), (a+5, 1.4), (t.N, 1.)]); schmerz(v+3); reif(-30, 6)
    kamera([(1, cm(0, -36, -4.5), cm(4.2, 0, -2.6)), (v, cm(-3, -40, -1.5), cm(3.0, 0, -.2)), (v+8, cm(-6.5, -39, 1.0), cm(1.0, 0, 1.4)), (a, cm(-7.5, -34, 2.5), cm(.1, 0, 2.2)), (t.N, cm(-8, -32, 2.8), cm(-.3, 0, 2.3))], 62)
# ================================================================== tissue of the palate (1 unit = 4 mm)
BX, BZ = 6., 3.; ZC = lambda x: .10*math.sin(1.3*x+.4)
def malen_block():
    """painted cut through the palate: bone, glands, fibres, surface skin (6 x 3 units, middle = vessel)"""
    f = Z+'/block.png'
    if os.path.exists(f): return
    import cv2; w, h = 2400, 1200; pz = BZ/2-(np.arange(h)+.5)/h*BZ; px = -BX/2+(np.arange(w)+.5)/w*BX; Xp, Zp = np.meshgrid(px, pz); st = K.st; sr = lambda q: np.array([int(q[i:i+2], 16) for i in (1, 3, 5)], 'f4')/255; mi = lambda a, b, t: a*(1-t[..., None])+b*t[..., None]; n1, n2, n3 = K.rauschen((h, w), 4, 1), K.rauschen((h, w), 14, 2), K.rauschen((h, w), 40, 3)
    r = np.random.default_rng(1).standard_normal((h, w)).astype('f4'); fa = cv2.GaussianBlur(r, (0, 0), sigmaX=70, sigmaY=2.2); fa = cv2.remap(fa, (Xp*0+np.arange(w)).astype('f4'), (np.arange(h)[:, None]+22*n3).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); fa /= fa.std()
    im = np.broadcast_to(sr('#ee8a88'), (h, w, 3))*(1+.07*fa)[..., None]; im = mi(im, sr('#fbd3c4'), .55*st(1.0, 2.2, fa)); hoehe = .45+.10*fa; rng = np.random.default_rng(7)
    for _ in range(150):                                 # glands: yellowish grapes
        cx, cz = rng.uniform(-3, 3), rng.uniform(.42, .80)
        for _ in range(7): a, b = cx+rng.normal(0, .055), cz+rng.normal(0, .035); q = np.hypot(Xp[:1]-a, 0*Xp[:1]); i0, i1 = max(0, int((a-.08+3)/6*w)), int((a+.08+3)/6*w); j0, j1 = int((1.5-b-.08)/3*h), int((1.5-b+.08)/3*h); d = np.hypot(Xp[j0:j1, i0:i1]-a, Zp[j0:j1, i0:i1]-b); t = st(.052, .044, d); im[j0:j1, i0:i1] = mi(im[j0:j1, i0:i1], sr('#f8c47e')*(1-.25*st(.02, .05, d))[..., None], t); hoehe[j0:j1, i0:i1] += .2*t*(1-d/.06)
    kn = Zp-(.90+.012*n3); sch = K.rauschen((h, w), 9, 11)+.5*K.rauschen((h, w), 16, 12); loch = st(.3, .7, sch)*st(.10, .18, kn); kf = np.broadcast_to(sr('#f8efd6'), (h, w, 3))*(1+.02*n1)[..., None]; kf = mi(kf, sr('#eecb9e'), .7*st(.08, .16, kn)); kf = mi(kf, sr('#bb5a41'), .75*loch); im = mi(im, sr('#fff3df'), st(-.05, -.035, kn)); im = mi(im, kf, st(-.004, .004, kn)); hoehe = np.where(kn > 0, .8-.55*loch, hoehe)
    ep = -Zp-(.90+.030*np.sin(Xp*31+n3)+.02*np.sin(Xp*17)); im = mi(im, sr('#c8435a'), st(-.012, .0, ep)); im = mi(im, sr('#e8788a'), st(.03, .10, ep)); im = mi(im, sr('#f7b3b5'), st(.12, .2, ep)); cv2.imwrite(f, (np.clip(im[..., ::-1], 0, 1)*255).astype('u1')); cv2.imwrite(Z+'/block_h.png', (np.clip(hoehe, 0, 1)*255).astype('u1'))
def blockmat():
    import bpy; malen_block()
    if 'block' in kern._M: return kern._M['block']
    m = mat('block', rau=.32, lack=.35, sss=.12, sss_r=.03); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); u = N('ShaderNodeAttribute'); u.attribute_name = 'bild'
    t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(Z+'/block.png'); t.extension = 'EXTEND'; L(u.outputs['Vector'], t.inputs[0]); L(t.outputs[0], p.inputs['Base Color']); h = N('ShaderNodeTexImage'); h.image = bpy.data.images.load(Z+'/block_h.png'); h.image.colorspace_settings.name = 'Non-Color'; h.extension = 'EXTEND'; L(u.outputs['Vector'], h.inputs[0]); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .7; b.inputs['Distance'].default_value = .05; L(h.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def bilduv(o, V):
    """texture position of every point = its place in the painted cut"""
    a = o.data.attributes.new('bild', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.array([((x+BX/2)/BX, (z+BZ/2)/BZ, 0) for x, y, z in V], 'f4').ravel())
def wand(x0, x1, eng, weit, mitte=ZC, nx=110, xm=0., halb=True):
    """front of the cut tissue with a lengthwise opened artery: tissue above and below, three layers of wall, lumen. Shape key `weit` opens it"""
    X = np.linspace(x0, x1, nx); alle = []
    def netz_(fn, nv, m, uv=False, name='wand'):
        V0 = [fn(x, j/(nv-1), *eng) for j in range(nv) for x in X]; V1 = [fn(x, j/(nv-1), *weit) for j in range(nv) for x in X]; F = [(j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i) for j in range(nv-1) for i in range(nx-1)]; o = kern._mesh(name, V0, F, m); uv and bilduv(o, V1); o.shape_key_add(name='Basis'); k = o.shape_key_add(name='weit'); k.data.foreach_set('co', np.array(V1, 'f4').ravel()); alle.append((o, k)); return o
    falte = lambda x, g, ri, ro: ri*(1+.17*math.sin(g*9+.8*math.sin(x*2))*max(0, (.42-ri)/.25)**1.0*math.sin(g)**.5)
    for s in (1, -1): netz_(lambda x, v, ri, ro, s=s: (x, 0, mitte(x)+s*(ro+v**1.3*(1.48-ro))), 40, blockmat(), True)
    for s in (1, -1):
        for a, b, m in ((0., .13, mat('intima', '#ffd9c2', .3, lack=.6)), (.13, .74, mat('media', '#b81d2a', .32, sss=.15, sss_r=.03, lack=.5, relief=.5, korn=16, fleck=.4)), (.74, 1.02, mat('adventitia', '#f2a9a0', .4, lack=.4, relief=.4, korn=14))): netz_(lambda x, v, ri, ro, s=s, a=a, b=b: (x, -.012, mitte(x)+s*(ri+(ro-ri)*(a+(b-a)*v))), 5, m)
    netz_(lambda x, v, ri, ro: (x, falte(x, math.pi*v, ri, ro)*math.sin(math.pi*v), mitte(x)+falte(x, math.pi*v, ri, ro)*math.cos(math.pi*v)), 72, mat('lumen', '#e0404a', .16, sss=.2, sss_r=.04, lack=.9, relief=.12, korn=9)); return alle
def blutzelle(m):
    return dreh([(0, -.030), (.045, -.036), (.085, -.050), (.115, -.046), (.130, -.022), (.133, 0), (.130, .022), (.115, .046), (.085, .050), (.045, .036), (0, .030)], m, 28, 'zelle')
def zellstrom(n, lage, radius, x0, x1, m, seed=3, gr=1., N=60):
    """red blood cells: lage(f) = way run until frame f, radius(f) = free radius"""
    rng = random.Random(seed); me = blutzelle(m).data; import bpy; bpy.data.objects.remove(bpy.data.objects['zelle']); L_ = x1-x0
    for i in range(n):
        o = bpy.data.objects.new('zelle_', me); bpy.context.scene.collection.objects.link(o); s0 = (i+rng.uniform(-.3, .3))/n*L_; g = rng.uniform(0, math.pi); q = rng.uniform(.08, .95)**.5; d0 = [rng.uniform(-1, 1) for _ in range(3)]; w = rng.uniform(.5, 1.4); vorher = None
        for f in range(0, N+2):
            sx = s0+lage(f)*rng.uniform(1, 1); u = sx % L_; R = max(.0, radius(f)-.10*gr); x = x0+u; e = min(1, u/.25, (L_-u)/.25); o.location = (x, .05+q*R*math.sin(g), ZC(x)+q*R*math.cos(g)); o.rotation_euler = (d0[0]*1.2+w*.05*f*0, 1.2+d0[1]*.7+w*lage(f)*.9, d0[2]*.8); k = gr*max(.001, e)*min(1, .62+.7*radius(f)); o.scale = (k, k, k); neu = int(sx//L_)
            for p in ('location', 'rotation_euler', 'scale'): o.keyframe_insert(p, frame=f)
            if vorher is not None and neu != vorher:
                for c in kurven(o):
                    if c.data_path in ('location', 'rotation_euler'): c.keyframe_points[-2].interpolation = 'CONSTANT'
            else:
                for c in kurven(o): c.keyframe_points[-1].interpolation = 'LINEAR'; len(c.keyframe_points) > 1 and setattr(c.keyframe_points[-2], 'interpolation', 'LINEAR')
            vorher = neu
def ader(punkte, r, m, radien=None): o = schlauch(punkte, r, m, radien, 'ader'); o.data.bevel_resolution = 8; return o
def radius_key(o, i, paare, art='weich'): key(o, f'data.splines[0].bezier_points[{i}].radius', paare, art)
def block3(x0=-1.45, x1=1.45, tiefe=1.0):
    """solid piece of palate; front = painted cut, below = wet surface"""
    n, m = 90, 50; h = lambda x, y: -1.22+.035*math.sin(x*5+y*3)+.025*math.sin(y*9-x*2); Xs = np.linspace(x0, x1, n); V = [(x, 0, z) for z in np.linspace(1.42, 0, m) for x in Xs]; V = [(x, 0, 1.42+(h(x, 0)-1.42)*j/(m-1)) for j in range(m) for x in Xs]; F = [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(m-1) for i in range(n-1)]; o = kern._mesh('schnittflaeche', V, F, blockmat()); bilduv(o, V)
    u = kern._mesh('unterseite', [(x, y, h(x, y)) for y in np.linspace(0, tiefe, 30) for x in Xs], [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(29) for i in range(n-1)], mat('gaumenhaut', '#f2979c', .16, sss=.3, sss_r=.05, lack=.9, relief=.3, korn=6, fleck=.3, fleck_farbe='#e0707c')); ob = kern._mesh('knochendach', [(x, y, 1.42+.012*math.sin(x*9)*math.sin(y*7)) for y in (0, tiefe) for x in Xs], [(i, i+1, n+i+1, n+i) for i in range(n-1)], 'knochen')
    for x in (x0, x1): V = [(x, y, z) for z in np.linspace(1.42, h(x, 0), m) for y in np.linspace(0, tiefe, 12)]; q = kern._mesh('seite', V, [(j*12+i, j*12+i+1, (j+1)*12+i+1, (j+1)*12+i) for j in range(m-1) for i in range(11)], blockmat()); bilduv(q, [(y-1.2+x*.4, 0, z) for _, y, z in V])
    return u
def s3(t):          # the fine vessels of the palate tighten from front to back, ice below
    studio(s=1.5); f = t.wort('ziehen'); u = block3(); haut = u.data.materials[0]; faerben(haut, 'kalt', (-.1, .4, -1.2), (1.7, 1.6, .8), '#a9e6ff', .1, weich=.6); wert(haut, 'kalt', [(1, 1.)]); m = mat('arterie', '#d4141f', .2, sss=.15, sss_r=.04, lack=.8, relief=.18, korn=22); rng = random.Random(6)
    xs = np.linspace(-1.52, 1.52, 13); h = ader([(x, -.02, ZC(x)) for x in xs], .29, m); warten = lambda x: f+(x+1.5)/3*20
    for i, x in enumerate(xs): radius_key(h, i, [(1, 1.), (max(2, warten(x)-6), 1.03), (warten(x)+7, .40), (t.N, .36)])
    for k in range(9):                                   # side branches down to the surface, a few up to the bone
        x = -1.3+k*.33+rng.uniform(-.05, .05); d = -1 if k % 4 != 3 else 1; dx = rng.uniform(.16, .34); P = [(x, -.02, ZC(x)+d*.05), (x+dx*.35, -.03, ZC(x)+d*.34), (x+dx*.8, -.02, d*.58), (x+dx*1.0, -.02, d*.80)]; q = ader(P, .095, m, [1.1, 1., .8, .5])
        for i, g in enumerate((1.1, 1., .8, .5)): radius_key(q, i, [(1, g), (warten(x)-3, g*1.02), (warten(x)+9, g*.45), (t.N, g*.42)])
        for s in (-1, 1): P2 = [P[2], (P[2][0]+s*.10, -.02, P[2][2]+d*.12), (P[2][0]+s*.16, -.02, P[2][2]+d*.24)]; q = ader(P2, .05, m, [1, .8, .35]); [radius_key(q, i, [(1, g), (warten(x), g), (warten(x)+9, g*.45)]) for i, g in enumerate((1, .8, .35))]
    v = mat('vene', '#4660c4', .25, sss=.15, sss_r=.03, lack=.7); ader([(x, .0, ZC(x)*.6-.46+.05*math.sin(x*4)) for x in np.linspace(-1.5, 1.5, 9)], .075, v)
    ax = [(1, (0, .35, -1.98)), (t.N, (.05, .35, -1.95))]; AUSSEN['eis'] = AUSSEN.get('eis') or {}; e = eisstueck(); e.scale = (1.15, 1.0, 1.05); e.data.materials[1] = e.data.materials[0]; key(e, 'location', ax); m_ = mat('reif', '#e9fbff', .08, lack=1., leucht=.12, sss=.2, sss_farbe=(.6, .85, 1), sss_r=.03)
    for i in range(40): x = rng.uniform(-1.35, 1.35); y = rng.uniform(-.01, .5); g = rng.uniform(.10, .26); o = dreh([(0, -g), (.05, -.35*g), (.035, 0), (0, 0)], m_, 6, 'reif'); o.location = (x, y, -1.17); o.rotation_euler = (rng.uniform(-.5, .5), rng.uniform(-.5, .5), 0); key(o, 'scale', [(1, (.5, .5, .5)), (t.N, (1.25, 1.25, 1.25))])
    for i, x in enumerate((-.75, .75)):
        for s in (1, -1): p = pfeil((x, -.30, ZC(x)+s*.86), (x, -.30, ZC(x)+s*.36), .036, mat('weiss', '#ffffff', .35, leucht=.35)); q = warten(x)-7; key(p, 'scale', [(1, (0, 0, 0)), (q, (0, 0, 0)), (q+6, (1, 1, 1))], 'federnd')
    kamera([(1, (-1.5, -7.2, -1.3), (-.10, 0, -.36)), (f, (-1.0, -6.6, -1.1), (-.05, 0, -.36)), (t.N, (1.3, -5.9, -.9), (.05, 0, -.33))], 58)
def s4(t):          # inside the vessel: it snaps open, the cells shoot through
    studio(s=1.6); f = t.wort('schlagartig')+1; w = wand(-2.6, 2.6, (.20, .52), (.56, .74)); P = [(1, 0.), (f-1, -.04), (f+3, 1.18), (f+7, .90), (f+11, 1.07), (f+15, .98), (f+20, 1.), (f+28, 1.05), (t.N, .99)]
    for o, k in w: skey(k, P)
    fr = [q[0] for q in P]; va = [q[1] for q in P]; radius = lambda x: .20+.36*float(np.interp(x, fr, va)); lage = lambda x: .012*x if x < f else .012*f+.02*(x-f)+.16*max(0, x-f-1)-.045*max(0, x-f-14)
    zellstrom(84, lage, radius, -2.5, 2.5, mat('blutzelle', '#d3101b', .22, sss=.2, sss_r=.03, lack=.7), gr=1.2, N=t.N)
    for s in (1, -1):
        for x in (-.55, .75): p = pfeil((x, -.16, ZC(x)+s*.80), (x, -.16, ZC(x)+s*1.26), .034, mat('weiss', '#ffffff', .35, leucht=.35)); key(p, 'scale', [(1, (0, 0, 0)), (f, (0, 0, 0)), (f+5, (1, 1, 1))], 'federnd')
    kamera([(1, (-1.3, -3.9, .35), (-.1, .1, .02)), (f, (-.9, -3.5, .28), (-.05, .1, .0)), (f+4, (-.75, -4.7, .33), (0, .1, .0)), (t.N, (.5, -4.4, .30), (.1, .1, .0))], 50)
def s5(t):          # nerve endings around the wide vessel raise the alarm
    studio(s=1.6); n_ = t.wort('trigeminusnerv'); a = t.wort('alarm'); rng = random.Random(8); w = kern._mesh('gewebe', V := [(x, .32+.05*math.sin(x*2+z*3), z) for z in np.linspace(-1.5, 1.5, 60) for x in np.linspace(-3.2, 3.2, 120)], [(j*120+i, j*120+i+1, (j+1)*120+i+1, (j+1)*120+i) for j in range(59) for i in range(119)], blockmat()); bilduv(w, V); m = mat('arterie', '#d4141f', .2, sss=.15, sss_r=.04, lack=.8, relief=.18, korn=22)
    ZA = lambda x: -.42+.10*math.sin(1.3*x+.4); h = ader([(x, .05, ZA(x)) for x in np.linspace(-3, 3, 19)], .40, m)
    for i in range(19): radius_key(h, i, [(q, 1+.075*(1 if j % 2 else -1)) for j, q in enumerate(range(1-(i % 3), t.N+9, 8))])
    gelb = mat('nerv5', '#ffd21c', .28, sss=.2, sss_r=.03, lack=.6, relief=.2, korn=10); rot = mat('nervende', '#ffd84a', .28, lack=.6, sss=.1, sss_r=.02); NP = [(-2.9, -.05, .52), (-1.9, -.08, .44), (-.9, -.10, .50), (0, -.10, .46), (.9, -.12, .58), (1.7, -.12, .88), (2.3, -.10, 1.30), (2.7, -.05, 1.8)]
    for i in range(7):
        g = i/6*6.283*6/7; rr = 0 if i == 6 else .105; q = []
        for j in range(22): u = j/21; p, d = bahn_5(NP)(u); q.append((p[0], p[1]+rr*math.cos(g+u*7), p[2]+rr*math.sin(g+u*7)))
        schlauch(q, .068, gelb, None, 'nerv')
    enden = []
    for k in range(9):                                   # twigs that hug the vessel, small bulbs at the tips
        x = -1.75+k*.40; p = np.array((x-.18, -.10, .42+.03*math.sin(x*3))); z = ZA(x); R = .455
        P = [tuple(p), (x-.06, -.24, z+R*.95)]+[(x+.05*math.sin(q*3+k), .05-R*math.cos(q), z+R*math.sin(q)) for q in (.75, .25, -.25, -.70)]; schlauch(P, .040, rot, [1.4, 1.1, .95, .8, .65, .55], 'ende'); enden.append(P[-1]); b = kugel(.062, P[-1], rot, sub=3); key(b, 'scale', [(1, (1, 1, 1)), (a-2, (1, 1, 1)), (a+4+k % 3, (1.6, 1.6, 1.6)), (a+9, (1.2, 1.2, 1.2)), (t.N, (1.5, 1.5, 1.5))])
        for s in (-1, 1): Q = [P[2], (P[2][0]+s*.10, P[3][1]-.01, P[3][2]+.06), (P[2][0]+s*.15, P[4][1]-.0, P[4][2]+.04)]; schlauch(Q, .026, rot, [1, .8, .5], 'ende'); kugel(.04, Q[-1], rot, sub=2)
    p = next(q for q in rot.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); v = regler(rot.node_tree, 'alarm'); mx = rot.node_tree.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; A, B = [i for i in mx.inputs if i.type == 'RGBA'][:2]; A.default_value = (*rgb('#ffd84a'), 1); B.default_value = (*rgb('#ff3a08'), 1); L = rot.node_tree.links.new; L(v.outputs[0], mx.inputs[0]); L(next(o for o in mx.outputs if o.type == 'RGBA'), p.inputs['Base Color']); p.inputs['Emission Color'].default_value = (*rgb('#ff1408'), 1); e = rot.node_tree.nodes.new('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = .6; L(v.outputs[0], e.inputs[0]); L(e.outputs[0], p.inputs['Emission Strength']); wert(rot, 'alarm', [(1, 0.), (n_, .0), (a-3, .3), (a+1, 1.4), (a+5, .7), (a+9, 1.4), (a+13, .7), (t.N+2, 1.4)])
    ir = mat('impuls_rot', '#f01408', .2, leucht=.55, lack=.7); NP2 = [(x/C, (y-.09)/C, z/C) for x, y, z in NP]
    for d in range(0, 60, 9): n_-2+d < t.N and impuls(NP2, .155/C, ir, n_-2+d, n_+24+d)
    kamera([(1, (-1.7, -4.6, .5), (-.75, 0, -.12)), (n_, (-1.3, -4.3, .5), (-.45, 0, -.08)), (t.N, (.9, -4.3, .75), (.75, 0, .10))], 50)
_B5 = {}
def bahn_5(P): k = tuple(P); _B5[k] = _B5.get(k) or bahn(P); return _B5[k]
# ================================================================== the count: out of a hundred
def schnecke(loc, gr, m1='#c98a4a'):
    """small snail"""
    P = []; ob = []
    for i in range(46): a = i*.42; r_ = .5*math.exp(-i*.052); P.append((r_*math.cos(a), .16*(1-r_*2)*-1, .62+r_*math.sin(a)))
    ob.append(schlauch(P, .26, mat('haus', m1, .3, lack=.6, relief=.3, korn=9, fleck=.5, fleck_farbe='#8a4a20'), [max(.08, math.exp(-i*.055)) for i in range(46)], 'haus')); h = mat('schnecke', '#e8c79a', .35, sss=.3, sss_r=.05, lack=.5, relief=.3, korn=14)
    ob.append(schlauch([(1.25, 0, .06), (.7, 0, .13), (0, 0, .17), (-.6, 0, .19), (-.95, 0, .34), (-1.12, 0, .62)], .19, h, [.25, .8, 1., 1., .95, .8], 'leib')); ob.append(kugel(.19, (-1.15, 0, .68), h, (1, .95, .95), 4))
    for s in (-1, 1): ob.append(schlauch([(-1.17, .06*s, .78), (-1.25, .11*s, 1.0), (-1.30, .15*s, 1.16)], .035, h, [1.2, .9, .8], 'fuehler')); ob.append(kugel(.066, (-1.31, .15*s, 1.18), mat('sauge', '#ffffff', .1, lack=1.), sub=3)); ob.append(kugel(.036, (-1.35, .13*s-.02, 1.19), mat('spupille', '#101014', .1), sub=2))
    g = gruppe(ob); g.location = loc; g.scale = (gr,)*3; return g
def figur(m):
    """pawn as one mesh"""
    o = dreh([(0, 0), (.30, 0), (.33, .05), (.30, .11), (.20, .20), (.13, .42), (.115, .56), (.16, .60), (.115, .64), (0, .64)], m, 28, 'figur'); return o
def brett(y0, z0, zahl, treffer, seed, breite=4.7):
    """board with 10 x 10 pawns; `treffer` = frames at which heads turn red"""
    import bpy; b = box((breite+.25, breite*.72, .22), (0, y0, z0-.11), mat('brett', '#f7f3ea', .35, lack=.4), .09); ks = mat('koerper', '#2f7fd6', .3, lack=.5); ko = mat('kopf', '#f1bd98', .35, sss=.2, sss_r=.04, lack=.3); kr = mat('kopf_rot', '#e8130a', .25, lack=.6, leucht=.25); K_ = figur(ks).data; H1 = kugel(.17, (0, 0, 0), ko, sub=3, name='k1').data; H2 = kugel(.17, (0, 0, 0), kr, sub=3, name='k2').data
    for n in ('figur', 'k1', 'k2'): bpy.data.objects.remove(bpy.data.objects[n])
    def neu(me, loc): o = bpy.data.objects.new('stein', me); bpy.context.scene.collection.objects.link(o); o.location = loc; return o
    rng = random.Random(seed); pl = [(i, j) for i in range(10) for j in range(10)]; rot = {}; fr = [(i, j) for i, j in pl if 1 <= i <= 8 or rng.random() < .4]; rng.shuffle(fr); fr = sorted(fr[:len(treffer)], key=lambda q: (q[1], q[0]))
    for q, f in zip(fr, treffer): rot[q] = f
    for i, j in pl:
        x = (i-4.5)*breite/10; y = y0+(4.5-j)*breite*.70/10; neu(K_, (x, y, z0)); f = rot.get((i, j)); h = neu(H1, (x, y, z0+.78))
        if f:
            h2 = neu(H2, (x, y, z0+.78)); h.scale = (1, 1, 1); key(h, 'scale', [(1, (1, 1, 1)), (f+1, (.01, .01, .01))], 'ruck'); key(h2, 'scale', [(1, (0, 0, 0)), (f-2, (.0, .0, .0)), (f+3, (1.75, 1.75, 1.75)), (f+7, (1.32, 1.32, 1.32))], 'weich'); key(h2, 'location', [(f, (x, y, z0+.78)), (f+3, (x, y, z0+1.08)), (f+7, (x, y, z0+.85))], 'weich')
    return b
def s11(t):         # 13 of 100 slow eaters, 27 of 100 fast ones
    studio(s=4.2, mitte=(0, 0, 1)); h = t.wort('halb'); a = t.wort('versuch'); z1 = [round(a+i*(h-a)/12) for i in range(13)]; z2 = [round(a+i*(t.N-16-a)/26) for i in range(27)]
    brett(2.95, 0., 100, z1, 4); brett(-2.35, 0., 100, z2, 9); sn = schnecke((0, 0, 0), 1.5); key(sn, 'location', [(1, (1.7, 5.45, -.05)), (t.N, (.0, 5.45, -.05))], 'linear'); g = eistuete(True, 18.); g.location = (.9, .32, .45); g.rotation_mode = 'ZYX'; g.rotation_euler = (0, -1.35, 1.45); wackeln(g, 'rotation_euler', .03, 1.6)
    kamera([(1, (-1.6, -15.6, 20.2), (0, -1.45, .2)), (t.N, (1.4, -14.6, 19.2), (0, -1.45, .2))], 62)
# ================================================================== Lena and her ice
def eistuete(biss=False, gr=1.):
    """waffle cone (10.5 cm) with a scoop (6 cm), origin = where the hand holds it, metres x gr"""
    from skimage.measure import marching_cubes; import bpy; f = f'{Z}/kugel_{int(biss)}.npz'
    if not os.path.exists(f):
        ax = K.achsen(.055, (-3.7, 3.7, -3.7, 3.7, -2.4, 3.6)); X, Y, Zz = ax[0][:, None, None], ax[1][None, :, None], ax[2][None, None, :]; r = np.random.default_rng(8); sh = (len(ax[0]), len(ax[1]), len(ax[2])); rs = lambda q: (lambda a: a/a.std())(K.nd.gaussian_filter(r.standard_normal(sh).astype('f4'), q)); n = rs(9); n2 = rs(3.2); w = np.arctan2(Y, X)
        d = np.sqrt(X**2+Y**2+Zz**2)-3.0; kr = np.sqrt((np.sqrt(X**2+Y**2)-2.75-.22*np.sin(w*5+1))**2+((Zz+1.35-.16*np.sin(w*7))/.75)**2)-.52; d = K.smin(d, kr, .35)+.07*n+.045*n2
        if biss:
            for m, q in (((0, -2.55, 1.9), 1.55), ((1.25, -2.2, 1.75), 1.25), ((-1.25, -2.2, 1.75), 1.25), ((0, -1.55, 2.75), 1.45)): d = K.smax(d, -(np.sqrt((X-m[0])**2+(Y-m[1])**2+(Zz-m[2])**2)-q+.06*n2), .16)
        d = np.maximum(d, -2.2-Zz); v, q, _, _ = marching_cubes(np.pad(d, 1, constant_values=1.), 0.); np.savez(f, v=((v-1)*.055+[-3.7, -3.7, -2.4]).astype('f4'), t=q[:, ::-1].astype('i4'))
    R = np.load(f); m = .01*gr; me = mat('eiscreme'+str(gr), '#fff3dc', .38, sss=.3, sss_farbe=(1, .85, .65), sss_r=.008*gr, lack=.25, relief=.45, korn=260/gr, fleck=.12, fleck_farbe='#f6e2bd'); ku = kern._mesh('kugel', R['v']*m+np.array([0, 0, .076*gr]), R['t'], me)
    def wf(u, v): w = u*2*math.pi; z = -.060+.112*v; r_ = (.0045+.0225*v**.92); g = max(math.cos((u*15+v*7)*2*math.pi), math.cos((u*15-v*7)*2*math.pi)); r_ += .0011*max(0, (g-.55)/.45)**.6*min(1, v*6); return (r_*math.cos(w)*gr, r_*math.sin(w)*gr, z*gr)
    wa = flaeche(wf, 420, 220, mat('waffel'+str(gr), '#d9964a', .5, sss=.1, sss_r=.005*gr, relief=.2, korn=300/gr, fleck=.4, fleck_farbe='#b8702a'), 'waffel', zu_u=True); so = wa.modifiers.new('d', 'SOLIDIFY'); so.thickness = .0015*gr; wa.parent = ku; wa['prop'] = ku['prop'] = 'becher'; return ku
def lena(t, seed=3, extra=None):
    """Lena with own poses (arm close to the mouth) and faces; extra = {face channel: [(frame, value), ..]} on top of the emotions (eyes shut tight, chewing)"""
    import _poses as Q, motion as Mo
    H = Q._h((50, 54, 58, 62), (16, 20, 22), 34, (.8, 1.15, .85)); arm = lambda at: dict(space='head', at=at, dir=(-.50, -.80, .28), palm=(-.86, .50, 0), pole=(.75, .05, -1), **H)
    Q.POSES.update(eis_nah=dict(head=(-3, 0, 0), neck=(4, 0, 0), chest=(3, 0, 0), arm_R=arm((.030, -.180, -.122))), eis_biss=dict(head=(4, 0, 0), neck=(7, 0, 0), chest=(4, 0, 0), arm_R=arm((.024, -.166, -.118))), eis_ab=dict(head=(-3, 0, -3), arm_R=arm((.052, -.190, -.180))),
     eis_stich=dict(head=(9, 5, 4), neck=(5, 0, 0), clav=(0, -12, -6), chest=(3, 0, 0), arm_R=arm((.085, -.205, -.215))), eis_zucken=dict(head=(-2, 9, 3), neck=(2, 0, 0), clav=(0, -13, -3), arm_R=arm((.075, -.200, -.165)), arm_L=dict(space='sh', at=(.105, -.285, -.180), dir=(.50, -.70, .35), palm=(.05, -.25, 1), pole=(.35, .7, -1), **Q.OPEN)))
    Q.EMO.update(biss_auf=Q._e(op=.92, pa=.25, up=.45, inn=.2, wide=.25, _keep=0, _brow=.1, _blink=.3), biss_zu=Q._e(op=.16, pu=.25, slit=.35, inn=.1, _keep=0, _blink=.3), kaut=Q._e(puller=.55, cp=.30, slit=.32, up=.16, _keep=.2), stutzt=Q._e(op=.05, pa=.3, up=.75, inn=.5, wide=.8, _keep=0, _brow=0),
     stich=Q._e(op=.22, pa=.8, rt=.9, dr=.55, ur=.35, down=(.5, 1.), inn=(.0, .3), up=(.4, 0), nel=(.7, .9), plat=.8, _keep=0, _brow=0, _blink=0.), grinst=Q._e(puller=.80, ur=.30, cp=.05, slit=.30, up=(.05, .40), pa=.25, _keep=.1, _blink=.5))
    for n, b in (('biss_auf', 'freundlich'), ('biss_zu', 'freundlich'), ('kaut', 'freundlich'), ('stutzt', 'neutral'), ('stich', 'neutral'), ('grinst', 'schmunzelt')): Q.EMO_BODY[n] = Q.EMO_BODY.get(b, (0,)*12)
    if not hasattr(Mo, '_face0'):
        Mo._face0 = Mo._face
        def face(h, frames, sp, gz):
            ch = Mo._face0(h, frames, sp, gz)
            for u, k in getattr(h, 'extra', {}).items(): v = np.interp(frames, [q[0] for q in k], [q[1] for q in k]); ch[u] = np.maximum(ch[u], v) if 'closure' in u else ch[u]+v
            return ch
        Mo._face = face
    h = mensch('lena', 'drinnen', detail='mid'); h.extra = extra or {}; Mo.idle(h, 0, t.N, seed=seed, blinks=False); return h, Mo
def stirnrot(h, paare):
    """red glow in the skin of the forehead, tied to the resting shape of the body"""
    n = len(h.body.data.vertices); v = np.empty(n*3, 'f4'); h.body.data.vertices.foreach_get('co', v); a = h.body.data.attributes.new('ruhe', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', v*100); m = h.body.data.materials[0]; nt = m.node_tree; alt = set(nt.nodes); faerben(m, 'stirn', (-1.0, -14.2, 158.6), (2.9, 5., 2.0), '#d00800', .10, weich=.8, wellig=.05, korn=.8); v = v.reshape(-1, 3)*100; o = v[v[:, 2].argmax()]; print('scheitel', o); faerben(m, 'kopfhaut', (0., o[1]-2.5, o[2]), (4.2, 8.6, 4.4), '#1d1512', weich=.35, wellig=.05, korn=.8); wert(m, 'kopfhaut', [(1, 1.)])
    r = nt.nodes.new('ShaderNodeAttribute'); r.attribute_name = 'ruhe'
    for q in set(nt.nodes)-alt:
        if q.type == 'TEX_COORD':
            for l in list(q.outputs['Object'].links): nt.links.new(r.outputs['Vector'], l.to_socket)
    wert(m, 'stirn', paare, 'linear')
def halten(h, Mo, o, dreh=-35): Mo.attach(h, o, 'R', 'becher', rot=(0, 0, dreh))
def sichtbar(o, paare):
    for q in [o]+list(o.children):
        for f, v in paare: q.hide_render = not v; q.keyframe_insert('hide_render', frame=f)
        for c in kurven(q):
            if c.data_path == 'hide_render':
                for k in c.keyframe_points: k.interpolation = 'CONSTANT'
NAH = lambda e: ((.50, e[1]-.60, e[2]-.085), (-.004, e[1]-.058, e[2]-.075))      # framing shared by the first and the last picture (loop)
def s1(t):          # bite, then the sting in the forehead
    studio(s=.55, mitte=(0, 0, 1.5), key=.8, fuell=.7); from actors import eyes
    b = t.wort('beißt'); s = t.wort('sticht'); kau = [(b+9, 0.)]+[(b+12+i*3, (.10 if i % 2 else .0)) for i in range(9)]+[(b+42, 0.)]
    h, Mo = lena(t, 3, {'eye-left-closure': [(s-1, 0), (s+2, .95), (s+20, .95), (s+23, .10)], 'eye-right-closure': [(s-1, 0), (s+2, .95), (t.N+9, .92)], 'eye-left-slit': [(s-1, 0), (s+2, .8), (s+20, .8), (s+23, .1)], 'eye-right-slit': [(s-1, 0), (s+2, .8)], 'mouth-open': kau+[(s, 0.), (s+4, .06), (s+9, 0.), (s+14, .07), (s+20, 0.), (s+26, .06)]}); ganz, an = eistuete(False), eistuete(True); e = eyes(h)
    with Mo.batch(h):
        Mo.set_pose(h, 'eis_nah', 0); Mo.set_pose(h, 'eis_biss', 2, blend=5); Mo.set_pose(h, 'eis_ab', b+7, blend=9); Mo.set_pose(h, 'eis_stich', s, blend=4)
        Mo.emotion(h, 'biss_auf', 0); Mo.emotion(h, 'biss_zu', b, blend=4); Mo.emotion(h, 'kaut', b+10); Mo.emotion(h, 'stutzt', t.wort('plötzlich'), blend=5); Mo.emotion(h, 'stich', s, blend=3)
        halten(h, Mo, ganz); halten(h, Mo, an, -100); Mo.look(h, (e[0]+.12, -1.6, e[2]-.05), 0); Mo.look(h, (e[0]+.55, -1.4, e[2]-.02), b+12); Mo.look(h, (e[0]+.3, -1.4, e[2]+.35), s+20)
    sichtbar(ganz, [(1, True), (b+4, False)]); sichtbar(an, [(1, False), (b+4, True)]); stirnrot(h, [(1, 0.), (s, 0.), (s+3, 1.), (s+8, .6), (s+13, 1.), (s+18, .65), (s+23, 1.), (s+28, .65), (s+33, 1.)]); gesichtslicht(e, 1.1, 1); A, B = NAH(e)
    g = gruppe(schmerz(s+1, mitte=(0, 0, 0), n=5, r0=2.4, laenge=2.6, schritt=33, start=146)); g.scale = (.15,)*3; g.rotation_euler = (0, 0, .70); p = Mo.eye_point(h, s+10); g.location = (p[0]+.012, p[1]-.075, p[2]+.047)
    kamera([(1, A, B), (b+10, (.47, e[1]-.68, e[2]-.07), (-.01, e[1]-.05, e[2]-.07)), (s-3, (.44, e[1]-.70, e[2]-.05), (-.01, e[1]-.04, e[2]-.055)), (s+5, (.40, e[1]-.56, e[2]-.04), (-.012, e[1]-.06, e[2]-.035)), (t.N, (.36, e[1]-.53, e[2]-.03), (-.012, e[1]-.06, e[2]-.03))], 62)
def s12(t):         # and yet: the big bite again (ends where the first picture starts)
    studio(s=.55, mitte=(0, 0, 1.5), key=.8, fuell=.7); from actors import eyes
    z = t.wort('trotzdem'); g = t.wort('großen'); h, Mo = lena(t, 3); stirnrot(h, [(1, 0.)]); o = eistuete(False); e = eyes(h)
    with Mo.batch(h):
        Mo.set_pose(h, 'eis_ab', 0); Mo.set_pose(h, 'eis_zucken', max(3, z-4), blend=7); Mo.set_pose(h, 'eis_ab', z+15, blend=8); Mo.set_pose(h, 'eis_nah', g+6, blend=12); Mo.emotion(h, 'grinst', 0); Mo.emotion(h, 'biss_auf', g+4, blend=12); halten(h, Mo, o); Mo.look(h, (.50, e[1]-.62, e[2]-.05), 0, head=.35); Mo.look(h, (e[0]+.12, -1.6, e[2]-.05), g-3)
    gesichtslicht(e, 1.1, 1); A, B = NAH(e); kamera([(1, (.44, e[1]-.74, e[2]-.05), (-.005, e[1]-.04, e[2]-.075)), (t.N, A, B)], 62)
