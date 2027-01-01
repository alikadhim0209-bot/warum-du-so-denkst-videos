"""Figuren fuer "Dieser Zahn gehoert nicht Ihnen." (Horror Stories, Kennwort zahnarzt). MANN 44 (Herr Berger), ockergelber Pullover, Papierlatz, feiner Maskenrand am Ohr; sein Kiefer geht bis hinter die Ohren auf (Formen riss1, riss2), dahinter Zahnreihe um Zahnreihe. AERZTIN 39, gruene Haube, gruener Kasack, blaue Handschuhe.
Aufruf: MH_DATA=<ordner> python3 bau/k1_zahnarzt.py [mann aerztin]  ->  web/modelle/k1-zahnarzt-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from monster import _rohr
from scipy.interpolate import RegularGridInterpolator
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-zahnarzt-')
K['k1_zahnarzt.mann'] = k(dict(kopf=[('rund', .30), ('breit', .20)], kiefer=[('breit', .30), ('weich', .25)], augen=[('gross', .55), ('haengend', .18)], nase=[('breit', .25), ('gerade', .4)], mund=[('normal', .7), ('breit', .25)], ohr=('normal', 1), stirn=('hoch', .4), wange=('flach', .2), koerper=[('v', .15)]),
    dict(schoen=1, lidform='normal', form='gerade', brauen=.066, braue='#2b2320', nase='fluegel', ringe=1, falten=0, stirn=0, ecken=0, kinn=0), dict(haut='#d8ac8a', lippe='#a0645a', wange='#cc8468', wangestark=.10, rosig=.45, ring='#7c5a5e', ringstark=.42, nagel='#d0a08a'), augen=dict(rp=.15, ri=.45, iris='#7a5230'))
K['k1_zahnarzt.aerztin'] = k(dict(kopf=[('oval', .5), ('dreieck', .25)], kiefer=[('spitz', .2), ('weich', .25)], augen=[('mandel', .55), ('gross', .35)], nase=[('schmal', .3), ('gerade', .35)], mund=[('voll', .45), ('normal', .3)], ohr=('klein', .5), wange=('hoch', .55), koerper=[('schmal', .25)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', brauen=.048, braue='#1d1310', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#b67c56', lippe='#8f4540', wange='#bb6a4e', wangestark=.16, rosig=.45, nagel='#b67c56'), augen=dict(rp=.16, ri=.46, iris='#3c2a1e'))
weich = lambda x: np.clip(x, 0, 1)**2*(3 - 2*np.clip(x, 0, 1))
W1, W2 = 25., 49.   # Kieferwinkel in Grad bei riss1 und riss2

def mundsack(f):   # Mundhoehle als eigenes Netz: der Film blendet sie aus, sobald der Rachen zu sehen ist
    T = koerper(); hin = np.zeros(len(f.V), bool); hin[f.hinten] = True; Q = (f.V + f.M['riss2'])[T]; lang = np.max([np.linalg.norm(Q[:, i] - Q[:, (i + 1) % 3], axis=1) for i in range(3)], 0); kl = np.max([np.linalg.norm((f.V[T])[:, i] - (f.V[T])[:, (i + 1) % 3], axis=1) for i in range(3)], 0); ly = f.V[[493, 523, 474, 520], 1].mean(); weg = hin[T].any(1) | ((lang > .30) & (kl < .16) & (np.abs(f.V[T][:, :, 0]).max(1) < .31*f.ks[0]) & ((f.V[T][:, :, 1] < ly - .002).any(1)) & ((f.V[T][:, :, 1] >= ly - .002).any(1)) & (f.W0[T[:, 0], f.names.index('mixamorig:Head')] > .5)); print('Mundsack', weg.sum(), hin[T].any(1).sum()); f.falsch = weg; u, inv = np.unique(T[weg], return_inverse=True); M = {k_: v.copy() for k_, v in f.M.items() if not k_.startswith('riss')}; x = f.V[f.hinten, 0]
    for k_, e in (('schrei', 1.), ('offen', .45), ('zaehne', .4), ('grinsen', .6), ('kiefer', .75), ('spalt', .3), ('laecheln_l', .2), ('laecheln_r', .2), ('breit_l', .2), ('breit_r', .2), ('oberlippe_l', .55), ('oberlippe_r', .55), ('ecke_runter_l', .4), ('ecke_runter_r', .4), ('unterlippe', .3)):
        if k_ in M: M[k_][f.hinten] += np.stack([-x*.30*e, 0*x, -(.10 + .25*np.abs(x))*e], 1)
    f.dazu('hoehle', Teil(f.V[u], inv.reshape(-1, 3), f.hautfarbe[u], f.W[u], {k_: v[u] for k_, v in M.items()}, f.Nk[u], kante=.3)); return f
class Riss:
    """Kiefer bis hinter die Ohren. Mundwinkel wandern auf der Kopfflaeche nach hinten, alles unter der Linie dreht um ein Gelenk unter dem Ohr."""
    def __init__(s, f):
        s.f = f; V0 = base()[0]; V = f.V; ks = f.ks; T = koerper(); hd = f.W0[:, f.names.index('mixamorig:Head')]; s.hd = hd
        li = [493, 523, 474, 520]; s.ly = V[li, 1].mean(); s.lz = V[li, 2].mean(); ec = V0[:, 1]; s.k = ks[0]
        oh = V[(abs(V0[:, 0]) > .74) & (abs(V0[:, 1] - 7.0) < .35) & (hd > .5)]; s.ohr = np.array([abs(oh[:, 0]).mean(), oh[:, 1].min(), oh[:, 2].mean()])
        s.c = np.array([0, s.ly, s.ohr[2] + .02]); s.gel = np.array([0, s.ohr[1] - .12*s.k, s.ohr[2] - .14*s.k]); s.a1 = np.radians(98)   # Gelenk hinter dem Ohrlaeppchen
        # Kopfflaeche als Abstand je (Azimut, Hoehe) ohne Ohren und Mundhoehle
        hau = np.unique(T); hau = hau[(hd[hau] > .3) & ~np.isin(hau, f.hinten) & ~((abs(V0[hau, 0]) > .70) & (V0[hau, 1] > 6.72))]; P = V[hau]; A = np.arctan2(abs(P[:, 0]), P[:, 2] - s.c[2]); R = np.hypot(P[:, 0], P[:, 2] - s.c[2])
        s.ga = np.radians(np.linspace(0, 180, 46)); s.gy = np.linspace(s.ly - .75*s.k, s.ly + .75*s.k, 31); G = np.zeros((46, 31))
        for i, a in enumerate(s.ga):
            for j, y in enumerate(s.gy): w = np.exp(-((A - a)/.10)**2 - ((P[:, 1] - y)/.07)**2) + 1e-9*np.exp(-((A - a)/.4)**2 - ((P[:, 1] - y)/.4)**2); G[i, j] = (w*R).sum()/w.sum()
        s.R = RegularGridInterpolator((s.ga, s.gy), G, bounds_error=False, fill_value=None)
        mw = V[np.argmin(np.hypot(V0[:, 0] - .275, V0[:, 1] - 6.606) + (V0[:, 2] < 1.1)*9)]; s.a0 = np.arctan2(mw[0], mw[2] - s.c[2])
    def linie(s, a): return s.ly + (s.gel[1] - s.ly)*weich(np.abs(a)/s.a1)   # Hoehe der Risslinie je Azimut
    def flaeche(s, a, y, ein=0.): a = np.asarray(a, float); y = np.broadcast_to(np.asarray(y, float), a.shape); r = s.R(np.stack([np.abs(a), np.clip(y, s.gy[0], s.gy[-1])], -1)).reshape(a.shape) - ein; return np.stack([np.sin(a)*r, y, s.c[2] + np.cos(a)*r], -1)
    def dreh(s, P, grad): t = np.radians(grad); Q = P - s.gel; c, n = np.cos(t), np.sin(t); y = Q[..., 1]*c - Q[..., 2]*n; z = Q[..., 1]*n + Q[..., 2]*c; return np.stack([P[..., 0], s.gel[1] + y, s.gel[2] + z], -1)
    def haut(s):
        f = s.f; V = f.V; V0 = base()[0]; x = np.abs(V[:, 0]); a = np.arctan2(x, V[:, 2] - s.c[2]); r = np.hypot(x, V[:, 2] - s.c[2]); y = V[:, 1]; k_ = s.k; hin = np.zeros(len(V), bool); hin[f.hinten] = True
        ohr = weich((np.abs(V0[:, 0]) - .66)/.06)*weich((V0[:, 1] - 6.70)/.06); dy = y - s.linie(np.clip(a*s.a1/s.a0, 0, s.a1)*1.); g = np.exp(-(np.abs(y - s.ly)/(.26*k_))**2.2)*(1 - ohr)*(s.hd > .2)
        h = np.where(a < s.a0, a*s.a1/s.a0, s.a1 + (a - s.a0)*(np.pi - s.a1)/(np.pi - s.a0)); a2 = a + (h - a)*g; zu = s.linie(np.clip(a2, 0, s.a1)) - s.ly; y2 = y + zu*g
        r1 = s.R(np.stack([a, np.clip(y, s.gy[0], s.gy[-1])], -1)); r2 = s.R(np.stack([a2, np.clip(y2, s.gy[0], s.gy[-1])], -1)); rel = np.clip(r - r1, -.20, .10)*(1 - .5*g); rn = np.where(hin, np.minimum(r*r2/np.maximum(r1, .1), r2 - .10*k_), np.where(g > .002, r2 + rel + (r - r1 - np.clip(r - r1, -.20, .10)), r))
        P = V.copy(); m = (s.hd > .2) & (g > .002); P[m, 0] = (np.sign(V[:, 0])*np.sin(a2)*rn)[m]; P[m, 1] = y2[m]; P[m, 2] = (s.c[2] + np.cos(a2)*rn)[m]; P[m & hin, 1] += 0
        unten = y < s.ly - .002*k_; u = np.where(hin, weich((s.ly - y)/(.10*k_) + .5), unten*1.)   # Ober- und Unterlippe trennen sich hart
        hals = weich((P[:, 2] - (s.gel[2] + .02*k_))/(.34*k_))*weich((P[:, 1] - (s.ly - 1.02*k_))/(.34*k_)); q = u*np.where(y < s.ly - .30*k_, hals, weich((P[:, 2] - s.gel[2])/(.16*k_)))*(s.hd > .2)*(1 - ohr)
        for n, w in (('riss1', W1), ('riss2', W2)): D = s.dreh(P, w) - P; f.M[n] = (P - V)*(1 if n == 'riss2' else .72) + D*q[:, None]
        s.P = P
    def teil(s, V, T, C, unten, name, kante=.3, N=None):   # starr am Oberkopf oder am Kiefer
        f = s.f; V = np.asarray(V, float); M = {n: s.dreh(V, w) - V for n, w in (('riss1', W1), ('riss2', W2))} if unten else {}; f.dazu(name, Teil(V, np.array(T), np.clip(np.array(C), 0, 1), np.tile(f.nur('Head'), (len(V), 1)), M, N, kante=kante))
    def rachen(s):   # dunkle Hoehle: von der Lippe nach hinten in den Schlund
        k_ = s.k; A = np.linspace(-s.a1, s.a1, 61); S = np.linspace(0, 1, 12)
        for u in (0, 1):
            V = []; C = []; T = []; sg = -1 if u else 1
            for a in A:
                y0 = s.linie(a); p = s.flaeche(a, y0, .035*k_)
                for q in S: e = q**1.1; z = np.array([0, s.gel[1] + .02*k_, s.gel[2] + .25*k_]); P_ = p + (z - p)*e; P_[1] += sg*(.05 + (.13 if u else .30)*np.sin(np.pi*min(1, e*1.05))**.8)*k_*(1 - .25*abs(a)/s.a1); V.append(P_); C.append(hexc('#9a4a52')*(1 - e)**2.2*.9 + hexc('#2a080d')*(1 - (1 - e)**2.2)*(1 - .9*e))
            n = len(S)
            for i in range(len(A) - 1):
                for j in range(n - 1): a_ = i*n + j; T += [(a_, a_ + n, a_ + 1), (a_ + 1, a_ + n, a_ + n + 1)]
            s.teil(V, T, C, u, 'rachen', .25)
        V = []; C = []; T = []; n = 18   # Zunge
        for i in range(17):
            e = i/16; z = s.gel[2] + (.35 + .80*e)*k_; b = .27*k_*np.sqrt(max(0, 1 - max(0, (e - .55)/.45)**2.2)) + .004; 
            for j in range(n): w = 2*np.pi*j/n; V.append((np.cos(w)*b, s.ly - .17*k_ + .07*k_*np.sin(w)*(1 if np.sin(w) > 0 else .5)*(b/.27/k_)**.5 - .02*k_*np.exp(-(np.cos(w)*4)**2)*(np.sin(w) > 0) + .05*k_*np.sin(e*3), z)); C.append(hexc('#b0565e')*(.35 + .65*e))
        for i in range(16):
            for j in range(n): a_, b_ = i*n + j, i*n + (j + 1) % n; T += [(a_, b_, a_ + n), (b_, b_ + n, a_ + n)]
        s.teil(V, T, C, 1, 'rachen', .25)
    def reihen(s, farbe='#f1ebdc'):   # drei Zahnreihen hintereinander, oben und unten
        k_ = s.k; rng = np.random.default_rng(4)
        for nr, (ein, n, h, dy) in enumerate(((.085, 30, .165, 0.), (.255, 26, .150, .045), (.420, 20, .135, .085))):
            for u in (0, 1):
                sg = 1 if u else -1; V = []; T = []; C = []; N = []; am = s.a1*(.95 - .05*nr); g_ = np.linspace(-am, am, 721); P = s.flaeche(g_, s.ly, ein*k_); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, [0, 2]], axis=0), axis=1))]); E = np.interp(np.linspace(0, l[-1], n + 1), l, g_)
                for i in range(n):
                    a = (E[i] + E[i + 1])/2; p = s.flaeche(a, s.linie(a), ein*k_); p2 = s.flaeche(E[i + 1], s.linie(a), ein*k_); p1 = s.flaeche(E[i], s.linie(a), ein*k_); q = p2 - p1; q[1] = 0; b = np.linalg.norm(q)*.47; q /= np.linalg.norm(q); aus = np.array([-q[2], 0, q[0]]); aus = aus if aus @ [np.sin(a), 0, np.cos(a)] > 0 else -aus
                    hh = h*k_*(1 + .10*np.cos(i*2.4) + .05*rng.normal())*(1 - .30*(abs(a)/s.a1)**2); y0 = s.linie(a) + (-sg)*(.055 + dy)*k_; o = len(V); d = .055*k_; m = 14
                    for lv, (t, br, ti) in enumerate(((0, .80, .9), (.25, .92, 1.), (.62, 1., .95), (.90, .94, .70), (1., .66, .34))):
                        for j in range(m): w = 2*np.pi*j/m; cx = np.sign(np.cos(w))*abs(np.cos(w))**.6; cz = np.sign(np.sin(w))*abs(np.sin(w))**.8; v = p + q*cx*b*br + aus*cz*d*ti; v[1] = y0 + sg*hh*t; V.append(v); nn = q*cx*.5 + aus*(cz + .55); nn[1] = sg*.25*t; N.append(nn/np.linalg.norm(nn)); C.append(hexc(farbe)*(1 - .30*(1 - t)**2)*(1 - .13*nr)*(1 - .20*max(0, abs(np.cos(w)) - .75)/.25))
                    for lv in range(4):
                        for j in range(m): a_, b_ = o + lv*m + j, o + lv*m + (j + 1) % m; T += [(a_, b_, a_ + m), (b_, b_ + m, a_ + m)]
                    T += [(o + 4*m, o + 4*m + j, o + 4*m + j + 1) for j in range(1, m - 1)]
                if u: T = [(a_, c_, b_) for a_, b_, c_ in T]
                s.teil(V, T, C, u, 'reihen', .30, np.array(N))
                V = []; T = []; C = []   # Zahnfleisch: Wulst, in dem die Reihe sitzt
                am_ = am*(1.01 if u or nr else .40)
                for i, a in enumerate(np.linspace(-am_, am_, 73)):
                    zi = (a/am)**2; p = s.flaeche(a, s.linie(a), (ein + .07*zi)*k_); ri = np.array([np.sin(a), 0, np.cos(a)])
                    for j in range(8): w = 2*np.pi*j/8; v = p + ri*np.cos(w)*.075*k_*(1 - .45*zi); v[1] += -sg*(.075 + dy + .055*np.sin(w)*(1 - .3*zi))*k_; V.append(v); C.append(hexc('#6a3634' if u and not nr else '#8f4a48')*(.95 - .20*nr))
                    if i:
                        for j in range(8): a_, b_ = (i - 1)*8 + j, (i - 1)*8 + (j + 1) % 8; T += [(a_, b_, a_ + 8), (b_, b_ + 8, a_ + 8)]
                s.teil(V, T, C, u, 'fleisch', .25)

def gebissreihen(f):   # zweite und dritte Reihe hinter dem normalen Gebiss (fuer den Blick in den offenen Mund)
    L = [t for t in f.teile['mund'][:2]]; z0 = f.V[[493, 523, 474, 520]].mean(0)
    for nr, (g, zu, h) in enumerate(((.84, .0, -.055), (.68, .0, -.105))):
        for t in L[:1]:
            V = t.V.copy(); ob = np.array([not (abs(t.M['kiefer'][i]).max() > 1e-6) for i in range(len(V))]) if t.M.get('kiefer') is not None else np.ones(len(V), bool)
            zm = V[:, 2].max(); V[:, 0] *= g; V[:, 2] = zm - .15*(nr + 1)*f.ks[2] - (zm - V[:, 2])*g; V[:, 1] += np.where(ob, h, -h*.8)*f.ks[1]
            f.dazu('mund', Teil(V, t.T, np.clip(t.C*(.97 - .10*nr), 0, 1), t.W, {k_: v.copy() for k_, v in t.M.items()}, t.N, kante=.22)); f.teile['mund'][-1].reihe = nr + 2
def maskenrand(f, riss):   # feiner Rand vor dem Ohr, unter dem Ohrlaeppchen herum und am Kiefer entlang: eine duenne Kante, die minimal absteht
    Kf = f.kf; V = []; C = []; T = []; H = hexc(f.f['haut']); pkt = [(66, 24), (69, 12), (71, 0), (73, -12), (78, -23), (88, -32), (80, -40), (66, -46)]; n = 64; u = np.linspace(0, len(pkt) - 1, n); A = np.interp(u, range(len(pkt)), [p[0] for p in pkt]); E = np.interp(u, range(len(pkt)), [p[1] for p in pkt])
    for _ in range(12): A[1:-1] = (A[:-2] + 2*A[1:-1] + A[2:])/4; E[1:-1] = (E[:-2] + 2*E[1:-1] + E[2:])/4
    o = 0
    from scipy.spatial import cKDTree
    hau = np.unique(koerper()); B0 = base()[0]; hau = hau[(f.W0[hau, f.names.index('mixamorig:Head')] > .3) & ~np.isin(hau, f.hinten)]; baum = cKDTree(f.V[hau])
    for sd in (1, -1):
        P = np.array([Kf.p(sd*np.radians(a), np.radians(e), .0) for a, e in zip(A, E)]); d, i = baum.query(P, k=6); w = 1/np.maximum(d, 1e-3)**2; w /= w.sum(1, keepdims=True); F = (f.V[hau][i]*w[..., None]).sum(1); NN = (f.Nk[hau][i]*w[..., None]).sum(1); NN /= np.linalg.norm(NN, axis=1, keepdims=True)
        for _ in range(3): F[1:-1] = (F[:-2] + 2*F[1:-1] + F[2:])/4
        tg = np.gradient(F, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); S = np.cross(NN, tg); vorn = np.sign(S[:, 2].mean()); S *= vorn; t = np.linspace(0, 1, n); br = np.minimum(1, np.minimum(t, 1 - t)*7)
        W = (f.W[hau][i]*w[..., None]).sum(1); o = len(V)
        for j in range(n):
            for q, off, c in ((.075, .006, H), (.030, .016, H*1.06), (-.004, .034, H*1.12), (-.014, .008, H*.42), (-.034, .004, H*.55)): V.append(F[j] + S[j]*q*.42*br[j] + NN[j]*off*(.4 + .6*br[j])); C.append(np.clip(c, 0, 1)); 
        if sd == 1: WW = np.repeat(W, 5, 0)
        else: WW = np.vstack([WW, np.repeat(W, 5, 0)])
        for j in range(n - 1):
            for q in range(4): a_ = o + j*5 + q; T += [(a_, a_ + 1, a_ + 5), (a_ + 1, a_ + 6, a_ + 5)]
    f.dazu('rand', Teil(np.array(V), np.array(T), np.array(C), WW, kante=.15)); return f
def latz(f, farbe='#cfe6ee'):   # Papierlatz mit Kettchen
    P = np.vstack([t.V for t in f.teile['kleidung']]); W = np.vstack([t.W for t in f.teile['kleidung']]); ny = f.g('Neck')[1]; y1, y0 = ny - .30, ny - 3.5; v_ = P[:, 2] > 0; P, W = P[v_], W[v_]; nx, nz = 21, 34; V = []; ww = []
    for y in np.linspace(y1, y0, nz):
        for x in np.linspace(-1.12, 1.12, nx): d = np.hypot(P[:, 0] - x, P[:, 1] - y); n = d < .34; i = np.argmin(d); V.append([x, y, P[n, 2].max() if n.any() else P[i, 2]]); ww.append(W[i])
    V = np.array(V).reshape(nz, nx, 3); Z = V[:, :, 2]
    for _ in range(14): Z[1:-1, 1:-1] = np.maximum(Z[1:-1, 1:-1]*.999, (Z[:-2, 1:-1] + Z[2:, 1:-1] + Z[1:-1, :-2] + Z[1:-1, 2:])/4); Z[0] = np.maximum(Z[0], Z[1] - .05); Z[:, 0] = np.maximum(Z[:, 0], Z[:, 1] - .07); Z[:, -1] = np.maximum(Z[:, -1], Z[:, -2] - .07)
    V[:, :, 2] = Z + .075 + .012*np.sin(V[:, :, 0]*5.6)*1.; V = V.reshape(-1, 3); ww = np.array(ww).reshape(nz, nx, -1)
    for _ in range(6): ww[1:-1] = (ww[:-2] + ww[1:-1]*2 + ww[2:])/4; ww[:, 1:-1] = (ww[:, :-2] + ww[:, 1:-1]*2 + ww[:, 2:])/4
    T = [t for r in range(nz - 1) for c in range(nx - 1) for a in [r*nx + c] for t in ((a, a + nx, a + 1), (a + 1, a + nx, a + nx + 1))]; C = np.array([hexc(farbe)*(.94 if r % 4 == 0 else 1.) for r in range(nz) for c in range(nx)]); f.dazu('latz', Teil(V, np.array(T), C, ww.reshape(nz*nx, -1), kante=.7))
    c = f.g('Neck'); E1 = V[2]; E2 = V[nx - 3]; w0 = f.nur('Spine2')
    for a, sg in ((E1, -1), (E2, 1)):
        Q = kurve([a + [0, .02, .02], [sg*.80, ny + .06, .62], [sg*.76, ny + .20, .05], [sg*.48, ny + .26, -.45], [0, ny + .28, -.64]], 46); VV, TT, CC = _rohr(Q, .016, hexc('#b9c2c8'), 6); f.dazu('kette', Teil(VV, TT, CC, np.tile(w0, (len(VV), 1)), kante=.3))
        VV, TT, CC = quader(.12, .20, .06, a + [0, -.04, .03], '#8f9aa2'); f.dazu('kette', Teil(VV, TT, CC, np.tile(w0, (len(VV), 1)), kante=.4))
    return f
def mann(probe=False):
    f = Figur(dict(id='k1_zahnarzt.mann', name='Herr Berger', kopf=1.05, makro=dict(gender=1, age=.52, muscle=.50, weight=.47, height=.56), farben=dict()))
    f.striche_gesicht().augen(weiss='#f4eee7', licht=.11).mund(zahn='#f1ebdc'); gebissreihen(f)
    f.haar(dict(weich=1, welle=.03, schwung=.3, stirn=42, pony=36, seite=10, hinten=-10, langvorn=0, lang=0, dicke=.10, farbe='#3b322d', reihen=4, breite=8, wild=.45, kante=.4, scheitel=24))
    r = Riss(f); r.haut(); r.rachen(); r.reihen(); maskenrand(f, r)
    f.kleid('toigo_wool_pants', ['#39414f']).kleid('shoes01', ['#5b4636', '#2e241d']).kleid('toigo_fisherman_sweater', ['#c98a24'], lift=.0, falten=.035); kragenring(f, '#b87a1c', .20, 0, .44, .56); latz(f); mundsack(f)
    if probe: f.teile = {k_: v for k_, v in f.teile.items() if k_ not in ('hoehle', 'mund')}
    else: pass
    f.fertig(AUS + ('probe.glb' if probe else 'mann.glb'))
def haube(f, farbe, hell):   # weiche OP-Haube: sitzt eng am Haaransatz, oben ein lockerer Bausch, hinten zugebunden
    Kf = f.kf; n, m = 72, 18; V = []; C = []; T = []; S = Kf.skal
    def rand(a): d = abs((np.degrees(a) + 180) % 360 - 180); return np.interp(d, [0, 30, 60, 82, 105, 135, 180], [31, 29, 17, 5, 0, -18, -27])
    for i in range(n):
        a = 2*np.pi*i/n; e0 = rand(a)
        for j in range(m + 1):
            t = j/m; e = e0 + (90 - e0)*t; f_ = .020*np.sin(a*26)*np.exp(-((t - .05)/.10)**2) + .020*np.sin(a*9 + t*4)*np.sin(np.pi*t); off = .075 + .15*np.sin(np.pi*min(1, t*1.05))**.7 + .13*t + f_ if j > 1 else (.085 if j else .05); V.append(Kf.p(a, np.radians(e), off) + np.array([0, .04*t, -.12*np.sin(np.pi*t*.8)])*S); C.append(hexc(hell if j <= 2 else farbe))
    for i in range(n):
        for j in range(m): a_, b_ = i*(m + 1) + j, ((i + 1) % n)*(m + 1) + j; T += [(a_, b_, a_ + 1), (a_ + 1, b_, b_ + 1)]
    f.dazu('haube', Teil(np.array(V), np.array(T), np.array(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.7)); return f
def mundschutz(f, farbe='#bfe0dc'):   # heruntergezogener Mundschutz: liegt als Falte unter dem Kinn, Gummi hinter die Ohren
    V0 = base()[0]; ki = f.V[np.argmin(abs(V0[:, 0]) + abs(V0[:, 1] - 6.22)*2 + (V0[:, 2] < 1.1)*9)]; k_ = f.ks[0]; n, m = 33, 9; V = []; C = []; T = []; W = []; nw, hw = f.nur('Neck'), f.nur('Head')
    for i in range(n):
        u = -1 + 2*i/(n - 1); a = u*np.radians(74)
        for j in range(m):
            q = j/(m - 1); w = np.pi*(.06 + .98*q); r = (.60 - .10*(1 - np.cos(a)))*k_; bau = (.15 + .05*np.cos(a))*k_; x = np.sin(a)*r*.86; zc = ki[2] - .70*k_ + np.cos(a)*r*1.10; V.append((x, ki[1] - .03*k_ - .10*k_ + .18*k_*abs(u)**1.5 + np.cos(w)*bau*.95, zc + np.sin(w)*bau*.75 + .010*np.sin(j*3.1))); C.append(hexc(farbe)*(1 if j % 2 else .93)); W.append(hw*.8 + nw*.2)
    for i in range(n - 1):
        for j in range(m - 1): a_ = i*m + j; T += [(a_, a_ + m, a_ + 1), (a_ + 1, a_ + m, a_ + m + 1)]
    f.dazu('maske', Teil(np.array(V), np.array(T), np.array(C), np.array(W), kante=.7)); oh = np.array([.86*k_, f.V[(abs(V0[:, 0]) > .78) & (abs(V0[:, 1] - 7.) < .3)][:, 1].mean(), 0])
    for sg in (1, -1):
        e = np.array(V).reshape(n, m, 3)[-1 if sg > 0 else 0]; z = f.V[(V0[:, 0]*sg > .78) & (abs(V0[:, 1] - 7.1) < .3)][:, 2].mean()
        for p in (e[1], e[-2]): Q = kurve([p, (p*[1, .5, .5] + np.array([sg*.80*k_, oh[1] - .30, z + .12])*[0, .5, .5])*[1, 1, 1] + [sg*.10, 0, 0], [sg*.90*k_, oh[1] - .22, z - .02], [sg*.90*k_, oh[1] + .18, z - .16]], 24); VV, TT, CC = _rohr(Q, .012, hexc('#eef5f3'), 5); f.dazu('gummi', Teil(VV, TT, CC, np.tile(hw, (len(VV), 1)), kante=.2))
    return f
def handschuhe(f, farbe='#5f8fd0'):   # duenne blaue Handschuhe mit Rollrand am Handgelenk
    V0 = base()[0]
    for s in ('Left', 'Right'):
        a, b = f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = b - a; L = np.linalg.norm(d); d = d/L; u = (f.V - a) @ d/L; arm = region(f, s + 'ForeArm', s + 'Hand', *[f'{s}Hand{n}{i}' for n in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)], ab=.5); f.hautfarbe[arm & (u > .84)] = hexc(farbe)
        q = arm & (abs(u - .84) < .05); c = a + d*L*.84; Q = f.V[q] - c; x = np.cross(d, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(d, x); ph = np.linspace(0, 2*np.pi, 37); R = []
        for p in ph: r_ = x*np.cos(p) + y*np.sin(p); l = Q @ r_; s_ = np.linalg.norm(Q - np.outer(l, r_) - np.outer(Q @ d, d), axis=1); R.append(l[(l > 0) & (s_ < .12)].max() if ((l > 0) & (s_ < .12)).any() else .3)
        R = np.array(R); R[-1] = R[0]
        for _ in range(3): R = (np.roll(R[:-1], 1) + 2*R[:-1] + np.roll(R[:-1], -1))/4; R = np.append(R, R[0])
        P = np.array([c + (x*np.cos(p) + y*np.sin(p))*(r_ + .012) for p, r_ in zip(ph, R)]); VV, TT, CC = _rohr(P, .034, hexc(farbe)*1.08, 8); f.dazu('rollrand', Teil(VV, TT, np.clip(CC, 0, 1), np.tile(f.nur(s + 'ForeArm'), (len(VV), 1)), kante=.4))
    return f
def aerztin():
    G1, G2 = '#2f9468', '#257a56'
    f = Figur(dict(id='k1_zahnarzt.aerztin', name='Aerztin', kopf=1.05, makro=dict(gender=0, age=.51, muscle=.44, weight=.40, height=.54), farben=dict(ringstark=0, nagel=None)))
    f.striche_gesicht().augen(weiss='#f6f1ea', licht=.115).mund(zahn='#f6f1e6'); f.haar(dict(weich=1, welle=.02, schwung=.3, stirn=38, pony=36, seite=4, hinten=-22, langvorn=0, lang=0, dicke=.035, farbe='#1d1412', reihen=3, breite=8, wild=.2, kante=.3, scheitel=0))
    haube(f, G1, G2); mundschutz(f); handschuhe(f); f.kleid('toigo_wool_pants', ['#e6ebe9']).kleid('shoes05', ['#e9ece9', '#b9c4c2']).kleid('toigo_polo_shirt', [G1], lift=.07, falten=.04); kragenring(f, G2, .16, 22, .58, .70); f.fertig(AUS + 'aerztin.glb')
FN = dict(mann=mann, aerztin=aerztin, probe=lambda: mann(True))
if __name__ == '__main__':
    for n in sys.argv[1:] or ('mann', 'aerztin'): FN[n](); print('fertig', n, flush=True)
