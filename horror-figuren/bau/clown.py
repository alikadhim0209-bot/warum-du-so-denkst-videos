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
R['clown.du'] = K_(DUG, DUS, dict(haut='#d6a68a', lippe='#b8606a', wange='#d3947f'), augen=DUA)
R['clown.klein'] = K_(DUG, dict(DUS, brauen=0, wimpern=3), dict(haut=WEISS, lippe='#b9a9a0', wange='#dcd4c8', nagel='#e9e5da'), augen=DUA)
R['clown.behrens'] = K_(dict(kopf=[('oval', .5), ('lang', .25)], kiefer=[('kantig', .3), ('spitz', .3)], augen=['mittel', ('schlupf', .35), ('saecke', .3)], nase=[('gerade', .6), ('schmal', .4)], mund=[('duenn', .7), ('breit', .3)], ohr=('anliegend', .5), wange=[('hoch', .8)], koerper=('schmal', .5)),
    dict(form='hoch', brauen=.030, braue='#8b847c', lidform='zart', nase='punkte', falten=0, ringe=1, stirn=0, ecken='hoch', kinn=0, wimpern=3), dict(haut='#e4c2ac', lippe='#9c3b46', wange='#dbae9b', ringstark=.22, ring='#8a5f68', nagel='#8f2f3a'), augen=dict(rp=.11, ri=.42, iris='#8fa9b8', weiss='#f1ece4'))
CG = dict(kopf=[('lang', .55), ('schmal', .25)], kiefer=[('lang', .9), ('spitz', .3)], augen=[('riesig', .55), ('tief', .5)], nase=[('lang', .4), ('schmal', .5)], mund=[('breit', .7), ('duenn', .8), ('tief', 1.5)], ohr=('lang', .7), wange=('hohl', 1.0), stirn=('hoch', .6))
for n in ('sitz', 'lang'):
    R['clown.' + n] = K_(CG, dict(jung=1, form='hoch', brauen=0, lidform='zart', nase='punkte', ecken=0, kinn=0, unter=0, wimpern=0), dict(haut=WEISS, lippe='#8f7d78', wange='#d6cfc0', ringstark=.55, ring='#4a4552', mund='#0a0608', nagel='#d8cfb8', nagelrand='#a89a78'), augen=dict(rp=.10, ri=.30, iris='#7f8f94', weiss='#ece4d2', rand='#2c3036', adern=True), mund=dict(zahn='#cbbd92', gross=1.15))
R['clown.neue'] = K_(dict(kopf=[('rund', .7)], kiefer=[('weich', .6), ('kurz', .3)], augen=[('gross', .8)], nase=('stups', .5), mund=[('voll', .4), ('herz', .3)], ohr=('rund', .5), wange=('pausbacken', .6)),
    dict(jung=1, lidform='rund', form='bogen', brauen=.050, braue='#4a2a18', nase='punkte', wimpern=4, ecken='hoch', kinn=0, unter=0), dict(haut='#a56d4e', lippe='#a8484a', wange='#aa6648'), augen=dict(rp=.15, ri=.46, iris='#4a2c14', weiss='#f7f2ea'))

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
def straehne(f, P, N, b, d, farbe, name='haare', kante=.35):
    """Eine Haarstraehne als flaches gewoelbtes Band entlang P. b, d = halbe Breite und Dicke je Punkt."""
    P = np.array(P); N = np.array(N); n = len(P); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); q = np.cross(tg, N); q /= np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9)
    V = np.concatenate([P + q*(b*x)[:, None] + N*(d*y)[:, None] for x, y in ((-1, -.3), (-.6, .55), (0, 1), (.6, .55), (1, -.3))]); T = [t for k in range(4) for j in range(n - 1) for A in [k*n + j] for B in [A + n] for t in ((A, B, A+1), (A+1, B, B+1))]; f.dazu(name, Teil(V, np.array(T), np.tile(farbe, (len(V), 1)), np.tile(f.nur('Head'), (len(V), 1)), kante=kante))
