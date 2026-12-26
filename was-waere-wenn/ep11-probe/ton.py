#!/usr/bin/env python3
"""Bewegungsprobe: Saetze der Hoerprobe (Ben) auf die Zeitleiste legen -> build/ep11-probe/voice.wav + timeline.json
python3 ep11-probe/ton.py <hoerprobe.mp3> <worte.json>"""
import sys, os, json, subprocess, numpy as np
from scipy.io import wavfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = R + '/build/ep11-probe'; os.makedirs(B, exist_ok=True); SR = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
W = json.load(open(sys.argv[2])); TOTAL = 14.6; Y = np.zeros(int(TOTAL * SR), np.float32); L = []
for n, (a, b, t0) in enumerate([(.02, 3.12, 3.35), (12.14, 15.07, 7.0), (8.62, 11.9, 10.45)], 1):
    q = x[int(a * SR):int(b * SR)].copy(); f = int(.02 * SR); q[:f] *= np.linspace(0, 1, f); q[-f:] *= np.linspace(1, 0, f); i = int(t0 * SR); Y[i:i + len(q)] += q
    h = SR // 60; m = len(q) // h; e = np.sqrt((q[:m * h].reshape(m, h) ** 2).mean(1)); e = np.clip(e / (np.percentile(e[e > .004], 92) + 1e-6), 0, 1); e = np.convolve(e, [.25, .5, .25], 'same')
    ws = [[w, round(p - a + t0, 3), round(r - a + t0, 3)] for w, p, r in W if a <= p < b and not w.startswith('[') and not w.endswith(']') and not w.endswith(',') or (a <= p < b and w in ('Festhalten,', 'Bart,'))]
    L.append(dict(id=f'probe.{n}', ch='probe', n=n, sp='DU', text=' '.join(w[0] for w in ws), pause=0, t0=t0, t1=round(t0 + b - a, 3), words=ws, env=[round(float(v), 2) for v in e]))
wavfile.write(B + '/voice.wav', SR, (np.clip(Y * .9 / max(.01, np.abs(Y).max()), -1, 1) * 32767).astype(np.int16)); json.dump(dict(total=TOTAL, fps_env=60, lines=L), open(B + '/timeline.json', 'w'), ensure_ascii=False)
for l in L: print(l['t0'], l['t1'], l['words'])
