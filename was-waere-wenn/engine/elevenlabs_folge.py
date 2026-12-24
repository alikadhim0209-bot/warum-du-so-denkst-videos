#!/usr/bin/env python3
"""ElevenLabs-Aufnahmen (ein Take je Kapitel bzw. Figur) -> build/<ep>/voice.wav + timeline.json
Aufruf: python3 engine/elevenlabs_folge.py ep03-nein-verboten
Liest audio/elevenlabs/stimmen/<ep>/<N_kapitel|FIGUR>.mp3 und worte.json ({take: [[wort, von, bis], ...]},
[Regie] und [pause] werden uebersprungen). Natuerliches Tempo, Pausen aus dem Skript.
ALLE wird als Chor aus den Zusatzrufen am Ende der Figuren-Takes gemischt.
"""
import sys, os, re, json, subprocess
import numpy as np
from scipy.io import wavfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP = sys.argv[1]
TK, OUT = os.path.join(ROOT, 'audio/elevenlabs/stimmen', EP), os.path.join(ROOT, 'build', EP)
os.makedirs(OUT, exist_ok=True)
SR, FPS = 48000, 60
HOCH = {'LOTTE': 1.06}
W = json.load(open(TK + '/worte.json'))
nz = lambda s: re.sub('[^a-zäöüß0-9]', '', s.lower())


def parse():
    ch, out, n = None, [], 0
    for ln in open(os.path.join(ROOT, EP, 'script.txt'), encoding='utf8'):
        ln = ln.strip()
        if ln.startswith('## '):
            ch, n = ln[3:].split()[-1], 0
        elif ln and ln[0] != '#':
            m = re.match(r'([A-Z]+): (.*?)(?:\s*\[p([\d.]+)\])?$', ln); n += 1
            out.append(dict(id='%s.%d' % (ch, n), ch=ch, n=n, sp=m[1], text=m[2], pause=float(m[3] or 0)))
    return out


AU = {}
def audio(k):
    if k not in AU:
        f = ['-af', 'rubberband=pitch=%g' % HOCH[k]] if k in HOCH else []
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', '%s/%s.mp3' % (TK, k), *f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
        AU[k] = np.frombuffer(r.stdout, np.float32).copy()
    return AU[k]


