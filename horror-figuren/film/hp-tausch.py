#!/usr/bin/env python3
# Tauscht einzelne Bilder im fertigen Film: nur der betroffene Abschnitt zwischen zwei Schluesselbildern wird neu gepackt.
# hp-tausch.py <ordner mit bilder/> <schrift.ttf> <mix.wav mit Raumton>; ersetzt genau die Bilder, die in bilder/ liegen
from PIL import Image, ImageDraw, ImageFont
import sys, os, subprocess, importlib, json, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__)); k = importlib.import_module('hp-kurz')
B, TTF, MIX2 = sys.argv[1:4]
F = os.path.join(os.path.dirname(__file__), 'fertig'); L = k.bilder(14335); T = B + '/tausch'; os.makedirs(T, exist_ok=True)
run = lambda *c: subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, c)], check=True)
K = [0] + [next(j for j, i in enumerate(L) if i >= g) for g in (4676, 9288)] + [len(L)]; NEU = [j for j, i in enumerate(L) if os.path.exists(f'{B}/bilder/{i:05d}.jpg')]
for nm, a, b, teil in (('halbpapa', 0, len(L), 0), ('halbpapa-teil1', K[0], K[1], 1), ('halbpapa-teil2', K[1], K[2], 2), ('halbpapa-teil3', K[2], K[3], 3)):
    q = f'{F}/{nm}.mp4'; D = (b - a) / 30; v = q
    M = [j - a for j in NEU if a <= j < b]   # neue Bilder in diesem Stueck
    if M:
        p = [l.split(',') for l in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', q], capture_output=True, text=True).stdout.split()]
        s = sorted(round(float(l[0]) * 30) for l in p if 'K' in l[1]); grenz = s + [b - a]; ab = []
        for u, o in zip(grenz, grenz[1:]):   # Abschnitte: alt lassen oder neu packen, gleiche zusammenfassen
            n = any(u <= m < o for m in M)
            if ab and ab[-1][2] == n: ab[-1][1] = o
            else: ab.append([u, o, n])
        print(nm, 'neu gepackt', [(u, o) for u, o, n in ab if n], flush=True)
        if teil:
            im = Image.new('RGBA', (1080, 1920)); d = ImageDraw.Draw(im); f = ImageFont.truetype(TTF, 54); w = d.textlength(f'TEIL {teil}', font=f); d.rounded_rectangle((540 - w/2 - 30, 108, 540 + w/2 + 30, 192), 20, fill=(200, 22, 34, 235)); d.text((540, 151), f'TEIL {teil}', font=f, fill='#fff', anchor='mm'); im.save(T + '/marke.png')
        for i, (u, o, n) in enumerate(ab):
            if not n: run('-ss', (u + .4) / 30 if u else 0, '-i', q, '-map', '0:v', '-c', 'copy', '-bsf:v', 'h264_mp4toannexb', '-frames:v', o - u, f'{T}/s{i}.ts'); continue
            for g in os.listdir(T):
                if g.endswith('.png') and g != 'marke.png': os.remove(f'{T}/{g}')
            run('-ss', max(0, (u - .4) / 30), '-i', q, '-frames:v', o - u, '-vf', 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+bitexact,format=rgb24', '-start_number', 0, T + '/%05d.png')
            for m in M:
                if u <= m < o:
                    im = Image.open(f'{B}/bilder/{L[m + a]:05d}.jpg').convert('RGB')
                    if teil: k2 = Image.open(T + '/marke.png'); im.paste(k2, (0, 0), k2)
                    im.save(f'{T}/{m - u:05d}.png', compress_level=1)
            run('-framerate', 30, '-i', T + '/%05d.png', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_inp+bitexact,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', 23 if teil else 31, '-maxrate', '9000k', '-bufsize', '18M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f'{T}/s{i}.ts')
        with open(T + '/v.txt', 'w') as w: [w.write(f"file 's{i}.ts'\nduration {(o - u) / 30:.6f}\n") for i, (u, o, n) in enumerate(ab)]
        v = T + '/v.txt'
    z = f'{T}/{nm}.mp4'; run(*(['-f', 'concat', '-safe', 0] if v != q else []), '-i', v, '-ss', a / 30, '-t', D, '-i', MIX2, '-map', '0:v', '-c:v', 'copy', '-filter_complex', f'[1:a]volume=0.75dB,alimiter=limit=0.83:level=false:attack=2:release=40,afade=t=in:d=0.01,afade=t=out:st={D-.04:.4f}:d=0.04[a]', '-map', '[a]', '-c:a', 'aac', '-b:a', '320k', '-ar', 48000, '-t', D, '-movflags', '+faststart', z)
    print(nm, subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=codec_name,duration,nb_read_packets', '-of', 'csv=p=0', z], capture_output=True, text=True).stdout.split(), 'soll', b - a)
