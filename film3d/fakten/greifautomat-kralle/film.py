"""Greifautomat: warum die Kralle loslaesst. Models: kralle.py (claw with working linkage), plusch.py (plush animals)."""
from kern import *
import kern, bpy, random
from mathutils import Matrix, Vector
from plusch import *
from kralle import *           # after plusch: kralle.bogen replaces kern.bogen
H0 = .92; YG = .40                      # height of the playfield above the floor, plane of the front glass (Lena stands behind it, looks to -y)
SK = SKALA/C                            # animal cm -> claw cm
B = lambda x, y, z: Vector((x, y, H0+z))
ein = lambda f, a, b: float(stufe(np.float64(f), a, b)) if b > a else float(f >= a)
def kurve(paare, f, weich=True):        # value(s) at frame f, eased between keys
    for (a, u), (b, v) in zip(paare, paare[1:]):
        if f <= b: t = min(1, max(0, (f-a)/max(1e-6, b-a))); t = t*t*(3-2*t) if weich else t; return np.atleast_1d(np.array(u, float)*(1-t)+np.array(v, float)*t)
    return np.atleast_1d(np.array(paare[-1][1], float))
def federn(f, f0, a=1., tempo=.75, ab=7.): return 0. if f < f0 else a*math.exp(-(f-f0)/ab)*math.sin((f-f0)*tempo)
def biegen(P, bein=(0, 0), ohr=0., sz=1., boden=-13., kopf=(0, 0)):
    """swinging body and ears, squash along z around `boden` (cm, rest frame)"""
    Q = P.copy()
    if sz != 1: z = (Q[:, 2]-boden); Q[:, 2] = boden+z*sz; k = 1+(1/math.sqrt(sz)-1)*np.clip(1.25-np.abs(z/20-.35), .4, 1); Q[:, 0] *= k; Q[:, 1] *= k
    w = stufe(-Q[:, 2], 2.6, 7.5); d = Q[:, 2]+3.6
    for a, i in ((bein[0], 0), (bein[1], 1)):
        if a: q = w*a; c, s = np.cos(q), np.sin(q); x, z = Q[:, i].copy(), d.copy(); Q[:, i] = x*c+z*s; d = -x*s+z*c
    Q[:, 2] = d-3.6
    if ohr: u = np.clip(P[:, 2]-2.8, 0, 6)/6; o = (P[:, 2] > 2.8) & (np.abs(P[:, 0]) > 1.2); Q[:, 1] += np.where(o, ohr*u*u*5, 0); Q[:, 2] -= np.where(o, abs(ohr)*u*u*1.5, 0)
    return Q
class Spiel:
    """claw + fox per frame: wo(f) -> (claw position, tilt (rx, ry)), zu(f), fuchs(f) -> dict(ort=(x, y, z) in claw cm | welt=(..) metres, dreh=(rx, ry, rz) degrees, bein, ohr, sz, druck, raus)"""
    def __init__(s, K, F, wo, zu, fuchs, extra=None, N=1):
        s.K, s.F = K, F
        def bild(f):
            p, kipp = wo(f); z = zu(f); K.g.location = p; K.g.rotation_euler = (kipp[0], kipp[1], 0); K.stelle(max(z) if not np.isscalar(z) else z, None if np.isscalar(z) else z); s.p = Vector(p)
            if F is None: return extra(f) if extra else None
            q = fuchs(f); Rk = Matrix.Rotation(kipp[1], 3, 'Y') @ Matrix.Rotation(kipp[0], 3, 'X'); Rf = Matrix.Rotation(math.radians(q.get('dreh', (0, 0, 0))[2]), 3, 'Z') @ Matrix.Rotation(math.radians(q.get('dreh', (0, 0, 0))[1]), 3, 'Y') @ Matrix.Rotation(math.radians(q.get('dreh', (0, 0, 0))[0]), 3, 'X')
            if 'ort' in q: ort = np.array(q['ort'], float); welt = Vector(p)+Rk @ Vector(ort*C); R = Rf; Rw = Rk @ Rf
            else: welt = Vector(q['welt']); Rw = Rf; R = Rk.transposed() @ Rf; ort = np.array(Rk.transposed() @ (welt-Vector(p)))/C
            F.e.location = welt; F.e.rotation_euler = Rw.to_euler(); nah = math.hypot(ort[0], ort[1]) < 9 and ort[2] > -30; g = griff(z, ort, np.array(R), druck=q.get('druck', 0.))
            def fn(P): Q = biegen(P, q.get('bein', (0, 0)), q.get('ohr', 0.), q.get('sz', 1.)); fr = q.get('frei', 0.); return Q+(g(Q*SK)/SK-Q)*(1-fr) if nah and fr < 1 else Q
            F.forme(fn, q.get('raus', 0.)); s.kopf = welt
            if extra: extra(f)
        s.bild = bild; jedes_bild(bild); bild(1)
def kamera_folgt(fn, N, lens, fstop=None):
    """fn(f) -> (position, target[, focus point]) written as keys for every frame"""
    c = kamera([(1, fn(1)[0], fn(1)[1])], lens, fstop=fstop, hand=0); z = c.constraints[0].target; c.animation_data_clear(); z.animation_data_clear()
    for f in range(1, N+1):
        w = fn(f); j = .0011*(Vector(w[0])-Vector(w[1])).length; z.location = Vector(w[1])+Vector((j*math.sin(f*.11), 0, j*math.sin(f*.083+1))); c.location = w[0]; c.keyframe_insert('location', frame=f); z.keyframe_insert('location', frame=f)
    if fstop and len(fn(1)) > 2:
        e = gruppe([], fn(1)[2], 'scharf'); c.data.dof.focus_object = e
        for f in range(1, N+1): e.location = fn(f)[2]; e.keyframe_insert('location', frame=f)
    return c
