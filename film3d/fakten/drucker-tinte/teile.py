"""Models for drucker-tinte. Unit = 1 dm (printer 4.5 x 3.5 x 1.6, cartridge .40 x .35 x .70); rooms use metres and scale these groups by .1"""
from kern import *
import kern, bpy, bmesh, math, random, glob
from mathutils import Vector, Matrix
pi = math.pi
SCHRIFT = ROOT+'/assets/props/fonts/inter-900.ttf'
glatt = lambda x: (lambda q: q*q*(3-2*q))(min(1, max(0, x)))
def rampe(f, a, b): return glatt((f-a)/max(1e-6, b-a))
def feder(f, f0, tau=5., w=.9): return 0. if f < f0 else math.exp(-(f-f0)/tau)*math.cos((f-f0)*w)      # ringing after a hit at f0
def jedesbild(fn): fn(1); bpy.app.handlers.frame_change_pre.append(lambda s, *a: fn(s.frame_current))
def kurve(P, f): return float(np.interp(f, [p[0] for p in P], [p[1] for p in P]))
# ----------------------------------------------------------------- colours
FARBE = dict(schwarz='#17191d', blau='#0f49e0', rot='#e0162f', gelb='#ffc400', weiss='#f3f5f7')
weiss = lambda: mat('gehaeuse', '#f3f5f7', .34, lack=.25)
hell = lambda: mat('gehaeuse2', '#cfd6dd', .42)
dunkel = lambda: mat('dunkel', '#2b2f36', .42, lack=.1)
innen = lambda: mat('innen', '#1c1f25', .7)
schwarzglas = lambda: mat('schwarzglas', '#15181e', .38, lack=.12)
gold = lambda: mat('kontaktgold', '#ffc44a', .22, 1.)
muenzgold = lambda: mat('muenzgold', '#f7b733', .26, 1.)
stahl = lambda: mat('stab', '#cfd5da', .16, 1.)
tinte = lambda: mat('tinte', '#07080c', .05, lack=1.)
kst = lambda f: mat('kst_'+f, FARBE[f], .3, lack=.35)
def klar(name, farbe='#ffffff', glanz=.05, rand=.8, rfarbe='#9fb8c8', exp=.3):
    """cheap see-through without refraction, darker towards grazing angles, mirror at the edge"""
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); n = nt.nodes.new; L = nt.links.new; out = n('ShaderNodeOutputMaterial'); lw = n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = exp
    a = n('ShaderNodeBsdfTransparent'); a.inputs[0].default_value = (*rgb(farbe), 1); b = n('ShaderNodeBsdfTransparent'); b.inputs[0].default_value = (*rgb(rfarbe), 1); mx = n('ShaderNodeMixShader'); L(lw.outputs['Facing'], mx.inputs[0]); L(a.outputs[0], mx.inputs[1]); L(b.outputs[0], mx.inputs[2])
    g = n('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .03; pw = n('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 3; mr = n('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = glanz; mr.inputs['To Max'].default_value = rand; L(lw.outputs['Facing'], pw.inputs[0]); L(pw.outputs[0], mr.inputs['Value'])
    m2 = n('ShaderNodeMixShader'); L(mr.outputs[0], m2.inputs[0]); L(mx.outputs[0], m2.inputs[1]); L(g.outputs[0], m2.inputs[2]); L(m2.outputs[0], out.inputs[0]); kern._M[name] = m; return m
def leuchten(m, paare, ruck=False):
    s = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    for f, v in paare: s.default_value = v; s.keyframe_insert('default_value', frame=f)
    if ruck:
        for c in kurven(m.node_tree):
            for k in c.keyframe_points: k.interpolation = 'CONSTANT'
# ----------------------------------------------------------------- mesh helpers
def split(o, w=38): e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(w); return o
def fest(o):                          # bake modifiers
    n = o.name; q = mesh(o); q.name = n; return q
def prisma(P, a, b, m=None, achse='z', r=0, name='prisma'):
    """polygon (u,v) extruded from a to b. z: (u,v)=(x,y); x: (y,z); y: (x,z)"""
    n = len(P); f = dict(z=lambda u, v, w: (u, v, w), x=lambda u, v, w: (w, u, v), y=lambda u, v, w: (u, w, v))[achse]
    o = kern._mesh(name, [f(*p, a) for p in P]+[f(*p, b) for p in P], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], m, glatt=True)
    q = bmesh.new(); q.from_mesh(o.data); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(o.data); q.free(); return fase(o, r) if r else split(o, 30)
def rund(P, r, seg=5):
    P = [np.array(p, float) for p in P]; o = []
    for i, p in enumerate(P):
        a, b = P[i-1]-p, P[(i+1) % len(P)]-p; la, lb = np.linalg.norm(a), np.linalg.norm(b); q = min(r, la*.45, lb*.45); A, B = p+a/la*q, p+b/lb*q
        o += [tuple((1-t)**2*A+2*t*(1-t)*p+t*t*B) for t in np.linspace(0, 1, seg+1)]
    return o
def ohne(o, *W, m=None):              # boolean difference, baked; W's own material lands on the new faces
    for q in [q for q in o.modifiers if q.type in ('EDGE_SPLIT', 'WEIGHTED_NORMAL')]: o.modifiers.remove(q)
    bohren(o, *W); q = fest(o)
    for w in W: bpy.data.objects.remove(w)
    return split(q)
def halb(o, y, m, vorn=False):        # keeps the back half (y > cut) or the front half
    for q in [q for q in o.modifiers if q.type in ('EDGE_SPLIT', 'WEIGHTED_NORMAL')]: o.modifiers.remove(q)
    c = schnitt(o, (0, y, 0), (0, 1 if vorn else -1, 0), m, gr=30.); q = fest(o); bpy.data.objects.remove(c); return split(q)
def kopie(o): q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); return q
def teilt(me, n, name='kopie'):       # n objects that share one mesh
    O = []
    for i in range(n): o = bpy.data.objects.new(name+str(i), me); bpy.context.scene.collection.objects.link(o); O.append(o)
    return O
