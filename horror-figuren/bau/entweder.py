"""Figuren fuer "Entweder, oder". Aufruf: MH_DATA=<ordner> python3 entweder.py [name ...]  ->  web/modelle/en-<name>.glb
hana (Socken), hanab (barfuss), mila, erika, ken (Hemd), kenj (Jacke an der Haustuer). Die beiden Wesen: entweder_wesen.py. Werkzeuge aus blinddate.py, gemeinsame Dateien bleiben unveraendert."""
from blinddate import *
import blinddate as bd_
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial import cKDTree
EN = {}
def en(fn): EN[fn.__name__] = fn; return fn
koepfe.KOEPFE.update({
 'en.hana': k(dict(kopf=[('schmal', .55), ('dreieck', .35)], kiefer=[('spitz', .45), ('kurz', .2)], augen=[('gross', .75), ('mandel', .15)], nase=[('schmal', .45), ('kurz', .35)], mund=[('voll', .30), ('klein', .12)], ohr=('anliegend', .8), wange=[('hoch', 1.0), ('hohl', .28)], koerper=[('schmal', .85), ('schwanenhals', .45)]),
    dict(jung=1, form='gerade', brauen=.044, braue='#1a1a26', lidform='rund', nase='fluegel', wimpern=4, ecken=0, kinn=0, unter=0), dict(haut='#ecd3c2', lippe='#b8656a', wange='#e2a596', ringstark=.62, ring='#8a4f5a'), augen=dict(rp=.13, ri=.44, iris='#6b3d1c')),
 'en.mila': k(dict(kopf=[('rund', .42), ('oval', .45)], kiefer=[('weich', .5), ('spitz', .15)], augen=[('gross', .55), ('haengend', .12)], nase=[('stups', .55)], mund=[('voll', .50), ('breit', .35)], ohr=('rund', .4), wange=[('pausbacken', .38), ('hoch', .4)], koerper=[('normal', 1)]),
    dict(jung=1, form='normal', brauen=.054, braue='#5a3018', lidform='normal', nase='stups', wimpern=3, ecken=0, kinn=0, unter=0), dict(haut='#e9b896', lippe='#b9574f', wange='#dc8468', ringstark=0), augen=dict(rp=.15, ri=.45, iris='#5f7a34')),
 'en.ken': k(dict(kopf=[('eckig', .70), ('breit', .15)], kiefer=[('kantig', .95), ('breit', .25)], augen=[('schmal', .30), ('tief', .35), ('mittel', .3)], nase=[('gerade', .6), ('breit', .2)], mund=[('breit', .5), ('duenn', .30)], ohr=('klein', .5), wange=('hoch', .4), koerper=[('v', .9), ('stiernacken', .5)]),
    dict(jung=1, form='tief', brauen=.066, braue='#2f1f16', lidform='normal', nase='gerade', ecken=0, falten=0, kinn=0, unter=0), dict(haut='#d9a583', lippe='#a26356', wange='#cd8468', ringstark=0), augen=dict(rp=.12, ri=.40, iris='#93a9b8')),
 'en.erika': k(dict(kopf=[('lang', .55), ('hager', .55)], kiefer=[('spitz', .25), ('fliehend', .25)], augen=[('haengend', .55), ('saecke', .75), ('mittel', .3)], nase=[('lang', .35), ('schmal', .3)], mund=[('duenn', .35), ('runter', .35)], ohr=('lang', .4), wange=('hohl', 1.1), koerper=[('schmal', .5), ('rundruecken', .6)]),
    dict(form='angst', brauen=.036, braue='#a08a66', lidform='haengend', nase='gerade', falten=2, stirn=2, ringe=0, hohl=.9, ecken=0, kinn=1), dict(haut='#e6c3ab', lippe='#b07468', wange='#d9998a', ringstark=.22, ring='#a8706a'), augen=dict(rp=.12, ri=.40, iris='#5f88a0')),
})
def oben(f):   # vordere Oberflaeche der Kleidung als Hoehenfeld z(x, y)
    V = np.vstack([t.V for t in f.teile['kleidung']]); W = np.vstack([t.W for t in f.teile['kleidung']]); N = np.vstack([t.N for t in f.teile['kleidung']]); m = (N[:, 2] > .15) & (V[:, 2] > -.1) & (np.abs(V[:, 0]) < 1.9); V, W = V[m], W[m]
    b = cKDTree(V[:, :2]); d, i = b.query(V[:, :2], 14, distance_upper_bound=.16); hin = np.array([V[j[np.isfinite(a)], 2].max() for a, j in zip(d, np.minimum(i, len(V) - 1))]); g = V[:, 2] > hin - .12; return LinearNDInterpolator(V[g][:, :2], V[g][:, 2]), cKDTree(V[g]), W[g]
