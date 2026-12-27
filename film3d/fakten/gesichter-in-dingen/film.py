"""Gesichter in Dingen: Lena comes into the laundry room at night, the washing machine seems to scream at her; she learns why, hangs a cloth over it, and it still looks.
Metres. Machine: front face y = 0, middle x = 0, wall behind it y = .66; Lena's door y = -2.55. s10 = same room, light, camera height as s1.
techniques (AUFTRAG list): s1: 4, 5, 7, 8 | s2, s2c: 4, 5, 6, 12 | s2b: 4, 5, 7, 8 | s3, s7: 4, 5, 9 | s4: 4, 5 | s5: 4, 5 | s6: 4, 5 | s6b: 4, 5, 12 | s7b, s8: 1, 3, 4, 5, 7, 9 | s9: 3, 4, 5, 8 | s9b: 4, 5, 7 | s9c: 4, 5, 9 | s10: 4, 5, 6 (own cloth solver), 12"""
from kern import *
import kern, os, sys, math, random
import numpy as np
HIER_ = os.path.dirname(os.path.abspath(__file__)); ZW = kern.ROOT+'/cache/fakten/gesichter-in-dingen/_zw'; os.makedirs(ZW, exist_ok=True)
UNSCHAERFE = 0
def st(a, b, x): u = min(1., max(0., (x-a)/(b-a))); return u*u*(3-2*u)
_box = box
def box(gr=(1, 1, 1), loc=(0, 0, 0), m=None, r=.02, name='box'):
    o = _box(gr, loc, m, r, name)
    if not r: o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons))
    return o
def V(*a):
    from mathutils import Vector; return Vector(a if len(a) > 1 else a[0])
def rad(*a): return tuple(math.radians(q) for q in a)
def pro_bild(fn):
    """fn(frame) before every picture (vertex positions that cannot be keyed)"""
    import bpy
    def h(sc, *a): fn(sc.frame_current)
    bpy.app.handlers.frame_change_pre.append(h); fn(1)
def setze(o, v): o.data.vertices.foreach_set('co', np.asarray(v, 'f4').ravel()); o.data.update()
def bahn_key(o, was, fn, N, schritt=1):
    for f in range(0, N+2, schritt): setattr(o, was, fn(f)); o.keyframe_insert(was, frame=f)
    for c in kurven(o):
        if c.data_path == was:
            for k in c.keyframe_points: k.interpolation = 'LINEAR'
def zusammen(obs, name='teil'):
    """one mesh from several objects (modifiers applied)"""
    import bpy; bpy.context.view_layer.update(); d = bpy.context.evaluated_depsgraph_get(); V_, F_, M_, S_ = [], [], [], []; mats = []; n = 0
    for o in obs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); mw = np.array(o.matrix_world); v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); V_.append(v @ mw[:3, :3].T+mw[:3, 3]); idx = []
        for q in me.materials:
            if q not in mats: mats.append(q)
            idx.append(mats.index(q))
        for p in me.polygons: F_.append([i+n for i in p.vertices]); M_.append(idx[p.material_index] if idx else 0); S_.append(p.use_smooth)
        n += len(v)
    for o in obs: bpy.data.objects.remove(o)
    me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(V_).tolist(), [], F_); [me.materials.append(q) for q in mats]; me.polygons.foreach_set('material_index', M_); me.polygons.foreach_set('use_smooth', S_); me.update(); r = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(r)
    e = r.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(38); return r
# ================================================================= materials
def _neu(name):
    import bpy; m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'), nt.nodes.new, nt.links.new
def kacheln(name, a, b, fuge, w=.10, h=.10, ebene='xz', rau=.18, versatz=0., relief=.5):
    if name in kern._M: return kern._M[name]
    m, nt, p, N, L = _neu(name); g = N('ShaderNodeNewGeometry'); s = N('ShaderNodeSeparateXYZ'); L(g.outputs['Position'], s.inputs[0]); c = N('ShaderNodeCombineXYZ'); L(s.outputs[ebene[0].upper()], c.inputs[0]); L(s.outputs[ebene[1].upper()], c.inputs[1])
    k = N('ShaderNodeTexBrick'); k.offset = versatz; k.squash = 1; I = k.inputs; I['Scale'].default_value = 1; I['Brick Width'].default_value = w; I['Row Height'].default_value = h; I['Mortar Size'].default_value = .0022; I['Mortar Smooth'].default_value = .4; I['Color1'].default_value = (*rgb(a), 1); I['Color2'].default_value = (*rgb(b), 1); I['Mortar'].default_value = (*rgb(fuge), 1); L(c.outputs[0], I['Vector']); 
    z = N('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 5; z.inputs['Detail'].default_value = 6; L(g.outputs['Position'], z.inputs['Vector']); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .55; r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[0].color = (.42, .40, .36, 1); r.color_ramp.elements[1].position = .6; L(z.outputs[0], r.inputs[0]); A, B = [q for q in mx.inputs if q.type == 'RGBA'][:2]; L(k.outputs['Color'], A); L(r.outputs[0], B); L(next(q for q in mx.outputs if q.type == 'RGBA'), p.inputs['Base Color'])
    ro = N('ShaderNodeMapRange'); ro.inputs['To Min'].default_value = rau; ro.inputs['To Max'].default_value = .85; L(k.outputs['Fac'], ro.inputs[0]); L(ro.outputs[0], p.inputs['Roughness'])
    bu = N('ShaderNodeBump'); bu.invert = True; bu.inputs['Strength'].default_value = relief; bu.inputs['Distance'].default_value = .002; L(k.outputs['Fac'], bu.inputs['Height']); b2 = N('ShaderNodeBump'); b2.inputs['Strength'].default_value = .12; b2.inputs['Distance'].default_value = .004; L(z.outputs[0], b2.inputs['Height']); L(bu.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], p.inputs['Normal']); kern._M[name] = m; return m
