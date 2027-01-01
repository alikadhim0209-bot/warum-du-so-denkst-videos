"""Sprecherspur, Wortzeiten und Untertitel fuer eine Folge.
Aufruf: python3 stimme.py ../src/<folge>.text.json   -> <folge>.stimme.wav, ../src/<folge>.zeit.json, ../src/<folge>.untertitel.json
text.json: {"stimme":"en-US-AndrewNeural","tempo":"+16%","hoehe":"+32Hz","saetze":[{"text":"...","pause":0.2}, ...]}
"""
import asyncio, hashlib, io, json, os, re, subprocess, sys
import certifi
if os.path.exists('/root/.ccr/ca-bundle.crt'): certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts, numpy as np, soundfile as sf
SR = 48000
TOR = asyncio.Semaphore(1) # nacheinander, sonst trennt der Dienst
async def sprich(text, J):
    p = 'tmp_' + hashlib.md5(json.dumps([text, J.get('stimme'), J.get('tempo'), J.get('hoehe')]).encode()).hexdigest()[:12]
    if not os.path.exists(p + '.npz'):
        async with TOR: x, W = await _sprich(text, J)
        np.savez(p + '.npz', x=x.astype(np.float32), W=json.dumps(W)); await asyncio.sleep(.15)
    q = np.load(p + '.npz'); return q['x'].astype(float), json.loads(str(q['W']))
async def _sprich(text, J):
    for v in range(9):
        try:
            k = edge_tts.Communicate(text, J.get('stimme', 'en-US-AndrewNeural'), rate=J.get('tempo', '+16%'), pitch=J.get('hoehe', '+32Hz'), boundary='WordBoundary'); ton = b''; W = []
            async with asyncio.timeout(7):
              async for c in k.stream():
                  if c['type'] == 'audio': ton += c['data']
                  elif c['type'] == 'WordBoundary': W.append([c['offset'] / 1e7, (c['offset'] + c['duration']) / 1e7, c['text']])
            if ton and W: break
        except Exception as e:
            print('neuer Versuch', str(e)[:80]); await asyncio.sleep(1)
    else: raise SystemExit('Sprachdienst nicht erreichbar')
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'wav', '-'], input=ton, capture_output=True).stdout
    return sf.read(io.BytesIO(r))[0], W
def verteile(text, W):
    """Gesprochene Woerter auf die Schreibweise im Text legen (mit Satzzeichen)"""
    T = text.split(); rein = lambda s: re.sub(r"[^a-z0-9]", '', s.lower()); aus = []; j = 0
    for i, w in enumerate(T):
        z = rein(w)
        if not z:
            if aus: aus[-1]['w'] += ' ' + w
            continue
        a = W[min(j, len(W) - 1)]; e = a[1]; g = rein(a[2]); j += 1
        while len(g) < len(z) and j < len(W) and z.startswith(g + rein(W[j][2])): g += rein(W[j][2]); e = W[j][1]; j += 1
        aus.append({'t': a[0], 'e': e, 'w': w})
    if j != len(W): print('ACHTUNG Woerter', j, 'von', len(W), '|', text)
    return aus
def trenne(W):
    """Der Dienst fasst manchmal zwei Woerter zusammen ("der Strasse"): nach Buchstaben aufteilen"""
    aus = []
    for a, e, z in W:
        P = z.split(); g = sum(len(p) + 1 for p in P); u = a
        for p in P: v = u + (e - a) * (len(p) + 1) / g; aus.append([u, v, p]); u = v
    return aus
