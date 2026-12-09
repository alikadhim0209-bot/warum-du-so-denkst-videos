"""Sounddesign Akt 1 (alles synthetisch): Musikbett, Summen, Pfanne, Handy, Schock, Schritte, Tuer.
Aufruf: python3 sfx.py <buildDir>  -> mix.wav"""
import json, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
B = sys.argv[1]; SR = 48000
T = json.load(open(f"{B}/timeline.json")); D = T["duration"]; n = int(D * SR)
voice, _ = sf.read(f"{B}/voice.wav", dtype="float32")
voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
t = np.arange(n) / SR; rng = np.random.default_rng(7)
def bp(x, lo, hi, o=2):
    b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], btype="band"); return lfilter(b, a, x)
def lp(x, f, o=2):
    b, a = butter(o, f / (SR / 2)); return lfilter(b, a, x)
def env(t0, t1, a=0.3, r=0.3):
    return np.clip((t - t0) / a, 0, 1) * np.clip((t1 - t) / r, 0, 1)
def add(buf, x, t0, g=1.0):
    i = int(t0 * SR); x = x[: max(0, n - i)]; buf[i:i + len(x)] += x * g
def shot(name, k=0): return [s for s in T["shots"] if s["name"] == name][k]
def chunk(sub): return next(c for c in T["chunks"] if sub in c["text"])
noise = rng.standard_normal(n).astype(np.float32)
out = np.zeros(n, dtype=np.float32)
rev = shot("reveal"); run = shot("runHall"); bed = shot("bedDoor"); closed = shot("bedClosed")
t_stop = chunk("VERSTUMMT")["t0"]; t_mouth = rev["flags"]["mouth"]
slam = bed["t0"] + 0.82 * (bed["t1"] - bed["t0"])

# 1) dunkles Bett: tiefer Drone + Luft, endet hart beim Tuerknall ("Dann Stille")
drone = sum(np.sin(2 * np.pi * f * t + i) * (1 + 0.3 * np.sin(2 * np.pi * (0.07 + i * 0.013) * t)) for i, f in enumerate([41.2, 61.7, 82.4, 123.5]))
air = lp(noise, 420) * 0.9
bed_ = (drone * 0.045 + air * 0.05) * env(0, slam, 1.5, 0.05)
bed_ *= 1 + 1.4 * env(rev["t0"], slam, 6, 0.05)
out += bed_.astype(np.float32)
# hohe Spannungsflaeche ab der Enthuellung
ten = sum(np.sin(2 * np.pi * f * t * (1 + 0.004 * np.sin(2 * np.pi * 5.1 * t + i))) for i, f in enumerate([740, 784, 831, 1108]))
out += (ten * 0.012 * env(rev["t0"], slam, 4.5, 0.05)).astype(np.float32)

# 2) Lena summt von unten (gedaempft), bricht ab bei "verstummt"
mel = [392, 440, 494, 440, 392, 330, 392, 440, 392, 330, 294, 330]
hum = np.zeros(n, dtype=np.float32); nl = 0.62
for k in range(int(t_stop / nl) + 1):
    f = mel[k % len(mel)] * 0.5; tt = np.arange(int(nl * SR)) / SR
    v = np.sin(2 * np.pi * f * tt + 0.9 * np.sin(2 * np.pi * 5.2 * tt)) + 0.35 * np.sin(4 * np.pi * f * tt) + 0.12 * np.sin(6 * np.pi * f * tt)
    add(hum, (v * np.sin(np.pi * tt / nl) ** 0.6).astype(np.float32), k * nl)
hum = lp(hum, 900) * env(0.2, t_stop, 1.0, 0.08)
out += (hum * 0.05).astype(np.float32)

# 3) Pfanne zischt: Knistern, lauter in den Kuechenbildern
crack = bp(noise * (rng.random(n) > 0.985), 2500, 9000) * 3 + bp(noise, 3500, 9000) * 0.25
lvl = np.full(n, 0.02, dtype=np.float32)
for s in T["shots"]:
    g = {"doorMid": 0.05, "doorClose": 0.07, "kitchen": 0.13, "hallCall": 0.05, "reveal": 0.1}.get(s["name"])
    if g: lvl += g * env(s["t0"], s["t1"], 0.25, 0.25)