def klarglas(name='klarglas', ton='#eaf6fa', k=1.):
    """cheap glass: clear in the middle, mirror at the edges, light passes"""
    if name in kern._M: return kern._M[name]
    m, nt, p, N, L = _neu(name); out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); t = N('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (*rgb(ton), 1); g = N('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .03; f = N('ShaderNodeFresnel'); f.inputs[0].default_value = 1.45; q = N('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = k; L(f.outputs[0], q.inputs[0]); lp = N('ShaderNodeLightPath'); w = N('ShaderNodeMath'); w.operation = 'SUBTRACT'; w.inputs[0].default_value = 1; L(lp.outputs['Is Shadow Ray'], w.inputs[1]); u = N('ShaderNodeMath'); u.operation = 'MULTIPLY'; L(q.outputs[0], u.inputs[0]); L(w.outputs[0], u.inputs[1])
    x = N('ShaderNodeMixShader'); L(u.outputs[0], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(g.outputs[0], x.inputs[2]); L(x.outputs[0], out.inputs[0]); kern._M[name] = m; return m
def stoff(name, farbe, nass=0., korn=900, streifen=None):
    """woven cloth, two-sided translucent a little"""
    if name in kern._M: return kern._M[name]
    m, nt, p, N, L = _neu(name); p.inputs['Base Color'].default_value = (*rgb(farbe), 1); p.inputs['Roughness'].default_value = .85-.45*nass; p.inputs['Sheen Weight'].default_value = .3*(1-nass); tc = N('ShaderNodeTexCoord'); w = N('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = korn; L(tc.outputs['Object'], w.inputs['Vector']); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .35; b.inputs['Distance'].default_value = .0008; L(w.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    if streifen:
        s = N('ShaderNodeAttribute'); s.attribute_name = 'webe'; r = N('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; L(s.outputs['Fac'], r.inputs[0]); r.color_ramp.elements[0].color = (*rgb(farbe), 1); r.color_ramp.elements[1].position = .5; r.color_ramp.elements[1].color = (*rgb(streifen), 1); L(r.outputs[0], p.inputs['Base Color'])
    kern._M[name] = m; return m
def punkt(name, loc, w, farbe=(1, .8, .55), r=.05):
    import bpy; l = bpy.data.lights.new(name, 'POINT'); l.energy = w; l.color = farbe; l.shadow_soft_size = r; o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.visible_camera = False; return o
def flaechenlicht(name, von, nach, gr, w, farbe=(1, 1, 1)): from common import area; a = area(V(von), V(nach), gr, w, farbe, name); a.visible_camera = False; return a
def welt(farbe='#22304a', k=.25):
    import bpy; w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*rgb(farbe), 1); b.inputs[1].default_value = k; return w
def knuell(r, m, seed, loc=(0, 0, 0), gr=(1, 1, 1), falten=.24, sub=5):
    """crumpled piece of cloth"""
    from mathutils import noise; o = kugel(r, loc, m, gr, sub, 'knuell'); v = np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); s = V(seed*3.1, seed*1.7, 0)
    for i, q in enumerate(v): p = V(q)/r; a = noise.noise(p*1.1+s); w = abs(noise.noise(p*2.2+s+V(a, a, a)*1.3)); w2 = abs(noise.noise(p*4.7-s)); v[i] = q*(1+.25*a-falten*(1-min(1, w*3.2))**2-.12*(1-min(1, w2*3))**2)
    setze(o, v); return o
# ================================================================= the machine
MZ = .385; MR = .150; KX, KZ = .178, .742             # mouth: middle height, clear radius; eyes (knobs)
def gebraucht(m, dreck='#a8895f', k=.75, rau=(.22, .52)):
    """years of use on a painted surface: yellowed patches, run marks downwards, grime near the floor, uneven gloss"""
    if m.get('alt'): return m
    m['alt'] = 1; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); g = N('ShaderNodeTexCoord'); I = p.inputs['Base Color']; alt = I.links[0].from_socket if I.links else None; fa = tuple(I.default_value)
    def rausch(sk, de, vec=None, von=.5, bis=.75):
        a = N('ShaderNodeMapping'); a.inputs['Scale'].default_value = vec or (1, 1, 1); L(g.outputs['Object'], a.inputs[0]); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sk; n.inputs['Detail'].default_value = de; L(a.outputs[0], n.inputs['Vector']); r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = von; r.inputs['From Max'].default_value = bis; L(n.outputs[0], r.inputs[0]); return r.outputs[0]
    def rech(op, a, b):
        q = N('ShaderNodeMath'); q.operation = op; q.use_clamp = True
        for i, v in enumerate((a, b)): (L(v, q.inputs[i]) if hasattr(v, 'node') else setattr(q.inputs[i], 'default_value', v))
        return q.outputs[0]
    sx = N('ShaderNodeSeparateXYZ'); L(g.outputs['Object'], sx.inputs[0]); u = N('ShaderNodeMapRange'); u.inputs['From Min'].default_value = -.20; u.inputs['From Max'].default_value = -.41; L(sx.outputs[2], u.inputs[0])
    w = rech('ADD', rech('MULTIPLY', rausch(5, 5), .45), rech('MULTIPLY', rausch(6, 4, (7, 7, .5), .52, .74), .42)); w = rech('ADD', w, rech('MULTIPLY', u.outputs[0], rausch(16, 6, None, .30, .70))); w = rech('ADD', w, rech('MULTIPLY', rausch(120, 2, None, .68, .74), .5))
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; A, B = [q for q in mx.inputs if q.type == 'RGBA'][:2]; A.default_value = fa; B.default_value = (*rgb(dreck), 1); L(rech('MULTIPLY', w, k), mx.inputs[0])
    if alt: L(alt, A)
    L(next(q for q in mx.outputs if q.type == 'RGBA'), I); r = N('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rau[0]; r.inputs['To Max'].default_value = rau[1]; L(rausch(9, 6, None, .35, .65), r.inputs[0]); L(r.outputs[0], p.inputs['Roughness']); return m
def macke(ort, gr, m, seed, ebene='xz', d=.0006):
    """chipped spot: small ragged flake lying on a surface"""
    r = random.Random(seed); n = 11; P = [(math.cos(2*math.pi*i/n)*gr*r.uniform(.55, 1.2), math.sin(2*math.pi*i/n)*gr*r.uniform(.35, .95)) for i in range(n)]; return kern._mesh('macke', np.array([(ort[0]+a, ort[1]-d, ort[2]+b) for a, b in P]), [tuple(range(n))], m)
def riss(P, m, b=.0009, seed=1):
    """hair crack in a tile"""
    r = random.Random(seed); Q = [P[0]]
    for a, c in zip(P, P[1:]):
        for i in range(1, 7): Q.append((a[0]+(c[0]-a[0])*i/6+r.uniform(-.0022, .0022), a[1], a[2]+(c[2]-a[2])*i/6+r.uniform(-.0022, .0022)))
    return schlauch(Q, b, m)
def maschine(t, ruettel=1., hoch=lambda f: 1., licht=1., dreh_v=15.):
    """washing machine without brand, 60 x 58 x 85 cm; returns the rocking group"""
    import bpy; we = mat('m_lack', '#dfe5e8', .26, lack=.6, relief=.02, korn=9); pa = mat('m_blende', '#54636e', .34, lack=.3, relief=.04, korn=300); ch = mat('m_chrom', '#d5dbe0', .16, metall=1.); du = mat('m_dunkel', '#15181b', .4); gu = mat('m_gummi', '#3b4146', .55, relief=.1, korn=60); st_ = mat('m_trommel', '#4b5358', .36, metall=1., relief=.05, korn=30); hell = mat('m_ring', '#f7f6f1', .3, lack=.5); sw = mat('m_knopf', '#121417', .22, lack=.9)
    gebraucht(we); gebraucht(pa, '#8d8a80', .5, (.28, .60)); rost = mat('m_rost', '#6b3a22', .9, relief=.5, korn=400, fleck=.6, fleck_farbe='#2e2623')
    A = []; k = box((.60, .58, .82), (0, .29, .435), we, r=0, name='gehaeuse'); fase(k, .016, 4); lo = zyl(.172, .5, (0, .0, MZ), we, 'y', n=96); bohren(k, lo); k.modifiers.move(k.modifiers.find('loch'), 0); A += [k, lo]
    A += [box((.602, .012, .135), (0, -.003, .772), pa, .005), box((.602, .60, .022), (0, .288, .857), we, .008), box((.56, .52, .03), (0, .29, .03), du, .004)]+[zyl(.024, .032, (x, y, .016), gu, n=24) for x in (-.24, .24) for y in (.06, .52)]
    for s in (-1, 1):                                                             # knobs: chrome bezel, pale scale ring, dark grip
        A += [dreh([(.050, 0), (.066, 0), (.066, .008), (.062, .014), (.055, .012), (.050, .006)], ch, name='bez', loc=(s*KX, -.009, KZ+.026), achse='y')]; A[-1].rotation_euler = (math.pi/2, 0, 0)
        q = dreh([(0, 0), (.0545, 0), (.0545, .006), (0, .006)], hell, name='skala', loc=(s*KX, -.009, KZ+.026)); q.rotation_euler = (math.pi/2, 0, 0); A.append(q)
        q = dreh([(0, 0), (.0300, 0), (.0310, .003), (.0290, .026), (.0265, .030), (0, .0315)], sw, name='griff', loc=(s*KX, -.014, KZ+.026)); q.rotation_euler = (math.pi/2, 0, 0); A.append(q)
        A += [box((.0035, .002, .010), (s*KX+.0425*math.sin(a), -.0160, KZ+.026+.0425*math.cos(a)), mat('m_strich', '#7d878e', .5), 0) for a in np.linspace(0, 2*math.pi, 12, endpoint=False)]
        for q in A[-12:]: q.rotation_euler.y = math.atan2(q.location.x-s*KX, q.location.z-KZ-.026)
        A.append(box((.004, .003, .013), (s*KX+.012, -.0455, KZ+.026+.013), mat('m_marke', '#f2f4f5', .4), .001)); A[-1].rotation_euler.y = math.radians(42)
    A += [macke(o_, g_, rost, i) for i, (o_, g_) in enumerate((((-.283, 0, .052), .010), ((-.262, 0, .034), .006), ((.288, 0, .300), .005), ((.272, 0, .038), .009), ((-.289, 0, .560), .0045), ((.140, 0, .640), .0035), ((-.220, 0, .180), .0030), ((.030, 0, .036), .005)))]
    A += [box((.170, .014, .092), (0, -.008, .766), we, .006), box((.105, .012, .022), (0, -.013, .748), du, .006), box((.110, .010, .010), (0, -.018, .761), ch, .004)]      # detergent drawer = nose
    A += [box((.014, .006, .007), (x, -.012, .722), mat('m_led%d' % i, c, .3, leucht=l), .002) for i, (x, c, l) in enumerate(((-.105, '#ffb43a', 5.), (.105, '#59d98a', 1.)))]
    A += [box((.13, .008, .085), (.205, -.002, .095), we, .004), box((.03, .006, .012), (.205, -.007, .122), du, .002)]
    p = [(.168, .006), (.232, .006), (.238, -.004), (.236, -.020), (.222, -.036), (.200, -.044), (.176, -.042), (.160, -.034), (.153, -.020), (.153, .004)]; q = dreh([(r, -y) for r, y in p], ch, 128, 'tuerring', (0, 0, MZ)); q.rotation_euler = (math.pi/2, 0, 0); A.append(q)
    q = dreh([(.151, .030), (.158, .036), (.166, .030), (.166, -.02), (.151, -.02)], gu, 128, 'innenring', (0, 0, MZ)); q.rotation_euler = (math.pi/2, 0, 0); A.append(q)
    q = dreh([(.170, .01), (.178, -.03), (.166, -.045), (.176, -.06), (.160, -.075), (.172, -.09), (.200, -.095), (.205, .0)], gu, 128, 'manschette', (0, 0, MZ)); q.rotation_euler = (math.pi/2, 0, 0); A.append(q)
    q = dreh([(.1525, .012), (.135, .020), (.09, .030), (.045, .035), (0, .036)], klarglas(), 96, 'glas', (0, 0, MZ), zu=False); q.rotation_euler = (math.pi/2, 0, 0); A.append(q); q.modifiers.clear()
    A += [box((.030, .022, .085), (.206, -.044, MZ), pa, .009), box((.018, .010, .055), (.206, -.057, MZ), ch, .004)]
    # drum with holes, ribs and laundry
    T = [dreh([(.232, .10), (.238, .10), (.238, .47), (0, .47), (0, .464), (.12, .462), (.232, .455)], st_, 96, 'trommel', (0, 0, 0))]; T[0].rotation_euler = (-math.pi/2, 0, 0); L_ = []
    for i in range(30):
        for j in range(7): a = (i+.5*(j % 2))*2*math.pi/30; L_.append(kugel(.0055, (.2315*math.cos(a), .13+j*.05, .2315*math.sin(a)), du, sub=1))
    for r_, n_ in ((.05, 8), (.085, 14), (.12, 20)): L_ += [kugel(.006, (r_*math.cos(a), .461, r_*math.sin(a)), du, sub=1) for a in np.linspace(0, 2*math.pi, n_, endpoint=False)]
    T.append(zusammen(L_, 'loecher')); T += [box((.03, .33, .05), (.21*math.cos(a), .29, .21*math.sin(a)), st_, .012) for a in (.5, 2.6, 4.7)]
    for i, a in enumerate((.5, 2.6, 4.7)): T[2+i].rotation_euler.y = -a+math.pi/2
    F = [('#c8262c', .078), ('#f0ede4', .066), ('#2d63b4', .070), ('#f0b429', .060), ('#c8262c', .066), ('#efe9dc', .074), ('#2f8f83', .066), ('#f4f1ea', .062), ('#345fa8', .064), ('#df6a35', .062)]
    for i, (c, r) in enumerate(F): a = i*2*math.pi/len(F)+.15*math.sin(i*5); T.append(knuell(r, stoff('w_'+c, c, .6), i+1, (.150*math.cos(a), .18+.05*math.sin(i*2.4), .150*math.sin(a)), (1.05, 1.5, .85), sub=4)); T[-1].rotation_euler.y = -a
    tg = gruppe(T, name='trommelgruppe'); tg.location = (0, 0, MZ); w0 = [0.]
    for f in range(1, t.N+4): w0.append(w0[-1]+math.radians(dreh_v)*hoch(f))
    bahn_key(tg, 'rotation_euler', lambda f: (0, w0[max(0, f)], 0), t.N); A.append(tg)
    l = punkt('trommellicht', (0, .11, MZ+.13), 1.9*licht, (1, .70, .36), .02); l2 = punkt('trommellicht2', (0, .33, MZ), .16*licht, (1, .5, .25), .05); A += [l, l2]
    g = gruppe(A, name='maschine'); rng = np.random.default_rng(3); ph = rng.uniform(0, 6.28, 6)
    def lage(f): s = f/FPS; k_ = ruettel*hoch(f); return (k_*(.0065*math.sin(2*math.pi*5.3*s+ph[0])+.003*math.sin(2*math.pi*8.7*s+ph[1])), k_*.003*math.sin(2*math.pi*6.1*s+ph[2]), k_*.0045*abs(math.sin(2*math.pi*5.3*s+ph[3])))
    def kipp(f): s = f/FPS; k_ = ruettel*hoch(f); return rad(k_*.45*math.sin(2*math.pi*6.1*s+ph[4]), k_*(1.15*math.sin(2*math.pi*5.3*s+ph[0]+.5)+.5*math.sin(2*math.pi*2.3*s)), k_*.55*math.sin(2*math.pi*4.1*s+ph[5]))
    bahn_key(g, 'location', lage, t.N); bahn_key(g, 'rotation_euler', kipp, t.N); return g
def raum(t, tuer=False, flackern=1.):
    """laundry room at night"""
    import bpy; rng = random.Random(4); wa = kacheln('wandkachel', '#8fb9b6', '#7fadab', '#d9ddd6', .10, .10); wo = mat('putz', '#c9bfa8', .9, relief=.35, korn=14, fleck=.45, fleck_farbe='#a99c84'); bo = kacheln('boden', '#6d5a4d', '#7d6656', '#3c3631', .20, .20, 'xy', .16, .5); hz = M('holz'); ro = mat('kupferrohr', '#c47a4c', .32, metall=1., relief=.1, korn=25, fleck=.3); wr = mat('weissrohr', '#dcdcd4', .45, relief=.05, korn=20)
    box((3.4, 3.6, .1), (0, -1., -.05), bo, 0); box((3.4, .1, 1.5), (0, .71, .75), wa, 0); box((3.4, .1, 1.2), (0, .72, 2.1), wo, 0); box((3.4, .022, .028), (0, .655, 1.51), mat('borte', '#2f6f72', .25, lack=.6), .008); box((3.4, 3.6, .1), (0, -1., 2.65), wo, 0)
    for s in (-1, 1): box((.1, 3.6, 1.5), (s*1.60, -1., .75), kacheln('wandkachel_s', '#8fb9b6', '#7fadab', '#d9ddd6', .10, .10, 'yz'), 0); box((.1, 3.6, 1.2), (s*1.61, -1., 2.1), wo, 0)
    # worn tiles: replaced ones in a slightly different green, hair cracks, chipped corners with pale clay
    for i, (a_, b_) in enumerate(((-6, 11), (4, 13), (-3, 14), (6, 9), (-8, 8), (1, 12))): box((.0955, .006, .0955), ((a_+.5)*.10, .6585, (b_+.5)*.10), gebraucht(mat('ersatz%d' % (i % 3), ('#9cc0b4', '#86b3b8', '#a3bfb0')[i % 3], .22, lack=.4), '#8a7f68', .5), .002)
    dk = mat('riss', '#4a4a42', .9); ton = mat('scherbe', '#c9b79a', .95, relief=.6, korn=300)
    for i, P in enumerate((((-.47, .6595, 1.20), (-.43, .6595, 1.25), (-.412, .6595, 1.30)), ((-.60, .6595, .70), (-.55, .6595, .66), (-.50, .6595, .60)), ((.61, .6595, 1.30), (.65, .6595, 1.36), (.70, .6595, 1.38)))): riss(P, dk, seed=i)
    for i, (x, z, g_) in enumerate(((-.40, 1.20, .011), (.30, 1.20, .008), (.20, .90, .009), (-.50, 1.00, .012), (.10, 1.40, .007), (.60, 1.10, .010))): macke((x+.006, .6595, z-.006), g_, ton, 40+i)
    # pipes, valve, sockets
    schlauch([(-.62, .60, 2.6), (-.62, .60, 1.18), (-.60, .60, 1.12), (-.42, .60, 1.10), (1.55, .60, 1.10)], .013, ro); schlauch([(-.70, .60, 2.6), (-.70, .60, .1)], .026, wr); [zyl(.019, .03, (x, .60, 1.10), ro, 'x', n=24) for x in (-.2, .55)]; [box((.02, .06, .05), (x, .63, 1.10), M('stahl_matt'), .005) for x in (-.3, .8)]
    schlauch([(.44, .59, 1.10), (.44, .58, 1.02), (.42, .55, .97), (.36, .53, .80), (.30, .60, .66)], .012, mat('schlauchgrau', '#8a9196', .5, relief=.2, korn=90)); v = [zyl(.012, .05, (.44, .57, 1.10), M('messing'), 'y', n=24)]; rd = mat('ventilrot', '#c9261e', .35, lack=.5); schlauch([(.44+.030*math.cos(a), .535, 1.10+.030*math.sin(a)) for a in np.linspace(0, 6.28, 10, endpoint=False)], .006, rd, zyklisch=True); [box((.056, .006, .008), (.44, .535, 1.10), rd, .002), box((.008, .006, .056), (.44, .535, 1.10), rd, .002)]
    # shelf with bottles, tins and folded towels
    for z in (1.30, 1.72): box((.98, .24, .026), (-1.05, .54, z), hz, .004); [box((.02, .20, .10), (-1.05+s*.40, .56, z-.06), M('stahl_matt'), .003) for s in (-1, 1)]
    for z in (1.62,): box((.72, .22, .026), (1.12, .55, z), hz, .004); [box((.02, .18, .09), (1.12+s*.28, .56, z-.055), M('stahl_matt'), .003) for s in (-1, 1)]
    def flasche(x, z, c, h=.22, r=.042, d='#f2f2ee'): dreh([(0, 0), (r*.94, 0), (r, .012), (r, h*.62), (r*.86, h*.74), (r*.42, h*.84), (r*.40, h*.88), (0, h*.88)], mat('fl'+c, c, .3, lack=.5), 48, 'flasche', (x, .53+rng.uniform(-.03, .03), z)); y = bpy.context.scene.collection.objects[-1].location.y; zyl(r*.46, h*.14, (x, y, z+h*.93), mat('deckel'+d, d, .4), n=32); dreh([(r*1.005, h*.18), (r*1.012, h*.18), (r*1.012, h*.52), (r*1.005, h*.52)], mat('etikett'+d, d, .6), 48, 'etikett', (x, y, z))
    for x, z, c, h in ((-1.42, 1.313, '#2a78c2', .25), (-1.30, 1.313, '#e6a21c', .21), (-1.19, 1.313, '#c23a3a', .23), (-.68, 1.313, '#3f9a62', .20), (.86, 1.633, '#7a4fa0', .22), (.98, 1.633, '#e7e2d2', .25), (1.36, 1.633, '#d9622b', .20)): flasche(x, z, c, h)
    for i, c in enumerate(('#d8cdb8', '#7fa7b8', '#c7775a', '#e8e2d4')): box((.27, .20, .040), (-.93, .53, 1.335+i*.042), stoff('tuch'+c, c), .016)
    for i, c in enumerate(('#e8e2d4', '#8aa283', '#d8cdb8')): box((.29, .20, .046), (-1.20, .53, 1.758+i*.048), stoff('tuch'+c, c), .018)
    zyl(.075, .15, (-.80, .53, 1.810), mat('dose', '#b7bec3', .3, metall=.9, relief=.05), n=48)
    # left: laundry basket on the floor, right: wash basin table leg, broom, bucket
    K = korb('#d7b98a', 5); K.location = (-.86, .22, .0); K.rotation_euler.z = .2
    dreh([(0, 0), (.115, 0), (.145, .24), (.150, .245), (.150, .255), (.140, .255), (.110, .012), (0, .012)], mat('eimer', '#d8452f', .35, lack=.3), 64, 'eimer', (1.28, .24, 0)); schlauch([(1.28-.145, .24, .235), (1.28-.10, .13, .13), (1.28, .09, .09), (1.38, .13, .13), (1.425, .24, .235)], .004, M('stahl')); o = zyl(.012, 1.35, (1.42, .52, .70), hz, n=24); o.rotation_euler = rad(-7, 6, 0); box((.30, .05, .05), (1.34, .44, .045), hz, .01); box((.29, .045, .05), (1.34, .44, .02), mat('borsten', '#c9a14a', .9, relief=1., korn=220), .008)
    # line with clothes, swings a little
    schlauch([(-1.56, .30, 2.12), (0, .30, 2.06), (1.56, .30, 2.12)], .003, mat('leine', '#e9e6dc', .8)); zl = lambda x: 2.06+.06*(x/1.56)**2
    for i, (x, w, h, c) in enumerate(((-.42, .10, .23, '#d6493d'), (-.27, .10, .23, '#d6493d'), (.02, .34, .42, '#e9e4d6'), (.44, .09, .21, '#2f6fae'), (.57, .09, .21, '#2f6fae'))):
        z = zl(x); fn = (lambda u, v, w=w, h=h, i=i: ((u-.5)*w*(1+.08*math.sin(v*5)), .012*math.sin(u*9+i)*(.2+v)+.006*math.sin(u*21+v*4), -v*h)); o = flaeche(fn, 30, 30, stoff('leine'+c, c)); q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = .004; o.location = (x, .30, z); bahn_key(o, 'rotation_euler', lambda f, i=i: (.05*math.sin(f/FPS*2.6+i*.7), 0, .04*math.sin(f/FPS*1.7+i)), t.N, 3)
        for s in (-1, 1): box((.010, .016, .055), (x+s*w*.36, .30, z), mat('klammer', '#d9b06c', .6), .002)
    # small cellar window with blue night
    box((.62, .06, .40), (-.02, .665, 2.36), mat('fensterrahmen', '#e8e6de', .5, relief=.05), .01); [box((.25, .01, .31), (-.02+s*.142, .634, 2.36), mat('nachtglas', '#2d568f', .1, lack=1., leucht=.55), .003) for s in (-1, 1)]
    # lamp: enamel shade
    dreh([(.03, .10), (.045, .10), (.06, .07), (.19, .0), (.194, .0), (.196, .004), (.064, .078), (.048, .108), (.03, .11)], mat('emaille', '#2b6a62', .25, lack=.8), 72, 'schirm', (0, -.75, 2.18)); kugel(.05, (0, -.75, 2.19), mat('birne', '#ffe2a8', leucht=9.), sub=4); schlauch([(0, -.75, 2.62), (0, -.75, 2.27)], .005, M('gummi'))
    welt('#2a3a5c', .30); f_ = lambda f: 1+flackern*(.09*math.sin(f/FPS*7.3)+.07*math.sin(f/FPS*12.1+1)+.05*math.sin(f/FPS*3.1+2))
    from common import area; a = flaechenlicht('lampe', (0, -.80, 2.12), (0, -.40, .5), .30, 62, (1, .80, .54)); b = flaechenlicht('mond', (-1.1, -1.7, 2.3), (0, .1, .5), .9, 13, (.50, .68, 1.)); e0 = a.data.energy
    for f in range(0, t.N+2, 2): a.data.energy = e0*f_(f); a.data.keyframe_insert('energy', frame=f)
    if tuer:
        y = -2.55; [box((g, .12, 2.6), (x, y, 1.3), wo, 0) for g, x in ((1.02, -1.09), (1.02, 1.09))]; box((1.2, .12, .55), (0, y, 2.33), wo, 0); [box((.09, .16, 2.10), (s*.545, y+.01, 1.05), mat('zarge', '#e9e2d2', .45, lack=.2, relief=.05, korn=20), .008) for s in (-1, 1)]; box((1.18, .16, .09), (0, y+.01, 2.09), mat('zarge'), .008)
        dl = box((.98, .042, 2.03), (0, 0, 0), mat('tuerblatt', '#3f6f6a', .75, relief=.05, korn=15), .004); dl.location = (.50+.17, y-.47, 1.02); dl.rotation_euler.z = math.radians(-72); dl.location = (.36, y-.55, 1.02)
        box((3., .1, 2.7), (0, y-1.75, 1.35), mat('flurwand', '#d39a62', .9, relief=.1, korn=15), 0); box((3., 1.8, .1), (0, y-.9, -.05), M('holz'), 0); flaechenlicht('flur', (-.25, y-.95, 2.35), (0, y-.8, .8), .5, 55, (1, .74, .44)); box((.36, .02, .46), (-.22, y-1.69, 1.62), M('holz'), .006); box((.30, .012, .40), (-.22, y-1.702+.02, 1.62), mat('bildflaeche', '#e8d9b8', .8, fleck=.9, fleck_farbe='#c0563c', korn=30), 0)
def korb(farbe='#e4e0d4', seed=1, gr=(.44, .32, .22), leer=False):
    """plastic laundry basket, slotted sides, origin in the middle of the floor; laundry inside"""
    x, y, z = gr; m = mat('korb'+farbe, farbe, .4, lack=.15, relief=.05, korn=80); d = .004; B = [box((x-.01, y-.01, d), (0, 0, d/2), m, .0015)]
    for s in (-1, 1): B += [box((x, .012, .030), (0, s*(y/2-.006), z-.015), m, .004), box((.012, y, .030), (s*(x/2-.006), 0, z-.015), m, .004), box((x-.002, d, .055), (0, s*(y/2-d), .0275), m, .0015), box((d, y-.002, .055), (s*(x/2-d), 0, .0275), m, .0015), box((x-.002, d, .022), (0, s*(y/2-d), .125), m, .0015), box((d, y-.002, .022), (s*(x/2-d), 0, .125), m, .0015)]
    for s in (-1, 1): B += [box((.012, d*.6, z-.03), (q, s*(y/2-d-.003), (z-.03)/2), m, .0015) for q in np.linspace(-x/2+.010, x/2-.010, 13)]+[box((d*.6, .012, z-.03), (s*(x/2-d-.003), q, (z-.03)/2), m, .0015) for q in np.linspace(-y/2+.010, y/2-.010, 9)]
    k = zusammen(B, 'korb'); C = ['#f0ede4', '#c8262c', '#2d63b4', '#f0b429', '#efe9dc', '#2f8f83']; rng = random.Random(seed); W = []
    if not leer:
        for i in range(8): W.append(knuell(.088, stoff('t_'+C[(i+seed) % 6], C[(i+seed) % 6]), i+seed*7, (((i % 4)-1.5)*x*.205, ((i//4)-.5)*y*.40, z*.62+rng.uniform(-.01, .035)), (.95, .88, .8), sub=4)); W[-1].rotation_euler = (rng.uniform(0, 6), rng.uniform(0, 6), 0)
        W.append(box((x*.9, y*.9, z*.5), (0, 0, z*.27), stoff('t_#f0ede4', '#f0ede4'), .02))
        for q in W: q.parent = k
    return k
# ================================================================= people
import motion as Mo
Mo.GRIFF_NEU = True
def lena(t, ort, dreh_, seed=2, amount=1.): from actors import eyes; h = mensch('lena', 'drinnen', loc=ort, dreh=dreh_); Mo.idle(h, 0, t.N+2, seed=seed, amount=amount); return h, V(eyes(h))
def lena_korb(t, seed):
    raum(t, True); h, e = lena(t, (0., -2.28), 180, seed); k = korb(); k['prop'] = 'paket'; return h, e, k
# ================================================================= shots
def kam(t, wege, lens=35, roll=None, hand=.5, fstop=None, scharf=None):
    """camera baked frame by frame; wege = [(frame, position, target)], roll(f) in degrees (camera leans like a head)"""
    import bpy; from mathutils import Quaternion; d = bpy.data.cameras.new('cam'); c = bpy.data.objects.new('cam', d); bpy.context.scene.collection.objects.link(c); d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.lens = lens; d.clip_start = .01; d.clip_end = 300; c.rotation_mode = 'QUATERNION'; W_ = [(f, V(a), V(b)) for f, a, b in wege]; L0 = (W_[0][1]-W_[0][2]).length; l = None
    for f in range(0, t.N+2):
        i = max(0, min(len(W_)-2, sum(f >= w[0] for w in W_)-1)); u = st(W_[i][0], W_[i+1][0], f); p = W_[i][1].lerp(W_[i+1][1], u); z = W_[i][2].lerp(W_[i+1][2], u); s = f/FPS; z = z+V(math.sin(s*2.1+1), 0, math.sin(s*1.7))*L0*.003*hand; q = (z-p).to_track_quat('-Z', 'Y')
        if roll: q = q @ Quaternion((0, 0, 1), math.radians(roll(f)))
        if l is not None and q.dot(l) < 0: q = -q
        l = q; c.location = p; c.rotation_quaternion = q; c.keyframe_insert('location', frame=f); c.keyframe_insert('rotation_quaternion', frame=f)
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_object = gruppe([], scharf or wege[-1][2], 'scharf')
    bpy.context.scene.camera = c; return c
def stehbild(name, fn, von, nach, lens, gr=(480, 560)):
    """still picture for the cards of the experiment"""
    import bpy; p = f'{ZW}/{name}.png'
    if not os.path.exists(p): kern.reset(); t = type('T', (), dict(N=4))(); z = fn(t); von, nach = (von(z), nach(z)) if callable(von) else (von, nach); kam(t, [(1, von, nach), (4, von, nach)], lens, hand=0); kern.einstellen(1, 24); r = bpy.context.scene.render; r.resolution_x, r.resolution_y = gr; r.filepath = p; bpy.context.scene.frame_set(2); bpy.ops.render.render(write_still=True); bpy.app.handlers.frame_change_pre.clear(); kern.reset()
    return p
def karte(bild_, gr, loc, dreh_=0.):
    import bpy; m, nt, p, N, L = _neu('karte'+os.path.basename(bild_)); tx = N('ShaderNodeTexImage'); tx.image = bpy.data.images.load(bild_); uv = N('ShaderNodeUVMap'); L(uv.outputs[0], tx.inputs[0]); L(tx.outputs[0], p.inputs['Base Color']); L(tx.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .35; p.inputs['Roughness'].default_value = .4
    x, z = gr; b = box((x+.10, .03, z+.10), (0, 0, 0), mat('kartenrand', '#fbfaf5', .5), .012); q = kern._mesh('foto', [(-x/2, -.018, -z/2), (x/2, -.018, -z/2), (x/2, -.018, z/2), (-x/2, -.018, z/2)], [(0, 1, 2, 3)], m, False); u = q.data.uv_layers.new(name='uv')
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u.data[i].uv = c
    g = gruppe([b, q], name='karte'); g.location = loc; g.rotation_euler.z = dreh_; return g
# ================================================================= shots in the laundry room
def s1(t):
    raum(t); maschine(t); s = t.wort('schreit'); kamera([(1, (.05, -1.42, .74), (0, 0, .475)), (s-4, (.03, -1.32, .71), (0, 0, .47)), (s+9, (0, -1.0, .62), (0, 0, .465)), (t.N, (0, -.93, .60), (0, 0, .46))], 34)
def s2(t):
    h, e, k = lena_korb(t, 3)
    with Mo.batch(h): Mo.attach(h, k, 'R', 'klein'); Mo.emotion(h, 'neutral', 0); Mo.emotion(h, 'besorgt', 4, blend=8); Mo.look(h, (0, -.2, .9), 0)
    gesichtslicht(e+V(0, 0, 0), .001); flaechenlicht('gesicht', (.7, -1.0, 1.75), e, .6, 9, (1, .86, .66)); kamera([(1, (.10, -.98, 1.42), (0, e.y, e.z-.27)), (t.N, (.08, -1.12, 1.43), (0, e.y, e.z-.22))], 36)
def s2b(t): raum(t); maschine(t); kam(t, [(1, (0, -1.50, .92), (0, 0, .46)), (t.N, (0, -1.18, .84), (0, 0, .47))], 34, lambda f: -13*st(6, 24, f))
def s2c(t):
    h, e, k = lena_korb(t, 3); s = t.wort('siehst')
    with Mo.batch(h): Mo.set_pose(h, 'steht', 0, head=(2, 0, -2)); Mo.attach(h, k, 'R', 'klein'); Mo.set_pose(h, 'steht', s-3, blend=14, head=(0, 4, 17), neck=(0, 2, 7)); Mo.emotion(h, 'besorgt', 0); Mo.emotion(h, 'misstrauisch', s-3, blend=9); Mo.emotion(h, 'aengstlich', t.wort('trotzdem')+2, blend=7); Mo.look(h, (0, -.2, .9), 0)
    flaechenlicht('gesicht', (.7, -1.0, 1.75), e, .6, 9, (1, .86, .66)); kamera([(1, (.05, -1.30, 1.46), (0, e.y, e.z-.10)), (t.N, (.03, -1.50, 1.47), (0, e.y, e.z-.07))], 46)
# ================================================================= the search party in the brain (1 unit = 10 cm)
def hf():
    import importlib.util; sp = importlib.util.spec_from_file_location('hf_film', kern.HIER+'/hirnfrost/film.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
CX, CZ, RX, RZ = 1.235, .515, .225, .175                                       # cave in the cut face, low at the back (fusiform gyrus)
def hoehle_auf(o):
    """opens the cut face of the brain where the cave is"""
    import bmesh; b = bmesh.new(); b.from_mesh(o.data); weg = [f for f in b.faces if ((c := f.calc_center_median()).x*.1-CX)**2/RX**2+(c.z*.1-CZ)**2/RZ**2 < 1 and c.y < 2.6]; bmesh.ops.delete(b, geom=weg, context='FACES'); b.to_mesh(o.data); b.free()
def strahlmat(farbe='#fff0b0', k=2.2):
    n = 'strahl'+farbe
    if n in kern._M: return kern._M[n]
    m, nt, p, N, L = _neu(n); out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); tc = N('ShaderNodeTexCoord'); s = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], s.inputs[0]); a = N('ShaderNodeMath'); a.operation = 'SUBTRACT'; a.inputs[0].default_value = 1; L(s.outputs['Z'], a.inputs[1]); a2 = N('ShaderNodeMath'); a2.operation = 'POWER'; a2.inputs[1].default_value = 1.6; L(a.outputs[0], a2.inputs[0]); w = N('ShaderNodeLayerWeight'); w.inputs[0].default_value = .5; f = N('ShaderNodeMath'); f.operation = 'SUBTRACT'; f.inputs[0].default_value = 1; L(w.outputs['Facing'], f.inputs[1]); f2 = N('ShaderNodeMath'); f2.operation = 'POWER'; f2.inputs[1].default_value = 1.5; L(f.outputs[0], f2.inputs[0]); q = N('ShaderNodeMath'); q.operation = 'MULTIPLY'; L(a2.outputs[0], q.inputs[0]); L(f2.outputs[0], q.inputs[1]); q2 = N('ShaderNodeMath'); q2.operation = 'MULTIPLY'; q2.inputs[1].default_value = .30; L(q.outputs[0], q2.inputs[0])
    e = N('ShaderNodeEmission'); e.inputs[0].default_value = (*rgb(farbe), 1); e.inputs[1].default_value = k; tr = N('ShaderNodeBsdfTransparent'); x = N('ShaderNodeMixShader'); L(q2.outputs[0], x.inputs[0]); L(tr.outputs[0], x.inputs[1]); L(e.outputs[0], x.inputs[2]); L(x.outputs[0], out.inputs[0]); kern._M[n] = m; return m
def sucher(loc, farbe, i, blick, an, N, hopp=0., laenge=.135, h=1.):
    """tiny friendly searcher (6 mm) with a torch; blick(f) = (turn, height) of the torch in degrees, an(f) = 0..1"""
    kl = mat('sk'+farbe, farbe, .5, lack=.3); ha = mat('s_haut', '#f0c39c', .5); hu = mat('s_helm', '#ffd43a', .3, lack=.6); dk = mat('s_dunkel', '#20242a', .3)
    K = [dreh([(0, 0), (.0125, 0), (.0145, .003), (.0135, .020), (.0095, .032), (.004, .035), (0, .035)], kl, 32, 'leib'), kugel(.0125, (0, 0, .045), ha, sub=3), dreh([(.0165, .047), (.0168, .0485), (.0138, .050), (.0118, .0575), (.006, .0615), (0, .0625)], hu, 32, 'helm', zu=False)]+[kugel(.0020, (s*.0048, -.0115, .0465), dk, sub=2) for s in (-1, 1)]+[kugel(.004, (s*.006, -.003, .001), dk, (1, 1.4, .7), 2) for s in (-1, 1)]
    T = [schlauch([(-.012, 0, .026), (-.010, -.012, .024), (-.002, -.020, .026)], .0030, kl), schlauch([(.012, 0, .026), (.010, -.012, .024), (.002, -.020, .026)], .0030, kl)]
    la = [dreh([(0, -.008), (.0032, -.008), (.0032, .005), (.0058, .010), (.0058, .013), (0, .013)], dk, 20, 'lampe'), dreh([(0, .0131), (.0050, .0131), (0, .0135)], mat('s_licht', '#fff3c0', leucht=9.), 20, 'linse'), dreh([(.0050, .0136), (.030, laenge)], strahlmat(), 40, 'strahl', zu=False)]; la[2].modifiers.clear(); la[2].visible_shadow = False
    tg = gruppe(la, (0, 0, 0), 'fackel'); tg.location = (0, -.024, .028); key_ = la[2]
    bahn_key(key_, 'scale', lambda f: (max(.001, an(f)),)*2+(max(.001, an(f)),), N); g = gruppe(K+T+[tg], name='sucher'); g.location = loc; g.scale = (h,)*3
    bahn_key(g, 'rotation_euler', lambda f: (0, 0, math.radians(blick(f)[0])), N); bahn_key(tg, 'rotation_euler', lambda f: (math.radians(90-blick(f)[1]), 0, 0), N)
    if hopp: bahn_key(g, 'location', lambda f: (loc[0], loc[1], loc[2]+hopp*abs(math.sin(f/FPS*2*math.pi*1.45+i*1.3))), N)
    return g
def suchtrupp(t, an, wild=1., hopp=0., ziel=None, figuren=True):
    """cave with watch tower, searchers and a note 'two dots and a stroke' on the wall. an(f) = lamps, ziel(f) 0..1 = all look at the note"""
    ziel = ziel or (lambda f: 0.); hw = mat('hoehlenwand', '#d98d86', .45, sss=.1, sss_r=.02, lack=.25, relief=.5, korn=26, fleck=.35, fleck_farbe='#b9565c'); G = []
    G.append(flaeche(lambda u, v: (CX+RX*1.0*math.cos(2*math.pi*u)*(math.cos(v*1.5)**.5 if v < 1 else .26), .20*math.sin(v*1.5)-.002, CZ+RZ*math.sin(2*math.pi*u)*(math.cos(v*1.5)**.5 if v < 1 else .26)), 96, 24, hw, 'hoehle', True)); G.append(box((.2, .01, .2), (CX, .197, CZ), hw, 0)); rim = mat('hoehlenrand', '#eeb3aa', .35, lack=.45, relief=.2, korn=16)
    G.append(schlauch([(CX+(RX+.004)*math.cos(a)*(1+.02*math.sin(5*a)), -.004, CZ+(RZ+.004)*math.sin(a)*(1+.03*math.sin(3*a+1))) for a in np.linspace(0, 2*math.pi, 28, endpoint=False)], .013, rim, zyklisch=True)); z0 = CZ-.125
    b_ = flaeche(lambda u, v: (CX+(u-.5)*.40, -.004+v*.19, z0+.004*math.sin(u*19)+.003*math.sin(v*11+u*7)), 40, 20, hw, 'hoehlenboden'); q = b_.modifiers.new('d', 'SOLIDIFY'); q.thickness = .05; q.offset = -1; G.append(b_)
    hz = mat('turmholz', '#b87c45', .6, relief=.3, korn=90, fleck=.4); tx, ty = CX+.085, .085; h = .125                # watch tower
    for sx in (-1, 1):
        for sy in (-1, 1): G.append(schlauch([(tx+sx*.034, ty+sy*.028, z0), (tx+sx*.024, ty+sy*.020, z0+h)], .0030, hz)); G.append(box((.0045, .0045, .052), (tx+sx*.030, ty+sy*.026, z0+h+.030), hz, .001))
        G += [schlauch([(tx-.033, ty+sx*.026, z0+.014), (tx+.026, ty+sx*.021, z0+h-.012)], .0018, hz), schlauch([(tx+.033, ty+sx*.026, z0+.014), (tx-.026, ty+sx*.021, z0+h-.012)], .0018, hz)]
    G += [box((.076, .066, .006), (tx, ty, z0+h), hz, .001)]+[box((.066, .003, .004), (tx, ty-.028, z0+h+z), hz, .0008) for z in (.014, .026)]+[schlauch([(tx-.052+s*.007, ty-.040, z0), (tx-.030+s*.007, ty-.034, z0+h+.012)], .0016, hz) for s in (-1, 1)]+[schlauch([(tx-.052+.022*u-.007, ty-.040+.006*u, z0+(h+.012)*u), (tx-.052+.022*u+.007, ty-.040+.006*u, z0+(h+.012)*u)], .0013, hz) for u in np.linspace(.1, .9, 9)]
    d_ = dreh([(.060, 0), (.061, .003), (.004, .034), (0, .035)], mat('turmdach', '#c8372e', .45, lack=.3), 4, 'dach', (tx, ty, z0+h+.056), zu=False); d_.rotation_euler.z = math.pi/4; G.append(d_)
    nz = (CX-.062, .165, CZ+.045); G.append(box((.082, .003, .082), nz, mat('zettel', '#ffe27a', .7, leucht=.12), .001)); dk = mat('tinte', '#15161a', .95); G += [zyl(.0075, .003, (nz[0]+s*.019, nz[1]-.003, nz[2]+.013), dk, 'y', n=32) for s in (-1, 1)]+[box((.042, .003, .0065), (nz[0], nz[1]-.003, nz[2]-.018), dk, .001), kugel(.005, (nz[0], nz[1]-.004, nz[2]+.036), M('plastik_rot'), sub=3)]
    if figuren:
        for i, (x, y, z, c, h_) in enumerate(((CX-.150, .045, z0, '#2f73c9', 1.15), (CX-.085, .020, z0, '#d8433a', 1.25), (CX-.020, .055, z0, '#3a9d5d', 1.1), (CX+.030, .012, z0, '#8a57b8', 1.15), (CX+.150, .030, z0, '#e07b26', 1.1), (tx, ty, z0+.128, '#2f73c9', 1.05))):
            g_ = (math.degrees(math.atan2(nz[0]-x, -(nz[1]-y))) % 360); g_ = g_-360 if g_ > 180 else g_; e_ = math.degrees(math.atan2(nz[2]-z-.03, math.hypot(nz[0]-x, nz[1]-y)))
            def blick(f, i=i, g_=g_, e_=e_): s = f/FPS*wild; w = ziel(f); a = (-35+14*i)*.8+38*math.sin(s*2.3+i*1.9)+12*math.sin(s*5.1+i); b = 16+15*math.sin(s*1.9+i*2.3); return a*(1-w)+g_*w, b*(1-w)+e_*w
            G.append(sucher((x, y, z), c, i, blick, lambda f, i=i: an(f-i*2.2), t.N, hopp, h=h_))
    G.append(punkt('hoehlenlicht', (CX, .03, CZ+.11), .055, (1, .72, .42), .03)); return G
def hirnkopf(k=1.): H = hf(); K_ = H.kopfschnitt(); hoehle_auf(K_['grosshirn']); return H, K_
def s3(t):
    studio(s=1.7, mitte=(.65, 0, 0), key=.8, fuell=.6); hirnkopf(); su, ge = t.wort('Suchtrupp'), t.wort('Gesichter'); suchtrupp(t, lambda f: st(su-1, su+4, f), 1.1, ziel=lambda f: st(ge-3, ge+5, f))
    kamera([(1, (.40, -5.5, .55), (.66, 0, .10)), (su-14, (1.0, -2.2, .56), (1.10, 0, .43)), (su+4, (1.18, -.98, .53), (CX, 0, CZ-.045)), (t.N, (1.215, -.80, .52), (CX-.005, 0, CZ-.035))], 48)
def s7(t):
    studio(s=1.7, mitte=(.65, 0, 0), key=.8, fuell=.6); hirnkopf(); suchtrupp(t, lambda f: 1., 3.4, .016)
    kamera([(1, (1.30, -.98, .56), (CX+.01, 0, CZ-.04)), (t.N, (1.17, -.74, .52), (CX, 0, CZ-.035))], 48)
# ================================================================= two dots and a stroke (1 unit = 10 cm)
def holzplatte():
    """oiled oak boards seen from above"""
    m, nt, p, N, L = _neu('eichentisch'); g = N('ShaderNodeNewGeometry'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, 9, 1); L(g.outputs['Position'], mp.inputs[0]); o = N('ShaderNodeObjectInfo'); ad = N('ShaderNodeVectorMath'); L(mp.outputs[0], ad.inputs[0]); sc = N('ShaderNodeMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = 40; L(o.outputs['Random'], sc.inputs[0]); L(sc.outputs[0], ad.inputs[1]); z = N('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 1.2; z.inputs['Detail'].default_value = 8; z.inputs['Distortion'].default_value = .7; L(ad.outputs[0], z.inputs['Vector']); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .32; e[0].color = (*rgb('#a06a35'), 1); e[1].position = .68; e[1].color = (*rgb('#dda864'), 1); L(z.outputs[0], r.inputs[0]); h = N('ShaderNodeHueSaturation'); v = N('ShaderNodeMapRange'); v.inputs['To Min'].default_value = .82; v.inputs['To Max'].default_value = 1.12; L(o.outputs['Random'], v.inputs[0]); L(v.outputs[0], h.inputs['Value']); L(r.outputs[0], h.inputs['Color']); L(h.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .42; b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .3; b.inputs['Distance'].default_value = .012; L(z.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    for i in range(-5, 6): box((9, .985, .2), (0, i*1.0+.18, -.1), m, .012)
def knopf(farbe, r=.17):
    """four-hole coat button"""
    m = mat('kn'+farbe, farbe, .22, lack=.8, relief=.08, korn=10, fleck=.25); k = dreh([(0, 0), (r*.90, 0), (r, .012), (r*1.0, .032), (r*.94, .046), (r*.84, .046), (r*.74, .034), (0, .030)], m, 96, 'knopf'); W_ = [zyl(r*.115, .2, (sx*r*.24, sy*r*.24, .02), m, n=24) for sx in (-1, 1) for sy in (-1, 1)]; bohren(k, *W_); dk = zyl(r*.5, .003, (0, 0, .0025), mat('kn_dunkel', '#2a1a10', .8), n=32); return gruppe([k, dk]+W_, name='knopf')
def s4(t):
    holzplatte(); G = 98.1; ni = t.wort('nicht'); sr = t.wort('Strich'); rng = random.Random(2)
    for s, c, fl, x in ((-1, '#b3242a', 3, -.37), (1, '#1f5c9c', t.wort('Punkte')+1, .37)):
        k = knopf(c); h0 = 1.5; T = []; tt = fl/FPS; v = math.sqrt(2*G*h0)*.42
        while v > .55: T.append((tt, v)); tt += 2*v/G; v *= .42
        def lage(f, x=x, s=s, fl=fl, T=T, ende=tt):
            z = f/FPS; w = z-fl/FPS
            if w < 0: return (x+s*.10*w*8, .40, max(0, h0-.5*G*(max(0, w+math.sqrt(2*h0/G)))**2) if w+math.sqrt(2*h0/G) > 0 else h0+3)
            hh = 0.
            for a, v_ in T:
                if a <= z < a+2*v_/G: hh = v_*(z-a)-.5*G*(z-a)**2
            u = min(1, w/(ende-fl/FPS+.12)); return (x+s*.09*(u*(2-u)-1)*1., .40+.03*(u-1), hh)
        def dre(f, fl=fl, s=s, ende=tt):
            w = f/FPS-fl/FPS
            if w < 0: return (.5+w*9, s*.35+w*5, w*7)
            a = .34*math.exp(-w*9)*(1 if w > .015 else .4); return (a*math.cos(w*46), a*math.sin(w*46), .9*(1-math.exp(-w*7)))
        bahn_key(k, 'location', lambda f, lage=lage, dre=dre: (lambda p, d: (p[0], p[1], p[2]+.17*math.sin(min(1.2, math.hypot(d[0], d[1])))))(lage(f), dre(f)), t.N); bahn_key(k, 'rotation_euler', dre, t.N)
    r = .052; lack = mat('stiftlack', '#f0b41e', .28, lack=.7, relief=.03, korn=20); ro = mat('stiftholz', '#e2b982', .7, relief=.2, korn=40); P = [dreh([(0, -.56), (r, -.56), (r, .44), (0, .44)], lack, 6, 'stift'), dreh([(r*.97, .439), (.016, .60), (0, .60)], ro, 32, 'spitze'), dreh([(.0165, .598), (0, .655)], mat('mine', '#2b2b30', .4), 24, 'mine'), dreh([(r*1.03, -.66), (r*1.03, -.55), (r*.9, -.545)], M('messing'), 32, 'huelse', zu=False), dreh([(0, -.74), (r*.8, -.74), (r*.95, -.72), (r*.95, -.64), (0, -.64)], mat('gummiende', '#d96a6a', .8), 32, 'radierer')]
    for q in P: q.modifiers.clear() if q.name.startswith('stift.') else None; q.rotation_euler = (0, math.pi/2, 0)
    P[3].modifiers.new('d', 'SOLIDIFY').thickness = .004; g = gruppe(P, name='stift'); g.scale = (.74, 1, 1); g0 = gruppe([g], name='stiftweg'); fe = sr+7; f0 = 9; y0, y1 = -2.3, -.34
    def yy(f): u = min(1, max(0, (f-f0)/(fe-f0))); return y0+(y1-y0)*(1-(1-u)**2)                       # friction: constant slowing down
    bahn_key(g, 'rotation_euler', lambda f: (-(yy(f)-y1)/r+(.22*math.exp(-(f-fe)/5)*math.sin((f-fe)*.9) if f > fe else 0), 0, 0), t.N)
    bahn_key(g0, 'location', lambda f: (0.03, yy(f), r*(.866+.134*abs(math.sin(3*(yy(f)-y1)/r)))+.001), t.N); bahn_key(g0, 'rotation_euler', lambda f: (0, 0, math.radians(7*(1-st(f0, fe+4, f)))), t.N)
    zyl(.20, .30, (-1.02, 1.62, .15), mat('garn', '#2f8f83', .8, relief=1., korn=50), n=64); [zyl(.24, .03, (-1.02, 1.62, z), mat('spule', '#e8d3a4', .5), n=64) for z in (.015, .315)]; box((1.5, 1.1, .16), (1.05, 2.05, .08), stoff('handtuch4', '#7fa7b8'), .07); box((1.44, 1.05, .15), (1.02, 2.05, .23), stoff('handtuch4b', '#ece4d2'), .07)
    schlauch([(-1.02, 1.42, .1), (-.8, 1.25, .012), (-.95, 1.0, .012), (-1.15, .8, .012), (-1.0, .55, .012), (-1.2, .3, .012)], .009, mat('garn'))
    welt('#ffe6c8', .30); flaechenlicht('lampe4', (-1.7, 1.6, 2.6), (0, 0, 0), .9, 95, (1, .86, .66)); import bpy; l = bpy.data.lights.new('fackel4', 'SPOT'); l.spot_size = math.radians(27); l.spot_blend = .35; l.color = (1, .90, .62); l.shadow_soft_size = .05; o = bpy.data.objects.new('fackel4', l); bpy.context.scene.collection.objects.link(o); l.energy = 620       # the torch of the search party finds the face
    def ziel(f): u = st(ni-9, ni+1, f); return V(-1.9, 1.9, 0).lerp(V(0, .10, 0), u)
    bahn_key(o, 'location', lambda f: V(.6, -1.1, 3.6), t.N); bahn_key(o, 'rotation_euler', lambda f: (ziel(f)-V(.6, -1.1, 3.6)).to_track_quat('-Z', 'Y').to_euler(), t.N); key(l, 'energy', [(1, 0), (ni-10, 0), (ni-6, 620), (t.N, 620)])
    kam(t, [(1, (.12, -1.0, 4.1), (.03, -.18, 0)), (t.N, (.02, -.62, 3.25), (.02, -.15, 0))], 48)
# ================================================================= the experiment: two heads, two pictures
WEG = [(-.70, 0.), (-.10, 0.), (.12, .02), (.46, .13), (.70, .26), (1.02, .40), (1.40, .42), (1.60, .52), (1.52, .66), (1.36, .60), (CX+.02, CZ+.02)]
def s5(t):
    import bpy, bmesh
    def ma_(z): raum(z); return maschine(z, 0., licht=1.)
    def jo_(z): from actors import eyes; h = mensch('jonas', 'buero'); Mo.idle(h, 0, 5, blinks=False); Mo.emotion(h, 'freundlich', 0); e = V(eyes(h)); Mo.look(h, (0, -3, e.z), 0); welt('#b9c8d2', .7); box((4, .1, 4), (0, 1.2, 1.5), mat('fotowand', '#8fb3b0', .9), 0); gesichtslicht(e, .8); return e
    b1 = stehbild('karte_maschine', ma_, (0, -1.20, .62), (0, 0, .50), 44, (480, 560)); b2 = stehbild('karte_jonas', jo_, lambda e: V(0, e.y-1.5, e.z-.03), lambda e: V(0, e.y, e.z-.045), 90)
    studio(s=2.2, mitte=(.3, 0, 0), key=.9, fuell=.6); K_ = list(hirnkopf()[1].values())
    for o in K_:                                                              # busts: cut under the upper jaw row
        b = bmesh.new(); b.from_mesh(o.data); r = bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=(0, 0, -9.3), plane_no=(0, 0, 1), clear_inner=True); bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary and all(abs(v.co.z+9.3) < .01 for v in e.verts)], sides=0); b.to_mesh(o.data); b.free()
    K_ = [o for o in K_ if len(o.data.polygons)]; K_ += [kugel(.142, (.078, .02, 0), mat('auge5', '#fbfaf6', .12, lack=.8), sub=4), kugel(.055, (-.052, .01, 0), mat('iris5', '#3f8f86', .2, lack=1.), (.5, 1, 1), 3), box((1.5, .5, .10), (.62, .28, -.985), mat('sockel', '#2c4a63', .35, lack=.4), .03)]
    an, sch, fr, me = t.wort('an'), t.wort('schlug'), t.wort('früh'), t.wort('Menschen'); P = [V(x, -.045 if x > -.05 else -.02, z) for x, z in WEG]; Z = [1.18, -1.22]; dim = mat('bahn5', '#f2d98a', .4, lack=.4); gl = mat('puls5', '#fff1a6', leucht=6.)
    for n, z in enumerate(Z):
        O = []
        for o in K_:
            if n: q = o.copy(); bpy.context.scene.collection.objects.link(q)
            else: q = o
            O.append(q)
        S_ = [o for o in suchtrupp(t, lambda f, n=n: st(an+(1 if n == 0 else 0), an+5, f), 1.2 if n else 1.25)]; O += S_                                       # object 1 frame later than the face
        O.append(schlauch(P[1:], .011, dim)); h = schlauch(P, .020, gl, name='puls'); h.data.use_fill_caps = True; ank = an+(1 if n == 0 else 0); F0 = sch-4
        def u(f, d=ank): return min(1., max(0., (f-F0)/(d-F0)))**.92
        for f in range(0, t.N+2): h.data.bevel_factor_end = max(.001, u(f)); h.data.bevel_factor_start = max(0., u(f)-.16 if f < ank else .84+.16*st(ank, ank+7, f)); h.data.keyframe_insert('bevel_factor_end', frame=f); h.data.keyframe_insert('bevel_factor_start', frame=f)
        h.data.bevel_factor_mapping_start = h.data.bevel_factor_mapping_end = 'SPLINE'; O.append(h); lb = mat('birne5_%d' % n, '#ffcf4a', .2, leucht=.15); q = kugel(.080, (CX+.02, -.075, CZ+.075), lb, sub=4); O += [q, zyl(.026, .05, (CX+.02, -.045, CZ-.018), M('messing'), n=32)]
        em = next(x for x in lb.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
        for f, w in ((1, .12), (ank-1, .12), (ank+2, 11), (ank+9, 5), (fr, 5), (fr+3, 11), (fr+12, 5), (me, 5), (me+3, 10), (t.N, 6)): em.default_value = w; em.keyframe_insert('default_value', frame=f)
        l = punkt('birnenlicht%d' % n, (CX+.02, -.20, CZ+.05), 0, (1, .80, .4), .05); key(l.data, 'energy', [(1, 0), (ank-1, 0), (ank+3, 2.4), (t.N, 1.6)]); O.append(l)
        k = karte(b2 if n else b1, (.62, .72), (-.98, -.05, .02), .12); O.append(k); O += [box((.05, .05, .62), (-.98, .0, -.68), mat('sockel'), .01), box((.5, .36, .05), (-.98, .0, -1.01), mat('sockel'), .015)]
        pu = lambda f, n=n: 1+.06*math.exp(-((f-(sch+2 if n == 0 else me+4))/5.)**2); bahn_key(k, 'scale', lambda f, pu=pu: (pu(f),)*3, t.N, 2); gg = gruppe(O, name='reihe%d' % n); gg.location = (0, 0, z)
    kamera([(1, (-.10, -8.1, -.25), (.16, 0, -.60)), (sch, (.0, -7.9, -.25), (.17, 0, -.60)), (an, (.50, -7.75, -.20), (.18, 0, -.51)), (fr, (.46, -7.7, -.20), (.18, 0, -.505)), (t.N, (.10, -7.85, -.22), (.17, 0, -.53))], 48)
# ================================================================= the kitchen wall that looks back
HAKEN, DOSE, PAPRIKA, TOASTER = (-.36, -.02, 1.66), (-.375, -.012, 1.36), (.335, -.10, 1.325), (.395, -.13, 1.62)
def kueche(t, rast):
    """tiled wall y = 0 at night, warm lamp; rast = {thing: frame at which its face clicks into place}"""
    wa = kacheln('kuechenkachel', '#efe3c4', '#e6d6b0', '#b7a88c', .15, .075, 'xz', .2, .5); box((4, .1, 3), (0, .05, 1.5), wa, 0); hz = mat('regalholz', '#9c6334', .5, relief=.25, korn=14, fleck=.45); an = lambda n: rast.get(n, -99)
    def ruck(g, n, w=16):
        z0 = tuple(g.location); f0 = an(n); bahn_key(g, 'rotation_euler', lambda f: rad(0, 0, w*(1-st(f0-3, f0+1, f))+(w*.35*math.exp(-(f-f0-1)/3.)*math.sin((f-f0-1)*1.3) if f > f0+1 else 0)), t.N); bahn_key(g, 'scale', lambda f: (1+.07*math.exp(-((f-f0-1)/2.2)**2),)*3, t.N); return g
    # coat hook: two screws, a nose and two arms
    ms = mat('hakenmessing', '#d2a24a', .25, metall=1., relief=.05, korn=60); sc = mat('schraube', '#33302c', .4, metall=.7); H = [dreh([(0, 0), (.040, 0), (.042, .004), (.038, .009), (0, .011)], ms, 64, 'platte')]; H[0].rotation_euler = (math.pi/2, 0, 0); H[0].scale = (1, 1.35, 1)
    for x in (-1, 1): q = dreh([(0, 0), (.0105, 0), (.0100, .003), (0, .0045)], sc, 32, 'schraube', (x*.017, -.0095, .020)); q.rotation_euler = (math.pi/2, 0, 0); H += [q, box((.015, .002, .0024), (x*.017, -.0142, .020), ms, .0004)]; H[-1].rotation_euler.y = .5*x; H += [schlauch([(x*.010, -.008, -.018), (x*.024, -.026, -.036), (x*.044, -.044, -.030), (x*.055, -.050, .000), (x*.057, -.050, .018)], .0062, ms, [1.3, 1.1, 1, 1, 1]), kugel(.0095, (x*.057, -.050, .022), ms, sub=3)]
    H.append(schlauch([(0, -.008, .006), (0, -.020, .000), (0, -.022, -.010)], .0075, ms)); g = gruppe(H, name='haken'); g.location = HAKEN; g.scale = (1.35,)*3; ruck(g, 'haken'); g.scale = (1.35,)*3; [setattr(k.co, 'y', k.co.y*1.35) for c in kurven(g) if c.data_path == 'scale' for k in c.keyframe_points]
    # socket: two holes, the lower contact as an astonished mouth
    pw = mat('dosenweiss', '#f6f4ec', .28, lack=.4); du = mat('dosendunkel', '#0f1012', .6); ko = M('messing'); D = [box((.082, .010, .082), (0, 0, 0), pw, .004)]; q = dreh([(.0215, .012), (.0225, -.002), (.0270, -.005), (.0275, .0), (.0275, .012)], pw, 64, 'topf'); q.rotation_euler = (math.pi/2, 0, 0); D.append(q); D.append(zyl(.0218, .001, (0, -.0056, 0), mat('dosentief', '#cfcabc', .4), 'y', n=48)); D += [zyl(.0046, .003, (x*.0095, -.0062, .003), du, 'y', n=24) for x in (-1, 1)]+[box((.0075, .012, .005), (0, -.0085, z), ko, .001) for z in (.0195, -.0195)]+[zyl(.0040, .003, (0, -.0063, -.0098), du, 'y', n=24)]
    g = gruppe(D, name='dose'); g.location = DOSE; ruck(g, 'dose', 7)
    # shelf boards with a halved pepper and a toaster
    for (x, y, z), w in ((PAPRIKA, .30), (TOASTER, .36)): box((w, .21, .022), (x, -.105, z-(.056 if w < .32 else .088)), hz, .004); [box((.014, .16, .05), (x+s*w*.38, -.085, z-(.092 if w < .32 else .124)), M('messing'), .003) for s in (-1, 1)]
    rt = mat('paprika', '#cf1f16', .2, lack=.8, relief=.1, korn=30); fl = mat('paprikafleisch', '#ee6a45', .35, sss=.2, sss_r=.004, lack=.4, relief=.2, korn=160); ti = mat('paprikatief', '#a3281a', .5, relief=.3, korn=120); ke = mat('kerne', '#f4e2b0', .5); R = lambda a: .046*(1+.10*math.cos(3*a+math.pi/2)+.03*math.cos(a))
    Pp = [flaeche(lambda u, v: (R(2*math.pi*u)*math.sin(math.pi*(.5+.5*v))**.55*math.cos(2*math.pi*u) if v < 1 else 0, .075*(v**1.0), R(2*math.pi*u)*(math.sin(math.pi*(.5+.5*v))**.55 if v < 1 else 0)*math.sin(2*math.pi*u)), 96, 24, rt, 'schale', True)]; n = 96; v_ = [(R(a)*k_*math.cos(a), y, R(a)*k_*math.sin(a)) for k_, y in ((1., 0), (.97, -.0015), (.0, -.0015)) for a in np.linspace(0, 2*math.pi, n, endpoint=False)]; Pp.append(kern._mesh('fleisch', v_, [(i*n+q, i*n+(q+1) % n, (i+1)*n+(q+1) % n, (i+1)*n+q) for i in range(2) for q in range(n)], fl))
    for a, sx, sz in ((math.radians(35), .0135, .0125), (math.radians(145), .0135, .0125), (math.radians(270), .0165, .0100)): c = (.0245*math.cos(a), .0225*math.sin(a)); q = kugel(1, (c[0], -.0012, c[1]), ti, (sx, .003, sz), 3); Pp.append(q); Pp.append(schlauch([(c[0]+sx*math.cos(b), -.002, c[1]+sz*math.sin(b)) for b in np.linspace(0, 2*math.pi, 14, endpoint=False)], .0016, fl, zyklisch=True))
    Pp += [kugel(.0019, (.006*math.cos(i*2.4)*(.4+i*.06), -.0035, .003+.006*math.sin(i*2.4)*(.4+i*.06)), ke, (1, .5, 1.2), 2) for i in range(9)]; g = gruppe(Pp, name='paprika'); g.location = PAPRIKA; ruck(g, 'paprika')
    cr = mat('toastblech', '#c9d2d6', .2, metall=1., relief=.02, korn=20); gr = mat('toastfarbe', '#2f8b86', .3, lack=.7); T = [box((.25, .15, .150), (0, 0, 0), gr, .030), box((.215, .152, .010), (0, 0, -.071), mat('toastfuss', '#1b1d20', .5), .003), box((.19, .012, .004), (0, -.03, .0755), du, .001), box((.19, .012, .004), (0, .03, .0755), du, .001)]
    for x in (-1, 1): q = dreh([(0, 0), (.027, 0), (.027, .003), (.0185, .004), (.0180, .016), (0, .018)], cr, 48, 'knopf_t', (x*.062, -.0745, .025)); q.rotation_euler = (math.pi/2, 0, 0); T += [q, box((.004, .003, .014), (x*.062, -.0935, .031), du, .001)]
    T += [box((.125, .006, .014), (0, -.0755, -.032), cr, .003), box((.112, .006, .006), (0, -.0775, -.032), du, .001)]; to = mat('toast', '#c98a45', .85, relief=.6, korn=120, fleck=.5, fleck_farbe='#8c5222'); f0 = an('toaster'); br = [box((.105, .013, .10), (x, y, 0), to, .012) for x, y in ((-.045, -.03), (.045, .03))]
    for i, b in enumerate(br): bahn_key(b, 'location', lambda f, i=i, b=tuple(b.location): (b[0], b[1], .015+.050*st(f0-1, f0+1.5, f)+(.030*max(0, 1-((f-f0-4-i)/3.6)**2) if f > f0 else 0)), t.N)
    g = gruppe(T+br, name='toaster'); g.location = TOASTER; ruck(g, 'toaster')
    welt('#3a3550', .35); flaechenlicht('kuechenlampe', (.5, -1.3, 2.5), (0, 0, 1.45), .5, 34, (1, .82, .58)); flaechenlicht('fensterblau', (-1.6, -1.2, 1.8), (0, 0, 1.5), .8, 9, (.55, .7, 1.))
def s6(t):
    Z = [('haken', 5, HAKEN, .56), ('toaster', 17, TOASTER, .74), ('dose', 29, DOSE, .42), ('paprika', 41, PAPRIKA, .44)]; kueche(t, {n: f for n, f, _, _ in Z}); W_ = []
    for i, (n, f, p, d) in enumerate(Z): p = V(p); a = p+V(-p.x*.22, -d, .03); z = p+V(0, 0, -.055*d/.5); W_ += [(f-(4 if i else 9), a+V(0, -.10, 0), z) if not i else (f-3, a+V(0, -.04, 0), z), (f+5, a, z)]            # glance: quick jump, short stop
    kam(t, W_+[(60, V(PAPRIKA)+V(-.05, -.40, .03), V(PAPRIKA)+V(0, 0, -.048))], 40)
def s6b(t):
    kueche(t, {}); h, e = lena(t, (0., -.40), 0, 7, .6); la = t.wort('längst')
    with Mo.batch(h):
        Mo.set_pose(h, 'steht_frei', 0); Mo.emotion(h, 'misstrauisch', 0); Mo.emotion(h, 'geschockt', la-3, .8, blend=6)
        for f, p in ((0, V(-.6, -1.1, 1.50)), (11, V(.7, -1.2, 1.62)), (la-4, V(-.5, -1.2, 1.45)), (la+7, V(.02, -1.9, 1.62))): Mo.look(h, p, f, head=.35, blend=4)
    flaechenlicht('gesicht', (-.6, -1.5, 1.8), e, .5, 7, (1, .88, .7)); kamera([(1, (.03, -1.52, 1.56), (0, -.2, 1.44)), (t.N, (0, -1.30, 1.57), (0, -.2, 1.47))], 38)
# ================================================================= the bush at the edge of the forest
AST = V(0, -.215, 1.02)                                                       # knothole of the old beech
class Laub:
    """thousands of leaves, one template, own place, turn, size and colour; wind and an opening curtain are computed for every picture"""
    def __init__(s, n, dunkel=1., seed=5):
        r = np.random.default_rng(seed); k = 5; q = []; F = []                               # leaf: 5 ribs across the length, folded at the middle vein
        for i in range(k+1): u = i/k; w = .36*math.sin(math.pi*min(1, u*.93+.05))**.8*(1-.25*u); y = -.18*u*u; q += [(-w, y+.10*w, u), (0, y, u), (w, y+.10*w, u)]
        for i in range(k): F += [(3*i, 3*i+1, 3*i+4, 3*i+3), (3*i+1, 3*i+2, 3*i+5, 3*i+4)]
        s.T = np.array(q); m = len(q); P = np.empty((0, 3))
        while len(P) < n:
            c = r.uniform((-1.25, -.62, .02), (1.25, .15, 2.35), (n*3, 3)); d = (c[:, 0]/1.25)**2+((c[:, 2]-1.0)/1.4)**2; b = r.uniform(size=len(c)); v = -.30-.24*np.sqrt(np.maximum(0, 1-d))+.10*np.sin(c[:, 0]*7+c[:, 2]*5); P = np.concatenate([P, c[(d < 1.0) & (c[:, 1] > v) & (c[:, 1] < v+.34) & (b < 1.05-.35*d)]])
        s.P = P[:n]; s.g = r.uniform(.065, .125, n); s.a = r.uniform(0, 2*np.pi, n); s.k = r.uniform(.5, 2.0, n); s.ph = r.uniform(0, 6.28, n); s.fr = r.uniform(.8, 1.3, n); s.gi = r.uniform(-.5, .5, n); s.br = r.uniform(.72, 1.28, n)[:, None]; s.ro = r.uniform(-.4, 2.6, n)[:, None]; s.sb = r.normal(0, .16, n)[:, None]
        x, z = s.P[:, 0]-AST.x, s.P[:, 2]-(AST.z+.07); s.nah = np.exp(-((x/.27)**2+(z/.30)**2)**1.6); l = np.hypot(x, z)+1e-6; s.weg = np.stack([x/l, np.full(n, .25), z/l], 1)
        me = kern._mesh('laub', np.zeros((n*m, 3)), [[i*m+q for q in f] for i in range(n) for f in F], None); s.o = me; ma_, nt, p, N, L = _neu('blatt'); at = N('ShaderNodeAttribute'); at.attribute_name = 'ton'; rp = N('ShaderNodeValToRGB'); e = rp.color_ramp.elements; C = ('#24451f', '#3d6a2b', '#6d8f35', '#b48a2c')
        e[0].color = (*rgb(C[0]), 1); e[1].color = (*rgb(C[3]), 1); [setattr(e.new(p_), 'color', (*rgb(c), 1)) for p_, c in ((.4, C[1]), (.82, C[2]))]; L(at.outputs['Fac'], rp.inputs[0]); L(rp.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .38; p.inputs['Transmission Weight'].default_value = 0; out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); tl = N('ShaderNodeBsdfTranslucent'); L(rp.outputs[0], tl.inputs[0]); mx = N('ShaderNodeMixShader'); mx.inputs[0].default_value = .30; L(p.outputs[0], mx.inputs[1]); L(tl.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); me.data.materials.append(ma_)
        t_ = np.repeat(np.clip(r.beta(2, 3, n)*1.0+(r.uniform(size=n) < .06)*.5, 0, 1), m); a = me.data.attributes.new('ton', 'FLOAT', 'POINT'); a.data.foreach_set('value', t_.astype('f4'))
    def lage(s, zeit, wind, auf, stoss=0.):
        """wind 0..1 from the left in gusts, auf = curtain in front of the knothole, stoss = push from the bird"""
        w = wind*(.55+.45*np.sin(zeit*1.9-s.P[:, 0]*2.2+s.P[:, 2]*.8)); zi = np.sin(zeit*6.5*s.fr+s.ph); P = s.P+s.weg*(s.nah*(auf*.23+stoss*.12))[:, None]; h = s.P[:, 2]/2.2; P = P+np.stack([.075*w*h+.012*wind*zi, .010*wind*np.sin(zeit*4*s.fr+s.ph), -.012*w], 1)
        a = s.a+.10*wind*zi; k = s.k+.38*w+.22*wind*zi+.3*stoss*s.nah; gi = s.gi+.20*wind*np.sin(zeit*5.1*s.fr+s.ph*2); T = s.T[None]*s.g[:, None, None]; u_ = s.T[None, :, 2]; T = np.stack([T[..., 0]*s.br+s.sb*u_**2*s.g[:, None], T[..., 1]*s.ro, T[..., 2]], -1); c_, s_ = np.cos(gi)[:, None], np.sin(gi)[:, None]; X = T[..., 0]*c_-T[..., 1]*s_; Y = T[..., 0]*s_+T[..., 1]*c_; Zz = T[..., 2]
        c_, s_ = np.cos(k)[:, None], np.sin(k)[:, None]; Y, Zz = Y*c_-Zz*s_, Y*s_+Zz*c_; c_, s_ = np.cos(a)[:, None], np.sin(a)[:, None]; X, Zz = X*c_-Zz*s_, X*s_+Zz*c_; setze(s.o, (np.stack([X, Y, Zz], -1)+P[:, None]).reshape(-1, 3))
def wald(t, nacht=False):
    """edge of the forest at dusk: old beech with a knothole, bush, mist, trunks behind"""
    import bpy; rng = random.Random(6); ri = mat('buchenrinde', '#b9ae9a', .8, relief=.55, korn=16, fleck=.6, fleck_farbe='#7f7a66')
    from mathutils import noise
    def stamm(u, v): a = 2*math.pi*u; z = -.1+3.2*v; r = .20*(1-.10*v)+.10*math.exp(-z*4)+.012*noise.noise(V(math.cos(a)*1.2, math.sin(a)*1.2, z*1.4))+.006*noise.noise(V(math.cos(a)*5, math.sin(a)*5, z*3)); dx = (((a-1.5*math.pi+math.pi) % (2*math.pi))-math.pi)*.20; q = (dx/.060)**2+((z-AST.z)/.080)**2; r += .022*math.exp(-((math.sqrt(q)-1.15)/.28)**2)-(.10*st(1.05, .45, math.sqrt(q)) if q < 1.2 else 0); return (r*math.cos(a), r*math.sin(a), z)
    flaeche(stamm, 280, 420, ri, 'stamm', True); kugel(1, (0, -.105, AST.z), mat('astloch', '#070504', 1.), (.055, .035, .072), 4); [schlauch([(0, .0, 2.0+i*.2), (s*.5, -.1, 2.35+i*.2), (s*1.3, .1, 2.6+i*.3)], .06, ri, [1, .7, .4]) for i, s in enumerate((-1, 1))]
    zw = mat('zweig', '#4f3d2b', .8, relief=.5, korn=60)
    for i in range(16): a = rng.choice((-1, 1))*rng.uniform(.55, 1.2); schlauch([(a*.25, -.22, 0), (a*.55, -.36, .55), (a*.8+rng.uniform(-.1, .1), -.42, 1.1+rng.uniform(-.1, .2)), (a*1.02, -.38, 1.6+rng.uniform(0, .4))], .010, zw, [1.4, 1, .7, .3])
    be = mat('beere', '#c4161d', .12, lack=1., sss=.1, sss_r=.01); B = []
    for s in (-1, 1):                                                                # two rose hips on twigs = eyes
        k = [kugel(.040, (0, 0, -.040), be, (1, 1, 1.05), 4), kugel(.010, (0, -.004, -.083), mat('beerenbluete', '#2b1a12', .9), (1, 1, .6), 2), dreh([(.0, .004), (.012, .002), (.020, -.006), (.014, -.004), (0, -.001)], zw, 5, 'kelch')]; g = gruppe(k, name='beere'); g.location = (s*.105, -.345, AST.z+.235); B.append(g)
        schlauch([(s*.75, -.40, AST.z+.40), (s*.42, -.36, AST.z+.36), (s*.20, -.345, AST.z+.30), (s*.115, -.345, AST.z+.272), (s*.105, -.345, AST.z+.235)], .0055, zw, [1.5, 1.1, .8, .6, .5])
    # ground, grass, trunks in the mist
    bo = mat('waldboden', '#3d3a24', .95, relief=1., korn=9, fleck=.7, fleck_farbe='#5b4a2a'); flaeche(lambda u, v: ((u-.5)*14, -3+v*14, .05*noise.noise(V(u*9, v*9, 0))+.02*noise.noise(V(u*40, v*40, 2))), 90, 90, bo, 'grund'); r = np.random.default_rng(2); n = 2600; x = r.uniform(-1.7, 1.7, n); y = r.uniform(-1.5, .6, n); h = r.uniform(.08, .30, n); b = r.uniform(-.09, .09, (n, 2)); v = np.stack([np.stack([x-.004, y, x*0], 1), np.stack([x+.004, y, x*0], 1), np.stack([x+b[:, 0], y+b[:, 1], h], 1)], 1).reshape(-1, 3); kern._mesh('gras', v, [(3*i, 3*i+1, 3*i+2) for i in range(n)], mat('gras', '#5a6e2c', .6, fleck=.5, korn=3), False)
    himmel_, nah_ = ('#0d1626', '#1c2c44') if nacht else ('#e7a883', '#a08d8b')
    for i in range(26): d = rng.uniform(2.2, 9); w = (d/9)**.6; c = np.array(rgb('#2a2a26'))*(1-w)+np.array(rgb(nah_))*w; x_ = rng.uniform(-1, 1)*(1.2+d*.55); schlauch([(x_, d, -.2), (x_+rng.uniform(-.1, .1), d, 2.5), (x_+rng.uniform(-.4, .4), d, 7)], rng.uniform(.07, .17), mat('fern%d' % i, tuple(c) , .95, leucht=(.20 if not nacht else .05)*w))
    m, nt, p, N, L = _neu('abendhimmel'); tc = N('ShaderNodeTexCoord'); se = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], se.inputs[0]); mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = 7; L(se.outputs['Z'], mr.inputs[0]); rp = N('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].color = (*rgb(himmel_), 1); e[1].color = (*rgb('#31456b' if not nacht else '#060b16'), 1); L(mr.outputs[0], rp.inputs[0]); em = N('ShaderNodeEmission'); em.inputs[1].default_value = .75 if not nacht else .6; L(rp.outputs[0], em.inputs[0]); L(em.outputs[0], next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0]); kern._mesh('himmel', [(-14, 10, -1), (14, 10, -1), (14, 10, 12), (-14, 10, 12)], [(0, 1, 2, 3)], m, False)
    if nacht: welt('#2a4480', .45); flaechenlicht('mond', (-1.9, -2.2, 3.4), (0, 0, 1.0), .8, 130, (.62, .78, 1.))
    else: flaechenlicht('vorn', (-.9, -3.4, 1.9), (0, -.2, 1.05), 1.2, 95, (.95, .95, 1.)); welt('#9fb0cc', .8); flaechenlicht('himmelslicht', (-1.6, -3.0, 3.4), (0, -.3, 1.), 1.8, 190, (.86, .92, 1.)); flaechenlicht('abend', (3.2, 1.6, 1.9), (0, -.2, 1.1), .9, 170, (1, .56, .26))
    return B
def federkleid(name, P, D, NO, C, g, br=.36):
    """many small feathers as one mesh: P root, D direction, NO outwards, C colour, g length"""
    n = len(P); D = D/np.linalg.norm(D, axis=1, keepdims=True); S = np.cross(D, NO); S /= np.linalg.norm(S, axis=1, keepdims=True)+1e-9; U = np.cross(S, D); q = []
    for u, w, h in ((0, .25, 0), (.35, .95, .05), (.7, 1., .06), (.92, .62, .02)): q += [(u, -w, h-.05*w), (u, 0, h+.02), (u, w, h-.05*w)]
    q.append((1.06, 0, -.02)); q = np.array(q); m = len(q); g = np.broadcast_to(g, (n,)); b_ = np.broadcast_to(br, (n,)); X = P[:, None]+g[:, None, None]*(q[None, :, :1]*D[:, None]+q[None, :, 1:2]*(b_[:, None, None]*S[:, None])+q[None, :, 2:]*U[:, None])
    f = [(3*i+a, 3*i+a+1, 3*i+a+4, 3*i+a+3) for i in range(3) for a in (0, 1)]+[(9, 10, 12), (10, 11, 12)]; ma_ = kern._M.get('feder')
    if ma_ is None:
        ma_, nt, p, N, L = _neu('feder'); at = N('ShaderNodeAttribute'); at.attribute_name = 'farbe'; L(at.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .82; kern._M['feder'] = ma_
    o = kern._mesh(name, X.reshape(-1, 3), [tuple(k*m+a for a in F_) for k in range(n) for F_ in f], ma_); c = np.repeat(C[:, None], m, 1).copy(); c[:, [1, 4, 7, 10]] *= .82; c[:, 9:] *= .90; a = o.data.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([c, np.ones((n, m, 1))], -1).astype('f4').ravel()); return o
def vogel():
    """robin, 14 cm, flies towards -Y; body, wings and tail covered with single feathers; returns (group, wings)"""
    r = np.random.default_rng(3); du = mat('vogeldunkel', '#17130f', .2, lack=.8); haut_ = mat('vogelhaut', '#7a6248', .95); hell = np.array(rgb('#ece2d0')[:3]); br = np.array(rgb('#75583c')[:3]); ro = np.array(rgb('#cf6128')[:3]); gr = np.array(rgb('#8f9290')[:3])
    Y_ = np.array([-.078, -.074, -.064, -.050, -.036, -.020, 0, .022, .042, .058, .068]); R_ = np.array([.001, .012, .0205, .0238, .0245, .0300, .0340, .0310, .0215, .0115, .003]); Z_ = np.array([.013, .013, .014, .0135, .008, .001, -.002, -.001, .002, .004, .005]); rad_ = lambda y: np.interp(y, Y_, R_); zm = lambda y: np.interp(y, Y_, Z_)
    y = np.linspace(-.078, .068, 40); w = np.linspace(0, 2*np.pi, 28, endpoint=False); V_ = np.array([(rad_(a)*.93*math.sin(b), a, zm(a)+rad_(a)*.93*math.cos(b)) for a in y for b in w]); K = [kern._mesh('koerper', V_, [(i*28+k, i*28+(k+1) % 28, (i+1)*28+(k+1) % 28, (i+1)*28+k) for i in range(39) for k in range(28)], haut_)]
    n = 9500; y = r.uniform(-.075, .062, n*3); y = y[r.uniform(size=n*3)*.036 < rad_(y)][:n]; n = len(y); b = r.uniform(0, 2*np.pi, n); NO = np.stack([np.sin(b), -np.gradient(R_, Y_)[np.clip(np.searchsorted(Y_, y), 0, 10)]*.6, np.cos(b)], 1); NO /= np.linalg.norm(NO, axis=1, keepdims=True); P = np.stack([rad_(y)*.95*np.sin(b), y, zm(y)+rad_(y)*.95*np.cos(b)], 1); D = np.array([0, 1., 0])-NO*NO[:, 1:2]+NO*.22+r.normal(0, .10, (n, 3))
    h = -np.cos(b)+r.normal(0, .10, n); C = np.where((h > .05)[:, None], hell, br); gs = (y < -.004+r.normal(0, .004, n)) & (h > -.30-.45*(y < -.048)); ra = (~gs) & (h > -.55) & (y < .004) & (h < .25); C = np.where(ra[:, None], gr, C); C = np.where(gs[:, None], ro, C); C = C*r.normal(1, .11, (n, 1)); C = np.clip(C, .01, 1); K.append(federkleid('gefieder', P, D, NO, C, r.uniform(.0075, .0125, n)*np.clip(rad_(y)/.026, .40, 1.1), .25))
    sn = dreh([(0, 0), (.0046, 0), (.0030, .009), (0, .0175)], du, 16, 'schnabel', (0, -.0745, .0125)); sn.rotation_euler = (math.pi/2, 0, 0); K.append(sn); K += [kugel(.0040, (sg*.0178, -.0635, .0185), du, sub=3) for sg in (-1, 1)]
    k = 11; a = np.linspace(-.24, .24, k); K.append(federkleid('schwanz', np.stack([a*.03, np.full(k, .052), .004+.0006*np.abs(np.arange(k)-5.)], 1), np.stack([np.sin(a), np.cos(a), np.full(k, -.04)], 1), np.tile([0, 0, 1.], (k, 1)), np.clip(br*.8*r.normal(1, .08, (k, 1)), 0, 1), .062, .10)); F = []
    for sg in (-1, 1):
        def reihe(m, x0, x1, l0, l1, w0, w1, z, f, bb): u = np.linspace(0, 1, m); W_ = np.radians(w0+(w1-w0)*u**1.5); return np.stack([sg*(x0+(x1-x0)*u), -.012+.022*u-.030*np.sin(u*np.pi)*.4, np.full(m, z)+.0004*np.arange(m)], 1), np.stack([sg*np.sin(W_), np.cos(W_), np.full(m, -.03)], 1), np.tile([0, 0, 1.], (m, 1)), np.clip(f*r.normal(1, .10, (m, 1)), 0, 1), (l0+(l1-l0)*np.sin(u*np.pi*.62))*r.normal(1, .03, m), np.full(m, bb)
        A = [reihe(19, .002, .078, .046, .068, 4, 72, 0, br*.62, .125), reihe(20, .002, .074, .024, .034, 4, 66, .0022, br*.9, .21), reihe(22, .000, .072, .013, .018, 4, 60, .0040, br*1.1, .32), reihe(22, .000, .070, .008, .010, 0, 50, .0052, br*1.15, .40)]
        q = gruppe([federkleid('fluegel', *[np.concatenate(z) for z in zip(*A)])], name='schulter'); q.location = (sg*.022, -.004, .014); F.append(q)
    return gruppe(K+F, name='vogel'), F
def s7b(t):
    ge, bu, ko, sr = t.wort('Gesicht'), t.wort('Gebüsch'), t.wort('kostet'), t.wort('Schreck'); B = wald(t); lb = Laub(5200); fl = ko+3
    auf = lambda f: .10+.90*st(ge-12, ge+7, f)-.62*st(fl+5, fl+19, f); boe = lambda f: .30+.55*math.exp(-((f-ge+4)/13)**2)+.35*math.exp(-((f-22)/12)**2); sto = lambda f: math.exp(-max(0, f-fl)/5)*math.cos(max(0, f-fl)*.55) if f >= fl-1 else 0
    pro_bild(lambda f: lb.lage(f/FPS, boe(f), auf(f), sto(f)))
    for i, g in enumerate(B): s = (-1, 1)[i]; bahn_key(g, 'rotation_euler', lambda f, s=s, i=i: (.05*math.sin(f/FPS*5+i)*boe(f)+.55*sto(f), s*.10*math.sin(f/FPS*4+i)*boe(f)+s*.9*sto(f), 0), t.N)
    g, F = vogel(); P = [V(0, -.10, AST.z), V(.01, -.24, AST.z+.004), V(.05, -.50, AST.z+.05), V(.16, -.85, AST.z+.19), V(.38, -1.35, AST.z+.46), V(.75, -2.1, AST.z+.95)]
    def ort(f): u = max(0, (f-fl+7)/19)**1.35*5; u = min(4.999, u); i = int(u); return P[i].lerp(P[i+1], u-i)
    bahn_key(g, 'location', ort, t.N); bahn_key(g, 'rotation_euler', lambda f: rad(-26*st(fl-2, fl+6, f), 12*math.sin(f*.5)*st(fl, fl+5, f), 24*st(fl, fl+9, f)), t.N); bahn_key(g, 'scale', lambda f: (.001 if f < fl-8 else 1.12,)*3, t.N)
    for i, q in enumerate(F): s = (-1, 1)[i]; bahn_key(q, 'rotation_euler', lambda f, s=s: (0, s*(1.15 if f < fl-1 else -.15+.95*math.sin((f-fl)*2*math.pi/4.3)), s*(.0 if f >= fl-1 else 1.2)), t.N)
    kam(t, [(1, (-.42, -3.0, 1.32), (0, -.2, 1.0)), (ge, (-.10, -1.95, 1.18), (0, -.2, AST.z+.0)), (fl+1, (-.03, -1.42, 1.12), (0, -.2, AST.z+.03)), (sr, (-.03, -1.40, 1.13), (.02, -.2, AST.z+.05)), (sr+5, (-.10, -1.86, 1.22), (.03, -.2, AST.z+.06)), (t.N, (-.10, -1.82, 1.21), (.02, -.2, AST.z+.03))], 42, lambda f: 3.5*math.exp(-max(0, f-sr)/5)*math.sin(max(0, f-sr)*.9) if f > sr else 0)
def s8(t):
    import bpy; B = wald(t, True); lb = Laub(5200); pro_bild(lambda f: lb.lage(f/FPS+5, .10, .46, 0.)); we, vi = t.wort('wenig'), t.wort('viel'); [setattr(g, 'scale', (.001,)*3) for g in B]
    fell = mat('fell', '#1a1512', .9, relief=1., korn=140); K = [kugel(.082, (0, 0, 0), fell, (1.05, .9, .95), 4), kugel(.040, (0, -.070, -.030), fell, (1, 1.1, .75), 3), kugel(.011, (0, -.112, -.020), mat('nase', '#050505', .2, lack=.8), (1.3, .8, .9), 3)]+[dreh([(.0, .085), (.034, .0), (0, -.01)], fell, 24, 'ohr', (s*.055, 0, .055)) for s in (-1, 1)]; [setattr(K[3+i], 'rotation_euler', (0, s*.38, 0)) for i, s in enumerate((-1, 1))]; K[3].scale = K[4].scale = (1, .45, 1)
    m, nt, p, N, L = _neu('tierauge'); tc = N('ShaderNodeTexCoord'); se = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], se.inputs[0]); co = N('ShaderNodeCombineXYZ'); a = N('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = 2.9; L(se.outputs['X'], a.inputs[0]); L(a.outputs[0], co.inputs[0]); L(se.outputs['Z'], co.inputs[2]); ln = N('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L(co.outputs[0], ln.inputs[0]); r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .60; r.inputs['From Max'].default_value = .72; L(ln.outputs['Value'], r.inputs[0]); v = N('ShaderNodeMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = 2.4; L(r.outputs[0], v.inputs[0]); p.inputs['Base Color'].default_value = (.01, .01, .01, 1); p.inputs['Emission Color'].default_value = (*rgb('#ffc53a'), 1); L(v.outputs[0], p.inputs['Emission Strength']); p.inputs['Roughness'].default_value = .1
    li = fell
    for s in (-1, 1):
        x = (s*.034, -.066, .012); K.append(kugel(1, x, m, (.0150, .0120, .0150), 4)); K[-1]['auge'] = 1
        for o_ in (1, -1):                                                              # two lids that turn open
            q = flaeche(lambda u, w, o_=o_: (.0172*math.cos(math.pi*u)*math.cos(w*1.5), -.0150*math.sin(math.pi*u)*math.cos(w*1.5), o_*.0172*math.sin(w*1.5)), 24, 10, li, 'lid'); q.location = x; bahn_key(q, 'rotation_euler', lambda f, o_=o_: (-o_*1.02*(st(we-9, vi+2, f)-.93*math.exp(-((f-vi-11)/1.7)**2)), 0, 0), t.N); K.append(q)
    g = gruppe(K, name='tier'); g.location = (.0, -.375, AST.z+.005); bahn_key(g, 'rotation_euler', lambda f: rad(2*math.sin(f/FPS*1.3), 3*st(vi, t.N, f), 5-5*st(we, vi, f)), t.N, 2); punkt('augenlicht', (0, -.54, AST.z), 0.02, (1, .7, .25), .03)
    kam(t, [(1, (-.06, -1.80, 1.17), (0, -.3, AST.z-.02)), (t.N, (-.02, -1.32, 1.10), (0, -.3, AST.z-.02))], 44)
# ================================================================= car, house, cup
def s9(t):
    import bpy; au, bo_ = t.wort('Autos'), t.wort('böse'); la = mat('autolack', '#a81722', .22, metall=.35, lack=1.); sw = mat('autoschwarz', '#101216', .35, lack=.4); ch = M('stahl'); gu = M('gummi')
    def bug(x, z): k = abs(x)/.88; return .42*k**3.2+.05*((z-.52)/.30)**2+(.55*max(0, (z-.74)/.13)**2 if z > .74 else 0)       # front surface y(x, z)
    G = [flaeche(lambda u, v: ((2*u-1)*.875*(1-.03*v), bug((2*u-1)*.875, .20+.66*v), .20+.66*v), 90, 50, la, 'bug'), flaeche(lambda u, v: ((2*u-1)*.85*(1-.05*v), .56+.42*abs(2*u-1)**3.2*(1-v)+v*.95, .86+.12*v+.045*(1-(2*u-1)**2)*(1-.4*v)+.018*math.exp(-((abs(2*u-1)-.62)/.10)**2)), 90, 40, la, 'haube')]
    G += [flaeche(lambda u, v, s=s: (s*(.875-.02*v*v), .42+2.6*u, .26+.70*v), 20, 20, la, 'seite') for s in (-1, 1)]; gl = mat('frontscheibe', '#0c131b', .04, lack=1.); G += [flaeche(lambda u, v: ((2*u-1)*(.74-.13*v), 1.48+.75*v+.12*(2*u-1)**2, .985+.43*v), 40, 20, gl, 'scheibe'), flaeche(lambda u, v: ((2*u-1)*.61, 2.23+1.0*v+.12*(2*u-1)**2*(1-v), 1.415+.05*math.sin(v*2)+.02*(1-(2*u-1)**2)), 40, 10, la, 'dach')]+[schlauch([(s*.80, 1.40, .97), (s*.70, 1.85, 1.22), (s*.615, 2.28, 1.42)], .028, la) for s in (-1, 1)]
    auf_ = lambda P, tief: [(x, bug(x, z)-tief, z) for x, z in P]
    def feld(P, m, tief, name):                                                       # patch that lies on the front, P(u, v) -> (x, z)
        return flaeche(lambda u, v: (lambda x, z: (x, bug(x, z)-tief, z))(*P(u, v)), 40, 14, m, name)
    G += [feld(lambda u, v: ((2*u-1)*(.40+.10*(1-v)), .27+.17*v), sw, .006, 'grill'), schlauch(auf_([((2*q-1)*.40, .445) for q in np.linspace(0, 1, 7)]+[(.51, .265)]+[((1-2*q)*.48, .262) for q in np.linspace(0, 1, 7)]+[(-.51, .265)], .008), .010, ch, zyklisch=True)]+[schlauch(auf_([((2*q-1)*(.42+.09*(1-k/4)), .29+k*.034) for q in np.linspace(0, 1, 7)], .012), .0045, ch) for k in range(5)]
    lm = {}
    for s in (-1, 1):                                                                 # narrow lamps, inner end low = angry look
        L_ = lambda u, v, s=s: (s*(.30+.47*u), .560+.145*u+(v-.5)*(.070+.030*u)*(1-.55*(2*u-1)**4)); G.append(feld(L_, sw, .007, 'lampenfeld')); R_ = [L_(q, 0) for q in np.linspace(.0, 1, 8)]+[L_(q, 1) for q in np.linspace(1, .0, 8)]; G.append(schlauch(auf_(R_, .009), .0075, sw, zyklisch=True)); lm[s] = mat('leuchte%d' % s, '#eef4ff', .1, leucht=.02); G.append(feld(lambda u, v, L_=L_: L_(.07+.86*u, .30+.55*v), lm[s], .012, 'leuchte')); G.append(schlauch(auf_([L_(q, 1.32) for q in np.linspace(-.12, 1.05, 8)], .004), .016, la))
        on = au+(0 if s < 0 else 2); em = next(x for x in lm[s].node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
        for f, w in ((1, .02), (on-1, .02), (on+2, 5.), (bo_, 5.), (bo_+4, 11.), (t.N, 11.)): em.default_value = w; em.keyframe_insert('default_value', frame=f)
        l = bpy.data.lights.new('kegel', 'SPOT'); l.spot_size = 1.3; l.spot_blend = 1.; l.color = (.88, .94, 1); l.shadow_soft_size = .08; o = bpy.data.objects.new('kegel', l); bpy.context.scene.collection.objects.link(o); o.location = (s*.55, -.12, .60); o.rotation_euler = (V(s*.6, -1.5, 0)-o.location).to_track_quat('-Z', 'Y').to_euler(); key(l, 'energy', [(1, 0), (on-1, 0), (on+2, 160), (bo_, 160), (bo_+4, 340)]); G.append(o)
        G += [kugel(1, (s*.95, 1.42, 1.02), la, (.10, .07, .07), 4), schlauch([(s*.80, 1.46, .97), (s*.90, 1.44, .99)], .02, sw)]; r = dreh([(0, -.10), (.20, -.10), (.30, -.10), (.32, -.07), (.32, .07), (.30, .10), (0, .10)], gu, 48, 'rad', (s*.76, .92, .32)); r.rotation_euler = (0, math.pi/2, 0); r['rad'] = 1
    G += [feld(lambda u, v: ((2*u-1)*.26, .470+.052*v), mat('schildweiss', '#eef0ee', .5), .013, 'schild'), box((1.70, .25, .10), (0, .30, .20), sw, .03), box((1.6, 3, .1), (0, 1.9, .30), sw, 0)]
    g = gruppe(G, name='auto'); bahn_key(g, 'location', lambda f: (0, 0, -.026*st(bo_-2, bo_+4, f)+.010*math.exp(-max(0, f-bo_-4)/6)*math.sin(max(0, f-bo_-4)*.6)), t.N); bahn_key(g, 'rotation_euler', lambda f: (.016*st(bo_-2, bo_+4, f), .0014*math.sin(f*2.2)*st(au, au+3, f), 0), t.N)
    m, nt, p, N, L = _neu('nass'); g_ = N('ShaderNodeNewGeometry'); z = N('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 1.6; z.inputs['Detail'].default_value = 4; L(g_.outputs['Position'], z.inputs['Vector']); r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .46; r.inputs['From Max'].default_value = .56; r.inputs['To Min'].default_value = .05; r.inputs['To Max'].default_value = .55; L(z.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Roughness']); p.inputs['Base Color'].default_value = (.022, .023, .027, 1); k = N('ShaderNodeTexNoise'); k.inputs['Scale'].default_value = 130; L(g_.outputs['Position'], k.inputs['Vector']); b = N('ShaderNodeBump'); b.inputs['Distance'].default_value = .004; L(r.outputs[0], b.inputs['Strength']); L(k.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); box((30, 40, .1), (0, 8, -.05), m, 0)
    zi = kacheln('ziegel', '#6b3a2c', '#82483a', '#4a4440', .24, .075, 'xz', .8, .5); box((16, .3, 5), (0, 6.5, 2.5), zi, 0); box((16, 1.2, .14), (0, 5.8, .07), M('beton'), .02); wl = mat('fensterwarm', '#ffb765', leucht=1.6); fr = mat('fensterholz9', '#d8d2c4', .5)
    for x in (-3.3, -1.15, 1.15, 3.3): box((.95, .06, 1.35), (x, 6.33, 2.0), wl if x in (-3.3, 1.15) else mat('fensteraus', '#121a28', .05, lack=1.), 0); [box(q, l_, fr, .008) for q, l_ in (((.06, .10, 1.45), (x-.5, 6.3, 2.)), ((.06, .10, 1.45), (x+.5, 6.3, 2.)), ((1.06, .10, .07), (x, 6.3, 2.70)), ((1.16, .20, .07), (x, 6.27, 1.30)), ((.04, .08, 1.35), (x, 6.3, 2.0)))]
    for x in (-2.25, 2.35): schlauch([(x, 5.4, 0), (x, 5.4, 3.0), (x, 5.2, 3.25), (x, 4.9, 3.28)], .04, sw); kugel(.13, (x, 4.85, 3.2), mat('laterne', '#ffd08a', leucht=12.), sub=3); punkt('laternenlicht', (x, 4.8, 3.0), 130, (1, .74, .42), .12)
    welt('#26365c', .45); flaechenlicht('strassenlicht', (-2.4, -2.6, 3.6), (0, .3, .6), 1.4, 230, (1, .82, .60)); flaechenlicht('kante', (2.6, 1.8, 2.8), (0, .6, .8), 1., 90, (.55, .70, 1.))
    kamera([(1, (.10, -3.35, .80), (0, 0, .47)), (t.N, (.02, -2.65, .74), (0, 0, .48))], 40)
def s9b(t):
    import bpy; pu = mat('hausputz', '#d9a869', .9, relief=.5, korn=3.5, fleck=.45, fleck_farbe='#b98650'); fr = mat('rahmen9b', '#efe8d8', .5, relief=.1, korn=30); rl = mat('rollladen', '#7c8f86', .5, relief=.1, korn=12); wl = mat('hausfenster', '#ffc873', .3, leucht=1.3); dk = mat('hausdunkel', '#1a1512', .8); zl = kacheln('sockelstein', '#8d8377', '#a19686', '#5f584f', .42, .20, 'xz', .85, .5)
    W_ = [(-1.25, 3.05), (1.25, 3.05)]; w, h = 1.10, 1.30; ge = lambda x, z: any(abs(x-a) < w/2 and abs(z-b) < h/2 for a, b in W_)
    xs = [-3.2, -1.8, -.70, .70, 1.8, 3.2]; zs = [0, 2.4, 3.7, 4.9]                          # wall with real window openings 22 cm deep
    mauer = []
    for i in range(5):
        for j in range(3):
            if j == 1 and i in (1, 3): continue
            if j == 0 and i == 2: continue
            mauer.append(box((xs[i+1]-xs[i], .4, zs[j+1]-zs[j]), ((xs[i]+xs[i+1])/2, .2, (zs[j]+zs[j+1])/2), pu, 0))
    zusammen(mauer, 'mauer')
    box((6.42, .06, .55), (0, -.02, .275), zl, 0) if False else [box((2.5, .06, .55), (s*1.95, -.02, .275), zl, .01) for s in (-1, 1)]
    for x, z in W_:
        box((w, .02, h), (x, .22, z), wl, 0); [box(q, l_, fr, .01) for q, l_ in (((.07, .06, h), (x-w/2+.035, .18, z)), ((.07, .06, h), (x+w/2-.035, .18, z)), ((w, .06, .07), (x, .18, z-h/2+.035)), ((.05, .05, h), (x, .185, z)), ((w, .05, .04), (x, .185, z+.18)), ((w+.24, .22, .08), (x, -.05, z-h/2-.04)))]; [box((.12, .06, h+.24), (x+s*(w/2+.06), -.03, z), fr, .012) for s in (-1, 1)]; box((w+.30, .10, .16), (x, -.04, z+h/2+.08), fr, .015)
        for s in (-1, 1): flaeche(lambda u, v, s=s: (x+s*(w/2-.09-.17*u-.02*math.sin(v*4)), .195+.012*math.sin(u*28), z-h/2+.05+(h-.1)*v), 40, 10, stoff('gardine', '#f3ead6'), 'gardine')
        n = 26; S_ = [box((w-.03, .016, h/n*.94), (0, 0, -(i+.5)*h/n), rl, .006) for i in range(n)]+[box((w-.02, .03, .05), (0, 0, -h-.02), rl, .008)]; g = gruppe(S_, name='laden'); d = .05 if x > 0 else 0; mu = t.wort('müde')
        bahn_key(g, 'location', lambda f, x=x, z=z, d=d: (x, .10, z+h/2+h*(.80-.40*st(-6+d*40, mu+6+d*40, f)+.0+.012*math.sin(f*1.1)*(1 if f < mu+6 else 0))), t.N); box((w+.02, .26, h*.9), (x, .16, z+h/2+.1+h*.45+.05), pu, 0)
    # door = small mouth, step, lamp
    box((1.42, .1, 2.4), (0, .36, 1.2), pu, 0); box((.98, .06, 1.62), (0, .28, .99), mat('haustuer', '#5b2c22', .45, lack=.4, relief=.15, korn=20), .01); [box((.32, .03, .56), (s*.22, .245, z), mat('tuerfeld', '#6d382b', .45, lack=.4), .012) for s in (-1, 1) for z in (.62, 1.34)]; kugel(.03, (.40, .22, .98), M('messing'), sub=3); [box((.12, .34, 1.80), (s*.56, .12, .90), fr, .01) for s in (-1, 1)]; box((1.40, .46, .14), (0, .08, 1.86), fr, .02); box((1.42, .1, .5), (0, .2, 2.18), pu, 0); box((1.5, .7, .18), (0, -.20, .09), M('beton'), .02)
    kugel(.10, (0, -.18, 2.12), mat('hauslampe', '#ffd79a', leucht=8.), sub=3); punkt('hauslicht', (0, -.36, 2.10), 26, (1, .72, .40), .08)
    zi = mat('dachziegel', '#8e4030', .75, relief=.3, korn=8); pr = flaeche(lambda u, v: ((u-.5)*.30, -.35*v, .040*math.sin(u*math.pi)+.03*(1-v)), 10, 4, zi, 'ziegel'); pr.modifiers.new('d', 'SOLIDIFY').thickness = .012; rng = random.Random(3); K = [pr]
    for j in range(9):
        for i in range(23): o = bpy.data.objects.new('ziegel', pr.data); o.modifiers.new('d', 'SOLIDIFY').thickness = .012; bpy.context.scene.collection.objects.link(o); o.location = (-3.35+i*.305+rng.uniform(-.008, .008), -.42+j*.22, 4.95+j*.25); o.rotation_euler = (math.radians(48)+rng.uniform(-.03, .03), rng.uniform(-.03, .03), rng.uniform(-.03, .03))
    pr.hide_render = True; box((7., 2.3, .05), (0, .62, 5.95), dk, 0).rotation_euler.x = math.radians(48.6); schlauch([(-3.5, -.52, 4.90), (3.5, -.52, 4.90)], .075, mat('regenrinne', '#8b6a4a', .5, metall=.6)); schlauch([(3.0, -.50, 4.86), (3.0, -.10, 4.55), (3.0, -.07, .1)], .05, mat('regenrinne'))
    L_ = Laub(2600, seed=9); X = L_.P.copy(); r = np.random.default_rng(4); n = len(X); L_.P = np.stack([-2.75+np.abs(r.normal(0, .42, n))*np.where(r.uniform(size=n) < .8, -.6, 1.2), -.06-r.uniform(0, .10, n), r.beta(1.2, 1.5, n)*4.6], 1); L_.g *= 1.2; L_.nah *= 0; L_.k = r.uniform(1.9, 2.6, n); pro_bild(lambda f: L_.lage(f/FPS, .25, 0.))
    m, nt, p, N, L = _neu('hhimmel'); tc = N('ShaderNodeTexCoord'); se = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], se.inputs[0]); mr = N('ShaderNodeMapRange'); mr.inputs['From Max'].default_value = 14; L(se.outputs['Z'], mr.inputs[0]); rp = N('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (*rgb('#f0a274'), 1); rp.color_ramp.elements[1].color = (*rgb('#3f5a8c'), 1); L(mr.outputs[0], rp.inputs[0]); em = N('ShaderNodeEmission'); L(rp.outputs[0], em.inputs[0]); L(em.outputs[0], next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0]); kern._mesh('hh', [(-20, 14, -2), (20, 14, -2), (20, 14, 20), (-20, 14, 20)], [(0, 1, 2, 3)], m, False); box((30, 20, .1), (0, -5, -.05), mat('gehweg', '#77706a', .8, relief=.4, korn=6, fleck=.4), 0)
    welt('#8496c4', .55); flaechenlicht('abend9', (-6, -7, 6.5), (0, 0, 2.6), 2.6, 950, (1, .78, .56)); kamera([(1, (.35, -9.0, 2.0), (0, 0, 2.50)), (t.N, (.18, -8.2, 2.1), (0, 0, 2.52))], 44)
def s9c(t):
    """cappuccino from above; unit = 10 cm"""
    holzplatte(); po = mat('porzellan', '#f4f1ea', .14, lack=.8); bl = mat('porzellanrand', '#2f6f8f', .2, lack=.8); dreh([(0, 0), (.42, 0), (.46, .03), (.70, .085), (.76, .105), (.765, .115), (.75, .12), (.68, .105), (.45, .055), (.33, .045), (0, .045)], po, 128, 'untertasse'); dreh([(.752, .108), (.767, .108), (.767, .119), (.752, .1205)], bl, 128, 'streif'); z0 = .05
    dreh([(0, z0), (.24, z0), (.26, z0+.03), (.36, z0+.14), (.44, z0+.33), (.475, z0+.56), (.480, z0+.58), (.465, z0+.585), (.445, z0+.56), (.41, z0+.33), (.33, z0+.17), (0, z0+.08)], po, 128, 'tasse'); H = schlauch([(.455, -.02, z0+.48), (.60, -.02, z0+.52), (.70, -.02, z0+.42), (.64, -.02, z0+.26), (.42, -.02, z0+.20)], .042, po, [1.1, 1, 1, 1, 1.2])
    m, nt, p, N, L = _neu('schaum'); g = N('ShaderNodeNewGeometry'); s = N('ShaderNodeVectorMath'); s.operation = 'LENGTH'; mu = N('ShaderNodeVectorMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = (1, 1, 0); L(g.outputs['Position'], mu.inputs[0]); L(mu.outputs[0], s.inputs[0]); z = N('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 7; z.inputs['Detail'].default_value = 5; L(g.outputs['Position'], z.inputs['Vector']); a = N('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .07; L(z.outputs[0], a.inputs[0]); L(s.outputs['Value'], a.inputs[2]); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .385; e[0].color = (*rgb('#f7ecd8'), 1); e[1].position = .43; e[1].color = (*rgb('#9a5a2a'), 1); L(a.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .5; v = N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 60; L(g.outputs['Position'], v.inputs['Vector']); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .25; b.inputs['Distance'].default_value = .006; L(v.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    zs = z0+.53; flaeche(lambda u, v: (.443*v*math.cos(2*math.pi*u), .443*v*math.sin(2*math.pi*u), zs+.012*(1-v**4)), 96, 30, m, 'kaffee', True); kk = mat('kakao', '#5f3014', .75, relief=.5, korn=60); be = t.wort('beleidigt'); pr = lambda f: st(be-4, be+12, f)
    def strich(P0, P1, r_, name):                                                    # flat stroke of cocoa, two shapes
        def netz(P): P = np.array(P, float); k = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; Q = np.stack([-T[:, 1], T[:, 0]], 1); W_ = r_*np.sqrt(np.clip(1-np.linspace(-1, 1, k)**6, .02, 1)); return np.concatenate([np.stack([P[:, 0]+Q[:, 0]*W_*q, P[:, 1]+Q[:, 1]*W_*q, zs+.012*(1-(np.hypot(P[:, 0], P[:, 1])/.443)**4)+.0045*(1-q*q)+.0012], 1) for q in np.linspace(-1, 1, 7)])
        A, B = netz(P0), netz(P1); k = len(P0); o = kern._mesh(name, A, [(q*k+i, q*k+i+1, (q+1)*k+i+1, (q+1)*k+i) for q in range(6) for i in range(k-1)], kk); pro_bild(lambda f: setze(o, A*(1-pr(f))+B*pr(f)))
    x = np.linspace(-1, 1, 30); [strich([(s*.145+.036*q, .085) for q in x], [(s*.145+.036*q, .078) for q in x], .040, 'auge') for s in (-1, 1)]; strich([(.150*q, -.125-.012*(1-q*q)) for q in x], [(.140*q, -.180+.075*(1-q*q)) for q in x], .017, 'mund'); [strich([(s*.145+.075*q, .185+.010*(1-q*q)) for q in x], [(s*.145+.075*q, .172-s*q*.034+.008*(1-q*q)) for q in x], .013, 'braue') for s in (-1, 1)]
    st_ = M('stahl'); q = schlauch([(-.62, -.55, .15), (-.35, -.66, .125), (0, -.66, .118), (.30, -.62, .125)], .018, st_, [1, .8, .9, 1.4]); kugel(1, (-.70, -.50, .16), st_, (.12, .075, .018), 4).rotation_euler.z = 2.6; ke = mat('keks', '#c98d4c', .85, relief=.8, korn=22, fleck=.5); box((.24, .15, .05), (.50, .42, .155), ke, .02).rotation_euler = (.1, .06, .6)
    welt('#ffe6c8', .4); flaechenlicht('lampe9', (-1.6, 1.4, 2.2), (0, 0, .5), .8, 85, (1, .88, .70)); kam(t, [(1, (.12, -1.35, 2.75), (.02, -.05, .5)), (t.N, (.04, -1.0, 2.35), (.0, -.05, .5))], 48)
# ================================================================= the cloth
def tuchlauf(N, rutsch, H=None):
    """own cloth solver (position based), in the frame of the machine; result cached. The front half falls over the face, on `rutsch` it slides to the right and frees one knob"""
    p = f'{ZW}/tuch2_{N}_{rutsch}.npy'
    if os.path.exists(p): return np.load(p)
    nu, nv = 73, 97; W_, L_ = .90, 1.20; dx, dy = W_/(nu-1), L_/(nv-1); X, Y = np.meshgrid(np.linspace(-W_/2, W_/2, nu)+.05, np.linspace(.575, .575-L_, nv), indexing='ij'); r = np.random.default_rng(1); from scipy.ndimage import gaussian_filter as gf; Z = np.full(X.shape, .884)+gf(r.standard_normal(X.shape), 5)*.06
    c = np.clip((-Y-.02)/.30, 0, 1); Z = Z+.10*c-.30*np.clip(-Y-.28, 0, 1); P = np.stack([X, Y, Z], -1); Q = P.copy(); dt = 1/FPS/6
    def front(x, z):                                                              # how far the front stands out
        h = np.where(z > .70, .012, .003); d = np.hypot(x, z-MZ); h = np.maximum(h, .046*np.clip((.250-d)/.018, 0, 1)); h = np.maximum(h, .062*np.clip((.052-np.abs(z-MZ))/.012, 0, 1)*np.clip((.028-np.abs(x-.206))/.010, 0, 1))
        for s in (-1, 1): k = np.hypot(x-s*KX, z-KZ-.026); h = np.maximum(h, np.maximum(.050*np.clip((.044-k)/.012, 0, 1), .026*np.clip((.080-k)/.014, 0, 1)))
        return h+.005
    def stoss(P, Q, mu, haft=0.):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; m = .005; a = .301+m; o = .868+m; hf_ = front(x, z); tie = np.stack([a-np.abs(x), y+hf_, o-z], -1); inn = (tie.min(-1) > 0) & (y < .585); w = tie.argmin(-1); q = P.copy()
        for i, n in ((0, None), (1, None), (2, None)):
            k = inn & (w == i)
            if i == 0: q[..., 0] = np.where(k, np.sign(x)*a, q[..., 0])
            if i == 1: q[..., 1] = np.where(k, -hf_, q[..., 1])
            if i == 2: q[..., 2] = np.where(k, o, q[..., 2])
        b = q[..., 2] < .006; q[..., 2] = np.maximum(q[..., 2], .006); k = (inn | b)[..., None]; d = P-Q; ax = np.eye(3)[w]; ta = d-ax*(d*ax).sum(-1, keepdims=True); tl_ = np.linalg.norm(ta, axis=-1, keepdims=True); return np.where(k, q-np.where(tl_ < haft, 1., mu)*ta, q)
    ed = [((slice(None, -1), slice(None)), (slice(1, None), slice(None)), dx, 1.), ((slice(None), slice(None, -1)), (slice(None), slice(1, None)), dy, 1.), ((slice(None, -1), slice(None, -1)), (slice(1, None), slice(1, None)), math.hypot(dx, dy), .25), ((slice(1, None), slice(None, -1)), (slice(None, -1), slice(1, None)), math.hypot(dx, dy), .25), ((slice(None, -2), slice(None)), (slice(2, None), slice(None)), 2*dx, .05), ((slice(None), slice(None, -2)), (slice(None), slice(2, None)), 2*dy, .05)]; aus = []
    for f in range(-5, N+2):
        sl = st(rutsch-3, rutsch+3, f)*(1-st(rutsch+17, rutsch+24, f))
        for _ in range(6):
            v = (P-Q)*.990; v = np.clip(v, -.012, .012); Q = P.copy(); P = P+v; P[..., 2] -= 9.81*dt*dt; P[..., 0] += .0*sl*dt*dt
            if f > 0: P[..., 0] += .00012*math.sin(f*1.7)
            for _ in range(22):
                for a, b, L0, k in ed:
                    for g in (0, 1):                                                          # two colours along the edge direction
                        ax = 0 if a[0] != slice(None) else 1; A = P[a]; B = P[b]; d = B-A; l = np.linalg.norm(d, axis=-1, keepdims=True); c = d*(1-L0/np.maximum(l, 1e-9))*.5*k; ma_ = np.zeros(A.shape[:2]+(1,)); st2 = 2 if L0 < 1.6*max(dx, dy) else 4
                        idx = np.arange(A.shape[ax]); ma2 = ((idx//(st2//2)) % 2 == g).astype(float); ma_ = ma_+(ma2[:, None, None] if ax == 0 else ma2[None, :, None]); P[a] += c*ma_; P[b] -= c*ma_
                P = stoss(P, Q, 0.)
            P[..., 1] = np.minimum(P[..., 1], .585); hz = np.abs(X[:, 0]) < .30; P[hz, 0, 1] = .575; P[hz, 0, 2] = .874; P[hz, 0, 0] = X[hz, 0]+.235*st(rutsch-2, rutsch+22, f+_/6)
            P = stoss(P, Q, .6*(1-sl)+.30*sl, .0011*(1-sl)+.0002*sl)
            if f >= rutsch-3: g0 = lambda q: .235*st(rutsch-2, rutsch+22, q); o_ = (Q[..., 2] > .862) & (Q[..., 1] > .0) & (np.abs(Q[..., 0]) < .285); P[o_] = Q[o_]+np.array([g0(f+(_+1)/6)-g0(f+_/6), 0, 0])       # the part on the lid creeps to the right with the shaking and stops
            if f < rutsch-3: h_ = (np.abs(P[..., 0]-.24) < .10) & (np.abs(P[..., 1]-.22) < .12) & (P[..., 2] > .85); P[h_] = Q[h_]       # hands press it down
        if f >= 0: aus.append(P.astype('f4').copy())
    np.save(p, np.array(aus)); return np.array(aus)
def s10(t):
    import bpy; ru = t.wort('beobachtet'); raum(t); ma_ = maschine(t, .55, licht=2.2, dreh_v=12); A = tuchlauf(t.N, ru); nu, nv = A.shape[1:3]; F = [(i*nv+j, (i+1)*nv+j, (i+1)*nv+j+1, i*nv+j+1) for i in range(nu-1) for j in range(nv-1)]
    m = stoff('geschirrtuch', '#efe7d6', 0., 700); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); at = N('ShaderNodeAttribute'); at.attribute_name = 'farbe'; L(at.outputs['Color'], p.inputs['Base Color']); tl = N('ShaderNodeBsdfTranslucent'); L(at.outputs['Color'], tl.inputs[0]); mx = N('ShaderNodeMixShader'); mx.inputs[0].default_value = .42; L(p.outputs[0], mx.inputs[1]); L(tl.outputs[0], mx.inputs[2]); L(mx.outputs[0], next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0])
    o = kern._mesh('tuch', A[0].reshape(-1, 3), F, m); c = np.tile(np.array([*rgb('#efe7d6'), 1.]), (nu, nv, 1)); ro = np.array([*rgb('#b8322f'), 1.]); [c.__setitem__((slice(a, b), slice(None)), ro) for a, b in ((4, 6), (8, 9), (nu-6, nu-4), (nu-9, nu-8))]; [c.__setitem__((slice(None), slice(a, b)), ro) for a, b in ((nv-7, nv-4), (nv-10, nv-9), (4, 7))]; at_ = o.data.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); at_.data.foreach_set('color', c.astype('f4').ravel()); o.modifiers.new('g', 'SUBSURF').render_levels = 1; o.parent = ma_
    pro_bild(lambda f: setze(o, A[min(len(A)-1, max(0, f))].reshape(-1, 3)))
    h, e = lena(t, (.625, .14), -78, 11, .7); wi = t.wort('wirst')
    with Mo.batch(h):
        Mo.set_pose(h, 'haende_tisch', 0, table=.876, lean=17); Mo.set_pose(h, 'abwehr', wi-6, blend=14); Mo.emotion(h, 'besorgt', 0); Mo.emotion(h, 'aengstlich', wi-6, blend=8); Mo.look(h, (.05, -.05, .80), 0, head=.6); Mo.look(h, (-.1, -.1, .55), wi, head=.6, blend=6)
    flaechenlicht('gesicht', (.0, -1.0, 1.75), e, .5, 6, (1, .85, .62)); kam(t, [(1, (.17, -2.10, .84), (.16, 0, .82)), (wi, (.13, -1.80, .80), (.12, 0, .74)), (ru+2, (.03, -1.28, .72), (.03, 0, .53)), (t.N, (0, -1.10, .68), (.0, 0, .515))], 34)
