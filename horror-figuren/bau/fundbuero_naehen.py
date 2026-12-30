"""Naehwerkzeug fuer Kleidung und Haare, uebernommen aus bau/nachtwache.py (Zweig claude/langfilm-nachtwache), fuer das Fundbuero."""
import numpy as np
from alle import *
import figur as _fig
_platte = _fig.nagelplatte
def _platte_glatt(P, N, W, q, farbe, rand):   # Nagel bleibt eine starre, glatte Platte knapp ueber der Haut
    t = _platte(P, N, W, q, farbe, rand); n = np.asarray(N).mean(0); t.V = t.V + n/np.linalg.norm(n)*.007; t.W = np.tile(np.asarray(t.W).mean(0), (len(t.V), 1)); return t
def gs(x, a, b): x = np.clip((x - a)/(b - a), 0, 1); return x*x*(3 - 2*x)
def rumpfmaske(f, V, tief): return ~region(f, 'Hand', *[h + 'Hand' + n + i for h in ('Left', 'Right') for n in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for i in '123'], 'ForeArm', 'LeftArm', 'RightArm', ab=.5) & (V[:, 1] > f.g('Hips')[1] - tief) & (V[:, 1] < f.g('Neck')[1] + .05)
def armteil(f, V, bis):   # Anteil am Unterarm 0..1 und Maske bis 'bis'
    ok = np.zeros(len(V), bool)
    for s in ('Left', 'Right'):
        e, h = f.g(s + 'ForeArm'), f.g(s + 'Hand'); u = h - e; ok |= region(f, s + 'Arm', s + 'Shoulder', s + 'ForeArm', s + 'Hand', ab=.5) & (((V - e) @ u)/(u @ u) < bis)
    return ok
def raender(T):   # offene Kanten als geordnete Schleifen
    from collections import defaultdict
    E = defaultdict(int); G = defaultdict(list)
    for a, b, c in T:
        for p, q in ((a, b), (b, c), (c, a)): E[(min(p, q), max(p, q))] += 1
    for (a, b), n in E.items():
        if n == 1: G[a].append(b); G[b].append(a)
    offen = set(G); L = []
    while offen:
        s = offen.pop(); l = [s]
        while True:
            n = [x for x in G[l[-1]] if x in offen]
            if not n: break
            offen.discard(n[0]); l.append(n[0])
        if len(l) > 7: L.append(l)
    return L
def saum(f, t, farbe, r, flach=1.6, unten=True, name='kleidung'):
    """Saumrohr an allen offenen Kanten, folgt auch den Reglern des Stoffs"""
    for l in raender(t.T):
        if not unten and abs(t.V[l][:, 0].mean()) < .4 and t.V[l][:, 1].mean() < f.g('Spine')[1]: continue
        n = len(l); K = 6; w = t.W[l]; n0 = t.N[l]
        def rohr(P):
            for _ in range(3): P = .5*P + .25*(np.roll(P, 1, 0) + np.roll(P, -1, 0))
            tg = np.roll(P, -1, 0) - np.roll(P, 1, 0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); u = n0 - tg*(n0*tg).sum(1, keepdims=True); u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9); q = np.cross(tg, u)
            return np.array([P[i] + r*(u[i]*np.cos(a) + q[i]*np.sin(a)*flach) for i in range(n) for a in np.arange(K)*2*np.pi/K])
        V = rohr(t.V[l]); M = {k_: rohr((t.V + m)[l]) - V for k_, m in t.M.items()}; T = []
        for i in range(n):
            for k_ in range(K): a, b, c, d = i*K + k_, i*K + (k_+1) % K, ((i+1) % n)*K + k_, ((i+1) % n)*K + (k_+1) % K; T += [(a, b, c), (b, d, c)]
        f.dazu(name, Teil(V, np.array(T), hexc(farbe), np.repeat(w, K, 0), M, kante=.5))
