"""Figuren fuer "Wenn der Regen über dir verstummt": Du (Mitte 20, kurzes schwarzes Haar mit Pony, blaugrauer Schlafpullover), Krüger (um 60, kahl mit grauem Haarkranz, geripptes Unterhemd, Hosentraeger),
Haende der Frau einzeln (Handgelenk = 0, Finger nach +Z, Handruecken nach +Y, Meter) und die Einzelteile des Trommlers (aufgeweichte Finger, Ohr) als Rohnetze.
Aufruf: MH_DATA=<ordner> python3 bau/dachluke.py [du krueger hand handl teile]  ->  web/modelle/dl-*.glb, dl-teile.json"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/dl-')
koepfe.KOEPFE['dl.du'] = koepfe.k(dict(kopf=[('rund', .55), ('breit', .35)], kiefer=[('spitz', .35), ('kurz', .55), ('weich', .4)], augen=[('gross', .85), ('mandel', .55)], nase=[('schmal', .55), ('kurz', .45)], mund=[('klein', .55), ('voll', .35)], ohr=[('klein', 1.0), ('anliegend', .9)], wange=[('hoch', .35), ('pausbacken', .22)], koerper=[('schmal', .8)]),
    dict(jung=1, lidform='mandel', form='tief', brauen=0, braue='#15100f', nase='fluegel', wimpern=0, unter=0, ecken=0, kinn=0, ringe=0, falten=0), dict(haut='#ecc3a2', lippe='#b0605c', wange='#e5a288', ringstark=0), augen=dict(rp=.15, ri=.44, iris='#3a2418'))
koepfe.KOEPFE['dl.krueger'] = koepfe.k(dict(kopf=[('eckig', .95), ('breit', .5)], kiefer=[('breit', 1.05), ('doppel', .75)], augen=[('klein', 1.), ('tief', .75)], nase=[('knolle', 1.05), ('breit', .35)], mund=[('breit', .85), ('duenn', .6)], ohr=[('lang', 1.0), ('gross', .45)], wange=[('haengend', .55)], koerper=[('fass', .8), ('kurzhals', .9), ('bauch', .55)]),
    dict(form='buschig', brauen=0, braue='#8d877e', lidform='schlupf', nase='knolle', falten=2, stirn=2, ecken=1, kinn=1, unter=.01, ringe=0), dict(haut='#d9a486', lippe='#a2625a', wange='#cc7f6c', ringstark=0, nagel='#d8a48c'), augen=dict(rp=.13, ri=.40, iris='#6a7a70'))

def schief(f, auge=.0, braue=.0, mund=.0, nase=.0, kiefer=.0):
    """Gesichtshaelften leicht ungleich (Grundgesicht-Einheiten): linke Seite (+x) hoeher, Nase zur Seite, Kiefer verschoben. Vor den Strichen aufrufen."""
    V0 = base()[0]; x, y, z = V0.T; k = f.W0[:, f.names.index('mixamorig:Head')]*np.clip((z + .1)/.8, 0, 1)*(y < 9); se = np.tanh(x/.16); g = lambda a, b, c: np.exp(-((a - b)/c)**2)
    d = np.zeros_like(f.V); d[:, 1] = k*se*(auge*g(y, 7.28, .20) + braue*g(y, 7.56, .13) + mund*g(y, 6.60, .16)*np.clip(abs(x)/.2, 0, 1)); d[:, 0] = k*(nase*g(x, 0, .22)*g(y, 6.98, .22)*np.clip((z - 1.1)/.35, 0, 1) + kiefer*np.clip((6.75 - y)/.5, 0, 1)*np.clip((y - 5.9)/.3, 0, 1))
    f.V = f.V + d*f.ks; f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen()
    for i, g_ in enumerate(('helper-l-eye', 'helper-r-eye')): f.J['Auge_LR'[:5] + 'LR'[i]] = [f.V[gruppe(g_)].mean(0)]*2
    return f

def brauenhaar(f, P, n, lang, breit, farbe, seed=1, dick=.010, streu=.5, auf=.9):
    """Augenbrauen aus einzelnen Haaren: innen stehen sie hoch, aussen liegen sie an; beide Seiten verschieden."""
    c0 = hexc(farbe); hx = lambda c: '#%02x%02x%02x' % tuple(int(255*q) for q in np.clip(c, 0, 1))
    for sg in (1, -1):
        rng = np.random.default_rng(seed + (sg < 0)*7); K = kurve(P, 60)
        for i in range(n):
            t = np.clip((i + rng.uniform(-.8, .8))/n, 0, .999); j = int(t*58); p = K[j]; tg = K[j + 1] - p; tg = tg/np.linalg.norm(tg); q = np.array([-tg[1], tg[0]]); br = breit*np.interp(t, [0, .15, .6, 1], [.75, 1, .85, .30]); o = rng.uniform(-1, 1)*br/2
            w = np.interp(t, [0, .2, .55, 1], [auf, auf*.62, auf*.28, .02]) - o/br*.45 + rng.normal(0, .16)*streu; d = tg*np.cos(w) + q*np.sin(w); l = lang*rng.uniform(.65, 1.15)*np.interp(t, [0, .3, 1], [.8, 1, .75]); a = p + q*o; b = a + d*l; m = (a + b)/2 + (q*.10 - 0)*l
            f.st.strich([(sg*a[0], a[1]), (sg*m[0], m[1]), (sg*b[0], b[1])], dick*rng.uniform(.7, 1.15), hx(c0*rng.uniform(.72, 1.30)), 5, 'ende', False, .012 + .006*rng.random())
    return f

def wimpern(f, oben, n=15, lang=.075, farbe='#0d090b', dick=.0085, seed=3, unten=0):
    """einzelne Wimpern am Oberlid (aussen laenger, faecherfoermig), ein paar kurze unten"""
    for sg in (1, -1):
        rng = np.random.default_rng(seed + (sg < 0)*5); K = kurve(oben, 60)
        for i in range(n):
            t = (i + rng.uniform(.2, .8))/n; p = K[int(t*59)]; w = np.interp(t, [0, .35, .7, 1], [112, 92, 62, 28]) + rng.uniform(-7, 7); l = lang*np.interp(t, [0, .3, .8, 1], [.45, .75, 1.1, .95])*rng.uniform(.8, 1.12); d = np.array([np.cos(np.radians(w)), np.sin(np.radians(w))]); m = p + d*l*.55 + np.array([.10*l, -.10*l]); e = p + d*l
            f.st.strich([(sg*p[0], p[1] - .006), (sg*m[0], m[1]), (sg*e[0], e[1])], dick, farbe, 6, 'ende', False, .014)
        U = kurve([(.24, 7.205), (.32, 7.192), (.41, 7.205), (.47, 7.24)], 60)
        for i in range(unten):
            t = (i + rng.uniform(.2, .8))/unten; p = U[int(t*59)]; w = np.radians(np.interp(t, [0, 1], [-100, -35]) + rng.uniform(-8, 8)); l = lang*.38*rng.uniform(.8, 1.2); f.st.strich([(sg*p[0], p[1]), (sg*(p[0] + np.cos(w)*l*.5), p[1] + np.sin(w)*l*.5), (sg*(p[0] + np.cos(w)*l), p[1] + np.sin(w)*l)], dick*.6, farbe, 5, 'ende', False, .012)
    return f

def straehnenton(f, hell=1.55, dunkel=.62, n=210, seed=2):
    """Haar nicht einfarbig: jede Straehne etwas heller oder dunkler (matt, kein Glanz)"""
    t = f.teile['haare'][-1]; C = np.array(t.C, float); K = f.kf; d = np.array(t.V) - K.c; a = np.arctan2(d[:, 0], d[:, 2])/(2*np.pi) + .5; r = np.random.default_rng(seed).uniform(0, 1, n + 1); r[-1] = r[0]; m = np.interp(a*n, np.arange(n + 1), r); C *= (dunkel + (hell - dunkel)*m**1.4)[:, None]; t.C = np.clip(C, 0, 1); return f

def kopfform(f, ohrfrei):
    """Kopfumriss fuer Haare ohne Ohrzacken. ohrfrei: Haare liegen am Schaedel, das Ohr steht davor; sonst liegen sie glatt ueber dem Ohr"""
    K = Kopfform(f.V, f.J, f.kopf*f.masst()); T = koerper(); T = T[f.V[T].mean(1)[:, 1] > f.J['mixamorig:Head'][0][1] - 1.2*K.skal]; a, b, c = (f.V[T[:, i]] for i in range(3)); e1, e2 = b - a, c - a; tv = K.c - a; q = np.cross(tv, e1); f2 = (e2*q).sum(1); mi = K.R.copy(); ma = K.R.copy()
    for i, e in enumerate(K.E):
        for j, z in enumerate(K.A):
            d = K.richt(z, e); p = np.cross(d, e2); det = (e1*p).sum(1); det = np.where(abs(det) < 1e-12, 1e-12, det); u = (tv*p).sum(1)/det; v = (q @ d)/det; t = f2/det; ok = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (t > .3)
            if ok.any(): mi[i, j] = t[ok].min(); ma[i, j] = t[ok].max()
    nb = lambda R: [np.roll(R, 1, 1), np.roll(R, -1, 1), np.vstack([R[:1], R[:-1]]), np.vstack([R[1:], R[-1:]])]; gl = lambda R, n: R if n == 0 else gl(.5*R + .125*sum(nb(R)), n - 1)
    R = gl(mi, 2) if ohrfrei else gl(np.max([ma] + nb(ma), 0), 5); az = np.degrees(K.A); s_ = np.clip((np.minimum(az, 360 - az) - (30 if ohrfrei else 46))/16, 0, 1)[None]; K.R = K.R*(1 - s_) + R*s_; f.kf = K; return f

def haende(f, roetung='#c9755f', falt='#6a3524', knoten=.10, adern=1., nagel=None):
    """Beide Haende der ganzen Figur fein: zweimal unterteilt, dickere Gelenke, Sehnen und Adern auf dem Handruecken, Falten ueber den Gelenken, rosige Knoechel, Naegel auf dem feinen Netz. Vor fertig() aufrufen."""
    from scipy.spatial import cKDTree
    T0 = koerper(); n = f.names; falsch = np.zeros(len(T0), bool); lw = lambda p: np.array(p)
    for sd in ('Right', 'Left'):
        g_ = lambda x, k=0: f.J[f'mixamorig:{sd}Hand{x}'][k]; h, fa = g_(''), f.J[f'mixamorig:{sd}ForeArm'][0]; ib = [i for i, x in enumerate(n) if x.startswith(f'mixamorig:{sd}Hand') or x == f'mixamorig:{sd}ForeArm']; mk = g_('Middle1')
        Z = mk - h; Z /= np.linalg.norm(Z); X = g_('Index1') - g_('Pinky1'); X -= Z*(X @ Z); X /= np.linalg.norm(X); Y = np.cross(Z, X)*(1 if sd == 'Right' else -1); u = ((f.V - fa) @ (h - fa))/((h - fa) @ (h - fa)); ok = (f.W0[:, ib].sum(1) > .93) & (u > .70); m = ok[T0].all(1); falsch |= m; T = T0[m]
        I, inv = np.unique(T, return_inverse=True); T = inv.reshape(-1, 3); V = f.V[I]; W = f.W[I]; C = f.hautfarbe[I]; N0 = f.Nk[I]
        for _ in range(2): V, T, W, C, N0 = teile2(V, T, W, C, N0)
        E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, cnt = np.unique(E, axis=0, return_counts=True); rd = np.unique(Eu[cnt == 1]); ein = np.clip(cKDTree(V[rd]).query(V)[0]/.25, 0, 1)[:, None]; nn = normalen(V, T); ob = np.clip((nn @ Y - .1)/.5, 0, 1)
        rot = np.zeros(len(V)); D_ = np.zeros_like(V)
        for fi in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for g, r_, st in ((1, .11, .5), (2, .080, 1.), (3, .062, .7)):
                c, e = g_(f'{fi}{g}'), g_(f'{fi}{g}', 1); d = e - c; d /= np.linalg.norm(d); q = V - c; l = q @ d; ra = q - l[:, None]*d; a = np.exp(-(l/r_)**2)*(np.linalg.norm(ra, axis=1) < .16); D_ += ra*(a*knoten*st)[:, None]; rot = np.maximum(rot, np.exp(-(np.linalg.norm(q, axis=1)/r_/1.5)**2)*.50*(nn @ Y > .15))
            c = g_(f'{fi}3', 1); rot = np.maximum(rot, np.exp(-(np.linalg.norm(V - c, axis=1)/.13)**2)*.35)
        # Sehnen und Adern: Linien auf dem Handruecken, leicht erhaben
        P0 = np.stack([(V - h) @ X, (V - h) @ Z], 1); kn = {fi: np.array([(g_(fi + '1') - h) @ X, (g_(fi + '1') - h) @ Z]) for fi in ('Index', 'Middle', 'Ring', 'Pinky')}; ab = lambda L: cKDTree(kurve(L, 60)).query(P0)[0]
        for fi in kn: a = np.exp(-(ab([kn[fi]*.30, kn[fi]*.62, kn[fi]*.93])/.028)**2)*ob; D_ += Y*(a*.026*adern)[:, None]
        A = [[(-.22, -.15), (-.14, .14), (-.20, .36), (-.12, .58), (-.17, .76)], [(.10, -.20), (.04, .10), (.12, .32), (.05, .52), (.10, .74)], [(-.14, .14), (.02, .24), (.12, .32)], [(.12, .32), (.22, .50), (.24, .70)], [(-.20, .36), (-.30, .52), (-.31, .66)]]; sch = np.abs(kn['Middle'][1])/.85
        for L in A: a = np.exp(-(ab([lw(q)*sch for q in L])/.020)**2)*ob; D_ += Y*(a*.026*adern)[:, None]; rot_a = (a*.34*adern)[:, None]; C = C*(1 - rot_a) + hexc('#a8705c')*rot_a
        V = V + D_*ein; nn = normalen(V, T); nn = N0*(1 - ein) + nn*ein; nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); C = C*(1 - rot[:, None]*ein) + hexc(roetung)*rot[:, None]*ein; f.dazu('handfein', Teil(V, T, C, W, N=nn, kante=1))
        H = hexc(f.f['haut']); c = hexc(nagel) if nagel else np.clip(H*[1.10, .98, .98] + [.10, .07, .07], 0, 1); e = np.clip(H*.35 + .65*np.array([.90, .86, .74]), 0, 1); tree = cKDTree(V); da = {tuple(sorted(t)) for t in T0[m].tolist()}
        for Tn, Iv, q in nagelflaechen():
            if not all(tuple(sorted(t)) in da for t in Tn.tolist()): continue
            f.dazu('naegel', nagelplatte(f.V[Iv] + D_[tree.query(f.V[Iv])[1]], f.Nk[Iv], f.W[Iv], q, c, e))
        SV, ST, SW, SC = [], [], [], []; o = 0
        def strich(P, d, k=14, farbe=falt):
            nonlocal o; P = kurve(P, k); _, ii = tree.query(P); q = V[ii]; N = nn[ii]; P = P - N*(((P - q)*N).sum(1))[:, None] + N*.005; tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); s = np.cross(tg, N); w = d*np.sin(np.linspace(.12, np.pi - .12, k))[:, None]
            SV.append(np.vstack([P - s*w, P + s*w])); SW.append(np.vstack([W[ii], W[ii]])); SC.append(np.tile(hexc(farbe), (2*k, 1))); ST.extend([t for j in range(k - 1) for t in ((o + j, o + j + 1, o + k + j), (o + j + 1, o + k + 1 + j, o + k + j))]); o += 2*k
        rng = np.random.default_rng(3)
        for fi in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for g in (2, 3):
                c0, d = g_(f'{fi}{g}'), g_(f'{fi}{g}', 1) - g_(f'{fi}{g}'); d /= np.linalg.norm(d); S_ = np.cross(d, Y); S_ /= np.linalg.norm(S_); b = .070 if g == 2 else .055
                for q in ((-.050, -.026, -.004, .018, .042) if g == 2 else (-.020, .002, .022)): j = rng.uniform(-.004, .004, 5); strich([c0 + S_*b*x*rng.uniform(.8, 1.05) + d*(q + j[k] + .012*(1 - x*x)*np.sign(q or 1)) + Y*.10*(1 - .3*x*x) for k, x in enumerate((-1, -.5, 0, .5, 1))], .0042)
                for q in (-.010, .012): strich([c0 + S_*b*x*1.05 - Y*.12 + d*q for x in (-1, -.4, .4, 1)], .0045)
            if fi != 'Thumb':   # Knoechel: zwei Bogenfalten
                c0 = g_(fi + '1'); d = g_(fi + '1', 1) - c0; d /= np.linalg.norm(d); S_ = np.cross(d, Y); S_ /= np.linalg.norm(S_)
                for q in (-.035, .030): strich([c0 + S_*.065*x + d*(q + .018*(1 - x*x)*np.sign(q)) + Y*.14 for x in (-1, -.4, .4, 1)], .0036)
        f.dazu('handfalten', Teil(np.vstack(SV), ST, np.vstack(SC), np.vstack(SW), N=np.tile(Y, (o, 1)), art='tusche', kante=0))
    f.falsch = falsch; return f

def grund():
    """Lage jedes Kopfpunktes im Grundgesicht (fuer web/gesicht-detail.js): bei allen Figuren gleiche Reihenfolge"""
    f = Figur(dict(id='dl.krueger')); T = koerper(); T = T[np.isin(T, np.where(f.W0[:, f.names.index('mixamorig:Head')] > .3)[0]).any(1)]; u = np.unique(T); json.dump(np.round(base()[0][u], 4).ravel().tolist(), open(AUS.replace('dl-', 'gesicht-grund.json'), 'w'), separators=(',', ':')); print('Grundgesicht', len(u))

LID_DU = [(.155, 7.245), (.215, 7.325), (.31, 7.362), (.40, 7.355), (.48, 7.325), (.53, 7.322)]; LID_KR = [(.165, 7.265), (.215, 7.33), (.30, 7.362), (.39, 7.352), (.47, 7.30), (.515, 7.262)]
def du():
    f = Figur(dict(id='dl.du', name='Du (Dachluke)', kopf=1.04, makro=dict(gender=0, age=.47, muscle=.46, weight=.42, height=.18), farben=dict(ringstark=0)))
    schief(f, auge=.012, braue=.018, mund=-.012, nase=-.010, kiefer=.006); f.striche_gesicht().augen().mund(zahn='#f4efe4'); wimpern(f, LID_DU, 24, .036, dick=.0062)
    brauenhaar(f, [(.075, 7.475), (.20, 7.512), (.36, 7.530), (.52, 7.478)], 120, .056, .044, '#2a1d18', 4, .0062)
    kopfform(f, False).haar(dict(pony=11, seite=-14, hinten=-40, lang=.25, langvorn=.12, dicke=.13, farbe='#1c1517', breite=5.0, wild=.55, reihen=6, stirn=36)); straehnenton(f)
    f.kleid('toigo_wool_pants', ['#4c5866']).kleid('toigo_fisherman_sweater', ['#71859a'], lift=.10, falten=.05); f.fertig(AUS + 'du.glb')

def halskranz(f, farbe='#9d988f'):
    """duenner grauer Haarkranz an den Seiten und hinten: viele kurze, anliegende Straehnen"""
    kopfform(f, True); K = f.kf; D = np.radians; V = []; T = []; C = []; rng = np.random.default_rng(4); S = K.skal; o = 0; c0 = hexc(farbe)
    for r in range(13):
        for i in range(190):
            d = 70 + 220*(i + .5*(r % 2))/190 + rng.uniform(-1.1, 1.1); u = abs(d - 180)/110; oben = 24 - 12*u**3 + 3.5*np.sin(d*.31) + 2.5*np.sin(d*.83); unten = -27 + 24*u**2.2; e0 = oben + (unten - oben)*r/13 + rng.uniform(-2.5, 2.5)
            if d < 105 or d > 255: e0 = max(e0, -2)
            if r == 0 and rng.random() < .45: continue
            frei = rng.random() < .10; l = rng.uniform(9, 17); e1 = e0 - l; w = rng.uniform(.34, .62); vor = rng.uniform(-4, 4) + (3.5 if d < 180 else -3.5)*rng.uniform(0, 1); P = []; ab = .13 if frei else .045
            for q in np.linspace(0, 1, 5):
                e = e0 + (e1 - e0)*q; dd = d + vor*q*q; h = ab*np.sin(np.pi*min(1, q*.7 + .15))*(1 + frei*q) + .016*(13 - r)/13; b = w*(1 - q**2*.85)
                P += [(K.p(D(dd), D(e), h + .010), K.richt(D(dd), D(e)), b*.0175*1.5*S)]
            M_ = np.array([q[0] for q in P]); tg = np.gradient(M_, axis=0); Q = []
            for k, (m, nr, b) in enumerate(P): s_ = np.cross(tg[k], nr); s_ /= max(np.linalg.norm(s_), 1e-9); Q += [m - s_*b - nr*.006, m, m + s_*b - nr*.006]
            P = Q; V += P; C += [c0*rng.uniform(.62, 1.18)]*15
            for q in range(4):
                for k in range(2): a = o + q*3 + k; T += [(a, a + 3, a + 1), (a + 1, a + 3, a + 4)]
            o += 15
    V = np.array(V); T = np.array(T); n = normalen(V, T); aus = ((V - K.c)*n).sum(1).sum() > 0; T = T if aus else T[:, ::-1]
    f.dazu('haare', Teil(V, T, np.clip(np.array(C), 0, 1), np.tile(f.nur('Head'), (len(V), 1)), kante=0)); return f

def krueger():
    f = Figur(dict(id='dl.krueger', name='Krüger', kopf=1.0, makro=dict(gender=1, age=.80, muscle=.55, weight=.86, height=.5), farben=dict(ringstark=0)))
    schief(f, auge=-.016, braue=-.026, mund=.016, nase=.018, kiefer=-.010); f.striche_gesicht().augen().mund(zahn='#dccfae'); wimpern(f, LID_KR, 13, .026, '#2a211c', .0055); halskranz(f)
    brauenhaar(f, [(.085, 7.50), (.22, 7.565), (.36, 7.60), (.51, 7.535)], 170, .095, .078, '#8d877e', 9, .0075, 1.4, 1.05)
    f.kleid('toigo_wool_pants', ['#3b3a3f'])
    hy, ny, sx = f.g('Hips')[1], f.g('Neck')[1], abs(f.g('LeftArm')[0])
    def hemd(V):   # Unterhemd: tiefer runder Ausschnitt, schmale Traeger, Armloch frei
        x = abs(V[:, 0]); y = V[:, 1]; vorn = V[:, 2] > f.g('Neck')[2] + .1; tief = np.where(vorn, 1.35, .75); ok = region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', ab=.4) & (y > hy - .8)
        hals = ((x/.92)**2 + (np.clip(ny + .25 - y, 0, 9)/tief)**2 < 1) | (y > ny + .1); arm = (y > ny - 2.2); return ok & ~hals & ~(arm & (x > np.interp(y, [ny - 2.2, ny - 1.5, ny - .7, ny], [sx + .5, sx + .02, sx - .22, sx - .36])))
    f.huelle(hemd, lambda P: .13 + .10*np.clip((hy + .5 - P[:, 1])/1., 0, 1), '#6d7350', glatt=5, falten=.02, mu=['streifen', '#5b6143', 9.], weg=False)
    t = f.teile['kleidung'][-1]; traeger(f, t); haende(f); f.fertig(AUS + 'krueger.glb')

def traeger(f, hemd):
    """Hosentraeger: zwei Baender mit Clips, auf das Unterhemd gelegt (Strahl von vorn/hinten auf das Netz)"""
    from scipy.spatial import cKDTree
    B = koerper(); P = np.vstack([hemd.V, f.V[np.unique(B)]]); W = np.vstack([hemd.W, f.W[np.unique(B)] if hasattr(f, 'W') else f.W0[np.unique(B)]]); hy, ny = f.g('Hips')[1], f.g('Neck')[1]; mz = f.g('Spine1')[2]; V = []; T = []; C = []; WW = []; o = 0
    tree = cKDTree(P)
    for s in (1, -1):
        L = []
        for y in np.linspace(hy + .1, ny - .15, 26): L.append((s*np.interp(y, [hy, ny], [.95, 1.16]), y, 1))
        for a in np.linspace(0, np.pi, 9)[1:-1]: L.append((s*1.16, ny + .1, np.cos(a)))
        for y in np.linspace(ny - .15, hy + .1, 26): L.append((s*np.interp(y, [hy, ny - 1.6, ny], [.62, .14, 1.10]), y, -1))
        Q = []; Wq = []
        for x, y, r in L:
            m = np.hypot(P[:, 0] - x, (P[:, 1] - y)*(1 if abs(r) == 1 else 0)) < .22
            if abs(r) == 1: m &= (P[:, 2] - mz)*r > 0; q = P[m]; k = np.argmax(q[:, 2]*r); Q.append([x, y, q[k, 2] + r*.045])
            else: m &= abs(P[:, 2] - (mz + r*.45)) < .3; m &= (P[:, 1] > ny - 1.2) & (P[:, 1] < ny + .32); q = P[m]; Q.append([x, q[:, 1].max() + .05, mz + r*.5])
            Wq.append(W[tree.query(Q[-1])[1]])
        Q = np.array(Q); Wq = np.array(Wq)
        for _ in range(4): Q[1:-1] = .5*Q[1:-1] + .25*(Q[:-2] + Q[2:])
        tg = np.gradient(Q, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); X = np.array([1., 0, 0]); X = X - tg*(tg @ X)[:, None]; X /= np.linalg.norm(X, axis=1, keepdims=True); N = np.cross(X, tg); N *= np.sign((N*(Q - [0, ny - 2.5, mz])).sum(1))[:, None]
        n = len(Q); prof = [(-.18, -.05), (-.175, .012), (0, .018), (.175, .012), (.18, -.05)]
        for i in range(n):
            for u, h in prof: V.append(Q[i] + X[i]*u + N[i]*h); C.append(hexc('#7a2f2a') if abs(u) < .1 else hexc('#5c211e')); WW.append(Wq[i])
        for i in range(n - 1):
            for k in range(4): a = o + i*5 + k; T += [(a, a + 5, a + 1), (a + 1, a + 5, a + 6)]
        o += n*5
    V = np.array(V); T = np.array(T); nn = normalen(V, T); mid = np.array([0, ny - 2.5, mz])
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); rev = (fn*(V[T].mean(1) - mid)).sum(1) < 0; T[rev] = T[rev][:, ::-1]
    f.dazu('kleidung', Teil(V, T, np.array(C), np.array(WW), kante=.8))

def teile2(V, T, *A):
    """Eine Loop-Unterteilung: Punkte glatt, uebrige Werte linear."""
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, inv, cnt = np.unique(E, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); n = len(V); m = len(T); rand = cnt == 1
    opp = np.zeros((len(Eu), V.shape[1])); np.add.at(opp, inv, np.vstack([V[T[:, 2]], V[T[:, 0]], V[T[:, 1]]])); mid = (V[Eu[:, 0]] + V[Eu[:, 1]])/2; ne = np.where(rand[:, None], mid, mid*.75 + opp/8)
    deg = np.zeros(n); S = np.zeros_like(V); np.add.at(deg, Eu.ravel(), 1); np.add.at(S, Eu[:, 0], V[Eu[:, 1]]); np.add.at(S, Eu[:, 1], V[Eu[:, 0]]); b = np.where(deg == 3, 3/16, 3/(8*np.maximum(deg, 1))); P = V*(1 - deg*b)[:, None] + S*b[:, None]
    rb = np.unique(Eu[rand]); P[rb] = V[rb]; e = inv.reshape(3, m) + n; a, bb, c = T.T; x, y, z = e
    T2 = np.vstack([np.stack(q, 1) for q in ((a, x, z), (bb, y, x), (c, z, y), (x, y, z))]); return (np.vstack([P, ne]), T2, *[np.vstack([q, (q[Eu[:, 0]] + q[Eu[:, 1]])/2]) for q in A])

def hand(nm, id_, makro_, haut, roetung, links=False, nagel=None, form_=None, linie='#2a1512'):
    sp = dict(id=id_, makro=makro_, form=form_ or {}, farben=dict(haut=haut)); f = Figur(sp); n = f.names; ib = [i for i, x in enumerate(n) if x.startswith('mixamorig:RightHand') or x == 'mixamorig:RightForeArm']; J = f.J
    h, fa = J['mixamorig:RightHand'][0], J['mixamorig:RightForeArm'][0]; mk = J['mixamorig:RightHandMiddle1'][0]; zi, kl = J['mixamorig:RightHandIndex1'][0], J['mixamorig:RightHandPinky1'][0]
    Z = mk - h; Z /= np.linalg.norm(Z); X = zi - kl; X -= Z*(X @ Z); X /= np.linalg.norm(X); Y = np.cross(Z, X); R = np.stack([X, Y, Z]); mv = lambda P: ((P - h) @ R.T)*.1*(np.array([-1, 1, 1]) if links else 1)
    T = koerper(); W = f.W0[:, ib]; u = ((f.V - fa) @ (h - fa))/((h - fa) @ (h - fa)); ok = (W.sum(1) > .93) & (u > .68); T = T[ok[T].all(1)]
    I, inv = np.unique(T, return_inverse=True); T = inv.reshape(-1, 3); V = f.V[I]; W = W[I]; W = W/W.sum(1, keepdims=True); C = f.hautfarbe[I]
    # Roetung an Knoecheln, Fingerspitzen; Nagelplatten auf dem unterteilten Netz
    for _ in range(2): V, T, W, C = teile2(V, T, W, C)
    nn = normalen(V, T); rot = np.zeros(len(V)); names2 = [n[i] for i in ib]
    for fi in ('Index', 'Middle', 'Ring', 'Pinky'):
        for g, s, st in ((1, .10, .55), (2, .075, .45), (3, .06, .3)): c = J[f'mixamorig:RightHand{fi}{g}'][0]; rot = np.maximum(rot, np.exp(-(np.linalg.norm(V - c, axis=1)/s/1.6)**2)*st*(nn @ Y > .15))
    for fi in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'): c = J[f'mixamorig:RightHand{fi}3'][1]; rot = np.maximum(rot, np.exp(-(np.linalg.norm(V - c, axis=1)/.13)**2)*.45)
    C = C*(1 - rot[:, None]) + hexc(roetung)*rot[:, None]
    P0 = mv(V)*(np.array([-1, 1, 1]) if links else 1); obn = np.clip((nn @ Y - .1)/.5, 0, 1); beu = lambda x, z, rx, rz, d: (np.exp(-((P0[:, 0]-x)/rx)**2 - ((P0[:, 2]-z)/rz)**2)*obn*d)[:, None]*Y
    MM = {'wulst1': beu(.012, .052, .020, .022, .085) - beu(-.022, .06, .012, .02, .03), 'wulst2': beu(-.020, .045, .016, .026, .075) - beu(.02, .05, .012, .02, .03), 'wulst3': beu(.0, .022, .022, .014, .07)}
    out = [('hand', Teil(V, T, C, W, MM, nn), {'art': 'stoff', 'kante': 1, 'gid': 7})]; L = []; H = hexc(haut); c = hexc(nagel) if nagel else np.clip(H*[1.08, .94, .96] + [.09, .06, .075], 0, 1); e = np.clip(H*.35 + .65*np.array([.97, .95, .91]), 0, 1)
    for k, (Tn, Iv, q) in enumerate(nagelflaechen()):
        if k % 2 == 0: continue   # nur rechts
        t = nagelplatte(f.V[Iv], f.Nk[Iv], f.W[Iv], q, c, e)
        t.W = t.W[:, ib]; L.append(t)
    r = zusammen(L); out.append(('naegel', r, {'art': 'stoff', 'kante': .8}))
    # feine Falten ueber den Gelenken, auf dem Handruecken; Linien in der Hand
    SV, ST, SW = [], [], []; o = 0
    from scipy.spatial import cKDTree; tree = cKDTree(V)
    def strich(P, d):
        nonlocal o; P = kurve(P, 12); _, ii = tree.query(P); q = V[ii]; N = nn[ii]; P = P - N*(((P - q)*N).sum(1))[:, None] + N*.004; tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); s = np.cross(tg, N); w = d*np.sin(np.linspace(.12, np.pi - .12, 12))[:, None]
        SV.append(np.vstack([P - s*w, P + s*w])); SW.append(np.vstack([W[ii], W[ii]])); ST.extend([t for j in range(11) for t in ((o+j, o+j+1, o+12+j), (o+j+1, o+13+j, o+12+j))]); o += 24
    for fi in ('Index', 'Middle', 'Ring', 'Pinky'):
        for g in (2, 3):
            c0 = J[f'mixamorig:RightHand{fi}{g}'][0]; d = J[f'mixamorig:RightHand{fi}{g}'][1] - c0; d /= np.linalg.norm(d); S = np.cross(d, Y); S /= np.linalg.norm(S); b = .062 if g == 2 else .05
            for q in (-.028, .0, .026): strich([c0 + S*b*x + d*(q + .012*(1 - x*x)*np.sign(q or 1)) + Y*.10*(1 - .3*x*x) for x in (-1, -.5, 0, .5, 1)], .0045)
            strich([c0 + S*b*x*1.05 - Y*.12 for x in (-1, -.4, .4, 1)], .005)
    kj, zj = J['mixamorig:RightHandPinky1'][0], J['mixamorig:RightHandIndex1'][0]; q = lambda x, z: h + X*x*10 + Z*z*10 - Y*.4   # Handlinien
    r = Teil(np.vstack(SV), ST, np.tile(hexc(linie), (o, 1)), np.vstack(SW), N=np.tile(Y, (o, 1)), art='tusche'); out.append(('falten', r, {'art': 'tusche', 'kante': 0}))
    for _, t, _ in out:
        t.V = mv(t.V); t.M = {k: (q @ R.T)*.1 for k, q in t.M.items()}; t.N = (t.N @ R.T)*(np.array([-1, 1, 1]) if links else 1)
        if links: t.T = t.T[:, ::-1]
    G = rig(); order = ['mixamorig:RightForeArm']
    def lauf(x): order.append(x); [lauf(k) for k in sorted(G) if G[k]['parent'] == x]
    lauf('mixamorig:RightHand'); order = [x for x in order if x in names2]; bones = [(x, order.index(G[x]['parent']) if G[x]['parent'] in order else -1, mv(J[x][0])) for x in order]; pm = [names2.index(x) for x in order]
    for _, t, _ in out: t.W = t.W[:, pm]
    glb(AUS + nm + '.glb', out, bones, {'name': nm, 'gelenke': {x.split(':')[1]: [mv(J[x][0]).tolist(), mv(J[x][1]).tolist()] for x in order}}); print(nm, len(V), 'Handlaenge', np.linalg.norm(mv(J['mixamorig:RightHandMiddle3'][1])).round(3))


def teile():
    """Rohnetze des Trommlers: vier einzelne Finger mit Nagel (Wurzel 0, Spitze +Z, Nagel +Y, in Metern) und ein Ohr (aus dem Kopf geloest, liegt in XY, zeigt nach +Z, Hoehe 1)."""
    f = Figur(dict(id='dl.krueger', makro=dict(gender=.6, age=.75, muscle=.3, weight=.35, height=.5), form={}, farben=dict(haut='#ddd8cc'))); J = f.J; T0 = koerper(); aus = dict(finger=[]); r = lambda A, n=5: np.round(np.asarray(A, float), n).ravel().tolist()
    for fi in ('Index', 'Middle', 'Ring', 'Pinky'):
        ib = [f.names.index(f'mixamorig:RightHand{fi}{g}') for g in (1, 2, 3)]; a = J[f'mixamorig:RightHand{fi}1'][0]; b = J[f'mixamorig:RightHand{fi}3'][1]; g2, g3 = J[f'mixamorig:RightHand{fi}2'][0], J[f'mixamorig:RightHand{fi}3'][0]; Z = b - a; L = np.linalg.norm(Z); Z /= L
        h = J['mixamorig:RightHand'][0]; mk = J['mixamorig:RightHandMiddle1'][0]; X = J['mixamorig:RightHandIndex1'][0] - J['mixamorig:RightHandPinky1'][0]; X -= Z*(X @ Z); X /= np.linalg.norm(X); Y = np.cross(Z, X); R = np.stack([X, Y, Z])
        w = f.W0[:, ib].sum(1); u = (f.V - a) @ Z; ok = (w > .55) & (u > .0*L); T = T0[ok[T0].all(1)]; I, inv = np.unique(T, return_inverse=True); T = inv.reshape(-1, 3); V = f.V[I]
        # Knochenlinie gerade ziehen: Querversatz der Achse je Hoehe abziehen
        def gerade(P):
            q = (P - a) @ R.T; K = np.array([(p - a) @ R.T for p in (a, g2, g3, b)]); q[:, 0] -= np.interp(q[:, 2], K[:, 2], K[:, 0]); q[:, 1] -= np.interp(q[:, 2], K[:, 2], K[:, 1]); return q*.1
        E = dict(L=L*.1, g=[float((g2 - a) @ Z*.1), float((g3 - a) @ Z*.1)]); V1, T1 = V, T
        for st in (1, 2):
            V1, T1 = teile2(V1, T1); E[f'V{st}'] = r(gerade(V1)); E[f'T{st}'] = T1.ravel().tolist()
        best = None
        for k, (Tn, Iv, q) in enumerate(nagelflaechen()):
            c = f.V[Iv].mean(0); d = np.linalg.norm(c - b)
            if best is None or d < best[0]: best = (d, Iv, q)
        t = nagelplatte(f.V[best[1]], f.Nk[best[1]], f.W[best[1]], best[2], np.array([1., 1, 1]), np.array([.7, .7, .7])); E['VN'] = r(gerade(t.V)); E['TN'] = np.asarray(t.T).ravel().tolist(); E['CN'] = r(np.asarray(t.C)[:, 0], 2); aus['finger'].append(E); print(fi, len(V), len(V1), 'Laenge', round(L*.1, 4), 'Nagel', len(t.V), round(best[0], 3))
    import gesicht
    g = Figur(dict(id='x', makro=dict(gender=.5, age=.8, muscle=.4, weight=.4, height=.5), form=gesicht.form(ohr=[('gross', .8), ('lang', .5)]), farben=dict(haut='#ddd8cc'))); g0 = Figur(dict(id='x', makro=dict(gender=.5, age=.8, muscle=.4, weight=.4, height=.5), form={}, farben=dict(haut='#ddd8cc')))
    m = (np.linalg.norm(g.V - g0.V, axis=1) > .004) & (g.V[:, 0] > 0); T = T0[m[T0].all(1)]; I, inv = np.unique(T, return_inverse=True); T = inv.reshape(-1, 3); V = g.V[I]; E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); eu, n = np.unique(E, axis=0, return_counts=True); rand = np.unique(eu[n == 1])
    for _ in range(2): V, T = teile2(V, T)
    c = V[rand].mean(0); q = V[rand] - c; ax = np.linalg.svd(q)[2][2]; ax *= np.sign(ax[0]); Up = np.array([0, 1., 0]); Up -= ax*(Up @ ax); Up /= np.linalg.norm(Up); X = np.cross(Up, ax); P = (V - c) @ np.stack([X, Up, ax]).T; h = np.ptp(P[:, 1]); P /= h; print('Ohr', len(P), len(rand), 'Rand', np.ptp(P, 0).round(2))
    aus['ohr'] = dict(V=r(P, 4), T=T.ravel().tolist(), rand=rand.tolist()); json.dump(aus, open(AUS + 'teile.json', 'w'), separators=(',', ':'))

FRAU = dict(gender=0, age=.42, muscle=.45, weight=.45, height=.2)
ALLE = dict(du=du, krueger=krueger, hand=lambda: hand('hand', 'dl.du', FRAU, '#ecc3a2', '#dc8a72'), handl=lambda: hand('handl', 'dl.du', FRAU, '#ecc3a2', '#dc8a72', links=True), teile=teile, grund=grund)
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x]()
