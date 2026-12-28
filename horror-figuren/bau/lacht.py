"""Figuren fuer "Wenn sie lacht, lach nicht mit" (Buch buecher/kurz-d-lacht.md): Du, Lene, Herr Petri, die Saengerin mit dem zweiten Mund, fuenf Nachbarn.
Aufruf: MH_DATA=<ordner> python3 bau/lacht.py [du lene petri saengerin n1 n2 n3 n4 n5]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lacht_teile import *
import koepfe, monster
from monster import _rohr, _basis
from alle import wickler, sommersprossen
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/lacht-')
K_ = koepfe.k; KN = 'lacht.'; D = np.radians

# ================================================================== Haare aus vielen feinen Straehnen
def riD(a, e): a, e = D(a), D(e); return np.array([np.sin(a)*np.cos(e), np.sin(e), np.cos(a)*np.cos(e)])
def ansatzG(a, stirn=36):
    d = abs((a + 180) % 360 - 180); return float(np.interp(d, [0, 35, 58, 78, 100, 125, 180], [stirn, stirn - 3, 14, 4, -8, -30, -40]))
def straehnen(f, farbe, L, seed=1, dunkel=.55, name='haare', kante=.35, spitze=.7):
    """L = [(d0, d1, t1, ab0, ab1, breite, wirr)]: jede Straehne laeuft auf dem Kopf von Richtung d0 nach d1 (bis Anteil t1) und hebt sich von ab0 auf ab1."""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); V = []; T = []; C = []; o = 0; m = 11; c0 = hexc(farbe)
    for d0, d1, t1, a0, a1, b, w in L:
        d0 = d0/np.linalg.norm(d0); d1 = d1/np.linalg.norm(d1); om = np.arccos(np.clip(d0 @ d1, -.9995, .9995)); quer = np.cross(d0, d1); quer /= np.linalg.norm(quer) + 1e-9; ph, am = rng.uniform(0, 6.28), rng.normal(0, w); P = []; N = []
        for i in range(m):
            t = i/(m - 1); s = t*t1; d = (np.sin((1 - s)*om)*d0 + np.sin(s*om)*d1)/np.sin(om) + quer*am*np.sin(ph + t*3.1)*t; d /= np.linalg.norm(d); a = np.arctan2(d[0], d[2]); e = np.arcsin(np.clip(d[1], -1, 1)); P.append(K.p(a, e, a0 + (a1 - a0)*t**1.6 + .012*np.sin(np.pi*t))); N.append(d)
        P = np.array(P); N = np.array(N); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True) + 1e-9; q = np.cross(tg, N); q /= np.linalg.norm(q, axis=1, keepdims=True) + 1e-9
        t = np.linspace(0, 1, m); br = b*S*np.minimum(1, .35 + t*4)*np.where(t < spitze, 1, np.sqrt(np.clip((1.02 - t)/(1.02 - spitze), 0, 1))); g = rng.uniform(.80, 1.20); grund = np.interp(t, [0, .25, 1], [dunkel, .95, 1.06])*g
        for sg, h, fa in ((-1, -.3, .80), (0, .75, 1.08), (1, -.3, .80)): V.append(P + q*(br*sg)[:, None] + N*(b*S*h)); C.append(np.outer(grund*fa, c0))
        for j in (0, 1):
            for x in range(m - 1): A, B = o + j*m + x, o + (j + 1)*m + x; T += [(A, B, A + 1), (A + 1, B, B + 1)]
        o += 3*m
    V = np.vstack(V); return f.dazu(name, Teil(V, np.array(T), np.clip(np.vstack(C), 0, 1), np.tile(f.nur('Head'), (len(V), 1)), art='stoff', kante=kante))
def kappe(f, farbe, stirn=38, dicke=.05): return f.haar(dict(reihen=0, stirn=stirn, dicke=dicke, farbe=farbe, kante=.3), 1)
def kurz(f, farbe, n=1500, seed=3, stirn=36, lang=(.42, .62), hoch=.17, kamm=(30, 8)):
    """Kurze lebendige Haare: vom Wirbel nach vorn und zur Seite gekaemmt, Pony steht leicht auf."""
    kappe(f, farbe, stirn + 3, .055); rng = np.random.default_rng(seed); L = []; wirbel = riD(195, 62)
    for i in range(n):
        y = 1 - (i + .5)/n*1.62; a = np.degrees(i*2.399963) % 360; e = np.degrees(np.arcsin(np.clip(y, -1, 1))); an = ansatzG(a, stirn)
        if e < an - 1: continue
        d0 = riD(a, e); vor = d0 - wirbel*(d0 @ wirbel); ad = abs((a + 180) % 360 - 180); oben = np.clip((e - 25)/35, 0, 1); fl = vor/(np.linalg.norm(vor) + 1e-6)*(1 - .3*oben) + np.array([.55*oben, -.55*(1 - oben), .45*oben]) + rng.normal(0, .16, 3); d1 = d0 + fl*rng.uniform(*lang)*(.55 + .55*oben); rand = np.clip((e - an)/16, 0, 1)
        L.append((d0, d1, 1., .015, (.04 + hoch*oben*rng.uniform(.5, 1.2) + (.10 if ad < 40 and e < 52 else 0)*rng.uniform(.6, 1.3))*(.35 + .65*rand), rng.uniform(.012, .020), .05))
    straehnen(f, farbe, L, seed + 1)
def zu_punkt(f, farbe, ziel, n=1300, seed=3, stirn=36, wo=lambda a, e: True, t1=.97, ab=(.03, .10), start=None, kap=True):
    """Haar straff zu einem Punkt gekaemmt (Dutt, Zopfansatz). ziel(a, e) -> Richtung"""
    if kap: kappe(f, farbe, stirn + 1, .05)
    rng = np.random.default_rng(seed); L = []
    for i in range(n):
        a, e = start(rng, i) if start else (rng.uniform(-180, 180), 0)
        if not start: e = ansatzG(a, stirn) + rng.uniform(-1.5, 2.5) + (rng.uniform(0, 22) if i % 3 == 0 else 0)
        L.append((riD(a, e), ziel(a, e) + rng.normal(0, .035, 3), t1*rng.uniform(.93, 1.02), .006, rng.uniform(*ab), rng.uniform(.018, .032), .03))
    straehnen(f, farbe, L, seed + 1, spitze=.85)

def flechte(f, P, r, farbe, gew, wdh=9, name='zopf', band=None):
    """Echter dreistraehniger Zopf entlang der Punkte P (dm). r = Halbmesser, gew(y) = Gewicht am Kopf (Rest Brust)."""
    n = 150; Q = kurve3(P, n); tg = np.gradient(Q, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); vo = np.array([0, 0, 1.]); u = np.linspace(0, 1, n); rng = np.random.default_rng(7); c0 = hexc(farbe); rr = r*np.interp(u, [0, .06, .8, 1], [.75, 1, .82, .62]); W0, W1 = f.nur('Head'), f.nur('Spine2')
    q = np.cross(tg, vo); q /= np.linalg.norm(q, axis=1, keepdims=True); w = np.cross(q, tg)
    if (w[:, 2]).mean() < 0: w = -w
    for k in range(3):
        ph = 2*np.pi*(u*wdh + k/3); M = Q + q*(rr*.62*np.sin(ph))[:, None] + w*(rr*.34*np.sin(2*ph))[:, None]; tm = np.gradient(M, axis=0); tm /= np.linalg.norm(tm, axis=1, keepdims=True); A = np.cross(tm, w); A /= np.linalg.norm(A, axis=1, keepdims=True); B = np.cross(A, tm); m = 20; V = []; C = []; T = []
        for j in range(m): z = 2*np.pi*j/m; ril = 1 + .07*np.cos(5*z + 9*u*wdh*.2); V.append(M + A*(rr*.52*np.cos(z)*ril)[:, None] + B*(rr*.40*np.sin(z)*ril)[:, None]); C.append(np.outer((.86 + .22*np.cos(5*z + 9*u*wdh*.2))*(1 + .10*np.sin(ph)), c0))
        for j in range(m):
            for x in range(n - 1): a, b = j*n + x, ((j + 1) % m)*n + x; T += [(a, b, a + 1), (a + 1, b, b + 1)]
        V = np.vstack(V); g = np.clip(gew(V[:, 1]), 0, 1)[:, None]; f.dazu(name, Teil(V, np.array(T), np.clip(np.vstack(C), 0, 1), W0*g + W1*(1 - g), kante=.35))
    e = Q[-1]; t = tg[-1]; g = np.clip(gew(np.array([e[1]])), 0, 1)
    if band: V, T, C = _rohr(np.array([e - t*.10, e - t*.03, e + t*.04, e + t*.10]), r*np.array([.60, .74, .74, .60]), hexc(band), 14); f.dazu('band', Teil(V, T, C, np.tile(W0*g + W1*(1 - g), (len(V), 1)), kante=.5))
    for i in range(46): d = t + rng.normal(0, .16, 3); d /= np.linalg.norm(d); s = np.linspace(0, 1, 6)[:, None]; l = rng.uniform(.30, .48); V, T, C = _rohr(e + rng.normal(0, r*.28, 3) + d*s*l + np.array([0, 0, .03])*s**2, np.array([.022, .024, .022, .018, .012, .004]), c0*rng.uniform(.75, 1.2), 4); f.dazu(name, Teil(V, T, C, np.tile(W0*g + W1*(1 - g), (len(V), 1)), kante=.2))

# ================================================================== Kleidung
def saumring(f, t, farbe, r=.055):
    E = np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1); Eu, n = np.unique(E, axis=0, return_counts=True); nb = {}
    for a, b in Eu[n == 1]: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
    offen = set(nb)
    while offen:
        s = offen.pop(); K = [s]
        while True:
            q = [x for x in nb[K[-1]] if x in offen]
            if not q: break
            offen.discard(q[0]); K.append(q[0])
        if len(K) < 12: continue
        P = np.vstack([t.V[K], t.V[K][:1]])
        for _ in range(3): P[1:-1] = .5*P[1:-1] + .25*(P[:-2] + P[2:])
        V, T, C = _rohr(kurve3(P, 90), r, hexc(farbe), 7); g_ = 1/(((V[:, None] - t.V[K][None])**2).sum(2) + .004)**2; W = (g_/g_.sum(1, keepdims=True)) @ t.W[K]; f.dazu('saum', Teil(V, T, C, W, kante=.35))
def raender(t):
    """Offene Raender als geordnete Ringe (Punktnummern)."""
    E = np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1); Eu, n = np.unique(E, axis=0, return_counts=True); nb = {}
    for a, b in Eu[n == 1]: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
    offen = set(nb); R = []
    while offen:
        K = [offen.pop()]
        while True:
            q = [x for x in nb[K[-1]] if x in offen]
            if not q: break
            offen.discard(q[0]); K.append(q[0])
        if len(K) >= 12: R.append(np.array(K))
    return R, Eu
def saum_glatt(f, t, gew=34):
    """Zackige Stoffraender auf eine weiche Kurve ziehen (Stoff daneben zieht mit) und Gewichte weich ueber den Stoff verteilen: beim Heben der Arme reisst nichts."""
    R, E = raender(t); V = t.V.copy(); fest = np.zeros(len(V), bool); U = np.zeros_like(V)
    for K in R:
        P = V[K]; c = P.mean(0); _, _, A = np.linalg.svd(P - c, full_matrices=False); q = (P - c) @ A.T; w = np.arctan2(q[:, 1], q[:, 0]); r = np.hypot(q[:, 0], q[:, 1])
        B = lambda n: np.stack([np.ones_like(w)] + [h(k*w) for k in range(1, n + 1) for h in (np.sin, np.cos)], 1)
        r2 = B(4) @ np.linalg.lstsq(B(4), r, rcond=None)[0]; h2 = B(3) @ np.linalg.lstsq(B(3), q[:, 2], rcond=None)[0]
        U[K] = c + np.stack([np.cos(w)*r2, np.sin(w)*r2, h2], 1) @ A - P; fest[K] = True
    deg = np.zeros(len(V)); np.add.at(deg, E.ravel(), 1); deg = np.maximum(deg, 1)
    def mittel(X): S = np.zeros_like(X); np.add.at(S, E[:, 0], X[E[:, 1]]); np.add.at(S, E[:, 1], X[E[:, 0]]); return S/deg[:, None]
    U0 = U.copy()
    for _ in range(40): U = np.where(fest[:, None], U0, .97*mittel(U))
    t.V = V + U; W0 = t.W.copy()
    for K in R:   # Gewichte rund um jeden Saum nur weich veraendern (Mittel + zwei Wellen): sonst zerknittert der Rand beim Heben der Arme
        P = t.V[K]; c = P.mean(0); _, _, A = np.linalg.svd(P - c, full_matrices=False); q = (P - c) @ A.T; w = np.arctan2(q[:, 1], q[:, 0])
        F = np.stack([np.ones_like(w)] + [h(k*w) for k in (1, 2) for h in (np.sin, np.cos)], 1); X = np.clip(F @ np.linalg.lstsq(F, W0[K], rcond=None)[0], 0, None); W0[K] = X/X.sum(1, keepdims=True)
    W = W0.copy()
    for _ in range(gew): W = .5*W + .5*mittel(W); W[fest] = W0[fest]
    t.W = W/W.sum(1, keepdims=True)
    for _ in range(3): X = .5*t.V + .5*mittel(t.V); t.V = np.where(fest[:, None], t.V, X)
    t.N = normalen(t.V, t.T)
def oberteil(f, farbe, rand, arm=.62, ab=.15, tief=.62, unten=-.95, mu=None, falten=.045, unterarm=None):
    """Oberteil aus der eigenen Haut. arm = wie weit am Oberarm (0..1), unterarm = Anteil am Unterarm (langer Aermel), arm < 0 = aermellos."""
    hy = f.g('Hips')[1]; ny = f.g('Neck')[1]; rumpf = region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Arm', 'Hips', 'UpLeg', *(('ForeArm',) if unterarm else ()), ab=.62) & ~region(f, 'Hand', *(() if unterarm else ('ForeArm',)), ab=.45)
    def maske(V):
        o = rumpf & (V[:, 1] > hy + unten) & (V[:, 1] < ny + .10)
        for s in ('Left', 'Right'):
            li = np.sign(V[:, 0]) == (1 if s == 'Left' else -1)
            if unterarm: a, b = f.g(s + 'ForeArm'), f.g(s + 'Hand'); u = (V - a) @ (b - a)/((b - a) @ (b - a)); o &= ~((u > unterarm) & region(f, s + 'ForeArm', s + 'Hand', ab=.4) & li)
            else: a, b = f.g(s + 'Arm'), f.g(s + 'ForeArm'); u = (V - a) @ (b - a)/((b - a) @ (b - a)); o &= ~((u > arm) & region(f, 'Arm', 'ForeArm', *(('Shoulder',) if arm < 0 else ()), ab=.5) & li)
        h = np.linalg.norm((V - f.g('Neck'))*[1, .85 if arm > 0 else .62, 1], axis=1); return o & (h > tief)
    f.huelle(maske, ab, farbe, falten=falten*.6, glatt=9, mu=mu); t = f.teile['kleidung'][-1]; t.kante = .55; glatt_brust(f, t); t.V = t.V + t.N*[1, 0, 1]*(.22*np.clip((hy - .15 - t.V[:, 1])/.35, 0, 1)*(np.abs(t.V[:, 0]) < 2.2))[:, None]; f.weg -= set(np.where(np.linalg.norm((f.V - f.g('Neck'))*[1, .85 if arm > 0 else .62, 1], axis=1) < tief + .27)[0].tolist()); saum_glatt(f, t)
    if arm > 0 and not unterarm:   # kurzer Aermel faellt locker um den Arm: zum Saum hin weiter, dann schaut beim Heben keine Haut durch
        for sg, q in ((1, 'Left'), (-1, 'Right')):
            A, B = f.g(q + 'Arm'), f.g(q + 'ForeArm'); d = B - A; u = (t.V - A) @ d/(d @ d); rad = t.V - A - u[:, None]*d; l = np.linalg.norm(rad, axis=1, keepdims=True); g = np.clip((u - .12)/(arm - .12), 0, 1)*(np.sign(t.V[:, 0]) == sg)*(l[:, 0] < 1.3); t.V = t.V + rad/np.maximum(l, 1e-6)*(.17*g*g*(3 - 2*g))[:, None]
        t.N = normalen(t.V, t.T)
    # Haut unter und dicht am Stoff bewegt sich genau wie der Stoff: nichts sticht am Kragen durch
    from scipy.spatial import cKDTree
    d, i = cKDTree(t.V).query(f.V, k=4); w = 1/(d + .02)**2; w /= w.sum(1, keepdims=True); k = np.clip((.42 - d[:, 0])/.20, 0, 1); k = (k*k*(3 - 2*k)*(f.W0[:, f.names.index('mixamorig:Head')] < .3)*(~region(f, 'Hand', 'ForeArm', ab=.3)))[:, None]; f.W = f.W*(1 - k) + k*(t.W[i]*w[..., None]).sum(1)
    saumring(f, t, rand); return t
def glatt_brust(f, t, sig=.30):
    """Stoff faellt glatt ueber die Brust, nichts zeichnet sich ab: Vorderseite als weich gefilterte Hoehenflaeche."""
    from scipy.interpolate import griddata, RegularGridInterpolator as RI
    from scipy.ndimage import gaussian_filter
    y0, y1 = f.g('Spine')[1] + .1, f.g('Neck')[1] - .62; V = t.V.copy(); zm = f.g('Spine2')[2]; xs = np.arange(-2.2, 2.21, .06); ys = np.arange(y0 - .8, y1 + .8, .06); X, Y = np.meshgrid(xs, ys); q = (V[:, 2] > zm) & (abs(V[:, 0]) < 2.1); Z = griddata(V[q][:, :2], V[q][:, 2], (X, Y), 'linear'); m = ~np.isnan(Z); Z0 = np.where(m, Z, 0); w = gaussian_filter(m*1., sig/.06); Z = gaussian_filter(Z0, sig/.06)/np.maximum(w, 1e-3); F = RI((ys, xs), Z, bounds_error=False, fill_value=None)
    g = SK((V[:, 1] - y0)/.35)*SK((y1 - V[:, 1])/.25)*SK((V[:, 2] - zm - .25)/.4)*SK((1.45 - abs(V[:, 0]))/.35); z = F(np.stack([V[:, 1], V[:, 0]], 1)) + .05; V[:, 2] += (z - V[:, 2])*g; t.V = V; t.N = normalen(V, t.T)
def hose_eng(f, ab=-.62, luft=.075):
    from scipy.spatial import cKDTree
    hy = f.g('Hips')[1]; t = f.teile['kleidung'][0]; V = t.V; k = np.clip((V[:, 1] - (hy + ab))/.14, 0, 1); d, i = cKDTree(f.V).query(V, k=6); W = 1/(d + .01); W /= W.sum(1, keepdims=True); H = (f.V[i]*W[..., None]).sum(1); r = H - np.array([0, 0, f.g('Hips')[2]]); r[:, 1] = 0; r /= np.linalg.norm(r, axis=1, keepdims=True) + 1e-6
    ab_ = ((V - H)*r).sum(1); z = np.maximum(np.where(ab_ > luft, luft, ab_), luft); t.V = V + r*((z - ab_)*k)[:, None]; t.T = t.T[~(V[t.T][:, :, 1] > hy - .60).all(1)]
def hose(f, farbe, mu=None): f.kleid('toigo_wool_pants', [farbe], mu={0: mu} if mu else None)
def knopfleiste(f, farbe, n=5, dx=.0):
    t = [q for q in f.teile['kleidung'] if q.V[:, 1].max() > f.g('Neck')[1] - .8][0]; y0 = f.g('Hips')[1] - .45; y1 = f.g('Neck')[1] - .62
    for i in range(n):
        y = y0 + (y1 - y0)*i/(n - 1); q = t.V[(abs(t.V[:, 1] - y) < .22) & (abs(t.V[:, 0] - dx) < .28)]
        if not len(q): continue
        z = q[:, 2].max() + .015; c = np.array([dx, y, z]); V, T, C = _rohr(np.array([c - [0, 0, .03], c, c + [0, 0, .025]]), np.array([.075, .08, .06]), hexc(farbe), 14); j = np.argmin(((t.V - c)**2).sum(1)); f.dazu('knopf', Teil(V, T, C, np.tile(t.W[j], (len(V), 1)), kante=.5))
def nachthemd(f, farbe, rand, bis, weite=.10, mu=None):
    oberteil(f, farbe, rand, unterarm=.55, ab=.17, tief=.60, unten=-.2, mu=mu); rock(f, bis, weite, farbe, falten=1, mu=mu); f.teile['kleidung'][-1].V += (f.teile['kleidung'][-1].N*[1, 0, 1])*.12

# ================================================================== Der zweite Mund am Hals
def halsflaeche(f):
    """Radius der Halshaut um die Halsachse: R(Winkel Grad, Hoehe dm) -> Punkt, Normale. Strahl gegen das echte Netz."""
    T = koerper(); V = f.V; ny = f.g('Neck')[1]; c = V[T].mean(1); T = T[(c[:, 1] > ny - .9) & (c[:, 1] < ny + 1.9) & (abs(c[:, 0]) < 1.3)]; A, e1, e2 = V[T[:, 0]], V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]; a0, a1 = f.J['mixamorig:Neck']
    def R(aw, y):
        t = (y - a0[1])/(a1[1] - a0[1]); o = np.array([0, y, a0[2] + (a1[2] - a0[2])*np.clip(t, -.3, 1.1)]); d = np.array([np.sin(D(aw)), 0, np.cos(D(aw))]); p = np.cross(d, e2); det = (e1*p).sum(1); det = np.where(abs(det) < 1e-12, 1e-12, det); tv = o - A; u = (tv*p).sum(1)/det; q = np.cross(tv, e1); v = (q @ d)/det; s = (e2*q).sum(1)/det; ok = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (s > .05) & (s < 1.6)
        return (s[ok].min() if ok.any() else np.nan), o, d
    return R
def halsmund(f, yv=.50, breit=50, auf=.40, lippe='#8d6f72', haut=None, zahn='#e9e2cf', seed=4, hoch=.93, oben=.42):
    """Quer ueber den Hals, breit wie eine Hand. Lippenspalte = feine Linie; Verschiebungen: maul (0..1 offen), hzunge (Zunge drueckt), hzitter.
    Halshaut dahinter kommt in ein eigenes Teil 'halsdeckel' (sichtbar, solange der Mund noch nicht da ist)."""
    from scipy.ndimage import gaussian_filter
    from scipy.spatial import cKDTree
    R = halsflaeche(f); ny = f.g('Neck')[1]; hk = f.J['mixamorig:Neck'][1][1]; y0 = ny + (hk - ny)*yv; NA = 85; HO = .98; rand = 30; AW = np.linspace(-breit - rand, breit + rand, NA); u = np.clip(AW/breit, -1.2, 1.2); mitte = y0 + .17*np.abs(np.clip(u, -1, 1))**2.2   # Winkel zeigen nach oben: ein Laecheln
    YG = np.linspace(y0 - 1.12, y0 + 1.12, 67); G = np.array([[R(a, y)[0] for a in AW] for y in YG]); m = np.nanmedian(G)
    for i in range(NA): s = G[:, i]; g = ~np.isnan(s); G[:, i] = np.interp(YG, YG[g], s[g]) if g.any() else m
    G = gaussian_filter(G, (1.2, 1.2), mode='nearest'); from scipy.interpolate import RegularGridInterpolator as RI; GI = RI((YG, AW), G, bounds_error=False, fill_value=None)
    def P(aw, y, t=0.):
        r = float(GI((np.clip(y, YG[0], YG[-1]), np.clip(aw, AW[0], AW[-1])))) - t; _, o, d = R(aw, y); return o + d*r
    huelle_ = lambda x: np.clip(1 - np.abs(x)**2.2, 0, 1)**1.05; oe = auf*huelle_(u); baum = cKDTree(f.V); ha = f.hautfarbe if haut is None else None; ein = np.clip((1.10 - np.abs(u))/.12, 0, 1)
    def farbe_an(p): d, i = baum.query(p, k=5); w = 1/(d + .02); w /= w.sum(1, keepdims=True); return (f.hautfarbe[i]*w[..., None]).sum(1)
    def gew(p): d, i = baum.query(p, k=5); w = 1/(d + .02); w /= w.sum(1, keepdims=True); return (f.W[i]*w[..., None]).sum(1)
    def norm(p): d, i = baum.query(p, k=6); w = 1/(d + .02); w /= w.sum(1, keepdims=True); n = (f.Ng[i]*w[..., None]).sum(1); return n/np.linalg.norm(n, axis=1, keepdims=True)
    lc, dk = hexc(lippe), hexc('#1c080b'); fl = hexc('#4a1a1f')
    # Reihen: (Abstand von der Spalte in dm, Tiefe, Anteil der Oeffnung, Farbe: 0 Haut 1 Lippe 2 Fleisch 3 dunkel)
    RE = [(HO, .0, 0, 0), (.86, 0, 0, 0), (.74, -.001, .02, 0), (.62, -.002, .05, 0), (.51, -.006, .14, 0), (.40, -.012, .27, .04), (.30, -.020, .45, .10), (.215, -.030, .64, .20), (.15, -.040, .82, .38), (.105, -.048, .93, .62), (.066, -.052, 1., .9), (.034, -.044, 1.02, 1), (.012, -.022, 1.02, 1.15), (0, .015, 1., 1.7), (.01, .07, 1.0, 2.1), (.05, .16, 1.0, 2.6), (.12, .28, 1.0, 3), (.14, .40, .95, 3), (.06, .50, .55, 3), (0, .52, 0, 3)]
    alleV = []
    for sg, tl in ((1, oben), (-1, 1 - oben)):   # oben, unten (Unterkiefer geht weiter auf)
        V = []; M = []; C = []; Mz = []; N0 = []; k = len(RE)
        for j, (ab, ti, an, fa) in enumerate(RE):
            for i, aw in enumerate(AW):
                e = ein[i]; y = mitte[i] + sg*ab; tt = ti if j >= 14 else ti*e; q_ = min(1, max(0, (abs(aw) - breit - rand + 7)/7)); q_ = max(q_, 1 if j == 0 else 0); p = P(aw, y, tt if j >= 14 else tt - .009*(1 - e) - .002 + .050*q_); q = P(aw, y + sg*oe[i]*tl*2*an, tt*(1.25 if ti < 0 else 1)); d = q - p; V.append(p); M.append(d); Mz.append(0*p)
                c = farbe_an(p[None])[0]
                for z, f2 in ((1, lc), (2, fl), (3, dk)): c = c + (f2 - c)*np.clip(fa - z + 1, 0, 1)*(1 if j >= 14 else e)
                C.append(c)
        V = np.array(V); M = np.array(M); T = []
        for j in range(k - 1):
            for i in range(NA - 1): a, b = j*NA + i, (j + 1)*NA + i; q = [(a, a + 1, b), (a + 1, b + 1, b)]; T += q if sg < 0 else [t[::-1] for t in q]
        T = np.array(T); N = normalen(V, T); aussen = norm(V); w = np.clip(1 - np.array([r[3] for r in RE]).repeat(NA)*np.tile(ein, k)*1.2, 0, 1); w[14*NA:] = 0; w = w[:, None]; r0 = V - np.array([0, 0, f.g('Neck')[2]]); 
        if (N[:NA*5]*aussen[:NA*5]).sum() < 0: T = T[:, ::-1]; N = -N
        N = N*(1 - w) + aussen*w; N /= np.linalg.norm(N, axis=1, keepdims=True); GW = gew(V); reihe = T.min(1)//NA; CC = np.clip(np.array(C), 0, 1)
        for nm, w_ in (('halsmund', reihe < 9), ('halsnass', reihe >= 9)): uq, iv = np.unique(T[w_], return_inverse=True); f.dazu(nm, Teil(V[uq], iv.reshape(-1, 3), CC[uq], GW[uq], {'maul': M[uq]}, N[uq], kante=.22))
        alleV.append(V)
    # Zaehne: klein, dicht, ungleich, zwei Reihen hintereinander, jeder steckt im Zahnfleisch; der ganze Kranz geht mit der Lippe auf
    rng = np.random.default_rng(seed); ZB = breit*.93
    def lage(aw, sg, tl, ti, vor=.0): mi = np.interp(aw, AW, mitte); of = np.interp(aw, AW, oe); a_ = P(aw, mi + sg*(.080 + vor), ti); o_ = P(aw, mi + sg*(of*tl*2*.97 + .030 + vor), ti); return a_, o_ - a_
    for sg, tl in ((1, oben), (-1, 1 - oben)):
        for rh, (n, l0, ti0) in enumerate(((36, .118, .115), (31, .100, .200))):
            br = rng.uniform(.62, 1.35, n); ka = np.r_[0, np.cumsum(br)]; ka = ka/ka[-1]*2 - 1
            for i in range(n):
                x = (ka[i] + ka[i + 1])/2; aw = x*ZB; ti = ti0 + rng.normal(0, .010) + .02*(sg < 0); wu, hub = lage(aw, sg, tl, ti); _, o, d = R(aw, wu[1]); qv = np.array([d[2], 0, -d[0]]); r_ = np.hypot(*(wu - o)[[0, 2]]); b = (ka[i + 1] - ka[i])*ZB*np.pi/180*r_*.5*rng.uniform(.90, 1.10); l = l0*(1 - .45*abs(x)**3)*rng.uniform(.70, 1.22)*(1.18 if rng.random() < .12 else 1); nei = rng.normal(0, .16); kipp = rng.normal(0, .10); sp = rng.uniform(.30, .72); hell = rng.uniform(.80, 1.02)*(1 if rh == 0 else .62); gelb = rng.uniform(0, .55); za = hexc(zahn)*(1 - gelb) + hexc('#cdb27c')*gelb
                V = []; C = []; T = []; U = [(-.35, .80), (0, .92), (.35, 1.), (.68, .90), (.90, .5 + .5*sp), (1.02, sp*.7)]; m = 9
                for uu, kk in U:
                    for j in range(m): z = 2*np.pi*j/m; V.append(wu + np.array([0, -sg, 0])*l*uu + qv*(b*kk*np.cos(z) + nei*l*uu) + d*(min(b, .034)*.9*kk*np.sin(z) + kipp*l*uu)); f_ = SK((uu + .05)/.45); C.append((hexc('#6b3034')*(1 - f_) + za*f_)*hell)
                for a in range(len(U) - 1):
                    for j in range(m): A, B = a*m + j, a*m + (j + 1) % m; T += [(A, B, A + m), (B, B + m, A + m)]
                V.append(np.mean(V[-m:], 0) + np.array([0, -sg, 0])*l*.03); C.append(C[-1]); T += [((len(U) - 1)*m + j, (len(U) - 1)*m + (j + 1) % m, len(V) - 1) for j in range(m)]; V = np.array(V); T = np.array(T); N = normalen(V, T)
                if (N[2*m:3*m]*(V[2*m:3*m] - V[2*m:3*m].mean(0))).sum() < 0: T = T[:, ::-1]; N = -N
                f.dazu('halszahn', Teil(V, T, np.clip(np.array(C), 0, 1), gew(np.tile(P(aw, np.interp(aw, AW, mitte)), (len(V), 1))), {'maul': np.tile(hub, (len(V), 1))}, N, kante=.10))
        # Zahnfleisch: nasser, bucklig gewellter Wulst ueber beiden Reihen
        na_ = 90; V = []; M = []; C = []; T = []; mm = 9
        for i in range(na_):
            aw = (i/(na_ - 1)*2 - 1)*ZB*1.03; c_, hub = lage(aw, sg, tl, .165, .012); _, o, d = R(aw, c_[1]); bu = 1 + .16*np.sin(i*1.9) + .10*np.sin(i*3.1 + 1)
            for j in range(mm): z = 2*np.pi*j/mm; V.append(c_ + np.array([0, 1, 0])*.042*bu*np.cos(z) + d*.075*np.sin(z)); M.append(hub); C.append(hexc('#8d3f45')*(.85 + .2*np.sin(z)))
        for i in range(na_ - 1):
            for j in range(mm): a, b = i*mm + j, i*mm + (j + 1) % mm; T += [(a, b, a + mm), (b, b + mm, a + mm)]
        V = np.array(V); T = np.array(T); N = normalen(V, T); cc = V.reshape(na_, mm, 3).mean(1).repeat(mm, 0)
        if (N*(V - cc)).sum() < 0: T = T[:, ::-1]; N = -N
        f.dazu('halsnass', Teil(V, T, np.clip(np.array(C), 0, 1), gew(V), {'maul': np.array(M)}, N, kante=.10))
    # Speichelfaeden: haften oben und unten an den Zaehnen, werden beim Aufgehen lang und in der Mitte duenn
    for x, x2 in ((-.60, -.44), (-.27, -.33), (.18, .07), (.55, .66)):
        a0, h0 = lage(x*ZB, 1, oben, .085, -.045); a1, h1 = lage(x2*ZB, -1, 1 - oben, .095, -.045); k = 15; m = 6; V = []; M = []; T = []; r0 = rng.uniform(.006, .010)
        for i in range(k):
            t = i/(k - 1); c_ = a0 + (a1 - a0)*t; h_ = h0 + (h1 - h0)*t + np.array([.055*np.sin(np.pi*t)*(1 if x > 0 else -1), 0, .015*np.sin(np.pi*t)]); r = r0*(.38 + .62*abs(2*t - 1)**1.8 + (.55*np.exp(-((t - .42)/.06)**2) if x2 > 0 else 0))
            for j in range(m): z = 2*np.pi*j/m; V.append(c_ + np.array([np.cos(z), 0, np.sin(z)])*r); M.append(h_)
        for i in range(k - 1):
            for j in range(m): a, b = i*m + j, i*m + (j + 1) % m; T += [(a, b, a + m), (b, b + m, a + m)]
        V = np.array(V); T = np.array(T); N = V - V.reshape(k, m, 3).mean(1).repeat(m, 0); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; f.dazu('halsnass', Teil(V, T, np.tile(hexc('#cfd2cc'), (len(V), 1)), gew(V), {'maul': np.array(M)}, N, kante=.0))
    # dunkle Rueckwand mitten im Hals: man sieht nie die Innenseite der Haut
    V = []; T = []; ks, zs = 9, 11
    for j in range(zs):
        y = y0 - .62 + 1.24*j/(zs - 1); rl = R(88, y)[0]; rl = .6 if np.isnan(rl) else min(rl, .9); o = R(0, y)[1]
        for i in range(ks): V.append(o + np.array([rl*.82*(i/(ks - 1)*2 - 1), 0, -.04]))
    for j in range(zs - 1):
        for i in range(ks - 1): a, b = j*ks + i, (j + 1)*ks + i; T += [(a, a + 1, b), (a + 1, b + 1, b)]
    V = np.array(V); f.dazu('halsnass', Teil(V, np.array(T), np.tile(hexc('#1d080c'), (len(V), 1)), gew(np.tile(P(0, y0), (len(V), 1))), {'maul': V*0}, np.tile([0, 0, 1.], (len(V), 1)), kante=.0))
    # Zunge: liegt tief, drueckt von hinten gegen die Zahnreihen
    V = []; C = []; T = []; m, k = 22, 12; c = P(0, y0 - .02, .42)
    for i in range(k + 1):
        for j in range(m): t = np.pi*i/k; z = 2*np.pi*j/m; V.append(c + np.array([.40*np.cos(t), .10*np.sin(t)*np.sin(z), .17*np.sin(t)*np.cos(z) - .20*np.cos(t)**2])); C.append(hexc('#6e3d42')*(.75 + .35*max(0, np.sin(t)*np.cos(z))))
    for i in range(k):
        for j in range(m): a, b = i*m + j, i*m + (j + 1) % m; T += [(a, b, a + m), (b, b + m, a + m)]
    V = np.array(V); T = np.array(T); N = normalen(V, T)
    if (N*(V - c)).sum() < 0: T = T[:, ::-1]; N = -N
    f.dazu('halszunge', Teil(V, T, np.clip(np.array(C), 0, 1), gew(np.tile(P(0, y0), (len(V), 1))), {'maul': np.tile([0, -.10*auf/.4, 0], (len(V), 1)), 'hzunge': np.tile([0, .03, .13], (len(V), 1))}, N, kante=.2))
    # Halshaut unter dem Mund herausnehmen und als Deckel ablegen
    Tk = koerper(); ce = f.V[Tk]; aw = np.degrees(np.arctan2(ce[..., 0], ce[..., 2] - f.g('Neck')[2])); mi = np.interp(aw, AW, mitte); dy = ce[..., 1] - mi; vo_ = (ce[..., 2] > f.g('Neck')[2] - .05).all(1) & (np.abs(aw) < breit + rand - 6).all(1) & (np.abs(dy) < .93).all(1) & (dy < hoch).all(1); kern = (np.abs(aw).min(1) < breit + 9) & (np.abs(dy).min(1) < .50); drin = vo_ & (kern | (np.abs(dy) < .66).all(1)) & (f.W0[Tk][:, :, f.names.index('mixamorig:Neck')].max(1) > .02); f.falsch = drin; print('Halsdreiecke herausgenommen', drin.sum(), 'y0', y0, 'Hals', ny, hk)
    uq, inv = np.unique(Tk[drin], return_inverse=True); f.dazu('halsdeckel', Teil(f.V[uq], inv.reshape(-1, 3), f.hautfarbe[uq], f.W[uq], N=f.Nk[uq], kante=1.)); f.halsmitte = y0

def haut_rosig(f, k=1.):
    """Regel 92: Wangen, Nase, Ohren, Kinn, Knoechel und Fingerkuppen kaum merklich roetlicher, alles mit weichem Uebergang."""
    V = base()[0]; n = f.names; kopf = f.W0[:, n.index('mixamorig:Head')]; ax = np.abs(V[:, 0]); g = np.zeros(len(V)); G = lambda x, y, dx, dy: np.exp(-((ax - x)/dx)**2 - ((V[:, 1] - y)/dy)**2)
    vorn = SK((V[:, 2] - .25)/.5)*kopf; zm = V[kopf > .9][:, 2].max(); g = np.maximum(g, .75*G(.43, 6.86, .24, .17)*vorn); g = np.maximum(g, .60*np.exp(-(ax/.16)**2 - ((V[:, 1] - 6.95)/.13)**2)*SK((V[:, 2] - zm + .42)/.35)*kopf); g = np.maximum(g, .30*G(0, 6.36, .22, .12)*vorn)
    xo = np.percentile(ax[kopf > .9], 99.6); g = np.maximum(g, .85*SK((ax - xo + .17)/.14)*kopf*(V[:, 2] < .35))
    for s in ('Left', 'Right'):
        for fi in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for i in (1, 2, 3): q = 'mixamorig:' + s + 'Hand' + fi + str(i); w = f.W0[:, n.index(q)]; a, b = f.J[q]; l = np.linalg.norm(b - a); u = np.clip((f.V - a) @ (b - a)/l/l, 0, 1); g = np.maximum(g, w*(.40*np.exp(-(u/.30)**2) + (.70*SK((u - .30)/.7) if i == 3 else 0)))
        a, b = f.J['mixamorig:' + s + 'ForeArm']; g = np.maximum(g, .30*np.exp(-(np.linalg.norm(f.V - a, axis=1)/.45)**2))
    f.hautfarbe[:] = f.hautfarbe*(1 - np.outer(g*k, [.0, .125, .12]))

# ================================================================== Du, 29
DH = '#e8bfa4'
koepfe.KOEPFE[KN + 'du'] = K_(dict(kopf=[('oval', .8)], kiefer=[('kantig', .55)], augen=[('gross', .55), ('mandel', .2)], nase=[('gerade', .35)], mund=[('voll', .35), ('breit', .25)], ohr=('abstehend', .30), wange=[('hoch', .6)], koerper=('v', .25)),
    dict(jung=1, form='gerade', brauen=.050, braue='#6e4a2a', lidform='normal', nase='punkte', lid=.024, unter=0, wimpern=0, ecken=0, kinn=0), dict(haut=DH, lippe='#c98474', wange='#e2a58e', ringstark=.34, ring='#8a5a68'), augen=dict(rp=.15, ri=.42, iris='#4f7a62', weiss='#f4efe6'))
def du():
    f = Figur(dict(id=KN + 'du', name='Du', kopf=1.10, makro=dict(gender=1, age=.49, muscle=.58, weight=.40, height=.56)))
    haut_leben(f, 61, '#e39c84', '#d8ad94', 26, .13); V = base()[0]; C = f.hautfarbe; rng = np.random.default_rng(6); kopf = f.W0[:, f.names.index('mixamorig:Head')]
    frei = 1 - np.exp(-((V[:, 0]/.27)**4 + ((V[:, 1] - 6.605)/.080)**4)); kante = 6.60 + .60*np.clip(np.abs(V[:, 0]) - .28, 0, 1); ba = SK((kante - V[:, 1])/.10)*SK((V[:, 2] - .05)/.4)*kopf*frei; ob = np.exp(-(((np.abs(V[:, 0]) - .14)/.14)**4 + ((V[:, 1] - 6.775)/.045)**4))*(V[:, 2] > 1)*kopf*frei; b = np.clip(ba + ob*.8, 0, 1)*.34; C[:] = C*(1 - b[:, None]) + hexc('#b8875e')*b[:, None]
    for i in range(1100):   # rotblonde Stoppeln, sehr kurz
        x = rng.uniform(-.68, .68); y = rng.uniform(6.31, 6.92); ax = abs(x)
        if (ax/.29)**4 + ((y - 6.605)/.090)**4 < 1 or ax > np.interp(y, [6.10, 6.3, 6.5, 6.9], [.34, .46, .60, .68]): continue
        if ax < .30 and y > 6.66:
            if not 6.735 < y < 6.82: continue
        elif y > 6.57 + .60*max(0, ax - .28): continue
        f.st.strich([(x, y + .008), (x*1.015, y - .012)], .0075, ['#a06c40', '#8a5a36', '#b98a5a'][i % 3], 3, 'mitte', heben=.006)
    f.striche_gesicht().augen().mund(zahn='#f5f1e6'); kurz(f, '#94643a', 2700, 3, 31, lang=(.34, .5), hoch=.13)
    hose(f, '#5a6472', ['karo', '#7f8a99', 2.2]); hose_eng(f); oberteil(f, '#6d7440', '#5b6135', arm=.55)
    halsmund(f, -.14, 40, .30, lippe='#b07a6e', hoch=.22, oben=.12)
    haut_rosig(f); f.fertig(AUS + 'du.glb')

# ================================================================== Lene, 33
koepfe.KOEPFE[KN + 'lene'] = K_(dict(kopf=[('rund', .55)], kiefer=[('weich', .5)], augen=[('gross', .9)], nase=[('stups', .5)], mund=[('voll', .5), ('herz', .3)], ohr=('klein', .5), wange=[('pausbacken', .45), ('hoch', .3)], koerper='normal'),
    dict(jung=1, form='gerade', brauen=.046, braue='#4d2e1c', lidform='mandel', nase='punkte', lid=.024, unter=0, wimpern=5, ecken=0, kinn=0), dict(haut='#f0c9ae', lippe='#cc7470', wange='#efb09c', ringstark=.04), augen=dict(rp=.15, ri=.44, iris='#5b3a1e', weiss='#f6f1ea'))
def lene():
    f = Figur(dict(id=KN + 'lene', name='Lene', kopf=1.07, makro=dict(gender=0, age=.50, muscle=.48, weight=.50, height=.48))); haut_leben(f, 21, '#efb5a2', '#e6bda4', 22, .11)
    for s in (1, -1): f.st.strich([(s*.445, 6.735), (s*.462, 6.700), (s*.455, 6.660)], .016, '#c98a78', 10, 'mitte', False, .010, {'laecheln_*': .9, 'grinsen': .6})   # Gruebchen beim Lachen
    f.striche_gesicht().augen().mund(zahn='#f8f4ea'); H = '#6b4123'
    ziel = lambda a, e: riD(118 if a > 0 else -118, -20)
    def start(rng, i):
        s = 1 if i % 2 else -1
        if i % 5 < 3: e = rng.uniform(27, 90); return (s*(2 + rng.uniform(0, 5)) if e < 89 else s*90, e) if rng.random() < .55 else (s*(180 - rng.uniform(2, 6)), rng.uniform(-30, 88))
        a = rng.uniform(4, 100); return s*a, ansatzG(a, 28) + rng.uniform(-1, 3)
    zu_punkt(f, H, ziel, 1900, 5, 28, start=start); S = f.kf.skal
    hose(f, '#8d7ab0', ['punkte', '#e8dcf2', 2.6]); hose_eng(f); t = oberteil(f, '#a893c9', '#e8dcf2', unterarm=.80, ab=.17, mu=['punkte', '#efe6f7', 2.6]); knopfleiste(f, '#f6efe0', 5)
    ny = f.g('Neck')[1]; AL = np.vstack([f.V[np.unique(koerper())], t.V])
    def vorn(x, y): q = AL[(abs(AL[:, 0] - x) < .20) & (abs(AL[:, 1] - y) < .18)]; return q[:, 2].max()
    for s in (1, -1):
        p0 = f.kf.p(D(s*116), D(-19), .06); P = [p0, p0 + [s*.06, -.42, .10], [s*.80, ny + .30, vorn(s*.80, ny - .05) - .10 + .16], [s*.84, ny - .32, vorn(s*.84, ny - .32) + .20], [s*.78, ny - .95, vorn(s*.78, ny - .95) + .19], [s*.72, ny - 1.75, vorn(s*.72, ny - 1.75) + .19]]
        flechte(f, P, .205, H, lambda y: SK((y - ny + .05)/.95), 8, band='#d8574f')
    # Schlafmaske auf der Stirn: weicher Stoff mit Band
    V = []; T = []; C = []; na, ne = 41, 9
    for i in range(na):
        a = -58 + 116*i/(na - 1); h = 9.5*(1 - .35*(abs(a)/58)**3) - 2.2*np.exp(-(a/9)**2)
        for j in range(ne): v_ = j/(ne - 1)*2 - 1; V.append(f.kf.p(D(a), D(43 + v_*h*.8 - 1.2*np.exp(-(a/9)**2)*(v_ < 0)*-1), .12 + .075*(1 - v_**4)*(1 - (abs(a)/58)**6))); C.append(hexc('#2f6f8f') if abs(v_) < .82 and abs(a) < 55 else hexc('#1e4a62'))
    for i in range(na - 1):
        for j in range(ne - 1): a, b = i*ne + j, (i + 1)*ne + j; T += [(a, b, a + 1), (a + 1, b, b + 1)]
    f.dazu('maske', Teil(np.array(V), np.array(T), np.array(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.6)); P = [f.kf.p(D(a), D(np.interp(abs(a - 180), [0, 122], [24, 43])), .16) for a in np.linspace(56, 304, 40)]; V, T, C = _rohr(P, .045, hexc('#1e4a62'), 8); f.dazu('maske', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), kante=.4))
    haut_rosig(f); f.fertig(AUS + 'lene.glb')

# ================================================================== Herr Petri, 78
koepfe.KOEPFE[KN + 'petri'] = K_(dict(kopf=[('lang', .5), ('hager', .5)], kiefer=[('kurz', .4)], augen=[('haengend', .5), ('mittel', .6)], nase=[('knolle', .5), ('lang', .4)], mund=[('breit', .7), ('duenn', .5)], ohr=[('gross', 1.2), ('abstehend', 1.0)], wange='hohl', koerper=[('rundruecken', .6)]),
    dict(form='angst', brauen=.075, braue='#d6d2ca', lidform='haengend', nase='punkte', falten=1, stirn=2, ringe=1, ecken=0, kinn=0), dict(haut='#e2b79c', lippe='#a8655c', wange='#dfa088', ringstark=.14), augen=dict(rp=.14, ri=.40, iris='#5d84a0', weiss='#f0e8da'), mund=dict(zahn='#f7f3e6', gross=1.32))
def petri():
    f = Figur(dict(id=KN + 'petri', name='Herr Petri', kopf=1.08, makro=dict(gender=1, age=.93, muscle=.26, weight=.32, height=.44))); haut_leben(f, 33, '#d58e78', '#c9a088', 34, .16); rng = np.random.default_rng(3); V0 = base()[0]
    for _ in range(26): x, y = rng.uniform(-.6, .6), rng.uniform(7.75, 8.35); fleck(f, x, y, rng.uniform(.012, .03), '#c08a6a')
    f.striche_gesicht().augen().mund(); L = []; K = f.haar(dict(glatze=True, reihen=0, dicke=.0, farbe='#e2b79c'), 2); f.teile.pop('haare', None); r2 = np.random.default_rng(8)
    for i in range(760):   # duenner weisser Kranz, oben fast nichts
        a = r2.uniform(62, 298); ad = abs(a - 180); e = r2.uniform(-34 if ad < 60 else -4, np.interp(ad, [0, 118], [30, 22])); 
        if e < ansatzG(a): continue
        d0 = riD(a, e); L.append((d0, d0 + np.array([0, -.5, 0]) + r2.normal(0, .12, 3), 1., .0, r2.uniform(.03, .12), r2.uniform(.014, .024), .08))
    for i in range(34): a = r2.uniform(-60, 60); L.append((riD(a, r2.uniform(50, 80)), riD(a + 70, 62), .9, .0, .05, .010, .10))
    straehnen(f, '#e9e6df', L, 5, dunkel=.85); f.f['nagel'] = '#d8b49c'
    hose(f, '#6b5a48'); hose_eng(f); t = oberteil(f, '#ece8dc', '#d9d4c4', arm=.45, ab=.13); AL = t.V; ny = f.g('Neck')[1]; hy = f.g('Hips')[1]
    for s in (1, -1):   # Hosentraeger vorn, auf dem Unterhemd
        P = []; ys = np.linspace(hy - .50, ny - .22, 26)
        for y in ys: x = s*np.interp(y, [hy - .5, ny - .22], [.62, .80]); q = AL[(abs(AL[:, 0] - x) < .20) & (abs(AL[:, 1] - y) < .20)]; P.append([x, y, (q[:, 2].max() if len(q) else AL[np.argmin(abs(AL[:, 0] - x) + 1.5*abs(AL[:, 1] - y) + 9*(AL[:, 2] < 0)), 2]) + .035])
        P = np.array(P); P[:, 2] = np.convolve(np.pad(P[:, 2], 2, 'edge'), np.ones(5)/5, 'valid'); V = np.vstack([P + [-.10, 0, -.01], P + [0, 0, .012], P + [.10, 0, -.01]]); n = len(P); T = [t3 for j in (0, 1) for x in range(n - 1) for t3 in ((j*n + x, (j + 1)*n + x, j*n + x + 1), (j*n + x + 1, (j + 1)*n + x, (j + 1)*n + x + 1))]; f.dazu('traeger', Teil(V, np.array(T), hexc('#8c2f2a'), gewichte_nah(f, V) @ np.eye(f.W.shape[1]), kante=.6))
    haut_rosig(f); f.fertig(AUS + 'petri.glb')

# ================================================================== Die Saengerin
SH = '#dccfca'
koepfe.KOEPFE[KN + 'saengerin'] = K_(dict(kopf=[('oval', 1.)], kiefer=[('spitz', .35), ('weich', .3)], augen=[('gross', .9), ('mandel', .7)], nase=[('schmal', .45), ('kurz', .15)], mund=[('voll', .6), ('herz', .45)], ohr=('klein', .7), wange=[('hoch', .8)], koerper=['schwanenhals', ('schmal', .5)]),
    dict(jung=1, form='gerade', brauen=.036, braue='#5a555c', lidform='mandel', nase='punkte', lid=.028, unter=0, wimpern=6, ecken=0, kinn=0), dict(haut=SH, lippe='#b0545c', wange='#dfc0ba', ringstark=.16, ring='#8a7684'), augen=dict(rp=.11, ri=.42, iris='#8fa6b4', weiss='#f1eef0'))
def saengerin():
    f = Figur(dict(id=KN + 'saengerin', name='Die Saengerin', kopf=1.04, makro=dict(gender=0, age=.50, muscle=.42, weight=.32, height=.66), strecken=dict(Neck=1.22))); haut_leben(f, 5, '#e2c4bd', '#cfc6ca', 16, .12)
    # feiner Riss an der Schlaefe wie in altem Porzellan
    for P in ([(.60, 7.86), (.55, 7.74), (.585, 7.66), (.53, 7.55), (.565, 7.46), (.545, 7.40)], [(.55, 7.74), (.48, 7.70), (.45, 7.63)], [(.53, 7.55), (.60, 7.50), (.615, 7.43)], [(.585, 7.66), (.64, 7.63)]): f.st.strich(P, .0085, '#5b4e56', 22, 'ende', heben=.007)
    f.striche_gesicht().augen().mund(zahn='#f4f0e8'); G = '#b3b0b4'; ziel_ = lambda a, e: riD((160 if abs(a) < 12 or abs(a) > 90 else 128)*np.sign(a), -2 if abs(a) < 12 or abs(a) > 90 else 8)
    def start_(rng, i):
        s = 1 if i % 2 else -1
        if i % 5 < 3: e = rng.uniform(31, 90); return (s*(1.5 + rng.uniform(0, 4)), e) if rng.random() < .62 else (s*(180 - rng.uniform(2, 8)), rng.uniform(4, 88))
        a = rng.uniform(4, 118); return s*a, ansatzG(a, 33) + rng.uniform(-2, 4)
    zu_punkt(f, G, ziel_, 3000, 5, 32, start=start_, ab=(.07, .24), t1=1.0); K = f.kf; S = K.skal; rng = np.random.default_rng(2)
    # Dutt: gewickelte Straehnen um eine Achse
    c = K.p(np.pi, D(0), .30); ax = riD(180, 0); a, b = _basis(ax)
    RD = .46*S; TH = np.linspace(.02, np.pi - .02, 18); V = []; T = []; m = 26
    for th in TH:
        for j in range(m): w = 2*np.pi*j/m; V.append(c + (a*np.cos(w) + b*np.sin(w))*RD*.94*np.sin(th) + ax*RD*.74*np.cos(th))
    for i in range(len(TH) - 1):
        for j in range(m): A, B = i*m + j, i*m + (j + 1) % m; T += [(A, A + m, B), (B, A + m, B + m)]
    f.an('Head', (np.array(V), np.array(T), np.tile(hexc('#7d7f88'), (len(V), 1))), name='haare', kante=.4)
    for i in range(300):
        th0 = rng.uniform(.10, 2.5); w0 = rng.uniform(0, 6.28); u = np.linspace(0, 1, 14); w = w0 + u*rng.uniform(1.6, 3.0); th = th0 + rng.uniform(-.35, .45)*u; rr = RD*(1 + .03*np.sin(np.pi*u)); P = c + np.outer(np.cos(w)*rr*np.sin(th), a) + np.outer(np.sin(w)*rr*np.sin(th), b) + np.outer(rr*.80*np.cos(th), ax); V, T, C = _rohr(P, .030*S*np.sin(np.clip(u*np.pi, .15, 2.99))**.5, hexc(G)*rng.uniform(.78, 1.14), 5); f.an('Head', (V, T, np.clip(C, 0, 1)), name='haare', kante=.3)
    L = []   # ein paar feine lose Haare an Stirn und Nacken
    for i in range(64): s = 1 if i % 2 else -1; aa = s*rng.uniform(44, 74); L.append((riD(aa, ansatzG(aa, 33) + 2), riD(aa + s*rng.uniform(0, 12), -26 + rng.uniform(-22, 26)), 1., .02, rng.uniform(.05, .16), rng.uniform(.006, .010), .13))
    for i in range(110): aa = rng.uniform(-60, 60); L.append((riD(aa, ansatzG(aa, 33) + rng.uniform(-1, 3)), riD(aa + np.sign(aa)*rng.uniform(24, 44), ansatzG(aa, 33) + rng.uniform(-6, 6)), 1., .004, rng.uniform(.03, .08), .006, .10))
    straehnen(f, G, L, 9, spitze=.5)
    halsmund(f, .38, 48, .52, lippe='#94757a')
    # Mantel bis zum Boden, lange Aermel
    MA = '#666c77'; b0 = f.V[:, 1].min(); f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'Neck', ab=.6) & (V[:, 1] < f.g('Neck')[1] + .06), .16, MA, falten=.035, glatt=5); rock(f, .03, .42, MA, falten=1.1); t = f.teile['kleidung'][-1]; glatt_brust(f, f.teile['kleidung'][-2]); saum_glatt(f, f.teile['kleidung'][-2], 14); saumring(f, f.teile['kleidung'][-2], '#565b66', .040); yo, yu = t.V[:, 1].max(), t.V[:, 1].min(); t.V[:, 1] = b0 + .02 + (t.V[:, 1] - yu)*(yo - b0 - .02)/(yo - yu); t.N = normalen(t.V, t.T); f.weg |= set(np.where(region(f, 'Leg', 'Foot', 'ToeBase', 'UpLeg', ab=.3))[0].tolist()); f.f['fuss'] = 0; t.V += (t.N*[1, 0, 1])*.10
    q = f.teile['kleidung']; AL = np.vstack([q[-1].V, q[-2].V]); ny = f.g('Neck')[1]; ys = np.linspace(b0 + .25, ny - .55, 46); z = []
    for y in ys: k = AL[(abs(AL[:, 1] - y) < .26) & (abs(AL[:, 0]) < .34)]; z.append(k[:, 2].max() if len(k) else np.nan)
    z = np.array(z); g = ~np.isnan(z); z = np.interp(ys, ys[g], z[g]); z = np.convolve(np.pad(z, 3, 'edge'), np.ones(7)/7, 'valid'); u_ = np.clip((ys - f.g('Hips')[1])/2, 0, 1)
    # Guertel: jede Hoehe eigener Halbmesser, liegt auf dem Mantel und biegt sich mit ihm
    yn = q[-1].V[:, 1].max() - .10; cz = f.g('Hips')[2]; na_ = 96; HB = [-.155, -.145, -.05, .05, .145, .155]; AU = [-.010, .022, .030, .030, .022, -.010]; RR = []; AW_ = np.vstack([q[-1].W, q[-2].W]); AL = np.vstack([q[-1].V, q[-2].V]); arm_ = AW_[:, [i for i, n in enumerate(f.names) if 'Arm' in n or 'Hand' in n]].sum(1) > .15; AW_ = AW_[~arm_]; AL = AL[~arm_]
    for h_ in HB:
        k = AL[abs(AL[:, 1] - yn - h_) < .16]; wi = np.arctan2(k[:, 0], k[:, 2] - cz); ra = np.hypot(k[:, 0], k[:, 2] - cz); r = []
        for i in range(na_): nah = abs((wi - 2*np.pi*i/na_ + np.pi) % (2*np.pi) - np.pi) < .13; r.append(ra[nah].max() if nah.any() else np.nan)
        r = np.array(r); g = ~np.isnan(r); r = np.interp(np.arange(na_), np.where(g)[0], r[g], period=na_); RR.append(np.convolve(np.pad(r, 3, 'wrap'), np.ones(7)/7, 'valid'))
    from scipy.spatial import cKDTree
    Vg = np.array([[np.sin(2*np.pi*i/na_)*(RR[j][i] + AU[j]), yn + HB[j], cz + np.cos(2*np.pi*i/na_)*(RR[j][i] + AU[j])] for j in range(len(HB)) for i in range(na_)]); T = [t3 for j in range(len(HB) - 1) for i in range(na_) for t3 in ((j*na_ + i, j*na_ + (i + 1) % na_, (j + 1)*na_ + i), (j*na_ + (i + 1) % na_, (j + 1)*na_ + (i + 1) % na_, (j + 1)*na_ + i))]; _, ii = cKDTree(AL).query(Vg, k=6); f.dazu('guertel', Teil(Vg, np.array(T), hexc('#4b515b'), AW_[ii].mean(1), kante=.6))
    for i in range(7):
        y = np.interp(i, [0, 6], [ny - .95, f.g('Hips')[1] - 1.6]); c_ = np.array([.0, y, np.interp(y, ys, z) + .04]);
        if abs(y - yn) < .30: continue
        V, T, C = _rohr(np.array([c_, c_ + [0, 0, .04], c_ + [0, 0, .07]]), np.array([.085, .09, .06]), hexc('#2e3138'), 16); uu = np.clip((y - f.g('Hips')[1])/2, 0, 1); f.dazu('knopf', Teil(V, T, C, np.tile(f.nur('Hips')*(1 - uu) + f.nur('Spine1')*uu, (len(V), 1)), kante=.5))
    # hoher Kragen: geschlossen bis unters Kinn, Verschiebung kragen_auf klappt ihn nach aussen und unten
    hk = f.J['mixamorig:Neck'][1][1]; na, nh = 61, 13; R = halsflaeche(f); c0 = f.g('Neck'); V = []; M = []; T = []; C = []; W = []; hoehe = f.halsmitte + .50 - (ny - .42)
    for i in range(na):
        w = -178 + 356*i/(na - 1); aw = 180 + w if w < 0 else w - 180; aw = w     # Schlitz vorn: Winkel laeuft von -178 (hinten) ... wir legen die Naht nach vorn
        a_ = i/(na - 1)*360 - 180 + 180; a_ = i/(na - 1)*366 - 1; ri = np.array([np.sin(D(a_)), 0, np.cos(D(a_))]); vo = (1 + np.cos(D(a_)))/2; sg = 1 if a_ < 180 else -1; a_ = min(max(a_, .5), 365); fr = np.clip(1 - min(a_, abs(360 - a_))/130, 0, 1)
        for j in range(nh):
            h = j/(nh - 1); y = ny - .42 - .22*vo + h*(hoehe + .10*(1 - vo) + .22*vo); rr = [R(np.degrees(np.arctan2(np.sin(D(a_)), np.cos(D(a_)))), yy)[0] for yy in (max(y, ny + .05),)]; r = rr[0] if not np.isnan(rr[0]) else .62; r = min(r, .95) + .13 + .42*(1 - h)**2.5 + .035*(i > na - 4); o = np.array([0, y, c0[2] + (f.J['mixamorig:Neck'][1][2] - c0[2])*np.clip((y - ny)/(hk - ny), -.2, 1.1)]); p = o + ri*r; V.append(p); C.append(hexc(MA)*(.93 + .08*h) if j < nh - 1 else hexc('#7f8590'))
            a2 = a_ + sg*(46*fr*(h**.7)); r2 = r + .62*h*fr + .10*fr; y2 = y - (h**1.3)*.98*fr; q_ = np.array([np.sin(D(a2))*r2, y2, o[2] + np.cos(D(a2))*r2 + .10*h*fr]); M.append(q_ - p); W.append(f.nur('Spine2')*(1 - .35*h) + f.nur('Neck')*.35*h)
    for i in range(na - 1):
        for j in range(nh - 1): a, b = i*nh + j, (i + 1)*nh + j; T += [(a, b, a + 1), (a + 1, b, b + 1)]
    f.dazu('mkragen', Teil(np.array(V), np.array(T), np.array(C), np.array(W), {'kragen_auf': np.array(M)}, kante=.8))
    f.f['nagel'] = '#d9cfd0'; haut_rosig(f, .45); f.fertig(AUS + 'saengerin.glb')

# ================================================================== Nachbarn: jeder anders
koepfe.KOEPFE[KN + 'n1'] = K_(dict(kopf=[('eckig', .6)], kiefer=[('breit', .6)], augen=[('mittel', .8)], nase=[('breit', .8)], mund=[('voll', .9)], ohr=('rund', .4), koerper=['fass', ('stiernacken', .5)]), dict(form='gerade', brauen=.06, braue='#17100d', lidform='normal', nase='breit', ecken=0, kinn=0, stirn=1), dict(haut='#775243', lippe='#7a3f3a', wange='#8c5a42'), augen=dict(rp=.16, ri=.44, iris='#2e1a10', weiss='#f1e9dc'))
def n1():
    f = Figur(dict(id=KN + 'n1', name='Nachbar 1', kopf=1.08, makro=dict(gender=1, age=.66, muscle=.62, weight=.74, height=.70, african=.8))); haut_leben(f, 9, '#8c5a42', '#6b4532', 24, .14); f.striche_gesicht().augen().mund(zahn='#f6f1e4'); f.haar(dict(glatze=True, dicke=.0, reihen=0, farbe='#7a4e38'), 2); f.teile.pop('haare', None)
    hose(f, '#33558a', ['streifen', '#c9d6ea', 3.0]); hose_eng(f); oberteil(f, '#33558a', '#c9d6ea', unterarm=.82, ab=.18, mu=['streifen', '#c9d6ea', 3.0]); knopfleiste(f, '#efe9da', 5); haut_rosig(f); f.fertig(AUS + 'n1.glb')
koepfe.KOEPFE[KN + 'n2'] = K_(dict(kopf=[('birne', .4)], kiefer=[('kurz', .5)], augen=[('schlupf', .5)], nase=[('haken', .35)], mund=[('duenn', .5)], ohr=('lang', .6), wange=[('haengend', .6)], koerper=[('birne', .6)]), dict(form='duenn', brauen=.030, braue='#9a8f96', lidform='schlupf', nase='fluegel', falten=2, stirn=1, wimpern=2, ecken=0, kinn=0), dict(haut='#e8c3ac', lippe='#c04e5c', wange='#e09a8c'), augen=dict(iris='#6a7d52'))
def n2():
    f = Figur(dict(id=KN + 'n2', name='Nachbarin 2', kopf=1.08, makro=dict(gender=0, age=.86, muscle=.35, weight=.62, height=.34))); haut_leben(f, 19, '#dea08c', '#d0ab98', 26, .14); f.striche_gesicht().augen().mund(zahn='#f2ead8'); f.haar(dict(pony=42, seite=4, hinten=-32, farbe='#c8bcc6', dicke=.13, wild=.6, reihen=2, stirn=41), 3); wickler(f, '#e58aa6', '#a84a6c')
    nachthemd(f, '#f0d8a4', '#d9a95a', 3.4, .16, ['punkte', '#d98a6a', 2.4]); haut_rosig(f); f.fertig(AUS + 'n2.glb')
koepfe.KOEPFE[KN + 'n3'] = K_(dict(kopf=[('oval', .6)], kiefer=[('spitz', .3)], augen=[('epikanthus', .8)], nase=[('flach', .4)], mund=[('herz', .6)], ohr=('klein', .5), koerper=('schmal', .4)), dict(jung=1, form='gerade', brauen=.040, braue='#14121a', lidform='mandel', nase='punkte', wimpern=3, ecken=0, kinn=0), dict(haut='#eec7a2', lippe='#c5606a', wange='#e6a088'), augen=dict(iris='#2c1a12', rp=.16))
def n3():
    f = Figur(dict(id=KN + 'n3', name='Nachbarin 3', kopf=1.05, makro=dict(gender=0, age=.48, muscle=.45, weight=.38, height=.44, asian=.9))); haut_leben(f, 29, '#e8ac8e', '#dcb594', 20, .11); f.striche_gesicht().augen().mund(zahn='#f8f4ea'); f.haar(dict(pony=22, seite=-20, hinten=-44, langvorn=1.5, lang=2.6, farbe='#1b1820', wild=.35, breite=11, dicke=.09, reihen=4), 5)
    hose(f, '#d9b23e'); hose_eng(f); oberteil(f, '#e3c04c', '#fff3c4', arm=.6, ab=.17); haut_rosig(f); f.fertig(AUS + 'n3.glb')
koepfe.KOEPFE[KN + 'n4'] = K_(dict(kopf=[('dreieck', .5)], kiefer=[('spitz', .4)], augen=[('gross', .5)], nase=[('lang', .4)], mund=[('breit', .6)], ohr=('abstehend', .6), koerper=('langbeinig', .6)), dict(jung=1, form='kurz', brauen=.045, braue='#a8803e', lidform='normal', nase='gerade', ecken=0, kinn=0), dict(haut='#f0cdb4', lippe='#c47468', wange='#e8a08c'), augen=dict(iris='#4a86a8'))
def n4():
    f = Figur(dict(id=KN + 'n4', name='Nachbar 4', kopf=1.07, makro=dict(gender=1, age=.42, muscle=.42, weight=.26, height=.66))); haut_leben(f, 39, '#eba892', '#dfb79e', 20, .11); f.striche_gesicht().augen().mund(zahn='#f8f4ea'); kappe(f, '#c9a05a', 39, .05); locken(f, '#d9b064', 1150, 12)
    hose(f, '#3f7a58'); hose_eng(f); oberteil(f, '#c94b3c', '#f0e6d2', arm=.62, ab=.17); haut_rosig(f); f.fertig(AUS + 'n4.glb')
koepfe.KOEPFE[KN + 'n5'] = K_(dict(kopf=[('breit', .5), ('rund', .4)], kiefer=[('doppel', .7)], augen=[('klein', .6)], nase=[('knolle', .9)], mund=[('breit', .4)], ohr=('gross', .5), wange=('pausbacken', .6), koerper=['bauch', ('kurzhals', .5)]), dict(form='tief', brauen=.095, braue='#241a16', lidform='normal', nase='knolle', falten=1, stirn=1, ecken=0, kinn=0), dict(haut='#cda287', lippe='#a0584e', wange='#cf7f66'), augen=dict(iris='#3a2618'))
def n5():
    f = Figur(dict(id=KN + 'n5', name='Nachbar 5', kopf=1.07, makro=dict(gender=1, age=.62, muscle=.45, weight=.86, height=.48))); haut_leben(f, 49, '#cc8568', '#bd9070', 26, .14); f.striche_gesicht().augen().mund(zahn='#f1ead8'); f.haar(dict(pony=44, seite=2, hinten=-30, farbe='#2a201c', dicke=.07, wild=.4, reihen=3, stirn=44, breite=13, scheitel=24), 6); rng = np.random.default_rng(4)
    for i in range(420): x = rng.uniform(-.34, .34); y = 6.79 - .22*max(0, abs(x) - .12)**1.2 + rng.uniform(-.035, .035); f.st.strich([(x, y + .03), (x*1.04, y - .01), (x*1.10, y - .045)], .014, ['#1c1411', '#2e211b', '#3c2c24'][i % 3], 5, 'ende', heben=.022)
    hose(f, '#8a4a3a', ['karo', '#d9b48a', 2.0]); hose_eng(f); oberteil(f, '#dfe3e2', '#c4cac9', arm=.5, ab=.14); haut_rosig(f); f.fertig(AUS + 'n5.glb')

if __name__ == '__main__':
    for n in sys.argv[1:] or ['du', 'lene', 'petri', 'saengerin', 'n1', 'n2', 'n3', 'n4', 'n5']: globals()[n](); print('fertig', n)
