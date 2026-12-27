"""Große Haverei: der Weg EINES gelben Containers vom brennenden Schiff bis hinter das Hafentor.
Techniken (1 Displacement, 3 Teilchen, 4 PBR, 5 Bump, 6 Stoff, 7 Instanzen, 8 Spiegelung, 9 Nebel/Rauch, 12 IK):
# s1: 1 3 4 5 7 8 9 | s2: 1 3 4 5 7 8 9 | s3: 4 5 12 | s4: 1 3 4 5 7 8 9 | s5: 1 3 4 5 8 9 | s6: 3 4 5 7 8
# s7: 1 3 4 5 6 8 9 | s8: 4 5 | s9: 1 3 4 5 7 8 9 | s10: 3 4 5 7 8 9 | s11: 4 5 7 12"""
from kern import *
import kern, bpy
from mathutils import Vector, Matrix
import motion as Mo
Mo.GRIFF_NEU = True
SEK = lambda f: (f-1)/kern.FPS
GELB = (1., .62, .02); G_ = 9.81
# ================================================================= Knoten kurz schreiben
class K:
    def __init__(s, nt, o): s.nt, s.o = nt, o
    def _m(s, op, *a, clamp=False):
        n = s.nt.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate((s,)+a):
            if isinstance(x, K): s.nt.links.new(x.o, n.inputs[i])
            else: n.inputs[i].default_value = x
        return K(s.nt, n.outputs[0])
    def __add__(s, b): return s._m('ADD', b)
    __radd__ = __add__
    def __mul__(s, b): return s._m('MULTIPLY', b)
    __rmul__ = __mul__
    def __sub__(s, b): return s._m('SUBTRACT', b)
    def __rsub__(s, b): return s*-1+b
    def __truediv__(s, b): return s._m('DIVIDE', b)
    def __pow__(s, b): return s._m('POWER', b)
    def abs(s): return s._m('ABSOLUTE')
    def sin(s): return s._m('SINE')
    def fract(s): return s._m('FRACT')
    def max(s, b): return s._m('MAXIMUM', b)
    def min(s, b): return s._m('MINIMUM', b)
    def exp(s): return s._m('EXPONENT')
    def clamp(s): return s._m('ADD', 0., clamp=True)
    def stufe(s, a, b):
        n = s.nt.nodes.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'; s.nt.links.new(s.o, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return K(s.nt, n.outputs[0])
class Stoff_:
    """kleiner Baukasten um ein Material: Koordinaten, Rauschen, Mischen"""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.nt = s.m.node_tree; s.p = next(q for q in s.nt.nodes if q.type == 'BSDF_PRINCIPLED'); s.out = next(q for q in s.nt.nodes if q.type == 'OUTPUT_MATERIAL')
    def n(s, t, **kw):
        n = s.nt.nodes.new('ShaderNode'+t)
        for k, v in kw.items(): setattr(n, k, v)
        return n
    def l(s, a, b): s.nt.links.new(a.o if isinstance(a, K) else a, b)
    def ort(s, was='Object'): return s.n('TexCoord').outputs[was] if was != 'Position' else s.n('NewGeometry').outputs['Position']
    def teil(s, v): q = s.n('SeparateXYZ'); s.l(v, q.inputs[0]); return [K(s.nt, o) for o in q.outputs]
    def vek(s, x, y, z):
        c = s.n('CombineXYZ')
        for i, a in enumerate((x, y, z)):
            if isinstance(a, K): s.l(a, c.inputs[i])
            else: c.inputs[i].default_value = a
        return c.outputs[0]
    def skal(s, v, f): q = s.n('Mapping'); s.l(v, q.inputs['Vector']); q.inputs['Scale'].default_value = f; return q.outputs[0]
    def rausch(s, v, sc=1., det=3., rough=.55, w=None, verz=0.):
        q = s.n('TexNoise', noise_dimensions='4D' if w is not None else '3D'); s.l(v, q.inputs['Vector']); q.inputs['Scale'].default_value = sc; q.inputs['Detail'].default_value = det; q.inputs['Roughness'].default_value = rough; q.inputs['Distortion'].default_value = verz
        if w is not None:
            if isinstance(w, K): s.l(w, q.inputs['W'])
            else: q.inputs['W'].default_value = w
        return K(s.nt, q.outputs[0])
    def zeit(s, t, tempo=1.):
        v = s.n('Value'); a = v.outputs[0]
        for f in (1, t.N): a.default_value = SEK(f)*tempo; a.keyframe_insert('default_value', frame=f)
        for c in kurven(a): 
            for k in c.keyframe_points: k.interpolation = 'LINEAR'
        return K(s.nt, a)
    def attr(s, name, was='Fac'): q = s.n('Attribute', attribute_name=name); o = q.outputs[was]; return K(s.nt, o) if was == 'Fac' else o
    def farbe(s, c):
        if isinstance(c, str): c = rgb(c)
        q = s.n('RGB'); q.outputs[0].default_value = (*c[:3], 1); return q.outputs[0]
    def misch(s, f, a, b, art='MIX'):
        q = s.n('Mix', data_type='RGBA', blend_type=art); s.l(f, q.inputs[0]) if isinstance(f, K) else setattr(q.inputs[0], 'default_value', f)
        for i, c in ((6, a), (7, b)): s.l(s.farbe(c) if isinstance(c, (str, tuple)) else c, q.inputs[i])
        return q.outputs[2]
    def rampe(s, f, *st):
        q = s.n('ValToRGB'); s.l(f, q.inputs[0]); e = q.color_ramp.elements
        while len(e) < len(st): e.new(.5)
        for i, (p, c) in enumerate(st): e[i].position = p; e[i].color = (*(rgb(c) if isinstance(c, str) else c), 1)
        return q.outputs[0]
    def setz(s, **kw):
        N = dict(farbe='Base Color', rau='Roughness', metall='Metallic', alpha='Alpha', lack='Coat Weight', glas='Transmission Weight', ior='IOR', leucht='Emission Color', kraft='Emission Strength', spec='Specular IOR Level', sheen='Sheen Weight')
        for k, v in kw.items():
            i = s.p.inputs[N[k]]
            if isinstance(v, (K, bpy.types.NodeSocket)): s.l(v, i)
            elif k in ('farbe', 'leucht'): i.default_value = (*(rgb(v) if isinstance(v, str) else v), 1)
            else: i.default_value = v
        return s
    def bump(s, h, st=.4, d=.01): b = s.n('Bump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = d; s.l(h, b.inputs['Height']); s.l(b.outputs[0], s.p.inputs['Normal']); return s
    def leucht_alpha(s, farbe, kraft, alpha):          # unlit card: emission seen through alpha
        e = s.n('Emission'); s.l(farbe, e.inputs[0]); s.l(kraft, e.inputs[1]) if isinstance(kraft, K) else setattr(e.inputs[1], 'default_value', kraft); t = s.n('BsdfTransparent'); m = s.n('MixShader'); s.l(alpha, m.inputs[0]); s.l(t.outputs[0], m.inputs[1]); s.l(e.outputs[0], m.inputs[2]); s.l(m.outputs[0], s.out.inputs[0]); return s.m
def merk(fn):
    def g(*a, **k):
        n = fn.__name__+repr(a)+repr(sorted(k.items()))
        if n not in kern._M: kern._M[n] = fn(*a, **k)
        return kern._M[n]
    return g
_kern_reset = kern.reset
def jedes(fn):
    bpy.app.handlers.frame_change_post.append(lambda sc, dg=None: fn(sc.frame_current)); fn(1)
def grund():            # many transparent cards need more transparent bounces than the kit allows
    jedes(lambda f: setattr(bpy.context.scene.cycles, 'transparent_max_bounces', 40))
def dunst(farbe, D, start=0., hoch=1.):
    """cheap haze: every material fades into one colour with the distance from the camera"""
    c = rgb(farbe)
    for m in bpy.data.materials:
        if not m.use_nodes or m.get('kein_dunst'): continue
        nt = m.node_tree; o = next((q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL' and q.is_active_output), None)
        if not o or not o.inputs[0].links: continue
        cd = nt.nodes.new('ShaderNodeCameraData'); lp = nt.nodes.new('ShaderNodeLightPath'); f = (1-(((K(nt, cd.outputs['View Distance'])-start).max(0.))*(-1/D)).exp())*hoch*K(nt, lp.outputs['Is Camera Ray']); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); mx = nt.nodes.new('ShaderNodeMixShader'); alt = o.inputs[0].links[0].from_socket
        if m.get('karte'): continue
        nt.links.new(f.o, mx.inputs[0]); nt.links.new(alt, mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
def himmel(oben, horizont, unten=None, wolken=.5, kraft=1., t=None, skala=2.2, sonne=None, dunkel=None):
    """painted sky: gradient + cloud noise (also lights the scene). sonne = (direction, colour, strength, width)"""
    w = bpy.data.worlds.new('himmel'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; s = Stoff_.__new__(Stoff_); s.nt = nt; bg = nt.nodes['Background']
    g = s.n('TexCoord').outputs['Generated']; x, y, z = s.teil(g); zz = z.max(.02); v = s.vek(x/(zz+.16), y/(zz+.16), (s.zeit(t, .12) if t else 0.)); n = s.rausch(v, skala*.45, 6, .58, verz=.4)
    h = z.stufe(-.02, .5); c = s.misch(h, horizont, oben); d = dunkel or tuple(q*.45 for q in rgb(oben)); c = s.misch(n.stufe(.42, .68)*z.stufe(.0, .12)*wolken, c, d)
    if sonne:
        L = Vector(sonne[0]).normalized(); dp = (x*L.x+y*L.y+z*L.z).max(0.); c = s.misch((dp**sonne[3])*sonne[2], c, sonne[1])
    c = s.misch(z.stufe(-.02, -.10), c, unten or horizont); s.l(c, bg.inputs[0]); bg.inputs[1].default_value = kraft; return w
def sonne(richtung, kraft=3., farbe=(1, .95, .88), weich=2.):
    d = bpy.data.lights.new('sonne', 'SUN'); d.energy = kraft; d.color = farbe; d.angle = math.radians(weich); o = bpy.data.objects.new('sonne', d); bpy.context.scene.collection.objects.link(o); o.rotation_euler = Vector(richtung).to_track_quat('Z', 'Y').to_euler(); return o
def punkt(loc, kraft, farbe=(1, .42, .1), r=.5):
    d = bpy.data.lights.new('punkt', 'POINT'); d.energy = kraft; d.color = farbe; d.shadow_soft_size = r; o = bpy.data.objects.new('punkt', d); bpy.context.scene.collection.objects.link(o); o.location = loc; o.visible_camera = o.visible_glossy = False; return o
def spot(loc, ziel, kraft, farbe=(1, .95, .85), winkel=40, weich=.4, r=.3):
    d = bpy.data.lights.new('spot', 'SPOT'); d.energy = kraft; d.color = farbe; d.spot_size = math.radians(winkel); d.spot_blend = weich; d.shadow_soft_size = r; o = bpy.data.objects.new('spot', d); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(loc)-Vector(ziel)).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = o.visible_glossy = False; return o
def flackern(l, t, staerke=.35, seed=0):
    e = l.data.energy; jedes(lambda f: setattr(l.data, 'energy', e*(1+staerke*(.6*math.sin(SEK(f)*11+seed)+.4*math.sin(SEK(f)*23.7+seed*3)))))
def objekt(name, me, loc=(0, 0, 0), rot=(0, 0, 0), farbe=None, eltern=None, sc=None):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if farbe: o.color = (*farbe[:3], 1)
    if eltern: o.parent = eltern
    if sc: o.scale = sc
    return o
class Bau:
    """collects many boxes, tubes and surfaces into one mesh with several materials"""
    def __init__(s): s.v, s.f, s.mi, s.m, s.sm = [], [], [], [], []
    def roh(s, v, f, m, glatt=False):
        if m not in s.m: s.m.append(m)
        k = len(s.v); s.v += [tuple(map(float, q)) for q in v]; s.f += [tuple(int(k+i) for i in q) for q in f]; s.mi += [s.m.index(m)]*len(f); s.sm += [glatt]*len(f)
    def kiste(s, g, c, m, rot=None, fase=0.):
        x, y, z = (q/2 for q in g); b = min(fase, x*.9, y*.9, z*.9)
        if b <= 0: v = [(a*x, d*y, e*z) for a in (-1, 1) for d in (-1, 1) for e in (-1, 1)]; f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        else:
            v = []; I = {}
            for a in (-1, 1):
                for d in (-1, 1):
                    for e in (-1, 1): I[a, d, e] = len(v); v += [(a*x, d*(y-b), e*(z-b)), (a*(x-b), d*y, e*(z-b)), (a*(x-b), d*(y-b), e*z)]
            f = []; S = (-1, 1)
            for i in range(3):          # faces, edges, corners
                j, k = (i+1) % 3, (i+2) % 3
                def id_(sg, w): return I[tuple(sg)]+w
                for q in S:
                    P = []
                    for a, d in ((-1, -1), (1, -1), (1, 1), (-1, 1)): g_ = [0]*3; g_[i] = q; g_[j] = a; g_[k] = d; P.append(id_(g_, i))
                    f.append(tuple(P if q > 0 else P[::-1]))
                for a in S:
                    for d in S:
                        P = []
                        for q, w in ((-1, j), (1, j), (1, k), (-1, k)): g_ = [0]*3; g_[i] = q; g_[j] = a; g_[k] = d; P.append(id_(g_, w))
                        f.append(tuple(P if a*d > 0 else P[::-1]))
            for (a, d, e), q in I.items(): f.append((q, q+1, q+2) if a*d*e > 0 else (q, q+2, q+1))
        if rot is not None: R = np.array(rot.to_3x3() if hasattr(rot, 'to_3x3') else rot); v = [R @ np.array(q) for q in v]
        s.roh([np.array(q)+np.array(c) for q in v], f, m)
    def stab(s, a, b, r, m, n=8):
        a, b = Vector(a), Vector(b); q = (b-a).to_track_quat('Z', 'Y'); R = [q @ Vector((r*math.cos(i*2*math.pi/n), r*math.sin(i*2*math.pi/n), 0)) for i in range(n)]
        s.roh([a+x for x in R]+[b+x for x in R], [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], m, True); s.roh([a+x for x in R], [tuple(range(n))[::-1]], m); s.roh([b+x for x in R], [tuple(range(n))], m)
    def feld(s, P, m, glatt=True, kipp=False):           # grid of points [nv][nu][3]
        P = np.asarray(P, float); a, b = P.shape[:2]; f = [(j*b+i, j*b+i+1, (j+1)*b+i+1, (j+1)*b+i) for j in range(a-1) for i in range(b-1)]
        s.roh(P.reshape(-1, 3), [q[::-1] for q in f] if kipp else f, m, glatt)
    def netz(s, name='bau'):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f)
        for m in s.m: me.materials.append(M(m) if isinstance(m, str) else m)
        me.polygons.foreach_set('material_index', s.mi); me.polygons.foreach_set('use_smooth', s.sm); me.update(); return me
    def fertig(s, name='bau', loc=(0, 0, 0), **k): return objekt(name, s.netz(name), loc, **k)
# ================================================================= Meer
@merk
def meer_mat(tief='#12333f', hell='#3a7580', schaum=1., rau=.10):
    s = Stoff_('meer'); p = s.ort('Position'); f = s.attr('schaum'); n = s.rausch(p, 1.1, 5, .65); n2 = s.rausch(p, .16, 3); z = s.teil(p)[2]
    fl = ((f*.9+n2*.6-.36)*schaum).clamp(); a = (fl+n*.9-.72).stufe(.0, .32)*fl.stufe(.04, .35)
    c = s.misch(z.stufe(-1.5, 3.2)*.8, tief, hell); s.setz(farbe=s.misch(a, c, '#cfdce0'), rau=a*.5+rau, ior=1.33, spec=.5); k = s.rausch(p, 1.6, 4, .6); k2 = s.rausch(p, 7., 3, .6); return s.bump(k+k2*.18, .6, .22).m
def meer(t, gr=130, wdh=3, hoehe=3.2, wind=15, klein=.15, chop=1.15, tempo=.9, res=14, m=None, start=20., richtung=0., saat=3, loc=(0, 0, 0)):
    me = bpy.data.meshes.new('meer'); o = objekt('meer', me); d = o.modifiers.new('o', 'OCEAN'); d.geometry_mode = 'GENERATE'; d.repeat_x = d.repeat_y = wdh; d.resolution = d.viewport_resolution = res; d.spatial_size = gr; d.size = 1.; d.wave_scale = hoehe; d.wave_scale_min = klein; d.wind_velocity = wind; d.choppiness = chop; d.wave_alignment = .55; d.wave_direction = richtung; d.random_seed = saat; d.depth = 300; d.use_foam = True; d.foam_layer_name = 'schaum'; d.foam_coverage = .12; d.use_normals = False
    # the generated grid starts at the object's origin corner region: centred by the modifier itself
    for f in (1, t.N): d.time = start+SEK(f)*tempo; d.keyframe_insert('time', frame=f)
    for c in kurven(o):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
    o.location = loc; g = o.modifiers.new('mat', 'NODES'); ng = bpy.data.node_groups.new('mat', 'GeometryNodeTree'); ng.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); a = ng.nodes.new('NodeGroupInput'); b = ng.nodes.new('NodeGroupOutput'); q = ng.nodes.new('GeometryNodeSetMaterial'); q.inputs['Material'].default_value = m or meer_mat(); w = ng.nodes.new('GeometryNodeSetShadeSmooth'); ng.links.new(a.outputs[0], q.inputs[0]); ng.links.new(q.outputs[0], w.inputs[0]); ng.links.new(w.outputs[0], b.inputs[0]); g.node_group = ng
    return o
# ================================================================= Karten: Rauch, Dampf, Flammen, Teilchen
def _karten(n, name, m):
    me = bpy.data.meshes.new(name); me.from_pydata([(0, 0, 0)]*(4*n), [], [(4*i, 4*i+1, 4*i+2, 4*i+3) for i in range(n)]); me.materials.append(m); o = objekt(name, me)
    a = me.attributes.new('uvw', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.tile(np.array([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], 'f4'), (n, 1)).ravel())
    for q in ('alter', 'saat', 'dicht'): me.attributes.new(q, 'FLOAT', 'POINT')
    me.attributes['saat'].data.foreach_set('value', np.repeat(np.arange(n)*7.31 % 50, 4).astype('f4')); o.visible_shadow = False; o.visible_diffuse = False; return o
def rauch(t, name, n, bahn, dauer, r0, r1, unten='#ff7a1e', mitte='#3b3836', oben='#5a5f63', dichte=.8, glut=1.5, glut_bis=.25, saat=1, tempo=.35, vorlauf=8., stark=None, spiegel=True, vor=.8):
    """soft cards along a path. bahn(age 0..1, seed3) -> position, r0..r1 radius, stark(second) = density of a puff born at that time"""
    s = Stoff_(name); s.m['karte'] = 1; v = s.attr('uvw', 'Vector'); x, y, _ = s.teil(v); al = s.attr('alter'); sa = s.attr('saat'); z = s.zeit(t, tempo)
    q = s.vek(x+sa, y+sa*1.7, sa); n1 = s.rausch(q, 1.15, 5, .6, w=z, verz=.6); lt = s.rausch(s.vek(x+sa+.22, y+sa*1.7+.30, sa), 1.15, 3, .6, w=z, verz=.6); r = (x*x+y*y)**.5
    a = ((1-r)*1.25+(n1-.5)*2.1-.12).stufe(.0, .75)*(1-r).stufe(0., .35)*s.attr('dicht')*dichte
    c = s.misch(((n1-lt)*3.+.5+y*.22).clamp(), mitte, oben); g = (1-al/glut_bis).clamp()
    gl = (g*(n1*2.6-.55+y*-.25)).clamp(); c = s.misch(gl, c, unten); m = s.leucht_alpha(c, gl*glut+1., a.clamp()); o = _karten(n, name, m); o.visible_glossy = spiegel; me = o.data; rng = np.random.default_rng(saat); S = rng.uniform(-1, 1, (n, 3)); ph = (np.arange(n)+rng.uniform(0, .8, n))/n; w0 = rng.uniform(-3, 3, n); dw = rng.uniform(-.25, .25, n)
    def fn(f):
        T = SEK(f); u = T/dauer+ph; geb = np.floor(u); a_ = u-geb; b = T-a_*dauer; P = np.array([bahn(a_[i], S[i]) for i in range(n)]); R = (r0+(r1-r0)*a_**.75)*(1+.25*S[:, 0]); W = w0+dw*T*2
        cam = bpy.context.scene.camera
        if cam is None: return
        M_ = np.array(cam.matrix_world.to_3x3()); X, Y = M_[:, 0], M_[:, 1]; zu = np.array(cam.matrix_world.translation)-P; ab_ = np.linalg.norm(zu, axis=1); P = P+zu/ab_[:, None]*np.minimum(R*vor, ab_*.5)[:, None]; co = np.empty((n, 4, 3)); c_, s_ = np.cos(W), np.sin(W)
        for k, (p, q_) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))): co[:, k] = P+R[:, None]*((p*c_-q_*s_)[:, None]*X+(p*s_+q_*c_)[:, None]*Y)
        d = np.clip(a_/.07, 0, 1)*np.clip((1-a_)/.45, 0, 1)*(np.array([stark(q_) for q_ in b]) if stark else 1.)
        me.vertices.foreach_set('co', co.ravel()); me.attributes['alter'].data.foreach_set('value', np.repeat(a_, 4).astype('f4')); me.attributes['dicht'].data.foreach_set('value', np.repeat(d, 4).astype('f4')); me.update()
    o['_f'] = 1; KARTEN.append(fn); return o
