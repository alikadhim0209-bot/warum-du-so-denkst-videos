"""Jedes Wort am fertigen Ton nachmessen: python3 film/hp-worte.py <build> <fertig.wav>
Meldet Woerter, die im Film kaum gegen Geraeusche stehen, und Zeilen, deren Rand hart abgeschnitten wirkt."""
import sys, json, glob, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, fftconvolve
B, W = sys.argv[1:3]; p = json.load(open(B + '/plan.json')); m, sr = sf.read(W, dtype='float32'); m = m.mean(1) if m.ndim > 1 else m
fs = [f for f in glob.glob(B + '/spur_*.wav')]; st = {f.split('spur_')[1][:-4]: sf.read(f, dtype='float32') for f in fs}; N = min([len(m)] + [len(x[0]) for x in st.values()]); s = sum((x[0].mean(1) if x[0].ndim > 1 else x[0])[:N] for x in st.values()); assert all(x[1] == sr for x in st.values())
sos = butter(4, [300, 4000], 'band', fs=sr, output='sos'); M = sosfiltfilt(sos, m[:N]); D = sosfiltfilt(sos, s); db = lambda x: 10 * np.log10(float(np.mean(x ** 2)) + 1e-12); n = f = 0; LA = []
for k, z in p['zeilen'].items():
    for w in z.get('w') or []:
        a, b = int(w['a'] * sr), int(w['b'] * sr); d, x = D[a:b], M[a:b]; n += 1; V = int(.06 * sr)
        if b + V > N or len(d) < 100: continue
        c = np.correlate(M[a - V:b + V], d, 'valid') if len(d) < 3000 else fftconvolve(M[a - V:b + V], d[::-1], 'valid'); L = int(np.argmax(np.abs(c))) - V; x = M[a + L:b + L]; LA.append(L / sr * 1000)
        g = float(d @ x) / (float(d @ d) + 1e-9); r = x - g * d; q = 10 * np.log10((g * g * float(d @ d) + 1e-9) / (float(r @ r) + 1e-9))
        if q < 3 or db(d) < -48: f += 1; print(f"{w['a']:7.2f} {k:5} {w['t']:16} Sprache gegen Rest {q:5.1f} dB, Pegel {db(d):5.1f}")
    a, b = int(z['a'] * sr), int(z['b'] * sr); pk = max(db(D[i:i + 960]) for i in range(a, max(a + 1, min(b, N - 960)), 960)); e = [db(D[max(0, a - 240):a + 240]) - pk, db(D[max(0, min(b, N) - 240):min(b, N) + 240]) - pk]
    for v, t in zip(e, ('Anfang', 'Ende')):
        if v > -14: print(f"{z['a']:7.2f} {k:5} {t} laut an der Kante: {v:.1f} dB")
print('Versatz ms', np.percentile(LA, [5, 50, 95]).round(1)); print(n, 'Woerter,', f, 'gemeldet')