def aufnaehen(f, O, xy, T, C, hoch=.02, name='stickerei', kante=.35, woelb=None):
    z, baum_, W = O; xy = np.asarray(xy, float); zz = z(xy); s = np.isnan(zz); zz[s] = np.nanmean(zz) if (~s).any() else 1.; V = np.column_stack([xy, zz + hoch + (0 if woelb is None else woelb)]); _, i = baum_.query(V); T = np.asarray(T); a = V[T]; n = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0])[:, 2] < 0; T[n] = T[n][:, ::-1]; f.dazu(name, Teil(V, T, C, W[i], kante=kante))
def mohn(f, O, cx, cy, r, w=0., seed=0):
    """gestickte Mohnbluete: vier Blaetter mit gewelltem Rand, Stichlinien, schwarze Mitte, dazu Stiel"""
    rng = np.random.default_rng(seed); rot = hexc('#b3202a'); V, T, C, H = [], [], [], []; n = 40; R = [0, .30, .32, .62, .85, 1.0]
    V.append((cx, cy)); C.append(hexc('#141016')); H.append(.03)
    for j, q in enumerate(R[1:]):
        for i in range(n):
            a = 2*np.pi*i/n; blatt = .80 + .20*abs(np.sin(2*(a - w)))**.55 + .03*np.sin(9*a + seed); rr = r*q*(blatt if q > .33 else 1); V.append((cx + rr*np.cos(a), cy + rr*np.sin(a)*.94)); stich = .80 + .28*((i*7 + j*3) % 3)/2; tief = 1 - .35*(abs(np.sin(2*(a - w))) < .25)
            C.append(hexc('#141016') if q <= .30 else np.clip(rot*stich*tief*(.72 + .36*q), 0, 1)); H.append(.03 if q < .5 else .02 if q < .95 else .0)
    for i in range(n): T.append((0, 1 + i, 1 + (i + 1) % n))
    for j in range(len(R) - 2):
        for i in range(n): a, b = 1 + j*n + i, 1 + j*n + (i + 1) % n; T += [(a, b, a + n), (b, b + n, a + n)]
    aufnaehen(f, O, V, T, np.array(C), woelb=np.array(H))
def stiel(f, O, P, d=.022, farbe='#2f5a34'):
    K = kurve(np.array(P, float), 18); g = np.gradient(K, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); q = np.stack([-g[:, 1], g[:, 0]], 1)*d; V = np.vstack([K + q, K - q]); n = len(K); T = [t for i in range(n - 1) for t in ((i, i + 1, n + i), (i + 1, n + i + 1, n + i))]; aufnaehen(f, O, V, T, np.tile(hexc(farbe), (len(V), 1)), .014)
def kopfzuruecken(f, y1=6.15, y0=5.45):   # lange Haare: oben am Kopf, unten am Ruecken
    a, b = f.nur('Head'), f.nur('Spine2'); return lambda V: np.outer(stufe(V[:, 1], y0, y1), a) + np.outer(1 - stufe(V[:, 1], y0, y1), b)
def zopf_haftet(f, M, ny):   # der Zopf liegt auf der Jacke und geht mit ihr mit, wenn sich die Schulter hebt
    from scipy.ndimage import gaussian_filter1d; V = np.vstack([t.V for t in f.teile['kleidung']]); W = np.vstack([t.W for t in f.teile['kleidung']]); m = V[:, 2] > -.1; V, W = V[m], W[m]; i = cKDTree(V).query(M, 40)[1]; G = gaussian_filter1d(W[i].mean(1), 7, axis=0, mode='nearest'); G /= G.sum(1, keepdims=True); tr = cKDTree(M); kopf = f.nur('Head')
    return lambda X: (lambda s_, g: np.outer(s_, kopf) + (1 - s_)[:, None]*g)(stufe(X[:, 1], ny + .05, ny + .55), G[tr.query(X)[1]])
