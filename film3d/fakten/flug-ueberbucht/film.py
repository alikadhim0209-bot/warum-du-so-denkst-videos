"""Flug überbucht. Ruth sells 186 tickets for 180 seats and smiles until all of them turn up.
# s1: 1, 2, 4, 5, 7, 12
"""
import sys, os; D_ = os.path.dirname(os.path.abspath(__file__)); D_ in sys.path or sys.path.insert(0, D_)
from modelle import *
def kabine_voll(rng):
    """180 seats, 180 passengers; returns {(row, place): Figur}"""
    me = einnetz(sitz_netz(), 'sitz'); n = 0; P = {}
    for r in range(REIHEN):
        for i, x in enumerate(SX): y = Y0+PITCH*r; objekt(me, (x, y, 0)); n += 1; f = Figur('sitzt', (x, y-.02, SITZ), rng=rng); P[r, i] = f
    assert n == len(P) == 180; return P
ROT = ['#e8352b', '#e8352b', '#e8352b', '#e8352b', '#e8352b', '#e8352b']
def s1(t):          # flight over the open cabin; the last ones hop into their seats, six stay in the aisle, everybody turns to them
    anfang(); rng = random.Random(11); tag(); vorfeld(); flugzeug(); fahrwerk(); P = kabine_voll(rng); w8 = t.wort('hundertsechsundachtzig'); S = []
    km = [koffer(c, h) for c, h in (('#f0c22e', .34), ('#2f7fd0', .30), ('#1f9a86', .38))]
    for i in range(6): f = Figur('steht', (0, Y0+PITCH*(.75+1.9*i), .012), ROT[i], sc=1.12, kopf=(0, 1, 3, 2, 4, 0)[i], haut=HAUT[(0, 4, 1, 3, 0, 2)[i]], rng=rng); S.append(f); o = objekt(km[i % 3], (.33*(-1)**i, -.02, 0), eltern=f.g); o.scale = (.72,)*3; o.rotation_euler.z = PI/2
    Z = [objekt(karren('#ee9a22', q > 0, random.Random(q)), name='zug') for q in range(4)]
    ph = {k: (rng.uniform(0, 6.3), rng.uniform(.05, .11), rng.uniform(.3, .9)) for k in P}; hop = {}; fr = [k for k in P if 3 <= k[0] <= 24]; rng.shuffle(fr)
    for j, k in enumerate(fr[:26]): hop[k] = 4+j*2.9
    Y6 = [f.g.location.y for f in S]
    def lauf(f):
        for q, o in enumerate(Z): o.location = (-3.4+f*.045-3.0*q, -10.2+26.5, -2.75)
        for (r, i), q in P.items():
            p, g, a = ph[r, i]; x, y = SX[i], Y0+PITCH*r; j = min(range(6), key=lambda n: abs(Y6[n]-y)); z = math.atan2(0-x, -(Y6[j]-y)) if abs(Y6[j]-y) > .05 else math.copysign(PI/2, -x)
            z = max(-1.9, min(1.9, -math.atan2(-x, y-Y6[j]) if 0 else math.atan2(-x, y-Y6[j]))); u = ez(f, w8+ph[r, i][2]*9-4, w8+ph[r, i][2]*9+6); b = .55*math.sin(f*g+p)*a; q.kopf(b*(1-u)+z*u, 0, 0)
            if (r, i) in hop:          # free fall of a hop .22 m high: up and down in .42 s, cushion gives way
                T = (f-hop[r, i])/30; h = 2.08*T-4.905*T*T if 0 <= T <= .424 else 0; e = T-.424; q.g.location.z = SITZ+max(0, h)-(.025*math.exp(-e*9)*math.cos(e*22) if e > 0 else 0)
        for n, q in enumerate(S):
            s = f*.11+n*1.7; g = math.sin(s)+.4*math.sin(s*1.9+n); q.kopf(1.15*g/1.4, .05); q.g.rotation_euler = (0, .035*math.sin(s*1.3), .30*math.sin(s*.6+n)); v = ez(f, w8+2, w8+12); q.k.rotation_euler.z *= 1-v; q.g.rotation_euler.z *= 1-v; q.k.rotation_euler.x = .05-.10*v
    sparsam(); takt(lauf)
    kamera([(1, (1.1, -4.6, 7.9), (.0, 5.1, .0), 33), (t.wort('Verkauft'), (.8, -3.7, 6.2), (0, 4.6, .2), 35), (t.N, (.45, -2.6, 4.3), (0, 4.0, .35), 35)], hand=.3)
from leute import *; from leute import _mesh
# s2: 2, 4, 5, 8, 12 | s3: 1, 3, 4, 7, 8 | s3b: 4, 5, 12 | s3c, s10: 4, 5, 6 (blanket), 12 | s4: 3, 4, 5 | s5: 4, 5, 7 | s6: 2, 4, 7, 8, 12 | s7: 4, 5, 12 | s8: 4, 5, 12 | s9: 2, 4, 5, 7, 8
OBEN = 1.029          # top of the counter
def draussen(S, f, x0=-9., v=.012):
    """life behind the windows: aircraft pushed back slowly, carts pass"""
    if 'flieger' in S: S['flieger'].location.x = x0-v*f
    for q, o in enumerate(S.get('zug', [])): o.location = (-7+f*.05-3.0*q, 7.6, -3.76)
def stapel(n, loc, dz=.0016, seed=1, dreh_=0.):
    rng = random.Random(seed); me = None; O = []
    for i in range(n):
        o = bordkarte(); o.rotation_euler = (-PI/2, 0, dreh_+rng.uniform(-.10, .10)); o.location = (loc[0]+rng.uniform(-.006, .006), loc[1]+rng.uniform(-.006, .006), loc[2]+.0012+dz*i); O.append(o)
    return O
FLACH = dict(curl=(16, 18, 22, 28), thumb=(16, 18, 14), thumb_in=36, joints=(1., .7, .5), spread=0)
def ablegen(h, o, s, f_an, f_ab, ziel, von, dreh_=0., f0=1, rueck=(0, .16, .13), dirx=0.):
    """hand s brings the flat thing o from `von` (offset) to `ziel` on a table and lets go at f_ab. The far edge points to the viewer (-y), the fingers hold the near edge"""
    X = -1 if s == 'R' else 1; D = Vector((dirx, -1, -.30)).normalized(); P = lambda q: arm(Vector(ziel)+Vector(q)+Vector((0, .150, .052)), tuple(D), (X*-.10*0, -.30, -1), (.7*-X*-1 if 0 else X*.7, .5, -.35), FLACH, 'wrist')
    return P
