#!/usr/bin/env python3
"""Sucht Standbilder im fertigen Video und nennt die Einstellung dazu. Vor jedem Abgeben laufen lassen; Ende mit Fehler, wenn etwas steht.
python3 engine/standbild.py <folge> <video.mp4> [--ab sekunde des Videoanfangs im Film] [--d 0.4]"""
import sys, os, re, json, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ep, f = sys.argv[1:3]
opt = lambda n, d: float(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
ab, d = opt('--ab', 0), opt('--d', .4); e = f'{ROOT}/build/{ep}/events.json'
S = json.load(open(e))['shots'] if os.path.exists(e) else []
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vf', f'freezedetect=n=-60dB:d={d}', '-an', '-f', 'null', '-'], capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr[-600:])
A = [float(x) for x in re.findall(r'freeze_start: ([\d.]+)', r.stderr)]; D = [float(x) for x in re.findall(r'freeze_duration: ([\d.]+)', r.stderr)]
for i, a in enumerate(A):
    t = a + ab; lang = f'{D[i]:.2f} s' if i < len(D) else 'bis zum Ende'
    print(f'{t:8.2f}  {lang:>12}  ' + (', '.join(s[0] for s in S if s[1] < t + (D[i] if i < len(D) else 9) and s[1] + s[2] > t) or '?'))
print(f'{len(A)} Standbilder' if A else 'keine Standbilder'); sys.exit(bool(A))
