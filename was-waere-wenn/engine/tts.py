#!/usr/bin/env python3
"""Skript -> Sprachaufnahmen -> timeline.json
Aufruf: python3 engine/tts.py ep01-ein-bein
Eigene Stimme (z. B. ElevenLabs): Datei build/<ep>/eigene/<zeilen-id>.mp3|wav ablegen, dann neu starten -
Bildlaengen und Mundbewegungen passen sich von selbst an (Wortzeiten werden geschaetzt).
"""
import sys, os, re, json, hashlib, asyncio, subprocess
import numpy as np
from scipy.io import wavfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP = sys.argv[1]
SRC, OUT = os.path.join(ROOT, EP), os.path.join(ROOT, 'build', EP)
RAW = os.path.join(OUT, 'tts'); os.makedirs(RAW, exist_ok=True)
SR, FPS_ENV = 48000, 60
V = json.load(open(os.path.join(SRC, 'stimmen.json')))
CA = '/root/.ccr/ca-bundle.crt'


def parse():
    ch, out, n = None, [], 0
    for ln in open(os.path.join(SRC, 'script.txt'), encoding='utf8'):
        ln = ln.strip()
        if ln.startswith('## '):
            ch, n = ln[3:].split()[-1], 0
        elif ln and ln[0] != '#':
            m = re.match(r'([A-Z]+): (.*?)(?:\s*\[p([\d.]+)\])?$', ln)
            n += 1
            out.append(dict(id='%s.%d' % (ch, n), ch=ch, n=n, sp=m[1], text=m[2], pause=float(m[3] or 0)))
    return out


async def synth(L):
    if not L:
        return      # alles liegt als eigene Aufnahme vor
    if os.path.exists(CA):
        import certifi; certifi.where = lambda: CA
    import edge_tts
    sem = asyncio.Semaphore(6)

    async def one(l):
        v = V[l['sp']]
        key = hashlib.md5(json.dumps([v, l['text']]).encode()).hexdigest()[:12]
        l['file'] = os.path.join(RAW, key + '.mp3')
        if os.path.exists(l['file'] + '.json'):
            return
        async with sem:
            for k in range(5):
                try:
                    w, data = [], b''
                    async for c in edge_tts.Communicate(l['text'], v['voice'], rate=v['rate'], pitch=v['pitch'], boundary='WordBoundary').stream():
                        if c['type'] == 'audio':
                            data += c['data']
                        elif c['type'] == 'WordBoundary':
                            w.append([c['text'], c['offset'] / 1e7, (c['offset'] + c['duration']) / 1e7])
                    assert len(data) > 1000
                    open(l['file'], 'wb').write(data)
                    json.dump(w, open(l['file'] + '.json', 'w'))
                    return
                except Exception as e:
                    print('  Wiederholung', l['id'], str(e)[:80], flush=True)
                    await asyncio.sleep(2 * (k + 1))
            raise SystemExit('TTS fehlgeschlagen: ' + l['id'])
    await asyncio.gather(*[one(l) for l in L])


def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def main():
    L = parse()
    eigen = lambda l: any(os.path.exists(os.path.join(OUT, 'eigene', l['id'] + e)) for e in ('.mp3', '.wav'))
    asyncio.run(synth([l for l in L if not eigen(l)]))
    t, track, prev = .35, [], None
    for l in L:
        own = [os.path.join(OUT, 'eigene', l['id'] + e) for e in ('.mp3', '.wav')]
        own = [f for f in own if os.path.exists(f)]
        x = load(own[0] if own else l['file'])
        lv = np.abs(x); th = max(.006, lv.max() * .02)
        idx = np.where(lv > th)[0]
        a, b = max(0, idx[0] - int(.03 * SR)), min(len(x), idx[-1] + int(.09 * SR))
        x = x[a:b]
        act = np.abs(x)[np.abs(x) > .01]
        x *= .11 / max(1e-4, np.sqrt((act ** 2).mean()))
        n = int(.008 * SR); x[:n] *= np.linspace(0, 1, n); n = int(.04 * SR); x[-n:] *= np.linspace(1, 0, n)
        oj = os.path.join(OUT, 'eigene', l['id'] + '.json')
        if own and os.path.exists(oj):
            words = [[w, max(0, p - a / SR), min(len(x) / SR, q - a / SR)] for w, p, q in json.load(open(oj))]
        elif own:
            W = l['text'].split(); tot = sum(len(w) + 1.5 for w in W); c = 0; words = []
            for w in W:
                words.append([w, c / tot * len(x) / SR, (c + len(w)) / tot * len(x) / SR]); c += len(w) + 1.5
        else:
            words = [[w, max(0, p - a / SR), q - a / SR] for w, p, q in json.load(open(l['file'] + '.json'))]
        if prev:
            t += .16 + (.42 if prev['ch'] != l['ch'] else 0) + (.06 if prev['sp'] != l['sp'] else 0)
        l['t0'], l['t1'] = round(t, 3), round(t + len(x) / SR, 3)
        l['words'] = [[w, round(t + p, 3), round(t + q, 3)] for w, p, q in words]
        hop = SR // FPS_ENV
        m = len(x) // hop
        e = np.sqrt((x[:m * hop].reshape(m, hop) ** 2).mean(1))
        e = np.clip((e / (np.percentile(e, 92) + 1e-6)) ** .8, 0, 1)
        e = np.convolve(e, [.25, .5, .25], 'same')
        l['env'] = [round(float(q), 2) for q in e]
        track.append((l['t0'], x))
        t = l['t1'] + l['pause']
        prev = l
        l.pop('file', None)
    total = t + .8
    y = np.zeros(int(total * SR) + SR, np.float32)
    for t0, x in track:
        i = int(t0 * SR); y[i:i + len(x)] += x
    wavfile.write(os.path.join(OUT, 'voice.wav'), SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    json.dump(dict(total=round(total, 3), fps_env=FPS_ENV, lines=L), open(os.path.join(OUT, 'timeline.json'), 'w'), ensure_ascii=False)
    print('Zeilen', len(L), 'Laenge %d:%04.1f' % (total // 60, total % 60))
    c0 = None
    for l in L:
        if l['ch'] != c0:
            c0 = l['ch']; print('  %-12s ab %6.1f' % (c0, l['t0']))


main()
