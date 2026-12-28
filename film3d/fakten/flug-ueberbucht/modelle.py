"""Models of the overbooked flight: toy passengers, aircraft seat, cut-open aircraft with 30 x 6 seats, gate, banknotes, cards. Toy world: 1 seat = .46 m wide."""
from kern import *
import kern, bpy, os
from kern import _mesh
from mathutils import Vector, Matrix, Euler
PI = math.pi; A = np.asarray; FONTS = kern.ROOT+'/assets/fonts/'
def ez(f, a, b): x = min(1., max(0., (f-a)/max(1e-6, b-a))); return x*x*(3-2*x)
kern.HAAR_SPP = 5
# signs of use: (size of the patches, strength of the patches, scratches, extra roughness)
SPUREN = dict(schalterplatte=(5, .30, .55, .30), schalter=(4, .14, .25, .15), schalterband=(4, .16, .40, .18), terrazzo=(1.6, .22, .25, .22), monitor=(6, .12, .15, .12), fensterrahmen=(5, .18, .25, .15), pfostenalu=(9, .12, .30, .20), spielhaut=(7, .13, .22, .16), spielhemd=(6, .20, .40, .16), tisch=(4, .16, .35, .15), tischrand=(5, .15, .35, .2), schieber=(9, .16, .35, .2), filz=(3, .16, .20, 0), bankalu=(9, .1, .3, .2), kabinenwand=(3, .07, .10, .1))
def gebraucht():
    """wear: uneven colour, fine scratches, dull patches; every toy gets its own pattern"""
    for name, (gr, st, kr, ra) in SPUREN.items():
        m = kern._M.get(name)
        if not m or m.get('gebraucht'): continue
        m['gebraucht'] = 1; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord'); oi = N('ShaderNodeObjectInfo'); ad = N('ShaderNodeVectorMath'); sk = N('ShaderNodeVectorMath'); sk.operation = 'SCALE'; sk.inputs[0].default_value = (37, 53, 71); L(oi.outputs['Random'], sk.inputs['Scale']); L(tc.outputs['Object'], ad.inputs[0]); L(sk.outputs[0], ad.inputs[1])
        n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = gr; n.inputs['Detail'].default_value = 2; L(ad.outputs[0], n.inputs['Vector'])
        mp = N('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (.4, .7, .6); mp.inputs['Scale'].default_value = (gr*60, gr*1.6, gr*3.); L(ad.outputs[0], mp.inputs['Vector']); k = N('ShaderNodeTexNoise'); k.inputs['Scale'].default_value = 1; k.inputs['Detail'].default_value = 1; L(mp.outputs[0], k.inputs['Vector'])
        a = N('ShaderNodeMapRange'); a.inputs['From Min'].default_value = .36; a.inputs['From Max'].default_value = .64; a.inputs['To Min'].default_value = 1-st; a.inputs['To Max'].default_value = 1.03; L(n.outputs[0], a.inputs[0])
        b = N('ShaderNodeMapRange'); b.inputs['From Min'].default_value = .70; b.inputs['From Max'].default_value = .76; b.inputs['To Min'].default_value = 0; b.inputs['To Max'].default_value = kr*.14; L(k.outputs[0], b.inputs[0])
        i = p.inputs['Base Color']; x = N('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
        if i.is_linked: L(i.links[0].from_socket, x.inputs[6])
        else: x.inputs[6].default_value = i.default_value
        L(a.outputs[0], x.inputs[7]); y = N('ShaderNodeMix'); y.data_type = 'RGBA'; y.inputs[7].default_value = (.62, .60, .56, 1); L(b.outputs[0], y.inputs[0]); L(x.outputs[2], y.inputs[6]); L(y.outputs[2], i)
        r = p.inputs['Roughness']; r0 = r.default_value; c = N('ShaderNodeMapRange'); c.inputs['From Min'].default_value = .3; c.inputs['From Max'].default_value = .7; c.inputs['To Min'].default_value = r0+ra; c.inputs['To Max'].default_value = r0+.03
        if not r.is_linked: L(n.outputs[0], c.inputs[0]); L(c.outputs[0], r)
        q = p.inputs.get('Coat Weight')
        if q and not q.is_linked: q.default_value *= .5
def sparsam():
    gebraucht()
    """fewer noise octaves: a sixth less render time, no visible change at this picture size"""
    for nt in [m.node_tree for m in bpy.data.materials if m.node_tree]+list(bpy.data.node_groups):
        for n in nt.nodes:
            if n.type == 'TEX_NOISE' and not n.inputs['Detail'].is_linked: n.inputs['Detail'].default_value = min(2., n.inputs['Detail'].default_value)
def teile(h): return [o for o in bpy.data.objects if o.type in ('MESH', 'CURVES') and o.name.startswith(h.key+'_') and not o.hide_render]
def takt(fn):
    """fn(f) runs before every frame"""
    bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: fn(sc.frame_current)); fn(1); return fn
def anfang(): bpy.app.handlers.frame_change_pre.clear(); bpy.app.handlers.frame_change_post.clear()
def objekt(me, loc=(0, 0, 0), rot=(0, 0, 0), farbe=None, eltern=None, sc=None, name=None):
    o = bpy.data.objects.new(name or me.name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if farbe: o.color = (*rgb(farbe), 1)
    if eltern: o.parent = eltern
    if sc: o.scale = (sc,)*3
    return o
def leer(loc=(0, 0, 0), eltern=None, name='leer'): return objekt(None, loc, eltern=eltern, name=name)
def einnetz(obs, name):
    """joins finished parts (modifiers applied, places kept) into one mesh datablock; the parts disappear"""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); V = []; F = []; MI = []; SM = []; mats = []; n = 0; UV = []
    for o in obs:
        e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); M = A(o.matrix_world); q = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', q); q = q.reshape(-1, 3)@M[:3, :3].T+M[:3, 3]; V.append(q); sl = []
        for m in (me.materials or [None]):
            if m not in mats: mats.append(m)
            sl.append(mats.index(m))
        uv = me.uv_layers.active
        for p in me.polygons:
            F.append([n+i for i in p.vertices]); MI.append(sl[min(p.material_index, len(sl)-1)]); SM.append(p.use_smooth); UV += [tuple(uv.data[l].uv) for l in p.loop_indices] if uv else [(0, 0)]*len(p.loop_indices)
        n += len(q); bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(V).tolist(), [], F); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', MI); me.polygons.foreach_set('use_smooth', SM); u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', A(UV, 'f4').ravel()); me.update()
    for o in obs: bpy.data.objects.remove(o)
    return me
