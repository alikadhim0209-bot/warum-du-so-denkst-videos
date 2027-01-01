"""Stimmen ohne Dienst pruefen: Wortzeiten und Text nachrechnen (fuer jeden Film, kostet nichts, geht ohne Netz).
Aufruf:  pip install -q espeakng-loader soundfile scipy
         python3 film/stimmpruefe.py <ordner mit mp3 und zeiten.json> [<neue zeiten.json>]
Ein Messlineal (espeak, wird nie gespeichert oder verwendet) spricht jeden Satz mit bekannten Wortgrenzen, der Klangverlauf wird auf die Aufnahme gelegt.
Liefert: laengste Abweichung der Wortzeiten, ob der Text zu dieser Aufnahme am besten passt (Vergleich mit allen anderen Saetzen), Anfang, Ende, Reste nach dem Satz, Lautheit.
KEIN Ersatz fuers Anhoeren: Betonung, Aussprache und einzelne vertauschte kleine Woerter merkt es nicht.
Mit zweitem Argument schreibt es Wortzeiten {satz: {dauer, w: [[wort, a, b]]}}: Grenzen auf echte Pausen und echten Ton gezogen,
dauer = Tonende + 0,15 s (Leerlauf und Fremdton am Dateiende fallen weg; die Mischung spielt jede Datei nur bis dauer)."""
import ctypes, json, os, re, subprocess, sys, numpy as np
import espeakng_loader
from scipy.fft import dct
SR = 16000
class Ereignis(ctypes.Structure): _fields_ = [('type', ctypes.c_int), ('uid', ctypes.c_uint), ('pos', ctypes.c_int), ('len', ctypes.c_int), ('ms', ctypes.c_int), ('sample', ctypes.c_int), ('user', ctypes.c_void_p), ('id', ctypes.c_byte*8)]
L = ctypes.CDLL(espeakng_loader.get_library_path()); RATE = L.espeak_Initialize(2, 0, espeakng_loader.get_data_path().encode(), 0); L.espeak_SetVoiceByName(b'de')
def lineal(text, frau):
    X, W = [], []
    @ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.POINTER(Ereignis))
    def cb(w, n, e):
        if w and n: X.append(np.ctypeslib.as_array(w, (n,)).copy())
        i = 0
        while e[i].type: W.append((e[i].type, e[i].pos, e[i].ms/1000)); i += 1
        return 0
    L.espeak_SetSynthCallback(cb); L.espeak_SetParameter(3, 75 if frau else 35, 0); b = text.encode(); L.espeak_Synth(b, len(b) + 1, 0, 1, 0, 1, None, None); L.espeak_Synchronize()
    x = np.concatenate(X)/32768; x = np.interp(np.arange(0, len(x)/RATE, 1/SR), np.arange(len(x))/RATE, x); st = [m.start() for m in re.finditer(r'\S+', text)]; A = {}
    for ty, p, s in W:
        if ty == 1: k = max(i for i, q in enumerate(st) if q <= p - 1); A.setdefault(k, s)
    A.setdefault(0, 0.); A.setdefault(len(st), len(x)/SR); st.append(len(text)); b = sorted(A)   # zusammengezogene Woerter meldet das Lineal nicht einzeln: nach Buchstaben teilen
    return x, [float(np.interp(st[i], [st[q] for q in b], [A[q] for q in b])) for i in range(len(st) - 1)]
def mfcc(x):
    n, h = 400, 160; x = np.append(x[0], x[1:] - .97*x[:-1]); F = np.lib.stride_tricks.sliding_window_view(np.pad(x, 200), n)[::h]*np.hanning(n); P = abs(np.fft.rfft(F, 512))**2
    m = np.linspace(0, 2595*np.log10(1 + 7600/700), 32); f = np.floor(513*700*(10**(m/2595) - 1)/SR).astype(int); B = np.zeros((30, 257))
    for i in range(30):
        a, b, c = f[i], max(f[i + 1], f[i] + 1), max(f[i + 2], f[i + 1] + 2); B[i, a:b] = np.linspace(0, 1, b - a, False); B[i, b:c] = np.linspace(1, 0, c - b, False)
    M = dct(np.log(P@B.T + 1e-5), axis=1, norm='ortho')[:, :14]; M[:, 1:] = (M[:, 1:] - M[:, 1:].mean(0))/(M[:, 1:].std(0) + 1e-6); M[:, 0] = np.clip((M[:, 0] - M[:, 0].max())/(M[:, 0].std() + 1e-6), -4, 0)*1.5
    return np.hstack([M, np.gradient(M, axis=0)*1.5])
def dtw(a, b):
    C = np.sqrt(((a[:, None] - b[None])**2).sum(2)); n, m = C.shape; D = np.full((n + 1, m + 1), 1e9); D[0, 0] = 0
    for i in range(1, n + 1):
        for j in range(1, m + 1): D[i, j] = C[i - 1, j - 1] + min(D[i - 1, j - 1], D[i - 1, j] + .6, D[i, j - 1] + .6)
    i, j, P = n, m, []
    while i and j:
        P.append((i - 1, j - 1)); q = np.argmin([D[i - 1, j - 1], D[i - 1, j] + .6, D[i, j - 1] + .6]); i -= q != 2; j -= q != 1
    return D[n, m]/(n + m), P[::-1]
