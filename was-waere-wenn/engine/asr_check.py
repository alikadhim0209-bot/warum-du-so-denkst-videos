"""Hoert die Sprachspur zurueck (Whisper) und meldet Zeilen, die anders verstanden werden."""
import json, sys, re, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
from difflib import SequenceMatcher
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(ROOT, 'build', sys.argv[1])
T = json.load(open(B + '/timeline.json')); sr, y = wavfile.read(B + '/voice.wav')
M = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
k, n = int(sys.argv[2]), int(sys.argv[3])
nz = lambda s: re.sub(r'[^a-zäöüß0-9 ]', '', s.lower().replace('-', ' ')).split()
for i, l in enumerate(T['lines']):
    if i % n != k: continue
    x = resample_poly(y[int((l['t0'] - .1) * sr):int((l['t1'] + .1) * sr)].astype('float32') / 32768, 1, 3)
    h = ''.join(s.text for s in M.transcribe(x, language='de', beam_size=2)[0])
    r = SequenceMatcher(None, ''.join(nz(l['text'])), ''.join(nz(h))).ratio()
    if r < .93: print('%.2f %s %s | %s || %s' % (r, l['id'], l['sp'], l['text'], h.strip()), flush=True)
print('fertig', k)
