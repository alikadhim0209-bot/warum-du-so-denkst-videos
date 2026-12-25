"""Warum der Einkaufswagen von allein bremst. Helpers, then models, then one function per shot.
Studio shots with the cut wheel: 1 unit = 10 cm, wheel axle at the origin (axis = y), cut plane y = 0, camera on the -y side, rolls to +x. Car park shots: metres."""
from kern import *
import kern, math, random
from math import sin, cos, pi, exp, sqrt, radians as rad
import numpy as np
UNSCHAERFE = .35
A_ = np.array
# ================================================================= helpers
def st(x, a, b): q = min(1, max(0, (x-a)/(b-a))) if b != a else float(x >= a); return q*q*(3-2*q)
def weg(paare, f):
    """eased value through (frame, value)"""
    if f <= paare[0][0]: return paare[0][1]
    for (a, x), (b, y) in zip(paare, paare[1:]):
        if f <= b: return x+(y-x)*st(f, a, b)
    return paare[-1][1]
def lin(paare, f): return float(np.interp(f, [p[0] for p in paare], [p[1] for p in paare]))
def bahn(o, was, fn, N, i=-1): return key(o, was, [(f, fn(f)) for f in range(0, N+2)], 'linear', i)
def stoss(f, f0, a=.02, d=5., w=1.9): return a*exp(-(f-f0)/d)*sin((f-f0)*w) if f >= f0 else 0.
def ruck(cam, fn, N): bahn(cam, 'delta_location', fn, N)
def netz(o, w=32):
    o = mesh(o); o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons)); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = rad(w); return o
def platte(umrisse, y0, y1, m, kante=.004, vorn=None, name='platte', seg=2):
    """flat part in the picture plane (x, z) from y0 to y1 with rounded edges; first outline = outside, others = holes; vorn = material of the face towards the camera (cut face)"""
    import bpy; c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(1e-5, (y1-y0)/2-kante); c.bevel_depth = kante; c.bevel_resolution = seg; c.offset = -kante
    for U in umrisse:
        s = c.splines.new('POLY'); s.points.add(len(U)-1); s.use_cyclic_u = True; s.use_smooth = False
        for p, (x, z) in zip(s.points, U): p.co = (x, z, 0, 1)
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (pi/2, 0, 0); o.location = (0, (y0+y1)/2, 0); c.materials.append(M(m) if isinstance(m, str) else m); o = netz(o)
    if vorn:
        o.data.materials.append(M(vorn) if isinstance(vorn, str) else vorn)
        for p in o.data.polygons:
            if p.normal.z > .95: p.material_index = 1
    return o
def kreis(r, x=0, z=0, n=72, a0=0, a1=2*pi, zu=True): return [(x+r*sin(a), z+r*cos(a)) for a in np.linspace(a0, a1, n, endpoint=not zu)]
def rund(P, r, n=5):
    Q = []; P = [A_(p, float) for p in P]
    for i, p in enumerate(P):
        a, b = P[i-1]-p, P[(i+1) % len(P)]-p; la, lb = np.linalg.norm(a), np.linalg.norm(b); k = min(r, la*.45, lb*.45); a, b = p+a/la*k, p+b/lb*k
        Q += [tuple((1-u)**2*a+2*u*(1-u)*p+u*u*b) for u in np.linspace(0, 1, n)]
    return Q
def rechteck(x0, x1, z0, z1, r=.01): return rund([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], r)
def rohrnetz(P, r, m, n=8, name='rohr', zu=False):
    """tube mesh through many points"""
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; q = A_([1., 0, 0]) if abs(T[0][0]) < .8 else A_([0, 1., 0]); N = []
    for t in T: q = q-t*(q@t); q = q/np.linalg.norm(q); N.append(q)
    N = A_(N); B = np.cross(T, N); a = np.linspace(0, 2*pi, n, endpoint=False); r = np.broadcast_to(np.asarray(r, float), (len(P),)); V = (P[:, None]+r[:, None, None]*(np.cos(a)[None, :, None]*N[:, None]+np.sin(a)[None, :, None]*B[:, None])).reshape(-1, 3); k = len(P)
    F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(k-1) for j in range(n)]+[tuple(range(n))[::-1], tuple((k-1)*n+j for j in range(n))]; return kern._mesh(name, V, F, m)
def feder(p0, p1, r, d, w, m='stahl'):
    p0, p1 = A_(p0, float), A_(p1, float); T = p1-p0; L = np.linalg.norm(T); T /= L; N = np.cross(T, [0, 1, 0.01]); N /= np.linalg.norm(N); B = np.cross(T, N); n = int(w*18)
    return rohrnetz([p0+T*L*(.03+.94*i/n)+r*(N*cos(2*pi*w*i/n)+B*sin(2*pi*w*i/n)) for i in range(n+1)], d, m, 8, 'feder')
def vereint(L, name='teil'):
    """joins meshes with one shared look into a single object (fast scenes)"""
    import bpy; L = [mesh(o) if o.type != 'MESH' or o.modifiers else o for o in L]; bpy.context.view_layer.update()
    with bpy.context.temp_override(active_object=L[0], selected_objects=L, selected_editable_objects=L, object=L[0]): bpy.ops.object.join()
    L[0].name = name; return L[0]
def sichtbar(o, a, b, N):
    for q in ([o]+list(o.children_recursive)):
        for f, v in ((0, a > 1), (a, False), (b+1, True)):
            if f <= N+1: q.hide_render = v; q.keyframe_insert('hide_render', frame=f)
def leucht_an(m, paare):
    p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    for f, v in paare: p.default_value = v; p.keyframe_insert('default_value', frame=f)