def hanahaar(f, farbe='#1b1e2e', seed=2):
    """langes, glattes blauschwarzes Haar: Mittelscheitel nur angedeutet, stumpfer Pony knapp ueber den Brauen, Rest faellt hinter den Schultern den Ruecken hinab"""
    K = f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); B = Bund(); ya = f.J['Auge_L'][0][1]; schnitt = ya + .235*S
    kl = np.vstack([t.V for t in f.teile['kleidung']]); kl = kl[kl[:, 2] < .1]; tr = cKDTree(kl[:, :2])
    ruecken = lambda x, y: kl[tr.query_ball_point((x, y), .22), 2].min() if len(tr.query_ball_point((x, y), .22)) else -.6
    def e_bei(a, y):
        E = np.radians(np.linspace(70, -30, 60)); Y = np.array([K.p(D(a), e, .06)[1] for e in E]); return np.degrees(E[np.argmin(abs(Y - y))])
    EP = {a: e_bei(a, schnitt) for a in range(-60, 61, 4)}; ep = lambda a: np.interp(a, sorted(EP), [EP[q] for q in sorted(EP)])
    ton = lambda u, lage: np.clip(col*rng.uniform(.80, 1.16)*(1 + .55*np.exp(-((u - .30)/.07)**2) + .25*np.exp(-((u - .52)/.05)**2))[:, None], 0, 1)
    for lage, (n, off) in enumerate(((150, .07), (130, .12), (90, .16))):   # Pony
        for i in range(n):
            a = -54 + 108*(i + rng.uniform(-.4, .4))/n; e1 = ep(a) - (1.2 if lage else 0) + rng.uniform(-.9, .9); u = np.linspace(0, 1, 13); a0 = a*.35
            P = [K.p(D(a0 + (a - a0)*q**.7), D(82 + (e1 - 82)*q), .012 + off*np.sin(np.pi*min(.5, .1 + q*.8)) + .02*q) for q in u]; B.dazu(P, S*rng.uniform(.030, .044)*np.minimum(1, .4 + u*5)*np.where(u > .97, .8, 1), ton(u, lage))
    for lage, (n, off) in enumerate(((260, .05), (250, .10), (210, .15), (150, .19))):   # Seiten und Hinterkopf, lang
        for i in range(n):
            a = (360*(i + rng.uniform(-.5, .5))/n + 180) % 360 - 180; d = abs(a); sg = np.sign(a) or 1
            if d < 50: a = sg*(50 + d*.5 + rng.uniform(0, 6)); d = abs(a)
            e0 = rng.uniform(62, 86) if lage else rng.uniform(40, 80); ee = np.interp(d, [50, 75, 100, 180], [-6, -12, -18, -30]); u = np.linspace(0, 1, 12); ziel = sg*np.interp(d, [50, 80, 120, 180], [74, 92, 124, 180])
            P = [K.p(D(a + (ziel - a)*q**1.4), D(e0 + (ee - e0)*q), .012 + off*np.sin(np.pi*min(.5, .08 + q*.75))) for q in u]; p = P[-1]; L = rng.uniform(3.7, 4.2) - .06*lage; m = 16; xz = np.clip(p[0]*.86, -.92, .92) + rng.normal(0, .05); ph = rng.uniform(0, 6)
            for q in np.linspace(0, 1, m + 1)[1:]:
                y = p[1] - L*q; w = stufe(q, 0, .42); x = p[0] + (xz - p[0])*w + .03*np.sin(q*5 + ph)*w; z = p[2] + (-.62 - p[2])*stufe(q, -.05, .36) if p[2] > -.62 else p[2]; r = ruecken(x, y) - .07 - .05*lage - rng.uniform(0, .03)
                z = z + (min(z, r) - z)*stufe(q, .10, .34); P.append(np.array([x, y, z]))
            u = np.linspace(0, 1, len(P)); B.dazu(P, S*rng.uniform(.030, .046)*np.minimum(1, .35 + u*6)*np.clip((1.04 - u)/.10, .35, 1), ton(u, lage))
    B.fertig(f, 'haare_s', W=kopfzuruecken(f), kante=.3)
    # dunkle Haube, damit die Kopfhaut nirgends durchscheint
    V, T = [], []; na, ne = 72, 20
    for i in range(na):
        a = 360*i/na - 180; d = abs(a); lo = ep(np.clip(a, -54, 54)) + 3 if d < 54 else np.interp(d, [54, 80, 110, 180], [-2, -14, -24, -36])
        for j in range(ne): V.append(K.p(D(a), D(lo + (89 - lo)*j/(ne - 1)), .022))
    for i in range(na):
        for j in range(ne - 1): a, b = i*ne + j, ((i + 1) % na)*ne + j; T += [(a, b, a + 1), (b, b + 1, a + 1)]
    f.an('Head', (np.array(V), np.array(T), np.tile(col*.75, (len(V), 1))), name='haare', kante=0); return f
def pullover(f, farbe, dick, falten, hals, bis, unten, r=.055, dunkel=.82, form=None):
    t = oberteil(f, farbe, dick, falten, hals=hals, bis=bis, unten=unten); fein(t); form and form(f, t); -.5 < unten < 1 and ueber_hose(f, t); h = hexc(farbe)*dunkel; bund(f, t, '#' + ''.join(f'{int(np.clip(x, 0, 1)**(1/2.2)*255):02x}' for x in h) if hexc('#808080')[0] < .4 else '#' + ''.join(f'{int(x*255):02x}' for x in h), r, ohne=ohne_unten(f) if unten > .4 else None); return t