def farbmat(name, rau=.42, lack=.25, relief=0., korn=60, mal=1.):
    """colour comes from the object (instances in many colours)"""
    if name in kern._M: return kern._M[name]
    m = mat(name, '#ffffff', rau, lack=lack, relief=relief, korn=korn); nt = m.node_tree; i = nt.nodes.new('ShaderNodeObjectInfo'); p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); nt.links.new(i.outputs['Color'], p.inputs['Base Color']); return m
def bildmat(im, name, rau=.5, lack=.1, leucht=0.):
    """PIL picture on the uv of a card"""
    if name in kern._M: return kern._M[name]
    os.makedirs(kern.W+'/flug-ueberbucht/_bilder', exist_ok=True); p = f'{kern.W}/flug-ueberbucht/_bilder/{name}_{os.getpid()}.png'; im.convert('RGB').save(p); m = mat(name, '#ffffff', rau, lack=lack); nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p); t.image.pack(); os.remove(p); b = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if leucht: nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = leucht
    return m
def tafel(w, h, m, d=.0, name='tafel', biege=0., n=12):
    """upright picture card, front towards -Y, centre at the origin; d = thickness (white back)"""
    V = []; F = []; uv = []
    for j in (0, 1):
        for i in range(n+1): u = i/n; V.append(((u-.5)*w, biege*math.sin(PI*u), (j-.5)*h)); uv.append((u, j))
    F = [(i, i+1, n+2+i, n+1+i) for i in range(n)]; o = _mesh(name, V, F, m); l = o.data.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', A([uv[v] for p in o.data.polygons for v in p.vertices], 'f4').ravel())
    if d: s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = d; s.offset = -1; o.data.materials.append(mat('kartenrand', '#f7f5ee', .7)); s.material_offset = 1; s.material_offset_rim = 1
    return o
