# python blatt.py <name> "<o1>/<o2>/..." [spalten]  -> alle Bilder in EINEM Lauf rendern (im Paket direkt, ohne Warteschlange), Blatt nach $ANIME_AUSGABE/_plus_besetzung/brueder/<figur>/<name>.png
# name = <figur>_<fassung>, z. B. acekind_v1. Einträge mit Ansicht "gruppe" kommen nicht aufs Blatt, sondern einzeln als gruppe_<name>.png (1920x1080)
# Paket-Fassung: Pfade relativ. Bilder nach $ANIME_AUSGABE (Standard: <paket>/ausgabe). Braucht Pillow (pip install pillow).
import os as _os
HIER = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/')
CODE = _os.path.abspath(_os.path.join(HIER, '..', '..')).replace('\\', '/')
AUS = _os.environ.get('ANIME_AUSGABE', CODE + '/ausgabe').replace('\\', '/')
import subprocess, sys, os, glob, math, shutil
from PIL import Image
name, o = sys.argv[1], sys.argv[2].split('/'); sp = int(sys.argv[3]) if len(sys.argv) > 3 else 4
V = CODE; W = HIER; fg = name.split('_')[0]
Z = AUS + '/_plus_besetzung/brueder/' + fg
os.makedirs(Z, exist_ok=True)
if os.path.exists(f'{Z}/{name}.png'): sys.exit('Fassung gibt es schon, neue Nummer nehmen')
b = W + '/ausgabe/bilder'; shutil.rmtree(b, ignore_errors=True)
r = subprocess.run(['node', 'render/render.mjs', W, '--sekunden', str(len(o) / 30), '--pngs', '--param', 'o=' + '%7C'.join(o)], cwd=CODE, capture_output=True, text=True, encoding='utf-8', errors='replace')
f = sorted(glob.glob(b + '/*.png')); print(len(f), (r.stdout + r.stderr)[-300:])
os.makedirs(Z + '/' + name, exist_ok=True); ims = []
for i, x in enumerate(f[:len(o)]):
    shutil.copy(x, f'{Z}/{name}/{i:02d}.png')
    if o[i].split(',')[2] == 'gruppe': shutil.copy(x, f'{Z}/gruppe_{name}.png')
    else: ims.append(Image.open(x).convert('RGB').resize((432, 768), Image.LANCZOS))
if ims:
    bl = Image.new('RGB', (432 * min(sp, len(ims)), 768 * math.ceil(len(ims) / sp)))
    for i, m in enumerate(ims): bl.paste(m, (i % sp * 432, i // sp * 768))
    bl.save(f'{Z}/{name}.png')
