"""Core of the 30-second fact shorts (cutaway 3D on a clean studio background). Run from film3d/:
 python3 fakten/kern.py ton     <slug>                              voice + word times -> fakten/<slug>/timing.json, voice.wav
 python3 fakten/kern.py bild    <slug> [s1 s2 ..] [alle=1] [res=.7] [spp=6] [f=mid|start|end|<n>] [neu=1]   frames -> cache/fakten/<slug>/<shot>/NNNN.png (existing ones are kept)
 python3 fakten/kern.py bogen   <slug> [res=.35] [spp=8]            test sheet: first / middle / last frame of every shot -> out/fakten/<slug>/bogen.jpg
 python3 fakten/kern.py schnitt <slug>                              picture + captions + voice + effects + music -> fakten/fertig/<slug>.mp4 + .jpg
fakten/<slug>/film.py has one function per shot: def s1(t): builds the whole scene from scratch (kern.reset is called before).
 t.N = number of frames (frame 1..N, 24 fps), t.wort('loch', n=0) = local frame at which this word of the shot starts, t.sek(1.2) = frame at 1.2 s, t.T = seconds"""
import sys, os, json, math, re, subprocess, time, random
HIER = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HIER)
for p in (HIER, ROOT, ROOT+'/lib'):
    if p not in sys.path: sys.path.insert(0, p)
import numpy as np
FPS = 24; W = ROOT+'/cache/fakten'; SR = 48000
try: FPS = int(json.load(open(f'{HIER}/{[a for a in sys.argv[1:] if "=" not in a][1]}/skript.json')).get('fps', 24))      # new films (from 27 Dec): "fps": 30 in skript.json
except (IndexError, OSError, ValueError): pass
norm = lambda s: re.sub(r'\W', '', s).lower()
# ================================================================= scene kit (metres are free: build small things 10x or 100x larger, light scales with `s`)
def _bpy(): import bpy; return bpy
def reset(): import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); _M.clear()
_M = {}
def rgb(h):
    if not isinstance(h, str): return tuple(h[:3])
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]; return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)
def studio(oben='#2f9fe0', unten='#a9e0fa', s=1., mitte=(0, 0, 0), key=1., hdr='monochrome_studio_02_1k.hdr', dreh=30, fuell=.8, kante=1.):
    """light blue gradient seen by the camera, studio reflections and soft key + rim light. s = size of the subject in scene units (radius)"""
    import bpy; from common import hdri, area; from mathutils import Vector
    w = hdri(hdr, fuell, dreh); nt = w.node_tree; n = nt.nodes; bg = n['Background']; out = next(q for q in n if q.type == 'OUTPUT_WORLD')
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb(unten), 1); r.color_ramp.elements[1].color = (*rgb(oben), 1); r.color_ramp.elements[0].position = .05; r.color_ramp.elements[1].position = .95
    b2 = n.new('ShaderNodeBackground'); mx = n.new('ShaderNodeMixShader'); lp = n.new('ShaderNodeLightPath'); L = nt.links.new
    L(tc.outputs['Window'], sp.inputs[0]); L(sp.outputs['Y'], r.inputs[0]); L(r.outputs[0], b2.inputs[0]); L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(bg.outputs[0], mx.inputs[1]); L(b2.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    m = Vector(mitte); k = area(m+Vector((-2.2, -3., 3.2))*s, m, 2.2*s, 190*s*s*key, (1, .965, .91), 'key'); f = area(m+Vector((2.8, 1.8, 2.2))*s, m, 1.4*s, 150*s*s*kante, (.86, .94, 1), 'rim')
    for o in (k, f): o.visible_camera = False
    return k, f
def mat(name, farbe='#cccccc', rau=.45, metall=0., sss=0., sss_farbe=(1, .25, .12), sss_r=.05, glas=0., ior=1.45, leucht=0., lack=0., relief=0., korn=40., fleck=0., fleck_farbe=None, alpha=1.):
    """principled material. relief + korn = bump strength / noise scale (object coordinates), fleck = colour variation 0..1"""
    import bpy
    if name in _M: return _M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); I = p.inputs; c = rgb(farbe); p.subsurface_method = 'BURLEY'          # random walk is three times slower
    I['Base Color'].default_value = (*c, 1); I['Roughness'].default_value = rau; I['Metallic'].default_value = metall; I['IOR'].default_value = ior; I['Transmission Weight'].default_value = glas; I['Alpha'].default_value = alpha
    I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = sss_farbe; I['Subsurface Scale'].default_value = sss_r; I['Coat Weight'].default_value = lack; I['Coat Roughness'].default_value = .08
    if leucht: I['Emission Color'].default_value = (*c, 1); I['Emission Strength'].default_value = leucht
    if relief or fleck:
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = korn; nz.inputs['Detail'].default_value = 5; nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        if relief: b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = min(1, relief); b.inputs['Distance'].default_value = .4/korn; nt.links.new(nz.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], I['Normal'])
        if fleck:
            n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = korn*.22; nt.links.new(tc.outputs['Object'], n2.inputs['Vector']); r = nt.nodes.new('ShaderNodeValToRGB'); d = rgb(fleck_farbe) if fleck_farbe else tuple(x*(1-.55*fleck) for x in c)
            r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65; r.color_ramp.elements[0].color = (*c, 1); r.color_ramp.elements[1].color = (*d, 1); nt.links.new(n2.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], I['Base Color'])
    _M[name] = m; return m
