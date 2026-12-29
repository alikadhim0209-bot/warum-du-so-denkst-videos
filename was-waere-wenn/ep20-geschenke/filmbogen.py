#!/usr/bin/env python3
"""Boegen vom fertigen Film: python3 ep20-geschenke/filmbogen.py <film.mp4> <zielordner>
Je Kapitel zwei Bilder je Sekunde mit Zeit und Untertitel (hoechstens zwei Boegen), dazu 01/1 und 11/8 bis 11/14 mit vier Bildern je Sekunde."""
import sys, os, json, subprocess, textwrap, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
film, ziel = sys.argv[1:3]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(ziel, exist_ok=True)
T = json.load(open(os.path.join(ROOT, 'build/ep20-geschenke/timeline.json'))); L = T['lines']; W, H, TX, SP = 320, 180, 72, 6
fo = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if n > 12 else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
f1, f2 = fo(13), fo(11)
def bilder(a, b, fps):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{int(a // 60):02d}:{a % 60:06.3f}', '-i', film, '-t', f'{b - a:.3f}', '-vf', f'fps={fps}:round=down,scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    n = len(r) // (W * H * 3); A = np.frombuffer(r[:n * W * H * 3], np.uint8).reshape(n, H, W, 3); return [(a + i / fps, Image.fromarray(A[i])) for i in range(n)]
def text(t):
    for l in L:
        if l['t0'] - .05 <= t <= l['t1'] + .05: return l['sp'], l['text']
    return '', ''
def bogen(B, name, titel, q=74):
    n = math.ceil(len(B) / SP); c = Image.new('RGB', (W * SP + 5 * (SP - 1), 26 + n * (H + TX + 4)), '#15151c'); d = ImageDraw.Draw(c); d.text((8, 5), titel, '#ffd84a', font=f1)
    for i, (t, b) in enumerate(B):
        x, y = i % SP * (W + 5), 26 + i // SP * (H + TX + 4); c.paste(b, (x, y)); sp, tx = text(t); d.text((x + 3, y + H + 2), f'{int(t // 60)}:{t % 60:04.1f}  {sp}', '#8fd0ff', font=f2)
        z = textwrap.wrap(tx, 52); d.multiline_text((x + 3, y + H + 16), '\n'.join(z[:4]) + (' …' if len(z) > 4 else ''), '#ffffff', font=f2, spacing=1)
    p = os.path.join(ziel, name + '.jpg'); c.save(p, quality=q, optimize=True); print(name, len(B), c.size, os.path.getsize(p) // 1024, 'KB')
K = []
for l in L:
    if not K or K[-1][0] != l['ch']: K.append([l['ch'], l['t0'] - .24 if K else 0.])
for i, (k, a) in enumerate(K):
    b = K[i + 1][1] if i + 1 < len(K) else T['total']; B = bilder(a, b, 2); m = SP * math.ceil(len(B) / 2 / SP)
    for j, t in enumerate((B[:m], B[m:])): bogen(t, f'{i + 1:02d}_{k}_{"ab"[j]}', f'{i + 1:02d} {k}, Teil {j + 1} von 2, zwei Bilder je Sekunde')
S = {s.split('#')[1].split()[0]: float(s.split('global ')[1].split()[0]) for s in subprocess.run(['node', 'engine/cli.js', 'info', 'ep20-geschenke', 'einloesen'], cwd=ROOT, env={**os.environ, 'V2': '1'}, capture_output=True, text=True).stdout.splitlines() if s.startswith('einloesen#')}
Z = [float(s.split('global ')[1].split()[0]) for s in subprocess.run(['node', 'engine/cli.js', 'info', 'ep20-geschenke', 'zettel'], cwd=ROOT, env={**os.environ, 'V2': '1'}, capture_output=True, text=True).stdout.splitlines() if s.startswith('zettel#')]
bogen(bilder(0, Z[1], 4), 'fein_01_1', '01/1, vier Bilder je Sekunde')
B = bilder(S['8'], S['15'], 4); m = SP * math.ceil(len(B) / 3 / SP)
for j in range(3): bogen(B[j * m:(j + 1) * m], f'fein_11_8-14_{"abc"[j]}', f'11/8 bis 11/14, Teil {j + 1} von 3, vier Bilder je Sekunde')
