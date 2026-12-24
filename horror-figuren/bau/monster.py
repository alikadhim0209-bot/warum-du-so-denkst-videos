"""Verstoerende Zutaten fuer Monster (Regel des Nutzers, 24.12.: extrem ekelhaft und verstoerend). Kein Blut, keine Verletzungen an Menschen: der Ekel kommt aus falscher Anatomie.
ekel(f, art=..., seed=...) mit art: maul | augenlos | loecher | beulen | halb. Einzeln nutzbar: gebiss_wild, spalt, auge, beule, loch, faden, ader, lappen.
Punkte (x, y) liegen im Grundgesicht (Augenmitte .31,7.28; Mundwinkel .27,6.61; Kinn 0,6.2) und folgen jeder Mimik."""
import numpy as np
from figur import *

class Haft:
    """Sammelt Koerper, die an Hautpunkten haengen und deren Bewegung starr mitmachen."""
    def __init__(s, f): s.f = f; s.L = {}
    def punkt(s, x, y):
        f = s.f; I, B = anheften([(x, y)]); I, B = I[0], B[0][:, None]; p = (f.V[I]*B).sum(0); n = (f.Nk[I]*B).sum(0); n /= np.linalg.norm(n); return p, n, (f.W[I]*B).sum(0), {k: (v[I]*B).sum(0) for k, v in f.M.items()}
    def dazu(s, V, T, C, w, M, N=None, art='stoff', kante=.4, name='ekel'):
        n = len(V); s.f.dazu(name + art, Teil(V, T, C, np.tile(w, (n, 1)), {k: np.tile(v, (n, 1)) for k, v in M.items() if np.abs(v).max() > 1e-4}, N, art=art, kante=kante))

def _basis(n):
    a = np.cross(n, [0, 1, 0]); a /= max(np.linalg.norm(a), 1e-6); return a, np.cross(a, n)
def _rohr(P, r, farbe, m=6, spitze=None):
    P = np.asarray(P, float); r = np.broadcast_to(r, len(P)); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); V = []; C = []; a0 = np.array([.31, .2, .93]); k = len(P)
    for i in range(k):
        a = np.cross(tg[i], a0); a /= np.linalg.norm(a); b = np.cross(tg[i], a)
        for j in range(m): w = 2*np.pi*j/m; V.append(P[i] + r[i]*(np.cos(w)*a + np.sin(w)*b)); C.append(farbe if spitze is None else farbe*(1 - i/(k-1)) + spitze*(i/(k-1)))
    T = []
    for i in range(k - 1):
        for j in range(m): a, b = i*m + j, i*m + (j+1) % m; T += [(a, b, a+m), (b, b+m, a+m)]
    V.append(P[-1]); C.append(C[-1]); T += [((k-1)*m + j, (k-1)*m + (j+1) % m, len(V) - 1) for j in range(m)]
    return np.array(V), np.array(T), np.array(C)

def zahn(h, x, y, richt, l=.12, d=.022, farbe='#c9b98a', tief=.02, krumm=0.):
    """Ein Zahn, der aus der Haut waechst. richt = (dx, dy, dz) Zielrichtung."""
    p, n, w, M = h.punkt(x, y); r = np.array(richt, float); r /= np.linalg.norm(r); a = np.cross(r, [0, 0, 1.]); u = np.linspace(0, 1, 6)
    P = p - n*tief + np.outer(u*l, r) + np.outer(u**2*krumm*l, a); V, T, C = _rohr(P, d*np.sqrt(np.clip(1 - u**1.7, .02, 1)), hexc('#5a3d2c'), 6, hexc(farbe)); h.dazu(V, T, C, w, M, kante=.35)

