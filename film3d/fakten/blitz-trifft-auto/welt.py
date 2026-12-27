"""Night road, car, rain, lightning for 'blitz-trifft-auto'. Car frame in metres: front -Y, passenger side -X, floor z = 0, road z = BODEN.
The car stays at the origin, the land moves past it by weg(F); F = frame of the whole film (30 per second), so every shot shows the same night."""
from kern import *
import kern, os, sys, math, random, importlib.util, bpy
import numpy as np
from mathutils import Vector, Matrix, Euler
from scipy.interpolate import PchipInterpolator
PI = math.pi; CA = kern.W+'/blitz-trifft-auto/_teile'; os.makedirs(CA, exist_ok=True)
def _film(slug):
    n = 'film_'+slug.split('-')[0]
    if n not in sys.modules: sp = importlib.util.spec_from_file_location(n, f'{kern.HIER}/{slug}/film.py'); sys.modules[n] = m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    return sys.modules[n]
AB = lambda: _film('airbag-dreissig-millisekunden'); UE = lambda: _film('uebel-beim-lesen-im-auto')
BODEN = -.33; RR = .33; SITZX = .37; RY = (-1.68, 1.08); RX = .80
w01 = lambda x: (lambda q: q*q*(3-2*q))(min(1., max(0., x)))
def bahn(P):
    """smooth function of the frame through (frame, value or vector) points, held at both ends"""
    x = [p[0] for p in P]; y = np.array([np.atleast_1d(p[1]) for p in P], float); f = PchipInterpolator(x, y, axis=0); return lambda F: f(min(x[-1], max(x[0], F)))
# ================================================================= time: everything that changes per frame hangs on one list
TAKT = []; LICHT = []; FREI = {}; UHR = [lambda F: F, lambda F: 1.]          # UHR = running time and speed of rain and water (slow motion)
def takt_an(t):
    TAKT.clear(); LICHT.clear(); FREI.clear(); h = bpy.app.handlers.frame_change_pre; h.clear(); F0 = t.f0
    def lauf(sc, dg=None):
        sc.cycles.transparent_max_bounces = 64          # many clear puffs behind one another, else the steam turns black
        for fn in TAKT: fn(sc.frame_current+F0)
    h.append(lauf)
def netz(name, V, F, m, glatt=True): return kern._mesh(name, V, F, m, glatt)
def setze_co(o, V): o.data.vertices.foreach_set('co', np.asarray(V, 'f4').ravel()); o.data.update()
def unsichtbar(*O):
    for o in O: o.visible_camera = False; o.visible_shadow = False
    return O
# ================================================================= node helpers
def _nt(m): return m.node_tree.nodes, m.node_tree.links.new
def nd(nt, art, ein=None, **attr):
    n = nt.nodes.new('ShaderNode'+art)
    for k, v in attr.items(): setattr(n, k, v)
    for k, v in (ein or {}).items():
        if hasattr(v, 'links'): nt.links.new(v, n.inputs[k])
        else: n.inputs[k].default_value = v
    return n
def ma(nt, op, a, b=0.): return nd(nt, 'Math', {0: a, 1: b}, operation=op).outputs[0]
def rng_(nt, x, a, b, c=0., d=1., weich=True): return nd(nt, 'MapRange', {0: x, 1: a, 2: b, 3: c, 4: d}, interpolation_type='SMOOTHSTEP' if weich else 'LINEAR').outputs[0]
def regler(nt, name, wert=0.): n = nt.nodes.new('ShaderNodeValue'); n.name = name; n.outputs[0].default_value = wert; FREI.setdefault(name, []).append(n.outputs[0]); return n.outputs[0]
def stelle(name, v):
    for s in FREI.get(name, []): s.default_value = v
NEBEL = (.058, .078, .105)
def nebel(m, weite=75.):
    """cheap mist: far things fade into the colour of the sky, brighter while lightning is up"""
    if 'nebel' in m: return m
    m['nebel'] = 1; nt = m.node_tree; out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); alt = out.inputs[0].links[0].from_socket; d = nd(nt, 'CameraData').outputs['View Distance']; f = ma(nt, 'SUBTRACT', 1., ma(nt, 'EXPONENT', ma(nt, 'DIVIDE', d, -weite))); fl = regler(nt, 'nebelhell', 1.)
    e = nd(nt, 'Emission', {0: (*NEBEL, 1), 1: fl}); x = nd(nt, 'MixShader', {0: f, 1: alt, 2: e.outputs[0]}); nt.links.new(x.outputs[0], out.inputs[0]); return m
def leucht(name, farbe, kraft, weich=0., nur_kamera=False):
    """emission; weich > 0: soft halo, bright in the middle and clear at the rim"""
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nd(nt, 'OutputMaterial'); k = regler(nt, name, kraft); e = nd(nt, 'Emission', {0: (*rgb(farbe), 1), 1: k})
    if weich:
        lw = nd(nt, 'LayerWeight', {0: .5}); a = ma(nt, 'POWER', ma(nt, 'SUBTRACT', 1., lw.outputs['Facing']), weich); g = nd(nt, 'NewGeometry'); a = ma(nt, 'MULTIPLY', a, ma(nt, 'SUBTRACT', 1., g.outputs['Backfacing'])); e2 = nd(nt, 'Emission', {0: (*rgb(farbe), 1), 1: ma(nt, 'MULTIPLY', a, k)}); s = nd(nt, 'AddShader', {0: e2.outputs[0], 1: nd(nt, 'BsdfTransparent').outputs[0]}); nt.links.new(s.outputs[0], out.inputs[0])
    else: nt.links.new(e.outputs[0], out.inputs[0])
    m.cycles.emission_sampling = 'NONE'; kern._M[name] = m; return m
# ================================================================= numpy meshes
def roehre(P, R, k=6):
    """tube around points P with radius R per point"""
    P = np.asarray(P, float); R = np.broadcast_to(np.asarray(R, float), (len(P),)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-9; u = np.cross(T, [.31, .22, .93]); u /= np.linalg.norm(u, axis=1)[:, None]+1e-9; v = np.cross(T, u); a = np.linspace(0, 2*PI, k, endpoint=False)
    V = P[:, None]+R[:, None, None]*(np.cos(a)[None, :, None]*u[:, None]+np.sin(a)[None, :, None]*v[:, None]); n = len(P); i = np.arange(n-1)[:, None]*k; j = np.arange(k)[None]; F = np.stack([i+j, i+(j+1) % k, i+k+(j+1) % k, i+k+j], -1).reshape(-1, 4); return V.reshape(-1, 3), F
def zusammen(L):
    V, F, n = [], [], 0
    for v, f in L: V.append(v); F += [tuple(q) for q in (np.asarray(f)+n)]; n += len(v)
    return np.concatenate(V), F
def okta(n, r=1.): v = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], float)*r; f = np.array([(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]); return v, (f[None]+np.arange(n)[:, None, None]*6).reshape(-1, 3)
# ================================================================= the night
def himmel(staerke=1.):
    w = bpy.data.worlds.new('nacht'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); tc = nd(nt, 'TexCoord').outputs['Generated']; z = nd(nt, 'SeparateXYZ', {0: tc}).outputs[2]
    n = nd(nt, 'TexNoise', {'Vector': nd(nt, 'Mapping', {0: tc, 3: (1, 1, 2.6)}).outputs[0], 'Scale': 2.6, 'Detail': 6, 'Roughness': .58, 'Distortion': .5}).outputs[0]; wolke = rng_(nt, n, .36, .68, .35, 1.7); hoch = rng_(nt, z, -.02, .75, 1.35, .42); s = ma(nt, 'MULTIPLY', ma(nt, 'MULTIPLY', wolke, hoch), regler(nt, 'himmel', 1.))
    b = nd(nt, 'Background', {0: (*NEBEL, 1), 1: s}); nt.links.new(b.outputs[0], nd(nt, 'OutputWorld').inputs[0]); return w
def sonne(name, richtung, farbe, kraft, winkel=.2): d = bpy.data.lights.new(name, 'SUN'); d.energy = kraft; d.color = farbe; d.angle = winkel; o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o); o.rotation_euler = Vector(richtung).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = name == 'blitzlicht'; return o
def flaechenlicht(p, z, gr, w, farbe, name='licht'):
    from common import area; o = area(Vector(p), Vector(z), gr, w, farbe, name); o.visible_camera = False; o.visible_glossy = name == 'kantenlicht'; o.visible_transmission = False; return o
