"""Figuren fuer "Die Kassette". Aufruf: python3 kassette.py [name ...]   (Baukasten: alle.py)"""
import alle
from alle import *
N = []
def neu(fn): figur(fn); N.append(fn.__name__); return fn

@neu
def jule():        # die Schwester, 29: Brille, blonder Dutt, Sommersprossen, ziegelroter Pulli
    f = Figur(dict(name='Jule', makro=dict(gender=0, age=.43, muscle=.4, weight=.42, height=.48), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.45, 'head/head-oval': .5, 'nose/nose-point-up': .7, 'nose/nose-scale-vert-decr': .3, 'chin/chin-width-decr': .3, 'mouth/mouth-scale-horiz-incr': .5, 'lr:cheek/cheek-bones-incr': .5}, strecken=dict(Neck=1.15), farben=dict(haut='#ecd0ba', lippe='#b5605c', wange='#dc9484', ringstark=.3, ring='#a8747a')))
    sommersprossen(f); f.striche_gesicht(ringe=1, wimpern=3, form='angst', brauen=.055, braue='#7d5a30').augen(rp=.12, ri=.40, iris='#4b7391').mund(zahn='#f6f1e6')
    f.haar(dict(pony=30, seite=-14, hinten=-40, langvorn=.5, lang=.3, farbe='#c49a55', breite=16, wild=.7, dicke=.11, scheitel=16)); dutt(f, '#c49a55', .50); brille(f, '#5a2030')
    f.kleid('toigo_wool_pants', ['#2f3f5e'], lift=.07).kleid('shoes05', ['#e0d9cc', '#4a6a8a']).kleid('toigo_fisherman_sweater', ['#b5472f'], lift=.12, falten=.05); return kragenring(f, '#8f3524', .26, 0, .52, .70)

@neu
def tom():         # der Bruder, 33: kraeftig, dunkle Locken, kurzer Bart, Jeansjacke
    f = Figur(dict(name='Tom', makro=dict(gender=1, age=.50, muscle=.62, weight=.52, height=.60), form={**GROSS, 'head/head-square': .7, 'nose/nose-scale-horiz-incr': .5, 'nose/nose-volume-incr': .5, 'chin/chin-width-incr': .7, 'chin/chin-prominent-incr': .4, 'lr:ears/ear-scale-incr': .3}, farben=dict(haut='#dcb698', lippe='#9c5f54', wange='#c98672', ringstark=.45, ring='#7e5a58')))
    f.striche_gesicht(ringe=1, brauen=.085, braue='#2b1c14').augen(rp=.12, ri=.36, iris='#5c4326').mund(zahn='#f2ecdc', gross=1.1); bart2(f, '#2f1f16')
    f.haar(dict(pony=24, seite=-6, hinten=-38, farbe='#33221a', wild=1.5, dicke=.17, breite=15, bausch=.6, scheitel=-22))
    return f.kleid('male_casualsuit05', ['#34557d', '#4a4238', '#d9d2c0', '#3d3a36'], falten=.03, teile=True).kleid('shoes01', ['#4a2f1f', '#b8a98c'])

def bart2(f, farbe):   # dichter kurzer Vollbart, Mund bleibt frei
    rng = np.random.default_rng(8)
    for i in range(480):
        x = rng.uniform(-.52, .52); y = rng.uniform(6.31, 6.80)
        if abs(x) < .31 and 6.42 < y: continue
        if abs(x) > .30 and (y < 6.36 + (abs(x) - .30)*1.3 or (y > 6.58 and abs(x) < .43)): continue
        f.st.strich([(x, y), (x*1.01, y - .035), (x*1.03, y - .060)], .011, farbe, 4, 'ende')
    return f

@neu
def dritter():     # der Dritte: lang, duerr, schwarzer Mantel, breiter Hut, milchige Augen
    f = Figur(dict(name='Der Dritte', makro=dict(gender=1, age=.80, muscle=.25, weight=.10, height=.98), form={**GROSS, 'head/head-fat-decr': 1., 'head/head-scale-vert-incr': .5, 'lr:cheek/cheek-volume-decr': 1.3, 'lr:cheek/cheek-bones-incr': 1.1, 'nose/nose-scale-vert-incr': .5, 'chin/chin-height-incr': .7, 'mouth/mouth-scale-horiz-incr': 1.2}, strecken=dict(Neck=1.5, Arm=1.12, ForeArm=1.25, Hand=1.15), farben=dict(haut='#a9aca4', lippe='#5b5558', ringstark=1.2, ring='#26222c'), mimikstaerke=dict(grinsen=1.3)))
    f.striche_gesicht(falten=3, ringe=3, stirn=3, brauen=.03, braue='#4a4a4a').augen(weiss='#eef2ea', iris='#dfe6dc', pupille='#8f9a92', rand='#a9b3aa', ri=.30, rp=.07, adern=False).mund(zahn='#b9b08c', gross=1.3)
    f.haar(dict(pony=16, seite=-20, hinten=-44, langvorn=.5, lang=.8, farbe='#8d8f8c', wild=1.1, dicke=.05, breite=11)); f.kleid('toigo_wool_pants', ['#17161b'], lift=.07).kleid('shoes03', ['#0f0d10']); mantel(f, '#25232c', .17, 4.0, .18)
    return hut(f, [(1.62, -.02), (1.66, .06), (1.06, .10), (1.06, .16), (1.04, .30), (.98, .74), (.70, .88), (0, .82)], ['#1b1a21', '#1b1a21', '#1b1a21', '#141318', '#1f1e26', '#1f1e26', '#1f1e26'], e=30, neig=-4)

if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    L = sys.argv[1:] or N
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(bau, L): print(*r, 'KB')
