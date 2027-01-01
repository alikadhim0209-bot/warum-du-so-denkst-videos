"""Deutsche Fassung: Sprecherspur, Untertitel und Zeitbruecke zur englischen Filmzeit.
Aufruf: python3 stimme_de.py FOLGE [quellordner mit <k>.zeit.json] -> <k>.de.stimme.wav, <k>.de.json {dauer, anker:[[tDeutsch,tFilm],...]}, <k>.de.untertitel.json"""
import asyncio, json, os, re, sys
import numpy as np, soundfile as sf
import stimme as ST
from texte import T
SR = 48000; VOICE = os.environ.get('STIMME', 'de-DE-ChristophNeural'); HOEHE = os.environ.get('HOEHE', '+22Hz'); LO, HI = 18, 34
def rate(r): return f'+{int(round(r))}%'
async def satz(text, r): x, w = await ST.sprich(text, dict(stimme=VOICE, tempo=rate(r), hoehe=HOEHE)); return x, trenne(w)
def trenne(w):
    """Der Dienst fasst manchmal zwei Woerter zusammen ("der Strasse"): nach Buchstaben aufteilen"""
    aus = []
    for a, e, z in w:
        P = z.split(); g = sum(len(p) + 1 for p in P); u = a
        for p in P: v = u + (e - a) * (len(p) + 1) / g; aus.append([u, v, p]); u = v
    return aus
def schnitt(x, w):
    a = max(0, w[0][0] - .03); laut = np.where(np.abs(x) > .01)[0]; e = min(len(x) / SR, max(w[-1][1], laut[-1] / SR) + .04); return a, e
async def los(k, Q):
    Z = json.load(open(f'{Q}/{k}.zeit.json')); W = Z['woerter']; S = T[k]; wi = 0; t = 0.0; spur = []; WD = []; A = [(0.0, 0.0)]; tab = []
    for i, s in enumerate(S):
        ziel = Z['saetze'][i]['e'] - Z['saetze'][i]['t']; text = ' '.join(b for _, b in s)
        x, w = await satz(text, 26); a, e = schnitt(x, w); r = np.clip(1.26 * (e - a) / (ziel * 1.03) * 100 - 100, LO, HI); r = round(r / 4) * 4 - 2
        x, w = await satz(text, r); a, e = schnitt(x, w); y = x[int(a * SR):int(e * SR)].copy(); n = int(.008 * SR); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); spur.append((t, y))
        q = [{'t': round(c['t'] - a + t, 3), 'e': round(c['e'] - a + t, 3), 'w': c['w'], 's': i} for c in ST.verteile(text, w)]; WD += q; j = 0
        for en, de in s:  # Anfang jedes Satzteils haengt am Anfang des englischen Satzteils
            ne, nd = len(en.split()), len(de.split()); assert W[wi]['w'].strip('".,').lower() == en.split()[0].strip('".,').lower(), (W[wi], en)
            A.append((q[j]['t'], W[wi]['t'])); te0, td0 = W[wi]['t'], q[j]['t']; te1, td1 = W[wi + ne - 1]['e'], q[j + nd - 1]['e']; tab.append(((te1 - te0) / (td1 - td0), de)); wi += ne; j += nd
        pe = (Z['saetze'][i + 1]['t'] if i + 1 < len(S) else Z['dauer']) - Z['saetze'][i]['e']; t += e - a + min(pe, .2)
    dauer = round(np.ceil((t + .3) * 30) / 30, 4); A.append((dauer, Z['dauer'])); X = np.zeros(int(dauer * SR) + SR)
    for a, y in spur: i = int(a * SR); X[i:i + len(y)] += y
    X = ST.kompakt(X[:int(dauer * SR)], SR); X *= .8 / np.abs(X).max(); sf.write(f'{k}.de.stimme.wav', X, SR)
    B = [A[0]]
    for p in A[1:]:
        if p[0] - B[-1][0] > .12 and p[1] - B[-1][1] > .08: B.append((round(p[0], 3), round(p[1], 3)))
    B[-1] = (dauer, Z['dauer']); json.dump({'dauer': dauer, 'anker': B}, open(f'{k}.de.json', 'w')); json.dump(WD, open(f'{k}.de.woerter.json', 'w'), ensure_ascii=False)
    json.dump(ST.gruppen(WD, dauer), open(f'{k}.de.untertitel.json', 'w'), ensure_ascii=False, indent=0)
    f = [(b[1] - a[1]) / (b[0] - a[0]) for a, b in zip(B, B[1:])]; print(k, dauer, 's statt', Z['dauer'], '|', len(WD), 'Woerter', round(len(WD) / dauer, 2), 'je s | Tempo der Bilder', np.round(np.percentile(f, [0, 10, 50, 90, 100]), 2))
    for g, d in sorted(tab)[:9] + sorted(tab)[-3:]: print('   ', round(g, 2), d)
if __name__ == '__main__': asyncio.run(los(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else '../f/src'))