# ================================================================= the machine
SCHACHT = (.205, -.10); RS = .098
def lampen(paare, farbe='#ffe9b0'): return [kugel(.011, p, mat('birne', farbe, leucht=3.2), sub=2) for p in paare]
def automat(haufen=34, schacht=True, glas=False, hinten=True, seed=4, frei=(), hoch=.0, flach=()):
    """inside of the machine seen from the back towards the front glass: corner posts with light strips, side walls, playfield, chute, pile of animals"""
    rosa = mat('rosa', '#ff7fb4', .32, lack=.5); hell = mat('rosahell', '#ffd3e4', .5); led = mat('ledblau', '#7fe3ff', leucht=2.6); weiss = M('plastik_weiss'); rng = random.Random(seed)
    box((.76, .92, .05), B(0, 0, -.026), mat('boden', '#ffb4d2', .55), r=.004)
    for s in (-1, 1):
        box((.05, .05, .98), B(s*.345, YG+.01, .46), rosa, r=.012); box((.012, .010, .90), B(s*.316, YG-.012, .47), led, r=.004); box((.02, .84, .98), B(s*.365, -.03, .46), hell, r=.003)
        for z in np.arange(.14, .93, .13):
            for y in (-.15, .08, .29): kugel(.012, B(s*.354, y, z), mat('birne2', '#fff1c4', leucht=2.2), sub=2)
    box((.90, .05, .07), B(0, YG+.01, .93), rosa, r=.012); box((.90, .06, .09), B(0, YG+.012, -.03), rosa, r=.014); lampen([B(x, YG-.018, .93) for x in np.arange(-.27, .28, .09)])
    st = M('stahl'); [zyl(.007, .90, B(0, y, .885), st, 'x') for y in (-.03, .03)]
    if glas: g = box((.80, .006, .92), B(0, YG, .46), mat('scheibe', '#f4fcff', .0, glas=1., ior=1.02), r=0); g.visible_shadow = False
    if schacht:
        x, y = SCHACHT; m = mat('acryl', '#cfefff', .05, alpha=.30, lack=1.); o = rohr(RS, RS-.005, .15, B(x, y, .075), m); o.visible_shadow = False; kante = rohr(RS+.002, RS-.007, .009, B(x, y, .152), mat('schachtrand', '#4fc3ff', .2, lack=1., leucht=.35)); zyl(RS-.006, .004, B(x, y, .001), M('plastik_schwarz'))
    if haufen:
        pr = []
        for art, fa in (('hase', 'blau'), ('baer', 'rosa'), ('baer', 'gruen'), ('hase', 'gelb'), ('baer', 'lila'), ('fuchs', 'blau')): p = Tier(art, fa, 16000, .42, .062); p.e.location = (0, 0, -5); pr.append(p)
        L = []
        for i, (x, y, z, r) in enumerate(flach): q = Tier(proto=pr[(i*2+1) % 5]); q.e.location = B(x, y, z); q.e.rotation_euler = r
        for v in range(4000):
            if len(L) >= haufen: break
            x, y = rng.uniform(-.30, .30), rng.uniform(-.34, .33); e = 0 if len(L) < haufen*.62 else 1; z = .058+.085*e+hoch
            if schacht and math.hypot(x-SCHACHT[0], y-SCHACHT[1]) < RS+.078: continue
            if any(math.hypot(x-a, y-b) < r for a, b, r in frei): continue
            if any((x-a)**2+(y-b)**2+((z-c)*1.2)**2 < .108**2 for a, b, c in L): continue
            L.append((x, y, z)); q = Tier(proto=pr[(len(L)*5+rng.randrange(2)) % 6]); q.e.location = B(x, y, z+.02); q.e.rotation_euler = (rng.uniform(-1.25, .15), rng.uniform(-.7, .7), rng.uniform(-1.1, 1.1))
def innenlicht(s=1.):
    studio(s=.55, mitte=(0, 0, H0+.35), key=.50*s, kante=.55*s, fuell=.62); rng = random.Random(9)
    for i in range(26): x = rng.uniform(-1.5, 1.5); o = kugel(rng.uniform(.05, .10), (x, rng.uniform(2.2, 3.2), H0+rng.uniform(-.2, 1.5)), mat('bokeh%d' % (i % 4), ('#ffb3d9', '#fff0b8', '#b8f0ff', '#ffffff')[i % 4], leucht=1.5), sub=2); o.visible_diffuse = o.visible_shadow = False
    from common import area; a = area(B(-.22, -.75, .75), B(.03, 0, .3), .35, 4.5*s, (1, .93, .88), 'vorn'); a.visible_camera = False; a.visible_glossy = False
def lena_da(t, y=.80, x=0., miene=(('strahlt', 0),), blick=None, pose='steht', detail='mid', **over):
    import motion as Mo; h = mensch('lena', 'strasse' if False else None, loc=(x, y), detail=detail); Mo.idle(h, 0, t.N, seed=3); Mo.set_pose(h, pose, 0, **over)
    for m, f in miene: Mo.emotion(h, m, f)
    return h, Mo
def leicht(h, weg=('bag', 'shoes', 'trousers', 'teeth', 'tongue', 'tears', 'fuzz')):
    """cheap version of a person for blurred or cropped pictures: no hidden parts, no subsurface scattering"""
    for o in list(bpy.data.objects):
        if o.name.startswith(h.key+'_'):
            if any(w in o.name for w in weg) and o.type != 'ARMATURE': bpy.data.objects.remove(o); continue
            for sl in getattr(o, 'material_slots', []):
                if sl.material and sl.material.node_tree:
                    for n in sl.material.node_tree.nodes:
                        if n.type == 'BSDF_PRINCIPLED':
                            for l in list(n.inputs['Subsurface Weight'].links): sl.material.node_tree.links.remove(l)
                            n.inputs['Subsurface Weight'].default_value = 0
def griffarm(h, seite, punkt, dir, palm, pole=(.4, .5, -1), **hand):
    """arm goal for motion.set_pose: palm centre at a world point; directions in world space"""
    bpy.context.view_layer.update(); r = h.rig; I = r.matrix_world.inverted(); o = r.pose.bones['upperarm01.'+seite].head; D = I.to_3x3(); return dict(dict(space='sh', raw=True, at=tuple(I @ Vector(punkt)-o), dir=tuple(D @ Vector(dir)), palm=tuple(D @ Vector(palm)), pole=tuple(D @ Vector(pole)), curl=(30, 34, 38, 42), thumb=(12, 14, 14), thumb_in=22, joints=(.8, 1.05, .7), spread=2), **hand)
# ================================================================= shots
S1FLACH = ((-.135, -.235, .052, (-1.35, .1, 1.9)), (.035, -.255, .050, (-1.4, -.1, -.5)), (-.030, -.135, .060, (-1.3, .2, 2.8)), (.055, -.360, .046, (-1.4, .1, 1.2)), (-.115, -.360, .048, (-1.45, 0, -.9)), (.085, -.060, .060, (-1.3, 0, .7)), (-.21, -.31, .055, (-1.2, .2, .6)), (.17, -.31, .050, (-1.4, .1, -2.2))); S1FREI = ((0, -.10, .10), (-.12, -.30, .17), (.05, -.33, .17), (.17, -.30, .13)); S1Z = .545; S1K = (0, 0, -6.35)
def s1_zug(f): x = kurve([(-14, -.13), (40, .118)], f, False)[0]; return float(x)
def s1(t, letzte=False):               # the claw carries the fox to the chute, lets go, he bounces off the rim back into the pile
    from actors import eyes; innenlicht(); automat(frei=S1FREI, flach=S1FLACH); K = Kralle(False, .5); F = Tier(haare=90000); la, lo = t.wort('lässt'), t.wort('los'); N = t.N
    h, Mo = lena_da(t, .78, .03, (('strahlt', 0), ('geschockt', la+8))); Mo.look(h, tuple(B(.1, 0, .45)), 0); gesichtslicht(eyes(h), .12); leicht(h)
    def wo(f): x = s1_zug(f) if f < 40 else s1_zug(40)+.010*(1-math.exp(-(f-40)/6)); a = .085*math.sin(f*.21+.6)*(1 if f < 40 else math.exp(-(f-40)/20)); return B(x, -.10, S1Z), (0, a)
    tr = lo-1; g_ = 4.905/FPS**2; P0 = np.array(B(s1_zug(40)+.008, -.10, S1Z-.0635)); RAND = np.array(B(SCHACHT[0]-RS-.012, -.105, .152+.118)); ab = tr-math.sqrt((P0[2]-RAND[2])/g_)      # free fall from the open claw onto the rim: 4.9 m/s2 * t^2
    def zu(f): return .97-.42*ein(f, ab-4, ab+.5)-.45*ein(f, ab+.5, ab+6)
    def fuchs(f):
        sw = .20*math.sin(f*.21-.5)*(1 if f < 40 else math.exp(-(f-40)/20))
        if f < ab: return dict(ort=S1K, dreh=(4, 3*math.sin(f*.17), 6), bein=(-sw, .10*math.sin(f*.3)), ohr=.12*math.sin(f*.42), druck=.05, raus=.12)
        p0, rand = P0, RAND; ziel = np.array(B(.02, -.140, .152)); tl = 6.5          # up again and down into the pile in 6.5 frames, thrown parabola
        if f <= tr: u = (f-ab)/(tr-ab); w = p0+(rand-p0)*np.array((u, u, 0)); w[2] = p0[2]-g_*(f-ab)**2; return dict(welt=w, dreh=(4-6*u, 14*u, 6), bein=(-.25*u, -.2*u), ohr=-.75*u, druck=.05*(1-u), raus=.12)
        u = min(1, (f-tr)/tl); s = min(f-tr, tl); w = rand+(ziel-rand)*u; w[2] = rand[2]+(ziel[2]-rand[2])*u+g_*s*(tl-s); g = f-tr-tl; sz = 1-.22*math.exp(-((f-tr)/1.4)**2)-(.18*math.exp(-((g-.8)/1.6)**2) if g > -1 else 0)
        return dict(welt=w, dreh=(-2-34*u, 14-62*u, 6+10*u), bein=(.35*math.sin(u*3.1), .2), ohr=.7*math.cos(u*4)*(1-u)+federn(f, tr+tl, .5), sz=sz, raus=.25)
    S = Spiel(K, F, wo, zu, fuchs)
    kamera_folgt(lambda f: s1_kamera(f, ab, tr, N), N, 40, 2.6)
