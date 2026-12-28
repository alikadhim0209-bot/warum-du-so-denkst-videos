#!/usr/bin/env python3
"""Platzhalterstimmen, solange ElevenLabs nicht verfuegbar ist (laeuft lokal, kostenlos, mit piper).
Aufruf: python3 engine/platzhalter.py <folge> <ordner-mit-piper-stimmen>   danach: python3 engine/tts.py <folge>
Jede Zeile wird so lang wie bei der echten Stimme zu erwarten (gelernt aus den fertigen Folgen), damit die Bilder spaeter fast passen.
Schreibt build/<folge>/eigene/<zeilen-id>.wav und .json (Wortzeiten geschaetzt). NUR zum Bauen, nie abliefern.
"""
import sys, os, re, json, glob, wave, hashlib, logging
import numpy as np
from piper import PiperVoice, SynthesisConfig
logging.disable(logging.WARNING)
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP, VO = sys.argv[1], sys.argv[2]
OUT = os.path.join(R, 'build', EP, 'eigene'); os.makedirs(OUT, exist_ok=True)
STIMME = dict(N='thorsten_emotional-medium', DU='thorsten_emotional-medium', MAMA='kerstin-low', JULE='ramona-low', BECKER='eva_k-x_low', AERZTIN='kerstin-low',
              PAPA='karlsson-low', OPA='pavoque-low', BRANDT='pavoque-low', POLIZIST='karlsson-low', WAERTER='pavoque-low', VERKAEUFER='karlsson-low', ERZIEHERIN='ramona-low')
NEU = {}   # neue Rollen einer Folge: <folge>/stimmen_platzhalter.json = {"ROLLE": "SPRECHER aus der Liste oben"}
f = os.path.join(R, EP, 'stimmen_platzhalter.json')
if os.path.exists(f): NEU = json.load(open(f))


def merkmale(t):
    s = re.findall(r'[.!?…]+(?=\s)', t); k = re.findall(r'[,:;–](?=\s)', t)
    return [1, len(t), len(s), len(k)]


def lernen():
    D = {}
    for e in sorted(glob.glob(os.path.join(R, 'ep0[5-7]*', 'timeline.json'))):
        for l in json.load(open(e))['lines']:
            for k in (l['sp'], '*'): D.setdefault(k, []).append((merkmale(l['text']), l['t1'] - l['t0']))
    M = {}
    for k, v in D.items():
        if len(v) < 25: continue
        A, b = np.array([x for x, _ in v], float), np.array([y for _, y in v])
        M[k] = np.linalg.lstsq(np.vstack([A, np.eye(4) * [.5, 1, 1, 1]]), np.r_[b, [.1, .055, .3, .1]], rcond=None)[0]
        print('  %-9s %4d Zeilen, mittlerer Fehler %.2f s' % (k, len(v), np.abs(A @ M[k] - b).mean()))
    return M


def main():
    M, geladen = lernen(), {}
    ch, n, ges, z = None, 0, 0, 0
    for ln in open(os.path.join(R, EP, 'script.txt'), encoding='utf8'):
        ln = ln.strip()
        if ln.startswith('## '): ch, n = ln[3:].split()[-1], 0; continue
        if not ln or ln[0] == '#': continue
        m = re.match(r'([A-Z]+): (.*?)(?:\s*\[p([\d.]+)\])?$', ln); n += 1
        sp = NEU.get(m[1], m[1]); t = m[2]; name = STIMME.get(sp, 'karlsson-low')
        if name not in geladen: geladen[name] = PiperVoice.load(glob.glob(os.path.join(VO, '*' + name, '*.onnx'))[0])
        v = geladen[name]; sr = v.config.sample_rate
        soll = max(.35, float(np.dot(M.get(sp, M['*']), merkmale(t))))
        p = os.path.join(OUT, '%s.%d' % (ch, n)); key = hashlib.md5(repr((t, name, round(soll, 3))).encode()).hexdigest()
        if os.path.exists(p + '.key') and open(p + '.key').read() == key and os.path.exists(p + '.wav'): z += 1; continue
        def sag(ls):
            x = np.concatenate([c.audio_float_array for c in v.synthesize(t, SynthesisConfig(length_scale=ls, speaker_id=(4 if sp == 'N' else 0) if v.config.num_speakers > 4 else None))])
            i = np.where(np.abs(x) > .015)[0]; return x[max(0, i[0] - 400):i[-1] + 1200]
        x = sag(1.); x = sag(float(np.clip(soll / (len(x) / sr), .72, 1.45))); d = len(x) / sr
        W = t.split(); g = [len(w) + 1.5 + (5 if re.search(r'[.!?…]"?$', w) else 2 if re.search(r'[,:;–]$', w) else 0) for w in W]; c = np.r_[0, np.cumsum(g)] / sum(g) * d
        json.dump([[w, round(float(c[i]), 3), round(float(c[i] + (len(w) + .5) / sum(g) * d), 3)] for i, w in enumerate(W)], open(p + '.json', 'w'), ensure_ascii=False)
        with wave.open(p + '.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
        open(p + '.key', 'w').write(key); ges += d; z += 1
    print(EP, z, 'Zeilen, %.0f s davon neu gesprochen' % ges)


main()
