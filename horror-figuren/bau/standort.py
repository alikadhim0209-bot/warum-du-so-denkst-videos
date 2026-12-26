"""Figuren fuer "Dein Mann teilt seinen Standort": Karin Brandt, die Kommissarin, Holger (Foto auf dem Aushang) und Holger als Wassersack.
Aufruf: MH_DATA=<ordner> python3 bau/standort.py [karin kommissarin holger sack ...]  ->  web/modelle/st-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import figur, koepfe
from scipy.spatial import cKDTree
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/st-'); D = np.radians
HK, HKO, HH = '#edc4a6', '#7d4f38', '#dba585'
koepfe.KOEPFE['st.karin'] = koepfe.k(dict(kopf=[('lang', .58), ('eckig', .15)], stirn=[('hoch', .22)], kiefer=[('lang', .10), ('kantig', .22)], augen=[('schlupf', .55), ('gross', .62)], nase=[('gerade', .8), ('schmal', .35), ('knolle', .16)], mund=[('breit', .15)], ohr=[('lang', .75)], wange=[('hoch', .7)], koerper=[('birne', .75), ('schwanenhals', .35)]),
    dict(jung=1, form='normal', brauen=.036, braue='#8a6d47', lidform='schlupf', nase='fluegel', wimpern=3, falten=0, ecken=1, kinn=0, unter=.009, ringe=0, stirn=0), dict(haut=HK, lippe='#b4635c', wange='#e2a48c', ringstark=0), augen=dict(rp=.13, ri=.45, iris='#8fd0c0', rand='#2f5f58'))
koepfe.KOEPFE['st.karin']['form']['mouth/mouth-lowerlip-volume-incr'] = 1.0; koepfe.KOEPFE['st.karin']['form']['mouth/mouth-lowerlip-height-incr'] = .55; koepfe.KOEPFE['st.karin']['form']['mouth/mouth-upperlip-height-decr'] = .35
koepfe.KOEPFE['st.kommissarin'] = koepfe.k(dict(kopf=[('breit', .95), ('flach', .55)], kiefer=[('breit', .85), ('grube', .9), ('kantig', .35)], augen=[('mittel', 1.15), ('weit', .25)], nase=[('breit', .5), ('haken', .22)], mund=[('klein', .55)], ohr=[('klein', .6), ('rund', .7)], wange=[('hoch', .45)], koerper=[('fass', .35), ('kurzhals', .6), ('kurzbeinig', .35)]),
    dict(form='normal', brauen=.058, braue='#4a4542', lidform='rund', nase='breit', falten=1, ecken=1, kinn='grube', unter=.010, ringe=0, stirn=1), dict(haut=HKO, lippe='#8f4a44', wange='#8f5640', ringstark=0), augen=dict(rp=.17, ri=.46, iris='#3b2214', weiss='#f4efe6'))
_hol = dict(kopf=[('rund', .95), ('birne', .4)], kiefer=[('doppel', .8), ('kurz', .3)], augen=[('mittel', 1.2), ('haengend', .45)], nase=[('knolle', .75)], mund=[('breit', .3)], ohr=[('rund', .5), ('abstehend', .35)], wange=[('pausbacken', 1.0)], koerper=[('bauch', 1.0), ('fass', .6)])
koepfe.KOEPFE['st.holger'] = koepfe.k(_hol, dict(form='bogen', brauen=.075, braue='#6b4a30', lidform='haengend', nase='knolle', falten=1, ecken='hoch', kinn='doppel', unter=.01, ringe=0, stirn=1), dict(haut=HH, lippe='#a9625a', wange='#d98870', ringstark=0), augen=dict(rp=.15, ri=.43, iris='#6b4a2c'))
_sack = {**_hol, 'wange': [('pausbacken', 2.1)], 'kiefer': [('doppel', 1.5)], 'koerper': [('bauch', 1.75), ('fass', .9), ('stiernacken', 1.1)], 'augen': [('riesig', 1.0), ('haengend', .5)], 'mund': [('breit', .5), ('voll', .4)]}
koepfe.KOEPFE['st.sack'] = koepfe.k(_sack, dict(form=None, brauen=0, nase=0, lid=0, unter=0, lidform='zart', falten=0, ecken=0, kinn=0, ringe=0, stirn=0), dict(haut='#b9b27a', lippe='#a29a6c', wange=None, ringstark=0, mund='#1c2418'))

def teile2(V, T, *A):
    """Eine Loop-Unterteilung: Punkte glatt, uebrige Werte linear."""
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, inv, cnt = np.unique(E, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); n = len(V); m = len(T); rand = cnt == 1
    opp = np.zeros((len(Eu), V.shape[1])); np.add.at(opp, inv, np.vstack([V[T[:, 2]], V[T[:, 0]], V[T[:, 1]]])); mid = (V[Eu[:, 0]] + V[Eu[:, 1]])/2; ne = np.where(rand[:, None], mid, mid*.75 + opp/8)
    deg = np.zeros(n); S = np.zeros_like(V); np.add.at(deg, Eu.ravel(), 1); np.add.at(S, Eu[:, 0], V[Eu[:, 1]]); np.add.at(S, Eu[:, 1], V[Eu[:, 0]]); b = np.where(deg == 3, 3/16, 3/(8*np.maximum(deg, 1))); P = V*(1 - deg*b)[:, None] + S*b[:, None]
    rb = np.unique(Eu[rand]); P[rb] = V[rb]; e = inv.reshape(3, m) + n; a, bb, c = T.T; x, y, z = e
    T2 = np.vstack([np.stack(q, 1) for q in ((a, x, z), (bb, y, x), (c, z, y), (x, y, z))]); return (np.vstack([P, ne]), T2, *[np.vstack([q, (q[Eu[:, 0]] + q[Eu[:, 1]])/2]) for q in A])

def kanten(T): return np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
def glatt(P, T, n, k=.5, fest=None):
    E = kanten(T); deg = np.zeros(len(P)); np.add.at(deg, E.ravel(), 1)
    for _ in range(n):
        A = np.zeros_like(P); np.add.at(A, E[:, 0], P[E[:, 1]]); np.add.at(A, E[:, 1], P[E[:, 0]]); Q = (1 - k)*P + k*A/np.maximum(deg, 1)[:, None]; P = Q if fest is None else np.where(fest[:, None], P, Q)
    return P

def stoff(f, maske, d, farbe, polster=None, ton=None, n=1, gl=5, kante=1., dick=.05, saum=None, weg=True, kuerzen=None, mu=None):
    """Kleidung mit Dicke: Koerperflaechen auswaehlen, fein unterteilen, aufblasen, glatte Saeume, umgeschlagene Kante. polster(P,N)->Hoehe (Steppnaehte)"""
    T0 = koerper(); ok = maske(f.V)[T0].all(1); T = T0[ok]; u, inv = np.unique(T, return_inverse=True); t = inv.reshape(-1, 3); P = f.V[u].copy(); W = f.W[u].copy()
    if weg: rand = np.zeros(len(f.V), bool); rand[T0[~ok].ravel()] = True; f.weg |= set(u[~rand[u]].tolist())
    P = P + normalen(P, t)*(d(P)[:, None] if callable(d) else d); P = glatt(P, t, gl)
    for _ in range(n): P, t, W = teile2(P, t, W)
    # Rand glaetten: der Saum folgt sonst dem groben Koerpernetz
    E, c = np.unique(np.sort(np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0, return_counts=True); R = E[c == 1]
    for _ in range(20):
        A = np.zeros_like(P); g = np.zeros(len(P)); np.add.at(A, R[:, 0], P[R[:, 1]]); np.add.at(A, R[:, 1], P[R[:, 0]]); np.add.at(g, R.ravel(), 1); m = g == 2; P[m] = .5*P[m] + .5*A[m]/2
    P = glatt(P, t, 2, .4); 
    if kuerzen: P = kuerzen(P)
    N = normalen(P, t); C = np.tile(hexc(farbe), (len(P), 1))
    if polster is not None: h = polster(P, N); P = P + N*h[:, None]; N = normalen(P, t)
    if ton is not None: C = np.clip(C*ton(P)[:, None], 0, 1)
    # Kante nach innen umschlagen
    ri = {}; 
    for a, b, c_ in t:
        for x, y in ((a, b), (b, c_), (c_, a)): ri[(x, y)] = 1
    RD = [(a, b) if (a, b) in ri else (b, a) for a, b in R.tolist()]; r = np.unique(R); ix = {q: i for i, q in enumerate(r)}; o = len(P); P2 = np.vstack([P, P[r] - N[r]*dick]); C2 = np.vstack([C, C[r]*.72]); W2 = np.vstack([W, W[r]]); t2 = [q for a, b in RD for q in ((b, a, o + ix[a]), (b, o + ix[a], o + ix[b]))]
    if saum: k = cKDTree(P[r]).query(P)[0]; C2[:o] = np.where((k < saum[1])[:, None], hexc(saum[0]), C2[:o])
    q = f.dazu('kleidung', Teil(P2, np.vstack([t, np.array(t2)]), C2, W2, kante=kante)); q.mu = mu; return q

def kugel(p, r, farbe, n=8, s=(1, 1, 1)):
    V = []; T = []
    for i in range(n + 1):
        for j in range(2*n): a, b = np.pi*i/n, np.pi*j/n; V.append(np.array([np.sin(a)*np.cos(b), np.cos(a), np.sin(a)*np.sin(b)])*r*np.array(s) + p)
    for i in range(n):
        for j in range(2*n): a, b = i*2*n + j, i*2*n + (j + 1) % (2*n); T += [(a, b, a + 2*n), (b, b + 2*n, a + 2*n)]
    return np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def rohr(P, r, farbe, m=8, zu=True, flach=1.):
    """Schlauch entlang einer Kurve; r Zahl oder Liste"""
    P = np.array(P, float); n = len(P); r = np.broadcast_to(r, n); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); u = np.cross(tg[0], [0, 0, 1.] if abs(tg[0][2]) < .9 else [0, 1., 0]); V = []; T = []
    for i in range(n):
        u = u - tg[i]*(u @ tg[i]); u /= np.linalg.norm(u); w = np.cross(tg[i], u)
        for j in range(m): a = 2*np.pi*j/m; V.append(P[i] + (u*np.cos(a)*flach + w*np.sin(a))*r[i])
    for i in range(n - 1):
        for j in range(m): a, b = i*m + j, i*m + (j + 1) % m; T += [(a, b, a + m), (b, b + m, a + m)]
    return np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def viele(L): V, T, C = [], [], []; o = 0; [(V.append(v), T.append(np.asarray(t) + o), C.append(c), o := o + len(v)) for v, t, c in L]; return np.vstack(V), np.vstack(T), np.vstack(C)
def kform(f):
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    return f.kf
def lappen(f, s): i = np.argmax(np.linalg.norm(target(f'ears/{"l" if s > 0 else "r"}-ear-lobe-incr'), axis=1)); return f.V[i]

# ------------------------------------------------------------ Karin
def karinhaar(f, farbe='#c3a878', grau='#cfcbc4'):
    """glatt nach hinten gekaemmt, tiefer Knoten, eine graue Straehne an der Schlaefe"""
    K = kform(f); S = K.skal; rng = np.random.default_rng(5); L = []; ri = lambda a, e: K.richt(D(a), D(e))
    ans = lambda a: np.interp(abs((a + 180) % 360 - 180), [0, 22, 38, 48, 58, 68, 78, 88, 98, 110, 125, 150, 180], [36, 34, 27, 15, 3, -9, -15, -13, -5, -14, -30, -36, -38])
    knot = K.p(D(180), D(-17), .30); G = []; na, ne = 96, 16; T = []
    for i in range(na):
        a = 360*i/na; e0 = ans(a)
        for j in range(ne + 1): e = e0 + (90 - e0)*j/ne; G.append(K.p(D(a), D(e), .045*min(1, j/3 + .10)))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    L.append((np.array(G), np.array(T), np.tile(hexc(farbe)*.86, (len(G), 1)))); ziel = ri(180, -17)
    for r in range(3):
        n = 74
        for i in range(n):
            a = 360*(i + .33*r)/n + rng.uniform(-1, 1); d = (a + 180) % 360 - 180; e = ans(a) + (r*5 if abs(d) < 120 else r*3) + rng.uniform(0, 1.5); p, q = ri(a, e), ziel; w = np.arccos(np.clip(p @ q, -1, 1))
            if w < .25: continue
            m = 22; P = []; N = []
            for u in np.linspace(0, .97, m):
                v = (np.sin((1-u)*w)*p + np.sin(u*w)*q)/np.sin(w); v /= np.linalg.norm(v); aa, ee = np.arctan2(v[0], v[2]), np.arcsin(v[1]); P.append(K.p(aa, ee, .034 + .014*r + .018*np.sin(np.pi*u)**.5 + .065*np.exp(-((abs((np.degrees(aa) + 180) % 360 - 180) - 66)/20)**2))); N.append(v)
            P, N = np.array(P), np.array(N); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); qv = np.cross(tg, N); qv /= np.linalg.norm(qv, axis=1, keepdims=True); u = np.linspace(0, 1, m); b = S*.082*np.interp(u, [0, .08, .3, .7, 1], [.25, .75, 1.1, .9, .45]); h = S*.026
            V = np.vstack([P - qv*b[:, None] - N*h*.6, P - qv*b[:, None]*.5 + N*h*.6, P + N*h, P + qv*b[:, None]*.5 + N*h*.6, P + qv*b[:, None] - N*h*.6]); t = [z for k in range(4) for j in range(m-1) for z in ((k*m+j, (k+1)*m+j, k*m+j+1), (k*m+j+1, (k+1)*m+j, (k+1)*m+j+1))]
            c = hexc(grau) if 50 < d < 66 and r > 0 else hexc(farbe)*rng.uniform(.88, 1.10); L.append((V, np.array(t), np.clip(np.tile(c, (5*m, 1)), 0, 1)))
    R = .335*S; c0 = knot + np.array([0, -.02, -.10])*S   # Knoten: Kugel, darum gewickelte Straehnen
    L.append(kugel(c0, R*.93, '#9c8256', 12, (1.08, .92, .78)))
    for k in range(9):
        for g in range(2): ph = 2*np.pi*(k/9 + .5*g); P = []; 
        P = [c0 + R*np.array([1.10*np.sin(w)*np.cos(ph + w*1.5), .95*np.sin(w)*np.sin(ph + w*1.5), -.86*np.cos(w)]) for w in np.linspace(.06, 1.75, 18)]; v, t, _ = rohr(P, np.interp(np.linspace(0, 1, 18), [0, .25, .8, 1], [.03, .075, .10, .05])*S, farbe, 7); L.append((v, t, np.tile(hexc(farbe)*rng.uniform(.88, 1.08), (len(v), 1))))
    V, T, C = viele(L); f.dazu('haare', Teil(V, T, np.clip(C, 0, 1), np.tile(f.nur('Head'), (len(V), 1)), kante=.30))

def gelenkband(f, farbe='#b3141c'):
    """rotes Haarband um das linke Handgelenk, mit kurzer Schleife"""
    h, a = f.g('LeftHand'), f.g('LeftForeArm'); ax = h - a; ax /= np.linalg.norm(ax); c = h - ax*.22; B = koerper(); u = np.unique(B); P = f.V[u]; m = (abs((P - c) @ ax) < .16) & (np.linalg.norm(P - c, axis=1) < .9); Q = P[m] - c; Q -= (Q @ ax)[:, None]*ax; e1 = np.cross(ax, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); w = np.arctan2(Q @ e2, Q @ e1); r = np.linalg.norm(Q, axis=1); X = []
    for k in range(37): z = 2*np.pi*k/36; d = abs((w - z + np.pi) % (2*np.pi) - np.pi); R = r[d < .5].max() + .075; X.append(c + (e1*np.cos(z) + e2*np.sin(z))*R)
    X = np.array(X); X = np.vstack([X[:-1], X[:1]]); L = [rohr(X, .055, farbe, 8)]; L += [rohr(X + ax*.085 + (X - c)*.02, .05, farbe, 8), rohr(X - ax*.085 + (X - c)*.0, .05, farbe, 8)]
    k0 = c + e1*(np.linalg.norm(X[0] - c) + .05)*0 + (X[27] - c)*1.06; aus_ = (X[27] - c)/np.linalg.norm(X[27] - c); quer = np.cross(ax, aus_); L.append(kugel(k0, .10, farbe, 6))
    for s in (1, -1): L.append(rohr([k0, k0 + aus_*.10 + quer*s*.16 + ax*.05, k0 + aus_*.10 + quer*s*.30 + ax*.12, k0 + aus_*.02 + quer*s*.36 + ax*.22], [.05, .075, .08, .06], farbe, 8, flach=.5))
    f.an('LeftForeArm', viele(L), name='band', kante=.8)

def rolli(f, farbe, dick=.10):
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; kp = f.g('Head')[1]; ha = f.g('LeftHand'); el = f.g('LeftForeArm'); ax = ha - el; L = np.linalg.norm(ax); ax /= L
    def m(V):
        r = region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', ab=.55) & (V[:, 1] > hy - .5); q = V*[1, 1, 1]; q = np.stack([abs(V[:, 0]), V[:, 1], V[:, 2]], 1); u = (q - el) @ ax; arm = region(f, 'ForeArm', 'Hand', ab=.4); return r & (V[:, 1] < kp - .02 + .16*(V[:, 2] < f.g('Neck')[2])) & ~(arm & (u > L - .13))
    stoff(f, m, lambda P: dick + .03*np.clip(ny - P[:, 1], 0, 1), farbe, polster=lambda P, N: .012*np.sin(P[:, 1]*5.1 + 2*np.sin(P[:, 0]*3))*(P[:, 1] < ny - .3), gl=4)
    # umgeschlagener Rollkragen, folgt dem Hals
    B = np.unique(koerper()); P = f.V[B]; W = f.W[B]; V = []; T = []; C = []; Wt = []; n = 56; h0, h1 = ny + .10, kp + .02
    prof = [(0, .10), (.05, .17), (.35, .205), (.75, .20), (.95, .185), (1.02, .13), (1., .07), (.8, .05)]; tr = cKDTree(P)
    H = f.W0[B][:, f.names.index('mixamorig:Head')] < .75; PH = P[H]
    for q, (u, d) in enumerate(prof):
        y = h0 + (h1 - h0)*u
        for i in range(n):
            a = 2*np.pi*i/n; yy = y + .15*(1 - np.cos(a))/2*(.4 + .6*u); z0 = f.g('Neck')[2] + .10; m = abs(PH[:, 1] - yy) < .10; X = PH[m][:, [0, 2]] - [0, z0]; w = np.arctan2(X[:, 0], X[:, 1]); s = np.abs((w - a + np.pi) % (2*np.pi) - np.pi) < .35; r = np.linalg.norm(X[s], axis=1); r = np.percentile(r[r < 1.25], 80) if (r < 1.25).any() else .75
            V.append([np.sin(a)*(r + d), yy, z0 + np.cos(a)*(r + d)])
    V = np.array(V).reshape(len(prof), n, 3)
    for _ in range(6): V = .5*V + .25*(np.roll(V, 1, 1) + np.roll(V, -1, 1))
    rip = 1 + .03*np.cos(np.arange(n)*np.pi)[None, :, None]; V = V.reshape(-1, 3)
    for q in range(len(prof) - 1):
        for i in range(n): a, b = q*n+i, q*n+(i+1) % n; T += [(a, b, a+n), (b, b+n, a+n)]
    g = np.clip((V[:, 1] - ny)/(kp - ny), 0, 1); W = f.nur('Neck')[None]*(1 - .25*g[:, None]) + f.nur('Head')[None]*.25*g[:, None]; C = np.tile(hexc(farbe)*1.06, (len(V), 1)); f.dazu('kleidung', Teil(V, T, C, W, kante=.9))
    # Halshaut unter dem Kragen weg
    kn = (f.V[:, 1] < h1 - .12) & region(f, 'Neck', 'Spine2', 'Shoulder', ab=.5); f.weg |= set(np.where(kn)[0].tolist())

def weste(f, farbe, hell=1., ab=-.55, offen=.10, tief=.42, reihe=3.9):
    """Steppweste: waagerechte Kammern, vorn Reissverschluss, freie Armloecher"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; sx = abs(f.g('LeftArm')[0]); mz = f.g('Spine1')[2]
    def m(V): x = abs(V[:, 0]); y = V[:, 1]; hals = (x/.78)**2 + (np.clip(ny + .20 - y, 0, 9)/np.where(V[:, 2] > mz, tief, .22))**2 < 1; return region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Arm', 'Neck', ab=.5) & (y > hy + ab) & ~hals & (x < np.interp(y, [ny - 2.4, ny - 1.2, ny - .3, ny + .2], [sx + .3, sx - .02, sx - .10, sx - .16])) & (y < ny + .12)
    st = lambda P: np.abs(np.sin((P[:, 1] - hy)*np.pi*reihe/2.05))**.55
    q = stoff(f, m, .20, farbe, polster=lambda P, N: .075*st(P)*(1 - np.exp(-(P[:, 0]/.10)**2)*(P[:, 2] > mz)), ton=lambda P: hell*(.72 + .28*np.clip(st(P)*1.6, 0, 1))*(1 - .45*np.exp(-(P[:, 0]/.035)**2)*(P[:, 2] > mz)), n=2, gl=7, dick=.12); return q