FERTIG = dict(   # ready materials: M('haut') ...
 haut=dict(farbe='#e3a98a', rau=.5, sss=.35, sss_r=.06, relief=.25, korn=60, fleck=.25, fleck_farbe='#d98f74'), oberhaut=dict(farbe='#eec1a2', rau=.5, sss=.3, relief=.2, korn=40), lederhaut=dict(farbe='#e2565a', rau=.32, sss=.4, lack=.35, relief=.3, korn=14, fleck=.5, fleck_farbe='#c9343c'),
 fett=dict(farbe='#f6c04a', rau=.3, sss=.5, lack=.4, relief=.15, korn=20), muskel=dict(farbe='#b3272d', rau=.33, sss=.3, lack=.4, relief=.35, korn=18, fleck=.5), schleimhaut=dict(farbe='#e4767a', rau=.2, sss=.4, lack=.7, relief=.3, korn=12, fleck=.35), knochen=dict(farbe='#efe2c4', rau=.5, sss=.25, relief=.2, korn=30, fleck=.2), knorpel=dict(farbe='#d9ecf2', rau=.15, sss=.5, lack=.8),
 blut=dict(farbe='#c3101c', rau=.18, sss=.3, lack=.7), ader_rot=dict(farbe='#d2202a', rau=.28, sss=.2, lack=.5), ader_blau=dict(farbe='#2d4fb5', rau=.28, sss=.2, lack=.5), nerv=dict(farbe='#ffd93b', rau=.35, sss=.3, lack=.3), gehirn=dict(farbe='#e8a2a2', rau=.3, sss=.4, lack=.5, relief=.15, korn=20),
 stahl=dict(farbe='#c9ced4', rau=.24, metall=1.), stahl_matt=dict(farbe='#9aa1a8', rau=.42, metall=1., relief=.06, korn=90), dunkelstahl=dict(farbe='#4a5058', rau=.38, metall=1.), messing=dict(farbe='#dcae4c', rau=.24, metall=1.), kupfer=dict(farbe='#d9804f', rau=.25, metall=1.), schnittmetall=dict(farbe='#d8dce0', rau=.5, metall=.6),
 plastik_rot=dict(farbe='#e02a2a', rau=.3, lack=.3), plastik_blau=dict(farbe='#1f5fd6', rau=.3, lack=.3), plastik_weiss=dict(farbe='#f4f5f6', rau=.35, lack=.2), plastik_schwarz=dict(farbe='#1a1b1e', rau=.35, lack=.2), plastik_grau=dict(farbe='#8b939b', rau=.4), plastik_gelb=dict(farbe='#ffc81f', rau=.3, lack=.3), gummi=dict(farbe='#232325', rau=.7),
 glas=dict(farbe='#f3fbff', rau=.0, glas=1., ior=1.45), glas_matt=dict(farbe='#eaf7ff', rau=.25, glas=.9), wasser=dict(farbe='#8fd8ff', rau=.02, glas=.85, ior=1.33), holz=dict(farbe='#b57a44', rau=.55, relief=.3, korn=9, fleck=.5), beton=dict(farbe='#b9bcbf', rau=.85, relief=.3, korn=25, fleck=.2), stoff_blau=dict(farbe='#3a62a8', rau=.9, relief=.4, korn=160), papier=dict(farbe='#fbfaf5', rau=.8),
 luft=dict(farbe='#7fe0ff', leucht=1.6, rau=.5), licht_weiss=dict(farbe='#ffffff', leucht=2.2), licht_rot=dict(farbe='#ff2a1f', leucht=2.2), licht_gelb=dict(farbe='#ffd21f', leucht=2.), licht_gruen=dict(farbe='#35e05a', leucht=1.6))
def M(name, **neu): return mat(name if not neu else name+str(sorted(neu.items())), **{**FERTIG[name], **neu})
def _mesh(name, v, f, m=None, glatt=True):
    import bpy; me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, q)) for q in v], [], [tuple(map(int, q)) for q in f]); me.validate(); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if glatt: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    if m is not None: me.materials.append(M(m) if isinstance(m, str) else m)
    return o
