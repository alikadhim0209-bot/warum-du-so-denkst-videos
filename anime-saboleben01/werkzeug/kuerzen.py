#!/usr/bin/env python3
"""Kürzt fertige Filme dicht, ohne neu zu rendern: ganze Sätze raus, Bild am Schnitt, Ton in der Pause, Musik weich überblendet.
Aufruf (aus anime_tusche_plus/code): python3 ../../anime-saboleben01/werkzeug/kuerzen.py ace|sabo 1|2|3|lang <ziel.mp4> <spuren-ordner> <schild-ordner>
spuren: sabo = mische.py --spuren <ordner>; ace = mische_ton.py --teil alle --spuren --aus <ordner>
Schnitt = (Bild alt bis (aus), Dehnung in Bildern, Ton alt bis (aus), Ton neu ab, Bild neu ab, Dehnung über die letzten n Bilder)."""
import subprocess, sys, re, wave, pathlib
import numpy as np
R = 48000; BILD = 1600; W, H = 1080, 1920; FB = W * H * 3 // 2
film, teil, ziel, spuren, schild = sys.argv[1:6]; spuren = pathlib.Path(spuren)
F = {'ace': 'ausgabe/aceleben01/', 'sabo': 'ausgabe/saboleben01/'}[film]
A8 = (622, 0, 613, 698, 707, 0); A12 = (1135, 0, 1124, 1170, 1181, 0); A42 = (4173, 4, 4164, 4217, 4230, 13); A49 = (4863, 7, 4867, 5028, 5031, 18)
A91 = (8899, 0, 8893, 9085, 9091, 0); A95 = (9259, 3, 9249, 9303, 9316, 20)
S9 = (780, 0, 774, 929, 935, 0); S60 = (5801, 8, 5796, 5981, 5994, 20); S82 = (7871, 0, 7867, 7978, 7982, 0)
AE = (12619, 12, 12626, 24); SE = (10330, 10, 10338, 22)      # Ende: Bild aus, Dehnung, Sprache aus, über n Bilder
# (Anfang Bild, Anfang Ton, Schnitte, Ende, Teilstücke aus anderen Dateien [(datei, erstes Filmbild der Datei, von, bis aus)], Schild nötig)
PLAN = {('ace', '1'): (140, 138, [A8, A12, A42], (4405, 0, 4405, 0), [], 1), ('ace', '2'): (4529, 4527, [A49], (8672, 0, 8672, 0), [], 1),
        ('ace', '3'): (8682, 8682, [A91, A95], AE, [('fertig/ace_teil3_v6', 8682, 8682, 8790)], 0), ('ace', 'lang'): (140, 138, [A8, A12, A42, A49, A91, A95], AE, [], 0),
        ('sabo', '1'): (0, 0, [S9], (4195, 0, 4195, 0), [('fertig/sabo_teil1_v2', 0, 0, 100)], 0), ('sabo', '2'): (4202, 4199, [S60], (7737, 0, 7737, 0), [('v5/d0', 4195, 4202, 4220)], 1),
        ('sabo', '3'): (7749, 7746, [S82], SE, [('v5/g0', 7737, 7749, 7766)], 1), ('sabo', 'lang'): (0, 0, [S9, S60, S82], SE, [], 0)}
v0, t0, cuts, ende, extra, mit_schild = PLAN[film, teil]
GRUND = F + {'ace': 'fertig/ace_lang_v5', 'sabo': 'fertig/sabo_lang_v2'}[film] + '.mp4'

# ---------- Bildliste (Filmbild je Ausgabebild) und Tonliste
def strecke(a, b, plus, n):                       # a..b-1, die letzten n Bilder um plus Bilder gedehnt
    if not plus: return list(range(a, b))
    return list(range(a, b - n)) + [b - n + int(i * n / (n + plus)) for i in range(n + plus)]
B, T, v, t = [v0] * (v0 - t0), [], v0, t0
for x, plus, ta, tn, vn, n in cuts:
    B += strecke(v, x, plus, n); T.append((t, ta)); v, t = vn, tn
    assert len(B) == sum(b - a for a, b in T) + (vn - tn), ('Bild und Ton laufen auseinander', x, len(B), sum(b - a for a, b in T), vn - tn)
B += strecke(v, ende[0], ende[1], ende[3]); T.append((t, ende[0] + ende[1])); N = len(B)
assert N == sum(b - a for a, b in T), (N, T)

