"""Figuren fuer "Die 110 ruft an: Lass die Polizei nicht rein!" (Horror Stories). Alle erwachsen: DU 36, die zwei (UF wirkt 30, UM wirkt 50), KERN 67.
Aufruf: MH_DATA=<ordner> python3 bau/anruf110.py [du uf um kern]  ->  web/modelle/an-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import mantel, dutt
from gondel import jacke, weiter
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/an-')
K['anruf.du'] = k(dict(kopf=[('rund', .25), ('oval', .5)], kiefer=[('weich', .2), ('spitz', .5)], augen=[('gross', .65), ('mandel', .15)], nase=[('kurz', .25), ('gerade', .2)], mund=[('voll', .45), ('klein', .15)], ohr=('normal', 1), wange=('hoch', .3), koerper=[('schmal', .2)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.042, braue='#2c1c16', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#c08d68', lippe='#99564c', wange='#c67a5c', wangestark=.18, rosig=.7, nagel='#d8ab8e'), augen=dict(rp=.18, ri=.48, iris='#3a2415'))
K['anruf.uf'] = k(dict(kopf=[('schmal', .4), ('oval', .4)], kiefer=[('spitz', .45)], augen=[('mittel', .7), ('weit', .25)], nase=[('schmal', .45), ('spitz', .2)], mund=[('normal', .8), ('duenn', .2)], ohr=('anliegend', .5), wange=('hoch', .5), koerper=[('schmal', .35)]),
    dict(jung=1, schoen=1, lidform='zart', form='duenn', brauen=.036, braue='#a08250', nase='fluegel', wimpern=1, ecken=0, kinn=0, ringe=1), dict(haut='#e3c8b6', lippe='#a8706a', wange='#d3a090', wangestark=.08, rosig=.35, ring='#7d6a7c', ringstark=.40, nagel='#d8bcb0'), augen=dict(rp=.11, ri=.42, iris='#9db4bd'))
K['anruf.um'] = k(dict(kopf=[('breit', .5), ('eckig', .35)], kiefer=[('breit', .4), ('grube', .6)], augen=[('mittel', .5), ('tief', .2)], nase=[('gerade', .5), ('gross', .2)], mund=[('normal', .9), ('breit', .35)], ohr=('gross', .3), wange=('flach', .4), koerper=[('v', .6), ('fass', .2)]),
    dict(schoen=1, form='gerade', brauen=.066, braue='#6f6b68', nase='fluegel', lidform='normal', falten=1, stirn=1, ringe=1, ecken=0, kinn=0), dict(haut='#d9bba6', lippe='#956a62', wange='#c79a88', wangestark=.08, rosig=.35, ring='#6c5c6a', ringstark=.45, nagel='#cbb0a4'), augen=dict(rp=.11, ri=.40, iris='#8fa3ab'))
K['anruf.kern'] = k(dict(kopf=[('oval', .5), ('schmal', .3)], kiefer=[('weich', .4), ('spitz', .25)], augen=[('gross', .4), ('haengend', .2)], nase=[('gerade', .3), ('gross', .12)], mund=[('normal', 1), ('hoch', .3)], ohr=('lang', .4), wange=('hoch', .6), koerper=[('schmal', .5), ('langbeinig', .3)]),
    dict(schoen=1, form='gerade', brauen=.036, braue='#a39a8e', nase='fluegel', lidform='rund', falten=1, stirn=0, ringe=1, wimpern=2, ecken=0, kinn=0), dict(haut='#e2bda3', lippe='#b0675e', wange='#d98d78', wangestark=.20, rosig=.8, ring='#946e70', ringstark=.35, nagel='#dcb09c'), augen=dict(rp=.15, ri=.40, iris='#5f7f5c'))
BLAU, HEMD = '#22335a', '#b9c8dc'
HEMDTEIL = lambda f: (lambda c, y=f.g('Neck')[1]: 1 - ((abs(c[:, 0]) < 1.25) & (c[:, 1] > y - .95)))
def kragen(f, farbe, h, r0, r1):   # der Kragen aus jacke() ist zu weit: gegen einen engen tauschen
    f.teile['kragen'].pop(); return kragenring(f, farbe, h, 14, r0, r1)
def muetze(f):   # Schirmmuetze: hohes Band, flacher Teller, kein Zeichen (das leere Schild kommt im Film dazu)
    hut(f, [(1.10, -.20), (1.12, .08), (1.13, .14), (1.27, .36), (1.28, .42), (1.20, .52), (.64, .60), (0, .61)], ['#141c33', '#c9ced6', BLAU, BLAU, '#2b3d69', '#26375f', '#26375f'], e=28, n=64); schirm(f, '#0e1018', e=25, l=.40, breit=56, tief=-.18); return f
def uniform(f, r1=.62):
    f.hautfarbe[region(f, 'Spine2', 'Spine1', 'Shoulder', ab=.55)] = hexc(BLAU)   # nichts Helles im Halsausschnitt
    f.hautfarbe[region(f, 'Hips', 'UpLeg', 'Leg', 'Foot', ab=.5)] = hexc('#1b2540')
    f.kleid('toigo_wool_pants', ['#1b2540']).kleid('toigo_ankle_boots_male', ['#14151a']).kleid('toigo_fisherman_sweater', [BLAU, BLAU], teilung=HEMDTEIL(f), nur=[0], weg=False); jacke(f, BLAU, .20); kragen(f, BLAU, .40, .50, r1); return muetze(f)
def du():
    f = Figur(dict(id='anruf.du', name='Du', kopf=1.06, makro=dict(gender=0, age=.50, muscle=.42, weight=.34, height=.56, asian=.25), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f2ec', licht=.115).mund(zahn='#f7f3ea'); f.haar(dict(weich=1, welle=.02, schwung=.35, stirn=34, pony=13, seite=-24, hinten=-42, langvorn=.75, lang=.70, farbe='#2c1c16', breite=9, wild=.4, scheitel=0, dicke=.14, bausch=.35, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#3b4350']).kleid('toigo_flats', ['#8d8a86']).kleid('toigo_fisherman_sweater', ['#a8761f', '#a8761f'], teilung=HEMDTEIL(f), nur=[0], weg=False); kragenring(f, '#a8761f', .22, 0, .42, .50); jacke(f, '#d9a02c', .20); kragen(f, '#d9a02c', .28, .48, .66); f.fertig(AUS + 'du.glb')
def uf():
    f = Figur(dict(id='anruf.uf', name='UF', kopf=1.05, makro=dict(gender=0, age=.46, muscle=.48, weight=.36, height=.615), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#efece8', licht=.07).mund(zahn='#f2ede2'); f.haar(dict(weich=1, stirn=27, pony=24, seite=-9, hinten=-26, langvorn=.45, dicke=.06, farbe='#b8964e', breite=9, wild=.15, reihen=3, kante=.4, scheitel=12)); dutt(f, '#a98745', .42, 0); uniform(f); f.fertig(AUS + 'uf.glb')
def um():
    f = Figur(dict(id='anruf.um', name='UM', kopf=1.03, makro=dict(gender=1, age=.63, muscle=.58, weight=.48, height=.462), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#ece8e2', licht=.06).mund(zahn='#eee8da'); f.haar(dict(weich=1, stirn=28, pony=26, seite=-8, hinten=-24, langvorn=.40, dicke=.05, farbe='#7d7c7c', breite=9, wild=.3, reihen=3, kante=.4)); uniform(f, .76); f.fertig(AUS + 'um.glb')
def kern():
    f = Figur(dict(id='anruf.kern', name='Kern', kopf=1.04, makro=dict(gender=0, age=.84, muscle=.36, weight=.34, height=.54), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f3eee8', licht=.10).mund(zahn='#efe8d8'); f.haar(dict(weich=1, welle=.05, schwung=.3, stirn=38, pony=30, seite=-2, hinten=-28, dicke=.12, farbe='#e4e0d8', breite=9, wild=.6, scheitel=-10, bausch=.3, reihen=4, kante=.4))
    from gondel import seitenzopf
    seitenzopf(f, '#d8d3ca'); f.kleid('toigo_wool_pants', ['#8d8276']).kleid('toigo_flats', ['#7a4a50']).kleid('toigo_fisherman_sweater', ['#d9cfc0', '#d9cfc0'], teilung=HEMDTEIL(f), nur=[0], weg=False); mantel(f, '#7c2430', .19, 3.2, .10); weiter(f); f.fertig(AUS + 'kern.glb')
FN = dict(du=du, uf=uf, um=um, kern=kern)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