KARTEN = []
@merk
def flammen_mat(N, tempo=1.7, kraft=7.):
    class t: pass
    t.N = N; s = Stoff_('flammen'); s.m['karte'] = 1; x, y, _ = s.teil(s.attr('uvw', 'Vector')); y = y*.5+.5; sa = s.attr('saat'); z = s.zeit(t, tempo)
    n1 = s.rausch(s.vek(x*1.1+sa, y*1.25-z, sa), 1.5, 4, .55, verz=.5); n2 = s.rausch(s.vek(x*2.6+sa*2, y*2.-z*1.7, sa), 1.7, 3, .6)
    d = (1-y)*1.05-(x.abs()**1.6)*(y*1.1+.75)+(n1-.5)*2.*(y+.25)+(n2-.5)*.8*(y+.1)-.10; a = d.stufe(.02, .30)*y.stufe(.0, .10)*s.attr('dicht')
    c = s.rampe(d.clamp(), (0, '#a81a02'), (.25, '#ee4a06'), (.55, '#ff8a10'), (.95, '#ffcf52')); return s.leucht_alpha(c, d.clamp()*kraft+1.2, a.clamp()*.92)
def flammen(t, orte, stark=None, kraft=7., name='flammen'):
    """orte = [(x, y, z, width, height), ..] foot of every flame; cards turn to the camera around z"""
    o = _karten(len(orte), name, flammen_mat(t.N, 1.7, kraft)); me = o.data; O = np.array(orte, float); n = len(O)
    def fn(f):
        T = SEK(f); cam = bpy.context.scene.camera
        if cam is None: return
        X = np.array(cam.matrix_world.to_3x3())[:, 0]; k = (stark(T) if stark else 1.); k = np.full(n, k) if np.isscalar(k) else k; h = O[:, 4]*(.25+.75*np.clip(k, 0, 1))*(1+.12*np.sin(T*9+np.arange(n)*2.1)); co = np.empty((n, 4, 3))
        for q, (a, b) in enumerate(((-1, 0), (1, 0), (1, 1), (-1, 1))): co[:, q] = O[:, :3]+X*(a*O[:, 3]/2)[:, None]+np.array([0, 0, 1.])*(b*h)[:, None]
        me.vertices.foreach_set('co', co.ravel()); me.attributes['dicht'].data.foreach_set('value', np.repeat(np.clip(k*1.4, 0, 1), 4).astype('f4')); me.update()
    KARTEN.append(fn); return o
@merk
def tropfen_mat(farbe='#dfeaf0', alpha=.75, leucht=.25): s = Stoff_('tropfen'); s.setz(farbe=farbe, rau=.15, alpha=alpha, leucht=farbe, kraft=leucht); return s.m
_IK = None
def teilchen(n, fn_, m, name='teilchen', eben=1):
    """n small stretched drops in one mesh. fn_(second) -> positions (n,3), velocities (n,3) for direction, radius (n), length factor (n)"""
    import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=eben, radius=1); V = np.array([v.co for v in b.verts]); F = np.array([[v.index for v in f.verts] for f in b.faces]); b.free(); k = len(V)
    me = bpy.data.meshes.new(name); me.from_pydata(np.zeros((n*k, 3)).tolist(), [], (F[None]+np.arange(n)[:, None, None]*k).reshape(-1, 3).tolist()); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = objekt(name, me)
    def fn(f):
        P, D, r, l = fn_(SEK(f)); d = D/(np.linalg.norm(D, axis=1)[:, None]+1e-9); h = np.where(np.abs(d[:, 2:3]) < .95, np.array([[0, 0, 1.]]), np.array([[1., 0, 0]])); x = np.cross(h, d); x /= np.linalg.norm(x, axis=1)[:, None]; y = np.cross(d, x); r = np.broadcast_to(r, n); l = np.broadcast_to(l, n)
        co = P[:, None]+r[:, None, None]*(V[None, :, 0:1]*x[:, None]+V[None, :, 1:2]*y[:, None]+V[None, :, 2:3]*d[:, None]*l[:, None, None]); me.vertices.foreach_set('co', co.ravel()); me.update()
    jedes(fn); return o
def regen(t, mitte, gr=(20, 20, 14), n=500, wind=(-5, 1.5), r=.006, laenge=55, m=None, v=11., saat=2):
    rng = np.random.default_rng(saat); g = np.array(gr); S = rng.uniform(0, 1, (n, 3))*g; vel = np.array([wind[0], wind[1], -v]); fm = mitte if callable(mitte) else lambda T: mitte
    def fn(T): c = np.array(fm(T)); o = c-g/2; P = (S+vel*T-o) % g+o; return P, np.tile(vel, (n, 1)), r, laenge
    o = teilchen(n, fn, m or tropfen_mat('#a9bcc8', .30, .35), 'regen', 1); o.visible_shadow = False; return o
def gischt(n, quelle, dauer=1.4, r=(.05, .16), saat=1, m=None, wind=(0, 0, 0), boden=-5., stoss=None):
    """ballistic drops: quelle(rng, birth second, k) -> position, velocity. stoss(second) = share of drops that exist"""
    rng = np.random.default_rng(saat); ph = rng.uniform(0, 1, n); R = rng.uniform(*r, n)**1; wv = np.array(wind, float); C = {}
    def geb(k, i):
        if (k, i) not in C: q = np.random.default_rng(saat*7919+i*131+int(k+50)*17); C[k, i] = (*quelle(q, (k-ph[i])*dauer, i), q.random())
        return C[k, i]
    def fn(T):
        u = T/dauer+ph; k = np.floor(u); a = (u-k)*dauer; P = np.zeros((n, 3)); V = np.zeros((n, 3)); rr = R.copy()
        for i in range(n):
            p, v, z = geb(k[i], i); p = np.asarray(p, float); v = np.asarray(v, float); w = v+wv*a[i]; P[i] = p+v*a[i]+.5*wv*a[i]**2+(0, 0, -.5*G_*a[i]**2); V[i] = w+(0, 0, -G_*a[i])
            if (stoss and z > stoss(T-a[i])) or P[i][2] < (boden(T) if callable(boden) else boden): rr[i] = 0
        return P, V, rr*np.clip((1-(u-k))*4, 0, 1), 1+np.clip(np.linalg.norm(V, axis=1)*.10, 0, 2)
    return teilchen(n, fn, m or tropfen_mat(), 'gischt', 1)
def start(t):            # call after the camera exists: cards need it
    grund()
    for fn in KARTEN: jedes(fn)
def leer(): KARTEN.clear()
# ================================================================= Container
@merk
def cont_mat(nass=.0, N=0, rost=1.):
    s = Stoff_('container'); o = s.ort(); oi = s.n('ObjectInfo'); rnd = K(s.nt, oi.outputs['Random']); x, y, z = s.teil(o); v = s.vek(x+rnd*40, y+rnd*17, z)
    c = oi.outputs['Color']; lauf = s.rausch(s.skal(v, (2.2, 2.2, .16)), 1.6, 4, .6); fl = s.rausch(v, .7, 4, .6); fein = s.rausch(v, 5., 4, .65); c = s.misch(((lauf-.42)*2.2).clamp()*.55, c, s.misch(.65, c, '#1c1a18')); c = s.misch((fl-.5).max(0.)*1.1, c, '#d8d5cc')
    rand = ((z-1.3).abs()/1.3)**6*.24; ro = ((fein*.6+fl*.5+rand)-.71/1.).stufe(.0, .06)*rost; ro = ro*(1-z.stufe(2.5, 2.56)*.8); c = s.misch(ro, c, s.misch(fein, '#5a2410', '#94461c')); rau = ro*.35+.42-nass*.24
    if nass and N:
        class t: pass
        t.N = N; ri = s.rausch(s.vek(x*4+rnd*9, y*4, z*.35+s.zeit(t, .9)), 1.8, 3, .55); s.bump(ri.stufe(.48, .62)+fein*.05, .5, .02); rau = rau-ri.stufe(.5, .62)*.12
    else: s.bump(fein, .18, .02)
    s.setz(farbe=c, rau=rau, lack=nass*.6, spec=.5); return s.m
def container_netz(m, fein=1, saat=0, delle=.03, offen=False, L=12.2, B=2.44, H=2.6, gummi='gummi'):
    """container with real trapezoid sheets, frame, corner castings, doors with bars at +x. origin = middle of the floor"""
    b = Bau(); rng = np.random.default_rng(saat); st = mat('beschlag', '#8b8f90', .5, .7, fleck=.4, korn=8); dk = mat('luecke', '#0a0a0b', .9)
    D = [(rng.uniform(-L*.45, L*.45), rng.uniform(.4, 2.2), rng.uniform(.5, 1.1), rng.uniform(-1, .3)) for _ in range(6)]
    def dl(u, w): return delle*sum(a*math.exp(-((u-p)**2+(w-q)**2)/s_**2) for p, q, s_, a in D)
    def wand(a0, a1, z0, z1, pitch, tief, fn, nz=2):          # trapezoid profile; fn(along, depth, z)
        n = round((a1-a0)/pitch); p = (a1-a0)/n; A = [(a0, 0)]
        for i in range(n): A += [(a0+(i+.18)*p, 0), (a0+(i+.32)*p, -tief), (a0+(i+.68)*p, -tief), (a0+(i+.82)*p, 0)]
        A.append((a1, 0)); Z = np.linspace(z0, z1, nz+1); return [[fn(a, d, z) for a, d in A] for z in Z]
    e = .16; nz = 8 if fein else 1; h0, h1 = .17, H-.11
    b.feld(wand(-L/2+e, L/2-e, h0, h1, .278, .036, lambda a, d, z: (a, -B/2+.018-d+dl(a, z), z), nz), m, False)
    b.feld(wand(-L/2+e, L/2-e, h0, h1, .278, .036, lambda a, d, z: (a, B/2-.018+d-dl(a, z), z), nz), m, False, True)
    b.feld(wand(-B/2+e, B/2-e, h0, h1, .25, .04, lambda a, d, z: (-L/2+.02-d, a, z), 1), m, False, True)
    b.feld(wand(-L/2+.1, L/2-.1, 0, 1, .30, .02, lambda a, d, z: (a, (z-.5)*(B-.1), H-.03+d), 1), m, False)
    f_ = .012 if fein else 0
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.kiste((.17, .15, H-.2), (sx*(L/2-.085), sy*(B/2-.075), H/2), m, fase=f_)
            for z in (.06, H-.06):
                b.kiste((.18, .165, .12), (sx*(L/2-.088), sy*(B/2-.08), z), st if fein else m, fase=f_)
                if fein: b.kiste((.08, .01, .05), (sx*(L/2-.09), sy*(B/2+.002), z), dk); b.kiste((.01, .07, .05), (sx*(L/2+.002), sy*(B/2-.08), z), dk)
        b.kiste((.10, B-.3, .12), (sx*(L/2-.06), 0, H-.07), m, fase=f_); b.kiste((.10, B-.3, .15), (sx*(L/2-.06), 0, .085), m, fase=f_)
    for sy in (-1, 1): b.kiste((L-.3, .06, .10), (0, sy*(B/2-.04), H-.06), m, fase=f_); b.kiste((L-.3, .06, .16), (0, sy*(B/2-.04), .09), m, fase=f_)
    b.kiste((L-.2, B-.1, .05), (0, 0, .14), mat('containerboden', '#6b4a2c', .7, relief=.3, korn=6) if offen else m)
    x = L/2-.055
    if not offen:
        for sy in (-1, 1):
            w = B/2-.17; c = sy*(w/2+.012); b.kiste((.04, w-.03, H-.36), (x, c, H/2), m); b.kiste((.02, w, H-.33), (x-.012, c, H/2), gummi)
            for k in range(4): b.kiste((.03, w-.16, .30), (x+.022, c, .46+k*.56), m, fase=f_ and .014)
            for d in (-.25, .25):
                y = c+d*w*.95; b.stab((x+.075, y, .12), (x+.075, y, H-.10), .019, st, 8 if fein else 5)
                for z in (.16, .9, 1.65, H-.16): b.kiste((.06, .09, .05), (x+.055, y, z), st)
                if fein: b.stab((x+.10, y, 1.12), (x+.10, y+(-.42 if d > 0 else .42)*w*.55, 1.05), .014, st); b.kiste((.05, .06, .11), (x+.06, y+(-.42 if d > 0 else .42)*w*.55, 1.06), st)
            for z in (.35, .95, 1.6, 2.2): b.kiste((.05, .10, .09), (x+.03, sy*(B/2-.12), z), m)
    return b.netz('container')
TOENE = ['#7a3128', '#2d4a63', '#3f5a4c', '#8a8f90', '#a65a2a', '#39424a', '#5c2f3a', '#6f7f86', '#274f5e', '#93877a']
def ton_(rng, matt=0.):
    c = np.array(rgb(rng.choice(TOENE)))*rng.uniform(.75, 1.2); g = c.mean()*.8; return tuple(c*(1-matt)+g*matt)
@merk
def hafen_stahl(farbe='#c9cdd0', rost=.8, rau=.5, saat=0.):
    s = Stoff_('stahl_anstrich'); o = s.ort(); n = s.rausch(o, .8, 5, .62, w=saat); l = s.rausch(s.skal(o, (1.5, 1.5, .12)), 1., 4, .6); f = s.rausch(o, 5, 3); c = s.misch((l-.45).max(0.)*1.6, farbe, '#4a4038'); r = ((n+f*.25+l*.2)-.80).stufe(0, .07)*rost; s.setz(farbe=s.misch(r, c, '#6e3216'), rau=r*.3+rau); return s.bump(f, .15, .02).m
# ================================================================= das Schiff (x nach vorn, Wasserlinie z = 0)
SL, SB, SD = 220., 32., 11.          # length, beam, deck height above the waterline
def _bug(z): q = max(0, (z+4)/19); return 94+16*q**1.25
def _halb(u, z):          # half breadth, u = 0 stern .. 1 bow
    q = min(1, max(0, (z+9)/22)); bl = .30-.10*q; p = 2.3+.9*q; vor = 1 if u < 1-bl else max(0, 1-((u-1+bl)/bl)**p)**(1/(1.1+.6*q)); hin = 1-(1-min(1, u/.18))**2.2*(.75-.62*min(1, max(0, (z+4)/9))); kiel = (1-max(0, (-z-5.5)/4.5)**2.6*.55) if z < -5.5 else 1
    return SB/2*vor*hin*kiel
