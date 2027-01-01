"""Figuren fuer "Ihre Sendung hab ich gestern schon gehoert." (Horror Stories, Kennwort radio).
RAFAEL 39, Moderator, dunkle Locken unter einer senfgelben Strickmuetze, kurzer Bart, gruener Pullover. ANRUFERIN um 60, freundlich, graublonder Knoten, Strickjacke, sieht man erst im letzten Bild.
GAST1..3: nur Umrisse hinter der Scheibe (Knoten, grosse Ohren, lange Haare), fast schwarz.
Aufruf: MH_DATA=<ordner> python3 bau/k1_radio.py [rafael anruferin gast1 gast2 gast3]  ->  web/modelle/k1-radio-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import mantel, dutt
from k1_friseur import hemdkragen
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-radio-')
SENF, SENF2, GRUEN, LOCKE = '#d79a2b', '#c0851f', '#2f6a5a', '#3a2318'
K['k1.radio.rafael'] = k(dict(kopf=[('oval', .30), ('birne', .18)], kiefer=[('kantig', .22), ('kurz', .18)], augen=[('gross', .42), ('schlupf', .16)], nase=[('lang', .22), ('breit', .22)], mund=[('breit', .34), ('voll', .30)], ohr=('rund', .35), stirn=('niedrig', .2), wange=('hoch', .4), koerper=[('fass', .2)]),
    dict(jung=1, schoen=1, lidform='normal', form='gerade', brauen=.074, braue='#2c1b13', nase='fluegel', falten=0, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#d8a078', lippe='#a85e50', wange='#d4805e', wangestark=.20, rosig=.7, ring='#84584f', ringstark=.34, nagel='#d8a78c'), augen=dict(rp=.16, ri=.46, iris='#7a4a22'))
K['k1.radio.anruferin'] = k(dict(kopf=[('rund', .30), ('dreieck', .25)], kiefer=[('weich', .35), ('spitz', .2)], augen=[('mittel', .7), ('gross', .2)], nase=[('kurz', .2), ('spitz', .22)], mund=[('breit', .45), ('hoch', .5)], ohr=('lang', .3), wange=('pausbacken', .22), koerper=[('birne', .3)]),
    dict(schoen=1, lidform='zart', form='gerade', brauen=.040, braue='#8f7f6c', nase='fluegel', wimpern=1, falten=1, stirn=1, ringe=1, ecken=0, kinn=0), dict(haut='#d9b7a2', lippe='#a8525a', wange='#cf8a7c', wangestark=.20, rosig=.4, ring='#6e5560', ringstark=.50, nagel='#b98d84', mund='#090305'), augen=dict(rp=.24, ri=.46, iris='#8fa3a8'))
def knoten(f, farbe, hoch=44, r=.46):
    f.kf = getattr(f, 'kf', None) or Kopfform(f.V, f.J, f.kopf*f.masst()); Kf = f.kf; S = Kf.skal; p = Kf.p(np.pi, np.radians(hoch), .28); V, T, C = [], [], []; n, m = 44, 24
    for j in range(m + 1):
        for i in range(n): a, e = 2*np.pi*i/n, np.pi*(j/m - .5); w = 1 + .06*np.sin(a*4 + e*6) + .03*np.sin(a*13 - e*9); V.append(p + r*S*w*np.array([np.cos(e)*np.cos(a), .86*np.sin(e), .9*np.cos(e)*np.sin(a)])); C.append(hexc(farbe)*(.76 + .42*max(0, np.sin(a*4 + e*6 + .6))))
    for j in range(m):
        for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; T += [(a, a + n, b), (b, a + n, b + n)]
    f.an('Head', (np.array(V), np.array(T), np.clip(np.array(C), 0, 1)), name='dutt', kante=.5); return f
def rippen(f, n=46):   # Strickmuetze: feine senkrechte Rippen, breiter Umschlag mit Querrand
    for t in f.teile['hut']:
        c = f.kf.c; a = np.arctan2(t.V[:, 0] - c[0], t.V[:, 2] - c[2]); w = np.cos(a*n); r = np.stack([t.V[:, 0] - c[0], 0*a, t.V[:, 2] - c[2]], 1); r /= np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-6); t.V = t.V + r*(w*.014)[:, None]; t.C = np.clip(t.C*(1 + .13*w)[:, None], 0, 1)
    return f
def vollbart(f):   # dichter kurzer Bart als Farbe auf der Haut, dazu wenige feine Haare; Lippen und Wangen frei
    r = np.random.default_rng(4); P = base()[0]; x, y = abs(P[:, 0]), P[:, 1]; grenze = lambda a: 6.56 + np.maximum(0, a - .36)*1.1
    w = np.clip((grenze(x) + .10 - y)/.16, 0, 1)*np.clip(P[:, 2]/.25, 0, 1)*np.clip((y - 6.00)/.10, 0, 1)*np.clip(np.hypot(x/.34, (y - 6.60)/.17)*2 - 1.6, 0, 1)*f.W0[:, f.names.index('mixamorig:Head')]; f.hautfarbe[:] = f.hautfarbe*(1 - .30*w[:, None]) + hexc('#5a3826')*.30*w[:, None]
    for i in range(2600):
        x = r.uniform(-.52, .52); a = abs(x); y = r.uniform(6.10, 6.86)
        if y < 6.12 + max(0, a - .22)*1.35: continue
        ob = 6.725 < y < 6.80 and .035 < a < .30   # Oberlippe
        if not ob and (y > grenze(a) + .06*r.random() or (a < .31 and y > 6.455)): continue
        f.st.strich([(x, y), (x*1.01, y - .020), (x*1.02, y - .040)], .0085, ['#3a2519', '#4e3121', '#2e1d14'][i % 3], 4, 'ende')
def unterhemd(f, farbe):   # Haut unter dem Kragen wie ein Hemd faerben, damit am Ausschnitt nichts durchscheint
    ny = f.g('Neck')[1]; q = (f.V[:, 1] < ny + .10) & (f.V[:, 1] > ny - 2) & (abs(f.V[:, 0]) < 2) & (f.W0[:, f.names.index('mixamorig:Head')] < .25); f.hautfarbe[q] = hexc(farbe)
def rafael():
    f = Figur(dict(id='k1.radio.rafael', name='Rafael', kopf=1.05, makro=dict(gender=1, age=.57, muscle=.50, weight=.50, height=.56), farben=dict(ringstark=0)))
    f.striche_gesicht()
    for x in (1, -1):
        for a, b in ((7.30, 7.34), (7.23, 7.22)): f.st.strich([(.565*x, a), (.62*x, b)], .008, '#b0714e', 12, 'mitte', True)
    f.augen(weiss='#f6f0e8', licht=.125).mund(zahn='#f6f0e2')
    f.haar(dict(weich=1, welle=.26, schwung=.15, stirn=31, pony=17, seite=-14, hinten=-40, langvorn=.10, lang=.25, dicke=.11, bausch=.45, farbe=LOCKE, reihen=5, breite=7, wild=1.6, kante=.4, scheitel=8)); vollbart(f)
    hut(f, [(1.20, -.30), (1.30, -.30), (1.335, -.22), (1.335, -.06), (1.32, .10), (1.28, .15), (1.25, .14), (1.27, .28), (1.24, .46), (1.15, .64), (.98, .80), (.72, .92), (.38, .995), (0, 1.02)], [SENF2]*2 + [SENF]*3 + ['#9c6a16']*2 + [SENF]*7, e=27, neig=-20, n=184); rippen(f)
    f.kleid('toigo_wool_pants', ['#39404e']).kleid('shoes03', ['#5a3a28']); unterhemd(f, '#e9e2d2'); f.kleid('toigo_fisherman_sweater', [GRUEN], falten=.045); kragenring(f, '#3a7a68', .34, 0, .48, .64); f.fertig(AUS + 'rafael.glb')
def anruferin():
    f = Figur(dict(id='k1.radio.anruferin', name='Anruferin', kopf=1.08, makro=dict(gender=0, age=.72, muscle=.38, weight=.50, height=.48), farben=dict(ringstark=0)))
    f.striche_gesicht()
    for x in (1, -1):
        f.st.strich([(.25*x, 6.93), (.325*x, 6.82), (.36*x, 6.68)], .011, '#a87a68', 18, 'mitte', True)
        for a, b in ((7.32, 7.37), (7.25, 7.26), (7.19, 7.15)): f.st.strich([(.565*x, a), (.64*x, b)], .009, '#a87a68', 12, 'mitte', True)
    f.augen(weiss='#f0ebe0', licht=.20).mund(zahn='#d9ceb2', fleisch='#3c1218', zunge='#2a0c10')
    f.haar(dict(weich=1, welle=.05, schwung=.5, stirn=34, pony=36, seite=10, hinten=10, dicke=.12, bausch=.3, farbe='#a99c88', reihen=4, breite=8, wild=.4, kante=.4, scheitel=14)); knoten(f, '#a99c88', 50, .44)
    f.kleid('toigo_wool_pants', ['#4a3f4e']).kleid('shoes01', ['#6a5a52', '#4a3f3a']); f.kleid('toigo_fisherman_sweater', ['#ece0d0'], lift=-.02, falten=.03); unterhemd(f, '#ece0d0'); mantel(f, '#a8667e', .15, 9.4, .05); f.teile['kragen'].pop(); kragenring(f, '#f1e6d6', .30, 0, .47, .60); hemdkragen(f, '#f4ebdd', 1.0); f.teile['stoff'][-1].mu = None; f.fertig(AUS + 'anruferin.glb')
def gast(nr):
    M = {1: (dict(gender=0, age=.70, muscle=.38, weight=.55, height=.46), dict(weich=1, stirn=34, pony=36, seite=10, hinten=10, dicke=.12, farbe='#15181e', reihen=3, breite=10, wild=.3)), 2: (dict(gender=1, age=.66, muscle=.5, weight=.42, height=.68), dict(glatze=True, stirn=50, dicke=.02, farbe='#15181e', weich=1)), 3: (dict(gender=0, age=.45, muscle=.4, weight=.34, height=.56), dict(weich=1, welle=.05, stirn=34, pony=22, seite=-10, hinten=-34, langvorn=1.3, lang=1.5, dicke=.14, farbe='#15181e', reihen=3, breite=10, wild=.5))}[nr]
    K[f'k1.radio.gast{nr}'] = k(dict(kopf=[('oval', .4)], ohr=('abstehend', .8 if nr == 2 else .1)), dict(brauen=.02, braue='#15181e', ecken=0, kinn=0), dict(haut='#1b2028', lippe='#1b2028', wange='#1b2028', wangestark=0, rosig=0, nagel='#1b2028'))
    f = Figur(dict(id=f'k1.radio.gast{nr}', name=f'Gast {nr}', kopf=1.04, makro=M[0], farben=dict(haut='#1b2028', ringstark=0))); f.haar(M[1])
    if nr == 1: knoten(f, '#15181e', 50, .46)
    if nr == 2: f.teile.pop('haare', None)
    f.kleid('toigo_wool_pants', ['#14171d']).kleid('toigo_fisherman_sweater', ['#171b22']); f.fertig(AUS + f'gast{nr}.glb')
FN = dict(rafael=rafael, anruferin=anruferin, gast1=lambda: gast(1), gast2=lambda: gast(2), gast3=lambda: gast(3))
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
