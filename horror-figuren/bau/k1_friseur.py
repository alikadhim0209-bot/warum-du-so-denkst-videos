"""Figuren fuer "Sie waren doch heute Morgen schon hier." (Horror Stories). MANN 36, rotbraune Haare, kariertes Hemd, kleine Narbe am Hinterkopf (der Doppelgaenger ist dieselbe Datei). FRISEURIN 45, platinblonder Kurzhaarschnitt, Schuerze. EHEFRAU 35, nur auf dem Selfie.
Aufruf: MH_DATA=<ordner> python3 bau/k1_friseur.py [mann friseurin ehefrau]  ->  web/modelle/k1-friseur-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from gondel import schuerze, sprossen
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-friseur-')
ROTBRAUN = '#7d3a1c'
K['k1_friseur.mann'] = k(dict(kopf=[('oval', .45), ('eckig', .25)], kiefer=[('kantig', .45), ('weich', .15)], augen=[('mittel', .55), ('mandel', .3)], nase=[('gerade', .45), ('kurz', .15)], mund=[('normal', .8), ('breit', .15)], ohr=('normal', 1), stirn=('hoch', .15), wange=('hoch', .35), koerper=[('v', .35)]),
    dict(jung=1, schoen=1, lidform='normal', form='gerade', brauen=.060, braue='#5f2c17', nase='fluegel', ringe=1, ecken=0, kinn=0), dict(haut='#e6bea3', lippe='#a9665c', wange='#d98f79', wangestark=.14, rosig=.5, ring='#8a6268', ringstark=.34, nagel='#d8a896'), augen=dict(rp=.16, ri=.44, iris='#4e6f86'))
K['k1_friseur.friseurin'] = k(dict(kopf=[('raute', .35), ('lang', .25)], kiefer=[('spitz', .25), ('kantig', .25)], augen=[('mandel', .5), ('mittel', .4)], nase=[('schmal', .45), ('gerade', .3)], mund=[('normal', .7), ('duenn', .15)], ohr=('klein', .4), wange=('hoch', .75), koerper=[('schmal', .25)]),
    dict(schoen=1, lidform='mandel', form='gerade', brauen=.044, braue='#7c6242', nase='fluegel', wimpern=3, falten=0, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#dfae90', lippe='#a2434a', wange='#cf8069', wangestark=.18, rosig=.5, ring='#7d5664', ringstark=.50, nagel='#a2434a'), augen=dict(rp=.15, ri=.43, iris='#5f7a62'))
K['k1_friseur.ehefrau'] = k(dict(kopf=[('rund', .4), ('dreieck', .25)], kiefer=[('weich', .5)], augen=[('gross', .5), ('weit', .15)], nase=[('stups', .3), ('kurz', .25)], mund=[('voll', .35), ('breit', .4)], ohr=('klein', .5), wange=('pausbacken', .3), koerper=[('schmal', .2)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.050, braue='#2b1a14', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#c98f6c', lippe='#a84c4c', wange='#c4705a', wangestark=.20, rosig=.5, nagel='#c98a78'), augen=dict(rp=.17, ri=.46, iris='#5a3a22'))

def kopfform(f):
    import figur as F_
    if not hasattr(f, 'kf'): f.kf = F_.Kopfform(f.V, f.J, f.kopf*f.masst())
    return f.kf
def narbe_hinten(f):   # alte, helle Narbe unten am Hinterkopf: haarloser Streifen mit feinem Wulst in der Mitte
    Kf = kopfform(f); n = 26; u = np.linspace(0, 1, n); a = np.pi - .10 - .34*u; e = np.radians(-17 - 10*u + 2.5*np.sin(u*5)); w0 = np.sin(np.pi*np.clip(u, .02, .98))**.6; haut = hexc('#e9bda3'); wulst = hexc('#f7dccb'); V = []; C = []; T = []
    for i in range(n):
        for q, off, c in ((-1, .06, haut*.80), (-.55, .115, haut), (-.16, .125, haut*.93), (0, .150, wulst), (.16, .125, haut*.93), (.55, .115, haut), (1, .06, haut*.80)): V.append(Kf.p(a[i], e[i] + q*w0[i]*np.radians(3.4), off)); C.append(c)
    for i in range(n - 1):
        for j in range(6): p = i*7 + j; T += [(p, p + 7, p + 1), (p + 1, p + 7, p + 8)]
    f.dazu('narbe', Teil(np.array(V), np.array(T), np.clip(np.array(C), 0, 1), np.tile(f.nur('Head'), (len(V), 1)), kante=.25)); return f
def hemdkragen(f, farbe, sk=1.):   # umgelegter Hemdkragen mit zwei Spitzen
    c = f.g('Neck') + np.array([0, .02, 0]); s_ = f.kopf*f.masst()*sk; V = []; T = []; n = 48
    for i in range(n + 1):
        t = -1 + 2*i/n; a = np.radians(180 + t*164); v = (1 + np.cos(a))/2; sp = np.clip((abs(t) - .72)/.28, 0, 1)
        for r, y in ((.60, .02 - .22*v), (.655, .37 - .30*v), (.71, .36 - .30*v), (.86 + .05*sp, .03 - .24*v - .34*sp**1.5)): V.append(c + np.array([np.sin(a)*r, y, np.cos(a)*r*.98 + .06*v])*s_)
    for i in range(n):
        for j in range(3): a, b = i*4 + j, (i + 1)*4 + j; T += [(a, b, a + 1), (a + 1, b, b + 1)]
    f.dazu('kragen', Teil(np.array(V), np.array(T), hexc(farbe), np.tile(f.nur('Spine2')*.6 + f.nur('Neck')*.4, (len(V), 1)), kante=.8)); f.teile['kragen'][-1].mu = ['karo', '#d9c48e', 4.6]; return f
def mann():
    f = Figur(dict(id='k1_friseur.mann', name='Niklas', kopf=1.04, makro=dict(gender=1, age=.53, muscle=.50, weight=.44, height=.58), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f3eee9', licht=.10).mund(zahn='#f4efe6'); f.haar(dict(weich=1, welle=.03, schwung=.5, stirn=38, pony=30, seite=6, hinten=-10, dicke=.15, farbe=ROTBRAUN, reihen=4, breite=8, wild=.8, kante=.4, scheitel=-20))
    f.kleid('toigo_wool_pants', ['#2e3440']).kleid('shoes03', ['#4a3222']); f.kleid('toigo_fisherman_sweater', ['#2f6b4a'], lift=-.03, falten=.03, mu={0: ['karo', '#d9c48e', 4.6]}); hemdkragen(f, '#2f6b4a'); narbe_hinten(f); f.fertig(AUS + 'mann.glb')
def friseurin():
    f = Figur(dict(id='k1_friseur.friseurin', name='Friseurin', kopf=1.04, makro=dict(gender=0, age=.54, muscle=.44, weight=.38, height=.56), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f2ede8', licht=.10).mund(zahn='#f1ebdf'); f.haar(dict(weich=1, welle=.02, schwung=.7, stirn=36, pony=20, seite=-10, hinten=-26, langvorn=0, dicke=.16, farbe='#e9dfc4', reihen=4, breite=8, wild=.7, kante=.4, scheitel=26))
    f.kleid('toigo_wool_pants', ['#23252c']).kleid('shoes01', ['#e6e1d6', '#b9b2a4']); f.kleid('toigo_fisherman_sweater', ['#7a2f45'], falten=.04); schuerze(f, '#20242b', '#20242b'); kragenring(f, '#7a2f45', .30, 0, .46, .60); f.fertig(AUS + 'friseurin.glb')
def ehefrau():
    f = Figur(dict(id='k1_friseur.ehefrau', name='Svenja', kopf=1.05, makro=dict(gender=0, age=.50, muscle=.42, weight=.46, height=.50), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f1ec', licht=.115).mund(zahn='#f7f3ea'); f.haar(dict(weich=1, welle=.10, schwung=.4, stirn=32, pony=24, seite=-20, hinten=-40, langvorn=1.3, lang=1.1, farbe='#2f1c15', breite=9, wild=.9, scheitel=-14, dicke=.14, bausch=.35, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#39405a']).kleid('shoes05', ['#8a7a6a', '#6a5c50']); f.kleid('toigo_fisherman_sweater', ['#e0a33c'], falten=.05); kragenring(f, '#e9b350', .32, 0, .46, .60); f.fertig(AUS + 'ehefrau.glb')
FN = dict(mann=mann, friseurin=friseurin, ehefrau=ehefrau)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
