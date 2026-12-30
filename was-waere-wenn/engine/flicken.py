#!/usr/bin/env python3
"""Tauscht einzelne neu gerechnete Stellen in einem fertigen Film, der Rest bleibt Bit fuer Bit, der Ton auch.
python3 engine/flicken.py <folge> <film.mp4> <ziel.mp4> --stellen von-bis,von-bis (Sekunden) [--ton neuer_mix.wav] [--teile ordner] [--jobs 4]
Jede Stelle wird auf den Schluesselbildern des Films erweitert und mit engine/render.js neu gezeichnet. Schon gerechnete Stellen in --teile werden wiederverwendet: nach Aenderungen loeschen."""
import sys, os, json, subprocess, bisect
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'engine')); from bildrate import bildrate
ep, film, ziel = sys.argv[1:4]; opt = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
FPS = bildrate(ep); T = opt('--teile', os.path.splitext(ziel)[0] + '_teile'); os.makedirs(T, exist_ok=True)
run = lambda a, **k: subprocess.run(a, check=True, **k)
pk = [l.split(',') for l in subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', film], text=True).split()]
n = len(pk); key = sorted({round(float(p[0]) * FPS) for p in pk if 'K' in p[1]})
st = []
for s in opt('--stellen').split(','):
    a, b = (float(x) for x in s.split('-')); a = key[bisect.bisect_right(key, round(a * FPS)) - 1]; i = bisect.bisect_left(key, round(b * FPS)); b = key[i] if i < len(key) else n
    st.append([a, b])
st.sort(); m = []
for a, b in st:
    if m and a <= m[-1][1]: m[-1][1] = max(b, m[-1][1])
    else: m.append([a, b])
print('neu:', ', '.join(f'{a/FPS:.2f}-{b/FPS:.2f}' for a, b in m), f'= {sum(b-a for a, b in m)/FPS:.1f} s'); liste = []; z = 0
def alt(a, b):
    o = f'{T}/alt_{a:06d}_{b:06d}.mp4'
    run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a/FPS:.6f}', '-i', film, '-frames:v', str(b - a), '-map', '0:v', '-c', 'copy', '-video_track_timescale', '15360', o]); return o
SH = json.load(open(next(f for f in (f'{ROOT}/build/{ep}/events_v2.json', f'{ROOT}/build/{ep}/events.json') if os.path.exists(f))))['shots']
def neu(a, b):
    ab = next((s[1] + .006 for s in SH if a / FPS <= s[1] + .006 < (a + 1) / FPS), 0)  # beginnt hier eine Einstellung: erstes Bild nicht mehr aus der vorigen (deren Fahrt braucht es dann auch nicht)
    r = f'{T}/neu_{a:06d}_{b:06d}.mp4'
    if not os.path.exists(r): run(['node', os.path.join(ROOT, 'engine/render.js'), ep, '--from', repr(a / FPS), '--to', repr(b / FPS), '--out', r, '--audio', '/keins', '--ab', repr(ab), '--jobs', opt('--jobs', '4')], env={**os.environ, 'V2': '1'}, cwd=ROOT)
    o = r[:-4] + '_q.mp4'; run(['ffmpeg', '-v', 'error', '-y', '-i', r, '-map', '0:v', '-c', 'copy', '-video_track_timescale', '15360', o]); return o
for a, b in m:
    if a > z: liste.append(alt(z, a))
    liste.append(neu(a, b)); z = b
if z < n: liste.append(alt(z, n))
with open(f'{T}/l.txt', 'w') as f:
    for t in liste: c = int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', t], text=True).strip().strip(',')); f.write(f"file '{os.path.abspath(t)}'\nduration {c / FPS:.6f}\n")
ton = opt('--ton')
run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{T}/l.txt', '-i', ton or film, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-video_track_timescale', '15360'] + (['-t', str(n / FPS), '-c:a', 'aac', '-b:a', '192k'] if ton else ['-c:a', 'copy']) + ['-movflags', '+faststart', ziel])
for t in liste: os.remove(t)
z = sorted(float(x.strip(',')) for x in subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', ziel], text=True).split())
schief = [i for i, t in enumerate(z) if abs(t - z[0] - i / FPS) > .002]; print('Zeitstempel', 'OK' if not schief and z[0] < .001 else f'FALSCH ab Bild {schief[:3]}, Start {z[0]}')
k = int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', ziel], text=True).strip().strip(','))
print('fertig', ziel, k, 'Bilder', 'OK' if k == n else f'FALSCH, soll {n}')
