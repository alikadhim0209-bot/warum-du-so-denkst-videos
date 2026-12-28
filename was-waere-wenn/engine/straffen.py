#!/usr/bin/env python3
"""Fertige Folge kuerzen, ohne den Ton zu zerschneiden: Bild wird an Einstellungswechseln geschnitten, der Ton aus Stimme, Musik
und Geraeuschen neu gemischt (Musik laeuft durch).

  python3 engine/straffen.py <plan.json> plan            nur rechnen: Laenge, Naehte, Kapitel, Text der neuen Fassung
  python3 engine/straffen.py <plan.json> ton             voice.wav + events.json der Kurzfassung schreiben (danach engine/mix.py)
  python3 engine/straffen.py <plan.json> bild <aus.mp4>  Bild schneiden und mit mix.wav zusammensetzen

plan.json: { "ep": "ep03-x", "film": "G3.mp4", "build": "build/ep03-x", "neu": "build/ep03-kurz",
  "raus": ["regel.5-11", "zuhause", "fest.3:0-5"],   Zeilen, ganze Kapitel oder Woerter [von, bis) einer Zeile
  "folge": ["hook", "kuchen", "tafel", ...],          nur wenn Kapitel die Plaetze tauschen: alle Kapitel in neuer Reihenfolge
  "pause": { "regel.4": 0.5 },                        Stille nach dieser Zeile auf hoechstens so viele Sekunden kuerzen
  "vorn": [[905.97, 52], ...],                        Vorspann: ab Sekunde 0 erst diese Bilder (Filmzeit, Anzahl), dann weiter wie im Original
  "klang": [[0.1, 903.94], ...], "klang_weg": [[0, 2]],  Geraeusche dazu: neue Zeit, Originalzeit / Bereich leeren
  "kapitel": [["hook.1", "Name"], ...] }
Voraussetzung in <build>: timeline.json, voice.wav und events_v2.json der Originalfassung (engine/cli.js events)."""
import sys, os, re, json, subprocess
import numpy as np
from scipy.io import wavfile
P = json.load(open(sys.argv[1])); CMD = sys.argv[2]; B, NEU = P['build'], P['neu']; FPS, SR = 30, 48000
TL = json.load(open(B + '/timeline.json')); L = TL['lines']; E = json.load(open(B + '/events_v2.json')); S = [s[1] for s in E['shots']]; IX = {l['id']: i for i, l in enumerate(L)}
weg, worte = set(), {}
for r in P['raus']:
    m = re.fullmatch(r'(\w+)(?:\.(\d+)(?:-(\d+))?)?(?::(\d+)-(\d+))?', r); assert m, r; ch, a, b, w0, w1 = m.groups()
    if w0: worte[f'{ch}.{a}'] = (int(w0), int(w1)); continue
    ids = [l['id'] for l in L if l['ch'] == ch and (a is None or int(a) <= l['n'] <= int(b or a))]; assert ids, r; weg |= set(ids)


def grenze(i):  # Schnittstelle zwischen Zeile i-1 und i
    if i == 0: return 0.
    if i == len(L): return TL['total']
    a, b = L[i - 1]['t1'], L[i]['t0']; k = [t for t in S if a - .05 <= t <= b + .08]
    if not k: warn.append('kein Einstellungswechsel vor ' + L[i]['id'])
    return k[-1] if k else b - .1


V = np.abs(wavfile.read(B + '/voice.wav')[1].astype(np.float32)); V = (V if V.ndim == 1 else V[:, 0]) / 32768; V = np.array([V[i:i + 480].max() for i in range(0, len(V) - 480, 480)])
def luecke(a, b):  # laengste stille Stelle um eine Satzgrenze (Wortzeiten sind ungenau); liegt dort ein Einstellungswechsel, dann genau der
    i0, i1 = int((a - .2) * 100), int((b + .6) * 100); best, s0 = (0, i0), None
    for i in range(i0, i1 + 1):
        still = i < i1 and V[i] < .02
        if still and s0 is None: s0 = i
        if not still and s0 is not None: best = max(best, (i - s0, s0)); s0 = None
    n, s = best; k = [t for t in S if s / 100 - .02 <= t <= (s + n) / 100 + .02]; t = k[-1] if k else (s + n) / 100 - min(.06, n / 200)
    warn.append('Satzschnitt bei %.2f: stille Luecke %.2f s, %s' % (t, n / 100, 'auf Einstellungswechsel' if k else 'mitten in der Einstellung')); return t


warn, IV = [], []  # behaltene Stuecke [von, bis) im Original
def dazu(a, b):
    if IV and abs(IV[-1][1] - a) < 1e-6: IV[-1][1] = b
    else: IV.append([a, b])
