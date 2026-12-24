"""Figuren fuer "Sein Klopfen": python3 klopfen.py  (MH_DATA setzen, siehe hol_daten.sh)"""
import sys
from alle import *

def rauschen(P, k, seed=0):
    r = np.random.default_rng(seed); q = np.zeros(len(P))
    for i in range(5): d = r.normal(size=3); d /= np.linalg.norm(d); q += np.sin((P*k) @ d*(1 + .7*i) + r.uniform(0, 6.3))/(1 + .5*i)
    return q/2.2

def band(f, seite, farben, alt=False, weit=0):
    """Freundschaftsband: geflochtener Ring knapp hinter dem Handgelenk, Knoten und zwei lose Enden."""
    A, B = f.g(seite + 'ForeArm'), f.g(seite + 'Hand'); ax = (B - A)/np.linalg.norm(B - A); u = np.cross(ax, [0, 0, 1.]); u /= np.linalg.norm(u); v = np.cross(ax, u); c = B - ax*.34
    ok = np.zeros(len(f.V), bool); ok[np.unique(koerper())] = True; d = f.V - c; l = d @ ax; q = d[ok & (abs(l) < .32) & (np.linalg.norm(d - np.outer(l, ax), axis=1) < .75)]
    w = np.arctan2(q @ v, q @ u); r = np.hypot(q @ u, q @ v); n = 60; V = []; T = []; C = []; W = f.nur(seite + 'ForeArm')
    def rad(a): g = np.exp(-((w - a + np.pi) % (2*np.pi) - np.pi)**2/.16); return (r*g).sum()/g.sum() + weit
    def rohr(P, dick, farb):
        P = np.array(P); o = len(V); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); m = 7
        for i, p in enumerate(P):
            e1 = np.cross(tg[i], ax + .01); e1 /= np.linalg.norm(e1); e2 = np.cross(tg[i], e1)
            for j in range(m): a = 2*np.pi*j/m; V.append(p + dick*(np.cos(a)*e1 + np.sin(a)*e2)); C.append(hexc(farb(i)))
        for q, m0 in ((P[0], 0), (P[-1], (len(P) - 1)*m)):   # Enden geschlossen
            z = len(V); V.append(q); C.append(C[o + m0]); T.extend([(z, o + m0 + j, o + m0 + (j+1) % m) if m0 else (z, o + m0 + (j+1) % m, o + m0 + j) for j in range(m)])
        for i in range(len(P) - 1):
            for j in range(m): a, b = o + i*m + j, o + i*m + (j+1) % m; T.extend([(a, b, a+m), (b, b+m, a+m)])
    for s in range(6):   # sechs Schnuere, je zwei kreuzen sich
        P = []
        for i in range(n + 1): a = 2*np.pi*i/n; ph = a*7 + s*np.pi/3*2; P.append(c + ax*(-.125 + .05*s + .028*np.sin(ph)) + (rad(a) + .045 + .022*np.cos(ph))*(np.cos(a)*u + np.sin(a)*v))
        rohr(P, .040, lambda i, s=s: farben[(s + (i//5) % 2*2) % len(farben)])
    hin = -v if v[2] < 0 else v   # Knoten zur Vorderseite
    a0 = np.arctan2(hin @ v, hin @ u) + .5; R = rad(a0); rd = np.cos(a0)*u + np.sin(a0)*v; k = c + rd*(R + .09)
    for i in range(3): rohr([k + ax*(.09*np.cos(t)) + (np.cross(rd, ax))*(.09*np.sin(t)) + rd*.02*i for t in np.linspace(0, 6.3, 14)], .045, lambda _, i=i: farben[i % len(farben)])
    qr = np.cross(rd, ax)
    for sx, L in ((1, .46), (-1, .36 if not alt else .22)):
        weg = lambda t, sp=0., sx=sx, L=L: k + qr*(sx*(.17*np.sin(t*1.45) + .03*np.sin(t*5)) + sp*max(0, t - .72)) - ax*(L*(.12*t + .88*t**1.7)) + rd*(.02 - .055*t)
        rohr([weg(t) for t in np.linspace(0, .78, 12)], .026, lambda i, sx=sx: farben[1 if sx > 0 else 0])
        for sp in (-.30, -.08, .12, .32): rohr([weg(t, sp) for t in np.linspace(.70, 1.06 + .1*sp, 6)], .0085, lambda i, sx=sx: farben[1 if sx > 0 else 0])
    V_ = np.array(V); f.dazu('band', Teil(V_, np.array(T), np.array(C), np.tile(W, (len(V_), 1)), kante=.5)); return f

FRISCH = ['#e8322c', '#ffc62e', '#17a89a']; VERWITTERT = ['#a8443c', '#b89a4c', '#4c8078']

def rinde(f, dunkel='#3d3a35', hell='#a5a297', seed=1, st=.55):
    """Haut wie nasses Holz: Maserung laengs der Glieder"""
    V = f.V; arm = f.W0[:, [i for i, n in enumerate(f.names) if any(k in n for k in ('Arm', 'Hand'))]].sum(1)[:, None]; P = V*np.array([4.2, .55, 4.2])*(1 - arm) + V*np.array([.6, 5., 5.])*arm
    n = rauschen(P, 1.5, seed); C = f.hautfarbe; a = np.clip(n*1.2 - .05, 0, 1)[:, None]*st; b = np.clip(-n*1.1 - .25, 0, 1)[:, None]*st*.55
    ko = f.W0[:, f.names.index('mixamorig:Head')][:, None]; a = a*(1 - ko*.45); C[:] = C*(1 - a) + hexc(dunkel)*a; C[:] = C*(1 - b) + hexc(hell)*b; return f

def riss(f, ab, unten, seed=0, loch=.62, zack=.55, arm=None):
    """Kleidung zerfetzen: Saum gezackt abreissen, Loecher; ab = Nummer des ersten Teils. arm = Laenge am Arm (Anteil x)"""
    for t in f.teile['kleidung'][ab:]:
        c = np.asarray(t.V)[np.asarray(t.T)].mean(1); n = rauschen(c, 2.1, seed); z = rauschen(c*[1, .15, 1], 5.5, seed + 3)
        w = (n < loch) & (c[:, 1] > unten + zack*z)
        if arm is not None: w &= abs(c[:, 0]) < arm + .35*rauschen(c*[.1, 1, 1], 6, seed + 5)
        t.T = np.asarray(t.T)[w]
    return f


def dreck(f, seed=0):
    """Stoff wie ein Jahr im Wald: ausgewaschen, unten und in Flecken dunkel vor Naesse"""
    lo = f.V[:, 1].min()
    for k in ('kleidung', 'kapuze'):
        for t in f.teile.get(k, []):
            P = np.asarray(t.V); C = np.array(t.C, float); C = np.tile(C, (len(P), 1)) if C.ndim == 1 else C; g = C.mean(1, keepdims=True); C = (C*.62 + g*.38)*.74
            a = np.clip(rauschen(P, .9, seed)*.9 + .35, 0, 1)[:, None]*.6; C = C*(1 - a) + hexc('#2a2720')*a; t.C = C
    return f

def enge_kapuze(f, farbe, innen):
    """Nasse Kapuze, die am Schaedel klebt: ovale Gesichtsoeffnung mit dickem Saum, Falten, unten auf die Schultern gelegt"""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; E = list(np.linspace(89, -30, 19)); na = 56; nk = f.g('Neck'); sp = f.nur('Spine2'); ko = f.nur('Head'); ha = f.nur('Neck'); fetzen = np.random.default_rng(8)
    def offen(e): q = 1 - ((e - 2)/56)**2; return 52*np.sqrt(q) if q > 0 else 0
    def gitter_(ab):
        V, W = [], []
        for j, e in enumerate(E):
            for i in range(na + 1):
                a0 = max(offen(e), 0 if e > 0 else 16); a = np.radians(a0 + (360 - 2*a0)*i/na); hin = (1 - np.cos(a))/2; er = np.radians(e); r = K.r(a, max(er, np.radians(-22)))
                falte = .018*np.sin(a*9 + e*.05)*np.clip((30 - e)/60, 0, 1) + .012*np.sin(a*4 + e*.11)
                q = K.c + K.richt(a, er)*(r + (.080 + .07*hin + falte - ab + .15*np.exp(-((abs((np.degrees(a) + 180) % 360 - 180) - 95)/30)**2 - ((e + 10)/24)**2))*S); q[1] += .09*S*np.exp(-((e - 62)/22)**2)*hin; V.append(q); W.append(ko)
        unten = V[-(na + 1):]
        for k in range(1, 7):
            u = k/6
            for i in range(na + 1):
                a = np.radians(16 + 328*i/na); R = np.array([1.02 + .30*u, 0, .80 + .16*u]); z = nk + np.array([np.sin(a)*R[0], .34 - .62*u**1.4 + .03*np.sin(a*7 + k), np.cos(a)*R[2] - .10])
                if k == 6: z[1] -= .16*fetzen.uniform(-.6, 1)
                w = u**.7; q = unten[i]*(1 - w) + z*w; q = q*1.0; q[:] = q - (q - nk)*[1, 0, 1]*ab*.5; V.append(q); W.append(ko*(1 - w)**1.5 + sp*(1 - (1 - w)**1.5))
        return np.array(V), np.array(W)
    n = na + 1; m = len(E) + 6; T = []
    for j in range(m - 1):
        for i in range(na): a, b = j*n + i, (j + 1)*n + i; T += [(a, b, a + 1), (a + 1, b, b + 1)]
    Va, Wa = gitter_(0); Vi, Wi = gitter_(.045); f.dazu('kapuze', Teil(Va, T, hexc(farbe), Wa)); f.dazu('kapuze', Teil(Vi, [t[::-1] for t in T], hexc(innen), Wi))
    # dicker Saum um die Oeffnung
    j0 = [j for j, e in enumerate(E) if offen(e) > 0]; rand = [j*n for j in j0[::-1]] + [j*n + na for j in j0]; rand = [(m - 5)*n] + [(m - 6)*n] + rand + [(m - 6)*n + na] + [(m - 5)*n + na]; P = Va[rand]; Wp = Wa[rand]
    for _ in range(2): P[1:-1] = .5*P[1:-1] + .25*(P[:-2] + P[2:])
    tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); V, T2, W = [], [], []; k = 8
    for i, q in enumerate(P):
        e1 = q - K.c; e1 -= tg[i]*(e1 @ tg[i]); e1 /= np.linalg.norm(e1); e2 = np.cross(tg[i], e1)
        for c in range(k): w = 2*np.pi*c/k; V.append(q + .050*S*(np.cos(w)*e1 + np.sin(w)*e2)); W.append(Wp[i])
    for i in range(len(P) - 1):
        for c in range(k): a, b = i*k + c, i*k + (c + 1) % k; T2 += [(a, b, a + k), (b, b + k, a + k)]
    f.dazu('kapuze', Teil(np.array(V), T2, hexc('#3c5524'), np.array(W))); return f

def rinnsal(h, P, l=.4, breit=.12, farbe=''):
    """Statt loser Hautlappen: schwarzrotes, nasses Rinnsal, das der Haut folgt, oben schmal, unten ein runder Tropfen mit Glanzlicht"""
    f = h.f; x, y = P; sg = np.sign(x); L = l*.95; K = [(x + sg*.012*np.sin(q*7), y + .05 - L*q) for q in np.linspace(0, 1, 8)]; b = breit*.40
    f.st.strich(K, b, '#2a0a0c', 26, 'anfang', heben=.020); f.st.strich([(a - sg*b*.12, c) for a, c in K[3:]], b*.20, '#c98d84', 14, 'mitte', heben=.030)
    p, n, w, M = h.punkt(*K[-1]); u = np.linspace(-1, 1, 9); r = b*.62; Q = p + n*.012 + np.outer(u*r*1.25, [0, 1, 0]); V, T, C = monster._rohr(Q, r*np.sqrt(np.clip(1 - u**2, .02, 1))*(1 - .28*(u + 1)/2), hexc('#3a0d10'), 10); h.dazu(V, T, C, w, M, kante=.3)
    Q = p + n*(.012 + r*.92) + np.array([-r*.25, r*.1, 0]) + np.outer(u[::2]*r*.32, [0, 1, 0]); V, T, C = monster._rohr(Q, r*.16*np.sqrt(np.clip(1 - u[::2]**2, .05, 1)), hexc('#f0cfc4'), 6); h.dazu(V, T, C, w, M, kante=0)
import monster; monster.lappen = rinnsal

def duerr(f):
    """Zu duenn: Brustkorb schmal, Bauch eingefallen, Glieder fast nur Knochen; der Stoff schlottert darueber. Rippen zeichnen sich auf der Haut ab."""
    N = f.names if hasattr(f, 'names') else f.kn; ix = lambda n: N.index('mixamorig:' + n)
    ST = {n: v for sd in ('Left', 'Right') for n, v in {sd + 'Arm': (sd + 'ForeArm', .62, .80), sd + 'ForeArm': (sd + 'Hand', .74, .80), sd + 'UpLeg': (sd + 'Leg', .50, .74), sd + 'Leg': (sd + 'Foot', .60, .74)}.items()}
    RU = {'Hips': (.74, .76, .84, .84), 'Spine': (.60, .52, .74, .66), 'Spine1': (.66, .62, .78, .74), 'Spine2': (.78, .74, .84, .82)}
    def schrumpf(V, W, st):
        V = np.array(V, float); D = np.zeros_like(V)
        for n, (m, k, ks) in ST.items():
            A, B = f.g(n), f.g(m); a = (B - A)/np.linalg.norm(B - A); d = V - A; d = d - np.outer(d @ a, a); D -= W[:, [ix(n)]]*d*(1 - (ks if st else k))
        for n, (x, z, xs, zs) in RU.items(): c = f.g(n); D -= W[:, [ix(n)]]*(V - c)*np.array([1 - (xs if st else x), 0, 1 - (zs if st else z)])
        return V + D
    y0, y1 = f.g('Spine1')[1] - .5, f.g('Neck')[1] - .55; T_ = sum(f.W[:, ix(n)] for n in ('Spine', 'Spine1', 'Spine2')); y = f.V[:, 1] + .22*np.abs(f.V[:, 0])   # Rippen fallen nach aussen ab
    q = np.clip(np.sin((y - y0)*2*np.pi/.36)*1.6, 0, 1)*T_*(y > y0 - .3)*(y < y1)*(np.abs(f.V[:, 0]) > .10); f.hautfarbe[:] = f.hautfarbe*(1 - .62*q[:, None]) + hexc('#2b2522')*.62*q[:, None]
    f.V[:] = schrumpf(f.V, f.W, 0)
    for t in f.teile.get('kleidung', []):
        t.V = schrumpf(t.V, np.asarray(t.W), 1)
        if getattr(t, 'N', None) is not None: t.N = normalen(t.V, np.asarray(t.T))
    return f

LANG = dict(Neck=2.0, Arm=1.4, ForeArm=1.62, UpLeg=1.2, Leg=1.32, Hand=1.28)
HOLZ = dict(lippe='#4a4642', ring='#1d1b1c', ringstark=1.25, mund='#0b0909', nagel='#26221d', nagelrand='#15120f')

@figur
def bruder():      # der Fahrer, Anfang 20: dunkle Locken, senfgelbes T-Shirt, Freundschaftsband links
    f = Figur(dict(name='Du', makro=dict(gender=1, age=.43, muscle=.5, weight=.42, height=.52), form={**GROSS, 'head/head-oval': .6, 'nose/nose-scale-vert-incr': .3, 'nose/nose-width2-incr': .3, 'chin/chin-width-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .4, 'lr:cheek/cheek-bones-incr': .4}, strecken=dict(Neck=1.12), farben=dict(haut='#c8956f', lippe='#a35c50', wange='#b87860', ringstark=.55, ring='#7a5450')))
    f.striche_gesicht(form='angst', jung=1, ringe=1, brauen=.068, braue='#1c1412').augen(rp=.13, ri=.40, iris='#4a6b3a').mund(zahn='#f3eddf')
    f.haar(dict(pony=16, seite=0, hinten=-34, langvorn=0, lang=0, farbe='#2a1a14', breite=13, wild=2.2, dicke=.19, reihen=3, scheitel=12, bausch=.9))
    f.kleid('toigo_wool_pants', ['#2c3f63']).kleid('shoes05', ['#d8d2c6', '#8a2f2a']).kleid('toigo_basic_tucked_t-shirt', ['#d99a24'], lift=.07, falten=.03)
    return band(f, 'Left', FRISCH)

@figur
def holz1():       # der Kahle: sehr hoch, eingefallen, Reste eines karierten Hemds
    f = Figur(dict(name='Der Erste', makro=dict(gender=1, age=.74, muscle=.25, weight=.06, height=.95), form={**GROSS, 'head/head-fat-decr': 1., 'head/head-scale-vert-incr': 1.1, 'lr:cheek/cheek-volume-decr': 1.4, 'mouth/mouth-scale-horiz-incr': .9, 'nose/nose-volume-decr': .8}, kopf=1.02, strecken={**LANG, 'Neck': 2.4}, farben=dict(haut='#8b887e', **HOLZ)))
    rinde(f, seed=1); f.striche_gesicht(falten=3, ringe=3, stirn=3, brauen=0, krank=1).augen(weiss='#15110f', pupille='#efe9d2', iris='#15110f', rp=.075, ri=.2, glanz=False).mund(zahn='#8d8567', gross=1.2)
    f.kleid('toigo_wool_pants', ['#2a2d31'], weg=False, lift=.06); k = len(f.teile['kleidung']); riss(f, 0, f.V[:, 1].min() + 3.6, 2, .7, .9)
    f.kleid('male_casualsuit02', ['#7a2f2b', '#3a2b2a'], 2, weg=False, lift=.07, ueber=9.2); return riss(f, k, f.g('Hips')[1] + .3, 4, .52, .7, 3.4)

@figur
def holz2():       # die Frau mit den nassen Haaren, Reste eines dunkelblauen Kleids
    f = Figur(dict(name='Die Zweite', makro=dict(gender=.1, age=.55, muscle=.25, weight=.08, height=.9), form={**GROSS, 'head/head-oval': 1., 'lr:cheek/cheek-volume-decr': 1.3, 'mouth/mouth-scale-horiz-incr': .9}, kopf=1.05, strecken=LANG, farben=dict(haut='#94938c', **HOLZ)))
    rinde(f, seed=7); f.striche_gesicht(falten=2, ringe=3, brauen=0, krank=1).augen(weiss='#d9d6c8', pupille='#0c0a0a', iris='#cfcbbb', rp=.05, ri=.2, glanz=False, adern=True).mund(zahn='#8d8567', gross=1.2)
    f.haar(dict(pony=46, seite=-24, hinten=-48, langvorn=3.4, lang=3.6, farbe='#14150f', breite=11, wild=1.5, dicke=.05, reihen=2, stirn=44, bausch=.1, scheitel=0))
    f.kleid('toigo_camisole_top', ['#26365e'], weg=False, lift=.08); riss(f, 0, f.g('Hips')[1] - .75, 9, .68, .3); k = len(f.teile['kleidung'])
    y = f.V[:, 1] - f.g('Hips')[1]; f.hautfarbe[(y > -.6) & (y < 1.5) & (f.W0[:, [i for i, n in enumerate(f.names) if 'Arm' in n or 'Hand' in n]].sum(1) < .2)] = hexc('#1b2748')   # Unterkleid am Bund, nichts wirkt nackt
    # Stirnmaul kann aufgehen: Haut weicht beidseits der Naht auseinander (Form 'stirnmaul', im Film an den Kiefer gekoppelt)
    P = base()[0]; vorn = P[:, 2] > np.median(P[P[:, 1] > 7.2][:, 2]); q = np.tanh(P[:, 0]/.035)*np.exp(-(P[:, 0]/.30)**2)*np.exp(-((P[:, 1] - 7.78)/.21)**4)*vorn; M = np.zeros_like(f.V); M[:, 0] = q*.105; f.M['stirnmaul'] = M
    rock(f, 6.5, .35, '#22315a', falten=1); return riss(f, k, f.V[:, 1].min() + 8.2, 12, .66, 1.5)

@figur
def holz3():       # breit, Schaedel kantig, Kapuzenrest, Regenjacke in Fetzen
    f = Figur(dict(name='Der Dritte', makro=dict(gender=1, age=.6, muscle=.55, weight=.2, height=.9), form={**GROSS, 'head/head-square': 1.2, 'lr:cheek/cheek-volume-decr': 1., 'chin/chin-width-incr': .9, 'chin/chin-prominent-incr': .8, 'mouth/mouth-scale-horiz-incr': .9}, kopf=1.0, strecken={**LANG, 'Neck': 1.5}, farben=dict(haut='#77766f', **HOLZ)))
    rinde(f, seed=12); f.striche_gesicht(falten=3, ringe=3, stirn=2, brauen=0, krank=1).augen(weiss='#171310', pupille='#efe9d2', iris='#171310', rp=.09, ri=.2, glanz=False).mund(zahn='#8d8567', gross=1.2)
    f.kleid('toigo_wool_pants', ['#33302a'], weg=False, lift=.06); riss(f, 0, f.V[:, 1].min() + 5.2, 21, .7, .9); k = len(f.teile['kleidung'])
    f.kleid('toigo_fisherman_sweater', ['#4c6b2c'], weg=False, lift=.10, falten=.05); riss(f, k, f.g('Hips')[1] + .2, 23, .55, .8, 4.2); return enge_kapuze(f, '#4c6b2c', '#1b2415')

@figur
def holz4():       # klein-koepfig, strohige Haarreste, gestreifter Pullover in Fetzen
    f = Figur(dict(name='Die Vierte', makro=dict(gender=.6, age=.8, muscle=.05, weight=.0, height=.85), form={**GROSS, 'head/head-triangular': 1., 'lr:cheek/cheek-volume-decr': 1.5, 'nose/nose-hump-incr': 1., 'mouth/mouth-scale-horiz-incr': .9}, kopf=1.0, strecken={**LANG, 'Neck': 2.1}, farben=dict(haut='#857f72', **HOLZ)))
    rinde(f, dunkel='#3a322a', seed=31); f.striche_gesicht(falten=3, ringe=3, stirn=1, brauen=0, krank=1).augen(weiss='#c9c3a8', pupille='#0c0a0a', iris='#b9b294', rp=.06, ri=.2, glanz=False, adern=True).mund(zahn='#8d8567', gross=1.2)
    f.haar(dict(pony=30, seite=-12, hinten=-40, langvorn=.9, lang=1.2, farbe='#6b6350', breite=16, wild=2.6, dicke=.04, reihen=1, stirn=52, bausch=.2, luecke=26))
    f.kleid('toigo_wool_pants', ['#4a4238'], weg=False, lift=.06); riss(f, 0, f.V[:, 1].min() + 4.4, 33, .7, .9); k = len(f.teile['kleidung'])
    st = lambda P, C, i: np.where((np.floor(P[:, 1]*1.6) % 2 == 0)[:, None], hexc('#2c4a63'), hexc('#9a9582'))
    f.kleid('toigo_fisherman_sweater', ['#2c4a63'], weg=False, lift=.10, falten=.05, muster=st); return duerr(riss(f, k, f.g('Hips')[1] + .1, 35, .40, .8, 5.0))

@figur
def milo():        # der Fuenfte: noch fast ein Mensch, blonde Straehnen, Reste einer roten Collegejacke, verwittertes Band RECHTS (Spiegelbild des Fahrers)
    f = Figur(dict(name='Milo', makro=dict(gender=1, age=.45, muscle=.35, weight=.12, height=.8), form={**GROSS, 'head/head-oval': .8, 'lr:cheek/cheek-volume-decr': 1., 'lr:eyes/eye-scale-incr': 2.0}, kopf=1.08, strecken=dict(Neck=1.6, Arm=1.3, ForeArm=1.45, UpLeg=1.15, Leg=1.25, Hand=1.2), farben=dict(haut='#a19c90', **{**HOLZ, 'lippe': '#6a5450', 'ringstark': 1.0, 'ring': '#383038'})))
    rinde(f, seed=41, st=.42); f.striche_gesicht(form='angst', falten=1, ringe=2, brauen=.05, braue='#5a4c34').augen(weiss='#e4dfce', pupille='#0c0a0a', iris='#5f8fae', rp=.12, ri=.36, glanz=True).mund(zahn='#a8a081')
    f.haar(dict(pony=12, seite=-16, hinten=-42, langvorn=.5, lang=.5, farbe='#b09255', breite=14, wild=2.0, dicke=.08, reihen=2, scheitel=-14, bausch=.2))
    f.kleid('toigo_wool_pants', ['#2f3f5a'], weg=False, lift=.06); riss(f, 0, f.V[:, 1].min() + 3.0, 43, .75, .8); k = len(f.teile['kleidung'])
    f.kleid('toigo_fisherman_sweater', ['#9c2b2b'], weg=False, lift=.10, falten=.05); riss(f, k, f.g('Hips')[1] + .1, 45, .66, .6, 3.6); return band(f, 'Right', VERWITTERT, alt=True)

@figur
def milodamals():  # Milo vor einem Jahr, nur auf dem Foto: gleiche Haare, gleicher roter Pullover, gleiches Band
    f = Figur(dict(name='Milo damals', makro=dict(gender=1, age=.43, muscle=.45, weight=.36, height=.55), form={**GROSS, 'head/head-oval': .8, 'lr:cheek/cheek-bones-incr': .3}, strecken=dict(Neck=1.12), farben=dict(haut='#ecc7a8', lippe='#c06a60', wange='#e09a86', ringstark=.25, ring='#b08478')))
    sommersprossen(f); f.striche_gesicht(jung=1, ringe=0, brauen=.055, braue='#8a6a34').augen(rp=.12, ri=.38, iris='#5f9fce').mund(zahn='#f6f1e4', gross=1.1)
    f.haar(dict(pony=12, seite=-10, hinten=-36, langvorn=0, lang=0, farbe='#d8a548', breite=14, wild=1.8, dicke=.14, reihen=3, scheitel=-14))
    f.kleid('toigo_wool_pants', ['#2f4a78']).kleid('shoes05', ['#e8e4da', '#3a3a3a']).kleid('toigo_fisherman_sweater', ['#c2302c'], lift=.10, falten=.05); return band(f, 'Right', FRISCH, weit=.16)

for _n in ('holz1', 'holz2', 'holz3', 'holz4', 'milo'): F[_n] = (lambda g, i: lambda: dreck(g(), i))(F[_n], len(_n) + ord(_n[-1]))

if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(bau, sys.argv[1:] or ('bruder', 'holz1', 'holz2', 'holz3', 'holz4', 'milo', 'milodamals')): print(*r, 'KB', flush=True)
