# Probe-Ton aus Code (Wind, Glöckchen im Takt des Schwungs, wird leiser wie im Bild): python3 ton_probe.py aus.wav
import sys, wave, numpy as np
sr, D = 48000, 5.0; n = int(sr * D); t = np.arange(n) / sr; r = np.random.default_rng(5)
q = np.fft.rfftfreq(n, 1 / sr); w = np.fft.irfft(np.fft.rfft(r.normal(size=n)) / (1 + (q / 380) ** 2), n)
y = w / abs(w).max() * .09 * (1 + .5 * np.sin(t * 1.7))
g = lambda a: min(1, max(0, a)) ** 2 * (3 - 2 * min(1, max(0, a)))
k = 0
while (T := (np.pi / 2 + k * np.pi) / 9.4) < D:
    s = np.clip(t - T, 0, None); a = .2 * (1 - .85 * g((T - 2.3) / 1.2)) * (1 if k % 2 else .8); k += 1
    y += (t >= T) * a * np.minimum(1, s * 1500) * sum(v * np.sin(2 * np.pi * f * s) * np.exp(-s * d) for f, v, d in [(1480, .7, 3.2), (2965, .45, 5), (4420, .25, 8), (6110, .12, 12)])
y *= np.minimum(1, (D - t) / .1) * np.minimum(1, t / .02); y = y / abs(y).max() * .6
with wave.open(sys.argv[1], 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes((y * 32767).astype('<i2').tobytes())