def s1_kamera(f, ab, tr, N):
    x = s1_zug(min(f, 40)); xx = kurve([(ab, x*.8+.012), (N, .055)], f)[0] if f >= ab else x*.8+.012; z = kurve([(1, S1Z-.088), (ab, S1Z-.092), (tr+2, .215), (N, .172)], f)[0]; d = kurve([(1, .47), (ab, .43), (N, .45)], f)[0]; return B(xx-.045, -.10-d, z+.035), B(xx, -.05, z), B(xx, -.13, z)
# ----------------------------------------------------------------- the claw in the studio (claw hinge plane at z = 0)
def s3(t):                             # the front half of the shell swings away, a glint runs down the copper windings
    studio(s=.13, mitte=(0, 0, .04)); K = Kralle('klapp'); a, b, N = t.wort('Kralle'), t.wort('Kupferspule'), t.N
    def auf(f): u = ein(f, a, a+13); K.vorn.location = (-.20*u**1.3, -.07*u-.03*math.sin(math.pi*u), -.05*u*u); K.vorn.rotation_euler = (.5*u, -.35*u, -1.9*u)
    Spiel(K, None, lambda f: ((0, 0, 0), (0, .012*math.sin(f*.16))), lambda f: .06+.05*math.sin(f*.2), None, auf)
    sichtbar(K.vorn, 0, a+13); wert(kupfer(), 'glanz', [(1, .115), (b-3, .10), (b+13, .025), (b+14, .115), (b+24, .02)], 'linear'); wert(kupfer(), 'strom', [(1, .04)])
    kamera([(1, (-.17, -.40, .125), (.004, 0, .048)), (a+10, (-.06, -.40, .11), (.004, 0, .050)), (N, (.135, -.285, .105), (.002, 0, .056))], 62)
def sichtbar(o, f0, f1):
    for f, v in ((0, f0 > 0), (f0, False), (f1, True)): o.hide_render = v; o.keyframe_insert('hide_render', frame=f)
    for c in kern.kurven(o):
        if c.data_path == 'hide_render':
            for k in c.keyframe_points: k.interpolation = 'CONSTANT'
def s4(t):                             # current: beads run, the rod jumps into the coil, the star pulls the levers, the tips meet
    studio(s=.14, mitte=(0, 0, .02)); K = Kralle(True); st, ho, sl, N = t.wort('Strom'), t.wort('hoch'), t.wort('schließen'), t.N
    def zu(f): return .60*ein(f, ho-2, ho+4)+.05*ein(f, ho+4, sl)+.36*ein(f, sl, sl+6)+federn(f, ho+4, .05, 1.5, 3)+federn(f, sl+6, .035, 1.6, 3)
    Spiel(K, None, lambda f: ((0, 0, .0015*federn(f, ho+3, 1, 1.4, 4)), (0, .010*math.sin(f*.15))), zu, None, lichtpunkte(K, [(1, 0), (st-1, 0), (st+3, 1), (N, 1)], 34))
    wert(kupfer(), 'strom', [(1, .02), (st-1, .02), (st+4, .42), (st+9, .30), (N, .34)]); fe = feldlinien([(1, 0), (st+3, 0), (st+11, .85), (N, .75)], 4); fe.parent = K.g
    p = pfeil((.0, 0, 0), (.0, 0, .036), .0019); p.location = (.046, -.045, .022); key(p, 'scale', [(1, (0, 0, 0)), (t.wort('Stab'), (0, 0, 0)), (t.wort('Stab')+5, (1, 1, 1)), (ho+12, (1, 1, 1)), (ho+15, (0, 0, 0))], 'weich')
    kamera([(1, (.10, -.30, .085), (0, 0, .055)), (st+6, (.075, -.32, .08), (0, 0, .046)), (ho+8, (.05, -.345, .06), (0, 0, .030)), (sl, (.045, -.52, .055), (0, 0, -.012)), (N, (.03, -.50, .04), (0, 0, -.014))], 60)
PODEST = -.1845                        # top of the stand while the head of the sitting fox is at KS
KS = (0, 0, -6.15)
def kopfradius(z): return 4.95*math.sqrt(max(0, 1-(z/4.1)**2)) if z > -4.1 else 0     # half width of the head (claw cm) at height z over its centre
def offen(dz):                         # largest closing with which the fingers only brush over the head; dz = claw height over the grip position in cm
    best = 0
    for zu in np.linspace(0, 1, 41):
        rz = finger_rz(zu); k = [r-(kopfradius(z+dz-KS[2])-.35) for r, z in rz if z < -2]
        if min(k) < 0: break
        best = zu
    return best
def buehne(): studio(s=.16, mitte=(0, 0, -.06)); return [dreh([(0, -.030), (.098, -.030), (.102, -.026), (.102, -.004), (.098, 0), (0, 0)], M('plastik_weiss'), 128, 'podest', (0, 0, PODEST)), dreh([(.1021, -.020), (.1035, -.020), (.1035, -.012), (.1021, -.012)], mat('podestring', '#ff7fb4', .3, lack=.5), 128, 'ring', (0, 0, PODEST))]
KAM5 = ((.10, -.47, .010), (.004, 0, -.030))
def s5(t):                             # full power: the coil flares up, the fingers sink into the plush, the eyes pop out
    buehne(); K = Kralle(True); F = Tier(); st, pa, fe, N = t.wort('Strom'), t.wort('packt'), t.wort('fest'), t.N; o0 = offen(0)
    zu = lambda f: kurve([(1, .30), (pa-5, .34), (pa+1, o0+.05), (fe-1, o0+.07), (fe+4, 1.20), (N, 1.17)], f)[0]+federn(f, fe+4, .03, 1.7, 3); D = lambda f: ein(f, fe-1, fe+4)
    def fuchs(f): d = D(f); hub = .9*ein(f, fe+5, N+4); return dict(ort=(0, 0, KS[2]+.0*hub), dreh=(0, 2.2*federn(f, pa+1, 1, 1.2, 4)+2.5*federn(f, fe+3, 1, 1.5, 5), 4), sz=1+.02*math.sin(f*.3)*(1-d), druck=.03+.27*d, raus=.75*d+.05*federn(f, fe+4, 1, 1.4, 4), ohr=.10*math.sin(f*.2)+.8*federn(f, fe+2, 1, .8, 5), bein=(-.25*d, 0))
    def fels(f): return (0, 0, .010*ein(f, fe+6, N+3)), (0, .02*federn(f, fe+2, 1, 1.5, 4))
    Spiel(K, F, fels, zu, fuchs, lichtpunkte(K, [(1, .2), (st, .2), (st+4, 1.5), (N, 1.5)], 44)); wert(kupfer(), 'strom', [(1, .05), (st-1, .05), (st+3, .95), (st+8, .55), (fe, .55), (fe+3, .85), (N, .62)]); L = feldlinien([(1, .1), (st, .1), (st+5, 1), (N, 1)], 6); L.parent = K.g
    def cam(f): r = federn(f, fe+2, .0035, 1.9, 3); u = ein(f, 1, N); return np.array(KAM5[0])+np.array((-.01*u+r, .045*u, r)), np.array(KAM5[1])+np.array((r, 0, -.004*u+r))
    kamera_folgt(cam, N, 50)
