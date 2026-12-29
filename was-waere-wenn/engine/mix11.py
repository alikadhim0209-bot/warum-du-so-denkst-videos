#!/usr/bin/env python3
"""Tonmischung ab Folge 11 (nur ElevenLabs-Klaenge aus audio/elevenlabs/klang11) -> build/<ep>/mix.wav (-14 LUFS)
  python3 engine/mix11.py <ep>          vorher: V2=1 node engine/cli.js events <ep>
In den Szenen (k.t in Sekunden der Einstellung, Namen siehe klang11/klang.json):
  k.sfx('klinke', t, vol, { dist: 4, pan: -.4, dumpf: .6, halbton: 1, dauer: 2, von: .3, ein: .5, aus: .5 })   ein/aus = Blenden in s (nur mit dauer), dist = Meter zur Kamera (1.5 = nah), dumpf = hinter Wand/Tuer
  k.sfx('raum',   t, vol, { was: 'r_wueste', dumpf: 0 })      Raumklang ab t bis zum naechsten 'raum' ('keine' = aus)
  k.sfx('hall',   t, 1,   { was: 'flur' })                    trocken | zimmer | flur | bad | halle | aussen, bis zum naechsten 'hall'
  k.sfx('stille', t, 1,   { dauer: 1.5 })                     Musik weg, Raumklang leiser
  k.sfx('vorn',   t, 1,   { dauer: 3 })                       alles ausser Stimme und Herz leise und dumpf (Herzklopfen im Vordergrund)
  k.sfx('stimme', t, 1,   { dauer: 2, was: 'tuer' })          Stimme hinter einer Tuer | 'fern'
  k.sfx('stopp',  t, 1,   { was: 'saege' })                   laufendes Geraeusch ab t ausblenden
  k.mood('m_verspielt') / k.mood('keine')"""
import sys, os, json, subprocess, re, functools
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP = sys.argv[1]; B = os.path.join(ROOT, 'build', EP); KL = os.path.join(ROOT, 'audio/elevenlabs/klang11')
EV = os.environ.get('EVENTS') or next(f for f in (B + '/events_v2.json', B + '/events.json') if os.path.exists(f))
SR = 48000; E = json.load(open(EV)); N = int(E['total'] * SR) + SR; J = json.load(open(KL + '/klang.json')); T1 = E['total']
db = lambda v: 10 ** (v / 20)
tief = lambda x, f, o=2: sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x, axis=0).astype(np.float32)
hoch = lambda x, f: sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x, axis=0).astype(np.float32)
STEUER = ('raum', 'hall', 'stille', 'vorn', 'stimme', 'stopp'); HERZ = ('herz', 'herz_schnell')
VORGABE = dict(m=-27., l=-27., k=-19.)   # Zielpegel (hoerbewertet) je Art; Raumklang wird unten extra gesetzt


