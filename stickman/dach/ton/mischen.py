"""Fertige Mischung einer Folge: Stimme vorn, Geraeusche darunter, -14 LUFS, Spitzen unter -1 dBTP.
Aufruf (in ton/):  python3 mischen.py <folge> [--bild] [--ziel datei.wav] [--nur effekte]
Liest <folge>.stimme.wav (hier oder in ../src) und ../src/<folge>.ton.json; "wort" braucht ../src/<folge>.zeit.json.
Schreibt <folge>.mix.wav (48 kHz, stereo). Ausfuehrlich beschrieben in doc_wirk.md
"""
import argparse, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from geraeusche import kbew, lp, hall, N, SR
from sammlung import klang  # nur ElevenLabs-Aufnahmen (Regel 6, Punkt 17)
# uebliche Lautheit in dB gegen die Stimme (0 = so laut wie die Stimme), wenn "laut" fehlt
LAUT = dict(aufprall=1, krach=1, glasbruch=0, reifenquietschen=-4, quietschen=-4, stempel=0, hammer=-1, donner=-7, motor=-9, motorstart=-5, vorbeifahrt=-6, hupe=-4, sirene=-9, tuer_zu=-5, tuer_auf=-8, schritte=-10, wusch=-6, zack=-6, metallklaue=0, kasse=-3, telefon=-5, applaus=-6, tada=-4, kamerablitz=-3, kameraverschluss=-4, geldrascheln=-7, papier=-9, wasserstrahl=-9, funkgeraet=-8, faxgeraet=-8, drucker=-10, stoppuhr=-9, klick=-9, plopp=-5, boing=-4, vogelzwitschern=-17, grillen=-18, regen=-14, gemurmel=-14, stadtbett=-13, autobahnbett=-12, raumton=-16, fahrgeraeusch=-12, wind=-14, klangteppich=-25, hubbrummen=-10, wischer=-13)
BETTEN = {'regen', 'gemurmel', 'stadtbett', 'stadt', 'autobahnbett', 'autobahn', 'raumton', 'vogelzwitschern', 'voegel', 'grillen', 'wind', 'bugwelle', 'klangteppich', 'fahrgeraeusch'}
db = lambda x: 20 * np.log10(np.maximum(x, 1e-9)); lin = lambda d: 10 ** (np.asarray(d) / 20)
def stumm(x):
    """integrierte Lautheit nach BS.1770-4 (LUFS) mit beiden Schwellen"""
    y = kbew(x); e = (y ** 2).sum(1); h, m = N(.1), N(.4); c = np.concatenate([[0], np.cumsum(e)]); i = np.arange(0, max(1, len(e) - m), h); P = (c[np.minimum(i + m, len(e))] - c[i]) / m; L = -.691 + 10 * np.log10(P + 1e-12); a = P[L > -70]
    if not len(a): return -70.0
    g = -.691 + 10 * np.log10(a.mean()) - 10; return -.691 + 10 * np.log10(P[(L > -70) & (L > g)].mean())
def huelle(x, ms):
    """K-bewerteter Pegel (LUFS-Mass) mit gleitendem Fenster, ein Wert je Abtastung"""
    return -.691 + 10 * np.log10(uniform_filter1d((kbew(x) ** 2).sum(1), N(ms / 1000)) + 1e-10)
def begrenzer(x, decke=-2.6, vor=.004, nach=.09):
    """Vorausschauender Begrenzer auf wahre Spitzen (4fach ueberabgetastet)"""
    s = np.abs(resample_poly(x, 4, 1, axis=0)).max(1); s = s[:len(x) * 4].reshape(-1, 4).max(1); g = np.minimum(1, lin(decke) / np.maximum(s, 1e-9)); k = N(vor); g = minimum_filter1d(g, 2 * k + 1); r = np.exp(-1 / (nach * SR)); d = db(g); aus = np.empty_like(d); z = 0.0
    if d.min() < -.01:
        for i in range(0, len(d), 48): z = min(d[i:i + 48].min(), z * r ** 48); aus[i:i + 48] = z
        g = np.minimum(g, lin(uniform_filter1d(aus, k)))
    return x * uniform_filter1d(g, k)[:, None]