def s6(t):                             # hardly any power: the fingers slide up over the head, he stays and wobbles
    buehne(); K = Kralle(True); F = Tier(); we, stw, N = t.wort('Wenig'), t.wort('streichelt'), t.N; T = [offen(x) for x in np.linspace(0, 14, 57)]; hoch = lambda f: 12.5*ein(f, stw-6, N+6)
    zu = lambda f: float(np.interp(hoch(f), np.linspace(0, 14, 57), T))*ein(f, -8, 14)+.01*math.sin(f*.8)
    def fuchs(f): h = hoch(f); w = ein(f, stw-6, stw+4); return dict(welt=(0, 0, KS[2]*C+.0022*w*(1-ein(f, stw+8, stw+16))), dreh=(-3*w*math.cos(f*.33), 5.5*w*math.sin(f*.42), 4), ohr=.35*math.sin(f*.42)*w-.35*ein(h, 3, 6)*(1-ein(h, 9, 12)), sz=1+.012*w*math.sin(f*.6), druck=.0, raus=.0, bein=(0, 0))
    Spiel(K, F, lambda f: ((0, 0, hoch(f)*C), (0, .010*math.sin(f*.3))), zu, fuchs, lichtpunkte(K, [(1, .9), (we+4, .35), (N, .3)], 9)); wert(kupfer(), 'strom', [(1, .40), (we+8, .05), (N, .02)]); L = feldlinien([(1, .7), (we+8, .22), (N, .16)], 2); L.parent = K.g
    def cam(f): u = ein(f, stw-4, N+8); return np.array(KAM5[0])+np.array((0, .02, .040*u)), np.array(KAM5[1])+np.array((0, 0, .028*u))
    kamera_folgt(cam, N, 50)