def verbinde(obs, name='teil'):
    obs = [fest(o) if (o.type != 'MESH' or len(o.modifiers)) else o for o in obs]
    with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
    o = obs[0]; o.name = name; o.data.transform(o.matrix_world); o.matrix_world = Matrix(); return o
def setze(o, X): o.data.vertices.foreach_set('co', np.asarray(X, 'f4').reshape(-1)); o.data.update()
def zeigen(o, paare):                 # [(frame, visible)]
    for q in (o if isinstance(o, (list, tuple)) else [o]):
        for f, v in paare: q.hide_render = not v; q.keyframe_insert('hide_render', frame=f)
def schrift(tx, h, m, loc=(0, 0, 0), tief=.01, rot=(pi/2, 0, 0)):
    c = bpy.data.curves.new('txt', 'FONT'); c.body = tx; c.font = bpy.data.fonts.load(SCHRIFT); c.size = h; c.extrude = tief; c.align_x = 'CENTER'; c.align_y = 'CENTER'; o = bpy.data.objects.new('txt', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o.rotation_euler = rot; o.location = loc; return o
def tropfenform(r=1., n=20):          # drop outline, tip up, round part centred on 0
    a0 = math.radians(48); P = [(r*math.cos(a), r*math.sin(a)) for a in np.linspace(a0, -pi-a0, n)]; sp = (0, r/math.sin(a0)*1.18); L = P[-1]; R = P[0]
    q = lambda A, B, t: tuple((np.array(A)*(1-t)+np.array(B)*t)*np.array([1-.22*math.sin(pi*t), 1])); return [q(L, sp, t) for t in (0.25, .5, .75)][:0]+P+[q(L, sp, t) for t in (.3, .6, .85)]+[sp]+[q(R, sp, t) for t in (.85, .6, .3)]
def sprung(cam, f, N, K, lens, K2=None):   # hard cut inside a shot
    z = cam.constraints[0].target; a, b = Vector(K[0]), Vector(K[1]); a2, b2 = (Vector(K2[0]), Vector(K2[1])) if K2 else (a+(b-a)*.12, b)
    for o, was, v0, v1 in ((cam, 'location', a, a2), (z, 'location', b, b2), (cam.data, 'lens', lens, lens)):
        setattr(o, was, v0); o.keyframe_insert(was, frame=f); setattr(o, was, v1); o.keyframe_insert(was, frame=N)
        for c in kurven(o):
            if c.data_path == was:
                for q in c.keyframe_points:
                    if abs(q.co.x-(f-1)) < .5: q.interpolation = 'CONSTANT'
                    elif q.co.x >= f-.5: q.interpolation = 'SINE'
# ================================================================= printer
SLOT = (1.22, .28, .70)               # half width, z0, z1
SCHRAEG = math.atan2(.55, .50)        # slope of the control panel
def selbst(n, farbe, st=1.):           # self-lit screen colour, keeps its saturation
    neu = n not in kern._M; m = mat(n, farbe, .6, leucht=st)
    if neu: p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Base Color'].default_value = (.01, .01, .01, 1); p.inputs['Specular IOR Level'].default_value = .15
    return m
def anzeige(zustaende):
    """display on the slanted panel. zustaende = [(frame, 'druckt'|farbe)]: a colour blinks from its frame on. Returns objects in panel coordinates (x right, y up, z out)"""
    O = []; w, h = .46, .30; rahmen = box((2*w+.10, 2*h+.10, .03), (0, 0, .012), schwarzglas(), .03); hg = lambda n, c, s=1.0: prisma(rund([(-w, -h), (w, -h), (w, h), (-w, h)], .05), .028, .032, selbst(n, c, s), name=n); O += [rahmen]
    tr = lambda c, s, n: prisma([(x, y-.05) for x, y in tropfenform(.150)], .033, .040, selbst(n, c, s), name=n)
    bis = [z[0] for z in zustaende[1:]]+[10**5]
    for (f0, art), f1 in zip(zustaende, bis):
        if art == 'druckt':
            a = hg('anz_hell', '#cfe8fb', .9); b = prisma(rund([(-.13, -.10), (.13, -.10), (.13, .20), (-.13, .20)], .02), .033, .037, mat('anz_blatt', '#ffffff', .5, leucht=1.3)); z = [box((.18, .022, .004), (0, .14-.05*i, .040), mat('anz_text', '#30343c', .5), 0) for i in range(4)]; c = box((.72, .05, .004), (0, -.20, .035), mat('anz_leer', '#a9c3d6', .5, leucht=.4), 0); d = box((1, .05, .004), (0, -.20, .039), mat('anz_gruen', '#19b24b', .5, leucht=.8), 0)
            for f in range(1, 61, 3): q = min(1, .12+.03*f); d.scale.x = .72*q; d.location.x = -.36+.36*q; d.keyframe_insert('scale', frame=f); d.keyframe_insert('location', frame=f)
            zeigen([a, b, c, d]+z, ([(1, False)] if f0 > 1 else [])+[(f0, True)]+([(f1, False)] if f1 < 10**5 else [])); O += [a, b, c, d]+z
        else:
            a = [hg('anz_weiss', '#ffffff', 1.0), tr(FARBE[art], 1., 'anz_tr_'+art)]; b = [hg('anz_voll_'+art, FARBE[art], 1.), tr('#ffffff', 1.05, 'anz_tr_w')]
            fr = [f0+7*i for i in range(14)]; ein = lambda k: [(1, False)]+[(f, (i % 2 == k) and f < f1) for i, f in enumerate(fr) if f < f1+7]
            zeigen(b, ein(0)); zeigen(a, ein(1)); O += a+b
    return O
def papier(aus, breit=2.1, lang=2.97, z0=.50, ziel=.245, y0=-1.60, seed=3, rand=.20):
    """sheet with black text lines that comes out of the slot; aus(frame) = length outside the slot front"""
    rng = random.Random(seed); ns, nx = 60, 9; S = np.linspace(0, lang, ns); X = np.linspace(-breit/2, breit/2, nx); G = [(x, s, 0.) for s in S for x in X]; F = [(j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i) for j in range(ns-1) for i in range(nx-1)]; ni = len(F); s = rand
    while s < lang-.2:                                    # lines = rows of word blocks
        if rng.random() < .15: s += .10; continue
        x = -breit/2+.20; e = breit/2-.20-(rng.random() < .25)*rng.uniform(.3, 1.)
        while x < e-.05:
            w = min(rng.uniform(.08, .34), e-x); k = len(G)
            for q in (0, .25, .5, .75, 1): G += [(x+w*q, s, .006), (x+w*q, s+.040, .006)]
            F += [(k+2*i, k+2*i+2, k+2*i+3, k+2*i+1) for i in range(4)]; x += w+.045
        s += .095
    G = np.array(G); o = kern._mesh('papier', G, F, mat('blatt', '#ffffff', .75)); o.data.materials.append(mat('druckfarbe', '#101216', .6)); o.data.polygons.foreach_set('material_index', [0]*ni+[1]*(len(F)-ni))
    A = np.linspace(-3.2, 3.4, 200); zz = z0+(ziel-z0)*np.array([glatt(a/1.35) for a in A])+np.where(A > 1.75, -.10*(A-1.75)**2, 0); yy = y0-np.concatenate([[0], np.cumsum(np.sqrt(np.clip(np.diff(A)**2-np.diff(zz)**2, 1e-9, None)))])-A[0]; nz = np.gradient(yy, A); ny = -np.gradient(zz, A); L = np.hypot(ny, nz); ny, nz = -ny/L*np.sign(nz)*-1, np.abs(nz)/L
    def neu(f):
        a = aus(f)-G[:, 1]; wx = .012*np.sin(G[:, 0]*2.2+G[:, 1]*1.5); u = np.clip(a, 0, 1); setze(o, np.stack([G[:, 0], np.interp(a, A, yy)+G[:, 2]*np.interp(a, A, ny), np.interp(a, A, zz)+wx*u+G[:, 2]*np.interp(a, A, nz)], 1))
    jedesbild(neu); return o
def deckelprofil(d=0.): return [(-1.75+d, .97+d), (-1.75+d, 1.05+d*.4), (-1.25+d*.6, 1.60-d), (1.75-d, 1.60-d), (1.75-d, .97+d)]
def drucker(zustaende=((1, 'druckt'),), schacht=False, ablage=True, hohl=False):
    """closed white printer, origin = middle of the underside, front looks to -y. Returns dict g (group), unten, deckel (group hinged at the back), walzen"""
    a = prisma(rund([(-2.25, -1.75), (2.25, -1.75), (2.25, 1.75), (-2.25, 1.75)], .20, 8), .10, .95, weiss(), r=.045); hl = box((4.24, 3.24, .72), (0, 0, .55), innen(), .05)
    s = prisma(rund([(-SLOT[0], SLOT[1]), (SLOT[0], SLOT[1]), (SLOT[0], SLOT[2]), (-SLOT[0], SLOT[2])], .07), -2.2, -1.2, innen(), 'y')
    W = [hl, s]+([box((3.9, 2.9, .5), (0, 0, 1.0), innen(), .05)] if hohl else []); a = ohne(a, *W); U = [a, box((4.1, 3.1, .14), (0, 0, .06), dunkel(), .03), box((4.40, 3.40, .06), (0, 0, .96), innen(), 0) if not hohl else box((.01, .01, .01), (0, 1.5, .5), innen(), 0)]
    U.append(prisma(rund([(-SLOT[0]-.06, SLOT[1]-.06), (SLOT[0]+.06, SLOT[1]-.06), (SLOT[0]+.06, SLOT[2]+.06), (-SLOT[0]-.06, SLOT[2]+.06)], .11), -1.765, -1.70, hell(), 'y', name='lippe')); U[-1] = ohne(U[-1], prisma(rund([(-SLOT[0], SLOT[1]), (SLOT[0], SLOT[1]), (SLOT[0], SLOT[2]), (-SLOT[0], SLOT[2])], .07), -1.9, -1.6, hell(), 'y'))
    wz = [zyl(.035, 2.5, (0, -1.50, .635), stahl(), 'x', n=24)]+[rohr(.105, .034, .16, (x, -1.50, .635), mat('walze', '#5a626c', .8, relief=.3, korn=60), 'x', 32) for x in (-.85, -.3, .3, .85)]; wz = gruppe([w for w in wz], (0, -1.50, .635), 'walzen')
    if ablage: U += [box((2.36, 1.55, .05), (0, -2.12, .20), hell(), .02), box((.05, 1.45, .09), (-1.16, -2.14, .23), hell(), .02), box((.05, 1.45, .09), (1.16, -2.14, .23), hell(), .02)]
    d = prisma(rund(deckelprofil(), .10, 5), -2.25, 2.25, weiss(), 'x', r=.05, name='deckel'); D = []
    if hohl: d = ohne(d, box((4.1, 3.1, .62), (0, .08, 1.20), innen(), .04))
    if schacht: d = ohne(d, box((2.12, .56, .9), (0, -.40, 1.55), innen(), .03))
    e = gruppe([], (0, 0, 0), 'feld'); P = [box((2.5, .56, .02), (0, 0, .004), schwarzglas(), .05)]+anzeige(list(zustaende))+[zyl(.075, .03, (x, 0, .022), mat('taste', '#e8edf1', .4), n=32) for x in (-.98, -.74, .74)]+[zyl(.10, .035, (1.0, 0, .024), mat('starttaste', '#21c45a', .35, leucht=.25), n=32)]
    for q in P: q.parent = e
    e.rotation_euler = (SCHRAEG, 0, 0); e.location = (0, -1.50-.013, 1.325+.011)
    D = [d, e]+([] if schacht else [box((2.7, 1.9, .012), (0, .26, 1.602), hell(), .02), box((.6, .05, .03), (0, -.62, 1.605), hell(), .012)]); dg = gruppe(D, (0, 1.70, 1.0), 'deckelgruppe'); g = gruppe(U+[wz, dg], name='drucker'); return dict(g=g, unten=a, deckel=dg, walzen=wz, feld=e)
# ================================================================= cartridge
KB, KT, KH = .40, .35, .70            # width x, depth y, height z; underside of the nozzle plate at z = 0
def _pads(x, m=None):                 # flexible foil with gold contacts on the +x side
    O = [box((.006, .25, .36), (x, 0, .36), mat('folie', '#c9701e', .3, lack=.6), .003)]
    for i in range(5):
        for j in range(3): O.append(box((.006, .056, .042), (x+.005, -.078+.078*j, .22+.07*i), gold(), .0015))
    return O
def patrone(farbe, chip=False, kontakte=True, etikett=True):
    """closed cartridge as one object, origin underneath"""
    m = kst(farbe); O = [box((KB, KT, .54), (0, 0, .37), m, .03), box((KB+.016, KT+.016, .055), (0, 0, .668), mat('deckel_'+farbe, {'schwarz': '#2c3037', 'blau': '#0a36ad', 'rot': '#ad0f23', 'gelb': '#e6a200', 'weiss': '#c9d0d7'}[farbe], .32, lack=.3), .014), box((.24, .26, .12), (0, 0, .065), dunkel(), .015), box((.20, .10, .008), (0, 0, .004), gold(), 0), box((.16, .05, .03), (0, -.02, .705), mat('deckel_'+farbe), .01)]
    if kontakte: O += _pads(KB/2+.002)
    if etikett: O += [prisma(rund([(-.15, .20), (.15, .20), (.15, .56), (-.15, .56)], .025), -KT/2-.003, -KT/2+.001, mat('etikett', '#ffffff', .5), 'y'), prisma([(x, y+.355) for x, y in tropfenform(.068)], -KT/2-.007, -KT/2-.002, mat('etikett_'+farbe, FARBE[farbe] if farbe != 'weiss' else '#c3cbd3', .4), 'y')]
    return verbinde(O, 'patrone_'+farbe)
schnittflaeche = lambda: mat('schnittkunststoff', '#7d8a99', .5, relief=.1, korn=90, leucht=.0)
def patrone_schnitt():
    """black cartridge cut in the middle: back half with sponge, front half separate. Returns dict hinten, vorn, schwamm (update function), g"""
    sf = schnittflaeche(); m = kst('schwarz'); dk = mat('deckel_schwarz', '#2c3037', .32, lack=.3)
    def teile():
        k = ohne(box((KB, KT, .54), (0, 0, .37), m, .03), box((.356, .306, .60), (0, 0, .43), mat('innenwand', '#3a414b', .5), .012), box((.10, .08, .2), (0, 0, .10), mat('innenwand'), 0)); d = ohne(box((KB+.016, KT+.016, .055), (0, 0, .668), dk, .014), box((.05, .03, .2), (.09, 0, .69), dk, 0), box((.22, .02, .02), (-.02, 0, .695), dk, 0)); u = ohne(box((.24, .26, .12), (0, 0, .065), mat('duesenkopf', '#4a525e', .4), .015), box((.10, .08, .3), (0, 0, .07), mat('innenwand'), 0)); p = box((.20, .10, .010), (0, 0, .004), gold(), 0); s = box((.13, .10, .008), (0, 0, .124), stahl(), 0); r = [box((.012, .30, .10), (x, 0, .59), m, .002) for x in (-.09, .09)]
        return [k, d, u, p, s]+r
    H = [halb(o, .0005*i, sf) for i, o in enumerate(teile())]; V = [halb(o, .0005*i, sf, True) for i, o in enumerate(teile())]; q = box((.098, .036, .118), (0, .021, .064), tinte(), 0); q.data.polygons.foreach_set('use_smooth', [False]*6); H += [q]
    V += [prisma(rund([(-.15, .20), (.15, .20), (.15, .56), (-.15, .56)], .025), -KT/2-.003, -KT/2+.001, mat('etikett', '#ffffff', .5), 'y'), prisma([(x, y+.355) for x, y in tropfenform(.068)], -KT/2-.007, -KT/2-.002, mat('etikett_schwarz', FARBE['schwarz'], .4), 'y')]
    pad = _pads(KB/2+.002); H += pad; S, neu = schwamm(); h = gruppe(H+[S], name='hinten'); v = gruppe(V, name='vorn'); return dict(hinten=h, vorn=v, schwamm=neu, g=gruppe([h, v], name='schnittpatrone'), sf=sf)
def schwamm(b=.350, z0=.134, z1=.585, y0=.004, y1=.150, nx=190, nz=240, seed=4):
    """open-cell sponge: front face with real pores, ink climbs from below. neu(druck, dreh, tinte): druck 0..1 = pressed flat, dreh = wrung, tinte = fill height 0..1"""
    rg = np.random.RandomState(seed); X, Z = np.meshgrid(np.linspace(-b/2, b/2, nx), np.linspace(z0, z1, nz)); T = np.zeros_like(X)
    for r0, r1, n in ((.012, .020, 70), (.006, .012, 420), (.003, .006, 1500)):
        for _ in range(n):
            cx, cz, r = rg.uniform(-b/2, b/2), rg.uniform(z0, z1), rg.uniform(r0, r1); e = rg.uniform(.75, 1.3); i0, i1 = np.searchsorted(X[0], [cx-r*1.4, cx+r*1.4]); j0, j1 = np.searchsorted(Z[:, 0], [cz-r*1.4, cz+r*1.4]); q = ((X[j0:j1, i0:i1]-cx)*e)**2+((Z[j0:j1, i0:i1]-cz)/e)**2; T[j0:j1, i0:i1] = np.maximum(T[j0:j1, i0:i1], np.sqrt(np.clip(r*r-q, 0, None))*1.25)
    from scipy.ndimage import gaussian_filter; T = gaussian_filter(T, .7); wl = gaussian_filter(rg.normal(size=X.shape), 14); wl /= wl.std(); Y = y0+T+.0022*wl+.002; F = [(j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i) for j in range(nz-1) for i in range(nx-1)]
    R = [i for i in range(nx)]+[j*nx+nx-1 for j in range(1, nz)]+[(nz-1)*nx+i for i in range(nx-2, -1, -1)]+[j*nx for j in range(nz-2, 0, -1)]; v = np.stack([X, Y, Z], -1).reshape(-1, 3); k = len(v); H = v[R].copy(); H[:, 1] = y1; V = np.concatenate([v, H]); F += [(R[i], k+i, k+(i+1) % len(R), R[(i+1) % len(R)]) for i in range(len(R))]
    o = kern._mesh('schwamm', V, F, None); a = o.data.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); m = mat('schwamm', '#99a2ab', .8); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'farbe'; nt.links.new(at.outputs['Color'], p.inputs['Base Color']); o.data.materials.append(m)
    at2 = nt.nodes.new('ShaderNodeMath'); at2.operation = 'MULTIPLY_ADD'; at2.inputs[1].default_value = .6; at2.inputs[2].default_value = .22; nt.links.new(at.outputs['Fac'], at2.inputs[0]); nt.links.new(at2.outputs[0], p.inputs['Roughness'])
    t = np.concatenate([(T/.022).clip(0, 1).ravel(), np.zeros(len(H))]); w2 = np.concatenate([wl.ravel(), np.zeros(len(H))]); h = (V[:, 2]-z0)/(z1-z0); trocken = np.array(rgb('#b4bdc6')); nass = np.array(rgb('#14161b'))
    vorn = np.concatenate([np.ones(k), np.zeros(len(H))])
    def neu(druck=0., dreh=0., fuell=.5, dick=0.):
        hh = h; x = V[:, 0].copy(); y = V[:, 1].copy(); z = V[:, 2].copy(); mi = np.sin(pi*np.clip(hh, 0, 1)); q = 1-.42*druck+.02*dick
        x = x*(1-.36*dreh*mi**.8); fa = np.sin(26*hh+x*24)*mi; y = y-vorn*(.050*druck*mi*(1-(V[:, 0]/(b/2))**4)+.016*dick*mi+dreh*(.030*mi+.013*fa)); z = z0+(z-z0)*q+dreh*.10*x*mi; z = z0+(z-z0)*(1-.12*dreh)
        z += .004*druck*np.sin(hh*38)*mi
        setze(o, np.stack([x, y, z], 1)); g = 1/(1+np.exp(-(fuell-hh+.035*w2)*16)); c = (trocken*(1-g[:, None])+nass*g[:, None])*(1-.72*t[:, None]); a.data.foreach_set('color', np.c_[c, 1-.0*g].astype('f4').ravel())
    neu(); return o, neu