def asphalt():
    """wet asphalt: stones, worn white lines, puddles that mirror and ring under the drops"""
    if 'asphalt_nass' in kern._M: return kern._M['asphalt_nass']
    m = mat('asphalt_nass', '#2a2e33', .3); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); g = nd(nt, 'TexCoord').outputs['Object']; xyz = nd(nt, 'SeparateXYZ', {0: g}).outputs; x = xyz[0]
    n1 = nd(nt, 'TexNoise', {'Vector': g, 'Scale': .75, 'Detail': 3, 'Roughness': .45}).outputs[0]; spur = ma(nt, 'ADD', nd(nt, 'MapRange', {0: ma(nt, 'ABSOLUTE', ma(nt, 'SUBTRACT', ma(nt, 'ABSOLUTE', x), .8)), 1: 0, 2: .55, 3: .085, 4: 0.}).outputs[0], n1); pf = rng_(nt, spur, .525, .60); FREI_ = pf
    st = nd(nt, 'TexVoronoi', {'Vector': g, 'Scale': 95.}); fein = nd(nt, 'TexNoise', {'Vector': g, 'Scale': 38., 'Detail': 4}).outputs[0]; trocken = ma(nt, 'SUBTRACT', 1., pf)
    ring = []
    for i, sc in enumerate((5.5, 8.5)):          # rings under the drops: every cell has its own time
        v = nd(nt, 'TexVoronoi', {'Vector': nd(nt, 'Mapping', {0: g, 1: (i*3.3, i*1.7, 0)}).outputs[0], 'Scale': sc}, voronoi_dimensions='2D'); q = nd(nt, 'SeparateColor', {0: v.outputs['Color']}).outputs[0]; ph = ma(nt, 'FRACT', ma(nt, 'ADD', ma(nt, 'MULTIPLY', regler(nt, 'ringzeit'), .06), q)); d = ma(nt, 'SUBTRACT', v.outputs['Distance'], ma(nt, 'MULTIPLY', ph, .5)); welle = ma(nt, 'MULTIPLY', ma(nt, 'SINE', ma(nt, 'MULTIPLY', d, 55.)), ma(nt, 'EXPONENT', ma(nt, 'MULTIPLY', ma(nt, 'MULTIPLY', d, d), -220.))); ring.append(ma(nt, 'MULTIPLY', welle, ma(nt, 'SUBTRACT', 1., ph)))
    hoehe = ma(nt, 'ADD', ma(nt, 'MULTIPLY', trocken, ma(nt, 'ADD', ma(nt, 'MULTIPLY', st.outputs['Distance'], -.55), ma(nt, 'MULTIPLY', fein, 1.1))), ma(nt, 'MULTIPLY', ma(nt, 'MULTIPLY', pf, ma(nt, 'ADD', ring[0], ring[1])), .17)); b = nd(nt, 'Bump', {'Strength': .75, 'Distance': .0065, 'Height': hoehe}); nt.links.new(b.outputs[0], p.inputs['Normal'])
    nt.links.new(rng_(nt, pf, 0, 1, .27, .025), p.inputs['Roughness']); p.inputs['IOR'].default_value = 1.6
    kante = lambda c, w: rng_(nt, ma(nt, 'ABSOLUTE', ma(nt, 'SUBTRACT', x, c)), w-.012, w+.012, 1., 0.); y = xyz[1]; strich = rng_(nt, ma(nt, 'ABSOLUTE', ma(nt, 'SUBTRACT', ma(nt, 'FLOORED_MODULO', y, 10.), 5.)), 1.98, 2.02, 1., 0.); linien = ma(nt, 'MAXIMUM', kante(-1.55, .06), ma(nt, 'MAXIMUM', kante(4.95, .06), ma(nt, 'MULTIPLY', kante(1.70, .06), strich))); abrieb = rng_(nt, fein, .30, .46); lin = ma(nt, 'MULTIPLY', linien, abrieb)
    c = nd(nt, 'Mix', {0: st.outputs['Distance'], 6: (.030, .034, .040, 1), 7: (.060, .066, .074, 1)}, data_type='RGBA').outputs[2]; c = nd(nt, 'Mix', {0: pf, 6: c, 7: (.012, .015, .019, 1)}, data_type='RGBA').outputs[2]; c = nd(nt, 'Mix', {0: lin, 6: c, 7: (.55, .58, .60, 1)}, data_type='RGBA').outputs[2]; nt.links.new(c, p.inputs['Base Color']); return nebel(m)
def _ast(rng, L, p, d, l, r, tiefe, spitzen):
    P = [p]; q = np.array(p, float); d = np.array(d, float)
    for i in range(5): d = d+rng.normal(0, .16, 3)+np.array([0, 0, .05]); d /= np.linalg.norm(d); q = q+d*l/5; P.append(q.copy())
    L.append(roehre(P, np.linspace(r, r*.45, 6), 6 if tiefe < 2 else 4))
    if tiefe >= 2: spitzen += P[2:]; 
    if tiefe < 3:
        for k in range(4 if tiefe == 0 else 3): i = rng.integers(2, 6); a = rng.uniform(0, 2*PI); e = d*.55+np.array([math.cos(a), math.sin(a), rng.uniform(.0, .5)])*.75; _ast(rng, L, P[i], e/np.linalg.norm(e), l*rng.uniform(.5, .72), r*.5, tiefe+1, spitzen)
def baum_netz(seed, h=7., blatt=.13, je=26):
    rng = np.random.default_rng(seed); L = []; S = []; _ast(rng, L, (0, 0, 0), (0, 0, 1), h*.42, .17, 0, S); V, F = zusammen(L); o = netz('stamm', V, F, nebel(mat('rinde', '#2d2b29', .8, relief=.5, korn=9)))
    S = np.array(S); c = np.repeat(S, je, 0)+rng.normal(0, .26, (len(S)*je, 3)); u = rng.normal(0, 1, c.shape); u /= np.linalg.norm(u, axis=1)[:, None]; v = np.cross(u, rng.normal(0, 1, c.shape)); v /= np.linalg.norm(v, axis=1)[:, None]; g = blatt*rng.uniform(.6, 1.2, (len(c), 1)); Q = np.stack([c-u*g, c+v*g*.45, c+u*g, c-v*g*.45], 1).reshape(-1, 3)
    l = netz('laub', Q, np.arange(len(Q)).reshape(-1, 4), nebel(mat('laub', '#3b4742', .42, fleck=.4, korn=2.)), False); return [o, l]
def grasbueschel(seed, n=1500, x0=0, x1=3.6, y=20.):
    rng = np.random.default_rng(seed); c = np.stack([x0+(x1-x0)*rng.random(n)**1.4, rng.random(n)*y, np.zeros(n)], 1); V, F = [], []
    for i, p in enumerate(c):
        for k in range(7): a = rng.uniform(0, 2*PI); h = rng.uniform(.10, .34); w = np.array([math.cos(a), math.sin(a), 0]); s = np.array([-w[1], w[0], 0])*.006; b = p+w*rng.uniform(0, .05); j = len(V); V += [b-s, b+s, b+w*h*.22+(0, 0, h*.6)-s*.7, b+w*h*.22+(0, 0, h*.6)+s*.7, b+w*h*.62+(0, 0, h)]; F += [(j, j+1, j+3, j+2), (j+2, j+3, j+4)]
    return V, F
