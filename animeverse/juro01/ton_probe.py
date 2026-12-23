# Erzeugt den Probe-Ton (Wind, Stimmgabel-Schlag, Leinenglöckchen) komplett aus Code: python3 ton_probe.py aus.wav
import sys, wave, numpy as np
sr, D = 48000, 6.6; n = int(sr * D); t = np.arange(n) / sr; r = np.random.default_rng(3)
def tief(x, k): f = np.fft.rfft(x); q = np.fft.rfftfreq(n, 1 / sr); return np.fft.irfft(f / (1 + (q / k) ** 2), n)
w = tief(r.normal(size=n), 420); w /= abs(w).max(); y = w * .10 * (1 + .5 * np.sin(t * 1.9)) 
def ton(t0, fs, a, ab): 
    s = np.clip(t - t0, 0, None); return (t >= t0) * a * sum(g * np.sin(2 * np.pi * f * s) * np.exp(-s * ab * (1 + i * .55)) for i, (f, g) in enumerate(fs)) * np.minimum(1, s * 900)
y += ton(2.0, [(146.8, .9), (293.7, .7), (440.6, .32), (917, .22), (1640, .12)], .42, .75)
s = np.clip(t - 2, 0, None); y += (t >= 2) * tief(r.normal(size=n), 900) * np.exp(-s * 38) * 3.2
for i in range(9): y += ton(2.15 + i * .24, [(1870 + 140 * (i % 4), .6), (4100 + 210 * (i % 3), .3)], .055 * .88 ** i, 5)
y *= np.minimum(1, (D - t) / .12); y = y / abs(y).max() * .7
with wave.open(sys.argv[1], 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes((y * 32767).astype('<i2').tobytes())