def wege(x, pan):
    """pan -1 links .. 1 rechts, Zahl oder [von, nach]; Stereoklaenge werden gedreht statt zusammengefaltet"""
    p = np.linspace(*pan, len(x)) if isinstance(pan, (list, tuple)) else np.full(len(x), float(pan)); x = x if x.ndim == 2 else np.stack([x, x], 1); a = (np.clip(p, -1, 1) * .8 + 1) * np.pi / 4; return x * np.stack([np.cos(a), np.sin(a)], 1) * np.sqrt(2)
def wann(E, W):
    if 'wort' in E:
        z = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); T = [w for w in W if z(w['w']) == z(E['wort'])]
        if not T: raise SystemExit(f"Wort \"{E['wort']}\" kommt in zeit.json nicht vor")
        w = T[min(E.get('nr', 1), len(T)) - 1]; return w['e' if E.get('ende') else 't'] + E.get('versatz', 0)
    return float(E.get('t', E.get('von', 0))) + E.get('versatz', 0)
def bruecke(A, t):
    """dieselbe monotone Kurve wie in src/sprache.js"""
    X, Y = A[:, 0], A[:, 1]; h = np.diff(X); d = np.diff(Y) / h; m = np.empty(len(X)); m[0], m[-1] = d[0], d[-1]; w1, w2 = 2 * h[1:] + h[:-1], h[1:] + 2 * h[:-1]; m[1:-1] = (w1 + w2) / (w1 / d[:-1] + w2 / d[1:])
    i = np.clip(np.searchsorted(X, t, 'right') - 1, 0, len(h) - 1); u = (t - X[i]) / h[i]; v = 1 - u; return (1 + 2 * u) * v * v * Y[i] + u * v * v * h[i] * m[i] + u * u * (3 - 2 * u) * Y[i + 1] - u * u * v * h[i] * m[i + 1]
def umrechnen(L, W, Z):
    """Klaenge von der englischen Filmzeit in die Zeit einer anderen Sprachfassung legen (Z = <folge>.de.json)"""
    A = np.array(Z['anker']); T = np.linspace(0, A[-1, 0], 20001); F = bruecke(A, T); um = lambda t: float(np.interp(t, F, T)); ende = A[-1, 1]; aus = []
    for E in L:
        if 'stille' in E: aus.append({'stille': [um(x) for x in E['stille']]})
        if 'name' not in E: continue
        E = dict(E); t = wann(E, W); [E.pop(x, None) for x in ('wort', 'nr', 'ende', 'versatz')]; bett = 'bis' in E or ('von' in E and 't' not in E) or (E['name'] in BETTEN and 'dauer' not in E); neu = um(t) + min(t, 0)
        if bett:
            b = E.get('bis'); E.pop('t', None); E['von'] = neu; E['bis'] = 'ende' if b in (None, 'ende') or float(b) >= ende - .02 else um(float(b))
        else:
            E['t'] = neu; E.pop('von', None); d = E.get('dauer')
            if d and d > .5: k = (um(min(t + d, ende)) - um(t)) / max(.05, min(t + d, ende) - t); E['dauer'] = d * min(1.5, max(.75, k)); E['optionen'] = {o: ([[x[0] * E['dauer'] / d, *x[1:]] for x in v] if isinstance(v, list) and v and isinstance(v[0], list) else v) for o, v in E.get('optionen', {}).items()}
        aus.append(E)
    return aus
