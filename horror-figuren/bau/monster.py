"""Verstoerende Zutaten fuer Monster (Regel des Nutzers, 24.12.: extrem ekelhaft und verstoerend). Kein Blut, keine Verletzungen an Menschen: der Ekel kommt aus falscher Anatomie.
ekel(f, art=..., seed=...) mit art: maul | augenlos | loecher | beulen | halb. Einzeln nutzbar: gebiss_wild, spalt, auge, beule, loch, faden, ader, lappen.
Punkte (x, y) liegen im Grundgesicht (Augenmitte .31,7.28; Mundwinkel .27,6.61; Kinn 0,6.2) und folgen jeder Mimik."""
import numpy as np
from figur import *

class Haft:
    """Sammelt Koerper, die an Hautpunkten haengen und deren Bewegung starr mitmachen."""
    def __init__(s, f): s.f = f; s.L = {}
    def punkt(s, x, y):
        f = s.f; I, B = anheften([(x, y)]); I, B = I[0], B[0][:, None]; p = (f.V[I]*B).sum(0); n = (f.Nk[I]*B).sum(0); n /= np.linalg.norm(n); return p, n, (f.W[I]*B).sum(0), {k: (v[I]*B).sum(0) for k, v in f.M.items()}
    def dazu(s, V, T, C, w, M, N=None, art='stoff', kante=.4, name='ekel'):
        n = len(V); s.f.dazu(name + art, Teil(V, T, C, np.tile(w, (n, 1)), {k: np.tile(v, (n, 1)) for k, v in M.items() if np.abs(v).max() > 1e-4}, N, art=art, kante=kante))

def _basis(n):
    a = np.cross(n, [0, 1, 0]); a /= max(np.linalg.norm(a), 1e-6); return a, np.cross(a, n)
def _rohr(P, r, farbe, m=6, spitze=None):
    P = np.asarray(P, float); r = np.broadcast_to(r, len(P)); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); V = []; C = []; a0 = np.array([.31, .2, .93]); k = len(P)
    for i in range(k):
        a = np.cross(tg[i], a0); a /= np.linalg.norm(a); b = np.cross(tg[i], a)
        for j in range(m): w = 2*np.pi*j/m; V.append(P[i] + r[i]*(np.cos(w)*a + np.sin(w)*b)); C.append(farbe if spitze is None else farbe*(1 - i/(k-1)) + spitze*(i/(k-1)))
    T = []
    for i in range(k - 1):
        for j in range(m): a, b = i*m + j, i*m + (j+1) % m; T += [(a, b, a+m), (b, b+m, a+m)]
    V.append(P[-1]); C.append(C[-1]); T += [((k-1)*m + j, (k-1)*m + (j+1) % m, len(V) - 1) for j in range(m)]
    return np.array(V), np.array(T), np.array(C)

def zahn(h, x, y, richt, l=.12, d=.022, farbe='#c9b98a', tief=.02, krumm=0.):
    """Ein Zahn, der aus der Haut waechst. richt = (dx, dy, dz) Zielrichtung."""
    p, n, w, M = h.punkt(x, y); r = np.array(richt, float); r /= np.linalg.norm(r); a = np.cross(r, [0, 0, 1.]); u = np.linspace(0, 1, 6)
    P = p - n*tief + np.outer(u*l, r) + np.outer(u**2*krumm*l, a); V, T, C = _rohr(P, d*np.sqrt(np.clip(1 - u**1.7, .02, 1)), hexc('#5a3d2c'), 6, hexc(farbe)); h.dazu(V, T, C, w, M, kante=.35)

