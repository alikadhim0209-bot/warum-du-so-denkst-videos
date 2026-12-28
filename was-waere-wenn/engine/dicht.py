#!/usr/bin/env python3
"""Dichtere Fassung aus dem fertigen Film: ganze Saetze raus, Musik und Geraeusche werden neu gemischt (kein Sprung in der Musik).
python3 engine/dicht.py <ep> <film.mp4> <plan.txt> <aus.mp4> [plan|ton|bild|alles]
Plan, je Zeile: 'kapitel' | 'kapitel 1-4,7' | 'kapitel 5w1-5' (nur Woerter 1 bis 5 der Zeile 5). Reihenfolge frei. '@kapitel Titel' setzt eine Kapitelmarke."""
import sys, os, json, re, subprocess as sp
import numpy as np
from scipy.io import wavfile
ep, film, plan, aus = sys.argv[1:5]; was = sys.argv[5] if len(sys.argv) > 5 else 'alles'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = f'{R}/build/{ep}'; K = f'{R}/build/{ep}-dicht'; os.makedirs(K, exist_ok=True)
T = json.load(open(f'{R}/{ep}/timeline.json')); L = T['lines']; V2 = os.path.exists(B + '/events_v2.json'); E = json.load(open(B + ('/events_v2.json' if V2 else '/events.json'))); SH = [(s[0], s[1]) for s in E['shots']]
sr, V = wavfile.read(B + '/voice.wav'); V = V if V.ndim == 2 else np.stack([V, V], 1)
fps = 30 if was == 'plan' else eval(sp.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', film], capture_output=True, text=True).stdout.strip().strip(','))
ix = {(l['ch'], l['n']): i for i, l in enumerate(L)}


def P(i):  # Schnittstelle vor Zeile i
    if i >= len(L): return T['total']
    if i == 0: return 0.
    l = L[i]
    if l['ch'] != L[i - 1]['ch']: return min(t for s, t in SH if s.split('#')[0] == l['ch'])
    c = [t for s, t in SH if L[i - 1]['t1'] - .06 <= t <= l['t0'] + .02]
    return c[-1] if c else leise(L[i - 1]['t1'], l['t0'])


def leise(a, b):  # leiseste Stelle zwischen zwei Zeiten
    if b - a < .03: return (a + b) / 2
    x = V[int(a * sr):int(b * sr), 0].astype(float); w = int(.02 * sr)
    if len(x) <= w: return (a + b) / 2
    e = np.convolve(x ** 2, np.ones(w), 'valid'); return a + (int(np.argmin(e)) + w / 2) / sr


seg, kap = [], []  # [a, b] im alten Film
for z in open(plan):
    z = z.split('//')[0].strip()
    if not z: continue
    if z[0] == '@': kap.append((len(seg), z[1:].strip(), True)); continue
    ch, *r = z.split(); n = [l['n'] for l in L if l['ch'] == ch]; assert n, ch
    for q in (r[0].split(',') if r else [f'{n[0]}-{n[-1]}']):
        m = re.fullmatch(r'(\d+)w(\d+)-(\d+)', q)
        if m:
            i = ix[ch, int(m[1])]; w = L[i]['words']; u, v = int(m[2]), int(m[3])
            a = P(i) if u == 1 else leise(w[u - 2][2], w[u - 1][1]); b = P(i + 1) if v >= len(w) else leise(w[v - 1][2], w[v][1])
        else:
            u, _, v = q.partition('-'); v = v or u; a, b = P(ix[ch, int(u)]), P(ix[ch, int(v)] + 1)
        seg.append([a, b])
# Marken auf Segmentanfaenge, dann angrenzende Stuecke verbinden
mark = {k: t for k, t, _ in kap}; neu = []; kapz = []
D = None


def bilder(ts):  # Bildnummern der echten Schnitte (groesster Sprung in +-4 Bildern), in einem Durchgang ueber die Bildnummer
    F = {}; frag = {}
    for t in ts:
        f = round(t * fps)
        if t <= 0: F[t] = 0
        elif t >= T['total'] - .02: F[t] = int(T['total'] * fps)
        elif was == 'plan': F[t] = f
        else: frag[t] = f
    if frag:
        n = sorted({k for f in frag.values() for k in range(max(0, f - 9), f + 9)})
        sel = '+'.join(f'between(n,{max(0, f - 9)},{f + 8})' for f in sorted(set(frag.values())))
        open(K + '/s.txt', 'w').write(f"[0:v]select='{sel}',scale=96:54,format=gray[v]")
        r = sp.run(['ffmpeg', '-v', 'error', '-i', film, '-filter_complex_script', K + '/s.txt', '-map', '[v]', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], capture_output=True).stdout
        x = np.frombuffer(r, np.uint8).reshape(-1, 54 * 96).astype(float); assert len(x) == len(n), (len(x), len(n)); X = dict(zip(n, x))
        for t, f in frag.items():
            sh = any(abs(t - q) < .002 for _, q in SH); r = 4 if sh else 8  # auch Nahtstellen in Sprechpausen auf einen nahen Bildschnitt ziehen (sonst blitzt ein Einzelbild)
            d = {k: np.abs(X[k] - X[k - 1]).mean() for k in range(max(1, f - r), f + r + 1)}; k = max(d, key=d.get); F[t] = k if d[k] > max(3, 4 * np.median(list(d.values()))) else f
            if sh and F[t] == f and d[k] <= 3: print('kein klarer Schnitt bei %.2f' % t)
            if not sh and F[t] != f: print('Naht %.2f um %d Bilder auf den Bildschnitt gezogen' % (t, F[t] - f))
    return F


for i, (a, b) in enumerate(seg):
    if neu and abs(neu[-1][1] - a) < .002 : neu[-1][1] = b
    else: neu.append([a, b])
    if i in mark: kapz.append((a, len(neu) - 1, mark[i]))
Q = bilder({t for q in neu for t in q}); F = [(Q[a], Q[b]) for a, b in neu]; S = [(a / fps, b / fps) for a, b in F]; O = np.cumsum([0] + [b - a for a, b in S])
tot = float(O[-1]); print('Stuecke', len(S), 'neu %d:%05.2f alt %d:%05.2f' % (tot // 60, tot % 60, T['total'] // 60, T['total'] % 60))
km = [(float(O[k] + a - S[k][0]), t) for a, k, t in kapz]
for t, n in km: print('%d:%02d %s' % (max(0, t) // 60, max(0, t) % 60, n))
if was == 'plan': sys.exit()
json.dump(dict(stuecke=S, versatz=[float(o) for o in O], kapitel=km, bilder=F), open(K + '/schnitt.json', 'w'))
if was in ('ton', 'alles'):
    X = []; f = int(.012 * sr); ra = np.linspace(0, 1, f)[:, None]
    for (a, b), (a0, b0) in zip(F, neu):  # verschobene Bildnaht: Stimme trotzdem erst ab der Sprechpause (sonst Rest des vorigen Wortes)
        x = V[round(a / fps * sr):round(b / fps * sr)].astype(np.float32); s = round((b - a) / fps * sr) - len(x); x = np.pad(x, ((0, max(0, s)), (0, 0))); u = max(0, int((a0 - a / fps) * sr)); w = len(x) - max(0, int((b / fps - b0) * sr)); x[:u] = 0; x[w:] = 0; x[u:u + f] *= ra; x[w - f:w] *= ra[::-1]; X.append(x)
    pe = lambda y: 20 * np.log10(np.sqrt((y.astype(float) ** 2).mean()) / 32768 + 1e-6)
    for i in range(len(X) - 1):
        n = int(.07 * sr); u, w = pe(X[i][-n:-f]), pe(X[i + 1][f:n])
        if max(u, w) > -45: print('ACHTUNG Naht bei %.2f nicht in Stille: davor %.0f dB, danach %.0f dB (Wort abgeschnitten?)' % (O[i + 1], u, w))
    v = np.concatenate(X); wavfile.write(K + '/voice.wav', sr, v.astype(V.dtype) if V.dtype != np.float32 else v)
    M = sorted(E['mood']); mood, sfx, fz = [], [], []
    for (a, b), o in zip(S, O):
        c = [m for m in M if m[0] <= a + .05]; mood.append([float(o), c[-1][1] if c else 'keine', 's'])
        mood += [[float(m[0] - a + o), m[1], m[2]] for m in M if a + .05 < m[0] < b - .05]
        for z in ('raum', 'hall'):  # ab Folge 11: Raumklang und Hall gelten weiter, auch wenn sie vor dem Schnitt begonnen haben
            c = [e for e in E['sfx'] if e['name'] == z and e['t'] < a - .1]
            if c and not any(e['name'] == z and a - .1 <= e['t'] <= a + .1 for e in E['sfx']): sfx.append({**max(c, key=lambda e: e['t']), 't': float(o)})
        sfx += [{**e, 't': float(max(0, e['t'] - a) + o)} for e in E['sfx'] if a - .1 <= e['t'] < b - .1]
        fz += [[max(p, a) - a + o, min(q, b) - a + o] for p, q in E['freeze'] if q > a and p < b]
    # sehr kurze Musikstuecke (< 4 s) an der Naht: Stimmung davor laeuft weiter
    m2 = []
    for i, m in enumerate(mood):
        if m2 and m[1] == m2[-1][1]: continue
        m2.append(m)
    json.dump(dict(E, total=tot, sfx=sorted(sfx, key=lambda e: e['t']), mood=m2, freeze=fz, shots=[]), open(K + '/events.json', 'w'))
    print('Musik:', ' '.join('%d:%02d=%s' % (m[0] // 60, m[0] % 60, m[1]) for m in m2))
    sp.run([sys.executable, R + ('/engine/mix11.py' if V2 else '/engine/mix.py'), ep + '-dicht'], check=True, env={**os.environ, 'GRENZE': '0.80'})
if was in ('bild', 'alles'):
    G = [[F[0]]]  # Laeufe mit steigender Bildnummer; umgestellte Szenen brauchen einen eigenen Eingang
    for q in F[1:]:
        if q[0] >= G[-1][-1][1]: G[-1].append(q)
        else: G.append([q])
    z = [f"[{i}:v]select='" + '+'.join(f'between(n,{a},{b - 1})' for a, b in g) + f"',setpts=N/{fps}/TB[v{i}]" for i, g in enumerate(G)]
    z.append(''.join(f'[v{i}]' for i in range(len(G))) + f'concat=n={len(G)}:v=1:a=0[v]'); open(K + '/f.txt', 'w').write(';\n'.join(z))
    sp.run(['ffmpeg', '-v', 'error', '-y'] + ['-i', film] * len(G) + ['-i', K + '/mix.wav', '-filter_complex_script', K + '/f.txt', '-map', '[v]', '-map', f'{len(G)}:a', '-r', str(fps), '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '18', '-maxrate', '10M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', '%.4f' % tot, '-movflags', '+faststart', aus], check=True)
    # Nahtstellen als Bogen: je Naht 2 Bilder davor, 2 danach
    N = [round(o * fps) for o in O[1:-1]]
    if N:
        sel = '+'.join(f'between(n,{o - 2},{o + 1})' for o in N)
        sp.run(['ffmpeg', '-v', 'error', '-y', '-i', aus, '-vf', f"select='{sel}',scale=300:-1,tile=8x{(len(N) + 1) // 2}", '-frames:v', '1', aus[:-4] + '_naht.png'], check=True)
    for _ in range(3):  # Tonspitze in der fertigen Datei hoechstens -1.2 dBTP (AAC schwingt ueber)
        q = sp.run(['ffmpeg', '-hide_banner', '-nostats', '-i', aus, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
        I, pk = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', q)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', q)[-1]); print('Datei: %.1f LUFS, Spitze %.1f dBTP' % (I, pk))
        if pk <= -1.2: break
        g = globals().get('g', 0) + pk + 1.4; os.replace(aus, aus + '.alt.mp4')
        sp.run(['ffmpeg', '-v', 'error', '-y', '-i', aus + '.alt.mp4', '-i', K + '/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'volume=%.2fdB' % -g, '-c:a', 'aac', '-b:a', '192k', '-t', str(tot), '-movflags', '+faststart', aus], check=True); os.remove(aus + '.alt.mp4')
    print('fertig', aus)
