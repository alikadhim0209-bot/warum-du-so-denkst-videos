# Kuerzungen von halbpapa (Regel 56): Bildbereiche [von, bis) bei 30 B/s, die nicht in den Film kommen. Immer an einer Einstellungsgrenze, nie an einem Satz oder Schreck.
#   ab(t)            alte Zeit -> neue Zeit
#   spur(x, sr, fd)  Tonspur kuerzen, an jeder Stelle fd Sekunden ueberblenden
#   herz(x, sr, H)   Herzspur kuerzen: gleich lang, aber an der Stelle, an der der Takt weiterlaeuft
import numpy as np
R = 30; WEG = [(409, 460), (2144, 2189), (8208, 8268), (10153, 10198), (11048, 11108), (14209, 14251)]
def bilder(n): return [i for i in range(n) if not any(a <= i < b for a, b in WEG)]
def ab(t): return t - sum(max(0, min(t, b/R) - a/R) for a, b in WEG)
def _k(x, sr, L, fd):
    for a, b in sorted(L, reverse=True):
        p, q = int(round(a*sr)), int(round(b*sr)); f = int(fd*sr); h = f//2; k = np.linspace(0, 1, f, dtype=np.float32)[:, None]
        m = x[p - h:p - h + f]*np.cos(k*np.pi/2) + x[q - h:q - h + f]*np.sin(k*np.pi/2); x = np.concatenate([x[:p - h], m, x[q - h + f:]])
    return x
def spur(x, sr, fd): return _k(x, sr, [(a/R, b/R) for a, b in WEG], fd)
def herzstellen(H):
    H = np.array(H); L = []
    for a, b in WEG:
        a, b = a/R, b/R; d = b - a; best = (9, a)
        for s in np.arange(-1.6, 1.6, .02):
            p = a + s; v, n = H[H < p], H[H >= p + d]
            if len(v) and p - v[-1] < .22 or len(n) and n[0] - p - d < .05: continue   # nie mitten in einen Schlag
            if not len(v) or not len(n) or n[0] - d - v[-1] > 1.6: best = min(best, (.5 + abs(s), p)); continue
            i = len(v); takt = np.median(np.diff(H[max(0, i - 4):i])) if i > 2 else .65; best = min(best, (abs(n[0] - d - v[-1] - takt) + .01*abs(s), p))
        L.append((best[1], best[1] + d))
    return L
def herz(x, sr, H): return _k(x, sr, herzstellen(H), .04)
def herzzeiten(H):
    for a, b in sorted(herzstellen(H), reverse=True): H = [t if t < a else t - (b - a) for t in H if not a <= t < b - .001]
    return H