def s2(t):          # one more boarding pass on the pile; the smile stays
    anfang(); S = steig(); h, e = ruth(t); ab = t.wort('Versehen'); Z = Vector((-.15, 1.33, OBEN)); st = stapel(14, Z, seed=2); oben = OBEN+.0016*14+.002; hi = [Figur('steht', (x, y, 0), rng=random.Random(int(x*10+40)), sc=1.36, dreh=d) for x, y, d in ((-2.7, 2.6, 2.2), (-3.5, 2.2, 2.6), (2.6, 2.4, -2.3))]
    P = ablegen(h, None, 'R', 0, 0, (Z.x, Z.y, oben), None); Mo.emotion(h, 'maske', 0); Mo.look(h, (-.05, -1.5, 1.45), 0, head=.4)
    ruhe = arm((.33, 1.47, OBEN+.030), (-.25, -1, -.02), (0, .02, -1), (.7, .5, -.4), AUFLEGEN, 'wrist'); haltung(h, 0, R=P((-.10, .10, .16)), L=ruhe, blend=2); haltung(h, 5, R=P((0, 0, .010)), L=ruhe, blend=9); lo = ab+4; haltung(h, lo, R=P((-.06, .10, .09)), L=ruhe, blend=6); haltung(h, lo+9, R=arm((-.35, 1.47, OBEN+.030), (.2, -1, -.02), (0, .02, -1), (-.7, .5, -.4), AUFLEGEN, 'wrist'), L=ruhe, blend=9)
    k = bordkarte(name='letzte'); W = Matrix.Translation((Z.x, Z.y-.01, oben+.001)) @ Matrix.Rotation(.06, 4, 'Z') @ Matrix.Rotation(-PI/2, 4, 'X'); in_hand(k, h, 'R', 1, lo, ref=lo, W=W)
    w8 = t.wort('Absicht'); Mo.look(h, (.0, -1.6, 1.56), w8-8, head=.7); sparsam(); takt(lambda f: (draussen(S, f), [q.kopf(.3*math.sin(f*.07+i*2)) for i, q in enumerate(hi)]))
    kamera([(1, (.30, -.25, 1.66), (-.02, 1.60, 1.30), 38), (t.N, (.12, .20, 1.62), (0, 1.75, 1.40), 40)], hand=.3)
def s3(t):          # taxi in the jam: rain, brake lights, wipers
    anfang(); p = kern.HIER+'/blitz-trifft-auto'; p in sys.path or sys.path.append(p); import welt as B; B.takt_an(t); B.himmel(); import importlib.util
    B.stelle('himmel', 2.6); B.stelle('nebelhell', 3.2); B.sonne('tag', (.3, .5, -1), (.80, .87, 1.), 3.2, .8); B.sonne('kante', (-.4, -.8, -.5), (.8, .9, 1.), 1.0, .5); weg = lambda F: np.asarray(F)*0.+0.; TX = B.Auto('#efe0b0'); B.land(t, lambda F: 0.)
    for R in TX.R.values(): R.stelle(.3)
    sch = gruppe([box((.40, .16, .13), (0, .05, 1.60), mat('taxischild', '#ffd23c', .4, leucht=.9), .03)]); im = __import__('PIL.Image', fromlist=['x']).new('RGB', (600, 190), '#ffd23c'); __import__('PIL.ImageDraw', fromlist=['x']).Draw(im).text((90, 20), 'TAXI', font=schrift(150), fill='#17181a'); q = tafel(.38, .12, bildmat(im, 'taxi', .4, .1, leucht=.8)); q.location = (0, -.034, 1.60)
    me = {}
    for i, (x, y, r, fa) in enumerate(((0, 5.2, 0, '#b32a24'), (0, 10.4, 0, '#3a6ea5'), (3.35, 2.2, 0, '#39505f'), (3.35, 7.6, 0, '#cfd4d8'), (-3.5, 6.2, 0, '#2f7a5a'), (3.35, 13, 0, '#a5402a'), (0, 15.6, 0, '#d9d9d2'))):
        g = leer((x, y, 0), name='wagen'); lk = mat('lack'+fa, fa, .22, lack=.8, metall=.25)
        for o in [o for o in TX.g.children_recursive if o.type == 'MESH']+[o for R in TX.R.values() for o in [R.t]+list(R.dreh.children)]:
            c = o.copy(); c.animation_data_clear(); bpy.context.scene.collection.objects.link(c); c.parent = None; c.matrix_world = Matrix.Translation((x, y, 0)) @ o.matrix_world
            for sl in c.material_slots:
                if sl.material and sl.material.name.startswith(('autolack', 'spiegellack')): sl.link = 'OBJECT'; sl.material = lk
    km = B.kam([(t.f0, (-1.75, -4.9, 1.55), (.22, .2, .78), 32), (t.f1, (-1.25, -4.3, 1.45), (.22, .2, .82), 32)]); B.regen(t, (0, -2.5, 2.2), (9, 14, 5.6), 3000, weg=None, kam=km, dick=.0022, hell=.9)
    B.spritzer(t, lambda r, n_: np.stack([r.uniform(-2, 4, n_), r.uniform(-7, 0, n_), np.full(n_, B.BODEN+.002)], 1), n=170)
    fg = Figur('sitzt', (.34, .35, .10), '#e8352b', kopf=0, sc=1.25); q = bpy.data.lights.new('innen', 'POINT'); q.energy = 9; q.color = (1, .8, .55); q.shadow_soft_size = .1; q = bpy.data.objects.new('innen', q); bpy.context.scene.collection.objects.link(q); q.location = (.1, -.05, 1.28); u0 = t.wort('steckt')
    def lauf(F):
        u = ((F-t.f0)/19.) % 2; TX.wischen(B.w01(u if u < 1 else 2-u)); f = F-t.f0; fg.kopf(.5*math.sin(f*.14))
        TX.g.location.y = -.10*ez(f, 2, 14); 
    sparsam(); B.TAKT.append(lauf); lauf(t.f0)
