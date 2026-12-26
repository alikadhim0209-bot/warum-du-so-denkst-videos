"""Figuren fuer "Die Besichtigung". Aufruf: MH_DATA=<ordner> python3 bau/besichtigung.py [daniel vermieterin still1 still2 still3 still4]  ->  web/modelle/be-<name>.glb
daniel: Mitte 20, dunkle Locken, Jeansjacke mit Fellkragen. vermieterin: Ende 60, weisser Haarknoten, rosa Strickjacke, Perlenkette.
still1..still4: der letzte Mieter. Eigene Idee: Er ist hinter der Tapete verschwunden und die Tapete waechst ueber ihn. Erst nur ein blasser Mann mit grauem Pullover und Brille,
dann klebt Papier ueber seinem Mund, dann ueber dem ganzen Gesicht, am Ende reisst es auf. Nichts an gemeinsamen Dateien geaendert, die Gesichter werden zur Laufzeit ins Register eingetragen."""
import sys, os
import numpy as np
from alle import *
import figur as _fig, koepfe
from figur import anheften
from monster import Haft, _rohr, _basis, faden, kiefer_haengt
k = koepfe.k
MANN = dict(kopf=[('lang', .45), ('schmal', .35)], kiefer=[('weich', .5), ('spitz', .35)], augen=['mittel', ('haengend', .55)], nase=[('schmal', .5), ('lang', .55)], mund=[('duenn', .6), ('klein', .3)], ohr=('klein', .3), wange=('flach', .6), koerper=[('schmal', .7), ('rundruecken', .4)])
koepfe.KOEPFE.update({
 'besichtigung.daniel': k(dict(kopf=[('raute', .45), ('oval', .3)], kiefer=[('kantig', .4), ('lang', .2)], augen=[('gross', .35), ('mandel', .4)], nase=[('gerade', .5), ('lang', .3), ('breit', .3)], mund=[('voll', .55)], ohr=('rund', .35), wange=('hoch', .45), koerper=[('v', .45), ('langbeinig', .3)]),
    dict(jung=1, form='tief', brauen=.066, braue='#1d1512', lidform='normal', nase='fluegel', ecken=0, kinn=0, unter=0), dict(haut='#ab7f66', lippe='#8f4a42', wange='#a8705a', ringstark=0, nagel='#d8a68c'), augen=dict(rp=.14, ri=.43, iris='#4a2c17')),
 'besichtigung.vermieterin': k(dict(kopf=[('dreieck', .35), ('rund', .4)], kiefer=[('spitz', .45), ('kurz', .3)], augen=['mandel', ('weit', .25)], nase=[('spitz', .5), ('kurz', .4)], mund=[('breit', .45)], ohr=('klein', .4), wange=[('hoch', .8), ('pausbacken', .35)], koerper=[('birne', .4)]),
    dict(form='duenn', brauen=.030, braue='#9b8f88', lidform='mandel', nase='punkte', wimpern=3, falten=2, stirn=1, ecken='hoch', kinn=0, ringe=0), dict(haut='#efc9b2', lippe='#b8424c', wange='#ebb09c', ringstark=0, nagel='#b8323f', nagelrand='#b8323f'), augen=dict(rp=.12, ri=.40, iris='#6f97b4')),
 'besichtigung.still1': k(MANN, dict(form='angst', brauen=.045, braue='#6a583a', lidform='haengend', nase='gerade', ecken=0, kinn=0, falten=0, unter=.012), dict(haut='#d9c6b2', lippe='#b39484', wange='#cfb09c', ringstark=.18, ring='#8d7a7c', nagel='#d6c2b4'), augen=dict(rp=.11, ri=.38, iris='#7f8c84')),
 'besichtigung.still2': k(MANN, dict(form='angst', brauen=.045, braue='#5f5036', lidform='haengend', nase='gerade', ecken=0, kinn=0, falten=0, unter=.014, ringe=1), dict(haut='#c8bda8', lippe='#9c8a7c', wange='#bfae9c', ringstark=.55, ring='#6b5a62', nagel='#c4b8a4'), augen=dict(rp=.08, ri=.34, iris='#8b968c')),
 'besichtigung.still3': k(MANN, dict(form='angst', brauen=0, lidform='haengend', nase=0, ecken=0, kinn=0, falten=0, unter=.016, ringe=0), dict(haut='#b9ae98', lippe='#8c7c6c', ringstark=1.0, ring='#4a3a42', nagel='#a89c84', nagelrand='#5c5040'), augen=dict(weiss='#e4dcc8', rp=.055, ri=.26, iris='#98a096')),
 'besichtigung.still4': k({**MANN, 'augen': [('gross', 1.1), ('vorstehend', 1.0)], 'kiefer': [('lang', 1.1)], 'wange': ('hohl', 1.3), 'kopf': [('lang', 1.0), ('hager', .8)]}, dict(brauen=0, lidform='rund', lid=.001, nase=0, ecken=0, kinn=0, falten=0, unter=0, ringe=0, mund=0), dict(haut='#a99e86', lippe='#5a4c40', wange='#94886e', mund='#0c0806', ringstark=1.4, ring='#2a2024', nagel='#6f6450', nagelrand='#2c241a'), augen=dict(weiss='#ece2c8', rp=.030, ri=.13, iris='#a8aa98'), mund=dict(zahn='#b8ab88', zunge='#5a4a3c', fleisch='#2c211a')),
})
BE = {}
def be(fn): BE[fn.__name__] = fn; return fn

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
def armmaske(f, V, bis):      # Aermel bis Anteil 'bis' des Oberarms (0..1), >1 = in den Unterarm
    ok = np.zeros(len(V), bool)
    for s in ('Left', 'Right'):
        a, e, h = f.g(s + 'Arm'), f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = e - a; t = ((V - a) @ d)/(d @ d); nah = region(f, s + 'Arm', s + 'Shoulder', ab=.5)
        if bis > 1: u = h - e; t2 = ((V - e) @ u)/(u @ u); nah = region(f, s + 'Arm', s + 'Shoulder', s + 'ForeArm', ab=.5); ok |= nah & (t2 < bis - 1)
        else: ok |= nah & (t < bis)
    return ok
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
def rumpf(f, V): return region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'LeftUpLeg', 'RightUpLeg', ab=.3) & (V[:, 1] > f.g('Hips')[1] - .55) | (V[:, 1] > f.g('Hips')[1] - .55) & ~region(f, 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', *[x + y for x in ('Left', 'Right') for y in ('Hand', 'HandThumb1', 'HandThumb2', 'HandThumb3', 'HandIndex1', 'HandIndex2', 'HandIndex3', 'HandMiddle1', 'HandMiddle2', 'HandMiddle3', 'HandRing1', 'HandRing2', 'HandRing3', 'HandPinky1', 'HandPinky2', 'HandPinky3')], ab=.35)
def hinten_glatt(t, a, b, st=.85):   # Gesaess: Licht wie auf einer glatten Woelbung (sonst dunkle Flecken beim Umdrehen)
    N = np.asarray(t.N if t.N is not None else _fig.normalen(t.V, t.T), float); y = t.V[:, 1]; g = (st*stufe(y, a, a + .6)*(1 - stufe(y, b - .5, b))*np.clip(-N[:, 2]*3 + .4, 0, 1))[:, None]
    M = N*(1 - g) + np.stack([N[:, 0]*.8, 0*y + .12, 0*y - 1], 1)*g; t.N = M/np.linalg.norm(M, axis=1)[:, None]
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
_platte = _fig.nagelplatte
def _platte_glatt(P, N, W, q, farbe, rand):   # Nagel bleibt eine starre, glatte Platte knapp ueber der Haut
    t = _platte(P, N, W, q, farbe, rand); n = np.asarray(N).mean(0); t.V = t.V + n/np.linalg.norm(n)*.007; t.W = np.tile(np.asarray(t.W).mean(0), (len(t.V), 1)); return t
_fig.nagelplatte = _platte_glatt
# ------------------------------------------------------------------ Tapete: Bluemchen auf Creme, dasselbe Muster wie an der Wand (ort-besichtigung.js)
PAPIER = ['#d3c7a6', '#a8584f', '#5a3230', '#c4b792', '#6b7650']
def muster(u, v):   # 0 Grund, 1 Bluete, 2 Umriss, 3 Streifen, 4 Blatt
    r = np.zeros(np.shape(u), int)
    for cu, cv in ((0, 0), (.5, .5)):
        x = (u - cu + .5) % 1 - .5; y = (v - cv + .5) % 1 - .5; a = np.arctan2(x, (y - .10)*1.25); d = np.hypot(x, (y - .10)*1.25); bl = .150 + .050*np.cos(5*a); r = np.where((d < bl) & (d > .045), 1, r); r = np.where(abs(d - bl) < .013, 2, r); r = np.where(d < .034, 2, r); r = np.where((abs(x - .035*np.sin(y*14)) < .014) & (y < -.05) & (y > -.36) & (r == 0), 4, r)
        for s in (1, -1): X = x - s*.12; Y = y + .20 + s*.03; w = .7*s; p = X*np.cos(w) - Y*np.sin(w); q = X*np.sin(w) + Y*np.cos(w); r = np.where((p/.105)**2 + (q/.042)**2 < 1, 4, r)
    return np.where((r == 0) & (abs((u*2 + .5) % 1 - .5) < .012), 3, r)
PF = np.array([hexc(c) for c in PAPIER]); PER = .46   # Musterweite im Gesicht (dm)
def rausch(P, m, seed=0):
    r = np.random.default_rng(seed); q = np.zeros(len(P))
    for i in range(6): d = r.normal(size=P.shape[1]); d /= np.linalg.norm(d); q += np.sin((P*m) @ d*(1 + .6*i) + r.uniform(0, 6.3))/(1 + .45*i)
    return q/2.3

def papier(f, drin, ab=.024, seed=0, loch=(), eindruck=0., glatt=3, nx=128, ny=170, dunkel=.0, beule=()):
    """Tapete auf der Gesichtshaut: feines Netz, das jeder Mimik folgt. drin(x, y) > 0 = beklebt (Punkte im Grundgesicht), loch: [(x, y, rx, ry)] bleibt frei."""
    xs = .70*np.sin(np.linspace(-np.pi/2, np.pi/2, nx)); ys = np.linspace(6.02, 8.22, ny); X, Y = np.meshgrid(xs, ys); P = np.stack([X.ravel(), Y.ravel()], 1); I, B = anheften(P); auf = B.min(1) > -1e-4; Bc = np.clip(B, 0, 1); Bc /= Bc.sum(1, keepdims=True); hol = lambda A: (A[I]*Bc[:, :, None]).sum(1)
    V = hol(f.V); N = hol(f.Nk); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); W = hol(f.W); W /= W.sum(1, keepdims=True); g = drin(P[:, 0], P[:, 1]) + .10*rausch(P, 16, seed) + .045*rausch(P, 48, seed + 3)
    for x, y, rx, ry in loch: g = np.minimum(g, (np.hypot((P[:, 0] - x)/rx, (P[:, 1] - y)/ry) - 1)*.5 + .06*rausch(P, 30, seed + 5))
    V = V + N*ab; mu = np.exp(-(((P[:, 0])/.27)**2 + ((P[:, 1] - 6.60)/.17)**2)**1.4); G = V.reshape(ny, nx, 3)
    for i in range(glatt + 40):
        A = G.copy(); A[1:-1, 1:-1] = (G[2:, 1:-1] + G[:-2, 1:-1] + G[1:-1, 2:] + G[1:-1, :-2])/4; k_ = (.5 if i < glatt else 0) + (mu.reshape(ny, nx)*.6 if i >= glatt else 0); G = G + (A - G)*(k_[..., None] if np.ndim(k_) else k_)
    V = G.reshape(-1, 3); V[:, 2] -= eindruck*mu
    for x, y, r, h_ in beule: V = V + N*(h_*np.exp(-(((P[:, 0] - x)/r)**2 + ((P[:, 1] - y)/r)**2)**1.3))[:, None]
    # Falten im Papier: feine Grate vom Mund weg
    a = np.arctan2(P[:, 1] - 6.6, P[:, 0]); d = np.hypot(P[:, 0], P[:, 1] - 6.6); V[:, 2] += .010*np.sin(a*17 + 2*rausch(P, 5, seed))*np.exp(-((d - .30)/.16)**2)*(eindruck > 0)
    G = V.reshape(ny, nx, 3); L_ = np.minimum(np.linalg.norm(np.diff(G, axis=1), axis=2), .25); U = np.concatenate([np.zeros((ny, 1)), np.cumsum(L_, 1)], 1); U = (U - U[:, nx//2:nx//2 + 1]).ravel(); r = muster(U/PER + .02*rausch(P, 4, seed), P[:, 1]/PER*.92); C = PF[r]; rand = np.clip(1 - g/.05, 0, 1)[:, None]; C = C*(1 - rand*.0) ; C = np.where((g < .030)[:, None], hexc('#efe6cc'), C)
    fl = np.clip(rausch(P, 6, seed + 8)*1.4 - .2, 0, 1)[:, None]*(.35 + dunkel); C = C*(1 - fl) + hexc('#7d6a48')*fl
    if eindruck: C = C*(1 - .62*(mu**1.6)[:, None]) + hexc('#2a1c18')*.62*(mu**1.6)[:, None]
    naht_ = abs(P[:, 0] - .17 - .02*np.sin(P[:, 1]*6)) < .008; C[naht_] = hexc('#4a3a2c')
    ok = (g > 0) & auf; i, j = np.meshgrid(np.arange(ny - 1), np.arange(nx - 1), indexing='ij'); a_ = (i*nx + j).ravel(); T = np.vstack([np.stack([a_, a_ + 1, a_ + nx], 1), np.stack([a_ + 1, a_ + nx + 1, a_ + nx], 1)]); T = T[ok[T].all(1)]
    u, inv = np.unique(T, return_inverse=True); T = inv.reshape(-1, 3); nn = np.cross(V[u][T[:, 1]] - V[u][T[:, 0]], V[u][T[:, 2]] - V[u][T[:, 0]])[:, 2].sum()
    if nn < 0: T = T[:, ::-1]
    M = {}
    for q, D_ in f.M.items():
        A = hol(D_)[u]
        if np.abs(A).max() > 2e-3: M[q] = A
    f.dazu('papier', Teil(V[u], T, np.clip(C[u], 0, 1), W[u], M, kante=.5)); return f

def streifen(f, h, x, y, weg, lang, breit, seed=0, roll=2.2, w=None):
    """Abgeloester Tapetenstreifen: haengt am Hautpunkt (x, y), loest sich nach 'weg' und rollt sich ein. Vorn Muster, hinten blankes Papier."""
    p, n, w0, M = h.punkt(x, y); n = np.array(n); t = np.array(weg, float); t -= n*(t @ n)*.7; t /= np.linalg.norm(t); b = np.cross(n, t); b /= np.linalg.norm(b); rng = np.random.default_rng(seed); K = 26; m = 9; P = [p + n*.02]; th = .15; s = lang/K; R = []
    for i in range(K):
        u = i/K; th += roll*s/lang*(.3 + 2.2*u*u); d = t*np.cos(th) + n*np.sin(th); d = d + np.array([0, -.35*u, 0]); d /= np.linalg.norm(d); P.append(P[-1] + d*s)
    P = np.array(P); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); V = []; C = []; 
    for sd in (0, 1):
        for i in range(K + 1):
            u = i/K; br = breit*(1 - .45*u**2)*(1 + .10*np.sin(i*1.9 + seed)); no = np.cross(tg[i], b)
            for j in range(m): q = j/(m - 1)*2 - 1; V.append(P[i] + b*(br*q*.5) + no*(.010*(1 - 2*sd) + .02*np.sin(q*2 + u*4))); C.append(PF[muster(np.array([(x + q*br*.5)/PER]), np.array([(y - u*lang)/PER*.92]))[0]] if sd == 0 and abs(q) < .9 and i < K else hexc('#e6dcc0' if sd == 0 else '#c9bd9c')*(1 - .12*(sd and i % 5 == 0)))
    T = []; g = (K + 1)*m
    for i in range(K):
        for j in range(m - 1): a = i*m + j; T += [(a, a + 1, a + m), (a + 1, a + m + 1, a + m), (g + a, g + a + m, g + a + 1), (g + a + 1, g + a + m, g + a + m + 1)]
    V = np.array(V); T = np.array(T); vor = np.cross(V[T[0][1]] - V[T[0][0]], V[T[0][2]] - V[T[0][0]])
    if vor @ n < 0: T = T[:, ::-1]
    h.dazu(V, T, np.clip(np.array(C), 0, 1), w0 if w is None else w, M, kante=.6, name='streifen')

def knotenhaar(f, farbe, seed=4):
    """weisses Haar, weich nach hinten in einen Knoten gesteckt, jede Straehne einzeln; matt, ohne Glanzpunkte"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); B = Bund(); ziel = ri(180, 46); kn = K.p(D(180), D(46), .30)
    for N, off in ((300, .05), (260, .12), (180, .19)):
        for i in range(N):
            a = 360*(i + rng.uniform(-.5, .5))/N - 180; d = abs(a); e = ansatz(d) + (0 if off == .05 else rng.uniform(4, 30)); d0 = ri(a, min(e, 84)); d1 = ziel + rng.normal(0, .06, 3); d1 /= np.linalg.norm(d1); R, u = bogen(d0, d1, 15)
            P = [K.p(np.arctan2(x[0], x[2]), np.arcsin(np.clip(x[1], -1, 1)), .012 + (.09 + off)*np.sin(np.pi*min(.5, .05 + q*.85)) + .10*np.sin(q*np.pi)*(d < 90) + .06*stufe(q, .8, 1)) for x, q in zip(R, u)]; B.dazu(P, S*rng.uniform(.030, .050)*np.minimum(1, .30 + u*5), np.clip(col*rng.uniform(.84, 1.08), 0, 1))
    ax = K.richt(np.pi, D(46)); e1 = np.array([1., 0, 0]); e2 = np.cross(ax, e1)   # Knoten: gewickelte Straenge
    for i in range(90):
        r = S*np.sqrt(rng.uniform(.02, 1))*.40; h_ = np.sqrt(max(0, 1 - (r/(S*.44))**2))*.34*S; w0 = rng.uniform(0, 6.3); u = np.linspace(0, 1, 18); w = w0 + u*rng.uniform(2.2, 3.6); P = [kn + (e1*np.cos(q) + e2*np.sin(q))*(r + .03*S*np.sin(q*2 + i)) + ax*(h_ + .02*S*np.sin(q*3)) for q in w]; B.dazu(P, S*rng.uniform(.036, .055)*np.sin(np.pi*np.clip(u*.9 + .05, 0, 1))**.5, np.clip(col*rng.uniform(.80, 1.08), 0, 1))
    for i in range(16):   # lose feine Haerchen
        s = 1 if i % 2 else -1; a = s*rng.uniform(50, 78); q = K.p(D(a), D(ansatz(abs(a)) - 1), .02); h = K.richt(D(a), 0); L = rng.uniform(.25, .7); u = np.linspace(0, 1, 12); B.dazu([q + h*S*(.03 + .13*np.sin(x*2.3)) + np.array([0, -L*S*x, .08*S*np.sin(x*2.4)]) for x in u], S*.017*np.sqrt(1 - u*.98), col)
    B.fertig(f, 'locken'); return f

def nase_zart(f, d=.009):   # Nasenloecher duenner, von schraeg vorn wirkten sie wie ein schwarzer Haken
    alt = f.st.strich; f.st.strich = lambda P, dicke=.012, *a, **k: alt(P, d if dicke > d and all(6.86 < y < 7.03 and abs(x) < .17 for x, y in P) else dicke, *a, **k); return f

def scheitelhaar(f, farbe, wirr=0., seed=6):
    """kurzes Haar mit Seitenscheitel: Straehnen laufen vom Scheitel zu beiden Seiten, vorn eine Tolle ueber der Stirn"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); B = Bund(); an = lambda d: np.interp(d, [0, 30, 48, 60, 74, 86, 100, 125, 180], [31, 30, 24, 10, 4, 10, -6, -28, -36])
    for lage, (N, off) in enumerate(((420, .05), (360, .11), (260, .17))):
        for i in range(N):
            a = 360*(i + rng.uniform(-.5, .5))/N - 180; d = abs(a); q = rng.uniform(0, 1); st_ = ri(-34*(1 - q) - 150*q*.35, 52 + 34*q) if d < 115 else ri(-100, 84); st_ = st_ + rng.normal(0, .03, 3); st_ /= np.linalg.norm(st_)
            if d < 60: st_ = ri(-32, 40 + 34*q); st_ /= np.linalg.norm(st_)
            d1 = ri(a, an(d) + rng.uniform(-2, 5) + lage*(2 if d < 60 else 5)); R, u = bogen(st_, d1, 15); lok = (.16*np.sin(np.pi*u)*(d < 60) + .02)
            P = [K.p(np.arctan2(x[0], x[2]), np.arcsin(np.clip(x[1], -1, 1)), .015 + off*np.sin(np.pi*min(.62, .15 + w*.6)) + l*(1 + lage*.3) + wirr*rng.uniform(-.02, .05)*w) for x, w, l in zip(R, u, lok)]
            B.dazu(P, S*rng.uniform(.026, .042)*np.minimum(1, .4 + u*5)*np.sqrt(np.clip((1 - u)/.12, .05, 1)), np.clip(col*rng.uniform(.74, 1.22), 0, 1))
    B.fertig(f, 'locken'); return f

def locken(f, farbe, seed=3):
    """kurze dunkle Locken: kleine Kringel dicht an dicht, an den Seiten kuerzer, Haaransatz weich"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); B = Bund()
    for i in range(620):
        z = 1 - 1.42*(i + .5)/620; a = (i*137.508) % 360 - 180; e = np.degrees(np.arcsin(z)); d = abs(a)
        if e < np.interp(d, [0, 40, 55, 70, 82, 100, 125, 180], [33, 32, 25, 12, 14, -2, -26, -36]): continue
        oben = stufe(np.array(e), 15, 55); hoch = .10 + .26*oben; r = rng.uniform(.055, .085)*S*(.75 + .5*oben); n = 26; u = np.linspace(0, 1, n); m = K.richt(D(a), D(e)); t1 = np.cross(m, [0, 1, .3]); t1 /= np.linalg.norm(t1); t2 = np.cross(m, t1); w = rng.uniform(0, 6.3); t = t1*np.cos(w) + t2*np.sin(w); q = np.cross(m, t); p = K.p(D(a), D(e), .0); dr = rng.uniform(1.4, 2.1)*2*np.pi*rng.choice([-1, 1])
        P = [p + m*S*hoch*(x**.7) + t*S*.10*np.sin(x*2.6) + (t*np.cos(dr*x) + q*np.sin(dr*x))*r*min(1, x*3) for x in u]; B.dazu(P, S*rng.uniform(.030, .042)*np.sqrt(np.clip((1 - u)/.12, .05, 1)), np.clip(col*rng.uniform(.75, 1.35), 0, 1))
    B.fertig(f, 'locken'); return f

def jacke(f, farbe, naht_, kragen):
    """Jeansjacke: Huelle mit geradem Saum, Knopfleiste, Brusttaschen, dicker Fellkragen"""
    ny = f.g('Neck')[1]; hy = f.g('Hips')[1]; t = oberteil(f, farbe, .17, .045, hals=.02, mu=None, bis=1.93); bund(f, t, naht_, .055, ohne=lambda P: len(P) > 8 and abs(P[:, 0].mean()) < .5); s2 = saum(f, t, farbe, naht_, .06, tief=-.10)
    P = np.vstack([t.V, s2.V]); W = np.vstack([t.W, s2.W])
    def auf(x, y, ab=.03):
        d = np.hypot((P[:, 0] - x), (P[:, 1] - y)); q = d < .22; q &= P[:, 2] > 0; z = P[q][:, 2].max() if q.any() else .9; i = np.argmin(((P - [x, y, z])**2).sum(1)); return np.array([x, y, z + ab]), W[i]
    def band(L, r, c, kante=.3):
        A = [auf(*p) for p in L]; Q = np.array([a[0] for a in A]); Q[:, 2] = np.convolve(np.pad(Q[:, 2], 2, 'edge'), np.ones(5)/5, 'valid'); v, tt = rohr(Q, r, 6); f.dazu('nahtstoff', Teil(v, tt, np.tile(hexc(c), (len(v), 1)), np.repeat(np.array([a[1] for a in A]), 6, 0), kante=kante))
    y0, y1 = hy + .30, ny - .50
    band([(.0, y) for y in np.linspace(y0, y1, 40)], .022, '#1f2f49'); band([(.15, y) for y in np.linspace(y0, y1, 40)], .010, '#d29a4c'); band([(-.15, y) for y in np.linspace(y0, y1, 40)], .010, '#d29a4c')
    for i in range(5): p, w = auf(.075, y0 + .15 + (y1 - y0 - .3)*i/4, .02); f.dazu('knopf', Teil(*_knopf(p, .055), np.tile(w, (len(_knopf(p, .055)[0]), 1)), kante=.4))
    for s in (1, -1):   # Brusttaschen mit spitzer Klappe
        x0, x1, yo, yu = .42*s, .98*s, ny - 1.35, ny - 1.95; L = [(x0, yo), (x1, yo), (x1, yo - .22), ((x0 + x1)/2, yo - .34), (x0, yo - .22), (x0, yo)]; band([(a[0] + (b[0] - a[0])*q, a[1] + (b[1] - a[1])*q) for a, b in zip(L, L[1:]) for q in np.linspace(0, 1, 7)], .016, '#20304a')
        L = [(x0, yo - .22), (x0, yu), (x1, yu), (x1, yo - .22)]; band([(a[0] + (b[0] - a[0])*q, a[1] + (b[1] - a[1])*q) for a, b in zip(L, L[1:]) for q in np.linspace(0, 1, 8)], .010, '#d29a4c')
    # Fellkragen: umgelegter Wulst mit unruhiger Oberflaeche, vorn offen
    c = f.g('Neck'); na, ne = 90, 16; V = []; T = []; rng = np.random.default_rng(3)
    for i in range(na + 1):
        a = np.radians(20 + 320*i/na); hin = (1 - np.cos(a))/2; e = np.sin(np.pi*np.clip(i/na, .02, .98))**.35
        for j in range(ne + 1): b = 2*np.pi*j/ne; r = (.17 + .10*hin)*e*(1 + .10*np.sin(i*1.7 + j*2.3) + .08*np.sin(i*.9 - j*3.1)); R = .80 + .14*hin; V.append(c + np.array([np.sin(a)*(R + r*np.cos(b)*1.25), r*1.25*np.sin(b) + .02 - .46*(1 - hin)**1.2 + .16*hin, np.cos(a)*(R*.95 + r*np.cos(b)) + .10*(1 - hin)]))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, (i+1)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); T = np.array(T); N = normalen(V, T)
    if ((V - c)*N).sum() < 0: T = T[:, ::-1]
    f.dazu('fell', Teil(V, T, np.clip(hexc(kragen)*np.random.default_rng(1).uniform(.90, 1.06, (len(V), 1)), 0, 1), np.tile(f.nur('Spine2'), (len(V), 1)), kante=.6)); return f
def _knopf(p, r):
    v, t, c = dreh([(0, r*.5), (r*.8, r*.45), (r, r*.2), (r, 0)], 12, p=list(p), farbe='#c98f4a', rot=rotx(90)); return v, t, c

def perlen(f, n=34):
    c = f.g('Neck'); w = f.nur('Neck')*.35 + f.nur('Spine2')*.65; H = f.V[(f.V[:, 1] > c[1] - 1.2) & (f.V[:, 1] < c[1] + .8)]
    st = np.vstack([t.V for t in f.teile['kleidung']])
    P0 = np.vstack([H, st[(st[:, 1] > c[1] - 1.2) & (st[:, 1] < c[1] + .8)]])
    for i in range(n):
        a = 2*np.pi*i/n; v = (1 + np.cos(a))/2; y = c[1] + .16 - .36*v; d = np.arctan2(P0[:, 0], P0[:, 2] - c[2]); q = (abs(np.angle(np.exp(1j*(d - a)))) < .2) & (abs(P0[:, 1] - y) < .12); r = np.hypot(P0[q][:, 0], P0[q][:, 2] - c[2]); R = (np.percentile(r, 96) if q.any() else .6) + .035
        f.dazu('perle', Teil(*dreh([(.066*np.sin(t), -.066*np.cos(t)) for t in np.linspace(0, np.pi, 8)], 12, p=[np.sin(a)*R, y, c[2] + np.cos(a)*R], farbe='#f1e9da'), np.tile(w, (168, 1)), kante=.35))

def muede(f, ring, staerke=.6, fleck='#80543c'):   # weiche Augenringe (Mulde unter dem Auge, innen am dunkelsten), dazu ungleichmaessige Haut und ein paar Muttermale
    V, C, B = f.V, f.hautfarbe, _fig.base()[0]; vorn = B[:, 2] > .75; misch = lambda c, a: C.__setitem__(slice(None), C*(1 - np.clip(a, 0, 1)[:, None]) + hexc(c)*np.clip(a, 0, 1)[:, None])
    for sx, n in ((1, 'l'), (-1, 'r')):
        ex = B[_fig.gruppe(f'helper-{n}-eye')].mean(0); x = (B[:, 0] - ex[0])*sx; y = B[:, 1] - ex[1]; bogen = -.135 + .30*(x + .02)**2 - .10*np.clip(-x, 0, .2)
        misch(ring, staerke*np.exp(-((y - bogen)/.075)**2)*np.exp(-((x + .02)/.20)**4)*vorn); misch(ring, staerke*.45*np.exp(-((x + .17)/.055)**2 - ((y + .02)/.08)**2)*vorn)
    misch(fleck, np.clip(rausch(V, 2.4, 11)*1.3 - .15, 0, .34)*vorn); misch('#b98a70', np.clip(rausch(V, 1.5, 4)*.8 - .1, 0, .2)*vorn)
    f.st.strich([(.13, 7.165), (.22, 7.105), (.34, 7.088), (.46, 7.125)], .008, '#5e3230', 18, 'mitte', True)   # feine Linie unter der Mulde
    return f

@be
def daniel():
    f = Figur(dict(name='Daniel', makro=dict(gender=1, age=.45, muscle=.52, weight=.42, height=.62))); nase_zart(f); f.striche_gesicht().augen().mund(zahn='#f6f1e4')
    f.haar(dict(pony=36, seite=4, hinten=-30, farbe='#241813', wild=.2, dicke=.05, stirn=38)); locken(f, '#33221a'); f.kleid('toigo_wool_pants', ['#3b3a3f']).kleid('shoes05', ['#8c4b2a', '#e8dcc4'], name2='schuhe'); schuhe_kurz(f)
    ny = f.g('Neck')[1]; f.huelle(lambda V: region(f, 'Spine2', 'Neck', 'Shoulder', 'Spine1', ab=.5) & (V[:, 1] > ny - 1.6) & (V[:, 1] < ny + .10), .05, '#ece7da', glatt=3, weg=False); borte(f, f.teile['kleidung'][-1], hexc('#d8d2c2'), .035); jacke(f, '#4f7196', '#3d5a7c', '#e9dcc0'); buendchen(f, '#3d5a7c'); muede(f, '#24121c', 1.0); return naht(f)
def lippen_zu(f, soll=-.030):   # Lippen im Ruhezustand ganz schliessen: Ober- und Unterlippe ruecken je zur Haelfte aufeinander zu, je Stelle gemessen
    s = f.M['spalt'][:, 1]; V = f.V; B = _fig.base()[0]; vorn = (B[:, 2] > 1.2) & (np.abs(B[:, 0]) < .30) & (np.abs(B[:, 1] - 6.61) < .30); X = np.linspace(-.24, .24, 17); sk = f.ks[0]
    o = vorn & (s > .012) & (np.abs(B[:, 1] - 6.61) < .035); u = vorn & (s < -.011) & (np.abs(B[:, 1] - 6.60) < .03)
    def rand(m, fn): return np.array([fn(V[m & (np.abs(B[:, 0] - x) < .035), 1], default=np.nan) for x in X])
    g = rand(o, lambda a, default: a.min() if len(a) else default) - rand(u, lambda a, default: a.max() if len(a) else default); ok = ~np.isnan(g); d = np.interp(B[:, 0], X[ok], np.maximum(g[ok] - soll, 0))/2; print('Lippenspalt', np.nanmax(g).round(3))
    f.V = V + np.stack([0*d, np.where(vorn, -d*np.clip(s/.030, 0, 1) + d*np.clip(-s/.026, 0, 1), 0), 0*d], 1); return f

@be
def vermieterin():
    f = Figur(dict(name='Vermieterin', makro=dict(gender=0, age=.72, muscle=.38, weight=.50, height=.44))); lippen_zu(f); f.striche_gesicht().augen().mund(zahn='#f7f3ea')
    f.haar(dict(pony=38, seite=10, hinten=-26, farbe='#cfcac2', wild=.05, dicke=.04, stirn=33)); knotenhaar(f, '#dcd8d0'); ny = f.g('Neck')[1]
    f.kleid('toigo_ballet_flats', ['#4a2028']); f.huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Foot', ab=.5) & (V[:, 1] < f.g('Hips')[1] - 2) & (V[:, 1] > V[:, 1].min() + .9), .02, '#c9a58c', glatt=2)
    f.huelle(lambda V: region(f, 'Spine2', 'Neck', 'Shoulder', 'Spine1', ab=.5) & (V[:, 1] > ny - .75) & (V[:, 1] < ny + .22), .035, '#f3ecdd', glatt=3, weg=False); borte(f, f.teile['kleidung'][-1], hexc('#e2d8c4'), .035)
    rock(f, 3.4, .55, '#4d3550', falten=0); t = oberteil(f, '#c9637a', .15, .035, hals=.02, bis=1.95); bund(f, t, '#b04f66', .06, ohne=lambda P: len(P) > 8 and abs(P[:, 0].mean()) < .5 and P[:, 1].mean() < f.g('Hips')[1] + 1.4); saum(f, t, '#c9637a', '#b04f66', .055, tief=-.45); perlen(f); return naht(f)

def still(st):
    m = dict(gender=1, age=.52, muscle=.36, weight=[.30, .26, .20, .06][st - 1], height=[.66, .67, .70, .80][st - 1]); lang = {1: {}, 2: {}, 3: dict(Neck=1.18, ForeArm=1.08), 4: dict(Neck=1.55, Arm=1.12, ForeArm=1.30, Hand=1.12, **{f'{s}Hand{q}{i}': 1.55 for s in ('Left', 'Right') for q in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)})}[st]
    f = Figur(dict(name='Der stille Mann', makro=m, strecken=lang)); nase_zart(f); f.striche_gesicht().augen().mund(zahn='#d8cfb8' if st < 4 else '#b8ab88'); rng = np.random.default_rng(5)
    if st == 4: kiefer_haengt(f, 1.8); f.V = f.V + f.M['schrei']*.55; x = f.V[f.hinten, 0]; f.V[f.hinten] += np.stack([-x*.42, 0*x, -(.16 + .55*np.abs(x))], 1)
    V, C = f.V, f.hautfarbe
    if st > 1:   # Haut wird stumpf wie nasser Putz, Haende mit
        a = np.clip(rausch(V, 1.6, 2)*.8 + .25, 0, 1)[:, None]*[0, .22, .45, .7][st - 1]; C[:] = C*(1 - a) + hexc('#9c927a')*a; b = np.clip(rausch(V, 4.2, 7)*1.6 - .5, 0, 1)[:, None]*[0, .15, 0, 0][st - 1]; C[:] = C*(1 - b) + hexc('#5c5140')*b
    f.haar(dict(pony=36, seite=8, hinten=-28, farbe='#5d4c33', wild=.1, dicke=.04, stirn=36) if st < 4 else dict(pony=60, seite=30, hinten=-30, farbe='#5a4c36', wild=1.2, dicke=.05, breite=7, reihen=1, stirn=50, glatze=True)); h = Haft(f)
    if st < 4: scheitelhaar(f, ['#7a6644', '#76633f', '#665636'][st - 1], [0, .4, 1.3][st - 1])
    if st == 2:   # Lippen verschwinden unter dem Papier
        B0 = _fig.base()[0]; w2 = np.exp(-((B0[:, 0]/.30)**2 + ((B0[:, 1] - 6.60)/.17)**2)**2)*(B0[:, 2] > .6); C[:] = C*(1 - w2[:, None]) + hexc('#cfc2a0')*w2[:, None]; f.V[:, 2] -= .10*w2; f.teile.pop('mund', None)
    if st == 2: papier(f, lambda x, y: .14 - np.hypot(np.maximum(abs(x + .03) - .36, 0), np.maximum(abs(y - 6.58) - .13, 0))*1.0, seed=2); streifen(f, h, -.36, 6.74, (-.5, .35, .2), .22, .16, 3, 2.0)
    if st == 3:
        V0 = _fig.base()[0]; tief = lambda: np.exp(-((V0[:, 0]/.30)**2 + ((V0[:, 1] - 6.60)/.19)**2)**1.4)*(V0[:, 2] > .6); alt = f.V.copy()
        papier(f, lambda x, y: np.minimum(1.6*(7.98 - y), .8*(y - 6.05)), seed=5, loch=[(.31, 7.28, .27, .165), (-.31, 7.28, .27, .165)], eindruck=.16, dunkel=.12); f.V = alt.copy(); f.V[:, 2] -= .55*tief(); f.teile.pop('mund', None)
        for i, (x, y, w, l, b) in enumerate([(-.46, 7.66, (-.8, .5, .2), .40, .20), (.44, 7.02, (.9, -.2, .3), .46, .17), (-.44, 6.86, (-.9, -.5, .3), .50, .16), (.20, 7.90, (.3, 1, .2), .30, .22), (.24, 6.34, (.5, -1, .4), .36, .15)]): streifen(f, h, x, y, w, l*1.1, b*1.45, i, 2.0)
    if st == 4:
        for q in ('lid_l', 'lid_r', 'auf_l', 'auf_r', 'kneif_l', 'kneif_r', 'blinzeln', 'weit', 'schmal'):
            if q in f.M: f.M[q] = f.M[q]*0
        papier(f, lambda x, y: .8 + 0*x, seed=9, loch=[(-.31, 7.28, .235, .20), (.0, 6.60, .33, .17), (.42, 7.86, .13, .09), (-.50, 6.98, .07, .10)], glatt=2, dunkel=.25, beule=[(.31, 7.28, .17, .13)])
        L = [(-.50, 7.62, (-.8, .3, .3), .70, .22), (.50, 7.44, (.9, .2, .3), .62, .20), (.46, 6.98, (.9, -.6, .4), .95, .20), (-.46, 6.80, (-.9, -.6, .4), .90, .22), (.12, 8.02, (.2, 1, .4), .55, .26), (-.26, 7.96, (-.5, 1, .3), .60, .20), (.34, 6.40, (.5, -1, .3), .80, .18), (-.32, 6.36, (-.5, -1, .3), .95, .17), (-.10, 6.24, (0, -1, .5), .60, .20), (.18, 6.80, (.4, .5, .8), .40, .12), (-.16, 6.80, (-.4, .5, .8), .34, .11)]
        for i, (x, y, w, l, b) in enumerate(L): streifen(f, h, x, y, w, l*1.25, b*1.6, i + 10, 1.2 + 1.5*rng.random())
        for x0, x1, r in ((-.17, -.10, .030), (-.05, -.09, .022), (.07, .10, .034), (.18, .12, .024), (.0, .05, .014)): faden(h, (x0, 6.70), (x1, 6.49), r, '#d8ccaa', durch=.05)   # Papierfasern und Kleister quer im Mund
        for i in range(13): x = rng.uniform(-.22, .22); faden(h, (x, 6.69 if i % 2 else 6.51), None, rng.uniform(.007, .014), '#e4dabc', haengt=rng.uniform(.10, .34))
        K = f.kf; S_ = K.skal; B = Bund()
        for i in range(60):   # letzte Haarstraehnen kleben am Schaedel
            a = rng.uniform(-170, 170); e = rng.uniform(34, 70) if abs(a) < 60 else rng.uniform(5, 70); u = np.linspace(0, 1, 16); a1 = a + np.sign(a)*rng.uniform(10, 40); P = [K.p(D(a + (a1 - a)*q), D(e*(1 - q) - 8*q), .03 + .02*np.sin(q*8 + i)) for q in u]; q0 = P[-1]; P += [q0 + np.array([.03*np.sin(q*5 + i), -rng.uniform(.3, .4)*2*q, 0])*S_ for q in np.linspace(.1, 1, 8)]; B.dazu(P, S_*rng.uniform(.010, .020), hexc('#4d412f')*rng.uniform(.7, 1.3))
        B.fertig(f, 'locken')
    brille(f, '#2c1d14', eckig=True)
    f.kleid('toigo_wool_pants', ['#34343c']).kleid('shoes03', ['#2e221a'], name2='schuhe'); schuhe_kurz(f); g = ['#8b9097', '#858a90', '#7c8085', '#70737a'][st - 1]; gd = ['#777c84', '#71767d', '#686c72', '#5b5e64'][st - 1]
    t = oberteil(f, g, .14, .05, hals=.06, bis=1.90); bund(f, t, gd, .075, ohne=lambda P: len(P) > 8 and abs(P[:, 0].mean()) < .5 and P[:, 1].mean() < f.g('Hips')[1] + 1.4); s2 = saum(f, t, g, gd, .06)
    return naht(f)
@be
def still1(): return still(1)
@be
def still2(): return still(2)
@be
def still3(): return still(3)
@be
def still4(): return still(4)

def schuhe_kurz(f, hoch=1.05):   # Schuhschaft unter der Hose abschneiden, sonst drueckt er hinten durch den Stoff
    b = min(t.V[:, 1].min() for t in f.teile['schuhe'])
    for t in f.teile['schuhe']: T = np.asarray(t.T); t.T = T[(t.V[T][:, :, 1] < b + hoch).all(1)]
    return f

def baum(n): p = AUS + 'be-' + n + '.glb'; BE[n]().fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(BE))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1500:])
