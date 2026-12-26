"""Figuren fuer "Kamera neun" (nachtwache). Aufruf: MH_DATA=<ordner> python3 nachtwache.py [name ...]  ->  web/modelle/nw-<name>.glb
toni: 24, lang und schlaksig, links kurz rasiert, rechts glatt bis zum Kiefer; Dienstjacke mit den Reglern 'eng' (Rumpf) und 'kurz' (Aermellaenge).
radke: um 68, schmal, schulterlos, Buegelfalte im Gesicht, bodenlanger Loden. neuer / kittel: der Naechste, nur von hinten.
schlaf1 / schlaf2: schlafende Gesichter fuer die Innentaschen (web/wendemantel.js legt sie flach zusammen).
Gesichter werden zur Laufzeit ins Register eingetragen, an gemeinsamen Dateien ist nichts geaendert."""
import sys, os
import numpy as np
from alle import *
import figur as _fig, koepfe
from koepfe import k
_platte = _fig.nagelplatte
def _platte_glatt(P, N, W, q, farbe, rand):   # Nagel bleibt eine starre, glatte Platte knapp ueber der Haut
    t = _platte(P, N, W, q, farbe, rand); n = np.asarray(N).mean(0); t.V = t.V + n/np.linalg.norm(n)*.007; t.W = np.tile(np.asarray(t.W).mean(0), (len(t.V), 1)); return t
