"""Figuren fuer "Hol mich ab": Jule, Papa (Karoschlafanzug + Lederjacke), die Kopie (Art abholer) stehend ueber 3 m und als Fahrer.
Aufruf: MH_DATA=<ordner> python3 bau/holmichab.py [jule papa kopie fahrer]  ->  web/modelle/hm-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import figur, koepfe
from scipy.spatial import cKDTree
from stoffe_holmichab import *
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/hm-'); D = np.radians
ASPH, ASPH2 = '#4a4b4c', '#2b2c2e'
def reg(n, g, s, f, **w): koepfe.KOEPFE[n] = koepfe.k(g, s, f, **w)
reg('hm.jule', dict(kopf=[('rund', .55), ('breit', .22)], kiefer=[('weich', .5), ('breit', .25)], augen=[('gross', .55), ('haengend', .16)], nase=[('stups', .62)], mund=[('voll', .42)], ohr=[('klein', .5)], wange=[('pausbacken', .40)], koerper=[]),
    dict(jung=1, form='normal', brauen=0, braue='#8a4422', lidform='rund', nase='fluegel', wimpern=3, falten=0, ecken=0, kinn=0, unter=.008, ringe=0, stirn=0), dict(haut='#efc9b0', lippe='#c0716a', wange='#e59a86', ringstark=.85, ring='#7d5870', nagel='#2b3a35', nagelrand='#2b3a35'), augen=dict(rp=.15, ri=.45, iris='#5f8f5c', rand='#26402a'))
_papa = dict(kopf=[('hager', .85), ('lang', .55)], stirn=[('hoch', .35)], kiefer=[('lang', .45), ('kantig', .25)], augen=[('mittel', .9), ('tief', .45), ('haengend', .30)], nase=[('lang', .55), ('schmal', .25), ('haken', .22)], mund=[('duenn', .45), ('breit', .25)], ohr=[('gross', .55), ('lang', .45)], wange=[('hohl', .75)], koerper=[('schmal', .55)])
SP = dict(form='normal', brauen=0, braue='#77736e', lidform='haengend', nase='fluegel', falten=0, ecken=0, kinn=0, unter=.010, ringe=0, stirn=0)
FP = dict(haut='#dcb194', lippe='#a86c60', wange='#c98d74', ringstark=.30, ring='#80606a'); AP = dict(rp=.14, ri=.42, iris='#6d8fa6', rand='#2c3c48')
reg('hm.papa', _papa, SP, FP, augen=AP)
MASKE = dict(haut='#d3a78c', lippe='#a5645a', wange='#c98a74', ringstark=.55, ring='#5d4a4a', nagel='#14161a', nagelrand='#0c0d10')
reg('hm.fahrer', _papa, SP, MASKE, augen=dict(rp=.09, ri=.38, iris='#86a0ad', rand='#33434c', weiss='#e8e1d2'))
reg('hm.kopie', {**_papa, 'kopf': [('hager', 1.35), ('lang', 1.0), ('schmal', .8)], 'wange': [('hohl', 1.4)], 'mund': [('breit', 1.0), ('duenn', .4)]}, SP, MASKE, augen=dict(rp=.07, ri=.30, iris='#cdd4cf', rand='#50584f', weiss='#d9d2bd'), mund=dict(zahn='#d3c9a6', gross=1.25))
MP = dict(gender=1, age=.74, muscle=.42, weight=.24, height=.62); MJ = dict(gender=0, age=.45, muscle=.30, weight=.55, height=.50)

def achse(f):
    ha, el = f.g('LeftHand'), f.g('LeftForeArm'); ax = ha - el; L = np.linalg.norm(ax); ax /= L; q = lambda P: np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - el
    return (lambda P: q(P) @ ax), (lambda P: np.linalg.norm(np.cross(q(P), ax), axis=1)), L
def mitte_w(f, y): hy, ny = f.g('Hips')[1], f.g('Neck')[1]; w = np.clip((y - hy)/(ny - hy), 0, 1)[:, None]; return np.where(w < .33, f.nur('Hips')*(1 - w*3) + f.nur('Spine')*w*3, np.where(w < .66, f.nur('Spine')*(2 - w*3) + f.nur('Spine1')*(w*3 - 1), f.nur('Spine1')*(3 - 3*w) + f.nur('Spine2')*(3*w - 2)))
RUMPF = ('Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', 'UpLeg', 'Hand')
def hose(f, farbe, mu=None, weit=.16):
    hy = f.g('Hips')[1]; b = f.V[:, 1].min()
    return stoffz(f, lambda V: mn(ab_(f, 'Hips', 'UpLeg', 'Leg', 'Foot', 'Spine', ab=.4), hy + .75 - V[:, 1], V[:, 1] - b - .82), lambda P: .12 + weit*np.clip((hy - .4 - P[:, 1])/3, 0, 1), farbe, n=2, gl=8, dick=.08, mu=mu, polster=lambda P, N: .030*np.sin(P[:, 1]*3.4 + 2*np.sin(P[:, 0]*2 + P[:, 2]*2)) + .035*np.sin(P[:, 1]*9)*np.exp(-((P[:, 1] - b - 5.0)/.45)**2) + .03*np.sin(P[:, 1]*8 + 3*P[:, 2])*np.exp(-((P[:, 1] - b - 1.2)/.6)**2))
def hoseteil(f):
    """oberes Stueck der Hose als eigenes Teil: unter der langen Jacke bleibt es weg, sonst schaut es im Sitzen durch den Schoss"""
    import copy
    t = f.teile['kleidung'][-1]; hy = f.g('Hips')[1]; o = copy.copy(t); hoch = t.V[t.T][:, :, 1].min(1) > hy - 1.52; o.T = t.T[hoch]; t.T = t.T[~hoch]; f.teile['hoseoben'] = [o]
def blatt(f, umr, s_, farbe, teile, rand=None, heb=.035, n=24, m=7):
    A, B_ = [kurve(np.array(z, float), n) for z in umr]; V = np.array([aussen(f, s_*(A[i]*(1 - k/m) + B_[i]*k/m)[0], (A[i]*(1 - k/m) + B_[i]*k/m)[1], 1, heb + .02*np.sin(np.pi*k/m), teile) for i in range(n) for k in range(m + 1)]).reshape(n, m + 1, 3); T = []
    for _ in range(8): Z = V.copy(); V[1:-1] = .5*Z[1:-1] + .25*(Z[2:] + Z[:-2]); Z = V.copy(); V[:, 1:-1] = .5*Z[:, 1:-1] + .25*(Z[:, 2:] + Z[:, :-2])
    for i in range(n - 1):
        for k in range(m): a, b = i*(m+1) + k, (i+1)*(m+1) + k; T += [(a, a+1, b), (a+1, b+1, b)] if s_ < 0 else [(a, b, a+1), (a+1, b, b+1)]
    return V.reshape(-1, 3), np.array(T), np.array([hexc(rand or farbe)*(.8 if rand is None else 1) if k >= m - 1 or i in (0, n - 1) else hexc(farbe) for i in range(n) for k in range(m + 1)])
def knopf(p, r, fa): return tuple(np.array(q_) if i else q_ + p for i, q_ in enumerate(dreh([(0, .010), (r*.55, .010), (r*.62, .022), (r*.95, .020), (r, 0), (r, -.03)], 18, farbe=fa, rot=rotx(90))))
def zaehne_zip(f, q, y0, y1, x=0, farbe='#a8a49a', an='verschluss'):
    L = []; Z = [aussen(f, x, y_, 1, .006, [q]) for y_ in np.arange(y0, y1, .075)]
    for i, z in enumerate(Z): L.append(quader(.046, .036, .03, z + [(.016 if i % 2 else -.016), 0, 0], farbe))
    L += [quader(.09, .12, .05, Z[-1] + [0, .02, .02], '#8b877c'), quader(.036, .17, .02, Z[-1] + [0, -.12, .045], '#c9c4b6')]; V, T, C = viele(L); f.dazu(an, Teil(V, T, C, mitte_w(f, V[:, 1]), kante=.3))

# ------------------------------------------------------------ Jule
KUPFER = ('#b4552a', '#c66534', '#9c4522', '#d27a45')
def zopfhaar(f):
    """kupferrotes Haar, Mittelscheitel, zwei kurze geflochtene Zoepfe vor den Schultern, feine Stirnhaare"""
    K = kform(f); S = K.skal; rng = np.random.default_rng(15); L = []; ri = lambda a, e: K.richt(D(a), D(e)); W = []; nk = f.nur('Head')
    def dazu(t, w=None): L.append(t); W.append(np.tile(nk, (len(t[0]), 1)) if w is None else w)
    ans = lambda a: np.interp(abs((a + 180) % 360 - 180), [0, 22, 38, 50, 60, 70, 80, 90, 100, 112, 126, 150, 180], [38, 36, 31, 20, 6, -5, -12, -12, -5, -18, -32, -38, -40])
    na, ne = 100, 16; G = []; T = []
    for i in range(na):
        a = 360*i/na; e0 = ans(a); d = abs((a + 180) % 360 - 180)
        for j in range(ne + 1): e = e0 + (90 - e0)*j/ne; G.append(K.p(D(a), D(e), .055*min(1, j/3 + .10)*np.interp(abs(np.sin(D(a))*np.cos(D(e))), [0, .03, .16], [.12, .16, 1])))   # am Scheitel liegt die Kappe an der Haut
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    dazu((np.array(G), np.array(T), np.tile(hexc(KUPFER[2])*.80, (len(G), 1))))
    for sg in (1, -1):
        ziel = ri(sg*112, -33)
        for r in range(4):
            for i in range(116):   # vom Scheitel und vom Haaransatz hinab zum Zopf hinter dem Ohr
                u0 = (i + .25*r)/116
                if u0 < .65: q = u0/.65; a, e = (sg*3.0, 38 + 176*q) ; e = e if e <= 90 else 180 - e; a = a if 38 + 176*q <= 90 else sg*177
                else: q = (u0 - .65)/.35; a = sg*(3 + 80*q); e = ans(a) + 1.2*r
                if u0 < .65 and 38 + 176*q > 90: pass
                p = ri(a, e)
                if u0 < .65: p = ri(0 if a in (3.0, -3.0) else 180, e) + np.array([sg*np.sin(D(np.interp(q, [0, .15, .4, 1], [.02, .30, .55, .7]))), 0, 0]); p /= np.linalg.norm(p)   # Scheitel: schmale Linie, vorn spitz, Haar liegt beidseits an
                w = np.arccos(np.clip(p @ ziel, -1, 1))
                if w < .2: continue
                m = 20; P = []; N = []
                for u in np.linspace(0, .985, m):
                    v = (np.sin((1-u)*w)*p + np.sin(u*w)*ziel)/np.sin(w); v /= np.linalg.norm(v); aa, ee = np.arctan2(v[0], v[2]), np.arcsin(v[1]); da = abs(np.degrees(aa)); P.append(K.p(aa, ee, (.035 + .016*r)*np.interp(u, [0, .04, .10, .17], [.30, .50, .80, 1]) + .030*np.sin(np.pi*min(1, u*1.1))**(.6 if u0 >= .65 else .95) + .10*np.exp(-((da - 82)/16)**2 - ((np.degrees(ee) + 8)/20)**2) + rng.normal(0, .003))); N.append(v)
                P, N = np.array(P), np.array(N); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); qv = np.cross(tg, N); qv /= np.linalg.norm(qv, axis=1, keepdims=True); u = np.linspace(0, 1, m); b = S*rng.uniform(.030, .050)*np.interp(u, [0, .08, .3, .7, 1], [.25, .7, 1.1, .95, .6]); h = S*.022
                V = np.vstack([P - qv*b[:, None] - N*h*.6, P - qv*b[:, None]*.5 + N*h*.6, P + N*h, P + qv*b[:, None]*.5 + N*h*.6, P + qv*b[:, None] - N*h*.6]); t = [z for k in range(4) for j in range(m-1) for z in ((k*m+j, (k+1)*m+j, k*m+j+1), (k*m+j+1, (k+1)*m+j, (k+1)*m+j+1))]
                dazu((V, np.array(t), np.clip(np.tile((hexc(KUPFER[int(rng.integers(4))])*.38 + hexc('#b9592d')*.62)*rng.uniform(.93, 1.06), (5*m, 1))*np.tile(np.interp(u, [0, .10, .35, .85, 1], [.74, .90, 1.04, .97, .82]), 5)[:, None], 0, 1)))
        # Zopf: drei Straenge, dick, endet mit Haargummi und Pinsel vor der Schulter
        p0 = K.p(D(sg*112), D(-33), .10); sh = f.g('LeftArm')*[sg, 1, 1]; e_ = np.array([sg*.80, f.g('Neck')[1] - .52, f.g('Neck')[2] + 1.02]); mi = kurve(np.array([p0, p0 + [sg*.10, -.34, .12], [sg*.84, f.g('Neck')[1] + .30, f.g('Neck')[2] + .62], e_]), 46); n = len(mi); tg = np.gradient(mi, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); aus = np.array([sg*.75, 0, .66]); q1 = np.cross(tg, aus); q1 /= np.linalg.norm(q1, axis=1, keepdims=True); q2 = np.cross(q1, tg); u = np.linspace(0, 1, n); R = .115*S*np.interp(u, [0, .15, .8, 1], [.75, 1.08, .95, .62]); ph = u*2*np.pi*3.1
        kw = lambda y: np.clip((p0[1] - y)/(p0[1] - e_[1]), 0, 1)[:, None]; we = lambda V: nk*(1 - .93*kw(V[:, 1])**.75) + f.nur('Spine2')*.93*kw(V[:, 1])**.75
        for k in range(3):
            a = ph + k*2*np.pi/3; P = mi + q1*(np.sin(a)*R*.95)[:, None] + q2*(np.sin(2*a)*R*.46)[:, None]
            for z in range(5): off = q1*(np.cos(z*1.257)*R*.38)[:, None] + q2*(np.sin(z*1.257)*R*.38)[:, None]; v, t, c = rohr(P + off, R*.42, KUPFER[(k + z) % 4], 6); dazu((v, t, c), we(v))
        g = rohr(np.array([mi[-3], mi[-1]]), .098*S, '#2e5a63', 12); dazu(g, we(g[0]))
        for i in range(26): d = tg[-1] + rng.normal(0, .22, 3); d /= np.linalg.norm(d); x = np.linspace(0, 1, 5); P = mi[-1] + rng.normal(0, .028, 3) + np.outer(x*.36*rng.uniform(.75, 1.1), d) + np.outer(x**2*.05, [0, -1, 0]); v, t, c = rohr(P, np.array([.03, .036, .030, .018, .003]), KUPFER[i % 4], 5); dazu((v, t, c), we(v))
    for sg in (1, -1):   # Haaransatz: feine kurze Haare wachsen aus der Haut und legen sich in die Straehnen, so gibt es keine harte Kante
        ziel = ri(sg*112, -33)
        for i in range(230):
            a = sg*(1.5 + 100*(i + rng.uniform(0, 1))/230); e = ans(a) - rng.uniform(.3, 4.2)*(.55 + .45*np.sin(i*1.7)**2); p = ri(a, e); w = np.arccos(np.clip(p @ ziel, -1, 1))
            if w < .25: continue
            hoch = ri(a, min(88, e + 14)); P = []; ln = rng.uniform(.09, .20)
            for u in np.linspace(0, 1, 6): v = (np.sin(w - u*ln)*p + np.sin(u*ln)*ziel)/np.sin(w) + (hoch - p)*.55*np.sin(np.pi*min(1, u*.8))*.6; v /= np.linalg.norm(v); P.append(K.p(np.arctan2(v[0], v[2]), np.arcsin(v[1]), .012 + .075*u))
            v, t, c = rohr(kurve(np.array(P), 8), np.interp(np.linspace(0, 1, 8), [0, .3, .8, 1], [.25, 1, 1, .5])*rng.uniform(.0070, .0125)*S, KUPFER[int(rng.integers(3))], 4); dazu((v, t, c))
    for i in range(40):   # ein paar lose Haare an Stirn und Schlaefen
        a = rng.choice([-1, 1])*rng.uniform(4, 74); e = ans(a) + rng.uniform(0, 3); dl = rng.uniform(6, 19); P = [K.p(D(a), D(e), .03), K.p(D(a + np.sign(a)*rng.uniform(1, 5)), D(e - dl*.5), .10), K.p(D(a + np.sign(a)*rng.uniform(3, 12)), D(e - dl), .055)]; v, t, c = rohr(kurve(np.array(P), 9), np.array([.4, .9, 1, 1, .9, .8, .6, .4, .12])*.0085*S, KUPFER[i % 4], 4); dazu((v, t, c))
    for i in range(46):   # und im Nacken
        a = 180 + rng.uniform(-58, 58); e = ans(a) + rng.uniform(-1, 4); dl = rng.uniform(10, 24)*rng.uniform(.5, 1); q = rng.uniform(-14, 14); P = [K.p(D(a), D(e), .04), K.p(D(a + q*.5), D(e - dl*.5), .075), K.p(D(a + q), D(e - dl), .06)]; v, t, c = rohr(kurve(np.array(P), 8), np.array([.5, 1, 1, .9, .8, .6, .4, .1])*.0075*S, KUPFER[i % 4], 4); dazu((v, t, c))
    for i in range(0):   # abstehende Haare am Scheitel
        a = rng.uniform(0, 360); e = rng.uniform(48, 84); p = K.p(D(a), D(e), .07); d = ri(a, e); b = ri(a + rng.uniform(-40, 40), e - 30); P = np.array([p, p + d*.004 + b*.10, p - d*.004 + b*.22, p - d*.05 + b*.34]); v, t, c = rohr(kurve(P, 8), np.array([.5, 1, 1, .9, .8, .6, .4, .1])*.0070*S, KUPFER[i % 4], 4); dazu((v, t, c))
    V, T, C = viele(L); f.dazu('haare', Teil(V, T, np.clip(C, 0, 1), np.vstack(W), kante=.28))
def piercing(f):
    I, B = anheften([(.085, 6.515), (.095, 6.47)]); P = (f.V[I]*B[..., None]).sum(1); N = (f.Nk[I]*B[..., None]).sum(1); N /= np.linalg.norm(N, axis=1, keepdims=True); c = P.mean(0) + N[0]*.012; w = np.linspace(0, 2*np.pi, 25); a = np.array([0, 1., 0]); X = c + np.outer(np.cos(w)*.050, a) + np.outer(np.sin(w)*.050, N[0]); v, t, c_ = rohr(X, .0125, '#c9ced6', 7); k = {q: v_[I[0][0]] for q, v_ in f.M.items()}
    f.dazu('ring', Teil(v, t, c_, np.tile(f.nur('Head'), (len(v), 1)), {q: np.tile(x, (len(v), 1)) for q, x in k.items() if np.abs(x).max() > 1e-4}, kante=.25))
def faellt(f, weit=.30, saum=.24):
    """Stoff faellt gerade: Rumpf senkrecht von der weitesten Stelle herab, Aermel als lockere Roehre mit Falten statt Koerperform"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; ar, aw, Lg = achse(f)
    Lo = np.linalg.norm(f.g('LeftArm') - f.g('LeftForeArm'))
    def form(P):
        P = P.copy(); a, r = ar(P), aw(P); sa = (a + Lo)/(Lo + Lg); rumpf = np.clip((r - .85)/.35, 0, 1); q = P[:, [0, 2]] - [0, mz]; w = np.arctan2(q[:, 0], q[:, 1]); R = np.hypot(*q.T); oben = ny - .55; ziel = R.copy()
        from scipy.ndimage import map_coordinates, gaussian_filter
        sx = abs(f.g('LeftArm')[0]); m = (r > .95) & (P[:, 1] < ny - .2) & (abs(P[:, 0]) < sx*.98) ; pm = np.where(m & (P[:, 1] < ny - .35 - .85*np.clip((abs(np.sin(w)) - .45)/.4, 0, 1)))[0]; nb, nv = 36, 30; hu = ny - hy + 1.2; wi = ((w + np.pi)/(2*np.pi)*nb).astype(int) % nb; yi = np.clip(((ny - P[:, 1])/hu*nv).astype(int), 0, nv - 1); H = np.zeros((nb, nv)); np.maximum.at(H, (wi[pm], yi[pm]), R[pm])
        H = np.maximum.accumulate(H, 1); H = gaussian_filter(H, (1.3, 1.6), mode=('wrap', 'nearest'))
        z = map_coordinates(np.pad(H, ((2, 2), (0, 0)), mode='wrap'), [((w + np.pi)/(2*np.pi)*nb + 1.5), np.clip((ny - P[:, 1])/hu*nv - .5, 0, nv - 1)], order=1, mode='nearest'); k = np.clip((ny - .8 - P[:, 1])/.9, 0, 1)*rumpf; k = k*k*(3 - 2*k); ziel = R*(1 - k) + np.maximum(z, R*1.0)*k; f_ = (ziel/np.maximum(R, 1e-6))[:, None]; P[:, [0, 2]] = q*f_ + [0, mz]
        # Aermel: gleichmaessig rund, wird zur Hand hin schmaler, Stauchfalten in der Ellenbeuge und ueber dem Buendchen
        sd = np.sign(P[:, 0]); arm = np.clip((a + Lo - .10)/.70, 0, 1)*(1 - rumpf); A = np.stack([f.g('LeftArm')*[1, 1, 1], f.g('LeftForeArm'), f.g('LeftHand')]); X = P*np.stack([sd, 1 + 0*sd, 1 + 0*sd], 1)
        def nah(X):
            b = None
            for i in (0, 1): d = A[i+1] - A[i]; u = np.clip((X - A[i]) @ d/(d @ d), 0, 1); c = A[i] + np.outer(u, d); e = np.linalg.norm(X - c, axis=1); b = (c, e) if b is None else (np.where((e < b[1])[:, None], c, b[0]), np.minimum(e, b[1]))
            return b
        c, e = nah(X); soll = np.interp(sa, [0, .25, .5, .85, 1], [weit + .14, weit + .06, weit + .02, saum + .03, saum]); e2 = e*(1 - arm*.86) + soll*arm*.86; X = c + (X - c)*(e2/np.maximum(e, 1e-6))[:, None]; return X*np.stack([sd, 1 + 0*sd, 1 + 0*sd], 1)
    return form
