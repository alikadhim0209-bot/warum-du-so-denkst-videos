#!/usr/bin/env python3
"""Tauscht einzelne Stellen in einem fertigen, stummen Kapitelvideo (render.js --ch). Der Rest bleibt Bit fuer Bit.
python3 engine/kapflick.py <folge> <erstes_bild_im_film> <kapitel.mp4> <ziel.mp4> von-bis,von-bis   (Bilder im Kapitel, auf Schluesselbildern)"""
import sys, os, subprocess, json, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'engine')); from bildrate import bildrate
ep, F0, film, ziel, st = sys.argv[1:6]; F0 = int(F0); FPS = bildrate(ep); T = os.path.splitext(ziel)[0] + '_teile'; os.makedirs(T, exist_ok=True)
pk = [l.split(',') for l in subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', film], text=True).split()]
n = len(pk); key = {round(float(p[0]) * FPS) for p in pk if 'K' in p[1]} | {n}; run = lambda a, **k: subprocess.run(a, check=True, **k); L = []; z = 0
def alt(a, b): o = f'{T}/alt_{a}.mp4'; run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a/FPS:.6f}', '-i', film, '-frames:v', str(b - a), '-map', '0:v', '-c', 'copy', '-video_track_timescale', '15360', o]); L.append((o, b - a))
for s in st.split(','):
    a, b = map(int, s.split('-')); assert a in key and b in key, (a, b, sorted(key))
    if a > z: alt(z, a)
    r = f'{T}/neu_{a}.mp4'; run(['node', 'engine/render.js', ep, '--from', repr((F0 + a) / FPS), '--to', repr((F0 + b) / FPS), '--crf', '20', '--audio', '/ohne-ton.wav', '--out', r], cwd=ROOT, env={**os.environ, 'V2': '1'})
    o = r[:-4] + '_q.mp4'; run(['ffmpeg', '-v', 'error', '-y', '-i', r, '-map', '0:v', '-c', 'copy', '-video_track_timescale', '15360', o]); L.append((o, b - a)); z = b
if z < n: alt(z, n)
open(f'{T}/l.txt', 'w').write(''.join(f"file '{os.path.abspath(o)}'\nduration {c/FPS:.6f}\n" for o, c in L))
run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{T}/l.txt', '-map', '0:v', '-c', 'copy', '-video_track_timescale', '15360', '-movflags', '+faststart', ziel])
t = sorted(float(x.strip(',')) for x in subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', ziel], text=True).split())
ok = len(t) == n and all(abs(x - i / FPS) < .002 for i, x in enumerate(t)); print('OK' if ok else 'FALSCH', len(t), 'von', n)
if ok: shutil.rmtree(T)
sys.exit(0 if ok else 1)