_fig.nagelplatte = _platte_glatt
koepfe.KOEPFE.update({
 'nachtwache.toni': k(dict(kopf=[('oval', .55), ('lang', .55)], kiefer=[('lang', .85), ('breit', .35)], augen=[('schmal', .25), ('mandel', .5), ('mittel', .7)], nase=[('lang', .42), ('schief', .20), ('schmal', .3)], mund=[('breit', .6), ('duenn', .25)], ohr=[('klein', .8), ('spitz', .8)], wange=('flach', .7), stirn=('hoch', .25), koerper=[('schmal', .5), ('langbeinig', .7), ('schwanenhals', .55)]),
    dict(jung=1, form='gerade', brauen=.060, braue='#2b1b14', lidform='mandel', nase='gerade', wimpern=2, ecken=0, kinn=0), dict(haut='#efc9ae', lippe='#c4786c', wange='#e5a38f'), augen=dict(rp=.13, ri=.42, iris='#5d7a94')),
 'nachtwache.radke': k(dict(kopf=[('hager', .6), ('lang', .35), ('schmal', .7)], kiefer=[('weich', .6), ('lang', .2)], augen=[('mittel', .8), ('tief', .25)], nase=[('gerade', .7), ('lang', .55), ('schmal', .8)], mund=[('klein', 1.5), ('duenn', .6)], ohr=('anliegend', 1.6), wange=('hohl', .45), stirn=('hoch', .3), koerper=[('schmal', 1.6), ('schwanenhals', .5)]),
    dict(jung=1, brauen=0, lidform='zart', nase='gerade', falten=0, stirn=0, ringe=0, ecken=0, kinn=0), dict(haut='#ded0c0', lippe='#a9857c', nagel='#d9cdbd', nagelrand='#e9e2d4'), augen=dict(weiss='#f1eee6', rp=.12, ri=.42, iris='#b4cdd6'), mund=dict(gross=.72, zahn='#efe9da')),
 'nachtwache.neuer': k(dict(kopf=[('breit', 1.), ('rund', .6)], kiefer='doppel', augen=['klein', ('eng', .4)], nase=[('knolle', .7), ('kurz', .5)], mund=('voll', .3), ohr=[('klein', .8), ('rund', .8)], wange='pausbacken', koerper=['fass', 'stiernacken', 'kurzhals', 'rundruecken', ('bauch', .7)]),
    dict(form='kurz', brauen=.075, braue='#9a4f28', lidform='schlupf', nase='knolle', kinn='doppel', ecken=0, falten=1), dict(haut='#e3a78c', wange='#cf7560', lippe='#a8604f'), augen=dict(iris='#6b7a45')),
 'nachtwache.schlaf1': k(dict(kopf=[('raute', .8), ('hager', .3)], kiefer=('spitz', .6), augen=['mandel', ('weit', .5)], nase=('stups', .5), mund=('voll', .5), ohr='klein', wange=('hoch', .8)), dict(jung=1, form='bogen', brauen=.05, braue='#5d4634', lidform='mandel', nase='stups', wimpern=5, ecken=0, kinn=0), dict(haut='#d8bfa8', lippe='#a67870')),
 'nachtwache.schlaf2': k(dict(kopf=[('eckig', .9)], kiefer=('kantig', .8), augen=['haengend', ('eng', .4)], nase=[('breit', .6), ('gross', .4)], mund=('breit', .6), ohr='gross', wange=('hohl', .4), stirn=('wulst', .4)), dict(form='tief', brauen=.08, braue='#3b3530', lidform='haengend', nase='breit', falten=2, ecken=0, kinn=0), dict(haut='#cdb49e', lippe='#97716a')),
})
NW = {}
def nw(fn): NW[fn.__name__] = fn; return fn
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
def tonihaar(f, farbe='#3a241a'):
    f.kf = K = Kopfform(f.V, f.J, f.kopf*f.masst()); S = K.skal; D = np.radians; rng = np.random.default_rng(6); st = dict(V=[], T=[], C=[], n=0)
    ans = lambda d: np.interp(abs((d + 180) % 360 - 180), [0, 35, 58, 78, 100, 125, 180], [37, 34, 15, 4, -8, -30, -38])
    # rasierte Seite: dicht anliegende dunkle Kappe mit kurzen Stoppelstrichen
    na, ne = 72, 14; G = []; C = []
    for i in range(na + 1):
        a = -180 + 360*i/na; e0 = ans(a)
        for j in range(ne + 1): e = e0 + (89 - e0)*j/ne; G.append(K.p(D(a), D(e), .006 + .022*min(1, j/2))); m = min(1, j/2.2); C.append(hexc('#c9a088')*(1 - m) + hexc('#6d5042')*m)
    T = [t for i in range(na) for j in range(ne) for a, b in [(i*(ne+1) + j, (i+1)*(ne+1) + j)] for t in ((a, b, a+1), (a+1, b, b+1))]; f.an('Head', (np.array(G), np.array(T), np.array(C)), name='haare', kante=.0)
    SV = []; ST = []; SC = []; o = 0
    for i in range(1500):
        a = rng.uniform(26, 190); e = rng.uniform(ans(a) + 1, 66); p = K.p(D(a), D(e), .022); r = K.richt(D(a), D(e)); d = np.array([-.10*np.cos(D(a)), -1, -.55]); d = d - r*(d @ r); d /= np.linalg.norm(d); q = np.cross(d, r); l = S*rng.uniform(.055, .095); b = S*.0075; SV += [p - q*b, p + q*b, p + d*l + r*S*.018]; ST.append((o, o+1, o+2)); SC += [hexc(farbe)*rng.uniform(.6, 1.15)]*3; o += 3
    f.an('Head', (np.array(SV), np.array(ST), np.array(SC)), name='stoppel', kante=.0)
    # langes Haar: vom Scheitel links oben ueber den Kopf nach rechts, faellt glatt bis zum Kiefer
    ks = lambda a, e: np.array(K.richt(D(a), D(e)))
    for lage, (n, off) in enumerate(((44, .05), (42, .105), (38, .155), (26, .19))):
        for i in range(n):
            u = (i + .5*(lage % 2) + rng.uniform(-.25, .25))/n; u = np.clip(u, 0, 1); s0 = ks(np.interp(u, [0, .35, 1], [24, 52, 176]), np.interp(u, [0, .2, .6, 1], [44, 60, 70, 46]) + rng.uniform(-2, 2)); az = np.interp(u, [0, .12, .5, 1], [-44, -62, -112, -186]) + rng.uniform(-3, 3); ee = 6 if u > .1 else 14; s1 = ks(az, ee); m = 16; P = []; R_ = []
            for w in np.linspace(0, 1, m):
                d = s0*(1 - w) + s1*w + np.array([0, .55*np.sin(np.pi*w), .10*np.sin(np.pi*w)*(1 - u)]); d /= np.linalg.norm(d); a, e = np.arctan2(d[0], d[2]), np.arcsin(d[1]); P.append(K.p(a, e, .03 + off*np.sin(np.pi*min(1, .12 + w*.55))**.8)); R_.append(d)
            p = P[-1]; r = np.array([p[0] - K.c[0], 0, p[2] - K.c[2]]); r /= np.linalg.norm(r); ziel = f.g('Head')[1] - .02*S; fall = (p[1] - ziel) + rng.uniform(-.10, .06)*S - lage*.06*S + .06*S*(u < .15); kk = 12
            for w in range(1, kk + 1): w = w/kk; P.append(p + np.array([0, -fall*w, 0]) + r*S*(.07*np.sin(w*2.2) - .10*w*w) + np.array([0, 0, .012*S*np.sin(w*4 + i)])); R_.append(r)
            band(f, P, R_, S*.20*rng.uniform(.8, 1.15), S*.035, 0, farbe, rng, st)
    f.an('Head', (np.vstack(st['V']), np.array(st['T']), np.vstack(st['C'])), name='haare2', kante=.5); return f

