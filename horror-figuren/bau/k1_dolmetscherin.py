"""Figuren fuer "Nur ich verstehe, was er sagt" (Kennwort dolmetscherin, Horror Stories, langer Film quer).
ILKA 42, Dolmetscherin · BRANDT 55, Kapitaen (das Ding) · ECHT = Brandt mit Brille, nur fuers Foto · ALT um 70, der Gerettete · PIA 29, Schiffsaerztin · CREW1, CREW2 Mannschaft · FAHRER, Taxi.
Aufruf: MH_DATA=<ordner> python3 bau/k1_dolmetscherin.py [name ...]  ->  web/modelle/k1-dolmetscherin-*.glb (nie ins Repo)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import dutt, mantel, brille, knoepfe, halbglatze
from gondel import kurzbart, jacke, muetze, weiter
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-dolmetscherin-')
PETROL, MARINE, GOLD = '#0f6570', '#1c2947', '#d8a94a'
K['k1_dolmetscherin.ilka'] = k(dict(kopf=[('raute', .55), ('eckig', .2)], kiefer=[('kantig', .45)], augen=[('mittel', .6), ('tief', .25)], nase=[('haken', .28), ('gerade', .4)], mund=[('breit', .35), ('duenn', .2)], ohr=('klein', .5), wange=('hoch', 1.), koerper=[('schmal', .2)]),
    dict(schoen=1, lidform='schlupf', form='gerade', brauen=.060, braue='#2e2a2c', nase='fluegel', wimpern=3, ecken=0, kinn=0, falten=1, stirn=1, ringe=1), dict(haut='#d9a683', lippe='#a2564c', wange='#c77d62', wangestark=.16, rosig=.7, nagel='#c99880', ring='#86584e', ringstark=.35), augen=dict(rp=.17, ri=.45, iris='#5b3a22'))
K['k1_dolmetscherin.brandt'] = k(dict(kopf=[('eckig', .55), ('lang', .15)], kiefer=[('breit', .35), ('grube', .5)], augen=[('schmal', .35), ('mittel', .5)], nase=[('gerade', .5), ('schmal', .3)], mund=[('breit', .5), ('duenn', .35)], ohr=('anliegend', .6), wange=('flach', .5), koerper=[('v', .5)]),
    dict(schoen=1, form='gerade', brauen=.062, braue='#3b3a3e', nase='fluegel', lidform='normal', falten=1, stirn=1, ringe=0, ecken=0, kinn=0), dict(haut='#dcb195', lippe='#9c5d54', wange='#c98b74', wangestark=.12, rosig=.5, nagel='#cfa58c'), augen=dict(rp=.12, ri=.42, iris='#7d8c94'))
K['k1_dolmetscherin.echt'] = K['k1_dolmetscherin.brandt']
K['k1_dolmetscherin.alt'] = k(dict(kopf=[('hager', .6), ('oval', .2)], kiefer=[('fliehend', .3), ('kurz', .2)], augen=[('gross', .55), ('haengend', .45)], nase=[('lang', .35), ('flach', .2)], mund=[('normal', 1)], ohr=('gross', .7), wange=('hohl', .8), koerper=[('schmal', .9)]),
    dict(form='angst', brauen=.050, braue='#d5d0c6', nase='fluegel', lidform='rund', falten=2, stirn=3, ringe=2, ecken=0, kinn=0, hohl=.8), dict(haut='#c99a78', lippe='#96665a', wange='#b87a60', wangestark=.18, rosig=.5, ring='#7c5148', ringstark=.55, nagel='#bb9478'), augen=dict(rp=.18, ri=.48, iris='#3f7f8c'))
K['k1_dolmetscherin.pia'] = k(dict(kopf=[('rund', .35), ('oval', .3)], kiefer=[('weich', .5)], augen=[('gross', .6), ('mandel', .2)], nase=[('breit', .3), ('kurz', .35)], mund=[('voll', .85)], ohr=('klein', .4), wange=('hoch', .4), koerper=[('schmal', .15)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', brauen=.050, braue='#1b1210', nase='fluegel', wimpern=4, ecken=0, kinn=0), dict(haut='#9a6444', lippe='#8c4038', wange='#8c4c36', wangestark=.14, rosig=.5, nagel='#b98468'), augen=dict(rp=.18, ri=.47, iris='#3a2214'))
K['k1_dolmetscherin.crew1'] = k(dict(kopf=[('breit', .5)], kiefer=[('breit', .4)], augen=[('klein', .4), ('mittel', .4)], nase=[('breit', .4)], mund=[('normal', 1)], ohr=('abstehend', .5), wange=('pausbacken', .3), koerper=[('fass', .5)]),
    dict(schoen=1, form='gerade', brauen=.07, braue='#8a4a26', nase='fluegel', lidform='normal', falten=1, stirn=1, ringe=1, ecken=0, kinn=0), dict(haut='#dba588', lippe='#a5604f', wange='#cc7a60', wangestark=.2, rosig=.9, nagel='#cfa085'), augen=dict(rp=.15, ri=.43, iris='#5d7a52'))
K['k1_dolmetscherin.crew2'] = k(dict(kopf=[('schmal', .5), ('lang', .2)], kiefer=[('spitz', .3)], augen=[('epikanthus', .5), ('mittel', .4)], nase=[('flach', .3)], mund=[('klein', .3)], ohr=('normal', 1), wange=('hoch', .5), koerper=[('schmal', .5)]),
    dict(jung=1, schoen=1, form='gerade', brauen=.05, braue='#1d1a1c', nase='fluegel', lidform='mandel', ecken=0, kinn=0), dict(haut='#dcae86', lippe='#a8665a', wange='#cf8a6c', wangestark=.14, rosig=.5, nagel='#cfa68a'), augen=dict(rp=.16, ri=.45, iris='#33231a'))
K['k1_dolmetscherin.fahrer'] = k(dict(kopf=[('birne', .4), ('rund', .3)], kiefer=[('doppel', .5)], augen=[('mittel', .6)], nase=[('knolle', .2)], mund=[('normal', 1)], ohr=('gross', .5), wange=('haengend', .4), koerper=[('stiernacken', .3), ('bauch', .3)]),
    dict(schoen=1, form='gerade', brauen=.07, braue='#77706a', nase='fluegel', lidform='normal', falten=2, stirn=2, ringe=1, ecken=0, kinn=0), dict(haut='#cf9c7e', lippe='#94584c', wange='#bd7358', wangestark=.18, rosig=.8, nagel='#c69678'), augen=dict(rp=.16, ri=.42, iris='#4d5a3a'))

_kr = kragenring
def kragenring(f, *a, **o): _kr(f, *a, **o); f.teile['kragen'][-1].V[:, 1] -= .11*f.masst()
OBEN = ('Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips')
def hals(f, farbe, ab, hoch=.44):   # Rollkragen und Schulterstueck: schliesst die Luecke zwischen Kleidung und Kragen
    ny = f.g('Neck')[1]; f.huelle(lambda V: region(f, 'Spine2', 'Shoulder', 'Neck', 'Spine1', ab=.5) & (V[:, 1] < ny + hoch + .2*(V[:, 2] < 0)) & (V[:, 1] > ny - 1.0), ab, farbe, glatt=5, falten=.02)
def pulli(f, farbe, ab=.12, hals=None):
    ny, hy = f.g('Neck')[1], f.g('Hips')[1]; f.huelle(lambda V: region(f, *OBEN, 'Neck', ab=.5) & (V[:, 1] < ny + .40 + .2*(V[:, 2] < 0)) & (V[:, 1] > hy - .45), ab, farbe, glatt=5, falten=.045); kragenring(f, hals or farbe, .28, 0, .52, .66)
def ilka():
    f = Figur(dict(id='k1_dolmetscherin.ilka', name='Ilka', kopf=1.04, makro=dict(gender=0, age=.52, muscle=.44, weight=.42, height=.58), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f4eee6', licht=.11).mund(zahn='#f2ecdf'); f.haar(dict(weich=1, welle=.05, schwung=.35, stirn=33, pony=27, seite=-4, hinten=-26, langvorn=.75, lang=.35, farbe='#868c94', breite=9, wild=.5, scheitel=26, dicke=.13, bausch=.45, reihen=4, kante=.45))
    f.kleid('toigo_wool_pants', ['#23272e']).kleid('toigo_ankle_boots_male', ['#1b1614']); f.kleid('toigo_fisherman_sweater', ['#0b4c55'], lift=.02, falten=.03); hals(f, '#22282f', .09, .52); mantel(f, PETROL, .17, 3.0, .30); weiter(f, .10); kragenring(f, '#0b4c55', .34, 0, .58, .80); knoepfe(f, '#0a343a', 3, .34, True); f.fertig(AUS + 'ilka.glb')
def kapitaen(name, br):
    f = Figur(dict(id='k1_dolmetscherin.' + name, name='Brandt', kopf=1.03, makro=dict(gender=1, age=.66, muscle=.58, weight=.46, height=.66), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f2ec', licht=.085 if name == 'brandt' else .12).mund(zahn='#f6f3ea'); f.haar(dict(weich=1, welle=.03, schwung=.3, stirn=41, pony=37, seite=10, hinten=-20, langvorn=.25, lang=.12, farbe='#5d6068', breite=8, wild=.15, scheitel=-26, dicke=.10, bausch=.30, reihen=4, kante=.45))
    f.kleid('toigo_wool_pants', ['#141b2e']).kleid('shoes03', ['#0e0d10']); hals(f, MARINE, .13, .46); jacke(f, MARINE, .17); kragenring(f, MARINE, .46, 0, .54, .70); knoepfe(f, GOLD, 4, .36)
    for s in ('Left', 'Right'):   # Goldstreifen am Aermel
        a, b = f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = (b - a)/np.linalg.norm(b - a)
        x_ = np.cross(d, [0, 0, 1.]); x_ /= np.linalg.norm(x_); M_ = np.stack([x_, d, np.cross(x_, d)], 1); P_ = np.vstack([t.V for t in f.teile['kleidung']])
        for q in (.70, .78, .86):
            m = a + (b - a)*q; r_ = P_ - m; l_ = r_@d; e_ = np.linalg.norm(r_ - np.outer(l_, d), axis=1); u_ = (abs(l_) < .12) & (e_ < .8); R_ = np.percentile(e_[u_], 92) + .012 if u_.any() else .42
            f.an(s + 'ForeArm', dreh([(R_ - .03, -.045), (R_ + .012, -.035), (R_ + .012, .035), (R_ - .03, .045)], 28, p=list(m), farbe=GOLD, rot=M_), name='knopf')
    if br: brille(f, '#2a1c14')
    f.fertig(AUS + name + '.glb')
def alt():
    f = Figur(dict(id='k1_dolmetscherin.alt', name='Alter', kopf=1.02, makro=dict(gender=1, age=.93, muscle=.28, weight=.14, height=.52), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f0eadf', licht=.13).mund(zahn='#d9cda8'); f.haar(dict(weich=1, welle=.12, schwung=.4, stirn=56, pony=54, seite=-4, hinten=-34, langvorn=.5, lang=.8, farbe='#dcd8cf', breite=8, wild=1.2, scheitel=0, dicke=.07, reihen=4, kante=.45)); kurzbart(f, ['#dcd8ce', '#c4bfb4', '#eae6dc'])
    f.kleid('toigo_wool_pants', ['#6c7d86']); pulli(f, '#b9c9c6', .11, '#9db2b0'); f.fertig(AUS + 'alt.glb')
def pia():
    f = Figur(dict(id='k1_dolmetscherin.pia', name='Pia', kopf=1.05, makro=dict(gender=0, age=.45, muscle=.46, weight=.40, height=.48), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f7f2ec', licht=.115).mund(zahn='#f8f4ec'); f.haar(dict(weich=1, welle=.16, schwung=.3, stirn=38, pony=36, seite=14, hinten=-16, langvorn=.3, lang=.1, farbe='#1f1513', breite=9, wild=.6, scheitel=0, dicke=.11, bausch=.3, reihen=4, kante=.4)); dutt(f, '#1f1513', .55, 46)
    f.kleid('toigo_wool_pants', ['#2f5d55']).kleid('shoes01', ['#e8e4dc']); pulli(f, '#d9662e', .07); mantel(f, '#eef0ee', .15, 3.9, .18); weiter(f, .08); knoepfe(f, '#b9bcbc', 3, .30, True); f.fertig(AUS + 'pia.glb')
def crew1():
    f = Figur(dict(id='k1_dolmetscherin.crew1', name='Crew1', kopf=1.03, makro=dict(gender=1, age=.58, muscle=.62, weight=.62, height=.54), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f0e9df', licht=.09).mund(zahn='#ebe2cc'); f.haar(dict(weich=1, stirn=46, pony=44, seite=10, hinten=-22, dicke=.09, farbe='#a5562a', reihen=3, breite=9, wild=.7, kante=.4, scheitel=10)); kurzbart(f, ['#a5562a', '#8a4420', '#bd6a38'])
    f.kleid('toigo_wool_pants', ['#35332f']).kleid('shoes03', ['#2c211b']); pulli(f, '#3f5a7a', .17); f.fertig(AUS + 'crew1.glb')
def crew2():
    f = Figur(dict(id='k1_dolmetscherin.crew2', name='Crew2', kopf=1.04, makro=dict(gender=1, age=.46, muscle=.46, weight=.34, height=.50), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f5efe6', licht=.10).mund(zahn='#f3ecdc'); f.haar(dict(weich=1, welle=.05, stirn=40, pony=36, seite=8, hinten=-18, langvorn=.4, dicke=.11, farbe='#17151a', reihen=4, breite=9, wild=.8, kante=.45, scheitel=14))
    f.kleid('toigo_wool_pants', ['#3a3f45']).kleid('shoes03', ['#2c211b']); pulli(f, '#a8402e', .14); f.fertig(AUS + 'crew2.glb')
def fahrer():
    f = Figur(dict(id='k1_dolmetscherin.fahrer', name='Fahrer', kopf=1.04, makro=dict(gender=1, age=.72, muscle=.48, weight=.66, height=.52), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#efe8de', licht=.09).mund(zahn='#ebe2cc'); halbglatze(f, '#8d8a86')
    f.kleid('toigo_wool_pants', ['#35332f']).kleid('shoes03', ['#2c211b']); hals(f, '#6b4a2c', .13, .40); jacke(f, '#6b4a2c', .18); kragenring(f, '#4e351f', .42, 0, .56, .74); f.fertig(AUS + 'fahrer.glb')
FN = dict(ilka=ilka, brandt=lambda: kapitaen('brandt', 0), echt=lambda: kapitaen('echt', 1), alt=alt, pia=pia, crew1=crew1, crew2=crew2, fahrer=fahrer)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