ANSATZ = ([0, 18, 36, 52, 66, 78, 88, 98, 108, 124, 150, 180], [33, 31, 25, 15, 4, -4, 3, 2, -22, -36, -44, -46])
def zurueck(f, farbe, ziel=46, ansatz=ANSATZ, bausch=.15, locker=True, hell=(.85, 1.3), scheitel=0):
    """Haare weich nach hinten gekaemmt, Haaransatz unregelmaessig mit feinem Flaum, ueber dem Ohr bis zum Zopf geschlossen; vorn ein Vorhangpony und lose Straehnen."""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; rng = np.random.default_rng(6); an = lambda d: np.interp(abs((d + 180) % 360 - 180), *ansatz); c0 = hexc(farbe); D = np.radians; Z = np.asarray(K.richt(PI, D(ziel)))
    # Haube auf der Kopfhaut, etwas hinter dem Ansatz, damit nirgends Haut durchscheint
    na, ne = 72, 14; G = []; T = []
    for i in range(na):
        g = -180 + 360*i/na; e0 = an(g) + 3.5
        for j in range(ne + 1): G.append(K.p(D(g), D(e0 + (90 - e0)*j/ne), .012 + .05*min(1, j/3)))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('haare', Teil(np.array(G), np.array(T), np.tile(c0*.92, (len(G), 1)), np.tile(f.nur('Head'), (len(G), 1)), kante=.0))
    def weg_(g, e, hoch, U, bis=1.):
        D0 = np.asarray(K.richt(D(g), D(e))); w = np.arccos(np.clip(D0 @ Z, -1, 1)); P = []; N = []
        if w < .12: return None
        for u in U:
            q = (np.sin((1 - u*bis)*w)*D0 + np.sin(u*bis*w)*Z)/np.sin(w); aa, ee = np.arctan2(q[0], q[2]), np.arcsin(np.clip(q[1], -1, 1)); P.append(K.p(aa, ee, hoch(u))); N.append(q)
        return P, N
    U = np.linspace(0, 1, 18)
    for lage in range(3):
        n = (84, 84, 56)[lage]
        for i in range(n):
            g = -180 + 360*(i + .5*(lage % 2))/n + rng.uniform(-2, 2); v_ = 1. if abs(g) < 60 else .75; h = bausch + .05*lage; q = weg_(g, an(g) + (0, 5, 14)[lage] + rng.uniform(-.7, .7), lambda u: .014 + h*v_*np.sin(PI*min(1, u*.62 + .02))**.9, U)
            if q: straehne(f, *q, S*rng.uniform(.060, .085)*np.minimum(1, .16 + 3.2*U)*(1 - .45*U), S*.040*np.minimum(1, .10 + 3*U), c0*rng.uniform(*hell), kante=.18)
    for i in range(70):   # Flaum am Ansatz: feine kurze Haare, unregelmaessig
        g = -180 + 360*i/70 + rng.uniform(-2, 2); q = weg_(g, an(g) - rng.uniform(.2, 1.4), lambda u: .010 + .05*u, np.linspace(0, 1, 7), .22)
        if q: u = np.linspace(0, 1, 7); straehne(f, *q, S*.016*np.minimum(1, .1 + 2*u), S*.008*np.ones(7), c0*rng.uniform(*hell), kante=0)
    if locker:
        for s in (1, -1):   # Vorhangpony: vom Scheitel zur Schlaefe, rahmt das Gesicht
            for j in range(9):
                u = np.linspace(0, 1, 20); g0 = s*(1.5 + 1.1*j) + 3; e0 = 44 - .4*j; g1 = s*(56 + 2.0*j); e1 = -10 - 3.0*j; P = []; N = []
                for x in u: g = g0 + (g1 - g0)*x**(.86 + .035*j); e = e0 + (e1 - e0)*x**(1.62 - .055*j); P.append(K.p(D(g), D(e), .06 + .085*np.sin(PI*min(1, x*.9 + .05)) + .006*(j % 3))); N.append(np.asarray(K.richt(D(g), D(e))))
                straehne(f, P, N, S*(.052 - .002*j)*np.minimum(1, .3 + 3*u)*np.sqrt(np.clip(1.01 - u**3, .01, 1)), S*.026*np.ones(20), c0*rng.uniform(*hell), kante=.18)
            for j, (g, l, w) in enumerate(((62*s, .95, .040), (68*s, 1.30, .034))):
                o = K.p(D(g), D(an(g) + 2), .05); aus = np.array([s*.55, 0, .80]); P = [o + np.array([s*(.10*np.sin(PI*x*.9) + .05*np.sin(x*7 + j)), -l*x, .10*np.sin(PI*x) - .16*x])*S for x in U]; straehne(f, P, np.tile(aus/np.linalg.norm(aus), (18, 1)), S*w*np.sqrt(np.clip(1.02 - U**2.5, .02, 1)), S*.03*np.ones(18), c0*rng.uniform(*hell))
