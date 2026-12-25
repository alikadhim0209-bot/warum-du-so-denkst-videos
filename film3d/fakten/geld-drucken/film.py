"""Geld drucken. Metres. Machine: front = -y, origin bottom centre, nip of the rollers at (y NIPY, z NIPZ). Notes, loaves, shop, oven, barrow: all invented designs, no text, no numbers."""
from kern import *
import kern, math, random, os
import numpy as np
import bpy
from mathutils import Vector, Matrix, Euler, noise
UNSCHAERFE = .25
PI = math.pi; TMP = kern.W+'/geld-drucken'; os.makedirs(TMP, exist_ok=True)
NW, NH = .16, .086                      # note in the shop; at the machine SK times larger
SK = 1.28; NIPY, NIPZ = -.105, .215
# ================================================================= helpers
def st(f, a, b): x = min(1, max(0, (f-a)/max(1e-6, b-a))); return x*x*(3-2*x)
def lin(f, a, b): return min(1, max(0, (f-a)/max(1e-6, b-a)))
def feder(f, a, d=5., w=.75): return 0. if f < a else 1-math.exp(-(f-a)/d)*math.cos((f-a)*w)      # overshooting step
def stoss(f, a, d=3., w=2.2): return 0. if f < a else math.exp(-(f-a)/d)*math.cos((f-a)*w)
def fahre(o, fn, f0, f1, was=('location', 'rotation_euler', 'scale')):
    """bakes fn(frame) -> (location, euler, scale) for every frame, linear"""
    F = list(range(int(f0), int(f1)+1)); V = [fn(f) for f in F]
    for k, w in enumerate(was):
        A = np.array([[*(q[k] if hasattr(q[k], '__len__') else (q[k],)*3)] for q in V], 'f8'); setattr(o, w, tuple(A[0])); o.keyframe_insert(w, frame=F[0])
        for c in kurven(o):
            if c.data_path == w:
                n = len(F); c.keyframe_points.add(n-1); X = np.empty(2*n, 'f4'); X[::2] = F; X[1::2] = A[:, c.array_index]; c.keyframe_points.foreach_set('co', X); c.keyframe_points.foreach_set('interpolation', [1]*n); c.update()
    return o
def kam(N, fn, lens=50, f0=1, dichte=None):
    """camera baked from fn(frame) -> (position, target[, lens])"""
    for o in bpy.data.objects:
        if o.type in ('MESH', 'CURVE', 'CURVES') and not o.name.startswith(('schein', 'bogen', 'buendel')): o.cycles.use_motion_blur = False      # hair and clothes with blur cost three times the render time
    a = fn(1); c = kamera([(1, a[0], a[1])], lens, hand=0); z = c.constraints[0].target
    for q in (c, z, c.data): q.animation_data_clear()
    hd = lambda f, s: Vector((math.sin(f*.11+s)*.6+math.sin(f*.23+s*2)*.3, 0, math.cos(f*.13+s*1.7)*.6)); d = (Vector(a[0])-Vector(a[1])).length
    fahre(c, lambda f: (Vector(fn(f)[0])+hd(f, 1)*d*.004,), f0, N, ('location',)); fahre(z, lambda f: (Vector(fn(f)[1])+hd(f, 4)*d*.002,), f0, N, ('location',)); return c
def mix(a, b, u): return Vector(a).lerp(Vector(b), u)
def fest(o, m=None):
    q = mesh(o)
    if m is not None: q.data.materials.clear(); q.data.materials.append(m)
    return q
def glatt(o, w=35): e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(w); return o
def prisma(P, a0, a1, m=None, r=0., achse='x', name='prisma', seg=3):
    """closed outline extruded along x (outline = (y, z)), y (outline = (x, z)) or z (outline = (x, y))"""
    n = len(P); at = dict(x=lambda p, a: (a, p[0], p[1]), y=lambda p, a: (p[0], a, p[1]), z=lambda p, a: (p[0], p[1], a))[achse]; V = [at(p, a0) for p in P]+[at(p, a1) for p in P]
    o = kern._mesh(name, V, [list(range(n)), list(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)], m); import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    if r: fase(o, r, seg)
    elif r == 0: glatt(o)
    return o
def rund(P, r, n=7):                     # outline with rounded corners; r number or list
    Q = []; k = len(P); R_ = r if hasattr(r, '__len__') else [r]*k
    for i in range(k):
        a, b, c = (np.array(P[j], float) for j in ((i-1) % k, i, (i+1) % k)); u, v = a-b, c-b; lu, lv = np.linalg.norm(u), np.linalg.norm(v); u /= lu; v /= lv; w = math.acos(np.clip(u @ v, -1, 1)); d = min(R_[i]/math.tan(w/2), lu*.48, lv*.48)
        for t in np.linspace(0, 1, n): p, q = b+u*d, b+v*d; Q.append(tuple((1-t)**2*p+2*t*(1-t)*b+t*t*q))
    return Q
# ================================================================= materials
def bildmat(name, pfad, rau=.6, lack=0., weiss=None):
    if name in kern._M: return kern._M[name]
    m = mat(name, '#ffffff', rau, lack=lack); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); i = nt.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(pfad, check_existing=True); uv = nt.nodes.new('ShaderNodeUVMap'); nt.links.new(uv.outputs[0], i.inputs[0]); src = i.outputs[0]
    if weiss is not None:               # blank paper until it has passed the nip (object = empty at the nip, printed where its local y < 0)
        tc = nt.nodes.new('ShaderNodeTexCoord'); tc.object = weiss; s = nt.nodes.new('ShaderNodeSeparateXYZ'); g = nt.nodes.new('ShaderNodeMath'); g.operation = 'LESS_THAN'; g.inputs[1].default_value = 0; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (.93, .92, .88, 1)
        nt.links.new(tc.outputs['Object'], s.inputs[0]); nt.links.new(s.outputs['Y'], g.inputs[0]); nt.links.new(g.outputs[0], mx.inputs[0]); nt.links.new(src, mx.inputs[7]); src = mx.outputs[2]
    nt.links.new(src, p.inputs['Base Color']); return m
