"""Figuren fuer den Film "Sechs Minuten". Aufruf: python3 nadel.py [name ...]  ->  web/modelle/nd-<name>.glb
Baut nur auf alle.py/figur.py auf. Blau gibt es im ganzen Film nur an den Handschuhen (und am Blaulicht)."""
import sys, os
from alle import *
FM = {}
def fig(fn): FM[fn.__name__] = fn; return fn
HAND = [x + n for x in ('',) for n in ('Hand',)] + [f'{n}{i}' for n in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb') for i in (1, 2, 3)]
NITRIL = '#1f8fe8'
def kapuze_weich(f, farbe, innen):
    """Stoffkapuze: liegt dicht am Kopf, Saum rahmt das Gesicht, weiche Falten, faellt hinten und seitlich auf die Schultern"""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; na, ne = 72, 30; A0 = np.radians(46); hk = K.c - f.g('Neck'); FA = hexc(farbe); V = []; C = []; T = []; W = []; u0, u1 = f.nur('Head'), f.nur('Spine2')*.6 + f.nur('Neck')*.4
    def pkt(q, w, dick):   # q 0..1 vom linken Saum ueber den Hinterkopf zum rechten, w 0..1 Scheitel bis Schulter
        a = A0 + (2*np.pi - 2*A0)*q; e = np.radians(90 - 150*w); rand = min(q, 1-q)*2; hinten = np.sin(np.pi*q)**2
        falte = .030*np.sin(q*31 + w*7) *np.clip(w*2 - .5, 0, 1) + .026*np.sin(w*26 + 5*rand)*np.exp(-(rand/.55)**2) + .034*np.sin(w*19 - q*9)*hinten*np.clip(w*1.6 - .35, 0, 1)
        r = K.r(a, max(e, np.radians(-14))) + (dick + .10*hinten + falte)*S; p = K.c + K.richt(a, e)*r
        if e < np.radians(-14): t = (np.radians(-14) - e)/np.radians(46); h = np.array([np.sin(a), 0, np.cos(a)]); y0 = K.c[1] + np.sin(np.radians(-14))*r; t2 = t*t*(3 - 2*t); p = np.array([0, y0 - 1.30*S*t, K.c[2] - .10*S*t]) + h*(r*.97*(1 - t2) + (1.28 + falte*2.6)*S*t2)
        p[2] -= .10*S*hinten*max(0, np.sin(e))**.5; p[1] += .06*S*hinten*max(0, np.sin(e)); return p
    for i in range(na + 1):
        for j in range(ne + 1): w = j/ne; V.append(pkt(i/na, w, .19)); t = np.clip((w - .69)/.3, 0, 1); W.append(u0*(1-t) + u1*t); C.append(FA*(1 - .10*(np.sin(i/na*31 + w*7) > .82)*(w > .45)))
    m = ne + 1
    for i in range(na):
        for j in range(ne): a, b = i*m + j, (i+1)*m + j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); f.dazu('kapuze', Teil(V, T, np.array(C), np.array(W), kante=.9)); I = V - (V - K.c)/np.linalg.norm(V - K.c, axis=1, keepdims=True)*.07*S; f.dazu('kapuze', Teil(I, [(a, c, b) for a, b, c in T], hexc(innen), np.array(W), kante=0))
    # Stirnbogen: schliesst oben von Saum zu Saum, weicher Wulst als Rand
    V = []; T = []; W = []; nb, nt = 24, 8
    for i in range(nb + 1):
        a = -A0 + 2*A0*i/nb
        for j in range(nt + 1): e = np.radians(38 + 52*j/nt); V.append(K.c + K.richt(a, e)*(K.r(a, e) + (.19 + .016*np.sin(j*1.9 + a*3))*S)); W.append(u0)
    for i in range(nb):
        for j in range(nt): a, b = i*(nt+1) + j, (i+1)*(nt+1) + j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); f.dazu('kapuze', Teil(V, T, FA, np.array(W), kante=.6)); f.dazu('kapuze', Teil(V - (V - K.c)/np.linalg.norm(V - K.c, axis=1, keepdims=True)*.07*S, [(a, c, b) for a, b, c in T], hexc(innen), np.array(W), kante=0))
    L = [pkt(0, w, .19) for w in np.linspace(.96, .36, 16)] + [K.c + K.richt(a, np.radians(37))*(K.r(a, np.radians(37)) + .19*S) for a in np.linspace(A0*.93, -A0*.93, 13)] + [pkt(1, w, .19) for w in np.linspace(.36, .96, 16)]
    L = np.array(L); L = np.vstack([L[:1], .25*L[:-2] + .5*L[1:-1] + .25*L[2:], L[-1:]]); V = []; T = []; W = []; nr = 10
    for i, p in enumerate(L):
        d = L[min(i+1, len(L)-1)] - L[max(i-1, 0)]; d /= np.linalg.norm(d); o = p - K.c; o -= d*(o @ d); o /= np.linalg.norm(o); q = np.cross(d, o); r = .062*S*(1 + .13*np.sin(i*2.1))
        t = np.clip((K.c[1] - p[1] - .55*S)/(1.0*S), 0, 1)
        for j in range(nr): b = 2*np.pi*j/nr; V.append(p + (o*np.cos(b) + q*np.sin(b))*r); W.append(u0*(1-t) + u1*t)
    for i in range(len(L)-1):
        for j in range(nr): a, b, c, e = i*nr + j, i*nr + (j+1) % nr, (i+1)*nr + j, (i+1)*nr + (j+1) % nr; T += [(a, c, b), (b, c, e)]
    f.dazu('kapuze', Teil(np.array(V), T, hexc(farbe)*1.12, np.array(W), kante=.8)); return f