def stiefel(f, farbe, hoch=3.7):
    """Gummistiefel: glatter Schaft bis unters Knie, runde Kappe, Sohle"""
    b = f.V[:, 1].min(); fz = f.g('LeftFoot')
    def form(P):
        P = P.copy(); y = P[:, 1] - b; s_ = np.sign(P[:, 0]); cx = abs(f.g('LeftToeBase')[0]); vorn = P[:, 2] > fz[2] + .35; k = np.clip(y/hoch, 0, 1); P[:, 1] = np.maximum(P[:, 1], b - .16); return P
    f.kleid('toigo_ankle_boots_male', [farbe], lift=.05)
    stoff(f, lambda V: region(f, 'Leg', 'Foot', ab=.5) & ~region(f, 'UpLeg', ab=.45) & (V[:, 1] < b + hoch) & (V[:, 1] > b + .85), lambda P: .30 + .24*np.clip((P[:, 1] - b - 1.6)/2, 0, 1) - .05*np.exp(-((P[:, 1] - b - 1.4)/.3)**2), farbe, polster=lambda P, N: .04*np.exp(-((P[:, 1] - b - hoch + .30)/.10)**2), n=1, gl=8, dick=.14)

def karin():
    f = Figur(dict(id='st.karin', name='Karin', kopf=1.02, makro=dict(gender=0, age=.60, muscle=.45, weight=.52, height=.42), farben=dict(ringstark=0)))
    f.striche_gesicht().augen().mund(zahn='#f1ebdc'); karinhaar(f)
    for s in (1, -1): p = lappen(f, s); f.an('Head', kugel(p + np.array([.055*s, -.03, .03]), .062, '#f3eee2', 8), name='perlen', kante=.7)
    f.kleid('toigo_wool_pants', ['#2f3a52'], ueber=3.0); rolli(f, '#1f5140'); weste(f, '#d8c39c'); stiefel(f, '#5d4431'); gelenkband(f); f.fertig(AUS + 'karin.glb'); print('karin', f.g('Hips')[1])

