"""Figuren fuer "Die Blinde gruesst jemanden neben mir. Da sitzt keiner." (Horror Stories, Kennwort haltestelle). HEDDA um die 70, blind, elegant: silbernes Haar hochgesteckt, tannengruener Mantel, heller Schal. DU: nur Aermel, Haende, Knie und Schuhe im Bild, ohne Alter und Geschlecht. WESEN: der Dritte, tropfnass, Hut, langer Hals, lange Finger (Pupillen und das Gesicht im Mund baut film-haltestelle.js).
Aufruf: MH_DATA=<ordner> python3 bau/k1_haltestelle.py [hedda du wesen]  ->  web/modelle/k1-haltestelle-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from gondel import jacke
from alle import mantel
from k1_friseur import hemdkragen
from k1_opa import knopfleiste
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-haltestelle-')
SILBER = '#e3e2e4'
K['k1.haltestelle.hedda'] = k(dict(kopf=[('oval', .5), ('lang', .25)], kiefer=[('kantig', .18), ('weich', .25)], augen=[('mandel', .4), ('gross', .45)], nase=[('schmal', .35), ('lang', .2), ('gerade', .3)], mund=[('normal', .6), ('breit', .25)], ohr=('normal', .4), wange=('hoch', .75), koerper=[('schmal', .35)]),
    dict(schoen=1, lidform='mandel', form='gerade', ohne_ecken=1, brauen=.052, braue='#a9a5a6', nase='fluegel', wimpern=2, falten=0, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#e8bfa4', lippe='#ab4f55', wange='#d98d7c', wangestark=.18, rosig=.6, ring='#94706e', ringstark=.28, nagel='#a5414c'), augen=dict(rp=.13, ri=.45, iris='#8fb0c4'))
def hedda():
    f = Figur(dict(id='k1.haltestelle.hedda', name='Hedda', kopf=1.04, makro=dict(gender=0, age=.80, muscle=.42, weight=.38, height=.52), farben=dict(ringstark=0)))
    f.striche_gesicht()
    for x in (1, -1):   # feine Lachfalten, keine harten Kerben
        f.st.strich([(.235*x, 6.93), (.30*x, 6.83), (.335*x, 6.72)], .010, '#b98372', 18, 'mitte', True)
        for a, b in ((7.30, 7.345), (7.25, 7.25)): f.st.strich([(.565*x, a), (.62*x, b)], .008, '#b98372', 12, 'mitte', True)
    f.augen(weiss='#f5f1ec', licht=.12).mund(zahn='#f1ebdd')
    f.haar(dict(weich=1, welle=.05, schwung=.75, stirn=36, pony=35, seite=6, hinten=-12, langvorn=.25, lang=.05, farbe=SILBER, breite=10, wild=.25, scheitel=24, dicke=.17, bausch=.55, reihen=4, kante=.4))
    Kf = f.kf; S = Kf.skal; p = Kf.p(np.pi, np.radians(66), .34); r = .56   # eingeschlagener Knoten am Hinterkopf, mit Haarnadel
    V, T, C = [], [], []; n, m = 44, 24
    for j in range(m + 1):
        for i in range(n): a, e = 2*np.pi*i/n, np.pi*(j/m - .5); w = 1 + .06*np.sin(a*6 + e*7) + .03*np.sin(a*13 - e*8); V.append(p + r*S*w*np.array([.86*np.cos(e)*np.cos(a), 1.12*np.sin(e), .78*np.cos(e)*np.sin(a)])); C.append(hexc(SILBER)*(.74 + .30*max(0, np.sin(a*6 + e*7 + .6))))
    for j in range(m):
        for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; T += [(a, a + n, b), (b, a + n, b + n)]
    f.an('Head', (np.array(V), np.array(T), np.clip(np.array(C), 0, 1)), name='dutt', kante=.5)
    f.kleid('toigo_wool_pants', ['#3b3340']).kleid('toigo_ankle_boots_male', ['#4a2530']); f.kleid('toigo_fisherman_sweater', ['#f0e6d4'], falten=.04)
    jacke(f, '#1d6350'); knopfleiste(f, '#195745', '#d8b25a'); hemdkragen(f, '#164c3d', 1.25); f.teile['stoff'][-1].mu = None; kragenring(f, '#f4e3c4', .52, 0, .50, .66); kragenring(f, '#e9d3ab', .34, 0, .56, .74); f.fertig(AUS + 'hedda.glb')
def du():
    f = Figur(dict(id='k1.haltestelle.du', name='Du', kopf=1.0, makro=dict(gender=.5, age=.47, muscle=.45, weight=.42, height=.53), farben=dict(haut='#cf9c7b', rosig=.55, nagel='#d8a48c', ringstark=0)))
    f.striche_gesicht().augen().mund(); f.kleid('toigo_wool_pants', ['#4e5a70']).kleid('toigo_ankle_boots_male', ['#7a5a3c']).kleid('toigo_fisherman_sweater', ['#b8742c'], lift=.06, falten=.05); f.fertig(AUS + 'du.glb')
def wesen():
    f = Figur(dict(id='k1.haltestelle.wesen', name='Wesen', kopf=1.22, kopfform=(.90, 1.14, 1.0), form={'head/head-fat-decr': .9, 'nose/nose-scale-depth-decr': 1.2, 'nose/nose-scale-horiz-decr': .8, 'mouth/mouth-scale-horiz-incr': 1.4, 'mouth/mouth-lowerlip-height-decr': .8, 'mouth/mouth-upperlip-height-decr': .9, 'lr:ears/ear-scale-incr': .9},
        makro=dict(gender=.9, age=.74, muscle=.34, weight=.10, height=.70), strecken=dict(Neck=2.3, Arm=1.28, ForeArm=1.42, Hand=1.1, **{f'Hand{n}{i}': 1.75 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'HandThumb{i}': 1.4 for i in (2, 3)}), farben=dict(haut='#b9c4bd', lippe='#6d6a72', ringstark=.9, ring='#3b4250', mund='#08070b', nagel='#4f5f62')))
    f.striche_gesicht().augen(weiss='#ece9dc', iris='#e4e0cf', ri=.20, rp=.02, licht=.35).mund(zahn='#a9a488', fleisch='#2a1a22', zunge='#2a1a22')
    f.haar(dict(weich=1, welle=.02, schwung=.1, stirn=26, pony=8, seite=-34, hinten=-52, langvorn=.55, lang=.55, farbe='#191c20', breite=6, wild=.9, scheitel=6, dicke=.05, bausch=0, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#23282c']); mantel(f, '#2c363b', .16, 2.4, .12); kragenring(f, '#222b30', .46, 20, .66, .96)
    hut(f, [(1.10, -.14), (1.95, -.34), (1.98, -.30), (1.16, .0), (1.20, .10), (1.15, .62), (1.02, .86), (.55, .84), (0, .74)], ['#1d2428', '#2a343a', '#39464d', '#0e1214', '#313d44', '#36434a', '#36434a', '#2b363c'], e=27, neig=6, n=72); f.fertig(AUS + 'wesen.glb')
FN = dict(hedda=hedda, du=du, wesen=wesen)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
