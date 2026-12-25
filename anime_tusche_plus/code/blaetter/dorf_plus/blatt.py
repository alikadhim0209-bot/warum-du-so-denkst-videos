# python blatt.py <name> "<o1>/<o2>/..." [spalten]  -> alle Bilder in EINEM Lauf rendern, als Blatt nach dorf/<name>.png  (o = <figur>,<pose>,<gesicht>,<ganz|kopf>)
# python blatt.py gruppe_v1 gruppe  -> Gruppenbild (2 Kacheln, zugeschnitten und nebeneinander)
# Paket-Fassung: Pfade relativ. Bilder nach $ANIME_AUSGABE (Standard: <paket>/ausgabe). Braucht Pillow (pip install pillow).
import os as _os
HIER = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/')
CODE = _os.path.abspath(_os.path.join(HIER, '..', '..')).replace('\\', '/')
AUS = _os.environ.get('ANIME_AUSGABE', CODE + '/ausgabe').replace('\\', '/')
import subprocess, sys, os, glob, math, shutil
from PIL import Image
name = sys.argv[1]; gr = sys.argv[2] == 'gruppe'
o = ['gruppe,0', 'gruppe,1'] if gr else sys.argv[2].split('/'); sp = int(sys.argv[3]) if len(sys.argv) > 3 else 4
V = CODE; W = HIER; Z = AUS + '/_plus_besetzung/dorf'
b = W + '/ausgabe/bilder'; shutil.rmtree(b, ignore_errors=True)
r = subprocess.run(['node', 'render/render.mjs', W, '--sekunden', str(len(o) / 30), '--pngs', '--param', 'o=' + '%7C'.join(o)], cwd=CODE, capture_output=True, text=True, encoding='utf-8', errors='replace')
f = sorted(glob.glob(b + '/*.png')); print(len(f), (r.stdout + r.stderr)[-300:])
os.makedirs(Z + '/' + name, exist_ok=True)
if gr:
    ims = []
    for i, x in enumerate(f[:2]): shutil.copy(x, f'{Z}/{name}/{i:02d}.png'); ims.append(Image.open(x).convert('RGB').crop((0, 560, 1080, 1560)))
    bl = Image.new('RGB', (2160, 1000)); bl.paste(ims[0], (0, 0)); bl.paste(ims[1], (1080, 0)); bl.save(f'{Z}/{name}.png')
else:
    ims = []
    for i, x in enumerate(f[:len(o)]): shutil.copy(x, f'{Z}/{name}/{i:02d}.png'); ims.append(Image.open(x).convert('RGB').resize((432, 768), Image.LANCZOS))
    bl = Image.new('RGB', (432 * min(sp, len(ims)), 768 * math.ceil(len(ims) / sp)))
    for i, m in enumerate(ims): bl.paste(m, (i % sp * 432, i // sp * 768))
    bl.save(f'{Z}/{name}.png')