# ------------------------------------------------------------ Kommissarin
def kraushaar(f, farbe='#8d8a86'):
    K = kform(f); S = K.skal; rng = np.random.default_rng(8); L = []; ans = lambda a: np.interp(abs((a + 180) % 360 - 180), [0, 30, 50, 60, 72, 90, 108, 125, 150, 180], [40, 38, 33, 16, 2, 8, 2, -18, -28, -30]); na, ne = 72, 14; G = []; T = []
    for i in range(na):
        a = 360*i/na; e0 = ans(a)
        for j in range(ne + 1): G.append(K.p(D(a), D(e0 + (90 - e0)*j/ne), .10*min(1, j/2 + .12)))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    L.append((np.array(G), np.array(T), np.tile(hexc(farbe)*.72, (len(G), 1)))); g = np.pi*(3 - np.sqrt(5)); n = 1500
    for i in range(n):
        e = np.degrees(np.arcsin(1 - 1.75*(i + .5)/n)); a = np.degrees(i*g) % 360
        if e < ans(a) + 1.5: continue
        p = K.p(D(a), D(e), .10 + rng.uniform(-.015, .03)); v, t, c = kugel(p, rng.uniform(.052, .070)*S, farbe, 4, (1, .85, 1)); L.append((v, t, np.clip(c*rng.uniform(.80, 1.22), 0, 1)))
    V, T, C = viele(L); f.dazu('haare', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), kante=.22))