out += (crack * lvl * env(0, run["t0"] + 1, 1, 0.6)).astype(np.float32)

# 4) Handy: Vibration + Nachrichtenton
def buzz(t0):
    tt = np.arange(int(0.42 * SR)) / SR
    b = np.sign(np.sin(2 * np.pi * 165 * tt)) * 0.5 + np.sin(2 * np.pi * 82 * tt)
    b = lp(b, 700) * np.clip(tt / 0.02, 0, 1) * np.clip((0.42 - tt) / 0.05, 0, 1)
    add(out, b.astype(np.float32), t0, 0.16); add(out, b.astype(np.float32), t0 + 0.62, 0.16)
def ping(t0):
    tt = np.arange(int(0.5 * SR)) / SR
    add(out, ((np.sin(2 * np.pi * 1320 * tt) + 0.5 * np.sin(2 * np.pi * 1980 * tt)) * np.exp(-tt * 9)).astype(np.float32), t0, 0.07)
buzz(shot("phoneLock")["t0"] - 0.1); buzz(chunk("DEIN HANDY")["t0"] - 0.2)
ping(shot("phoneChat2")["flags"]["msg2"] - 0.15); ping(shot("phoneChat3")["flags"]["photo"] - 0.1)

# 5) Schock: Schlag + Cluster, wenn der Mund aufgeht; Schrei beim Losrennen
def hit(t0, g):
    tt = np.arange(int(2.2 * SR)) / SR
    boom = np.sin(2 * np.pi * (70 * np.exp(-tt * 3) + 32) * tt) * np.exp(-tt * 2.2)
    clus = sum(np.sin(2 * np.pi * f * tt) for f in [233, 247, 262, 277, 466, 494, 523]) * np.exp(-tt * 1.4) * 0.12
    add(out, (boom + clus + lp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 14) * 0.6).astype(np.float32), t0, g)
hit(rev["t0"] + 0.15, 0.28); hit(t_mouth, 0.42)
def scream(t0, d, g):
    tt = np.arange(int(d * SR)) / SR
    f = 520 + 380 * np.sin(np.pi * tt / d) + 40 * np.sin(2 * np.pi * 23 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sign(np.sin(ph)) * 0.4 + np.sin(ph * 1.51) * 0.5 + np.sin(ph * 2.03) * 0.3)
    s = bp(s + rng.standard_normal(len(tt)) * 0.5, 500, 4200) * np.sin(np.pi * tt / d) ** 0.5
    add(out, s.astype(np.float32), t0, g)
scream(run["t0"] - 0.1, bed["t0"] + 1.6 - run["t0"], 0.11)
# Schritte (du und sie), Tuerknall, danach nur Atem-Stille
def thump(t0, g, f0=90):
    tt = np.arange(int(0.25 * SR)) / SR
    add(out, (np.sin(2 * np.pi * f0 * np.exp(-tt * 9) * tt * 1.0) * np.exp(-tt * 22) + lp(rng.standard_normal(len(tt)), 900) * np.exp(-tt * 40) * 0.5).astype(np.float32), t0, g)
k = 0; tt0 = run["t0"]
while tt0 < slam - 0.15:
    thump(tt0, 0.3 if k % 2 else 0.22, 95 if k % 2 else 70); tt0 += 0.19; k += 1
tt = np.arange(int(1.4 * SR)) / SR
sl = np.sin(2 * np.pi * (60 * np.exp(-tt * 5) + 38) * tt) * np.exp(-tt * 4) + bp(rng.standard_normal(len(tt)), 200, 3000) * np.exp(-tt * 18) * 1.2
add(out, sl.astype(np.float32), slam, 0.8)

# Ducking unter der Stimme, Mix
e = lp(np.abs(voice), 6); duck = 1 - 0.45 * np.clip(e / 0.05, 0, 1)
mixd = voice * 1.0 + out * duck
mixd = np.tanh(mixd * 1.25) / np.tanh(1.25)
mixd /= max(1e-6, np.max(np.abs(mixd))) / 0.92
sf.write(f"{B}/mix.wav", np.stack([mixd, mixd], 1).astype(np.float32), SR)
print("mix ok", D, "slam", round(slam, 2), "mouth", t_mouth)
