"""Figuren fuer "Bitte keine Post mehr. Es lernt gerade lesen." (Horror Stories, Kennwort briefschlitz). JONAS 28, neuer Zusteller, rote Jacke, Sommersprossen. NACHBARIN 66, graue Locken, rosa Strickjacke, gelbe Gartenhandschuhe mit je einem Finger zu viel. HAND: die echte Nachbarin, im Film sieht man nur Finger und Aermel.
Aufruf: MH_DATA=<ordner> python3 bau/k1_briefschlitz.py [jonas nachbarin hand]  ->  web/modelle/k1-briefschlitz-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from monster import _rohr
from gondel import jacke
from k1_friseur import hemdkragen
from k1_opa import knopfleiste
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-briefschlitz-')
ROSA, GELB = '#d9748f', '#e9b62f'
K['k1_briefschlitz.jonas'] = k(dict(kopf=[('eckig', .22), ('lang', .22), ('raute', .15)], kiefer=[('grube', .30), ('kantig', .18)], augen=[('gross', .55), ('weit', .15)], nase=[('stups', .35), ('gerade', .25)], mund=[('breit', .30), ('normal', .6)], ohr=[('abstehend', .30)], stirn=('hoch', .15), wange=('hoch', .25), koerper=[('schmal', .25), ('langbeinig', .2)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.058, braue='#8a5a2c', nase='stups', ringe=1, ecken=0, kinn=0), dict(haut='#eebd9a', lippe='#b8645a', wange='#e08a6c', wangestark=.20, rosig=.8, ring='#a07068', ringstark=.24, nagel='#e2ab95'), augen=dict(rp=.155, ri=.46, iris='#4f86a8'))
_nb = lambda ring: k(dict(kopf=[('rund', .30), ('raute', .35)], kiefer=[('weich', .50), ('kurz', .15)], augen=[('gross', .50), ('haengend', .22)], nase=[('stups', .25), ('knolle', .18)], mund=[('breit', .35), ('normal', .5)], ohr=('rund', .5), wange=('pausbacken', .42), koerper=[('birne', .2)]),
    dict(schoen=1, lidform='zart', form='bogen', brauen=.040, braue='#9b938e', nase='fluegel', wimpern=1, falten=0, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#eabb9f', lippe='#b4606a', wange='#dd8878', wangestark=.24, rosig=.7, ring='#9a7078', ringstark=ring, nagel='#d9a896'), augen=dict(rp=.14, ri=.45, iris='#5f8f78'))
K['k1_briefschlitz.nachbarin'] = _nb(.26); K['k1_briefschlitz.hand'] = _nb(.6)

def handschuhe(f, farbe, stulpe):
    """Gartenhandschuhe: dicker Stoff, lange Stulpe, aussen neben dem kleinen Finger noch ein Finger. Er haengt an denselben Gelenken und beugt sich mit."""
    for s in ('Left', 'Right'):
        kn = [s + 'Hand'] + [f'{s}Hand{n}{i}' for n in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)]; a, b = f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = b - a; L = np.linalg.norm(d); d = d/L
        arm = region(f, s + 'ForeArm', *kn, ab=.5); f.huelle(lambda V: arm & ((V - a) @ d/L > .90), .045, farbe, glatt=1, name='handschuh', kante=1.); t = f.teile['handschuh'][-1]; ix = lambda *n: [i for i, x in enumerate(f.kn) if x.split(':')[-1] in n]
        k1, r1 = f.g(s + 'HandPinky1'), f.g(s + 'HandRing1'); mi = f.g(s + 'HandMiddle1'); F = mi - b; l = np.linalg.norm(F); F = F/l; D = k1 - r1; D -= F*(D @ F); ab = np.linalg.norm(D); D /= ab; ab *= 1.02
        wp = t.W[:, ix(*[f'{s}HandPinky{i}' for i in (1, 2, 3)])].sum(1); wh = t.W[:, ix(s + 'Hand')].sum(1); q = (t.V - b); al = np.clip((q @ F)/l/.9, 0, 1); qu = np.clip(((t.V - mi) @ D)/np.linalg.norm((k1 - mi) @ D), 0, 1.2)
        V0 = t.V.copy(); t.V = t.V + D*(ab*.92*wh*al**1.2*qu**1.5)[:, None]   # Handflaeche breiter, damit der sechste aus der Hand waechst
        m = wp > .30; T = t.T[m[t.T].all(1)]; u, inv = np.unique(T, return_inverse=True); P = V0[u] + D*ab - F*.03; fd = f.g(s + 'HandPinky3') - k1; fd /= np.linalg.norm(fd); h = (P - (k1 + D*ab)) @ fd; P = P - fd*(np.clip(h, 0, 9)*.10)[:, None]
        W = t.W[u].copy(); f.dazu('handschuh', Teil(P, inv.reshape(-1, 3), hexc(farbe), W, kante=1.))
        # Stulpe: weiter Stoffrand ueber dem Aermel
        x = np.cross(d, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(d, x); V = []; C = []; TT = []; n = 32; pr = [(1.02, .33), (.97, .43), (.90, .60), (.78, .70), (.775, .68), (.90, .57)]
        for j, (z, r) in enumerate(pr):
            for i in range(n): w = 2*np.pi*i/n; V.append(a + d*L*z + (x*np.cos(w)*1.02 + y*np.sin(w)*.92)*r*(1 + .03*np.sin(w*5 + j))); C.append(hexc(stulpe)*(1. if j < 4 else .6)*(.92 if j == 3 else 1))
        for j in range(len(pr) - 1):
            for i in range(n): p, q_ = j*n + i, j*n + (i + 1) % n; TT += [(p, q_, p + n), (q_, q_ + n, p + n)]
        g = np.clip((np.array([z for z, _ in pr for _ in range(n)]) - .9)/.12, 0, 1)[:, None]; f.dazu('handschuh', Teil(np.array(V), np.array(TT), np.clip(np.array(C), 0, 1), f.nur(s + 'ForeArm')*(1 - g*.5) + f.nur(s + 'Hand')*g*.5, kante=1.))
    return f
def gurt(f, farbe, b=.30):
    """Taschengurt: ueber die rechte Schulter zur linken Huefte, liegt auf der Jacke auf"""
    P = np.vstack([t.V for t in f.teile['kleidung']]); W = np.vstack([t.W for t in f.teile['kleidung']]); armw = W[:, [i for i, n in enumerate(f.kn) if re.search('Arm|Hand|UpLeg|Leg', n)]].sum(1); q = armw < .55; P, W = P[q], W[q]
    sch = f.g('RightArm')*[.60, 1, 1] + [0, .35, 0]; hue = f.g('LeftUpLeg')*[1, 1, 1] + [.75, -.15, 0]; c = (sch + hue)/2; c[2] = P[:, 2].mean(); ax = sch - hue; ax[2] = 0; ax /= np.linalg.norm(ax); nz = np.array([0, 0, 1.]); nn = np.cross(ax, nz); n = 72; R = np.zeros((n, 2)); Wn = []
    w = np.linspace(0, 2*np.pi, n, endpoint=False)
    for j, o in enumerate((-b/2, b/2)):
        Q = P - c - nn*o
        for i, a in enumerate(w):
            r = ax*np.cos(a) + nz*np.sin(a); l = Q @ r; s_ = np.linalg.norm(Q - np.outer(l, r), axis=1); m = (l > .2) & (s_ < .24); R[i, j] = np.quantile(l[m], .97) if m.any() else np.nan
        g = ~np.isnan(R[:, j]); R[:, j] = np.interp(w, w[g], R[g, j], period=2*np.pi)
    for _ in range(3): R = np.maximum(R, (np.roll(R, 1, 0) + np.roll(R, -1, 0))/2)
    for _ in range(4): R = (np.roll(R, 1, 0) + 2*R + np.roll(R, -1, 0))/4
    V = []; C = []; T = []; WW = []
    for i, a in enumerate(w):
        r = ax*np.cos(a) + nz*np.sin(a)
        for o, j, h in ((-b/2, 0, .035), (-b/2, 0, .085), (b/2, 1, .085), (b/2, 1, .035)): p = c + nn*o + r*(R[i, j] + h); V.append(p); C.append(hexc(farbe)*(1 if h > .05 else .7)); d = np.linalg.norm(P - p, axis=1); e = np.argsort(d)[:12]; WW.append(W[e].mean(0))
    WW = np.array(WW).reshape(n, 4, -1)
    for _ in range(5): WW = (np.roll(WW, 1, 0) + 2*WW + np.roll(WW, -1, 0))/4
    WW = np.repeat(WW.mean(1, keepdims=True), 4, 1).reshape(n*4, -1)
    for i in range(n):
        for j in range(4): a_, b_ = i*4 + j, i*4 + (j + 1) % 4; c_, d_ = ((i + 1) % n)*4 + j, ((i + 1) % n)*4 + (j + 1) % 4; T += [(a_, b_, c_), (b_, d_, c_)]
    f.dazu('gurt', Teil(np.array(V), np.array(T), np.clip(np.array(C), 0, 1), WW, kante=1.)); return f
def sprossen(f):
    r = np.random.default_rng(17)
    for i in range(54): x = abs(r.normal(.24, .15))*(1 if i % 2 else -1); y = 7.01 + r.normal(0, .060) - abs(x)*.04; d = r.uniform(.011, .021); f.st.strich([(x - d*.5, y), (x, y + .002), (x + d*.5, y)], d, '#c07f58', 8, 'mitte', heben=.007)
def jonas():
    f = Figur(dict(id='k1_briefschlitz.jonas', name='Jonas', kopf=1.05, makro=dict(gender=1, age=.46, muscle=.48, weight=.40, height=.57), farben=dict())); sprossen(f)
    f.striche_gesicht().augen(weiss='#f8f4ee', licht=.14).mund(zahn='#f8f4ea'); f.haar(dict(weich=1, welle=.09, schwung=.55, stirn=33, pony=25, seite=0, hinten=-24, langvorn=.12, lang=0, dicke=.17, farbe='#c58a42', reihen=4, breite=8, wild=1.3, kante=.4, scheitel=-16, bausch=.25))
    f.kleid('toigo_wool_pants', ['#33415c']).kleid('shoes01', ['#e9e4d8', '#3a4a66']); f.kleid('toigo_fisherman_sweater', ['#e8dcc0'], falten=.03); kragenring(f, '#e8dcc0', .30, 0, .46, .60); jacke(f, '#c9332c'); knopfleiste(f, '#b32a25', '#f0e2c0'); hemdkragen(f, '#a82722', 1.08); f.teile['stoff'][-1].mu = None; gurt(f, '#5b3d24'); f.fertig(AUS + 'jonas.glb')
def nachbarin(echt=False):
    f = Figur(dict(id='k1_briefschlitz.' + ('hand' if echt else 'nachbarin'), name='Nachbarin', kopf=1.05, makro=dict(gender=0, age=.76, muscle=.40, weight=.34 if echt else .50, height=.48), farben=dict()))
    f.striche_gesicht()
    for x in (1, -1):   # Lachfalten, zart
        f.st.strich([(.225*x, 6.90), (.29*x, 6.80), (.325*x, 6.70)], .010, '#c08a78', 18, 'mitte', True)
        for a, b in ((7.31, 7.36), (7.26, 7.26), (7.21, 7.17)): f.st.strich([(.55*x, a), (.615*x, b)], .008, '#c08a78', 12, 'mitte', True)
    f.augen(weiss='#f7f3ed', licht=.14).mund(zahn='#f3eddf'); f.haar(dict(weich=1, welle=.16, schwung=.9, stirn=30, pony=24, seite=-6, hinten=-24, langvorn=.42, lang=.10, farbe='#dcd8d4', breite=9, wild=1.5, scheitel=12, dicke=.24, bausch=.75, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#5d6d58']).kleid('shoes05', ['#6d5a8a', '#4d3f62']); f.kleid('toigo_fisherman_sweater', ['#f4efe4'], falten=.03); jacke(f, '#a8677a' if echt else ROSA); knopfleiste(f, '#c8627e', '#fbf3e6'); kragenring(f, '#f4efe4', .30, 0, .46, .60)
    if not echt: handschuhe(f, GELB, '#3f8a5c')
    f.fertig(AUS + ('hand' if echt else 'nachbarin') + '.glb')
FN = dict(jonas=jonas, nachbarin=nachbarin, hand=lambda: nachbarin(True))
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