def kommissarin():
    f = Figur(dict(id='st.kommissarin', name='Kommissarin', kopf=1.04, makro=dict(gender=.10, age=.68, muscle=.52, weight=.70, height=.34), farben=dict(ringstark=0)))
    f.striche_gesicht().augen().mund(zahn='#f3ecdc'); kraushaar(f); f.kleid('toigo_wool_pants', ['#b0832b']); f.kleid('toigo_ankle_boots_female', ['#2a211c'])
    hy, ny, sx = f.g('Hips')[1], f.g('Neck')[1], abs(f.g('LeftArm')[0]); mz = f.g('Spine1')[2]; ha, el = f.g('LeftHand'), f.g('LeftForeArm'); ax = ha - el; Lg = np.linalg.norm(ax); ax /= Lg
    ausschnitt = lambda V, b, t: (abs(V[:, 0])/b)**1.5 + np.clip(ny + .30 - V[:, 1], 0, 9)/np.where(V[:, 2] > mz + .1, t, .35) < 1
    stoff(f, lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'UpLeg', ab=.5) & (V[:, 1] > hy - .75) & (abs(V[:, 0]) < sx - .1) & ~ausschnitt(V, .56, .85), lambda P: .08 + .17*np.clip(hy + 1.3 - P[:, 1], 0, 1), '#ded6c4', gl=4)   # helle Bluse
    def jacke(V):
        r = region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', 'UpLeg', ab=.55) & (V[:, 1] > hy + .05); q = np.stack([abs(V[:, 0]), V[:, 1], V[:, 2]], 1); u = (q - el) @ ax; arm = region(f, 'ForeArm', 'Hand', ab=.4)
        auf = (V[:, 2] > mz + .1) & (abs(V[:, 0]) < np.interp(V[:, 1], [hy - 1, ny - 1.5, ny + .3], [.30, .34, .58])); return r & ~(arm & (u > Lg - .10)) & ~auf & ~ausschnitt(V, .74, .3) & (V[:, 1] < ny + .24)
    raute = lambda P: np.minimum(np.abs(np.sin((P[:, 1] + P[:, 0]*.9 + P[:, 2]*.6)*4.4)), np.abs(np.sin((P[:, 1] - P[:, 0]*.9 - P[:, 2]*.6)*4.4)))**.5
    stoff(f, jacke, lambda P: .15 + .05*np.clip((hy + 1 - P[:, 1])/2, 0, 1), '#2b3a58', polster=lambda P, N: .050*raute(P), ton=lambda P: .62 + .42*np.clip(raute(P)*1.4, 0, 1), n=2, gl=7, dick=.12)
    # Kragen: zwei Fluegel, liegen auf der Jacke
    kragenring(f, '#e9e2d0', h=.42, auf=30, r0=.64, r1=.78)
    # Dienstmarke an der Kette
    B = koerper(); P = f.V[np.unique(B)]; vorn = lambda x, y: P[(np.hypot(P[:, 0] - x, P[:, 1] - y) < .22) & (P[:, 2] > mz)][:, 2].max()
    yb = ny - 2.15; zb = vorn(0, yb) + .30; KP_ = [[x, y, vorn(x, min(y, ny - .35)) + .17] for x, y in ((-.50, ny - .16), (-.42, ny - .5), (-.27, ny - 1.1), (-.12, ny - 1.7), (0, yb + .24), (.12, ny - 1.7), (.27, ny - 1.1), (.42, ny - .5), (.50, ny - .16))]; K_ = kurve(KP_, 90)
    f.an('Spine2', viele([kugel(p, .024, '#d8d2c0', 4) for p in K_]), name='kette', kante=.3)
    R = rotx(90); v1 = dreh([(0, .05), (.20, .05), (.235, .03), (.25, 0), (.25, -.05), (0, -.05)], 28, farbe='#c79a3a', rot=R); v2 = dreh([(0, .085), (.10, .08), (.125, .05)], 20, farbe='#f0d58a', rot=R); st = [quader(.025, .13, .04, (np.sin(a)*.165, np.cos(a)*.165, .05), '#8d6a20', rotz(-np.degrees(a))) for a in np.linspace(0, 2*np.pi, 12, endpoint=False)]
    V, T, C = viele([v1, v2, *st]); f.an('Spine2', (V*[1, 1.18, 1] + np.array([0, yb, zb - .05]), T, C), name='marke', kante=.8); f.fertig(AUS + 'kommissarin.glb')

