#!/usr/bin/env python3
# Tauscht einzelne Bilder im fertigen Film: nur der betroffene Abschnitt zwischen zwei Schluesselbildern wird neu gepackt.
# hp-tausch.py <ordner mit bilder/, marke.png> <altes bild von> <bis> <raumton.ogg> <mix.wav> <ziel mix>, danach Ton neu darunter
import sys, os, subprocess, importlib, json, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__)); k = importlib.import_module('hp-kurz')
B, A0, E0, RAUM, MIX, MIX2 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), *sys.argv[4:7]
F = os.path.join(os.path.dirname(__file__), 'fertig'); L = k.bilder(14335); T = B + '/tausch'; os.makedirs(T, exist_ok=True)
run = lambda *c: subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, c)], check=True)
x, sr = sf.read(MIX, always_2d=True); run('-stream_loop', '-1', '-i', RAUM, '-t', len(x) / sr + 1, '-ar', sr, '-ac', 2, T + '/raum.wav')
r, _ = sf.read(T + '/raum.wav', always_2d=True); sf.write(MIX2, x + 1.4 * r[:len(x)], sr, subtype='PCM_24')   # leiser Raumton, damit die Stille nie ganz tot ist
K = [0] + [next(j for j, i in enumerate(L) if i >= g) for g in (4676, 9288)] + [len(L)]; n0, n1 = L.index(A0), L.index(E0)
for nm, a, b, teil in (('halbpapa', 0, len(L), 0), ('halbpapa-teil1', K[0], K[1], 1), ('halbpapa-teil2', K[1], K[2], 2), ('halbpapa-teil3', K[2], K[3], 3)):
    q = f'{F}/{nm}.mp4'; D = (b - a) / 30; v = q
    if a <= n0 and n1 <= b:
        p = [l.split(',') for l in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', q], capture_output=True, text=True).stdout.split()]
        s = sorted(round(float(l[0]) * 30) for l in p if 'K' in l[1]); u = max(i for i in s if i <= n0 - a); o = min([i for i in s if i >= n1 - a] + [b - a]); print(nm, 'Abschnitt', u, o, 'neu', n0 - a, n1 - a)
        for f in os.listdir(T):
            if f.endswith('.png'): os.remove(f'{T}/{f}')
        run('-ss', max(0, (u - .4) / 30), '-i', q, '-frames:v', o - u, '-vf', 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+bitexact,format=rgb24', '-start_number', 0, T + '/%05d.png')
        for j in range(n0, n1):
            z = f'{T}/{j - a - u:05d}.png'; c = ['-i', f'{B}/bilder/{L[j]:05d}.jpg']
            run(*c, *(['-i', B + '/marke.png', '-filter_complex', 'overlay=0:0'] if teil else []), z)
        run('-i', q, '-map', '0:v', '-c', 'copy', '-bsf:v', 'h264_mp4toannexb', '-frames:v', u, T + '/1.ts')
        run('-framerate', 30, '-i', T + '/%05d.png', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_inp+bitexact,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', 20 if teil else 25, '-maxrate', '9000k', '-bufsize', '18M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', T + '/2.ts')
        run('-ss', (o + .4) / 30, '-i', q, '-map', '0:v', '-c', 'copy', '-bsf:v', 'h264_mp4toannexb', T + '/3.ts') if o < b - a else 0
        with open(T + '/v.txt', 'w') as w: [w.write(f"file '{i}.ts'\nduration {n / 30:.6f}\n") for i, n in ((1, u), (2, o - u), (3, b - a - o)) if n]
        v = T + '/v.txt'
    z = f'{T}/{nm}.mp4'; run(*(['-f', 'concat', '-safe', 0] if v != q else []), '-i', v, '-ss', a / 30, '-t', D, '-i', MIX2, '-map', '0:v', '-c:v', 'copy', '-filter_complex', f'[1:a]volume=0.75dB,alimiter=limit=0.83:level=false:attack=2:release=40,afade=t=in:d=0.01,afade=t=out:st={D-.04:.4f}:d=0.04[a]', '-map', '[a]', '-c:a', 'aac', '-b:a', '320k', '-ar', 48000, '-t', D, '-movflags', '+faststart', z)
    print(nm, subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=codec_name,duration,nb_read_packets', '-of', 'csv=p=0', z], capture_output=True, text=True).stdout.split(), 'soll', b - a)