def fase(o, r, seg=3): b = o.modifiers.new('fase', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40); w = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True; return o
def box(gr=(1, 1, 1), loc=(0, 0, 0), m=None, r=.02, name='box'):
    x, y, z = (q/2 for q in gr); v = [(a*x, b*y, c*z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]; o = _mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m); o.location = loc
    return fase(o, r) if r else o
def dreh(profil, m=None, n=96, name='dreh', loc=(0, 0, 0), achse='z', zu=True):
    """lathe: profil = [(radius, height), ..] from bottom to top along the outside; a closed body when first and last radius are 0 or the profile is a ring (zu=True joins last to first)"""
    P = list(profil); k = len(P); v = []; f = []; ring = zu and P[0][0] > 1e-9 and P[-1][0] > 1e-9
    for r, z in P: v += [(max(r, 1e-6)*math.cos(a), max(r, 1e-6)*math.sin(a), z) for a in np.linspace(0, 2*math.pi, n, endpoint=False)]
    for i in range(k if ring else k-1):
        j = (i+1) % k
        for q in range(n): w = (q+1) % n; f.append((i*n+q, i*n+w, j*n+w, j*n+q))
    import bpy, bmesh; o = _mesh(name, v, f, m); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(38); o.location = loc
    if achse == 'x': o.rotation_euler = (0, math.pi/2, 0)
    if achse == 'y': o.rotation_euler = (-math.pi/2, 0, 0)
    return o
def zyl(r, h, loc=(0, 0, 0), m=None, achse='z', kante=.0, n=96, name='zyl'):
    k = kante or min(r, h)*.04; return dreh([(0, -h/2), (r-k, -h/2), (r, -h/2+k), (r, h/2-k), (r-k, h/2), (0, h/2)], m, n, name, loc, achse)
def rohr(ra, ri, h, loc=(0, 0, 0), m=None, achse='z', n=96, name='rohr'): k = (ra-ri)*.12; return dreh([(ri, -h/2), (ra-k, -h/2), (ra, -h/2+k), (ra, h/2-k), (ra-k, h/2), (ri, h/2)], m, n, name, loc, achse)
def kugel(r=1., loc=(0, 0, 0), m=None, gr=(1, 1, 1), sub=4, name='kugel'):
    import bpy, bmesh; me = bpy.data.meshes.new(name); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=r); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.scale = gr
    if m is not None: me.materials.append(M(m) if isinstance(m, str) else m)
    return o
def schlauch(punkte, r, m=None, radien=None, name='schlauch', zyklisch=False, n=10):
    """smooth tube through points; radien = factor per point"""
    import bpy; c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = n//2; c.resolution_u = 12; c.use_fill_caps = True; s = c.splines.new('BEZIER'); s.bezier_points.add(len(punkte)-1); s.use_cyclic_u = zyklisch
    for i, (b, p) in enumerate(zip(s.bezier_points, punkte)): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'; b.radius = radien[i] if radien else 1
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o)
    if m is not None: c.materials.append(M(m) if isinstance(m, str) else m)
    return o
def flaeche(fn, nu, nv, m=None, name='flaeche', zu_u=False):
    """surface from a function fn(u, v) -> (x, y, z), u and v in 0..1"""
    U = np.linspace(0, 1, nu, endpoint=not zu_u); V = np.linspace(0, 1, nv); v = [fn(a, b) for b in V for a in U]; f = [(j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+(i+1) % nu, (j+1)*nu+i) for j in range(nv-1) for i in range(nu if zu_u else nu-1)]; return _mesh(name, v, f, m)
def mesh(o):
    """turns curve / modifiers into a plain mesh (needed before `schnitt` on tubes)"""
    import bpy; bpy.context.view_layer.update(); d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); q = bpy.data.objects.new(o.name+'_m', me); bpy.context.scene.collection.objects.link(q); q.matrix_world = o.matrix_world.copy(); bpy.data.objects.remove(o); return q
