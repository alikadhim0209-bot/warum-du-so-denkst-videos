"""Figuren fuer "Biss oder Schnitt?". Aufruf: MH_DATA=<ordner> python3 bau/biss.py [name ...]  ->  web/modelle/bs-*.glb. Gesunde Romy, Harms, Enno und die Mitschueler a-d bleiben ml-*.
Verwandlung: enno0/enno1 und harms0/harms1 haben genau dieselben Punkte in derselben Reihenfolge (0 gesund, 1 verwandelt). Der Film blendet Punkt fuer Punkt um, die Adern wachsen dabei aus der Haut.
Alle Zombies: normale Arme, keine Straenge. Verstoerend ueber Kiefer, Augen, Haut und Haltung."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import melden
from melden import *
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/bs-')
melden.AUS = AUS; melden.LANG = {}

ADERN = {
 'enno': [[(.30, 5.55), (.33, 5.95), (.42, 6.35), (.40, 6.75), (.47, 7.05)], [(.12, 5.50), (.16, 5.85), (.20, 6.10), (.13, 6.38)], [(-.22, 5.50), (-.28, 5.90), (-.40, 6.30), (-.43, 6.62)], [(.44, 7.02), (.50, 7.40), (.40, 7.72)], [(-.36, 6.45), (-.30, 6.85), (-.36, 7.02)]],
 'harms': [[(-.30, 5.60), (-.36, 6.00), (-.46, 6.40), (-.44, 6.80), (-.50, 7.10)], [(-.10, 5.60), (-.16, 5.95), (-.10, 6.28)], [(.26, 5.60), (.32, 6.00), (.44, 6.36)], [(-.40, 6.95), (-.30, 7.05), (-.46, 7.45)], [(.20, 7.75), (.28, 7.95), (.18, 8.10)]],
}
HAUT = {'harms': '#a7a791', 'enno': '#b3b9ab'}
def netzadern(f, P, dick, farbe, seed):
    rng = np.random.default_rng(seed)
    for i, p in enumerate(P): ader(f, p, rng, (.034 if i < 2 else .026)*dick, farbe, 3)
def paar(n, krank):
    g, st, fa, au = G[n]; g, st, fa, au = dict(g), dict(st), dict(fa), dict(au); w = {}
    st.update(ringe=1)
    if n == 'enno': g['augen'] = [('riesig', .8), ('weit', .2)]; st['lidform'] = 'rund'   # grosse, wache Augen; klein und tiefsitzend sahen sie immer halb geschlossen aus
    if krank:
        g['extra'] = {'enno': {'asym/asym-mouth-1-l': 1.3, 'asym/asym-jaw-1-l': 1.0, 'eyes/l-eye-trans-down': .8}, 'harms': {'asym/asym-mouth-1-r': 1.4, 'mouth/mouth-angles-down': 1.0, 'asym/asym-jaw-1-r': 1.2, 'asym/asym-cheek-1-r': .8, 'eyes/r-eye-scale-incr': 1.0}}[n]
        fa.update(haut=HAUT[n], lippe='#5a4a50', wange='#8b8c7e', ringstark=.75); au.update(iris='#cfd0c2', weiss='#dcdacb', pupille='#c9cabd', rand='#3a343c')
    fa['ring'] = '#4a3a48'
    if not krank: fa['ringstark'] = 0
    K[f'biss.{n}{int(krank)}'] = k(g, st, fa, augen=au, **w)
def verwandelt(f, n, krank, seed):
    netzadern(f, ADERN[n], 1 if krank else .02, '#3b3048' if krank else G[n][2]['haut'], seed)
    if krank: kiefer_haengt(f, .20 if n == 'enno' else .26)
def _enno(krank):
    paar('enno', krank); f = Figur(dict(id=f'biss.enno{int(krank)}', name='Enno', kopf=1.04, makro=dict(gender=1, age=.43, muscle=.3, weight=.22, height=.7)))
    f.striche_gesicht().augen().mund(zahn='#efe9d8'); f.haar(dict(pony=22, seite=-6, hinten=-34, dicke=.09, farbe='#c2a262', breite=16, wild=.7, scheitel=-18, lang=.2)); verwandelt(f, 'enno', krank, 7)
    f.kleid('toigo_wool_pants', ['#3b3a34']).kleid('shoes01', ['#3a3f48', '#b9b4a6']).kleid('namuhekam_male_polo_shirt', ['#5f7f9c', '#dfe3e2'], 2, lift=.05, falten=.02); f.fertig(AUS + f'enno{int(krank)}.glb')
def _harms(krank):
    paar('harms', krank); f = Figur(dict(id=f'biss.harms{int(krank)}', name='Herr Harms', kopf=1.04, makro=dict(gender=1, age=.64, muscle=.35, weight=.62, height=.52)))
    f.striche_gesicht().augen().mund(zahn='#e4dcc2'); f.haar(dict(stirn=58, pony=56, seite=0, hinten=-26, dicke=.07, farbe='#857a6e', reihen=2, breite=13, wild=.5)); verwandelt(f, 'harms', krank, 3); brille(f, '#2e2622')
    f.kleid('toigo_wool_pants', ['#4a4438']).kleid('shoes03', ['#2a1d16']).kleid('toigo_fisherman_sweater', ['#7d6a2c'], lift=.08, falten=.04); kragenring(f, '#e3ddcb', h=.30); f.fertig(AUS + f'harms{int(krank)}.glb')
def levin():
    f = Figur(dict(id='melden.levin', name='Levin', kopf=1.04, makro=dict(gender=1, age=.45, muscle=.55, weight=.42, height=.62, african=.25), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f4f0e8').mund(zahn='#f6f2e8'); f.haar(dict(pony=34, seite=8, hinten=-24, dicke=.17, farbe='#1d1512', breite=9, wild=2.2, reihen=4, scheitel=0))
    f.kleid('toigo_wool_pants', ['#26282e']).kleid('shoes01', ['#c9c4b8', '#8a2a22']).kleid('toigo_fisherman_sweater', ['#8f9296'], lift=.10, falten=.05); kapuze(f, '#84888c', '#5e6266', unten=True); f.fertig(AUS + 'levin.glb')
def wart():
    """Hausmeister, um die 55, seit Stunden verwandelt: graue Arbeitsjacke, Kiefer nach links weggesackt, ein Auge tiefer"""
    K['biss.wart'] = k(dict(kopf=[('eckig', .6), ('hager', .35)], kiefer=[('kantig', .5), ('lang', .5)], augen=[('tief', .7), ('klein', .2)], nase=[('knolle', .5), ('schief', .5)], mund=[('breit', .6), ('duenn', .3)], ohr=('gross', .5), wange=('flach', .8), koerper=[('stiernacken', .4)],
        extra={'asym/asym-mouth-1-l': 2.6, 'asym/asym-mouth-2-l': 1.4, 'asym/asym-jaw-1-l': 2.6, 'asym/asym-cheek-1-l': 1.4, 'eyes/l-eye-trans-down': 1.6, 'eyes/r-eye-scale-incr': 1.4}),
        dict(form='tief', brauen=.085, braue='#4c4844', nase='knolle', lidform='haengend', falten=3, stirn=3, ringe=2, ecken=1, kinn=0), dict(haut='#9aa08c', lippe='#4f4148', wange='#7f7f70', ringstark=.9, ring='#3a2c3a', nagel='#5f5e50'), augen=dict(iris='#d9d6c4', rp=.05, pupille='#8a8a80', ri=.26, weiss='#d8d2b8', adern=True), mund=dict(zunge='#4a2028', fleisch='#3a1418', zahn='#b8a878'))
    f = Figur(dict(id='biss.wart', name='Hausmeister', kopf=1.05, makro=dict(gender=1, age=.68, muscle=.6, weight=.5, height=.66)))
    f.striche_gesicht().augen().mund(); f.haar(dict(stirn=64, pony=60, seite=4, hinten=-30, dicke=.06, farbe='#77736c', reihen=2, breite=13, wild=1.3)); bart(f, '#5c5a54'); kiefer_haengt(f, .34); h = Haft(f); rng = np.random.default_rng(5)
    netzadern(f, [[(.42, 6.30), (.50, 6.60), (.49, 6.90), (.55, 7.25)], [(-.16, 5.70), (-.20, 6.00), (-.30, 6.30)], [(.10, 7.70), (.22, 7.90), (.16, 8.15)], [(-.42, 7.0), (-.50, 7.35), (-.40, 7.75)], [(.40, 6.95), (.30, 6.80), (.36, 6.62)]], 1.1, '#3a2f42', 11); faden(h, (.12, 6.50), None, .009, haengt=.22)
    f.kleid('male_worksuit01', ['#5c6166', '#8b8f8d', '#3d4043'], 3, falten=.03).kleid('shoes03', ['#1d1815']); f.fertig(AUS + 'wart.glb')
# 13 a: jeder anders krank
EXTRA_ = {'p': {'asym/asym-mouth-1-r': 1.8, 'asym/asym-jaw-1-r': 2.0}, 'q': {'asym/asym-cheek-1-l': 1.6, 'eyes/l-eye-trans-down': 1.4, 'asym/asym-mouth-2-l': 1.8}, 'r': {'eyes/r-eye-scale-incr': 2.0, 'asym/asym-eye-1-r': 1.2}, 's': {'asym/asym-mouth-1-l': 2.2, 'asym/asym-jaw-1-l': 1.2}}
KIEF = {'p': .55, 'q': .22, 'r': .10, 's': .40}
def klasse(n):
    ma, g, fa, st, ha, pulli, hose = M_[n]; g = dict(g); g['extra'] = EXTRA_[n]; id = f'biss.{n}'
    fa = dict(haut={'p': '#a8ad9c', 'q': '#8f9484', 'r': '#b2b29f', 's': '#a3a68c'}[n], lippe='#54474c', ringstark={'p': .6, 'q': .8, 'r': 1., 's': .7}[n], ring='#3c3442', nagel='#6b6a5a')
    K[id] = k(g, dict(jung=1, ecken=0, kinn=0, brauen=.05, ringe=1, **st), fa, augen=dict(iris='#dcdacc', rp=.0001 if n != 'q' else .06, pupille='#77776c', ri=.28, weiss='#dfdccd', adern=n in 'qr'), mund=dict(zunge='#4a2028', fleisch='#3a1418', zahn='#cfc7a4'))
    f = Figur(dict(id=id, name=id, kopf=1.05, makro={'muscle': .42, **ma})); f.striche_gesicht().augen().mund(); f.haar(ha); kiefer_haengt(f, KIEF[n])
    netzadern(f, {'p': ADERN['enno'][:2], 'q': ADERN['harms'], 'r': [ADERN['enno'][3], ADERN['enno'][4]], 's': ADERN['harms'][:3]}[n], .9, '#43394e', ord(n))
    if n in 'ps': faden(Haft(f), (-.10 if n == 'p' else .12, 6.50), None, .009, haengt=.26)
    f.kleid('toigo_wool_pants', [hose]).kleid('shoes01', ['#3a3a40', '#c9c4b8'])
    if n == 'p': f.kleid('joepal_crude_t-shirt_female', [pulli], lift=.05)
    elif n == 'q': f.kleid('namuhekam_male_polo_shirt', [pulli, '#d9d4c6'], 2, lift=.05)
    else: f.kleid('toigo_fisherman_sweater', [pulli], lift=.07, falten=.04)
    if n == 's': kapuze(f, '#5f6468', '#2c2f33', unten=True)
    f.fertig(AUS + n + '.glb')
FN = dict(enno0=lambda: _enno(0), enno1=lambda: _enno(1), harms0=lambda: _harms(0), harms1=lambda: _harms(1), levin=levin, wart=wart, **{n: (lambda n=n: klasse(n)) for n in 'pqrs'})
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
