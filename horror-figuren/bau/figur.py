"""Setzt eine komplette Figur zusammen: Haut, Augen, Zaehne, Tuschestriche, Haare, Kleidung, Requisiten."""
import re, numpy as np
from mensch import *
import mensch as m

EXPR = 'expression/units/caucasian/'
MIMIK = {
    'blinzeln': {'eye-left-closure': 1, 'eye-right-closure': 1},
    'weit': {'eye-left-opened-up': 1.7, 'eye-right-opened-up': 1.7},
    'schmal': {'eye-left-slit': 1, 'eye-right-slit': 1},
    'brauen_hoch': {'eyebrows-left-up': 1, 'eyebrows-right-up': 1},
    'angst': {'eyebrows-left-inner-up': 1.4, 'eyebrows-right-inner-up': 1.4},
    'wut': {'eyebrows-left-down': 1.3, 'eyebrows-right-down': 1.3, 'nose-compression': .7},
    'grinsen': {'mouth-corner-puller': 1.7, 'mouth-retraction': .8},
    'zaehne': {'mouth-upward-retraction': .55, 'mouth-depression': .5, 'mouth-parling': 1.6, 'mouth-eversion': .4},
    'offen': {'mouth-open': .6},
    'schrei': {'mouth-open': 1.35, 'mouth-pursing': .35, 'mouth-depression': .4},
    'traurig': {'mouth-depression': 1.2, 'mouth-elevation': .5},
}
# Einzelne Gesichtsmuskeln fuer web/mimik.js. Dateiname mit * = linke und rechte Datei, mit Endung |: Form wird in der Mitte geteilt -> _l und _r
MUSKELN = {
    'lid*': {'eye-*-closure': 1.28}, 'auf*': {'eye-*-opened-up': 1}, 'kneif*': {'eye-*-slit': 1},
    'b_innen*': {'eyebrows-*-inner-up': 1}, 'b_aussen*': {'eyebrows-*-extern-up': 1}, 'b_hoch*': {'eyebrows-*-up': 1}, 'b_runter*': {'eyebrows-*-down': 1},
    'n_blaeh*': {'nose-*-dilatation': 1}, 'n_hoch*': {'nose-*-elevation': 1}, 'n_kraus': {'nose-compression': 1},
    'laecheln|': {'mouth-corner-puller': 1}, 'breit|': {'mouth-retraction': 1}, 'ecke_runter|': {'mouth-depression-retraction': 1}, 'oberlippe|': {'mouth-upward-retraction': 1},
    'unterlippe': {'mouth-depression': 1}, 'kinn_hoch': {'mouth-elevation': 1}, 'spalt': {'mouth-parling': 1}, 'press': {'mouth-compression': 1}, 'spitz': {'mouth-pursing': 1},
    'vor': {'mouth-protusion': 1}, 'stuelp': {'mouth-eversion': 1}, 'kiefer': {'mouth-open': 1}, 'hals': {'neck-platysma': 1},
}
def muskeln():
    x = base()[0][:, 0]; li = 1/(1 + np.exp(-x/.07)); out = {}
    for k, v in MUSKELN.items():
        if '*' in k:
            for a, b in (('_l', 'left'), ('_r', 'right')): out[k.replace('*', a)] = sum(w*target(EXPR + e.replace('*', b)) for e, w in v.items())
        elif '|' in k:
            d = sum(w*target(EXPR + e) for e, w in v.items()); out[k.replace('|', '_l')] = d*li[:, None]; out[k.replace('|', '_r')] = d*(1 - li)[:, None]
        else: out[k] = sum(w*target(EXPR + e) for e, w in v.items())
    # Brauen, Wangen: eigene Verschiebungen dazu, damit man das Gefuehl auch auf dem Handy liest
    V = base()[0]; W = weights(); vorn = (V[:, 2] > .55)*W[1][:, W[0].index('mixamorig:Head')]
    def beule(cx, cy, rx, ry, d): q = np.exp(-(((V[:, 0]-cx)/rx)**2 + ((V[:, 1]-cy)/ry)**2)*1.2)*vorn; return q[:, None]*np.array(d)
    for a, g in (('_l', 1), ('_r', -1)):
        out['b_innen'+a] += beule(.17*g, 7.61, .17, .15, (.008*g, .062, 0)); out['b_aussen'+a] += beule(.45*g, 7.60, .16, .13, (0, .085, 0))
        out['b_hoch'+a] += beule(.29*g, 7.61, .30, .15, (0, .095, 0)); out['b_runter'+a] += beule(.13*g, 7.56, .16, .11, (-.030*g, -.075, .012))
        out['laecheln'+a] += beule(.44*g, 6.98, .20, .16, (.01*g, .045, .05))
    out['kiefer'] = out['kiefer'] + beule(0, 6.28, .42, .24, (0, -.13, 0)); out['traene'] = np.zeros_like(V); out['schminke'] = np.zeros_like(V)
    return out

@lru_cache(None)
def koerper():
    V, UV, F, FT, G = base(); return dreiecke([f for f, g in zip(F, G) if g == 'body'])

@lru_cache(None)
def frontdreiecke():
    """Gesichtsdreiecke der neutralen Grundform, fuer Striche auf der Haut."""
    V = base()[0]; T = koerper(); c = V[T].mean(1)
    n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    return T[(c[:, 1] > 5.2) & (n[:, 2] > 1e-7) & (c[:, 2] > .2)]

def anheften(P):
    """2D-Punkte (x,y) im Grundgesicht -> (Dreieck, Anteile), damit Striche jeder Verformung folgen."""
    V = base()[0]; T = frontdreiecke(); a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    d = (b[:, 0]-a[:, 0])*(c[:, 1]-a[:, 1]) - (c[:, 0]-a[:, 0])*(b[:, 1]-a[:, 1]); I = []; B = []
    for x, y in P:
        u = ((x-a[:, 0])*(c[:, 1]-a[:, 1]) - (c[:, 0]-a[:, 0])*(y-a[:, 1]))/np.where(abs(d) < 1e-12, 1e-12, d)
        v = ((b[:, 0]-a[:, 0])*(y-a[:, 1]) - (x-a[:, 0])*(b[:, 1]-a[:, 1]))/np.where(abs(d) < 1e-12, 1e-12, d)
        w = np.stack([1-u-v, u, v], 1); z = a[:, 2]*w[:, 0] + b[:, 2]*w[:, 1] + c[:, 2]*w[:, 2]
        k = np.argmax(np.where(w.min(1) >= -1e-6, z, -1e3 + w.min(1)*10)); I.append(T[k]); B.append(w[k])
    return np.array(I), np.array(B)

def kurve(P, n):
    """Catmull-Rom durch die Punkte."""
    P = np.array(P, float); Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); t = np.linspace(0, len(P)-1-1e-9, n); i = t.astype(int); u = (t-i)[:, None]
    a, b, c, d = Q[i], Q[i+1], Q[i+2], Q[i+3]
    return .5*(2*b + (c-a)*u + (2*a-5*b+4*c-d)*u**2 + (3*b-a-3*c+d)*u**3)

def nagelplatte(P, N, W, q, farbe, rand):
    """Ein Nagel als glatte, leicht gewoelbte Platte mit ovalem Rand (das grobe Hautnetz ergaebe eine gezackte Umrisslinie). P, N, W, q: Hautpunkte unter dem Nagel, q = Lage 0 (Nagelbett)..1 (Spitze)."""
    m = P.mean(0); n = N.mean(0); n /= np.linalg.norm(n); d = (P - m).T @ (q - q.mean()); d -= n*(d @ n); d /= np.linalg.norm(d); b = np.cross(d, n)
    X = np.stack([(P - m) @ b, (P - m) @ d, (P - m) @ n], 1); lo, hi = np.percentile(X[:, :2], [4, 96], 0); mi, r = (lo + hi)/2, (hi - lo)/2*1.04
    f = lambda x, y: np.stack([x*0 + 1, x, y, x*x, x*y, y*y], 1); K = np.linalg.lstsq(f(X[:, 0], X[:, 1]), X[:, 2], rcond=None)[0]; hub = np.clip((X[:, 2] - f(X[:, 0], X[:, 1]) @ K).max(), .002, .008) + .003
    R = np.array([0, .3, .55, .72, .84, .93, 1., 1.05]); w = np.linspace(0, 2*np.pi, 28, endpoint=False); V, C, G = [], [], []
    for i, k in enumerate(R):
        for a in w[:1] if i == 0 else w:
            u, v = np.cos(a), np.sin(a); ex = 2/(2.7 if v > 0 else 3.1); x = np.sign(u)*abs(u)**ex*k; y = np.sign(v)*abs(v)**ex*k; px, py = mi + r*[x, y]
            z = float((f(np.array([px]), np.array([py])) @ K)[0]) + hub - (.016 if i == len(R) - 1 else .003*k**4); V.append(m + b*px + d*py + n*z)
            g = np.array([px, py]); gx = K[1] + 2*K[3]*g[0] + K[4]*g[1]; gy = K[2] + K[4]*g[0] + 2*K[5]*g[1]; t = n - b*gx - d*gy; G.append(t/np.linalg.norm(t))
            s = np.clip((y - (.74 - .16*x*x))/.05, 0, 1); C.append(farbe*(1 - s) + rand*s)
    A = len(w); T = [(0, 1 + j, 1 + (j + 1) % A) for j in range(A)]
    for i in range(1, len(R) - 1):
        o, p = 1 + (i - 1)*A, 1 + i*A
        for j in range(A): k = (j + 1) % A; T += [(o + j, p + j, p + k), (o + j, p + k, o + k)]
    V, T = np.array(V), np.array(T); q0 = np.cross(V[T[0][1]] - V[T[0][0]], V[T[0][2]] - V[T[0][0]])
    if q0 @ n < 0: T = T[:, ::-1]
    g = 1/(((V[:, None] - P[None])**2).sum(2) + 1e-5); g /= g.sum(1, keepdims=True)
    return Teil(V, T, np.array(C), g @ W, N=np.array(G), kante=.6)