def ueber_hose(f, t):   # Saum liegt ueberall ausserhalb der Hose; die Hose endet verdeckt ein Stueck darueber
    c = f.g('Hips'); arm = sum(t.W[:, i] for i, n in enumerate(f.names) if 'Arm' in n or 'Hand' in n); pol = lambda V: (np.arctan2(V[:, 0] - c[0], V[:, 2] - c[2]), np.hypot(V[:, 0] - c[0], V[:, 2] - c[2]))
    H = [q for q in f.teile['kleidung'] if q is not t and (np.abs(q.V[:, 1] - c[1]) < .5).sum() > 50]; P = np.vstack([q.V for q in H]); P = P[P[:, 1] > c[1] - .9]; ap, rp = pol(P); tr = cKDTree(np.c_[np.sin(ap)*1.0, np.cos(ap)*1.0, P[:, 1]])
    a, r = pol(t.V); m = np.where((arm < .3) & (t.V[:, 1] < c[1] + 1.1))[0]; saum = np.array([t.V[m][:, 1].min()]*1)[0]; soll = r.copy()
    for i in m:
        q = tr.query_ball_point((np.sin(a[i]), np.cos(a[i]), t.V[i, 1]), .22)
        if q: soll[i] = max(r[i], rp[q].max() + .085)
    E_ = np.unique(np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1), axis=0); n_ = np.bincount(E_.ravel(), minlength=len(r)); y = t.V[:, 1] - c[1]   # Bauch glatt: kein Nabel durch den Stoff
    g = stufe(y, .25, .6)*(1 - stufe(y, 1.5, 2.1))*(arm < .2)*(t.V[:, 2] > c[2])
    for _ in range(40): z = np.stack([np.bincount(E_[:, 0], t.V[E_[:, 1], k], len(r)) + np.bincount(E_[:, 1], t.V[E_[:, 0], k], len(r)) for k in range(3)], 1)/np.maximum(n_, 1)[:, None]; t.V += (z - t.V)*(.6*g)[:, None]
    a, r = pol(t.V); soll = np.maximum(soll, r)
    dazu = np.zeros(len(r)); dazu[m] = soll[m] - r[m]; E = np.unique(np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1), axis=0); n = np.bincount(E.ravel(), minlength=len(r)); d = dazu.copy()
    for _ in range(12): z = np.bincount(E[:, 0], d[E[:, 1]], len(r)) + np.bincount(E[:, 1], d[E[:, 0]], len(r)); d = np.maximum(z/np.maximum(n, 1), dazu)
    d[arm > .3] = 0; t.V[:, 0] += np.sin(a)*d; t.V[:, 2] += np.cos(a)*d; t.N = normalen(t.V, t.T)
    for q in H: q.T = q.T[~(q.V[q.T][:, :, 1] > saum + .42).all(1)]
def haengt(f, t):   # viel zu grosser Pullover: faellt von der Brust gerade herab, keine Koerperform darunter
    V = t.V; ny = f.g('Neck')[1]; m = np.where((V[:, 2] > .05) & (np.abs(V[:, 0]) < 1.65) & (V[:, 1] < ny - .55) & (t.W[:, f.names.index('mixamorig:LeftArm')] + t.W[:, f.names.index('mixamorig:RightArm')] < .55))[0]; h = .08; x = np.arange(-1.8, 1.81, h); y = np.arange(ny - .4, V[m, 1].min() - .2, -h); Z = np.full((len(y), len(x)), np.nan); tr = cKDTree(V[V[:, 2] > .05][:, :2]); Q = V[V[:, 2] > .05]
    for i in range(len(y)):
        for j in range(len(x)): q = tr.query_ball_point((x[j], y[i]), .13); Z[i, j] = Q[q, 2].max() if q else np.nan
    Z = np.where(np.isnan(Z), .05, Z)
    for i in range(1, len(y)): Z[i] = np.maximum(Z[i], Z[i - 1] - .012)
    from scipy.ndimage import gaussian_filter, map_coordinates; Zs = gaussian_filter(Z, (2.2, 3.6), mode='nearest'); Zs = np.maximum(Zs, gaussian_filter(Z, (1.5, 1.2), mode='nearest') - .10)
    fl = map_coordinates(Zs, [(ny - .4 - V[m, 1])/h, (V[m, 0] + 1.8)/h], order=1, mode='nearest') + .025*np.sin(V[m, 0]*5.5 + .8*np.sin(V[m, 1]*1.7))*stufe(-V[m, 1], -ny + 1.2, -ny + 3); w = stufe(ny - V[m, 1], .55, 1.15)*(1 - stufe(np.abs(V[m, 0]), 1.18, 1.62))*stufe(normalen(V, t.T)[m, 2], .10, .45); V[m, 2] += (np.maximum(fl, V[m, 2]*.0 + fl) - V[m, 2])*w; t.N = normalen(V, t.T)