def deckhoehe(x): return SD+max(0, (x-70)/40)**1.6*2.4
@merk
def rumpf_mat(farbe='#1d2a38', nass=.3):
    s = Stoff_('rumpf'); o = s.ort(); x, y, z = s.teil(o); l = s.rausch(s.skal(o, (.6, .6, .05)), .9, 5, .6); n = s.rausch(o, .25, 5, .6); f = s.rausch(o, 2.5, 4)
    c = s.misch((l-.42).max(0.)*1.3, farbe, '#0b0f14'); c = s.misch((n-.52).max(0.)*1.2, c, '#6b7680'); r = ((l*.6+n*.3+f*.25)-.63).stufe(0, .06); c = s.misch(r*.8, c, '#6a2f16'); rot = 1-(z+n*.5).stufe(.9, 1.0); c = s.misch(rot, c, s.misch(n, '#5e1c16', '#7d2c20'))
    br = s.n('TexBrick'); s.l(s.vek(x, z, 0.), br.inputs['Vector']); br.inputs['Scale'].default_value = .5; br.inputs['Brick Width'].default_value = 5.; br.inputs['Row Height'].default_value = 1.3; br.inputs['Mortar Size'].default_value = .014
    s.setz(farbe=c, rau=.5-nass*.3+r*.2, lack=nass*.4); return s.bump(K(s.nt, br.outputs['Fac'])*-.6+f*.12, .5, .05).m
def schiff(rng, farbe='#1d2a38', nass=.3, N=0, gelb=True, lagen=None, matt=0., haus_licht=1., loecher=(), tonfn=None, einzeln=False, rost=1.):
    """whole ship as one group. Returns dict(g = empty to move, yellow = container, stapel = [(object, bay, row, tier)], bays)"""
    g = bpy.data.objects.new('schiff', None); bpy.context.scene.collection.objects.link(g); b = Bau(); hm = rumpf_mat(farbe, nass); dm = hafen_stahl('#4a3a36', .7, .5-nass*.2); wm = hafen_stahl('#d5d8d6', .6, .4); gm = hafen_stahl('#8f979a', .9, .45); dk = mat('fenster', '#0a1218', .08, lack=.5); li = mat('fensterlicht', '#ffd9a0', leucht=2.5*haus_licht); gb = hafen_stahl('#c8961e', .5, .5)
    U = np.concatenate([np.linspace(0, .66, 34), np.linspace(.67, 1, 50)]); V = np.concatenate([np.linspace(-10, 0, 8), np.linspace(1, 1.0, 1), np.linspace(2.5, SD, 8)]); 
    for sy in (-1, 1):
        P = []
        for v in list(V)+[99]:
            R = []
            for u in U:
                xd = -SL/2+u*(_bug(SD)+SL/2); zt = deckhoehe(xd)+1.2; z = zt if v == 99 else (v if v < 5 else 5+(v-5)*(zt-1.2-5)/(SD-5)); x = -SL/2+u*(_bug(z)+SL/2)+(1.2-u*6 if 0 else 0); R.append((x, sy*_halb(u, z), z))
            P.append(R)
        b.feld(P, hm, True, sy > 0); b.feld([[(x, y-sy*.35, z) if abs(y) > .35 else (x-.5, 0, z) for x, y, z in P[-1]], [(x, y-sy*.35, z-1.4) if abs(y) > .35 else (x-.5, 0, z-1.4) for x, y, z in P[-1]]], hm, True, sy < 0); b.feld([P[-1], [(x, y-sy*.35, z) if abs(y) > .35 else (x-.5, 0, z) for x, y, z in P[-1]]], hm, False, sy > 0)
    D = [(x, y, z-1.2) for x, y, z in P[-1]]; b.feld([[(x, -y, z) for x, y, z in D], D], dm, False)
    z0 = [(-SL/2, sy*_halb(0, z), z) for sy in (-1, 1) for z in (np.linspace(-9, SD+1, 8) if sy < 0 else np.linspace(SD+1, -9, 8))]; b.roh(z0, [tuple(range(16))[::-1]], hm)
    bays = {}; ST = []; NETZ = [container_netz(cont_mat(nass, N, rost), 0, i, .05) for i in range(3)]; gelbes = None
    for i in range(14):
        x = 80-14*i
        if i == 9: continue
        z = deckhoehe(x)+1.6 if i else deckhoehe(x)+1.2; hb = min(_halb((x+dx+SL/2)/(_bug(SD)+SL/2), SD) for dx in (-6, 7)); r = min(12, int((hb*2-1.2)/2.5)); r -= r % 2; n = (lagen or {}).get(i, 3 if i == 0 else 4 if i == 1 else 5 if i == 2 else 7 if i < 9 else 6); bays[i] = (x, z, r, n)
        if i not in loecher: b.kiste((12.6, r*2.5+.3, 1.0), (x, 0, z-.55), dm, fase=.1)
        for q in range(r):
            y = (q-(r-1)/2)*2.5; m = n if i == 0 or lagen and i in lagen else n-int(rng.random() < .3)-int(rng.random() < .15)
            for k in range(m):
                if not einzeln and 0 < q < r-1 and 0 < i and k < m-2 and i != 9: continue      # nobody sees the inner ones
                if gelb and i == 0 and q == 0 and k == n-1: c = GELB
                else: c = (tonfn or (lambda *a: ton_(rng, matt)))(i, q, k)
                if i in loecher: continue
                o = objekt('c', NETZ[int(rng.integers(3))], (x+rng.normal(0, .015), y+rng.normal(0, .012), z+k*2.62), (0, 0, rng.normal(0, .0012)+(math.pi if rng.random() < .4 and i else 0)), c, g); ST.append((o, i, q, k))
                if c == GELB: gelbes = o
        if i < 13 and i != 8 and i and not (loecher and i in (2, 3, 4)):          # lashing bridge behind the bay
            xb = x-7.; H = z+2.62*min(n-2, 3)
            for q in range(0, r+1): b.kiste((.35, .22, H-SD), (xb, (q-r/2)*2.5, (H+SD)/2), gm)
            for h in (z+2.6, z+5.2): b.kiste((.9, r*2.5+.5, .14), (xb, 0, h), gm); b.kiste((.05, r*2.5+.5, .05), (xb+.4, 0, h+1.05), gm)
    # house, bridge wings, funnel, masts
    hx = 80-14*9; hz = SD
    for k in range(9):
        w = 27-k*.4; b.kiste((9.5, w, 2.8), (hx, 0, hz+1.4+k*2.8), wm, fase=.12); b.kiste((10.3, w+1.2, .16), (hx, 0, hz+2.8*(k+1)), wm); b.stab((hx+5.1, -w/2, hz+2.8*(k+1)+.95), (hx+5.1, w/2, hz+2.8*(k+1)+.95), .04, wm)
        for q in range(9): b.kiste((9.6, 1.0, .9), (hx, (q-4)*2.7, hz+1.7+k*2.8), li if haus_licht and rng.random() < .35 else dk)
    t0 = hz+9*2.8; b.kiste((8.5, SB+1, 2.7), (hx, 0, t0+1.5), wm, fase=.2); b.kiste((8.8, SB+.6, 1.15), (hx, 0, t0+1.85), dk); b.kiste((9.4, SB+1.6, .2), (hx, 0, t0+3), wm)
    b.stab((hx, 0, t0+3), (hx, 0, t0+12), .3, wm); b.kiste((.4, 5, .3), (hx, 0, t0+9), wm); b.kiste((.3, 3.4, .35), (hx+.6, 0, t0+7), wm); b.kiste((7, 9, 17), (hx-9.3, 0, hz+17), hafen_stahl('#4d5a63', .6, .5), fase=.6)
    for y in (-2, 0, 2): b.stab((hx-9.3, y, hz+25), (hx-10, y, hz+28), .55, dk)
    # forecastle: breakwater, winches, rails, mast
    zb = deckhoehe(92); zz = lambda x: deckhoehe(x)
    b.kiste((.25, 16, 2.6), (88.6, 0, zz(88)+1.2), wm, Matrix.Rotation(-.25, 3, 'Y'), fase=.05)
    for y in (-4.5, 4.5): b.kiste((2.4, 2.6, 1.0), (95, y, zb+.6), gm, fase=.1); b.stab((95, y-1.6, zb+1.5), (95, y+1.6, zb+1.5), .75, gb, 14); b.stab((99, y*.6, zb), (99, y*.6, zb+1.3), .3, gm, 12)
    b.stab((101, 0, zz(101)), (101, 0, zz(101)+9), .28, wm, 12); b.kiste((.2, 2.4, .2), (101, 0, zz(101)+7), wm); b.kiste((.5, .7, .4), (100.8, 0, zz(101)+8.6), li, fase=.05)
    for sy in (-1, 1):          # hawse pipe with anchor
        u = .955; z = 8.6; y = _halb(u, z); x = -SL/2+u*(_bug(z)+SL/2); b.kiste((2.2, .5, 2.4), (x, sy*(y+.02), z), hm, Matrix.Rotation(-sy*.5, 3, 'Z'), fase=.25); b.kiste((.35, .35, 2.4), (x+.1, sy*(y+.35), z-.7), dk, fase=.08); b.kiste((1.9, .4, .5), (x+.1, sy*(y+.4), z-1.8), dk, Matrix.Rotation(-sy*.5, 3, 'Z'), fase=.12)
    o = b.fertig('rumpf'); o.parent = g; e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = .7
    w = kugel(1, (_bug(-5)-1, 0, -5.2), hm, (8, 2.6, 3.4)); w.parent = g
    return dict(g=g, gelb=gelbes, stapel=ST, bays=bays, rumpf=o)
def stampfen(g, amp=1.6, rolle=2., T0=7.5, ph=0., hub=1.0, loc=(0, 0, 0), dreh=0.):
    """heavy ship: slow pitch, roll and heave"""
    def fn(f): T = SEK(f); a = 2*math.pi*T/T0+ph; g.location = Vector(loc)+Vector((0, 0, hub*math.sin(a-1.1))); g.rotation_euler = (math.radians(rolle*math.sin(a*.62+.7)), math.radians(-amp*math.sin(a)), dreh)
    jedes(fn)
# ================================================================= Sturmwelt
WIND = Vector((-9, 5, 0))
def sturm(t, tief='#0d2a38'):
    himmel('#33454f', '#7d929a', '#24333b', wolken=.8, kraft=1.05, t=t, dunkel=rgb('#1f2b33')); sonne((.5, -.7, .75), 1.5, (.72, .85, 1.), 20)
def frachter_sturm(t, ph=0.):
    s = schiff(np.random.default_rng(5), nass=.8, N=240, matt=.55); g = s['g']; stampfen(g, 1.5, 1.8, 7.5, ph, .9)
    netz = container_netz(cont_mat(.8, 241, .55), 1, 9, .035); s['gelb'].data = netz; p = s['gelb'].location; l = spot((101, -2, deckhoehe(101)+9), p+Vector((4, 0, 1.3)), 2600, (1, .93, .8), 15, 1.); l.parent = g; l = spot((88, -34, 13), p+Vector((0, 0, 1.)), 24000, (1, .9, .75), 32, 1.); l.parent = g
    for q in bpy.data.objects: q.visible_glossy = q.visible_glossy or q.type == 'LIGHT'
    feuer(t, s, g); return s
def feuer(t, s, g):
    x = 80-14*3; z = deckhoehe(x)+18.
    F = [(x+a, b, z-9+c, 8, 17+d) for a, b, c, d in [(0, -11, 0, 2), (1, -6, 5, 3), (-1, -1, 5.5, 5), (0, 4, 5.5, 3), (1, 9, 4, 1), (-2, -13.5, -4, 0), (3, -13.9, 1, -2)]]
    o = flammen(t, F, kraft=8); o.parent = g
    for i, (p, k) in enumerate((((x, -17, z-2), 90000), ((x, 0, z+7), 160000), ((x+9, -8, z+4), 60000))): l = punkt(p, k, (1, .36, .08), 3); l.parent = g; flackern(l, t, .22, i*2.)
    w = WIND; rauch(t, 'rauch', 80, lambda a, S: (x+w.x*a*9+S[0]*(3+9*a), w.y*a*9-1+S[1]*(8+6*a), z+2+46*a**.8+S[2]*(3+8*a)), 11., 7, 24, dichte=.8, unten='#ff6a16', mitte='#1b1c1e', oben='#4b5156', glut=1.6, glut_bis=.17)
    rng = np.random.default_rng(8)
    def fk(q, T, i): return (x+q.uniform(-2, 2), q.uniform(-12, 10), z+q.uniform(-2, 5)), (q.uniform(-7, -1), q.uniform(0, 5), q.uniform(12, 22))
    gischt(90, fk, 2.4, (.05, .13), 4, mat('funke', '#ff8a2a', leucht=9.), wind=(-3, 2, 0))
def bugwelle(t, n=1100, bis=99.):
    def q(r, T, i):
        sy = -1 if r.random() < .8 else 1; u = r.uniform(.80, .985); y = _halb(u, 1.5); x = -SL/2+u*(_bug(1.5)+SL/2); k = .55+.45*math.sin(2*math.pi*T/3.6+.6); return (x, sy*(y+.4), r.uniform(-.5, 1.5)), (r.uniform(-4, 1), sy*r.uniform(1, 5), r.uniform(3, 10)*k+1)
    gischt(n, q, 1.7, (.02, .06), 3, wind=(-3, 1.5, 0), boden=-2)
    rauch(t, 'nebel_bug', 26, lambda a, S: (103+S[0]*4-9*a-24*max(0, S[2]), -4-abs(S[1])*7-6*a-7*max(0, S[2]), 1+4.5*a*(2-a)+S[2]*.5), 2.4, 2.0, 7.5, unten='#9fb2ba', mitte='#7f939c', oben='#b9c8ce', dichte=.30, glut=0., saat=5, stark=lambda b: max(0, min(1, (bis-b)*2)))
def s1(t):          # low over the waves towards the bow; fire glow between the stacks, one yellow container in front
    leer(); sturm(t); frachter_sturm(t); meer(t, hoehe=5.2, wind=13); bugwelle(t)
    kamera([(1, (156, -63, 5.2), (69, 0, 13.5), 49), (t.N, (146, -52, 6.6), (74, -4, 14.5), 46)], 46, hand=1.5); regen(t, lambda T: (154-7*T, -60+6*T, 5), (24, 24, 14), 420, r=.007); start(t); dunst('#64777f', 420, 60, .9)
def s2(t):          # the same flight goes on up to the yellow container
    leer(); sturm(t); s = frachter_sturm(t, 2*math.pi*t.f0/kern.FPS/7.5); meer(t, hoehe=5.2, wind=13, start=20+t.f0/kern.FPS*.9); bugwelle(t, bis=-.9)
    g = s['gelb']; p = g.location; f = t.wort('Container'); K_ = Vector((p.x+3, p.y, p.z+.8))
    b = Bau(); st = mat('zurr', '#a5abb0', .35, .9)          # lashing rods in front of the door face
    for q in range(4):
        y = p.y+q*2.5; x = p.x+6.35
        for a, c in ((-1.05, 1.05), (1.05, -1.05)): b.stab((x, y+a, p.z-5.2), (x-.02, y+c, p.z+.05), .022, st)
    r = b.fertig('stangen'); r.parent = s['g']; jedes(lambda f_: setattr(r, 'location', (0, .012*math.sin(SEK(f_)*61), .008*math.sin(SEK(f_)*83))))
    def ab(q, T, i): u = q.uniform(-6, 6.1); return (p.x+u, p.y-1.27, p.z+.02), (-1.2, -.3, 0)
    tr = gischt(160, ab, 1.1, (.010, .024), 6, wind=(-2, 1, 0)); tr.parent = s['g']
    regen(t, (p.x+16, p.y-9, p.z+1), (24, 20, 14), 420, r=.006)
    kamera([(1, (146, -52, 6.6), (74, -4, 14.5), 46), (f, (132, -40, 17), (p.x, p.y, p.z), 43), (t.N, (104.5, -24.5, p.z+3.1), (p.x+1.5, p.y, p.z-.3), 40)], 40, hand=1.2); start(t); dunst('#64777f', 420, 60, .9)
# ================================================================= Papier und Buch
TEX = f'{kern.W}/grosse-haverei-rechnung/_tex'
def bild_mat(name, zeichnen, rau=.75, relief=.0):
    os.makedirs(TEX, exist_ok=True); p = f'{TEX}/{name}.png'; zeichnen().save(p); s = Stoff_(name); q = s.n('TexImage'); q.image = bpy.data.images.load(p); s.l(s.n('TexCoord').outputs['UV'], q.inputs[0]); s.setz(farbe=q.outputs[0], rau=rau); s.bump(s.rausch(s.ort(), 60, 4), .12, .0006); return s.m
def _schrift(n, g): from PIL import ImageFont; return ImageFont.truetype(n, g)
def rechnung_bild():
    from PIL import Image, ImageDraw; W_, H_ = 1240, 1754; im = Image.new('RGB', (W_, H_), (250, 249, 244)); d = ImageDraw.Draw(im); rng = random.Random(3); gr = (150, 156, 164)
    d.text((W_/2, 250), 'RECHNUNG', font=_schrift(f'{kern.ROOT}/assets/fonts/Montserrat-900.ttf', 176), fill=(200, 28, 28), anchor='mm'); d.rectangle([90, 380, W_-90, 392], fill=(40, 44, 52))
    for i in range(3): d.rounded_rectangle([90, 450+i*48, 90+rng.randint(300, 480), 470+i*48], 9, fill=gr)
    for i in range(8): y = 690+i*88; d.rounded_rectangle([90, y, 90+rng.randint(360, 640), y+24], 10, fill=gr); d.rounded_rectangle([W_-90-rng.randint(130, 220), y, W_-90, y+24], 10, fill=(110, 116, 126)); d.line([90, y+54, W_-90, y+54], fill=(214, 217, 220), width=3)
    d.rectangle([700, 1440, W_-90, 1540], fill=(200, 28, 28)); d.rounded_rectangle([760, 1474, 1090, 1506], 12, fill=(255, 235, 230)); return im
