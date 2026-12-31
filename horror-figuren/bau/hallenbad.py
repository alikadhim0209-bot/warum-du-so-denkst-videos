"""Figuren fuer "Licht aus im Hallenbad. Unten am Grund sitzt jemand." (Horror Stories). MANN 41, Schwimmmeister. WESEN: erwachsen, 2,6 m, gekachelt, ohne Augen.
Aufruf: MH_DATA=<ordner> python3 bau/hallenbad.py [mann wesen]  ->  web/modelle/hb-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from monster import _rohr
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/hb-')
K['hallenbad.mann'] = k(dict(kopf=[('breit', .5), ('eckig', .3)], kiefer=[('breit', .5), ('grube', .8)], augen=[('mittel', .8), ('mandel', .25)], nase=[('breit', .35), ('gerade', .4)], mund=[('normal', 1), ('voll', .35)], ohr=('normal', 1), wange=('hoch', .4), koerper=[('v', .7)]),
    dict(schoen=1, lidform='normal', form='gerade', brauen=.066, braue='#1d1613', nase='fluegel', wimpern=0, ohne_ecken=1, falten=0, stirn=0, ecken=0, kinn=0), dict(haut='#c08d68', lippe='#a8705a', wange='#c57a5c', wangestark=.12, rosig=.6, nagel='#d3a58c'), augen=dict(rp=.17, ri=.44, iris='#3d2616'))
FL, FUGE, ALGE = '#d9d2ba', '#3b4038', '#18211d'
def huelle_glatt(f, wo, ab, farbe, glatt=3): return f.huelle(wo, ab, farbe, glatt=glatt)
def kappe(f):   # Badekappe aus der Kopfflaeche selbst: liegt ueberall an, ueber den Ohren, sauberer Rand mit Wulst
    hd = np.where(f.W0[:, f.names.index('mixamorig:Head')] > .5)[0]; hd = hd[np.isin(hd, koerper())]; P = f.V[hd]; ey = f.V[gruppe('helper-l-eye')][:, 1].mean(); H = P[:, 1].max() - ey; z0, z1 = P[P[:, 1] > ey][:, 2].min(), P[(P[:, 1] > ey + .3*H)][:, 2].max(); im = np.zeros(len(f.V), bool); im[hd] = True
    lin = lambda V: ey + H*(-.34 + .78*np.clip((V[:, 2] - z0)/(z1 - z0), 0, 1.1))
    def form(Q): y = lin(Q); Q = Q.copy(); Q[:, 1] = np.maximum(Q[:, 1], y); return Q
    def farbe(Q, C): d = (Q[:, 1] - lin(Q))/H; C[d < .045] = hexc('#b9821a'); return C
    f.huelle(lambda V: im & (V[:, 1] > lin(V) - .24*H), .17, '#e8b72a', saum=farbe, glatt=5, name='hut', form=form, weg=False); f.kap = (lin, ey, H, z0, z1); return f
def brille_oben(f):   # Schwimmbrille, auf die Stirn geschoben: zwei Glaeser, Steg, Band rund um die Kappe
    h = f.teile['hut'][0]; Q = h.V; c = np.array([0, 0, (f.kap[3] + f.kap[4])/2]); ey, H = f.kap[1], f.kap[2]; w = f.nur('Head')
    def rand(a, y):   # aeusserster Punkt der Kappe in Richtung a auf Hoehe y
        d = np.array([np.sin(a), 0, np.cos(a)]); q = Q[abs(Q[:, 1] - y) < .22]; r = (q - c); l = r @ d; s_ = np.linalg.norm(np.cross(r*[1, 0, 1], d), axis=1); g = s_ < .24; return c*[1, 0, 1] + d*(l[g].max() if g.any() else .8) + [0, y, 0]
    yv = lambda a: ey + H*(.57 - .07*np.cos(a)); A = np.linspace(0, 2*np.pi, 49); B = np.array([rand(a, yv(a)) for a in A])
    for _ in range(4): B[1:-1] = (B[:-2] + 2*B[1:-1] + B[2:])/4
    for dy in (-.05, 0, .05): V, T, C = _rohr(B*[1.02, 1, 1.02] + [0, dy, 0], .040, hexc('#1c2430'), 6); f.dazu('brille', Teil(V, T, C, np.tile(w, (len(V), 1)), kante=.5 if dy else .2))
    for s in (1, -1):
        p = rand(s*.30, yv(0)); n = np.array([np.sin(s*.34), .30, np.cos(s*.34)]); n /= np.linalg.norm(n); x = np.cross([0, 1, 0], n); x /= np.linalg.norm(x); y = np.cross(n, x); t = np.linspace(0, 2*np.pi, 25); R = np.array([p + n*.10 + x*np.cos(k)*.235 + y*np.sin(k)*.150 for k in t]); V, T, C = _rohr(R, .050, hexc('#1c2430'), 8); f.dazu('brille', Teil(V, T, C, np.tile(w, (len(V), 1)), kante=.6))
        G = np.vstack([p + n*.15, R[:-1] + n*.02]); m = len(R) - 1; C = np.vstack([hexc('#5f8f8a')[None], np.array([hexc('#2a4a4c') if np.sin(k) < .2 else hexc('#7fb0a6') for k in t[:-1]])]); f.dazu('brille', Teil(G, np.array([(0, 1 + i, 1 + (i + 1) % m) for i in range(m)]), C, np.tile(w, (len(G), 1)), kante=.3))
    p = rand(0, yv(0)); V, T, C = quader(.16, .05, .05, p + [0, .02, .10], '#1c2430'); f.dazu('brille', Teil(V, T, C, np.tile(w, (len(V), 1)), kante=.4)); return f
def mann():
    f = Figur(dict(id='hallenbad.mann', name='Mann', kopf=1.05, makro=dict(gender=1, age=.58, muscle=.66, weight=.50, height=.60), farben=dict(ringstark=0)))
    P = base()[0]; x, y = abs(P[:, 0]), P[:, 1]; bw = np.clip((6.84 - y + np.maximum(0, x - .40)*1.5)/.22, 0, 1)*np.clip((P[:, 2] - .05)/.25, 0, 1)*np.clip((y - 6.0)/.15, 0, 1)*np.clip(np.hypot(x/.30, (y - 6.60)/.13)*2 - 1.6, 0, 1)*f.W0[:, f.names.index('mixamorig:Head')]; f.hautfarbe[:] = f.hautfarbe*(1 - .17*bw[:, None]) + hexc('#4a4038')*.17*bw[:, None]   # Bartschatten, glatt rasiert
    f.striche_gesicht().augen(weiss='#f3efe8', licht=.10).mund(zahn='#f3eee2')
    arm = region(f, 'Arm', 'ForeArm', ab=.30); rest = region(f, 'Hips', 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'UpLeg', 'Leg', ab=.22)
    f.huelle(lambda V: rest, .055, '#2b303c', glatt=2); f.huelle(lambda V: arm, .065, '#7a1f33', glatt=2); kragenring(f, '#20232b', .34, 0, .52, .64); kappe(f); brille_oben(f); f.fertig(AUS + 'mann.glb')
def wesen():
    f = Figur(dict(id='hallenbad.wesen', name='Wesen', kopf=.96, kopfform=(.90, 1.14, .96), form={'head/head-scale-horiz-decr': .8, 'head/head-fat-decr': .8, 'nose/nose-scale-depth-decr': 1.6, 'nose/nose-scale-horiz-decr': 1., 'nose/nose-scale-vert-decr': .6, 'mouth/mouth-lowerlip-height-decr': 1., 'mouth/mouth-upperlip-height-decr': 1.1, 'lr:ears/ear-scale-decr': 1.6, 'lr:ears/ear-wing-decr': 1.2, 'torso/measure-shoulder-dist-incr': .8},
        makro=dict(gender=.7, age=.62, muscle=.52, weight=.16, height=.74), strecken=dict(Neck=1.35, Arm=1.42, ForeArm=1.55, UpLeg=1.16, Leg=1.20, **{f'Hand{n}{i}': 1.75 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'HandThumb{i}': 1.35 for i in (2, 3)}), farben=dict(haut=FL, lippe='#8b8a78', ringstark=0, mund='#0d0f0d', nagel=None)))
    for x in 'lr':   # Augen zugewachsen und die Hoehlen fast glatt
        f.V = f.V + f.M['lid_' + x]
        for q in ('lid_', 'auf_', 'kneif_'): f.M[q + x] = f.M[q + x]*0
    V0 = base()[0]; hd = f.W0[:, f.names.index('mixamorig:Head')] > .5; T = koerper(); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
    w = np.zeros(len(V0)); 
    for sx in (1, -1): w = np.maximum(w, np.clip(1.5 - np.hypot((V0[:, 0] - .31*sx)/.30, (V0[:, 1] - 7.30)/.26), 0, 1))
    w *= hd*(V0[:, 2] > .4); w = w[:, None]; deg = np.zeros(len(V0)); np.add.at(deg, E.ravel(), 1)
    for _ in range(220): A = np.zeros_like(f.V); np.add.at(A, E[:, 0], f.V[E[:, 1]]); np.add.at(A, E[:, 1], f.V[E[:, 0]]); f.V = f.V*(1 - w) + w*A/np.maximum(deg, 1)[:, None]
    f.Nk = normalen(f.V, T); f.Ng = f.Nk.copy()
    rumpf = region(f, 'Hips', 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'UpLeg', ab=.45); ny, ky = f.g('Neck')[1], f.g('LeftLeg')[1]
    f.huelle(lambda V: rumpf & (V[:, 1] < ny + .10) & (V[:, 1] > ky + .3), .06, FL, glatt=4, falten=.02, kante=0); f.fertig(AUS + 'wesen.glb')
FN = dict(mann=mann, wesen=wesen)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
