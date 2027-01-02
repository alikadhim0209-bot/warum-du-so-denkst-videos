"""kamera31_plan.py KURZ: schreibt arbeit/KURZ/src/KURZ_kamera.js aus dem Messergebnis (kamera31.py ohne Plan zuerst laufen lassen).
Kleine Einstellungen mit derselben Bewegung wie davor, Rueckfahrten, Schwenks, Zooms und stehende Bilder bekommen eine andere der 12 Bewegungen."""
import json, sys, os
from collections import Counter
Z = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K = sys.argv[1]; A = json.load(open(f'{Z}/arbeit/{K}/kamera31.json'))
art = {'seit+': 'Side Tracking', 'seit-': 'Side Tracking', 'bogen': 'Vertical Arc', 'kran': 'Crane Down', 'orbit+': 'Backward Orbit', 'orbit-': 'Backward Orbit', 'dreh+': 'Backward Orbit', 'dreh-': 'Backward Orbit', 'dolly': 'Dolly In'}
folge = ['seit+', 'bogen', 'orbit+', 'seit-', 'kran', 'orbit-']; dopp = {k for k, n in Counter(a['key'] for a in A).items() if n > 1}
plan, N, z, v = {}, [a['name'] for a in A], 0, 1
frei = lambda i: A[i]['key'] not in dopp and A[i]['key'] not in plan and abs(A[i]['f']) < .42 and abs(A[i]['q']) < .2 and abs(A[i]['v']) < .2
def setze(i, m): plan[A[i]['key']] = m; N[i] = art[m]
for i, a in enumerate(A):
    if a['key'] in dopp: continue
    if a['name'] == 'Rueckwaerts' and a['f'] < -.2: setze(i, 'dreh+' if v > 0 else 'dreh-'); v = -v
def andere(i):
    global z
    for _ in range(6):
        m = folge[z % 6]; z += 1
        if art[m] != (N[i-1] if i else '') and art[m] != (N[i+1] if i + 1 < len(N) else ''): setze(i, m); return
for i, a in enumerate(A):
    if N[i] in ('Rueckwaerts', 'steht', 'Schwenk', 'Zoom') and a['key'] not in dopp: andere(i)
for i in range(1, len(A)):
    if N[i] != N[i-1] or N[i] == 'POV': continue
    if frei(i): andere(i)
    elif frei(i-1): andere(i-1)
open(f'{Z}/arbeit/{K}/src/{K}_kamera.js', 'w').write('// Regel 31: Bewegung je Einstellung (szene/nummer). Erklaerung in fahrten.js, bewege31\nglobalThis.KAMERA31 = {\n' + ''.join(f"  '{k}': '{m}',\n" for k, m in plan.items()) + '};\n')
print(K, len(plan), 'von', len(A), 'geaendert; offen:', [a['key'] for i, a in enumerate(A) if (i and N[i] == N[i-1]) or N[i] in ('Rueckwaerts', 'steht', 'Schwenk', 'Zoom')])
