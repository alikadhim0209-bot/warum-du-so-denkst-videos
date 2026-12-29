#!/usr/bin/env python3
"""Kurzgeschichte zusammensetzen (echt hochkant): stummes Video + Tonmischung + grosse Untertitel.
python3 engine/kurz_fertig.py <kNN-ordner> <stumm.mp4> <ziel.mp4> [--ohne-text]
Untertitel wie in hochformat.py (Lilita, hoechstens 3 Woerter, unteres Drittel). Kein Aufhaenger, keine Schlusskarte."""
import sys, os, json, subprocess, tempfile, re
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP, VIDEO, ZIEL = sys.argv[1:4]
q = open(W + '/engine/hochformat.py', encoding='utf8').read()
g = {'re': re}; exec(q[q.index('ts = lambda'):q.index('EV = next')], g)     # Stil und Haeppchen genau wie bei den Teilen
from PIL import ImageFont
import glob
ST = re.search(r'Style: Wort,([^,]*),([\d.]+)', g['KOPF']); LI = [x for x in glob.glob(W + '/fonts/*') if 'ilita' in x][0]; FO = ImageFont.truetype(LI, 100); ME = sum(FO.getmetrics())
BREIT = lambda t: FO.getlength(t) * float(ST[2]) / ME          # libass: Schriftgroesse = Ober- plus Unterlaenge
T = json.load(open(f'{W}/build/{EP}/timeline.json')); H = [h for l in T['lines'] for h in g['haeppchen'](l)]; ev = []
for k, h in enumerate(H):
    p, r = h[0][1], min(h[-1][2] + .25, H[k + 1][0][1] if k + 1 < len(H) else 1e9, T['total'])
    t = ' '.join(x[0] for x in h); f = min(100, int(100 * 880 / max(1, BREIT(t))))        # lange Woerter kleiner, damit rechts Platz fuer die Knoepfe bleibt
    ev.append(f"Dialogue: 0,{g['ts'](p)},{g['ts'](r)},Wort,,0,0,0,,{{\\fscx{f * .88:.0f}\\fscy{f * .88:.0f}\\t(0,90,\\fscx{f}\\fscy{f})}}{t}")
with tempfile.TemporaryDirectory() as d:
    open(d + '/u.ass', 'w', encoding='utf8').write(g['KOPF'] + '\n'.join(ev) + '\n'); vf = [] if '--ohne-text' in sys.argv else ['-vf', f'ass={d}/u.ass:fontsdir={W}/fonts,format=yuv420p']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VIDEO, '-i', f'{W}/build/{EP}/mix.wav', '-map', '0:v', '-map', '1:a', *vf, '-c:v', 'libx264', '-preset', 'fast', '-tune', 'animation', '-crf', os.environ.get('CRF', '20'), '-maxrate', '12M', '-bufsize', '24M',
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', ZIEL], check=True)
print(ZIEL, round(os.path.getsize(ZIEL) / 1e6, 1), 'MB')
