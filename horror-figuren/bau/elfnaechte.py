"""Figuren fuer "Er liegt seit elf Naechten neben dir" (Buch buecher/kurz-d-elfnaechte.md): Du, der Fremde, der von oben.
Aufruf: MH_DATA=<ordner> python3 bau/elfnaechte.py [du fremder oben]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from elfnaechte_teile import *
import koepfe
from monster import _rohr, _basis
from alle import kragenring
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/elfnaechte-')
K_ = koepfe.k; KN = 'elfnaechte.'

def hose_rein(f, ab=-.62, luft=.075):
    """Hosenbund unter dem Hemd eng an die Haut legen (knapp darueber, nie darunter), damit am Saum nichts durchsticht."""
    from scipy.spatial import cKDTree
    hy = f.g('Hips')[1]; t = f.teile['kleidung'][0]; V = t.V; k = np.clip((V[:, 1] - (hy + ab)) / .14, 0, 1)
    d, i = cKDTree(f.V).query(V, k=6); W = 1/(d + .01); W /= W.sum(1, keepdims=True); H = (f.V[i]*W[..., None]).sum(1); m = np.array([0, 0, f.g('Hips')[2]]); r = H - m; r[:, 1] = 0; r /= np.linalg.norm(r, axis=1, keepdims=True) + 1e-6
    ab_ = ((V - H)*r).sum(1); ziel = np.where(ab_ > luft, luft, ab_); ziel = np.maximum(ziel, luft); t.V = V + r*((ziel - ab_)*k)[:, None]
    t.T = t.T[~(V[t.T][:, :, 1] > hy - .53).all(1)]      # unter dem Hemd ganz weg: niemand sieht es, nichts kann durchstechen

def hemd(f, farbe, rand, ab=.15, luft=.075):
    """T-Shirt aus der eigenen Haut: Ausschnitt eng am Hals, kurze Aermel, Saum ueber dem Hosenbund. Buendchen als Ring."""
    hy = f.g('Hips')[1]; ny = f.g('Neck')[1]; ea = np.linalg.norm(f.g('LeftForeArm') - f.g('LeftArm')); rumpf = region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Arm', 'Hips', ab=.62) & ~region(f, 'ForeArm', 'UpLeg', 'Leg', ab=.45)
    aus = lambda V: np.linalg.norm((V - f.g('LeftArm')), axis=1)
    def maske(V):
        o = rumpf & (V[:, 1] > hy - .62) & (V[:, 1] < ny + .10)
        for s in ('Left', 'Right'): a, b = f.J['mixamorig:' + s + 'Arm']; u = (V - f.g(s + 'Arm')) @ (f.g(s + 'ForeArm') - f.g(s + 'Arm'))/ea**2; o &= ~((u > .62) & region(f, 'Arm', 'ForeArm', ab=.5) & (np.sign(V[:, 0]) == (1 if s == 'Left' else -1)))
        h = np.linalg.norm((V - f.g('Neck'))*[1, .85, 1], axis=1); return o & (h > .62)
    hose_rein(f, ab=-.62 if luft < .1 else -1.25, luft=luft)
    f.huelle(maske, ab, farbe, falten=.045, glatt=4); t = f.teile['kleidung'][-1]
    # Raender als Wulst: offene Kanten des Netzes suchen
    E = np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1); Eu, n = np.unique(E, axis=0, return_counts=True); B = Eu[n == 1]; nb = {}
    for a, b in B: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
    offen = set(nb)
    while offen:
        s = offen.pop(); K = [s]
        while True:
            q = [x for x in nb[K[-1]] if x in offen]
            if not q: break
            offen.discard(q[0]); K.append(q[0])
        if len(K) < 12: continue
        P = t.V[K]; P = np.vstack([P, P[:1]])
        for _ in range(3): P[1:-1] = .5*P[1:-1] + .25*(P[:-2] + P[2:])
        V, T, C = _rohr(kurve3(P, 90), .055, hexc(rand), 7); W = t.W[K][np.argmin(((V[:, None] - t.V[K][None])**2).sum(2), 1)]; f.dazu('saum', Teil(V, T, C, W, kante=.35))

# ------------------------------------------------------------------ Du, 31: dunkle warme Haut, breite Nase, volle Lippen, dichte Locken, kurzer Vollbart, muede Augen
DH = '#94674c'
koepfe.KOEPFE[KN + 'du'] = K_(dict(kopf=[('oval', .5)], kiefer=[('kantig', .45)], augen=[('gross', .45), ('mandel', .3)], nase=[('breit', .45)], mund=[('voll', .75)], ohr=('klein', .3), wange=[('hoch', .5)], koerper=('v', .6)),
    dict(jung=1, form='gerade', brauen=.072, braue='#1a110d', lidform='mandel', nase='fluegel', lid=.026, unter=0, wimpern=4, ecken=0, kinn=0), dict(haut=DH, lippe='#8a4a40', wange='#9c604a', ringstark=.42, ring='#5a3440'), augen=dict(rp=.15, ri=.42, iris='#5a3418', weiss='#f3ece0'))
def du():
    f = Figur(dict(id=KN + 'du', name='Du', kopf=1.06, makro=dict(gender=1, age=.5, muscle=.68, weight=.46, height=.56, african=.45)))
    haut_leben(f, 61, '#a56a4e', '#7c5240', 26, .14); V = base()[0]; C = f.hautfarbe; rng = np.random.default_rng(6); kopf = f.W0[:, f.names.index('mixamorig:Head')]
    # kurzer Vollbart: dunkler Schatten mit sauberer Kante, darauf dichte kurze Haare; Lippen bleiben frei
    frei = 1 - np.exp(-((V[:, 0]/.27)**4 + ((V[:, 1] - 6.605)/.080)**4)); kante = 6.62 + .62*np.clip(np.abs(V[:, 0]) - .28, 0, 1); ba = SK((kante + .06 - V[:, 1])/.24)*SK((V[:, 2] + .10)/.9)*kopf*frei
    ob = np.exp(-(((np.abs(V[:, 0]) - .16)/.15)**4 + ((V[:, 1] - 6.775)/.045)**4))*(V[:, 2] > 1)*kopf*frei; b = np.clip(ba + ob*.9, 0, 1)*.62; C[:] = C*(1 - b[:, None]) + hexc('#33221b')*b[:, None]
    # Wangen und Nase ein wenig roetlicher, ganz weich
    ro = (np.exp(-(((np.abs(V[:, 0]) - .42)/.24)**2 + ((V[:, 1] - 6.98)/.20)**2)) + .7*np.exp(-((V[:, 0]/.16)**2 + ((V[:, 1] - 6.93)/.13)**2)))*(V[:, 2] > .3)*kopf*.20; C[:] = C*(1 - ro[:, None]) + hexc('#a55a4c')*ro[:, None]
    for i in range(900):
        x = rng.uniform(-.70, .70); y = rng.uniform(6.10, 6.98); ax = abs(x)
        if (ax/.29)**4 + ((y - 6.605)/.090)**4 < 1: continue
        if ax < .32 and y > 6.66:
            if not 6.735 < y < 6.825: continue
        elif y > 6.60 + .62*max(0, ax - .28): continue
        f.st.strich([(x, y + .016), (x*1.01, y - .004), (x*1.03, y - .026)], .0095, ['#1c110d', '#2b1b14', '#3a261b'][i % 3], 4, 'mitte', heben=.008)
    # Augenringe: elf schlechte Naechte
    for d, dd, fa in ((.0, .030, '#6e4038'), (.050, .010, '#5a332f')): f.st.strich([(.175, 7.165 - d*.8), (.25, 7.110 - d), (.34, 7.092 - d), (.44, 7.115 - d), (.50, 7.162 - d*.6)], dd, fa, 26, 'mitte', True, heben=.007)
    # Traene: laeuft im Liegen vom aeusseren Augenwinkel zur Schlaefe
    f.M['traene_seite'] = np.zeros_like(f.V); w = {'traene_seite': 1}
    for s in (1, -1):
        P = [(s*.49, 7.235), (s*.545, 7.215), (s*.59, 7.17), (s*.625, 7.11)]; f.st.strich(P, .026, '#a98a7c', 24, 'voll', False, .022, w); f.st.strich([(x, y + .008) for x, y in P[:3]], .010, '#efe9e4', 16, 'mitte', False, .030, w)
        f.st.strich([(s*.20, 7.212), (s*.31, 7.19), (s*.45, 7.215)], .014, '#d9cfc8', 18, 'mitte', False, .024, w)
    f.striche_gesicht().augen().mund(zahn='#f4efe4')
    f.haar(dict(stirn=44, pony=44, seite=6, hinten=-26, dicke=.05, reihen=1, farbe='#241610', wild=.3, breite=20), 4); locken(f, '#33211a', 1150, 8)
    f.kleid('toigo_wool_pants', ['#2f4a63']); hemd(f, '#8b9098', '#7b8088')
    # Loch am Kragen: dunkler ausgefranster Fleck auf dem Stoff
    f.fertig(AUS + 'du.glb')

# ------------------------------------------------------------------ Der Fremde: 2,40 m, duenn, staubgrau, lidlose Augen, Mund vernaeht
FH = '#a6a59f'; FING = {'Hand' + a + str(i): z for a in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb') for i, z in ((1, 1.45), (2, 1.45), (3, 1.35))}
koepfe.KOEPFE[KN + 'fremder'] = K_(dict(kopf=['hager', ('lang', .7)], kiefer=[('spitz', .5), ('lang', .4)], augen=['tief', ('gross', 2.1), ('weit', .5)], nase=[('schmal', 1.), ('lang', .5)], mund=[('klein', .3)], ohr=('lang', .8), wange=('hohl', 1.7), stirn='schlaefen'),
    dict(brauen=0, nase='punkte', falten=2, stirn=2, ringe=2, lidform='rund', lid=.016, unter=0, ecken=0, kinn=0, mund=0, hohl=1.6), dict(haut=FH, lippe='#75686a', wange=None, ringstark=.95, ring='#54404a', mund='#0c0406'), augen=dict(rp=.055, ri=.20, iris='#b9c3b4', weiss='#ece2cf', adern=True), mund=dict(zahn='#b8a87c'))
def wolle(f, n, seed, kopf=True):
    """Fetzen gelber Daemmwolle kleben auf Haut und Hemd: kleine wirre Bueschel."""
    rng = np.random.default_rng(seed); ix = np.unique(koerper()); names = f.names; ok = f.W0[:, [names.index('mixamorig:' + s + k) for s in ('Left', 'Right') for k in ('Arm', 'ForeArm', 'UpLeg', 'Leg', 'Shoulder')] + [names.index('mixamorig:Neck')]].sum(1) > .6; ix = ix[ok[ix]]
    for c in rng.choice(ix, n):
        p, N, W = f.V[c], f.Nk[c], f.W[c]; a, b = _basis(N); r = rng.uniform(.09, .24)
        for _ in range(int(9 + r*50)):
            t0 = rng.uniform(0, 6.28); s = r*rng.uniform(.3, 1.); q = p + a*np.cos(t0)*s*.6 + b*np.sin(t0)*s*.6; d = rng.normal(0, 1, 3); d -= N*(d @ N)*.7; d /= np.linalg.norm(d); u = np.linspace(-1, 1, 6)[:, None]; k = rng.normal(0, .35, 3)
            P = q + N*(.03 + .06*rng.random()) + d*u*s*.75 + np.cross(d, N)*(u**2)*k[0]*s + N*(1 - u**2)*s*.30*abs(k[1]); V, T, C = _rohr(P, .010*np.array([.4, 1, 1.2, 1.2, 1, .4]), hexc(rng.choice(['#d8bd5a', '#c9a944', '#e6d282', '#b7973c'])), 4); f.dazu('wolle', Teil(V, T, C, np.tile(W, (len(V), 1)), kante=.12))
def naht(f, h, rng):
    """Mund mit grobem Faden vernaeht: jeder Stich geht aus einem Loch ueber die Lippen in das naechste, zwei Enden haengen."""
    f.st.strich([(-.27, 6.612), (-.12, 6.606), (0, 6.609), (.13, 6.603), (.27, 6.612)], .017, '#1a0c10', 40, 'mitte', heben=.008); xs = np.linspace(-.25, .25, 10); fa = hexc('#2b2320'); L = []
    for i, x in enumerate(xs):
        o = 6.700 + rng.uniform(-.012, .018) - .10*x*x; u = 6.510 + rng.uniform(-.018, .012) + .10*x*x; sl = rng.uniform(-.020, .020)
        for (px, py) in ((x, o), (x + sl, u)): monster.loch(h, px, py, .0145, rand='#6e3f43', innen='#1a0709')
        for A, B, r in (((x, o), (x + sl, u), .0125), *([((x + sl, u), (xs[i+1], None), .0085)] if False else [])):
            pp, n1, w1, M1 = h.punkt(*A); q, n2, w2, M2 = h.punkt(*B); mi, n3, w3, M3 = h.punkt((A[0] + B[0])/2, 6.607); s = np.linspace(0, 1, 9)[:, None]; mb = mi + n3*.050; P = pp*(1-s)**2 + 2*s*(1-s)*(2*mb - .5*pp - .5*q) + q*s**2; V, T, C = _rohr(P, r*np.array([.7, 1, 1, 1.05, 1.1, 1.05, 1, 1, .7]), fa, 7); h.dazu(V, T, C, w1, M3, kante=.45, name='naht')
        f.st.strich([(x, o + .012), (x*1.02, o + .040), (x*1.01, o + .062)], .008, '#6b5055', 8, 'ende', heben=.009); f.st.strich([(x + sl, u - .012), (x*1.02, u - .038), (x, u - .058)], .008, '#6b5055', 8, 'ende', heben=.009)
    for x, l in ((-.265, .34), (.262, .22)): monster.faden(h, (x, 6.60), None, .011, '#2b2320', haengt=l)
def fremder():
    f = Figur(dict(id=KN + 'fremder', name='Der Fremde', kopf=1.12, makro=dict(gender=1, age=.80, muscle=.14, weight=.0, height=.78), strecken=dict(Neck=1.55, Arm=1.42, ForeArm=1.50, Hand=1.30, UpLeg=1.22, Leg=1.34, **FING)))
    rng, w, mx = knochig(f, (('Arm', .62), ('ForeArm', .58), ('UpLeg', .60), ('Leg', .58), ('Neck', .72)), 31, ['#8b8a86', '#97908b', '#bdbbb2', '#7d7b78', '#8a7f7a'], .07, .40, True, .5); finger(f, mx, .72, '#98968f', '#6a6260', '#3f3835'); f.f['nagel'] = '#4a4134'
    V0 = base()[0]; kf = SK((w('Head')*(V0[:, 2] > .05) - .3)/.5); mx('#c3c0b6', .55*kf*np.exp(-(np.abs(V0[:, 1] - 7.1)/1.05)**6))
    for s in (1, -1): d = np.sqrt(((V0[:, 0] - .315*s)/.27)**2 + ((V0[:, 1] - 7.275)/.25)**2); mx('#6d4a50', .75*kf*SK((1.35 - d)/.5)); mx('#8e4a4c', .8*kf*np.exp(-((d - .72)/.12)**2))
    # Staub: helle Schleier auf allem
    for _ in range(90): c = f.V[rng.integers(len(f.V))]; mx('#cfcbc0', np.exp(-(np.linalg.norm(f.V - c, axis=1)/rng.uniform(.15, .5))**2)*rng.uniform(.1, .3))
    f.M['zunge_l'] = np.zeros_like(f.V); f.M['zunge_r'] = np.zeros_like(f.V)   # Zunge arbeitet hinter den Lippen
    for k, x0 in (('zunge_l', .10), ('zunge_r', -.10)): g = np.exp(-(((V0[:, 0] - x0)/.075)**2 + ((V0[:, 1] - 6.60)/.075)**2))*(V0[:, 2] > 1.15); f.M[k] = g[:, None]*np.array([0, 0, .085])
    f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen(); f.striche_gesicht().augen(r=1.42).mund(); h = Haft(f)
    for s in (1, -1):
        for P in ([(.40*s, 7.60), (.47*s, 7.80), (.42*s, 8.0)], [(.18*s, 7.60), (.13*s, 7.82), (.20*s, 8.05)], [(.60*s, 7.25), (.66*s, 7.1), (.62*s, 6.95)]): monster.ader(f, P, rng, .011, '#6b5a66', 3)
    naht(f, h, rng); wolle(f, 26, 5)
    if 'lid_l' in f.M:
        for q in ('lid_l', 'lid_r', 'blinzeln', 'kneif_l', 'kneif_r'):
            if q in f.M: f.M[q] = f.M[q]*0
    f.kleid('toigo_wool_pants', ['#4a4238'], ueber=float(f.g('LeftLeg')[1] - f.V[:, 1].min()) - .8, falten=.05); hemd(f, '#a9573d', '#8f4631')
    f.fertig(AUS + 'fremder.glb')

# ------------------------------------------------------------------ Der von oben: schwer wie Teig, lange Beine, Gesicht fast nur Mund, winzige Augen, Telefonkabel um den Hals
OH = '#b9a79c'
koepfe.KOEPFE[KN + 'oben'] = K_(dict(kopf=[('birne', 1.), ('breit', .7)], kiefer=[('doppel', 1.3), ('breit', .8)], augen=[('winzig', 1.), ('eng', .7)], nase=('winzig', 1.5), mund=[('breit', 1.6)], ohr=('klein', 1.), wange=[('pausbacken', 1.2)], koerper=[('kurzhals', .6), ('bauch', 1.)]),
    dict(brauen=0, nase='punkte', falten=0, stirn=1, ringe=1, lidform='zart', lid=.010, unter=0, ecken=0, kinn=0, mund=0), dict(haut=OH, lippe='#8a5552', wange='#b98a80', ringstark=.8, ring='#5a3a42', mund='#14050a'), augen=dict(rp=.30, ri=.62, iris='#1a0f10', weiss='#d9b9a4', adern=False), mund=dict(zahn='#d6c79a', gross=1.4, zunge='#8a3a44', fleisch='#6a2028'))
def oben():
    f = Figur(dict(id=KN + 'oben', name='Der von oben', kopf=1.30, makro=dict(gender=1, age=.62, muscle=.25, weight=1.15, height=.72), strecken=dict(Arm=1.25, ForeArm=1.35, Hand=1.18, UpLeg=1.20, Leg=1.36, **{k: 1.25 for k in FING})))
    rng = np.random.default_rng(12); n = f.names; w = lambda *k: f.W0[:, [n.index('mixamorig:' + x) for x in k]].sum(1); C = f.hautfarbe; mx = lambda c, g: C.__setitem__(slice(None), C*(1 - g[:, None]) + hexc(c)*g[:, None]); V0 = base()[0]; hy = f.g('Hips')[1]
    # Bauch, Brust und Hueften quellen in Falten
    ba = np.exp(-((f.V[:, 1] - hy - .9)/1.15)**2)*SK((f.V[:, 2] - f.g('Spine')[2] + .3)/.9)*SK(w('Hips', 'Spine', 'Spine1', 'Spine2')*1.2); f.V[:, 2] += .75*ba; f.V[:, 1] -= .30*ba; ro = SK(w('Hips', 'Spine', 'Spine1', 'Spine2')*1.2); f.Nk = normalen(f.V, koerper()); f.V += f.Nk*(ro*.10*np.sin(f.V[:, 1]*5.2 + np.abs(f.V[:, 0])*.8))[:, None]
    for _ in range(150): c = f.V[rng.integers(len(f.V))]; mx(rng.choice(['#9c8a84', '#c7b7aa', '#a88880', '#8d8482', '#cbb0a2']), np.exp(-(np.linalg.norm(f.V - c, axis=1)/rng.uniform(.15, .55))**2)*rng.uniform(.12, .34))
    f.f['nagel'] = '#5a4a3c'; f.Nk = normalen(f.V, koerper()); f.Ng = f.glatte_normalen(); f.striche_gesicht().augen(r=.80).mund()
    h = ohrmaul(f, rng, ['#d8c99c', '#c9b680', '#e4d9b4', '#b8a270'], bis=.66, hoch=6.98, tief=6.42, n=15, l=.19, lippe='#9a5a58', dick=1.75, fleisch='#6a1a22', zb=.024)
    for x in (-.40, -.10, .22, .46): monster.faden(h, (x, 6.44 + .5*x*x), None, .012, '#c9c4b0', haengt=.16 + .3*abs(x))
    for s in (1, -1):
        for P in ([(.35*s, 7.62), (.42*s, 7.82), (.36*s, 8.02)], [(.14*s, 7.70), (.10*s, 7.9), (.17*s, 8.1)]): monster.ader(f, P, rng, .011, '#7d5a66', 3)
    f.haar(dict(glatze=True, dicke=.0, farbe=OH), 2); f.teile.pop('haare', None)
    # Telefonkabel, Spirale, zweimal um den Hals
    c = (f.g('Neck') + f.g('Neck', 1))/2; ix = np.unique(koerper()); hv = f.V[ix][w('Neck')[ix] > .35]; P = []
    for i in range(900):
        t = i/900; a = t*2*2*np.pi; y = c[1] - .02 + .30*t; q = hv[np.abs(hv[:, 1] - y) < .30]; d = np.array([np.sin(a), 0, np.cos(a)]); r = np.percentile((q - c) @ d, 99) if len(q) else .8; b = t*2*np.pi*78; P.append(c*[1, 0, 1] + [0, y, 0] + d*(r + .09 + .065*np.cos(b)) + np.array([0, .065*np.sin(b), 0]))
    V, T, Cc = _rohr(P, .026, hexc('#d9d2bf'), 6); f.dazu('kabel', Teil(V, T, Cc, gewichte_nah(f, V), kante=.5)); wolle(f, 16, 9)
    if 'lid_l' in f.M:
        for q in ('lid_l', 'lid_r', 'blinzeln'): f.M[q] = f.M[q]*0
    f.kleid('toigo_wool_pants', ['#4b5548'], ueber=float(f.g('LeftLeg')[1] - f.V[:, 1].min()) - .3, falten=.05); hemd(f, '#cfc6ae', '#b3a88c', .24, .17)
    hose_rein(f, ab=-2.6, luft=.13)      # Hose liegt ueberall aussen; was darunter ist, hat Hosenfarbe: nirgends Haut am Bund
    ko = koerper(); u = (w('Hips', 'UpLeg', 'Spine') if 'mixamorig:UpLeg' in n else w('Hips', 'LeftUpLeg', 'RightUpLeg', 'Spine')) > .5; zone = u & (f.V[:, 1] < hy - .10) & (f.V[:, 1] > f.g('LeftLeg')[1] + .35) & ~(w('LeftHand', 'RightHand', 'LeftForeArm', 'RightForeArm', 'LeftArm', 'RightArm') > .05); f.hautfarbe[zone] = hexc('#4b5548')
    f.fertig(AUS + 'oben.glb')

if __name__ == '__main__':
    for n in sys.argv[1:] or ['du', 'fremder', 'oben']: globals()[n]()
