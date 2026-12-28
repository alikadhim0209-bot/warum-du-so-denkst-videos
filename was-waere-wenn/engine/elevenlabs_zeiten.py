#!/usr/bin/env python3
"""Neue Folge nach ElevenLabs-Aufnahmen takten: Skript + Aufnahmen -> build/<ep>/timeline.json + voice.wav (natuerliches Tempo).

  python3 engine/elevenlabs_zeiten.py <ep> [ordner]   Standard: audio/elevenlabs/stimmen/<ep>

N_<kapitel>.mp3 je Kapitel, <SPRECHER>.mp3 je Figur, Zeilen in Skript-Reihenfolge mit [pause] dazwischen.
faster_whisper hoert jede Datei ab (Zwischenspeicher build/<ep>/hoeren/), die Woerter werden auf das Skript gelegt,
Zeilengrenzen rasten in den Sprechpausen ein. Pausen stehen im Skript ([p0.5])."""
import sys, os, re, json, subprocess, glob
import numpy as np
from scipy.io import wavfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP = sys.argv[1]
SRC = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'audio/elevenlabs/stimmen', EP)
B = os.path.join(ROOT, 'build', EP); H = B + '/hoeren'; os.makedirs(H, exist_ok=True); SR = 48000; FE = 60


def parse():
    ch, out, n = None, [], 0
    for ln in open(os.path.join(ROOT, EP, 'script.txt'), encoding='utf8'):
        ln = ln.strip()
        if ln.startswith('## '): ch, n = ln[3:].split()[-1], 0
        elif ln and ln[0] != '#':
            m = re.match(r'([A-Z]+): (.*?)(?:\s*\[p([\d.]+)\])?$', ln); n += 1
            out.append(dict(id='%s.%d' % (ch, n), ch=ch, n=n, sp=m[1], text=m[2], pause=float(m[3] or 0)))
    return out


# leicht gestrafft (Tonhoehe bleibt): Ziel 165-185 Woerter/min
# Nur die alten Folgen. Neue Folgen hier NICHT eintragen: DU (Ben) wird gleich zuegig aufgenommen, siehe audio/elevenlabs/README.md
TEMPO = {'ep05-temperatur': 1.06, 'ep06-haus-zieht-um': 1.06, 'ep07-zeitung': 1.06, 'ep08-talent': 1.06, 'ep09-schatten': 1.06, 'ep10-schnur': 1.06}.get(EP, 1)
# stumm.json: {"PAPA": [[1.5, 2.2]]} = Sekunden in der Aufnahme, die wegfallen (doppelt gesprochene Woerter)
STUMM = os.path.join(SRC, 'stumm.json'); STUMM = json.load(open(STUMM)) if os.path.exists(STUMM) else {}
def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, *(['-af', 'rubberband=tempo=%g' % TEMPO] if TEMPO != 1 else []), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).copy()
    for a, b in STUMM.get(os.path.basename(f)[:-4], []): x[int(a / TEMPO * SR):int(b / TEMPO * SR)] = 0
    return x


ZAHL = {'2': 'zwei', '3': 'drei', '6': 'sechs', '4': 'vier', '1': 'eins', '5': 'fünf', '7': 'sieben', '8': 'acht'}
def norm(w): w = re.sub(r'[^a-zäöüß0-9]', '', w.lower()); return ZAHL.get(w, w)
MODEL = None
def hoeren(key):
    global MODEL
    c = H + '/' + key + '.json'; f = os.path.join(SRC, key + '.mp3')
    g = os.path.join(SRC, 'worte', key + '.json')  # genaue Wortzeiten von ElevenLabs (nur bei Texten bis etwa 900 Zeichen), sonst abhoeren
    if os.path.exists(g): return [[w, a / TEMPO, b / TEMPO] for w, a, b in json.load(open(g, encoding='utf8'))]
    if not os.path.exists(c) or os.path.getmtime(c) < os.path.getmtime(f):
        if MODEL is None:
            from faster_whisper import WhisperModel; MODEL = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('KERNE', 4)))
        a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
        s, _ = MODEL.transcribe(a, language='de', word_timestamps=True, beam_size=3, condition_on_previous_text=False)
        json.dump([[w.word.strip(), round(w.start, 3), round(w.end, 3)] for q in s for w in q.words], open(c, 'w'), ensure_ascii=False)
    return [[w, a / TEMPO, b / TEMPO] for w, a, b in json.load(open(c))]


def sim(a, b):
    if a == b: return 1.
    if not a or not b: return 0.
    import difflib; return difflib.SequenceMatcher(None, a, b).ratio()