def aermel(f, P, W, lang, weit, ab=.25):
    """Aermel strecken: lang = Ende in Unterarmlaengen, weit = Mindestradius am Ende (damit die Hand hineinpasst)"""
    P = P.copy(); W = W.copy()
    for s in ('Left', 'Right'):
        e, h = f.g(s + 'ForeArm'), f.g(s + 'Hand'); u = h - e; L = np.linalg.norm(u); u = u/L; ix = [f.kn.index('mixamorig:' + s + q) for q in ('ForeArm', 'Hand')]; nah = (W[:, [i for i, n in enumerate(f.kn) if s in n and ('Hand' in n or 'ForeArm' in n)]].sum(1) > .3)
        d = P - e; x = d @ u/L; q = d - np.outer(d @ u, u); r = np.linalg.norm(q, axis=1); hi = nah & (x > ab); mx = x[hi].max(); y = np.where(hi, ab + (x - ab)/(mx - ab)*(lang - ab), x); c = (h - e)
        rs = np.maximum(r, weit*gs(y, .35, .95)) if weit else r; q2 = q*(rs/np.maximum(r, 1e-6))[:, None]; hr = f.g(s + 'HandMiddle1') - h; hr = hr/np.linalg.norm(hr)
        neu = e + np.outer(np.minimum(y, 1)*L, u) + np.outer(np.maximum(y - 1, 0)*L, hr) + q2; P[hi] = neu[hi]; g = gs(y, .80, 1.12)*hi; w = W[hi].copy(); z = np.zeros_like(w); z[:, ix[0]] = 1 - g[hi]; z[:, ix[1]] = g[hi]; m = gs(x[hi], ab, ab + .3)[:, None]; W[hi] = w*(1 - m) + z*m
    return P, W
def glatt_n(t, n=8):   # Schattierung beruhigen: Falten bleiben, Netzflecken gehen
    T = np.asarray(t.T); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); N = np.asarray(normalen(t.V, T)); deg = np.zeros(len(N)); np.add.at(deg, E.ravel(), 1)
    for _ in range(n): A = np.zeros_like(N); np.add.at(A, E[:, 0], N[E[:, 1]]); np.add.at(A, E[:, 1], N[E[:, 0]]); N = .4*N + .6*A/np.maximum(deg, 1)[:, None]
    t.N = N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
def kasten(f, P, rx, rz, von, bis, k=1.):   # Rumpf faellt gerade statt an der Taille anzuliegen
    c = f.g('Spine')[[0, 2]]; u = gs(P[:, 1], f.g('Neck')[1] - .9, f.g('Neck')[1] - 2.0) if von is None else (1 - gs(P[:, 1], bis, von)); d = P[:, [0, 2]] - c; r = np.linalg.norm(d, axis=1); w = np.arctan2(d[:, 1], d[:, 0]); soll = 1/np.sqrt((np.cos(w)/rx)**2 + (np.sin(w)/rz)**2); n = np.maximum(r, soll); P = P.copy(); P[:, [0, 2]] = c + d*(1 + u*k*(n/np.maximum(r, 1e-6) - 1))[:, None]; return P
def band(f, P, ri, b, dick, w, farbe, rng, st, name='haare2', col=None):
    """flache Haarstraehne entlang P (Punkte) mit Richtungen ri"""
    P = np.array(P); Nn = np.array(ri); L = len(P); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); q = np.cross(tg, Nn); q /= np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9); u = np.linspace(0, 1, L); ww = b*.5*np.minimum(1, .35 + u*3)*np.sqrt(np.clip((1 - u)/.10, .02, 1)); h = dick*np.minimum(1, .4 + u*3)*np.clip((1 - u)*8, .1, 1); X = []; n0 = st['n']
    for s_, hh in ((-1, -.3), (-.6, .55), (0, 1.), (.6, .55), (1, -.3)): X.append(P + q*(ww*s_)[:, None] + Nn*(h*hh)[:, None])
    st['V'].append(np.vstack(X)); st['C'].append(np.tile(hexc(farbe)*rng.uniform(.80, 1.18), (5*L, 1)))
    for a in range(4):
        for j in range(L - 1): A, B = n0 + a*L + j, n0 + (a+1)*L + j; st['T'] += [(A, B, A+1), (A+1, B, B+1)]
    st['n'] += 5*L
