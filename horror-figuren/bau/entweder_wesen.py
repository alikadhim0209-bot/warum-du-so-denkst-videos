"""Links und Rechts: zwei verwachsene Haelften eines Wesens hinter Hana, aus EINEM Guss (Abstandsfeld -> Netz), direkt um ihren Koerper geformt.
Trichtermund liegt am Ohr, lange Finger liegen auf dem Pullover. Haengt am selben Skelett wie Hana (Kopf am Kopf, Haende am Stoff), darum geht nichts durch sie hindurch.
Verformungen: weg1..weg6 (Haende gleiten ueber die Schulter zurueck), kopfweg, l1..l4 / r1..r4 (Finger heben sich), pump (Trichter saugt), zuck (unter der Haut von Rechts)."""
import numpy as np
from scipy.ndimage import distance_transform_edt, binary_closing, binary_fill_holes, gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from figur import Teil, hexc, normalen, kurve
H = .05
class Feld:   # Abstand zu Hana (Haut, Pullover, Haare) als Raster
    def __init__(s, f):
        nk = f.g('Neck')[1]; s.lo = np.array([-3.6, nk - 5.0, -4.2]); s.hi = np.array([3.6, nk + 3.6, 2.4]); s.n = np.ceil((s.hi - s.lo)/H).astype(int) + 1; O = np.zeros(s.n, bool)
        from figur import koerper; T = koerper(); S = [(f.V, T)] + [(t.V, t.T) for k, L in f.teile.items() if k in ('kleidung', 'haare', 'haare_s') for t in L]
        for V, T in S:
            V = np.asarray(V); T = np.asarray(T); m = ((V[T].max(1) > s.lo) & (V[T].min(1) < s.hi)).all(1); T = T[m]; A = V[T]; l = np.linalg.norm(A[:, 1] - A[:, 0], axis=1).max() if len(T) else 0
            for u in np.linspace(0, 1, 7):
                for v in np.linspace(0, 1 - u, max(2, int(7*(1 - u)) + 1)):
                    P = A[:, 0]*(1 - u - v) + A[:, 1]*u + A[:, 2]*v; I = np.round((P - s.lo)/H).astype(int); ok = ((I >= 0) & (I < s.n)).all(1); O[tuple(I[ok].T)] = True
        O[:, 0, :] = binary_fill_holes(binary_closing(O[:, :3, :].any(1), iterations=3)); O = binary_closing(O, iterations=2) | O; O = binary_fill_holes(O); s.d = gaussian_filter((distance_transform_edt(~O) - distance_transform_edt(O))*H, .8) + .02; s.gr = np.gradient(gaussian_filter(s.d, 1.6), H)
    def ab(s, P): return map_coordinates(s.d, ((np.atleast_2d(P) - s.lo)/H).T, order=1, mode='nearest')
    def nn(s, P): n = np.stack([map_coordinates(g, ((np.atleast_2d(P) - s.lo)/H).T, order=1, mode='nearest') for g in s.gr], 1); return n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)
    def auf(s, P, r, n=24):   # Punkte auf den Abstand r schieben
        P = np.array(P, float)
        for _ in range(n): P = P + s.nn(P)*np.clip(r - s.ab(P), -.12, .12)[:, None]*.8
        return P
def glatt(P, k=3):
    P = P.copy()
    for _ in range(k): P[1:-1] = P[1:-1]*.5 + (P[:-2] + P[2:])*.25
    return P
