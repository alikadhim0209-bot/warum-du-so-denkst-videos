"""Figuren fuer "Zwei Gefesselte im Keller" (Horror Stories). Alle erwachsen: DU 28, FRAU 39, MANN 46, FREMDER 43.
Aufruf: MH_DATA=<ordner> python3 bau/keller.py [du frau mann fremder]  ->  web/modelle/kl-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import mantel
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/kl-')
K['keller.du'] = k(dict(kopf=[('oval', .7)], kiefer=[('weich', .5)], augen=[('gross', .6), ('weit', .25)], nase=[('kurz', .4), ('breit', .3)], mund=[('voll', .65)], ohr=('rund', .4), wange=('hoch', .45), koerper=[('schmal', .25)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.050, braue='#2a1d18', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#a8734f', lippe='#8a4a42', wange='#b4694c', wangestark=.20, rosig=.7, nagel='#c79a80'), augen=dict(rp=.18, ri=.48, iris='#3a2212'))
K['keller.frau'] = k(dict(kopf=[('schmal', .5), ('lang', .2)], kiefer=[('spitz', .3), ('kantig', .2)], augen=[('mandel', .7), ('mittel', .4)], nase=[('gerade', .5), ('lang', .2)], mund=[('normal', .8)], ohr=('anliegend', .4), wange=('hoch', .8), koerper=[('schmal', .4)]),
    dict(schoen=1, jung=1, lidform='mandel', form='duenn', brauen=.036, braue='#7a5c3e', nase='fluegel', wimpern=2, ecken=0, kinn=0, falten=0), dict(haut='#ecc8ae', lippe='#b06a62', wange='#dc957f', wangestark=.20, rosig=.9, nagel='#e3b8a6'), augen=dict(rp=.17, ri=.44, iris='#7390a0'))
K['keller.mann'] = k(dict(kopf=[('eckig', .6), ('breit', .3)], kiefer=[('breit', .5), ('kantig', .6)], augen=[('mittel', .5), ('tief', .25)], nase=[('gross', .3), ('gerade', .3)], mund=[('normal', 1)], ohr=('normal', 1), stirn=('hoch', .25), wange=('flach', .3), koerper=[('v', .7), ('fass', .2)]),
    dict(schoen=1, form='gerade', brauen=.070, braue='#3b332e', nase='fluegel', lidform='normal', falten=0, stirn=1, ringe=1, ecken=0, kinn=0), dict(haut='#d3a182', lippe='#995f55', wange='#c17f68', wangestark=.16, rosig=.8, ring='#75505a', ringstark=.5, nagel='#d6a892'), augen=dict(rp=.18, ri=.43, iris='#55683c'))
K['keller.fremder'] = k(dict(kopf=[('raute', .3), ('schmal', .3)], kiefer=[('spitz', .2), ('grube', .4)], augen=[('schmal', .4), ('eng', .25)], nase=[('spitz', .4), ('schmal', .4)], mund=[('duenn', .7), ('breit', .6)], ohr=('klein', .5), wange=('hohl', .45), koerper=[('langbeinig', .5), ('schmal', .3)]),
    dict(schoen=1, form='gerade', brauen=.050, braue='#241d1b', nase='fluegel', lidform='zart', falten=1, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#dcbda8', lippe='#8c5d58', wange='#c79a88', wangestark=.10, rosig=.5, ring='#6a5563', ringstark=.42, nagel='#d9b4a4'), augen=dict(rp=.10, ri=.36, iris='#93a3ab'))

def muetze(f, farben, neig=-15): return hut(f, [(1.24, -.26), (1.30, -.20), (1.30, -.02), (1.27, .02), (1.30, .22), (1.24, .44), (.98, .62), (.60, .76), (0, .81)], farben, e=22, neig=neig)
def unter(f, farbe):   # Pulli unter dem Mantel: nur am Hals eigene Farbe, sonst wie der Mantel
    y = f.g('Neck')[1] - .30
    return lambda P, col, i: np.where((P[:, 1] > y)[:, None] & (abs(P[:, 0]) < .62)[:, None], col, hexc(farbe))
def armfrei(f):   # Haut am Unterarm behalten: die Aermel werden im Film hochgeschoben, das Seil liegt auf dem Handgelenk
    for s in ('Left', 'Right'):
        a, b = f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = b - a; u = (f.V - a) @ d/(d @ d); r = np.linalg.norm(f.V - a - u[:, None]*d, axis=1); f.weg -= set(np.where((u > .60) & (u < 1.3) & (r < 1.2))[0].tolist())
    return f
def du():
    f = Figur(dict(id='keller.du', name='Du', kopf=1.06, makro=dict(gender=0, age=.44, muscle=.52, weight=.42, height=.50), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f2ec', licht=.115).mund(zahn='#f7f3ea'); f.haar(dict(weich=1, welle=.13, schwung=.5, stirn=26, pony=22, seite=-26, hinten=-44, langvorn=1.0, lang=1.0, farbe='#1d1411', breite=9, wild=.8, scheitel=10, dicke=.11, bausch=.25, reihen=4, kante=.4))
    f.kleid('toigo_fisherman_sweater', ['#565e63'], lift=.02, falten=.04).kleid('male_worksuit01', ['#b07a2c', '#5d5a4e', '#3a352c'], 3, falten=.03, lift=.12, nur=[0, 2]).kleid('toigo_ankle_boots_male', ['#4a3322']); muetze(f, ['#2a4a3a']*3 + ['#38624c']*5); f.fertig(AUS + 'du.glb')
def frau():
    f = Figur(dict(id='keller.frau', name='Frau', kopf=1.05, makro=dict(gender=0, age=.58, muscle=.36, weight=.36, height=.56), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f4efe8', licht=.105).mund(zahn='#f4efe2'); f.haar(dict(weich=1, welle=.02, schwung=.25, stirn=36, pony=33, seite=-18, hinten=-40, langvorn=1.3, lang=1.2, farbe='#8f6c48', breite=9, wild=.45, scheitel=-16, dicke=.15, bausch=.35, reihen=4, kante=.4))
    f.kleid('toigo_female_suit_2', ['#cdb78f', '#2b3040', '#7d4a50', '#6b3d44', '#a89269', '#a89269'], teile=True, falten=.02)
    f.kleid('culturalibre_heroine_boots_1', ['#5f3e2a'], lift=.07); armfrei(f); f.fertig(AUS + 'frau.glb')
def mann():
    f = Figur(dict(id='keller.mann', name='Mann', kopf=1.04, makro=dict(gender=1, age=.62, muscle=.62, weight=.58, height=.60), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#efe8dc', licht=.08).mund(zahn='#e9e0c8'); f.haar(dict(weich=1, stirn=44, pony=40, seite=4, hinten=-24, dicke=.09, farbe='#4b423c', reihen=3, breite=9, wild=.9, kante=.4, scheitel=18))
    f.kleid('male_casualsuit05', ['#34373d', '#4a463e', '#5f7f9f', '#3c3a36'], falten=.03, teile=True).kleid('shoes03', ['#85796a']); armfrei(f); f.fertig(AUS + 'mann.glb')
def fremder():
    f = Figur(dict(id='keller.fremder', name='Fremder', kopf=1.03, makro=dict(gender=1, age=.60, muscle=.48, weight=.40, height=.68), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#ece8e2', licht=.05).mund(zahn='#f2eee4'); f.haar(dict(weich=1, stirn=40, pony=36, seite=0, hinten=-26, dicke=.07, farbe='#241e1c', reihen=3, breite=9, wild=.2, kante=.4, scheitel=-22))
    f.kleid('toigo_ankle_boots_male', ['#1c1917'], lift=.04).kleid('toigo_male_double-breasted_suit', ['#3a3e4a', '#5a5f6c'], 2, lift=.05, falten=.03); rock(f, 4.9, .10, '#363a46', falten=.35); kragenring(f, '#6b6f7a', .40, 0, .50, .62); hut(f, [(1.06, -.16), (1.10, .0), (1.26, .12), (1.24, .24), (.95, .36), (0, .42)], ['#3a3e48', '#474c58', '#40444f', '#40444f', '#40444f'], e=28); schirm(f, '#23252c'); f.fertig(AUS + 'fremder.glb')
FN = dict(du=du, frau=frau, mann=mann, fremder=fremder)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
