#!/usr/bin/env python3
"""Hoert man einen Klang am Handy? Anteil der Energie ueber 250 Hz und Pegelverlust, wenn ein Handylautsprecher alles darunter schluckt.
  python3 engine/handy_check.py audio/elevenlabs/geraeusche/*.mp3
Verlust ueber 10 dB = am Handy kaum zu hoeren: anderen Klang nehmen oder einen hellen Anteil (Knacken, Klappern) dazulegen."""
import sys, os, subprocess
import numpy as np
SR = 48000
for f in sys.argv[1:]:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    p = np.abs(np.fft.rfft(x)) ** 2; q = p[np.fft.rfftfreq(len(x), 1 / SR) >= 250].sum() / max(p.sum(), 1e-12); v = -10 * np.log10(max(q, 1e-9))
    print('%-24s ueber 250 Hz %3d %%  Verlust %4.1f dB  %s' % (os.path.basename(f), q * 100, v, 'ZU TIEF' if v > 10 else 'knapp' if v > 6 else 'ok'))
