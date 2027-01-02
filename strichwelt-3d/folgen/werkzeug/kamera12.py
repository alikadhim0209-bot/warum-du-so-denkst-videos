#!/usr/bin/env python3
"""Regel 31: Die Kamera steht nie, und es gibt nur 12 Bewegungen (Claude-AI, zentrale/kamera.md).
python3 werkzeug/kamera12.py KURZ            misst jede Einstellung in arbeit/KURZ und schreibt src/KURZ.kamera12.json (nach jeder neuen Stimme noch einmal laufen lassen)
python3 werkzeug/kamera12.py KURZ bogen AUS  Bogen: je Einstellung erstes und letztes Bild nebeneinander, dazu der Anteil veraenderter Bildpunkte
Von Hand aendern: in der JSON bei der Einstellung (s = Szene, n = Nummer darin) art, m (Staerke), w (Winkel), r (Seite, 1 oder -1), d (Abstand des Motivs) setzen und "fest": true. Das bleibt beim naechsten Lauf, nur die Zeiten werden neu gemessen.
m: 0.1 = zehn Prozent des Abstands zum Motiv. QUER=1 fuer lange Filme. Nach dem Ansehen: python3 werkzeug/kamera12.py KURZ fest  (haelt alles fest). Ein vierter Wert beim Bogen (szene0,szene1) zeigt nur diese."""
import json, math, os, subprocess, sys, tempfile, glob
import numpy as np
from concurrent.futures import ThreadPoolExecutor
Z = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K = sys.argv[1]; S = f'{Z}/arbeit/{K}/src'; J = f'{S}/{K}.kamera12.json'; QUER = os.environ.get('QUER') == '1'
dauer = json.load(open(f'{S}/{K}.zeit.json'))['dauer']; D = 1 / 15
def messen(roh, n=4):
    m = math.ceil(dauer / n / D) * D
    def lauf(i):
        q = ('roh=1&' if roh else '') + ('quer=1' if QUER else ''); r = subprocess.run(['node', 'protokoll.js', K, str(i * m), str(min(dauer, (i + 1) * m)), str(D)], cwd=S, capture_output=True, text=True, stdin=subprocess.DEVNULL, env={**os.environ, 'Q': q})
        if r.stderr.strip(): print(r.stderr[-400:])
        return [json.loads(z) for z in r.stdout.splitlines() if z.startswith('[')]
    with ThreadPoolExecutor(n) as ex: A = sum(ex.map(lauf, range(n)), [])
    for z in [z for z in A if z[1] == 'ERR'][:3]: print('FEHLER', z)
    return [z for z in A if z[1] != 'ERR']