def legen(S, W):  # globale Ausrichtung Skriptwoerter S auf gehoerte Woerter W -> Zeit je Skriptwort oder None
    n, m = len(S), len(W); C = np.zeros((n + 1, m + 1)); G = -.45; C[:, 0] = np.arange(n + 1) * G; C[0] = np.arange(m + 1) * G; P = np.zeros((n + 1, m + 1), int); P[:, 0] = 1; P[0] = 2
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            q = sim(S[i - 1], W[j - 1]); o = (C[i - 1, j - 1] + (q if q > .5 else -.6), C[i - 1, j] + G, C[i, j - 1] + G); P[i, j] = int(np.argmax(o)); C[i, j] = max(o)
    i, j, r = n, m, [None] * n
    while i > 0 or j > 0:
        p = P[i, j]
        if p == 0 and i and j: i -= 1; j -= 1; r[i] = j if sim(S[i], W[j]) > .5 else None
        elif p == 1 and i or not j: i -= 1
        else: j -= 1
    return r


def stuecke(x, luecke=16):
    h = SR // 100; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); i = np.flatnonzero(e > max(.003, np.percentile(e, 90) * .035)); s, a, p = [], i[0], i[0]
    for j in i[1:]:
        if j - p > luecke: s.append((a / 100, (p + 1) / 100)); a = j
        p = j
    s.append((a / 100, (p + 1) / 100)); return [q for q in s if q[1] - q[0] > .05]


L = parse(); G = {}
BL = os.path.join(ROOT, EP, 'bloecke.json'); BL = json.load(open(BL)) if os.path.exists(BL) else {}  # Kapitel -> Aufnahmeblock (mehrere Kapitel in einer Aufnahme)
# austausch.json: {"PAPA_neu": ["schritt.5", ...]} -> diese Zeilen kommen aus der neueren Aufnahme; die alte Aufnahme wird weiter ganz ausgerichtet, damit ihre uebrigen Zeilen stimmen
A = os.path.join(SRC, 'austausch.json'); A = json.load(open(A)) if os.path.exists(A) else {}
NEU = {i: k for k, v in A.items() for i in v}; ALT = []
for l in L:
    g = 'N_' + BL.get(l['ch'], l['ch']) if l['sp'] == 'N' else l['sp']
    if l['id'] in NEU: c = dict(l); ALT.append(c); G.setdefault(g, []).append(c); g = NEU[l['id']]
    G.setdefault(g, []).append(l)
assert not NEU.keys() - {l['id'] for l in L}, 'austausch.json: unbekannte Zeile'
AUD, warn = {}, []
if os.environ.get('NUR'):  # nur abhoeren, Teil i von n: NUR=0/2
    i, n = map(int, os.environ['NUR'].split('/')); [hoeren(k) for k in sorted(G)[i::n]]; sys.exit()
