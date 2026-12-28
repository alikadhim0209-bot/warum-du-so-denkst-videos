"""Bausteine fuer die Figuren von "elfnaechte": Kopien aus bau/kopfueber.py und bau/unterbett.py (nur die Funktionen, die gebraucht werden)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import monster
from monster import Haft, _rohr, _basis
SK = lambda x: np.clip(x, 0, 1)**2*(3 - 2*np.clip(x, 0, 1))
def haut_leben(f, seed, warm, matt, n=26, k=.15):
    rng = np.random.default_rng(seed); V = base()[0]; C = f.hautfarbe; frei = 1 - np.exp(-((V[:, 0]/.40)**4 + ((V[:, 1] - 6.61)/.20)**4))*(V[:, 2] > .4); frei = np.where(frei < .35, 0, frei)
    for q, st, d in ((warm, k, .26), (matt, k*.7, .15)):
        for _ in range(n): x = rng.uniform(-.8, .8); y = rng.uniform(6.2, 8.1); g = np.exp(-((np.abs(V[:, 0] - x)/d)**2 + ((V[:, 1] - y)/d)**2))*(V[:, 2] > .2)*st*frei; C[:] = C*(1 - g[:, None]) + hexc(q)*g[:, None]
def fleck(f, x, y, r, farbe): f.st.flaeche([(x + r*np.cos(a), y + r*np.sin(a)*1.1) for a in np.linspace(0, 2*np.pi, 7)[:-1]], farbe, heben=.007)
def rohr_an(f, knochen, P, r, farbe, name='ding', m=8, kante=.5): V, T, C = _rohr(P, r, hexc(farbe), m); f.an(knochen, (V, T, C), name=name, kante=kante)
def kurve3(P, n):
    from scipy.interpolate import CubicSpline
    P = np.asarray(P, float); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return CubicSpline(u, P)(np.linspace(0, u[-1], n))
def gewichte_nah(f, V):
    from scipy.spatial import cKDTree
    i = koerper(); i = np.unique(i); _, k = cKDTree(f.V[i]).query(V, k=4); return f.W[i[k]].mean(1)
def finger(f, mx, duenn=.70, haut='#8d9093', gelenk='#5c5860', kuppe='#2e2a30'):
    """Lange graue Finger: Glieder duenn, Gelenke stehen als Knoten heraus, Kuppen dunkel."""
    n = f.names
    for s in ('Left', 'Right'):
        for fi in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for i in (1, 2, 3):
                k = s + 'Hand' + fi + str(i); w = f.W0[:, n.index('mixamorig:' + k)]; a, b = f.J['mixamorig:' + k]; l = np.linalg.norm(b - a); ax = (b - a)/l; u = (f.V - a) @ ax; ac = a + np.outer(u, ax); kn = np.exp(-(u/(.13*l))**2) + (np.exp(-((u - l)/(.13*l))**2) if i < 3 else 0)
                z = duenn + .16*np.clip(kn, 0, 1) - (.12*np.clip(u/l, 0, 1) if i == 3 else 0); f.V += (ac - f.V)*(w*(1 - z))[:, None]; mx(haut, .55*w); mx(gelenk, .60*w*np.clip(kn, 0, 1)*(1 if i > 1 else .8)); 
                if i == 3: mx(kuppe, .85*w*SK((u - .30*l)/(.6*l)))
    I = [j for j, q in enumerate(n) if 'Hand' in q and q[-1].isdigit()]; fing = f.W0[:, I].sum(1) > .5; w4 = f.W[fing]**5; f.W[fing] = w4/w4.sum(1, keepdims=True)   # klare Knicke
    f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen()
def knochig(f, dicke, seed, flecken, rippen=.055, bauch=.42, wirbel=True, schief=0.):
    """Haut und Knochen: Glieder duenn, Rippen, eingefallener Bauch, verschobene Halswirbel, fleckige nasse Haut."""
    V0 = base()[0]; n = f.names; w = lambda *k: f.W0[:, [n.index('mixamorig:' + x) for x in k]].sum(1); rng = np.random.default_rng(seed); V = f.V
    for k, z in dicke:
        for s in (('Left', 'Right') if k != 'Neck' else ('',)):
            a, b = f.J['mixamorig:' + s + k]; ax = (b - a)/np.linalg.norm(b - a); d = f.V - a; ac = a + np.outer(np.clip(d @ ax, -.5, np.linalg.norm(b - a) + .5), ax); g = w(s + k)[:, None]; f.V += (ac - f.V)*g*(1 - z)*(1 - .45*np.exp(-(((f.V - a) @ ax)/.7)**2) - .30*np.exp(-(((f.V - b) @ ax)/.6)**2))[:, None]
    g = w('Spine', 'Spine1', 'Spine2', 'Hips', 'LeftShoulder', 'RightShoulder')[:, None]*np.clip(1.25 - np.abs(V[:, 0:1])/1.9, 0, 1); f.V[:, 0:1] *= 1 - .16*g; f.V[:, 2:3] *= 1 - .10*g; f.Nk = N = normalen(f.V, koerper())
    y0, y1 = f.g('Spine1')[1], f.g('Neck')[1]; ru = SK(w('Spine1', 'Spine2')*1.2)*SK((y1 - .55 - V[:, 1])/.4)*SK((V[:, 1] - y0 + .5)/.4); ri = np.sin((V[:, 1] + .30*np.abs(V[:, 0]) - .28*V[:, 2])*2*np.pi/.44); vorn = SK((np.abs(V[:, 0]) - .12)/.25); f.V += N*(ru*vorn*(rippen*ri - .02))[:, None]
    f.V[:, 2] -= np.exp(-((V[:, 1] - f.g('Spine')[1] - .25)/.75)**2)*(V[:, 2] > 0)*SK(w('Spine', 'Spine1', 'Hips')*1.3)*bauch
    C = f.hautfarbe; mx = lambda c, g: C.__setitem__(slice(None), C*(1 - g[:, None]) + hexc(c)*g[:, None])
    def beule(P0, r, d, farbe=None, a=.5):
        for p, rr in zip(P0, r):
            g = np.exp(-(np.linalg.norm(f.V - p, axis=1)/rr)**2); f.V += f.Nk*(g*d)[:, None]
            if farbe: mx(farbe, g*a)
    if wirbel:   # Halswirbel stehen heraus, jeder in eine andere Richtung verrutscht
        a, b = f.J['mixamorig:Neck']; zn = f.V[w('Neck') > .5]
        for i, u in enumerate(np.linspace(.02, .98, 6)):
            c = a + (b - a)*u; q = zn[np.abs(zn[:, 1] - c[1]) < .22]
            if not len(q): continue
            x = [.10, -.16, .20, -.06, -.20, .14][i]*schief; p = np.array([x, c[1], q[:, 2].min() + .02]); beule([p, [x*1.6 + .30*np.sign(x or 1), c[1], c[2]]], [.15, .16], .20, '#d5d6d0', .55)
            s_ = np.exp(-((f.V[:, 1] - c[1])/.13)**2)*w('Neck'); f.V[:, 0] += s_*x*.9
    for s in ('Left', 'Right'): beule([f.g(s + 'ForeArm'), f.g(s + 'Hand'), f.g(s + 'Leg'), f.g(s + 'Foot')], [.36, .22, .46, .26], .12, '#8e8a90', .4)
    for _ in range(170): c = f.V[rng.integers(len(f.V))]; r = rng.uniform(.10, .46); mx(rng.choice(flecken), np.exp(-(np.linalg.norm(f.V - c, axis=1)/r)**2)*rng.uniform(.12, .36))
    for s in ('Left', 'Right'):
        for fi in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'): mx('#4a4650', np.exp(-(np.linalg.norm(f.V - f.g(s + 'Hand' + fi + '3', 1), axis=1)/.16)**2)*.4)
        mx('#5b5058', np.exp(-(np.linalg.norm(f.V - f.g(s + 'ToeBase', 1), axis=1)/.55)**2)*.7)
    kf = w('Head')*(V0[:, 2] > .3)
    for s in (1, -1): f.V[:, 2] -= .08*kf*np.exp(-(((V0[:, 0] - .43*s)/.15)**2 + ((V0[:, 1] - 6.95)/.16)**2)); mx('#5e5a62', .5*kf*np.exp(-(((V0[:, 0] - .50*s)/.13)**2 + ((V0[:, 1] - 7.02)/.16)**2))); mx('#2e2a34', .75*kf*np.exp(-(((V0[:, 0] - .31*s)/.20)**4 + ((V0[:, 1] - 7.27)/.16)**4)))
    f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen(); return rng, w, mx
def menschenzahn(h, x, y, auf, l, b, farbe, dreh_=0., vor=.0, spitz=False):
    """Schmaler echter Schneidezahn: flache, gerundete Schaufel; Hals dunkel im Fleisch."""
    p, n, w, M = h.punkt(x, y); r = np.array([0, auf, 0.]); r -= n*(r @ n); r /= np.linalg.norm(r); q = np.cross(r, n); r = r*np.cos(dreh_) + q*np.sin(dreh_); q = np.cross(r, n); V = []; C = []; T = []; U = [(-.25, .62), (0, .78), (.25, .95), (.6, 1.), (.88, .96), (.98, .80), (1.02, .45)] if not spitz else [(-.25, .80), (0, 1.), (.2, .97), (.45, .76), (.7, .47), (.88, .22), (1.02, .05)]; m = 10
    for u, k in U:
        for j in range(m): a = 2*np.pi*j/m; V.append(p + r*l*u + q*b*k*np.sign(np.cos(a))*abs(np.cos(a))**.6 + n*(.034 + vor + .030*k*np.sin(a) - .010*u)); C.append(hexc('#4b2c2a')*(1 - SK((u + .15)/.45)) + hexc(farbe)*SK((u + .15)/.45))
    for i in range(len(U) - 1):
        for j in range(m): A, B = i*m + j, i*m + (j + 1) % m; T += [(A, B, A + m), (B, B + m, A + m)]
    V.append(np.mean(V[-m:], 0)); C.append(C[-1]); T += [((len(U)-1)*m + j, (len(U)-1)*m + (j+1) % m, len(V) - 1) for j in range(m)]
    T = np.array(T); nn = normalen(np.array(V), T); 
    if (nn[2*m:3*m]*(np.array(V[2*m:3*m]) - np.mean(V[2*m:3*m], 0))).sum() < 0: T = T[:, ::-1]
    h.dazu(np.array(V), T, np.array(C), w, M, kante=.42, name='zahnreihe')
def ohrmaul(f, rng, farben, bis=.63, hoch=7.03, tief=6.52, n=15, l=.105, lippe='#5a4a50', dick=1., fleisch='#4a1f26', spitz=False, zb=.0205):
    """Der Mund reicht bis zu den Ohren: dunkles Zahnfleisch, oben und unten je eine Reihe schmaler Menschenzaehne."""
    h = Haft(f); my = lambda x: tief + (hoch - tief)*(abs(x)/bis)**2.1 + .055; halb = lambda x: .125*dick*(1 - .72*(abs(x)/bis)**3); X = np.linspace(-bis, bis, 41)
    for z, d in ((0, .19), (.55, .15), (-.55, .15)): f.st.strich([(x, my(x) + z*halb(x)) for x in X], d*.62*dick, '#170609', 60, 'mitte', heben=.007)
    f.st.strich([(x, my(x) + halb(x)*.86) for x in X], .062*(1 + .3*(dick - 1)), fleisch, 60, 'mitte', heben=.011); f.st.strich([(x, my(x) - halb(x)*.86) for x in X], .062*(1 + .3*(dick - 1)), fleisch, 60, 'mitte', heben=.011)
    f.st.strich([(x, my(x) + halb(x)*1.18) for x in X], .036*(1 + 1.1*(dick - 1)), lippe, 60, 'mitte', heben=.016); f.st.strich([(x, my(x) - halb(x)*1.18) for x in X], .036*(1 + 1.1*(dick - 1)), lippe, 60, 'mitte', heben=.016)
    f.st.strich([(x, my(x) + halb(x)*1.36) for x in X[3:-3]], .012, '#2c2229', 60, 'mitte', heben=.012); f.st.strich([(x, my(x) - halb(x)*1.36) for x in X[3:-3]], .012, '#2c2229', 60, 'mitte', heben=.012)
    for s in (1, -1):   # Winkel eingerissen, Falten bis zum Ohr
        for q in (0, .05, -.05): f.st.strich([(s*bis*.96, hoch + .05 + q*.4), (s*(bis + .03), hoch + .11 + q), (s*(bis + .05), hoch + .19 + q*1.6)], .014, '#2c2229', 12, 'ende', heben=.010)
        for q in range(3): f.st.strich([(s*(.40 + .06*q), 6.98 + .03*q), (s*(.47 + .05*q), 6.90 + .04*q), (s*(.51 + .045*q), 6.80 + .05*q)], .010, '#4e4852', 14, 'mitte', heben=.009)
    xs = [np.sign(u)*bis*.95*abs(u)**1.08 for u in np.linspace(-1, 1, 2*n)]
    for i, x in enumerate(xs):
        k = 1 - .45*(abs(x)/bis)**2; b = zb*k*rng.uniform(.9, 1.1)
        menschenzahn(h, x, my(x) + halb(x)*.80, -1, l*k*rng.uniform(.92, 1.1), b, rng.choice(farben), rng.normal(0, .07), .008, spitz); menschenzahn(h, x + .010, my(x) - halb(x)*.80, 1, l*k*rng.uniform(.84, 1.04), b*.95, rng.choice(farben), rng.normal(0, .07), 0., spitz)
    return h
def locken(f, farbe='#8a6434', n=1250, seed=3):
    K = f.kf; rng = np.random.default_rng(seed); W1 = f.nur('Head'); S = K.skal; c0 = hexc(farbe); V = []; T = []; C = []; o = 0; k = 0
    def ansatz(a): d = abs((np.degrees(a) + 180) % 360 - 180); return np.interp(d, [0, 35, 58, 78, 100, 125, 180], [29, 26, 11, 2, -10, -32, -42])
    for i in range(n):
        y = 1 - (i + .5)/n*1.62; a = i*2.399963 % (2*np.pi); e = np.arcsin(np.clip(y, -1, 1))
        if np.degrees(e) < ansatz(a) + 2: continue
        N = K.richt(a, e); p = K.p(a, e, .0); ab = np.array([0, -1., 0]); ax = N*.75 + ab*(.45 + .3*(y < .3)) + rng.normal(0, .30, 3); ax /= np.linalg.norm(ax)
        u = np.cross(ax, [.3, .2, .9]); u /= np.linalg.norm(u); v = np.cross(ax, u); R = rng.uniform(.052, .088)*S; r = rng.uniform(.019, .029)*S; tu = rng.uniform(1.6, 2.6); L = rng.uniform(.26, .42)*S; ph = rng.uniform(0, 6.28); s = 1 if i % 2 else -1; m = 22; q = 5
        t = np.linspace(0, 1, m); w = ph + s*t*tu*2*np.pi; Rr = R*np.interp(t, [0, .2, .8, 1], [.55, 1, 1, .55]); P = p + N*.03 + np.outer(t*L, ax) + (Rr*np.cos(w))[:, None]*u + (Rr*np.sin(w))[:, None]*v
        tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); A = np.cross(tg, ax); A /= np.linalg.norm(A, axis=1, keepdims=True); B = np.cross(tg, A); rr = r*np.sqrt(np.clip(np.minimum((t + .05)*6, (1.02 - t)*4), .03, 1)); g = rng.uniform(.78, 1.18)
        for j in range(q): z = 2*np.pi*j/q; V.append(P + (rr*np.cos(z))[:, None]*A*1.35 + (rr*np.sin(z))[:, None]*B); C.append(np.outer(np.interp(t, [0, .5, 1], [.62, 1, 1.05])*g, c0))
        T += [t3 for j in range(q) for x in range(m-1) for t3 in ((o+j*m+x, o+((j+1) % q)*m+x, o+j*m+x+1), (o+j*m+x+1, o+((j+1) % q)*m+x, o+((j+1) % q)*m+x+1))]; o += q*m
    V = np.vstack(V); T = np.array(T); f.dazu('haare', Teil(V, T, np.vstack(C), np.tile(W1, (len(V), 1)), art='stoff', kante=.5))
