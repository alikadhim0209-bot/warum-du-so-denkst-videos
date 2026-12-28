"""Jonas zieht (Körper über Zielpunkte geführt, beide Hände fest um die Stange), Ruth mit Becher und Gurt."""
from kabine import *
import motion as Mo, griffe as G, _poses as Q
Mo.GRIFF_NEU = True
JX = -.37                                                              # Standort; Blick nach +x. Rigraum: vorn = -y, also Welt x = JX - y
def _haken():
    if hasattr(Mo, '_t0rso'): return
    Mo._t0rso = Mo._torso; so = Mo._solve; akt = {}
    def solve(h, f, *a, **k): akt['f'] = f; return so(h, f, *a, **k)
    def torso(P, pr):
        fn = getattr(P.h, 'koerper', None); q = fn(akt['f']) if fn else {}; w = q.get('w', 1.) if fn else 0
        if w > 0:
            hip = pr['hip']; pr['hip'] = (hip[0]*(1-w)+q['neig']*w, hip[1]*(1-w)+q.get('roll', 0)*w, hip[2]*(1-w)); r0 = pr['root']; P.root_loc = V(0, 0, 0); P.D['root'] = Mo._eul(pr['hip']); j = (P.pos('upperleg01.L')+P.pos('upperleg01.R'))/2; pr['root'] = r0*(1-w)+(V(*q['huefte'])-j)*w
            c = pr['chest']; pr['chest'] = (c[0]+q.get('ruecken', 0)*w, c[1], c[2]); n = pr['neck']; pr['neck'] = (n[0]+q.get('nacken', 0)*w, n[1], n[2]+q.get('dreh', 0)*w)
            for s in 'LR':
                T, r, p = pr['feet'][s]; x, y, yaw = q['fuss_'+s]; pr['feet'][s] = (T.lerp(V(x, y, T.z), w), r.slerp(Mo._axis('Z', yaw).to_quaternion(), w), p.lerp(V(x*.6, -1, .15), w)); c = pr['clav_'+s]; pr['clav_'+s] = (c[0], c[1], c[2]+q.get('schulter', 0)*(1 if s == 'L' else -1)*w)
        return Mo._t0rso(P, pr)
    Mo._solve, Mo._torso = solve, torso
def stangengriff(h, side, r=GR, vor=.004, druck=.0015, neig=14, tast=False):
    """Faustgriff von oben um eine Stange laengs x (Rigraum): (Lage der Stange in der Hand, Winkel). Handteller liegt auf, dann schliesst jeder Finger, bis alle drei Glieder anliegen"""
    from scipy.optimize import least_squares
    g = G.Halt(h, side); a = math.radians(neig); D = G.ph._frame(np.array((0, -math.cos(a), math.sin(a))), np.array((0, -math.sin(a), -math.cos(a)))) @ G.ph._frame(g.f, g.p).T; O = np.eye(4); O[:3, :3] = D.T; J = g.G.J; ab = lambda X: np.hypot(*((X-O[:3, 3]) @ O[:3, :3])[:, 1:].T)-r
    kn = (J[2][0]+J[5][0]+J[3][0]+J[4][0])/4; te = g.G.teller; lo, hi = 0., .08
    for _ in range(30):                          # Stange an den Handteller schieben
        m = (lo+hi)/2; O[:3, 3] = kn+g.f*vor*g.k+g.p*(r+m)*g.k
        if ab(te).min() < -druck: lo = m
        else: hi = m
    A = {}; R = {1: (25, 25, 30, 38), 2: (62, 72, 40), 3: (64, 74, 42), 4: (64, 74, 42), 5: (62, 70, 40)}
    for k in range(1, 6):
        seg = g.G.F[k]['seg']; ru = np.array(R[k], float)
        def res(x):
            X = g.haut(k, x[:3], x[3] if k == 1 else 0.)[0]; d = ab(X); e = [np.clip(-d-druck, 0, .03)*300]
            for j in ((1, 2) if k > 1 else (2,)): q = np.sort(d[seg == j])[:6].mean(); e.append([(q+druck*.5)*(900 if j == 2 else 450)])
            e.append((x-ru)/25*.35); return np.concatenate([np.ravel(q) for q in e])
        l, u = ([-25, -5, -5, -20], [60, 60, 75, 62]) if k == 1 else ([0, 0, 0], [92, 108, 75]); w = min((least_squares(res, np.clip(ru*q, np.array(l)+1, np.array(u)-1), bounds=(l, u), diff_step=1e-2, x_scale=15., max_nfev=60) for q in (1., .6)), key=lambda z: z.cost); x = w.x; X = g.haut(k, x[:3], x[3] if k == 1 else 0.)[0]; d = ab(X)
        A[k] = tuple(x) if k == 1 else (*x, 0.); R[k] = R[k]; print('griff', side, k, 'Winkel', x.round(), 'Abstand mm je Glied', [round(float(d[seg == j].min())*1000, 1) for j in range(3)])
    print('Handteller mm', round(float(ab(te).min())*1000, 1), 'Tiefe', round(m*1000)); return O, A
