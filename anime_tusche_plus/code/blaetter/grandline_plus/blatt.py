# python blatt.py <figur> <name> "<o1>/<o2>/..." [spalten]  -> alle Bilder in EINEM Lauf rendern (im Paket direkt, ohne Warteschlange), Blatt nach $ANIME_AUSGABE/_plus_besetzung/grandline/<figur>/<name>.png
# Beispiel: python blatt.py crocodile v1 "crocodile,stehen,standard,ganz/crocodile,lachen,lachen,ganz/crocodile,stehen,hohn,kopf/crocodile,stehen,wut,kopf"
# Je Figur ein eigener Ausgabeordner für die Einzelbilder (damit mehrere Chats parallel arbeiten können: Umgebungsvariable GL_BILDER = Unterordner, sonst <figur>).
# Paket-Fassung: Pfade relativ. Bilder nach $ANIME_AUSGABE (Standard: <paket>/ausgabe). Braucht Pillow (pip install pillow).
import os as _os
HIER = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/')
CODE = _os.path.abspath(_os.path.join(HIER, '..', '..')).replace('\\', '/')
AUS = _os.environ.get('ANIME_AUSGABE', CODE + '/ausgabe').replace('\\', '/')
import subprocess, sys, os, glob, math, shutil
from PIL import Image
fig, name, o = sys.argv[1], sys.argv[2], sys.argv[3].split('/'); sp = int(sys.argv[4]) if len(sys.argv) > 4 else 4
V = CODE; W0 = HIER; Z = AUS + '/_plus_besetzung/grandline/' + fig
# eigene Arbeitskopie je Figur, damit ausgabe/bilder nie mit einem anderen Lauf kollidiert
W = W0 + '_' + fig
os.makedirs(W, exist_ok=True)
for n in ('probe.js', 'ausgabe2x.js', 'index.html'): shutil.copy(W0 + '/' + n, W + '/' + n)
b = W + '/ausgabe/bilder'; shutil.rmtree(b, ignore_errors=True)
r = subprocess.run(['node', 'render/render.mjs', W, '--sekunden', str(len(o) / 30), '--pngs', '--param', 'o=' + '%7C'.join(o)], cwd=CODE, capture_output=True, text=True, encoding='utf-8', errors='replace')
f = sorted(glob.glob(b + '/*.png')); print(len(f), (r.stdout + r.stderr)[-300:])
os.makedirs(Z + '/' + name, exist_ok=True); ims = []
for i, x in enumerate(f[:len(o)]): shutil.copy(x, f'{Z}/{name}/{i:02d}.png'); ims.append(Image.open(x).convert('RGB').resize((432, 768), Image.LANCZOS))
bl = Image.new('RGB', (432 * min(sp, len(ims)), 768 * math.ceil(len(ims) / sp)))
for i, m in enumerate(ims): bl.paste(m, (i % sp * 432, i // sp * 768))
bl.save(f'{Z}/{name}.png')
