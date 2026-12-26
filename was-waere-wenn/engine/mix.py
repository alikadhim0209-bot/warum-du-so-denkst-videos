#!/usr/bin/env python3
"""Tonmischung: Sprache + Musik (mit Absenkung) + Geraeusche + Pausen-Klang -> build/<ep>/mix.wav (-14 LUFS)
Vorher: node engine/cli.js events <ep>"""
import sys, os, json, subprocess, re
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP = sys.argv[1]; B = os.path.join(ROOT, 'build', EP)
SR = 48000; E = json.load(open(os.environ.get('EVENTS', B + '/events.json'))); N = int(E['total'] * SR) + SR
MUSIK_DB = float(os.environ.get('MUSIK_DB', '-5'))
# Regel von Ali (26.12.2026): neue Folgen nur mit ElevenLabs-Klaengen. Nur Folge 1 bis 4 duerfen die alten erzeugten benutzen.
NUR_EL = EP[:4] not in ('ep01', 'ep02', 'ep03', 'ep04')
SFX, MUS = (os.path.join(ROOT, 'audio', n + ('_el' if NUR_EL else '')) for n in ('sfx', 'musik'))
if NUR_EL:
    fehlt = sorted({'Geraeusch ' + v['name'] for v in E['sfx'] if v['vol'] and not os.path.exists(os.path.join(SFX, v['name'] + '.wav'))}
                   | {'Musik ' + m[1] for m in E['mood'] if m[1] != 'keine' and not os.path.exists(os.path.join(MUS, m[1] + '.wav'))})
    if fehlt: sys.exit('Abbruch, ohne ElevenLabs-Klang: ' + ', '.join(fehlt) + '\nmp3 nach audio/elevenlabs/{geraeusche,musik} legen, dann engine/elevenlabs_geraeusche.py laufen lassen.')


def rd(f):
    sr, x = wavfile.read(f); assert sr == SR, f
    x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    return x if x.ndim == 2 else np.stack([x, x], 1)


