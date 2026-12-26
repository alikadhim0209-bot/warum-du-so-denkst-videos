"""Figuren fuer "Dein Mann teilt seinen Standort": Karin Brandt, die Kommissarin, Holger (Foto auf dem Aushang) und Holger als Wassersack.
Aufruf: MH_DATA=<ordner> python3 bau/standort.py [karin kommissarin holger sack ...]  ->  web/modelle/st-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import figur, koepfe
from scipy.spatial import cKDTree
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/st-'); D = np.radians
HK, HKO, HH = '#edc4a6', '#8a5a40', '#dba585'
koepfe.KOEPFE['st.karin'] = koepfe.k(dict(kopf=[('lang', .58), ('eckig', .15)], stirn=[('hoch', .22)], kiefer=[('lang', .10), ('kantig', .22)], augen=[('schlupf', .55), ('gross', .62)], nase=[('gerade', .8), ('schmal', .35), ('knolle', .16)], mund=[('breit', .15)], ohr=[('lang', .75)], wange=[('hoch', .7)], koerper=[('birne', .75), ('schwanenhals', .35)]),
    dict(jung=0, form='normal', brauen=0, braue='#8a6d47', lidform='schlupf', nase='fluegel', wimpern=3, falten=0, ecken=1, kinn=0, unter=.009, ringe=0, stirn=0), dict(haut=HK, lippe='#b4635c', wange='#e2a48c', ringstark=0), augen=dict(rp=.13, ri=.45, iris='#8fd0c0', rand='#2f5f58'))
koepfe.KOEPFE['st.karin']['form']['mouth/mouth-lowerlip-volume-incr'] = 1.0; koepfe.KOEPFE['st.karin']['form']['mouth/mouth-lowerlip-height-incr'] = .55; koepfe.KOEPFE['st.karin']['form']['mouth/mouth-upperlip-height-decr'] = .35
koepfe.KOEPFE['st.kommissarin'] = koepfe.k(dict(kopf=[('lang', .12)], kiefer=[('kantig', .12)], augen=[('mittel', 1.1)], nase=[('breit', .30), ('gerade', .3)], mund=[('voll', .30)], ohr=[('klein', .6)], wange=[('hoch', .85)], koerper=[('schwanenhals', .15)]),
    dict(form='normal', brauen=0, braue='#4a4542', lidform='rund', nase='fluegel', falten=0, ecken=0, kinn=0, unter=.008, ringe=0, stirn=0, wimpern=3), dict(haut=HKO, lippe='#8f4a44', wange='#8a5038', ringstark=0), augen=dict(rp=.17, ri=.46, iris='#3b2214', weiss='#f4efe6'))
_hol = dict(kopf=[('rund', .95), ('birne', .4)], kiefer=[('doppel', .8), ('kurz', .3)], augen=[('mittel', 1.2), ('haengend', .45)], nase=[('knolle', .75)], mund=[('breit', .3)], ohr=[('rund', .5), ('abstehend', .35)], wange=[('pausbacken', 1.0)], koerper=[('bauch', 1.0), ('fass', .6)])
koepfe.KOEPFE['st.holger'] = koepfe.k(_hol, dict(form='bogen', brauen=.075, braue='#6b4a30', lidform='haengend', nase='knolle', falten=1, ecken='hoch', kinn='doppel', unter=.01, ringe=0, stirn=1), dict(haut=HH, lippe='#a9625a', wange='#d98870', ringstark=0), augen=dict(rp=.15, ri=.43, iris='#6b4a2c'))
_sack = {**_hol, 'wange': [('pausbacken', 1.15)], 'kiefer': [('doppel', 1.15)], 'koerper': [('bauch', 1.75), ('fass', .9), ('stiernacken', .9)], 'augen': [('mittel', 1.5), ('haengend', .75)], 'mund': [('breit', .5), ('voll', .4)]}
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

def mn(*a): q = np.asarray(a[0], float); [q := np.minimum(q, b) for b in a[1:]]; return q
def ab_(f, *kn, ab=.5): ix = [i for i, n in enumerate(f.names) if any(n.endswith(k) for k in kn)]; return (f.W0[:, ix].sum(1) - ab)*1.2   # Zugehoerigkeit als Feld (> 0 = dabei)
def schnitt(P, T, g, *A):
    """Netz entlang g = 0 sauber durchschneiden, behaelt g > 0"""
    g = np.where(abs(g) < 1e-4, 1e-4, g); neu = {}; X = [P]; Y = [[a] for a in A]; n = len(P); out = []
    def m(a, b):
        nonlocal n
        k = (min(a, b), max(a, b))
        if k not in neu: u = g[k[0]]/(g[k[0]] - g[k[1]]); X.append((P[k[0]]*(1-u) + P[k[1]]*u)[None]); [y.append((q[k[0]]*(1-u) + q[k[1]]*u)[None]) for y, q in zip(Y, A)]; neu[k] = n; n += 1
        return neu[k]
    s_ = (g[T] > 0).sum(1); out += T[s_ == 3].tolist()
    for t in T[(s_ > 0) & (s_ < 3)].tolist():
        for _ in range(3):
            if (g[t[0]] > 0) != (g[t[1]] > 0) and (g[t[0]] > 0) != (g[t[2]] > 0): break
            t = t[1:] + t[:1]
        a, b, c = t; ab, ac = m(a, b), m(a, c)
        if g[a] > 0: out.append((a, ab, ac))
        else: out += [(ab, b, c), (ab, c, ac)]
    P = np.vstack(X); T = np.array(out); A = [np.vstack(y) for y in Y]; q = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1); T = T[q > 1e-9]; u, i = np.unique(T, return_inverse=True); return (P[u], i.reshape(-1, 3), *[a[u] for a in A])
def stoffz(f, feld, d, farbe, polster=None, ton=None, n=2, gl=6, kante=1., dick=.07, weg=.12, mu=None, form=None, vor=0, glsaum=26):
    """wie stoff, aber mit Zuschnitt nach einem Feld: gerade, glatte Saeume mit umgeschlagener Kante"""
    T0 = koerper(); g = feld(f.V); T = T0[(g[T0] > -.0).any(1)]; r1 = np.zeros(len(f.V), bool); r1[T.ravel()] = True; T = T0[r1[T0].any(1)]; u, inv = np.unique(T, return_inverse=True); t = inv.reshape(-1, 3); P = f.V[u].copy(); W = f.W[u].copy(); g = np.clip(g[u], -.6, .6)[:, None]
    if weg is not None: f.weg |= set(u[g[:, 0] > weg].tolist())
    P = P + normalen(P, t)*(d(P)[:, None] if callable(d) else d); P = glatt(P, t, gl)
    for _ in range(n): P, t, W, g = teile2(P, t, W, g)
    g = glatt(g, t, 5); P, t, W = schnitt(P, t, g[:, 0], W)
    # kleine lose Inseln am Rand weglassen
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, wo = connected_components(coo_matrix((np.ones(len(t)*2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(len(P), len(P))), directed=False); za = np.bincount(wo[t[:, 0]], minlength=wo.max() + 1); t = t[za[wo[t[:, 0]]] > .08*za.max()]; u, inv = np.unique(t, return_inverse=True); t = inv.reshape(-1, 3); P = P[u]; W = W[u]
    E, c = np.unique(np.sort(np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0, return_counts=True); R = E[c == 1]
    for _ in range(glsaum):
        A = np.zeros_like(P); z = np.zeros(len(P)); np.add.at(A, R[:, 0], P[R[:, 1]]); np.add.at(A, R[:, 1], P[R[:, 0]]); np.add.at(z, R.ravel(), 1); m = z == 2; P[m] = .5*P[m] + .5*A[m]/2
    if form: P = form(P)
    N = normalen(P, t); C = np.tile(hexc(farbe), (len(P), 1)); r = np.unique(R); k = cKDTree(P[r]).query(P)[0]   # Abstand zum Saum
    if polster is not None: h = polster(P, N)*np.clip(k/.12, 0, 1); P = P + N*h[:, None]; N = normalen(P, t)
    if ton is not None: C = np.clip(C*ton(P)[:, None], 0, 1)
    C = C*np.where((k > .055) & (k < .085), .74, 1)[:, None]   # Steppnaht am Saum
    ri = {(x, y) for a, b, c_ in t.tolist() for x, y in ((a, b), (b, c_), (c_, a))}; RD = [(a, b) if (a, b) in ri else (b, a) for a, b in R.tolist()]; ix = {q: i for i, q in enumerate(r)}; o = len(P); P2 = np.vstack([P, P[r] - N[r]*dick]); C2 = np.vstack([C, C[r]*.7]); W2 = np.vstack([W, W[r]]); t2 = [q for a, b in RD for q in ((b, a, o + ix[a]), (b, o + ix[a], o + ix[b]))]
    q = f.dazu('kleidung', Teil(P2, np.vstack([t, np.array(t2)]), C2, W2, kante=kante)); q.mu = mu; return q
def aussen(f, x, y, z=1, ab=0., teile=None):
    """aeusserster Punkt der Kleidung an (x, y), vorn (z=1) oder hinten"""
    P = np.vstack([q.V for q in (teile or f.teile['kleidung'])]); m = np.hypot(P[:, 0] - x, P[:, 1] - y) < .16; Z = P[m][:, 2]*z; return np.array([x, y, z*(Z.max() + ab)])
def brauenhaar(f, punkte, farben, n=70, lang=.075, dick=.0085, seed=2):
    """Augenbrauen aus einzelnen Haaren, folgen der Mimik"""
    rng = np.random.default_rng(seed); L = []; IX = []; K = kurve(np.array(punkte, float), 60)
    for sg in (1, -1):
        for i in range(n):
            u = (i + rng.uniform(-.5, .5))/n; u = min(max(u, 0), 1); p = K[int(u*59)]; w = K[min(59, int(u*59) + 3)] - K[max(0, int(u*59) - 3)]; w = w[:2]/max(np.linalg.norm(w[:2]), 1e-9); br = np.interp(u, [0, .2, .6, 1], [.030, .038, .026, .008]); hoch = np.interp(u, [0, .25, 1], [1.1, .5, .05]); q = np.array([w[0] - w[1]*hoch, w[1] + w[0]*hoch]); q /= np.linalg.norm(q); l = lang*rng.uniform(.7, 1.15); st = p[:2] + np.array([-w[1], w[0]])*rng.uniform(-1, .7)*br
            I, B = anheften([(sg*(st[0] + q[0]*l*k), st[1] + q[1]*l*k) for k in (0, .5, 1)]); P = (f.V[I]*B[..., None]).sum(1) + (f.Nk[I]*B[..., None]).sum(1)*np.array([[.004], [.016], [.010]]); v, t, c = rohr(kurve(P, 5), np.array([.8, 1.1, 1., .7, .15])*dick, farben[i % len(farben)], 4); L.append((v, t, c)); IX.append(np.full(len(v), I[1][0]))
    V, T, C = viele(L); i_ = np.concatenate(IX); f.dazu('brauen', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {q_: v[i_] for q_, v in f.M.items()}, kante=0))
FALT = []   # Hautfalten kommen weich und je Bildpunkt aus web/haut-standort.js, im Netz bleiben nur Lidstrich, Wimpern, Nasenloecher
def zarte_striche(f, linie, nur=lambda x, y: (y > 7.17 and y < 7.45 and x < .60) or (y > 6.84 and y < 6.93 and x < .12)):
    alt = Striche.strich
    def st(S, P, dicke=.012, farbe='#0b090c', *a, **w):
        q = np.abs(np.array(P, float)).mean(0)
        if w.get('wachs') or (len(a) > 4 and a[4]) or not nur(*q): return
        return alt(S, P, dicke, linie if q[1] < 7.1 else farbe, *a, **w)
    Striche.strich = st
    try: f.striche_gesicht()
    finally: Striche.strich = alt
    return f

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
    ans = lambda a: np.interp(abs((a + 180) % 360 - 180), [0, 22, 38, 48, 58, 68, 78, 88, 98, 110, 125, 150, 180], [32, 30, 24, 13, 2, -9, -15, -13, -5, -14, -30, -36, -38])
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

def gelenkband(f, farbe='#b3141c', farbe2='#9c1018', seite='Left', r=.046, name='band'):
    """rote gedrehte Schnur um das linke Handgelenk, liegt eng an, mit Kreuzknoten und zwei kurzen Enden"""
    h, a = f.g(seite + 'Hand'), f.g(seite + 'ForeArm'); ax = h - a; ax /= np.linalg.norm(ax); c = h - ax*.06; B = koerper(); u = np.unique(B); P = f.V[u]; e1 = np.cross(ax, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); L = []
    def ring(ver, ab, n=72):
        m = (abs((P - c) @ ax - ver) < .11) & (np.linalg.norm(P - c, axis=1) < .75); Q = P[m] - c; w = np.arctan2(Q @ e2, Q @ e1); r = np.linalg.norm(Q - (Q @ ax)[:, None]*ax, axis=1); R = np.array([(lambda d: (r*np.exp(-(d/.28)**2)).sum()/np.exp(-(d/.28)**2).sum())(abs((w - z + np.pi) % (2*np.pi) - np.pi)) for z in np.linspace(0, 2*np.pi, n, endpoint=False)]); return R + ab
    def schnur(K, r, zu=False):   # zwei umeinander gedrehte Litzen
        K = np.array(K); s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(K, axis=0), axis=1))]); tg = np.gradient(K, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); n1 = np.cross(tg, ax + .01*e1); n1 /= np.maximum(np.linalg.norm(n1, axis=1, keepdims=True), 1e-9); n2 = np.cross(tg, n1); w = s_/(r*7.5)*2*np.pi
        if zu: w = w*round(w[-1]/(2*np.pi))*2*np.pi/w[-1]
        for k, fa in ((0, farbe), (np.pi, farbe2)): L.append(rohr(K + (n1*np.cos(w + k)[:, None] + n2*np.sin(w + k)[:, None])*r*.52, r*.66, fa, 7))
    for ver in (-2.07*r, 0, 2.07*r): R = ring(ver, r*.74); z = np.linspace(0, 2*np.pi, 73); X = c + ax*ver + (np.outer(np.cos(z), e1) + np.outer(np.sin(z), e2))*np.append(R, R[0])[:, None]; schnur(X, r, True)
    zk = 1.5*np.pi; R0 = ring(0, r*.74)[54]; o = np.cos(zk)*e1 + np.sin(zk)*e2; q = np.cross(ax, o); k0 = c + o*(R0 + .05); f.knoten = k0
    for sg in (1, -1): schnur(kurve(np.array([k0 + q*sg*.17 - ax*.09*sg - o*.03, k0 + q*sg*.07 - ax*.09*sg + o*.045, k0 - q*sg*.02 + o*.075, k0 - q*sg*.08 + ax*.05*sg + o*.03, k0 - q*sg*.02 + ax*.10*sg, k0 + q*sg*.09 + ax*.07*sg + o*.03, k0 + q*sg*.22 + ax*.10*sg + o*.05, k0 + q*sg*.34 + ax*.17*sg + o*.02]), 40), r*.87)
    f.an(seite + 'ForeArm', viele(L), name=name, kante=.5)

def rolli(f, farbe, dick=.10):
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; kp = f.g('Head')[1]; ha = f.g('LeftHand'); el = f.g('LeftForeArm'); ax = ha - el; L = np.linalg.norm(ax); ax /= L
    def m(V):
        q = np.stack([abs(V[:, 0]), V[:, 1], V[:, 2]], 1); u = (q - el) @ ax; arm = ab_(f, 'ForeArm', 'Hand', ab=.4) > 0; hand = np.where(arm, L - .16 - u, 9)
        return mn(ab_(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', 'UpLeg', 'Hand', ab=.4), V[:, 1] - hy + .35, kp - .02 + .16*(V[:, 2] < f.g('Neck')[2]) - V[:, 1], hand)
    def armel(P): q = np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1); return ((q - el) @ ax, np.linalg.norm(np.cross(q - el, ax), axis=1))
    def fal(P, N):
        u, w = armel(P); a = (w < .75) & (u > -.9); rip = .016*np.sin(np.arctan2(P[:, 1], P[:, 2])*60)*0; return .012*np.sin(P[:, 1]*5.1 + 2*np.sin(P[:, 0]*3))*(P[:, 1] < ny - .3) + np.where(a, .030*np.sin(u*8.5 + 1.7*np.sin(P[:, 1]*4 + P[:, 2]*3))*np.exp(-(u/.7)**2) + .022*np.sin(u*13)*(u > L - .75) + .030*(u > L - .40), 0)
    stoffz(f, m, lambda P: dick + .03*np.clip(ny - P[:, 1], 0, 1), farbe, polster=fal, ton=lambda P: np.where((armel(P)[1] < .75) & (armel(P)[0] > L - .42), .86, 1.), n=2, gl=4)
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
    def m(V):
        x = abs(V[:, 0]); y = V[:, 1]; hals = np.sqrt((x/.78)**2 + (np.clip(ny + .20 - y, 0, 9)/np.where(V[:, 2] > mz, tief, .22))**2) - 1; arm = np.interp(y, [ny - 2.4, ny - 1.2, ny - .3, ny + .2], [sx + .10, sx - .20, sx - .34, sx - .36]) - x
        return mn(ab_(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Arm', 'Neck', 'UpLeg', ab=.4), y - hy - ab, hals*.6, arm, ny + .12 - y)
    st = lambda P: np.abs(np.sin((P[:, 1] - hy)*np.pi*reihe/2.05))**.55; vorn = lambda P: P[:, 2] > mz
    tasche = lambda P: np.exp(-((abs(abs(P[:, 0]) - .62) - .0)/.26)**8)*np.exp(-((P[:, 1] - hy - .55 - .5*(abs(P[:, 0]) - .62))/.022)**2)*vorn(P)
    q = stoffz(f, m, .20, farbe, polster=lambda P, N: .075*st(P)*(1 - np.exp(-(P[:, 0]/.10)**2)*vorn(P)) + .010*np.sin(P[:, 0]*19 + 3*np.sin(P[:, 1]*2.3))*st(P) - .03*tasche(P), ton=lambda P: hell*(.42 + .58*np.clip(st(P)*1.45, 0, 1))*(1 - .45*np.exp(-(st(P)/.42)**2))*(1 - .25*np.exp(-(P[:, 0]/.055)**2)*vorn(P))*(1 - .5*tasche(P)), n=2, gl=7, dick=.12)
    # Reissverschluss mit Zaehnen und Schieber
    L = []; ys = np.arange(hy + ab + .10, ny - tief*.35, .062); Z = [aussen(f, 0, y, 1, .004, [q]) for y in ys]
    for i, z in enumerate(Z): L.append(quader(.034, .030, .03, z + [(.012 if i % 2 else -.012), 0, 0], '#b9b4a6'))
    z = Z[-2]; L += [quader(.075, .10, .05, z + [0, 0, .02], '#8f8a7c'), quader(.032, .15, .02, z + [0, -.11, .045], '#c9c4b6')]; V, T, C = viele(L); w = np.clip((V[:, 1] - hy)/(ny - hy), 0, 1)[:, None]; W = np.where(w < .33, f.nur('Hips')*(1 - w*3) + f.nur('Spine')*w*3, np.where(w < .66, f.nur('Spine')*(2 - w*3) + f.nur('Spine1')*(w*3 - 1), f.nur('Spine1')*(3 - 3*w) + f.nur('Spine2')*(3*w - 2))); f.dazu('verschluss', Teil(V, T, C, W, kante=.3)); return q

def stiefel(f, farbe, hoch=3.7):
    """Gummistiefel: glatter Schaft bis unters Knie, runde Kappe, Sohle"""
    b = f.V[:, 1].min(); fz = f.g('LeftFoot')
    def form(P):
        P = P.copy(); y = P[:, 1] - b; s_ = np.sign(P[:, 0]); cx = abs(f.g('LeftToeBase')[0]); vorn = P[:, 2] > fz[2] + .35; k = np.clip(y/hoch, 0, 1); P[:, 1] = np.maximum(P[:, 1], b - .16); return P
    f.kleid('toigo_ankle_boots_male', [farbe], lift=.05)
    stoffz(f, lambda V: mn(ab_(f, 'Leg', 'Foot', ab=.5), b + hoch - V[:, 1], V[:, 1] - b - .85), lambda P: .30 + .24*np.clip((P[:, 1] - b - 1.6)/2, 0, 1) - .05*np.exp(-((P[:, 1] - b - 1.4)/.3)**2), farbe, polster=lambda P, N: .04*np.exp(-((P[:, 1] - b - hoch + .30)/.10)**2), n=2, gl=8, dick=.14)

def karin():
    f = Figur(dict(id='st.karin', name='Karin', kopf=1.02, makro=dict(gender=0, age=.60, muscle=.45, weight=.52, height=.42), farben=dict(ringstark=0)))
    zarte_striche(f, '#8d5a48').augen(adern=False).mund(zahn='#f1ebdc'); karinhaar(f); brauenhaar(f, [(.10, 7.545), (.22, 7.60), (.36, 7.615), (.50, 7.545)], ['#80603c', '#94744a', '#6f5334'], n=95, lang=.058, dick=.0060)
    for s in (1, -1): p = lappen(f, s); f.an('Head', kugel(p + np.array([.055*s, -.03, .03]), .062, '#f3eee2', 8), name='perlen', kante=.7)
    f.kleid('toigo_wool_pants', ['#2f3a52'], ueber=3.0); rolli(f, '#1f5140'); weste(f, '#d8c39c'); stiefel(f, '#5d4431'); gelenkband(f); gelenkband(f, '#cdb98e', '#a68f66', 'Right', .066, 'leine'); f.fertig(AUS + 'karin.glb'); print('karin', f.g('Hips')[1])

# ------------------------------------------------------------ Kommissarin
def lockenhaar(f, farben=('#9c9893', '#b4b0aa', '#827e7a', '#c6c2bb')):
    """kurze graue Naturlocken: Schaft mit weichem Ansatz, darauf viele kleine gedrehte Locken, vorn feine kurze Haerchen"""
    K = kform(f); S = K.skal; rng = np.random.default_rng(8); L = []; wx = lambda a: 2.2*np.sin(a*.21) + 1.6*np.sin(a*.47 + 1); ans = lambda a: np.interp(abs((a + 180) % 360 - 180), [0, 25, 42, 54, 64, 74, 84, 95, 108, 125, 150, 180], [37, 35, 29, 17, 4, -6, -11, 6, 0, -22, -34, -36]) + wx(a); na, ne = 90, 16; G = []; T = []
    dick = lambda a, e: .11 + .19*np.clip((e - ans(a))/32, 0, 1)**.7
    for i in range(na):
        a = 360*i/na; e0 = ans(a)
        for j in range(ne + 1): e = e0 + (90 - e0)*j/ne; G.append(K.p(D(a), D(e), dick(a, e)*.72*min(1, j/2 + .05)))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    L.append((np.array(G), np.array(T), np.tile(hexc(farben[2])*.62, (len(G), 1)))); g = np.pi*(3 - np.sqrt(5)); n = 2100
    for i in range(n):
        e = np.degrees(np.arcsin(1 - 1.72*(i + .5)/n)); a = np.degrees(i*g) % 360; da = e - ans(a)
        if da < 1.2: continue
        p = K.p(D(a), D(e), dick(a, e)*.62); nn = K.richt(D(a), D(e)); u = np.cross(nn, [0, 1., 0]) + rng.normal(0, .5, 3); u -= nn*(u @ nn); u /= np.linalg.norm(u); w = np.cross(nn, u); r0 = rng.uniform(.040, .066)*S*np.clip(.62 + da/22, .62, 1); dr = rng.uniform(1.15, 1.9)*2*np.pi; ph = rng.uniform(0, 6.28); m = 11; q = np.linspace(0, 1, m); si = rng.choice([-1, 1])
        P = p + np.outer(np.cos(ph + si*dr*q)*r0*(1 - .55*q), u) + np.outer(np.sin(ph + si*dr*q)*r0*(1 - .55*q), w) + np.outer(q*r0*1.5, nn); v, t, c = rohr(P, np.interp(q, [0, .3, .8, 1], [.6, 1, .85, .25])*.0175*S, farben[int(rng.integers(len(farben)))], 5); L.append((v, t, np.clip(c*rng.uniform(.88, 1.10), 0, 1)))
    for i in range(420):   # Haerchen am Ansatz
        a = rng.uniform(-122, 122); e = ans(a) + rng.uniform(-2.2, 1.5); q = rng.normal(0, .5); P = [K.p(D(a), D(e), .008), K.p(D(a + q*2), D(e + 1.7), .035), K.p(D(a + q*4.5), D(e + 3.4), .055)]; v, t, c = rohr(kurve(np.array(P), 5), np.array([.3, .8, 1, .8, .2])*.0075*S, farben[i % len(farben)], 4); L.append((v, t, c*.92))
    V, T, C = viele(L); f.dazu('haare', Teil(V, T, np.clip(C, 0, 1), np.tile(f.nur('Head'), (len(V), 1)), kante=.12))

def kommissarin():
    f = Figur(dict(id='st.kommissarin', name='Kommissarin', kopf=1.0, makro=dict(gender=0, age=.70, muscle=.48, weight=.55, height=.40), farben=dict(ringstark=0)))
    zarte_striche(f, '#3f2318').augen().mund(zahn='#f3ecdc'); lockenhaar(f); brauenhaar(f, [(.10, 7.545), (.22, 7.60), (.36, 7.62), (.50, 7.555)], ['#4b443f', '#5d5650', '#777069'], n=95, lang=.062, dick=.0066)
    f.kleid('toigo_wool_pants', ['#2b2f38']); f.kleid('toigo_ankle_boots_female', ['#2a211c'])
    hy, ny, sx = f.g('Hips')[1], f.g('Neck')[1], abs(f.g('LeftArm')[0]); mz = f.g('Spine1')[2]; ha, el = f.g('LeftHand'), f.g('LeftForeArm'); ax = ha - el; Lg = np.linalg.norm(ax); ax /= Lg
    vorn = lambda P: P[:, 2] > mz + .1; armu = lambda P: (np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - el) @ ax; armw = lambda P: np.linalg.norm(np.cross(np.stack([abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - el, ax), axis=1)
    # Bluse mit Knopfleiste
    b_ = stoffz(f, lambda V: mn(ab_(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'UpLeg', ab=.4), V[:, 1] - hy + .50, sx - .1 - abs(V[:, 0]), (np.sqrt((V[:, 0]/.60)**2 + (np.clip(ny + .22 - V[:, 1], 0, 9)/np.where(vorn(V), .62, .20))**2) - 1)*.6), lambda P: .07 + .12*np.clip((hy + 1.1 - P[:, 1])/.7, 0, 1), '#e4dccb', gl=6, polster=lambda P, N: .012*np.exp(-(P[:, 0]/.09)**6)*vorn(P) + .010*np.sin(P[:, 1]*4 + 5*abs(P[:, 0])), ton=lambda P: 1 - .22*np.exp(-((abs(P[:, 0]) - .10)/.012)**2)*vorn(P))
    knopf = lambda p, r, fa: [np.array(q) if i else q + p for i, q in enumerate(dreh([(0, .010), (r*.55, .010), (r*.62, .022), (r*.95, .020), (r, 0), (r, -.03)], 18, farbe=fa, rot=rotx(90)))]
    Kn = [tuple(knopf(aussen(f, 0, y, 1, .01, [b_]), .036, '#cfc6b2')) for y in [*np.arange(hy + .3, ny - .62, .36), ny - .455]]
    # Jacke: tailliert, offen getragen, mit Leiste, Pattentaschen, Naehten, zwei Knoepfen am Aermel
    auf = lambda y: np.interp(y, [hy - .8, hy + .5, ny - 1.5, ny - .5, ny + .3], [.40, .27, .30, .50, .62])
    def jf(V):
        arm = ab_(f, 'ForeArm', 'Hand', ab=.4) > 0; return mn(ab_(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', 'UpLeg', 'Hand', ab=.4), V[:, 1] - hy + .62, np.where(vorn(V), abs(V[:, 0]) - auf(V[:, 1]), 9), np.where(arm, Lg - .12 - armu(V), 9), (np.sqrt((V[:, 0]/.84)**2 + (np.clip(ny + .26 - V[:, 1], 0, 9)/.32)**2) - 1)*.6)
    ko = lambda P: (armw(P) > .8) | (armu(P) < -.2)
    patte = lambda P: vorn(P) & ko(P) & (abs(abs(P[:, 0]) - .80) < .30) & (abs(P[:, 1] - hy - .22) < .11); brust = lambda P: np.exp(-((P[:, 1] - (ny - 1.32))/.020)**2)*(abs(P[:, 0] - .62) < .24)*vorn(P)
    naht = lambda P: np.exp(-((abs(P[:, 0]) - np.interp(P[:, 1], [hy - .6, hy + 1, ny - .9], [.86, .66, .78]))/.014)**2)*ko(P)*(P[:, 1] < ny - .8)
    def jp(P, N): u = armu(P); a = ~ko(P); return .045*patte(P) - .018*naht(P) - .02*brust(P) + np.where(a, .034*np.sin(u*7.5 + 1.8*np.sin(P[:, 1]*4 + P[:, 2]*3))*np.exp(-(u/.8)**2) + .012*np.sin(u*11), .012*np.sin(P[:, 1]*3.7 + 2*np.sin(P[:, 0]*2.6))*(P[:, 1] < ny - 1.4))
    pr = lambda P: np.maximum(0, 1 - abs(np.maximum(abs(abs(P[:, 0]) - .80)/.30, abs(P[:, 1] - hy - .22)/.11) - 1)/.12)*vorn(P)*ko(P)
    j_ = stoffz(f, jf, lambda P: .16 + .16*np.clip((hy + .9 - P[:, 1])/.9, 0, 1), '#3b4a66', polster=jp, ton=lambda P: (1 - .30*naht(P))*(1 - .42*pr(P))*(1 - .5*brust(P))*(.965 + .035*np.sin(P[:, 1]*70)*np.sin((P[:, 0] + P[:, 2])*70)), n=2, gl=8, dick=.10)
    dunkel = '#1c2029'; alles = [b_, j_]
    for s_ in (1,): Kn += [tuple(knopf(aussen(f, s_*(auf(y) + .10), y, 1, .012, [j_]), .058, dunkel)) for y in (hy + .52, hy + .98, ny - 1.55)]
    for s_ in (1, -1): Kn.append(tuple(knopf(aussen(f, s_*.80, hy + .18, 1, .012, [j_]), .034, dunkel)))
    V, T, C = viele(Kn); w = np.clip((V[:, 1] - hy)/(ny - hy), 0, 1)[:, None]; W = np.where(w < .33, f.nur('Hips')*(1 - w*3) + f.nur('Spine')*w*3, np.where(w < .66, f.nur('Spine')*(2 - w*3) + f.nur('Spine1')*(w*3 - 1), f.nur('Spine1')*(3 - 3*w) + f.nur('Spine2')*(3*w - 2))); f.dazu('knoepfe', Teil(V, T, C, W, kante=.35))
    # Revers und Kragen: flache Blaetter, die auf der Jacke liegen
    def blatt(umr, farbe, teile, heb, rand=.62, s_=1, n=26):
        """gefuellte Flaeche aus zwei Randkurven (innen, aussen) auf der Kleidung"""
        A, B_ = [kurve(np.array(q, float), n) for q in umr]; V = []; T = []; m = 7
        for i in range(n):
            for k in range(m + 1): u = k/m; q = A[i]*(1 - u) + B_[i]*u; V.append(aussen(f, s_*q[0], q[1], 1, heb + .020*np.sin(np.pi*u), teile))
        V = np.array(V).reshape(n, m + 1, 3)
        for _ in range(8): Z = V.copy(); V[1:-1] = .5*Z[1:-1] + .25*(Z[2:] + Z[:-2]); Z = V.copy(); V[:, 1:-1] = .5*Z[:, 1:-1] + .25*(Z[:, 2:] + Z[:, :-2])
        for i in range(n - 1):
            for k in range(m): a, b = i*(m+1) + k, (i+1)*(m+1) + k; T += [(a, a+1, b), (a+1, b+1, b)] if s_ < 0 else [(a, b, a+1), (a+1, b, b+1)]
        V = V.reshape(-1, 3); U = V - [0, 0, .035]; o = len(V); rd = [i*(m+1) for i in range(n)] + [(n-1)*(m+1) + k for k in range(1, m+1)] + [i*(m+1) + m for i in range(n-2, -1, -1)] + [k for k in range(m-1, 0, -1)]
        for a, b in zip(rd, rd[1:] + rd[:1]): T += [(a, b, o + a), (b, o + b, o + a)]
        c = np.tile(hexc(farbe), (n*(m+1), 1)); e = np.array([1 - (1 - rand)*(k in (1, m - 1))*.6 for i in range(n) for k in range(m + 1)]); return np.vstack([V, U]), np.array(T), np.vstack([c*e[:, None], c*.7])
    R_ = []; H_ = []
    for s_ in (1, -1):
        R_.append(blatt([[(auf(hy + .95) + .0, hy + .95), (.31, ny - 1.4), (.45, ny - .6), (.60, ny - .10)], [(auf(hy + .95) + .03, hy + .95), (.62, ny - 1.35), (.86, ny - .80), (.80, ny - .22)]], '#33415b', [j_], .035, s_=s_))
        H_.append(blatt([[(.045, ny - .56), (.20, ny - .34), (.36, ny - .10), (.46, ny + .10)], [(.24, ny - .84), (.44, ny - .66), (.62, ny - .34), (.66, ny + .02)]], '#efe8d8', [j_, b_], .075, s_=s_, rand=.86))
    V, T, C = viele(R_ + H_); f.dazu('revers', Teil(V, T, C, np.tile(f.nur('Spine2'), (len(V), 1)), kante=.8))
    # Kragen etwas breiter umgeschlagen: deckt den Halssaum der Jacke ab
    kragenring(f, '#efe8d8', h=.30, auf=34, r0=.60, r1=.76); q = f.teile['kragen'][-1] if isinstance(f.teile['kragen'], list) else f.teile['kragen']; q.V[3::4] = (q.V[3::4] - f.g('Neck'))*[1.14, 1, 1.08] + f.g('Neck') - [0, .10, 0]
    # Dienstmarke am Guertel/Kette: Stern mit Feld fuer die Schrift (Text kommt im Film)
    yb = ny - 1.86; KP_ = [aussen(f, x, y, 1, .03, alles) for x, y in ((-.47, ny - .30), (-.40, ny - .6), (-.27, ny - 1.05), (-.10, ny - 1.5), (0, yb + .22), (.10, ny - 1.5), (.27, ny - 1.05), (.40, ny - .6), (.47, ny - .30))]
    f.an('Spine2', viele([kugel(p, .017, '#d8d2c0', 4) for p in kurve(np.array(KP_), 110)]), name='kette', kante=.2); zb = max(aussen(f, x, yb, 1, .03, alles)[2] for x in (-.2, 0, .2)); R = rotx(90)
    st = []; n = 48
    for k, (r0, z, fa) in enumerate(((.255, 0, '#8d6a20'), (.240, .030, '#d3a545'), (.150, .050, '#8d6a20'), (.142, .058, '#20304f'))): Q = [(r0*(1 + (.10*np.cos(a*8) if k < 2 else 0))*np.sin(a), r0*(1 + (.10*np.cos(a*8) if k < 2 else 0))*1.18*np.cos(a)) for a in np.linspace(0, 2*np.pi, n, endpoint=False)]; V = np.array([(x, y, z) for x, y in Q] + [(x, y, z - .03) for x, y in Q] + [(0, 0, z)]); T = [q for i in range(n) for q in ((2*n, i, (i+1) % n), (i, n + i, (i+1) % n), ((i+1) % n, n + i, n + (i+1) % n))]; st.append((V, np.array(T), np.tile(hexc(fa), (len(V), 1))))
    V, T, C = viele(st); f.an('Spine2', (V + np.array([0, yb, zb]), T, C), name='marke', kante=.6); f.fertig(AUS + 'kommissarin.glb'); print('Marke', [0, yb, zb + .058], 'hy', hy, 'ny', ny)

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
        q = np.stack([abs(V[:, 0]), V[:, 1], V[:, 2]], 1); u = (q - el) @ ax; a = ab_(f, 'ForeArm', 'Hand', ab=.4) > 0
        return mn(ab_(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', 'Arm', 'ForeArm', 'UpLeg', 'Hand', ab=.4), V[:, 1] - hy - ab, np.where(a, Lg - arm_ - .04 - u, 9), np.where(V[:, 2] > mz + .1, abs(V[:, 0]) - auf(V[:, 1], hy, ny), 9), (np.sqrt((V[:, 0]/.84)**2 + (np.clip(ny + .25 - V[:, 1], 0, 9)/.40)**2) - 1)*.6)
    return stoffz(f, m, d, farbe, n=2, gl=6, dick=.08, mu=['karo', strich, mu], polster=lambda P, N: .02*np.sin(P[:, 1]*4.4 + 2*np.sin(P[:, 0]*2.6)) + .02*np.sin(P[:, 1]*9 + 3*P[:, 0]))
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
    Vg = base()[0]; wa = np.exp(-(((abs(Vg[:, 0]) - .52)/.26)**2 + ((Vg[:, 1] - 6.82)/.30)**2))*(Vg[:, 2] > .3) + .8*np.exp(-((Vg[:, 0]/.55)**2 + ((Vg[:, 1] - 6.02)/.22)**2))*(Vg[:, 2] > .2); P = P + normalen(P, T0)*(.07*wa*ge)[:, None]
    li_ = np.where(Vg[:, 0] > 0, 1.0, .62); ha_ = np.exp(-(((abs(Vg[:, 0]) - .50)/.24)**2 + ((Vg[:, 1] - 6.58)/.30)**2))*(Vg[:, 2] > .2)*li_; ts_ = np.exp(-(((abs(Vg[:, 0]) - .33)/.15)**2 + ((Vg[:, 1] - 7.06)/.09)**2))*(Vg[:, 2] > .6); km_ = np.exp(-((Vg[:, 0]/.45)**2 + ((Vg[:, 1] - 5.98)/.20)**2))*(Vg[:, 2] > .0)
    P = P + ge[:, None]*np.stack([np.sign(Vg[:, 0])*.05*ha_, -.24*ha_ - .055*ts_ - .16*km_, .10*ha_ + .035*ts_ + .06*km_], 1)
    beu = np.sin(Vg[:, 0]*13 + 1.3*np.sin(Vg[:, 1]*7))*np.sin(Vg[:, 1]*11 + 2)*np.clip((abs(Vg[:, 0]) - .30)/.2, 0, 1); P = P + (normalen(P, T0)*(.030*beu*ge*(Vg[:, 2] > -.2))[:, None])
    bx = np.exp(-(P[:, 0]/1.25)**2 - ((P[:, 1] - 2.75)/1.25)**2)*(P[:, 2] > .3)*(1 - np.clip(kopf_*2, 0, 1))*~hand_; P = P + np.stack([P[:, 0]*.16*bx, -.12*bx, .62*bx], 1); Q = glatt(P, T0, 5, .5, ge | hand_); P[k] = Q[k]
    f.V = P; f.Nk = normalen(f.V, T0); f.Ng = f.glatte_normalen(); f.hautfarbe[:] = hexc('#ffffff'); l_ = hexc('#cfc4b0'); V0 = Vg; q = np.clip(1 - (V0[:, 0]/.285)**2, 0, 1); o = 6.612 + .088*q**.75; u = 6.600 - .086*q**.80; kk = np.where(V0[:, 1] > 6.606, o - V0[:, 1], V0[:, 1] - u); a = (np.clip(kk/.016 + .6, 0, 1)*(q > 0)*(V0[:, 2] > 1.3))[:, None]; f.hautfarbe = f.hautfarbe*(1 - a) + l_*a; f.hautfarbe[f.hinten] = hexc('#060705')
    f.st = Striche()   # keine gezeichneten Falten: Haut aus einem Guss
    # Wasserkoerper unter der Haut (Kopf und Rumpf), traegt Pflanzen und Schnecken sichtbar davor
    innen = np.setdiff1d(k[~ge[k]], f.hinten); m = np.zeros(len(f.V), bool); m[innen] = True; auge = np.zeros(len(f.V), bool)
    T = T0[m[T0].all(1)]; uq, inv = np.unique(T, return_inverse=True); t = inv.reshape(-1, 3); dd = np.where(hand_, .05, .17); dd = np.where(ge, .10, dd); PI = f.V - f.Nk*dd[:, None]; f.dazu('innen', Teil(PI[uq], t, np.tile(hexc('#ffffff'), (len(uq), 1)), f.W[uq], {q_: v[uq] for q_, v in f.M.items()}, f.Nk[uq], kante=0))
    rng = np.random.default_rng(12); B = np.unique(T0)
    f.mund(zahn='#8d7f4c', fleisch='#1d1618', zunge='#2e2c24')
    def klapp(M, V, hin=None):
        K = M['kiefer']; w = np.clip(-K[:, 1]/.40, 0, 1.2); D_ = K*np.array([1.7, 2.9, 1.05]); D_[:, 0] += -.20*w + .10*w*(V[:, 1] - 7.3); D_[:, 1] += .16*w*V[:, 0]/.3*.5
        if hin is not None: x = V[hin, 0]; D_[hin] += np.stack([-x*.25, 0*x, -(.16 + .3*abs(x))], 1)
        M['klapp'] = D_
    klapp(f.M, f.V, f.hinten)
    for L_ in f.teile.values():
        for t_ in L_:
            if 'kiefer' in t_.M: klapp(t_.M, t_.V)
    holgerhaar(f, '#2a261d', pony=30, seite=-26, hinten=-50, dicke=.028, breite=6.5, wild=3.2, reihen=2, stirn=50)
    # Bart: nasse, verklebte Bueschel mit Loechern dazwischen; Brauen fast weg
    rb = np.random.default_rng(31); LB = []; IB = []
    for x_, n_, l_ in ((-.255, 7, .20), (-.215, 5, .12), (-.105, 6, .10), (-.075, 8, .23), (.085, 4, .09), (.165, 9, .27), (.205, 6, .17), (.275, 5, .24), (-.17, 1, .05), (.02, 1, .06)):
        for _ in range(n_):
            x0 = x_ + rb.normal(0, .017); y0 = 6.84 - .22*abs(x0)**1.5 + rb.uniform(-.05, .01); I, Bb = anheften([(x0, y0), (x_*1.05 + (x0 - x_)*.6, y0 - .10), (x_*1.08, 6.655 - .12*abs(x_))]); P_ = (f.V[I]*Bb[..., None]).sum(1); N_ = (f.Nk[I]*Bb[..., None]).sum(1); P_ = P_ + N_*np.array([[.004], [.035], [.030]]); P_ = np.vstack([P_, P_[-1] + np.array([x_*.12, -l_*rb.uniform(.6, 1.1), .012])]); v_, t_, c_ = rohr(kurve(P_, 9), np.array([.6, 1, 1, .95, .85, .7, .55, .35, .1])*.0135, ['#1d1912', '#29231a', '#18170f'][_ % 3], 5); LB.append((v_, t_, c_)); IB.append(np.full(len(v_), I[1][0]))
    V, T, C = viele(LB); i_ = np.concatenate(IB); f.dazu('bart', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {q_: v_[i_] for q_, v_ in f.M.items() if q_ != 'klapp'}, kante=.15))
    brauenhaar(f, [(.12, 7.50), (.24, 7.555), (.38, 7.56), (.54, 7.47)], ['#2f281c', '#3b3224'], n=5, lang=.05, dick=.006)
    # Hautlappen: oben angewachsen, unten frei, mit ausgefranstem Rand
    def lappen(oben, laenge, seed, raus=.05, farbe='#8b8468'):
        rl = np.random.default_rng(seed); Kp = kurve(np.array(oben, float), 15); I, Bb = anheften(Kp); A_ = (f.V[I]*Bb[..., None]).sum(1); N_ = (f.Nk[I]*Bb[..., None]).sum(1); N_ /= np.linalg.norm(N_, axis=1, keepdims=True); m_ = 13; zz = np.convolve(rl.uniform(.45, 1.15, 17), [.25, .5, .25], 'valid'); V_ = []; C_ = []
        for i in range(15):
            q = i/14; ll = laenge*zz[i]*np.sin(np.pi*(.10 + .80*q))**.6
            for j in range(m_): u = j/(m_ - 1); d_ = raus*(np.sin(u*2.2)*.9 + .35*u*np.sin(q*9 + seed)); V_.append(A_[i] + N_[i]*(.004 + d_) + np.array([.02*np.sin(u*5 + q*7)*u, -ll*u, 0])); C_.append(hexc(farbe)*(1.05 - .45*u + .10*np.sin(q*23 + u*9)) if u < .93 else hexc('#b9b29a'))
        T_ = np.array([[(i*m_ + j), (i*m_ + j + 1), ((i + 1)*m_ + j)] for i in range(14) for j in range(m_ - 1)] + [[(i*m_ + j + 1), ((i + 1)*m_ + j + 1), ((i + 1)*m_ + j)] for i in range(14) for j in range(m_ - 1)]); ix = np.repeat(I[:, 0], m_); f.dazu('lappen', Teil(np.array(V_), T_, np.array(C_), f.W[ix], {q_: v_[ix] for q_, v_ in f.M.items()}, kante=.35))
    lappen([(.36, 6.98), (.46, 6.93), (.58, 6.97)], .42, 1); lappen([(-.33, 6.76), (-.43, 6.72), (-.55, 6.80)], .30, 2, .035); lappen([(.18, 6.34), (.30, 6.36), (.42, 6.45)], .40, 3, .04); lappen([(-.34, 6.32), (-.18, 6.24), (-.02, 6.22)], .34, 4, .04); lappen([(.20, 7.80), (.29, 7.76), (.38, 7.80)], .20, 5, .025)
    # Algen und Schlick im Haar: lange nasse Faeden, die am Kopf kleben und ueber Schlaefe und Stirn haengen
    K = kform(f); L = []; GR = ['#2c3a1c', '#39481f', '#1f2b18', '#4a4a24', '#2a2f1d']
    for i in range(46):
        a = rng.uniform(-115, 115); a = a if i > 7 else (-34, 41, -58, 66, 12, -80, 84, -12)[i]; e0 = rng.uniform(52, 80); e1 = np.interp(abs(a), [0, 30, 60, 115], [22, 14, -16, -40]) + rng.uniform(-9, 14); m = 22; q = np.linspace(0, 1, m); w = rng.uniform(1.5, 4); ph = rng.uniform(0, 6); P = [K.p(D(a + 3.4*np.sin(u*w*2 + ph)*u), D(e0 + (e1 - e0)*u), .115*(1 - u) + .022 + .010*np.sin(u*9 + ph)) for u in q]
        b = rng.uniform(.014, .034); v, t, c = rohr(P, np.interp(q, [0, .1, .7, 1], [.3, 1, .9, .15])*b*K.skal, GR[i % 5], 6, flach=.4); L.append((v, t, np.clip(c*rng.uniform(.8, 1.2), 0, 1)))
    for i in range(60):   # Schlickklumpen
        a, e = rng.uniform(-125, 125), rng.uniform(30, 82); L.append(kugel(K.p(D(a), D(e), .085), rng.uniform(.018, .05)*K.skal, ['#2b2619', '#37301f', '#24281a'][i % 3], 5, (1.3, .6, 1.2)))
    V, T, C = viele(L); f.dazu('algen', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), kante=.25))
    f.kleid('toigo_wool_pants', ['#35332a'], lift=.12); f.kleid('shoes05', ['#2b2620'])
    hemdjacke(f, '#6d3526', '#2a1c19', lambda y, a, b: np.interp(y, [a - 1, a + .3, b - 1.6, b - .4, b + .3], [.75, .95, .85, .45, .62]), ab=-.35, arm_=.30, d=.12)
    BL = ('klapp', 'kiefer', 'spalt', 'offen', 'spitz', 'vor', 'press', 'lid_l', 'lid_r', 'auf_l', 'auf_r', 'b_innen_l', 'b_innen_r', 'b_runter_l', 'b_runter_r', 'ecke_runter_l', 'ecke_runter_r', 'breit_l', 'breit_r', 'unterlippe', 'oberlippe_l', 'oberlippe_r', 'kinn_hoch', 'traurig', 'stuelp'); alt = figur.glb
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
