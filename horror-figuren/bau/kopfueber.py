"""Figuren fuer "Kopfueber im Vorgarten" (Buch buecher/kurz-d-kopfueber.md, alle neu erfunden): Lorenz, die Frau vom Notruf, der Taenzer, die Partnerin, der Polizist.
Aufruf: MH_DATA=<ordner> python3 bau/kopfueber.py [lorenz notruf taenzer partnerin polizist]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe, monster
from monster import Haft, _rohr, _basis
from alle import kragenring, dutt, knoepfe, GROSS
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/kopfueber-')
K_ = koepfe.k; KN = 'kopfueber.'
SK = lambda x: np.clip(x, 0, 1)**2*(3 - 2*np.clip(x, 0, 1))

def haut_leben(f, seed, warm, matt, n=26, k=.15):
    rng = np.random.default_rng(seed); V = base()[0]; C = f.hautfarbe; frei = 1 - np.exp(-((V[:, 0]/.40)**4 + ((V[:, 1] - 6.61)/.20)**4))*(V[:, 2] > .4); frei = np.where(frei < .35, 0, frei)
    for q, st, d in ((warm, k, .26), (matt, k*.7, .15)):
        for _ in range(n): x = rng.uniform(-.8, .8); y = rng.uniform(6.2, 8.1); g = np.exp(-((np.abs(V[:, 0] - x)/d)**2 + ((V[:, 1] - y)/d)**2))*(V[:, 2] > .2)*st*frei; C[:] = C*(1 - g[:, None]) + hexc(q)*g[:, None]
def fleck(f, x, y, r, farbe): f.st.flaeche([(x + r*np.cos(a), y + r*np.sin(a)*1.1) for a in np.linspace(0, 2*np.pi, 7)[:-1]], farbe, heben=.007)
def rohr_an(f, knochen, P, r, farbe, name='ding', m=8, kante=.5): V, T, C = _rohr(P, r, hexc(farbe), m); f.an(knochen, (V, T, C), name=name, kante=kante)

# ------------------------------------------------------------------ Lorenz, 44: kraeftig, Bauch, Doppelkinn, halbkahl, klare Augenringe
LH = '#e2ad8e'
koepfe.KOEPFE[KN + 'lorenz'] = K_(dict(kopf=[('rund', .95), ('breit', .35)], kiefer=[('doppel', .95), ('weich', .5)], augen=[('klein', .55), ('saecke', .9), ('haengend', .4)], nase=[('gross', .45), ('knolle', .35)], mund=[('breit', .25)], ohr=('gross', .55), wange=[('pausbacken', .75)], koerper=[('bauch', 1.), ('kurzhals', .6)]),
    dict(form='angst', brauen=.062, braue='#2a1d18', nase='knolle', lidform='haengend', lid=.024, unter=.010, ringe=2, falten=1, stirn=1, ecken='runter', kinn='doppel'), dict(haut=LH, lippe='#a8645a', wange='#d58468', ringstark=.62, ring='#6d4a63'), augen=dict(rp=.15, ri=.40, iris='#4d5f6e', weiss='#efe6dc'))
def socken(f, farbe, rand):
    """Wollsocken: pralle Huelle um den ganzen Fuss (keine einzelnen Zehen), eigenes Netz 'socken', im Film an und aus."""
    from scipy.spatial import ConvexHull, cKDTree
    ix = np.unique(koerper())
    for s in ('Left', 'Right'):
        a = f.g(s + 'Foot'); w = region(f, s + 'Foot', s + 'ToeBase', s + 'Leg', ab=.8); q = ix[w[ix] & (f.V[ix, 1] < a[1] + .75)]; P = f.V[q]; fu = P[P[:, 1] < a[1] + .10]; T0 = []; V0 = []; o = 0
        H = ConvexHull(fu); u, inv = np.unique(H.simplices, return_inverse=True); V = fu[u]; T = inv.reshape(-1, 3); m = V.mean(0); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); fl = (n*(V[T].mean(1) - m)).sum(1) < 0; T[fl] = T[fl][:, ::-1]
        for _ in range(3):   # unterteilen und glaetten
            E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, iv = np.unique(E, axis=0, return_inverse=True); iv = iv.ravel().reshape(3, -1) + len(V); M = (V[Eu[:, 0]] + V[Eu[:, 1]])/2; V = np.vstack([V, M]); A, B, C = T.T; x, y, z = iv; T = np.vstack([np.stack(k, 1) for k in ((A, x, z), (B, y, x), (C, z, y), (x, y, z))])
        E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); deg = np.zeros(len(V)); np.add.at(deg, E.ravel(), 1); N = normalen(V, T); V = V + N*.10
        for _ in range(5): R = np.zeros_like(V); np.add.at(R, E[:, 0], V[E[:, 1]]); np.add.at(R, E[:, 1], V[E[:, 0]]); V = .55*V + .45*R/deg[:, None]
        N = normalen(V, T); V = V + N*(.045 + .012*np.sin(V[:, 1:2]*19 + V[:, 0:1]*7)); V[:, 1] = np.maximum(V[:, 1], P[:, 1].min() - .02); W = f.W[q[cKDTree(P).query(V, k=5)[1]]].mean(1); sp = np.clip((V[:, 2] - (fu[:, 2].max() - .55))/.10, 0, 1)[:, None]; f.dazu('socken', Teil(V, T, hexc(farbe)*(1 - sp) + hexc(rand)*sp, W, kante=.8))
        c = P[np.abs(P[:, 1] - a[1] - .10) < .12].mean(0); r = np.linalg.norm((P[np.abs(P[:, 1] - a[1] - .10) < .12] - c)[:, [0, 2]], axis=1).max(); V = []; T = []; C = []; k = 24   # Schaft mit Rippen
        for i, h in enumerate(np.linspace(-.25, .75, 9)):
            for j2 in range(k): b = 2*np.pi*j2/k; rr = r*(.98 + .04*(j2 % 2) + (.05 if i in (2, 5) else 0)) + .03; V.append([c[0] + rr*np.cos(b), a[1] + .1 + h, c[2] + rr*np.sin(b)]); C.append(hexc(rand if i > 6 else farbe))
        for i in range(8):
            for j2 in range(k): A, B = i*k + j2, i*k + (j2 + 1) % k; T += [(A, A + k, B), (B, A + k, B + k)]
        V = np.array(V); f.dazu('socken', Teil(V, np.array(T), np.array(C), f.W[q[cKDTree(P).query(V, k=5)[1]]].mean(1), kante=.6))
def lorenz():
    f = Figur(dict(id=KN + 'lorenz', name='Lorenz', kopf=1.08, makro=dict(gender=1, age=.62, muscle=.62, weight=.86, height=.54)))
    haut_leben(f, 41, '#c97a60', '#c2937a', 30, .17); V = base()[0]; C = f.hautfarbe; rng = np.random.default_rng(4)
    # Dreitagebart: grauer Schatten und einzelne Stoppeln
    ba = np.clip((6.86 - V[:, 1])/.20, 0, 1)*np.clip((V[:, 2] - .1)/.5, 0, 1)*f.W0[:, f.names.index('mixamorig:Head')]*(1 - np.exp(-((V[:, 0]/.30)**4 + ((V[:, 1] - 6.605)/.095)**4))); C[:] = C*(1 - .40*ba[:, None]) + hexc('#6b5a55')*.40*ba[:, None]
    for _ in range(190):
        x = rng.uniform(-.62, .62); y = rng.uniform(6.20, 6.84); 
        if (abs(x) < .33 and 6.47 < y < 6.72) or (abs(x) < .16 and y > 6.80) or y > 6.52 + .55*abs(x) + (.24 if abs(x) < .3 else .06): continue
        f.st.strich([(x, y + .012), (x + .004, y - .012)], .006, '#3a2c28', 3, 'mitte', heben=.007)
    for x, y in ((.20, 6.79), (.12, 6.80), (.05, 6.795), (-.05, 6.795), (-.12, 6.80), (-.20, 6.79), (.26, 6.76), (-.26, 6.76), (.08, 6.765), (-.09, 6.765), (0, 6.77)): f.st.strich([(x, y), (x + x*.03, y - .02)], .007, '#3a2c28', 3, 'mitte', heben=.007)
    # Augenringe: dunkle Halbmonde und Traenensaecke
    for d, dd, fa in ((.0, .040, '#7a546b'), (.055, .016, '#5f4157'), (.085, .010, '#7d5a62')): f.st.strich([(.165, 7.165 - d*.8), (.24, 7.105 - d), (.34, 7.085 - d), (.44, 7.110 - d), (.50, 7.160 - d*.6)], dd, fa, 26, 'mitte', True, heben=.007)
    f.striche_gesicht().augen().mund(zahn='#e9dfc8')
    f.haar(dict(stirn=62, pony=60, seite=2, hinten=-30, dicke=.075, reihen=2, luecke=50, farbe='#2b1f1b', wild=.75, breite=9), 12)
    a, b = '#8fa4b8', '#3d5674'; hy = f.g('Hips')[1]
    ba = np.exp(-((f.V[:, 1] - hy - 1.15)/1.05)**2)*np.exp(-(f.V[:, 0]/1.25)**2)*SK((f.V[:, 2] - f.g('Spine')[2])/.6)*region(f, 'Hips', 'Spine', 'Spine1', 'Spine2', ab=.6); f.V[:, 2] += .62*ba; f.V[:, 1] -= .12*ba; f.Nk = normalen(f.V, koerper())   # Bauch
    f.huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Hips', ab=.6) & (V[:, 1] < hy - .35), .15, a, falten=.06, glatt=4, mu=['streifen', b, 3.0])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.5), .19, a, falten=.06, glatt=4, mu=['streifen', b, 3.0]); rock(f, hy - f.V[:, 1].min() - 1.15, .03, a, mu=['streifen', b, 3.0]); f.teile['kleidung'][-1].V += f.teile['kleidung'][-1].N*[1, 0, 1]*.20; q = f.teile['kleidung'][-1].V; q[:, 2] += .50*np.exp(-(q[:, 0]/1.2)**2)*(q[:, 2] > f.g('Hips')[2]); kragenring(f, a, .22, 22, .74, .88); knoepfe(f, '#e7e1d2', 4, .5, einreihig=True)
    socken(f, '#8a8378', '#b1543f')
    f.fertig(AUS + 'lorenz.glb')

# ------------------------------------------------------------------ Notruf, 38: schmales Gesicht, lange gebogene Nase, Sommersprossen, rotblonder Dutt mit Bleistift
NH = '#efc9ae'
koepfe.KOEPFE[KN + 'notruf'] = K_(dict(kopf=[('lang', .75), ('oval', .4)], kiefer=[('spitz', .45)], augen=[('mandel', .5), ('gross', .35)], nase=[('haken', .75), ('lang', .55)], mund=[('duenn', .3)], ohr=('klein', .4), wange=[('hoch', .6)], koerper=('schmal', .6)),
    dict(form='bogen', brauen=.040, braue='#8a4a26', nase='haken', lidform='mandel', lid=.022, unter=.008, wimpern=3, ringe=1, falten=0, ecken=0, kinn=1), dict(haut=NH, lippe='#b2605a', wange='#e09a80', ringstark=.35, ring='#a8747c'), augen=dict(rp=.15, ri=.42, iris='#4f7a6a'))
def notruf():
    f = Figur(dict(id=KN + 'notruf', name='Notruf', kopf=1.05, makro=dict(gender=0, age=.60, muscle=.42, weight=.44, height=.52)))
    haut_leben(f, 52, '#dd987e', '#d2a68a'); rng = np.random.default_rng(8)
    for _ in range(95):
        x = rng.normal(0, .30); y = rng.normal(7.02, .10) + .05*np.cos(x*4)
        if abs(x) > .60 or y < 6.80 or (.15 < abs(x) < .52 and y > 7.14): continue
        fleck(f, x, y, rng.uniform(.006, .014), rng.choice(['#c07a50', '#b56c46', '#cc8c62']))
    f.striche_gesicht().augen().mund(zahn='#f1eadc'); HR = '#b8683a'
    f.haar(dict(pony=30, seite=-20, hinten=-42, langvorn=.9, lang=.2, farbe=HR, breite=12, wild=.5, dicke=.12, bausch=.5, scheitel=16, reihen=4, stirn=38), 6); dutt(f, HR, .52, 60)
    K = f.kf; S = K.skal; p = K.p(np.pi, np.radians(60), .55)   # Bleistift quer durch den Dutt
    d = np.array([.94, .30, -.10]); d /= np.linalg.norm(d); rohr_an(f, 'Head', [p - d*1.05*S, p + d*.86*S], .045*S, '#d9a02c', 'stift', 6); rohr_an(f, 'Head', [p + d*.86*S, p + d*.96*S], [.045*S, .02*S], '#e8cfa4', 'stift', 6); rohr_an(f, 'Head', [p + d*.95*S, p + d*1.02*S], [.02*S, .004*S], '#2a2628', 'stift', 6); rohr_an(f, 'Head', [p - d*1.18*S, p - d*1.05*S], .05*S, '#c56a6a', 'stift', 6)
    # Headset: Buegel ueber den Kopf, Muscheln, Mikrofonarm
    B = [K.p(np.radians(90) if q < 90 else np.radians(-90), np.radians(q if q < 90 else 180 - q), .26 + .05*np.sin(np.radians(q))) for q in np.linspace(-8, 188, 30)]; rohr_an(f, 'Head', B, .055*S, '#1b1c22', 'headset')
    for s in (1, -1):
        c = K.p(np.radians(90*s), np.radians(-12), .20); f.an('Head', dreh([(0, -.12*S), (.27*S, -.10*S), (.30*S, 0), (.25*S, .10*S), (0, .12*S)], 18, p=c, farbe='#22242b', rot=rotz(90)), name='headset', kante=.6)
        f.an('Head', dreh([(0, 0), (.15*S, 0), (.15*S, .02*S), (0, .02*S)], 14, p=c + [s*.12*S, 0, 0], farbe='#4b5262', rot=rotz(-90*s)), name='headset', kante=.4)
    m = [K.p(np.radians(90), np.radians(-20), .24), K.p(np.radians(72), np.radians(-36), .30), K.p(np.radians(48), np.radians(-45), .26), K.p(np.radians(28), np.radians(-45), .22)]; rohr_an(f, 'Head', kurve3(m, 18), .028*S, '#1b1c22', 'headset'); f.an('Head', dreh([(.06*S*np.sin(t), -.09*S*np.cos(t)) for t in np.linspace(0, np.pi, 8)], 10, p=m[-1], farbe='#101116', rot=rotz(80)), name='headset', kante=.4)
    f.kleid('toigo_wool_pants', ['#232a3b']).kleid('shoes03', ['#17161a']); kragenring(f, '#b9cbe0', .34, 15, .60, .74)
    vo = lambda P, C, i: np.where(((np.abs(P[:, 0]) < .30 + .10*np.clip((P[:, 1] - f.g('Spine1')[1])/2, 0, 1)) & (P[:, 2] > f.g('Spine1')[2]))[:, None], hexc('#a9bed6'), C)   # offene Strickjacke, darunter das Diensthemd
    f.kleid('toigo_fisherman_sweater', ['#23503c'], lift=.10, falten=.04, muster=vo)
    for s in (1, -1):   # Kanten der Jacke
        y1, y0 = f.g('Neck')[1] - .15, f.g('Hips')[1] - .1; Q = []; KV = np.vstack([t.V for t in f.teile['kleidung'][-1:]])
        for y in np.linspace(y1, y0, 16): x = s*(.32 + .10*np.clip((y - f.g('Spine1')[1])/2, 0, 1)); i = np.argsort((KV[:, 0] - x)**2 + (KV[:, 1] - y)**2 + (KV[:, 2] < f.g('Spine1')[2])*9)[:4]; Q.append([x, y, KV[i, 2].max() + .03])
        V, T, C = _rohr(kurve3(Q, 30), .075, hexc('#1b4030'), 7); f.dazu('kante', Teil(V, T, C, gewichte_nah(f, V), kante=.5))
    for i, y in enumerate(np.linspace(f.g('Neck')[1] - .7, f.g('Spine')[1], 4)): pass
    f.fertig(AUS + 'notruf.glb')
def kurve3(P, n):
    from scipy.interpolate import CubicSpline
    P = np.asarray(P, float); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return CubicSpline(u, P)(np.linspace(0, u[-1], n))
def gewichte_nah(f, V):
    from scipy.spatial import cKDTree
    i = koerper(); i = np.unique(i); _, k = cKDTree(f.V[i]).query(V, k=4); return f.W[i[k]].mean(1)

# ------------------------------------------------------------------ Der Taenzer, 2,30 m
TH = '#a7aba8'
koepfe.KOEPFE[KN + 'taenzer'] = K_(dict(kopf=['hager', ('lang', .85), ('eierkopf', .3)], kiefer=[('lang', .9), ('breit', .5)], augen=['tief', ('gross', 1.3), ('weit', .5)], nase=('winzig', 1.6), mund=[('breit', 1.2), 'duenn'], ohr=('anliegend', 1.), wange=('hohl', 1.7), stirn='schlaefen'),
    dict(brauen=0, nase='punkte', falten=0, stirn=0, ringe=0, lidform='rund', lid=.012, unter=0, ecken=0, kinn=0, mund=0), dict(haut=TH, lippe='#7c7276', wange=None, ringstark=1., ring='#3b3741', mund='#0c0406'), augen=dict(rp=.0, ri=.05, iris='#ffffff', weiss='#ffffff', pupille='#ffffff', rand='#ffffff', adern=False), mund=dict(zahn='#cdbf98', gross=1.35, zunge='#4a2a30', fleisch='#3a1c22'))
ARM = (1.50, 1.62)
FINGER = {'Hand' + a + str(i): z for a in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb') for i, z in ((1, 1.42), (2, 1.42), (3, 1.30))}
def finger(f, mx, duenn=.70, haut='#8d9093', gelenk='#5c5860', kuppe='#2e2a30'):
    """Lange graue Finger: Glieder duenn, Gelenke stehen als Knoten heraus, Kuppen dunkel."""
    n = f.names
    for s in ('Left', 'Right'):
        for fi in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            for i in (1, 2, 3):
                k = s + 'Hand' + fi + str(i); w = f.W0[:, n.index('mixamorig:' + k)]; a, b = f.J['mixamorig:' + k]; l = np.linalg.norm(b - a); ax = (b - a)/l; u = (f.V - a) @ ax; ac = a + np.outer(u, ax); kn = np.exp(-(u/(.13*l))**2) + (np.exp(-((u - l)/(.13*l))**2) if i < 3 else 0)
                z = duenn + .16*np.clip(kn, 0, 1) - (.12*np.clip(u/l, 0, 1) if i == 3 else 0); f.V += (ac - f.V)*(w*(1 - z))[:, None]; mx(haut, .55*w); mx(gelenk, .60*w*np.clip(kn, 0, 1)*(1 if i > 1 else .8)); 
                if i == 3: mx(kuppe, .85*w*SK((u - .30*l)/(.6*l)))
    I = [j for j, q in enumerate(n) if 'Hand' in q and q[-1].isdigit()]; fing = f.W0[:, I].sum(1) > .5; w4 = f.W[fing]**5; f.W[fing] = w4/w4.sum(1, keepdims=True)   # klare Knicke
    f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen()
def knochig(f, dicke, seed, flecken, rippen=.055, bauch=.42, wirbel=True, schief=0.):
    """Haut und Knochen: Glieder duenn, Rippen, eingefallener Bauch, verschobene Halswirbel, fleckige nasse Haut."""
    V0 = base()[0]; n = f.names; w = lambda *k: f.W0[:, [n.index('mixamorig:' + x) for x in k]].sum(1); rng = np.random.default_rng(seed); V = f.V
    for k, z in dicke:
        for s in (('Left', 'Right') if k != 'Neck' else ('',)):
            a, b = f.J['mixamorig:' + s + k]; ax = (b - a)/np.linalg.norm(b - a); d = f.V - a; ac = a + np.outer(np.clip(d @ ax, -.5, np.linalg.norm(b - a) + .5), ax); g = w(s + k)[:, None]; f.V += (ac - f.V)*g*(1 - z)*(1 - .45*np.exp(-(((f.V - a) @ ax)/.7)**2) - .30*np.exp(-(((f.V - b) @ ax)/.6)**2))[:, None]
    g = w('Spine', 'Spine1', 'Spine2', 'Hips', 'LeftShoulder', 'RightShoulder')[:, None]*np.clip(1.25 - np.abs(V[:, 0:1])/1.9, 0, 1); f.V[:, 0:1] *= 1 - .16*g; f.V[:, 2:3] *= 1 - .10*g; f.Nk = N = normalen(f.V, koerper())
    y0, y1 = f.g('Spine1')[1], f.g('Neck')[1]; ru = SK(w('Spine1', 'Spine2')*1.2)*SK((y1 - .55 - V[:, 1])/.4)*SK((V[:, 1] - y0 + .5)/.4); ri = np.sin((V[:, 1] + .30*np.abs(V[:, 0]) - .28*V[:, 2])*2*np.pi/.44); vorn = SK((np.abs(V[:, 0]) - .12)/.25); f.V += N*(ru*vorn*(rippen*ri - .02))[:, None]
    f.V[:, 2] -= np.exp(-((V[:, 1] - f.g('Spine')[1] - .25)/.75)**2)*(V[:, 2] > 0)*SK(w('Spine', 'Spine1', 'Hips')*1.3)*bauch
    C = f.hautfarbe; mx = lambda c, g: C.__setitem__(slice(None), C*(1 - g[:, None]) + hexc(c)*g[:, None])
    def beule(P0, r, d, farbe=None, a=.5):
        for p, rr in zip(P0, r):
            g = np.exp(-(np.linalg.norm(f.V - p, axis=1)/rr)**2); f.V += f.Nk*(g*d)[:, None]
            if farbe: mx(farbe, g*a)
    if wirbel:   # Halswirbel stehen heraus, jeder in eine andere Richtung verrutscht
        a, b = f.J['mixamorig:Neck']; zn = f.V[w('Neck') > .5]
        for i, u in enumerate(np.linspace(.02, .98, 6)):
            c = a + (b - a)*u; q = zn[np.abs(zn[:, 1] - c[1]) < .22]
            if not len(q): continue
            x = [.10, -.16, .20, -.06, -.20, .14][i]*schief; p = np.array([x, c[1], q[:, 2].min() + .02]); beule([p, [x*1.6 + .30*np.sign(x or 1), c[1], c[2]]], [.15, .16], .20, '#d5d6d0', .55)
            s_ = np.exp(-((f.V[:, 1] - c[1])/.13)**2)*w('Neck'); f.V[:, 0] += s_*x*.9
    for s in ('Left', 'Right'): beule([f.g(s + 'ForeArm'), f.g(s + 'Hand'), f.g(s + 'Leg'), f.g(s + 'Foot')], [.36, .22, .46, .26], .12, '#8e8a90', .4)
    for _ in range(170): c = f.V[rng.integers(len(f.V))]; r = rng.uniform(.10, .46); mx(rng.choice(flecken), np.exp(-(np.linalg.norm(f.V - c, axis=1)/r)**2)*rng.uniform(.12, .36))
    for s in ('Left', 'Right'):
        for fi in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'): mx('#4a4650', np.exp(-(np.linalg.norm(f.V - f.g(s + 'Hand' + fi + '3', 1), axis=1)/.16)**2)*.4)
        mx('#5b5058', np.exp(-(np.linalg.norm(f.V - f.g(s + 'ToeBase', 1), axis=1)/.55)**2)*.7)
    kf = w('Head')*(V0[:, 2] > .3)
    for s in (1, -1): f.V[:, 2] -= .08*kf*np.exp(-(((V0[:, 0] - .43*s)/.15)**2 + ((V0[:, 1] - 6.95)/.16)**2)); mx('#5e5a62', .5*kf*np.exp(-(((V0[:, 0] - .50*s)/.13)**2 + ((V0[:, 1] - 7.02)/.16)**2))); mx('#2e2a34', .75*kf*np.exp(-(((V0[:, 0] - .31*s)/.20)**4 + ((V0[:, 1] - 7.27)/.16)**4)))
    f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen(); return rng, w, mx

def menschenzahn(h, x, y, auf, l, b, farbe, dreh_=0., vor=.0, spitz=False):
    """Schmaler echter Schneidezahn: flache, gerundete Schaufel; Hals dunkel im Fleisch."""
    p, n, w, M = h.punkt(x, y); r = np.array([0, auf, 0.]); r -= n*(r @ n); r /= np.linalg.norm(r); q = np.cross(r, n); r = r*np.cos(dreh_) + q*np.sin(dreh_); q = np.cross(r, n); V = []; C = []; T = []; U = [(-.25, .62), (0, .78), (.25, .95), (.6, 1.), (.88, .96), (.98, .80), (1.02, .45)] if not spitz else [(-.25, .80), (0, 1.), (.2, .97), (.45, .76), (.7, .47), (.88, .22), (1.02, .05)]; m = 10
    for u, k in U:
        for j in range(m): a = 2*np.pi*j/m; V.append(p + r*l*u + q*b*k*np.sign(np.cos(a))*abs(np.cos(a))**.6 + n*(.034 + vor + .030*k*np.sin(a) - .010*u)); C.append(hexc('#4b2c2a')*(1 - SK((u + .15)/.45)) + hexc(farbe)*SK((u + .15)/.45))
    for i in range(len(U) - 1):
        for j in range(m): A, B = i*m + j, i*m + (j + 1) % m; T += [(A, B, A + m), (B, B + m, A + m)]
    V.append(np.mean(V[-m:], 0)); C.append(C[-1]); T += [((len(U)-1)*m + j, (len(U)-1)*m + (j+1) % m, len(V) - 1) for j in range(m)]
    T = np.array(T); nn = normalen(np.array(V), T); 
    if (nn[2*m:3*m]*(np.array(V[2*m:3*m]) - np.mean(V[2*m:3*m], 0))).sum() < 0: T = T[:, ::-1]
    h.dazu(np.array(V), T, np.array(C), w, M, kante=.42, name='zahnreihe')
def ohrmaul(f, rng, farben, bis=.63, hoch=7.03, tief=6.52, n=15, l=.105, lippe='#5a4a50', dick=1., fleisch='#4a1f26', spitz=False, zb=.0205):
    """Der Mund reicht bis zu den Ohren: dunkles Zahnfleisch, oben und unten je eine Reihe schmaler Menschenzaehne."""
    h = Haft(f); my = lambda x: tief + (hoch - tief)*(abs(x)/bis)**2.1 + .055; halb = lambda x: .125*dick*(1 - .72*(abs(x)/bis)**3); X = np.linspace(-bis, bis, 41)
    for z, d in ((0, .19), (.55, .15), (-.55, .15)): f.st.strich([(x, my(x) + z*halb(x)) for x in X], d*.62*dick, '#170609', 60, 'mitte', heben=.007)
    f.st.strich([(x, my(x) + halb(x)*.86) for x in X], .062*(1 + .3*(dick - 1)), fleisch, 60, 'mitte', heben=.011); f.st.strich([(x, my(x) - halb(x)*.86) for x in X], .062*(1 + .3*(dick - 1)), fleisch, 60, 'mitte', heben=.011)
    f.st.strich([(x, my(x) + halb(x)*1.18) for x in X], .036*(1 + 1.1*(dick - 1)), lippe, 60, 'mitte', heben=.016); f.st.strich([(x, my(x) - halb(x)*1.18) for x in X], .036*(1 + 1.1*(dick - 1)), lippe, 60, 'mitte', heben=.016)
    f.st.strich([(x, my(x) + halb(x)*1.36) for x in X[3:-3]], .012, '#2c2229', 60, 'mitte', heben=.012); f.st.strich([(x, my(x) - halb(x)*1.36) for x in X[3:-3]], .012, '#2c2229', 60, 'mitte', heben=.012)
    for s in (1, -1):   # Winkel eingerissen, Falten bis zum Ohr
        for q in (0, .05, -.05): f.st.strich([(s*bis*.96, hoch + .05 + q*.4), (s*(bis + .03), hoch + .11 + q), (s*(bis + .05), hoch + .19 + q*1.6)], .014, '#2c2229', 12, 'ende', heben=.010)
        for q in range(3): f.st.strich([(s*(.40 + .06*q), 6.98 + .03*q), (s*(.47 + .05*q), 6.90 + .04*q), (s*(.51 + .045*q), 6.80 + .05*q)], .010, '#4e4852', 14, 'mitte', heben=.009)
    xs = [np.sign(u)*bis*.95*abs(u)**1.08 for u in np.linspace(-1, 1, 2*n)]
    for i, x in enumerate(xs):
        k = 1 - .45*(abs(x)/bis)**2; b = zb*k*rng.uniform(.9, 1.1)
        menschenzahn(h, x, my(x) + halb(x)*.80, -1, l*k*rng.uniform(.92, 1.1), b, rng.choice(farben), rng.normal(0, .07), .008, spitz); menschenzahn(h, x + .010, my(x) - halb(x)*.80, 1, l*k*rng.uniform(.84, 1.04), b*.95, rng.choice(farben), rng.normal(0, .07), 0., spitz)
    return h
def taenzer():
    f = Figur(dict(id=KN + 'taenzer', name='Taenzer', kopf=1.10, makro=dict(gender=1, age=.66, muscle=.16, weight=.0, height=.74), strecken=dict(Neck=1.7, Arm=ARM[0], ForeArm=ARM[1], Hand=1.38, UpLeg=1.16, Leg=1.28, **FINGER)))
    rng, w, mx = knochig(f, (('Arm', .60), ('ForeArm', .56), ('UpLeg', .58), ('Leg', .56), ('Neck', .70)), 23, ['#7f858a', '#8d8389', '#bcbfb8', '#6f7a78', '#7b6d70'], .085, .42, True, 1.); finger(f, mx); f.f['nagel'] = '#1d191b'
    V0 = base()[0]; kf = SK((w('Head')*(V0[:, 2] > .05) - .3)/.5); mx('#e9ebe8', .86*kf*np.exp(-(np.abs(V0[:, 1] - 7.1)/1.05)**6))
    for s in (1, -1):   # tiefschwarze Augenhoehlen, nach aussen violett auslaufend
        d = np.sqrt(((V0[:, 0] - .315*s)/.285)**2 + ((V0[:, 1] - 7.275)/.275)**2); mx('#5b4a66', .80*kf*SK((1.30 - d)/.45)); mx('#050407', kf*SK((1.02 - d)/.30)); f.V[:, 2] -= .075*kf*SK((1.05 - d)/.7)
        mx('#8f8794', .55*kf*np.exp(-(((V0[:, 0] - .50*s)/.10)**2 + ((V0[:, 1] - 6.98)/.14)**2)))
    f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen()
    f.striche_gesicht().augen(glanz=False, art='licht', r=1.16).mund(); S = f.st
    for s in (1, -1):
        S.strich([(s*(.315 + .26*np.cos(a)), 7.275 + .25*np.sin(a)) for a in np.linspace(3.5, 6.0, 14)], .013, '#3c2f45', 26, 'mitte', heben=.009); S.strich([(s*(.315 + .32*np.cos(a)), 7.265 + .31*np.sin(a)) for a in np.linspace(3.8, 5.7, 12)], .010, '#6d6076', 22, 'mitte', heben=.009)
        for P in ([(.40*s, 7.60), (.47*s, 7.80), (.42*s, 8.0)], [(.18*s, 7.60), (.13*s, 7.82), (.20*s, 8.05)], [(.61*s, 7.30), (.67*s, 7.42), (.69*s, 7.58)]): monster.ader(f, P, rng, .012, '#6b6884', 3)
        S.strich([(.045*s, 6.985), (.050*s, 6.955), (.038*s, 6.925)], .020, '#0b080b', 8, 'voll', heben=.010)   # nur zwei Loecher statt Nase
    h = ohrmaul(f, rng, ['#efe3bd', '#e2d3a2', '#f4ecd0', '#d2bf8c'], bis=.66, hoch=7.02, tief=6.44, n=11, l=.215, lippe='#b3121a', dick=1.62, fleisch='#7d1218', spitz=True, zb=.031)
    for x in (-.38, .12, .44): monster.faden(h, (x, 6.50 + .5*x*x), None, .010, '#c9d0cc', haengt=.20 + .2*abs(x))
    if 'lid_l' in f.M:
        for q in ('lid_l', 'lid_r', 'blinzeln'):
            if q in f.M: f.M[q] = f.M[q]*0
    f.weg |= set(np.where(region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'LeftShoulder', 'RightShoulder', 'Arm', ab=.75) & (f.V[:, 1] < f.g('Neck')[1] - .5))[0].tolist())
    f.kleid('toigo_wool_pants', ['#1c1a20'], ueber=float(f.g('LeftLeg')[1] - f.V[:, 1].min()) - .35, falten=.05, teilung=lambda c: c[:, 1] > f.g('Hips')[1] - .1, nur=[0]).kleid('toigo_fisherman_sweater', ['#7c1f24'], lift=.015, falten=.02)
    f.fertig(AUS + 'taenzer.glb')

# ------------------------------------------------------------------ Die Partnerin: keine Augen, vergilbtes Kleid, haengt an der Decke
koepfe.KOEPFE[KN + 'partnerin'] = K_(dict(kopf=[('oval', .8), ('lang', .4)], kiefer=[('spitz', .6)], augen=['tief', ('klein', .5)], nase=[('schmal', .8), ('kurz', .3)], mund=['duenn', ('breit', .5)], ohr=('anliegend', .8), wange=('hohl', 1.5), stirn='schlaefen'),
    dict(brauen=0, nase='punkte', falten=0, ringe=0, lidform='zart', lid=0, unter=0, ecken=0, kinn=0, mund=0), dict(haut='#b9b7ae', lippe='#6f5f63', wange=None, ringstark=.7, ring='#6d6872', mund='#0c0406'), augen=dict(rp=.13, ri=.14, iris='#0a0608', weiss='#fff2c4', pupille='#0a0608', rand='#0a0608', adern=False), mund=dict(zahn='#c9bb92', gross=1.1))
def partnerin():
    f = Figur(dict(id=KN + 'partnerin', name='Partnerin', kopf=1.02, makro=dict(gender=0, age=.60, muscle=.14, weight=.02, height=.70), strecken=dict(Neck=1.45, Arm=1.38, ForeArm=1.5, Hand=1.35, UpLeg=1.12, Leg=1.18, **FINGER)))
    rng, w, mx = knochig(f, (('Arm', .62), ('ForeArm', .58), ('UpLeg', .62), ('Leg', .60), ('Neck', .72)), 29, ['#8f8c92', '#9a8f90', '#cfcdc2', '#868d88', '#a59a86'], .05, .30, True, .6); finger(f, mx, .72, '#94938f', '#625c60', '#332d31'); f.f['nagel'] = '#211c1e'
    for q in ('lid_l', 'lid_r', 'kneif_l', 'kneif_r'):
        if q in f.M: f.M[q] = f.M[q]*0
    for q in ('blinzeln', 'weit', 'schmal'):
        if q in f.M: f.M[q] = f.M[q]*0
    V0 = base()[0]; kf = SK((w('Head')*(V0[:, 2] > .05) - .3)/.5)
    for s in (1, -1):   # schmale schwarze Hoehlen, gelbliche Augen, mit Faeden ueberspannt
        d = np.sqrt(((V0[:, 0] - .315*s)/.235)**2 + ((V0[:, 1] - 7.275)/.215)**2); mx('#6a4650', .75*kf*SK((1.45 - d)/.5)); mx('#0a0608', kf*SK((1.05 - d)/.30)); f.V[:, 2] -= .06*kf*SK((1.05 - d)/.7)
    f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen(); f.striche_gesicht().augen(glanz=False, art='licht', r=1.12).mund(); S = f.st
    for s in (1, -1):
        for i in range(5): x = s*(.16 + .078*i); S.strich([(x, 7.50 + .02*np.sin(i*2)), (x + .014*s, 7.40)], .013, '#1d1216', 8, 'mitte', heben=.014); S.strich([(x + .01*s, 7.14), (x - .004*s, 7.03 - .02*np.cos(i))], .013, '#1d1216', 8, 'mitte', heben=.014)
        monster.ader(f, [(.40*s, 7.02), (.45*s, 6.92), (.40*s, 6.80)], rng, .011, '#55526a', 3); monster.ader(f, [(.34*s, 7.62), (.38*s, 7.84), (.30*s, 8.04)], rng, .011, '#55526a', 3)
    ohrmaul(f, rng, ['#cbbd94', '#b9a878', '#d8cda8'], bis=.50, hoch=6.90, tief=6.54, n=11, l=.085, lippe='#6a585e')
    kl = '#c9b98a'; f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'Shoulder', 'Hips', ab=.6), .05, kl, falten=.03, mu=['spitze', '#9a875a', 3.4])
    def saum(P, C): y = P[:, 1]; k = np.clip((y.min() + 1.9 - y)/1.9, 0, 1)[:, None]; r = np.random.default_rng(3).uniform(.5, 1, len(P))[:, None]; return C*(1 - .55*k*r) + hexc('#4a4030')*.55*k*r
    rock(f, 1.9, .95, kl, falten=1, mu=['spitze', '#a8955f', 2.4], saum=saum); kragenring(f, '#d8caa0', .26, 0, .34, .40)
    f.fertig(AUS + 'partnerin.glb')

# ------------------------------------------------------------------ Polizist, um 30, nur von hinten: abstehende Ohren
koepfe.KOEPFE[KN + 'polizist'] = K_(dict(kopf=[('eckig', .5), ('oval', .4)], kiefer=[('kantig', .5)], augen=['mittel'], nase=[('gerade', .5)], mund=[('voll', .2)], ohr=[('abstehend', 1.3), ('gross', .6)], wange=('hoch', .3), koerper=('fass', .3)),
    dict(jung=1, form='gerade', brauen=.055, braue='#4a3320', nase='gerade', lidform='normal', falten=0, ecken=0, kinn=0), dict(haut='#e0ae90', lippe='#a8685e', wange='#d08a72'), augen=dict(rp=.15, ri=.40, iris='#5a6a4a'))
def polizist():
    f = Figur(dict(id=KN + 'polizist', name='Polizist', kopf=1.07, makro=dict(gender=1, age=.48, muscle=.66, weight=.52, height=.60)))
    haut_leben(f, 61, '#cc8168', '#c0937a'); f.striche_gesicht().augen().mund(zahn='#f0e9da')
    f.haar(dict(pony=36, seite=0, hinten=-24, farbe='#5a4028', wild=.25, dicke=.045, reihen=3, stirn=44, breite=10), 3)
    f.kleid('toigo_wool_pants', ['#1a2136'], teilung=lambda c: c[:, 1] > f.g('Hips')[1] - .1, nur=[0]).kleid('shoes03', ['#101014']).kleid('toigo_fisherman_sweater', ['#1b2744'], lift=.10, falten=.03); kragenring(f, '#16203a', .40, 18, .64, .80)
    kragenring(f, '#101a30', .16, 0, .82, .92); knoepfe(f, '#cfd4dc', 5, .5, einreihig=True)
    P = np.vstack([t.V for t in f.teile['kleidung']]); na = f.g('Neck')
    def vorn(x, y, r=.30): q = P[np.hypot(P[:, 0] - x, P[:, 1] - y) < r]; return q[:, 2].max()
    def oben(x, z, r=.30): q = P[(np.hypot(P[:, 0] - x, P[:, 2] - z) < r)]; return q[:, 1].max()
    for s, S_ in ((1, 'Left'), (-1, 'Right')):
        sa = f.g(S_ + 'Arm'); u = lambda k: na*(1 - k) + sa*k; a, b = u(.42), u(1.0); za = sa[2]; ya, yb = oben(a[0], za), oben(b[0], za); w = np.arctan2(yb - ya, abs(b[0] - a[0])); L = np.hypot(b[0] - a[0], yb - ya); m = [(a[0] + b[0])/2, (ya + yb)/2 + .05, za]
        f.an(S_ + 'Shoulder', quader(L, .07, .52, m, '#0c1424', rotz(np.degrees(w)*s)), name='klappe', kante=1.)   # Schulterklappe mit Balken und Knopf
        for k in (-.22, -.06): f.an(S_ + 'Shoulder', quader(.07, .09, .44, [m[0] - s*k*L, m[1] - k*(yb - ya) + .01, za], '#d8dde6', rotz(np.degrees(w)*s)), name='klappe', kante=.6)
        x, y = s*.78, na[1] - 1.75; z = vorn(x, y); f.an('Spine2', quader(.86, .34, .07, [x, y, z], '#111b33', rotx(-14)), name='klappe', kante=1.); f.an('Spine2', dreh([(0, .05), (.07, .04), (.08, 0)], 12, p=[x, y - .06, z + .03], farbe='#cfd4dc', rot=rotx(76)), name='knopf')
        # Aermelabzeichen
        fo = f.g(S_ + 'ForeArm'); c = sa*.62 + fo*.38; q = P[np.linalg.norm(P - c, axis=1) < 1.1]; h = q[np.abs((q - c) @ ((fo - sa)/np.linalg.norm(fo - sa))) < .15]; yo = h[:, 1].max(); f.an(S_ + 'Arm', quader(.52, .05, .52, [c[0], yo + .0, c[2]], '#e6b93a'), name='klappe', kante=1.); f.an(S_ + 'Arm', quader(.40, .06, .40, [c[0], yo + .015, c[2]], '#1b3fa8'), name='klappe', kante=.6); f.an(S_ + 'Arm', quader(.12, .07, .30, [c[0], yo + .03, c[2]], '#f2f4f8'), name='klappe', kante=.4)
    x, y = .78, na[1] - 1.18; z = vorn(x, y); f.an('Spine2', dreh([(0, .09), (.20, .07), (.24, 0)], 8, p=[x, y, z - .01], farbe='#e2b63c', rot=rotx(76)), name='marke', kante=1.); f.an('Spine2', dreh([(0, .13), (.10, .11), (.11, 0)], 12, p=[x, y, z], farbe='#1b3fa8', rot=rotx(76)), name='marke', kante=.6)
    f.an('Spine2', quader(.80, .20, .05, [-.78, na[1] - 1.28, vorn(-.78, na[1] - 1.28)], '#e9edf4', rotx(-14)), name='marke', kante=1.)
    f.fertig(AUS + 'polizist.glb')

ALLE = dict(lorenz=lorenz, notruf=notruf, taenzer=taenzer, partnerin=partnerin, polizist=polizist)
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x](); print(x, os.path.getsize(AUS + x + '.glb')//1024, 'KB', flush=True)
