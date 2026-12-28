"""Figuren fuer "Um 3 Uhr ruft mein Mann an. Er liegt neben mir." (Kennwort nachtbus): nina, jan (Foto), heimkehrer (das Wesen, Art neu: hinten perfekt Jan, vorn alles falsch), polizist.
Aufruf: MH_DATA=<ordner> python3 bau/nachtbus.py [figur ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
import monster as MO
from alle import kragenring, brille, schnauzer, knoepfe, region, sommersprossen, hut, schirm
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/nachtbus-')
K_ = koepfe.k; PI = np.pi; KN = 'nachtbus.'

# ------------------------------------------------------------------ Koepfe
koepfe.KOEPFE[KN + 'nina'] = K_(dict(kopf=[('breit', .22), ('oval', .55)], kiefer=[('weich', .35), ('kurz', .25)], augen=[('gross', .95), ('mandel', .30)], nase=[('stups', .30), ('schmal', .35)], mund=[('voll', .55), ('breit', .25)], ohr=('klein', .5), wange=[('hoch', .85)], koerper=('schmal', .35)),
    dict(jung=1, lidform='rund', form='normal', brauen=.052, braue='#1d1614', nase='punkte', wimpern=5, ecken=0, kinn=0, unter=0), dict(haut='#eabf9f', lippe='#c4666a', wange='#e29a86', ringstark=.13, ring='#a06f78'), augen=dict(rp=.155, ri=.45, iris='#3f7f74', weiss='#f7f2ea'))
koepfe.KOEPFE[KN + 'jan'] = K_(dict(kopf=[('lang', .55), ('oval', .3)], kiefer=[('kantig', .45), ('grube', .3)], augen=[('mittel', .9)], nase=[('lang', .75), ('schmal', .3)], mund=[('breit', .55)], ohr=('abstehend', .35), wange=[('hoch', .4)]),
    dict(form='bogen', brauen=.060, braue='#a9824a', nase='gerade', lidform='normal', falten=1, ecken='hoch', kinn=0), dict(haut='#e9bd9c', lippe='#bd766a', wange='#dc9880'), augen=dict(rp=.15, ri=.42, iris='#557fa6'))
koepfe.KOEPFE[KN + 'heimkehrer'] = K_(dict(kopf=[('lang', .55), ('oval', .3)], kiefer=[('kantig', .45), ('lang', .8)], augen=[('riesig', 1.0), ('vorstehend', .4)], nase=[('flach', 1.2), ('winzig', .9)], mund=[('breit', 1.3), ('duenn', 1.)], ohr=('abstehend', .35), wange=[('hohl', 1.3)], extra={'eyes/l-eye-trans-up': 3.4, 'eyes/r-eye-trans-down': 3.4, 'eyes/r-eye-scale-incr': 1.8, 'asym/asym-mouth-1-l': 1.4, 'asym/asym-jaw-1-l': 1.6}),
    dict(brauen=0, braue='#8a7a5a', nase='punkte', lidform='zart', ecken=0, kinn=0, lid=0, unter=0, wimpern=0), dict(haut='#a9b3a6', lippe='#6f6a70', ringstark=1.0, ring='#4a4a5c', mund='#0a0608'), augen=dict(rp=.05, ri=.24, iris='#c8cfc0', weiss='#dcdcc8', rand='#4c4f48', adern=True))
koepfe.KOEPFE[KN + 'polizist'] = K_(dict(kopf=[('breit', .5), ('eckig', .35)], kiefer=[('breit', .5), ('doppel', .3)], augen=[('mittel', .7), ('haengend', .5), ('saecke', .9)], nase=[('knolle', .55), ('gross', .25)], mund=[('breit', .25)], ohr=('gross', .5), wange=('haengend', .5), koerper=[('fass', .5), ('bauch', .3)]),
    dict(form='bogen', brauen=.075, braue='#8a857c', lidform='haengend', falten=1, ringe=2, stirn=2, nase='knolle', ecken=0, kinn=0), dict(haut='#dba98a', lippe='#a86c60', wange='#cf8470', ringstark=.40, ring='#8d5f66'), augen=dict(rp=.14, ri=.39, iris='#5d7288'))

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
        for k in range(4): a, b = i*4+k, i*4+(k+1) % 4; T += [(a, a+4, b), (b, a+4, b+4)]
    V, T = np.array(V), np.array(T); nn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m = V.reshape(-1, 4, 3).mean(1)[T.min(1)//4]
    if ((V[T].mean(1) - m)*nn).sum() < 0: T = T[:, ::-1]
    return V, T, np.tile(hexc(farbe), (len(V), 1))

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

def nass(f):
    """Traenen als nasse Haut statt gemalter Striche: Spur, Glanz und gerötete Lidraender sind eigene Netze (der Film macht sie durchsichtig), der laufende Tropfen kommt im Film dazu."""
    S = f.st; weg = np.zeros(S.n, bool)
    for o, I2, _, w in S.G:
        if list(w) == ['traene']: weg[o:o + len(I2)] = True
    S.T = [t for t in S.T if not weg[list(t)].any()]
    N = {k: Striche() for k in ('nassspur', 'nassglanz', 'nassrot')}; w = {'traene': 1.6}
    for sg in (1, -1):
        for x0, l, d in ((.285, .74, .036),):
            P = lambda u, dx=0: (sg*(x0 + dx + .030*np.sin(u*3.1) + .02*u), 7.205 - l*u)
            N['nassspur'].strich([P(u) for u in np.linspace(0, 1, 7)], d, '#fbe6e6', 40, 'voll', False, .010, w)
            for a, b in ((.03, .97),): N['nassglanz'].strich([P(u, -.004) for u in np.linspace(a, b, 7)], .010, '#ffffff', 12, 'mitte', False, .016, w)
        lid = [(sg*.19, 7.215), (sg*.31, 7.188), (sg*.46, 7.225)]
        N['nassrot'].strich([(x, y - .012) for x, y in lid], .085, '#c23a34', 20, 'mitte', False, .008, w); N['nassglanz'].strich([(x, y + .004) for x, y in lid], .014, '#ffffff', 18, 'mitte', False, .018, w)
    for k, q in N.items(): f.dazu(k, q.teil(f.V, f.Nk, f.W, f.M, f.kopf))

def schnitt(t, y, seite=2.2):
    """Trennt ein Teil sauber entlang der Hoehe y (nur am Rumpf), damit ein Streifen gerade Kanten hat statt Zacken."""
    V, C, W = t.V.tolist(), t.C.tolist(), t.W.tolist(); N = None if getattr(t, 'N', None) is None else t.N.tolist(); T = []; neu_ = {}
    def punkt(a, b):
        k = (min(a, b), max(a, b))
        if k not in neu_:
            u = (y - V[a][1])/(V[b][1] - V[a][1]); m = lambda A: [p + (q - p)*u for p, q in zip(A[a], A[b])]
            V.append(m(V)); C.append(m(C)); W.append(m(W)); neu_[k] = len(V) - 1
            if N is not None: N.append(m(N))
        return neu_[k]
    for d in t.T.tolist():
        o = [V[i][1] > y for i in d]
        if sum(o) in (0, 3) or max(abs(V[i][0]) for i in d) > seite: T.append(d); continue
        k = [i for i in range(3) if o[i] == (sum(o) == 1)][0]; a, b, c = d[k], d[(k + 1) % 3], d[(k + 2) % 3]; p, q = punkt(a, b), punkt(a, c); T += [[a, p, q], [p, b, c], [p, c, q]]
    t.V, t.C, t.W, t.T = np.array(V), np.array(C), np.array(W), np.array(T); t.N = None if N is None else np.array(N)

def jacke(f, saum=0):
    """Busfahrerjacke: dunkles Blau, silbernes Band quer ueber Brust, Ruecken und Aermel, Kragen, runder gelber Aufnaeher. Jan traegt sie auf dem Foto, das Wesen im Bett: dieselbe Jacke."""
    na = f.g('Neck')[1]; f.kleid('toigo_fisherman_sweater', ['#25407c'], lift=.13, falten=.035); t = f.teile['kleidung'][-1]; y0, y1 = na - 2.72, na - 2.32
    for y in (y0, y1): schnitt(t, y)
    if saum:   # Saum glatt abschneiden: der umgeschlagene Rand stach als schwarze Schlitze durch
        A = [f.kn.index('mixamorig:' + s_ + n_) for s_ in ('Left', 'Right') for n_ in ('Arm', 'ForeArm', 'Hand')]; ys = na - saum; schnitt(t, ys)
        arm = t.W[:, A].sum(1) > .35; m = t.V[t.T].mean(1); t.T = t.T[(m[:, 1] > ys) | arm[t.T].any(1)]
    m = t.V[t.T].mean(1); L = (m[:, 1] > y0) & (m[:, 1] < y1) & (abs(m[:, 0]) < 2.2) & (t.W[:, [f.kn.index('mixamorig:' + x + 'Arm') for x in ('Left', 'Right')] + [f.kn.index('mixamorig:' + x + 'ForeArm') for x in ('Left', 'Right')]].sum(1)[t.T].mean(1) < .35)
    u, inv = np.unique(t.T[L], return_inverse=True); st = f.dazu('streifen', Teil(t.V[u], inv.reshape(-1, 3), np.tile(hexc('#c9d2d8'), (len(u), 1)), t.W[u], N=None if t.N is None else t.N[u], kante=.6)); t.T = t.T[~L]
    kragenring(f, '#1b3060', .44, 10, .66, .84)
    P = np.vstack([t.V for t in f.teile['kleidung']]); W = np.vstack([t.W for t in f.teile['kleidung']])
    z = [np.array([.02, y, P[(abs(P[:, 0]) < .3) & (abs(P[:, 1] - y) < .28)][:, 2].max() + .035]) for y in np.linspace(na - .75, na - saum + .06 if saum else f.g('Hips')[1] + .25, 9)]; V, T, C = band(z, (0, 0, 1), .10, .02, '#d9dee4'); w = np.array([W[np.argsort(((P - q)**2).sum(1))[:8]].mean(0) for q in V]); f.dazu('zip', Teil(V, T, C, w/w.sum(1, keepdims=True), kante=.5))
    for S_ in ('Left',):
        sa, fo = f.g(S_ + 'Arm'), f.g(S_ + 'ForeArm'); c = sa*.66 + fo*.34; q = P[np.linalg.norm(P - c, axis=1) < 1.1]; h = q[np.abs((q - c) @ ((fo - sa)/np.linalg.norm(fo - sa))) < .15]; yo = h[:, 1].max()
        f.an(S_ + 'Arm', dreh([(0, .05), (.27, .05), (.29, 0)], 18, p=[c[0], yo + .01, c[2]], farbe='#f0c02e'), name='marke', kante=1.); f.an(S_ + 'Arm', quader(.30, .05, .16, [c[0], yo + .06, c[2]], '#1b3060'), name='marke', kante=.5)
def nassgesicht(f):
    """Das Gesicht wie ueber etwas Nasses gespannt: Zaehne auch dort, wo Lippen sein sollten, zugewachsene Nase, Wasserfalten, Schilf."""
    h = MO.Haft(f); S = f.st; rng = np.random.default_rng(12)
    # Maul: schiefer Riss, darin und rundherum auf der Haut Zaehne
    K = kurve(np.array([(-.46, 6.74), (-.30, 6.60), (-.10, 6.55), (.12, 6.58), (.30, 6.70), (.46, 6.93)]), 60); t = np.linspace(0, 1, 60); g = np.gradient(K, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); q = np.stack([-g[:, 1], g[:, 0]], 1); b = (.125*np.sin(PI*t)**.7*(1 + .12*np.sin(t*15)))[:, None]; o, u = K + q*b, K - q*b
    for w in (.75, .38, 0., -.38, -.75): L = K + q*b*w; S.strich([tuple(x) for x in L[::4]] + [tuple(L[-1])], .110, '#0c0406', 60, 'mitte', heben=.010)
    for R_, sg in ((o, 1), (u, -1)): S.strich([tuple(x) for x in R_[::4]] + [tuple(R_[-1])], .060, '#6d5a62', 60, 'mitte', heben=.020)
    for reihe, (n, l, d, ab, tf) in enumerate(((26, .150, .024, .0, '#cfc9a6'), (22, .110, .024, .085, '#b9b08a'), (15, .085, .022, .165, '#a59a78'))):   # drei Reihen: im Riss, auf den Lippen, auf der Haut
        for R_, sg in ((o, 1), (u, -1)):
            for i in range(n):
                x = (i + .5 + .35*rng.uniform(-1, 1))/n; e = np.sin(PI*x)**.45
                if e < .55 + .1*reihe: continue
                p = np.array([np.interp(x, t, R_[:, 0]), np.interp(x, t, R_[:, 1])]) + np.array([rng.uniform(-.01, .01), sg*(ab + rng.uniform(-.012, .012))]); MO.zahn(h, *p, (rng.uniform(-.3, .3), -sg, .25 + .25*reihe), l*e*rng.uniform(.7, 1.2), d*rng.uniform(.8, 1.2), tf, .0, rng.uniform(-.35, .35))
    for x in (.22, .40, .58, .76): a = [np.interp(x, t, o[:, k]) for k in (0, 1)]; c = [np.interp(x, t, u[:, k]) for k in (0, 1)]; MO.faden(h, a, c, .011, '#cfd8cc', .02)
    MO.faden(h, [np.interp(.45, t, u[:, k]) for k in (0, 1)], None, .013, '#cfd8cc', haengt=.40); MO.faden(h, [np.interp(.66, t, u[:, k]) for k in (0, 1)], None, .010, '#cfd8cc', haengt=.24)
    # vom Wasser schrumplig: enge Wellenlinien auf Stirn, Wangen, Kinn; blaue Adern
    for y in (7.62, 7.70, 7.78, 7.87, 7.96): S.strich([(x, y + .022*np.sin(x*21 + y*9)) for x in np.linspace(-.40, .40, 13)], .014, '#7f8a80', 34, 'mitte', heben=.006)
    for s in (1, -1):
        for k in range(5): x0 = .30 + .055*k; S.strich([(s*(x0 + .012*np.sin(y*24 + k)), y) for y in np.linspace(7.05 - .03*k, 6.80 + .03*k, 8)], .012, '#7f8a80', 20, 'mitte', heben=.006)
    for P in ([(.36, 7.95), (.42, 7.78), (.50, 7.62)], [(-.44, 7.90), (-.38, 7.72), (-.50, 7.55)], [(-.20, 6.40), (-.30, 6.30), (-.26, 6.16)], [(.22, 6.42), (.30, 6.28), (.24, 6.15)]): MO.ader(f, P, rng, .015, '#3d4a68', 4)
    for s in (1, -1): S.strich([(.045*s, 7.02), (.050*s, 6.985)], .020, '#241c22', 8, 'mitte', heben=.006)
def schilf(f, vorn=True):
    """Schilfblaetter und Flusssand im nassen Haar."""
    K = f.kf; S = K.skal; rng = np.random.default_rng(5)
    for a, e, l, fa in ((150, 38, 1.05, '#6f7f3a'), (-162, 22, 1.25, '#59692c'), (118, 30, .85, '#8a8a48'), (-95, 34, .9, '#66762f')) + (((28, 52, .8, '#66762f'),) if vorn else ()):
        p = K.p(np.radians(a), np.radians(e), .10); d = K.richt(np.radians(a), np.radians(e)); P = [p + d*.08*k*S - np.array([0, 1, 0])*l*S*(k/5)**1.25*1.0 + rng.normal(0, .02, 3) for k in range(6)]; f.an('Head', band(P, d, .13*S, .02, fa), name='schilf', kante=.7)
    for i in range(46): a, e = rng.uniform(-PI, PI), np.radians(rng.uniform(5, 75)); f.an('Head', knubbel(K.p(a, e, .085), .05, .04, .05, .8, '#b7a274', nu=6, nv=4), name='sand', kante=0)
HAAR_J = dict(pony=26, seite=-8, hinten=-30, farbe='#c79a55', dicke=.11, breite=12, reihen=3, stirn=42, scheitel=24, wild=.5)
# ------------------------------------------------------------------ Figuren
def nina():
    f = Figur(dict(id=KN + 'nina', name='Nina', kopf=1.09, makro=dict(gender=.04, age=.47, muscle=.42, weight=.44, height=.62))); f.striche_gesicht(); nass(f); sommersprossen(f); f.augen().mund(zahn='#f7f2e6', gross=.95)
    f.haar(dict(pony=17, seite=-37, hinten=-42, langvorn=.72, lang=.60, farbe='#241e2a', breite=22, wild=.30, dicke=.14, bausch=.55, scheitel=30, reihen=5, stirn=30), 9)
    f.kleid('toigo_wool_pants', ['#8b8f9c'], lift=.05, falten=.05).kleid('elvs_crude_t-shirt_male', ['#1f8f86'], lift=.17, falten=.05, mu={0: ['streifen', '#f3ead0', 1.5]})
    f.fertig(AUS + 'nina.glb')
def jan():
    f = Figur(dict(id=KN + 'jan', name='Jan', kopf=1.07, makro=dict(gender=1, age=.52, muscle=.46, weight=.42, height=.60))); f.striche_gesicht().augen().mund(zahn='#f2ecdc'); f.haar(HAAR_J, 7); brille(f, '#2b2f38')
    f.kleid('toigo_wool_pants', ['#2a2f3a']).kleid('shoes03', ['#17161a']); jacke(f); f.fertig(AUS + 'jan.glb')
def heimkehrer():
    f = Figur(dict(id=KN + 'heimkehrer', name='Der Heimkehrer', kopf=1.07, makro=dict(gender=1, age=.52, muscle=.46, weight=.42, height=.60), strecken=dict(Hand=1.18))); f.striche_gesicht(); nassgesicht(f); f.augen(r=1.35, adern=True)
    f.haar({**HAAR_J, 'farbe': '#6b5636', 'dicke': .055, 'lang': .35, 'langvorn': .55, 'wild': .9, 'bausch': .1, 'hinten': -36, 'seite': -16}, 7); schilf(f)
    f.kleid('toigo_wool_pants', ['#20242e'], falten=.04); fuesse_um(f); jacke(f, 5.10); f.fertig(AUS + 'heimkehrer.glb')
def polizist():
    f = Figur(dict(id=KN + 'polizist', name='Polizist', kopf=1.07, makro=dict(gender=1, age=.70, muscle=.52, weight=.66, height=.58), strecken=dict(Hand=1.12))); f.striche_gesicht().augen().mund(zahn='#ece4d2')
    f.haar(dict(pony=44, seite=-2, hinten=-28, farbe='#9a958c', wild=.3, dicke=.05, reihen=3, stirn=50, breite=10), 3); schnauzer(f, '#8d877c')
    f.kleid('toigo_wool_pants', ['#0f131e']).kleid('shoes03', ['#101014']).kleid('toigo_fisherman_sweater', ['#141b2e'], lift=.12, falten=.03); kragenring(f, '#0c111e', .40, 18, .66, .82); knoepfe(f, '#cfd4dc', 5, .0, einreihig=True)
    P = np.vstack([t.V for t in f.teile['kleidung']]); na = f.g('Neck'); vorn = lambda x, y, r=.30: P[np.hypot(P[:, 0] - x, P[:, 1] - y) < r][:, 2].max()
    for s in (1, -1): x, y = s*.86, na[1] - 1.75; f.an('Spine2', quader(.80, .30, .07, [x, y, vorn(x, y)], '#0b101c', rotx(-14)), name='klappe', kante=1.)
    x, y = .80, na[1] - 1.18; z = vorn(x, y); f.an('Spine2', dreh([(0, .09), (.20, .07), (.24, 0)], 8, p=[x, y, z - .01], farbe='#e2b63c', rot=rotx(76)), name='marke', kante=1.)   # die Schrift POLIZEI auf Brust und Ruecken legt der Film auf den Stoff
    f.fertig(AUS + 'polizist.glb')
ALLE = dict(nina=nina, jan=jan, heimkehrer=heimkehrer, polizist=polizist)
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x](); print(x, os.path.getsize(AUS + x + '.glb')//1024, 'KB', flush=True)
