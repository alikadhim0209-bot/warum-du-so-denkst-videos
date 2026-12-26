"""Figuren fuer "Er hat meine Schuhe": Nele (Kopf und Oberkoerper), Haende einzeln: Jonas/Wesen (rechts), Nele (links, rechts).
Haende liegen in eigenem Achsenkreuz: Handgelenk = 0, Finger nach +Z, Handruecken nach +Y, Meter. Aufruf: MH_DATA=/tmp/mhdata python3 bau/unterbett.py [nele hand nhand nhandl]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
from alle import kragenring
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/ub-')
koepfe.KOEPFE['ub.nele'] = koepfe.k(dict(kopf=[('breit', .45), ('oval', .5)], kiefer=[('weich', .7)], augen=[('gross', .42), ('weit', .45)], nase=[('stups', .35), ('breit', .2)], mund=('voll', .55), ohr=('gross', .25), wange=[('hoch', .5), ('pausbacken', .15)], koerper='birne'),
    dict(jung=1, lidform='mandel', form='gerade', brauen=.036, braue='#5a3d20', nase='fluegel', wimpern=0, lid=.009, unter=0, ecken=0, kinn=0), dict(haut='#efc6a6', lippe='#b3625a', wange='#e8a88c'), augen=dict(rp=.14, ri=.40, iris='#5c7862'))
koepfe.KOEPFE['ub.mann'] = koepfe.k(dict(koerper='schmal'))

def locken(f, farbe='#8a6434', n=1250, seed=3):
    K = f.kf; rng = np.random.default_rng(seed); W1 = f.nur('Head'); S = K.skal; c0 = hexc(farbe); V = []; T = []; C = []; o = 0; k = 0
    def ansatz(a): d = abs((np.degrees(a) + 180) % 360 - 180); return np.interp(d, [0, 35, 58, 78, 100, 125, 180], [29, 26, 11, 2, -10, -32, -42])
    for i in range(n):
        y = 1 - (i + .5)/n*1.62; a = i*2.399963 % (2*np.pi); e = np.arcsin(np.clip(y, -1, 1))
        if np.degrees(e) < ansatz(a) + 2: continue
        N = K.richt(a, e); p = K.p(a, e, .0); ab = np.array([0, -1., 0]); ax = N*.75 + ab*(.45 + .3*(y < .3)) + rng.normal(0, .30, 3); ax /= np.linalg.norm(ax)
        u = np.cross(ax, [.3, .2, .9]); u /= np.linalg.norm(u); v = np.cross(ax, u); R = rng.uniform(.052, .088)*S; r = rng.uniform(.019, .029)*S; tu = rng.uniform(1.6, 2.6); L = rng.uniform(.26, .42)*S; ph = rng.uniform(0, 6.28); s = 1 if i % 2 else -1; m = 22; q = 5
        t = np.linspace(0, 1, m); w = ph + s*t*tu*2*np.pi; Rr = R*np.interp(t, [0, .2, .8, 1], [.55, 1, 1, .55]); P = p + N*.03 + np.outer(t*L, ax) + (Rr*np.cos(w))[:, None]*u + (Rr*np.sin(w))[:, None]*v
        tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); A = np.cross(tg, ax); A /= np.linalg.norm(A, axis=1, keepdims=True); B = np.cross(tg, A); rr = r*np.sqrt(np.clip(np.minimum((t + .05)*6, (1.02 - t)*4), .03, 1)); g = rng.uniform(.78, 1.18)
        for j in range(q): z = 2*np.pi*j/q; V.append(P + (rr*np.cos(z))[:, None]*A*1.35 + (rr*np.sin(z))[:, None]*B); C.append(np.outer(np.interp(t, [0, .5, 1], [.62, 1, 1.05])*g, c0))
        T += [t3 for j in range(q) for x in range(m-1) for t3 in ((o+j*m+x, o+((j+1) % q)*m+x, o+j*m+x+1), (o+j*m+x+1, o+((j+1) % q)*m+x, o+((j+1) % q)*m+x+1))]; o += q*m
    V = np.vstack(V); T = np.array(T); f.dazu('haare', Teil(V, T, np.vstack(C), np.tile(W1, (len(V), 1)), art='stoff', kante=.5))

def sommersprossen(f, n=46):
    rng = np.random.default_rng(11)
    for i in range(n): x = rng.uniform(.02, .60)*(1 if i % 2 else -1); y = 7.02 + rng.normal(0, .07) - abs(x)*.04; d = rng.uniform(.012, .021); f.st.strich([(x - d*.5, y), (x, y + .002), (x + d*.5, y)], d, '#b8764f', 8, 'mitte', heben=.007)

def revers(f, farbe, paspel):
    """Schlafanzugkragen: zwei liegende Lappen um den Hals, vorn offen."""
    c = f.g('Neck').copy(); names = f.names; w = np.zeros(len(f.kn)); w[f.kn.index('mixamorig:Spine2')] = 1
    for sg in (1, -1):
        nU, nV = 22, 7; P = []; C = []
        for i in range(nU):
            u = i/(nU-1); a = np.radians(180 - u*158)*sg; b = .34 + .50*u**1.4   # Breite nach vorn groesser
            for j in range(nV):
                v = j/(nV-1); r = .70 + b*v; y = .34 - .30*u + .10*np.sin(v*np.pi) - .34*v**1.2 - (.12*u)*v; P.append(c + np.array([np.sin(a)*r*1.10, y, np.cos(a)*r*.98 + .10*u])); C.append(hexc(paspel) if v > .9 else hexc(farbe))
        T = []
        for i in range(nU-1):
            for j in range(nV-1): q = i*nV + j; T += [(q, q+nV, q+1), (q+1, q+nV, q+nV+1)]
        if sg < 0: T = [t[::-1] for t in T]
        f.dazu('kleidung', Teil(np.array(P), T, np.array(C), np.tile(w, (len(P), 1)), kante=1.))

def lider(f, d=.026):
    """Lidstrich mit Wimpern direkt an der Oberlidkante (die Augen sind groesser als im Grundgesicht)."""
    S = f.st; S.strich([(.155, 7.238 - d*.4), (.21, 7.318 - d), (.31, 7.362 - d), (.40, 7.352 - d), (.47, 7.312 - d*.8), (.535, 7.285 - d*.6)], .020, '#0b090c', 30, 'anfang', True, heben=.010)
    for x, y, dx, dy in [(.42, 7.342, .045, .050), (.47, 7.308, .060, .040), (.51, 7.288, .060, .022)]: S.strich([(x, y - d*.8), (x + dx*.6, y - d*.8 + dy*.4), (x + dx, y - d*.8 + dy)], .013, '#0b090c', 6, 'ende', True)

def muede(f):
    """Schlaeft schlecht: weiche Augenringe (Farbe) mit feiner Falte darunter, dazu etwas Zeichnung in der Haut (Wangenroete, Schraffur, Falte an Nase und Stirn)."""
    rng = np.random.default_rng(4); V = f.V; C = f.hautfarbe; ink = '#8d5d55'; S = f.st
    for q, st, d in [('#d98f7c', .16, .30), ('#c79a86', .10, .16)]:   # unregelmaessige Flecken
        for i in range(26): x = rng.uniform(-.75, .75); y = rng.uniform(6.2, 7.0); g = np.exp(-((np.abs(V[:, 0] - x)/d)**2 + ((V[:, 1] - y)/d)**2))*(V[:, 2] > .2)*st; C[:] = C*(1 - g[:, None]) + hexc(q)*g[:, None]
    S.strich([(.15, 7.160), (.23, 7.085), (.34, 7.058), (.45, 7.085), (.52, 7.135)], .0105, '#6b4152', 26, 'mitte', True, heben=.008)   # Rand des Augenrings
    S.strich([(.21, 7.045), (.31, 7.012), (.42, 7.030)], .0062, ink, 18, 'mitte', True, heben=.008)
    for k in range(4): S.strich([(.50 + k*.034, 6.90 - k*.012), (.475 + k*.034, 6.81 - k*.012)], .0055, ink, 8, 'mitte', True, heben=.008)   # Schraffur auf der Wange
    S.strich([(.185, 6.86), (.235, 6.78), (.262, 6.69)], .0070, ink, 16, 'anfang', True, heben=.008)

def nele():
    f = Figur(dict(id='ub.nele', name='Nele (unter dem Bett)', kopf=1.05, makro=dict(gender=0, age=.52, muscle=.5, weight=.55, height=.3), farben=dict(ringstark=.62, ring='#8a5a70')))
    muede(f); sommersprossen(f); lider(f); f.striche_gesicht().augen().mund(zahn='#f6f1e6')
    f.haar(dict(pony=31, seite=6, hinten=-36, lang=0, dicke=.05, farbe='#6e4d28', breite=24, wild=.2, reihen=1, stirn=36)); locken(f)
    f.kleid('toigo_wool_pants', ['#5d7391'], mu={0: ['streifen', '#c9d3dd', 1.5]}).kleid('toigo_fisherman_sweater', ['#5d7391'], lift=.10, falten=.05, mu={0: ['streifen', '#7f93ad', 1.5]}); revers(f, '#5d7391', '#93a6bf'); f.fertig(AUS + 'nele.glb')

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

MANN = dict(gender=1, age=.60, muscle=.62, weight=.42, height=.6); FRAU = dict(gender=0, age=.44, muscle=.5, weight=.62, height=.3)
ALLE = dict(nele=nele, hand=lambda: hand('hand', 'ub.mann', MANN, '#d3a184', '#c2705a'), nhand=lambda: hand('nhand', 'ub.nele', FRAU, '#efc6a6', '#dc8a72'), nhandl=lambda: hand('nhandl', 'ub.nele', FRAU, '#efc6a6', '#dc8a72', links=True))
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x]()