for key, Z in G.items():
    x = load(os.path.join(SRC, key + '.mp3')); W = hoeren(key); st = stuecke(x); W = [w for w in W if not any(a < (w[1] + w[2]) / 2 * TEMPO < b for a, b in STUMM.get(key, []))]
    S = [(i, w) for i, l in enumerate(Z) for w in l['text'].split()]
    r = legen([norm(w) for _, w in S], [norm(w[0]) for w in W])
    # Pausen (Luecken zwischen Stuecken) = moegliche Zeilengrenzen; beste Folge: lang, und gehoerte Woerter auf der richtigen Seite
    # zwei Zeilen in einem Stueck (hoerbares Atmen dazwischen): an der leisesten Stelle trennen
    for k in range(1, len(S)):
        if S[k][0] == S[k - 1][0] or r[k] is None or r[k - 1] is None: continue
        p, q = W[r[k - 1]][1:]; p, q = (p + q) / 2, W[r[k]][1] + .1
        for i, (u, v) in enumerate(st):
            if u + .05 < p and q < v - .05 and q - p > .12:
                h = SR // 100; e = np.array([np.sqrt((x[j * h:(j + 5) * h] ** 2).mean()) for j in range(int(p * 100), int(q * 100) - 4)]); m = int(p * 100) + int(e.argmin()) + 2
                if e.min() < .25 * np.sqrt((x[int(u * SR):int(v * SR)] ** 2).mean()): st[i:i + 1] = [(u, m / 100), (m / 100 + .01, v)]
                break
    n = len(Z); K = [(st[i][1], st[i + 1][0]) for i in range(len(st) - 1)]
    T0 = [[W[r[k]][1] for k, (i, _) in enumerate(S) if i == z and r[k] is not None] for z in range(n)]; T1 = [[W[r[k]][2] for k, (i, _) in enumerate(S) if i == z and r[k] is not None] for z in range(n)]
    lens = np.array([len(l['text']) + 5 for l in Z], float); sp = np.r_[0, np.cumsum([b - a for a, b in st])]; rate = sp[-1] / lens.sum(); m = len(st); C = np.full((n + 1, m + 1), 1e9); C[0, 0] = 0; P = {}
    for a in range(1, n + 1):
        for b in range(a, m + 1):
            for c in range(a - 1, b):
                if C[a - 1, c] > 1e8: continue
                k = C[a - 1, c] + abs(np.log((sp[b] - sp[c]) / (lens[a - 1] * rate))) * .8 - (min(1.2, st[c][0] - st[c - 1][1]) * 1.5 if c else 0)
                k += sum(1 for p, q in zip(T0[a - 1], T1[a - 1]) if not st[c][0] - .15 < (p + q) / 2 < st[b - 1][1] + .15) * 1.0
                if k < C[a, b]: C[a, b] = k; P[a, b] = c
    b, cut = m, []
    for a in range(n, 0, -1): cut.append((P[a, b], b)); b = P[a, b]
    cut = cut[::-1]; q = 0
    for z, (l, (c, b)) in enumerate(zip(Z, cut)):
        A, E = st[c][0], st[b - 1][1]; ws = l['text'].split(); idx = [k for k, (i, _) in enumerate(S) if i == z]
        a0, e0 = max(0, A - .03), min(len(x) / SR, E + .09); tr = [None] * len(ws); ok = 0
        for u, k in enumerate(idx):
            if r[k] is not None and A - .2 < W[r[k]][1] < E + .1: tr[u] = [max(A, W[r[k]][1]), min(E, W[r[k]][2])]; ok += 1
        # Luecken fuellen
        tr2 = []; u = 0
        while u < len(ws):
            if tr[u]: tr2.append(tr[u]); u += 1; continue
            v = u
            while v < len(ws) and tr[v] is None: v += 1
            p0 = tr2[-1][1] if tr2 else A; p1 = tr[v][0] if v < len(ws) else E; p1 = max(p1, p0 + .05); tot = sum(len(w) + 1 for w in ws[u:v]); cc = 0
            for w in ws[u:v]: tr2.append([p0 + (p1 - p0) * cc / tot, p0 + (p1 - p0) * (cc + len(w)) / tot]); cc += len(w) + 1
            u = v
        tr2[0][0] = A
        for u in range(1, len(tr2)): tr2[u][0] = max(tr2[u][0], tr2[u - 1][0] + .04)
        if ok < len(ws) * .6: warn.append('%s: nur %d/%d Woerter gehoert: "%s" | gehoert: %s' % (l['id'], ok, len(ws), l['text'][:50], ' '.join(w[0] for w in W if A - .1 < w[1] < E + .1)))
        l['_a'] = a0; l['_w'] = tr2
        if not any(l is c for c in ALT): AUD[l['id']] = x[int(a0 * SR):int(e0 * SR)].copy()
t, prev, tr = .35, None, []
for l in L:
    x = AUD[l['id']]; act = np.abs(x)[np.abs(x) > .01]; x *= .11 / max(1e-4, np.sqrt((act ** 2).mean())); n = int(.008 * SR); x[:n] *= np.linspace(0, 1, n); n = int(.04 * SR); x[-n:] *= np.linspace(1, 0, n)
    if prev: t += .16 + (.42 if prev['ch'] != l['ch'] else 0) + (.06 if prev['sp'] != l['sp'] else 0)
    l['t0'], l['t1'] = round(t, 3), round(t + len(x) / SR, 3); a = l.pop('_a'); l['words'] = [[w, round(t + p - a, 3), round(t + q - a, 3)] for w, (p, q) in zip(l['text'].split(), l.pop('_w'))]
    h = SR // FE; m = len(x) // h; e = np.sqrt((x[:m * h].reshape(m, h) ** 2).mean(1)); e = np.clip((e / (np.percentile(e, 92) + 1e-6)) ** .8, 0, 1); l['env'] = [round(float(q), 2) for q in np.convolve(e, [.25, .5, .25], 'same')]
    tr.append((l['t0'], x)); t = l['t1'] + l['pause']; prev = l
total = t + .8; y = np.zeros(int(total * SR) + SR, np.float32)
for t0, x in tr: i = int(t0 * SR); y[i:i + len(x)] += x
wavfile.write(B + '/voice.wav', SR, (np.clip(y, -1, 1) * 32767).astype(np.int16)); json.dump(dict(total=round(total, 3), fps_env=FE, lines=L), open(B + '/timeline.json', 'w'), ensure_ascii=False)
print('Zeilen', len(L), 'Laenge %d:%04.1f' % (total // 60, total % 60)); print('\n'.join(warn) or 'alle Woerter gefunden')
