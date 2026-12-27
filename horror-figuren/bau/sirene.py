"""Figuren fuer "Der Mast im Wald": Jette (24, Feuerwehr), Marten (36, Bademantel), drei Nachbarn.
Aufruf: MH_DATA=<ordner> python3 bau/sirene.py [jette marten n1 n2 n3]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
import alle
from alle import kragenring, zopf, halbglatze
alle.kragenring = lambda *a, **k: None   # der Bademantel bekommt einen eigenen Kragen
from alle import mantel
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/si-')
K_ = koepfe.k; KO = koepfe.KOEPFE

JH = '#e9b99a'
KO['si.jette'] = K_(dict(kopf=[('raute', .45), ('schmal', .30)], kiefer=[('spitz', .35), ('kantig', .22)], augen=[('gross', .45), ('mandel', .35)], nase=[('gerade', .4), ('schmal', .35)], mund=[('voll', .30), ('breit', .35)], ohr=('abstehend', .25), wange=[('hoch', .85)], koerper=('schmal', .25)),
    dict(jung=1, lidform='mandel', form='gerade', brauen=.044, braue='#5a2c16', nase='gerade', wimpern=2, lid=.016, unter=0, ecken=0, kinn=0), dict(haut=JH, lippe='#b65f55', wange='#dd7b66', ringstark=.22, ring='#96606e'), augen=dict(rp=.15, ri=.42, iris='#4f7a52', weiss='#f2ede4'))
MH = '#d3a184'
KO['si.marten'] = K_(dict(kopf=[('lang', .45), ('eckig', .35)], kiefer=[('breit', .35), ('grube', .5)], augen=[('schlupf', .4), ('saecke', .6)], nase=[('schief', .5), ('gross', .35)], mund=[('duenn', .35), ('breit', .3)], ohr=('gross', .45), wange=[('hohl', .35)], koerper=[('v', .4)]),
    dict(lidform='schlupf', form='tief', brauen=.075, braue='#2c211b', nase='schief', falten=1, stirn=1, ringe=2, ecken=0, kinn='grube'), dict(haut=MH, lippe='#965a4e', wange='#c97a62', ringstark=.62, ring='#6d4656'), augen=dict(rp=.13, ri=.38, iris='#6b7f92', weiss='#eee4da'))
KO['si.n1'] = K_(dict(kopf=[('birne', .7)], kiefer=('doppel', .6), augen=[('gross', .3), ('weit', .4)], nase=('knolle', .5), mund=('klein', .5), ohr='kurz', wange=('pausbacken', .8), koerper=['birne']), dict(form='duenn', brauen=.03, braue='#7d6a58', nase='knolle', falten=1, ecken=0, kinn=0), dict(haut='#e4b699', ringstark=.2), augen=dict(iris='#5a4632'))
KO['si.n2'] = K_(dict(kopf=[('hager', .8), ('eierkopf', .4)], kiefer='fliehend', augen=['haengend', ('saecke', .7)], nase=('haken', .7), mund='duenn', ohr=[('gross', .8), ('lang', .6)], wange='haengend', koerper=['rundruecken', 'schmal']), dict(form='angst', brauen=.09, braue='#d2cdc4', lidform='haengend', nase='haken', falten=3, stirn=3, ringe=1, ecken='runter'), dict(haut='#d9ae95', ringstark=.35), augen=dict(iris='#7e93a0'))
KO['si.n3'] = K_(dict(kopf=[('breit', .6)], kiefer=('kantig', .6), augen=['mittel', ('eng', .4)], nase=('breit', .7), mund=('voll', .7), ohr='anliegend', koerper=['fass']), dict(jung=1, form='gerade', brauen=.075, braue='#16100e', nase='breit', ecken=0, kinn=0), dict(haut='#8a5a40', lippe='#6b3a34', wange='#8f5038'), augen=dict(iris='#33221a'))

def fleck(f, x, y, r, farbe): f.st.flaeche([(x + r*np.cos(a), y + r*np.sin(a)*1.1) for a in np.linspace(0, 2*np.pi, 7)[:-1]], farbe, heben=.007)
def lider(f, d=.02):
    S = f.st; S.strich([(.155, 7.238 - d*.4), (.21, 7.318 - d), (.31, 7.362 - d), (.40, 7.352 - d), (.47, 7.312 - d*.8), (.54, 7.292 - d*.6)], .021, '#0b090c', 30, 'anfang', True, heben=.010)
def haut_leben(f, seed, warm, matt, n=26, k=.15):
    rng = np.random.default_rng(seed); V = base()[0]; C = f.hautfarbe; frei = 1 - np.exp(-((V[:, 0]/.40)**4 + ((V[:, 1] - 6.61)/.20)**4))*(V[:, 2] > .4); frei = np.where(frei < .35, 0, frei)
    for q, st, d in ((warm, k, .26), (matt, k*.7, .15)):
        for _ in range(n): x = rng.uniform(-.8, .8); y = rng.uniform(6.2, 8.1); g = np.exp(-((np.abs(V[:, 0] - x)/d)**2 + ((V[:, 1] - y)/d)**2))*(V[:, 2] > .2)*st*frei; C[:] = C*(1 - g[:, None]) + hexc(q)*g[:, None]

NAVY, SILBER, GELB = '#1d2a4a', '#dfe6ea', '#e3d23a'
def armlage(f, P):
    """0 am Ellbogen, 1 am Handgelenk; -1 an der Schulter."""
    L = np.full(len(P), -9.)
    for s in ('Left', 'Right'):
        a, e, h = f.g(s + 'Arm'), f.g(s + 'ForeArm'), f.g(s + 'Hand'); m = (P[:, 0]*np.sign(e[0]) > abs(a[0])*1.02)
        d = h - e; u = ((P - e)@d)/(d@d); d2 = e - a; v = ((P - a)@d2)/(d2@d2) - 1; nah = np.where(u > 0, np.linalg.norm(P - e - np.outer(u, d), axis=1), 0) < 1.15; L = np.where(m & nah, np.where(u > 0, u, np.minimum(v, 0)), L)
    return L
def streif(f, t, p, d, b, farbe, ab=.03, maske=None, n=56):
    """Leuchtstreifen als eigener Ring um ein Kleidungsteil: Mitte p, Achse d, halbe Breite b (dm)."""
    d = np.array(d, float)/np.linalg.norm(d); P = t.V; W = t.W; m = np.ones(len(P), bool) if maske is None else maske; r = np.array([0, 0, 1.]); r -= d*(r@d); r /= np.linalg.norm(r); s = np.cross(d, r); V = []; C = []; G = []; T = []
    for k, (o, h) in enumerate(((-b, -.05), (-b*.98, 0), (b*.98, 0), (b, -.05))):
        q = P - p; l = q@d; j = np.where(m & (abs(l - o) < max(.16, b)))[0]; q = q[j] - np.outer(l[j], d); w = np.arctan2(q@s, q@r); R = np.linalg.norm(q, axis=1); rr = []; jj = []
        for i in range(n): a = 2*np.pi*i/n; c = np.cos(w - a); z = np.where(c > .93, R*c, 0); jj.append(j[z.argmax()]); rr.append(z.max())
        rr = np.array(rr); rr = np.where(rr < .05, np.median(rr[rr > .05]), rr); K = np.array([1, 2, 3, 2, 1])/9.; rr = np.convolve(np.r_[rr[-2:], rr, rr[:2]], K, 'valid') + ab + h
        for i in range(n): a = 2*np.pi*i/n; V.append(p + d*o + (r*np.cos(a) + s*np.sin(a))*rr[i]); C.append(hexc(farbe)); G.append(W[jj[i]])
    for k in range(3):
        for i in range(n): a, e = k*n + i, k*n + (i+1) % n; T += [(a, e, a+n), (e, e+n, a+n)]
    f.dazu('streifen', Teil(np.array(V), T, np.array(C), np.array(G), kante=.5))
def aermel(f, ab=.24, bund=.075, bis=.90):
    """Abstand des Stoffs zum Arm: oben locker, zum Handgelenk hin eng, damit nie ein leeres Rohr zu sehen ist. Liefert (abstand, maske)"""
    def d(P): L = armlage(f, P); u = np.clip((L - .15)/.65, 0, 1); return np.where(L > -5, ab + (bund - ab)*u*u*(3 - 2*u), ab)
    return d, lambda V: armlage(f, V) < bis
def buendchen(f, t, farbe, bis=.90, breite=.17, amt=None):
    """Gestricktes Buendchen am Handgelenk: sitzt auf der Haut, ist vorn geschlossen (Stoff laeuft bis in die Haut hinein)."""
    n = 40; Vb = f.V; LK = armlage(f, Vb); LS = armlage(f, t.V)
    for sd in ('Left', 'Right'):
        e, h = f.g(sd + 'ForeArm'), f.g(sd + 'Hand'); d = (h - e)/np.linalg.norm(h - e); lang = np.linalg.norm(h - e); r = np.array([0, 0, 1.]); r -= d*(r@d); r /= np.linalg.norm(r); q = np.cross(d, r)
        seite = Vb[:, 0]*e[0] > 0; j = np.where(seite & (abs(LK - bis) < .13))[0]; P = Vb[j] - e; ach = P@d; m0 = (P - np.outer(ach, d)).mean(0); X = P - np.outer(ach, d) - m0; w = np.arctan2(X@q, X@r); R = np.linalg.norm(X, axis=1); W = f.W[j]
        js = np.where((t.V[:, 0]*e[0] > 0) & (abs(LS - (bis - breite/lang*1.6)) < .09))[0]; Q = t.V[js] - e; Q = Q - np.outer(Q@d, d) - m0; wq = np.arctan2(Q@q, Q@r); Rq = np.linalg.norm(Q, axis=1)
        rad = lambda w, R, a: max((np.where(np.cos(w - a) > .90, R*np.cos(w - a), 0)).max(), np.median(R)*.8)
        rh = np.array([rad(w, R, 2*np.pi*i/n) for i in range(n)]); rs = np.array([rad(wq, Rq, 2*np.pi*i/n) for i in range(n)]) if len(js) else rh + .08; K = np.array([1, 2, 3, 2, 1])/9.; gl = lambda x: np.convolve(np.r_[x[-2:], x, x[:2]], K, 'valid'); rh, rs = gl(rh), np.maximum(gl(rs), gl(rh) + .04)
        V, T, C, G = [], [], [], []; reihen = [(-breite*1.75, rs - .03, 0), (-breite*1.55, rs + .035, 0), (-breite*1.2, rs + .03, 0), (-breite*.95, rh + .075, 1), (0, rh + .060, 1), (breite*.75, rh + .055, 1), (breite*.95, rh + .030, 1), (breite*.98, rh - .05, 2), (breite*.70, rh*.45, 2)]
        for o, rr, art in reihen:
            for i in range(n):
                a = 2*np.pi*i/n; g = rr[i] + (.012*(-1)**i if art == 1 else 0); p = e + d*(bis*lang + o) + m0 + (r*np.cos(a) + q*np.sin(a))*g; V.append(p); C.append(hexc(farbe)*(.8 if art == 1 and i % 2 else .55 if art == 2 else 1)); G.append(W[((Vb[j] - p)**2).sum(1).argmin()])
        for k in range(len(reihen) - 1):
            for i in range(n): a, b = k*n + i, k*n + (i+1) % n; T += [(a, b, a+n), (b, b+n, a+n)]
        f.dazu('kleidung', Teil(np.array(V), T, np.array(C), np.array(G), kante=.7))
def jacke(f):
    h, o = f.g('Hips')[1], f.g('Neck')[1]; abst, maske = aermel(f)
    def saum(P, C):
        C = C.copy(); L = armlage(f, P); y = P[:, 1]; t = L < -1.5
        C[(L > .93)] = hexc('#10182c'); C[t & (y < h - .42)] = hexc('#141d36'); return C
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', ab=.55) & (V[:, 1] > h - .62) & maske(V), abst, NAVY, saum=saum, falten=.05, glatt=5); buendchen(f, f.teile['kleidung'][-1], '#1a2440')
    kragenring(f, '#26355a', h=.50, auf=20, r0=.66, r1=.84); t = f.teile['kleidung'][-1]
    t = max(f.teile['kleidung'][1:], key=lambda q: len(q.V)); LL = armlage(f, t.V); iA = [i for i, q in enumerate(f.kn) if q.endswith(('Arm', 'Hand')) or 'Hand' in q]; amt = t.W[:, iA].sum(1); rumpf = amt < .35
    for y in (h + .32, h + 1.95): m = np.array([0, y, t.V[rumpf & (abs(t.V[:, 1] - y) < .3)][:, 2].mean()]); streif(f, t, m, (0, 1, 0), .24, GELB, .02, rumpf); streif(f, t, m, (0, 1, 0), .10, SILBER, .045, rumpf)
    for sd in ('Left', 'Right'): e, ha = f.g(sd + 'ForeArm'), f.g(sd + 'Hand'); mk = (amt > .6) & (LL > .1) & (t.V[:, 0]*e[0] > 0); m = e + (ha - e)*.55; streif(f, t, m, ha - e, .20, GELB, .02, mk); streif(f, t, m, ha - e, .085, SILBER, .045, mk)
    P = t.V; b = h - .5   # Reissverschluss und Klappe
    ys = np.linspace(b, o - .30, 24); z = []
    for y in ys: q = P[(abs(P[:, 1]-y) < .25) & (abs(P[:, 0]) < .35)]; z.append(q[:, 2].max() if len(q) else np.nan)
    z = np.array(z); g = ~np.isnan(z); z = np.convolve(np.pad(np.interp(ys, ys[g], z[g]), 2, 'edge'), np.ones(5)/5, 'valid') + .035
    V = []; T = []; W = []; C = []
    for y, zz in zip(ys, z):
        u = np.clip((y - h)/2.2, 0, 1)
        for x, d, c in ((-.17, -.05, '#141d36'), (-.15, .02, '#26355a'), (.13, .02, '#26355a'), (.15, -.05, '#0c1120')): V.append((x, y, zz + d)); C.append(hexc(c)); W.append(f.nur('Hips')*(1-u) + f.nur('Spine2')*u)
    for i in range(len(ys)-1):
        for j in range(3): a = i*4 + j; T += [(a, a+1, a+4), (a+1, a+5, a+4)]
    f.dazu('klappe', Teil(np.array(V), T, np.array(C), np.array(W), kante=.8))
    for x, y, bb, hh in ((.92, h + 2.62, .50, .42), (-.92, h + 2.62, .50, .30), (.98, h + .95, .62, .52), (-.98, h + .95, .62, .52)):   # Taschen
        q = P[(abs(P[:, 0]-x) < .22) & (abs(P[:, 1]-y) < .22) & (P[:, 2] > 0)]
        if not len(q): continue
        V, T, C = quader(bb, hh, .10, p=(x, y, q[:, 2].max() + .02), farbe='#2b3b6a' if hh > .35 else SILBER, rot=roty(22*np.sign(x))); u = np.clip((y - h)/2.2, 0, 1); f.dazu('tasche', Teil(np.array(V), T, C, np.tile(f.nur('Hips')*(1-u) + f.nur('Spine2')*u, (len(V), 1)), kante=.8))
def hosenband(f):
    b = f.V[:, 1].min(); t = f.teile['kleidung'][0]
    for sg in (1, -1): mk = t.V[:, 0]*sg > 0; y = b + 2.7; q = t.V[mk & (abs(t.V[:, 1] - y) < .3)]; m = np.array([q[:, 0].mean(), y, q[:, 2].mean()]); streif(f, t, m, (0, 1, 0), .24, GELB, .02, mk); streif(f, t, m, (0, 1, 0), .10, SILBER, .045, mk)

def jette():
    f = Figur(dict(id='si.jette', name='Jette', kopf=1.0, makro=dict(gender=0, age=.50, muscle=.56, weight=.44, height=.52)))
    haut_leben(f, 11, '#d5836c', '#c99a80'); lider(f)
    rng = np.random.default_rng(8)
    for _ in range(26): x = rng.uniform(-.55, .55); y = 6.98 - .10*abs(x) + rng.normal(0, .07); fleck(f, x, y, rng.uniform(.007, .013), '#b77456')
    f.st.strich([(-.44, 7.53), (-.40, 7.47)], .013, '#c98d78', 8, 'mitte', heben=.010)   # alte Narbe an der Braue
    f.striche_gesicht().augen().mund(zahn='#f5f0e4')
    f.haar(dict(pony=30, seite=6, hinten=-26, langvorn=.10, lang=.05, farbe='#6f3519', breite=14, wild=.45, dicke=.13, scheitel=0, reihen=4, stirn=38), 6); zopf(f, '#6f3519')
    f.kleid('toigo_wool_pants', [NAVY], lift=.05, falten=.05); hosenband(f); f.kleid('toigo_ankle_boots_male', ['#17161a', '#2c2a30']); jacke(f); f.fertig(AUS + 'jette.glb')

def bademantel(f, farbe, saumf):
    def s(P, C): C = C.copy(); L = armlage(f, P); C[(L > .80)] = hexc(saumf); C[P[:, 1] < f.V[:, 1].min() + 4.2] = hexc(saumf); return C
    n0 = len(f.teile.get('kleidung', [])); mantel(f, farbe, .20, 3.9, .32, saum=s); buendchen(f, f.teile['kleidung'][n0], saumf, bis=.93, breite=.20); y = f.g('Hips')[1] + .75; P = np.vstack([t.V for t in f.teile['kleidung'][-4:]]); V = []; T = []; n = 48   # Guertel
    q = P[(abs(P[:, 1] - y) < .3) & (abs(P[:, 0]) < f.g('LeftArm')[0]*1.05 if f.g('LeftArm')[0] > 0 else (abs(P[:, 1] - y) < .3))]; rx, rz0, rz1 = abs(q[:, 0]).max() + .05, q[:, 2].min() - .05, q[:, 2].max() + .05
    for i in range(n):
        a = 2*np.pi*i/n; x, z = np.sin(a)*rx, (rz1 if np.cos(a) > 0 else -rz0)*np.cos(a)
        for dy, k in ((-.17, .985), (-.10, 1.02), (.10, 1.02), (.17, .985)): V.append((x*k, y + dy, z*k))
    for i in range(n):
        for j in range(3): a, b = i*4 + j, ((i+1) % n)*4 + j; T += [(a, b, a+1), (a+1, b, b+1)]
    W = np.tile(f.nur('Hips')*.6 + f.nur('Spine')*.4, (len(V), 1)); f.dazu('guertel', Teil(np.array(V), T, hexc(saumf), W, kante=1.))
    for x, r in ((.10, 8), (.26, -10)): V2, T2, C2 = quader(.17, .95, .05, p=(x, y - .50, rz1 + .05), farbe=saumf, rot=rotz(r)); f.dazu('guertel', Teil(np.array(V2), T2, C2, np.tile(f.nur('Hips'), (len(V2), 1)), kante=1.))

def revers(f, farbe, paspel):
    c = f.g('Neck').copy(); w = f.nur('Spine2')
    for sg in (1, -1):
        nU, nV = 22, 7; P = []; C = []
        for i in range(nU):
            u = i/(nU-1); a = np.radians(180 - u*158)*sg; b = .34 + .46*u**1.4
            for j in range(nV): v = j/(nV-1); r = .74 + b*v; y = .46 - .28*u + .13*np.sin(v*np.pi) - .34*v**1.2 - (.12*u)*v; P.append(c + np.array([np.sin(a)*r*1.14, y, np.cos(a)*r*1.06 + .26*u])); C.append(hexc(paspel) if v > .88 else hexc(farbe))
        T = []
        for i in range(nU-1):
            for j in range(nV-1): q = i*nV + j; T += [(q, q+nV, q+1), (q+1, q+nV, q+nV+1)]
        if sg < 0: T = [t[::-1] for t in T]
        f.dazu('kleidung', Teil(np.array(P), T, np.array(C), np.tile(w, (len(P), 1)), kante=1.))

def marten():
    f = Figur(dict(id='si.marten', name='Marten', kopf=1.0, makro=dict(gender=1, age=.60, muscle=.55, weight=.52, height=.60)))
    haut_leben(f, 21, '#b8705a', '#b08a74'); rng = np.random.default_rng(3); bart = []
    V = base()[0]; C = f.hautfarbe; g = np.exp(-((np.abs(V[:, 0])/.72)**4 + ((V[:, 1] - 6.42)/.36)**4))*(V[:, 2] > -.2)*(1 - np.exp(-((V[:, 0]/.34)**4 + ((V[:, 1] - 6.61)/.11)**4)))*.42; C[:] = C*(1 - g[:, None]) + hexc('#6d5a50')*g[:, None]   # Bartschatten
    f.striche_gesicht().augen().mund(zahn='#ece2cb'); f.haar(dict(pony=24, seite=-4, hinten=-34, farbe='#3a2c24', breite=13, wild=1.5, dicke=.17, reihen=4, stirn=42, scheitel=-18), 13)
    f.kleid('toigo_wool_pants', ['#6c7686'], mu={0: ['streifen', '#97a2b2', 2.2]}); f.kleid('toigo_flats', ['#5c4636']); bademantel(f, '#5d2430', '#8c4a4e'); revers(f, '#6a2b37', '#a4686a'); f.fertig(AUS + 'marten.glb')

def n1():
    f = Figur(dict(id='si.n1', name='N1', kopf=1.0, makro=dict(gender=0, age=.72, muscle=.4, weight=.72, height=.40))); f.striche_gesicht().augen().mund()
    f.haar(dict(pony=20, seite=-22, hinten=-30, farbe='#9a8d80', breite=15, wild=1.3, dicke=.22, reihen=4, stirn=38), 3); f.kleid('toigo_flats', ['#a3667a']); f.kleid('toigo_fisherman_sweater', ['#6f86a8'], lift=.10); rock(f, 2.0, .5, '#6f86a8', falten=1); f.fertig(AUS + 'n1.glb')
def n2():
    f = Figur(dict(id='si.n2', name='N2', kopf=1.0, makro=dict(gender=1, age=.93, muscle=.35, weight=.42, height=.50))); f.striche_gesicht().augen().mund(zahn='#d8cba6'); halbglatze(f, '#cfcac0')
    mu = {0: ['streifen', '#5f7f78', 1.6]}; f.kleid('toigo_wool_pants', ['#c4cec6'], mu=mu).kleid('toigo_fisherman_sweater', ['#c4cec6'], lift=.08, mu=mu); f.kleid('toigo_flats', ['#4a3a32']); f.fertig(AUS + 'n2.glb')
def n3():
    f = Figur(dict(id='si.n3', name='N3', kopf=1.0, makro=dict(gender=1, age=.52, muscle=.65, weight=.6, height=.62))); f.striche_gesicht().augen().mund()
    f.haar(dict(pony=30, seite=6, hinten=-24, farbe='#15100f', breite=12, wild=.3, dicke=.10, reihen=3, stirn=44), 5); f.kleid('toigo_wool_pants', ['#4a4e57'], lift=.04); f.kleid('elvs_crude_t-shirt_male', ['#b4873c']); f.kleid('shoes03', ['#d8d4cc', '#2c2c30']); f.fertig(AUS + 'n3.glb')
KO['si.wanderer'] = K_(dict(kopf=[('breit', .35), ('birne', .35)], kiefer=[('breit', .4), ('doppel', .25)], augen=[('schlupf', .3), ('saecke', .8)], nase=[('knolle', .5), ('gross', .3)], mund=[('breit', .2)], ohr=('gross', .4), wange=[('pausbacken', .3)], koerper=['fass']),
    dict(form='gerade', brauen=.055, braue='#8d867c', lidform='haengend', nase='knolle', falten=3, stirn=3, ringe=2, ecken=0, kinn=0), dict(haut='#cf9a7c', lippe='#a0655a', wange='#cc6f5b', ringstark=.45, ring='#7a4d56'), augen=dict(rp=.13, ri=.40, iris='#5d7f94', weiss='#ede2d6'))
def wanderer():
    # Der Vermisste, 61: grauer Bart, Strickmuetze, Wanderjacke, Rucksackgurte. Nur fuer das Foto auf dem Zettel
    f = Figur(dict(id='si.wanderer', name='Wanderer', kopf=1.0, makro=dict(gender=1, age=.80, muscle=.5, weight=.62, height=.55))); haut_leben(f, 51, '#b9604c', '#b58a72')
    rng = np.random.default_rng(4)   # dichter, breiter Vollbart: Backen, Kinn, Schnurrbart, Mund frei
    for i in range(2300):
        x = rng.uniform(-.80, .80); y = rng.uniform(5.98, 6.98); ax = abs(x)
        if ax < .27 and 6.46 < y < 6.66 or ax < .30 and y > 6.80 or ax >= .30 and y > 6.50 + (ax - .30)*.95 or y < 6.0 + ax*.30 or ax > .60: continue
        g_ = i < 800
        if g_ and ax > .44: continue
        f.st.strich([(x, y), (x*1.015, y - .055), (x*1.04, y - .115)], .075 if g_ else .026, ['#5d5851', '#6a645c'][i % 2] if g_ else ['#6f6961', '#857f76', '#9a948b', '#aaa49b'][i % 4], 5, 'mitte' if g_ else 'ende', heben=.02 if g_ else .05)
    f.striche_gesicht().augen().mund(zahn='#e6dabc'); f.haar(dict(pony=40, seite=-10, hinten=-30, farbe='#8f8a83', breite=13, wild=.8, dicke=.06, reihen=3, stirn=44), 9)
    f.kleid('toigo_wool_pants', ['#4b463c'], lift=.04); f.kleid('toigo_ankle_boots_male', ['#4a3425', '#2c2a30']); h, o = f.g('Hips')[1], f.g('Neck')[1]; ab, ma = aermel(f, .26)
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', ab=.55) & (V[:, 1] > h - .62) & ma(V), ab, '#7a3b22', falten=.06, glatt=5, saum=lambda P, C: np.where((P[:, 1] > o - 1.55)[:, None], hexc('#3b4a3c'), C)); t = f.teile['kleidung'][-1]; f.huelle(lambda V: region(f, 'Neck', 'Spine2', 'Shoulder', ab=.35) & (V[:, 1] > o - .75) & (V[:, 1] < o + .42), .05, '#25282c', glatt=2); buendchen(f, t, '#2c382e'); kragenring(f, '#3b4a3c', h=.52, auf=22, r0=.70, r1=.90)
    for sg in (1, -1):   # Rucksackgurte
        ys = np.linspace(o - .10, h + 1.0, 18); V = []; T = []; W = []; C = []
        for y in ys:
            for x in (sg*.86 - .13, sg*.86 + .13): q = t.V[(abs(t.V[:, 0] - x) < .22) & (abs(t.V[:, 1] - y) < .22) & (t.V[:, 2] > 0)]; V.append((x, y, (q[:, 2].max() if len(q) else (V[-2][2] if len(V) > 1 else .8)) + .05)); C.append(hexc('#23262b')); u = np.clip((y - h)/2.2, 0, 1); W.append(f.nur('Hips')*(1-u) + f.nur('Spine2')*u)
        for i in range(17): a = 2*i; T += [(a, a+1, a+2), (a+1, a+3, a+2)]
        f.dazu('gurt', Teil(np.array(V), T, np.array(C), np.array(W), kante=1.))
    hut(f, [(1.12, -.12), (1.17, .02), (1.17, .20), (1.10, .25), (1.09, .48), (.98, .74), (.66, .95), (0, 1.03)], ['#3f5a63', '#3f5a63', '#2c434b'], e=24, neig=-5); f.fertig(AUS + 'wanderer.glb')
if __name__ == '__main__':
    for n in sys.argv[1:] or ['jette', 'marten', 'n1', 'n2', 'n3']: globals()[n]()