def silberhaar(f, farbe):
    """Weich zurueckgekaemmtes Silberhaar: tiefe Welle ueber der Stirn, hinten ein lockerer Knoten aus Straehnen."""
    zurueck(f, farbe, ziel=-6, ansatz=([0, 25, 45, 60, 72, 82, 92, 102, 112, 130, 180], [36, 33, 23, 8, -4, -8, -2, -6, -24, -36, -42]), bausch=.24, locker=False, hell=(.80, 1.12)); K = f.kf; S = K.skal; rng = np.random.default_rng(9); c0 = hexc(farbe); D = np.radians
    for j in range(11):   # Welle: vom Seitenscheitel links ueber die Stirn zum rechten Ohr, und kurz zur anderen Seite
        for s, n0, n1, e1 in ((-1, 26, -88, -3), (1, 30, 92, -3)):
            u = np.linspace(0, 1, 24); g0 = n0 + s*j*.6; g1 = n1 + s*2.0*j; e0 = 44 + 1.8*j; P = []; N = []
            for x in u: g = g0 + (g1 - g0)*x**.9; e = e0 + (e1 + 2.6*j - e0)*x**1.7 + 3.0*np.sin(x*PI*2)*(1 - x); P.append(K.p(D(g), D(e), .10 + .10*np.sin(PI*min(1, x*.85 + .08)) + .018*(j % 3))); N.append(np.asarray(K.richt(D(g), D(e))))
            straehne(f, P, N, S*.070*np.minimum(1, .3 + 3*u)*np.minimum(1, .35 + 3*(1 - u)), S*.034*np.ones(24), c0*rng.uniform(.82, 1.12), kante=.25)
    m = K.p(PI, D(-8), .20)
    for i in range(30):   # Knoten
        a0 = 2*PI*i/30; u = np.linspace(0, 1, 16); P = []; N = []
        for x in u: a = a0 + 2.3*x; rr = S*(.44*np.sin(PI*(.10 + .80*x))**.8); n = np.array([np.cos(a), np.sin(a)*.85, 0]); z = -S*.26*np.cos(PI*(1 - x))*1.0; P.append(m + n*rr + [0, 0, z]); N.append(n + [0, 0, -.6*np.cos(PI*(1 - x))])
        straehne(f, P, np.array(N)/np.linalg.norm(N, axis=1, keepdims=True), S*.075*np.sin(PI*(.12 + .76*u)), S*.035*np.ones(16), c0*rng.uniform(.80, 1.12), kante=.25)
    f.an('Head', knubbel(m, .66*S, .56*S, .42*S, .9, farbe), name='haarkern', kante=0)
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
def haut_unter_stoff(f, teil, farbe):
    """Haut, die ganz vom Stoff verdeckt ist, bekommt die Stofffarbe: wo beim Heben des Arms etwas durchkommt, sieht man keinen Hautfleck."""
    from scipy.spatial import cKDTree
    T = koerper(); N = np.zeros_like(f.V); n = np.cross(f.V[T[:, 1]] - f.V[T[:, 0]], f.V[T[:, 2]] - f.V[T[:, 0]])
    for i in range(3): np.add.at(N, T[:, i], n)
    N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]; d, i = cKDTree(teil.V).query(f.V); o = teil.V[i] - f.V; h = (o*N).sum(1); seit = np.linalg.norm(o - h[:, None]*N, axis=1); zu = (h > -.03) & (seit < .16) & (d < .45)
    for _ in range(2):
        rand = np.zeros(len(zu), bool); q = ~zu[T].all(1); rand[T[q].ravel()] = True; zu &= ~rand
    for sx in ('Left', 'Right'):   # Achsel und Schulter ganz
        A, B = f.g(sx + 'Arm'), f.g(sx + 'ForeArm'); u = ((f.V - A)@(B - A))/((B - A)@(B - A)); zu |= region(f, 'Arm', 'Shoulder', 'Spine2', ab=.5) & (np.linalg.norm(f.V - A, axis=1) < np.linalg.norm(B - A)*.62) & (u < .45) & (f.V[:, 1] < f.g('Neck')[1] - .25)
    f.hautfarbe[zu] = hexc(farbe); print('Haut unter Stoff', int(zu.sum()))
