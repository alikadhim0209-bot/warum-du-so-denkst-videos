#!/usr/bin/env python3
# Notruf 1:44: sechs leise Tippgeraeusche (Handy an, Telefon, 1, 1, 0, gruener Hoerer) genau auf den Finger legen; dieselbe Aufnahme wie bei den anderen Tippstellen im Film.
# hp-tippen.py <effekte.wav> <mix ein> <mix aus>
import sys, os, importlib, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__)); k = importlib.import_module('hp-kurz')
f, sr = sf.read(sys.argv[1]); m, _ = sf.read(sys.argv[2]); t0 = float(k.ab(107.2)); i = int((37.687 - .012) * sr); q = f[i:i + int(.26 * sr)].copy(); q[-2400:] *= np.linspace(1, 0, 2400)[:, None]; q /= np.abs(q).max(); a = int(.012 * sr)
for d, g in ((.30, .20), (.68, .26), (1.02, .28), (1.24, .28), (1.50, .28), (1.86, .30)):
    j = int((t0 + d) * sr) - a; m[j:j + len(q)] += q * g; print('Tippen', round(t0 + d, 3))
sf.write(sys.argv[3], m, sr, subtype='FLOAT'); print('Spitze', np.abs(m).max())