def auge(h, x, y, r=.08, iris='#a8b060', weiss='#d9cfa4', vor=.35, blick=(0, 0), lid='#3a2024', schlitz=False):
    """Kleines Auge, das in der Haut sitzt, mit nassem Lidrand."""
    p, n, w, M = h.punkt(x, y); z = n*[.5, .6, 1.]; z /= np.linalg.norm(z); a, b = _basis(z); c = p - n*r*(1 - vor); g = z + a*blick[0] + b*blick[1]; g /= np.linalg.norm(g); a, b = _basis(g); V = []; T = []; C = []
    ring = [(0, '#070506'), (.20, '#070506'), (.20, iris), (.46, iris), (.46, '#1a1410'), (.52, '#1a1410'), (.52, weiss)] + [(q, weiss) for q in np.linspace(.62, 1.75, 8)]; m = 18
    for q, f in ring:
        for i in range(m):
            t = 2*np.pi*i/m; e = .35 if schlitz and q <= .2 else 1; V.append(c + r*(np.sin(q)*np.cos(t)*e*a + np.sin(q)*np.sin(t)*b*(1.6 if schlitz and q <= .2 else 1) + np.cos(q)*g)); C.append(hexc(f))
    for q in range(len(ring) - 1):
        for i in range(m): j, k = q*m + i, q*m + (i+1) % m; T += [(j, j+m, k), (k, j+m, k+m)]
    V = np.array(V); h.dazu(V, T, np.array(C), w, M, (V - c)/r, art='auge', kante=.4)
    a, b = _basis(n); K = [p + n*.012 + r*1.02*(np.cos(t)*a*1.15 + np.sin(t)*b*.92) for t in np.linspace(0, 2*np.pi, 20)]; V, T, C = _rohr(K, r*.20, hexc(lid)); h.dazu(V, T, C, w, M, kante=.3)

def beule(h, x, y, r=.07, farbe='#a08a78', kuppe='#d8c98a', hoch=.75):
    """Eiterbeule: gespannte Haut, gelbliche Kuppe, dunkler Hof."""
    p, n, w, M = h.punkt(x, y); a, b = _basis(n); V = []; T = []; C = []; m, k = 14, 7; hof = hexc('#5a2f33')
    for i in range(k):
        q = i/(k-1)
        for j in range(m):
            t = 2*np.pi*j/m; rr = r*np.cos(q*np.pi/2)**.8*(1 + .12*np.sin(3*t + x*40)); V.append(p + rr*(np.cos(t)*a + np.sin(t)*b) + n*(np.sin(q*np.pi/2)*r*hoch - .012))
            C.append(hof*(1-min(1, q*3)) + hexc(farbe)*min(1, q*3) if q < .5 else hexc(farbe)*(1 - (q-.5)*2) + hexc(kuppe)*(q-.5)*2)
    for i in range(k - 1):
        for j in range(m): A, B = i*m + j, i*m + (j+1) % m; T += [(A, B, A+m), (B, B+m, A+m)]
    h.dazu(np.array(V), np.array(T), np.array(C), w, M, kante=.35)

def loch(h, x, y, r=.035, rand='#8f7a68', innen='#0a0506', auge_=None):
    """Loch in der Haut mit wulstigem Rand; auge_ = Irisfarbe: etwas schaut heraus."""
    p, n, w, M = h.punkt(x, y); a, b = _basis(n); m = 14; el = 1 + .3*np.sin(x*97)
    V = [p + n*.004] + [p + n*.006 + r*(np.cos(t)*a*el + np.sin(t)*b) for t in np.linspace(0, 2*np.pi, m, endpoint=False)]; h.dazu(np.array(V), np.array([(0, 1 + j, 1 + (j+1) % m) for j in range(m)]), hexc(innen), w, M, np.tile(n, (m+1, 1)), kante=0)
    K = [p + n*.012 + r*(np.cos(t)*a*el + np.sin(t)*b) for t in np.linspace(0, 2*np.pi, 16)]; V, T, C = _rohr(K, r*.30, hexc(rand)); h.dazu(V, T, C, w, M, kante=.3)
    if auge_: auge(h, x, y, r*.72, auge_, vor=.15, lid=innen)

def faden(h, von, nach, r=.010, farbe='#b9b48a', durch=.10, haengt=None):
    """Zaeher Schleimfaden zwischen zwei Hautpunkten (folgt der Mimik) oder frei haengend (haengt = Laenge)."""
    p, n, w, M = h.punkt(*von); u = np.linspace(0, 1, 9)
    if haengt: P = p + n*.03 + np.outer(u*haengt, [0, -1, 0]) + np.outer(np.sin(u*3)*.02, [1, 0, 0]); V, T, C = _rohr(P, r*(.6 + .5*u**4*2.2), hexc(farbe)); h.dazu(V, T, C, w, M, kante=.15); return
    q, n2, w2, M2 = h.punkt(*nach); P = p + np.outer(u, q - p) + np.outer(np.sin(u*np.pi), n*.05 - np.array([0, durch, 0])); V, T, C = _rohr(P, r*(1.5 - np.sin(u*np.pi)), hexc(farbe)); m = 6; t = np.r_[np.repeat(u, m), 1][:, None]
    h.f.dazu('ekelstoff', Teil(V, T, C, w*(1-t) + w2*t, {k: M[k]*(1-t) + M2[k]*t for k in M if max(np.abs(M[k]).max(), np.abs(M2[k]).max()) > 1e-4}, art='stoff', kante=.15))

