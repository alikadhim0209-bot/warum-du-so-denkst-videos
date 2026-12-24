"""Zeitplan fuer "Mama, warum siehst du so aus". Schneidet die Aufnahmen in Zeilen und setzt sie auf die Startzeiten der Vorlage.
Aufruf: python3 plan-mama.py <build-ordner>  ->  mama-plan.json (Zeilen, Woerter, Untertitel, Bilder) und im Build-Ordner spur_<figur>.wav + stimme.wav (trocken)
Zeilenschnitt steht in stimme/mama-schnitt.json (aus Spracherkennung + bekanntem Text, siehe schnitt())."""
import json, sys, os, subprocess, re, difflib, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import mama; SR = 48000; FPS = 24
norm = lambda s: re.sub(r'[^a-zäöüß0-9]', '', s.lower())
def ton(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{H}/stimme/mama-{n}.mp3', '-af', 'highpass=f=70', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def leise(k, a, b):
    a, b = int(max(a, 0)*SR), int(min(b, len(k)/SR)*SR); return (a + int(np.argmin(k[a:b])))/SR if b - a > 200 else a/SR
def schnitt(wh):
    """wh: Ordner mit wh-<name>.json (Woerter der Spracherkennung). Ordnet den bekannten Text den erkannten Zeiten zu."""
    out = {}
    for w in mama.STIMME:
        for i, L in enumerate(mama.teile(w)):
            n = w + (str(i+1) if w == 'e' else ''); R = json.load(open(f'{wh}/wh-{n}.json')); T = [(z, x) for z, s in enumerate(L) for x in re.sub(r'\[[^\]]*\] ?', '', s).split() if norm(x)]
            a, b = [norm(x) for _, x in T], [norm(r[0]) for r in R]; z = [None]*len(a)
            for t, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
                if t == 'equal':
                    for k in range(i1 - i0): z[i0+k] = (R[j0+k][1], R[j0+k][2])
                elif t == 'replace' and j1 > j0:
                    A, E = R[j0][1], R[j1-1][2]; g = [len(x) for x in a[i0:i1]]; s = sum(g); c = 0
                    for k in range(i1 - i0): z[i0+k] = (A + (E - A)*c/s, A + (E - A)*(c + g[k])/s); c += g[k]
            for k in range(len(z)):   # einzelne nicht erkannte Woerter zwischen die Nachbarn legen
                if z[k] is None and 0 < k < len(z) - 1 and z[k+1]:
                    vor = T[k-1][0] == T[k][0]; e = z[k+1][0] if T[k+1][0] == T[k][0] else z[k-1][1] + .4; g = z[k-1][1] if vor else e - .2; z[k] = (min(g, e - .12), e)
                elif z[k] is None and k and z[k-1]: z[k] = (z[k-1][1], z[k-1][1] + .35)
            fehlt = [T[k][1] for k, q in enumerate(z) if q is None]; anders = [(x, y) for t, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if t != 'equal' for x, y in [(' '.join(a[i0:i1]), ' '.join(b[j0:j1]))]]
            print(n, 'Zeilen', len(L), 'ohne Zeit', fehlt, 'anders gehoert', anders)
            out[n] = [[dict(t=T[k][1], a=round(z[k][0], 3), b=round(z[k][1], 3)) for k in range(len(T)) if T[k][0] == q and z[k]] for q in range(len(L))]
    json.dump(out, open(f'{H}/stimme/mama-schnitt.json', 'w'), ensure_ascii=False); return out
def main(B):
    os.makedirs(B, exist_ok=True); S = json.load(open(f'{H}/stimme/mama-schnitt.json')); Q = {}
    for w in mama.STIMME:
        Q[w] = []
        for i in range(len(mama.teile(w))):
            n = w + (str(i+1) if w == 'e' else ''); x = ton(n); k = np.convolve(x**2, np.ones(960)/960, 'same'); L = S[n]
            for q, l in enumerate(L):
                lo = L[q-1][-1]['b'] - .1 if q else 0; hi = L[q+1][0]['a'] + .1 if q+1 < len(L) else len(x)/SR
                a = leise(k, max(lo, l[0]['a'] - .5), l[0]['a'] + .02) if q else 0; b = leise(k, l[-1]['b'] - .02, min(hi, l[-1]['b'] + .6)) if q+1 < len(L) else len(x)/SR
                seg = k[int(a*SR):int(b*SR)]; laut = np.where(seg > max(1e-7, seg.max()*3e-4))[0]; b = a + min(laut[-1]/SR + .07, b - a); a += max(0, laut[0]/SR - .04)
                s = x[int(a*SR):int(b*SR)].copy(); r = np.sqrt(np.mean(np.sort(s**2)[-len(s)//2:])); s = np.tanh(s*.115/r*1.15)/1.15; f = min(480, len(s)//8); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); Q[w].append((s, a, l))
    P = dict(fps=FPS, zeilen={}, unter=[], bilder=[]); n = {w: 0 for w in Q}; t = 0; spur = {w: [] for w in Q}; spaet = []
    # Tempo: jede Zeile so schnell, dass sie bis zur naechsten Startzeit passt, hoechstens 1.18
    for i, (w, soll, regie, text, bild) in enumerate(mama.Z):
        s, a0, W = Q[w][n[w]]; nx = mama.Z[i+1][1] if i+1 < len(mama.Z) else mama.ENDE; a = max(soll, t + (.10 if i else 0)); d = len(s)/SR; v = float(np.clip(d/max(.3, nx - a - .12), 1.0, 1.18))
        if v > 1.01: s = tempo(s, v); d = len(s)/SR
        else: v = 1.
        key = f'{w}{n[w]}'; n[w] += 1; ws = [dict(t=x['t'], a=round(a + max(0, x['a'] - a0)/v, 3), b=round(a + min(d, max(x['b'] - a0, x['a'] - a0 + .06)/v), 3)) for x in W]
        P['zeilen'][key] = dict(a=round(a, 3), b=round(a + d, 3), wer=w, bild=bild, text=text, w=ws); spur[w].append((a, s)); t = a + d
        if a - soll > .4: spaet.append((key, round(a - soll, 2)))
        if not P['bilder'] or P['bilder'][-1]['bild'] != bild:
            if P['bilder']: P['bilder'][-1]['b'] = round(a, 3)
            P['bilder'].append(dict(bild=bild, a=round(a, 3)))
        untertitel(P, ws, w, text)
    P['ende'] = round(t, 3); P['dauer'] = round(max(mama.ENDE, t + 5), 3); P['bilder'][-1]['b'] = P['dauer']; U = P['unter']
    for x, y in zip(U, U[1:]): x['b'] = round(y['a'] if y['a'] - x['b'] < .4 else x['b'] + .2, 3)
    ges = np.zeros(int(P['dauer']*SR) + SR)
    for w, L in spur.items():
        y = np.zeros_like(ges)
        for a, s in L: j = int(a*SR); y[j:j+len(s)] += s
        sf.write(f'{B}/spur_{w}.wav', y, SR); ges += y
    sf.write(f'{B}/stimme.wav', np.clip(ges, -1, 1), SR); json.dump(P, open(f'{H}/mama-plan.json', 'w'), ensure_ascii=False)
    print('Dauer', P['dauer'], 'Zeilen', len(P['zeilen']), 'Bilder', len(P['bilder']), 'mehr als 0,4 s spaeter als Vorlage:', spaet)
def tempo(s, v): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={v:.4f}', '-f', 'f32le', '-'], input=s.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).astype(float)
KLEIN = set('der die das ein eine einen dem den des und oder ist sie du er es ich dir dich mir mich in im am an auf zu zur zum von mit wie so nur noch schon mal immer sich ihr ihre ihrem deine deiner deinem deinen dein hat wenn aber dann also nicht was bin bist sind war wir uns hier da jetzt'.split())
def untertitel(P, ws, wer, text):
    """1 bis 3 Woerter, jedes zweite Haeppchen mit rotem Schluesselwort; gesprochene Rede in Anfuehrungszeichen"""
    c = []; U = []; art = wer != 'e'
    for q, w in enumerate(ws):
        c.append(w); nx = ws[q+1] if q+1 < len(ws) else None
        if nx is None or w['t'].rstrip('“')[-1] in '.!?:…' or len(c) == 3 or (len(c) == 2 and len(' '.join(x['t'] for x in c + [nx])) > 16) or nx['a'] - w['b'] > .3 or (w['t'][-1] == ',' and len(c) > 1): U.append(dict(a=c[0]['a'], b=w['b'], w=[x['t'] for x in c], wer=wer)); c = []
    for i, u in enumerate(U):
        L = u['w']; k = max(range(len(L)), key=lambda j: (norm(L[j]) not in KLEIN, len(norm(L[j])))); u['rot'] = k if len(P['unter']) % 2 == 0 and norm(L[k]) not in KLEIN else -1; u['t'] = ' '.join(L)
        if art: u['t'] = ('„' if i == 0 else '') + u['t'] + ('“' if i == len(U) - 1 else '')
        P['unter'].append(u)
if __name__ == '__main__':
    if len(sys.argv) > 2: schnitt(sys.argv[2])
    main(sys.argv[1])
