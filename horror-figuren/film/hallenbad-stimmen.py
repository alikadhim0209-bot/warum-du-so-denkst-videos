"""Stimmen von "Licht aus im Hallenbad" in den Film bringen. Vorher einmal: bash film/laute-einrichten.sh
  python3 film/hallenbad-stimmen.py zeiten <ordner mit du0.mp3 ...>     misst jedes Wort -> was-waehlst-du/buecher/hallenbad-zeiten.json
  python3 film/hallenbad-stimmen.py spuren <ordner> <build>             legt spur_<wer>.wav nach <build>/plan.json (fuer laute.py und lippenpruefe.py)
Zwei unabhaengige Messungen: stimmpruefe.py (Anfang, Ende, Text, Auffaelliges) und der Laut-Messer (genaue Wortgrenzen). Wo sie mehr als 0,15 s auseinander liegen, steht es da."""
import json, os, re, shutil, subprocess, sys, tempfile, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); BUCH = os.path.join(H, '../../was-waehlst-du/buecher'); ZEIT = os.path.join(BUCH, 'hallenbad-zeiten.json'); MFA = os.environ.get('MFA_ORDNER', '/tmp/mfa')
rein = lambda s: re.sub(r'[^a-zäöüß]', '', s.lower())
def lade(f, sr): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def zeiten(D):
    K = tempfile.mkdtemp(); A = K + '-aus'; z = K + '.json'; r = subprocess.run([sys.executable, H + '/stimmpruefe.py', D, z], capture_output=True, text=True, check=True); print(r.stdout.rsplit('geschrieben', 1)[0]); Z = json.load(open(z))
    for k, v in Z.items(): o = f"{K}/{re.sub('[0-9]', '', k)}"; os.makedirs(o, exist_ok=True); sf.write(f'{o}/{k}.wav', np.append(lade(f'{D}/{k}.mp3', 16000), np.zeros(1600)), 16000); open(f'{o}/{k}.lab', 'w').write(' '.join(rein(w[0]) for w in v['w']))
    env = {**os.environ, 'PATH': f'{MFA}/root/envs/mfa/bin:' + os.environ['PATH'], 'MFA_ROOT_DIR': K + '-mfa', 'CONDA_PREFIX': f'{MFA}/root/envs/mfa'}
    r = subprocess.run(['mfa', 'align', K, f'{MFA}/dl/german_mfa.dict', f'{MFA}/dl/german_mfa.zip', A, '--g2p_model_path', f'{MFA}/dl/g2p.zip', '--output_format', 'json', '--clean', '--quiet', '--beam', '60', '--retry_beam', '400', '-j', '4'], env=env, capture_output=True, text=True)
    if r.returncode: sys.exit('Laut-Messer: ' + (r.stderr or r.stdout)[-2000:])
    for k, v in Z.items():
        G = [e for e in json.load(open(f"{A}/{re.sub('[0-9]', '', k)}/{k}.json"))['tiers']['words']['entries'] if e[2] not in ('', '<eps>')]; assert len(G) == len(v['w']), k
        ab = [f'{w[0]} {abs(w[1] - g[0]):.2f}' for w, g in zip(v['w'], G) if abs(w[1] - g[0]) > .15]; n = []
        for i, (w, g) in enumerate(zip(v['w'], G)): a = max(g[0], n[-1][2] if n else 0); n.append([w[0], round(a, 3), round(min(max(g[1], a + .05), v['dauer']), 3)])
        v['w'] = n; print(f'{k:8} ' + ' '.join(f'{w} {a:.2f}-{b:.2f}' for w, a, b in n) + (f"   | Messungen uneins: {', '.join(ab)}" if ab else ''))
    open(ZEIT, 'w', encoding='utf8').write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in Z.items()) + '\n}\n'); [shutil.rmtree(q, ignore_errors=True) for q in (K, A, K + '-mfa')]; os.remove(z); print(len(Z), 'Saetze gemessen')
def spuren(D, B):
    P = json.load(open(B + '/plan.json')); Z = json.load(open(ZEIT)); S = {}
    for k, z in P['zeilen'].items():
        x = lade(f'{D}/{k}.mp3', 48000)[:int(Z[k]['dauer']*48000)]; y = S.setdefault(z['wer'], np.zeros(int(P['dauer']*48000) + 48000)); i = int(round(z['a']*48000)); y[i:i + len(x)] += x*.2/max(1e-6, np.sqrt((x**2).mean()))*.5
    for w, y in S.items(): sf.write(f'{B}/spur_{w}.wav', np.clip(y, -1, 1), 48000)
if __name__ == '__main__': dict(zeiten=zeiten, spuren=spuren)[sys.argv[1]](*sys.argv[2:])
