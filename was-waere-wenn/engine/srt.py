"""Untertitel-Datei aus der Zeitleiste: python3 engine/srt.py <ep> ziel.srt"""
import json, sys, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T = json.load(open(f'{ROOT}/build/{sys.argv[1]}/timeline.json'))
ts = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000); out = []; n = 1
for l in T['lines']:
    # erst nach Saetzen teilen, dann lange Saetze gleichmaessig; kurze Saetze zusammenfassen
    parts = []
    for z in re.split(r'(?<=[.!?])\s+', l['text'].strip()):
        if parts and len(parts[-1]) + len(z) < 62 and min(len(parts[-1]), len(z)) < 24: parts[-1] += ' ' + z; continue
        k = -(-len(z) // 74); w = z.split(); cur = ''; left = len(z)
        for i, x in enumerate(w):
            if k > 1 and cur and len(cur) + len(x) / 2 >= left / k: parts.append(cur); left -= len(cur) + 1; k -= 1; cur = x
            else: cur = (cur + ' ' + x).strip()
        parts.append(cur)
    tot = sum(map(len, parts)); c = 0
    for p in parts:
        a, b = l['t0'] + (l['t1'] - l['t0']) * c / tot, l['t0'] + (l['t1'] - l['t0']) * (c + len(p)) / tot; c += len(p); q = p
        if len(p) > 40: k = min((abs(m.start() - len(p) / 2), m.start()) for m in re.finditer(' ', p))[1]; q = p[:k] + '\n' + p[k + 1:]
        out.append(f'{n}\n{ts(a)} --> {ts(b)}\n{q}\n'); n += 1
open(sys.argv[2], 'w', encoding='utf8').write('\n'.join(out)); print(n - 1, 'Untertitel')
