"""Figuren fuer "Mach kein Licht an": Resi, die falsche Oma, die elf vom Maskenzug, einzelne Haende (Resi links/rechts, alte Hand mit Ring).
Aufruf: MH_DATA=<ordner> python3 bau/raunacht.py [resi oma z1 .. z11 hand handl althand]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe, monster
from monster import Haft, _rohr, _basis
from alle import kragenring, mantel
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/rn-')
K_ = koepfe.k

# ------------------------------------------------------------------ Resi, 23
RH = '#ecc4a4'
koepfe.KOEPFE['rn.resi'] = K_(dict(kopf=[('breit', .55), ('oval', .55)], kiefer=[('breit', .40), ('lang', .15)], augen=[('gross', .30), ('weit', .35)], nase=[('stups', .60)], mund=[('voll', .45), ('breit', .45)], ohr=('rund', .3), wange=[('hoch', .75)], koerper=('schmal', .35)),
    dict(jung=1, lidform='rund', form='gerade', brauen=.030, braue='#4a3218', nase='stups', wimpern=0, lid=.012, unter=0, ecken=0, kinn=0), dict(haut=RH, lippe='#b8645c', wange='#e0806c'), augen=dict(rp=.15, ri=.42, iris='#5b7f94', weiss='#f3eee6'))

def fleck(f, x, y, r, farbe): f.st.flaeche([(x + r*np.cos(a), y + r*np.sin(a)*1.1) for a in np.linspace(0, 2*np.pi, 7)[:-1]], farbe, heben=.007)
def lider(f, d=.022):
    S = f.st; S.strich([(.155, 7.238 - d*.4), (.21, 7.318 - d), (.31, 7.362 - d), (.40, 7.352 - d), (.47, 7.312 - d*.8), (.535, 7.285 - d*.6)], .020, '#0b090c', 30, 'anfang', True, heben=.010)
    for x, y, dx, dy in [(.42, 7.342, .045, .050), (.47, 7.308, .060, .040), (.51, 7.288, .060, .022)]: S.strich([(x, y - d*.8), (x + dx*.6, y - d*.8 + dy*.4), (x + dx, y - d*.8 + dy)], .013, '#0b090c', 6, 'ende', True)
def haut_leben(f, seed, warm, matt, n=26, k=.15):
    """Unregelmaessige Flecken in der Haut."""
    rng = np.random.default_rng(seed); V = base()[0]; C = f.hautfarbe; frei = 1 - np.exp(-((V[:, 0]/.40)**4 + ((V[:, 1] - 6.61)/.20)**4))*(V[:, 2] > .4); frei = np.where(frei < .35, 0, frei)   # die Lippen bleiben sauber
    for q, st, d in ((warm, k, .26), (matt, k*.7, .15)):
        for _ in range(n): x = rng.uniform(-.8, .8); y = rng.uniform(6.2, 8.1); g = np.exp(-((np.abs(V[:, 0] - x)/d)**2 + ((V[:, 1] - y)/d)**2))*(V[:, 2] > .2)*st*frei; C[:] = C*(1 - g[:, None]) + hexc(q)*g[:, None]
def revers(f, farbe, paspel):
    c = f.g('Neck').copy(); w = f.nur('Spine2')
    for sg in (1, -1):
        nU, nV = 22, 7; P = []; C = []
        for i in range(nU):
            u = i/(nU-1); a = np.radians(180 - u*158)*sg; b = .34 + .46*u**1.4
            for j in range(nV): v = j/(nV-1); r = .74 + b*v; y = .46 - .28*u + .13*np.sin(v*np.pi) - .34*v**1.2 - (.12*u)*v; P.append(c + np.array([np.sin(a)*r*1.10, y, np.cos(a)*r*1.02 + .24*u])); C.append(hexc(paspel) if v > .9 else hexc(farbe))
        T = []
        for i in range(nU-1):
            for j in range(nV-1): q = i*nV + j; T += [(q, q+nV, q+1), (q+1, q+nV, q+nV+1)]
        if sg < 0: T = [t[::-1] for t in T]
        f.dazu('kleidung', Teil(np.array(P), T, np.array(C), np.tile(w, (len(P), 1)), kante=1.))
def knopfleiste(f, farbe, n=5):
    """Knoepfe vorn auf der Schlafanzugjacke."""
    P = np.vstack([t.V for t in f.teile['kleidung'][:2]]); y1 = f.g('Neck')[1] - .75; y0 = f.g('Hips')[1] + .1
    for y in np.linspace(y0, y1, n):
        q = P[(abs(P[:, 1] - y) < .22) & (abs(P[:, 0]) < .25)]; z = q[:, 2].max() + .01; u = np.clip((y - f.g('Hips')[1])/2.2, 0, 1); V, T, C = dreh([(0, .035), (.045, .035), (.06, .015), (.06, 0)], 12, p=(0, y, z), farbe=farbe, rot=rotx(90))
        f.dazu('knopf', Teil(V, T, C, np.tile(f.nur('Hips')*(1-u) + f.nur('Spine2')*u, (len(V), 1)), kante=.5))

def bob(f, farbe, seed=5):
    """Kurzer Bob, vom Schlafen schief: rechts platt gelegen, links stehen Straehnen ab."""
    f.haar(dict(pony=25, seite=-36, hinten=-42, langvorn=.62, lang=.50, farbe=farbe, breite=15, wild=.75, dicke=.17, bausch=.7, scheitel=24, reihen=4, stirn=37), seed)
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); c0 = hexc(farbe); W = f.nur('Head')   # abstehende Straehnen
    for a, e, l, hoch in ((62, 34, .55, .30), (80, 46, .50, .55), (100, 28, .60, .15), (140, 56, .45, .7), (-150, 62, .40, .8), (170, 40, .50, .35), (-70, 58, .34, .5), (28, 74, .32, .6)):
        a, e = np.radians(a), np.radians(e); n = K.richt(a, e); p = K.p(a, e, .10); s = np.cross([0, 1, 0], n); s /= np.linalg.norm(s); u = np.linspace(0, 1, 9)[:, None]
        for q in range(3): d = n*.8 + np.array([0, hoch, 0]) + s*rng.uniform(-.5, .5); d /= np.linalg.norm(d); P = p + s*(q-1)*.05*S + u*l*S*d*rng.uniform(.7, 1.1) + u**2*np.array([0, -.30*S*l, 0]) + s*np.sin(u*3)*.05; V, T, C = _rohr(P, .045*S*np.sqrt(np.clip(1 - u[:, 0]**2, .02, 1)), c0*rng.uniform(.86, 1.1), 6); f.dazu('haare', Teil(V, T, C, np.tile(W, (len(V), 1)), art='stoff', kante=.55))

def resi():
    f = Figur(dict(id='rn.resi', name='Resi', kopf=1.0, makro=dict(gender=0, age=.54, muscle=.48, weight=.48, height=.46), farben=dict(ringstark=.42, ring='#9a6a7c')))
    haut_leben(f, 4, '#d98f7c', '#cda089'); lider(f); S = f.st; ink = '#8d5d55'
    S.strich([(.16, 7.150), (.24, 7.080), (.34, 7.058), (.44, 7.085), (.51, 7.135)], .0095, '#7a4c5c', 26, 'mitte', True, heben=.008); S.strich([(.21, 7.045), (.31, 7.012), (.42, 7.030)], .0055, ink, 18, 'mitte', True, heben=.008)
    fleck(f, -.105, 6.335, .017, '#5a3324'); fleck(f, -.045, 6.27, .013, '#5a3324')   # zwei Leberflecke am Kinn
    S.strich([(.185, 6.86), (.235, 6.78), (.262, 6.69)], .0065, ink, 16, 'anfang', True, heben=.008)
    f.striche_gesicht().augen().mund(zahn='#f6f1e6'); bob(f, '#8b6b3e')
    zeh = np.concatenate([np.where(f.W0[:, f.names.index('mixamorig:' + s + 'ToeBase')] > .3)[0] for s in ('Left', 'Right')]); f.hautfarbe[zeh] = f.hautfarbe[zeh]*.45 + hexc('#d4604e')*.55
    fer = np.concatenate([np.where((f.W0[:, f.names.index('mixamorig:' + s + 'Foot')] > .6) & (f.V[:, 1] < f.V[:, 1].min() + .5))[0] for s in ('Left', 'Right')]); f.hautfarbe[fer] = f.hautfarbe[fer]*.7 + hexc('#d4604e')*.3
    gr = '#1f4a36'; mu = {0: ['karo', '#7c2f35', 1.25]}
    f.kleid('toigo_wool_pants', [gr], mu=mu).kleid('toigo_fisherman_sweater', [gr], lift=.10, falten=.055, mu=mu); revers(f, gr, '#b9a27a'); knopfleiste(f, '#e6dcc4'); f.fertig(AUS + 'resi.glb')

# ------------------------------------------------------------------ Oma, 79 (die falsche)
OH = '#e2b79c'
koepfe.KOEPFE['rn.oma'] = K_(dict(kopf=[('rund', .85), ('birne', .3)], kiefer=[('kurz', .5), ('weich', .8)], augen=[('klein', .35), ('schlupf', .35)], nase=[('knolle', .55), ('kurz', .3)], mund=[('duenn', .5), ('breit', .55), ('hoch', .8)], ohr=('lang', .6), wange=[('pausbacken', 1.0), ('hoch', .5)], koerper=['kurzhals', ('birne', .7)]),
    dict(lidform='schlupf', form='duenn', brauen=.030, braue='#cfc8c0', falten=1, stirn=0, nase='knolle', ringe=0, ecken='hoch', kinn=0), dict(haut=OH, lippe='#a9584f', wange='#d9695a', ringstark=.12), augen=dict(rp=.13, ri=.40, iris='#6f8a86', weiss='#efe9da'))

def kopftuch(f, farbe, saum):
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; W = f.nur('Head'); na, ns_ = 56, 16; V = []; C = []; T = []; c0, c1 = hexc(farbe), hexc(saum)
    for i in range(na):
        w = 2*np.pi*i/na; x, y = np.cos(w), np.sin(w); off = 56 + 6*abs(x) - 9*max(0, y) + 2*max(0, -y)   # Oeffnung ums Gesicht (Grad von vorn)
        for j in range(ns_ + 1):
            s = j/ns_; th = np.radians(off + (180 - off)*s**1.1); d = np.array([np.sin(th)*x, np.sin(th)*y, np.cos(th)]); a, e = np.arctan2(d[0], d[2]), np.arcsin(np.clip(d[1], -1, 1)); r = K.r(a + 2*np.pi + 1e-9, max(e, np.radians(-52)))
            falte = .018*np.sin(w*9 + s*5)*np.sin(s*np.pi) + .02*np.sin(w*5 - s*7)*s; dick = .27 + .03*np.exp(-(s/.05)**2) + .05*np.sin(s*np.pi) + falte
            p = K.c + d*(r + dick*S); 
            if e < np.radians(-38): p[1] = max(p[1], K.c[1] - 1.42*S)
            V.append(p); fl = (abs(np.sin(w*7)*np.cos(s*22)) > .93); C.append(c1 if s < .10 or fl else c0)
    for i in range(na):
        for j in range(ns_): a, b = i*(ns_+1)+j, ((i+1) % na)*(ns_+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    o = len(V)   # Umschlag nach innen
    for i in range(na): p = V[i*(ns_+1)]; q = V[i*(ns_+1)+1]; V.append(p + (K.c + (p-K.c)*.93 - p) + (q - p)*.25); C.append(c0*.45)
    for i in range(na): a, b = i*(ns_+1), ((i+1) % na)*(ns_+1); T += [(a, o+i, b), (b, o+i, o+(i+1) % na)]
    f.dazu('tuch', Teil(np.array(V), T, np.array(C), np.tile(W*.85 + f.nur('Neck')*.15, (len(V), 1)), kante=1.))
    # Knoten unterm Kinn mit zwei Zipfeln
    I, B = anheften([(0, 6.16)]); kn = (f.V[I[0]]*B[0][:, None]).sum(0) + np.array([0, -.20, .06])*S; W2 = W*.6 + f.nur('Neck')*.4
    V, T, C = dreh([(0, -.13), (.10, -.10), (.15, 0), (.10, .10), (0, .13)], 14, p=kn, farbe=farbe, rot=rotz(90)); f.dazu('tuch', Teil(V, T, C, np.tile(W2, (len(V), 1)), kante=1.))
    for sg in (1, -1):
        u = np.linspace(0, 1, 8); V = []; T = []; C = []
        for q in u:
            m = kn + np.array([sg*(.10 + .42*q), -.10 - .62*q**1.2, .10 + .06*np.sin(q*3)]); br = .10 + .22*q*(1 - .75*q**4)
            for s_, z in ((-1, 0), (0, .05), (1, 0)): V.append(m + np.array([s_*br*.8, s_*br*.45*sg, z])); C.append(c1 if q > .9 else c0)
        for i in range(7):
            for j in range(2): a = i*3+j; T += [(a, a+1, a+3), (a+1, a+4, a+3)]
        f.dazu('tuch', Teil(np.array(V), T, np.array(C), np.tile(W2*.4 + f.nur('Spine2')*.6, (len(V), 1)), kante=1.))
    return f

def ringfalten(f, n=5, farbe='#7a4438'):
    """Falten der falschen Oma: laufen in Ringen wie Jahresringe um Wangen und Stirn."""
    S = f.st; rng = np.random.default_rng(2)
    for sg in (1, -1):
        cx, cy = .47*sg, 6.95
        for i in range(n):
            r = .085 + .052*i; ex = 1 + .05*np.sin(i*2.1); P = []
            for a in np.linspace(.25 + .2*i, 2*np.pi - .35 + .12*i, 16): P.append((cx + sg*r*np.cos(a)*ex*(1 + .06*np.sin(3*a + i)), cy + r*np.sin(a)*1.05*(1 + .05*np.sin(2*a))))
            P = [p for p in P if abs(p[0]) > .16 + .02*i and abs(p[0]) < .82 and p[1] > 6.35 and p[1] < 7.16]
            if len(P) > 4: S.strich(P, .0085 + .0015*(i % 2), farbe, 50, 'mitte', heben=.009)
    for i in range(6): y = 7.72 + .062*i; S.strich([(-.42 + .03*i, y - .05), (-.2, y + .02), (.02, y + .045 + .01*np.sin(i)), (.22, y + .02), (.42 - .03*i, y - .05)], .0095, farbe, 40, 'mitte', heben=.009)
    for i in range(3): S.strich([(.56 + .035*i, 7.40 - .01*i), (.60 + .045*i, 7.30), (.565 + .035*i, 7.17)], .0085, farbe, 16, 'mitte', True, heben=.009)

def oma():
    f = Figur(dict(id='rn.oma', name='Oma (die falsche)', kopf=1.12, makro=dict(gender=0, age=.88, muscle=.35, weight=.72, height=.16), strecken=dict(Neck=.92)))
    haut_leben(f, 9, '#d07a66', '#c79a80', 20, .12); ringfalten(f); f.striche_gesicht().augen().mund(zahn='#efe7d0')
    f.haar(dict(pony=34, seite=4, hinten=-30, farbe='#e9e6e0', dicke=.045, wild=.1, reihen=1, stirn=40, scheitel=0)); kopftuch(f, '#2f5f9c', '#e8e2cf')
    f.kleid('toigo_ankle_boots_female', ['#33251d']).huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Hips', ab=.6) & (V[:, 1] > f.V[:, 1].min() + 1.6), .10, '#3a3230', glatt=3)
    mantel(f, '#2f4236', .20, 2.4, .20); strumpf(f, '#5a4a40'); knopfleiste2(f); f.fertig(AUS + 'oma.glb')
def knopfleiste2(f):   # Hirschhornknoepfe am Lodenmantel
    P = np.vstack([t.V for t in f.teile['kleidung']])
    for y in np.linspace(f.g('Hips')[1] - 1.4, f.g('Neck')[1] - .75, 6):
        q = P[(abs(P[:, 1] - y) < .3) & (abs(P[:, 0]) < .5)]; z = q[:, 2].max() + .02; u = np.clip((y - f.g('Hips')[1])/2.2, 0, 1); V, T, C = dreh([(0, .05), (.07, .045), (.095, .02), (.095, 0)], 14, p=(-.16, y, z - .02), farbe='#b99a6a', rot=rotx(90)); f.dazu('knopf', Teil(V, T, C, np.tile(f.nur('Hips')*(1-u) + f.nur('Spine2')*u, (len(V), 1)), kante=.6))

# ------------------------------------------------------------------ Der Maskenzug: elf Gestalten, das Holz ist mit der Haut verwachsen
def lage_z(f, x, y): I, B = anheften([(x, y)]); return (f.V[I[0]]*B[0][:, None]).sum(0)
def druecke(f, cx, cy, rx, ry, d, vorn=True):
    """Gesichtsflaeche verschieben (geschnitzte Formen), Punkte im Grundgesicht."""
    V0 = base()[0]; g = np.exp(-(((V0[:, 0]-cx)/rx)**2 + ((V0[:, 1]-cy)/ry)**2))*(V0[:, 2] > .55)*(f.W0[:, f.names.index('mixamorig:Head')]); f.V += g[:, None]*np.array(d)

def horn(f, sx, fuss, P, r, farbe, rillen=9, spitze='#171210', wulst=1.55, flach=1.):
    """Horn: Mittellinie P (Versatz ab Kopfhaut), waechst aus einem Hautwulst."""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; a, e = np.radians(fuss[0]*sx), np.radians(fuss[1]); p0 = K.p(a, e, -.12); n = K.richt(a, e); X = kurve([p0, K.p(a, e, .10)] + [p0 + np.array([q[0]*sx, q[1], q[2]])*S for q in P], 46); t = np.linspace(0, 1, 46)
    R = r*S*(1 - t)**.72 + .012*S; R = R*(1 + .09*np.abs(np.sin(t**.8*np.pi*rillen))*(t < .86)); tg = np.gradient(X, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); V = []; C = []; T = []; m = 14; ref = np.array([.2, .1, 1.]); c0, c1 = hexc(farbe), hexc(spitze)
    for i in range(46):
        u = np.cross(tg[i], ref); u /= np.linalg.norm(u); w = np.cross(tg[i], u)
        for j in range(m): q = 2*np.pi*j/m; V.append(X[i] + R[i]*(np.cos(q)*u + np.sin(q)*w*flach)); dk = .72 + .28*np.abs(np.sin(t[i]**.8*np.pi*rillen)); C.append((c0*(1 - t[i]) + c1*t[i])*dk*(1 + .08*np.sin(j*2.4 + i*.3)))
    for i in range(45):
        for j in range(m): A, B = i*m+j, i*m+(j+1) % m; T += [(A, B, A+m), (B, B+m, A+m)]
    V.append(X[-1] + tg[-1]*.03); C.append(c1); T += [(45*m+j, 45*m+(j+1) % m, len(V)-1) for j in range(m)]; f.dazu('horn', Teil(np.array(V), T, np.array(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.9))
    # Wulst: Haut, die am Horn hochgewachsen ist
    V = []; C = []; T = []; h1, h2 = hexc(f.f['haut'])*.72, hexc('#6a3a2c'); m2 = 22; b, c = _basis(n)
    for k, (rr, h) in enumerate(((2.1, -.02), (1.75, .05), (wulst, .10), (1.28, .16), (1.05, .20), (.90, .16))):
        for j in range(m2): q = 2*np.pi*j/m2; z = 1 + .16*np.sin(q*3 + k) + .08*np.sin(q*7 + k*2); V.append(K.p(a, e, 0) + n*h*S*(1 + .3*np.sin(q*5)) + (np.cos(q)*b + np.sin(q)*c)*r*S*rr*z*.72 - n*(.035*S if k == 0 else 0)); C.append(h1*(1 - k/5) + h2*(k/5))
    for k in range(5):
        for j in range(m2): A, B = k*m2+j, k*m2+(j+1) % m2; T += [(A, B, A+m2), (B, B+m2, A+m2)]
    f.dazu('wulst', Teil(np.array(V), T, np.array(C), np.tile(f.nur('Head'), (len(V), 1)), kante=.6))

def zotteln(P, N, W, farbe, rng, lang=(1.3, 2.4), breit=(.10, .19), fall=.85, spitze=None, busch=4, kurz=None, seit=None):
    """Verfilztes Fell: Bueschel aus duennen Straehnen, die sich zur Spitze hin verkleben; einzelne Klumpen dick und nass."""
    m = 5; V = []; T = []; C = []; WW = []; NN = []; c0 = hexc(farbe); c1 = hexc(spitze) if spitze else c0*1.5; o = 0; t = np.linspace(0, 1, m)
    for i in range(len(P)):
        nn = N[i]; d0 = nn*(1 - fall) + np.array([0, -fall, 0]) + rng.normal(0, .14, 3) + (seit[i] if seit is not None else 0); d0 -= nn*min(0, d0 @ nn - .10); d0 /= np.linalg.norm(d0); s0 = np.cross(d0, nn); s0 /= max(np.linalg.norm(s0), 1e-6); L0 = rng.uniform(*lang)*(kurz[i] if kurz is not None else 1); B = rng.uniform(*breit); kr = rng.uniform(-.25, .25); g0 = rng.uniform(.55, 1.2); nass = rng.random() < .3; k_ = 1 if rng.random() < .10 else busch
        for z in range(k_):
            q0 = (z - (k_-1)/2); L = L0*rng.uniform(.62, 1.08); b = B*(1.5 if k_ == 1 else rng.uniform(.35, .75)); g = g0*rng.uniform(.8, 1.2); h, hs = c0*g, c1*g*(.62 if nass else 1); ph = rng.uniform(0, 6.3)
            M = P[i] + s0*q0*B*.95 + nn*(.02 + rng.uniform(0, .05)) + np.outer(t*L, d0) + np.outer(np.sin(t*np.pi*.9)*(.13 + .05*rng.normal())*L, nn) + np.outer(t**2*kr*L + .07*L0*np.sin(t*7 + ph)*t - q0*B*(.75 if nass else .2)*t, s0); w = b*np.array([.6, 1., .85, .50, .05]); dk = b*.55*np.array([.3, 1, .9, .55, .05])
            for k in range(m):
                for x, y in ((-1, 0), (0, 1), (1, 0)): V.append(M[k] + s0*x*w[k] + nn*y*dk[k]); C.append(h*(.40 + .60*min(1, k/1.5))*(1 - t[k]**1.6) + hs*t[k]**1.6); q = nn*.75 + s0*x*.6; NN.append(q/np.linalg.norm(q)); WW.append(W[i])
            for k in range(m-1):
                for j in range(2): a = o + k*3 + j; T += [(a, a+1, a+3), (a+1, a+4, a+3)]
            o += 3*m
    return Teil(np.array(V), T, np.array(C), np.array(WW), N=np.array(NN), kante=.30)
def streue(t, n, rng, maske=None):
    """Punkte gleichmaessig auf einem Netz."""
    a, b, c = (t.V[t.T[:, i]] for i in range(3)); F = np.linalg.norm(np.cross(b-a, c-a), axis=1); 
    if maske is not None: F = F*maske((a+b+c)/3)
    q = rng.choice(len(F), n, p=F/F.sum()); u, v = rng.random(n), rng.random(n); k = u+v > 1; u[k], v[k] = 1-u[k], 1-v[k]; B = np.stack([1-u-v, u, v], 1); I = t.T[q]; f = lambda X: (X[I]*B[..., None]).sum(1); N = f(t.N); return f(t.V), N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9), f(t.W)

def pelz(f, farbe, seed, n=620, bis=2.2, spitze=None, lang=(1.2, 2.3), weite=.16, dick=.28):
    rng = np.random.default_rng(seed); dunkel = '#%02x%02x%02x' % tuple(int(255*min(1, x*.42)**(1/2.2)) for x in hexc(farbe)); f.teile.setdefault('kleidung', [])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', 'Leg', ab=.6), dick, dunkel, falten=.05, glatt=5); a = f.teile['kleidung'][-1]
    rock(f, bis, weite, dunkel, glatt=4); b = f.teile['kleidung'][-1]; b.V += b.N*[1, 0, 1]*dick*.7; nk = f.g('Neck')[1]
    w = lambda Q: np.where(Q[:, 1] > nk - .1, .4, 1.)
    P, N, W = (np.concatenate(q) for q in zip(streue(a, int(n*.60), rng, w), streue(b, int(n*.40), rng))); f.dazu('fell', zotteln(P, N, W, farbe, rng, lang, spitze=spitze))
    # dicker Fellkragen auf den Schultern, vorn offen, der Hals bleibt frei
    c = f.g('Neck'); w2 = f.nur('Spine2'); P = []; N = []
    for i in range(150): q = rng.uniform(.45, 2*np.pi - .45); r = rng.uniform(.78, 1.35); y = .10 - .42*(r - .78) - .10*(1 + np.cos(q)); P.append(c + np.array([np.sin(q)*r*1.25, y, np.cos(q)*r*.85 - .02])); N.append([np.sin(q)*.6, .75, np.cos(q)*.6])
    N = np.array(N); N /= np.linalg.norm(N, axis=1, keepdims=True); f.dazu('fell', zotteln(np.array(P), N, np.tile(w2, (150, 1)), farbe, rng, (.9, 1.7), (.10, .19), .62, spitze))
def maehne(f, farbe, seed, n=170, stirn=40, lang=(.8, 1.7), spitze=None, seite=4):
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed+50); W = f.nur('Head'); P = []; N = []; KU = []; SE = []
    for i in range(n*3):
        y = 1 - (i + .5)/(n*3)*1.75; a = i*2.399963 % (2*np.pi); e = np.arcsin(np.clip(y, -1, 1)); d = abs((np.degrees(a) + 180) % 360 - 180); an = np.interp(d, [0, 35, 60, 82, 100, 125, 180], [stirn, stirn-2, stirn*.55, seite+6, -14, -34, -46])
        if np.degrees(e) < an + 2: continue
        P.append(K.p(a, e, .03)); N.append(K.richt(a, e)); g = np.interp(d, [0, 55, 85, 110], [.34, .42, .62, 1]); KU.append(g if np.degrees(e) < 72 else max(g, .7)); sg = np.sign(np.sin(a)) or 1; SE.append(np.array([sg*1.1, .25, -.9])*(1 - g)*1.3)
    f.haar(dict(pony=stirn+4, seite=8, hinten=-38, farbe='#%02x%02x%02x' % tuple(int(255*min(1, x*.5)**(1/2.2)) for x in hexc(farbe)), dicke=.10, wild=.3, reihen=1, stirn=stirn+3)); N = np.array(N); f.dazu('fell', zotteln(np.array(P), N, np.tile(W, (len(P), 1)), farbe, rng, tuple(np.array(lang)*S), (.07*S, .13*S), .62, spitze, 3, KU, SE))

def rand(f, seed, harz='#8a4a14', n=15):
    """Rand der Maske: Rindensplitter, die aus der Haut stehen, dazu Harztropfen und Harzfaeden wie Eiter."""
    rng = np.random.default_rng(seed + 90); h = Haft(f); holz = hexc('#5c4029')
    for sg in (1, -1):
        for i in range(n):   # Randlinie: Schlaefe -> vor dem Ohr -> Kiefer -> Kinn
            u = (i + rng.uniform(0, .8))/n; x, y = kurve([(.50, 7.98), (.66, 7.62), (.70, 7.20), (.66, 6.82), (.50, 6.45), (.22, 6.16)], 60)[int(u*59)]; x = x*rng.uniform(.95, 1.01); y += rng.normal(0, .03)
            try: p, nn, w, M = h.punkt(sg*x, y)
            except Exception: continue
            a, b = _basis(nn); L = rng.uniform(.06, .17); q = rng.uniform(.03, .055); r = (b*rng.uniform(-.8, .8) + a*sg*.6 + nn*rng.uniform(.25, .7)); r /= np.linalg.norm(r); s = np.cross(r, nn); s /= np.linalg.norm(s)
            V = np.array([p - s*q - nn*.01, p + s*q - nn*.01, p + r*L*.6 + s*q*.7, p + r*L, p + r*L*.6 - s*q*.8, p + nn*.022 + r*L*.3]); T = [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5)]; h.dazu(V, T, np.array([holz*z for z in (.5, .5, .9, 1.35, .9, 1.)]), w, M, kante=.5)
            if rng.random() < .55:   # Harztropfen
                r_ = rng.uniform(.018, .042); V, T, C = dreh([(r_*np.sin(t)*(1 - .25*np.cos(t)), -r_*1.25*np.cos(t)) for t in np.linspace(0, np.pi, 8)], 10, p=p + nn*r_*.55 + np.array([0, -.03, 0]), farbe=harz); h.dazu(V, T, C*(1 + .25*rng.uniform(-1, 1)), w, M, kante=.2, name='harz')
            if rng.random() < .22: monster.faden(h, (sg*x, y), None, .009, harz, haengt=rng.uniform(.10, .30))
    return h

def augenrand(f, farbe='#2a1712', nass='#7c3a30'):
    """Geschnitzte Loecher um die Augen: dunkler Holzrand, dahinter roter nasser Lidrand."""
    S = f.st
    for d, c, w in ((.050, farbe, .040), (.012, nass, .022)):
        P = [(.31 + (.175 + d)*np.cos(a), 7.275 + (.088 + d)*np.sin(a)) for a in np.linspace(0, 2*np.pi, 19)]; S.strich(P, w, c, 60, 'voll', True, heben=.010)

HOLZ = dict(haut='#8d6f55', lippe='#4d3022', wange=None, ringstark=.5, ring='#3a2018')
AU = dict(rp=.13, ri=.40, weiss='#e9dcc8', adern=True)
def z_(nm, gesicht, striche={}, farben={}, augen={}, **w): koepfe.KOEPFE['rn.' + nm] = K_(gesicht, {**dict(brauen=0, falten=3, stirn=3, ringe=1, ecken=0, kinn=0, lidform='zart', lid=.018, unter=0), **striche}, {**HOLZ, **farben}, augen={**AU, **augen}, **w)
z_('z1', dict(kopf=['hager', ('lang', .8)], kiefer=[('spitz', .8), ('lang', .6)], augen=[('tief', 1.), ('gross', .5)], nase=('haken', 1.1), mund=['duenn', 'runter'], wange=('hohl', 2.2), ohr='lang', stirn='schlaefen'), dict(nase='haken', hohl=2, ecken='runter'), augen=dict(iris='#6b8ea6'))                                   # hohlwangiger Alter
z_('z2', dict(kopf=('rund', 1.1), kiefer=('kurz', 1.), augen=[('schmal', .8), ('gross', .5)], nase=('knolle', 1.), mund=[('breit', 1.8), ('hoch', 1.8)], wange=[('pausbacken', 1.4), ('hoch', 1.)], ohr='rund'), dict(nase='knolle', ecken='hoch'), dict(haut='#a3805e'), augen=dict(iris='#5f4a28'), mund=dict(zunge='#5a2a2c', fleisch='#4c2224'))   # lachende Zahnlose
z_('z3', dict(kopf=[('rund', .9)], kiefer=('kurz', .6), augen=('riesig', .75), nase=('winzig', .8), mund=[('breit', 1.6), 'runter', 'duenn'], wange=('pausbacken', .6), ohr='abstehend', stirn='gewoelbt'), dict(nase='punkte', falten=0, stirn=0, ringe=0), dict(haut='#b08c66'), augen=dict(iris='#4f7a54', rp=.17))                                          # Kind mit dem Mund eines alten Mannes
z_('z4', dict(kopf=('birne', .9), kiefer='breit', augen=[('mittel', 1.), ('weit', 1.2), ('hochsitzend', .5)], nase=('gross', .5), mund=('klein', .8), ohr='gross'), dict(nase='breit'), dict(haut='#7d6248'), augen=dict(iris='#7a5a2c'))                                                                                                                  # zwei Nasen uebereinander
z_('z5', dict(kopf=('eierkopf', 1.1), kiefer=('fliehend', .5), augen=('riesig', .7), nase=('schmal', 1.), mund=('klein', 1.6), ohr='anliegend', wange='flach'), dict(nase='punkte', mund=0, falten=0, stirn=2, ringe=2), dict(haut='#96795d', lippe='#96795d'), augen=dict(iris='#8fa6b4', rp=.09))                                                       # ohne Mund
z_('z6', dict(kopf=[('breit', 1.2), ('eckig', .8)], kiefer=[('kantig', 1.2), ('vor', 1.4)], augen=[('winzig', .6), ('tief', .8)], nase=('flach', 1.4), mund=('breit', 1.4), ohr='kurz', stirn=('wulst', 1.6)), dict(nase='breit', ecken='runter', stirn=2), dict(haut='#5f4a38'), augen=dict(iris='#a07a2a'), mund=dict(zahn='#b59a62', gross=1.5))   # Eber: Hauer
z_('z7', dict(kopf=[('schmal', 1.4), ('lang', 1.)], kiefer=('lang', 1.4), augen=[('haengend', 1.3)], nase=('lang', 1.2), mund=[('tief', 1.), 'runter'], wange='haengend', ohr='lang'), dict(nase='gerade', lidform='haengend', ringe=2), dict(haut='#86705c'), augen=dict(iris='#54707c'), ekel=None)                                             # weinende Lange, Kiefer haengt
z_('z8', dict(kopf=('dreieck', 1.), kiefer='spitz', augen=[('ungleich', 1.3), ('gross', .4)], nase=('schief', 1.2), mund=[('schief', 1.) if 'schief' in __import__('gesicht').TEILE['mund'] else 'breit'], ohr='spitz', stirn=('hoch', .8)), dict(nase='schief'), dict(haut='#9b7348'), augen=dict(iris='#8a8f3a'))                                     # Gesicht in der Mitte verschoben
z_('z9', dict(kopf=('raute', 1.2), kiefer=('spitz', 1.2), augen=[('mandel', 1.2), ('eng', .6)], nase=('spitz', 1.4), mund=('herz', 1.), wange=('hoch', 1.6), ohr='spitz'), dict(nase='gerade', falten=1, stirn=1, lidform='mandel'), dict(haut='#b59a78', lippe='#7a2c24', wange='#a0402e', ), augen=dict(iris='#3e6a6e'))                               # schoene Bemalte, das Laechelgesicht blaettert
z_('z10', dict(kopf=('flach', 1.2), kiefer=('doppel', 1.), augen=[('klein', .8), ('weit', 1.)], nase=('knolle', .6), mund=('voll', 1.4), wange=('haengend', 1.4), ohr='lang'), dict(nase='knolle', kinn='doppel'), dict(haut='#6d5a48'), augen=dict(iris='#5b4432'), mund=dict(zunge='#5a2a2c'))                                                      # zweiter Mund auf der Stirn
z_('z11', dict(kopf=[('hager', 1.), ('eierkopf', .6)], kiefer=('lang', .8), augen=[('vorstehend', .9), ('tiefsitzend', .5)], nase=('winzig', 1.6), mund=[('breit', 1.), ('duenn', 1.)], wange=('hohl', 1.4), ohr='klein'), dict(nase='punkte', hohl=1), dict(haut='#a89880', lippe='#6a4a3c'), augen=dict(iris='#b0b8b4', rp=.07))                   # Schaedelgleicher, drei Augen

ZUG = {   # makro, Kopfgroesse, Fell, Hoerner, Extras
 1: dict(m=dict(gender=1, age=.95, muscle=.35, weight=.2, height=.82), kopf=1.16, fell=('#6b5a46', '#b3a284'), h=[((38, 52), [(.55, .55, -.05), (1.15, .75, -.35), (1.45, 1.25, -.75), (1.30, 1.85, -1.0)], .27, '#4a3a2a', 12)] ),
 2: dict(m=dict(gender=0, age=.9, muscle=.4, weight=.8, height=.38), kopf=1.22, fell=('#8a7a62', '#d2c4a2'), h=[((44, 46), [(.6, .35, .1), (1.0, .05, .25), (.95, -.45, .35), (.55, -.50, .55), (.55, -.10, .70)], .30, '#7a6548', 15)]),
 3: dict(m=dict(gender=.6, age=.24, muscle=.4, weight=.45, height=.5), kopf=1.10, fell=('#c2b290', '#efe4c4'), h=[((30, 58), [(.10, .45, .05), (.22, .75, .15)], .15, '#6b563a', 5)]),
 4: dict(m=dict(gender=1, age=.7, muscle=.7, weight=.7, height=.66), kopf=1.20, fell=('#3d322a', '#7d6a54'), h=[((40, 48), [(.75, .30, .0), (1.45, .45, .05), (1.75, 1.0, .1)], .30, '#8a7a60', 8), ((22, 66), [(.12, .5, .1), (.3, .85, .25)], .14, '#5a4a36', 5)]),
 5: dict(m=dict(gender=.5, age=.6, muscle=.4, weight=.3, height=.95), kopf=1.12, fell=('#9b978e', '#e0ddd2'), h=[((26, 62), [(.15, .9, -.1), (.05, 1.8, -.2), (.30, 2.7, -.45)], .20, '#2c241e', 14)]),
 6: dict(m=dict(gender=1, age=.62, muscle=.95, weight=.85, height=.7), kopf=1.18, fell=('#2c2420', '#6a5442'), h=[((48, 40), [(.7, .1, .35), (1.05, .35, .85), (.95, .8, 1.15)], .28, '#c0ad8a', 7)]),
 7: dict(m=dict(gender=0, age=.8, muscle=.35, weight=.25, height=.78), kopf=1.14, fell=('#574636', '#9a8468'), h=[((42, 50), [(.5, .8, -.2), (1.1, 1.2, -.3), (1.15, 1.75, -.1)], .20, '#5a4630', 9), ((60, 36), [(.6, .2, -.3), (1.0, .55, -.5)], .14, '#5a4630', 5)]),
 8: dict(m=dict(gender=1, age=.8, muscle=.5, weight=.45, height=.5), kopf=1.20, fell=('#a0673a', '#d8a066'), h=[((36, 54), [(.35, .8, .1), (.9, 1.1, .0), (1.5, .95, -.2)], .24, '#3a2c22', 10)], nur=1, stumpf=1),
 9: dict(m=dict(gender=0, age=.55, muscle=.45, weight=.45, height=.6), kopf=1.14, fell=('#d6cebc', '#ffffff'), h=[((30, 60), [(.35, .7, -.1), (.75, 1.5, -.35), (.55, 2.2, -.2)], .17, '#1e1a18', 16)]),
 10: dict(m=dict(gender=1, age=.8, muscle=.5, weight=.98, height=.42), kopf=1.22, fell=('#4c4a44', '#8c887c'), h=[((52, 38), [(.8, -.05, -.1), (1.25, -.5, -.05), (1.1, -1.0, .25), (.75, -.9, .5)], .34, '#6a5a48', 18)]),
 11: dict(m=dict(gender=1, age=.75, muscle=.3, weight=.15, height=.9), kopf=1.16, fell=('#77695c', '#b8aa98'), h=[((34, 56), [(.4, .7, .0), (.55, 1.4, -.2)], .16, '#b9aa90', 6), ((58, 40), [(.7, .4, -.1), (1.2, .9, -.3), (1.1, 1.5, -.5)], .18, '#b9aa90', 8), ((12, 74), [(.08, .55, .1), (.05, .95, .3)], .11, '#b9aa90', 4)]),
}
def zug(i):
    q = ZUG[i]; f = Figur(dict(id=f'rn.z{i}', name=f'Maskenzug {i}', makro=q['m'], kopf=q['kopf'])); rng = np.random.default_rng(i); V0 = base()[0]
    # --- geschnitzte Sonderformen
    if i == 1: [druecke(f, .42*s, 6.92, .16, .20, (0, 0, -.13)) for s in (1, -1)]; [druecke(f, .52*s, 7.10, .16, .10, (.02*s, 0, .10)) for s in (1, -1)]
    if i == 2: [druecke(f, .46*s, 6.98, .19, .17, (.03*s, .03, .13)) for s in (1, -1)]; f.V += f.M['laecheln_l']*.8 + f.M['laecheln_r']*.8; monster.kiefer_haengt(f, .38)
    if i == 3: [druecke(f, .30*s, 6.50, .10, .16, (0, 0, .05)) for s in (1, -1)]
    if i == 4:   # zweite Nase ueber der ersten: Form der Nase auf die Stirn kopiert
        druecke(f, 0, 7.72, .085, .16, (0, 0, .26)); druecke(f, 0, 7.60, .13, .075, (0, -.02, .15)); [druecke(f, .09*s, 7.59, .05, .05, (0, 0, .08)) for s in (1, -1)]
    if i == 6: druecke(f, 0, 7.50, .5, .09, (0, -.02, .12)); druecke(f, 0, 6.93, .16, .11, (0, .02, .12))
    if i == 7: monster.kiefer_haengt(f, .62)
    if i == 8:   # untere Gesichtshaelfte seitlich verrutscht
        g = np.clip((7.12 - V0[:, 1])/.12, 0, 1)*np.clip((V0[:, 1] - 6.0)/.25, 0, 1)*(V0[:, 2] > .5)*f.W0[:, f.names.index('mixamorig:Head')]; f.V[:, 0] += g*.17
    if i == 10: druecke(f, 0, 7.80, .30, .16, (0, 0, .08))
    if i == 11: [druecke(f, .20*s, 6.80, .10, .10, (0, 0, -.05)) for s in (1, -1)]
    haut_leben(f, i, '#4a2f20', '#c9a67c', 24, .22); augenrand(f); f.striche_gesicht().augen(schiel=(0, 0))
    if i not in (2, 5): f.mund()
    else: f.mund(form='teeth_base'); 
    if i in (2, 5):   # zahnlos / mundlos: Zaehne weg, Zunge und Zahnfleisch bleiben
        f.teile['mund'] = [t for k, t in enumerate(f.teile['mund']) if k != 0] if i == 2 else []
    for h in q['h']:
        for sx in (1, -1):
            P = h[1]; r = h[2]
            if q.get('nur') and sx < 0: P = [tuple(x*.42 for x in P[0]), tuple(x*.62 for x in P[0])]; r *= 1.12   # abgebrochenes Horn
            P = [tuple(np.array(p)*rng.uniform(.88, 1.10) + rng.normal(0, .06, 3)) for p in P]; horn(f, sx, (h[0][0] + rng.uniform(-3, 3), h[0][1] + rng.uniform(-3, 3)), P, r, h[3], h[4])
    h = rand(f, i); S = f.st
    if i == 1: monster.lappen(h, (.50, 6.62), .30, .12, '#6d5038')
    if i == 3:   # Altmaennermund: strahlenfoermige Falten um den Mund
        for a in np.linspace(.35, np.pi - .35, 11): S.strich([(.25*np.cos(a), 6.67 + .05*np.sin(a)), (.33*np.cos(a), 6.70 + .10*np.sin(a))], .012, '#3a2418', 8, 'anfang'); S.strich([(.25*np.cos(a), 6.53 - .05*np.sin(a)), (.33*np.cos(a), 6.50 - .11*np.sin(a))], .012, '#3a2418', 8, 'anfang')
    if i == 4: [S.strich([(s*.035, 7.575), (s*.065, 7.59), (s*.10, 7.57)], .026, '#160c0a', 10, 'mitte') for s in (1, -1)]; monster.faden(h, (.05, 7.56), None, .010, '#b8a050', haengt=.16); S.strich([(-.14, 7.70), (-.16, 7.62), (-.12, 7.555)], .014, '#2a1810', 10, 'mitte', True)
    if i == 5:   # glatte Haut ueber dem Mund, von innen gespannt: senkrechte Holzfasern, eine Naht aus Harz
        for x in np.linspace(-.24, .24, 9): S.strich([(x, 6.78), (x*1.06 + .01, 6.62), (x*.95, 6.42)], .010, '#4a3020', 14, 'mitte')
    if i == 6:
        for s in (1, -1): monster.zahn(h, .20*s, 6.55, (.45*s, 1., .55), .36, .055, '#c8b27c', krumm=-.25*s); monster.zahn(h, .27*s, 6.56, (.7*s, .8, .4), .20, .038, '#b59a62')
    if i == 7:
        for s in (1, -1): [monster.faden(h, (x*s, y), None, .012, '#a98a4a', haengt=l) for x, y, l in ((.30, 7.16, .30), (.40, 7.17, .46), (.22, 6.52, .22))]
    if i == 8: S.strich([(-.62, 7.10), (-.35, 7.14), (-.10, 7.10), (.12, 7.13), (.40, 7.09), (.64, 7.12)], .034, '#1c0f0b', 50, 'voll', heben=.013); [monster.faden(h, (x, 7.13), (x + .05, 7.04), .010, '#8a4a14', durch=.02) for x in (-.4, -.2, .25, .45)]
    if i == 9:   # rote Bemalung blaettert
        for s in (1, -1): fleck(f, .46*s, 6.93, .115, '#8e2f22'); [fleck(f, .46*s + rng.normal(0, .08), 6.93 + rng.normal(0, .08), .022, '#b59a78') for _ in range(7)]
    if i == 10: monster.spalt(h, [(-.26, 7.76), (-.10, 7.71), (.10, 7.71), (.26, 7.77)], .15, 11, rng, '#150608', '#5a2c22', .10); monster.faden(h, (.08, 7.67), None, .011, '#b9a05a', haengt=.22)
    if i == 11: monster.auge(h, 0, 7.72, .115, '#b0b8b4', '#e9dcc8', blick=(.1, -.1), lid='#4a2418')
    for x, y, l in ((.16, 6.20, .20), (-.24, 6.24, .28), (.44, 6.42, .16)): monster.faden(h, (x, y), None, .011, '#8a4a14', haengt=l*rng.uniform(.7, 1.3))
    maehne(f, q['fell'][0], i, spitze=q['fell'][1], n=140 if i == 3 else 170, lang=(.6, 1.2) if i == 3 else (.8, 1.7)); pelz(f, q['fell'][0], i, 760 if i == 3 else 1000, 1.7 if i == 3 else 2.1, q['fell'][1], (.8, 1.5) if i == 3 else (1.2, 2.3)); f.kleid('culturalibre_male_boots' if i % 2 else 'toigo_ankle_boots_male', ['#241a14'])
    f.fertig(AUS + f'z{i}.glb')


def teile2(V, T, *A):
    """Eine Loop-Unterteilung: Punkte glatt, uebrige Werte linear."""
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, inv, cnt = np.unique(E, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); n = len(V); m = len(T); rand = cnt == 1
    opp = np.zeros((len(Eu), V.shape[1])); np.add.at(opp, inv, np.vstack([V[T[:, 2]], V[T[:, 0]], V[T[:, 1]]])); mid = (V[Eu[:, 0]] + V[Eu[:, 1]])/2; ne = np.where(rand[:, None], mid, mid*.75 + opp/8)
    deg = np.zeros(n); S = np.zeros_like(V); np.add.at(deg, Eu.ravel(), 1); np.add.at(S, Eu[:, 0], V[Eu[:, 1]]); np.add.at(S, Eu[:, 1], V[Eu[:, 0]]); b = np.where(deg == 3, 3/16, 3/(8*np.maximum(deg, 1))); P = V*(1 - deg*b)[:, None] + S*b[:, None]
    rb = np.unique(Eu[rand]); P[rb] = V[rb]; e = inv.reshape(3, m) + n; a, bb, c = T.T; x, y, z = e
    T2 = np.vstack([np.stack(q, 1) for q in ((a, x, z), (bb, y, x), (c, z, y), (x, y, z))]); return (np.vstack([P, ne]), T2, *[np.vstack([q, (q[Eu[:, 0]] + q[Eu[:, 1]])/2]) for q in A])

def hand(nm, id_, makro_, haut, roetung, links=False, nagel=None, form_=None, linie='#2a1512', alt=False):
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
    if alt:   # alte Hand: Adern, Knoechel, Altersflecken, magere Zwischenraeume
        q0 = mv(V); ob = np.clip((nn @ Y - .05)/.5, 0, 1); ader = np.zeros(len(V)); rng = np.random.default_rng(3)
        for x0, x1, z0, z1, ph in ((-.030, -.024, .015, .085, 0), (-.012, -.002, .010, .090, 1), (.006, .016, .012, .088, 2), (.022, .030, .020, .080, 3), (-.024, .010, .040, .062, 4)):
            t = np.clip((q0[:, 2]-z0)/(z1-z0), 0, 1); cx = x0 + (x1-x0)*t + .0035*np.sin(t*7+ph); ader = np.maximum(ader, np.exp(-((q0[:, 0]-cx)/.0021)**2)*np.clip((q0[:, 2]-z0)/.008, 0, 1)*np.clip((z1-q0[:, 2])/.010, 0, 1))
        V = V + (Y*.034)*(ader*ob)[:, None] - (Y*.020)*(ob*np.exp(-((q0[:, 2]-.055)/.03)**2)*(1-ader))[:, None]; C = C*(1 - .42*(ader*ob)[:, None]) + hexc('#6d6a86')*(.42*(ader*ob))[:, None]
        for fi in ('Index', 'Middle', 'Ring', 'Pinky'):   # dicke Gelenke
            for g in (2, 3): c = J[f'mixamorig:RightHand{fi}{g}'][0]; dd = V - c; g_ = np.exp(-(np.linalg.norm(dd, axis=1)/.085)**2); V = V + dd*(g_*.22)[:, None]
        for _ in range(34): c = V[rng.integers(len(V))]; r_ = rng.uniform(.018, .055); g_ = np.exp(-(np.linalg.norm(V - c, axis=1)/r_)**4)*ob*rng.uniform(.35, .75); C = C*(1 - g_[:, None]) + hexc('#7a4a30')*g_[:, None]
        nn = normalen(V, T)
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
    if alt:   # Ehering, eingewachsen
        c0, c1 = J['mixamorig:RightHandRing1']; d = (c1 - c0)/np.linalg.norm(c1 - c0); m = c0 + d*.20; pr = V - m; sel = (abs(pr @ d) < .05) & (np.linalg.norm(pr - np.outer(pr @ d, d), axis=1) < .16); m = m + (pr[sel] - np.outer(pr[sel] @ d, d)).mean(0); rr = np.percentile(np.linalg.norm(V[sel] - m - np.outer((V[sel] - m) @ d, d), axis=1), 80) + .006
        from monster import _basis; b1, b2 = _basis(d); RV = []; RT = []
        for i in range(40):
            for j in range(10): a, q = 2*np.pi*i/40, 2*np.pi*j/10; rd = b1*np.cos(a) + b2*np.sin(a); RV.append(m + rd*(rr + .012*np.cos(q)) + d*.030*np.sin(q))
        for i in range(40):
            for j in range(10): a, b, c, e_ = i*10+j, ((i+1) % 40)*10+j, i*10+(j+1) % 10, ((i+1) % 40)*10+(j+1) % 10; RT += [(a, b, c), (b, e_, c)]
        w = np.zeros(len(n)); w[n.index('mixamorig:RightHandRing1')] = 1; r = Teil(np.array(RV), RT, np.tile(hexc('#d8a640'), (400, 1)), np.tile(w[ib], (400, 1)), kante=.8); out.append(('ring', r, {'art': 'stoff', 'kante': .8}))
    for _, t, _ in out:
        if t.N is None: t.N = normalen(t.V, t.T)
        t.V = mv(t.V); t.M = {k: (q @ R.T)*.1 for k, q in t.M.items()}; t.N = (t.N @ R.T)*(np.array([-1, 1, 1]) if links else 1)
        if links: t.T = t.T[:, ::-1]
    G = rig(); order = ['mixamorig:RightForeArm']
    def lauf(x): order.append(x); [lauf(k) for k in sorted(G) if G[k]['parent'] == x]
    lauf('mixamorig:RightHand'); order = [x for x in order if x in names2]; bones = [(x, order.index(G[x]['parent']) if G[x]['parent'] in order else -1, mv(J[x][0])) for x in order]; pm = [names2.index(x) for x in order]
    for _, t, _ in out: t.W = t.W[:, pm]
    glb(AUS + nm + '.glb', out, bones, {'name': nm, 'gelenke': {x.split(':')[1]: [mv(J[x][0]).tolist(), mv(J[x][1]).tolist()] for x in order}}); print(nm, len(V), 'Handlaenge', np.linalg.norm(mv(J['mixamorig:RightHandMiddle3'][1])).round(3))

M_RESI = dict(gender=0, age=.54, muscle=.48, weight=.48, height=.46); M_ALT = dict(gender=0, age=.95, muscle=.25, weight=.30, height=.25)
ALLE = dict(resi=resi, oma=oma, **{f'z{i}': (lambda i=i: zug(i)) for i in ZUG}, hand=lambda: hand('hand', 'rn.resi', M_RESI, RH, '#dc8a72'), handl=lambda: hand('handl', 'rn.resi', M_RESI, RH, '#dc8a72', links=True), alt=lambda: hand('alt', 'rn.oma', M_ALT, '#cfa78c', '#a8685a', nagel='#b9a083', alt=True))
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x](); print(x, os.path.getsize(AUS + x + '.glb')//1024, 'KB', flush=True)
