"""Straffe Fassung von "freund" (2:57) aus den fertigen Bildern: ohne die zwei Erklaerstrecken, ohne Nebelabend, Schluss nach "Man sammelt Stunden."
Aufruf: python3 kurzfassung_freund.py MIX.wav ENDBILDER_QUER ENDBILDER_HOCH    (Endbilder 5920-5959 ohne Untertitel nach "Stunden.")"""
import os, subprocess, sys, numpy as np, soundfile as sf
from PIL import Image
Z = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); mix, eq, eh = sys.argv[1:4]
# Ton: Bildnummern [von, bis) der langen Fassung, sprachgenau geschnitten
TON = [(0, 3956), (4134, 4415), (4813, 5162), (5227, 5958)]
# Bild: gleiche Gesamtlaenge, Schnitt erst auf dem ersten sauberen Bild, am dritten Schnitt weiche Blende
N = sum(b - a for a, b in TON); versatz = [a - sum(q - p for p, q in TON[:i]) for i, (a, _) in enumerate(TON)]
p1 = 3963; p2 = 4819 - versatz[2]; p3 = 5227 - versatz[3]
def quelle(k):
    if k < p1: return [(k, 1)]
    if k < p2: return [(k + versatz[1], 1)]
    d = k - (p3 - 4)
    if d < 0: return [(k + versatz[2], 1)]
    if d < 7: w = (d + 1) / 8; return [(k + versatz[2], 1 - w), (k + versatz[3], w)]
    return [(k + versatz[3], 1)]
def datei(B, E, n): p = f'{E}/f_{n:05d}.jpg'; return p if n >= 5920 else f'{B}/f_{n:05d}.jpg'
print('Bilder', N, 'Sekunden', N / 30, 'Wechsel bei', p1 / 30, p2 / 30, p3 / 30)
y, r = sf.read(mix); assert r == 48000; q = 1600; fl = 480; aus = np.zeros((N * q, 2)); pos = 0
for i, (a, b) in enumerate(TON):  # 10 ms Kreuzblende an jedem Schnitt
    s, e = max(0, a * q - (fl if i else 0)), b * q; x = y[s:e].copy()
    if i: x[:fl] *= np.linspace(0, 1, fl)[:, None]; aus[pos - fl:pos] *= np.linspace(1, 0, fl)[:, None]; aus[pos - fl:pos - fl + len(x)] += x
    else: aus[:len(x)] = x
    pos += (b - a) * q
k = 14400; aus[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]; sf.write(f'{Z}/arbeit/kurz.wav', aus, 48000, subtype='PCM_24')
for name, B, E, br in (('freund_kurz', 'arbeit/freund.de_fertig/bilder', eq, '3900k'), ('freund_kurz_hoch', 'arbeit/freund_hoch/bilder', eh, '3900k')):
    o = f'{Z}/arbeit/{name}'; os.makedirs(o, exist_ok=True)
    for f in os.listdir(o): os.remove(f'{o}/{f}')
    for k in range(N):
        Q = quelle(k); z = f'{o}/k_{k:05d}.jpg'; P = [datei(f'{Z}/{B}', E, n) for n, _ in Q]
        if len(Q) == 1: os.symlink(P[0], z)
        else: Image.blend(Image.open(P[0]).convert('RGB'), Image.open(P[1]).convert('RGB'), Q[1][1]).save(z, quality=95)
    ein = ['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{o}/k_%05d.jpg']; c = ['-c:v', 'libx264', '-preset', 'medium', '-b:v', br, '-maxrate', '7M', '-bufsize', '14M', '-pix_fmt', 'yuv420p', '-passlogfile', f'{Z}/arbeit/{name}_log']
    subprocess.run(ein + c + ['-pass', '1', '-an', '-f', 'null', '-'], check=True)
    subprocess.run(ein + ['-i', f'{Z}/arbeit/kurz.wav', '-map', '0:v', '-map', '1:a'] + c + ['-pass', '2', '-af', 'aresample=192000,alimiter=limit=0.74:attack=2:release=60:level=false,aresample=48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', f'{Z}/filme/{name}.de.mp4'], check=True); print(name)