class Striche:
    """Sammelt Tuschestriche (Baender auf der Haut)."""
    def __init__(s): s.I = []; s.B = []; s.T = []; s.C = []; s.H = []; s.n = 0; s.G = []
    def strich(s, P, dicke=.012, farbe='#0b090c', n=None, form='mitte', beide=False, heben=.012, wachs=None):
        """wachs = {Muskel: Anteil}: der Strich ist in Ruhe unsichtbar und waechst mit dem Muskel. * wird zu l (x>0) oder r."""
        if beide: s.strich([(-x, y) for x, y in P], dicke, farbe, n, form, False, heben, wachs)
        n = n or max(8, 6*len(P)); K = kurve(P, n); t = np.linspace(0, 1, n)
        g = np.gradient(K, axis=0); g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9); q = np.stack([-g[:, 1], g[:, 0]], 1)
        w = {'mitte': np.sin(np.pi*np.clip(t, .02, .98))**.6, 'ende': (1-t)**.6*np.minimum(1, t*8+.3), 'anfang': t**.6*np.minimum(1, (1-t)*8+.3), 'voll': np.minimum(1, np.minimum(t, 1-t)*10+.5), 'braue': np.interp(t, [0, .06, .30, .62, 1], [.38, .72, 1., .74, .08])}[form]
        r = (dicke/2*w)[:, None]; E = np.vstack([K + q*r, K, K - q*r]); I, B = anheften(E); o = s.n
        if n <= 4 and np.ptp((base()[0][I][..., 2]*B).sum(1)) > .034: return   # Bartstoppel an der steilen Kieferkante wuerde zum Fleck
        if wachs: I2, B2 = I, B; I, B = anheften(np.vstack([K, K, K])); sd = 'l' if K[:, 0].mean() > 0 else 'r'; s.G.append((o, I2, B2, {k.replace('*', sd): v for k, v in wachs.items()}))
        s.I.append(I); s.B.append(B); s.C.append(np.tile(hexc(farbe), (3*n, 1))); s.H.append(np.full(3*n, heben)); s.n += 3*n
        for j in range(n-1):
            for k in (0, 1): a, b = o+k*n+j, o+(k+1)*n+j; s.T += [(a, b, a+1), (a+1, b, b+1)]
    def flaeche(s, P, farbe, heben=.008):
        """Gefuellte Flaeche (Faecher um den Mittelpunkt)."""
        K = kurve(P + [P[0]], 5*len(P)); c = K.mean(0); E = np.vstack([c, K, c + (K-c)*.5]); I, B = anheften(E); o = s.n; k = len(K)
        s.I.append(I); s.B.append(B); s.C.append(np.tile(hexc(farbe), (len(E), 1))); s.H.append(np.full(len(E), heben)); s.n += len(E)
        for j in range(k-1): a, b, c1, d = o+1+j, o+2+j, o+1+k+j, o+2+k+j; s.T += [(o, c1, d), (c1, a, d), (d, a, b)]
    def teil(s, V, N, W, M, skal):
        if not s.n: return None
        I, B, H = np.vstack(s.I), np.vstack(s.B)[..., None], np.concatenate(s.H)[:, None]; f = lambda X: (X[I]*B).sum(1)
        nn = f(N); nn /= np.linalg.norm(nn, axis=1, keepdims=True)
        P = f(V); MM = {k: f(v) for k, v in M.items()}
        for o, I2, B2, w in s.G:
            d = (V[I2]*B2[..., None]).sum(1) - P[o:o+len(I2)]
            for k, a in w.items(): MM[k][o:o+len(I2)] += d*a
        return Teil(P + nn*H*skal, s.T, np.vstack(s.C), f(W), MM, nn, 'tusche', 0)

# ------------------------------------------------------------------ Haare
class Kopfform:
    """Abstand der Kopfhaut vom Kopfmittelpunkt je Richtung (Azimut a: 0=vorn, 90=links; Hoehe e: 90=oben)."""
    def __init__(s, V, J, skal):
        T = koerper(); C = V[T].mean(1); hy = J['mixamorig:Head'][0][1]; T = T[C[:, 1] > hy - 1.2*skal]
        i = gruppe('helper-l-eye') + gruppe('helper-r-eye'); eye = V[i].mean(0); s.auge = eye
        s.c = np.array([0, eye[1] + .30*skal, eye[2] - .85*skal]); s.skal = skal
        s.A = np.radians(np.arange(0, 360, 6)); s.E = np.radians(np.arange(-90, 91, 6)); R = np.zeros((len(s.E), len(s.A)))
        a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; e1, e2 = b-a, c-a; tv = s.c - a; q = np.cross(tv, e1); f2 = (e2*q).sum(1)
        for i, e in enumerate(s.E):
            for j, z in enumerate(s.A):
                d = s.richt(z, e); p = np.cross(d, e2); det = (e1*p).sum(1); det = np.where(abs(det) < 1e-12, 1e-12, det)
                u = (tv*p).sum(1)/det; v = (q @ d)/det; t = f2/det; ok = (u >= -1e-6) & (v >= -1e-6) & (u+v <= 1+1e-6) & (t > 0)
                R[i, j] = np.max(t[ok]) if ok.any() else 1.
        # Ohren und Zacken glaetten
        for _ in range(2): R = .5*R + .125*(np.roll(R, 1, 1) + np.roll(R, -1, 1) + np.vstack([R[:1], R[:-1]]) + np.vstack([R[1:], R[-1:]]))
        s.R = R
    def richt(s, a, e): return np.array([np.sin(a)*np.cos(e), np.sin(e), np.cos(a)*np.cos(e)])
    def r(s, a, e):
        x = (a/np.radians(6)) % 60; y = np.clip((e + np.pi/2)/np.radians(6), 0, 30 - 1e-6); i, j = int(x), int(y); u, v = x-i, y-j; i2 = (i+1) % 60
        return (s.R[j, i]*(1-u) + s.R[j, i2]*u)*(1-v) + (s.R[j+1, i]*(1-u) + s.R[j+1, i2]*u)*v
    def p(s, a, e, off): return s.c + s.richt(a, e)*(s.r(a, e) + off*s.skal)

def haare(K, W1, o, seed=1):
    """o: laenge, pony, seite, hinten (Hoehenwinkel der Spitzen), lang (Fallhoehe), dicke, straehnen, scheitel, wild, farbe, strich"""
    rng = np.random.default_rng(seed); g = dict(pony=14, seite=-8, hinten=-42, lang=0, langvorn=0, dicke=.12, breite=17, wild=1., farbe='#16131a', strich='#000000', scheitel=0, reihen=3, licht=.0, stirn=36, glatze=False, luecke=0, weich=0, welle=0., schwung=0.); g.update(o)
    V = []; T = []; C = []; n0 = 0; S = K.skal; col = hexc(g['farbe']); col2 = col*.55; D = np.radians
    def ansatz(a):  # Haaransatz-Hoehe je Azimut
        d = abs((np.degrees(a) + 180) % 360 - 180); return np.interp(d, [0, 35, 58, 78, 100, 125, 180], [g['stirn'], g['stirn']-3, 14, 4, -8, -30, -40])
    # Haube
    na, ne = 60, 14; G = []
    for i in range(na):
        a = i*2*np.pi/na; e0 = ansatz(a)
        for j in range(ne + 1):
            e = D(e0 + (90 - e0)*j/ne); G.append(K.p(a, e, g['dicke']*.55*min(1, j/2.5 + .12)))
    G = np.array(G); V.append(G); C.append(np.tile(col, (len(G), 1)))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    n0 = len(G)
    def straehne(a0, e0, a1, e1, fall, b, dick, off, kr=0., spitz=.75):
        nonlocal n0
        k1 = 12; P = []; Nn = []; U = np.linspace(0, 1, k1)
        for u in U:
            a = a0 + (a1-a0)*u**.8; e = e0 + (e1-e0)*u; dd = off*np.sin(np.pi*min(1, u*.55 + .3))**.7 + .02
            P.append(K.p(a, e, dd)); Nn.append(K.richt(a, e))
        if fall > 0:
            p = P[-1].copy(); r = np.array([p[0]-K.c[0], 0, p[2]-K.c[2]]); r /= max(np.linalg.norm(r), 1e-6); k2 = int(6 + fall*3)
            for i in range(1, k2+1):
                u = i/k2; q = p + np.array([0, -fall*S*u, 0]) + r*S*(kr*np.sin(u*np.pi*.9)*.25 + .04*np.sin(u*7+a1*9)*g['wild'])
                if r[2] < .3: q[2] = min(q[2], K.c[2] + (r[2]*1.05)*S - .10*u*S) 
                P.append(q); Nn.append(r)
        P = np.array(P); Nn = np.array(Nn)
        if g['weich']:
            L0 = len(P); u0 = np.linspace(0, 1, L0); u1 = np.linspace(0, 1, 26); P = np.stack([np.interp(u1, u0, P[:, i]) for i in range(3)], 1); Nn = np.stack([np.interp(u1, u0, Nn[:, i]) for i in range(3)], 1); Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)
            for _ in range(3): P[1:-1] = .5*P[1:-1] + .25*(P[:-2] + P[2:]); Nn[1:-1] = .5*Nn[1:-1] + .25*(Nn[:-2] + Nn[2:])
            t0 = np.gradient(P, axis=0); t0 /= np.maximum(np.linalg.norm(t0, axis=1, keepdims=True), 1e-9); q0 = np.cross(t0, Nn); ln = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]/S; ph = rng.uniform(0, 6.28); am = g['welle']*S*np.clip(u1*1.6 - .25, 0, 1)
            P = P + q0*(am*np.sin(ln*7.5 + ph))[:, None] + Nn*(am*.55*(1 + np.cos(ln*7.5 + ph)))[:, None]
        L = len(P); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9)
        qv = np.cross(tg, Nn); qv /= np.maximum(np.linalg.norm(qv, axis=1, keepdims=True), 1e-9); u = np.linspace(0, 1, L)
        w = b*S*(np.minimum(1, .45 + u*2)*np.where(u < spitz, 1, np.sqrt(np.clip((1-u)/(1-spitz), 0, 1))) if not g['weich'] else np.minimum(1, .5 + u*1.6)*np.clip(1 - np.clip((u - .45)/.55, 0, 1)**1.7, .02, 1))*.5; h = dick*S*np.minimum(1, .3 + u*3)*np.clip((1-u)*3, 0, 1)
        X = []; 
        for s_, hh in ((-1, -.25), (-.62, .55), (0, 1.), (.62, .55), (1, -.25)): X.append(P + qv*(w*s_)[:, None] + Nn*(h*hh)[:, None])
        V.append(np.vstack(X)); f = 1 + rng.uniform(-.1, .1); C.append(np.tile(col*f, (5*L, 1)) if not g['weich'] else np.vstack([np.clip(col*f*(.72 + .34*u + z_*np.exp(-((u - .42)/.13)**2))[:, None], 0, 1) for z_ in (0., .22, .50, .22, 0.)]))
        for k in range(4):
            for j in range(L-1): A, B = n0+k*L+j, n0+(k+1)*L+j; T.append((A, B, A+1)); T.append((A+1, B, B+1))
        n0 += 5*L
    if not g['glatze']:
        sch = D(g['scheitel'])
        for re_ in range(g['reihen']):
            lag = re_/max(1, g['reihen']-1); br = g['breite']*(1.15 - .25*lag); n = int(360/br*1.55)
            for i in range(n):
                a = 2*np.pi*(i + .5*(re_ % 2))/n + rng.uniform(-.06, .06)*g['wild']; d = (np.degrees(a)+180) % 360 - 180; ad = abs(d)
                e1 = np.interp(ad, [0, 38, 62, 88, 112, 140, 180], [g['pony'], g['pony']-1, g['pony']*.35+g['seite']*.65, g['seite'], g['seite']*.6+g['hinten']*.4, g['hinten'], g['hinten']])
                fall = np.interp(ad, [0, 50, 75, 100, 180], [0, 0, g['langvorn'], g['lang'], g['lang']])
                if g['luecke'] and ad < g['luecke']: continue
                e1 += (rng.uniform(-6, 5) + lag*9)*g['wild']; e1 = max(e1, ansatz(a) - 8 if ad > 95 and not fall else -80)
                fall = max(0, fall*(1 + rng.uniform(-.13, .06)*g['wild'])*(1 - .0*lag)); e0 = 84 - 16*(1-lag) - rng.uniform(0, 6)
                a0 = a*.0 + (sch + (a - sch)) ; a1 = a + rng.uniform(-.13, .13)*g['wild']*(1 if ad > 20 else 1.6)
                if g['schwung']: ds = d - g['scheitel']; a1 += np.sign(ds or 1)*g['schwung']*np.exp(-(ds/48)**2)
                bb = br/57.3*1.05*(1.35)*rng.uniform(.85, 1.2)
                straehne(a0, D(e0), a1, D(e1), fall, bb, g['dicke']*.5, g['dicke']*(.7 + .55*lag), kr=g.get('bausch', .4))
    V = np.vstack(V); t = Teil(V, T, np.vstack(C), np.tile(W1, (len(V), 1)), art='stoff', kante=g.get('kante', .55))
    return t

