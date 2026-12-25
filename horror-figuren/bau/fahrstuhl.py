"""Figuren fuer "Drei Personen" (fahrstuhl). Aufruf: MH_DATA=<ordner> python3 fahrstuhl.py [name ...]  ->  web/modelle/fa-<name>.glb
ben: Ende 20, rotblonde Locken, senfgelbe Jacke. wolff: um 50, silberblonder Kurzhaarschnitt, petrolfarbener Mantel.
dritter: der Mann im Spiegel. Eigene Idee: Aus seinem Mund greifen Finger, von innen, als wollten die Fahrgaeste vor ihnen wieder heraus.
Eigene Regler: griff0..griff9 (jeder Finger kruemmt sich). Nichts an gemeinsamen Dateien geaendert, die Gesichter werden zur Laufzeit ins Register eingetragen."""
import copy, sys, os
import numpy as np
from alle import *
import figur as _fig, koepfe
from monster import Haft, _rohr, _basis, faden, ader, kiefer_haengt
from koepfe import k, R as RS
_platte = _fig.nagelplatte
def _platte_glatt(P, N, W, q, farbe, rand):   # Nagel bleibt eine starre, glatte Platte knapp ueber der Haut
    t = _platte(P, N, W, q, farbe, rand); n = np.asarray(N).mean(0); t.V = t.V + n/np.linalg.norm(n)*.007; t.W = np.tile(np.asarray(t.W).mean(0), (len(t.V), 1)); return t
_fig.nagelplatte = _platte_glatt
koepfe.KOEPFE.update({
 'fahrstuhl.ben': k(dict(kopf=[('breit', .55), ('oval', .5)], kiefer=[('grube', .5), ('lang', .35)], augen=['mittel', ('hochsitzend', .5)], nase=[('gerade', .8), ('breit', .25)], mund=[('breit', .55), ('voll', .35)], ohr=[('gross', .6), ('rund', .5)], wange=('flach', .7), koerper=[('fass', .5), ('langbeinig', .3)]),
    dict(jung=1, form='gerade', brauen=.062, braue='#8a4a22', lidform='normal', nase='gerade', ecken=0, kinn='grube'), dict(haut='#eebd9c', lippe='#b8665a', wange='#e2876a'), augen=dict(rp=.14, ri=.43, iris='#3f7f8a')),
 'fahrstuhl.wolff': k(dict(kopf=[('schmal', .4), ('eckig', .45)], kiefer=[('kantig', .45), ('spitz', .3)], augen=['mandel', ('weit', .4)], nase=[('spitz', .7), ('lang', .25)], mund=[('breit', .35), ('voll', .22)], ohr=('klein', .8), wange=('hoch', .9), koerper=[('schmal', .5), ('schwanenhals', .35)]),
    dict(form='bogen', brauen=.040, braue='#8c7a5e', lidform='mandel', nase='gerade', wimpern=3, falten=0, ecken=0, kinn=0), dict(haut='#e9c7ae', lippe='#a8434a'), augen=dict(rp=.12, ri=.40, iris='#5c6f3c')),
 'fahrstuhl.dritter': k(dict(kopf=['hager', ('eierkopf', .9)], kiefer=[('lang', 1.1), ('weich', .6)], augen=['weit', ('haengend', .8), 'tief'], nase=('winzig', .8), mund=('breit', 1.5), ohr=('kurz', 1.2), wange=('hohl', 1.3), stirn=('schlaefen', 1.1), koerper=['schwanenhals', 'rundruecken', 'schmal']),
    dict(brauen=0, lidform='haengend', nase=0, falten=0, stirn=2, hohl=0, ringe=0, ecken=0, kinn=0), dict(haut='#c3beac', lippe='#7d6a66', mund='#1a070a', nagel='#8f8463', nagelrand='#4a4030', ringstark=.55, ring='#6d5560'), augen=dict(weiss='#ddd8c4', rp=.035, ri=.16, iris='#8d9a8e', adern=False), mund=dict(zunge='#3a1a20', fleisch='#2a0f14')),
})
FA = {}
def fa(fn): FA[fn.__name__] = fn; return fn

