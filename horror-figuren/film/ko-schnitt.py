"""Kuerzt „Kopfueber“ am fertigen Material: python3 ko-schnitt.py <build>  -> <build>/s/ (Bilder als Verweise, mix.wav, fx.wav, plan/herz/ereignisse verschoben)
Zwei Stellen: 6,73-8,23 s (stummer Tanz) und 30,47-31,47 s (Wagen von oben). Ton gleich lang gekuerzt, weich ueberblendet; dort liegt nur der tiefe Klangteppich."""
import sys, os, json, numpy as np, soundfile as sf
B = sys.argv[1]; Z = B + '/s'; FPS = 30; WEG = [(202, 247), (914, 944)]; UB = [.12, .22]
os.makedirs(Z + '/bilder', exist_ok=True); [os.remove(f'{Z}/bilder/{f}') for f in os.listdir(Z + '/bilder')]
da = sorted(f for f in os.listdir(B + '/bilder') if f.endswith('.jpg')); j = 0
for f in da:
    i = int(f[:5])
    if any(a <= i < b for a, b in WEG): continue
    os.symlink(f'{B}/bilder/{f}', f'{Z}/bilder/{j:05d}.jpg'); j += 1
print('Bilder', len(da), '->', j)
for n in ('mix', 'fx'):
    x, SR = sf.read(f'{B}/{n}.wav', always_2d=True)
    if n == 'mix':   # leiser Raumton in der letzten Stille, damit sie nie ganz tot ist (Regel 85): 0,7 s aus der Stille vor dem ersten Schreck
        r = x[round(66.3*SR):round(67.0*SR)].copy(); f = np.minimum(1, np.minimum(np.arange(len(r)), np.arange(len(r))[::-1])/(.09*SR))[:, None]; o = round(121.80*SR); x[o:o + len(r)] += .9*r*f
    for (a, b), u in list(zip(WEG, UB))[::-1]:
        i, k, m = round(a/FPS*SR), round(b/FPS*SR), int(u*SR); q = np.linspace(0, 1, m)[:, None]
        x = np.concatenate([x[:i - m], x[i - m:i]*np.cos(q*np.pi/2)**(1 if u > .2 else 1) + x[k - m:k]*np.sin(q*np.pi/2), x[k:]])
    sf.write(f'{Z}/{n}.wav', x, SR, subtype='FLOAT' if n == 'fx' else 'PCM_16'); print(n, round(len(x)/SR, 3), 's')
def neu(t):
    w = 0
    for a, b in WEG: w += min(max(t - a/FPS, 0), (b - a)/FPS)
    return round(t - w, 4)
def dr(o, k=None):
    if isinstance(o, dict): return {q: dr(v, q) for q, v in o.items()}
    if isinstance(o, list): return [dr(v, k) for v in o]
    return o
P = json.load(open(B + '/plan.json'))
for z in P['zeilen'].values():
    z['a'], z['b'] = neu(z['a']), neu(z['b'])
    for w in z.get('w', []): w['a'], w['b'] = neu(w['a']), neu(w['b']); w['p'] = [[p[0], neu(p[1]), neu(p[2]), *p[3:]] for p in w.get('p', [])]
P['ende'], P['dauer'] = neu(P['ende']), neu(P['dauer']); json.dump(P, open(Z + '/plan.json', 'w'))
H = json.load(open(B + '/herz.json')); print('herz', type(H).__name__, str(H)[:160])
def zahl(o): return neu(o) if isinstance(o, (int, float)) else [zahl(v) for v in o] if isinstance(o, list) else {k: zahl(v) for k, v in o.items()} if isinstance(o, dict) else o
json.dump(zahl(H), open(Z + '/herz.json', 'w'))
E = json.load(open(B + '/ereignisse.json')); print('ereignisse', [e for e in E if 6 < e[0] < 9 or 29 < e[0] < 32.5]); weg = lambda t: any(a/FPS <= t < b/FPS for a, b in WEG); json.dump([[neu(e[0]), *e[1:]] for e in E if not weg(e[0])], open(Z + '/ereignisse.json', 'w'))