def schnitt(o, punkt=(0, 0, 0), normale=(0, -1, 0), innen=None, gr=50.):
    """cuts away everything on the side the normal points to; the cut face gets material `innen`. Object must be a closed mesh. Returns the cutter (animate its location for an opening sweep)"""
    import bpy; from mathutils import Vector; n = Vector(normale).normalized(); c = box((gr, gr, gr), (0, 0, 0), innen, r=0, name='schneider'); c.rotation_euler = n.to_track_quat('Z', 'Y').to_euler(); c.location = Vector(punkt)+n*gr/2; c.hide_render = True; c.display_type = 'WIRE'; c.visible_camera = False
    for q in (o if isinstance(o, (list, tuple)) else [o]): b = q.modifiers.new('schnitt', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'
    return c
def bohren(o, *werkzeuge):
    for w in werkzeuge: b = o.modifiers.new('loch', 'BOOLEAN'); b.object = w; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'; w.hide_render = True
    return o
def pfeil(a, b, r=.03, m='licht_weiss', kopf=3.2):
    """solid arrow from a to b (origin at a, points along local z: scale z to grow it)"""
    from mathutils import Vector; a, b = Vector(a), Vector(b); L = (b-a).length; k = min(L*.45, r*kopf*1.7); o = dreh([(0, 0), (r, 0), (r, L-k), (r*kopf, L-k), (0, L)], m, 32, 'pfeil', a); o.rotation_euler = (b-a).to_track_quat('Z', 'Y').to_euler(); return o
def gruppe(obs, loc=(0, 0, 0), name='gruppe'):
    import bpy; e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = loc; bpy.context.view_layer.update()
    for o in obs: o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted()
    return e
# ----------------------------------------------------------------- movement
def key(o, was, paare, art='weich', i=-1):
    """key(ob, 'location', [(1, (0,0,0)), (20, (0,0,1))]); was = property path of ob (also 'data.bevel_factor_end', 'modifiers["x"].strength', shape keys via the key block object). art: weich | linear | federnd | rein | raus | ruck"""
    ip, ea = dict(weich=('SINE', 'EASE_IN_OUT'), linear=('LINEAR', 'AUTO'), federnd=('BACK', 'EASE_OUT'), rein=('QUAD', 'EASE_IN'), raus=('CUBIC', 'EASE_OUT'), ruck=('CONSTANT', 'AUTO'))[art]
    if was.startswith('data.'): o = o.data; was = was[5:]
    for f, v in paare:
        if '[' in was or '.' in was:
            a, b = was.rsplit('.', 1); q = o.path_resolve(a); setattr(q, b, v)
        elif i >= 0: getattr(o, was)[i] = v
        else: setattr(o, was, v)
        o.keyframe_insert(was, index=i, frame=f)
    pf = was if hasattr(o, 'animation_data') else o.path_from_id(was)
    for fc in kurven(o):
        if fc.data_path == pf and (i < 0 or fc.array_index == i):
            for k in fc.keyframe_points: k.interpolation = ip; k.easing = ea
    return o
def kurven(o):
    a = (o if hasattr(o, 'animation_data') else o.id_data).animation_data.action  # shape keys, sockets: curves sit on the owner
    try: return list(a.fcurves)
    except AttributeError: return [c for l in a.layers for s in l.strips for b in s.channelbags for c in b.fcurves]
def wackeln(o, was='location', staerke=.01, tempo=1., seed=0):
    """adds a small endless motion (noise) on keyed or unkeyed property"""
    if not (o.animation_data and o.animation_data.action and any(c.data_path == was for c in kurven(o))): o.keyframe_insert(was, frame=1)
    for c in kurven(o):
        if c.data_path == was: n = c.modifiers.new('NOISE'); n.strength = staerke*2; n.scale = 14/tempo; n.phase = seed*13+c.array_index*37
def strom(punkte, n=30, r=.02, m='luft', f0=1, f1=100, dauer=24, streu=0., form='kugel', seed=1, einmal=False):
    """particles that run along a path (points): one passage takes `dauer` frames, visible from f0 to f1. form kugel|pfeil|tropfen"""
    import bpy; from mathutils import Vector; rng = random.Random(seed); P = [Vector(p) for p in punkte]; Q = []
    for i in range(len(P)-1):       # catmull rom
        a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for t in np.linspace(0, 1, 16, endpoint=False): Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q.append(P[-1]); L = np.cumsum([0]+[(y-x).length for x, y in zip(Q, Q[1:])]); L = L/L[-1]
    def at(u): i = min(len(Q)-2, max(0, int(np.searchsorted(L, u, 'right')-1))); t = (u-L[i])/max(1e-9, L[i+1]-L[i]); return Q[i].lerp(Q[i+1], t), (Q[i+1]-Q[i])
    proto = kugel(r, (0, 0, 0), m, sub=2) if form != 'pfeil' else pfeil((0, 0, 0), (0, 0, r*7), r, m); me = proto.data; bpy.data.objects.remove(proto); O = []
    for k in range(n):
        o = bpy.data.objects.new(f'teilchen{k}', me); bpy.context.scene.collection.objects.link(o); O.append(o); off = Vector([rng.uniform(-1, 1)*streu for _ in range(3)]); g = rng.uniform(.7, 1.15); u0 = k/n+rng.uniform(0, .6/n)
        for f in range(int(f0)-1, int(f1)+2, 2):
            u = (f-f0)/dauer-u0 if einmal else ((f-f0)/dauer+u0) % 1; seen = f0 <= f <= f1 and 0 <= u <= 1; p, d = at(min(1, max(0, u))); o.location = p+off; e = min(1, u/.08, (1-u)/.08) if seen else 0; e = max(0, e)*g; o.scale = (e, e, e*(1.5 if form == 'tropfen' else 1)); o.keyframe_insert('location', frame=f); o.keyframe_insert('scale', frame=f)
            if form != 'kugel': o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.keyframe_insert('rotation_quaternion', frame=f)
        for c in kurven(o):
            pts = c.keyframe_points
            for j, q in enumerate(pts): q.interpolation = 'LINEAR' if j+1 >= len(pts) or not c.data_path.startswith('loc') or abs(((int(f0)-1+2*j+2-f0)/dauer+u0) % 1-((int(f0)-1+2*j-f0)/dauer+u0) % 1) < .5 or einmal else 'CONSTANT'
    return O
def kamera(wege, lens=60, fstop=None, scharf=None, hand=.6):
    """wege = [(frame, position, target[, lens]), ..]: eased move through these points, plus a very small hand movement. scharf = focus point (default: target)"""
    import bpy; from mathutils import Vector; d = bpy.data.cameras.new('cam'); c = bpy.data.objects.new('cam', d); z = bpy.data.objects.new('ziel', None)
    for q in (c, z): bpy.context.scene.collection.objects.link(q)
    d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.lens = lens; dist = (Vector(wege[0][1])-Vector(wege[0][2])).length; d.clip_start = dist*.005; d.clip_end = dist*200
    key(c, 'location', [(w[0], w[1]) for w in wege]); key(z, 'location', [(w[0], w[2]) for w in wege]); key(d, 'lens', [(w[0], w[3] if len(w) > 3 else lens) for w in wege])
    k = c.constraints.new('TRACK_TO'); k.target = z; k.track_axis = 'TRACK_NEGATIVE_Z'; k.up_axis = 'UP_Y'
    if hand: wackeln(z, 'location', dist*.0035*hand, .45, 3)
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop; e = z if scharf is None else gruppe([], scharf, 'scharf'); d.dof.focus_object = e
    bpy.context.scene.camera = c; return c
def mensch(key_, outfit=None, pose='steht', loc=(0, 0), dreh=0., detail='mid', seed=1):
    """real person from the film3d cast, faces -Y, metres. Then use motion as Mo: Mo.idle / emotion / look / talk / set_pose (docs/API_motion.md)"""
    import actors, motion; motion.FPS = FPS; h = actors.actor(key_, outfit, pose=pose, seed=seed, detail=detail); sit = pose == 'sitzt'; actors.place(h, (loc[0], loc[1], actors.SEAT if sit else 0, dreh, 'sit' if sit else 'stand')); return h  # seat height .46 m
def gesichtslicht(ziel, staerke=1., seite=-1):
    """soft warm light from the front for faces and hands at world point `ziel` (metres)"""
    from common import area; from mathutils import Vector; z = Vector(ziel); a = area(z+Vector((.55*seite, -1.7, .45)), z, .9, 42*staerke, (1, .95, .89), 'gesicht'); b = area(z+Vector((-.9*seite, -1.4, .1)), z, 1.1, 14*staerke, (.93, .97, 1), 'gesicht2'); a.visible_camera = b.visible_camera = False; return a, b
# ================================================================= shots
class Zeit:
    def __init__(s, T, i):
        q = T['shots'][i]; s.id = q['id']; s.f0 = round(q['start']*FPS); s.f1 = round(q['end']*FPS); s.N = s.f1-s.f0; s.T = s.N/FPS; s.w = q['words']
    def sek(s, x): return 1+round(x*FPS)
    def wort(s, w, n=0):
        t = [q for q in s.w if norm(q['word']) == norm(w)] or [q for q in s.w if norm(w) in norm(q['word'])]
        if len(t) <= n: raise KeyError(f"{s.id}: Wort '{w}' nicht gefunden in {[q['word'] for q in s.w]}")
        return max(1, 1+round(t[n]['start']*FPS)-s.f0)
def lade(slug): return json.load(open(f'{HIER}/{slug}/skript.json')), (json.load(open(f'{HIER}/{slug}/timing.json')) if os.path.exists(f'{HIER}/{slug}/timing.json') else None)
def ton(slug, tempo=1.07):
    import edit; e, _ = lade(slug); D = f'{HIER}/{slug}'; v = json.load(open(D+'/voices.json'))[0]; x = edit.rd(f"{D}/{v['file']}"); wl = [q for q in v['words'] if norm(q['text']) and not q['text'].startswith('[')]
    ws = [(s['id'], w) for s in e['shots'] for w in s['text'].split() if norm(w)]
    if [norm(w) for _, w in ws] != [norm(q['text']) for q in wl]:
        for a, b in zip(ws, wl):
            if norm(a[1]) != norm(b['text']): raise SystemExit(f"{slug}: Text passt nicht: {a} / {b['text']}")
        raise SystemExit(f'{slug}: Wortzahl {len(ws)} / {len(wl)}')
    runs = []; cur = [0]                                             # long pauses are shortened to .2 s
    for i in range(1, len(wl)):
        if wl[i]['start']-wl[i-1]['end'] > .30: runs.append(cur); cur = [i]
        else: cur.append(i)
    runs.append(cur); out = []; pos = .04; T = []
    for c in runs:
        a = max(0, wl[c[0]]['start']-.06); b = min(len(x)/SR, wl[c[-1]]['end']+.13); y = x[int(a*SR):int(b*SR)].copy(); f = int(.008*SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        for i in c: T.append((pos+wl[i]['start']-a, pos+wl[i]['end']-a))
        out += [np.zeros(int((pos-sum(map(len, out))/SR)*SR), 'f4'), y]; pos = sum(map(len, out))/SR+.05
    y = np.concatenate(out); os.makedirs(W, exist_ok=True); tmp = f'{W}/_{slug}.wav'; edit.wr(tmp, y); y = edit.rd(tmp, f'-af atempo={tempo}'); y *= .13/np.sqrt((y[np.abs(y) > .01]**2).mean()); W_ = [dict(word=w, start=round(a/tempo, 3), end=round(b/tempo, 3)) for (_, w), (a, b) in zip(ws, T)]; S = []; k = 0
    for s in e['shots']: n = len([w for w in s['text'].split() if norm(w)]); S.append(dict(id=s['id'], start=0. if not S else max(0, W_[k]['start']-.05), words=W_[k:k+n])); k += n
    end = W_[-1]['end']+.45
    for a, b in zip(S, S[1:]+[dict(start=end)]): a['end'] = b['start']
    y = np.pad(y, (0, max(0, int((end+.1)*SR)-len(y)))); edit.wr(D+'/voice.wav', y); json.dump(dict(dur=round(end, 3), shots=S), open(D+'/timing.json', 'w'), ensure_ascii=False, indent=0); print(slug, 'Dauer', round(end, 2), 's', len(ws), 'Wörter', len(S), 'Einstellungen', [f"{s['id']} {s['end']-s['start']:.1f}" for s in S])
def bauen(slug, sid):
    """builds the shot in the open Blender session and returns its Zeit"""
    import importlib; sys.path.insert(0, f'{HIER}/{slug}'); film = importlib.import_module('film'); e, T = lade(slug); i = [s['id'] for s in e['shots']].index(sid); t = Zeit(T, i); reset(); import bpy; s = bpy.context.scene; s.render.fps = FPS; s.frame_start = 1; s.frame_end = t.N; random.seed(i); np.random.seed(i); getattr(film, sid)(t); return t
HAAR_SPP = 7; STAND = 'haar2'        # samples as soon as hair is in the scene; version of the hair look (see bild)
def einstellen(res=.7, spp=6, blur=0):
    import bpy; s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_prefilter = 'FAST'; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.use_fast_gi = False; c.use_light_tree = False
    r.use_persistent_data = True; r.resolution_x = int(1080*res)//2*2; r.resolution_y = int(1920*res)//2*2; r.resolution_percentage = 100; r.use_motion_blur = bool(blur); r.motion_blur_shutter = blur or .5; s.view_settings.view_transform = 'Khronos PBR Neutral'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.image_settings.compression = 20
    if any(o.type == 'CURVES' and not o.hide_render for o in s.objects): c.samples = max(spp, HAAR_SPP); c.denoising_prefilter = 'ACCURATE'; c.denoising_quality = 'BALANCED'      # people: with a noisy guide picture (FAST) the denoiser smears the hair into other blotches in every frame = glitter
def bild(slug, shots, res=.7, spp=6, f=None, neu=False, ziel=None):
    import bpy
    for sid in shots:
        t0 = time.time(); t = bauen(slug, sid); einstellen(res, spp, getattr(sys.modules['film'], 'UNSCHAERFE', 0)); d = ziel or f'{W}/{slug}/{sid}'; os.makedirs(d, exist_ok=True); fr = dict(mid=[1+t.N//2], start=[1], end=[t.N]).get(f) or ([int(f)] if f else range(1, t.N+1)); tb = time.time()-t0; k = 0; t1 = time.time(); alt = 0
        if not ziel and any(o.type == 'CURVES' for o in bpy.context.scene.objects):          # a shot begun with an older hair look is not continued with the new one (the hair would jump in the middle): its frames are made again. Complete shots stay as they are
            mk = f'{d}/stand_{STAND}'; da = [q for q in range(1, t.N+1) if os.path.exists(f'{d}/{q:04d}.png')]
            if not os.path.exists(mk) and (not da or (not f and len(da) < t.N) or neu and not f): open(mk, 'w').close()
            alt = os.path.getmtime(mk) if os.path.exists(mk) else 0
        for q in fr:
            p = f'{d}/{q:04d}.png' if not ziel else f'{ziel}/{sid}_{q:04d}.png'
            if os.path.exists(p) and os.path.getmtime(p) >= alt and not neu and not ziel: continue
            bpy.context.scene.frame_set(q); bpy.context.scene.render.filepath = p[:-4]+'.tmp.png'; bpy.ops.render.render(write_still=True); os.replace(p[:-4]+'.tmp.png', p); k += 1
        print(f'{slug} {sid}: Aufbau {tb:.0f} s, {k} Bilder, {(time.time()-t1)/max(1, k):.1f} s je Bild, {t.N} Bilder gesamt', flush=True)
def bogen(slug, res=.35, spp=8, shots=None):
    import cv2; e, T = lade(slug); ids = shots or [s['id'] for s in e['shots']]; Z = []; d = f'{W}/{slug}/_test'; o = f'{ROOT}/out/fakten/{slug}'; os.makedirs(o, exist_ok=True); os.makedirs(d, exist_ok=True)
    for sid in ids:
        subprocess.run([sys.executable, __file__, 'einzeln', slug, sid, f'res={res}', f'spp={spp}'], check=False); row = []
        N = Zeit(T, [s['id'] for s in e['shots']].index(sid)).N
        for q in (1, 1+N//2, N):
            p = f'{d}/{sid}_{q:04d}.png'; im = cv2.imread(p) if os.path.exists(p) else None; im = np.full((480, 270, 3), 60, 'u1') if im is None else cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA); row.append(im)
        r = np.hstack(row); cv2.putText(r, sid, (8, 28), 0, .9, (0, 0, 0), 5); cv2.putText(r, sid, (8, 28), 0, .9, (255, 255, 255), 2); Z.append(r)
    while len(Z) % 2: Z.append(np.zeros_like(Z[0]))
    for i in range(0, len(Z), 6): B = Z[i:i+6]; cv2.imwrite(f'{o}/bogen{i//6+1}.jpg', np.vstack([np.hstack(B[j:j+2]) for j in range(0, len(B), 2)]), [1, 88]); print('->', f'{o}/bogen{i//6+1}.jpg')
def einzeln(slug, sid, res, spp):
    import shutil; e, T = lade(slug); t = bauen(slug, sid); einstellen(res, spp); import bpy
    for q in (1, 1+t.N//2, t.N): bpy.context.scene.frame_set(q); bpy.context.scene.render.filepath = f'{W}/{slug}/_test/{sid}_{q:04d}.png'; bpy.ops.render.render(write_still=True)
# ================================================================= edit
def gruppen(T):
    G = []
    for s in T['shots']:
        cur = []
        for i, q in enumerate(s['words']):
            cur.append(q); tx = ' '.join(z['word'] for z in cur); last = i == len(s['words'])-1
            if last or len(cur) == 3 or len(tx) > 12 or re.search(r'[.,!?:;…]$', q['word']) or len(tx)+len(s['words'][i+1]['word']) > 17: G.append([cur[0]['start'], q['end'], tx]); cur = []
    for a, b in zip(G, G[1:]): a[1] = b[0] if b[0]-a[1] < .5 else a[1]+.15
    G[-1][1] += .3; return G
def schnitt_film(slug, y_text=1345, musik=1., ruhe=None):
    """ruhe = 1: frame-to-frame glitter of the hair is averaged away along the motion (lib/ruhe.py, adds about 2.5 minutes for 800 frames on 4 cores), 0 = off (also: schnitt <slug> ruhe=0)"""
    import cv2, edit, music, ruhe as RU; ruhe = float(next((a[5:] for a in sys.argv if a.startswith('ruhe=')), 1)) if ruhe is None else ruhe; from scipy.signal import butter, sosfilt, sosfiltfilt; e, T = lade(slug); OW, OH = 1080, 1920; d = f'{W}/{slug}'; os.makedirs(HIER+'/fertig', exist_ok=True); pic = d+'/pic.mp4'; mp = f'{HIER}/fertig/{slug}.mp4'; G = gruppen(T); fehlt = []
    for i, s in enumerate(T['shots']): fehlt += [f"{s['id']}/{q:04d}" for q in range(1, Zeit(T, i).N+1) if not os.path.exists(f"{d}/{s['id']}/{q:04d}.png")]
    if fehlt: raise SystemExit(f'{len(fehlt)} Bilder fehlen: {fehlt[:8]}')
    p = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {OW}x{OH} -r {FPS} -i - -c:v libx264 -preset medium -crf 15 -pix_fmt yuv420p "{pic}"', shell=True, stdin=subprocess.PIPE); n = 0
    for i, s in enumerate(T['shots']):
        P = [f"{d}/{s['id']}/{q:04d}.png" for q in range(1, Zeit(T, i).N+1)]          # one shot at a time: nothing is mixed across a cut
        for im in RU.reihe(P, 2, ruhe) if ruhe else map(cv2.imread, P):
            im = cv2.resize(im, (OW, OH), interpolation=cv2.INTER_LANCZOS4).astype('f4'); im += (im-cv2.GaussianBlur(im, (0, 0), 1.5))*.45; im = np.clip(im, 0, 255); t = n/FPS
            for g in G:
                if g[0] <= t < g[1]:
                    c = edit.cap_img(g[2], 'erzaehler'); a = c[..., 3:]/255; r = im[y_text:y_text+200]; im[y_text:y_text+200] = r*(1-a)+c[..., 2::-1]*a; break
            p.stdin.write(im.astype('u1').tobytes()); n += 1
    p.stdin.close(); p.wait(); D = n/FPS; k = int(D*SR); v = edit.rd(f'{HIER}/{slug}/voice.wav')[:k]; v = np.pad(v, (0, k-len(v))); v = sosfilt(butter(2, 85, 'hp', fs=SR, output='sos'), v); v = np.tanh(v*1.7)/1.7*1.25; env = np.sqrt(sosfiltfilt(butter(1, 3, fs=SR, output='sos'), v**2).clip(0)); duck = 1-.45*np.clip(env/.06, 0, 1)
    m = music.bed(e.get('musik', 'verspielt'), D, SR, seed=len(slug)); m *= .044*musik*duck[:, None]/.13*1.; X = np.stack([v, v], 1)+m
    for i, s in enumerate(e['shots']):
        for q in s.get('sfx') or []:
            fp = next((z for z in (f"{HIER}/sfx/{q['name']}.mp3", f"{ROOT}/audio/sfx/{q['name']}.mp3") if os.path.exists(z)), None)
            if not fp: print('Geräusch fehlt:', s['id'], q['name']); continue
            w = T['shots'][i]['words']; t = w[min(int(q.get('wort') or 0), len(w)-1)]['start']+float(q.get('versatz') or 0); y = edit.rd(fp); y = y/(np.abs(y).max()+1e-6)*.30; y = y*(min(1., .035/(float(np.sqrt((y**2).mean()))+1e-6)) if len(y) > 1.4*SR else 1.)*q.get('gain', 1.); y = y[:int(max(q.get('sekunden') or 2, .3)*SR*1.25)].copy(); f = min(len(y)//3, int(.12*SR)); y[-f:] *= np.linspace(1, 0, f); j = max(0, int(t*SR)); y = y[:max(0, k-j)]; X[j:j+len(y)] += y[:, None]
    f = int(.12*SR); X[-f:] *= np.linspace(1, 0, f)[:, None]; edit.wr(d+'/mix.wav', X/max(1, np.abs(X).max()*1.02))
    subprocess.check_call(f'ffmpeg -v error -y -i "{pic}" -i "{d}/mix.wav" -af "loudnorm=I=-14:TP=-3:LRA=9,aresample={SR}" -c:v libx264 -preset slow -crf 20 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest "{mp}"', shell=True)
    subprocess.check_call(f'ffmpeg -v error -y -i "{mp}" -vf "fps=2,scale=216:-1,tile=10x8" -frames:v 1 "{HIER}/fertig/{slug}.jpg"', shell=True); print('->', mp, round(os.path.getsize(mp)/1e6, 1), 'MB', round(D, 1), 's'); print(subprocess.run(f'ffmpeg -hide_banner -i "{mp}" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2', shell=True, capture_output=True, text=True).stdout)
if __name__ == '__main__':
    sys.modules['kern'] = sys.modules['__main__']; A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); c, slug = A[0], A[1]; res = float(O.get('res', .7)); spp = int(O.get('spp', 6))
    if c == 'ton': ton(slug, float(O.get('tempo', 1.07)))
    elif c == 'bild': bild(slug, A[2:] or [s['id'] for s in lade(slug)[0]['shots']], res, spp, O.get('f'), 'neu' in O)
    elif c == 'einzeln': os.makedirs(f'{W}/{slug}/_test', exist_ok=True); einzeln(slug, A[2], res, spp)
    elif c == 'bogen': bogen(slug, float(O.get('res', .35)), int(O.get('spp', 8)), A[2:] or None)
    elif c == 'schnitt': schnitt_film(slug, int(O.get('text', 1345)), float(O.get('musik', 1)))
