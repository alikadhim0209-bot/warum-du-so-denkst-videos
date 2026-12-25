"""Figuren fuer "Der Fotoautomat". Aufruf: MH_DATA=<ordner> python3 fotoautomat.py [jana|pia|gestalt ...]  ->  web/modelle/fa-<name>.glb
jana: rotbrauner Pferdeschwanz, rostroter Strickpullover. pia: schwarzer glatter Bob mit Pony, Ringelshirt.
gestalt: ein Kopf so lang wie ein Fotostreifen, vier Gesichter untereinander wie vier Fotos: oben schlaeft es noch, unten reisst es den Mund auf. Haut wie nasses, aufgequollenes Fotopapier."""
import sys, os
from alle import *
import koepfe
k = koepfe.k
koepfe.KOEPFE.update({
 'fotoautomat.jana': k(dict(kopf=('oval', .35), kiefer=('weich', .5), augen=[('gross', .60), ('hochsitzend', .2)], nase=[('gerade', .4), ('winzig', .3)], mund=('voll', .35), ohr=('klein', .5), wange=('hoch', .4), koerper=('langbeinig', .5)),
    dict(jung=1, form='normal', brauen=.050, braue='#7a4324', lidform='normal', nase='stups', wimpern=4, ecken=0, kinn=0, unter=0), dict(haut='#f0c8ab', lippe='#c4605c', wange='#ebaa92', ringstark=0), augen=dict(rp=.14, ri=.44, iris='#4c7a4a')),
 'fotoautomat.pia': k(dict(kopf=('rund', .35), kiefer=[('kurz', .3), ('spitz', .3)], augen=[('mandel', .7), ('weit', .4), ('gross', .5)], nase=[('kurz', .5), ('breit', .25)], mund=('voll', .7), ohr=('rund', .5), wange=('pausbacken', .25), koerper=('schmal', .4)),
    dict(jung=1, form='gerade', brauen=.055, braue='#1b1315', lidform='mandel', nase='breit', wimpern=5, ecken=0, kinn=0, unter=0), dict(haut='#c98f68', lippe='#9c3f45', wange='#c9704f', ringstark=0), augen=dict(rp=.14, ri=.45, iris='#5a3216')),
})
SF = {}
def sf(fn): SF[fn.__name__] = fn; return fn
D = np.radians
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
    def fertig(s, f, name, W=None, kante=.35): V = np.vstack(s.V); return f.dazu(name, Teil(V, np.vstack(s.T), np.vstack(s.C), np.tile(f.nur('Head'), (len(V), 1)) if W is None else W(V), kante=kante))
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

