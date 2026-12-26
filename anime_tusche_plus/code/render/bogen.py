#!/usr/bin/env python3
"""Kontaktbogen: rendert viele Standbilder parallel und legt sie beschriftet auf einen Bogen.
Aufruf (aus code/):  python3 render/bogen.py <von> <bis> <schritt> <ziel.png> [--param "o=..."] [--spalten 10] [--breite 200] [--prozesse 4]
"""
import argparse, glob, os, shutil, subprocess, sys, tempfile
from PIL import Image, ImageDraw
a = argparse.ArgumentParser()
a.add_argument('von', type=int); a.add_argument('bis', type=int); a.add_argument('schritt', type=int); a.add_argument('ziel')
a.add_argument('--film', default='film/aceleben01'); a.add_argument('--param', default='o=nur:A,B,C;q:PREVIEW')
a.add_argument('--spalten', type=int, default=10); a.add_argument('--breite', type=int, default=200); a.add_argument('--prozesse', type=int, default=4)
a.add_argument('--liste', help='eigene Bildnummern mit Komma statt von/bis/schritt')
a.add_argument('--behalte', help='Ordner fuer die Einzelbilder')
o = a.parse_args()
nn = [int(x) for x in o.liste.split(',')] if o.liste else list(range(o.von, o.bis + 1, o.schritt)); d = o.behalte or tempfile.mkdtemp(prefix='bogen-'); os.makedirs(d, exist_ok=True)
env = dict(os.environ, RENDER_NO_SANDBOX='1'); k = max(1, min(o.prozesse, len(nn))); g = -(-len(nn) // k)
ps = [subprocess.Popen(['node', 'render/render.mjs', o.film, '--bilder', ','.join(map(str, nn[i:i + g])), '--breite', str(o.breite), '--param', o.param, '--aus', d],
      env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for i in range(0, len(nn), g)]
zeilen = set()
for p in ps:
    for z in p.communicate()[0].splitlines():
        if ('browser' in z and 'Einstellungen' not in z and 'szene.js:' not in z) or 'rror' in z: zeilen.add(z.strip()[:300])
bilder = [(n, os.path.join(d, 'b%05d.png' % n)) for n in nn]
im = [(n, Image.open(f).convert('RGB')) for n, f in bilder if os.path.exists(f)]
if not im: print('\n'.join(zeilen)); sys.exit('kein Bild')
w, h = im[0][1].size; sp = o.spalten; z = -(-len(im) // sp)
b = Image.new('RGB', (sp * (w + 4), z * (h + 16)), 'white'); dr = ImageDraw.Draw(b)
for i, (n, x) in enumerate(im):
    X, Y = (i % sp) * (w + 4), (i // sp) * (h + 16); b.paste(x, (X, Y + 14)); dr.text((X + 2, Y + 1), f'{n}  {n/30:.2f}s', fill='black')
os.makedirs(os.path.dirname(os.path.abspath(o.ziel)), exist_ok=True); b.save(o.ziel)
if not o.behalte: shutil.rmtree(d)
print(f'{len(im)}/{len(nn)} Bilder -> {o.ziel} {b.size}'); print('\n'.join(sorted(zeilen)))