def s3b(t):         # Lena digs in the suitcase, the passport lies in front of it
    import set_wohnung as W; from actors import eyes; anfang(); w = W.build('tag'); gesichter(); O = w['obj']; bpy.context.scene.view_settings.exposure = w['exposure']
    for o in list(w['col'].objects):
        if o.type == 'MESH' and (o.name.startswith(('esstisch', 'tisch', 'pendel', 'kabel', 'stuhl')) or (abs(o.matrix_world.translation.x-1.75) < .9 and abs(o.matrix_world.translation.y+.35) < .8)): bpy.data.objects.remove(o)
    X, Y = 1.2, .55; h = mensch('lena', 'drinnen', loc=(X, Y), dreh=0); Mo.idle(h, 0, t.N+2, seed=4); e = Vector(eyes(h)); W.light_actor(e, 0, Vector((X, -2.4, 1.5)), 'tag'); gesichtslicht(e, .5)
    z = .72; ti = mat('tischholz', '#a9713c', .45, relief=.2, korn=10, fleck=.4); box((1.35, .75, .04), (X, Y-.60, z-.02), ti, .01); [box((.06, .06, z-.04), (X+a*.60, Y-.60+b*.30, (z-.04)/2), ti, .008) for a in (-1, 1) for b in (-1, 1)]
    ro = mat('kofferlena', '#ef8a2c', .38, lack=.35, relief=.06, korn=30); fu = mat('futter', '#5a4a6a', .9, relief=.3, korn=90); yk = Y-.52          # open case: tray + lid towards the camera hides the hands
    for a, b, c, d in ((.74, .02, 0, -.24), (.74, .02, 0, .24)): box((a, b, .20), (X+c, yk+d, z+.10), ro, .008)
    for s in (-1, 1): box((.02, .50, .20), (X+s*.37, yk, z+.10), ro, .008)
    box((.74, .50, .02), (X, yk, z+.012), fu, .005); de = box((.76, .05, .37), (0, 0, .185), ro, .035); g = gruppe([de]+[box((.02, .012, .28), (x, -.028, .18), ro, .005) for x in (-.24, -.12, 0, .12, .24)]+[box((.16, .03, .03), (0, -.035, .34), mat('kofferschwarz', '#1d1f24', .5), .01)]); g.location = (X, yk-.27, z+.18); g.rotation_euler.x = math.radians(14)
    pa = mat('pass', '#7a1f2c', .5, relief=.1, korn=60); im = __import__('PIL.Image', fromlist=['x']).new('RGB', (440, 620), '#7a1f2c'); d = __import__('PIL.ImageDraw', fromlist=['x']).Draw(im); d.text((52, 90), 'REISE', font=schrift(92), fill='#e8c46a'); d.text((62, 190), 'PASS', font=schrift(112), fill='#e8c46a'); d.ellipse([130, 360, 310, 540], outline='#e8c46a', width=12); d.line([(130, 450), (310, 450)], fill='#e8c46a', width=10); d.ellipse([180, 360, 260, 540], outline='#e8c46a', width=10)
    q = tafel(.125, .176, bildmat(im, 'passbild', .5, .2), .009); q.rotation_euler = (-PI/2, 0, .35); q.location = (X-.36, yk-.355, z+.011); q.rotation_euler = (-PI/2+math.radians(0), 0, .28)
    b = lambda s, f: arm((X+s*(.13+.05*math.sin(f*.55+s)), yk+.10+.05*math.sin(f*.43+s*2), z+.17+.03*math.sin(f*.7+s)), (-s*.2, -1, -.75), (0, -.5, -1), (s*.8, .6, -.1), LOCKER, 'wrist'); Mo.emotion(h, 'sucht', 0); Mo.look(h, (X, yk, z+.1), 0, head=.8)
    for f in range(0, t.N+6, 7): haltung(h, f, R=b(-1, f), L=b(1, f), blend=7, lean=10)
    TU = []; rng = random.Random(5)
    for i, c in enumerate(('#f2c230', '#3b8fd8', '#e8574a', '#f4f1e8', '#5cb87a')):
        n = 26; u = np.linspace(-1, 1, n); U, V_ = np.meshgrid(u, u); o = _mesh('tuch', np.stack([U*.13, V_*.15, 0*U], -1).reshape(-1, 3), [(j*n+k, j*n+k+1, (j+1)*n+k+1, (j+1)*n+k) for j in range(n-1) for k in range(n-1)], mat('tuch%d' % i, c, .85, relief=.4, korn=90)); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .006; TU.append((o, U, V_, -7+i*9.5, rng.uniform(-1, 1), rng.uniform(0, 6)))
    def lauf(f):
        for o, U, V_, f0, sx, ph in TU:
            T = max(0, (f-f0)/30); k = f*.33+ph; o.hide_render = f < f0; o.data.vertices.foreach_set('co', np.stack([U*.13*(1-.25*np.cos(V_*2+k)), V_*.15, .045*np.sin(U*3+k)+.035*np.sin(V_*4-k*1.2)], -1).astype('f4').ravel()); o.data.update(); o.location = (X+sx*(.10+.62*T), yk+.05-.55*T, z+.16+3.3*T-4.4*T*T); o.rotation_euler = (T*4+ph, T*3*sx, ph+T*2)
    sparsam(); takt(lauf); kamera([(1, (X-.55, yk-1.75, 1.52), (X-.03, yk, 1.10), 38), (t.N, (X-.34, yk-1.38, 1.46), (X-.05, yk, 1.10), 38)], hand=.5)
def nacht_kam(t, nah=0):
    A_, B_ = ((.80, -1.70, .02), (.39, .04, 1.60), 32), ((.58, -1.16, .52), (.34, .02, 1.61), 33); kamera([(1, *A_), (nah or t.N, *B_)]+([(t.N, (.30, -.82, .84), (.09, -.02, 1.62), 36)] if nah else []), hand=.3)
def bett(t, traum=False):
    h, S, k, r, ki = schlafzimmer(t); h.zu = lambda f: 1.
    Mo.idle(h, 0, t.N+2, seed=3, blinks=False); A_ = S.ARM(); a, b = (t.wort('fehlt'), t.wort('schläft')) if traum else (t.wort('Karim'), t.wort('schläft')); kopf = dict(head=(2, 0, 4), neck=(0, 1, 2)); Mo.set_pose(h, 'steht', 0, arm_L=A_, arm_R=A_, **kopf)
    if traum: Mo.set_pose(h, 'steht', a-4, blend=26, arm_L=A_, arm_R=A_, head=(3, 6, 20), neck=(1, 3, 6)); Mo.emotion(h, 'schlaf', 0); Mo.emotion(h, 'traum', b-6, blend=16)
    else: Mo.set_pose(h, 'steht', a, blend=14, arm_L=A_, arm_R=A_, head=(1, -5, -9), neck=(0, -2, -3)); Mo.emotion(h, 'schlaf', 0)
    P = S.koerperpunkte(h, [1], ohne=())[0]; d1, d2 = S.Decke(oben=1.24, farbe='#e88a3a'), S.Decke(oben=1.37, farbe='#e88a3a'); d2.falten = d1.falten; V1, V2 = d1.V(d1.H(P)), d2.V(d2.H(P)); d1.bauen(V2 if traum else V1); m = kern._M.get('umschlag'); u0 = t.wort('schläft') if not traum else 0
    def lauf(f):
        u = 1. if traum else ez(f, u0-3, u0+16); V = V1+(V2-V1)*u; V[..., 1] -= (.011*math.sin(f/30*2*PI/3.6))*np.exp(-((d1.XX/.24)**2+((d1.ZZ-1.14)/.26)**2)); S.setz(d1.o, V)
        if traum:          # fallen over; one last twitch
            q = math.exp(-max(0, f-(b+8))/5.) if f >= b+8 else 0; k.rotation_euler = (0, math.radians(90)+.10*q*math.sin(f*2.3), .5+.10*q*math.sin(f*1.7)); k.location = (.0+.01*q*math.sin(f*2), 0, 1.25*.060+.004*q*abs(math.sin(f*2.2)))
        else: k.location = (-.10+.0022*f+.003*math.sin(f*2.6), .004*math.sin(f*2.1), .0035*abs(math.sin(f*1.9))); k.rotation_euler = (0, .055*math.sin(f*2.45), .10*math.sin(f*1.3))
    sparsam(); takt(lauf); nacht_kam(t, b+8 if traum else 0)
    return h, r
