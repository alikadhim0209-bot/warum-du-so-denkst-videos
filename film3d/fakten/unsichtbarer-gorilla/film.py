"""Invisible gorilla. s1-s3 (and the flashback s5) are one take: everything there is a function of the film time in seconds."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kern import *
import kern, os, sys, math, random, bisect
import numpy as np
D_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D_)
import modelle as Mm
from modelle import *
UNSCHAERFE = 0
SLUG = 'unsichtbarer-gorilla'; ZT = kern.lade(SLUG)[1]
def zeit(sid, wort, n=0):                                 # film time (s) at which a word starts
    s = next(q for q in ZT['shots'] if q['id'] == sid); return [w['start'] for w in s['words'] if norm(w['word']) == norm(wort)][n]
st = lambda a, b, x: (lambda u: u*u*(3-2*u))(min(1, max(0, (x-a)/(b-a))))
# ================================================================== room behind the table: painted once, soft like through a lens
def regal(grau=False):
    import cv2; p = f'{ZW}/regal_{STAND}{"g" if grau else ""}.png'
    if os.path.exists(p): return p
    rng = np.random.default_rng(12); w, h = 1500, 1900; im = np.zeros((h, w, 3), 'f4'); im[:] = np.array([.115, .062, .036])*.8; F = ['#6b3524', '#7d5a34', '#3f4a3a', '#8a4430', '#5b4632', '#a07a48', '#2f3d4a', '#74402c', '#94683a', '#4b2f26', '#b59a6c', '#59382a']
    for r in range(6):
        y1 = 330*(r+1)-20; cv2.rectangle(im, (0, y1), (w, y1+34), (.34, .19, .10), -1); cv2.rectangle(im, (0, y1), (w, y1+7), (.52, .31, .17), -1); x = int(rng.integers(5, 40))
        while x < w-20:
            if rng.random() < .10: x += int(rng.integers(50, 130)); continue
            b = int(rng.integers(26, 62)); hh = int(rng.integers(190, 268)); c = np.array([int(F[int(rng.integers(len(F)))][i:i+2], 16)/255 for i in (1, 3, 5)])*rng.uniform(.62, 1.0); nei = int(rng.integers(-3, 4)) if rng.random() < .8 else int(rng.integers(-24, 24)); P = np.array([(x, y1), (x+b, y1), (x+b+nei, y1-hh), (x+nei, y1-hh)]); cv2.fillPoly(im, [P], tuple(map(float, c)), cv2.LINE_AA)
            cv2.line(im, (x+b//4, y1), (x+b//4+nei, y1-hh), tuple(map(float, c*1.35)), max(2, b//7), cv2.LINE_AA)
            for q in (.18, .74): yy = int(y1-hh*q); cv2.line(im, (x+int(nei*q)+2, yy), (x+b+int(nei*q)-2, yy), tuple(map(float, np.minimum(1, c*1.3+np.array([.20, .14, .04])))), 5)
            x += b+2+abs(nei)//3
    X, Y = np.meshgrid(np.linspace(-1, 1, w), np.linspace(0, 1, h)); li = .62+.55*np.exp(-((X+.55)**2/.5+(Y-.25)**2/.18)); im *= li[..., None]; im = cv2.GaussianBlur(im, (0, 0), 15)
    for x, y, r, c in ((255, 420, 60, (1., .70, .34)), (1290, 760, 34, (1., .62, .30)), (1180, 250, 26, (.95, .66, .36))): g = np.zeros((h, w), 'f4'); cv2.circle(g, (x, y), r, 1., -1, cv2.LINE_AA); im += cv2.GaussianBlur(g, (0, 0), 6)[..., None]*np.array(c)*.42+cv2.GaussianBlur(g, (0, 0), 90)[..., None]*np.array(c)*.5
    im = np.clip(im*.26+im.mean(2, keepdims=True)*np.array([1.30, .90, .60])*.74, 0, 1)*1.25
    im = np.clip(im, 0, 1)
    if grau: im = im.mean(2, keepdims=True).repeat(3, 2)*.75
    cv2.imwrite(p, (im[..., ::-1]*255).astype('u1')); return p
def bildflaeche(pfad, breite, hoehe, loc, name='bildflaeche', kraft=1., alpha=False, folge=0, rot=(math.pi/2, 0, 0)):
    """self lit picture plane; folge = number of frames of an image sequence"""
    import bpy; o = kern._mesh(name, [(-breite/2, -hoehe/2, 0), (breite/2, -hoehe/2, 0), (breite/2, hoehe/2, 0), (-breite/2, hoehe/2, 0)], [(0, 1, 2, 3)]); uv = o.data.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; o.location = loc; o.rotation_euler = rot; o.data.materials.append(bildmat(name, pfad, kraft, alpha, folge)); return o
def bildmat(name, pfad, kraft=1., alpha=False, folge=0):
    import bpy; m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(pfad); t.extension = 'EXTEND'
    if folge: t.image.source = 'SEQUENCE'; t.image_user.frame_duration = folge; t.image_user.frame_start = 1; t.image_user.use_auto_refresh = True
    e = N('ShaderNodeEmission'); e.inputs[1].default_value = kraft; L(t.outputs[0], e.inputs[0]); out = N('ShaderNodeOutputMaterial'); L(e.outputs[0], out.inputs[0])
    if alpha: mx = N('ShaderNodeMixShader'); tr = N('ShaderNodeBsdfTransparent'); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.name = 'deck'; mu.inputs[1].default_value = 1; L(t.outputs[1], mu.inputs[0]); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    return m
# ================================================================== the game table
TIEF = dict(rot=-2.0, schwarz=-.55, gorilla=1.32); RX = 1.55; BR = .36        # lanes (y) and how far the ball centre runs
def zimmer(grau=False, hell=1.):
    """table, game board, shelf, warm light"""
    import bpy; from common import hdri, area; from mathutils import Vector
    hdri('monochrome_studio_02_1k.hdr', .16 if grau else .42, 30); k = .42 if grau else 1.; tisch = holzmat('tischholz', '#8a5630', '#5a331b', 'x', .38, .3, .8); box((16, 11.6, .5), (0, -3.2, -.25), tisch, .12, 'tisch')
    for y in (-5.4, -4.1, -2.8, -1.4, .1, 1.6): box((16, .018, .006), (0, y, .001), ma('fuge', '#2c170b', rau=.9), 0, 'fuge')
    ah = holzmat('brettholz', '#efcf9c', '#dbae72', 'x', .36, .4, 1.); b = box((4.75, 4.1, .16), (0, -1.55, .08), ah, .05, 'brett'); lei = holzmat('leiste', '#c98f55', '#a86d38', 'x', .36, .4, 1.)
    for y in (-3.62, .48): box((4.95, .13, .27), (0, y, .135), lei, .045, 'leiste')
    for n, fn, fa in (('r', lambda u: ROT_Y(u), '#c23a22'), ('s', lambda u: SCHWARZ_Y(u), '#4a4a50')):          # painted lanes
        for d in (-.46, .46): schlauch([(-1.35+2.7*q/14, fn((-1.35+2.7*q/14)/(2*RX)+.5)+d, .158) for q in range(15)], .013, ma('bahnlinie'+n, fa, rau=.5), None, 'linie')
    o = bildflaeche(regal(grau), 15.2, 19.2, (0, 9.5, -1.2), 'regal', 1.); o.visible_diffuse = False
    L_ = [area(Vector((-4.2, -5.2, 7.2)), Vector((0, -.4, .5)), 3.2, 1150*k*hell, (1, .90, .76), 'key'), area(Vector((4.8, -3.5, 4.2)), Vector((0, 0, .8)), 3.5, 330*k*hell, (.95, .96, 1), 'fill'), area(Vector((3.2, 5.2, 5.5)), Vector((0, .6, 1.2)), 2.4, 620*k*hell, (1, .84, .64), 'rim')]
    for q in L_: q.visible_camera = False
    return L_
BZ = .16+BR; ROT_Y = lambda u: -1.98-.78*math.sin(math.pi*min(1, max(0, u)))**.8; SCHWARZ_Y = lambda u: -1.14+.52*math.sin(math.pi*min(1, max(0, u)))
# --- times of the six crossings: hits[0] = start left, hits[6] = sixth arrival, just before "Stopp"
STOPP = zeit('s3', 'Stopp'); HITS = [-.12, 1.10, 2.12, 3.26, 4.78, 5.86, STOPP-.10]
SPRUNG = {0: [(.30, .56, .22)], 1: [(.22, .50, .34), (.50, .70, .14)], 2: [(.36, .58, .16), (.58, .84, .36)], 3: [(.60, .90, .62)], 4: [(.18, .52, .42), (.52, .74, .16)], 5: [(.24, .42, .18), (.42, .64, .34), (.64, .80, .12)]}     # hops: from, to (share of the way), height
def rot_ort(z):
    """red ball: exactly six crossings. In the fourth, while the gorilla waves, it nearly stops in the middle, wobbles and then jumps on"""
    if z <= HITS[0]: return (-RX, ROT_Y(0), BZ), 0
    if z >= HITS[6]: return (-RX, ROT_Y(1), BZ), 6
    i = bisect.bisect_right(HITS, z)-1; u = (z-HITS[i])/(HITS[i+1]-HITS[i]); w = float(np.interp(u, *zip(*((0, 0), (.12, .16), (.26, .37), (.38, .47), (.48, .50), (.56, .49), (.64, .55), (.78, .76), (.90, .92), (1, 1))))) if i == 3 else u-.06*math.sin(2*math.pi*u)*(1 if i % 2 else -1)/2
    x = -RX+2*RX*w; x = x if i % 2 == 0 else -x; y = ROT_Y(w)+(.0, .12, -.10, .05, .14, -.08)[i]*math.sin(2*math.pi*w); hz = 0
    for a, b, h in SPRUNG[i]:
        if a < u < b: q = (u-a)/(b-a); hz = h*4*q*(1-q)
    return (x, y, BZ+hz), i
def schwarz_ort(z):
    """black ball: against the beat, on its own lane"""
    T_ = [-.62, .72, 1.78, 2.86, 4.05, 5.20, 6.45, 7.75]; i = max(0, min(6, bisect.bisect_right(T_, z)-1)); u = min(1, max(0, (z-T_[i])/(T_[i+1]-T_[i]))); x = -RX+2*RX*u; x = -x if i % 2 == 0 else x; return (x, SCHWARZ_Y(u), BZ), i, T_
# --- the gorilla: in from the right on "Ball", waves in the middle on "bleib", out at the left before "Stopp"
G_AN = zeit('s1', 'Ball')-.05; G_DA = zeit('s2', 'bleib')-.12; G_AB = G_DA+.92; G_WEG = STOPP-.14; G_X = 3.75
def gorilla_x(z):
    if z < G_DA: u = (z-G_AN)/(G_DA-G_AN); return G_X*(1-u) if u < .9 else G_X*.1*(1-min(1, (u-.9)/.1))**1.6
    if z < G_AB: return 0.
    u = (z-G_AB)/(G_WEG-G_AB); return -G_X*u*(.35+.65*min(1, u/.12)) if u < .12 else -G_X*u
def gorilla_pose(z):
    x = gorilla_x(z); steht = st(G_DA-.16, G_DA+.06, z)*(1-st(G_AB-.10, G_AB+.10, z)); w = st(G_DA-.10, G_DA+.16, z)*(1-st(G_AB-.20, G_AB+.10, z)); p = misch({**gang(G_X-x), 'kopf': (0, 0, 14)}, dict(heb=0.), steht); p = misch(p, {**winken(math.sin((z-G_DA)*2*math.pi*2.3))}, w); p['gier'] = -58*(1-steht)-4*steht; return (x, TIEF['gorilla'], 0), p
def kugel_kopf(z, seite):
    """head of a doll follows the red ball"""
    x = rot_ort(z)[0]; q = -2.32*(-1 if seite > 0 else 1); return math.degrees(math.atan2(x[0]-q, 1.6+abs(x[0]-q)*.25))
def spiel(zeiten, bilder, grau=False, dichte=8500, gorilla=True):
    """poses the whole take: at frame bilder[i] the film time is zeiten[i]"""
    Mm.GRAU[0] = 1. if grau else 0.; zimmer(grau); K_ = [Kegel('#f6f4ee', '#6b3f22', (-2.32, -1.25, .16), 0), Kegel('#ffbe1a', '#2a2320', (2.33, -1.58, .16), 1)]; r, s = ball('#e30606', BR, 'rot'), ball('#1b1c20', BR, 'schwarz', streif='#6d7078'); rollen(r, bilder, [rot_ort(z)[0] for z in zeiten], BR); rollen(s, bilder, [schwarz_ort(z)[0] for z in zeiten], BR); T_ = schwarz_ort(0)[2]
    for b, z in zip(bilder, zeiten):
        for k, se in zip(K_, (-1, 1)):
            q = 0.
            for i, h in enumerate(HITS):                   # hit: leans back, then pushes
                if (i % 2 == 0) == (se < 0): d = z-h; q += (-9*st(-.03, .05, d)+15*st(.05, .15, d)-6*st(.17, .42, d)) if -.05 < d < .45 and i < 6 else (-9*st(-.03, .06, d)+9*st(.10, .4, d) if i == 6 and d > -.05 else 0)
            for i, h in enumerate(T_):
                if (i % 2 == 1) == (se < 0): d = z-h; q += (-5*st(-.03, .05, d)+8*st(.05, .15, d)-3*st(.17, .4, d)) if -.05 < d < .45 else 0
            k.kipp.rotation_euler = (0, math.radians(-q*se), 0); k.kipp.keyframe_insert('rotation_euler', frame=b); g = kugel_kopf(z, se); k.dreh(b, g*.72, 9); k.blick(b, max(-1, min(1, g/60)), -.7); bl = min(abs(z-q_) for q_ in (1.55, 3.0, 5.05) for q_ in (q_+.35*(se > 0),)); k.auge(b, 1., .12 if bl < .05 else 1.)
    go = None
    if gorilla:
        go = Gorilla(dichte=dichte)
        for b, z in zip(bilder, zeiten): l, p = gorilla_pose(z); go.pose(b, l, **p)
        go.fertig()
    Mm.GRAU[0] = 0.; return K_, r, s, go
CAM = ((0, -12.65, 9.3), (0, -.66, .05), 50)
def take(t):
    ZN = [(t.f0+i)/FPS for i in range(t.N+1)]; spiel(ZN, range(1, t.N+2)); global UNSCHAERFE; UNSCHAERFE = 0
    a = lambda z: (CAM[0][0]+.05*math.sin(z*.8), CAM[0][1]+.10*z*.25, CAM[0][2]+.03*math.sin(z*1.1)); w = [(b, a(z), CAM[1]) for b, z in zip(range(1, t.N+2, 6), ZN[::6])]
    if w[-1][0] < t.N: w.append((t.N, a(ZN[t.N-1]), CAM[1]))
    if t.id == 's3': f = t.wort('Stopp'); w = [q for q in w if q[0] < f]+[(f, a(STOPP), CAM[1]), (f+2, a(STOPP), (0, -.66, .13)), (f+4, a(STOPP), (0, -.66, .02)), (f+7, a(STOPP), CAM[1])]
    c = kamera(w, CAM[2], hand=0)
    for o in (c, c.constraints[0].target):
        for k in kurven(o):
            for q in k.keyframe_points: q.interpolation = 'LINEAR'
def s1(t): take(t)
def s2(t): take(t)
def s3(t): take(t)

# ================================================================== close: the two dolls
def s4(t):
    zimmer(); L_, R_ = Kegel('#f6f4ee', '#6b3f22', (-.80, -1.25, .16), 0), Kegel('#ffbe1a', '#2a2320', (.80, -1.25, .16), 1); r = ball('#e30606', .30, 'rot'); rollen(r, range(1, t.N+2), [(-.02+.5*math.exp(-i/5)*math.cos(i/3.2), -1.60, .46) for i in range(t.N+1)], .30)
    a, u, g = t.wort('Sechs'), t.wort('Und'), t.wort('Gorilla')
    for i in range(6):                                   # six counted balls pop up on the front of the board
        k = kugel(.150, (0, 0, 0), ma('ball_rot', '#e30606', rau=.16, lack=1.), sub=4); x = -.95+.38*i; f0 = a+i*2.6; key(k, 'scale', [(1, (0, 0, 0)), (f0, (0, 0, 0)), (f0+4, (1, 1, 1))], 'federnd'); key(k, 'location', [(1, (x, -2.62, .31)), (f0, (x, -2.62, .31)), (f0+3, (x, -2.62, .62)), (f0+6, (x, -2.62, .31)), (f0+8, (x, -2.62, .37)), (f0+10, (x, -2.62, .31))])
    for k, s in ((L_, 1), (R_, -1)):
        for b in range(1, t.N+2):
            z = st(u-3, u+4, b); h = st(g-1, g+8, b); zaehl = min(5, max(0, (b-a)/2.6)); w0 = -22*s+4*math.sin(b*.3+s); w = w0*(1-z)+66*s*z+78*s*h; k.dreh(b, w, 12*(1-z)-6*z, 0); nk = 6*math.sin((b-a)*.62)*(1-z)*st(a, a+4, b) if b < t.wort('gut')+6 else 0; k.kipp.rotation_euler = (math.radians(nk*.4), math.radians(2*s*z), math.radians(24*s*h)); k.kipp.keyframe_insert('rotation_euler', frame=b)
            k.blick(b, (-.9+1.8*zaehl/5)*(1-z)+.8*s*z, -1.*(1-z)); bl = abs(b-(u-1)) < 1.5; k.auge(b, 1+.32*st(u+3, u+7, b), .12 if bl else 1, .035*st(u+3, u+7, b))
    kamera([(1, (.35, -10.0, 5.0), (0, -1.78, .72)), (g-1, (.05, -9.1, 3.9), (0, -1.68, .56)), (t.N, (.05, -9.1, 3.9), (0, -1.68, .56))], 62, hand=.15)
# ================================================================== flashback: rewind, then the same take again; only the gorilla has light
def s5(t):
    h, m = t.wort('hier'), t.wort('mitten'); a = G_DA-.62; Z_ = []
    for b in range(1, t.N+2):
        if b <= h+3: q = (b-1)/(h+2); stufe = math.floor(q*5)/5*.75+q*.25; Z_.append(STOPP-.35+(a-STOPP+.35)*stufe)
        else: Z_.append(a+(b-h-3)/FPS*1.0)
    spiel(Z_, range(1, t.N+2), True); import bpy; from mathutils import Vector
    d = bpy.data.lights.new('kegel', 'SPOT'); d.energy = 8500; d.spot_size = math.radians(19); d.spot_blend = .45; d.shadow_soft_size = .25; d.color = (1, .86, .62); o = bpy.data.objects.new('kegel', d); bpy.context.scene.collection.objects.link(o); z = bpy.data.objects.new('kz', None); bpy.context.scene.collection.objects.link(z); c = o.constraints.new('TRACK_TO'); c.target = z; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; o.location = (1.2, -5.2, 9.5); X_ = [gorilla_x(q) for q in Z_]
    for b, x in enumerate(X_, 1): z.location = (x, 1.30, .95); z.keyframe_insert('location', frame=b)
    e = lambda b: X_[min(len(X_)-1, b-1)]; zi = Vector(CAM[1]); W_ = [(1, CAM[0], CAM[1], 50), (m-8, (.2, -11.6, 8.4), (0, .15, .35), 52), (m+10, (.25, -8.6, 5.0), (.0, 1.15, .82), 58), (t.N, (-.2, -7.6, 4.0), (e(t.N)*.75, 1.25, .95), 62)]; kamera(W_, 50, hand=.3)
# ================================================================== the experiment on television
TV = kern.W+'/'+SLUG+'/tv'; SP = kern.W+'/'+SLUG+'/spiegel'
def tv_wurf(b):
    """who has the ball: four dolls, throws of 15 frames"""
    F_ = [0, 2, 1, 3]; i = (b+4)//15; return F_[i % 4], F_[(i+1) % 4], ((b+4) % 15)/15
TV_P = [(-1.25, -.35), (1.25, -.35), (-.62, 1.15), (.78, 1.05)]
def tv_bau():
    """black and white players throw an orange ball (rendered small, then shown on the screen)"""
    studio('#6f8f86', '#c9cfae', s=2.2, key=.9); box((14, 12, .3), (0, 2, -.15), ma('tvboden', '#c79a62', rau=.5, relief=.1, korn=3), .02); n = 74; K_ = [Kegel(('#f6f4ee', '#2b2d33')[i in (1, 2)], ('#6b3f22', '#2a2320', '#c98a3a', '#3b2418')[i], (*TV_P[i], 0), i % 3) for i in range(4)]; o = ball('#ff7a14', .30, 'orange', '#7a3206')
    for b in range(1, n):
        p, q, u = tv_wurf(b); A, B = np.array([*TV_P[p], 1.05]), np.array([*TV_P[q], 1.05]); d = (B-A)/np.linalg.norm(B-A); A = A+d*.5; B = B-d*.5; x = A+(B-A)*u; x[2] += 1.15*4*u*(1-u); o.location = x; o.rotation_quaternion = (math.cos(b*.2), math.sin(b*.2), 0, 0); o.keyframe_insert('location', frame=b); o.keyframe_insert('rotation_quaternion', frame=b)
        for i, k in enumerate(K_): a = math.degrees(math.atan2(x[0]-TV_P[i][0], 1.4-(x[1]-TV_P[i][1])*.35)); k.dreh(b, a*.8, -6); w = (12*math.exp(-u*5) if i == p else 0)-(9*math.exp(-(1-u)*6) if i == q else 0); k.kipp.rotation_euler = (math.radians(w), 0, 0); k.kipp.keyframe_insert('rotation_euler', frame=b)
    kamera([(1, (0, -11, 3.0), (0, .3, 1.25)), (n, (.3, -10.6, 3.0), (0, .3, 1.15))], 124); return n-1
def spiegel_bau():
    """what the eye sees: gorilla waves behind the red ball"""
    studio('#7fd0ff', '#ffffff', s=2.0, key=1.5, fuell=1.2); box((14, 6, .3), (0, 0, -.15), holzmat('sp', '#e8b877', '#c98f55', 'x'), .05); g = Gorilla(dichte=4500); r = ball('#e30606', .36, 'rot'); n = 112
    for b in range(1, n): g.pose(b, (-.15, .2, 0), **{**winken(math.sin(b/FPS*2*math.pi*2.1)), 'gier': 0})
    g.fertig(); rollen(r, range(1, n), [(1.7*math.sin(b/14), -1.4, .36) for b in range(1, n)], .36); kamera([(1, (0, -9.5, 2.6), (0, 0, 1.15)), (n, (0, -9.5, 2.6), (0, 0, 1.15))], 78, hand=0); return n-1
def vorrat(was):
    """renders the small sequences once: python3 film.py tv | spiegel"""
    import bpy, cv2; ziel = dict(tv=TV, spiegel=SP)[was]; os.makedirs(ziel, exist_ok=True); reset(); bpy.context.scene.render.fps = FPS; n = dict(tv=tv_bau, spiegel=spiegel_bau)[was](); einstellen(.7, 8); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = dict(tv=(560, 440), spiegel=(420, 420))[was]; bpy.data.cameras[0].sensor_fit = 'VERTICAL'
    for b in range(1, n+1):
        p = f'{ziel}/{b:04d}.png'
        if os.path.exists(p): continue
        s.frame_set(b); s.render.filepath = ziel+'/roh.png'; bpy.ops.render.render(write_still=True); im = cv2.imread(ziel+'/roh.png').astype('f4')/255; h, w = im.shape[:2]; Y, X = np.mgrid[0:h, 0:w].astype('f4'); x, y = X/w*2-1, Y/h*2-1
        if was == 'tv': im = np.stack([np.roll(im[..., 0], -2, 1), im[..., 1], np.roll(im[..., 2], 2, 1)], -1); im = im*1.12+.02; im *= (.86+.14*np.cos(Y*math.pi*2/4))[..., None]; im *= np.clip(1.12-.32*(x*x+y*y)**1.2, 0, 1)[..., None]; cv2.imwrite(p, (np.clip(im, 0, 1)*255).astype('u1'))
        else:
            q = np.sqrt(x*x+y*y); k = .62+.38*q*q; im = cv2.remap(im, ((x*k+1)/2*w).astype('f4'), ((y*k+1)/2*h).astype('f4'), cv2.INTER_LINEAR); a = np.clip((1-q)/.14, 0, 1); a = a*a*(3-2*a); cv2.imwrite(p, (np.dstack([np.clip(im*1.05, 0, 1), a])*255).astype('u1'))
def fernseher(loc, gr=.1):
    """old tube television 5 x 4.3 (units of 10 cm), screen slightly bulged"""
    g = []; holz = holzmat('tvholz', '#a8683a', '#6f3f20', 'x', .32, .6, .9); g.append(box((5.6, 3.4, 4.5), (0, 1.75, 2.45), holz, .22, 'kasten')); g.append(box((5.25, .16, 4.15), (0, .02, 2.45), mat('blende', '#e9e2d0', .4, lack=.3), .16, 'blende')); g.append(box((4.2, .16, 3.42), (-.42, -.05, 2.52), mat('rahmen', '#26272b', .3, lack=.6), .30, 'rahmen'))
    w, h = 3.86, 3.06; form = lambda u, v: (lambda x, z: (-.42+w/2*x*(1-.028*z*z), -.13-.16*(1-.5*(x*x+z*z)), 2.52+h/2*z*(1-.028*x*x)))(2*u-1, 2*v-1); o = flaeche(form, 32, 26, None, 'schirm'); uv = o.data.uv_layers.new()
    for l in o.data.loops: j, i = divmod(l.vertex_index, 32); uv.data[l.index].uv = (i/31, j/25)
    o.data.materials.append(bildmat('schirm', TV+'/0001.png', 1.0, folge=73)); g.append(o)
    for z in (3.75, 3.1): g.append(kern.dreh([(0, 0), (.21, 0), (.24, .04), (.22, .26), (.18, .30), (0, .30)], mat('knopftv', '#3a3b40', .3, lack=.6), 40, 'knopf', (2.14, -.05, z), 'y')); g[-1].rotation_euler = (math.pi/2, 0, 0)
    for i in range(7): g.append(box((.62, .05, .05), (2.14, -.07, 2.35-.15*i), mat('schlitz', '#4b463d', .6), .015, 'schlitz'))
    for s in (-1, 1): g.append(schlauch([(0, 2., 4.68), (.95*s, 2.1, 6.2)], .028, 'stahl', [1.3, .8])); g.append(kugel(.07, (.95*s, 2.1, 6.2), 'stahl', sub=3)); [g.append(kern.dreh([(0, 0), (.12, 0), (.18, .3), (0, .3)], holz, 24, 'fuss', (2.1*s, y, -.02))) for y in (.6, 2.8)]
    g.append(kern.dreh([(0, 4.68), (.38, 4.68), (.34, 4.82), (0, 4.86)], mat('blende2', '#26272b', .3), 32, 'sockel', (0, 2, 0))); e = gruppe(g); e.scale = (gr,)*3; e.location = loc; return e
def genau():
    # skin next to the fine lines of the screen kept its grain with the FAST prefilter
    if not getattr(kern.einstellen, 'genau', 0): f = kern.einstellen; kern.einstellen = lambda *a, **k: (f(*a, **k), setattr(__import__('bpy').context.scene.cycles, 'denoising_prefilter', 'ACCURATE')); kern.einstellen.genau = 1
def s6(t):
    genau()
    if not os.path.exists(TV+'/0073.png'): import subprocess; subprocess.check_call([sys.executable, __file__, 'tv'])
    studio(s=.8, mitte=(0, .9, 1.15), key=.8); import motion as Mo, _poses as Q; from actors import eyes; P = dict(space='sh', dir=(-.10, -.42, .95), palm=(-.30, -.92, .1), pole=(.15, .3, -1), **Q.POINT); Q.POSES.update(zz_hoch=dict(chest=(2, 0, 0), arm_R=dict(P, at=(.040, -.300, .045))), zz_tipp=dict(chest=(2, 0, 0), head=(3, 0, 0), arm_R=dict(P, at=(.035, -.335, -.020), dir=(-.10, -.55, .83))))
    H = [mensch('karim', None, 'sitzt', (-.315, 0), 180, seed=2), mensch('lena', None, 'sitzt', (.335, .03), 180, seed=3)]; z = t.wort('zählten'); fernseher((.02, 1.18, .80), .125); box((.95, .55, .07), (.02, 1.45, .765), 'plastik_weiss', .02); [box((.05, .05, .74), (.02+x, 1.45+y, .37), 'plastik_weiss', .01) for x in (-.4, .4) for y in (-.2, .2)]
    for i, h in enumerate(H):
        with Mo.batch(h):
            Mo.idle(h, 0, t.N, seed=2+i); Mo.set_pose(h, 'zz_hoch', 0, mirror=i == 1); f0 = z-6
            for j in range(9):
                if f0+j*8 < t.N: Mo.set_pose(h, 'zz_tipp', f0+j*8, blend=3, mirror=i == 1); Mo.set_pose(h, 'zz_hoch', f0+j*8+4, blend=3, mirror=i == 1)
            for b in range(0, t.N, 5): p, q, u = tv_wurf(b+2); x = TV_P[p][0]+(TV_P[q][0]-TV_P[p][0])*u; Mo.look(h, (x*.55, 1.15, 1.02), b, head=1., blend=5)
    kamera([(1, (.10, -1.55, 1.42), (.0, 1.0, 1.07)), (t.N, (-.02, -1.12, 1.38), (-.02, 1.0, 1.09))], 50)
# ================================================================== half of them: five look, five do not; the costume comes off
def s7(t):
    studio(s=2.6, mitte=(0, 0, .9)); kern.dreh([(0, -.4), (3.0, -.4), (3.1, -.34), (3.1, -.07), (3.03, 0), (0, 0)], mat('boden7', '#f2f6f8', .35, lack=.25), 128, 'podest', (0, .25, 0)); h, m, k_ = t.wort('Hälfte'), t.wort('Menschen'), t.wort('Gorillakostüm'); rng = random.Random(4); F = ['#f6f4ee', '#ffbe1a', '#e5533d', '#3f8fd8', '#57b36a']; HA_ = ['#6b3f22', '#2a2320', '#c98a3a', '#8d8d92', '#a04a22']
    P = [(-1.05, 2.15), (-1.95, 1.35), (-1.30, .85), (-2.15, .10), (-1.62, -.85)]; K_ = [(Kegel(F[i % 5], HA_[(i*2+1) % 5], (x*s, y+.12*(s > 0), 0), (i+(s > 0)) % 3, mund=1.), s, i) for s in (-1, 1) for i, (x, y) in enumerate(P)]
    g = Gorilla(); innen = Kegel('#f6f4ee', '#c98a3a', (0, 0, 0), 0); ko = innen.kopf; ko.parent = g.g['rumpf']; ko.location = (0, -.02, 1.24); [setattr(q, 'hide_render', True) for q in innen.kipp.children]
    kern.dreh([(.20, -.10), (.27, -.10), (.29, 0), (.27, .05), (.20, .02)], mat('kragenfell', '#4a4e5a', .8, relief=.4, korn=60), 48, 'kragen').parent = g.g['rumpf']; kern.dreh([(0, .0), (.16, .0), (.15, .20), (0, .22)], holzmat('kegelholz', '#f0c88f', '#d59a58', 'z', .38, .45, 1.3), 32, 'hals').parent = g.g['rumpf']; __import__('bpy').data.objects['kragen.020' if 'kragen.020' in __import__('bpy').data.objects else 'kragen'].name; [setattr(q, 'location', (0, 0, 1.0)) for q in g.g['rumpf'].children if q.name.startswith('hals')]; [setattr(q, 'location', (0, 0, 1.0)) for q in g.g['rumpf'].children if q.name.startswith('kragen')]
    for b in range(1, t.N+2):
        z = b/FPS; u = st(k_-7, k_-1, b); auf = st(k_, k_+7, b); hoch = dict(arml=(20, -150, 0), armr=(20, 150, 0), ul=(-6, -74+8*auf, 0), ur=(-6, 74-8*auf, 0), kopf=(0, 0, 0)); p = misch(dict(kopf=(0, 0, 10*math.sin(b*.12)), roll=2.5*math.sin(b*.35), heb=.015*abs(math.sin(b*.35))), hoch, u); g.pose(b, (0, -.35, 0), **p); q = g.g['kopf']; q.location = (.05*auf, -.03+.05*auf, 1.06+.62*auf+.02*math.sin(b*.7)*auf); q.keyframe_insert('location', frame=b); q.rotation_euler = (math.radians(-8*auf), math.radians(9*auf), 0); q.keyframe_insert('rotation_euler', frame=b); s_ = .02+.98*st(k_-1, k_+1, b); ko.scale = (s_*.98,)*3; ko.keyframe_insert('scale', frame=b); innen.dreh(b, 10*math.sin(b*.3)*auf, -4*auf); innen.auge(b, 1.15, .12 if k_+13 <= b <= k_+15 else 1, .03)
    g.fertig(); r = ball('#e30606', .30, 'rot'); rx = lambda b: 1.05*math.sin(b*.13-1.2); rollen(r, range(1, t.N+2), [(rx(b), -1.72, .30) for b in range(1, t.N+2)], .30)
    for k, s, i in K_:
        x, y = k.wurzel.location[:2]
        for b in range(1, t.N+2):
            f0 = h-2+i*1.6; u = st(f0, f0+6, b); ball_w = math.degrees(math.atan2(rx(b)-x, max(1., y+1.72))); gw = math.degrees(math.atan2(0-x, y+.35)); gw = max(-112, min(112, gw)); w = ball_w*(1-u)+gw*.92*u if s < 0 else ball_w; k.dreh(b, w, 12*(1-(u if s < 0 else 0))-6*(u if s < 0 else 0)); k.blick(b, .55*(u if s < 0 else 0), -.8*(1-u if s < 0 else 1)); k.auge(b, 1+.42*(st(f0+2, f0+7, b) if s < 0 else 0), .12 if abs(b-(20+i*9+4*s)) < 1.3 else 1, .05*u if s < 0 else 0); hu = math.sin(math.pi*min(1, max(0, (b-f0)/8)))*.16 if s < 0 else 0; k.wurzel.location[2] = hu; k.wurzel.keyframe_insert('location', frame=b)
    kamera([(1, (-1.5, -13.2, 7.2), (-.05, .15, .62)), (m, (-.4, -12.4, 6.0), (0, .15, .80)), (k_-1, (.2, -9.4, 4.4), (0, .0, 1.25)), (t.N, (.4, -7.6, 3.5), (0, -.2, 1.55))], 55)
# ================================================================== the eye (1 unit = 1 cm)
def irisbild():
    import cv2; p = f'{ZW}/iris_{STAND}.png'
    if os.path.exists(p): return p
    n = 1400; Y, X = np.mgrid[0:n, 0:n].astype('f4'); x, y = (X/n*2-1)*1.25, (Y/n*2-1)*1.25; r = np.sqrt(x*x+y*y); w = np.arctan2(y, x); rng = np.random.default_rng(3); sm = lambda a, b, v: (lambda u: u*u*(3-2*u))(np.clip((v-a)/(b-a), 0, 1)); R = r/.60; polar = rng.standard_normal((64, 1440)).astype('f4'); fa = cv2.GaussianBlur(np.tile(polar, (1, 3)), (0, 0), sigmaX=1.6, sigmaY=11)[:, 1440:2880]; fa /= fa.std(); wb = w+.05*np.sin(R*9)+.02*np.sin(w*7); F_ = cv2.remap(np.hstack([fa, fa[:, :4]]), ((wb+math.pi)/(2*math.pi)*1440 % 1440).astype('f4'), (np.clip(R, 0, 1)*63).astype('f4'), cv2.INTER_LINEAR)
    c = lambda h: np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)]); mi = lambda a, b, u: a*(1-u[..., None])+b*u[..., None]; base = mi(np.broadcast_to(c('#c67a2c'), (n, n, 3)), np.broadcast_to(c('#6b3512'), (n, n, 3)), sm(.45, .95, R)); base = base*(1+.30*F_[..., None]*sm(.30, .45, R)[..., None]); base = mi(base, np.broadcast_to(c('#e8a850'), (n, n, 3)), .55*np.exp(-((R-.55-.04*np.sin(w*11+F_))/.07)**2)); base = mi(base, np.broadcast_to(c('#2a140a'), (n, n, 3)), sm(.86, 1.0, R)*.9); base = mi(base, np.broadcast_to(c('#050405'), (n, n, 3)), 1-sm(.375, .405, R+.006*np.sin(w*23)))
    ws = np.broadcast_to(c('#f7f1ec'), (n, n, 3)).copy(); ws = mi(ws, np.broadcast_to(c('#e9b9a8'), (n, n, 3)), .55*sm(.75, 1.22, r)); ad = np.zeros((n, n), 'f4')
    for _ in range(46):
        a = rng.uniform(0, 2*math.pi); q = 1.24; pts = []
        for j in range(26): pts.append((int((q*math.cos(a)/1.25+1)/2*n), int((q*math.sin(a)/1.25+1)/2*n))); q -= rng.uniform(.008, .024); a += rng.normal(0, .022)
        for j in range(25): cv2.line(ad, pts[j], pts[j+1], float(1-j/26), 3 if j < 8 else 2, cv2.LINE_AA)
    ws = mi(ws, np.broadcast_to(c('#c8483e'), (n, n, 3)), .5*cv2.GaussianBlur(ad, (0, 0), 1.2)); im = mi(base, ws, sm(.97, 1.05, R)); cv2.imwrite(p, (np.clip(im, 0, 1)[..., ::-1]*255).astype('u1')); return p
def s8(t):
    if not os.path.exists(SP+'/0111.png'): import subprocess; subprocess.check_call([sys.executable, __file__, 'spiegel'])
    import bpy; studio(s=2.6, mitte=(0, 0, 0), key=.75, fuell=.9); n = 1.2; sch, di, ni = t.wort('schauten'), t.wort('direkt'), t.wort('nichts'); auge = gruppe([]); A_ = lambda o: (setattr(o, 'parent', auge), o)[1]
    m = mat('augapfel', '#ffffff', .16, lack=.9); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.radians(-90), 0, 0); s_ = 1/2.5; mp.inputs['Scale'].default_value = (s_,)*3; mp.inputs['Location'].default_value = (.5, .5, 0); L(tc.outputs['Object'], mp.inputs[0]); ti = N('ShaderNodeTexImage'); ti.image = bpy.data.images.load(irisbild()); ti.extension = 'EXTEND'; L(mp.outputs[0], ti.inputs[0]); L(ti.outputs[0], p.inputs['Base Color'])
    A_(kugel(n, (0, 0, 0), m, sub=6)); kap = lambda q, d, r0: (lambda x, z: (x, -(math.sqrt(max(0, r0*r0-x*x-z*z))-d), z))
    hh = mat('hornhaut', '#ffffff', .0, lack=1., alpha=.10); A_(flaeche(lambda u, v: (lambda r, w: (r*math.cos(w), -(.50+math.sqrt(.80**2-r*r)), r*math.sin(w)))(v*.63, u*2*math.pi), 64, 20, hh, 'hornhaut', zu_u=True))
    sp = flaeche(lambda u, v: (lambda x, z: (x, -(.515+math.sqrt(max(.01, .80**2-min(.55, x*x+z*z)))), z))((2*u-1)*.365, (2*v-1)*.365), 24, 24, None, 'spiegelbild'); uv = sp.data.uv_layers.new()
    for l in sp.data.loops: j, i = divmod(l.vertex_index, 24); uv.data[l.index].uv = (i/23, j/23)
    sm_ = bildmat('spiegelbild', SP+'/0001.png', .95, True, 111); sm_.node_tree.nodes['deck'].inputs[1].default_value = .90; sp.data.materials.append(sm_); A_(sp)
    ring = kern.dreh([(.655+.018*math.cos(a), .018*math.sin(a)) for a in np.linspace(0, 2*math.pi, 12, endpoint=False)], mat('gruenring', '#10d850', .4, leucht=.75), 96, 'ring', (0, -1.17, 0), 'y'); st_ = [ring]
    for a in range(4): q = box((.17, .03, .036), (.74*math.cos(a*math.pi/2), -1.17, .74*math.sin(a*math.pi/2)), 'licht_gruen' if False else mat('gruenring', ''), .008, 'strich'); q.rotation_euler = (0, -a*math.pi/2, 0); st_.append(q)
    rg = gruppe(st_); A_(rg); key(rg, 'scale', [(1, (1.9, 1, 1.9)), (sch, (1.75, 1, 1.75)), (sch+5, (1, 1, 1)), (di+6, (1, 1, 1)), (di+9, (1.07, 1, 1.07)), (di+12, (1, 1, 1))]); D = math.radians; key(rg, 'rotation_euler', [(1, (0, 0, 0)), (sch, (0, D(60), 0)), (sch+5, (0, D(90), 0))])
    B_ = [(1, (0, 0, D(21))), (14, (0, 0, D(21))), (17, (D(3), 0, D(-19))), (30, (D(3), 0, D(-18))), (33, (D(-3), 0, D(14))), (sch-1, (D(-3), 0, D(14))), (sch+2, (0, 0, 0)), (di+10, (D(.6), 0, D(-1))), (ni+3, (0, 0, D(.8))), (ni+6, (D(5), 0, D(10))), (t.N, (D(5), 0, D(8.5)))]; key(auge, 'rotation_euler', B_, 'linear')
    # lids and skin: rows from the edge outwards
    def rand(a, zu=0.): c, s = math.cos(a), math.sin(a); return 1.13*c, (.60 if s > 0 else .47)*abs(s)**.85*(1 if s > 0 else -1)+.05*c
    def haut_(u, v):
        a = u*2*math.pi; ex, ez = rand(a); c, s = math.cos(a), math.sin(a); q = max(0, v-.06)/.94; d = 5.4*q**1.7; x, z = ex+c*d*.9, ez+s*d*1.05
        ey = -math.sqrt(max(.05, 1.27**2-min(1.5, ex*ex+ez*ez)))-.015
        if v < .06: k = v/.06; return (ex, ey+.16*(1-k)**1.3, ez+.012*(1-k)*(1 if s < 0 else -1))
        rr = math.hypot(x, z); kugel_y = -math.sqrt(max(0, 1.36**2-min(1.80, x*x+z*z))); ge = -.72-.30*math.exp(-((z-2.7)/.9)**2)*(1-.12*x*x*.3)+.05*x+.25*max(0, -z-1.2)*.0; w = st(.95, 2.0, rr*(1 if s > 0 else 1.12)); y = kugel_y*(1-w)+ge*w; fal = .16*math.exp(-((d-.42)/.085)**2)*max(0, s)**.5 if s > 0 else .05*math.exp(-((d-.62)/.14)**2)*max(0, -s)**.7; return (x, min(y, ey if d < .1 else 9)+fal-.05*math.exp(-(d/.10)**2), z)
    hm = mat('lidhaut', '#dfa283', .46, sss=.12, sss_r=.12, relief=.30, korn=13, fleck=.18, fleck_farbe='#cf8a6e'); flaeche(haut_, 260, 150, hm, 'haut', zu_u=True); fe = mat('feucht', '#e58f86', .1, lack=1.); kugel(.17, (-1.02, -.70, -.07), fe, (.9, .55, .7), 4); schlauch([(rand(a)[0]*.985, -math.sqrt(1.27**2-min(1.5, rand(a)[0]**2+rand(a)[1]**2))+.02, rand(a)[1]+.012) for a in np.linspace(math.pi*1.06, math.pi*1.94, 24)], .022, fe)
    rng = random.Random(3); wm = mat('wimper', '#1a100c', .4); V = []
    for i in range(150):
        o_ = i < 100; a = (math.pi*(.05+.90*(i+rng.random())/100)) if o_ else math.pi*(1.10+.82*(i-100+rng.random())/50); ex, ez = rand(a); ey = -math.sqrt(max(.05, 1.27**2-min(1.5, ex*ex+ez*ez)))-.05; l = rng.uniform(.34, .50) if o_ else rng.uniform(.18, .28); c = ex*.34+rng.uniform(-.06, .06); g_ = 1 if o_ else -1; V.append([(ex, ey, ez+.01*g_), (ex+c*l*.4, ey-l*.55, ez+g_*l*.10), (ex+c*l*.8, ey-l*.85, ez+g_*l*.42), (ex+c*l*1.1, ey-l*.92, ez+g_*l*.85)])
    haare = lambda V, r, m, n: (lambda h: (h.add_curves([4]*len(V)), h.position_data.foreach_set('vector', np.array(V, 'f4').ravel()), (h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT')).data.foreach_set('value', np.tile(np.array([1, .9, .6, .12], 'f4')*r, len(V))), h.materials.append(m), bpy.context.scene.collection.objects.link(bpy.data.objects.new(n, h))))(bpy.data.hair_curves.new(n)); haare(V, .015, wm, 'wimpern'); V = []
    for i in range(620):
        u = rng.random(); x = -1.9+4.2*u; z = 2.35+.42*math.sin(math.pi*min(1, u*1.1))-.25*u+rng.uniform(-.24, .24)*(1-.6*u); y = haut_(0, 0)[1]*0-1.02-.02*rng.random()+.03*x; l = rng.uniform(.35, .6); d = (.75, -.12, .55-1.0*u); V.append([(x+d[0]*l*k, y+d[1]*l*k*(1-.4*k), z+d[2]*l*k) for k in (0, .35, .7, 1)])
    haare(V, .017, mat('braue8', '#3a2318', .5), 'braue'); kamera([(1, (.5, -11.6, .5), (0, -.8, .10)), (sch, (.25, -9.6, .3), (0, -.9, .0)), (di+8, (.05, -7.2, .1), (0, -1.0, -.10)), (t.N, (0, -6.2, .05), (.02, -1.0, -.10))], 78, hand=.25)
# ================================================================== head in section (from the brain freeze film, faces left; 1 unit = 10 cm)
def hirn():
    import importlib.util; p = HIER+'/hirnfrost/film.py'; q = importlib.util.spec_from_file_location('hirnfrost_film', p); m = importlib.util.module_from_spec(q); q.loader.exec_module(m); return m
def augen_(H, eltern=None):
    a = H.augen(); [setattr(o, 'hide_render', o.location[1] > 0) for o in a]; a = [o for o in a if o.location[1] < 0]; a += [kugel(.086, (-.010, -.307, 0), mat('iris9', '#8a4a1c', .2, lack=1.), (.80, 1, 1), 4), kugel(.045, (-.050, -.308, 0), mat('pupille9', '#0a0a0c', .1, lack=1.), (.66, 1, 1), 4)]; return a
SEH = [(1.9, -2.95, 0), (3.2, -2.5, .1), (4.8, -1.6, .45), (6.0, -.75, .9), (7.6, -.55, 1.4), (9.6, -.55, 1.5), (11.8, -.55, 1.1), (14.0, -.55, .9)]; STIRN = [(14.0, -.55, .9), (13.8, -.6, 4.2), (11.6, -.65, 7.2), (8.0, -.65, 8.6), (4.6, -.65, 7.7), (2.6, -.7, 6.0)]
def lauf(o, P, f0, f1, aus=None):
    """glowing point along a path (cm) from frame f0 to f1; aus = frame at which it fades"""
    P = np.array(P, float)*.1; Q_ = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]; Q_ += [.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3) for u in np.linspace(0, 1, 14, endpoint=False)]
    Q_ = np.array(Q_+[P[-1]]); L_ = np.cumsum([0]+list(np.linalg.norm(np.diff(Q_, axis=0), axis=1))); L_ /= L_[-1]
    for b in range(max(1, int(f0)-1), int(f1)+2): u = min(1, max(0, (b-f0)/(f1-f0))); u = u*.35+.65*u*u*(3-2*u); o.location = [np.interp(u, L_, Q_[:, k]) for k in range(3)]; o.keyframe_insert('location', frame=b)
def s9(t):
    H = hirn(); studio(s=1.6, mitte=(.6, 0, 0)); k = H.kopfschnitt(); augen_(H); au, an, ab, ko, za = (t.wort(w) for w in ('Auge', 'an', 'aber', 'Kopf', 'zählt')); gelb = mat('sehnerv', '#ffd21c', .3, sss=.1, sss_r=.02, lack=.5); schlauch([tuple(np.array(p)*.1) for p in SEH], .030, gelb, [1.2, 1.1, 1, 1, 1, 1, 1, 1.6]); schlauch([tuple(np.array(p)*.1) for p in STIRN], .022, mat('bahn2', '#ffe58a', .35, lack=.4), [1.4, 1, 1, 1, 1, 1.6])
    g = Gorilla(.36, 5200)
    for b in range(1, t.N+2): g.pose(b, (-1.02, -.45, -.62), **{**winken(math.sin(b*.55)), 'gier': 62})
    g.fertig(); box((.95, .95, .06), (-1.05, -.55, -.655), holzmat('podest', '#e8b877', '#c98f55', 'x'), .02); r = ball('#e30606', .115, 'rot'); rollen(r, range(1, t.N+2), [(-.86+.10*math.sin(b*.16), -.86, -.51) for b in range(1, t.N+2)], .115)
    rot, gra = mat('licht_r', '#f01208', .25, leucht=.5, lack=.6), mat('licht_g', '#6f7787', .35, leucht=.12, lack=.6)
    for i in range(3):
        a = kugel(.078-.012*i, (0, 0, 0), rot, sub=3); d = i*3; lauf(a, [(-8.2, -8.6, -4.6), (-3.5, -5.6, -2.0), (-.6, -3.3, 0), (1.9, -2.95, 0)]+SEH[1:], 5+d, ko-6+d); key(a, 'scale', [(1, (0, 0, 0)), (4+d, (0, 0, 0)), (7+d, (1, 1, 1))]); lauf(a, STIRN, ko-5+d, za+4+d)
        c = kugel(.074-.012*i, (0, 0, 0), gra, sub=3); lauf(c, [(-7.0, -5.4, .3), (-4.0, -4.4, .4), (-.6, -3.2, .15), (1.9, -3.1, .2)]+[(x, y-.25, z+.22) for x, y, z in SEH[1:6]], 9+d, ko+d); key(c, 'scale', [(1, (0, 0, 0)), (8+d, (0, 0, 0)), (11+d, (1, 1, 1)), (ab-2+d, (1, 1, 1)), (ko-4+d, (0, 0, 0))])
    ra = [box((1.02, .05, .05), (0, 0, z), mat('rahmen9', '#b9733a', .4, lack=.4), .015) for z in (-.17, .17)]+[box((.05, .06, .40), (x, 0, 0), mat('rahmen9', ''), .015) for x in (-.51, .51)]+[zyl(.010, 1.0, (0, 0, 0), 'stahl', 'x')]
    for i in range(10):
        p = kern.dreh([(.012+.063*math.sin(math.pi*j/12), -.040*math.cos(math.pi*j/12)) for j in range(13)], ma('ball_rot', '#e30606', rau=.16, lack=1.), 32, 'perle', (0, 0, 0), 'x'); x1 = .445-.082*i; x0 = x1-.17 if i >= 0 else x1; f0 = za-1+i*2.6; ra.append(p)
        if i < 6: key(p, 'location', [(1, (x0, 0, 0)), (f0, (x0, 0, 0)), (f0+3, (x1, 0, 0))], 'raus')
        else: p.location = (.445-.082*i-.17, 0, 0)
    re = gruppe(ra); re.location = (.66, -.20, .56); re.rotation_euler = (0, 0, 0); key(re, 'scale', [(1, (0, 0, 0)), (ko-3, (0, 0, 0)), (ko+4, (1.12, 1.12, 1.12)), (ko+7, (1, 1, 1))])
    kamera([(1, (-1.1, -5.4, .2), (-.52, -.2, -.20)), (au+3, (-.8, -5.3, .3), (-.36, -.15, -.12)), (ko, (.3, -6.4, .6), (.50, 0, .05)), (za+8, (.4, -5.2, .7), (.56, 0, .25)), (t.N, (.4, -4.9, .7), (.58, 0, .28))], 58)
def s10(t):
    H = hirn(); studio('#071238', '#1b3a7a', s=1.7, mitte=(0, 0, 0), key=.10, fuell=.10, kante=.9); import bpy; from mathutils import Vector; k = H.kopfschnitt(); g_ = gruppe(list(k.values())+augen_(H)); g_.scale = (.70,)*3; g_.location = (-.02, .10, .72); f, da, du = t.wort('Taschenlampe'), t.wort('Daneben'), t.wort('dunkel'); B0 = -1.36
    d = bpy.data.lights.new('kopflicht', 'SPOT'); d.energy = 60; d.spot_size = math.radians(80); d.shadow_soft_size = .3; q = bpy.data.objects.new('kopflicht', d); bpy.context.scene.collection.objects.link(q); q.location = (.9, -3.6, 2.6); q.rotation_euler = (Vector((.75, 0, .8))-q.location).to_track_quat('-Z', 'Y').to_euler(); d.spot_blend = .7
    bo = kern.dreh([(0, -.3), (1.72, -.3), (1.78, -.26), (1.78, -.05), (1.74, 0), (0, 0)], mat('boden10', '#2f55a8', .7), 128, 'podest', (0, -.35, B0)); zi = lambda b: (-.66-.12*st(da-3, da+9, b)+(.24-.10*st(da-3, da+9, b))*math.sin((b-f)*.13+.2), -.62, B0+.20); r = ball('#e30606', .20, 'rot'); rollen(r, range(1, t.N+2), [zi(b) for b in range(1, t.N+2)], .20); S0 = Vector((-.19, -.05, 1.04))
    la = bpy.data.lights.new('lampe', 'SPOT'); la.spot_size = math.radians(25); la.spot_blend = .25; la.shadow_soft_size = .03; la.color = (1, .96, .88); lo = bpy.data.objects.new('lampe', la); bpy.context.scene.collection.objects.link(lo); lo.location = S0; key(la, 'energy', [(1, 0.)]+[(q+d, e) for q in (11, 17, 23) for d, e in ((0, 0.), (1, 170.), (3, 120.), (4, 0.))]+[(f-1, 0.), (f+1, 260.), (f+3, 60.), (f+5, 300.)], 'linear')
    km = bpy.data.materials.new('strahl'); km.use_nodes = True; nt = km.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; em = N('ShaderNodeEmission'); em.inputs[0].default_value = (1, .90, .62, 1); em.inputs[1].default_value = 1.7; tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; iv = N('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L(lw.outputs['Facing'], iv.inputs[1]); pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.6; L(iv.outputs[0], pw.inputs[0]); tc = N('ShaderNodeTexCoord'); se = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], se.inputs[0]); mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = .98; mr.inputs['To Min'].default_value = .55; mr.inputs['To Max'].default_value = .0; L(se.outputs['Z'], mr.inputs[0]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(pw.outputs[0], mu.inputs[0]); L(mr.outputs[0], mu.inputs[1]); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); ou = N('ShaderNodeOutputMaterial'); L(mx.outputs[0], ou.inputs[0])
    ke = flaeche(lambda u, v: (math.tan(math.radians(8.3))*v*math.cos(u*2*math.pi), math.tan(math.radians(8.3))*v*math.sin(u*2*math.pi), v), 72, 12, km, 'strahl', zu_u=True); ke.location = S0; ke.visible_shadow = False; ke.visible_diffuse = False; ke.visible_glossy = False
    lk = kern.dreh([(0, -.16), (.055, -.16), (.06, -.14), (.06, .02), (.095, .10), (.095, .16), (.075, .16), (.06, .08), (0, .07)], mat('lampe', '#f2b61c', .25, lack=.8), 48, 'taschenlampe'); key(lk, 'scale', [(1, (0, 0, 0)), (2, (.05, .05, .05)), (8, (.85, .85, .85))], 'federnd'); lk.location = S0
    for b in range(1, t.N+2):
        z = Vector(zi(b)); v = z-S0; e = v.to_track_quat('Z', 'Y').to_euler(); ke.rotation_euler = e; ke.scale = (v.length*1.05,)*3 if b >= f or any(q < b < q+4 for q in (11, 17, 23)) else (0, 0, 0); lk.rotation_euler = e; lo.rotation_euler = v.to_track_quat('-Z', 'Y').to_euler(); lo.location = S0+v.normalized()*.20; lo.keyframe_insert('location', frame=b); [o.keyframe_insert('rotation_euler', frame=b) for o in (ke, lk, lo)]; ke.keyframe_insert('scale', frame=b)
    for c in kurven(ke):
        if c.data_path == 'scale': [setattr(p, 'interpolation', 'CONSTANT') for p in c.keyframe_points]
    g = Gorilla(.52)
    for b in range(1, t.N+2): u = st(da-3, da+3, b); w = math.sin((b-da)*.62); g.pose(b, (.36+.11*u, -.55, B0), **{**misch(dict(kopf=(4, 0, -20+22*math.sin(b*.16)), roll=2.5*math.sin(b*.3)), winken(w, beide=True), u), 'gier': -14, 'heb': .05*abs(math.sin((b-da)*.31))*u})
    g.fertig(); from common import area; x = area(Vector((1.9, 1.9, .9)), Vector((.30, -.55, B0+.6)), .8, 85, (.55, .72, 1), 'umriss'); x.visible_camera = False; y = area(Vector((-.9, 2.0, .5)), Vector((.30, -.55, B0+.6)), .6, 40, (.55, .72, 1), 'umriss2'); y.visible_camera = False
    kamera([(1, (.45, -7.7, .15), (.06, 0, -.46)), (da, (.1, -7.5, .05), (.0, -.1, -.50)), (t.N, (-.25, -7.1, -.05), (-.02, -.2, -.54))], 55)
# ================================================================== the fridge, seen from inside (metres)
def kuechenbild():
    import cv2; p = f'{ZW}/kueche_{STAND}.png'
    if os.path.exists(p): return p
    w, h = 1000, 1400; im = np.zeros((h, w, 3), 'f4'); im[:] = (.93, .87, .76); R_ = lambda x, y, b, hh, c: cv2.rectangle(im, (x, y), (x+b, y+hh), c, -1)
    for x in (0, 250, 690, 880): R_(x+8, 90, 225 if x != 880 else 110, 420, (.42, .66, .66)); R_(x+20, 104, 200 if x != 880 else 90, 392, (.50, .74, .73)); R_(x+190 if x != 880 else x+90, 420, 10, 50, (.9, .75, .4))
    R_(475, 110, 215, 400, (.80, .93, 1.)); R_(575, 110, 12, 400, (1, 1, 1)); R_(475, 300, 215, 10, (1, 1, 1)); R_(0, 780, w, 40, (.70, .48, .28)); R_(0, 820, w, 600, (.45, .69, .68)); [R_(x, 820, 8, 600, (.33, .55, .55)) for x in range(0, w, 240)]; R_(120, 690, 70, 90, (.86, .35, .22)); R_(230, 660, 40, 120, (.95, .80, .35)); im = cv2.GaussianBlur(im, (0, 0), 19); cv2.imwrite(p, (np.clip(im, 0, 1)[..., ::-1]*255).astype('u1')); return p
def s11(t):
    genau()
    import bpy, motion as Mo; from actors import eyes; from common import hdri, area; from mathutils import Vector; hdri('monochrome_studio_02_1k.hdr', .34, 30); su, bu, ku = t.wort('suchst'), t.wort('Butter'), t.wort('Kühlschrank')
    h = mensch('jonas', 'drinnen', loc=(0, 0), seed=1); e = Vector(eyes(h)); Z0 = e.z-.235; Y0 = e.y-.40; bf = bildflaeche(kuechenbild(), 3.0, 4.2, (0, 2.4, e.z-.1), 'kueche', .85); bf.visible_diffuse = False
    with Mo.batch(h):
        Mo.idle(h, 0, t.N, seed=2); Mo.set_pose(h, 'steht', 0); Mo.emotion(h, 'misstrauisch', 0, strength=.7); Mo.emotion(h, 'verlegen', bu-3, blend=6)
        for f_, x, z in ((0, -.45, -.16), (su-5, .45, -.14), (su+3, .0, -.26), (su+8, -.45, -.14), (bu+4, .30, .05), (bu+13, 0, .02)): Mo.look(h, (x, Y0-.15, e.z+z), f_, head=.55, blend=5)
    k = []; w = mat('kuehl', '#f3f7fa', .35, lack=.3); gl = mat('platte', '#d6eef5', .05, lack=1., alpha=.42)                        # everything below in units of 10 cm, origin = middle of the glass shelf
    k.append(box((6.0, 4.0, .07), (0, 0, -.035), gl, .02)); k.append(box((6.0, .10, .16), (0, 1.98, -.03), mat('leiste11', '#ffffff', .3, lack=.4), .03)); k.append(box((6.0, .10, .16), (0, -1.9, -.03), mat('leiste11', ''), .03))
    for s in (-1, 1): k.append(box((.3, 4.6, 11), (3.02*s, -.1, 1.2), w, .1)); [k.append(box((.10, 4.3, .10), (2.85*s, -.1, z), w, .04)) for z in (-2.6, -1.9, .95, 1.65, 3.1)]
    k.append(box((6.0, 4.0, .07), (0, -.1, 4.55), gl, .02)); k.append(box((6.2, 4.0, .07), (0, 0, -3.3), gl, .02)); k.append(box((6.0, .10, .16), (0, 1.98, 4.55), mat('leiste11', ''), .03))
    mi = mat('milch', '#fdfdfb', .3, lack=.3); k.append(kern.dreh([(0, 0), (.36, 0), (.40, .05), (.40, 1.45), (.34, 1.70), (.19, 1.98), (.18, 2.18), (0, 2.18)], mi, 64, 'milch', (-1.50, 1.62, 0))); k.append(kern.dreh([(.0, 2.15), (.225, 2.15), (.235, 2.2), (.235, 2.36), (.21, 2.42), (0, 2.42)], mat('deckel', '#2f7fd6', .3, lack=.5), 48, 'deckel', (-1.50, 1.62, 0)))
    k.append(kern.dreh([(.405, .45), (.412, .45), (.412, 1.15), (.405, 1.15)], mat('etikett', '#8fcbf2', .5), 64, 'etikett', (-1.50, 1.62, 0)))
    for x, y, c in ((2.35, .95, '#f07fa0'), (1.75, 1.25, '#8fce6a'), (2.35, 1.6, '#ffc64a')): k.append(kern.dreh([(0, 0), (.24, 0), (.30, .66), (.325, .68), (.325, .71), (0, .71)], mat('becher', '#ffffff', .35, lack=.3), 48, 'becher', (x, y, 0))); k.append(kern.dreh([(.262, .16), (.300, .56), (.292, .56), (.255, .16)], mat('band'+c, c, .4, lack=.3), 48, 'band', (x, y, 0))); k.append(kern.dreh([(0, .715), (.33, .715), (.33, .73), (0, .73)], mat('alu', '#dfe4e8', .3, metall=1.), 48, 'alu', (x, y, 0)))
    ks = kern._mesh('kaese', [(0, 0, 0), (1.15, .30, 0), (1.15, -.36, 0), (0, 0, .62), (1.15, .30, .62), (1.15, -.36, .62)], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], mat('kaese', '#ffc93c', .4, sss=.1, lack=.2), False); fase(ks, .04); lo_ = [kugel(r_, p_, None, sub=3) for r_, p_ in ((.12, (.45, -.17, .36)), (.10, (.85, -.28, .20)), (.08, (.80, -.26, .47)), (.09, (.25, -.10, .18)), (.11, (.6, .02, .64)))]; bohren(ks, *lo_); kg = gruppe([ks]+lo_); kg.location = (-2.05, .95, 0); k.append(kg)
    for i, x in enumerate((-2.1, -1.55, 1.3, 1.9)): k.append(kugel(.30, (x, .9+.3*(i % 2), -3.3+.33), mat('tomate' if i < 2 else 'limette', '#e2321f' if i < 2 else '#8cc63a', .2, lack=.8), (1, 1, .9), 4))
    # butter dish, pushed towards him
    bd = [box((1.55, .95, .07), (0, 0, .045), mat('schale', '#ffffff', .15, lack=.9), .034), box((1.12, .58, .40), (0, 0, .28), mat('butter', '#ffe27a', .42, sss=.25, sss_r=.05, lack=.25, relief=.10, korn=5), .035)]; bd.append(box((.10, .59, .41), (.42, 0, .28), mat('butterschnitt', '#fff0a8', .5), .02)); ha = fase(box((1.34, .80, .60), (0, 0, .38), mat('haube', '#eafaff', .02, lack=1., alpha=.24), 0), .10, 5); bd += [ha, kugel(.11, (0, 0, .77), mat('schale', ''), (1, 1, .85), 4), zyl(.045, .08, (0, 0, .695), mat('schale', ''))]; bg = gruppe(bd); key(bg, 'location', [(1, (-.42, -.35, 0)), (bu-2, (-.42, -.35, 0)), (bu+4, (-.50, .30, 0)), (t.N, (-.50, .34, 0))]); key(bg, 'rotation_euler', [(1, (0, 0, .10)), (bu-2, (0, 0, .10)), (bu+4, (0, 0, -.10))]); k.append(bg)
    g = Gorilla(.80); g.wurzel.parent = None
    for b in range(1, t.N+2):
        u = st(bu-6, bu-1, b); v = st(bu-2, bu+4, b); z = st(ku-3, ku+4, b); g.pose(b, (1.20, -.50+.18*v, -.255), gier=-62+34*z, nick=3+9*v, heb=.0, kopf=(4, 0, -26+8*math.sin(b*.15)+20*z), beinl=(-86, -10, 0), beinr=(-86, 10, 0), armr=(-22-34*u+4*v, 10, 0), ur=(-46*u-22+34*v, 0, 0), arml=(-26, -10, 0), ul=(-20, 0, 0), roll=2*math.sin(b*.2))
    g.fertig(); k.append(g.wurzel); r = ball('#e30606', .30, 'rot'); rollen(r, range(1, t.N+2), [(-3.1+4.9*max(0, (b-ku+4)/(t.N-ku+4)), -1.25, .30) for b in range(1, t.N+2)], .30); k.append(r); G = gruppe([]); G.scale = (.1,)*3; G.location = (0, Y0, Z0)
    for o in k: o.parent = G
    c = Vector((0, Y0, Z0)); q = area(c+Vector((0, .02, .44)), c+Vector((0, .1, 0)), .42, 2.2, (.93, .98, 1), 'kuehllicht'); q.visible_camera = False; q2 = area(c+Vector((.1, -.55, .35)), Vector(e), .5, 4.5, (.95, .98, 1), 'kuehl2'); q2.visible_camera = False; gesichtslicht(e, .20, -1)
    kamera([(1, (.05, Y0-.98, Z0+.31), (0, Y0+.1, Z0+.085)), (t.N, (0, Y0-1.10, Z0+.33), (0, Y0+.1, Z0+.075))], 62, hand=.3)
if __name__ == '__main__': vorrat(sys.argv[1]); sys.stdout.flush(); os._exit(0)