KAP = list(dict.fromkeys(l['ch'] for l in L)); REIHE = sorted((l for l in L if l['id'] not in weg), key=lambda l: (P.get('folge', KAP).index(l['ch']) if l['ch'] in P.get('folge', KAP) else 999, IX[l['id']]))
for l in REIHE:
    i = IX[l['id']]; a, b = grenze(i), grenze(i + 1)
    if l['id'] in P.get('pause', {}): b = min(b, l['t1'] + P['pause'][l['id']])
    if l['id'] in worte:
        x, y = worte[l['id']]; W = l['words']; p = a if x == 0 else luecke(W[x - 1][2], W[x][1]); q = b if y >= len(W) else luecke(W[y - 1][2], W[y][1])
        if p > a: dazu(a, p)
        if b > q: dazu(q, b)
    else: dazu(a, b)
def wechsel(f):  # harte Bildwechsel im Film nahe Bild f (Nummer des ersten Bildes der neuen Einstellung)
    n0 = max(0, f - 14); r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '%.4f' % max(0, (n0 - .5) / FPS), '-i', P['film'], '-an', '-frames:v', '28', '-vf', 'scale=96:54', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.uint8).reshape(-1, 54, 96).astype(np.float32); d = np.abs(np.diff(x, axis=0)).mean((1, 2)); return [n0 + i + 1 for i, v in enumerate(d) if v > max(4, 5 * np.median(d)) and v > 2.5 * max(d[i - 1] if i else 0, d[i + 1] if i + 1 < len(d) else 0)]  # Blenden zaehlen nicht


def einrasten(IV):  # auf den echten Bildwechsel ruecken, damit an keiner Naht ein Bild der entfernten Szene aufblitzt
    aus = []
    for i, (a, b) in enumerate(IV):
        a, b = round(a * FPS), round(b * FPS)
        if i or a:
            k = [f for f in wechsel(a) if a < f <= a + 10]
            if k: print('  Naht %d Anfang %+d Bilder' % (i, k[-1] - a)); a = k[-1]
        if i < len(IV) - 1:
            k = [f for f in wechsel(b) if b - 10 <= f < b]
            if k: print('  Naht %d Ende %+d Bilder' % (i, k[0] - b)); b = k[0]
        w = [w for l in L for w in l['words'] if a / FPS - .4 < w[1] < b / FPS + .4 and l['id'] not in weg]
        [print('  !! Wort angeschnitten:', q, a / FPS, b / FPS) for q in w if q[1] + .04 < a / FPS < q[2] or q[1] < b / FPS < q[2] - .04]; aus.append([a / FPS, b / FPS])
    return aus


CF = NEU + '/nahtstellen.json'; KEY = [[round(a, 3), round(b, 3)] for a, b in IV]
if os.path.exists(CF) and json.load(open(CF))['key'] == KEY: IV = json.load(open(CF))['iv']
else: IV = einrasten(IV); os.makedirs(NEU, exist_ok=True); json.dump(dict(key=KEY, iv=IV), open(CF, 'w'))
O = np.r_[0, np.cumsum([b - a for a, b in IV])]


def neu(t):  # Originalzeit -> neue Zeit oder None
    for (a, b), o in zip(IV, O):
        if a - 1e-6 <= t < b: return float(o + t - a)


def erst(l):  # neue Anfangszeit einer Zeile, auch wenn ihre ersten Woerter fehlen
    return next((neu(t) for t in [grenze(IX[l['id']]), l['t0']] + [w[1] + .02 for w in l['words']] if neu(t) is not None), 0)