def land(t, weg, baeume=True, bucht=None, y0=-150, y1=60, seed=3):
    """road, verge, rail, posts, trees; the group moves by weg(F) towards +Y"""
    O = []; d0, d1 = float(weg(t.f0)), float(weg(t.f1)); a, b = y0-d1, y1-d0; rng = random.Random(seed); as_ = asphalt(); hin = lambda d, p, r=0, g=1.: (lambda o: (bpy.context.scene.collection.objects.link(o), setattr(o, 'location', p), setattr(o, 'rotation_euler', (0, 0, r)), setattr(o, 'scale', (g,)*3), O.append(o), o)[5])(bpy.data.objects.new(d.name, d))
    O.append(netz('strasse', [(-2.0, a, 0), (5.4, a, 0), (5.4, b, 0), (-2.0, b, 0)], [(0, 1, 2, 3)], as_, False)); gm = nebel(mat('boeschung', '#26302a', .8, relief=.9, korn=5, fleck=.5, fleck_farbe='#1c2320')); gras = nebel(mat('gras', '#35443b', .45, fleck=.5, korn=1.5))
    prof = lambda s: [(0, .0), (.25, -.03), (1.2, -.22), (2.4, -.10), (6, .25), (18, .9), (80, 2.5)] if s < 0 else [(0, 0), (.4, -.02), (1.6, -.05), (3, .2), (8, .9), (20, 2.), (90, 5.)]
    for s, x0 in ((-1, -1.98), (1, 5.38)): P = prof(s); Y = np.linspace(a, b, 60); V = [(x0+s*q, y, z+(.12*math.sin(y*.21+q) if q > 2 else 0)) for y in Y for q, z in P]; k = len(P); O.append(netz('wiese', V, [(i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j) for i in range(len(Y)-1) for j in range(k-1)], gm))
    V, F = grasbueschel(1); g1 = netz('gras1', V, F, gras, False); bpy.context.scene.collection.objects.unlink(g1)
    for y in np.arange(math.floor(max(a, -45-d1)/20)*20, min(b, 35-d0), 20.):
        if bucht is None or not (bucht[0]-22 < y < bucht[1]): hin(g1.data, (-2.1, y+20, -.06), PI)
        hin(g1.data, (5.5, y, -.05))
    # guard rail (W profile) on the far side
    rp = [(0, .75), (.035, .73), (.045, .69), (.0, .64), (.0, .60), (.045, .55), (.035, .51), (0, .49)]; ra = nebel(mat('leitplanke', '#8d969f', .38, .85, relief=.12, korn=8, fleck=.25)); k = len(rp); Y = np.arange(a, b, 4.); V = [(6.1-x, y, z) for y in Y for x, z in rp]; o = netz('planke', V, [(i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j) for i in range(len(Y)-1) for j in range(k-1)], ra); s_ = o.modifiers.new('d', 'SOLIDIFY'); s_.thickness = .004; O.append(o)
    pf = box((.07, .10, .95), (0, 0, 0), ra, .012); bpy.context.scene.collection.objects.unlink(pf); P1 = dreh([(0, 0), (.055, 0), (.05, .95), (.03, 1.0), (0, 1.0)], nebel(mat('pfosten', '#c9ced2', .5)), 14); P2 = box((.012, .085, .16), (-.0, 0, 0), nebel(mat('reflektor', '#e9eef2', .15, lack=1., leucht=.25)), .004); P3 = dreh([(.0535, .70), (.0540, .70), (.0525, .88), (.0520, .88)], nebel(mat('pfosten_s', '#15171a', .5)), 14)
    for q in (P1, P2, P3): bpy.context.scene.collection.objects.unlink(q)
    for y in Y[::1]: o = hin(pf.data, (6.16, y, .28)); m_ = o.modifiers.new('f', 'BEVEL'); m_.width = .012
    for y in np.arange(math.floor(a/25)*25+6, b, 25.):
        if bucht and bucht[0]-2 < y < bucht[1]+2: continue
        for q in (P1, P3): hin(q.data, (-2.55, y, -.05))
        hin(P2.data, (-2.55, y-.054, .74), PI/2)
    if bucht: O.append(netz('bucht', [(-7.6, bucht[0], .002), (-1.70, bucht[0]-6, .002), (-1.70, bucht[1]+6, .002), (-7.6, bucht[1], .002)], [(0, 1, 2, 3)], as_, False)); O.append(box((.14, bucht[1]-bucht[0], .14), (-7.6, sum(bucht)/2, .05), nebel(mat('bordstein', '#777d83', .6, relief=.3, korn=14, fleck=.3)), .02))
    wind = []
    if baeume:
        B = [baum_netz(i, 6.5+i) for i in range(3)]; [bpy.context.scene.collection.objects.unlink(o) for q in B for o in q]
        for y in np.arange(math.floor(a/7)*7, b, 7.):
            for s in (-1, 1):
                rng.seed(int(y*13+s)); x = -rng.uniform(5.2, 9.) if s < 0 else rng.uniform(8.2, 13.); yy = y+rng.uniform(-2.5, 2.5)
                if s < 0 and bucht and bucht[0]-9 < yy < bucht[1]+6: x -= 5.5
                for x_ in (x, x*1.0+s*rng.uniform(6, 14)): i = rng.randrange(3); r = rng.uniform(0, 6.28); g = rng.uniform(.8, 1.25); T = [hin(o.data, (x_, yy, .0), r, g) for o in B[i]]; wind.append((T, rng.uniform(0, 6), r))
        for i in range(9): r = rng.uniform(25, 60); x = rng.choice((-1, 1))*rng.uniform(70, 110); o = kugel(1, (x, rng.uniform(a, b), -5), nebel(mat('huegel', '#222b2a', .9), 60.), (r, r, r*.28), 3); O.append(o)
    g = bpy.data.objects.new('land', None); bpy.context.scene.collection.objects.link(g)
    for o in O: o.parent = g
    def lauf(F):
        g.location = (3.3 if bucht else 0, float(weg(F)), BODEN); stelle('ringzeit', UHR[0](F))          # in the lay-by the car stands beside the lane
        for T, ph, r in wind:
            q = .018+.013*math.sin(F*.09+ph)+.008*math.sin(F*.23+ph*2); e = Euler((q*math.cos(r), -q*math.sin(r), r))
            for o in T: o.rotation_euler = e
    TAKT.append(lauf); return g
def wassermat(name='tropfen', hell=.22):
    """drops: clear with a bright gleam (no slow refraction)"""
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); lw = nd(nt, 'LayerWeight', {0: .35}); g = nd(nt, 'BsdfGlossy', {0: (.9, .95, 1, 1), 1: .04}); e = nd(nt, 'Emission', {0: (.42, .52, .66, 1), 1: regler(nt, name, hell)}); a = nd(nt, 'AddShader', {0: g.outputs[0], 1: e.outputs[0]}); x = nd(nt, 'MixShader', {0: rng_(nt, lw.outputs['Facing'], 0, 1, .22, .95), 1: nd(nt, 'BsdfTransparent').outputs[0], 2: a.outputs[0]}); nt.links.new(x.outputs[0], nd(nt, 'OutputMaterial').inputs[0]); m.cycles.emission_sampling = 'NONE'; kern._M[name] = m; return m
def regen(t, mitte, gr, n=1500, wind=(.02, .03), lang=.20, dick=.0016, weg=None, kam=None, seed=5, auto=True, hell=.30, faktor=None):
    """streaks fall through a box, wrap around at its ends. tempo < 1 = slow motion; wagen speed pushes them back"""
    rng = np.random.default_rng(seed); X0 = rng.random((n, 3))*gr; m = wassermat('regen', hell); v3 = np.array([(1, 0, 0), (-.5, .87, 0), (-.5, -.87, 0)]); o = netz('regen', np.zeros((n*5, 3)), (np.array([(0, 1, 3), (1, 2, 3), (2, 0, 3), (1, 0, 4), (2, 1, 4), (0, 2, 4)])[None]+np.arange(n)[:, None, None]*5).reshape(-1, 3), m); o.visible_shadow = False; mi = np.array(mitte, float); gr = np.array(gr, float); s = rng.uniform(.6, 1.2, n)
    def lauf(F):
        tempo = UHR[1](F); fall = .29*tempo; Z = UHR[0](F); dy = float(weg(F)-weg(F-1)) if weg else 0; v = np.array([wind[0]*tempo, wind[1]*tempo+dy, -fall]); W = np.array([wind[0]*Z, wind[1]*Z+(float(weg(F)) if weg else 0), -.29*Z]); P = (X0+W) % gr-gr/2+mi; d = v/np.linalg.norm(v); L = lang*s*np.clip(np.linalg.norm(v)/.29, .28, 1.6); r = dick*s
        if auto: r = np.where((np.abs(P[:, 0]) < .95) & (P[:, 1] > -2.75) & (P[:, 1] < 2.0) & (P[:, 2] < np.where(P[:, 1] < -1.35, .75, 1.52)), 0, r)
        r = np.where(P[:, 2] < BODEN+.05, 0, r)
        if kam: k = np.array(kam(F)); r = r*np.clip((np.linalg.norm(P-k, axis=1)-.5)/.8, 0, 1)
        V = np.empty((n, 5, 3)); 
        for i in range(3): V[:, i] = P+v3[i]*r[:, None]
        V[:, 3] = P-d*(L*.55)[:, None]*(r > 0)[:, None]; V[:, 4] = P+d*(L*.45)[:, None]*(r > 0)[:, None]; setze_co(o, V.reshape(-1, 3))
    TAKT.append(lauf); return o