@functools.lru_cache(None)
def lade(name, i):
    j = J[name]; f = os.path.join(KL, j['dateien'][i % len(j['dateien'])])
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
    m = np.abs(x).max(1); pk = m.max() + 1e-9; a = max(0, int(np.argmax(m > pk * .06)) - 240) if j['art'] != 'm' else 0; x = x[a:]
    y = sosfilt(butter(2, [150, 7500], 'band', fs=SR, output='sos'), x.mean(1)); w = SR // 10 if j['art'] == 'k' else SR * 2
    r = np.sqrt(fftconvolve(y ** 2, np.ones(w) / w, 'full').clip(0)); r = r.max() if j['art'] == 'k' else np.median(r[w:-w] if len(r) > 3 * w else r)
    x = hoch(x, 45) * db(np.clip(VORGABE[j['art']] - 20 * np.log10(r + 1e-9), -30, 34))
    if j['art'] == 'k':
        e = fftconvolve(np.abs(x).max(1), np.ones(960) / 960, 'same'); last = np.flatnonzero(e > e.max() * .01); x = x[:last[-1] + 2400]; k = min(len(x) // 4, SR // 4); x[-k:] *= (np.linspace(1, 0, k) ** 1.5)[:, None]
    k = min(96, len(x)); x[:k] *= np.linspace(0, 1, k)[:, None]
    return x.astype(np.float32)


def schleife(x, n):  # nahtlos wiederholen, 1 s Kreuzblende
    c = min(SR, len(x) // 4); z = np.zeros((n + len(x), 2), np.float32); r = np.sin(np.linspace(0, np.pi / 2, c)).astype(np.float32)[:, None]; p = 0
    while p < n:
        y = x.copy(); y[-c:] *= r[::-1]
        if p: y[:c] *= r
        z[p:p + len(y)] += y[:len(z) - p]; p += len(x) - c
    return z[:n]


def rampe(n, ein, aus):
    r = np.ones(n, np.float32); a = min(int(ein * SR), n // 2); b = min(int(aus * SR), n // 2)
    if a: r[:a] = np.sin(np.linspace(0, np.pi / 2, a))
    if b: r[-b:] = np.cos(np.linspace(0, np.pi / 2, b))
    return r[:, None]


def huelle(fenster, ein=.12, aus=.35):  # 0..1 in den Fenstern
    h = np.zeros(N, np.float32)
    for a, b in fenster:
        i, j = int(max(0, a) * SR), min(N, int(b * SR)); p, q = int(ein * SR), int(aus * SR); i0 = max(0, i - p); h[i:j] = 1
        h[i0:i] = np.maximum(h[i0:i], np.linspace(0, 1, i - i0)); j1 = min(N, j + q); h[j:j1] = np.maximum(h[j:j1], np.linspace(1, 0, j1 - j))
    return h


ev = sorted(E['sfx'], key=lambda v: v['t']); st = {n: [v for v in ev if v['name'] == n] for n in STEUER}; fenster = lambda n, d=1.: [(v['t'], v['t'] + v.get('dauer', d)) for v in st[n]]
# --- Stimme
sr, v0 = wavfile.read(B + '/voice.wav'); assert sr == SR; v0 = v0.astype(np.float32) / (32768 if v0.dtype == np.int16 else 1); v0 = v0 if v0.ndim == 2 else np.stack([v0, v0], 1)
voice = np.zeros((N, 2), np.float32); voice[:min(N, len(v0))] = v0[:N]; del v0
hop = 480; e = np.abs(voice[:N // hop * hop, 0]).reshape(-1, hop).max(1) > .02; g = np.zeros(len(e)); q = 0.; hold = 0
for i, s in enumerate(e): hold = 30 if s else hold - 1; z = 1. if hold > 0 else 0.; q += (z - q) * (.2 if z > q else .03); g[i] = q
duck = np.interp(np.arange(N), np.arange(len(g)) * hop, g).astype(np.float32)
for v in st['stimme']:
    a = int(v['t'] * SR); b = min(N, a + int(v.get('dauer', 2) * SR)); f = v.get('was', 'tuer'); x = voice[max(0, a - SR // 4):b]
    y = (tief(x, 850, 3) * db(-1) if f == 'tuer' else hoch(tief(x, 3800), 300) * db(-5))[-(b - a):]; r = rampe(b - a, .02, .02); voice[a:b] = voice[a:b] * (1 - r) + y * r
# --- Raumhall: kurze Rauschfahne je Ort
RT = dict(trocken=(0, 0, 0), zimmer=(.28, .05, .035), flur=(.6, .10, .07), bad=(.75, .16, .10), halle=(1.3, .16, .10), aussen=(.12, .02, 0))
rng = np.random.default_rng(11)


def fahne(sek):
    n = int(sek * SR); z = rng.standard_normal((n, 2)).astype(np.float32) * (10 ** (-3 * np.arange(n) / n))[:, None]; z = hoch(tief(z, 4200), 250); z[:int(.008 * SR)] = 0; return z / np.sqrt((z ** 2).sum(0))


H = [(v['t'], v['was']) for v in st['hall']] or [(0, 'zimmer')]; H = [(0, H[0][1])] + H[1:] + [(T1 + 1, None)]


def verhallen(x, spalte):
    out = np.zeros_like(x)
    for (a, was), (b, _) in zip(H, H[1:]):
        t60, *w = RT[was]; i, j = int(a * SR), min(N, int(b * SR))
        if not w[spalte] or j - i < 10: continue
        F = fahne(t60); y = fftconvolve(x[i:j], F, axes=0).astype(np.float32) * w[spalte] * 1.6; m = min(N - i, len(y)); out[i:i + m] += y[:m]
    return out


# --- Musik
music = np.zeros((N, 2), np.float32); M = []
for t, name, sid in sorted(E['mood']):
    if name != 'keine' and name not in J: print('Musik fehlt:', name, sid); continue
    if not M or M[-1][1] != name: M.append((t, name))
for i, (t, name) in enumerate(M):
    if name == 'keine': continue
    a = int(t * SR); b = min(N, int(((M[i + 1][0] + 1.2) if i + 1 < len(M) else T1) * SR)); music[a:b] += schleife(lade(name, 0), b - a) * rampe(b - a, .7, 1.4)
still = huelle(fenster('stille'), .1, .7); vorn = huelle(fenster('vorn', 3), .35, .7)
music *= ((1 - duck * (1 - db(-9))) * (1 - still))[:, None] * db(float(os.environ.get('MUSIK_DB', '0')))
# --- Raumklang
# Mehrere 'raum' zur selben Zeit klingen zusammen; gleicher Klang ueber mehrere Einstellungen laeuft ohne Neustart durch, nur die Lautstaerke gleitet
raum = np.zeros((N, 2), np.float32); G = []
for v in st['raum']:
    if not G or v['t'] - G[-1][0] > .03: G.append((v['t'], {}))
    if v['was'] != 'keine' and v['vol']: G[-1][1][v['was']] = (v['vol'], round(v.get('dumpf') or 0, 2))
for was in sorted({w for _, d in G for w in d}):
    if was not in J: print('Raumklang fehlt:', was); continue
    for du in sorted({d[was][1] for _, d in G if was in d}):
        n5 = SR // 100; h = np.zeros(N // n5 + 2, np.float32)
        for (t, d), (u, _) in zip(G, G[1:] + [(T1 + 1, {})]):
            if was in d and d[was][1] == du: h[int(max(0, t) * 100):int(min(u, T1 + 1) * 100)] = d[was][0]
        w = np.hanning(43); h = np.convolve(np.pad(h, 21, mode='edge'), w / w.sum(), 'valid'); i = np.flatnonzero(h > 1e-4)
        if not len(i): continue
        for q in np.split(i, np.flatnonzero(np.diff(i) > 1) + 1):
            a, b = q[0] * n5, min(N, (q[-1] + 1) * n5); x = schleife(lade(was, 0), b - a) * db(-11)
            if du: x = tief(x, 5000 * (.06 ** du))
            raum[a:b] += x * np.interp(np.arange(a, b), np.arange(len(h)) * n5, h).astype(np.float32)[:, None]
raum *= ((1 - duck * (1 - db(-4))) * (1 - .6 * still))[:, None]
# --- Geraeusche
sfx = np.zeros((N, 2), np.float32); herz = np.zeros((N, 2), np.float32); miss = set(); wie = {}
for v in ev:
    n = v['name']
    if n in STEUER or not v['vol']: continue
    if n not in J: miss.add(n); continue
    i = wie[n] = wie.get(n, -1) + 1; x = lade(n, v.get('nr', i)); art = J[n]['art']
    if v.get('von'): x = x[int(v['von'] * SR):]
    if v.get('halbton'): u = np.arange(0, len(x) - 1, 2 ** (v['halbton'] / 12)); x = np.stack([np.interp(u, np.arange(len(x)), x[:, j]) for j in (0, 1)], 1).astype(np.float32)
    a = max(0, int(v['t'] * SR)); d = v.get('dauer')
    if d is None and art == 'l': d = 2.
    if d: m = int(d * SR); x = (schleife(x, m) if m > len(x) else x[:m]) * rampe(m, v.get('ein', .04 if art == 'l' else 0), v.get('aus', min(.35, d / 3)))
    for s in st['stopp']:
        m = int(s['t'] * SR) - a
        if s.get('was') == n and 0 < m < len(x): x = x[:m] * rampe(m, 0, .08)
    D = max(1., v.get('dist', 1.5) / 1.5); du = 1 - (1 - v.get('dumpf', 0)) * min(1., (1 / D) ** .28)
    if du > .03: x = tief(x, 16000 * (.035 ** du))
    p = float(np.clip(v.get('pan', 0), -1, 1)) * .75; mono = x.mean(1, keepdims=True) if p else x
    x = mono * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)], np.float32) * 1.414 if p else x
    x = x[:N - a] * v['vol'] * D ** -.8 * db(2 if art == 'l' else 1); (herz if n in HERZ else sfx)[a:a + len(x)] += x
if miss: print('Geraeusche fehlen:', sorted(miss))
sfx += verhallen(sfx, 0); voice += verhallen(voice, 1); sfx *= (1 - duck * (1 - db(-3)))[:, None]
rest = music + raum + sfx
if vorn.max() > 0: rest = rest * (1 - vorn)[:, None] + tief(rest, 420) * (vorn * db(-7))[:, None]
mix = voice + rest + herz * (1 - .3 * duck)[:, None]; mix = hoch(mix, 30); k = int(.4 * SR); mix[int(T1 * SR) - k:int(T1 * SR)] *= np.linspace(1, 0, k)[:, None]; mix = mix[:int(T1 * SR)]
tmp = B + '/mix_raw.wav'; pk = np.abs(mix).max(); wavfile.write(tmp, SR, (mix / max(1, pk / .98) * 32767).astype(np.int16))
mess = lambda f: subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', mess(tmp))[-1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'aresample=192000,volume=%.2fdB,alimiter=limit=%s:attack=3:release=60:level=0,aresample=48000' % (-14 - I, os.environ.get('GRENZE', '0.80')), '-ar', '48000', B + '/mix.wav'], check=True); os.remove(tmp)
r = mess(B + '/mix.wav'); rms = lambda x, m: 20 * np.log10(np.sqrt((x[m] ** 2).mean()) + 1e-9); m = duck > .8; o = ~m
print('Lautheit', re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1], 'Spitze', re.findall(r'Peak:\s+(-?[\d.]+)', r)[-1], '| waehrend Sprache: Stimme %.1f Musik %.1f Raum %.1f Geraeusch %.1f dB' % tuple(rms(x, m) for x in (voice, music, raum, sfx)), '| in Pausen: Musik %.1f Raum %.1f Geraeusch %.1f' % (tuple(rms(x, o) for x in (music, raum, sfx)) if o.any() else (0, 0, 0)))
