"""Erstes und letztes Bild jeder Einstellung nebeneinander: python3 werkzeug/kamera31_bogen.py KURZ AUS_ORDNER [Nummern]  -> KURZ_1.jpg ..."""
import sys, json, os, subprocess, tempfile, glob, shutil
from PIL import Image, ImageDraw
Z = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K, O = sys.argv[1:3]; N = set(map(int, sys.argv[3].split(','))) if len(sys.argv) > 3 else None
L = json.load(open(f'{Z}/arbeit/{K}/kamera31.liste.json')); Q = json.load(open(f'{Z}/arbeit/{K}/src/{K}.text.json')).get('quer') == 1; A = f'{Z}/arbeit/{K}/src'
X = []
for i, ab, d, sz, n in L:
    if N is None or i in N: X += [(i, n, round(ab + 0.03, 3)), (i, n, round(ab + d - 0.05, 3))]
T = tempfile.mkdtemp(); W = 480 if Q else 324; teil = [X[i::3] for i in range(3)]
J = [subprocess.Popen(['node', 'render.js', K, f'{T}/{i}'], cwd=A, env={**os.environ, 'TIMES': ','.join(str(x[2]) for x in t), 'W': str(W), 'Q': 'quer=1' if Q else ''}, stdout=subprocess.PIPE, text=True) for i, t in enumerate(teil) if t]
for j in J:
    a = j.communicate()[0]
    if 'ERR' in a: print(a[-600:])
w, h = (240, 135) if Q else (135, 240); sp = 8 if Q else 16; je = sp * (12 if Q else 5); os.makedirs(O, exist_ok=True)
for s in range(0, len(X), je):
    Y = X[s:s + je]; B = Image.new('RGB', (sp * w, -(-len(Y) // sp) * (h + 12))); d = ImageDraw.Draw(B)
    for q, (i, n, t) in enumerate(Y):
        f = glob.glob(f'{T}/*/t_{t:07.3f}.jpg'); x, y = q % sp * w, q // sp * (h + 12)
        if f: B.paste(Image.open(f[0]).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 12))
        d.text((x + 2, y), f'{i} {n[:14]}' if q % 2 == 0 else f'{t:g}', fill=(255, 255, 0))
    B.save(f'{O}/{K}_{s // je + 1}.jpg', quality=88)
shutil.rmtree(T)
