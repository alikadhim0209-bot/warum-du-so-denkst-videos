"""Wortzeiten von "Waschanlage" aus den Aufnahmen messen:  python3 film/waschanlage-zeiten.py <ordner mit mp3 und zeiten.json> <waschanlage-zeiten.json>
Erst film/stimmpruefe.py (Lineal, geht immer). Ist das Lautprogramm da (bash film/laute-einrichten.sh), misst es ein zweites Mal: Wo beide mehr als 0,08 s auseinanderliegen, gilt das Lautprogramm,
das ist bei gefluesterten Saetzen und kurzen Woertern genauer. Satzanfang, Satzende und Dauer bleiben vom ersten."""
import importlib, json, os, re, shutil, subprocess, sys, tempfile, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); D, AUS = sys.argv[1:3]; sys.path.insert(0, H); rein = lambda s: re.sub(r'[^a-zäöüß]', '', s.lower()); rolle = lambda k: re.sub(r'\d', '', k)
subprocess.run([sys.executable, H + '/stimmpruefe.py', D, AUS], check=True); MFA = os.environ.get('MFA_ORDNER', '/tmp/mfa')
if not os.path.exists(MFA + '/root/envs/mfa/bin/mfa'): print('ACHTUNG: nur einmal gemessen, Lautprogramm fehlt (bash film/laute-einrichten.sh)'); sys.exit()
A = importlib.import_module('anruf110-stimmen'); Z = json.load(open(AUS, encoding='utf8')); K = tempfile.mkdtemp(); O = K + '-aus'
for k, v in Z.items(): o = f'{K}/{rolle(k)}'; os.makedirs(o, exist_ok=True); sf.write(f'{o}/{k}.wav', np.append(A.lade(f'{D}/{k}.mp3', 16000), np.zeros(1600)), 16000); open(f'{o}/{k}.lab', 'w').write(' '.join(rein(w[0]) for w in v['w']))
A.mfa(K, O); n = 0; N = 0
for k, v in Z.items():
    W = v['w']; G = [e for e in json.load(open(f'{O}/{rolle(k)}/{k}.json'))['tiers']['words']['entries'] if e[2] not in ('', '<eps>')]
    if len(G) != len(W): print(k, 'zweite Messung passt nicht, erste bleibt'); continue
    alt = [list(w) for w in W]; aend = []
    for i in range(1, len(W)):
        N += 1
        if abs(G[i][0] - alt[i][1]) > .08: W[i][1] = G[i][0]; W[i - 1][2] = min(G[i - 1][1], G[i][0]); aend.append(f'{W[i][0]} {alt[i][1]:.2f} -> {G[i][0]:.2f}')
    for i in range(1, len(W)):   # wieder glatt: Woerter folgen aufeinander
        W[i][1] = round(max(W[i][1], W[i - 1][1] + .05), 3); W[i - 1][2] = round(min(max(W[i - 1][2], W[i - 1][1] + .05), W[i][1]), 3)
    W[-1][2] = round(max(W[-1][2], W[-1][1] + .05), 3); n += len(aend)
    if aend: print(f'{k}: ' + ', '.join(aend))
print(f'{N - n} von {N} Wortanfaengen in beiden Messungen gleich (bis 0,08 s), {n} vom Lautprogramm genommen'); json.dump(Z, open(AUS, 'w', encoding='utf8'), ensure_ascii=False, indent=0); [shutil.rmtree(q, ignore_errors=True) for q in (K, O, K + '-mfa')]
