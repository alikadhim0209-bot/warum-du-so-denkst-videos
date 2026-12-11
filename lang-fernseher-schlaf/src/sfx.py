"""Musikbett + Geraeusche + Mix (alles synthetisch, keine fremden Samples).
Aufruf: python3 sfx.py <buildDir>   -> <buildDir>/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 48000
B = sys.argv[1]
TL = json.load(open(os.path.join(B, "timeline.json"), encoding="utf-8"))
voice, _ = sf.read(os.path.join(B, "voice.wav"), dtype="float32")
N = int(TL["duration"] * SR)
rng = np.random.default_rng(7)
out = np.zeros((N, 2), dtype=np.float32)
SH = {s["id"]: s for s in TL["shots"]}


def W(sid, needle, nth=0):
    n = 0
    for l in SH[sid]["lines"]:
        for w in l["words"]:
            if needle.lower() in w["w"].lower():
                if n == nth:
                    return w["t"]
                n += 1
    raise KeyError(needle)


def T(n):
    return np.arange(n) / SR


def place(x, t0, gain=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    if i0 >= N or i0 < 0:
        return
    x = x[: N - i0] * gain
    out[i0:i0 + len(x), 0] += x * (1 - max(0, pan))
    out[i0:i0 + len(x), 1] += x * (1 + min(0, pan))


def lp(x, f):
    return signal.sosfilt(signal.butter(2, f, "lp", fs=SR, output="sos"), x)


def bp(x, f0, f1):
    return signal.sosfilt(signal.butter(2, [f0, f1], "bp", fs=SR, output="sos"), x)


def env(n, a=0.01, r=0.2):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


# ---------- Musikbett: ruhige Flaeche, 4 Akkorde, 8 s je Akkord ----------
def pad(freqs, dur):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for f in freqs:
        for d in (-0.35, 0.3):
            x += np.sin(2 * np.pi * (f + d) * t + rng.uniform(0, 6)) + 0.3 * np.sin(2 * np.pi * 2 * (f + d) * t)
    return lp(x, 900) * env(n, 2.5, 3.0) / len(freqs)


CH = [(110.0, 164.81, 220.0, 261.63), (87.31, 130.81, 174.61, 220.0), (130.81, 196.0, 261.63, 329.63), (98.0, 146.83, 196.0, 246.94)]
t = 0.0; i = 0
while t < TL["duration"]:
    place(pad(CH[i % 4], 10.5).astype(np.float32), t, 0.045)
    t += 8.0; i += 1


# ---------- Geraeusche ----------
def zap(dur=0.16):
    n = int(dur * SR); t = T(n)
    x = signal.square(2 * np.pi * 95 * t) * 0.5 + bp(rng.standard_normal(n), 1500, 6000) * 0.9
    return (x * env(n, 0.002, 0.08)).astype(np.float32)


def click(g=1.0):
    n = int(0.05 * SR)
    return (bp(rng.standard_normal(n), 1800, 7000) * np.exp(-T(n) * 120) * g).astype(np.float32)


def whoosh(dur=0.7):
    n = int(dur * SR); t = T(n)
    x = rng.standard_normal(n)
    f = 300 + 2600 * np.sin(np.pi * t / dur) ** 2
    y = np.zeros(n); ph = 0.0
    sos_state = np.zeros(2)
    # einfacher mitlaufender Bandpass ueber blockweise Filterung
    for a in range(0, n, 512):
        seg = x[a:a + 512]
        y[a:a + 512] = bp(np.concatenate([x[max(0, a - 512):a], seg]), max(80, f[a] * 0.6), f[a] * 1.6)[-len(seg):]
    return (y * np.sin(np.pi * t / dur) ** 2).astype(np.float32)


def beat():
    n = int(0.22 * SR); t = T(n)
    x = np.sin(2 * np.pi * (70 * t - 60 * t ** 2)) * np.exp(-t * 22)
    return x.astype(np.float32)


def ring(dur=0.9):
    n = int(dur * SR); t = T(n)
    x = (np.sin(2 * np.pi * 1318 * t) + np.sin(2 * np.pi * 1568 * t)) * (signal.square(2 * np.pi * 22 * t) > 0)
    return (x * env(n, 0.005, 0.05) * 0.5).astype(np.float32)


def ping():
    n = int(0.5 * SR); t = T(n)
    return (np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 9) + 0.5 * np.sin(2 * np.pi * 2637 * t) * np.exp(-t * 12)).astype(np.float32)


for s in TL["shots"]:                                    # Titelkarten
    if s["kind"] == "titel":
        place(whoosh(), s["start"] - 0.1, 0.22)
# Stromschlaege
place(click(), W("s04", "drückten") - 0.08, 0.5); place(zap(0.3), W("s04", "drückten"), 0.32)
s5 = SH["s05"]; k = 0
while True:
    tt = s5["start"] + (k * 1.2 + 0.53) / 2.6
    if tt > s5["end"] - 0.1:
        break
    place(zap(0.11), tt, 0.22); k += 1
# Tag: Anruf, Nachricht
place(ring(), W("s09", "Anruf") - 0.1, 0.10, -0.4); place(ping(), W("s09", "Nachricht") - 0.05, 0.16, -0.4)
# Knacken in der Stille, dann gleichmaessiges Rauschen
place(click(1.6), W("s14", "Knacken"), 0.9)
tB = W("s14", "gleichmäßiges") - 0.2
nb = int((SH["s14"]["end"] - tB) * SR)
place((lp(rng.standard_normal(nb), 1400) * env(nb, 0.8, 0.6)).astype(np.float32), tB, 0.035)
place(click(1.6), W("s14", "Knacken", 1), 0.25)
# Lagerfeuer
s17 = SH["s17"]; nf = int((s17["end"] - s17["start"]) * SR)
place((lp(rng.standard_normal(nf), 500) * env(nf, 0.5, 0.5)).astype(np.float32), s17["start"], 0.03)
for _ in range(40):
    place(click(rng.uniform(0.4, 1.2)), rng.uniform(s17["start"], s17["end"] - 0.2), 0.3, rng.uniform(-0.5, 0.5))
# Herzschlag
s28 = SH["s28"]; tt = W("s28", "Puls") - 1.0
while tt < s28["end"] - 0.3:
    place(beat(), tt, 0.5); place(beat(), tt + 0.15, 0.3); tt += 1 / 1.9
# Autoplay-Spitzen
place(zap(0.25), W("s29", "Werbung") - 0.3, 0.12); place(ping(), W("s29", "Spitze") - 0.1, 0.3)

# ---------- Mix ----------
v = np.zeros(N, dtype=np.float32); v[: min(N, len(voice))] = voice[:N]
out += v[:, None] * 1.0
fade = int(1.2 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
peak = np.max(np.abs(out)); out = out / peak * 0.92
sf.write(os.path.join(B, "mix.wav"), out, SR)
print("mix.wav", round(N / SR, 2), "s")
