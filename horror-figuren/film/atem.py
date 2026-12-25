"""Keuchen beim Rennen genau zum Mund: atme(fx, atem, 'frau'|'mann', ...) legt fuer jeden Atemzug aus <build>/atem.json (schreibt film/laufpruefe.js)
ein einzelnes Einatmen in den aufgehenden Mund und ein einzelnes Ausatmen in den zugehenden. Quelle: klaenge/keuchen_frau.ogg, keuchen_mann.ogg (ElevenLabs).
Nie die ganze Aufnahme als Teppich unterlegen: dann atmet der Ton anders als das Gesicht."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from schritte import SR, lade
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks

def zerlege(x):
    """Aufnahme -> (Einatmer, Ausatmer), je Liste von (Klang, Stelle der lautesten Stelle). Ausatmen klingt dunkler und lauter, Einatmen heller und leiser."""
    n = SR//100; e = gaussian_filter1d(np.sqrt((x[:len(x)//n*n].reshape(-1, n)**2).mean(1)), 2.5); p, _ = find_peaks(e, prominence=.08*np.percentile(e, 97), distance=9); L = []
    for a, i in enumerate(p):
        l = p[a-1] + np.argmin(e[p[a-1]:i]) if a else max(0, i - 25); r = i + np.argmin(e[i:p[a+1]]) if a + 1 < len(p) else min(len(e) - 1, i + 30)
        s = x[l*n:r*n].copy(); w = min(len(s)//4, int(.03*SR)); s[:w] *= np.linspace(0, 1, w); s[-w:] *= np.linspace(1, 0, w); q = x[max(0, i*n - SR//20):i*n + SR//20]; S = np.abs(np.fft.rfft(q*np.hanning(len(q)))); f = np.fft.rfftfreq(len(q), 1/SR); b = f < 8000
        if .09 < len(s)/SR < .6: L.append((s/max(np.abs(s).max(), 1e-6), i*n - l*n, (S*f)[b].sum()/S[b].sum()))
    g = np.median([q[2] for q in L]); return [q[:2] for q in L if q[2] > g*1.04], [q[:2] for q in L if q[2] < g*.96]

def atme(fx, atem, wer='frau', laut=.05, naehe=None, ordner='/home/user/Claude-AI/klaenge', saat=3):
    """atem = [[t Mund am weitesten auf, t ausgeatmet, Figur], ...]. Liefert die Ereignisse [[t, Name], ...] fuer tonpruefe.py."""
    ein, aus = zerlege(lade(f'{ordner}/keuchen_{wer}.ogg')); r = np.random.default_rng(saat); E, alt = [], {}
    for t0, t1, *_ in atem:
        h = min(max(t1 - t0, .16), .5)
        for art, V, t, g in (('ein', ein, t0 - h/2, .55), ('aus', aus, t0 + h/2, 1.)):
            k = int(r.integers(len(V)));
            if k == alt.get(art): k = (k + 1) % len(V)
            alt[art] = k; s, m = V[k]; i = int(t*SR) - m; q = max(0, -i); z = s[q:max(q, len(fx) - i)]
            if t < 0 or len(z) == 0: continue
            fx[i+q:i+q+len(z)] += z[:, None]*laut*g*(naehe(t) if naehe else 1)*r.uniform(.8, 1.1); E.append([t, 'Atem ' + art])
    return E
