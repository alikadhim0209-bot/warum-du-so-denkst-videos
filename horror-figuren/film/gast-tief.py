"""Ennos Stimme viel tiefer (Wunsch des Nutzers, 28.12.): Tonhoehe und Klangfarbe zusammen nach unten, Laenge gleich, dazu eine leise tiefere Lage darunter.
python3 film/gast-tief.py <build>   nach plan.py und vor ton-gast.py: spur_enno.wav -> spur_enno.wav (das Original bleibt als spur_enno_hoch.wav)"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
B = sys.argv[1]; SR = 48000; Z = json.load(open(B + '/plan.json'))['zeilen']; H = B + '/spur_enno_hoch.wav'
if '--neu' in sys.argv or not os.path.exists(H): os.replace(B + '/spur_enno.wav', H)
x = sf.read(H)[0]; aus = np.zeros_like(x); TON = dict(E5=-4.0); NORMAL = -5.5
def tiefer(s, st):   # langsamer abspielen (Tonhoehe und Klangfarbe sinken), dann nur die Laenge zuruecknehmen
    p = 2**(st/12); sf.write(B + '/_a.wav', s, SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', B + '/_a.wav', '-af', f'asetrate={SR*p:.0f},aresample={SR}:resampler=swr:filter_size=64,rubberband=tempo={1/p:.6f}:pitchq=quality:window=standard:transients=mixed', '-c:a', 'pcm_f32le', B + '/_b.wav'], check=True)
    y = sf.read(B + '/_b.wav')[0]; return np.pad(y, (0, max(0, len(s) - len(y))))[:len(s)]
f = lambda y, a, b, o=2: sosfiltfilt(butter(o, [a, b], 'bandpass', fs=SR, output='sos'), y); rms = lambda y: np.sqrt(np.mean(np.sort(y**2)[-len(y)//2:]) + 1e-12)
for k, z in Z.items():
    if z.get('wer') != 'enno': continue
    a, b = int((z['a'] - .15)*SR), int((z['b'] + .15)*SR); s = x[a:b]; st = TON.get(k, NORMAL); y = tiefer(s, st); u = tiefer(s, st - 7)
    y = y + .35*f(y, 80, 220) + .55*f(y, 1500, 4200)*(1 if k != 'E5' else .5) + .30*f(u/rms(u)*rms(y), 45, 420)   # Brust, Deutlichkeit, tiefere Lage
    y = np.tanh(y/rms(y)*.42)/.42; y *= rms(s)/rms(y); n = int(.02*SR); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); aus[a:b] += y
for q in '_a', '_b': os.remove(f'{B}/{q}.wav')
sf.write(B + '/spur_enno.wav', aus, SR)