db = lambda v: 10 ** (v / 20)
voice = rd(B + '/voice.wav')[:N]; voice = np.pad(voice, ((0, max(0, N - len(voice))), (0, 0)))
# --- Sprach-Huellkurve fuer die Absenkung
hop = 480; e = np.abs(voice[:N // hop * hop, 0]).reshape(-1, hop).max(1) > .02
g = np.zeros(len(e)); q = 0.
hold = 0
for i, v in enumerate(e):
    hold = 28 if v else hold - 1
    tgt = 1. if hold > 0 else 0.
    q += (tgt - q) * (.25 if tgt > q else .035); g[i] = q
duck = np.interp(np.arange(N), np.arange(len(g)) * hop, g).astype(np.float32)
# --- Pausen: Musik wird dumpf und leise, glasige Flaeche blendet ein
fz = np.zeros(N, np.float32)
for a, b in E['freeze']:
    i, j = int(a * SR), min(N, int(b * SR)); r = int(.18 * SR); fz[i:j] = 1
    k = min(r, j - i); fz[i:i + k] = np.maximum(fz[i:i + k] * np.linspace(0, 1, k), 0); m = min(int(.12 * SR), N - j); fz[j:j + m] = np.maximum(fz[j:j + m], np.linspace(1, 0, m))
music = np.zeros((N, 2), np.float32); klar = np.zeros((N, 2), np.float32); still = np.zeros((N, 2), np.float32); frei = np.zeros(N, np.float32)
KLAR = ('ruhig', 'gross', 'traurig', 'ende')  # tragen auch durch die Pause
M = sorted(E['mood']); cache = {}
for i, (t, name, sid) in enumerate(M):
    f = os.path.join(MUS, name + '.wav')
    if name == 'keine' or not os.path.exists(f):
        if name != 'keine': print('Musik fehlt:', name, sid)
        continue
    if i and M[i - 1][1] == name: continue
    j = i + 1
    while j < len(M) and M[j][1] == name: j += 1
    t1 = M[j][0] if j < len(M) else E['total']
    x = cache.setdefault(name, rd(f)); a, b = int(t * SR), min(N, int((t1 + .9) * SR)); n = b - a
    off = 26 * SR if name == 'gross' and n < 45 * SR else 0; y = np.tile(x, ((n + off) // len(x) + 1, 1))[off:off + n].copy(); k = min(int(.5 * SR), n // 2); y[:k] *= np.linspace(0, 1, k)[:, None]; k = min(int((2.2 if j >= len(M) else .9) * SR), n // 2); y[-k:] *= np.linspace(1, 0, k)[:, None]
    (klar if name in KLAR else still if name == 'pause' else music)[a:b] += y
    if name in KLAR: r = np.ones(n, np.float32); k = min(int(.8 * SR), n // 2); r[:k] = np.linspace(0, 1, k); r[-k:] = np.linspace(1, 0, k); frei[a:b] = np.maximum(frei[a:b], r)
low = sosfilt(butter(2, 500, 'low', fs=SR, output='sos'), music, axis=0).astype(np.float32)
music = music * (1 - fz)[:, None] + low * (fz * db(-13))[:, None] + klar + still * (1 - fz)[:, None]
pf = os.path.join(MUS, 'pause.wav')
if os.path.exists(pf):
    x = rd(pf); music += np.tile(x, (N // len(x) + 1, 1))[:N] * (fz * (1 - frei * .85) * db(-2))[:, None]
music *= (db(MUSIK_DB) * (1 - duck * (1 - db(-9))))[:, None]
# --- Geraeusche
sfx = np.zeros((N, 2), np.float32); S = {}; miss = set()


def ausgleich(x):  # gleiche Spitze klingt nicht gleich laut: auf aehnliche empfundene Lautheit bringen (hoechstens -11/+5 dB)
    y = sosfilt(butter(2, [180, 7000], 'band', fs=SR, output='sos'), x[:, 0]); w = 4800; e = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, 'full').max() + 1e-9)
    return x * db(np.clip(-19 - 20 * np.log10(e), -11, 5))



def schleife(x, n):  # nahtlos auf n Samples verlaengern (weich ueberblendet)
    k = min(int(.4 * SR), len(x) // 3); r = np.sin(np.linspace(0, np.pi / 2, k))[:, None].astype(np.float32); y = np.zeros((n + len(x), 2), np.float32); p = 0
    while p < n:
        z = x.copy(); z[-k:] *= r[::-1]
        if p: z[:k] *= r
        y[p:p + len(x)] += z; p += len(x) - k
    return y[:n]


def dauer_klaenge(alle):  # gleicher Dauerklang ueber Schnitte hinweg laeuft durch statt neu zu beginnen
    aus = []
    for v in sorted((v for v in alle if v.get('dauer') and v['vol']), key=lambda v: v['t']):
        l = next((w for w in reversed(aus) if w['name'] == v['name'] and v['t'] - w['bis'] < .15), None)
        if l: l['pegel'].append((v['t'], v['vol'])); l['bis'] = max(l['bis'], v['t'] + v['dauer'])
        else: aus.append(dict(v, bis=v['t'] + v['dauer'], pegel=[(v['t'], v['vol'])]))
    return aus


vorn = np.zeros((N, 2), np.float32); weg = np.zeros(N, np.float32)
for v in dauer_klaenge(E['sfx']):
    f = os.path.join(SFX, v['name'] + '.wav')
    if not os.path.exists(f): miss.add(v['name']); continue
    a = max(0, int(v['t'] * SR)); b = min(N, int(v['bis'] * SR)); n = b - a
    if n < 100: continue
    zt, zv = [], []
    for t, p in v['pegel']: zt += [t, t + .3]; zv += [zv[-1] if zv else p, p]
    h = np.interp(np.arange(a, b) / SR, zt, zv).astype(np.float32); k = min(int(.35 * SR), n // 2); h[:k] *= np.linspace(0, 1, k); h[-k:] *= np.linspace(1, 0, k)
    y = schleife(ausgleich(rd(f)), n) * h[:, None] * db(-8)
    if v.get('vorn'): vorn[a:b] += y; q = np.ones(n, np.float32); q[:k] = np.linspace(0, 1, k); q[-k:] = np.linspace(1, 0, k); weg[a:b] = np.maximum(weg[a:b], q)
    else: sfx[a:b] += y
ev = [v for v in E['sfx'] if not v.get('dauer')] + [dict(name='freeze', t=a - .3, vol=.8) for a, b in E['freeze'] if a > .1] + [dict(name='unfreeze', t=b - .245, vol=.6) for a, b in E['freeze'] if b < E['total'] - .5]
if NUR_EL: ev = [v for v in ev if v['name'] not in ('freeze', 'unfreeze') or os.path.exists(os.path.join(SFX, v['name'] + '.wav'))]
for v in ev:
    if not v['vol']: continue
    f = os.path.join(SFX, v['name'] + '.wav')
    if not os.path.exists(f): miss.add(v['name']); continue
    x = S[v['name']] if v['name'] in S else S.setdefault(v['name'], ausgleich(rd(f))); a = max(0, int(v['t'] * SR)); b = min(N, a + len(x)); p = v.get('pan', 0)
    if b > a: sfx[a:b] += x[:b - a] * v['vol'] * db(-8) * np.array([1 - max(0, p), 1 + min(0, p)], np.float32)
if miss: print('Geraeusche fehlen:', sorted(miss))
sfx *= (1 - duck * (1 - db(-3)))[:, None]
leiser = (1 - weg * (1 - db(-8)))[:, None]; sfx = sfx * leiser + vorn * (1 - duck * (1 - db(-2)))[:, None]; music *= leiser  # Herzrasen vorn, alles andere tritt zurueck
mix = voice + music + sfx
sos = butter(2, 30, 'high', fs=SR, output='sos'); mix = sosfilt(sos, mix, axis=0)
tmp = B + '/mix_raw.wav'; pk = np.abs(mix).max(); wavfile.write(tmp, SR, (mix / max(1, pk / .98) * 32767).astype(np.int16))
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); gain = -14 - I
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'volume=%.2fdB,alimiter=limit=0.85:attack=3:release=60:level=0' % gain, '-ar', '48000', B + '/mix.wav'], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', B + '/mix.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
rms = lambda x, m: 20 * np.log10(np.sqrt((x[m] ** 2).mean()) + 1e-9); m = duck > .8
print('Lautheit', re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1], 'Spitze', re.findall(r'Peak:\s+(-?[\d.]+)', r)[-1], '| Sprache/Musik/Geraeusche waehrend Sprache %.1f / %.1f / %.1f dB' % (rms(voice, m), rms(music, m), rms(sfx, m)))
os.remove(tmp)
