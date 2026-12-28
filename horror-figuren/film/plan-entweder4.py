"""Zeitplan fuer Fassung 3 von "Entweder, oder": python3 film/plan-entweder4.py <build> <ordner-neue-aufnahmen>  -> plan.json, spur_*.wav (gleiches Format wie plan.py)"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import entweder4 as BU
B, ST = sys.argv[1], sys.argv[2]; os.makedirs(B, exist_ok=True); SR = 48000; FPS = BU.FPS; ROLLEN = ('hana', 'ken', 'erika', 'mila', 'links', 'rechts')
def lade(p, n):
    w = f'{B}/roh_{n}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', BU.FILTER, '-ar', str(SR), '-ac', '1', w], check=True); return sf.read(w)[0]
def fertig(x, a, b, W):
    k = np.convolve(x**2, np.ones(960)/960, 'same'); q = k[int(a*SR):int(b*SR)]; laut = np.where(q > max(1e-6, q.max()*2e-4))[0]; b = min(b, a + laut[-1]/SR + .06); a = a + max(0, laut[0]/SR - .05)
    s = x[int(a*SR):int(b*SR)].copy(); r = np.sqrt(np.mean(np.sort(s**2)[-len(s)//2:])); s *= .115/r; s = np.tanh(s*1.15)/1.15; f = min(480, len(s)//8); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); return s, a, W
C = {}
for n in ROLLEN:   # alte Zeilen
    W = json.load(open(f'{H}/stimme/entweder3-{n}.json')); L = []; c = []
    for w in W + [dict(text='pause]')]:
        if w['text'] == 'pause]': L += [c] if c else []; c = []
        elif not (w['text'].startswith('[') or w['text'].endswith(']')): c.append(w)
    x = lade(f'{H}/stimme/entweder3-{n}.mp3', n); k = np.convolve(x**2, np.ones(960)/960, 'same')
    def leise(a, b): a, b = int(max(a, 0)*SR), int(min(b, len(x)/SR)*SR); return (a + int(np.argmin(k[a:b])))/SR if b - a > 200 else a/SR
    for i, l in enumerate(L):
        key = f'{n[0].upper()}{i}'; lo = L[i-1][-1]['end'] - .05 if i else 0
        if key in BU.HALB: nx = l[BU.HALB[key] + 1]; l = l[:BU.HALB[key] + 1]; hi = nx['start'] + .02
        else: hi = L[i+1][0]['start'] + .02 if i+1 < len(L) else len(x)/SR
        a = leise(max(lo, l[0]['start'] - .32), l[0]['start'] + .01) if i else max(0, l[0]['start'] - .1); b = leise(l[-1]['end'] - .04, min(hi, l[-1]['end'] + .32)); C[key] = (n, *fertig(x, a, b, [dict(t=w['text'], a=w['start'], b=w['end']) for w in l if w['text'] != '…']))
RO = {}
for key, (n, d, a, b, txt) in BU.NEU.items():
    if d not in RO: RO[d] = (lade(f'{ST}/{d}.mp3', d), [w for w in json.load(open(f'{ST}/{d}.json')) if not w['text'].startswith('[') and not w['text'].endswith(']')])
    x, W = RO[d]; w = [q for q in W if a - .06 <= q['start'] < b - .02 and any(c.isalpha() for c in q['text'])]; t = [q for q in txt.split() if any(c.isalpha() for c in q)]; assert len(w) == len(t), (key, [q['text'] for q in w], t)
    g = d in BU.GENAU; C[key] = (n, *fertig(x, max(0, a - (0 if g else .10)), min(len(x)/SR, b + (0 if g else .14)), [dict(t=u, a=q['start'], b=q['end']) for u, q in zip(t, w)]))
VOK = {'a': (1, 0), 'ä': (.85, .2), 'e': (.5, .35), 'i': (.28, .6), 'o': (.72, 0), 'ö': (.55, 0), 'u': (.36, 0), 'ü': (.33, 0), 'y': (.3, .3), 'm': (0, 0), 'b': (0, 0), 'p': (0, 0), 'f': (.1, .3), 'w': (.12, .3), 'v': (.1, .3)}
Z = {}; spur = {n: [] for n in ROLLEN}; t = 0
def satz(key, t):
    n, s, a0, W = C[key]; d = len(s)/SR; g = BU.LAUT.get(key, 1); spur[n].append((t, s*g if g <= 1 else np.tanh(s*g*1.2)/1.2*(1 + .28*(g - 1)))); ws = [dict(t=w['t'], a=round(t + max(0, w['a'] - a0), 3), b=round(t + min(d, w['b'] - a0), 3)) for w in W]
    for w, x in zip(ws, ws[1:]):
        if w['b'] <= w['a']: w['b'] = x['a']
    N = int(d*FPS) + 2; o = np.zeros(N); za = np.zeros(N); env = np.array([np.sqrt(np.sum(s[max(0, int((k/FPS-.03)*SR)):int((k/FPS+.045)*SR)]**2)/3600 + 1e-9) for k in range(N)]); env = np.clip(env/.12, 0, 1.25)
    for w in ws:
        ch = [c for c in w['t'].lower() if c.isalpha()]
        for k in range(N):
            u = (k/FPS + t - w['a'])/max(w['b'] - w['a'], .05)
            if 0 <= u < 1 and ch: o[k], za[k] = VOK.get(ch[int(u*len(ch))], (.26, .18))
    f = lambda x: np.convolve(np.pad(x, 1, 'edge'), [.22, .56, .22], 'valid'); Z[key] = dict(a=round(t, 3), b=round(t + d, 3), wer=n, w=ws, offen=[round(float(x), 2) for x in np.clip(f(o)*(.35 + .75*env)*(env > .06), 0, 1.1)], zaehne=[round(float(x), 2) for x in f(za)*np.clip(env, 0, 1)]); return d
for q in BU.FOLGE:
    if q[0] in C: t += q[1]; t += satz(q[0], t); continue
    Z[q[0]] = dict(a=round(t, 3), b=round(t + q[1], 3)); X = q[2] if len(q) > 2 else {}
    if isinstance(X, str): X = {k: C[k][2] + q[3] for k, v in BU.NEU.items() if v[1] == X[1:] and k not in [f[0] for f in BU.FOLGE]}   # Aufnahme am Stueck: jeder Satz genau an seiner Stelle
    [satz(k, t + d) for k, d in X.items()]; t += q[1]
for k, (n, d) in BU.MIT.items(): satz(k, Z[n]['a'] + d)
# Das Lachen im Block LACHT: aus lach1/lach2, Schnitte in LACHER = [(Datei, von, bis, Versatz, Pegel)]
LH = np.zeros(1)
for d, a, b, v, g0, g1 in BU.LACHER: x = RO[d][0] if d in RO else lade(f'{ST}/{d}.mp3', d); s = x[int(a*SR):int(b*SR)].copy(); s[:480] *= np.linspace(0, 1, 480); s[-960:] *= np.linspace(1, 0, 960); s = np.tanh(s*np.linspace(g0, g1, len(s))); s = s/max(.86, np.abs(s).max())*.86; q0, dq = BU.LACHPAUSE; en = np.convolve(s**2, np.ones(1920), 'same'); j = int((q0 - .12)*SR) + int(np.argmin(en[int((q0 - .12)*SR):int((q0 + .12)*SR)])); print('Atempause bei', round(j/SR, 3), 'Pegel', round(float(np.sqrt(en[j]/1920)), 4)); s[j-480:j] *= np.linspace(1, 0, 480); s[j:j+480] *= np.linspace(0, 1, 480); s = np.concatenate([s[:j], np.zeros(int(dq*SR)), s[j:]]); spur['hana'].append((Z['LACHT']['a'] + v, s)); LH = np.array([np.sqrt(np.mean(s[int(k/FPS*SR):int((k + 1)/FPS*SR)]**2)) for k in range(int(len(s)/SR*FPS))]); LH = LH/np.percentile(LH, 95)
Z['LACHT']['lach'] = [round(float(q), 2) for q in np.clip(LH, 0, 1.2)]; Z['LACHT']['lach0'] = round(Z['LACHT']['a'] + BU.LACHER[0][3], 3)
Z['LACHT']['stiche'] = list(BU.STICHE)
plan = dict(fps=FPS, zeilen=dict(sorted(Z.items(), key=lambda q: q[1]['a'])), unter=[], ende=round(t, 3), dauer=round(t + BU.NACH, 3)); tot = np.zeros(int(plan['dauer']*SR) + SR)
for n, L in spur.items():
    y = np.zeros_like(tot)
    for a, s in L: i = int(a*SR); y[i:i+len(s)] += s
    sf.write(f'{B}/spur_{n}.wav', y, SR, subtype='FLOAT')
json.dump(plan, open(f'{B}/plan.json', 'w'), ensure_ascii=False); print('Dauer', plan['dauer'], 'Bilder', int(plan['dauer']*FPS)); print(' | '.join(f"{k} {v['a']:.1f}-{v['b']:.1f}" for k, v in plan['zeilen'].items()))
db = lambda s: 20*np.log10(np.sqrt(np.mean(np.sort(s**2)[-len(s)//2:]))); h = sf.read(f'{B}/spur_hana.wav')[0]; print('Fuenf dB', [round(float(db(h[int(Z[k]['a']*SR):int(Z[k]['b']*SR)])), 1) for k in ('T1', 'T2', 'T3', 'T4', 'T5')], 'Spitze', round(float(np.abs(h).max()), 2))
