"""Models for the coin validator film. Unit: 1 = 1 cm. x = depth of the machine (door on the left at x = -8), z = up, camera side = -y (front wall removed).
The coin leans on the back wall (surface y = 0). Its way (rail, fall, flap, chutes) is a small 2D simulation: weg(), so rolling and bouncing are physical."""
from kern import *
import kern, bpy, bmesh, math, random, functools
from mathutils import Vector, Matrix
RM = 1.1625; DM = .233; YM = -.145                  # coin radius, thickness, y of its middle on the wall
STEIG = math.tan(math.radians(12)); X0, X1 = -7.9, 1.5       # rail from the door to its end
def zr(x): return 1.6-STEIG*(x+5)                   # top of the rail
def zm(x, r=RM): return zr(x)+r/math.cos(math.radians(12))   # middle of a coin that rolls there
SA, SB = -2.1, .55                                  # x of the two coil pairs
DREHP = (2.85, -3.15); LKL = 2.98; WIN = 36.5       # flap: pivot on the divider, length, angle to the horizontal
XL, XR = .36, 5.36                                  # inner walls of the two chutes
# ================================================================= meshes
def rohrnetz(P, r, m, P2=None, radien=None, n=8, zu=False, name='linie'):
    """tube mesh through many points (no smoothing), optional second shape as shape key 'b'"""
    def netz(P):
        P = np.asarray(P, float); T = np.roll(P, -1, 0)-np.roll(P, 1, 0) if zu else np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-9; ref = np.cross(T[0], (.31, .77, .55)); N = []
        for t in T: ref = ref-t*(ref @ t); ref = ref/(np.linalg.norm(ref)+1e-9); N.append(ref.copy())
        N = np.array(N); B = np.cross(T, N); a = np.linspace(0, 2*math.pi, n, endpoint=False); R = r*(np.ones(len(P)) if radien is None else np.asarray(radien)); return (P[:, None]+R[:, None, None]*(np.cos(a)[None, :, None]*N[:, None]+np.sin(a)[None, :, None]*B[:, None])).reshape(-1, 3)
    k = len(P); F = [(i*n+j, i*n+(j+1) % n, ((i+1) % k)*n+(j+1) % n, ((i+1) % k)*n+j) for i in range(k if zu else k-1) for j in range(n)]
    if not zu: F += [tuple(range(n))[::-1], tuple((k-1)*n+j for j in range(n))]
    o = kern._mesh(name, netz(P), F, m)
    if P2 is not None:
        o.shape_key_add(name='a'); q = o.shape_key_add(name='b'); q.data.foreach_set('co', netz(P2).astype('f4').ravel()); q.value = 0
    return o
def platte(pts, y0, y1, m, r=.03, name='platte'):
    """solid from a 2D outline (x, z), counter-clockwise seen from the camera, between y0 (front) and y1"""
    n = len(pts); V = [(x, y0, z) for x, z in pts]+[(x, y1, z) for x, z in pts]; F = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    o = kern._mesh(name, V, F, m); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4]); b.to_mesh(o.data); b.free(); return fase(o, r, 2) if r else o
def leiste(a, b, d, y0, y1, m, r=.03): # wall of thickness d; its upper / left surface runs from a to b
    a, b = np.array(a, float), np.array(b, float); t = (b-a)/np.linalg.norm(b-a); q = np.array((t[1], -t[0]))*d; return platte([a, a+q, b+q, b], y0, y1, m, r, 'leiste')
def verbinden(obs, name):
    bpy.context.view_layer.update(); obs = [mesh(o) if (o.type != 'MESH' or o.modifiers) else o for o in obs]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = name; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