def schrift(gr, dick=900): from PIL import ImageFont; return ImageFont.truetype(f'{FONTS}Montserrat-{dick}.ttf', gr)
# ================================================================= toy passenger (wooden toy, 1.05 m high in the toy world; origin = feet or seat surface, faces -Y)
HEMD = ['#f2b632', '#3b8fd8', '#46b37b', '#8a63c9', '#f08a4b', '#e9e4d6', '#2f5f9e', '#c7d94a', '#5cc4c9', '#e58fb0', '#7a8a99', '#b98a5a']; HAUT = ['#f1c7a3', '#e3ab82', '#c98a5f', '#8f5a3a', '#f6d3b5']
KOPF = []; HALS = .47
def _gesicht(z, m_haut):
    s = mat('augen', '#17181c', .18, lack=.8); L = [kugel(.165, (0, 0, z), m_haut, (1, .97, .98), 4)]
    for x in (-1, 1): L += [kugel(.019, (x*.058, -.153, z+.020), s, (.85, .45, 1.25), 3), kugel(.026, (x*.160, .0, z-.005), m_haut, (.5, .8, 1.1), 3), schlauch([(x*.040, -.160, z+.066), (x*.060, -.156, z+.074), (x*.082, -.147, z+.068)], .0055, mat('brauen', '#3a281c', .7), n=4)]
    L += [kugel(.020, (0, -.166, z-.018), m_haut, (1, .8, .8), 3), schlauch([(-.040, -.155, z-.066), (0, -.158, z-.076), (.040, -.155, z-.066)], .0052, mat('mundlinie', '#8c3b30', .6), n=4)]; return L
def koepfe():
    """head meshes with different hair; origin = neck pivot. skin colour = object colour"""
    if KOPF and KOPF[0].name in bpy.data.meshes: return KOPF
    KOPF.clear(); ha = farbmat('spielhaut', .40, .30); Z = .150
    def kappe(farbe, oben, unten, d=.014, hinten=.0, n=0):          # closed hair shell: covers the head above a hair line that is higher over the face
        m = mat('haar'+farbe, farbe, .55, relief=.35, korn=26); r = .165+d; N = 40; V = []; F = []
        for j in range(15):
            for i in range(N):
                a = 2*PI*i/N; vorn = .5-.5*math.sin(a); g = unten+(oben-unten)*(vorn**2.4); th = j/14*(PI/2-math.asin(max(-.95, min(.95, g/.165)))); q = r*(1+.02*math.sin(a*7+j)); V.append((q*math.sin(th)*math.cos(a), q*math.sin(th)*math.sin(a)*.99+hinten, Z+q*math.cos(th)))
        F = [(j*N+i, (j+1)*N+i, (j+1)*N+(i+1) % N, j*N+(i+1) % N) for j in range(14) for i in range(N)]; o = _mesh('kappe', V, F, m); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .016; s.offset = -1; return o
    def fertig(extra, name): KOPF.append(einnetz(_gesicht(Z, ha)+extra, name))
    fertig([kappe('#3b2718', .085, -.05)], 'kopf_kurz'); fertig([kappe('#d9a648', .080, -.13, .020)], 'kopf_bob'); fertig([kappe('#17151a', .075, -.09, .016), kugel(.062, (0, .115, Z+.135), mat('haar#17151a', '#17151a'), sub=3)], 'kopf_dutt')
    fertig([kappe('#b9b6b0', .100, -.02, .010)], 'kopf_grau'); fertig([kappe('#8c3f1d', .080, -.10, .022)], 'kopf_rot'); mu = mat('muetze', '#2c7f86', .8, relief=.4, korn=40); fertig([kappe('#2c7f86', .070, -.02, .018), kugel(.034, (0, .01, Z+.200), mu, sub=3)], 'kopf_muetze')
    return KOPF