def lappen(h, P, l=.4, breit=.12, farbe='#8a7a6c'):
    """Haut, die sich geloest hat und herunterhaengt."""
    p, n, w, M = h.punkt(*P); a, _ = _basis(n); u = np.linspace(0, 1, 8); V = []; T = []; C = []
    for i, q in enumerate(u):
        for s_, z in ((-1, 0), (-.4, .02), (.4, .025), (1, 0)): V.append(p + n*(.01 + .06*np.sin(q*2.6)) + a*s_*breit/2*(1 - .75*q**2)*(1 + .2*np.sin(q*9)) + n*z + np.array([.02*np.sin(q*5), -l*q, 0])); C.append(hexc(farbe)*(1 - .45*q) + hexc('#4a2428')*.45*q)
    for i in range(7):
        for j in range(3): A = i*4 + j; T += [(A, A+1, A+4), (A+1, A+5, A+4), (A, A+4, A+1), (A+1, A+4, A+5)]
    h.dazu(np.array(V), np.array(T), np.array(C), w, M, np.tile(n, (len(V), 1)), kante=.6)

def ader(f, P, rng, d=.014, farbe='#2c1a2a', aeste=3):
    P = [np.array(q, float) for q in P]; f.st.strich([tuple(q) for q in P], d, farbe, 20, 'ende')
    for _ in range(aeste):
        i = rng.integers(0, len(P) - 1); a = P[i]*.5 + P[i+1]*.5; r = P[i+1] - P[i]; r = np.array([r[0]*.5 - r[1]*rng.choice([-.8, .8]), r[1]*.5 + r[0]*rng.choice([-.8, .8])]); f.st.strich([tuple(a), tuple(a + r*.5 + rng.normal(0, .012, 2)), tuple(a + r*.95)], d*.6, farbe, 10, 'ende')

def spalt(h, P, breit=.10, zaehne=14, rng=None, farbe='#1a0508', rand='#6a2a2c', l=.11):
    """Aufgerissener Spalt mit Zaehnen an beiden Raendern (Maul bis zum Ohr, zweiter Mund am Hals ...)."""
    f = h.f; K = kurve(P, 26); g = np.gradient(K, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); q = np.stack([-g[:, 1], g[:, 0]], 1); t = np.linspace(0, 1, 26); b = breit/2*np.sin(np.pi*np.clip(t*.94 + .06, 0, 1))**.55*(1 + .15*np.sin(t*21)); o, u = K + q*b[:, None], K - q*b[:, None]
    f.st.strich([tuple(x) for x in K], breit*1.05, farbe, 30, 'mitte', heben=.010)
    for S in (o, u): f.st.strich([tuple(x) for x in S[::5]] + [tuple(S[-1])], .030, rand, 34, 'voll', heben=.018)
    for i in range(zaehne):
        k = 1 + int((i + .5)*23/zaehne); S, v = (o, -1) if i % 2 else (u, 1); x, y = S[k]; r = q[k]*v; zahn(h, x, y, (r[0] + rng.normal(0, .25), r[1], .35 + rng.uniform(-.1, .2)), l*rng.uniform(.6, 1.25)*min(1, breit/.10), .020*rng.uniform(.8, 1.4), rng.choice(['#c9b98a', '#a8925e', '#d6cba6']), .015, rng.uniform(-.4, .4))

def kiefer_haengt(f, a=.3):
    """Unterkiefer haengt dauerhaft offen (Haut und Zaehne gemeinsam)."""
    f.V = f.V + f.M['kiefer']*a
    for t in f.teile.get('mund', []):
        if 'kiefer' in t.M: t.V = t.V + t.M['kiefer']*a

