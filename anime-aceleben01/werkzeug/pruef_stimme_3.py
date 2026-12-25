#!/usr/bin/env python3
"""Pruefung Teil 3: Vorlauf/Ausklang je Stueck, weggeschnittene Bereiche der Roh-Aufnahmen, stille Anteile in Woertern,
Bericht gegen zeiten.json. Braucht pruef_stuecke.json (1. Argument = Messordner)."""
import json, os, re, subprocess, sys, wave
import numpy as np
HIER = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(HIER); WURZEL = os.path.dirname(PROJ)
DATEN = os.path.join(WURZEL, 'anime_tusche_plus/code/film/aceleben01/daten'); AUS = sys.argv[1]; R = 48000
def lies_wav(p):
    w = wave.open(p); n = w.getnframes(); b = np.frombuffer(w.readframes(n), dtype=np.uint8).reshape(-1, 3).astype(np.int32)
    v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16); v = np.where(v >= 1 << 23, v - (1 << 24), v); return v / 2 ** 23
def lies_mp3(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', p, '-ac', '1', '-ar', str(R), '-f', 'f64le', '-'], capture_output=True, check=True).stdout, dtype='<f8')
dbf = lambda v: 20 * np.log10(np.maximum(v, 1e-12))
x = lies_wav(os.path.join(PROJ, 'ton/stimme_teil1.wav')); N = len(x)
S = json.load(open(os.path.join(DATEN, 'zeiten.json'), encoding='utf8'))['saetze']
P = json.load(open(os.path.join(AUS, 'pruef_stuecke.json'))); info = P['info']; ss = {int(k): v for k, v in P['satz_stueck'].items()}

def fen(v, f=96):
    n = len(v) // f
    return dbf(np.sqrt(np.mean(v[:n * f].reshape(n, f) ** 2, axis=1)))

print('== Vorlauf und Ausklang je Stueck (2-ms-Fenster, Schwellen -60 und -50 dBFS) ==')
print('Stueck | Vorlauf bis -60 / -50 dB | erstes Wort (zeiten) nach Stueckanfang | Ausklang: nach letztem Fenster ueber -50 / -60 dB bis Stueckende | Satzende (zeiten) vor Stueckende')
for i in info:
    a, b = i['a'], i['b']; d = fen(x[a:b])
    l60 = np.flatnonzero(d > -60); l50 = np.flatnonzero(d > -50)
    nrn = sorted(n for n in ss if ss[n] == i['k'])
    v60, v50 = l60[0] * 96 / R, l50[0] * 96 / R
    a60, a50 = (b - a) / R - (l60[-1] + 1) * 96 / R, (b - a) / R - (l50[-1] + 1) * 96 / R
    w0 = S[nrn[0] - 1]['start'] - a / R; e0 = b / R - S[nrn[-1] - 1]['ende']
    marke = ''
    if a50 < 0.10: marke += ' <-- Ausklang unter 0,10 s'
    if v60 < 0.028 and a > 100: marke += ' <-- Vorlauf unter 0,03 s'
    print('%2d %-7s | %.3f / %.3f | %.3f | %.3f / %.3f | %.3f%s' % (i['k'] + 1, i['rid'], v60, v50, w0, a50, a60, e0, marke))

print('\n== Was wurde aus den Roh-Aufnahmen NICHT uebernommen? (Pegel nach Verstaerkung, 10-ms-Fenster) ==')
roh = {}
for i in info:
    if i['rid'] not in roh:
        roh[i['rid']] = lies_mp3(os.path.join(PROJ, 'ton/roh', i['rid'] + '.mp3'))
for rid, y in roh.items():
    teile = sorted((i['L'], i['L'] + i['b'] - i['a'], abs(i['gain'])) for i in info if i['rid'] == rid)
    g = teile[0][2]
    luecken = []
    p = 0
    for a, b, _ in teile:
        if a > p: luecken.append((p, a))
        p = max(p, b)
    if p < len(y): luecken.append((p, len(y)))
    for a, b in luecken:
        seg = y[max(0, a):b] * g
        if len(seg) < 480: continue
        d = fen(seg, 480)
        j = int(d.argmax())
        print('  %-7s %7.3f-%7.3f s (%.3f s): lautestes 10-ms-Fenster %6.1f dBFS bei %.3f s ; Fenster ueber -50 dB: %d%s' % (
            rid, max(0, a) / R, b / R, (b - max(0, a)) / R, d.max(), (max(0, a) + j * 480) / R, int((d > -50).sum()), '  <-- HOERBARES WEGGESCHNITTEN' if d.max() > -45 else ''))
    ueb = sum(max(0, min(teile[k][1], teile[k + 1][1]) - teile[k + 1][0]) for k in range(len(teile) - 1))
    if ueb: print('  %s: Stuecke ueberlappen in der Roh-Aufnahme um %d Abtastwerte (doppelt verwendet!)' % (rid, ueb))

print('\n== Woerter mit hohem Stille-Anteil im Wortzeitraum (unter -50 dBFS, 2-ms-Fenster) ==')
d2 = fen(x); st = d2 < -50
k = 0
for s in S[:44]:
    for i, w in enumerate(s['woerter']):
        a, b = int(w['s'] * 500), max(int(w['s'] * 500) + 1, int(round(w['e'] * 500)))
        ant = st[a:b].mean()
        if ant > 0.4:
            k += 1
            # stille Strecke am Ende / Anfang?
            seg = st[a:b]
            ende_still = 0
            while ende_still < len(seg) and seg[len(seg) - 1 - ende_still]: ende_still += 1
            anf_still = 0
            while anf_still < len(seg) and seg[anf_still]: anf_still += 1
            print('  Satz %2d Wort %2d/%d "%s" %.3f-%.3f (%.2f s): %.0f %% still ; still am Anfang %.3f s, am Ende %.3f s' % (s['nr'], i + 1, len(s['woerter']), w['w'], w['s'], w['e'], w['e'] - w['s'], ant * 100, anf_still * 0.002, ende_still * 0.002))
print('  Anzahl:', k)
print('\n== Luecken zwischen Woertern im Satz (Ende -> naechster Start) ueber 0,3 s ==')
for s in S[:44]:
    ws = s['woerter']
    for i in range(len(ws) - 1):
        if ws[i + 1]['s'] - ws[i]['e'] > 0.3:
            print('  Satz %d: "%s" -> "%s": %.3f s' % (s['nr'], ws[i]['w'], ws[i + 1]['w'], ws[i + 1]['s'] - ws[i]['e']))
print('\n== Stille Strecken INNERHALB von Saetzen ueber 0,25 s (Ton unter -50 dBFS) ==')
for s in S[:44]:
    a, b = int(s['start'] * 500), int(s['ende'] * 500)
    seg = st[a:b]; run = 0
    for j, v in enumerate(np.append(seg, False)):
        if v: run += 1
        else:
            if run * 0.002 > 0.25:
                t = s['start'] + (j - run) * 0.002
                vor = [w['w'] for w in s['woerter'] if w['s'] <= t + 0.05]
                print('  Satz %d: %.2f s Stille ab %.3f (nach "%s")' % (s['nr'], run * 0.002, t, vor[-1] if vor else '?'))
            run = 0

print('\n== stimme_bericht.md gegen zeiten.json ==')
txt = open(os.path.join(PROJ, 'ton/stimme_bericht.md'), encoding='utf8').read()
ab = 0; nz = 0
for m in re.finditer(r'^\| (\d+) \| ([\d.]+) \| ([\d.]+) \| ([\d.]+) \| (\S+) \| (\S+(?: \S+)?) \| ([\d.]+) \| (.+?) \|$', txt, re.M):
    nr = int(m.group(1)); s = S[nr - 1]; nz += 1
    if abs(float(m.group(2)) - s['start']) > 5e-4 or abs(float(m.group(3)) - s['ende']) > 5e-4 or abs(float(m.group(7)) - (S[nr]['start'] - s['ende'])) > 1.5e-3: ab += 1; print('  Abweichung Satz', nr, m.group(0))
    if info[ss[nr]]['rid'] != m.group(5): ab += 1; print('  Aufnahme anders: Satz', nr, m.group(5), info[ss[nr]]['rid'])
    sp = s.get('sprecher', 'Erzähler')
    if sp != m.group(6): ab += 1; print('  Sprecher anders: Satz', nr, m.group(6), sp)
print('  Zeilen der Satztabelle: %d, Abweichungen: %d' % (nz, ab))
