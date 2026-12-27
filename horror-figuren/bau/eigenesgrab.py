"""Figuren fuer "Du wachst auf deiner eigenen Beerdigung auf": du, mutter, bruder, nichte, pfarrer, sechs Gaeste (g1-g6), vier Traeger (t1-t4), blaeser, vater.
Aufruf: MH_DATA=<ordner> python3 bau/eigenesgrab.py [figur ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
import monster as MO
from alle import kragenring, brille, mantel, kapuze, schnauzer, halbglatze, vollbart, bart, region
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/eigenesgrab-'); K_ = koepfe.k; PI = np.pi
def kopf_(n, *a, **w): koepfe.KOEPFE['eigenesgrab.' + n] = K_(*a, **w)

# ------------------------------------------------------------------ Koepfe
kopf_('du', dict(kopf=[('schmal', .75), ('oval', .5)], kiefer=[('spitz', .35), ('grube', .22)], augen=[('mandel', .7), ('mittel', .5)], nase=[('schmal', .5), ('gerade', .35)], mund=('voll', .45), ohr='klein', wange=[('hoch', .6)], koerper='schmal'),
    dict(jung=1, lidform='mandel', form='normal', brauen=.032, braue='#8f4a28', nase='nur_loch', wimpern=3, ecken=0, kinn='grube'), dict(haut='#d9bbaa', lippe='#b98086', wange='#e0b3a4', ringstark=.10), augen=dict(rp=.14, ri=.43, iris='#5f8a6c', weiss='#f3efe8'))
kopf_('mutter', dict(kopf=[('rund', .9), ('breit', .3)], kiefer=[('weich', .6), ('doppel', .35)], augen=[('mittel', .9), ('haengend', .45)], nase=[('stups', .35), ('knolle', .25)], mund=[('hoch', .5), ('voll', .25)], ohr=('rund', .4), wange=('pausbacken', .8), koerper='birne'),
    dict(form='bogen', brauen=.034, braue='#8d8a8c', lidform='haengend', nase='knolle', falten=1, stirn=1, ecken='hoch', kinn=0, wimpern=2), dict(haut='#e8bfa6', lippe='#b4565e', wange='#de8f80', ringstark=.08), augen=dict(rp=.15, ri=.42, iris='#6f93b4', weiss='#f3eee6'))
kopf_('bruder', dict(kopf=[('breit', .8), ('eckig', .4)], kiefer=[('kantig', .7), ('breit', .5)], augen=[('klein', .3), ('tief', .5)], nase=[('breit', .5), ('lang', .25)], mund=('breit', .4), ohr=('kurz', .4), stirn=('wulst', .5), koerper=['v', 'stiernacken']),
    dict(form='angst', brauen=.095, braue='#4a2413', lidform='zart', nase='breit', ringe=3, ecken=0, kinn=0), dict(haut='#d9a98c', lippe='#a8615a', ringstark=.95, ring='#8a3f4c'), augen=dict(rp=.13, ri=.41, iris='#4f7a5e', weiss='#edc9bd', adern=True))
kopf_('nichte', dict(kopf=('rund', .8), kiefer=[('kurz', .5), ('weich', .4)], augen=[('gross', .8), ('weit', .25)], nase=('stups', .6), mund=('normal', 1), ohr=('abstehend', .35), wange=('pausbacken', .7)),
    dict(jung=1, lidform='rund', form='kurz', brauen=.040, braue='#5a3a20', nase='punkte', wimpern=2, ecken='hoch', kinn=0, unter=0), dict(haut='#f0c9ae', lippe='#cd6f70', wange='#ec9684'), augen=dict(rp=.16, ri=.46, iris='#6a4a24'))
kopf_('pfarrer', dict(kopf=['hager', ('lang', .9)], kiefer=[('lang', .6), ('spitz', .4)], augen=[('klein', .4), ('schlupf', .4)], nase=[('lang', .7), ('spitz', .4)], mund=['duenn', ('runter', .4)], ohr=[('gross', .7), ('lang', .5)], wange=('hohl', 1.), koerper=['schmal', 'schwanenhals']),
    dict(form='hoch', brauen=.035, braue='#c9c4bc', lidform='schlupf', nase='gerade', falten=3, stirn=3, ecken='runter', hohl=1, kinn=0), dict(haut='#d8b7a2', lippe='#96605a', ringstark=.15), augen=dict(rp=.12, ri=.36, iris='#6b7480'))
G = dict(
 g1=(dict(kopf='birne', kiefer='doppel', augen=['saecke', ('schlupf', .6)], nase=('gross', .8), mund='runter', ohr='lang', wange='haengend', koerper='bauch'), dict(form='tief', brauen=.10, braue='#a49d94', lidform='schlupf', nase='knolle', falten=2, stirn=2, ecken='runter'), dict(haut='#cf9c80'), dict(iris='#54616a'), dict(gender=1, age=.80, muscle=.4, weight=.78, height=.5)),
 g2=(dict(kopf='lang', kiefer='spitz', augen=('mandel', .8), nase='haken', mund='klein', ohr='anliegend', wange=('hoch', .9), koerper='schwanenhals'), dict(form='spitz', brauen=.035, braue='#2a2024', lidform='mandel', nase='haken', wimpern=3, ecken='runter', kinn=0), dict(haut='#e2bfa8', lippe='#7d3642'), dict(iris='#3f5a48'), dict(gender=0, age=.58, muscle=.35, weight=.2, height=.56)),
 g3=(dict(kopf=('dreieck', .8), kiefer='fliehend', augen=['gross', ('weit', .5)], nase=('knolle', .6), mund=('breit', .5), ohr='abstehend', koerper='schmal'), dict(jung=1, form='angst', brauen=.05, braue='#c08a4a', nase='punkte', ecken=0, kinn=0), dict(haut='#edc3a8'), dict(iris='#5f8ca8'), dict(gender=1, age=.42, muscle=.35, weight=.3, height=.60)),
 g4=(dict(kopf='flach', kiefer='kurz', augen=['haengend', 'winzig'], nase=('winzig', .6), mund=('herz', .6), ohr='gross', wange=('pausbacken', .8), koerper=['birne', 'kurzhals']), dict(form='duenn', brauen=.02, braue='#d8d2ca', lidform='haengend', nase='punkte', falten=3, stirn=3, ecken='runter'), dict(haut='#e6c0ae', wange='#d98a80'), dict(iris='#8496a4'), dict(gender=0, age=.94, muscle=.3, weight=.62, height=.22)),
 g5=(dict(kopf='eckig', kiefer='vor', augen=[('klein', .5), 'eng'], nase='schief', mund=('voll', .4), ohr='kurz', koerper='fass'), dict(form='gerade', brauen=.08, braue='#1d1614', nase='schief', falten=1, ecken=0, kinn=0), dict(haut='#a8745a', lippe='#7c4a42'), dict(iris='#33221a'), dict(gender=1, age=.6, muscle=.7, weight=.66, height=.62)),
 g6=(dict(kopf='raute', kiefer=('weich', .5), augen=('gross', .7), nase=('breit', .5), mund=('voll', .8), ohr='rund', wange='hoch', koerper='schmal'), dict(jung=1, form='bogen', brauen=.05, braue='#120d0c', lidform='rund', nase='breit', wimpern=4, ecken=0, kinn=0), dict(haut='#7e4f38', lippe='#6e2f36'), dict(iris='#2c1a12'), dict(gender=0, age=.45, muscle=.4, weight=.42, height=.6)),
 t1=(dict(kopf='breit', kiefer='breit', augen='tief', nase='breit', mund='duenn', ohr='abstehend', koerper='stiernacken'), dict(form='tief', brauen=.07, braue='#6a5a4a', nase='breit', falten=1, ecken=0), dict(haut='#c98f74'), dict(iris='#4a5a62'), dict(gender=1, age=.62, muscle=.75, weight=.6, height=.6)),
 t2=(dict(kopf='schmal', kiefer='lang', augen='schmal', nase='lang', mund='breit', ohr='lang', koerper='langbeinig'), dict(form='gerade', brauen=.05, braue='#1a1412', nase='gerade', hohl=1, ecken=0), dict(haut='#d9ab8e'), dict(iris='#3a2a1c'), dict(gender=1, age=.55, muscle=.5, weight=.3, height=.54)),
 t3=(dict(kopf='rund', kiefer='doppel', augen=('klein', .8), nase='knolle', mund='klein', ohr='rund', wange='pausbacken', koerper=['bauch', 'kurzhals']), dict(form='kurz', brauen=.06, braue='#8a4a22', nase='knolle', ecken=0, kinn='doppel'), dict(haut='#e4a88c', wange='#d6705c'), dict(iris='#5a7a4a'), dict(gender=1, age=.57, muscle=.5, weight=.9, height=.45)),
 t4=(dict(kopf='eierkopf', kiefer='spitz', augen='epikanthus', nase=('flach', .6), mund=('voll', .3), ohr='klein', koerper='v'), dict(jung=1, form='gerade', brauen=.05, braue='#14121a', lidform='mandel', nase='punkte', ecken=0), dict(haut='#dcb08a'), dict(iris='#20140e'), dict(gender=1, age=.48, muscle=.6, weight=.42, height=.56)),
 blaeser=(dict(kopf=('rund', .6), kiefer='breit', augen=['vorstehend'], nase=('stups', .8), mund=('voll', .6), ohr='gross', wange=('pausbacken', 1.3), koerper=['fass', 'bauch']), dict(form='hoch', brauen=.06, braue='#b9b2a8', nase='knolle', stirn=2, falten=1, ecken=0), dict(haut='#dba080', wange='#cf5f4e'), dict(iris='#5b7f98'), dict(gender=1, age=.72, muscle=.5, weight=.8, height=.52)))
for n, (g, s, c, a, m) in G.items(): kopf_(n, g, s, c, augen=dict(rp=.13, ri=.40, **a))
kopf_('vater', dict(kopf=['hager', ('lang', .8)], kiefer=[('lang', .12), ('grube', .15), ('spitz', .35)], augen=[('tief', 1.5), ('gross', .5)], nase=[('schmal', .7), ('haken', .4)], mund=['duenn', ('breit', .7)], ohr=('gross', .4), wange=('hohl', 1.7), stirn=('schlaefen', 1.2), koerper=['schmal', 'rundruecken']),
    dict(form='gerade', brauen=.05, braue='#5a5348', lidform='schlupf', nase='gerade', falten=2, stirn=4, ringe=3, hohl=1.6, ecken='runter', kinn=0), dict(haut='#8d8676', lippe='#5d5145', ringstark=1.4, ring='#1c1a18', mund='#0c0907', nagel='#4a4030', nagelrand='#2a241a'), augen=dict(rp=.07, ri=.40, iris='#b6ffc4', weiss='#93c49a', rand='#22402c'))

# ------------------------------------------------------------------ Helfer
def kugel(p, r, farbe, nu=10, nv=7):
    V = [np.array(p) + r*np.array([np.cos(v)*np.cos(a), np.sin(v), np.cos(v)*np.sin(a)]) for v in np.linspace(-PI/2, PI/2, nv + 1) for a in np.arange(nu)*2*PI/nu]; T = []
    for j in range(nv):
        for i in range(nu): a, c, d, f = j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+i, (j+1)*nu+(i+1) % nu; T += [(a, d, c), (c, d, f)]
    return np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def hose(f, farbe='#1b1d24', schuh='shoes03', sf='#121014'):
    f.kleid('toigo_wool_pants', [farbe]).kleid(schuh, [sf]); hy = f.g('Hips')[1]
    for t in f.teile['kleidung']: m = t.V[:, 1] > hy - 1.5; t.V[m] = t.V[m]*[.90, 1, .84]
def platte(f, Q, farbe, name, kn='Spine2', kante=.6):
    """Flaches Stoffstueck (konvexes Vieleck), Vorderseite nach vorn."""
    V = np.array(Q, float); n = len(V); T = np.array([(0, i, i + 1) for i in range(1, n - 1)]); g = np.cross(V[1] - V[0], V[2] - V[0]); T = T[:, ::-1] if g[2] < 0 else T; f.an(kn, (V, T, np.tile(hexc(farbe), (n, 1))), name=name, kante=kante)
def krawatte(f, hemd='#d9d9da', kr='#121118', name='hemd'):
    """Weisses Hemd unter dem Mantel, Kragenspitzen und Krawatte."""
    n = f.g('Neck'); f.huelle(lambda V: region(f, 'Neck', 'Spine2', 'Shoulder', ab=.5) & (abs(V[:, 0]) < 1.35) & (V[:, 1] > n[1] - 1.2) & (V[:, 1] < n[1] + .22*f.kopf), .10, hemd, glatt=2, weg=False)
    P = np.vstack([t.V for t in f.teile['kleidung']]); zz = lambda y: (lambda q: q[:, 2].max() if len(q) else n[2] + .8)(P[(abs(P[:, 0]) < .22) & (abs(P[:, 1] - y) < .16)]); a, b, c = n[1] + .02, n[1] - .5, n[1] - 1.05; za, zb, zc = zz(a) + .04, zz(b) + .06, zz(c) + .06
    platte(f, [(-.11, a, za + .03), (.11, a, za + .03), (.07, a - .18, max(za, zb) + .03), (-.07, a - .18, max(za, zb) + .03)], kr, 'schlips'); platte(f, [(-.07, a - .18, max(za, zb) + .02), (.07, a - .18, max(za, zb) + .02), (.13, c, zc), (0, c - .12, zc), (-.13, c, zc)], kr, 'schlips')
def schnurr(f, farbe):
    c = hexc(farbe); fa = ['#%02x%02x%02x' % tuple(int(255*min(1, max(0, q*k))) for q in [int(farbe[i:i+2], 16)/255 for i in (1, 3, 5)]) for k in (1., 1.35, .7)]
    for sx in (1, -1):
        for k in range(26): x = .012 + .30*k/25; y = 6.80 - .05*(k/25)**2; f.st.strich([(sx*x, y + .035), (sx*(x + .02), y - .03), (sx*(x + .045), y - .115 - .03*(k/25))], .040, fa[k % 3], 7, 'ende', heben=.030 + .010*(k % 3))
def kopftuch(f, farbe):
    kapuze(f, farbe, farbe)
def runder_hut(f, farbe, band, breit=1.45, hoch=.75):
    hut(f, [(breit, .0), (breit*.98, .06), (1.05, .08), (1.06, .22), (1.03, .30), (.92, hoch), (0, hoch - .02)], [farbe, farbe, band, band, farbe, farbe], e=32, neig=-5)
def tinte(f, seite='Right'):
    """Blauer Tintenfleck am Zeigefinger: Fingerkuppe und ein Klecks am mittleren Glied."""
    i = [f.names.index(f'mixamorig:{seite}HandIndex{k}') for k in (2, 3)]; b = hexc('#1f3fc4'); w3 = f.W0[:, i[1]]; w2 = f.W0[:, i[0]]
    f.hautfarbe[w3 > .30] = b; q = (w2 > .55); y = f.V[:, 2]*7 + f.V[:, 1]*9; f.hautfarbe[q & (np.sin(y*3) > .1)] = b*.85 + .15*f.hautfarbe[q & (np.sin(y*3) > .1)]
def schwarz(f, farbe, bis=3.4, weite=.12): mantel(f, farbe, .20, bis, weite)

# ------------------------------------------------------------------ Hauptfiguren
def feinhaar(f, o, seed, n=300, breite=2.6, hell=(.70, 1.28), wirbel=.9, auf=1.5, wild=1.):
    """Einzelne duenne Straehnen ueber der Grundfrisur: sie laufen ueber den Scheitelpunkt (kein Loch), unterschiedlich dunkel, enden unregelmaessig."""
    K = f.kf; rng = np.random.default_rng(seed); g = dict(pony=14, seite=-8, hinten=-42, lang=0, langvorn=0, dicke=.12, farbe='#16131a'); g.update(o); S = K.skal; col = hexc(g['farbe']); D = np.radians; V = []; T = []; C = []; n0 = 0
    for i in range(n):
        a = 2*np.pi*(i*.61803398875 % 1); ad = abs((np.degrees(a) + 180) % 360 - 180)
        e1 = np.interp(ad, [0, 38, 62, 88, 112, 140, 180], [g['pony'], g['pony']-1, g['pony']*.35+g['seite']*.65, g['seite'], g['seite']*.6+g['hinten']*.4, g['hinten'], g['hinten']]) + rng.uniform(-3, 9)*wild
        fall = np.interp(ad, [0, 50, 75, 100, 180], [0, 0, g['langvorn'], g['lang'], g['lang']])*rng.uniform(.75, 1.0); e0 = rng.uniform(58, 104) if i % 3 else rng.uniform(88, 106); dr = rng.uniform(-.10, .10)*wild; P = []; N = []
        for u in np.linspace(0, 1, 18):
            e = e0 + (e1 - e0)*u; x = np.clip((82 - e)/max(82 - e1, 1), 0, 1); az = a + dr*u + wirbel*np.clip((e - 40)/50, 0, 1.2)**2; q = g['dicke']*auf*np.sin(np.pi*min(1, x*.55 + .3))**.7*(1 - .35*x**6) + .02
            P.append(K.p(az, D(e), q)); N.append(K.richt(az, D(e)))
        if fall > .05:
            b = P[-1].copy(); r = np.array([b[0] - K.c[0], 0, b[2] - K.c[2]]); r /= max(np.linalg.norm(r), 1e-6); k = int(5 + fall*4); w0 = rng.uniform(0, 6)
            for j in range(1, k + 1):
                u = j/k; q = b + np.array([0, -fall*S*u, 0]) + r*S*(g.get('bausch', .4)*np.sin(u*np.pi*.9)*.25 + .05 + .035*np.sin(u*6 + w0)); q[2] = min(q[2], K.c[2] + r[2]*1.05*S - .10*u*S) if r[2] < .3 else q[2]; P.append(q); N.append(r)
        P = np.array(P); N = np.array(N); L = len(P); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); qv = np.cross(tg, N); qv /= np.maximum(np.linalg.norm(qv, axis=1, keepdims=True), 1e-9); u = np.linspace(0, 1, L)
        w = breite/57.3*S*1.25*rng.uniform(.6, 1.3)*np.minimum(1, .15 + u*5)*np.sqrt(np.clip((1 - u)/.35, 0, 1)); h = g['dicke']*.30*S*np.minimum(1, u*5 + .1)*np.clip((1 - u)*3, 0, 1); c = np.clip(col*rng.uniform(*hell), 0, 1)
        for s_, hh in ((-1, -.5), (0, 1.), (1, -.5)): V.append(P + qv*(w*s_*.5)[:, None] + N*(h*hh)[:, None]); C.append(np.tile(c*(1 if s_ == 0 else .82), (L, 1)))
        for k in range(2):
            for j in range(L - 1): A, B = n0 + k*L + j, n0 + (k + 1)*L + j; T += [(A, B, A + 1), (A + 1, B, B + 1)]
        n0 += 3*L
    V = np.vstack(V); f.dazu('straehnen', Teil(V, T, np.vstack(C), np.tile(f.nur('Head'), (len(V), 1)), art='stoff', kante=.22))

def nasse_wangen(f):
    """Traenen als duenne nasse Spur auf der Haut statt weisser Streifen (waechst mit dem Muskel traene)."""
    for i, (o, I, B, w) in enumerate(f.st.G):
        if 'traene' in w: f.st.G[i] = (o, I, B, {})
    H = f.hautfarbe[f.W0[:, f.names.index('mixamorig:Head')] > .9].mean(0); hx = lambda k, h=0: '#%02x%02x%02x' % tuple(int(255*x) for x in np.clip(H*k + h, 0, 1)); w = {'traene': 1}
    for sg in (1, -1):
        for x0, l, z in ((.285, .56, 1.7), (.425, .33, 2.6)):
            q = [(sg*(x0 + .030*np.sin(u*z*2 + sg) + .012*np.sin(u*9)), 7.195 - l*u) for u in (0, .2, .42, .64, .82, 1.)]
            f.st.strich(q, .030, hx(.86), 22, 'mitte', False, .016, w); f.st.strich([(x + .004, y) for x, y in q[1:]], .0075, hx(1.02, .16), 20, 'mitte', False, .022, w)
        f.st.strich([(sg*.21, 7.208), (sg*.31, 7.190), (sg*.44, 7.220)], .012, hx(1.0, .20), 16, 'mitte', False, .022, w)

def du():
    f = Figur(dict(id='eigenesgrab.du', name='Du', kopf=1.08, makro=dict(gender=0, age=.46, muscle=.38, weight=.30, height=.56)))
    f.striche_gesicht(); f.st.strich([(.045, 6.888), (.062, 6.894), (.078, 6.889)], .011, '#7a4a42', 8, 'mitte', True); f.augen().mund(zahn='#f4efe4'); FR = dict(pony=34, seite=-14, hinten=-44, langvorn=2.1, lang=2.3, farbe='#b4532a', wild=.55, dicke=.13, breite=13, scheitel=18, reihen=3, stirn=42, bausch=.35); f.haar(FR, 21); feinhaar(f, FR, 121, n=340, wild=.9)
    g = '#1f5a40'; f.kleid('toigo_ballet_flats', ['#171a1a']); strumpf(f, '#3b3a40', 'UpLeg')
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.6), .13, g, falten=.03, glatt=5); rock(f, 2.3, .10, g, falten=.35); f.teile['kleidung'][-1].V += (f.teile['kleidung'][-1].N*[1, 0, 1])*.06; kragenring(f, '#174632', .14, .04, .58, .66)
    P = f.teile['kleidung'][-2].V; hy = f.g('Spine')[1]; P = P[abs(P[:, 0]) < 1.25]; ys = [np.array([np.sin(a)*1.0, 0, np.cos(a)]) for a in np.linspace(0, 2*PI, 40)]; c = np.array([0, hy, P[abs(P[:, 1] - hy) < .4][:, 2].mean()]); V = []; T = []   # Guertel
    for d in ys:
        q = P[abs(P[:, 1] - hy) < .25] - c; r = np.max(q @ d) + .03; V += [c + d*r + [0, -.12, 0], c + d*r + [0, .12, 0]]
    for i in range(39): a = 2*i; T += [(a, a+2, a+1), (a+1, a+2, a+3)]
    f.an('Spine', (np.array(V), np.array(T), np.tile(hexc('#123526'), (len(V), 1))), name='guertel', kante=.6); f.fertig(AUS + 'du.glb')
def mutter():
    f = Figur(dict(id='eigenesgrab.mutter', name='Mutter', kopf=1.09, makro=dict(gender=0, age=.74, muscle=.38, weight=.86, height=.36)))
    f.striche_gesicht().augen().mund(zahn='#f0ead8'); FR = dict(pony=22, seite=-42, hinten=-46, langvorn=.55, lang=.25, farbe='#c9ccd2', wild=.28, dicke=.17, breite=15, scheitel=26, reihen=4, stirn=40, bausch=.9); f.haar(FR, 31); feinhaar(f, FR, 131, n=300, hell=(.74, 1.12))
    tinte(f); strumpf(f, '#4a4148', 'UpLeg'); f.kleid('toigo_flats', ['#15131a']); schwarz(f, '#25242e', 3.2, .20); kragenring(f, '#3a3846', .34, .10, .70, .92)
    n = f.g('Neck'); P = np.vstack([t.V for t in f.teile['kleidung'] + f.teile['kragen']]); m = 23
    for i in range(m):   # Perlenkette liegt auf dem Mantel
        a = np.radians(-78 + 156*i/(m - 1)); x = np.sin(a)*.86; y = n[1] + .05 - .62*np.cos(a)**1.5; q = P[(abs(P[:, 0] - x) < .16) & (abs(P[:, 1] - y) < .16)]; z = q[:, 2].max() if len(q) else n[2] + .9*np.cos(a); f.an('Spine2', kugel((x, y, z + .05), .085, '#f3ede2'), name='perlen', kante=.5)
    f.fertig(AUS + 'mutter.glb')
def bruder():
    f = Figur(dict(id='eigenesgrab.bruder', name='Bruder', kopf=1.05, makro=dict(gender=1, age=.52, muscle=.80, weight=.62, height=.60)))
    f.striche_gesicht(); nasse_wangen(f); f.augen().mund(zahn='#efe6d2'); rng = np.random.default_rng(11); V0 = base()[0]; X, Y, Z = V0.T; ax = np.abs(X)
    oben = np.interp(ax, [0, .30, .40, .50, .62, .75], [6.84, 6.84, 6.80, 6.92, 7.12, 7.20]); mu = (X/.31)**2 + ((Y - 6.60)/np.where(Y > 6.6, .125, .115))**2; m = np.clip((oben - Y)/.05, 0, 1)*np.clip((mu - 1)/.25, 0, 1)*np.clip((Y - 5.95)/.12, 0, 1)*(Z > .10)*(f.W0[:, f.names.index('mixamorig:Head')] > .4)
    f.hautfarbe[:] = f.hautfarbe*(1 - m[:, None]) + hexc('#5a2c17')*m[:, None]; f.V[:] = f.V + f.Nk*(m*.055)[:, None]   # Vollbart: gefaerbt und leicht erhaben, darueber Straehnen
    for i in range(520):
        x = rng.uniform(-.56, .56); y = rng.uniform(6.10, 6.95); o = np.interp(abs(x), [0, .30, .40, .50, .62], [6.84, 6.84, 6.80, 6.92, 7.12])
        if y > o or (x/.33)**2 + ((y - 6.60)/.17)**2 < 1 or y < 6.12 + max(0, abs(x) - .30)*1.3: continue
        f.st.strich([(x, y), (x*1.01, y - .05), (x*1.04, y - .11)], .016, ['#7a4224', '#3e1d0f', '#6b371d'][i % 3], 4, 'ende')
    FR = dict(pony=26, seite=0, hinten=-30, farbe='#5a2c17', wild=1.3, dicke=.15, breite=13, scheitel=-20, reihen=3, stirn=40); f.haar(FR, 41); feinhaar(f, FR, 141, n=300, wild=1.3); hose(f); schwarz(f, '#2d333d', 5.0, .06); krawatte(f); f.fertig(AUS + 'bruder.glb')
def regenmantel(f, farbe, bis, form=None, mb=(.20, .24)):
    """Gerader Kinder-Regenmantel aus einem Stueck: faellt weit von den Schultern, keine Taille, vorn glatt."""
    mantel(f, farbe, mb[0], bis, mb[1]); K = f.teile['kleidung']; h, r = K[-2], K[-1]; N = f.names; b = f.V[:, 1].min(); A = f.g('LeftArm'); sx, yo, yu = abs(A[0]), A[1], b + bis; cz = f.g('Spine1')[2] + .18
    ar = np.array([i for i, n in enumerate(N) if any(q in n for q in ('Arm', 'Hand'))]); mass = lambda y: (np.clip((yo - y)/(yo - yu), 0, 1), np.clip((y - yo)/(f.g('Neck')[1] - yo + .05*sx), 0, 1))
    def radius(y):
        k, o = mass(y); w = np.sqrt(np.maximum(1 - (o*.92)**2, .02))
        return form(k, o, sx) if form else (sx*(.99 + .50*k)*w*(1 - .25*o), sx*(.86 + .42*k)*w*(1 - .12*o))
    for t in (h, r):   # die alte Huelle verschwindet innen, nur die Aermel bleiben aussen
        a = t.W[:, ar].sum(1) if t is h else np.zeros(len(t.V)); g = np.clip((.55 - a)/.35, 0, 1); rx, rz = radius(t.V[:, 1]); q = np.hypot(t.V[:, 0]/rx, (t.V[:, 2] - cz)/rz); m = np.where(q > .90, .90/np.maximum(q, 1e-6), 1.); m = 1 + (m - 1)*g; t.V[:, 0] *= m; t.V[:, 2] = cz + (t.V[:, 2] - cz)*m
    na, ny = 72, 40; V = []; W = []; T = []; yk = r.V[:, 1].max(); ys = np.concatenate([np.linspace(yu, yo, 29), np.linspace(yo, f.g('Neck')[1], ny - 28)[1:]]); hoch = [(f.g(n)[1], f.nur(n)) for n in ('Hips', 'Spine', 'Spine1', 'Spine2')]
    for y in ys:
        rx, rz = radius(y); k = mass(y)[0]
        for i in range(na):
            a = 2*np.pi*i/na; w = 1 + .018*k**2*np.sin(9*a + 1.3); p = np.array([np.sin(a)*rx*w, y, cz + np.cos(a)*rz*w]); V.append(p); u = np.clip((y - yk + 1.1)/.9, 0, 1); wo = hoch[0][1]
            for (y0, w0), (y1, w1) in zip(hoch, hoch[1:]):
                if y > y0: q = np.clip((y - y0)/(y1 - y0), 0, 1); wo = w0*(1 - q) + w1*q
            wu = r.W[np.argsort(((r.V - p)**2).sum(1))[:6]].mean(0) if u < 1 else 0; W.append(wo*u + wu*(1 - u))
    for j in range(len(ys) - 1):
        for i in range(na): a, c = j*na + i, j*na + (i + 1) % na; T += [(a, c, a + na), (c, c + na, a + na)]
    f.dazu('kleidung', Teil(np.array(V), T, hexc(farbe), np.array(W), kante=1.)); l = f.teile['leiste'][-1]; rx, rz = radius(l.V[:, 1]); l.V[:, 2] = cz + rz + .06
    M = f.teile['kleidung'][-1]
    def flaeche(x, y, d): rx, rz = radius(np.asarray(y, float)); return cz + rz*np.sqrt(np.clip(1 - (np.asarray(x)/rx)**2, 0, 1)) + d
    return M, flaeche
def auflage(f, M, flaeche, reihen, farbe, d, name, nx=5, kante=.7):
    """Stoffstueck, das dem Mantel folgt: reihen = [(y, x0, x1), ...] von oben nach unten."""
    R = np.array(reihen, float); yy = np.linspace(0, 1, 26); q = np.linspace(0, 1, len(R)); y, a, b = (np.interp(yy, q, R[:, i]) for i in range(3)); V = []; T = []
    for i in range(26):
        for j in range(nx + 1): x = a[i] + (b[i] - a[i])*j/nx; V.append((x, y[i], float(flaeche(x, y[i], d))))
    for i in range(25):
        for j in range(nx): p, r = i*(nx + 1) + j, (i + 1)*(nx + 1) + j; T += [(p, r, p + 1), (p + 1, r, r + 1)]
    V = np.array(V); W = np.array([M.W[np.argmin(((M.V - v)**2).sum(1))] for v in V]); n = np.cross(V[T[0][1]] - V[T[0][0]], V[T[0][2]] - V[T[0][0]]); T = [(p, r, q) for p, q, r in T] if n[2] < 0 else T
    f.dazu(name, Teil(V, T, hexc(farbe), W, kante=kante))
def buendchen(f, farbe, breit=.26, dick=.05):
    """Umgeschlagener Aermelsaum am Handgelenk: eigene Kante, man sieht wo der Aermel aufhoert."""
    P = np.vstack([t.V for t in f.teile['kleidung']])
    for sd in ('Left', 'Right'):
        E, H = f.g(sd + 'ForeArm'), f.g(sd + 'Hand'); l = np.linalg.norm(H - E); d = (H - E)/l; u = (P - E) @ d; r = np.linalg.norm(P - E - u[:, None]*d, axis=1); m = (abs(u - (l - .35)) < .22) & (r < .75); c = (P[m] - E - u[m][:, None]*d).mean(0) if m.sum() > 6 else np.zeros(3); r0 = .86*np.percentile(np.linalg.norm(P[m] - E - u[m][:, None]*d - c, axis=1), 80) if m.sum() > 6 else .36
        a = np.cross(d, [0, 0, 1.]); a /= np.linalg.norm(a); b = np.cross(d, a); V = []; T = []; n = 28; pr = [(l - .06 - breit, r0 + .01), (l - .06 - breit, r0 + dick), (l - .06, r0 + dick + .03), (l - .02, r0 + dick), (l - .06, r0 - .02), (l - .12, .15)]
        for y, q in pr:
            for i in range(n): w = 2*PI*i/n; V.append(E + c + d*y + (a*np.cos(w) + b*np.sin(w))*q)
        for j in range(len(pr) - 1):
            for i in range(n): p, q, o, z = j*n + i, j*n + (i + 1) % n, (j + 1)*n + i, (j + 1)*n + (i + 1) % n; T += [(p, q, o), (q, z, o)]
        V = np.array(V); T = np.array(T); g = np.cross(V[T[60][1]] - V[T[60][0]], V[T[60][2]] - V[T[60][0]]); T = T if g @ (V[T[60][0]] - E - c - d*((V[T[60][0]] - E - c) @ d)) > 0 else T[:, ::-1]; f.an(sd + 'ForeArm', (V, T, np.tile(hexc(farbe), (len(V), 1))), name='buendchen', kante=.8)

def hosenfrei(f, bis):
    """Unter dem Mantel bleibt nichts stehen, was beim Gehen durch den Stoff stossen kann."""
    y = f.V[:, 1].min() + bis + .10
    for t in f.teile['kleidung']:
        T = np.asarray(t.T); w = t.W[:, [i for i, n in enumerate(f.names) if 'Leg' in n]].sum(1); weg = (t.V[T].min(1)[:, 1] > y) & (w[T].min(1) > .3) & (np.ptp(t.V[:, 1]) < 8) if t in f.teile['kleidung'][:1] else np.zeros(len(T), bool)
        if weg.any(): t.T = T[~weg]
    L = f.W0[:, [i for i, n in enumerate(f.names) if 'Leg' in n]].sum(1); f.weg |= set(np.where((L > .3) & (f.V[:, 1] > y))[0].tolist())
def nichte():
    f = Figur(dict(id='eigenesgrab.nichte', name='Nichte', kopf=1.10, makro=dict(gender=.15, age=.165, muscle=.4, weight=.50, height=.44)))
    f.striche_gesicht().augen().mund(zahn='#f8f4ea', gross=.9); FR = dict(pony=12, seite=-46, hinten=-46, langvorn=.10, farbe='#6a4322', wild=.22, dicke=.15, breite=16, scheitel=0, reihen=4, stirn=40, bausch=.7); f.haar(FR, 51); feinhaar(f, FR, 151, n=320)
    t = f.teile['mund'][0]; T = t.T; el = np.arange(len(t.V))   # Zahnluecke: ein oberer Schneidezahn fehlt
    for _ in range(40): m = np.minimum.reduce([el[T[:, 0]], el[T[:, 1]], el[T[:, 2]]]); [np.minimum.at(el, T[:, k], m) for k in range(3)]
    ym = np.median(t.V[:, 1]); best = min((r for r in np.unique(el) if t.V[el == r, 1].mean() > ym), key=lambda r: abs(t.V[el == r, 0].mean() - .05)); T_ = T[el[T[:, 0]] != best]; t.T = T_
    f.kleid('toigo_wool_pants', ['#35507a'], ueber=2.4); regenmantel(f, '#f2bd1b', 3.4); buendchen(f, '#e0a912'); hosenfrei(f, 3.4); kapuze(f, '#f2bd1b', '#c4920f', unten=True)
    for k in range(4): 
        q = f.g('Hips')[1] - .3 + k*.75; P = f.teile['kleidung'][-1].V if k < 1 else np.vstack([x.V for x in f.teile['kleidung']]); m = P[(abs(P[:, 0]) < .3) & (abs(P[:, 1] - q) < .35)]; z = m[:, 2].max() if len(m) else 1.; f.an('Spine1' if k > 1 else 'Hips', dreh([(0, 0), (.10, 0), (.10, .05), (0, .07)], 12, p=(-.14, q, z + .02), farbe='#f7ead0', rot=rotx(90)), name='knopf', kante=.5)
    f.kleid('scailman_semitransparent_water_boots', ['#c8352b'], lift=.10); f.fertig(AUS + 'nichte.glb')
def pfarrer():
    f = Figur(dict(id='eigenesgrab.pfarrer', name='Pfarrer', kopf=1.05, makro=dict(gender=1, age=.88, muscle=.25, weight=.08, height=.58)))
    f.striche_gesicht().augen().mund(zahn='#e0d6b8'); f.haar(dict(stirn=66, pony=62, seite=0, hinten=-32, dicke=.06, farbe='#dedad2', reihen=1, breite=10, luecke=32), 61); halbglatze(f, '#dedad2'); brille(f, '#4a4038')
    E = [f.V[gruppe(g)] for g in ('helper-l-eye', 'helper-r-eye')]; z = max(e[:, 2].max() for e in E) + .19*f.kopf
    for e in E:   # beschlagene Glaeser: milchig, nur am Rand klar
        c = e.mean(0); R = np.ptp(e[:, 0])/2*1.55; sx = np.sign(c[0]); n = 24; V = [(c[0] + sx*.02, c[1] - .02, z)] + [(c[0] + sx*.02 + R*.95*np.cos(a), c[1] - .02 + R*.62*np.sin(a), z - .03) for a in np.arange(n)*2*PI/n]; f.an('Head', (np.array(V), np.array([(0, i + 1, (i + 1) % n + 1) for i in range(n)]), np.tile(hexc('#dfe6ea'), (n + 1, 1))), art='licht', name='beschlag', kante=0)
    hose(f); schwarz(f, '#17171d', 1.2, .22); n = f.g('Neck'); P = np.vstack([t.V for t in f.teile['kleidung']])
    def zz(x, y): q = P[(abs(P[:, 0] - x) < .2) & (abs(P[:, 1] - y) < .2)]; return (q[:, 2].max() if len(q) else n[2] + .8) + .05
    for s in (1, -1): zo = max(zz(.13*s, n[1] - .2), zz(.13*s, n[1] - .5)) + .03; zu = max(zz(.2*s, n[1] - .8), zz(.25*s, n[1] - 1.05)) + .10; platte(f, [(s*.02, n[1] - .05, zo), (s*.24, n[1] - .05, zo), (s*.40, n[1] - 1.05, max(zu, zo)), (s*.06, n[1] - 1.05, max(zu, zo))], '#f2f1ec', 'beffchen', kante=.8)   # Beffchen
    kragenring(f, '#f2f1ec', .20, .05, .56, .66); f.fertig(AUS + 'pfarrer.glb')

# ------------------------------------------------------------------ Gaeste, Traeger, Blaeser
def _g(n): 
    m = G[n][4]; f = Figur(dict(id='eigenesgrab.' + n, name=n, kopf=1.06, makro=m)); f.striche_gesicht().augen().mund(zahn='#ece2cc'); return f
def g1(): f = _g('g1'); f.haar(dict(stirn=64, pony=58, seite=0, hinten=-30, dicke=.06, farbe='#b8b2a8', reihen=1, breite=10), 2); hose(f); schwarz(f, '#33302c', 4.2, .08); krawatte(f); runder_hut(f, '#2a2622', '#15120f', 1.42, .70); f.fertig(AUS + 'g1.glb')
def g2(): f = _g('g2'); f.haar(dict(pony=36, seite=-20, hinten=-30, farbe='#2a2024', wild=.3, dicke=.12, breite=14, scheitel=0, reihen=3, stirn=42), 3); strumpf(f, '#26222a', 'UpLeg'); f.kleid('toigo_ankle_boots_female', ['#141216']); schwarz(f, '#33232f', 2.0, .16); kragenring(f, '#5a2f45', .40, .10, .66, .86); runder_hut(f, '#241a22', '#5a2f45', 1.75, .42); f.fertig(AUS + 'g2.glb')
def g3(): f = _g('g3'); f.haar(dict(pony=16, seite=-12, hinten=-38, farbe='#c08a4a', wild=1.4, dicke=.13, breite=14, scheitel=22, reihen=3), 4); hose(f, '#20242e'); schwarz(f, '#2a3444', 5.4, .05); kragenring(f, '#7c8794', .46, .12, .70, .92); f.fertig(AUS + 'g3.glb')
def g4(): f = _g('g4'); f.haar(dict(pony=32, seite=-10, hinten=-30, farbe='#e4e0da', wild=.9, dicke=.13, breite=12, reihen=3, stirn=42), 5); strumpf(f, '#5a5052', 'UpLeg'); f.kleid('toigo_flats', ['#1a1618']); schwarz(f, '#2b2b2b', 2.6, .18); kopftuch(f, '#3f3a4e'); f.fertig(AUS + 'g4.glb')
def g5(): f = _g('g5'); f.haar(dict(pony=30, seite=4, hinten=-28, farbe='#1d1614', wild=.8, dicke=.09, breite=11, reihen=2, stirn=44), 6); schnurr(f, '#2a201c'); hose(f); schwarz(f, '#24302e', 4.8, .06); krawatte(f, '#c9ced4', '#3a1a20'); f.fertig(AUS + 'g5.glb')
def g6(): f = _g('g6'); f.haar(dict(pony=30, seite=-10, hinten=-30, farbe='#15100f', wild=.6, dicke=.22, breite=12, reihen=3, stirn=42), 7); from alle import dutt; dutt(f, '#15100f'); strumpf(f, '#1c1a20', 'UpLeg'); f.kleid('toigo_ankle_boots_female', ['#141216']); schwarz(f, '#3a2a26', 2.8, .14); kragenring(f, '#8a6a4a', .42, .10, .68, .90); f.fertig(AUS + 'g6.glb')
def _t(n, h, o, seed, bart_=None):
    f = _g(n); f.haar(o, seed); 
    if bart_: (schnurr if bart_[0] == 's' else bart)(f, bart_[1])
    hose(f, '#17181e'); schwarz(f, h, 5.6, .03); krawatte(f, '#dcdcdc', '#101014'); hut(f, [(1.04, -.10), (1.09, .08), (1.12, .30), (1.02, .46), (0, .50)], ['#14151b', '#3a3d48', '#1a1b22', '#1a1b22'], e=30); schirm(f, '#0d0d12', e=26); f.fertig(AUS + n + '.glb')
def t1(): _t('t1', '#22242e', dict(pony=30, seite=0, hinten=-28, farbe='#6a5a4a', dicke=.07, reihen=2, breite=12), 8, ('b', '#5a4c40'))
def t2(): _t('t2', '#262630', dict(pony=30, seite=-14, hinten=-38, farbe='#1a1412', dicke=.09, reihen=2, breite=12), 9)
def t3(): _t('t3', '#20222a', dict(pony=30, seite=0, hinten=-28, farbe='#8a4a22', dicke=.08, reihen=2, breite=12), 10, ('s', '#8a4a22'))
def t4(): _t('t4', '#282a34', dict(pony=26, seite=-4, hinten=-30, farbe='#14121a', dicke=.08, reihen=2, breite=12), 11)
def blaeser():
    f = _g('blaeser'); f.haar(dict(pony=34, seite=0, hinten=-26, farbe='#b9b2a8', dicke=.08, reihen=2, breite=12, stirn=48), 12); hose(f, '#1d2a24'); schwarz(f, '#2c4438', 6.0, .04); krawatte(f, '#dcdcdc', '#6a1f22'); runder_hut(f, '#2c4438', '#8a6a2a', 1.35, .62); f.fertig(AUS + 'blaeser.glb')

def vater():
    f = Figur(dict(id='eigenesgrab.vater', name='Vater', kopf=1.04, makro=dict(gender=1, age=.80, muscle=.32, weight=.04, height=.58), strecken=dict(Hand=1.45, ForeArm=1.12), kopfform=(.94, 1.04, 1.)))
    f.striche_gesicht().augen().mund(zahn='#8f8568', gross=1.1); h = MO.Haft(f); S = f.st; rng = np.random.default_rng(9)
    for i in range(90):   # Holzfasern in der Haut: lange senkrechte Risse
        x = rng.uniform(-.56, .56); y = rng.uniform(6.2, 7.9); l = rng.uniform(.10, .34)
        if .12 < abs(x) < .48 and y > 7.02 and y - l < 7.48: continue
        if abs(x) < .32 and 6.40 < y and y - l < 6.74: continue
        if y - l < 6.38 + max(0, abs(x) - .16)*1.5: continue
        S.strich([(x, y), (x + .015*np.sin(y*9), y - l*.5), (x + .02*np.sin(y*5), y - l)], rng.uniform(.008, .018), ['#5b5346', '#4a4338', '#aba38f'][i % 3], 8, 'mitte')
    for s_ in (1, -1): MO.ader(f, [(.34*s_, 7.72), (.40*s_, 7.92), (.33*s_, 8.05)], rng, .013, '#3c3a2e'); MO.ader(f, [(.40*s_, 7.02), (.37*s_, 6.92), (.38*s_, 6.82)], rng, .012, '#3c3a2e')
    H = f.hautfarbe; n = f.V; a = np.sin(n[:, 0]*23 + np.sin(n[:, 1]*4)*2)*np.sin(n[:, 1]*7 + n[:, 2]*17); H[:] = H*(1 + .13*a[:, None]*(1 - .7*(f.W0[:, f.names.index('mixamorig:Head')] > .5))[:, None])
    k = [i for i, q in enumerate(f.names) if 'Hand' in q and q[-1] in '34']; w = f.W0[:, k].sum(1); H[w > .3] = H[w > .3]*.62
    f.haar(dict(pony=40, seite=2, hinten=-40, farbe='#6f6b60', wild=.3, dicke=.025, breite=11, reihen=1, stirn=52), 71); feinhaar(f, dict(pony=38, seite=-14, hinten=-44, langvorn=.95, lang=1.25, farbe='#8f8a7c', dicke=.045, bausch=.10, stirn=50), 171, n=260, breite=.85, wild=.7, hell=(.55, 1.25))
    f.kleid('toigo_wool_pants', ['#2a2724']).kleid('shoes03', ['#1c1815']); 
    # Beerdigungsanzug: Jacke haengt lose am Koerper, Saum und Aermel sind in Fetzen
    # Gerader Maennerrumpf: breite, gerade Schultern, keine Taille, flache Brust, Jacke mit Revers
    M, fl = regenmantel(f, '#3b3630', 6.6, lambda k, o, sx: (sx*(1.10 - .13*k)*np.sqrt(np.maximum(1 - (o*.90)**5, .02))*(1 - .42*o**2.2), sx*(.60 - .02*k)*np.sqrt(np.maximum(1 - (o*.80)**4, .02))), (.30, .10)); hy = f.g('Hips')[1]
    f.teile['kragen'].pop(); kragenring(f, '#453f37', .26, 26, .58, .61); kragenring(f, '#a59c84', .40, 9, .50, .51); ny = f.g('Neck')[1]; l = f.teile['leiste'][-1]; vt = ny - 2.15; T_ = np.asarray(l.T); l.T = T_[l.V[T_].mean(1)[:, 1] < vt + .05]
    auflage(f, M, fl, [(ny - .05, -.40, .40), (ny - .9, -.27, .27), (vt, -.01, .01)], '#8f876f', .035, 'hemd'); krawatte(f, '#a59c84', '#3a2420')
    auflage(f, M, fl, [(ny - .42, -.10, .10), (ny - .62, -.07, .07), (ny - 1.45, -.135, .135), (vt + .10, -.06, .06)], '#3a2420', .075, 'schlips', 3)
    for sg in (1, -1):
        auflage(f, M, fl, [(ny - .02, sg*.40, sg*.74), (ny - .45, sg*.335, sg*.84), (ny - .72, sg*.30, sg*.60)], '#453f37', .10, 'revers'); auflage(f, M, fl, [(ny - .70, sg*.30, sg*.92), (ny - .95, sg*.26, sg*.82), (ny - 1.5, sg*.15, sg*.52), (vt, sg*.01, sg*.05)], '#453f37', .10, 'revers')
    for y in (vt - .22, vt - .95): z = float(fl(-.13, y, .03)); f.an('Spine1', dreh([(0, 0), (.085, 0), (.085, .05), (0, .06)], 12, p=(-.13, y, z), farbe='#1d1a17', rot=rotx(90)), name='knopf', kante=.5)
    for t in f.teile['kleidung'][-6:]:
        V = t.V; m = np.asarray(t.T); c = V[m].mean(1); w = np.arctan2(c[:, 2], c[:, 0]); fetz = hy - .75 + .42*np.sin(w*7 + 1) + .26*np.sin(w*17); weg = (c[:, 1] < fetz) & (c[:, 1] < hy + .2) & (c[:, 1] > hy - 9.) & (np.ptp(V[:, 1]) > 1.2)
        if weg.any() and not weg.all() and V[:, 1].min() > f.V[:, 1].min() + 5.0: t.T = m[~weg]
    for t in f.teile['kleidung'][-6:]:   # Aermel: Falten quer zum Arm, am Ellenbogen gestaucht, dazu Risse
        if t is M: continue
        V = t.V; N_ = t.N
        for sd in ('Left', 'Right'):
            A, E, H = (f.g(sd + n) for n in ('Arm', 'ForeArm', 'Hand')); l1, l2 = np.linalg.norm(E - A), np.linalg.norm(H - E); d1, d2 = (E - A)/l1, (H - E)/l2; u1, u2 = (V - A) @ d1, (V - E) @ d2; vor = u2 > 0; u = np.where(vor, l1 + u2, u1); r = V - np.where(vor[:, None], E + u2[:, None]*d2, A + u1[:, None]*d1); ab = np.linalg.norm(r, axis=1); m = np.clip((u - .55)/.5, 0, 1)*(ab < 1.5)*(u > 0); an = np.arctan2(r[:, 2], r[:, 1]); el = np.exp(-((u - l1)/.75)**2)
            q_ = np.sin(u*9 + 1.7*np.sin(an + 1) + .6*np.sin(an*3))*(.035 + .075*el) + np.sin(u*4.1 + an*2)*.045 + .07*el*np.cos(an*2 + 1); V += N_*(q_*m)[:, None]
            c = V[np.asarray(t.T)].mean(1); T_ = np.asarray(t.T); uu, aa, mm = u[T_].mean(1), an[T_].mean(1), m[T_].min(1); L_ = l1 + l2
            riss = np.zeros(len(T_), bool)
            for ur, ar, la, br in ((l1 - .15, .4, .42, .30), (l1 + 1.0, 2.2, .50, .22), (.9, -1.2, .35, .2), (l1 + .6, -2.2, .34, .3)): riss |= (((uu - ur)/la)**2 + ((np.angle(np.exp(1j*(aa - ar))))/br)**2 < 1) & (mm > .5)
            saum = (uu > L_ - (.55 if sd == 'Left' else -.10) + (.22 if sd == 'Left' else .05)*np.sin(aa*5) + (.12 if sd == 'Left' else .04)*np.sin(aa*11)) & (mm > .5); weg = riss | saum
            if weg.any() and not weg.all(): t.T = T_[~weg]
    f.fertig(AUS + 'vater.glb')

ALLE = dict(du=du, mutter=mutter, bruder=bruder, nichte=nichte, pfarrer=pfarrer, vater=vater, g1=g1, g2=g2, g3=g3, g4=g4, g5=g5, g6=g6, t1=t1, t2=t2, t3=t3, t4=t4, blaeser=blaeser)
def _bau(x): ALLE[x](); return x, os.path.getsize(AUS + x + '.glb')//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor, as_completed
    import traceback
    with ProcessPoolExecutor(4) as ex:
        fu = {ex.submit(_bau, n): n for n in sys.argv[1:] or ALLE}
        for q in as_completed(fu):
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e: print('FEHLER', fu[q], repr(e), ''.join(traceback.format_exception(e))[-1200:], flush=True)
