"""Hoert jede Naht der dichten Fassung zurueck (Whisper): python3 engine/dicht_hoeren.py <ep>"""
import json, sys, os
from scipy.io import wavfile
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
K = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', sys.argv[1] + '-dicht')
O = json.load(open(K + '/schnitt.json'))['versatz'][1:-1]; sr, y = wavfile.read(K + '/voice.wav'); y = y if y.ndim == 1 else y[:, 0]
M = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
for o in O:
    x = resample_poly(y[int((o - 5) * sr):int((o + 5) * sr)].astype('float32') / 32768, 1, 3)
    print('%d:%05.2f' % (o // 60, o % 60), ''.join(s.text for s in M.transcribe(x, language='de', beam_size=2)[0]).strip(), flush=True)