def hana_(barfuss):
    f = Figur(dict(id='en.hana', name='Hana', makro=dict(gender=0, age=.45, muscle=.38, weight=.20, height=.46), farben=dict(nagel='#e3b7aa', nagelrand='#f3e2d8')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#f7f2e6'); t = f.teile['augen'][1]; m = np.abs(t.C - hexc('#6b3d1c')).sum(1) < .02; t.C[m] = hexc('#a3adb8')
    f.st.strich([(-.115, 6.335), (-.107, 6.338), (-.099, 6.334)], .024, '#4a2a22', 6, 'voll', heben=.008)
    f.kleid('toigo_wool_pants', ['#2a2c36']); strumpf(f, '#e9e6de', 'Foot') if not barfuss else None
    t = pullover(f, '#4a4c55', .34, .07, .0, 2.96, -.62, .085, form=haengt); O = oben(f); ny = f.g('Neck')[1]
    for cx, cy, r, w, s in ((.62, -1.02, .30, .3, 1), (-.52, -1.45, .34, .9, 2), (.18, -1.95, .24, .1, 3), (-.95, -.92, .19, .6, 4), (.88, -1.78, .20, 1.2, 5)): stiel(f, O, [(cx, ny + cy - r*.8), (cx + .08*np.sin(s), ny + cy - r - .35), (cx - .05 + .1*np.cos(s), ny + cy - r - .72)]); mohn(f, O, cx, ny + cy, r, w, s)
    naht(f); hanahaar(f)
    import entweder_wesen as ew; f.wes = ew.entwurf(f); t.M = {'druck': ew.druck(f.wes, t.V, t.N)}; [setattr(q, 'M', {'druck': ew.druck(f.wes, q.V, normalen(q.V, q.T))}) for q in f.teile.get('stickerei', [])]; return f
@en
def hana(): return hana_(False)
@en
def hanab(): return hana_(True)
def grau_(f):   # Mila als Dritte: gleiche Kleidung, Haut grau wie die Muenze (Farbe im Film), Augen zu
    return f
@en
def mila():
    f = Figur(dict(id='en.mila', name='Mila', makro=dict(gender=0, age=.49, muscle=.52, weight=.52, height=.52), farben=dict(nagel='#e6ab92', nagelrand='#f7e4d6')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#fbf7ee')
    for sx in (1, -1): f.st.strich([(sx*.375, 6.70), (sx*.392, 6.655), (sx*.385, 6.61)], .009, '#b06a50', 10, 'mitte', heben=.008)   # Gruebchen
    f.haar(dict(pony=36, seite=8, hinten=-32, farbe='#3a1e10', wild=.05, dicke=.04, stirn=38)); locken(f, '#5e3218', 1.12, seed=8)
    f.kleid('toigo_wool_pants', ['#3d4a63']).kleid('toigo_ankle_boots_female', ['#5a3c26']); pullover(f, '#3f7d4f', .13, .035, .0, 2.90, -.05, .06); return naht(f)
def bart(f, farbe='#2f2018', seed=5):   # gepflegter kurzer Vollbart: dichte kurze Haare, klare Kante an der Wange
    rng = np.random.default_rng(seed); st = f.st.strich; n = 0
    while n < 2300:
        x = rng.uniform(-.64, .64); y = rng.uniform(6.16, 6.92); a = abs(x); ob = np.interp(a, [0, .10, .27, .33, .42, .55, .64], [6.80, 6.80, 6.745, 6.70, 6.70, 6.82, 7.0]); un = np.interp(a, [0, .3, .5, .64], [6.16, 6.24, 6.42, 6.62])
        if y > ob or y < un: continue
        if a < .30 and 6.505 < y < 6.715: continue
        if a < .035 and y > 6.74: continue
        l = rng.uniform(.035, .055); st([(x, y), (x + np.sign(x)*l*.12, y - l*.55), (x + np.sign(x)*l*.10 + rng.uniform(-.008, .008), y - l)], rng.uniform(.010, .015), [farbe, '#3b2a1f', '#251812'][n % 3], 4, 'ende', heben=.010); n += 1
def uhr(f, bis):   # teure Uhr am linken Handgelenk
    a, h = f.g('LeftForeArm'), f.g('LeftHand'); L = np.linalg.norm(h - a); e = (h - a)/L; m = a + e*L*.90; P = f.V[f.W0[:, [f.names.index('mixamorig:LeftForeArm'), f.names.index('mixamorig:LeftHand')]].sum(1) > .5]; q = P[abs((P - m) @ e) < .10]; q = q - np.outer((q - m) @ e, e); c = (q.max(0) + q.min(0))/2; r = np.linalg.norm(q - c, axis=1)
    F, D_ = f.g('LeftHandMiddle1') - h, f.g('LeftHandIndex1') - f.g('LeftHandPinky1'); N = np.cross(F, D_); N /= np.linalg.norm(N); N -= e*(N @ e); N /= np.linalg.norm(N); kr = f.g('LeftHandMiddle3') - f.g('LeftHandMiddle2'); N = -N if N @ kr > 0 else N; S_ = np.cross(e, N); wi = np.linspace(0, 2*np.pi, 40, endpoint=False); dd = q - c; V, T, C = [], [], []
    for w in wi:
        d = np.cos(w)*N + np.sin(w)*S_; R = max((dd @ d).max(), .8*r.mean()) + .02
        for x, h_ in ((-.09, 0), (-.09, .035), (.09, .035), (.09, 0)): V.append(c + d*(R + h_) + e*x); C.append(hexc('#a9adb2')*(1 if int(w*8) % 2 else .72))
    for i in range(40):
        for j in range(3): A, B_ = i*4 + j, ((i + 1) % 40)*4 + j; T += [(A, B_, A + 1), (B_, B_ + 1, A + 1)]
    f.an('LeftForeArm', (np.array(V), np.array(T), np.array(C)), name='uhr', kante=.6); R = (dd @ N).max() + .05; rot = np.stack([S_, N, np.cross(S_, N)], 1); V, T, C = dreh([(.0, .09), (.15, .09), (.15, .10), (.185, .09), (.185, .0), (0, 0)], 28, farbe='#c3c7cc'); C = np.array(C); C[np.linalg.norm(V[:, [0, 2]], axis=1) < .16] = hexc('#10182c'); f.an('LeftForeArm', (V @ rot.T + c + N*R, T, C), name='uhr', kante=.6)
def ken_(jacke):
    f = Figur(dict(id='en.ken', name='Ken', makro=dict(gender=1, age=.55, muscle=.60, weight=.50, height=.66), farben=dict(nagel='#dda588', nagelrand='#f0d8c6')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#fbf8f0'); bart(f); f.haar(dict(pony=46, seite=14, hinten=-26, stirn=44, farbe='#2a1d16', wild=.0, dicke=.02, reihen=2))
    straehnen(f, '#38281e', dick=(.014, .022), ziel=lambda a, e: ri(np.sign(a)*(180 - (180 - abs(a))*.4), 20), weit=lambda a, e: 11, n=2600, hoehe=(.015, .04), ab=lambda d: np.interp(d, [0, 26, 44, 58, 70, 80, 92, 120, 180], [38, 37, 33, 16, 5, -5, -14, -32, -40]), glanz=.1)
    f.kleid('toigo_wool_pants', ['#2b3040']).kleid('shoes03', ['#2a1b13']); pullover(f, '#4f6a80', .10 if not jacke else .05, .03, .0 if not jacke else .06, 2.86 if not jacke else 2.4, .0 if not jacke else 1.9, .05)
    if jacke: mantel(f, '#3a2f2a', .24, 5.2, .16); knoepfe(f, '#151110', 4, .16, einreihig=True); buendchen(f, '#332924')
    uhr(f, 2.6) if not jacke else None; return naht(f) if not jacke else f
@en
def ken(): return ken_(False)
@en
def kenj(): return ken_(True)
def flechtzopf(f, farbe='#c2a873', grau='#b9b6b0', seed=4):
    """Haar liegt nach hinten an, geflochtener Zopf faellt ueber die linke Schulter nach vorn"""
    K = f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); S = K.skal; rng = np.random.default_rng(seed); col, gr = hexc(farbe), hexc(grau); B = Bund(); ziel = ri(168, -24); kn = K.p(D(168), D(-24), .16)
    fa = lambda n, hell=1.: np.tile(np.clip((lambda g: col*(1 - g) + gr*g)(1. if rng.random() < .38 else rng.uniform(0, .25))*rng.uniform(.78, 1.12)*hell, 0, 1), (n, 1))
    for lage, (N, off) in enumerate(((320, .02), (280, .05), (160, .08))):
        for i in range(N):
            a = 360*(i + rng.uniform(-.5, .5))/N - 180; d = abs(a); e = ansatz(d) + (0 if lage == 0 else rng.uniform(4, 36)); d0 = ri(a, min(e, 84)); d1 = ziel + rng.normal(0, .05, 3); d1 /= np.linalg.norm(d1); R, u = bogen(d0, d1, 15)
            P = [K.p(np.arctan2(x[0], x[2]), np.arcsin(np.clip(x[1], -1, 1)), .012 + (.04 + off)*np.sin(np.pi*min(.5, .05 + q*.75))) for x, q in zip(R, u)]; c = fa(15)*(1 + .25*np.exp(-((u - .32)/.09)**2))[:, None]; B.dazu(P, S*rng.uniform(.026, .044)*np.minimum(1, .30 + u*5), np.clip(c, 0, 1))
    for i in range(30):
        s = 1 if i % 2 else -1; a = s*rng.uniform(40, 74); q = K.p(D(a), D(ansatz(abs(a)) - 1), .02); h = K.richt(D(a), 0); L = rng.uniform(.4, 1.2); u = np.linspace(0, 1, 12); b = rng.uniform(.04, .16); B.dazu([q + h*S*(.03 + .15*np.sin(x*2.3)) + np.array([s*b*np.sin(x*3)*S*.5, -L*S*x, .10*S*np.sin(x*2.4)]) for x in u], S*.016*np.sqrt(1 - u*.98), fa(12))
    O, _, _ = oben(f); ny = f.g('Neck')[1]; zf = lambda x, y: (lambda z: 1. if np.isnan(z) else float(z))(O(x, y))
    G = np.array([kn, [.42, ny + .55, -.62], [.80, ny + .22, -.18], [.86, ny - .08, zf(.86, ny - .35)*.55 + .1], [.80, ny - .45, zf(.80, ny - .45) + .15], [.72, ny - 1.0, zf(.72, ny - 1.0) + .15], [.66, ny - 1.7, zf(.66, ny - 1.7) + .15], [.62, ny - 2.35, zf(.62, ny - 2.35) + .14]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G, axis=0), axis=1))]
    from scipy.interpolate import CubicSpline, PchipInterpolator
    q = np.linspace(0, s[-1], 170); M = np.stack([PchipInterpolator(s, G[:, j])(q) for j in range(3)], 1); tg = np.gradient(M, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); n0 = np.tile([.25, .1, 1.], (170, 1)); n0[:40] = np.linspace([.8, .5, -.3], [.25, .1, 1.], 40); n0 -= tg*(n0*tg).sum(1, keepdims=True); n0 /= np.linalg.norm(n0, axis=1, keepdims=True); b0 = np.cross(tg, n0); u = q/s[-1]
    for st in range(3):   # drei Strange, je 26 Haarbuendel
        w = 2*np.pi*q/.62 + st*2*np.pi/3; dick = .135*(1 - .45*u)*np.where(u > .93, .8, 1); X = M + b0*(np.sin(w)*dick*1.05)[:, None] + n0*(np.sin(2*w)*dick*.62)[:, None]
        for i in range(30): a, r = rng.uniform(0, 6.3), np.sqrt(rng.uniform(.25, 1))*.088; B.dazu(X + (b0*np.cos(a + q[:, None]*1.5) + n0*np.sin(a + q[:, None]*1.5))*(r*(1 - .4*u))[:, None], .030*np.where(u > .97, .7, 1), fa(170))
    for i in range(60): a, r = rng.uniform(0, 6.3), rng.uniform(.02, .10); uu = np.linspace(0, 1, 6); B.dazu(M[-1] + np.outer(uu*.34, tg[-1]) + np.outer(1 + uu*.7, b0[-1]*np.cos(a)*r + n0[-1]*np.sin(a)*r), .022*np.sqrt(1.02 - uu), fa(6))
    B.fertig(f, 'haare_s', W=zopf_haftet(f, M, ny), kante=.3); r_ = np.stack([b0[-1], tg[-1], n0[-1]], 1); v = dreh([(.10, -.05), (.135, -.03), (.135, .03), (.10, .05)], 18, farbe='#6a3a4a'); f.dazu('gummi', Teil(v[0] @ r_.T + M[-1], v[1], v[2], np.tile(f.nur('Spine2'), (len(v[0]), 1)))); return f
@en
def erika():
    f = Figur(dict(id='en.erika', name='Erika', makro=dict(gender=0, age=.74, muscle=.36, weight=.30, height=.52), farben=dict(nagel='#dcaa9a', nagelrand='#eed3c8')))
    f.striche_gesicht().augen().mund(zahn='#efe7d4')
    f.kleid('toigo_wool_pants', ['#4a4550']).kleid('toigo_flats', ['#3a2d2a']); t = oberteil(f, '#e4dccb', .05, .01, bis=2.6, hals=.05); f.teile['kleidung'] = f.teile['kleidung']
    t = pullover(f, '#8c6a78', .15, .035, -.03, 2.88, -.12, .055); O = oben(f); ny = f.g('Neck')[1]; y1, y0 = ny - .42, f.g('Hips')[1] + .30
    # Leiste laeuft schief, Knoepfe sitzen ein Loch versetzt: oben steht ein Zipfel hoch, unten haengt einer herunter
    for s, x0, x1, ho, hu in ((1, .05, .19, .0, -.26), (-1, -.13, .02, .20, .0)):
        Y = np.linspace(y1 + ho, y0 + hu, 26); V = [(x, y + .02*np.sin(y*4)) for y in Y for x in (x0, (x0 + x1)/2, x1)]; T = [t_ for i in range(25) for j in range(2) for t_ in ((3*i + j, 3*i + j + 1, 3*i + j + 3), (3*i + j + 1, 3*i + j + 4, 3*i + j + 3))]; aufnaehen(f, O, V, T, np.tile(hexc('#785866' if s > 0 else '#6f505e'), (len(V), 1)), .030 + (.022 if s < 0 else 0), 'leistchen', .7)
    for i in range(5):
        y = y1 - .06 - (y1 - y0 - .1)*i/4; x = -.055 + .05*(i % 2); n = 16; V = [(x, y)] + [(x + .062*np.cos(a), y + .062*np.sin(a)) for a in np.linspace(0, 2*np.pi, n, endpoint=False)]; aufnaehen(f, O, V, [(0, 1 + q, 1 + (q + 1) % n) for q in range(n)], np.tile(hexc('#d9cdb4'), (n + 1, 1)), .085, 'knopf', .8); aufnaehen(f, O, [(x + a, y + .20 + b) for a, b in ((-.05, .008), (.05, .008), (.05, -.008), (-.05, -.008))], [(0, 1, 2), (0, 2, 3)], np.tile(hexc('#2e1f26'), (4, 1)), .062, 'loch', 0)
    flechtzopf(f); return naht(f)
SPR = dict(hana=dict(zahn='#f7f2e6'), hanab=dict(zahn='#f7f2e6'), mila=dict(zahn='#fbf7ee'), ken=dict(zahn='#fbf8f0', auf=.012), kenj=dict(zahn='#fbf8f0', auf=.012), erika=dict(zahn='#efe7d4'))
def lippen_grund(f):   # wie lippen(), merkt sich aber, wo jeder Punkt im Grundgesicht liegt (fuer Poren, Augenringe, Bart im Film)
    alt = bd_._fig.Teil; G_ = []
    def T(V, *a, **k): G_.append(V.base[:, :3].copy()); return alt(V, *a, **k)
    bd_._fig.Teil = T
    try: lippen(f)
    finally: bd_._fig.Teil = alt
    return G_[-1]
def grundlage(f, G_):
    import json; from figur import base; V = [t for n_, t, e in LETZT if n_ == 'kopf'][0].V; P = f.V; b, i = min(((lambda q: (q[0].max(), q[1]))(cKDTree((P - [0, y0, 0])*V[:, 1].max()/(P[:, 1].max() - y0)).query(V)) for y0 in P[:, 1].min() + np.linspace(-.3, .5, 81)), key=lambda q: q[0])
    for _ in range(20): X = P[i]; a = ((V - V.mean(0))*(X - X.mean(0))).sum()/((X - X.mean(0))**2).sum(); d, i = cKDTree(P*a + V.mean(0) - a*X.mean(0)).query(V)
    print('Grund Abweichung', d.max(), len(V), len(G_))
    json.dump([np.round(x, 4).ravel().tolist() for x in (base()[0][i], G_)], open(AUS + 'gesicht-grund-entweder.json', 'w'), separators=(',', ':'))
LETZT = []; _g0 = bd_._fig.glb
def _merk(pfad, out, *a, **k): LETZT[:] = out; return _g0(pfad, out, *a, **k)
bd_._fig.glb = _merk
def baue(n):
    if n == 'wesen': import entweder_wesen as ew; ew.bau(AUS + 'en-wesen.glb'); return n, os.path.getsize(AUS + 'en-wesen.glb')//1024
    f = EN[n]()
    for sd in ('Left', 'Right'):   # Unterarm im Aermel stehen lassen, sonst sieht die Hand im weiten Buendchen abgeschnitten aus
        w = f.g(sd + 'Hand'); q = np.linalg.norm(f.V - w, axis=1) < 2.1; f.weg -= set(np.where(q)[0].tolist())
    f = haende(f); f.f['mund'] = '#030101'; f.hautfarbe[f.hinten] = hexc(f.f['mund']); G_ = lippen_grund(f); gebiss(f, **SPR[n]); f.fertig(AUS + 'en-' + n + '.glb'); n == 'hana' and grundlage(f, G_); return n, os.path.getsize(AUS + 'en-' + n + '.glb')//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for n, q in [(n, ex.submit(baue, n)) for n in (sys.argv[1:] or [*EN, 'wesen'])]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1200:])