def auge(h, x, y, r=.08, iris='#a8b060', weiss='#d9cfa4', vor=.35, blick=(0, 0), lid='#3a2024', schlitz=False):
    """Kleines Auge, das in der Haut sitzt, mit nassem Lidrand."""
    p, n, w, M = h.punkt(x, y); z = n*[.5, .6, 1.]; z /= np.linalg.norm(z); a, b = _basis(z); c = p - n*r*(1 - vor); g = z + a*blick[0] + b*blick[1]; g /= np.linalg.norm(g); a, b = _basis(g); V = []; T = []; C = []
    ring = [(0, '#070506'), (.20, '#070506'), (.20, iris), (.46, iris), (.46, '#1a1410'), (.52, '#1a1410'), (.52, weiss)] + [(q, weiss) for q in np.linspace(.62, 1.75, 8)]; m = 18
    for q, f in ring:
        for i in range(m):
            t = 2*np.pi*i/m; e = .35 if schlitz and q <= .2 else 1; V.append(c + r*(np.sin(q)*np.cos(t)*e*a + np.sin(q)*np.sin(t)*b*(1.6 if schlitz and q <= .2 else 1) + np.cos(q)*g)); C.append(hexc(f))
    for q in range(len(ring) - 1):
        for i in range(m): j, k = q*m + i, q*m + (i+1) % m; T += [(j, j+m, k), (k, j+m, k+m)]
    V = np.array(V); h.dazu(V, T, np.array(C), w, M, (V - c)/r, art='auge', kante=.4)
    a, b = _basis(n); K = [p + n*.012 + r*1.02*(np.cos(t)*a*1.15 + np.sin(t)*b*.92) for t in np.linspace(0, 2*np.pi, 20)]; V, T, C = _rohr(K, r*.20, hexc(lid)); h.dazu(V, T, C, w, M, kante=.3)

def beule(h, x, y, r=.07, farbe='#a08a78', kuppe='#d8c98a', hoch=.75):
    """Eiterbeule: gespannte Haut, gelbliche Kuppe, dunkler Hof."""
    p, n, w, M = h.punkt(x, y); a, b = _basis(n); V = []; T = []; C = []; m, k = 14, 7; hof = hexc('#5a2f33')
    for i in range(k):
        q = i/(k-1)
        for j in range(m):
            t = 2*np.pi*j/m; rr = r*np.cos(q*np.pi/2)**.8*(1 + .12*np.sin(3*t + x*40)); V.append(p + rr*(np.cos(t)*a + np.sin(t)*b) + n*(np.sin(q*np.pi/2)*r*hoch - .012))
            C.append(hof*(1-min(1, q*3)) + hexc(farbe)*min(1, q*3) if q < .5 else hexc(farbe)*(1 - (q-.5)*2) + hexc(kuppe)*(q-.5)*2)
    for i in range(k - 1):
        for j in range(m): A, B = i*m + j, i*m + (j+1) % m; T += [(A, B, A+m), (B, B+m, A+m)]
    h.dazu(np.array(V), np.array(T), np.array(C), w, M, kante=.35)

def loch(h, x, y, r=.035, rand='#8f7a68', innen='#0a0506', auge_=None):
    """Loch in der Haut mit wulstigem Rand; auge_ = Irisfarbe: etwas schaut heraus."""
    p, n, w, M = h.punkt(x, y); a, b = _basis(n); m = 14; el = 1 + .3*np.sin(x*97)
    V = [p + n*.004] + [p + n*.006 + r*(np.cos(t)*a*el + np.sin(t)*b) for t in np.linspace(0, 2*np.pi, m, endpoint=False)]; h.dazu(np.array(V), np.array([(0, 1 + j, 1 + (j+1) % m) for j in range(m)]), hexc(innen), w, M, np.tile(n, (m+1, 1)), kante=0)
    K = [p + n*.012 + r*(np.cos(t)*a*el + np.sin(t)*b) for t in np.linspace(0, 2*np.pi, 16)]; V, T, C = _rohr(K, r*.30, hexc(rand)); h.dazu(V, T, C, w, M, kante=.3)
    if auge_: auge(h, x, y, r*.72, auge_, vor=.15, lid=innen)