# ----------------------------------------------------------------- people and the rest
def beschlag(ort, r, paare):           # breath on the pane: soft white patch, strength keyed; plane faces -y
    m = bpy.data.materials.new('beschlag'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; out, mx, tr, em, tc, ln, mr, nz, m1, m2, k = [N(q) for q in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeBsdfTransparent', 'ShaderNodeEmission', 'ShaderNodeTexCoord', 'ShaderNodeVectorMath', 'ShaderNodeMapRange', 'ShaderNodeTexNoise', 'ShaderNodeMath', 'ShaderNodeMath', 'ShaderNodeValue')]
    ln.operation = 'LENGTH'; mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs[1].default_value = .35; mr.inputs[2].default_value = 1.; mr.inputs[3].default_value = 1.; mr.inputs[4].default_value = 0.; m1.operation = m2.operation = 'MULTIPLY'; nz.inputs['Scale'].default_value = 2.2; k.name = 'kraft'; em.inputs[0].default_value = (.92, .97, 1, 1); em.inputs[1].default_value = .85
    L(tc.outputs['Object'], ln.inputs[0]); L(ln.outputs['Value'], mr.inputs[0]); L(tc.outputs['Object'], nz.inputs['Vector']); L(mr.outputs[0], m1.inputs[0]); L(nz.outputs[0], m1.inputs[1]); L(m1.outputs[0], m2.inputs[0]); L(k.outputs[0], m2.inputs[1]); L(m2.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    o = kern._mesh('beschlag', [(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [(0, 1, 2, 3)], m, False); o.location = ort; o.scale = (r[0], 1, r[1]); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; wert(m, 'kraft', paare); return o
def glanzstreifen(y, z):               # the pane shows only by two soft slanted reflections
    m = mat('streifen', '#ffffff', leucht=1., alpha=.06)
    for x, b in ((-.02, .040), (.045, .012)): o = kern._mesh('streifen', [(x-b, y, z-.42), (x+b*.2, y, z-.42), (x+b*.2+.30, y, z+.42), (x-b+.30, y, z+.42)], [(0, 1, 2, 3)], m, False); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
def s2(t):                             # nose on the pane, both palms flat on it; the hands slip down, she looks up at the empty claw
    from actors import eyes; innenlicht(); automat(14, schacht=False, seed=7, hoch=.0); li, di, N = t.wort('liegt'), t.wort('dir'), t.N
    h, Mo = lena_da(t, .55, 0, (('traurig', 0), ('misstrauisch', di-3))); e = Vector(eyes(h)); y = e.y-.040
    Mo.set_pose(h, 'steht', 0, lean=3, head=(-3, 0, 0)); hd = lambda x, z: dict({f'arm_{s}': griffarm(h, s, (v*x-.028, y+.016, e.z+z), (v*.10, 0, 1), (0, -1, 0), (v*.9, .3, -1), curl=(2, 2, 2, 3), thumb=(4, 4, 4), thumb_in=-14, joints=(.4, .5, .4), spread=9) for s, v in (('L', 1), ('R', -1))})
    Mo.set_pose(h, 'steht', 0, lean=3, head=(-3, 0, 0), **hd(.130, -.078)); Mo.set_pose(h, 'steht', li, blend=24, lean=3, head=(-3, 0, 0), **hd(.116, -.205)); Mo.look(h, tuple(B(.03, .05, .30)), 0, head=.2); Mo.look(h, (.02, .10, e.z+.32), di-4, head=.35, blend=6)
    gesichtslicht((0, y, e.z), .55); glanzstreifen(y-.004, e.z); beschlag((-.050, y-.003, e.z-.088), (.075, .055), [(1, .15), (li+4, .45), (di-4, .22), (N, .12)])
    F = Tier(haare=60000)
    def bild(f): F.forme(lambda P: biegen(P, ohr=.22*math.sin(f*.23))); F.e.location = (.066, y-.30, e.z-.235+.002*math.sin(f*.2)); F.e.rotation_euler = (-.05, .10+.03*math.sin(f*.17), .25)
    jedes_bild(bild); bild(1); K = Kralle(False, .5); K.g.location = (-.04, y-.12, e.z+.205); jedes_bild(lambda f: K.stelle(.12+.05*math.sin(f*.3)) or setattr(K.g, 'rotation_euler', (0, .07*math.sin(f*.19), 0)))
    kamera([(1, (.05, y-.80, e.z-.09), (-.018, y, e.z-.060)), (di-4, (.03, y-.74, e.z-.10), (-.018, y, e.z-.055)), (N, (.0, y-.72, e.z-.13), (-.018, y, e.z-.020))], 39, 4., (0, y, e.z)); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith(('lena_bag', 'lena_shoes', 'lena_trousers'))]
def drehknopf(m='plastik_rot'):        # origin = foot, axis -y; pointer up at angle 0
    k = [dreh([(0, 0), (.0215, 0), (.0215, .004), (.0175, .006), (.0165, .017), (.0150, .019), (0, .019)], m, 64)]
    for i in range(18): a = i*math.pi/9; k.append(box((.0022, .0022, .010), (.0170*math.cos(a), .0170*math.sin(a), .011), m, .0006))
    k.append(box((.0032, .017, .0018), (0, .0075, .0195), M('licht_weiss', leucht=.9), .0006)); k.append(box((.009, .0016, .0016), (0, 0, .0194), M('plastik_schwarz'), .0003)); g = gruppe(k); return g
def tafel():                           # back door of the machine: board, two dials with a scale of strokes
    """panel in the xz plane, face towards -y, metres"""
    L = [box((.30, .012, .30), (0, .010, 0), mat('tuer', '#ff7fb4', .35, lack=.4), .006), box((.262, .004, .262), (0, .003, 0), mat('tuerinnen', '#c9d5e2', .4), .003)]; rng = random.Random(3); gr = mat('platine', '#12894a', .35, lack=.5); L.append(box((.115, .004, .20), (-.066, -.003, .012), gr, .002))
    for i in range(26): x, z = -.066+rng.uniform(-.046, .046), .012+rng.uniform(-.088, .088); b, c = rng.uniform(.005, .018), rng.uniform(.004, .012); L.append(box((b, .006, c), (x, -.007, z), ('plastik_schwarz', 'plastik_schwarz', 'messing', 'plastik_blau')[i % 4], .0008))
    for i in range(4): L.append(zyl(.0065, .016, (-.100+.020*i, -.012, -.072), 'plastik_blau', 'y')); L.append(zyl(.0066, .002, (-.100+.020*i, -.0205, -.072), 'stahl', 'y'))
    for i in range(12): L.append(schlauch([(-.115+.009*i, -.004, -.02+.006*(i % 3)), (-.110+.008*i, -.0055, .02), (-.112+.009*i, -.004, .05+.008*(i % 4))], .0006, mat('bahn', '#8ff0b0', .3)))
    kn = []
    for z in (.060, -.055):
        for i in range(11): a = math.radians(-135+27*i); u = (math.sin(a), math.cos(a)); b = box((.0022, .0016, .0085 if i % 5 else .013), (.066+u[0]*.0335, .0002, z+u[1]*.0335), mat('strich', '#1d2a44', .5) if i < 7 else mat('strichrot', '#e8303a', .4), .0004); b.rotation_euler = (0, a, 0); L.append(b)
        k = drehknopf('plastik_rot' if z > 0 else 'plastik_blau'); k.rotation_euler = (math.pi/2, 0, 0); k.location = (.066, .001, z); kn.append(k); L.append(k)
    return L, kn
def schraubenzieher():                 # tip at the origin, handle along +z, long enough for the whole fist
    return [zyl(.0026, .095, (0, 0, .050), 'stahl', 'z'), box((.0070, .0013, .010), (0, 0, .004), 'stahl', .0004)]+[dreh([(0, .080), (.0075, .081), (.0110, .087), (.0095, .097), (.0125, .110), (.0140, .135), (.0135, .165), (.0110, .178), (.005, .183), (0, .183)], mat('griffgelb', '#ffc21f', .25, lack=.6), 10)]
def s7(t):                             # the operator turns the strength down; hand, screwdriver and dial roll together; the coil beside it gets darker
    be, kr, N = t.wort('Betreiber'), t.wort('Kraft'), t.N; zt = 1.; import props_hand as ph
    studio(s=.40, mitte=(0, 0, zt), key=.48, kante=.5, fuell=.62); L, kn = tafel(); T = gruppe(L); T.scale = (.82,)*3; T.location = (-.065, 0, zt+.022); T.rotation_euler = (0, 0, math.radians(16)); bpy.context.view_layer.update(); kp = T.matrix_world @ Vector((.066, -.021, .060)); n = (T.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized()
    ax = (n+Vector((1.0, 0, -.10))).normalized(); S = gruppe(schraubenzieher()); S.rotation_mode = 'QUATERNION'; q0 = ax.to_track_quat('Z', 'Y'); mitte = math.radians(55)
    dreh_ = lambda f: mitte+math.radians(28-54*ein(f, kr-6, kr+13)); weg = lambda f: 1-ein(f, be-12, be+2); da = lambda f: (ax*.045+Vector((.05, 0, .01)))*weg(f)
    auf = (Vector((0, 0, 1))-ax*ax.z).normalized(); vor = ax.cross(auf); vor = vor if vor.y < 0 else -vor
    alt = set(bpy.data.objects); S.location = kp; S.rotation_quaternion = q0 @ Matrix.Rotation(mitte, 3, 'Z').to_quaternion(); bpy.context.view_layer.update(); al = math.radians(60); fr = -ax*math.cos(al)-auf*math.sin(al)   # palm behind the handle and open to the camera, fingers come round from below, thumb on the neck, forearm to the upper right
    HA = ph.hand({1: tuple(kp+ax*.091+(auf*.7+vor*.72)*.0125)}, tuple(kp+ax*.124-vor*.036-fr*.080), tuple(fr), tuple(vor), side='R', curl={2: (0, 45, 55, 30), 3: (0, 48, 58, 32), 4: (0, 50, 60, 34), 5: (0, 52, 60, 34)}, who='mann', skin_kw=dict(brightness=1.12, tone='light'), sleeve='#4a7fc0', arm=.30, wander=False); ph.greifen(HA, S, finger=(1, 2, 3, 4, 5), weit=60.); HD = gruppe([o for o in bpy.data.objects if o not in alt and o.parent is None]); HD.rotation_mode = 'QUATERNION'
    def bild(f):
        w = dreh_(f); kn[0].rotation_euler = (math.pi/2, w, 0); S.location = kp+da(f); S.rotation_quaternion = q0 @ Matrix.Rotation(w, 3, 'Z').to_quaternion(); R = Matrix.Rotation(w-mitte, 3, ax); HD.rotation_quaternion = R.to_quaternion(); HD.location = kp+da(f)-R @ kp
    jedes_bild(bild); bild(1)
    K = Kralle(True, .5); K.g.scale = (.95,)*3; K.g.location = (-.020, -.02, zt+.262); u = lichtpunkte(K, [(1, 1.2), (kr-6, 1.2), (kr+10, .3), (N, .25)], 34); jedes_bild(lambda f: (K.stelle(1.0-.55*ein(f, kr+2, kr+14)), u(f))); K.stelle(1); wert(kupfer(), 'strom', [(1, .55), (kr-6, .55), (kr+12, .03), (N, .02)]); fe = feldlinien([(1, .9), (kr-6, .9), (kr+12, .15), (N, .1)], 3); fe.parent = K.g
    kamera([(1, (.05, -.62, zt+.10), (.018, 0, zt+.105)), (be, (.05, -.66, zt+.11), (.026, 0, zt+.112)), (kr+4, (.04, -.68, zt+.13), (.026, 0, zt+.122)), (N, (.03, -.72, zt+.15), (.020, 0, zt+.130))], 46)
def s8(t):                             # strong at first, weaker on the way: he slips and hangs by one ear
    innenlicht(1.05); automat(36, frei=((-.12, -.10, .09),), seed=11); K = Kralle(True, .5); F = Tier(haare=90000); pa, fe, sc, N = t.wort('packen'), t.wort('fest'), t.wort('schwächer'), t.N
    x = lambda f: float(kurve([(1, -.125), (fe-6, -.125), (N+8, .115)], f)[0]); z = lambda f: float(kurve([(1, .29), (pa+2, .285), (fe+6, .455), (N, .46)], f)[0]); a = lambda f: .07*math.sin((f-fe)*.24)*ein(f, fe-4, fe+6)
    zu = lambda f: float(kurve([(1, .40), (pa-2, .55), (pa+3, .98), (fe-3, 1.0), (fe+2, 1.15), (sc-5, 1.10), (sc, .52), (sc+3, .55), (sc+6, 1.22), (N, 1.20)], f)[0])
    OHR_ = np.array((4.25, .75, 6.1))*SK; KLEMM = np.array((0, 0, -8.9)); ROT = lambda d: np.array(Matrix.Rotation(math.radians(d[2]), 3, 'Z') @ Matrix.Rotation(math.radians(d[1]), 3, 'Y') @ Matrix.Rotation(math.radians(d[0]), 3, 'X'))       # the ear stays between the finger tips, the body hangs straight below it
    def fuchs(f):
        d = ein(f, fe-3, fe+2)*(1-ein(f, sc-5, sc-1)); u = min(1, max(0, (f-sc+.5)/6))**1.7; sw = -.22*math.sin((f-fe)*.24-.9)*ein(f, fe-4, fe+6); pe = 6*federn(f, sc+5, 1, .5, 14); dr = (4-1*u, -18*u+pe-math.degrees(a(f))*u, 5+7*u); o = np.array(KS)*(1-u)+(KLEMM-ROT(dr) @ OHR_)*u
        return dict(ort=o, dreh=dr, bein=(sw*(1-u), -.12*u*0+.02*pe), ohr=.12*math.sin(f*.4)*(1-u), druck=.04+.20*d, raus=.10+.45*d, sz=1+.05*u, frei=ein(f, sc-1, sc+3))
    Spiel(K, F, lambda f: (B(x(f), -.10, z(f)), (0, a(f))), zu, fuchs, lichtpunkte(K, [(1, .4), (pa, 1.2), (sc-3, 1.3), (sc+6, .25), (N, .2)], 40)); wert(kupfer(), 'strom', [(1, .1), (pa, .4), (fe, .8), (fe+6, .55), (sc-2, .55), (sc+7, .03), (N, .02)]); L = feldlinien([(1, .2), (pa, .8), (sc-2, .9), (sc+7, .12), (N, .1)], 4); L.parent = K.g
    def cam(f): u = ein(f, sc, N); return B(x(f)*.92-.05, -.60, z(f)+.04-.03*u), B(x(f)*.92+.01, -.10, z(f)-.045-.045*u), B(x(f), -.12, z(f)-.05)
    kamera_folgt(cam, N, 42, 4.)
def s9(t):                             # eighteen small machines: one claw lights up and wins, seventeen come up empty and go dark
    studio(s=.36, mitte=(0, 0, .24), key=.8, kante=.8, fuell=.8); an, ei, ac, N = t.wort('Anleitung'), t.wort('ein', 1) if False else t.wort('stand')+12, t.wort('achtzehn'), t.N; rosa = mat('rosa', '#ff7fb4', .32, lack=.5); weiss = M('plastik_weiss'); S = stoffe(); fp = Tier(haare=9000, flor=.46, dick=.10); fp.e.location = (0, 0, -9); b, hh = .078, .210; W = 8; fn = fingernetz(S['chrom']); fn.location = (0, 0, -9); gew = 8
    ka = [box((b, .080, .046), (0, .005, .023), rosa, .005), box((b, .080, .018), (0, .005, hh-.009), rosa, .005), box((b*.93, .004, hh-.055), (0, .041, .118), mat('rueckwand', '#bfeaff', .5), .001)]+[box((.0045, .0045, hh-.055), (s*(b/2-.004), .0*0+y, .118), rosa, .0012) for s in (-1, 1) for y in (-.031, .040)]+[box((b*.62, .014, .004), (0, -.036, .036), M('plastik_weiss'), .0015), zyl(.0016, .010, (-.014, -.040, .043), 'stahl'), kugel(.0042, (-.014, -.040, .049), 'plastik_rot', sub=3), zyl(.0045, .003, (.014, -.040, .039), 'plastik_gelb')]
    kasten = [(o.data, o.matrix_basis.copy(), [m for m in o.modifiers]) for o in ka]; alle = []
    for i in range(18):
        sp, ze = i % 6, i//6; ox, oz = (sp-2.5)*(b+.007), (2-ze)*(hh+.007); sieg = i == gew; T = []
        for o in ka: q = o.copy(); bpy.context.scene.collection.objects.link(q); T.append(q)
        e = gruppe([], (ox, 0, oz), 'mini')
        for q in T: q.parent = e
        lm = mat(f'mini{i}', '#ffd83a' if sieg else '#ff9fd0', leucht=1.6); l = box((b*.80, .004, .007), (0, -.0355, hh-.009), lm, .0015); l.parent = e; p = lm.node_tree.nodes; p = next(n for n in p if n.type == 'BSDF_PRINCIPLED'); s = p.inputs['Emission Strength']; aus = ac+2+(i*7 % 18)*.7
        for f, v in ([(1, 1.5), (ei, 1.5), (ei+4, 5.), (N, 4.2)] if sieg else [(1, 1.5), (aus, 1.5), (aus+3, .0), (N, 0.)]): s.default_value = v; s.keyframe_insert('default_value', frame=f)
        if not sieg:
            for f, v in ((1, 0), (aus, 0), (aus+3, 1), (N, 1)): d = tuple(x*(1-v)+y*v for x, y in zip(rgb('#ff9fd0'), rgb('#5b6070'))); p.inputs['Base Color'].default_value = (*d, 1); p.inputs['Base Color'].keyframe_insert('default_value', frame=f)
        wm = mat(f'wand{i}', '#bfeaff', .5); wd = T[2]; wd.data = wd.data.copy(); wd.data.materials[0] = wm; wp = next(n for n in wm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color']
        for f, c in ([(1, '#bfeaff'), (ei, '#bfeaff'), (ei+5, '#ffe27a'), (N, '#ffe27a')] if sieg else [(1, '#bfeaff'), (aus, '#bfeaff'), (aus+4, '#5d7590'), (N, '#5d7590')]): wp.default_value = (*rgb(c), 1); wp.keyframe_insert('default_value', frame=f)
        m = gruppe([], name='minikralle'); m.parent = e; m.scale = (.36,)*3
        geh = [bogen(cm([(0, 2.4), (3.0, 2.4), (3.0, 9.0), (2.4, 9.8), (0, 9.8)]), mat('sieggold', '#e2e6ea', .28, 1., leucht=.0) if sieg else S['schale'], n=32), zyl(.03, .012, (0, 0, .005), S['stern']), zyl(.004, .055, (0, 0, .126), S['chrom2'])]; fi = []
        for q in geh: q.parent = m
        for w in WINKEL: ha = gruppe([], name='h'); ha.parent = m; ha.rotation_euler = (0, 0, math.radians(w)); g = gruppe([], name='g'); g.parent = ha; g.location = (RP*C, 0, 0); q = fn.copy(); q.location = (0, 0, 0); bpy.context.scene.collection.objects.link(q); q.parent = g; fi.append(g)
        fu = Tier(proto=fp); fu.e.parent = e; fu.e.scale = (.36,)*3; alle.append((m, fi, fu, geh[0], sieg, i))
    glut = mat('sieggold', leucht=0).node_tree.nodes; glut = next(n for n in glut if n.type == 'BSDF_PRINCIPLED'); glut.inputs['Emission Color'].default_value = (*rgb('#ffc21f'), 1)
    for f, v in ((1, 0), (ei, 0), (ei+4, 1.3), (N, .9)): glut.inputs['Emission Strength'].default_value = v; glut.inputs['Emission Strength'].keyframe_insert('default_value', frame=f)
    FZ = .046+.123*.36+.002; GZ = FZ+.0615*.36; OB = .156
    def bild(f):
        for m, fi, fu, _, sieg, i in alle:
            g = f+((i*5) % 7)*.25 if not sieg else f; pend = .06*math.sin(f*.2+i*.0); zg = kurve([(1, OB-.002), (an-6, OB), (an+12, GZ), (ei-3, GZ), (ei+14, OB-.002), (N, OB)] if sieg else [(1, OB-.002), (an-6, OB), (an+12, GZ), (ac-10, GZ), (ac+3, OB), (N, OB)], g)[0]; zu = kurve([(1, .15), (an+12, .25), (an+18, .97), (N, .97)] if sieg else [(1, .15), (an+12, .25), (an+18, .80), (ac-9, .80), (ac-5, .35), (ac, .95), (N, .95)], g)[0]
            m.location = (.004*math.sin(f*.13) if f < an else 0, 0, zg); m.rotation_euler = (0, pend*(.4 if sieg else .8), 0); [setattr(q, 'rotation_euler', (0, -math.radians(theta(zu)), 0)) for q in fi]; w = federn(g, ac-8, .10, 1., 5)
            fu.e.location = (0, 0, zg-.0615*.36 if sieg and f > ei-3 else FZ); fu.e.rotation_euler = (0, (pend*.4+.10*math.sin(f*.5)) if sieg and f > ei else w, .06)
    jedes_bild(bild); bild(1); [setattr(o, 'location', (0, 0, -9)) for o in ka]; z0 = .235
    x0 = -.0425; z1 = .3175; kamera([(1, (x0+.03, -.62, .335), (x0, 0, .322)), (an, (x0+.03, -.70, .335), (x0, 0, .318)), (ei+3, (x0*.7+.02, -.98, .32), (x0*.7, 0, .285)), (ac+8, (.015, -1.70, .28), (0, 0, .232)), (N, (.0, -1.76, .28), (0, 0, .230))], 62)
def s10(t):                            # perfect aim, weak grip: only a bit of fluff comes up; the hand drops off the stick
    innenlicht(1.05); sc, zi, wn, N = t.wort('schwachem'), t.wort('Zielen'), t.wort('wenig'), t.N; automat(46, frei=((.0, .02, .118), (-.12, .30, .17), (-.03, -.16, .10)), schacht=False, seed=21); K = Kralle(True, .5); F = Tier(haare=90000); x0, y0 = .0, .02; zf = .150
    pult = box((.66, .20, .03), B(0, YG+.16, .045), mat('pult', '#ff9ac4', .3, lack=.5), .008); st = zyl(.0030, .060, (0, 0, .030), 'stahl'); st = gruppe([st]); st.rotation_mode = 'QUATERNION'; kn = kugel(.0155, (0, 0, 0), 'plastik_rot'); fuss = Vector(B(-.088, YG+.110, .064)); ruh = Vector(B(-.088, YG+.110, .133)); zyl(.026, .008, tuple(fuss-Vector((0, 0, .002))), 'plastik_schwarz'); zyl(.022, .012, B(.09, YG+.09, .064), 'plastik_gelb')
    h, Mo = lena_da(t, .93, -.02, (('freundlich', 0), ('genervt', wn-2))); hand = dict(curl=(38, 44, 50, 54), thumb=(20, 22, 22), thumb_in=30, joints=(.9, 1.1, .8), spread=3); stab = Vector(B(-.10, YG+.105, .146))
    Mo.set_pose(h, 'steht', 0); A = griffarm(h, 'R', stab, (.06, -.9, -.42), (.05, .42, -1), (-.6, .5, -1), **hand); A2 = griffarm(h, 'R', stab+Vector((-.055, .0, -.034)), (.0, -.95, -.25), (0, .2, -1), (-.6, .5, -1), curl=(8, 10, 12, 14), thumb=(4, 4, 4), thumb_in=6, joints=(.6, .8, .6), spread=5); Mo.set_pose(h, 'steht', 0, arm_R=A); auf = lambda v: griffarm(h, 'R', stab+Vector(v), (.03, -.95, -.30), (.02, .3, -1), (-.6, .5, -1), curl=(24, 28, 32, 34), thumb=(6, 6, 6), thumb_in=10, joints=(.7, .9, .7), spread=5)
    for q, bl, a in ((1, 3, auf((0, 0, .055))), (4, 4, auf((-.070, -.005, .040))), (8, 5, A2)): Mo.set_pose(h, 'steht', wn+q, blend=bl, arm_R=a)     # up, aside, down: never through the ball
    Mo.look(h, tuple(B(0, 0, .2)), 0); leicht(h)
    Z = lambda f: float(kurve([(1, .40), (3, .395), (zi-9, zf+.0615), (zi+3, zf+.0615), (N+3, .42)], f)[0]); T = [offen(q) for q in np.linspace(0, 14, 57)]
    def zu(f):
        if f < zi-9: return .12+.05*math.sin(f*.3)
        if f < zi+3: return .12+(T[0]-.12)*ein(f, zi-9, zi-1)
        return min(1., float(np.interp((Z(f)-zf)*100-6.15, np.linspace(0, 14, 57), T)))
    fl = [schlauch([(0, 0, 0)]+[(random.uniform(-.5, .5)*.016*i, random.uniform(-.5, .5)*.016*i, -.004*i) for i in range(1, 5)], .00034, mat('fussel', '#ff7a14', .8), n=2) for _ in range(150)]; FL = gruppe(fl, name='fussel'); pk = kugel(.0034, (0, 0, 0), mat('punkt', '#ffffff', leucht=6.), sub=3); ri = mat('zielring', '#ffffff', leucht=2.5); import bpy as _b
    ring = ringe([(.017, 0, 0, 359.9), (.027, 0, 0, 359.9)], .0008, ri, 6, 'ziel'); zl = gruppe([pk, ring]); zl.location = B(x0, y0-.012, zf+.047); zl.rotation_euler = (.55, 0, 0)
    def extra(f):
        v = ein(f, zi, zi+4)*0+float(f > zi+6); FL.location = K.g.location+Vector((0, 0, -.092)); FL.scale = (v*1.25,)*3; FL.rotation_euler = (0, .2*math.sin(f*.4), f*.05); s = (1+.12*math.sin(f*.6))*(1-ein(f, zi+1, zi+5))*ein(f, 0, 5); zl.scale = (max(s, .001),)*3; u(f)
    u = lichtpunkte(K, [(1, .35), (N, .3)], 9); wert(kupfer(), 'strom', [(1, .06), (N, .03)])
    def hebel(f):                      # the stick follows the small movements of the hand, springs back when it is let go
        v = Vector(kurve([(1, (-.0057, .0013, -.0044)), (13, (-.0035, .0017, -.0028)), (29, (0, 0, 0)), (45, (.0007, -.0022, .0005)), (wn+1, (-.0003, -.0030, -.0014))], f)); u = ein(f, wn+3, wn+5); q = ruh+v*(1-u)+Vector((federn(f, wn+4, .006, 1.5, 3), 0, 0)); a = q-fuss; kn.location = q; st.location = fuss; st.rotation_quaternion = a.to_track_quat('Z', 'Y'); st.scale = (1, 1, (a.length-.006)/.060)
    jedes_bild(hebel); hebel(1)
    def fuchs(f): w = ein(f, zi+2, zi+8); return dict(welt=B(x0, y0, zf+.002*w*(1-ein(f, zi+10, zi+16))), dreh=(-16-3*w*math.cos(f*.4), 6*w*math.sin(f*.45), 3), ohr=.35*w*math.sin(f*.45), raus=0)
    Spiel(K, F, lambda f: (B(x0, y0, Z(f)), (0, .03*math.sin(f*.22)*(1-ein(f, zi-12, zi-4)))), zu, fuchs, extra)
    def cam(f): z = kurve([(1, .285), (zi-6, .20), (zi+4, .20), (N, .315)], f)[0]; return B(-.035, -.47, z+.36), B(-.012, .040, z-.052), B(0, 0, z)
    kamera_folgt(cam, N, 36, 5.)
import glob; FONT = sorted(glob.glob(kern.ROOT+'/assets/fonts/*.ttf'))[0]
def muenze1():                         # invented coin, 24 mm, only a 1; axis y
    g = mat('gold1', '#ffcf45', .3, 1.); s = mat('silber1', '#e8edf2', .3, 1.); L = [dreh([(.0085, -.0010), (.0112, -.0010), (.0112, -.00125), (.0120, -.0011), (.0120, .0011), (.0112, .00125), (.0112, .0010), (.0085, .0010)], g, 96, 'muenzrand', achse='y'), dreh([(0, -.0009), (.0086, -.0009), (.0086, .0009), (0, .0009)], s, 96, 'muenzkern', achse='y')]
    c = bpy.data.curves.new('eins', 'FONT'); c.body = '1'; c.font = bpy.data.fonts.load(FONT); c.size = .0145; c.extrude = .0004; c.bevel_depth = .00012; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.offset = .0004; o = bpy.data.objects.new('eins', c); bpy.context.scene.collection.objects.link(o); c.materials.append(g); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, -.0011, 0)
    for i in range(24): a = i*math.pi/12; L.append(kugel(.00055, (.0098*math.cos(a), -.0011, .0098*math.sin(a)), g, sub=1))
    return gruppe(L+[o], name='muenze')
def s11(t):                            # the coin rolls in, a tiny claw snaps it; then up to the big claw that starts all over again
    innenlicht(); automat(frei=S1FREI, flach=S1FLACH); mu, au, fa, N = t.wort('Münze'), t.wort('Automat'), t.wort('fallen'), t.N; K = Kralle(False, .5); F = Tier(haare=90000)
    from actors import eyes; h, Mo = lena_da(t, .78, .03, (('strahlt', 0),)); Mo.look(h, tuple(B(.1, 0, .45)), 0); gesichtslicht(eyes(h), .12); leicht(h)
    c0 = Vector(B(-.055, -.345, .235)); rosa = mat('rosa', '#ff7fb4', .32, lack=.5); rot = M('schnittmetall', farbe='#ff5a3c', metall=0.); xp = c0.x+.012   # cut plate with the slot: only the half behind the coin
    y0 = c0.y; T_ = .110; P = [box((.012, T_, .130), (xp, y0+.0010+T_/2, c0.z-.0145-.065), rosa, .003), box((.012, T_, .130), (xp, y0+.0010+T_/2, c0.z+.0145+.065), rosa, .003), box((.012, T_-.020, .034), (xp, y0+.021+T_/2-.010, c0.z), rosa, .001)]
    P += [box((.0126, .0006, .1285), (xp, y0+.0008, c0.z-.0145-.065), rot, 0), box((.0126, .0006, .1285), (xp, y0+.0008, c0.z+.0145+.065), rot, 0)]                                     # cut face
    P += [box((.0045, .036, .013), (xp+.0075, y0+.019, c0.z+q*.0205), 'messing', .0012) for q in (-1, 1)]+[box((.0045, .012, .040), (xp+.0075, y0+.031, c0.z), 'messing', .0012)]+[zyl(.0032, .003, (xp+.0105, y0+.031, c0.z+q*.0205), 'stahl', 'x') for q in (-1, 1)]
    P += [box((.109, .014, .003), (xp-.0305, y0+.007, c0.z-.0140), 'messing', .001), box((.090, .002, .009), (xp-.040, y0+.0135, c0.z-.0095), 'messing', .0006)]+[kugel(.006, (xp+.007, y0+.075, c0.z+q*.030), mat('ledslot', '#7fe3ff', leucht=2.2), sub=2) for q in (-1, 0, 1)]
    Pl = gruppe(P); m = muenze1(); k = Kralle(True, .25); k.g.scale = (.30,)*3; ziel = Vector((c0.x-.040, c0.y, c0.z)); import props_hand as ph; vor = set(bpy.data.objects)
    c = c0+Vector((.052+.0085, 0, 0)); ph.hand({1: (c.x+.0005, c.y-.0088, c.z+.001), 2: (c.x-.001, c.y+.0052, c.z)}, (c.x+.125, c.y+.045, c.z-.030), (-.97, -.10, .10), (.0, -.92, -.38), side='R', curl={3: (0, 62, 78, 40), 4: (0, 68, 80, 42), 5: (0, 70, 80, 42)}, who='frau', sleeve='#8a6a4c'); HD = gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None])
    rein = lambda f: float(kurve([(1, .043), (mu, .028), (mu+7, .006), (au-2, -.040)], f)[0]); sn = au
    s1K0 = s1_kamera(1, 45, 57, 73)
    def bild(f):
        x = rein(f); ab = Vector((0, 0, -.50*ein(f, sn+9, fa+9))); Pl.location = ab; m.location = ab+c0+Vector((x, 0, .0012*federn(f, sn+1, 1, 1.6, 4))); m.rotation_euler = (0, 2*math.pi*min(1., (x+.040)/(rein(mu)+.040)), 0); hx = x if f < mu else kurve([(mu, rein(mu)), (mu+16, .17)], f)[0]; HD.location = ab+Vector((hx-.052, 0, 0))
        kl = kurve([(1, .15), (sn-1, .10), (sn+2, 1.0), (N, 1.0)], f)[0]; k.g.location = ab+ziel+Vector((.0008*federn(f, sn+2, 1, 1.7, 5), 0, .0175-.004*ein(f, sn-4, sn+1)+.004*ein(f, sn+3, sn+9))); k.stelle(kl)
    jedes_bild(bild); bild(1); wert(kupfer(), 'strom', [(1, .03), (sn-1, .03), (sn+1, .9), (N, .6)])
    zg = lambda f: float(kurve([(1, .30), (fa+3, .30), (N+1, S1Z)], f)[0]); xg = lambda f: s1_zug(1)
    Spiel(K, F, lambda f: (B(xg(f), -.10, zg(f)), (0, .085*math.sin(.6+(f-N)*.21)*ein(f, fa+4, N))), lambda f: float(kurve([(1, .55), (fa-2, .55), (fa+3, .97), (N, .97)], f)[0]), lambda f: dict(ort=S1K, dreh=(4, 3*math.sin((f-N)*.17)*ein(f, fa+4, N), 6), bein=(-.20*math.sin((f-N)*.21-.5)*ein(f, fa+4, N), .03), ohr=.12*math.sin((f-N)*.42), druck=.05, raus=.12+.3*math.exp(-((f-fa-4)/3)**2)))
    a, b = np.array(c0)+np.array((.105, -.195, .040)), np.array(c0)+np.array((.006, 0, -.014)); A = [(1, (*a, *b)), (sn+5, (*(a+np.array((-.045, .005, 0))), *(b+np.array((-.012, 0, 0))))), (fa+2, (*B(-.09, -.55, .27), *B(-.08, -.05, .235))), (N+1, (*s1K0[0], *s1K0[1]))]; foc = [(1, tuple(c0)), (sn+5, tuple(c0)), (fa+2, tuple(B(-.12, -.13, .24))), (N, tuple(s1K0[2]))]
    kamera_folgt(lambda f: (lambda w: (Vector(w[:3]), Vector(w[3:]), Vector(kurve(foc, f))))(kurve(A, f)), N, 40, 4.)
