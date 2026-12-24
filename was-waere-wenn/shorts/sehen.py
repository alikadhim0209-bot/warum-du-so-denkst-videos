# sehen.py <film> <von_s> <bis_s> <bild.jpg>: Einstellungen im Bereich finden und mit Lineal zeigen.
# Jede Zeile = eine Einstellung (Anfang, Mitte, Ende). Linien = Bildbreite in Zehnteln (0.1 bis 0.9).
import sys, cv2, numpy as np
def schnitte(F, a, b):
    c = cv2.VideoCapture(F); fps = c.get(cv2.CAP_PROP_FPS); n0, n1 = round(a*fps), round(b*fps)
    c.set(cv2.CAP_PROP_POS_FRAMES, n0); alt = None; S = [n0]; D = []
    for n in range(n0, n1):
        ok, f = c.read()
        if not ok: break
        k = cv2.resize(f, (64, 36), interpolation=cv2.INTER_AREA).astype(np.float32)
        if alt is not None: D.append((n, float(np.abs(k-alt).mean())))
        alt = k
    for i, (n, d) in enumerate(D):
        nb = [x for _, x in D[max(0, i-4):i]+D[i+1:i+5]]
        if d > 9 and d > 3.0*(np.median(nb)+.3) and n-S[-1] > 5: S.append(n)
    return [(s/fps, e/fps) for s, e in zip(S, S[1:]+[n1])]
if __name__ == '__main__':
    F, a, b, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
    c = cv2.VideoCapture(F); Z = []
    for i, (s, e) in enumerate(schnitte(F, a, b)):
        print(f'{i:2d}  {s:8.2f} bis {e:8.2f}  ({e-s:.1f} s)'); R = []
        for t in (s+.05, (s+e)/2, e-.08):
            c.set(cv2.CAP_PROP_POS_MSEC, t*1000); f = cv2.resize(c.read()[1], (640, 360), interpolation=cv2.INTER_AREA)
            for z in range(1, 10): cv2.line(f, (64*z, 0), (64*z, 360 if z == 5 else 14), (255, 255, 255), 1); cv2.putText(f, f'.{z}', (64*z+2, 26), 0, .4, (0, 0, 255), 1)
            R.append(f)
        cv2.putText(R[0], f'{i}: {s:.2f}', (6, 350), 0, .8, (0, 0, 0), 4); cv2.putText(R[0], f'{i}: {s:.2f}', (6, 350), 0, .8, (0, 255, 255), 2); Z.append(np.hstack(R))
    for j in range(0, len(Z), 6):
        p = out if j == 0 else out.replace('.jpg', f'_{j//6+1}.jpg'); cv2.imwrite(p, np.vstack(Z[j:j+6]), [1, 80]); print(p)
