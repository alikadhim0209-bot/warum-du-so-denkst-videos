#!/usr/bin/env python3
"""Stumme Platzhalter-Zeiten fuer Testbilder, OHNE Aufnahme: python3 ep12-gedanken/probe/zeiten.py
Schreibt build/ep12-gedanken/timeline.json (Woerter gleichmaessig verteilt). Nach der Aufnahme durch die echten Zeiten ersetzen."""
import json, pathlib, re
W = pathlib.Path(__file__).resolve().parents[2]
ch, n, t, L = '', 0, .35, []
for z in open(W / 'ep12-gedanken/script.txt', encoding='utf-8'):
    z = z.strip()
    if z.startswith('## '): ch, n = z.split()[-1], 0; t += .3
    m = re.match(r'([A-Z_]+): (.*)', z)
    if not m: continue
    p = sum(map(float, re.findall(r'\[p([\d.]+)\]', m[2]))); x = re.sub(r'\s*\[p[\d.]+\]', '', m[2]); n += 1; t0 = t; w = []
    for q in x.split():
        d = .10 + .052 * len(q); w.append([re.sub(r'[^\wäöüÄÖÜß]', '', q), round(t, 3), round(t + d, 3)]); t += d + .02
    L.append(dict(id=f'{ch}.{n}', ch=ch, n=n, sp=m[1], text=x, pause=p, t0=round(t0, 3), t1=round(t, 3), words=w, env=[.6] * int((t - t0) * 60))); t += p + .12
o = W / 'build/ep12-gedanken'; o.mkdir(parents=True, exist_ok=True)
json.dump(dict(total=round(t, 2), fps_env=60, lines=L), open(o / 'timeline.json', 'w')); print('Platzhalter', round(t / 60, 1), 'min')
