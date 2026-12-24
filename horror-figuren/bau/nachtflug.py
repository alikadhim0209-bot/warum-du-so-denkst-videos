"""Figuren fuer "Ankunft in 47 Minuten" (Nachtflug). Aufruf: python3 nachtflug.py [name ...]   Schlafmasken, Gurte und der Schattenstreifen der Stewardess entstehen in web/nachtflug-bau.js."""
import alle; from alle import *
import sys, os
F = {}
def figur(fn): F[fn.__name__] = fn; return fn
OBER = ('Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips')

@figur
def nf_du():         # Du: Mitte zwanzig, dunkle Locken, senfgelber Pullover (Aermel auch in der Ich-Kamera gut zu erkennen)
    f = Figur(dict(name='Du', makro=dict(gender=.86, age=.45, muscle=.45, weight=.42, height=.55), form={**GROSS, 'head/head-oval': .7, 'nose/nose-scale-vert-decr': .3, 'mouth/mouth-lowerlip-volume-incr': .4, 'chin/chin-height-decr': .2}, farben=dict(haut='#c08d6a', lippe='#94534a', wange='#b57a62', ringstark=.45, ring='#7c5552')))
    f.striche_gesicht(jung=1, ringe=1, brauen=.07, braue='#1c1412').augen(rp=.12, ri=.38, iris='#5b3a22').mund(zahn='#f3ede0')
    f.haar(dict(pony=30, seite=0, hinten=-28, farbe='#251a17', breite=13, wild=1.3, dicke=.15, bausch=.8, stirn=40))
    return f.kleid('toigo_wool_pants', ['#2c3244']).kleid('shoes05', ['#d8d2c4', '#7a3a34']).kleid('toigo_fisherman_sweater', ['#d29a2c'], lift=.10, falten=.05)

@figur
def nf_kind():       # Maedchen, etwa acht: Streifenpullover, lange Hose, zwei Zoepfe, Turnschuhe
    f = Figur(dict(name='Maedchen', makro=dict(gender=.1, age=.235, muscle=.4, weight=.48), form={'lr:eyes/eye-scale-incr': .9, 'lr:eyes/eye-height2-incr': .3, 'lr:cheek/cheek-volume-incr': .5}, kopf=1.08, farben=dict(haut='#ecd0bd', lippe='#c47a74', wange='#e2a596', ringstark=.2)))
    f.striche_gesicht(jung=1, brauen=.035, braue='#8a5a34', form='duenn', ringe=0, lid=.032, nase=0).augen(rp=.13, ri=.42, iris='#5a7a4a').mund(gross=.9)
    f.haar(dict(pony=12, seite=-20, hinten=-34, farbe='#a5622e', breite=18, wild=.6, dicke=.10, scheitel=8))
    K = f.kf; S = K.skal
    for sg in (1, -1):   # zwei geflochtene Zoepfe ueber die Schultern nach vorn
        a = np.radians(sg*102); p = K.p(a, np.radians(-26), .12)
        for i in range(6): r = .17*(1 - i*.07); f.an('Head', dreh([(r*S*np.sin(t), -r*S*.95*np.cos(t)) for t in np.linspace(0, np.pi, 9)], 14, p=p + np.array([sg*(.04 + .015*i), -.24*i, .06*i])*S, farbe=['#a5622e', '#95562a'][i % 2]), name='zopf', kante=.6)
        f.an('Head', dreh([(0, -.07*S), (.115*S, -.045*S), (.115*S, .045*S), (0, .07*S)], 12, p=p + np.array([sg*.125, -1.36, .34])*S, farbe='#e8b23a'), name='band'); f.an('Head', dreh([(.12*S, .1*S), (.13*S, -.05*S), (0, -.30*S)], 10, p=p + np.array([sg*.125, -1.52, .35])*S, farbe='#a5622e'), name='zopf', kante=.6)
    f.kleid('toigo_wool_pants', ['#3b4a72']).kleid('shoes05', ['#f0ece2', '#d9604f'])
    return f.kleid('toigo_fisherman_sweater', ['#2f8f92'], lift=.09, falten=.04, mu={0: ['punkte', '#f0e6d2', 1.7]})

