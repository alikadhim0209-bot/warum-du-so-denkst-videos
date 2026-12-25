"""Figuren fuer "Sie schläft doch neben dir". Aufruf: MH_DATA=<ordner> python3 selfie.py [name ...]  ->  web/modelle/sf-<name>.glb
jule: die Freundin (echte Locken aus einzelnen gedrehten Straehnen). wesen: du, sechs Finger an der linken Hand. hand: die echte Freundin unter dem Bett (nur Hand und Aermel).
Der sechste Finger hat eigene Knochen LeftHandSechs1..3 (bewegung.js finger(): f[4], sonst wie der kleine Finger)."""
import sys, os
from alle import *
from monster import ekel
SF = {}
def sf(fn): SF[fn.__name__] = fn; return fn
def glattstufe(x, a, b): x = np.clip((x - a)/(b - a), 0, 1); return x*x*(3 - 2*x)
def armmaske(f, V, bis):      # Aermel bis Anteil 'bis' des Oberarms (0..1), >1 = in den Unterarm
    ok = np.zeros(len(V), bool)
    for s in ('Left', 'Right'):
        a, e, h = f.g(s + 'Arm'), f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = e - a; t = ((V - a) @ d)/(d @ d); nah = region(f, s + 'Arm', s + 'Shoulder', ab=.5)
        if bis > 1: u = h - e; t2 = ((V - e) @ u)/(u @ u); nah = region(f, s + 'Arm', s + 'Shoulder', s + 'ForeArm', ab=.5); ok |= nah & (t2 < bis - 1)
        else: ok |= nah & (t < bis)
    return ok

def rumpf(f, V): return region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'LeftUpLeg', 'RightUpLeg', ab=.3) & (V[:, 1] > f.g('Hips')[1] - .55) | (V[:, 1] > f.g('Hips')[1] - .55) & ~region(f, 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', *[x + y for x in ('Left', 'Right') for y in ('Hand', 'HandThumb1', 'HandThumb2', 'HandThumb3', 'HandIndex1', 'HandIndex2', 'HandIndex3', 'HandMiddle1', 'HandMiddle2', 'HandMiddle3', 'HandRing1', 'HandRing2', 'HandRing3', 'HandPinky1', 'HandPinky2', 'HandPinky3')], ab=.35)

def borte(f, t, farbe, r):
    """Rohr entlang aller offenen Kanten eines Kleidungsstuecks (Saumnaht mit Dicke)"""
    from collections import defaultdict
    E = defaultdict(int); D = {}
    for a, b, c in t.T:
        for p, q in ((a, b), (b, c), (c, a)): k = (min(p, q), max(p, q)); E[k] += 1
    G = defaultdict(list); [(G[a].append(b), G[b].append(a)) for (a, b), n in E.items() if n == 1]; offen = set(G); V = []; T = []; W = []
    while offen:
        s = offen.pop(); L = [s]; 
        while True:
            n = [x for x in G[L[-1]] if x in offen]
            if not n: break
            offen.discard(n[0]); L.append(n[0])
        if len(L) < 8: continue
        P = t.V[L]; w = t.W[L]
        for _ in range(4): P = .5*P + .25*(np.roll(P, 1, 0) + np.roll(P, -1, 0))
        t.V[L] = P; n = len(L); tg = np.roll(P, -1, 0) - np.roll(P, 1, 0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); u = t.N[L]; u = u - tg*(u*tg).sum(1, keepdims=True); u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9); q = np.cross(tg, u); o = len(V); K = 6
        for i in range(n):
            for k in range(K): a = 2*np.pi*k/K; V.append(P[i] + r*(u[i]*np.cos(a) + q[i]*np.sin(a)*1.6)); W.append(w[i])
        for i in range(n):
            for k in range(K): a, b, c, d = o+i*K+k, o+i*K+(k+1) % K, o+((i+1) % n)*K+k, o+((i+1) % n)*K+(k+1) % K; T += [(a, b, c), (b, d, c)]
    if V: f.dazu('kleidung', Teil(np.array(V), np.array(T), np.tile(farbe, (len(V), 1)), np.array(W), kante=.6))

