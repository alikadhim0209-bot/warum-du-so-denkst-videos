"""Zeitplan: schneidet die Stimmen in Zeilen, setzt sie auf die Zeitachse, Untertitel + Lippen.
Aufruf: python3 plan.py <build-ordner> [hawaii|kasse]   -> plan.json, stimme.wav (trocken), stimme_*.wav"""
import json, sys, os, subprocess, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); B = sys.argv[1]; os.makedirs(B, exist_ok=True); SR = 48000; FPS = 24
sys.path.insert(0, H); BUCH = __import__(sys.argv[2] if len(sys.argv) > 2 else 'hawaii'); FOLGE, EXTRA, FILTER, NACH, PRAE = BUCH.FOLGE, BUCH.EXTRA, BUCH.FILTER, getattr(BUCH, 'NACH', 4.8), getattr(BUCH, 'PRAE', ''); FPS = getattr(BUCH, 'FPS', 24); TEMPO = getattr(BUCH, 'TEMPO', 1.08)
def zeilen(n):
    W = json.load(open(f'{H}/stimme/{PRAE}{n}.json')); L = []; c = []
    for w in W: w['start'] /= TEMPO; w['end'] /= TEMPO
    for w in W:
        if w['text'] == 'pause]':
            if c: L.append(c); c = []
        elif not (w['text'].startswith('[') or w['text'].endswith(']')): c.append(w)
    if c: L.append(c)
    w = f'{B}/roh_{n}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{H}/stimme/{PRAE}{n}.mp3', '-af', f'atempo={TEMPO},' + FILTER[n], '-ar', str(SR), '-ac', '1', w], check=True); x = sf.read(w)[0]
    k = np.convolve(x**2, np.ones(960)/960, 'same'); out = []
    for i, l in enumerate(L):   # Schnitt an der leisesten Stelle zwischen den Zeilen
        lo = L[i-1][-1]['end'] - .05 if i else 0; hi = L[i+1][0]['start'] + .02 if i+1 < len(L) else len(x)/SR
        def leise(a, b):
            a, b = int(max(a, 0)*SR), int(min(b, len(x)/SR)*SR); return (a + int(np.argmin(k[a:b])))/SR if b - a > 200 else a/SR
        a = leise(max(lo, l[0]['start'] - .32), l[0]['start'] + .01) if i else max(0, l[0]['start'] - .1); b = leise(l[-1]['end'] - .04, min(hi, l[-1]['end'] + .32)) if i+1 < len(L) else len(x)/SR
        q = k[int(a*SR):int(b*SR)]; laut = np.where(q > max(1e-6, q.max()*2e-4))[0]; b = a + min(laut[-1]/SR + .06, b - a); a = a + max(0, laut[0]/SR - .05)
        s = x[int(a*SR):int(b*SR)].copy(); r = np.sqrt(np.mean(np.sort(s**2)[-len(s)//2:])); s *= .115/r; s = np.tanh(s*1.15)/1.15; f = min(480, len(s)//8); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); out.append((s, a, l))
    return out
def telefon(s):   # einzelne Zeilen durchs Telefon oder Radio: TELEFON = {'K3', 'D1'} im Drehbuch
    from scipy.signal import butter, sosfilt
    y = sosfilt(butter(3, [320, 3300], 'bandpass', fs=SR, output='sos'), s); r = lambda q: np.sqrt(np.mean(np.sort(q**2)[-len(q)//2:])); return np.tanh(y*r(s)/max(r(y), 1e-6)*1.1)/1.1
Z = {n: zeilen(n) for n in FILTER}
VOK = {'a': (1, 0), 'ä': (.85, .2), 'e': (.5, .35), 'i': (.28, .6), 'o': (.72, 0), 'ö': (.55, 0), 'u': (.36, 0), 'ü': (.33, 0), 'y': (.3, .3), 'm': (0, 0), 'b': (0, 0), 'p': (0, 0), 'f': (.1, .3), 'w': (.12, .3), 'v': (.1, .3)}
t = 0; plan = dict(fps=FPS, zeilen={}, unter=[]); spur = {n: [] for n in FILTER}
for n, i, p in FOLGE:
    t += p; key = f'{n[0].upper()}{i}' if n in Z else n
    if n not in Z: plan['zeilen'][key] = dict(a=round(t, 3), b=round(t + EXTRA[n], 3)); t += EXTRA[n]; continue
    s, a0, W = Z[n][i]; s = telefon(s) if key in getattr(BUCH, 'TELEFON', ()) else s; d = len(s)/SR; spur[n].append((t, np.tanh(s*getattr(BUCH, 'LAUT', {}).get(key, 1)*1.2)/1.2)); ws = [dict(t=w['text'], a=round(t + max(0, w['start'] - a0), 3), b=round(t + min(d, w['end'] - a0), 3)) for w in W if w['text'] != '…']
    for w, x in zip(ws, ws[1:]):   # Zeitmarken der Stimme sind manchmal verdreht
        if w['b'] <= w['a']: w['b'] = x['a']
    plan['zeilen'][key] = dict(a=round(t, 3), b=round(t + d, 3), wer=n, w=ws)
    # Untertitel: Haeppchen bis 4 Woerter / Satzende
    c = []
    for q, w in enumerate(ws):
        c.append(w); txt = ' '.join(x['t'] for x in c); nx = ws[q+1] if q+1 < len(ws) else None
        if nx is None or w['t'][-1] in '.?!' or w['b'] - c[0]['a'] > .3 and (len(c) >= 4 or len(txt) + len(nx['t']) > (27 if q + 2 == len(ws) else 21) or nx['a'] - w['b'] > .35): plan['unter'].append(dict(a=c[0]['a'], b=w['b'], t=txt, wer=n)); c = []
    # Lippen
    N = int(d*FPS) + 2; o = np.zeros(N); za = np.zeros(N); env = np.array([np.sqrt(np.sum(s[max(0, int((k/FPS-.03)*SR)):int((k/FPS+.045)*SR)]**2)/3600 + 1e-9) for k in range(N)]); env = np.clip(env/.12, 0, 1.25)
    for w in ws:
        ch = [c for c in w['t'].lower() if c.isalpha()]
        for k in range(N):
            u = (k/FPS + t - w['a'])/max(w['b'] - w['a'], .05)
            if 0 <= u < 1 and ch: v = VOK.get(ch[int(u*len(ch))], (.26, .18)); o[k], za[k] = v
    g = lambda x: np.convolve(np.pad(x, 1, 'edge'), [.22, .56, .22], 'valid'); plan['zeilen'][key]['offen'] = [round(float(x), 2) for x in np.clip(g(o)*(.35 + .75*env)*(env > .06), 0, 1.1)]; plan['zeilen'][key]['zaehne'] = [round(float(x), 2) for x in g(za)*np.clip(env, 0, 1)]
    t += d
U = plan['unter']
for a, b in zip(U, U[1:]): a['b'] = b['a'] if b['a'] - a['b'] < .45 else a['b'] + .22
U[-1]['b'] += .1; plan['ende'] = round(t, 3); plan['dauer'] = round(t + NACH, 3)
tot = np.zeros(int(plan['dauer']*SR) + SR)
for n, L in spur.items():
    y = np.zeros_like(tot)
    for a, s in L: i = int(a*SR); y[i:i+len(s)] += s
    sf.write(f'{B}/spur_{n}.wav', y, SR)
json.dump(plan, open(f'{B}/plan.json', 'w'), ensure_ascii=False); print('Dauer', plan['dauer'], 'Bilder', int(plan['dauer']*FPS)); print(' | '.join(f"{k} {v['a']:.1f}-{v['b']:.1f}" for k, v in plan['zeilen'].items()))