RUMPF = {}
def rumpf(art):
    """body meshes: sitzt | steht | koffer (one hand down at a suitcase handle) | karte (right arm lifted: separate object)"""
    if art in RUMPF and RUMPF[art].name in bpy.data.meshes: return RUMPF[art]
    h = farbmat('spielhemd', .55, .12, .10, 70); hz = mat('spielhose', '#39445a', .6, relief=.15, korn=60); sc = mat('schuh', '#22201f', .4, lack=.3); hd = mat('spielhand', '#e8b48e', .4, lack=.3); L = [dreh([(0, 0), (.150, 0), (.172, .03), (.176, .14), (.160, .30), (.128, .41), (.075, .455), (.055, .480), (0, .480)], h, 40)]
    z0 = 0 if art == 'sitzt' else .30
    if art == 'sitzt':
        for x in (-1, 1): L += [schlauch([(x*.085, -.06, .075), (x*.088, -.24, .078), (x*.088, -.30, .045), (x*.088, -.31, -.14)], .068, hz, n=8), kugel(.078, (x*.088, -.345, -.19), sc, (.85, 1.35, .62), 3)]
        for x in (-1, 1): L += [schlauch([(x*.135, 0, .385), (x*.205, -.04, .26), (x*.190, -.17, .165)], .046, h, n=8), kugel(.052, (x*.180, -.215, .160), hd, sub=3)]
    else:
        for o in L: o.location.z = z0
        L += [dreh([(0, .245), (.150, .245), (.172, .285), (.172, .315), (0, .315)], hz, 40)]
        for x in (-1, 1): L += [zyl(.071, .24, (x*.082, 0, .155), hz, n=28), kugel(.080, (x*.082, -.030, .040), sc, (.88, 1.35, .52), 3)]
        for x in (-1, 1):
            if art == 'karte' and x < 0: continue
            L += [schlauch([(x*.130, 0, z0+.385), (x*.205, -.005, z0+.27), (x*.212, -.025, z0+.12)], .046, h, n=8), kugel(.052, (x*.212, -.032, z0+.062), hd, sub=3)]
    RUMPF[art] = einnetz(L, 'rumpf_'+art); return RUMPF[art]
class Figur:
    """toy passenger: s.o (body, origin on the ground or on the seat), s.k (head, turns about the neck)"""
    def __init__(s, art='steht', loc=(0, 0, 0), hemd=None, haut=None, kopf=None, rng=random, eltern=None, sc=1., dreh=0.):
        s.g = leer(loc, eltern, 'figur'); s.g.scale = (sc,)*3; s.g.rotation_euler.z = dreh; c = rgb(hemd or rng.choice(HEMD)); f = rng.uniform(.86, 1.1); s.o = objekt(rumpf(art), eltern=s.g); s.o.color = (*(min(1, q*f) for q in c), 1); s.k = objekt(koepfe()[rng.randrange(6) if kopf is None else kopf], (0, 0, HALS+(0 if art == 'sitzt' else .30)), eltern=s.g); s.k.color = (*rgb(haut or rng.choice(HAUT)), 1)
    def kopf(s, dreh=0., nick=0., neig=0.): s.k.rotation_euler = (nick, neig, dreh)
def arm_mit_karte(f, karte, seite=-1):
    """lifted arm of the toy (object of its own, turns at the shoulder); the card sits in a slot of the hand"""
    hem = farbmat('spielhemd'); g = leer((seite*.130, 0, .30+.385), f.g, 'arm'); a = objekt(einnetz([schlauch([(0, 0, 0), (seite*.075, -.04, -.10), (seite*.080, -.10, -.235)], .046, hem, n=8)], 'arm'), eltern=g); a.color = f.o.color; h = objekt(einnetz([kugel(.055, (seite*.080, -.115, -.285), mat('spielhand', '#e8b48e', .4, lack=.3), sub=3)], 'hand'), eltern=g); karte.parent = g; karte.location = (seite*.080, -.118, -.375); return g
