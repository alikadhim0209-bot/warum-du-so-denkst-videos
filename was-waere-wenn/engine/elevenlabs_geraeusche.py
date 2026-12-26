#!/usr/bin/env python3
"""ElevenLabs-Geraeusche (mp3) zuschneiden und als audio/sfx/<name>.wav bereitstellen.
  python3 engine/elevenlabs_geraeusche.py audio/elevenlabs/geraeusche
Landet in audio/sfx (Folge 1 bis 4) und audio/sfx_el (neue Folgen: nur ElevenLabs erlaubt), Musik aus audio/elevenlabs/musik in audio/musik_el.
Dauerklaenge (Name beginnt mit d_, z. B. d_regen, d_herzrasen) bleiben in voller Laenge.
Anfangsstille weg (Schlag sitzt auf dem Bild), Laenge hoechstens wie in LAENGE, Spitze wie bei den alten Klaengen."""
import sys, os, glob, subprocess
import numpy as np
from scipy.io import wavfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; Z = os.path.join(ROOT, 'audio/sfx'); os.makedirs(Z, exist_ok=True); ZE = Z + '_el'; os.makedirs(ZE, exist_ok=True)
LAENGE = dict(hop=.35, thud=.6, squeak=.4, swish=.45, paper=.7, creak=.9, whoosh2=.8, heart=.7, metal=.6, crack=.6, munch=.8, skid=1.1, knock=.7, balloon=.4, shutter=.4, drip=.5, kick=.5, chirp=.7, bark=.5, splat=.6, splash=1.1, gasp=1.1, laugh=1.8, bell=1.4, hiss=1.2, honk=1.1, sip=1.0, door=1.4, kasse=1.4, flap=1.0, snore=2.2, applause=2.6, crash=2.8, engine=3.0, rumble=3.2, wind=3.5)
START = dict(crash=2.62, rumble=5.0)  # Rohdatei erst ab hier
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.mp3'))):
    n = os.path.basename(f)[:-4]; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)[int(START.get(n, 0) * SR):].copy()
    m = np.abs(x).max(1); pk = m.max(); i = int(np.argmax(m > pk * .06)); a = max(0, i - 240); x = x[a:a + int((60 if n.startswith('d_') else LAENGE.get(n, 1.5)) * SR)]
    e = np.convolve(np.abs(x).max(1), np.ones(960) / 960, 'same'); last = np.flatnonzero(e > pk * .01); x = x[:last[-1] + 960 if len(last) else None]
    k = min(96, len(x)); x[:k] *= np.linspace(0, 1, k)[:, None]; k = min(int(.25 * len(x)), int(.6 * SR)); x[-k:] *= 1 if n.startswith('d_') else (np.linspace(1, 0, k) ** 1.5)[:, None]
    x *= .8 / np.abs(x).max(); [wavfile.write(os.path.join(o, n + '.wav'), SR, (x * 32767).astype(np.int16)) for o in (Z, ZE)]; print('%s %.2f/%.2fs Start %.2f' % (n, len(x) / SR, len(m) / SR, a / SR), end=' | ')
print()
M = os.path.join(ROOT, 'audio/musik_el'); os.makedirs(M, exist_ok=True)
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'musik/*.mp3'))):
    n = os.path.basename(f)[:-4]; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', 'loudnorm=I=-20:TP=-2:LRA=11', '-ac', '2', '-ar', str(SR), '-c:a', 'pcm_s16le', os.path.join(M, n + '.wav')], check=True); print('Musik', n)