def du():
    f = Figur(dict(id='clown.du', name='Du', kopf=1.08, strecken=dict(Arm=1.06, ForeArm=1.06), makro=MD)); f.striche_gesicht().augen().mund(zahn='#f8f4ea'); nasenring(f)
    zurueck(f, '#30252f', hell=(.62, 1.45)); pferdeschwanz(f, '#17131c', BLAU)
    f.kleid('shoes05', [GELB, '#f6f1e4']).kleid('toigo_basic_tucked_t-shirt', ['#f3ead6'], lift=.05, kante=.22); socke(f); weg(f.teile['kleidung'][-1], f.teile['kleidung'][-1].V[:, 1] < f.g('Spine1')[1] - .25); haut_unter_stoff(f, f.teile['kleidung'][-1], '#f3ead6')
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
    HV = np.vstack([t.V for t in f.teile['kleidung']]); zm = f.g('Spine2')[2]; ym = o - 1.55
    for s in (1, -1):
        L = [V[0, nx if s > 0 else 0] + [-.12*s, -.13, .07]]; zs = L[0][2]; W3 = np.linspace(np.arctan2(.12, zs - zm), PI - .02, 26); q = HV[(abs(HV[:, 0]*s - .74) < .20) & (HV[:, 1] > ym - .7)]; w = np.arctan2(q[:, 1] - ym, q[:, 2] - zm); rr = np.hypot(q[:, 1] - ym, q[:, 2] - zm); R_ = []
        for a in W3: k = abs(w - a) < .22; R_.append(np.percentile(rr[k], 92) if k.sum() > 2 else np.nan)
        R_ = np.array(R_); g = ~np.isnan(R_); R_ = np.interp(W3, W3[g], R_[g]); 
        for _ in range(3): R_ = np.convolve(np.pad(R_, 1, 'edge'), [.25, .5, .25], 'valid')
        for a, r_ in list(zip(W3, R_))[1:]: t_ = np.clip((a - W3[0])/1.2, 0, 1); xs = (.50 + (.76 - .50)*t_*t_*(3 - 2*t_)) - .30*np.clip((a - 2.2)/.9, 0, 1); L.append(np.array([xs*s, ym + np.sin(a)*(r_ + .05), zm + np.cos(a)*(r_ + .05)]))
        for y in np.linspace(ym - .30, h + .10, 5):
            x = np.interp(y, [h, ym], [.42, .46]); q = HV[(abs(HV[:, 0] - x*s) < .20) & (abs(HV[:, 1] - y) < .22)]
            if len(q): L.append(np.array([x*s, y, q[:, 2].min() - .05]))
        L = kurve(np.array(L), 44); HW = np.vstack([t.W for t in f.teile['kleidung']]); W2 = np.array([HW[np.argsort(((HV - p)**2).sum(1))[:10]].mean(0) for p in L]); tg = np.gradient(L, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); aus = L - np.stack([L[:, 0]*0, np.minimum(L[:, 1] - .0, o - 1.6), L[:, 0]*0 - .1], 1); aus /= np.linalg.norm(aus, axis=1, keepdims=True); V2 = []; T2 = []
        for i, p in enumerate(L): sd = np.array([1., 0, 0]) - tg[i]*tg[i][0]; sd /= np.linalg.norm(sd); au = np.cross(sd, tg[i]); au *= np.sign(au @ (p - np.array([p[0], ym, zm]))) or 1; V2 += [p - sd*.13, p + au*.04, p + sd*.13]
        for i in range(43):
            for k in (0, 1): a = 3*i + k; T2 += [(a, a+3, a+1), (a+1, a+3, a+4)]
        W2 /= W2.sum(1, keepdims=True); f.dazu('traeger', Teil(np.array(V2), np.array(T2), hexc(farbe), np.repeat(W2, 3, 0), kante=.8)); f.an('Spine2', dreh([(0, 0), (.09, 0), (.09, .04), (0, .055)], 14, p=L[0] + [0, -.02, .05], farbe='#d9b45a', rot=rotx(90)), name='knopf', kante=.5)
def klein():
    """Du als zweiter Clown: dieselbe Frau, dieselben Schuhe, derselbe Zopf, darueber weisse Schminke und ein aufgemaltes Lachen."""
    f = Figur(dict(id='clown.klein', name='Du als Clown', kopf=1.08, strecken=dict(Arm=1.06, ForeArm=1.06), makro=MD)); f.striche_gesicht().augen().mund(zahn='#f8f4ea'); gesicht_clown(f, False, -.6); nasenring(f)
    zurueck(f, '#30252f', hell=(.62, 1.45)); pferdeschwanz(f, '#17131c', BLAU)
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
def halsring(f, y):
    """Halsumriss auf Hoehe y: Mitte und Abstand je Winkel."""
    k = f.names.index('mixamorig:Neck'); Q = f.V[gruppe('body')]; arm = f.W0[gruppe('body')][:, [i for i, n in enumerate(f.names) if 'Arm' in n]].sum(1); Q = Q[(abs(Q[:, 1] - y) < .16) & (arm < .05) & (abs(Q[:, 0]) < 1.0)]; c = np.array([0, (Q[:, 2].min() + Q[:, 2].max())/2]); A = np.linspace(0, 2*PI, 49); d = Q[:, [0, 2]] - c; w = np.arctan2(d[:, 0], d[:, 1]); r_ = np.hypot(*d.T); nah = lambda a: (lambda x: r_[x < .30] if (x < .30).any() else r_[[np.argmin(x)]])(abs((w - a + PI) % (2*PI) - PI)); R = np.array([np.percentile(nah(a), 90) for a in A])
    R = np.minimum(R, np.median(R)*1.12); R[-1] = R[0]
    for _ in range(4): Q_ = np.concatenate([R[-3:-1], R, R[1:3]]); R = np.convolve(Q_, [.1, .2, .4, .2, .1], 'valid')
    return c, A, R