# ================================================================= money, spoon, jug, hook
def muenze_netz(r=.30, h=.075):
    a = dreh([(0, 0), (r*.95, 0), (r, h*.12), (r, h*.88), (r*.95, h), (r*.86, h), (r*.82, h*.82), (0, h*.82)], muenzgold(), 48); s = schrift('€', r*1.35, muenzgold(), (0, -r*.02, h*.84), h*.12, (0, 0, 0)); o = verbinde([a, s], 'muenze'); me = o.data; bpy.data.objects.remove(o); return me
def loeffel(m=None):
    """teaspoon (5 ml), bowl centre at the origin, rim at z = 0, handle towards +x; dm"""
    A, B, T_ = .235, .155, .095; nu, nv = 120, 33; V = []; L = 1.45
    for i in range(nu):
        x = -A+(A+L)*((i/(nu-1))**1.25); q = x/A
        w0 = B*math.sqrt(max(0, 1-q*q))*(1+.10*q) if q < 1 else 0; g = glatt((x-A*.62)/(A*.75)); ws = .030+.040*glatt((x-.75)/.6); 
        if x > L-.09: ws *= math.sqrt(max(.0, 1-((x-(L-.09))/.09)**2))
        w = max(w0*(1-g)+ws*g, w0 if q < .62 else 0); d = T_*max(0, 1-q*q)*(1-g) if q < 1 else 0; zc = .10*glatt((x-A*.7)/.55)-.05*glatt((x-.7)/.8)
        for j in range(nv): v = -1+2*j/(nv-1); V.append((x, v*max(w, .0006), zc-d*(1-v*v)+(.012*g*(1-v*v))))
    o = kern._mesh('loeffel', V, [(i*nv+j, i*nv+j+1, (i+1)*nv+j+1, (i+1)*nv+j) for i in range(nu-1) for j in range(nv-1)], m or mat('silber', '#dfe4e8', .13, 1.)); s = o.modifiers.new('dicke', 'SOLIDIFY'); s.thickness = .011; s.offset = 1; q = o.modifiers.new('sub', 'SUBSURF'); q.levels = q.render_levels = 1; return o
