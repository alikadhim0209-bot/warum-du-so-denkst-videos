"""Stimmen von "Die 110 ruft an" in den Film bringen. Vorher einmal: bash film/laute-einrichten.sh
  python3 film/anruf110-stimmen.py zeiten <ordner mit stimme0.mp3 ...>   misst jedes Wort in der Aufnahme -> was-waehlst-du/buecher/anruf110-zeiten.json
  python3 film/anruf110-stimmen.py spuren <ordner> <build>               legt je Sprecher spur_<wer>.wav nach <build>/plan.json
  python3 film/anruf110-stimmen.py pruefe <ordner>                       Text Wort fuer Wort gegen Varianten, Anfang, Ende, Knacken, Pegel
Stille vorn und hinten faellt weg ("ab" = Sekunde, ab der die Datei laeuft). "meine Stimme" (stimme3) reisst nach "auf" ab."""
import json, os, random, re, shutil, subprocess, sys, csv, tempfile, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); BUCH = os.path.join(H, '../../was-waehlst-du/buecher'); ZEIT = os.path.join(BUCH, 'anruf110-zeiten.json'); MFA = os.environ.get('MFA_ORDNER', '/tmp/mfa'); SR = 48000
sys.path.insert(0, BUCH); import anruf110_plan as AP
rein = lambda s: re.sub(r'[^a-zäöüß]', '', s.lower()); db = lambda x: 20*np.log10(np.sqrt(np.mean(np.square(x))) + 1e-9) if len(x) else -180.
def lade(f, sr=SR): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def saetze():
    n = {}; o = {}
    for e in AP.E:
        for w, s, *_ in e[3]: i = n.get(w, 0); n[w] = i + 1; o[f'{w}{i}'] = s
    return o
def worte(k, s):   # so, wie gesprochen wird: (Buchwort, gesprochene Woerter)
    L = [(w, ['eins', 'eins', 'null'] if rein(w) == '' and '110' in w else [rein(w)]) for w in s.split()]
    return L + ([(None, ['meine']), (None, ['stimme'])] if k == 'stimme3' else [])
def mfa(korpus, aus, *x):
    env = {**os.environ, 'PATH': f'{MFA}/root/envs/mfa/bin:' + os.environ['PATH'], 'MFA_ROOT_DIR': korpus + '-mfa', 'CONDA_PREFIX': f'{MFA}/root/envs/mfa'}
    r = subprocess.run(['mfa', 'align', korpus, f'{MFA}/dl/german_mfa.dict', f'{MFA}/dl/german_mfa.zip', aus, '--g2p_model_path', f'{MFA}/dl/g2p.zip', '--output_format', 'json', '--clean', '--quiet', '--beam', '60', '--retry_beam', '400', '-j', '4', *x], env=env, capture_output=True, text=True)
    if r.returncode: sys.exit('MFA: ' + (r.stderr or r.stdout)[-2500:])
def rand(x):   # erster und letzter hoerbarer Moment (35 dB unter der lautesten Stelle)
    q = SR//100; e = np.array([db(x[i:i + q]) for i in range(0, len(x) - q + 1, q)]); i = np.flatnonzero(e > e.max() - 35); return i[0]/100, (i[-1] + 1)/100
def zeiten(D):
    S = saetze(); K = tempfile.mkdtemp(); A = K + '-aus'; fehlt = [k for k in S if not os.path.exists(f'{D}/{k}.mp3')]
    if fehlt: print('Aufnahme fehlt, bleibt geschaetzt:', fehlt)
    S = {k: s for k, s in S.items() if k not in fehlt}
    for k, s in S.items():
        o = f"{K}/{re.sub(r'[0-9]', '', k)}"; os.makedirs(o, exist_ok=True); sf.write(f'{o}/{k}.wav', np.append(lade(f'{D}/{k}.mp3', 16000), np.zeros(1600)), 16000); open(f'{o}/{k}.lab', 'w').write(' '.join(q for _, l in worte(k, s) for q in l))
    mfa(K, A); Z = {}
    for k, s in S.items():
        n = re.sub(r'[0-9]', '', k); G = [e for e in json.load(open(f'{A}/{n}/{k}.json'))['tiers']['words']['entries'] if e[2] not in ('', '<eps>')]; L = worte(k, s); assert len(G) == sum(len(l) for _, l in L), k; x = lade(f'{D}/{k}.mp3'); von, bis = rand(x); ab = max(0, von - .04); w = []; i = 0
        for t, l in L: a, b = G[i][0], G[i + len(l) - 1][1]; i += len(l); t and w.append([t, a - ab, b - ab])
        for j, q in enumerate(w):   # angeschnittene Anfaenge: jedes Wort mindestens 50 ms
            q[1] = max(q[1], 0 if j == 0 else w[j - 1][2]); q[2] = max(q[2], q[1] + .05)
        ende = w[-1][2] + .01 if k == 'stimme3' else max(w[-1][2], min(bis - ab, len(x)/SR - ab)) + .08
        Z[k] = dict(dauer=round(ende, 3), ab=round(ab, 3), w=[[t, round(a, 3), round(b, 3)] for t, a, b in w])
    open(ZEIT, 'w', encoding='utf8').write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in Z.items()) + '\n}\n'); [shutil.rmtree(q, ignore_errors=True) for q in (K, A, K + '-mfa')]; print(f'{len(Z)} Saetze gemessen ->', os.path.normpath(ZEIT))
