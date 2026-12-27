"""Macht vorhandene, zu tiefe Herzschlaege auf dem Handy hoerbar (Regel 40), ohne den Film neu zu mischen.
python3 film/herz_dazu.py <rezept.json> <ein.mp4> <aus.mp4>     Bild wird kopiert, nur Ton neu gepackt.
Legt auf jeden Schlag aus dem Rezept ("herz", gleiche Zeitformel wie nachmisch.py) die Obertoene von herzschlag_handy.
Jeder Schlag 12 dB ueber dem Rest ab 250 Hz, aber nie lauter als DECKEL (bleibt unter der Stimme). Stille vor Schrecken bleibt still."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; R = json.load(open(sys.argv[1])); ein, aus = sys.argv[2:4]; ZIEL, DECKEL = 12, float(os.environ.get('DECKEL', -20)); KD = os.environ.get('KLAENGE', '/home/user/Claude-AI/klaenge')
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', ein, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float).copy()
hp = lambda x, f: sosfilt(butter(4, f, 'high', fs=SR, output='sos'), x)
def dB(x): m = SR//100; e = (x[:len(x)//m*m].reshape(-1, m)**2).mean(1); return 10*np.log10(np.convolve(e, np.ones(3)/3, 'same') + 1e-10)
h, _ = sf.read(f'{KD}/herzschlag_handy.ogg'); h = hp(h, 180)[:int(.55*SR)]; h[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR)); h *= 10**(-dB(hp(h, 250)).max()/20)
L = dB(hp(a.mean(1), 250)); neu = np.zeros(len(a) + SR); Z = []
still = [(s['t'] - s.get('still', 1) - .1, s['t'] + .3) for s in R.get('schreck', [])]
for t0, t1, d0, d1, v0, v1 in R.get('herz', []):
    t = t0
    while t < t1 - .3:
        n = 60/(v0 + (v1 - v0)*(t - t0)/(t1 - t0))
        if not any(p - .45 < t < q for p, q in still):
            i = int(t*100); rest = np.median(np.sort(L[max(0, i - 5):i + int(n*100)])[:max(4, int(n*33))]); g = float(np.clip(rest + ZIEL, -27, DECKEL)); k = int(t*SR); neu[k:k + len(h)] += h*10**(g/20); Z.append(round(t, 3))
        t += n
w = aus + '.wav'; sf.write(w, a + neu[:len(a), None], SR, subtype='FLOAT')
br = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=bit_rate', '-of', 'csv=p=0', ein], capture_output=True, text=True).stdout.strip() or '192000'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ein, '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'lowpass=f=15500,aresample=192000,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=48000', '-c:a', 'aac', '-aac_coder', 'fast', '-b:a', br, '-movflags', '+faststart', aus], check=True)
os.remove(w); json.dump(Z, open(aus + '.herz.json', 'w')); print(len(Z), 'Schlaege')