def loeffelsee(m=None):               # ink pool in the bowl: neu(level 0..1), level = height / depth
    A, B, T_ = .235, .155, .095; n = 64; ring_ = [.0, .02, .6, .93, 1.]; V0 = [(q, a) for q in ring_[1:] for a in np.linspace(0, 2*pi, n, endpoint=False)]; F = [((k-1)*n+i, (k-1)*n+(i+1) % n, k*n+(i+1) % n, k*n+i) for k in range(1, 4) for i in range(n)]+[tuple(range(n))]; F = [q[::-1] if len(q) == 4 else q for q in F]; o = kern._mesh('see', [(0, 0, 0)]*len(V0), F, m or tinte()); Q = np.array([v[0] for v in V0]); W = np.array([v[1] for v in V0])
    def neu(h, welle=0.):
        r = math.sqrt(max(1e-5, h)); x = A*r*Q*np.cos(W); y = B*r*Q*np.sin(W)*(1+.10*x/A); setze(o, np.stack([x, y, -T_*(1-h)+.004*(Q > .97)+.004+welle*.006*np.cos(Q*9)*(1-Q)], 1))
    neu(.02); return o, neu
def becher(H=1.75, R=.56, spiegel=1.55):
    """1 litre jug: clear wall, spout, handle, level marks without numbers"""
    n = 96; prof = [(0, 0), (.90, 0), (.98, .03), (1.0, .10), (1.02, .6), (1.04, .97), (1.06, 1.0), (1.02, 1.0), (.985, .97), (.96, .6), (.94, .12), (.90, .06), (0, .05)]; V = []
    for r, z in prof:
        for i in range(n): a = 2*pi*i/n; s = 1+.24*math.exp(-((((a-pi+pi) % (2*pi))-pi)/.26)**2)*glatt((z-.80)/.2); V.append((R*r*s*math.cos(a), R*r*s*math.sin(a), H*z))
    k = len(prof); o = kern._mesh('becher', V, [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)], klar('becherglas', '#fdfeff', .03, .9, '#c4dbe7')); split(o); hg = schlauch([(R*1.00, 0, H*.88), (R*1.50, 0, H*.86), (R*1.62, 0, H*.62), (R*1.45, 0, H*.32), (R*1.0, 0, H*.24)], .055, klar('becherglas')); st = []
    for i in range(1, 10):
        l = .30 if i % 5 else .5; P = [((R*1.03)*math.sin(a), (R*1.03)*math.cos(a), .12+i*(spiegel-.12)/9) for a in np.linspace(-l, l*.0+.02, 8)]; st.append(schlauch(P, .011, mat('strich', '#e8202e', .5, leucht=.3)))
    return gruppe([o, hg]+st, name='messbecher')