def spritzer(t, orte, normalen=None, n=130, periode=9, gr=1., weg=None, seed=8):
    """small crowns where drops land: orte(rng, n) -> points"""
    rng = np.random.default_rng(seed); k = 7; C = 80; P = np.stack([orte(rng, n) for _ in range(C)]); ph = rng.random(n); a = rng.uniform(0, 2*PI, (C, n, k)); q = rng.uniform(.5, 1.1, (C, n, k)); v, f = okta(n*k); o = netz('spritzer', np.zeros((n*k*6, 3)), f, wassermat('spritz', .5)); o.visible_shadow = False; pe = periode
    def lauf(F):
        z = UHR[0](F)/pe+ph; c = np.floor(z).astype(int); u = z-c; i = np.arange(n); p = P[c % C, i].copy(); A = a[c % C, i]; Q = q[c % C, i]
        if weg is not None: p[:, 1] += np.array([float(weg(F)-weg(F-u_*pe/max(.05, UHR[1](F)))) for u_ in u])
        s = u*periode/30.; r = (.004+Q*.34*s[:, None])*gr; h = (1.05*Q*s[:, None]-4.9*s[:, None]**2)*gr; w = np.where(h > -.002, .0032*gr*Q*(1-.5*u[:, None]), 0); X = p[:, None]+np.stack([r*np.cos(A), r*np.sin(A), np.maximum(h, 0)], -1); setze_co(o, (X[:, :, None]+v[None, None]*w[:, :, None, None]).reshape(-1, 3))
    TAKT.append(lauf); return o
# ================================================================= the car
NAMEN = ('glas', 'schwarz', 'f1', 'f2', 'f3', 'f4'); HOCH = lambda z: np.where(z < .95, z*1.05, .9975+(z-.95)*1.45)
RAUM = lambda P: np.stack([P[:, 1]*1.06, 1.15*(1.66-P[:, 0]), HOCH(P[:, 2])+BODEN], 1)
def teile_rechnen():
    """hull of the airbag film cut into real panels with gaps and separate panes; cached"""
    f = CA+'/teile5.npz'
    if os.path.exists(f): return dict(np.load(f))
    A = AB(); U = UE(); o = A.karosserie(None, True); me = o.data; n = len(me.vertices); P = np.empty(3*n); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); X = np.empty((n, 6))
    for i, k in enumerate(NAMEN): a = np.empty(n, 'f4'); me.attributes[k].data.foreach_get('value', a); X[:, i] = a
    F = [tuple(p.vertices) for p in me.polygons]; bpy.data.objects.remove(o); D = {}; vol = sum(np.dot(P[q[0]]-(1.9, 0, .8), np.cross(P[q[1]]-(1.9, 0, .8), P[q[2]]-(1.9, 0, .8))) for q in F); F = [q[::-1] for q in F] if vol < 0 else F; bogen = lambda P: np.maximum(np.min([np.hypot(P[:, 0]-q, P[:, 2]-.30) for q in (.72, 3.12)], 0)-.352, .52-np.abs(P[:, 1])); P, F, X = U._kappen(P, F, X, bogen(P)); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    def ab(nm, T): D[nm+'_P'], D[nm+'_F'], D[nm+'_X'] = RAUM(T[0]), T[1], T[2]
    G = U._kappen(P, F, X, X[:, 0]+.006); T, K, Y = G; e = np.concatenate([K[:, :2], K[:, 1:]]); _, c = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(T),)*2), directed=False); R = RAUM(T)
    for i in range(c.max()+1):
        q = c == i
        if q.sum() < 30: continue
        m = R[q].mean(0); nm = 'glas_vorn' if abs(m[0]) < .3 and m[1] < 0 else 'glas_heck' if abs(m[0]) < .3 else 'glas_'+('v' if m[1] < .2 else 'h')+('R' if m[0] < 0 else 'L'); neu = np.cumsum(q)-1; k = neu[K[q[K[:, 0]]]]; D[nm+'_P'], D[nm+'_F'], D[nm+'_X'] = R[q], k, Y[q]
    W = U._kappen(P, F, X, -X[:, 0]); ab('innen', W); g = .0032; halb = lambda T, w: U._kappen(T[0], T[1], T[2], w(T))
    R = halb(W, lambda T: -T[2][:, 2]-g); R = halb(R, lambda T: -T[2][:, 3]-g); ab('rumpf', halb(R, lambda T: -T[2][:, 4]-g)); ab('haube', halb(W, lambda T: T[2][:, 4]-g))
    for nm, i in (('tv', 2), ('th', 3)):
        Q = halb(W, lambda T: T[2][:, i]-g)
        for s, z in ((-1, 'R'), (1, 'L')): ab(nm+z, halb(Q, lambda T: s*T[0][:, 1]))
    np.savez(f, **D); print({k: v.shape for k, v in D.items() if k.endswith('_P')}); return D
def blech(D, nm, m, dick=.007, innen=False, off=-1.):
    o = netz(nm, D[nm+'_P'], D[nm+'_F'], m)
    for i, k in enumerate(NAMEN): a = o.data.attributes.new(k, 'FLOAT', 'POINT'); a.data.foreach_set('value', D[nm+'_X'][:, i].astype('f4'))
    s = o.modifiers.new('dick', 'SOLIDIFY'); s.thickness = dick; s.offset = off; s.use_even_offset = False
    if innen: o.data.materials.append(innen); s.material_offset = 1; s.material_offset_rim = 1
    return o
def lack(farbe='#d3140f', name=''):
    """car paint of the airbag film with drops as relief; alpha follows the value 'roentgen'"""
    n = 'autolack'+name
    if n in kern._M: return kern._M[n]
    m = AB().autolack(farbe); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); g = nd(nt, 'TexCoord').outputs['Object']; v = nd(nt, 'TexVoronoi', {'Vector': g, 'Scale': 62., 'Randomness': 1.}); q = nd(nt, 'SeparateColor', {0: v.outputs['Color']}).outputs[0]; h = ma(nt, 'MULTIPLY', rng_(nt, v.outputs['Distance'], .06, .30, 1., 0.), rng_(nt, q, .45, .6)); b = nd(nt, 'Bump', {'Strength': .8, 'Distance': .0035, 'Height': h}); nt.links.new(b.outputs[0], p.inputs['Normal']); nt.links.new(b.outputs[0], p.inputs['Coat Normal']); p.inputs['Metallic'].default_value = .25
    if name == '_x': nt.links.new(regler(nt, 'roentgen', 1.), p.inputs['Alpha'])
    m.name = n; kern._M[n] = m; kern._M.pop('autolack', None); return m
