"""Ein Blitz schlägt in dein Auto ein.
# s1: 1 2 3 4 5 7 8 9 10 | s2: 3 4 5 9 10 | s3: 3 4 5 12 | s4: 3 4 5 7 8 10 | s5: 4 5 8 10 | s6: 1 2 3 4 5 8 9 10 | s7: 2 3 4 5 8 | s8: 3 4 5 6 7 8 10 | s9: 3 4 5 12 | s10: 1 2 3 4 5 8 9 | s11: 3 4 5 9 10 12
s4 to s7 are one single camera path over the frames of the whole film."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from welt import *
STREICH = np.array([-.06, .30, 0.])          # where the bolt meets the roof (z is taken from the roof)
FS = 9          # film frame of the strike ("Blitz")
_v = lambda F: .40 if F < 63 else .005 if F < 178 else .30 if F < 249 else .010 if F < 690 else .010*(1-w01((F-690)/28)) if F < 718 else 0.
_W = np.cumsum([_v(F) for F in range(-60, 1100)])
def weg(F): return np.interp(F, np.arange(-60, 1100), _W)
_tempo = lambda F: 1. if F < 63 else .07 if F < 178 else 1. if F < 249 else .16 if F < 622 else .16+.84*w01((F-622)/40)
_Z = np.cumsum([_tempo(F) for F in range(-60, 1100)]); UHR[:] = [lambda F: float(np.interp(F, np.arange(-60, 1100), _Z)), lambda F: _tempo(F)]
def helligkeit(F):
    """light of the lightning over the film: strike + one after-stroke, sheet lightning at the end; at most two pulses a second"""
    p = lambda f, h, ab: 0. if F < f-1 else h*(.55 if F < f else math.exp(-(F-f)/ab)); return p(FS, 1., 4.5)+p(FS+17, .38, 6.)
def fern(F): p = lambda f, h: h*max(0., math.exp(-((F-f)/3.2)**2)+.0)*(1 if F < f else 1)+(h*math.exp(-(F-f)/9.)*.6 if F > f else 0); return p(746, .9)+p(790, .5)+p(938, .45)+p(972, .8)
def nachtlicht(t, blitzt=None, mond=1.):
    himmel(); m = sonne('mond', (.55, .75, -.75), (.62, .75, 1.), .95*mond, .35); k = sonne('kante', (.25, -.9, -.45), (.60, .74, 1.), .85*mond, .3); b = sonne('blitzlicht', (.15, .45, -1), (.74, .80, 1.), 0, .12); fn = blitzt or helligkeit
    def lauf(F): h = fn(F); b.data.energy = 6.5*h; stelle('himmel', 1.+9*h); stelle('nebelhell', 1.+8*h); stelle('regen', .30+1.0*h); stelle('spritz', .5+.8*h)
    TAKT.append(lauf)
def dach_z(A, x, y): b = oberflaeche([A.panel['rumpf']]); q = b.ray_cast(Vector((x, y, 3)), Vector((0, 0, -1))); return q[0].z
def strassen_spritzer(t, x0, x1, y0, y1, n=140, w=weg, **k): return spritzer(t, lambda r, n_: np.stack([r.uniform(x0, x1, n_), r.uniform(y0, y1, n_), np.full(n_, BODEN+.002)], 1), n=n, weg=w, **k)
def dach_spritzer(A, t, n=60, y=(-.35, 1.2), x=(-.62, .62), **k):
    b = oberflaeche([A.panel['rumpf']])
    def orte(r, n_):
        O = []
        for a, c in zip(r.uniform(*x, n_), r.uniform(*y, n_)): q = b.ray_cast(Vector((a, c, 3)), Vector((0, 0, -1))); O.append(tuple(q[0]) if q[0] else (0, 0, 1.4))
        return np.array(O)
    return spritzer(t, orte, n=n, **k)
def raeder(A, w=weg, platt=None):
    def lauf(F):
        for (s, q), R in A.R.items(): R.stelle(-float(w(F))/RR*-1 % (2*PI), platt(F) if platt and s < 0 and q == 'v' else 1.)
    TAKT.append(lauf)
def lichthof(p, r, k, farbe='#ffe9c4'):
    o = kugel(r, p, leucht('hof'+str(k), farbe, k, 6.), sub=5); o.visible_shadow = False; o.visible_diffuse = False; return o
# ================================================================= shots
def s1(t):
    takt_an(t); nachtlicht(t); A = Auto(); land(t, weg); raeder(A); z = dach_z(A, *STREICH[:2]); S = np.array([*STREICH[:2], z])
    P = kam([(0, (-2.30, -8.6, .16), (-.12, .2, 1.30), 37), (FS, (-2.12, -7.7, .14), (-.10, .2, 1.42), 37), (63, (-1.72, -5.9, .12), (-.05, -.1, 1.12), 35)], ruck=lambda F: 0 if F < FS else .10*math.exp(-(F-FS)/5.)); O, H = blitz((-1.2, 3.5, 11.), S, 6, .030, 11)
    lp = bpy.data.lights.new('einschlag', 'POINT'); lp.color = (.70, .76, 1.); lp.shadow_soft_size = .25; lo = bpy.data.objects.new('einschlag', lp); bpy.context.scene.collection.objects.link(lo); lo.location = S+np.array([0, 0, .55])
    fu = [Faden([S+(0, 0, .0), S+(dx*.5, dy*.5, .02), S+(dx, dy, 0)], oberflaeche([A.panel['rumpf'], A.panel['tvR'], A.panel['thR'], A.panel['haube']]), i, .006, .04) for i, (dx, dy) in enumerate(((-.55, -.2), (-.4, .5), (.5, .3), (.35, -.4), (-.75, -.9), (.1, -.65)))]
    def lauf(F):
        h = helligkeit(F); an = FS-1 <= F < FS+33; q = max(.0, min(1, h*1.25+.10*(F-FS < 28)))
        for o in O: o.hide_render = not an
        stelle('blitz_kern', 34*q); stelle('blitz_hof', 2.6*q); stelle('blitz_schein', .26*q); lp.energy = 900*h
        for i, f in enumerate(fu): f.stelle(F, (F-FS)/6.*1.2 if an else -1, -.2 if F < FS+20 else (F-FS-20)/12., 1.)
        u = (F/19.) % 2; A.wischen(w01(u if u < 1 else 2-u))
    TAKT.append(lauf)
    for s in (-1, 1): lichthof((s*.52, -2.66, .205), .36, .24).parent = A.g
    regen(t, (-.8, -3.5, 2.2), (7, 13, 5.6), 2600, weg=weg, kam=P, dick=.0024); strassen_spritzer(t, -2, 3, -8, 0, 170); dach_spritzer(A, t, 40)
# ----------------------------------------------------------------- people
def _Mo():
    import motion as Mo; UE().gesichter(); Mo.GRIFF_NEU = True; return Mo
def becher():
    """paper cup with lid and sleeve, 11 cm; origin = grip point"""
    z = -.050; pa = mat('pappe', '#efece4', .55, relief=.06, korn=300); T = [dreh([(0, z+.004), (.0265, z+.004), (.0275, z), (.0285, z), (.0385, z+.096), (.0400, z+.0975), (.0385, z+.0985), (0, z+.0985)], pa, 64, 'becher')]; T.append(dreh([(.0300, z+.022), (.0310, z+.022), (.0362, z+.070), (.0352, z+.070)], mat('manschette', '#8a5a34', .8, relief=.5, korn=500, fleck=.2), 64, 'manschette')); T.append(dreh([(.0385, z+.095), (.0412, z+.0955), (.0418, z+.099), (.0395, z+.102), (.0375, z+.110), (.0355, z+.112), (.0335, z+.1085), (0, z+.1085)], mat('deckel', '#f4f4f1', .3, lack=.4), 64, 'deckel')); T.append(box((.012, .005, .0015), (0, -.027, z+.109), mat('trinkloch', '#1a1512', .6), .0006))
    for o in T[:3]: bpy.context.view_layer.update()
    o = mesh(T[0]); V = [mesh(q) for q in T[1:]]
    with bpy.context.temp_override(active_object=o, object=o, selected_objects=[o]+V, selected_editable_objects=[o]+V): bpy.ops.object.join()
    o['prop'] = 'becher'; o.name = 'kaffee'; return o
def arm(h, side, ziel, dir, palm, pole=(.5, .6, -1), **finger):
    """arm so that the centre of the palm is at the world point ziel; dir / palm / pole in world axes"""
    bpy.context.view_layer.update(); s = 1 if side == 'L' else -1; Mo = _Mo(); K = Mo._mo(h).k['arm']; sh = h.rig.matrix_world @ h.rig.pose.bones['upperarm01.'+side].head; q = (Vector(ziel)-sh)/K; import _poses as Q
    return dict(space='sh', at=(q.x*s, q.y, q.z), dir=(dir[0]*s, dir[1], dir[2]), palm=(palm[0]*s, palm[1], palm[2]), pole=pole, **(finger or Q._h((13, 16, 20, 25), (6, 8, 10), 8)))
BECHER = (-.225, -.330, .885)
def karim(t, becher_ort=BECHER, x=-SITZX, **k):
    """Karim on the passenger seat, cup in his left hand (towards the middle of the car), right hand in his lap"""
    from actors import eyes; h, Mo = UE().person('karim', t, x, 3); _Mo(); import _poses as Q; b = becher(); g = Q._h((40, 42, 44, 46), (14, 16, 18), 34, (.75, 1.05, .8))
    with Mo.batch(h): Mo.set_pose(h, 'sitzt', 0, arm_L=arm(h, 'L', becher_ort, (-.50, -.86, .06), (-.86, .50, .02), (.45, .7, -1), **g)); Mo.attach(h, b, 'L', 'becher', rot=(0, 0, 0))
    return h, Mo, b, eyes(h)
def leute_backen():
    """Karim and the driver as still figures for the pictures from outside (saved once)"""
    f = CA+'/leute.blend'
    if os.path.exists(f): return f
    class T0: N = 4; f0 = 0
    reset(); takt_an(T0); vor = set(bpy.data.objects); h, Mo, b, e = karim(T0); Mo.emotion(h, 'neutral', 0); UE().gurt_um(h, -1); U = UE(); from mathutils import Vector as V_; U.RAD = V_((SITZX, -.42, .775)); j, _ = U.person('jonas', T0, SITZX, 5); U.fahren(j, Mo, lambda F: 0, 4); Mo.emotion(j, 'neutral', 0)
    for o in bpy.data.objects: o.hide_viewport = False
    bpy.context.scene.frame_set(2); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); L = []
    for o in list(bpy.data.objects):
        if o.hide_render or o.type not in ('MESH', 'CURVE', 'CURVES'): continue
        ev = o.evaluated_get(dg); d = ev.data.copy() if o.type == 'CURVES' else bpy.data.meshes.new_from_object(ev, depsgraph=dg); q = bpy.data.objects.new('leute_'+o.name, d); q.matrix_world = o.matrix_world.copy(); L.append(q)
    bpy.data.libraries.write(f, set(L), fake_user=True); print('leute', len(L)); return f
def leute(A):
    """loads the still figures and seats them in the car"""
    f = CA+'/leute.blend'
    if not os.path.exists(f): import subprocess; subprocess.run([sys.executable, '-c', f"import sys; sys.argv=['k','bild','blitz-trifft-auto']; sys.path[:0]=['{kern.HIER}']; import kern; sys.path.insert(0,'{kern.HIER}/blitz-trifft-auto'); import film; film.leute_backen()"], cwd=kern.ROOT, check=True)
    with bpy.data.libraries.load(f) as (a, b): b.objects = [n for n in a.objects if n.startswith('leute_')]
    O = [o for o in b.objects if o]
    for o in O: bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    for o in O:
        if o.parent is None: M4 = o.matrix_world.copy(); o.parent = A.g; o.matrix_world = M4
    return O
def innenlicht(e, w=1., warm=.5):
    """calm light in the cabin: cold from the window, a little warm from the instruments"""
    e = np.array(e); a = flaechenlicht(e+(-.75, -.55, .25), e, .55, 7*w, (.55, .70, 1.), 'fensterlicht'); b = flaechenlicht(e+(.45, -.62, -.25), e, .35, 3.4*w*warm*2, (1, .80, .58), 'armaturenlicht'); return a, b
def s2(t):
    takt_an(t); so = t.f0+t.wort('Sonne'); nachtlicht(t, lambda F: .10); A = Auto(innen=False); land(t, weg); raeder(A); z = dach_z(A, *STREICH[:2]); S = np.array([*STREICH[:2], z]); f0, f1 = t.f0, t.f1; O, H = blitz(S+(.10, -.05, 1.9), S, 12, .0135, 5, 'nah', '#eaf0ff', '#6f7dff', (1., 5.5, 22.), .055)
    hell = lambda F: .80+.12*math.sin(F*.19)+.07*math.sin(F*.31)+1.0*w01((F-so+2)/9); lp = bpy.data.lights.new('kanal', 'AREA'); lp.shape = 'DISK'; lp.color = (.74, .80, 1.); lo = []
    for i, dz in enumerate((.14, .55, 1.05)): d = bpy.data.lights.new('kanal', 'POINT'); d.color = (.72, .79, 1.); d.shadow_soft_size = .05; o = bpy.data.objects.new('kanal', d); bpy.context.scene.collection.objects.link(o); q = H[np.argmin(abs(H[:, 2]-z-dz))]; o.location = q; lo.append(d); o.visible_camera = False
    P = kam([(f0, S+(-1.05, -1.15, .62), S+(.02, 0, .60), 40), ((f0+f1)/2, S+(-1.15, -.60, .50), S+(.02, 0, .45), 42), (f1, S+(-1.02, -.18, .36), S+(.02, .0, .30), 42)], hand=.7)
    strang = [Faden([S+(.10, -.05, 1.9), H[len(H)//2], S], None, i+3, .0045, .030, .03, 0.) for i in range(3)]; fus = [Faden([S, S+(dx*.5, dy*.5, .02), S+(dx, dy, 0)], oberflaeche([A.panel['rumpf']]), i, .0045, .03) for i, (dx, dy) in enumerate(((-.4, -.2), (-.3, .35), (.4, .25), (.3, -.35), (-.05, -.5)))]
    rng = np.random.default_rng(7); n = 190; X = np.stack([rng.uniform(-.75, .75, n), rng.uniform(-.8, .8, n), rng.uniform(.10, 1.6, n)], 1); X[:80, :2] *= .5; R = rng.uniform(.007, .016, n); ku = kugel(1., (0, 0, 0), wassermat('tropfen', .35), sub=3); D = []
    for i in range(n): o = ku if i == 0 else bpy.data.objects.new('tr', ku.data); D.append(o); i and bpy.context.scene.collection.objects.link(o); o.visible_shadow = False
    ab = np.hypot(X[:, 0], X[:, 1]); tv = f0+4+np.clip((ab-.06)/.42, 0, 9)*92+rng.uniform(-4, 14, n)          # near drops boil away first
    pu = []; dm = dampfmat('dampf', '#c3cfe0', .5, .45)
    for i in np.argsort(tv)[:90]:
        for k in range(2): o = bpy.data.objects.new('puff', ku.data.copy() if not pu else pu[0][0].data); o.data.materials[0] = dm; bpy.context.scene.collection.objects.link(o); o.visible_shadow = False; pu.append((o, i, rng.normal(0, 1, 3), rng.uniform(.7, 1.3)))
    def lauf(F):
        h = hell(F); stelle('nah_kern', 17*h); stelle('nah_hof', 1.5*h); stelle('nah_schein', .28*h)
        for d in lo: d.energy = 9*h
        stelle('faden', 11*h); stelle('faden_hof', .9*h); dz = -.0032*(F-f0)
        for f in strang: f.stelle(F, 1.3, -.3, .9)
        for f in fus: f.stelle(F, 1.2, -.2, .9)
        for i, o in enumerate(D): u = min(1, max(0, (F-tv[i])/13)); q = S+X[i]+(0, 0, dz); r = R[i]*(1-u)**.5; w = 1+.16*math.sin(F*.5+i)*(1 if u == 0 else 2.2); o.location = q; o.scale = (r*w, r*w, r/w**2) if u < 1 and q[2] > z+.012 else (0, 0, 0)
        for o, i, j, g in pu:
            u = (F-tv[i]-2)/46.
            if not 0 < u < 1: o.scale = (0, 0, 0); continue
            aus = np.array([X[i, 0], X[i, 1], 0])/max(.05, ab[i]); r = (.014+.13*u**.65)*g; o.location = S+X[i]+(0, 0, -.0032*(tv[i]-f0))+aus*.22*u**.7+j*.035*u**.5+np.array([0, 0, .16*u]); o.scale = (r, r*.85, r*1.1); o.color = (min(1, u/.1)*(1-u)**1.8, 0, 0, 1)
    TAKT.append(lauf); dach_spritzer(A, t, 36)
def s3(t):
    takt_an(t); nachtlicht(t, lambda F: .16*math.exp(-(F-t.f0)/16)); A = Auto(); land(t, weg); raeder(A); h, Mo, b, e = karim(t); jonas_da(A); f0, f1 = t.f0, t.f1; k = t.wort('Kaffee'); d = t.wort('drin'); bo = Vector(BECHER)
    with Mo.batch(h): Mo.emotion(h, 'geschockt', 0); Mo.emotion(h, 'besorgt', k-4, blend=7); Mo.look(h, (e[0]+.1, -6, 1.3), 0); Mo.look(h, (e[0]+.05, e[1]-.55, e[2]+.75), 10, head=.45, blend=6); Mo.look(h, bo+Vector((0, 0, .05)), k-6, head=.5, blend=7)
    UE().gurt_um(h, -1); innenlicht(e, 5.5, .28); P = kam([(f0, (-.62, -2.55, 1.40), (e[0]+.05, e[1], e[2]-.10), 36), (f0+26, (-.47, -1.40, 1.28), (e[0]+.03, e[1], e[2]-.12), 34), (f1, (-.27, -.93, 1.14), (e[0]+.035, e[1]-.05, e[2]-.165), 34)])
    def lauf(F):          # the camera goes through the windscreen
        u = (F/19.) % 2; A.wischen(w01(u if u < 1 else 2-u)); drin = bool(P(F)[1] > -1.22); A.glas['glas_vorn'].hide_render = drin
        for w_ in A.W: w_[2].hide_render = drin
    TAKT.append(lauf); regen(t, (-.5, -2.5, 1.8), (4, 6, 3.6), 900, weg=weg, kam=P)
    for o in bpy.data.objects:
        if o.type == 'LIGHT': o.visible_glossy = False          # no lamp may mirror in the windscreen
def jonas_da(A):
    """only the driver of the still figures"""
    for o in leute(A):
        bpy.context.view_layer.update(); x = np.mean([(o.matrix_world @ Vector(c)).x for c in o.bound_box])
        if x < -.02 or 'karim' in o.name: bpy.data.objects.remove(o)
# ----------------------------------------------------------------- one journey: s4 to s7
def reise(t):
    takt_an(t); nachtlicht(t, lambda F: .07); A = Auto(roentgen=True); land(t, weg); leute(A); raeder(A); z = dach_z(A, *STREICH[:2]); S = np.array([*STREICH[:2], z]); W = lambda s: round(s*30)
    P = kam([(249, (-4.5, -2.3, 1.20), (-.2, -.20, .82), 37), (325, (-3.9, -1.65, 1.48), (-.25, .0, .98), 37), (400, (-3.1, -1.25, 1.72), (-.35, .08, 1.10), 37), (W(16.2), (-2.35, -.45, 1.98), (-.42, .20, 1.27), 38), (W(16.95), (-2.45, -.15, 1.65), (-.72, .20, .98), 38), (W(17.6), (-2.55, -.75, .95), (-.88, -.50, .42), 37), (W(18.6), (-2.25, -2.15, .22), (-.88, -1.60, .06), 38), (W(19.9), (-1.95, -2.45, -.08), (-.95, -1.68, -.14), 38), (W(21.4), (-1.85, -2.40, -.06), (-.92, -1.68, -.06), 38), (W(22.3), (-1.95, -2.30, .55), (-.85, -1.35, .45), 37), (W(23.1), (-1.95, -1.55, 1.92), (-.45, .0, 1.33), 38), (718, (-1.65, -1.75, 2.10), (-.25, .10, 1.42), 38)], hand=.6)
    B = oberflaeche([A.panel[n] for n in ('rumpf', 'haube', 'tvR', 'thR', 'tvL', 'thL')]+[r.t for r in A.R.values()]+[r.dreh.children[0] for r in A.R.values()]); Y = RY[0]; boden = BODEN+.006; H = []
    dl, sl, tl = W(16.31), W(16.70), W(17.26); gl = w01
    # head of the current along each way (share of its length)
    haupt = lambda F: np.interp(F, [249, 262, 322, 346, 400, dl-2, dl+8, sl+4, tl, tl+14, W(18.4), W(19.05), W(19.6)], [.02, .10, .13, .20, .15, .15, .22, .40, .56, .70, .80, .92, 1.1])
    neben = lambda F: np.interp(F, [249, 262, 322, 346, 385, 430, dl, tl, W(18.3)], [.02, .12, .15, .24, .30, .42, .50, .78, 1.1])
    aus = lambda F: np.interp(F, [W(20.55), W(21.15)], [-.2, 1.2])
    def weg_B(dy, dx=0): return [S, S+(-.30, dy*.4, 0), (-.62, .28+dy*.5, 1.42), (-.80, .29+dy*.3, 1.08), (-.90, .27, .66), (-.93, -.05+dy, .45), (-.93, -.65+dy, .25), (-.92, -1.12, .0), (-.90, -1.36, .05), (-.90, Y+.25, -.02), (-.91, Y+.14, -.16), (-.905, Y+.03, -.29), (-.93, Y+.0, boden)]
    def weg_A(dy): return [S, S+(-.2, -.35, 0), (-.50, -.42, 1.38), (-.70, -.85, 1.05), (-.84, -1.20, .70), (-.90, Y+.10+dy, .55), (-.90, Y+dy, .40), (-.89, Y-.05, .30), (-.90, Y-.20, .12), (-.91, Y-.20, -.10), (-.90, Y-.08, -.28), (-.93, Y-.06, boden)]
    def weg_C(dy, s=-1): return [S, S+(s*.2, .5, 0), (s*.52, 1.15, 1.36), (s*.70, 1.45, 1.0), (s*.86, 1.50, .62), (s*.90, RY[1]+.12+dy, .45), (s*.89, RY[1], .31), (s*.90, RY[1]+.18, .1), (s*.905, RY[1]+.05, -.29), (s*.93, RY[1], boden)]
    unten = lambda q: q[2] < BODEN+.03
    for i, dy in enumerate((0, .10, -.09)): H.append((Faden(weg_B(dy), B, i, (.0062, .0045, .0040)[i], .026, frei=unten), haupt))
    for i, dy in enumerate((0, .10)): H.append((Faden(weg_A(dy), B, i+5, (.0056, .0040)[i], .022, frei=unten), haupt if i == 0 else neben))
    for i, (dy, s) in enumerate(((0, -1), (.08, -1), (0, 1))): H.append((Faden(weg_C(dy, s), B, i+9, .0045, .022, frei=unten), neben))
    H.append((Faden([(-q[0], q[1], q[2]) if j > 1 else q for j, q in enumerate(map(np.array, weg_A(0)))], B, 14, .0042, .022, frei=unten), neben)); H.append((Faden([S, S+(.1, -.5, 0), (.15, -.45, 1.4)], B, 15, .004, .03), neben))
    rng = np.random.default_rng(3); st = W(19.32)
    for i in range(11): a = 2*PI*i/11+rng.uniform(-.2, .2); l = rng.uniform(.35, .85); c = np.array((-.95, Y-.02, boden)); d = np.array((math.cos(a)*(1.2 if math.cos(a) < 0 else .5), math.sin(a), 0)); H.append((Faden([c, c+d*l*.5, c+d*l], None, 20+i, .0042, .035, .02, 0., name='strasse_f'), lambda F, i=i: (F-st-i*1.1)/11.))
    karten = [o for o in bpy.data.objects if o.name.split('.')[0] in ('tuerkarte', 'lehne', 'tuergriff', 'mulde', 'box', 'heber') and o.type == 'MESH' and np.mean([v.co.x for v in o.data.vertices])+o.location.x < -.7]; L = []
    for i in range(3): d = bpy.data.lights.new('stromlicht', 'POINT'); d.color = (.45, .55, 1.); d.specular_factor = .25; d.shadow_soft_size = .12; o = bpy.data.objects.new('stromlicht', d); bpy.context.scene.collection.objects.link(o); L.append((d, o))
    il = innenlicht((-.37, -.08, 1.20), 1.1); ka = flaechenlicht((-3.2, -2.6, 2.6), (-.6, -.5, .5), 2.2, 85, (.62, .74, 1.), 'kantenlicht')
    def lauf(F):
        rg = .09+.91*w01((F-W(12.55))/20); stelle('roentgen', rg); il[0].data.energy = 9+26*(1-rg); il[1].data.energy = 3+6*(1-rg); ka.data.energy = 85+70*w01((F-640)/20); [setattr(o, 'hide_render', rg < .7) for o in karten]; a = float(aus(F)); kr = 1-w01((F-W(20.6))/18)
        for f, kopf in H: f.stelle(F, float(kopf(F)), a if f.L > 1.2 else -.3, max(.02, kr) if F < W(21.3) else 0)
        for i, (d, o) in enumerate(L): f, kopf = H[(0, 3, 5)[i]]; o.location = f.ort(F, min(1, max(.03, float(kopf(F))*.93)))+np.array((-.12, -.02, .10)); d.energy = (9 if i == 0 else 5)*kr*(.9+.1*math.sin(F*.5+i))
        A.wischen(w01(.5+.5*math.sin(UHR[0](F)/6.)))
    TAKT.append(lauf); regen(t, (-1.6, -.6, 1.6), (6, 7.5, 4.2), 1700, weg=weg, kam=P, dick=.0019); strassen_spritzer(t, -2.0, -.6, -3.2, 1.6, 90); dach_spritzer(A, t, 110)
    dampf(lambda F: (-1.02, Y-.03, BODEN+.03), lambda F: .9*w01((F-st)/10)*(1-w01((F-W(20.8))/20)), 26, 40, .03, .17, .0052, .10, (-.0012, -.0010, 0), 4)
s4 = s5 = s6 = s7 = reise
def s8(t):
    from actors import eyes; takt_an(t); nachtlicht(t, lambda F: .05+fern(F)*.75); A = Auto(); CX = -3.05; land(t, weg, bucht=(-float(weg(t.f0))-7.5, -float(weg(t.f0))+6.5)); raeder(A); leute(A); C = Auto('#167f86', stoffdach=True, lampen=False); raeder(C); alle = [C.g]+[r.g for r in C.R.values()]
    for o in alle: o.location.x += CX
    for o in bpy.data.objects:
        if o.type == 'LIGHT': o.visible_glossy = False          # no lamp may mirror in Viktor's windscreen
    f0, f1 = t.f0, t.f1; h, Mo = UE().person('viktor', t, CX+SITZX, 7); e = eyes(h)
    with Mo.batch(h): Mo.emotion(h, 'besorgt', 0); Mo.emotion(h, 'aengstlich', t.wort('hilft'), blend=6); Mo.look(h, (e[0]-.05, e[1]-.5, e[2]+.5), 0, head=.55); Mo.look(h, (e[0]+.25, e[1]-.4, e[2]+.55), t.wort('Stoffdach')+4, head=.6, blend=6); Mo.look(h, (e[0]-.1, e[1]-2.5, e[2]+.35), t.wort('nicht')-2, head=.5, blend=6)
    flaechenlicht((e[0]-.25, -.75, 1.0), (e[0], e[1], e[2]), .4, 9.0, (.62, .76, 1.), 'gesicht'); flaechenlicht((CX-1.8, -3.4, 2.8), (CX, 0, 1.1), 1.8, 60, (.66, .77, 1.), 'dachlicht').visible_glossy = False; flaechenlicht((-1.4, -1.6, 3.2), (CX+.3, .2, 1.3), 1.2, 42, (.75, .84, 1.), 'stofflicht').visible_glossy = False
    P = kam([(f0, (-1.68, -1.95, 2.12), (-.35, .08, 1.42), 38), (f0+16, (-2.10, -2.95, 2.10), (-1.35, .0, 1.35), 36), (f0+38, (-1.75, -2.75, 1.72), (CX+.24, .02, 1.17), 38), (f1, (-2.45, -2.05, 1.27), (CX+.35, .0, 1.16), 45)], hand=.6); regen(t, (-2.2, -1.2, 1.9), (6, 6, 4), 1300, kam=P, auto=False, dick=.0018); dach_spritzer(A, t, 60)
    b = oberflaeche([C.dach]); dach = lambda r, n: np.array([(lambda q, a, c: tuple(np.array(q[0])+(CX, 0, .01)) if q[0] else (a+CX, c, 1.4))(b.ray_cast(Vector((a, c, 3)), Vector((0, 0, -1))), a, c) for a, c in zip(r.uniform(-.6, .6, n), r.uniform(-.4, 1.2, n))]); spritzer(t, dach, n=70)
def s9(t):
    takt_an(t); nachtlicht(t, lambda F: .04); A = Auto(); land(t, weg, bucht=(-float(weg(t.f0))-7.5, -float(weg(t.f0))+6.5)); raeder(A); h, Mo, b, e = karim(t); f0, f1 = t.f0, t.f1; zu, we = t.wort('zu'), t.wort('weg'); G = np.array((-.755, -.50, .575)); import _poses as Q
    fi = Q._h((22, 26, 30, 34), (8, 10, 12), 12, (.9, 1.1, .8)); a0 = arm(h, 'R', (-.655, -.40, .640), (-.42, -.88, -.20), (-.55, .10, -.83), (.35, .7, -1), **fi); a1 = arm(h, 'R', (-.672, -.435, .628), (-.46, -.87, -.17), (-.55, .10, -.83), (.35, .7, -1), **fi); pl = Mo._mo(h).pose[0]['over']['arm_L']
    with Mo.batch(h): Mo.set_pose(h, 'sitzt', 0, arm_L=pl, arm_R=a0); Mo.set_pose(h, 'sitzt', 6, blend=t.wort('Hände')-10, arm_L=pl, arm_R=a1); Mo.set_pose(h, 'sitzt', we-3, blend=13, arm_L=pl); Mo.emotion(h, 'besorgt', 0); Mo.look(h, (-.78, -.4, 1.2), 0); Mo.look(h, tuple(G), t.wort('Hände')-6, head=.5)
    UE().gurt_um(h, -1); innenlicht((-.62, -.30, .80), 2.8, .6); flaechenlicht((-.05, -.45, 1.22), (-.70, -.35, .6), .3, 9., (.85, .90, 1.), 'tuerlicht')
    P = kam([(f0, (-.10, -.60, 1.14), (-.80, -.33, .92), 25), (f0+zu, (-.11, -.60, 1.14), (-.80, -.34, .90), 25), (f1, (-.12, -.62, 1.14), (-.74, -.30, .72), 25)], hand=.5); regen(t, (-2.4, -.4, 1.3), (3, 3, 3), 900, kam=P, dick=.0016)
    TAKT.append(lambda F: A.fenster(.13*(1-w01((F-f0-14)/(zu+2-14)))))
def s10(t):
    takt_an(t); nachtlicht(t, lambda F: .05); A = Auto(); pl = t.f0+t.wort('platzt')+1; w = lambda F: weg(F); land(t, weg, bucht=(-float(weg(t.f0))-7.5, -float(weg(t.f0))+6.5)); leute(A); Y = RY[0]
    def sack(F): u = F-pl; return 0. if u < 0 else 1-math.exp(-u/3.6)*math.cos(u*.52)*1.
    raeder(A, platt=lambda F: 1-min(1.12, max(0, sack(F)))); TAKT.append(lambda F: A.lage(.082*sack(F))); flaechenlicht((-3.0, -3.6, 1.7), (-.9, -1.7, .0), 1.4, 120, (.70, .80, 1.), 'kantenlicht')
    P = kam([(t.f0, (-2.55, -2.95, -.02), (-.88, -1.62, .10), 37), (pl, (-2.30, -2.80, -.05), (-.88, -1.62, .08), 37), (t.f1, (-2.05, -2.65, -.07), (-.88, -1.62, .06), 37)], ruck=lambda F: 0 if F < pl else .035*math.exp(-(F-pl)/4.)); regen(t, (-1.6, -2.2, 1.), (3.6, 4, 2.8), 1100, kam=P, dick=.0015); strassen_spritzer(t, -2.6, -.6, -3.4, -.2, 110)
    rng = np.random.default_rng(5); sm = gummi(); O = []          # shreds and spray: real fall, one hop, then they lie on the road
    for i in range(70):
        sp = i > 20; g = rng.uniform(.010, .034) if not sp else rng.uniform(.003, .008); o = kugel(g, (0, 0, 0), wassermat('tropfen', .5) if sp else sm, (1, .7, .14) if not sp else (1, 1, 1), 1, 'fetzen'); sp or o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons)); a = rng.uniform(-1.1, 1.1); v = np.array((-math.cos(a)*rng.uniform(.3, 1.5), math.sin(a)*rng.uniform(.8, 2.6), rng.uniform(.6, 2.6 if not sp else 2.1))); O.append((o, np.array((-.93, Y+rng.uniform(-.13, .13), BODEN+rng.uniform(.02, .12))), v, g, rng.uniform(-9, 9, 3), sp))
    def lauf(F):
        s = (F-pl)/30.
        for o, p, v, g, dr, sp in O:
            if s < 0: o.scale = (0, 0, 0); continue
            zb = BODEN+g*.3; td = (v[2]+math.sqrt(v[2]**2+19.6*(p[2]-zb)))/9.8; e = min(s, td); q = p+v*e; q[2] = p[2]+v[2]*e-4.9*e*e; r = max(0, s-td)
            if sp and r > 0: o.scale = (0, 0, 0); continue
            v2 = .25*(9.8*td-v[2]); t2 = 2*v2/9.8; e2 = min(r, t2); q[:2] += v[:2]*.35*e2; q[2] = q[2] if r <= 0 else zb+v2*e2-4.9*e2*e2; o.location = q; o.rotation_euler = dr*(e+.4*e2); o.scale = (1, .7, .14) if not sp else (1, 1, 1)
    TAKT.append(lauf); dampf((-1.0, Y, BODEN+.07), lambda F: 1. if pl <= F < pl+5 else 0, 40, 30, .05, .34, .006, .10, (-.012, -.004, 0), 6, dampfmat('staub', '#c4ccd6', .85), pl, pl+5)
def s11(t):
    takt_an(t); nachtlicht(t, lambda F: .04+fern(F)*.9); A = Auto(spalt=0.); L = land(t, weg, bucht=(-float(weg(t.f0))-7.5, -float(weg(t.f0))+6.5)); raeder(A); f0, f1 = t.f0, t.f1; wa, ka = t.wort('warm'), t.wort('Kaffee'); hoch = (-.250, -.345, .965); h, Mo, b, e = karim(t, (-.235, -.335, .93)); import _poses as Q; pl = dict(Mo._mo(h).pose[0]['over']['arm_L']); sch = {u: [(0, 0), (wa-7, 0), (wa-1, w_), (t.N, w_)] for u, w_ in (('eyebrows-left-up', 1.25), ('eyebrows-left-extern-up', .9), ('eyebrows-right-down', .15))}; h.extra = sch; K = (-.02, -.66, 1.20)
    p2 = dict(pl, at=(pl['at'][0], pl['at'][1]+.005, pl['at'][2]+.045))
    with Mo.batch(h): Mo.set_pose(h, 'sitzt', ka-6, blend=14, arm_L=p2); Mo.emotion(h, 'erleichtert', 0); Mo.emotion(h, 'schmunzelt', wa-10, blend=8); Mo.look(h, (-.235, -.335, 1.0), 0, head=.45); Mo.look(h, K, t.wort('Noch')-6, head=.75, blend=7)
    UE().gurt_um(h, -1); innenlicht(e, 3.2, .45); roll = 2.7; L.rotation_euler = (0, math.radians(roll), 0)
    P = kam([(f0, (.02, -.80, 1.17), (e[0]+.030, e[1]-.03, e[2]-.185), 31), (f1, (-.05, -.73, 1.19), (e[0]+.028, e[1]-.03, e[2]-.165), 32.5)], hand=.5); rollen(lambda F: roll); regen(t, (-2.6, .2, 1.3), (3.2, 4, 3), 900, kam=P, dick=.0016)
    def deckel(F): bpy.context.view_layer.update(); return tuple(b.matrix_world @ Vector((0, -.02, .062)))
    ort = {}
    for f in range(1, t.N+1, 6): bpy.context.scene.frame_set(f); ort[f0+f] = deckel(f)
    wo = bahn(sorted(ort.items())); dampf(lambda F: wo(F), lambda F: .75, 16, 38, .006, .030, .0030, .004, (.0002, 0, 0), 3, dampfmat('kaffeedampf', '#e9eef6', .30))
