"""ElevenLabs-Aufnahme (Enno) in eine Folge einbauen: Wortzeiten, Saetze schneiden, straffen, anziehen, Untertitel.
python3 stimme_el.py ../src/<folge>.text.json --text              zeigt den Sprechtext mit Regie-Woertern zum Einsprechen und prueft ihn gegen den Untertiteltext
python3 stimme_el.py ../src/<folge>.text.json AUFNAHME.mp3 [--tempo 1.2] [--ziel 67] [--woerter zeiten.json] [--modell small]
Schreibt dieselben Dateien wie stimme.py (Sprecherspur, zeit.json, untertitel.json, deutsche Fassung). Die Szenen haengen an Woertern und wandern mit.
text.json je Satz: "text" = genau das, was in den Untertiteln steht; "enno" = derselbe Satz mit Regie-Woertern, GROSS betonten Woertern und Ausrufezeichen (fehlt er, wird "text" benutzt).
zeiten.json (nur wenn faster-whisper nicht ladbar ist): Liste [{"text","start","end"}, ...] in Sekunden, ein Eintrag je gesprochenem Wort.
"""
import argparse, difflib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
SR = 48000; PAUSE = .12; INNEN = .16
rein = lambda s: re.sub(r'[^a-z0-9äöü]', '', s.lower().replace('ß', 'ss'))
ohne = lambda s: ' '.join(re.sub(r'\[[^\]]*\]', ' ', s).split())
def worte(s): return [w for w in s.split() if rein(w)]
def sprechtext(J):
    aus = []
    for i, s in enumerate(J['saetze'], 1):
        e = s.get('enno', s['text']); a, b = [rein(w) for w in worte(s['text'])], [rein(w) for w in worte(ohne(e))]
        if a != b: sys.exit(f"Satz {i}: \"enno\" und \"text\" haben nicht dieselben Woerter:\n  text: {s['text']}\n  enno: {e}")
        aus.append(e)
    return ' '.join(aus)
def wortzeiten(x, soll, modell):
    """Spracherkennung hoert die Zeiten, die Woerter kommen aus dem bekannten Text. Meldet Abweichungen."""
    from scipy.signal import resample_poly
    from faster_whisper import WhisperModel
    m = WhisperModel(modell, device='cpu', compute_type='int8', cpu_threads=2)
    segs, _ = m.transcribe(resample_poly(x, 1, 3).astype(np.float32), language='de', word_timestamps=True, condition_on_previous_text=False)
    H = [(w.start, w.end, w.word.strip()) for s in segs for w in s.words]
    if not H: sys.exit('Die Spracherkennung hoert nichts: falsche Datei?')
    return lege_auf(H, soll)
def lege_auf(H, soll):
    S = difflib.SequenceMatcher(None, [rein(w) for w in soll], [rein(h[2]) for h in H], autojunk=False); aus = [None] * len(soll)
    print(f'Uebereinstimmung mit dem Text: {S.ratio():.3f} (ab 0.93 gut)')
    if S.ratio() < .75: sys.exit('Aufnahme und Text passen nicht zusammen.')
    for t, i, i2, j, j2 in S.get_opcodes():
        if t == 'equal':
            for q in range(i2 - i): aus[i + q] = [H[j + q][0], H[j + q][1]]
            continue
        print('  gehoert:', ' '.join(h[2] for h in H[j:j2]) or '(nichts)', '| Text:', ' '.join(soll[i:i2]) or '(nichts)', '| Sekunde', round(H[min(j, len(H) - 1)][0], 2))
        if i2 > i:  # Verhoerer: Zeit nach Buchstaben verteilen
            u = H[j][0] if j2 > j else H[j - 1][1] if j else 0.0; v = H[j2 - 1][1] if j2 > j else H[j][0] if j < len(H) else H[-1][1]
            g = sum(len(w) + 1 for w in soll[i:i2]); p = u
            for q in range(i, i2): d = (v - u) * (len(soll[q]) + 1) / g; aus[q] = [p, p + d]; p += d
    return [{'start': float(a), 'end': float(b)} for a, b in aus]
def zieh(y, r):
    """Tempo aendern, Stimmlage bleibt"""
    if abs(r - 1) < .01: return y
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={r}', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True)
    if p.returncode: sys.exit(p.stderr.decode())
    return np.frombuffer(p.stdout, np.float32).astype(float)