def rohr(P, r, K=6):
    P = np.array(P, float); n = len(P); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); r = np.broadcast_to(r, n); V = []; T = []; u = np.cross(tg[0], [.3, .2, 1.]); u /= np.linalg.norm(u)
    for i in range(n):
        u = u - tg[i]*(u @ tg[i]); u /= np.linalg.norm(u); q = np.cross(tg[i], u)
        for k in range(K): a = 2*np.pi*k/K; V.append(P[i] + r[i]*(u*np.cos(a) + q*np.sin(a)))
    for i in range(n-1):
        for k in range(K): a, b = i*K+k, i*K+(k+1) % K; T += [(a, b, a+K), (b, b+K, a+K)]
    return np.array(V), np.array(T)

def feinhaar(f, farbe, seed=5):
    """weicher Haaransatz: feine, nach hinten gestrichene Straehnen wachsen spitz aus Stirn und Schlaefen und decken die gerade Kante"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); V = []; T = []; C = []; o = 0
    for i in range(150):
        a = (i + rng.uniform(-.4, .4))/149*200 - 100; ad = abs(a); r0 = np.interp(ad, [0, 14, 34, 52, 66, 82, 100], [23, 22, 24, 17, 6, -3, -8]) + rng.uniform(-6, 4)*(1 if ad > 8 else .6); n = 13; L = np.linspace(0, 1, n); hoch = rng.uniform(26, 44)
        A = np.radians(a + np.sign(a)*L*rng.uniform(4, 16)*(ad > 6)); E = np.radians(np.minimum(r0 + hoch*L, 80)); D = .012 + .115*glattstufe(L, .0, .55) + .02*np.sin(L*np.pi) - .10*glattstufe(L, .78, 1.)
        P = [K.p(x, y, d) for x, y, d in zip(A, E, D)]; v, t = rohr(P, S*rng.uniform(.030, .052)*np.sin(np.pi*np.clip(L*.90 + .03, 0, 1))**.9 + .0015, 5); V.append(v); T.append(t + o); C.append(np.tile(col*rng.uniform(.80, 1.22), (len(v), 1))); o += len(v)
    for a, e, l, b in ((47, 17, .42, .05), (-50, 16, .36, -.04), (60, 11, .80, .05), (-58, 12, .66, -.06)):   # einzelne lose Haerchen
        q = K.p(np.radians(a), np.radians(e), .03); r = K.richt(np.radians(a), 0); L = np.linspace(0, 1, 11); v, t = rohr([q + np.array([b*np.sin(u*2.4)*S, -l*u*S + .06*S*np.sin(u*np.pi), 0]) + r*S*(.05 + .10*np.sin(u*np.pi) - .02*u) for u in L], S*.017*(1 - L)**.5 + .002, 5); V.append(v); T.append(t + o); C.append(np.tile(col*1.05, (len(v), 1))); o += len(v)
    f.an('Head', (np.vstack(V), np.vstack(T), np.vstack(C)), name='knoten', kante=.0); return f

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
        tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); N -= tg*(N*tg).sum(1, keepdims=True); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); B = np.cross(tg, N); u = q/L; ph = rng.uniform(0, 6.3) + q/steig*2*np.pi*rng.choice([-1, 1]); R = r*S*glattstufe(u, .03, .35)*(1 - .35*glattstufe(u, .8, 1))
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
    V = np.vstack(V); return f.dazu('locken', Teil(V, np.vstack(T), np.vstack(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.35))

def glatthaar(f, farbe, lang=2.6, scheitel=12, seed=4):
    """glattes, gescheiteltes Haar aus einzelnen duennen Straehnen vom Scheitel ueber die Schlaefen bis auf die Schultern"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); D = np.radians; V = []; T = []; C = []; o = 0; m = 5
    ri = lambda a, e: np.array([np.sin(D(a))*np.cos(D(e)), np.sin(D(e)), np.cos(D(a))*np.cos(D(e))])
    for lage, (N, off) in enumerate(((230, .035), (220, .075), (150, .115))):
        for i in range(N):   # Scheitel laeuft von der Stirn ueber den Kopf bis zum Hinterkopf, jede Straehne nimmt den kuerzesten Weg zur Seite
            u0 = (i//2 + rng.uniform(0, 1))/(N/2); sg = 1 if i % 2 else -1; th = np.interp(u0, [0, 1], [31, 158]); w0 = rng.uniform(.4, 2.6); x = sg*np.sin(D(w0)) + np.sin(D(scheitel))*max(0, 1 - u0*1.5); d0 = np.array([x, np.sin(D(th)), np.cos(D(th))]); d0 /= np.linalg.norm(d0); a1 = sg*(np.interp(u0, [0, .3, .7, 1], [64, 92, 140, 176]) + rng.uniform(-5, 5)); d1 = ri(a1, -4); om = np.arccos(np.clip(d0 @ d1, -1, 1)); n0 = 14; G = []
            for u in np.linspace(0, 1, n0): d = (np.sin((1 - u)*om)*d0 + np.sin(u*om)*d1)/np.sin(om); G.append(K.p(np.arctan2(d[0], d[2]), np.arcsin(np.clip(d[1], -1, 1)), .02 + .075*(1 - glattstufe(u, 0, .35)) + off*np.sin(np.pi*min(.5, .06 + u*.6)) + .05*glattstufe(u, 0, .4)))
            p = np.array(G[-1]); h = np.array([p[0] - K.c[0], 0, p[2] - K.c[2]]); h /= np.linalg.norm(h); L = lang*rng.uniform(.88, 1.06); k = 12; ph = rng.uniform(0, 6)
            for j in range(1, k + 1): u = j/k; G.append(p + np.array([0, -L*S*u, 0]) + h*S*(-.12*np.sin(u*np.pi)*.8 + .10*u*u) + np.array([.02*S*np.sin(u*5 + ph), 0, .02*S*np.cos(u*4 + ph)]))
            G = np.array(G); n = len(G); q = np.linspace(0, 1, n); v, t = rohr(G, S*rng.uniform(.026, .046)*np.minimum(1, .35 + q*6)*np.sqrt(np.clip((1 - q)/.14, .02, 1)), m); c = np.clip(col*rng.uniform(.74, 1.2)*(1 + .22*np.exp(-((q - .30)/.07)**2))[:, None], 0, 1); V.append(v); T.append(t + o); C.append(np.repeat(c, m, 0)); o += len(v)
    V = np.vstack(V); return f.dazu('locken', Teil(V, np.vstack(T), np.vstack(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.35))

def leberfleck(f, hoch=.42, winkel=62, r=.030, seite=1, wange=False):
    """kleiner Leberfleck seitlich am Hals oder auf der Wange, sitzt auf der Haut"""
    n0, n1 = f.g('Neck'), f.g('Head'); p = n0 + (n1 - n0)*hoch; d = np.array([seite*np.sin(np.radians(winkel)), 0, np.cos(np.radians(winkel))]); T = koerper(); I = np.arange(13380) if wange else np.unique(T); X = f.V[I] - p; t = X @ d; q = np.linalg.norm(X - np.outer(t, d), axis=1); ok = t > 0; i = I[ok][np.argmin(q[ok])] if not wange else I[(q < .07) & ok][np.argmax(t[(q < .07) & ok])]; c = f.V[i]; n = f.Nk[i]; a = np.cross(n, [0, 1, 0]); a /= np.linalg.norm(a); b = np.cross(a, n); V = [c + n*.013]; w = np.linspace(0, 2*np.pi, 14, endpoint=False)
    for x in w: V.append(c + n*.010 + r*(np.cos(x)*a + .85*np.sin(x)*b))
    for x in w: V.append(c - n*.02 + r*1.05*(np.cos(x)*a + .85*np.sin(x)*b))
    m = len(w); T = [(0, 1 + j, 1 + (j + 1) % m) for j in range(m)] + [t for j in range(m) for t in ((1 + j, 1 + m + j, 1 + (j + 1) % m), (1 + (j + 1) % m, 1 + m + j, 1 + m + (j + 1) % m))]
    f.dazu('fleck', Teil(np.array(V), [t[::-1] for t in T], hexc('#6e4029'), np.tile(f.W[i], (len(V), 1)), N=np.tile((n*.45 + np.array([0, .1, .9]))/np.linalg.norm(n*.45 + np.array([0, .1, .9])), (len(V), 1)), kante=0)); return f

def ziel(f, V):
    """Lage des sechsten Fingers: Kopie des kleinen, an der Aussenkante der Hand, etwas zum Handgelenk versetzt und abgespreizt, mit eigenem Knoechel"""
    a, b = f.g('LeftHandPinky1'), f.g('LeftHandPinky3', 1); h = f.g('LeftHand'); F = (b - a)/np.linalg.norm(b - a); q = f.g('LeftHandPinky1') - f.g('LeftHandRing1'); q -= F*(q @ F); br = np.linalg.norm(q); q /= br; w = np.radians(-9); R = lambda X: X + (np.outer(X @ F, F*(np.cos(w) - 1) + q*np.sin(w)) + np.outer(X @ q, q*(np.cos(w) - 1) - F*np.sin(w)))
    t = glattstufe((V - a) @ F, -.20, .05)[:, None]; return a + R((V - a)*.93) + q*br*(.18 + .50*t) - F*.05 - F*.0
def sechster(f):
    P = [f.kn.index(f'mixamorig:LeftHandPinky{i}') for i in (1, 2, 3)]; S6 = [f.kn.index(f'LeftHandSechs{i}') for i in (1, 2, 3)]
    for i in (1, 2, 3): f.J[f'LeftHandSechs{i}'] = [ziel(f, np.array([f.g(f'LeftHandPinky{i}', k)]))[0] for k in (0, 1)]
    w = f.W[:, P].sum(1); a0, b0 = f.g('LeftHandPinky1'), f.g('LeftHandPinky3', 1); F0 = (b0 - a0)/np.linalg.norm(b0 - a0); q0 = a0 - f.g('LeftHandRing1'); q0 = q0 - F0*(q0 @ F0); br0 = np.linalg.norm(q0); q0 = q0/br0; X0 = f.V - a0; S0, Q0 = X0 @ F0, X0 @ q0; M0 = X0 @ np.cross(F0, q0)
    T = koerper(); ballen = ((S0 > -.68) & (S0 < .06) & (Q0 > -.16) & (Q0 < .5) & (abs(M0) < .62))[T].all(1); T = T[((w[T] > .02).all(1) & (w[T].max(1) > .10)) | ballen]; u, inv = np.unique(T, return_inverse=True); rg = f.W[u][:, [f.kn.index(f'mixamorig:LeftHandRing{i}') for i in (1, 2, 3)]].sum(1); g = (glattstufe(w[u], .02, .62)*(1 - glattstufe(rg, .03, .22)))[:, None]; D3 = inv.reshape(-1, 3); q, c = np.unique(np.sort(np.vstack([D3[:, [0, 1]], D3[:, [1, 2]], D3[:, [2, 0]]]), 1), axis=0, return_counts=True); rand = np.zeros(len(u)); rand[np.unique(q[c == 1])] = 1; nah = rand.copy(); nah[D3[rand[D3].max(1) > 0].ravel()] = 1; g = g*(1 - rand)[:, None]*(1 - .35*(nah - rand))[:, None]; kk = glattstufe(S0[u], -.24, .03)[:, None]; gb = (glattstufe(S0[u], -.62, -.08)*glattstufe(Q0[u], -.12, .12))[:, None]*(1 - rand)[:, None]; g = np.maximum(gb, g); V0 = f.V[u]; V = V0 + g*((1 - kk)*q0*br0*.55 + kk*(ziel(f, V0) - V0))   # Handkante laeuft vom Gelenk an weich in den Finger aus
    a, b = f.g('LeftHandPinky1'), f.g('LeftHandPinky2'); W = f.W[u].copy(); W[:, S6] = W[:, P]; W[:, P] = 0
    k = f.J['LeftHandSechs1'][0]; n = f.Nk[u]; V = V + n*(.028*np.exp(-((V - k)**2).sum(1)/.012)*g[:, 0] - .014*(1 - glattstufe(g[:, 0], .0, .16)))[:, None]   # eigener Knoechel, Rand der Kopie liegt unter der Haut
    t = Teil(V, inv.reshape(-1, 3), f.hautfarbe[u], W); f.dazu('sechster', t)
    NF = nagelflaechen(); Tn, I, q = NF[8]; H = f.hautfarbe[I].mean(0); c = np.clip(H*[1.08, .94, .96] + [.09, .06, .075], 0, 1); e = np.clip(H*.35 + .65*np.array([.97, .95, .91]), 0, 1); Wn = f.W[I].copy(); Wn[:, S6] = Wn[:, P]; Wn[:, P] = 0; Vn = ziel(f, f.V[I]); d = f.dazu('naegel', nagelplatte(Vn, f.Nk[I], Wn, q, c, e)); return f

def pyjama(f, farbe, saum, knopf=None, bis=1.93):
    f.huelle(lambda V: (armmaske(f, V, bis) | rumpf(f, V)) & (V[:, 1] < f.g('Neck')[1] + .05), lambda P: .15 + .16*glattstufe(-P[:, 1], -f.g('Hips')[1] - .5, -f.g('Hips')[1] + .4), farbe, glatt=6, falten=.055); borte(f, f.teile['kleidung'][-1], hexc(saum), .055)
    if knopf:   # Manschette mit Knopf
        for s in ('Left', 'Right'):
            e, h = f.g(s + 'ForeArm'), f.g(s + 'Hand'); u = h - e; L = np.linalg.norm(u); u /= L; t = f.teile['kleidung'][-2]; q = (t.V - e) @ u/L; o = np.array([0, 1, 0.]) - u*u[1]; o /= np.linalg.norm(o); v = np.cross(u, o); hin = o*.92 + v*(.40 if v[2] > 0 else -.40); hin /= np.linalg.norm(hin)
            i = np.where((abs(q - .82) < .05) & (np.sign(t.V[:, 0]) == np.sign(e[0])))[0]; r = np.max((t.V[i] - e - np.outer((t.V[i] - e) @ u, u)) @ hin); p = e + u*L*.80 + hin*(r + .012); x = np.cross(u, hin); V = []; T = []; w = np.linspace(0, 2*np.pi, 18, endpoint=False)
            for rr, hh in ((.0, .030), (.035, .030), (.062, .038), (.075, .022), (.075, -.02)): V += [p + hin*hh + rr*(np.cos(z)*u + np.sin(z)*x) for z in w]
            for k in range(4):
                for j in range(18): A, B, C_, D_ = k*18 + j, k*18 + (j+1) % 18, (k+1)*18 + j, (k+1)*18 + (j+1) % 18; T += [(A, C_, B), (B, C_, D_)]
            f.an(s + 'ForeArm', (np.array(V), np.array(T), hexc(knopf)), name='knopf', kante=.7)
    return f

@sf
def jule():        # Ende 20, klein und kraeftig, dichte dunkle Locken bis zum Kinn, Leberfleck seitlich am Hals, dunkelgruenes Schlafshirt mit hellem Saum
    f = Figur(dict(name='Jule', makro=dict(gender=0, age=.47, muscle=.5, weight=.56, height=.40), farben=dict(haut='#d9a688', lippe='#b0545a', wange='#d98672', ringstark=0, nagel='#e3b6a4')))
    f.striche_gesicht(jung=1, wimpern=4, form='gerade', brauen=.065, braue='#2a1812', nase='breit', traenen_duenn=1).augen(rp=.14, ri=.44, iris='#5a3a20').mund(zahn='#f6f1e6')
    f.haar(dict(pony=44, seite=2, hinten=-34, farbe='#2c1a13', wild=.4, dicke=.10, stirn=38)); locken(f, '#3d241a'); leberfleck(f, seite=-1, r=.034, hoch=1.22, winkel=30, wange=True)
    f.kleid('toigo_wool_pants', ['#6d7180']); f.weg |= set(np.where(region(f, 'Hips', 'LeftUpLeg', 'RightUpLeg', ab=.7))[0].tolist()); f.huelle(lambda V: (armmaske(f, V, .60) | rumpf(f, V)) & (V[:, 1] < f.g('Neck')[1] - .02), lambda P: .17 + .16*glattstufe(-P[:, 1], -f.g('Hips')[1] - .5, -f.g('Hips')[1] + .4), '#1f5a44', glatt=6, falten=.05); borte(f, f.teile['kleidung'][-1], hexc('#d8e2cf'), .038); return f
SECHS = {'LeftHandSechs1': 'mixamorig:LeftHand', 'LeftHandSechs2': 'LeftHandSechs1', 'LeftHandSechs3': 'LeftHandSechs2'}
def elfenbein(f):
    """Fingernagelzaehne einheitlich elfenbein, Rosa nur am Nagelbett. Keine aufgesetzte Falte auf der Wange, die Beule selbst bleibt. Fingerkuppen dahinter dunkel"""
    f.teile.pop('ekelstoff', None); n = 9*15; z = 0
    for t in f.teile['mund']:
        C = np.array(t.C, float)
        if len(C) > 2*n and len(C) < 2*n + 90:   # nagel(): Rueckseite und Vorderseite je 9 x 15 Punkte, dann das Nagelbett
            z += 1; tief = .62 if z <= 12 else 1   # erst die hintere, dann die vordere Lage
            for j in range(15):
                for i in range(9):
                    x = i/4 - 1; y = j/14; c = hexc('#fff0c8')*(1 - .10*max(0, .35 - y)/.35); c = hexc('#c9706c') if y < .06 + .05*x*x else hexc('#fffbea') if y < .27 - .12*x*x else c
                    if abs(x) > .93: c = c*.80
                    C[n + j*9 + i] = c*tief; C[j*9 + i] = c*.45
            t.C = np.clip(C, 0, 1)
        elif len(C) == 14*9 + 30: t.C = C*.5
    k = [i for i, t in enumerate(f.teile['mund']) if len(t.C) == 14*9 + 30][:6]   # die vorderste Reihe Fingerkuppen lag vor den Zaehnen und las sich als rosa Zaehne
    f.teile['mund'] = [t for i, t in enumerate(f.teile['mund']) if i not in k]
def freundin(rot, sechs, monster=False):
    f = Figur(dict(name='Du' if sechs else 'Die Freundin', knochen=SECHS if sechs else {}, makro=dict(gender=0, age=.47, muscle=.4, weight=.34, height=.60), farben=dict(haut='#ecc7ae', lippe='#c26a6c', wange='#e79d8c', ringstark=0, **(dict(nagel='#b80f20') if rot else dict(nagel='#edbfae', nagelrand='#f7ebe0')))))
    f.striche_gesicht(jung=1, wimpern=4, form='gerade', brauen=.05, braue='#a37a44').augen(rp=.14, ri=.44, iris='#5f86a0').mund(zahn='#f6f1e6')
    if monster: ekel(f, 'naegel', 7); elfenbein(f)
    f.haar(dict(pony=36, seite=2, hinten=-34, farbe='#b8924f', wild=.1, dicke=.05, stirn=34)); glatthaar(f, '#d8b26a')
    f.kleid('toigo_wool_pants', ['#c9952c']); pyjama(f, '#d39a22', '#b07c14', '#f2e6c8'); return sechster(f) if sechs else f
@sf
def wesen(): return freundin(True, True, True)
@sf
def hand(): return freundin(False, False)

def baum(n): p = AUS + 'sf-' + n + '.glb'; SF[n]().fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(SF))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1800:])