def unterarm(f, V=None):
    """Anteil vom Ellbogen (0) zum Handgelenk (1) je Koerperpunkt, sonst -9"""
    V = f.V if V is None else V; w = np.full(len(V), -9.)
    for s in ('Left', 'Right'): m = region(f, s + 'ForeArm', s + 'Hand', ab=.5); e, h = f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = h - e; w[m] = ((V[m] - e) @ d)/(d @ d)
    return w
def armhaut(f, ab=.45): """Haut des Unterarms bleibt im Aermel stehen: das Handgelenk verschwindet rund im Stoff"""; f.weg -= set(np.where(unterarm(f) > ab)[0].tolist()); return f
def handschuhe(f, farbe=NITRIL):
    """Einmalhandschuhe: eine geschlossene duenne Huelle ueber Hand und Handgelenk, die Stulpe verschwindet im Aermel"""
    armhaut(f); return f.huelle(lambda V: region(f, *HAND, ab=.35) | (unterarm(f, V) > .60), .030, farbe, glatt=0, name='handschuh', kante=1.)
def beine_frei(f, bis):
    """Hose unter dem Mantel weglassen, damit beim Gehen nichts durch den Stoff stoesst"""
    y = f.V[:, 1].min() + bis + .35
    for t in f.teile['kleidung'][:1]: t.T = t.T[~(t.V[:, 1][t.T] > y).all(1)]
    return f
def ohrenschuetzer(f, farbe='#1b1c22', polster='#8a2f2c'):
    K = f.kf; B = [K.p(np.radians(a), np.radians(e), .16) for a, e in [(90, 0), (90, 20), (90, 40), (90, 60), (90, 80)]] + [K.p(np.radians(-90), np.radians(e), .16) for e in (80, 60, 40, 20, 0)]; B = kurve(B, 4) if 0 else B
    for p, q in zip(B, B[1:]): c = (p + q)/2; d = q - p; f.an('Head', quader(np.linalg.norm(d) + .05, .09, .26, c, farbe, rotz(np.degrees(np.arctan2(d[1], d[0])))), name='kopfhoerer')
    for sx in (1, -1):
        f.an('Head', dreh([(0, -.10), (.40, -.10), (.44, -.02), (.42, .06), (0, .06)], 24, p=K.p(np.radians(90*sx), 0, .10), farbe=polster, rot=rotz(-90*sx)), name='kopfhoerer')
        f.an('Head', dreh([(0, 0), (.34, 0), (.36, .10), (.30, .20), (.12, .23), (0, .23)], 24, p=K.p(np.radians(90*sx), 0, .16), farbe=farbe, rot=rotz(-90*sx)), name='kopfhoerer')
    return f