def buch_bild(titel=True, saat=1):
    from PIL import Image, ImageDraw, ImageFilter; W_, H_ = 1100, 1450; n = np.random.default_rng(saat); a = n.normal(0, 1, (30, 24)); b = np.array(Image.fromarray(((a-a.min())/(a.max()-a.min())*255).astype('u1')).resize((W_, H_), Image.BICUBIC))/255.; c = np.array([232, 214, 176])*(1-.12*b[..., None]); y, x = np.mgrid[0:H_, 0:W_]; r = np.minimum(np.minimum(x, W_-x)/160., np.minimum(y, H_-y)/160.).clip(0, 1); c = c*(.80+.20*r[..., None]); im = Image.fromarray(c.clip(0, 255).astype('u1')); d = ImageDraw.Draw(im); rng = random.Random(saat); y = 150
    F = '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'
    if titel:
        d.text((W_/2, 210), 'GROSSE', font=_schrift(F, 188), fill=(44, 26, 14), anchor='mm'); d.text((W_/2, 400), 'HAVEREI', font=_schrift(F, 188), fill=(44, 26, 14), anchor='mm'); d.line([240, 520, W_-240, 520], fill=(120, 40, 24), width=8); y = 600
    while y < H_-130:
        x = 110; e = W_-110 if rng.random() > .16 else rng.randint(400, 800)
        while x < e-30: w = rng.randint(26, 100); d.rounded_rectangle([x, y, min(e, x+w), y+15], 6, fill=(120, 98, 74)); x += w+18
        y += 42
    return im
def blatt_netz(w, h, m, fn=None, nx=24, ny=30, name='blatt'):          # sheet in the x-y plane with uv
    v = [((i/nx-.5)*w, (j/ny-.5)*h, 0) for j in range(ny+1) for i in range(nx+1)]; v = [fn(*q) if fn else q for q in v]; f = [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); uv = me.uv_layers.new(name='uv')
    for p in me.polygons:
        for li in p.loop_indices: k = me.loops[li].vertex_index; uv.data[li].uv = ((k % (nx+1))/nx, (k//(nx+1))/ny)
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.append(m); return objekt(name, me)
def rechnung(): o = blatt_netz(.21, .297, bild_mat('rechnung', rechnung_bild), lambda x, y, z: (x, y, .0008+.010*max(0, abs(x)/.105-.55)**2*(1 if y < 0 else .5)+.004*max(0, abs(y)/.148-.7))); d = o.modifiers.new('d', 'SOLIDIFY'); d.thickness = .0003; return o
# ================================================================= Viktors Lagerbüro
TZ = .74
@merk
def holz_mat(farbe='#8a5a34', dunkel='#5a3419', lack=.25, sc=1.):
    s = Stoff_('holz'); o = s.ort(); x, y, z = s.teil(o); g = s.rausch(s.vek(x*1.2*sc, y*14*sc, z*14*sc), 1.6, 6, .6, verz=.8); f = s.rausch(s.vek(x*4*sc, y*90*sc, z*90*sc), 1., 3); c = s.misch((g*1.5-.35).clamp(), dunkel, farbe); s.setz(farbe=c, rau=g*-.15+.5, lack=lack); return s.bump(g*.4+f*.6, .25, .002).m
@merk
def pappe_mat(nass=0.):
    s = Stoff_('pappe'); o = s.ort(); n = s.rausch(o, 6, 5, .6); x, y, z = s.teil(o); r = (z*300).sin()*.5+.5; c = s.misch(n, '#b98a56', '#d0a46e'); c = s.misch(nass, c, s.misch(n, '#5d3d20', '#7d5730')); s.setz(farbe=c, rau=.85-.45*nass, lack=.35*nass); return s.bump(r*.35+n*.6, .25, .003).m
def karton(b, g, c, rot=0., m=None):
    R = Matrix.Rotation(rot, 3, 'Z'); b.kiste(g, c, m or pappe_mat(), R, fase=.004); k = Vector((0, 0, g[2]/2+.0008)); b.kiste((g[0]*1.002, .05, .0012), Vector(c)+k, mat('klebeband', '#c9a77a', .25, lack=.5), R); b.kiste((.0012, .05, .10), Vector(c)+R @ Vector((-g[0]/2-.0008, 0, g[2]/2-.05)), mat('klebeband', '#c9a77a', .25), R); b.kiste((.10, .0012, .07), Vector(c)+R @ Vector((g[0]*.22, -g[1]/2-.0008, .02)), 'papier', R)
def buero():
    b = Bau(); rng = random.Random(6); h = holz_mat(); st = hafen_stahl('#4d6272', .3, .45); b.kiste((1.7, .86, .04), (0, -.16, TZ-.02), h, fase=.006)
    for x in (-.8, .8): b.kiste((.05, .8, .70), (x, -.16, .35), h, fase=.004)
    w = mat('putz', '#a8b0ac', .9, relief=.25, korn=30, fleck=.25); b.kiste((7, .1, 3.4), (0, 3.3, 1.7), w); b.kiste((7, 6, .06), (0, .5, -.03), 'beton')
    for x in (-1.75, -.6, .6, 1.75): b.kiste((.05, .05, 2.6), (x, 2.2, 1.3), st); b.kiste((.05, .05, 2.6), (x, 2.75, 1.3), st)
    for z in (.45, 1.12, 1.79, 2.46):
        b.kiste((3.6, .62, .035), (0, 2.47, z), st); x = -1.7
        while x < 1.6: g = (rng.uniform(.28, .46), rng.uniform(.3, .42), rng.uniform(.22, .48)); karton(b, g, (x+g[0]/2, 2.42, z+.018+g[2]/2), rng.uniform(-.06, .06)); x += g[0]+rng.uniform(.03, .16)
    # window with evening light, lamp, small things on the table
    b.kiste((.95, .04, 1.15), (2.65, 3.23, 1.75), mat('fensterscheibe', '#8fb4c8', leucht=1.6)); [b.kiste(g, c, 'plastik_weiss', fase=.005) for g, c in (((1.05, .07, .07), (2.65, 3.2, 1.15)), ((1.05, .07, .07), (2.65, 3.2, 2.35)), ((.07, .07, 1.2), (2.15, 3.2, 1.75)), ((.05, .07, 1.2), (2.65, 3.2, 1.75)))]
    o = b.fertig('buero'); K_ = [zyl(.035, .085, (.52, .02, TZ+.0425), mat('becher', '#2f5d7a', .25, lack=.6), n=40), zyl(.031, .002, (.52, .02, TZ+.078), mat('kaffee', '#2a1509', .08)), zyl(.075, .018, (-.56, .12, TZ+.009), 'dunkelstahl', n=40), schlauch([(-.56, .12, TZ+.01), (-.60, .14, TZ+.25), (-.52, .06, TZ+.44)], .009, 'messing'), dreh([(.03, .09), (.095, 0), (.092, 0), (.026, .085)], 'plastik_gruen' if 0 else mat('schirm', '#1f5a42', .3, lack=.6), 48, 'schirm', (-.50, .03, TZ+.38)), kugel(.022, (-.50, .03, TZ+.40), mat('birne', '#ffe2b0', leucht=14), sub=2)]
    l = zyl(.012, .30, (.36, -.30, TZ+.012), mat('stift', '#c8321f', .3, lack=.5), 'x', n=16); l.scale = (.35,)*3; l.location.z = TZ+.0042; l.rotation_euler[2] = .5; return o
def licht_buero(kraft=1.):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .42, .55, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35*kraft
    from common import area
    for a in ((( -1.5, -1.6, 2.5), (0, 0, 1.1), 1.0, 60*kraft, (1, .86, .68)), ((2.2, 1.6, 2.4), (0, .3, 1.2), .9, 45*kraft, (.7, .86, 1)), ((0, 1.2, 3.0), (0, 2.6, 1.4), 1.2, 38*kraft, (1, .88, .72))): q = area(*a); q.visible_camera = q.visible_glossy = False
def viktor(t, loc, dr=0., pose='steht'): from actors import eyes; h = mensch('viktor', 'drinnen', pose, loc, dr); return h, eyes(h)
def s3(t):          # the sheet slides across the table and stops in front of him on "Rechnung"
    leer(); buero(); licht_buero(); h, e = viktor(t, (0, .50), pose='sitzt'); re_ = t.wort('Rechnung'); N = t.N; o = rechnung(); a, b = t.sek(.05)-6, re_+2
    def gl(f): u = min(1, max(0, (f-a)/(b-a))); q = 1-(1-u)**2; o.location = (-.34*(1-q)+.02, -.62*(1-q)-.155, TZ+.0006); o.rotation_euler = (0, 0, -.5*(1-q)+.05)
    jedes(gl); import _poses as PO; q = PO.POSES['haende_tisch']['arms']; T3 = (e[0], -2.2, e[2]-.05)
    with Mo.batch(h):
        Mo.idle(h, 0, N, seed=3); Mo.set_pose(h, 'haende_tisch', 0, table=TZ, lean=9, arms={**q, 'at': (*q['at'][:2], q['at'][2]-.003)}); Mo.set_pose(h, 'haende_tisch', t.sek(.9), 14, table=TZ, lean=17, arms={**q, 'at': (*q['at'][:2], q['at'][2]-.003)})
        Mo.emotion(h, 'misstrauisch', 0, .8); Mo.emotion(h, 'geschockt', re_-1, 1.5, blend=6); Mo.look(h, (-.3, -.7, TZ), 0); Mo.look(h, (0, -.15, TZ), t.sek(.95)); Mo.look(h, T3, re_+7)
    gesichtslicht(e, .8); kamera([(1, (.20, -.92, 1.50), (-.02, .12, .78)), (re_, (.12, -1.04, 1.50), (0, .20, .84)), (N, (.06, -1.0, 1.48), (0, .24, .87))], 31, fstop=5.6); start(t)
def s8(t):          # the page falls over, the light catches the old line
    leer(); buero(); licht_buero(.75); o = rechnung(); o.location = (.385, -.25, TZ+.0006); o.rotation_euler[2] = -.22; b = Bau(); W_, H_ = .245, .325; C = Vector((.02, -.16, TZ)); led = mat('leder', '#4a2415', .45, lack=.3, relief=.5, korn=60, fleck=.4); b.kiste((2*W_+.05, H_+.024, .007), C+Vector((0, 0, .0035)), led, fase=.003)
    s_ = Stoff_('schnittkante'); x, y, z = s_.teil(s_.ort()); s_.setz(farbe=s_.misch((z*2600).sin()*.5+.5, '#8f7446', '#d8c193'), rau=.8); zo = lambda x: .034-.022*math.exp(-abs(x)/.018)-.006*(abs(x)/W_)**2
    for sx in (-1, 1):
        X = np.linspace(.0005, W_, 30)*sx
        for sy in (-1, 1): b.feld([[C+Vector((x, sy*H_/2, .007)) for x in X], [C+Vector((x, sy*H_/2, zo(x))) for x in X]], s_.m, True, sx*sy < 0)
        b.feld([[C+Vector((sx*W_, y, .007)) for y in (-H_/2, H_/2)], [C+Vector((sx*W_, y, zo(W_))) for y in (-H_/2, H_/2)]], s_.m, False, sx < 0)
    b.fertig('buch'); mt, ml = bild_mat('buch_titel', lambda: buch_bild(True, 1)), bild_mat('buch_links', lambda: buch_bild(False, 2))
    for sx, m in ((1, mt), (-1, ml)): p = blatt_netz(W_, H_, m, lambda x, y, z: (x+sx*W_/2, y, zo(x+sx*W_/2)+.0004), 40, 8); p.location = C
    pg = blatt_netz(W_, H_, bild_mat('buch_seite', lambda: buch_bild(False, 7)), None, 40, 12, 'seite'); me = pg.data; pg.location = C; S = np.linspace(0, W_, 41); F0, F1 = 1-10, t.sek(1.05)
    def blatt(f):
        u = min(1, max(0, (f-F0)/(F1-F0))); th = math.radians(12+168*(u**1.7*.55+.45*u*u*(3-2*u))); bg = 1.5*math.sin(math.pi*u)*(1 if u < .5 else .8); ph = th-bg*(S/W_-.15) if u < .5 else th-bg*(S/W_-.15)
        ds = W_/40; x = np.concatenate([[0], np.cumsum(np.cos(ph[1:])*ds)]); z = .013+np.concatenate([[0], np.cumsum(np.sin(ph[1:])*ds)]); zs = np.array([zo(q) for q in x])+.0009; z = np.maximum(z, zs)
        if u >= 1: x = -S; z = np.array([zo(q) for q in x])+.0009
        co = np.array([(x[i], (j/12-.5)*H_+.004*math.sin(math.pi*u)*S[i]/W_*(j/12-.5), z[i]) for j in range(13) for i in range(41)]); me.vertices.foreach_set('co', co.ravel()); me.update()
    jedes(blatt); g = t.wort('Große'); l = spot((-.35, .10, TZ+.75), C+Vector((.12, .09, .03)), 1, (1, .80, .48), 24, .8, .03); key(l.data, 'energy', [(1, 1.), (g-4, 1.), (g+4, 34.), (t.N, 38.)]); staub(t, C+Vector((.1, 0, .16)))
    kamera([(1, (.10, -.80, TZ+.60), C+Vector((.03, .02, .04))), (g+4, (.17, -.62, TZ+.50), C+Vector((.15, .045, .02))), (t.N, (.20, -.57, TZ+.48), C+Vector((.155, .06, .02)))], 42, fstop=7); start(t)
def staub(t, c, n=70):
    r = np.random.default_rng(3); P0 = r.uniform(-.25, .25, (n, 3))+np.array(c); V = r.normal(0, .012, (n, 3)); o = teilchen(n, lambda T: (P0+V*T+.006*np.sin(T*1.3+P0*40), V+1e-4, .0007, 1), mat('staub', '#ffe6b8', leucht=.6), 'staub'); o.visible_shadow = False
# ================================================================= aufgeschnittener Laderaum
def wasser_mat(N, tint=(.58, .88, .90), deck=.16, flocken=False):
    class t: pass
    t.N = N; s = Stoff_('laderaumwasser'); p = s.ort('Position'); z = s.zeit(t, .7); f = s.attr('schaum'); n = s.rausch(p, 3.2, 4, .6, w=z); n2 = s.rausch(p, 1.1, 5, .65, w=z); hell = '#c3d6da'; h = n+n2*.6; a = (f*1.3+n2*.7-.72).stufe(0, .35)
    if flocken: fe = s.rausch(p, 4.5, 5, .7, w=z, verz=.8); fk = s.rausch(p, 15., 3, .6, w=z); a = (f*1.1+n2*.6+fe*1.9-1.82).stufe(0, .30); hell = s.misch((fe*1.6+fk*1.2-.95).clamp(), '#3f6a75', '#b4c8cd'); h = h*(1-a*.5)+a*(fe*.6+fk*.35)          # torn foam with water showing through, not a white sheet
    s.setz(farbe=s.misch(a, '#17474f', hell), rau=.06+a*(.85 if flocken else .5)); s.bump(h, .8, .12)
    q = s.n('BsdfTransparent'); q.inputs[0].default_value = (*tint, 1); m = s.n('MixShader'); s.l((a+deck).clamp(), m.inputs[0]); s.l(q.outputs[0], m.inputs[1]); s.l(s.p.outputs[0], m.inputs[2]); g = s.n('BsdfGlossy'); g.inputs['Roughness'].default_value = .04; fr = s.n('Fresnel'); fr.inputs[0].default_value = 1.33; m2 = s.n('MixShader'); s.l(K(s.nt, fr.outputs[0])*(1-a), m2.inputs[0]); s.l(m.outputs[0], m2.inputs[1]); s.l(g.outputs[0], m2.inputs[2]); s.l(m2.outputs[0], s.out.inputs[0]); return s.m
def wasserkoerper(m, x0, x1, y0, y1, hoehe, schaum, nx=110, ny=50, front=True, boden=0.):
    """rising water: top surface follows hoehe(X, Y, second); front = closed face at the cut plane"""
    X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny)); k = nx*ny; v = [(x, y, 0) for x, y in zip(X.ravel(), Y.ravel())]; f = [(j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]
    if front: v += [(x, y0, boden) for x in X[0]]; f += [(k+i, k+i+1, i+1, i) for i in range(nx-1)]
    me = bpy.data.meshes.new('wasser'); me.from_pydata(v, [], f); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True]*k*0+[True]*len(me.polygons)); a = me.attributes.new('schaum', 'FLOAT', 'POINT'); o = objekt('wasser', me); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = .9
    def fn(f_):
        T = SEK(f_); Z = hoehe(X, Y, T); co = np.concatenate([np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1), np.stack([X[0], np.full(nx, y0), np.minimum(boden, Z[0])], 1)]) if front else np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1); me.vertices.foreach_set('co', co.ravel()); s_ = schaum(X, Y, T).ravel(); a.data.foreach_set('value', np.concatenate([s_, np.zeros(nx)]).astype('f4') if front else s_.astype('f4')); me.update()
    jedes(fn); return o
def strahl(t, a, r0, v0, T0, ende, m, seite=0., saat=1):
    """falling jet: leaves a at second T0 with v0 downwards, front falls freely, ends at the height ende(second)"""
    nu, nv = 22, 70; me = bpy.data.meshes.new('strahl'); f = [(j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+(i+1) % nu, (j+1)*nu+i) for j in range(nv-1) for i in range(nu)]; me.from_pydata([(0, 0, 0)]*(nu*nv), [], f); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True]*len(f)); o = objekt('strahl', me); A = np.linspace(0, 2*math.pi, nu, endpoint=False); a = np.array(a, float)
    def fn(f_):
        T = SEK(f_); s = max(0., T-T0); tief = min(v0*s+.5*G_*s*s, a[2]-ende(T)); D = np.linspace(0, max(.01, tief), nv); te = (-v0+np.sqrt(v0*v0+2*G_*D))/G_; co = []
        for j in range(nv):
            d = D[j]; r = r0*(1+.035*d)*(1+.30*np.sin(A*3+T*9+d*1.1+saat)*min(1, d/4)+.16*np.sin(A*5-d*2.3+T*23+saat)*min(1, d/3)); e = 1 if tief-d > .8 or tief >= a[2]-ende(T)-.01 else max(.05, (tief-d)/.8)
            co.append(np.stack([a[0]+seite*te[j]+r*e*np.cos(A)+.10*math.sin(T*5+d*.8+saat)*min(1, d/5), a[1]+r*e*np.sin(A), np.full(nu, a[2]-d)], 1))
        me.vertices.foreach_set('co', np.concatenate(co).ravel()); me.update()
    jedes(fn); return o