def glattstufe(x, a, b): x = np.clip((x - a)/(b - a), 0, 1); return x*x*(3 - 2*x)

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


def seitenstraehnen(f, farbe, seed=4):
    """Deckstraehnen vom Scheitel ueber die Schlaefe bis zum Kiefer: schliessen die Querfalte zwischen Haube und Seitenhaar"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); V = []; T = []; C = []; o = 0
    for sg in (-1, 1):
        for i in range(11):
            a = 46 + i*4.6; n = 20; L = np.linspace(0, 1, n); e = 58 - 84*L; P = np.array([K.p(np.radians(sg*(a + 5*np.sin(l*2.2))), np.radians(max(x, -6)), .125 + .125*np.sin(np.pi*min(1, l*1.25))**.8 + .02*rng.uniform(-1, 1)*0) for x, l in zip(e, L)]); tief = np.clip(-6 - e, 0, None); P[:, 1] -= tief/20*.62*S; v, t = rohr(P, S*.062*np.sin(np.pi*np.clip(L*.90 + .05, 0, 1))**.45*(1 - .85*glattstufe(L, .70, 1.)) + .002, 8); V.append(v); T.append(t + o); C.append(np.tile(col*rng.uniform(.90, 1.10), (len(v), 1))); o += len(v)
    f.an('Head', (np.vstack(V), np.vstack(T), np.vstack(C)), name='knoten', kante=.25); return f

def rumpf(f, V): return region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'LeftUpLeg', 'RightUpLeg', ab=.3) & (V[:, 1] > f.g('Hips')[1] - .55) | (V[:, 1] > f.g('Hips')[1] - .55) & ~region(f, 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', *[x + y for x in ('Left', 'Right') for y in ('Hand', 'HandThumb1', 'HandThumb2', 'HandThumb3', 'HandIndex1', 'HandIndex2', 'HandIndex3', 'HandMiddle1', 'HandMiddle2', 'HandMiddle3', 'HandRing1', 'HandRing2', 'HandRing3', 'HandPinky1', 'HandPinky2', 'HandPinky3')], ab=.35)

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

def rolli(f, farbe, hoch=.42, ab=.07, tief=1.1):
    ny = f.g('Neck')[1]; f.huelle(lambda V: region(f, 'Spine2', 'Neck', 'Shoulder', ab=.5) & (V[:, 1] > ny - tief) & (V[:, 1] < ny + hoch), ab, farbe, glatt=2, weg=False); borte(f, f.teile['kleidung'][-1], hexc(farbe)*.8, .045); return f

def leiste(f, farbe, y0, y1):   # Reissverschluss vorn: schmales Band mit Zaehnchen und Schieber
    P = np.vstack([t.V for t in f.teile['kleidung']]); ys = np.linspace(y0, y1, 60); z = np.array([P[(abs(P[:, 1]-y) < .22) & (abs(P[:, 0]) < .30)][:, 2].max(initial=0) for y in ys]); z = np.convolve(np.pad(z, 3, 'edge'), np.ones(7)/7, 'valid') + .035
    V = []; T = []; C = []; W = []; hy = f.g('Hips')[1]; sy = f.g('Spine2')[1]
    def gew(y): u = np.clip((y - hy)/1.2, 0, 1); q = np.clip((y - sy + .6)/1., 0, 1); return (f.nur('Hips')*(1-u) + f.nur('Spine1')*u)*(1-q) + f.nur('Spine2')*q
    for i, (y, zz) in enumerate(zip(ys, z)):
        for x in (-.11, -.045, .045, .11): V.append((x, y, zz + (.02 if abs(x) < .1 else 0))); C.append(hexc('#c9c6bc')*(1 if i % 2 else .55) if abs(x) < .1 else hexc(farbe)); W.append(gew(y))
    for i in range(59):
        for j in range(3): a = i*4 + j; T += [(a, a+1, a+4), (a+1, a+5, a+4)]
    f.dazu('leiste', Teil(np.array(V), np.array(T), np.array(C), np.array(W), kante=.3))

@fa
def ben():
    f = Figur(dict(name='Ben', makro=dict(gender=1, age=.46, muscle=.55, weight=.70, height=.60)))
    f.striche_gesicht().augen().mund(zahn='#f4efe2')
    f.haar(dict(pony=34, seite=2, hinten=-24, farbe='#7d3f1a', wild=.6, dicke=.07, breite=15, reihen=2, scheitel=14, stirn=40)); locken(f, '#b0602a', .22)
    f.kleid('toigo_wool_pants', ['#35435c']).kleid('shoes05', ['#e9e4d8', '#3a3f4c']); rolli(f, '#4c5a68', .34, ab=.05, tief=.12)
    hinten_glatt(f.teile['kleidung'][-3], f.g('Hips')[1] - 3.2, f.g('Hips')[1] + 1.2)
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mitte = f.g('Spine')
    def form(P):   # gerade geschnitten: faellt von der Brust bis zur Huefte statt an der Taille anzuliegen
        P = P.copy(); u = np.clip((ny - 1.7 - P[:, 1])/1.2, 0, 1)*(abs(P[:, 0]) < 2.2); c = mitte[[0, 2]]; d = P[:, [0, 2]] - c; r = np.linalg.norm(d, axis=1); w = np.arctan2(d[:, 1], d[:, 0]); soll = 1/np.sqrt((np.cos(w)/1.86)**2 + (np.sin(w)/1.42)**2); arm = ~region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'LeftUpLeg', 'RightUpLeg', ab=.0)
        n = np.maximum(r, soll); P[:, [0, 2]] = c + d*((1-u) + u*n/np.maximum(r, 1e-6))[:, None]; return P
    f.huelle(lambda V: (armmaske(f, V, 1.93) | rumpf(f, V)) & (V[:, 1] < ny + .05), .16, '#d99a26', glatt=6, falten=.05); t = f.teile['kleidung'][-1]; leib = (t.W[:, [f.kn.index('mixamorig:' + q) for q in ('LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm')]].sum(1) < .25)
    t.V[leib] = form(t.V[leib]); brust_glatt(t, leib, ny); t.N = np.asarray(_fig.normalen(t.V, t.T)); u = ny - t.V[:, 1]; g = (.85*leib*glattstufe(u, .7, 1.3)*(1 - glattstufe(u, 3.2, 3.9))*np.clip(t.N[:, 2]*3, 0, 1))[:, None]; N = t.N*(1 - g) + np.stack([t.V[:, 0]*.42, 0*u + .08, 0*u + 1], 1)*g; t.N = N/np.linalg.norm(N, axis=1)[:, None]; borte(f, t, hexc('#8a5c14'), .07)
    leiste(f, '#5c3d10', t.V[leib & (abs(t.V[:, 0]) < .4)][:, 1].min() + .10, ny - .35); kapuze(f, '#c98a1e', '#8a5c14', unten=True); return f

def brust_glatt(t, leib, ny):   # Jacke vorn ohne Falte unter der Brust (gab im Spiegelbild einen dunklen Strich)
    T = np.asarray(t.T); E = np.unique(np.sort(np.concatenate([T[:, [i, (i+1) % T.shape[1]]] for i in range(T.shape[1])]), 1), axis=0); n = len(t.V); gr = np.bincount(E.ravel(), minlength=n); u = ny - t.V[:, 1]
    g = leib*glattstufe(u, .9, 1.4)*(1 - glattstufe(u, 3.0, 3.6))*np.clip(np.asarray(_fig.normalen(t.V, t.T))[:, 2]*3, 0, 1)*(1 - glattstufe(abs(t.V[:, 0]), 1.2, 1.7)); z = t.V[:, 2].copy()
    for _ in range(60): z += (( np.bincount(E[:, 0], z[E[:, 1]], n) + np.bincount(E[:, 1], z[E[:, 0]], n))/np.maximum(gr, 1) - z)*g*.7
    t.V[:, 2] = np.maximum(z, t.V[:, 2] - .03)

def hinten_glatt(t, a, b, st=.85):   # Gesaess: Licht wie auf einer glatten Woelbung (sonst dunkle Flecken beim Umdrehen)
    N = np.asarray(t.N if t.N is not None else _fig.normalen(t.V, t.T), float); y = t.V[:, 1]; g = (st*glattstufe(y, a, a + .6)*(1 - glattstufe(y, b - .5, b))*np.clip(-N[:, 2]*3 + .4, 0, 1))[:, None]
    M = N*(1 - g) + np.stack([N[:, 0]*.8, 0*y + .12, 0*y - 1], 1)*g; t.N = M/np.linalg.norm(M, axis=1)[:, None]

def flach(f):   # Mantel faellt vorn als glatte Woelbung, statt die Brust nachzuzeichnen (sonst dunkle Schattenflecken)
    for t, d in ((f.teile['kleidung'][-2], 0), (f.teile['leiste'][-1], .03)):
        V = t.V = np.array(t.V, float); x, y, z = V.T; n = 1 if d else np.clip(np.asarray(_fig.normalen(V, t.T))[:, 2]*3 - .1, 0, 1)
        ziel = np.interp(y, [.6, 1.5, 3.0, 4.0, 4.9], [1.56, 1.55, 1.56, 1.46, 1.16])*np.sqrt(np.clip(1 - (x/2.15)**2, .1, 1)) + d
        g = glattstufe(y, .7, 1.7)*(1 - glattstufe(y, 4.3, 5.0))*(1 - glattstufe(abs(x), 1.35, 1.75))*n; V[:, 2] = z + (ziel - z)*g
        if not d: t.N = _fig.normalen(V, t.T)

@fa
def wolff(wild=.22, seed=1):
    f = Figur(dict(name='Frau Wolff', makro=dict(gender=0, age=.54, muscle=.42, weight=.34, height=.52)))
    f.striche_gesicht().augen().mund(zahn='#efe8d6')
    f.haar(dict(pony=30, seite=-14, hinten=-16, langvorn=1.30, lang=1.32, farbe='#cbbd9c', wild=wild, dicke=.15, breite=15, scheitel=-30, stirn=42, bausch=.35), seed); feinhaar(f, '#cbbd9c'); seitenstraehnen(f, '#cbbd9c')
    f.kleid('toigo_wool_pants', ['#2b2b33']).kleid('toigo_ankle_boots_female', ['#4a2a22']); rolli(f, '#efe6d4', .40, tief=.75)
    t = f.teile['kleidung'][-2]; g = 1 - glattstufe(t.V[:, 1], f.g('Neck')[1] - .30, f.g('Neck')[1] + .02); t.V = t.V - np.asarray(_fig.normalen(t.V, t.T))*(.10*g)[:, None]; t = f.teile['kleidung'][-1]; t.T = np.asarray(t.T)[(t.V[np.asarray(t.T)][..., 1] > f.g('Neck')[1] - .10).all(1)]   # unter dem Mantel flach, ohne Saumwulst
    for t in f.teile['kleidung'][:1]:   # Hosenbund unter dem Mantel schmaler, sonst schaut er beim Beugen an der Taille heraus
        g = glattstufe(t.V[:, 1], f.g('Hips')[1] - 3.8, f.g('Hips')[1] - 1.8)[:, None]; m = np.array([0, 0, t.V[:, 2].mean()]); t.V = t.V*(1 - g) + ((t.V - m)*[.90, 1, .88] + m)*g
    mantel(f, '#1f6a70', .16, 3.6, .15); flach(f); hinten_glatt(f.teile['kleidung'][-2], f.g('Hips')[1] - 4.5, f.g('Hips')[1] + .8)
    for t in list(f.teile['kleidung'][-2:]):
        if np.abs(t.V[:, 0]).max() > 3: borte(f, t, hexc('#154c51'), .05)
    return knoepfe(f, '#d9c48a', 4, .20, True)

def finger(f, h, nr, P, r, farbe, na):
    """Ein Finger, der von innen ueber die Lippe greift. P: Punkte von innen nach aussen (Kopfmass), r Dicke. Regler griff<nr>: die Kuppe zieht sich zusammen."""
    P = np.array(P, float); u = np.linspace(0, 1, 22); q = np.linspace(0, 1, len(P)); from_ = lambda i: np.interp(u, q, P[:, i])
    from scipy.interpolate import CubicSpline
    K = CubicSpline(q, P)(u); tg = np.gradient(K, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); s = r*(1 + .20*np.exp(-((u - .42)/.06)**2) + .16*np.exp(-((u - .72)/.05)**2))*np.where(u > .90, np.sqrt(np.clip(1 - ((u - .90)/.105)**2, .02, 1)), 1)
    aus = K - np.array([0, 0, 0]); m = 12; V = []; C = []; T = []; c = hexc(farbe); dunkel = hexc('#2a1014')
    oben = np.zeros_like(K)
    for i in range(len(K)):   # 'oben' = Fingerruecken: von Mundmitte weg nach vorn
        a = np.array([0, 0, 1.]) + .25*(K[i] - P[0])*[0, 1, 0]; a -= tg[i]*(a @ tg[i]); a /= np.linalg.norm(a); oben[i] = a
    for i in range(1, len(K)): a = oben[i-1]*.55 + oben[i]*.45; a -= tg[i]*(a @ tg[i]); oben[i] = a/np.linalg.norm(a)
    for i in range(len(K)):
        b = np.cross(tg[i], oben[i])
        for j in range(m):
            w = 2*np.pi*j/m; V.append(K[i] + s[i]*(np.cos(w)*oben[i]*.92 + np.sin(w)*b)); g = np.clip((.30 - u[i])/.30, 0, 1); kn = np.exp(-((u[i] - .42)/.035)**2)*.30 + np.exp(-((u[i] - .72)/.03)**2)*.26; q2 = c*(1 - g) + dunkel*g; q2 = q2*(1 - kn*(np.cos(w) > .2)); C.append(q2*(1 - .22*max(0, (u[i] - .9)/.1)))
    for i in range(len(K) - 1):
        for j in range(m): a, b = i*m + j, i*m + (j+1) % m; T += [(a, b, a+m), (b, b+m, a+m)]
    V.append(K[-1] + tg[-1]*s[-1]*.4); C.append(c*.8); T += [((len(K)-1)*m + j, (len(K)-1)*m + (j+1) % m, len(V)-1) for j in range(m)]
    V = np.array(V); T = np.array(T); Kv = np.r_[np.repeat(u, m), 1.]
    def beug(X, uu):   # Kruemmen: Glieder drehen sich an den beiden Gelenken nach innen
        X = X.copy()
        for g0, w in ((.72, .55), (.42, .38)):
            i = int(np.argmin(abs(u - g0))); p = K[i]; ax = np.cross(tg[i], oben[i]); ax /= np.linalg.norm(ax); k_ = np.clip((uu - g0 + .03)/.06, 0, 1); d = X - p; w_ = (-w*k_)[:, None]; X = p + d*np.cos(w_) + np.cross(ax, d)*np.sin(w_) + ax*(d @ ax)[:, None]*(1 - np.cos(w_))
        return X
    Mo = {f'griff{nr}': beug(V, Kv) - V, **{}}
    kw = f.nur('Head'); f.dazu('finger', Teil(V, T, np.array(C), np.tile(kw, (len(V), 1)), Mo, kante=.8))
    # Nagel: gewoelbte Platte auf dem letzten Glied, schmutziger Rand
    N = []; NT = []; NC = []; ku = np.linspace(.845, .985, 7)
    for a, uu in enumerate(ku):
        i = min(int(uu*21), 20); fr = uu*21 - i; p = K[i]*(1-fr) + K[i+1]*fr; t_ = tg[i]; o = oben[i]; b = np.cross(t_, o); rr = np.interp(min(uu, .92), u, s); br = rr*.72*np.sqrt(np.clip(1 - (abs(uu - .905)/.082)**3, .16, 1))
        for j in range(-3, 4): x = j/3; N.append(p + b*br*x + o*(rr*.92*np.sqrt(1 - .50*x*x) + .016)); NC.append(hexc(na)*(.62 if a >= 5 or abs(j) == 3 else 1.))
    for a in range(6):
        for j in range(6): p = a*7 + j; NT += [(p, p+1, p+7), (p+1, p+8, p+7)]
    N = np.array(N); f.dazu('finger', Teil(N, np.array(NT), np.array(NC), np.tile(kw, (len(N), 1)), {f'griff{nr}': beug(N, np.repeat(ku, 7)) - N}, kante=.3))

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

def schlips(f):   # Krawatte ohne Innenlinien, etwas vor dem Hemd; kleine Loecher im Netz schliessen
    for t in f.teile['kleidung']:
        C = np.asarray(t.C); rot = (C[:, 0] > C[:, 1]*1.8) & (C[:, 0] > C[:, 2]*1.6)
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

@fa
def dritter():
    f = Figur(dict(name='Der Dritte', makro=dict(gender=1, age=.74, muscle=.30, weight=.10, height=.72), strecken=dict(Neck=1.28, ForeArm=1.18)))
    alt = f.st.strich; f.st.strich = lambda P, dicke=.012, farbe='#0b090c', n=None, form='mitte', beide=False, heben=.012, wachs=None: None if wachs else alt(P, dicke, farbe, n, form, beide, heben, wachs)   # keine Gefuehlsfalten: das Gesicht ist starr
    f.striche_gesicht().augen(); f.st.strich = alt
    # fast kahl: lange, nasse Straehnen kleben quer ueber dem Schaedel und haengen an den Seiten herunter
    f.kf = K = Kopfform(f.V, f.J, f.kopf*f.masst()); hs = K.skal; rng = np.random.default_rng(4); HV = []; HT = []; HC = []; o = 0
    for i in range(46):
        s_ = 1 if i % 2 else -1; a0 = rng.uniform(100, 200)*s_ if i > 14 else rng.uniform(25, 60)*s_; a1 = s_*rng.uniform(62, 150); e0 = rng.uniform(48, 80); fall = rng.uniform(.25, 1.25)
        U = np.linspace(0, 1, 16); G = [K.p(np.radians(a0 + (a1 - a0)*u), np.radians(e0 + (4 - e0)*u), .022 + .012*np.sin(u*9 + i)) for u in U]; q = G[-1]; ri = K.richt(np.radians(a1), 0); G += [q + np.array([.04*np.sin(u*5 + i), -fall*u, 0])*hs + ri*hs*(.05*np.sin(u*3) - .02) for u in np.linspace(.08, 1, 12)]
        v, t = rohr(G, hs*rng.uniform(.014, .030)*np.r_[np.linspace(.4, 1, 6), np.ones(14), np.linspace(1, .15, 8)], 5); HV.append(v); HT.append(t + o); HC.append(np.tile(hexc('#2b2723')*rng.uniform(.7, 1.3), (len(v), 1))); o += len(v)
    f.an('Head', (np.vstack(HV), np.vstack(HT), np.vstack(HC)), name='haare', kante=.2)
    f.kleid('toigo_male_suit_tie_and_jacket', ['#22242b', '#5a1f24', '#a9b4c4'], 3); schlips(f); buendchen(f, '#22242b'); f.kleid('shoes03', ['#0f0e11'])
    # Nase eingefallen: Haut darueber glattgezogen
    V0 = _fig.base()[0]; g = np.clip(1.6 - np.sqrt((V0[:, 0]/.17)**2 + ((V0[:, 1] - 6.98)/.16)**2), 0, 1)*(V0[:, 2] > 1.0); TT = _fig.koerper(); E_ = np.unique(np.sort(np.vstack([TT[:, [0, 1]], TT[:, [1, 2]], TT[:, [2, 0]]]), 1), axis=0); dg = np.zeros(len(V0)); np.add.at(dg, E_.ravel(), 1)
    for _ in range(160): A = np.zeros_like(f.V); np.add.at(A, E_[:, 0], f.V[E_[:, 1]]); np.add.at(A, E_[:, 1], f.V[E_[:, 0]]); f.V = f.V + (A/np.maximum(dg, 1)[:, None] - f.V)*(g*.8)[:, None]
    # Kiefer haengt, Mund weit offen
    kiefer_haengt(f, 1.0); f.V = f.V + f.M['schrei']*.62; x = f.V[f.hinten, 0]; f.V[f.hinten] += np.stack([-x*.42, 0*x, -(.16 + .55*np.abs(x))], 1); h = Haft(f); ks = f.ks; rng = np.random.default_rng(12)
    li = [493, 523, 474, 520]; mu = f.V[li].mean(0)
    # Lippenrand vermessen: Oberlippe und Unterlippe je Seitenlage (vorderste Hautpunkte)
    def p(x, y): return h.punkt(x, y)[0]
    hf = f.f['haut']; ton = ['#d8b49a', '#c9a184', '#b98b74', '#d3aa94', '#c7b09c']; nr = 0
    for x, art, breit, lang in ((-.205, 'o', -.10, .34), (-.085, 'o', -.05, .43), (.050, 'o', .02, .40), (.185, 'o', .10, .30)):      # vier Finger ueber die Oberlippe
        a = p(x, 6.665); b = p(x + breit*.45, 6.80); c = p(x + breit, 6.80 + lang*.62)
        finger(f, h, nr, [mu + np.array([x*.30, -.12, -.62])*ks, a*[1, 0, 1] + [0, a[1] - .10, -.10], a + [0, -.045, .085], b + [0, 0, .078], c + [0, 0, .078]], .070, ton[nr % 5], '#a99a74'); nr += 1
    for x, breit, lang in ((-.215, -.07, .27), (-.095, -.03, .36), (.035, .02, .38), (.16, .05, .30)):   # vier ueber die Unterlippe
        a = p(x, 6.545); b = p(x + breit*.45, 6.42); c = p(x + breit, 6.42 - lang*.62)
        finger(f, h, nr, [mu + np.array([x*.35, -.30, -.60])*ks, a*[1, 0, 1] + [0, a[1] + .07, -.10], a + [0, .045, .085], b + [0, 0, .078], c + [0, 0, .078]], .068, ton[(nr + 2) % 5], '#a99a74'); nr += 1
    for sx, dy in ((1, .06), (-1, -.04)):   # je einer zieht einen Mundwinkel zur Seite
        a = p(.27*sx, 6.62 + dy); b = p(.38*sx, 6.66 + dy*1.6); c = p(.52*sx, 6.76 + dy*2.4)
        finger(f, h, nr, [mu + np.array([.05*sx, -.18, -.55])*ks, a + [-.05*sx, 0, -.06], a + [.01*sx, 0, .080], b + [.01*sx, 0, .074], c + [.02*sx, 0, .070]], .066, ton[(nr + 1) % 5], '#a99a74'); nr += 1
    for (x, y), l, r in (((-.15, 6.50), .34, .012), ((.10, 6.49), .52, .013), ((.25, 6.55), .24, .010)): faden(h, (x, y), None, r, '#c9c6a4', haengt=l)
    for s_ in (1, -1): ader(f, [(.36*s_, 7.62), (.44*s_, 7.84), (.36*s_, 8.02)], rng, .012, '#5a4a58', 3); ader(f, [(.42*s_, 7.02), (.50*s_, 6.86), (.46*s_, 6.70)], rng, .012, '#5a4a58', 3)
    return f

def baum(n): p = AUS + 'fa-' + n + '.glb'; FA[n]().fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(FA))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1500:])
