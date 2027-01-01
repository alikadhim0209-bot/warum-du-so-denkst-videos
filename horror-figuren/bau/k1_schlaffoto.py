"""Figuren fuer "Dein Handy zeigt dich. Schlafend. Gerade eben." (Horror Stories, Kennwort schlaffoto). LEA, Mitte 30, Wohnung darunter, rostrote Strickjacke. DU: nur Aermel und Haende im Bild, ohne Alter und Geschlecht. WESEN: kriecht in den Decken, staubig wie Putz, Haende ueberall, im Mund eine Linse (die baut film-schlaffoto.js).
Aufruf: MH_DATA=<ordner> python3 bau/k1_schlaffoto.py [lea du wesen]  ->  web/modelle/k1-schlaffoto-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from gondel import jacke
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-schlaffoto-')
K['k1.schlaffoto.lea'] = k(dict(kopf=[('oval', .55), ('rund', .2)], kiefer=[('weich', .45), ('kurz', .15)], augen=[('mandel', .45), ('gross', .5)], nase=[('breit', .22), ('gerade', .4)], mund=[('voll', .6), ('breit', .2)], ohr=('rund', .4), wange=('hoch', .45), koerper=[('schmal', .2)]),
    dict(schoen=1, lidform='mandel', form='bogen', ohne_ecken=1, brauen=.054, braue='#2a1a14', nase='fluegel', wimpern=3, ringe=0, falten=0, ecken=0, kinn=0), dict(haut='#c98f68', lippe='#9c5048', wange='#c9735a', wangestark=.14, rosig=.5, nagel='#d9a68c'), augen=dict(rp=.16, ri=.45, iris='#6b4423'))
def lea():
    f = Figur(dict(id='k1.schlaffoto.lea', name='Lea', kopf=1.05, makro=dict(gender=0, age=.53, muscle=.44, weight=.46, height=.50), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f1ea', licht=.115).mund(zahn='#f5f0e4')
    f.haar(dict(weich=1, welle=.09, schwung=.5, stirn=33, pony=30, seite=2, hinten=-10, langvorn=.45, lang=.12, farbe='#33201a', breite=8, wild=1.0, scheitel=14, dicke=.12, bausch=.30, reihen=4, kante=.4))
    Kf = f.kf; S = Kf.skal; p = Kf.p(np.pi, np.radians(76), .36); r = .46   # lockerer Knoten oben am Hinterkopf, mit Straehnen
    V, T, C = [], [], []; n, m = 40, 22
    for j in range(m + 1):
        for i in range(n): a, e = 2*np.pi*i/n, np.pi*(j/m - .5); w = 1 + .075*np.sin(a*5 + e*6) + .045*np.sin(a*11 - e*9); V.append(p + r*S*w*np.array([np.cos(e)*np.cos(a), .82*np.sin(e), np.cos(e)*np.sin(a)])); C.append(hexc('#33201a')*(.80 + .42*max(0, np.sin(a*5 + e*6 + .6))))
    for j in range(m):
        for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; T += [(a, a + n, b), (b, a + n, b + n)]
    f.an('Head', (np.array(V), np.array(T), np.clip(np.array(C), 0, 1)), name='dutt', kante=.5)
    f.kleid('toigo_wool_pants', ['#39424e']).kleid('shoes05', ['#5a4a42', '#d9d0c0']).kleid('toigo_fisherman_sweater', ['#e6dcc8', '#e6dcc8'], teilung=lambda c, y=f.g('Neck')[1]: 1 - ((abs(c[:, 0]) < 1.25) & (c[:, 1] > y - .95)), nur=[0], weg=False)
    kragenring(f, '#e6dcc8', .26, 0, .50, .62); jacke(f, '#a8482c'); f.fertig(AUS + 'lea.glb')
def du():
    f = Figur(dict(id='k1.schlaffoto.du', name='Du', kopf=1.0, makro=dict(gender=.5, age=.47, muscle=.45, weight=.42, height=.53), farben=dict(haut='#d3a181', rosig=.55, nagel='#d9a58e', ringstark=0)))
    f.striche_gesicht().augen().mund(); f.kleid('toigo_wool_pants', ['#55617a']).kleid('toigo_fisherman_sweater', ['#8fa3c4'], lift=.06, falten=.05); f.fertig(AUS + 'du.glb')
def wesen():
    f = Figur(dict(id='k1.schlaffoto.wesen', name='Wesen', kopf=1.16, kopfform=(.86, 1.16, 1.0), form={'head/head-fat-decr': 1.0, 'nose/nose-scale-depth-decr': 1.5, 'nose/nose-scale-horiz-decr': 1.0, 'mouth/mouth-scale-horiz-incr': 1.0, 'mouth/mouth-lowerlip-height-decr': 1.0, 'mouth/mouth-upperlip-height-decr': 1.0, 'lr:ears/ear-scale-decr': 1.9},
        makro=dict(gender=.8, age=.80, muscle=.30, weight=.06, height=.70), strecken=dict(Neck=1.9, Arm=1.4, ForeArm=1.6, Hand=1.1, **{f'Hand{n}{i}': 1.85 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'HandThumb{i}': 1.45 for i in (2, 3)}), farben=dict(haut='#cfc8ba', lippe='#857b70', ringstark=.85, ring='#4c434a', mund='#0d080a', nagel='#57504a')))
    f.striche_gesicht().augen(weiss='#e9e6d8', iris='#15130f', ri=.20, rp=.12, licht=.35).mund(zahn='#a79d86', fleisch='#2c1f20', zunge='#2c1f20'); f.fertig(AUS + 'wesen.glb')
FN = dict(lea=lea, du=du, wesen=wesen)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
