# python blatt.py <name> "<o1>/<o2>/..." [spalten]  -> alle Bilder in EINEM Lauf rendern (im Paket direkt, ohne Warteschlange), Blatt nach $ANIME_AUSGABE/_plus_besetzung/crew2/<name>.png
# Paket-Fassung: Pfade relativ. Bilder nach $ANIME_AUSGABE (Standard: <paket>/ausgabe). Braucht Pillow (pip install pillow).
import os as _os
HIER = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/')
CODE = _os.path.abspath(_os.path.join(HIER, '..', '..')).replace('\\', '/')
AUS = _os.environ.get('ANIME_AUSGABE', CODE + '/ausgabe').replace('\\', '/')
import subprocess, sys, os, glob, math, shutil
from PIL import Image
name, o = sys.argv[1], sys.argv[2].split('/'); sp = int(sys.argv[3]) if len(sys.argv) > 3 else 4
V = CODE; W = HIER; Z = AUS + '/_plus_besetzung/crew2'
b = W + '/ausgabe/bilder'; shutil.rmtree(b, ignore_errors=True)
r = subprocess.run(['node', 'render/render.mjs', W, '--sekunden', str(len(o) / 30), '--pngs', '--param', 'o=' + '%7C'.join(o)], cwd=CODE, capture_output=True, text=True, encoding='utf-8', errors='replace')
f = sorted(glob.glob(b + '/*.png')); print(len(f), (r.stdout + r.stderr)[-600:])
os.makedirs(Z + '/' + name, exist_ok=True); ims = []
for i, x in enumerate(f[:len(o)]):
    shutil.copy(x, f'{Z}/{name}/{i:02d}.png'); im = Image.open(x).convert('RGB'); w, h = im.size
    ims.append(im.resize((432, 768), Image.LANCZOS) if h > w else im.resize((1080, 540), Image.LANCZOS))
cw, ch = ims[0].size
bl = Image.new('RGB', (cw * min(sp, len(ims)), ch * math.ceil(len(ims) / sp)))
for i, m in enumerate(ims): bl.paste(m, (i % sp * cw, i // sp * ch))
bl.save(f'{Z}/{name}.png')