def lies(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def huelle(x): m = len(x)//160; return 20*np.log10(np.sqrt((x[:m*160].reshape(m, 160)**2).mean(1)) + 1e-7)
def laeufe(q):
    o, s = [], None
    for i, v in enumerate(list(q) + [False]):
        if v and s is None: s = i
        if not v and s is not None: o.append((s/100, i/100)); s = None
    return o
def saetze(D):
    Z = json.load(open(D + '/zeiten.json')); return {k: [list(w) for w in v.get('woerter', v.get('w'))] for k, v in Z.items()}, {k: v.get('laenge', v.get('dauer')) for k, v in Z.items()}
def einer(a):
    D, k, TX, alt, d0 = a; x = lies(f'{D}/{k}.mp3'); dauer = len(x)/SR; r = huelle(x); gr = r.max() - 32; spr = [(s, e) for s, e in laeufe(r > gr)]
    # Inseln: Ton mit Pausen unter 70 ms zusammenfassen; kurzer Rest am Dateiende nach langer Pause gehoert nicht zum Satz
    I = []
    for s, e in spr:
        if I and s - I[-1][1] < .07: I[-1][1] = e
        else: I.append([s, e])
    rest = None
    if len(I) > 1 and I[-1][1] > dauer - .03 and I[-1][0] - I[-2][1] > .25 and I[-1][1] - I[-1][0] < .2: rest = I.pop()
    A, E = I[0][0], I[-1][1]; y = x[int(A*SR):int(E*SR)]; M = mfcc(y); w = k.rstrip('0123456789'); frau = w in ('du', 'frau', 'mama'); K = {}
    for q, t in TX.items():
        ref, st = lineal(t, frau); rr = huelle(ref); on = np.where(rr > rr.max() - 35)[0]; s0 = on[0]/100; ref = ref[int(s0*SR):int((on[-1] + 1)/100*SR)]; c, P = dtw(mfcc(ref), M); K[q] = c
        if q == k: W, pfad, r0 = st, np.array(P), s0
    N = []; zu = [A + np.median(pfad[:, 1][pfad[:, 0] == np.clip(round((s - r0)*100), 0, pfad[-1, 0])])/100 for s in W]; zu[0] = A
    for i, (wort, a0, b0) in enumerate(alt): N.append([wort, zu[i], zu[i + 1] if i + 1 < len(zu) else E])
    for i in range(len(N) - 1):   # Grenze in eine echte Pause legen, wenn eine in der Naehe ist; nach Satzzeichen ist fast immer eine
        t = N[i][1 + 1]; weit = .45 if re.search(r'[.!?,]$', N[i][0]) else .12; L_ = [(p[1], q[0]) for p, q in zip(I, I[1:]) if min(abs(p[1] - t), abs(q[0] - t)) < weit or p[1] < t < q[0]]
        if L_: p = max(L_, key=lambda u: u[1] - u[0] - .5*abs((u[0] + u[1])/2 - t)); N[i][2], N[i + 1][1] = p
    for i in range(len(N)):
        if N[i][2] - N[i][1] < .06: N[i][2] = N[i][1] + .06
        if i + 1 < len(N) and N[i + 1][1] < N[i][2]: N[i + 1][1] = N[i][2]
    rang = sorted(K, key=K.get); dv = [(abs(n[1] - a[1]), n[0]) for n, a in zip(N, alt)]; lo = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{D}/{k}.mp3', '-af', 'apad=pad_dur=1,ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1]; lu = float(re.search(r'I:\s+(-?[\d.]+)', lo)[1]); F = []
    if abs(dauer - d0) > .05: F.append(f'Zeiten sind fuer eine {d0:.2f} s lange Datei, sie hat {dauer:.2f} s')
    if alt[-1][2] > E + .15: F.append(f'letztes Wort laut Zeiten bis {alt[-1][2]:.2f}, Ton endet {E:.2f}')
    if max(dv)[0] > .12: F.append('Wortanfang daneben: ' + ', '.join(f'{b} {a:.2f} s' for a, b in dv if a > .12))
    if rang[0] != k: F.append(f'TEXT UNSICHER, {rang[0]} passt besser')
    if r[0] > r.max() - 25: F.append('Datei beginnt mitten im Ton')
    if rest: F.append(f'Fremdton am Dateiende {rest[0]:.2f} bis {rest[1]:.2f} s')
    elif r[-1] > r.max() - 25: F.append('Datei endet mitten im Ton')
    return k, dict(dauer=round(min(E + .15, rest[0] if rest else 9e9, dauer), 3), w=[[a, round(b, 3), round(c, 3)] for a, b, c in N]), f'{k:9} {dauer:5.2f} s  Ton {A:.2f} bis {E:.2f}  {lu:6.1f} LUFS  Text {K[k]:.2f}, naechster {K[[q for q in rang if q != k][0]]:.2f}  ' + ('; '.join(F) or 'gut')
if __name__ == '__main__':
    from multiprocessing import Pool
    D = sys.argv[1]; S, d = saetze(D); TX = {k: ' '.join(w[0] for w in v) for k, v in S.items()}
    with Pool() as p: R = p.map(einer, [(D, k, TX, S[k], d[k]) for k in sorted(S)], chunksize=1)
    for _, _, t in R: print(t)
    if len(sys.argv) > 2: json.dump({k: v for k, v, _ in R}, open(sys.argv[2], 'w', encoding='utf8'), ensure_ascii=False, indent=0); print('geschrieben:', sys.argv[2])
