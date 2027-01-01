"""Kameraprotokoll einer Folge gegen das Original. python3 kamera_pruefen.py FOLGE [--von 0 --bis 20]   (rendert nichts, unter 1 Minute)
Original gemessen: 7 harte Schnitte in 62 s, Einstellung im Mittel 6,5 s; Kopf meist 9-15 % der Bildhoehe; Horizont sichtbar, liegt zwischen 45 und 62 % von unten."""
import subprocess, json, sys, argparse, math, os
import numpy as np
from concurrent.futures import ThreadPoolExecutor
a = argparse.ArgumentParser(); a.add_argument('folge'); a.add_argument('--von', type=float, default=0); a.add_argument('--bis', type=float, default=0); a = a.parse_args()
S = os.path.dirname(os.path.abspath(__file__))
try: dauer = json.load(open(f'{S}/{a.folge}.zeit.json'))['dauer']
except Exception: dauer = 1e3
bis = a.bis or dauer; d = 1 / 15; n = 2 if bis < 500 and bis - a.von > 20 else 1; m = round((bis - a.von) / n / d) * d
def lauf(i):
    r = subprocess.run(['node', 'protokoll.js', a.folge, str(a.von + i * m), str(a.von + (i + 1) * m if i < n - 1 else bis), str(d)], cwd=S, capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=300)
    if r.stderr.strip(): print(r.stderr[-600:])
    return [json.loads(z) for z in r.stdout.splitlines() if z.startswith('[')]
with ThreadPoolExecutor(n) as ex: Z = sum(ex.map(lauf, range(n)), [])
for z in [z for z in Z if z[1] == 'ERR'][:5]: print('FEHLER bei', round(z[0], 2), z[2])
Z = [z for z in Z if z[1] != 'ERR']; T = np.array([z[0] for z in Z]); P = np.array([z[3] for z in Z]); B = np.array([z[4] for z in Z]); F = np.array([z[5] for z in Z]); K = [z[6] for z in Z]; H = np.array([z[7] for z in Z])
sp = np.linalg.norm(np.diff(P, axis=0), axis=1); dr = np.degrees(np.arccos(np.clip((B[1:] * B[:-1]).sum(1), -1, 1)))
hart, weich, wechsel = [], [], []
for i in range(1, len(Z)):
    neu = Z[i][1] != Z[i - 1][1]; ub = Z[i][2] or Z[i - 1][2]; um = np.median(sp[max(0, i - 6):i + 5])
    sprung = (sp[i - 1] > max(1.2, 4 * um) or dr[i - 1] > 14)
    if neu or sprung: (weich if ub else hart).append(T[i]); wechsel.append(T[i])
g = np.diff([a.von] + wechsel + [bis]); wk = np.degrees(0) ; kopf = np.array([k[0][0] if k else 0 for k in K]); da = kopf[kopf > 0]
print(f"{a.folge}: {len(hart)} harte Schnitte (Ziel hoechstens 9): {[round(float(x), 1) for x in hart]}")
print(f"  weiche Uebergaenge {len(weich)}: {[round(float(x), 1) for x in weich]}")
print(f"  Einstellung im Mittel {np.median(g):.1f} s (Ziel ab 4), laengste {g.max():.1f} s (Ziel ab 8), kuerzer als 1,5 s: {(g < 1.5).sum()} (Ziel hoechstens 2)")
print(f"  groesster Kopf im Bild: Median {np.median(da) * 100:.0f} % (Original 13), ueber 20 %: {(kopf > .2).mean() * 100:.0f} % der Zeit (Ziel hoechstens 15), ohne Figur {(kopf == 0).mean() * 100:.0f} %")
ruhig = dr * 15 > 45; print(f"  Kamera dreht schneller als 45 Grad/s: {np.mean([ruhig[i] and not any(abs(T[i + 1] - w) < .25 for w in wechsel) for i in range(len(ruhig))]) * 100:.0f} % der Zeit (Ziel hoechstens 6)")
hoch = P[:, 1] > 6; print(f"  Kamera hoeher als 6 m: {hoch.mean() * 100:.0f} % der Zeit; Horizont im Bild {np.mean((H > .25) & (H < .9)) * 100:.0f} %")
W = [a.von] + wechsel + [bis]
for s, e in zip(W[:-1], W[1:]):
    j = (T >= s - 1e-6) & (T < e - 1e-6)
    if j.any(): i = np.where(j)[0]; weg = sp[i[0]:i[-1]].sum() if len(i) > 1 else 0; k = kopf[i]; print(f"    {s:5.1f}-{e:5.1f} {str(Z[i[0]][1]):14s} Weg {weg:6.1f} m  Hoehe {P[i, 1].min():.1f}-{P[i, 1].max():.1f}  Kopf {k.min() * 100:.0f}-{k.max() * 100:.0f} %")
