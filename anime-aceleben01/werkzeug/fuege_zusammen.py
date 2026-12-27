#!/usr/bin/env python3
"""Fügt die gerenderten Stücke bildgenau zu den drei Teilen und zum langen Film zusammen.
Aufruf (aus anime_tusche_plus/code):  python3 ../../anime-aceleben01/werkzeug/fuege_zusammen.py 1|2|3|lang <ziel.mp4> [ton.wav] [schild-ordner]
         … fuege_zusammen.py liste | bash render/schlange.sh film/aceleben01   (rendert alle neuen Stücke)
schild-ordner: Bildfolgen aus baue_teil_schild.mjs („Teil 1/3“ in den ersten 3 Sekunden, nur für 1|2|3).
Jedes Stück: (Datei, erstes Filmbild der Datei, benutzt von, benutzt bis einschließlich) – alles in Filmbildern."""
import subprocess, sys
V = 'ausgabe/aceleben01/'
# Teil 1: Szenen ohne Änderung kommen aus v1, der Rest ist neu gerendert (v2: Blut, Haltungen, Gesichter).
A1 = [('v1/teil1/k0', 0, 0, 1104), ('v1/teil1/k1', 1105, 1105, 1399), ('v1/teil1/r1a', 1400, 1400, 1804), ('v1/teil1/r1b', 1805, 1805, 2209),
      ('v1/teil1/k2', 2210, 2210, 3314), ('v1/teil1/k3', 3315, 3315, 3517), ('v1/teil1/r3a', 3518, 3518, 3968), ('v1/teil1/r3b', 3969, 3969, 4419)]
N1 = [(0, 409), (410, 819), (1940, 2329), (2330, 2719), (2720, 3109), (3215, 3545), (3850, 4134), (4135, 4419)]
G2 = [4420 + 4267 * i // 10 for i in range(11)]
T2 = [(f'v2/t2_{i}', G2[i], G2[i], G2[i + 1] - 1) for i in range(10)]
G3 = [8687 + 4249 * i // 10 for i in range(11)]
T3 = [(f'v2/t3_{i}', G3[i], G3[i], G3[i + 1] - 1) for i in range(10)]


# Bilder, in denen die Kamera direkt nach einem Schnitt ein Bild lang zuckt (finde_zucker.py): sie zeigen das nächste Bild.
ZUCKER = [1104, 3064, 3178, 4328, 4363, 5031, 6882, 11929]


def ohne_zucker(liste):
    """(Datei, Dateianfang, von, bis, klon): klon = 1 heißt, vor dem Stück steht sein erstes Bild noch einmal."""
    aus, klon = [], 0
    for f, e, x, y in liste:
        for n in [n for n in ZUCKER if x <= n <= y]:
            if n > x: aus.append((f, e, x, n - 1, klon)); klon = 0
            assert not klon, ('zwei Zucker direkt nacheinander', n)
            x, klon = n + 1, 1
        if x <= y: aus.append((f, e, x, y, klon)); klon = 0
    return aus


def ersetze(liste, datei, erstes, a, b):
    """Bilder a…b der Liste durch die aus datei ersetzen."""
    neu = []
    for f, e, x, y in liste:
        if y < a or x > b: neu.append((f, e, x, y)); continue
        if x < a: neu.append((f, e, x, a - 1))
        if x <= a <= y: neu.append((datei, erstes, a, b))      # reicht das neue Stück über mehrere alte, nur einmal einsetzen
        if y > b: neu.append((f, e, b + 1, y))
    return neu


T1 = A1
for i, (a, b) in enumerate(N1): T1 = ersetze(T1, f'v2/t1_{i}', a, a, b)
# v3: echte Physik (Würfe, Fall, Landung), weicher Rauch, sinkende Asche, Sabo am Grab. Nur diese Bilder sind neu gerendert.
N3 = [(z.split()[0].split('aceleben01/')[1], int(z.split()[1]), int(z.split()[2]), z.split()[3]) for z in '''
ausgabe/aceleben01/v3/p1 2300 2557 o=nur:A,B,C
ausgabe/aceleben01/v3/p2 2558 2815 o=nur:A,B,C
ausgabe/aceleben01/v3/p3 3078 3309 o=nur:A,B,C
ausgabe/aceleben01/v3/p4 3310 3542 o=nur:A,B,C
ausgabe/aceleben01/v3/h0 10285 10650 o=nur:G,H,I
ausgabe/aceleben01/v3/h1 10651 11016 o=nur:G,H,I
ausgabe/aceleben01/v3/h2 11017 11382 o=nur:G,H,I
ausgabe/aceleben01/v3/h3 11383 11748 o=nur:G,H,I
ausgabe/aceleben01/v3/h4 11749 12114 o=nur:G,H,I
ausgabe/aceleben01/v3/h5 12115 12480 o=nur:G,H,I
ausgabe/aceleben01/v3/i6 12610 12790 o=nur:G,H,I
ausgabe/aceleben01/v3/e1 6080 6215 o=nur:D,E,F
ausgabe/aceleben01/v3/d4 5490 5600 o=nur:D,E,F
ausgabe/aceleben01/v3/f4 8398 8475 o=nur:D,E,F
ausgabe/aceleben01/v3/p0 1235 1296 o=nur:A,B,C
'''.strip().splitlines()]


def mit_v3(liste):
    for f, a, b, _ in N3:
        if any(x <= b and y >= a for _, _, x, y in liste): liste = ersetze(liste, f, a, a + (f == 'v3/p3'), b)   # p3: das erste Bild zuckt (Kamera kennt das Bild davor nicht)
    return liste


T1, T2, T3 = mit_v3(T1), mit_v3(T2), mit_v3(T3)
LANG = ersetze(ersetze(T1 + T2 + T3, 'v2/u1', 4400, 4407, 4431), 'v2/u2', 8642, 8674, 8699)
if sys.argv[1] == 'liste':            # Renderliste für render/schlange.sh
    for i, (a, b) in enumerate(N1): print(f'{V}v2/t1_{i} {a} {b} o=nur:A,B,C')
    for f, a, _, b in T2: print(f'{V}{f} {a} {b} o=nur:D,E,F')
    for f, a, _, b in T3: print(f'{V}{f} {a} {b} o=nur:G,H,I')
    for f, a, b, o in N3: print(f'{V}{f} {a} {b} {o}')
    print(f'{V}v2/u1 4400 4440 o=nur:C,D'); print(f'{V}v2/u2 8642 8705 o=nur:F,G'); sys.exit()
wahl, ziel = sys.argv[1], sys.argv[2]
ton = sys.argv[3] if len(sys.argv) > 3 else None
L = {'1': T1, '2': T2, '3': T3, 'lang': LANG}[wahl]
for (f, e, x, y), n in zip(L, L[1:]): assert n[2] == y + 1, (f, y, n)
L = ohne_zucker(L)
cmd, fk = ['ffmpeg', '-v', 'error', '-n'], ''
for i, (f, e, x, y, klon) in enumerate(L):
    cmd += ['-i', V + f + '.mp4']
    fk += f'[{i}:v]trim=start_frame={x - e}:end_frame={y - e + 1},setpts=PTS-STARTPTS' + (',tpad=start=1:start_mode=clone' if klon else '') + f'[v{i}];'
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
soll = L[-1][3] - L[0][2] + L[0][4] + 1
ist = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', ziel]).split(b',')[0])
print(ziel, 'Bilder', ist, 'Soll', soll, 'OK' if ist == soll else 'FEHLER')
sys.exit(ist != soll)