# ------------------------------------------------------------ Holger, wie er war (nur Foto) und als Wassersack
def schnauz(f, farben, n=150, seed=3, nass=0., M=None):
    """dichter Schnauzbart: kurze Strähnen von der Nase ueber die Oberlippe"""
    rng = np.random.default_rng(seed); L = []; IX = []; hb = np.unique(koerper()); tr = cKDTree(f.V[hb])
    for i in range(n):
        x = rng.uniform(-1, 1); x0 = x*.27; y0 = 6.86 - .10*abs(x)**1.5 + rng.uniform(-.05, .02); y1 = 6.63 - .07*abs(x)**2 - rng.uniform(0, .05) - nass*.05; I, B = anheften([(x0*.75, y0), (x0*1.12, (y0 + y1)/2), (x0*1.25 + rng.uniform(-.02, .02), y1)]); P = (f.V[I]*B[..., None]).sum(1); N = (f.Nk[I]*B[..., None]).sum(1); P = P + N*np.array([[.02], [.105], [.075]])
        K = kurve(P, 7); v, t, c = rohr(K, np.array([.028, .038, .04, .038, .032, .022, .006]), farben[i % len(farben)], 5); L.append((v, t, c)); IX.append(np.full(len(v), I[1][0]))
    V, T, C = viele(L); ix = np.concatenate(IX); return f.dazu('bart', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {k: q[ix] for k, q in f.M.items()}, kante=.35))

