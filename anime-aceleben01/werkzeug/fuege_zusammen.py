#!/usr/bin/env python3
"""Fügt die gerenderten Stücke bildgenau zu den drei Teilen und zum langen Film zusammen.
Aufruf (aus anime_tusche_plus/code):  python3 ../../anime-aceleben01/werkzeug/fuege_zusammen.py 1|2|3|lang <ziel.mp4> [ton.wav] [schild-ordner]
schild-ordner: Bildfolgen aus baue_teil_schild.mjs („Teil 1/3“ in den ersten 3 Sekunden, nur für 1|2|3).
Jedes Stück: (Datei, erstes Filmbild der Datei, benutzt von, benutzt bis einschließlich) – alles in Filmbildern."""
import subprocess, sys
V = 'ausgabe/aceleben01/v1/'
T1 = [('teil1/a0', 0, 0, 409), ('naht/t1', 405, 410, 435), ('teil1/a1', 410, 436, 819), ('teil1/k0', 0, 820, 1104), ('teil1/k1', 1105, 1105, 1399),
      ('teil1/r1a', 1400, 1400, 1804), ('teil1/r1b', 1805, 1805, 2209), ('teil1/k2', 2210, 2210, 3314), ('teil1/k3', 3315, 3315, 3517),
      ('teil1/r3a', 3518, 3518, 3968), ('teil1/r3b', 3969, 3969, 4419)]
G2 = [4420 + 4267 * i // 6 for i in range(7)]
T2 = [(f'teil2/s{i}', G2[i], G2[i], G2[i + 1] - 1) for i in range(6)]
G3 = [8687 + 4249 * i // 8 for i in range(9)]
T3 = [(f'teil3/s{i}', G3[i], G3[i], G3[i + 1] - 1) for i in range(8)]


def ersetze(liste, datei, erstes, a, b):
    """Bilder a…b der Liste durch die aus datei ersetzen."""
    neu = []
    for f, e, x, y in liste:
        if y < a or x > b: neu.append((f, e, x, y)); continue
        if x < a: neu.append((f, e, x, a - 1))
        if x <= a <= y: neu.append((datei, erstes, a, b))      # reicht das neue Stück über mehrere alte, nur einmal einsetzen
        if y > b: neu.append((f, e, b + 1, y))
    return neu


# Untertitel, die auf einem Gesicht lagen (utGruppe in sz_C06, sz_I03, sz_I06)
T1 = ersetze(T1, 'naht/c6', 4352, 4356, 4419)
T2 = ersetze(T2, 'naht/t2', 5837, 5842, 5850)
T3 = ersetze(T3, 'naht/t3', 9744, 9749, 9756)
T3 = ersetze(ersetze(T3, 'naht/i3', 11958, 11960, 11979), 'naht/i6', 12700, 12709, 12776)
# Zwei fast stehende Einstellungen mit mehr Bewegung (keine Standbilder)
T1 = ersetze(T1, 'naht/a2', 570, 574, 631)
T2 = ersetze(T2, 'naht/f2', 7828, 7832, 7903)
LANG = ersetze(ersetze(T1 + T2 + T3, 'lang/u1c', 4400, 4407, 4431), 'lang/u2', 8642, 8674, 8699)
wahl, ziel = sys.argv[1], sys.argv[2]
ton = sys.argv[3] if len(sys.argv) > 3 else None
L = {'1': T1, '2': T2, '3': T3, 'lang': LANG}[wahl]
for (f, e, x, y), n in zip(L, L[1:]): assert n[2] == y + 1, (f, y, n)
cmd, fk = ['ffmpeg', '-v', 'error', '-n'], ''
for i, (f, e, x, y) in enumerate(L):
    cmd += ['-i', V + f + '.mp4']
    fk += f'[{i}:v]trim=start_frame={x - e}:end_frame={y - e + 1},setpts=PTS-STARTPTS[v{i}];'
schild = sys.argv[4] if len(sys.argv) > 4 and wahl in '123' else None
fk += ''.join(f'[v{i}]' for i in range(len(L))) + f'concat=n={len(L)}:v=1:a=0[r]'
# Bild 4420 liegt 1,7 ms vor Satz 45: ohne den Übergang ist da noch keine Szene geladen (leeres Papier). Teil 2 zeigt dafür Bild 4421.
fk += ';[r]select=gte(n\\,1),tpad=start=1:start_mode=clone,setpts=N/30/TB[r2]' if wahl == '2' else ';[r]null[r2]'
if ton: cmd += ['-i', ton]
if schild: cmd += ['-framerate', '30', '-i', f'{schild}/t{wahl}/%03d.png']; fk += f';[r2][{len(L) + bool(ton)}:v]overlay=eof_action=pass[v]'
else: fk += ';[r2]null[v]'
cmd += ['-filter_complex', fk, '-map', '[v]']
if ton: cmd += ['-map', f'{len(L)}:a', '-af', 'alimiter=limit=0.84:level=false', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000']
cmd += ['-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-maxrate', '12M', '-bufsize', '24M', '-r', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ziel]
subprocess.run(cmd, check=True)
soll = L[-1][3] - L[0][2] + 1
ist = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', ziel]).split(b',')[0])
print(ziel, 'Bilder', ist, 'Soll', soll, 'OK' if ist == soll else 'FEHLER')
sys.exit(ist != soll)