@nw
def toni():
    f = Figur(dict(name='Toni', makro=dict(gender=.12, age=.43, muscle=.42, weight=.30, height=.50), strecken=dict(Neck=1.05, ForeArm=1.05)))
    f.striche_gesicht(jung=1).augen().mund(zahn='#f7f2e8'); tonihaar(f); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    f.huelle(lambda V: region(f, 'UpLeg', 'Leg', 'Hips', ab=.6) & (V[:, 1] > V[:, 1].min() + 1.05), .085, '#1c1c22', glatt=3); f.kleid('shoes05', ['#f2c313', '#f6f1e2'])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'UpLeg', 'Shoulder', 'Neck', ab=.5) & (V[:, 1] > hy - .5) & (V[:, 1] < ny + .46) | armteil(f, V, .97), lambda P: .06 + .05*gs(P[:, 1], ny - .4, ny + .1), '#c6c8cb', glatt=2, weg=False); glatt_n(f.teile['kleidung'][-1]); saum(f, f.teile['kleidung'][-1], '#a9abb0', .045)
    mk = lambda V: rumpfmaske(f, V, .95) & (V[:, 1] < ny + .0) | armteil(f, V, .985)
    f.huelle(mk, lambda P: .20 + .16*gs(P[:, 1], ny - .8, ny - 2.2), '#26365c', glatt=8, falten=.03); t = f.teile['kleidung'].pop(); f.huelle(mk, .135, '#26365c', glatt=6); q = f.teile['kleidung'].pop()
    leib = (t.W[:, [i for i, n in enumerate(f.kn) if 'Arm' in n or 'Hand' in n]].sum(1) < .35); a = t.V.copy(); a[leib] = kasten(f, t.V, 1.72, 1.22, None, 0)[leib]; b = q.V.copy(); b[leib] = kasten(f, q.V, 1.42, .98, None, 0)[leib]
    lang, W = aermel(f, a, t.W, 1.70, .62); passt, _ = aermel(f, a, t.W, 1.0, 0); eng, _ = aermel(f, b, t.W, 1.0, 0)
    leib2 = leib[:, None]; M = {'eng': np.where(leib2, b - a, 0*a), 'kurz': np.where(leib2, 0*a, eng - lang)}
    t = Teil(lang, t.T, t.C, W, M, kante=1.); glatt_n(t, 5); f.dazu('jacke', t); saum(f, t, '#1a2745', .055, name='jacke')
    kragen(f, '#1f2d50', .24, .50, auf=15, r0=.60, r1=.68); leiste_jacke(f, t); return f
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

def schulterlos(f, rein, tief):   # Arme samt Schultergelenk nach innen und unten: Schultern fallen ab wie Stoff auf einem Buegel
    for s, sg in (('Left', 1), ('Right', -1)):
        kn = [i for i, n in enumerate(f.kn) if s in n and any(q in n for q in ('Arm', 'Hand'))]; w = f.W[:, kn].sum(1); sh = f.W[:, f.kn.index('mixamorig:' + s + 'Shoulder')]; g = np.clip(w + sh*.45, 0, 1)[:, None]; f.V = f.V + g*np.array([-sg*rein, -tief, 0])
        for n in list(f.J):
            if s in n and any(q in n for q in ('Arm', 'Hand')): f.J[n] = [np.asarray(p, float) + [-sg*rein, -tief, 0] for p in f.J[n]]
    f.Nk = normalen(f.V, _fig.koerper()); f.Ng = f.glatte_normalen()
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