MAKRO_H = dict(gender=1, age=.68, muscle=.42, weight=.95, height=.52)
def holgerhaar(f, farbe, **o): f.haar(dict(dict(pony=33, seite=8, hinten=-30, dicke=.11, farbe=farbe, breite=13, wild=.5, reihen=3, stirn=44, scheitel=-30, kante=.35), **o), seed=4)
def hemdjacke(f, farbe, strich, auf, ab=-.7, mu=6.5, arm_=.12, d=.17):
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; ha, el = f.g('LeftHand'), f.g('LeftForeArm'); ax = ha - el; Lg = np.linalg.norm(ax); ax /= Lg
    def m(V):
        r = region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', ab=.55) & (V[:, 1] > hy + ab); q = np.stack([abs(V[:, 0]), V[:, 1], V[:, 2]], 1); u = (q - el) @ ax; a = region(f, 'ForeArm', 'Hand', ab=.4)
        return r & ~(a & (u > Lg - arm_)) & ~((V[:, 2] > mz + .1) & (abs(V[:, 0]) < auf(V[:, 1], hy, ny))) & (V[:, 1] < ny + .26) & ~((abs(V[:, 0])/.80)**2 + (np.clip(ny + .25 - V[:, 1], 0, 9)/.40)**2 < 1)
    return stoff(f, m, d, farbe, n=1, gl=6, dick=.08, mu=['karo', strich, mu], polster=lambda P, N: .02*np.sin(P[:, 1]*4.4 + 2*np.sin(P[:, 0]*2.6)))
def holger():
    f = Figur(dict(id='st.holger', name='Holger', kopf=1.0, makro=MAKRO_H, farben=dict(ringstark=0))); f.striche_gesicht().augen().mund(); holgerhaar(f, '#6f4d33'); schnauz(f, ['#74502f', '#6a4629', '#7e5a38']); f.kleid('toigo_wool_pants', ['#4a4238'])
    ny = f.g('Neck')[1]; hy = f.g('Hips')[1]; stoff(f, lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'UpLeg', ab=.5) & (V[:, 1] > hy - .7) & (V[:, 1] < ny + .1), .08, '#d9d3c2', gl=4)
    hemdjacke(f, '#8c3f2e', '#3c2420', lambda y, a, b: np.interp(y, [a - 1, b - 1.2, b + .3], [.10, .16, .62])); kragenring(f, '#7a3527', h=.45, auf=24, r0=.72, r1=.90); f.fertig(AUS + 'holger.glb')