# ---------- Ton
def wav(p):
    with wave.open(str(p)) as f: n, br, ch = f.getnframes(), f.getsampwidth(), f.getnchannels(); d = f.readframes(n)
    assert br == 3; x = np.frombuffer(d, np.uint8).reshape(-1, 3).astype(np.int32); x = (x[:, 0] << 8 | x[:, 1] << 16 | x[:, 2] << 24) >> 8
    x = (x / 2 ** 23).reshape(-1, ch); return np.repeat(x, 2, 1) if ch == 1 else x
if film == 'ace': sp = wav(spuren / 'mix_gesamt_spur_stimme.wav') + wav(spuren / 'mix_gesamt_spur_geraeusche.wav'); mu = wav(spuren / 'mix_gesamt_spur_musik.wav')
else: sp = np.load(spuren / 'sprache.npy').astype(float); mu = np.load(spuren / 'musik.npy').astype(float)
def fuege(x, blende):                             # Stücke mit gleich lauter Überblendung (Mitte = Schnitt)
    h = int(blende * R / 2); aus = np.zeros((N * BILD, 2)); p = 0
    for i, (a, b) in enumerate(T):
        a, b = a * BILD, b * BILD; va = h if i else 0; nb = h if i < len(T) - 1 else 0
        va = min(va, a); s = x[a - va:b + nb].copy(); s = np.vstack([s, np.zeros((b + nb - a + va - len(s), 2))])
        k = np.sin(np.linspace(0, np.pi / 2, 2 * h))[:, None]
        if va: s[:2 * h] *= k
        if nb: s[-2 * h:] *= k[::-1]
        aus[p - va:p - va + len(s)] += s[:len(aus) - p + va]; p += b - a
    return aus
s, m = fuege(sp, .1), fuege(mu, 1.0)
def rampe(x, n, ein=False, ab=None):
    e = len(x) if ab is None else ab
    if ein: x[:n] *= np.linspace(0, 1, n)[:, None] ** 2
    else: x[e - n:e] *= np.linspace(1, 0, n)[:, None]; x[e:] = 0
rampe(s, int(.02 * R), True); rampe(m, int(.15 * R), True); rampe(m, int((1.4 if ende[1] else .6) * R))
rampe(s, int(.2 * R), ab=N * BILD - (ende[0] + ende[1] - ende[2]) * BILD)
q, wv = pathlib.Path(ziel).with_suffix('.f32'), pathlib.Path(ziel).with_suffix('.wav'); (s + m).astype('<f4').tofile(q)
def lufs(p):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; z = o[o.rfind('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+)', z)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', z)[1])
g = 0
for _ in range(4):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(R), '-i', str(q), '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=false:attack=3:release=80', '-ar', str(R), '-c:a', 'pcm_s16le', str(wv)], check=True)
    i, pk = lufs(wv)
    if abs(i + 14) < .1: break
    g += -14 - i
q.unlink()

# ---------- Bild: Quellen der Reihe nach lesen, Bilder durchreichen
def quelle(n):
    for d, e, a, b in extra:
        if a <= n < b: return F + d + '.mp4', n - e
    return GRUND, n
def lese(p, a):
    return subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{max(0, a / 30 - .005):.4f}', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE, bufsize=FB)
cmd = ['ffmpeg', '-v', 'error', '-n', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', str(wv)]
if mit_schild: cmd += ['-framerate', '30', '-i', f'{schild}/t{teil}/%03d.png', '-filter_complex', '[0:v][2:v]overlay=eof_action=pass[v]', '-map', '[v]']
else: cmd += ['-map', '0:v']
cmd += ['-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-maxrate', '12M', '-bufsize', '24M', '-r', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ziel]
aus = subprocess.Popen(cmd, stdin=subprocess.PIPE); pfad = lauf = None; pos = -1; bild = None
for n in B:
    p, k = quelle(n)
    if p != pfad or k < pos or k > pos + 60:
        if lauf: lauf.stdout.close(); lauf.kill(); lauf.wait()
        lauf, pfad, pos = lese(p, k), p, k - 1
    while pos < k:
        bild = lauf.stdout.read(FB); pos += 1; assert len(bild) == FB, (p, pos)
    aus.stdin.write(bild)
lauf.stdout.close(); lauf.kill(); aus.stdin.close(); assert aus.wait() == 0; wv.unlink()
ist = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', ziel]).split(b',')[0])
print(ziel, 'Bilder', ist, 'Soll', N, 'OK' if ist == N else 'FEHLER', f'{N / 30:.2f} s', i, 'LUFS', pk, 'Schnitte bei', [round(sum(b - a for a, b in T[:j]) / 30, 2) for j in range(1, len(T))])
