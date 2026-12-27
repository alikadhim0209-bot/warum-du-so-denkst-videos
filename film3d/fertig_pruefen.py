"""Technical check of a repaired film: python3 fertig_pruefen.py <old name> <new name>  -> length, stills, black, loudness old/new, number of changed frames"""
import sys, os, re, subprocess, cv2, numpy as np
R = os.path.dirname(os.path.abspath(__file__)); W = lambda n: next(p for p in (f'{R}/fertig/{n}.mp4', f'{R}/fakten/fertig/{n}.mp4') if os.path.exists(p))
def info(p):
    a = subprocess.getoutput(f'ffprobe -v error -show_entries stream=codec_type,nb_frames,r_frame_rate,duration -of csv=p=0 "{p}"').replace('\n', ' '); q = subprocess.getoutput(f'ffmpeg -hide_banner -i "{p}" -vf freezedetect=n=0.0005:d=0.2,blackdetect=d=0.1 -af ebur128=peak=true -f null - </dev/null 2>&1'); return f"{a} | Stand {q.count('freeze_start')} Schwarz {q.count('black_start')} | {re.findall(r'I: +(\S+) LUFS', q)[-1]} LUFS {re.findall(r'Peak: +(\S+)', q)[-1]} dB | {os.path.getsize(p)/1e6:.1f} MB"
a, b = map(W, sys.argv[1:3]); print('alt', info(a)); print('neu', info(b)); A, B = cv2.VideoCapture(a), cv2.VideoCapture(b); D = []
while True:
    x, p = A.read(); y, q = B.read()
    if not x or not y: assert x == y, 'verschieden lang'; break
    D.append(np.abs(cv2.resize(p, (108, 192), interpolation=cv2.INTER_AREA).astype('f4')-cv2.resize(q, (108, 192), interpolation=cv2.INTER_AREA)).mean())
g = [i for i, d in enumerate(D) if d > 1.0]; z = []
for i in g:
    if z and i-z[-1][1] < 6: z[-1][1] = i
    else: z.append([i, i])
print('geänderte Bilder:', z, 'von', len(D))
