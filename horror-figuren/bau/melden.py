"""Figuren fuer "Wer sich meldet": alle erwachsen (Abschlussklasse 18/19, Lehrer um die 50). Aufruf: MH_DATA=<ordner> python3 bau/melden.py [name ...]  ->  web/modelle/ml-*.glb
Eigene Monsteridee: Der rechte Arm meldet sich. Er ist viel zu lang, und er hat die rechte Gesichtshaelfte mit nach oben gezogen; Hautstraenge spannen vom Kiefer bis zum Oberarm."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
from monster import Haft, spalt, faden, ader, zahn, kiefer_haengt, _rohr
import koepfe
from alle import kapuze, brille, bart
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/ml-')
K = koepfe.KOEPFE; k = koepfe.k
G = {  # Gesichter (Gesunde und spaetere Fassung teilen den Kopf: es ist dieselbe Person)
 'harms': (dict(kopf=[('flach', .5), ('breit', .4)], kiefer=[('breit', .5), ('doppel', .35)], augen=[('klein', .3), ('haengend', .5)], nase=[('gross', .55), ('gerade', .5)], mund=[('duenn', .4), ('breit', .4)], ohr=('lang', .7), stirn=('hoch', .7), wange=('flach', .5), koerper=[('bauch', .5), ('birne', .4)]),
    dict(form='gerade', brauen=.062, braue='#6b6259', nase=1, lidform='haengend', falten=1, stirn=2, ecken=0, kinn=0), dict(haut='#d9ab8c', lippe='#a56a5c', wange='#cf8468'), dict(rp=.13, ri=.38, iris='#5a6a52')),
 'romy': (dict(kopf=[('raute', .55), ('oval', .4)], kiefer=[('weich', .5), ('kurz', .35)], augen=[('gross', .55), ('weit', .35)], nase=[('kurz', .5), ('spitz', .35)], mund=[('voll', .5), ('schmoll', .3)], ohr=('rund', .5), wange=('hoch', .4), koerper=[('langbeinig', .4)]),
    dict(jung=1, lidform='rund', form='gerade', brauen=.046, braue='#5e2e18', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#f1cdb2', lippe='#b9605a', wange='#e59479', nagel='#d8a694'), dict(rp=.14, ri=.43, iris='#5b7d3e')),
 'levin': (dict(kopf=[('eierkopf', .45), ('eckig', .35)], kiefer=[('kantig', .45), ('vor', .25)], augen=[('mandel', .55), ('eng', .25)], nase=[('breit', .35), ('lang', .3)], mund=[('herz', .5), ('breit', .3)], ohr=[('abstehend', .35)], stirn=('schlaefen', .3), koerper=[('v', .55), ('langbeinig', .3)]),
    dict(jung=1, lidform='mandel', form='bogen', brauen=.066, braue='#1c1310', nase='breit', ecken=0, kinn=0), dict(haut='#b9835c', lippe='#94574a', wange='#c2785a', nagel='#d0a184'), dict(rp=.15, ri=.42, iris='#4a2c16')),
 'enno': (dict(kopf=[('schmal', .5), ('birne', .3)], kiefer=[('fliehend', .5), ('lang', .3)], augen=[('schlupf', .6), ('tiefsitzend', .3)], nase=[('schief', .5), ('schmal', .4)], mund=[('klein', .4), ('tief', .4)], ohr=[('gross', .45), ('spitz', .3)], wange=('flach', .7), koerper=[('schwanenhals', .7), ('schmal', .8)]),
    dict(jung=1, lidform='schlupf', form='duenn', brauen=.058, braue='#a07c40', nase='schief', ecken=0, kinn=0), dict(haut='#ecd3bf', lippe='#b87a70', wange='#e2a58f'), dict(rp=.14, ri=.38, iris='#6f8fa6')),
}
def gesicht(n, krank=False):
    g, st, fa, au = G[n]; g, st, fa, au = dict(g), dict(st), dict(fa), dict(au); w = {}
    if krank:
        g['extra'] = {'asym/asym-mouth-1-r': 2.4, 'asym/asym-mouth-2-r': 1.6, 'asym/asym-cheek-1-r': 1.6, 'asym/asym-eye-1-r': 1.4, 'eyes/r-eye-trans-up': 2.2, 'eyes/r-eye-corner2-up': 2.6, 'eyes/r-eye-scale-incr': 1.8, 'asym/asym-jaw-1-r': 1.4}
        st.update(lidform='rund', ringe=1, falten=st.get('falten', 0) + 1); fa.update(haut={'harms': '#a9a58d', 'enno': '#b4b6a2'}[n], lippe='#5d4a4c', wange='#8f8c78', ringstark=.55, ring='#4a3a48', nagel='#6b6a5a'); au.update(iris='#e2dfcf', rp=.0001, ri=.30, weiss='#e6e2d2', adern=True); w['mund'] = dict(zunge='#4a2028', fleisch='#3a1418', zahn='#cfc7a4')
    K[f'melden.{n}{"z" if krank else ""}'] = k(g, st, fa, augen=au, **w)
for n in G: gesicht(n)
for n in ('harms', 'enno'): gesicht(n, True)

LANG = dict(RightArm=1.42, RightForeArm=1.62, RightHand=1.16, Neck=1.35)
def meldung(f, seed=1):
    """Rechte Gesichtshaelfte ist zum Arm hin aufgezogen: langer Riss vom Mundwinkel ueber die Wange, Straenge vom Kiefer zum Oberarm"""
    rng = np.random.default_rng(seed); h = Haft(f); kiefer_haengt(f, .42)
    spalt(h, [(-.24, 6.62), (-.36, 6.74), (-.45, 6.95), (-.50, 7.18)], .21, 15, rng, l=.14, farbe='#0d070b', rand='#6f6a5c')
    for a, b in (((-.35, 6.80), (-.37, 6.66)), ((-.44, 7.00), (-.47, 6.86))): faden(h, a, b, .009)
    faden(h, (.05, 6.50), None, .010, haengt=.40); faden(h, (-.30, 6.60), None, .009, haengt=.26)
    for P in ([(-.12, 7.60), (-.22, 7.80), (-.18, 8.0)], [(.16, 7.10), (.26, 6.94), (.22, 6.74)], [(.02, 6.40), (.10, 6.30), (.06, 6.16)]): ader(f, P, rng, .013, '#4a4450', 3)
    A = f.g('RightArm'); E = f.g('RightForeArm'); ih, ia = f.nur('Head'), f.nur('RightArm'); u = np.linspace(0, 1, 15); hc = hexc(f.f['haut'])
    for i, (x, y) in enumerate([(-.47, 6.50), (-.53, 6.66), (-.56, 6.84), (-.40, 6.38)]):
        p, n, w, M = h.punkt(x, y); q = A + (E - A)*(.16 + .11*i) + np.array([0, .34, .10 - .10*i]); P = p + np.outer(u, q - p); P[:, 1] -= np.sin(np.pi*u)*.10*(i % 2 + .5); r = .095*(1 - .60*np.sin(np.pi*u)); V, T, C = _rohr(P, r, hc*.86, 8); t = np.r_[np.repeat(u, 8), 1]; t = np.clip((t - .15)/.7, 0, 1)[:, None]
        f.dazu('strang', Teil(V, T, C, w*(1 - t) + ia*t, kante=.7))

def harms(krank=False):
    f = Figur(dict(id='melden.harms' + 'z'*krank, name='Herr Harms', kopf=1.04, makro=dict(gender=1, age=.64, muscle=.35, weight=.62, height=.52), farben=dict(ringstark=0), **(dict(strecken=LANG) if krank else {})))
    f.striche_gesicht().augen().mund(zahn='#e4dcc2'); f.haar(dict(stirn=58, pony=56, seite=0, hinten=-26, dicke=.07, farbe='#857a6e', reihen=2, breite=13, wild=.5)); brille(f, '#2e2622')
    if krank: meldung(f, 3)
    f.kleid('toigo_wool_pants', ['#4a4438']).kleid('shoes03', ['#2a1d16']).kleid('toigo_fisherman_sweater', ['#7d6a2c'], lift=.08, falten=.04); kragenring(f, '#e3ddcb', h=.30); f.fertig(AUS + ('harmsz' if krank else 'harms') + '.glb')
def harmsz(): harms(True)
def romy():
    f = Figur(dict(id='melden.romy', name='Romy', kopf=1.06, makro=dict(gender=0, age=.44, muscle=.42, weight=.42, height=.5), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f2ec').mund(zahn='#f6f2e8'); f.haar(dict(pony=30, seite=-30, hinten=-46, langvorn=1.5, lang=1.7, farbe='#8a3a1c', breite=15, wild=1.1, scheitel=24, dicke=.13, bausch=.35))
    f.kleid('toigo_wool_pants', ['#2f4364']).kleid('shoes05', ['#e6e0d2', '#b9b2a2']).kleid('toigo_fisherman_sweater', ['#2f6b62'], lift=.08, falten=.04); f.fertig(AUS + 'romy.glb')
def levin():
    f = Figur(dict(id='melden.levin', name='Levin', kopf=1.04, makro=dict(gender=1, age=.45, muscle=.55, weight=.42, height=.62, african=.35), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f4f0e8').mund(zahn='#f6f2e8'); f.haar(dict(pony=34, seite=8, hinten=-24, dicke=.17, farbe='#1d1512', breite=9, wild=2.2, reihen=4, scheitel=0))
    f.kleid('toigo_wool_pants', ['#26282e']).kleid('shoes01', ['#c9c4b8', '#8a2a22']).kleid('toigo_fisherman_sweater', ['#8a2f2a'], lift=.10, falten=.05); kapuze(f, '#7a2824', '#4a1a18', unten=True); f.fertig(AUS + 'levin.glb')
def enno(krank=False):
    f = Figur(dict(id='melden.enno' + 'z'*krank, name='Enno', kopf=1.04, makro=dict(gender=1, age=.43, muscle=.3, weight=.22, height=.7), farben=dict(ringstark=0), **(dict(strecken=LANG) if krank else {})))
    f.striche_gesicht().augen().mund(zahn='#efe9d8'); f.haar(dict(pony=22, seite=-6, hinten=-34, dicke=.09, farbe='#c2a262', breite=16, wild=.7, scheitel=-18, lang=.2))
    if krank: meldung(f, 7)
    f.kleid('toigo_wool_pants', ['#3b3a34']).kleid('shoes01', ['#3a3f48', '#b9b4a6']).kleid('namuhekam_male_polo_shirt', ['#5f7f9c', '#dfe3e2'], 2, lift=.05, falten=.02); f.fertig(AUS + ('ennoz' if krank else 'enno') + '.glb')
def ennoz(): enno(True)

# Mitschueler (a-d, gesund) und die 12 b (p-u, schon befallen: Arm zu lang, Augen weiss)
M_ = {
 'a': (dict(gender=0, age=.44, weight=.5, height=.45, african=.95), dict(kopf=('rund', .5), kiefer=('spitz', .4), augen=('schlupf', .5), nase=('breit', .6), mund=('voll', .8), ohr='klein', koerper=('birne', .4)), dict(haut='#5f3b28', lippe='#6a332f'), dict(braue='#0f0b0a', form='bogen', nase='breit', lidform='schlupf', wimpern=3), dict(pony=40, seite=6, hinten=-30, dicke=.26, farbe='#17110f', breite=8, wild=2.6, reihen=4), '#d8a53a', '#394a63'),
 'b': (dict(gender=1, age=.45, weight=.74, height=.5), dict(kopf=('breit', .8), kiefer=('doppel', .5), augen=[('klein', .3), ('weit', .4)], nase=('knolle', .6), mund=('klein', .4), ohr=('kurz', .7), koerper=[('fass', .7), ('kurzhals', .4)]), dict(haut='#efc6a8', lippe='#b4695e', wange='#e08d72'), dict(braue='#6a4526', form='kurz', nase='knolle', lidform='zart'), dict(pony=48, seite=14, hinten=-20, dicke=.06, farbe='#6b4527', breite=11, wild=.4), '#3f6a3c', '#3a3732'),
 'c': (dict(gender=0, age=.43, weight=.36, height=.55, asian=.95), dict(kopf=('oval', .7), kiefer=('kurz', .4), augen=('epikanthus', .7), nase=('flach', .5), mund=('herz', .5), ohr=('anliegend', .5), koerper=('schmal', .5)), dict(haut='#eccaa4', lippe='#b05c58'), dict(braue='#17131a', form='gerade', nase='punkte', lidform='mandel', wimpern=2), dict(pony=12, seite=-40, hinten=-50, langvorn=2.2, lang=2.6, farbe='#16141c', breite=18, wild=.2, dicke=.10), '#8b5a86', '#23262e'),
 'd': (dict(gender=1, age=.44, weight=.34, height=.75), dict(kopf=('lang', .6), kiefer=('grube', .6), augen=('tief', .4), nase=('haken', .5), mund=('breit', .4), ohr=('abstehend', .6), koerper=[('langbeinig', .6)]), dict(haut='#dcae8a', lippe='#a3655a'), dict(braue='#2a1d18', form='tief', nase='haken'), dict(pony=16, seite=-18, hinten=-42, dicke=.11, farbe='#3a251a', breite=14, wild=1.4, lang=.5), '#b9b2a4', '#4b4f5a'),
 'p': (dict(gender=0, age=.45, weight=.3, height=.6), dict(kopf=('hager', .4), kiefer=('spitz', .7), augen=('vorstehend', .5), nase=('lang', .4), mund=('breit', .5), ohr='klein', koerper=('schwanenhals', .8)), {}, dict(braue='#8a7a5a', form='angst', nase='gerade'), dict(pony=26, seite=-34, hinten=-48, langvorn=3.0, lang=3.2, farbe='#9a8455', breite=14, wild=.8, scheitel=10), '#7a3a4a', '#2c3140'),
 'q': (dict(gender=1, age=.46, weight=.5, height=.8, muscle=.7), dict(kopf=('eckig', .8), kiefer=('kantig', .7), augen=('schmal', .3), nase=('breit', .5), mund=('duenn', .5), ohr=('klein', .6), koerper=[('v', .9), ('stiernacken', .5)]), {}, dict(braue='#1a1512', form='gerade', nase='breit'), dict(pony=52, seite=18, hinten=-16, dicke=.045, farbe='#1d1916', breite=10, wild=.2), '#41506a', '#26262a'),
 'r': (dict(gender=0, age=.44, weight=.62, height=.42), dict(kopf=('birne', .6), kiefer=('kurz', .6), augen=('riesig', .3), nase=('stups', .5), mund=('schmoll', .5), ohr=('rund', .6), wange=('pausbacken', .6), koerper=('birne', .7)), {}, dict(braue='#4a2a1a', form='kurz', nase='stups'), dict(pony=18, seite=-24, hinten=-40, langvorn=.8, lang=.9, farbe='#4b4038', breite=17, wild=.9, bausch=.5), '#a58a3a', '#3b2f3a'),
 's': (dict(gender=1, age=.43, weight=.24, height=.55, asian=.8), dict(kopf=('schmal', .7), kiefer=('fliehend', .4), augen=('epikanthus', .6), nase=('gerade', .5), mund=('tief', .5), ohr=('lang', .5), koerper=('schmal', .9)), {}, dict(braue='#18141a', form='hoch', nase='punkte', lidform='mandel'), dict(pony=8, seite=-14, hinten=-36, dicke=.13, farbe='#19161c', breite=16, wild=.8), '#6a6f73', '#302b28'),
}
def mitschueler(n):
    ma, g, fa, st, ha, pulli, hose = M_[n]; z = n >= 'p'; id = f'melden.klasse_{n}'
    if z: fa = dict(haut={'p': '#a8ad9c', 'q': '#8f9484', 'r': '#aeae98', 's': '#a3a68c'}[n], lippe='#54474c', ringstark=.7, ring='#3c3442', nagel='#6b6a5a')
    K[id] = k(g, dict(jung=1, ecken=0, kinn=0, brauen=.05, **st), fa, augen=dict(iris='#e4e2d6', rp=.0001, ri=.3, weiss='#e4e2d6') if z else dict(iris='#3e2a1c'), **(dict(mund=dict(zunge='#4a2028', fleisch='#3a1418', zahn='#cfc7a4')) if z else {}))
    f = Figur(dict(id=id, name=id, kopf=1.05, makro={'muscle': .42, **ma}, farben=dict(ringstark=0), **(dict(strecken={**LANG, 'RightForeArm': 1.35 + .12*'pqrs'.index(n)}) if z else {})))
    f.striche_gesicht().augen().mund(); f.haar(ha)
    if z: kiefer_haengt(f, .30)
    if n == 'd': brille(f, '#17181c', eckig=True)
    f.kleid('toigo_wool_pants', [hose]).kleid('shoes01', ['#3a3a40', '#c9c4b8'])
    if n in 'ap': f.kleid('joepal_crude_t-shirt_female', [pulli], lift=.05)
    elif n in 'bq': f.kleid('namuhekam_male_polo_shirt', [pulli, '#d9d4c6'], 2, lift=.05)
    elif n == 'd': f.kleid('elvs_crude_t-shirt_male', [pulli], lift=.05)
    else: f.kleid('toigo_fisherman_sweater', [pulli], lift=.07, falten=.04)
    if n == 's': kapuze(f, '#5f6468', '#2c2f33', unten=True)
    f.fertig(AUS + n + '.glb')
FN = dict(harms=harms, harmsz=harmsz, romy=romy, levin=levin, enno=enno, ennoz=ennoz)
if __name__ == '__main__':
    for n in sys.argv[1:] or [*FN, *M_]: (FN[n] if n in FN else lambda: mitschueler(n))(); print('fertig', n, flush=True)
