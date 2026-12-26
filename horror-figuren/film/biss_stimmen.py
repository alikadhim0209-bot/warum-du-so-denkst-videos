"""Setzt die Stimmdateien fuer "Biss oder Schnitt?" zusammen: alte Saetze (film/stimme/melden-*) und neue Aufnahmen. python3 film/biss_stimmen.py <ordner der neuen Aufnahmen>
Neue Saetze bekommen die Klangfarbe der alten (drei breite Filter), die Lautheit gleicht plan.py je Satz an."""
import json, subprocess, sys, os, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); NEU = sys.argv[1]; SR = 44100
def ton(p, af=None): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, *(['-af', af] if af else []), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
# (Quelle, erstes Wort ab, letztes Wort bis, Schnitt von, Schnitt bis)
T = {
 'harms': [('a', 0, 2.75), ('a', 4.7, 6.75), ('a', 7.9, 12.2), ('n', .05, 2.88)],
 'romy': [('a', 0, 2.5), ('a', 4.0, 7.2), ('a', 8.05, 10.2), ('a', 10.75, 13.1), ('a', 16.35, 18.1), ('n', 0, 2.8), ('a', 18.6, 23.1), ('a', 23.35, 26.0)],
 'levin': [('n', 0, 1.5), ('n', 2.7, 5.95), ('a', 8.0, 8.95), ('n', 6.75, 9.55), ('a', 9.65, 11.8), ('a', 12.4, 15.8), ('a', 16.3, 18.6), ('n', 10.08, 10.80), ('n', 11.36, 13.75), ('n', 14.45, 18.0), ('n', 18.7, 20.88)],
 'enno': [('n', 0, 2.65), ('n', 3.6, 5.52)],
}
FARBE = {'harms': 'equalizer=f=900:t=q:w=.7:g=2.5,highshelf=f=5000:g=-4', 'romy': 'equalizer=f=900:t=q:w=.7:g=3,highshelf=f=5000:g=-5', 'levin': 'anull', 'enno': 'anull'}
ZEIT = {('levin', 'Ah!'): (10.13, 10.72), ('enno', 'Ah!'): (.05, .62)}   # die Zeitmarken der Schreie stimmen nicht, am Pegel gemessen
for n, L in T.items():
    q = {'n': (ton(f'{NEU}/{n}.mp3', FARBE[n]), json.load(open(f'{NEU}/{n}.json')))}
    if os.path.exists(f'{H}/stimme/melden-{n}.mp3'): q['a'] = (ton(f'{H}/stimme/melden-{n}.mp3'), json.load(open(f'{H}/stimme/melden-{n}.json')))
    y = [np.zeros(int(.12*SR), np.float32)]; t = .12; W = []; f = int(.012*SR)
    for k, (s, a, b) in enumerate(L):
        x, w0 = q[s]; x = x[int(a*SR):int(b*SR)].copy(); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); im = False
        for w in w0:
            tx = w['text'].strip(); r = im or tx.startswith('['); im = r and not tx.endswith(']')
            if r or tx.endswith(']') or tx in ('…', '') or w['start'] < a - .01 and (n, tx) not in ZEIT or w['start'] > b - .01 and (n, tx) not in ZEIT: continue
            c, d = ZEIT.get((n, tx), (w['start'], w['end']))
            if a - .01 <= c <= b: W.append(dict(text=tx, start=round(c - a + t, 3), end=round(d - a + t, 3)))
        W.append(dict(text='pause]', start=round(t + b - a, 3), end=round(t + b - a + .5, 3))); y += [x, np.zeros(int(.6*SR), np.float32)]; t += len(x)/SR + int(.6*SR)/SR
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '256k', f'{H}/stimme/biss-{n}.mp3'], input=np.concatenate(y).astype(np.float32).tobytes(), check=True)
    json.dump(W[:-1], open(f'{H}/stimme/biss-{n}.json', 'w'), ensure_ascii=False); print(n, ' '.join(w['text'] for w in W))