def zug(f, stoss=()):
    """wie stark er zieht: 0..1 mit Rucken"""
    T = f/FPS; w = .80+.05*math.sin(T*2.1)+.035*math.sin(T*5.3+1)
    for q in stoss: d = (f-q)/FPS; w += .30*(math.exp(-d*3.2) if d > 0 else math.exp(-(d/.10)**2))
    return w
def haltung(w, rutsch=0., dreh=0., nacken=0.):
    """Koerper bei Zugstärke w: weit zurückgelehnt, Knie gebeugt, Füße fest"""
    w = min(w, 1.02)
    return dict(neig=-11-17*w, huefte=(0, .085+.105*w, .845-.055*w), ruecken=4, nacken=6+8*w+nacken, dreh=dreh, fuss_L=(.13, .010-rutsch, 12), fuss_R=(-.15, .16-rutsch, -16), schulter=-6*w)
def jonas(t, koerper, seed=2, amount=.5, haende=True, los=None, ab=.072, daumen=None):
    """los = Bild, ab dem er die Stange loslässt (Pose übernimmt). ab = halber Abstand der Hände, daumen = Winkel von Daumen (4) und kleinem Finger (3) oder Funktion des Bildes"""
    _haken(); h = mensch('jonas', 'drinnen', loc=(JX, 0), dreh=90); h.koerper = koerper; bpy.context.view_layer.update(); Mo.idle(h, 0, t.N+2, seed=seed, amount=amount)
    if haende:
        for s, y in (('L', ab), ('R', -ab)):
            O, A = stangengriff(h, s); R = h.rig.matrix_world.to_3x3().to_4x4(); S = h.rig.matrix_world.inverted() @ Matrix.Translation((GX, y, GZ)) @ R; H = S @ Matrix(O.tolist()).inverted(); x = G.finger(A); pole = V((1 if s == 'L' else -1)*.75, .35, -.8)
            def fn(f, goal, fi, P, H=H, x0=x, s=s, pole=pole):
                x = x0; z = G.ziel(h, s, H, pole); A_, B_, C_ = (P.head(n+'.'+s) for n in ('upperarm01', 'lowerarm01', 'wrist')); h.reich = max(getattr(h, 'reich', 0), (z[0]-P.pos('upperarm01.'+s)).length/((B_-A_).length+(C_-B_).length))
                if daumen: x = x.copy(); q = daumen(f) if callable(daumen) else daumen; x[8:12] = q[:4]; x[21:24] = q[4:]
                if los is None or f <= los: return z, x
                w = G.weich(f, los, los+9); y_ = np.zeros(24); y_[:len(fi)] = fi; return G.misch(z, goal, w), x*(1-w)+y_*w
            G.fuehre(h, s, fn)
    return h
def becher():
    z = -.050; pa = mat('pappe', '#efece4', .55, relief=.06, korn=300); T = [dreh([(0, z+.004), (.0265, z+.004), (.0275, z), (.0285, z), (.0385, z+.096), (.0400, z+.0975), (.0385, z+.0985), (.0370, z+.0965), (.0355, z+.080), (0, z+.080)], pa, 64, 'becher'), dreh([(.0300, z+.022), (.0310, z+.022), (.0362, z+.070), (.0352, z+.070)], mat('manschette', '#1d7f86', .7, relief=.4, korn=400), 64, 'manschette')]
    o = verbinden(T, 'becher'); o['prop'] = 'becher'; return o
RX, RY = SX[2], SY[0]+.02
def ruth(t, seed=5):
    from actors import eyes; h = mensch('ruth', 'drinnen', 'sitzt', loc=(RX, RY), dreh=180); Mo.idle(h, 0, t.N+2, seed=seed, amount=.7); b = becher(); Mo.attach(h, b, 'R', 'becher'); gurt(h); return h, eyes(h), b
def gurt(h):
    """Beckengurt: Band folgt der Kleidung per Strahl von vorn und oben"""
    bpy.context.view_layer.update(); d = bpy.context.evaluated_depsgraph_get(); P = []; c = V(RX, RY-.02, .56)
    for u in np.linspace(-1, 1, 25):
        a = u*math.pi*.5; o = c+V(math.sin(a), math.cos(a)*.9, .75*math.cos(a)).normalized()*.5; ok, p, n, *_ = bpy.context.scene.ray_cast(d, o, (c-o).normalized())
        if ok and (p-c).length < .32: P.append(np.array(p+n*.006))
    if len(P) < 6: print('gurt: zu wenig Punkte'); return
    P = np.array(P); P[1:-1] = (P[:-2]+P[1:-1]*2+P[2:])/4+np.array((0, .004, .006)); v = []; f = []
    for p in P: v += [p+np.array((0, -.62*w+.78*e, .78*w+.62*e)) for w, e in ((-.022, 0), (.022, 0), (.022, .003), (-.022, .003))]
    for i in range(len(P)-1): f += [(i*4+a, i*4+(a+1) % 4, i*4+4+(a+1) % 4, i*4+4+a) for a in range(4)]
    K._mesh('gurt', v, f, mat('gurtband', '#3b4b5c', .8, relief=.6, korn=500)); o = box((.062, .05, .014), P[len(P)//2]+np.array((0, .006, .005)), chrom(), .004, 'schnalle'); o.rotation_euler.x = -.9
