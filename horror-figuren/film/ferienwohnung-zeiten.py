"""Aufnahmen von "Ferienwohnung" vorbereiten und Wortzeiten messen:  python3 film/ferienwohnung-zeiten.py <ordner mit mp3 und zeiten.json> <ordner fuer fertige stimmen> <ferienwohnung-zeiten.json>
1. Bekannter Schnittfehler der Gratis-Aufnahmen vom 01.01.2027: "Zwei." steckt vorn in du9 statt hinten in du8. Wird nur bei genau diesen Dateien umgehaengt (Pruefsumme), neue Aufnahmen bleiben unberuehrt.
2. Messen mit film/stimmpruefe.py und, wenn da, dem Lautprogramm (bash film/laute-einrichten.sh). Liegen beide mehr als 0,08 s auseinander, gilt das Lautprogramm.
3. Ein Atemzug vor dem ersten Wort zaehlt nicht zum Wort (Mund und Untertitel warten).
4. PAUSEN: So viel Luft braucht das Bild zwischen zwei Saetzen derselben Aufnahme. Ist sie schon da, passiert nichts."""
import hashlib, importlib, json, os, re, shutil, subprocess, sys, tempfile, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); D, FERTIG, AUS = sys.argv[1:4]; sys.path.insert(0, H); from schritte import lade, SR
PAUSEN = {('du8', 0): .85, ('du14', 21): .95}   # hinter dem wievielten Wort: "Eins." | "Zwei."  und  "Da kommt er." | "Schreib"
rein = lambda s: re.sub(r'[^a-zäöüß]', '', s.lower()); rolle = lambda k: re.sub(r'\d', '', k); summe = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:12]
def blende(x, a=.004, b=.02): x = x.copy(); n, m = int(a*SR), int(b*SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def schreibe(f, x): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '256k', f], input=x.astype('f4').tobytes(), check=True)
shutil.rmtree(FERTIG, ignore_errors=True); os.makedirs(FERTIG); ZJ = json.load(open(D + '/zeiten.json', encoding='utf8')); [shutil.copy(f'{D}/{k}.mp3', FERTIG) for k in ZJ]; shutil.copy(D + '/zeiten.json', FERTIG)
if (summe(D + '/du8.mp3'), summe(D + '/du9.mp3')) == ('9520098fe3a2', 'ceec17bb02e2'):
    a, b = lade(D + '/du8.mp3'), lade(D + '/du9.mp3'); n8 = np.concatenate([blende(a), np.zeros(int(.25*SR)), blende(b[:int(.72*SR)])]); n9 = blende(b[int(1.10*SR):], .01); schreibe(FERTIG + '/du8.mp3', n8); schreibe(FERTIG + '/du9.mp3', n9)
    l8 = len(a)/SR; ZJ['du8'] = dict(laenge=len(n8)/SR, woerter=[['Eins.', .06, l8 - .05], ['Zwei.', l8 + .31, l8 + .83]]); v = [[w, max(0, x - 1.10), max(.1, y - 1.10)] for w, x, y in ZJ['du9']['woerter']]
    v = [['Er', .08, .20], ['liest', .20, .58], ['es.', .58, .87], ['Er', 1.20, 1.31], ['schreibt', 1.31, 1.65], ['nicht.', 1.65, 2.03]]; ZJ['du9'] = dict(laenge=len(n9)/SR, woerter=v); json.dump(ZJ, open(FERTIG + '/zeiten.json', 'w', encoding='utf8'), ensure_ascii=False); print('du8/du9: "Zwei." an die richtige Stelle gehaengt')
subprocess.run([sys.executable, H + '/stimmpruefe.py', FERTIG, AUS], check=True); Z = json.load(open(AUS, encoding='utf8')); MFA = os.environ.get('MFA_ORDNER', '/tmp/mfa')
if not os.path.exists(MFA + '/root/envs/mfa/bin/mfa'): print('ACHTUNG: nur einmal gemessen, Lautprogramm fehlt (bash film/laute-einrichten.sh)')
else:
    A = importlib.import_module('anruf110-stimmen'); K = tempfile.mkdtemp(); O = K + '-aus'; n = N = 0
    for k, v in Z.items(): o = f'{K}/{rolle(k)}'; os.makedirs(o, exist_ok=True); sf.write(f'{o}/{k}.wav', np.append(A.lade(f'{FERTIG}/{k}.mp3', 16000), np.zeros(1600)), 16000); open(f'{o}/{k}.lab', 'w').write(' '.join(rein(w[0]) for w in v['w']))
    A.mfa(K, O)
    for k, v in Z.items():
        W = v['w']; f = f'{O}/{rolle(k)}/{k}.json'; G = [e for e in json.load(open(f))['tiers']['words']['entries'] if e[2] not in ('', '<eps>')] if os.path.exists(f) else []
        if len(G) != len(W): print(k, 'zweite Messung passt nicht, erste bleibt'); continue
        aend = []
        for i in range(1, len(W)):
            N += 1
            if abs(G[i][0] - W[i][1]) > .08: aend.append(f'{W[i][0]} {W[i][1]:.2f} -> {G[i][0]:.2f}'); W[i][1] = G[i][0]; W[i - 1][2] = min(G[i - 1][1], G[i][0])
        for i in range(1, len(W)): W[i][1] = round(max(W[i][1], W[i - 1][1] + .05), 3); W[i - 1][2] = round(min(max(W[i - 1][2], W[i - 1][1] + .05), W[i][1]), 3)
        W[-1][2] = round(max(W[-1][2], W[-1][1] + .05), 3); n += len(aend)
        if aend: print(f'{k}: ' + ', '.join(aend))
    print(f'{N - n} von {N} Wortanfaengen in beiden Messungen gleich (bis 0,08 s), {n} vom Lautprogramm genommen'); [shutil.rmtree(q, ignore_errors=True) for q in (K, O, K + '-mfa')]
for k, v in Z.items():
    x = lade(f'{FERTIG}/{k}.mp3'); W = v['w']; s = int(.02*SR); L = np.array([np.sqrt((x[i:i + s]**2).mean()) for i in range(0, len(x) - s, s)]); L = 20*np.log10(L/L.max() + 1e-6); a, b = int(W[0][1]/.02), int(W[0][2]/.02); i = a; still = 0
    while i < b:   # Luecke ab 0,10 s mitten im ersten Wort: davor war Atem
        still = still + 1 if L[i] < -22 else 0
        if still >= 5 and i + 1 < len(L) and L[i + 1] >= -22 and (b - i)*.02 > .12: print(f'{k}: Atem vor dem ersten Wort, „{W[0][0]}“ beginnt bei {(i + 1)*.02:.2f} statt {W[0][1]:.2f}'); W[0][1] = round((i + 1)*.02, 3); break
        i += 1
    for (kk, i), soll in PAUSEN.items():
        if kk != k or W[i + 1][1] - W[i][2] >= soll: continue
        d = soll - (W[i + 1][1] - W[i][2]); m = W[i + 1][1] - min(.06, (W[i + 1][1] - W[i][2])/2); q = int(m*SR); x = np.concatenate([blende(x[:q], .001, .03), np.zeros(int(d*SR)), blende(x[q:], .02, .001)]); schreibe(f'{FERTIG}/{k}.mp3', x); v['dauer'] = round(v['dauer'] + d, 3)
        for w in W[i + 1:]: w[1] = round(w[1] + d, 3); w[2] = round(w[2] + d, 3)
        print(f'{k}: {d:.2f} s Luft hinter „{W[i][0]}“')
json.dump(Z, open(AUS, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
