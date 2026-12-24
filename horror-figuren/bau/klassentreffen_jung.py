"""Die Sieben am letzten Schultag 2006, nur fuer das Klassenfoto (film/klassenfoto.js). Aufruf: MH_DATA=<ordner> python3 klassentreffen_jung.py <ausgabeordner> [name ...]"""
import sys, os
import klassentreffen as K
from klassentreffen import *
ALT = dict(F)
for _n in list(F): del F[_n]
if len(sys.argv) > 1: alle.AUS = os.path.join(sys.argv[1], '')

def gesicht(f, braue, iris, b=.06, wimpern=0):
    return f.striche_gesicht(ringe=0, brauen=b, braue=braue, wimpern=wimpern).augen(rp=.13, ri=.39, iris=iris).mund(zahn='#f6f1e4')

@figur
def kai_jung():
    f = Figur(dict(name='Kai', makro=dict(gender=1, age=.43, muscle=.55, weight=.70, height=.68), form={**GROSS, 'head/head-square': .6, 'head/head-fat-incr': .4, 'nose/nose-volume-incr': .6, 'lr:cheek/cheek-volume-incr': .4}, farben=dict(haut='#eabfa2', lippe='#b0665a', wange='#d98672')))
    gesicht(f, '#a85a2a', '#4f7d96', .075).haar(dict(pony=30, seite=-6, hinten=-34, farbe='#b8652f', wild=1.1, dicke=.15, breite=15, scheitel=-14))
    f.kleid('toigo_wool_pants', ['#6b6248']).kleid('shoes05', ['#33363d', '#c9c9c4']); return f.kleid('namuhekam_male_polo_shirt', ['#c8502e'], lift=.06)

@figur
def vera_jung():
    f = Figur(dict(name='Vera', makro=dict(gender=0, age=.42, muscle=.42, weight=.24, height=.60), form={**GROSS, 'head/head-oval': .7, 'nose/nose-scale-horiz-decr': .5, 'chin/chin-width-decr': .5, 'lr:cheek/cheek-bones-incr': .7}, strecken=dict(Neck=1.2), farben=dict(haut='#efd8c8', lippe='#b8505a', wange='#dfa194')))
    gesicht(f, '#15121a', '#5c6b74', .045, 3).haar(dict(pony=32, seite=-34, hinten=-44, langvorn=1.2, lang=1.4, farbe='#17141c', breite=20, wild=.2, dicke=.13, scheitel=-22))
    return f.kleid('toigo_wool_pants', ['#2c3348']).kleid('toigo_flats', ['#1a1719']).kleid('joepal_crude_t-shirt_female', ['#7d2a48'], lift=.05)

@figur
def steffi_jung():
    f = Figur(dict(name='Steffi', makro=dict(gender=0, age=.41, muscle=.4, weight=.60, height=.30), form={**GROSS, 'head/head-round': 1.0, 'nose/nose-point-up': .6, 'nose/nose-scale-vert-decr': .5, 'lr:cheek/cheek-volume-incr': .5}, farben=dict(haut='#f3d2be', lippe='#c0565a', wange='#e39284')))
    sommersprossen(f); gesicht(f, '#7a3517', '#4d7f55', .05, 3).haar(dict(pony=26, seite=-30, hinten=-44, langvorn=.9, lang=1.0, farbe='#c2582c', wild=3.4, dicke=.27, breite=18, bausch=1.4))
    return f.kleid('toigo_wool_pants', ['#5a7aa4']).kleid('toigo_flats', ['#d9c9a4']).kleid('joepal_crude_t-shirt_female', ['#3f9a62'], lift=.05)

@figur
def marco_jung():
    f = Figur(dict(name='Marco', makro=dict(gender=1, age=.43, muscle=.36, weight=.18, height=.60), form={**GROSS, 'head/head-oval': 1.0, 'nose/nose-scale-vert-incr': .5, 'nose/nose-hump-incr': .4, 'lr:ears/ear-wing-incr': .5}, strecken=dict(Neck=1.2), farben=dict(haut='#e6cbb2', lippe='#a86c60')))
    gesicht(f, '#4a3526', '#6d5a3a', .055).haar(dict(pony=24, seite=-10, hinten=-34, dicke=.13, farbe='#5a4230', wild=.6, breite=14, scheitel=24)); brille(f, '#23262c', eckig=True)
    f.kleid('toigo_wool_pants', ['#474c56']).kleid('shoes03', ['#2a2018']); return f.kleid('namuhekam_male_polo_shirt', ['#8b9a5a'], lift=.06)

@figur
def dennis_jung():
    f = Figur(dict(name='Dennis', makro=dict(gender=1, age=.43, muscle=.7, weight=.36, height=.62), form={**GROSS, 'head/head-rectangular': .5, 'chin/chin-width-incr': .4, 'lr:cheek/cheek-bones-incr': .5}, strecken=dict(Neck=1.08), farben=dict(haut='#bd8c66', lippe='#8a5046', wange='#a8674e')))
    gesicht(f, '#120e10', '#3a2414', .08).haar(dict(stirn=34, pony=46, seite=0, hinten=-34, dicke=.13, farbe='#14121a', wild=.4, breite=13))
    f.kleid('toigo_wool_pants', ['#33415c']).kleid('shoes05', ['#22242a', '#e0e0dc']); return f.kleid('namuhekam_male_polo_shirt', ['#e6e8ea'], lift=.06)

@figur
def miriam_jung():
    f = Figur(dict(name='Miriam', makro=dict(gender=0, age=.42, muscle=.45, weight=.40, height=.50), form={**GROSS, 'head/head-oval': .5, 'nose/nose-scale-horiz-decr': .3, 'lr:cheek/cheek-bones-incr': .4}, strecken=dict(Neck=1.1), farben=dict(haut='#eed0ba', lippe='#b8685e', wange='#dd9684')))
    gesicht(f, '#7a6448', '#4a78a0', .05, 3).haar(dict(pony=30, seite=-14, hinten=-30, farbe='#c4a468', wild=.35, dicke=.10, scheitel=-12, breite=15, stirn=38))
    f.kleid('toigo_wool_pants', ['#43597c']).kleid('toigo_flats', ['#3a3138']).kleid('joepal_crude_t-shirt_female', ['#5b93c8'], lift=.05); return flechtzopf(f, ['#c4a468', '#b69558', '#d2b47c'])

F['felix_jung'] = ALT['felix']   # er ist neunzehn geblieben

if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor, as_completed
    L = sys.argv[2:] or list(F)
    with ProcessPoolExecutor(4) as ex:
        fu = {ex.submit(alle.bau, n): n for n in L}
        for q in as_completed(fu):
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', fu[q], repr(e)); print(''.join(traceback.format_exception(e))[-700:])