# ------------------------------------------------------------------ einfache Koerper fuer Requisiten
def quader(b, h, t, p=(0, 0, 0), farbe='#555', rot=None):
    X = np.array([[x, y, z] for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)])*[b, h, t]
    F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; V = []; T = []
    for f in F: o = len(V); V += [X[i] for i in f]; T += [(o, o+1, o+2), (o, o+2, o+3)]
    V = np.array(V); V = V @ np.array(rot).T if rot is not None else V; return V + np.array(p), np.array(T), np.tile(hexc(farbe), (len(V), 1))

def dreh(profil, n=20, p=(0, 0, 0), farbe='#555', rot=None):
    """Drehkoerper um y: profil = [(r,y),...]"""
    V = []; T = []; pr = []
    for q in range(len(profil)-1): pr += [profil[q], profil[q+1]]
    for r, y in pr:
        for i in range(n): a = 2*np.pi*i/n; V.append((r*np.sin(a), y, r*np.cos(a)))
    for q in range(0, len(pr), 2):
        for i in range(n): a, b = q*n+i, q*n+(i+1) % n; T += [(a, b, a+n), (b, b+n, a+n)]
    V = np.array(V); V = V @ np.array(rot).T if rot is not None else V; return V + np.array(p), np.array(T), np.tile(hexc(farbe), (len(V), 1))

def rotx(g): c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def roty(g): c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rotz(g): c, s = np.cos(np.radians(g)), np.sin(np.radians(g)); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

