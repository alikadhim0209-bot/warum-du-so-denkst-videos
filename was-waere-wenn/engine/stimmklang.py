#!/usr/bin/env python3
"""Klang einzelner Zeilen (Megafon, hinter der Tuer, Erinnerung). python3 engine/stimmklang.py <folge>
Liest <folge>/stimmklang.json: { "<zeilen-id>": {"db": -2, "band": [350, 3200], "hall": -9, "nachhall": 0.5, "zerre": 1.5} }
Aendert nur Klang und Lautstaerke, nie Zeiten. Quelle ist build/<folge>/voice_roh.wav (beim ersten Lauf aus voice.wav angelegt), Ziel voice.wav.
Nach neuen Stimmen voice_roh.wav loeschen."""
import os, sys, json, shutil
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP = sys.argv[1]; B = f'{W}/build/{EP}'; ROH = B + '/voice_roh.wav'
if not os.path.exists(ROH): shutil.copy(B + '/voice.wav', ROH)
sr, x = wavfile.read(ROH); assert x.ndim == 1 and x.dtype == np.int16
x = x.astype(np.float32) / 32768; y = x.copy(); L = {l['id']: l for l in json.load(open(f'{W}/{EP}/timeline.json'))['lines']}
db = lambda v: 10 ** (v / 20); rng = np.random.default_rng(7); rms = lambda v: np.sqrt((v ** 2).mean()) + 1e-9
for zid, o in json.load(open(f'{W}/{EP}/stimmklang.json')).items():
    z = L[zid]; a, b = int((z['t0'] - .06) * sr), int((z['t1'] + .1) * sr); r = int(.03 * sr)
    g = np.ones(b - a); g[:r] = np.linspace(0, 1, r); g[-r:] = np.linspace(1, 0, r); s = x[a:b] * g; t = s
    if 'band' in o: t = sosfilt(butter(2, o['band'], 'band', fs=sr, output='sos'), t)
    if o.get('zerre'): q = t / np.abs(t).max(); t = np.tanh(q * (1 + o['zerre'])); t = sosfilt(butter(2, o['band'], 'band', fs=sr, output='sos'), t)
    t = t * rms(s) / rms(t) * db(o.get('db', 0)); y[a:b] = x[a:b] * (1 - g) + t
    if 'hall' in o:
        n = int(o.get('nachhall', .6) * sr); ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir[:int(.018 * sr)] = 0; ir = sosfilt(butter(2, [250, 3800], 'band', fs=sr, output='sos'), ir)
        h = fftconvolve(t, ir); h *= rms(t) / rms(h[:len(t)]) * db(o['hall']); e = min(len(y), a + len(h)); y[a:e] += h[:e - a]
    print('%-12s %7.2f  %.1f -> %.1f dB  %s' % (zid, z['t0'], 20 * np.log10(rms(x[a:b])), 20 * np.log10(rms(y[a:b])), z['text'][:60]))
wavfile.write(B + '/voice.wav', sr, (np.clip(y, -.99, .99) * 32767).astype(np.int16))
