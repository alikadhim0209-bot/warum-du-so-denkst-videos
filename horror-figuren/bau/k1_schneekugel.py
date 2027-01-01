"""Figuren fuer "In der Schneekugel brennt Licht." (Horror Stories). MANN 41, dunkler Vollbart, gruener Norwegerpulli. FRAU 38, kupferrotes Haar, blauer Rollkragen. NACHBARIN 61, kurzes graues Haar, roter Mantel, Muetze.
GESTALT: viel zu lang fuer jedes Haus, Gesicht glatt und bleich wie eine Porzellanfigur mit feinen Spruengen, blasse Augen ohne Brauen, dunkler Mantel.
Aufruf: MH_DATA=<ordner> python3 bau/k1_schneekugel.py [mann frau nachbarin gestalt]  ->  web/modelle/k1-schneekugel-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from gondel import jacke, kurzbart, sprossen, muetze
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-schneekugel-')
K['k1_schneekugel.mann'] = k(dict(kopf=[('breit', .3), ('oval', .35)], kiefer=[('breit', .3), ('kantig', .3)], augen=[('mittel', .7), ('gross', .2)], nase=[('breit', .25), ('gerade', .4)], mund=[('normal', .9)], ohr=('normal', 1), stirn=('hoch', .2), wange=('hoch', .2), koerper=[('fass', .3)]),
    dict(schoen=1, lidform='normal', form='gerade', brauen=.075, braue='#2a1c16', nase='fluegel', falten=0, stirn=1, ringe=1, ecken=0, kinn=0), dict(haut='#deb093', lippe='#a8665a', wange='#cf8069', wangestark=.18, rosig=.5, ring='#866066', ringstark=.32, nagel='#d3a38e'), augen=dict(rp=.17, ri=.47, iris='#7a4a22'))
K['k1_schneekugel.frau'] = k(dict(kopf=[('oval', .4), ('dreieck', .25)], kiefer=[('spitz', .25), ('weich', .25)], augen=[('gross', .5), ('mandel', .25)], nase=[('kurz', .25), ('gerade', .3)], mund=[('voll', .35), ('normal', .5)], ohr=('klein', .5), wange=('hoch', .55), koerper=[('schmal', .2)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', brauen=.046, braue='#8a4424', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#f0cdb6', lippe='#b65a58', wange='#e0907c', wangestark=.18, rosig=.5, nagel='#b65a58'), augen=dict(rp=.16, ri=.46, iris='#4c7a5c'))
K['k1_schneekugel.nachbarin'] = k(dict(kopf=[('rund', .5), ('breit', .2)], kiefer=[('weich', .5)], augen=[('mittel', .6), ('klein', .15)], nase=[('knolle', .35), ('kurz', .2)], mund=[('normal', .7), ('breit', .2)], ohr=('rund', .5), wange=('pausbacken', .4), koerper=[('birne', .3)]),
    dict(schoen=1, lidform='normal', form='bogen', brauen=.042, braue='#8c867e', nase='fluegel', wimpern=2, falten=1, stirn=1, ecken=0, kinn=0), dict(haut='#e9c0a6', lippe='#a85656', wange='#dd8672', wangestark=.28, rosig=.6, nagel='#d9a894'), augen=dict(rp=.16, ri=.43, iris='#4f7391'))
K['k1_schneekugel.gestalt'] = k(dict(kopf=[('lang', .5), ('oval', .4)], kiefer=[('spitz', .55)], augen=[('riesig', .9), ('weit', .35)], nase=[('schmal', .7), ('kurz', .3)], mund=[('duenn', .5), ('breit', .7)], ohr=('anliegend', 1), stirn=('hoch', .6), wange=('hohl', .7), koerper=[('schmal', .9), ('schwanenhals', .8)]),
    dict(jung=1, lidform='rund', form='duenn', brauen=.0001, braue='#dcdcd4', nase='punkte', ecken=0, kinn=0, unter=0), dict(haut='#dfe0da', lippe='#6a3a44', wange='#cf8f92', wangestark=.34, ring='#54485a', ringstark=.55, nagel='#8c8a86'), augen=dict(weiss='#eef0ec', rp=.085, ri=.40, iris='#86b9cb'),
    strecken=dict(RightArm=1.45, LeftArm=1.45, RightForeArm=1.55, LeftForeArm=1.55, RightHand=1.40, LeftHand=1.40, Neck=1.9, LeftLeg=1.25, RightLeg=1.25))

def vollbart(f, farben):   # dichter Vollbart samt Schnurrbart und Koteletten, Lippen frei
    r = np.random.default_rng(21); P = base()[0]; x, y = abs(P[:, 0]), P[:, 1]; oben = 6.60 + np.maximum(0, x - .30)*1.9; w = np.clip((oben + .08 - y)/.10, 0, 1)*np.clip((P[:, 2] - .0)/.25, 0, 1)*np.clip((y - 5.98)/.10, 0, 1); sb = np.clip(1 - np.abs(y - 6.775)/.075, 0, 1)*np.clip((.36 - x)/.06, 0, 1)*1.6; w = np.clip(np.maximum(w, sb), 0, 1); lip = np.clip(1 - np.hypot(x/.27, (y - 6.615)/.085), 0, 1)*4; w *= np.clip(1 - lip, 0, 1)*f.W0[:, f.names.index('mixamorig:Head')]; f.hautfarbe[:] = f.hautfarbe*(1 - .86*w[:, None]) + hexc(farben[0])*.86*w[:, None]
    for i in range(1500):
        x = r.uniform(-.66, .66); y = r.uniform(6.08, 7.05); a = abs(x)
        if np.hypot(a/.25, (y - 6.615)/.085) < 1: continue
        if y > 6.60 + max(0, a - .30)*1.9 and not (a < .33 and 6.715 < y < 6.83): continue
        if y < 6.08 + max(0, a - .26)*1.2: continue
        oben_ = y > 6.70 and a < .36; l = .030 if oben_ else .075
        if oben_ and (a < .05 or i % 2): continue
        if y > 6.55 and a > .36 and i % 3: continue
        f.st.strich([(x, y), (x*1.01, y - l*.5), (x*1.03, y - l)], .012, farben[i % len(farben)], 4, 'ende')
    return f
def mann():
    f = Figur(dict(id='k1_schneekugel.mann', name='Mann', kopf=1.04, makro=dict(gender=1, age=.56, muscle=.50, weight=.56, height=.60), farben=dict(ringstark=0)))
    f.striche_gesicht(); vollbart(f, ['#33231b', '#3a2820', '#2e1e17', '#5a4a40']); f.augen(weiss='#f4efe9', licht=.10).mund(zahn='#f2ece0')
    f.haar(dict(weich=1, welle=.05, schwung=.6, stirn=36, pony=34, seite=4, hinten=-22, dicke=.15, farbe='#2c1d17', reihen=4, breite=8, wild=.9, kante=.4, scheitel=24))
    f.kleid('toigo_wool_pants', ['#4a3f38']).kleid('shoes03', ['#6a4428']); f.kleid('toigo_fisherman_sweater', ['#1f6b45'], falten=.04); ny = f.g('Neck')[1]; f.huelle(lambda V: region(f, 'Spine2', 'Spine1', 'Shoulder', ab=.55) & (V[:, 1] > ny - 1.3), .035, '#e9e0c8', glatt=3, weg=False, kante=.5); kragenring(f, '#e9e0c8', .30, 0, .46, .62); f.fertig(AUS + 'mann.glb')
def frau():
    f = Figur(dict(id='k1_schneekugel.frau', name='Frau', kopf=1.04, makro=dict(gender=0, age=.51, muscle=.42, weight=.42, height=.52), farben=dict(ringstark=0)))
    f.striche_gesicht(); sprossen(f); f.augen(weiss='#f6f1ec', licht=.11).mund(zahn='#f6f1e6')
    f.haar(dict(weich=1, welle=.12, schwung=.5, stirn=33, pony=22, seite=-30, hinten=-46, langvorn=.9, lang=.8, farbe='#a8451c', breite=9, wild=.9, scheitel=18, dicke=.15, bausch=.3, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#3c4a66']).kleid('shoes05', ['#7a5a44', '#5a4232']); f.kleid('toigo_fisherman_sweater', ['#4f78b0'], falten=.05); kragenring(f, '#5c86bf', .46, 0, .46, .58); f.fertig(AUS + 'frau.glb')
def nachbarin():
    f = Figur(dict(id='k1_schneekugel.nachbarin', name='Frau Kranz', kopf=1.06, makro=dict(gender=0, age=.72, muscle=.38, weight=.60, height=.36), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f3eee8', licht=.10).mund(zahn='#f0e9da'); f.haar(dict(weich=1, welle=.10, schwung=.4, stirn=34, pony=20, seite=-16, hinten=-28, dicke=.13, farbe='#b9b4ac', reihen=3, breite=9, wild=.9, kante=.4, scheitel=-16))
    f.kleid('toigo_wool_pants', ['#33384a']).kleid('toigo_ankle_boots_female', ['#4a2f24', '#33211a']); f.kleid('toigo_fisherman_sweater', ['#e8e0cf']); jacke(f, '#c8262b'); rock(f, 3.7, .22, '#c8262b', falten=.04); kragenring(f, '#f0e6d0', .42, 0, .58, .78); muetze(f, ['#f2c230']*12); f.fertig(AUS + 'nachbarin.glb')
def spruenge(f):   # feine Glasurspruenge wie bei altem Porzellan
    r = np.random.default_rng(4)
    for x0, y0, w, n in ((-.10, 7.95, -1.9, 9), (.34, 7.70, -1.2, 8), (-.42, 7.05, -1.1, 8), (.40, 6.72, 2.4, 6), (.05, 6.45, -1.4, 5)):
        P = [(x0, y0)]
        for i in range(n):
            w += r.normal(0, .45); P.append((P[-1][0] + .075*np.cos(w), P[-1][1] + .075*np.sin(w)))
            if i in (2, 5): q = w + r.choice([-1, 1])*1.1; f.st.strich([P[-1], (P[-1][0] + .07*np.cos(q), P[-1][1] + .07*np.sin(q)), (P[-1][0] + .12*np.cos(q + .4), P[-1][1] + .12*np.sin(q + .4))], .007, '#4a4854', 5, 'ende')
        f.st.strich(P, .010, '#3c3a46', 20, 'mitte')
def gestalt():
    f = Figur(dict(id='k1_schneekugel.gestalt', name='Gestalt', kopf=1.10, makro=dict(gender=1, age=.5, muscle=.2, weight=.14, height=.95), farben=dict()))
    f.striche_gesicht(); spruenge(f); f.haar(dict(weich=1, welle=.0, schwung=.2, stirn=42, pony=40, seite=14, hinten=-6, dicke=.07, farbe='#15141a', reihen=3, breite=7, wild=.1, kante=.4, scheitel=30)); f.augen(weiss='#eef0ec', licht=.30, r=1.06).mund(zahn='#e4e0d0', fleisch='#2a1218')
    f.kleid('toigo_wool_pants', ['#15161c']).kleid('shoes03', ['#0f0f13']); f.kleid('toigo_fisherman_sweater', ['#1b1c26'], falten=.05); jacke(f, '#1d1f2b', .20); rock(f, 2.6, .30, '#1d1f2b', falten=.05); kragenring(f, '#2a2c3a', .95, 0, .46, .66); f.fertig(AUS + 'gestalt.glb')
FN = dict(mann=mann, frau=frau, nachbarin=nachbarin, gestalt=gestalt)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
