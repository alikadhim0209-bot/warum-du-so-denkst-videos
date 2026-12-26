"""Figuren fuer "Der Schacht hinter deinem Haus": Jonas (Mitte 20, rotblond, senfgelber Strickpullover), der Chef (um 60, heller Mantel, gestreifte Krawatte, runde gelbe Brille),
Haende einzeln (Handgelenk = 0, Finger nach +Z, Handruecken nach +Y, Meter): deine rechte und linke, dazu die rechte von Jonas.
Aufruf: MH_DATA=/tmp/mhdata python3 bau/schacht.py [jonas chef hand handl jhand]  ->  web/modelle/sc-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
from alle import kragenring, brille, halbglatze
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/sc-')
koepfe.KOEPFE['sc.jonas'] = koepfe.k(dict(kopf=[('eierkopf', .72), ('schmal', .2)], kiefer=[('lang', .55), ('grube', .35), ('weich', .15)], augen=[('gross', .55)], nase=[('stups', .35), ('lang', .38)], mund=[('breit', .75), ('hoch', .35), ('duenn', .35)], ohr=[('abstehend', .35), ('rund', .3)], wange=[('hoch', .5), ('hohl', .25)], koerper=[('schmal', .9), ('langbeinig', .5)]),
    dict(jung=1, lidform='rund', form='normal', brauen=.026, braue='#b9793f', nase='stups', wimpern=0, unter=0, ecken=0, kinn=0, ringe=0, falten=0), dict(haut='#f1cdb2', lippe='#d18f7d', wange='#ecA890', ringstark=0), augen=dict(rp=.125, ri=.40, iris='#7fb3c4'))
koepfe.KOEPFE['sc.chef'] = koepfe.k(dict(kopf=[('eckig', 1.1), ('breit', .7), ('flach', .4)], kiefer=[('doppel', 1.15), ('breit', .7)], augen=[('klein', .7), ('saecke', .9)], nase=[('knolle', 1.35)], mund=[('duenn', 1.0), ('runter', .5)], ohr=[('lang', 1.35)], wange=[('haengend', .8)], stirn=[('niedrig', .3)], koerper=[('fass', .8), ('kurzhals', 1.2), ('bauch', .5), ('kurzbeinig', .6)]),
    dict(form='tief', brauen=.055, braue='#6f675f', lidform='schlupf', nase='knolle', falten=2, stirn=2, ecken='runter', kinn='doppel', ringe=2, unter=.012), dict(haut='#dba58a', lippe='#9c6058', wange='#c97a66', ring='#8d5a5a', ringstark=.55), augen=dict(rp=.12, ri=.36, iris='#5d5a48'))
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

def buesche(f, farben, wege, seed=3, haube=None, kante=.35):
    """Haar aus einzelnen Straehnen. wege = [(a0, e0, a1, e1, Breite, Dicke, Abstand Anfang/Mitte/Ende, Biegung)], Winkel in Grad (0 = vorn, 90 = links).
    haube = (Funktion Azimut -> Hoehe des Ansatzes, Farbe, Dicke): dunkle Unterlage, damit keine Kopfhaut durchscheint"""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; D = np.radians; rng = np.random.default_rng(seed); V = []; T = []; C = []; n0 = 0
    if haube:
        an, fa, di = haube; na, ne = 90, 12
        for i in range(na + 1):
            a = 4*i; e0 = an(a)
            for j in range(ne + 1): V.append(K.p(D(a), D(e0 + (88 - e0)*j/ne), di*min(1, j/2. + .02))); C.append(hexc(fa))
        for i in range(na):
            for j in range(ne): a, b = i*(ne+1)+j, (i+1)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
        n0 = len(V)
    for a0, e0, a1, e1, br, di, (o0, o1, o2), bieg in wege:
        L = 11; u = np.linspace(0, 1, L); w = np.sin(np.pi*u)
        A = a0 + (a1 - a0)*u + bieg*w; E = e0 + (e1 - e0)*u; off = o0*(1-u)**2 + o1*2*u*(1-u) + o2*u*u
        P = np.array([K.p(D(x), D(y), q) for x, y, q in zip(A, E, off)]); N = np.array([K.richt(D(x), D(y)) for x, y in zip(A, E)])
        tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); q = np.cross(tg, N); q /= np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9)
        b = br*S*np.minimum(1, .35 + u*3)*np.sqrt(np.clip((1 - u)/.55, 0, 1))*.5; h = di*S*np.minimum(1, .3 + u*3)*np.clip((1 - u)*3, 0, 1)
        c = hexc(farben[rng.integers(len(farben))])*(1 + rng.uniform(-.08, .08)); V0 = []
        for sx, hh, fc in ((-1, -.2, .80), (-.35, .8, 1.), (.35, .8, 1.06), (1, -.2, .86)): V0.append(P + q*(b*sx)[:, None] + N*(h*hh)[:, None]); C += [c*fc*(.80 + .20*min(1, x*3)) for x in u]
        V += list(np.vstack(V0))
        for k in range(3):
            for j in range(L - 1): x, y = n0+k*L+j, n0+(k+1)*L+j; T += [(x, y, x+1), (x+1, y, y+1)]
        n0 += 4*L
    V = np.array(V); f.dazu('haare', Teil(V, T, np.clip(np.array(C), 0, 1), np.tile(f.nur('Head'), (len(V), 1)), kante=kante)); return f

def dreiz(a): return (a + 180) % 360 - 180

def haar_jonas(f):
    """kurz, weich, zur Seite gestrichen; unregelmaessiger Ansatz mit leichten Geheimratsecken, ein Wirbel, lose Spitzen in der Stirn"""
    rng = np.random.default_rng(12); W = []
    an = lambda a: float(np.interp(abs(dreiz(a)), [0, 18, 34, 46, 56, 66, 80, 96, 104, 125, 180], [30, 31, 35, 31, 18, 2, -14, -10, -8, -28, -38])) + 1.6*np.sin(a*.21) + 1.2*np.sin(a*.47 + 1)
    # Deckhaar: vom Scheitel links quer herueber, in mehreren Lagen
    for lage in range(4):
        for a in np.arange(-66, 67, 2.7):
            a += rng.uniform(-3, 3); e0 = an(a) + lage*11 + rng.uniform(-3.5, 2.5); l = rng.uniform(26, 38); W.append((a, e0, a - rng.uniform(18, 46) - lage*5, min(86, e0 + l), rng.uniform(.045, .105), .034, (.015 + .03*lage, .15 + .05*lage + rng.uniform(0, .05), .10 + .05*lage), rng.uniform(-7, 5)))
    # Oberkopf und Wirbel hinten
    for lage in range(3):
        for a in np.arange(0, 360, 5.0): a += rng.uniform(-4, 4); W.append((a + 40, 84 - lage*4, a, 46 - 12*lage + rng.uniform(-6, 6), rng.uniform(.06, .13), .04, (.12, .20 + rng.uniform(0, .05), .10 + .02*lage), rng.uniform(-9, 9)))
    # Seiten und Hinterkopf: kurz, nach unten und hinten
    for lage in range(4):
        for a in np.arange(56, 305, 3.0):
            a += rng.uniform(-3, 3); x = an(a); s = np.sign(dreiz(a)) or 1; oben = 40 - lage*9 + rng.uniform(-4, 4); W.append((a, oben, a + s*rng.uniform(2, 12), max(x + rng.uniform(-3, 4), oben - rng.uniform(26, 44)), rng.uniform(.045, .10), .028, (.09, .11 + rng.uniform(0, .03), .035), rng.uniform(-4, 4)))
    # kurze Ansatzhaerchen: feine, ungleiche Spitzen statt einer Kante
    for a in np.arange(-64, 65, 2.1): a += rng.uniform(-1, 1); x = an(a); W.append((a, x - rng.uniform(.5, 3.2), a - rng.uniform(3, 14), x + rng.uniform(6, 13), rng.uniform(.035, .075), .015, (.008, .05, .06), rng.uniform(-3, 3)))
    # lose Straehnen in die Stirn
    for a, l, d in ((-14, 11, 9), (-8, 15, 12), (3, 8, 7), (21, 9, 10), (-27, 7, 6)): W.append((a + 16, an(a) + 20, a - d*.4, an(a) - l, .085, .03, (.16, .20, .055), -6))
    # abstehende Haerchen am Wirbel
    for i in range(16): a = rng.uniform(0, 360); W.append((a, rng.uniform(58, 80), a + rng.uniform(-20, 20), rng.uniform(40, 62), .05, .02, (.16, .30, rng.uniform(.24, .36)), 0))
    return buesche(f, ['#c98142', '#d9934f', '#b56c33', '#e0a261', '#a75f2c'], W, 12, (lambda a: an(a) + 3.5, '#a8662f', .10))

def haar_chef(f):
    """echter Haarkranz: duenn auslaufend, hinter die Ohren gekaemmt, wenige lange Haare ueber die Glatze"""
    rng = np.random.default_rng(4); W = []
    top = lambda a: 22 + 9*np.sin(np.radians((abs(dreiz(a)) - 62)*1.4)) + 3*np.sin(a*.33); un = lambda a: float(np.interp(abs(dreiz(a)), [60, 84, 110, 180], [6, -6, -30, -38]))
    for lage in range(5):
        for a in np.arange(66, 295, 3.2):
            a += rng.uniform(-3, 3); s = np.sign(dreiz(a)) or 1; oben = top(a) - lage*9 + rng.uniform(-4, 5); W.append((a - s*4, oben, a + s*rng.uniform(8, 20), max(un(a) + rng.uniform(-4, 5), oben - rng.uniform(24, 40)), rng.uniform(.05, .12), .032, (.012, .13 + .02*lage + rng.uniform(0, .05), .05), rng.uniform(-4, 4)))
    for a in np.arange(64, 297, 3.1): a += rng.uniform(-1.5, 1.5); s = np.sign(dreiz(a)) or 1; W.append((a, top(a) + rng.uniform(1, 9), a + s*rng.uniform(4, 14), top(a) - rng.uniform(8, 18), rng.uniform(.03, .06), .012, (.006, .06, .08), rng.uniform(-3, 3)))
    for i in range(9): e = 40 + i*4.2 + rng.uniform(-1.5, 1.5); W.append((78, e*.75 + 4, -74 + rng.uniform(-8, 8), e*.8 + rng.uniform(-3, 6), rng.uniform(.022, .042), .012, (.02, .05, .03), 0))
    return buesche(f, ['#8f877c', '#a29a8e', '#776f65', '#b4ada2', '#6a625a'], W, 4, None)

def ungleich(f, k=1., links=1):
    """kein Gesicht ist spiegelgleich: alles gemeinsam sanft verschoben (Haut, Augen, Zaehne, Striche)"""
    from functools import partial
    import figur
    alt = figur.glb; au = f.V[gruppe('helper-l-eye')].mean(0); br = au[0]; ya = au[1]; q = f.kopf*f.masst()
    def w(V):
        x, y, z = V.T; vorn = 1/(1 + np.exp(-(z - (au[2] - .55*q))/(.12*q))); g = lambda m, b, t: np.exp(-((t - m)/(b*q))**2); s = np.tanh(x/(.16*q)); dy = -.022*s*g(ya + .02*q, .22, y) + .020*s*g(ya - .66*q, .15, y) - .018*s*g(ya + .24*q, .10, y); dx = .030*g(ya - .34*q, .17, y)*np.exp(-(x/(.17*q))**2) + .022*g(ya - 1.0*q, .30, y)
        return V + (np.stack([dx*links, dy*links, 0*x], 1)*q*k)*vorn[:, None]
    def neu(pfad, out, bones, extras):
        for nm, t, _ in out:
            if len(t.V): t.V = w(np.asarray(t.V, float))
        figur.glb = alt; return alt(pfad, out, bones, extras)
    figur.glb = neu; return f

def brauenhaar(f, P, farben, lang=.05, dick=.012, n=17, seed=5):
    """Brauen aus einzelnen kurzen Haaren, links und rechts nicht gleich"""
    from figur import kurve
    rng = np.random.default_rng(seed); K = kurve(P, 40)
    for sx in (1, -1):
        for i in range(n):
            u = i/(n - 1); x, y = K[int(u*39)]; w = np.radians(np.interp(u, [0, .4, 1], [80, 38, -12]) + rng.uniform(-12, 12)); l = lang*np.interp(u, [0, .5, 1], [.9, 1.1, .7])*rng.uniform(.8, 1.25); x += rng.uniform(-.006, .006); y += rng.uniform(-.010, .006) - l*.35*np.sin(w)
            f.st.strich([(sx*x, y), (sx*(x + l*.5*np.cos(w)), y + l*.5*np.sin(w) + .003), (sx*(x + l*np.cos(w)), y + l*np.sin(w))], dick*rng.uniform(.8, 1.2), farben[rng.integers(len(farben))], 5, 'ende', heben=.013)

def flecken(f, L):
    """Altersflecken, Muttermale: [(x, y, Groesse, Farbe)]"""
    for x, y, d, c in L: f.st.strich([(x - d*.5, y), (x, y + d*.12), (x + d*.5, y)], d*.8, c, 8, 'mitte', heben=.006)

def jonas():
    f = Figur(dict(id='sc.jonas', name='Jonas (Schacht)', kopf=1.04, makro=dict(gender=1, age=.60, muscle=.55, weight=.30, height=.82), strecken=dict(Neck=1.18), farben=dict(ringstark=0)))
    sprossen(f, 44); stoppeln(f); f.striche_gesicht().augen().mund(zahn='#f7f2e6', gross=1.06)
    haar_jonas(f); brauenhaar(f, [(.10, 7.555), (.22, 7.60), (.36, 7.615), (.50, 7.55)], ['#b06a30', '#c98445', '#9c5a28']); flecken(f, [(.47, 6.78, .030, '#8a5236')])
    f.kleid('toigo_wool_pants', ['#4a4f45']).kleid('toigo_ankle_boots_male', ['#4b3526']).kleid('toigo_fisherman_sweater', ['#d3a02c'], lift=.11, falten=.055, mu={0: ['streifen', '#b98620', 5.5]}); buendchen(f, '#c08e24'); ungleich(f, 1.0); f.fertig(AUS + 'jonas.glb')

def chef():
    f = Figur(dict(id='sc.chef', name='Der Chef (Schacht)', kopf=1.02, makro=dict(gender=1, age=.82, muscle=.5, weight=.84, height=.34)))
    f.striche_gesicht().augen().mund(zahn='#e0d4b4'); haar_chef(f); brauenhaar(f, [(.07, 7.475), (.20, 7.505), (.36, 7.525), (.52, 7.48)], ['#8d857b', '#5f574e', '#b0a89c'], .085, .015, 20, 8); flecken(f, [(-.44, 7.62, .060, '#b98a68'), (-.36, 7.70, .034, '#b98a68'), (.30, 7.78, .050, '#bd8c6b'), (.52, 7.35, .045, '#b98a68'), (.50, 6.86, .034, '#7c4a38')])
    f.kleid('toigo_male_suit_tie_and_jacket', ['#d9cdb2', '#7b2f36', '#eef0ee', '#7b2f36'], teile=False, lift=.05, mu={1: ['streifen', '#e3c25a', 6.], 3: ['streifen', '#e3c25a', 6.]}).kleid('shoes03', ['#2a1d16']); brille(f, '#f2c30d'); ungleich(f, 1.2, -1); f.fertig(AUS + 'chef.glb')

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
