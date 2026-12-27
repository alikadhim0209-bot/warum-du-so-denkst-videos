"""Hoert man das Herzrasen auf dem Handy? (Regel vom 27.12.)   python3 film/herzpruefe.py <video oder wav> <herz.json: Zeiten der Schlaege> [plan.json: Sprache]
Filtert ab 250 Hz und misst jeden Schlag gegen den Rest davor und danach. Ausserhalb der Sprache muessen die Schlaege im Mittel mindestens 8 dB darueber liegen."""
import json, subprocess, sys, numpy as np
f, h = sys.argv[1:3]; S = json.load(open(h)); R = [(z['a'], z['b']) for z in json.load(open(sys.argv[3]))['zeilen'].values() if z.get('w')] if len(sys.argv) > 3 else []
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', 'highpass=f=250,highpass=f=250', '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
m = 480; e = np.convolve((x[:len(x)//m*m].reshape(-1, m)**2).mean(1), np.ones(3)/3, 'same'); L = 10*np.log10(e + 1e-10); G = []
for i, t in enumerate(S):
    n = S[i + 1] if i + 1 < len(S) and S[i + 1] - t < 1.2 else t + .5; a, b = int(t*100), int(n*100); s = L[a - 4:a + min(30, int((b - a)*.6))].max(); r = np.median(np.sort(L[a:b - 4])[:max(4, (b - a)//3)]); G.append((t, n - t, s, s - r, any(p - .1 < t < q + .1 for p, q in R)))
fehl = 0; i = 0
while i < len(G):
    j = i
    while j + 1 < len(G) and G[j + 1][0] - G[j][0] < 1.2 and G[j + 1][4] == G[i][4] and G[j + 1][0] - G[i][0] < 6: j += 1
    q = G[i:j + 1]; d = [g[3] for g in q]; ok = sum(v >= 8 for v in d); gut = np.median(d) >= 8 and ok >= .8*len(d); fehl += not gut and not q[0][4]
    print(f"{q[0][0]:6.1f} bis {q[-1][0]:6.1f} s  {len(q):2d} Schlaege, {60/np.median([g[1] for g in q]):3.0f} je Minute, Schlag {np.median([g[2] for g in q]):5.1f} dB, Abstand Mitte {np.median(d):4.1f} dB, kleinster {min(d):4.1f}, {ok} von {len(d)} ab 8 dB  {'(Sprache)' if q[0][4] else 'gut' if gut else 'ZU SCHWACH'}"); i = j + 1
print('bestanden' if not fehl else f'{fehl} FEHLER'); sys.exit(fehl > 0)