def scheinbild(braun=False):
    """invented design: waves, one big rosette, a small loaf-like oval, plain border. No number, no word, no star."""
    p = f"{TMP}/schein_{'braun' if braun else 'gruen'}5.png"
    if os.path.exists(p): return p
    import cv2; w, h = 1024, 550; X, Y = np.meshgrid(np.arange(w), np.arange(h)); hell, mitte, dunkel, tief = [np.array(c, float) for c in (((206, 176, 126), (166, 122, 72), (104, 66, 32), (66, 40, 20)) if braun else ((140, 214, 122), (58, 172, 74), (8, 104, 44), (4, 66, 32)))]
    im = hell[None, None]*np.ones((h, w, 1)); g = (X/w)[..., None]; im = im*(1-.55*(1-g))+mitte*(.55*(1-g))
    for k in range(9): v = np.sin(X*.0125*(1+k*.05)+k*.5)*34*np.sin(X/w*PI)+k*58+36; d = np.abs(Y-v); im = im+(mitte*.9-im)*(np.clip(1.9-d, 0, 1)*.75)[..., None]; v2 = np.sin(X*.0125*(1+k*.05)+k*.5+1.1)*34+k*58+36; im = im+(mitte*.8-im)*(np.clip(1.6-np.abs(Y-v2), 0, 1)*.6)[..., None]
    def rosette(cx, cy, R, n, im):
        r = np.hypot(X-cx, Y-cy); th = np.arctan2(Y-cy, X-cx); im = im+(hell*1.04-im)*(np.clip((R*1.02-r)/3, 0, 1)*.9)[..., None]
        for q in np.linspace(.26, .94, 8):
            for ph in (0, PI/n): d = np.abs(r-R*(q+.085*np.sin(n*th+ph*n+q*6))); im = im+(dunkel-im)*np.clip(2.6-d, 0, 1)[..., None]
        im = im+(dunkel-im)*np.clip((R*.2-r)/2, 0, 1)[..., None]; im = im+(hell-im)*np.clip((R*.10-r)/2, 0, 1)[..., None]; return im+(dunkel-im)*np.clip(6-np.abs(r-R*1.03), 0, 1)[..., None]
    im = rosette(w*.5, h*.5, 178, 12, im); im = rosette(w*.145, h*.5, 74, 8, im); im = rosette(w*.855, h*.5, 74, 8, im)
    e = np.minimum(np.minimum(X, w-1-X), np.minimum(Y, h-1-Y)); im = np.where((e < 24)[..., None], hell*1.05, im); im = np.where(((e >= 24) & (e < 46))[..., None], dunkel, im); im = np.where(((e >= 52) & (e < 57))[..., None], tief, im)
    zahn = ((X//16+Y//16) % 2 == 0) & (e >= 28) & (e < 42); im = np.where(zahn[..., None], mitte, im); cv2.imwrite(p, np.clip(im, 0, 255)[..., ::-1].astype('u1')); return p
def notenmat(braun=False, weiss=None): return bildmat('note'+str(braun)+str(weiss is not None), scheinbild(braun), .55, 0, weiss)
def GM(n):
    D = dict(rot=dict(farbe='#d90b14', rau=.24, lack=1.), rot_innen=dict(farbe='#7d1014', rau=.5), chrom=dict(farbe='#e9edf2', rau=.12, metall=1.), dunkel=dict(farbe='#23262c', rau=.6), walze=dict(farbe='#c6ccd3', rau=.2, metall=1.), farbe_gruen=dict(farbe='#12a84a', rau=.12, lack=1.), lampe=dict(farbe='#fff0c0', rau=.2, leucht=1.5, lack=1.), creme=dict(farbe='#fff1d6', rau=.4, lack=.3),
     eisen=dict(farbe='#4c3a2c', rau=.42, metall=.55, relief=.25, korn=55, fleck=.4, fleck_farbe='#6b4a30'), eisen_innen=dict(farbe='#2a2019', rau=.6), altmessing=dict(farbe='#b88a42', rau=.3, metall=1.), farbe_braun=dict(farbe='#6a431f', rau=.2, lack=.8), lampe_alt=dict(farbe='#e0b060', rau=.3, leucht=.35),
     wand=dict(farbe='#bfe4f6', rau=.8), latte=dict(farbe='#a9d7ee', rau=.7), brett=dict(farbe='#e2b073', rau=.5, relief=.12, korn=14, fleck=.35, fleck_farbe='#c98f52'), theke=dict(farbe='#c98848', rau=.42, lack=.25, relief=.15, korn=9, fleck=.45, fleck_farbe='#a5662f'), klammer=dict(farbe='#f0cf9a', rau=.6, relief=.15, korn=60), weiss=dict(farbe='#f7f5ee', rau=.5), dach=dict(farbe='#e8604c', rau=.6),
     ziegel=dict(farbe='#c9694a', rau=.8, relief=.5, korn=38, fleck=.5, fleck_farbe='#a84c34'), ziegel2=dict(farbe='#dd8a64', rau=.8, relief=.5, korn=38, fleck=.4), moertel=dict(farbe='#e6dccb', rau=.9, relief=.4, korn=60), glut=dict(farbe='#ff6a14', leucht=4.), band=dict(farbe='#fff6e0', rau=.7), kohle=dict(farbe='#2a1c16', rau=.95, relief=.6, korn=45), gummi_=dict(farbe='#2b2c30', rau=.6), teller=dict(farbe='#fbfcfd', rau=.12, lack=1.), knauf=dict(farbe='#1c1d21', rau=.15, lack=1.), zeiger=dict(farbe='#e3141b', rau=.4))
    return mat('g_'+n, **D[n])
# ================================================================= notes
_V = {}
def notenmesh(var=0, braun=False, weiss=None, wehen=1., f1=120):
    """bent note, long side = x, printed on both sides; two shape keys swing against each other: all instances of one variant flutter together"""
    k = (var, braun, weiss is not None, wehen)
    if k in _V and _V[k][0] is bpy.context.scene and _V[k][1].name in bpy.data.objects: return _V[k][1].data
    rng = random.Random(var*7+1); nx, ny = 15, 8; co = [((i/(nx-1)-.5)*NW, (j/(ny-1)-.5)*NH) for j in range(ny) for i in range(nx)]; F = [(j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]
    a, p, s = rng.uniform(.6, 1.), rng.uniform(0, 6), rng.uniform(-.5, .5); form = lambda x, y, ph: wehen*(.013*a*math.sin(x/NW*4.2+ph+p)+.006*math.sin(y/NH*3+ph*1.3+x/NW*2)+s*.05*(x*y)/NW)
    o = kern._mesh(f'note{var}', [(x, y, 0) for x, y in co], F, notenmat(braun, weiss)); uv = o.data.uv_layers.new(name='UVMap').data
    for l in o.data.loops: x, y = co[l.vertex_index]; uv[l.index].uv = (x/NW+.5, y/NH+.5)
    if wehen:
        o.shape_key_add(name='Basis')
        for n, ph in (('a', 0.), ('b', 1.9)):
            q = o.shape_key_add(name=n)
            for v, (x, y) in zip(q.data, co): v.co = (x, y, form(x, y, ph))
        for f in range(-2, f1+3, 2):
            for n, ph in (('a', 0), ('b', PI/2)): q = o.data.shape_keys.key_blocks[n]; q.value = .5+.5*math.sin(f*.55+ph+var*1.7); q.keyframe_insert('value', frame=f)
    o.hide_render = True; o.location = (0, 0, -50); _V[k] = (bpy.context.scene, o); return o.data
def note(var=0, braun=False, weiss=None, wehen=1., sk=1.): o = bpy.data.objects.new('schein', notenmesh(var % 5, braun, weiss, wehen)); bpy.context.scene.collection.objects.link(o); o.scale = (sk,)*3; return o
def buendel(braun=True, h=.034, kohle=False, loc=(0, 0, 0), sk=1.):
    """bundle of notes with a plain paper band; origin at the bottom centre"""
    n = 9; obs = []; rng = random.Random(int(h*1e4)+7)
    if 'bnd' not in _V or _V['bnd'][0] is not bpy.context.scene: _V['bnd'] = (bpy.context.scene, {})
    key_ = (braun, kohle)
    if key_ not in _V['bnd'][1]:
        rand = mat('brand'+str(key_), '#c4a878' if braun else '#dcebcf', .8, relief=0) if not kohle else GM('kohle'); parts = []
        for i in range(n): z = h*(i+.5)/n; q = box((NW-.002, NH-.002, h/n*.93), (rng.uniform(-.0014, .0014), rng.uniform(-.0014, .0014), z), rand, r=.0008); parts.append(q)
        d = note(0, braun, wehen=0); d.location = (0, 0, h+.0006); parts.append(d); d2 = note(0, braun, wehen=0); d2.location = (0, 0, h+.0012); d2.rotation_euler = (0, 0, .015); parts.append(d2)
        b = box((.030, NH+.005, h+.006), (0, 0, h/2+.0005), GM('band'), r=.0022); parts.append(b); parts = [mesh(q) for q in parts]
        bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in parts]; bpy.context.view_layer.objects.active = parts[-3]; bpy.ops.object.join(); o = bpy.context.object; o.data.transform(o.matrix_world); o.matrix_world = Matrix(); me = o.data; bpy.data.objects.remove(o); _V['bnd'][1][key_] = me
    o = bpy.data.objects.new('buendel', _V['bnd'][1][key_]); bpy.context.scene.collection.objects.link(o); o.location = loc; o.scale = (sk,)*3; return o
# ================================================================= printing machine
KOERPER = rund([(-.225, .03), (-.225, .43), (-.10, .475), (.17, .475), (.225, .40), (.225, .03)], [.03, .10, .10, .09, .09, .03], 9)
def innenform(d=.012): c = np.mean(KOERPER, 0); return [((y-0)*(1-d/.225), .25+(z-.25)*(1-d/.22)) for y, z in KOERPER]
def mund(k=1., n=64):
    P = []
    for q in np.linspace(0, 2*PI, n, endpoint=False):
        c, s = math.cos(q), math.sin(q); x = .188*k*math.copysign(abs(c)**.80, c); P.append((x, NIPZ-.006+(.056+.188*(k-1))*math.copysign(abs(s)**.85, s)+.024*(x/.188)**2))
    return P
def walze(r, L, m, x=0., bild=None, rillen=0, name='walze'):
    """roller along x: jacket with uv (print pattern) or knurling, recessed end faces with spokes and axle: the turning is visible from every side. Origin on the axis"""
    n = 72; V = []; F = []; xs = np.linspace(-L/2, L/2, 25)
    for i, a in enumerate(xs):
        for q in range(n): w = 2*PI*q/n; rr = r-(.0016 if i in (0, 24) else 0)-(.0022*max(0, math.sin(rillen*w+i*.9))**6 if rillen and 0 < i < 24 else 0); V.append((a, rr*math.cos(w), rr*math.sin(w)))
    F = [(i*n+q, i*n+(q+1) % n, (i+1)*n+(q+1) % n, (i+1)*n+q) for i in range(24) for q in range(n)]; o = kern._mesh(name, V, F, m)
    if bild:
        uv = o.data.uv_layers.new(name='UVMap').data
        for f in o.data.polygons:
            q0 = f.index % n
            for l in f.loop_indices: v = o.data.loops[l].vertex_index; q = v % n; q = n if q == 0 and q0 == n-1 else q; uv[l].uv = ((v//n)/24*L/(NW*SK)+.5-.5*L/(NW*SK), q/n*2)
    T = [o]
    for s in (-1, 1):
        x0 = s*L/2; T.append(dreh([(r*.80, -.006), (r-.0012, -.006), (r-.0012, .0015), (r*.80, .0015)], GM('chrom') if not bild else GM('walze'), 72, 'reif', (x0, 0, 0), 'x')); T.append(zyl(r*.82, .004, (x0-s*.010, 0, 0), GM('dunkel'), 'x', n=48)); T.append(zyl(r*.30, .020, (x0-s*.002, 0, 0), GM('chrom'), 'x', n=32)); T.append(zyl(r*.16, .05, (x0+s*.004, 0, 0), GM('walze'), 'x', n=24))
        for k in range(5): w = 2*PI*k/5; b = box((.006, r*.62, r*.16), (x0-s*.005, math.cos(w)*r*.52, math.sin(w)*r*.52), GM('chrom'), r=.001); b.rotation_euler = (w, 0, 0); T.append(b)
    return gruppe(T, (0, 0, 0), name)
class Maschine:
    """parts are children of s.g. auf=True: near side (x < -.10) cut away, rollers stand proud of the cut"""
    def __init__(s, alt=False, auf=False, hebel=True):
        L, I, C, FB = (GM('eisen'), GM('eisen_innen'), GM('altmessing'), GM('farbe_braun')) if alt else (GM('rot'), GM('rot_innen'), GM('chrom'), GM('farbe_gruen')); T = []; s.alt = alt
        a = fest(prisma(KOERPER, -.30, .30, L, .032, seg=5)); b = prisma(innenform(), -.288, .288, I, None); mu = prisma(mund(), -.40, -.05, I, None, achse='y'); bohren(a, b, mu)
        k = fest(a); T.append(k); s.koerper = k; [bpy.data.objects.remove(q) for q in (b, mu)]
        if auf:                           # plane cut with a real cap (bisect: the boolean solver fails here now and then)
            import bmesh; k.data.materials.append(mat('schnittrot', '#ff6a60', .4) if not alt else GM('altmessing')); bm_ = bmesh.new(); bm_.from_mesh(k.data); bmesh.ops.remove_doubles(bm_, verts=bm_.verts, dist=1e-5); q = bmesh.ops.bisect_plane(bm_, geom=bm_.verts[:]+bm_.edges[:]+bm_.faces[:], plane_co=(-.10, 0, 0), plane_no=(-1, 0, 0), clear_outer=True)
            e = [x for x in q['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]; q = bmesh.ops.triangle_fill(bm_, use_beauty=True, edges=e, normal=(-1, 0, 0))
            for x in q['geom']:
                if isinstance(x, bmesh.types.BMFace): x.material_index = len(k.data.materials)-1; x.smooth = False
            bm_.to_mesh(k.data); bm_.free()
        glatt(k, 32)
        cut = lambda x: auf and x < -.10
        if not auf:
            T.append(schlauch([(x, -.229, z) for x, z in mund(1.035, 40)], .0135, C, zyklisch=True, n=14)); T.append(schlauch([(x, -.222, z) for x, z in mund(.965, 40)], .0065, GM('gummi_'), zyklisch=True))
            for x in (-.262, .262):
                for z in (.075, .40): T.append(kugel(.0095, (x, -.2255, z), C, (1, .45, 1), 3))
        for x in (-.235, .235):
            if not cut(x):
                for y in (-.17, .17): T.append(dreh([(0, 0), (.030, 0), (.033, .006), (.027, .034), (0, .034)], GM('gummi_'), 40, 'fuss', (x, y, 0)))
        if not auf: T.append(prisma(rund([(-.2275, .098), (-.2275, .106), (.2275, .106), (.2275, .098)], .001, 2), -.3022, .3022, C, .003)) if False else None
        for sx in (-1, 1):                # louvres on the sides
            if not cut(sx*.3):
                for k_ in range(5): T.append(box((.006, .16, .012), (sx*.301, .06, .13+k_*.030), C if alt else GM('creme'), r=.0028))
        # lamps with lids
        s.lider = []
        for x in (-.135, .135):
            if cut(x): continue
            y, z = -.150, .505; T.append(schlauch([(x, -.10, .455), (x, -.105, .485), (x, y+.03, z)], .019, C)); T.append(dreh([(0, -.055), (.030, -.050), (.052, -.028), (.062, .002), (.062, .010), (.055, .010), (.055, .002), (0, .002)], L, 56, 'gehaeuse', (x, y+.008, z), 'y')) ; T[-1].rotation_euler = (PI/2, 0, 0)
            r = rohr(.0665, .053, .012, (x, y-.004, z), C, 'y', 64); T.append(r); T.append(kugel(.054, (x, y, z), GM('lampe_alt' if alt else 'lampe'), (1, .42, 1), 4))
            e = gruppe([], (x, y+.004, z), 'lid'); R = .0635; H = flaeche(lambda u, v, x=x: (x+R*math.cos(PI*u)*math.sin(PI/2*(.02+.98*v)) if 0 else x+R*math.cos(PI*u), y+.004-R*math.sin(PI*u)*math.cos(PI*v), z+R*math.sin(PI*u)*math.sin(PI*v)*1.), 40, 24, L); sol = H.modifiers.new('d', 'SOLIDIFY'); sol.thickness = .004; H.parent = e; H.matrix_parent_inverse = e.matrix_world.inverted() if 0 else Matrix.Translation((-x, -y-.004, -z)); e['z'] = 1; s.lider.append(e); T.append(e)
        if not auf:                       # gauge = nose
            T.append(rohr(.036, .029, .020, (0, -.229, .345), C, 'y', 64)); T.append(zyl(.030, .010, (0, -.226, .345), GM('weiss'), 'y')); s.nadel = gruppe([box((.0045, .003, .026), (0, -.2335, .356), GM('zeiger'), r=.001), zyl(.005, .006, (0, -.234, .345), GM('dunkel'), 'y', n=24)], (0, -.233, .345), 'nadel'); T.append(s.nadel)
            for k_ in range(9): w = math.radians(-120+30*k_); q = box((.0028, .002, .007), (math.sin(w)*.0235, -.2322, .345+math.cos(w)*.0235), GM('dunkel'), r=0); q.rotation_euler = (0, w, 0); T.append(q)
        # rollers
        x0, x1 = (-.118, .16) if auf else (-.175, .175); LW = x1-x0; xm = (x0+x1)/2; R = .040; s.R = R
        bm = bildmat('walzdruck'+str(alt), scheinbild(alt), .25, .6)
        s.w = [walze(R, LW, bm, bild=True), walze(R, LW, GM('walze'), rillen=20), walze(.034, LW-.006, FB, rillen=0)]
        for w, p in zip(s.w, ((NIPY, NIPZ+R+.0006), (NIPY, NIPZ-R-.0006), (NIPY+.034, NIPZ+R+.0656))): w.location = (xm, *p); T.append(w)
        # ink trough above the ink roller
        yy = NIPY+.034; T.append(prisma([(yy-.05, .425), (yy-.055, .425), (yy-.040, .368), (yy-.014, .358), (yy-.010, .362), (yy-.034, .372)], x0+.006, x1, C, 0)); T.append(prisma([(yy+.05, .425), (yy+.055, .425), (yy+.040, .368), (yy+.014, .358), (yy+.010, .362), (yy+.034, .372)], x0+.006, x1, C, 0)); T.append(prisma(rund([(yy-.047, .412), (yy-.034, .374), (yy-.009, .364), (yy+.009, .364), (yy+.034, .374), (yy+.047, .412)], .006, 4), x0+.004, x1-.004, FB, .003))
        # paper stack on a spring plate, guide sheet to the nip
        rng = random.Random(4); T.append(box((.215, .13, .008), (0, .115, .088), C, r=.002))
        for k_ in range(13): T.append(box((NW*SK, NH*SK, .0078), (rng.uniform(-.0022, .0022), .115+rng.uniform(-.003, .003), .097+.0085*k_), GM('weiss'), r=.0012))
        for y in (.075, .155): T.append(schlauch([(-.07+.010*math.cos(w), y+.010*math.sin(w), .048+w*.036/25) for w in np.linspace(0, 25, 90)], .0018, GM('walze')))
        T.append(box((.22, .10, .003), (0, .005, NIPZ-.0125), C, r=.001)); T.append(box((.22, .075, .003), (0, NIPY-.078, NIPZ-.0125), C, r=.001)) if auf else None
        T.append(box((.012, .36, .34), (.178, 0, .235), GM('dunkel') if alt else mat('g_rahmen', '#5b6573', .4, .5), r=.004))
        s.hebel = None
        if hebel:
            T.append(zyl(.032, .022, (.310, .03, .27), C, 'x')); T.append(zyl(.014, .040, (.320, .03, .27), GM('dunkel'), 'x', n=32)); s.hebel = gruppe([schlauch([(.330, .03, .27), (.332, .03, .42), (.334, .03, .575)], .0085, C), kugel(.027, (.334, .03, .600), GM('knauf'), sub=4)], (.330, .03, .27), 'hebel'); T.append(s.hebel)
        s.g = gruppe([q for q in T if q is not None and q.parent is None], (0, 0, 0), 'maschine')
    def drehen(s, N, fn, f0=1):             # fn(f) = paper travel in metres
        for w, r, d in zip(s.w, (s.R, s.R, .034), (-1, 1, 1)): fahre(w, lambda f: ((d*-fn(f)/r, 0, 0),), f0, N, ('rotation_euler',))      # paper runs towards -y: upper roller positive about x
    def lid(s, N, fn):                      # 0 = open (lid behind the lamp), 1 = closed
        for e in s.lider: fahre(e, lambda f: ((math.radians(100*fn(f)-100), 0, 0),), 1, N, ('rotation_euler',))
def mundlicht(z=0., s=1.):
    from common import area; a = area(Vector((0, -.215, .262+z)), Vector((0, NIPY, NIPZ+z)), .10, 1.6*s, (1, .97, .92), 'mundlicht'); a.visible_camera = False; b = area(Vector((0, -.70, NIPZ+z+.05)), Vector((0, NIPY, NIPZ+z)), .22, 1.0*s, (1, .97, .93), 'mund2'); b.visible_camera = False; return a
def tisch(z=0., y0=-.75, y1=.55, b=1.3): return box((b, y1-y0, .05), (0, (y0+y1)/2, z-.025), GM('theke'), r=.010)
# ================================================================= loaf
_B = {}
def brot(i=0, loc=(0, 0, 0), dr=0., R=.108):
    """round country loaf: bulged crust, cross cut with raised ears and pale crumb, flour. Origin bottom centre"""
    v = i % 4
    if v not in _B or _B[v][0] is not bpy.context.scene:
        nu, nv = 220, 110; th = np.linspace(0, PI, nv)[:, None]; ph = np.linspace(0, 2*PI, nu, endpoint=False)[None]; c, s_ = np.cos(th), np.sin(th); r = np.sign(s_)*np.abs(s_)**.86; z = np.where(c > 0, .098*np.abs(c)**.92, -.026*np.abs(c)**.55); X = r*np.cos(ph)*R; Y = r*np.sin(ph)*R; Z = z*np.ones_like(ph)
        nz = lambda f, k: np.array([noise.noise(Vector((a*f+k, b*f+k*2, c_*f-k))) for a, b, c_ in zip(X.ravel(), Y.ravel(), Z.ravel())]).reshape(X.shape)
        n1, n2, n3 = nz(14, v*9+1), nz(46, v*5+3), nz(150, v+2); q = 1+.06*n1+.012*n2; X, Y, Z = X*q, Y*q, Z*(1+.07*n1)
        a = .35+v*.2; U, W_ = X*math.cos(a)+Y*math.sin(a), -X*math.sin(a)+Y*math.cos(a); U, W_ = U+.006*n1, W_+.006*n1; ob = Z > .02; rr = np.hypot(X, Y)/R; d = np.where(np.abs(W_) < np.abs(U), np.abs(W_), np.abs(U)); laenge = np.clip((.80-rr)/.22, 0, 1); br = .0165*np.sqrt(laenge)*(1+.25*n2); d = d*(1+0); innen = np.clip((br-d)/.0035, 0, 1)*ob; ohr = np.exp(-((d-br-.004)/.0042)**2)*ob*np.clip(laenge*2, 0, 1)
        L = np.sqrt(X**2+Y**2+(Z+.02)**2); h = .0075*ohr-.0055*innen*(1-(d/np.maximum(br, 1e-4)).clip(0, 1)**2*.4)+.0010*n3*(1+innen); X, Y, Z = X*(1+h/L), Y*(1+h/L), Z+(Z+.02)*h/L; Z = np.where(Z < -.02, -.02-(-.02-Z)*.12, Z)+.0225
        C = lambda h_: np.array(rgb(h_)); hoch = np.clip((Z-.015)/.075, 0, 1)[..., None]; kr = C('#d98a3a')*(1-hoch)+C('#9a4d18')*hoch; kr = kr*(1+.35*n1+.18*n2)[..., None]; kr = kr+(C('#6d3210')-kr)*(.75*ohr)[..., None]; kr = kr+(C('#c27a34')-kr)*(np.clip(.25-Z/.05, 0, .25)*2)[..., None]
        kru = C('#f4cf8c')*(1+.25*n2+.2*n3)[..., None]; col = kr+(kru-kr)*innen[..., None]; mehl = np.clip((n2*.6+n1*.5+n3*.35+.10)*2.2, 0, 1)*np.clip((Z-.045)/.03, 0, 1)*(1-innen)*(1-.7*ohr); col = col+(C('#fff6e6')-col)*(mehl*.72)[..., None]; col = np.clip(col, 0, 1)
        V = np.stack([X, Y, Z], -1).reshape(-1, 3); F = [(j*nu+k, (j+1)*nu+k, (j+1)*nu+(k+1) % nu, j*nu+(k+1) % nu) for j in range(nv-1) for k in range(nu)]; o = kern._mesh('brot', V, F, None); me = o.data; at = me.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([col.reshape(-1, 3), np.ones((len(V), 1))], 1).astype('f4').ravel())
        m = mat('brotkruste', '#a05a20', .62, relief=.45, korn=170); nt = m.node_tree; p = next(k for k in nt.nodes if k.type == 'BSDF_PRINCIPLED'); at_ = nt.nodes.new('ShaderNodeAttribute'); at_.attribute_name = 'farbe'; nt.links.new(at_.outputs[0], p.inputs['Base Color']); me.materials.append(m); bpy.data.objects.remove(o); _B[v] = (bpy.context.scene, me)
    o = bpy.data.objects.new('brot', _B[v][1]); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (0, 0, dr); return o
# ================================================================= shop
ZB = (1.89, 1.52, 1.15); REIHEN = (3, 4, 3); PIT = .252; YW = 1.0; YK = .708
PLATZ = [((k-(n-1)/2)*PIT, zb) for zb, n in zip(ZB, REIHEN) for k in range(n)]      # ten places
def steckplatz(i, zwei=False):          # pose of a note that hangs in clip i (first / second note)
    x, z = PLATZ[i]; w = math.sin(i*2.7)
    return ((x+.024, YK-.010, z-.099), (PI/2, .16+.03*w, 0), (1, 1, 1)) if zwei else ((x-.004, YK, z-.064), (PI/2, -.05+.03*w, 0), (1, 1, 1))
def regalwand(breit=2.36, hoch=3.4, boden=True):
    """back wall with panel strips, shelf (3 + 4 + 3 loaves), one wooden clip in front of every loaf. Returns the ten loaves"""
    box((breit, .05, hoch), (0, YW+.025, hoch/2), GM('wand'), r=0)
    for k in range(int(breit/.19)+1): box((.012, .012, hoch), (-breit/2+.10+k*.19, YW-.002, hoch/2), GM('latte'), r=.004)
    for x in (-.545, .545): box((.034, .27, 1.16), (x, YW-.135, 1.55), GM('brett'), r=.006)
    box((1.19, .285, .034), (0, YW-.140, 2.135), GM('brett'), r=.007)
    for z in ZB: box((1.06, .27, .030), (0, YW-.135, z-.015), GM('brett'), r=.006)
    B = []
    for i, (x, z) in enumerate(PLATZ):
        B.append(brot(i*3+i//4, (x, YW-.140, z), i*2.4+.3))
        for s_ in (-1, 1): q = box((.017, .0065, .050), (x, YK-.006+s_*.0052, z-.012), GM('klammer'), r=.0018); q.rotation_euler = (s_*.05, 0, 0)
        schlauch([(x-.0095, YK-.006, z-.014), (x+.0095, YK-.006, z-.014)], .0032, GM('walze'))
    return B
def huepf(B, f0, f1, N, h=.05, extra=None):          # one after the other, like counting
    for i, b in enumerate(B):
        z0 = b.location.copy(); r0 = b.rotation_euler.z; a = f0+(f1-f0)*i/9
        def fn(f, z0=z0, r0=r0, a=a):
            u = lin(f, a, a+7); w = math.sin(PI*u); q = 1+.10*w-.13*(stoss(f, a+7, 2, 1.6) if f >= a+7 else 0); return z0+Vector((0, 0, h*w)), (0, 0, r0+.25*w), ((2-q)**.5, (2-q)**.5, q)
        fahre(b, fn, 1, N)
def flug(a, b, f0, f1, hoch=.12, vor=.16, dreh_=1., seed=0, klatsch=True):
    """note flies from pose a to pose b; lands exactly at f1"""
    rng = random.Random(seed); w = [rng.uniform(-1, 1) for _ in range(6)]
    def fn(f):
        u = lin(f, f0, f1); e = u*u*(3-2*u); p = mix(a[0], b[0], e)+Vector((w[0]*.05, -vor, hoch))*math.sin(PI*u); k = math.sin(PI*u)*dreh_
        r = [x+(y-x)*e+k*c for x, y, c in zip(a[1], b[1], (w[1]*1.4, w[2]*1.8, w[3]*.9))]; s_ = [x+(y-x)*e for x, y in zip(a[2], b[2])]
        if klatsch and f >= f1: r[0] += .22*stoss(f, f1, 3, 1.3)
        return p, r, s_
    return fn
HAND = Vector((.36, .30, 2.02))         # pivot of the fan in the hand (s3, s6, s7)
def rausflug(k, f0, f1, ziel, seed):      # out of the fan: first slides out along its own long side (never through thumb or neighbours), then an arc in front of everything
    a = faecherpose(k, 10); w = math.radians(-(k-4.5)/9*118); aus = Vector((math.sin(w), 0, math.cos(w))); v = flug((a[0]+aus*NW*.62, a[1], a[2]), ziel, f0, f1, .05, .20, 1., seed)
    def fn(f):
        u = lin(f, f0, f1); q = min(1, u/.24)
        if u < .24: return a[0]+aus*NW*.62*q*q+Vector((0, -.004*q, 0)), a[1], a[2]
        return v(f0+(f1-f0)*(u-.24)/.76) if f < f1 else v(f)
    return fn
def faecherpose(k, n, c=HAND, offen=1., kipp=0., spann=118):   # note k of a fan of n around the pivot c, long side pointing outwards
    a = math.radians((-(k-(n-1)/2)/(n-1)*spann)*offen+kipp); r = NW*.40; return (c+Vector((math.sin(a)*r, -.0016*k, math.cos(a)*r)), (PI/2, a-PI/2, 0), (1, 1, 1))
def hand_faecher(c=HAND):               # man's hand from the lower right holds the fan at its pivot; returns group with origin at c
    import props_hand as ph; vor = set(bpy.data.objects)
    ph.hand({1: tuple(c+Vector((-.002, -.022, .006))), 2: tuple(c+Vector((-.006, .012, .010))), 3: tuple(c+Vector((.006, .013, -.006)))}, tuple(c+Vector((.085, .020, -.115))), (-.52, .02, .85), (-.62, -.62, -.40), side='R', curl={4: (0, 48, 62, 34), 5: (0, 54, 66, 36)}, who='mann', sleeve='#0f7f8c')
    bpy.context.view_layer.update(); return gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], c, 'handgruppe')
def ladenlicht(key=.55): 
    from common import area; studio(s=.95, mitte=(0, .75, 1.6), key=key, fuell=.62, kante=.35); a = area(Vector((-.9, -1.6, 2.7)), Vector((0, .8, 1.6)), 1.3, 34, (1, .96, .90), 'vorn'); a.visible_camera = False
def regalzeit(t, zweite):               # s3 / s7: ten notes leave the fan and snap into the clips
    ladenlicht(); B = regalwand(); N = t.N; H = hand_faecher()
    if zweite: f_los, f_an, f_an2 = t.wort('kostet')-1, t.wort('zwei')-1, t.wort('zwei')+9
    else: f_los, f_an, f_an2 = t.wort('Scheine')-1, t.wort('kostet')-2, t.wort('kostet')+7
    if zweite:
        for i in range(10): o = note(i % 5, wehen=.4); p = steckplatz(i); an = f_an+(f_an2-f_an)*(PLATZ[i][0]+.4)/.8; fahre(o, lambda f, p=p, an=an: (p[0], (p[1][0]+.10*stoss(f, an, 3, 1.4), p[1][1], 0), p[2]), 1, N)
    rng = random.Random(5)
    for k in range(10):
        ziel = 9-k; x = PLATZ[ziel][0]; an = f_an+(f_an2-f_an)*((x+.4)/.8 if zweite else ziel/9); ab = f_los+(ziel*.55 if zweite else ziel*1.0); o = note(k % 5, wehen=.05)
        base = rausflug(k, ab, an, steckplatz(ziel, zweite), k)
        def fn(f, k=k, ab=ab, base=base):
            if f >= ab: return base(f)
            p = faecherpose(k, 10, HAND+Vector((0, 0, .012*math.sin(f*.22))), .90+.10*math.sin(f*.3)+.12*stoss(f, 1, 4, 1.), 3*math.sin(f*.2)); return p
        fahre(o, fn, 1, N)
    fahre(H, lambda f: (HAND+Vector((.35*st(f, f_los+16, f_los+34), 0, .012*math.sin(f*.22)*(1-st(f, f_los, f_los+5))-.20*st(f, f_los+16, f_los+34))), (0, .10*stoss(f, f_los, 6, .8), 0), 1), 1, N)
    return B
def s3(t):          # ten loaves, ten notes: one each
    B = regalzeit(t, False); f = t.wort('Brote'); huepf(B, f-4, f+10, t.N, .055); b = t.wort('Brot'); x, z = PLATZ[4]
    kam(t.N, lambda f: (mix(mix((.10, -2.02, 1.68), (.03, -1.80, 1.62), st(f, 1, b-4)), (PLATZ[5][0]-.10, -.10, 1.60), st(f, b-5, t.N+6)), mix((.02, .8, 1.54), (PLATZ[5][0], .8, 1.50), st(f, b-5, t.N+6))), 46)
def s7(t):          # same picture, second note on top
    regalzeit(t, True); b = t.wort('Scheine')
    kam(t.N, lambda f: (mix(mix((.03, -1.92, 1.64), (.0, -1.78, 1.62), st(f, 1, b)), (PLATZ[4][0]+.12, -.02, 1.58), st(f, b-3, t.N+3)), mix((.02, .8, 1.54), (PLATZ[4][0]+.01, .8, 1.495), st(f, b-3, t.N+3))), 46)
def s6(t):          # still ten loaves: travelling past the shelf
    ladenlicht(); B = regalwand(); N = t.N; z = t.wort('zehn'); huepf(B, z-3, z+12, N, .06); H = hand_faecher(HAND)
    for i in range(10): o = note(i % 5, wehen=.4); p = steckplatz(i); fahre(o, lambda f, p=p, i=i: (p[0], (p[1][0]+.05*math.sin(f*.3+i), p[1][1], 0), p[2]), 1, N)
    sink = lambda f: Vector((.10*st(f, z-14, z+8), 0, -.05*st(f, z-14, z+8)+.01*math.sin(f*.25)))
    for k in range(10): fahre(note(k % 5, wehen=.05), lambda f, k=k: faecherpose(k, 10, HAND+sink(f), 1, 10*st(f, z-14, z+8)), 1, N)
    fahre(H, lambda f: (HAND+sink(f), (0, .16*st(f, z-14, z+8), 0), 1), 1, N); rng = random.Random(8); r = t.wort('Regal')
    for k in range(16):      # last notes come down in front, the last one clears the view on "Regal"
        x, y, v, p = rng.uniform(-.62, .5), rng.uniform(-.35, .45), rng.uniform(.040, .055), rng.uniform(0, 6); z0 = 1.35+rng.uniform(0, .95)
        fahre(note(k % 5), lambda f, x=x, y=y, v=v, p=p, z0=z0: ((x+.05*math.sin(f*.35+p), y, z0-v*f), (1.0+.7*math.sin(f*.4+p), .6*math.cos(f*.33+p), p+f*.05), 1), 1, N)
    kam(N, lambda f: (mix((-1.0, -1.20, 1.80), (.20, -1.78, 1.62), st(f, -4, N+4)), mix((-.08, .82, 1.60), (.03, .82, 1.55), st(f, -4, N+4))), 46)
def s9(t):          # slower and bumpier: the second notes have trouble
    ladenlicht(); B = regalwand(); N = t.N; l, h = t.wort('langsamer'), t.wort('holpriger')
    for i in range(10): p = steckplatz(i); o = note(i % 5, wehen=.4); fahre(o, lambda f, p=p, i=i: (p[0], (p[1][0]+(.16*stoss(f, h+1, 4, 1.4) if i == 3 else 0), p[1][1], 0), p[2]), 1, N)
    P = [steckplatz(i, True) for i in (3, 4, 5)]
    def eins(f): u = .06*lin(f, 1, l)+.62*lin(f, l, h-2)+.32*st(f, h-2, h+1); return Vector(P[0][0])+Vector((-.05, -.20, -.07))*(1-u)+Vector((0, 0, .006*math.sin(f*.5)))*(1-u), (PI/2-.9*(1-u), P[0][1][1]+.5*(1-u), .3*(1-u)), 1
    def zwei(f): u = .10+.36*st(f, 1, l+4); rk = lin(f, h-6, h) ; w = math.sin(f*2.4)*rk; u += .14*rk*(math.floor((f-h)/3) % 2 if f > h-6 else 0); return Vector(P[1][0])+Vector((.03, -.15, -.10))*(1-u)+Vector((.007*w, 0, .006*w)), (PI/2-.7*(1-u)+.10*w, P[1][1][1]-.5*(1-u)+.16*w, .12*w), 1
    def drei(f):
        u = .15+.80*st(f, 1, l+9); fall = st(f, h-3, h+5); u = u*(1-fall)+(-.15)*fall+.85*st(f, h+7, N+2)*fall; return Vector(P[2][0])+Vector((.02, -.10, -.17))*(1-u), (PI/2-.6*(1-u)-.5*math.sin(PI*fall), P[2][1][1]+.9*math.sin(PI*fall)*.8, .10*math.sin(f*.9)), 1
    for k, fn in enumerate((eins, zwei, drei)): fahre(note(k+1, wehen=.5), fn, 1, N)
    fahre(B[4], lambda f: (Vector((PLATZ[4][0], YW-.14, ZB[1])), (0, .03*math.sin(f*2.4)*lin(f, h-6, h), 4*2.4+.3), 1), 1, N)
    kam(N, lambda f: (mix((-.80, -.16, 1.60), (-.30, -.66, 1.58), st(f, -3, h)), mix((PLATZ[3][0]+.07, .74, 1.475), (PLATZ[4][0]-.06, .74, 1.465), st(f, -3, h))), 50)
def bluse(h):                            # waitress outfit becomes baker: white shirt, sand apron
    for n, c in (('apron', '#f3dcae'),):
        for k, o in h.parts.items():
            if 'apron' in k or 'apron' in o.name: o.data.materials.clear(); o.data.materials.append(mat('schuerze', c, .85, relief=.25, korn=220))
    for o in bpy.data.objects:
        if o.name.startswith('lena') and any(q in o.name for q in ('top', 'shirt', 'collar', 'placket', 'cuff')) and o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(mat('hemd', '#f8f7f2', .8, relief=.12, korn=220))
        if o.name.startswith('lena') and 'apron' in o.name and o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(mat('schuerze', '#e9864a', .85, relief=.25, korn=220))
def haus():
    """open doll house round the shop: side walls, floor, ceiling, gable roof, front in two leaves on hinges (rest = closed). Returns the two leaves"""
    W2, H, YV = 1.18, 2.62, -.62; C = GM('creme'); out = mat('g_putz', '#fff3dc', .8, relief=.1, korn=30)
    for s_ in (-1, 1): box((.07, YW-YV+.05, H), (s_*(W2+.035), (YW+YV)/2+.025, H/2), out, r=.008); box((.012, YW-YV, H-.02), (s_*(W2-.004), (YW+YV)/2, H/2), GM('wand'), r=0)
    box((2*W2+.24, YW-YV+.20, .08), (0, (YW+YV)/2, -.04), GM('brett'), r=.012); box((2*W2+.14, YW-YV+.05, .07), (0, (YW+YV)/2+.025, H+.035), out, r=.008)
    for k in range(9): box((.255, YW-YV, .012), (-W2+.13+k*.262, (YW+YV)/2, .006), GM('theke'), r=.003)
    prisma([(-W2-.07, H+.07), (W2+.07, H+.07), (0, H+.92)], YV+.02, YW+.04, out, achse='y')
    L = math.hypot(W2+.24, .97); a = math.atan2(.97-.0, W2+.24)
    for s_ in (-1, 1):
        for k in range(8):               # tiles in rows
            u = (k+.5)/8; q = box((L/8*1.22, YW-YV+.34, .035), (s_*(W2+.24)*(1-u), (YW+YV)/2, H+.03+.97*u+.035), GM('dach') if k % 2 else mat('g_dach2', '#d94f3f', .6), r=.012); q.rotation_euler = (0, s_*(a+.05), 0)
    b = brot(1, (0, YV-.04, H+.33)); b.scale = (2.2, .5, 2.2); b.rotation_euler = (0, 0, 0); r = rohr(.36, .31, .05, (0, YV-.005, H+.44), GM('dach'), 'y')
    F = []
    for s_ in (-1, 1):
        T = [prisma([(0, 0), (W2+.07, 0), (W2+.07, H), (0, H)], -.03, .03, out, None, 'y')] ; T[0].location = (0 if s_ > 0 else -(W2+.07), YV-.035, 0); xm = s_*(W2+.07)/2; y = YV-.07
        T += [box((.80, .03, .95), (xm, y, 1.42), GM('weiss'), r=.01), box((.70, .03, .85), (xm, y-.006, 1.42), mat('g_scheibe', '#7cc7ee', .08, lack=1.), r=.004), box((.03, .03, .85), (xm, y-.014, 1.42), GM('weiss'), r=.004), box((.70, .03, .03), (xm, y-.014, 1.42), GM('weiss'), r=.004), box((.90, .10, .04), (xm, y-.02, .93), GM('weiss'), r=.01), box((.80, .02, .55), (xm, y, .45), GM('wand'), r=.01)]
        for k in range(6): q = box((.158, .40, .02), (xm-.395+k*.158, y-.17, 2.05), GM('dach') if k % 2 else GM('weiss'), r=.004); q.rotation_euler = (.55, 0, 0); T.append(q)
        F.append(gruppe(T, (s_*(W2+.07), YV-.01, 0), 'fluegel'))
    return F
def haube(h, dr=0.):                  # baker's cap, fixed to the head bone
    from actors import eyes; e = eyes(h); o = dreh([(.080, 0), (.0835, .002), (.0855, .040), (.092, .050), (.112, .075), (.117, .098), (.104, .120), (.070, .131), (0, .134), (0, .128), (.070, .125), (.10, .112), (.108, .095), (.082, .05), (.080, .04)], GM('weiss'), 96, 'haube', zu=False)
    for v in o.data.vertices:
        if v.co.z > .052: w = math.atan2(v.co.y, v.co.x); k = 1+.045*math.sin(w*11)*min(1, (v.co.z-.052)/.03)+.03*math.sin(w*3+1); v.co.x *= k; v.co.y *= k
    q = Matrix.Rotation(math.radians(dr), 4, 'Z'); M_ = Matrix.Translation(Vector(e)+q.to_3x3() @ Vector((0, .092, .052))) @ q @ Matrix.Rotation(-.16, 4, 'X') @ Matrix.Diagonal((.98, 1.16, 1, 1)); o.parent = h.rig; o.parent_type = 'BONE'; o.parent_bone = 'head'; bpy.context.view_layer.update(); o.matrix_world = M_; return o
def theke_laden(): box((1.36, .42, .88), (-.42, -.18, .44), GM('weiss'), r=.012); [box((.40, .02, .66), (-.86+k*.44, -.395, .44), GM('wand'), r=.012) for k in range(3)]; box((1.46, .50, .045), (-.42, -.18, .902), GM('theke'), r=.014)
def s2(t):          # the notes blow away, the doll house opens
    import motion as Mo; from actors import eyes; from common import area
    studio(s=1.6, mitte=(0, .2, 1.4), key=.42, fuell=.7, kante=.5); a = area(Vector((0, -.1, 2.55)), Vector((0, .5, 1.0)), 1.0, 26, (1, .95, .86), 'decke'); a.visible_camera = False
    regalwand(hoch=2.62); F = haus(); theke_laden(); N = t.N; w, l = t.wort('winzigen'), t.wort('Laden')
    for i in range(10): p = steckplatz(i)
    for s_, g in zip((-1, 1), F): fahre(g, lambda f, s_=s_: ((0, 0, s_*math.radians(2+118*(st(f, w-5, w+6)+.05*stoss(f, w+6, 4, 1.)*(f >= w+6)))),), 1, N, ('rotation_euler',))
    L = mensch('lena', 'kellnerin', loc=(-.64, .36), dreh=6, seed=3); bluse(L); haube(L, 6); J = mensch('jonas', 'drinnen', loc=(.74, -.12), dreh=-26, seed=5)
    for h, s_ in ((L, 1), (J, 2)): Mo.idle(h, 0, N, seed=s_); Mo.emotion(h, 'freundlich', 0)
    Mo.emotion(L, 'strahlt', l-4); WINK = dict(arm_R=dict(space='sh', at=(.10, -.20, .26), dir=(.10, -.10, 1), palm=(-.1, -1, 0), pole=(.8, .2, -1), curl=(5, 6, 8, 11), thumb=(4, 5, 6), thumb_in=0, joints=(1, 1, .8), spread=2)); Mo.set_pose(L, 'steht', 0)
    for k in range(4): d = (.55 if k % 2 else -.35); Mo.set_pose(L, 'steht', l-6+k*6, blend=6, arm_R=dict(WINK['arm_R'], dir=(d, -.10, 1), at=(.10+d*.10, -.20, .26)))
    Mo.set_pose(J, 'steht', 0); Mo.look(J, (-.4, -1.5, 1.6), 0); Mo.look(J, L, w+6); Mo.look(L, (.05, -5, 1.6), 0); gesichtslicht(eyes(L), .5); gesichtslicht(eyes(J), .5)
    cam = lambda f: (mix((.18, -4.0, 1.75), (.10, -7.5, 1.95), st(f, -6, w+4)*.90+.10*lin(f, 1, N)), mix((0, 0, 1.45), (0, 0, 1.42), st(f, -4, w)))
    rng = random.Random(3)
    for k in range(26):
        c, z = map(Vector, cam(1)); v = (z-c).normalized(); x0, z0 = rng.uniform(-.5, .5), rng.uniform(-.85, .85); tief = rng.uniform(.8, 1.7); p0 = c+v*tief+Vector((x0*tief*.55, 0, z0*tief*.55)); s_ = 1 if x0 > 0 else -1; p = rng.uniform(0, 6); sp = rng.uniform(.9, 1.4)
        fahre(note(k % 5, sk=2.5), lambda f, p0=p0, s_=s_, p=p, sp=sp: (p0+Vector((s_*.012*f*f*sp*.5+s_*.02*f, .02*f, .02*f+.004*f*f*sp*.3)), (PI/2+.4*math.sin(p)+f*.13*sp, .5*math.sin(p*3)+f*.10*s_, .4*math.cos(p)), 2.5), 1, N)
    kam(N, cam, 50)
def faechergriff():                      # like playing cards: loose fist, back of the hand to the viewer, the fan rises behind the fingers, thumb on the holder's side
    import _poses as P, motion as Mo
    Mo.GRIPS['faecher'] = P.GRIPS['faecher'] = dict(at=(.040, .020, .022), up=(.55, 0, .83), front=(0, -1, 0), **P._h((58, 62, 66, 70), (12, 14, 14), 20, (.8, 1.2, .8)))
class Faecher:                           # fan as a hand prop: small core with n notes that can spread
    def __init__(s, n=10): s.k = box((.012, .016, .03), (0, 0, 0), GM('band'), r=.003, name='faecher'); s.k.hide_render = True; s.n = [note(i % 5, wehen=.05) for i in range(n)]; s.k['prop'] = 'faecher'; [setattr(o, 'parent', s.k) for o in s.n]
    def bewege(s, N, offen, kipp=lambda f: 0, da=0):
        for i, o in enumerate(s.n): fahre(o, lambda f, i=i: (*faecherpose(i, len(s.n), Vector((0, 0, 0)), offen(f), kipp(f), 122)[:2], 1 if f >= da else 0), 1, N)
def s5(t):          # ten become twenty, both cheer
    import motion as Mo; from actors import eyes
    ladenlicht(.36); regalwand(hoch=3.4); N = t.N; z, j = t.wort('zwanzig'), t.wort('jubeln'); J = mensch('jonas', 'drinnen', loc=(.28, -.42), dreh=-6, seed=5); L = mensch('lena', 'kellnerin', loc=(-.28, -.56), dreh=8, seed=3); bluse(L); haube(L, 8)
    faechergriff(); halt = lambda dx, dz: dict(space='sh', at=(dx, -.300, dz), dir=(-.70, -.35, .55), palm=(-.35, .90, .10), pole=(.75, .35, -1)); hoch = lambda dx=.05, dz=.20: dict(halt(dx, dz), at=(dx, -.27, dz), dir=(-.38, -.22, .90), palm=(-.20, .95, .10), pole=(1, .2, -.5))
    fs = []
    for h, s_ in ((J, 1), (L, 4)):
        Mo.idle(h, 0, N, seed=s_); a, b = Faecher(10), Faecher(10); fs.append((a, b)); Mo.set_pose(h, 'steht', 0, arm_R=halt(-.01, -.10), arm_L=halt(.0, -.14)); Mo.attach(h, a.k, 'R', 'faecher'); Mo.attach(h, b.k, 'L', 'faecher')
        Mo.set_pose(h, 'steht', z-8, blend=8, arm_R=halt(.0, -.08), arm_L=halt(.0, -.08)); q = j-3+(0 if h is J else 2); innen = (lambda dz: dict(hoch(-.05, dz+.02), dir=(-.12, -.25, .95), pole=(.35, .1, -1))); aussen = lambda dz: hoch(.05, dz); aR, aL = (innen, aussen) if h is J else (aussen, innen); Mo.set_pose(h, 'steht', q, blend=6, arm_R=aR(.20), arm_L=aL(.20))
        for k in range(1, 3): Mo.set_pose(h, 'steht', q+k*7, blend=6, arm_R=aR(.20-.07*(k % 2)), arm_L=aL(.20-.07*(k % 2)))
        Mo.emotion(h, 'strahlt', 0, 1.2); Mo.emotion(h, 'geschockt', z-1, .9); Mo.emotion(h, 'lacht', j-6, 1.25)
        Mo.look(h, (h.rig.matrix_world.translation.x*.8-.15, -1.1, 1.38), 0); Mo.look(h, (h.rig.matrix_world.translation.x+.12, -1.1, 1.38), z-1); Mo.look(h, (.0, -3.2, 1.75), j-5)
    for a, b in fs: a.bewege(N, lambda f: 1+.04*math.sin(f*.3)); b.bewege(N, lambda f: .05+.95*feder(f, z-1, 3., .9))
    gesichtslicht(eyes(J), .35); gesichtslicht(eyes(L), .30, 1); rng = random.Random(2)
    for k in range(34):
        x, y, p, v, d = rng.uniform(-.68, .68), rng.uniform(-.1, .5), rng.uniform(0, 6), rng.uniform(.030, .045), rng.uniform(-6, 26); y = y-1.0 if k % 4 == 0 and .5 < abs(x) else y; fahre(note(k % 5), lambda f, x=x, y=y, p=p, v=v, d=d: ((x+.05*math.sin(f*.3+p), y, 2.35-v*(f-j-d+14)), (1.0+.8*math.sin(f*.35+p), .7*math.cos(f*.3+p), p+f*.06), 0 if f < j+d-14 else 1), 1, N)
    kam(N, lambda f: (mix((.0, -3.20, 1.52), (-.03, -3.02, 1.55), st(f, 1, N))+Vector((0, 0, .045*feder(f, j-2, 6, .6))), mix((-.03, -.4, 1.40), (-.03, -.4, 1.47), st(f, j-10, j+4))), 52)
# ================================================================= machine shots
Z0 = .93; KM = ((.0, -1.66, Z0+.36), (0, -.05, Z0+.275))      # first picture = last picture
def maschinenbild(t, laufen, lid=lambda f: .22, wack=lambda f: 1., freude=True):
    import motion as Mo; from actors import eyes
    studio(s=1.2, mitte=(0, -.05, Z0+.30), key=.30, fuell=.50, kante=.7); tisch(Z0, -.62, .30, 1.5); box((1.42, .04, .80), (0, -.55, Z0-.45), GM('weiss'), r=.01); m = Maschine(); mundlicht(Z0); N = t.N; m.drehen(N, laufen); m.lid(N, lid)
    fahre(m.g, lambda f: ((.0018*math.sin(f*2.3)*wack(f), 0, Z0+.0022*abs(math.sin(f*1.9))*wack(f)), (0, .006*math.sin(f*1.7)*wack(f), 0), (1, 1, 1+.006*math.sin(f*1.9)*wack(f))), 1, N)
    fahre(m.nadel, lambda f: ((0, 1.2*math.sin(f*.5)*min(1, wack(f))+.5*math.sin(f*1.7)*min(1, wack(f)), 0),), 1, N, ('rotation_euler',)); fahre(m.hebel, lambda f: ((.5+.03*math.sin(f*1.8)*wack(f), 0, 0),), 1, N, ('rotation_euler',))
    J = mensch('jonas', 'drinnen', loc=(0, .56), seed=5); Mo.idle(J, 0, N, seed=6); return m, J, eyes(J), Mo
def spuck(o, f0, ziel, dauer=15, x0=0., seed=0, sk=SK, halt=None):
    """note leaves the slot, straight at first, then fans out towards `ziel` (beyond or in front of the lens)"""
    rng = random.Random(seed); w = [rng.uniform(-1, 1) for _ in range(5)]; a = Vector((x0, -.17, Z0+NIPZ)); b = Vector((x0*1.15, -.36, Z0+NIPZ+.01)); z = Vector(ziel)
    def fn(f):
        u = (f-f0)/dauer
        if u < 0 or (u > 1.25 and not halt): return a, (0, 0, 0), 0
        if u < .25: q = u/.25; return a.lerp(b, q), (0, 0, 0), sk
        q = min(1, (u-.25)/.75) if halt else (u-.25)/.75; e = q**1.25; p = b.lerp(z, e)+Vector((.03*math.sin(q*7+w[0]*3), 0, .05*math.sin(PI*min(1, q)))); r = Vector((PI*.42+w[1]*.5, w[2]*.6, w[3]*.7))*min(1, q*1.6)+Vector((w[4]*1.2, w[0]*1.4, 0))*q*(0 if halt else 1)
        if halt and q >= .55: k = st(q, .55, 1); r = r.lerp(Vector(halt), k)
        return p, r, sk
    return fn
def s1(t):          # the red mouth spits money at the camera from the first picture on
    N = t.N; al, re = t.wort('alle'), t.wort('reich'); m, J, e, Mo = maschinenbild(t, lambda f: .021*f, lambda f: .20-.18*st(f, al-4, al+1)+.75*max(0, 1-abs(f-22)/2.5), lambda f: 1+2.2*st(f, al-3, al))
    Mo.emotion(J, 'strahlt', 0, 1.1); Mo.look(J, (0, -.8, Z0+.3), 0); Mo.emotion(J, 'lacht', al-4, 1.3); gesichtslicht(e, .6); Mo.set_pose(J, 'steht', 0); rng = random.Random(11)
    cam = lambda f: (mix(KM[0], (0, -1.32, Z0+.31), st(f, 1, re+4)), mix(KM[1], (0, -.05, Z0+.235), st(f, 1, re+4))); K = Vector(cam(re+4)[0])
    n = 0
    for f0 in np.arange(-16, al-2, 1.35):
        w = rng.uniform(0, 2*PI); r = rng.uniform(.27, .42); z = K+Vector((math.cos(w)*r*.9, -.05, math.sin(w)*r*1.5-.03)); fahre(note(n % 5, sk=SK), spuck(None, f0, z, rng.uniform(13, 17), rng.choice((-.075, .075, 0))+rng.uniform(-.012, .012), n), 1, N); n += 1
    for k in range(30):
        w = k*2.4; r = rng.uniform(.08, .30); z = K+Vector((math.cos(w)*r*.9, .0, math.sin(w)*r*1.4)); fahre(note(n % 5, sk=SK), spuck(None, al-3+k*.42, z, rng.uniform(9, 12), rng.uniform(-.08, .08), n), 1, N); n += 1
    for k in range(9):       # these stick to the lens: the picture is full of money
        x, z = ((k % 3)-1)*.075, (1-k//3)*.105; ziel = K+Vector((x+rng.uniform(-.01, .01), .30+.012*(k % 4), z-.02)); fahre(note(n % 5, wehen=.5, sk=SK), spuck(None, re+1+k*1.1, ziel, 9, rng.uniform(-.06, .06), n, SK, (PI/2+rng.uniform(-.1, .1), rng.uniform(-.35, .35), rng.uniform(-.1, .1))), 1, N); n += 1
    kam(N, cam, 50)
def s12(t):         # the machine is full, the plate is not
    N = t.N; d = t.wort('Druckmaschine'); sa = t.wort('Satt'); ende = d+13
    schluck = lambda f: st(f, 1, 13); lauf_ = lambda f: .021*max(0, f-ende)-.17*st(f, 1, 13)
    m, J, e, Mo = maschinenbild(t, lauf_, lambda f: (.62*st(f, 10, 16)*(1-st(f, d-3, d))+.20)*(1-0)-.12*st(f, d-3, d), lambda f: .4*(1-st(f, 12, 15))+1.6*math.exp(-abs(f-d-1)/4)+st(f, ende, ende+3)*1.1+(1.2*math.sin(PI*lin(f, 14, 30)) if f < 30 else 0))
    T_ = (0, -.56, Z0); dreh([(0, 0), (.060, 0), (.066, .004), (.108, .017), (.110, .020), (.106, .0205), (.064, .0085), (0, .007)], GM('teller'), 96, 'teller', T_)
    Mo.emotion(J, 'traurig', 0, 1.1); Mo.look(J, (0, -.56, Z0), 0); Mo.emotion(J, 'genervt', d+4, 1.4); Mo.look(J, (0, -3, Z0+.7), d+9); gesichtslicht(e, .6)
    fahre(note(1, sk=SK), lambda f: ((.0, -.285+.20*schluck(f), Z0+NIPZ-.012*(1-schluck(f))), (.35*(1-schluck(f)), 0, .06*math.sin(f*1.4)*(1-schluck(f))), SK if f < 14 else 0), 1, N)
    def ruelps(f):
        u = lin(f, d, d+4); v = lin(f, d+3, d+12); a = Vector((0, -.17, Z0+NIPZ)).lerp(Vector((0, -.38, Z0+NIPZ+.05)), u); p = a.lerp(Vector((.0, -.565, Z0+.030)), v*v); return p, (-.25*u*(1-v)+.35*math.sin(v*9)*(1-v), .3*math.sin(v*7)*(1-v), .12*v), 0 if f < d else SK*.86
    fahre(note(3, wehen=.4, sk=1), ruelps, 1, N); n = 0; rng = random.Random(4); K = Vector(KM[0])
    for f0 in np.arange(ende-3, N, 1.3): w = rng.uniform(0, 2*PI); z = K+Vector((math.cos(w)*.26, -.05, math.sin(w)*.42)); fahre(note(n % 5, sk=SK), spuck(None, f0, z, 13, rng.uniform(-.08, .08), n+50), 1, N); n += 1
    kam(N, lambda f: (mix((.03, -1.92, Z0+.42), KM[0], st(f, 1, N)), mix((0, -.05, Z0+.30), KM[1], st(f, 1, N))), 50)
def s4(t):          # cut open: white paper in, green note out
    N = t.N; l = t.wort('läuft'); studio(s=.5, mitte=(0, -.05, .28), key=.55, fuell=.8, kante=.30); tisch(0, -1.1, .7, 1.4); m = Maschine(auf=True); nip = gruppe([], (0, NIPY, NIPZ), 'nip')
    from common import area; a = area(Vector((-.75, -.25, .75)), Vector((0, -.02, .25)), .4, 9, (1, .97, .92), 'schnittlicht'); a.visible_camera = False
    weg = lambda f: .003*f+.0205*max(0, f-l-1)-(.0205*2*(1-math.exp(-max(0, f-l-1)/2))); m.drehen(N, weg); m.lid(N, lambda f: .55-.5*st(f, l-1, l+3))
    fahre(m.hebel, lambda f: ((-.62+1.25*st(f, l-4, l+2)+.10*stoss(f, l+2, 3, 1.4),)+(0, 0),), 1, N, ('rotation_euler',)); fahre(m.g, lambda f: ((0, .0015*math.sin(f*2.1)*st(f, l, l+3), .0015*abs(math.sin(f*1.7))*st(f, l, l+3)), (0, 0, 0), 1), 1, N)
    zs = .097+.0085*13+.001
    for k in range(7):
        y0 = -.005+.118*k
        def fn(f, k=k, y0=y0):
            y = y0-weg(f)*1.0
            if y > .115: return (0, .115, zs-.002), (0, 0, 0), 0 if k > 1 else SK
            z = zs+(NIPZ-zs)*st(-y, -.10, .0)
            if y < -.235: q = (-.235-y); return (0, -.235-q*1.05, NIPZ-5.5*q*q), (min(1.2, 9*q)*(1 if k % 2 else .8), 0, 0), SK
            return (0, y, z), (0, 0, 0), SK
        o = bpy.data.objects.new('bogen', notenmesh(k % 2, False, nip, .10)); bpy.context.scene.collection.objects.link(o); fahre(o, fn, 1, N)
    kam(N, lambda f: (mix((-1.08, .28, .62), (-1.00, -.52, .58), st(f, l-2, N+3)), mix((0, .03, .30), (0, -.10, .26), st(f, l-2, N+3))), 50)
# ================================================================= oven
def s8(t):          # money goes in, no bread comes out
    from common import area; N = t.N; g, b, k = t.wort('Geld'), t.wort('backt'), t.wort('kein'); studio(s=.75, mitte=(0, 0, .3), key=.42, fuell=.6, kante=.8); rng = random.Random(5); T = .75
    R, zf = .30, .10; mauer = lambda R, z1: [(-R, 0), (-R, z1)]+[(-R*math.cos(q), z1+R*.92*math.sin(q)) for q in np.linspace(0, PI, 40)[1:-1]]+[(R, z1), (R, 0)]
    P = mauer(.60, .20); I = [(x, z+zf) for x, z in mauer(R, .05)]; a = prisma(P, 0, T, GM('moertel'), None, 'y'); b_ = prisma(I, -.05, T-.10, GM('kohle'), None, 'y'); bohren(a, b_); a = glatt(fest(a), 30); bpy.data.objects.remove(b_)
    for ri, n in ((.306, 13), (.452, 19)):       # two rings of real bricks round the opening
        for q in range(n): w = PI*(q+.5)/n; x, z = -math.cos(w)*(ri+.066), .15+zf*.0+math.sin(w)*(ri+.066)*.95; br = box((.128, .13, PI*ri/n*1.16), (x, -.012+rng.uniform(-.006, .006), z), GM('ziegel' if (q+n) % 2 else 'ziegel2'), r=.009); br.rotation_euler = (0, w, 0)
    for s_ in (-1, 1):
        for z in (.035, .108):
            for q in range(2): box((.138, .13, .062), (s_*(.375+.146*q), -.012, z), GM('ziegel' if (q+int(z*100)) % 2 else 'ziegel2'), r=.009)
    box((1.36, T+.35, .06), (0, T/2-.12, -.03), GM('moertel'), r=.012); box((.60, T-.08, .012), (0, T/2-.06, zf+.004), GM('ziegel2'), r=.003)
    glut = mat('glutstueck', '#ff5a10', leucht=1.); em = next(q for q in glut.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    for f in range(1, N+1): em.default_value = 0.60+.10*math.sin(f*.8)+.40*st(f, b-1, b+4)*(1-.5*st(f, k+2, k+12)); em.keyframe_insert('default_value', frame=f)
    def nurlicht(m_): next(q for q in m_.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.02, .004, 0, 1); return m_
    nurlicht(glut)
    for q in range(90):
        x = rng.uniform(-.27, .27); y = rng.uniform(.40, .62) if abs(x) < .15 else rng.uniform(.10, .62); r = rng.uniform(.016, .034); o = kugel(r, (x, y, zf+r*.7), glut if rng.random() < .62 else GM('kohle'), (1, rng.uniform(.7, 1.2), rng.uniform(.6, .9)), 2); o.rotation_euler = (rng.random()*3, rng.random()*3, 0)
        for v in o.data.vertices: v.co *= 1+.22*noise.noise(v.co*60+Vector((q, 0, 0)))
    L = area(Vector((0, .42, .34)), Vector((0, .2, .1)), .3, 1, (1, .50, .16), 'feuer'); L.visible_camera = False
    for f in range(1, N+1): L.data.energy = 3+.8*math.sin(f*1.1)+9*st(f, b-1, b+4)*(1-.55*st(f, k+2, k+12)); L.data.keyframe_insert('energy', frame=f)
    for q in range(15):                   # flames
        x = -.25+.5*q/14; h = rng.uniform(.12, .22)*(1-abs(x)*1.2); fl = flaeche(lambda u, v, h=h, q=q: (.034*math.sin(PI*min(1, v*1.0+.12))**.8*(1-v)**.35*math.cos(2*PI*u)+.018*math.sin(v*5+q), .016*(1-v)*math.sin(2*PI*u), h*v), 16, 14, nurlicht(mat('flamme'+str(q % 2), ('#ff6408', '#ffa81c')[q % 2], leucht=.95)), zu_u=True); p = rng.uniform(0, 6)
        fahre(fl, lambda f, x=x, p=p, y=rng.uniform(.50, .60): ((x+.008*math.sin(f*.7+p), y, zf+.02), (0, .16*math.sin(f*.6+p), 0), (1, 1, (.45+.12*math.sin(f*1.3+p))+(.62+.2*math.sin(f*.9+p*2))*st(f, b-1, b+4))), 1, N)
    S = [box((.21, .30, .012), (0, .04, 0), GM('brett'), r=.005), prisma(rund([(-.105, -.10), (.105, -.10), (.022, -.24), (-.022, -.24)], .01, 4), -.006, .006, GM('brett'), .003, 'z'), schlauch([(0, -.20, 0), (0, -.9, -.03), (0, -1.7, -.07)], .015, GM('brett'))]; sch = gruppe(S, (0, 0, 0), 'schieber'); y = lambda f: -.50+.72*st(f, g-6, g+6)-.60*st(f, k-4, k+8)
    fahre(sch, lambda f: ((.004*math.sin(f*.5), y(f), zf+.030),), 1, N, ('location',)); B = [buendel(False, h=.040, sk=1.05), buendel(False, h=.040, sk=1.05), buendel(False, h=.040, sk=1.05)]; C = []
    lage = ((-.052, .03, .006, 1.50), (.052, .02, .006, 1.66), (.002, .03, .050, .12))
    for o, p in zip(B, lage): fahre(o, lambda f, p=p: ((p[0], y(f)+p[1], zf+.030+p[2]), (0, 0, p[3]+.05*stoss(f, k+8, 4, 1)), 1.05*(1+.0)), 1, N)
    m0 = bpy.data.materials['note'+'False'+'False']; me = B[0].data; nm = []          # the edges char while it is in the fire
    for i, mm in enumerate(me.materials):
        c = mm.copy(); nt = c.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); src = p.inputs['Base Color'].links[0].from_socket if p.inputs['Base Color'].links else None; col = tuple(p.inputs['Base Color'].default_value); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 32; nt.links.new(tc.outputs['Object'], sp.inputs[0]); nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        A = [nt.nodes.new('ShaderNodeMath') for _ in range(7)]
        for q, op in zip(A, ('ABSOLUTE', 'ABSOLUTE', 'MULTIPLY', 'MULTIPLY', 'MAXIMUM', 'ADD', 'MULTIPLY_ADD')): q.operation = op
        nt.links.new(sp.outputs[0], A[0].inputs[0]); nt.links.new(sp.outputs[1], A[1].inputs[0]); nt.links.new(A[0].outputs[0], A[2].inputs[0]); A[2].inputs[1].default_value = 2/NW; nt.links.new(A[1].outputs[0], A[3].inputs[0]); A[3].inputs[1].default_value = 2/NH; nt.links.new(A[2].outputs[0], A[4].inputs[0]); nt.links.new(A[3].outputs[0], A[4].inputs[1]); nt.links.new(A[4].outputs[0], A[5].inputs[0]); nt.links.new(nz.outputs[0], A[5].inputs[1]); nt.links.new(A[5].outputs[0], A[6].inputs[0]); A[6].inputs[1].default_value = 2.5; A[6].use_clamp = True
        for f, v in ((1, -6.), (b, -6.), (k+1, -3.35)): A[6].inputs[2].default_value = v; A[6].inputs[2].keyframe_insert('default_value', frame=f)
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = col; mx.inputs[7].default_value = (.035, .018, .010, 1); nt.links.new(A[6].outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[2], p.inputs['Base Color'])
        if src: nt.links.new(src, mx.inputs[6])
        nm.append(c)
    for i, c in enumerate(nm): me.materials[i] = c
    for q in range(4):                    # smoke curls: thin tapering ribbons that wind upwards
        x0 = (-.05, .045, .0, .02)[q]; W = [(x0+.030*math.sin(j*.85+q*1.7)*(j/12), .012*math.cos(j*.9+q), j*.030) for j in range(13)]; o = schlauch(W, .0085, mat('rauch', '#eceef0', .9, alpha=.42), [.25+1.5*math.sin(PI*min(1, (j+.6)/12.6))**.8 for j in range(13)])
        fahre(o, lambda f, q=q: ((.004*math.sin(f*.4+q), y(f)+.03, zf+.115+.0012*max(0, f-k)), (0, 0, .10*(f-k)+q), (1, 1, max(.001, st(f, k+q*2, k+11+q*2)*(1+.01*(f-k))))), 1, N)
    kam(N, lambda f: (mix(mix((.06, -1.62, .62), (.02, -1.18, .46), st(f, 1, b+3)), (-.05, -1.42, .62), st(f, k-3, N)), mix(mix((0, 0, .25), (0, .1, .235), st(f, 1, b+3)), (0, -.12, .20), st(f, k-3, N))), 50)
# ================================================================= 1923
def karre():
    """wooden wheelbarrow, 1.2 m, handles towards -y... origin on the floor under the wheel axle; wheel in front (+x side of the tray = x axis is the long axis)"""
    H = GM('theke'); E = GM('eisen'); T = []
    for s_ in (-1, 1): T.append(schlauch([(-.06, s_*.05, .17), (.35, s_*.20, .25), (.90, s_*.27, .34), (1.22, s_*.28, .42)], .019, H)); T.append(schlauch([(.80, s_*.255, .33), (.84, s_*.27, .0)], .017, H))
    for s_ in (-1, 1): q = prisma([(.12, .27), (.95, .33), (1.05, .60), (.02, .56)], -.010, .010, H, .004, 'y'); q.location = (0, s_*.25, 0); q.rotation_euler = (-s_*.16, 0, 0); T.append(q)
    q = box((.022, .60, .31), (.055, 0, .42), H, r=.005); q.rotation_euler = (0, -.30, 0); T.append(q); q = box((.022, .54, .30), (.99, 0, .46), H, r=.005); q.rotation_euler = (0, .32, 0); T.append(q); q = box((.88, .50, .020), (.53, 0, .29), H, r=.005); q.rotation_euler = (0, -.07, 0); T.append(q)
    for x in (.30, .72): T.append(box((.045, .012, .27), (x, -.292, .44), E, r=.003)); T[-1].rotation_euler = (.16, 0, 0)
    R = [rohr(.170, .140, .045, (0, 0, 0), H, 'y', 64), rohr(.178, .169, .050, (0, 0, 0), E, 'y', 64), zyl(.034, .075, (0, 0, 0), H, 'y', n=32)]
    for k in range(4): q = box((.29, .022, .028), (0, 0, 0), H, r=.004); q.rotation_euler = (0, PI*k/4, 0); R.append(q)
    rad = gruppe(R, (0, 0, 0), 'rad'); rad.location = (-.06, 0, .175); return gruppe(T, (0, 0, 0), 'karre'), rad
def s10(t):         # 1923: a row of iron presses, the barrow gives way
    N = t.N; d, w = t.wort('druckte'), t.wort('weiter'); studio(s=1.1, mitte=(.1, .3, .4), key=.42, fuell=.55, kante=.6); box((9, 12, .05), (0, 3, -.025), mat('g_boden', '#a6d8f2', .8), r=0)
    m = Maschine(alt=True); m.drehen(N, lambda f: .021*f); m.lid(N, lambda f: .30); bpy.context.view_layer.update(); src = bpy.data.collections.new('presse'); sc = bpy.context.scene
    def alle(o): return [o]+[x for c in o.children for x in alle(c)]
    for o in alle(m.g): sc.collection.objects.unlink(o); src.objects.link(o)
    A = []; rng = random.Random(7); box((.80, 4.4, .30), (-.62, 1.62, .15), GM('weiss'), r=.012); dw = 1.10
    for i in range(6):
        o = bpy.data.objects.new(f'presse{i}', None); o.instance_type = 'COLLECTION'; o.instance_collection = src; sc.collection.objects.link(o); p = Vector((-.60, .72*i-.12, .30)); s0 = (-13, -13, -13, 9, 17, 25)[i]; A.append((p, s0)); fahre(o, lambda f, p=p, s0=s0: (p+Vector((0, .004*math.sin(f*2.2+p.y*9), .006*abs(math.sin(f*1.8+p.y*5))))*(1.3 if f > s0 else 0)+Vector((0, 0, .05*math.sin(PI*lin(f, s0-1, s0+5)))), (0, 0, dw), 1), 1, N)
    K, rad = karre(); KO = Vector((.44, -.95, 0)); ko = gruppe([], KO, 'ko'); ko.rotation_euler = (0, 0, PI/2+.10)
    bruch = lambda f: st(f, w+1, w+6)
    for o in (K, rad): o.parent = ko
    piv = Vector((.84, 0, 0))
    def kippe(f): a = -.20*bruch(f)-.03*stoss(f, w+6, 3, 1.6)*(f >= w+6); q = Matrix.Translation(piv) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation(-piv); return q.to_translation(), q.to_euler(), 1
    fahre(K, kippe, 1, N); fahre(rad, lambda f: ((-.06-.10*bruch(f), -.05*bruch(f), .175-.125*bruch(f)), (1.25*bruch(f), .1*bruch(f), .2*bruch(f)), 1), 1, N); bpy.context.view_layer.update()
    # heap: notes lie on a growing mound inside the tray, children of the barrow
    berg = kugel(1, (.53, 0, .36), mat('g_papierberg', '#a87c48', .9, relief=.4, korn=30), (.44, .235, .1), 4); berg.parent = K; hh = lambda f: .10+.26*st(f, 4, w+2); fahre(berg, lambda f: ((.53, 0, .40), (0, 0, 0), (.42, .225, hh(f))), 1, N)
    for k in range(210):
        a, r = rng.uniform(0, 2*PI), math.sqrt(rng.random())*.99; x, y = r*math.cos(a), r*math.sin(a); o = note(k % 5, True, wehen=.35, sk=1.05); o.parent = K; r1, r2, r3 = rng.uniform(-.3, .3), rng.uniform(-.3, .3), rng.uniform(0, 6); an = rng.uniform(-30, w+2) if k > 60 else 0; dz = rng.uniform(.004, .022)
        def fn(f, x=x, y=y, r1=r1, r2=r2, r3=r3, an=an, dz=dz):
            h = hh(f); z = math.sqrt(max(0, 1-x*x-y*y)); n = Vector((x/.42, y/.225, z/h)).normalized(); e = n.to_track_quat('Z', 'Y').to_euler(); return Vector((.53+.42*x, .225*y, .40+h*z))+n*dz, (e.x+r1*.5, e.y+r2*.5, e.z+r3), 1.05 if f >= an else 0
        fahre(o, fn, 1, N)
    M_ = Vector((.44-.05, -.95+.53, .62))
    for i, (p, s0) in enumerate(A):       # arcs from the slots into the barrow
        v = Matrix.Rotation(dw, 3, 'Z') @ Vector((0, -1, 0)); a = p+v*.20+Vector((0, 0, NIPZ))
        for f0 in np.arange(s0, N, 1.7 if i < 2 else 2.3 if i < 4 else 3.5):
            z = M_+Vector((rng.uniform(-.16, .16), rng.uniform(-.30, .30), 0)) if i < 3 else Vector((rng.uniform(.15, .7), p.y+rng.uniform(-.7, -.2), .03)); T = rng.uniform(12, 16)+i*1.0; h = rng.uniform(.30, .50); q = [rng.uniform(-1, 1) for _ in range(4)]; x0 = Matrix.Rotation(dw, 3, 'Z') @ Vector((rng.uniform(-.08, .08), 0, 0))
            def fn(f, f0=f0, a=a+x0, z=z, T=T, h=h, q=q, i=i):
                u = (f-f0)/T
                if u < 0 or (u > 1 and i < 3): return a, (0, 0, dw), 0
                u = min(1, u); return a.lerp(z, u)+Vector((0, 0, 4*h*u*(1-u))), (q[0]*5*u, q[1]*5*u if u < 1 else q[1]*5, dw+q[2]*4*u) if i < 3 else (q[0]*5*u*(1-u), q[1]*5*u*(1-u), dw+q[2]*4*u), SK
            fahre(note(int(f0) % 5, True, sk=SK), fn, 1, N)
    for k in range(60):                   # overflow and slide after the break
        s_ = rng.choice((-1, 1)); st0 = rng.uniform(w-16, w-2) if k < 22 else rng.uniform(w+1, w+7); y0 = M_.y+rng.uniform(-.38, .34); v = rng.uniform(.012, .034); q = [rng.uniform(-1, 1) for _ in range(4)]; zz = rng.uniform(.006, .05)
        def fn(f, s_=s_, st0=st0, y0=y0, v=v, q=q, zz=zz):
            u = f-st0
            if u < 0: return (0, 0, -3), (0, 0, 0), 0
            z = .72-.0052*u*u; l = z <= zz; ul = math.sqrt((.72-zz)/.0052); u2 = min(u, ul); return (M_.x+s_*(.20+v*u2), y0-.010*u2*(1+q[3]), max(z, zz)), (q[0]*.35*(ul-u2)*.5+q[0]*.1, q[1]*.3*(ul-u2)*.5+q[1]*.1, q[2]*3+.1*u2*q[2]), SK
        fahre(note(k % 5, True, sk=SK), fn, 1, N)
    kam(N, lambda f: (mix((-.05+.85, .15, 1.28), (.95, -2.85, 1.16), st(f, -12, w-2))+Vector((0, 0, .03*stoss(f, w+5, 3, 2.2))), mix((-.55, 1.35, .42), (.12, -.30, .27), st(f, -12, w-2))), 42)
def s11(t):         # one loaf, a tower of money without end
    N = t.N; b, z, mi, ma = t.wort('Brot'), t.wort('zweihundert'), t.wort('Milliarden'), t.wort('Mark'); studio(s=1.0, mitte=(0, 0, .8), key=.48, fuell=.65, kante=.8); tisch(0, -.45, .35, 2.4); box((2.3, .70, .5), (0, -.05, -.30), GM('weiss'), r=.02)
    B = brot(1, (0, 0, 0), .6, .108); an = 7; fahre(B, lambda f: ((-.155, -.02, .40*(1-lin(f, -3, an)**1.6)*(1+0) if f < an else .018*abs(math.sin((f-an)*.7))*math.exp(-(f-an)/4)+.045*math.sin(PI*lin(f, b-2, b+6))), (0, .5*(1-lin(f, an-9, an)), .6), (1.12+.10*stoss(f, an, 3, 1.5), 1.12+.10*stoss(f, an, 3, 1.5), 1.12-.16*stoss(f, an, 3, 1.5))), 1, N)
    n = 62; h = .0355; rng = random.Random(3); f1 = ma+1; start = lambda k: (16+k*(z-19)/6 if k < 6 else z-3+(f1-z)*((k-6)/(n-6))**.92); H = n*h
    zeit = lambda f: max([k+1 for k in range(n) if start(k) <= f]+[0]); schwank = lambda f, u: Vector((.085*u*u*math.sin((f-ma)*.30+.3), 0, 0))*st(f, ma-8, ma+3)
    for k in range(n):
        q = k % 2; jx, jy, jr = rng.uniform(-.006, .006), rng.uniform(-.006, .006), rng.uniform(-.05, .05)
        for s_ in (-1, 1):
            o = buendel(True); s1_ = start(k); u = (k+1)/n; p = (.125+(s_*.0445 if q else 0)+jx, -.02+(0 if q else s_*.0445)+jy, k*h)
            def fn(f, p=p, s1_=s1_, u=u, q=q, jr=jr, s_=s_):
                if f < s1_-3: return p, (0, 0, 0), 0
                e = lin(f, s1_-3, s1_); return Vector(p)+Vector((0, 0, .16*(1-e)**2))+schwank(f, u), (0, .10*u*math.sin((f-ma)*.30+.3)*st(f, ma-8, ma+3), (PI/2 if q else 0)+jr+.5*(1-e)*s_), 1
            fahre(o, fn, 1, N)
    top = lambda f: H*lin(f, z-3, f1)**1.08
    for k in range(9): st0 = ma-4+k*2.2; p = [rng.uniform(-1, 1) for _ in range(4)]; fahre(note(k % 5, True, sk=1.), lambda f, st0=st0, p=p: ((.125+.05*p[0]+(f-st0)*.010*p[0]+.03*math.sin(f*.3+p[2]*3), -.05-.10*abs(p[1])-(f-st0)*.004, H+.03-.020*(f-st0)), (.8*math.sin(f*.3+p[1]*3), .8*math.cos(f*.27+p[2]*3), f*.08*p[3]), 0 if f < st0 else 1), 1, N)
    def cam(f): zc = max(0, top(f-3)-.12); u = st(f, z-4, ma); v = st(f, 1, 24); return Vector((-.12+.12*v+.08*u, -1.02-.38*v+.12*u, .36+zc*.86)), Vector((-.15+.115*v+.14*u, 0, .055+zc*.95))
    kam(N, cam, 50)
