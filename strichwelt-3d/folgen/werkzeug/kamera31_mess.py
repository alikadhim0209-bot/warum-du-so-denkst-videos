"""Gemeinsames Messen fuer Regel 31: Kamerawege holen, in Einstellungen teilen, Bewegung je Einstellung benennen."""
import json, subprocess, os, numpy as np
Z = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def quer(k): return json.load(open(f'{Z}/arbeit/{k}/src/{k}.text.json')).get('quer') == 1
def wege(k, art='jetzt'):
    r = subprocess.run(['node', f'{Z}/werkzeug/kamera31.js', k, art] + (['quer'] if quer(k) else []), capture_output=True, text=True, timeout=900)
    if r.returncode or not r.stdout.strip(): raise SystemExit(f'{k}: {r.stderr[-600:]}')
    d = json.loads(r.stdout); return d['dauer'], d['E']
def teile(E, dauer):
    S = []; c = {'ab': 0.0, 'P': []}
    for e in E:
        if e[0] == 'S':
            if e[1] - c['ab'] < 0.1 and c['P'] and len(c['P']) < 3: continue
            c['bis'] = e[1]; S.append(c); c = {'ab': e[1], 'P': []}
        else: c['P'].append(e)
    c['bis'] = dauer; S.append(c); return [s for s in S if s['P']]
def masse(s):
    P = s['P']; t = np.array([q[1] for q in P]); p = np.array([q[3] for q in P], float); z = np.array([q[4] for q in P], float); f = np.radians([q[5] for q in P]); d = p - z; D = np.linalg.norm(d, axis=1); w = np.hypot(d[:, 0], d[:, 2]) + 1e-9
    m = D.mean(); az = np.unwrap(np.arctan2(d[:, 0], d[:, 2])); el = np.arctan2(d[:, 1], w); r = np.stack([d[:, 2] / w, 0 * w, -d[:, 0] / w], 1)[0]; vo = -d[0] / D[0]
    a = lambda v: float(v[-1] - v[0]); g = np.log(D * np.tan(f / 2))
    weg = lambda v: float(np.abs(np.diff(v)).sum())
    M = {'nah': -a(np.log(D)), 'zoom': -a(np.log(np.tan(f / 2))), 'fov': float(np.degrees(f).max() - np.degrees(f).min()), 'az': a(az), 'el': a(el), 'zs': float((z[-1] - z[0]) @ r) / m, 'zh': float(z[-1, 1] - z[0, 1]) / m, 'ps': float((p[-1] - p[0]) @ r) / m, 'ph': float(p[-1, 1] - p[0, 1]) / m, 'weg': float(np.linalg.norm(np.diff(p, axis=0), axis=1).sum()) / m if len(p) > 1 else 0, 'D': float(m)}
    # laengste Strecke, in der das Bild fast steht (Kameraweg + Blickweg unter 0,8 % je Sekunde)
    if len(p) > 3:
        dt = np.diff(t); dt[dt < 1e-6] = 1e-6; n = -d / D[:, None]; v = (np.linalg.norm(np.diff(p, axis=0), axis=1) / m + np.linalg.norm(np.diff(n, axis=0), axis=1)) / dt; lang = cur = 0
        for x, y in zip(v, dt): cur = cur + y if x < 0.008 else 0; lang = max(lang, cur)
        M['steht'] = float(lang)
    else: M['steht'] = 0.0
    M['dauer'] = s['bis'] - s['ab']; return M
def name(M, pov=False):
    gr = {'Dolly In': max(0, M['nah']), 'zurueck': max(0, -M['nah']), 'Kreis': abs(M['az']) * 0.9, 'Vertical Arc': abs(M['el']) * 0.9, 'Side Tracking': min(abs(M['zs']), abs(M['ps'])) if M['zs'] * M['ps'] > 0 else 0, 'Schwenk': max(0, abs(M['zs']) - abs(M['ps'])) , 'Tilt': max(0, abs(M['zh']) - abs(M['ph'])) * 0.9, 'Hoehe': min(abs(M['zh']), abs(M['ph'])) if M['zh'] * M['ph'] > 0 else 0}
    n, v = max(gr.items(), key=lambda q: q[1]); return ('steht' if v < 0.045 and M['weg'] < 0.08 else n), v, gr