class Stueck:   # runde Kette mit Radius je Punkt
    def __init__(s, P, r, k=.10, art='R', farbe=0, i=0, ring=(0, 0), hohl=None): s.P = np.asarray(P, float); s.r = np.broadcast_to(np.asarray(r, float), len(s.P)).copy(); s.k = k; s.art = art; s.farbe = farbe; s.i = i; s.ring = ring; q = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.P, axis=0), axis=1))]; s.u = q; s.L = max(q[-1], 1e-6)
    def mass(s, X):   # Abstand, Lage entlang der Kette
        d = np.full(len(X), 1e9); u = np.zeros(len(X))
        for j in range(max(1, len(s.P) - 1)):
            a, b = s.P[j], s.P[min(j + 1, len(s.P) - 1)]; e = b - a; l = max(e @ e, 1e-9); t = np.clip((X - a) @ e/l, 0, 1); r = s.r[j] + (s.r[min(j + 1, len(s.r) - 1)] - s.r[j])*t; q = np.linalg.norm(X - a - t[:, None]*e, axis=1) - r; m = q < d; d[m] = q[m]; u[m] = (s.u[j] + t*np.sqrt(l))[m]
        if s.ring[0]: d = d - s.ring[0]*np.sin(u*s.ring[1])
        return d, u
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0)/k; return np.minimum(a, b) - h*h*k*.25
def entwurf(f):
    """alle Bahnen und Radien; dieselben Bahnen druecken den Pullover ein"""
    F = Feld(f); nk = f.g('Neck')[1]; ey = f.J['Auge_L'][0][1]; o = {'F': F, 'S': [], 'finger': [], 'arm': {}, 'ohr': {}, 'schaedel': {}}; S = o['S']
    sy = nk - .25
    S.append(Stueck([(0, sy - 4.2, -2.0), (0, sy - 2.6, -2.05), (0, sy - 1.2, -2.15), (0, sy - .2, -2.05)], [.55, .50, .62, .45], .5, 'R', 0))   # gemeinsames Rueckgrat
    for s in (1, -1):
        L = s > 0; dk = 1. if L else 1.34; fb = 0 if L else 1
        S.append(Stueck([(s*.55, sy - 1.9, -2.1), (s*.80, sy - .9, -2.15), (s*1.0, sy - .1, -2.0)], np.array([.42, .60, .46])*dk, .35, 'R', fb, ring=(.035, 13) if L else (0, 0)))
        ear = np.array([s*.86, ey - .10, .05]); ear = F.auf([ear], .0)[0]; ax = np.array([s*.90, .20, -.34 if L else -.26]); ax /= np.linalg.norm(ax); o['ohr'][s] = ear
        sk = ear + ax*(1.62 if L else 1.55); o['schaedel'][s] = sk
        S.append(Stueck(glatt(np.array([(s*1.0, sy - .1, -2.0), (s*1.45, sy + .55, -1.95), (s*2.05, sk[1] - .75, -1.45), sk + [s*.12, -.18, -.35]]), 0), np.array([.40, .25, .22, .36])*dk, .30, 'N', fb, ring=(.018, 21) if L else (.03, 9)))
        S.append(Stueck([sk + [s*.10, .20, -.22], sk + [0, .03, .0]], [.62*(1 if L else 1.06), .56*(1 if L else 1.12)], .25, 'K', fb))   # Schaedel
        for j, (dx, dy, dz, r) in enumerate([(.22, .50, -.35, .34), (-.05, -.30, .20, .30)] if L else [(.30, .32, -.30, .52), (-.02, -.34, .28, .40), (-.10, .10, .42, .33)]): S.append(Stueck([sk + [s*dx, dy, dz]], [r], .30, 'K', fb))
        T = np.linspace(0, 1, 15)[:, None]; tr = sk + (ear + ax*.17 - sk)*T; bogen_ = np.sin(np.pi*T)*np.array([[0, -.10, .10]]); q = T[:, 0]; r = np.interp(q, [0, .28, .62, .82, 1.], [.46, .33, .215, .25, .36] if L else [.56, .44, .30, .33, .42]); S.append(Stueck(tr + bogen_, r, .22, 'T', fb + 2, ring=(.016, 34) if L else (.022, 22)))
        w = np.linspace(0, 2*np.pi, 33); u1 = np.cross(ax, [0, 1, 0]); u1 /= np.linalg.norm(u1); u2 = np.cross(u1, ax); R = .40 if L else .44; ab = .155 if L else .085; lipp = np.array([ear + ax*.16 + R*(np.cos(a)*u1 + np.sin(a)*u2)*(1 + .07*np.sin(3*a + s)) for a in w]); lipp = F.auf(lipp, ab); lipp[-1] = lipp[0]; S.append(Stueck(lipp, .085 if L else .105, .10, 'L', 4)); o.setdefault('lippe', {})[s] = lipp
        rg = np.random.default_rng(5 if L else 9)
        if L:
            S.append(Stueck(glatt(np.array([sk + [s*.45, .20, -.85], sk + [s*.32, .78, -.35], sk + [s*.05, .72, .10], sk + [-s*.35, .42, .18]]), 0), [.05, .10, .09, .04], .16, 'K', 0))
            for (dx, dy, dz), le in zip([(-.10, -.42, .30), (.10, -.40, .36), (-.42, -.36, .22), (-.62, -.30, .16), (.26, -.30, .30)], (.46, .28, .52, .34, .55)): a = sk + [s*dx, dy, dz]; S.append(Stueck([a + [0, .10, 0], a + [.02, -.4*le, .02], a + [-.01, -le, 0]], [.07, .030, .042], .12, 'K', 0))
        else:
            for i in range(34):
                v = rg.normal(size=3); v /= np.linalg.norm(v); v[2] = abs(v[2])*.9; v[1] = v[1]*.9 + .1; c = sk + [-s*0 + s*.12, .10, -.05] + v*np.array([.64, .72, .60]); 
                if v[1] < -.05 and v[2] > .45 and abs(v[0]) < .6: continue
                S.append(Stueck([c], [rg.uniform(.05, .13)], .05, 'K', 1, i=9))
            for dx, le in ((-.35, .5), (-.62, .34), (-.12, .26)): a = sk + [s*dx, -.42, .30]; S.append(Stueck([a + [0, .12, 0], a + [0, -.5*le, 0], a + [0, -le, 0]], [.09, .035, .060], .12, 'K', 1))
        # Arm: aus dem Ruecken hoch, ueber die Schulter, Hand oben auf, Finger vorn herunter
        top = F.auf([(s*1.16, nk - .05, -.05)], 0)[0]; hand = F.auf([(s*1.22, top[1] + .25, -.52)], .16*dk)[0]; gel = hand + [s*.16, .10, -.42]; gel = F.auf([gel], max(.24*dk, float(F.ab([gel])[0])))[0]; ell = np.array([s*2.25, top[1] + .10, -2.0]); sch = np.array([s*1.25, sy - .45, -2.15])
        S.append(Stueck([sch, ell], np.array([.30, .20])*dk, .30, 'A', fb)); S.append(Stueck([ell, (ell + gel)/2 + [0, .10, 0], gel], np.array([.215, .175, .125])*dk, .16, 'A', fb, i=1)); o['arm'][s] = (sch, ell, gel, hand)
        ziel = [(.30, -.50), (.66, -.92), (1.06, -1.02), (1.44, -.98)]; geb = None   # ueber die Schulter bis zum Schluesselbein, nicht tiefer
        for j, (x, y) in enumerate(ziel):
            rr = (.080 if L else .108)*(1 - .06*(j == 3)); x0 = 1.22 + (x - 1.16)*.42; b = F.auf([hand + [s*(x0 - 1.22), .02, .16]], .11*dk)[0]; n = 40; P = np.zeros((n, 3)); w = np.linspace(-.15, 1, n)
            for m, q in enumerate(w):   # Strahl aus der Schulter heraus: erst oben ueber die Schulter, dann vorn hinab
                xx = s*(x0 + (x - x0)*max(0, q)**1.15 + (.05 if j > 1 else -.03)*np.sin(np.pi*max(0, q))); mi = np.array([xx, top[1] - .75, -.35]); wi = np.radians(100 - 100*q) if q < .62 else np.radians(38); ri = np.array([0, np.sin(wi), np.cos(wi)])
                if q >= .62: mi = np.array([xx, top[1] - .75 + (q - .62)/.38*(y + .30), -.35]); ri = np.array([0, np.sin(np.radians(38)*(1 - (q - .62)/.38)), np.cos(np.radians(38)*(1 - (q - .62)/.38))])
                Z = np.linspace(1.30 if q < .62 else 2.6, 0, 200); D = F.ab(mi + ri*Z[:, None]); h = np.where(D < rr*.55)[0]; P[m] = mi + ri*Z[h[0] if len(h) else -1]
            P[0] = b; ok = np.ones(n, bool)
            P = F.auf(glatt(P, 6), rr*.55, 8); P = glatt(P, 3); q = np.linspace(0, 1, n); kn = sum(np.exp(-((q - c)/.035)**2) for c in (.36, .66, .86)); r = rr*(1.18 - .42*q)*(1 + .30*kn*(1 if L else .35)) - (0 if L else 0); W = Stueck(np.vstack([hand[None], P]), np.r_[.15*dk, r], .07, 'F', fb, i=j + 1); W.s = s; W.nn = F.nn(W.P); S.append(W); o['finger'].append(W)
        d = F.auf([hand + [-s*.05, 0, .02], hand + [-s*.18, .02, .12], hand + [-s*.30, .02, .30], hand + [-s*.36, -.02, .50]], .085*dk, 5); W = Stueck(np.vstack([hand[None], glatt(d, 1)]), np.array([.14, .115, .10, .085, .06])*dk, .08, 'F', fb, i=5); W.s = s; W.nn = F.nn(W.P); S.append(W); o['finger'].append(W); S.append(Stueck([gel, hand, F.auf([hand + [0, .02, .20]], .11*dk)[0]], np.array([.125, .165, .13])*dk, .10, 'H', fb)); S[-1].s = s
    return o