def scheibenmat(name='scheibe', tropfen=1., ton=.80):
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); g = nd(nt, 'TexCoord').outputs['Object']; H = None
    for sc in (55., 120.): v = nd(nt, 'TexVoronoi', {'Vector': g, 'Scale': sc}); q = nd(nt, 'SeparateColor', {0: v.outputs['Color']}).outputs[0]; h = ma(nt, 'MULTIPLY', rng_(nt, v.outputs['Distance'], .05, .34, 1., 0.), rng_(nt, q, .55, .7)); H = h if H is None else ma(nt, 'ADD', H, h)
    b = nd(nt, 'Bump', {'Strength': tropfen, 'Distance': .005, 'Height': H}); fr = nd(nt, 'Fresnel', {'IOR': 1.45, 'Normal': b.outputs[0]}).outputs[0]; gl = nd(nt, 'BsdfGlossy', {0: (1, 1, 1, 1), 1: .02, 'Normal': b.outputs[0]}); T = nd(nt, 'Mix', {0: ma(nt, 'MULTIPLY', H, .55*tropfen), 6: (ton*.93, ton*.98, ton, 1), 7: (.42, .47, .54, 1)}, data_type='RGBA').outputs[2]; tr = nd(nt, 'BsdfTransparent', {0: T}); x = nd(nt, 'MixShader', {0: ma(nt, 'MINIMUM', ma(nt, 'MULTIPLY', fr, 1.2), .8), 1: tr.outputs[0], 2: gl.outputs[0]}); nt.links.new(x.outputs[0], nd(nt, 'OutputMaterial').inputs[0]); kern._M[name] = m; return m
def reifen_netz():
    a = np.linspace(-1, 1, 96); w = .098; X = a*w*(1.05); ab = np.abs(a); r = np.where(ab < .80, RR-.004*(ab/.8)**3, 0); P = []
    prof = PchipInterpolator([0, .80, .88, .95, .99, 1.0], [RR, RR-.004, RR-.018, RR-.045, RR-.075, .222]); xx = PchipInterpolator([0, .80, .88, .95, .99, 1.0], [0, .082, .096, .106, .104, .088]); r = prof(ab); x = np.sign(a)*xx(ab); N = 64*9; ph = np.arange(N)/9.; V = np.empty((N, 96, 3)); R = np.empty((N, 96))
    for i in range(N):
        q = r.copy(); u = ph[i] % 1
        for c in (.026, .054): q -= np.where(np.abs(np.abs(x)-c) < .0042, .0075, 0)*(ab < .85)
        z = (np.abs(x) > .060) & (ab < .90) & (abs((u+.8*np.abs(x)/.09) % 1-.5) < .15); q -= np.where(z, .0065, 0); z = (np.abs(x) < .049) & (np.abs(x) > .032) & (abs((u*2+x/.05) % 1-.5) < .16); q -= np.where(z, .004, 0)
        q += np.where(np.abs(r-(RR-.050)) < .004, .0, 0); t = 2*PI*i/N; V[i, :, 0] = x+np.sign(x)*np.where((r < RR-.03) & (r > .24), .0010*math.sin(ph[i]*6*PI), 0); V[i, :, 1] = q*math.cos(t); V[i, :, 2] = q*math.sin(t)
    i = np.arange(N)[:, None]*96; i2 = ((np.arange(N)+1) % N)[:, None]*96; j = np.arange(95)[None]; return V.reshape(-1, 3), np.stack([i+j, i+j+1, i2+j+1, i2+j], -1).reshape(-1, 4)
def gummi():
    m = mat('reifengummi', '#17181a', .42, relief=.18, korn=120, fleck=.3, fleck_farbe='#222427'); return m
class Rad:
    """tyre with real tread, contact patch on the road, rim and brake disc. druck 1 = full, 0 = flat (rim sinks)"""
    def __init__(s, seite, y, i):
        A = AB(); s.s, s.i = seite, i; V, F = reifen_netz(); s.V = V; s.t = netz('reifen', V, F, gummi()); al = mat('felge_', '#aeb6bf', .25, 1., relief=.03, korn=40); O = [dreh([(.196, -.090), (.224, -.098), (.232, -.098), (.232, -.086), (.226, -.08), (.226, .08), (.232, .086), (.232, .098), (.224, .098), (.196, .090)], al, 80, achse='x')]
        q = seite
        for k in range(5):
            for d in (-.17, .17):
                a = 2*PI*k/5+.3+d*.0; ri = []
                for r, h, b in ((.03, .072, .022), (.10, .070, .012), (.17, .072, .011), (.212, .076, .015)): e = a+d*(r/.2)**.8; u = np.array((0, math.cos(e), math.sin(e))); v = np.array((0, -math.sin(e), math.cos(e))); ri.append(A.oval(u*r+np.array((q*h, 0, 0)), v, (1, 0, 0), b, .011, 3, 12))
                O.append(A.loft(ri, al, 'speiche', sub=1))
        O += [zyl(.052, .03, (q*.068, 0, 0), al, 'x', kante=.006, n=40), dreh([(.055, -.006), (.150, -.006), (.150, .006), (.055, .006)], mat('bremse', '#5d6369', .35, 1.), 60, 'scheibe', (q*.015, 0, 0), 'x'), dreh([(0, -.01), (.20, -.01), (.20, .01), (0, .01)], mat('radinnen', '#0d0e10', .8), 48, 'innen', (-q*.03, 0, 0), 'x')]
        for k in range(5): a = 2*PI*k/5+.93; O.append(zyl(.0085, .02, (q*.076, .034*math.cos(a), .034*math.sin(a)), 'dunkelstahl', 'x', n=6))
        s.dreh = gruppe(O, name='dreh'); s.g = gruppe([s.t, s.dreh], name='rad'); s.g.location = (seite*RX, y, BODEN+RR)
    def stelle(s, winkel, druck=1., steht=False):
        c, n = math.cos(winkel), math.sin(winkel); V = s.V; y = V[:, 1]*c-V[:, 2]*n; z = V[:, 1]*n+V[:, 2]*c; x = V[:, 0].copy(); ab = .006+(1-druck)*.082; s.g.location.z = BODEN+RR-ab; zb = -(RR-ab); r = np.hypot(y, z); tief = np.clip(-z/np.maximum(r, 1e-6), 0, 1); q = np.clip((zb+.055*(1-druck)+.02-z)/.09, 0, 1)
        beul = tief**8*np.clip((r-.225)/.05, 0, 1)*np.clip((RR-.004-r)/.03, 0, 1); x += np.sign(x)*beul*(.007+.050*(1-druck)); flach = zb+(z-zb)*0
        rz = np.minimum(r, RR); h = (rz-.225)/(RR-.225); soll = -( .225+h*(RR-ab-.225)); z = np.where((z < 0) & (r > .225), np.where(tief > .55, z*(1-tief**10)+np.maximum(soll*tief, zb)*tief**10, z), z); z = np.maximum(z, zb+(RR-r).clip(0, .008)*.8); setze_co(s.t, np.stack([x, y, z], 1)); s.dreh.rotation_euler = (winkel, 0, 0)
def scheinwerfer(teile):
    gl = leucht('lampe', '#fff3dc', 9.); kl = scheibenmat('lampenglas', .5, 1.); sw = M('plastik_schwarz'); ch = mat('chrom', '#dfe4e9', .1, 1.)
    for s in (-1, 1):
        g = lambda p, gr, m, n=4: teile.append(kugel(1., tuple(RAUM(np.array([p]))[0]), m, gr, n)); teile.append(kugel(1., (s*.520, -2.545, .205), sw, (.150, .052, .074), 4)); teile.append(kugel(1., (s*.520, -2.552, .205), kl, (.138, .062, .064), 4))
        for dx in (-.055, .055): teile.append(dreh([(0, 0), (.036, .0), (.036, .012), (0, .018)], gl, 32, 'linse', (s*.520+dx, -2.592, .205), 'y')); teile.append(dreh([(.036, -.004), (.047, -.004), (.047, .012), (.036, .008)], ch, 32, 'ring', (s*.520+dx, -2.592, .205), 'y'))
        teile.append(kugel(1., tuple(RAUM(np.array([(3.60, s*.60, .345)]))[0]), kl, (.07, .11, .038), 3)); r = mat('ruecklicht', '#a00810', .15, lack=1., leucht=1.6); g((.085, s*.66, .80), (.13, .10, .12), r)
    A = AB()
    for z in (.385, .425): teile.append(A.loft([A.oval(RAUM(np.array([(x, y, z)]))[0], (0, 1, 0), (0, 0, 1), .012, .008, 3, 12) for x, y in ((3.80, -.42), (3.872, -.25), (3.888, 0), (3.872, .25), (3.80, .42))], ch, 'grill'))