def rolli(f, farbe):
    """Feiner Rollkragen, liegt am Hals an."""
    y0 = f.g('Neck')[1]; V = []; T = []; n = 49; R3 = []
    for y, d in ((-.45, .12), (-.25, .06), (-.08, .05), (.02, .065), (.0, .015)): c, A, R = halsring(f, y0 + y); V += [(c[0] + np.sin(a)*(r_ + d), y0 + y + .10*(1 - np.cos(a))/2, c[1] + np.cos(a)*(r_ + d)) for a, r_ in zip(A, R)]
    for j in range(4):
        for i in range(n - 1): a, b = j*n + i, (j + 1)*n + i; T += [(a, a+1, b), (a+1, b+1, b)]
    f.dazu('rolli', Teil(np.array(V), np.array(T), hexc(farbe), np.tile(f.nur('Spine2')*.35 + f.nur('Neck')*.65, (len(V), 1)), kante=.7))
def schalkragen(f, farbe):
    """Mantelkragen: steht hinten kurz am Hals, faltet um und liegt auf den Schultern auf; laeuft vorn in die Revers."""
    y0 = f.g('Neck')[1]; TV = np.vstack([t.V for t in f.teile['kleidung']]); TW = np.vstack([t.W for t in f.teile['kleidung']]); c, A, R = halsring(f, y0); V = []; W = []; T = []; An = np.radians(np.linspace(16, 344, 61)); m = 6
    for a in An:
        hinten = (1 - np.cos(a))/2; r_ = np.interp(a, A, R); d = np.array([np.sin(a), np.cos(a)]); q = TV[:, [0, 2]] - c; l = q @ d; quer = abs(q @ np.array([d[1], -d[0]])); hoehe = lambda r: (lambda k: TV[k, 1].max() if k.any() else y0 - .5)((quer < .14) & (abs(l - r) < .14))
        P = [(r_ + .07, y0 - .22), (r_ + .09, y0 + .04 + .16*hinten), (r_ + .15, y0 + .08 + .17*hinten)]; b = .30 + .22*hinten
        for u in (.4, .75, 1.): rr = r_ + .15 + b*u; P.append((rr, min(y0 + .05 + .16*hinten, hoehe(rr) + .07)))
        for r, y in P: p = np.array([c[0] + d[0]*r, y, c[1] + d[1]*r]); V.append(p); k = np.argsort(((TV - p)**2).sum(1))[:8]; W.append(TW[k].mean(0))
    for i in range(len(An) - 1):
        for j in range(m - 1): a, b = i*m + j, (i + 1)*m + j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V).reshape(len(An), m, 3); W = np.array(W).reshape(len(An), m, -1)
    for _ in range(5): V[1:-1] = .5*V[1:-1] + .25*(V[2:] + V[:-2]); W[1:-1] = .5*W[1:-1] + .25*(W[2:] + W[:-2])
    V = V.reshape(-1, 3); W = W.reshape(len(V), -1); f.dazu('kragen', Teil(np.array(V), np.array(T), hexc(farbe), W/W.sum(1, keepdims=True), kante=.8))
def behrens():
    f = Figur(dict(id='clown.behrens', name='Frau Behrens', kopf=1.07, makro=dict(gender=0, age=.66, muscle=.45, weight=.38, height=.56))); f.striche_gesicht().augen().mund(zahn='#efe8d8'); perlen(f)
    silberhaar(f, '#c6c8cd')
    f.kleid('toigo_wool_pants', ['#2b2a33']).kleid('toigo_stiletto_booties', ['#5c1f28'])
    from alle import mantel; mantel(f, '#c1935c', .15, 4.6, .16); f.teile.pop('kragen'); f.teile.pop('leiste'); schalkragen(f, '#a5763f'); rolli(f, '#efe6d6'); guertel(f, '#8d6336', f.g('Spine')[1] - .42, hoch=.19)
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
