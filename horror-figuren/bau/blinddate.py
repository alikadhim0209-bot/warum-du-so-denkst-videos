"""Figuren fuer "Das vierte Date". Aufruf: MH_DATA=<ordner> python3 blinddate.py [name ...]  ->  web/modelle/bd-<name>.glb
viktor: um 40, glatt zurueckgekaemmtes dunkles Haar mit grauen Schlaefen, dunkelgrauer Anzug. clara: Anfang 30, kastanienbraun hochgesteckt, weinrotes Kleid. marie: ihre Schwester, lange blonde Haare, gruener Mantel (nur auf Fotos).
kellnerin und sechs Gaeste (g1..g6), alle klar verschieden. Gesichter werden zur Laufzeit ins Register eingetragen, gemeinsame Dateien bleiben unveraendert."""
import sys, os
from alle import *
import figur as _fig, koepfe
from koepfe import k
D = np.radians
_platte = _fig.nagelplatte
def _platte_glatt(P, N, W, q, farbe, rand):   # Nagel bleibt eine starre, glatte Platte knapp ueber der Haut
    t = _platte(P, N, W, q, farbe, rand); n = np.asarray(N).mean(0); t.V = t.V + n/np.linalg.norm(n)*.007; t.W = np.tile(np.asarray(t.W).mean(0), (len(t.V), 1)); return t
_fig.nagelplatte = _platte_glatt
def stufe(x, a, b): x = np.clip((x - a)/(b - a), 0, 1); return x*x*(3 - 2*x)
def rohr(P, r, K=5):
    P = np.array(P, float); n = len(P); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); r = np.broadcast_to(r, n); V = []; u = np.cross(tg[0], [.3, .2, 1.]); u /= np.linalg.norm(u)
    for i in range(n):
        u = u - tg[i]*(u @ tg[i]); u /= np.linalg.norm(u); q = np.cross(tg[i], u); w = 2*np.pi*np.arange(K)/K; V.append(P[i] + r[i]*(np.outer(np.cos(w), u) + np.outer(np.sin(w), q)))
    i, j = np.meshgrid(np.arange(n - 1), np.arange(K), indexing='ij'); i, j = i.ravel(), j.ravel(); a, b = i*K + j, i*K + (j + 1) % K
    return np.vstack(V), np.vstack([np.stack([a, b, a + K], 1), np.stack([b, b + K, a + K], 1)])
class Bund:   # sammelt viele Straehnen zu einem Netz
    def __init__(s): s.V, s.T, s.C, s.o = [], [], [], 0
    def dazu(s, P, r, c, K=5): v, t = rohr(P, r, K); s.V.append(v); s.T.append(t + s.o); s.C.append(np.repeat(np.broadcast_to(c, (len(P), 3)), K, 0) if np.ndim(c) > 1 else np.tile(c, (len(v), 1))); s.o += len(v)
    def fertig(s, f, name, W=None, kante=.35):
        V = np.vstack(s.V)
        if len(V) > 60000:   # grosse Haarnetze teilen, sonst laeuft der Spieler ueber
            T = np.vstack(s.T); C = np.vstack(s.C); m = len(V)//60000 + 1; g = np.minimum(T.min(1)*m//len(V), m - 1)
            for i in range(m): q = T[g == i]; u, inv = np.unique(q, return_inverse=True); f.dazu(name + str(i), Teil(V[u], inv.reshape(-1, 3), C[u], np.tile(f.nur('Head'), (len(u), 1)), kante=kante))
            return f
        return f.dazu(name, Teil(V, np.vstack(s.T), np.vstack(s.C), np.tile(f.nur('Head'), (len(V), 1)) if W is None else W(V), kante=kante))
ri = lambda a, e: np.array([np.sin(D(a))*np.cos(D(e)), np.sin(D(e)), np.cos(D(a))*np.cos(D(e))])
def bogen(d0, d1, n):   # kuerzester Weg ueber den Kopf
    om = np.arccos(np.clip(d0 @ d1, -1, 1)); u = np.linspace(0, 1, n)[:, None]; return (np.sin((1 - u)*om)*d0 + np.sin(u*om)*d1)/np.sin(om), u[:, 0]
ansatz = lambda d: np.interp(d, [0, 30, 50, 66, 78, 92, 120, 180], [31, 30, 24, 12, -4, -14, -34, -42])

