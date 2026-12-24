#!/usr/bin/env python3
"""Neue Folge: die Zeiten richten sich nach den ElevenLabs-Aufnahmen.
  python3 engine/elevenlabs_neu.py <ep> hoeren [k n]   Whisper-Wortzeiten je Datei (-> build/<ep>/hoeren/*.json), Teil k von n
  python3 engine/elevenlabs_neu.py <ep> schneiden      -> build/<ep>/eigene/<zeile>.wav + .json (Wortzeiten), danach engine/tts.py <ep>
Aufnahmen: audio/elevenlabs/stimmen/<ep>/N_<kapitel>.mp3 und <SPRECHER>.mp3 in Skript-Reihenfolge."""
import sys, os, re, json, subprocess, difflib
import numpy as np
from scipy.io import wavfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP = sys.argv[1]; B = os.path.join(ROOT, 'build', EP); SRC = os.path.join(ROOT, 'audio/elevenlabs/stimmen', EP); SR = 48000
os.makedirs(B + '/hoeren', exist_ok=True); os.makedirs(B + '/eigene', exist_ok=True)
G, ch, n = {}, None, 0
for ln in open(os.path.join(ROOT, EP, 'script.txt'), encoding='utf8'):
    ln = ln.strip()
    if ln.startswith('## '): ch, n = ln[3:].split()[-1], 0
    elif ln and ln[0] != '#':
        m = re.match(r'([A-Z]+): (.*?)(?:\s*\[p([\d.]+)\])?$', ln); n += 1; G.setdefault('N_' + ch if m[1] == 'N' else m[1], []).append(('%s.%d' % (ch, n), m[2]))
nz = lambda s: re.sub(r'[^a-zäöüß0-9]', '', s.lower())


def ton(f, sr): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()


if sys.argv[2] == 'hoeren':
    from faster_whisper import WhisperModel
    M = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2); k, n = (int(v) for v in sys.argv[3:5]) if len(sys.argv) > 3 else (0, 1)
    for key in sorted(G, key=lambda k: -sum(len(t) for _, t in G[k]))[k::n]:
        o = f'{B}/hoeren/{key}.json'
        if os.path.exists(o): continue
        S, _ = M.transcribe(ton(f'{SRC}/{key}.mp3', 16000), language='de', beam_size=3, word_timestamps=True, condition_on_previous_text=False)
        json.dump([[w.word.strip(), w.start, w.end] for s in S for w in s.words], open(o, 'w'), ensure_ascii=False); print(key, flush=True)
    sys.exit()

