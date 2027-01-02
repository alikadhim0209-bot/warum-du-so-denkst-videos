"""Figur fuer "Ferienwohnung, 2:10 Uhr" (Horror Stories): DU, Frau, 31, zaehlt Zugvoegel. Alle Kleidung aus der Koerperflaeche, keine Kleiderpakete noetig.
Aufruf: MH_DATA=<ordner> python3 bau/ferienwohnung.py  ->  web/modelle/fw-du.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from gondel import jacke
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/fw-')
LILA = '#7b2fc0'
K['ferien.du'] = k(dict(kopf=[('oval', .70)], kiefer=[('spitz', .35), ('kantig', .10)], augen=[('gross', .75), ('mandel', .35)], nase=[('kurz', .25), ('breit', .16)], mund=[('normal', .9), ('voll', .18)], ohr=('klein', .5), wange=('hoch', .45), koerper=[('langbeinig', .35)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.046, braue='#120d0c', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#8d5f45', lippe='#83484a', wange='#9d5a44', wangestark=.16, rosig=.5, nagel='#c39d8a'), augen=dict(rp=.18, ri=.50, iris='#2c1a11'))
def locken(f, farbe='#17110f', n=300, seed=4):   # dichte kurze Locken: glatte Haube darunter, darauf versetzte Korkenzieher-Ringe
    from anruf110 import glatt
    linie = [(0, 27), (25, 26), (42, 22), (54, 13), (63, 1), (70, -9), (82, -13), (92, -8), (102, -8), (112, -16), (130, -28), (180, -34)]
    f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    glatt(f, farbe, linie, .16); Kf = f.kf; rng = np.random.default_rng(seed); X, Y = zip(*linie); V = []; T = []; C = []; c0 = hexc(farbe); o = 0; P = []
    for i in range(n*3):
        z = 1 - (i + .5)/(n*3)*1.66; e = np.degrees(np.arcsin(np.clip(z, -1, 1))); a = i*2.39996; d = abs((np.degrees(a) + 180) % 360 - 180)
        if e < np.interp(d, X, Y) + 1.5: continue
        P.append((a, np.radians(e)))
    for a, e in P:
        a += rng.normal(0, .03); e += rng.normal(0, .02); r = rng.uniform(.12, .175); W = rng.uniform(1.3, 1.9); ph = rng.uniform(0, 7); off = rng.uniform(.16, .36); c = Kf.p(a, e, off); nr = Kf.richt(a, e); u = np.cross(nr, [0, 1., .2]); u /= np.linalg.norm(u) + 1e-9; w = np.cross(nr, u); m = 20; s = 6; R = []
        for j in range(m + 1):
            b = ph + j/m*W*2*np.pi; h = (j/m - .5)*.12; ra = r*(1 - .22*j/m); R.append(c + (u*np.cos(b) + w*np.sin(b))*ra*.92 + nr*(h + .07) + np.array([0, -.03*j/m, 0]))
        R = np.array(R); t = np.gradient(R, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); q = nr - t*(t @ nr)[:, None]; q /= np.linalg.norm(q, axis=1, keepdims=True) + 1e-9; b2 = np.cross(t, q); hell = rng.uniform(1.0, 2.6)
        for j in range(m + 1):
            d_ = .044*np.sin(np.pi*min(1, max(0, (j + .8)/(m + 1.6))))**.5
            for g_ in range(s): x = 2*np.pi*g_/s; V.append(R[j] + (q[j]*np.cos(x) + b2[j]*np.sin(x))*d_); C.append(np.clip(c0*hell*(1 + .5*np.cos(x)), 0, 1))
        for j in range(m):
            for g_ in range(s): p, q_ = o + j*s + g_, o + j*s + (g_ + 1) % s; T += [(p, q_, p + s), (q_, q_ + s, p + s)]
        o += (m + 1)*s
    f.dazu('haare', Teil(np.array(V), np.array(T), np.array(C), np.tile(f.nur('Head'), (len(V), 1)), art='stoff', kante=.30))
def mund(f):   # Zaehne und Zunge aus dem Grundkoerper selbst: dunkel gehalten, folgen dem Kiefer
    B, _, F, _, G = base(); T = dreiecke(F); g = np.array([G[i] for i, q in enumerate(F) for _ in range(len(q) - 2)])
    for n, c in (('helper-upper-teeth', '#241816'), ('helper-lower-teeth', '#1e1412'), ('helper-tongue', '#3c161b')):
        t = T[g == n]
        if not len(t): continue
        u, inv = np.unique(t, return_inverse=True); f.dazu('mund', Teil(f.V[u], inv.reshape(-1, 3), hexc(c), f.W[u], M={k_: m_[u] for k_, m_ in f.M.items() if np.abs(m_[u]).max() > 1e-5}, art='stoff', kante=0.))
def glaette(f, t, lo, hi, n=150):   # Brust und Bauch der Jacke faltenfrei: Stoff spannt darueber, keine Mulden
    P = t.V; T = t.T; E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); deg = np.zeros(len(P)); np.add.at(deg, E.ravel(), 1); arm = t.W[:, [i for i, q in enumerate(f.kn) if re.search('Arm|Hand', q)]].sum(1); w = np.clip((P[:, 1] - lo)/.5, 0, 1)*np.clip((hi - P[:, 1])/.4, 0, 1)*np.clip(1 - arm*1.05, 0, 1); w = w[:, None]; Z = P[:, 2].copy()
    for _ in range(n): A = np.zeros_like(P); np.add.at(A, E[:, 0], P[E[:, 1]]); np.add.at(A, E[:, 1], P[E[:, 0]]); P = P*(1 - .6*w) + .6*w*A/np.maximum(deg, 1)[:, None]
    N = normalen(P, T); P = P + N*.16*w; t.V = P; t.N = normalen(P, T)
def gerade(f, t, fest=.95):   # Jacke faellt von der Brust gerade nach unten: keine eingeschnuerte Taille, keine Falte unter der Brust
    P = t.V; hy, ny = f.g('Hips')[1], f.g('Neck')[1]; arm = t.W[:, [i for i, q in enumerate(f.kn) if re.search('Arm|Hand|Shoulder', q)]].sum(1); ru = np.clip((.45 - arm)/.3, 0, 1); cz = np.median(P[(arm < .1) & (abs(P[:, 1] - hy - 1) < .6), 2]); x, z = P[:, 0], P[:, 2] - cz; a = np.arctan2(x, z); r = np.hypot(x, z); n = 48; b = ((a + np.pi)/(2*np.pi)*n).astype(int) % n; R = np.zeros(n); oben = ny - 1.35
    q0 = (ru > .5) & (P[:, 1] < oben) & (P[:, 1] > hy + .9)
    for i in range(n): q = q0 & (b == i); R[i] = np.percentile(r[q], 92) if q.any() else 0
    for _ in range(3): R = np.maximum(R, .97*(np.roll(R, 1) + np.roll(R, -1))/2)
    for _ in range(5): R = (np.roll(R, 1) + 2*R + np.roll(R, -1))/4
    u = (a + np.pi)/(2*np.pi)*n - .5; i0 = np.floor(u).astype(int); fr = u - i0; Z = (R[i0 % n]*(1 - fr) + R[(i0 + 1) % n]*fr)*fest; k = np.clip((oben - P[:, 1])/.9, 0, 1); k = k*k*(3 - 2*k)*ru; neu = r + (np.maximum(r, Z) - r)*k; P[:, 0] = x*neu/np.maximum(r, 1e-6); P[:, 2] = cz + z*neu/np.maximum(r, 1e-6); t.N = normalen(P, t.T)
def reissverschluss(f, y0, y1):   # durchgehend, haengt an denselben Knochen wie die Jacke darunter
    Q = [(t.V, t.W) for n in ('kleidung', 'kragen') for t in f.teile[n]]; V = np.vstack([q[0] for q in Q]); W = np.vstack([q[1] for q in Q]); P = []; G = []
    for y in np.arange(y0, y1, -.12):
        k = (abs(V[:, 0]) < .22) & (abs(V[:, 1] - y) < .20) & (V[:, 2] > 0)
        if k.any(): i = np.flatnonzero(k)[V[k, 2].argmax()]; P.append([0, y, V[i, 2] + .012]); G.append(W[i])
    P = np.array(P); G = np.array(G)
    for _ in range(4): P[1:-1] = (P[:-2] + 2*P[1:-1] + P[2:])/4; G[1:-1] = (G[:-2] + 2*G[1:-1] + G[2:])/4
    for r, off, c in ((.052, 0, '#3d1763'), (.020, .045, '#c4c8d0')):
        a = np.arange(8)*np.pi/4; n = len(P); V2 = np.array([p + [np.cos(b)*r, 0, np.sin(b)*r*.8 + off] for p in P for b in a]); T = [t for i in range(n - 1) for j in range(8) for p, q in [(i*8 + j, i*8 + (j + 1) % 8)] for t in ((p, p + 8, q), (q, p + 8, q + 8))]; q = Teil(V2, T, hexc(c), np.repeat(G, 8, 0), kante=.4)
        if ((q.N*(V2 - np.repeat(P, 8, 0))).sum(1)).mean() < 0: q = Teil(V2, np.array(T)[:, ::-1], hexc(c), np.repeat(G, 8, 0), kante=.4)
        f.dazu('kleidung', q)
def stehkragen(f, farbe, h=.46):   # Stehkragen, der dem Hals folgt: Abstand ueberall gleich, vorn wie hinten zu, unten tief in der Jacke
    c = f.g('Neck'); m = f.masst(); n = 56; X = f.W[:, [i for i, q in enumerate(f.kn) if re.search('Arm|Hand', q)]].sum(1) < .2; P = f.V[X] - c; a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]); ringe = []
    for y in (-.42, -.22, -.02, .16, .30):
        R = np.zeros(n)
        for i in range(n):
            w = np.radians(360*i/n); d = np.abs((a - w + np.pi) % (2*np.pi) - np.pi); q = (d < .14) & (np.abs(P[:, 1] - y) < .14) & (r < 1.0); R[i] = r[q].max() if q.any() else 0
        R[R == 0] = np.median(R[R > 0]); R = np.minimum(R, .82)
        for _ in range(6): R = (np.roll(R, 1) + 2*R + np.roll(R, -1))/4
        ringe.append(R)
    M = np.maximum(ringe[3], ringe[4]); M = np.maximum(M, ringe[2]*.93); vo = np.cos(2*np.pi*np.arange(n)/n); vo = np.where(vo > 0, 1., .75)*np.abs(vo)**.6; ab = [(-.50 + .20*(1 - vo), M*(1.78 - .90*vo) + .10 - .10*vo), (-.26 + .17*(1 - vo), M*(1.42 - .44*vo) + .10 - .04*vo), (-.08 + .11*(1 - vo), M*(1.14 - .08*vo) + .09), (.10, M + .085), (h*.86, M + .075), (h, M + .055), (h*.97, M + .015), (.05, M + .01)]; V = []; T = []; k_ = len(ab)
    for i in range(n):
        w = np.radians(360*i/n); v = (1 + np.cos(w))/2
        for j, (y, R) in enumerate(ab): y = np.broadcast_to(y, n)[i]; V.append(c + np.array([np.sin(w)*R[i], y - (.10*v if j > 2 else 0), np.cos(w)*R[i]]))
    for i in range(n):
        for j in range(k_ - 1): a_, b_ = i*k_ + j, ((i + 1) % n)*k_ + j; T += [(a_, b_, a_ + 1), (a_ + 1, b_, b_ + 1)]
    f.dazu('kragen', Teil(np.array(V), T, hexc(farbe), np.tile(f.nur('Spine2')*.55 + f.nur('Neck')*.45, (len(V), 1)), kante=.5)); print('Hals', M.min().round(2), M.max().round(2), 'masst', m)
def du():
    f = Figur(dict(id='ferien.du', name='Du', kopf=1.05, makro=dict(gender=0, age=.47, muscle=.52, weight=.38, height=.58, african=.55), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f3efe9', licht=.12); mund(f); locken(f)
    ny, hy = f.g('Neck')[1], f.g('Hips')[1]; be = region(f, 'Hips', 'UpLeg', 'Leg', ab=.45); fy = f.g('LeftFoot')[1]
    f.huelle(lambda V: be & (V[:, 1] > fy + .25) & (V[:, 1] < hy + .95), lambda P: .10 + .05*np.clip((hy - P[:, 1])/3, 0, 1), '#2b303b', falten=.030, glatt=5)
    jacke(f, LILA, .25); glaette(f, f.teile['kleidung'][-1], hy + .5, ny - .95); gerade(f, f.teile['kleidung'][-1]); hs = region(f, 'Neck', 'Shoulder', 'Spine2', ab=.5); f.huelle(lambda V: hs & (V[:, 1] > ny - .95) & (V[:, 1] < ny + .10), .20, LILA, glatt=3, kante=.3); f.teile['kragen'].pop(); stehkragen(f, LILA); reissverschluss(f, ny + .34, hy - .58); f.fertig(AUS + 'du.glb')
K['ferien.mann'] = k(dict(kopf=[('lang', .4), ('eckig', .3)], kiefer=[('breit', .3)], augen=[('mittel', .6)], nase=[('gross', .3)], mund=[('normal', .8)], ohr=('gross', .3), koerper=[('v', .3)]), dict(schoen=1, form='gerade', brauen=.06, braue='#8b8784', nase='fluegel', falten=1, ecken=0, kinn=0), dict(haut='#c79f86', lippe='#92645a'), augen=dict(rp=.14, ri=.4, iris='#55645f'))
def mann():   # Vermieter, etwa 60: Regenjacke mit Kapuze im Nacken, man sieht ihn nur im Gegenlicht
    f = Figur(dict(id='ferien.mann', name='Mann', kopf=1.03, makro=dict(gender=1, age=.74, muscle=.5, weight=.5, height=.60), farben=dict(ringstark=0))); f.striche_gesicht().augen(weiss='#ece8e2', licht=.08); mund(f); f.haar(dict(weich=1, stirn=36, pony=32, seite=-6, hinten=-24, dicke=.08, farbe='#a5a3a0', reihen=3, breite=9, wild=.5, kante=.4)); hy, ny = f.g('Hips')[1], f.g('Neck')[1]; be = region(f, 'Hips', 'UpLeg', 'Leg', 'Foot', 'Toe', ab=.45)
    f.huelle(lambda V: be & (V[:, 1] < hy + .95), .16, '#23282c', falten=.03, glatt=5); jacke(f, '#3d4f45', .34); f.teile['kragen'].pop(); hs = region(f, 'Neck', 'Shoulder', 'Spine2', ab=.5); f.huelle(lambda V: hs & (V[:, 1] > ny - .95) & (V[:, 1] < ny + .10), .28, '#3d4f45', glatt=3, weg=False); kragenring(f, '#33443b', .75, 8, .62, 1.05); f.fertig(AUS + 'mann.glb')
FN = dict(du=du, mann=mann)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n)