def strahl_mat(N, v=11.):
    class t: pass
    t.N = N; s = Stoff_('strahl'); x, y, z = s.teil(s.ort()); q = s.vek(x*2.6, y*2.6, z*.32+s.zeit(t, v*.32)); n = s.rausch(q, 1.9, 5, .65); s.setz(farbe=s.misch(n.stufe(.35, .65), '#7fb4c2', '#eef7f9'), rau=.18, alpha=(n.stufe(.30, .52)*.55+.45), leucht='#a9d4de', kraft=.10); return s.bump(n, .8, .15).m
def steigen(T, a, b, h0, h1): u = min(1, max(0, (T-a)/(b-a))); return h0+(h1-h0)*(u*u*(1.6-.6*u))
def s4(t):          # section through the ship: water falls in two jets into the burning shaft and rises
    leer(); studio('#1d3c52', '#6f9db0', s=11, mitte=(0, 0, 8), key=.55, fuell=.45, kante=.8); rng = np.random.default_rng(4); T1 = t.wort('flutet')/kern.FPS; Te = t.T; HW, HH, TI_ = 7.7, 17.6, 13.
    b = Bau(); sch = mat('schnitt_rot', '#c23a22', .55, relief=.2, korn=3, fleck=.25); inn = hafen_stahl('#7d8a8c', 1., .55); aus = hafen_stahl('#26343f', .5, .45); de = hafen_stahl('#5a4540', .5, .5)
    d = .22; B2 = HW+1.9          # double hull: plates with thickness, frames between
    for sx in (-1, 1):
        b.kiste((d, TI_, HH+1.2), (sx*(HW+d/2), TI_/2, HH/2+.4), inn); b.kiste((d, TI_, HH+1.6), (sx*(B2+d/2), TI_/2, HH/2+.6), aus)
        b.kiste((d*1.02, .06, HH+1.2), (sx*(HW+d/2), -.02, HH/2+.4), sch); b.kiste((d*1.02, .06, HH+1.6), (sx*(B2+d/2), -.02, HH/2+.6), sch)
        for z in (3.1, 6.6, 10.1, 13.6, HH+.9): b.kiste((1.9, TI_, .14), (sx*(HW+d+.85), TI_/2, z), inn); b.kiste((1.9, .06, .15), (sx*(HW+d+.85), -.02, z), sch)
        b.kiste((.2, TI_, 1.5), (sx*(HW-.15), TI_/2, HH+1.7), inn, fase=.02); b.kiste((.2, .06, 1.5), (sx*(HW-.15), -.02, HH+1.7), sch); b.kiste((2.6, TI_, .16), (sx*(HW+1.1), TI_/2, HH+1.05), de); b.kiste((2.6, .06, .17), (sx*(HW+1.1), -.02, HH+1.05), sch)
        A = np.linspace(0, math.pi/2, 9); K1 = [[(sx*(B2-1.6+(1.6+k)*math.sin(a)), y, -1.75+1.6-(1.6+k)*math.cos(a)) for a in A] for y in (-.02, TI_) for k in (0, d)]; b.feld([K1[0], K1[1]], sch, False, sx > 0); b.feld([K1[1], K1[3]], aus, True, sx < 0); b.feld([K1[0], K1[2]], aus, True, sx > 0)
        for y in (3.3, 6.6, 9.9): b.kiste((1.9, .1, HH), (sx*(HW+d+.85), y, HH/2+.4), inn)
    for z, w in ((-.12, HW+1.9), (-1.86, HW+.45)): b.kiste((2*w, TI_, d), (0, TI_/2, z), inn); b.kiste((2*w, .06, d*1.02), (0, -.02, z), sch)
    for x in np.arange(-7.5, 7.6, 2.5): b.kiste((.14, TI_, 1.6), (x, TI_/2, -1.), inn); b.kiste((.15, .06, 1.6), (x, -.02, -1.), sch)
    P = [];
    for z in (0, HH+1.8): P.append([(-HW+i*.35+(.0 if i % 4 < 2 else 0), TI_+(.5 if i % 4 in (1, 2) else 0), z) for i in range(45)])
    b.feld(P, inn, False)
    for i in range(7):
        x = -7.5+2.5*i
        if abs(x) < 1: continue
        b.kiste((.12, .12, HH), (x, .18, HH/2), hafen_stahl('#b58a2a', .5, .5)); b.kiste((.12, .12, HH), (x, 12.7, HH/2), hafen_stahl('#b58a2a', .5, .5))
    rm = hafen_stahl('#a83a2a', .3, .4)
    for sx in (-1, 1): b.stab((sx*9.6, 5, HH+3.0), (sx*3.0, 5, HH+3.0), .42, rm, 28); b.stab((sx*8.6, 5, HH+3.0), (sx*8.35, 5, HH+3.0), .58, 'dunkelstahl', 28); b.stab((sx*5.2, 5, HH+3.0), (sx*4.95, 5, HH+3.0), .58, 'dunkelstahl', 28)
    b.fertig('laderaum')
    for sx in (-1, 1): r = schlauch([(sx*3.05, 5, HH+3.), (sx*2.0, 5, HH+2.8), (sx*1.75, 5, HH+1.7)], .42, rm, n=20)
    N3 = [container_netz(cont_mat(0., 0, 1.), 1, i, .04) for i in range(3)]
    for i, x in enumerate((-6.25, -3.75, 3.75, 6.25)):
        for k in range((7, 6, 6, 7)[i]): objekt('c', N3[int(rng.integers(3))], (x+rng.normal(0, .02), 6.4, .02+k*2.62), (0, 0, -math.pi/2), tuple(1.5*q for q in ton_(rng)))
    for x, z in ((-1.25, .02), (1.25, .02)): objekt('c', N3[0], (x, 6.6, z), (0, 0, -math.pi/2), (.045, .038, .034))
    H = lambda T: steigen(T, T1+.12, Te+.3, .0, 5.6)
    def hoehe(X, Y, T):
        a = min(1, max(0, (T-T1)*2.5)); Z = H(T)-.06+a*(.16*np.sin(X*.42+T*3.1)+.07*np.sin(X*1.7-T*6+Y*.6)+.05*np.sin(Y*1.9+X*.9+T*7.3))
        for sx in (-1, 1): R = np.hypot(X-sx*1.75, Y-5); Z += a*(.42*np.exp(-(R/.9)**2)+.20*np.exp(-R/3.2)*np.sin(R*3.2-T*13))
        return Z
    sch_ = lambda X, Y, T: min(1, max(0, (T-T1)*3))*sum(np.exp(-(np.hypot(X-sx*1.75, Y-5)/2.4)**2) for sx in (-1, 1))+.12
    wm = wasser_mat(t.N); wasserkoerper(wm, -HW, HW, .02, TI_, hoehe, sch_); sm = strahl_mat(t.N)
    for sx in (-1, 1): strahl(t, (sx*1.75, 5, HH+1.7), .40, 8., T1-1.12, lambda T: max(H(T), 2.6 if H(T) < 2.6 else 0), sm, 0., sx)
    def sp(q, T, i): sx = -1 if i % 2 else 1; a = q.uniform(0, 6.28); v = q.uniform(.6, 2.9); return (sx*1.75+.4*math.cos(a), 5+.4*math.sin(a), max(H(T), 2.65)), (v*math.cos(a), v*math.sin(a), q.uniform(3, 8))
    gischt(420, sp, 1.3, (.03, .085), 2, stoss=lambda T: 1. if T > T1 else 0, boden=lambda T: H(T)+.1)
    def ne(q, T, i): sx = -1 if i % 2 else 1; return (sx*1.75+q.normal(0, .3), 5+q.normal(0, .3), HH+1.4), (q.normal(0, .5), q.normal(0, .5), -8)
    gischt(260, ne, 1.05, (.02, .06), 3, stoss=lambda T: 1. if T > T1-1.05 else 0, boden=lambda T: H(T)+.1)
    F = [(x, y, z, 2.6, h) for x, y, z, h in ((-1.9, 1.2, 0, 4.2), (0, .9, 0, 5.4), (1.8, 1.1, 0, 3.8), (-1.2, 3, 2.6, 6), (1.1, 3.4, 2.6, 6.6), (.0, 7, 2.6, 5.5), (-.6, .5, 0, 3.))]; zF = np.array([q[2] for q in F]); aus_ = lambda T: np.clip(1-(T-T1-np.where(zF < 1, .15, .75))/.9, 0, 1)
    flammen(t, F, aus_, kraft=3.2); 
    for p_, k_ in (((0, 1.4, 3.2), 5200), ((0, 6, 6.5), 4200)): l = punkt(p_, k_, (1, .42, .12), .8); jedes(lambda f, l=l, k_=k_: setattr(l.data, 'energy', k_*float(aus_(SEK(f)).mean())*(1+.25*math.sin(SEK(f)*13)+.12*math.sin(SEK(f)*29))))
    for p_ in ((-4, -7, 15), (5, -6, 12)): spot(p_, (0, 4, 6), 5200, (.86, .94, 1), 100, 1., 2.)
    rauch(t, 'qualm', 18, lambda a, S: (S[0]*1.6, 3.5+S[1]*2, 6+15*a), 3.4, 1.3, 3.2, unten='#ff7a22', mitte='#25272a', oben='#50575c', dichte=.55, glut=1.2, glut_bis=.16, saat=3, stark=lambda b: 1. if b < T1+.3 else .0)
    rauch(t, 'dampf', 34, lambda a, S: (S[0]*3.0, 3+S[1]*3.2, 2.2+11*a**.8+S[2]), 2.0, .8, 3.0, unten='#ffffff', mitte='#aebfc6', oben='#eef5f7', dichte=.6, glut=0., saat=6, stark=lambda b: max(0, min(1, (b-T1+.1)*4))*max(.25, min(1, (T1+2.0-b))))
    kamera([(1, (2.4, -31, 5.4), (0, 3, 6.2)), (t.sek(T1), (1.6, -30, 6.0), (0, 3, 6.6)), (t.N, (-.6, -26.5, 9.2), (0, 3, 7.4))], 40); start(t)
def teddy(b, m, c, s=1., rot=None, nass=True):
    R = rot or Matrix.Identity(3); sch_ = mat('teddy_hell', '#c9a26a', .8, relief=.6, korn=70); sw = mat('teddy_auge', '#0a0908', .08, lack=.8)
    import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1); V = np.array([v.co for v in bm.verts]); F = [[v.index for v in f.verts] for f in bm.faces]; bm.free(); rng = np.random.default_rng(3)
    for p, r, mm in (((0, 0, 0), (.095, .085, .115), m), ((0, -.005, .165), (.082, .075, .074), m), ((-.062, .01, .232), (.032, .018, .032), m), ((.062, .01, .232), (.032, .018, .032), m), ((0, -.074, .148), (.036, .028, .028), sch_), ((0, -.102, .158), (.012, .008, .009), sw), ((-.030, -.071, .184), (.0085, .006, .0085), sw), ((.030, -.071, .184), (.0085, .006, .0085), sw), ((-.112, -.03, .045), (.036, .036, .072), m), ((.112, -.03, .045), (.036, .036, .072), m), ((-.062, -.075, -.095), (.042, .075, .042), m), ((.062, -.075, -.095), (.042, .075, .042), m), ((-.062, -.148, -.092), (.028, .010, .030), sch_), ((.062, -.148, -.092), (.028, .010, .030), sch_), ((0, -.052, .0), (.062, .042, .078), sch_)):
        w = V*(1+(rng.normal(0, .014, (len(V), 1)) if mm is not sw else 0)); b.roh([Vector(c)+s*(R @ Vector(np.array(p)+q*np.array(r))) for q in w], F, mm, mm is sw)