def ruhig(x, a, b):
    """leiseste Stelle zwischen a und b (s), 30-ms-Fenster"""
    a = max(0, a)
    if b - a < .02: return (a + b) / 2
    y = x[int(a * SR):int(b * SR)] ** 2; h = 240
    e = np.convolve(y[:len(y) // h * h].reshape(-1, h).mean(1), np.ones(6) / 6, 'same')
    m = np.where(e <= max(e.min() * 1.5, 1e-9))[0]
    return a + (m[len(m) // 2] + .5) * h / SR


def putz(x, w):
    lv = np.abs(x); idx = np.where(lv > max(.006, lv.max() * .02))[0]
    a, b = max(0, idx[0] - int(.03 * SR)), min(len(x), idx[-1] + int(.09 * SR)); x = x[a:b].copy()
    act = np.abs(x)[np.abs(x) > .01]; x *= .11 / max(1e-4, np.sqrt((act ** 2).mean()))
    n = int(.008 * SR); x[:n] *= np.linspace(0, 1, n); n = int(.04 * SR); x[-n:] *= np.linspace(1, 0, n)
    d = len(x) / SR
    return x, [[q, min(d, max(0, p - a / SR)), min(d, max(.02, r - a / SR))] for q, p, r in w]


L = parse(); POS = {}; RUF = {'Ja!': [], 'Nein!': []}
tokens = {k: [w for w in v if not re.match(r'^\[|.*\]$', w[0])] for k, v in W.items()}
# mehrwortige Regie-Tags: alles zwischen [ und ] entfernen
for k, v in W.items():
    o, drin = [], False
    for w in v:
        if w[0].startswith('['): drin = True
        if not drin: o.append(w)
        if w[0].endswith(']'): drin = False
    tokens[k] = o
def nimm(k, i, n):
    T = tokens[k]; x = audio(k); w = T[i:i + n]
    a = ruhig(x, T[i - 1][2] - .05, w[0][1] + .03) if i else max(0, w[0][1] - .06)
    b = ruhig(x, w[-1][2] - .05, T[i + n][1] + .03) if i + n < len(T) else len(x) / SR
    return putz(x[int(a * SR):int(b * SR)], [[q, p - a, r - a] for q, p, r in w])

for l in L:
    if l['sp'] == 'ALLE': continue
    k = l['sp'] if l['sp'] != 'N' else 'N_' + ('zahnarzt' if l['ch'] == 'schule' else l['ch'])
    i = POS.get(k, 0); w = l['text'].split(); got = tokens[k][i:i + len(w)]
    if [nz(q) for q in w] != [nz(q[0]) for q in got]: print('ABWEICHUNG', l['id'], l['text'], '|', ' '.join(q[0] for q in got))
    l['x'], l['w'] = nimm(k, i, len(w)); l['w'] = [[q, *r[1:]] for q, r in zip(w, l['w'])]
    POS[k] = i + len(w)
for k, T in tokens.items():
    for i in range(POS.get(k, 0), len(T)):
        if T[i][0] in RUF: RUF[T[i][0]].append(nimm(k, i, 1)[0])
print({k: len(v) for k, v in RUF.items()})

def chor(ruf, seed):
    r = np.random.default_rng(seed); y = np.zeros(int(1.5 * SR))
    for v in RUF[ruf]:
        for j in range(3):
            f = 1 if j == 0 else r.uniform(.9, 1.12)
            z = np.interp(np.arange(0, len(v) - 1, f), np.arange(len(v)), v)
            o = int((r.uniform(.0, .05) if j == 0 else r.uniform(.02, .13)) * SR); z = z[:len(y) - o]
            y[o:o + len(z)] += z * (1 if j == 0 else .5)
    return putz((y / np.abs(y).max() * .8).astype(np.float32), [[ruf, .05, .6]])

t, prev, track, s = .35, None, [], 0
for l in L:
    if l['sp'] == 'ALLE': s += 1; l['x'], l['w'] = chor(l['text'], s)
    x = l.pop('x')
    if prev: t += .16 + (.42 if prev['ch'] != l['ch'] else 0) + (.06 if prev['sp'] != l['sp'] else 0)
    l['t0'], l['t1'] = round(t, 3), round(t + len(x) / SR, 3)
    l['words'] = [[q, round(t + a, 3), round(t + b, 3)] for q, a, b in l.pop('w')]
    hop = SR // FPS; m = len(x) // hop; e = np.sqrt((x[:m * hop].reshape(m, hop) ** 2).mean(1))
    e = np.clip((e / (np.percentile(e, 92) + 1e-6)) ** .8, 0, 1); e = np.convolve(e, [.25, .5, .25], 'same')
    l['env'] = [round(float(q), 2) for q in e]
    track.append((l['t0'], x)); t = l['t1'] + l['pause']; prev = l
total = t + .8; y = np.zeros(int(total * SR) + SR, np.float32)
for t0, x in track:
    i = int(t0 * SR); y[i:i + len(x)] += x
wavfile.write(OUT + '/voice.wav', SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
J = json.dumps(dict(total=round(total, 3), fps_env=FPS, lines=L), ensure_ascii=False)
for f in (OUT + '/timeline.json', os.path.join(ROOT, EP, 'timeline.json')): open(f, 'w').write(J)
print('Zeilen', len(L), 'Laenge %d:%04.1f' % (total // 60, total % 60)); c0 = None
for l in L:
    if l['ch'] != c0: c0 = l['ch']; print('  %-10s ab %6.1f' % (c0, l['t0']))