def faden(h, von, nach, r=.010, farbe='#b9b48a', durch=.10, haengt=None):
    """Zaeher Schleimfaden zwischen zwei Hautpunkten (folgt der Mimik) oder frei haengend (haengt = Laenge)."""
    p, n, w, M = h.punkt(*von); u = np.linspace(0, 1, 9)
    if haengt: P = p + n*.03 + np.outer(u*haengt, [0, -1, 0]) + np.outer(np.sin(u*3)*.02, [1, 0, 0]); V, T, C = _rohr(P, r*(.6 + .5*u**4*2.2), hexc(farbe)); h.dazu(V, T, C, w, M, kante=.15); return
    q, n2, w2, M2 = h.punkt(*nach); P = p + np.outer(u, q - p) + np.outer(np.sin(u*np.pi), n*.05 - np.array([0, durch, 0])); V, T, C = _rohr(P, r*(1.5 - np.sin(u*np.pi)), hexc(farbe)); m = 6; t = np.r_[np.repeat(u, m), 1][:, None]
    h.f.dazu('ekelstoff', Teil(V, T, C, w*(1-t) + w2*t, {k: M[k]*(1-t) + M2[k]*t for k in M if max(np.abs(M[k]).max(), np.abs(M2[k]).max()) > 1e-4}, art='stoff', kante=.15))

def lappen(h, P, l=.4, breit=.12, farbe='#8a7a6c'):
    """Haut, die sich geloest hat und herunterhaengt."""
    p, n, w, M = h.punkt(*P); a, _ = _basis(n); u = np.linspace(0, 1, 8); V = []; T = []; C = []
    for i, q in enumerate(u):
        for s_, z in ((-1, 0), (-.4, .02), (.4, .025), (1, 0)): V.append(p + n*(.01 + .06*np.sin(q*2.6)) + a*s_*breit/2*(1 - .75*q**2)*(1 + .2*np.sin(q*9)) + n*z + np.array([.02*np.sin(q*5), -l*q, 0])); C.append(hexc(farbe)*(1 - .45*q) + hexc('#4a2428')*.45*q)
    for i in range(7):
        for j in range(3): A = i*4 + j; T += [(A, A+1, A+4), (A+1, A+5, A+4), (A, A+4, A+1), (A+1, A+4, A+5)]
    h.dazu(np.array(V), np.array(T), np.array(C), w, M, np.tile(n, (len(V), 1)), kante=.6)

def ader(f, P, rng, d=.014, farbe='#2c1a2a', aeste=3):
    P = [np.array(q, float) for q in P]; f.st.strich([tuple(q) for q in P], d, farbe, 20, 'ende')
    for _ in range(aeste):
        i = rng.integers(0, len(P) - 1); a = P[i]*.5 + P[i+1]*.5; r = P[i+1] - P[i]; r = np.array([r[0]*.5 - r[1]*rng.choice([-.8, .8]), r[1]*.5 + r[0]*rng.choice([-.8, .8])]); f.st.strich([tuple(a), tuple(a + r*.5 + rng.normal(0, .012, 2)), tuple(a + r*.95)], d*.6, farbe, 10, 'ende')

def spalt(h, P, breit=.10, zaehne=14, rng=None, farbe='#1a0508', rand='#6a2a2c', l=.11):
    """Aufgerissener Spalt mit Zaehnen an beiden Raendern (Maul bis zum Ohr, zweiter Mund am Hals ...)."""
    f = h.f; K = kurve(P, 26); g = np.gradient(K, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); q = np.stack([-g[:, 1], g[:, 0]], 1); t = np.linspace(0, 1, 26); b = breit/2*np.sin(np.pi*np.clip(t*.94 + .06, 0, 1))**.55*(1 + .15*np.sin(t*21)); o, u = K + q*b[:, None], K - q*b[:, None]
    f.st.strich([tuple(x) for x in K], breit*1.05, farbe, 30, 'mitte', heben=.010)
    for S in (o, u): f.st.strich([tuple(x) for x in S[::5]] + [tuple(S[-1])], .030, rand, 34, 'voll', heben=.018)
    for i in range(zaehne):
        k = 1 + int((i + .5)*23/zaehne); S, v = (o, -1) if i % 2 else (u, 1); x, y = S[k]; r = q[k]*v; zahn(h, x, y, (r[0] + rng.normal(0, .25), r[1], .35 + rng.uniform(-.1, .2)), l*rng.uniform(.6, 1.25)*min(1, breit/.10), .020*rng.uniform(.8, 1.4), rng.choice(['#c9b98a', '#a8925e', '#d6cba6']), .015, rng.uniform(-.4, .4))