def s3c(t): bett(t)
def s10(t):          # same bed, same move; the aircraft climbs behind the window
    h, r = bett(t, True); O = [o for o in flugzeug(False)]; g = gruppe(O, name='steigt'); g.parent = r; g.matrix_parent_inverse.identity()
    def lauf(f): u = f/t.N; g.location = (-62, -6.0+13*u, 9.5+13*u); g.rotation_euler = (math.radians(-14), 0, PI-.25)
    sparsam(); takt(lauf)
def s4(t):          # the empty window seat; price tag turns to dust at take-off
    anfang(); ab = t.wort('abhebt'); tag(3.2, (-.75, .35, -.62), himmel=.9); objekt(einnetz(sitz_netz(True), 'sitz'), (0, 0, 0)); objekt(einnetz(sitz_netz(True), 'sitz2'), (-.50, 0, 0)); objekt(bpy.data.meshes['sitz'], (0, .84, 0)); objekt(bpy.data.meshes['sitz'], (-.5, .84, 0))
    wm = mat('kabinenwand', '#eceae4', .5, relief=.05, korn=50); K = 40; fz, fy = .92, -.02; o = flaeche(lambda u, v: (.33+.10*math.sin(v*PI*.9+.25)-.0, -1.9+3.4*u, -.1+2.1*v), 60, 50, wm); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .05; s.offset = 1 if 0 else -1
    lo = [kugel(1, (.42, y, fz), None, (.30, .135, .19), 4) for y in (-.80, fy, .82)]; bohren(o, objekt(einnetz(lo, 'loch'))); 
    for y in (-.80, fy, .82): rg = schlauch([(0, .137*math.cos(a), .192*math.sin(a)) for a in np.linspace(0, 2*PI, 25)[:-1]], .016, mat('rahmenring', '#dcdad2', .4, lack=.2), zyklisch=True); rg.location = (.425, y, fz); g = _mesh('glas', [(.47, y-.16, fz-.22), (.47, y+.16, fz-.22), (.47, y+.16, fz+.22), (.47, y-.16, fz+.22)], [(0, 1, 2, 3)], klar(spiegel=.06)); g.visible_shadow = False
    box((1.6, 3.4, .05), (-.4, -.2, -.03), mat('kabinenboden', '#5b6673', .9, relief=.4, korn=70), 0); box((.5, 3.4, .30), (.15, -.2, 1.78), mat('ablage', '#e4e2dc', .45, lack=.2), .06)
    box((4.2, .06, 2.6), (-1.35, 1.49, 1.0), mat('kabinenwand'), .02); box((.06, 3.6, 2.4), (-2.4, 0, 1.), mat('kabinenwand'), .02)
    from common import area; q = area(Vector((-1.2, -1.6, 2.1)), Vector((0, 0, .6)), 1.1, 34, (1, .93, .84), 'kabine'); q.visible_camera = False; q = area(Vector((.9, -.3, 1.25)), Vector((0, 0, .5)), .5, 16, (1, .88, .72), 'fenster'); q.visible_camera = False
    gu = mat('gurtband', '#2b3038', .8, relief=.5, korn=160); al = M('stahl'); zz = SITZ+.012          # belt lies on the cushion
    for sg in (-1, 1): V = [(sg*x, y+w, z) for x, y, z in ((.200, .10, zz+.035), (.17, .03, zz+.012), (.11, -.02, zz+.006), (.02, -.05, zz+.010)) for w in (-.022, .022)]; b = _mesh('gurt', V, [(i*2, i*2+1, i*2+3, i*2+2) for i in range(3)], gu); s = b.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; s = b.modifiers.new('d', 'SOLIDIFY'); s.thickness = .003
    box((.075, .056, .018), (0, -.052, zz+.014), al, .006); box((.040, .048, .006), (-.004, -.052, zz+.026), mat('klappe', '#aeb4ba', .3, 1.), .003)
    # price tag stands against the back rest, its string runs to the buckle; it is made of small pieces from the start
    from PIL import Image, ImageDraw; im = Image.new('RGB', (900, 1000), '#ffc93a'); d = ImageDraw.Draw(im); d.rounded_rectangle([34, 34, 866, 966], 50, outline='#7a3d10', width=14); d.text((108, 170), '120', font=schrift(330), fill='#7a2a10'); d.text((320, 520), '€', font=schrift(330), fill='#7a2a10'); n1, n2 = 60, 66; TW, TH = .27, .30
    i, j = np.meshgrid(np.arange(n1), np.arange(n2)); i, j = i.ravel(), j.ravel(); N = len(i); eck = A([(0, 0), (1, 0), (1, 1), (0, 1)], float); uv = np.stack([(i[:, None]+eck[None, :, 0])/n1, (j[:, None]+eck[None, :, 1])/n2], -1); nei = math.radians(-14); base = Vector((0, .052, zz+.004)); L0 = lambda u, v: np.stack([(u-.5)*TW, base.y+math.sin(-nei)*v*TH, base.z+math.cos(nei)*v*TH], -1); X0_ = L0(uv[..., 0], uv[..., 1]); me = _mesh('preis', X0_.reshape(-1, 3), np.arange(4*N).reshape(-1, 4), bildmat(im, 'preis', .6, .0), False); l = me.data.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', uv.astype('f4').ravel())
    r = np.random.default_rng(3); C = X0_.mean(1); E_ = X0_-C[:, None]; T0 = ab-2+11*(1-uv[:, 0, 1])*0+13*uv[:, 0, 1]*.0+12*(1-uv[:, 0, 0])*.6+r.uniform(0, 9, N); v0 = np.stack([r.normal(-.10, .10, N), r.normal(-.32, .16, N), r.normal(.22, .22, N)], 1); w = r.uniform(-9, 9, N); gr = r.uniform(.35, .9, N)
    # outside
    au = leer(name='draussen'); wi = mat('wiese', '#7fae58', .9, relief=.3, korn=1.2, fleck=.35, fleck_farbe='#5e9446'); as_ = mat('bahn', '#6d747a', .85, relief=.2, korn=3, fleck=.2); B0 = [box((400, 900, .1), (220, 0, -2.6), wi, 0), box((22, 900, .1), (10, 0, -2.56), as_, 0), box((.9, 900, .1), (19, 0, -2.545), mat('weisslinie', '#f3f3ee', .7), 0)]; [setattr(b, 'parent', au) for b in B0]; Zg = []
    lm = einnetz([zyl(.12, .5, (0, 0, .2), mat('lampenfuss', '#e8b62a', .5), n=16), kugel(.18, (0, 0, .55), mat('randlicht', '#fff4cc', leucht=6.), sub=2)], 'randlampe'); hb = einnetz([kugel(1, (0, 0, 0), mat('busch', '#4c7f3e', .9, relief=.6, korn=2, fleck=.4), (3, 5, 3.5), 3)], 'busch'); hs = einnetz([box((14, 26, 9), (0, 0, 4.5), mat('halle', '#c9d2d8', .6, .2), .3), box((.4, 18, 6), (-7.1, 0, 3), mat('hallentor', '#5f7f9c', .5), .1)], 'halle')
    for q in range(26): Zg.append((objekt(lm, eltern=au), 23, q*9., 234.))
    for q in range(40): Zg.append((objekt(hb, eltern=au, sc=random.Random(q).uniform(.6, 1.6)), 60+random.Random(q+9).uniform(0, 45), q*9., 360.))
    for q in range(4): Zg.append((objekt(hs, eltern=au), 85, q*90., 360.))
    def lauf(f):
        s = 1.55*f+.004*f*f; u = max(0, (f-ab)/30); hoch = 9.0*u*u if u < 1.4 else 17.64+25*(u-1.4); nk = math.radians(11)*ez(f, ab-4, ab+22); au.rotation_euler = (-nk, 0, 0); au.location = (0, 0, -hoch)
        for o, x, y, L in Zg: o.location = (x, (y+s) % L-L*.42, -2.5)
        T = np.maximum(0, (f-T0)/30); d_ = v0*T[:, None]*np.exp(-T*.5)[:, None]; d_[:, 2] -= 1.9*T*T; P = C+d_; auf = (P[:, 1] > -.21)*(np.abs(P[:, 0]) < .205); un = np.where(auf, zz+.002, .004); P[:, 2] = np.maximum(P[:, 2], un); a = w*T; c, sn = np.cos(a)[:, None], np.sin(a)[:, None]; k = (1-(1-gr)*np.clip(T*4, 0, 1))[:, None]; e = np.stack([E_[..., 0]*c-E_[..., 2]*sn, E_[..., 1]+0*c, E_[..., 0]*sn+E_[..., 2]*c], -1)*k[..., None]; me.data.vertices.foreach_set('co', (P[:, None]+e).astype('f4').ravel()); me.data.update();
    sparsam(); takt(lauf); kamera([(1, (-1.04, -1.42, 1.16), (.11, .0, .69), 33), (ab, (-.96, -1.18, .93), (.13, .0, .71), 32), (t.N, (-.88, -1.06, .86), (.14, .0, .73), 32)], hand=.6)
