"""Takt und Ton des Sketches "geraeusche" in einem Schritt.   cd ton && python3 geraeusche_ton.py
1. setzt alle Zeiten aus der Stimme: Bild 1 endet fruehestens 0,9 s nach dem letzten Wort, alles danach rutscht gleich weit mit (../src/geraeusche.takt.json, zeit.json, de.json, keine Untertitel)
2. legt die acht Geraeusche aus geraeusche_klaenge/<dateiname> bildgenau auf die Bewegung (der hoerbare Einsatz wird in der Datei gesucht) und mischt auf -14 LUFS
NEUES GERAEUSCH: nur die Datei mit demselben Namen in geraeusche_klaenge/ austauschen und dieses Skript neu starten. Die Dateien liegen nie im oeffentlichen Repo."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER); SRC = HIER + '/../src/'; KL = HIER + '/geraeusche_klaenge/'
from mischen import mische, messen, bild, stumm, lin, SR, N, uniform_filter1d, begrenzer
import mischen
K = 'geraeusche'; T = json.load(open(SRC + K + '.text.json')); AKTE = T['akte']; ZP = [SRC + K + '.zeit.json', SRC + K + '.de.json']
# ---------- 1. Takt ----------
Z = json.load(open(ZP[0])); wort = max(w['e'] for w in Z['woerter']); c1 = max(AKTE[0]['bis'], round((wort + .9) * 30) / 30); ab = c1 - AKTE[0]['bis']
schnitte = [0.0] + [round(a['von'] + ab, 4) for a in AKTE[1:]]; dauer = round(AKTE[-1]['bis'] + ab, 4)
# Sekunden nach dem Schnitt, in denen die Bewegung ihren Ausschlag hat (Bild 1: gleich nach dem Satz)
NACH = [max(wort + .1, c1 - .85), .70, .20, 0.0, .20, .25, .50, .28]; er = [round(round((s + n) * 30) / 30, 4) for s, n in zip(schnitte, NACH)]
json.dump(dict(dauer=dauer, schnitte=schnitte, ereignis=er, dateien=[a['dateiname'] for a in AKTE]), open(SRC + K + '.takt.json', 'w'), indent=1)
Z['dauer'] = dauer; json.dump(Z, open(ZP[0], 'w'), ensure_ascii=False, indent=1); json.dump({'dauer': dauer, 'anker': [[0, 0], [dauer, dauer]]}, open(ZP[1], 'w'))
for n in ('.untertitel.json', '.de.untertitel.json'): open(SRC + K + n, 'w').write('[]')
# ---------- 2. Mischung ----------
p = next(q for q in (f'{HIER}/{K}.de.stimme.wav', f'{SRC}{K}.de.stimme.wav', f'{HIER}/{K}.stimme.wav') if os.path.exists(q)); s, r = sf.read(p); s = s if s.ndim == 1 else s.mean(1)
if r != SR: s = mischen.resample_poly(s, SR, r)
s = s[:N(wort + .35)]; s[-N(.03):] *= np.linspace(1, 0, N(.03)); s = np.concatenate([s, np.zeros(max(0, N(dauer) - len(s)))])[:N(dauer)]
def lade(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(b, 'f4').reshape(-1, 2).astype(float)
def einsatz(x, art):
    h = np.sqrt(uniform_filter1d((x ** 2).sum(1), N(.008)) + 1e-12); d = 20 * np.log10(h)
    return int(np.argmax(uniform_filter1d((x ** 2).sum(1), N(.03)))) if art == 'spitze' else int(np.argmax(d > d.max() - 9))  # Einsatz = erste Stelle nahe der Spitze
# Lautheit der acht Hauptgeraeusche (LUFS des lautesten Stuecks vor dem Angleichen) und wie sie angelegt werden
PEGEL = [-15, -12, -9, -15, -11, -12, -8, -11]; ART = ['anfang', 'anfang', 'anfang', 'start', 'anfang', 'anfang', 'spitze', 'anfang']; haupt = np.zeros((N(dauer), 2)); fehlt = []; grenzen = schnitte + [dauer]; liste = []
for i, a in enumerate(AKTE):
    f = KL + a['dateiname']
    if not os.path.exists(f): fehlt.append(a['dateiname']); continue
    x = lade(f); e = 0 if ART[i] == 'start' else einsatz(x, ART[i]); pegel = mischen.huelle(x, 120).max(); x = x * lin(PEGEL[i] - pegel); j = N(er[i]) - e
    if j < N(grenzen[i]): x = x[N(grenzen[i]) - j:]; j = N(grenzen[i])
    bis = N(grenzen[i + 1] + (.12 if i < 7 else 0)); x = x[:max(0, bis - j)].copy(); k = min(len(x), N(.14)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; x[:N(.002)] *= np.linspace(0, 1, N(.002))[:, None]; x = x[:len(haupt) - j]; haupt[j:j + len(x)] += x; liste.append((er[i], len(x) / SR))
# leise Handlungsgeraeusche aus der Sammlung, an dieselben Zeiten gehaengt
S, E = schnitte, er; la = dauer - .27; L = [dict(name=n, t=t, laut=l, **o) for n, t, l, o in [
    ('stoff', .05, -15, {}), ('klick', .27, -14, {}), ('stoff', .42, -14, {}), ('stoff', E[0] + .05, -13, {}), ('stoff', S[1] + .05, -13, {}), ('stoff', E[1] + .5, -12, {}), ('klappern', E[2] + .06, -12, {}), ('stoff', E[2] + .1, -13, {}),
    ('wusch', E[4] + .34, -12, {}), ('dumpf', E[4] + .24 + .642, -10, {}), ('tippen', S[5], -15, dict(dauer=.25)), ('stoff', E[5] + .05, -13, {}), ('kratzen', E[5] + .5, -14, {}), ('wusch', E[6] - .1, -7, {}), ('wusch', E[7] + .02, -14, {}), ('konfetti', E[7] + .03, -11, {}), ('wusch', la - .1, -13, {}), ('dumpf', la, -6, {})]]
NAMEN = dict(stoff='rascheln', klick='klick', klappern='holzklotz', wusch='wusch', dumpf='aufprall', tippen='klick', kratzen='malen', konfetti='papier', bett='klangteppich'); L = [dict(E_, name=NAMEN[E_['name']], **({'optionen': dict(art='dumpf')} if E_['name'] == 'dumpf' else {})) for E_ in L if NAMEN.get(E_['name'])]
L.append(dict(name=NAMEN['bett'], optionen=dict(art='verspielt'), von=0, bis='ende', laut=-21, ein=.02, aus=.02))
y, I = mische(s, L, Z['woerter']); v = lin(-14.0 - stumm(y)) * 0.8 * y
duck = np.ones(len(v)); m = uniform_filter1d((haupt ** 2).sum(1), N(.05)); duck -= .55 * np.clip(uniform_filter1d((m > 1e-4).astype(float), N(.12)), 0, 1); stimmzeit = np.arange(len(v)) < N(wort); duck[stimmzeit] = 1
m = v * duck[:, None] + haupt * lin(-3.5); g = 0.
for _ in range(7): y = begrenzer(m * lin(g)); g += (-14.0 - stumm(y)) * .9
y[:N(.002)] *= np.linspace(0, 1, N(.002))[:, None]; y[-N(.01):] *= np.linspace(1, 0, N(.01))[:, None]
z = f'{HIER}/{K}.de.mix.wav'; sf.write(z, y, SR, subtype='PCM_24'); i, lra, tp = messen(z)
print(f'{dauer:.2f} s | {i:.1f} LUFS, LRA {lra:.1f}, Spitze {tp:.1f} dBTP | fehlende Geraeusche: {", ".join(fehlt) or "keine"}'); print('Schnitte', schnitte, '\nEreignisse', er)
for n, t in zip([a['dateiname'] for a in AKTE], er): # Probe: lauter Einsatz im fertigen Mix neben der Bewegung?
    w = np.sqrt(uniform_filter1d((y ** 2).sum(1), N(.006))); a = max(0, N(t - .12)); q = w[a:N(t + .2)]; d = np.diff(20 * np.log10(q[::N(.005)] + 1e-5), prepend=-50); print(f'  {n:22s} Bewegung {t:6.3f}  steilster Anstieg {t - .12 + np.argmax(d[1:]) * .005 + .005:6.3f}')
