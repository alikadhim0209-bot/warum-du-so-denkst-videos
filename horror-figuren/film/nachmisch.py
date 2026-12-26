"""Ton eines FERTIGEN Films nachbessern, Bild und Stimme bleiben (Auftrag des Nutzers, 26.12.).
python3 film/nachmisch.py <rezept.json> <ein.mp4> <aus.mp4>      (Bild wird 1:1 uebernommen, nur die Tonspur ist neu)
Rezept: {"basis": -17,                                  Gesamtlautheit des alten Tons (-18 bis -17), damit der Schreck Platz hat
 "leiser":  [[t0, t1, dB], ...],                        alten Ton absenken (nur, wo niemand spricht)
 "schreck": [{"t": 43.0, "k": ["schlag_tief", ...], "dB": -4, "still": 1.2, "rest": 0.05, "l": 2.5}],   t = Bild des Schrecks, still = Stille davor
 "herz":    [[t0, t1, dB0, dB1, tempo0, tempo1], ...],  Herzrasen, wird lauter und schneller
 "lege":    [[t, klang, dB, {von, d, pan, lo, hi, ein, aus, tempo, anschlag}], ...],
 "flaeche": [[klang, t0, t1, dB, {lo, hi, ein, aus}], ...]}   Umgebung, nahtlos
dB = lauteste Stelle, so gemessen wie die Stimme (Stimme liegt meist bei -12 bis -13). Klaenge: Name in klaenge/ (.ogg) oder z/<datei> der gemeinsamen Sammlung. Nur ElevenLabs."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from schreckton import lies, lufs, moment, SR
from schritte import anschlag, filt
KD = os.environ.get('KLAENGE', '/home/user/Claude-AI/klaenge'); ZD = os.environ.get('SAMMLUNG', KD + '/z'); _k = {}
def K(n, von=0, d=None, lo=None, hi=None, tempo=1, ab=False):
    if n not in _k:
        f = f'{KD}/{n}.ogg'; f = f if os.path.exists(f) else f'{ZD}/{n}.mp3'; assert os.path.exists(f), n; _k[n] = lies(f).mean(1)
    x = _k[n]; von = max(0, anschlag(x) - .012) if ab else von; x = x[int(von*SR):None if d is None else int((von + d)*SR)].copy()
    if lo or hi: x = filt(x, lo, hi)
    return np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x) if tempo != 1 else x
def raute(x, ein=.005, aus=.08):
    p, q = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2); x[:p] *= np.linspace(0, 1, p); x[len(x)-q:] *= np.linspace(1, 0, q); return x
def pegel(x, dB): return x*10**((dB - moment(np.stack([x, x], 1) if x.ndim == 1 else x).max())/20)
def leg(z, t, x, pan=0):
    i = int(round(t*SR)); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, len(z) - i)]
    for c, g in ((0, np.sqrt((1 - pan)/2)*1.414), (1, np.sqrt((1 + pan)/2)*1.414)): z[i:i + len(x), c] += x*g
def bau(R, ein):
    a = lies(ein); N = len(a); T = np.arange(N)/SR; I, _ = lufs(ein); a *= 10**((R.get('basis', -17) - I)/20); neu = np.zeros((N, 2)); sch = np.zeros((N, 2)); g = np.ones(N)
    for t0, t1, d in R.get('leiser', []): g *= np.interp(T, [t0 - .12, t0, t1, t1 + .15], [1, 10**(d/20), 10**(d/20), 1])
    for n, t0, t1, d, *o in R.get('flaeche', []):
        o = o[0] if o else {}; x = K(n, lo=o.get('lo'), hi=o.get('hi')); L = int((t1 - t0)*SR); u = min(int(.8*SR), len(x)//4); y = np.zeros(L + len(x)); i = 0; q = raute(x.copy(), u/SR, u/SR)
        while i < L: y[i:i + len(q)] += q; i += len(q) - u
        leg(neu, t0, raute(pegel(y[:L], d), o.get('ein', .6), o.get('aus', .6)))
    for t, n, d, *o in R.get('lege', []):
        o = o[0] if o else {}; x = K(n, o.get('von', 0), o.get('d'), o.get('lo'), o.get('hi'), o.get('tempo', 1), o.get('anschlag', False)); leg(neu, t, raute(pegel(x, d), o.get('ein', .005), o.get('aus', .1)), o.get('pan', 0))
    for t0, t1, d0, d1, v0, v1 in R.get('herz', []):      # ein echter Doppelschlag aus der ruhigen Aufnahme, Abstand schrumpft
        x = pegel(raute(K('mensch-herzschlag_laut', *R.get('herzschlag', [0, .55])), .01, .12), 0); t = t0
        while t < t1 - .3: q = (t - t0)/(t1 - t0); leg(neu, t, x*10**((d0 + (d1 - d0)*q)/20)); t += 60/(v0 + (v1 - v0)*q)
    for s in R.get('schreck', []):
        t = s['t']; w = s.get('still', 1); b = min(.25, w/2); gg = np.interp(T, [t - w - b, t - w, t - .03, t], [1, s.get('rest', .05), s.get('rest', .05), 1]); m = T < t; g[m] *= gg[m]; neu[m] *= np.maximum(gg, s.get('herz_bleibt', .0))[m, None]
        l = s.get('l', 2.8); i0 = max(0, int((t - .5)*SR)); y = np.zeros((min(N - i0, int((l + 1.2)*SR)), 2))      # nur das Stueck um den Schlag rechnen
        for q, n in enumerate(s['k']): x = K(n, ab=True, d=l); x = raute(pegel(x, -5 if q == 0 else 0), .002, l*.5); leg(y, t - .012 - i0/SR, x, 0 if q == 0 else .3*(-1)**q)
        for _ in range(5): y = .78*np.tanh(pegel(y, s.get('dB', -4))/.78)      # dicht statt spitz: laut, ohne zu uebersteuern
        sch[i0:i0 + len(y)] += y
    m = a*g[:, None] + neu + sch; m[-int(.05*SR):] *= np.linspace(1, 0, int(.05*SR))[:, None]; return m
if __name__ == '__main__':
    R = json.load(open(sys.argv[1])); ein, aus = sys.argv[2:4]; w = aus + '.wav'; sf.write(w, bau(R, ein), SR, subtype='FLOAT')
    for g in (.78, .72, .66, .6):      # AAC schwingt manchmal ueber, dann Begrenzer enger
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ein, '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', f'lowpass=f=15500,aresample=192000,alimiter=limit={g}:attack=2:release=60:level=false,aresample=48000', '-c:a', 'aac', '-aac_coder', 'fast', '-b:a', os.environ.get('BITRATE','320k'), '-movflags', '+faststart', aus], check=True)
        if lufs(aus)[1] < -1.2: break
    os.remove(w); print('fertig %.1f LUFS, Spitze %.1f dB' % lufs(aus))