def koffer(farbe='#d8472b', h=.34):
    m = mat('koffer'+farbe, farbe, .35, lack=.4, relief=.05, korn=30); sw = mat('kofferschwarz', '#1d1f24', .5); O = [box((.25, .13, h), (0, 0, h/2+.03), m, .035)]+[box((.012, .136, h*.86), (x, 0, h/2+.03), m, .005) for x in (-.07, 0, .07)]+[zyl(.018, .02, (x, y, .018), sw, 'x', n=20) for x in (-.09, .09) for y in (-.04, .04)]+[schlauch([(-.045, 0, h+.02), (-.045, 0, h+.055), (.045, 0, h+.055), (.045, 0, h+.02)], .009, sw, n=6)]
    return einnetz(O, 'koffer')
# ================================================================= aircraft seat and cabin
SX = (-1.62, -1.16, -.70, .70, 1.16, 1.62); PITCH = .62; Y0 = 1.10; SITZ = .40; REIHEN = 30
def sitz_netz(fein=False):
    """one seat: moulded cushions with seam, head rest with white cover, arm rests, metal legs. origin = floor under the middle, faces -Y"""
    b = mat('sitzstoff', '#2f5d8f', .85, relief=.35, korn=120, fleck=.2, fleck_farbe='#274e7a'); s = mat('sitzschale', '#cfd6dc', .4, lack=.2); w = mat('schoner', '#fbfaf4', .8, relief=.15, korn=80); al = mat('sitzalu', '#aeb6be', .3, 1.); k = 5 if fein else 3
    def kissen(gr, loc, rot, m, r): o = box(gr, loc, m, r); o.modifiers['fase'].segments = k; o.rotation_euler = rot; return o
    O = [kissen((.42, .40, .12), (0, -.02, SITZ-.06), (math.radians(3), 0, 0), b, .045), kissen((.41, .10, .56), (0, .215, SITZ+.27), (math.radians(-10), 0, 0), b, .042), kissen((.43, .035, .60), (0, .262, SITZ+.25), (math.radians(-10), 0, 0), s, .015), kissen((.33, .085, .17), (0, .262, SITZ+.59), (math.radians(-10), 0, 0), b, .038), kissen((.30, .096, .13), (0, .264, SITZ+.615), (math.radians(-10), 0, 0), w, .042)]
    for x in (-1, 1): O += [kissen((.034, .34, .035), (x*.222, .02, SITZ+.175), (0, 0, 0), s, .014), kissen((.022, .05, .20), (x*.222, .14, SITZ+.08), (0, 0, 0), s, .008), schlauch([(x*.16, -.14, SITZ-.10), (x*.16, -.17, 0)], .014, al, n=6), schlauch([(x*.16, .15, SITZ-.10), (x*.16, .20, 0)], .014, al, n=6)]
    return O
R_ = 2.06; CZ = .12; SCHNITT = .98
def _hülle(y0, y1, n, m, offen, name, rand=None, dick=.07):
    """shell between y0 and y1; offen = cut away above SCHNITT"""
    K = 72; V = []; Y = np.linspace(y0, y1, n)
    for y in Y:
        if y < -.6: u = min(1, (-.6-y)/3.3); r = R_*max(.02, (1-u**2.3))**.62; c = CZ-.42*u**1.6
        elif y > YE: u = (y-YE)/7.2; r = R_*(1-.90*u**1.25); c = CZ+.95*u**1.3
        else: r, c = R_, CZ
        a0 = math.asin((SCHNITT-c)/r) if offen else PI/2
        for i in range(K+1): a = PI-a0+(PI+2*a0)*i/K if offen else 2*PI*i/K-PI/2; V.append((r*math.cos(a), y, c+r*math.sin(a)))
    F = [(j*(K+1)+i, (j+1)*(K+1)+i, (j+1)*(K+1)+i+1, j*(K+1)+i+1) for j in range(n-1) for i in range(K)]; o = _mesh(name, V, F, m); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = dick if offen else .001; s.offset = 1
    if rand and offen: o.data.materials.append(rand); o.data.materials.append(mat('kabinenwand', '#eef0ee', .5)); s.material_offset_rim = 1; s.material_offset = 2
    return o