def angelhaken(m=None):
    """silver fishing hook in the yz plane: eye on top, bend towards +y, barb. Tip at (0, .62, .45), lowest point (0, .31, -.05)"""
    P = [(0, 0, 2.2), (0, 0, 1.4), (0, 0, .6), (0, .02, .28), (0, .14, .04), (0, .33, -.04), (0, .52, .05), (0, .62, .26), (0, .63, .55)]; m = m or stahl(); a = schlauch(P, .062, m, [1, 1, 1, 1, 1, 1, .95, .75, .05]); b = dreh([(0, .24), (.034, .10), (.002, 0)], m, 16, loc=(0, .60, .30)); b.rotation_euler = (pi*.80, 0, 0); bpy.ops.mesh.primitive_torus_add(major_radius=.14, minor_radius=.05, major_segments=40, minor_segments=14, location=(0, 0, 2.33), rotation=(pi/2, 0, 0)); c = bpy.context.object; c.data.polygons.foreach_set('use_smooth', [True]*len(c.data.polygons)); c.data.materials.append(m); return gruppe([a, b, c], name='haken')
# ================================================================= open printer with carriage
def klarpatrone(farbe, stand):
    """see-through cartridge with visible ink. Returns group and neu(tilt, wave) that moves the ink surface"""
    w, d = KB-.05, KT-.05; O = [box((KB-.02, KT-.02, .56), (0, 0, .36), klar('huelle', '#ffffff', .04, .75, '#bcd0dc'), .03), box((KB, KT, .07), (0, 0, .665), kst(farbe), .015), box((KB-.01, KT-.01, .05), (0, 0, .085), kst(farbe), .012), box((.2, .2, .07), (0, 0, .03), dunkel(), .01)]
    n = 14; X = np.linspace(-w/2, w/2, n); V = [(x, y, z) for z in (0, 1) for y in (-d/2, d/2) for x in X]; i = lambda z, y, x: z*2*n+y*n+x; F = []
    for x in range(n-1): F += [(i(0, 0, x), i(0, 0, x+1), i(1, 0, x+1), i(1, 0, x)), (i(0, 1, x+1), i(0, 1, x), i(1, 1, x), i(1, 1, x+1)), (i(1, 0, x), i(1, 0, x+1), i(1, 1, x+1), i(1, 1, x)), (i(0, 0, x+1), i(0, 0, x), i(0, 1, x), i(0, 1, x+1))]
    F += [(i(0, 1, 0), i(0, 0, 0), i(1, 0, 0), i(1, 1, 0)), (i(0, 0, n-1), i(0, 1, n-1), i(1, 1, n-1), i(1, 0, n-1))]; t = kern._mesh('fuellung', V, F, mat('fl_'+farbe, FARBE[farbe], .08, lack=1., leucht=.12 if farbe != 'schwarz' else 0), glatt=False); V = np.array(V); z0, z1 = .115, .62; O.append(t)
    def neu(kipp=0., welle=0., f=0):
        h = z0+(z1-z0)*stand+kipp*V[:, 0]/w*min(1, stand*3)+welle*np.sin(V[:, 0]/w*9+f*.8); Z = np.where(V[:, 2] > .5, np.clip(h, z0+.004, z1), z0); setze(t, np.c_[V[:, :2], Z])
    neu(); return gruppe(O, name='klar_'+farbe), neu