def kiefer_haengt(f, a=.3):
    """Unterkiefer haengt dauerhaft offen (Haut und Zaehne gemeinsam)."""
    f.V = f.V + f.M['kiefer']*a
    for t in f.teile.get('mund', []):
        if 'kiefer' in t.M: t.V = t.V + t.M['kiefer']*a

def _komp(t):
    """zusammenhaengende Stuecke eines Teils (einzelne Zaehne)"""
    w = np.arange(len(t.V))
    def wu(i):
        while w[i] != i: w[i] = w[w[i]]; i = w[i]
        return i
    for a, b, c in np.asarray(t.T): a, b, c = wu(a), wu(b), wu(c); w[b] = a; w[wu(c)] = a
    w = np.array([wu(i) for i in range(len(w))]); return [np.where(w == r)[0] for r in np.unique(w[np.asarray(t.T)])]

def nagel(p, runter, aus, br, la, kr=.30, haken=.16, rng=None, bett='#e08f8c', platte='#e9b3a8', ende='#efe6c8'):
    """Fingernagel als Zahn: gewoelbte Platte mit Nagelbett, hellem Halbmond und freiem Rand. p = Wurzel, runter = Wuchsrichtung, aus = nach vorn. Rueckgabe V, T, C"""
    runter = np.array(runter, float); runter /= np.linalg.norm(runter); aus = np.array(aus, float); aus -= runter*(aus @ runter); aus /= np.linalg.norm(aus); q = np.cross(runter, aus); nx, ny = 9, 15; V = []; T = []; C = []
    for seite in (1, 0):
        for j in range(ny):
            v = j/(ny - 1)
            for i in range(nx):
                x = i/(nx - 1)*2 - 1; e = 1 - .10*(1 - v)**2 - .10*max(0, (v - .8)/.2)**2; y = v - (.075*x*x if v > .8 else 0)*((v - .8)/.2); V.append(p + q*x*br/2*e + runter*la*y + aus*(br*kr*(1 - x*x) - haken*la*v*v + (0 if seite else -.10*br)))
                mond = y < .30 - .13*x*x; c = hexc('#f8ece6') if mond else hexc(platte)*(1 - max(0, y - .3)*.25) + hexc('#d98a84')*max(0, y - .3)*.25
                if y < .07 + .05*x*x: c = hexc(bett)
                if y > .80 + .05*x*x: c = hexc(ende)
                if abs(x) > .93: c = c*.72
                C.append(c if seite else c*.45)
    n = nx*ny
    for s_ in (0, 1):
        for j in range(ny - 1):
            for i in range(nx - 1): a = s_*n + j*nx + i; f_ = [(a, a + nx, a + 1), (a + 1, a + nx, a + nx + 1)]; T += f_ if s_ else [t[::-1] for t in f_]
    m = 9; o = len(V)   # wulstiges Nagelbett um die Wurzel
    P = [p + q*br*.60*np.sin(a) + runter*la*(.13*np.sin(a)**2 - .03) + aus*(br*kr*(np.cos(a)*.5 + .5) - .01*br) for a in np.linspace(-1.5, 1.5, m)]; v2, t2, c2 = _rohr(np.array(P), br*.17*np.sin(np.linspace(.35, np.pi - .35, m))**.6, hexc(bett)); return np.vstack([V, v2]), np.vstack([T, np.asarray(t2) + o]), np.vstack([C, c2])