def gerade(f):
    """Weites Schlafoberteil: schmale Aermel, der Rumpf haengt als glatte, gerade Roehre vom Kragen herab, ohne Koerperform"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; ar, aw, Lg = achse(f); alt = faellt(f, .27, .23)   # Aermel weit und weich wie bei der Jacke, nicht am Arm klebend
    def form(P):
        ru = np.clip((aw(P) - .85)/.35, 0, 1); y0 = P[:, 1].copy(); P = alt(P); q = P[:, [0, 2]] - [0, mz]; m = (ru > .9) & (y0 < ny - .5) & (abs(P[:, 0]) < abs(f.g('LeftArm')[0])*.95)
        bx, vo, hi = np.percentile(abs(q[m, 0]), 97), np.percentile(q[m, 1], 99.5) + .03, -np.percentile(q[m, 1], 1); R = np.hypot(*q.T) + 1e-6; w = np.arctan2(q[:, 0], q[:, 1]); tz = np.where(q[:, 1] > 0, vo, hi); n = 2.6
        E = ((abs(np.sin(w))/bx)**n + (abs(np.cos(w))/tz)**n)**(-1/n); E *= 1.02*np.percentile((R/E)[m], 99.8); k = np.clip((ny - .10 - y0)/.62, 0, 1)*ru; k = k*k*(3 - 2*k); Z = R*(1 - k) + E*k; P[:, [0, 2]] = q*(Z/R)[:, None] + [0, mz]; return P
    return form
def parka(f, F='#33543b', nacht=False):
    # nacht: weites Schlafoberteil, gleicher gerader Rumpf wie die Jacke, schmalere Schultern und Aermel, keine Kapuze, kein Schoss
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; ar, aw, Lg = achse(f); unt = .12
    def j(V): a = ab_(f, 'ForeArm', 'Hand', ab=.4) > 0; vo = V[:, 2] > mz + .1; return mn(ab_(f, *RUMPF, ab=.4), V[:, 1] - hy + unt, np.where(a, Lg - .06 - ar(V), 9), (np.sqrt((V[:, 0]/.72)**2 + (np.clip(ny + .30 - V[:, 1], 0, 9)/np.where(vo, .44, .26))**2) - 1)*.5)
    vorn = lambda P: (P[:, 2] > mz + .1) & (aw(P) > .95); tx, ty = .92, hy - .75; ta = lambda P: np.maximum(abs(abs(P[:, 0]) - tx)/.40, abs(P[:, 1] - ty)/.42); bt = lambda P: np.maximum(abs(abs(P[:, 0]) - .80)/.32, abs(P[:, 1] - ny + 1.55)/.30); bund = lambda P: np.exp(-((P[:, 1] - hy - .95)/.07)**2)*(aw(P) > .95)
    q = stoffz(f, j, lambda P: (np.where(aw(P) < 1.05, .13, .15) if nacht else .17) + .10*np.clip((hy + 1.4 - P[:, 1])/2, 0, 1), F, n=2, gl=14 if nacht else 8, dick=.08, form=gerade(f) if nacht else faellt(f), weg=None if nacht else .12, polster=lambda P, N: .022*np.sin(P[:, 1]*3.0 + 2.2*np.sin(P[:, 0]*2.3))*(aw(P) > 1) + .014*np.sin(P[:, 0]*4.2 + 1.2*np.sin(P[:, 1]*1.5))*np.clip((ny - .9 - P[:, 1])/1.5, 0, 1)*(aw(P) > 1) - .07*bund(P) + np.where(aw(P) < 1., .030*np.sin(ar(P)*9.5 + 1.3*np.sin(P[:, 2]*7))*(np.exp(-(ar(P)/.75)**2) + .8*np.exp(-((ar(P) - Lg + .35)/.35)**2) + .4*np.exp(-((ar(P) + 1.5)/.4)**2)), 0) + (0 if nacht else .040*(ta(P) < 1)*vorn(P) + .030*(bt(P) < 1)*vorn(P)) + .03*np.exp(-((P[:, 0] - .04)/.15)**8)*vorn(P),
        ton=lambda P: (1 - .30*(np.sin(np.where(aw(P) > 1, P[:, 0], P[:, 2] - mz)*15) > .45) if nacht else 1)*(1 - .32*bund(P))*(1 if nacht else (1 - .32*((abs(ta(P) - 1) < .06) & vorn(P)))*(1 - .30*((abs(bt(P) - 1) < .07) & vorn(P)))*(1 - .25*(vorn(P) & (abs(P[:, 1] - ty - .26) < .02) & (ta(P) < 1))))*(1 - .24*(vorn(P) & (abs(abs(P[:, 0] - .04) - .16) < .018)))*(1 - .10*np.clip(np.sin(P[:, 0]*3.1 + 1)*np.sin(P[:, 1]*2.3), 0, 1)))
    P = q.V; q.C[(aw(P) < 1.) & (ar(P) > Lg - .42)] *= .72
    if nacht: f.teile['nacht'] = [f.teile['kleidung'].pop()]; return
    L = [knopf(aussen(f, .05, y, 1, .012, [q]), .062, '#8d8a7c') for y in np.arange(hy + .55, ny - .5, .62)] + [knopf(aussen(f, s*.80, ny - 1.40, 1, .012, [q]), .045, '#8d8a7c') for s in (1, -1)]
    # Schoss: eine Glocke um beide Beine bis zur Mitte der Oberschenkel, mit Pattentaschen und geradem Saum
    hz = f.g('Hips')[2] + .02; n, m = 120, 26; V = []; C = []; T = []; W = []; y0, y1 = hy + .22, hy - 1.85; B = q.V[(abs(q.V[:, 1] - y0) < .14) & (aw(q.V) > 1.05)]; w = np.arctan2(B[:, 0], B[:, 2] - hz); r = np.hypot(B[:, 0], B[:, 2] - hz); iw = [f.kn.index('mixamorig:' + k) for k in ('Hips', 'LeftUpLeg', 'RightUpLeg')]
    for j_ in range(m):
        u = j_/(m - 1); y = y0 + (y1 - y0)*u
        for i in range(n):
            a = 2*np.pi*i/n; r0 = np.percentile(r[abs((w - a + np.pi) % (2*np.pi) - np.pi) < .28], 85) + .03; el = 1/np.sqrt((np.sin(a)/2.28)**2 + (np.cos(a)/1.72)**2); R = r0*(1 - u**.75) + el*u**.75 + .035*np.sin(a*9 + 1.2*np.sin(a*3))*u + .012*np.sin(y*3 + a*4); x, z = np.sin(a)*R, np.cos(a)*R + hz; tq = max(abs(abs(x) - tx)/.42, abs(y - ty)/.46) if z > hz else 9; R += .05*(tq < 1); x, z = np.sin(a)*R, np.cos(a)*R + hz; V.append([x, y, z]); t = 1 - .32*(abs(tq - 1) < .08) - .25*(abs(y - ty - .22) < .03 and tq < 1) - .18*(u > .955) - .22*(z > hz and abs(abs(x - .04) - .17) < .02) - .08*max(0, np.sin(a*9)); C.append(hexc(F)*t)
            k = np.clip((u - .20)/.62, 0, 1); k = k*k*(3 - 2*k)*(.50 + .47*np.clip(.5 + (z - hz)/1.0, 0, 1)); li = np.clip(.5 + x/1.1, 0, 1); ww = np.zeros(len(f.kn)); ww[iw] = [1 - k, k*li, k*(1 - li)]; W.append(ww)
    for j_ in range(m - 1):
        for i in range(n): a, b = j_*n + i, j_*n + (i + 1) % n; T += [(a, a + n, b), (b, a + n, b + n)]
    V = np.array(V); Q = V[(m - 1)*n:]*[.93, 1, .93] + [0, .10, hz*.07]; o = len(V); T += [z for i in range(n) for z in ((o - n + i, o + i, o - n + (i + 1) % n), (o - n + (i + 1) % n, o + i, o + (i + 1) % n))]; f.dazu('kleidung', Teil(np.vstack([V, Q]), np.array(T), np.vstack([np.array(C), np.array(C)[-n:]*.5]), np.vstack([np.array(W), np.array(W)[-n:]]), kante=1.))
    V, T, C = viele([l for l in L if l[0][:, 1].mean() > hy + .1]); f.dazu('knoepfe', Teil(V, T, C, mitte_w(f, V[:, 1]), kante=.35)); sch = f.teile['kleidung'][-1]
    LS = [knopf(aussen(f, .05, y, 1, .012, [sch]), .062, '#8d8a7c') for y in (hy - .15, hy - .78, hy - 1.41)] + [knopf(aussen(f, s_*tx, ty + .14, 1, .012, [sch]), .050, '#8d8a7c') for s_ in (1, -1)]; V, T, C = viele(LS); mt = np.repeat([l[0].mean(0) for l in LS], [len(l[0]) for l in LS], axis=0); f.dazu('knoepfe', Teil(V, T, C, sch.W[cKDTree(sch.V).query(mt)[1]], kante=.35))
    # Kapuze liegt im Nacken: weicher Wulst mit hellem Fellrand
    c = f.g('Neck') + np.array([0, .10, .12]); V = []; T = []; C = []; n, m = 56, 12; fell = []; rng = np.random.default_rng(5)
    for i in range(n + 1):
        a = D(24 + (360 - 48)*i/n); h = (1 - np.cos(a))/2; R0 = .86 + .10*h; dz = np.array([np.sin(a), 0, np.cos(a)]); r = .13 + .27*h**1.4; mitt = c + dz*R0*np.array([1.05, 1, .92]) + np.array([0, -.18 + .20*h, -.10*h])
        for k in range(m): w = 2*np.pi*k/m; V.append(mitt + dz*np.cos(w)*r + np.array([0, np.sin(w)*r*(1.15 if np.sin(w) > 0 else 1.5), 0])); C.append(hexc(F)*(.86 + .14*np.sin(i*.9 + k)*.4))
        if i % 1 == 0:
            for z in range(9): o = mitt + dz*(-r*.35) + np.array([0, r*1.05, 0]) + rng.normal(0, .03, 3); d = np.array([0, .8, 0]) - dz*.5 + rng.normal(0, .45, 3); d /= np.linalg.norm(d); fell.append(rohr(np.array([o, o + d*.10, o + d*.19 + [0, -.03, 0]]), [.030, .026, .004], ['#c9b48f', '#b39c76', '#dccba9'][z % 3], 4))
    for i in range(n):
        for k in range(m): a, b = i*m + k, i*m + (k+1) % m; T += [(a, b, a+m), (b, b+m, a+m)]
    V = np.array(V); f.dazu('kleidung', Teil(V, np.array(T), np.array(C), np.tile(f.nur('Spine2')*.8 + f.nur('Neck')*.2, (len(V), 1)), kante=.8)); v, t, c_ = viele(fell); f.dazu('fell', Teil(v, t, c_, np.tile(f.nur('Spine2')*.8 + f.nur('Neck')*.2, (len(v), 1)), kante=.1)); return q
def wimpern_mit_lid(f):
    # Beim Lidschlag wandert der Wimpernstrich mit der Lidkante hinab. Ohne das bleibt er oben stehen und das Auge wirkt leer
    alt = f.st.teil
    def teil(V, N, W, M, skal):
        q = alt(V, N, W, M, skal)
        if q is None: return q
        I, B = np.vstack(f.st.I), np.vstack(f.st.B)[..., None]; G = (base()[0][I]*B).sum(1); BV = base()[0]
        for sd, sg in (('l', 1), ('r', -1)):
            k = 'lid_' + sd; D = M[k]; s_ = np.where((BV[:, 0]*sg > .08) & (BV[:, 0]*sg < .62) & (abs(BV[:, 1] - 7.27) < .16) & (BV[:, 2] > 0) & (D[:, 1] < -.004))[0]; L = np.where((G[:, 0]*sg > .10) & (G[:, 0]*sg < .62) & (G[:, 1] > 7.235) & (G[:, 1] < 7.46))[0]; MM = q.M[k]
            for i in L:
                n = s_[np.argsort(abs(BV[s_, 0] - np.clip(G[i, 0]*sg, .17, .47)*sg))[:14]]; j = n[np.argsort(D[n, 1])[:3]]; rand = np.interp(G[i, 0]*sg, [.10, .20, .44, .56], [.25, 1, 1, .15]); MM[i] = MM[i]*(1 - rand) + (D[j].mean(0) + np.array([0, 0, .012]))*rand
        return q
    f.st.teil = teil
def zehen_zu(P):
    # Socke: ueber den Zehen spannt sich der Stoff als eine glatte Kappe (konvexe Huelle des Vorfusses, weich eingeblendet)
    from scipy.spatial import ConvexHull
    P = P.copy()
    for sg in (1, -1):
        m = P[:, 0]*sg > 0; z0, z1 = P[m][:, 2].min(), P[m][:, 2].max(); g = z0 + .42*(z1 - z0); v = np.where(m & (P[:, 2] > g))[0]; H = ConvexHull(P[v]).equations; c = P[v].mean(0); c[2] = g + .02
        d = P[v] - c; l = np.linalg.norm(d, axis=1, keepdims=True); d /= np.maximum(l, 1e-6); nd = d @ H[:, :3].T; a = -(H[:, :3] @ c + H[:, 3]); q = np.where(nd > 1e-6, a/np.maximum(nd, 1e-6), 1e9).min(1); k = np.clip((P[v][:, 2] - g)/(.22*(z1 - z0)), 0, 1)[:, None]; k = k*k*(3 - 2*k); P[v] = P[v]*(1 - k) + (c + d*q[:, None]*.985)*k
        w = cKDTree(P[v]).query(P[v], k=14)[1]; P[v] = P[v]*(1 - k) + P[v][w].mean(1)*k
    return P
def jule():
    f = Figur(dict(id='hm.jule', name='Jule', kopf=1.15, makro=MJ, farben=dict())); zarte_striche(f, '#8a4a40').augen().mund(zahn='#f3eee2'); wimpern_mit_lid(f); zopfhaar(f); brauenhaar(f, [(.10, 7.545), (.22, 7.60), (.36, 7.615), (.50, 7.545)], ['#8a4422', '#a25630', '#74381c'], n=230, lang=.050, dick=.0062, flach=1)
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]
    stoffz(f, lambda V: mn(ab_(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', ab=.4), V[:, 1] - hy - .2, abs(f.g('LeftArm')[0]) - .1 - abs(V[:, 0]), (np.sqrt((V[:, 0]/.60)**2 + (np.clip(ny + .22 - V[:, 1], 0, 9)/np.where(V[:, 2] > mz, .52, .2))**2) - 1)*.6), .05, '#cfc8bd', gl=5)
    hose(f, '#aebfd2', mu=['punkte', '#f2efe4', 5.0], weit=.12); hoseteil(f); b0 = f.V[:, 1].min(); q = stoffz(f, lambda V: mn(ab_(f, 'Foot', 'ToeBase', 'Leg', ab=.4), b0 + 1.25 - V[:, 1]), .075, '#d9d2c0', n=1, gl=8, dick=.03, weg=None, form=zehen_zu, ton=lambda P: np.where((P[:, 1] > b0 + .98) | (P[:, 2] > np.percentile(P[:, 2], 90)), .62, 1.) * (1 + .05*np.sin(P[:, 1]*60)))
    f.teile['socken'] = [f.teile['kleidung'].pop()]; f.kleid('toigo_ankle_boots_female', ['#4a3226'], lift=.03); parka(f, '#d8c6ae', nacht=True); parka(f); f.fertig(AUS + 'jule.glb')

# ------------------------------------------------------------ Papa
def stoppeln(f, farben=('#8e8a85', '#a8a49e', '#6f6b66'), n=1500, grau=.26):
    """graue Bartstoppeln: weicher Schatten und einzelne kurze Haare auf Kinn, Wangen, Oberlippe"""
    B = base()[0]; hb = np.unique(koerper()); w = lambda x, y: np.clip(1.15 - ((abs(x) - .0)/.62)**4, 0, 1)*np.clip((6.98 - .10*np.exp(-(x/.2)**2) + .28*np.clip(abs(x) - .30, 0, 1) - y)/.10, 0, 1)*np.clip((y - 5.98)/.12, 0, 1)*(1 - np.exp(-((x/.30)**2 + ((y - 6.605)/.095)**2)**2))
    a = w(B[:, 0], B[:, 1])*(B[:, 2] > .55)*grau; a[f.hinten] = 0; f.hautfarbe = f.hautfarbe*(1 - a[:, None]) + hexc('#7d7b7a')*a[:, None]; rng = np.random.default_rng(9); P = []
    while len(P) < n:
        x, y = rng.uniform(-.60, .60), rng.uniform(6.0, 7.0)
        if rng.random() < w(x, y): P.append((x, y))
    I, Bb = anheften(P); X = (f.V[I]*Bb[..., None]).sum(1); N = (f.Nk[I]*Bb[..., None]).sum(1); L = []; IX = []
    for i in range(n): d = N[i]*.6 + np.array([rng.normal(0, .2), -1., 0]); d /= np.linalg.norm(d); l = rng.uniform(.020, .040); v, t, c = rohr(np.array([X[i], X[i] + d*l]), [.0052, .0022], farben[i % 3], 3); L.append((v, t, c)); IX.append(np.full(len(v), I[i][0]))
    V, T, C = viele(L); ix = np.concatenate(IX); f.dazu('bart', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {k: q[ix] for k, q in f.M.items()}, kante=0))
def wirrhaar(f, farben=('#9b9892', '#b3b0aa', '#83807b', '#c4c1ba')):
    """graues, vom Schlaf zerzaustes Haar mit Geheimratsecken"""
    K = kform(f); S = K.skal; rng = np.random.default_rng(23); L = []; wi = K.richt(D(150), D(64)); ans = lambda a: np.interp(abs((a + 180) % 360 - 180), [0, 14, 30, 42, 54, 64, 76, 88, 98, 112, 130, 150, 180], [46, 48, 60, 50, 28, 8, -10, 2, -6, -20, -34, -38, -40]) + 1.6*np.sin(a*.31)
    na, ne = 100, 16; G = []; T = []; dick = lambda a, e: .05 + .14*np.clip((e - ans(a))/26, 0, 1)**.7
    for i in range(na):
        a = 360*i/na; e0 = ans(a)
        for j in range(ne + 1): e = e0 + (90 - e0)*j/ne; G.append(K.p(D(a), D(e), dick(a, e)*.55*min(1, j/2 + .04)))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    L.append((np.array(G), np.array(T), np.tile(hexc(farben[2])*.78, (len(G), 1)))); g = np.pi*(3 - np.sqrt(5)); n = 1900
    for i in range(n):
        e = np.degrees(np.arcsin(1 - 1.70*(i + .5)/n)); a = np.degrees(i*g) % 360; da = e - ans(a)
        if da < .8: continue
        nn = K.richt(D(a), D(e)); r = nn - wi*(nn @ wi); r /= max(np.linalg.norm(r), 1e-6); bue = np.array([np.sin(a*.09 + 1)*1.1, .9*np.sin(a*.05 + e*.06) + .35, np.cos(a*.07 + e*.04)*.8]); dr = r*.9 + bue*.75; dr = dr - nn*(dr @ nn)*.8; dr /= max(np.linalg.norm(dr), 1e-6); dr += rng.normal(0, .16, 3); l = rng.uniform(.26, .46)*S*np.clip(.45 + da/28, .45, 1.1); p = K.p(D(a), D(e), dick(a, e)*.40); m = 7; q = np.linspace(0, 1, m)
        P = p + np.outer(q*l, dr) + np.outer(np.sin(q*2.3)*l*rng.uniform(.25, .55), nn); v, t, c = rohr(P, np.interp(q, [0, .3, .75, 1], [.7, 1, .7, .10])*.030*S, farben[int(rng.integers(4))], 5); L.append((v, t, np.clip(c*rng.uniform(.9, 1.08), 0, 1)))
    V, T, C = viele(L); f.dazu('haare', Teil(V, T, np.clip(C, 0, 1), np.tile(f.nur('Head'), (len(V), 1)), kante=.12))
def schiefer_zahn(f):
    """rechter oberer Schneidezahn steht schief und etwas vor"""
    for t in f.teile['mund']:
        m = t.V[:, 1].max(); 
    t = f.teile['mund'][0]; T = np.asarray(t.T); from_ = np.arange(len(t.V))
    for _ in range(60): 
        n = from_.copy(); np.minimum.at(n, T.ravel(), np.repeat(from_[T].min(1), 3)); 
        if (n == from_).all(): break
        from_ = n
    best = None
    for r in np.unique(from_):
        i = from_ == r; c = t.V[i].mean(0); obm = 'kiefer' not in t.M or np.abs(t.M['kiefer'][i]).max() < 1e-6
        if obm and c[0] < -.02 and (best is None or c[0] > best[1][0]): best = (i, c)
    i, c = best; R = rotz(13) @ roty(16); t.V[i] = (t.V[i] - c) @ R.T + c + [0, -.012, .022]
KA1, KA2 = '#8e3f3a', '#e4dccb'
def schlafanzug(f):
    """Karoschlafanzug: weite Hose, Hemd mit Knopfleiste und Umlegekragen"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; ar, aw, Lg = achse(f); mu = ['karo', KA2, 3.4]; h = hose(f, '#4d6480', mu=mu)
    def j(V): a = ab_(f, 'ForeArm', 'Hand', ab=.4) > 0; vo = V[:, 2] > mz + .1; return mn(ab_(f, *RUMPF, ab=.4), V[:, 1] - hy + .85, np.where(a, Lg - .10 - ar(V), 9), (np.sqrt((V[:, 0]/.60)**2 + (np.clip(ny + .20 - V[:, 1], 0, 9)/np.where(vo, .95, .24))**2) - 1)*.5)
    q = stoffz(f, j, lambda P: .13 + .10*np.clip((hy + 1.4 - P[:, 1])/2, 0, 1), '#4d6480', n=2, gl=8, dick=.07, mu=mu, polster=lambda P, N: .026*np.sin(P[:, 1]*3.6 + 2.2*np.sin(P[:, 0]*2.6)) + np.where(aw(P) < .8, .034*np.sin(ar(P)*7 + 1.7*np.sin(P[:, 1]*4))*np.exp(-(ar(P)/.9)**2), 0) + .022*np.exp(-((P[:, 0] - .02)/.10)**8)*(P[:, 2] > mz)); f.hemd = q
    V, T, C = viele([knopf(aussen(f, .02, y, 1, .012, [q]), .052, '#e9e4d6') for y in np.arange(hy - .45, ny - .85, .62)]); f.dazu('knoepfe', Teil(V, T, C, mitte_w(f, V[:, 1]), kante=.35))
    V, T, C = viele([blatt(f, [[(.05, ny - .74), (.22, ny - .44), (.40, ny - .14), (.50, ny + .12)], [(.34, ny - 1.02), (.56, ny - .70), (.70, ny - .34), (.72, ny + .04)]], s_, '#42576f', [q], KA2) for s_ in (1, -1)]); f.dazu('revers', Teil(V, T, C, np.tile(f.nur('Spine2'), (len(V), 1)), kante=.7)); kragenring(f, '#42576f', h=.12, auf=40, r0=.58, r1=.68)
