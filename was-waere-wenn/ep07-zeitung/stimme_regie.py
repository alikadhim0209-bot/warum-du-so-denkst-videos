#!/usr/bin/env python3
"""Tonregie der Stimmen in Folge 7: Erinnerungen leise mit Hall, Bleis Fetzen wie hinter der Maschine.
Aendert nur Klang und Lautstaerke, nie Zeiten. Liest build/ep07-zeitung/voice_roh.wav (beim ersten Lauf aus voice.wav angelegt), schreibt voice.wav."""
import os, json, shutil
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = W + '/build/ep07-zeitung'; ROH = B + '/voice_roh.wav'
if not os.path.exists(ROH): shutil.copy(B + '/voice.wav', ROH)
sr, x = wavfile.read(ROH); assert x.ndim == 1 and x.dtype == np.int16
x = x.astype(np.float32) / 32768; y = x.copy(); L = json.load(open(W + '/ep07-zeitung/timeline.json'))['lines']
# (Kapitel, Sprecher, Textanfang, dB trocken, dB Hall, Nachhall s, Band Hz)
REGIE = [('druckerei', 'BLEI', '...kommt', -5, -5, .9, (350, 3200)), ('druckerei', 'BLEI', '...mit der Hand', -7, -4, 1.0, (350, 2800)),
         ('voll', 'JULE', 'Bei Nummer vierzig', -2.5, None, 0, None),
         ('rueckseite', 'DU', 'Das geht von alleine weg', -6, -6, 1.6, (180, 5000)), ('runde', 'JULE', 'Wenn die letzte Zeitung', -4.5, -7, 1.6, (180, 5500))]
db = lambda v: 10 ** (v / 20); rng = np.random.default_rng(7)
for ch, sp, anf, tro, hall, rt, band in REGIE:
    z = [l for l in L if l['ch'] == ch and l['sp'] == sp and l['text'].startswith(anf)]; assert len(z) == 1, (ch, anf, len(z)); z = z[0]
    a, b = int((z['t0'] - .06) * sr), int((z['t1'] + .1) * sr); r = int(.03 * sr); s = x[a:b].copy(); g = np.ones(b - a); g[:r] = np.linspace(0, 1, r); g[-r:] = np.linspace(1, 0, r); s *= g
    t = sosfilt(butter(2, band, 'band', fs=sr, output='sos'), s) if band else s
    y[a:b] = x[a:b] * (1 - g) + t * db(tro)
    if hall is not None:
        n = int(rt * sr); ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir[:int(.022 * sr)] = 0; ir = sosfilt(butter(2, [250, 3800], 'band', fs=sr, output='sos'), ir)
        h = fftconvolve(t, ir); h *= np.sqrt((t ** 2).mean()) / np.sqrt((h[:len(t)] ** 2).mean()) * db(hall); e = min(len(y), a + len(h)); y[a:e] += h[:e - a]
    p = lambda v: 20 * np.log10(np.sqrt((v[a:b] ** 2).mean()) + 1e-9); print('%-10s %-5s %7.2f  %.1f -> %.1f dB  %s' % (ch, sp, z['t0'], p(x), p(y), z['text']))
wavfile.write(B + '/voice.wav', sr, (np.clip(y, -.99, .99) * 32767).astype(np.int16))
