"""Big foot (MakeHuman CC0 body, right-sized: 25 cm) with a modelled sole and toes that can curl and spread, and a white feather built from single barbs.
Foot space after `fuss()`: sole looks to -Y, toes up (+Z), heel at z=0, leg goes back (+Y). Metres."""
from kern import *
import kern, math, random
import numpy as np
ZEHEN = {1: 2, 2: 3, 3: 3, 4: 3, 5: 3}
G = 1.0
def _gauss(d, s): return np.exp(-(d/s)**2)
def fuss(who=0., seite='L', loc=(0, 0, 0)):
    """returns dict(rig, body, w=world matrix function for sole points). seite L = big toe on the left of the picture"""
    import bpy, bmesh, human as H; from mathutils import Vector, Matrix
    h = H.Human('fuss', macro=dict(gender=who, age=.5, muscle=.5, weight=.52, height=.5, proportions=.6)); S = '.'+seite; W = h.W[:13380]; ob = h.body
    ix = [i for i, b in enumerate(h.bones) if b.endswith(S) and any(q in b for q in ('toe', 'foot', 'lowerleg'))]; weg = W[:, ix].sum(1) < .5
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(weg)[0]], context='VERTS'); bm.to_mesh(ob.data); bm.free()
    m = ob.modifiers['subsurf']; m.levels = m.render_levels = 4
    with bpy.context.temp_override(object=ob, active_object=ob): bpy.ops.object.modifier_move_to_index(modifier='subsurf', index=0); bpy.ops.object.modifier_apply(modifier='subsurf')
    me = ob.data; n = len(me.vertices); v = np.empty(n*3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3).astype('f8'); no = np.empty(n*3, 'f4'); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
    B = h.rig.data.bones; J = {k: [np.array(B[f'toe{k}-{j}{S}'].head_local) for j in range(1, ZEHEN[k]+1)]+[np.array(B[f'toe{k}-{ZEHEN[k]}{S}'].tail_local)] for k in ZEHEN}; gn = {g.index: g.name for g in ob.vertex_groups}
    zw = np.zeros((n, 6)); fw = np.zeros(n)
    for i, q in enumerate(me.vertices):
        for g in q.groups:
            nm = gn[g.group]
            if nm.startswith('toe') and nm.endswith(S): zw[i, int(nm[3])] += g.weight
            elif nm == 'foot'+S: fw[i] += g.weight
    unten = np.clip((-no[:, 2]-.1)/.6, 0, 1); x, y, z = v.T; hx = np.median(x[(y > -.03) & (z < .03)]); d = np.zeros(n); rosa = np.zeros(n); falte = np.zeros(n)
    sgn = 1 if seite == 'L' else -1; u = (x-hx)*sgn                                   # u: + = outside
    # pads: toe berries, ball under big toe, ball row, heel, outer edge; arch goes in
    for k in ZEHEN:
        a = J[k][-2]*.35+J[k][-1]*.65; r = .0105 if k == 1 else .0072; q = np.hypot(x-a[0], (y-a[1])*.9); g = _gauss(q, r)*unten*zw[:, k]; d += (.0030 if k == 1 else .0032)*g; rosa += 1.0*g
        c = J[k][1] if k > 1 else J[k][1]*.75+J[k][0]*.25; e = _gauss((y-c[1]-(.0008 if k == 1 else .001)+.8*(x-c[0])**2/.02), .0011)*np.clip(zw[:, k]*1.5-.3, 0, 1)*unten; d -= .0010*e; falte += .8*e
        b = J[k][0]*.72+J[k][1]*.28; e = _gauss(y-b[1]+.0012-(0 if k > 1 else .001), .0016)*np.clip(1-np.abs(x-b[0])/(.014 if k == 1 else .009), 0, 1)**.6*unten; d -= .0016*e; falte += 1.*e
    p1 = J[1][0]; pad = _gauss(np.hypot((x-p1[0]-.002*sgn)/.9, y-p1[1]-.012), .021)*unten; d += .0030*pad; rosa += .75*pad
    for k, s, t in ((2, .014, .0013), (3, .014, .0013), (4, .014, .0014), (5, .015, .0022)): c = J[k][0]; q = _gauss(np.hypot(x-c[0], (y-c[1]-.013)), s)*unten; d += t*q; rosa += .5*q
    fer = _gauss(np.hypot((x-hx)/.95, (y+.012)), .031)*unten; d += .0012*fer; rosa += .75*_gauss(np.hypot((x-hx)/.95, (y+.010)), .029)*unten
    aus = _gauss(u-.022, .013)*_gauss(y+.075, .04)*unten; d += .0012*aus; rosa += .28*aus; bogen_ = _gauss(u+.013, .017)*_gauss(y+.075, .035)*unten; d += .0045*bogen_*(-no[:, 2]*0-1)*-.0; rosa -= .35*bogen_
    # long creases of the sole (points on the sole: u outwards, y); thin wandering folds
    L = [([(-.024, -.112), (-.012, -.098), (-.004, -.082), (.000, -.062), (.001, -.046)], .0011, .0010), ([(-.021, -.118), (-.004, -.114), (.010, -.112), (.024, -.106)], .0010, .0007), ([(.004, -.120), (.008, -.106), (.012, -.088), (.013, -.070)], .0009, .0007), ([(-.018, -.090), (-.010, -.078), (-.008, -.062)], .0008, .0006),
         ([(-.022, -.043), (-.008, -.038), (.008, -.039), (.022, -.044)], .0009, .0005), ([(-.020, -.052), (-.006, -.047), (.010, -.049)], .0008, .0004), ([(.012, -.100), (.022, -.092), (.030, -.086)], .0008, .0005), ([(.006, -.060), (.016, -.055), (.024, -.054)], .0008, .0004), ([(-.020, -.076), (-.010, -.070), (.002, -.070)], .0007, .0004)]
    for P, w, t in L:
        c = np.array(P); T = np.linspace(0, 1, 60); tt = np.linspace(0, 1, len(c)); from scipy.interpolate import CubicSpline; C = CubicSpline(tt, c)(T); C += .0004*np.sin(T*23+w*9e4)[:, None]; q = np.sqrt((u[:, None]-C[:, 0])**2+(y[:, None]-C[:, 1])**2); i = q.argmin(1); q = q.min(1); fade = np.sin(np.pi*np.clip(T[i], .04, .96))**.5; e = _gauss(q, w)*unten*fade; d -= t*e; d += t*.35*_gauss(q-2.4*w, w*1.2)*unten*fade; falte += .75*e*(t/.0008)
    d *= np.clip(fw*2+zw.sum(1)*2, 0, 1); v2 = v+no*d[:, None]; me.vertices.foreach_set('co', v2.astype('f4').ravel())
    for nm, w in (('rosa', rosa), ('falte', falte), ('sohle', np.clip((-no[:, 2]+.15)/.5, 0, 1)*np.clip((.052-z)/.02, 0, 1))): a = me.attributes.new(nm, 'FLOAT', 'POINT'); a.data.foreach_set('value', np.clip(w, 0, 1.4).astype('f4'))
    a = me.attributes.new('ruhe', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', v.astype('f4').ravel()); me.update(); me.materials.clear(); me.materials.append(sohlenhaut())
    # stand it up: sole to the camera, heel on z = 0, middle of the ball at x = 0
    f0 = v2[v2[:, 2] < .06]; hz = f0[:, 1].max(); s = .250/(f0[:, 1].max()-f0[:, 1].min()); mitte = (f0[:, 0].min()+f0[:, 0].max())/2; R = Matrix.Rotation(-math.pi/2, 4, 'X'); basis = Matrix.Translation(loc) @ Matrix.Scale(s, 4) @ R @ Matrix.Translation((-mitte, -hz, 0))
    piv = bpy.data.objects.new('fussdreh', None); bpy.context.scene.collection.objects.link(piv); piv.location = loc; bpy.context.view_layer.update(); h.rig.parent = piv; h.rig.matrix_parent_inverse = Matrix(); h.rig.matrix_world = basis; bpy.context.view_layer.update(); h.rig.matrix_local = piv.matrix_world.inverted() @ basis
    naegel(h, ob, v2, no, J, zw, S); return dict(h=h, rig=h.rig, body=ob, piv=piv, S=S, J=J, basis=basis, x0=mitte, s=s, hz=hz)
def naegel(h, ob, v, no, J, zw, S):
    pass                                                    # nails are on the far side, only seen from above; painted in the material would not be visible in any shot
def sohlenhaut():
    import bpy
    if 'sohlenhaut' in kern._M: return kern._M['sohlenhaut']
    m = bpy.data.materials.new('sohlenhaut'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); p.subsurface_method = 'BURLEY'
    def at(n, s='Fac'): a = N('ShaderNodeAttribute'); a.attribute_name = n; return a.outputs[s]
    def ma(op, a, b=None, c=None, clamp=False):
        q = N('ShaderNodeMath'); q.operation = op; q.use_clamp = clamp
        for i, w in enumerate((a, b, c)):
            if w is None: continue
            if isinstance(w, (int, float)): q.inputs[i].default_value = w
            else: L(w, q.inputs[i])
        return q.outputs[0]
    def mix(f, a, b, typ='MIX'):
        q = N('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = typ; I = [i for i in q.inputs if i.type == 'RGBA'][:2]
        if isinstance(f, (int, float)): q.inputs[0].default_value = f
        else: L(f, q.inputs[0])
        for i, w in zip(I, (a, b)):
            if isinstance(w, str): i.default_value = (*rgb(w), 1)
            else: L(w, i)
        return next(o for o in q.outputs if o.type == 'RGBA')
    ru = at('ruhe', 'Vector')
    def noise(sc, det=3, v=ru): q = N('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = sc; q.inputs['Detail'].default_value = det; L(v, q.inputs['Vector']); return q.outputs[0]
    n1 = noise(38); n2 = noise(150); n3 = noise(900, 2); so = at('sohle'); ro = at('rosa'); fa = at('falte')
    c = mix(so, '#e6b192', '#f3c6ab'); c = mix(ma('MULTIPLY_ADD', ro, .62, ma('MULTIPLY', ma('SUBTRACT', n1, .5), .9), clamp=True), c, '#e88f7c'); c = mix(ma('MULTIPLY', ma('SUBTRACT', n2, .48, clamp=True), 1.5, clamp=True), c, '#e39a83'); c = mix(ma('MULTIPLY', fa, .55, clamp=True), c, '#c4604f'); L(c, p.inputs['Base Color'])
    # friction ridges: warped bands about .55 mm apart, only on the sole, plus fine cross lines
    mp = N('ShaderNodeVectorMath'); mp.operation = 'ADD'; w = N('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 42; w.inputs['Detail'].default_value = 1; L(ru, w.inputs['Vector']); sc = N('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = .022; L(w.outputs['Color'], sc.inputs[0]); L(ru, mp.inputs[0]); L(sc.outputs[0], mp.inputs[1])
    wv = N('ShaderNodeTexWave'); wv.bands_direction = 'Y'; wv.inputs['Scale'].default_value = 340; wv.inputs['Distortion'].default_value = 1.2; wv.inputs['Detail'].default_value = 0; L(mp.outputs[0], wv.inputs['Vector']); vo = N('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 230; L(mp.outputs[0], vo.inputs['Vector']); ri = ma('MULTIPLY', wv.outputs['Fac'], .55); zell = ma('MULTIPLY', ma('MINIMUM', vo.outputs[0], .12), 5.)
    hh = ma('ADD', ma('MULTIPLY', so, ri), ma('ADD', ma('MULTIPLY', zell, .8), ma('MULTIPLY', n2, .8))); b = N('ShaderNodeBump'); b.inputs['Strength'].default_value = .55; b.inputs['Distance'].default_value = .00022; L(hh, b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    I = p.inputs; L(ma('MULTIPLY_ADD', n1, .18, .38), I['Roughness']); I['Subsurface Weight'].default_value = .3; I['Subsurface Radius'].default_value = (1, .3, .15); I['Subsurface Scale'].default_value = .006; I['Coat Weight'].default_value = .12; I['Coat Roughness'].default_value = .35; kern._M['sohlenhaut'] = m; return m
def zehen(F, f, curl=0., spread=0., je=None):
    """keys the toes at frame f. curl -1 (stretched back) .. 1 (clawed), spread 0..1; je = {toe: (curl, spread)}"""
    from mathutils import Matrix, Vector
    for k, n in ZEHEN.items():
        c, s = (je or {}).get(k, (curl, spread))
        for j in range(1, n+1):
            pb = F['rig'].pose.bones[f"toe{k}-{j}{F['S']}"]; B = pb.bone.matrix_local.to_3x3(); w = c*({1: 38, 2: 30}[j] if k == 1 else {1: 22, 2: 46, 3: 28}[j]) if c > 0 else c*({1: 40, 2: 8}[j] if k == 1 else {1: 34, 2: 6, 3: 4}[j])
            R = Matrix.Rotation(math.radians(w), 3, 'X'); q = {1: -15, 2: -4, 3: 2, 4: 8, 5: 17}[k]*s*(1 if F['S'] == '.L' else -1) if j == 1 else 0
            R = Matrix.Rotation(math.radians(q), 3, 'Z') @ R; pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (B.inverted() @ R @ B).to_quaternion(); pb.keyframe_insert('rotation_quaternion', frame=f)
def sohlenpunkte(F, frame=None):
    """function (x, z) -> (point on the sole, normal) in world space, from the rest pose"""
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ev = F['body'].evaluated_get(dg); me = ev.to_mesh(); M_ = F['body'].matrix_world; bv = BVHTree.FromPolygons([M_ @ q.co for q in me.vertices], [tuple(p.vertices) for p in me.polygons]); ev.to_mesh_clear(); y0 = F['piv'].location.y
    def at(x, z):
        p, n, _, _ = bv.ray_cast(Vector((x, y0-.6, z)), Vector((0, 1, 0)))
        return (p, n if n.y < 0 else -n) if p else (None, None)
    return at