def s5(t):          # low over the water inside: the fire hisses out, then the soaked goods
    leer(); w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; bgn = w.node_tree.nodes['Background']; bgn.inputs[0].default_value = (.16, .26, .33, 1); bgn.inputs[1].default_value = .55; Ta, Tw, Th = t.wort('aus')/kern.FPS, t.wort('Ware')/kern.FPS, t.wort('hin')/kern.FPS
    b = Bau(); inn = hafen_stahl('#66757a', 1.2, .5); b.feld([[(-9+i*.5, 9+(.5 if i % 4 in (1, 2) else 0), z) for i in range(37)] for z in (-.5, 9)], inn, False); b.fertig('schott'); rng = np.random.default_rng(3); N3 = [container_netz(cont_mat(.6, t.N, 1.), 1, i, .05) for i in range(2)]
    for x, y, z, r in ((-3.05, 9.0, -.3, 0), (3.1, 9.2, -.3, 0), (-3.0, 9.0, 2.32, 0), (0.05, 8.9, 2.32, 0), (3.1, 9.1, 2.32, 0), (-3.0, 9., 4.94, 0), (.05, 9., 4.94, 0), (3.1, 9., 4.94, 0)): objekt('c', N3[int(rng.integers(2))], (x, y, z), (0, 0, -math.pi/2+r), tuple(1.2*q for q in ton_(rng)))
    cm = cont_mat(.5, t.N, 1.1); o = objekt('offen', container_netz(cm, 1, 3, .05, True), (0, 9.0, -.3), (0, 0, -math.pi/2), (.055, .16, .20))
    d = Bau()          # opened door leaves folded back
    for sx in (-1, 1): d.kiste((.05, 1.1, 2.3), (sx*1.36, 3.42, .98), cm, Matrix.Rotation(sx*.42, 3, 'Z'), fase=.01); [d.stab((sx*(1.40)+dx*sx, 3.40+dy, -.1), (sx*(1.40)+dx*sx, 3.40+dy, 2.1), .02, 'stahl_matt') for dx, dy in ((.13, -.25), (-.08, .26))]
    do = d.fertig('tueren'); do.color = (.055, .16, .20, 1); pn = pappe_mat(.75); k = Bau(); tm = mat('teddy', '#7a4a22', .75, relief=1., korn=110, fleck=.4)
    for x, y, z, g, a in ((-.72, 3.55, .16, (.78, .62, .62), .03), (.12, 3.60, .18, (.78, .62, .66), -.05), (.84, 3.62, .12, (.56, .6, .55), .06), (-.70, 3.62, .76, (.72, .58, .55), -.05), (.80, 3.70, .68, (.60, .55, .55), .1), (-.3, 4.4, .9, (.8, .6, .6), 0.), (.5, 4.4, 1.0, (.8, .6, .6), .05), (-.75, 4.5, 1.5, (.7, .6, .6), 0), (.1, 4.5, 1.5, (.8, .6, .5), .03), (.85, 4.5, 1.6, (.6, .6, .6), 0)): karton(k, g, (x, y, z), a, pn)
    k.fertig('kartons'); n = 13; Q = np.linspace(-1, 1, n); wk = Bau(); FN = []          # the carton that gives way: soft box
    for ax in range(3):
        for sg in (-1, 1): G = [[tuple(np.roll([sg, a, c], ax)) for a in Q] for c in Q]; FN += [G]; wk.feld(G, pn, True, sg < 0)
    wo = wk.fertig('weich'); V0 = np.array(wk.v); wme = wo.data; wme.materials.append(mat('klebeband', '#c9a77a', .25, lack=.5)); [setattr(p_, 'material_index', 1) for p_ in wme.polygons if all(V0[i][2] > .99 and abs(V0[i][1]) < .18 for i in p_.vertices)]; Cw = np.array([.10, 3.50, .80]); Gw = np.array([.38, .30, .29]); zr = np.random.default_rng(2).normal(0, 1, (len(V0), 3)); wo.modifiers.new('k', 'EDGE_SPLIT').split_angle = .75
    def weich(f):
        T = SEK(f); s = max(0, T-Th+.04); q = .10*min(1, max(0, (T-Tw)/(Th-Tw)))+(.9*min(1, s/.22)**2 if s < .22 else .9*(1+.05*math.exp(-(s-.22)*9)*math.sin((s-.22)*34))); u, v, w_ = V0.T; h = (w_+1)/2; x = u*(1+.10*q*np.sin(h*math.pi*.9)); kn = q*(.05*np.sin(u*4+w_*5)+.04*np.sin(v*5-w_*6+u*3)+.03*np.sin(w_*9+u*2)); x = x+kn*(np.abs(u) > .99); y = v*(1+.16*q*np.sin(h*math.pi*.9))-.75*q*h+kn*(np.abs(v) > .99); z = -1+2*h*(1-(.42+.22*u)*q)-.55*q*(1-u*u)*(1-v*v)*(h > .99)-.45*q*h*np.maximum(0, -v)+.05*q*np.sin(u*8+v*5)*h
        wme.vertices.foreach_set('co', (Cw+np.stack([x, y, z], 1)*Gw+0*zr).ravel()); wme.update()
    jedes(weich); hw = lambda T: .10+.24*min(1, max(0, T/1.2))
    def hoehe(X, Y, T): su = 0.55*np.exp(-((X+3.2-6.4*(T-Ta+.42))/.8)**2)*np.exp(-((Y-2.1)/1.6)**2); return hw(T)+su*(1+.16*np.sin(X*7.3+Y*4.1-T*17)+.13*np.sin(X*4.7-Y*8.3+T*11)+.08*np.sin(X*15+Y*11-T*23))+.045*np.sin(X*2.1+T*4.2+Y)+.028*np.sin(Y*3.3-T*5.5+X*1.4)+.016*np.sin(X*6.5+Y*4-T*9)
    wasserkoerper(wasser_mat(t.N, (.20, .38, .40), .45, True), -5, 5, -1.5, 9, hoehe, lambda X, Y, T: .16+.75*np.exp(-((X+3.0-6.4*(T-Ta+.42))/.9)**2)*np.exp(-((Y-2.1)/1.8)**2)+.35*np.exp(-((T-Ta-.3)/.7)**2)*np.exp(-((Y-2.3)/1.4)**2), 150, 120, False)
    F = [(x, y, z, w_, h) for x, y, z, w_, h in ((-1.6, 2.7, .05, .9, 1.3), (-.1, 2.6, .05, 1.3, 1.2), (.75, 2.2, .0, .9, .9), (-.85, 2.15, .0, .8, .8), (1.65, 2.4, .05, .9, 1.2), (-1.25, 2.5, .05, 1.2, 1.9), (-.45, 2.3, .0, 1.1, 1.5), (.45, 2.4, .0, 1.2, 1.8), (1.3, 2.6, .05, 1.1, 2.0), (-.9, 2.9, .3, 1., 2.3), (.9, 2.95, .3, 1., 2.2), (.0, 2.9, .3, .9, 1.9))]; xF = np.array([q[0] for q in F]); st_ = lambda T: np.clip(1-(T-(Ta-.10+(xF+1.3)*.10))/.20, 0, 1)
    db = Bau(); dr_ = np.random.default_rng(6)          # charred cartons and boards under the flames
    for i in range(26): db.kiste((dr_.uniform(.2, .6), dr_.uniform(.08, .3), .03), (dr_.uniform(-1.7, 1.7), dr_.uniform(2.1, 2.9), dr_.uniform(.0, .22)), mat('kohle', '#15110e', .8, relief=.5, korn=20), Matrix.Rotation(dr_.uniform(0, 3), 3, 'Z') @ Matrix.Rotation(dr_.uniform(-.4, .4), 3, 'X'), fase=.005)
    db.fertig('kohle'); flammen(t, F, st_, kraft=3.)
    l = punkt((0, 1.7, 1.9), 150, (1, .42, .12), .4); jedes(lambda f: setattr(l.data, 'energy', 150*float(st_(SEK(f)).mean())*(1+.3*math.sin(SEK(f)*13)+.15*math.sin(SEK(f)*31))))
    from common import area
    for a in (((-1.5, 1.2, 5.6), (0, 3.4, .5), 1.6, 620, (.80, .92, 1)), ((2.4, -1.4, 3.2), (.2, 3.4, .8), 1.2, 260, (1, .93, .84))): q = area(*a); q.visible_camera = q.visible_glossy = False
    rauch(t, 'dampf', 60, lambda a, S: (S[0]*1.9, 2.3+S[1]*.6, .3+3.6*a**.7+S[2]*.2), 1.5, .28, 1.15, unten='#ffffff', mitte='#a9bac0', oben='#f2f7f8', dichte=.75, glut=0., saat=6, tempo=.8, stark=lambda b: (1. if abs(b-Ta-.10) < .30 else .10 if b > Ta else 0.), vor=.3)
    def sp(q, T, i): return (q.uniform(-1.8, 1.8), q.uniform(1.9, 2.7), .35), (q.uniform(-.6, 1.6), q.uniform(-1.2, .3), q.uniform(1.2, 3.6))
    gischt(260, sp, .8, (.006, .020), 5, stoss=lambda T: 1. if abs(T-Ta) < .25 else 0., boden=.1)
    TB = Bau(); teddy(TB, tm, (0, 0, 0)); tme = TB.netz('teddy')
    for i, (x, y, dx, dy, r, ab, k_) in enumerate(((-1.55, 1.25, .62, -.02, (-1.15, .2, .5), 0, 1.25), (-.75, 1.75, .42, -.03, (-1.3, -.2, -.6), 0, 1.15), (1.75, 1.5, -.30, -.10, (-1.2, .3, 2.4), 0, 1.2))):
        o = objekt('teddy', tme, sc=(k_,)*3)
        def sw_(f, o=o, x=x, y=y, dx=dx, dy=dy, r=r, i=i): T = SEK(f); X, Y = x+dx*(T-.9), y+dy*T; z = float(hoehe(np.array(X), np.array(Y), T)); a = float(hoehe(np.array(X+.15), np.array(Y), T))-z; o.location = (X, Y, z-.01); o.rotation_euler = (r[0]+.10*math.sin(T*3+i), r[1]-a*2.5, r[2]+.22*T)
        jedes(sw_)
    def raus(k_, x, st, vx, vy):          # teddies that drop out of the burst carton, fall, dip in and bob
        o = objekt('teddy', tme, sc=(1.1,)*3)
        def fn(f):
            T = SEK(f)-Th-st; s_ = max(0, T); z = .95-.5*G_*s_*s_; tl = math.sqrt(2*(.95-.36)/G_); z = z if s_ < tl else hw(SEK(f))+.02-.16*math.exp(-(s_-tl)*4)*math.sin((s_-tl)*11); q = min(s_, tl+.25); o.location = (x+vx*q, 3.5+(vy-1.2)*q, z); o.hide_render = SEK(f) < Th-.05; o.rotation_euler = (-.3-2.4*min(s_, tl), vx*2*min(s_, .5), k_)
        jedes(fn)
    raus(.3, -.02, .02, -.35, -1.5); raus(-.8, .22, .10, .5, -1.2)
    kamera([(1, (-.35, -2.2, 1.05), (0, 3, 1.05)), (t.sek(Ta+.3), (-.2, -1.7, 1.0), (0, 3, .95)), (t.sek(Tw), (.0, -.75, .98), (.02, 3.3, .72)), (t.N, (.10, -.25, 1.02), (.02, 3.3, .62))], 34); start(t)
# ================================================================= das Schiff von oben: alle zahlen mit
BUNT = ['#c0392b', '#1f6fb2', '#2e9e6b', '#e8e6df', '#e2701d', '#6c3f9a', '#1aa3a8', '#8c1f3a']
def goldmuenze():          # invented blank coin: rim, inner ring, relief dots, no writing
    P = [(0, .11), (.55, .11), (.60, .16), (.68, .16), (.72, .11), (1.36, .11), (1.42, .19), (1.56, .19), (1.6, .15)]; o = dreh([(0, -.11)]+[(r_, -z) for r_, z in P[1:]]+[(r_, z) for r_, z in P[::-1]], mat('gold', '#f0b429', .22, 1.), 40, 'muenze'); return mesh(o)
def tageslicht(kraft=1.):
    himmel('#4f93c4', '#cfe3ec', '#8fb4c4', wolken=.35, kraft=.75*kraft, dunkel=rgb('#e8f0f4')); return sonne((.5, -.6, .85), 3.2*kraft, (1, .94, .84), 2)
def s6(t):          # one hold is sacrificed, then a coin from every container that was saved goes there
    leer(); tageslicht(); rng = np.random.default_rng(11); hell = lambda i, q, k: tuple(np.array(rgb(BUNT[int(rng.integers(8))]))*rng.uniform(.8, 1.1)); s = schiff(rng, '#22405c', 0., tonfn=hell, haus_licht=0., rost=.25, lagen={0: 3, 1: 3, 2: 4}, loecher=(3.5,)); g = s['g']; To, Tz = t.wort('geopfert')/kern.FPS, t.wort('zahlen')/kern.FPS
    wm = Stoff_('ruhig'); p = wm.ort('Position'); n = wm.rausch(p, .06, 6, .62, w=wm.zeit(t, .25)); wm.setz(farbe='#145a7c', rau=.12); wm.bump(n*1.6+wm.rausch(p, .5, 4, w=wm.zeit(t, .5))*.12, .6, 1.6); box((2400, 2400, 1), (0, 0, -.5), wm.m, r=0); stampfen(g, .35, .5, 6.5, 0., .25)
    L = [3, 4]; xm = (s['bays'][3][0]+s['bays'][4][0])/2; z0 = s['bays'][3][1]-.5; b = Bau(); st = hafen_stahl('#d8dcdc', .5, .5); bw = 31.; bl = 29.
    for sx in (-1, 1): b.kiste((.6, bw, 3.4), (xm+sx*bl/2, 0, z0+1.2), st, fase=.1); b.kiste((bl, .6, 3.4), (xm, sx*bw/2, z0+1.2), st, fase=.1)
    b.fertig('luke').parent = g; bm_ = Stoff_('becken'); bm_.setz(farbe='#0f4a5c', rau=.05); bm_.bump(bm_.rausch(bm_.ort(), .5, 4, w=bm_.zeit(t, 1.3)), .7, .5); w = box((bl-.6, bw-.6, .2), (xm, 0, z0+1.9), bm_.m, r=0); w.parent = g
    opfer = [(o, o.location.copy(), tuple(o.color), rng.uniform(0, .22), rng.uniform(-.09, .09), rng.uniform(-.07, .07), k) for o, i, q, k in s['stapel'] if i in L]; zt = {}
    for o, i, q, k in s['stapel']:
        if i in L: zt[i, q] = max(zt.get((i, q), 0), k)
    for j, (o, i, q, k) in enumerate([x for x in s['stapel'] if x[1] in L]): opfer[j] = (*opfer[j][:6], zt[i, q]-k)
    def sink(f):
        T = SEK(f)
        for o, p, c, d, rx_, ry_, u in opfer:
            a = max(0., T-To-d); e = min(1., a/.75)**2*(1 if a < .75 else 1-.0) ; ziel = z0+(1.2 if u == 0 and d < .10 else -4.5)+rx_*6-u*2.62+(.18*math.sin(T*2.2+d*30) if a > .75 else 0); z = p.z+(ziel-p.z)*e; o.location = (p.x, p.y, z); o.rotation_euler = (rx_*e, ry_*e, 0); v = min(1, a/.6); o.color = (*[c_*(1-.72*v)+.006*v for c_ in c[:3]], 1); o.hide_render = z < z0-6
    jedes(sink)
    def pl(q, T, i): return (xm+q.uniform(-13, 13), q.uniform(-14, 14), z0+2), (q.normal(0, 2), q.normal(0, 2), q.uniform(5, 13))
    gischt(260, pl, 1.6, (.08, .24), 7, stoss=lambda T: 1. if To+.35 < T < To+.9 else (.35 if T > Tz+.85 else 0), boden=z0+1.5).parent = g
    me = goldmuenze(); mm = me.data; bpy.data.objects.remove(me); top = {}
    for o, i, q, k in s['stapel']:
        if i not in L and (o == s['gelb'] or k >= top.get((i, q), (0, 0))[1]) and not (i == 0 and q == 0 and top.get((0, 0)) and top[0, 0][0] == s['gelb']): top[i, q] = (o, k)
    C = []
    for (i, q), (o, k) in top.items():
        p = o.location+Vector((0, 0, 2.7)); ge = o == s['gelb']; d = (abs(p.x-xm)/190*.42+rng.uniform(0, .16)) if not ge else .0; m_ = objekt('muenze', mm, eltern=g, sc=(1.0,)*3); C.append((m_, p, Vector((xm+rng.uniform(-9, 9), rng.uniform(-10, 10), z0+1.6)), Tz-.12+d, 1.05+rng.uniform(-.08, .1), rng.uniform(5, 9), rng.uniform(0, 6), 1.5 if ge else 1.0, 24 if ge else 15+rng.uniform(-3, 4)))
    def fl(f):
        T = SEK(f)
        for m_, a, b_, t0, du, sp, ph, gr_, h in C:
            u = (T-t0)/du; m_.hide_render = u > 1.02 or u < -.35
            if m_.hide_render: continue
            r = min(1, max(0, (u+.35)/.35)); u = max(0, u); m_.scale = (gr_*r,)*3; m_.location = a.lerp(b_, u)+Vector((0, 0, h*4*u*(1-u)+1.7*gr_*r)); m_.rotation_euler = (math.pi/2+sp*max(0, T-t0), 0, ph)
    jedes(fl); y = s['gelb'].location
    kamera([(1, (124, -34, 36), (y.x-4, y.y+5, y.z-3)), (t.wort('Regel'), (122, -46, 98), (42, 0, 8)), (t.wort('geopfert'), (100, -44, 112), (38, 0, 8)), (t.wort('zahlen'), (106, -30, 108), (40, 0, 8)), (t.N, (108, -14, 98), (44, 0, 9))], 42); start(t); dunst('#a9cbd8', 1400, 100, .8)
# ================================================================= Antike
def amphore_netz():
    m = mat('ton', '#b8602f', .75, relief=.4, korn=14, fleck=.45, fleck_farbe='#7f3a1c'); o = dreh([(0, -.52), (.035, -.50), (.05, -.42), (.13, -.25), (.185, -.02), (.19, .10), (.16, .22), (.085, .30), (.062, .36), (.06, .47), (.082, .485), (.084, .53), (.055, .535), (.05, .47), (0, .44)], m, 40, 'amphore'); O = [mesh(o)]
    for s_ in (-1, 1): O.append(mesh(schlauch([(s_*.06, 0, .46), (s_*.14, 0, .45), (s_*.165, 0, .34), (s_*.145, 0, .23)], .017, m, n=10)))
    b = Bau()
    for o in O: M_ = o.matrix_world; b.roh([M_ @ v.co for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons], m, True); bpy.data.objects.remove(o)
    return b.netz('amphore')
def planken_mat():
    s = Stoff_('planken'); o = s.ort(); x, y, z = s.teil(o); v = s.attr('vv'); k = (v*13.).fract(); fu = (k-.5).abs().stufe(.44, .49); g = s.rausch(s.vek(x*.6, v*30., 0.), 2., 6, .65); n = s.rausch(o, .8, 5); c = s.misch((g*1.5-.35).clamp(), '#33200f', '#7d5430'); c = s.misch(((n-.5)*1.6).clamp(), c, '#1f1a14'); c = s.misch(fu, c, '#0c0805'); s.setz(farbe=c, rau=.42, lack=.35); return s.bump(fu*-1.+g*.35, .8, .05).m
def altes_schiff():
    g = bpy.data.objects.new('kahn', None); bpy.context.scene.collection.objects.link(g); L, B = 21., 6.4; pm = planken_mat(); ho = holz_mat('#7a5230', '#3a2413', .2, .3); hd = holz_mat('#5b3a20', '#28170b', .2, .3); O = []
    rand = lambda u: 1.9+2.6*abs(2*u-1)**2.6+(.9*max(0, (u-.72)/.28)**2 if u > .72 else 0)
    U = np.linspace(0, 1, 60); V = np.linspace(0, 1, 18)
    def pt(u, v, sy, dick=0.): q = abs(2*u-1); br = B/2*(1-q**2.5)**.62; z = -1.7+(rand(u)+1.7)*v; b_ = br*math.sin(min(1, .30+v*.85)*math.pi/2)**.8; x = -L/2+L*u*1.+(.9*(2*u-1)*v**2); return (x, sy*(b_+.09), z)
    for sy in (-1, 1):
        P = [[pt(u, v, sy) for u in U] for v in V]; me = bpy.data.meshes.new('rumpf'); f = [(j*60+i, j*60+i+1, (j+1)*60+i+1, (j+1)*60+i) for j in range(17) for i in range(59) if not (sy < 0 and j >= 15 and 24 <= i <= 33)]; me.from_pydata([q for r in P for q in r], [], f if sy < 0 else [q[::-1] for q in f]); me.materials.append(pm); me.polygons.foreach_set('use_smooth', [True]*len(f)); a = me.attributes.new('vv', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.repeat(V, 60).astype('f4')); o = objekt('rumpf', me); d = o.modifiers.new('d', 'SOLIDIFY'); d.thickness = .12; O.append(o)
        for a_, e_ in (((0, 24), (33, 59)) if sy < 0 else ((0, 59),)): O.append(schlauch([Vector(pt(U[i], 1, sy))+Vector((0, 0, .04)) for i in range(a_, e_+1, 3)], .11, hd, n=8))
        O.append(schlauch([Vector(pt(u, .62, sy))+Vector((0, sy*.05, 0)) for u in U[::3]], .10, hd, n=8))
    b = Bau(); zd = 1.12
    for i in range(20):          # deck planks
        y = -2.85+i*.3; hb = [x for x in np.linspace(-9.6, 9.6, 80) if abs(y) < B/2*(1-abs(2*((x+L/2)/L)-1)**2.5)**.62-.12]
        if hb: b.kiste((hb[-1]-hb[0], .285, .08), ((hb[-1]+hb[0])/2, y, zd), ho, fase=.01)
    b.stab((.8, 0, -.5), (.8, 0, 12.2), .21, hd, 16); b.kiste((3.0, 2.6, 1.5), (-7.4, 0, zd+.9), ho, fase=.05); b.kiste((3.3, 2.9, .12), (-7.4, 0, zd+1.72), hd, fase=.03)
    b.stab((.45, -5.2, 10.9), (.45, 5.2, 10.9), .13, hd, 12)
    for sy in (-1, 1): b.stab((-8.6, sy*2.4, 3.4), (-9.9, sy*3.1, -.8), .09, hd, 10); b.kiste((.9, .07, 1.7), (-9.85, sy*3.05, -.5), hd, Matrix.Rotation(.3, 3, 'Y'), fase=.03)
    O.append(b.fertig('deck')); tau = mat('tau', '#8c7448', .9, relief=.5, korn=30)
    for a_, e_ in (((.8, 0, 12), (10.6, 0, 4.9)), ((.8, 0, 12), (-10.4, 0, 4.2)), ((.8, -.1, 11.5), (-1.7, -3.1, 2.1)), ((.8, .1, 11.5), (-1.7, 3.1, 2.1)), ((.8, -.1, 11.5), (3.2, -3.1, 2.1)), ((.8, .1, 11.5), (3.2, 3.1, 2.1))): b2 = Bau(); b2.stab(a_, e_, .032, tau, 6); O.append(b2.fertig('tau'))
    O.append(schlauch([(-10.3, 0, 3.6), (-11.0, 0, 5.2), (-10.9, 0, 6.4), (-10.0, 0, 6.8)], .20, hd, [1.4, 1.1, .8, .35])); O.append(schlauch([(9.8, 0, 3.6), (11.2, 0, 5.2), (11.6, 0, 6.2)], .20, hd, [1.4, 1.1, .7]))
    for o in O: o.parent = g
    return g, zd+.04
