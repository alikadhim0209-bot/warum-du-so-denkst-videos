"""Schrittgeraeusche: genau ein Geraeusch je Fussaufsatz, der Anschlag liegt genau auf dem Bild.
Im Tonskript:  from schritte import Schritte, treffer
  S = Schritte('<Claude-AI>/klaenge');  EREIGNISSE = S.setze(fx, json.load(open(B + '/schritte.json')), boden={'flur': 'stein', 'keller': 'holz'}, laut=.10)
  treffer(fx, t, klang, laut, pan)   fuer jedes andere Handlungsgeraeusch: legt den hoerbaren Anschlag (nicht den Dateianfang) auf t
Danach pruefen: python3 film/tonpruefe.py <nur Effekte>.wav <ereignisse>.json
Die Aufnahmen "schritt_..." enthalten oft 2 bis 3 Schritte und beginnen teils erst nach 0,5 s: nie direkt einsetzen, immer ueber diese Datei. Nur Schnitt, Filter, Tonhoehe, Hall; nichts wird erzeugt."""
import glob, os, subprocess, numpy as np
from scipy.signal import butter, sosfilt
SR = 48000
# Boden -> Dateien. Weitere: 'metall' aus dem Leuchtturm, 'schnee' aus Er zaehlt die Fenster
SORTEN = {'holz': ['schritt_holz_*', 'schritte_holz'], 'stein': ['schritt_stein_*', 'schritte_flur'], 'absatz': ['schritt_absatz_*'], 'kies': ['schritt_kies_1', 'schritt_kies_3'], 'treppe': ['schritte_treppe'], 'schnee': ['fenster_schnee_schritte'], 'metall': ['turm_schritt_eisen'], 'dielen': ['turm_schritt_holz'], 'hausschuh': ['hausschuhe_1'], 'rennen': ['rennen_1']}
def lade(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def filt(x, lo=None, hi=None):
    if lo: x = sosfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
def huelle(x, n=48): m = len(x)//n; return np.sqrt((x[:m*n].reshape(m, n)**2).mean(1) + 1e-14)   # 1-ms-Schritte
def anschlag(x):
    """Sekunde, in der man den Klang zuerst deutlich hoert (30 % des ersten kraeftigen Schlags)"""
    h = huelle(x); h = np.convolve(h, np.ones(3)/3, 'same'); i = int(np.argmax(h > .5*h.max())); j = i + int(np.argmax(h[i:i + 25])); s = .3*h[j]
    while j > 0 and h[j - 1] > s: j -= 1
    return j/1000
def treffer(ziel, t, x, laut=1., pan=0., tempo=1.):
    if tempo != 1: x = np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x)
    i = int(round((t - anschlag(x))*SR)); a = max(0, -i); x = x[a:a + max(0, len(ziel) - max(0, i))]; i = max(0, i)
    for c, g in ((0, np.sqrt((1 - pan)/2)*1.414), (1, np.sqrt((1 + pan)/2)*1.414)): ziel[i:i + len(x), c] += x*laut*g
def einzeln(x):
    """Aufnahme in einzelne, gleich laute Schritte zerlegen"""
    h = huelle(x, 240); pk = np.percentile(h, 99.5); an = []; letzt = -99
    for i in range(1, len(h)):
        if h[i] > .22*pk and h[i] > 2.2*h[max(0, i - 12):i].min() + 1e-5 and i - letzt > 32: an.append(i); letzt = i
    if h[0] > .22*pk: an.insert(0, 0)
    R = []
    for k, i in enumerate(an):
        a = max(0, i*240 - 720); b = min(len(x), a + int(.34*SR), an[k + 1]*240 - 960 if k + 1 < len(an) else len(x)); s = x[a:b].copy()
        if len(s) < .11*SR: continue
        s = filt(s, 45); n = int(.004*SR); s[:n] *= np.linspace(0, 1, n); m = min(len(s)//2, int(.09*SR)); s[-m:] *= np.linspace(1, 0, m)**1.5
        R.append((np.sqrt((s**2).sum()), s))
    if not R: return []
    mi = np.median([r for r, _ in R]); R = [s/r for r, s in R if .4*mi < r < 2.5*mi]   # sehr leise Schleifer und Ausreisser weglassen
    return [s for s in R if anschlag(s) < .06]
class Schritte:
    def __init__(self, ordner): self.o = ordner; self.c = {}
    def sorte(self, n):
        if n not in self.c:
            F = sorted(f for m in SORTEN[n] for f in glob.glob(f'{self.o}/{m}.ogg')); self.c[n] = [s for f in F for s in einzeln(lade(f))]
            if len(self.c[n]) < 3: raise SystemExit(f'zu wenige Schritte fuer Boden {n} in {self.o}')
        return self.c[n]
    def setze(self, ziel, schritte, boden, laut=.10, schuh={}, naehe=None, seed=3):
        """schritte = Inhalt von schritte.json; boden = {Ort: Sorte} oder eine Sorte; schuh = {Figur: Sorte} (z. B. Absatzschuhe); naehe(t, figur) -> 0..1 (weit weg = leiser, dumpfer). Gibt die Ereignisse fuer tonpruefe.py zurueck."""
        z = np.random.default_rng(seed); letzt = []; E = []
        for t, wer, fuss, ort, art, *_ in schritte:
            so = schuh.get(wer) or (boden if isinstance(boden, str) else boden.get(ort))
            if not so: raise SystemExit(f'Boden fuer Ort {ort} fehlt')
            L = self.sorte(so); W = [i for i in range(len(L)) if (so, i) not in letzt[-min(4, len(L) - 1):]]; i = int(z.choice(W)); letzt.append((so, i)); x = L[i]; n = 1. if naehe is None else float(np.clip(naehe(t, wer), 0, 1))
            g = {'rennen': 1.9, 'joggen': 1.4, 'schleichen': .28, 'humpeln': .9}.get(art, 1.); te = {'rennen': 1.08, 'joggen': 1.03, 'schleichen': .94}.get(art, 1.)*(1 + .05*(z.random() - .5))*(1.015 if fuss == 'Left' else .985)
            if art == 'schleichen': x = filt(x, None, 1800)
            if art in ('rennen', 'joggen'): x = x + .5*filt(x, None, 180)   # mehr Gewicht
            if n < 1: x = filt(x, None, 900 + 9000*n*n)
            v = g*laut*7*(.25 + .75*n)*(1 + .18*(z.random() - .5)); treffer(ziel, t, x, v, .10 if fuss == 'Left' else -.10, te); E.append([round(float(t), 4), f'Schritt {wer} {fuss} ({so})'])
        return E