def genau(E):
    """Schnittzeiten auf 1/240 s: sonst haette ein Bild die Bewegung der falschen Einstellung"""
    Y = [(i, E[i - 1][-1], E[i][0]) for i in range(1, len(E))]; T = [a[0] + k / 240 for _, a, b in Y for k in range(17) if a[0] + k / 240 < b[0] + 1e-6]; X = [[] for _ in range(4)]
    for j, y in enumerate(Y): X[j * 4 // len(Y)] += [round(y[1][0] + k / 240, 5) for k in range(17)]
    def lauf(t):
        if not t: return []
        r = subprocess.run(['node', 'protokoll.js', K], cwd=S, capture_output=True, text=True, stdin=subprocess.DEVNULL, env={**os.environ, 'Q': 'roh=1&' + ('quer=1' if QUER else ''), 'ZEITEN': ','.join(map(str, t))}); return [json.loads(z) for z in r.stdout.splitlines() if z.startswith('[')]
    with ThreadPoolExecutor(4) as ex: A = sum(ex.map(lauf, X), [])
    aus = [0.0]
    for j, y in enumerate(Y):
        R = A[j * 17:j * 17 + 17]; g = [(1e6 if R[k][1] != R[k - 1][1] else math.dist(R[k][3], R[k - 1][3]) + 2 * math.dist(R[k][4], R[k - 1][4]) + abs(R[k][5] - R[k - 1][5]) / 10) for k in range(1, 17)]; aus.append(R[1 + int(np.argmax(g))][0])
    return aus
def schneide(A):
    """Einstellungen: neue Szene oder Sprung"""
    E, a = [], 0; P = np.array([z[3] for z in A]); B = np.array([z[4] for z in A]); sp = np.linalg.norm(np.diff(P, axis=0), axis=1); dr = np.degrees(np.arccos(np.clip((B[1:] * B[:-1]).sum(1), -1, 1)))
    for i in range(1, len(A) + 1):
        if i == len(A) or A[i][1] != A[i - 1][1] or (i - a > 2 and ((sp[i - 1] > .25 and sp[i - 1] > 4 * (np.median(sp[max(a, i - 5):i - 1]) + .01)) or abs(A[i][5] - A[i - 1][5]) > 4 or dr[i - 1] > max(7, 4 * np.median(dr[max(a, i - 5):i - 1])))): E.append(A[a:i]); a = i
    return E
def bahn(e, f0=None, d0=None):
    P = np.array([z[3] for z in e], float); B = np.array([z[4] for z in e], float); T = np.array([z[0] for z in e]); f = np.array([z[5] for z in e])
    zd = np.array([np.linalg.norm(np.array(z[9]) - np.array(z[3])) if len(z) > 9 and z[9] else 6 for z in e]); kd = np.array([z[8] if len(z) > 8 and z[8] else 0 for z in e]); k = kd[kd > 0]
    d = d0 or float(np.clip(min(np.median(zd), np.median(k) * 1.25 if len(k) > len(kd) / 3 else 1e9), .15, 60)); C = P + B * np.minimum(zd, d)[:, None]
    if f0: P = C + (P - C) * (np.tan(np.radians(f / 2)) / math.tan(math.radians(f0 / 2)))[:, None]
    return T, P, B, C, f, d
def tempo(T, P, d):
    """langsamste halbe Sekunde und Mittel: Weg je Sekunde, geteilt durch den Abstand zum Motiv"""
    v = np.linalg.norm(np.diff(P, axis=0), axis=1) / d / D; n = max(1, min(len(v), 7)); g = np.convolve(v, np.ones(n) / n, 'valid') if len(v) else np.array([0]); return float(g.min()), float(v.mean() if len(v) else 0)
def name(T, P, B, C, d):
    v0, v1 = P[0] - C[0], P[-1] - C[-1]; l0, l1 = np.linalg.norm(v0), np.linalg.norm(v1); ro = math.log(max(l1, 1e-3) / max(l0, 1e-3)); az = math.atan2(v1[2], v1[0]) - math.atan2(v0[2], v0[0]); az = (az + math.pi) % (2 * math.pi) - math.pi; el = math.asin(np.clip(v1[1] / l1, -1, 1)) - math.asin(np.clip(v0[1] / l0, -1, 1))
    az *= math.hypot(v0[0], v0[2]) / l0; dC = C[-1] - C[0]; n = v0 / l0; lang = np.linalg.norm(dC) / d
    if lang > 1.2 * max(abs(ro), abs(az), abs(el)) and lang > .12:
        if P[:, 1].min() > 9: return 'Drone', lang, ro, az, el
        q = float(dC @ n) / np.linalg.norm(dC); return ('Backward Tracking' if q > .7 else 'FPV' if q < -.7 else 'Crane Down' if dC[1] < -.8 * np.linalg.norm(dC) else 'Vertical Arc' if dC[1] > .8 * np.linalg.norm(dC) else 'Side Tracking'), lang, ro, az, el
    s = max(abs(ro), abs(az), abs(el))
    if s < .03: return '', s, ro, az, el
    return ('Dolly In' if s == abs(ro) and ro < 0 else 'Backward Orbit' if s in (abs(ro), abs(az)) else 'Crane Down' if el < 0 else 'Vertical Arc'), s, ro, az, el
def wirke(q, T, P, C):
    """dieselbe Rechnung wie fahre12 in src/folge.js, nur der Ort der Kamera"""
    u0 = (T - q['a']) / (q['b'] - q['a']); u = .75 * u0 + .25 * u0 * u0 * (3 - 2 * u0); v = P - C; D1 = np.linalg.norm(v, axis=1)[:, None]; n = v / D1; re = np.cross([0, 1, 0], n); re /= np.linalg.norm(re, axis=1)[:, None] + 1e-9; m, sg, U = q.get('m', 0), q.get('r', 1), u[:, None]; A = q['art']
    if A == 'Dolly In': return P - n * m * D1 * U
    if A == 'Side Tracking': return P + re * sg * m * D1 * (U - .5)
    if A == 'Crane Down': return P + np.array([0, 1, 0]) * m * D1 * (1 - U)
    if A == 'Vertical Arc': return P + np.array([0, 1, 0]) * m * D1 * (U - .35)
    if A == 'Backward Orbit': w = sg * q.get('w', .2) * (u - .5); k = v * (1 - m * (1 - U)); c, s = np.cos(w), np.sin(w); return C + np.stack([k[:, 0] * c + k[:, 2] * s, k[:, 1], k[:, 2] * c - k[:, 0] * s], 1)
    return P
RUNDE = ['Dolly In', 'Side Tracking', 'Crane Down', 'Backward Orbit', 'Vertical Arc']
if sys.argv[2:] == ['fest']:
    X = json.load(open(J)); [q.update(fest=True) for q in X['einst']]; json.dump(X, open(J, 'w'), ensure_ascii=False, indent=0); print('festgehalten:', len(X['einst']))
elif len(sys.argv) < 3:
    alt = {(e['s'], e['n']): e for e in (json.load(open(J))['einst'] if os.path.exists(J) else []) if e.get('fest')}
    if os.path.exists(J): os.rename(J, J + '.alt')
    E = schneide(messen(True)); G = genau(E) + [dauer]; aus, zahl, vor, run = [], {}, '', 0
    for nr, e in enumerate(E):
        s = e[0][1]; n = zahl.get(s, 0); zahl[s] = n + 1; f = [z[5] for z in e]; f0 = round(max(f), 2) if max(f) - min(f) > .6 else None
        T, P, B, C, ff, d = bahn(e, f0); lang = T[-1] - T[0] + D; q = dict(s=s, n=n, a=round(G[nr], 4), b=round(G[nr + 1], 4), d=round(d, 2)); ohne = all(len(z) < 10 or not z[9] for z in e)
        if f0 and not ohne: q['f'] = f0
        lo, mi = tempo(T, P, d); na, st, ro, az, el = name(T, P, B, C, d); rl = tempo(T, P - C, d)[0]; m = round(float(np.clip(.055 * lang, .09, .2)), 3)
        if (s, n) in alt: h = alt[(s, n)]; q = {**h, 'a': q['a'], 'b': q['b']}; na = h.get('name') or h['art'] or na
        elif ohne: na = 'POV'; q['art'] = ''
        else:
            if lo >= .03 and st >= .08 and not (na == vor and st < .2): # faehrt schon genug
                q['art'] = ''
                if rl < .03 and lang > .5: q.update(art='Dolly In', m=round(m * .8, 3)) # Kamera faehrt mit (Auto, Bus, Gehen): im Bild trotzdem Bewegung
                elif na == 'Backward Orbit' and ro > 0 and abs(az) < .1: q.update(art=na, m=0, w=round(.18 - abs(az), 3), r=1 if az >= 0 else -1)
                elif na == 'Backward Orbit' and ro < .03: q.update(art=na, m=m, w=0)
            else:
                if not na or na == vor or na in ('FPV', 'Drone', 'Backward Tracking'):
                    while RUNDE[run % 5] in (vor, na): run += 1
                    na = RUNDE[run % 5]; run += 1
                q.update(art=na, m=m)
                if na == 'Side Tracking': q['m'] = round(m * 1.2, 3)
                if na == 'Backward Orbit': q.update(m=round(m * .8, 3), w=round(min(.3, .09 * lang + .05), 3))
                if na in ('Side Tracking', 'Backward Orbit'): r = az if abs(az) > .01 else (1 if run % 2 else -1); q['r'] = -int(np.sign(r)) if na == 'Backward Orbit' else int(np.sign(r))
        if (s, n) not in alt and not ohne and lang > .4 and tempo(T, wirke(q, T, P, C), d)[0] < .035: # zwei Bewegungen heben sich kurz auf: die nehmen, bei der nichts stehen bleibt
            best = None
            for fa in (1, 1.5):
                for art, rr in (('Dolly In', 1), ('Side Tracking', 1), ('Side Tracking', -1), ('Backward Orbit', 1), ('Backward Orbit', -1), ('Crane Down', 1), ('Vertical Arc', 1)):
                    x = {**{g: q[g] for g in ('s', 'n', 'a', 'b', 'd', 'f') if g in q}, 'art': art, 'm': round(m * fa * (1.2 if art[0] == 'S' else .8 if art[0] == 'B' else 1), 3), 'r': rr, 'w': round(min(.3, .09 * lang + .05) * fa, 3)}; g = min(tempo(T, wirke(x, T, P, C), d)[0], .04) - (.004 if art == vor else 0) + (.002 if art == na else 0)
                    if best is None or g > best[0] + 1e-6: best = (g, x)
                if best[0] > .034: break
            q = best[1]; na = q['art']
        q['name'] = na; vor = na; aus.append(q)
    json.dump({'einst': aus}, open(J, 'w'), ensure_ascii=False, indent=0)
    if os.path.exists(J + '.alt'): os.remove(J + '.alt')
    # Gegenprobe mit der neuen Bewegung
    N = messen(False); schwach = 0
    for q in aus:
        e = [z for z in N if z[1] == q['s'] and q['a'] - 1e-3 <= z[0] < q['b'] - 1e-3]
        if len(e) < 2: continue
        T, P, B, C, ff, d = bahn(e, None, q['d']); lo, mi = tempo(T, P, d); fd = max(ff) - min(ff); w = '' if (lo >= .02 and fd < .7) or q['name'] == 'POV' else '  <-- PRUEFEN'; schwach += bool(w)
        print(f"{q['a']:6.1f}-{q['b']:6.1f} {q['s']:12s}{q['n']} {q['name']:17s} {'neu ' + str(q.get('m')) if q['art'] else 'wie gebaut':12s} langsamste Stelle {lo:.3f}/s Mittel {mi:.3f}/s Zoom {fd:.1f} Abstand {q['d']}{w}")
    print(f'{K}: {len(aus)} Einstellungen, {sum(bool(q["art"] or q.get("f")) for q in aus)} geaendert, {schwach} pruefen')
else:
    from PIL import Image, ImageDraw, ImageChops
    L = json.load(open(J))['einst']; nur = sys.argv[4].split(',') if len(sys.argv) > 4 else None; L = [q for q in L if not nur or q['s'] + str(q['n']) in nur]; T = [round(x, 3) for q in L for x in (q['a'] + .08, max(q['a'] + .1, q['b'] - .1))]; w = 320 if QUER else 200; B = {}
    def teil(i):
        if not T[i::3]: return
        t = tempfile.mkdtemp(); z = T[i::3]; r = subprocess.run(['node', 'render.js', K, t], cwd=S, env={**os.environ, 'TIMES': ','.join(map(str, z)), 'W': str(w * 2), 'Q': ('quer=1&' if QUER else '') + ('' if K in ('x',) else 'lang=de')}, capture_output=True, text=True); F = sorted(glob.glob(t + '/t_*.jpg'))
        if len(F) != len(z): print('Bilder fehlen', len(F), len(z), r.stderr[-300:])
        for a, b in zip(z, F): B[a] = Image.open(b).convert('RGB').resize((w, w * (9 if QUER else 16) // (16 if QUER else 9)), Image.LANCZOS)
        subprocess.run(['rm', '-r', t])
    with ThreadPoolExecutor(3) as ex: list(ex.map(teil, range(3)))
    h = w * (9 if QUER else 16) // (16 if QUER else 9); sp = 3 if QUER else 5; rei = 10 if QUER else 4; je = sp * rei
    for o in range(0, len(L), je):
        M = L[o:o + je]; I = Image.new('RGB', (sp * (2 * w + 8), math.ceil(len(M) / sp) * (h + 14)), (40, 0, 40)); dr = ImageDraw.Draw(I)
        for i, q in enumerate(M):
            a, b = (B.get(round(x, 3)) for x in (q['a'] + .08, max(q['a'] + .1, q['b'] - .1))); x, y = i % sp * (2 * w + 8), i // sp * (h + 14)
            if not a or not b: continue
            g = np.asarray(ImageChops.difference(a, b)).max(2); I.paste(a, (x, y + 14)); I.paste(b, (x + w, y + 14)); an = (g > 14).mean() * 100; dr.text((x + 2, y + 1), f"{q['a']:.1f}-{q['b']:.1f} {q['s']}{q['n']} {q['name']}{' neu' if q['art'] else ''} {an:.0f}%", fill=(255, 80, 80) if an < 25 else (255, 255, 0))
        I.save(f'{sys.argv[3]}_{o // je}.jpg', quality=82); print(f'{sys.argv[3]}_{o // je}.jpg')