def innenraum():
    """interior of 'uebel beim Lesen im Auto', widened, plus door cards on both sides"""
    U = UE(); A = AB(); alt = U.armaturen; U.armaturen = lambda: alt(-.76, .76)
    try: O = U.innenraum()
    finally: U.armaturen = alt
    k = mat('tuerkarte', '#343a43', .7, relief=.35, korn=260); h = mat('armlehne', '#4a515b', .6, relief=.3, korn=300); ch = mat('griffchrom', '#d5dade', .16, 1.)
    for s in (-1, 1):
        O.append(box((.030, 1.20, .56), (s*.805, -.36, .345), k, .014, 'tuerkarte')); O.append(A.loft([A.oval((s*(.775-d), y, z), (1, 0, 0), (0, 0, 1), .032*q, .024*q, 3, 20) for y, z, q, d in ((-.70, .47, .5, -.01), (-.66, .475, 1, 0), (-.35, .455, 1.05, .005), (-.05, .445, 1, 0), (-.01, .44, .6, -.01))], h, 'lehne')); O.append(A.loft([A.oval((s*(.782-d), y, .565), (1, 0, 0), (0, 0, 1), .006, .011, 2.6, 14) for y, d in ((-.60, .0), (-.585, .020), (-.52, .024), (-.455, .020), (-.44, 0))], ch, 'tuergriff')); O.append(A.loft([A.oval((s*.786, y, .565), (0, 1, 0), (0, 0, 1), .085*q, .026*q, 2.6, 24) if 0 else A.oval((s*x, -.53, .565), (0, 1, 0), (0, 0, 1), .092*q, .028*q, 2.8, 28) for x, q in ((.795, .9), (.787, 1), (.785, .96), (.79, .9))], mat('mulde', '#1d2025', .5), 'mulde'))
        O.append(dreh([(0, 0), (.072, 0), (.078, .004), (.078, .010), (.070, .012), (0, .012)], mat('lautsprecher', '#23272d', .7, relief=.8, korn=420), 48, 'box', (s*.79, -.62, .22), 'x')); O[-1].rotation_euler.y *= s; O[-1].rotation_euler.y = -s*PI/2
        O.append(box((.012, .05, .010), (s*.772, -.60, .500), M('plastik_schwarz'), .004, 'heber'))
    return O
class Auto:
    """everything that belongs to the car hangs on s.g (tilts on the burst tyre), wheels stay on the road"""
    def __init__(s, farbe='#d3140f', innen=True, roentgen=False, spalt=.085, lampen=True, stoffdach=False):
        D = teile_rechnen(); A = AB(); s.D = D; L = lack(farbe, '_c' if stoffdach else ''); Lx = lack(farbe, '_x') if roentgen else L; T = []; dun = mat('dichtung', '#0b0c0e', .6); hi = mat('himmel_innen', '#5b6068', .85, relief=.25, korn=130); s.panel = {}
        for nm in ('rumpf', 'haube', 'tvR', 'thR', 'tvL', 'thL'): o = blech(D, nm, Lx if nm in ('tvR', 'thR') else L); s.panel[nm] = o; T.append(o)
        D_ = D
        if stoffdach: w_ = np.minimum(D['innen_P'][:, 2]-.655, D['innen_P'][:, 1]-(-1.07+(D['innen_P'][:, 2]-.66)*1.02)); k_ = UE()._kappen(D['innen_P'], D['innen_F'], D['innen_X'], -w_); D_ = dict(innen_P=k_[0], innen_F=k_[1], innen_X=k_[2])
        i = blech(D_, 'innen', dun, .016, hi, -1.); co = D_['innen_P']; o = i; me = o.data; nn = np.empty(len(co)*3, 'f4'); me.vertices.foreach_get('normal', nn); setze_co(o, co-nn.reshape(-1, 3)*.011)
        if roentgen:          # lining in the doors of the passenger side goes with the see-through doors
            weg = (np.maximum(D['innen_X'][:, 2], D['innen_X'][:, 3]) > 0) & (co[:, 0] < 0); q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); import bmesh
            for ob, w in ((o, True), (q, False)): b = bmesh.new(); b.from_mesh(ob.data); bmesh.ops.delete(b, geom=[f for f in b.faces if all(weg[v.index] for v in f.verts) == w], context='FACES'); b.to_mesh(ob.data); b.free()
            dx = mat('dichtung_x', '#0b0c0e', .6); nt = dx.node_tree; nt.links.new(regler(nt, 'roentgen', 1.), next(z for z in nt.nodes if z.type == 'BSDF_PRINCIPLED').inputs['Alpha']); q.data.materials[0] = q.data.materials[1] = dx; T.append(q)
        if stoffdach: s.stoff(T, i)
        T.append(i); gm = scheibenmat(); s.glas = {}
        for nm in ('glas_vorn', 'glas_heck', 'glas_vR', 'glas_vL', 'glas_hR', 'glas_hL'):
            if nm+'_P' in D: o = netz(nm, D[nm+'_P'], D[nm+'_F'], gm); e = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('normal', e); setze_co(o, D[nm+'_P']-e.reshape(-1, 3)*.007); o.visible_shadow = False; s.glas[nm] = o; T.append(o)
        s.kante()
        for z in (-1, 1):          # wheel houses
            for y in RY:
                w = np.linspace(-.18*PI, 1.18*PI, 40); q = [(z*.905, .409, .372), (z*.895, .418, .380), (z*.60, .43, .39), (z*.55, .43, .39), (z*.55, .0, .0)]; V = [(x, y+a*math.cos(k), BODEN+.315+b*math.sin(k)) for x, a, b in q for k in w]; T.append(netz('radhaus', V, [(i*40+j, i*40+j+1, (i+1)*40+j+1, (i+1)*40+j) for i in range(4) for j in range(39)], mat('radhaus', '#101113', .75, relief=.3, korn=60)))
        s.fenster(spalt); scheinwerfer(T); sm = mat('spiegellack'+farbe, farbe, .28, lack=.9, metall=.2)
        for z in (-1, 1):
            T.append(A.loft([A.oval((z*(.93+dy), -.86+dx, .70), (0, 1, 0), (0, 0, 1), .060*q, .066*q, 2.6, 20) for dx, dy, q in ((.03, -.05, .35), (.02, .01, .9), (.0, .07, 1), (-.01, .13, .92), (-.015, .155, .5))], sm, 'spiegel')); T.append(box((.15, .006, .10), (z*1.005, -.795, .70), mat('spiegelglas', '#aeb9c4', .03, 1.), .02))
            for y in (.10, .72): T.append(A.loft([A.oval((z*(.905+dy), y+dx, .585), (1, 0, 0), (0, 0, 1), .010, .0125, 2.4, 12) for dx, dy in ((0, -.015), (.02, .022), (.09, .027), (.17, .022), (.19, -.015))], sm, 'griff'))
        for y, sy, z in ((-2.605, -1, .11), (1.895, 1, .22)): T.append(box((.50, .012, .11), (0, y, z), mat('schild', '#d6dadd', .5), .005, 'schild')); T.append(box((.46, .014, .004), (0, y, z+.043), M('plastik_schwarz'), .001)); T.append(box((.46, .014, .004), (0, y, z-.043), M('plastik_schwarz'), .001))
        T.append(schlauch([(.28, 1.02, 1.42), (.28, 1.12, 1.52), (.28, 1.30, 1.70)], .0035, M('plastik_schwarz')))
        if innen: T += innenraum()
        s.wisch(T); s.R = {(k, 'vh'[j]): Rad(k, RY[j], i) for i, (k, j) in enumerate(((-1, 0), (1, 0), (-1, 1), (1, 1)))}; s.g = gruppe([o for o in T if o.parent is None], name='auto')
        if lampen:
            for z in (-1, 1): d = bpy.data.lights.new('fern', 'SPOT'); d.energy = 130; d.color = (1, .93, .80); d.spot_size = 1.05; d.spot_blend = .7; d.shadow_soft_size = .05; o = bpy.data.objects.new('fern', d); bpy.context.scene.collection.objects.link(o); o.location = (z*.52, -2.72, .20); o.rotation_euler = Vector((z*.05, -1, -.10)).to_track_quat('-Z', 'Y').to_euler(); o.parent = s.g
            d = bpy.data.lights.new('rueck', 'POINT'); d.energy = 9; d.color = (1, .05, .03); d.shadow_soft_size = .25; o = bpy.data.objects.new('rueck', d); bpy.context.scene.collection.objects.link(o); o.location = (0, 2.25, .45); o.parent = s.g
    def stoff(s, T, innen):
        """soft top: everything above the belt line behind the windscreen frame becomes cloth over three bows"""
        import bmesh; D = s.D; w = lambda P: np.minimum(P[:, 2]-.655, P[:, 1]-(-1.07+(P[:, 2]-.66)*1.02))
        for nm in ('rumpf', 'tvR', 'thR', 'tvL', 'thL'):
            o = s.panel[nm]; T.remove(o); bpy.data.objects.remove(o); k = UE()._kappen(D[nm+'_P'], D[nm+'_F'], D[nm+'_X'], -w(D[nm+'_P'])); D[nm+'c_P'], D[nm+'c_F'], D[nm+'c_X'] = k; o = blech(D, nm+'c', kern._M['autolack_c']); s.panel[nm] = o; T.append(o)
        P, F, X = UE()._kappen(D['innen_P'], D['innen_F'], D['innen_X'], w(D['innen_P'])-.004); m = mat('verdeck', '#a88d64', .82, relief=.8, korn=420, fleck=.25, fleck_farbe='#8d7450'); o = netz('verdeck', P, F, m); N = np.empty(len(P)*3, 'f4'); o.data.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = .004; T.append(o); s.dach = o
        rand = np.clip(w(P)/.10, 0, 1)*np.clip((D['innen_X'][:, 0].min()*0+1), 0, 1)*np.clip(-X[:, 0]/.05, 0, 1); oben = np.clip((P[:, 2]-1.0)/.35, 0, 1); bue = np.abs(np.sin((P[:, 1]+.42)*PI/.50))**.6
        def lauf(F):
            b = .5+.5*math.sin(F*.31)*math.sin(F*.113+1); fl = np.sin(P[:, 1]*17-F*.95+P[:, 0]*4)*.5+np.sin(P[:, 1]*31-F*1.35+P[:, 0]*9+2)*.3+np.sin(P[:, 0]*13+F*.7)*.35; setze_co(o, P+N*(rand*(.006+oben*bue*(-.020+.052*b)+.0085*fl*(.35+.65*bue)))[:, None])
        TAKT.append(lauf)
    def fenster(s, spalt):
        o = s.glas['glas_vR']; P = s.D['glas_vR_P']; o.location = (-.010*0+.05*spalt, -.10*spalt, -spalt)
    def kante(s):
        """ground upper edge of the movable pane, so that one sees it rise"""
        P, F = s.D['glas_vR_P'], s.D['glas_vR_F']; from collections import Counter; C = Counter(tuple(sorted(e)) for f in F for e in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0]))); r = sorted({i for e, n in C.items() if n == 1 for i in e if P[i, 2] > .80 and P[i, 1] < .27}, key=lambda i: P[i, 1]); q = P[r][::3]; q = q[(q[:, 1] > -1.0)]; q[1:-1] = (q[:-2]+q[1:-1]+q[2:])/3; o = netz('kante', *roehre(q+(.004, 0, 0), .0032, 6), mat('glaskante', '#a9d6cd', .2, leucht=.07)); o.parent = s.glas['glas_vR']
    def wisch(s, T):
        from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator; P = s.D['glas_vorn_P']; f = LinearNDInterpolator(P[:, :2], P[:, 2]); g = NearestNDInterpolator(P[:, :2], P[:, 2]); s.gz = lambda q: np.where(np.isnan(f(q)), g(q), f(q)); s.y1 = P[:, 1].min(); m = M('plastik_schwarz'); s.W = []
        for x in (.42, -.18):
            for r in (.0075, .010): o = netz('wischer', *roehre(np.zeros((12, 3))+np.arange(12)[:, None]*.01, r, 6), m); T.append(o); o.visible_shadow = False; s.W.append((x, r, o))
    def wischen(s, u):
        """u 0..1..0: angle of the wipers"""
        for i, (x, r, o) in enumerate(s.W):
            a = math.radians(6+88*u); d = np.array([-math.cos(a), math.sin(a)]); p = np.array([x, s.y1-.012]); L = np.linspace(.0, .34, 12) if i % 2 == 0 else np.linspace(.12, .56, 12); q = p+d*L[:, None]; z = s.gz(q)+(.022 if i % 2 == 0 else .010); setze_co(o, roehre(np.column_stack([q, z]), r, 6)[0])
    def lage(s, ab=0.):
        """ab = metres the front corner on the passenger side sinks"""
        dx = 2*RX; dy = RY[1]-RY[0]; roll = -ab*.92/dx; nick = ab*.55/dy; h = Vector((RX, RY[1], BODEN+RR)); R = Euler((nick, roll, 0)).to_matrix(); s.g.rotation_euler = (nick, roll, 0); s.g.location = h-R @ h-Vector((0, 0, .012*(ab/.08)))