def kragen(f, farbe, h, breit, auf=20, r0=.60, r1=.70, gew=(.65, .35)):
    """umgelegter Kragen: steht hinten hoch, faellt nach aussen, vorn zwei Spitzen"""
    c = f.g('Neck') + np.array([0, -.02, .02]); sk = f.kopf*f.masst(); V = []; T = []; n = 48; prof = 7
    for i in range(n + 1):
        a = np.radians(auf + (360 - 2*auf)*i/n); v = (1 + np.cos(a))/2; sp = np.exp(-((min(i, n - i))/4.)**2)*.34
        for j in range(prof):
            u = j/(prof - 1); r = r0 + (r1 - r0)*min(1, u*3) + breit*max(0, u - .30)**.85*.92; y = -.10 + h*np.sin(np.pi*min(1, u*1.45 + .10))*1.0 - breit*max(0, u - .30)*(.75 + sp*1.6); V.append(c + np.array([np.sin(a)*r*1.05, y - .34*v, np.cos(a)*r + .10*v])*sk)
    for i in range(n):
        for j in range(prof - 1): a, b = i*prof + j, (i+1)*prof + j; T += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('kragen', Teil(np.array(V), T, hexc(farbe), np.tile(f.nur('Spine2')*gew[0] + f.nur('Neck')*gew[1], (len(V), 1)), kante=.9)); return f
def beine_weg(f): f.weg |= set(np.where(region(f, 'Hips', 'UpLeg', 'Leg', 'Foot', 'ToeBase', ab=.5))[0].tolist())
def langmantel(f, farbe, rand, bis, weite, ab, falten=.02, aerm=1.45, weitA=.60, rx=1.45, rz=1.15, hoch=.05, vorn=0, bein=.55):
    """durchgehender Mantel: Rumpf und Aermel aus der Koerperform, darunter ein Rock bis zum Saum"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]
    f.huelle(lambda V: rumpfmaske(f, V, .5) & (V[:, 1] < ny + hoch) | armteil(f, V, .985), ab, farbe, glatt=9, falten=falten); t = f.teile['kleidung'][-1]
    leib = (t.W[:, [i for i, n in enumerate(f.kn) if 'Arm' in n or 'Hand' in n]].sum(1) < .35); t.V[leib] = kasten(f, t.V, rx, rz, None, 0)[leib]
    if vorn: x, y, z = t.V.T; g = leib*gs(z, .3, .8)*(1 - gs(y, ny - 1.3, ny - .3)); t.V[:, 2] = z + (vorn*np.sqrt(np.clip(1 - (x/1.9)**2, .1, 1)) + .28 - z)*g*.95
    t.V, t.W = aermel(f, t.V, t.W, aerm, weitA); glatt_n(t); saum(f, t, rand, .05, unten=False)
    # Rock: Ringe vom Huefthoehen-Umriss des Mantels bis zum Saum, aussen glatt weiterlaufend
    y0 = hy + .95; c = f.g('Spine')[[0, 2]]; n = 96; P = t.V[leib]; R0 = []
    for i in range(n):
        a = 2*np.pi*i/n; d = P[:, [0, 2]] - c; w = np.arctan2(d[:, 0], d[:, 1]); g = np.exp(-(np.angle(np.exp(1j*(w - a)))/.16)**2 - ((P[:, 1] - y0)/.22)**2) + 1e-12; R0.append((np.linalg.norm(d, axis=1)*g).sum()/g.sum())
    R0 = np.array(R0); R0 = np.maximum(R0, .5*(np.roll(R0, 3) + np.roll(R0, -3))) + .07; V = []; T = []; W = []; ym = f.V[:, 1].min() + bis; m = 26
    for j in range(m + 1):
        u = j/m; y = y0 + (ym - y0)*u
        for i in range(n): a = 2*np.pi*i/n; r = R0[i] + weite*u + .06*u*np.sin(a*9 + 1.3*np.sin(a*2)) + .03*np.sin(np.pi*min(1, u*8))*0; V.append((c[0] + np.sin(a)*r, y, c[1] + np.cos(a)*r)); lk = 'LeftUpLeg' if np.sin(a) > 0 else 'RightUpLeg'; b_ = gs(u, .1, .8)*min(1, abs(np.sin(a))*1.6)*bein; W.append(f.nur('Hips')*(1 - b_) + f.nur(lk)*b_)
    for j in range(m):
        for i in range(n): a, b = j*n + i, j*n + (i+1) % n; T += [(a, a+n, b), (b, a+n, b+n)]
    r = Teil(np.array(V), T, hexc(farbe), np.array(W), kante=1.); f.dazu('kleidung', r); r2 = Teil(r.V, r.T, r.C, r.W); ub = max(raender(r.T), key=lambda l: -r.V[l][:, 1].mean()); T2 = np.asarray(r.T); saum(f, Teil(r.V[-2*n:], T2[-2*n:] - (len(r.V) - 2*n), r.C[-2*n:], np.asarray(r.W)[-2*n:]), rand, .05); return f
