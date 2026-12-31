"""Figuren fuer "Licht aus im Hallenbad. Unten am Grund sitzt jemand." (Horror Stories). MANN 41, Schwimmmeister. WESEN: erwachsen, 2,6 m, gekachelt, ohne Augen.
Aufruf: MH_DATA=<ordner> python3 bau/hallenbad.py [mann wesen]  ->  web/modelle/hb-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/hb-')
K['hallenbad.mann'] = k(dict(kopf=[('breit', .5), ('eckig', .3)], kiefer=[('breit', .5), ('grube', .8)], augen=[('mittel', .8), ('mandel', .25)], nase=[('breit', .35), ('gerade', .4)], mund=[('normal', 1), ('voll', .35)], ohr=('normal', 1), wange=('hoch', .4), koerper=[('v', .7)]),
    dict(schoen=1, lidform='normal', form='gerade', brauen=.078, braue='#17120f', nase='breit', falten=1, stirn=1, ecken=1, kinn=1), dict(haut='#c08d68', lippe='#9c6058', wange='#c57a5c', wangestark=.14, rosig=.6, nagel='#d3a58c'), augen=dict(rp=.17, ri=.44, iris='#3d2616'))
FL, FUGE, ALGE = '#d9d2ba', '#3b4038', '#18211d'
def huelle_glatt(f, wo, ab, farbe, glatt=3): return f.huelle(wo, ab, farbe, glatt=glatt)
def mann():
    f = Figur(dict(id='hallenbad.mann', name='Mann', kopf=1.05, makro=dict(gender=1, age=.58, muscle=.66, weight=.50, height=.60), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f3efe8', licht=.10).mund(zahn='#f3eee2')
    arm = region(f, 'Arm', 'ForeArm', ab=.30); rest = region(f, 'Hips', 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'UpLeg', 'Leg', ab=.22)
    f.huelle(lambda V: rest, .055, '#2b303c', glatt=2); f.huelle(lambda V: arm, .065, '#7a1f33', glatt=2); kragenring(f, '#20232b', .40, 0, .50, .62)
    G1, G2 = '#e8b72a', '#c9931d'   # Badekappe: glatt, liegt eng an, Rand leicht wulstig
    hut(f, [(1.03, -.30), (1.075, -.30), (1.075, -.24), (1.045, -.22), (1.05, 0), (1.045, .18), (1.02, .34), (.96, .50), (.86, .64), (.70, .76), (.48, .85), (.24, .90), (0, .915)], [G2, G2, G2] + [G1]*9, e=24, neig=-15, n=72); f.fertig(AUS + 'mann.glb')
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
    rumpf = region(f, 'Hips', 'Spine', 'Spine1', 'Spine2', 'UpLeg', ab=.55); ny, ky = f.g('Neck')[1], f.g('LeftLeg')[1]
    f.huelle(lambda V: rumpf & (V[:, 1] < ny - .9 + .9*np.minimum(1, abs(V[:, 0]))) & (V[:, 1] > ky + .8), .07, ALGE, glatt=3, falten=.03); f.fertig(AUS + 'wesen.glb')
FN = dict(mann=mann, wesen=wesen)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
