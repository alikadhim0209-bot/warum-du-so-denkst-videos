# halbpapa zusammensetzen: python3 film/hp-fertig.py <build> <mix.wav> <ausordner> <schrift.ttf>
# Laesst die Bilder aus hp-kurz.WEG weg, legt den schon gekuerzten Ton darunter und schneidet drei lueckenlose Teile (Marke TEIL n oben, keine Tafel am Ende).
import os, subprocess, sys, importlib
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); kz = importlib.import_module('hp-kurz')
B, MIX, AUS, TTF = sys.argv[1:5]; N = 14335; L = kz.bilder(N); GR = [4676, 9288]; os.makedirs(AUS, exist_ok=True)
fehlt = [i for i in L if not os.path.exists(f'{B}/bilder/{i:05d}.jpg')]; assert not fehlt, (len(fehlt), fehlt[:5])
K = [0] + [next(j for j, i in enumerate(L) if i >= g) for g in GR] + [len(L)]
def bau(a, b, ziel, rate, marke=None):
    d = f'{B}/liste'; subprocess.run(['rm', '-rf', d]); os.makedirs(d)
    for n, i in enumerate(L[a:b]): os.symlink(os.path.abspath(f'{B}/bilder/{i:05d}.jpg'), f'{d}/{n:05d}.jpg')
    D = (b - a)/30; c = ['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{d}/%05d.jpg', '-ss', f'{a/30:.5f}', '-t', f'{D:.5f}', '-i', MIX]; v = '[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]'
    if marke:
        im = Image.new('RGBA', (1080, 1920)); q = ImageDraw.Draw(im); f = ImageFont.truetype(TTF, 54); w = q.textlength(marke, font=f); q.rounded_rectangle((540 - w/2 - 30, 108, 540 + w/2 + 30, 192), 20, fill=(200, 22, 34, 235)); q.text((540, 151), marke, font=f, fill='#fff', anchor='mm'); im.save(f'{B}/marke.png')
        c += ['-i', f'{B}/marke.png']; v = '[0:v]scale=out_color_matrix=bt709:out_range=tv[x];[x][2:v]overlay,format=yuv420p[v]'
    c += ['-filter_complex', v + f';[1:a]volume=0.75dB,alimiter=limit=0.83:level=false:attack=2:release=40,afade=t=in:d=0.01,afade=t=out:st={D - .04:.4f}:d=0.04[a]', '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-b:v', rate, '-maxrate', '9000k', '-bufsize', '18M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-t', f'{D:.5f}', '-movflags', '+faststart', ziel]
    i = c.index('-colorspace')   # zwei Durchgaenge: ruhige Bilder geben Platz an schnelle ab, sonst werden Laufszenen kloetzig
    for q in (1, 2): subprocess.run(c[:i] + ['-pass', str(q), '-passlogfile', f'{B}/zwei'] + (c[i:] if q == 2 else c[i:-1] + ['-f', 'mp4', '/dev/null']), check=True)
    print(ziel, round(D, 3), round(os.path.getsize(ziel)/1e6, 1), 'MB', flush=True)
if 'teile' not in sys.argv: bau(0, len(L), f'{AUS}/halbpapa.mp4', '1015k')
for n in (1, 2, 3): bau(K[n - 1], K[n], f'{AUS}/halbpapa-teil{n}.mp4', {1: '3500k', 2: '3500k', 3: '3300k'}[n], f'TEIL {n}')
