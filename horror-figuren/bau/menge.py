"""Figur fuer "Menge: null": Du (Anfang zwanzig, sehr gross, tiefbraune Haut, eng am Kopf geflochtene Zoepfchen, dunkelgrauer Kapuzenpullover, neue orange Weste, Headset am rechten Ohr).
Aufruf: MH_DATA=<ordner> python3 bau/menge.py  ->  web/modelle/me-du.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
from alle import kapuze
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/me-')
HAUT = '#7d4e34'
koepfe.KOEPFE['menge.du'] = koepfe.k(dict(kopf=[('lang', .42), ('eckig', .30)], kiefer=[('breit', .70), ('kurz', .15)], augen=[('gross', .62), ('mandel', .60)], nase=[('breit', .62), ('gerade', .25)], mund=[('voll', .85), ('herz', .3)], ohr=[('klein', .35), ('anliegend', .35)], stirn=[('hoch', .10)], wange=[('hoch', .45)], koerper=[('langbeinig', .8), ('schmal', .55)]),
    dict(jung=1, lidform='mandel', form='gerade', brauen=0, braue='#120c0b', nase='breit', wimpern=0, unter=0, ecken=0, kinn=0, ringe=0, falten=0), dict(haut=HAUT, lippe='#6e3a35', wange='#8c5338', ringstark=0, nagel='#b98a72'), augen=dict(rp=.15, ri=.42, iris='#2f1a0e'))

def netzrohr(P, r, n=10, zu=True):
    """Rohr durch Punkte P, Radius r (Zahl oder Liste)"""
    P = np.asarray(P, float); m = len(P); r = np.broadcast_to(r, (m,)); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); up = np.array([0, 0, 1.]) if abs(t[0][2]) < .8 else np.array([0, 1., 0]); V = []; T = []
    for i in range(m):
        s = np.cross(up, t[i]); s /= np.linalg.norm(s); up = np.cross(t[i], s)
        for k in range(n): a = 2*np.pi*k/n; V.append(P[i] + (s*np.cos(a) + up*np.sin(a))*r[i])
    for i in range(m - 1):
        for k in range(n): a, b = i*n + k, i*n + (k + 1) % n; T += [(a, b, a + n), (b, b + n, a + n)]
    if zu:
        for i, d in ((0, -1), (m - 1, 1)): V.append(P[i] + t[i]*r[i]*.35*d); c = len(V) - 1; T += [((c, i*n + (k + 1) % n, i*n + k) if d < 0 else (c, i*n + k, i*n + (k + 1) % n)) for k in range(n)]
    return np.array(V), np.array(T)

def aussen(V, T, c):
    f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return T if (f*(V[T].mean(1) - c)).sum() > 0 else T[:, ::-1]

def zoepfchen(f, farbe='#17110f'):
    """Eng anliegend geflochtene Reihen von der Stirn bis in den Nacken, Kopfhaut dazwischen nur wenig heller"""
    f.kf = K = Kopfform(f.V, f.J, f.kopf*f.masst()); D = np.radians; S = K.skal
    def pt(l, p, off):
        d = np.array([np.sin(l), np.cos(l)*np.sin(p), np.cos(l)*np.cos(p)]); a = np.arctan2(d[0], d[2]) % (2*np.pi); e = np.arcsin(np.clip(d[1], -1, 1)); return K.p(a, e, off), d
    A = lambda l: 43 + 9*np.cos(l*2.4)*(-1) + 26*np.clip((abs(l) - .62)/.4, 0, 1)**1.4 + 9    # Haaransatz
    E_ = lambda l: 217 - 30*(abs(l)/1.12)**2
    lm = D(63); n, m = 60, 60; V = []; C = []; kh = hexc('#4a2f22'); hr = hexc(farbe)
    for i in range(n + 1):
        l = -lm*1.07 + 2*lm*1.07*i/n
        for j in range(m + 1):
            q = j/m; p = D(A(l) - 1.5 + (E_(l) - A(l) + 3)*q); rand = min(1, min(i, n - i)/2.5, min(j, m - j)/2.5); V.append(pt(l, p, -.02 + .05*rand)[0]); C.append(kh)
    T = [t for i in range(n) for j in range(m) for t in ((i*(m+1)+j, (i+1)*(m+1)+j, i*(m+1)+j+1), (i*(m+1)+j+1, (i+1)*(m+1)+j, (i+1)*(m+1)+j+1))]; V = np.array(V); T = aussen(V, np.array(T), K.c)
    f.dazu('haare', Teil(V, T, np.array(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.35))
    # Perlen = Glieder des Zopfs, abwechselnd links/rechts gekippt
    VV = []; TT = []; CC = []; o = 0; R = 10
    su, sv = 9, 7; G = [(np.sin(np.pi*b/sv)*np.cos(2*np.pi*a/su), np.sin(np.pi*b/sv)*np.sin(2*np.pi*a/su), np.cos(np.pi*b/sv)) for b in range(sv + 1) for a in range(su)]; G = np.array(G)
    GT = [t for b in range(sv) for a in range(su) for t in ((b*su+a, b*su+(a+1) % su, (b+1)*su+a), (b*su+(a+1) % su, (b+1)*su+(a+1) % su, (b+1)*su+a))]
    for k in range(R):
        l = -lm + 2*lm*k/(R - 1); p0, p1 = D(A(l)), D(E_(l)); weg = [pt(l, p, .03)[0] for p in np.linspace(p0, p1, 80)]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(weg, axis=0), axis=1))]; N = int(L[-1]/(.115*S))
        for i in range(N + 1):
            u = np.interp(L[-1]*i/N, L, np.linspace(p0, p1, 80)); c, d = pt(l, u, .035); c2, _ = pt(l, u + .03, .035); t = c2 - c; t /= np.linalg.norm(t); d = d - t*(d @ t); d /= np.linalg.norm(d); s = np.cross(d, t); sg = 1 if i % 2 else -1
            br = (.088 if i else .06)*S*(1 - .25*(i/N)**3); ax = t*.86 + s*sg*.5; ax /= np.linalg.norm(ax); q = np.cross(d, ax); P = c + s*sg*.028*S + G[:, 2:3]*ax*.105*S + G[:, 0:1]*q*br*.80 + G[:, 1:2]*d*br*.85
            VV.append(P); TT += [(a + o, b + o, e + o) for a, b, e in GT]; h = .75 + .55*np.clip(G[:, 1], 0, 1); CC.append(hr*h[:, None]*(1.12 if sg > 0 else .95)); o += len(G)
        # kurze Spitze im Nacken
    V = np.vstack(VV); T = np.array(TT); F0 = np.cross(V[T[:len(GT), 1]] - V[T[:len(GT), 0]], V[T[:len(GT), 2]] - V[T[:len(GT), 0]]); T = T if (F0*(V[T[:len(GT)]].mean(1) - VV[0].mean(0))).sum() > 0 else T[:, ::-1]
    f.dazu('zoepfe', Teil(V, T, np.clip(np.vstack(CC), 0, 1), np.tile(f.nur('Head'), (len(V), 1)), kante=.30)); return f

def headset(f):
    """Buegel ueber dem Kopf, Muschel rechts (-x), Mikrobuegel zum Mundwinkel, links nur ein kleines Polster"""
    K = f.kf; S = K.skal; D = np.radians; W = 'Head'; B = koerper(); hy = K.auge[1]
    ohr = f.V[np.unique(B)]; ohr = ohr[(ohr[:, 0] < -.5*S) & (abs(ohr[:, 1] - hy) < .55*S) & (ohr[:, 2] < K.auge[2] - .4*S)]; x0 = np.quantile(ohr[:, 0], .004); sp = ohr[ohr[:, 0] < x0 + .16*S]; c = np.array([x0, sp[:, 1].mean(), sp[:, 2].mean()]); print('Ohr rechts', c.round(2), 'Auge', K.auge.round(2))
    sw, gr, ro = '#23262c', '#3d424c', '#e4622a'
    def scheibe(p, prof, farbe, sx=-1):   # prof: (Radius, Abstand nach aussen)
        n = 32; V = []; T = []
        for r, h in prof:
            for k in range(n): a = 2*np.pi*k/n; V.append(p + np.array([sx*h, r*np.cos(a)*1.16, r*np.sin(a)]))
        m = len(prof); T = [t for i in range(m - 1) for k in range(n) for t in ((i*n+k, i*n+(k+1) % n, (i+1)*n+k), (i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k))]; V = np.array(V)
        return V, aussen(V, np.array(T), p + np.array([sx*.02, 0, 0])), np.tile(hexc(farbe), (len(V), 1))
    r = .40*S; f.an(W, scheibe(c, [(r*.55, -.20*S), (r*.95, -.20*S), (r*1.06, -.12*S), (r*1.06, .02*S), (r*.95, .08*S), (r*.5, .09*S)], '#15161a'), name='hoerer')      # Polster
    f.an(W, scheibe(c, [(r*.90, .05*S), (r*.92, .16*S), (r*.80, .22*S), (r*.60, .235*S), (.0001, .235*S)], gr), name='hoerer'); f.an(W, scheibe(c, [(r*.34, .22*S), (r*.34, .262*S), (r*.28, .275*S), (.0001, .275*S)], ro), name='hoerer', kante=.6)
    # Buegel ueber den Scheitel: Kopfbogen von rechts nach links
    P = [c + [-.13*S, .30*S, 0]]; E1 = []
    for g in np.linspace(24, 156, 34):
        a = D(270) if g < 90 else D(90); e = D(g if g < 90 else 180 - g); d = K.richt(a, e); q = K.c + d*(K.r(a, e) + (.20 if g < 90 else .20 - .06*min(1, (g - 90)/40))*S); q[2] += (c[2] - K.c[2])*(1 - np.sin(D(g)))*.8; E1.append(q)
    P += E1; e2 = E1[-1]; P = np.array(P); 
    for _ in range(6): P[1:-1] = .5*P[1:-1] + .25*(P[:-2] + P[2:])
    n = len(P); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); Z = np.tile([0, 0, 1.], (n, 1)); Z -= t*(Z*t).sum(1, keepdims=True); Z /= np.linalg.norm(Z, axis=1, keepdims=True); N = np.cross(t, Z); N *= np.sign((N*(P - K.c)).sum(1))[:, None]
    pr = [(-.10, 0), (-.095, .035), (-.05, .05), (.05, .05), (.095, .035), (.10, 0), (.09, -.03), (-.09, -.03)]; V = np.array([P[i] + Z[i]*x*S + N[i]*h*S for i in range(n) for x, h in pr]); m = len(pr); T = np.array([t_ for i in range(n - 1) for k in range(m) for t_ in ((i*m+k, i*m+(k+1) % m, (i+1)*m+k), (i*m+(k+1) % m, (i+1)*m+(k+1) % m, (i+1)*m+k))]); f.an(W, (V, aussen(V, T, K.c), np.tile(hexc(sw), (len(V), 1))), name='buegel')
    p = P[-1] + [-.03*S, -.04*S, 0]; f.an(W, scheibe(p, [(.0001, -.10*S), (.15*S, -.10*S), (.17*S, -.04*S), (.17*S, .02*S), (.10*S, .06*S), (.0001, .065*S)], sw, sx=1), name='hoerer')
    # Mikrobuegel
    lp = f.V[np.unique(B)]; mund = np.array([0, K.auge[1] - .86*S, lp[(abs(lp[:, 0]) < .1*S) & (abs(lp[:, 1] - K.auge[1] + .86*S) < .08*S)][:, 2].max()]); a = c + [-.17*S, -.18*S, .22*S]; e = mund + [-.50*S, -.15*S, -.02*S]; M_ = kurve(np.array([a, a + [-.03*S, -.34*S, .30*S], (a + e)/2 + [-.18*S, -.16*S, .08*S], e]), 22); V, T = netzrohr(M_, .034*S); f.an(W, (V, T, np.tile(hexc(sw), (len(V), 1))), name='mikro', kante=.7)
    d = M_[-1] - M_[-3]; d /= np.linalg.norm(d); Q = np.array([M_[-1] + d*x*S for x in np.linspace(-.02, .24, 9)]); V, T = netzrohr(Q, np.array([.05, .08, .092, .095, .095, .095, .09, .075, .04])*S, 14); f.an(W, (V, T, np.tile(hexc('#101114'), (len(V), 1))), name='mikro'); f.ohrmitte = c; return f

def fein(t, n=2, rand=30):
    """Netz unterteilen, Raender glatt ziehen"""
    V, T, W, C = t.V, np.asarray(t.T), t.W, t.C
    for _ in range(n):
        E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, inv = np.unique(E, axis=0, return_inverse=True); inv = inv.ravel().reshape(3, -1) + len(V); a, b, c = T.T; x, y, z = inv; T = np.vstack([np.stack(q, 1) for q in ((a, x, z), (b, y, x), (c, z, y), (x, y, z))]); V, W, C = [np.vstack([q, (q[Eu[:, 0]] + q[Eu[:, 1]])/2]) for q in (V, W, C)]
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, k = np.unique(E, axis=0, return_counts=True); R = Eu[k == 1]; deg = np.zeros(len(V)); np.add.at(deg, R.ravel(), 1); rb = deg > 0; V0 = V.copy()
    for _ in range(rand): A = np.zeros_like(V); np.add.at(A, R[:, 0], V[R[:, 1]]); np.add.at(A, R[:, 1], V[R[:, 0]]); V[rb] = .5*V[rb] + .5*A[rb]/deg[rb][:, None]
    dg = np.zeros(len(V)); np.add.at(dg, Eu.ravel(), 1)
    for _ in range(8): A = np.zeros_like(V); np.add.at(A, Eu[:, 0], V[Eu[:, 1]]); np.add.at(A, Eu[:, 1], V[Eu[:, 0]]); q = .5*V + .5*A/dg[:, None]; V[~rb] = q[~rb]
    N = normalen(V, T); return Teil(V, T, C, W, kante=t.kante, N=N) if False else Teil(V, T, C, W, kante=t.kante)

def saumzug(t, h, mz):
    """unterer Rand: rundum gleiche Hoehe, faellt locker ueber den Pulloversaum"""
    V = t.V; T = t.T; E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, k = np.unique(E, axis=0, return_counts=True); r = np.unique(Eu[k == 1]); r = r[V[r, 1] < h + .8]; az = np.arctan2(V[:, 0], V[:, 2] - mz); o = np.argsort(az[r]); a = az[r][o]; y = V[r, 1][o]; a = np.r_[a - 2*np.pi, a, a + 2*np.pi]; y = np.r_[y, y, y]; yu = np.interp(az, a, y); H = h + 1.0
    m = V[:, 1] < H; u = np.clip((H - V[:, 1])/(H - yu), 0, 1)*m; V[:, 1] = np.where(m, H - u*1.62, V[:, 1]); g = u[:, None]*np.stack([V[:, 0], 0*u, V[:, 2] - mz], 1); V += g*.10

def weste(f):
    h = f.g('Hips')[1]; o = f.g('Neck')[1]; mz = f.g('Spine1')[2]
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', ab=.55) & (V[:, 1] > h - .35) & (V[:, 1] < o - .02) & (abs(V[:, 0]) < 1.95) & ~((V[:, 2] > mz) & (abs(V[:, 0]) < .62*np.clip((V[:, 1] - (o - 1.5))/1.4, 0, 1))), lambda P: .32 + .10*np.clip((h + .9 - P[:, 1])/1., 0, 1) + .12*np.clip((abs(P[:, 0]) - 1.2)/.4, 0, 1)*(P[:, 1] > h + 2.8), '#ff5a12', glatt=5, falten=.02, weg=False); L = f.teile['kleidung']; L[-1] = t = fein(L[-1]); saumzug(t, h, mz); b = f.V[:, 1].min(); print('Weste Netz', len(L) - 1, 'Hueft', h, 'Hals', o, 'mz', mz); return f

def brauen(f, farbe='#130c0a'):
    """Brauen aus einzelnen Haaren: innen aufrecht, aussen liegend, beide Seiten verschieden; darunter ein weicher Schatten"""
    S = f.st; z = np.random.default_rng(12)
    for sg, dy, br in ((1, .008, .072), (-1, -.004, .066)):
        K = np.array([(.095, 7.535), (.20, 7.562), (.33, 7.580), (.43, 7.560), (.515, 7.520)]); K[:, 1] += dy; bx = lambda t: np.array([np.interp(t, np.linspace(0, 1, 5), K[:, i]) for i in (0, 1)])
        S.strich([(sg*x, y) for x, y in K[:4]], .040, '#51301f', 18, 'mitte', heben=.004)
        for i in range(84):
            t = z.uniform(0, 1); w = br*np.interp(t, [0, .12, .6, 1], [.62, 1, .85, .25]); p = bx(t) + [0, z.uniform(-.5, .42)*w]; a = np.radians(np.interp(t, [0, .15, .45, .8, 1], [78, 58, 30, 4, -22]) + z.uniform(-13, 13)); l = z.uniform(.050, .082)*np.interp(t, [0, .2, 1], [.75, 1, .85]); d = np.array([np.cos(a), np.sin(a)]); q = np.array([np.cos(a - .5), np.sin(a - .5)]); P = [p, p + d*l*.5, p + d*l*.5 + q*l*.5]
            S.strich([(sg*x, y) for x, y in P], z.uniform(.009, .014), farbe if z.uniform() < .75 else '#3a241a', 5, 'ende', heben=.013)
    # untere Lidkante, Wimpern
    S.strich([(.205, 7.224), (.30, 7.203), (.40, 7.212), (.475, 7.25)], .010, '#2a1812', 18, 'mitte', True)
    S.strich([(.47, 7.332), (.505, 7.338), (.535, 7.350)], .012, '#0b090c', 5, 'ende', True)
    return f

def du():
    f = Figur(dict(id='menge.du', name='Du (Menge null)', kopf=1.0, makro=dict(gender=1, age=.42, muscle=.44, weight=.40, height=.58, african=.9), farben=dict(ringstark=0)))
    brauen(f.striche_gesicht()).augen(weiss='#f5f1ea').mund(zahn='#f6f2e8'); zoepfchen(f); headset(f)
    f.kleid('toigo_wool_pants', ['#23252b']).kleid('shoes01', ['#2e2b2b', '#c9c4b8']).kleid('toigo_fisherman_sweater', ['#4a4e58'], lift=.10, falten=.05); weste(f); kapuze(f, '#434751', '#2b2e35', unten=True); f.fertig(AUS + 'du.glb')
if __name__ == '__main__': du()
