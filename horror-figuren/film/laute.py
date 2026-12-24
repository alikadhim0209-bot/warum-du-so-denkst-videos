"""Misst jeden einzelnen Laut in der fertigen Stimmspur (Montreal Forced Aligner, deutsches Modell), damit der Mund genau auf der Stimme liegt.
Aufruf: python3 laute.py <build-ordner> [plan.json]   (vorher einmal: bash laute-einrichten.sh)
Liest spur_<sprecher>.wav und plan.json; schreibt je Wort die gemessenen Zeiten a, b und p = [[Laut, a, b], ...] zurueck in plan.json."""
import json, sys, os, subprocess, re, shutil, numpy as np, soundfile as sf
from scipy.signal import resample_poly
MFA = os.environ.get('MFA_ORDNER', '/tmp/mfa'); B = sys.argv[1]; PL = sys.argv[2] if len(sys.argv) > 2 else f'{B}/plan.json'; RAND = .15
rein = lambda s: re.sub(r'[^a-zäöüßéèêàáâA-ZÄÖÜ-]', '', s.replace('…', '')).strip('-').replace('-', '')
# Laute des Modells -> Mundformen aus lippen.js
FORM = {'aː': 'A', 'a': 'a', 'ɐ': '6', 'ə': '@', 'ɛ': 'e', 'ɛː': 'Ä', 'eː': 'E', 'iː': 'I', 'ɪ': 'i', 'oː': 'O', 'ɔ': 'o', 'uː': 'U', 'ʊ': 'u', 'øː': 'Ö', 'œ': 'ö', 'yː': 'Ü', 'ʏ': 'ü', 'aj': 'ai', 'aw': 'au', 'ɔʏ': 'oü',
        'n̩': 'n', 'm̩': 'm', 'l̩': 'l', 'ŋ': 'N', 'ɲ': 'n', 'ʁ': 'r', 'ʃ': 'S', 'ç': 'C', 'x': 'X', 'ts': 'ts', 'tʃ': 'tS', 'pf': 'pf', 'v': 'w', 'z': 's', 'b': 'p', 'pʰ': 'p', 'd': 't', 'tʰ': 't', 'ɡ': 'k', 'kʰ': 'k', 'c': 'k', 'cʰ': 'k', 'ɟ': 'k'}
def lauf(korpus, aus):
    env = {**os.environ, 'PATH': f'{MFA}/root/envs/mfa/bin:' + os.environ['PATH'], 'MFA_ROOT_DIR': os.path.abspath(f'{B}/mfa-daten'), 'CONDA_PREFIX': f'{MFA}/root/envs/mfa'}
    r = subprocess.run(['mfa', 'align', korpus, f'{MFA}/dl/german_mfa.dict', f'{MFA}/dl/german_mfa.zip', aus, '--g2p_model_path', f'{MFA}/dl/g2p.zip', '--output_format', 'json', '--clean', '--quiet', '--beam', '60', '--retry_beam', '400', '-j', os.environ.get('MFA_KERNE', '3'), '-t', korpus + '-t'], env=env, capture_output=True, text=True)
    if r.returncode: sys.exit('MFA: ' + (r.stderr or r.stdout)[-2500:])
def staerke(x, a, b, z):   # Lautstaerke des Lautes gegenueber den lautesten Stellen der Zeile: 1 = voll, 0 = kaum hoerbar
    e = lambda i, j: np.sqrt(np.mean(x[int(i*16000):max(int(j*16000), int(i*16000) + 80)]**2) + 1e-12)
    if '_v' not in z: z['_v'] = float(np.percentile([e(i, i + .03) for i in np.arange(z['a'], z['b'], .02)], 92))
    return round(float(np.clip(1 + 20*np.log10(e(a, b)/z['_v'])/16, 0, 1)), 2)
def main():
    P = json.load(open(PL)); K = os.path.abspath(f'{B}/korpus'); A = os.path.abspath(f'{B}/laute'); [shutil.rmtree(x, ignore_errors=True) for x in (K, A, K + '-t')]; T = {}
    for k, z in P['zeilen'].items():
        if 'w' not in z: continue
        n = z['wer']
        if n not in T: x, sr = sf.read(f'{B}/spur_{n}.wav'); T[n] = (resample_poly(x, 1, 3) if sr == 48000 else x); os.makedirs(f'{K}/{n}')
        x = T[n]; a = max(0, z['a'] - RAND); s = x[int(a*16000):int((z['b'] + RAND)*16000)]; sf.write(f'{K}/{n}/{k}.wav', s/max(1e-6, np.abs(s).max())*.7, 16000); open(f'{K}/{n}/{k}.lab', 'w').write(' '.join(rein(w['t']).lower() for w in z['w'] if rein(w['t'])))
    lauf(K, A); fehlt = []; diff = []
    for k, z in P['zeilen'].items():
        if 'w' not in z: continue
        f = f"{A}/{z['wer']}/{k}.json"; a0 = max(0, z['a'] - RAND); W = [w for w in z['w'] if rein(w['t'])]
        if not os.path.exists(f): fehlt.append(k); continue
        J = json.load(open(f))['tiers']; G = [e for e in J['words']['entries'] if e[2] not in ('', '<eps>')]; L = J['phones']['entries']
        if len(G) != len(W): fehlt.append(f'{k} ({len(G)} statt {len(W)} Woerter)'); continue
        for w, g in zip(W, G):
            p = [(FORM.get(l, l), a, b) for a, b, l in L if a >= g[0] - .001 and b <= g[1] + .001 and l not in ('', 'sil', 'spn')]
            if not p: fehlt.append(f"{k}:{w['t']}"); continue
            w.setdefault('roh', [w['a'], w['b']]); diff.append((abs(g[0] + a0 - w['roh'][0]), abs(g[1] + a0 - w['roh'][1]), k, w['t'])); q = []
            for l, a, b in p:   # Doppellaute und Affrikaten in zwei Mundformen teilen
                if len(l) == 2: m = a + (b - a)*(.55 if l in ('ai', 'au', 'oü') else .4); q += [[l[0], a, m], [l[1], m, b]]
                else: q.append([l, a, b])
            w['p'] = [[l, round(a + a0, 3), round(b + a0, 3), staerke(T[z['wer']], a + a0, b + a0, z)] for l, a, b in q]; w['a'], w['b'] = w['p'][0][1], w['p'][-1][2]
    for z in P['zeilen'].values(): z.pop('_v', None)
    json.dump(P, open(PL, 'w'), ensure_ascii=False); D = np.array([[d[0], d[1]] for d in diff]); print(f"{PL}: {len(D)} Woerter gemessen, ohne Messung: {fehlt or 'keins'}")
    print('  bisherige Abweichung Wortanfang/-ende in ms: Mitte', *(np.median(D, 0)*1000).round(), '| 90%', *(np.percentile(D, 90, axis=0)*1000).round(), '| groesste', *[(d[2], d[3], round(max(d[:2])*1000)) for d in sorted(diff, key=lambda d: -max(d[:2]))[:4]])
main()
