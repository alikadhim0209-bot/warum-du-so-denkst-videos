# python blatt.py <name> "<o1>/<o2>/..." [spalten]  -> alle Bilder in EINEM Lauf rendern, als Blatt nach pruefung/<name>.png
# Paket-Fassung: Pfade relativ. Bilder nach $ANIME_AUSGABE (Standard: <paket>/ausgabe). Braucht Pillow (pip install pillow).
import os as _os
HIER = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/')
CODE = _os.path.abspath(_os.path.join(HIER, '..', '..')).replace('\\', '/')
AUS = _os.environ.get('ANIME_AUSGABE', CODE + '/ausgabe').replace('\\', '/')
import subprocess, sys, os, glob, math, tempfile, shutil
from PIL import Image
fn, name, o = sys.argv[1], sys.argv[2], sys.argv[3].split('/'); sp = int(sys.argv[4]) if len(sys.argv) > 4 else 4   # python blatt.py <figur|gruppe> <name> "<o1>/<o2>/..." [spalten]
V = CODE; W = HIER; Z = AUS + '/_plus_besetzung/neuewelt/' + fn
b = W + '/ausgabe/bilder'; shutil.rmtree(b, ignore_errors=True)
r = subprocess.run(['node', 'render/render.mjs', W, '--sekunden', str(len(o) / 30), '--pngs', '--param', 'o=' + fn + '~' + '%7C'.join(o)], cwd=CODE, capture_output=True, text=True, encoding='utf-8', errors='replace')
f = sorted(glob.glob(b + '/*.png')); print(len(f), (r.stdout + r.stderr)[-300:])
os.makedirs(Z + '/' + name, exist_ok=True); ims = []
for i, x in enumerate(f[:len(o)]): shutil.copy(x, f'{Z}/{name}/{i:02d}.png'); im = Image.open(x).convert('RGB'); ims.append(im.resize((432, 768), Image.LANCZOS) if fn != 'gruppe' else im)
cw, ch = ims[0].size; bl = Image.new('RGB', (cw * min(sp, len(ims)), ch * math.ceil(len(ims) / sp)))
for i, m in enumerate(ims): bl.paste(m, (i % sp * cw, i // sp * ch))
bl.save(f'{Z}/{name}.png')