def schneide(x, W, J):
    """je Satz: Ton ohne Luft an den Raendern und ohne lange Loecher in der Mitte, dazu die Wortzeiten darin"""
    h = np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same')); leise = np.percentile(h[h > 1e-5], 60) * .06
    n = [len(worte(s['text'])) for s in J['saetze']]; ANF = set(np.cumsum([0] + n).tolist())
    for q, w in enumerate(W):  # Stille am Wortanfang gehoert zur Pause, nicht zum Wort
        i, j = int(w['start'] * SR), int(w['end'] * SR); st = h[i:j] < leise
        if j - i < 2400: continue
        z = np.flatnonzero(np.diff(np.r_[0, st.astype(int), 0])); lue = [(a, b) for a, b in zip(z[::2], z[1::2]) if (b - a) / SR > (.04 if q in ANF else .1) and b < (j - i) * .85]
        if lue: w['start'] = (i + lue[-1][1]) / SR - .01
    def rand(a, b): i = min(int(a * SR), len(h) - 1); j = min(len(h), max(i + 1, int(b * SR))); return a if j - i < 240 else (i + int(np.argmin(h[i:j]))) / SR  # stillste Stelle
    aus = []; n0 = 0
    for m in n:
        G = [dict(w) for w in W[n0:n0 + m]]; vor = W[n0 - 1]['end'] if n0 else 0; nach = W[n0 + m]['start'] if n0 + m < len(W) else len(x) / SR; n0 += m
        a = rand(max(vor, G[0]['start'] - .25), max(vor, G[0]['start']) + .01); e = rand(G[-1]['end'] - .02, max(G[-1]['end'], min(nach, G[-1]['end'] + .35)))
        ii = np.where(h[int(a * SR):int(e * SR)] > leise)[0]
        if len(ii): e, a = min(e, a + ii[-1] / SR + .05), max(a, a + ii[0] / SR - .02)
        stuecke = []; p = a
        for q, r in zip(G, G[1:]):
            if r['start'] - q['end'] > INNEN + .08:
                m1, m2 = q['end'] + INNEN / 2, r['start'] - INNEN / 2
                if h[int(m1 * SR):int(m2 * SR)].max() < leise * 3: stuecke.append((p, m1)); p = m2
        stuecke.append((p, e)); Y = []; lage = []
        for u, v in stuecke:
            y = x[int(u * SR):int(v * SR)].copy(); f = max(1, min(240, len(y) // 4)); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); lage.append((u, v, sum(map(len, Y)) / SR)); Y.append(y)
        y = np.concatenate(Y); um = lambda z: next((l + min(max(z, u), v) - u for u, v, l in lage if z <= v), len(y) / SR)
        aus.append((y, [(um(w['start']), um(w['end'])) for w in G]))
    return aus
def los():
    a = argparse.ArgumentParser(); a.add_argument('text'); a.add_argument('aufnahme', nargs='?'); a.add_argument('--text', dest='zeigen', action='store_true')
    a.add_argument('--tempo', type=float, default=1.2); a.add_argument('--ziel', type=float); a.add_argument('--woerter'); a.add_argument('--modell', default='small'); a = a.parse_args()
    J = json.load(open(a.text)); name = os.path.basename(a.text).split('.')[0]; ziel = os.path.dirname(os.path.abspath(a.text)); T = sprechtext(J); soll = [w for s in J['saetze'] for w in worte(s['text'])]
    if a.zeigen or not a.aufnahme: print(T); print(f'\n{len(soll)} Woerter, {len(T)} Zeichen mit Regie-Woertern (gut sind 235 bis 241 Woerter)', file=sys.stderr); return
    from stimme import gruppen, kompakt
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.aufnahme, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    if r.returncode: sys.exit(r.stderr.decode())
    x = np.frombuffer(r.stdout, np.float32).astype(float)
    if a.woerter: H = [(w['start'], w['end'], w['text']) for w in json.load(open(a.woerter)) if w.get('type', 'word') == 'word' and rein(ohne(w['text']))]; W = lege_auf(H, soll)
    else: W = wortzeiten(x, soll, a.modell)
    S = schneide(x, W, J); roh = sum(len(y) for y, _ in S) / SR; pausen = sum(s.get('pause', PAUSE) for s in J['saetze'][:-1]) + J.get('nachlauf', .35)
    tempo = float(np.clip(roh / (a.ziel - pausen), 1.0, 1.32)) if a.ziel else a.tempo
    # gleichmaessiges Sprechtempo: langsam gesprochene Saetze etwas mehr, schnelle etwas weniger anziehen
    rate = np.array([sum(len(rein(w)) for w in worte(s['text'])) / (len(y) / SR) for s, (y, _) in zip(J['saetze'], S)]); fak = tempo * np.clip((np.median(rate) / rate) ** .35, .93, 1.08); fak *= (sum(len(y) / f for (y, _), f in zip(S, fak)) / SR) / (roh / tempo)
    t = J.get('vorlauf', 0.0); spur = []; WD = []; SA = []
    for i, (s, (y, zeiten), f) in enumerate(zip(J['saetze'], S, fak)):
        z = zieh(y, float(f)); q = len(z) / len(y); z = z.copy(); z[-480:] *= np.linspace(1, 0, len(z[-480:])); spur.append((t, z)); k = iter(zeiten); neu = []
        for w in s['text'].split():
            if rein(w): u, v = next(k); neu.append({'t': round(u * q + t, 3), 'e': round(v * q + t, 3), 'w': w, 's': i})
            elif neu: neu[-1]['w'] += ' ' + w  # einzelnes Satzzeichen haengt am Wort davor
        WD += neu; d = len(z) / SR; SA.append({'t': round(t, 3), 'e': round(t + d, 3), 'text': s['text']}); t += d + s.get('pause', PAUSE)
    dauer = round(np.ceil((SA[-1]['e'] + J.get('nachlauf', .35)) * 30) / 30, 4); X = np.zeros(int(dauer * SR) + SR)
    pegel = lambda y: 20 * np.log10(np.sqrt(np.mean(np.sort(y * y)[len(y) // 2:])) + 1e-9); P = [pegel(y) for _, y in spur]; M = np.median(P)
    for (u, y), p in zip(spur, P): i = int(u * SR); X[i:i + len(y)] += y * 10 ** (np.clip(.9 * (M - p), -4, 9) / 20)  # leise Saetze anheben
    X = kompakt(X[:int(dauer * SR)], SR); X *= .8 / np.abs(X).max(); U = gruppen(WD, dauer); schreib = lambda n, d, **o: json.dump(d, open(n, 'w'), ensure_ascii=False, **o)
    for n in (f'{name}.stimme.wav', f'{name}.de.stimme.wav'): sf.write(n, X, SR)
    schreib(f'{ziel}/{name}.zeit.json', {'dauer': dauer, 'stimme': 'elevenlabs', 'woerter': WD, 'saetze': SA}, indent=0)
    for n in (f'{ziel}/{name}.untertitel.json', f'{ziel}/{name}.de.untertitel.json'): schreib(n, U, indent=0)
    schreib(f'{name}.de.woerter.json', WD); schreib(f'{ziel}/{name}.de.json', {'dauer': dauer, 'anker': [[0, 0], [dauer, dauer]]})
    print(f'{name}: Aufnahme {len(x) / SR:.1f} s -> Folge {dauer} s | {len(WD)} Woerter, {len(WD) / dauer:.2f} je s | Tempo {fak.min():.2f} bis {fak.max():.2f} | {len(U)} Einblendungen')
    if not 60 <= dauer <= 72: print(f'Ziel sind 60 bis 70 s: mit --ziel 67 oder --tempo {np.clip(tempo * dauer / 67, 1, 1.32):.2f} nochmal rechnen, sonst Text kuerzen (kostet keine neue Aufnahme, nur wenn sich Woerter aendern).')
    try:  # wie lebhaft klingt es?
        import parselmouth
        p = parselmouth.Sound(X[:, None].T if X.ndim > 1 else X, SR).to_pitch(time_step=.01, pitch_floor=70, pitch_ceiling=420).selected_array['frequency']; v = p[p > 0]; st = 12 * np.log2(v / np.median(v))
        print(f'Lebendigkeit: Tonhoehe {np.median(v):.0f} Hz, Streuung {st.std():.1f} Halbtoene, Spanne {np.percentile(st, 90) - np.percentile(st, 10):.1f} Halbtoene')
    except ImportError: pass
if __name__ == '__main__': los()