def text(s, gr, tief, m, font='assets/fonts/Montserrat-900.ttf'):
    c = bpy.data.curves.new('text', 'FONT'); c.body = s; c.size = gr; c.extrude = tief; c.bevel_depth = tief*.35; c.bevel_resolution = 2; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.resolution_u = 10
    c.font = bpy.data.fonts.load(ROOT+'/'+font); o = bpy.data.objects.new('text', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
# ================================================================= materials
def MM(n):
    if n == 'gold': return mat('m_gold', '#e2b04a', .27, 1., relief=.05, korn=5, fleck=.12, fleck_farbe='#cf9c3c')
    if n == 'silber': return mat('m_silber', '#d3d4d2', .27, 1., relief=.05, korn=5, fleck=.10, fleck_farbe='#babdbf')
    if n == 'kupfer': return mat('m_kupfer', '#e07a4a', .25, 1., relief=.05, korn=5, fleck=.1)
    if n == 'grau': return mat('m_grau', '#9aa0a6', .33, 1., relief=.05, korn=5, fleck=.1)
    if n == 'gravur': return mat('m_gravur', '#4f5761', .34, 1.)
    if n == 'draht': return mat('draht', '#e8813c', .24, 1., lack=.5)
    if n == 'kern': return mat('ferrit', '#22242a', .45, relief=.2, korn=30)
    if n == 'gehaeuse': return mat('gehaeuse', '#3b4250', .42, lack=.15, relief=.05, korn=30)
    if n == 'wand': return mat('wand', '#4c5566', .5, relief=.05, korn=24)
    if n == 'schnittk': return mat('schnittk', '#8d98ab', .55)
    if n == 'schiene': return mat('schiene', '#e9edf2', .3, lack=.4)
    if n == 'klappe': return mat('klappe', '#ff7a12', .32, lack=.5)
    if n == 'blech': return mat('blech_blau', '#0b62dc', .3, lack=.6)
    if n == 'platine': return mat('platine', '#138a52', .4, lack=.5, fleck=.25, korn=5)
    if n == 'feld': return mat('feld', '#38b8ff', .5, leucht=1.7)
    if n == 'strudel': return mat('strudel', '#ffd31c', .5, leucht=2.3)
    if n == 'kasse': return mat('kassette', '#c4ccd6', .38, 1., relief=.05, korn=8)
# ================================================================= coins (origin = middle, faces look to -y / +y)
def muenze(ring='gold', kern_='silber', zahl='1', loch=0., r=RM, d=DM, name='muenze', perlen=28, rillen=True):
    h = d/2; q = r*.70; t = .035; O = []; n = 200
    prof = [(q, -h+t), (r-.13, -h+t), (r-.10, -h), (r-.03, -h), (r, -h+.03), (r, h-.03), (r-.03, h), (r-.10, h), (r-.13, h-t), (q, h-t)]
    a = dreh(prof, MM(ring), n, 'ring')
    if rillen:
        for v in a.data.vertices:
            R = math.hypot(v.co.x, v.co.y)
            if R > r-.01 and int(round(math.atan2(v.co.y, v.co.x)/(2*math.pi/n))) % 2: v.co.x *= 1-.018/r; v.co.y *= 1-.018/r
    O.append(a)
    if loch: O.append(dreh([(loch, -h), (loch+.09, -h), (loch+.12, -h+t), (q, -h+t), (q, h-t), (loch+.12, h-t), (loch+.09, h), (loch, h)], MM(kern_), n, 'kern'))
    else: O.append(dreh([(0, -h+t), (q-.03, -h+t), (q, -h+t+.02), (q, h-t-.02), (q-.03, h-t), (0, h-t)], MM(kern_), n, 'kern'))
    for s in (1, -1):
        X = []
        if zahl and not loch:
            tx = text(zahl, 1.38*r, .026, MM('gravur')); tx.location = (0, 0, h-t+.012); X.append(tx)
        for i in range(perlen):
            w = 2*math.pi*(i+.5)/perlen; R = (q+r-.13)/2; X.append(kugel(.034, (R*math.cos(w), R*math.sin(w), h-t), MM(ring), sub=2))
        if loch:
            for i in range(8): w = 2*math.pi*i/8; X.append(rohrnetz([((loch+.16+.055*u)*math.cos(w+.05*u), (loch+.16+.055*u)*math.sin(w+.05*u), h-t+.008) for u in range(7)], .028, MM(kern_)))
        if s < 0:
            e = gruppe(X); e.rotation_euler = (math.pi, 0, 0); bpy.context.view_layer.update()
            for o in X: M = o.matrix_world.copy(); o.parent = None; o.matrix_world = M
            bpy.data.objects.remove(e)
        O += X
    o = verbinden(O, name); o.data.transform(Matrix.Rotation(math.pi/2, 4, 'X')); return o
def fremd(name='fremd'): return muenze('kupfer', 'kupfer', '', .30, 1.1, .2, name, 20)
def glatt(farbe, name): return muenze(farbe, farbe, '', 0, RM, DM, name, 0)
# ================================================================= coil: wound copper wire round a black core, axis y, origin = front face
def spule(loc, r=.70, h=.5, flansch=True, richtung=1, m=None):
    d = .052; P = []; ri = r*.38; c = lambda x, y, a0, a1: [(x+d/2*math.cos(a), y+d/2*math.sin(a)) for a in np.linspace(a0, a1, 5)]
    nr = int((r-ri)/d); nh = int(h/d)
    for i in range(nr): P += c(ri+(i+.5)*d, d/2, -math.pi+.15, -.15)
    for i in range(nh): P += c(ri+nr*d-d/2, (i+.5)*d, -math.pi/2+.15, math.pi/2-.15)
    P += [(ri, nh*d)]; w = dreh(P, m or MM('draht'), 72, 'wicklung', achse='y')
    k = dreh([(0, -.03), (ri-.05, -.03), (ri-.01, .01), (ri-.01, h), (0, h)], MM('kern'), 64, 'kern', achse='y'); O = [w, k]
    if flansch: O.append(dreh([(0, h-.01), (r+.06, h-.01), (r+.10, h+.03), (r+.10, h+.09), (r+.06, h+.13), (0, h+.13)], MM('kern'), 64, 'flansch', achse='y'))
    g = gruppe(O, name='spule'); g.location = loc
    if richtung < 0: g.rotation_euler = (0, 0, math.pi)
    return g
# ================================================================= magnetic field: closed loops through the coil axis
def feld(loc, n=10, gr=((1.5, .85), (2.4, 1.35)), r=.026, biegen=True, r0=.10, m='feld', k=1.):
    """loops round the gap at loc; shape key 'b' = pushed aside by a coin. Returns (group, [loops])"""
    O = []; th = np.linspace(0, 2*math.pi, 64, endpoint=False)
    for j, (A, B) in enumerate(gr):
        for i in range(n):
            w = 2*math.pi*(i+.5*j)/n; rho = r0*(1+1.3*j)+A*((1-np.cos(th))/2)**.8*k; y = -B*np.sin(th)*k; nah = np.cos(th) > 0; rb = rho+np.where(nah, np.exp(-(y/.42)**2)*np.maximum(0, 1.28+.16*j-rho), 0); f = lambda R: np.c_[R*math.cos(w), y, R*math.sin(w)]
            O.append(rohrnetz(f(rho), r, MM(m), f(rb) if biegen else None, zu=True, name='feldlinie'))
    g = gruppe(O, name='feld'); g.location = loc; return g, O
def biege(O, paare, art='weich'):
    for o in O: key(o.data.shape_keys.key_blocks['b'], 'value', paare, art)
# ================================================================= eddy currents: comets that circle in the coin
def strudel(ringe=((.30, 2), (.56, 3), (.80, 4), (1.02, 5)), r=.034, y=-.13, m='strudel', name='strudel', faint=True):
    """returns (group, [(ring object, radius)]): turn the ring objects about y"""
    R = []
    for q, n in ringe:
        O = []
        for i in range(n):
            L = 2*math.pi/n*.78; a = np.linspace(0, L, 30)+2*math.pi*i/n; O.append(rohrnetz(np.c_[q*np.cos(a), 0*a+y, -q*np.sin(a)], r, m if not isinstance(m, str) else MM(m), radien=np.linspace(.12, 1., 30)**.8*np.r_[np.ones(28), .8, .4]))
        o = verbinden(O, 'wirbel'); R.append((o, q))
    return gruppe([o for o, _ in R], name=name), R
def kreisen(R, N, f0, tempo=.12, rauf=18):
    """turning speed grows from f0 on; tempo = rad per frame at radius 1"""
    for o, q in R:
        a = 0
        for f in range(1, N+1): a += tempo*(1.5-.55*q)*min(1, max(0, (f-f0)/rauf)); o.rotation_euler = (0, a, 0); o.keyframe_insert('rotation_euler', frame=f)
        for c in kurven(o):
            for k in c.keyframe_points: k.interpolation = 'LINEAR'
# ================================================================= the validator
def schiene(x0=X0, x1=X1, z=0.):
    """white rail with a small lip in front"""
    f = lambda x: zr(x)+z
    return [leiste((x0, f(x0)), (x1, f(x1)), .26, -.44, .05, MM('schiene'), .03), leiste((x0, f(x0)+.13), (x1, f(x1)+.13), .36, -.54, -.44, MM('schiene'), .03)]
def halter(x, z, oben):
    """black arm from the back wall over the coin to the front coil"""
    b = z+.66; ring = dreh([(.735, -.06), (.86, -.06), (.89, -.03), (.89, .23), (.86, .26), (.735, .26)], MM('gehaeuse'), 72, 'schelle', (x, -.92, z), 'y')
    return [ring, box((.5, 1.2, .24), (x, -.55, oben), MM('gehaeuse'), .06), box((.5, .30, oben-b+.02), (x, -.95, (oben+b)/2+.12), MM('gehaeuse'), .06), zyl(.09, .05, (x, -1.12, oben-.02), 'stahl', 'y'), box((.12, .02, .03), (x, -1.15, oben-.02), MM('kern'), 0)]
def spulenpaar(x, z, oben, m=None):
    return [spule((x, -.99, z), flansch=False, m=m), spule((x, -.004, z), flansch=False, m=m)]+halter(x, z, oben)
def glut(name='glut'):                              # copper of its own that can light up: key_glut(m, [(frame, strength)])
    m = mat(name, '#e8813c', .24, 1., lack=.5); next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Color'].default_value = (1, .30, .06, 1); return m
def key_mat(m, was, paare, art='weich'):
    i = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs[was]
    for f, v in paare: i.default_value = v; i.keyframe_insert('default_value', frame=f)
    return m
def pruefer(vorn=True, klappe_an=False, ga=None, gb=None):
    """complete opened validator. Returns dict of the moving parts"""
    G, W, S = MM('gehaeuse'), MM('wand'), MM('schnittk'); xl, xr, zu, zo = -5.3, 5.62, -5.9, 5.0; y0 = -2.0; D = .26
    box((xr-xl, .22, zo-zu), ((xl+xr)/2, .11, (zo+zu)/2), W, .04, 'rueckwand')
    ein = zr(-5.3)-.35; aus = ein+3.15            # opening for the coin in the left wall
    L = [((xl, zo), (xr, zo)), ((xl, zu+D), (XL, zu+D)), ((XR+.0, zu+D), (xr, zu+D))]
    for a, b in L: leiste(a, b, D, y0, .1, G, .05)
    platte([(xl, aus), (xl+D, aus), (xl+D, zo-.1), (xl, zo-.1)], y0, .1, G, .05); platte([(xl, zu), (xl+D, zu), (xl+D, ein), (xl, ein)], y0, .1, G, .05); platte([(XR, zu), (xr, zu), (xr, zo-.1), (XR, zo-.1)], y0, .1, G, .05)
    schiene(); H = zm(SA)
    spulenpaar(SA, zm(SA), 4.05, ga); spulenpaar(SB, zm(SB)+.25, 4.05, gb)
    # chutes: left return, right cash box
    platte([(XL-.2, zu), (XL, zu), (XL, zr(1.0)-.75), (XL-.2, zr(1.0)-.75)], -1.0, .05, G, .04); platte([(2.77, zu), (2.93, zu), (2.93, DREHP[1]-.10), (2.77, DREHP[1]-.10)], -1.0, .05, G, .03)
    # board with parts, screws, ribs
    box((4.3, .10, 3.9), (-2.55, -.10, -3.35), MM('platine'), .03, 'platine'); rng = random.Random(4)
    for x, z, w, h in ((-3.3, -2.5, 1.2, 1.2), (-1.5, -3.0, .8, .5), (-1.6, -4.3, .55, .9)):
        box((w, .16, h), (x, -.22, z), MM('kern'), .03)
        for s in (-1, 1):
            for i in range(int(h/.16)): box((.09, .05, .05), (x+s*(w/2+.03), -.17, z-h/2+.12+i*.16), 'stahl', 0)
    for i, x in enumerate((-4.2, -3.75, -3.3)): zyl(.17, .5, (x, -.40, -4.6), ('plastik_blau', 'plastik_schwarz', 'plastik_blau')[i], 'y'); zyl(.15, .02, (x, -.655, -4.6), 'stahl', 'y')
    for i in range(14): box((.17, .07, .09), (-.75-.0*i-.32*(i % 3), -.18, -1.9-.0-.24*(i//3)), ('plastik_gelb', 'plastik_grau', 'plastik_weiss')[i % 3], .015)
    for i in range(9): z = -5.15+.38*i; rohrnetz([(-4.6+.1*(i % 2), -.16, z*.28-3.6), (-4.6+.5+.1*i, -.16, z*.28-3.6), (-4.6+.8+.1*i, -.16, z*.28-3.3)], .014, 'messing')
    for x, z in ((-4.55, -1.62), (-.55, -1.62), (-4.55, -5.1), (-.55, -5.1), (4.9, 4.5), (-4.8, 4.5)): zyl(.13, .12, (x, -.17, z), 'stahl', 'y'); box((.19, .02, .035), (x, -.235, z), MM('kern'), 0)
    for i in range(5): box((.10, .3, 1.0), (2.3+.5*i, -.12, 4.1), G, .03)
    for x, z, y, zi in ((SA, zm(SA), -1.2, -1.9), (SB, zm(SB)+.25, -1.2, -2.2)):        # leads from the front coils along the arm to the board
        for s, f in ((-.07, 'plastik_rot'), (.07, 'plastik_schwarz')): schlauch([(x+s, -1.02, z+.80), (x+s, -1.14, z+1.0), (x+s, -1.14, 3.6), (x+s+.42, -1.0, 4.0), (x+s+.62, -.45, 4.15), (x+s+.70, -.04, 4.15)], .035, f)
    r = {}; r['klappe'] = klappe(); klappe_stellen(r['klappe'], 1 if klappe_an else 0); return r
def klappe():
    """orange flap; local +x = from the pivot to its tip"""
    a = platte([(0, -.07), (LKL-.1, -.05), (LKL, 0), (LKL-.1, .05), (0, .07)], -.95, -.02, MM('klappe'), .03, 'klappe'); b = zyl(.15, 1.0, (0, -.49, 0), MM('klappe'), 'y'); c = zyl(.075, 1.12, (0, -.50, 0), 'stahl', 'y'); d = [box((LKL-.5, .10, .16), (LKL/2, y, -.10), MM('klappe'), .03) for y in (-.9, -.08)]
    g = gruppe([a, b, c]+d, name='klappe'); g.location = (DREHP[0], 0, DREHP[1]); return g
def klappe_winkel(u): return -math.radians(WIN+(180-2*WIN)*u)         # u = 0 rest: over the right chute (coin goes back), 1 = over the left chute (coin goes to the box)
def klappe_stellen(g, u): g.rotation_euler = (0, klappe_winkel(u), 0)
def tuer(aussen=True):
    """blue door sheet in section on the left with the slot and its steel frame, and the way back to the tray"""
    z0, z1 = zr(-7.9)-.10, zr(-7.9)+2.6
    for a, b in ((z1, 11), (-9.0, z0)): platte([(-8.15, a), (-7.9, a), (-7.9, b), (-8.15, b)], -3.2, 3.5, MM('blech'), .04)
    for a, b in ((z1, z1+.5), (z0-.5, z0)): platte([(-8.38, a), (-8.15, a), (-8.15, b), (-8.38, b)], -2.2, 2.2, 'stahl', .06)
    leiste((-8.0, z1+.12), (-5.2, zr(-5.2)+2.62), .14, -.62, .1, MM('gehaeuse'), .03)
def rueckgabe():
    """duct under the validator: from the left chute down to the tray in the door"""
    G = MM('gehaeuse'); p = [(2.80, -6.4), (2.80, -8.0), (1.9, -8.9), (-9.6, -11.5)]
    for a, b in zip(p, p[1:]): leiste(b, a, -.2, -1.0, .05, MM('schiene'), .03)
    leiste((-7.9, -8.15), (.36, -6.25), .2, -1.0, .05, G, .03); platte([(-9.0, -11.7), (3.0, -9.1), (3.0, -5.9), (.3, -5.9), (-9., -8.2)], .02, .25, MM('wand'), .03)
def rolle_kasse(n=70, seed=5):
    """steel cash box in section under the right chute, full of coins"""
    x0, x1, z0, z1 = 0.4, 8.2, -14.4, -10.0; K = MM('kasse'); y0, y1 = -2.6, 2.6
    for q in ([(x0, z0), (x1, z0), (x1, z0+.2), (x0, z0+.2)], [(x0, z0), (x0+.2, z0), (x0+.2, z1), (x0, z1)], [(x1-.2, z0), (x1, z0), (x1, z1), (x1-.2, z1)]): platte(q, y0, y1, K, .04)
    box((x1-x0, .2, z1-z0), ((x0+x1)/2, y1, (z0+z1)/2), K, .04)
    for a in ((2.77, 2.93), (XR, XR+.2)): platte([(a[0], -9.9), (a[1], -9.9), (a[1], -5.8), (a[0], -5.8)], -1.0, .05, MM('gehaeuse'), .03)
    return x0+.2, x1-.2, z0+.2
# ================================================================= way of the coin: circle against walls, rolling friction
@functools.lru_cache(None)
def weg(ziel='rueck', r=RM, start=X0-1.2, v0=9.):
    """2D simulation (cm, s): returns t, x, z, angle. ziel rueck | kasse"""
    S = [((X0-3, zr(X0-3)), (X1, zr(X1))), ((XL, -12), (XL, zr(1.)-.75)), ((XR, 5), (XR, -9.9))]; D = np.array(DREHP); w = math.radians(WIN if ziel == 'rueck' else 180-WIN); S.append((tuple(D), tuple(D+LKL*np.array((math.cos(w), math.sin(w))))))
    if ziel == 'rueck': S[1] = ((XL, -6.0), (XL, zr(1.)-.75)); S += [((2.77, DREHP[1]), (2.77, -8.0)), ((2.8, -8.0), (1.9, -8.9)), ((1.9, -8.9), (-9.6, -11.5)), ((-9.6, -11.5), (-16, -11.6))]
    else: S += [((2.93, DREHP[1]), (2.93, -9.9)), ((-20, -15.0), (20, -15.0))]
    S = [(np.array(a, float), np.array(b, float)) for a, b in S]; p = np.array((start, zm(start, r))); v = np.array((v0, -v0*STEIG)); om = v0/r; a = 0.; dt = 1/6000; T = []
    for i in range(int(2.6/dt)):
        v = v+np.array((0, -981*.55))*dt; p = p+v*dt; a += om*dt
        for A, B in S:
            u = B-A; s = min(1, max(0, (p-A) @ u/(u @ u))); n = p-(A+u*s); d = np.linalg.norm(n)
            if d < r:
                n = n/d; p = p+n*(r-d); vn = v @ n
                if vn < 0:
                    e = .32 if vn < -14 else 0; v = v-(1+e)*vn*n; t = np.array((n[1], -n[0])); vt = v @ t; j = np.clip((om*r-vt)/3, -.35*abs(vn)*(1+e)-.02, .35*abs(vn)*(1+e)+.02); v = v+t*j; om -= 2*j/r
        if i % 12 == 0: T.append((i*dt, p[0], p[1], a))
    return np.array(T)
def zeitpunkt(W, was, wert, nach=0.):           # first time at which x > / z < wert
    c = dict(x=1, z=2)[was]; q = np.where((W[:, 0] >= nach) & (W[:, c] > wert if was == 'x' else (W[:, 0] >= nach) & (W[:, c] < wert)))[0]; return float(W[q[0], 0])
def fahre(o, W, plan, N, y=YM, wank=None):
    """plays the simulated way: plan = [(frame, simulation time), ..], monotone, smooth between"""
    from scipy.interpolate import PchipInterpolator; F, T = zip(*plan); f_ = PchipInterpolator(F, T, extrapolate=True); P = []
    for f in range(1, N+1):
        t = float(np.clip(f_(f), W[0, 0], W[-1, 0])); x, z, a = (np.interp(t, W[:, 0], W[:, i]) for i in (1, 2, 3)); o.location = (x, y, z); o.rotation_mode = 'YXZ'; o.rotation_euler = (0, a, 0) if wank is None else (wank(f)[0], a, wank(f)[1]); o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f); P.append((x, z))
    for c in kurven(o):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
    return P
# ================================================================= can
def dose(farbe='#e23a2e', loc=(0, 0, 0), streif='#ffffff'):
    """33 cl can, 6.6 x 11.5 cm, standing, origin = bottom"""
    c = mat('dose'+farbe, farbe, .28, .55, lack=.6); s = mat('dose'+streif, streif, .3, .3, lack=.6)
    P = [(0, .45), (1.9, .30), (2.35, .0), (2.55, .02), (3.0, .75), (3.28, 1.15)]; a = dreh(P+[(3.28, 1.3), (0, 1.3)], 'stahl', 72); b = dreh([(3.26, 1.2), (3.3, 1.25), (3.3, 9.9), (3.2, 10.2), (2.75, 10.95), (2.6, 11.1), (0, 11.0)], c, 72); d = dreh([(3.31, 4.4), (3.325, 4.45), (3.325, 6.9), (3.31, 6.95)], s, 72, zu=False)
    e = dreh([(2.45, 11.0), (2.72, 11.0), (2.75, 11.35), (2.62, 11.5), (2.48, 11.38), (2.42, 11.0)], 'stahl', 72); g = dreh([(0, 11.03), (2.45, 11.03), (2.45, 11.06), (0, 11.06)], 'stahl', 72); h = dreh([(.32, 11.14), (.85, 11.14), (.85, 11.2), (.32, 11.2)], 'stahl', 48); h.scale = (1, 1.5, 1); h.location = (0, .7, 0)
    o = verbinden([a, b, d, e, g, h], 'dose'); o.location = loc; return o

def haufen(n=58, seed=5, box_=(0.6, 8.0, -14.2), t0=110):
    """coins that have really fallen into the box (rigid bodies, kept in haufen.npz)"""
    p = HIER+'/automat-erkennt-muenze/haufen.npz'; x0, x1, z0 = box_; ym = 2.45
    if not os.path.exists(p):
        sc = bpy.context.scene; bpy.ops.rigidbody.world_add(); rng = random.Random(seed); P = []; C = []
        for g, l in (((9, 7, 1), ((x0+x1)/2, 0, z0-.5)), ((1, 7, 40), (x0-.5, 0, z0+19)), ((1, 7, 40), (x1+.5, 0, z0+19)), ((9, 1, 40), ((x0+x1)/2, -ym-.5, z0+19)), ((9, 1, 40), ((x0+x1)/2, ym+.5, z0+19))):
            o = box(g, l, None, 0); P.append(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type='PASSIVE'); o.rigid_body.collision_shape = 'BOX'; o.rigid_body.friction = .4
        for i in range(n):
            o = zyl(RM, DM, (rng.uniform(x0+1.3, x1-1.3), rng.uniform(-1.2, 1.2), z0+1.5+i*.36), None, n=24); o.rotation_euler = [rng.uniform(-1, 1) for _ in range(3)]; C.append(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type='ACTIVE'); o.rigid_body.collision_shape = 'CYLINDER' if False else 'CONVEX_HULL'; o.rigid_body.friction = .4; o.rigid_body.restitution = .1; o.rigid_body.use_margin = True; o.rigid_body.collision_margin = .005
        sc.rigidbody_world.point_cache.frame_end = t0; sc.rigidbody_world.substeps_per_frame = 30
        for f in range(1, t0+1): sc.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get(); np.savez_compressed(p, M=np.array([np.array(o.evaluated_get(dg).matrix_world) for o in C]))
        bpy.ops.rigidbody.world_remove()
        for o in P+C: bpy.data.objects.remove(o)
        sc.frame_set(1)
    V = [muenze(name='h1'), glatt('gold', 'h2'), glatt('silber', 'h3'), glatt('kupfer', 'h4')]; rng = random.Random(1); O = []; K = Matrix.Rotation(-math.pi/2, 4, 'X')
    for M in np.load(p)['M']:
        o = bpy.data.objects.new('hm', V[rng.choice((0, 0, 0, 1, 2, 3))].data); bpy.context.scene.collection.objects.link(o); o.matrix_world = Matrix(M.tolist()) @ K; O.append(o)
    for v in V: bpy.data.objects.remove(v)
    return O
def oberkante(O, x, y=0., w=1.0): return max(o.matrix_world.translation.z for o in O if abs(o.matrix_world.translation.x-x) < w and abs(o.matrix_world.translation.y-y) < 1.3)