def kuppe(p, r, richt, oben, l, farbe='#e6bda8', nagelf='#efd2c6'):
    """Fingerkuppe mit kleinem Nagel, blass. Rueckgabe V, T, C"""
    z = np.array(richt, float); z /= np.linalg.norm(z); b = np.array(oben, float); b -= z*(b @ z); b /= np.linalg.norm(b); a = np.cross(b, z); V = []; T = []; C = []; m, k = 14, 9
    for i in range(k):
        u = i/(k - 1); y = l*min(1, u*1.8) if u < .55 else l + r*1.05*np.sin((u - .55)/.45*np.pi/2); rr = r*(1 - .06*np.sin(u*9)) if u < .55 else r*max(.02, np.cos((u - .55)/.45*np.pi/2))
        for j in range(m): t = 2*np.pi*j/m; V.append(p + z*y + rr*(np.cos(t)*a + np.sin(t)*b*.88)); C.append(hexc(farbe)*(.45 + .55*min(1, u*2.2)) + np.array([.05, -.02, -.02])*(u > .7))
    for i in range(k - 1):
        for j in range(m): A, B = i*m + j, i*m + (j + 1) % m; T += [(A, B, A + m), (B, B + m, A + m)]
    o = len(V); nx, ny = 5, 6
    for j in range(ny):
        for i in range(nx): x = i/(nx - 1)*2 - 1; v = j/(ny - 1); V.append(p + z*(l*.72 + v*(l*.28 + r*.92)) + a*x*r*.62*(1 - .25*(v > .9)) + b*(r*(.98 - .34*x*x) - r*.40*v*v)); C.append(hexc(nagelf)*(1.08 if v < .25 else 1) if v < .9 else hexc('#f3ead2'))
    for j in range(ny - 1):
        for i in range(nx - 1): q = o + j*nx + i; T += [(q, q + 1, q + nx), (q + 1, q + nx + 1, q + nx)]
    return np.array(V), np.array(T), np.clip(np.array(C), 0, 1)

def _weich(v, t, r):
    n = normalen(v, np.asarray(t)); n = .35*n + .65*np.asarray(r); return n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)

def naegelmaul(f, rng):
    """Statt Zaehnen zwei Reihen gewoelbter Fingernaegel im eigenen Nagelbett, statt der Zunge dicht gedraengte Fingerkuppen, eine drueckt die Wange von innen aus. Kein Blut."""
    mu = f.teile['mund']; t = mu[0]; zunge = mu[-1]; k = f.ks; K = _komp(t); V = np.asarray(t.V); mz = V[:, 2].max(); st = {n: m for n, m in t.M.items()}; neu = []
    K = sorted(K, key=lambda i: V[i, 0].mean()); un_ = [np.abs(st['kiefer'][i]).max() > 1e-6 for i in K]; reihen = [[k_ for k_, u_ in zip(K, un_) if u_ == w_] for w_ in (False, True)]
    for lage in (1, 0):
        for idx in [np.concatenate(R[i:i + 2]) for R in reihen for i in range(lage, len(R) - 1, 2)]:   # ein Nagel ist so breit wie anderthalb Zaehne, das liest sich als Nagel
            q = V[idx]; m = q.mean(0); unten = np.abs(st['kiefer'][idx]).max() > 1e-6; r = np.array([m[0], 0, m[2] - (mz - .30*k[2])]); r /= max(np.linalg.norm(r), 1e-6); tg = np.array([r[2], 0, -r[0]]); br = np.ptp(q @ tg); ho = np.ptp(q[:, 1]); d = 1 if unten else -1
            if m[2] < mz - .34*k[2]: continue
            br = br*(.97 if not lage else .85); la = ho*(rng.uniform(1.30, 1.95) if not lage else rng.uniform(1.5, 2.0)); w = np.array([m[0], q[:, 1].min() if unten else q[:, 1].max(), m[2]]) + r*(-.030*k[2] - lage*.055*k[2]) + tg*(lage*br*.5) + np.array([0, d*ho*(.12 if unten else .26), 0])
            v, tt, c = nagel(w, np.array([0, d, 0]) + tg*rng.normal(0, .13 + .05*lage) + r*rng.uniform(-.03, .07), r, br, la, rng=rng); c = c*(1 if not lage else .58)*rng.uniform(.86, 1.04)*np.array([1, .95, .84])
            if unten: A = np.c_[V, np.ones(len(V))]; un = np.abs(st['kiefer']).max(1) > 1e-6; M = {n: np.c_[v, np.ones(len(v))] @ np.linalg.lstsq(A[un], x[un], rcond=None)[0] for n, x in st.items()}
            else: M = {}
            neu.append(Teil(v, tt, np.clip(c, 0, 1), np.tile(f.nur('Head'), (len(v), 1)), M, N=_weich(v, tt, r), kante=.55))
    Z = np.asarray(zunge.V); vo = Z[:, 2].max(); A = np.c_[Z, np.ones(len(Z))]; X = {n: np.linalg.lstsq(A, x, rcond=None)[0] for n, x in zunge.M.items()}; top = Z[:, 1].max(); bx = np.ptp(Z[:, 0])/2
    for reihe, (n, z, y) in enumerate(((6, -.05, -.030), (5, -.13, .035), (4, -.22, .085))):
        for i in range(n):
            x = (i - (n - 1)/2)/(n/2)*bx*.92; p = np.array([x, top + y*k[1] - .035*k[1]*abs(x/bx)**2, vo + z*k[2] - .10*k[2]*(x/bx)**2]); v, tt, c = kuppe(p, rng.uniform(.040, .050)*k[0], (x*.8 + rng.normal(0, .10), rng.uniform(.05, .35), 1), (rng.normal(0, .35), 1, -.1), rng.uniform(.07, .12)*k[2]); M = {q: np.c_[v, np.ones(len(v))] @ B for q, B in X.items()}; neu.append(Teil(v, tt, c*(1 - .14*reihe), np.tile(f.nur('Head'), (len(v), 1)), M, kante=.4))
    f.teile['mund'] = [mu[1]] + neu if len(mu) > 2 else neu