# ================================================================= lightning
def zackig(a, b, seed, rau=.16, stufen=7):
    rng = np.random.default_rng(seed); P = np.array([a, b], float); L = np.linalg.norm(P[1]-P[0]); s = rau*L
    for _ in range(stufen): m = (P[:-1]+P[1:])/2+rng.normal(0, s*.42, (len(P)-1, 3)); Q = np.empty((2*len(P)-1, 3)); Q[::2] = P; Q[1::2] = m; P = Q; s *= .52
    return P
def blitz(a, b, seed=4, r=.028, aeste=9, name='blitz', farbe='#dfe9ff', schein='#6f7dff', teile=(1., 7., 20.), rau=.10):
    """branched bolt from a (sky) to b (roof). returns functions-free objects: core, inner halo, wide halo"""
    rng = np.random.default_rng(seed); H = zackig(a, b, seed, rau, 7); W = [(H, np.linspace(1.15, .9, len(H)))]; d = np.array(b, float)-np.array(a, float); L = np.linalg.norm(d); d /= L
    for i in range(aeste):
        k = int(len(H)*rng.uniform(.05, .80)); q = rng.normal(0, 1, 3)*np.array([1, .5, .5]); q -= d*(q @ d); q /= np.linalg.norm(q); l = L*rng.uniform(.12, .36); Z = zackig(H[k], H[k]+(d*.75+q*.75)*l, seed*31+i, .13, 5); W.append((Z, np.linspace(.50, .06, len(Z))))
        for j in range(2): m = int(len(Z)*rng.uniform(.2, .8)); q2 = q+rng.normal(0, .5, 3); Y = zackig(Z[m], Z[m]+(d*.6+q2*.6)*l*.4, seed*77+i*5+j, .13, 4); W.append((Y, np.linspace(.26, .03, len(Y))))
    O = []
    for f, m in zip(teile, (leucht(name+'_kern', farbe, 26.), leucht(name+'_hof', schein, 2.2, 2.), leucht(name+'_schein', schein, .22, 4.))):
        o = netz(name, *zusammen([roehre(P[::(1 if f < 2 else 2 if f < 10 else 6)] if len(P) > 40 or f < 2 else P, (R[::(1 if f < 2 else 2 if f < 10 else 6)] if len(P) > 40 or f < 2 else R)*r*f, 6 if f < 2 else 12) for P, R in (W if f < 10 else W[:1])]), m); o.visible_shadow = False; O.append(o)
    return O, H