def s5(t):          # the bet: six more tickets are pushed onto the pile; six figures vanish
    anfang(); from common import area; ab = t.wort('nicht'); studio('#6b4a35', '#2c1d17', s=1, key=0, kante=0, fuell=.35); li = area(Vector((-.5, -.6, 2.2)), Vector((0, .1, .2)), .9, 62, (1, .90, .76), 'lampe'); li.visible_camera = False; q = area(Vector((1.7, .8, 1.3)), Vector((0, .1, .1)), 1., 24, (.75, .86, 1), 'kante'); q.visible_camera = False
    fi = mat('filz', '#2a5c7d', .95, relief=.6, korn=220, fleck=.12); ho = mat('tischrand', '#8a4f28', .3, relief=.12, korn=7, fleck=.5, fleck_farbe='#5f3216', lack=.5); dreh([(0, -.05), (.80, -.05), (.80, 0), (0, 0)], fi, 120); dreh([(.79, -.08), (.90, -.08), (.93, -.03), (.90, .025), (.84, .035), (.79, .008)], ho, 120)
    box((8, .1, 4), (0, 3.2, .6), mat('taefer', '#5b3a28', .6, relief=.2, korn=5, fleck=.4), 0); [box((.05, .06, 4), (x, 3.13, .6), mat('taefer'), .01) for x in np.arange(-3, 3.1, .5)]; [(kugel(.11, (x, 2.7, 1.35), mat('kugellampe', '#ffdf9e', leucht=5.), sub=4), zyl(.008, 1.4, (x, 2.7, 2.1), M('messing'), n=10)) for x in (-1.2, -.3, .8, 1.6)]
    g = gruppe(flugzeug(False), name='modell'); g.scale = (.026,)*3; g.rotation_euler = (math.radians(-7), 0, math.radians(38)); g.location = (.03, .50, .315); g2 = leer(); g.parent = g2; dreh([(0, 0), (.10, 0), (.10, .012), (.012, .026), (.009, .25), (0, .25)], M('messing'), 48, loc=(-.12, .70, 0))
    PZ = Vector((.0, -.12, 0)); st = stapel(10, (0, 0, .001), seed=4); G0 = leer(PZ); [setattr(o, 'parent', G0) for o in st]; [setattr(o, 'scale', (1.05,)*3) for o in st]
    six = stapel(6, (0, 0, .001), .0030, 9); G1 = leer(); [setattr(o, 'parent', G1) for o in six]; [setattr(o, 'location', (o.location.x+.012*(i-2.5), o.location.y+.010*(i-2.5), o.location.z)) for i, o in enumerate(six)]
    sm = mat('schieber', '#c78a4a', .35, relief=.12, korn=9, fleck=.35, lack=.4); R = gruppe([box((.26, .020, .050), (0, 0, .028), sm, .006), zyl(.0085, 1.2, (0, -.59, .115), sm, 'y', n=24)]); R.children[1].rotation_euler.x = -PI/2+math.radians(-9)
    F = []; rng = random.Random(8)
    for i in range(9): a = math.radians(-12+204*i/8); F.append(Figur('steht', (.40*math.cos(a), .10+.40*math.sin(a), 0), rng=rng, sc=.20, dreh=math.atan2(.655*math.cos(a), -.545*math.sin(a)-.2)*-1 if 0 else a-PI/2+0*PI))
    weg = [0, 1, 3, 5, 7, 8]; w = t.wort('wettet'); pm = mat('puff', '#fff3dc', .9, alpha=.55); PU = [[kugel(.012, (0, 0, 0), pm, sub=2) for _ in range(9)] for _ in weg]; rs = [[(rng.uniform(0, 6.28), rng.uniform(.4, 1), rng.uniform(-.2, 1)) for _ in range(9)] for _ in weg]
    def lauf(f):
        u = 1-(1-min(1, max(0, (f+4)/(w+16))))**2.2; y = -.78+u*(.665); G1.location = (.0, y, .0); hoch = .018*ez(y, -.36, -.27); G1.location.z = hoch; z = ez(f, w+20, w+36); R.location = (0, y-.105-.5*z, .03*ez(f, w+18, w+24))
        for i, q in enumerate(F):
            k = 1.
            if i in weg: j = weg.index(i); T = f-ab-j*1.1; k = 1. if T < 0 else max(0, 1+.25*math.sin(min(1, T/2.)*PI)-T/4.) if T < 5 else 0
            q.g.scale = (.20*k*(1+.05*math.sin(f*.3+i)*0),)*2+(.20*k,); q.g.hide_render = k <= 0; q.o.hide_render = q.k.hide_render = k <= 0; q.kopf(.45*math.sin(f*.10+i*1.7)+(1.1*(1 if i % 2 else -1)*ez(f, ab+7, ab+13) if i not in weg else 0))
        for j, i in enumerate(weg):
            T_ = (f-ab-j*1.1-1)/9; T = max(0., T_); o0 = F[i].g.location
            for o, (a, r_, zz) in zip(PU[j], rs[j]): o.hide_render = not 0 < T_ < 1; o.location = (o0.x+.085*r_*math.cos(a)*T**.5, o0.y+.085*r_*math.sin(a)*T**.5, .10+.07*zz*T**.5+.03*T); o.scale = (max(.01, (1-T)*1.4) if 0 < T < 1 else .01,)*3
    sparsam(); takt(lauf); kamera([(1, (.42, -1.40, .62), (0, .14, .11), 42), (t.N, (-.20, -1.22, .54), (0, .16, .11), 42)], hand=.4)
