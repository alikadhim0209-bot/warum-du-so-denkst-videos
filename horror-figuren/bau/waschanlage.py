"""Figuren fuer "Waschanlage: Der Handabdruck geht nicht ab. Er ist innen." (Horror Stories). FRAU 52, Klavierstimmerin. WESEN: nasses, gefaltetes Gewebe, kein Gesicht.
Aufruf: MH_DATA=<ordner> python3 bau/waschanlage.py [frau wesen]  ->  web/modelle/wa-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from gondel import jacke as jacke0
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/wa-')
K['waschanlage.frau'] = k(dict(kopf=[('oval', .55), ('lang', .15)], kiefer=[('kantig', .22), ('spitz', .18)], augen=[('mandel', .5), ('mittel', .5)], nase=[('gerade', .6), ('schmal', .3)], mund=[('normal', 1), ('voll', .2)], ohr=('klein', .5), wange=('hoch', .75), koerper=[('schmal', .3)]),
    dict(schoen=1, lidform='zart', form='gerade', ohne_ecken=1, brauen=.042, braue='#5b5350', nase='fluegel', wimpern=0, schatten='#b27e64', falten=1, stirn=0, ringe=0, ecken=0, kinn=0), dict(haut='#e2b698', lippe='#a95d58', wange='#d58a74', wangestark=.16, rosig=.7, nagel='#d8a894'), augen=dict(rp=.16, ri=.44, iris='#5a3a20'))
def jacke(f, farbe, ab, kragen=True):   # Jacke aus der Gondel, hier mit eigenem, flacherem Kragen
    n = len(f.teile.get('kragen', [])); jacke0(f, farbe, ab)
    if not kragen: f.teile['kragen'] = f.teile['kragen'][:n]
    return f
def rolli(f, farbe):   # Rollkragen: liegt eng um den Hals, oben umgeschlagen
    P = f.V[np.unique(koerper())]; n, h = f.g('Neck'), f.g('Head'); a_ = h - n; V = []; T = []; ww = []; m = 48; wn, ws = f.nur('Neck'), f.nur('Spine2'); prof = [(-.55, .20), (-.20, .10), (.10, .055), (.40, .05), (.62, .055), (.68, .085), (.64, .115), (.40, .115), (.16, .120), (.10, .08)]
    for u, d in prof:
        c = n + a_*u
        for j in range(m):
            w = 2*np.pi*j/m; r = np.array([np.sin(w), 0, np.cos(w)]); q = P - c; q = q - np.outer(q @ a_, a_)/(a_ @ a_)*1.; t = (P - n) @ a_/(a_ @ a_); k = (abs(t - u) < .16) & (np.linalg.norm(q, axis=1) < .95); l = q[k] @ r; s_ = np.linalg.norm(q[k] - np.outer(l, r), axis=1) < .12; R = l[s_ & (l > 0)].max() if (s_ & (l > 0)).any() else .45
            V.append(c + r*(min(R, .72) + d) + np.array([0, .012*np.sin(w*24), 0])); ww.append(wn*np.clip(u + .55, 0, 1) + ws*(1 - np.clip(u + .55, 0, 1)))
    V = np.array(V).reshape(len(prof), m, 3)
    for _ in range(3): V = (np.roll(V, 1, 1) + 2*V + np.roll(V, -1, 1))/4
    T = [t for i in range(len(prof) - 1) for j in range(m) for a, b in [(i*m + j, i*m + (j + 1) % m)] for t in ((a, b, a + m), (b, b + m, a + m))]
    f.dazu('kragen', Teil(V.reshape(-1, 3), np.array(T), hexc(farbe), np.array(ww), kante=.6)); return f
def frau():
    f = Figur(dict(id='waschanlage.frau', name='Frau', kopf=1.05, makro=dict(gender=0, age=.62, muscle=.42, weight=.38, height=.54), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f4efe8', licht=.11).mund(zahn='#efe9dc')
    f.haar(dict(weich=1, welle=.035, schwung=.5, stirn=27, pony=25, seite=-16, hinten=-34, langvorn=.80, lang=.75, farbe='#a4a8ab', breite=8, wild=.6, scheitel=-26, dicke=.13, bausch=.35, reihen=4, kante=.35))
    h = f.teile['haare'][-1]; y = h.V[:, 1]; e = f.V[gruppe('helper-l-eye')][:, 1].mean(); u = np.clip((e - .05 - y)/.85, 0, 1)[:, None]; u = u*u*(3 - 2*u); h.C = np.clip(h.C, 0, .80)*(1 - .62*u) + hexc('#3a3436')*.62*u   # silbergrau, Spitzen dunkel, nichts glitzert
    f.kleid('toigo_wool_pants', ['#33363d']).kleid('toigo_ankle_boots_male', ['#3b2f28']).kleid('toigo_fisherman_sweater', ['#2d3947', '#2d3947'], teilung=lambda c, y=f.g('Neck')[1]: 1 - ((abs(c[:, 0]) < 1.25) & (c[:, 1] > y - .95)), nur=[0], weg=False); rolli(f, '#2d3947'); jacke(f, '#2f5a3c', .20, kragen=False); kragenring(f, '#29503a', .30, 34, .66, .74); f.fertig(AUS + 'frau.glb')
def wesen():
    f = Figur(dict(id='waschanlage.wesen', name='Wesen', kopf=.92, kopfform=(.92, 1.12, .95), form={'nose/nose-scale-depth-decr': 2., 'nose/nose-scale-horiz-decr': 1.2, 'mouth/mouth-lowerlip-height-decr': 1., 'mouth/mouth-upperlip-height-decr': 1.1, 'lr:ears/ear-scale-decr': 2., 'lr:ears/ear-wing-decr': 1.6},
        makro=dict(gender=.6, age=.6, muscle=.40, weight=.10, height=.74), strecken=dict(Neck=1.45, Spine=1.12, Spine1=1.12, Arm=1.70, ForeArm=1.85, UpLeg=1.05, Leg=1.05, **{f'Hand{n}{i}': 1.75 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'HandThumb{i}': 1.45 for i in (2, 3)}), farben=dict(haut='#dcdad2', lippe='#c9c6bd', ringstark=0, mund='#8b8983', nagel='#c9cbc6')))
    for x in 'lr':
        f.V = f.V + f.M['lid_' + x]
        for q in ('lid_', 'auf_', 'kneif_'): f.M[q + x] = f.M[q + x]*0
    V0 = base()[0]; hd = f.W0[:, f.names.index('mixamorig:Head')] > .4; T = koerper(); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
    w = np.clip((V0[:, 2] - .15)/.35, 0, 1)*np.clip((7.75 - V0[:, 1])/.3, 0, 1)*np.clip((V0[:, 1] - 6.15)/.2, 0, 1)*hd; w = w[:, None]; deg = np.zeros(len(V0)); np.add.at(deg, E.ravel(), 1)   # Gesicht ganz glattgezogen, Falten malt der Film
    for _ in range(500): A = np.zeros_like(f.V); np.add.at(A, E[:, 0], f.V[E[:, 1]]); np.add.at(A, E[:, 1], f.V[E[:, 0]]); f.V = f.V*(1 - w) + w*A/np.maximum(deg, 1)[:, None]
    f.Nk = normalen(f.V, T); f.Ng = f.Nk.copy()
    rumpf = region(f, 'Hips', 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'UpLeg', 'Leg', 'Neck', ab=.40); ny = f.g('Neck')[1]
    f.huelle(lambda V: rumpf & (V[:, 1] < ny + .55), .10, '#cfcdc6', glatt=3, falten=.07, kante=.6); f.fertig(AUS + 'wesen.glb')
FN = dict(frau=frau, wesen=wesen)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