class Faden:
    """glowing thread that crawls over a surface: several jagged courses, the picture glides from one to the next"""
    def __init__(s, punkte, baum, seed=1, r=.006, rau=.030, dicht=.022, off=.010, var=4, name='faden', halo=6.5, frei=None):
        P = np.array(punkte, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(12, int(L[-1]/dicht)); u = np.linspace(0, L[-1], n); B = PchipInterpolator(L, P, axis=0)(u); s.u = u; s.L = L[-1]; s.r = r; s.K = []; s.n = n; rng = np.random.default_rng(seed); s.seed = seed
        for k in range(var):
            J = np.zeros((n, 3))
            for sk, am in ((.30, 1.), (.12, .6), (.05, .42)): m = max(3, int(L[-1]/sk)+2); J += np.stack([np.interp(u, np.linspace(0, L[-1], m), rng.normal(0, rau*am, m)) for _ in range(3)], 1)
            J *= np.minimum(1, np.minimum(u/.05, (L[-1]-u)/.05+.3))[:, None]; Q = B+J
            if baum is not None:
                for i, q in enumerate(Q):
                    if frei is not None and frei(q): continue
                    p, nn, _, d = baum.find_nearest(Vector(q))
                    if p is not None and d < .25: Q[i] = np.array(p)+np.array(nn)*off*(1 if (Vector(q)-p).dot(nn) >= -.3 else 1)
            Q[1:-1] = Q[1:-1]*.8+.1*(Q[2:]+Q[:-2]); s.K.append(Q)
        V, F = roehre(s.K[0], r, 5); s.o = netz(name, V, F, leucht('faden', '#e4ecff', 13.)); s.h = netz(name+'_hof', *roehre(s.K[0], r*halo, 10), leucht('faden_hof', '#5f78ff', .95, 3.)); s.halo = halo
        for o in (s.o, s.h): o.visible_shadow = False
    def ort(s, F, kopf): i = min(s.n-1, int(np.searchsorted(s.u, kopf*s.L))); return s._P(F)[i]
    def _P(s, F): z = F/4.+s.seed*.37; k = int(math.floor(z)); w = w01(z-k); m = len(s.K); return s.K[k % m]*(1-w)+s.K[(k+1) % m]*w
    def stelle(s, F, kopf=1.2, ende=-.2, kraft=1.):
        """runs from ende to kopf (share of the length)"""
        P = s._P(F); q = s.u/s.L; a = np.clip((kopf-q)/.05, 0, 1)*np.clip((q-ende)/.08, 0, 1); puls = .82+.34*np.sin(q*s.L*16-F*.75+s.seed)*np.sin(q*s.L*7.3-F*.41); R = s.r*a*puls*kraft; setze_co(s.o, roehre(P, R, 5)[0]); setze_co(s.h, roehre(P, s.r*s.halo*a*(.8+.2*puls)*kraft, 10)[0])
def oberflaeche(obs):
    """search tree over the outside of the given objects (car frame, no modifiers needed)"""
    from mathutils.bvhtree import BVHTree; V, F, n = [], [], 0; bpy.context.view_layer.update()
    for o in obs:
        me = o.data; v = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', v); M4 = np.array(o.matrix_world); v = v.reshape(-1, 3) @ M4[:3, :3].T+M4[:3, 3]; V.append(v); F += [tuple(i+n for i in p.vertices) for p in me.polygons]; n += len(v)
    return BVHTree.FromPolygons([tuple(p) for p in np.concatenate(V)], F)
# ================================================================= steam and camera
def dampfmat(name='dampf', farbe='#b9c6d8', dichte=.5, hell=.5):
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); lw = nd(nt, 'LayerWeight', {0: .5}); a = ma(nt, 'POWER', ma(nt, 'SUBTRACT', 1., lw.outputs['Facing']), 2.6); oi = nd(nt, 'ObjectInfo'); nz = nd(nt, 'TexNoise', {'Vector': nd(nt, 'TexCoord').outputs['Object'], 'W': ma(nt, 'MULTIPLY', oi.outputs['Random'], 40.), 'Scale': 1.5, 'Detail': 3.}, noise_dimensions='4D').outputs[0]; a = ma(nt, 'MULTIPLY', a, rng_(nt, nz, .36, .66, .0, 1.5)); al = ma(nt, 'MULTIPLY', ma(nt, 'MULTIPLY', a, dichte), nd(nt, 'SeparateColor', {0: oi.outputs['Color']}).outputs[0]); e = nd(nt, 'Emission', {0: (*rgb(farbe), 1), 1: ma(nt, 'MULTIPLY', al, hell)}); du = ma(nt, 'SUBTRACT', 1., ma(nt, 'MULTIPLY', al, .45)); x = nd(nt, 'AddShader', {0: nd(nt, 'BsdfTransparent', {0: nd(nt, 'CombineColor', {0: du, 1: du, 2: du}).outputs[0]}).outputs[0], 1: e.outputs[0]}); m.cycles.emission_sampling = 'NONE'; nt.links.new(x.outputs[0], nd(nt, 'OutputMaterial').inputs[0]); kern._M[name] = m; return m
def dampf(ort, fn, n=26, leben=34, r0=.02, r1=.12, steig=.010, streu=.05, drift=(.002, .0, 0), seed=2, m=None, f0=0, f1=10**6):
    """soft puffs that rise, swell and thin out. fn(F) = strength 0..1; ort = point or function of F"""
    rng = np.random.default_rng(seed); ur = kugel(1., (0, 0, 0), m or dampfmat(), sub=3, name='wolke'); O = [ur]
    for i in range(n-1): o = bpy.data.objects.new('wolke', ur.data); bpy.context.scene.collection.objects.link(o); O.append(o)
    ph = rng.random(n); J = rng.normal(0, 1, (n, 40, 3)); g = rng.uniform(.6, 1.3, (n, 40)); wo = ort if callable(ort) else (lambda F: ort)
    for o in O: o.visible_shadow = False
    def lauf(F):
        for i, o in enumerate(O):
            z = F/leben+ph[i]; c = int(math.floor(z)); u = z-c; F_ = F-u*leben; j = J[i, c % 40]; k = fn(F_) if f0 <= F_ <= f1 else 0
            if k <= .01: o.scale = (0, 0, 0); o.color = (0, 0, 0, 1); continue
            p = np.array(wo(F_), float); w = u*leben; r = (r0+(r1-r0)*u**.7)*g[i, c % 40]; wirbel = np.array([math.sin(w*.16+j[0]*3), math.cos(w*.14+j[1]*3), 0])*r*.55; o.location = p+j*streu*np.array([1, 1, .3])*(.4+u)+np.array([0, 0, 1])*steig*w*(1-.3*u)+np.array(drift)*w+wirbel; o.scale = (r, r*.9, r*(1.05+.2*j[2]*.3)); o.color = (k*min(1, u/.12)*(1-u)**1.4, 0, 0, 1)
    TAKT.append(lauf); return O
def kam(wege, lens=35, hand=.5, ruck=None, fstop=None, scharf=None):
    """wege = [(F, position, target[, lens])]; ruck(F) = shake in metres. Same function gives the place to others"""
    d = bpy.data.cameras.new('cam'); c = bpy.data.objects.new('cam', d); bpy.context.scene.collection.objects.link(c); d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.clip_start = .01; d.clip_end = 400; bpy.context.scene.camera = c; P = bahn([(w[0], w[1]) for w in wege]); Z = bahn([(w[0], w[2]) for w in wege]); L = bahn([(w[0], w[3] if len(w) > 3 else lens) for w in wege])
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop
    def lauf(F):
        p, z = P(F), Z(F).copy(); a = np.linalg.norm(p-z); z = z+a*.0030*hand*np.array([math.sin(F*.071)+.5*math.sin(F*.17+1), 0, math.sin(F*.083+2)+.5*math.sin(F*.19)])
        if ruck: q = ruck(F); z = z+q*np.array([math.sin(F*2.4), 0, math.cos(F*2.9)]); p = p+q*.25*np.array([math.sin(F*2.1+1), 0, math.cos(F*2.7)])
        c.location = p; c.rotation_euler = Vector(z-p).to_track_quat('-Z', 'Y').to_euler(); d.lens = float(L(F)[0])
        if fstop: d.dof.focus_distance = float(np.linalg.norm((np.array(scharf(F)) if scharf else z)-p))
    TAKT.append(lauf); return P
def rollen(fn):
    """tilts the picture about the view axis (degrees), after kam"""
    def lauf(F): c = bpy.context.scene.camera; c.rotation_euler = (c.rotation_euler.to_matrix() @ Matrix.Rotation(math.radians(fn(F)), 3, 'Z')).to_euler()
    TAKT.append(lauf)