def druck(o, V, N):   # wie weit der Stoff unter den Fingern nachgibt
    D = np.zeros((len(V), 3)); tief = np.zeros(len(V)); wulst = np.zeros(len(V))
    for W in o['finger']:
        P = W.P[1:]; r = W.r[1:]; d, i = cKDTree(P).query(V); q = V - P[i]; n = W.nn[1:][i]; lat = np.linalg.norm(q - n*(q*n).sum(1, keepdims=True), axis=1); nah = d < .5; rr = r[i]; h = (q*n).sum(1); tief = np.maximum(tief, nah*np.where(h > -.3, np.maximum(.95*rr*np.exp(-(lat/(1.55*rr))**4)*(1), 0), 0)); wulst = np.maximum(wulst, nah*.022*np.exp(-((lat - 2.4*rr)/(.7*rr))**2))
    return N*(wulst*(tief < .02) - tief)[:, None]
HOEHLE = {1: [((-.20, .14, .56), .19, .42), ((.27, .16, .52), .17, .38)], -1: [((.12, .26, .70), .19, .36), ((-.38, .30, .62), .17, .32)]}
MUND = {1: (.02, .36, -.24, .52), -1: (.30, .42, -.30, .62)}   # Mitte x, halbe Breite, y, z: beide haben einen breiten Mund mit Zaehnen
FARB = [('#cbb98c', '#8d7748', '#e6dab4'), ('#8b8a80', '#4c4d47', '#bdbaa9')]
def rauschen(P, k, s): p = P*k; return (np.sin(p[:, 0]*1.7 + 1.9*np.sin(p[:, 1]*1.3 + s) + s) + np.sin(p[:, 1]*2.1 + 1.7*np.sin(p[:, 2]*1.1 + 2*s)) + np.sin(p[:, 2]*1.9 + 1.5*np.sin(p[:, 0]*.9 + 3*s)))/3
def wesen(f, o=None):
    """liefert Teil-Liste; f = Figur mit Hanas Skelett"""
    from skimage.measure import marching_cubes
    o = o or entwurf(f); F, S = o['F'], o['S']; n = F.n; d = np.full(n, 1e3, np.float32); G = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1)
    fing = np.full(n, 1e3, np.float32)
    for W in S:
        lo = np.maximum(0, np.floor((W.P.min(0) - W.r.max() - .5 - F.lo)/H).astype(int)); hi = np.minimum(n, np.ceil((W.P.max(0) + W.r.max() + .5 - F.lo)/H).astype(int) + 1); sl = tuple(slice(a, b) for a, b in zip(lo, hi)); X = G[sl].reshape(-1, 3)*H + F.lo; q = W.mass(X)[0].reshape(d[sl].shape)
        if W.art == 'F': fing[sl] = smin(fing[sl], q, W.k) if False else np.where(fing[sl] > 900, q, np.minimum(fing[sl], q))
        else: d[sl] = np.where(d[sl] > 900, q, smin(d[sl], q, W.k))
    X = G.reshape(-1, 3)*H + F.lo; x = np.abs(X[:, 0]).reshape(n); d = d + (.020*rauschen(X, 4.2, 1.) + .012*rauschen(X, 10., 2.)).reshape(n)
    for s in (1, -1):   # keine Augen: Links leere, zugewachsene Hoehlen, Rechts zugeschwollen; Rechts grinst seitlich am Trichter
        sk = o['schaedel'][s]
        for q, r, t in (HOEHLE[s]): e = np.linalg.norm(X - (sk + q), axis=1).reshape(n); d = d + t*np.exp(-(e/r)**2)
        if 1:
            mx, mb, my, mz = MUND[s]
            for u in np.linspace(-1, 1, 41): c = sk + np.array([mx + mb*u, my + .20*u*u, mz - .12*abs(u)]); lo = np.maximum(0, np.floor((c - .4 - F.lo)/H).astype(int)); hi = np.minimum(n, np.ceil((c + .5 - F.lo)/H).astype(int)); sl = tuple(slice(a, b) for a, b in zip(lo, hi)); e = X.reshape(*n, 3)[sl] - c; h = .085*np.sqrt(max(0, 1 - u*u)) + .012; e = (e/np.array([.05, h, .26])); d[sl] = np.maximum(d[sl], (1 - np.linalg.norm(e, axis=-1))*.05)
        ear = o['ohr'][s]; ax = sk - ear; l = np.linalg.norm(ax); ax /= l; u1 = np.cross(ax, [0, 1, 0]); u1 /= np.linalg.norm(u1); u2 = np.cross(u1, ax); Y = X - ear; t = Y @ ax/l; w = np.arctan2(Y @ u2, Y @ u1); fen = np.exp(-((t - .52)/.26)**2)*(np.linalg.norm(Y - (Y @ ax)[:, None]*ax, axis=1) < .75); d = d + (.026*fen*np.sin((13 if s > 0 else 9)*w + 2.2*np.sin(t*7 + s))).reshape(n)
    d = np.maximum(d, -(F.d - .03)); k = .07; d = np.where(fing > 900, d, np.where(d > 900, fing, smin(d, np.minimum(fing, 5), k)))
    V, T, _, _ = marching_cubes(d.astype(np.float32), 0., spacing=(H, H, H)); V = V + F.lo; T = T[:, ::-1] if True else T
    # nur grosse Teile
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    c = connected_components(coo_matrix((np.ones(len(T)*2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(len(V), len(V))), directed=False)[1]; g = np.bincount(c); m = g[c] > 400; ix = -np.ones(len(V), int); ix[m] = np.arange(m.sum()); T = ix[T[m[T].all(1)]]; V = V[m]
    A = np.zeros((len(V), 0)); E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); E = np.unique(E, axis=0); deg = np.bincount(E.ravel(), minlength=len(V))[:, None]
    def weich(Q, it, a=.5):
        for _ in range(it): B = np.zeros_like(Q); np.add.at(B, E[:, 0], Q[E[:, 1]]); np.add.at(B, E[:, 1], Q[E[:, 0]]); Q = Q*(1 - a) + a*B/deg
        return Q
    V = weich(weich(V, 2, .5), 2, -.35); N = normalen(V, T)
    Tg = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); 
    if (V[T].mean(1)*Tg).sum() < 0: T = T[:, ::-1]; N = normalen(V, T)
    # ---- Zugehoerigkeit je Stueck
    M = np.zeros((len(V), len(S)), np.float32); U = np.zeros((len(V), len(S)), np.float32)
    for j, W in enumerate(S): q, u = W.mass(V); M[:, j] = np.exp(-np.maximum(q, -.05)/.055); U[:, j] = u/W.L
    M /= np.maximum(M.sum(1, keepdims=True), 1e-9)
    kl = [t for t in f.teile['kleidung']]; KV = np.vstack([t.V for t in kl]); KW = np.vstack([t.W for t in kl]); dd, ii = cKDTree(KV).query(V, 12); cw = (KW[ii]*(1/(dd + .03))[..., None]).sum(1); cw /= cw.sum(1, keepdims=True); kopf, br = f.nur('Head'), f.nur('Spine2'); st = lambda x, a, b: (lambda q: q*q*(3 - 2*q))(np.clip((x - a)/(b - a), 0, 1)); Wg = np.zeros((len(V), len(kopf)))
    for j, W in enumerate(S):
        m, u = M[:, j:j + 1], U[:, j]
        if W.art in 'KTL': z = np.tile(kopf, (len(V), 1))
        elif W.art == 'N': a = st(u, .15, .85)[:, None]; z = a*kopf + (1 - a)*br
        elif W.art in 'FH': z = cw
        elif W.art == 'A' and W.i: a = st(u, .35, .95)[:, None]; z = a*cw + (1 - a)*br
        else: z = np.tile(br, (len(V), 1))
        Wg += m*z
    Wg = weich(Wg, 3); Wg /= Wg.sum(1, keepdims=True)
    # ---- Farbe: Grundton je Haelfte, in der Mitte verwachsen, tiefe Stellen dunkler, Adern, feuchte Lippen
    seite = st(V[:, 0], -.35, .35)[:, None]; tief = weich(((weich(V, 14) - V)*N).sum(1, keepdims=True), 1); r1, r2 = rauschen(V, 3.1, 4.)[:, None], rauschen(V, 8.5, 7.)[:, None]; C = 0
    for i, w in ((0, seite), (1, 1 - seite)): a, b, h = (hexc(q) for q in FARB[i]); c = a + (b - a)*np.clip(.18 + .38*r1 + np.clip(tief*26, -.3, 1.), 0, .9) + (h - a)*np.clip(-tief*22 + .15*r2, 0, .7); C = C + w*c
    ad = np.abs(rauschen(V, 5.0, 11.) + .35*rauschen(V, 13., 5.))[:, None]; C = C + (hexc('#33362f') - C)*np.clip((.055 - ad)/.055, 0, 1)*(.42*(1 - seite) + .22*seite)
    lm = sum(M[:, j] for j, W in enumerate(S) if W.art == 'L')[:, None]; tm = sum(M[:, j]*st(U[:, j], .70, 1.) for j, W in enumerate(S) if W.art == 'T')[:, None]; C = C + (hexc('#241d16') - C)*np.clip(lm*.85 + tm*.7, 0, .85)
    fm = sum(M[:, j]*st(U[:, j], .88, .97) for j, W in enumerate(S) if W.art == 'F')[:, None]; C = C + (hexc('#1d1812') - C)*fm*.85
    for s in (1, -1):
        for q, r_, t in HOEHLE[s]: C = C + (hexc('#0b0906') - C)*(np.exp(-(np.linalg.norm(V - (o['schaedel'][s] + np.array(q) - [0, 0, .10]), axis=1)/(r_*1.05))**2)*1.0)[:, None]
    for W in S:
        if W.i == 9 and W.art == 'K': c, r_ = W.P[0], W.r[0]; e = np.linalg.norm(V - (c + (c - o['schaedel'][-1])/np.linalg.norm(c - o['schaedel'][-1])*r_), axis=1); C = C + (hexc('#cfc79c') - C)*(np.exp(-(e/(r_*.55))**2)*.85)[:, None]; C = C + (hexc('#3a3a30') - C)*(np.exp(-((e - r_*1.25)/(r_*.5))**2)*.40)[:, None]
    gr = np.zeros(len(V))
    for s in (1, -1):
        sk = o['schaedel'][s]; mx, mb, my, mz = MUND[s]
        for u in np.linspace(-1, 1, 41): gr = np.maximum(gr, np.exp(-(((V - (sk + [mx + mb*u, my + .20*u*u, mz - .07 - .12*abs(u)]))/[.05, .10, .22])**2).sum(1)))
        ear = o['ohr'][s]; ax = sk - ear; ax = ax/np.linalg.norm(ax); Y = V - ear; t_ = Y @ ax; ra = np.linalg.norm(Y - t_[:, None]*ax, axis=1); gr = np.maximum(gr, (t_ < .30)*np.exp(-(ra/.30)**4)*1.05)   # der Trichter ist ein offenes schwarzes Maul, keine Kuppe
    C = C + (hexc('#0a0806') - C)*(np.clip(gr, 0, 1)[:, None]*.95)
    # ---- Verformungen
    Mo = {}
    for s, b in ((1, 'l'), (-1, 'r')):
        for i in range(1, 5):
            for j, W in enumerate(S):
                if W.art == 'F' and W.s == s and W.i == i: q = cKDTree(W.P).query(V)[1]; Mo[f'{b}{i}'] = W.nn[q]*(M[:, j]*np.clip((U[:, j] - .25)/.75, 0, 1)**1.6*.42)[:, None]
    bahn = {}
    for s in (1, -1):
        sch, ell, gel, hand = o['arm'][s]
        for j, W in enumerate(S):
            if W.art == 'F' and W.s == s: bahn[j] = np.vstack([W.P[::-1], gel + [0, .04, 0], ell + [0, .05, 0], ell + [s*.1, -1.2, -.35], ell + [-s*.2, -3.6, -.6], ell + [-s*.2, -7., -.6]])
            elif W.art == 'H' and W.s == s: bahn[j] = np.vstack([W.P[::-1], ell + [0, .05, 0], ell + [s*.1, -1.2, -.35], ell + [-s*.2, -3.6, -.6], ell + [-s*.2, -7., -.6]])
            elif W.art == 'A' and np.sign(W.P[0, 0]) == s: bahn[j] = (np.vstack([W.P[::-1], ell + [s*.1, -1.2, -.35], ell + [-s*.2, -3.6, -.6], ell + [-s*.2, -7., -.6]]) if W.i else np.vstack([W.P[::-1], W.P[0] + [0, -4, 0]]))
    ergebnis = [np.zeros_like(V) for _ in range(6)]
    for j, P in bahn.items():
        P = np.array([p for i, p in enumerate(P) if i == 0 or np.linalg.norm(p - P[i - 1]) > 1e-4]); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; X = np.arange(0, s_[-1], .04); Q = np.stack([np.interp(X, s_, P[:, k]) for k in range(3)], 1); Q = glatt(Q, 25); i = np.minimum(cKDTree(Q[:int((S[j].L + .3)/.04)]).query(V)[1], len(Q) - 1)
        for z, de in enumerate((.55, 1.1, 1.7, 2.4, 3.2, 4.2)):
            k = np.minimum(i + int(de/.04), len(Q) - 1); off = Q[k] - Q[i]
            if S[j].art == 'A' and not S[j].i: off = off*0 + np.array([0, -.25*de, 0])
            ergebnis[z] += off*M[:, j:j + 1]
    for z in range(6): Mo[f'weg{z + 1}'] = weich(ergebnis[z], 4)
    km = sum(M[:, j]*(1 if W.art in 'KTL' else st(U[:, j], 0, .9)) for j, W in enumerate(S) if W.art in 'KTLN')[:, None]; km = weich(km, 6); Mo['kopfweg'] = km*np.stack([np.sign(V[:, 0])*.95, 0*V[:, 0] + .22, 0*V[:, 0] - .75], 1)
    for s, nme in ((1, 'pumpl'), (-1, 'pumpr')): tj = [j for j, W in enumerate(S) if W.art == 'T' and np.sign(W.P[0, 0]) == s][0]; W = S[tj]; q = cKDTree(W.P).query(V)[1]; rad = V - W.P[q]; Mo[nme] = rad*(M[:, tj]*np.sin(np.pi*np.clip(U[:, tj]*1.05, 0, 1))*.42)[:, None]
    be = np.zeros(len(V)); [be := np.maximum(be, np.exp(-(np.linalg.norm(V - (o['schaedel'][-1] + q), axis=1)/.17)**2)) for q in ((-.30, .30, .62), (.12, -.38, .66))]; Mo['zuck'] = N*be[:, None]*.13
    be = np.exp(-(np.linalg.norm(V - (o['schaedel'][-1] + [-.05, -.12, .72]), axis=1)/.15)**2); Mo['zuck2'] = N*be[:, None]*.12
    teile = [Teil(V, T, np.clip(C, 0, 1), Wg, {k: v for k, v in Mo.items()}, N, kante=1.)]
    # ---- Zaehne: Links ein Kranz krummer Haken zwischen Lippe und Kopf (Neunauge), Rechts stumpfe Zaehne im Grinsen; Naegel
    Zv, Zt, Zc, o_ = [], [], [], 0; rng = np.random.default_rng(3)
    def kegel(a, b, r, farbe, seitlich=None, m=7, stumpf=.0):
        nonlocal o_; e = b - a; e = e/np.linalg.norm(e); u = np.cross(e, [.3, .9, .2]); u /= np.linalg.norm(u); w = np.cross(e, u); q = seitlich if seitlich is not None else 0*e
        for t, rr in ((0, 1.), (.35, .86), (.7, .52 + stumpf), (1., .06 + stumpf*.9)): 
            for g in np.linspace(0, 2*np.pi, m, endpoint=False): Zv.append(a + (b - a)*t + q*t*t + (u*np.cos(g) + w*np.sin(g))*r*rr); Zc.append(np.clip(hexc(farbe)*(.62 + .42*t), 0, 1))
        for i in range(3):
            for g in range(m): A_, B_ = o_ + i*m + g, o_ + i*m + (g + 1) % m; Zt.extend([(A_, B_, A_ + m), (B_, B_ + m, A_ + m)])
        Zt.extend([(o_ + 3*m, o_ + 3*m + g, o_ + 3*m + g + 1) for g in range(1, m - 1)]); o_ += 4*m
    lp = o['lippe'][1]; mi = lp.mean(0); nl = F.nn(lp)
    for i in range(0, 32, 1): a = lp[i] - (lp[i] - mi)*.10*(i % 2); kegel(a - nl[i]*.02, F.auf([a - nl[i]*.12 - (lp[i] - mi)*.10], .025)[0], .026 + .008*(i % 3 == 0), '#e2cf98')
    za = o_
    lp = o['lippe'][-1]; mi = lp.mean(0); nl = F.nn(lp)
    for i in range(0, 32): a = lp[i] - (lp[i] - mi)*.08*(i % 2); kegel(a - nl[i]*.02, F.auf([a - nl[i]*.12 - (lp[i] - mi)*.10], .025)[0], .028 + .010*(i % 3 == 0), '#cfc39a')
    for s in (1, -1):
     sk = o['schaedel'][s]; mx, mb, my, mz = MUND[s]
     for i, u in enumerate(np.linspace(-.92, .92, 17)): c = sk + np.array([mx + mb*u, my + .20*u*u, mz - .12*abs(u)]); h = .085*np.sqrt(1 - u*u); [kegel(c + [0, g*h*1.15, -.075], c + [rng.normal(0, .006), g*h*.06, -.062], .026, ['#dccb9c', '#cdb884', '#e6d9b2'][i % 3], stumpf=.42) for g in (1, -1)]
    if Zv: teile.append(Teil(np.array(Zv), np.array(Zt), np.array(Zc), np.tile(kopf, (len(Zv), 1)), {'kopfweg': np.stack([np.sign(np.array(Zv)[:, 0])*.95, np.full(len(Zv), .22), np.full(len(Zv), -.75)], 1)}, None, kante=.5))
    return teile
def bau(ziel, f=None):
    import entweder as E, figur as _f; f = f or E.hana_(True); o = getattr(f, 'wes', None) or entwurf(f); T = wesen(f, o); g = E.Figur(f.sp); g.V, g.J = f.V, f.J
    f.weg = set(range(len(f.V))); behalten = {}; f.teile = behalten; f.st = _f.Striche(); f.f['nagel'] = None
    for i, t in enumerate(T):
        if t.N is None: t.N = normalen(t.V, t.T)
        f.dazu(('wesen', 'zahn')[i], t)
    f.fertig(ziel, sichtbar=lambda V: V[:, 1] < -99); return T
