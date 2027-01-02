"""kamera31.py KURZ [--alles]: prueft Regel 31 (Kamera nie still, nur 12 Bewegungen). Rechnet kein Bild, je Film rund 1 Minute.
Liest arbeit/KURZ/src. Gibt je Einstellung: Beginn, Dauer, Bewegung, Groesse (1 = eine Bildbreite Verschiebung des Motivs oder Hintergrunds), Fehler."""
import subprocess, json, sys, os, math
import numpy as np
K = sys.argv[1]; alles = '--alles' in sys.argv
Z = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = f'{Z}/arbeit/{K}/src'
quer = '"quer": 1' in open(f'{S}/{K}.text.json').read() or '"quer":1' in open(f'{S}/{K}.text.json').read()
d = 1 / 15
r = subprocess.run(['node', 'protokoll.js', K, '0', '9999', str(d)], cwd=S, capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=900)
if r.stderr.strip(): print(r.stderr[-500:])
L = [json.loads(z) for z in r.stdout.splitlines() if z.startswith('[')]
E = [z for z in L if z[1] == 'ERR']
for z in E[:3]: print('FEHLER', z)
L = [z for z in L if z[1] != 'ERR']; P = [np.array(z[3], float) for z in L]; B = [np.array(z[4], float) for z in L]
def wink(a, b): return math.degrees(math.acos(max(-1, min(1, float(a @ b)))))
grenze = [0]
for i in range(1, len(L)):
    neu = L[i][1] != L[i-1][1] or L[i][8] != L[i-1][8]
    if not neu and i > 1 and i < len(L) - 1:
        w = np.linalg.norm(P[i] - P[i-1]); u = max(np.linalg.norm(P[i-1] - P[i-2]), np.linalg.norm(P[i+1] - P[i])); D = L[i][9] or 4
        neu = (w > 0.12 * D and w > 4 * u + .05) or (wink(B[i], B[i-1]) > 9 and wink(B[i], B[i-1]) > 4 * max(wink(B[i-1], B[i-2]), wink(B[i+1], B[i])) + 2)
    if neu: grenze.append(i)
grenze.append(len(L)); A = []
for s, e in zip(grenze[:-1], grenze[1:]):
    if e - s < 2: continue
    b = B[s]; h = np.array([0, 1., 0]); re = np.cross(b, h); re /= np.linalg.norm(re) + 1e-9
    D = float(np.median([L[i][9] or 4 for i in range(s, e)])); W = 2 * math.tan(math.radians(L[s][6 - 1]) / 2) * ((16 / 9) if quer else 9 / 16)
    def teile(i, j):
        w = P[j] - P[i]; f0 = B[i]; r0 = np.cross(f0, h); r0 /= np.linalg.norm(r0) + 1e-9
        yaw = math.atan2(float(B[j] @ r0), float(B[j] @ f0)); pit = math.asin(max(-1, min(1, B[j][1]))) - math.asin(max(-1, min(1, B[i][1])))
        flach = np.array([f0[0], 0, f0[2]]); flach /= np.linalg.norm(flach) + 1e-9
        return np.array([float(w @ flach) / D, float(w @ r0) / D, w[1] / D, yaw, pit, math.log(math.tan(math.radians(L[i][5]) / 2) / math.tan(math.radians(L[j][5]) / 2))])
    G = teile(s, e - 1); T = [teile(i, i + 1) for i in range(s, e - 1)]
    tempo = [(abs(x[0]) * .5 + math.hypot(x[1], x[2]) + math.hypot(x[3], x[4])) / W / d for x in T]
    dau = (e - s) * d; f, q, v, y, p, zo = G; dreh = math.hypot(y, p); weg = math.sqrt(f*f + q*q + v*v)
    gesamt = (abs(f) * .5 + math.hypot(q, v) + dreh) / W
    still = float(np.mean([x < .012 for x in tempo]))
    hoehe = P[e-1][1]; faehrt = sum(np.linalg.norm(P[i+1] - P[i]) for i in range(s, e - 1)) / D
    kopf = [np.array(z) for z in []]
    fehler = []
    bogen = abs(y) > .5 * abs(q) and abs(q) > .04 and y * q < 0
    if abs(y) > math.radians(300): name = '360 Arc'
    elif weg < .035 and dreh < .02 and abs(zo) < .03: name = 'steht'
    elif weg < .5 * dreh and abs(p) > abs(y): name = 'Tilt'
    elif weg < .5 * dreh: name = 'Schwenk'
    elif abs(zo) > .06 and weg < abs(zo) * .6: name = 'Zoom'
    elif P[s][1] > 8 and hoehe > 5 and weg > .1: name = 'Drone'
    elif -v > .7 * max(abs(f), abs(q)): name = 'Crane Down'
    elif v > .7 * max(abs(f), abs(q)): name = 'Vertical Arc'
    elif f < 0 and (bogen or abs(y) > math.radians(5.5) and y * q < 0): name = 'Backward Orbit'
    elif f < 0 and -f > .8 * abs(q): name = 'Rueckwaerts'
    elif abs(q) > f: name = 'Side Tracking'
    else: name = 'FPV' if weg / dau > 1.1 else 'Dolly In'
    if '/ich' in L[s][10] and weg > .015: name = 'POV'
    if name in ('steht', 'Schwenk', 'Zoom'): fehler.append(name)
    if name != 'steht' and still > .3: fehler.append(f'steht {still*100:.0f}% der Zeit')
    if faehrt > 2.2 * weg + .15 and name != '360 Arc': fehler.append('Richtungswechsel')
    k0 = L[s][6][0][0] if L[s][6] else 0; k1 = L[e-1][6][0][0] if L[e-1][6] else 0
    if name == 'Rueckwaerts' and weg > .15 and k0 and k1 / k0 > .88: name = 'Backward Tracking'
    if name == 'Rueckwaerts': fehler.append('nur rueckwaerts')
    A.append(dict(key=L[s][10], t=round(L[s][0], 2), d=round(dau, 2), sz=L[s][1], name=name, g=round(gesamt, 2), f=round(f, 2), q=round(q, 2), v=round(v, 2), y=round(math.degrees(y)), p=round(math.degrees(p)), zo=round(zo, 2), fehler=fehler))
for a, b in zip(A, A[1:]):
    if a['name'] == b['name'] != 'POV' and b['d'] > .5: b['fehler'].append('wie davor')
json.dump(A, open(f'{Z}/arbeit/{K}/kamera31.json', 'w'))
from collections import Counter
print(K, len(A), 'Einstellungen', dict(Counter(a['name'] for a in A)), '| Fehler', dict(Counter(f.split()[0] if f.startswith('steht') else f for a in A for f in a['fehler'])), '| ERR', len(E))
if alles or '--liste' in sys.argv:
    for a in A:
        if alles or a['fehler']: print(f"{a['t']:6.2f} {a['d']:5.2f}s {str(a['sz'])[:10]:10s} {a['name']:14s} g{a['g']:.2f} vor{a['f']:+.2f} seit{a['q']:+.2f} hoch{a['v']:+.2f} dreh{a['y']:+d} kipp{a['p']:+d} zoom{a['zo']:+.2f} {', '.join(a['fehler'])}")