def schlange(rng, n=9):
    """waiting row from the left towards the counter, everyone with a boarding pass"""
    F = []
    for i in range(n): f = Figur('karte', (-1.18-.56*i, .92-.10*(i % 2)-.03*i, 0), rng=rng, sc=1.38, dreh=math.radians(34+rng.uniform(-8, 8)), kopf=(i*2+1) % 6); k = bordkarte(.185); f.arm = arm_mit_karte(f, k); F.append(f)
    for i in range(11): F.append(Figur('steht', (-1.5-.55*i, 1.85+.30*(i % 2), 0), rng=rng, sc=1.38, dreh=math.radians(30+rng.uniform(-20, 20)))); F[-1].arm = None
    return F
def s6(t):          # along the waiting row to Ruth: the smile falls
    anfang(); S = steig(banks=False); [setattr(o, 'hide_render', True) for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and any(q.material and q.material.name.split('.')[0] in ('pfostenalu', 'gurt') for q in o.material_slots)]; h, e = ruth(t, licht=1.); F = schlange(random.Random(3)); he, zu = t.wort('heute'), t.wort('viele'); Mo.emotion(h, 'maske', 0); Mo.emotion(h, 'faellt', he+2, blend=12); au = arm((.33, 1.47, OBEN+.030), (-.2, -1, -.02), (0, .02, -1), (.7, .5, -.4), AUFLEGEN, 'wrist'); ar = arm((-.33, 1.47, OBEN+.030), (.2, -1, -.02), (0, .02, -1), (-.7, .5, -.4), AUFLEGEN, 'wrist'); 
    Mo.look(h, (-2.4, .4, 1.35), 0, head=.7); Mo.look(h, (2.6, .2, 1.5), he+4, head=.8, blend=7); Mo.look(h, (.0, -1.5, 1.58), zu-1, head=.9, blend=7); haltung(h, 0, R=ar, L=au, blend=2); stapel(15, (-.15, 1.33, OBEN), seed=2)
    def lauf(f):
        draussen(S, f, -8.)
        for i, q in enumerate(F):
            q.kopf(.25*math.sin(f*.08+i*1.3), .04*math.sin(f*.11+i)); 
            if q.arm: a = f-(2+(5-i)*6); u = ez(a, 0, 9)+.10*math.exp(-max(0, a-9)/5)*math.sin(max(0, a-9)*.8); x = 2.35*u; x = x if x < 1.2 else 1.2+.3*math.tanh((x-1.2)/.3); q.arm.rotation_euler = (-x, 0, 0)
    sparsam(); takt(lauf); kamera([(1, (-3.75, -1.55, 1.52), (-3.65, 1.0, 1.22), 34), (he-12, (-1.5, -1.1, 1.58), (-1.15, 1.2, 1.28), 36), (he+10, (-.10, .12, 1.60), (0, 1.8, 1.42), 40), (t.N, (0, .42, 1.60), (0, 1.85, 1.46), 42)], hand=.4)