def lederjacke(f, F='#4a3226', name='jacke', leib=None, ab=.32):
    """offene kurze Lederjacke mit Bund, Revers, schraegen Taschen, Schulternaehten"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; ar, aw, Lg = achse(f); auf = lambda y: np.interp(y, [hy - .8, hy + .5, ny - 1.5, ny - .5, ny + .3], [.50, .42, .42, .56, .66]); n0 = len(f.teile['kleidung']) if 'kleidung' in f.teile else 0
    def j(V): a = ab_(f, 'ForeArm', 'Hand', ab=.4) > 0; vo = V[:, 2] > mz + .1; return mn(ab_(f, *RUMPF, ab=.4), V[:, 1] - hy + .55, np.where(a, Lg - .16 - ar(V), 9), np.where(vo, abs(V[:, 0]) - auf(V[:, 1]), 9), (np.sqrt((V[:, 0]/.84)**2 + (np.clip(ny + .26 - V[:, 1], 0, 9)/.32)**2) - 1)*.6)
    vorn = lambda P: (P[:, 2] > mz + .1) & (aw(P) > .95); ta = lambda P: np.exp(-((abs(P[:, 0]) - .95 - .45*(P[:, 1] - hy - .45))/.024)**2)*(abs(P[:, 1] - hy - .45) < .36)*vorn(P); bund = lambda P: (P[:, 1] < hy - .22) & (aw(P) > .95); sn = lambda P: np.exp(-((P[:, 1] - ny + .62)/.02)**2)*(aw(P) > .95)
    q = stoffz(f, j, lambda P: ab - .02 + .05*np.clip((hy + 1.1 - P[:, 1])/1.4, 0, 1), F, n=2, gl=8, dick=.11, weg=None, polster=lambda P, N: .030*np.sin(P[:, 1]*3.4 + 2.0*np.sin(P[:, 0]*2.4)) + np.where(aw(P) < 1., .050*np.sin(ar(P)*7.0 + 1.9*np.sin(P[:, 1]*4 + P[:, 2]*3))*np.exp(-(ar(P)/1.)**2) + .02*np.sin(ar(P)*13), 0) - .05*ta(P) - .02*sn(P) + .02*bund(P)*np.sin(P[:, 0]*26 + P[:, 2]*26),
        ton=lambda P: (1 - .5*ta(P))*(1 - .30*sn(P))*(1 - .22*bund(P))*(1 + .16*np.clip(np.sin(P[:, 0]*5 + 2*np.sin(P[:, 1]*3))*np.sin(P[:, 1]*4.1 + P[:, 2]*3), -1, 1)))
    f.teile['kleidung'].remove(q); f.dazu(name, q); alles = [q] + ([f.hemd] if hasattr(f, 'hemd') else [])
    V, T, C = viele([blatt(f, [[(auf(hy + 1.3), hy + 1.3), (.48, ny - 1.3), (.58, ny - .6), (.66, ny - .04)], [(auf(hy + 1.3) + .04, hy + 1.3), (.80, ny - 1.18), (1.02, ny - .66), (.90, ny - .06)]], s_, F, alles, heb=.05) for s_ in (1, -1)]); f.dazu(name, Teil(V, T, C, np.tile(f.nur('Spine2'), (len(V), 1)), kante=.8))
    n1 = len(f.teile.get('kragen', [])); kragenring(f, F, h=.28, auf=36, r0=.68, r1=.80); k = f.teile['kragen'].pop(n1); 
    if not f.teile['kragen']: f.teile.pop('kragen')
    f.dazu(name, k); return q
def papagrund(id_, zahn='#dcd2b6', **o):
    f = Figur(dict(id=id_, name='Papa', kopf=1.02, makro=MP, farben=dict(), **o)); zarte_striche(f, '#5d382c').augen().mund(zahn=zahn); stoppeln(f); brauenhaar(f, [(.07, 7.52), (.22, 7.575), (.37, 7.60), (.55, 7.49)], ['#8a8681', '#a7a39d', '#6b6762'], n=170, lang=.105, dick=.0082); return f
def papa():
    f = papagrund('hm.papa'); wimpern_mit_lid(f); schiefer_zahn(f); wirrhaar(f); schlafanzug(f); f.kleid('shoes05', ['#6b4a34']); lederjacke(f); f.fertig(AUS + 'papa.glb')

# ------------------------------------------------------------ die Kopie
def muetze(f, tief=30):
    """rote Strickmuetze: Rippen, umgeschlagener Bund, grosser Bommel aus Wollfaeden"""
    K = kform(f); S = K.skal; V = []; T = []; C = []; n = 144; rot, dk = hexc('#c3262c'), hexc('#8f151b'); rng = np.random.default_rng(3); vo = lambda a: tief - (tief + 16)*(1 - np.cos(a))/2
    prof = [(0, .10), (0, .30), (.06, .335), (.20, .335), (.26, .30), (.27, .215), (.36, .235), (.55, .27), (.72, .31), (.88, .36), (1., .40)]; m = len(prof)
    for i in range(n):
        a = 2*np.pi*i/n; rip = 1 if i % 3 == 0 else 0
        for u, d in prof: e = vo(a) + (90 - vo(a))*u; V.append(K.p(a, D(min(e, 89.9)), d + (.0 if rip else .040)*(u < .99))); C.append(rot*(.98 + .06*np.sin(u*34)) if not rip else dk)
    for i in range(n):
        for j in range(m - 1): a, b = i*m + j, ((i+1) % n)*m + j; T += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('muetze', Teil(np.array(V), np.array(T), np.array(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.6)); c = K.p(np.pi, D(86), .62); L = [kugel(c, .235*S, '#a81d23', 10)]
    for i in range(620): d = rng.normal(0, 1, 3); d /= np.linalg.norm(d); l = rng.uniform(.33, .42)*S; L.append(rohr(np.array([c + d*.18*S, c + d*l*.8, c + d*l + rng.normal(0, .02, 3)]), [.026, .024, .012], ['#c3262c', '#d63a3c', '#a51c22'][i % 3], 4))
    V, T, C = viele(L); f.dazu('bommel', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), kante=.12)); return f
def straehnen(f, n=260):
    """ohne Muetze: fast kahler Schaedel, nasse graue Straehnen kleben daran und haengen herab"""
    K = kform(f); S = K.skal; rng = np.random.default_rng(31); L = []; fa = ['#5b5a57', '#74726d', '#45443f', '#66645f']
    for i in range(n):
        a = rng.uniform(-180, 180); d = abs(a); e0 = rng.uniform(38, 84) if d < 60 else rng.uniform(4, 84); l = rng.uniform(.35, 1.0)*(1.25 if d > 60 else .55); sg = np.sign(a) or 1; P = []; e = e0; aa = a; m = 10; frei = None
        for k in range(m):
            u = k/(m - 1)
            if e > (-14 if d > 60 else 34): P.append(K.p(D(aa), D(e), .018 + .02*np.sin(u*3 + i))); e -= l*58/(m - 1); aa += (sg*(9 if d < 60 else 1.5) + rng.normal(0, 1.6))*1
            else: q = P[-1] + np.array([rng.normal(0, .012), -l*.11*S, rng.normal(0, .012)]); P.append(q)
        v, t, c = rohr(kurve(np.array(P), 18), np.interp(np.linspace(0, 1, 18), [0, .1, .6, 1], [.4, 1, .8, .1])*rng.uniform(.012, .021)*S, fa[i % 4], 4); L.append((v, t, np.clip(c*rng.uniform(.85, 1.1), 0, 1)))
    V, T, C = viele(L); f.dazu('straehnen', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), kante=.12))
FI = [f'{a}{b}' for a in ('Index', 'Middle', 'Ring', 'Pinky') for b in '123']
def asphalt(f, ab=.0):
    """Haut wie nasser Asphalt ausser im Gesicht: koernig, mit dunklen Flecken, in die Regen einzieht"""
    rng = np.random.default_rng(2); ko = f.W0[:, f.names.index('mixamorig:Head')]; ny = f.g('Head')[1]; V = f.V; n = rng.uniform(.82, 1.15, len(V))*(1 + .16*np.sin(V[:, 0]*5 + 2*np.sin(V[:, 1]*3))*np.sin(V[:, 1]*4.4 + V[:, 2]*3)); B = base()[0]; mu = np.clip((ko - .5)/.1, 0, 1)*np.clip((B[:, 1] - 6.02)/.05, 0, 1); C = np.clip(hexc(ASPH)*n[:, None], 0, 1); f.hautfarbe = f.hautfarbe*mu[:, None] + C*(1 - mu[:, None])
def maskenrand(f, falten=5, tief=1.0, wild=.05):
    """die Maske endet am Hals: Gummi wirft Falten, unterer Rand steht ab und ist ungleich"""
    c0 = f.g('Neck'); h = f.g('Head'); ko = f.kopf*f.masst(); B = np.unique(koerper()); P = f.V[B]; V = []; T = []; C = []; n, m = 72, 40; B0 = base()[0]; kinn = f.V[np.where((abs(B0[:, 1] - 6.12) < .12) & (B0[:, 2] > .7) & (abs(B0[:, 0]) < .25) & np.isin(np.arange(len(f.V)), B))[0], 1].mean(); y1 = kinn + .06; y0 = y1 - tief
    for j in range(m):
        u = j/(m - 1); y = y1 + (y0 - y1)*u
        for i in range(n):
            a = 2*np.pi*i/n; yy = y + .42*(1 - np.cos(a))/2*(1 - u*.55) + wild*u*np.sin(a*5 + 1); mz = c0[2] + (h[2] - c0[2])*np.clip((yy - c0[1])/(h[1] - c0[1]), 0, 1.2) + .06; m_ = (abs(P[:, 1] - yy) < .16) & (np.hypot(P[:, 0], P[:, 2] - mz) < 1.0*ko); X = P[m_][:, [0, 2]] - [0, mz]; w = np.arctan2(X[:, 0], X[:, 1]); s = abs((w - a + np.pi) % (2*np.pi) - np.pi) < .30; r = np.percentile(np.linalg.norm(X[s], axis=1), 85) if s.any() else .55*ko
            fa = .055*np.sin(u*falten*2*np.pi + 1.1*np.sin(a*2 + 1) + .5*np.sin(a*5))*np.clip(u*4, 0, 1); V.append([np.sin(a)*(r + .035 + fa + .10*u**6), yy, mz + np.cos(a)*(r + .035 + fa + .10*u**6)]); q = np.clip(.62 + .5*fa/.055, .35, 1.05); C.append(hexc(MASKE['haut'])*(q if u > .02 else 1)*(1 - .5*(u > .97)))
    V = np.array(V).reshape(m, n, 3)
    for _ in range(3): V = .5*V + .25*(np.roll(V, 1, 1) + np.roll(V, -1, 1))
    V = V.reshape(-1, 3)
    for j in range(m - 1):
        for i in range(n): a, b = j*n + i, j*n + (i+1) % n; T += [(a, a+n, b), (b, a+n, b+n)]
    g = np.clip((V[:, 1] - c0[1])/max(h[1] - c0[1], .3), 0, 1)[:, None]; f.dazu('maskenhals', Teil(V, np.array(T), np.clip(np.array(C), 0, 1), f.nur('Head')*g + f.nur('Neck')*(1 - g), kante=.8))
def augenloecher(f, weit, r=1.25, tief=1.):
    """echte Augen sitzen hinter den Loechern, zu weit auseinander; Lochraender dunkel und ausgeleiert"""
    for i, t in enumerate(f.teile['augen']): s_ = 1 if i % 2 == 0 else -1; t.V = t.V + np.array([s_*weit, -.010, -.05])
    for sd, s_ in (('L', 1), ('R', -1)): f.J['Auge_' + sd] = [q + np.array([s_*weit, -.010, -.05]) for q in f.J['Auge_' + sd]]
    B = base()[0]
    for s_ in (1, -1):
        q = np.sqrt(((B[:, 0] - s_*.31)/(.165*r))**2 + ((B[:, 1] - 7.275)/(.085*r))**2); a = np.clip((1.08 - q)/.12, 0, 1)*(B[:, 2] > .8)*tief; f.hautfarbe = f.hautfarbe*(1 - a[:, None]) + hexc('#140d10')*a[:, None]
        w = np.linspace(0, 2*np.pi, 21); P = [(s_*(.31 + .165*r*np.cos(a)), 7.275 + .085*r*np.sin(a)) for a in w]; f.st.strich(P, .012 + .022*tief, '#1a1012', 60, 'voll', heben=.010)
def hinterzaehne(f, l=.17, n=15):
    """zweite Zahnreihe hinter der ersten: schmal, lang, dunkel; steht oben fest, unten faehrt sie mit dem Kiefer"""
    B = base()[0]; mw = f.V[[493, 523, 474, 520]].mean(0); L = []; un = []; rng = np.random.default_rng(6); k = f.M['kiefer']; ki = k[(abs(B[:, 0]) < .12) & (abs(B[:, 1] - 6.42) < .05) & (B[:, 2] > 1.2)]; ki = ki[np.argmax(abs(ki[:, 1]))]
    for u in (0, 1):
        for i in range(n):
            a = (i/(n - 1) - .5)*2.1; p = mw + np.array([np.sin(a)*.235, 0, (np.cos(a) - 1)*.32 - .11])*f.ks; ll = l*rng.uniform(.75, 1.25); q = np.linspace(0, 1, 6); s_ = 1 if u == 0 else -1; v, t, c = rohr(p + np.outer((1 - q)*ll - .02, [0, s_, 0]) + np.outer(q**2*.03, [rng.normal(0, .5), 0, .6]), np.interp(q, [0, .5, 1], [.030, .024, .003]), '#8e8566', 6); L.append((v, t, c)); un += [u]*len(v)
    v, t, c = viele(L); J = np.outer(np.array(un), ki); f.dazu('hinterzahn', Teil(v, t, c, np.tile(f.nur('Head'), (len(v), 1)), {'kiefer': J*1.12, 'offen': J*.67, 'schrei': J*1.5}, kante=.25))
def lange_finger(f, k=1.75):
    """jeder Finger bekommt ein Gelenk mehr: letztes Glied laenger, in der Mitte noch ein Knoten und ein Knick"""
    for sd in ('Left', 'Right'):
        for fi in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            j = f.names.index(f'mixamorig:{sd}Hand{fi}3'); A, B = f.g(f'{sd}Hand{fi}3'), f.g(f'{sd}Hand{fi}3', 1); d = B - A; l = np.linalg.norm(d); d = d/l; w = f.W0[:, j]; u = (f.V - A) @ d/l; q = f.V - A - np.outer((f.V - A) @ d, d); kn = np.exp(-((u - 1.0*(1/k)*1.6)/.16)**2)*0 + np.exp(-((np.clip(u, 0, 2) - .55)/.16)**2)
            f.V = f.V + (np.outer(np.clip(u, 0, 1.6)*l*(k - 1), d) + q*(.30*kn - .32*np.clip(u - .6, 0, 1))[:, None])*w[:, None]; runter = np.array([0, 0, 0.]); palm = f.g(f'{sd}HandMiddle1') - f.g(f'{sd}Hand'); nn = np.cross(palm, [0, 0, 1.]); 
def kopie():
    f = Figur(dict(id='hm.kopie', name='Die Kopie', kopf=1.10, kopfform=(.90, 1.10, 1.0), makro=dict(gender=1, age=.80, muscle=.30, weight=.02, height=1.), strecken=dict(Neck=2.4, Spine1=1.15, Arm=1.75, ForeArm=2.05, UpLeg=1.62, Leg=1.98, Hand=1.25, HandIndex2=1.4, HandMiddle2=1.4, HandRing2=1.4, HandPinky2=1.4), farben=dict(), mimikstaerke=dict(schrei=1.35)))
    # ein Gelenk zu viel in Unterarm und Unterschenkel: Knoten mit leichtem Knick
    T0 = koerper(); V = f.V
    for sd in ('Left', 'Right'):
        for kn, en, r, kni in (('ForeArm', 'Hand', .20, .16), ('Leg', 'Foot', .24, .20)):
            A, B = f.g(sd + kn), f.g(sd + en); d = B - A; l = np.linalg.norm(d); d /= l; w = f.W0[:, f.names.index('mixamorig:' + sd + kn)]; u = (V - A) @ d/l; q = V - A - np.outer((V - A) @ d, d); qn = np.linalg.norm(q, axis=1, keepdims=True); V = V + (q/np.maximum(qn, 1e-6)*(r*np.exp(-((u - .5)/.055)**2))[:, None] + np.outer(kni*np.clip(1 - abs(u - .5)/.5, 0, 1), [0, 0, 1 if kn == 'Leg' else -1.]))*w[:, None]
    f.V = V; lange_finger(f); f.Nk = normalen(f.V, T0); f.Ng = f.glatte_normalen(); zarte_striche(f, '#3b2a26').augen().mund(zahn='#cfc6a4', gross=1.2, zunge='#2c1c1e', fleisch='#4a2628'); augenloecher(f, .055, 1.45); hinterzaehne(f, .22); stoppeln(f, n=700, grau=.18); brauenhaar(f, [(.07, 7.52), (.22, 7.575), (.37, 7.60), (.55, 7.49)], ['#8a8681', '#a7a39d', '#6b6762'], n=110, lang=.105, dick=.0082); asphalt(f); maskenrand(f, falten=6, tief=1.15, wild=.12); straehnen(f); muetze(f, 34)
    # nasse Haut haengt in Lappen von Armen und Rippen
    rng = np.random.default_rng(8); L = []; W = []
    for sd, sg in (('Left', 1), ('Right', -1)):
        for kn, en, n, la in (('Arm', 'ForeArm', 9, .75), ('ForeArm', 'Hand', 9, .55)):
            A, B = f.g(sd + kn), f.g(sd + en); d = (B - A)/np.linalg.norm(B - A); un = np.array([0, -1., 0]) - d*(-d[1]); un /= np.linalg.norm(un)
            for i in range(n):
                p = A + (B - A)*(.08 + .84*i/(n - 1)) + un*.16; b = rng.uniform(.10, .26); l = la*rng.uniform(.4, 1.15); X = []; m = 9
                for k in range(m): u = k/(m - 1); X += [p + d*(z*b*(1 - .7*u**1.5) + .05*np.sin(u*6 + i)) + un*l*u + np.array([0, 0, .06*np.sin(u*4 + i*2)]) for z in (-1, -.3, .4, 1)]
                t = [q for k in range(m - 1) for z in range(3) for q in ((k*4 + z, k*4 + z + 1, k*4 + z + 4), (k*4 + z + 1, k*4 + z + 5, k*4 + z + 4))]; c = np.array([hexc(ASPH2)*(1.35 - .6*k/(m - 1)) for k in range(m) for _ in range(4)]); L.append((np.array(X), np.array(t), c)); W.append(np.tile(f.nur(sd + kn), (len(X), 1)))
    # um die Huefte haengt die alte Haut wie ein zerfetzter Schurz
    hb = f.g('Hips'); mz = f.g('Spine1')[2]; B_ = f.V[(abs(f.V[:, 1] - hb[1] - .05) < .16) & (f.W0[:, f.names.index('mixamorig:Hips')] > .3)]; rx, rz = np.percentile(abs(B_[:, 0]), 96) + .05, np.percentile(abs(B_[:, 2] - mz), 96) + .06; ih = [f.kn.index('mixamorig:' + k) for k in ('Hips', 'LeftUpLeg', 'RightUpLeg')]
    for i in range(30):
        a = 2*np.pi*(i + rng.uniform(-.2, .2))/30; l = rng.uniform(1.5, 2.7); b = rng.uniform(.16, .26); q = np.array([np.sin(a), 0, np.cos(a)]); ta = np.array([np.cos(a), 0, -np.sin(a)]); o = np.array([0, hb[1] + .22, mz]) + np.array([np.sin(a)*rx, 0, np.cos(a)*rz]); X = []; w_ = []; m = 12
        for k in range(m):
            u = k/(m - 1)
            for z in (-1, -.35, .35, 1): X.append(o + ta*(z*b*(1 - .72*u**2.2) + .06*np.sin(u*5 + i)) + q*(.05 + .14*u + .03*np.cos(z*2 + i)) + np.array([0, -l*u + .05*np.sin(z*3 + i*2)*u, 0])); g_ = np.zeros(len(f.kn)); li = np.clip(.5 + X[-1][0]/.9, 0, 1); kk = .55*np.clip(u*1.2 - .1, 0, 1); g_[ih] = [1 - kk, kk*li, kk*(1 - li)]; w_.append(g_)
        t = [p_ for k in range(m - 1) for z in range(3) for p_ in ((k*4 + z, k*4 + z + 1, k*4 + z + 4), (k*4 + z + 1, k*4 + z + 5, k*4 + z + 4))]; c = np.array([hexc(ASPH)*(1.0 - .35*k/(m - 1))*(1 + .08*np.sin(i*2.1 + z)) for k in range(m) for z in range(4)]); L.append((np.array(X), np.array(t), c)); W.append(np.array(w_))
    V, T, C = viele(L); f.dazu('lappen', Teil(V, T, C, np.vstack(W), kante=.5)); f.fertig(AUS + 'kopie.glb')
def fahrer():
    """dieselbe Kopie, am Ende: die Maske sitzt fast richtig. Jacke aus der eigenen Haut, Haende lang und dunkel"""
    f = papagrund('hm.fahrer', zahn='#e9e2cc', strecken=dict(Neck=1.18, ForeArm=1.10, Hand=1.12, HandIndex2=1.3, HandMiddle2=1.3, HandRing2=1.3, HandPinky2=1.3)); lange_finger(f, 1.6); f.Nk = normalen(f.V, koerper()); augenloecher(f, .018, 1.10, .38); hinterzaehne(f, .16); asphalt(f); f.hemd = None; del f.hemd
    schlafanzug(f); f.kleid('shoes05', ['#6b4a34']); lederjacke(f, '#2e2f33'); maskenrand(f, falten=3, tief=.55, wild=.05); straehnen(f); muetze(f, 32); f.fertig(AUS + 'fahrer.glb')
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    L = sys.argv[1:] or ['jule', 'papa', 'kopie', 'fahrer']
    def los(n): globals()[n](); return n, os.path.getsize(AUS + n + '.glb')//1024
    if len(L) == 1: print(*los(L[0]))
    else:
        import subprocess; P = [subprocess.Popen([sys.executable, os.path.abspath(__file__), n]) for n in L]; [p.wait() for p in P]
