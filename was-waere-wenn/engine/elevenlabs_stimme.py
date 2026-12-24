#!/usr/bin/env python3
"""ElevenLabs-Aufnahmen auf die bestehenden Zeiten einer fertigen Folge legen.
Bild und Szenen bleiben unveraendert: t0/t1/words in timeline.json werden NICHT angefasst, nur env (Mund) und voice.wav.

  python3 engine/elevenlabs_stimme.py <ep> <ordner>   ordner: N_<kapitel>.mp3 je Kapitel, <SPRECHER>.mp3 je Nebenfigur,
                                                      Zeilen in Skript-Reihenfolge, getrennt durch [pause]
Jede Datei wird an den Pausen in Zeilen, jede Zeile in Saetze geteilt; jeder Satz beginnt moeglichst dort, wo er vorher begann.
Tempo wird hoechstens um SCHNELL/LANGSAM veraendert (Tonhoehe bleibt)."""
import sys, os, re, json, subprocess
import numpy as np
from scipy.io import wavfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP, SRC = sys.argv[1], sys.argv[2]
B = os.path.join(ROOT, 'build', EP); SR = 48000; SCHNELL, LANGSAM = 1.22, .90
TL = json.load(open(B + '/timeline.json')); T = TL['lines']


def ff(args, x=None):
    r = subprocess.run(['ffmpeg', '-v', 'error'] + args + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, input=None if x is None else x.tobytes(), check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def tempo(x, f):
    return x if abs(f - 1) < .015 else ff(['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'rubberband=tempo=%.4f:pitchq=quality' % f if RB else 'atempo=%.4f' % f], x)


RB = 'rubberband' in subprocess.run(['ffmpeg', '-v', 'error', '-filters'], capture_output=True, text=True).stdout


def stuecke(x, luecke):  # gesprochene Stuecke in 10-ms-Schritten
    h = SR // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); i = np.flatnonzero(e > max(.004, np.percentile(e, 90) * .04))
    s, a, p = [], i[0], i[0]
    for j in i[1:]:
        if j - p > luecke: s.append((a, p + 1)); a = j
        p = j
    s.append((a, p + 1)); return [q for q in s if q[1] - q[0] > 4]


def teile(s, lens, mind=0):  # Stuecke der Reihe nach auf n Texte verteilen: lange Pausen trennen, Dauer passt zur Textlaenge
    n, m = len(lens), len(s); sp = np.array([q[1] - q[0] for q in s], float); cs = np.r_[0, np.cumsum(sp)]; rate = cs[-1] / sum(lens)
    gap = [0] + [s[j][0] - s[j - 1][1] for j in range(1, m)]; C = np.full((n + 1, m + 1), 1e18); C[0, 0] = 0; P = {}
    for a in range(1, n + 1):
        for b in range(a, m + 1):
            for c in range(a - 1, b):
                if C[a - 1, c] >= 1e18: continue
                w = lens[a - 1] * rate; k = C[a - 1, c] + np.log((cs[b] - cs[c]) / w) ** 2 * 3 * min(1, w / 100) - (min(gap[c], 150) / 40 if c else 0)
                if k < C[a, b]: C[a, b] = k; P[a, b] = c
    b, cut = m, []
    for a in range(n, 0, -1): cut.append((P[a, b], b)); b = P[a, b]
    return cut[::-1]


def enger(p):
    s = stuecke(p, 7); y = []
    for i, (a, b) in enumerate(s):
        a = max(0, a * 480 - (1200 if i == 0 else 1440)); b = min(len(p), b * 480 + (3300 if i == len(s) - 1 else 1440)); q = p[a:b].copy(); q[:240] *= np.linspace(0, 1, 240); q[-240:] *= np.linspace(1, 0, 240); y.append(q)
    return np.concatenate(y)


G = {}
for l in T: G.setdefault('N_' + l['ch'] if l['sp'] == 'N' else l['sp'], []).append(l)
nxt = {l['id']: (T[i + 1]['t0'] if i + 1 < len(T) else TL['total']) for i, l in enumerate(T)}
Y = np.zeros(int(TL['total'] * SR) + SR, np.float32); warn, tempi, versatz = [], [], []
for key, L in G.items():
    x = ff(['-i', os.path.join(SRC, key + '.mp3')]); s = stuecke(x, 12); lv = np.sqrt((x[np.abs(x) > .01] ** 2).mean())
    for l, (c, b) in zip(L, teile(s, [len(l['text']) + 6 for l in L])):
        S = [q for q in re.split(r'(?<=[.!?:])\s+', l['text']) if q]
        fein = s[c:b]; W = l['words']; k = 0; alt = []
        for q in S:  # alter Beginn jedes Satzes aus den Wortzeiten
            alt.append(W[min(k, len(W) - 1)][1]); k += len(q.split())
        if len(W) != len(l['text'].split()) or len(fein) < len(S): S, alt, cut = [l['text']], [l['t0']], [(0, len(fein))]
        else: cut = teile(fein, [len(q) + 4 for q in S])
        P = [x[max(0, int(fein[i][0] * SR / 100) - 1200):min(len(x), int(fein[j - 1][1] * SR / 100) + 3300)] for i, j in cut]
        ende = min(nxt[l['id']] - .10, l['t1'] + .9); alt[0] = l['t0']; d = np.array([len(p) / SR for p in P]); lk = .09
        platz = ende - l['t0'] - lk * (len(P) - 1); soll = l['t1'] - l['t0'] - lk * (len(P) - 1)
        f = float(np.clip(d.sum() / soll, LANGSAM, 1.10)); f = max(f, min(SCHNELL, d.sum() / platz))
        if d.sum() / f > platz:  # zu lang: Atempausen im Satz auf 60 ms kuerzen, zur Not etwas schneller
            P = [enger(p) for p in P]; d = np.array([len(p) / SR for p in P]); f = float(np.clip(d.sum() / soll, 1, 1.10)); f = max(f, min(1.32, d.sum() / platz))
        if d.sum() / f > platz + .05: warn.append('%s braucht %.2f s mehr' % (l['id'], d.sum() / f - platz))
        tempi.append((f, l['id'])); y = []; pos = l['t0'] - .025
        P = [tempo(p, f) for p in P]; rest = [sum(len(q) / SR + lk for q in P[i:]) - lk for i in range(len(P))]
        for i, p in enumerate(P):
            t = l['t0'] - .025 if i == 0 else max(pos + lk, min(alt[i], ende - rest[i])); versatz.append((abs(t - alt[i]), l['id'])); y.append((t, p)); pos = t + len(p) / SR
        z = np.zeros(int((pos - y[0][0]) * SR) + 10, np.float32)
        for t, p in y:
            p = p.copy(); n = 480; p[:n] *= np.linspace(0, 1, n); p[-1900:] *= np.linspace(1, 0, 1900); i = int((t - y[0][0]) * SR); z[i:i + len(p)] += p[:len(z) - i]
        r = np.sqrt((z[np.abs(z) > .01] ** 2).mean()); z *= .11 / (r ** .75 * lv ** .25)
        i = int(max(0, y[0][0]) * SR); Y[i:i + len(z)] += z
        h = SR // TL['fps_env']; m = int((max(l['t1'], pos) - l['t0']) * SR) // h; o = int(l['t0'] * SR); q = Y[o:o + m * h].reshape(m, h); e = np.sqrt((q ** 2).mean(1)); e = np.clip((e / (np.percentile(e[e > .004], 92) + 1e-6)) ** .8, 0, 1)
        l['env'] = [round(float(v), 2) for v in np.convolve(e, [.25, .5, .25], 'same')]
pk = np.abs(Y).max(); wavfile.write(os.environ.get('OUT', B + '/voice.wav'), SR, (np.clip(Y, -1, 1) * 32767).astype(np.int16))
json.dump(TL, open(os.environ.get('TIMELINE', B + '/timeline.json'), 'w'), ensure_ascii=False)
q = np.array([t[0] for t in tempi]); print('Zeilen', len(q), 'Tempo min %.2f med %.2f max %.2f | schneller als 1.12: %d | Spitze %.2f' % (q.min(), np.median(q), q.max(), (q > 1.12).sum(), pk))
print('am schnellsten', sorted(tempi)[-8:]); print('groesster Versatz zum Bild', sorted(versatz)[-8:]); print('\n'.join(warn) or 'alles passt')
