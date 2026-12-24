"""Musterbogen des Baukastens: jedes Teil einzeln am selben Grundkopf.  python3 bau/labor.py <art> <zielordner>"""
import sys, os, json
from multiprocessing import Pool
from alle import *; from gesicht import *
NAS = dict(stups='stups', haken='haken', knolle='knolle', lang='gerade', breit='breit', flach='breit', gerade='gerade', winzig='punkte', schief='schief', spitz='fluegel', kurz='fluegel', schmal='gerade')
def eins(a):
    art, n, z = a; w = dict(augen='mittel'); w[art] = n
    if art == 'augen' and n in ('eng', 'weit', 'hochsitzend', 'tiefsitzend', 'saecke'): w[art] = ['mittel', n]
    f = Figur(dict(name=n, makro=dict(gender=.6, age=.5, muscle=.45, weight=.45), form=form(**w), farben=dict(haut='#dcb79c', lippe='#a8655a')))
    f.striche_gesicht(jung=1, nase=NAS.get(n, 1) if art == 'nase' else 1, lidform={'schlupf': 'schlupf', 'mandel': 'mandel', 'epikanthus': 'mandel', 'haengend': 'haengend', 'riesig': 'rund', 'winzig': 'zart', 'klein': 'zart'}.get(n, 'normal') if art == 'augen' else 'normal').augen().mund(); f.fertig(f'{z}/web/modelle/lab_{art}_{n}.glb'); return art, n
if __name__ == '__main__':
    z = sys.argv[2]; L = [(a, n, z) for a in sys.argv[1].split(',') for n in TEILE[a]]
    with Pool(4) as p: R = p.map(eins, L)
    json.dump([dict(f=f'lab_{a}_{n}', text=f'{a} {n}', w=260, h=320) for a, n in R], open(f'{z}/lab.json', 'w'))