def spuren(D, B):
    P = json.load(open(B + '/plan.json')); Z = json.load(open(ZEIT, encoding='utf8')); N = int(P['dauer']*SR) + SR; T = {}
    for k, z in P['zeilen'].items():
        x = lade(f'{D}/{k}.mp3')[int(Z[k]['ab']*SR):]; x = x[:int((Z[k]['dauer'] + (.0 if k == 'stimme3' else .25))*SR)].copy(); m = min(len(x), 240); x[:m] *= np.linspace(0, 1, m); x[-m:] *= np.linspace(1, 0, m)   # 5 ms weich, sonst knackt ein harter Anfang
        x *= 10**((-20 - sprech(x))/20); i = int(z['a']*SR); T.setdefault(z['wer'], np.zeros(N))[i:i + len(x)] += x
    for n, t in T.items(): sf.write(f'{B}/spur_{n}.wav', t, SR, subtype='FLOAT')
    print('Spuren:', ', '.join(T))
def sprech(x): q = SR//50; e = np.array([np.mean(x[i:i + q]**2) for i in range(0, len(x) - q, q)]) + 1e-12; return 10*np.log10(e[e > e.max()*.01].mean())   # Pegel nur dort, wo gesprochen wird
def pruefe(D):
    S = saetze(); random.seed(2); K = tempfile.mkdtemp(); A = K + '-aus'; V = sorted({q for k, s in S.items() for _, l in worte(k, s) for q in l} | set('hand wand fenster morgen schnee wasser auch laut viel hund tisch bleibt gestern immer katze blume sollte weiter können brot'.split()))
    for k, s in S.items():
        if not os.path.exists(f'{D}/{k}.mp3'): continue
        W = [q for _, l in worte(k, s) for q in l]; o = f'{K}/{k}'; os.makedirs(o); sf.write(f'{K}-{k}.wav', np.append(lade(f'{D}/{k}.mp3', 16000), np.zeros(1600)), 16000); L = {'ok': W}
        for i, w in enumerate(W): L[f'ohne{i}'] = W[:i] + W[i + 1:] or ['hand']; L[f'statt{i}'] = W[:i] + [random.choice([q for q in V if q not in W and q[0] != w[0] and abs(len(q) - len(w)) < 3])] + W[i + 1:]
        for n, t in L.items(): os.symlink(f'{K}-{k}.wav', f'{o}/{k}_{n}.wav'); open(f'{o}/{k}_{n}.lab', 'w').write(' '.join(t))
    mfa(K, A, '--uses_speaker_adaptation', 'false'); R = {}
    for r in csv.DictReader(open(A + '/alignment_analysis.csv')): k, n = r['file'].split('_'); R.setdefault(k, {})[n] = float(r['overall_log_likelihood'])*float(r['end'])*100
    for k in R:
        x = lade(f'{D}/{k}.mp3'); W = [q for _, l in worte(k, S[k]) for q in l]; F = [f"„{W[int(re.search('[0-9]+', n)[0])]}“ unsicher" for n, v in R[k].items() if n != 'ok' and R[k].get('ok', -1e9) - v < 8]
        if db(x[:480]) > -30: F.append(f'beginnt mitten im Laut ({db(x[:480]):.0f} dB ab Sekunde 0)')
        if db(x[-480:]) > -40: F.append(f'endet mitten im Laut ({db(x[-480:]):.0f} dB)')
        if abs(x).max() > .985: F.append('uebersteuert')
        print(f'{k:11s} Sprechpegel {sprech(x):6.1f} dB  Spitze {20*np.log10(abs(x).max()):5.1f}  {"; ".join(dict.fromkeys(F)) or "gut"}')
    [shutil.rmtree(q, ignore_errors=True) for q in (K, A, K + '-mfa')]
if __name__ == '__main__': dict(zeiten=zeiten, spuren=spuren, pruefe=pruefe)[sys.argv[1]](*sys.argv[2:])
