"""Pruefbogen fuer Zaehne: Laute und Gefuehle, von vorn und schraeg.  python3 film/mundtest.py <figur,figur> <aus.jpg> [gefuehl|laut] [seite]"""
import json, subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__)); fig, aus, art = sys.argv[1].split(','), sys.argv[2], (sys.argv[3:] or ['laut'])[0]; seite = float((sys.argv[4:] or ['0'])[0]); L = []
LAUT = ['aaaa', 'eeee', 'iiii', 'oooo', 'uuuu', 'mmmm', 'ffff', 'ssss', 'schau', 'nein']
EMO = ['ruhig', 'freude', 'lachen', 'falsch', 'boese', 'irre', 'weinen', 'schluchzen', 'schmerz', 'angst', 'panik', 'schreck', 'schrei', 'wut', 'ekel', 'flehen']
for f in fig:
    z = dict(f=f, w=360, h=300, mund=[seite, .55, 17], t=2.0)
    if art == 'laut': L += [dict(z, text=f'{f} {x[:2]}', reden=[dict(a=1.75, b=2.25, l=list(x), s=.8)]) for x in LAUT]
    else: L += [dict(z, text=f'{f} {e}', o=dict(emo=[[0, e, 1]])) for e in EMO]
p = aus + '.json'; json.dump(L, open(p, 'w')); subprocess.run(['node', H + '/blatt.js', p, aus, '10' if art == 'laut' else '8'], env={**os.environ, 'SEITE': 'spieltest', 'GR': '16'}, check=True); os.remove(p)
