"""Figuren fuer "Zähl rückwärts. Aber sag NICHT die Drei!" (Horror Stories, Kennwort narkose). ARZT um die 50, buschige Brauen, Haube und getragener Mundschutz, leeres Armband. SCHWESTER um die 35, braune Augen, Mundschutz unter dem Kinn, Erde unter den Naegeln. DU: nur Arme und Haende, ohne Alter und Geschlecht. DRITTER: gestern vergraben, grau, voller Erde, freundlich.
Aufruf: MH_DATA=<ordner> python3 bau/k1_narkose.py [arzt schwester du dritter]  ->  web/modelle/k1-narkose-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from monster import _rohr
from k1_zahnarzt import haube, mundschutz
from k1_friseur import kopfform
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-narkose-')
PETROL, PETROL2, MINT = '#1f7f86', '#176268', '#bfe3dc'
K['k1.narkose.arzt'] = k(dict(kopf=[('eckig', .5), ('lang', .35)], kiefer=[('breit', .45), ('kantig', .3)], augen=[('tief', .25), ('mittel', .6)], nase=[('gross', .35), ('gerade', .5)], mund=[('normal', .8)], ohr=('lang', .5), stirn=('hoch', .4), wange=('hoch', .4), koerper=[('v', .5)]),
    dict(schoen=1, lidform='normal', form='gerade', brauen=.088, braue='#4d4844', nase=1, ringe=1, falten=0, stirn=1, ecken=0, kinn=0), dict(haut='#dcab8b', lippe='#a5685a', wange='#c98268', wangestark=.12, rosig=.5, ring='#7c5c60', ringstark=.42, nagel='#d2a088'), augen=dict(rp=.14, ri=.42, iris='#7f98a3'))
K['k1.narkose.schwester'] = k(dict(kopf=[('dreieck', .35), ('oval', .4)], kiefer=[('spitz', .3), ('weich', .3)], augen=[('gross', .7), ('mandel', .3)], nase=[('kurz', .25), ('schmal', .3)], mund=[('voll', .35), ('normal', .4)], ohr=('klein', .5), wange=('hoch', .55), koerper=[('schmal', .3)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', ohne_ecken=1, brauen=.056, braue='#4a2c1c', nase='fluegel', wimpern=3, ringe=1, falten=0, stirn=0, ecken=0, kinn=0), dict(haut='#e7b797', lippe='#b0605a', wange='#d98a72', wangestark=.18, rosig=.6, ring='#8a6068', ringstark=.40, nagel='#4a3526'), augen=dict(rp=.16, ri=.46, iris='#5c3519'))
def maske(f, farbe=MINT):
    """Getragener Mundschutz: spannt von der Nase ueber den Mund bis unters Kinn, drei Falten, geht beim Sprechen mit dem Kiefer mit."""
    V0 = base()[0]; H = (f.W0[:, f.names.index('mixamorig:Head')] > .5) & (V0[:, 2] > -.2) & (abs(V0[:, 0]) < .85); P = f.V[H]; D = f.M['kiefer'][H]; c = np.array([0, 0, f.V[H][:, 2].mean()*.25]); ks = f.ks
    yo = lambda y: f.V[np.argmin(abs(V0[:, 0])*3 + abs(V0[:, 1] - y) + (V0[:, 2] < 1.0)*9)][1]
    y1, y0 = yo(7.10), yo(6.20); n, m = 41, 23; w = np.radians(np.linspace(-82, 82, n)); R = np.zeros((m, n)); Y = np.zeros((m, n)); M_ = np.zeros((m, n, 3))
    pa = np.arctan2(P[:, 0] - c[0], P[:, 2] - c[2]); pr = np.hypot(P[:, 0] - c[0], P[:, 2] - c[2])
    for j in range(m):
        q = j/(m - 1)
        for i in range(n):
            s = abs(w[i])/w[-1]; oben = y1 - .20*s**1.6*ks[1]; unten = y0 + .46*s**1.5*ks[1]; y = oben + (unten - oben)*q; Y[j, i] = y
            g = np.exp(-((pa - w[i])/.10)**2 - ((P[:, 1] - y)/.075)**2); k_ = g > .25
            R[j, i] = pr[k_].max() if k_.any() else pr[np.argmax(g)]; gs = np.exp(-((pa - w[i])/.22)**2 - ((P[:, 1] - y)/.14)**2); M_[j, i] = (D*gs[:, None]).sum(0)/max(gs.sum(), 1e-6)
    R0 = R.copy()
    for _ in range(40):   # Stoff spannt: Mulden fuellen, Spitzen bleiben
        A = R.copy(); A[1:-1] = (R[:-2] + R[2:])/2; B = R.copy(); B[:, 1:-1] = (R[:, :-2] + R[:, 2:])/2; R = np.maximum(R0, (A + B)/2)
    for _ in range(3): R[1:-1, 1:-1] = (R[1:-1, 1:-1]*2 + R[:-2, 1:-1] + R[2:, 1:-1] + R[1:-1, :-2] + R[1:-1, 2:])/6
    R = np.maximum(R, R0 - .004); q = np.linspace(0, 1, m)[:, None]; s = abs(w)/w[-1]
    falt = .030*(((q*4.2) % 1.)**1.5)*(1 - s**3)*((q > .16) & (q < .9)); R = R + (.045 + .055*np.sin(np.pi*q)*(1 - s**2) + falt)*ks[2]
    V = np.stack([c[0] + np.sin(w)*R, Y, c[2] + np.cos(w)*R], -1).reshape(-1, 3); C = []; T = []
    for j in range(m):
        for i in range(n): C.append(hexc(farbe)*(1.08 if j in (0, 1, m - 1, m - 2) else .90 if ((j/(m - 1)*4.2) % 1.) < .18 else 1.))
    for j in range(m - 1):
        for i in range(n - 1): a = j*n + i; T += [(a, a + n, a + 1), (a + 1, a + n, a + n + 1)]
    Mk = M_*np.linspace(0, 1, m)[:, None, None]**.7; W = np.tile(f.nur('Head'), (len(V), 1)); f.dazu('maske', Teil(V, np.array(T), np.clip(np.array(C), 0, 1), W, M={'kiefer': Mk.reshape(-1, 3)*.9}, kante=.6))
    for sg in (1, -1):
        ohr = f.V[(V0[:, 0]*sg > .78) & (abs(V0[:, 1] - 7.1) < .35)]; zo = ohr[:, 2].mean(); xo = abs(ohr[:, 0]).max(); G_ = V.reshape(m, n, 3)[:, -1 if sg > 0 else 0]
        for p, dy in ((G_[0], .22), (G_[-1], -.20)):
            e = np.array([sg*(xo - .05), (ohr[:, 1].max() + ohr[:, 1].min())/2 + dy, zo - .10]); VV, TT, CC = _rohr(kurve([p, (p + e)/2 + [sg*.05, 0, 0], e], 16), .013, hexc('#eef5f3'), 6); f.dazu('gummi', Teil(VV, TT, CC, np.tile(f.nur('Head'), (len(VV), 1)), kante=.2))
    return f
def armband(f, seiten=('Left',), farbe='#f3f6f4'):   # Plastikband am Handgelenk, mit leerem Feld
    for s in seiten:
        a, b = f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = b - a; L = np.linalg.norm(d); d = d/L; arm = region(f, s + 'ForeArm', s + 'Hand', ab=.5); R = []; t0, t1 = .845, .925; x = np.cross(d, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(d, x); n = 48; ph = np.linspace(0, 2*np.pi, n, endpoint=False); V = []; C = []; T = []
        for t in (t0, t1):
            c = a + d*L*t; q = arm & (abs((f.V - a) @ d/L - t) < .05); Q = f.V[q] - c; r = []
            for p in ph: r_ = x*np.cos(p) + y*np.sin(p); l = Q @ r_; sw = np.linalg.norm(Q - np.outer(l, r_) - np.outer(Q @ d, d), axis=1); ok = (l > 0) & (sw < .10); r.append(l[ok].max() if ok.any() else .28)
            r = np.array(r)
            for _ in range(4): r = (np.roll(r, 1) + 2*r + np.roll(r, -1))/4
            R.append(r)
        R = np.maximum(R[0], R[1]) + .020
        for t, o in ((t0, 0), (t0, .022), (t1, .022), (t1, 0)):
            for p, r_ in zip(ph, R): V.append(a + d*L*t + (x*np.cos(p) + y*np.sin(p))*(r_ + o)); C.append(hexc(farbe))
        for j in range(3):
            for i in range(n): p, q = j*n + i, j*n + (i + 1) % n; T += [(p, p + n, q), (q, p + n, q + n)]
        f.dazu('band', Teil(np.array(V), np.array(T), np.array(C), np.tile(.5*f.nur(s + 'ForeArm') + .5*f.nur(s + 'Hand'), (len(V), 1)), kante=.8))
        # Druckverschluss und leeres Feld (blauer Rahmen, nichts eingetragen), auf dem Handruecken zu sehen
        for s_, p0, br, c_ in ((.0065, 0, .62, '#5aa6c8'), (.010, 0, .54, '#ffffff')):
            nn = 14; VV = []; TT = []
            for i in range(nn):
                p = np.pi + np.radians(-90) + p0 + (i/(nn - 1) - .5)*br*2.2; r_ = np.interp(p % (2*np.pi), np.r_[ph, 2*np.pi], np.r_[R, R[0]]) + .022 + s_
                for t in (t0 + (.010 if c_ == '#ffffff' else .004), t1 - (.010 if c_ == '#ffffff' else .004)): VV.append(a + d*L*t + (x*np.cos(p) + y*np.sin(p))*r_)
            for i in range(nn - 1): q = i*2; TT += [(q, q + 1, q + 2), (q + 2, q + 1, q + 3), (q, q + 2, q + 1), (q + 2, q + 3, q + 1)]
            f.dazu('band', Teil(np.array(VV), np.array(TT), np.tile(hexc(c_), (len(VV), 1)), np.tile(.5*f.nur(s + 'ForeArm') + .5*f.nur(s + 'Hand'), (len(VV), 1)), kante=0))
    return f
def kasack(f, farbe, rand):   # OP-Hemd: kurze, weite Aermel bis ueber den Ellbogen, Rundkragen
    f.kleid('toigo_wool_pants', [farbe]); hy, ny = f.g('Hips')[1], f.g('Neck')[1]; ob = region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Hips', 'LeftArm', 'RightArm', ab=.5); unten = hy - .45; u_ = {}
    arm = {}
    for s in ('Left', 'Right'): a, b = f.g(s + 'Arm'), f.g(s + 'ForeArm'); d = b - a; L = np.linalg.norm(d); arm[s] = (a, d/L, L)
    lage = lambda P: np.maximum(*[np.where(P[:, 0]*(1 if f.g(s + 'Arm')[0] > 0 else -1) > abs(f.g(s + 'Arm')[0]), ((P - arm[s][0]) @ arm[s][1])/arm[s][2], -1) for s in ('Left', 'Right')])
    def form(P):
        P = P.copy(); q = P[:, 1] < unten + .20; P[q, 1] = unten; return P
    f.huelle(lambda V: ob & (V[:, 1] > unten) & (V[:, 1] < ny + .22) & (lage(V) < .80), lambda P: .15 + .13*np.clip(lage(P) - .25, 0, 1), farbe, saum=lambda P, c: np.where((lage(P) > .70)[:, None], hexc(rand), c), glatt=5, falten=.045, form=form); kragenring(f, rand, .14, 24, .58, .72); return f
def arzt():
    f = Figur(dict(id='k1.narkose.arzt', name='Arzt', kopf=1.06, makro=dict(gender=1, age=.62, muscle=.55, weight=.48, height=.62), farben=dict()))
    f.striche_gesicht().augen(weiss='#f3eee6', licht=.115).mund(zahn='#ece5d2'); f.haar(dict(weich=1, welle=.02, schwung=.3, stirn=38, pony=38, seite=2, hinten=-16, langvorn=0, lang=0, dicke=.045, farbe='#7d7772', reihen=3, breite=8, wild=.2, kante=.3, scheitel=0))
    kopfform(f); haube(f, PETROL, PETROL2); maske(f); kasack(f, PETROL, PETROL2).kleid('shoes05', ['#e6ece9', '#aebdb9']); armband(f, ('Left', 'Right')); f.fertig(AUS + 'arzt.glb')
def schwester():
    f = Figur(dict(id='k1.narkose.schwester', name='Schwester', kopf=1.05, makro=dict(gender=0, age=.52, muscle=.44, weight=.40, height=.50), farben=dict()))
    f.striche_gesicht().augen(weiss='#f6f1ea', licht=.12).mund(zahn='#f5f0e4')
    f.haar(dict(weich=1, welle=.08, schwung=.5, stirn=33, pony=24, seite=-6, hinten=-14, langvorn=.95, lang=.15, farbe='#6a3a1f', breite=8, wild=.9, scheitel=-16, dicke=.11, bausch=.28, reihen=4, kante=.4))
    Kf = kopfform(f); S = Kf.skal; p = Kf.p(np.pi, np.radians(38), .30); r = .44; V, T, C = [], [], []; n, m = 40, 22   # schneller Knoten am Hinterkopf
    for j in range(m + 1):
        for i in range(n): a, e = 2*np.pi*i/n, np.pi*(j/m - .5); w = 1 + .07*np.sin(a*5 + e*7) + .04*np.sin(a*12 - e*9); V.append(p + r*S*w*np.array([np.cos(e)*np.cos(a), .9*np.sin(e), .9*np.cos(e)*np.sin(a)])); C.append(hexc('#6a3a1f')*(.78 + .40*max(0, np.sin(a*5 + e*7 + .6))))
    for j in range(m):
        for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; T += [(a, a + n, b), (b, a + n, b + n)]
    f.an('Head', (np.array(V), np.array(T), np.clip(np.array(C), 0, 1)), name='dutt', kante=.5)
    mundschutz(f, MINT); kasack(f, '#2f9a93', '#237a74').kleid('shoes05', ['#e9ece9', '#b9c4c2']); armband(f, ('Left', 'Right')); f.fertig(AUS + 'schwester.glb')
def du():
    f = Figur(dict(id='k1.narkose.du', name='Du', kopf=1.0, makro=dict(gender=.5, age=.48, muscle=.45, weight=.42, height=.53), farben=dict(haut='#cf9f80', rosig=.55, nagel='#d8a890', ringstark=0)))
    f.striche_gesicht().augen().mund(); kasack(f, '#cfe2e6', '#b5cfd6'); armband(f, ('Left', 'Right')); f.fertig(AUS + 'du.glb')
def dritter():
    f = Figur(dict(id='k1.narkose.dritter', name='Der Dritte', kopf=1.20, kopfform=(.96, 1.06, 1.0), form={'head/head-fat-decr': .7, 'mouth/mouth-scale-horiz-incr': 1.5, 'mouth/mouth-lowerlip-height-decr': .7, 'mouth/mouth-upperlip-height-decr': .7, 'nose/nose-scale-depth-decr': .6, 'lr:ears/ear-scale-incr': .6},
        makro=dict(gender=.85, age=.60, muscle=.34, weight=.12, height=.66), strecken=dict(Neck=1.7, Arm=1.25, ForeArm=1.4, Hand=1.08, **{f'Hand{n}{i}': 1.6 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'HandThumb{i}': 1.35 for i in (2, 3)}), farben=dict(haut='#a9aaa0', lippe='#6b5a54', ringstark=.9, ring='#3f3536', mund='#120a07', nagel='#2b2018')))
    f.striche_gesicht().augen(weiss='#efeadb', iris='#1c1510', ri=.36, rp=.20, licht=.35).mund(zahn='#a8946c', fleisch='#2a1710', zunge='#2a1710')
    f.haar(dict(weich=1, welle=.05, schwung=.2, stirn=40, pony=24, seite=-10, hinten=-30, langvorn=.25, lang=.2, farbe='#2a1f17', breite=5, wild=1.4, scheitel=8, dicke=.05, bausch=0, reihen=3, kante=.4))
    kasack(f, '#9db0ae', '#7f918f'); armband(f, ('Left', 'Right')); f.fertig(AUS + 'dritter.glb')
FN = dict(arzt=arzt, schwester=schwester, du=du, dritter=dritter)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
