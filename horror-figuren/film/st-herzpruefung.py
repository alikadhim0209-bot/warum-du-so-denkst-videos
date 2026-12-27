"""Hoert man das Herz auf dem Handy? Filtert unter 250 Hz weg und misst jeden gesetzten Schlag gegen die Pause davor und danach.
python3 film/st-herzpruefung.py <film oder wav> <herz.json> <plan.json> <versatz in s>"""
import sys, json, subprocess, numpy as np
f, h, p, o = sys.argv[1], json.load(open(sys.argv[2])), json.load(open(sys.argv[3])), float(sys.argv[4]); SR = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', 'highpass=f=250,highpass=f=250', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
q = SR//50; E = (x[:len(x)//q*q].reshape(-1, q)**2).mean(1); lv = lambda a, b: E[int((a - o)*50):max(int((a - o)*50) + 1, int((b - o)*50))]; db = lambda v: 10*np.log10(v + 1e-10)
W = [(w['a'], w['b']) for z in p['zeilen'].values() for w in z.get('w', [])]; st = lambda a, b: any(u < b + .08 and v > a - .08 for u, v in W)
G, k = [], 0
for i, (u, v, e) in enumerate(h):
    if i == 0 or e != h[i-1][2]: G.append([])
    G[-1].append((u, v))
for g in G:
    r = []
    for (u, v), (u2, _) in zip(g, g[1:] + [(g[-1][0] + .5, 0)]):
        s = db(max(lv(u - .04, u + .06).max(), lv(v - .04, v + .06).max())); pa = db(np.median(lv(v + .13, max(v + .19, u2 - .07)))); r.append((u, s, s - pa, st(u - .05, u2 - .05)))
    fr = [q for q in r if not q[3]]; al = [q[2] for q in r]
    print(f"{g[0][0]-o:6.1f}-{g[-1][1]-o:6.1f} s | {len(r):2d} Doppelschlaege, {60/np.median(np.diff([q[0] for q in r])):.0f} je Minute | ohne Stimme {len(fr)}: Abstand kleinster {min([q[2] for q in fr] or [0]):.0f}, mittlerer {np.median([q[2] for q in fr] or [0]):.0f} dB, unter 8 dB: {[round(q[0]-o, 1) for q in fr if q[2] < 8]} | Pegel {db(np.mean([10**(q[1]/10) for q in r])):.0f} dB | mit Stimme mittlerer {np.median([q[2] for q in r if q[3]] or [0]):.0f} dB")
