#!/usr/bin/env python3
"""Mundformen je Laut aus der fertigen Stimme: python3 engine/laute.py <folge> [--alle] [--regeln] [--zeig <zeilen-id>]
Schreibt in build/<folge>/timeline.json und <folge>/timeline.json je Zeile  laute: [[sekunde, form, staerke], ...]  (Sekunde = Beginn des Lauts im Film).
Formen: zu fw o u sch a e i s l r pause (Zeichnung und Ueberblendung: engine/mund.js). Zeilen von N (Erzaehler) bleiben ohne Laute, --alle nimmt sie dazu.
Braucht timeline.json mit Wortzeiten und voice.wav, laeuft also nach jeder Aenderung an der Stimme noch einmal.
1. Buchstaben -> Laute nach Regeln (sch, ch, ei, ie, au, eu, st/sp, Dehnungs-h, -er, -en ...).
2. Zeit je Buchstabe: erzwungene Ausrichtung mit einem deutschen Wav2Vec2-CTC-Modell (Apache 2.0, laeuft lokal mit onnxruntime, etwa 0,1 s je Sekunde Ton;
   einmal laden, 355 MB: HF_HUB_DISABLE_XET=1 python3 engine/laute.py --laden). Fehlt es oder passt der Text nicht zum Ton: Wortzeiten + uebliche Lautlaengen.
3. Verschluesse (M B P) rutschen in das naechste Tal der Lautstaerke, Pausen kommen aus der Lautstaerke."""
import sys, os, re, json, unicodedata
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfiltfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); MODELL = 'XDcobra/wav2vec2-large-xlsr-53-german-ONNX', 'onnx/model_int8.onnx'; SCHRITT = .02
VOK = 'aeiouäöüy'
# Buchstabengruppe -> Laute (Form, Staerke, Laenge im Verhaeltnis). Laengste Gruppe zuerst. Staerke = wie deutlich (1 = ganz)
REGEL = [
    ('tsch', [('s', .7, .5), ('sch', 1, 1)]), ('sch', [('sch', 1, 1.1)]), ('chs', [('r', .5, .6), ('s', 1, .8)]), ('qu', [('r', .4, .6), ('fw', .8, .6)]),
    ('ieh', [('i', 1, 1.3)]), ('eih', [('a', .95, .8), ('i', .8, .7)]), ('äu', [('o', .85, .8), ('i', .75, .7)]), ('eu', [('o', .85, .8), ('i', .75, .7)]), ('au', [('a', 1, .9), ('u', .8, .8)]),
    ('ei', [('a', .95, .8), ('i', .8, .7)]), ('ai', [('a', .95, .8), ('i', .8, .7)]), ('ay', [('a', .95, .8), ('i', .8, .7)]), ('ey', [('e', .9, .8), ('i', .8, .7)]), ('ie', [('i', 1, 1.2)]),
    ('aah', [('a', 1, 1.6)]), ('ah', [('a', 1, 1.3)]), ('eh', [('e', .95, 1.3)]), ('ih', [('i', 1, 1.2)]), ('oh', [('o', 1, 1.3)]), ('uh', [('u', 1, 1.3)]), ('äh', [('e', 1, 1.3)]), ('öh', [('o', .85, 1.3)]), ('üh', [('u', .95, 1.3)]),
    ('aa', [('a', 1, 1.4)]), ('ee', [('e', .95, 1.3)]), ('oo', [('o', 1, 1.3)]),
    ('pf', [('zu', 1, .7), ('fw', 1, .8)]), ('ph', [('fw', 1, 1)]), ('ng', [('r', .5, .9)]), ('nk', [('r', .5, 1.1)]), ('ck', [('r', .45, .9)]), ('ch', [('r', .7, 1)]), ('tz', [('s', 1, 1.1)]), ('th', [('s', .9, .7)]), ('dt', [('s', .9, .8)]),
    ('mm', [('zu', 1, 1)]), ('bb', [('zu', 1, .8)]), ('pp', [('zu', 1, .9)]), ('ff', [('fw', 1, 1.1)]), ('ss', [('s', 1, 1.1)]), ('ll', [('l', 1, .9)]), ('nn', [('s', .8, .8)]), ('tt', [('s', .9, .8)]), ('rr', [('r', .7, .8)]),
    ('m', [('zu', 1, .9)]), ('b', [('zu', 1, .7)]), ('p', [('zu', 1, .8)]), ('f', [('fw', 1, 1)]), ('v', [('fw', 1, .9)]), ('w', [('fw', .85, .8)]), ('l', [('l', 1, .7)]), ('r', [('r', .6, .6)]),
    ('s', [('s', 1, .9)]), ('z', [('s', 1, 1.1)]), ('t', [('s', .9, .7)]), ('d', [('s', .85, .6)]), ('n', [('s', .8, .7)]), ('c', [('r', .5, .7)]), ('k', [('r', .45, .8)]), ('g', [('r', .45, .6)]), ('x', [('r', .4, .5), ('s', 1, .7)]), ('j', [('i', .6, .6)]),
    ('a', [('a', .95, 1)]), ('e', [('e', .85, .9)]), ('i', [('i', .85, .8)]), ('o', [('o', .95, 1)]), ('u', [('u', .9, .9)]), ('ä', [('e', 1, 1)]), ('ö', [('o', .85, 1)]), ('ü', [('u', .95, .9)]), ('y', [('u', .85, .9)]),
]
VOR = r'^(?:(?:auf|aus|ab|an|ein|be|ge|ver|ent|er|vor|zu|ueber|unter|um|hin|her|los|mit|nach|weg|auseinander|zer|miss|dar)*)'