def gruppen(W, dauer):
    """1-3 Woerter je Einblendung wie im Original: kurze Fuellwoerter haengen am naechsten Wort"""
    U = []; i = 0
    while i < len(W):
        g = [W[i]]; i += 1
        while i < len(W) and len(g) < 3 and g[-1]['w'][-1] not in '.,?!:;"' and W[i - 1]['s'] == W[i]['s']:
            d = g[-1]['e'] - g[0]['t']; n = len(' '.join(x['w'] for x in g + [W[i]]))
            kurz = len(re.sub(r'\W', '', g[-1]['w'])) <= 3 and d < 0.13; rest = W[i]['e'] - W[i]['t'] < 0.09 and d < 0.2
            if (kurz or rest) and n <= 15: g.append(W[i]); i += 1
            else: break
        U.append({'s': ' '.join(x['w'] for x in g).replace('"', '').replace('“', '').replace('”', ''), 't': g[0]['t'], 'e': g[-1]['e']})
    for a, b in zip(U, U[1:]): a['e'] = b['t'] if b['t'] - a['e'] < 0.45 else a['e'] + 0.3
    U[-1]['e'] = dauer; U[0]['t'] = 0
    return U
def kompakt(x, SR):
    """Ruhige, dichte Sprecherspur: Tiefen weg, leichte Kompression"""
    from scipy.signal import butter, sosfilt, sosfiltfilt
    x = sosfilt(butter(2, 85, 'hp', fs=SR, output='sos'), x)
    h = np.sqrt(np.maximum(sosfiltfilt(butter(1, 12, fs=SR, output='sos'), x * x), 1e-9)); ziel = 0.11
    g = np.where(h > ziel, (h / ziel) ** -0.45, 1); return x * g
async def los(pfad):
    J = json.load(open(pfad)); name = os.path.basename(pfad).split('.')[0]; ziel = os.path.dirname(os.path.abspath(pfad)); t = J.get('vorlauf', 0.0); spur = []; W = []; S = []
    R = await asyncio.gather(*[sprich(s['text'], J) for s in J['saetze']])
    for i, (s, (x, w)) in enumerate(zip(J['saetze'], R)):
        w = trenne(w)
        a = max(0, w[0][0] - 0.03); laut = np.where(np.abs(x) > 0.01)[0]; e = min(len(x) / SR, max(w[-1][1], laut[-1] / SR) + 0.04)
        y = x[int(a * SR):int(e * SR)].copy(); n = int(0.008 * SR); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); spur.append((t, y))
        Q = [{'t': round(q['t'] - a + t, 3), 'e': round(q['e'] - a + t, 3), 'w': q['w'], 's': i} for q in verteile(s['text'], w)]; W += Q
        S.append({'t': round(t, 3), 'e': round(t + e - a, 3), 'text': s['text']}); t += e - a + s.get('pause', 0.2)
    dauer = round(np.ceil((S[-1]['e'] + J.get('nachlauf', 0.45)) * 30) / 30, 4); X = np.zeros(int(dauer * SR) + SR)
    for a, y in spur: i = int(a * SR); X[i:i + len(y)] += y
    X = kompakt(X[:int(dauer * SR)], SR); X *= 0.8 / np.abs(X).max(); sf.write(f'{name}.stimme.wav', X, SR)
    json.dump({'dauer': dauer, 'woerter': W, 'saetze': S}, open(f'{ziel}/{name}.zeit.json', 'w'), ensure_ascii=False, indent=0)
    U = gruppen(W, dauer); json.dump(U, open(f'{ziel}/{name}.untertitel.json', 'w'), ensure_ascii=False, indent=0)
    if J.get('stimme', '').startswith('de-'):  # Folge direkt auf Deutsch geschrieben: Zeitbruecke 1:1, damit lang=de (deutsche Schilder) und mischen.py --sprache de ohne Uebersetzung laufen
        json.dump(W, open(f'{name}.de.woerter.json', 'w'), ensure_ascii=False); sf.write(f'{name}.de.stimme.wav', X, SR); json.dump({'dauer': dauer, 'anker': [[0, 0], [dauer, dauer]]}, open(f'{ziel}/{name}.de.json', 'w')); json.dump(U, open(f'{ziel}/{name}.de.untertitel.json', 'w'), ensure_ascii=False, indent=0)
    print(name, dauer, 's', len(W), 'Woerter', round(len(W) / dauer, 2), 'je s;', len(U), 'Einblendungen'); print(' | '.join(u['s'] for u in U[:40]))
if __name__ == '__main__': asyncio.run(los(sys.argv[1]))
