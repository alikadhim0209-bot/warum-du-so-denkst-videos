"""Figuren fuer "Papa, warum siehst du so aus?": Emil, Papa, die Kopie (Haelften von beiden).
Aufruf: MH_DATA=<ordner> python3 bau/halbpapa.py [emil papa kopie halbemil ...]  ->  web/modelle/hp-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import figur, koepfe
from stoffe_halbpapa import *
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/hp-')
_emil = dict(kopf=[('oval', .7), ('lang', .30)], stirn=[('hoch', .35)], kiefer=[('kantig', .45), ('lang', .30)], augen=[('gross', .52), ('weit', .18)], nase=[('gross', .30), ('gerade', .35), ('knolle', .18)], mund=[('breit', .55), ('duenn', .25)], ohr=[('abstehend', .75), ('gross', .30)], wange=[('hoch', .25)], koerper=[('schmal', .9), ('schwanenhals', .35)])
_papa = dict(kopf=[('birne', .75), ('breit', .55)], stirn=[('hoch', .3), ('wulst', .35)], kiefer=[('breit', .55), ('doppel', .55)], augen=[('klein', .55), ('saecke', 1.0), ('haengend', .35)], nase=[('gross', .55), ('knolle', .40)], mund=[('breit', .35), ('duenn', .3)], ohr=[('lang', .7), ('gross', .5)], wange=[('haengend', .65)], koerper=[('bauch', .75), ('fass', .75), ('stiernacken', .6)])
def reg(n, g, s, f, **w): koepfe.KOEPFE[n] = koepfe.k(g, s, f, **w)
SE = dict(jung=1, lidform='normal', form='normal', brauen=0, braue='#a07c48', nase='fluegel', wimpern=0, ecken=0, kinn=0, falten=0, unter=.007, ringe=0, stirn=0)
SP = dict(form='normal', brauen=0, braue='#77736e', lidform='haengend', nase='knolle', falten=1, ecken='runter', kinn=0, unter=.010, ringe=1, stirn=0)
FE = dict(haut='#ecc7aa', lippe='#c98d7b', wange='#e2a58d', ringstark=.16, ring='#9b7a86'); FP = dict(haut='#d3a184', lippe='#9a5f55', wange='#c9826a', ringstark=.42, ring='#7c5560')
AE = dict(rp=.16, ri=.46, iris='#7d9db5', rand='#33465a'); AP = dict(rp=.15, ri=.42, iris='#6f7a52', rand='#2b2f20')
for n in ('hp.emil', 'hp.halbemil'): reg(n, _emil, SE, FE, augen=AE)
for n in ('hp.papa', 'hp.kopie'): reg(n, _papa, SP, FP, augen=AP)
ME, MP = dict(gender=1, age=.385, muscle=.40, weight=.30, height=.50), dict(gender=1, age=.70, muscle=.60, weight=.88, height=.60)

# ------------------------------------------------------------ Emil
def stoppelhaar(f, farben=('#dcbd88', '#d3b27c', '#e2c696', '#caa872')):
    """helles kurzes Haar aus einzelnen Bueschelchen mit Wirbel hinten rechts, vorn eine aufstehende Ecke"""
    K = kform(f); S = K.skal; rng = np.random.default_rng(18); L = []; wi = K.richt(D(205), D(62))
    ans = lambda a: np.interp(abs((a + 180) % 360 - 180), [0, 22, 40, 52, 62, 74, 86, 97, 110, 128, 150, 180], [40, 39, 35, 22, 6, -5, -10, 4, -4, -24, -35, -37]) + 1.6*np.sin(a*.31) + 1.1*np.sin(a*.83 + 1)
    na, ne = 100, 16; G = []; T = []
    dick = lambda a, e: .05 + .11*np.clip((e - ans(a))/26, 0, 1)**.7 + .07*np.clip((e - 30)/50, 0, 1)
    for i in range(na):
        a = 360*i/na; e0 = ans(a)
        for j in range(ne + 1): e = e0 + (90 - e0)*j/ne; G.append(K.p(D(a), D(e), dick(a, e)*.62*min(1, j/2 + .04)))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    qh = np.tile(np.clip((np.arange(ne + 1) - .6)/3.4, 0, 1), na)[:, None]; L.append((np.array(G), np.array(T), hexc('#e6bf9c')*(1 - qh) + hexc('#cfae76')*qh)); g = np.pi*(3 - np.sqrt(5)); n = 2100
    for i in range(n + 1500):   # dazu ein dichter, kurzer Kranz am Haaransatz
        e = np.degrees(np.arcsin(1 - 1.70*(i + .5)/n)) if i < n else 0; a = np.degrees(i*g) % 360
        if i >= n: e = ans(a) + 1 + 15*rng.random()**1.2
        da = e - ans(a)
        if da < .8: continue
        nn = K.richt(D(a), D(e)); r = nn - wi*(nn @ wi); rl = np.linalg.norm(r); r = r/max(rl, 1e-6); tw = np.cross(wi, nn); tw /= max(np.linalg.norm(tw), 1e-6); w = np.arccos(np.clip(nn @ wi, -1, 1)); dr = r*(.35 + .65*min(1, w/1.0)) + tw*(1.1*np.exp(-(w/.55)**2) + .12); v0 = abs((a + 180) % 360 - 180)
        if v0 < 48 and e < 62: dr = dr*.35 + np.array([.25*np.sign(np.sin(D(a)) + .3), .95, .55])*(.8 + .5*(-10 < (a + 180) % 360 - 180 < 35))
        dr = dr - nn*(dr @ nn)*.75; dr /= max(np.linalg.norm(dr), 1e-6); dr += rng.normal(0, .10, 3); l = rng.uniform(.14, .23)*(1 if i < n else .72)*S*np.clip(.45 + da/28, .45, 1.15)*(1.25 if v0 < 40 and e < 55 else 1); p = K.p(D(a), D(e), dick(a, e)*.45); m = 6; q = np.linspace(0, 1, m)
        P = p + np.outer(q*l, dr) + np.outer(np.sin(q*2.4)*l*.27, nn); fb = farben[int(rng.integers(len(farben)))]; hb = rng.uniform(.95, 1.04)
        for k in range(6):   # ein Bueschel: feine Haare, unten auseinander, oben zusammen
            o = tw*rng.normal(0, .030) + np.cross(tw, nn)*rng.normal(0, .030); lk = rng.uniform(.72, 1.06); K6 = P[0] + (P - P[0])*lk + np.outer(1 - .55*q, o*S) + np.outer(q**2, rng.normal(0, .010*S, 3)); v, t, c = rohr(K6, np.interp(q, [0, .3, .75, 1], [.8, 1, .7, .15])*.0085*S*np.clip(.5 + da/20, .5, 1), fb, 3); L.append((v, t, np.clip(c*hb*rng.uniform(.95, 1.05)*np.repeat(np.interp(q, [0, .4, 1], [.90, 1.0, 1.06]), 3)[:, None], 0, 1)))
    V, T, C = viele(L); f.dazu('haare', Teil(V, T, np.clip(C, 0, 1), np.tile(f.nur('Head'), (len(V), 1)), kante=0))
def mitte_w(f, y): hy, ny = f.g('Hips')[1], f.g('Neck')[1]; w = np.clip((y - hy)/(ny - hy), 0, 1)[:, None]; return np.where(w < .33, f.nur('Hips')*(1 - w*3) + f.nur('Spine')*w*3, np.where(w < .66, f.nur('Spine')*(2 - w*3) + f.nur('Spine1')*(w*3 - 1), f.nur('Spine1')*(3 - 3*w) + f.nur('Spine2')*(3*w - 2)))
PJ, PJ2, PASP = '#efe6d3', '#a5483f', '#f3ecdd'; PH = '#a5483f'   # Oberteil hell (rote Streifen malt web/muster-halbpapa.js), Kragen und Hose rot
def huelle(P, cx, cz, yo, yu, ab, m=56, dy=.12, eng=.012, zu=1.6, rand=None):
    """Stoff faellt gerade: groesster Halbmesser je Richtung laeuft von oben nach unten weiter, Mulden werden ueberspannt. Gibt neue Punkte zurueck."""
    ys = np.arange(yo, yu - dy, -dy); th = np.arctan2(P[:, 0] - cx(P[:, 1]), P[:, 2] - cz(P[:, 1])); R = np.hypot(P[:, 0] - cx(P[:, 1]), P[:, 2] - cz(P[:, 1])); E = np.zeros((len(ys), m)); tb = np.arange(m)*2*np.pi/m - np.pi
    for i, y in enumerate(ys):
        k = abs(P[:, 1] - y) < dy
        if k.any(): d = abs((th[k][:, None] - tb[None] + np.pi) % (2*np.pi) - np.pi); E[i] = np.where(d < .10, R[k][:, None], 0).max(0)
        for j in np.where(E[i] == 0)[0]: q = [E[i, (j + s_*z) % m] for z in range(1, m//2) for s_ in (1, -1) if E[i, (j + s_*z) % m] > 0]; E[i, j] = q[0] if q else 0
        z = np.arange(m)[:, None]; w = (z - z.T)*2*np.pi/m; n_ = np.cos(w); ku = np.where(n_ > .25, 0, 0); X = E[i]*np.sin(tb); Z = E[i]*np.cos(tb)   # Stuetzlinie: spannt Mulden wie Stoff
        h = (X[None]*np.sin(tb)[:, None] + Z[None]*np.cos(tb)[:, None]).max(1); E[i] = np.maximum(E[i], (h[None]/np.maximum(np.cos((tb[:, None] - tb[None] + np.pi) % (2*np.pi) - np.pi), .05)).min(1))
        if i: E[i] = np.maximum(E[i], E[i-1] - eng)
    for _ in range(3): E = .5*E + .25*(np.roll(E, 1, 1) + np.roll(E, -1, 1)); G_ = E.copy(); G_[1:-1] = .5*E[1:-1] + .25*(E[2:] + E[:-2]); E = G_
    yi = np.clip((yo - P[:, 1])/dy, 0, len(ys) - 1.001); i0 = yi.astype(int); fy = yi - i0; ti = ((th + np.pi)/(2*np.pi)*m) % m; j0 = ti.astype(int) % m; ft = ti - ti.astype(int); j1 = (j0 + 1) % m
    i1 = np.minimum(i0 + 1, len(ys) - 1); r_ = (E[i0, j0]*(1 - ft) + E[i0, j1]*ft)*(1 - fy) + (E[i1, j0]*(1 - ft) + E[i1, j1]*ft)*fy + ab; w = np.clip((yo - P[:, 1])/zu, 0, 1); w = w*w*(3 - 2*w); r2 = R*(1 - w) + np.maximum(R, r_)*w; Q = P.copy(); Q[:, 0] = cx(P[:, 1]) + np.sin(th)*r2; Q[:, 2] = cz(P[:, 1]) + np.cos(th)*r2; return Q
def armteil(f, P):
    """(Anteil Arm 0..1, Lauf ab Schulter, Abstand zur Achse, Achspunkt) fuer beide Arme, Achse Schulter - Ellbogen - Hand"""
    a, e, h = f.g('LeftArm'), f.g('LeftForeArm'), f.g('LeftHand'); Q = np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1); B = []
    for u, v, o in ((a, e, 0), (e, h + (h - e)*.3, np.linalg.norm(e - a))): d = v - u; L = np.linalg.norm(d); d = d/L; l = np.clip((Q - u) @ d, 0 if o else -9, L); p = u + l[:, None]*d; B.append((np.linalg.norm(Q - p, axis=1), l + o, p))
    k = B[0][0] < B[1][0]; ab = np.where(k, B[0][0], B[1][0]); lauf = np.where(k, B[0][1], B[1][1]); p = np.where(k[:, None], B[0][2], B[1][2]); w = np.clip((lauf - .55)/.55, 0, 1)*np.clip((1.02 - ab)/.25, 0, 1); return w*w*(3 - 2*w), lauf, ab, p
def lose(f, P, hose):
    """dicker, weiter Baumwollstoff statt zweiter Haut"""
    hy = f.g('Hips')[1]; null = lambda y: 0*y; mz = .02
    if hose:
        T = huelle(P, null, lambda y: 0*y + mz, hy + .7, hy - 2.4, .02, zu=.5); Q = P.copy(); kn = [f.g(k) for k in ('LeftUpLeg', 'LeftLeg', 'LeftFoot')]; yy = [k[1] for k in kn][::-1]
        for s_ in (1, -1):
            m = P[:, 0]*s_ > 0; cx = lambda y: s_*np.interp(y, yy, [k[0] for k in kn][::-1]); cz = lambda y: np.interp(y, yy, [k[2] - .02 for k in kn][::-1]); q = huelle(P[m], cx, cz, hy - 1.15, f.V[:, 1].min(), .02, eng=.016, zu=.9); q[:, 0] = s_*np.maximum(q[:, 0]*s_, np.minimum(P[m][:, 0]*s_, .06)); Q[m] = q
        w = np.clip((hy - .9 - P[:, 1])/.9, 0, 1)[:, None]; w = w*w*(3 - 2*w); T = T*(1 - w) + Q*w; T[:, 0] = np.where(P[:, 1] < hy - 1.3, np.sign(P[:, 0])*np.maximum(abs(T[:, 0]), np.minimum(abs(P[:, 0]), .06)), T[:, 0]); return T
    w, lauf, ab, p = armteil(f, P); ru = w < .5; T = P.copy(); T[ru] = huelle(P[ru], null, lambda y: 0*y + mz, 4.55, hy - 1.3, .04, eng=.016, zu=1.3); Q = np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1); so = np.interp(lauf, [.6, 1.6, 2.6, 4.6], [.62, .66, .62, .56]); r_ = np.sqrt(ab**2 + 1e-6); zi = .5*(r_ + so + np.sqrt((r_ - so)**2 + .02)); A = p + (Q - p)/r_[:, None]*zi[:, None]; A[:, 0] *= np.sign(P[:, 0]); w = w[:, None]; return T*(1 - w) + A*w
def schlafanzug(f):
    """blauer Schlafanzug: weite Hose, Hemd mit Knopfleiste, weisse Paspel an Kragen, Leiste, Tasche, Aermel und Bein"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; b = f.V[:, 1].min(); ha, el = f.g('LeftHand'), f.g('LeftForeArm'); ax = ha - el; Lg = np.linalg.norm(ax); ax /= Lg; sx = abs(f.g('LeftArm')[0]); pas = hexc(PASP)
    ar = lambda P: (np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - el) @ ax; aw = lambda P: np.linalg.norm(np.cross(np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - el, ax), axis=1)
    h = stoffz(f, lambda V: mn(ab_(f, 'Hips', 'UpLeg', 'Leg', 'Foot', 'Spine', ab=.4), hy + .75 - V[:, 1], V[:, 1] - b - .82), lambda P: .13 + .16*np.clip((hy - .4 - P[:, 1])/3, 0, 1), PH, n=2, gl=8, dick=.08, form=lambda P: lose(f, P, 1), polster=lambda P, N: .045*np.sin(np.arctan2(P[:, 2], abs(P[:, 0]) - 1.4)*5 + .5*np.sin(P[:, 1]*1.3))*np.clip((hy - 1 - P[:, 1])/3, 0, 1) + .022*np.sin(P[:, 1]*2.6 + 2*np.sin(P[:, 0]*2 + P[:, 2]*2)) + .04*np.sin(P[:, 1]*8 + 3*P[:, 2])*np.exp(-((P[:, 1] - b - 1.2)/.6)**2) + .035*np.sin(P[:, 1]*9)*np.exp(-((P[:, 1] - b - 5.0)/.45)**2))
    def j(V): a = ab_(f, 'ForeArm', 'Hand', ab=.4) > 0; vo = V[:, 2] > mz + .1; return mn(ab_(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', 'UpLeg', 'Hand', ab=.4), V[:, 1] - hy + .84, np.where(a, Lg - .10 - ar(V), 9), (np.sqrt((V[:, 0]/.60)**2 + (np.clip(ny + .20 - V[:, 1], 0, 9)/np.where(vo, .95, .24))**2) - 1)*.5)
    vorn = lambda P: (P[:, 2] > mz + .1) & (aw(P) > .75); ta = lambda P: np.maximum(abs(P[:, 0] - .62)/.33, abs(P[:, 1] - (ny - 1.55))/.36)
    q = stoffz(f, j, lambda P: .15 + .11*np.clip((hy + 1.4 - P[:, 1])/2, 0, 1), PJ, n=2, gl=8, dick=.07, form=lambda P: lose(f, P, 0), polster=lambda P, N: (.055*np.sin(np.arctan2(P[:, 0], P[:, 2])*9 + 1.2*np.sin(P[:, 1]*.9))*np.clip((ny - 1.6 - P[:, 1])/3, 0, 1)*(armteil(f, P)[0] < .5) + .020*np.sin(P[:, 1]*3.1 + 2.2*np.sin(P[:, 0]*2.6))) + np.where(aw(P) < .8, .034*np.sin(ar(P)*7 + 1.7*np.sin(P[:, 1]*4))*np.exp(-(ar(P)/.9)**2), 0) + .022*np.exp(-((P[:, 0] - .02)/.10)**8)*vorn(P) + .022*(ta(P) < 1)*vorn(P))
    P = q.V; W = lambda m, c=pas: q.C.__setitem__(m, c); W(vorn(P) & (abs(P[:, 0] - .15) < .016)); band = rohr([aussen(f, x_, ny - 1.24, 1, .004, [q]) for x_ in np.linspace(.31, .93, 14)], .030, PASP, 6); f.dazu('paspel', Teil(*band, np.tile(f.nur('Spine2')*.7 + f.nur('Spine1')*.3, (len(band[0]), 1)), kante=.3))
    knopf = lambda p, r, fa: [np.array(q_) if i else q_ + p for i, q_ in enumerate(dreh([(0, .010), (r*.55, .010), (r*.62, .022), (r*.95, .020), (r, 0), (r, -.03)], 18, farbe=fa, rot=rotx(90)))]
    V, T, C = viele([tuple(knopf(aussen(f, .02, y, 1, .012, [q]), .052, '#e9e4d6')) for y in np.arange(hy - .45, ny - .85, .62)]); f.dazu('knoepfe', Teil(V, T, C, mitte_w(f, V[:, 1]), kante=.35))
    # Umlegekragen mit Paspel
    def blatt(umr, s_, n=24, m=7):
        A, B_ = [kurve(np.array(z, float), n) for z in umr]; V = np.array([aussen(f, s_*(A[i]*(1 - k/m) + B_[i]*k/m)[0], (A[i]*(1 - k/m) + B_[i]*k/m)[1], 1, .035 + .02*np.sin(np.pi*k/m), [q]) for i in range(n) for k in range(m + 1)]).reshape(n, m + 1, 3); T = []
        for _ in range(8): Z = V.copy(); V[1:-1] = .5*Z[1:-1] + .25*(Z[2:] + Z[:-2]); Z = V.copy(); V[:, 1:-1] = .5*Z[:, 1:-1] + .25*(Z[:, 2:] + Z[:, :-2])
        for i in range(n - 1):
            for k in range(m): a, b = i*(m+1) + k, (i+1)*(m+1) + k; T += [(a, a+1, b), (a+1, b+1, b)] if s_ < 0 else [(a, b, a+1), (a+1, b, b+1)]
        return V.reshape(-1, 3), np.array(T), np.array([pas if k >= m - 1 or i in (0, n - 1) else hexc(PJ2) for i in range(n) for k in range(m + 1)])
    V, T, C = viele([blatt([[(.05, ny - .74), (.22, ny - .44), (.40, ny - .14), (.50, ny + .12)], [(.34, ny - 1.02), (.56, ny - .70), (.70, ny - .34), (.72, ny + .04)]], s_) for s_ in (1, -1)]); f.dazu('revers', Teil(V, T, C, np.tile(f.nur('Spine2'), (len(V), 1)), kante=.7))
    kragenring(f, PJ2, h=.12, auf=40, r0=.58, r1=.68)
def ohrmuschel(f):
    """Rinnen der Ohrmuschel dunkler, Rand und Laeppchen heller: das Ohr ist auch von der Seite ein Ohr"""
    T = koerper(); X = f.V; ix = [i for i in range(len(X)) if False]; m = np.zeros(len(X), bool)
    for s_ in (1, -1): p = lappen(f, s_); K = kform(f); m |= (np.linalg.norm((X - p - [0, .42, -.12])*[.8, .85, 1.0], axis=1) < .62) & (X[:, 0]*s_ > abs(p[0]) - .28) & np.isin(np.arange(len(X)), np.unique(T))
    G = glatt(X, T, 6, .6); k = ((G - X)*f.Nk).sum(1); q = k[m]; a = np.percentile(q, 92) + 1e-9; w = np.clip(k/a, 0, 1)*m; h = np.clip(-k/a, 0, 1)*m; print('Ohr', m.sum(), a); C = f.hautfarbe; f.hautfarbe = np.clip(C*(1 - w[:, None]*np.array([.34, .46, .46]))*(1 + .05*h[:, None]), 0, 1)
def emilgrund(id_):
    f = Figur(dict(id=id_, name='Emil', kopf=1.04, makro=ME, farben=dict())); zarte_striche(f, '#8a5544').augen().mund(zahn='#f3eee0'); stoppelhaar(f); brauenhaar(f, [(.10, 7.545), (.22, 7.595), (.36, 7.61), (.50, 7.54)], ['#a5824c', '#b8965e', '#8f6e3e'], n=300, lang=.066, dick=.0036)
    p = lappen(f, 1); f.an('Head', kugel(p + np.array([.045, .10, .015]), .030, '#4a2a1e', 8, (1, 1, .8)), name='leberfleck', kante=0)   # Leberfleck am linken Ohr
    ohrmuschel(f); schlafanzug(f); return f

# ------------------------------------------------------------ Papa
def overall(f, fleck=1):
    """blauer Arbeitsoverall: ein Stueck, Reissverschluss, Kragen, Brusttaschen, Guertelbund, Kniepolster, Oelfleck in Herzform auf der Brusttasche (fleck = Seite)"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; b = f.V[:, 1].min(); ha, el = f.g('LeftHand'), f.g('LeftForeArm'); ax = ha - el; Lg = np.linalg.norm(ax); ax /= Lg; F = '#34506f'
    ar = lambda P: (np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - el) @ ax; aw = lambda P: np.linalg.norm(np.cross(np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - el, ax), axis=1)
    def j(V): a = ab_(f, 'ForeArm', 'Hand', ab=.4) > 0; vo = V[:, 2] > mz + .1; return mn(ab_(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', 'UpLeg', 'Leg', 'Foot', 'Hand', ab=.4), V[:, 1] - b - .75, np.where(a, Lg - .12 - ar(V), 9), (np.sqrt((V[:, 0]/.70)**2 + (np.clip(ny + .24 - V[:, 1], 0, 9)/np.where(vo, .72, .26))**2) - 1)*.5)
    vorn = lambda P: (P[:, 2] > mz + .1) & (aw(P) > .95) & (P[:, 1] > hy); tx, ty = .86, ny - 1.70; ta = lambda P: np.maximum(abs(abs(P[:, 0]) - tx)/.40, abs(P[:, 1] - ty)/.46); bund = lambda P: np.exp(-((P[:, 1] - hy - .55)/.20)**6)*(aw(P) > .95)*(abs(P[:, 0]) < 3)
    kn = lambda P: np.maximum(abs(abs(P[:, 0]) - abs(f.g('LeftLeg')[0]))/.52, abs(P[:, 1] - f.g('LeftLeg')[1])/.80); knv = lambda P: (kn(P) < 1) & (P[:, 2] > f.g('LeftLeg')[2])
    q = stoffz(f, j, lambda P: .17 + .10*np.clip((hy - 1 - P[:, 1])/3, 0, 1), F, n=2, gl=7, dick=.09, polster=lambda P, N: .030*np.sin(P[:, 1]*3.3 + 2.1*np.sin(P[:, 0]*2.2)) + np.where(aw(P) < .95, .040*np.sin(ar(P)*6.4 + 1.7*np.sin(P[:, 1]*4))*np.exp(-(ar(P)/1.)**2), 0) + .035*(ta(P) < 1)*vorn(P) - .03*bund(P) + .03*knv(P) + .05*np.sin(P[:, 1]*7 + P[:, 2]*2)*np.exp(-((P[:, 1] - b - 1.3)/.5)**2),
        ton=lambda P: (1 - .24*bund(P))*(1 - .34*((abs(ta(P) - 1) < .07) & vorn(P)))*(1 - .30*((abs(ta(P)*1 - .97) < .04) & vorn(P)))*(1 - .18*knv(P))*(1 - .30*((abs(kn(P) - 1) < .05) & (P[:, 2] > 0)))*(1 - .3*vorn(P)*(abs(P[:, 1] - (ty + .30)) < .018)*(ta(P) < 1))*(1 - .10*np.clip(np.sin(P[:, 0]*3.1 + 1)*np.sin(P[:, 1]*2.3), 0, 1)))
    w = np.linspace(0, 2*np.pi, 57)[:-1]; hx, hy_ = 16*np.sin(w)**3/17, (13*np.cos(w) - 5*np.cos(2*w) - 2*np.cos(3*w) - np.cos(4*w))/17; FL = []
    for gr, fa, he in ((1.22, '#243a54', .012), (1.0, '#0e0f14', .022)):
        V = [aussen(f, fleck*tx, ty - .10, 1, he, [q])]; T = []; nr = 5
        for k in range(1, nr + 1):
            for a, b_ in zip(hx, hy_): V.append(aussen(f, fleck*tx + a*.27*gr*k/nr*(1 + .05*np.sin(a*9 + b_*7)*(gr > 1)), ty - .10 + b_*.27*gr*k/nr, 1, he, [q]))
        for i in range(56): T.append((0, 1 + (i + 1) % 56, 1 + i)); T += [z for k in range(nr - 1) for z in ((1 + k*56 + i, 1 + k*56 + (i + 1) % 56, 57 + k*56 + i), (1 + k*56 + (i + 1) % 56, 57 + k*56 + (i + 1) % 56, 57 + k*56 + i))]
        FL.append((np.array(V), np.array(T), np.tile(hexc(fa), (len(V), 1))))
    V, T, C = viele(FL); f.dazu('oelfleck', Teil(V, T, C, np.tile(f.nur('Spine2'), (len(V), 1)), kante=0)); f.herz = [fleck*tx, ty]
    L = []; ys = np.arange(hy + .15, ny - .62, .075); Z = [aussen(f, 0, y_, 1, .006, [q]) for y_ in ys]
    for i, z in enumerate(Z): L.append(quader(.046, .036, .03, z + [(.016 if i % 2 else -.016), 0, 0], '#a8a49a'))
    L += [quader(.09, .12, .05, Z[-1] + [0, .02, .02], '#8b877c'), quader(.036, .17, .02, Z[-1] + [0, -.12, .045], '#c9c4b6')]
    for s_ in (1, -1): L.append(kugel(aussen(f, s_*tx, ty + .32, 1, .01, [q]), .045, '#b8b3a5', 7, (1, 1, .5)))
    V, T, C = viele(L); f.dazu('verschluss', Teil(V, T, C, mitte_w(f, V[:, 1]), kante=.3)); kragenring(f, '#2c4560', h=.46, auf=22, r0=.76, r1=.96); return q
def brille(f):
    """dicke schwarze Hornbrille, linker Buegel mit Klebeband geflickt"""
    c = [f.J['Auge_L'][0], f.J['Auge_R'][0]]; L = []; hb = np.unique(koerper()); K = f.V[hb]; ohr = [K[(K[:, 0]*s > .5) & (abs(K[:, 1] - c[0][1]) < .35)] for s in (1, -1)]
    zv = max(K[(np.hypot(K[:, 0] - a*c[0][0] + 0, K[:, 1] - c[0][1] + b) < .10)][:, 2].max() for a in (1,) for b in (0, .22, -.10)) + .11; R = np.array([.335, .285]); Gl = []; f.gl = []
    for s, e in zip((1, -1), c):
        m = np.array([e[0]*1.06, e[1] - .06, zv]); w = np.linspace(0, 2*np.pi, 49); ex = 2/2.8; X = np.stack([np.sign(np.cos(w))*abs(np.cos(w))**ex*R[0], np.sign(np.sin(w))*abs(np.sin(w))**ex*R[1], -.16*(np.cos(w)*s > 0)*abs(np.cos(w))**2.2], 1) + m; L.append(rohr(X, .046, '#17161a', 8)); f.gl.append(m)
        o = ohr[0 if s > 0 else 1]; oh = o[np.argmax(o[:, 0]*s)]; a = m + np.array([s*R[0], .08, -.16]); br = abs(oh[0]) - .02; oz = oh[2] + .12; B = [a, a + [s*.03, .02, -.12], np.array([s*max(br, abs(a[0]) + .02), a[1] + .02, (a[2] + oz)/2]), np.array([s*br, a[1], oz]), np.array([s*(br - .06), a[1] - .22, oz - .20])]; KB = kurve(np.array(B), 26); L.append(rohr(KB, .034, '#17161a', 7))
        if s > 0: k = KB[4:8]; L += [rohr(k, .058, '#d8d2bd', 8), rohr(kurve(np.array(KB[5:7]), 5) + [0, 0, .0], .064, '#c9c1a8', 8)]
        t = [m*1]; Gl.append((np.vstack([[m], X[:-1]]), np.array([(0, 1 + i, 1 + (i + 1) % 48) for i in range(48)]), np.tile(hexc('#cfe0ea'), (49, 1))))
    a, b_ = f.gl; L.append(rohr(kurve(np.array([b_ + [R[0] - .01, .05, 0], [0, (a[1] + .12), zv + .03], a - [R[0] - .01, -.05, 0]]), 9), .042, '#17161a', 8)); f.an('Head', viele(L), name='brille', kante=.8); V, T, C = viele(Gl); f.dazu('glaeser', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), art='glas', kante=0))
def glatze(f):
    """Sonnenflecken auf der Kopfhaut, grauer Schatten der rasierten Seiten, Beule an der Stirn"""
    rng = np.random.default_rng(49); K = kform(f); B = np.unique(koerper()); C = f.hautfarbe; Q = f.V - K.c; r = np.linalg.norm(Q, axis=1); d = Q/np.maximum(r, 1e-6)[:, None]; e = np.degrees(np.arcsin(np.clip(d[:, 1], -1, 1))); a = np.degrees(np.arctan2(d[:, 0], d[:, 2])); kopf = f.W0[:, f.names.index('mixamorig:Head')] > .6
    s = np.clip((abs(a) - 72)/14, 0, 1)*np.clip((44 - e)/16, 0, 1)*np.clip((e + 44)/8, 0, 1)*kopf*(np.linalg.norm(f.V[:, [1]] - lappen(f, 1)[1], axis=1) > .0); f.hautfarbe = C*(1 - .42*s[:, None]) + hexc('#77726e')*.42*s[:, None]
    p = K.richt(D(5), D(34)); w = np.exp(-(np.arccos(np.clip(d @ p, -1, 1))/D(9.5))**2)*kopf; f.V = f.V + d*(w*.17)[:, None]; f.hautfarbe = f.hautfarbe*(1 - .50*w[:, None]) + hexc('#8d4a5c')*.50*w[:, None]; f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen()
    L = []   # kurzer grauer Haarkranz: feine Stoppeln an Seiten und Hinterkopf
    for i in range(2100):
        z = rng.uniform(78, 180)*rng.choice([-1, 1]); e_ = rng.uniform(-38, 34 - 10*np.exp(-((abs(z) - 80)/12)**2)); 
        if abs(z) < 108 and e_ < 4: continue
        n = K.richt(D(z), D(e_)); p = K.p(D(z), D(e_), .0); t = np.array([0, -1., -.5*np.cos(D(z))*0 - .4]); t -= n*(t @ n); t /= np.linalg.norm(t); l = rng.uniform(.05, .09); v, T, c = rohr(np.array([p, p + n*.022 + t*l*.5, p + n*.028 + t*l]), [.010, .011, .002], ['#8b8782', '#a19d97', '#75716c'][i % 3], 4); L.append((v, T, c))
    V, T, C = viele(L); f.dazu('haare', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), kante=0))
def papagrund(id_, fleck=1):
    f = Figur(dict(id=id_, name='Papa', kopf=1.03, makro=MP, farben=dict())); zarte_striche(f, '#5d382c').augen().mund(zahn='#d9ceb0'); glatze(f); schnauz(f, ['#8f8b86', '#a7a39d', '#77736e', '#bdb9b2'], n=230)
    brauenhaar(f, [(.08, 7.53), (.22, 7.585), (.37, 7.60), (.53, 7.50)], ['#7d7973', '#98948d', '#66625d'], n=120, lang=.085, dick=.0072); brille(f); ohrmuschel(f); overall(f, fleck); f.kleid('shoes05', ['#2a2320']); return f

# ------------------------------------------------------------ Haelften: senkrecht durchgeschnitten, Schnittflaeche wie dunkles Fotopapier, darauf Reihen von Klammern
KLAMMER = ('klammer_a', 'klammer_b')
def riss(f, seite, a1=74):
    """Mimik 'riss': die Mundspalte laeuft um die Wange bis zum Ohr; dazu eine lange Reihe spitzer Zaehne, die erst dann frei liegt"""
    K = kform(f); V = f.V; B = base()[0]; mw = V[np.argmin(np.linalg.norm(B - [.27, 6.61, 1.30], axis=1) + 9*(~np.isin(np.arange(len(B)), koerper())))]; ym = mw[1]; Q = V - K.c; a = np.degrees(np.arctan2(abs(Q[:, 0]), Q[:, 2])); a0 = np.degrees(np.arctan2(abs(mw[0]), mw[2] - K.c[2])); am = 108; da = (a1 - a0)*np.where(a < a0, a/a0, np.clip((am - a)/(am - a0), 0, 1)); w = np.exp(-((V[:, 1] - ym)/.26)**2)*(Q[:, 2] > -.35)*(f.W0[:, f.names.index('mixamorig:Head')] > .5)
    da = da*w; r0 = np.hypot(Q[:, 0], Q[:, 2]); hb = np.unique(koerper()); hb = hb[abs(V[hb, 1] - ym) < .16]; aa = a[hb]; rr = np.array([np.max(r0[hb][abs(aa - z) < 7]) if (abs(aa - z) < 7).any() else 0 for z in np.arange(0, 125, 3)]); rs = lambda z: np.interp(z, np.arange(0, 125, 3), rr); a2 = a + da; r = r0*rs(a2)/np.maximum(rs(a), 1e-6); s = np.sign(Q[:, 0]); d = np.stack([s*np.sin(D(a2))*r - Q[:, 0], .10*np.clip((a2 - a0)/(a1 - a0), 0, 1)*w, np.cos(D(a2))*r - Q[:, 2]], 1); d[w < .02] = 0; f.M['riss'] = d
    k = f.M['kiefer']; L = []; IX = []; rng = np.random.default_rng(4)   # echte Zahnreihen im Kiefer: Wurzel hinter der Haut im Zahnfleisch, Kronen nach hinten kleiner und spitzer, dahinter dunkler Rachen
    ww = np.linspace(a0*.80, a1 - 13, 13); pk = lambda z, R, y, F=1.0: np.array([seite*np.sin(D(z))*rs(z)*R + K.c[0], y, np.cos(D(z))*rs(z)*R + K.c[2]]); auf = lambda z: .10*(z - a0)/(a1 - a0)
    for ob in (1, -1):
        for i_, z in enumerate(ww):
            u = i_/12; br = (ww[1] - ww[0])*np.pi/180*rs(z)*.60*.56; l = (.25 if ob > 0 else .22)*(1 - .30*u)*rng.uniform(.88, 1.14); y = ym + auf(z)*.9 + ob*.115; g = np.array([0, .18, .45, .72, .92, 1.]); P = pk(z + rng.uniform(-.8, .8), .60, y) + np.outer(g, [0, -ob*l, 0]); br_ = br*np.array([.80, .95, 1.06, .92 - .25*u, .62 - .35*u, .16]); v, t, c = rohr(P, br_, '#d9d0ba', 8); rad = np.array([seite*np.sin(D(z)), 0, np.cos(D(z))]); m_ = np.repeat(P, 8, 0); v = m_ + (v - m_) - np.outer((v - m_) @ rad, rad)*.45; c = c*np.repeat(np.array([.62, .84, .97, 1., 1.02, .98]), 8)[:, None]*[1, rng.uniform(.965, 1), rng.uniform(.90, .98)]; L.append((v, t, np.clip(c, 0, 1))); IX += [ob]*len(v)
        zz = np.linspace(a0*.80, a1 - 11, 20); v, t, c = rohr(np.array([pk(z, .570, ym + auf(z)*.9 + ob*.150) for z in zz]), .050, '#4a1c20', 8); L.append((v, t, c)); IX += [ob]*len(v)
        v = np.array([pk(z, .52, ym + auf(z)*.9 + ob*h_) for z in zz for h_ in (.18, .0)]); t = [q_ for i_ in range(19) for q_ in ((2*i_, 2*i_ + 1, 2*i_ + 2), (2*i_ + 1, 2*i_ + 3, 2*i_ + 2))]; L.append((v, np.array(t + [q_[::-1] for q_ in t]), np.tile(hexc('#12060a'), (len(v), 1)))); IX += [ob]*len(v)
    v, t, c = viele(L); IX = np.array(IX); J = np.zeros_like(v); un = IX < 0; ki = k[(abs(V[:, 0]) < .2) & (abs(V[:, 1] - ym + .15) < .06)]; J[un] = ki[np.argmax(abs(ki[:, 1]))]*np.clip(1.0 - .62*np.abs(np.degrees(np.arctan2(abs(v[un, 0]), v[un, 2] - K.c[2]))/a1), 0, 1)[:, None]
    f.dazu('reisszahn', Teil(v, t, c, np.tile(f.nur('Head'), (len(v), 1)), {'kiefer': J, 'schrei': J*1.35, 'offen': J*.6, 'riss': (v - K.c)*[1, 0, 1]*.34}, kante=.22))

def halbieren(out, s):
    """out: [(Name, Teil, Zusatz)] in Metern; s = +1 behaelt x > 0. Haengt Schnittflaeche und Klammern an."""
    neu = []; SEG = []
    for nm, t, mx in out:
        ks = list(t.M); g = s*t.V[:, 0]
        if (g > 1e-4).all(): neu.append((nm, t, mx)); continue
        if (g < 1e-4).all(): continue
        kt = np.asarray(t.K) if hasattr(t, 'K') else None; A = [t.C, t.W, t.N, *[t.M[k] for k in ks]] + ([kt[:, None]] if kt is not None else []); nk = 1e-5; g = np.where(abs(g) < nk, nk, g); R = schnitt(t.V, np.asarray(t.T), g, *A)
        n = Teil(R[0], R[1], R[2], R[3], {k: R[5 + i] for i, k in enumerate(ks)}, R[4], t.art, t.kante)
        if kt is not None: n.K = R[-1][:, 0]
        neu.append((nm, n, mx))
        if nm in ('kopf', 'koerper') or nm.startswith('kleidung'):
            a = abs(n.V[:, 0]) < 4e-4; n.V[a, 0] = 0; e = np.vstack([n.T[:, [0, 1]], n.T[:, [1, 2]], n.T[:, [2, 0]]]); e = e[a[e].all(1)]; SEG.append((nm, n, e))
    boden = min(n.V[e, 1].min() for _, n, e in SEG if len(e)); oben = max(n.V[e, 1].max() for _, n, e in SEG if len(e)); kopfunten = [n.V[e, 1].min() for nm, n, e in SEG if nm == 'kopf' and len(e)]; ku = min(kopfunten) if kopfunten else oben
    ys = np.concatenate([np.arange(boden + .004, ku, .012), np.arange(ku, oben - .002, .0045), [oben - .0012]]); keys = sorted({k for _, n, _ in SEG for k in n.M}); P = []; W = []; M = {k: [] for k in keys}; C = []; T = []; Z = []; edge = hexc('#e9dfc6'); dk = hexc('#2a1d1b'); m = 12; rng = np.random.default_rng(6)
    def treffer(y):
        L = []
        for nm, n, e in SEG:
            if not len(e): continue
            ya, yb = n.V[e[:, 0], 1], n.V[e[:, 1], 1]; q = np.where((ya - y)*(yb - y) <= 0)[0]
            for i in q: a, b = e[i]; u = 0 if abs(yb[i] - ya[i]) < 1e-9 else (y - ya[i])/(yb[i] - ya[i]); L.append((n.V[a, 2]*(1 - u) + n.V[b, 2]*u, n, a, b, u))
        return L
    for y in ys:
        L = treffer(y)
        if len(L) < 2: continue
        lo, hi = min(L, key=lambda q: q[0]), max(L, key=lambda q: q[0])
        if hi[0] - lo[0] < .004: continue
        Z.append((y, lo, hi)); z0, z1 = lo[0], hi[0]; r = min(.0022, (z1 - z0)*.2); zz = np.r_[z0, z0 + r, z0 + r*1.15, np.linspace(z0 + r*1.3, z1 - r*1.3, m - 6), z1 - r*1.15, z1 - r, z1]
        def at(q, A): return A(q[1])[q[2]]*(1 - q[4]) + A(q[1])[q[3]]*q[4]
        w0, w1 = at(lo, lambda n: n.W), at(hi, lambda n: n.W); mm = {k: [at(q, lambda n: n.M[k]) if k in q[1].M else np.zeros(3) for q in (lo, hi)] for k in keys}
        for i, z in enumerate(zz): u = (z - z0)/(z1 - z0); P.append([0, y, z]); W.append(w0*(1 - u) + w1*u); [M[k].append(mm[k][0]*(1 - u)**1.5 + mm[k][1]*u**1.5) for k in keys]; C.append(edge if i < 2 or i >= len(zz) - 2 else dk*rng.uniform(.80, 1.15))
    P, W, C = np.array(P), np.array(W), np.array(C); M = {k: np.array(v) for k, v in M.items()}; q = m
    n_ = len(Z); q = len(P)//n_
    for i in range(n_ - 1):
        if Z[i+1][0] - Z[i][0] > .03: continue
        for j in range(q - 1): a, b = i*q + j, (i+1)*q + j; T += [(a, b, a+1), (a+1, b, b+1)] if s > 0 else [(a, a+1, b), (a+1, b+1, b)]
    for k in M: M[k][:, 0] = 0
    neu.append(('schnitt', Teil(P, np.array(T), C, W, M, np.tile([-s, 0, 0.], (len(P), 1)), kante=.8), {'art': 'stoff', 'kante': .8}))
    # Klammern: kleine Finger mit zwei Gelenken, Reihe um Reihe; klammer_a / klammer_b strecken abwechselnd
    KP, KT, KC, KW, KM, o = [], [], [], [], {k: [] for k in [*keys, *KLAMMER]}, 0; letzte = -9; reihe = 0
    for iz, (y, lo, hi) in enumerate(Z):
        kopf = y > ku - .02; ab = .0125 if kopf else .030
        if y - letzte < ab or y > oben - .008 or y < boden + .02: continue
        letzte = y; reihe += 1; z0, z1 = lo[0], hi[0]; L = z1 - z0; F = [.0065/L, 1 - .0065/L] if L > .03 else [.5]; nm = int(L/(.026 if kopf else .060)); F += list((np.arange(1, nm) + .5*(reihe % 2))/nm) if nm > 1 else []
        for fi, u in enumerate(F):
            if not .02 < u < .985: continue
            r_ = (.0026 if fi < 2 else .0021)*(1 if kopf else 1.7)*rng.uniform(.85, 1.15); l = r_*rng.uniform(8.5, 11.5); zi = 1 if u > .5 else -1; pt = np.array([0, y, z0 + L*u]); ne, na = 9, 6
            def fing(kr, sw):   # kr = Kruemmung je Gelenk, sw = seitlicher Schwung
                w = .15*zi; p = pt.copy(); X = [p.copy()]; ds = l/(ne - 1)
                for i in range(1, ne): w += zi*kr*(np.exp(-((i - 3)/1.1)**2) + np.exp(-((i - 6)/1.1)**2)); p = p + ds*np.array([-s*np.cos(w), sw, np.sin(w)]); X.append(p.copy())
                return np.array(X)
            rad = r_*np.array([1.25, 1.0, .95, 1.12, .90, .85, 1.0, .62, .10]); sw = rng.uniform(-.2, .2); A, kt, c = rohr(fing(.62, sw), rad, '#4a3532', na); A2, _, _ = rohr(fing(.10, sw*.5), rad, '#4a3532', na); c = c*np.repeat(np.array([.55, .8, 1, .8, 1.05, 1.1, .85, 1.6, 2.2]), na)[:, None]; g = 'klammer_a' if (reihe + fi) % 2 else 'klammer_b'; iv = iz*q + int(np.argmin(abs(P[iz*q:(iz+1)*q, 2] - pt[2])))
            KP.append(A); KT.append(kt + o); KC.append(np.clip(c, 0, 1)); KW.append(np.tile(W[iv], (len(A), 1))); o += len(A)
            for k in keys: KM[k].append(np.tile(M[k][iv], (len(A), 1)))
            for k in KLAMMER: KM[k].append(A2 - A if k == g else np.zeros_like(A))
    neu.append(('klammern', Teil(np.vstack(KP), np.vstack(KT), np.vstack(KC), np.vstack(KW), {k: np.vstack(v) for k, v in KM.items()}, kante=.35), {'art': 'stoff', 'kante': .35})); print('Klammern', len(KP), 'Schnittzeilen', n_); return neu
def halb(f, name, s):
    alt = figur.glb; figur.glb = lambda pfad, out, *a, **w: alt(pfad, halbieren(out, s), *a, **w)
    try: f.fertig(AUS + name + '.glb')
    finally: figur.glb = alt

def emil(): emilgrund('hp.emil').fertig(AUS + 'emil.glb')
def papa(): papagrund('hp.papa', -1).fertig(AUS + 'papa.glb')
def kopie():
    for n, s in (('kopieL', 1), ('kopieR', -1)): f = papagrund('hp.kopie', 1); riss(f, s); halb(f, n, s)
def halbemil():
    for n, s in (('halbemilL', 1), ('halbemilR', -1)): f = emilgrund('hp.halbemil'); riss(f, s); halb(f, n, s)
if __name__ == '__main__':
    for n in sys.argv[1:] or ['emil', 'papa', 'kopie', 'halbemil']: globals()[n](); print(n)
