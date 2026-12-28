"""Figuren fuer "Der Clown im Flur": du, behrens, sitz (der Clown auf dem Stuhl), lang (derselbe Clown, aufgeklappt), klein (du als zweiter Clown), neue.
Aufruf: MH_DATA=<ordner> python3 bau/clown.py [figur ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
import monster as MO
from alle import kragenring, region, kapuze, krause_kragen
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/clown-')
K_ = koepfe.k; PI = np.pi; R = koepfe.KOEPFE
WEISS, TINTE, GELB, BLAU = '#e9e5da', '#1c2450', '#ffc814', '#2f7fd6'

# ------------------------------------------------------------------ Koepfe
DUG = dict(kopf=[('oval', .6), ('schmal', .3)], kiefer=[('spitz', .35), ('weich', .3)], augen=[('mandel', .75), ('gross', .35)], nase=[('gerade', .3), ('schmal', .3)], mund=[('voll', .5)], ohr=('klein', .5), wange=('hoch', .7), koerper=('schmal', .5))
DUS = dict(jung=1, lidform='mandel', form='normal', brauen=.050, braue='#2a1c18', nase='punkte', wimpern=4, ecken=0, kinn=0, unter=0); DUA = dict(rp=.15, ri=.46, iris='#3a2216', weiss='#f7f2ea')
R['clown.du'] = K_(DUG, DUS, dict(haut='#d9a580', lippe='#bf5860', wange='#e08d78'), augen=DUA)
R['clown.klein'] = K_(DUG, dict(DUS, brauen=0, wimpern=3), dict(haut=WEISS, lippe='#b9a9a0', wange='#dcd4c8', nagel='#e9e5da'), augen=DUA)
R['clown.behrens'] = K_(dict(kopf=[('oval', .5), ('lang', .25)], kiefer=[('kantig', .3), ('spitz', .3)], augen=['mittel', ('schlupf', .35), ('saecke', .3)], nase=[('gerade', .6), ('schmal', .4)], mund=[('duenn', .7), ('breit', .3)], ohr=('anliegend', .5), wange=[('hoch', .8)], koerper=('schmal', .5)),
    dict(form='hoch', brauen=.030, braue='#8b847c', lidform='zart', nase='punkte', falten=0, ringe=1, stirn=0, ecken='hoch', kinn=0, wimpern=3), dict(haut='#e6bfa4', lippe='#9c3b46', wange='#d3937e', ringstark=.22, ring='#8a5f68', nagel='#8f2f3a'), augen=dict(rp=.11, ri=.42, iris='#8fa9b8', weiss='#f1ece4'))
CG = dict(kopf=[('lang', .55), ('schmal', .25)], kiefer=[('lang', .9), ('spitz', .3)], augen=[('riesig', .55), ('tief', .5)], nase=[('lang', .4), ('schmal', .5)], mund=[('breit', .7), ('duenn', .8), ('tief', 1.5)], ohr=('lang', .7), wange=('hohl', 1.0), stirn=('hoch', .6))
for n in ('sitz', 'lang'):
    R['clown.' + n] = K_(CG, dict(jung=1, form='hoch', brauen=0, lidform='zart', nase='punkte', ecken=0, kinn=0, unter=0, wimpern=0), dict(haut=WEISS, lippe='#8f7d78', wange='#d6cfc0', ringstark=.55, ring='#4a4552', mund='#0a0608', nagel='#d8cfb8', nagelrand='#a89a78'), augen=dict(rp=.10, ri=.30, iris='#7f8f94', weiss='#ece4d2', rand='#2c3036', adern=True), mund=dict(zahn='#cbbd92', gross=1.15))
R['clown.neue'] = K_(dict(kopf=[('rund', .7)], kiefer=[('weich', .6), ('kurz', .3)], augen=[('gross', .8)], nase=('stups', .5), mund=[('voll', .4), ('herz', .3)], ohr=('rund', .5), wange=('pausbacken', .6)),
    dict(jung=1, lidform='rund', form='bogen', brauen=.050, braue='#4a2a18', nase='punkte', wimpern=4, ecken='hoch', kinn=0, unter=0), dict(haut='#a86c48', lippe='#a8484a', wange='#b8623f'), augen=dict(rp=.15, ri=.46, iris='#4a2c14', weiss='#f7f2ea'))

# ------------------------------------------------------------------ Bauhelfer
def knubbel(p, b, h, t, e=.45, farbe='#555', nu=20, nv=12):
    s = lambda x: np.sign(x)*np.abs(x)**e; V = []; T = []
    for j in range(nv + 1):
        v = -PI/2 + PI*j/nv
        for i in range(nu): a = 2*PI*i/nu; V.append((b/2*s(np.cos(v))*s(np.cos(a)), h/2*s(np.sin(v)), t/2*s(np.cos(v))*s(np.sin(a))))
    for j in range(nv):
        for i in range(nu): a, c, d, f = j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+i, (j+1)*nu+(i+1) % nu; T += [(a, d, c), (c, d, f)]
    return np.array(V) + np.asarray(p, float), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def aufstoff(f, P2, dick, farbe, name='aufsatz', kn=None, r=.05):
    """Rohr oder Band, das vorn auf der Kleidung liegt und sich mit ihr biegt. P2 = [(x, y), ...]"""
    TV = np.vstack([t.V for t in f.teile['kleidung']]); TW = np.vstack([t.W for t in f.teile['kleidung']]); m = TV[:, 2] > 0; TV, TW = TV[m], TW[m]; L = []; W = []
    for x, y in kurve(np.array(P2, float), 26):
        k = np.argsort(np.hypot(TV[:, 0] - x, TV[:, 1] - y))[:10]; L.append((x, y, np.percentile(TV[k, 2], 85) + r)); W.append(TW[k].mean(0))
    V, T, C = MO._rohr(np.array(L), dick, hexc(farbe), 6); W = np.array(W); W = np.vstack([np.repeat(W, 6, 0), W[-1:]]); f.dazu(name, Teil(V, T, C, W/W.sum(1, keepdims=True), kante=.8))
def pferdeschwanz(f, farbe, spitze, lang=3.4):
    """Glatter hoher Zopf aus einzelnen Straehnen, Farbe laeuft unten ins Blaue. Faellt hinten auf die Kleidung."""
    K = f.kf; S = K.skal; p = K.p(PI, np.radians(46), .12); rng = np.random.default_rng(4); N = 16
    for i in range(22):
        a = 2*PI*i/22; q = .10 + .16*(i % 3)/2; V = []; T = []; C = []; l = lang*rng.uniform(.86, 1.06); dx, dz = np.cos(a)*q, np.sin(a)*q
        for j in range(N):
            u = j/(N - 1); br = S*.105*(1 - u**4)*(.65 + .7*np.sin(PI*min(1, u*1.15))) + .004; c = p + np.array([dx*(1 + 1.1*np.sin(PI*u*.8)), .16*np.sin(PI*min(1, u*4)) - l*max(0, u - .06), -.34*np.sin(PI*min(1, u*2.2)/2) - .10*u + dz*(1 + .9*np.sin(PI*u*.8))])*[S, S, S]*1. if False else p + np.array([dx*(1 + 1.1*np.sin(PI*u*.8)), .16*np.sin(PI*min(1, u*4)) - l*max(0, u - .06), -.34*np.sin(PI*min(1, u*2.2)/2) - .10*u + dz*(1 + .9*np.sin(PI*u*.8))])*S
            t = np.array([-np.sin(a), 0, np.cos(a)]); n = np.array([np.cos(a), 0, np.sin(a)]); V += [c - t*br, c + n*br*.55, c + t*br]; w = np.clip((u - .55)/.22, 0, 1); C += [(hexc(farbe)*(1 - w) + hexc(spitze)*w)*rng.uniform(.94, 1.06)]*3
        for j in range(N - 1):
            for k in (0, 1): A = 3*j + k; T += [(A, A+1, A+3), (A+1, A+4, A+3)]
        f.an('Head', (np.array(V), np.array(T), np.array(C)), name='zopf', kante=.5)
    f.an('Head', knubbel(p + np.array([0, .03, -.05])*S, .40*S, .30*S, .40*S, .8, spitze), name='gummi', kante=.7)
def zurueck(f, farbe, locker=True):
    """Haare weich nach hinten zum Zopf gekaemmt, mit Volumen, dazu zwei lose Straehnen am Gesicht."""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; rng = np.random.default_rng(6); an = lambda d: np.interp(abs(d), [0, 30, 55, 74, 92, 112, 180], [41, 36, 20, 2, -14, -30, -40]); c0 = hexc(farbe)
    f.haar(dict(pony=60, seite=30, hinten=20, farbe=farbe, wild=.1, dicke=.05, breite=12, reihen=1, stirn=44, glatze=True), 5); Z = np.asarray(K.richt(PI, np.radians(46)))
    def streifen(P, N, b, d, name='haare'):
        P = np.array(P); N = np.array(N); n = len(P); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); q = np.cross(tg, N); q /= np.linalg.norm(q, axis=1, keepdims=True); V = np.concatenate([P + q*(b*x)[:, None] + N*(d*y)[:, None] for x, y in ((-1, -.3), (-.6, .55), (0, 1), (.6, .55), (1, -.3))]); T = [t for k in range(4) for j in range(n - 1) for A in [k*n + j] for B in [A + n] for t in ((A, B, A+1), (A+1, B, B+1))]; f.dazu(name, Teil(V, np.array(T), np.tile(c0*rng.uniform(.85, 1.3), (len(V), 1)), np.tile(f.nur('Head'), (len(V), 1)), kante=.35))
    for lage in range(2):
        for i in range(64):
            g = -180 + 360*(i + .5*lage)/64 + rng.uniform(-1.5, 1.5); a = np.radians(g); e = np.radians(an(g) + (0 if lage == 0 else 12) + rng.uniform(-1, 1.5)); D0 = np.asarray(K.richt(a, e)); w = np.arccos(np.clip(D0 @ Z, -1, 1)); P = []; N = []; U = np.linspace(0, 1, 16)
            if w < .12: continue
            for u in U:
                D = (np.sin((1 - u)*w)*D0 + np.sin(u*w)*Z)/np.sin(w); aa, ee = np.arctan2(D[0], D[2]), np.arcsin(np.clip(D[1], -1, 1)); P.append(K.p(aa, ee, (.03 + (.15 + .05*lage)*np.sin(PI*min(1, u*.62 + .10))**.8)*(1 if abs(g) < 110 else .7))); N.append(D)
            streifen(P, N, S*.085*np.minimum(1, .5 + 2*U)*(1 - .45*U), S*.045*np.minimum(1, .2 + 4*U))
    if locker:
        for s in (1, -1):
            for j, (g, l, w) in enumerate(((50*s, 1.25, .050), (58*s, .95, .040), (66*s, 1.45, .034))):
                a = np.radians(g); o = K.p(a, np.radians(an(g) - 1), .05); aus = np.array([s*.55, 0, .80]); P = [o + np.array([s*(.10*np.sin(PI*u*.9) + .05*np.sin(u*7 + j)), -l*u, .10*np.sin(PI*u) - .16*u])*S for u in np.linspace(0, 1, 18)]; U = np.linspace(0, 1, 18); streifen(P, np.tile(aus/np.linalg.norm(aus), (18, 1)), S*w*np.sqrt(np.clip(1.02 - U**2.5, .02, 1)), S*.03*np.ones(18))
def nasenring(f):
    h = MO.Haft(f); p, n, w, M = h.punkt(.105, 6.905); L = [p + np.array([.030*np.cos(a) + .012, .040*np.sin(a) - .012, .018]) for a in np.linspace(.5, 5.9, 14)]; V, T, C = MO._rohr(L, .0085, hexc('#e8c25a'), 6); h.dazu(V, T, C, w, M, name='ring')
def perlen(f):
    P = f.V[gruppe('body')]; W = f.W0[gruppe('body')]; k = f.names.index('mixamorig:Head'); ey = f.V[gruppe('helper-l-eye')].mean(0)[1]
    for s in (1, -1):
        q = P[(P[:, 0]*s > 0) & (W[:, k] > .6) & (P[:, 1] < ey - .10) & (P[:, 1] > ey - .75)]; x = q[abs(q[:, 0]) > np.percentile(abs(q[:, 0]), 97)]; u = x[np.argmin(x[:, 1])]
        f.an('Head', dreh([(.085*np.sin(a), -.085*np.cos(a)) for a in np.linspace(0, PI, 9)], 14, p=u + [s*.02, -.05, .03], farbe='#f6f0e4'), name='perle', kante=.6)
def brille2(f, farbe):
    ks = f.kopf; V = []; T = []
    def rohr(P, r):
        a, b, _ = MO._rohr(np.array(P), r, hexc(farbe), 6); T.append(b + sum(len(v) for v in V)); V.append(a)
    haut = f.V[gruppe('body')]; E = [f.V[gruppe(g)] for g in ('helper-l-eye', 'helper-r-eye')]
    vorn = lambda x, y, r=.05: (lambda q: q[:, 2].max() if len(q) else -9)(haut[(abs(haut[:, 0] - x) < r*ks) & (abs(haut[:, 1] - y) < r*ks)]); W = []
    for e in E:
        c = e.mean(0); R_ = np.ptp(e[:, 0])/2*1.62; sx = np.sign(c[0]); t = np.linspace(0, 2*PI, 33); zr = max(e[:, 2].max() + .035*ks, max(vorn(c[0] + R_*np.cos(a), c[1] - .05 + R_*np.sin(a)) for a in t[::2] if abs(np.cos(a)) < .45) - .015*ks); kr = lambda a: .16*max(0., np.cos(a)*sx)**1.5*ks
        rohr([(c[0] + sx*.02 + R_*np.cos(a)*1.05, c[1] - .05 + R_*np.sin(a), zr - kr(a)) for a in t], .026*ks); x0 = c[0] + sx*(.02 + R_*1.05); s = haut[(haut[:, 0]*sx > 0) & (haut[:, 1] > c[1] - .45*ks) & (haut[:, 1] < c[1] + .35*ks)]; zo = s[np.argmax(abs(s[:, 0]))][2]; yo = c[1] + .05*ks; P = [np.array([x0, c[1] + .03, zr - kr(0 if sx > 0 else PI)])]
        for u in (.12, .3, .5, .7, .88, 1.):
            z = P[0][2]*(1 - u) + (zo - .02*ks)*u; q = haut[(abs(haut[:, 2] - z) < .09*ks) & (abs(haut[:, 1] - yo) < .07*ks) & (haut[:, 0]*sx > 0)]; xh = (abs(q[:, 0]).max() if len(q) else abs(x0)) if u < .6 else abs(P[-1][0]) + .012*ks; P.append(np.array([sx*(xh + .022*ks), yo + .03*np.sin(u*3)*ks, z]))
        rohr(P, .021*ks); W.append((c[0] - sx*(R_*1.03 - .02), c[1], zr))
    y = W[0][1] + .02*ks; zn = vorn(0, y, .06) + .018*ks; rohr([(W[0][0], y - .02, W[0][2]), (W[0][0]*.45, y + .03*ks, max(zn, W[0][2]*.5 + zn*.5)), (0, y + .035*ks, max(zn, W[0][2])), (W[1][0]*.45, y + .03*ks, max(zn, W[1][2]*.5 + zn*.5)), (W[1][0], y - .02, W[1][2])], .024*ks)
    V_ = np.vstack(V); f.an('Head', (V_, np.vstack(T), np.tile(hexc(farbe), (len(V_), 1))), name='brille', kante=.6)
def locken(f, farbe, seed=3, gr=1.):
    f.haar(dict(pony=26, seite=-14, hinten=-44, farbe=farbe, wild=1.4, dicke=.26*gr, breite=16, stirn=40, reihen=2, bausch=.9), seed); K = f.kf; S = K.skal; rng = np.random.default_rng(seed); c0 = hexc(farbe); D = np.radians; n = 280; ga = PI*(3 - 5**.5)
    for i in range(n):
        y = 1 - 1.75*(i + .5)/n; e = np.arcsin(np.clip(y, -1, 1)); a = (i*ga + PI) % (2*PI) - PI; d = abs(np.degrees(a)); lo = np.interp(d, [0, 35, 58, 78, 100, 125, 180], [33, 28, 6, -18, -34, -44, -48])
        if np.degrees(e) < lo: continue
        q = K.p(a, e, (.22 + .10*rng.uniform())*gr); r = S*gr*rng.uniform(.14, .20); ax = K.richt(a, e); u = np.cross(ax, [0, 1, .3]); u /= np.linalg.norm(u); w = np.cross(ax, u); ph = rng.uniform(0, 6.3); V = []; T = []; N = 11; M = 6
        for k in range(N):
            t = ph + 5.2*k/(N - 1); m = q + (u*np.cos(t) + w*np.sin(t))*r*.62 + ax*r*.55*(k/(N - 1) - .3); rad = r*.50*(.45 + .55*np.sin(PI*(k + .6)/N)); b = u*np.cos(t) + w*np.sin(t)
            for j in range(M): g = 2*PI*j/M; V.append(m + (b*np.cos(g) + ax*np.sin(g))*rad)
        for k in range(N - 1):
            for j in range(M): A, B, C_, E_ = k*M+j, k*M+(j+1) % M, (k+1)*M+j, (k+1)*M+(j+1) % M; T += [(A, C_, B), (B, C_, E_)]
        T = np.array(T); V = np.array(V); nn = normalen(V, T); T = T[:, ::-1] if ((V - V.mean(0))*nn).sum() < 0 else T
        f.dazu('haare', Teil(V, T, np.tile(c0*rng.uniform(.80, 1.35), (len(V), 1)), np.tile(f.nur('Head'), (len(V), 1)), kante=.5))
def bueschel(f, farbe):
    """Mausgraue Haarbueschel, einzeln angenaeht: Kranz ueber den Ohren und hinten, die Stirn bleibt kahl. Zwei dunkle Stiche halten jedes."""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; rng = np.random.default_rng(8)
    for g in (-150, -122, -95, -72, 74, 98, 126, 154, 180):
        a = np.radians(g); e = np.radians(6 + rng.uniform(-6, 12)); o = K.p(a, e, .0); ax = K.richt(a, e); up = np.array([0, 1., 0]); q = np.cross(up, ax); q /= np.linalg.norm(q)
        for i in range(64):
            r = np.array(ax*rng.uniform(.6, 1.2) + q*rng.normal(0, .62) + up*rng.normal(.10, .55)); r /= np.linalg.norm(r); l = S*rng.uniform(.34, .66); fall = rng.uniform(.3, .9); P = [o + q*rng.normal(0, .07)*S + up*rng.normal(0, .06)*S + r*l*u + np.array([0, -fall*l*u**2, 0]) + (q*np.sin(u*8 + i) + up*np.cos(u*8 + i*1.7))*.055*S*u**.5 for u in np.linspace(0, 1, 8)]
            V, T, C = MO._rohr(np.array(P), .017*S*np.sqrt(np.clip(1.02 - np.linspace(0, 1, 8)**2, .02, 1)), hexc(farbe)*rng.uniform(.75, 1.25), 5); f.an('Head', (V, T, C), name='bueschel', kante=.25)
        for d in (-.10, .10): P = [o + ax*.035*S + q*(d - .045)*S + up*.09*S, o + ax*.06*S + q*d*S, o + ax*.035*S + q*(d + .045)*S - up*.09*S]; f.an('Head', MO._rohr(kurve(np.array(P), 6), .014*S, hexc('#1a1518'), 5), name='stich', kante=0)
def gesicht_clown(f, alt=True, schief=1.):
    """Alte Ofenlack-Schminke mit feucht glaenzenden Rissen, darueber das schief aufgemalte schwarzblaue Lachen. Der echte Mund liegt darunter."""
    S = f.st; rng = np.random.default_rng(12); s_ = schief
    M_ = [(-.545, 7.035 - .03*s_), (-.43, 6.875), (-.24, 6.790), (-.02, 6.775), (.20, 6.805), (.42, 6.93 + .03*s_), (.565, 7.13 + .05*s_)]; K = kurve(np.array(M_), 40); t = np.linspace(0, 1, 40); g = np.gradient(K, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); q = np.stack([-g[:, 1], g[:, 0]], 1); b = .042*np.sin(PI*t)**.6
    for w in (.8, .3, -.3, -.8): S.strich([tuple(x) for x in (K + q*(b*w)[:, None])[::3]], .055, TINTE, 46, 'mitte', heben=.010, wachs=None if not alt else None)
    for i in range(9):   # Pinselspuren und Laeufer
        k = rng.integers(4, 36); x, y = K[k]; S.strich([(x, y - .02), (x + rng.normal(0, .008), y - rng.uniform(.06, .10)), (x + rng.normal(0, .01), y - rng.uniform(.11, .19))], .016, TINTE, 10, 'ende', heben=.012)
    for sx in (1, -1):   # Augen: Kreuzstriche, einer verwischt
        S.strich([(sx*.315, 7.47), (sx*.325, 7.62), (sx*.31 + .02*s_, 7.80)], .070, TINTE, 20, 'ende', heben=.010); S.strich([(sx*.31, 7.12), (sx*.315, 7.03), (sx*.30, 6.95)], .055, TINTE, 16, 'ende', heben=.010)
    if not alt: return
    ZEN = [(-.30, 7.86), (.44, 7.30), (.10, 7.72), (-.50, 7.02), (.02, 6.40), (.36, 6.62), (-.24, 6.52)]
    for cx, cy in ZEN:
        for j in range(5):
            a = rng.uniform(0, 6.3); x, y = cx, cy; P = [(x, y)]
            for k in range(5): a += rng.normal(0, .55); x += np.cos(a)*.045; y += np.sin(a)*.050; P.append((x, y))
            P = [(x, y) for x, y in P if abs(x) < .60 and 6.2 < y < 8.05 and not (abs(abs(x) - .32) < .19 and abs(y - 7.27) < .12)]
            P = [(x, y) for x, y in P if abs(x) < (.60 if y > 7 else .30)]
            if len(P) > 2: S.strich(P, .015, '#4b4238', 16, 'ende', heben=.007); S.strich([(x + .007, y + .006) for x, y in P], .005, '#ffffff', 16, 'mitte', heben=.012)
    for x, y, r in ((.40, 7.74, .05), (-.47, 7.36, .045), (.13, 6.44, .04), (-.12, 7.90, .035)):   # abgeplatzte Stellen
        S.flaeche([(x + r*np.cos(a)*rng.uniform(.7, 1.3), y + r*np.sin(a)*rng.uniform(.7, 1.3)) for a in np.linspace(0, 2*PI, 8)[:-1]], '#8a7a70', heben=.006)
def handschuhnaehte(f):
    """Drei Ziernaehte auf dem Handruecken wie bei einem Clownshandschuh. Aber es ist Haut."""
    for s in ('Left', 'Right'):
        h = f.g(s + 'Hand'); F_ = f.g(s + 'HandMiddle1') - h; l = np.linalg.norm(F_); F_ /= l; X = f.g(s + 'HandIndex1') - f.g(s + 'HandPinky1'); X -= F_*(X @ F_); X /= np.linalg.norm(X); N = np.cross(F_, X); N = N if N[1] > 0 else -N; w = f.W0[:, f.names.index('mixamorig:' + s + 'Hand')] > .4; Q = f.V[w]
        for x in (-.20, 0, .20):
            L = []
            for u in np.linspace(.30, .88, 7): p = h + F_*l*u + X*x*(.7 + .4*u); d = Q - p; dd = np.linalg.norm(d - np.outer(d @ N, N), axis=1); k = np.argsort(dd)[:9]; L.append(p + N*((Q[k] @ N).max() - p @ N + .010))
            f.an(s + 'Hand', MO._rohr(np.array(L), .020, hexc('#2a2730'), 5), name='naht', kante=0)
def flicken(f, klein=False):
    """Harlekinanzug aus Kleidern frueherer Besucher: Pulloveraermel, Hemdbrust, Strickjacke, Vorhangstoff. Jedes Feld ein anderer Stoff, dicke Naehte dazwischen."""
    ob = lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Arm', ab=.45) & ~region(f, 'LeftArm', 'RightArm', ab=.93) | (region(f, 'Hips', 'Spine', ab=.5) & (V[:, 1] > f.g('Hips')[1] - .15)); h0 = f.g('Hips')[1]; ym = f.g('Spine2')[1]
    F = ['#8a4534', '#34545e', '#a58a48', '#4c4060'] if not klein else ['#d98f3a', '#4d8a86', '#c9565a', '#e3cf96']; d = .26 if not klein else .20
    f.huelle(lambda V: ob(V) & (V[:, 0] > -.25), d, F[0], falten=.05, glatt=5, mu=['karo', '#c9b78a', 1.5]).huelle(lambda V: ob(V) & (V[:, 0] < .25), d - .03, F[1], falten=.05, glatt=5, mu=['streifen', '#b9b195', 2.2])
    f.huelle(lambda V: region(f, 'LeftArm', 'LeftForeArm', ab=.30), d + .05, F[2], falten=.06, glatt=4, mu=['streifen', '#7a5a2a', 5]).huelle(lambda V: region(f, 'RightArm', 'RightForeArm', ab=.30), d + .05, F[3], falten=.06, glatt=4, mu=['karo', '#b9a7c9', 1.2])
    u = lambda V: region(f, 'Leg', 'UpLeg', 'Hips', ab=.45)
    f.huelle(lambda V: u(V) & (V[:, 0] > -.28), d, F[3], falten=.08, glatt=5, mu=['punkte', '#b7a878', 1.1]).huelle(lambda V: u(V) & (V[:, 0] < .28), d - .03, F[0], falten=.08, glatt=5, mu=['streifen', '#e2cfa0', 2.4])
    y1 = f.g('Neck')[1] - .55
    aufstoff(f, [(0, y1), (.03, (y1 + h0)/2), (0, h0 + .2)], .022, '#1d181c', 'naht'); n = 11
    for i in range(n): y = h0 + .35 + (y1 - h0 - .5)*i/(n - 1); aufstoff(f, [(-.13, y - .05), (0, y), (.13, y + .05)], .017, '#1d181c', 'naht', r=.07)
def schuh_faktor(f, k, hoch=1.):
    """Schuhe laenger und breiter machen, Ferse bleibt."""
    t = f.teile['kleidung']; ix = [f.kn.index('mixamorig:' + s + x) for s in ('Left', 'Right') for x in ('Foot', 'ToeBase')]
    for q in t:
        if q.W[:, ix].sum(1).mean() < .45: continue
        for sg in (1, -1): m = q.V[:, 0]*sg > 0; V = q.V[m]; c = np.array([(V[:, 0].min() + V[:, 0].max())/2, V[:, 1].min(), V[:, 2].min()]); q.V[m] = c + (V - c)*[1 + (k - 1)*.7, hoch, k]

# ------------------------------------------------------------------ Figuren
MD = dict(gender=0, age=.45, muscle=.45, weight=.36, height=.55)
def weg(t, m):
    """Dreiecke loeschen, deren drei Ecken alle in der Maske liegen."""
    T = np.asarray(t.T); t.T = T[~m[T].all(1)]
def socke(f):
    """Schaft der Turnschuhe kuerzen und schmaler, damit nichts durch die Hosenbeine sticht."""
    y0 = f.g('LeftFoot')[1]
    for t in f.teile['kleidung']:
        if t.V[:, 1].max() > y0 + 2.5: continue
        for sg in (1, -1):
            m = (t.V[:, 0]*sg > 0) & (t.V[:, 1] > y0 + .02)
            if m.any(): c = f.g(('Left' if sg > 0 else 'Right') + 'Foot'); k = 1 - .24*np.clip((t.V[m, 1] - y0 - .02)/.35, 0, 1); t.V[m, 0] = c[0] + (t.V[m, 0] - c[0])*k; t.V[m, 2] = c[2] + (t.V[m, 2] - c[2])*k
        weg(t, t.V[:, 1] > y0 + .50)
def du():
    f = Figur(dict(id='clown.du', name='Du', kopf=1.08, strecken=dict(Arm=1.06, ForeArm=1.06), makro=MD)); f.striche_gesicht().augen().mund(zahn='#f8f4ea'); nasenring(f)
    zurueck(f, '#1d1722'); pferdeschwanz(f, '#17131c', BLAU)
    f.kleid('shoes05', [GELB, '#f6f1e4']).kleid('toigo_basic_tucked_t-shirt', ['#f3ead6'], lift=.05); socke(f); weg(f.teile['kleidung'][-1], f.teile['kleidung'][-1].V[:, 1] < f.g('Spine1')[1] - .25)
    f.huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Hips', 'Spine', 'Spine1', ab=.5) & (V[:, 1] > f.g('LeftFoot')[1] + .35) & (V[:, 1] < f.g('Spine1')[1] + .1), lambda P: .15 + .10*np.clip((P[:, 1] - f.g('Hips')[1])/.5, 0, 1), '#4a6f9c', falten=.045, glatt=5)
    latz(f, '#4a6f9c'); f.fertig(AUS + 'du.glb')
def latz(f, farbe):
    """Brustlatz mit Tasche, Traeger ueber die Schultern, zwei Knoepfe."""
    TV = np.vstack([t.V for t in f.teile['kleidung']]); TW = np.vstack([t.W for t in f.teile['kleidung']]); m = TV[:, 2] > 0; Q, QW = TV[m], TW[m]; h = f.g('Spine')[1]; o = f.g('Neck')[1]; yo, yu = o - 1.45, h - .05; ny, nx = 22, 16; V = []; W = []; C = []
    for j in range(ny + 1):
        y = yo + (yu - yo)*j/ny; b = np.interp(j/ny, [0, .55, 1], [.62, .74, 1.02])
        for i in range(nx + 1): x = b*(i/nx*2 - 1); k = np.argsort(np.hypot(Q[:, 0] - x, (Q[:, 1] - y)*.8))[:20]; V.append([x, y, np.percentile(Q[k, 2], 85)]); W.append(QW[k].mean(0)); C.append(hexc('#c9a45a') if j == 1 or (j == 9 and 5 <= i <= 11) else hexc(farbe)*(1.12 if 9 < j < 16 and 5 <= i <= 11 else 1))
    V = np.array(V).reshape(ny + 1, nx + 1, 3); W = np.array(W).reshape(ny + 1, nx + 1, -1)
    for _ in range(8):
        for A in (V[..., 2:3], W): B = np.pad(A, ((1, 1), (1, 1), (0, 0)), 'edge'); A[:] = A*.4 + .15*(B[2:, 1:-1] + B[:-2, 1:-1] + B[1:-1, 2:] + B[1:-1, :-2])
    V[..., 2] += .09; W /= W.sum(-1, keepdims=True); n = (ny + 1)*(nx + 1); P = V.reshape(-1, 3); T = np.array([t for j in range(ny) for i in range(nx) for a in [j*(nx+1)+i] for b_ in [a+nx+1] for t in ((a, b_, a+1), (a+1, b_, b_+1))]); f.dazu('latz', Teil(np.vstack([P, P - [0, 0, .05]]), np.vstack([T, T[:, ::-1] + n]), np.vstack([C, C]), np.vstack([W.reshape(n, -1)]*2), kante=.9))
    AV, AW = TV, TW; ys = f.g('LeftArm')[1]
    for s in (1, -1):
        L = [V[0, nx if s > 0 else 0] + [-.10*s, -.10, .03]]
        for x, z in ((.60, .42), (.66, .10), (.64, -.30), (.50, -.75), (.30, -.95)):
            q = AV[(abs(AV[:, 0] - x*s) < .16) & (abs(AV[:, 2] - z) < .16) & (AV[:, 1] > o - 1.6)]; L.append(np.array([x*s, (q[:, 1].max() if len(q) else ys + .3) + .05, z]))
        HV = np.vstack([t.V for t in f.teile['kleidung']])
        for y in np.linspace(o - 1.75, h + .10, 5):
            x = np.interp(y, [h, o - 1.7], [.42, .30]); q = HV[(abs(HV[:, 0] - x*s) < .20) & (abs(HV[:, 1] - y) < .22)]
            if len(q): L.append(np.array([x*s, y, q[:, 2].min() - .05]))
        L = kurve(np.array(L), 30); HW = np.vstack([t.W for t in f.teile['kleidung']]); W2 = np.array([HW[np.argsort(((HV - p)**2).sum(1))[:10]].mean(0) for p in L]); tg = np.gradient(L, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); aus = L - np.stack([L[:, 0]*0, np.minimum(L[:, 1] - .0, o - 1.6), L[:, 0]*0 - .1], 1); aus /= np.linalg.norm(aus, axis=1, keepdims=True); V2 = []; T2 = []
        for i, p in enumerate(L): sd = np.cross(tg[i], aus[i]); sd /= np.linalg.norm(sd); V2 += [p - sd*.14, p + aus[i]*.05, p + sd*.14]
        for i in range(29):
            for k in (0, 1): a = 3*i + k; T2 += [(a, a+3, a+1), (a+1, a+3, a+4)]
        W2 /= W2.sum(1, keepdims=True); f.dazu('traeger', Teil(np.array(V2), np.array(T2), hexc(farbe), np.repeat(W2, 3, 0), kante=.8)); f.an('Spine2', dreh([(0, 0), (.09, 0), (.09, .04), (0, .055)], 14, p=L[0] + [0, -.02, .05], farbe='#d9b45a', rot=rotx(90)), name='knopf', kante=.5)
def klein():
    """Du als zweiter Clown: dieselbe Frau, dieselben Schuhe, derselbe Zopf, darueber weisse Schminke und ein aufgemaltes Lachen."""
    f = Figur(dict(id='clown.klein', name='Du als Clown', kopf=1.08, strecken=dict(Arm=1.06, ForeArm=1.06), makro=MD)); f.striche_gesicht().augen().mund(zahn='#f8f4ea'); gesicht_clown(f, False, -.6); nasenring(f)
    zurueck(f, '#1d1722'); pferdeschwanz(f, '#17131c', BLAU)
    f.kleid('shoes05', [GELB, '#f6f1e4']); flicken(f, True); krause_kragen(f, '#e6dcc0', .75); f.fertig(AUS + 'klein.glb')
def _clown(n, strecken, makro):
    f = Figur(dict(id='clown.' + n, name='Clown', kopf=1.12, strecken=strecken, makro=makro)); gesicht_clown(f); f.striche_gesicht(); f.augen(r=1.05, adern=True).mund(); bueschel(f, '#8f8a86'); handschuhnaehte(f)
    f.kleid('shoes01', ['#3b2a26', '#c9b98c'], lift=.10); schuh_faktor(f, 1.62, 1.25); flicken(f); krause_kragen(f, '#d3bf8e', 1.)
    y = f.g('Spine2')[1] + .35; P = np.vstack([t.V for t in f.teile['kleidung']]); q = P[(abs(P[:, 0] + .75) < .25) & (abs(P[:, 1] - y) < .25)]; f.an('Spine2', knubbel((-.75, y, q[:, 2].max() + .05), .78, .42, .05, .2, '#f0ead8'), name='schild', kante=.9)
    for i, (a, b) in enumerate(((-.29, .05), (-.24, -.08))): f.an('Spine2', MO._rohr(np.array([(-.75 + a, y + b, q[:, 2].max() + .09), (-.75 + a + (.5 if i == 0 else .34), y + b + .01, q[:, 2].max() + .09)]), .022, hexc('#2a3a6a'), 5), name='schrift', kante=0)
    f.fertig(AUS + n + '.glb')
def sitz(): _clown('sitz', dict(Hand=1.25, ForeArm=1.06), dict(gender=1, age=.6, muscle=.35, weight=.30, height=.60))
def lang(): _clown('lang', dict(Neck=1.6, Arm=1.5, ForeArm=1.6, UpLeg=1.42, Leg=1.48, Hand=1.45), dict(gender=1, age=.6, muscle=.32, weight=.22, height=.80))
def guertel(f, farbe, y, hoch=.13, dick=.07):
    """Stoffguertel rundum auf dem Mantel, mit Schnalle vorn."""
    TV = np.vstack([t.V for t in f.teile['kleidung']]); TW = np.vstack([t.W for t in f.teile['kleidung']]); arm = [i for i, k in enumerate(f.kn) if 'Arm' in k or 'Hand' in k]
    m = (abs(TV[:, 1] - y) < .30) & (TW[:, arm].sum(1) < .2); Q, QW = TV[m], TW[m]; c = np.array([0, (Q[:, 2].min() + Q[:, 2].max())/2]); n = 48; V = []; W = []; T = []
    for i in range(n):
        a = 2*PI*i/n; d = np.array([np.sin(a), np.cos(a)]); z = (Q[:, [0, 2]] - c); r_ = np.hypot(*z.T); w = z@d/np.maximum(r_, 1e-6); k = np.where(w > .985)[0]; k = k if len(k) else np.argsort(-w)[:6]; R = np.percentile((z@d)[k], 95) + .03; ww = QW[k].mean(0)
        for dy, dr in ((-hoch, 0), (-hoch, dick), (hoch, dick), (hoch, 0)): V.append([d[0]*(R + dr), y + dy, c[1] + d[1]*(R + dr)]); W.append(ww)
        for j in range(3): p, q = i*4 + j, ((i + 1) % n)*4 + j; T += [(p, q, p + 1), (p + 1, q, q + 1)]
    W = np.array(W); f.dazu('guertel', Teil(np.array(V), np.array(T), hexc(farbe), W/W.sum(1, keepdims=True), kante=.9)); vz = max(v[2] for v in V); f.an('Spine', knubbel((.0, y, vz + .02), .34, .34, .06, .25, '#d9b45a'), name='schnalle', kante=.8)
def behrens():
    f = Figur(dict(id='clown.behrens', name='Frau Behrens', kopf=1.07, makro=dict(gender=0, age=.66, muscle=.45, weight=.38, height=.56))); f.striche_gesicht().augen().mund(zahn='#efe8d8'); perlen(f)
    f.haar(dict(pony=30, seite=-30, hinten=-44, farbe='#c3c6cc', wild=.05, dicke=.13, breite=20, scheitel=-30, reihen=2, stirn=42, langvorn=.30, lang=.22, bausch=.35), 6)
    f.kleid('toigo_wool_pants', ['#2b2a33']).kleid('toigo_stiletto_booties', ['#5c1f28'])
    from alle import mantel; mantel(f, '#c1935c', .15, 4.6, .16); kragenring(f, '#efe6d6', .46, 6, .58, .62); guertel(f, '#8d6336', f.g('Spine')[1] + .12)
    o = f.g('Neck')[1]; h = f.g('Spine')[1]
    for sg in (1, -1): aufstoff(f, [(.52*sg, o - .30), (.50*sg, o - .85), (.24*sg, o - 1.35), (.03*sg, o - 1.95)], .085, '#a5763f', 'revers', r=.03)
    aufstoff(f, [(-.06, o - 1.95), (-.08, h + .3)], .018, '#6e4a26', 'naht')
    P = np.vstack([t.V for t in f.teile['kleidung']])
    for y in (o - 2.25, h + .55): q = P[(abs(P[:, 0] - .12) < .2) & (abs(P[:, 1] - y) < .2)]; f.an('Spine1', knubbel((.12, y, q[:, 2].max() + .03), .16, .16, .07, .7, '#4d2f1c'), name='knopf', kante=.7)
    f.fertig(AUS + 'behrens.glb')
def neue():
    f = Figur(dict(id='clown.neue', name='Die Neue', kopf=1.10, makro=dict(gender=0, age=.45, muscle=.45, weight=.60, height=.52))); f.striche_gesicht().augen().mund(zahn='#f8f4ea'); locken(f, '#3a2016'); brille2(f, '#d8a02c')
    f.kleid('toigo_wool_pants', ['#3b4560']).kleid('toigo_ankle_boots_male', ['#7a3f2a'])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Arm', 'ForeArm', 'Hips', 'UpLeg', ab=.55) & (V[:, 1] > f.g('Hips')[1] - 1.3), lambda P: .16 + .30*np.clip((f.g('Neck')[1] - .6 - P[:, 1])/3.5, 0, 1)*(abs(P[:, 0]) < 1.5), '#2f8f5a', falten=.05, glatt=6); f.kf; kapuze(f, '#2f8f5a', '#1d5f3c', unten=True); kragenring(f, '#27784b', .24, 14, .66, .86); f.fertig(AUS + 'neue.glb')
if __name__ == '__main__':
    for n in sys.argv[1:] or ['du', 'klein', 'sitz', 'lang', 'behrens', 'neue']: globals()[n](); print(n, flush=True)
