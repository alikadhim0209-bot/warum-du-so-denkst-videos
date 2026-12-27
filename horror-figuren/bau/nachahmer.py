"""Figuren fuer "Der Nachahmer sitzt auf deinem Platz": du, nach (der Nachahmer), wahr (sein wahres Gesicht), mutter, opa, schwester, junge (Rueckblende).
Aufruf: MH_DATA=<ordner> python3 bau/nachahmer.py [figur ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
import monster as MO
from alle import kragenring, brille, mantel, kapuze, schnauzer, halbglatze, region, GROSS
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/nachahmer-')
K_ = koepfe.k; PI = np.pi

# ------------------------------------------------------------------ Koepfe
DH = '#e6b797'; DGES = dict(kopf=[('schmal', .5), ('oval', .5)], kiefer=[('kantig', .55), ('lang', .3)], augen=[('mittel', 1.1)], nase=[('gerade', .5), ('lang', .3)], mund=[('breit', .3)], ohr=('abstehend', .45), wange=[('hoch', .5)], koerper=('schmal', .7))
DSTR = dict(jung=1, lidform='zart', form='gerade', brauen=.085, braue='#1c120e', nase='fluegel', ecken=0, kinn=0); DAUG = dict(rp=.15, ri=.43, iris='#5a3a1e', weiss='#f3eee6')
for n in ('du', 'nach'): koepfe.KOEPFE['nachahmer.' + n] = K_(DGES, DSTR, dict(haut=DH, lippe='#c08470', wange='#e2a68a', ringstark=.5, ring='#8a5a68'), augen=DAUG)
koepfe.KOEPFE['nachahmer.wahr'] = K_({**DGES, 'augen': [('riesig', 1.1), ('vorstehend', .5)], 'mund': [('breit', .6), ('duenn', 1.)], 'wange': [('hohl', 1.4)]},
    dict(jung=1, lidform='zart', form='gerade', brauen=0, braue='#d2b795', nase='punkte', ecken=0, kinn=0, lid=0, unter=0, wimpern=0), dict(haut='#d6bd9a', lippe='#7a3a3c', ringstark=1.0, ring='#5a2630', mund='#12060a'), augen=dict(rp=.055, ri=.21, iris='#8f8a6a', weiss='#efe6cc', rand='#5a5038', adern=True))
koepfe.KOEPFE['nachahmer.junge'] = K_(dict(kopf=[('rund', .5), ('oval', .3)], kiefer=[('weich', .5)], augen=[('gross', .6)], nase=[('stups', .5)], mund=[('voll', .2)], ohr=('abstehend', .5), wange=('pausbacken', .4)),
    dict(jung=1, lidform='rund', form='normal', brauen=.045, braue='#1c120e', nase='punkte', ecken='hoch', kinn=0, unter=0), dict(haut='#e9ba99', lippe='#c06a60', wange='#e48f78'), augen=DAUG)
koepfe.KOEPFE['nachahmer.mutter'] = K_(dict(kopf=[('breit', .45), ('rund', .5)], kiefer=[('breit', .5), ('kurz', .3)], augen=[('mittel', 1.), ('haengend', .3)], nase=[('knolle', .45), ('gerade', .3)], mund=[('breit', .4), ('voll', .3)], ohr=('klein', .4), wange=('pausbacken', .5)),
    dict(form='bogen', brauen=.045, braue='#6b625c', lidform='haengend', nase='knolle', falten=1, ringe=1, stirn=1, ecken=0, kinn=0), dict(haut='#dca88a', lippe='#a84a4c', wange='#d07c68', ringstark=.3, ring='#96606a'), augen=dict(rp=.14, ri=.41, iris='#5f7f6a'))
koepfe.KOEPFE['nachahmer.opa'] = K_(dict(kopf=['hager', ('lang', .8)], kiefer=[('lang', .5), ('grube', .4)], augen=['tief', ('schlupf', .5)], nase=[('haken', .55), ('lang', .4)], mund='duenn', ohr=[('gross', .9), ('lang', .6)], wange=('hohl', .9), koerper='rundruecken'),
    dict(form='gerade', brauen=.075, braue='#a39c90', lidform='schlupf', nase='haken', falten=3, stirn=3, ringe=1, ecken=0, kinn=0, hohl=1), dict(haut='#c9977b', lippe='#9a5f55', ringstark=.35, ring='#7a5058'), augen=dict(rp=.13, ri=.38, iris='#4d6f86', weiss='#ece4d6'))
koepfe.KOEPFE['nachahmer.schwester'] = K_(dict(kopf=[('rund', .7)], kiefer=[('kurz', .5), ('weich', .5)], augen=[('gross', .85), ('weit', .2)], nase=('winzig', .6), mund=('herz', .5), ohr=('rund', .5), wange=('pausbacken', .6)),
    dict(jung=1, lidform='rund', form='kurz', brauen=.036, braue='#6b3f1e', nase='punkte', wimpern=3, ecken=0, kinn=0, unter=0), dict(haut='#edc3a6', lippe='#c8666a', wange='#e88f80'), augen=dict(rp=.16, ri=.45, iris='#4f6a2c'))

# ------------------------------------------------------------------ Bauhelfer
def knubbel(p, b, h, t, e=.45, farbe='#555', rot=None, nu=22, nv=14):
    """Weich gerundeter Kasten."""
    s = lambda x: np.sign(x)*np.abs(x)**e; V = []; T = []
    for j in range(nv + 1):
        v = -PI/2 + PI*j/nv
        for i in range(nu): a = 2*PI*i/nu; V.append((b/2*s(np.cos(v))*s(np.cos(a)), h/2*s(np.sin(v)), t/2*s(np.cos(v))*s(np.sin(a))))
    for j in range(nv):
        for i in range(nu): a, c, d, f = j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+i, (j+1)*nu+(i+1) % nu; T += [(a, d, c), (c, d, f)]
    V = np.array(V); V = V if rot is None else V @ np.asarray(rot).T; return V + np.asarray(p, float), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def band(P, N, br, d, farbe):
    """Flaches Band durch Punkte P, N = Richtung nach aussen."""
    P = kurve(np.array(P, float), 26); N = np.array(N, float); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); V = []; T = []
    for i, q in enumerate(P):
        n = N if N.ndim == 1 else N[i]; s = np.cross(tg[i], n); s /= max(1e-6, np.linalg.norm(s)); n = np.cross(s, tg[i])
        for a, b in ((-1, 0), (-1, 1), (1, 1), (1, 0)): V.append(q + s*a*br/2 + n*b*d)
    for i in range(len(P) - 1):
        for k in range(4): a, b = i*4+k, i*4+(k+1) % 4; T += [(a, a+4, b), (b, a+4, b+4), (a, b, a+4), (b, b+4, a+4)]
    return np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def locken(f, farbe, seed=3, gr=1., tief=0.):
    """Dichte dunkle Locken: viele kleine Kringel auf der Haube."""
    f.haar(dict(pony=30, seite=-6, hinten=-36, farbe=farbe, wild=1.4, dicke=.24*gr, breite=16, stirn=40, reihen=2, bausch=.9), seed); K = f.kf; S = K.skal; rng = np.random.default_rng(seed); c0 = hexc(farbe); D = np.radians; n = 230; ga = PI*(3 - 5**.5)
    for i in range(n):
        y = 1 - 1.62*(i + .5)/n; e = np.arcsin(np.clip(y, -1, 1)); a = (i*ga + PI) % (2*PI) - PI; d = abs(np.degrees(a)); lo = np.interp(d, [0, 35, 58, 78, 100, 125, 180], [34, 31, 14, 2, -10, -28, -36]) - tief
        if np.degrees(e) < lo: continue
        q = K.p(a, e, (.20 + .07*rng.uniform())*gr); r = S*gr*rng.uniform(.13, .185); ax = K.richt(a, e); u = np.cross(ax, [0, 1, .3]); u /= np.linalg.norm(u); w = np.cross(ax, u); ph = rng.uniform(0, 6.3); V = []; T = []; N = 11; M = 6
        for k in range(N):   # Kringel: offener Ring, Enden duenner
            t = ph + 5.2*k/(N - 1); m = q + (u*np.cos(t) + w*np.sin(t))*r*.62 + ax*r*.55*(k/(N - 1) - .3); rad = r*.50*(.45 + .55*np.sin(PI*(k + .6)/N)); b = u*np.cos(t) + w*np.sin(t)
            for j in range(M): g = 2*PI*j/M; V.append(m + (b*np.cos(g) + ax*np.sin(g))*rad)
        for k in range(N - 1):
            for j in range(M): A, B, C_, E_ = k*M+j, k*M+(j+1) % M, (k+1)*M+j, (k+1)*M+(j+1) % M; T += [(A, C_, B), (B, C_, E_)]
        T = np.array(T); V = np.array(V); nn = normalen(V, T); m = V.mean(0); T = T[:, ::-1] if ((V - m)*nn).sum() < 0 else T
        f.dazu('haare', Teil(V, T, np.tile(c0*rng.uniform(.80, 1.35), (len(V), 1)), np.tile(f.nur('Head'), (len(V), 1)), kante=.5))
    return f
def zeichen_hand(f, seite, art='narbe'):
    """Narbe (oder Pflaster) auf dem Handruecken."""
    h = f.g(seite + 'Hand'); F_ = f.g(seite + 'HandMiddle1') - h; l = np.linalg.norm(F_); F_ /= l; X = f.g(seite + 'HandIndex1') - f.g(seite + 'HandPinky1'); X -= F_*(X @ F_); X /= np.linalg.norm(X); N = np.cross(F_, X); N = N if N[1] > 0 else -N; w = f.W0[:, f.names.index('mixamorig:' + seite + 'Hand')] > .4; Q = f.V[w]
    def auf(u, x):
        p = h + F_*l*u + X*x; r = Q - p; d = np.linalg.norm(r - np.outer(r @ N, N), axis=1); k = np.argsort(d)[:9]; o = (Q[k] @ N).max(); return p + N*(o - p @ N + .012)
    if art == 'narbe':
        L = [auf(.30 + .62*t, .17 - .34*t + .05*np.sin(t*5)) for t in np.linspace(0, 1, 7)]; f.an(seite + 'Hand', band(L, N, .085, .018, '#c9636a'), name='narbe', kante=.7); f.an(seite + 'Hand', band([p + N*.012 for p in L], N, .026, .016, '#8a2f3c'), name='narbe', kante=0)
        for t in (.2, .42, .64, .84): a = auf(.30 + .62*t - .055, .17 - .34*t - .085); b = auf(.30 + .62*t + .055, .17 - .34*t + .085); f.an(seite + 'Hand', band([a + N*.02, (a + b)/2 + N*.03, b + N*.02], N, .024, .014, '#a84a54'), name='narbe', kante=0)
    else:
        L = [auf(.28 + .60*t, .16 - .30*t) for t in np.linspace(0, 1, 6)]; f.an(seite + 'Hand', band(L, N, .46, .024, '#4db4f2'), name='pflaster', kante=.08); f.an(seite + 'Hand', band([L[2] + N*.02, (L[2] + L[3])/2 + N*.022, L[3] + N*.02], N, .30, .02, '#ffe04a'), name='pflaster', kante=0)
def stehkragen(f, farbe):
    """Geschlossener Kragen: schliesst Hals und Mantel ohne Luecke, liegt vor der Kapuze und hat vorn einen Knick mit Reissverschluss."""
    f.teile['kragen'] = []; c = f.g('Neck'); sk = f.kopf*f.masst(); n = 56; V = []; T = []; Q = np.vstack([t.V for t in f.teile['kleidung']]); Q = Q[(Q[:, 1] > c[1] - 1.6) & (Q[:, 1] < c[1] + .2) & (abs(Q[:, 0]) < 1.6)]
    for i in range(n):
        a = 2*PI*i/n; d = np.array([np.sin(a), np.cos(a)]); v = (1 + np.cos(a))/2; y0 = -.20 - .30*v; w = np.abs((np.arctan2(Q[:, 0] - c[0], Q[:, 2] - c[2]) - a + PI) % (2*PI) - PI) < .22; q = Q[w & (abs(Q[:, 1] - c[1] - y0) < .30)]; ra = min(1.12, max(.95, np.percentile(np.hypot(q[:, 0] - c[0], q[:, 2] - c[2]), 60) + .03)) if len(q) > 2 else 1.05
        for r_, y in ((ra, y0), (mix_(ra, .80, .45), y0*.45), (.80, -.02 - .10*v), (.78, .26 - .16*v), (.73, .31 - .16*v), (.66, .27 - .16*v), (.62, -.20 - .16*v)): V.append(c + np.array([d[0]*r_, y, d[1]*r_ + .06*v])*sk)
    m = 7
    for i in range(n):
        for j in range(m - 1): a, b = i*m + j, (i + 1) % n*m + j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); T = np.array(T); nn = normalen(V, T); T = T[:, ::-1] if (nn[1::m]*(V[1::m] - c)*[1, 0, 1]).sum() < 0 else T; f.dazu('kragen', Teil(V, T, hexc(farbe), np.tile(f.nur('Spine2')*.7 + f.nur('Neck')*.3, (len(V), 1)))); return f
mix_ = lambda a, b, t: a + (b - a)*t
def rucksack(f, farbe='#2f6f86', dunkel='#1d4555'):
    c = (f.g('Spine1') + f.g('Neck'))/2; q = f.V[(f.W0[:, f.names.index('mixamorig:Spine2')] > .3) & (abs(f.V[:, 0]) < 1)]; zh = q[:, 2].min() - .28; zv = q[:, 2].max() + .30; y = c[1] - .35; kn = 'Spine2'
    f.an(kn, knubbel((0, y, zh - .62), 2.75, 3.9, 1.35, .42, farbe), name='rucksack'); f.an(kn, knubbel((0, y - .75, zh - 1.30), 2.1, 1.75, .62, .40, dunkel), name='rucksack', kante=.9); f.an(kn, knubbel((0, y + 1.55, zh - .68), 2.55, .95, 1.5, .5, dunkel), name='rucksack', kante=.9)
    f.an(kn, band([(-.35, y + 2.0, zh - .25), (-.2, y + 2.4, zh - .3), (.2, y + 2.4, zh - .3), (.35, y + 2.0, zh - .25)], (0, 0, -1), .16, .07, dunkel), name='riemen'); f.an(kn, band([(-.75, y - .35, zh - 1.64), (0, y - .33, zh - 1.66), (.75, y - .35, zh - 1.64)], (0, 0, -1), .05, .03, '#d9c27a'), name='riemen', kante=0)
    # zwei Gurte: liegen auf dem Mantel auf, ueber die Schulter, vorn an der Brust herunter, unter dem Arm zurueck zum Rucksack; sie biegen sich mit der Kleidung
    TV = np.vstack([t.V for t in f.teile['kleidung']]); TW = np.vstack([t.W for t in f.teile['kleidung']]); k = [f.kn.index('mixamorig:' + x) for x in ('Spine', 'Spine1', 'Spine2', 'Neck', 'LeftShoulder', 'RightShoulder', 'Hips')]; m = TW[:, k].sum(1) > .45; TV, TW = TV[m], TW[m]; ax = c[2]
    def rum(s, g, yy):   # Punkt aussen auf dem Rumpf: Winkel g (0 vorn, 90 Seite, 180 hinten), Hoehe yy
        a = np.radians(g); d = np.array([np.sin(a)*s, np.cos(a)]); q = TV[abs(TV[:, 1] - yy) < .30] - [0, 0, ax]; w = np.abs((np.arctan2(q[:, 0], q[:, 2]) - np.arctan2(d[0], d[1]) + PI) % (2*PI) - PI) < .16; rr = np.percentile(np.hypot(q[w, 0], q[w, 2]), 92) if w.sum() > 2 else 1.2; return np.array([d[0]*rr, yy, ax + d[1]*rr])
    def schulter(s, x, z): q = TV[(abs(TV[:, 0] - x*s) < .22) & (abs(TV[:, 2] - z) < .22)]; return np.array([x*s, q[:, 1].max() if len(q) else y + 2., z])
    ys = f.g('LeftArm')[1]
    for s in (1, -1):
        P = [np.array([.80*s, y + 1.75, zh - .10]), schulter(s, .84, ax - .45), schulter(s, .84, ax), schulter(s, .84, ax + .35), rum(s, 32, ys - .15), rum(s, 34, ys - .75), rum(s, 40, ys - 1.35), rum(s, 62, ys - 1.90), rum(s, 95, ys - 2.15), rum(s, 135, ys - 2.35), np.array([1.10*s, y - 1.55, zh - .20])]
        K = kurve(np.array(P[3:]), 44); N = np.gradient(K, axis=0); mi = np.array([0, 0, ax]); aus = np.stack([K[:, 0], np.where(K[:, 1] > ys + .1, (K[:, 1] - ys)*3, 0), K[:, 2] - ax], 1); aus /= np.maximum(np.linalg.norm(aus, axis=1, keepdims=True), 1e-6); K = K + aus*.05; tg = N/np.linalg.norm(N, axis=1, keepdims=True); V = []; T = []
        for i, q in enumerate(K):
            sd = np.cross(tg[i], aus[i]); sd /= np.linalg.norm(sd); n = np.cross(sd, tg[i])
            for a, b in ((-1, -.06), (-1, .07), (1, .07), (1, -.06)): V.append(q + sd*a*.17 + n*b)
        for i in range(len(K) - 1):
            for q in range(4): a, b = i*4+q, i*4+(q+1) % 4; T += [(a, a+4, b), (b, a+4, b+4)]
        V = np.array(V); T = np.array(T); nn = normalen(V, T); mm = V.reshape(-1, 4, 3).mean(1).repeat(4, 0); T = T[:, ::-1] if ((V - mm)*nn).sum() < 0 else T
        W_ = np.array([TW[np.argsort(((TV - q)**2).sum(1))[:12]].mean(0) for q in K]).repeat(4, 0); f.dazu('riemen', Teil(V, T, np.tile(hexc(dunkel), (len(V), 1)), W_/W_.sum(1, keepdims=True), kante=.9))
def fuchs(f, y0, br):
    """Fuchsgesicht vorn auf dem Pulli, der Brust angelegt."""
    P = np.vstack([t.V for t in f.teile['kleidung']]); P = P[(P[:, 2] > 0) & (abs(P[:, 0]) < br*1.2)]; n = 34
    def zz(x, y): d = np.hypot(P[:, 0] - x, P[:, 1] - y); k = np.argsort(d)[:10]; return P[k, 2].max() + .035
    def farbe(u, v):   # u, v in -1..1
        a = abs(u); kopf = v < .42 - .10*a and v > -.95 + 1.15*a**1.15; ohr = v >= .30 - .1*a and a > .30 and v < .42 + 2.0*(a - .30) and v < .42 + 2.6*(.92 - a)
        if np.hypot(a - .36, (v - .08)*1.1) < .10: return '#1c1412'
        if np.hypot(u*.9, v + .80) < .13: return '#1c1412'
        if ohr and a > .46 and a < .76 and v < .78 - abs(a - .62)*1.8 and v > .42: return '#3a221a'
        if kopf and v < .02 - .3*a + .55*max(0, a - .28) and a > .10 + .35*max(0, v + .2): return '#fbf3e4'
        return '#e07a2c' if kopf or ohr else None
    V = []; T = []; C = []
    for i in range(n):
        for j in range(n):
            u, v = (i + .5)/n*2 - 1, (j + .5)/n*2 - 1; c = farbe(u, v)
            if not c: continue
            o = len(V); h = 1/n
            for du, dv in ((-h, -h), (h, -h), (h, h), (-h, h)): x, y = (u + du)*br, y0 + (v + dv)*br; V.append((x, y, zz(x, y))); C.append(hexc(c))
            T += [(o, o+1, o+2), (o, o+2, o+3)]
    V = np.array(V); f.dazu('fuchs', Teil(V, np.array(T), np.array(C), np.tile(f.nur('Spine2')*.55 + f.nur('Spine1')*.45, (len(V), 1)), kante=.4))
def fuesse_um(f):
    """Fuesse zeigen nach hinten."""
    H_ = f.teile['kleidung'][0]   # Hosensaum haengt am Schienbein, nicht am Fuss: sonst reisst er, wenn sich der Fuss dreht
    for s in ('Left', 'Right'):
        for x in ('Foot', 'ToeBase'): k = f.kn.index('mixamorig:' + s + x); H_.W[:, f.kn.index('mixamorig:' + s + 'Leg')] += H_.W[:, k]; H_.W[:, k] = 0
        # Hosenbein schmaler, Knie zeichnet sich ab, Falten in der Kniekehle und ueber dem Schuh
        sg = 1 if s == 'Left' else -1; kn_, fu_ = f.g(s + 'Leg'), f.g(s + 'Foot'); m = (H_.V[:, 0]*sg > .05) & (H_.V[:, 1] < kn_[1] + 2.0); V = H_.V[m]; u = (V[:, 1] - fu_[1])/(kn_[1] - fu_[1]); ax = fu_[[0, 2]] + np.clip(u, 0, 1.5)[:, None]*(kn_ - fu_)[[0, 2]]
        d = V[:, [0, 2]] - ax; r_ = np.linalg.norm(d, axis=1) + 1e-6; w = np.arctan2(d[:, 0], d[:, 1]); g = lambda a, b: np.exp(-((u - a)/b)**2); hinten = .5 - .5*np.cos(w)
        k = 1 - .20*g(.55, .30) + .13*g(.0, .10) - .06*g(1.25, .2) + .07*g(1.0, .08)*(1 - hinten); fa = .075*g(1.0, .16)*hinten*np.sin(u*62 + w*1.4) + .055*g(.07, .13)*np.sin(u*75 + 1.8*np.sin(w + 1)) + .03*g(.5, .3)*np.sin(u*13 + w*2.2)
        H_.V[np.ix_(m, [0, 2])] = ax + d*(k + fa/r_)[:, None]
        m = (f.V[:, 0]*sg > .05) & (f.V[:, 1] < kn_[1] + 2.0) & (f.V[:, 1] > fu_[1] + .5) & (f.W[:, [f.kn.index('mixamorig:' + s + x) for x in ('Leg', 'UpLeg')]].sum(1) > .5); V = f.V[m]; u = (V[:, 1] - fu_[1])/(kn_[1] - fu_[1]); ax = fu_[[0, 2]] + np.clip(u, 0, 1.5)[:, None]*(kn_ - fu_)[[0, 2]]; f.V[np.ix_(m, [0, 2])] = ax + (V[:, [0, 2]] - ax)*.55   # Bein bleibt unter dem Stoff
    for s in ('Left', 'Right'):
        p = f.g(s + 'Foot').copy(); k = [f.kn.index('mixamorig:' + s + x) for x in ('Foot', 'ToeBase')]; r = lambda V, m: np.where(m[:, None], (V - p)*[-1, 1, -1] + p + [0, 0, -.25], V)
        for t in f.teile['kleidung']:
            m = t.W[:, k].sum(1) > .5; m &= t.V[:, 1] < p[1] + .9
            if m.mean() > .15: t.V = r(t.V, m); t.N = None if getattr(t, 'N', None) is None else np.where(m[:, None], t.N*[-1, 1, -1], t.N)
        m = f.W[:, k].sum(1) > .5; f.V[:] = r(f.V, m); f.Nk = np.where(m[:, None], f.Nk*[-1, 1, -1], f.Nk)
        # Ferse deutlich: dunkler Absatz, helle Naht und Lasche hinten am Schuh
        m = np.concatenate([t.V[(t.W[:, k].sum(1) > .5) & (t.V[:, 1] < p[1] + .3) & (abs(t.V[:, 0] - p[0]) < .5)] for t in f.teile['kleidung']]); u_ = m[m[:, 1] < m[:, 1].min() + .32]; zf = u_[:, 2].max(); x = np.median(m[m[:, 2] > zf - .3][:, 0]); kn = s + 'Foot'; y0 = m[:, 1].min()
        for (a, b, c), g, fa in (((0, .13, zf - .24), (.62, .30, .52), '#140c0a'), ((0, .55, zf - .01), (.09, .56, .05), '#a8743c'), ((0, .84, zf + .0), (.20, .16, .06), '#a8743c')):
            Q = np.array([[i, j, l] for i in (-.5, .5) for j in (-.5, .5) for l in (-.5, .5)])*g + [x, y0 + b, c]; T = np.array([(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1), (2, 3, 7), (2, 7, 6), (0, 2, 6), (0, 6, 4), (1, 5, 7), (1, 7, 3)]); f.an(kn, (Q[T].reshape(-1, 3), np.arange(36).reshape(-1, 3), np.tile(hexc(fa), (36, 1))), name='absatz', kante=.8)

def fremde_haut(f):
    """Das wahre Gesicht: runde Augaepfel ohne Lider, Mund bis unter die Ohren mit zwei Zahnreihen, die Haut sitzt fremd auf und ist grob angenaeht."""
    h = MO.Haft(f); S = f.st; rng = np.random.default_rng(7); HF = '#d6bd9a'
    # Augen: groesser als die Hoehle, nasser roter Rand
    f.augen(r=1.62, adern=True); [setattr(t, 'V', t.V + [0, 0, .075]) for t in f.teile['augen']]
    for grp in ('helper-l-eye', 'helper-r-eye'):
        P = f.V[gruppe(grp)]; c = P.mean(0); rad = np.ptp(P[:, 0])/2*1.62; c = c + [0, 0, .075]; K = [c + np.array([np.cos(t)*rad*.99*(1 + .03*np.sin(5*t)), np.sin(t)*rad*.97, rad*(.22 + .05*np.sin(3*t))]) for t in np.linspace(0, 2*PI, 34)]; f.an('Head', MO._rohr(K, rad*.15, hexc('#7e2a2e'), 7), name='rand', kante=.5)
        K = [c + (q - c)*[1.13, 1.13, .55] for q in K]; f.an('Head', MO._rohr(K, rad*.13, hexc('#4a1820'), 7), name='rand', kante=.3)
    # Maul: ein Riss von Ohr zu Ohr, oben und unten Zahnfleisch, zwei Reihen kleiner Zaehne
    M_ = [(-.55, 6.86), (-.45, 6.80), (-.27, 6.70), (0, 6.67), (.27, 6.68), (.44, 6.74), (.54, 6.89)]; K = kurve(np.array(M_), 60); t = np.linspace(0, 1, 60); g = np.gradient(K, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); q = np.stack([-g[:, 1], g[:, 0]], 1); b = (.140*np.sin(PI*np.clip(t, 0, 1))**.8*(1 + .10*np.sin(t*17) + .06*np.sin(t*41)))[:, None]; o, u = K + q*b, K - q*b
    for w in (.75, .38, 0., -.38, -.75): L = K + q*b*w; S.strich([tuple(x) for x in L[::4]] + [tuple(L[-1])], .115, '#150406', 60, 'mitte', heben=.010)
    for R_, sg in ((o, 1), (u, -1)):
        S.strich([tuple(x) for x in R_[::4]] + [tuple(R_[-1])], .058, '#5c2528', 60, 'mitte', heben=.022); S.strich([tuple(x) for x in (R_ + q*sg*.03)[::4]] + [tuple(R_[-1])], .026, '#2c0d12', 60, 'mitte', heben=.034)
    for reihe, (tf, n, l, d) in enumerate((('#b5a878', 40, .085, .017), ('#e2d8b4', 36, .125, .021))):
        for i in range(n):
            x = (i + .5 + .3*rng.uniform(-1, 1))/n; e = np.sin(PI*x)**.4
            if e < .62: continue
            for R_, sg in ((o, -1), (u, 1)): p = np.array([np.interp(x, t, R_[:, 0]), np.interp(x, t, R_[:, 1])]) + np.array([0, sg*(.045 if reihe == 0 else .008)]); MO.zahn(h, *p, (rng.uniform(-.20, .20), sg, .10 if reihe == 0 else .32), l*e*rng.uniform(.65, 1.15), d*rng.uniform(.8, 1.15), tf, .0, rng.uniform(-.25, .25))
    for x in (.24, .36, .47, .60, .73, .80): a = [np.interp(x, t, o[:, k]) for k in (0, 1)]; c = [np.interp(x + rng.uniform(-.03, .03), t, u[:, k]) for k in (0, 1)]; MO.faden(h, a, c, .010, '#dfe0cc', .02)
    for x in (.40, .66): MO.faden(h, [np.interp(x, t, u[:, k]) for k in (0, 1)], None, .012, '#dfe0cc', haengt=.26)
    # Naht rund um das Gesicht: Haaransatz, Schlaefe, Kiefer. Die Haut steht als Wulst ueber
    N1 = [(-.57, 7.10), (-.62, 7.42), (-.58, 7.72), (-.44, 7.93), (-.2, 8.03), (0, 8.05), (.2, 8.03), (.44, 7.93), (.58, 7.72), (.62, 7.42), (.57, 7.10)]; N2 = [(-.57, 6.78), (-.50, 6.50), (-.36, 6.30), (-.18, 6.20), (0, 6.18), (.18, 6.20), (.36, 6.30), (.50, 6.50), (.57, 6.78)]
    for P, n in ((N1, 25), (N2, 19)):
        S.strich(P, .060, '#3a121a', 60, 'mitte', heben=.010); S.strich([(x*.965, 7.1 + (y - 7.1)*.972) for x, y in P], .026, '#b89c78', 60, 'mitte', heben=.030); Q = kurve(np.array(P), n); g = np.gradient(Q, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True)
        for i, (x, y) in enumerate(Q[1:-1]): m = np.array([-g[i+1, 1], g[i+1, 0]])*rng.uniform(.055, .085); sch = g[i+1]*rng.uniform(-.03, .03); S.strich([(x - m[0] - sch[0], y - m[1] - sch[1]), (x, y), (x + m[0] + sch[0], y + m[1] + sch[1])], .024, '#120608', 9, 'mitte', heben=.042)
    # an der linken Schlaefe hat sie sich geloest: darunter dunkel und nass, der Lappen haengt
    for k, (x, y, w) in enumerate(((.455, 7.76, .13), (.475, 7.68, .19), (.49, 7.59, .19), (.50, 7.50, .13))): S.strich([(x - w*.55, y), (x, y + .012), (x + w*.42, y)], .11, '#14080c' if k % 2 else '#1d0c12', 14, 'voll', heben=.046)
    for x, y in ((.44, 7.70), (.52, 7.60), (.45, 7.55)): S.strich([(x - .02, y), (x + .02, y + .015)], .018, '#6d6a78', 8, 'mitte', heben=.054)
    MO.lappen(h, (.47, 7.50), .34, .24, HF); MO.lappen(h, (.40, 7.72), .16, .12, HF)
    # Falten zu fester Haut: Zug zu den Naehten, keine Lachfalten
    for s in (1, -1):
        for a in ([(.20*s, 7.72), (.30*s, 7.80), (.42*s, 7.88)], [(.08*s, 7.74), (.10*s, 7.86), (.12*s, 7.99)], [(.42*s, 7.00), (.49*s, 7.06), (.55*s, 7.14)]): S.strich(a, .014, '#a5826a', 14, 'mitte', heben=.006)
def nass(f):
    """Traenen als nasse Haut statt gemalter Striche: Spur, Glanz und gerötete Lidraender sind eigene Netze (der Film macht sie durchsichtig), der laufende Tropfen kommt im Film dazu."""
    S = f.st; weg = np.zeros(S.n, bool)
    for o, I2, _, w in S.G:
        if list(w) == ['traene']: weg[o:o + len(I2)] = True
    S.T = [t for t in S.T if not weg[list(t)].any()]
    N = {k: Striche() for k in ('nassspur', 'nassglanz', 'nassrot')}; w = {'traene': 1.6}
    for sg in (1, -1):
        for x0, l, d in ((.285, .74, .058),):
            P = lambda u, dx=0: (sg*(x0 + dx + .030*np.sin(u*3.1) + .02*u), 7.205 - l*u)
            N['nassspur'].strich([P(u) for u in np.linspace(0, 1, 7)], d, '#8a4634', 40, 'voll', False, .010, w)
            for a, b in ((.04, .22), (.34, .46), (.62, .93)) if l > .5 else ((.1, .6),): N['nassglanz'].strich([P(u, -.012) for u in np.linspace(a, b, 4)], .013, '#ffffff', 12, 'mitte', False, .016, w)
        lid = [(sg*.19, 7.215), (sg*.31, 7.188), (sg*.46, 7.225)]
        N['nassrot'].strich([(x, y - .012) for x, y in lid], .085, '#c23a34', 20, 'mitte', False, .008, w); N['nassglanz'].strich([(x, y + .004) for x, y in lid], .014, '#ffffff', 18, 'mitte', False, .018, w)
    for k, q in N.items(): f.dazu(k, q.teil(f.V, f.Nk, f.W, f.M, f.kopf))
def knopf(f):
    """Ein Knopf am Guertel, mit denselben Gewichten wie der Mantel darunter: bleibt in jeder Haltung gleich weit vorn."""
    P = np.vstack([t.V for t in f.teile['kleidung'][-2:]]); G = np.vstack([t.W for t in f.teile['kleidung'][-2:]]); q = f.g('Hips')[1] + .35; m = (abs(P[:, 0] + .16) < .30) & (abs(P[:, 1] - q) < .40) & (P[:, 2] > 0); z = P[m][:, 2].max()
    V, T, C = dreh([(0, 0), (.11, 0), (.11, .05), (0, .07)], 14, p=(-.16, q, z + .025), farbe='#3a3f46', rot=rotx(90)); g = G[m].mean(0); f.dazu('knopf', Teil(V, T, C, np.tile(g/g.sum(), (len(V), 1)), kante=.5))
    for t in f.teile['leiste']:   # der Reissverschluss biegt sich mit dem Stoff und taucht beim Rennen nicht mehr ein
        for i in range(0, len(t.V), 2):
            y = t.V[i, 1]; k = np.argsort((P[:, 0] - .05)**2 + (P[:, 1] - y)**2 + np.where(P[:, 2] > 0, 0, 99))[:6]; w = G[k].mean(0); t.W[i:i + 2] = w/w.sum(); t.V[i:i + 2, 2] = max(t.V[i, 2], P[k][:, 2].max() + .045)
def gekaemmt(f, HF):
    """Mittelscheitel und Straehnen, die von dort zu den beiden Zoepfen laufen. Liegt als oberste Lage auf der Haube und schliesst den Wirbel."""
    K = f.kf; S = K.skal; rng = np.random.default_rng(8); c0 = hexc(HF)
    ri = lambda g: np.array([0, np.sin(np.radians(g)), np.cos(np.radians(g))]); az = lambda d: (np.arctan2(d[0], d[2]), np.arcsin(np.clip(d[1], -1, 1)))
    for s in (1, -1):
        z = np.array([np.sin(np.radians(108*s))*np.cos(np.radians(-10)), np.sin(np.radians(-10)), np.cos(np.radians(108*s))*np.cos(np.radians(-10))])
        for i, g in enumerate(np.linspace(44, 196, 21)):
            d0 = ri(g + rng.uniform(-1.5, 1.5)) + np.array([.035*s, 0, 0]); d0 /= np.linalg.norm(d0); w = np.arccos(np.clip(d0 @ z, -1, 1)); n = 16; M = 5; V = []; T = []; Q = []; R = []
            for k in range(n):
                u = k/(n - 1); d = (np.sin((1 - u)*w)*d0 + np.sin(u*w)*z)/np.sin(w); d = d + np.array([0, .10*np.sin(PI*u)*(1 if g < 120 else .4), 0]); d /= np.linalg.norm(d); Q.append(K.p(*az(d), .135 + .055*np.sin(PI*min(1, u*1.1 + .05)))); R.append(d)
            Q = np.array(Q); tg = np.gradient(Q, axis=0)
            for k in range(n):
                u = k/(n - 1); sd = np.cross(tg[k], R[k]); sd /= np.linalg.norm(sd); br = S*(.155*np.sin(PI*(u*.80 + .16))**.8 + .02)
                for x, h in ((-1, -.05), (-.55, .035), (0, .055), (.55, .035), (1, -.05)): V.append(Q[k] + sd*x*br/1.35 + R[k]*h*S)
            for k in range(n - 1):
                for j in range(M - 1): a, b = k*M + j, (k + 1)*M + j; T += [(a, b, a + 1), (a + 1, b, b + 1)]
            V = np.array(V); T = np.array(T); nn = normalen(V, T); T = T[:, ::-1] if (nn*(V - K.c)).sum() < 0 else T
            f.dazu('haare', Teil(V, T, np.tile(c0*rng.uniform(.84, 1.20), (len(V), 1)), np.tile(f.nur('Head'), (len(V), 1)), kante=.55))
# ------------------------------------------------------------------ Figuren
def _du(nm, ruck, narbe, um=False, wahr=False):
    f = Figur(dict(id='nachahmer.' + nm, name=nm, kopf=1.08, makro=dict(gender=1, age=.47, muscle=.40, weight=.24, height=.58)))
    f.striche_gesicht()
    if nm == 'du': nass(f)
    if wahr: fremde_haut(f)
    else: f.augen().mund(zahn='#f3ecdc')
    locken(f, '#2a1a12', 3)
    f.kleid('toigo_wool_pants', ['#2f3a4e']).kleid('toigo_ankle_boots_male', ['#4a3222'])
    hy = f.g('Hips')[1]
    for t in f.teile['kleidung']: m = t.V[:, 1] > hy - 1.5; t.V[m] = t.V[m]*[.90, 1, .84]   # Hose unter dem Mantel schmaler, sonst sticht sie hinten durch
    mantel(f, '#efb41c', .24, 7.7, .08); t = f.teile['kleidung'][-1]; u = np.clip((hy - .1 - t.V[:, 1])/1.2, 0, 1); t.V[:, 2] -= .34*u*np.clip(-(t.V[:, 2] + .1)/.6, 0, 1)   # hinten faellt der Schoss freier, sonst sticht die Hose beim Gehen durch
    kapuze(f, '#efb41c', '#c98f10', unten=True); stehkragen(f, '#efb41c'); zeichen_hand(f, narbe)
    knopf(f)
    if ruck: rucksack(f)
    if nm == 'du':   # Oberteil steckt unter dem Guertel ganz im Schoss, Kopfhaut unter den Locken ist dunkel: keine Kratzer, keine hellen Punkte
        t = f.teile['kleidung'][-2]; k = np.clip((hy + .22 - t.V[:, 1])/.35, 0, 1)[:, None]; t.V = t.V*(1 - .16*k*[1, 0, 1])
        d = f.V - f.kf.c; r = np.linalg.norm(d, axis=1); e = np.degrees(np.arcsin(np.clip(d[:, 1]/np.maximum(r, 1e-6), -1, 1))); a = abs(np.degrees(np.arctan2(d[:, 0], d[:, 2]))); lo = np.interp(a, [0, 35, 58, 78, 100, 125, 180], [34, 31, 14, 2, -10, -28, -36]); m = (e > lo + 5) & (f.W0[:, f.names.index('mixamorig:Head')] > .5) & ~((a > 70) & (a < 112) & (e < 12)); f.hautfarbe[m] = hexc('#22140d')
    if um: fuesse_um(f)
    f.fertig(AUS + nm + '.glb')
def du(): _du('du', True, 'Left')
def nach(): _du('nach', False, 'Right', um=True)
def wahr(): _du('wahr', False, 'Right', um=True, wahr=True)
def junge():
    f = Figur(dict(id='nachahmer.junge', name='Junge', kopf=1.10, makro=dict(gender=.75, age=.235, muscle=.4, weight=.42, height=.5)))
    f.striche_gesicht().augen().mund(zahn='#f6f0e2', gross=.9); locken(f, '#38231a', 5, .95)
    f.kleid('toigo_wool_pants', ['#3f6a8c']).kleid('shoes05', ['#c8412f', '#f0ede4']).kleid('elvs_crude_t-shirt_male', ['#f2c230'], lift=.06); zeichen_hand(f, 'Left', 'pflaster'); f.fertig(AUS + 'junge.glb')
def mutter():
    f = Figur(dict(id='nachahmer.mutter', name='Mutter', kopf=1.07, makro=dict(gender=0, age=.64, muscle=.42, weight=.74, height=.50)))
    f.striche_gesicht().augen().mund(zahn='#efe7d6'); f.haar(dict(pony=30, seite=-10, hinten=-34, farbe='#8f8d8b', wild=1.0, dicke=.17, breite=13, bausch=.8, scheitel=-24, reihen=4, stirn=38), 12); brille(f, '#7a2430')
    f.kleid('toigo_wool_pants', ['#54483f']).kleid('toigo_flats', ['#3a2622']).kleid('toigo_fisherman_sweater', ['#1f5238'], lift=.12, falten=.05); kragenring(f, '#e8dcc6', .30, .10, .66, .84); f.fertig(AUS + 'mutter.glb')
def opa():
    f = Figur(dict(id='nachahmer.opa', name='Opa', kopf=1.07, makro=dict(gender=1, age=.93, muscle=.26, weight=.22, height=.56)))
    f.striche_gesicht().augen().mund(zahn='#e2d8ba'); f.haar(dict(stirn=70, pony=66, seite=2, hinten=-30, dicke=.05, farbe='#e6e2da', reihen=1, breite=10, luecke=30), 4); halbglatze(f, '#e6e2da'); schnauzer(f, '#d8d4cc')
    f.kleid('toigo_wool_pants', ['#4b4a50']).kleid('shoes03', ['#2c1d17']).kleid('toigo_fisherman_sweater', ['#d8ccb0'], lift=.02, falten=.03)
    o = f.g('Neck')[1]; h = f.g('Hips')[1]; f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', ab=.55) & (abs(abs(V[:, 0]) - .72) < .30) & (V[:, 1] > h + .1) & (V[:, 1] < o + .4), .30, '#8c2a22', glatt=2, weg=False)
    e = [f.V[gruppe('helper-l-eye')].mean(0)][0]; q = f.V[f.W0[:, f.names.index('mixamorig:Head')] > .9]; q = q[(q[:, 1] < e[1] + .25) & (q[:, 1] > e[1] - .5)]; x = q[:, 0].max(); z = q[q[:, 0] > x - .12][:, 2].mean()
    for s in (1, -1): f.an('Head', knubbel(((x - .08)*s, e[1] + .20, z - .14), .13, .42, .17, .7, '#cdb9a4', rot=rotx(-20)), name='hoer', kante=.8)
    f.fertig(AUS + 'opa.glb')
def schwester():
    f = Figur(dict(id='nachahmer.schwester', name='Schwester', kopf=1.10, makro=dict(gender=.15, age=.225, muscle=.4, weight=.45, height=.46)))
    f.striche_gesicht().augen().mund(zahn='#f8f4ea', gross=.9); HF = '#9a5a2a'; f.haar(dict(pony=16, seite=-6, hinten=-34, farbe=HF, wild=.5, dicke=.12, breite=14, scheitel=0, reihen=3, stirn=36), 6); gekaemmt(f, HF); K = f.kf; S = K.skal
    for s in (1, -1):   # zwei geflochtene Zoepfe
        p = K.p(np.radians(112*s), np.radians(-14), .12); n = 8
        for i in range(n): u = i/(n - 1); f.an('Head', knubbel(p + np.array([s*(.14 + .22*np.sin(u*1.9)) + .055*(-1)**i, -.24*i, .02*i])*S, (.34 - .10*u)*S, .34*S, (.32 - .10*u)*S, .85, HF, nu=12, nv=8), name='zopf', kante=.7)
        e = p + np.array([s*(.14 + .22*np.sin(1.9)), -.24*n + .02, .02*n])*S; f.an('Head', knubbel(e, .26*S, .13*S, .26*S, .8, '#d8443a', nu=12, nv=8), name='gummi', kante=.7); f.an('Head', knubbel(e + np.array([0, -.20, 0])*S, .20*S, .36*S, .20*S, .9, HF, nu=12, nv=8), name='zopf', kante=.7)
    f.kleid('toigo_wool_pants', ['#5a3f6b']).kleid('shoes05', ['#b8453c', '#ece6da']).kleid('toigo_fisherman_sweater', ['#3f7f8a'], lift=.09, falten=.03); kragenring(f, '#f0e4cc', .22, .06, .56, .70); fuchs(f, f.g('Spine2')[1] - .02, .62); f.fertig(AUS + 'schwester.glb')
ALLE = dict(du=du, nach=nach, wahr=wahr, junge=junge, mutter=mutter, opa=opa, schwester=schwester)
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x](); print(x, os.path.getsize(AUS + x + '.glb')//1024, 'KB', flush=True)