def goldkarte():
    """boarding pass that turns to gold: value `gold` 0..1, `glanz` = place of the shine"""
    o = bordkarte(.24, 'goldkarte'); m = bildmat(karte_bild(), 'goldpass', .4, .2); o.data.materials[0] = m; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = p.inputs['Base Color'].links[0].from_socket; g = N('ShaderNodeValue'); s = N('ShaderNodeValue'); g.outputs[0].default_value = 0; s.outputs[0].default_value = -1; bw = N('ShaderNodeRGBToBW'); L(a, bw.inputs[0]); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb('#6b3d05'), 1); r.color_ramp.elements[1].color = (*rgb('#ffd25a'), 1); r.color_ramp.elements[0].position = .15; r.color_ramp.elements[1].position = .8; L(bw.outputs[0], r.inputs[0]); x = N('ShaderNodeMix'); x.data_type = 'RGBA'; L(g.outputs[0], x.inputs[0]); L(a, x.inputs[6]); L(r.outputs[0], x.inputs[7]); L(x.outputs[2], p.inputs['Base Color'])
    uv = N('ShaderNodeTexCoord'); se = N('ShaderNodeSeparateXYZ'); L(uv.outputs['UV'], se.inputs[0]); ad = N('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .35; L(se.outputs[1], ad.inputs[0]); L(se.outputs[0], ad.inputs[2]); d = N('ShaderNodeMath'); d.operation = 'SUBTRACT'; L(ad.outputs[0], d.inputs[0]); L(s.outputs[0], d.inputs[1]); q = N('ShaderNodeMath'); q.operation = 'ABSOLUTE'; L(d.outputs[0], q.inputs[0]); mr = N('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = .16; mr.inputs['To Min'].default_value = 2.2; mr.inputs['To Max'].default_value = 0; L(q.outputs[0], mr.inputs[0]); p.inputs['Emission Color'].default_value = (1, .85, .5, 1); es = N('ShaderNodeMath'); es.operation = 'MULTIPLY_ADD'; es.inputs[1].default_value = .30; L(g.outputs[0], es.inputs[0]); L(mr.outputs[0], es.inputs[2]); L(es.outputs[0], p.inputs['Emission Strength']); L(g.outputs[0], p.inputs['Metallic']) if 0 else None
    return o, g.outputs[0], s.outputs[0]
def s7(t):          # Ruth asks around with raised hand; round to Viktor: his boarding pass turns to gold, he draws it closer
    anfang(); S = steig(); h, e = ruth(t, licht=.9); v, ev = viktor(t); ohne_manschette(v); F = schlange(random.Random(3), 7)[:7]; we = t.wort('wertvoll'); un = t.wort('Und'); stapel(15, (-.15, 1.33, OBEN), seed=2)
    au = arm((.33, 1.47, OBEN+.030), (-.2, -1, -.02), (0, .02, -1), (.7, .5, -.4), AUFLEGEN, 'wrist'); Mo.emotion(h, 'maske', 0); Mo.look(h, (-1.8, -.6, 1.4), 0, head=.8); Mo.look(h, (1.0, -1.6, 1.4), t.wort('zuerst'), head=.8, blend=12); haltung(h, 0, R='haengt', L=au, blend=2); Mo.set_pose(h, 'hand_offen', 3, blend=12)
    k, gold, glanz = goldkarte(); Mo.emotion(v, 'still', 0); Mo.look(v, (0, -1.2, 1.0), 0, head=.4)
    def K(x, y, z, tief=.057): d = Vector((-.42, .21, 1)).normalized(); n = Vector((0, -1, 0)); n = (n-d*n.dot(d)).normalized(); return arm(Vector((x, y, z))-d*(.078+tief)-n*.018, tuple(d), tuple(n), (.55, -.45, -1.), GELD, 'wrist')
    V0 = Vector((ev.x, ev.y, ev.z)); haltung(v, 0, R=K(V0.x+.13, V0.y+.36, V0.z-.33), L=Po.POSES['sitzt'].get('arm_L', 'haengt'), blend=2, name='sitzt'); haltung(v, we+5, R=K(V0.x+.11, V0.y+.27, V0.z-.27), L=Po.POSES['sitzt'].get('arm_L', 'haengt'), blend=14, name='sitzt')
    k.data.transform(Matrix.Translation((.070, 0, .030))); in_hand(k, v, 'R', 1, t.N, 1, (0, -6, 180), a=(.057, .016, 0)); Mo.emotion(v, 'gier', we+2, blend=8); gl = None
    from common import area; q = area(ev+Vector((.7, 1.7, .5)), ev-Vector((0, 0, .1)), .9, 40, (1, .95, .88), 'gv'); q.visible_camera = False
    ae = aermelende(v, 'R', t.N); TR, TV = teile(h), teile(v)+[ae]
    def lauf(f): [setattr(o, 'hide_render', f >= un) for o in TR]; [setattr(o, 'hide_render', f < un) for o in TV]; k.hide_render = f < un; draussen(S, f, -8.); gold.default_value = ez(f, we-4, we+10); glanz.default_value = -.35+1.9*min(1, max(0, (f-we+2)/20)); [q.kopf(.3*math.sin(f*.08+i)) for i, q in enumerate(F)]; [setattr(q.arm, 'rotation_euler', (-2.35, 0, .04*math.sin(f*.1+i))) for i, q in enumerate(F)]
    sparsam(); takt(lauf); E = ev; kamera([(1, (.35, .02, 1.60), (0, 1.8, 1.38), 38), (un-16, (-.10, .12, 1.58), (0, 1.8, 1.40), 38)]+[(un-1, (-.10, .14, 1.58), (0, 1.8, 1.40), 38), (un, (.62, E.y+1.55, E.z+.10), (-.03, E.y, E.z-.25), 40), (t.N, (.30, E.y+1.18, E.z+.04), (-.03, E.y, E.z-.23), 42)], hand=.3); schnitte(un)
def schnitte(*F):
    """hard camera cuts inside a shot: the way before frame F is held"""
    c = bpy.context.scene.camera
    for o in (c, c.constraints[0].target, c.data):
        for fc in kurven(o):
            for k in fc.keyframe_points:
                if any(abs(k.co.x-(f-1)) < .4 for f in F): k.interpolation = 'CONSTANT'
def s8(t):          # money on the counter; one eyebrow
    anfang(); S = steig(); h, e = ruth(t, licht=1.); v, ev = viktor(t); ni, dr, da = t.wort('Niemand'), t.wort('Dreihundert'), t.wort('Da'); zu = t.wort('zuckt'); C = Vector((-.04, 1.30, OBEN)); O = [schein_netz(100, i+1, 1.12) for i in range(3)]
    Mo.emotion(h, 'maske', 0); Mo.look(h, (.0, -1.9, 1.15), 0, head=.5); au = arm((.36, 1.47, OBEN+.030), (-.2, -1, -.02), (0, .02, -1), (.7, .5, -.4), AUFLEGEN, 'wrist'); P = ablegen(h, None, 'R', 0, 0, C, None); haltung(h, 0, R=P((-.05, .09, .12)), L=au, blend=2); haltung(h, 2, R=P((0, 0, 0)), L=au, blend=7); a1 = 13; flach = arm((-.25, 1.47, OBEN+.030), (.06, -1, -.02), (0, .02, -1), (-.7, .5, -.4), AUFLEGEN, 'wrist'); haltung(h, a1, R=P((-.10, .05, .05)), L=au, blend=5); haltung(h, a1+6, R=flach, L=au, blend=7); haltung(h, dr-12, R=P((-.06, .12, .12)), L=au, blend=5); haltung(h, dr-2, R=P((.0, -.005, .002)), L=au, blend=8); a2 = dr+9; haltung(h, a2, R=P((-.10, .05, .05)), L=au, blend=5); haltung(h, a2+6, R=flach, L=au, blend=7)
    W = lambda dx, dy, a, z: Matrix.Translation(C+Vector((dx, dy, z))) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(1.12, 4); in_hand(O[0], h, 'R', 1, a1, ref=a1, W=W(0, -.030, PI/2+.05, .0008)); [in_hand(O[i], h, 'R', dr-5, a2, ref=a2, W=W(.012*i, -.034, PI/2+(-.40, .42)[i-1], .0008+.0011*i)) for i in (1, 2)]
    v.extra = {k: [(0, 0), (zu, 0), (zu+5, q), (t.N, q*.92)] for k, q in (('eyebrows-right-up', 1.25), ('eyebrows-right-extern-up', 1.1), ('eyebrows-right-inner-up', .45))}; Mo.emotion(v, 'still', 0); Mo.look(v, (0, 1.2, 1.25), 0, head=.5);
    from common import area; q = area(ev+Vector((.7, 1.6, .5)), ev, .9, 40, (1, .95, .88), 'gv'); q.visible_camera = False
    TR, TV = teile(h), teile(v)
    def lauf(f): z = ni <= f < dr-6 or f >= da; [setattr(o, 'hide_render', z) for o in TR]; [setattr(o, 'hide_render', not z) for o in TV]; draussen(S, f, -8.); O[1].hide_render = O[2].hide_render = f < dr-5
    sparsam(); takt(lauf); E = ev; kamera([(1, (.30, .20, 1.70), (.02, 1.42, 1.18), 36), (ni-1, (.24, .30, 1.66), (.02, 1.42, 1.18), 36), (ni, (.10, E.y+1.30, E.z+.05), (0, E.y, E.z-.08), 46), (dr-7, (.05, E.y+1.20, E.z+.04), (0, E.y, E.z-.07), 46), (dr-6, (.20, .38, 1.66), (.0, 1.42, 1.20), 34), (da-1, (.14, .48, 1.62), (.0, 1.40, 1.18), 34), (da, (.10, E.y+.74, E.z+.04), (.0, E.y, E.z-.015), 50), (t.N, (.06, E.y+.52, E.z+.03), (.0, E.y, E.z+.0), 50)], hand=.25); schnitte(ni, dr-6, da)
def s9(t):          # one stays behind the glass; three routes, three stacks: 5, 8 and 12 notes of fifty
    anfang(); S = steig(schalter=False, banks=False); X = -2.2; f0 = Figur('steht', (X+.28, 2.62, 0), '#e8352b', HAUT[0], 0, sc=1.38, dreh=PI*.92); kf = objekt(koffer('#f0c22e'), (.31, -.03, 0), (0, 0, PI/2), eltern=f0.g); me, zw = t.wort('meist'), t.wort('zweihundertfünfzig'); se = t.wort('sechshundert'); bl = t.wort('stehen')
    H = Vector((X+.28, 2.10, .004)); Z = [Vector((X-.12, 1.84, .004)), Vector((X-.40, 1.42, .004)), Vector((X+.52, .52, .004))]; ROU = []; w = [zw-4, zw+16, se-6]; anz = [5, 8, 12]
    for z, fa in zip(Z, ('#ee7a22', '#1f8fb5', '#8a4bb0')):
        d = z-H; n = Vector((-d.y, d.x, 0)).normalized()*d.length*.22; P = [H.lerp(z, u)+n*math.sin(PI*u)*(1 if z.x < H.x else -1) for u in np.linspace(0, 1, 13)]; s = schlauch([tuple(q+Vector((0, 0, .006))) for q in P], .013, mat('route'+fa, fa, .45, lack=.2)); s.scale.z = .5; s.data.bevel_factor_mapping_end = 'SPLINE'; ROU.append(s)
    zyl(.045, .012, tuple(H), mat('startpunkt', '#20262c', .4), n=40); T = []; rng = random.Random(2)
    from PIL import Image, ImageDraw
    for i, z in enumerate(Z):
        im = Image.new('RGB', (760, 300), '#fffdf6'); d = ImageDraw.Draw(im); d.rectangle([0, 0, 760, 34], fill=('#ee7a22', '#1f8fb5', '#8a4bb0')[i]); d.text((56, 70), ('250 €', '400 €', '600 €')[i], font=schrift(190), fill='#1b1f24'); q = tafel(.30, .118, bildmat(im, 'betrag%d' % i, .6), .002); g = gruppe([q]); q.rotation_euler.x = math.radians(-16); g.location = z+Vector((0, -.17, .060)); T.append((g, z.z+.060)); L_ = []
        for j in range(anz[i]): o = schein_netz(50, (i*3+j) % 5+1, 1.75); o.rotation_euler.z = rng.uniform(-.09, .09); L_.append((o, z+Vector((rng.uniform(-.006, .006), .0, .002+.0125*j)), rng.uniform(0, 6))); 
        T[-1] += (L_,)
    def lauf(f):
        S['flieger'].location = (-9.5-.0010*f*f-.02*f, 13.5, -1.0); [setattr(o, 'location', (-9+f*.05-3.0*q, 7.6, -3.76)) for q, o in enumerate(S['zug'])]; u = ez(f, me-8, me+6); f0.g.rotation_euler.z = PI*.92-.9*u; f0.kopf(-.25*math.sin(f*.06)*(1-u)-.75*u, .10+.12*math.sin(f*.05)*(1-u)+.22*u)
        for i, (g, z0, L_) in enumerate(T):
            r = ez(f, w[i]-14, w[i]); ROU[i].data.bevel_factor_end = max(.001, r); ROU[i].hide_render = r <= 0; k = ez(f, w[i], w[i]+7); g.scale = (max(.001, k),)*3; g.location.z = .004+.060*k
            for j, (o, p, ph) in enumerate(L_):          # notes sail down from .5 m, air brakes them
                a = (f-w[i]-j*(18/anz[i]))/11; o.hide_render = a < 0; q = min(1, max(0, a)); s_ = (1-q); o.location = p+Vector((.07*s_*math.sin(a*5+ph), .05*s_*math.cos(a*4+ph), .50*s_)); o.rotation_euler.x = .35*s_*math.sin(a*6+ph); o.rotation_euler.y = .30*s_*math.cos(a*5+ph)
    sparsam(); takt(lauf); kamera([(1, (X+.55, .10, 1.62), (X+.10, 2.7, 1.0), 34), (bl+4, (X+.42, -.35, 1.75), (X+.08, 2.3, .82), 34), (zw, (X+.22, -1.05, 1.95), (X+.06, 1.75, .56), 35), (t.N, (X+.12, -1.35, 2.05), (X+.06, 1.65, .52), 35)], hand=.4)