@nw
def radke():
    f = Figur(dict(name='Radke', makro=dict(gender=.92, age=.80, muscle=.30, weight=.12, height=.70), strecken=dict(Neck=1.20), kopfform=(1.02, 1.12, 1.05))); schulterlos(f, .52, .30)
    # schulterlos: Schultern fallen ab wie Stoff auf einem Buegel
    f.st.strich([(0, 8.06), (.004, 7.80), (0, 7.55), (.003, 7.30), (0, 7.12), (0, 6.96), (0, 6.86)], .015, '#b49c88', 60, 'voll', heben=.010); f.st.strich([(.016, 8.06), (.018, 7.80), (.015, 7.55), (.017, 7.30), (.014, 7.12), (.014, 6.98)], .010, '#f6eadb', 50, 'voll', heben=.011)
    f.st.strich([(0, 6.80), (0, 6.74), (0, 6.705)], .013, '#b49c88', 10, 'voll'); f.st.strich([(0, 6.49), (0, 6.40), (.002, 6.30), (0, 6.20)], .014, '#b49c88', 20, 'voll')
    f.striche_gesicht().augen().mund()
    f.haar(dict(stirn=37, pony=35, seite=4, hinten=-28, dicke=.075, farbe='#d3d3cf', reihen=3, scheitel=38, wild=.14, breite=9, kante=.3))
    beine_weg(f); langmantel(f, '#2f4a36', '#1e3224', .02, .85, .17, rx=1.36, rz=1.24, vorn=1.22); kragen(f, '#29422f', .50, .42, auf=7, r0=.60, r1=.64); leiste_vorn(f, '#22382a'); return f
def leiste_vorn(f, farbe):   # Knopfleiste: Streifen vorn von Kragen bis Saum
    P = np.vstack([t.V for t in f.teile['kleidung']]); ys = np.linspace(f.V[:, 1].min() + .12, f.g('Neck')[1] - .02, 130); z = np.array([P[(abs(P[:, 1] - y) < .22) & (abs(P[:, 0]) < .32)][:, 2].max(initial=-9) for y in ys]); g = z > -5; z = np.interp(ys, ys[g], z[g]); z = np.convolve(np.pad(z, 4, 'edge'), np.ones(9)/9, 'valid') + .06; hy, sy = f.g('Hips')[1], f.g('Spine2')[1]; V = []; W = []; T = []
    for y, zz in zip(ys, z):
        u = np.clip((y - hy)/1.2, 0, 1); q = np.clip((y - sy + .6)/1., 0, 1); w = (f.nur('Hips')*(1-u) + f.nur('Spine1')*u)*(1-q) + f.nur('Spine2')*q
        for x, d in ((-.30, -.06), (-.30, .012), (.10, .016), (.115, .0), (.115, -.05)): V.append((x, y, zz + d)); W.append(w)
    for i in range(len(ys) - 1):
        for j in range(4): a = i*5 + j; T += [(a, a+1, a+5), (a+1, a+6, a+5)]
    f.dazu('leiste', Teil(np.array(V), T, hexc(farbe), np.array(W), kante=.7))

def leiste_jacke(f, t):   # Verschluss, Steppnaht und zwei Pattentaschen; machen das Engerwerden mit
    y1, y0 = f.g('Neck')[1] - .30, f.g('Hips')[1] - .86; A = t.V; B = t.V + t.M['eng']
    def auf(P, x, y, w=.20): g = np.exp(-((P[:, 0] - x)**2 + (P[:, 1] - y)**2)/w**2)*(P[:, 2] > .2) + 1e-30; return (P[:, 2]*g).sum()/g.sum()
    def lage(X, Y, farbe, h, kante, name):
        n, m = X.shape; V = []; D = []; W = []; T = []
        for i in range(n):
            for j in range(m): x, y = X[i, j], Y[i, j]; za, zb = auf(A, x, y), auf(B, x, y); V.append((x, y, za + h[i][j])); D.append((0, 0, zb - za)); W.append(t.W[np.argmin(((A - [x, y, za])**2).sum(1))])
        for i in range(n - 1):
            for j in range(m - 1): a = i*m + j; T += [(a, a+1, a+m), (a+1, a+m+1, a+m)]
        f.dazu('jacke', Teil(np.array(V), T, hexc(farbe), np.array(W), {'eng': np.array(D)}, kante=kante))
    ys = np.linspace(y0, y1, 44); xs = np.array([-.20, -.20, .10, .115, .115]); lage(np.tile(xs, (44, 1)), np.tile(ys[:, None], (1, 5)), '#2a3b64', np.tile([-.05, .055, .060, .05, -.05], (44, 1)), .7, 'leiste')
    for x in (-.155, .06): lage(np.tile([x - .006, x + .006], (44, 1)), np.tile(ys[:, None], (1, 2)), '#5f76ad', np.full((44, 2), .068), 0, 'naht')
    for sx in (1, -1):
        for yy, b, h, fa in ((f.g('Hips')[1] + .35, .42, .30, '#2a3b64'),): u = np.linspace(-1, 1, 9); v = np.linspace(0, 1, 5); X, Y = np.meshgrid(sx*.86 + u*b, yy - v*h); Y = Y - .05*(1 - abs(u))[None]*v[:, None]; lage(X.T, Y.T, fa, np.tile(np.array([.03, .06, .065, .065, .03])[None], (9, 1)), .8, 'patte')
