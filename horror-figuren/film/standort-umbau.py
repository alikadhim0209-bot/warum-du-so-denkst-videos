"""Umbau "Seit 5 Tagen vermisst" (27.12.): macht aus dem fertigen Plan einen neuen mit mehr Zeit im Rueckspiegel und dem neuen Schluss.
python3 film/standort-umbau.py <alter build> <neuer build>   (KL = Klangsammlung; dort liegt die neue Maennerstimme)
Alles vor dem Spiegel bleibt auf der Stelle; danach verschiebt sich alles um SPIEGEL, nach Holgers Gesicht um SPIEGEL + MUND."""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import lade, filt, SR
ALT, NEU = sys.argv[1:3]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(ALT + '/plan.json')); os.makedirs(NEU + '/bilder', exist_ok=True)
T_SP, SPIEGEL = 28.655, 1.50                  # zwischen "Das geht nicht." und "Das geht doch gar nicht."
T_MU = 82.19; SCHRECK = P['zeilen']['HOLGER']['a'] + 1.45; MUND = 11.20   # so viel laenger bleibt die Kamera auf Holgers Gesicht
f = lambda t: t + (SPIEGEL if t > T_SP else 0) + (MUND if t > T_MU else 0)
S0 = SCHRECK + SPIEGEL                        # Schlag im neuen Plan; alles Folgende in Sekunden danach
# Ablauf im Mund: Bild (web/holger-schluss-standort.js) und Ton (ton-standort.py) lesen beide diese Zeiten
MU = dict(schlag=S0, stumm=S0 + 2.55, ein=S0 + 2.75, gurgel=S0 + 3.95, auf=S0 + 4.75, offen=S0 + 6.15, schnapp=S0 + 6.45, hier=S0 + 7.05, roechel=S0 + 8.10, blase=S0 + 8.60, bin=S0 + 8.95, rassel=S0 + 9.78, ich=S0 + 10.60, aus=S0 + 11.50, still=S0 + 13.00)
def schieb(o):
    if isinstance(o, dict): return {k: (f(v) if k in 'ab' and isinstance(v, (int, float)) else [[q[0], f(q[1]), f(q[2]), *q[3:]] for q in v] if k == 'p' else schieb(v)) for k, v in o.items()}
    return [schieb(x) for x in o] if isinstance(o, list) else o
Z = {k: schieb(z) for k, z in P['zeilen'].items()}; P['unter'] = schieb(P['unter']); P['ende'] = f(P['ende']); P['dauer'] = f(P['dauer'])
# D1 laeuft ueber die Einfuegestelle: Mundbewegung mit Stille auffuellen
d = P['zeilen']['D1']; i = int((T_SP - d['a'])*P['fps']); n = round(SPIEGEL*P['fps'])
for k in ('offen', 'zaehne'): Z['D1'][k] = d[k][:i] + [0.0]*n + d[k][i:]
# ---- Stimme: tief, rau, Wasser in der Kehle
x = lade(f'{KL}/stimme_hector_hier_bin_ich.ogg'); x = x/np.abs(x).max()
def tiefer(x, halb, tempo=1.):
    import subprocess; r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'rubberband=pitch={2**(halb/12)}:tempo={tempo}:formant=shifted', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True); return np.frombuffer(r.stdout, np.float32).astype(float)
w0 = {'hier': (.10, 1.12), 'bin': (1.86, 2.60), 'ich': (3.36, 4.22)}; WO = {}; aus = np.zeros(int((P['dauer'] + .5)*SR)); rng = np.random.default_rng(4)
for k, (a, b) in w0.items():
    q = x[int(a*SR):int(b*SR)].copy(); r = int(.012*SR); q[:r] *= np.linspace(0, 1, r); r = int(.10*SR); q[-r:] *= np.linspace(1, 0, r); q /= np.abs(q).max(); q = np.concatenate([q, np.zeros(int(.12*SR))])
    h = tiefer(q, -2.0, .94); u = tiefer(q, -9.0, .94); m = min(len(h), len(u)); h, u = h[:m], u[:m]; h /= np.abs(h).max(); u /= np.abs(u).max()
    rau = np.tanh(3.2*h)/np.tanh(3.2); tt = np.arange(m)/SR; blub = np.convolve(rng.standard_normal(m//480 + 9), np.hanning(5), 'same'); blub = np.interp(tt*100, np.arange(len(blub)), blub); blub = 1 - (.30 if k != 'ich' else .20)*np.clip(blub/np.abs(blub).max() + .2, 0, 1)   # Wasser flattert ueber den Stimmbaendern
    y = (.72*h + .28*filt(rau, 90, 3600))*blub + .30*filt(u, 32, 420); y = filt(y, 38, 6200) + .18*filt(y, 60, 180); y *= .92/np.abs(y).max()*(1.0 if k != 'ich' else 1.0)
    t = MU[k]; WO[k] = [t, t + len(y)/SR - .12]; i0 = int(t*SR); aus[i0:i0 + len(y)] += y
sf.write(NEU + '/spur_holger.wav', aus, SR)
# Mundbewegung der drei Woerter und Untertitel (gleicher Text, je Wort zur Stimme)
b = WO['ich'][1]; huel = np.sqrt(np.convolve(aus**2, np.ones(1600)/1600, 'same')); W = [dict(t=t, a=round(WO[k][0], 3), b=round(WO[k][1], 3), p=[]) for t, k in (('Hier', 'hier'), ('bin', 'bin'), ('ich.', 'ich'))]
a = S0 + 1.75; nF = int((b - a)*P['fps']) + 1; off = [round(float(min(1, huel[int((a + i/P['fps'])*SR)]/huel.max()*1.2)), 2) for i in range(nF)]
Z['H0'] = dict(a=round(a, 3), b=round(b, 3), wer='holger', w=W, offen=off, zaehne=[0.0]*nF); Z['HOLGER']['b'] = Z['H0']['a']; P['zeilen'] = Z; P['mund'] = {k: round(v, 3) for k, v in MU.items()}; P['mund']['woerter'] = WO
P['unter'] = [u for u in P['unter'] if u['wer'] != 'holger'] + [dict(a=round(WO[k][0], 3), b=round(e, 3), t=t, wer='holger') for k, t, e in (('hier', 'Hier', WO['hier'][1] + .25), ('bin', 'bin', WO['bin'][1] + .3), ('ich', 'ich.', WO['ich'][1] + .3))]; P['unter'].sort(key=lambda u: u['a'])
json.dump(P, open(NEU + '/plan.json', 'w'), ensure_ascii=False)
for n_ in ('erz', 'du', 'kommissarin'):
    y, _ = sf.read(f'{ALT}/spur_{n_}.wav'); i1, i2 = int(T_SP*SR), int(T_MU*SR); assert max(np.abs(y[i1 - 480:i1 + 480]).max(), np.abs(y[i2 - 480:i2 + 480]).max()) < .02, n_; sf.write(f'{NEU}/spur_{n_}.wav', np.concatenate([y[:i1], np.zeros(int(SPIEGEL*SR)), y[i1:i2], np.zeros(int(MUND*SR)), y[i2:]]), SR)
print('Dauer', round(P['dauer'], 2), 'Schlag', round(S0, 2), 'STARR', round(Z['STARR']['a'], 2), 'Worte', {k: [round(q, 2) for q in v] for k, v in WO.items()})
