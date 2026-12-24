"""Pflicht-Vergleichsbogen: alle Figuren nebeneinander, von vorn, schraeg und als ganzer Koerper.  python3 film/vergleich.py <aus.jpg> <figur> [figur ...]"""
import json, subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__)); aus, F = sys.argv[1], sys.argv[2:]; p = aus + '.json'; n = max(1, min(8, len(F))); L = []
for i in range(0, len(F), n):
    T = F[i:i+n]; leer = n - len(T)
    for m, t in (([0, 1.25, 26, 6], ''), ([40, 1.25, 26, 6], ' schraeg'), (None, ' ganz')): L += [dict(f=f, text=f + t, w=300, h=360 if m else 520, t=1.5, **(dict(mund=m) if m else dict(cam=[[1.3, 1.2, 5.4], [0, 1.12, 0], 28]))) for f in T + T[-1:]*leer]
json.dump(L, open(p, 'w')); subprocess.run(['node', H + '/blatt.js', p, aus, str(n)], env={**os.environ, 'SEITE': 'spieltest', 'GR': '16'}, check=True); os.remove(p)
