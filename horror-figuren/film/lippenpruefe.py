"""Prueft, ob der Mund auf der Stimme liegt. Aufruf: python3 lippenpruefe.py <build-ordner>   (plan.json mit gemessenen Lauten, spur_<sprecher>.wav)
1. m/b/p: Lippen im naechsten Filmbild wirklich zu?  2. Selbstlaute: Mund offen?  3. unabhaengig von der Messung: Kieferweg gegen Lautstaerke, bester Versatz (Ziel 0 +-20 ms)  4. Pausen: Mund still?"""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
B = os.path.abspath(sys.argv[1]); H = os.path.dirname(os.path.abspath(__file__)); alt = len(sys.argv) > 2 and sys.argv[2]; PL = f'{B}/{alt or "plan.json"}'; P = json.load(open(PL)); M = json.load(open(f'{B}/plan.json')); FP = M.get('fps', 24)
js = f"""import {{ readFileSync }} from 'fs'; import {{ lippen }} from '{H}/web/lippen.js';"""
code = """const plan = JSON.parse(readFileSync(process.argv[2])); const out = {}; const src = readFileSync(process.argv[3], 'utf8').split('\\n').find((l) => l.startsWith('export function woerter')).replace('export ', ''); const woerter = eval('(' + src + ')');
for (const n of new Set(Object.values(plan.zeilen).filter((z) => z.w).map((z) => z.wer))) { const W = woerter(plan, n), L = []; for (let t = 0; t < plan.dauer; t += .01) { const r = lippen(W, t); L.push(r ? [+(r.kiefer * r.laut).toFixed(3), +(r.press * r.laut).toFixed(3), +(r.unterlippe * r.laut).toFixed(3), +(r.spitz * r.laut).toFixed(3)] : [0, 0, 0, 0]); } out[n] = L; } console.log(JSON.stringify(out));"""
f = f'{B}/_l.mjs'; open(f, 'w').write(js.replace(f'{H}/web', os.path.normpath(f'{H}/../web')) + '\n' + code); R = json.loads(subprocess.run(['node', f, PL, os.path.normpath(f'{H}/../web/bewegung.js')], capture_output=True, text=True, check=True).stdout); os.remove(f)
G = [0, 0, 0, 0]; schl = []; X = []; Y = []
for n, L in R.items():
    L = np.array(L); x, sr = sf.read(f'{B}/spur_{n}.wav'); x = sosfiltfilt(butter(3, [300, 1100], 'band', fs=sr, output='sos'), x); q = sr//100; m = len(x)//q; e = np.sqrt(sosfiltfilt(butter(2, 9, fs=100, output='sos'), (x[:m*q].reshape(m, q)**2).mean(1)).clip(0)); k = min(m, len(L)); e = e[:k]; J = L[:k, 0]
    for key, z in M['zeilen'].items():
        if z.get('wer') != n or 'w' not in z: continue
        i, j = int(z['a']*100), int(z['b']*100)
        if j - i > 80: X.append((n, i, j, e, J))
        for w in z['w']:
            for p, a, b, v in w.get('p', []):
                bild = [int(round(t/FP*100)) for t in range(int(np.floor((a - .021)*FP)), int(np.ceil(b*FP)) + 1) if a - .021 <= t/FP <= b + .001] or [int(round((a + b)/2*100))]
                if p in 'mp': G[0] += 1; ok = max(L[min(c, len(L) - 1), 1] for c in bild) > .5; G[1] += ok; ok or schl.append((key, w['t'], p, round(a, 2)))
                if p in 'AaOoeEÄä' and v > .5 and b - a > .05: G[2] += 1; G[3] += L[int((a + b)/2*100), 0] > .09
best = []
for n, i, j, e, J in X:
    c = [np.corrcoef(e[i:j], J[np.clip(np.arange(i, j) - d, 0, len(J) - 1)])[0, 1] if J[i:j].std() > 1e-6 else 0 for d in range(-25, 26)]; best.append(c)
c = np.nanmean(best, 0); d = (np.argmax(c) - 25)*10; still = max((L[int((z['b'] + .30)*100):int((z['b'] + .34)*100), 0].max(initial=0) for n, L in ((n, np.array(l)) for n, l in R.items()) for z in M['zeilen'].values() if z.get('wer') == n and not any(o is not z and o.get('wer') == n and 0 < o['a'] - z['b'] < .7 for o in M['zeilen'].values())), default=0)
print(f"{os.path.basename(B)}{' (' + alt + ')' if alt else ''}: Lippen zu bei m/b/p {G[1]}/{G[0]} | offen bei Selbstlauten {G[3]}/{G[2]} | Mund gegen Lautstaerke: Versatz {d} ms, Uebereinstimmung {c.max():.2f} (ohne Versatz {c[25]:.2f}) | Restbewegung nach dem Satz {still:.3f}"); schl and print('   nicht zu:', schl[:12])
