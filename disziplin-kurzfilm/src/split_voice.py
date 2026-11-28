"""Zerlegt eine ElevenLabs-Sammelaufnahme (Saetze getrennt durch [long pause]) in Einzel-WAVs.
Aufruf: python3 split_voice.py in.mp3 outprefix erwartete_anzahl"""
import subprocess, sys
import numpy as np
import soundfile as sf

SR = 44100
src, prefix, n_exp = sys.argv[1], sys.argv[2], int(sys.argv[3])
wav = prefix + "_all.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", str(SR), wav], check=True)
a, _ = sf.read(wav, dtype="float32")
env = np.convolve(np.abs(a), np.ones(441) / 441, "same")
thr = max(0.01, np.percentile(env, 99) * 0.04)
on = env > thr
# Pausen < min_gap zusammenfassen; laengste Pausen als Satzgrenzen
idx = np.flatnonzero(on)
segs = []
start = idx[0]; prev = idx[0]
for i in idx[1:]:
    if i - prev > int(0.12 * SR):
        segs.append([start, prev]); start = i
    prev = i
segs.append([start, prev])
# so lange die kuerzesten Luecken schliessen, bis die erwartete Anzahl erreicht ist
while len(segs) > n_exp:
    gaps = [segs[k + 1][0] - segs[k][1] for k in range(len(segs) - 1)]
    k = int(np.argmin(gaps))
    segs[k] = [segs[k][0], segs[k + 1][1]]; del segs[k + 1]
gaps = sorted((segs[k + 1][0] - segs[k][1]) / SR for k in range(len(segs) - 1))
print(f"{len(segs)} Segmente (erwartet {n_exp}); kleinste Satzpausen: {[round(g, 2) for g in gaps[:3]]}")
for k, (s, e) in enumerate(segs):
    s = max(0, s - int(0.04 * SR)); e = min(len(a), e + int(0.12 * SR))
    seg = a[s:e].copy()
    f = min(len(seg) // 4, int(0.02 * SR))
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    sf.write(f"{prefix}_{k:02d}.wav", seg, SR)
    print(k, round(s / SR, 2), round((e - s) / SR, 2))