def wachse(f, tun, q, name='ekel'):
    """Alles, was tun() anbaut, steckt in Ruhe unsichtbar unter der Haut (Punkt q) und waechst mit dem Regler name heraus."""
    n = {k: len(v) for k, v in f.teile.items()}; tun()
    for k, L in f.teile.items():
        for t in L[n.get(k, 0):]: t.M = {**t.M, name: t.V - q}; t.V = np.tile(q, (len(t.V), 1))
def naht(h, P, r=.020, farbe='#2a1216', n=30, name='ekel'):
    """Rand der Maske: Wulst auf der Haut, der in Ruhe unter ihr liegt und jeder Mimik folgt."""
    X = [h.punkt(*x) for x in kurve(P, n)]; m = 6; o = np.array([x[0] + x[1]*.004 for x in X]); u = np.linspace(0, 1, n); V, T, _ = _rohr(o, r*(.35 + np.sin(np.pi*u)**.5*(.65 + .35*np.sin(u*47)**2)), hexc(farbe), m); I = np.r_[np.repeat(np.arange(n), m), n - 1]; N = np.array([X[i][1] for i in I]); M = {k: np.array([X[i][3][k] for i in I]) for k in X[0][3]}
    h.f.dazu('ekelstoff', Teil(V - N*.09, T, hexc(farbe), np.array([X[i][2] for i in I]), {**{k: v for k, v in M.items() if np.abs(v).max() > 1e-4}, name: N*.09}, art='stoff', kante=.35))
def halsfinger(f, seed=0, farbe='#8d8f86', name='finger'):
    """Lange Finger, die von innen aus dem weit offenen Maul kommen und sich ueber die Unterlippe legen. Wurzel im Rachen, nur bei vollem 'maul'."""
    rng = np.random.default_rng(seed); q = [557, 574, 591, 608]; L = f.V[q].mean(0) + f.M['maul'][q].mean(0); S = f.kopf; z0 = f.V[q][:, 2].max(); tief = np.array([0, L[1] + .42*S, z0 - .85*S])
    for x, l in ((-.150, .28), (-.052, .42), (.046, .37), (.140, .24)):
        k = kurve3([tief + [x*.6, 0, 0], [x*S*.9, L[1] + .34*S, z0 - .30*S], [x*S, L[1] + .25*S, z0 + .02*S], [x*S*1.05, L[1] + .10*S, z0 + .15*S], [x*S*1.1, L[1] - l*S, z0 + .10*S]], 22); u = np.linspace(0, 1, 22); r = S*(.047 + .010*np.exp(-((u - .46)/.05)**2) + .008*np.exp(-((u - .72)/.05)**2))*np.where(u > .93, .75, 1)
        V, T, C = _rohr(k, r, hexc(farbe), 9, hexc('#4c4a4c')); N = Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {name: V - tief}, art='stoff', kante=.7); N.V = np.tile(tief, (len(V), 1)); f.dazu('finger', N)
        a, b = k[-4], k[-1]; d = (b - a)/np.linalg.norm(b - a); V, T, C = _rohr([b - d*.05*S + [0, 0, .030*S], b + d*.02*S + [0, 0, .034*S], b + d*.10*S + [0, 0, .02*S]], S*np.array([.022, .020, .006]), hexc('#2b2522'), 6); N = Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)), {name: V - tief}, art='stoff', kante=.6); N.V = np.tile(tief, (len(V), 1)); f.dazu('finger', N)