# ------------------------------------------------------------------ Figur
def komponenten(T, P):
    par = np.arange(len(P))
    def fd(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for a, b, c in T: par[fd(a)] = fd(b); par[fd(b)] = fd(c)
    r = np.array([fd(a) for a in T[:, 0]]); u, inv, n = np.unique(r, return_inverse=True, return_counts=True); o = np.empty(len(u), int); o[np.argsort(-n)] = np.arange(len(u)); return o[inv]

def kluster(tex, uv, k, seed=0):
    x = np.clip((uv[:, 0] % 1)*511, 0, 511).astype(int); y = np.clip((1 - uv[:, 1] % 1)*511, 0, 511).astype(int); P = tex[y, x]
    rng = np.random.default_rng(seed); Z = [P[rng.integers(len(P))]]
    for _ in range(k-1): d = np.min([((P-z)**2).sum(1) for z in Z], 0); Z.append(P[np.argmax(d*(1 + .0*d))])
    Z = np.array(Z)
    for _ in range(25):
        L = np.argmin(((P[:, None]-Z)**2).sum(2), 1); Z = np.array([P[L == i].mean(0) if (L == i).any() else Z[i] for i in range(k)])
    o = np.argsort([-(L == i).sum() for i in range(k)]); r = np.empty(k, int); r[o] = np.arange(k); return r[L]

class Figur:
    def __init__(s, sp):
        import koepfe; sp = dict(sp); s.K = koepfe.such(sp) or {}   # eigenes Gesicht aus dem Register (bau/koepfe.py)
        if s.K:
            sp['form'] = s.K['form']
            for q in ('makro', 'farben'): sp[q] = {**sp.get(q, {}), **s.K.get(q, {})}
            for q in ('strecken', 'kopf', 'kopfform', 'mimikstaerke'):
                if q in s.K: sp[q] = s.K[q]
        s.sp = sp; V0 = base()[0]; names, W = weights(); s.names = names; s.W0 = W
        V = V0 + makro(**sp.get('makro', {}))
        for k, v in sp.get('form', {}).items():
            for rel in ([k] if not k.startswith('lr:') else [k[3:].replace('/', '/l-', 1), k[3:].replace('/', '/r-', 1)]): V = V + v*target(rel)
        J = gelenke(V)
        if sp.get('strecken'): V, J = strecken(V, J, sp['strecken'])
        s.kopf = sp.get('kopf', 1.13); c = J['mixamorig:Head'][0] + np.array([0, -.1, 0]); h = W[:, names.index('mixamorig:Head')][:, None]
        s.gesamt = 1.; ks = np.array(sp.get('kopfform', (1, 1, 1)))*s.kopf
        V = V + h*(V - c)*(ks - 1); J['mixamorig:Head'][1] = c + (J['mixamorig:Head'][1] - c)*ks
        s.V, s.J = V, J; s.ks = ks
        s.M = {k: sum(w*target(EXPR + e) for e, w in v.items())*ks*sp.get('mimikstaerke', {}).get(k, 1) for k, v in MIMIK.items()}
        s.M.update({k: v*ks for k, v in muskeln().items()})
        # Unterlippe behaelt beim Oeffnen und Runden ihre Hoehe (sonst zieht sich das Lippenrot bis zum Kinn)
        yl = V0[:, 1]; wl = np.clip((6.600 - yl)/.075, 0, 1)*np.clip((yl - 6.36)/.13, 0, 1)*np.clip(1.25 - (V0[:, 0]/.30)**2, 0, 1)*(V0[:, 2] > 1.2)
        for k in ('spitz', 'stuelp', 'kiefer', 'offen', 'schrei'):
            if k in s.M: s.M[k] = s.M[k] + wl[:, None]*np.array([0, max(0, s.M[k][494, 1] - s.M[k][496, 1]), 0])
        s.Nk = normalen(V, koerper()); s.Ng = s.glatte_normalen(); s.bones = None; s.teile = {}; s.weg = set(); s.st = Striche()
        s.W = np.hstack([W, np.zeros((len(W), 2))]); s.kn = names + ['Auge_L', 'Auge_R']
        for i, g_ in enumerate(('helper-l-eye', 'helper-r-eye')): J['Auge_LR'[:5] + 'LR'[i]] = [V[gruppe(g_)].mean(0)]*2
        s.haut(); 
    def glatte_normalen(s):
        """Gesicht: beruhigte Normalen, damit der harte Comic-Schatten saubere Kanten bekommt statt Flecken."""
        T = koerper(); N = s.Nk.copy(); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); deg = np.zeros(len(N)); np.add.at(deg, E.ravel(), 1); A0 = N.copy()
        for _ in range(26): A = np.zeros_like(N); np.add.at(A, E[:, 0], N[E[:, 1]]); np.add.at(A, E[:, 1], N[E[:, 0]]); N = .4*N + .6*A/np.maximum(deg, 1)[:, None]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        V0 = base()[0]; w = s.W0[:, s.names.index('mixamorig:Head')]*(abs(V0[:, 0]) < .80)*(V0[:, 2] > .15)
        # Kugelanteil: Gesicht wie ein weiches Ei beleuchten
        c = np.array([0, 7.1, .35]); K = (V0 - c)/np.array([.72, 1.05, .95]); K /= np.maximum(np.linalg.norm(K, axis=1, keepdims=True), 1e-9); N = .45*N + .55*K; N = A0*(1 - w[:, None]*.92) + N*w[:, None]*.92
        return N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    def dazu(s, name, t): s.teile.setdefault(name, []).append(t); return t
    def nur(s, knochen): w = np.zeros(len(s.kn)); w[s.kn.index(knochen if knochen in s.kn else 'mixamorig:' + knochen)] = 1; return w
    def an(s, knochen, vtc, art='stoff', kante=1., name=None):
        """Requisite starr an einen Knochen haengen (Koordinaten in dm, Ruhepose)."""
        V, T, C = vtc; return s.dazu(name or art, Teil(V, T, C, np.tile(s.nur(knochen), (len(V), 1)), art=art, kante=kante))
    def g(s, n, k=0): return s.J['mixamorig:' + n][k]

    def haut(s):
        sp, V, V0 = s.sp, s.V, base()[0]; f = dict(haut='#d9cdbf', lippe='#a8776c', ring='#7a5f66', ringstark=.10, wange=None, wangestark=None, mund='#2a0a0e'); f.update(sp.get('farben', {})); n = len(V)
        C = np.tile(hexc(f['haut']), (n, 1)); mix = lambda C, c, a: C*(1-a[:, None]) + hexc(c)*a[:, None]
        for sx in (1, -1):
            ex = V[gruppe('helper-l-eye' if sx > 0 else 'helper-r-eye')].mean(0); d = (V - ex)/(s.ks*1.); q = np.sqrt((d[:, 0]/.30)**2 + ((d[:, 1]+.05)/.22)**2 + (np.minimum(0, d[:, 2])/.5)**2)
            C = mix(C, f['ring'], np.clip(1.25 - q, 0, 1)*f['ringstark'])
            if f['wange']: q = np.linalg.norm((V0 - np.array([.48*sx, 6.95, 1.25]))/np.array([.22, .2, .3]), axis=1); C = mix(C, f['wange'], np.clip(1.4-q, 0, 1)*.6 if f['wangestark'] is None else np.exp(-(q*.75)**2)*f['wangestark'])
        if f.get('rosig'):   # Nase, Ohren, Finger und Knoechel ganz leicht roetlicher, weich auslaufend (Staerke 0..1)
            nm = s.names; wf = sum((s.W0[:, i] for i, x in enumerate(nm) if re.search(r'Hand(Thumb|Index|Middle|Ring|Pinky)', x)), np.zeros(n)); g_ = lambda c, r: np.exp(-(((V0 - np.array(c))/np.array(r))**2).sum(1))
            ro = .75*g_((0, 6.95, 1.55), (.17, .15, .28)) + .55*np.clip(wf, 0, 1) + sum(.65*g_((.80*sx, 7.12, .55), (.17, .30, .35)) for sx in (1, -1))
            C = mix(C, '#c9705c', np.clip(ro, 0, 1)*.30*f['rosig'])
        # Lippenrot genau auf den Lippen: oben Amorbogen, unten voller, spitz zu den Mundwinkeln; reicht innen bis zum Mundrand
        q = np.clip(1 - (V0[:, 0]/.285)**2, 0, 1); o = 6.612 + .088*q**.75 - .014*np.exp(-(V0[:, 0]/.035)**2); u = 6.600 - .086*q**.80; k = np.where(V0[:, 1] > 6.606, o - V0[:, 1], V0[:, 1] - u)
        C = mix(C, f['lippe'], np.clip(k/.016 + .6, 0, 1)*(q > 0)*(V0[:, 2] > 1.3))
        # Mundhoehle: Punkte hinter der Gesichtsflaeche
        T = koerper(); kand = np.where((abs(V0[:, 0]) < .42) & (V0[:, 1] > 6.15) & (V0[:, 1] < 6.98) & (V0[:, 2] > .2))[0]; kand = kand[np.isin(kand, T)]
        I, B = anheften(V0[kand, :2]); z = (V0[I][..., 2]*B).sum(1); tief = set(kand[(z - V0[kand, 2]) > .05].tolist())
        E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); nb = {}
        for a, b in E:
            if a in tief and b in tief: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
        start = min(tief, key=lambda i: np.linalg.norm(V0[i] - np.array([0, 6.6, 1.15]))); da = {start}; Q = [start]
        while Q:
            for j in nb.get(Q.pop(), []):
                if j not in da: da.add(j); Q.append(j)
        tief = np.array(sorted(da)); C[tief] = hexc(f['mund']); s.hinten = tief
        # Mundhoehle bleibt immer hinter der Haut (fliehendes Kinn, kurze Kiefer)
        I, B = anheften(V0[tief, :2]); l0 = (V0[I][..., 2]*B).sum(1) - V0[tief, 2]; zh = (V[I][..., 2]*B).sum(1); g = np.clip((V0[tief, 2] - .75)/.3, 0, 1); V[tief, 2] = np.minimum(V[tief, 2], V[tief, 2]*(1 - g) + g*(zh - np.maximum(l0*.9, .02)*s.ks[2]))
        s.hautfarbe = C; s.f = f

    def striche_gesicht(s, **o):
        """Tuschestriche im Grundgesicht. Augenmitte (.31,7.28), Mundwinkel (.27,6.61), Nasenspitze (0,6.95)."""
        o = {**{q: o[q] for q in ('braue',) if q in o}, **s.K['striche']} if s.K else o; S = s.st; g = dict(braue='#17131a', brauen=.055, form='normal', lid=.030, unter=.012, ringe=0, nase=1, falten=0, mund=.016, ecken=1, kinn=1, lidform='normal', hohl=0, narbe=0, stirn=0, wimpern=0, krank=0, jung=0, schoen=0); g.update(o); ink = '#0b090c'; g['ink'] = ink; jung = g['jung']  # jung=1: Figur unter etwa 35, Gefuehl zeichnet nur zarte Linien (sonst wirkt ein Laecheln wie sechzig)
        # Oberlid / Unterlid
        # lidform: normal | rund (offen, ohne Schwung) | schlupf (schwere Falte haengt) | mandel (schmal, Ecke hoch) | haengend (Ecke faellt) | zart (keine Falte)
        lf = g['lidform']; ob = {'rund': [(.175, 7.25), (.215, 7.33), (.30, 7.365), (.39, 7.35), (.455, 7.29)], 'mandel': [(.155, 7.245), (.215, 7.325), (.31, 7.362), (.40, 7.355), (.48, 7.325), (.55, 7.325)], 'haengend': [(.17, 7.275), (.22, 7.345), (.31, 7.36), (.40, 7.335), (.475, 7.27), (.52, 7.215)]}.get(lf, [(.165, 7.265), (.215, 7.33), (.30, 7.362), (.39, 7.352), (.47, 7.30), (.515, 7.262)])
        S.strich(ob, g['lid'], ink, 26, 'mitte' if lf in ('rund', 'zart') else 'anfang', True)
        if lf == 'schlupf': S.strich([(.18, 7.385), (.29, 7.405), (.41, 7.385), (.50, 7.31), (.54, 7.24)], .020, ink, 22, 'anfang', True)
        elif lf != 'zart' and g['unter']: S.strich([(.20, 7.415), (.30, 7.44), (.41, 7.42), (.49, 7.36)], g['unter'], ink, 20, 'mitte', True)
        if g['unter'] and lf not in ('zart', 'mandel'): S.strich([(.21, 7.222), (.30, 7.198), (.40, 7.208), (.47, 7.245)], g['unter'], ink, 18, 'mitte', True)
        for i in range(0 if jung else g['ringe']): d = .05*i; S.strich([(.17 + d*.4, 7.17 - d), (.25, 7.115 - d*1.1), (.36, 7.10 - d), (.45 - d*.6, 7.13 - d*.6)], .013 - .002*i, ink, 18, 'mitte', True)
        if g['wimpern']:
            for x, y, dx, dy in [(.42, 7.345, .06, .07), (.47, 7.31, .075, .055), (.51, 7.27, .075, .03), (.35, 7.362, .035, .075), (.27, 7.36, 0, .07)][:g['wimpern']]: S.strich([(x, y), (x + dx*.6, y + dy*.4), (x + dx, y + dy)], .014, ink, 6, 'ende', True)
        # Brauen (schoen=1: Grundton in Haarfarbe mit feinen Haaren darauf, Nase und Falten in dunklem Hautton statt Schwarz)
        if g['schoen']:
            for (x, y, dx, dy) in [] if g.get('ohne_ecken') else [(.47, 7.318, .070, .040), (.505, 7.292, .062, .018)]: S.strich([(x, y), (x + dx*.6, y + dy*.4), (x + dx, y + dy)], .011, ink, 6, 'ende', True)
        b = {'normal': [(.10, 7.555), (.22, 7.60), (.36, 7.615), (.50, 7.55)], 'boese': [(.075, 7.50), (.20, 7.57), (.36, 7.65), (.51, 7.61)], 'angst': [(.11, 7.63), (.22, 7.62), (.36, 7.585), (.50, 7.49)], 'duenn': [(.10, 7.60), (.22, 7.66), (.36, 7.67), (.50, 7.58)], 'gerade': [(.085, 7.545), (.22, 7.555), (.36, 7.56), (.49, 7.545)], 'bogen': [(.12, 7.56), (.21, 7.66), (.33, 7.70), (.45, 7.64), (.52, 7.53)], 'kurz': [(.16, 7.585), (.25, 7.62), (.36, 7.61)], 'spitz': [(.10, 7.545), (.24, 7.61), (.37, 7.685), (.43, 7.655), (.53, 7.545)], 'tief': [(.07, 7.475), (.20, 7.505), (.36, 7.525), (.52, 7.48)], 'hoch': [(.13, 7.67), (.24, 7.74), (.36, 7.75), (.48, 7.68)]}.get(g['form'])
        if g['schoen'] and g['brauen']:
            b = {'gerade': [(.115, 7.525), (.22, 7.565), (.36, 7.590), (.50, 7.545)], 'tief': [(.100, 7.485), (.22, 7.520), (.36, 7.555), (.51, 7.520)]}.get(g['form'], b); d = g['brauen']; S.strich(b, d, g['braue'], 26, 'braue', True); K_ = kurve(b, 40); du = '#%02x%02x%02x' % tuple(int(int(g['braue'][i:i+2], 16)*.62) for i in (1, 3, 5))
            for i in range(13): j = 1 + int(i*2.7); x, y = K_[j]; e = K_[min(39, j + 5)] - K_[j]; h = d*np.interp(j/39, [0, .3, 1], [.62, .85, .2]); S.strich([(x - .006, y - h*.42), (x + e[0]*.45, y + h*.05 + e[1]*.45), (x + e[0]*1.0, y + h*.50 + e[1])], .0085, du, 6, 'ende', True, .015)
            ink = g['schatten'] if 'schatten' in g else '#7d4a34'; b = None
        if b and g['brauen']: S.strich(b, g['brauen'], g['braue'], 24, {'kurz': 'mitte', 'gerade': 'voll', 'tief': 'voll'}.get(g['form'], 'ende'), True)
        # Nase: eine Seite als Schattenlinie, Nasenloecher
        if g['nase']:
            n = g['nase']; loch = lambda x0=.035, d=.024, y=6.885: S.strich([(x0, y), (x0 + .035, y + .015), (x0 + .065, y)], d, ink, 10, 'mitte', True); fl = lambda x=.125, d=.017, h=.0: S.strich([(x, 6.99 + h), (x + .03, 6.945), (x + .01, 6.895)], d, ink, 10, 'mitte', True)
            if n == 'punkte': loch(.045, .020)
            elif n == 'stups': S.strich([(-.05, 6.965), (0, 6.985), (.055, 6.965)], .011, ink, 10, 'mitte'); loch(.04, .022, 6.89)
            elif n == 'knolle': S.strich([(-.095, 7.02), (-.105, 6.95), (-.06, 6.90), (0, 6.885), (.06, 6.90), (.105, 6.95), (.095, 7.02)], .014, ink, 26, 'mitte'); fl(.15, .016, .01)
            elif n == 'haken': S.strich([(.05, 7.40), (.075, 7.26), (.05, 7.12), (.035, 7.02), (.05, 6.93), (.0, 6.865)], .017, ink, 26, 'mitte'); fl(.12, .015); loch(.045, .016)
            elif n == 'breit': fl(.15, .022, .02); loch(.04, .032); S.strich([(-.05, 7.03), (0, 7.045), (.05, 7.03)], .010, ink, 10, 'mitte')
            elif n == 'gerade': S.strich([(.075, 7.45), (.05, 7.30), (.05, 7.10), (.07, 6.95)], .013, ink, 18, 'anfang'); loch(.035, .018)
            elif n == 'fluegel' and g['schoen']: fl(.12, .012); loch(.045, .011)
            elif n == 'fluegel': fl(.12, .019); loch(.04, .018)
            elif n == 'schief': S.strich([(.03, 7.40), (.075, 7.27), (.02, 7.17), (.05, 7.05), (.09, 6.97)], .016, ink, 22, 'mitte'); fl(); loch()
            else:
                S.strich([(.055, 7.36), (.045, 7.20), (.058, 7.08), (.085, 7.00)], .014, ink, 16, 'mitte'); fl(); loch()
        # Mund
        if g['mund'] and g['ecken']: S.strich([(.285, 6.655), (.305, 6.615), (.30, 6.575)] if g['ecken'] == 1 else [(.27, 6.625), (.305, 6.60), (.325, 6.555)] if g['ecken'] == 'runter' else [(.275, 6.60), (.31, 6.635), (.325, 6.68)], g['mund'], ink, 8, 'mitte', True)
        if g['mund'] and g['kinn'] in (1, 'doppel'): S.strich([(-.10, 6.44), (0, 6.425), (.10, 6.44)], g['mund']*.9, ink, 12, 'mitte')
        if g['kinn'] == 'grube': S.strich([(0, 6.31), (.006, 6.26), (0, 6.205)], .013, ink, 10, 'mitte')
        if g['hohl']: S.strich([(.60, 6.99), (.52, 6.90), (.45, 6.76)], .012*g['hohl'], ink, 16, 'anfang', True)      # hohle Wange unter dem Jochbein
        if g['falten'] > 0: S.strich([(.175, 6.97), (.27, 6.85), (.345, 6.70), (.355, 6.58)], .018, ink, 18, 'mitte', True)
        if g['falten'] > 1:
            S.strich([(.40, 6.75), (.445, 6.60), (.42, 6.45)], .014, ink, 14, 'mitte', True); S.strich([(.56, 7.31), (.62, 7.36), (.66, 7.43)], .012, ink, 8, 'ende', True); S.strich([(.56, 7.26), (.63, 7.25), (.69, 7.27)], .012, ink, 8, 'ende', True)
        if g['falten'] > 2:
            S.strich([(.50, 7.02), (.55, 6.85), (.52, 6.66)], .013, ink, 14, 'mitte', True); S.strich([(.24, 6.50), (.27, 6.38), (.25, 6.27)], .013, ink, 10, 'mitte', True); S.strich([(.03, 7.46), (.045, 7.53), (.03, 7.62)], .014, ink, 8, 'mitte', True)
        for i in range(g['stirn']): y = 7.80 + .085*i; S.strich([(-.30 + .03*i, y), (-.12, y + .025), (.10, y - .005), (.31 - .04*i, y + .02)], .012, ink, 24, 'mitte')
        # Traenen (wachsen mit 'traene'): eine nasse Spur je Auge, fast durchsichtig (Hautfarbe, nur etwas heller und kuehler), schmaler Glanz, ein Tropfen
        hm = lambda k: '#%02x%02x%02x' % tuple(int(round(int(s.f['haut'][1+2*i:3+2*i], 16)*(1-k) + int('e6f2fb'[2*i:2*i+2], 16)*k)) for i in range(3))
        for sg, l in ((1, .56), (-1, .47)):
            w = {'traene': 1}; P = lambda dx, u: (sg*(.335 + dx + .030*np.sin(u*2.4)), 7.200 - l*u); nass, hell = hm(.34), hm(.88)
            S.strich([P(0, u) for u in (0, .3, .6, .9)], .024, nass, 22, 'voll', False, .022, w); S.strich([P(-.006, u) for u in (.10, .30, .48)], .0065, hell, 14, 'mitte', False, .030, w)
            y = 7.200 - l; x = P(0, 1.)[0]; S.strich([(x, y + .070), (x, y + .018), (x, y - .045)], .052, nass, 16, 'mitte', False, .024, w); S.strich([(x - .010, y + .016), (x - .011, y - .018)], .012, hell, 8, 'mitte', False, .034, w)
            S.strich([(sg*.22, 7.208), (sg*.33, 7.188), (sg*.44, 7.220)], .012, hm(.6), 18, 'mitte', False, .024, w)
        # Falten, die erst mit dem Gefuehl entstehen
        st = lambda P, d, w, form='mitte', beide=True, n=16: S.strich(P, d, ink, n, form, beide, wachs=w)
        for i, y in enumerate((7.83,) if jung else (7.80, 7.89, 7.98)): st([(.03, y + .012), (.16, y + .03), (.30, y + .01 - .01*i)], .010 if jung else .017 - .002*i, {'b_hoch_*': .8, 'b_innen_*': .55, 'angst': .7, 'brauen_hoch': .8}, n=18)
        st([(.045, 7.46), (.056, 7.51), (.048, 7.56)] if jung else [(.045, 7.44), (.062, 7.52), (.048, 7.62)], .012 if jung else .022, {'b_runter_*': .8, 'wut': 1.0, 'b_innen_*': 0 if jung else .25})
        if not jung: st([(.105, 7.47), (.118, 7.53), (.11, 7.59)], .013, {'b_runter_*': .7, 'wut': .9})
        st([(-.05, 7.40), (0, 7.415), (.05, 7.40)], .015, {'n_kraus': .8, 'wut': .5}, beide=False)
        for y in (7.20, 7.13): st([(.075, y + .03), (.115, y), (.13, y - .045)], .013, {'n_kraus': .7, 'n_hoch_*': .5, 'oberlippe_*': .5})
        if jung: st([(.325, 6.735), (.352, 6.67), (.350, 6.61)], .011, {'laecheln_*': .7, 'oberlippe_*': .4, 'grinsen': .8}, n=12); return s.gesicht_ende(g, st)  # nur ein kleines Gruebchen am Mundwinkel
        if g['falten'] < 1: st([(.175, 6.97), (.27, 6.85), (.345, 6.70), (.352, 6.61)], .018, {'laecheln_*': .6, 'oberlippe_*': .7, 'n_hoch_*': .3, 'grinsen': .8, 'breit_*': .25}, n=18)
        st([(.41, 6.78), (.445, 6.66), (.425, 6.54)], .014, {'laecheln_*': .5, 'grinsen': .7})
        st([(.24, 7.135), (.34, 7.10), (.45, 7.135)], .013, {'laecheln_*': .5, 'kneif_*': .6, 'grinsen': .5})
        if g['falten'] < 2: st([(.565, 7.31), (.61, 7.34), (.645, 7.385)], .012, {'laecheln_*': .5, 'kneif_*': .7, 'grinsen': .5}, 'ende'); st([(.565, 7.255), (.615, 7.25), (.66, 7.262)], .012, {'laecheln_*': .5, 'kneif_*': .7, 'grinsen': .5}, 'ende')
        return s.gesicht_ende(g, st)
    def gesicht_ende(s, g, st):
        S = s.st
        st([(.315, 6.55), (.335, 6.47), (.315, 6.39)], .015, {'ecke_runter_*': .8, 'traurig': .7}); st([(-.09, 6.335), (0, 6.36), (.09, 6.335)], .015, {'kinn_hoch': .7, 'traurig': .4}, beide=False)
        if g['krank']:
            for P in [[(.60, 7.15), (.66, 7.02), (.62, 6.90), (.68, 6.78)], [(.62, 7.02), (.56, 6.94), (.58, 6.86)], [(.57, 7.62), (.60, 7.74), (.55, 7.86)], [(-.60, 7.56), (-.64, 7.70), (-.58, 7.80), (-.60, 7.92)], [(-.50, 6.62), (-.56, 6.50), (-.50, 6.40)]]: S.strich(P, .012, '#4b3a55', 14, 'ende')
        return s

    def augen(s, weiss='#f0ece4', iris='#4a4038', pupille='#08070a', ri=.40, rp=.17, rand='#0c0a0e', adern=False, glanz=True, r=1.0, art='auge', licht=.055, schiel=(0, 0)):
        if s.K.get('augen'): a = s.K['augen']; weiss, iris, pupille, ri, rp, rand, adern = (a.get(q, v) for q, v in (('weiss', weiss), ('iris', iris), ('pupille', pupille), ('ri', ri), ('rp', rp), ('rand', rand), ('adern', adern)))
        for sd, grp in (('L', 'helper-l-eye'), ('R', 'helper-r-eye')):
            P = s.V[gruppe(grp)]; c = P.mean(0); rad = (np.ptp(P[:, 0])/2)*r; V = []; T = []; C = []
            ringe = [(0, pupille), (rp, pupille), (rp, iris), (ri*.86, iris), (ri*.86, rand), (ri, rand), (ri, weiss)] + [(a, weiss) for a in np.linspace(ri + .1, 2.4, 10)]; n = 28
            for a, f in ringe:
                for i in range(n):
                    t = 2*np.pi*i/n; V.append(c + rad*np.array([np.sin(a)*np.cos(t), np.sin(a)*np.sin(t), np.cos(a)])); C.append(hexc(f))
            for q in range(len(ringe)-1):
                for i in range(n): a, b = q*n+i, q*n+(i+1) % n; T += [(a, a+n, b), (b, a+n, b+n)]
            if adern:
                rng = np.random.default_rng(3)
                for k in range(16):
                    t = rng.uniform(0, 2*np.pi); a = 1.25; o = len(V)
                    for q in range(7):
                        for sg in (-1, 1): w = .016*(1 - q/7); V.append(c + rad*1.006*np.array([np.sin(a)*np.cos(t+sg*w), np.sin(a)*np.sin(t+sg*w), np.cos(a)])); C.append(hexc('#a3161c'))
                        a -= rng.uniform(.05, .12); t += rng.uniform(-.16, .16)
                        if q: T += [(o+2*q-2, o+2*q-1, o+2*q), (o+2*q, o+2*q-1, o+2*q+1)]
            if glanz:
              for gz, gr in ([(np.array([-.16, .20]), licht)] if licht < .06 else [(np.array([-.13, .19]), licht), (np.array([.15, -.17]), licht*.42)]):
                o = len(V); V.append(c + rad*1.012*np.array([gz[0], gz[1], np.sqrt(1-gz@gz)])); C.append(np.ones(3))
                for i in range(12): t = 2*np.pi*i/12; x = gz + gr*np.array([np.cos(t), np.sin(t)]); V.append(c + rad*1.012*np.array([x[0], x[1], np.sqrt(1-x@x)])); C.append(np.ones(3)); T.append((o, o+1+i, o+1+(i+1) % 12))
            V = np.array(V); s.dazu('augen', Teil(V, T, np.array(C), np.tile(s.nur('Auge_' + sd), (len(V), 1)), N=(V-c)/np.linalg.norm(V-c, axis=1, keepdims=True), art=art, kante=.0 if art == 'licht' else 1.))
        return s

    def mund(s, zahn='#e6dfc9', fleisch='#7c2f33', form='teeth_base', zunge='#8e3a3f', spitz=0, gross=1.):
        """Gebiss wie im echten Schaedel: fest, verformt sich nie. Obere Reihe sitzt starr am Kopf, untere Reihe und Zunge drehen sich starr mit dem Kiefer.
        Keine Mimik ausser kiefer/offen/schrei. Nach hinten und zum Zahnfleisch hin dunkler (Schatten in der Mundhoehle)."""
        a = s.K.get('mund', {}); zahn, gross, zunge, fleisch = a.get('zahn', zahn), a.get('gross', gross), a.get('zunge', zunge), a.get('fleisch', fleisch)
        c = clo(form); B = base()[0]; P0 = c.fit(B); T = dreiecke(c.F); hexm = hexc(s.f['mund'])
        eltern = np.arange(len(P0))
        def wurzel(i):
            while eltern[i] != i: eltern[i] = eltern[eltern[i]]; i = eltern[i]
            return i
        for t in T: a, b, d = map(wurzel, t); eltern[b] = a; eltern[wurzel(d)] = a
        w = np.array([wurzel(i) for i in range(len(P0))]); mitte = {r: P0[w == r] for r in np.unique(w)}
        fl = max(mitte, key=lambda r: len(mitte[r])); art = np.zeros(len(P0), int)           # 0 = Zahnfleisch, 1 = oben, 2 = unten
        o_, u_ = gruppe('helper-upper-teeth'), gruppe('helper-lower-teeth'); ym = lambda q: 6.62 + (1.43 - q[..., 2])*.25   # Kauebene steigt nach hinten an
        for r, q in mitte.items(): art[w == r] = 1 if q[:, 1].mean() > ym(q.mean(0)) else 2
        unten = art == 2
        if len(mitte[fl]) > 200: i = w == fl; art[i] = 0; unten[i] = P0[i, 1] < ym(P0[i])
        # Lage im Gesicht dieser Figur: Breite des Zahnbogens und Hoehe der Lippenspalte, sonst nur Verschiebung und Groesse (keine Verformung)
        k = s.ks; li = [493, 523, 474, 520]; br = np.clip(np.ptp(s.V[o_][:, 0])/np.ptp(B[o_][:, 0])/k[0], .92, 1.08)*s.K.get('mund', {}).get('bogen', 1); sk = np.array([br*.93, 1., br*.97])*k
        y0 = B[li, 1].mean(); z0 = B[li, 2].mean(); ziel = s.V[li].mean(0); g = 1 + (gross - 1)*.35
        def lage(P, u):
            Q = P - np.array([0, y0, z0]); Q = Q*np.array([1, g, 1]); Q[:, 1] += np.where(u, -.030, -.020); Q[:, 2] += np.where(u, -.020, -.016); return Q*sk + ziel*[0, 1, 1]
        h = np.abs(P0[:, 1] - ym(P0)); P0 = P0.copy(); P0[:, 2] -= np.clip((h - .06)/.10, 0, 1.4)*np.where(art == 0, .085, .03) + (art == 0)*.012   # Zahnfleisch liegt hinter den Zaehnen und nie vor der Lippe
        P = lage(P0, unten)
        # Kiefergelenk: starre Drehung, aus der Bewegung von Unterkiefer und Unterlippe bestimmt (kleinste Quadrate)
        kp = np.concatenate([u_, np.repeat([557, 574, 591, 608], 12)]); X, D = s.V[kp], s.M['kiefer'][kp]; n = len(kp)
        A = np.zeros((2*n, 3)); A[:n, 0] = -X[:, 2]; A[:n, 1] = 1; A[n:, 0] = X[:, 1]; A[n:, 2] = 1; th, by, bz = np.linalg.lstsq(A, np.concatenate([D[:, 1], D[:, 2]]), rcond=None)[0]
        def dreh(P): return np.stack([0*P[:, 0], -th*P[:, 2] + by, th*P[:, 1] + bz], 1)
        tz = np.array([(P[unten, 2].max() - P[w == r_][:, 2].mean())/k[2] if unten[w == r_][0] else 0 for r_ in w]); P[:, 1] -= unten*np.clip((tz - .05)*.55, 0, .07)*k[1]   # untere Backenzaehne liegen tiefer als die Lippe, sonst schaut hinten ein einzelner heraus
        # Zahnfleisch bleibt hinter der Haut (fliehendes Kinn, schmale Kiefer); Zaehne werden dafuer nur als ganze Reihe nach hinten geschoben
        from scipy.interpolate import LinearNDInterpolator
        hk = np.unique(koerper()); hk = hk[(B[hk, 2] > .95) & (B[hk, 1] > 5.95) & (B[hk, 1] < 7.05) & (abs(B[hk, 0]) < .6) & (s.Nk[hk, 2] > .05) & ~np.isin(hk, s.hinten)]; hz = LinearNDInterpolator(s.V[hk][:, :2], s.V[hk][:, 2])
        def hinter(Q, d=.035): z = hz(Q[:, :2]); z = np.where(np.isnan(z), 1e9, z); Q = Q.copy(); Q[:, 2] = np.minimum(Q[:, 2], z - d*k[2]); return Q
        zu = np.nan_to_num(P[:, 2] - (hz(P[:, :2]) - .012*k[2]), nan=-1.); lu = P[unten & (art == 2), 1]; ran = unten & (art == 2) & (P[:, 1] < (lu.min() + lu.max())/2); P[unten, 2] -= np.clip(zu[ran].max() if ran.any() else 0, 0, .10)
        P = np.where((art == 0)[:, None], hinter(P), P)
        W = np.tile(s.nur('Head'), (len(P), 1)); N = normalen(P, T)
        # Licht laeuft weich ueber die ganze Zahnreihe (runder Bogen statt einzelner Zahnkanten), sonst entstehen dunkle Streifen zwischen den Zaehnen
        bo = np.stack([P[:, 0]/.30, 0*P[:, 0], np.clip((P[:, 2] - P[:, 2].max())/k[2] + .30, .05, 1)/.30], 1); bo /= np.linalg.norm(bo, axis=1, keepdims=True); N = np.where((art > 0)[:, None], .12*N + .88*bo, N); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        stark = {'kiefer': 1., 'offen': .6, 'schrei': 1.35}; J = dreh(P)*unten[:, None]
        weich_ = lambda x: np.clip(x, 0, 1)**2*(3 - 2*np.clip(x, 0, 1))
        tief = np.where(unten, P[unten, 2].max() if unten.any() else 0, P[~unten, 2].max()) - P[:, 2]; tief = tief/k[2]; sch = np.where(unten, weich_((tief - .055)/.075)*.97, weich_((tief - .07)/.15)*.95)   # Backenzaehne liegen im Dunkeln
        for nr, col in ((1, zahn), (0, fleisch)):
            q = T[(art[T[:, 0]] > 0) == (nr == 1)]
            if not len(q): continue
            u, inv = np.unique(q, return_inverse=True); C = np.tile(hexc(col), (len(u), 1)); a = sch[u]
            if nr == 1:   # Zahnhals im Schatten der Lippe
                h = np.zeros(len(u))
                for r in np.unique(w[u]): i = w[u] == r; y = P[u][i, 1]; f = (y - y.min())/max(np.ptp(y), 1e-6); h[i] = f if not unten[u][i][0] else 1 - f
                a = np.maximum(a, np.clip((h - .55)/.45, 0, 1)*.35)
                ka = np.zeros(len(u))   # feiner Schatten an den Seitenkanten jedes Zahns: Zaehne bleiben einzeln erkennbar
                for r in np.unique(w[u]): i = w[u] == r; q2 = P[u][i][:, [0, 2]]; m = q2.mean(0); t_ = np.array([m[1] - (P[:, 2].max() - .30*k[2]), -m[0]]); e = (q2 - m) @ (t_/max(np.linalg.norm(t_), 1e-9)); ka[i] = np.abs(e)/max(np.abs(e).max(), 1e-6)
                a = np.maximum(a, np.clip((ka - .62)/.38, 0, 1)*.42)
            else: a = np.maximum(a, .45)
            C = C*(1 - a[:, None]) + hexm*a[:, None]
            s.dazu('mund', Teil(P[u], inv.reshape(-1, 3), C, W[u], {k_: J[u]*v for k_, v in stark.items()}, N[u], kante=.22 if nr else .1))
        if zunge:
            c = clo('tongue01'); Z0 = c.fit(B); T = dreiecke(c.F); Q = (Z0 - np.array([0, y0, z0]))*np.array([.86, .8, .92]) + np.array([0, -.075, -.075]); Q = Q*sk + ziel*[0, 1, 1]
            a = np.clip((Q[:, 2].max() - Q[:, 2])/k[2]/.5, 0, 1)*.8; C = hexc(zunge)*(1 - a[:, None]) + hexm*a[:, None]
            s.dazu('mund', Teil(Q, T, C, np.tile(s.nur('Head'), (len(Q), 1)), {k_: dreh(Q)*v for k_, v in stark.items()}, kante=.3))
        return s

    def kleid(s, name, farben, k=None, weg=True, name2='kleidung', lift=0., nur=None, falten=0., kante=1., muster=None, teile=False, ueber=None, teilung=None, mu=None):
        """Kleidungsstueck anziehen. farben: Liste nach Flaechengroesse der Textur-Gruppen."""
        if name.startswith(('toigo_', 'cortu_', 'namuhekam_')) and not hat_clo(name): return s.ersatz(name, farben, lift, falten, kante, muster, mu, name2)
        c = clo(name); P = c.fit(s.V); T = dreiecke(c.F); uv = c.T[np.array([t for f in c.FT for t in [f[0]]*(len(f)-2)])]
        if isinstance(farben, str): farben = [farben]
        k = k or len(farben); tex = textur(c); L = kluster(tex, np.array([c.T[list(f)].mean(0) for f in c.FT for _ in range(len(f)-2)]), k) if (tex is not None and k > 1) else np.zeros(len(T), int)
        if teile: L = np.minimum(komponenten(T, P), len(farben)-1)
        if teilung is not None: L = teilung(P[T].mean(1)).astype(int)
        if ueber is not None: q = P[T].mean(1)[:, 1] > s.V[:, 1].min() + ueber; T, L = T[q], L[q]
        if nur is not None: L2 = np.isin(L, nur); T, L = T[L2], L[L2]
        N = normalen(P, T)
        if falten:
            a = np.sin(P[:, 1]*5.3 + np.sin(P[:, 0]*3.1 + P[:, 2]*2.2)*2.1)*np.sin(P[:, 0]*2.7 + P[:, 1]*1.9 + P[:, 2]*3.3); P = P + N*(falten*a)[:, None]; N = normalen(P, T)
        if lift: P = P + N*lift
        W = np.hstack([c.skin(s.W0), np.zeros((len(P), 2))])
        if weg: s.weg |= c.delete
        for i in sorted(set(L)):
            q = T[L == i]; u, inv = np.unique(q, return_inverse=True); col = np.tile(hexc(farben[min(i, len(farben)-1)]), (len(u), 1))
            if muster: col = muster(P[u], col, i)
            t = s.dazu(name2, Teil(P[u], inv.reshape(-1, 3), col, W[u], N=N[u], kante=kante)); t.mu = (mu or {}).get(i)
        return s

    def ersatz(s, name, farben, lift=0., falten=0., kante=1., muster=None, mu=None, name2='kleidung'):
        """Selbst gebaute Kleider, wenn die toigo-Pakete fehlen (gesperrte Seite, siehe hol_daten_paket.py): Hose, Pullover, Hemd, Schuhe."""
        f = [farben] if isinstance(farben, str) else list(farben); saum = (lambda P, c: muster(P, c, 0)) if muster else None; m = (mu or {}).get(0)
        if re.search('pants', name):   # Hose: vom Bund bis zum Knoechel, unten gerade
            hy, kn = s.g('Hips')[1], s.g('LeftFoot')[1]; ho = region(s, 'Hips', 'UpLeg', 'Leg', 'Spine', ab=.5); oben, unten = hy + .55, kn + .12
            def form(P): P = P.copy(); P[:, 1] = np.where(P[:, 1] > oben - .18, oben, np.where(P[:, 1] < unten + .22, unten, P[:, 1])); return P
            return s.huelle(lambda V: ho & (V[:, 1] < oben) & (V[:, 1] > unten), (lambda P: .09 + lift + .07*np.clip((s.g('LeftLeg')[1] - P[:, 1])/3, 0, 1)), f[0], saum=saum, glatt=5, falten=falten or .035, name=name2, kante=kante, form=form, mu=m)
        if re.search('sweater|shirt', name):   # Pullover: Hals bis Huefte, Aermel bis zum Handgelenk
            hy, ny = s.g('Hips')[1], s.g('Neck')[1]; ob = region(s, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.5)
            if re.search('polo', name): ob = region(s, 'Spine', 'Spine1', 'Spine2', 'Arm', 'Shoulder', 'Hips', ab=.5)
            unten = hy - .30
            def form(P): P = P.copy(); q = P[:, 1] < unten + .20; P[q, 1] = unten; return P
            return s.huelle(lambda V: ob & (V[:, 1] > unten) & (V[:, 1] < ny + .22), .135 + lift, f[0], saum=saum, glatt=6, falten=falten or .03, name=name2, kante=kante, form=form, mu=m)
        return s.kleid('shoes03' if re.search('boots', name) else 'shoes01' if re.search('mj|ballet|flats', name) else 'shoes05', f, lift=lift, name2=name2, kante=kante, mu=mu)

    def huelle(s, maske, abstand, farbe, saum=None, glatt=6, falten=0., name='kleidung', quelle='body', kante=1., form=None, mu=None, weg=True):
        """Eigene Kleidung: Koerperflaechen auswaehlen, aufblasen, glaetten. maske(P0)->bool auf Grundform in dm."""
        V0, _, F, _, G = base(); T = dreiecke([f for f, g in zip(F, G) if g == quelle]); ok = maske(s.V)[T].all(1); T = T[ok]; u, inv = np.unique(T, return_inverse=True); t = inv.reshape(-1, 3)
        P = s.V[u].copy(); W = s.W[u].copy(); N = normalen(P, t)
        if weg and quelle == 'body':
            alle = dreiecke([f for f, g in zip(F, G) if g == quelle]); rand = np.zeros(len(s.V), bool); rand[alle[~ok].ravel()] = True; s.weg |= set(u[~rand[u]].tolist())
        d = abstand(P) if callable(abstand) else abstand
        P = P + N*(d[:, None] if np.ndim(d) else d); E = np.unique(np.sort(np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0); deg = np.zeros(len(P)); np.add.at(deg, E.ravel(), 1)
        for _ in range(glatt): A = np.zeros_like(P); np.add.at(A, E[:, 0], P[E[:, 1]]); np.add.at(A, E[:, 1], P[E[:, 0]]); P = .5*P + .5*A/deg[:, None]
        if form: P = form(P)
        N = normalen(P, t)
        if falten: a = np.sin(P[:, 1]*4.1 + np.sin(P[:, 0]*3.1 + P[:, 2]*2.2)*2.1)*np.sin(P[:, 0]*2.3 + P[:, 1]*1.4 + P[:, 2]*3.3); P = P + N*(falten*a)[:, None]
        col = np.tile(hexc(farbe), (len(P), 1)); 
        if saum: col = saum(P, col)
        t = s.dazu(name, Teil(P, t, col, W, kante=kante)); t.mu = mu; return s

    def haar(s, o, seed=1):
        o = {**o, **s.K.get('haar', {})}
        if not hasattr(s, 'kf'): s.kf = Kopfform(s.V, s.J, s.kopf*s.masst())
        s.dazu('haare', haare(s.kf, s.nur('Head'), o, seed)); return s
    def masst(s):  # Kopfgroesse relativ zum Grundkopf (Kinder!)
        i = gruppe('helper-l-eye')[0]; V0 = base()[0]; h = lambda V: np.ptp(V[np.where(weights()[1][:, weights()[0].index('mixamorig:Head')] > .9)[0], 1])
        return h(s.V)/h(V0)/s.ks[1]

    def fertig(s, pfad, extras=None, sichtbar=None):
        if s.K.get('ekel'): import monster; monster.ekel(s, **s.K['ekel'])
        T = koerper(); weg = np.zeros(len(s.V), bool); weg[list(s.weg)] = True; weg &= s.W0[:, s.names.index('mixamorig:Neck')] < .12
        if hasattr(s, 'falsch'): T = T[~s.falsch]
        # Mundhoehle nach innen ziehen, damit sie beim Oeffnen nicht durch die Wange stoesst
        if len(getattr(s, 'hinten', [])):
            for k, e in (('schrei', 1.), ('offen', .45), ('zaehne', .4), ('grinsen', .6), ('kiefer', .75), ('spalt', .3), ('laecheln_l', .2), ('laecheln_r', .2), ('breit_l', .2), ('breit_r', .2), ('oberlippe_l', .55), ('oberlippe_r', .55), ('ecke_runter_l', .4), ('ecke_runter_r', .4), ('unterlippe', .3)):
                if k in s.M: s.M[k] = s.M[k].copy(); x = s.V[s.hinten, 0]; s.M[k][s.hinten] += np.stack([-x*.30*e, 0*x, -(.10 + .25*np.abs(x))*e], 1)
        T = T[~weg[T].all(1)]
        if sichtbar is not None: T = T[sichtbar(s.V)[T].all(1)]
        # Fingernaegel als eigene Flaechen: heller und rosiger als die Haut, heller Rand vorn. farben: nagel, nagelrand (z. B. Nagellack); nagel=None laesst sie weg
        if s.f.get('nagel', 1) is not None:
            da = {tuple(sorted(t)) for t in T.tolist()}
            for Tn, I, q in nagelflaechen():
                if not all(tuple(sorted(t)) in da for t in Tn.tolist()): continue
                H = s.hautfarbe[I].mean(0); c = hexc(s.f['nagel']) if s.f.get('nagel') else np.clip(H*[1.08, .94, .96] + [.09, .06, .075], 0, 1); e = hexc(s.f['nagelrand']) if s.f.get('nagelrand') else c if s.f.get('nagel') else np.clip(H*.35 + .65*np.array([.97, .95, .91]), 0, 1)
                s.dazu('naegel', nagelplatte(s.V[I], s.Nk[I], s.W[I], q, c, e))
        c = s.V[T].mean(1); hy = s.g('Neck')[1]; kopf = np.isin(T, np.where(s.W0[:, s.names.index('mixamorig:Head')] > .3)[0]).any(1); out = []
        if s.K.get('striche', {}).get('schoen'):   # Naht Kopf/Koerper bewegt sich nie mit der Mimik, sonst klafft am Hals ein schwarzer Schlitz
            na = np.intersect1d(T[kopf], T[~kopf]); s.M = {k: np.where(np.isin(np.arange(len(v)), na)[:, None], 0, v) for k, v in s.M.items()}
        for nm, q, mm in (('kopf', T[kopf], s.M), ('koerper', T[~kopf], {})):
            if not len(q): continue
            u, inv = np.unique(q, return_inverse=True); out.append((nm, Teil(s.V[u], inv.reshape(-1, 3), s.hautfarbe[u], s.W[u], {k: v[u] for k, v in mm.items()}, (s.Ng if nm == 'kopf' else s.Nk)[u]), {'art': 'stoff', 'kante': 1, 'gid': 7}))
        t = s.st.teil(s.V, s.Nk, s.W, s.M, s.kopf)
        if t: s.teile['tusche'] = [t]
        for nm, L in s.teile.items():
            # gleiche Art + Kante zusammenfassen, Kleidungsfarben behalten eigene Netze (eigene ID = eigene Umrisslinie)
            if nm in ('kleidung', 'stoff', 'mund', 'sack'): 
                for i, q in enumerate(L): out.append((f'{nm}{i}', zusammen([q]), {'art': q.art, 'kante': q.kante, **({'mu': q.mu} if getattr(q, 'mu', None) else {})}))
            else: r = zusammen(L); out.append((nm, r, {'art': L[0].art, 'kante': L[0].kante}))
        boden = min(t.V[:, 1].min() for _, t, _ in out); mv = lambda P: (P - np.array([0, boden, 0]))*.1
        for _, t, _ in out: t.V = mv(t.V); t.M = {k: v*.1 for k, v in t.M.items() if np.abs(v).max() > 1e-4}
        R = rig(); order = []; 
        def lauf(n): order.append(n); [lauf(k) for k in sorted(R) if R[k]['parent'] == n]
        lauf('mixamorig:Hips'); order += ['Auge_L', 'Auge_R']; ix = {n: i for i, n in enumerate(order)}
        bones = [(n, ix[R[n]['parent']] if n in R and R[n]['parent'] else (ix['mixamorig:Head'] if n not in R else -1), mv(s.J[n][0])) for n in order]
        pm = [s.kn.index(n) for n in order]
        for _, t, _ in out: t.W = t.W[:, pm]
        ey = float(mv(s.J['Auge_L'][0])[1]); hoch = float(max(t.V[:, 1].max() for _, t, _ in out))
        glb(pfad, out, bones, {'name': s.sp.get('name', ''), 'augenhoehe': ey, 'hoehe': hoch, **(extras or {})}); return s

def region(f, *kn, ab=.5):
    """Maske: Koerperpunkte, die ueberwiegend an diesen Knochen haengen."""
    ix = [i for i, n in enumerate(f.names) if any(n.endswith(k) for k in kn)]; w = f.W0[:, ix].sum(1); return w > ab

def rock(f, bis, weite=0., farbe='#444', falten=0, saum=None, mu=None, ab=None, name='kleidung', kante=1., glatt=3):
    """Rock/Mantelteil aus dem Rock-Hilfsnetz. bis = Hoehe (dm ueber Boden der Ruhepose), weite = Ausstellung."""
    b = f.V[:, 1].min(); ob = f.V[gruppe('helper-skirt')][:, 1].max(); ab = ab or ob + 1
    def form(P):
        t = np.clip((ob - P[:, 1])/max(ob - (b + bis), .1), 0, 1)[:, None]; c = np.array([0, 0, P[:, 2].mean()]); d = (P - c)*[1, 0, 1]; a = np.arctan2(d[:, 0], d[:, 2])[:, None]
        k = 1 + weite*t + falten*t*np.sin(a*13)*.09; y = np.maximum(P[:, 1:2], b + bis); return c*[0, 0, 1] + y*[0, 1, 0] + d*k
    return f.huelle(lambda V: (V[:, 1] > b + bis - .9) & (V[:, 1] < ab), .10, farbe, saum=saum, glatt=glatt, name=name, quelle='helper-skirt', kante=kante, form=form, mu=mu)

def hut(f, profil, farben, e=30, neig=0, n=40, vor=0., name='hut', kante=1.):
    """Hut aus Ringen, die der Kopfform folgen: profil = [(Faktor, Hoehe ueber Stirnband), ...]"""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; ee = np.radians(e); Rz = rotx(neig); V = []; T = []; C = []; q = 0
    for i in range(len(profil) - 1):
        for (r, y) in (profil[i], profil[i+1]):
            for j in range(n):
                a = 2*np.pi*j/n; R = K.r(a, ee)*np.cos(ee); v = np.array([np.sin(a)*R*r, y*S, np.cos(a)*R*r + vor*S]); V.append(K.c + [0, np.sin(ee)*K.r(0, ee), 0] + Rz @ v); C.append(hexc(farben[min(i, len(farben)-1)]))
        for j in range(n): a, b = q+j, q+(j+1) % n; T += [(a, b, a+n), (b, b+n, a+n)]
        q += 2*n
    f.an('Head', (np.array(V), np.array(T), np.array(C)), name=name, kante=kante); return f

def schirm(f, farbe='#0d0c10', e=26, l=.55, breit=58, tief=-.28, name='hut'):
    """Muetzenschirm vorn"""
    K = f.kf; S = K.skal; V = []; T = []; n = 16; ee = np.radians(e)
    for k in range(4):
        for i in range(n + 1):
            a = np.radians(-breit + 2*breit*i/n); w = np.cos(np.radians(90*(-1 + 2*i/n)))**.5; R = K.r(a, ee)*np.cos(ee)*1.05; r = R + l*S*w*k/3
            V.append(K.c + [np.sin(a)*r, np.sin(ee)*K.r(0, ee) + tief*S*w*(k/3)**1.3, np.cos(a)*r])
    for k in range(3):
        for i in range(n): a = k*(n+1)+i; T += [(a, a+1, a+n+1), (a+1, a+n+2, a+n+1)]
    f.an('Head', (np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))), name=name); return f