def segel(t, g):
    """square sail, filled by gusts, foot corners held by sheets"""
    s = Stoff_('segel'); x, y, z = s.teil(s.ort()); n = s.rausch(s.ort(), .7, 5); w = s.rausch(s.skal(s.ort(), (1, 60, 60)), 1., 2); st = ((y+20.)*.62).fract(); c = s.misch(n, '#a99c80', '#d9cfb4'); c = s.misch((st-.5).abs().stufe(.47, .49)*.6, c, '#6f6248'); s.setz(farbe=c, rau=.9); s.bump(w*.3+n*.4, .3, .02)
    nu, nv = 34, 30; me = bpy.data.meshes.new('segel'); f = [(j*nu+i, j*nu+i+1, (j+1)*nu+i+1, (j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)]; me.from_pydata([(0, 0, 0)]*(nu*nv), [], f); me.materials.append(s.m); me.polygons.foreach_set('use_smooth', [True]*len(f)); o = objekt('segel', me, eltern=g); U, V = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv))
    def fn(f_):
        T = SEK(f_); b = 1.75*(1+.16*math.sin(T*2.1)+.08*math.sin(T*5.3+1)); X = .75+b*(1-U**2*.86)*np.sin(np.pi*np.clip(V, 0, 1)**.8*.93)+.10*np.sin(U*6+V*9-T*11)*V*(.3+np.abs(U)); Y = U*(4.9-.55*V-.25*np.sin(V*np.pi)); Z = 10.75-7.4*V+.55*V**6*(1-U**2)+.05*np.sin(U*8+T*9)*V; me.vertices.foreach_set('co', np.stack([X, Y, Z], 2).ravel()); me.update()
    jedes(fn)
    tau = mat('tau2', '#8c7448', .9)
    for sy in (-1, 1): schlauch([(.8, sy*4.3, 3.4), (-2.2, sy*3.5, 2.5), (-4.2, sy*2.9, 2.3)], .03, tau).parent = g
def s7(t):          # antiquity, same storm: jars roll over the edge, fall and hit the water
    leer(); sturm(t); g, zd = altes_schiff(); segel(t, g); am = amphore_netz(); rng = np.random.default_rng(9); See = dict(gr=70, wdh=5, hoehe=2.0, wind=9, start=31, res=14); meer(t, **See); Tw = t.wort('über')/kern.FPS
    def lage(T): a = 2*math.pi*T/4.6; R = Matrix.Translation((0, 0, .15+.55*math.sin(a+.4))) @ Matrix.Rotation(math.radians(7+7*math.sin(2*math.pi*(T-Tw+.75)/4.6)), 4, 'X') @ Matrix.Rotation(math.radians(5.5*math.sin(a-.5)), 4, 'Y'); return R
    jedes(lambda f: setattr(g, 'matrix_world', lage(SEK(f))))
    for i in range(34): x = rng.uniform(-5.2, 6.4); y = rng.uniform(-.2, 2.3) if -3 < x < 2.4 else rng.uniform(-1.9, 2.); q = rng.random() < .75; objekt('a', am, (x, y, zd+(.52 if q else .19)), ((rng.normal(0, .10), rng.normal(0, .10), rng.uniform(0, 6)) if q else (math.pi/2, 0, rng.uniform(0, 6))), eltern=g)
    W_ = []; AB = [(-1.35, Tw-.75), (.15, Tw-.12), (-.55, Tw+.30), (1.0, Tw+.72), (-1.7, Tw+1.15), (.4, Tw+1.75)]
    for j, (x0, ta) in enumerate(AB):
        o = objekt('wurf', am); o.rotation_mode = 'QUATERNION'; y0, ye = -.9, -3.25; r = .19; roll = .85; Rl = Matrix.Rotation(math.pi/2, 4, 'Y') @ Matrix.Rotation(rng.uniform(0, 6), 4, 'Z'); p1 = lage(ta) @ Vector((x0, ye, zd+r)); p0 = lage(ta-.05) @ Vector((x0, ye+.15, zd+r)); v = (p1-p0)/.05*1.; tw = (v.z+math.sqrt(max(0, v.z**2+2*G_*(p1.z-.1))))/G_; W_.append((p1+Vector((v.x*tw, v.y*tw, -p1.z)), ta+tw)); kp = rng.uniform(-1.5, 1.5)
        def fn(f, o=o, x0=x0, ta=ta, p1=p1, v=v, tw=tw, Rl=Rl, kp=kp, j=j):
            T = SEK(f); s_ = T-ta
            if s_ < 0:
                u = max(0, 1+s_/roll)**2; y = y0+(ye-y0)*u; M_ = lage(T) @ Matrix.Translation((x0, y, zd+r)) @ Matrix.Rotation((y-y0)/-r*-1, 4, 'X') @ Rl
            else:
                q = min(s_, tw); p = p1+v*q+Vector((0, 0, -.5*G_*q*q)); w = (ye-y0)/r+s_*9 if s_ < tw else (ye-y0)/r+tw*9+(1-math.exp(-(s_-tw)*4))*1.2; k = kp*q
                if s_ > tw: n = s_-tw; p = p1+v*tw+Vector((v.x*.1*n, v.y*.25*(1-math.exp(-n*2)), 0)); p.z = -.05-.9*math.exp(-n*2.2)*math.sin(n*4.2)+.35*math.sin(T*1.9+j)
                M_ = Matrix.Translation(p) @ Matrix.Rotation(k, 4, 'Y') @ Matrix.Rotation(w, 4, 'X') @ Rl
            l, q_, sc = M_.decompose(); o.location = l; o.rotation_quaternion = q_
        jedes(fn)
    def pl(q, T, i): (p, tt) = W_[i % len(W_)]; a = q.uniform(0, 6.28); r_ = q.uniform(.05, .28); v = q.uniform(.5, 2.4); return (p.x+r_*math.cos(a), p.y+r_*math.sin(a), .1), (v*math.cos(a), v*math.sin(a), q.uniform(2.5, 6.8))
    for j, (p, tt) in enumerate(W_):
        def pj(q, T, i, p=p): a = q.uniform(0, 6.28); v = q.uniform(.3, 2.); return (p.x+.2*math.cos(a), p.y+.2*math.sin(a), .1), (v*math.cos(a), v*math.sin(a), q.uniform(2.2, 6.6))
        n = 260; einmal(n, pj, tt, 1.5, (.008, .024), 20+j)
    def bu(q, T, i): u = q.uniform(-1, 1); return (u*9.5, -3.2*(1-abs(u)**2.5)-.3, .2), (q.uniform(-3, 0), q.uniform(-3, -.5), q.uniform(1.5, 5.5)*(.6+.4*math.sin(T*2.4+u*3)))
    gischt(700, bu, 1.2, (.006, .018), 4, wind=(-3, 1, 0)); rauch(t, 'nebel', 14, lambda a, S: (9.6-13*a+S[0]*2, -2.4+S[1]*1.5-1.4*a, .4+2.*a*(1.6-a)), 2.1, .7, 2.6, unten='#a8bac2', mitte='#8599a2', oben='#c0ced4', dichte=.17, glut=0., saat=2, vor=.3)
    for (p, k_) in (((-7, -13, 9), 9500), ((5, -11, 5), 1500)): spot(p, (0, 0, 3), k_, (.80, .90, 1), 80, 1., 2.)
    spot((-13, 7, 9), (0, 0, 5), 3800, (1, .80, .55), 70, 1., 1.); regen(t, (0, -9, 4), (18, 14, 14), 420, r=.005)
    kamera([(1, (7.5, -17.5, 3.0), (.6, 0, 3.7)), (t.sek(Tw), (3.5, -15.0, 2.7), (.2, -.6, 2.3)), (t.N, (-1.5, -13.6, 2.6), (-.4, -1.6, 1.5))], 31, hand=1.6); start(t); dunst('#64777f', 260, 20, .9)
def einmal(n, q, t0, dauer, r, saat, m=None):
    """one burst of drops at second t0"""
    g = np.random.default_rng(saat); Z = [q(g, t0, i) for i in range(n)]; P = np.array([z[0] for z in Z], float); V = np.array([z[1] for z in Z], float); R = g.uniform(*r, n); D = g.uniform(0, .10, n)
    def fn(T): a = np.maximum(0, T-t0-D)[:, None]; p = P+V*a; p[:, 2] -= .5*G_*a[:, 0]**2; v = V.copy(); v[:, 2] -= G_*a[:, 0]; return p, v, R*((a[:, 0] > 0) & (a[:, 0] < dauer) & (p[:, 2] > -.4)), 1+np.clip(np.linalg.norm(v, axis=1)*.12, 0, 2)
    return teilchen(n, fn, m or tropfen_mat(), 'platsch', 1)
# ================================================================= Suezkanal
def bagger():
    """small excavator, 9 m, returns (g, upper, boom, stick, bucket)"""
    ge = mat('bagger', '#e8871a', .35, lack=.4, fleck=.2, korn=3); dk = mat('bagger_dunkel', '#22262a', .6, relief=.2); gl = mat('scheibe', '#1c3340', .08, lack=.6); st = 'stahl_matt'; E = lambda n, l, p: (lambda e: (bpy.context.scene.collection.objects.link(e), setattr(e, 'location', l), setattr(e, 'parent', p), e)[-1])(bpy.data.objects.new(n, None)); g = E('bagger', (0, 0, 0), None); b = Bau()
    for sy in (-1, 1):
        b.kiste((4.4, .6, .85), (0, sy*1.15, .48), dk, fase=.36)
        for i in range(14): b.kiste((.20, .66, .06), (-1.95+i*.3, sy*1.15, .93), dk, fase=.02); b.kiste((.20, .66, .06), (-1.95+i*.3, sy*1.15, .03), dk, fase=.02)
    b.kiste((2.2, 1.8, .5), (0, 0, .85), dk, fase=.05); b.fertig('ketten').parent = g; o = E('oben', (0, 0, 1.15), g); b = Bau(); b.kiste((3.6, 2.5, 1.2), (-.7, 0, .72), ge, fase=.18); b.kiste((1.5, 1.05, 1.75), (.85, .7, 1.1), ge, fase=.12); b.kiste((1.52, .85, .95), (.9, .7, 1.35), gl, fase=.05); b.kiste((1.2, 1.07, .95), (.85, .7, 1.35), gl, fase=.05); b.stab((-1.7, -.7, 1.3), (-1.7, -.7, 1.9), .09, dk); b.fertig('haus').parent = o
    a1 = E('ausleger', (1.2, -.15, .5), o); b = Bau(); [b.kiste((L_, .42, .5), c, ge, Matrix.Rotation(-w, 3, 'Y'), fase=.05) for L_, c, w in ((2.8, (1.05, 0, 1.0), .85), (2.9, (3.1, 0, 2.05), .08))]; b.stab((.5, -.28, .1), (1.9, -.28, 1.7), .09, st); b.fertig('a').parent = a1
    a2 = E('stiel', (4.45, 0, 2.1), a1); b = Bau(); b.kiste((.36, .36, 3.0), (0, 0, -1.3), ge, fase=.05); b.stab((-1.2, 0, .5), (0, 0, .15), .08, st); b.fertig('b').parent = a2; a3 = E('loeffel', (0, 0, -2.75), a2); b = Bau(); A = np.linspace(-.3, 2.5, 9); b.feld([[(.15-.62*math.sin(q), y, -.1-.62+.62*math.cos(q)) for q in A] for y in (-.5, .5)], dk)
    for y in (-.5, .5): b.roh([(.15-.62*math.sin(q), y, -.1-.62+.62*math.cos(q)) for q in A], [tuple(range(9))], dk)
    k = b.fertig('l'); k.parent = a3; k.modifiers.new('d', 'SOLIDIFY').thickness = .06; return g, o, a1, a2, a3
def schlepper(farbe='#b5342a'):
    b = Bau(); r = mat('schl'+farbe, farbe, .4, lack=.3); w = mat('schlw', '#e6e8e6', .4); d = mat('fenster', '#0a1218', .08, lack=.5); X = np.linspace(-1, 1, 21); hb = lambda x: 5*(1-max(0, x)**2.6)**.7*(1 if x > -.8 else .92); P = [[(x*15, sy*hb(x), z) for x in X] for sy in (-1, 1) for z in (-1, 3.2+0)]; b.feld(P[:2], r, True); b.feld(P[2:], r, True, True); b.feld([[(x, y, 2.4) for x, y, _ in P[1]], [(x, y, 2.4) for x, y, _ in P[3]]], mat('schldeck', '#6b4a3a', .7), False); b.kiste((.3, 9.2, 4), (-15, 0, 1.2), r); b.kiste((10, 6.6, 3), (1, 0, 3.9), w, fase=.2); b.kiste((5, 5.4, 2.6), (2.4, 0, 6.6), w, fase=.2); b.kiste((5.1, 5.5, 1.), (2.4, 0, 7.0), d); b.stab((1, 0, 7.8), (1, 0, 13), .2, w); b.stab((-3, 0, 5), (-3, 0, 9), 1., r, 14)
    for i in range(7): b.stab((15.1-abs(i-3)*.8, (i-3)*1.4, 1.8), (15.7-abs(i-3)*.8, (i-3)*1.4, 1.8), .7, 'gummi', 10)
    return b.netz('schlepper')
def s9(t):          # the giant ship is wedged across the canal; a tiny digger works at the bow; the camera rises over the queue
    leer(); himmel('#6fa6c8', '#e6dcc6', '#cdb78f', wolken=.2, kraft=.7, dunkel=rgb('#f2ece0')); sonne((-.55, -.45, .75), 3.6, (1, .90, .74), 1.5).visible_glossy = False; rng = np.random.default_rng(12); W_ = 68.; KW = math.radians(48)
    sa = Stoff_('sand'); p = sa.ort('Position'); x, y, z = sa.teil(p); n = sa.rausch(p, .012, 7, .6); f = sa.rausch(p, .35, 6, .65); f2 = sa.rausch(p, 3.0, 4, .6); c = sa.misch(n.stufe(.35, .65), '#b98d58', '#dcb884'); c = sa.misch(((f-.5)*1.4).clamp(), c, '#9a7446'); c = sa.misch(1-z.stufe(.2, 1.8), c, '#6e5233'); st = (x.abs()-104.).abs().stufe(6., 5.); c = sa.misch(st*.85, c, sa.misch(f, '#5c5a58', '#6e6b67')); sa.setz(farbe=c, rau=.92); sa.bump(f+f2*.25+n*3., .7, .5)
    X = np.concatenate([np.linspace(-900, -130, 24), np.linspace(-122, -56, 34), np.linspace(-50, 50, 6), np.linspace(56, 122, 34), np.linspace(130, 900, 24)]); Y = np.linspace(-1500, 1300, 420); P = []
    def land(x_, y_):
            a = abs(x_)-W_-2.2*math.sin(y_*.021+(3 if x_ > 0 else 0))-1.3*math.sin(y_*.083); h = -4+9*min(1, max(0, (a+6)/22))**1.0; h += max(0, a-55)*.035*(1+math.sin(x_*.011+y_*.006)*math.cos(y_*.009-x_*.004)) if a > 55 else 0; bg = math.exp(-((x_-85)**2+(y_-78)**2)/260) if x_ > 0 else 0; return (x_, y_, h+bg*4.5+.25*math.sin(x_*.9+y_*.7)*(a > -4))
    P = [[land(x_, y_) for x_ in X] for y_ in Y]
    b = Bau(); b.feld(P, sa.m); b.fertig('wueste'); wm = Stoff_('kanal'); p = wm.ort('Position'); x, y, z = wm.teil(p); n = wm.rausch(p, .10, 5, .6, w=wm.zeit(t, .3)); wm.setz(farbe=wm.misch(x.abs().stufe(40, 68), '#1d6b70', '#6f9a80'), rau=.12); wm.bump(n+wm.rausch(p, .7, 4, w=wm.zeit(t, .7))*.25, .5, .8); box((2*W_+30, 2900, .2), (0, -100, -.1), wm.m, r=0)
    hell = lambda rg: (lambda *a: tuple(np.array(rgb(BUNT[int(rg.integers(8))]))*rg.uniform(.6, .95))); s = schiff(rng, '#2c4a3f', 0., gelb=False, tonfn=hell(rng), haus_licht=0.); g = s['g']; g.rotation_euler[2] = KW; g.location = (0, 0, .6); Bg = Vector((_bug(2)*math.cos(KW), _bug(2)*math.sin(KW), 0))
    for i, (yy, xx, fa) in enumerate(((-300, 8, '#3a2f36'), (-600, -10, '#27425a'), (-900, 6, '#4a2a26'), (-1200, -6, '#26323a'))): q = schiff(np.random.default_rng(20+i), fa, 0., gelb=False, tonfn=hell(np.random.default_rng(30+i)), haus_licht=0.)['g']; q.rotation_euler[2] = math.pi/2; q.location = (xx, yy, 0)
    bg = bagger(); bg[0].location = (Bg.x+15, Bg.y-6., min(land(Bg.x+15+a_, Bg.y-6+b_)[2] for a_ in (-2.5, 0, 2.5) for b_ in (-2, 0, 2))+.25); bg[0].rotation_euler[2] = 2.6; bg[0].scale = (1.35,)*3
    def gr_(f): T = SEK(f); u = T/2.6*2*math.pi; bg[1].rotation_euler[2] = .10+.75*max(0, math.sin(u-1.9))**1.0; bg[2].rotation_euler[1] = .16+.20*math.sin(u); bg[3].rotation_euler[1] = -.35+.45*math.sin(u-.8); bg[4].rotation_euler[1] = .5+.75*math.sin(u-1.4)
    jedes(gr_); L = Vector((Bg.x+7.5, Bg.y-2., 5.)); rauch(t, 'staub', 22, lambda a, S: (L.x+S[0]*2+13*a, L.y+S[1]*2-6*a, L.z+S[2]+5*a), 2.4, 1., 5.2, unten='#d9b98a', mitte='#b8935f', oben='#e6cda2', dichte=.20, glut=0., saat=4)
    def san(q, T, i): return (L.x+q.normal(0, .5), L.y+q.normal(0, .5), 8+q.uniform(-1, .5)), (q.normal(0, .7), q.normal(0, .7), 0)
    gischt(120, san, 1.0, (.04, .12), 6, mat('sandkorn', '#b8894f', .9), boden=4.)
    tn = schlepper(); Hk = Vector((-math.cos(KW), -math.sin(KW), 0)); sr = Vector((math.sin(KW), -math.cos(KW), 0))
    for k, (u, sd) in enumerate(((86, 1), (58, 1), (74, -1))):
        q = Hk*u+sr*sd*(16+15.8); o = objekt('schlepper', tn, (q.x, q.y, 0)); w = (-sr*sd); a_ = math.atan2(w.y, w.x); o.rotation_euler[2] = a_; jedes(lambda f, o=o, q=q, w=w, k=k: setattr(o, 'location', q+w*(.35*math.sin(SEK(f)*1.7+k))+Vector((0, 0, .15*math.sin(SEK(f)*2.1+k))))); rauch(t, f'kiel{k}', 16, lambda a, S, q=q, w=w: tuple(q-w*(15+30*a)+Vector((S[0]*3*(1+a), S[1]*3*(1+a), .7))), 2.6, 1.6, 6., unten='#dcebea', mitte='#a9c6c4', oben='#f4faf9', dichte=.5, glut=0., saat=8+k, vor=.05)
    bh = Bau()          # sheds, lamp posts and palms along the bank road
    for i in range(34): yy = -1200+i*70; sx = 1 if i % 3 else -1; bh.kiste((rng.uniform(7, 14), rng.uniform(8, 20), 5), (sx*rng.uniform(125, 170), yy+rng.uniform(-20, 20), 7.5), mat('lehm', '#cfae82', .9, relief=.3, korn=1, fleck=.3), fase=.2)
    for i in range(90): bh.stab((sx_ := (95 if i % 2 else -95), -1400+i*28, 4), (sx_, -1400+i*28, 14), .18, 'stahl_matt', 6)
    bh.fertig('ufer'); gm = mat('gruen', '#4f6b2e', .9, relief=.4, korn=2, fleck=.5); pb = Bau()
    for i in range(9): a = i*.7; pb.feld([[(math.cos(a)*r_-math.sin(a)*w_, math.sin(a)*r_+math.cos(a)*w_, 6.6+1.1*r_-.42*r_*r_) for r_ in np.linspace(0, 3.4, 6)] for w_ in (-.35, .35)], gm)
    pb.stab((0, 0, -1), (.2, 0, 6.6), .2, mat('stamm', '#6a4e33', .9), 7); pn = pb.netz('palme')
    for i in range(110): objekt('palme', pn, ((1 if rng.random() < .6 else -1)*rng.uniform(114, 200), rng.uniform(-900, 700), 5), (0, 0, rng.uniform(0, 6)), sc=(rng.uniform(.8, 1.5),)*3)
    a = t.wort('traf'); kamera([(1, (Bg.x+30, Bg.y-38, 13), (Bg.x+9, Bg.y-3, 8.2)), (a, (Bg.x+42, Bg.y-66, 34), (Bg.x+1, Bg.y-10, 5)), (t.N, (110, -440, 640), (4, -155, 0))], 38); start(t); dunst('#e3d6bd', 2600, 250, .8)