mmss = lambda t: '%d:%02d' % (t // 60, t % 60)
print('neu %s statt %s, %d Stuecke' % (mmss(O[-1]), mmss(TL['total']), len(IV))); [print('  !', w) for w in warn]
if CMD == 'plan':
    print('Naehte:', ' '.join('%s(%.2f>%.2f)' % (mmss(o), IV[i][1], IV[i + 1][0]) for i, o in enumerate(O[1:-1])))
    for l in REIHE:
        t = erst(l)
        print('%6s %-13s %s: %s%s' % (mmss(t or 0), l['id'], l['sp'], l['text'], '   [Woerter raus: %s]' % (worte[l['id']],) if l['id'] in worte else ''))
if CMD in ('plan', 'ton') and P.get('kapitel'): print('KAPITEL'); [print(mmss(erst(L[IX[a]])), n) for a, n in P['kapitel']]
if CMD == 'ton':
    os.makedirs(NEU, exist_ok=True); x = wavfile.read(B + '/voice.wav')[1]; dt = x.dtype; x = x.astype(np.float32); Y = []
    for a, b in IV:
        y = x[round(a * SR):round(b * SR)].copy(); y = np.concatenate([y, np.zeros((round((b - a) * SR) - len(y),) + y.shape[1:], np.float32)]); r = np.linspace(0, 1, 384).reshape((-1,) + (1,) * (y.ndim - 1)); y[:384] *= r; y[-384:] *= r[::-1]; Y.append(y)
    wavfile.write(NEU + '/voice.wav', SR, np.concatenate(Y).astype(dt)); M = sorted(E['mood']); mood = []
    for (a, b), o in zip(IV, O):  # Stimmung am Anfang jedes Stuecks und jeder Wechsel darin
        v = [m for m in M if m[0] <= a + .02]
        if v: mood.append([float(o), v[-1][1], v[-1][2]])
        mood += [[neu(m[0]), m[1], m[2]] for m in M if a + .02 < m[0] < b]
    sauber = []
    for m in mood:
        if sauber and m[0] - sauber[-1][0] < 2: sauber[-1] = [sauber[-1][0], m[1], m[2]]; len(sauber) > 1 and sauber[-2][1] == m[1] and sauber.pop()  # keine Musikschnipsel an Naehten
        elif not sauber or sauber[-1][1] != m[1]: sauber.append(m)
    sfx = [dict(v, t=neu(v['t'])) for v in E['sfx'] if neu(v['t']) is not None]
    sfx = [v for v in sfx if not any(x <= v['t'] < y for x, y in P.get('klang_weg', []))]
    for t, alt in P.get('klang', []): v = [v for v in E['sfx'] if abs(v['t'] - alt) < .02]; assert v, alt; sfx += [dict(q, t=t) for q in v]
    sfx.sort(key=lambda v: v['t'])
    json.dump(dict(total=float(O[-1]), sfx=sfx, mood=sauber, freeze=[], shots=[]), open(NEU + '/events.json', 'w'))
    print('Geraeusche %d von %d, Musik:' % (len(sfx), len(E['sfx'])), ' '.join('%s %s(%.0fs)' % (mmss(m[0]), m[1], (sauber[i + 1][0] if i + 1 < len(sauber) else O[-1]) - m[0]) for i, m in enumerate(sauber)))
    def z(t): return '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, t * 1000 % 1000)
    n, aus = 0, []
    for l in REIHE:  # Untertitel: hoechstens 7 Woerter je Zeile, nur gesprochene Woerter
        W = [(w, neu(a + .01), neu(b - .01)) for w, a, b in l['words']]; W = [w for w in W if w[1] is not None and w[2] is not None]
        for i in range(0, len(W), 7): n += 1; g = W[i:i + 7]; aus.append('%d\n%s --> %s\n%s\n' % (n, z(g[0][1]), z(g[-1][2] + .05), ' '.join(w[0] for w in g)))
    open(NEU + '/untertitel.srt', 'w').write('\n'.join(aus))
if CMD == 'bild':  # Stueck fuer Stueck entpacken und in EINEN Encoder leiten: split/trim haelt bei umgestellten Kapiteln alle Bilder im Speicher
    F = [(round(a * FPS), round(b * FPS)) for a, b in IV]
    if P.get('vorn'):  # erste Sekunden mit staerkeren Bildern aus dem Film belegen, Ton bleibt
        V0 = [(round(t * FPS), round(t * FPS) + n) for t, n in P['vorn']]; n = sum(b - a for a, b in V0); assert F[0][0] == 0 and F[0][1] > n; F = V0 + [(n, F[0][1])] + F[1:]
    C = '-colorspace bt709 -color_primaries bt709 -color_trc bt709'.split(); W, H = 1920, 1080; G = W * H * 3 // 2
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', NEU + '/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', P.get('preset', 'faster'), '-crf', str(P.get('crf', 19)), '-maxrate', '8M', '-bufsize', '16M', '-pix_fmt', 'yuv420p', *C, '-g', '60', '-c:a', 'aac', '-b:a', '256k', '-t', '%.3f' % O[-1], '-movflags', '+faststart', sys.argv[3]], stdin=subprocess.PIPE)
    for a, b in F:
        d = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', '%.4f' % max(0, (a - .5) / FPS), '-i', P['film'], '-an', '-frames:v', str(b - a), '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE); n = 0
        while (x := d.stdout.read(G)): enc.stdin.write(x); n += len(x)
        d.wait(); assert n == (b - a) * G, (a, b, n / G); print('Stueck', a, b, flush=True)
    enc.stdin.close(); assert enc.wait() == 0
    print('Bilder', sum(b - a for a, b in F), sys.argv[3])