def strumpf(f, farbe, bis='Leg'):
    """Bein-Haut einfaerben (Struempfe/Strumpfhose) statt zweiter Schicht."""
    kn = ('LeftLeg', 'RightLeg', 'Foot', 'ToeBase') + (('UpLeg',) if bis == 'UpLeg' else ()); f.hautfarbe[region(f, *kn)] = hexc(farbe); return f

def kragenring(f, farbe, h=.42, auf=16, r0=.62, r1=.80):
    c = f.g('Neck') + np.array([0, .02, .0]); sk = f.kopf*f.masst(); V = []; T = []; n = 40
    for i in range(n + 1):
        a = np.radians(auf + (360 - 2*auf)*i/n); v = (1 + np.cos(a))/2
        for r, y in ((r0, -.16 - .20*v), (r1, h*(.75) - .10*v), (r1 + .06, h*.75 - .10*v), (r1 + .20, -.02 - .16*v)): V.append(c + np.array([np.sin(a)*r, y, np.cos(a)*r*.98 + .05*v])*[sk, sk, sk])
    for i in range(n):
        for j in range(3): a, b = i*4+j, (i+1)*4+j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); f.dazu('kragen', Teil(V, T, hexc(farbe), np.tile(f.nur('Spine2')*.6 + f.nur('Neck')*.4, (len(V), 1)))); return f