def wangenfinger(f, a=(.31, 6.76), b=(.50, 6.93), r=.058, hoch=.105):
    """Eine Fingerkuppe drueckt die Wange von innen nach aussen"""
    k = f.masst() if hasattr(f, 'masst') else 1; h = Haft(f); pa, na, *_ = h.punkt(*a); pb, nb, *_ = h.punkt(*b); d = pb - pa; L = np.linalg.norm(d); u = np.clip((f.V - pa) @ d/L**2, 0, 1); q = f.V - pa - u[:, None]*d; e = np.linalg.norm(q, axis=1); s = np.where(f.V[:, 0] > 0, 1, 0)*np.exp(-(e/(r*1.25))**4); f.V = f.V + (na*(1 - u[:, None]) + nb*u[:, None])*(hoch*s*(.50 + .50*u + .10*np.cos(u*11)))[:, None]
    h = Haft(f); q = np.array([-(b[1] - a[1]), b[0] - a[0]]); q /= np.linalg.norm(q); e = np.array(b, float) - a; e /= np.linalg.norm(e); U = [(-2.4, 1), (-1.6, 1.0), (-.8, 1.0), (0, 1.02)]; W = [np.array(b) + r*1.04*(x*e + y*q*(.80 + .10*x/2.4 + .1)) for x, y in U] + [np.array(b) + 1.04*r*(np.cos(t)*e + np.sin(t)*q*.94) for t in np.linspace(1.3, -1.3, 9)] + [np.array(b) + r*1.04*(x*e - y*q*(.80 + .10*x/2.4 + .1)) for x, y in U[::-1]]   # Falte rings um den Finger unter der Haut
    for P, d, c in ((W, .0085, '#9c5647'),):
        X = [h.punkt(*x) for x in P]; V, T, C = _rohr(np.array([x[0] + x[1]*.002 for x in X]), d*np.sin(np.linspace(.2, np.pi - .2, len(X)))**.7, hexc(c), 6); w = np.repeat(np.arange(len(X)), 6)
        if len(V) != len(w): w = np.minimum(np.arange(len(V))//6, len(X) - 1)
        f.dazu('ekelstoff', Teil(V, T, C, np.array([X[i][2] for i in w]), {n: np.array([X[i][3][n] for i in w]) for n in X[0][3]}, art='stoff', kante=.0))

def ekel(f, art='maul', seed=0):
    rng = np.random.default_rng(seed)
    if art == 'naegel': wangenfinger(f); naegelmaul(f, rng); return f   # Fingernaegel statt Zaehne, Fingerkuppen statt Zunge
    h = Haft(f)
    if art == 'maul':        # Maul bis hinter die Wangen aufgerissen, Zaehne kreuz und quer, Schleim
        kiefer_haengt(f, .55)
        for s_ in (1, -1):
            spalt(h, [(.25*s_, 6.61), (.38*s_, 6.69), (.50*s_, 6.86), (.585*s_, 7.06)], .20, 17, rng, l=.17)
            faden(h, (.36*s_, 6.73), (.38*s_, 6.60)); faden(h, (.46*s_, 6.86), (.49*s_, 6.74), .008); faden(h, (.42*s_, 6.62), None, .011, haengt=.42 if s_ > 0 else .28)
        for i in range(9): x = -.20 + .05*i; zahn(h, x, 6.66 + rng.uniform(0, .05), (rng.normal(0, .25), -1, .35), rng.uniform(.14, .30), .024, '#b8a676', krumm=rng.uniform(-.3, .3))
        for i in range(8): x = -.17 + .048*i; zahn(h, x, 6.53 - rng.uniform(0, .05), (rng.normal(0, .25), 1, .40), rng.uniform(.12, .26), .023, '#a8925e', krumm=rng.uniform(-.3, .3))
        for s_ in (1, -1): ader(f, [(.30*s_, 7.75), (.36*s_, 7.95), (.30*s_, 8.1)], rng); ader(f, [(.15*s_, 7.12), (.24*s_, 6.98), (.22*s_, 6.86)], rng)
    elif art == 'augenlos':  # Augen zugewachsen: Haut spannt sich darueber, dafuer Zaehne aus der Stirn-Naht
        for x in ('l', 'r'):
            for q in ('lid_', 'auf_', 'kneif_'):
                if q + x in f.M:
                    if q == 'lid_': f.V = f.V + f.M[q + x]*1.0
                    f.M[q + x] = f.M[q + x]*0
        for q in ('blinzeln', 'weit', 'schmal'): f.M[q] = f.M[q]*0
        f.teile.pop('augen', None)
        for s_ in (1, -1):
            for i in range(6): x = (.17 + .062*i)*s_; f.st.strich([(x, 7.40 - rng.uniform(0, .03)), (x + .01*s_, 7.27), (x - .004, 7.15 + rng.uniform(0, .03))], .012, '#3a2428', 12, 'mitte')
            f.st.strich([(.16*s_, 7.275), (.30*s_, 7.255), (.47*s_, 7.27)], .020, '#4a1c24', 20, 'mitte'); ader(f, [(.32*s_, 7.18), (.36*s_, 6.98), (.32*s_, 6.80), (.37*s_, 6.62)], rng, .016, '#171013', 4)
            faden(h, (.24*s_, 7.22), None, .012, '#4a4438', haengt=.34); faden(h, (.38*s_, 7.21), None, .010, '#4a4438', haengt=.22)
        spalt(h, [(-.015, 7.52), (.02, 7.68), (-.015, 7.84), (.012, 8.05)], .26, 21, rng, l=.17); lappen(h, (.44, 6.72), .42, .16, '#7d7a72'); lappen(h, (-.40, 6.52), .30, .12, '#7d7a72')
    elif art == 'loecher':   # Loecher wie ein Wespennest, aus manchen schaut etwas
        kiefer_haengt(f, .25)
        for cx, cy, n, rr, hell in ((.40, 6.88, 19, .30, 4), (-.26, 7.80, 17, .30, 3), (-.42, 6.74, 10, .20, 2)):
            P = []
            for _ in range(1500):
                a, q = rng.uniform(0, 6.3), rng.uniform(0, 1)**.5*rr; p = np.array([cx + np.cos(a)*q, cy + np.sin(a)*q*.95]); r = rng.uniform(.030, .072)*(1.2 - q/rr*.6)
                if all(np.hypot(*(p - o)) > (r + s)*1.25 for o, s in P) and not (.14 < abs(p[0]) < .50 and 7.13 < p[1] < 7.46): P.append((p, r))
                if len(P) == n: break
            for i, (p, r) in enumerate(P): loch(h, p[0], p[1], r, '#8a7c6c', auge_='#c8c060' if r > .040 and i % 2 == 0 and hell else None)
        faden(h, (.34, 6.78), None, .012, '#8a8458', haengt=.36); faden(h, (-.40, 6.66), None, .010, '#8a8458', haengt=.24)
        for i in range(7): zahn(h, -.21 + .07*i, 6.57, (rng.normal(0, .3), 1, .5), rng.uniform(.08, .20), .026, '#a89a6a', krumm=rng.uniform(-.5, .5))
    elif art == 'beulen':    # viele falsche Augen, Beulen, Zaehne ausserhalb des Mundes
        for x, y, r in ((-.07, 7.74, .150), (.23, 7.86, .095), (.50, 6.99, .105), (-.49, 7.00, .075), (-.36, 7.72, .070), (.12, 8.04, .055), (.45, 7.63, .050), (-.22, 7.98, .045)): auge(h, x, y, r, rng.choice(['#9aa04a', '#b89a3a', '#8a5a3a']), blick=tuple(rng.uniform(-.35, .35, 2)))
        for x, y, r in ((.37, 6.80, .125), (.48, 6.66, .075), (.27, 6.76, .050), (-.40, 6.77, .145), (-.27, 6.88, .060), (-.52, 6.62, .070), (-.24, 7.86, .055), (.36, 8.02, .06), (.13, 6.29, .085), (-.15, 6.33, .060), (.05, 7.08, .045), (.02, 6.36, .04), (.44, 6.90, .05), (-.44, 6.92, .05)): beule(h, x, y, r, '#94806e')
        for i in range(12): a = i/12*2*np.pi; zahn(h, .31*np.cos(a), 6.60 + .125*np.sin(a), (np.cos(a)*.5 + rng.normal(0, .3), np.sin(a), .5), rng.uniform(.12, .26), .025, '#c2b27c', krumm=rng.uniform(-.5, .5))
        faden(h, (.18, 6.50), None, .012, haengt=.46); faden(h, (-.10, 6.49), None, .010, haengt=.30)
    elif art == 'halb':      # eine Haelfte noch Mensch, die andere zerlaufen: Wange offen, Zahnreihe liegt frei, kleine Augen wachsen nach
        kiefer_haengt(f, .18); spalt(h, [(-.24, 6.61), (-.36, 6.66), (-.47, 6.79), (-.54, 7.0)], .24, 17, rng, l=.15); faden(h, (-.36, 6.71), (-.38, 6.58)); faden(h, (-.46, 6.82), (-.47, 6.70), .008); faden(h, (-.40, 6.56), None, .012, haengt=.44)
        for x, y, r in ((-.40, 7.66, .100), (-.57, 7.14, .070), (-.28, 7.86, .055), (-.20, 7.10, .050)): auge(h, x, y, r, '#5f8fae', blick=tuple(rng.uniform(-.3, .3, 2)))
        lappen(h, (-.33, 7.13), .30, .13, '#8f877a'); lappen(h, (-.50, 6.62), .34, .11, '#8f877a')
        for P in ([(-.12, 7.62), (-.20, 7.80), (-.14, 7.98)], [(-.10, 7.10), (-.20, 6.94), (-.17, 6.78)], [(-.02, 6.42), (-.10, 6.32), (-.06, 6.2)]): ader(f, P, rng, .016, '#1c1118', 4)