def zopfhaar(f, farbe, seed=4):
    """nach hinten gebundenes, leicht welliges Haar: jede Straehne laeuft vom Ansatz ueber den Kopf in den Zopfgummi, dann faellt der Schwanz"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); B = Bund(); ziel = ri(180, 22); kn = K.p(D(180), D(22), .20)
    for lage, (N, off) in enumerate(((300, .03), (260, .075), (150, .12))):
        for i in range(N):
            a = 360*(i + rng.uniform(-.5, .5))/N - 180; d = abs(a); e = ansatz(d) + (0 if lage == 0 else rng.uniform(4, 34)); d0 = ri(a, min(e, 84)); d1 = ziel + rng.normal(0, .055, 3); d1 /= np.linalg.norm(d1); R, u = bogen(d0, d1, 15)
            P = [K.p(np.arctan2(x[0], x[2]), np.arcsin(np.clip(x[1], -1, 1)), .012 + (.05 + off)*np.sin(np.pi*min(.5, .05 + q*.75)) + .05*np.sin(q*np.pi)*(d < 60) + .10*stufe(q, .8, 1)) for x, q in zip(R, u)]
            B.dazu(P, S*rng.uniform(.030, .050)*np.minimum(1, .30 + u*5), np.clip(col*rng.uniform(.76, 1.18)*(1 + .34*np.exp(-((u - .32)/.09)**2))[:, None], 0, 1))
    for i in range(170):   # Pferdeschwanz: Bogen nach hinten oben, dann schwer nach unten, Spitzen drehen ein
        w = rng.uniform(0, 2*np.pi); r = np.sqrt(rng.uniform(0, 1)); x, y = r*np.cos(w), r*np.sin(w); L = 2.75*rng.uniform(.80, 1.05); ph = rng.uniform(0, 6); u = np.linspace(0, 1, 20); br = (.10 + .30*np.sin(np.pi*np.minimum(1, .12 + u*.75)))*S
        P = np.stack([kn[0] + x*br + .06*S*np.sin(u*7 + ph)*u, kn[1] + y*br*.8 + S*(.22*np.sin(np.minimum(u*3.4, np.pi)) - L*stufe(u, .10, 1.25)*1.12), kn[2] - S*(.16 + .42*np.sin(np.minimum(u*2.6, 2.6))) - y*br*.7 + .05*S*np.sin(u*6 + ph*.5)*u], 1); P[0] = kn + [x*.10*S, y*.10*S, 0]
        B.dazu(P, S*rng.uniform(.026, .048)*np.sqrt(np.clip((1 - u)/.16, .02, 1)), np.clip(col*rng.uniform(.70, 1.2)*(1 + .30*np.exp(-((u - .28)/.08)**2))[:, None], 0, 1))
    for i in range(26):   # feine lose Haerchen an Stirn und Schlaefen
        s = 1 if i % 2 else -1; a = s*rng.uniform(46, 74); q = K.p(D(a), D(ansatz(abs(a)) - 1), .02); h = K.richt(D(a), 0); L = rng.uniform(.35, 1.15); u = np.linspace(0, 1, 12); b = rng.uniform(.04, .16)
        B.dazu([q + h*S*(.03 + .15*np.sin(x*2.3)) + np.array([s*b*np.sin(x*3)*S*.5, -L*S*x, .10*S*np.sin(x*2.4)]) for x in u], S*.018*np.sqrt(1 - u*.98), col*1.08)
    B.fertig(f, 'locken'); v = dreh([(.13, -.07), (.20, -.05), (.215, 0), (.20, .05), (.13, .07)], 22, p=kn + [0, .0, -.06], farbe='#e8e2d2', rot=rotx(-70)); f.an('Head', v, name='gummi'); return f

SAUM = .62   # Pullover endet als gerader Bund ueber der Leiste, darunter nur Hose
def oberteil(f, farbe, dick, falten, hals=-.02, mu=None, bis=1.90, unten=.17):
    def m(V):
        ok = region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Hips', ab=.45) & (V[:, 1] > f.g('Hips')[1] + unten) | region(f, 'Arm', ab=.55)
        for s in ('Left', 'Right'): e, h = f.g(s + 'ForeArm'), f.g(s + 'Hand'); u = h - e; ok |= region(f, s + 'Arm', s + 'ForeArm', ab=.5) & ((V - e) @ u/(u @ u) < bis - 1)
        return ok & (V[:, 1] < f.g('Neck')[1] + hals)
    f.huelle(m, lambda P: dick + .12*stufe(-P[:, 1], -f.g('Hips')[1] - .4, -f.g('Hips')[1] + .5), farbe, glatt=6, falten=falten, mu=mu); return f.teile['kleidung'][-1]
def bund(f, t, farbe, r, ohne=None):
    """gestrickter Bund mit Dicke an allen offenen Kanten (Hals, Aermel, Saum)"""
    u, z = np.unique(np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1), axis=0, return_counts=True); G = {}
    for a, b in u[z == 1]: G.setdefault(a, []).append(b); G.setdefault(b, []).append(a)
    offen = set(G)
    while offen:
        L = [offen.pop()]
        while True:
            n = [x for x in G[L[-1]] if x in offen]
            if not n: break
            offen.discard(n[0]); L.append(n[0])
        if len(L) < 8 or (ohne and ohne(t.V[L])): continue
        P = t.V[L]; w = t.W[L]
        for _ in range(5): P = .5*P + .25*(np.roll(P, 1, 0) + np.roll(P, -1, 0))
        t.V[L] = P; n = len(L); tg = np.roll(P, -1, 0) - np.roll(P, 1, 0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); m = P.mean(0); K = 8; V = []; T = []; W = []
        ax = np.linalg.svd(P - m)[2][2]; rad = P - m; rad -= np.outer(rad @ ax, ax); rad /= np.maximum(np.linalg.norm(rad, axis=1, keepdims=True), 1e-9)
        for i in range(n):
            for q in range(K): a = 2*np.pi*q/K; V.append(P[i] + r*(rad[i]*np.cos(a)*.8 + ax*np.sin(a)*1.9)); W.append(w[i])
        for i in range(n):
            for q in range(K): a, b, c, d = i*K + q, i*K + (q + 1) % K, ((i + 1) % n)*K + q, ((i + 1) % n)*K + (q + 1) % K; T += [(a, b, c), (b, d, c)]
        V = np.array(V); T = np.array(T); N = normalen(V, T)
        if ((V - np.repeat(P, K, 0))*N).sum() < 0: T = T[:, ::-1]
        f.dazu('kleidung', Teil(V, T, np.tile(hexc(farbe), (len(V), 1)), np.array(W), kante=.7))
def naht(f):   # Hals ohne Loch: am Kragenrand nichts weglassen, Kopf- und Rumpfnetz bleiben auch beim Schlucken verbunden
    from figur import koerper
    g = f.g('Neck')[1]; f.weg = {i for i in f.weg if not (f.V[i, 1] > g - .32 and abs(f.V[i, 0]) < 1.05)}; T = koerper(); hd = np.isin(T, np.where(f.W0[:, f.names.index('mixamorig:Head')] > .3)[0]).any(1); r = np.intersect1d(T[hd], T[~hd])
    for k in f.M: f.M[k] = f.M[k].copy(); f.M[k][r] = 0
    # Gewichte zwischen Hals und Kopf glaetten, sonst klappt beim Drehen ein Hautdreieck um
    m = (f.V[:, 1] > g - .15) & (f.V[:, 1] < g + 1.15) & (f.V[:, 2] < .95); m[list(f.hinten)] = False; E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); W = f.W.copy()
    for _ in range(14):
        S = W.copy(); n = np.ones(len(W)); np.add.at(S, E[:, 0], W[E[:, 1]]); np.add.at(S, E[:, 1], W[E[:, 0]]); np.add.at(n, E.ravel(), 1); W[m] = (S/n[:, None])[m]
    f.W = W
    return f
def haende(f):
    """Haende als eigenes, zweimal gerundetes Netz (Loop): glatte Finger statt Ecken, die Naegel sitzen auf der gerundeten Haut"""
    from figur import koerper, nagelplatte, nagelflaechen
    from scipy.sparse import csr_matrix
    T0 = koerper(); ix = [i for i, n in enumerate(f.names) if 'Hand' in n or 'ForeArm' in n]; w = f.W0[:, ix].sum(1); weg = np.zeros(len(f.V), bool); weg[list(f.weg)] = True; m = (w > .5)[T0].all(1) & ~weg[T0].all(1); alt = getattr(f, 'falsch', np.zeros(len(T0), bool)); m &= ~alt; f.falsch = alt | m
    u, inv = np.unique(T0[m], return_inverse=True); T = inv.reshape(-1, 3); V, W, C = f.V[u], f.W[u], f.hautfarbe[u]; n0 = len(u)
    for _ in range(2):
        n = len(V); E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); e, iv, z = np.unique(E, axis=0, return_inverse=True, return_counts=True); iv = iv.ravel(); k = len(T); geg = np.concatenate([T[:, 2], T[:, 0], T[:, 1]]); rand = z == 1; rv = np.zeros(n, bool); rv[e[rand].ravel()] = True
        A = np.zeros((n, 0)); val = np.zeros(n); np.add.at(val, e.ravel(), 1); be = 1/val*(.625 - (.375 + .25*np.cos(2*np.pi/val))**2); I, J, X = [], [], []
        dazu = lambda i, j, x: (I.append(np.asarray(i)), J.append(np.asarray(j)), X.append(np.broadcast_to(x, len(np.asarray(i))).astype(float)))
        inn = np.arange(n)[~rv]; dazu(inn, inn, 1 - (val*be)[inn]); dazu(np.where(rv)[0], np.where(rv)[0], 1.)
        for a, b in ((0, 1), (1, 0)): q = ~rv[e[:, a]]; dazu(e[q, a], e[q, b], be[e[q, a]])
        ee = np.arange(len(e)) + n; g = np.where(rand, .5, .375); dazu(ee, e[:, 0], g); dazu(ee, e[:, 1], g); q = ~rand[iv]; dazu(iv[q] + n, geg[q], .125)
        S = csr_matrix((np.concatenate(X), (np.concatenate(I), np.concatenate(J))), shape=(n + len(e), n)); V, W, C = S @ V, S @ W, S @ C; a, b, c = iv[:k] + n, iv[k:2*k] + n, iv[2*k:] + n; i, j, q = T.T; T = np.vstack([np.stack(x, 1) for x in ((i, a, c), (a, j, b), (c, b, q), (a, b, c))])
    N = normalen(V, T); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); f.dazu('haende', Teil(V, T, C, W, N=N, kante=1)); wo = {x: i for i, x in enumerate(u.tolist())}
    for _, I, q in nagelflaechen():
        if not all(x in wo for x in I.tolist()): continue
        i = [wo[x] for x in I.tolist()]; f.dazu('naegel', nagelplatte(V[i], N[i], W[i], q, hexc(f.f['nagel']), hexc(f.f['nagelrand'])))
    return f
def fein(t):   # jedes Dreieck in vier teilen
    E = np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1); u, inv = np.unique(E, axis=0, return_inverse=True); inv = inv.ravel(); n = len(t.V); m = len(t.T); a, b, c = inv[:m] + n, inv[m:2*m] + n, inv[2*m:] + n; i, j, q = t.T.T
    for k_ in ('V', 'C', 'W', 'N'):
        x = getattr(t, k_)
        if x is not None: setattr(t, k_, np.vstack([x, (x[u[:, 0]] + x[u[:, 1]])/2]))
    t.T = np.vstack([np.stack(x, 1) for x in ((i, a, c), (a, j, b), (c, b, q), (a, b, c))])
def locken(f, farbe, lang=1.0, seed=3):
    """Echte Locken: jede Straehne ein eigener Korkenzieher vom Ansatz ueber den Kopf bis zum Kinn, vier Lagen, Farbe je Straehne leicht anders"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); V = []; T = []; C = []; o = 0; col = hexc(farbe); D = np.radians; m = 5
    def ansatz(d): return np.interp(d, [0, 30, 52, 72, 95, 120, 180], [35, 32, 16, 6, -10, -30, -38])
    def eine(a, e0, e1, fall, r, dick, off, weg):
        nonlocal o
        n0 = 12; G = []; Nn = []
        for u in np.linspace(0, 1, n0): aa = D(a + weg*u**1.3); e = D(e0 + (e1 - e0)*u); G.append(K.p(aa, e, .03 + off*np.sin(np.pi*min(1, .15 + u*.60)))); Nn.append(K.richt(aa, e))
        p = G[-1]; h = np.array([p[0] - K.c[0], 0, p[2] - K.c[2]]); h /= max(np.linalg.norm(h), 1e-6)
        k2 = max(2, int(fall*8)); weit = rng.uniform(-.02, .10)
        for i in range(1, k2 + 1): u = i/k2; G.append(p + np.array([0, -fall*S*u, 0]) + h*S*(weit*np.sin(u*2.6) - .10*u*u)); Nn.append(h)
        G = np.array(G); Nn = np.array(Nn); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G, axis=0), axis=1))]; L = s[-1]; steig = rng.uniform(.26, .36)*S; n = int(np.clip(L/steig*7, 20, 90)); q = np.linspace(0, L, n); P = np.stack([np.interp(q, s, G[:, k]) for k in range(3)], 1); N = np.stack([np.interp(q, s, Nn[:, k]) for k in range(3)], 1)
        tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); N -= tg*(N*tg).sum(1, keepdims=True); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); B = np.cross(tg, N); u = q/L; ph = rng.uniform(0, 6.3) + q/steig*2*np.pi*rng.choice([-1, 1]); R = r*S*stufe(u, .03, .35)*(1 - .35*stufe(u, .8, 1))
        H = P + (N*np.cos(ph)[:, None] + B*np.sin(ph)[:, None])*R[:, None] + N*(R*.55)[:, None]; th = np.gradient(H, axis=0); th /= np.linalg.norm(th, axis=1, keepdims=True); a1 = N - th*(N*th).sum(1, keepdims=True); a1 /= np.maximum(np.linalg.norm(a1, axis=1, keepdims=True), 1e-9); b1 = np.cross(th, a1)
        d = dick*S*np.minimum(1, .5 + u*5)*np.sqrt(np.clip((1 - u)/.10, .03, 1)); w = np.arange(m)*2*np.pi/m; X = H[:, None] + (a1[:, None]*np.cos(w)[None, :, None]*1. + b1[:, None]*np.sin(w)[None, :, None]*1.5)*d[:, None, None]
        f_ = rng.uniform(.72, 1.28); hell = 1 + .55*np.clip(np.cos(ph), 0, 1)**3; c = np.clip(col*f_*hell[:, None], 0, 1); V.append(X.reshape(-1, 3)); C.append(np.repeat(c, m, 0))
        i, j = np.meshgrid(np.arange(n - 1), np.arange(m), indexing='ij'); i, j = i.ravel(), j.ravel(); A, B_, A2, B2 = i*m + j, i*m + (j + 1) % m, (i + 1)*m + j, (i + 1)*m + (j + 1) % m; T.append(np.stack([np.stack([A, B_, A2], 1), np.stack([B_, B2, A2], 1)], 1).reshape(-1, 3) + o); o += n*m
    for i in range(150):   # Oberkopf: Wurzeln bis zum Wirbel, damit keine Kappe zu sehen ist
        a = (i*137.508 + 180) % 360 - 180; d = abs(a); sg = np.sign(a) or 1; e0 = min(88, 50 + 40*((i + .5)/150)**.8); weg = sg*(np.interp(d, [0, 25, 50, 80, 180], [62, 48, 26, 8, 0]) + rng.uniform(-8, 8)); dd = min(180, d + abs(weg))
        eine(a, e0, rng.uniform(-4, 8) if d > 46 else rng.uniform(4, 14), max(.25, lang*np.interp(dd, [0, 45, 70, 110, 180], [.35, .60, 1.0, 1.1, 1.0]) + rng.uniform(-.14, .16)), rng.uniform(.060, .095), rng.uniform(.026, .036), rng.uniform(.20, .40), weg)
    for i in range(26):   # lose Locken in die Stirn
        a = rng.uniform(-52, 52); eine(a, 44 + rng.uniform(-6, 10), rng.uniform(20, 28), rng.uniform(.10, .30), rng.uniform(.055, .08), rng.uniform(.024, .032), rng.uniform(.12, .24), np.sign(a)*rng.uniform(4, 16))
    for lage, (n, off) in enumerate(((64, .10), (62, .18), (54, .26), (40, .32))):
        for i in range(n):
            a = 360*(i + .5*(lage % 2))/n + rng.uniform(-3, 3); a = (a + 180) % 360 - 180; d = abs(a); sg = np.sign(a) or 1; vorn = d < 46
            e0 = min(86, ansatz(d) + (3 if lage == 0 else rng.uniform(10, 26) + lage*9)); weg = sg*(np.interp(d, [0, 20, 46, 70, 180], [58, 46, 26, 6, 0]) + rng.uniform(-7, 7))
            fall = lang*(np.interp(min(180, d + abs(weg)), [0, 45, 70, 110, 180], [.35, .55, .95, 1.05, .95]) + rng.uniform(-.16, .12)) - lage*.05
            eine(a, e0, rng.uniform(-6, 6) if not vorn else rng.uniform(4, 14), max(.2, fall), rng.uniform(.045, .075), rng.uniform(.024, .034), off, weg)
    V = np.vstack(V); return f.dazu('haare_s', Teil(V, np.vstack(T), np.vstack(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.35))

def buendchen(f, farbe, K=28):   # Aermelabschluss, der bis ans Handgelenk reicht: keine schwarze Luecke zwischen Aermel und Hand
    haut = f.V; stoff = np.vstack([t.V for t in f.teile['kleidung']])
    for s in ('Left', 'Right'):
        a, h = f.g(s + 'ForeArm'), f.g(s + 'Hand'); L = np.linalg.norm(h - a); e = (h - a)/L; u = np.cross(e, [0, 0, 1.]); u /= np.linalg.norm(u); q = np.cross(e, u); wi = np.arange(K)/K*2*np.pi
        def ring(P, m, b, plus):
            d = P - a; x = d @ e; o = d - np.outer(x, e); P2 = np.stack([o @ u, o @ q], 1); ok = (abs(x - m) < b) & (np.linalg.norm(P2, axis=1) < 1.1); P2 = P2[ok]; c = (P2.min(0) + P2.max(0))/2; r = np.array([((P2 - c) @ [np.cos(w), np.sin(w)]).max() for w in wi]); return c, r + plus
        d = stoff - a; x = d @ e; nah = np.linalg.norm(d - np.outer(x, e), axis=1) < 1.1; ende = x[nah & (x > L*.6) & (x < L*1.5)].max(); c0, r0 = ring(stoff, ende - .10, .14, -.012); c1, r1 = ring(haut, ende + .12, .12, .030); V = []; W = []
        for m, k, dr, gh in ((ende - .16, 0, 0, 0), (ende - .01, 0, 0, .1), (ende + .06, .55, .02, .3), (ende + .15, .95, .02, .6), (ende + .20, 1, .0, .75), (ende + .19, 1, -.05, .75)):
            c = c0 + (c1 - c0)*k; r = r0 + (r1 - r0)*k + dr
            for w, rr in zip(wi, r): V.append(a + e*m + u*(c[0] + rr*np.cos(w)) + q*(c[1] + rr*np.sin(w))); W.append(f.nur(s + 'ForeArm')*(1 - gh) + f.nur(s + 'Hand')*gh)
        T = []; n = len(V)//K
        for i in range(n - 1):
            for k in range(K): A = i*K + k; B = i*K + (k + 1) % K; T += [(A, B, A + K), (B, B + K, A + K)]
        V = np.array(V); T = np.array(T); nn = np.cross(V[T[0][1]] - V[T[0][0]], V[T[0][2]] - V[T[0][0]])
        if nn @ (V[T[0][0]] - (a + e*(ende - .16) + u*c0[0] + q*c0[1])) < 0: T = T[:, ::-1]
        f.dazu('kleidung', Teil(V, T, np.tile(hexc(farbe), (len(V), 1)), np.array(W), kante=.6)); print('Buendchen', s, round(ende/L, 3), r0.mean().round(3), r1.mean().round(3))

def flicken(t):   # ein kleines Loch bleibt im Netz: schmaler Streifen gleicher Farbe direkt dahinter
    V = np.asarray(t.V); y0, y1 = V[:, 1].min(), V[:, 1].max(); ys = np.linspace(y0 + .25*(y1 - y0), y1 - .16*(y1 - y0), 40); nv = []; nt = []; ix = []; n = len(V)
    for i, y in enumerate(ys):
        for x in (-.09, 0, .09):
            k = int(np.argmin((V[:, 0] - x)**2 + (V[:, 1] - y)**2 - .15*V[:, 2])); nv.append((x, y, V[k, 2] - .012)); ix.append(k)
        if i: a = n + 3*i; nt += [(a - 3, a - 2, a), (a - 2, a + 1, a), (a - 2, a - 1, a + 1), (a - 1, a + 2, a + 1)]
    t.V = np.vstack([V, nv]); t.T = np.vstack([np.asarray(t.T), nt]); t.C = np.vstack([np.asarray(t.C), np.asarray(t.C)[ix]]); t.W = np.vstack([np.asarray(t.W), np.asarray(t.W)[ix]])
    if t.N is not None: t.N = np.vstack([np.asarray(t.N), np.asarray(t.N)[ix]])

def schlips(f, farbe):   # Krawatte ohne Innenlinien, etwas vor dem Hemd; kleine Loecher im Netz schliessen
    for t in f.teile['kleidung']:
        C = np.asarray(t.C); rot = np.abs(C - hexc(farbe)).sum(1) < .12
        if rot.mean() < .9: continue
        _, erst, id_ = np.unique(np.round(t.V, 3), axis=0, return_index=True, return_inverse=True); id_ = id_.reshape(-1); T = np.asarray(t.T); K = {}
        for q in id_[T]:
            for a, b in ((0, 1), (1, 2), (2, 0)): K[(q[a], q[b])] = 1
        rand = {}; [rand.setdefault(b, []).append(a) for a, b in K if (b, a) not in K]; neu = []; da = set()   # Randkanten umgekehrt ablaufen
        for s0 in list(rand):
            if s0 in da: continue
            L = [s0]; da.add(s0)
            while len(L) < 400:
                n = [x for x in rand.get(L[-1], []) if x not in da]
                if not n: break
                L.append(n[0]); da.add(n[0])
            if 3 <= len(L) <= 40 and s0 in rand.get(L[-1], []) and np.ptp(t.V[erst[L]][:, 1]) < .9: neu += [(erst[L[0]], erst[L[k]], erst[L[k + 1]]) for k in range(1, len(L) - 1)]
        print('Krawatte: geschlossen', len(neu)); t.T = np.vstack([T, neu]) if neu else T; t.V = t.V + [0, 0, .035]; t.kante = 0; flicken(t)

BD = {}
def bd(fn): BD[fn.__name__] = fn; return fn
koepfe.KOEPFE.update({
 'blinddate.viktor': k(dict(kopf=[('oval', .30), ('eckig', .40)], kiefer=[('kantig', .55), ('grube', .45)], augen=[('tief', .45), ('mittel', .5)], nase=[('gerade', .55), ('schmal', .25)], mund=[('breit', .55), ('duenn', .15)], ohr=('anliegend', .5), wange=('hoch', .65), koerper=('v', .6)),
    dict(jung=1, form='normal', brauen=.060, braue='#2b2324', lidform='normal', nase='gerade', kinn='grube', ecken=1, falten=0, unter=.010), dict(haut='#e4b796', lippe='#a8655a', wange='#d8957a', ringstark=0), augen=dict(rp=.13, ri=.40, iris='#86a3b4')),
 'blinddate.clara': k(dict(kopf=[('raute', .35), ('oval', .35)], kiefer=[('spitz', .30), ('weich', .3)], augen=[('mandel', .45), ('gross', .55)], nase=[('schmal', .45), ('stups', .25)], mund=[('voll', .55), ('herz', .2)], ohr=('klein', .5), wange=('hoch', .55), koerper=[('schmal', .3), ('schwanenhals', .3)]),
    dict(jung=1, form='normal', brauen=.046, braue='#3f2316', lidform='mandel', nase='fluegel', wimpern=5, ecken=0, kinn=0, unter=0), dict(haut='#f0cbb0', lippe='#a92f3a', wange='#e8a48e', ringstark=0), augen=dict(rp=.14, ri=.45, iris='#3f8f63')),
 'blinddate.marie': k(dict(kopf=[('raute', .25), ('oval', .40)], kiefer=[('spitz', .25), ('weich', .5)], augen=[('mandel', .40), ('gross', .75)], nase=[('schmal', .40), ('stups', .40)], mund=[('voll', .65), ('herz', .1)], ohr=('klein', .4), wange=[('hoch', .4), ('pausbacken', .2)], koerper=('schmal', .35)),
    dict(jung=1, form='normal', brauen=.040, braue='#a07a3c', lidform='mandel', nase='fluegel', wimpern=4, ecken=0, kinn=0, unter=0), dict(haut='#f4d2b8', lippe='#cc6f6a', wange='#eda892', ringstark=0), augen=dict(rp=.14, ri=.46, iris='#4a9a6c')),
 'blinddate.kellnerin': k(dict(kopf=[('rund', .45), ('breit', .2)], kiefer=[('kurz', .4), ('grube', .2)], augen=[('riesig', .45), ('weit', .3)], nase=[('knolle', .35), ('kurz', .4)], mund=[('schmoll', .45)], ohr=[('abstehend', .35), ('rund', .2)], wange=('pausbacken', .45), koerper=('kurzbeinig', .3)),
    dict(jung=1, form='normal', brauen=.060, braue='#1d1718', lidform='rund', nase='stups', wimpern=3, ecken=0, kinn=0, unter=0), dict(haut='#d9a07a', lippe='#b5574f', wange='#d5795e', ringstark=0), augen=dict(rp=.15, ri=.46, iris='#6b4524')),
 'blinddate.g1': k(dict(kopf=[('birne', .7), ('rund', .4)], kiefer=[('doppel', .8), ('breit', .3)], augen=[('klein', .7), ('saecke', .5)], nase=[('knolle', .7), ('gross', .3)], mund=('tief', .4), ohr=[('gross', .5), ('lang', .4)], wange=('haengend', .7), koerper=[('bauch', .9), ('stiernacken', .5)]),
    dict(form='hoch', brauen=.080, braue='#b9b4aa', lidform='schlupf', nase='knolle', falten=1, stirn=2, ringe=1, kinn=0), dict(haut='#e8b99c', lippe='#a9685c', wange='#dd8a74', ringstark=.25, ring='#a5705f'), augen=dict(rp=.13, ri=.38, iris='#5b83a8')),
 'blinddate.g2': k(dict(kopf=[('eckig', .5), ('hager', .3)], kiefer=[('kantig', .4), ('lang', .4)], augen=[('schmal', .5), ('weit', .2)], nase=[('haken', .35), ('schmal', .4)], mund=[('breit', .4), ('duenn', .5)], ohr=('normal', 1), wange=('hoch', .9), koerper=[('v', .3), ('schmal', .2)]),
    dict(form='gerade', brauen=.050, braue='#6f6a66', lidform='haengend', nase='gerade', falten=1, stirn=0, wimpern=2, kinn=1), dict(haut='#e9c3a6', lippe='#9e4a48', wange='#d99a86', ringstark=0), augen=dict(rp=.12, ri=.40, iris='#7a5a34')),
 'blinddate.g3': k(dict(kopf=[('eierkopf', .4), ('oval', .4)], kiefer=[('vor', .25), ('weich', .3)], augen=[('gross', .45), ('mandel', .2)], nase=('breit', .55), mund=[('voll', .9), ('breit', .3)], ohr=('klein', .7), wange=('flach', .4), koerper=[('v', .5), ('langbeinig', .5)]),
    dict(jung=1, form='kurz', brauen=.070, braue='#100c0d', lidform='normal', nase='breit', ecken=0, kinn=0, unter=0), dict(haut='#6f452f', lippe='#5e2f2a', wange='#7c4a33', ringstark=0), augen=dict(rp=.15, ri=.45, iris='#2e1a10')),
 'blinddate.g4': k(dict(kopf=[('rund', .3), ('dreieck', .4)], kiefer=[('spitz', .45), ('kurz', .2)], augen=[('epikanthus', .75), ('mittel', .4)], nase=[('flach', .35), ('winzig', .35)], mund=[('herz', .7), ('klein', .2)], ohr=('anliegend', .4), wange=('flach', .6), koerper=[('schmal', .6), ('schwanenhals', .4)]),
    dict(jung=1, form='gerade', brauen=.044, braue='#1c1619', lidform='zart', nase='punkte', wimpern=3, ecken=0, kinn=0, unter=0), dict(haut='#f2d0ac', lippe='#c2545c', wange='#eba58c', ringstark=0), augen=dict(rp=.15, ri=.46, iris='#3a2416')),
 'blinddate.g5': k(dict(kopf=[('hager', .8), ('lang', .5)], kiefer=[('fliehend', .4), ('spitz', .3)], augen=[('eng', .5), ('vorstehend', .3)], nase=[('lang', .5), ('spitz', .5)], mund=('klein', .3), ohr=[('abstehend', .8), ('gross', .2)], wange=('hohl', .7), koerper=[('langbeinig', .8), ('schmal', .6)]),
    dict(form='angst', brauen=.055, braue='#a4562a', lidform='rund', nase='haken', falten=0, hohl=.8, kinn=0), dict(haut='#f3cdb4', lippe='#bb7265', wange='#e79a80', ringstark=0), augen=dict(rp=.13, ri=.40, iris='#6d9a58')),
 'blinddate.g6': k(dict(kopf=[('oval', .5), ('schmal', .3)], kiefer=[('weich', .8), ('fliehend', .2)], augen=[('haengend', .6), ('klein', .2)], nase=[('winzig', .3), ('knolle', .2)], mund=[('klein', .4), ('hoch', .4)], ohr=('lang', .7), wange=[('haengend', .35), ('hoch', .3)], koerper=[('birne', .4), ('rundruecken', .5)]),
    dict(form='duenn', brauen=.036, braue='#a8a29a', lidform='haengend', nase='punkte', falten=2, stirn=2, wimpern=2, kinn=1), dict(haut='#efcdb9', lippe='#b75a62', wange='#e59b90', ringstark=0), augen=dict(rp=.12, ri=.38, iris='#6f94b8')),
})

def straehnen(f, farbe, ziel, weit, n=700, ab=None, hoehe=(.03, .07, .11), dick=(.026, .044), fall=None, grau=None, seed=3, glanz=.22, name='haare_s', oben=86, krumm=0.):
    """Haar aus einzelnen Straehnen: Wurzeln gleichmaessig ueber den Kopf, jede laeuft Richtung ziel(a, e) und liegt am Kopf an.
    weit(a, e) = Winkel in Grad, den sie zuruecklegt; fall(a, e) = Laenge, die danach frei haengt; grau(a, e) = Farbmischung 0..1"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); gr = hexc('#b9b7b4'); B = Bund(); ab = ab or ansatz
    for lage, off in enumerate(hoehe):
        N = n; go = np.pi*(3 - 5**.5)
        for i in range(N):
            y = 1 - 1.75*(i + .5)/N; aa = i*go + lage; r = np.sqrt(max(0, 1 - y*y)); a = np.degrees(np.arctan2(np.sin(aa)*r, np.cos(aa)*r)) + rng.uniform(-3, 3); e = np.degrees(np.arcsin(np.clip(y, -1, 1))) + rng.uniform(-2, 2); d = abs((a + 180) % 360 - 180)
            if e < ab(d) + (0 if lage == 0 else 3*lage) or e > oben: continue
            d0 = ri(a, e); d1 = np.asarray(ziel(a, e), float); d1 = d1/np.linalg.norm(d1) + rng.normal(0, .05, 3); d1 /= np.linalg.norm(d1); om = np.degrees(np.arccos(np.clip(d0 @ d1, -1, 1))); q = min(1., weit(a, e)*rng.uniform(.85, 1.12)/max(om, 1e-3)); R, u = bogen(d0, d1, 40); m = max(2, int(q*39)); ix = np.linspace(0, m, 12); R = np.stack([np.interp(ix, np.arange(40), R[:, j]) for j in range(3)], 1); u = np.linspace(0, 1, 12)
            P = [K.p(np.arctan2(x[0], x[2]), np.arcsin(np.clip(x[1]/np.linalg.norm(x), -1, 1)), .010 + (.02 + off)*np.sin(np.pi*min(.5, .06 + w*.7)) + krumm*np.sin(w*9 + i)) for x, w in zip(R, u)]
            L = fall(a, e)*rng.uniform(.9, 1.06) if fall else 0
            if L > .03:
                p = P[-1]; h = np.array([p[0] - K.c[0], 0, p[2] - K.c[2]]); h /= max(np.linalg.norm(h), 1e-6); m2 = int(6 + L*5); ph = rng.uniform(0, .8) + lage
                for w in np.linspace(0, 1, m2 + 1)[1:]: P.append(p + np.array([0, -L*w*S, 0]) + h*S*(.05*np.sin(w*3) + .05*np.sin(w*L*5 + ph)*w))
            u = np.linspace(0, 1, len(P)); c = col*(1 - (g := (grau(a, e)*rng.uniform(.5, 1.2) if grau else 0))) + gr*min(1, g)
            B.dazu(P, S*rng.uniform(*dick)*np.minimum(1, .35 + u*5)*np.sqrt(np.clip((1 - u)/.14, .03, 1)), np.clip(c*rng.uniform(.78, 1.18)*(1 + glanz*np.exp(-((u - .35)/.12)**2))[:, None], 0, 1))
    B.fertig(f, name, kante=.3); return f

def stoff_hemd(f, t): return t
def perlen(f, farbe, r=.055, tief=.55, weit=.78, n=34):
    """Kette aus einzelnen Perlen, liegt auf der Brust auf"""
    P = np.vstack([f.V[region(f, 'Spine2', 'Neck', 'Shoulder', ab=.4)]] + [t.V for t in f.teile.get('kleidung', [])]); c = f.g('Neck') + np.array([0, .10, .02])
    for i in range(n):
        a = 2*np.pi*i/n; v = (1 + np.cos(a))/2; d = np.array([np.sin(a), 0, np.cos(a)]); y = c[1] - tief*v**1.5; q = P[abs(P[:, 1] - y) < .10] - c; s = q @ d; quer = np.linalg.norm(q[:, [0, 2]] - np.outer(s, d[[0, 2]]), axis=1); R = s[(quer < .12) & (s < 1.6)]; R = R.max() if len(R) else weit
        p = c + d*(R + r*.7); p[1] = y; f.an('Spine2', dreh([(r*np.sin(x), -r*np.cos(x)) for x in np.linspace(0, np.pi, 6)], 8, p=p, farbe=farbe), name='perlen', kante=.3)
    return f
def ohrstecker(f, farbe, r=.045, haengt=0.):
    for s in (1, -1):
        O = f.V[(f.W0[:, f.names.index('mixamorig:Head')] > .9) & (s*f.V[:, 0] > 0)]; x = O[np.argsort(-s*O[:, 0])[:26]]; lo = x[np.argmin(x[:, 1])]; p = lo + [s*.02, .02 - haengt*.62, .0]
        f.an('Head', dreh([(r*np.sin(q), -(r + haengt/2)*np.cos(q)) for q in np.linspace(0, np.pi, 7)], 10, p=p, farbe=farbe), name='schmuck', kante=.5)
    return f
def kleid_lang(f, farbe, hals, dick=.07, bis=2.93, rockbis=5.0, weite=.16, falten=.02, rand=.028):
    t = oberteil(f, farbe, dick, falten, hals=hals, bis=bis, unten=-.25); bund(f, t, farbe, rand, ohne=lambda P: P[:, 1].mean() < f.g('Hips')[1] + 1.4 and abs(P[:, 0].mean()) < .5); rock(f, rockbis, weite, farbe, falten=.6); return t
def hemdkragen(f, farbe, h=.30, tief=.32): ny = f.g('Neck')[1]; f.huelle(lambda V: region(f, 'Spine2', 'Neck', 'Shoulder', 'LeftShoulder', 'RightShoulder', ab=.4) & (V[:, 1] > ny - tief) & (V[:, 1] < ny + .22), .03, farbe, glatt=3, weg=False, kante=0); return kragenring(f, farbe, h, 0, .52, .64)
ohne_unten = lambda f: (lambda P: abs(P[:, 0].mean()) < .5 and P[:, 1].mean() < f.g('Hips')[1] + 1.4)

def haut_muede(P, C):
    """Zeichnung der Haut fuer Viktor: weiche, hautfarbene Schatten unter den Augen (links staerker), Bartschatten, etwas Roete an Nase und Wange, fleckige Stirn"""
    x, y, z = P.T; g = lambda cx, cy, sx, sy: np.exp(-((x - cx)/sx)**2 - ((y - cy)/sy)**2); v = stufe(z, .55, .95); C = np.array(C, float)
    def zu(C, farbe, a): a = np.clip(a, 0, 1)[:, None]; return C*(1 - a) + C*hexc(farbe)*a   # nur abdunkeln, Farbton der Haut bleibt
    C = zu(C, '#a26e55', v*(.80*g(.29, 7.135, .150, .062) + .95*g(-.29, 7.125, .155, .068) + .35*(g(.17, 7.20, .06, .07) + g(-.17, 7.20, .06, .07))))
    bart = stufe(z, .35, .9)*stufe(6.86 - .30*np.clip(np.abs(x) - .30, 0, 1)*-1 - y, 0, .16)*stufe(y, 6.02, 6.22); bart *= 1 - .75*g(0, 6.60, .26, .05); C = zu(C, '#b08d7c', .62*bart)
    C = zu(C, '#ee9a88', v*(.60*g(.03, 6.95, .10, .08) + .35*g(-.50, 6.98, .13, .11))); return zu(C, '#dcae90', v*(.45*g(.26, 7.86, .12, .07) + .40*g(-.10, 7.95, .10, .06) + .35*g(-.55, 7.35, .07, .10)))
def zeichnung_viktor(f):
    rng = np.random.default_rng(11); st = f.st.strich
    for x, y, d in ((.47, 6.86, .020), (-.36, 6.73, .015), (-.56, 7.10, .012), (.20, 7.80, .012)): st([(x - .006, y), (x, y + .003), (x + .006, y)], d, '#7a4836', 5, 'voll', heben=.008)   # Leberflecken
    for i in range(170):   # kurze Bartstoppeln an Kinn und Kiefer
        x = rng.uniform(-.52, .52); y = rng.uniform(6.24, 6.58) + .32*max(0, abs(x) - .30)
        if abs(x) < .33 and y > 6.46: continue
        st([(x, y), (x + rng.uniform(-.006, .006), y - .020)], .0060, '#8d6a5b', 3, 'ende', heben=.006)
    for sx, k in ((1, 1.), (-1, 1.12)): st([(sx*.165, 7.165), (sx*.23, 7.085*1), (sx*.33, 7.060), (sx*.42, 7.095)], .0085*k, '#9c6350', 18, 'mitte', heben=.008)   # feine Falte unter dem Traenensack
    for sx in (1, -1):
        for a, b in ((.03, .035), (-.015, .010)): st([(sx*.545, 7.27 + a), (sx*.585, 7.275 + a + b), (sx*.62, 7.28 + a + 2*b)], .0075, '#9c6350', 8, 'mitte', heben=.008)
    return f

@bd
def viktor():
    f = Figur(dict(name='Viktor', makro=dict(gender=1, age=.60, muscle=.62, weight=.36, height=.70), strecken=dict(Neck=1.10), farben=dict(nagel='#e9bfa6', nagelrand='#f6e6d8')))
    f.striche_gesicht().augen().mund(zahn='#fbf8f0'); zeichnung_viktor(f); f.haar(dict(pony=52, seite=10, hinten=-28, stirn=38, farbe='#1c1718', wild=.05, dicke=.035, reihen=2))
    straehnen(f, '#33292a', dick=(.018, .030), ziel=lambda a, e: ri(np.sign(a)*(180 - (180 - abs(a))*.22), 6 if e > 25 else -24), weit=lambda a, e: 62 if e > 25 else 44, n=1000, hoehe=(.03, .09, .15), ab=lambda d: np.interp(d, [0, 26, 44, 58, 70, 80, 92, 120, 180], [31, 30, 28, 14, 5, -5, -14, -32, -40]), grau=lambda a, e: .75*stufe(abs((a + 180) % 360 - 180), 40, 62)*(1 - stufe(e, 6, 30)))
    f.huelle(lambda V: region(f, 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', ab=.35) & (abs(V[:, 0]) > .85) & (V[:, 1] > f.g('Spine2')[1]), .012, '#3a3f4a', glatt=3, weg=False, kante=0).kleid('toigo_male_suit_3', ['#3a3f4a', '#e9ebee', '#6e1f2c'], 3, lift=.02).kleid('shoes03', ['#17130f']); return f
@bd
def clara():
    f = Figur(dict(name='Clara', makro=dict(gender=0, age=.50, muscle=.42, weight=.32, height=.56), farben=dict(nagel='#9c2733', nagelrand='#b23a44')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#faf6ee')
    f.haar(dict(pony=33, seite=6, hinten=-30, farbe='#4c2819', wild=.0, dicke=.0, stirn=34)); hochsteck(f, '#5c3020'); ohrstecker(f, '#e8d9a8', .04, .16)
    kleid_lang(f, '#8e1f2f', -.06); f.kleid('toigo_flats', ['#2a1418']); strumpf(f, '#4b3338', 'UpLeg'); return naht(f)
@bd
def marie():
    f = Figur(dict(name='Marie', makro=dict(gender=0, age=.46, muscle=.42, weight=.32, height=.54), farben=dict(nagel='#f0c4b4', nagelrand='#fbf2ea')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#faf6ee'); f.haar(dict(pony=33, seite=-6, hinten=-40, farbe='#b08a45', wild=.1, dicke=.05, stirn=36))
    straehnen(f, '#e2bd6a', lambda a, e: ri(np.clip(a + (18 if a > -14 else -18)*(abs(a) < 60), -180, 180) if abs(a) > 60 else (72 if a > -14 else -72), -8), lambda a, e: 95, n=760, hoehe=(.05, .10, .15), dick=(.034, .055), fall=lambda a, e: 2.1, ab=lambda d: np.interp(d, [0, 30, 50, 66, 78, 92, 120, 180], [32, 31, 25, 13, -4, -14, -30, -36]), oben=88)
    f.kleid('toigo_wool_pants', ['#3b4356']).kleid('toigo_ankle_boots_female', ['#4a3324']); t = oberteil(f, '#f2ead8', .05, .01, bis=2.9); mantel(f, '#2f8a55', .16, 4.0, .14); return knoepfe(f, '#f0e4c4', 4, .16, einreihig=True)
@bd
def kellnerin():
    f = Figur(dict(name='Kellnerin', makro=dict(gender=0, age=.43, muscle=.42, weight=.48, height=.44), farben=dict(nagel='#e8b498', nagelrand='#f4e2d2')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#f8f3e8'); f.haar(dict(pony=30, seite=6, hinten=-30, farbe='#17131a', wild=.1, dicke=.05, stirn=34))
    straehnen(f, '#2a2126', lambda a, e: ri(np.sign(a + 24.01)*np.interp(abs(a), [0, 40, 90, 180], [58, 84, 118, 180]), -16), lambda a, e: 58, n=640, hoehe=(.05, .10, .14), dick=(.03, .048), ab=lambda d: np.interp(d, [0, 30, 50, 66, 78, 92, 120, 180], [31, 30, 24, 12, -6, -16, -34, -42]))
    f.kleid('toigo_wool_pants', ['#23232a']).kleid('shoes03', ['#14110f']); t = oberteil(f, '#f1efe9', .085, .03, bis=2.80); bund(f, t, '#e3dfd6', .035, ohne=ohne_unten(f)); hemdkragen(f, '#f1efe9'); knoepfe(f, '#cfcabd', 5, einreihig=True); schleife(f, '#22222a'); schuerze(f, '#4a4f63'); return f
@bd
def g1():
    f = Figur(dict(name='Gast 1', makro=dict(gender=1, age=.80, muscle=.42, weight=.94, height=.54), farben=dict(nagel='#e6b8a0', nagelrand='#f4e2d4')))
    f.striche_gesicht().augen().mund(zahn='#efe6d2'); f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    straehnen(f, '#c9c4ba', lambda a, e: ri(np.sign(a)*150, -30), lambda a, e: 24, n=520, ab=lambda d: np.interp(d, [0, 70, 80, 100, 180], [89, 40, -4, -20, -36]), oben=20)
    f.kleid('toigo_wool_pants', ['#4b4a50']).kleid('shoes03', ['#3a2417']); f.kleid('toigo_fisherman_sweater', ['#7d2f3c'], lift=.05, falten=.02); hemdkragen(f, '#e8e4d8', .26, .75); return f
@bd
def g2():
    f = Figur(dict(name='Gast 2', makro=dict(gender=0, age=.68, muscle=.5, weight=.36, height=.66), farben=dict(nagel='#d9a08e', nagelrand='#ecc9ba')))
    f.striche_gesicht().augen().mund(zahn='#f4eee0'); f.haar(dict(pony=34, seite=6, hinten=-30, farbe='#77757a', wild=.1, dicke=.04, stirn=36, reihen=2))
    straehnen(f, '#a9a7ab', lambda a, e: ri(-70 if -150 < a < 38 else 100, 8 if abs(a) < 70 else -34), lambda a, e: 40, n=560, hoehe=(.05, .11, .17), dick=(.03, .05)); ohrstecker(f, '#d8b25a', .06)
    f.kleid('toigo_female_suit', ['#c8932c', '#2b2a33']).kleid('toigo_flats', ['#1d181b']); strumpf(f, '#5b474a', 'UpLeg'); return f
@bd
def g3():
    f = Figur(dict(name='Gast 3', makro=dict(gender=1, age=.47, muscle=.66, weight=.34, height=.70), farben=dict(nagel='#a87560', nagelrand='#c99d88')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#fbf8f0'); f.haar(dict(pony=36, seite=8, hinten=-32, farbe='#120e10', wild=.05, dicke=.06, stirn=36)); krause(f, '#241b1c')
    f.kleid('toigo_wool_pants', ['#2f3340']).kleid('shoes03', ['#2a1a12']); t = oberteil(f, '#2f7f8c', .08, .03, bis=2.86); bund(f, t, '#276b77', .035, ohne=ohne_unten(f)); hemdkragen(f, '#2f7f8c'); knoepfe(f, '#dfe8ea', 5, einreihig=True); return f
@bd
def g4():
    f = Figur(dict(name='Gast 4', makro=dict(gender=0, age=.49, muscle=.4, weight=.28, height=.46), farben=dict(nagel='#e7a9a4', nagelrand='#f6dcd6')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#faf6ee'); f.haar(dict(pony=33, seite=6, hinten=-30, farbe='#141116', wild=.05, dicke=.03, stirn=34)); hochsteck(f, '#1f1a20', hoch=60, gross=.50, lose=6, seed=8)
    f.kleid('toigo_wool_pants', ['#4a4358']).kleid('toigo_flats', ['#2a2430']); t = oberteil(f, '#b69bd0', .125, .05, hals=-.02, bis=2.75); bund(f, t, '#a488c2', .04, ohne=ohne_unten(f)); return naht(f)
@bd
def g5():
    f = Figur(dict(name='Gast 5', makro=dict(gender=1, age=.55, muscle=.38, weight=.14, height=.86), strecken=dict(Neck=1.15), farben=dict(nagel='#efc2ac', nagelrand='#f9e8dc')))
    f.striche_gesicht().augen().mund(zahn='#f4ecda'); schnauz_rot(f); f.haar(dict(pony=36, seite=6, hinten=-30, farbe='#8a4320', wild=.3, dicke=.05, stirn=38, reihen=2))
    straehnen(f, '#c4652f', lambda a, e: ri(62 if a > -26 else -100, 6 if a > -26 else -14), lambda a, e: 46, n=560, hoehe=(.05, .12, .18), dick=(.028, .046), krumm=.012)
    f.kleid('toigo_male_suit_tie_and_jacket', ['#6f5236', '#2d4a3a', '#efe8d8'], 3); schlips(f, '#2d4a3a'); f.kleid('shoes03', ['#3a2212']); return f
@bd
def g6():
    f = Figur(dict(name='Gast 6', makro=dict(gender=0, age=.93, muscle=.32, weight=.50, height=.34), kopf=1.15, farben=dict(nagel='#d98a96', nagelrand='#eab4bb')))
    f.striche_gesicht().augen().mund(zahn='#efe7d4'); f.haar(dict(pony=34, seite=2, hinten=-26, farbe='#cfccc8', wild=.3, dicke=.05, stirn=36)); locken(f, '#f0eee9', .10, seed=5); brille(f, '#9a7a4a'); ohrstecker(f, '#f4efe4', .055)
    kleid_lang(f, '#3f5f96', -.02, .09, 2.75, 3.6, .12); f.kleid('toigo_flats', ['#2a2a36']); strumpf(f, '#b89a86', 'UpLeg'); perlen(f, '#f6f1e6'); return naht(f)

def schleife(f, farbe):   # schmale Fliege am Kragen
    P = np.vstack([t.V for t in f.teile['kragen']]); y = f.g('Neck')[1] + .02; q = P[(abs(P[:, 1] - y) < .14) & (abs(P[:, 0]) < .2)]; p = np.array([0, y, q[:, 2].max() + .05])
    for s in (1, -1):
        V = [p + [s*x, h*yy, z*.05] for x, h in ((.05, .07), (.20, .16), (.40, .19), (.42, .17)) for yy, z in ((-1, 0), (-.4, 1), (.4, 1), (1, 0), (0, -1))]; T = []
        for i in range(3):
            for j in range(5): a, b = i*5 + j, i*5 + (j + 1) % 5; T += [(a, b, a + 5), (b, b + 5, a + 5)]
        f.an('Neck', (np.array(V), np.array(T)[:, ::(1 if s < 0 else -1)], np.tile(hexc(farbe), (len(V), 1))), name='schleife')
    f.an('Neck', dreh([(.085*np.sin(x), -.09*np.cos(x)) for x in np.linspace(0, np.pi, 7)], 12, p=p + [0, 0, .02], farbe=farbe), name='schleife', kante=.6); return f
def schuerze(f, farbe):   # lange Bistroschuerze: vorn ueber den Beinen, Bund rundherum
    rock(f, 3.4, .06, farbe, falten=.25); t = f.teile['kleidung'][-1]; t.V = t.V + np.asarray(t.N)*[.09, 0, .09]; z = t.V[:, 2]; m = z.mean(); t.T = np.asarray(t.T)[(z[np.asarray(t.T)] > m - .15).all(1)]
    ob = t.V[:, 1].max(); return f

def hochsteck(f, farbe, hoch=8, gross=.60, lose=16, seed=4):
    """locker hochgestecktes Haar: Straehnen laufen seitlich gescheitelt in einen gedrehten Knoten, ein paar feine Straehnen fallen vorn heraus"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); B = Bund(); ziel = ri(180, hoch); kn = K.p(D(180), D(hoch), .26)
    for lage, (N, off) in enumerate(((320, .04), (280, .09), (170, .14))):
        for i in range(N):
            a = 360*(i + rng.uniform(-.5, .5))/N - 180; d = abs(a); e = ansatz(d) + (0 if lage == 0 else rng.uniform(4, 36)); d0 = ri(a, min(e, 84)); d1 = ziel + rng.normal(0, .06, 3); d1 /= np.linalg.norm(d1); R, u = bogen(d0, d1, 16); s = 1 if a > -18 else -1
            if d < 75 and hoch < 40: R = R + np.outer(np.sin(np.pi*np.minimum(1, u*1.25))*.42*(1 - d/75), [s, -.10, .25]); R /= np.linalg.norm(R, axis=1, keepdims=True)   # vorn zur Seite geschwungen
            P = [K.p(np.arctan2(x[0], x[2]), np.arcsin(np.clip(x[1], -1, 1)), .012 + (.06 + off)*np.sin(np.pi*min(.5, .05 + q*.75)) + .10*stufe(q, .8, 1)) for x, q in zip(R, u)]
            B.dazu(P, S*rng.uniform(.030, .050)*np.minimum(1, .30 + u*5), np.clip(col*rng.uniform(.76, 1.20)*(1 + .30*np.exp(-((u - .32)/.09)**2))[:, None], 0, 1))
    n0 = K.richt(D(180), D(hoch)); ax = n0/np.linalg.norm(n0); q1 = np.cross(ax, [1., 0, 0]); q1 /= np.linalg.norm(q1); q2 = np.cross(ax, q1); mi = kn + ax*gross*.35*S
    for i in range(210):   # Knoten: Straehnen wickeln sich als flache Spirale umeinander
        w0 = rng.uniform(0, 2*np.pi); la = rng.uniform(-1, 1); u = np.linspace(0, 1, 16); w = w0 + u*rng.uniform(2.2, 4.2); r = gross*S*np.sqrt(max(.03, 1 - la**2))*rng.uniform(.90, 1.02)*(1 - .16*u); h = gross*.78*S*la*(1 - .12*u)
        B.dazu(mi + np.outer(np.cos(w)*r, q1) + np.outer(np.sin(w)*r, q2) + np.outer(h, ax), S*rng.uniform(.040, .062)*np.sin(np.pi*np.clip(u*.94 + .03, 0, 1))**.5, np.clip(col*rng.uniform(.70, 1.22)*(1 + .35*np.cos(w - 1.2))[:, None]*.92, 0, 1))
    B.an = 0; v = dreh([(gross*.80*S*np.sin(x), -gross*.62*S*np.cos(x)) for x in np.linspace(0, np.pi, 10)], 18, p=mi, farbe=farbe, rot=rotx(-90 + 0*hoch)); f.an('Head', (v[0], v[1], v[2]*.6), name='knoten', kante=0)
    for i in range(lose):
        s = 1 if i % 2 else -1; a = s*rng.uniform(50, 72); q = K.p(D(a), D(ansatz(abs(a)) - 1), .03); h = K.richt(D(a), 0); L = rng.uniform(.7, 1.45); u = np.linspace(0, 1, 14); b = rng.uniform(.05, .13)
        B.dazu([q + h*S*(.04 + .16*np.sin(x*2.3)) + np.array([s*b*np.sin(x*5)*S*.5, -L*S*x, .12*S*np.sin(x*2.4)]) for x in u], S*.024*np.sqrt(1 - u*.98), col*1.05)
    B.fertig(f, 'haare_s'); return f
def krause(f, farbe, seed=6):
    """kurzes, dichtes Kraushaar: viele kleine, enge Kringel dicht am Kopf"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); B = Bund(); go = np.pi*(3 - 5**.5); N = 1500
    for i in range(N):
        y = 1 - 1.7*(i + .5)/N; r = np.sqrt(max(0, 1 - y*y)); a = np.degrees(np.arctan2(np.sin(i*go)*r, np.cos(i*go)*r)); e = np.degrees(np.arcsin(y)); d = abs(a)
        if e < np.interp(d, [0, 40, 56, 66, 80, 95, 120, 180], [33, 32, 26, 8, -6, -16, -32, -40]): continue
        h = np.interp(e, [-30, 0, 30, 60], [.05, .07, .16, .22]); c = K.p(D(a), D(e), .02); n = K.richt(D(a), D(e)); n = n/np.linalg.norm(n); q = np.cross(n, rng.normal(0, 1, 3)); q /= np.linalg.norm(q); p = np.cross(n, q); u = np.linspace(0, 1, 11); w = rng.uniform(0, 6) + u*7; R = S*rng.uniform(.035, .055)
        B.dazu(c + np.outer(u*h*S, n) + np.outer(np.cos(w)*R, q) + np.outer(np.sin(w)*R, p), S*.028*np.sqrt(np.clip(1.05 - u, .05, 1)), col*rng.uniform(.7, 1.45), K=4)
    B.fertig(f, 'haare_s', kante=.3); return f
def schnauz_rot(f):
    for sx in (1, -1):
        for j in range(24): x = .012 + .27*j/23; y = 6.805 - .04*(j/23)**2; f.st.strich([(sx*x, y + .03), (sx*(x + .025), y - .02), (sx*(x + .055), y - .075 - .02*(j/23))], .032, ['#b8602c', '#d07a40', '#9c4e22'][j % 3], 7, 'ende', heben=.028 + .008*(j % 3))
    return f

def gebiss(f, zahn='#faf6ee', auf=.0):
    """Festes, durchgehendes Gebiss: ein Bogen oben (bewegt sich nie), ein Bogen unten (starr mit dem Kiefer). Zaehne nur durch feine Linien getrennt, nach hinten laufen beide Reihen ins Dunkle."""
    alt = f.teile['mund']; z = alt[0]; JK = z.M['kiefer']; un = np.abs(JK).sum(1) > 0; P0 = z.V; hm = hexc(f.f['mund']); kn = z.W[:1]
    A = np.stack([np.ones(un.sum()), P0[un, 1], P0[un, 2]], 1); X = np.linalg.lstsq(A, JK[un, 1:], rcond=None)[0]   # starre Kieferdrehung aus dem alten Gebiss
    def kie(P): J = np.zeros_like(P); J[:, 1:] = np.stack([np.ones(len(P)), P[:, 1], P[:, 2]], 1) @ X; return J
    BR = np.array([.083, .064, .074, .068, .066, .095, .09]); G = np.r_[0, np.cumsum(BR)]
    def reihe(u, art):   # art 1 = Zaehne, 0 = Zahnfleisch
        m = P0[un == u]; a = np.abs(m[:, 0]).max()*(.94 if not u else .92); zf = m[:, 2].max() - (.006 if not u else .022); c = a*1.32; yk = np.percentile(m[np.abs(m[:, 0]) < .1][:, 1], 0 if not u else 100) - (.030 if u else 0)
        th = np.linspace(0, np.pi/2, 200); s = np.r_[0, np.cumsum(np.hypot(np.diff(a*np.sin(th)), np.diff(c*np.cos(th))))]; g = G*(1 if not u else .88); L = s[-1] + .16
        q = np.unique(np.concatenate([np.linspace(g[i], g[i + 1], 13) for i in range(len(BR))])); q = q[q <= L]; q = np.r_[-q[:0:-1], q]; t = np.interp(np.abs(q), s, th); hint = np.maximum(np.abs(q) - s[-1], 0)
        x = np.sign(q)*a*np.sin(t); zz = zf - c*(1 - np.cos(t)) - hint; i = np.clip(np.searchsorted(g, np.abs(q), 'right') - 1, 0, len(BR) - 1); w = np.clip((np.abs(q) - g[i])/(g[i + 1] - g[i]), 0, 1); rand = np.abs(2*w - 1)
        nx, nz = np.sin(t)*c, np.cos(t)*a; n = np.hypot(nx, nz); nx, nz = np.sign(q)*nx/n, nz/n; h = 1 - np.cos(t); sg = 1 if u else -1
        y0 = yk + (0 if u else auf) - sg*.007*rand**4 + (.075*h if not u else -.045*h); hoch = .125 if not u else .100
        prof = ([(0, .0), (.006, .06), (0, .5), (-.012, 1.0), (-.045, 1.0), (-.045, .02)] if art else [(-.010, .93), (-.004, 1.2), (-.03, 2.1)])   # (nach vorn, Hoehe)
        n_ = len(q); V = np.concatenate([np.stack([x + nx*d, y0 - sg*hoch*k_, zz + nz*d], 1) for d, k_ in prof]); T = []; K = len(prof)
        for j in range(K if art else K - 1):
            j2 = (j + 1) % K
            for e in range(n_ - 1): p, r, p2, r2 = j*n_ + e, j*n_ + e + 1, j2*n_ + e, j2*n_ + e + 1; T += [(p, r, p2), (r, r2, p2)]
        T = np.array(T); N = np.tile(np.stack([nx*.75, 0*nx + .05, nz + .25], 1), (K, 1)); N /= np.linalg.norm(N, axis=1, keepdims=True)
        fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); vorn = T[:2*(n_ - 1)]
        if (fn[:2*(n_ - 1)]*N[vorn[:, 0]]).sum() < 0: T = T[:, ::-1]
        dunkel = np.clip((np.abs(np.degrees(t)) + hint*400 - (24 if not u else 17))/(26 if not u else 22), 0, 1); dunkel = dunkel**2*(3 - 2*dunkel); D = np.tile(dunkel*.995, K); 
        if art:
            linie = np.clip((rand - .80)/.20, 0, 1)*.34; D = np.maximum(D, np.concatenate([linie + (.10 if k_ > .7 else 0) if d > -.04 else 0*linie + .99 for d, k_ in prof]))
            C = np.tile(hexc(zahn), (len(V), 1))
        else: D = np.maximum(D, .94); C = np.tile(hexc('#7c2f33'), (len(V), 1))
        return V, T, C*(1 - D[:, None]) + hm*D[:, None], N, (kie(V) if u else 0*V)
    stark = {'kiefer': 1., 'offen': .6, 'schrei': 1.35}; neu = []
    for art in (1, 0):
        R = [reihe(u, art) for u in (False, True)]; o = len(R[0][0]); J = np.vstack([r[4] for r in R])
        neu.append(_fig.Teil(np.vstack([r[0] for r in R]), np.vstack([R[0][1], R[1][1] + o]), np.vstack([r[2] for r in R]), np.tile(kn, (len(J), 1)), {k_: J*v for k_, v in stark.items()}, np.vstack([r[3] for r in R]), kante=.0))
    zu = alt[2]; zu.V = zu.V + np.array([0, -.030, -.050]); zu.C = zu.C*.05 + hm*.95; zu.kante = 0; J = kie(zu.V); zu.M = {k_: J*v for k_, v in stark.items()}
    # dunkler Rachen: eine Wand hinter den Zaehnen, sonst sieht man schraeg an der Mundhoehle vorbei auf die Innenseite der Wange
    b = np.abs(P0[:, 0]).max()*.99; zf = P0[:, 2].max(); y = np.percentile(P0[~un, 1], 2); w = np.linspace(-1, 1, 33)*np.pi/2; W_ = np.stack([b*1.10*np.sign(np.sin(w))*np.abs(np.sin(w))**.55, 0*w, zf - b*.48 - .45*np.cos(w)**.7], 1); H = [(.17, 1, -.05), (0, 1, 0), (-.13, .86, -.11), (-.30, .60, -.30)]; n = len(w)
    V = np.concatenate([W_*[q, 1, 1] + np.array([0, y + h, d]) for h, q, d in H]); T = np.array([t for j in range(3) for e in range(n - 1) for t in ((j*n + e, j*n + e + 1, j*n + n + e), (j*n + e + 1, j*n + n + e + 1, j*n + n + e))])
    g = neu[1]; o = len(g.V); g.V = np.vstack([g.V, V]); g.T = np.vstack([g.T, T + o]); g.C = np.vstack([g.C, np.tile(hm, (len(V), 1))]); g.N = np.vstack([g.N, np.tile([0, 0, 1.], (len(V), 1))]); g.W = np.tile(kn, (len(g.V), 1)); g.M = {k_: np.vstack([v, 0*V]) for k_, v in g.M.items()}
    f.teile['mund'] = [neu[0], neu[1], zu]; return f
_glb = _fig.glb   # Mundnetz heisst in der Datei wie der Kopf: gleiche Umrisslinie, gleich ruhiges Licht
def _glb_id(pfad, out, *a, **k): return _glb(pfad, [('kopf', t, {**e, 'gid': 7}) if n == 'kopf2' else (n, t, e) for n, t, e in out], *a, **k)
_fig.glb = _glb_id
def lippen(f, rand=.62):
    """Lippenrot mit klarer Kante: Netz um den Mund verfeinert und genau an der Lippenlinie geschnitten, innen ein feiner dunklerer Rand wie mit der Feder gezogen. Form und Mimik der Haut bleiben gleich."""
    from figur import koerper, base
    V0 = base()[0]; T0 = koerper(); hin = np.zeros(len(V0)); hin[f.hinten] = 1
    r = (np.abs(V0[:, 0]) < .40) & (V0[:, 1] > 6.45) & (V0[:, 1] < 6.95) & (V0[:, 2] > .2) & (V0[:, 2] < np.where(np.abs(V0[:, 0]) < .30, 1.12, 1.1)) & (hin == 0); f.hautfarbe[r] = hexc(f.f['mund'])   # letzte helle Punkte tief im Rachen
    m = (np.abs(V0[:, 0]) < .42) & (V0[:, 1] > 6.42) & (V0[:, 1] < 6.80) & (V0[:, 2] > 1.12); q = m[T0].all(1) & ~getattr(f, 'falsch', np.zeros(len(T0), bool)); f.falsch = getattr(f, 'falsch', np.zeros(len(T0), bool)) | q; q0 = q
    C = np.tile(hexc(f.f['haut']), (len(V0), 1))
    if f.f['wange']:
        for sx in (1, -1): a = np.clip(1.4 - np.linalg.norm((V0 - np.array([.48*sx, 6.95, 1.25]))/np.array([.22, .2, .3]), axis=1), 0, 1)[:, None]*.6; C = C*(1 - a) + hexc(f.f['wange'])*a
    if getattr(f, 'haut_fn', None): C = f.haut_fn(V0, C)
    u, inv = np.unique(T0[q], return_inverse=True); T = inv.reshape(-1, 3); ks = list(f.M); D = np.hstack([V0[u], f.V[u], f.W[u], f.Ng[u], C[u], hin[u][:, None]] + [f.M[k_][u] for k_ in ks]); nW = f.W.shape[1]
    for _ in range(2):   # am Rand des Netzes keine neuen Punkte, sonst blitzen zwischen den Netzen feine Loecher auf
        E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); e, iv, z = np.unique(E, axis=0, return_inverse=True, return_counts=True); iv = iv.ravel(); nr = np.where(z == 1, -1, len(D) + np.cumsum(z != 1) - 1); k_ = len(T); X = []
        for t, (a, b, c) in zip(T.tolist(), nr[np.stack([iv[:k_], iv[k_:2*k_], iv[2*k_:]], 1)].tolist()):
            for _r in range(3):   # so drehen, dass ungeteilte Kanten vorn liegen
                if (a >= 0, b >= 0, c >= 0) in ((True,)*3, (False, True, True), (False, False, True), (False,)*3): break
                t = [t[1], t[2], t[0]]; a, b, c = b, c, a
            i, j, r = t; X += [(i, a, c), (a, j, b), (c, b, r), (a, b, c)] if a >= 0 else [(i, j, b), (i, b, c), (c, b, r)] if b >= 0 else [(i, j, c), (c, j, r)] if c >= 0 else [(i, j, r)]
        g = z != 1; D = np.vstack([D, (D[e[g, 0]] + D[e[g, 1]])/2]); T = np.array(X)
    def F(P):   # > 0 = auf der Lippe, Wert = Abstand zur Kante
        x, y = P[:, 0], P[:, 1]; w = np.clip(1 - (x/.285)**2, 0, 1); o = 6.606 + .094*w**.80 - .013*np.exp(-(x/.036)**2); un = 6.606 - .092*w**.72; return np.where(w > 0, np.minimum(o - y, y - un), -(np.abs(x) - .285) - 1e-4)
    for tiefe in (0., .0075):   # Schnitt erst an der Kante, dann am inneren Rand
        s = F(D) - tiefe; s = np.where(np.abs(s) < 4e-4, np.where(s >= 0, 4e-4, -4e-4), s); neu = {}; X = []; n = len(D)
        def schnitt(a, b):
            if (a, b) not in neu and (b, a) not in neu:
                l, h = 0., 1.; 
                for _ in range(14):
                    mi = (l + h)/2; w = F((D[a]*(1 - mi) + D[b]*mi)[None])[0] - tiefe
                    if (w > 0) == (s[a] > 0): l = mi
                    else: h = mi
                neu[(a, b)] = n + len(X); X.append(D[a]*(1 - l) + D[b]*l)
            return neu.get((a, b), neu.get((b, a)))
        TT = []
        for t in T.tolist():
            p = [s[i] > 0 for i in t]
            if all(p) or not any(p): TT.append(t); continue
            k_ = next(i for i in range(3) if p[i] != p[(i + 1) % 3] and p[i] != p[(i + 2) % 3]); a, b, c = t[k_], t[(k_ + 1) % 3], t[(k_ + 2) % 3]; x, y = schnitt(a, b), schnitt(a, c); TT += [[a, x, y], [x, b, c], [x, c, y]]
        D = np.vstack([D] + [np.array(X)]*(len(X) > 0)); T = np.array(TT)
    mi = F(D[T].mean(1)); kl = np.where(mi > .0075, 2, np.where(mi > 0, 1, 0)); lip = hexc(f.f['lippe'])
    c0 = D[T][:, :, :3]; fn = np.cross(c0[:, 1] - c0[:, 0], c0[:, 2] - c0[:, 0]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12); fn *= np.sign(fn[kl == 0, 2].sum()); c0 = c0.mean(1); dy = c0[:, 1] - 6.606
    kl[(kl == 0) & (np.abs(c0[:, 0]) < .37) & (np.abs(dy) < .07) & ((fn[:, 1]*np.sign(dy) < -.45) | (fn[:, 2] < .05))] = 2   # Innenseite der Lippen im Mundwinkel ist Lippe, nicht Haut
    Vs = []; Ts = []; Cs = []; o = 0
    for w in (0, 1, 2):
        u, inv = np.unique(T[kl == w], return_inverse=True); d = D[u]; h = d[:, 6 + nW + 6:6 + nW + 7]; c = [d[:, 6 + nW + 3:6 + nW + 6], np.tile(lip*rand, (len(d), 1)), np.tile(lip, (len(d), 1))][w]; Vs.append(d); Ts.append(inv.reshape(-1, 3) + o); g = np.clip(h*6, 0, 1); c = c*(1 - g) + lip*g; Cs.append(c*(1 - h) + hexc(f.f['mund'])*h); o += len(d)
    u, inv = np.unique(T[kl == 0], return_inverse=True); d = D[u].copy(); q = d[:, 6 + nW:9 + nW]; d[:, 3:6] -= .014*q/np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9); Vs.append(d); Ts.append(inv.reshape(-1, 3) + o); Cs.append(np.tile(hexc(f.f['mund']), (len(d), 1)))   # dunkles Futter innen an der Wange: durch den Mundwinkel sieht man nie auf Haut
    c0 = V0[T0].mean(1); w = ~q0 & (np.abs(c0[:, 0]) > .15) & (np.abs(c0[:, 0]) < 1.3) & (c0[:, 1] > 6.1) & (c0[:, 1] < 7.1) & (c0[:, 2] > -.9) & (hin[T0].max(1) == 0); o += len(d); u, inv = np.unique(T0[w], return_inverse=True)   # dasselbe Futter weiter hinten an der Backe
    d = np.hstack([V0[u], f.V[u], f.W[u], f.Ng[u], C[u], hin[u][:, None]] + [f.M[k_][u] for k_ in ks]); n_ = d[:, 6 + nW:9 + nW]; d[:, 3:6] -= .02*n_/np.maximum(np.linalg.norm(n_, axis=1, keepdims=True), 1e-9); Vs.append(d); Ts.append(inv.reshape(-1, 3) + o); Cs.append(np.tile(hexc(f.f['mund']), (len(d), 1)))
    D = np.vstack(Vs); N = D[:, 6 + nW:9 + nW]; N = N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); z = 6 + nW + 7
    f.dazu('kopf2', _fig.Teil(D[:, 3:6], np.vstack(Ts), np.vstack(Cs), D[:, 6:6 + nW], {k_: D[:, z + 3*i:z + 3*i + 3] for i, k_ in enumerate(ks)}, N, kante=1)); return f
SPRECHER = dict(clara=dict(zahn='#faf6ee'), viktor=dict(zahn='#fbf8f0', auf=.020), kellnerin=dict(zahn='#f8f3e8'))
def baum(n):
    p = AUS + 'bd-' + n + '.glb'; f = haende(BD[n]())
    if n == 'viktor':   # Haut unter dem Jackett weg, der Rand in Jackettfarbe: hebt er die Schulter, blitzt nichts durch
        from figur import base
        f.haut_fn = haut_muede; ko = f.W0[:, f.names.index('mixamorig:Head')] > .3; f.hautfarbe[ko] = haut_muede(base()[0][ko], f.hautfarbe[ko])
        ix = [i for i, k in enumerate(f.names) if 'Shoulder' in k or 'Spine' in k or k.endswith('Arm')]; f.hautfarbe[(f.W0[:, ix].sum(1) > .3) & (np.abs(f.V[:, 0]) > .36)] = hexc('#3a3f4a')
        from figur import koerper
        T0 = koerper(); iy = [i for i in ix if 'ForeArm' not in f.names[i]]; m = (f.W0[:, iy].sum(1) > .3) & (np.abs(f.V[:, 0]) > .38); f.falsch = getattr(f, 'falsch', np.zeros(len(T0), bool)) | m[T0].all(1)
    if n in SPRECHER or n == 'marie':
        f.f['mund'] = '#030101'; f.hautfarbe[f.hinten] = hexc(f.f['mund']); lippen(f)   # Mundhoehle ueberall gleich dunkel, sonst zeichnet das Licht harte Kanten hinein
    if n in SPRECHER: gebiss(f, **SPRECHER[n])
    f.fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(BD))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-900:])
