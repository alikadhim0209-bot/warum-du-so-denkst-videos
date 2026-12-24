"""Figuren fuer "Wie jede Nacht": python3 taxi.py  (MH_DATA setzen, siehe hol_daten.sh)"""
import sys
from alle import *

@figur
def lea():         # Fahrgast: blass, lange nasse schwarze Haare, roter Mantel
    f = Figur(dict(name='Lea', makro=dict(gender=0, age=.44, muscle=.4, weight=.34, height=.52), form={**GROSS, 'head/head-oval': 1.0, 'nose/nose-scale-horiz-decr': .5, 'nose/nose-hump-incr': .25, 'chin/chin-width-decr': .6, 'lr:cheek/cheek-bones-incr': .7, 'mouth/mouth-upperlip-volume-incr': .4}, strecken=dict(Neck=1.2), farben=dict(haut='#e3dcd8', lippe='#a8606e', wange='#d9b4b4', ringstark=.55, ring='#8c7f9a')))
    f.striche_gesicht(ringe=1, wimpern=4, form='duenn', brauen=.05, braue='#15131a').augen(rp=.12, ri=.40, iris='#4f7f96').mund(zahn='#f4f0e6')
    f.haar(dict(pony=34, seite=-20, hinten=-46, langvorn=2.5, lang=2.3, farbe='#17171f', breite=13, wild=.45, dicke=.08, stirn=40, scheitel=0, bausch=.25))
    f.kleid('toigo_wool_pants', ['#23242c']).kleid('toigo_ankle_boots_female', ['#191519']); kragenring(f, '#2a2c38', .36, 0, .46, .62); mantel(f, '#b3202c', .15, 4.4, .12); return knoepfe(f, '#2a1216', 4, .3, einreihig=True)

@figur
def fahrer():      # Taxifahrer, 62: rundlich, olivbraune Haut, dichter schwarzgrauer Schnauzer, Schiebermuetze, Lederweste
    f = Figur(dict(name='Der Taxifahrer', makro=dict(gender=1, age=.72, muscle=.5, weight=.78, height=.42), form={**GROSS, 'head/head-round': .7, 'head/head-fat-incr': .5, 'nose/nose-hump-incr': .9, 'nose/nose-volume-incr': .9, 'nose/nose-scale-horiz-incr': .3, 'lr:eyes/eye-bag-incr': 1.1, 'chin/chin-width-incr': .5, 'lr:ears/ear-scale-incr': .7}, farben=dict(haut='#c08f6c', lippe='#8f5648', wange='#b0705a', ringstark=.9, ring='#5e3f42')))
    f.striche_gesicht(falten=2, ringe=2, stirn=2, brauen=.10, braue='#2c2826').augen(rp=.11, ri=.37, iris='#4a2f1c').mund(zahn='#e8dfc6')
    f.haar(dict(stirn=52, pony=46, seite=-10, hinten=-32, dicke=.07, farbe='#4d4a4a', reihen=2, breite=12, wild=.7)); schwarzbart(f); schweiss(f)
    f.kleid('toigo_wool_pants', ['#2b2620']).kleid('shoes03', ['#15110f']).kleid('toigo_fisherman_sweater', ['#3f6f8f'], lift=.08, falten=.04)
    h = f.g('Hips')[1]; o = f.g('Neck')[1]
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', ab=.55) & (V[:, 1] > h - .45) & (V[:, 1] < o - .25) & (abs(V[:, 0]) < 1.75), .28, '#5a3a22', glatt=6, falten=.02, weg=False)
    hut(f, [(1.06, -.10), (1.12, .10), (1.26, .26), (1.16, .46), (.70, .58), (0, .62)], ['#5c5a4e', '#6d6a5a', '#6d6a5a', '#6d6a5a', '#6d6a5a'], e=27, neig=8); schirm(f, '#5c5a4e', l=.42); return f

def schwarzbart(f):
    for sx in (1, -1):
        for k in range(28):
            x = .010 + .37*k/27; y = 6.815 - .07*(k/27)**2; f.st.strich([(sx*x, y + .035), (sx*(x + .025), y - .04), (sx*(x + .055), y - .125 - .05*(k/27))], .044, ['#2f2b2a', '#4a4543', '#6b6561'][k % 3], 7, 'ende', heben=.030 + .010*(k % 3))
    return f

if __name__ == '__main__':
    for n in sys.argv[1:] or ('lea', 'fahrer'): print(*bau(n), 'KB')
