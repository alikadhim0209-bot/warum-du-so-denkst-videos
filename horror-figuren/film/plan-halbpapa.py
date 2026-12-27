"""Zeitplan fuer „Papa, warum siehst du so aus?“: Zeilen, Bildstellen, Wiederholungen, Gleichzeitiges, Einstellungen, Teile.
Aufruf: python3 film/plan-halbpapa.py <build-ordner>  -> plan.json, spur_*.wav, horror-figuren/halbpapa-einstellungen.md"""
import json, sys, os, subprocess, re, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
H = os.path.dirname(os.path.abspath(__file__)); B = sys.argv[1]; os.makedirs(B, exist_ok=True); SR = 48000; FPS = 30; sys.path.insert(0, H)
import halbpapa as BUCH; FILTER, PRAE, TEL = BUCH.FILTER, BUCH.PRAE, set(BUCH.TELEFON)
def zeilen(n):   # wie film/plan.py
    W = json.load(open(f'{H}/stimme/{PRAE}{n}.json')); L = []; c = []
    for w in W:
        if w['text'] == 'pause]':
            if c: L.append(c); c = []
        elif not (w['text'].startswith('[') or w['text'].endswith(']')): c.append(w)
    if c: L.append(c)
    w = f'{B}/roh_{n}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{H}/stimme/{PRAE}{n}.mp3', '-af', FILTER[n], '-ar', str(SR), '-ac', '1', w], check=True); x = sf.read(w)[0]
    k = np.convolve(x**2, np.ones(960)/960, 'same'); out = []
    for i, l in enumerate(L):
        lo = L[i-1][-1]['end'] - .05 if i else 0; hi = L[i+1][0]['start'] + .02 if i+1 < len(L) else len(x)/SR
        def leise(a, b):
            a, b = int(max(a, 0)*SR), int(min(b, len(x)/SR)*SR); return (a + int(np.argmin(k[a:b])))/SR if b - a > 200 else a/SR
        a = leise(max(lo, l[0]['start'] - .32), l[0]['start'] + .01) if i else 0; b = leise(l[-1]['end'] - .04, min(hi, l[-1]['end'] + .32)) if i+1 < len(L) else len(x)/SR
        q = k[int(a*SR):int(b*SR)]; laut = np.where(q > max(1e-6, q.max()*2e-4))[0]; b = a + min(laut[-1]/SR + .06, b - a); a = a + max(0, laut[0]/SR - .05)
        s = x[int(a*SR):int(b*SR)].copy(); r = np.sqrt(np.mean(np.sort(s**2)[-len(s)//2:])); s *= .115/r; s = np.tanh(s*1.15)/1.15; f = min(480, len(s)//8); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); out.append((s, a, l))
    os.remove(w); return out
def telefon(s): y = sosfilt(butter(3, [320, 3300], 'bandpass', fs=SR, output='sos'), s); r = lambda q: np.sqrt(np.mean(np.sort(q**2)[-len(q)//2:])); return np.tanh(y*r(s)/max(r(y), 1e-6)*1.1)/1.1
def wand(s, f=700): y = sosfilt(butter(3, f, 'lowpass', fs=SR, output='sos'), s); return y*.9
Z = {n: zeilen(n) for n in FILTER}; VON = {'E': 'erz', 'K': 'kopie', 'D': 'du', 'N': 'notruf', 'P': 'papa'}
VOK = {'a': (1, 0), 'ä': (.85, .2), 'e': (.5, .35), 'i': (.28, .6), 'o': (.72, 0), 'ö': (.55, 0), 'u': (.36, 0), 'ü': (.33, 0), 'y': (.3, .3), 'm': (0, 0), 'b': (0, 0), 'p': (0, 0), 'f': (.1, .3), 'w': (.12, .3), 'v': (.1, .3)}
P = .9
# 'E0' Zeile nach P Sekunden | 'E0/.2' eigene Pause | 'name=1.4' Bildstelle | 'K5&P1' gleichzeitig mit P1 | 'K0b' = K0 noch einmal (dieselbe Aufnahme)
FOLGE = '''anf=1.5 E0/.1 b1=1.6 E1/.4 haus=4.6 E2/.1~6:1.4:knallt E3 E4 tippt=1.2 still=1.6 pling=1.0 E5/.2 waehlt=3.8 K0/.1 E6 D0 E7~7:1.4:tickte D1/.4 E8 tick=1.4 gehen=4.0 E9/.1~6:1.3:knarre treppe=3.4 K1/.3 E10 E11/.8 half=2.0 E12/.3 zurueck=3.8 N0/.4 D2 N1 K2/.5 N2 D3 N3 schrei=.8 P0/.1 E13/.4~9:1.4:dschlag lauscht=2.4 klinke=3.2 E14/.2 schlag=2.4
still2=4.4 K2b/.1 K2t&K2b gleich=2.4 E15/.2 E16 E17 E18 still3=2.0 arm=4.8 E19/.2 stoss=3.0 K3/.3 pust=1.4 E20/.1 wahl=3.2 E21/.1~5:1.5:ringt fenster=5.4 E22/.2 E23 E24 kipp=2.2 E25/.4 K4/.7 E26/.8 presst=2.4 schwarz=.334 renn0=5.6 E27/.1 renn1=4.8 schatten=4.2 E28/.2 klettern=5.6 E29/.1 still4=5.0 rums=2.0 P1/.3 K5&P1 E30/.5 ende2=4.0
daumen=1.8 E31/.1 K0b/.4 E32/.2 E33 klapp=2.2 E34/.1 lang=4.2 dach=3.6 still5=1.8 kopf=2.8 leer=2.0 P2/.3 E35 auf=2.8 P3/.3 P4 wenden=3.6 klopf=1.6 E36/.2 P5 E37 D4 schalter=1.2 E38/.1 licht=2.6 E39/.1 asche=2.0 D5/.4 P6 inne=1.6 P7/.2 klingel=1.8 E40/.2 nimmt=2.4 D6/.2 starr=2.2 E41/.2 E42 kante=1.8 E43/.2 E44 mund=1.0 K2c/.2 haelt=1.8 E45/.3 klick=1.2 reiss=2.0 ende=6.2'''.split()
t = 0; plan = dict(fps=FPS, zeilen={}, unter=[], E={}); spur = {}
def dazu(n, a, s): spur.setdefault(n, []).append((a, s))
for w0 in FOLGE:
    if '=' in w0: n, d = w0.split('='); plan['E'][n] = [round(t, 3), round(t + float(d), 3)]; t += float(d); continue
    lu = re.findall(r'~(\d+):([\d.]+):(\w+)', w0); w0 = w0.split('~')[0]   # ~6:1.3:knallt = vor Wort 6 kommt 1,3 s Luft, in der das Geraeusch allein zu hoeren ist (Regel 52)
    m = re.match(r'(\w\d+)(\w?)(?:/([\d.]+))?(?:&(\w+))?$', w0); key, zus, p, mit = m[1] + m[2], m[2], float(m[3]) if m[3] else P, m[4]; base = m[1]; n = VON[base[0]]; s, a0, W = Z[n][int(base[1:])]; d = len(s)/SR
    ta = plan['zeilen'][mit]['a'] if mit else t + p; W = [dict(x) for x in W]
    for i_, l_, nm in lu[::-1]:
        i_, l_ = int(i_), float(l_); q0, q1 = int((W[i_-1]['end'] - a0 - .02)*SR), int((W[i_]['start'] - a0 + .01)*SR); q1 = max(q1, q0 + 960); k_ = np.convolve(s[q0:q1]**2, np.ones(480)/480, 'same'); q = q0 + int(k_.argmin()); f_ = min(240, q); l2, r2 = s[:q].copy(), s[q:].copy(); l2[-f_:] *= np.linspace(1, 0, f_); r2[:f_] *= np.linspace(0, 1, f_); s = np.concatenate([l2, np.zeros(int(l_*SR)), r2])
        for x in W[i_:]: x['start'] += l_; x['end'] += l_
        for x in W[:i_]: x['end'] = min(x['end'], q/SR + a0)
        plan['E'][nm] = [round(ta + q/SR, 3), round(ta + q/SR + l_, 3)]
    d = len(s)/SR; wer = {'K0b': 'kopie', 'K2b': 'handy', 'K2t': 'kopie', 'K2c': 'du', 'K0': 'fern', 'D1': 'fern', 'D6': 'fern', 'K2': 'kopie'}.get(key, n)
    ton = telefon(s) if base in TEL or key in ('K2b', 'K0b') else s; sp = f'{n}_tel' if base in TEL or key in ('K2b', 'K0b') else n
    if key in ('K1', 'K2', 'K2t', 'K3'): ton = .55*s + .6*wand(s, 1100); sp = 'kopie_tuer'
    if key == 'P0': ton = wand(s, 620)*1.7 + .10*s; sp = 'papa_keller'
    if key == 'K0': dazu('kopie_tuer', ta + .16, np.tanh(wand(s, 520)*.75))   # dieselbe Stimme noch einmal gedaempft durch den Fussboden
    if key == 'K5': sp = 'kopie_rechts'
    if key == 'P1': sp = 'papa_links'
    dazu(sp, ta, np.tanh(ton*1.2)/1.2); ws = [dict(t=w['text'], a=round(ta + max(0, w['start'] - a0), 3), b=round(ta + min(d, w['end'] - a0), 3)) for w in W if w['text'] != '…']
    for w, x in zip(ws, ws[1:]):
        if w['b'] <= w['a']: w['b'] = x['a']
    z = plan['zeilen'][key] = dict(a=round(ta, 3), b=round(ta + d, 3), wer=wer, w=ws)
    if not mit:
        c = []
        for q, w in enumerate(ws):
            c.append(w); txt = ' '.join(x['t'] for x in c); nx = ws[q+1] if q+1 < len(ws) else None
            if nx is None or w['t'][-1] in '.?!' or w['b'] - c[0]['a'] > .3 and (len(c) >= 4 or len(txt) + len(nx['t']) > (27 if q + 2 == len(ws) else 21) or nx['a'] - w['b'] > .35): plan['unter'].append(dict(a=c[0]['a'], b=w['b'], t=txt, wer=n, key=key)); c = []
    N = int(d*FPS) + 2; o = np.zeros(N); za = np.zeros(N); env = np.array([np.sqrt(np.sum(s[max(0, int((k/FPS-.03)*SR)):int((k/FPS+.045)*SR)]**2)/3600 + 1e-9) for k in range(N)]); env = np.clip(env/.12, 0, 1.25)
    for w in ws:
        ch = [c for c in w['t'].lower() if c.isalpha()]
        for k in range(N):
            u = (k/FPS + ta - w['a'])/max(w['b'] - w['a'], .05)
            if 0 <= u < 1 and ch: v = VOK.get(ch[int(u*len(ch))], (.26, .18)); o[k], za[k] = v
    g = lambda x: np.convolve(np.pad(x, 1, 'edge'), [.22, .56, .22], 'valid'); z['offen'] = [round(float(x), 2) for x in np.clip(g(o)*(.35 + .75*env)*(env > .06), 0, 1.1)]; z['zaehne'] = [round(float(x), 2) for x in g(za)*np.clip(env, 0, 1)]
    if not mit: t = ta + d
U = plan['unter']
for a, b in zip(U, U[1:]): a['b'] = b['a'] if b['a'] - a['b'] < .45 else a['b'] + .22
plan['ende'] = plan['dauer'] = round(t, 3)
for n, L in spur.items():
    y = np.zeros(int((t + 1)*SR))
    for a, s in L: i = int(a*SR); y[i:i+len(s)] += s[:len(y)-i]
    sf.write(f'{B}/spur_{n}.wav', y, SR)
T = lambda n: plan['E'][n][0]; plan['teile'] = [[0, T('still2')], [T('still2'), T('daumen')], [T('daumen'), plan['dauer']]]
# ------------------------------------------------------------ Einstellungen: name | Beginn | Ort | weit/halb/nah | was man sieht | Haende und Griffe
def zeit(x):
    m = re.match(r'(\w+?)(?::(\d+))?([+-][\d.]+)?$', x); n = m[1]; q = plan['E'].get(n); a = q[0] if q else plan['zeilen'][n]['w'][int(m[2] or 0)]['a'] - .08; return a + float(m[3] or 0)
if os.path.exists(f'{H}/einst-halbpapa.txt'):
    BI = []
    for z in open(f'{H}/einst-halbpapa.txt'):
        if not z.strip() or z[0] == '#': continue
        q = [x.strip() for x in z.split('|')] + ['']*3; BI.append(dict(name=q[0], a=round(round(zeit(q[1])*FPS)/FPS, 4), ort=q[2], gr=q[3], text=q[4], hand=q[5]))
    BI[0]['a'] = 0
    for i, b in enumerate(BI): b['nr'] = i + 1; b['b'] = BI[i+1]['a'] if i + 1 < len(BI) else plan['dauer']; assert b['b'] > b['a'] + .3, (b['name'], b['a'], b['b'])
    plan['bilder'] = BI; S = {g: sum(b['b'] - b['a'] for b in BI if b['gr'] == g) for g in ('weit', 'halb', 'nah')}; D = plan['dauer']; F = []
    alt = None; GES = set()
    for i, b in enumerate(BI):
        d = b['b'] - b['a']
        if b['gr'] == 'nah' and d > 2.75: F.append(f"nah zu lang: {b['nr']} {b['name']} {d:.1f}")
        if i and b['gr'] == BI[i-1]['gr'] == 'nah': F.append(f"zwei nah: {b['nr']} {b['name']}")
        if b['ort'] not in GES and (b['gr'] != 'weit' or d < 1.95) and b['ort'] != 'schwarz': F.append(f"Ort beginnt nicht weit: {b['nr']} {b['name']} {b['gr']} {d:.1f}")
        if d > 6.6: F.append(f"lang: {b['nr']} {b['name']} {d:.1f}")
        GES.add(b['ort']); alt = b['ort'] if b['ort'] != 'schwarz' else alt
    print(len(BI), 'Einstellungen', {k: f'{v:.0f}s {100*v/D:.0f}%' for k, v in S.items()}); print('\n'.join(F)); mm = lambda x: f'{int(x//60)}:{x%60:04.1f}'
    with open(f'{H}/../halbpapa-einstellungen.md', 'w') as f:
        f.write(f'# Einstellungen „Papa, warum siehst du so aus?“ (halbpapa)\n\nLänge {mm(D)} · {len(BI)} Einstellungen · weit {100*S["weit"]/D:.0f} %, halbweit {100*S["halb"]/D:.0f} %, nah {100*S["nah"]/D:.0f} % der Zeit\nTeile: ' + ' · '.join(f'{i+1}: {mm(a)}–{mm(b)} ({b-a:.0f} s)' for i, (a, b) in enumerate(plan['teile'])) + '\n\n' + open(f'{H}/einst-halbpapa-kopf.md').read() + '\n| Nr | Zeit | Dauer | Ort | Größe | Bild | Hände, Berührung |\n|---|---|---|---|---|---|---|\n' + '\n'.join(f"| {b['nr']} | {mm(b['a'])} | {b['b']-b['a']:.1f} | {b['ort']} | {b['gr']} | {b['text']} | {b['hand']} |" for b in BI) + '\n')
json.dump(plan, open(f'{B}/plan.json', 'w'), ensure_ascii=False); print('Dauer', plan['dauer'], 'Teile', [round(b - a, 1) for a, b in plan['teile']])
if '-w' in sys.argv:
    for k, z in plan['zeilen'].items(): print(k, f"{z['a']:.1f}-{z['b']:.1f}", ' '.join(f"{i}{w['t']}" for i, w in enumerate(z['w'])))
