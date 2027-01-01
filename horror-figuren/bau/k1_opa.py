"""Figuren fuer "Ihr Opa wartet noch hier." (Horror Stories). ENKELIN 27, dunkler Zopf ueber der Schulter, senfgelber Mantel (die Doppelgaengerin ist dieselbe Datei). OPA 79, Schiebermuetze, Strickjacke, karierte Hausschuhe.
Aufruf: MH_DATA=<ordner> python3 bau/k1_opa.py [enkelin opa]  ->  web/modelle/k1-opa-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from gondel import jacke
from k1_friseur import hemdkragen
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-opa-')
DUNKEL, SENF = '#2b1a14', '#d9981f'
K['k1_opa.enkelin'] = k(dict(kopf=[('oval', .5), ('raute', .2)], kiefer=[('spitz', .28), ('weich', .25)], augen=[('mandel', .45), ('gross', .4)], nase=[('gerade', .4), ('kurz', .3)], mund=[('voll', .4), ('normal', .5)], ohr=('klein', .5), wange=('hoch', .6), koerper=[('schmal', .25)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', brauen=.050, braue='#2a1812', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#e0ad8b', lippe='#a9544f', wange='#d4846c', wangestark=.16, rosig=.5, nagel='#d39c86'), augen=dict(rp=.17, ri=.46, iris='#5b3b22'))
K['k1_opa.opa'] = k(dict(kopf=[('oval', .35), ('lang', .2)], kiefer=[('weich', .35), ('kantig', .2)], augen=[('mittel', .7), ('haengend', .2)], nase=[('gerade', .4), ('gross', .25)], mund=[('normal', .9), ('breit', .15)], ohr=('gross', .5), wange=('hoch', .35), koerper=[('schmal', .2)]),
    dict(schoen=1, lidform='normal', form='gerade', brauen=.062, braue='#c9c4ba', nase='fluegel', falten=1, stirn=1, ringe=1, ecken=0, kinn=0), dict(haut='#e0b296', lippe='#a8685c', wange='#d38a74', wangestark=.18, rosig=.6, ring='#8a6664', ringstark=.34, nagel='#d8ab98'), augen=dict(rp=.16, ri=.44, iris='#4d7893'))
import inspect, gondel   # derselbe Seitenzopf wie in gondel.py, nur kraeftiger, damit man ihn auch im Rueckspiegel sofort erkennt
exec(inspect.getsource(gondel.seitenzopf).replace('def seitenzopf', 'def zopf_dick').replace('.118', '.155').replace('.115*', '.145*').replace('.070*', '.085*'), vars(gondel)); zopf_dick = gondel.zopf_dick
def knopfleiste(f, farbe, knopf):   # offene Mantelkante rechts der Mitte, vier grosse Knoepfe
    t = f.teile['kleidung'][-1]; P = t.V; y1, y0 = f.g('Neck')[1] - .55, f.g('Hips')[1] - .45; ys = np.linspace(y1, y0, 40); X = -.10; W = []; V = []; T = []
    def z_(x, y): q = (abs(P[:, 0] - x) < .16) & (abs(P[:, 1] - y) < .16); i = np.where(q)[0]; i = i[np.argmax(P[i, 2])]; return P[i, 2], t.W[i]
    Z = np.array([z_(X, y)[0] for y in ys])
    for _ in range(4): Z[1:-1] = (Z[:-2] + 2*Z[1:-1] + Z[2:])/4
    for y, z in zip(ys, Z):
        w = z_(X, y)[1]
        for dx, dz in ((-.075, .0), (-.055, .045), (.045, .050), (.055, .0)): V.append((X + dx, y, z + dz)); W.append(w)
    for i in range(39):
        for j in range(3): a = 4*i + j; T += [(a, a + 4, a + 1), (a + 1, a + 4, a + 5)]
    f.dazu('stoff', Teil(np.array(V), np.array(T), hexc(farbe), np.array(W), kante=.9))
    for y in np.linspace(y1 - .55, y0 + .55, 4):
        z, w = z_(X + .18, y); d = dreh([(0, .045), (.085, .045), (.105, .02), (.105, -.03)], 18, p=(X + .20, y, z + .02), farbe=knopf, rot=rotx(90)); f.dazu('stoff', Teil(d[0], d[1], d[2], np.tile(w, (len(d[0]), 1)), kante=.8))
    return f
def schiebermuetze(f, farben, dunkel):   # flache Muetze: enges Band, weiter flacher Teller, nach vorn ueber den kurzen Schirm gezogen
    hut(f, [(1.12, -.16), (1.17, -.16), (1.19, -.06), (1.25, .03), (1.34, .14), (1.38, .28), (1.35, .42), (1.22, .55), (.98, .65), (.66, .72), (.33, .755), (0, .76)], farben, e=25, neig=10, n=64, vor=.06); schirm(f, dunkel, e=24, l=.46, breit=56, tief=-.20); return f
def enkelin():
    f = Figur(dict(id='k1_opa.enkelin', name='Enkelin', kopf=1.05, makro=dict(gender=0, age=.45, muscle=.44, weight=.42, height=.52), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f1ec', licht=.115).mund(zahn='#f5f0e7'); f.haar(dict(weich=1, welle=.05, schwung=.45, stirn=34, pony=28, seite=0, hinten=-26, langvorn=.45, lang=.15, farbe=DUNKEL, breite=9, wild=.55, scheitel=-18, dicke=.13, bausch=.25, reihen=4, kante=.4)); zopf_dick(f, '#3a241b')
    f.kleid('toigo_wool_pants', ['#2f3a52']).kleid('shoes01', ['#3a2a22', '#241a16']); f.kleid('toigo_fisherman_sweater', ['#efe6d2'], falten=.04); kragenring(f, '#efe6d2', .34, 0, .46, .60); jacke(f, SENF); knopfleiste(f, '#c98a18', '#4a2c18'); hemdkragen(f, '#c78714', 1.12); f.teile['stoff'][-1].mu = None; f.fertig(AUS + 'enkelin.glb')
def opa():
    f = Figur(dict(id='k1_opa.opa', name='Opa', kopf=1.04, makro=dict(gender=1, age=.84, muscle=.42, weight=.46, height=.50), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f2ede6', licht=.11).mund(zahn='#efe8d8'); f.haar(dict(weich=1, welle=.03, schwung=.3, stirn=34, pony=32, seite=-6, hinten=-26, dicke=.13, farbe='#e6e2d8', reihen=4, breite=8, wild=.8, kante=.4, scheitel=14)); schiebermuetze(f, ['#4f5a52', '#4f5a52', '#58655c', '#5f6d63', '#64736a', '#64736a', '#64736a', '#64736a', '#64736a', '#64736a', '#64736a'], '#444e47')
    f.kleid('toigo_wool_pants', ['#4a4038']).kleid('shoes03', ['#8a2f2a'], mu={0: ['karo', '#e2c89a', 7.5]}); f.kleid('toigo_fisherman_sweater', ['#3f5f86'], falten=.05); f.weg -= set(np.where(region(f, 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', ab=.3))[0].tolist()); hemdkragen(f, '#e9ecef'); f.teile['stoff'][-1].mu = None; f.fertig(AUS + 'opa.glb')
FN = dict(enkelin=enkelin, opa=opa)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