YE = Y0+PITCH*REIHEN+.75
def rumpfmat():
    """white paint with an orange and a dark blue band along the side"""
    if 'fluglack' in kern._M: return kern._M['fluglack']
    m = mat('fluglack', '#f4f6f8', .25, lack=.6); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); g = N('ShaderNodeTexCoord'); s = N('ShaderNodeSeparateXYZ'); L(g.outputs['Object'], s.inputs[0]); r = N('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].position = 0; e[0].color = (*rgb('#d5dbe0'), 1); e[1].position = .40; e[1].color = (*rgb('#f4f6f8'), 1)
    for q, c in ((.60, '#ee7a22'), (.655, '#1c3f6e'), (.68, '#f4f6f8')): x = e.new(q); x.color = (*rgb(c), 1)
    mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -2; mr.inputs['From Max'].default_value = 2; L(s.outputs['Z'], mr.inputs[0]); L(mr.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); return m
def tragflaeche(P, m, name='fluegel', dz=.0):
    """wing from sections [(x, y_front, chord, z, thickness)] with a real profile"""
    K = 28; V = []
    for x, y, t, z, d in P:
        for i in range(K): a = 2*PI*i/K; u = .5+.5*math.cos(a); V.append((x, y+t*(1-u), z+math.copysign(1, math.sin(a))*d*2.6*(.2969*math.sqrt(max(1-u, 0))-.126*(1-u)-.3516*(1-u)**2+.2843*(1-u)**3-.1015*(1-u)**4)))
    n = len(P); F = [(j*K+i, (j+1)*K+i, (j+1)*K+(i+1) % K, j*K+(i+1) % K) for j in range(n-1) for i in range(K)]+[tuple(range(K)), tuple(reversed([(n-1)*K+i for i in range(K)]))]; return _mesh(name, V, F, m)
def flugzeug(offen=True, sitze=True):
    """the aircraft as a group; offen: roof cut away above the windows"""
    m = rumpfmat(); gr = mat('fluggrau', '#c3cad1', .32, .3, lack=.4); dk = mat('scheibendunkel', '#10202e', .06, lack=1.); og = mat('schnittkante', '#ff8a2a', .45, lack=.2); O = []
    k = _hülle(-.6, YE, 2 if not offen else 40, m, offen, 'kabine', og if offen else None); O += [k, _hülle(-3.9, -.6, 34, m, False, 'nase', og), _hülle(YE, YE+7.2, 30, m, False, 'heck', og)]
    W = [Y0+PITCH*(i+.35) for i in range(REIHEN)]
    if offen:
        c = einnetz([kugel(1, (x*(R_-.05), y, .70), None, (.35, .105, .150), 3) for y in W for x in (-1, 1)], 'fensterloch'); c = objekt(c); bohren(k, c); k.modifiers.move(1, 0) if 0 else None; ks = c; bpy.context.view_layer.update(); q = mesh(k); O[0] = q; bpy.data.objects.remove(ks)
        for y in (-.60, YE): o = zyl(R_-.02, .05, (0, y, CZ), mat('spant', '#e7ebee', .5), 'y', n=72); O.append(o); O.append(box((.62, .03, 1.5), (0, y+(-.04 if y > 0 else .04), .74), mat('kabinentuer', '#b9c6d2', .4, lack=.2), .03))
        L = 2*math.sqrt(R_**2-(CZ)**2)-.02; bl = (Y0+YE)/2; O += [box((L, YE+.55, .06), (0, YE/2-.28, -.035), mat('kabinenboden', '#7e8894', .9, relief=.3, korn=60), .0), box((.94, YE+.2, .012), (0, YE/2-.3, .003), mat('laeufer', '#f0c04a', .95, relief=.5, korn=120, fleck=.2), .003)]
        for x in (-.47, .47): O.append(box((.022, YE, .012), (x, YE/2-.2, .006), mat('bodenlicht', '#fff6d8', leucht=1.2), .004))
        for x in (-1, 1): O.append(box((.60, .50, .92), (x*1.28, .32, .46), mat('kueche', '#d7dde2', .35, lack=.3), .03)); [O.append(box((.17, .02, .34), (x*1.28+q, .06, .58+0*q), mat('trolley', '#9aa6b1', .3, .8), .012)) for q in (-.19, 0, .19)]
    else: O += [kugel(1, (x*(R_-.045), y, .70), dk, (.09, .09, .135), 3) for y in W for x in (-1, 1)]
    for x in (-1, 1): O += [box((.05, .62, 1.35), (x*(R_+.035), y, .55), mat('tuerlinie', '#c9d2d9', .4), .02) for y in ((.32, YE-.35) if not offen else ())]
    for x, w in ((-.50, .30), (.50, .30), (-1.05, .20), (1.05, .20)): o = kugel(1, (x, -2.30+.42*abs(x), .92-.10*abs(x)), dk, (w, .42, .30), 4); O.append(o)
    w0 = Y0+PITCH*11
    for s in (-1, 1):
        O.append(tragflaeche([(s*x, w0+y, t, z, d) for x, y, t, z, d in ((1.0, -.6, 5.4, -.78, .60), (3.3, .9, 3.6, -.60, .38), (7.5, 3.6, 2.2, -.25, .20), (11.5, 6.2, 1.3, .10, .10))], gr)); O.append(tragflaeche([(s*11.5, w0+6.2, 1.3, .10, .10), (s*11.85, w0+6.7, 1.0, .55, .06), (s*11.95, w0+7.1, .6, 1.15, .04)], mat('spitze', '#ee7a22', .3, lack=.5)))
        O += [dreh([(.60, -1.2), (.72, -1.12), (.78, -.8), (.74, .4), (.50, 1.2), (.46, 1.2), (.60, 0)], mat('triebwerk', '#f4f6f8', .25, lack=.6), 56, loc=(s*3.7, w0-.15, -1.35), achse='y'), dreh([(0, -.5), (.60, -.5), (.60, -.46), (0, -.46)], mat('fan', '#2a2f36', .35, .8), 56, loc=(s*3.7, w0-.35, -1.35), achse='y'), dreh([(0, -1.0), (.10, -.8), (.17, -.5), (0, -.5)], gr, 32, loc=(s*3.7, w0-.35, -1.35), achse='y'), box((.16, 1.5, .5), (s*3.7, w0+.7, -.80), gr, .05)]
        O.append(tragflaeche([(s*x, YE+4.1+y, t, .75+z, d) for x, y, t, z, d in ((.3, 0, 2.2, 0, .22), (4.2, 1.9, 1.0, .25, .10))], gr))
    f = tragflaeche([(x, YE+2.6+y, t, 0, d) for x, y, t, d in ((1.2, 0, 3.7, .30), (2.4, 1.1, 2.9, .24), (5.2, 3.1, 1.6, .14))], mat('leitwerk', '#ee7a22', .28, lack=.6)); f.rotation_euler = (0, -PI/2, 0); O.append(f)
    return O
def fahrwerk(z=-2.75):
    """wheels down to the ground z"""
    O = []; g = mat('reifen', '#1b1c1e', .8); a = mat('strebe', '#b9c0c6', .3, .9); w0 = Y0+PITCH*11
    for x, y, n in ((0, -1.9, 1), (-1.9, w0+3.0, 1), (1.9, w0+3.0, 1)):
        O.append(zyl(.09, 1.7, (x, y, z+1.1), a, n=24))
        for d in (-.22, .22): O += [dreh([(.18, -.10), (.38, -.12), (.44, -.07), (.44, .07), (.38, .12), (.18, .10)], g, 40, loc=(x+d, y, z+.44), achse='x'), zyl(.19, .20, (x+d, y, z+.44), a, 'x', n=28)]
    return O
def vorfeld(z=-2.75, gr=90):
    """apron: concrete slabs with joints, worn, yellow guide line, oil stains"""
    m = mat('vorfeld', '#a9b0b3', .85, relief=.25, korn=7, fleck=.25, fleck_farbe='#959da1'); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); alt = p.inputs['Base Color'].links[0].from_socket; g = N('ShaderNodeNewGeometry'); b = N('ShaderNodeTexBrick'); b.offset = 0; b.inputs['Scale'].default_value = 1.; b.inputs['Brick Width'].default_value = 5; b.inputs['Row Height'].default_value = 5; b.inputs['Mortar Size'].default_value = .035; b.inputs['Color1'].default_value = (1, 1, 1, 1); b.inputs['Color2'].default_value = (.86, .88, .9, 1); b.inputs['Mortar'].default_value = (.28, .30, .32, 1); L(g.outputs['Position'], b.inputs[0]); x = N('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L(alt, x.inputs[6]); L(b.outputs[0], x.inputs[7]); L(x.outputs[2], p.inputs['Base Color'])
    o = _mesh('vorfeld', [(-gr, -gr, z), (gr, -gr, z), (gr, gr, z), (-gr, gr, z)], [(0, 1, 2, 3)], m); ge = mat('linie_gelb', '#f0b91c', .7, relief=.2, korn=20); return [o, box((.32, 2*gr, .012), (0, 0, z+.004), ge, 0), box((14, .32, .012), (0, -7.5, z+.004), ge, 0)]
def karren(farbe, last=True, rng=random):
    """baggage cart or tractor of the apron, 2.6 m long along x"""
    O = [box((2.5, 1.35, .16), (0, 0, .55), mat('karren', '#5d6873', .5, .3), .04)]+[zyl(.22, .16, (x, y, .22), mat('reifen', '#1b1c1e', .8), 'y', n=28) for x in (-.85, .85) for y in (-.6, .6)]
    if last: O += [box((rng.uniform(.5, .7), rng.uniform(.38, .5), rng.uniform(.3, .42)), (-.8+.8*(i % 3), -.32+.64*(i//3 % 2), .84+.38*(i//6)), mat('gep'+c, c, .5), .06) for i, c in enumerate(['#c8452f', '#2f6fb0', '#e2b13a', '#3a3f47', '#3f9a7a', '#8a5a9a', '#d98a3a', '#456'+'a80'][:rng.randrange(6, 9)])]+[box((.06, .06, 1.5), (x, y, 1.3), mat('karren'), .01) for x in (-1.2, 1.2) for y in (-.6, .6)]+[box((2.6, 1.45, .06), (0, 0, 2.05), mat('dach'+farbe, farbe, .4, lack=.4), .02)]
    else: O += [box((1.1, 1.3, .55), (.65, 0, .85), mat('dach'+farbe, farbe, .4, lack=.4), .10), box((.9, 1.2, .3), (-.6, 0, .75), mat('dach'+farbe), .08), box((.12, 1.0, .5), (-.95, 0, 1.1), mat('sitzschwarz', '#24272c', .7), .05), schlauch([(.1, .25, 1.1), (-.1, .25, 1.35)], .03, mat('sitzschwarz'), n=6), zyl(.18, .03, (-.12, .25, 1.36), mat('sitzschwarz'), n=28)]
    return einnetz(O, 'karren')
def tag(kraft=3.4, richtung=(-.55, .75, -1.), warm=(1, .90, .76), himmel=.75, oben='#4aa3df', unten='#fbe3c4'):
    """morning light outside: sun, soft sky"""
    k, f = studio(oben, unten, s=1, key=0, kante=0, fuell=himmel, hdr='monochrome_studio_02_1k.hdr'); d = bpy.data.lights.new('sonne', 'SUN'); d.energy = kraft; d.color = warm; d.angle = .03; o = bpy.data.objects.new('sonne', d); bpy.context.scene.collection.objects.link(o); o.rotation_euler = Vector(richtung).to_track_quat('-Z', 'Y').to_euler(); return o
