"""Figuren fuer "SCP-096, der Scheue" (Vorlage SCP-096 von Dr Dan, CC BY-SA 3.0): Ronja, das Wesen, Ronjas einzelne Haende.
Aufruf: MH_DATA=<ordner> python3 bau/scp096.py [ronja wesen hand handl]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe, monster
from monster import Haft, _rohr, _basis
from alle import kragenring, dutt
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/scp096-')
K_ = koepfe.k
SK = lambda x: np.clip(x, 0, 1)**2*(3 - 2*np.clip(x, 0, 1))

# ------------------------------------------------------------------ Ronja, 29
RH = '#e3b294'
koepfe.KOEPFE['scp096.ronja'] = K_(dict(kopf=[('oval', .85), ('raute', .25)], kiefer=[('weich', .45)], augen=[('mandel', .35), ('gross', .75), ('weit', .2)], nase=[('schmal', .55), ('kurz', .35)], mund=[('voll', .22), ('klein', .15)], ohr=('klein', .5), wange=[('hoch', .55)], koerper=('schmal', .45)),
    dict(jung=1, lidform='mandel', form='gerade', brauen=.040, braue='#3a1c13', nase='fluegel', wimpern=0, lid=.012, unter=0, ecken=0, kinn=0), dict(haut=RH, lippe='#a9504c', wange='#cf7460'), augen=dict(rp=.15, ri=.42, iris='#6a7a3c', weiss='#f1ece3'))

def fleck(f, x, y, r, farbe): f.st.flaeche([(x + r*np.cos(a), y + r*np.sin(a)*1.1) for a in np.linspace(0, 2*np.pi, 7)[:-1]], farbe, heben=.007)
def lider(f, d=.022):
    S = f.st; S.strich([(.155, 7.238 - d*.4), (.21, 7.318 - d), (.31, 7.362 - d), (.40, 7.352 - d), (.47, 7.312 - d*.8), (.535, 7.285 - d*.6)], .020, '#0b090c', 30, 'anfang', True, heben=.010)
    for x, y, dx, dy in [(.42, 7.342, .045, .050), (.47, 7.308, .060, .040), (.51, 7.288, .060, .022)]: S.strich([(x, y - d*.8), (x + dx*.6, y - d*.8 + dy*.4), (x + dx, y - d*.8 + dy)], .013, '#0b090c', 6, 'ende', True)
def haut_leben(f, seed, warm, matt, n=26, k=.15):
    """Unregelmaessige Flecken in der Haut."""
    rng = np.random.default_rng(seed); V = base()[0]; C = f.hautfarbe; frei = 1 - np.exp(-((V[:, 0]/.40)**4 + ((V[:, 1] - 6.61)/.20)**4))*(V[:, 2] > .4); frei = np.where(frei < .35, 0, frei)   # die Lippen bleiben sauber
    for q, st, d in ((warm, k, .26), (matt, k*.7, .15)):
        for _ in range(n): x = rng.uniform(-.8, .8); y = rng.uniform(6.2, 8.1); g = np.exp(-((np.abs(V[:, 0] - x)/d)**2 + ((V[:, 1] - y)/d)**2))*(V[:, 2] > .2)*st*frei; C[:] = C*(1 - g[:, None]) + hexc(q)*g[:, None]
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

def schal(f, farbe):
    """Dicker gestrickter Schal: zwei Lagen rund um den Hals, ein Ende haengt vorn."""
    c = f.g('Neck'); W = f.nur('Neck')*.45 + f.nur('Spine2')*.55; na, nb = 72, 12; c0 = hexc(farbe)
    for y0, r0, d, ph in ((.02, .70, .25, 0.), (.30, .62, .20, 1.3)):
        V = []; C = []; T = []
        for i in range(na):
            a = 2*np.pi*i/na; q = c + np.array([np.sin(a)*r0*1.10, y0 - .13*np.cos(a) + .035*np.sin(3*a + ph), np.cos(a)*r0*1.02 + .10])
            for j in range(nb): b = 2*np.pi*j/nb; k = d*(1 + .10*np.sin(9*a + 2*b + ph) + .05*np.sin(23*a)); V.append(q + np.array([np.sin(a), 0, np.cos(a)])*np.cos(b)*k*.78 + np.array([0, np.sin(b)*k, 0])); C.append(c0*(.80 + .26*np.abs(np.sin(26*a + b))))
        for i in range(na):
            for j in range(nb): A, B, D, E = i*nb+j, ((i+1) % na)*nb+j, i*nb+(j+1) % nb, ((i+1) % na)*nb+(j+1) % nb; T += [(A, B, D), (B, E, D)]
        f.dazu('tuch', Teil(np.array(V), T, np.array(C), np.tile(W, (len(V), 1)), kante=1.))
def ronja():
    f = Figur(dict(id='scp096.ronja', name='Ronja', kopf=1.0, makro=dict(gender=0, age=.54, muscle=.46, weight=.42, height=.56), farben=dict(ringstark=.55, ring='#8a5a72')))
    haut_leben(f, 14, '#cf8570', '#c49a80'); lider(f); S = f.st
    S.strich([(.16, 7.150), (.24, 7.080), (.34, 7.058), (.44, 7.085), (.51, 7.135)], .0100, '#70444f', 26, 'mitte', True, heben=.008); S.strich([(.20, 7.040), (.31, 7.005), (.43, 7.025)], .0060, '#85544f', 18, 'mitte', True, heben=.008)
    fleck(f, .47, 6.80, .016, '#4a281c'); S.strich([(-.36, 7.50), (-.33, 7.445), (-.31, 7.40)], .013, '#c98f7a', 10, 'mitte', heben=.010)   # Leberfleck an der Wange, kleine Narbe durch die Braue
    f.striche_gesicht().augen().mund(zahn='#f4efe4')
    f.haar(dict(pony=25, seite=-24, hinten=-40, langvorn=.95, lang=.22, farbe='#5b2a1c', breite=13, wild=.60, dicke=.13, bausch=.45, scheitel=-18, reihen=4, stirn=35), 9); dutt(f, '#5b2a1c', .50, 58)
    ho = '#2f3a4a'; pu = '#1f5a62'
    f.kleid('toigo_wool_pants', [ho]).kleid('toigo_ankle_boots_female', ['#3a2a22']).kleid('toigo_fisherman_sweater', [pu], lift=.12, falten=.06); schal(f, '#c9a13c'); f.fertig(AUS + 'ronja.glb')

# ------------------------------------------------------------------ SCP-096: 2,38 m, Arme je 1,5 m, fast ohne Farbe, Kiefer oeffnet viermal so weit
WH = '#cfd0ca'
koepfe.KOEPFE['scp096.wesen'] = K_(dict(kopf=['hager', ('lang', .5), ('eierkopf', .45)], kiefer=[('lang', .9), ('spitz', .3)], augen=['tief', ('gross', .9)], nase=('winzig', 1.5), mund=[('breit', 1.3), 'duenn'], ohr=('anliegend', 1.), wange=('hohl', 2.2), stirn='schlaefen'),
    dict(brauen=0, nase='punkte', falten=0, stirn=0, ringe=0, lidform='rund', lid=.014, unter=0, ecken=0, kinn=0), dict(haut=WH, lippe='#a79c9b', wange=None, ringstark=.95, ring='#54505e', mund='#12060a'), augen=dict(rp=.035, ri=.34, iris='#dfe2df', weiss='#f1f1ec', pupille='#a9afae', rand='#b9bfbd'), mund=dict(zahn='#cfc7ae', gross=1.55, zunge='#54343a', fleisch='#4a2a30'))

def punkte_an(f, P0, r, d, farbe=None, a=.5):
    """Knochen unter der Haut: Beulen (Kugelform) an Stellen P0, Verschiebung nach aussen."""
    N = f.Nk; 
    for p, rr in zip(P0, r):
        g = np.exp(-(np.linalg.norm((f.V - p), axis=1)/rr)**2); f.V += N*(g*d)[:, None]
        if farbe: f.hautfarbe[:] = f.hautfarbe*(1 - (g*a)[:, None]) + hexc(farbe)*(g*a)[:, None]
def wesen():
    f = Figur(dict(id='scp096.wesen', name='SCP-096', kopf=1.04, makro=dict(gender=1, age=.72, muscle=.12, weight=.0, height=.80), strecken=dict(Neck=1.55, Arm=ARM[0], ForeArm=ARM[1], Hand=1.42, UpLeg=1.08, Leg=1.19)))
    V0 = base()[0]; n = f.names; w = lambda *k: f.W0[:, [n.index('mixamorig:' + x) for x in k]].sum(1); rng = np.random.default_rng(96); V = f.V; N = f.Nk
    for k, z in (('Arm', .66), ('ForeArm', .62), ('UpLeg', .62), ('Leg', .64), ('Neck', .74)):   # Haut und Knochen
        for s in (('Left', 'Right') if k != 'Neck' else ('',)):
            a, b = f.J['mixamorig:' + s + k]; ax = (b - a)/np.linalg.norm(b - a); d = f.V - a; ac = a + np.outer(np.clip(d @ ax, -.5, np.linalg.norm(b - a) + .5), ax); g = w(s + k)[:, None]; f.V += (ac - f.V)*g*(1 - z)*(1 - .45*np.exp(-(((f.V - a) @ ax)/.7)**2) - .30*np.exp(-(((f.V - b) @ ax)/.6)**2))[:, None]
    g = w('Spine', 'Spine1', 'Spine2', 'Hips', 'LeftShoulder', 'RightShoulder')[:, None]*np.clip(1.25 - np.abs(V[:, 0:1])/1.9, 0, 1); f.V[:, 0:1] *= 1 - .16*g; f.V[:, 2:3] *= 1 - .10*g; f.Nk = N = normalen(f.V, koerper())
    # Rippen, Schluesselbein, Bauch eingefallen, Wirbel
    y0, y1 = f.g('Spine1')[1], f.g('Neck')[1]; ru = SK(w('Spine1', 'Spine2')*1.2)*SK((y1 - .55 - V[:, 1])/.4)*SK((V[:, 1] - y0 + .5)/.4); ph = (V[:, 1] + .30*np.abs(V[:, 0]) - .28*V[:, 2])*2*np.pi/.42; ri = np.sin(ph)
    vorn = SK((np.abs(V[:, 0]) - .12)/.25); f.V += N*(ru*vorn*(.055*ri - .035))[:, None]
    bau = np.exp(-((V[:, 1] - f.g('Spine')[1] - .25)/.75)**2)*(V[:, 2] > 0)*SK(w('Spine', 'Spine1', 'Hips')*1.3); f.V[:, 2] -= bau*.42
    C = f.hautfarbe; mix_ = lambda c, g: C.__setitem__(slice(None), C*(1 - g[:, None]) + hexc(c)*g[:, None])
    mix_('#8f8e95', ru*vorn*np.clip(-ri, 0, 1)*.55); mix_('#8f8e95', bau*.30)
    zr = f.V[(w('Spine', 'Spine1', 'Spine2') > .5) & (np.abs(f.V[:, 0]) < .3)]; WS = []
    for y in np.arange(f.g('Hips')[1] + .1, y1 + .5, .36): q = zr[np.abs(zr[:, 1] - y) < .25]; WS.append([0, y, q[:, 2].min()]) if len(q) else None
    punkte_an(f, np.array(WS), [.17]*len(WS), .17, '#e2e2dc', .4)
    for s in ('Left', 'Right'): punkte_an(f, [f.g(s + 'ForeArm'), f.g(s + 'Hand'), f.g(s + 'Leg')], [.34, .22, .42], .10, '#b4aeb2', .35)
    # Haut: blaeuliche Flecken, dunkle Fingerspitzen
    for _ in range(150):
        c = f.V[rng.integers(len(f.V))]; r = rng.uniform(.12, .5); g = np.exp(-(np.linalg.norm(f.V - c, axis=1)/r)**2)*rng.uniform(.10, .30); mix_(rng.choice(['#9d9fae', '#b3a9ac', '#e4e4de', '#a6a79f']), g)
    for s in ('Left', 'Right'):
        for fi in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'): g = np.exp(-(np.linalg.norm(f.V - f.g(s + 'Hand' + fi + '3', 1), axis=1)/.30)**2); mix_('#55505c', g*.75)
    f.f['nagel'] = '#6f6a68'
    # Gesicht: tiefe Hoehlen, duenne Haut
    kf = w('Head')*(V0[:, 2] > .3)
    for s in (1, -1): f.V[:, 2] -= .10*kf*np.exp(-(((V0[:, 0] - .43*s)/.15)**2 + ((V0[:, 1] - 6.80)/.20)**2)); mix_('#77727c', .55*kf*np.exp(-(((V0[:, 0] - .45*s)/.13)**2 + ((V0[:, 1] - 6.80)/.20)**2)))
    # Viermal so weit: eigene Mundform "maul". Kinn faehrt senkrecht nach unten, die Wangen ziehen sich zu Straengen
    k = f.M['kiefer']; s_ = np.clip(-k[:, 1], 0, None); s_ = np.clip(s_/np.percentile(s_[s_ > 1e-4], 82), 0, 1); f.M['maul'] = np.stack([-V0[:, 0]*.30*s_, -MAUL*s_, .10*s_], 1)
    q = f.hinten; tf = SK((V0[:, 2].max() - V0[q, 2])/.45); f.V[q, 0] *= 1 - .42*tf; f.V[q, 2] -= .22*tf; f.M['maul'][q, 2] -= .30*s_[q]
    S = f.st; S.strich([(.155, 7.225), (.21, 7.300), (.31, 7.344), (.40, 7.334), (.47, 7.296), (.525, 7.27)], .024, '#2a2430', 30, 'mitte', True, heben=.010)
    monster_adern(f, rng); f.striche_gesicht().augen(glanz=False).mund()
    for t in f.teile['mund']:
        j = t.M['kiefer']; u = np.linalg.norm(j, axis=1) > 1e-5; t.M['maul'] = np.where(u[:, None], np.array([0, -MAUL*.97, .06]), 0.)
    h = Haft(f)
    for s in (1, -1):   # Mundwinkel eingerissen, Haut zieht Faeden, die mit dem Kiefer lang werden
        S.strich([(.25*s, 6.61), (.33*s, 6.65), (.41*s, 6.73), (.46*s, 6.83)], .034, '#4b2a30', 24, 'ende', heben=.010); S.strich([(.25*s, 6.61), (.34*s, 6.62), (.42*s, 6.60)], .018, '#6a4a50', 18, 'ende', heben=.010)
        for x in (.09, .19, .245): monster.faden(h, (x*s, 6.655), (x*s*1.02, 6.545), .011, '#b9aeb0', durch=.0)
        for q in range(5): y = 6.92 - .13*q; S.strich([(.56*s, y + .12), (.50*s, y), (.47*s, y - .16)], .010, '#6f6874', 14, 'mitte', heben=.009)
        S.strich([(.155*s, 7.20), (.30*s, 7.085), (.47*s, 7.15), (.52*s, 7.26)], .020, '#3f3a48', 26, 'mitte', heben=.009)
    for i, x in enumerate(np.linspace(-.215, .215, 10)): monster.zahn(h, x, 6.648 - .02*abs(x), (x*.5 + rng.normal(0, .06), -1, .10), rng.uniform(.13, .21), .024, rng.choice(['#cfc7ae', '#bdb294', '#d8d2be']), .03, rng.uniform(-.12, .12))
    for i, x in enumerate(np.linspace(-.19, .19, 9)): monster.zahn(h, x, 6.545 + .02*abs(x), (x*.4 + rng.normal(0, .06), 1, .10), rng.uniform(.09, .15), .022, rng.choice(['#cfc7ae', '#bdb294']), .03, rng.uniform(-.12, .12))
    f.fertig(AUS + 'wesen.glb')
def monster_adern(f, rng):
    for s in (1, -1):
        for P in ([(.40*s, 7.60), (.46*s, 7.80), (.40*s, 8.02)], [(.20*s, 7.62), (.16*s, 7.86), (.22*s, 8.08)], [(.40*s, 7.12), (.44*s, 6.96), (.36*s, 6.80)]): monster.ader(f, P, rng, .010, '#7f7f98', 3 if P[0][1] > 7.5 else 0)
ARM = (1.62, 1.78); MAUL = 1.55


# ------------------------------------------------------------------ Hochzeitsfoto: Oma und Opa als junges Paar (echte Figuren, nur fuer das Bild an der Wand)
koepfe.KOEPFE['scp096.oma'] = K_(dict(kopf=[('rund', .55), ('oval', .4)], kiefer=[('weich', .6)], augen=['mandel', ('gross', .7)], nase=[('stups', .5), ('kurz', .3)], mund=[('voll', .35), ('breit', .4)], ohr=('klein', .6), wange=[('pausbacken', .35), ('hoch', .35)], koerper=('schmal', .3)),
    dict(jung=1, lidform='rund', form='bogen', brauen=.040, braue='#4a2a1c', nase='fluegel', wimpern=4, ecken='hoch', kinn=0), dict(haut='#ecc4a6', lippe='#b0504e', wange='#dc8f7c'), augen=dict(rp=.15, ri=.42, iris='#6a7a3c'))
koepfe.KOEPFE['scp096.opa'] = K_(dict(kopf=[('eckig', .5), ('lang', .35)], kiefer=[('kantig', .6), ('grube', .5)], augen=['mittel'], nase=[('gerade', .6), ('gross', .25)], mund=[('breit', .4)], ohr=('gross', .45), wange=('hoch', .4), koerper=('schmal', .5)),
    dict(jung=1, form='bogen', brauen=.060, braue='#241812', lidform='zart', nase='gerade', falten=0, ecken='hoch', kinn='grube'), dict(haut='#dcae8e', lippe='#a5685c', wange='#cf8d76'), augen=dict(rp=.15, ri=.40, iris='#5c3d22'))
def rosen(f, knochen, c, r, n, farben, seed=5):
    """Blumenstrauss: Rosen aus Blattschalen, dazwischen Blaetter, Stiele mit Schleife."""
    from alle import dreh, rotx, rotz
    rng = np.random.default_rng(seed); c = np.array(c, float); ga = np.pi*(3 - np.sqrt(5))
    for i in range(n):
        u = np.sqrt((i + .5)/n); a = i*ga; d = np.array([u*np.cos(a), .75*u*np.sin(a), np.sqrt(max(0, 1 - .8*u*u))]); p = c + d*r*np.array([1, 1, .62]); q = r*.34*rng.uniform(.85, 1.15); R = rotx(90 - np.degrees(d[1])*.9) if 0 else rotx(90)
        for k, (g, o) in enumerate(((1., 0.), (.72, .20), (.42, .36))): f.an(knochen, dreh([(0, 0 + o*q), (g*q*.55, .10*q + o*q), (g*q, .55*q + o*q), (g*q*.90, .95*q + o*q), (g*q*.72, .80*q + o*q)], 14, p=p, farbe=farben[(i + k) % len(farben)], rot=R), name='strauss', kante=.5)
    for i in range(10): a = 2*np.pi*i/10; p = c + np.array([np.cos(a)*r*1.05, np.sin(a)*r*.80, .10*r]); f.an(knochen, dreh([(0, 0), (.16*r, .18*r), (.12*r, .42*r), (0, .62*r)], 6, p=p, farbe='#4d6a48', rot=rotz(np.degrees(a) - 90)), name='blatt', kante=.5)
    f.an(knochen, dreh([(.17*r, 0), (.13*r, -.75*r), (.20*r, -1.5*r), (0, -1.5*r)], 12, p=c, farbe='#5c7a50', rot=rotx(-6)), name='stiel', kante=.6); f.an(knochen, dreh([(.21*r, -.55*r), (.24*r, -.66*r), (.21*r, -.80*r)], 14, p=c, farbe='#f3eee2', rot=rotx(-6)), name='band', kante=.6)
def oma():
    from alle import GROSS, region, rock, schleier, dreh
    f = Figur(dict(id='scp096.oma', name='Oma', kopf=1.08, makro=dict(gender=0, age=.50, muscle=.40, weight=.42, height=.50), form={**GROSS, 'mouth/mouth-angles-up': .6}))
    haut_leben(f, 21, '#dc9a84', '#d8b096'); f.striche_gesicht().augen().mund(zahn='#f6f1e6')
    f.haar(dict(pony=25, seite=-24, hinten=-44, langvorn=1.3, lang=1.2, farbe='#6e3520', breite=13, wild=.45, dicke=.13, bausch=.6, scheitel=-22, reihen=4, stirn=36), 5); dutt(f, '#6e3520', .56, 46)
    f.kleid('toigo_ballet_flats', ['#efe8da'])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.6), .05, '#dcd4c4', falten=.03, mu=['spitze', '#b9ad95', 3.4]); rock(f, .45, 1.05, '#dcd4c4', falten=1, mu=['spitze', '#c4b89f', 2.4]); kragenring(f, '#efe7d6', .30, 0, .30, .34); schleier(f)
    f.fertig(AUS + 'oma.glb')
def opa():
    from alle import GROSS, brille, knoepfe
    f = Figur(dict(id='scp096.opa', name='Opa', kopf=1.10, makro=dict(gender=1, age=.46, muscle=.34, weight=.36, height=.50), form={'mouth/mouth-angles-up': .5}))
    haut_leben(f, 33, '#c98a70', '#c49e84'); f.striche_gesicht().augen().mund(zahn='#f2ecdf')
    f.haar(dict(pony=26, seite=-8, hinten=-40, farbe='#2c1d14', wild=.35, dicke=.12, breite=13, scheitel=-26, reihen=3, stirn=42), 8)
    f.kleid('toigo_suit_with_jacket_and_bowtie', ['#565b66', '#e9e2d2', '#2a2c33', '#565b66']).kleid('shoes03', ['#121014']); brille(f, '#141216')
    ks = f.kopf; E = [f.V[gruppe(g)] for g in ('helper-l-eye', 'helper-r-eye')]; z = max(e[:, 2].max() for e in E) + .20*ks   # dunkle Glaeser: Opa ist blind
    for e in E:
        c = e.mean(0); R = np.ptp(e[:, 0])/2*1.62; sx = np.sign(c[0]); V = [(c[0] + sx*.02, c[1] - .05, z + .035)]; T = []
        for k in range(28): a = 2*np.pi*k/28; V.append((c[0] + sx*.02 + R*np.cos(a)*1.03, c[1] - .05 + R*.98*np.sin(a), z - .02 - .10*abs(np.cos(a))*(np.cos(a)*sx > 0)))
        for k in range(28): T.append((0, 1 + k, 1 + (k + 1) % 28))
        f.an('Head', (np.array(V), np.array(T), np.tile(hexc('#17141a'), (len(V), 1))), name='glas_dunkel', kante=.6)
    f.fertig(AUS + 'opa.glb')

M_RONJA = dict(gender=0, age=.54, muscle=.46, weight=.42, height=.56)
ALLE = dict(ronja=ronja, wesen=wesen, oma=oma, opa=opa, hand=lambda: hand('hand', 'scp096.ronja', M_RONJA, RH, '#d07f68'), handl=lambda: hand('handl', 'scp096.ronja', M_RONJA, RH, '#d07f68', links=True))
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x](); print(x, os.path.getsize(AUS + x + '.glb')//1024, 'KB', flush=True)
