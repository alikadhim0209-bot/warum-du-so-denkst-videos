"""Leise Woerter gegen Geraeusche nach vorn holen: python3 film/hp-heben.py <ordner mit plan.json+spur_*.wav (gleiche Laenge wie mix)> <mix.wav> <schreck.txt> <neu.wav>
Nur an Woertern unter 4 dB Abstand: Stimme bis +5 dB, alles andere bis -6 dB, weich ein und aus. Schreckmomente bleiben unberuehrt."""
import sys, json, glob, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
B, W, T, Z = sys.argv[1:5]; p = json.load(open(B + '/plan.json')); m, sr = sf.read(W, dtype='float32', always_2d=True); SCH = [float(x) for x in open(T).read().split()]
s = np.zeros_like(m); V = int(.002*sr)
for f in glob.glob(B + '/spur_*.wav'):
    x = sf.read(f, dtype='float32', always_2d=True)[0]; n = min(len(x), len(m) - V); s[V:V + n] += x[:n] if x.shape[1] == m.shape[1] else x[:n, :1]
sos = butter(4, [300, 4000], 'band', fs=sr, output='sos'); M = sosfiltfilt(sos, m.mean(1)); D = sosfiltfilt(sos, s.mean(1)); hub = np.zeros(len(m)); tief = np.zeros(len(m)); G = []; WL = []
for z in p['zeilen'].values():
    for w in z.get('w') or []:
        a, b = int(w['a']*sr) + V, int(w['b']*sr) + V; d, x = D[a:b], M[a:b]; g = float(d @ x)/(float(d @ d) + 1e-9); r = x - g*d; q = 10*np.log10((g*g*float(d @ d) + 1e-9)/(float(r @ r) + 1e-9)); WL.append((w, a, b, q, g)); G.append(g) if q > 10 else None
g = float(np.median(G)); print('Pegel der Stimme im Mix', round(g, 3), len(G)); n = 0
for w, a, b, q, gl in WL:
    if q >= 4 or not .6*g < gl < 1.7*g or any(w['a'] - .5 < t < w['b'] + .25 for t in SCH): continue
    d = min(11, 4 - q); f = int(.05*sr); e = np.concatenate([np.linspace(0, 1, f), np.ones(b - a), np.linspace(1, 0, f)]); i = a - f; e = e[max(0, -i):]; i = max(0, i); e = e[:len(m) - i]; n += 1; vor = any(0 < t - w['a'] < 20 for t in SCH)   # kurz vor einem Schreck nur leiser machen, nie lauter
    if not vor: hub[i:i + len(e)] = np.maximum(hub[i:i + len(e)], e*min(5, d*.5)); tief[i:i + len(e)] = np.maximum(tief[i:i + len(e)], e*min(6, d*.6))
st = g*s; o = (m - st)*(10**(-tief/20))[:, None] + st*(10**(hub/20))[:, None]
sp = np.abs(o).max(1); alt = np.abs(m).max(); from scipy.ndimage import maximum_filter1d, uniform_filter1d; k = np.minimum(1, alt/np.maximum(maximum_filter1d(sp, 2*int(.012*sr) + 1), 1e-9)); k = uniform_filter1d(k, int(.010*sr)); o *= k[:, None]; print(n, 'Woerter gehoben, Spitze', round(20*np.log10(np.abs(o).max()), 2)); sf.write(Z, o, sr, subtype='PCM_24')