# ================================================================= materials
def steinmix(name, korn, farben, binder, schwelle=.42, rau=.8, tiefe=.35):
    """aggregate: single stones in many greys, held by a dark binder"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = mat(name, binder, rau); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord')
    nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = korn*1.3; L(tc.outputs['Object'], nz.inputs['Vector']); ad = N('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = (.35/korn,)*3; L(nz.outputs[1], ad.inputs[0]); L(tc.outputs['Object'], ad.inputs[2])
    v = N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = korn; L(ad.outputs[0], v.inputs['Vector']); sp = N('ShaderNodeSeparateColor'); L(v.outputs['Color'], sp.inputs[0])
    r = N('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
    while len(e) < len(farben): e.new(.5)
    for i, c in enumerate(farben): e[i].position = i/len(farben); e[i].color = (*rgb(c), 1)
    L(sp.outputs[0], r.inputs[0]); mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = schwelle; mr.inputs[2].default_value = schwelle+.10; L(v.outputs['Distance'], mr.inputs[0])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(mr.outputs[0], mx.inputs[0]); L(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*rgb(binder), 1); L(mx.outputs[2], p.inputs['Base Color'])
    b = N('ShaderNodeBump'); b.invert = True; b.inputs['Strength'].default_value = tiefe; b.inputs['Distance'].default_value = .3/korn; L(v.outputs['Distance'], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
ASPH = ['#868a8f', '#979a9c', '#757980', '#a29f99', '#6c7076', '#8d9195']
def asphalt(k=14): return steinmix('asphalt', k, ASPH, '#585b61', .46, .85, .3)
def asphalt_schnitt(k=13): return steinmix('asphaltschnitt', k, ['#8d9298', '#b0aca3', '#73787f', '#9ca1a6', '#85807a', '#bdbab3'], '#33353b', .47, .75, .5)
GUMMI = lambda: mat('gummirad', '#34373d', .6, relief=.15, korn=60)
GUMMI_S = lambda: mat('gummischnitt', '#50555e', .75, relief=.25, korn=45)
NABE = lambda: mat('nabe', '#ff9d1c', .32, lack=.4)
NABE_S = lambda: mat('nabeschnitt', '#ffbe4a', .5, relief=.06, korn=80)
NABE_D = lambda: mat('nabedunkel', '#d9700c', .4, lack=.3)
HALTER = lambda: mat('halter', '#dfe6ee', .4, lack=.2)
HALTER_S = lambda: mat('halterschnitt', '#f4f7fa', .5)
ROT_M = lambda: mat('magnetrot', '#e3242b', .3, lack=.4)
BLAU_M = lambda: mat('magnetblau', '#1d55d8', .3, lack=.4)
FELD = lambda: mat('feld', '#6fe0ff', .5, leucht=1.7)
# ================================================================= the cut wheel (1 unit = 10 cm)
R = .625; Z = 16; T_ = 2*pi/Z
UNTEN = dict(oben=.290, bereit=.342, rast=.412)      # distance of the bolt tip from the axle
def zahnkranz(ra=.355, rf=.425):
    """outline of the hole in the hub: 16 teeth pointing inwards, a gap sits exactly at the bottom"""
    P = []
    for i in range(Z):
        c = pi+i*T_
        for da, r in ((-.50, ra), (-.385, ra+.004), (-.31, rf-.008), (-.27, rf), (0, rf+.003), (.27, rf), (.31, rf-.008), (.385, ra+.004)): a = c+da*T_; P.append((r*sin(a), r*cos(a)))
    return P
def reifen():
    n = 432; P = [((R-(.020 if (i % 12) < 3 else 0))*sin(2*pi*i/n), (R-(.020 if (i % 12) < 3 else 0))*cos(2*pi*i/n)) for i in range(n)]
    a = platte([P, kreis(.512, n=120)], 0, .155, GUMMI(), .010, GUMMI_S()); b = platte([kreis(.514, n=120), kreis(.497, n=120)], -.004, .14, mat('bindung', '#1b1d21', .6), .003); return [a, b]
def rad_a():
    """wheel with the magnet lock. returns dict: dreh (turning group), bolzen (group, location z = -tip distance), feder, fest"""
    nb = platte([kreis(.500, n=144), zahnkranz()], 0, .150, NABE(), .007, NABE_S()); hw = platte([kreis(.499, n=120)]+[kreis(.072, .27*sin(a), .27*cos(a), 36) for a in [i*2*pi/6 for i in range(6)]]+[kreis(.075, n=36)], .150, .175, NABE_D(), .006)
    D = gruppe(reifen()+[nb, hw], name='dreh'); K = .047
    h1 = platte([rund([(-.135, .115), (-.135, -.255), (-.105, -.282), (-K, -.282), (-K, -.088), (K, -.088), (K, -.282), (.105, -.282), (.135, -.255), (.135, .115), (.07, .150), (-.07, .150)], .014), rechteck(K+.004, .122, -.205, -.165, .006)], 0, .085, HALTER(), .006, HALTER_S())
    h2 = platte([rechteck(-.134, .134, -.281, .13, .03)], .0851, .115, HALTER(), .005); ax = [zyl(.062, .52, (0, .24, 0), 'stahl', 'y', .008), zyl(.034, .02, (0, -.022, 0), 'dunkelstahl', 'y', .004, 6)]
    sr = [zyl(.017, .012, (x, -.004, z), 'stahl', 'y', .003, 24) for x, z in ((-.093, .085), (.093, .085), (-.093, -.235), (.093, -.235))]; sr += [box((.026, .004, .005), (o.location.x, -.011, o.location.z), 'dunkelstahl', .001) for o in sr]
    kf = feder((.072, .04, -.185), (.120, .04, -.185), .012, .0032, 5); kk = kugel(.0135, (.055, .04, -.185), 'stahl', sub=3)
    # bolt: origin at its tip; ball grooves at the two resting heights
    y = .040; r = .040; n1 = UNTEN['oben']-.185; n2 = UNTEN['rast']-.185; pr = [(0, 0), (.022, 0), (.036, .022), (r, .034), (r, .052)]; bs = dreh(pr+[(0, .052)], 'stahl', 48); mu = dreh([(0, .052), (r, .052), (r, .076), (0, .076)], BLAU_M(), 48); mo = dreh([(0, .076), (r, .076), (r, .099), (0, .099)], ROT_M(), 48)
    bo = dreh([(0, .099), (r, .099), (r, n1-.004), (r-.006, n1), (r, n1+.006), (r, .165), (.034, .172), (.018, .172), (.018, .182), (0, .182)], 'stahl', 48); B = gruppe([bs, mu, mo, bo], name='bolzen'); B.location = (0, y, -UNTEN['oben'])
    F = feder((0, 0, 0), (0, 0, -1), .029, .0052, 6.5, 'dunkelstahl'); F.location = (0, y, -.088)
    return dict(dreh=D, bolzen=B, feder=F, fest=[h1, h2, kf, kk]+ax+sr)
def feder_auf(W, fn, N):
    """bolt position fn(f) = distance of the tip from the axle; the spring follows (its wire keeps its thickness: a new coil shape per frame would be costly, so the coil is scaled)"""
    B, F = W['bolzen'], W['feder']; bahn(B, 'location', lambda f: (0, B.location.y, -fn(f)), N); bahn(F, 'scale', lambda f: (1, 1, max(.02, fn(f)-.172-.088)), N)
def rad_b():
    """second design: receiver, coin cell, motor and brake shoe"""
    tr = platte([kreis(.500, n=144), kreis(.425, n=120)], 0, .150, NABE(), .007, NABE_S()); tl = platte([kreis(.4249, n=120), kreis(.405, n=120)], -.002, .15, 'stahl', .003, 'schnittmetall'); hw = platte([kreis(.499, n=120)]+[kreis(.05, .335*sin(a), .335*cos(a), 36) for a in [i*2*pi/10 for i in range(10)]]+[kreis(.075, n=36)], .152, .175, NABE_D(), .006)
    D = gruppe(reifen()+[tr, tl, hw], name='dreh'); tg = platte([kreis(.315, n=120)], .095, .125, HALTER(), .008); ax = [zyl(.045, .52, (-.02, .24, 0), 'stahl', 'y', .006)]
    gr = mat('platine', '#128a3f', .35, lack=.5, relief=.05, korn=60); P = [platte([rechteck(-.205, .115, .085, .262, .016)], .060, .080, gr, .003)]; ic = 'plastik_schwarz'; go = mat('gold', '#e8b84a', .25, 1.)
    P += [box((.090, .030, .075), (-.075, .048, .172), ic, .004)]+[box((.006, .008, .014), (-.110+.0117*i, .055, .172+s*.043), go, .001) for i in range(7) for s in (-1, 1)]
    P += [rohrnetz([(.050+.040*(1-.72*u/5)*cos(2*pi*u), .055, .195+.048*(1-.72*u/5)*sin(2*pi*u)) for u in np.linspace(0, 5, 140)], .0026, 'kupfer', 6)]
    P += [box((.022, .014, .012), (x, .053, z), c, .002) for x, z, c in ((-.180, .225, go), (-.180, .200, 'plastik_weiss'), (-.150, .108, go), (-.115, .108, 'plastik_schwarz'), (-.02, .108, 'plastik_weiss'), (.015, .115, go), (-.18, .13, 'plastik_schwarz'))]
    P += [rohrnetz([(x0, .0585, z0), (x0, .0585, z1), (x1, .0585, z1)], .0013, mat('bahn', '#57d583', .4), 5) for x0, z0, z1, x1 in ((-.09, .13, .118, -.02), (-.04, .205, .235, .03), (-.10, .21, .242, -.18), (-.06, .13, .098, .05))]
    LM = mat('lampe', '#ff3b30', .3, leucht=.15); led = kugel(.014, (-.185, .052, .165), LM, sub=3)
    zelle = [zyl(.098, .030, (-.055, .062, -.180), 'stahl', 'y', .006), zyl(.080, .006, (-.055, .044, -.180), 'stahl_matt', 'y', .002), box((.13, .006, .02), (-.055, .038, -.180), go, .002)]; pl = [box((.040, .003, .007), (-.055, .040, -.215), 'dunkelstahl', .001)]
    ka = [schlauch([(-.10, .05, -.09), (-.17, .045, -.03), (-.18, .05, .09)], .0055, 'plastik_rot'), schlauch([(-.075, .05, -.088), (-.13, .04, -.03), (-.15, .05, .092)], .0055, 'plastik_schwarz'), schlauch([(.10, .05, .035), (.06, .04, .07), (.03, .05, .10)], .0055, 'plastik_gelb'), schlauch([(.125, .05, .035), (.10, .04, .08), (.075, .05, .10)], .0055, 'plastik_blau')]
    mo = [zyl(.058, .125, (.115, .045, -.01), 'stahl', 'x', .008), zyl(.059, .022, (.063, .045, -.01), 'plastik_schwarz', 'x', .004), zyl(.026, .014, (.184, .045, -.01), 'messing', 'x', .003), box((.10, .01, .012), (.115, .097, -.075), 'stahl_matt', .002)]
    n = 60; sp = [rohrnetz([(x, .045, -.01) for x in np.linspace(.19, .30, 8)], .010, 'dunkelstahl', 10), rohrnetz([(.195+.10*u, .045+.0125*cos(2*pi*8*u), -.01+.0125*sin(2*pi*8*u)) for u in np.linspace(0, 1, 160)], .0042, 'messing', 6)]; SP = gruppe(sp, (.19, .045, -.01), 'spindel')
    bg = lambda r0, r1, a: kreis(r1, 0, 0, 40, pi/2-a, pi/2+a, False)+kreis(r0, 0, 0, 40, pi/2+a, pi/2-a, False)
    s1_ = platte([rund(bg(.300, .352, .72), .006, 3)], .010, .085, 'plastik_rot', .006); s2_ = platte([rund(bg(.3525, .372, .70), .004, 3)], .006, .089, mat('belag', '#5b4a3c', .9, relief=.4, korn=90), .003); mt = zyl(.030, .036, (.288, .045, -.01), 'messing', 'x', .004, 6); BA = gruppe([s1_, s2_, mt], name='backe')
    return dict(dreh=D, spindel=SP, backe=BA, lampe=LM, fest=[tg, led]+ax+P+zelle+pl+ka+mo)
def gabel():
    """fork behind the wheel, its cut-away front arm, crown and swivel pin"""
    s = mat('zink', '#c3cad2', .3, 1., relief=.03, korn=20); a = platte([rund([(-.11, -.09), (.11, -.09), (.17, .72), (-.17, .72)], .08)], .205, .235, s, .008); k = platte([rechteck(-.20, .20, .705, .745, .015)], -.01, .235, s, .008, 'schnittmetall')
    p = [zyl(.155, .05, (0, .11, .772), s, kante=.012), zyl(.10, .04, (0, .11, .815), 'dunkelstahl', kante=.008), zyl(.062, .9, (0, .11, 1.25), s, kante=.01), zyl(.105, .06, (0, .11, .865), s, n=6, kante=.01)]; return [a, k]+p
# ================================================================= ground
def wellig(x0, x1, z, a, seed, n=60):
    r = random.Random(seed); w = [(r.uniform(.6, 4), r.uniform(0, 6), r.uniform(.4, 1)) for _ in range(4)]; return [(x, z+a*sum(c*sin(b*x+p) for b, p, c in w)/2) for x in np.linspace(x0, x1, n)]
def steine(x0, x1, z0, z1, y, r0, r1, farben, seed, n=6):
    """packed angular stones at a cut face"""
    import bpy; rng = random.Random(seed); npr = np.random.default_rng(seed); PR = []
    for i in range(n*len(farben)):
        o = kugel(1, (0, 0, 0), mat('stein'+farben[i % len(farben)], farben[i % len(farben)], .75, relief=.35, korn=3, fleck=.25), sub=3); V = A_([v.co for v in o.data.vertices]); D = npr.normal(size=(9, 3)); D /= np.linalg.norm(D, axis=1)[:, None]
        for d in D: k = npr.uniform(.62, .86); q = V@d; V -= np.maximum(0, q-k)[:, None]*d*.93
        o.data.vertices.foreach_set('co', (V*npr.uniform(.85, 1.15, 3)).ravel()); PR.append(o.data); bpy.data.objects.remove(o)
    O = []; s = (r0+r1)*.80; pts = [(x0+s*(i+.5*(j % 2))+rng.uniform(-.25, .25)*s, z0+s*.88*(j+.4)+rng.uniform(-.2, .2)*s) for j in range(int((z1-z0)/(s*.88))+1) for i in range(int((x1-x0)/s)+1)]
    for x, z in pts:
        r = rng.uniform(r0, r1)
        if not (x0+r*.8 < x < x1-r*.8 and z0+r*.75 < z < z1-r*.75): continue
        o = bpy.data.objects.new('stein', rng.choice(PR)); bpy.context.scene.collection.objects.link(o); o.location = (x, y+r*.62+rng.uniform(-.01, .03), z); o.scale = (r, r, r); o.rotation_euler = [rng.uniform(0, 6) for _ in range(3)]; O.append(o)
    return O
def bodenblock(x0, x1, y0, y1, rillen=(), tief=2.9, seed=1, stein=True, rille=(.2, .2), as_=.4):
    """asphalt / gravel / earth; top at z = 0, cut face at y0. rillen = x centres of grooves"""
    O = []; b, t = rille; top = [(x0, 0)]
    for x in sorted(rillen): top += [(x-b/2, 0), (x-b/2, -t), (x+b/2, -t), (x+b/2, 0)]
    top += [(x1, 0)]; g1 = wellig(x0, x1, -as_, .018, seed); g2 = wellig(x0, x1, -as_-1.15, .07, seed+1)
    a = platte([top+g1[::-1]], y0, y1, asphalt(), .006, asphalt_schnitt()); O.append(a)
    O.append(platte([[(x, z+.01) for x, z in g1]+[(x, z-.02) for x, z in g2[::-1]]], y0+.06, y1, mat('kiesgrund', '#8a7d6c', .9, relief=.6, korn=9, fleck=.5), .004))
    if stein: O += steine(x0, x1, -as_-1.13, -as_+.01, y0-.005, .075, .15, ['#b9b2a5', '#9b958c', '#cfc8ba', '#85807a'], seed)
    er = mat('erde', '#7a4a2a', .95, relief=.9, korn=7, fleck=.6, fleck_farbe='#5b341c'); O.append(platte([g2+[(x1, -tief), (x0, -tief)]], y0, y1, er, .012))
    if stein:
        import bpy; S = steine(x0, x1, -tief+.1, -as_-1.35, y0-.004, .03, .07, ['#a58a6c', '#8a6b4d'], seed+5); O += S[::9]; [bpy.data.objects.remove(o) for i, o in enumerate(S) if i % 9]
    return O
def streifen(x, y0, y1, oben=None, unten=None, b=.186, t=.186, z=0):
    """magnet strip in its groove: two poles"""
    return [platte([rechteck(x-b/2, x+b/2, z-t/2, z-.004, .012)], y0, y1, oben or ROT_M(), .006), platte([rechteck(x-b/2, x+b/2, z-t, z-t/2-.0005, .012)], y0, y1, unten or BLAU_M(), .006)]
def feldlinien(x, y, z, h, f0, N, r=.0085, stufen=(1, .68, .4), breite=.75, dauer=9, mitte=True, m=None):
    """magnet field: arcs that grow out of the strip on frame f0 and breathe afterwards; returns the group (origin = strip)"""
    m = m or FELD(); O = []
    for i, q in enumerate(stufen):
        for s in (-1, 1):
            P = [(s*h*q*breite*(1-cos(a))/2+s*.02, 0, h*q*sin(a)**.8 if a < pi else 0) for a in np.linspace(0, pi, 17)]; o = schlauch(P, r*(1-.12*i), m, n=8); O.append(o)
            key(o.data, 'bevel_factor_end', [(0, 0), (max(1, f0+i*2), 0 if f0 > 1 else 1), (max(2, f0+i*2+dauer), 1)], 'raus')
    if mitte: o = schlauch([(0, 0, 0), (0, 0, h*.6), (0, 0, h*1.18)], r, m, [1, 1, .3]); O.append(o); key(o.data, 'bevel_factor_end', [(0, 0), (max(1, f0), 0 if f0 > 1 else 1), (max(2, f0+dauer), 1)], 'raus')
    G = gruppe(O); G.location = (x, y, z); bahn(G, 'scale', lambda f: (0,)*3 if f < f0 else (1+.05*sin(f*.55), 1, 1+.07*sin(f*.55+.5)), N); return G
def wellenstoff():
    """light blue, transparency from the object colour (alpha)"""
    import bpy
    if 'welle' in kern._M: return kern._M['welle']
    m = mat('welle', '#6fe0ff', .5, leucht=1.7); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); oi = nt.nodes.new('ShaderNodeObjectInfo'); nt.links.new(oi.outputs['Alpha'], p.inputs['Alpha']); return m
def wellen(form, gr, f0, N, n=3, takt=11, dauer=26):
    """rings that start one after the other, fn gr(u) -> scale (3), u = 0..1; fading"""
    G = []
    for k in range(int((N-f0)/takt)+1):
        a = f0+k*takt; o = form()
        def u(f, a=a): return (f-a)/dauer
        bahn(o, 'scale', lambda f, u=u: tuple(gr(min(1, u(f)))) if 0 <= u(f) <= 1 else (0, 0, 0), N); bahn(o, 'color', lambda f, u=u: (1, 1, 1, max(0, min(1, u(f)/.1, (1-u(f))/.45))), N); G.append(o)
    return G
def bogenring(r=.009): return schlauch([(sin(a), 0, cos(a)) for a in np.linspace(-1.25, 1.25, 15)], r, wellenstoff(), n=8)
def kabel(x, y0, y1, z): m = mat('kabel', '#ff7a14', .35, lack=.3); return [platte([kreis(.034, x, z, 32), kreis(.020, x, z, 24)], y0, y1, m, .002), platte([kreis(.0195, x, z, 24)], y0-.03, y1, 'kupfer', .003)]
# ================================================================= shots with the wheel
def wheel_shot(t, W, roll, phase=0.):
    bahn(W['dreh'], 'rotation_euler', lambda f: (0, roll(f)+phase, 0), t.N)
ENDE4 = -.02                                                            # position of the strip under the wheel at the end of s4 = start of s5
def s4(t):          # rolls onto the strip, the field pulls at the bolt
    studio(s=1.15, mitte=(0, 0, -.1)); W = rad_a(); gabel(); l = t.wort('löst'); sp = t.wort('Sperre')
    x = lambda f: lin([(0, 1.12), (l-10, .28), (l, .10), (t.N, ENDE4)], f); G = gruppe(bodenblock(-3.2, 5.6, -.02, 2.4, [0], seed=3)+streifen(0, -.03, 2.4)); bahn(G, 'location', lambda f: (x(f), 0, -R), t.N)
    fl = feldlinien(0, -.05, 0, .30, 2, t.N, stufen=(1, .62), breite=1.25, mitte=False); fl.parent = G; fg = feldlinien(0, .125, 0, .80, l, t.N, .009, (1,), .55, 10); fg.parent = G
    wheel_shot(t, W, lambda f: -(x(f)-ENDE4)/R, -.30*T_); u = UNTEN; feder_auf(W, lambda f: u['oben']+(u['bereit']-u['oben'])*(.25*st(f, sp-1, sp+1)+.75*st(f, sp+4, t.N-3))+(.003*sin(f*2.4) if l+2 < f < sp else 0), t.N)
    kamera([(1, (1.0, -4.9, .55), (.10, 0, -.13)), (l, (.55, -4.2, .15), (.02, 0, -.13)), (t.N, (.25, -2.95, -.12), (.0, 0, -.27))], 60)
def s5(t):          # the bolt snaps between two teeth, the wheel is locked and scrapes over the ground
    studio(s=1.0, mitte=(0, 0, -.2)); W = rad_a(); gabel(); r = t.wort('rastet')+1; w = t.wort('Rad'); fe = t.wort('fest'); u = UNTEN; a = .30*T_
    x = lambda f: ENDE4-lin([(0, 0), (r+1, a*R), (r+3, a*R+.012), (w, .02+a*R), (fe-1, .03+a*R), (fe+3, .36+a*R), (t.N, .46+a*R)], f)
    G = gruppe(bodenblock(-3.2, 4.0, -.02, 2.4, [0], seed=3)+streifen(0, -.03, 2.4)); bahn(G, 'location', lambda f: (x(f), 0, -R), t.N); fl = feldlinien(0, -.05, 0, .30, -30, t.N, stufen=(1, .62), breite=1.25, mitte=False); fl.parent = G; fg = feldlinien(0, .125, 0, .80, -30, t.N, .009, (1,), .55, 10); fg.parent = G
    for g in (fl, fg): bahn(g, 'scale', lambda f: ((1+.05*sin(f*.55))*(1-st(f, r+4, r+16))+1e-4,)*3, t.N)
    wheel_shot(t, W, lambda f: -a*(1-lin([(0, 0), (r+1, 1)], f))+stoss(f, r+1, .045, 3, 2.1)+stoss(f, fe, .05, 5, 1.7)); feder_auf(W, lambda f: weg([(0, u['bereit']), (r, u['bereit']+.002)], f) if f <= r else u['rast']-stoss(f, r+1, .012, 2, 2.2)-(.03 if f < r+1 else 0), t.N)
    # rubber mark that grows behind the locked wheel
    gm = mat('gummistrich', '#17181b', .9, relief=.6, korn=30); s = platte([rechteck(0, 1, 0, .012, .004)], -.012, .14, gm, .002); s.location.z = 0; s.parent = G; xs = lambda f: -x(f); f_ = fe-1; bahn(s, 'scale', lambda f: (max(.001, xs(f)-xs(f_)+.16) if f > f_ else .001, 1, 1), t.N); bahn(s, 'location', lambda f: (xs(f_)-.10, s.location.y, .0), t.N)
    kr = random.Random(4); gk = GUMMI()
    for i in range(26):
        o = kugel(kr.uniform(.007, .016), (0, 0, 0), gk, (1.6, .8, .7), 2); f1 = fe+kr.uniform(0, 7); vx, vz = kr.uniform(-.045, -.012), kr.uniform(.022, .060); y = kr.uniform(-.06, .12)
        def pos(f, f1=f1, vx=vx, vz=vz, y=y): q = max(0, f-f1); return (-.10+vx*q, y-.004*q, max(-R+.008, -R+.01+vz*q-.0042*q*q))
        bahn(o, 'location', pos, t.N); bahn(o, 'scale', lambda f, f1=f1, s=tuple(o.scale): s if f >= f1 else (0, 0, 0), t.N); bahn(o, 'rotation_euler', lambda f, i=i: (f*.5+i, f*.8, 0), t.N)
    c = kamera([(1, (.22, -2.1, -.22), (.0, 0, -.33)), (r+8, (.16, -1.9, -.24), (0, 0, -.34)), (w-4, (.16, -1.95, -.22), (0, 0, -.34)), (fe-1, (.55, -3.9, .05), (0, 0, -.16)), (t.N, (.75, -4.1, .10), (-.02, 0, -.16))], 60)
    ruck(c, lambda f: (stoss(f, r+1, .02, 3, 2.3)+stoss(f, fe, .02, 4, 2), 0, stoss(f, r+1, .035, 3, 1.9)), t.N)

def s3(t):          # block of the car park: the front half falls away, the strip shows, its field rises
    studio(s=2.4, mitte=(.4, 0, -.6)); ra = t.wort('Rand')-2; li = t.wort('liegt'); mg = t.wort('Magnetstreifen'); weiss = mat('strich', '#f2f4f5', .7, relief=.2, korn=20); bt = mat('bordstein', '#d3d0c8', .75, relief=.3, korn=22, fleck=.2); bs = mat('bordschnitt', '#e4e1d9', .8, relief=.3, korn=14); X = .62
    def ecke(y0, y1, seed):
        O = bodenblock(-3.4, 1.5, y0, y1, [X], 2.5, seed); O.append(platte([rechteck(1.505, 2.08, -1.5, .92, .07)], y0, y1, bt, .02, bs)); sd = mat('sand', '#e3c58c', .9, relief=.4, korn=30, fleck=.2); O.append(platte([[(2.09, .56), (4.6, .56), (4.6, .15), (2.09, .15)]], y0+.01, y1, sd, .004)); O.append(platte([wellig(2.09, 4.6, .15, .03, seed)+[(4.6, -2.5), (2.09, -2.5)]], y0+.02, y1, mat('erde', '#7a4a2a', .95, relief=.9, korn=7, fleck=.6, fleck_farbe='#5b341c'), .012)); O.append(platte([[(1.49, -1.49), (2.1, -1.49), (2.1, -2.5), (1.49, -2.5)]], y0+.02, y1, kern._M['erde'], .004)); pf = mat('pflaster', '#b9bec4', .8, relief=.3, korn=16, fleck=.25)
        n = max(1, round((y1-y0)/.8)); d = (y1-y0)/n
        for i in range(3):
            for j in range(n): O.append(box((.80, d-.03, .32), (2.51+.83*i, y0+d*(j+.5), .73), pf, .03))
        return O
    ecke(0, 3.4, 3); vorn = ecke(-1.9, -.03, 8); V = gruppe(vorn); bahn(V, 'location', lambda f: (0, -.9*max(0, f-ra)/17, -7.5*(max(0, f-ra)/17)**2.2), t.N); sichtbar(V, 0, ra+20, t.N)
    SG = gruppe(streifen(X, -.01, 3.4)); bahn(SG, 'location', lambda f: (0, 0, .95*(1-st(f, ra+8, li+2)**1.6)+abs(stoss(f, li+2, .04, 3, 1.4)) if f > ra+4 else 6), t.N); bahn(SG, 'rotation_euler', lambda f: (0, 0, 0), t.N)
    for x in (-1.9,): box((.55, 3.4, .012), (x, 1.7, .003), weiss, .002)
    q = box((.55, 1.87, .012), (-1.9, -.965, .003), weiss, .002); q.parent = V
    for k in range(3): feldlinien(X, .02+1.15*k, 0, .92-.05*k, mg+3*k, t.N, .011-.001*k, (1, .66, .36)[:3-k], .8, 9, k == 0)
    # a leaf that the falling half carries off and one that stays
    bl = mat('blatt', '#e08a1e', .6, relief=.3, korn=8)
    for (x, y, w), eig in (((-.75, -.7, .6), V), ((-.35, .9, 2.1), None)):
        o = flaeche(lambda u, v: ((v-.5)*.62, (u-.5)*.36*sin(pi*min(1, v*1.05+.02))**.8, .05+.05*cos(v*5)+.10*(u-.5)**2*4*.5), 9, 15, bl, 'blatt'); o.modifiers.new('d', 'SOLIDIFY').thickness = .012; o.location = (x, y, .0); o.rotation_euler = (0, 0, w)
        if eig: o.parent = eig
    kamera([(1, (-1.6, -7.2, 6.6), (.45, -.3, -.2)), (ra+12, (-.7, -8.6, 2.6), (.55, 0, -.30)), (mg, (-.3, -8.2, 1.5), (.60, 0, -.35)), (t.N, (.15, -5.4, .85), (.66, 0, -.22))], 60)
def auto(farbe, loc, w=0., s=1.):
    """small model car, about .95 long"""
    lk = mat('lack'+farbe, farbe, .25, lack=1.); gl = mat('autoglas', '#1d2a38', .08, lack=1.); P = rund([(-.47, .07), (-.47, .22), (-.42, .27), (-.26, .285), (-.14, .40), (.16, .40), (.27, .28), (.45, .24), (.48, .17), (.48, .07)], .05, 4); k = platte([P], -.20, .20, lk, .035)
    f = platte([rund([(-.225, .285), (-.125, .378), (.15, .378), (.235, .285)], .02, 4)], -.206, .206, gl, .004); ws = box((.012, .30, .09), (.225, 0, .335), gl, .004); ws.rotation_euler.y = -.74; hs = box((.012, .30, .09), (-.205, 0, .34), gl, .004); hs.rotation_euler.y = .80
    r = [zyl(.078, .05, (x, y, .078), 'gummi', 'y', .015, 32) for x in (-.29, .30) for y in (-.18, .18)]+[zyl(.045, .054, (x, y, .078), 'stahl', 'y', .006, 24) for x in (-.29, .30) for y in (-.18, .18)]; li = [box((.02, .07, .035), (.475, y, .20), 'licht_weiss', .008) for y in (-.13, .13)]+[box((.02, .07, .035), (-.468, y, .21), 'plastik_rot', .008) for y in (-.13, .13)]
    G = gruppe([k, f, ws, hs]+r+li); G.location = loc; G.rotation_euler = (0, 0, w); G.scale = (s,)*3; return G
def baum(loc, s=1., seed=1):
    r = random.Random(seed); g = mat('laub', '#3fa33c', .8, relief=.9, korn=9, fleck=.5, fleck_farbe='#2c7d30'); O = [schlauch([(0, 0, 0), (.01, 0, .25), (0, .01, .45)], .035, 'holz', [1.2, 1, .8])]
    import bpy; K = [(r.uniform(-.14, .14), r.uniform(-.14, .14), .58+r.uniform(-.10, .18)) for _ in range(7)]; O.append(kugel(.20, (0, 0, .60), g, sub=3)); me = kugel(1, (0, 0, -9), g, (0, 0, 0), 2).data
    for i in range(150):
        v = A_([r.gauss(0, 1) for _ in range(3)]); v /= np.linalg.norm(v); q = bpy.data.objects.new('laub', me); bpy.context.scene.collection.objects.link(q); q.location = A_(K[i % 7])+v*.15; q.scale = [r.uniform(.035, .062) for _ in range(3)]; q.rotation_euler = v*3; O.append(q)
    G = gruppe(O); G.location = loc; G.scale = (s,)*3; return G
def s6(t):          # model car park: the cable runs once around it and sends
    studio(s=2.7, mitte=(0, 0, 0)); ka = t.wort('Kabel'); si = t.wort('Signal'); B, H0, H1 = 1.75, -2.2, 2.6; weiss = mat('strich', '#f2f4f5', .7); zk = -.20
    sch = [(-.40, 0, None, None)]; O = [box((2*B, H1-H0, .40), (0, (H0+H1)/2, -.20), asphalt(46), .012)]
    O.append(box((2*B-.012, H1-H0-.012, .42), (0, (H0+H1)/2, -.61), mat('kiesgrund', '#8a7d6c', .9, relief=.6, korn=9, fleck=.5), .004)); O.append(box((2*B, H1-H0, .75), (0, (H0+H1)/2, -1.19), mat('erde', '#7a4a2a', .95, relief=.9, korn=7, fleck=.6, fleck_farbe='#5b341c'), .02)); steine(-B, B, -.81, -.40, H0-.01, .045, .085, ['#b9b2a5', '#9b958c', '#cfc8ba', '#85807a'], 4)
    fr = platte([[(-B, 0), (B, 0), (B, -.4), (-B, -.4)]], H0-.012, H0+.01, asphalt_schnitt(24), .003, asphalt_schnitt(24))
    # shop
    w = mat('wand', '#f7f8fa', .6, relief=.04, korn=30); box((2.5, .95, .80), (0, 1.95, .40), w, .03); box((2.66, 1.10, .10), (0, 1.93, .84), mat('dach', '#e5482f', .45, lack=.2), .03); gl = mat('autoglas', '#1d2a38', .08, lack=1.); sb = mat('fensterblau', '#79c6ea', .08, lack=1.)
    for x in (-.88, -.42, .42, .88): box((.38, .03, .42), (x, 1.468, .36), 'plastik_grau', .01); box((.33, .03, .37), (x, 1.458, .36), sb, .006)
    box((.40, .03, .60), (0, 1.468, .31), 'plastik_grau', .01); [box((.165, .03, .54), (x, 1.456, .30), sb, .006) for x in (-.09, .09)]; box((.62, .30, .05), (0, 1.34, .68), 'plastik_rot', .015); box((.5, .22, .012), (0, 1.32, .006), mat('matte', '#5d646d', .9), .003)
    for s in (-1, 1):
        for y in np.linspace(-1.55, .75, 4): box((.78, .035, .008), (s*1.0, y, .004), weiss, 0)
    F = {(-1, 0): '#1f6fe0', (1, 1): '#ffc21c', (1, 2): '#f4f6f8', (-1, 2): '#e0302a'}
    for (s, i), c in F.items(): auto(c, (s*1.0, -1.17+.767*i, .008), 0 if s < 0 else pi, .74)
    a = auto('#19b38a', (0, 0, .008), 0, .74)
    def park(f): u = st(f, -14, 40); y = -2.0+1.60*min(1, u*1.9) if u < .53 else -.40; v = max(0, (u-.42)/.58); return u, v
    bahn(a, 'location', lambda f: ((-.05-.95*st(park(f)[1], 0, 1)), -1.6+1.2*st(f, -20, 26), .008), t.N); bahn(a, 'rotation_euler', lambda f: (0, 0, pi/2+(pi/2)*st(f, 8, 30)), t.N)
    for i, (x, y) in enumerate(((-1.48, 1.55), (1.5, 1.6), (1.50, -1.95))): baum((x, y, 0), .95, i)
    wa = 'stahl'
    for i in range(5): g = [rohrnetz([(1.25+.07*i+.0, -.0, 0)]*2, .001, wa)] if 0 else []
    # cable: runs in the cut faces, once around
    P = []; r = .16
    for (cx, cy), a0 in (((B-r, H0+r), -pi/2), ((B-r, H1-r), 0), ((-B+r, H1-r), pi/2), ((-B+r, H0+r), pi)): P += [(cx+(r+.004)*cos(a0+q), cy+(r+.004)*sin(a0+q)) for q in np.linspace(0, pi/2, 7)]
    P = [(-.4, H0-.018), (B-r, H0-.018)]+[(x*1.004, y-(.012 if y < H0+.05 else 0)) for x, y in P if y > H0+.03]+[(-B+r+.2, H0-.018), (-.34, H0-.018)]
    def dicht(P, n=260): P = A_(P); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, L[-1], n); return np.c_[np.interp(u, L, P[:, 0]), np.interp(u, L, P[:, 1])]
    import bpy; c = bpy.data.curves.new('kabel', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .034; c.bevel_resolution = 4; c.use_fill_caps = True; sp = c.splines.new('POLY'); D = dicht(P); sp.points.add(len(D)-1)
    for q, (x, y) in zip(sp.points, D): q.co = (x, y, zk, 1)
    km = mat('kabelleucht', '#ff7a14', .35, leucht=.35); c.materials.append(km); o = bpy.data.objects.new('kabel', c); bpy.context.scene.collection.objects.link(o); key(c, 'bevel_factor_end', [(1, .10), (t.wort('liegt'), .16), (ka-3, .24), (si-3, 1)], 'weich')
    c2 = c.copy(); c2.bevel_depth = .022; c2.animation_data_clear(); c2.materials.clear(); c2.materials.append(mat('fuge', '#ff9a3c', .5, leucht=.8)); o2 = bpy.data.objects.new('fuge', c2); bpy.context.scene.collection.objects.link(o2); o2.scale = (.955, .965, 1); o2.location = (0, .008, .205); key(c2, 'bevel_factor_end', [(1, .10), (t.wort('liegt'), .16), (ka-3, .24), (si-3, 1)], 'weich')
    def ring(): c3 = c.copy(); c3.animation_data_clear(); c3.bevel_factor_end = 1; c3.bevel_depth = .017; c3.materials.clear(); c3.materials.append(wellenstoff()); q = bpy.data.objects.new('ring', c3); bpy.context.scene.collection.objects.link(q); return q
    R_ = wellen(ring, lambda u: (1, 1, 1), si-2, t.N+20, 3, 6, 24)
    for k, q in enumerate(R_): a0 = si-2+6*k; bahn(q, 'location', lambda f, a0=a0: (0, 0, .15+1.05*max(0, min(1, (f-a0)/24))), t.N)
    kamera([(1, (1.3, -7.6, 7.6), (0, .0, -.62)), (ka, (.9, -8.4, 6.0), (0, 0, -.72)), (t.N, (.5, -8.5, 4.0), (0, -.2, -.62))], 56)
def s7(t):          # second design: the receiver blinks, the motor turns and presses the shoe on
    studio(s=1.0, mitte=(0, 0, 0)); W = rad_b(); gabel(); e = t.wort('Empfänger'); z = t.wort('zieht'); b = t.wort('Bremse')+2
    x = lambda f: -lin([(0, 0), (z, 1.05), (b, 1.50), (b+3, 1.53), (t.N, 1.54)], f)+1.05; roll = lambda f: -(x(f))/R+stoss(f, b+3, .04, 3, 2)
    G = gruppe(bodenblock(-4.2, 4.5, -.02, 2.4, [0], seed=6, rille=(.07, .54))+kabel(0, -.035, 2.4, -.50)); bahn(G, 'location', lambda f: (x(f)-.55*0, 0, -R), t.N); wheel_shot(t, W, roll)
    for q in wellen(bogenring, lambda u: (.08+1.25*u,)*3, -16, t.N, takt=7, dauer=26): q.location = (0, -.06, -.50); q.parent = G
    leucht_an(W['lampe'], [(1, .1)]+[(e+k, v) for k in range(0, t.N-e, 8) for k, v in ((k, .1), (k+1, 9), (k+4, 9), (k+5, .1))])
    dr = lambda f: 26*st(f, z-1, b+4); bahn(W['spindel'], 'rotation_euler', lambda f: (dr(f), 0, 0), t.N); bahn(W['backe'], 'location', lambda f: (-.004+.0345*st(f, z, b+2), 0, 0), t.N)
    c = kamera([(1, (-.25, -3.0, .55), (-.06, 0, -.13)), (t.wort('Rad'), (-.15, -2.7, .35), (-.02, 0, -.12)), (b, (.55, -2.3, .12), (.16, 0, -.17)), (t.N, (.60, -2.6, .12), (.10, 0, -.17))], 60); ruck(c, lambda f: (stoss(f, b+3, .012, 3, 2), 0, stoss(f, b+3, .016, 3, 2.3)), t.N)
def s8(t):          # over the mat in the shop door: weak strips push the bolt back up
    studio(s=1.1, mitte=(0, 0, -.1)); W = rad_a(); gabel(); la = t.wort('Laden'); sp = t.wort('Sperre'); lo = t.wort('lösen')-1; u = UNTEN; fl = mat('fliese', '#eef0ee', .25, lack=.6, relief=.03, korn=6, fleck=.08); est = mat('estrich', '#c2bfb8', .9, relief=.35, korn=12, fleck=.2); al = 'stahl'; mt = mat('matte', '#59616b', .95, relief=.9, korn=60); O = []
    x = lambda f: lin([(0, .75), (la, .10), (sp-6, -.86), (lo, -1.02), (lo+5, -1.25), (t.N, -2.75)], f); y0, y1 = -.02, 2.4
    for a in (-3.05, -2.03, -1.01): O.append(platte([rechteck(a+.01, a+1.0, -.10, 0, .012)], y0, y1, fl, .008, mat('fliesenschnitt', '#d9c3ac', .8, relief=.2, korn=40)))
    for a in (4.4, 5.42): O.append(platte([rechteck(a+.01, a+1.0, -.10, 0, .012)], y0, y1, fl, .008, kern._M['fliesenschnitt']))
    O.append(platte([[(-3.4, -.10), (0, -.10), (0, -.19), (4.4, -.19), (4.4, -.10), (6.4, -.10), (6.4, -.75), (-3.4, -.75)]], y0+.01, y1, est, .006)); O.append(platte([wellig(-3.4, 6.4, -.75, .02, 3)+[(6.4, -1.9), (-3.4, -1.9)]], y0, y1, steinmix('betonschnitt', 9, ['#a9adb1', '#c9c5bb', '#8c9196', '#b8b3a8'], '#9b9da0', .36, .85, .3), .01))
    for a in (.012, 4.388): O.append(platte([rechteck(a-.011, a+.011, -.18, .004, .004)], y0-.004, y1, al, .002))
    xs = [.40+.42*i for i in range(10)]; P = [(.03, -.185)]
    P = [(.03, -.185), (4.37, -.185)]; n = 78
    for i in range(n): c = 4.37-(i+.5)*4.34/n; w = 4.34/n; P += [(c+w*.5, -.05), (c+w*.34, -.012), (c+w*.2, 0), (c-w*.2, 0), (c-w*.34, -.012)]
    O.append(platte([P+[(.03, -.05)]]+[rechteck(q-.062, q+.062, -.150, -.060, .006) for q in xs], y0, y1, mt, .003, mat('mattenschnitt', '#7d8791', .9, relief=.5, korn=50)))
    for q in xs: O += streifen(q, y0-.012, y1, BLAU_M(), ROT_M(), .118, .084, -.062)
    G = gruppe(O); bahn(G, 'location', lambda f: (x(f), 0, -R), t.N)
    for q in xs[:9]: g = feldlinien(q, -.045, 0, .27, sp-3, t.N, .0065, (1, .6), .55, 6); g.parent = G
    wheel_shot(t, W, lambda f: -(x(f)-x(lo+1))/R if f > lo+1 else .012*sin(f*2.6)*(1-st(f, sp-6, lo)))
    feder_auf(W, lambda f: u['rast']-(u['rast']-u['oben'])*(.22*st(f, sp, sp+3)+.78*st(f, lo-2, lo+1))-stoss(f, lo+1, .012, 2.5, 1.8)+(.003*sin(f*2.7) if sp < f < lo-2 else 0), t.N)
    c = kamera([(1, (-.75, -3.9, .35), (-.02, 0, -.15)), (sp-4, (-.25, -2.75, -.02), (0, 0, -.27)), (lo, (-.10, -2.45, -.06), (0, 0, -.28)), (t.N, (.45, -3.7, .25), (0, 0, -.14))], 60); ruck(c, lambda f: (.004*sin(f*2.6)*(1-st(f, sp-8, sp)), 0, stoss(f, lo+1, .014, 3, 2.2)), t.N)

# ================================================================= shopping cart (metres; front = -y, handle = +y; 1 wheel = the cut model in life size)
def drahtnetz(L, m, n=6, name='draht'):
    """many wires (points, radius) in one mesh"""
    V = []; F = []
    for P, r in L:
        P = np.asarray(P, float); o = len(V); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; q = A_([1., 0, 0]) if abs(T[0][0]) < .8 else A_([0, 0, 1.])
        for i, t in enumerate(T): q = q-t*(q@t); q = q/np.linalg.norm(q); b = np.cross(t, q); V += [tuple(P[i]+r*(cos(a)*q+sin(a)*b)) for a in np.linspace(0, 2*pi, n, endpoint=False)]
        k = len(P); F += [(o+i*n+j, o+i*n+(j+1) % n, o+(i+1)*n+(j+1) % n, o+(i+1)*n+j) for i in range(k-1) for j in range(n)]+[tuple(o+j for j in range(n))[::-1], tuple(o+(k-1)*n+j for j in range(n))]
    return kern._mesh(name, V, F, m)
def glatt(P, k=8):
    """rounded path through corner points"""
    P = [A_(p, float) for p in P]; Q = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        la, lc = np.linalg.norm(a-b), np.linalg.norm(c-b); d = min(.06, la*.45, lc*.45); u, v = b+(a-b)/la*d, b+(c-b)/lc*d; Q += [(1-q)**2*u+2*q*(1-q)*b+q*q*v for q in np.linspace(0, 1, k)]
    return Q+[P[-1]]
CHROM = lambda: mat('chrom', '#dfe4ea', .13, 1.)
def lenkrolle(orange=True):
    """castor in life size, axle at the origin, rolls to -y. returns (group, turning wheel)"""
    n = 288; P = [((R-(.020 if (i % 12) < 3 else 0))*sin(2*pi*i/n), (R-(.020 if (i % 12) < 3 else 0))*cos(2*pi*i/n)) for i in range(n)]; T = [platte([P, kreis(.500, n=96)], -.150, .150, GUMMI(), .035, seg=3)]
    for s in (-1, 1): T += [platte([kreis(.502, n=96)]+[kreis(.070, .30*sin(a), .30*cos(a), 24) for a in [i*2*pi/6 for i in range(6)]], *sorted((s*.10, s*.135)), NABE(), .010), platte([kreis(.16, n=48)], *sorted((s*.13, s*.165)), NABE_D(), .010)]
    T.append(zyl(.44, .10, (0, 0, 0), NABE_D(), 'y')); D = gruppe(T, name='rad'); s_ = mat('zink', '#c3cad2', .3, 1., relief=.03, korn=20); F = []
    for s in (-1, 1): F += [platte([rund([(-.10, -.10), (.10, -.10), (.17, .72), (-.17, .72)], .08)], *sorted((s*.200, s*.228)), s_, .008), zyl(.075, .05, (0, s*.250, 0), 'stahl', 'y', .01, 6), zyl(.10, .014, (0, s*.232, 0), 'stahl', 'y', .004)]
    F += [box((.34, .456, .035), (0, 0, .725), s_, .012), zyl(.155, .05, (0, 0, .772), s_, kante=.012), zyl(.10, .04, (0, 0, .815), 'dunkelstahl', kante=.008), zyl(.075, .55, (0, 0, 1.05), s_, kante=.01), zyl(.105, .06, (0, 0, .865), s_, n=6, kante=.01)]
    G = gruppe([D]+F, name='rolle'); G.scale = (.1,)*3; G.rotation_euler = (0, 0, -pi/2); return G, D
VA = (.185, -.40); HA = (.235, .33)                                     # front / rear wheels
def korb():
    """corner points of the basket: top rear, top front, bottom rear, bottom front (x > 0)"""
    return A_((.265, .40, .955)), A_((.205, -.47, .900)), A_((.225, .37, .470)), A_((.170, -.415, .560))
def einkaufswagen(schloss=True):
    """returns dict: G (group with origin in the front axle: rotate x to tip forward), raeder"""
    to, tv, uo, uv = korb(); sp = lambda p: p*A_((-1, 1, 1)); L = []; r = .0023; ro = .0042; ln = lambda a, b, n=2: [a+(b-a)*u for u in np.linspace(0, 1, n)]
    def feld(a, b, c, d, n, m):                  # a-b top edge, c-d bottom edge
        for i in range(n+1): u = i/n; L.append((ln(a+(b-a)*u, c+(d-c)*u), r))
        for j in range(1, m): v = j/m; L.append((ln(a+(c-a)*v, b+(d-b)*v), r if j % 4 else .0032))
    feld(to, tv, uo, uv, 34, 14); feld(sp(to), sp(tv), sp(uo), sp(uv), 34, 14); feld(sp(tv), tv, sp(uv), uv, 15, 12); feld(sp(to), to, sp(uo), uo, 19, 14); feld(uo, uv, sp(uo), sp(uv), 32, 14)
    for a, b, c, d in ((to, tv, sp(tv), sp(to)), (uo, uv, sp(uv), sp(uo))): L.append((glatt([a, b, c, d, a]), ro))
    K = [drahtnetz(L, CHROM(), 6, 'korb')]; F = []; rr = .0115
    for s in (-1, 1): F.append((glatt([A_((s*HA[0], HA[1]+.01, .155)), A_((s*.250, .39, .34)), A_((s*.268, .425, .93)), A_((s*.262, .50, 1.018))]), rr)); F.append((glatt([A_((s*HA[0], HA[1], .170)), A_((s*.23, .20, .172)), A_((s*VA[0], VA[1]+.02, .172))]), rr)); F.append((glatt([A_((s*.228, .36, .30)), A_((s*.222, .25, .455)), A_((s*.180, -.36, .540))]), .008))
    F += [(ln(A_((-VA[0], VA[1]+.012, .172)), A_((VA[0], VA[1]+.012, .172)), 3), rr), (ln(A_((-.235, .30, .172)), A_((.235, .30, .172)), 3), .008), (ln(A_((-.232, .30, .452)), A_((.232, .30, .452)), 3), .007)]
    F += [(ln(A_((x, .30, .180)), A_((x*.8, VA[1]+.02, .180)), 2), .003) for x in np.linspace(-.20, .20, 11)]; K.append(drahtnetz(F, CHROM(), 12, 'rahmen'))
    bl = mat('griffblau', '#1769e0', .32, lack=.4); gr = 'plastik_grau'; K.append(zyl(.0165, .47, (0, .50, 1.018), bl, 'x', .004)); K += [zyl(.0205, .035, (s*.250, .50, 1.018), mat('kappe', '#30353c', .4), 'x', .005) for s in (-1, 1)]
    K += [box((.030, .012, .030), (s*x, y, z), mat('stosser', '#1769e0', .35, lack=.3), .005) for s in (-1, 1) for x, y, z in ((tv[0]-.004, tv[1]-.004, tv[2]-.004),)]
    ks = box((.36, .008, .17), (0, .368, .80), mat('sitz', '#1769e0', .35, lack=.3), .003); ks.rotation_euler.x = .06; K.append(ks)
    if schloss: K += [box((.052, .040, .062), (.0, .497, 1.043), mat('schlossgrau', '#5c656f', .4), .006), box((.028, .006, .036), (.0, .4745, 1.046), mat('schlossrot', '#ffc21c', .4), .003), zyl(.0116, .0024, (0, .4985, 1.0755), 'messing', 'y', .0003, 40)]
    RA = []
    for x, y in ((VA[0], VA[1]), (-VA[0], VA[1]), HA, (-HA[0], HA[1])): g, d = lenkrolle(); g.location = (x, y, .0625); RA.append((g, d))
    G = gruppe(K+[g for g, _ in RA], (0, VA[1], .0625), 'wagen'); return dict(G=G, raeder=[d for _, d in RA], teile=K)
def orange(loc, s=.039, w=0): m = mat('orange', '#ff8a12', .38, lack=.35, relief=.35, korn=11); o = kugel(1, (0, 0, 0), m, sub=4); V = A_([v.co for v in o.data.vertices]); V *= (1-.06*np.exp(-((1-V[:, 2:3])/.05)))*A_((1, 1, .95)); o.data.vertices.foreach_set('co', V.ravel()); n = kugel(.09, (0, 0, .90), mat('orangenstiel', '#5f7d2c', .7), (1, 1, .5), 2); G = gruppe([o, n]); G.scale = (s,)*3; G.location = loc; G.rotation_euler = (w, w*1.7, w*.6); return G
def melone(loc, s=.10):
    import bpy; m = mat('melone', '#2f8f36', .28, lack=.5)
    if 'streif' not in m.node_tree.nodes:
        nt = m.node_tree; N = nt.nodes.new; Lk = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord'); se = N('ShaderNodeSeparateXYZ'); Lk(tc.outputs['Object'], se.inputs[0]); at = N('ShaderNodeMath'); at.operation = 'ARCTAN2'; Lk(se.outputs[1], at.inputs[0]); Lk(se.outputs[0], at.inputs[1]); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 6; Lk(tc.outputs['Object'], nz.inputs['Vector'])
        a1 = N('ShaderNodeMath'); a1.operation = 'MULTIPLY_ADD'; a1.inputs[1].default_value = 10; Lk(at.outputs[0], a1.inputs[0]); a2 = N('ShaderNodeMath'); a2.operation = 'MULTIPLY'; a2.inputs[1].default_value = 5; Lk(nz.outputs[0], a2.inputs[0]); Lk(a2.outputs[0], a1.inputs[2]); si = N('ShaderNodeMath'); si.operation = 'SINE'; Lk(a1.outputs[0], si.inputs[0]); r = N('ShaderNodeValToRGB'); r.name = 'streif'; r.color_ramp.elements[0].position = .30; r.color_ramp.elements[1].position = .55; r.color_ramp.elements[0].color = (*rgb('#17602a'), 1); r.color_ramp.elements[1].color = (*rgb('#8fd06a'), 1); mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; Lk(si.outputs[0], mr.inputs[0]); Lk(mr.outputs[0], r.inputs[0]); Lk(r.outputs[0], p.inputs['Base Color'])
    o = kugel(1, (0, 0, 0), m, (1, 1, 1.12), 5); st_ = schlauch([(0, 0, 1.08), (.03, 0, 1.2), (.09, .02, 1.27)], .035, mat('orangenstiel', '#5f7d2c', .7)); G = gruppe([o, st_]); G.scale = (s,)*3; G.location = loc; return G
def brotlaib(loc):
    def fn(u, v):
        a = 2*pi*u; w = (1-abs(2*v-1)**3.2)**.5; h = w*(.052+.004*sin(v*21)); y = .062*w*cos(a); z = h*sin(a); z = max(z, -.018); k = (v*5.2) % 1; sch = exp(-((k-.5)/.10)**2)*max(0, sin(a))**3*.010 if .1 < v < .9 else 0; return ((v-.5)*.29, y, z+sch)
    m = mat('brot', '#b8702c', .6, relief=.5, korn=45, fleck=.55, fleck_farbe='#e0a758'); o = flaeche(fn, 64, 90, m, 'brot', True); G = gruppe([o]); G.location = loc; return G
def milchtuete(loc):
    w = mat('karton', '#f6f8fa', .35, lack=.3); b = mat('kartonblau', '#2c8be8', .35, lack=.3); O = [box((.070, .070, .19), (0, 0, .095), w, .0025), box((.0712, .0712, .055), (0, 0, .040), b, .0025)]; V = [(-.035, -.035, .19), (.035, -.035, .19), (.035, .035, .19), (-.035, .035, .19), (-.035, 0, .222), (.035, 0, .222)]; O.append(kern._mesh('giebel', V, [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], b, False)); O += [box((.070, .003, .020), (0, 0, .231), w, .001), zyl(.012, .012, (0, -.019, .211), 'plastik_rot', kante=.002)]; O[-1].rotation_euler.x = .74; G = gruppe(O); G.location = loc; return G
def einkauf():
    """goods in the basket, resting on its floor; positions relative to the world, before parenting"""
    zb = lambda y: .470+(.37-y)/.785*.09; E = {}
    E['melone'] = melone((-.075, -.13, zb(-.13)+.108)); E['melone'].rotation_euler = (1.25, .3, .5); E['brot'] = brotlaib((.02, .16, zb(.16)+.030)); E['brot'].rotation_euler = (-.1, 0, .25); E['milch'] = milchtuete((.10, .02, zb(.02)+.004)); E['milch'].rotation_euler = (0, 0, .3); E['milch2'] = milchtuete((-.02, .06, zb(.06)+.004)); E['milch2'].rotation_euler = (0, 0, -.35)
    for i, (x, y, h) in enumerate(((.075, -.16, 0), (.10, -.245, 0), (.02, -.265, 0), (.055, -.20, .060), (-.055, -.285, 0), (-.02, -.325, .055), (.075, -.31, .050), (.06, -.10, .055))): E[f'o{i}'] = orange((x, y, zb(y)+.040+h), w=i*1.3)
    return E
def parkplatz(x_linien=(-1.7, .8, 3.3), bord=None, hinten=9.):
    """bright car park; returns the group that moves (everything on the ground)"""
    studio(oben='#3aa5e6', unten='#cfeefb', s=1.4, mitte=(0, 0, .5), key=1.35, fuell=.95); O = []; a = box((30, 34, .1), (0, 6, -.05), asphalt(85), 0); O.append(a); w = mat('strich', '#f4f5f6', .7, relief=.25, korn=60)
    for x in x_linien: O.append(box((.12, 6.0, .003), (x, -.2, .0015), w, 0))
    he = mat('hecke', '#4fae45', .85, relief=1., korn=6, fleck=.6, fleck_farbe='#2f7d33')
    O.append(box((30, .16, .14), (0, hinten, .07), mat('bordstein', '#d3d0c8', .75, relief=.3, korn=22, fleck=.2), .02)); O.append(box((30, 1.0, 1.0), (0, hinten+.8, .55), he, .22))
    for i, x in enumerate((-4.6, -1.9, 2.6, 5.3)): O.append(baum((x, hinten+2.2, 0), 4.2, i))
    if bord is not None:                                                 # strip and pavement in front of the cart
        O += [box((30, .10, .14), (0, bord-.07, -.050), mat('bordstein', '#d3d0c8', .75, relief=.3, korn=22, fleck=.2), .015)]+[box((.39, .39, .12), (x, bord-.32-.4*j, -.045), mat('pflaster', '#b9bec4', .8, relief=.3, korn=60, fleck=.25), .008) for x in np.arange(-3, 3.1, .4) for j in range(4)]
    return gruppe(O, name='boden')
def rollen(C, weg_, N):
    for d in C['raeder']: bahn(d, 'rotation_euler', lambda f: (0, weg_(f)/.0625, 0), N)
KAM1 = ((.78, -1.36, .400), (.045, -.16, .335)); L1 = 28
def s1(t):          # rolls, stops dead, tips forward, everything slides to the front
    b = t.wort('bremst')+1; B = parkplatz(bord=-.46); sr = box((30, .030, .010), (0, VA[1], .0005), ROT_M(), .001); sr.parent = B; C = einkaufswagen(); E = einkauf(); fahrt = lambda f: .062*min(f, b)+.02*st(f, b, b+3); bahn(B, 'location', lambda f: (0, fahrt(f)-fahrt(b+4), 0), t.N); rollen(C, lambda f: .062*min(f, b), t.N); G = C['G']; inn = gruppe(list(E.values()), (0, 0, 0), 'inhalt'); inn.parent = G; inn.matrix_parent_inverse = G.matrix_world.inverted()
    def kipp(f):
        if f < b: return .004*sin(f*2.1)
        u = f-b; return .30*sin(pi*min(1, u/17))**.8 if u < 17 else stoss(f, b+17, .035, 4, .95)
    bahn(G, 'rotation_euler', lambda f: (kipp(f), .003*sin(f*1.7) if f < b else 0, 0), t.N)
    v = dict(melone=(.0, -.115, .0), brot=(.0, -.17, .05), milch=(.0, -.10, .0), milch2=(-.0, -.09, 0), o0=(.02, -.18, .02), o1=(-.02, -.14, .05), o2=(.03, -.13, .03), o4=(0, -.10, .02), o5=(.02, -.07, .03), o6=(.01, -.09, .05), o7=(-.02, -.16, .06))
    for i, (k, d) in enumerate(v.items()):
        o = E[k]; p0 = A_(o.location); r0 = A_(o.rotation_euler); q = lambda f, i=i: st(f, b+1+i*.4, b+7+i*.5)
        bahn(o, 'location', lambda f, p0=p0, d=d, q=q, i=i: tuple(p0+A_(d)*q(f)+(0, 0, .035*sin(pi*q(f))+(.002*sin(f*2.3+i) if f < b else 0))), t.N); rr = {'o': 4., 'm': .9, 'b': .2}[k[0]]*(0 if k.startswith('milch') else 1); bahn(o, 'rotation_euler', lambda f, r0=r0, rr=rr, q=q, k=k: tuple(r0+A_((rr+(.55 if k.startswith('milch') else 0), 0, 0))*q(f)), t.N)
    o = E['o3']; p0 = A_(o.location); o.parent = None; f0 = b+2
    def flug(f):                          # over the front rim, past the lens
        if f < f0: return tuple(p0+(0, 0, .002*sin(f*2.3)))
        q = (f-f0)/15.; return tuple(p0+A_((.38, -.80, 0))*q+(0, 0, 1.55*q-1.88*q*q))
    bahn(o, 'location', flug, t.N); bahn(o, 'rotation_euler', lambda f: (max(0, f-f0)*.42, .3, 0), t.N)
    c = kamera([(1, *KAM1), (b, (.75, -1.33, .385), (.045, -.18, .345)), (t.N, (.60, -1.30, .40), (.03, -.24, .355))], L1, fstop=5.6, scharf=(VA[0], VA[1], .10)); ruck(c, lambda f: (.0012*sin(f*2.9) if f < b else stoss(f, b, .016, 3, 2.4), 0, .0015*sin(f*3.7) if f < b else stoss(f, b, .022, 3.5, 2.1)), t.N)

def text(q, gr, loc, m, rot=(pi/2, 0, 0), tief=.002):
    import bpy; c = bpy.data.curves.new('text', 'FONT'); c.body = q; c.size = gr; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = tief; c.font = bpy.data.fonts.load(ROOT+'/assets/fonts/Montserrat-800.ttf', check_existing=True); o = bpy.data.objects.new('text', c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; c.materials.append(M(m) if isinstance(m, str) else m); return o
def fantasiemuenze():
    """invented coin, 1 unit = 1 mm: silver centre, gold rim with beads, only a 1. axis z, origin in the middle. returns the parts"""
    g = mat('muenzgold', '#ffcf5a', .34, .8); si = mat('muenzsilber', '#e6eaee', .28, .9); r = dreh([(7.9, -1.0), (10.7, -1.0), (10.9, -1.15), (11.25, -1.15), (11.75, -.7), (11.75, .7), (11.25, 1.15), (10.9, 1.15), (10.7, 1.0), (7.9, 1.0)], g, 96); k = dreh([(0, -.95), (7.9, -.95), (7.9, .95), (0, .95)], si, 96); P = [r, k]
    for s in (-1, 1): P.append(text('1', 11, (0, 0, s*1.0), g, (0 if s > 0 else pi, 0, 0), .18)); P += [kugel(.45, (9.4*cos(a), 9.4*sin(a), s*1.0), g, (1, 1, .5), 2) for a in np.linspace(0, 2*pi, 24, endpoint=False)]
    return P
def eine_muenze(): return vereint(fantasiemuenze(), 'muenze')
def s9(t):          # a coin rolls up and falls over; the cart hops; the coin grows into a tower of a hundred
    import bpy; B = parkplatz(x_linien=(-1.1,), hinten=7.); B.location = (0, 0, 0); C = einkaufswagen(); G = C['G']; w = t.wort('Wagen'); hu = t.wort('hundert'); me = t.wort('mehr'); rng = random.Random(3); T0 = A_((.305, -.475, 0)); h = .0023
    def hopp(f): u = (f-w+3)/9; return .045*4*u*(1-u) if 0 < u < 1 else (abs(stoss(f, w+6, .008, 3, 1.6)))
    z0 = G.location.copy(); bahn(G, 'location', lambda f: (z0.x, z0.y, z0.z+hopp(f)), t.N); bahn(G, 'rotation_euler', lambda f: (-.05*sin(pi*max(0, min(1, (f-w+3)/9)))+stoss(f, w+6, .012, 4, 1.3), stoss(f, w+6, .010, 4, 1.7), 0), t.N)
    c0 = eine_muenze(); c0.scale = (.001,)*3; me_ = c0.data; O = [c0]
    for i in range(1, 105): o = bpy.data.objects.new('muenze', me_); bpy.context.scene.collection.objects.link(o); o.scale = (.001,)*3; O.append(o)
    # first coin: rolls in on its edge, wobbles down flat
    def erste(f):
        r = .01175; u = min(1, f/17); d = .30*(1-u)**1.35; k = max(0, f-15); nei = pi/2*(1-st(f, 15, 27)); wo = (k*1.05 if k < 14 else 14*1.05); return d, nei, wo, r
    def lage(f):
        d, nei, wo, r = erste(f); z = r*sin(nei)+h/2*cos(nei); return (T0[0]+d*.75, T0[1]-d*.55, z)
    from mathutils import Matrix, Quaternion
    c0.rotation_mode = 'QUATERNION'
    def dreh_(f): d, nei, wo, r = erste(f); return Matrix.Rotation(.63-pi/2+pi/2+wo*st(f, 15, 20), 3, 'Z') @ Matrix.Rotation(nei, 3, 'X') @ Matrix.Rotation(-d/r-wo*st(f, 15, 20), 3, 'Z')
    q0 = None
    for f in range(0, t.N+2):
        q = dreh_(f).to_quaternion()
        if q0 is not None and q.dot(q0) < 0: q = -q
        q0 = q; c0.rotation_quaternion = q; c0.keyframe_insert('rotation_quaternion', frame=f)
    def sway(f, k): return .010*k*k*(sin((f-hu)*.55)*exp(-max(0, f-hu-6)/14)+.55*sin((f-me)*.5)*(f > me)) if f > hu else 0
    vers = [(rng.gauss(0, .0008), rng.gauss(0, .0008)) for _ in O]
    bahn(c0, 'location', lambda f: lage(f), t.N)
    for i, o in enumerate(O[1:], 1):
        o.rotation_euler = (0, 0, rng.uniform(0, 6)); a, b = vers[i]
        if i < 100: bahn(o, 'location', lambda f, i=i, a=a, b=b: (T0[0]+a+sway(f, i/100), T0[1]+b+.4*sway(f+3, i/100), h/2+i*h*(1.04*st(f, hu-1, hu+8)-.04*st(f, hu+8, hu+13)) if f >= hu-1 else -.02), t.N)
        else:
            f1 = me+(i-100)*2.2
            bahn(o, 'location', lambda f, i=i, a=a, b=b, f1=f1: (T0[0]+3*a+sway(f, i/100), T0[1]+3*b+.4*sway(f+3, i/100), h/2+i*h+.16*max(0, 1-((f-f1+5)/5)**2) if f >= f1-5 else -.03), t.N)
    c = kamera([(1, (.62, -.93, .085), (.258, -.43, .040)), (w, (.58, -.93, .100), (.255, -.43, .042)), (hu, (.57, -.95, .115), (.258, -.43, .050)), (hu+12, (.57, -1.14, .170), (.250, -.43, .072)), (t.N, (.50, -1.14, .210), (.250, -.43, .072))], 58, fstop=8, scharf=tuple(T0+A_((0, 0, .03)))); ruck(c, lambda f: (0, 0, stoss(f, w+6, .006, 3, 2.2)), t.N)
def schlosskasten():
    """coin lock on the handle, 1 unit = 1 cm, cut open at y = 0. returns dict"""
    k = mat('schlossgrau', '#5c656f', .4); ks = mat('schlossschnitt', '#aeb8c2', .55, relief=.06, korn=20); H = [platte([rund([(-4.6, 1.38), (-3.4, 1.38), (1.75, 1.38), (1.75, 2.35), (2.55, 2.35), (2.55, .98), (4.6, .98), (4.6, 2.85), (-4.6, 2.85)], .10, 4)], 0, 1.35, k, .05, ks), platte([rund([(-6.9, -.95), (-6.7, -.95), (-6.55, -1.19), (4.6, -1.19), (4.6, -2.7), (-4.8, -2.7), (-6.9, -1.75)], .10, 4)], 0, 1.35, k, .05, ks), platte([rund([(1.4, -1.22), (4.6, -1.22), (4.6, -.75), (1.4, -.75)], .06, 4)], .02, 1.33, k, .04, ks), platte([rechteck(-4.6, 4.6, -2.7, 2.85, .35)], 1.34, 1.62, k, .05)]
    H.append(platte([rechteck(-4.45, 4.45, 3.0, 3.35, .15)], .1, 1.5, mat('schlossgelb', '#ffc21c', .35, lack=.4), .05)); H += [zyl(.17, .12, (x, -.04, z), 'stahl', 'y', .03, 24) for x in (-4.1, 4.1) for z in (-2.2, 2.35)]
    ro = mat('schieber', '#e4322b', .32, lack=.35); a = 1.175; auss = [(-3.10+a*(1-cos(q))*-1+a*.0, 0) for q in (0,)]
    bogen = [(-4.33+1.20*cos(q), 1.20*sin(q)) for q in np.linspace(-1.28, 1.35, 21)]
    S = [platte([bogen[:]+[(-3.9, 1.32), (.75, 1.32), (1.05, 1.06), (1.05, 1.02), (.2, 1.02), (.2, -.62), (-.05, -1.16), (-3.9, -1.16)]], .10, 1.05, ro, .04, mat('schieberschnitt', '#ff6a5e', .5))]; SG = gruppe(S, name='schieber')
    st__ = 'stahl'; P = [dreh([(0, .62), (.10, .62), (.30, .95), (.34, 1.0), (.34, 1.62), (.20, 1.66), (.20, 1.95), (0, 1.95)], st__, 48)]; PI_ = gruppe(P, name='stift'); PI_.location = (2.15, .50, 0); fs = feder((0, 0, 0), (0, 0, -1), .25, .035, 4.5, 'dunkelstahl'); fs.location = (2.15, .50, 2.42)
    # key: flat steel tongue with a notch, plastic grip, chain
    sl = platte([rund([(1.25, -.62), (4.95, -.62), (4.95, .66), (2.52, .66), (2.40, .42), (1.90, .42), (1.78, .66), (1.25, .66), (1.12, .3), (1.12, -.3)], .06, 4)], .32, .62, st__, .03); gr = platte([rechteck(4.75, 7.0, -1.15, 1.15, .5), kreis(.42, 6.25, 0, 32)], .12, .82, 'plastik_blau', .08); K = [sl, gr]
    ket = A_((6.30, .47, 0))
    for i in range(9):
        q = [(.62*cos(a)*1.0+(.42 if cos(a) > 0 else -.42), .40*sin(a)) for a in np.linspace(0, 2*pi, 40, endpoint=False)]; o = schlauch([(u, v, 0) if i % 2 else (u, 0, v) for u, v in q[::2]], .13, 'stahl', zyklisch=True, n=10); a = [.0, .45, .95, 1.35][min(i, 3)]; ket = ket+A_((.725*cos(a), 0, -.725*sin(a))); o.location = tuple(ket); ket = ket+A_((.725*cos(a), 0, -.725*sin(a))); o.rotation_euler = (0, a, 0); K.append(o)
    KG = gruppe(K, name='schluessel'); fk = feder((0, 0, 0), (1, 0, 0), .36, .05, 4.5, 'dunkelstahl'); fk.location = (.2, .47, 0)
    zyl(.85, 40, (0, 2.45, .1), mat('griffblau', '#1769e0', .32, lack=.4), 'x', .02); box((2.4, 1.0, 1.6), (0, 1.75, .1), k, .12)
    return dict(schieber=SG, stift=PI_, stiftfeder=fs, schluessel=KG, stoss=fk)
def s10(t):         # coin pushes the slider, the pin lifts, key and chain jump out
    import bpy, props_hand; studio(s=6.5, mitte=(0, 0, 0)); S = schlosskasten(); mu = t.wort('Münze')+1; hi = t.wort('hineingesteckt')+3; m = eine_muenze(); m.scale = (.1,)*3; m.rotation_euler = (pi/2, 0, 0); m.location = (0, 0, 0); vor = set(bpy.data.objects)
    props_hand.hand({2: (-.0150, -.001, -.0005)}, (-.165, .004, -.022), (1, -.03, .10), (.10, 1, -.10), side='R', curl={1: (10, 20, 30, 25), 3: (0, 62, 80, 50), 4: (0, 68, 84, 52), 5: (0, 72, 84, 52)}, who='mann', sleeve='#2f6f78', wander=True, skin_kw=dict(res=2048)); neu = [o for o in bpy.data.objects if o not in vor and o.parent is None and o.type in ('MESH', 'ARMATURE', 'CURVES', 'CURVE')]
    H = gruppe(neu, name='hand'); H.scale = (100,)*3
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); V = []      # fingertip on the rim of the coin, measured on the real skin
    for o in [o for o in bpy.data.objects if o not in vor]:
        if o.type == 'MESH': q = o.evaluated_get(dg); V += [tuple(q.matrix_world @ v.co) for v in q.data.vertices]
    V = np.array(V); K = V[(abs(V[:, 1]) < .13) & (abs(V[:, 2]) < 1.1)]; dx = float(np.min(-np.sqrt(1.175**2-K[:, 2]**2)-K[:, 0]))+.03; H.location.x = dx; print('Finger an Muenze: verschoben cm', round(dx, 2), 'Spitze', V[V[:, 0].argmax()].round(2))
    A = gruppe([H, m], name='haelt'); x = lambda f: lin([(0, 0)], f)
    X = lambda f: -7.6+3.27*st(f, -6, mu-2)+(0 if f < mu else 1.20*st(f, mu, hi)); bahn(A, 'location', lambda f: (X(f), .55, max(0, -.93+sqrt(max(0, 1.175**2-max(0, abs(X(f)+6.8)-.12)**2)))), t.N); d = lambda f: max(0, X(f)+4.305)
    bahn(S['schieber'], 'location', lambda f: (d(f), 0, 0), t.N); hub = lambda f: .60*st(d(f), .72, 1.13); bahn(S['stift'], 'location', lambda f: (2.15, .50, hub(f)), t.N); bahn(S['stiftfeder'], 'scale', lambda f: (1, 1, .74-hub(f)), t.N)
    def raus(f): u = max(0, f-hi+1); return min(2.6, .8*u)-stoss(f, hi+3, .4, 4, 1.0) if u else 0
    bahn(S['schluessel'], 'location', lambda f: (raus(f), 0, 0), t.N); bahn(S['schluessel'], 'rotation_euler', lambda f: (stoss(f, hi, .10, 5, 1.2), stoss(f, hi+2, .05, 5, 1.3), 0), t.N); bahn(S['stoss'], 'location', lambda f: (.2+d(f), .47, 0), t.N); bahn(S['stoss'], 'scale', lambda f: (max(.12, min(1.9, 1.12+raus(f)-.2-d(f))) if f >= hi-1 else max(.12, .92-d(f)*.62), 1, 1), t.N)
    c = kamera([(1, (-11.5, -30, 9.0), (-6.8, 0, .3)), (mu, (-8, -30, 8.0), (-4.6, 0, .3)), (hi, (-1, -32, 7.0), (-.4, 0, .2)), (t.N, (8.5, -35, 6.5), (5.6, 0, -.8))], 62); ruck(c, lambda f: (0, 0, stoss(f, hi, .12, 3, 2.2)), t.N)
# grip fitted to the real skin of the hand: fingers wrap round the handle (radius 16.5 mm), thumb below, skin at most 2 mm pressed in
GRIFF = lambda dz=0., dy=0.: dict(space='table', at=(.148, -.3412+dy, .0181+dz), dir=(-.06, -.997, .0777), palm=(-.05, -.0777, -.997), pole=(.75, .55, -.8), curl=(32.3, 38.3, 32.7, 17.), joints=(1., 1.305, 1.348), spread=0, thumb=(-19.9, 31.4, 34.5), thumb_in=9.9)
def griffweg(g0, a, dy=0.): y, z = .50-g0.y, 1.018-g0.z; return dy+y*cos(a)-z*sin(a)-y, y*sin(a)+z*cos(a)-z      # how far the handle moves when the cart tilts by a round g0
OFFEN = lambda dz=0., dy=0.: {**GRIFF(dz, dy), 'curl': (8, 10, 12, 12), 'thumb': (-16, -8, 4), 'thumb_in': -10}      # hand opened, still at the handle or lifted off it
JY = .50+.40                                                            # Jonas stands behind the handle
def schieber(t, seed=2, detail='mid'):
    import motion as Mo; from actors import eyes; h = mensch('jonas', 'drinnen', loc=(0, JY), detail=detail)
    r0 = h.garments['top'].rest0; g = h.parts['top'].vertex_groups.get('shown'); hals = h.body_info.J['neck01'][2]                            # shirt under the jacket shoulders would poke out with both arms forward
    if g: g.remove([int(i) for i in np.nonzero((abs(r0[:, 0]) > .14) & (r0[:, 2] > hals-.12))[0]])
    else: print('Hemd ohne Maske')
    Mo.idle(h, 0, t.N, seed=seed); Mo.set_pose(h, 'haende_tisch', 0, table=1.018, arms=GRIFF()); return h, Mo, eyes(h)
def s2(t):          # he shakes the handle, nothing moves; then he looks at us
    parkplatz(x_linien=(-1.7,), hinten=7.); C = einkaufswagen(); E = einkauf(); h, Mo, e = schieber(t); be = t.wort('bewacht'); ni = t.wort('nicht'); inn = gruppe(list(E.values())); G = C['G']; inn.parent = G; inn.matrix_parent_inverse = G.matrix_world.inverted()
    Mo.emotion(h, 'wuetend', 0, .9); Mo.look(h, (.0, .1, .75), 0); Mo.emotion(h, 'besorgt', ni+4); Mo.emotion(h, 'geschockt', be-3, 1.25); Mo.look(h, (e[0]+.06, -3, e[2]-.08), be-7, head=.75, blend=7); Mo.set_pose(h, 'haende_tisch', be-4, 8, table=1.018, arms=GRIFF(), clav=(0, 14, 0)); gesichtslicht(e, 1.0)
    sch = lambda f: sin(f*1.55)*(1-st(f, ni+2, ni+12))*.020; g0 = G.location.copy(); r0 = h.rig.location.copy(); bahn(G, 'location', lambda f: (g0.x, g0.y+sch(f)*.25, g0.z), t.N); bahn(G, 'rotation_euler', lambda f: (sch(f)*.75, 0, sch(f+1)*.06), t.N); gw = lambda f: griffweg(g0, sch(f)*.75, sch(f)*.25); bahn(h.rig, 'location', lambda f: (r0.x, r0.y+gw(f)[0], r0.z+gw(f)[1]), t.N)
    kamera([(1, (.42, -1.05, 1.62), (.02, .7, 1.27)), (ni, (.34, -.90, 1.62), (.02, .7, 1.30)), (t.N, (.07, -.08, e[2]+.02), (.0, e[1], e[2]-.09))], 56, fstop=3.5, scharf=tuple(e))
def s11(t):         # looks at the coin in the lock, points at the line, pushes again: back to the first picture
    eu = t.wort('Euro'); hi = t.wort('hierhin'); B = parkplatz(bord=-.46); C = einkaufswagen(); E = einkauf(); h, Mo, e = schieber(t, 5); G = C['G']; inn = gruppe(list(E.values())); inn.parent = G; inn.matrix_parent_inverse = G.matrix_world.inverted()
    sr = [box((30, .030, .010), (0, VA[1], .0005), ROT_M(), .001)]; sr[0].parent = B
    los = t.N-12; sto = lambda f: .045*sin(pi*max(0, min(1, (f-los)/7)))+stoss(f, los+7, .02, 3, 1.5); bahn(G, 'rotation_euler', lambda f: (sto(f), 0, 0), t.N); g0 = G.location.copy()
    Mo.emotion(h, 'besorgt', 0); Mo.look(h, (0, .50, 1.06), 0); Mo.emotion(h, 'genervt', t.wort('er'), 1.4); ZEIG = dict(space='sh', at=(.02, -.38, -.30), dir=(-.05, -.80, -.62), palm=(-.55, .0, -.84), pole=(.55, .35, -1), curl=(4, 68, 74, 76), thumb=(18, 26, 30), thumb_in=30, joints=(.95, 1.25, .8), spread=0)
    Mo.look(h, (.15, -.6, 0), t.wort('gehört')+2, head=.7, blend=8); ge = t.wort('gehört'); print('ge', ge, 'hi', hi); Mo.set_pose(h, 'haende_tisch', ge-2, 3, table=1.018, arm_L=GRIFF(), arm_R=OFFEN(.012)); Mo.set_pose(h, 'haende_tisch', ge+1, 3, table=1.018, arm_L=GRIFF(), arm_R=OFFEN(.07, .03)); Mo.set_pose(h, 'haende_tisch', ge+4, 7, table=1.018, arm_L=GRIFF(), arm_R=ZEIG); Mo.set_pose(h, 'haende_tisch', hi-2, 6, table=1.018, arm_L=GRIFF(), arm_R=OFFEN(.05, .02)); Mo.set_pose(h, 'haende_tisch', hi+4, 5, table=1.018, arms=GRIFF())
    r0 = h.rig.location.copy(); gw = lambda f: griffweg(g0, sto(f)); bahn(h.rig, 'location', lambda f: (r0.x, r0.y+gw(f)[0], r0.z+gw(f)[1]), t.N)      # the hands stay on the handle while the cart jolts
    Mo.emotion(h, 'wuetend', hi, 1.1); gesichtslicht(e, 1.)
    o = orange((.31, -.52, .039), w=2.); bahn(o, 'location', lambda f: (.33-.0030*max(0, f-30), -.40-.0065*max(0, f-30), .039), t.N); bahn(o, 'rotation_euler', lambda f: (.17*max(0, f-30), .3, 0), t.N)
    kamera([(1, (.62, -1.05, 1.50), (.02, .55, 1.15)), (eu+6, (.55, -.80, 1.52), (.02, .60, 1.18)), (t.wort('nur'), (.60, -1.10, 1.34), (.02, .45, 1.05)), (hi+1, (.66, -1.10, .34), (.13, -.39, .07)), (los-1, (.77, -1.36, .40), (.060, -.17, .425)), (t.N, KAM1[0], (.055, -.16, .435))], 40, fstop=5.6)
    import bpy; c = bpy.context.scene.camera; key(c.data, 'lens', [(1, 44), (eu+6, 46), (t.wort('nur'), 36), (hi+1, 40), (los-1, 29), (t.N, L1)])
