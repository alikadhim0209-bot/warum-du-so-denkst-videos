#!/usr/bin/env python3
"""Kontrolle der Hochformat-Ausschnitte: je naher Einstellung ein Bild aus dem Film, der Ausschnitt hell, der Rest dunkel, Nummer = Platz in der Datei.
python3 engine/fokus_bogen.py <fokus.json> <film.mp4> <ziel-anfang>   -> <ziel-anfang>_0.jpg, _1.jpg ...
Schneidet der Ausschnitt weg, worum es geht (Uhrzeit, Schild, Hand, Gegenstand, Gegenueber), beim Eintrag "ganz": true setzen."""
import json, sys, subprocess
from PIL import Image, ImageDraw
from concurrent.futures import ThreadPoolExecutor
F, FILM, Z = sys.argv[1:4]; L = [(i, q) for i, q in enumerate(json.load(open(F))) if not q.get('ganz')]


def bild(a):
    i, q = a; t = q['t0'] + (q['t1'] - q['t0']) * .55
    r = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '1', '-ss', f'{t:.2f}', '-i', FILM, '-frames:v', '1', '-vf', 'scale=256:144', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    im = Image.frombytes('RGB', (256, 144), r); g = im.point(lambda v: v * 2 // 5); x = int(min(1312, max(0, q['x'] * 1920 - 304)) / 7.5)
    g.paste(im.crop((x, 0, x + 81, 144)), (x, 0)); d = ImageDraw.Draw(g); d.rectangle((0, 0, 28, 11), fill='black'); d.text((1, 0), str(i), fill='yellow'); return g


with ThreadPoolExecutor(3) as ex: B = list(ex.map(bild, L))
for s in range(0, len(B), 84):
    T = B[s:s + 84]; o = Image.new('RGB', (7 * 258, -(-len(T) // 7) * 146))
    for k, g in enumerate(T): o.paste(g, (k % 7 * 258, k // 7 * 146))
    o.save(f'{Z}_{s // 84}.jpg', quality=85); print(f'{Z}_{s // 84}.jpg', len(T))