def spur(E, i, W, dauer):
    """ein Eintrag -> (Startzeit, Stereo-Array in Zielpegel, Name)"""
    n = E['name']; o = dict(E.get('optionen', {})); t = wann(E, W); bett = 'bis' in E or ('von' in E and 't' not in E) or (n in BETTEN and 'dauer' not in E); d = E.get('dauer')
    if bett: d = (dauer if E.get('bis') in (None, 'ende') else float(E['bis'])) - t
    if d is not None and d <= 0: raise SystemExit(f'Eintrag {i} ({n}): Dauer {d:.2f} s')
    x = klang(n, dauer=d, seed=E.get('seed', i), **o); f = E.get('fern', 0)
    if f: x = lp(x, 9000 * (1 - f) ** 2 + 500, 1); x = hall(x, .5 + .9 * f, .5 * f, np.random.default_rng(3), 2500)[:len(x) + (0 if bett else N(.5))]; x *= lin(1.5 * f)
    x = wege(x, E.get('pan', 0)); a, b = E.get('ein', .35 if bett else 0), E.get('aus', .45 if bett else 0); w = np.ones(len(x))
    if a: k = min(len(x), N(a)); w[:k] *= np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    if b: k = min(len(x), N(b)); w[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    if E.get('auf', 'spitze' if n in ('wusch', 'zack', 'reissschwenk') else 'anfang') == 'spitze': t -= np.argmax(uniform_filter1d((x ** 2).sum(1), N(.02))) / SR
    g = E.get('laut', LAUT.get(n, -20 if n in BETTEN else -6)); return t, x * (w * lin(g))[:, None], n, bett, g
def mische(stimme, L, W, ziel=-14.0, abstand=4.5, senke=3.0, grund=True, woerter=None):
    """abstand: so viele dB bleiben die Geraeusche bei Sprache mindestens unter der Stimme; senke: zusaetzliche Absenkung der Sprachmitten; grund: leiser Raumton unter allem"""
    v = sosfiltfilt(butter(2, 65 / (SR / 2), 'high', output='sos'), stimme); v = np.stack([v, v], 1); v *= lin(-15.0 - stumm(v)); n = len(v); dauer = n / SR
    ruf, bett, liste = np.zeros((n, 2)), np.zeros((n, 2)), []
    for i, E in enumerate(L):
        if 'name' not in E: continue
        t, x, nm, b, g = spur(E, i, W, dauer); x = x * lin(.7); j = int(round(t * SR)); a = max(0, -j); j = max(0, j); m = min(len(x) - a, n - j)
        if m <= 0: print(f'ACHTUNG: {nm} bei {t:.2f} s liegt ausserhalb der Folge'); continue
        (bett if b else ruf)[j:j + m] += x[a:a + m]; liste.append((t, m / SR, nm, b, g, bool(E.get('vorn'))))
    if grund:  # nie digitale Stille zwischen den Betten (bei stummer Stimme 16 dB leiser, sonst zieht die Angleichung auf -14 LUFS das Rauschen auf -18 hoch: Folge dach); {"stille": [von, bis]} nimmt den Grundton dort um 26 dB zurueck (Folge kippt, nach dem Pling)
        leise = np.ones(n)
        for E in L:
            if 'stille' in E: leise[N(E['stille'][0]):N(E['stille'][1])] = lin(-26)
        bett += lin(-20 if np.abs(stimme).max() > 1e-4 else -36) * wege(klang('raumton', dauer=dauer, seed=99), 0)[:n] * uniform_filter1d(leise, N(.06))[:, None]
    # Sprache erkannt? Pegel der Stimme, rasch auf, langsam zu
    hv = huelle(v, 60); an = np.clip((hv + 34) / 12, 0, 1); an = uniform_filter1d(maximum_filter1d(an, N(.09)), N(.07)); vorn = np.zeros(n)
    for t, d, nm, b, g, vo in liste:
        if vo: vorn[max(0, N(t)):N(t + min(d, .7))] = 1
    an = an * (1 - uniform_filter1d(vorn, N(.06)))
    stumme = np.zeros(n)  # Folge dach: solange die Stimme noch stumm ist, treten die Klaenge an ihren Wortzeiten trotzdem 4 dB zurueck; mit echter Stimme ohne Wirkung
    if woerter and np.abs(stimme).max() < 1e-4:
        for w in woerter: stumme[max(0, N(w['t'] - .04)):N(w['e'] + .08)] = 1
        stumme = uniform_filter1d(stumme, N(.12)) * (1 - uniform_filter1d(vorn, N(.06)))
    e = ruf + bett; mitte = sosfiltfilt(butter(2, [350 / (SR / 2), 3600 / (SR / 2)], 'band', output='sos'), e, axis=0); e = e - mitte * (1 - lin(-senke * an))[:, None]
    zuviel = np.clip(huelle(e, 60) - (uniform_filter1d(maximum_filter1d(hv, N(.25)), N(.2)) - abstand), 0, 14) * an; ab = uniform_filter1d(maximum_filter1d(zuviel, N(.05)), N(.05)); e = e * lin(-ab)[:, None] * lin(-4 * stumme)[:, None]
    m = v + e; g = 0.0
    for _ in range(5): y = begrenzer(m * lin(g)); g += ziel - stumm(y)
    y = begrenzer(m * lin(g)); k = N(.02); y[:N(.003)] *= np.linspace(0, 1, N(.003))[:, None]; y[-k:] *= np.linspace(1, 0, k)[:, None]
    return y, dict(v=v, e=e, liste=liste, an=an, ab=ab, g=g)
def messen(p):
    s = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; s = s[s.rindex('Summary'):]; f = lambda k: float(re.search(k + r':\s+(-?[\d.]+)', s).group(1)); return f('I'), f('LRA'), f('Peak')
def bild(y, I, p):
    from PIL import Image, ImageDraw
    n = len(y); w = 1600; B = Image.new('RGB', (w, 330), (24, 22, 32)); d = ImageDraw.Draw(B); X = lambda t: t * SR / n * w; q = n // w
    for x, f, o in ((I['v'], (235, 235, 240), 0), (I['e'], (255, 150, 60), 0)):
        h = huelle(x, 40)[::q][:w]; P = [(i, 210 - max(0, a + 50) * 4) for i, a in enumerate(h)]; d.line(P, fill=f, width=1)
    for a in (-14, -24, -34, -44): d.line([(0, 210 - (a + 50) * 4), (w, 210 - (a + 50) * 4)], fill=(60, 58, 74)); d.text((2, 210 - (a + 50) * 4 - 11), f'{a} LUFS', fill=(120, 120, 140))
    for s in range(int(n / SR) + 1): d.line([(X(s), 208), (X(s), 214)], fill=(160, 160, 170))
    for i, (t, l, nm, b, g, vo) in enumerate(sorted(I['liste'])): y0 = 220 + (i % 8) * 13; d.rectangle([X(t), y0, X(t + l), y0 + 11], fill=(50, 80, 110) if b else (130, 70, 30)); d.text((X(t) + 2, y0), f'{nm} {g:g}', fill=(255, 255, 255))
    B.save(p)
if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('folge'); A.add_argument('--ziel'); A.add_argument('--bild', action='store_true'); A.add_argument('--nur', choices=['effekte', 'stimme']); A.add_argument('--abstand', type=float, default=4.5); A.add_argument('--ohne_grund', action='store_true'); A.add_argument('--sprache', default=''); a = A.parse_args(); f = a.folge; src = os.path.join(HIER, '..', 'src'); finde = lambda *P: next((p for p in P if os.path.exists(p)), None)
    sp_ = '.' + a.sprache if a.sprache else ''; ps = finde(f'{src}/{f}{sp_}.stimme.wav', f'{HIER}/{f}{sp_}.stimme.wav') or sys.exit(f'{f}.stimme.wav fehlt'); pt = finde(f'{src}/{f}.ton.json', f'{HIER}/{f}.ton.json'); pz = finde(f'{src}/{f}.zeit.json', f'{HIER}/{f}.zeit.json')
    s, r = sf.read(ps); s = s if s.ndim == 1 else s.mean(1); s = s if r == SR else resample_poly(s, SR, r); L = json.load(open(pt)) if pt else print('keine ton.json: nur Stimme') or []; L = L if isinstance(L, list) else L['klaenge']; W = json.load(open(pz))['woerter'] if pz else []
    W0 = W
    if a.sprache: L = umrechnen(L, W, json.load(open(finde(f'{src}/{f}{sp_}.json')))); W = []
    y, I = mische(s, L, W, abstand=a.abstand, grund=not a.ohne_grund, woerter=W0); z = a.ziel or f'{HIER}/{f}{sp_}.mix.wav'; sf.write(z, {'effekte': I['e'], 'stimme': I['v']}.get(a.nur, y), SR, subtype='PCM_24'); i, lra, tp = messen(z); sp = I['an'] > .5; hv, he = huelle(I['v'], 400), huelle(I['e'], 400)
    print(f'{os.path.relpath(z)}: {len(y) / SR:.2f} s, {len(I["liste"])} Klaenge | {i:.1f} LUFS, LRA {lra:.1f}, wahre Spitze {tp:.1f} dBTP | bei Sprache liegen die Geraeusche im Mittel {np.median((hv - he)[sp]):.0f} dB unter der Stimme, staerkste Absenkung {I["ab"].max():.1f} dB')
    if a.bild: bild(y, I, z[:-4] + '.png')
