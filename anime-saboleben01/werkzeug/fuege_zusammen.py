#!/usr/bin/env python3
"""Fügt die gerenderten Stücke bildgenau zu den drei Teilen und zum langen Film zusammen.
Aufruf (aus anime_tusche_plus/code): python3 ../../anime-saboleben01/werkzeug/fuege_zusammen.py 1|2|3|lang <ziel.mp4> [ton.wav] [schild-ordner]
         … fuege_zusammen.py naht   vergleicht an jeder geretteten Naht dasselbe Filmbild aus beiden Stücken
Stück: (Datei, erstes Filmbild der Datei, benutzt von, benutzt bis einschließlich)."""
import subprocess, sys, re, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
V = 'ausgabe/saboleben01/'
SCHNITT = [int(x) for x in re.search(r'SCHNITT=\((\d+),(\d+)\)', (pathlib.Path(__file__).parent / 'mische.py').read_text()).groups()]
ENDE = 10986
GRUND = [('v1/p01', 0, 0, 684), ('v1/p02', 685, 685, 1600), ('v1/p03', 1601, 1601, 2551), ('v1/p04', 2552, 2552, 3400), ('v1/p05', 3401, 3401, 4232),
         ('v1r/p06', 4233, 4233, 5236), ('v2/r6', 5233, 5237, 5325), ('v1r/p07', 5326, 5326, 6314), ('v2/r7', 6311, 6315, 6405),
         ('v1r/p08', 6406, 6406, 6699), ('v2/r8', 6696, 6700, 7100), ('v1r/p09', 7101, 7101, 7488), ('v2/r9', 7485, 7489, 7778),
         ('v2/p10a', 7779, 7779, 8400), ('v2/p10b', 8401, 8401, 9010), ('v2/p11a', 9011, 9011, 9350), ('v2/p11b', 9351, 9351, 9700),
         ('v2/p12a', 9701, 9701, 10030), ('v2/p12b', 10031, 10031, 10369), ('v2/p13a', 10370, 10370, 10680), ('v2/p13b', 10681, 10681, 10986)]
# Verbesserungen: (Datei, erstes Bild, letztes Bild). Das erste Bild jedes Stücks (meist) kennt die Kamera davor nicht: es beginnt 1 Bild später.
NEU = [('v2/n2', 2899, 2992), ('v2/n3', 3391, 3443), ('v3/n1', 1029, 1089), ('v3/n4', 2026, 2130), ('v3/n5', 6250, 6350), ('v3/n6', 6463, 6530), ('v3/n7', 7134, 7198),
       ('v3/r6', 5233, 5300), ('v3/g1a', 8800, 8904), ('v3/g1b', 8904, 9010), ('v3/i1', 10776, 10850), ('v3/m1', 2012, 2030), ('v3/m2', 6229, 6254), ('v3/m3', 6442, 6466)]
# Zweite Fassung: (datei, erstes Bild der Datei, letztes Bild, erstes verwendetes Bild = genau am Schnitt)
NEU2 = [('v4/a1', 78, 144, 81), ('v4/b1', 1000, 1029, 1003), ('v4/b3', 2225, 2280, 2226), ('v4/c1', 3316, 3362, 3319), ('v4/f1', 6911, 6958, 6914), ('v4/g1', 8362, 8436, 8365),
        ('v4/h1', 9490, 9632, 9491), ('v4/h2', 9763, 9966, 9766), ('v4/h3', 10082, 10129, 10085), ('v4/h4', 10196, 10257, 10199), ('v4/i1', 10463, 10514, 10466), ('v4/i2', 10907, 10986, 10908)]
# Bilder direkt nach einem Schnitt, in denen die Kamera ein Bild lang zuckt (finde_zucker.py) oder noch die alte Haltung steht: sie zeigen das nächste Bild.
ZUCKER = [2899, 3391, 5665, 6721, 10910]


def ersetze(liste, datei, erstes, a, b):
    neu = []
    for f, e, x, y in liste:
        if y < a or x > b: neu.append((f, e, x, y)); continue
        if x < a: neu.append((f, e, x, a - 1))
        if x <= a <= y: neu.append((datei, erstes, a, b))
        if y > b: neu.append((f, e, b + 1, y))
    return neu


def ohne_zucker(liste):
    aus, klon = [], 0
    for f, e, x, y in liste:
        for n in [n for n in ZUCKER if x <= n <= y]:
            if n > x: aus.append((f, e, x, n - 1, klon)); klon = 0
            assert not klon, ('zwei Zucker direkt nacheinander', n)
            x, klon = n + 1, 1
        if x <= y: aus.append((f, e, x, y, klon)); klon = 0
    return aus


def bild(f, n):
    return subprocess.run(['ffmpeg', '-v', 'error', '-i', V + f + '.mp4', '-vf', f'select=eq(n\\,{n}),scale=270:480', '-frames:v', '1', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout


wahl = sys.argv[1]
if wahl == 'naht':                    # passt die gerettete Datei bildgenau? und passen die Verbesserungen am Rand?
    import numpy as np
    for (f, e, x, y), (g, h, u, w) in [(GRUND[i], GRUND[i + 1]) for i in (5, 7, 9, 11)]:
        a = np.frombuffer(bild(f, y - e), np.uint8).astype(int)
        print(f, '|', g, 'Bild', y, *[f'{d:+d}:{np.abs(a - np.frombuffer(bild(g, y - h + d), np.uint8)).mean():.2f}' for d in (-1, 0, 1)])
    sys.exit()
ziel = sys.argv[2]; ton = sys.argv[3] if len(sys.argv) > 3 else None
L = GRUND
for f, a, b in NEU: L = ersetze(L, f, a, a + 1, b)
for f, e, b, a in NEU2: L = ersetze(L, f, e, a, b)
g = [0, *SCHNITT, ENDE + 1]
von, bis = (0, ENDE) if wahl == 'lang' else (g[int(wahl) - 1], g[int(wahl)] - 1)
L = [(f, e, max(x, von), min(y, bis)) for f, e, x, y in L if x <= bis and y >= von]
for (f, e, x, y), n in zip(L, L[1:]): assert n[2] == y + 1, (f, y, n)
L = ohne_zucker(L)
cmd, fk = ['ffmpeg', '-v', 'error', '-n'], ''
for i, (f, e, x, y, klon) in enumerate(L):
    cmd += ['-i', V + f + '.mp4']
    fk += f'[{i}:v]trim=start_frame={x - e}:end_frame={y - e + 1},setpts=PTS-STARTPTS' + (',tpad=start=1:start_mode=clone' if klon else '') + f'[v{i}];'
schild = sys.argv[4] if len(sys.argv) > 4 and wahl in '123' else None
fk += ''.join(f'[v{i}]' for i in range(len(L))) + f'concat=n={len(L)}:v=1:a=0[r]'
if ton: cmd += ['-i', ton]
if schild: cmd += ['-framerate', '30', '-i', f'{schild}/t{wahl}/%03d.png']; fk += f';[r][{len(L) + bool(ton)}:v]overlay=eof_action=pass[v]'
else: fk += ';[r]null[v]'
cmd += ['-filter_complex', fk, '-map', '[v]']
if ton: cmd += ['-map', f'{len(L)}:a', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000']
cmd += ['-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-maxrate', '12M', '-bufsize', '24M', '-r', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ziel]
subprocess.run(cmd, check=True)
soll = bis - von + 1
ist = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', ziel]).split(b',')[0])
print(ziel, 'Bilder', ist, 'Soll', soll, 'OK' if ist == soll else 'FEHLER')
sys.exit(ist != soll)