def bob(f, farbe, seed=9):
    """glatter Bob bis zum Kinn mit geradem Pony, aus einzelnen Straehnen, Spitzen nach innen"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); B = Bund(); ob = ri(180, 80)
    for lage, (N, off) in enumerate(((330, .06), (300, .12), (230, .17))):
        for i in range(N):   # vom Wirbel in alle Richtungen
            a1 = 360*(i + rng.uniform(-.5, .5))/N - 180; d = abs(a1)
            if d < 42: continue
            d0 = ob + rng.normal(0, .10, 3); d0[2] += .25*np.cos(D(a1)); d0 /= np.linalg.norm(d0); d1 = ri(a1, 0 if d < 100 else -4); R, u = bogen(d0, d1, 14)
            P = [K.p(np.arctan2(x[0], x[2]), np.arcsin(np.clip(x[1], -1, 1)), .03 + .06*(1 - q) + off*np.sin(np.pi*min(.5, .2 + q*.5)) + .05*stufe(q, 0, .5)) for x, q in zip(R, u)]; p = P[-1]; h = np.array([p[0] - K.c[0], 0, p[2] - K.c[2]]); h /= np.linalg.norm(h)
            Lg = np.interp(d, [42, 60, 90, 180], [1.10, 1.12, 1.00, .86])*rng.uniform(.95, 1.03)
            for j in range(1, 11): q = j/10; P.append(p + np.array([0, -Lg*S*q, 0]) + h*S*(.07*np.sin(q*np.pi*.9) - .20*q**3) + np.array([0, 0, .10*S*q*(d < 80)]))
            q = np.linspace(0, 1, len(P)); B.dazu(P, S*rng.uniform(.028, .046)*np.minimum(1, .4 + q*6)*np.sqrt(np.clip((1 - q)/.06, .05, 1)), np.clip(col*rng.uniform(.75, 1.25)*(1 + 1.15*np.exp(-((q - .27)/.045)**2))[:, None], 0, 1))
    for lage, (N, off) in enumerate(((90, .08), (80, .13), (60, .17))):   # Pony
        for i in range(N):
            a = (i + rng.uniform(-.5, .5))/(N - 1)*106 - 53; d0 = ob*.75 + ri(a*.6, 62)*.5 + rng.normal(0, .04, 3); d0 /= np.linalg.norm(d0); R, u = bogen(d0, ri(a, np.interp(abs(a), [0, 30, 53], [15.5, 14, 5]) + rng.uniform(-1.6, 1.2)), 15)
            P = [K.p(np.arctan2(x[0], x[2]), np.arcsin(np.clip(x[1], -1, 1)), .04 + off*np.sin(np.pi*min(.5, .2 + q*.6)) + .05*stufe(q, 0, .5) - .05*stufe(q, .8, 1)) for x, q in zip(R, u)]
            B.dazu(P, S*rng.uniform(.028, .044)*np.minimum(1, .4 + u*6)*np.sqrt(np.clip((1 - u)/.05, .06, 1)), np.clip(col*rng.uniform(.75, 1.25)*(1 + 1.15*np.exp(-((u - .50)/.06)**2))[:, None], 0, 1))
    B.fertig(f, 'locken'); return f

SAUM = .62   # Pullover endet als gerader Bund ueber der Leiste, darunter nur Hose
def oberteil(f, farbe, dick, falten, hals=-.02, mu=None, bis=1.90):
    def m(V):
        ok = region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Hips', ab=.45) & (V[:, 1] > f.g('Hips')[1] + SAUM - .45) | region(f, 'Arm', ab=.55)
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
def saum(f, ober, farbe, rand, r, tief=-.34):
    """gerader, breiter Pulloversaum: ein Rohr um beide Oberschenkel, das den Schritt ueberspannt (Umriss = konvexe Huelle), beim Sitzen liegt es flach auf dem Schoss"""
    from scipy.spatial import cKDTree, ConvexHull
    hy = f.g('Hips')[1]; ho = np.vstack([t.V for t in f.teile['kleidung'] if t is not ober]); hw = np.vstack([t.W for t in f.teile['kleidung'] if t is not ober]); n = 120; m = 12; oben = hy + SAUM + .30; V = []; W = []
    kn = abs(ober.V[:, 0]) < 2.3; OV, OW = ober.V[kn], ober.W[kn]; bO, bH = cKDTree(OV), cKDTree(ho); hand = [i for i, x in enumerate(f.kn) if 'Arm' in x or 'Hand' in x]
    for j in range(m):
        q = j/(m - 1); y = oben + (hy - tief - oben)*q; P = np.vstack([OV[abs(OV[:, 1] - max(y, hy + SAUM + .10)) < .16], ho[(abs(ho[:, 1] - y) < .16) & (abs(ho[:, 0]) < 2.3)]])[:, [0, 2]]; P = P[ConvexHull(P).vertices]; c = P.mean(0) if j == 0 else c
        # Umriss als Stuetzweite in jede Richtung
        w = 2*np.pi*np.arange(n)/n; R = []
        K = np.vstack([P, P[:1]])
        for a in w:
            d = np.array([np.sin(a), np.cos(a)]); best = 0
            for e, g in zip(K[:-1] - c, K[1:] - c):
                M = np.array([d, e - g]).T
                if abs(np.linalg.det(M)) < 1e-9: continue
                l, u = np.linalg.solve(M, e)
                if -1e-6 <= u <= 1 + 1e-6 and l > best: best = l
            R.append(best)
        R = np.array(R)
        for _ in range(4): R = .5*R + .25*(np.roll(R, 1) + np.roll(R, -1))
        R = R + .025 + .06*q; X = np.stack([c[0] + np.sin(w)*R, np.full(n, y) + .02*np.sin(w*5)*q, c[1] + np.cos(w)*R], 1)
        dO, iO = bO.query(X, 6); dH, iH = bH.query(X, 24); a = 1/(dO + .02); wo = (OW[iO]*(a/a.sum(1, keepdims=True))[:, :, None]).sum(1); a = 1/(dH + .06); wh = (hw[iH]*(a/a.sum(1, keepdims=True))[:, :, None]).sum(1)
        V.append(X); W.append(wo)
    V = np.vstack(V); W = np.vstack(W); W[:, hand] = 0
    for _ in range(3):   # Gewichte rundherum glatt, damit die Mitte zwischen den Beinen gespannt bleibt
        G = W.reshape(m, n, -1); G = .4*G + .2*(np.roll(G, 1, 1) + np.roll(G, -1, 1)) + .1*(np.roll(G, 2, 1) + np.roll(G, -2, 1)); W = G.reshape(m*n, -1)
    W /= W.sum(1, keepdims=True); T = []
    for j in range(m - 1):
        for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; T += [(a, a + n, b), (b, a + n, b + n)]
    T = np.array(T); N = normalen(V, T)
    if (N*(V - [c[0], hy, c[1]])).sum() < 0: T = T[:, ::-1]
    f.dazu('kleidung', Teil(V, T, np.tile(hexc(farbe), (len(V), 1)), W, kante=1.)); t = f.teile['kleidung'][-1]; bund(f, t, rand, r, ohne=lambda P: P[:, 1].mean() > hy + SAUM + .1); return t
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
def ringel(f, t, farbe, weit=.40):
    """gewebte Querstreifen: am Rumpf waagerecht, am Aermel quer zum Arm; scharfe Kanten durch feines Netz"""
    t.N = normalen(t.V, t.T)
    for _ in range(3): fein(t)
    t.N /= np.linalg.norm(t.N, axis=1, keepdims=True); w = (t.V[:, 1] - f.g('Hips')[1])/weit
    for s in ('Left', 'Right'):
        a, e, h = f.g(s + 'Arm'), f.g(s + 'ForeArm'), f.g(s + 'Hand'); arm = t.W[:, [f.kn.index('mixamorig:' + s + x) for x in ('Arm', 'ForeArm')]].sum(1) > .55; u = (e - a)/np.linalg.norm(e - a); v = (h - e)/np.linalg.norm(h - e); q = (t.V - a) @ u; r = np.linalg.norm(e - a) + (t.V - e) @ v; w = np.where(arm, np.where(q < np.linalg.norm(e - a), q, r)/weit, w)
    t.C[np.mod(w, 1) < .40] = hexc(farbe)
def hose(f, farbe, dick=.09): f.huelle(lambda V: region(f, 'UpLeg', 'Leg', 'Hips', 'Spine', ab=.6) & (V[:, 1] > V[:, 1].min() + .95) & (V[:, 1] < f.g('Hips')[1] + .80), lambda P: dick + .07*stufe(-P[:, 1], -5, -1.5) - (dick - .015)*stufe(P[:, 1], f.g('Hips')[1] + .25, f.g('Hips')[1] + .60), farbe, falten=.035, glatt=5); bund(f, f.teile['kleidung'][-1], farbe, .035, ohne=lambda P: P[:, 1].mean() > f.g('Hips')[1] - 1); return f

def turnschuh(f, farbe, sohle, kappe, senkel, hoch=.95):
    """Stoffturnschuh: Schaft folgt dem Fuss, Gummisohle mit Streifen, Zehenkappe, Schnuerung"""
    for s in ('Left', 'Right'):
        V0 = f.V; m = region(f, s + 'Foot', s + 'ToeBase', s + 'Leg', ab=.5); ymin = V0[m, 1].min(); f.huelle(lambda V: region(f, s + 'Foot', s + 'ToeBase', s + 'Leg', ab=.5) & (V[:, 1] < ymin + hoch), .10, farbe, glatt=16, name='schuh'); t = f.teile['schuh'][-1]; bund(f, t, farbe, .035); P = t.V; zv = P[:, 2].max()
        q = stufe(P[:, 2], zv - .55, zv - .45)*(P[:, 1] < ymin + .62); t.C = t.C*(1 - q[:, None]) + hexc(kappe)*q[:, None]
        U = P[P[:, 1] < ymin + .42]; c = np.array([U[:, 0].mean(), (U[:, 2].min() + U[:, 2].max())/2]); n = 56; R = []; Fw = np.array([f.W[m & (V0[:, 1] < ymin + .5)].mean(0)])   # Umriss der Sohle
        for i in range(n): a = 2*np.pi*i/n; d = np.array([np.sin(a), np.cos(a)]); R.append(((U[:, [0, 2]] - c) @ d).max())
        R = np.array(R); X = []
        for i in range(n):   # Stuetzfunktion -> Umriss
            a = 2*np.pi*i/n; dR = (R[(i + 1) % n] - R[i - 1])/(4*np.pi/n); X.append(c + R[i]*np.array([np.sin(a), np.cos(a)]) + dR*np.array([np.cos(a), -np.sin(a)]))
        X = np.array(X); mi = X.mean(0); yb = ymin - .10; VV = []; CC = []; TT = []; prof = [(.90, yb), (1.0, yb + .02), (1.03, yb + .10), (1.03, yb + .15), (1.035, yb + .15), (1.035, yb + .19), (1.03, yb + .19), (1.02, yb + .30), (.94, yb + .32)]; streif = [0, 0, 0, 0, 1, 1, 0, 0, 0]
        for (g, y), st in zip(prof, streif): VV += [(*(mi + (x - mi)*g), ) for x in X]; CC += [hexc(farbe if st else sohle)]*n; VV[-n:] = [(a, y, b) for a, b in VV[-n:]]
        for j in range(len(prof) - 1):
            for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; TT += [(a, b, a + n), (b, b + n, a + n)]
        o = len(VV); VV.append((mi[0], yb, mi[1])); CC.append(hexc(sohle)); TT += [(o, (i + 1) % n, i) for i in range(n)]
        VV = np.array(VV); W = np.zeros((len(VV), len(f.kn))); toe = f.g(s + 'ToeBase')[2]; g = stufe(VV[:, 2], toe - .15, toe + .15); W[:, f.kn.index('mixamorig:' + s + 'Foot')] = 1 - g; W[:, f.kn.index('mixamorig:' + s + 'ToeBase')] = g; f.dazu('schuh', Teil(VV, np.array(TT), np.array(CC), W, kante=.9)); 
        # Zehenkappe: glatte Gummikuppel ueber dem vorderen Schuh, darunter verschwinden die Zehen
        z0 = zv - .88; cx = mi[0]; vorn = [q_ for q_ in X if q_[1] >= z0]; vorn = np.array(sorted(vorn, key=lambda q_: np.arctan2(q_[0] - cx, q_[1] - z0))); vorn = np.vstack([[vorn[0][0], z0], vorn, [vorn[-1][0], z0]]); hz = np.linspace(z0, zv, 7); hh = np.array([P[abs(P[:, 2] - h_) < .12][:, 1].max() if (abs(P[:, 2] - h_) < .12).any() else ymin + .3 for h_ in hz]); hh = np.maximum.accumulate(hh[::-1])[::-1] + .065; KV = []; KT = []; nk = len(vorn); mk = 11
        for j in range(mk):
            w_ = np.pi/2*j/(mk - 1); g_ = np.cos(w_)**.55 if j < mk - 1 else 0.
            for q_ in vorn: xz = np.array([cx, z0]) + (q_ - [cx, z0])*g_*1.012; KV.append((xz[0], yb + .24 + (np.interp(xz[1], hz, hh) - yb - .24)*np.sin(w_)**.8, xz[1]))
        for j in range(mk - 1):
            for i in range(nk - 1): a = j*nk + i; KT += [(a, a + 1, a + nk), (a + 1, a + nk + 1, a + nk)]
        KV = np.array(KV); KT = np.array(KT); KN = normalen(KV, KT)
        if (KN*(KV - [cx, yb, z0])).sum() < 0: KT = KT[:, ::-1]
        KW = np.zeros((len(KV), len(f.kn))); g = stufe(KV[:, 2], toe - .15, toe + .15); KW[:, f.kn.index('mixamorig:' + s + 'Foot')] = 1 - g; KW[:, f.kn.index('mixamorig:' + s + 'ToeBase')] = g; f.dazu('schuh', Teil(KV, KT, np.tile(hexc(kappe), (len(KV), 1)), KW, kante=.7))
        for i in range(6):   # Schnuerung quer ueber den Spann
            z = zv - .98 - i*.15; q = P[(abs(P[:, 2] - z) < .10)]; x0 = q[np.argmax(q[:, 1]), 0]; pts = []
            for dx in np.linspace(-.13, .13, 9): r = q[abs(q[:, 0] - x0 - dx) < .07]; pts.append((x0 + dx, (r[:, 1].max() if len(r) else np.nan), z + (dx*.35 if i % 2 else -dx*.35)))
            pts = np.array(pts); g = ~np.isnan(pts[:, 1]); pts[:, 1] = np.interp(pts[:, 0], pts[g, 0], pts[g, 1]) + .012; pts[:, 1] = np.convolve(np.pad(pts[:, 1], 1, 'edge'), [.25, .5, .25], 'valid'); v, tt = rohr(pts, .026, 6); w = np.array([t.W[np.argmin(((t.V - p)**2).sum(1))] for p in v]); f.dazu('schuh', Teil(v, tt, np.tile(hexc(senkel), (len(v), 1)), w, kante=.5))
    return f

@sf
def jana():      # Mitte 20, rotbrauner Pferdeschwanz, rostroter Strickpullover, helle Jeans, weisse Turnschuhe
    f = Figur(dict(name='Jana', makro=dict(gender=0, age=.46, muscle=.44, weight=.36, height=.55), farben=dict(nagel='#f0c4b4', nagelrand='#fbf2ea'))); f.striche_gesicht(jung=1).augen().mund(zahn='#f8f4ea')
    f.haar(dict(pony=33, seite=8, hinten=-30, farbe='#6e3a22', wild=.05, dicke=.03, stirn=34)); zopfhaar(f, '#8f4a2a'); t = oberteil(f, '#b5482f', .10, .04); bund(f, t, '#a03d27', .075, ohne=lambda P: len(P) > 8 and abs(P[:, 0].mean()) < .5 and P[:, 1].mean() < f.g('Hips')[1] + 1.4); hose(f, '#8fa9c4'); saum(f, t, '#b5482f', '#a03d27', .055); return turnschuh(naht(f), '#f1eee6', '#fbfaf5', '#fbfaf5', '#d8d2c4')
@sf
def pia():       # Mitte 20, schwarzer Bob mit Pony, blau-weisses Ringelshirt, schwarze Hose, rote Turnschuhe
    f = Figur(dict(name='Pia', makro=dict(gender=0, age=.45, muscle=.42, weight=.46, height=.46), farben=dict(nagel='#2f6f73', nagelrand='#3d8488'))); f.striche_gesicht(jung=1).augen().mund(zahn='#f8f4ea')
    f.haar(dict(pony=26, seite=0, hinten=-28, farbe='#1d1719', wild=.05, dicke=.04, stirn=30)); bob(f, '#2b2227'); t = oberteil(f, '#f0ece2', .085, .03); bund(f, t, '#24406e', .045, ohne=lambda P: len(P) > 8 and abs(P[:, 0].mean()) < .5 and P[:, 1].mean() < f.g('Hips')[1] + 1.4)
    hose(f, '#2b2c33', .07); t2 = saum(f, t, '#f0ece2', '#24406e', .04); ringel(f, t, '#24406e'); ringel(f, t2, '#24406e'); return turnschuh(naht(f), '#c42a2c', '#f4f0e6', '#f4f0e6', '#f4f0e6')

# ------------------------------------------------------------------ die Gestalt
HO = .98                       # Hoehe eines Gesichts (dm)
YM = [9.02, 8.04, 7.06, 6.02]  # Mitten der vier Gesichter, von oben
AUF = [.0, .035, .115, .27]    # halbe Mundoeffnung
LID = [.02, .10, .20, .33]     # Augenoeffnung
REISS = [.05, .10, .17, .15]   # so weit gehen die vier Muender zusaetzlich auf (Form 'reissen'), der Kopf wird dabei laenger
def reissen(v):
    x, y, z = v.T; d = np.zeros(len(v))
    for i, yy in enumerate(YM): a = AUF[i]; b = [.20, .27, .30, .30][i]; ym = yy - .30 - a*.55 + [.05, .10, .07, 0][i]*np.minimum(abs(x)/b, 1.2)**2; w = .012 + .36*np.clip(abs(x)/(b*1.05), 0, 1.15)**3 + .30*stufe(-z, -.62, -.2); d -= REISS[i]*2*stufe(ym - y, -w, w)
    return np.stack([0*d, d*np.clip((y - 3.0)/1.7, 0, 1), 0*d], 1)
def gestaltkopf(f):
    from skimage.measure import marching_cubes
    g = .026; xs = np.arange(-1.38, 1.39, g); ys = np.arange(2.9, 10.25, g); zs = np.arange(-1.45, 1.75, g); X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij'); X = X.astype(np.float32); Y = Y.astype(np.float32); Z = Z.astype(np.float32); A = abs(X)
    sm = lambda a, b, r: (lambda h: b*(1 - h) + a*h - r*h*(1 - h))(np.clip(.5 + .5*(b - a)/r, 0, 1)); sx = lambda a, b, r: -sm(-a, -b, r)
    el = lambda cx, cy, cz, rx, ry, rz, xx=X: (lambda q: (q - 1)*min(rx, ry, rz))(np.sqrt(((xx - cx)/rx)**2 + ((Y - cy)/ry)**2 + ((Z - cz)/rz)**2))
    t = (Y - 5.10)/(9.65 - 5.10); br = np.interp(t, [0, .12, .5, .9, 1], [.50, .66, .70, .70, .60]).astype(np.float32); q = np.sqrt((X/br)**2 + ((Z - .35)/(br*1.22))**2); yk = np.maximum(np.maximum(4.75 - Y, Y - 9.25), 0); d = np.sqrt(np.maximum(q - 0, 0)**2 + (yk/.50)**2)*br - br   # langer Schaedel, oben und unten rund
    hv = np.clip((4.95 - Y)/1.9, 0, 1); d = sm(d, np.maximum(np.sqrt((X/(.50 + .10*hv))**2 + ((Z - .42 + 1.15*hv)/(.56 - .06*hv))**2)*.52 - .52, np.maximum(Y - 4.9, 3.0 - Y)), .22)   # Kehle: das Kinn geht in den Hals ueber
    d += .012*np.sin(X*9 + Y*5 + Z*4)*np.sin(Y*7 - X*4)
    # schiefer, eingedellter Schaedel: Beule links oben, Delle rechts, Kanten und Knoten seitlich (die Gesichter vorn bleiben)
    for cx, cy, cz, rx, ry, rz in ((-.30, 9.62, .10, .46, .40, .62), (-.52, 9.36, .02, .30, .34, .46), (.50, 9.28, .0, .30, .20, .42), (-.16, 9.90, .02, .20, .15, .28)): d = sm(d, el(cx, cy, cz, rx, ry, rz), .10)
    for cx, cy, cz, rx, ry, rz in ((.40, 9.86, .30, .40, .34, .75), (.08, 10.02, .55, .13, .20, .40), (-.80, 9.02, .10, .12, .20, .5), (.84, 8.42, .1, .17, .24, .5), (-.84, 7.30, .1, .15, .22, .5), (.82, 6.60, .1, .13, .22, .45), (-.80, 5.75, .1, .16, .26, .5)): d = sx(d, -el(cx, cy, cz, rx, ry, rz), .10)
    for cx, cy, cz, rx, ry, rz in ((-.66, 8.30, .1, .16, .22, .35), (.68, 7.72, .05, .15, .20, .34), (-.66, 6.55, .1, .15, .20, .34), (.62, 5.95, .1, .14, .18, .30)): d = sm(d, el(cx, cy, cz, rx, ry, rz), .09)
    # Ohren: abstehend, verschieden gross, eins eingerissen, eins fehlt fast
    for sg, cy, h, ab, nei in ((-1, 9.02, .30, .30, .25), (1, 8.96, .20, .20, -.5), (-1, 8.00, .19, .17, -.3), (1, 7.98, .33, .33, .35), (-1, 6.98, .33, .29, .15), (1, 7.02, .15, .13, .2), (1, 6.00, .28, .28, .5), (-1, 6.02, .20, .20, -.2)):
        xm = sg*X - .66; ym_ = Y - cy; u_ = xm*np.cos(nei) + ym_*np.sin(nei); v_ = -xm*np.sin(nei) + ym_*np.cos(nei); zo = Z - .12 + .55*np.maximum(xm, 0)
        ohr = (np.sqrt(((u_ - ab*.35)/(ab*.85))**2 + (v_/h)**2 + (zo/.075)**2) - 1)*.075; mu_ = (np.sqrt(((u_ - ab*.42)/(ab*.50))**2 + ((v_ - .02)/(h*.60))**2 + ((zo - .065)/.055)**2) - 1)*.055
        ohr = sx(ohr, -mu_, .02)
        if h > .31: ohr = sx(ohr, -(np.sqrt(((u_ - ab*1.05)/.10)**2 + ((v_ - h*.35)/.045)**2 + (zo/.3)**2) - 1)*.045, .015)
        d = sm(d, ohr, .035)
    # Hautfetzen an den Naehten zwischen den Gesichtern
    for sg, cy, L_, br_ in ((1, 8.44, .34, .13), (-1, 8.40, .20, .10), (-1, 7.45, .36, .14), (1, 7.42, .18, .10), (1, 6.43, .32, .12), (-1, 6.40, .26, .12)):
        xm = sg*X - .70; yh = Y - cy; k_ = np.clip(-yh/L_, 0, 1); d = sm(d, (np.sqrt(((xm - .05 - .10*np.sin(k_*2.4))/.035)**2 + ((Z - .28)/(br_*(1.15 - k_*.8)))**2 + (np.maximum(abs(yh + L_/2) - L_/2, 0)/.05)**2) - 1)*.035, .035)
    for i, y in enumerate(YM):
        s = 1 + .10*i; zf = .98 if i < 3 else .95
        d = sm(d, el(0, y + .27, zf + .02, .42, .085, .17), .12)                       # Brauenwulst
        for sg in (1, -1): d = sm(d, el(sg*.36, y - .07, zf - .06, .15, .12, .15), .12)      # Jochbein
        d = sm(d, el(0, y - .02, zf + .16, .065, .20, .10), .07); d = sm(d, el(0, y - .115, zf + .24, .085, .062, .085), .05)       # Nase
        for sg in (1, -1): d = sm(d, el(sg*.075, y - .125, zf + .17, .048, .045, .07), .03); d = sx(d, -el(sg*.040, y - .165, zf + .24, .022, .024, .05), .015)
        for sg in (1, -1):
            ex, ey, ez, r = sg*.255, y + .10, zf - .015, .150; d = sx(d, -el(ex, ey, ez + .10, .175, .13, .15), .05)
            dd = np.sqrt((X - ex)**2 + (Y - ey)**2 + (Z - ez)**2); o = LID[i]*r*1.05; spalt = np.maximum(abs(Y - ey + .01) - o*np.sqrt(np.clip(1 - ((X - ex)/.135)**2, 0, 1)), -(Z - ez)); lid = np.maximum(dd - r - .022, -spalt); d = sm(d, lid, .03); d = np.maximum(d, -(dd - r + .004))   # Augapfelhoehle mit Lidern davor
            d = sm(d, el(ex, ey - .19, zf + .04, .13, .035, .045), .03)     # nasser Traenensack
        a = AUF[i]; b = [.20, .27, .30, .30][i]; ym = y - .30 - a*.55; kr = [.05, .10, .07, .0][i]*(A/b)**2; ov = np.sqrt((X/b)**2 + ((Y - ym - kr)/(a + .012))**2); lip = np.sqrt(((ov - 1)*np.minimum(a + .02, .12))**2*1.0 + (Z - zf - .035 + .35*X*X)**2) - .036
        lip = np.where(ov < 1, np.sqrt(np.maximum(0, (1 - ov)*(a + .012))**2 + (Z - zf - .035 + .35*X*X)**2) - .036, lip); d = sm(d, lip, .045)
        if i: d = sx(d, -np.maximum(np.maximum((ov - 1)*(a + .012), zf - .62 - Z), Z - zf - .4), .02)
        else: d = d + .03*np.exp(-((Y - ym - kr)/.010)**2)*(A < b)*(Z > .7)
        if i < 3: yw = y - .60; d = d + .055*np.exp(-((Y - yw - .02*np.sin(X*8 + i*2))/.030)**2) - .035*np.exp(-((Y - yw + .075)/.045)**2)     # Hautwulst zwischen zwei Gesichtern wie der Rand zwischen zwei Fotos
        for w in range(4): d += .003*np.sin((Y - y)*60 + 5*np.sin(X*6 + w) + w*2)*np.exp(-((A - .47)/.11)**2)*(Z > .3)/2          # Falten seitlich
    v, tr, n, _ = marching_cubes(d, 0, spacing=(g, g, g)); v = v + [xs[0], ys[0], zs[0]]; tr = tr[:, ::-1]
    N = normalen(v, tr)
    if ((v - v.mean(0))*N).sum() < 0: tr = tr[:, ::-1]; N = -N
    K_ = (v - [0, 0, .35])/np.array([.70, 1e9, .86]); yk = np.where(v[:, 1] < 4.75, (v[:, 1] - 4.75)/.5, np.where(v[:, 1] > 9.25, (v[:, 1] - 9.25)/.5, 0)); K_[:, 1] = yk; K_ /= np.maximum(np.linalg.norm(K_, axis=1, keepdims=True), 1e-9); kf_ = (.45*(1 - stufe(abs(v[:, 0]), .66, .76))*(1 - stufe(v[:, 1], 9.30, 9.50)))[:, None]; N = (1 - kf_)*N + kf_*K_; N /= np.linalg.norm(N, axis=1, keepdims=True)   # ruhiger Schatten statt Zacken
    SV = v; x, y, z = v.T; ax = abs(x); c0 = np.array(hexc('#cfccb6')); C = np.tile(c0, (len(v), 1)); mi = lambda C, f_, a: C*(1 - np.clip(a, 0, 1)[:, None]) + hexc(f_)*np.clip(a, 0, 1)[:, None]
    fl = np.sin(x*7 + y*3.1 + 2*np.sin(y*2.3 + z*4))*np.sin(y*5.7 - z*3 + 1.5*np.sin(x*5)); C = mi(C, '#a9ae9a', stufe(fl, .15, .8)*.7); C = mi(C, '#b59a8a', stufe(-fl, .35, .9)*.5)
    ad = abs(np.sin(x*5.5 + 1.9*np.sin(y*3.7 + z*2) + .8*np.sin(y*11)) + .55*np.sin(y*6.1 - x*4 + 1.3*np.sin(x*9 + z*5))); C = mi(C, '#6a6280', np.exp(-(ad/.055)**2)*.75*(ax + .15*np.sin(y*5) > .30)); kr_ = np.sin(x*31 + 3*np.sin(y*13))*np.sin(y*27 + 2*np.sin(z*17)); C = mi(C, '#8f8a5e', stufe(kr_, .80, .95)*.6)   # Adern und Stockflecken
    for i, yy in enumerate(YM):
        zf = .98
        for sg in (1, -1): e = np.sqrt(((x - sg*.255)/.21)**2 + ((y - yy - .08)/.19)**2); C = mi(C, '#6b4a55', (1.35 - e)*1.3*(z > .6)); C = mi(C, '#3a1c26', (1 - np.sqrt(((x - sg*.255)/.155)**2 + ((y - yy - .10)/(LID[i]*.16 + .035))**2))*3*(z > .8))
        a = AUF[i]; b = [.20, .27, .30, .30][i]; ym = yy - .30 - a*.55; kr = [.05, .10, .07, 0][i]*(ax/b)**2; ov = np.sqrt((x/(b + .05))**2 + ((y - ym - kr)/(a + .062))**2); C = mi(C, '#7a4450', (1.12 - ov)*8*(z > .75)); C = mi(C, '#2a0d14', (stufe(-(z - (zf - .02) + .35*x*x), 0, .06))*(ov < .98)*(z > .2))
        if i < 3: C = mi(C, '#7d7a68', np.exp(-((y - yy + .60)/.045)**2)*.9)
    nur = f.nur('Head'); f.dazu('schaedel', Teil(v, tr, C, np.tile(nur, (len(v), 1)), {'reissen': reissen(v)}, N, kante=.55))
    def F(kn, vtc, name, kante, fest=None): V, T, C = vtc; V = np.asarray(V); f.dazu(name, Teil(V, T, C, np.tile(nur, (len(V), 1)), {'reissen': reissen(V) if fest is None else np.tile(reissen(np.array([fest]))[0], (len(V), 1))}, kante=kante))
    H = hexc
    for i, yy in enumerate(YM):
        zf = .98
        for sg in (1, -1):   # Augaepfel: trueb, jedes Paar blickt woanders hin
            c = np.array([sg*.255, yy + .10, zf - .015]); r = .148; bl = [(0, 0), (sg*.25, -.1), (-sg*.12, .10), (0, .02)][i]; gz = np.array([bl[0], bl[1], 1.]); gz /= np.linalg.norm(gz); u = np.cross([0, 1, 0], gz); u /= np.linalg.norm(u); w = np.cross(gz, u); V = []; CC = []; T = []; m = 22; ring = [(0, '#070506'), (.16, '#070506'), (.16, '#b9bd8e'), (.40, '#8a8f62'), (.40, '#2c2a1e'), (.45, '#2c2a1e'), (.45, '#e0d8b8'), (.7, '#dccfae'), (1.0, '#c99a86'), (1.4, '#a86a62'), (1.9, '#7a4a48')]
            for q, fa in ring: V += [c + r*(np.sin(q)*(np.cos(p)*u + np.sin(p)*w) + np.cos(q)*gz) for p in 2*np.pi*np.arange(m)/m]; CC += [H(fa)]*m
            for j in range(len(ring) - 1):
                for p in range(m): a_, b_ = j*m + p, j*m + (p + 1) % m; T += [(a_, a_ + m, b_), (b_, a_ + m, b_ + m)]
            f.dazu('augen_g', Teil(np.array(V), np.array(T), np.array(CC), np.tile(nur, (len(V), 1)), {'reissen': np.tile(reissen(c[None])[0], (len(V), 1))}, N=(np.array(V) - c)/r, art='auge', kante=.5))
        a = AUF[i]; b = [.20, .27, .30, .30][i]; ym = yy - .30 - a*.55; rng = np.random.default_rng(i + 3)
        if i:   # Zaehne: oben und unten, ungleich, zu viele, Zahnfleisch zurueckgezogen
            for ob in (1, -1):
                n = [0, 13, 15, 17][i]
                for j in range(n):
                    xx = (j + .5)/n*2 - 1; px = xx*b*.90; ky = [.05, .10, .07, 0][i]*(px/b)**2; rand = a*np.sqrt(max(0, 1 - (px/b)**2)); y0 = ym + ky + ob*(rand + .035); L = (.055 + a*.42)*rng.uniform(.75, 1.25)*(1.25 if abs(j - n/2) in (2, 2.5, 3) else 1); zz = zf - .035 - .35*px*px - .02*(ob < 0); u = np.linspace(0, 1, 6); br_ = b*.88/n*rng.uniform(.9, 1.1)
                    P = np.stack([px + rng.uniform(-.014, .014)*u, y0 - ob*L*u, zz + rng.uniform(-.01, .02)*u], 1); fa = H('#8a6a45')*(1 - u[:, None]) + H('#d8cb98')*u[:, None]; fa[0] = H('#5a2f33'); f_ = Bund(); f_.dazu(P, br_*np.sqrt(np.clip(1 - (u*.93)**4, .03, 1)), fa, 8); vv = f_.V[0]; vv[:, 2] = zz + (vv[:, 2] - zz)*.6
                    F('Head', (vv, f_.T[0], f_.C[0]), name='zahn_g', kante=.35, fest=[px, y0 + ob*.05, zz])
        B = Bund(); sch = H('#d9dcc0')
        for j in range([1, 3, 5, 7][i]):   # Speichelfaeden zwischen den Lippen und vom Kinn
            px = rng.uniform(-.8, .8)*b; h = a*np.sqrt(max(0, 1 - (px/b)**2)) + .02; u = np.linspace(0, 1, 9); lang = rng.uniform(.10, .34) if j % 2 == 0 else 0
            if lang: P = np.stack([px + .015*np.sin(u*4 + j), ym - h - .01 - lang*u, zf + .075 - .35*px*px + .012*np.sin(u*3)], 1); B.dazu(P, .008 + .014*u**5, sch, 6)
            elif i: P = np.stack([np.full(9, px) + .03*np.sin(u*np.pi)*rng.choice([-1, 1]), ym + h - 2*h*u, np.full(9, zf + .02 - .35*px*px)], 1); B.dazu(P, .012 - .008*np.sin(u*np.pi), sch, 6)
        if B.V: V = np.vstack(B.V); F('Head', (V, np.vstack(B.T), np.vstack(B.C)), name='faden_g', kante=.12)
    v = Bund(); u = np.linspace(0, 1, 12); z0 = .70; P = np.stack([.03*np.sin(u*4), 5.62 - .02 + .10*np.sin(u*2.2) - .34*u**2*0 - .0*u, z0 + .55*u], 1); P[:, 1] = YM[3] - .30 - AUF[3]*1.05 - .10*u**2; v.dazu(P, .11*np.sqrt(np.clip(1.02 - u**4, .02, 1)), H('#8c5560'), 12); w = v.V[0]; w[:, 1] = P.repeat(12, 0)[:, 1] + (w[:, 1] - P.repeat(12, 0)[:, 1])*.45; F('Head', (w, v.T[0], v.C[0]), name='zunge_g', kante=.5)
    B = Bund(); rng = np.random.default_rng(5); nass = H('#17150f')   # wenige nasse Straehnen
    for i in range(95):
        s = 1 if i % 2 else -1; th = rng.uniform(.05, 1); y0 = 9.72 - .30*th*th; r0 = .60*np.sqrt(np.clip((9.77 - y0)/.5, .02, 1)); w = D(rng.uniform(78, 175))*s; p = np.array([np.sin(w)*r0, y0, .35 + np.cos(w)*r0*1.2]); L = rng.uniform(1.6, 4.2); u = np.linspace(0, 1, 24); rr = np.interp(u*L, [0, .35, .8, 5], [r0, .69, .735, .76]); vz = np.cos(w); ph = rng.uniform(0, 6)
        P = np.stack([np.sin(w + .10*np.sin(u*3 + ph))*rr + .02*np.sin(u*9 + ph), y0 - L*u**1.05, .35 + vz*rr*1.24 + .015*np.sin(u*7 + ph)], 1); B.dazu(P, .028*np.sqrt(np.clip((1 - u)/.4, .05, 1)), nass*rng.uniform(.7, 1.9), 5)
    oben = SV[SV[:, 1] > 9.15]; rng = np.random.default_rng(11)
    for i in range(120):   # duenne nasse Straehnen vom Scheitel, kleben oben und haengen seitlich weit ab
        s = 1 if i % 2 else -1; a = rng.uniform(.12, .62)*s; z_ = rng.uniform(-.35, .62); q0 = oben[np.argmin((oben[:, 0] - a*.35)**2 + (oben[:, 2] - z_)**2 - .5*oben[:, 1])]; z1 = min(z_, .42) + rng.uniform(-.1, .1); L = rng.choice([rng.uniform(.5, 1.6), rng.uniform(1.6, 4.4)]); aus = rng.uniform(.0, .10) + (.10 + rng.uniform(0, .26) if i % 4 == 0 else 0)
        weg_ = []
        for k in np.linspace(0, 1, 9): x_ = q0[0] + (s*.60 - q0[0])*k; zz = q0[2] + (z1 - q0[2])*k; w_ = oben[np.argmin((oben[:, 0] - x_)**2 + (oben[:, 2] - zz)**2 - .25*oben[:, 1])]; weg_.append(w_ + [0, .03 + .02*np.sin(k*5 + i), 0])
        u = np.linspace(0, 1, 18)[1:]; ph = rng.uniform(0, 6); y1 = weg_[-1][1]; ha = np.stack([s*(abs(weg_[-1][0]) + (.80 + aus - abs(weg_[-1][0]))*np.minimum(1, u*L/.5)**.8 + .035*np.sin(u*L*3 + ph)), y1 - .02 - L*u, z1 + .03*np.sin(u*L*2.2 + ph)], 1)
        P = np.vstack([weg_, ha]); 
        for _ in range(3): P[1:-1] = .5*P[1:-1] + .25*(P[:-2] + P[2:])
        q = np.linspace(0, 1, len(P)); B.dazu(P, rng.uniform(.013, .030)*np.sqrt(np.clip((1 - q)/.3, .06, 1)), nass*rng.uniform(.7, 1.9), 5)
    V = np.vstack(B.V); F('Head', (V, np.vstack(B.T), np.vstack(B.C)), name='straehnen_g', kante=.3)
@sf
def gestalt():
    f = Figur(dict(name='Die Gestalt', id='fotoautomat.gestalt', makro=dict(gender=.7, age=.8, muscle=.2, weight=.10, height=.88), strecken=dict(Neck=1.1, ForeArm=1.30, HandIndex1=1.35, HandIndex2=1.55, HandIndex3=1.35, HandMiddle1=1.35, HandMiddle2=1.6, HandMiddle3=1.35, HandRing1=1.35, HandRing2=1.55, HandRing3=1.35, HandPinky1=1.35, HandPinky2=1.55, HandPinky3=1.35, HandThumb2=1.4, HandThumb3=1.3), farben=dict(haut='#cfccb6', ringstark=0, nagel='#6b5a34', nagelrand='#4a3b22')))
    f.haar(dict(pony=60, seite=40, hinten=20, farbe='#17150f', dicke=.02)); f.teile.pop('haare'); hd = np.where(((f.W0[:, f.names.index('mixamorig:Head')] + f.W0[:, f.names.index('mixamorig:Neck')] > .25) & (f.V[:, 1] > f.g('Neck')[1] - .35)) | ((f.V[:, 1] > f.g('Neck')[1] - .55) & (abs(f.V[:, 0]) < 1.7)))[0]; f.weg |= set(hd.tolist()); from figur import koerper; f.falsch = np.isin(koerper(), hd).any(1)
    v = f.V; h = f.g('Head'); np.set_printoptions(precision=2); print('Kopfgelenk', h, 'Auge', f.kf.auge)
    f._vers = np.array([0, h[1] - 5.06, h[2] + .36]); n0 = set(f.teile); gestaltkopf(f)
    for n in set(f.teile) - n0:
        for t in f.teile[n]: t.V = t.V + f._vers
    mantel(f, '#2a2e33', .16, 1.6, .22, mu=['schmutz', '#14120d', 4.0]); f.teile.pop('kragen', None); return f.kleid('shoes03', ['#121014'])

def baum(n): p = AUS + 'fa-' + n + '.glb'; haende(SF[n]()).fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(SF))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1800:])
