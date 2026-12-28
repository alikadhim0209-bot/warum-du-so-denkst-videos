"""Wer lacht wann: eine Liste fuer Mund und Ton zugleich.  NEU=<ordner mit lacht_*.wav> python3 film/lacht-klang.py <build>
-> <build>/lacher/<name>.wav (48 kHz mono, fertig geschnitten und gestimmt), web/lacht-huelle.json (Lautstaerke je 1/60 s: daraus gehen die Muender auf)"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); B = sys.argv[1]; NEU = os.environ['NEU']; P = json.load(open(B + '/plan.json'))['zeilen']; SR = 48000; os.makedirs(B + '/lacher', exist_ok=True)
a = lambda k, d=0: P[k]['a'] + d; w = lambda k, i, d=0: P[k]['w'][i]['a'] + d; e = lambda k, d=0: P[k]['b'] + d
# Name: [(Beginn im Film, Aufnahme, von, bis, Tonhoehe)]
L = {
  'frau1': [(a('lach1', -.30), 'frau', .72, 2.62, 1.0)],
  'petri': [(w('E2', 7, -.02), 'alt', .62, 1.80, .94), (w('E2', 10, .05), 'alt', 3.95, 6.98, .94)],
  'lene': [(w('L0', 8, .36), 'frau', .78, 3.90, 1.26), (a('E4', 1.95), 'frau', .78, 4.4, 1.26)],
  'zweit': [(w('E7', 11, .02), 'frau', .72, 1.62, .84), (w('E7', 12, .06), 'frau', 1.75, 2.62, .84), (a('zweit', .12), 'frau', 2.86, 4.75, .80)],
  'spion': [(a('E8', 2.0), 'frau', .72, 1.62, .84), (a('spion', -.35), 'frau', 2.0, 4.0, .84)],
  'du': [(a('E11', .95), 'weint', .60, 2.25, 1.0), (a('D1', .55), 'weint', 3.10, 5.98, 1.0), (a('D1', 3.45), 'weint', .60, 1.9, .96)],
  'linie': [(a('linie', 1.08), 'frau', 3.0, 4.6, .74)],
  'ende': [(a('ende', .10), 'frau', 3.05, 4.9, .78)],
}
def q(n): x = sf.read(f'{NEU}/lacht_{n}.wav')[0]; return x/np.abs(x).max()
def hoch(x, f):
    if f == 1: return x
    sf.write('/tmp/lh.wav', x, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/lh.wav', '-af', f'rubberband=pitch={f}:formant=shifted', '/tmp/lh2.wav'], check=True); return sf.read('/tmp/lh2.wav')[0]
out = {}
for n, S in L.items():
    t0 = min(s[0] for s in S); t1 = max(s[0] + s[3] - s[2] for s in S) + .1; y = np.zeros(int((t1 - t0)*SR) + SR)
    for t, d, v, b, f in S: x = hoch(q(d)[int(v*SR):int(b*SR)], f); m = int(.02*SR); x[:m] *= np.linspace(0, 1, m); m = int(.10*SR); x[-m:] *= np.linspace(1, 0, m); x = x/np.abs(x).max(); i = int((t - t0)*SR); y[i:i+len(x)] += x
    y = y[:int((t1 - t0)*SR)]; sf.write(f'{B}/lacher/{n}.wav', y, SR)
    h = SR//60; r = np.array([np.sqrt((y[max(0, i-h):i+h]**2).mean()) for i in range(0, len(y), h)]); r = r/np.percentile(r, 95); r = np.clip((r - .10)/.72, 0, 1)**.6
    g = r.copy()   # Mund geht schnell auf, faellt weicher zu
    for i in range(1, len(g)): g[i] = max(r[i], g[i-1]*.86)
    out[n] = dict(t0=round(t0, 3), w=[round(float(x), 2) for x in g])
json.dump(out, open(os.path.join(H, '../web/lacht-huelle.json'), 'w'), separators=(',', ':')); print({n: (round(o['t0'], 2), round(o['t0'] + len(o['w'])/60, 2)) for n, o in out.items()})