def kurve3(P, n):
    from scipy.interpolate import PchipInterpolator
    P = np.array(P, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return PchipInterpolator(t/t[-1], P)(np.linspace(0, 1, n))

def ekel(f, art='maul', seed=0):
    rng = np.random.default_rng(seed); h = Haft(f)
    if art == 'maul':        # Maul bis hinter die Wangen aufgerissen, Zaehne kreuz und quer, Schleim
        kiefer_haengt(f, .55)
        for s_ in (1, -1):
            spalt(h, [(.25*s_, 6.61), (.38*s_, 6.69), (.50*s_, 6.86), (.585*s_, 7.06)], .20, 17, rng, l=.17)
            faden(h, (.36*s_, 6.73), (.38*s_, 6.60)); faden(h, (.46*s_, 6.86), (.49*s_, 6.74), .008); faden(h, (.42*s_, 6.62), None, .011, haengt=.42 if s_ > 0 else .28)
        for i in range(9): x = -.20 + .05*i; zahn(h, x, 6.66 + rng.uniform(0, .05), (rng.normal(0, .25), -1, .35), rng.uniform(.14, .30), .024, '#b8a676', krumm=rng.uniform(-.3, .3))
        for i in range(8): x = -.17 + .048*i; zahn(h, x, 6.53 - rng.uniform(0, .05), (rng.normal(0, .25), 1, .40), rng.uniform(.12, .26), .023, '#a8925e', krumm=rng.uniform(-.3, .3))
        for s_ in (1, -1): ader(f, [(.30*s_, 7.75), (.36*s_, 7.95), (.30*s_, 8.1)], rng); ader(f, [(.15*s_, 7.12), (.24*s_, 6.98), (.22*s_, 6.86)], rng)
    elif art == 'augenlos':  # Augen zugewachsen: Haut spannt sich darueber, dafuer Zaehne aus der Stirn-Naht
        for x in ('l', 'r'):
            for q in ('lid_', 'auf_', 'kneif_'):
                if q + x in f.M:
                    if q == 'lid_': f.V = f.V + f.M[q + x]*1.0
                    f.M[q + x] = f.M[q + x]*0
        for q in ('blinzeln', 'weit', 'schmal'): f.M[q] = f.M[q]*0
        f.teile.pop('augen', None)
        for s_ in (1, -1):
            for i in range(6): x = (.17 + .062*i)*s_; f.st.strich([(x, 7.40 - rng.uniform(0, .03)), (x + .01*s_, 7.27), (x - .004, 7.15 + rng.uniform(0, .03))], .012, '#3a2428', 12, 'mitte')
            f.st.strich([(.16*s_, 7.275), (.30*s_, 7.255), (.47*s_, 7.27)], .020, '#4a1c24', 20, 'mitte'); ader(f, [(.32*s_, 7.18), (.36*s_, 6.98), (.32*s_, 6.80), (.37*s_, 6.62)], rng, .016, '#171013', 4)
            faden(h, (.24*s_, 7.22), None, .012, '#4a4438', haengt=.34); faden(h, (.38*s_, 7.21), None, .010, '#4a4438', haengt=.22)
        spalt(h, [(-.015, 7.52), (.02, 7.68), (-.015, 7.84), (.012, 8.05)], .26, 21, rng, l=.17); lappen(h, (.44, 6.72), .42, .16, '#7d7a72'); lappen(h, (-.40, 6.52), .30, .12, '#7d7a72')
    elif art == 'loecher':   # Loecher wie ein Wespennest, aus manchen schaut etwas
        kiefer_haengt(f, .25)
        for cx, cy, n, rr, hell in ((.40, 6.88, 19, .30, 4), (-.26, 7.80, 17, .30, 3), (-.42, 6.74, 10, .20, 2)):
            P = []
            for _ in range(1500):
                a, q = rng.uniform(0, 6.3), rng.uniform(0, 1)**.5*rr; p = np.array([cx + np.cos(a)*q, cy + np.sin(a)*q*.95]); r = rng.uniform(.030, .072)*(1.2 - q/rr*.6)
                if all(np.hypot(*(p - o)) > (r + s)*1.25 for o, s in P) and not (.14 < abs(p[0]) < .50 and 7.13 < p[1] < 7.46): P.append((p, r))
                if len(P) == n: break
            for i, (p, r) in enumerate(P): loch(h, p[0], p[1], r, '#8a7c6c', auge_='#c8c060' if r > .040 and i % 2 == 0 and hell else None)
        faden(h, (.34, 6.78), None, .012, '#8a8458', haengt=.36); faden(h, (-.40, 6.66), None, .010, '#8a8458', haengt=.24)
        for i in range(7): zahn(h, -.21 + .07*i, 6.57, (rng.normal(0, .3), 1, .5), rng.uniform(.08, .20), .026, '#a89a6a', krumm=rng.uniform(-.5, .5))
    elif art == 'beulen':    # viele falsche Augen, Beulen, Zaehne ausserhalb des Mundes
        for x, y, r in ((-.07, 7.74, .150), (.23, 7.86, .095), (.50, 6.99, .105), (-.49, 7.00, .075), (-.36, 7.72, .070), (.12, 8.04, .055), (.45, 7.63, .050), (-.22, 7.98, .045)): auge(h, x, y, r, rng.choice(['#9aa04a', '#b89a3a', '#8a5a3a']), blick=tuple(rng.uniform(-.35, .35, 2)))
        for x, y, r in ((.37, 6.80, .125), (.48, 6.66, .075), (.27, 6.76, .050), (-.40, 6.77, .145), (-.27, 6.88, .060), (-.52, 6.62, .070), (-.24, 7.86, .055), (.36, 8.02, .06), (.13, 6.29, .085), (-.15, 6.33, .060), (.05, 7.08, .045), (.02, 6.36, .04), (.44, 6.90, .05), (-.44, 6.92, .05)): beule(h, x, y, r, '#94806e')
        for i in range(12): a = i/12*2*np.pi; zahn(h, .31*np.cos(a), 6.60 + .125*np.sin(a), (np.cos(a)*.5 + rng.normal(0, .3), np.sin(a), .5), rng.uniform(.12, .26), .025, '#c2b27c', krumm=rng.uniform(-.5, .5))
        faden(h, (.18, 6.50), None, .012, haengt=.46); faden(h, (-.10, 6.49), None, .010, haengt=.30)
    elif art == 'halb':      # eine Haelfte noch Mensch, die andere zerlaufen: Wange offen, Zahnreihe liegt frei, kleine Augen wachsen nach
        kiefer_haengt(f, .18); spalt(h, [(-.24, 6.61), (-.36, 6.66), (-.47, 6.79), (-.54, 7.0)], .24, 17, rng, l=.15); faden(h, (-.36, 6.71), (-.38, 6.58)); faden(h, (-.46, 6.82), (-.47, 6.70), .008); faden(h, (-.40, 6.56), None, .012, haengt=.44)
        for x, y, r in ((-.40, 7.66, .100), (-.57, 7.14, .070), (-.28, 7.86, .055), (-.20, 7.10, .050)): auge(h, x, y, r, '#5f8fae', blick=tuple(rng.uniform(-.3, .3, 2)))
        lappen(h, (-.33, 7.13), .30, .13, '#8f877a'); lappen(h, (-.50, 6.62), .34, .11, '#8f877a')
        for P in ([(-.12, 7.62), (-.20, 7.80), (-.14, 7.98)], [(-.10, 7.10), (-.20, 6.94), (-.17, 6.78)], [(-.02, 6.42), (-.10, 6.32), (-.06, 6.2)]): ader(f, P, rng, .016, '#1c1118', 4)
    elif art == 'maske':     # Mamas Gesicht ist nur uebergezogen: Rand loest sich an Schlaefe und Kiefer, darunter gehen fremde Augen auf (Regler 'ekel'), Finger kommen aus dem Hals ('finger')
        for s_ in (1, -1):
            naht(h, [(.33*s_, 7.98), (.50*s_, 7.72), (.585*s_, 7.40), (.575*s_, 7.02), (.50*s_, 6.70), (.33*s_, 6.36), (.06*s_, 6.24)], .026)
            for i in range(5): x, y = [(.57, 7.30), (.575, 7.06), (.54, 6.84), (.46, 6.62), (.53, 7.60)][i]; p = h.punkt(x*s_, y); wachse(f, lambda: lappen(h, (x*s_, y), rng.uniform(.10, .26), rng.uniform(.05, .10), '#a39c8e'), p[0] - p[1]*.09)
        A = [(-.06, 7.72, .125), (.22, 7.86, .080), (.40, 6.96, .110), (-.43, 6.92, .085), (-.27, 6.98, .050)] if seed < 5 else [(.08, 7.72, .145), (-.24, 7.82, .095), (-.41, 6.96, .120), (.45, 7.00, .090), (-.03, 7.98, .060), (.33, 6.80, .065), (.37, 7.74, .065)]
        for x, y, r in A: p = h.punkt(x, y); wachse(f, lambda: auge(h, x, y, r, '#6b4a2a', vor=.30, blick=tuple(rng.uniform(-.35, .35, 2)), lid='#5b3a40'), p[0] - p[1]*.09)
        if 'maul' in f.M: halsfinger(f, seed)
