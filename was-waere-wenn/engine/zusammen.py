#!/usr/bin/env python3
"""Setzt fertige stumme Kapitelvideos zum ganzen Film zusammen.
python3 engine/zusammen.py <folge> <ordner mit <kapitel>.mp4> <ziel.mp4> [--ton build/<folge>/mix.wav] [--nur pruefen]
Prueft Groesse, Bildrate und Bildzahl jedes Kapitels gegen timeline.json. Liegt das erste Bild eines Kapitels durch
Rundung vor dem Kapitelstart (es zeigt dann noch das vorige Kapitel oder einen Platzhalter), wird es durch das zweite ersetzt (nur bei 30 Bildern/s: Bei 60 werden keine Bilder gedoppelt, `render.js --ch` zeichnet das erste Bild schon richtig)."""
import sys, os, json, subprocess, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ep, ordner, ziel = sys.argv[1:4]
opt = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
sys.path.insert(0, os.path.join(ROOT, 'engine')); from bildrate import bildrate
tl = json.load(open(os.path.join(ROOT, ep, 'timeline.json'))); FPS = bildrate(ep)
kap = []
for l in tl['lines']:
    if not kap or kap[-1][0] != l['ch']: kap.append([l['ch'], l['t0'] - .24 if kap else 0.])
rund = lambda t: int(t * FPS + .5)  # wie Math.round
plan = [(k, rund(t), rund(kap[i + 1][1] if i + 1 < len(kap) else tl['total']), FPS == 30 and rund(t) / FPS < t) for i, (k, t) in enumerate(kap)]
def sonde(f):
    r = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_read_packets', '-of', 'json', f]))['streams'][0]
    return (r['codec_name'], r['width'], r['height'], r['r_frame_rate'], r['pix_fmt']), int(r['nb_read_packets'])
fehler = []
for k, a, b, flick in plan:
    f = os.path.join(ordner, k + '.mp4')
    if not os.path.exists(f): fehler.append(f'{k}: fehlt'); continue
    art, n = sonde(f)
    if art != ('h264', 1920, 1080, f'{FPS}/1', 'yuv420p'): fehler.append(f'{k}: {art}')
    if n != b - a: fehler.append(f'{k}: {n} Bilder, soll {b - a}')
print(len(plan), 'Kapitel,', plan[-1][2], 'Bilder,', 'erstes Bild wird ersetzt bei:', ' '.join(k for k, *_, f in plan if f) or '-')
print('\n'.join(fehler) or 'alle Kapitel vollstaendig')
if '--nur' in sys.argv: sys.exit(bool(fehler))
if fehler: sys.exit('abgebrochen')
tmp = tempfile.mkdtemp(dir=os.path.dirname(os.path.abspath(ziel)))
def bau(x):
    k, a, b, flick = x; f, o = os.path.join(ordner, k + '.mp4'), os.path.join(tmp, k + '.mp4')
    if not flick: os.symlink(os.path.realpath(f), o); return
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', 'trim=start_frame=1,setpts=PTS-STARTPTS,tpad=start=1:start_mode=clone', '-an', '-r', str(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p',
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', '60', '-threads', '2', o], check=True)
    n = sonde(o)[1]; assert n == b - a, (k, n, b - a)
with ThreadPoolExecutor(3) as p: list(p.map(bau, plan))
open(tmp + '/l.txt', 'w').write('\n'.join(f"file '{k}.mp4'" for k, *_ in plan))
ton = opt('--ton'); arg = ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', tmp + '/l.txt']
if ton: arg += ['-t', str(plan[-1][2] / FPS), '-i', ton, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k']
subprocess.run(arg + ['-c:v', 'copy', '-movflags', '+faststart', ziel], check=True); shutil.rmtree(tmp)
n = sonde(ziel)[1]; print('fertig', ziel, n, 'Bilder', 'OK' if n == plan[-1][2] else 'FALSCH, soll %d' % plan[-1][2])
