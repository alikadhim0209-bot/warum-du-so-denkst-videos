"""Hoert man das Herzrasen auf dem Handy? python3 film/herzpruefe-entweder.py <build> [ton]: ueber 250 Hz jeder Schlag gegen die Pausen dazwischen, ohne Sprache."""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
B = sys.argv[1]; x, sr = sf.read(sys.argv[2] if len(sys.argv) > 2 else B + '/mix.wav'); x = sosfilt(butter(4, 250, 'hp', fs=sr, output='sos'), x.mean(1)); h = sr // 100
e = 10*np.log10(np.array([np.mean(x[i:i + 2*h]**2) for i in range(0, len(x) - 2*h, h)]) + 1e-10); T = json.load(open(B + '/herzschlaege.json')); W = [(w['a'], w['b']) for z in json.load(open(B + '/plan.json'))['zeilen'].values() for w in (z.get('w') or [])]; G = {}
for t, n in zip(T, T[1:]):
    d = n - t
    if d > 1 or any(a - .12 < n and b + .2 > t for a, b in W): continue
    i = int(t*100); s = e[max(0, i - 3):i + 8].max(); r = np.median(np.r_[e[i + int(d*56):i + int(d*92)]]); G.setdefault(int(t // 10) * 10, []).append(s - r)
alle = [q for g in G.values() for q in g]
for z, g in G.items(): print(f'{z:4d} s  {len(g):3d} Schlaege  Mitte +{np.median(g):.1f} dB  kleinster +{min(g):.1f} dB', '' if np.median(g) >= 8 else 'ZU LEISE')
print(f'{len(alle)} Schlaege ohne Sprache, Mitte +{np.median(alle):.1f} dB, davon ueber 8 dB: {100*np.mean(np.array(alle) >= 8):.0f} %')
