"""Figuren fuer "Rote oder gruene Tuer?" (Was waehlst du?, Folge 2). Aufruf: MH_DATA=<ordner> python3 bau/tueren.py [ronja kolb wesen]  ->  web/modelle/tueren-*.glb
Eigene Monsteridee: Das Wesen frisst Gluehbirnen. Zugewachsene Augen, haengender Kiefer, die Zaehne sind gebogene Scherben. Traegt den Rest eines alten Hausmeisteranzugs."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/tueren-')
K['tueren.ronja'] = k(dict(kopf=[('raute', .5), ('schmal', .35)], kiefer=[('spitz', .35), ('grube', .4)], augen=[('gross', .7), ('mandel', .5)], nase=[('gerade', .45), ('schmal', .25)], mund=[('voll', .50), ('breit', .22)], ohr=('klein', .4), wange=('hoch', .6), koerper=[('langbeinig', .4)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', brauen=.050, braue='#3a2a22', nase='fluegel', ecken=0, kinn=0), dict(haut='#d9a98a', lippe='#a9645c', wange='#cf8670', wangestark=.24, rosig=1, nagel='#deb2a0'), augen=dict(rp=.19, ri=.50, iris='#6b4a26'))
K['tueren.kolb'] = k(dict(kopf=[('breit', .45), ('rund', .35)], kiefer=[('doppel', .35), ('breit', .4), ('kantig', .35)], augen=[('mittel', .7)], nase=[('gerade', .4), ('gross', .3)], mund=[('duenn', .4), ('breit', .4)], ohr=[('gross', .2)], stirn=('hoch', .3), wange=('hoch', .3), koerper=[('fass', .7), ('bauch', .5)]),
    dict(schoen=1, form='tief', brauen=.062, braue='#8b8379', nase='fluegel', lidform='normal', falten=1, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#d6aa91', lippe='#9a6a62', wange='#c98876', wangestark=.18, rosig=.9, ring='#7a5058', ringstark=.62), augen=dict(rp=.20, ri=.44, iris='#1f1712'))
K['tueren.wesen'] = k(dict(kopf=[('lang', .9), ('hager', .7)], kiefer=[('lang', 1.1), ('spitz', .3)], augen=[('klein', .4), ('tief', .6)], nase=[('winzig', 1.2)], mund=[('breit', 1.9)], ohr='anliegend', wange=('hohl', 1.4), stirn=('hoch', .8), koerper=[('schmal', 1.), ('schwanenhals', .8)], extra={'chin/chin-jaw-drop-incr': 1.8}),
    dict(brauen=0, nase='punkte', lid=.010, unter=0, falten=1, lidform='zart', ecken=0, kinn=0, hohl=1.6), dict(haut='#b9b3a6', lippe='#6d5a58', wange='#a39a90', ringstark=.35, ring='#5a4a52', nagel='#5a5248'), mund=dict(zunge='#5a3030', fleisch='#4a1f18', zahn='#b9c4c2'))

def ronja():
    f = Figur(dict(id='tueren.ronja', name='Ronja', kopf=1.06, makro=dict(gender=0, age=.43, muscle=.42, weight=.34, height=.52), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f2ec', licht=.115).mund(zahn='#f6f2e8'); f.haar(dict(weich=1, welle=.075, schwung=.42, stirn=28, pony=17, seite=-14, hinten=-36, langvorn=.95, lang=.8, farbe='#38271f', breite=9, wild=.9, scheitel=22, dicke=.22, bausch=.55, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#23545c']).kleid('shoes05', ['#d9d2c2', '#a9a294']).kleid('toigo_fisherman_sweater', ['#e0d2b2'], lift=.05, falten=.05); f.fertig(AUS + 'ronja.glb')
def kolb():
    f = Figur(dict(id='tueren.kolb', name='Herr Kolb', kopf=1.04, makro=dict(gender=1, age=.74, muscle=.45, weight=.74, height=.56), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#efe9dd', licht=.075).mund(zahn='#d8cda8'); f.haar(dict(weich=1, stirn=56, pony=52, seite=2, hinten=-26, dicke=.07, farbe='#a8a096', reihen=3, breite=9, wild=.4, kante=.4))
    f.kleid('male_worksuit01', ['#4f6478', '#626d70', '#2f3b46'], 3, falten=.03).kleid('shoes03', ['#1d1815']); f.fertig(AUS + 'kolb.glb')
def scherbe(h, x, y, richt, l, b, krumm):
    """Zahn aus Birnenglas: duenn, gebogen, spitz gebrochen"""
    p, n, w, M = h.punkt(x, y); r = np.array(richt, float); r /= np.linalg.norm(r); a = np.cross(r, [0, 0, 1.]); a /= np.linalg.norm(a); q = np.cross(a, r); u = np.linspace(0, 1, 6); V = []; C = []; T = []
    for i, t in enumerate(u):
        m = p - n*.03 + r*t*l + q*krumm*l*t*t; br = b*(1 - t**1.4)*(1 + .25*np.sin(t*7 + x*50)) + .002
        for s_, z in ((-1, 0), (0, .30*b), (1, 0)): V.append(m + a*s_*br + q*z*(1 - t)); C.append(hexc('#8fa3a2')*(1 - t) + hexc('#eaf6f4')*t)
    for i in range(5):
        for j in range(2): A = i*3 + j; T += [(A, A+1, A+3), (A+1, A+4, A+3), (A, A+3, A+1), (A+1, A+3, A+4)]
    h.dazu(np.array(V), np.array(T), np.array(C), w, M, np.tile(q, (len(V), 1)), kante=.5, name='scherben')
def wesen():
    f = Figur(dict(id='tueren.wesen', name='Das Wesen', kopf=1.02, makro=dict(gender=1, age=.8, muscle=.25, weight=.06, height=.95), strecken=dict(RightArm=1.75, RightForeArm=2.0, RightHand=1.55, LeftArm=1.75, LeftForeArm=2.0, LeftHand=1.55, Neck=1.8)))
    f.striche_gesicht().mund(zahn='#b9c4c2', gross=.4)
    for x in 'lr':   # Augen zugewachsen
        if 'lid_' + x in f.M: f.V = f.V + f.M['lid_' + x]
        for q in ('lid_', 'auf_', 'kneif_'):
            if q + x in f.M: f.M[q + x] = f.M[q + x]*0
    for q in ('blinzeln', 'weit', 'schmal'):
        if q in f.M: f.M[q] = f.M[q]*0
    f.haar(dict(stirn=70, pony=64, seite=-30, hinten=-46, langvorn=1.2, lang=1.6, dicke=.03, farbe='#6f6a62', reihen=1, breite=5, wild=2.4))
    rng = np.random.default_rng(12); h = Haft(f); kiefer_haengt(f, 1.15)
    for s_ in (1, -1):
        f.st.strich([(.15*s_, 7.27), (.30*s_, 7.235), (.48*s_, 7.27)], .016, '#6b5650', 20, 'mitte')
        for i in range(5): x = (.19 + .065*i)*s_; f.st.strich([(x, 7.33), (x + .01*s_, 7.25), (x - .005, 7.17)], .009, '#7d6a62', 10, 'mitte')
        ader(f, [(.34*s_, 7.5), (.42*s_, 7.75), (.34*s_, 8.0)], rng, .013, '#6d5f68', 3); ader(f, [(.42*s_, 7.0), (.48*s_, 6.75), (.42*s_, 6.5)], rng, .012, '#6d5f68', 3)
    for i in range(9): x = -.23 + .0575*i; scherbe(h, x, 6.66 + .02*np.cos(x*9), (rng.normal(0, .22), -1, .25), rng.uniform(.24, .46), rng.uniform(.034, .058), rng.uniform(-.4, .3))
    for i in range(8): x = -.20 + .057*i; scherbe(h, x, 6.53 - .02*np.cos(x*9), (rng.normal(0, .22), 1, .30), rng.uniform(.20, .40), rng.uniform(.032, .052), rng.uniform(-.4, .3))
    f.kleid('male_worksuit01', ['#6f7168', '#7d7b70', '#4b4a42'], 3, falten=.06); f.fertig(AUS + 'wesen.glb')
FN = dict(ronja=ronja, kolb=kolb, wesen=wesen)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