def _neuer(kittel):
    f = Figur(dict(name='Der Neue', id='nachtwache.neuer', makro=dict(gender=1, age=.60, muscle=.70, weight=1.0, height=.58)))
    f.striche_gesicht().augen().mund(); hf = '#8f4a26'; ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    f.haar(dict(stirn=66, pony=64, seite=0, hinten=-26, dicke=.028, farbe=hf, reihen=2, breite=9, wild=.4, luecke=62, kante=.2)); rng = np.random.default_rng(3)
    for i in range(420):
        x = rng.uniform(-.60, .60); y = rng.uniform(6.12, 6.86)
        if abs(x) < .32 and 6.46 < y < 6.72 or abs(x) > .3 and y < 6.12 + (abs(x) - .30)*1.4 or abs(x) < .26 and y > 6.80: continue
        f.st.strich([(x, y), (x*1.01, y - .02), (x*1.02, y - .045)], .013, ['#a5552b', '#8f4a26', '#c06a38'][i % 3], 4, 'ende')
    f.kleid('toigo_wool_pants', ['#3b4048']).kleid('shoes03', ['#17151a'])
    t = f.teile['kleidung'][0]; y = t.V[:, 1]; g = gs(y, hy - 2.2, hy - .3)[:, None]; m0 = np.array([0, 0, t.V[y > hy - 1][:, 2].mean()]); t.V = t.V*(1 - g) + ((t.V - m0)*[.90, 1, .86] + m0)*g   # Bund bleibt unter dem Hemd
    m = lambda V: rumpfmaske(f, V, 1.5) & (V[:, 1] < ny - .02) | armteil(f, V, .97)
    f.huelle(m, .17, '#8d3b33', glatt=6, falten=.03, mu=['karo', '#d9c39a', 3.4]); saum(f, f.teile['kleidung'][-1], '#6e2c27', .05); kragen(f, '#8d3b33', .22, .42)
    if kittel: langmantel(f, '#eceae2', '#cfccc2', 4.4, .75, .24, falten=.03, aerm=1.0, weitA=0, rx=1.95, rz=1.75, hoch=-.02, bein=.95); kragen(f, '#f2f0e8', .16, .62, auf=26, r0=.74, r1=.84)
    return f
@nw
def neuer(): return _neuer(False)
@nw
def kittel(): return _neuer(True)
def _schlaf(n, haar):
    f = Figur(dict(name=n, id='nachtwache.' + n, makro=dict(gender=.1 if n == 'schlaf1' else .95, age=.52, muscle=.4, weight=.35))); f.striche_gesicht().augen().mund(); f.haar(haar)
    return f
@nw
def schlaf1(): return _schlaf('schlaf1', dict(pony=30, seite=0, hinten=-30, dicke=.05, farbe='#6b4c33', reihen=2, wild=.8, scheitel=20))
@nw
def schlaf2(): return _schlaf('schlaf2', dict(pony=46, stirn=48, seite=0, hinten=-30, dicke=.04, farbe='#4b4642', reihen=2, wild=.6))
def baum(n):
    f = NW[n](); p = AUS + 'nw-' + n + '.glb'; c = f.g('Neck')[1]; f.fertig(p, sichtbar=(lambda V: V[:, 1] > c - .3) if n.startswith('schlaf') else None); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(NW))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, repr(e)); print(''.join(traceback.format_exception(e))[-1500:])
