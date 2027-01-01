"""Testbilder einer Szene als Bogen. python3 bild.py SRC SZENE ZEITEN AUS.jpg [--q "a=b"] [--w 540] [--orig 3.5,7.0]  (Zeiten: 1,2.5 oder 0:4:0.5)
--orig legt Bilder des Vorbild-Videos (Sekunden) als untere Reihe darunter (braucht VORBILD=/pfad/zum/video.mp4 oder das Paket)."""
import sys, os, subprocess, tempfile, glob, argparse, fcntl, time
D = '/tmp/strichwelt/'; os.makedirs(D + 'w', exist_ok=True); os.makedirs(D + 'f', exist_ok=True)
def vorbild():  # Originalvideo des Kanalinhabers: VORBILD=/pfad/video.mp4 oder vorbild/vorbild.mp4 in einem Ordner darueber (liegt nur im Paket, nicht im Projekt)
    o = os.environ.get('VORBILD'); d = os.path.dirname(os.path.abspath(__file__))
    while not o and d != '/': x = os.path.join(d, 'vorbild/vorbild.mp4'); o = x if os.path.exists(x) else None; d = os.path.dirname(d)
    return o or sys.exit('--orig: vorbild.mp4 nicht gefunden, bitte VORBILD=/pfad/zum/video.mp4 davorsetzen')
a = argparse.ArgumentParser(); [a.add_argument(x) for x in ('src', 'szene', 'zeiten', 'aus')]; a.add_argument('--q', default=''); a.add_argument('--w', default='540'); a.add_argument('--orig'); a.add_argument('--hoch', type=int, default=560); a = a.parse_args()
if ':' in a.zeiten: v, b, s = map(float, a.zeiten.split(':')); Z = [round(v + i * s, 3) for i in range(int((b - v) / s + 1e-6) + 1)]
else: Z = [float(x) for x in a.zeiten.split(',')]
f = None
while not f:
    for k in range(3):
        g = open(D + f'w/slot{k}.lock', 'w')
        try: fcntl.flock(g, fcntl.LOCK_EX | fcntl.LOCK_NB); f = g; break
        except OSError: g.close()
    else: time.sleep(.5)
T = tempfile.mkdtemp(dir=D + 'f'); r = subprocess.run(['node', 'render.js', a.szene, T], cwd=a.src, env={**os.environ, 'TIMES': ','.join(map(str, Z)), 'W': a.w, 'Q': a.q}, capture_output=True, text=True, timeout=400); f.close(); print(r.stdout[-1500:], r.stderr[-500:])
from PIL import Image, ImageDraw
B = [Image.open(x).convert('RGB') for x in sorted(glob.glob(T + '/t_*.jpg'))]
if not B: sys.exit('keine Bilder')
ORIG = vorbild() if a.orig else ''
def orig(z): import io; return Image.open(io.BytesIO(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(z), '-i', ORIG, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'mjpeg', '-q:v', '2', '-'], stdin=subprocess.DEVNULL, capture_output=True).stdout))
h = a.hoch; w = h * B[0].width // B[0].height; O = [float(x) for x in a.orig.split(',')] if a.orig else []; n = min(8, max(len(B), len(O))); reihen = -(-len(B) // n)
S = Image.new('RGB', (n * w, (reihen + (-(-len(O) // n))) * h)); d = ImageDraw.Draw(S)
for i, (z, b) in enumerate(zip(Z, B)): p = (i % n * w, i // n * h); S.paste(b.resize((w, h), Image.LANCZOS), p); d.text((p[0] + 6, p[1] + 4), f'{z:g}', fill=(255, 255, 0))
for i, z in enumerate(O): p = (i % n * w, (reihen + i // n) * h); S.paste(orig(z).resize((w, h), Image.LANCZOS), p); d.text((p[0] + 6, p[1] + 4), f'orig {z:g}', fill=(255, 255, 0))
S.save(a.aus, quality=88); subprocess.run(['rm', '-r', T])
