#!/usr/bin/env python3
"""python3 engine/flicken.py <ep> <kapitel> <shot-nr,shot-nr,...> [datei.mp4]
Rechnet in einem fertigen Kapitelvideo nur die genannten Einstellungen neu (auf Schluesselbilder gerundet) und
setzt sie ohne neues Komprimieren des Rests ein. Laenge und Bildzahl bleiben gleich."""
import json, os, re, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
ep, ch, nr = sys.argv[1], sys.argv[2], sys.argv[3].split(','); mp4 = sys.argv[4] if len(sys.argv) > 4 else f'uebergabe/{ep[:4]}/{ch}.mp4'
run = lambda *a: subprocess.run(a, check=True, capture_output=True, text=True).stdout
info = json.loads(run('node', '-e', f"""const C=require('./engine/core'),E=C.loadEpisode('{ep}'),i=E.chapters.findIndex(c=>c.id==='{ch}');
console.log(JSON.stringify({{t0:E.chapters[i].t0,shots:E.shots.map(s=>[s.id,s.t0,s.t1])}}))""").strip().splitlines()[-1])
F0 = round(info['t0'] * 30)
flags = [l for l in run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', mp4).split() if l]
P = sorted((round(float(l.split(',')[0]) * 30), 'K' in l.split(',')[1]) for l in flags); n = len(P); off = P[0][0]
key = [p - off for p, k in P if k] + [n]
teile = []
for x in nr:
    s = next(s for s in info['shots'] if s[0] == f'{ch}#{x}'); a, b = int(s[1] * 30) - F0, int(s[2] * 30) + 2 - F0
    a = max([k for k in key if k <= max(a, 0)]); b = min([k for k in key if k >= min(b, n)])
    if teile and a <= teile[-1][1]: teile[-1][1] = max(b, teile[-1][1])
    else: teile.append([a, b])
print(ch, 'neu:', teile, 'von', n, flush=True)
with tempfile.TemporaryDirectory(dir=os.path.dirname(mp4) and f'build/{ep}') as T:
    T = os.path.abspath(T); schnitt = sorted({v for t in teile for v in t} - {0, n}); 
    run('ffmpeg', '-v', 'error', '-i', mp4, '-c', 'copy', '-an', '-f', 'segment', *(['-segment_frames', ','.join(map(str, schnitt))] if schnitt else ['-segment_time', '99999']), '-reset_timestamps', '1', f'{T}/s%03d.mp4')
    gr = [0, *schnitt, n]; L = []
    for i, (a, b) in enumerate(zip(gr, gr[1:])):
        f = f'{T}/s{i:03d}.mp4'
        if any(a >= t[0] and b <= t[1] for t in teile):
            f = f'{T}/n{i:03d}.mp4'; subprocess.run(['node', 'engine/render.js', ep, '--part', f'{F0 + a},{F0 + b},{f}', '--crf', '20'], check=True, stdout=subprocess.DEVNULL)
        m = int(run('ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f).strip().strip(','))
        assert m == b - a, (f, m, b - a); L.append(f"file '{f}'\n")
    open(f'{T}/l.txt', 'w').writelines(L)
    run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{T}/l.txt', '-c', 'copy', '-an', '-movflags', '+faststart', f'{T}/neu.mp4')
    h = lambda f: [l.split(',')[-1].strip() for l in run('ffmpeg', '-v', 'error', '-i', f, '-f', 'framemd5', '-').splitlines() if not l.startswith('#')]
    A, B = h(mp4), h(f'{T}/neu.mp4'); assert len(A) == len(B) == n, (len(A), len(B), n)
    x = [i for i in range(n) if A[i] != B[i]]; aussen = [i for i in x if not any(t[0] <= i < t[1] for t in teile)]
    assert not aussen, ('Bilder ausserhalb geaendert', aussen[:5]); os.replace(f'{T}/neu.mp4', mp4); print('fertig,', len(x), 'Bilder neu, Rest unveraendert')