from PIL import Image, ImageDraw, ImageFont
def schrift(gr):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, gr)
    return ImageFont.load_default(gr)
def rechtecke(im, gmax=10):
    """Bild (RGBA) in gleichfarbige Rechtecke zerlegen -> [(x0,y0,x1,y1,farbe)]; Durchsichtiges faellt weg"""
    A = np.asarray(im.convert('RGBA')).astype(int); h, w = A.shape[:2]; frei = A[..., 3] > 127; R = []
    for y in range(h):
        for x in range(w):
            if not frei[y, x]: continue
            c = A[y, x, :3]; x1 = x
            while x1 < w and x1 - x < gmax and frei[y, x1] and (A[y, x1, :3] == c).all(): x1 += 1
            y1 = y + 1
            while y1 < h and y1 - y < gmax and frei[y1, x:x1].all() and (A[y1, x:x1, :3] == c).all(): y1 += 1
            frei[y:y1, x:x1] = False; R.append((x, y, x1, y1, '#%02x%02x%02x' % tuple(c)))
    return R
def druck(f, im, lage, W, name='druck'):
    """Aufdruck: lage(u, v) -> Punkt, u,v in 0..1 (v von oben). W = Gewichtszeile oder Funktion der Punkte"""
    w, h = im.size; V = []; T = []; C = []
    for x0, y0, x1, y1, c in rechtecke(im):
        o = len(V); V += [lage(x/w, y/h) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; T += [(o, o+2, o+1), (o, o+3, o+2)]; C += [hexc(c)]*4
    V = np.array(V); f.dazu(name, Teil(V, T, np.array(C), W(V) if callable(W) else np.tile(W, (len(V), 1)), art='tusche', kante=0)); return f
def flaeche_auf(f, x0, y0, b, h, vorn=True, heben=.05, quelle='kleidung'):
    """glatte Flaeche auf der Kleidung: liefert z(x, y) als Ausgleichsflaeche 2. Grades"""
    P = np.vstack([t.V for t in f.teile[quelle]]); m = (abs(P[:, 0] - x0) < b*.6) & (abs(P[:, 1] - y0) < h*.8) & ((P[:, 2] > 0) if vorn else (P[:, 2] < .2)); q = P[m]
    G = {}
    for p in q: k = (round(p[0]/.18), round(p[1]/.18)); G[k] = p if k not in G or (p[2] > G[k][2]) == vorn else G[k]
    q = np.array(list(G.values())); a, c = q[:, 0] - x0, q[:, 1] - y0; A = np.stack([a*0 + 1, a, c, a*a, c*c, a*c], -1); k = np.linalg.lstsq(A, q[:, 2], rcond=None)[0]; r = q[:, 2] - A @ k; e = r.max() if vorn else r.min(); e = np.clip(e, -.12, .12)
    return lambda x, y: float(np.array([1, x-x0, y-y0, (x-x0)**2, (y-y0)**2, (x-x0)*(y-y0)]) @ k + e*.6 + (heben if vorn else -heben))

def schneide(t, w, c):
    """Netz an der Linie w = c sauber teilen (w = ein Wert je Punkt). Gibt die neuen Werte zurueck"""
    V, C, W, N, T, w = list(t.V), list(np.broadcast_to(t.C, (len(t.V), 3))), list(t.W), list(t.N), [], list(w); da = {}
    def mitte(a, b):
        k = (min(a, b), max(a, b))
        if k not in da:
            u = (c - w[a])/(w[b] - w[a]); da[k] = len(V); V.append(V[a]*(1-u) + V[b]*u); C.append(C[a]*(1-u) + C[b]*u); W.append(W[a]*(1-u) + W[b]*u); N.append(N[a]*(1-u) + N[b]*u); w.append(c)
        return da[k]
    for tr in t.T.tolist():
        s = [w[i] > c for i in tr]
        if sum(s) in (0, 3) or np.ptp([w[i] for i in tr]) > 20: T.append(tr); continue
        i = s.index(True) if sum(s) == 1 else s.index(False); a, b, d = tr[i], tr[(i+1) % 3], tr[(i+2) % 3]; p, q = mitte(a, b), mitte(a, d); T += [[a, p, q], [p, b, d], [p, d, q]]
    t.V, t.C, t.W, t.N, t.T = np.array(V), np.array(C), np.array(W), np.array(N), np.array(T); return np.array(w)
def band(f, t, w, lo, hi, farbe=None, name='kleidung'):
    """Streifen lo..hi aus dem Kleidungsstueck t schneiden und einfaerben (farbe None = wegwerfen)"""
    w = schneide(t, w, lo); w = schneide(t, w, hi); m = w[t.T]; d = (m.min(1) >= lo - 1e-6) & (m.max(1) <= hi + 1e-6); q = t.T[d]; t.T = t.T[~d]
    if farbe and len(q): u, inv = np.unique(q, return_inverse=True); f.dazu(name, Teil(t.V[u] + t.N[u]*.012, inv.reshape(-1, 3), np.tile(hexc(farbe), (len(u), 1)), t.W[u], N=t.N[u], kante=.7))
    return w
def lauf(f, t):
    """Wert je Punkt: Rumpf = Hoehe, Aermel = 100 + Anteil vom Ellbogen zur Hand (Unterarm)"""
    kn = {n: i for i, n in enumerate(f.kn)}; w = t.V[:, 1].copy()
    for s in ('Left', 'Right'):
        A = t.W[:, [kn['mixamorig:' + s + x] for x in ('Arm', 'ForeArm', 'Hand')]].sum(1) > .5; e, h = f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = h - e; w[A] = 100 + ((t.V[A] - e) @ d)/(d @ d)
    return w
def schal(f, farbe, r=.30, R=.62, y=.10):
    """dicker Schal: zwei verdrehte Wuelste um den Hals, ein Ende haengt vorn"""
    c = f.g('Neck') + np.array([0, y, .02]); V = []; T = []; C = []; na, ne = 48, 12
    for k in range(2):
        o = len(V)
        for i in range(na + 1):
            a = 2*np.pi*i/na; q = r*(.92 + .12*np.sin(a*5 + k*2)); m = c + np.array([np.sin(a)*(R + k*.05), k*.30 - .10*np.cos(a) + .06*np.sin(a*2 + k), np.cos(a)*(R*.98 + k*.02)])
            for j in range(ne): b = 2*np.pi*j/ne; V.append(m + np.array([np.sin(a)*np.cos(b)*q, np.sin(b)*q*.78, np.cos(a)*np.cos(b)*q])); C.append(hexc(farbe)*(1 - .10*(np.sin(a*9 + b*2) > .55)))
        for i in range(na):
            for j in range(ne): a, b, d, e = o + i*ne + j, o + i*ne + (j+1) % ne, o + (i+1)*ne + j, o + (i+1)*ne + (j+1) % ne; T += [(a, d, b), (b, d, e)]
    V = np.array(V); u = f.nur('Spine2')*.65 + f.nur('Neck')*.35; f.dazu('schal', Teil(V, T, np.array(C), np.tile(u, (len(V), 1)), kante=.9)); return f
def schalende(f, farbe, x0=.10, l=1.75, b=.36):
    """vorn herabhaengendes Schalende, liegt auf dem Mantel, mit Fransen"""
    P = np.vstack([t.V for t in f.teile['kleidung']]); P = P[(abs(P[:, 0] - x0) < b) & (P[:, 2] > 0)]; y0 = f.g('Neck')[1] + .16; n, m = 22, 9; ys = [y0 - l*i/(n-1) for i in range(n)]
    zs = np.array([max([P[abs(P[:, 1] - y) < .14][:, 2].max(initial=-9), f.g('Neck')[2] + .66 if i < 5 else -9]) for i, y in enumerate(ys)]); zs = np.convolve(np.pad(np.maximum.accumulate(zs) if False else zs, 2, 'edge'), np.ones(5)/5, 'valid') + .21 + .16*np.exp(-((np.arange(n) - 5)/3.)**2); k_ = np.clip(np.arange(n)/4, 0, 1); k_ = k_*k_*(3 - 2*k_); zs = (f.g('Neck')[2] + .60)*(1 - k_) + zs*k_; V = []; T = []; C = []
    for i, y in enumerate(ys):
        for j in range(m): q = j/(m-1)*2 - 1; V.append([x0 + q*b*(.86 + .14*i/n), y, zs[i] + .05*np.cos(q*5.5) - .10*q*q]); C.append(hexc(farbe)*(.90 if i in (16, 17) else 1.))
    for i in range(n-1):
        for j in range(m-1): a = i*m + j; T += [(a, a+m, a+1), (a+1, a+m, a+m+1)]
    for j in range(8):
        o = len(V); q = (j + .5)/8*2 - 1; z = zs[-1] - .10*q*q; x = x0 + q*b
        for dx, dy in ((-.03, .02), (.03, .02), (-.018, -.26), (.018, -.26)): V.append([x + dx, ys[-1] + dy, z + .02]); C.append(hexc(farbe)*.93)
        T += [(o, o+2, o+1), (o+1, o+2, o+3)]
    V = np.array(V, float); R = V - [0, 0, .06]; k = len(V); T = T + [(c + k, b_ + k, a + k) for a, b_, c in T]; V = np.vstack([V, R]); C = np.array(C + C); u = f.nur('Spine2'); f.dazu('schalende', Teil(V, T, C, np.tile(u, (len(V), 1)), kante=.7)); return f
def guertel(f, y, farbe, schnalle, h=.30):
    """Guertel folgt dem Umriss der Taille: unten auf dem Rock, oben eng an der Jacke, nicht auf einem Einheitsoval"""
    K = f.teile['kleidung']; n = 64; V = []; T = []; A = np.arange(n)*2*np.pi/n; D = np.c_[np.sin(A), np.cos(A)]; J, Ro = K[-2].V, K[-1].V
    q = J[(abs(J[:, 0]) < 2) & (abs(J[:, 1] - y) < .15)]; z0 = (q[:, 2].max() + q[:, 2].min())/2
    def umriss(P): C = P[abs(P[:, 0]) < 2][:, [0, 2]] - [0, z0]; tr = (C @ D.T).max(0); return np.min(np.where(D @ D.T > .05, tr[None]/np.maximum(D @ D.T, .05), 99), 1)
    ob = umriss(J[(J[:, 1] > y + h/2 - .10) & (J[:, 1] < y + h/2 + .25)]) + .06; un = np.maximum(umriss(np.vstack([J, Ro])[(np.r_[J, Ro][:, 1] > y - h/2 - .06) & (np.r_[J, Ro][:, 1] < y + .02)]), ob - .02) + .06
    rz = (ob[0] + un[0])/2
    for r_, yy in ((-.10, -h/2), (.03, -h/2), (.05, -h/2 + .04), (.05, h/2 - .04), (.03, h/2), (-.14, h/2)):
        k = yy/h + .5; R = un*(1-k) + ob*k
        for i in range(n): V.append([D[i, 0]*(R[i] + r_), y + yy, z0 + D[i, 1]*(R[i] + r_)])
    for i in range(5):
        for j in range(n): a, b = i*n + j, i*n + (j+1) % n; T += [(a, b, a+n), (b, b+n, a+n)]
    V = np.array(V); f.an('Hips' if 0 else 'Spine', (V, np.array(T), np.tile(hexc(farbe), (len(V), 1))), name='guertel'); f.an('Spine', quader(.34, h*1.12, .06, [0, y, z0 + rz + .07], schnalle), name='schnalle', kante=.8); return f

def naht(f): return f.teile['kleidung'][-1].V[:, 1].max() - .12
def jacke(f, farbe, ab):
    """lange Jacke bis ueber die Huefte, Saum sauber waagerecht, Bund und Reissverschluss"""
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', ab=.6) & (V[:, 1] > hy - 1.0), ab, farbe, glatt=5, falten=.03); t = f.teile['kleidung'][-1]; w = lauf(f, t)
    w = band(f, t, w, hy - 9, hy - .62); w = band(f, t, w, hy - .62, hy - .36, dunkler(farbe)); band(f, t, w, 100.90, 100.99, dunkler(farbe))
    ys = np.linspace(hy - .55, ny - .25, 26); z = np.array([(lambda q: q[:, 2].max() if len(q) else np.nan)(t.V[(abs(t.V[:, 1] - y) < .28) & (abs(t.V[:, 0]) < .4)]) for y in ys]); g_ = ~np.isnan(z); z = np.interp(ys, ys[g_], z[g_]) + .03; V = []; T = []; W = []
    for y, zz in zip(ys, z):
        u = np.clip((y - hy)/2, 0, 1)
        for x in (-.03, .03): V.append((x, y, zz)); W.append(f.nur('Hips')*(1-u) + f.nur('Spine1')*u)
    for i in range(25): a = 2*i; T += [(a, a+1, a+2), (a+1, a+3, a+2)]
    f.dazu('leiste', Teil(np.array(V), T, hexc('#0b090c'), np.array(W), art='tusche', kante=0)); return t
def dunkler(h, d=.72): return '#' + ''.join('%02x' % int(int(h[i:i+2], 16)*d) for i in (1, 3, 5))

@fig
def frau():       # Anfang dreissig, dunkelbraune schulterlange Haare, weinroter Mantel, heller Schal, dunkle Jeans, Stiefeletten
    f = Figur(dict(name='Die Frau', makro=dict(gender=0, age=.46, muscle=.42, weight=.40, height=.52), form={**GROSS, 'head/head-oval': .8, 'nose/nose-point-up': .4, 'nose/nose-scale-horiz-decr': .4, 'chin/chin-width-decr': .4, 'mouth/mouth-lowerlip-volume-incr': .6, 'mouth/mouth-upperlip-volume-incr': .4, 'lr:cheek/cheek-bones-incr': .6}, strecken=dict(Neck=1.15), farben=dict(haut='#e9c6ae', lippe='#b4545a', wange='#dc8f80', ringstark=.35, ring='#94646c', nagel='#8e2f3c')))
    f.striche_gesicht(jung=1, ringe=1, wimpern=4, form='normal', brauen=.055, braue='#33201a').augen(rp=.13, ri=.41, iris='#5b7a46').mund(zahn='#f6f1e6')
    for t in f.teile['mund'][:2]: k = np.clip((t.V[:, 1] - 6.14)/.10, 0, 1); t.V[:, 2] -= .10*k*k*(3 - 2*k)   # Zahnfleisch zurueck, damit es nie durch die Oberlippe sticht
    f.haar(dict(pony=26, seite=-24, hinten=-44, langvorn=1.25, lang=1.0, farbe='#3a2219', breite=18, wild=.8, dicke=.13, bausch=.35, scheitel=22, stirn=40))
    f.kleid('toigo_wool_pants', ['#2a2c36']).kleid('toigo_ankle_boots_female', ['#3b2219'])
    mantel(f, '#8c2231', .19, 5.2, .22); r_ = f.teile['kleidung'][-1]; k_ = np.clip((naht(f) - r_.V[:, 1])/1.3, 0, 1)[:, None]; r_.V += (r_.N*[1, 0, 1])*(.14*k_ - .09*(1 - k_)); guertel(f, naht(f), '#3b2219', '#c9a550'); f.teile['kragen'] = []; kragenring(f, '#8c2231', .44, 34, .95, 1.02); schal(f, '#e6dcc4'); schalende(f, '#e6dcc4'); return armhaut(f)

@fig
def mann():       # der Verfolger: gross, dunkle Kapuzenjacke, schwarzes Tuch vor Mund und Nase, blaue Handschuhe
    f = Figur(dict(name='Der Mann', makro=dict(gender=1, age=.60, muscle=.62, weight=.42, height=.68), form={**GROSS, 'lr:eyes/eye-scale-incr': .9, 'head/head-rectangular': .8, 'nose/nose-hump-incr': .6}, farben=dict(haut='#a99a8e', ringstark=1.2, ring='#2c2630', nagel=None)))
    f.striche_gesicht(form='boese', falten=1, ringe=3, brauen=.08, braue='#0d0b0c').augen(rp=.09, ri=.30, iris='#6d7a72').mund()
    f.haar(dict(pony=34, seite=0, hinten=-26, farbe='#141114', dicke=.05, wild=.3, reihen=2, breite=12)); maske(f, '#17171b')
    f.kleid('toigo_wool_pants', ['#1d1e23']).kleid('culturalibre_male_boots' if 0 else 'toigo_ankle_boots_male', ['#0d0d10'])
    jacke(f, '#2c2e35', .32)
    for n in list(f.teile):
        if 'maskenfalte' in n: 
            for t in f.teile[n]: t.C = t.C*0 + hexc('#0c0d10')
    schal(f, '#1b1c21', .34, .66, -.12); schal(f, '#1b1c21', .26, .56, .34); kapuze_weich(f, '#2c2e35', '#17181d'); return handschuhe(f)

@fig
def sani():       # der falsche Sanitaeter: Mitte vierzig, freundlich, kurzer dunkler Bart, rote Einsatzjacke mit Leuchtstreifen, blaue Handschuhe
    f = Figur(dict(name='Der Sanitäter', makro=dict(gender=1, age=.60, muscle=.55, weight=.55, height=.60), form={**GROSS, 'head/head-round': .5, 'nose/nose-volume-incr': .4, 'mouth/mouth-scale-horiz-incr': .9, 'lr:cheek/cheek-volume-incr': .5, 'lr:cheek/cheek-bones-incr': .5}, farben=dict(haut='#dcae90', lippe='#a8655a', wange='#cf8069', ringstark=.35, ring='#8a5f58', nagel=None), mimikstaerke=dict(grinsen=1.2)))
    f.striche_gesicht(ringe=1, falten=1, brauen=.08, braue='#3a261b').augen(rp=.12, ri=.37, iris='#6a4a2c').mund(zahn='#f6f2e6', gross=1.15); bart(f, '#4a3226')
    f.haar(dict(pony=34, seite=2, hinten=-26, farbe='#3a261b', dicke=.09, wild=.5, reihen=2, stirn=44, breite=14, scheitel=26))
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; b = f.V[:, 1].min(); f.kleid('cortu_cargo_pants', ['#8e1f22']).kleid('toigo_ankle_boots_male', ['#111217'])
    t = jacke(f, '#c42a2a', .36); w = lauf(f, t)
    for lo, hi in ((hy + .45, hy + .72), (ny - 1.95, ny - 1.68), (100.42, 100.56)): w = band(f, t, w, lo, hi, '#e9eef0')
    kragenring(f, '#2a2b33', .34, 0, .56, .80); f.teile['probe'] = [Teil(t.V, t.T, t.C, t.W)]
    im = Image.new('RGBA', (190, 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.fontmode = '1'; s_ = schrift(26); d.text((95 - d.textlength('RETTUNG', font=s_)/2, 0), 'RETTUNG', font=s_, fill='#f4f6f7'); x1, y1, b1, h1 = .72, ny - 1.36, .92, .15; z = flaeche_auf(f, x1, y1, b1, .3, True, .05, 'probe'); druck(f, im, lambda u, v: (x1 + (u - .5)*b1, y1 + (.5 - v)*h1, z(x1 + (u - .5)*b1, y1 + (.5 - v)*h1)), f.nur('Spine2'), 'aufdruck')
    del f.teile['probe']; return handschuhe(f)

@fig
def kioskmann():  # Verkaeufer: Ende fuenfzig, rundlich, Halbglatze, olivgruene Strickweste, grosse Kopfhoerer
    f = Figur(dict(name='Der Verkäufer', makro=dict(gender=1, age=.72, muscle=.4, weight=.78, height=.40), form={**GROSS, 'head/head-round': .9, 'nose/nose-volume-incr': .8, 'neck/neck-double-incr': .6}, farben=dict(haut='#cf9f82', lippe='#995e50', wange='#c07560', ringstark=.6, ring='#7a5650')))
    f.striche_gesicht(ringe=2, falten=2, brauen=.09, braue='#6e6962').augen(rp=.12, ri=.35, iris='#4a3a2a').mund(); f.haar(dict(pony=40, seite=2, hinten=-30, farbe='#6e6962', dicke=.06, wild=.6, reihen=2, stirn=50, breite=12))
    f.kleid('toigo_wool_pants', ['#4a4038']).kleid('shoes03', ['#1b1714']).kleid('toigo_fisherman_sweater', ['#5f6b38'], lift=.10, falten=.04); kragenring(f, '#56612f', .26, 0, .60, .74); return ohrenschuetzer(f)

@fig
def pass1():      # Passant: Mann im grauen Mantel
    f = Figur(dict(name='Passant 1', makro=dict(gender=1, age=.66, muscle=.45, weight=.5, height=.6), form={**GROSS, 'head/head-square': .6}, farben=dict(haut='#d8b096', lippe='#9d665a', ringstark=.5)))
    f.striche_gesicht(ringe=2, falten=1, brauen=.07, braue='#5a5048').augen(rp=.12, ri=.35, iris='#4d5b46').mund(); f.haar(dict(pony=36, seite=0, hinten=-26, farbe='#7d766c', dicke=.07, wild=.4, reihen=2, breite=13)); f.kleid('toigo_wool_pants', ['#2f2c2a']).kleid('shoes03', ['#141216']); mantel(f, '#75706a', .18, 4.8, .22); beine_frei(f, 4.8); return armhaut(f)
@fig
def pass2():      # Passantin: gruener Regenmantel
    f = Figur(dict(name='Passantin 2', makro=dict(gender=0, age=.62, muscle=.4, weight=.55, height=.42), form={**GROSS, 'head/head-round': .6}, farben=dict(haut='#8d6146', lippe='#7a413c', ringstark=.4, ring='#5a3a30')))
    f.striche_gesicht(ringe=1, wimpern=3, brauen=.05, braue='#17110f').augen(rp=.13, ri=.38, iris='#3a2214').mund(); f.haar(dict(pony=30, seite=-10, hinten=-34, langvorn=.4, lang=.3, farbe='#1b1413', wild=1.4, dicke=.16, breite=18, bausch=.6)); f.kleid('toigo_wool_pants', ['#3b3440']).kleid('toigo_ankle_boots_female', ['#1f1a18']); mantel(f, '#3f7a52', .19, 4.4, .34); beine_frei(f, 4.4); return armhaut(f)
@fig
def pass3():      # Passant: junger Mann, senfgelber Pulli, dunkle Weste
    f = Figur(dict(name='Passant 3', makro=dict(gender=1, age=.46, muscle=.5, weight=.35, height=.55), form={**GROSS, 'head/head-oval': .6}, farben=dict(haut='#e6c4ab', lippe='#b06a5e', ringstark=.4)))
    f.striche_gesicht(ringe=1, brauen=.06, braue='#6b4424').augen(rp=.12, ri=.38, iris='#6b4a2c').mund(); f.haar(dict(pony=22, seite=-8, hinten=-34, farbe='#8a5a30', wild=.9, dicke=.1, breite=16)); f.kleid('toigo_wool_pants', ['#33302e']).kleid('shoes05', ['#d6d2c8', '#8a4a3a']); return f.kleid('toigo_fisherman_sweater', ['#b98f2c'], lift=.12, falten=.05)

def baum(n): p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'modelle', f'nd-{n}.glb'); FM[n]().fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    L = sys.argv[1:] or list(FM)
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in L]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1500:])
