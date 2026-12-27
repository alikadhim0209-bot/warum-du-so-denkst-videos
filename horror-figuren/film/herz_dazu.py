"""Macht vorhandene, zu tiefe Herzschlaege auf dem Handy hoerbar (Regel 40), ohne den Film neu zu mischen.
python3 film/herz_dazu.py <rezept.json> <ein.mp4> <aus.mp4>     Bild wird kopiert, nur Ton neu gepackt.
Legt auf jeden Schlag aus dem Rezept ("herz", gleiche Zeitformel wie nachmisch.py) die Obertoene von herzschlag_handy.
Jeder Schlag 12 dB ueber dem Rest ab 250 Hz, aber nie lauter als DECKEL (bleibt unter der Stimme). Stille vor Schrecken bleibt still."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; R = json.load(open(sys.argv[1])); ein, aus = sys.argv[2:4]; ZIEL, DECKEL = float(os.environ.get('ZIEL', 12)), float(os.environ.get('DECKEL', -20)); KD = os.environ.get('KLAENGE', '/home/user/Claude-AI/klaenge')
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', ein, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float).copy()
hp = lambda x, f: sosfilt(butter(4, f, 'high', fs=SR, output='sos'), x)
def dB(x): m = SR//100; e = (x[:len(x)//m*m].reshape(-1, m)**2).mean(1); return 10*np.log10(np.convolve(e, np.ones(3)/3, 'same') + 1e-10)
h0, _ = sf.read(f'{KD}/herzschlag_handy.ogg')
def schlag(x): x = x[:int(.55*SR)].copy(); x[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR)); return x*10**(-dB(hp(x, 250)).max()/20)
hoch, voll = schlag(hp(h0, 180)), schlag(h0)      # hoch: nur Obertoene auf alte tiefe Schlaege; voll: neue Stelle ohne alten Schlag (8. Zahl = 1)
for t0, t1, d in R.get('leiser', []): a *= np.interp(np.arange(len(a))/SR, [t0 - .3, t0, t1, t1 + .15], [1, 10**(d/20), 10**(d/20), 1])[:, None]      # freiwillig: Stelle vor einem Schreck absenken
L = dB(hp(a.mean(1), 250)); neu = np.zeros(len(a) + SR); Z = []
still = [(s['t'] - s.get('still', 1) - .1, s['t'] + .3) for s in R.get('schreck', [])]
for t0, t1, d0, d1, v0, v1, *x in R.get('herz', []):      # 7. Zahl (freiwillig): eigener DECKEL, z. B. -15 fuer laute Stellen ohne Sprache
    t = t0; deckel = x[0] if x else DECKEL; h = voll if len(x) > 1 and x[1] else hoch
    while t < t1 - .3:
        n = 60/(v0 + (v1 - v0)*(t - t0)/(t1 - t0))
        if not any(p - .45 < t < q for p, q in still):
            i = int(t*100); rest = np.median(np.sort(L[max(0, i - 5):i + int(n*100)])[:max(4, int(n*33))]); g = float(np.clip(rest + ZIEL, -27, deckel)); k = int(t*SR); neu[k:k + len(h)] += h*10**(g/20); Z.append(round(t, 3))
        t += n
w = aus + '.wav'; sf.write(w, a + neu[:len(a), None], SR, subtype='FLOAT')
br = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=bit_rate', '-of', 'csv=p=0', ein], capture_output=True, text=True).stdout.strip() or '192000'
for grenze in (.84, .79, .74, .69, .64):      # Packen schwingt manchmal ueber, dann Begrenzer enger
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ein, '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', f'lowpass=f=15500,aresample=192000,alimiter=limit={grenze}:attack=2:release=60:level=false,aresample=48000', '-c:a', 'aac', '-aac_coder', 'fast', '-b:a', br, '-movflags', '+faststart', aus], check=True)
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', aus, '-vn', '-ac', '2', '-ar', '192000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    if abs(y).max() < .85: break
os.remove(w); json.dump(Z, open(aus + '.herz.json', 'w')); print(len(Z), 'Schlaege')