def schnecke(p, r, n, seed):
    """kleines Schneckenhaus: Spirale, liegt an der Haut (Achse n)"""
    n = np.array(n, float); n /= np.linalg.norm(n); a = np.cross(n, [0, 1., 0]); a /= np.linalg.norm(a); b = np.cross(n, a); w0 = seed*1.7; u = np.linspace(0, 1, 34); w = w0 + u*5.2*np.pi; R = r*(1 - u)**1.1; P = [p + (a*np.cos(q) + b*np.sin(q))*k*.72 + n*(1 - k/r)*r*.55 for q, k in zip(w, R)]; v, t, c = rohr(P, np.maximum(R*.52, .006), '#6d4f2c', 8); s = np.repeat(.75 + .45*(np.sin(u*60) > 0), 8); return v, t, np.clip(c*s[:, None], 0, 1)

def sack():
    f = Figur(dict(id='st.sack', name='Holger im See', kopf=1.10, makro=MAKRO_H, farben=dict(ringstark=0))); T0 = koerper(); kopf_ = f.W0[:, f.names.index('mixamorig:Head')]; ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    # prall: ausserhalb des Gesichts aufblasen und glattziehen, Finger dick wie in Handschuhen
    ge = (kopf_ > .5); hand_ = region(f, 'Hand', 'Index1', 'Index2', 'Index3', 'Middle1', 'Middle2', 'Middle3', 'Ring1', 'Ring2', 'Ring3', 'Pinky1', 'Pinky2', 'Pinky3', 'Thumb1', 'Thumb2', 'Thumb3', ab=.5); P = f.V.copy(); k = np.unique(T0); d = np.where(hand_, .045, .15)*(1 - np.clip(kopf_*1.5, 0, 1)) + np.clip(kopf_, 0, 1)*0
    Q = glatt(P, T0, 10, .5, ge | hand_); P[k] = Q[k]; P[k] = (P + normalen(P, T0)*d[:, None])[k]; Q = glatt(P, T0, 6, .5, ge | hand_); P[k] = Q[k]
    Vg = base()[0]; wa = np.exp(-(((abs(Vg[:, 0]) - .52)/.26)**2 + ((Vg[:, 1] - 6.82)/.30)**2))*(Vg[:, 2] > .3) + .8*np.exp(-((Vg[:, 0]/.55)**2 + ((Vg[:, 1] - 6.02)/.22)**2))*(Vg[:, 2] > .2); P = P + normalen(P, T0)*(.20*wa*ge)[:, None]
    bx = np.exp(-(P[:, 0]/1.25)**2 - ((P[:, 1] - 2.75)/1.25)**2)*(P[:, 2] > .3)*(1 - np.clip(kopf_*2, 0, 1))*~hand_; P = P + np.stack([P[:, 0]*.16*bx, -.12*bx, .62*bx], 1); Q = glatt(P, T0, 5, .5, ge | hand_); P[k] = Q[k]
    f.V = P; f.Nk = normalen(f.V, T0); f.Ng = f.glatte_normalen(); f.hautfarbe[:] = hexc('#ffffff'); l_ = hexc('#cfc4b0'); V0 = Vg; q = np.clip(1 - (V0[:, 0]/.285)**2, 0, 1); o = 6.612 + .088*q**.75; u = 6.600 - .086*q**.80; kk = np.where(V0[:, 1] > 6.606, o - V0[:, 1], V0[:, 1] - u); a = (np.clip(kk/.016 + .6, 0, 1)*(q > 0)*(V0[:, 2] > 1.3))[:, None]; f.hautfarbe = f.hautfarbe*(1 - a) + l_*a; f.hautfarbe[f.hinten] = hexc('#1c2418')
    f.st = Striche()   # keine gezeichneten Falten: Haut aus einem Guss
    # Wasserkoerper unter der Haut (Kopf und Rumpf), traegt Pflanzen und Schnecken sichtbar davor
    innen = np.setdiff1d(k, f.hinten); m = np.zeros(len(f.V), bool); m[innen] = True; auge = np.zeros(len(f.V), bool)
    T = T0[m[T0].all(1)]; uq, inv = np.unique(T, return_inverse=True); t = inv.reshape(-1, 3); dd = np.where(hand_, .05, .17); dd = np.where(ge, .10, dd); PI = f.V - f.Nk*dd[:, None]; f.dazu('innen', Teil(PI[uq], t, np.tile(hexc('#ffffff'), (len(uq), 1)), f.W[uq], {q_: v[uq] for q_, v in f.M.items()}, f.Nk[uq], kante=0))
    # Wasserpflanzen hinter den Wangen und am Hals: Baender knapp unter der Haut
    rng = np.random.default_rng(12); S = Striche()
    for s in (1, -1):
        for i in range(9):
            x = s*rng.uniform(.34, .52); y = rng.uniform(6.50, 6.66); n = 6; h = rng.uniform(.30, .62); st = [(x + s*.05*np.sin(j*1.5 + i) - s*.04*j/n*(i % 3 - 1), y + h*j/(n - 1)) for j in range(n)]; S.strich(st, rng.uniform(.035, .062), ['#2f5a22', '#41702a', '#24481f', '#587c2e'][i % 4], 26, 'mitte', False, -.045)
            for j in range(1, 5): px, py = st[j]; g = 1 if j % 2 else -1; S.strich([(px, py), (px + g*.05, py + .045), (px + g*.105, py + .06)], .030, ['#3a6a28', '#56803a'][j % 2], 10, 'mitte', False, -.04)
        for i in range(3): S.strich([(s*(.20 + .10*i), 7.72 + .05*i), (s*(.23 + .12*i), 7.85), (s*(.20 + .10*i), 8.0)], .03, '#35602a', 14, 'mitte', False, -.03)
    t = S.teil(f.V, f.Nk, f.W, f.M, 1.); t.art = 'stoff'; f.dazu('pflanzen', t)
    # Reihe kleiner Schnecken innen am Hals, senkrecht hinauf
    B = np.unique(T0); PB = f.V[B]; L = []
    zi = lambda x, y: (lambda c: (PB[c], f.Nk[B][c]))(np.argmin(np.hypot(PB[:, 0] - x, PB[:, 1] - y) - (PB[:, 2] > f.g('Neck')[2])*5))
    for i, (x, y) in enumerate(((-.46, ny + .02), (-.38, ny + .20), (-.22, ny + .28), (-.04, ny + .22), (.15, ny + .28), (.33, ny + .20), (.46, ny + .05))): p, n = zi(x, y); L.append(schnecke(p - n*.075, .085 + .012*(i % 3), n, i))
    V, T, C = viele(L); f.dazu('schnecken', Teil(V, T, C, np.tile(f.nur('Neck'), (len(V), 1)), kante=0))
    holgerhaar(f, '#3d3122', pony=12, seite=-14, hinten=-46, dicke=.05, breite=6, wild=1.7, reihen=3); schnauz(f, ['#33291c', '#3d3021', '#2b2218'], n=130, nass=1.)
    # nasse Brauen, innen hochgezogen: traurig
    L = []; IX = []
    for sg in (1, -1):
        for i in range(34):
            u = min(1, max(0, (i + rng.uniform(-.4, .4))/33)); x = .11 + .40*u; y = 7.70 - .20*u**1.4 + rng.uniform(-.03, .03); I, B_ = anheften([(sg*x, y), (sg*(x + .05), y - .015 - .03*u), (sg*(x + .10), y - .06 - .05*u)]); P_ = (f.V[I]*B_[..., None]).sum(1) + (f.Nk[I]*B_[..., None]).sum(1)*np.array([[.02], [.05], [.025]]); v, t, c = rohr(kurve(P_, 6), [.012, .026, .03, .024, .014, .004], ['#33291c', '#3d3021'][i % 2], 5); L.append((v, t, c)); IX.append(np.full(len(v), I[1][0]))
    V, T, C = viele(L); i_ = np.concatenate(IX); f.dazu('brauen', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {q_: v[i_] for q_, v in f.M.items()}, kante=.35))
    # Laich: klare Kugeln mit dunklem Kern, dicht im Schnauzbart
    pos = []; IX = []; tr = cKDTree(f.V[B]); ver = 0
    while len(pos) < 74 and ver < 6000:
        ver += 1; x = rng.uniform(-1, 1); y = np.interp(rng.uniform(), [0, 1], [6.60 - .10*abs(x)**2, 6.86 - .10*abs(x)**1.4]); I, Bc = anheften([(x*.37, y)]); p = (f.V[I]*Bc[..., None]).sum(1)[0]; n = (f.Nk[I]*Bc[..., None]).sum(1)[0]; r = rng.uniform(.030, .047); p = p + n*(.12 + rng.uniform(0, .05))
        if all(np.linalg.norm(p - q[0]) > (r + q[1])*.80 for q in pos): pos.append((p, r)); IX.append(I[0][0])
    kern = viele([kugel(p + np.array([0, 0, .004]), r*.42, '#14160c', 5) for p, r in pos]); huell = viele([kugel(p, r, '#dfe6c8', 7) for p, r in pos]); W = lambda V: np.tile(f.nur('Head'), (len(V), 1)); ix = lambda n: np.repeat(IX, n)
    for nm, (V, T, C), n in (('kern', kern, 60), ('laich', huell, 112)): i_ = ix(n); f.dazu(nm, Teil(V, T, C, W(V), {q_: v[i_] for q_, v in f.M.items()}, kante=0 if nm == 'kern' else .5))
    f.kleid('toigo_wool_pants', ['#35332a'], lift=.12); f.kleid('shoes05', ['#2b2620'])
    hemdjacke(f, '#6d3526', '#2a1c19', lambda y, a, b: np.interp(y, [a - 1, a + .3, b - 1.6, b - .4, b + .3], [.75, .95, .85, .45, .62]), ab=-.35, arm_=.30, d=.12)
    BL = ('kiefer', 'spalt', 'offen', 'spitz', 'vor', 'press', 'lid_l', 'lid_r', 'auf_l', 'auf_r', 'b_innen_l', 'b_innen_r', 'b_runter_l', 'b_runter_r', 'ecke_runter_l', 'ecke_runter_r', 'breit_l', 'breit_r', 'unterlippe', 'oberlippe_l', 'oberlippe_r', 'kinn_hoch', 'traurig', 'stuelp'); alt = figur.glb
    def fein(pfad, out, *a, **w):   # Haut aus einem Guss: Netz einmal unterteilen, nur gebrauchte Bewegungen behalten
        for nm, t, _ in out:
            t.M = {k_: q_ for k_, q_ in t.M.items() if k_ in BL}
            if nm in ('kopf', 'koerper', 'innen'):
                ks_ = list(t.M); L_ = teile2(t.V, np.asarray(t.T), t.C, t.W, t.N, *[t.M[k_] for k_ in ks_]); t.V, t.T, t.C, t.W, t.N = L_[:5]; t.N = t.N/np.maximum(np.linalg.norm(t.N, axis=1, keepdims=True), 1e-9); t.M = dict(zip(ks_, L_[5:]))
        return alt(pfad, out, *a, **w)
    figur.glb = fein; f.fertig(AUS + 'sack.glb'); figur.glb = alt; i = np.argmax(f.V[B][:, 2]); print('Bauch', f.V[B][i], 'boden', f.V[:, 1].min(), 'Hips', f.g('Hips'), 'Spine', f.g('Spine'), 'Spine1', f.g('Spine1'))

ALLE = dict(karin=karin, kommissarin=kommissarin, holger=holger, sack=sack)
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x]()