INNEN = 'stück|stift|stadt|stein|stuhl|stühl|strass|strand|spiel|spur|stund|stock|station|steh|stell|steig|streich|streif|stich|stimm|sprech|sprich|sprach|spring|spitze|stange|stamm|start|sturm|stoff|spiegel|spät'


def buchstaben(w):
    w = unicodedata.normalize('NFC', w).lower().replace('ß', 'ss'); r = ''
    for c in w: r += c if c in 'abcdefghijklmnopqrstuvwxyzäöü' else re.sub('[^a-z]', '', unicodedata.normalize('NFD', c))
    return r


def lautschrift(w):
    """Wort (nur Buchstaben) -> [(form, staerke, laenge, erster, letzter Buchstabe)]"""
    o, i, n = [], 0, len(w); spst = {m.end() for m in [re.match(VOR, w)] if m} | {0} | {m.start() for m in re.finditer(INNEN, w)}
    while i < n:
        rest = w[i:]; vokvor = i > 0 and w[i - 1] in VOK
        if i in spst and rest[:2] in ('st', 'sp') and n > i + 2: o.append(('sch', .9, .9, i, i)); i += 1; continue
        if rest == 'er' and i and n > 2: o.append(('a', .42, 1, i, i + 1)); break                       # Vater
        if rest in ('en', 'em', 'el') and i > 1:                                                        # haben, Himmel: das e ist fast weg
            m = o and o[-1][0] == 'zu'; o.append(('e', .3 if m else .4, .4, i, i)); o.append(('l', .9, .8, i + 1, i + 1) if rest == 'el' else ('zu', 1, .8, i + 1, i + 1) if rest == 'em' else ('s', .6, .8, i + 1, i + 1)); break
        if rest == 'e' and i > 1 and not vokvor: o.append(('e', .5, .8, i, i)); break
        if rest == 'ig' and i > 1: o.append(('i', .7, .7, i, i)); o.append(('r', .5, .9, i + 1, i + 1)); break
        if rest[0] == 'h' and rest[:1] and i and vokvor and (n == i + 1 or w[i + 1] not in VOK): i += 1; continue     # stummes h
        if rest[0] == 'h': o.append(('r', .5, .5, i, i)); i += 1; continue                              # gehauchtes h: Mund steht schon wie der naechste Vokal
        if rest[0] == 'r' and vokvor and (n == i + 1 or w[i + 1] not in VOK + 'h'): o.append(('a', .4, .5, i, i)); i += 1; continue   # Tuer, Wort
        if rest.startswith('ch') and not rest.startswith('chs') and i and w[i - 1] not in 'aou': o.append(('i', .5, 1, i, i + 1)); i += 2; continue   # ich, Maedchen: breit und fast zu
        if rest[0] == 'y' and n == i + 1: o.append(('i', .8, 1, i, i)); break
        for g, L in REGEL:
            if rest.startswith(g):
                if g in ('ieh', 'eih', 'aah', 'ah', 'eh', 'ih', 'oh', 'uh', 'äh', 'öh', 'üh') and i + len(g) < n and w[i + len(g)] in VOK: continue   # gehen: h gehoert zur naechsten Silbe, Laenge egal
                for k, (f, s, d) in enumerate(L): a = i + min(len(g) - 1, k * len(g) // len(L)); o.append((f, s, d, a, i + len(g) - 1 if k == len(L) - 1 else i + (k + 1) * len(g) // len(L) - 1))
                i += len(g); break
        else: i += 1
    return o


class Hoerer:
    def __init__(s):
        import onnxruntime as ort; from huggingface_hub import hf_hub_download as h
        s.v = json.load(open(h(MODELL[0], 'vocab.json', local_files_only=True))); q = ort.SessionOptions(); q.intra_op_num_threads = 2; s.s = ort.InferenceSession(h(*MODELL, local_files_only=True), q, providers=['CPUExecutionProvider']); s.n = s.s.get_inputs()[0].name

    def __call__(s, x, text):
        """16-kHz-Ton + Buchstaben -> (Sekunde je Buchstabe, mittlere Sicherheit)"""
        x = (x - x.mean()) / (x.std() + 1e-7); o = s.s.run(None, {s.n: x[None].astype(np.float32)})[0][0]; o = o - o.max(1, keepdims=True); P = np.exp(o); P /= P.sum(1, keepdims=True)
        leer = P[:, 0] + P[:, s.v['|']]; Z = np.array([s.v[c] for c in text]); T, N = len(P), len(Z); S = 2 * N + 1; E = np.empty((T, S)); E[:, ::2] = leer[:, None]; E[:, 1::2] = P[:, Z]; E = np.log(E + 1e-7)
        if T < N: return None, 0
        D = np.full(S, -1e18); D[0] = E[0, 0]; D[1] = E[0, 1]; B = np.zeros((T, S), np.int8)
        gleich = np.zeros(S, bool); gleich[3::2] = Z[1:] == Z[:-1]
        for t in range(1, T):
            a, b, c = D, np.r_[-1e18, D[:-1]], np.r_[-1e18, -1e18, D[:-2]]; c = np.where((np.arange(S) % 2 == 1) & ~gleich, c, -1e18); M = np.stack([a, b, c]); k = M.argmax(0); B[t] = k; D = M[k, np.arange(S)] + E[t]
        j = S - 1 if D[S - 1] > D[S - 2] else S - 2; weg = np.zeros(T, int)
        for t in range(T - 1, -1, -1): weg[t] = j; j -= int(B[t, j])
        zt = np.full(N, np.nan); g = []
        for i in range(N):
            f = np.flatnonzero(weg == 2 * i + 1)
            if len(f): k = f[P[f, Z[i]].argmax()]; zt[i] = f[0] * SCHRITT + .0125; g.append(P[k, Z[i]])
        q = np.flatnonzero(~np.isnan(zt)); zt = np.interp(np.arange(N), q, zt[q]); return zt, float(np.mean(g))


def zeile(l, x, e, H):
    """eine Zeile -> (laute, Sicherheit oder None). x = Ton 16 kHz, e = Lautstaerke je 5 ms"""
    W = [(b, w[1], w[2]) for w in l['words'] if not w[0].startswith('[') for b in [buchstaben(w[0])] if b]
    if not W: return [], None
    text = ''.join(w[0] for w in W); von = np.cumsum([0] + [len(w[0]) for w in W]); a0 = max(0, l['t0'] - .15); zt = None; g = None
    if H:
        zt, g = H(x[int(a0 * 16000):int((l['t1'] + .15) * 16000)], text)
        if zt is None or g < .45: zt = None     # Text passt nicht zum Ton (Lachen, Schrei, falscher Satz)
        else: zt = zt + a0
    P = []  # [form, staerke, laenge, mitte, wort]
    for k, (w, a, b) in enumerate(W):
        L = lautschrift(w); s = sum(p[2] for p in L) or 1; q = a
        for f, st, d, i, j in L:
            m = float(zt[von[k] + i:max(von[k] + i, min(von[k] + j, len(zt) - 1)) + 1].mean()) if zt is not None and von[k] + i < len(zt) else q + (b - a) * d / s / 2
            if P and m <= P[-1][3] + .012: m = P[-1][3] + .025      # zwei Laute auf einem Buchstaben (x, qu)
            P.append([f, st, d, m, k]); q += (b - a) * d / s
    E = lambda t: float(e[int(np.clip(t / .005, 0, len(e) - 1))]); ref = np.percentile(e[int(l['t0'] / .005):int(l['t1'] / .005) + 1], 90) + 1e-6; still = ref * .055
    for i, p in enumerate(P):                                       # Verschluss sitzt im naechsten Tal der Lautstaerke
        if p[0] != 'zu': continue
        lo = max(p[3] - .05, P[i - 1][3] + .02 if i else 0); hi = min(p[3] + .05, P[i + 1][3] - .02 if i + 1 < len(P) else 9e9); t = np.arange(lo, hi, .005)
        if len(t): p[3] = float(t[np.argmin([E(v) / ref + abs(v - p[3]) * 6 for v in t])])
    n = len(P); A = [P[0][3] - .045] + [0] * n                       # A[i] = Beginn von Laut i
    for i in range(1, n): p, q = P[i - 1], P[i]; A[i] = p[3] + (q[3] - p[3]) * p[2] / (p[2] + q[2])
    t = P[-1][3] + .03                                               # letzter Laut dauert, solange man ihn hoert
    while t < min(l['t1'] + .1, P[-1][3] + .45) and E(t) > still: t += .005
    A[n] = max(t, P[-1][3] + .05); O = []
    for i, (f, st, d, m, k) in enumerate(P):
        a, b = A[i], A[i + 1]; luecke = None
        if i + 1 < n and P[i + 1][3] - m > .16:                      # Pause zwischen zwei Lauten?
            q = [v for v in np.arange(m + .03, P[i + 1][3] - .02, .005)]; lauf = best = None
            for v in q + [9e9]:
                if v < 9e9 and E(v) < still: lauf = [lauf[0], v] if lauf else [v, v]
                else: best = lauf if lauf and (not best or lauf[1] - lauf[0] > best[1] - best[0]) else best; lauf = None
            if P[i + 1][4] != k and P[i + 1][3] - m > .24 and not (best and best[1] - best[0] > .12): best = [min(b, m + .13), max(P[i + 1][3] - .08, m + .15)]   # Atem oder Nachhall zwischen zwei Woertern
            if best and best[1] - best[0] > (.05 if P[i + 1][4] != k else .16): luecke = best
        if f == 'zu': a = max(a, m - .055); b = min(b, max(m + .055, a + .05)); O.append([a, 'zu', 1.]); A[i + 1] = b if not luecke else A[i + 1]
        else:
            if f in 'aeiou': st *= float(np.clip(.72 + .4 * max(E(m), E(m + .02)) / ref, .72, 1.12))
            O.append([a, f, st])
        if luecke: O.append([max(luecke[0] + .015, a + .03), 'pause', 1.]); A[i + 1] = max(luecke[1] - .03, luecke[0] + .04)
    O.append([A[n], 'pause', 1.]); R = []
    for a, f, st in O:
        if R and R[-1][1] == f and f != 'zu': R[-1][2] = max(R[-1][2], round(st, 2)); continue
        if R and a <= R[-1][0]: a = R[-1][0] + .02
        R.append([round(float(a), 3), f, round(float(st), 2)])
    return R, g


def main():
    if '--laden' in sys.argv:
        from huggingface_hub import hf_hub_download as h; print(h(MODELL[0], 'vocab.json'), h(*MODELL)); return
    EP = sys.argv[1]; B = os.path.join(ROOT, 'build', EP); T = json.load(open(B + '/timeline.json')); sr, y = wavfile.read(B + '/voice.wav'); y = y.astype(np.float32) / 32768
    if y.ndim > 1: y = y.mean(1)
    x = resample_poly(y, 1, sr // 16000).astype(np.float32); hf = sosfiltfilt(butter(4, [500, 5000], 'band', fs=16000, output='sos'), x); e = np.sqrt(np.maximum(0, np.convolve(hf ** 2, np.ones(240) / 240, 'same')[::80])); H = None
    if '--regeln' not in sys.argv:
        try: H = Hoerer()
        except Exception as f: print('Kein Hoermodell (%s), nehme Wortzeiten und Regeln. Laden: HF_HUB_DISABLE_XET=1 python3 engine/laute.py --laden' % type(f).__name__)
    zeig = sys.argv[sys.argv.index('--zeig') + 1] if '--zeig' in sys.argv else None; n = 0; schlecht = []; neu = {}
    for l in T['lines']:
        l.pop('laute', None)
        if l['sp'] == 'N' and '--alle' not in sys.argv: continue
        l['laute'], g = zeile(l, x, e, H); neu[l['id']] = l['laute']; n += 1
        if H and (g or 0) < .7: schlecht.append('%s %.2f' % (l['id'], g or 0))
        if zeig == l['id']: print(l['text'], g); print(' '.join('%.2f:%s%s' % (a, f, '' if s > .9 else '%.1f' % s) for a, f, s in l['laute']))
    for f in {B + '/timeline.json', os.path.join(ROOT, EP, 'timeline.json')}:
        if os.path.exists(f):
            D = json.load(open(f)); roh = open(f).read(300); eng = '": ' not in roh
            for l in D['lines']: l.pop('laute', None); l.update({'laute': neu[l['id']]} if l['id'] in neu else {})
            json.dump(D, open(f, 'w'), ensure_ascii=False, **({'separators': (',', ':')} if eng else {}))
    print('Zeilen mit Lauten', n, '| Laute', sum(len(v) for v in neu.values()), '| unsicher:', ', '.join(schlecht) or 'keine')


if __name__ == '__main__': main()
