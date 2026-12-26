"""Figuren fuer "Der Schacht hinter deinem Haus": Jonas (Mitte 20, rotblond, senfgelber Strickpullover), der Chef (um 60, heller Mantel, gestreifte Krawatte, runde gelbe Brille),
Haende einzeln (Handgelenk = 0, Finger nach +Z, Handruecken nach +Y, Meter): deine rechte und linke, dazu die rechte von Jonas.
Aufruf: MH_DATA=/tmp/mhdata python3 bau/schacht.py [jonas chef hand handl jhand]  ->  web/modelle/sc-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
from alle import kragenring, brille, halbglatze
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/sc-')
koepfe.KOEPFE['sc.jonas'] = koepfe.k(dict(kopf=[('eierkopf', .72), ('schmal', .2)], kiefer=[('lang', .55), ('grube', .35), ('weich', .15)], augen=[('gross', .55)], nase=[('stups', .35), ('lang', .38)], mund=[('breit', .75), ('hoch', .35), ('duenn', .35)], ohr=[('abstehend', .35), ('rund', .3)], wange=[('hoch', .5), ('hohl', .25)], koerper=[('schmal', .9), ('langbeinig', .5)]),
    dict(jung=1, lidform='rund', form='normal', brauen=.040, braue='#b9793f', nase='stups', wimpern=0, unter=0, ecken=0, kinn=0, ringe=0, falten=0), dict(haut='#f1cdb2', lippe='#d18f7d', wange='#ecA890', ringstark=0), augen=dict(rp=.125, ri=.40, iris='#7fb3c4'))
koepfe.KOEPFE['sc.chef'] = koepfe.k(dict(kopf=[('eckig', 1.1), ('breit', .7), ('flach', .4)], kiefer=[('doppel', 1.15), ('breit', .7)], augen=[('klein', .7), ('saecke', .4)], nase=[('knolle', 1.35)], mund=[('duenn', 1.0), ('runter', .5)], ohr=[('lang', 1.35)], wange=[('haengend', .8)], stirn=[('niedrig', .3)], koerper=[('fass', .8), ('kurzhals', 1.2), ('bauch', .5), ('kurzbeinig', .6)]),
    dict(form='tief', brauen=.055, braue='#6f675f', lidform='schlupf', nase='knolle', falten=2, stirn=2, ecken='runter', kinn='doppel', ringe=0, unter=.01), dict(haut='#dba58a', lippe='#9c6058', wange='#c97a66', ringstark=0), augen=dict(rp=.12, ri=.36, iris='#5d5a48'))
koepfe.KOEPFE['sc.du'] = koepfe.k(dict(koerper='v'))

def sprossen(f, n=64):
    rng = np.random.default_rng(29)
    for i in range(n):
        x = rng.uniform(.0, .66)*(1 if i % 2 else -1); y = 7.05 + rng.normal(0, .085) - abs(x)*.02 + (.62 if i % 9 == 0 else 0); d = rng.uniform(.010, .023); f.st.strich([(x - d*.5, y), (x, y + .002), (x + d*.5, y)], d, ['#c07a4c', '#b56c42'][i % 2], 8, 'mitte', heben=.007)

def stoppeln(f):
    """kurzer rotblonder Bart an Kinn und Kiefer: viele kleine Striche in dunklerem Hautton"""
    rng = np.random.default_rng(7)
    for i in range(330):
        a = rng.uniform(-1, 1); u = rng.uniform(0, 1); x = a*.60; yu = 6.20 + .62*abs(a)**2.2; y = yu + u*(.20 + .34*abs(a)**1.5)
        if abs(x) < .33 and y > 6.47: continue
        d = rng.uniform(.018, .030); f.st.strich([(x, y), (x + a*.006, y - d)], .0065, ['#c98a5c', '#b97444', '#d39a6a'][i % 3], 5, 'mitte', heben=.006)

def buendchen(f, farbe, n=56):
    """gestricktes Halsbuendchen: liegt am Hals an und laeuft unten in den Pullover hinein"""
    c = f.g('Neck') + np.array([0, .02, .0]); sk = f.kopf*f.masst(); V = []; T = []; F = []; m = 6
    for i in range(n + 1):
        a = 2*np.pi*i/n; v = (1 + np.cos(a))/2; rp = .010*(i % 2)
        for r, y in ((.43, .02), (.475, .07), (.52, .03), (.55, -.08), (.58, -.20), (.56, -.42)): V.append(c + np.array([np.sin(a)*(r + rp), y - .20*v, np.cos(a)*(r + rp)*.98 + .06*v])*sk); F.append(hexc(farbe)*(.86 if i % 2 else 1.0))
    for i in range(n):
        for j in range(m - 1): a, b = i*m+j, (i+1)*m+j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); f.dazu('kragen', Teil(V, T, np.array(F), np.tile(f.nur('Spine2')*.6 + f.nur('Neck')*.4, (len(V), 1)))); return f

def jonas():
    f = Figur(dict(id='sc.jonas', name='Jonas (Schacht)', kopf=1.04, makro=dict(gender=1, age=.60, muscle=.55, weight=.30, height=.82), strecken=dict(Neck=1.18), farben=dict(ringstark=0)))
    sprossen(f, 44); stoppeln(f); f.striche_gesicht().augen().mund(zahn='#f7f2e6', gross=1.06)
    f.haar(dict(pony=34, seite=-2, hinten=-32, lang=0, dicke=.125, farbe='#d08a4a', breite=10.5, wild=2.9, reihen=4, stirn=40, scheitel=35, kante=.5), seed=12)
    f.kleid('toigo_wool_pants', ['#4a4f45']).kleid('toigo_ankle_boots_male', ['#4b3526']).kleid('toigo_fisherman_sweater', ['#d3a02c'], lift=.11, falten=.055, mu={0: ['streifen', '#b98620', 5.5]}); buendchen(f, '#c08e24'); f.fertig(AUS + 'jonas.glb')

def chef():
    f = Figur(dict(id='sc.chef', name='Der Chef (Schacht)', kopf=1.02, makro=dict(gender=1, age=.82, muscle=.5, weight=.84, height=.34), farben=dict(ringstark=0)))
    f.striche_gesicht().augen().mund(zahn='#e0d4b4'); halbglatze(f, '#8b8378')
    f.kleid('toigo_male_suit_tie_and_jacket', ['#d9cdb2', '#7b2f36', '#eef0ee', '#7b2f36'], teile=False, lift=.05, mu={1: ['streifen', '#e3c25a', 6.], 3: ['streifen', '#e3c25a', 6.]}).kleid('shoes03', ['#2a1d16']); rock(f, 3.2, .20, '#d9cdb2', falten=.6); brille(f, '#f2c30d'); f.fertig(AUS + 'chef.glb')

def teile2(V, T, *A):
    """Eine Loop-Unterteilung: Punkte glatt, uebrige Werte linear."""
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); Eu, inv, cnt = np.unique(E, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); n = len(V); m = len(T); rand = cnt == 1
    opp = np.zeros((len(Eu), V.shape[1])); np.add.at(opp, inv, np.vstack([V[T[:, 2]], V[T[:, 0]], V[T[:, 1]]])); mid = (V[Eu[:, 0]] + V[Eu[:, 1]])/2; ne = np.where(rand[:, None], mid, mid*.75 + opp/8)
    deg = np.zeros(n); S = np.zeros_like(V); np.add.at(deg, Eu.ravel(), 1); np.add.at(S, Eu[:, 0], V[Eu[:, 1]]); np.add.at(S, Eu[:, 1], V[Eu[:, 0]]); b = np.where(deg == 3, 3/16, 3/(8*np.maximum(deg, 1))); P = V*(1 - deg*b)[:, None] + S*b[:, None]
    rb = np.unique(Eu[rand]); P[rb] = V[rb]; e = inv.reshape(3, m) + n; a, bb, c = T.T; x, y, z = e
    T2 = np.vstack([np.stack(q, 1) for q in ((a, x, z), (bb, y, x), (c, z, y), (x, y, z))]); return (np.vstack([P, ne]), T2, *[np.vstack([q, (q[Eu[:, 0]] + q[Eu[:, 1]])/2]) for q in A])

def hand(nm, id_, makro_, haut, roetung, links=False, nagel=None, form_=None, linie='#2a1512'):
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
    for _, t, _ in out:
        t.V = mv(t.V); t.M = {k: (q @ R.T)*.1 for k, q in t.M.items()}; t.N = (t.N @ R.T)*(np.array([-1, 1, 1]) if links else 1)
        if links: t.T = t.T[:, ::-1]
    G = rig(); order = ['mixamorig:RightForeArm']
    def lauf(x): order.append(x); [lauf(k) for k in sorted(G) if G[k]['parent'] == x]
    lauf('mixamorig:RightHand'); order = [x for x in order if x in names2]; bones = [(x, order.index(G[x]['parent']) if G[x]['parent'] in order else -1, mv(J[x][0])) for x in order]; pm = [names2.index(x) for x in order]
    for _, t, _ in out: t.W = t.W[:, pm]
    glb(AUS + nm + '.glb', out, bones, {'name': nm, 'gelenke': {x.split(':')[1]: [mv(J[x][0]).tolist(), mv(J[x][1]).tolist()] for x in order}}); print(nm, len(V), 'Handlaenge', np.linalg.norm(mv(J['mixamorig:RightHandMiddle3'][1])).round(3))

MANN = dict(gender=1, age=.58, muscle=.68, weight=.48, height=.6); JM = dict(gender=1, age=.45, muscle=.42, weight=.28, height=.82)
ALLE = dict(jonas=jonas, chef=chef, hand=lambda: hand('hand', 'sc.du', MANN, '#c99a7c', '#b0614c'), handl=lambda: hand('handl', 'sc.du', MANN, '#c99a7c', '#b0614c', links=True), jhand=lambda: hand('jhand', 'sc.jonas', JM, '#f1cdb2', '#e08a70'))
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x]()
