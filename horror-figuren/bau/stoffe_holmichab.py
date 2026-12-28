"""Schneiderei fuer "Hol mich ab" (uebernommen aus stoffe_halbpapa.py): Stoff mit Dicke, Zuschnitt, Haare aus einzelnen Straehnen."""
import numpy as np
from figur import *
from scipy.spatial import cKDTree
D = np.radians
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
def brauenhaar(f, punkte, farben, n=70, lang=.075, dick=.0085, seed=2, flach=0):
    """Augenbrauen aus einzelnen Haaren, folgen der Mimik"""
    rng = np.random.default_rng(seed); L = []; IX = []; BX = []; K = kurve(np.array(punkte, float), 60)
    for sg in (1, -1):
        for i in range(n):
            u = (i + rng.uniform(-.5, .5))/n; u = min(max(u, 0), 1); p = K[int(u*59)]; w = K[min(59, int(u*59) + 3)] - K[max(0, int(u*59) - 3)]; w = w[:2]/max(np.linalg.norm(w[:2]), 1e-9); br = np.interp(u, [0, .2, .6, 1], [.030, .038, .026, .008]); hoch = np.interp(u, [0, .25, 1], [.55, .22, .0] if flach else [1.1, .5, .05]); q = np.array([w[0] - w[1]*hoch, w[1] + w[0]*hoch]); q /= np.linalg.norm(q); l = lang*rng.uniform(.7, 1.15); st = p[:2] + np.array([-w[1], w[0]])*rng.uniform(-1, .7)*br
            I, B = anheften([(sg*(st[0] + q[0]*l*k), st[1] + q[1]*l*k) for k in (0, .5, 1)]); P = (f.V[I]*B[..., None]).sum(1) + (f.Nk[I]*B[..., None]).sum(1)*np.array([[.002], [.007], [.002]] if flach else [[.004], [.016], [.010]]); v, t, c = rohr(kurve(P, 5), np.array([.8, 1.1, 1., .7, .15])*dick, farben[i % len(farben)], 4); L.append((v, t, c)); IX.append(np.tile(I[1], (len(v), 1))); BX.append(np.tile(B[1], (len(v), 1)))
    # Mimik genau an der Hautstelle abgegriffen (28.12.): sonst springen Nachbarhaare auf verschiedene Netzpunkte und die Braue zerfaellt in Flecken
    V, T, C = viele(L); i_ = np.concatenate(IX); b_ = np.concatenate(BX)[..., None]; f.dazu('brauen', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {q_: (v[i_]*b_).sum(1) for q_, v in f.M.items()}, kante=0))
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
def schnauz(f, farben, n=150, seed=3, nass=0., M=None):
    """dichter Schnauzbart: kurze Strähnen von der Nase ueber die Oberlippe"""
    rng = np.random.default_rng(seed); L = []; IX = []; hb = np.unique(koerper()); tr = cKDTree(f.V[hb])
    for i in range(n):
        x = rng.uniform(-1, 1); x0 = x*.27; y0 = 6.86 - .10*abs(x)**1.5 + rng.uniform(-.05, .02); y1 = 6.63 - .07*abs(x)**2 - rng.uniform(0, .05) - nass*.05; I, B = anheften([(x0*.75, y0), (x0*1.12, (y0 + y1)/2), (x0*1.25 + rng.uniform(-.02, .02), y1)]); P = (f.V[I]*B[..., None]).sum(1); N = (f.Nk[I]*B[..., None]).sum(1); P = P + N*np.array([[.02], [.105], [.075]])
        K = kurve(P, 7); v, t, c = rohr(K, np.array([.028, .038, .04, .038, .032, .022, .006]), farben[i % len(farben)], 5); L.append((v, t, c)); IX.append(np.full(len(v), I[1][0]))
    V, T, C = viele(L); ix = np.concatenate(IX); return f.dazu('bart', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {k: q[ix] for k, q in f.M.items()}, kante=.35))

