"""Regel 31 auf einen Film anwenden: python3 werkzeug/kamera31.py KURZ [zeigen]
Misst die rohen Kamerawege in arbeit/KURZ/src, waehlt je Einstellung eine der 12 Bewegungen und schreibt arbeit/KURZ/src/KURZ.kamera.json (danach ablegen, rechnen).
Von Hand festlegen: arbeit/KURZ/src/KURZ.kamplan.json = {"pov": true, "7": ["Side Tracking", -0.1], "12": "lassen", "20": "Dolly In"}  (Nummer der Einstellung; lassen = nur ohne Wackeln)
Nach dem Einbau der echten Stimme einfach noch einmal laufen lassen: Zeiten kommen neu aus dem Film, die Wahl bleibt."""
import sys, shutil, glob
from kamera31_mess import *
stark = []; K = sys.argv[1]; A = f'{Z}/arbeit/{K}/src'; [shutil.copy(f, A) for g in ('js', 'html') for f in glob.glob(f'{Z}/src/*.{g}')]
pf = f'{A}/{K}.kamplan.json'; H = json.load(open(pf)) if os.path.exists(pf) else {}; pov = H.get('pov')
dauer, E = wege(K, 'roh'); S = teile(E, dauer); T = []; L = []; alt = None; szene = None; r = 1; c = 0; Q = quer(K)
KREIS = ['Side Tracking', 'Vertical Arc', 'Side Tracking', 'Backward Orbit']
def werte(n, M, r):  # Arten und Staerken fuer die Schicht
    d = M['dauer']; w = 0.6 + 0.4 * min(1, d / 2.5)
    return {'Dolly In': (['dolly'], [0.11 * w]), 'Side Tracking': (['seite'], [r * (0.2 if Q else 0.15) * w]), 'Vertical Arc': (['hoch'], [0.2 * w]), 'Backward Orbit': (['bogen', 'zurueck'], [r * 0.24 * w, 0.14 * w]), 'Crane Down': (['kran'], [0.2 * w]), 'Tilt': (['kipp'], [0.11 * w]), 'Backward Tracking': (['zurueck'], [0.12 * w])}[n]
for i, s in enumerate(S):
    M = masse(s); n, v, g = name(M); P = s['P']; neu = P[0][2] != szene; szene = P[0][2]; h = H.get(str(i)); o = {}; art, k = [], []
    if M['fov'] > 1.5 and not pov: o['f'] = round((P[0][5] + P[-1][5]) / 2, 2)
    def raus():  # die alte Fahrt nach vorn/hinten herausrechnen
        D = np.array([np.linalg.norm(np.subtract(q[3], q[4])) for q in P]); F = np.tan(np.radians([q[5] for q in P]) / 2) if 'f' in o else 1; D = D * F; x = np.array([q[1] for q in P]); G = np.linspace(s['ab'], s['bis'], 9); o['D'] = [round(float(y), 4) for y in np.exp(np.log(D).mean()) / np.interp(G, x, D)] if len(P) > 1 else [1, 1]
    if h == 'lassen': ziel = n
    elif pov: ziel = 'POV'; art, k = ['dolly', 'neige' if M['dauer'] > 12 else 'seite'], [h[1] if h else 0.1 if M['nah'] > -0.03 else -0.06, r * (0.018 if M['dauer'] > 12 else min(0.06, 0.012 * M['dauer']))]; r = -r
    elif h: ziel = h if isinstance(h, str) else h[0]; raus() if n in ('Dolly In', 'zurueck', 'steht') else None; art, k = werte(ziel, M, r); k = [h[1], *k[1:]] if isinstance(h, list) and len(h) > 1 else k; r = -r
    else:
        ziel = n
        if n == 'zurueck': ziel = 'Backward Orbit'; art, k = ['bogen'], [r * 0.2]; r = -r
        elif n == 'Schwenk': ziel = 'Side Tracking'; art, k, o['z0'] = ['mit'], [0.8], P[0][4]
        elif n == 'Kreis': ziel = 'Backward Orbit'; (M['nah'] > -0.03) and (art.append('zurueck'), k.append(0.1))
        elif n == 'Hoehe': ziel = 'Crane Down' if M['ph'] < 0 else 'Vertical Arc'
        elif n in ('steht', 'Dolly In'):
            ziel = 'Dolly In'
            if neu and i and M['dauer'] > 1.1 and alt != 'Crane Down' and c % 2 == 0 and not any(q[4] == 'Crane Down' for q in L[-H.get('kran', 1):]): ziel = 'Crane Down'
            elif alt == 'Dolly In':
                ziel = KREIS[c % 4]; c += 1
                if ziel == 'Backward Orbit' and (M['dauer'] < 1.2 or M['D'] < 1.2): ziel = 'Side Tracking'
            if i == len(S) - 1 and alt != 'Backward Orbit': ziel = 'Backward Orbit'
            if ziel != 'Dolly In' and M['nah'] > 0.3: stark.append((i, ziel, round(M['nah'], 2)))
            if ziel != 'Dolly In' or n == 'steht': raus(); art, k = werte(ziel, M, r); r = -r
            elif M['nah'] < 0.06: art, k = ['dolly'], [0.07]
        if ziel == alt and ziel == 'Backward Orbit' and n == 'zurueck': pass
    T.append([round(s['ab'] - 0.00003, 6) if i else -1, round(s['bis'], 6), art, [round(float(x), 3) for x in k], o]); L.append((i, s['ab'], M['dauer'], P[0][2], ziel)); alt = ziel
if 'zeigen' not in sys.argv: json.dump(T, open(f'{A}/{K}.kamera.json', 'w'), separators=(',', ':'))
json.dump(L, open(f'{Z}/arbeit/{K}/kamera31.liste.json', 'w'))
open(f'{A}/{K}.kameraplan.md', 'w').write(f'# Kamera je Einstellung: {K} (Regel 31)\n' + ''.join(f'- {i}: ab {a:.2f} s, {d:.1f} s, {sz}: {n}\n' for i, a, d, sz, n in L))
# Gegenprobe mit der fertigen Schicht
dauer, E = wege(K, 'jetzt'); S2 = teile(E, dauer); B = [masse(s) for s in S2]
from collections import Counter
print(K, len(S), 'Einstellungen', dict(Counter(q[4] for q in L)), '| gleich hintereinander', sum(L[i][4] == L[i - 1][4] for i in range(1, len(L))), '| starke Fahrt herausgenommen', stark, '| steht', [i for i, m in enumerate(B) if m['weg'] < 0.03], '| haelt an', [i for i, m in enumerate(B) if m['steht'] > 0.3], '| Zoom', [i for i, m in enumerate(B) if m['fov'] > 1.5], '| Einstellungen danach', len(S2))