# Rueckblenden: Kapitel irmi wiederholt zwei Saetze von Tante Irmi; dafuer gibt es keine eigene Aufnahme, sie werden kopiert
RUECK = [(id, t) for id, t in G.get('IRMI', []) if id.startswith('irmi.') and any(u == t and not i.startswith('irmi.') for i, u in G['IRMI'])]
if RUECK: G['IRMI'] = [z for z in G['IRMI'] if z not in RUECK]
for key, L in G.items():
    x = ton(f'{SRC}/{key}.mp3', SR); H = json.load(open(f'{B}/hoeren/{key}.json')); h = 480; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); th = max(.003, np.percentile(e, 90) * .035); laut = e > th
    # Zeichen fuer Zeichen ausrichten: Skript <-> Gehoertes; jedes Zeichen bekommt eine Zeit
    A, wo = '', []  # wo = (Zeile, Wort) je Zeichen
    for i, (_, t) in enumerate(L):
        for j, w in enumerate(t.split()):
            for c in nz(w): A += c; wo.append((i, j))
    C, zt = '', []
    for w, a, b in H:
        q = nz(w)
        for i, c in enumerate(q): C += c; zt.append((a + (b - a) * i / len(q), a + (b - a) * (i + 1) / len(q)))
    P = [(a + i, b + i) for a, b, m in difflib.SequenceMatcher(None, A, C, autojunk=False).get_matching_blocks() for i in range(m)]
    xa = np.array([p[0] for p in P]); t0 = np.interp(np.arange(len(A)), xa, [zt[p[1]][0] for p in P]); t1 = np.interp(np.arange(len(A)), xa, [zt[p[1]][1] for p in P])
    q = len(P) / len(A); start = {}; ende = {}
    for i, w in enumerate(wo): start.setdefault(w, t0[i]); ende[w] = t1[i]
    # Schnitt zwischen zwei Zeilen: laengste Stille in der Naehe der vermuteten Grenze
    cut = [0.]
    for i in range(1, len(L)):
        a, b = ende[(i - 1, len(L[i - 1][1].split()) - 1)], start[(i, 0)]; lo, hi = max(int(cut[-1] * 100) + 8, int(min(a, b) * 100) - 35), min(len(e) - 1, int(max(a, b) * 100) + 35); best, k = (-9, int((a + b) * 50)), lo
        while k < hi:
            if laut[k]: k += 1; continue
            m = k
            while m < min(len(e), hi + 60) and not laut[m]: m += 1
            mid = (k + m) / 2; best = max(best, (min(m - k, 60) - abs(mid - (a + b) * 50) * .25, mid)); k = m
        cut.append(best[1] / 100)
    cut.append(len(x) / SR)
    for i, (id, t) in enumerate(L):
        a, b = int(cut[i] * 100), int(cut[i + 1] * 100); z = np.flatnonzero(laut[a:b])
        # einzelne Knackser am Rand ignorieren
        lauf = np.split(z, np.flatnonzero(np.diff(z) > 25) + 1); lauf = [r for r in lauf if len(r) > 5] or [z]; a2, b2 = a + lauf[0][0], a + lauf[-1][-1] + 1
        s0, s1 = max(0, a2 * h - 1400), min(len(x), b2 * h + 4000); y = x[s0:s1].copy(); y[:480] *= np.linspace(0, 1, 480); y[-1900:] *= np.linspace(1, 0, 1900)
        # Atem-/Kunstpausen in der Zeile auf hoechstens .42 s kuerzen (trocken, zuegig)
        W = []; T = t.split(); last = 0.
        for j, w in enumerate(T):
            p, r = (start[(i, j)] - s0 / SR, ende[(i, j)] - s0 / SR) if (i, j) in start else (last, last + .05); p = float(np.clip(p, last, len(y) / SR - .04)); r = float(np.clip(r, p + .04, len(y) / SR)); W.append([w, p, r]); last = r
        W[0][1] = min(W[0][1], .03 + (a2 * h - s0) / SR); env = laut[s0 // h:s1 // h]; stille = []; k = 0
        while k < len(env):
            if env[k]: k += 1; continue
            m = k
            while m < len(env) and not env[m]: m += 1
            if k > 5 and m < len(env) - 9 and m - k > 42: stille.append((k + 21, m - 21))
            k = m
        for k, m in reversed(stille):
            A1, B1 = k * h, m * h; f = np.linspace(0, 1, 240); g = y[A1 - 240:A1] * f[::-1] + y[B1 - 240:B1] * f; y = np.concatenate([y[:A1 - 240], g, y[B1:]]); d = (B1 - A1) / SR
            for w in W:
                for v in (1, 2): w[v] = w[v] - d if w[v] > B1 / SR else min(w[v], A1 / SR)
        wavfile.write(f'{B}/eigene/{id}.wav', SR, (np.clip(y / max(1, np.abs(y).max() / .97), -1, 1) * 32767).astype(np.int16)); json.dump(W, open(f'{B}/eigene/{id}.json', 'w'), ensure_ascii=False)
        r = len(t) / (len(y) / SR)
        if r < 8 or r > 24: print('  Tempo auffaellig', id, '%.1f Z/s %.2f s' % (r, len(y) / SR), t[:50])
    print(key, 'gehoert %.0f%%' % (q * 100))
import shutil
for id, t in RUECK:
    von = next(i for i, u in G['IRMI'] if u == t)
    for e in ('wav', 'json'): shutil.copy(f'{B}/eigene/{von}.{e}', f'{B}/eigene/{id}.{e}')
    print('Rueckblende', id, '=', von)
