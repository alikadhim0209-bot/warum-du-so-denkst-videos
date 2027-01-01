"""Figuren fuer "Die Souffleuse" (Horror Stories, langer Film quer). MARA 31, Schauspielerin · BRUNO 58, Techniker · LENZ, die Souffleuse (um 70, seit 30 Jahren tot).
Aufruf: MH_DATA=<ordner> python3 bau/k1_souffleuse.py [mara bruno lenz]  ->  web/modelle/k1-souffleuse-*.glb (nie ins Repo)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import dutt
from gondel import kurzbart
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-souffleuse-')
WEIN, WEIND = '#8e1834', '#6d1128'
K['k1_souffleuse.mara'] = k(dict(kopf=[('oval', .6), ('schmal', .15)], kiefer=[('spitz', .28), ('kantig', .12)], augen=[('gross', .55), ('mandel', .4)], nase=[('gerade', .45), ('kurz', .25)], mund=[('voll', .7)], ohr=('klein', .5), wange=('hoch', .8), koerper=[('schmal', .25)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', brauen=.048, braue='#2c1a14', nase='fluegel', wimpern=4, ecken=0, kinn=0), dict(haut='#e9bf9f', lippe='#b0404a', wange='#dc8a72', wangestark=.18, rosig=.8, nagel='#a83040'), augen=dict(rp=.17, ri=.46, iris='#4d7f86'))
K['k1_souffleuse.bruno'] = k(dict(kopf=[('rund', .45), ('breit', .3)], kiefer=[('breit', .35), ('doppel', .25)], augen=[('mittel', .6), ('haengend', .35)], nase=[('knolle', .45), ('gross', .2)], mund=[('normal', 1)], ohr=('gross', .4), wange=('pausbacken', .3), koerper=[('bauch', .55)]),
    dict(schoen=1, form='gerade', brauen=.075, braue='#6f6a66', nase='fluegel', lidform='normal', falten=1, stirn=2, ringe=1, ecken=0, kinn=0), dict(haut='#d3a081', lippe='#96584c', wange='#c4775c', wangestark=.20, rosig=.9, ring='#7a5250', ringstark=.55, nagel='#c69678'), augen=dict(rp=.16, ri=.42, iris='#6a5a3a'))
K['k1_souffleuse.lenz'] = k(dict(kopf=[('lang', .4), ('schmal', .5)], kiefer=[('spitz', .5)], augen=[('gross', .3), ('tief', .6)], nase=[('lang', .4), ('schmal', .5)], mund=[('duenn', .7), ('breit', .4)], ohr=('normal', 1), wange=('hohl', .9), koerper=[('schmal', .8)]),
    dict(form='angst', brauen=.022, braue='#8f8a86', nase='fluegel', lidform='rund', falten=3, stirn=3, ringe=2, ecken=0, kinn=0, hohl=1.2), dict(haut='#b9b5ab', lippe='#7c6a6c', wange='#a59c94', wangestark=.1, rosig=.1, ring='#4b4450', ringstark=.85, nagel='#8d8478'), augen=dict(weiss='#dcd8c8', rp=.10, ri=.34, iris='#a9bcc2'), mund=dict(gross=1.25))

def sprossen(f):
    r = np.random.default_rng(31)
    for i in range(46): x = r.uniform(.02, .46)*(1 if i % 2 else -1); y = 7.04 + r.normal(0, .05) - abs(x)*.06; d = r.uniform(.009, .017); f.st.strich([(x - d*.5, y), (x, y + .002), (x + d*.5, y)], d, '#b97a58', 8, 'mitte', heben=.007)
def oberteil(f, farbe, ab, tief=.52, arm='lang'):   # Kleid-Oberteil aus der Koerperflaeche: runder Ausschnitt, Aermel bis zum Handgelenk oder Dreiviertel
    ny, hy = f.g('Neck')[1], f.g('Hips')[1]; ob = region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'Shoulder', 'Hips', *(['ForeArm'] if arm == 'lang' else []), ab=.5); aus = lambda P: ny - tief + .30*np.abs(P[:, 0]/.85)**2.2
    def weg(V): return (np.hypot(V[:, 0], 0) < .95) & (V[:, 1] > aus(V)) & (V[:, 2] > -.35) | (V[:, 1] > ny + .02)
    def form(P):
        P = P.copy(); q = (np.abs(P[:, 0]) < .9) & (P[:, 2] > -.2); P[q, 1] = np.minimum(P[q, 1], aus(P[q])); return P
    return f.huelle(lambda V: ob & (V[:, 1] > hy - .5) & ~weg(V), ab, farbe, glatt=5, falten=.022, form=form, kante=.9)
def mara():
    f = Figur(dict(id='k1_souffleuse.mara', name='Mara', kopf=1.05, makro=dict(gender=0, age=.47, muscle=.44, weight=.36, height=.56), farben=dict(ringstark=0))); sprossen(f)
    f.striche_gesicht().augen(weiss='#f7f2ec', licht=.115).mund(zahn='#f7f3ea'); f.haar(dict(weich=1, welle=.10, schwung=.55, stirn=33, pony=30, seite=-14, hinten=-42, langvorn=1.15, lang=1.15, farbe='#3a211a', breite=9, wild=.55, scheitel=-24, dicke=.13, bausch=.35, reihen=4, kante=.35))
    strumpf(f, '#2a1a22'); f.kleid('shoes01', ['#241018'], lift=.02); oberteil(f, WEIN, .075); rock(f, 2.9, .42, WEIN, falten=.9, glatt=2); hy = f.g('Hips')[1]
    f.huelle(lambda V: region(f, 'Hips', 'Spine', 'Spine1', ab=.5) & (abs(V[:, 1] - hy - 1.15) < .26), .125, WEIND, glatt=3, kante=.9)   # Guertel
    f.fertig(AUS + 'mara.glb')
def bruno():
    f = Figur(dict(id='k1_souffleuse.bruno', name='Bruno', kopf=1.04, makro=dict(gender=1, age=.74, muscle=.50, weight=.68, height=.54), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#efe8de', licht=.09).mund(zahn='#ebe2cc'); f.haar(dict(weich=1, stirn=52, pony=50, seite=0, hinten=-26, dicke=.07, farbe='#8b8681', reihen=3, breite=9, wild=.7, kante=.4, scheitel=14)); kurzbart(f, ['#9a948e', '#837d78', '#aaa49d', '#6f6a66'])
    f.kleid('toigo_wool_pants', ['#35332f']).kleid('shoes03', ['#2c211b']); ny = f.g('Neck')[1]; hy = f.g('Hips')[1]
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.5) & (V[:, 1] < ny + .1) & (V[:, 1] > hy - .35), .17, '#34565e', glatt=6, falten=.04); kragenring(f, '#2b474e', .30, 0, .56, .70)
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Hips', ab=.72) & (V[:, 1] < f.g('Neck')[1] - .30) & (abs(V[:, 0]) < 1.45) & (V[:, 1] > f.g('Hips')[1] - .1) & ((abs(V[:, 0]) > .30) | (V[:, 2] < 0)), .30, '#6b4a2c', glatt=4, falten=.02, weg=False, kante=.9)   # offene Lederweste
    f.fertig(AUS + 'bruno.glb')
def lenz():
    f = Figur(dict(id='k1_souffleuse.lenz', name='Lenz', kopf=1.02, makro=dict(gender=0, age=.97, muscle=.30, weight=.14, height=.56), farben=dict(ringstark=0), strecken=dict(Neck=1.15, ForeArm=1.16, **{f'Hand{n}{i}': 1.42 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'HandThumb{i}': 1.25 for i in (2, 3)})))
    f.striche_gesicht().augen(weiss='#dcd8c8', licht=.07).mund(zahn='#b9ad8c', gross=1.25); f.haar(dict(weich=1, stirn=40, pony=36, seite=-8, hinten=-30, dicke=.08, farbe='#a8a4a0', reihen=3, breite=8, wild=1.1, kante=.4, scheitel=0)); dutt(f, '#9a9692', .46, 38)
    strumpf(f, '#3a3638'); f.kleid('shoes01', ['#1c181a']); ny = f.g('Neck')[1]
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.5) & (V[:, 1] < ny + .1), .12, '#2f2d36', glatt=5, falten=.045); rock(f, 1.2, .35, '#2b2931', falten=.9); kragenring(f, '#8c877c', .30, 0, .52, .66)
    f.fertig(AUS + 'lenz.glb')
FN = dict(mara=mara, bruno=bruno, lenz=lenz)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