@figur
def nf_stew():       # Stewardess: tadellos, Laecheln ein wenig zu breit
    f = Figur(dict(name='Stewardess', makro=dict(gender=0, age=.5, muscle=.42, weight=.32, height=.78), form={**GROSS, 'head/head-oval': .9, 'mouth/mouth-scale-horiz-incr': 1.5, 'lr:cheek/cheek-bones-incr': .9, 'chin/chin-height-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .5}, strecken=dict(Neck=1.3), farben=dict(haut='#ecd9cc', lippe='#b3202c', wange='#dc9a90', ring='#1a1220', ringstark=1.3, nagel='#b3202c'), mimikstaerke=dict(grinsen=1.35)))
    f.striche_gesicht(ringe=0, wimpern=4, form='duenn', brauen=.040, braue='#2a1d1c').augen(weiss='#b9b2ac', rp=.10, ri=.33, iris='#3b4657').mund(zahn='#fbf8f0', gross=1.15)
    f.haar(dict(pony=34, seite=-10, hinten=-30, farbe='#2b1a18', breite=20, dicke=.08, wild=.1, stirn=38, scheitel=0)); dutt(f, '#2b1a18', .50, 14)
    f.kleid('toigo_female_suit', ['#1f2f5c', '#f2ead8', '#1f2f5c'], 2, lift=.04).kleid('toigo_flats', ['#141220']); strumpf(f, '#ddcbc2', 'UpLeg')
    hut(f, [(.80, .30), (.84, .52), (.78, .66), (0, .72)], ['#d8952a', '#1f2f5c', '#1f2f5c'], e=34, neig=-8, vor=-.06)
    return f   # das Halstuch entsteht in web/nachtflug-bau.js

@figur
def nf_neun():       # Mann in Reihe neun: rundes Gesicht, Schnauzer, gruenes Hemd
    f = Figur(dict(name='Reihe neun', makro=dict(gender=1, age=.63, muscle=.45, weight=.66, height=.5), form={**GROSS, 'head/head-round': .9, 'nose/nose-volume-incr': .7, 'lr:cheek/cheek-volume-incr': .6}, farben=dict(haut='#d7a888', lippe='#a5655a', wange='#c98570', ringstark=.5, ring='#8c5f58')))
    f.striche_gesicht(falten=1, ringe=2, stirn=1, brauen=.08, braue='#3a2a22').augen(rp=.07, ri=.30, iris='#55707c').mund(zahn='#ece6d6')
    f.haar(dict(stirn=52, pony=44, seite=-6, hinten=-32, dicke=.08, farbe='#43322a', reihen=2, breite=13, wild=.7)); schnauzer(f, '#4a372c')
    return f.kleid('toigo_wool_pants', ['#3b3630']).kleid('shoes03', ['#2a1c16']).kleid('namuhekam_male_polo_shirt', ['#3f7f56', '#e4dcc4'], 2, lift=.06)

# Mitreisende: jede Figur anders (Alter, Gestalt, Haut, Haare, Kleidung)
def stoppeln(f):
    """kurzer grauer Bart nur vorn an Kinn und Oberlippe; am Kieferrand wuerden die Striche lang gezogen"""
    rng = np.random.default_rng(11)
    for i in range(420):
        x = rng.uniform(-.27, .27); y = rng.uniform(6.24, 6.90)
        if (abs(x) < .25 and 6.46 < y < 6.75) or (y < 6.46 and abs(x) > .10 + (y - 6.24)*.65) or (y > 6.75 and abs(x) > .22): continue
        f.st.strich([(x, y), (x*1.01, y - .025), (x*1.02, y - .050)], .016, ['#5e5953', '#7d776f', '#8f8a82'][i % 3], 4, 'ende')
    return f
def gast(name, makro, form, haut, lippe, haar, oben, hose, schuh=('shoes03', ['#1b1714']), st={}, extra=None, kopfhaar=True, mu=None, strecken=None):
    def bau_():
        f = Figur(dict(name=name, makro=makro, form={**GROSS, 'lr:ears/ear-lobe-decr': 1, **form}, farben=dict(haut=haut, lippe=lippe, ringstark=.4), **({'strecken': strecken} if strecken else {}))); f.striche_gesicht(**{'ringe': 1, 'brauen': .05, **st}).augen().mund()
        if kopfhaar: f.haar(haar)
        f.kleid(*schuh)
        if 'suit' not in oben[0]: f.kleid('toigo_wool_pants', [hose])
        if isinstance(oben, str): f.kleid('toigo_fisherman_sweater', [oben], lift=.09, falten=.05, mu={0: mu} if mu else None)
        else: f.kleid(oben[0], oben[1], lift=.06)
        if extra: extra(f)
        return f
    F[name] = bau_
gast('nf_g1', dict(gender=0, age=.72, muscle=.35, weight=.5, height=.4), {'nose/nose-hump-incr': .6}, '#e6c9b6', '#b4606a', dict(pony=36, seite=16, hinten=-30, farbe='#d9d5da', dicke=.13, wild=.6, breite=13), '#7d5a96', '#4a4452', st=dict(falten=2, stirn=1))
gast('nf_g2', dict(gender=1, age=.5, muscle=.6, weight=.45, height=.7, african=1), {'head/head-square': .5}, '#6e4631', '#5a3029', dict(pony=52, seite=4, hinten=-28, farbe='#17110f', dicke=.05, reihen=2, breite=12, wild=.6, stirn=48), ('toigo_fisherman_sweater', ['#e6dfcf']), '#2a3040', extra=lambda f: bart(f, '#17110f'))
gast('nf_g3', dict(gender=0, age=.45, muscle=.4, weight=.4, height=.45, asian=1), {'head/head-round': .7}, '#e8c7a4', '#b0555a', dict(pony=9, seite=-34, hinten=-44, langvorn=.9, lang=.8, farbe='#14121a', breite=20, wild=.2, dicke=.13), '#c2566f', '#2b2a35', schuh=('shoes05', ['#e0d9cc', '#a83a3a']))
gast('nf_g4', dict(gender=1, age=.80, muscle=.35, weight=.5, height=.5), {'nose/nose-volume-incr': .9, 'lr:ears/ear-scale-incr': .6}, '#e2b8a2', '#a86a60', {}, ('toigo_male_suit_tie_and_jacket', ['#5a5f68', '#8a3a34', '#ece6da', '#8a3a34']), '#3a3d44', st=dict(falten=3, stirn=2, brauen=.08, braue='#cfcac2'), extra=lambda f: halbglatze(f, '#cfcac2'), kopfhaar=False)
gast('nf_g5', dict(gender=1, age=.42, muscle=.4, weight=.3, height=.8), {'head/head-oval': .9}, '#efd3c2', '#c07a70', dict(pony=14, seite=-24, hinten=-40, farbe='#c5632c', dicke=.13, wild=1.4, breite=16), '#2f6f8f', '#39404e', schuh=('shoes05', ['#d6d2c8', '#9aa0a8']))
gast('nf_g6', dict(gender=0, age=.58, muscle=.4, weight=.82, height=.45, african=1), {'head/head-round': .9}, '#8a5a3e', '#7a3a38', dict(pony=34, seite=8, hinten=-20, farbe='#1d1514', dicke=.24, wild=1.2, breite=12, bausch=.9), '#d98a2f', '#3a2c33', mu=['punkte', '#8e2f2a', 2.4])
gast('nf_g7', dict(gender=1, age=.66, muscle=.5, weight=.9, height=.55), {'head/head-fat-incr': .9, 'neck/neck-double-incr': .9}, '#d9a78c', '#a5655a', dict(stirn=52, pony=48, seite=-4, hinten=-30, dicke=.07, farbe='#8b8580', reihen=2, wild=.6), '#8a3b34', '#2f3a4a', st=dict(falten=1, stirn=1), mu=['karo', '#d8b36a', 2.4], extra=lambda f: stoppeln(f))
gast('nf_g8', dict(gender=0, age=.47, muscle=.4, weight=.35, height=.65), {'head/head-oval': .6}, '#f0d8c8', '#c25a62', dict(pony=22, seite=-28, hinten=-46, langvorn=2.2, lang=2.6, farbe='#d8b25e', breite=16, wild=.8, dicke=.12), '#4f8a78', '#c9bfae', schuh=('toigo_flats', ['#8a5a3a']))
gast('nf_g9', dict(gender=1, age=.55, muscle=.5, weight=.5, height=.6, asian=1), {'head/head-square': .4}, '#dcb48c', '#a5605a', dict(pony=26, seite=-4, hinten=-34, farbe='#1a171c', dicke=.10, wild=.6, breite=15), ('toigo_male_suit_3', ['#2c2f3b', '#dfe4ea', '#2c2f3b']), '#2c2f3b')
gast('nf_g10', dict(gender=0, age=.72, muscle=.4, weight=.6, height=.45), {'nose/nose-hump-incr': .5}, '#c79a78', '#9a5048', dict(pony=30, seite=-20, hinten=-40, langvorn=.6, lang=.5, farbe='#5c5458', breite=16, wild=.5, dicke=.13), '#b9a24a', '#40352f', st=dict(falten=2))
gast('nf_g11', dict(gender=1, age=.4, muscle=.42, weight=.4, height=.55), {'chin/chin-height-decr': .3}, '#a87752', '#80483e', dict(pony=16, seite=-14, hinten=-34, farbe='#1a1311', dicke=.17, wild=1.1, breite=14, bausch=.7), '#5b626e', '#22262f', extra=lambda f: kapuze(f, '#5b626e', '#3c424c', unten=True))
gast('nf_g12', dict(gender=0, age=.6, muscle=.38, weight=.28, height=.6), {'head/head-fat-decr': .8, 'lr:cheek/cheek-bones-incr': .8}, '#e8cbb8', '#a8404a', dict(pony=34, seite=-10, hinten=-30, farbe='#7a2f22', breite=20, dicke=.09, wild=.2, stirn=38), '#26262e', '#26262e', st=dict(falten=1), extra=lambda f: dutt(f, '#7a2f22', .55, 40))
alle.F = F
def bau(n): f = F[n](); f.fertig(AUS + n + '.glb'); return n, os.path.getsize(AUS + n + '.glb')//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor, as_completed
    with ProcessPoolExecutor(4) as ex:
        fu = {ex.submit(bau, n): n for n in (sys.argv[1:] or list(F))}
        for q in as_completed(fu):
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e: import traceback; print('FEHLER', fu[q], ''.join(traceback.format_exception(e))[-900:])