STAB = (.35, 1.08)                    # y, z of the guide rod
def offener_drucker():
    """printer without its front: wall section, rod, belt, carriage. Returns dict"""
    P = rund([(-1.75, .10), (-1.75, 1.05), (-1.25, 1.9), (1.75, 1.9), (1.75, .10)], .10, 5); a = prisma(P, -2.35, 2.35, weiss(), 'x', r=.05); sf = mat('schnittweiss', '#b7c4d1', .5); i = box((4.48, 3.26, 1.60), (0, 0, 1.0), mat('innenhell', '#dbe4ec', .6), .06); a = halb(ohne(a, i), -.85, sf); O = [a, box((4.3, 2.4, .14), (0, .4, .06), dunkel(), .03)]
    O += [zyl(.055, 4.5, (0, STAB[0], STAB[1]), stahl(), 'x', n=40), box((4.46, .05, .16), (0, .72, 1.52), mat('schiene', '#9aa7b4', .3, .8), .01)]                                 # rod, rail
    for x in (-2.02, 2.02): O += [box((.10, .34, .5), (x*1.075, STAB[0], STAB[1]), mat('lager', '#5b6673', .5), .02)]
    dz = 1.36; ry = .60; R = .13; rie = []                                                      # toothed belt on two pulleys (axis y)
    for x in (-1.95, 1.95): O += [zyl(R, .12, (x, ry, dz), mat('riemenrad', '#e9edf0', .4), 'y', n=40), zyl(.035, .3, (x, ry-.02, dz), stahl(), 'y', n=20)]
    O.append(box((.5, .42, .5), (1.95, ry+.38, dz), mat('motor', '#8b95a0', .35, .9), .06)); n = 40; bahn_ = [(x, ry, dz+R+.012) for x in np.linspace(-1.95, 1.95, n)]+[(1.95+(R+.012)*math.sin(q), ry, dz+(R+.012)*math.cos(q)) for q in np.linspace(.2, pi-.2, 8)]+[(x, ry, dz-R-.012) for x in np.linspace(1.95, -1.95, n)]+[(-1.95-(R+.012)*math.sin(q), ry, dz-(R+.012)*math.cos(q)) for q in np.linspace(.2, pi-.2, 8)]
    rm = mat('riemen', '#20242a', .6); L = len(bahn_); Pn = np.array(bahn_); V = np.concatenate([Pn+(0, -.045, 0), Pn+(0, .045, 0)]); b = kern._mesh('riemen', V, [(q, (q+1) % L, L+(q+1) % L, L+q) for q in range(L)], rm); s = b.modifiers.new('d', 'SOLIDIFY'); s.thickness = .022; O.append(b)
    za = teilt(box((.022, .09, .016), (0, 0, 0), rm, 0).data, 130, 'zahn'); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith('box') and o.data == za[0].data]
    def zaehne(x):
        for k, o in enumerate(za): u = (k*.06+(x % .06)) if k < 65 else 0; o.location = (-1.95+u, ry, dz-R+.006) if k < 65 else (-1.95+((k-65)*.06+((-x) % .06)), ry, dz+R-.006)
    O += [box((3.0, 1.0, .10), (0, .15, .30), mat('platte', '#3b434d', .6), .02)]+[box((.03, 1.0, .03), (-1.4+.2*k, .15, .36), mat('platte'), .008) for k in range(15)]       # platen with ribs
    O += [zyl(.10, 3.3, (0, .62, .42), mat('walze', '#5a626c', .8, relief=.3, korn=60), 'x', n=40)]
    for x, r in ((2.12, .24), (2.12, .13)): O.append(zahnrad(r, .06, (x, -.35 if r > .2 else -.02, .62), mat('zahnrad', '#f2f4f6' if r > .2 else '#ff8a1e', .4)))
    g = gruppe(O+za, name='offen'); m = mat('schlitten', '#a9b6c4', .4, lack=.15); b = 1.86; S = [box((b, .62, .10), (0, .05, .555), m, .02), box((b, .07, .60), (0, .27, .86), m, .02), box((b, .05, .13), (0, -.245, .65), m, .015), box((b*.9, .26, .24), (0, STAB[0]+.10, STAB[1]), m, .03)]+[box((.03, .50, .36), (-b/2+.015+k*(b-.03)/4, 0, .74), m, .01) for k in range(5)]+[box((1.5, .30, .10), (0, .0, .47), dunkel(), .02)]
    pn = []; T = {}
    for k, (fa, st) in enumerate((('schwarz', .92), ('blau', .0), ('rot', .85), ('gelb', .13))): p, neu = klarpatrone(fa, st); p.location = (-b/2+.015+(k+.5)*(b-.03)/4, 0, .60); T[fa] = (p, neu); pn.append(p)
    sg = gruppe(S+pn, name='schlitten'); ka = kern._mesh('flachkabel', [(0, 0, 0)]*80, [(2*q, 2*q+1, 2*q+3, 2*q+2) for q in range(39)], mat('flachkabel', '#e9eef2', .45)); ka.modifiers.new('d', 'SOLIDIFY').thickness = .012
    def fahre(x, dx=0.):                # carriage position
        sg.location.x = x; zaehne(x); q = np.linspace(0, 1, 40); x0, x1 = x+.6, 1.55; r = .16; Lg = 2.6; u = q*Lg; s1 = (Lg-pi*r+(x1-x0)*0)/2+(0); xm = min(2.05, (x0+x1+Lg-pi*r)/2); a1 = max(.02, xm-x0); X = np.where(u < a1, x0+u, np.where(u < a1+pi*r, xm+r*np.sin(np.clip((u-a1)/r, 0, pi)), xm-(u-a1-pi*r))); Z = np.where(u < a1, 1.30, np.where(u < a1+pi*r, 1.30+r-r*np.cos(np.clip((u-a1)/r, 0, pi)), 1.30+2*r)); Y = np.full(40, .44); setze(ka, np.stack([np.repeat(X, 2), np.repeat(Y, 2)+np.tile([-.09, .09], 40), np.repeat(Z, 2)], 1))
    fahre(0.); return dict(g=g, schlitten=sg, tinten=T, fahre=fahre, b=b)
def zahnrad(r, b, loc, m, n=None):
    n = n or int(r*110); P = []
    for i in range(n):
        for d, q in ((-.30, .90), (-.16, 1.08), (.16, 1.08), (.30, .90)): a = 2*pi*(i+d)/n; P.append((r*q*math.cos(a), r*q*math.sin(a)))
    o = prisma([(y, z) for y, z in P], -b/2, b/2, m, 'x', name='zahnrad'); o.location = loc; return o