# ================================================================= Hafen
TY = 1.15          # the gate stands in the plane y = TY
def boden_mat():
    s = Stoff_('kai'); p = s.ort('Position'); n = s.rausch(p, .32, 5, .55); f = s.rausch(p, 7, 5, .6); r = s.rausch(p, 1.3, 6, .7); pf = n.stufe(.50, .56); x, y, z = s.teil(p); fu = ((x*.2).fract()-.5).abs().stufe(.492, .497).max(((y*.2).fract()-.5).abs().stufe(.492, .497)); c = s.misch(r, '#6d7072', '#8f9191'); c = s.misch(fu*.8, c, '#33352f'); c = s.misch(pf*.62, c, '#23292c'); s.setz(farbe=c, rau=.85-pf*.80, spec=.5); return s.bump((f+r*.7)*(1-pf), .35, .012).m
def tor():
    """sliding gate leaf (origin at its left lower corner, 5.6 m wide, 2.7 m high) and the fixed posts"""
    st = hafen_stahl('#5d6b72', .7, .45); vz = hafen_stahl('#aab2b5', .35, .35); ge = hafen_stahl('#d9a11c', .4, .45); b = Bau(); W_, H_ = 5.6, 2.7
    for z in (.16, 1.25, H_): b.kiste((W_, .07, .09), (W_/2, 0, z), st, fase=.012)
    for x in (.04, W_/2, W_-.04): b.kiste((.08, .08, H_-.1), (x, 0, H_/2+.08), st, fase=.012)
    for i in range(43): x = .04+(i+1)*.1255; b.stab((x, 0, .18), (x, 0, H_+.16), .0125, vz, 8)
    for x in (.7, W_-.7): b.stab((x, -.045, .06), (x, .045, .06), .06, 'dunkelstahl', 18)
    b.kiste((.16, .05, .24), (W_-.10, -.055, 1.12), 'dunkelstahl', fase=.012); g = b.fertig('tor'); f = Bau()
    for x in (-2.86, 2.93): f.kiste((.2, .2, 3.1), (x, TY+(.0 if x > 0 else .22), 1.55), st, fase=.02); f.kiste((.24, .24, .05), (x, TY+(.0 if x > 0 else .22), 3.12), st, fase=.01)
    f.kiste((.03, .10, .34), (2.80, TY-.07, 1.12), 'dunkelstahl', fase=.008); f.kiste((14, .06, .03), (-3, TY, .012), 'stahl_matt')
    for sx, x0 in ((-1, -2.98), (1, 3.05)):          # fixed fence left and right, behind the gate line on the left
        yy = TY+(.22 if sx < 0 else 0)
        for z in (.16, 1.4, 2.7): f.kiste((9, .05, .06), (x0+sx*4.5, yy, z), st)
        for i in range(72): x = x0+sx*(i+.5)*.1255; f.stab((x, yy, .1), (x, yy, 2.86), .0125, vz, 6)
    f.fertig('zaun'); r = Bau(); r.stab((0, 0, 0), (.42, 0, 0), .020, vz, 14); r.stab((.05, 0, 0), (.05, -.10, 0), .013, vz, 10); return g, r.fertig('riegel')
def hafen(t, abend=1.):
    himmel('#6d8794', '#e8cfa8', '#7a7a74', wolken=.8, kraft=1.0, t=t, dunkel=rgb('#5c707c'), sonne=((-.8, .75, .22), (1., .72, .40), .9, 9)); sonne((-.62, -.52, .55), 3.6, (1, .84, .64), 3); sonne((.4, .8, .5), .7, (.7, .84, 1.), 10)
    b = Bau(); b.kiste((220, 220, .2), (0, 60, -.1), boden_mat()); b.fertig('kai'); rng = np.random.default_rng(6); N3 = [container_netz(cont_mat(.25, 0, 1.), 0, i, .05) for i in range(3)]
    for x0, y0, nx, ny, w in ((-9.5, 26, 3, 2, 0), (8.5, 30, 4, 2, 0), (-16, 12, 1, 1, 1), (14, 13, 1, 2, 1), (-24, 48, 5, 2, 0), (10, 52, 6, 2, 0)):
        for i in range(nx):
            for j in range(ny):
                for k in range(int(rng.integers(3, 6))): objekt('c', N3[int(rng.integers(3))], ((x0+i*2.55, y0+j*13+rng.normal(0, .05), k*2.62) if not w else (x0, y0+j*13, k*2.62)), (0, 0, math.pi/2+rng.normal(0, .003)), tuple(1.25*q for q in ton_(rng)))
    kr = hafen_stahl('#3f6f8c', .6, .45); kr2 = hafen_stahl('#b9bfc0', .5, .5); b = Bau()          # far quay cranes
    for x in (-34, 4, 40):
        y = 105
        for dx in (-8, 8):
            for dy in (0, 16): b.kiste((1.2, 1.4, 44), (x+dx, y+dy, 22), kr)
            b.kiste((1.1, 17, 1.6), (x+dx, y+8, 24), kr)
        b.kiste((17, 1.3, 1.8), (x, y, 40), kr); b.kiste((17, 1.3, 1.8), (x, y, 14), kr); b.kiste((3, 78, 2.6), (x, y+6, 44), kr); b.stab((x-8, y, 44), (x, y, 62), .5, kr); b.stab((x+8, y, 44), (x, y, 62), .5, kr); b.stab((x, y, 62), (x, y-30, 45), .25, kr); b.stab((x, y, 62), (x, y+40, 45), .25, kr); b.kiste((5, 6, 4), (x, y+20, 47.5), kr2, fase=.3)
    for x, y in ((-11, 20), (17, 24)): b.stab((x, y, 0), (x, y, 19), .16, kr2, 10); b.kiste((2.4, .5, .5), (x, y, 19), kr2); [b.kiste((.5, .2, .34), (x+d, y-.3, 18.8), mat('strahler', '#fff0d0', leucht=9.)) for d in (-.8, 0, .8)]
    b.fertig('kraene')
def portalkran():
    b = Bau(); kr = hafen_stahl('#e0a51e', .6, .45); dk = 'dunkelstahl'
    for sx in (-1, 1):
        for y in (3.4, 18): b.kiste((.75, .85, 15.5), (sx*6.2, y, 8.3), kr, fase=.06); b.kiste((1.1, 2.0, 1.2), (sx*6.2, y, .9), kr, fase=.1); [b.stab((sx*6.2-.35, y+d, .5), (sx*6.2+.35, y+d, .5), .5, 'gummi', 22) for d in (-.65, .65)]
        b.kiste((.7, 15, .9), (sx*6.2, 10.7, 15.9), kr, fase=.05); b.kiste((.6, 15, .7), (sx*6.2, 10.7, 2.2), kr, fase=.05)
    for y in (3.4, 18): b.kiste((13.4, .9, 1.3), (0, y, 16.6), kr, fase=.05)
    b.fertig('portal'); k = Bau(); k.kiste((3.6, 13.5, 1.2), (0, 10.7, 17.4), kr, fase=.08); k.kiste((1.5, 1.6, 2.0), (1.1, 5.2, 15.7), hafen_stahl('#d5d8d6', .4, .4), fase=.1); k.kiste((1.52, 1.3, 1.0), (1.1, 5.1, 15.6), mat('fenster', '#0a1218', .08, lack=.5)); k.fertig('katze')
HX, HY, HR = .55, 10.0, -math.pi/2+.13          # where the yellow container stands (door towards the gate)
def spreader(gelb):
    b = Bau(); g = hafen_stahl('#c4342a', .4, .45); b.kiste((12.1, .5, .42), (0, 0, .42), g, fase=.04)
    for x in (-5.98, 5.98): b.kiste((.34, 2.42, .36), (x, 0, .36), g, fase=.03); [b.kiste((.17, .16, .22), (x, sy*1.13, .13), 'dunkelstahl', fase=.02) for sy in (-1, 1)]
    for x in (-2.2, 2.2): b.kiste((.5, 2.0, .5), (x, 0, .85), g, fase=.04); [b.stab((x, sy*.75-.12, 1.25), (x, sy*.75+.12, 1.25), .28, 'dunkelstahl', 24) for sy in (-1, 1)]
    return b.fertig('spreader')
def s10(t):          # the yellow container comes down behind the gate, sets down with weight, the gate slides shut
    leer(); hafen(t); portalkran(); fg, rg = tor(); Tb = t.wort('bekommt')/kern.FPS; Tn = t.wort('nicht', 1)/kern.FPS; o = objekt('gelb', container_netz(cont_mat(.3, 0, .6), 1, 9, .035), farbe=GELB); sp_ = spreader(o); sp_.rotation_mode = o.rotation_mode = 'XYZ'; V_ = 2.0; se = Bau(); [se.stab((x, y, 0), (x, y, 1), .022, 'dunkelstahl', 6) for x in (-2.2, 2.2) for y in (-.85, -.65, .65, .85)]; se = se.fertig('seile'); se.rotation_euler[2] = HR
    def fn(f):
        T = SEK(f); s_ = T-Tb; pen = .05*math.sin(2*math.pi*T/7.4+.6)*min(1, max(0, -s_*.8+.05))
        if s_ < 0: z = .42*-s_ if -s_ < .5 else .21+.42*(-s_-.5)+.5*1.5*min(-s_-.5, 1.1)**2+max(0, -s_-1.6)*1.65; kip = .016
        else: q = min(1, s_/.13); kip = .016*(1-q*q)*(1 if s_ < .13 else 0)+(.0035*math.exp(-(s_-.13)*9)*abs(math.sin((s_-.13)*20)) if s_ >= .13 else 0); z = 0
        R = Matrix.Rotation(HR, 4, 'Z') @ Matrix.Translation((-6.1, 0, 0)) @ Matrix.Rotation(-kip, 4, 'Y') @ Matrix.Translation((6.1, 0, 0)); M_ = Matrix.Translation((HX+pen, HY+pen*.4, z)) @ R; o.matrix_world = M_
        ab = max(0, s_-.55); zs = z+2.6-(.0 if s_ < 0 else .05*(1-math.exp(-s_*9)))+.45*ab*ab; sp_.matrix_world = Matrix.Translation((HX+pen, HY+pen*.4, zs)) @ (R if s_ < .13 else Matrix.Rotation(HR, 4, 'Z')); se.location = (HX, HY, zs+1.2); se.scale = (1, 1, max(.1, 16.8-zs-1.2))
        A, E = t.wort('seine')/kern.FPS-.35, Tn-.02; u = min(1, max(0, (T-A)/(E-A))); w = u*u*(1.35-.35*u); x = -5.9+5.9*w; x -= .035*math.exp(-(T-E)*10)*abs(math.sin((T-E)*22)) if T > E else 0; fg.location = (-2.78+x, TY, 0); y = min(1, max(0, (T-E-.04)/.10)); rg.location = (2.42+.30*y**2, TY-.075, 1.12)
    jedes(fn)
    def st(q, T, i): u = q.uniform(-6.1, 6.1); sd = 1 if q.random() < .5 else -1; p = Matrix.Rotation(HR, 3, 'Z') @ Vector((6.1 if i % 3 == 0 else u, sd*1.22 if i % 3 else q.uniform(-1.2, 1.2), 0)); d = Matrix.Rotation(HR, 3, 'Z') @ Vector((1.6 if i % 3 == 0 else 0, sd*1.5 if i % 3 else 0, 0)); return (HX+p.x, HY+p.y, .03), (d.x*q.uniform(.5, 1.6), d.y*q.uniform(.5, 1.6), q.uniform(.3, 1.7))
    einmal(240, st, Tb+.02, .5, (.006, .018), 3); rauch(t, 'staub', 16, lambda a, S: (HX+S[0]*(1.5+1.6*a), HY-6.3-1.5*a+S[1]*.4, .12+.55*a), 1.2, .3, 1.0, unten='#b7b0a3', mitte='#948d80', oben='#c9c3b6', dichte=.35, glut=0., stark=lambda b: 1. if 0 <= b-Tb < .22 else 0., vor=.2)
    kamera([(1, (3.2, -6.4, 7.2), (HX, HY-4, 6.6)), (t.sek(Tb-.3), (1.9, -6.2, 2.7), (HX+.1, 5, 2.3)), (t.N, (1.1, -4.3, 1.75), (.75, 2, 1.55))], 34); start(t); dunst('#c9b79c', 420, 20, .85)
def s11(t):          # Viktor in front of the gate: container, invoice, camera, shrug
    leer(); hafen(t); portalkran(); fg, rg = tor(); fg.location = (-2.78, TY, 0); rg.location = (2.72, TY-.075, 1.12); objekt('gelb', container_netz(cont_mat(.3, 0, .6), 1, 9, .035), (HX, HY, 0), (0, 0, HR), GELB)
    r = rechnung(); r.rotation_euler = (math.pi/2, 0, .0); r.location = (.50, TY-.022, 1.50); r.scale = (1.35,)*3; k = Bau()
    for x in (.42, .58): k.kiste((.022, .034, .05), (x, TY-.018, 1.695), 'plastik_schwarz', fase=.004)
    k.fertig('klemmen'); jedes(lambda f: setattr(r, 'rotation_euler', (math.pi/2-.035-.03*math.sin(SEK(f)*3.1)*math.sin(SEK(f)*1.3), 0, 0)))
    h, e = viktor(t, (-.34, .12), 38); N = t.N; hl, an, da, ni, ra = (t.wort(w) for w in ('heil', 'angekommen', 'darf', 'nicht', 'raus')); K_ = (.15, -2.6, 1.55)
    with Mo.batch(h):
        Mo.idle(h, 0, N, seed=4); Mo.set_pose(h, 'steht_frei', 0); Mo.emotion(h, 'misstrauisch', 0, .7); Mo.look(h, (HX+.6, 4.2, 1.5), 0, head=.75); Mo.look(h, (.50, TY, 1.5), hl+2, head=.7); Mo.emotion(h, 'genervt', an, 1.1); Mo.look(h, K_, da-2, head=.8); Mo.emotion(h, 'ueberheblich', ni-4, .6); Mo.emotion(h, 'besorgt', ni, 1.2); Mo.set_pose(h, 'achselzucken', ni-9, 11)
    gesichtslicht(e, .9); kamera([(1, (.30, -2.55, 1.50), (-.03, .8, 1.30), 39), (N, (.22, -2.05, 1.52), (-.08, .6, 1.36), 46)], 39, fstop=11); start(t); dunst('#c9b79c', 420, 20, .85)
