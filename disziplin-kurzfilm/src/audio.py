"""Soundtrack DISZIPLIN: Ambient -> Synthwave -> Finale, SFX + Daemonenstimme (edge-tts, DE).
Aufruf: python3 audio.py <arbeitsordner>  -> <ordner>/audio.wav"""
import asyncio, os, subprocess, sys, wave
import numpy as np

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
SR, DUR = 44100, 159.0
N = int(SR * DUR)
rng = np.random.default_rng(1)
music = np.zeros(N); sfx = np.zeros(N); vox = np.zeros(N)

def add(buf, sig, t, g=1.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    s = sig[: N - i]; buf[i:i + len(s)] += s * g

def T(d): return np.arange(int(d * SR)) / SR
def lp(x, k):
    k = max(1, int(k)); return np.convolve(x, np.ones(k) / k, "same")
def nfreq(n): return 440 * 2 ** ((n - 69) / 12)

# ------------------------------------------------ Instrumente
def pad(notes, d, bright=0.3):
    t = T(d); s = np.zeros(len(t))
    for n in notes:
        f = nfreq(n)
        for det in (-0.12, 0.0, 0.12):
            s += np.sin(2 * np.pi * f * (1 + det / 100) * t) + bright * np.sin(2 * np.pi * 2 * f * t) * 0.3
    env = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)
    return s * env / (len(notes) * 3)

def piano(n, d=2.5, v=1.0):
    t = T(d); f = nfreq(n)
    s = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k)) / k for k in (1, 2, 3, 4))
    return s * np.minimum(1, t / 0.004) * v * 0.5

def kick():
    t = T(0.4); f = 50 + 120 * np.exp(-t * 30)
    return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7))

def snare():
    t = T(0.3); nz = rng.standard_normal(len(t)); nz -= lp(nz, 6)
    return nz * 0.6 * np.exp(-t * 14) + 0.4 * np.sin(2 * np.pi * 200 * t) * np.exp(-t * 20)

def hat():
    t = T(0.06); nz = np.diff(rng.standard_normal(len(t)), prepend=0)
    return nz * np.exp(-t * 60) * 0.25

def saw(f, d, cut=6):
    t = T(d); ph = (f * t) % 1.0
    s = 2 * ph - 1
    return lp(s, cut) * np.exp(-t * 6) * np.minimum(1, t / 0.003)

def bass(f, d):
    t = T(d); ph = (f * t) % 1.0
    return lp(2 * ph - 1, 20) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.02 + 0.0)

def impact(d=2.0):
    t = T(d); f = 28 + 80 * np.exp(-t * 8)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.8)
    return np.tanh(1.8 * (s + rng.standard_normal(len(t)) * np.exp(-t * 12) * 0.4))

def whoosh(d=0.5, rise=False):
    t = T(d); nz = lp(rng.standard_normal(len(t)), 12)
    e = np.sin(np.pi * t / d) if not rise else (t / d) ** 2
    return nz * e * 1.5

def alarm(d=3.0):
    t = T(d); s = np.sign(np.sin(2 * np.pi * 2000 * t)) * 0.18
    gate = ((t * 8) % 1.0 < 0.5) * ((t * 2) % 1.0 < 0.75)
    return s * gate

def click():
    t = T(0.08); return rng.standard_normal(len(t)) * np.exp(-t * 80) * 0.8

def punchs():
    t = T(0.35)
    return np.tanh(3 * (np.sin(2 * np.pi * (60 + 80 * np.exp(-t * 40)) * t) * np.exp(-t * 14) + rng.standard_normal(len(t)) * np.exp(-t * 50) * 0.5))

def glass():
    t = T(2.0); s = np.zeros(len(t))
    for k in range(40):
        f = rng.uniform(2500, 9000); t0 = rng.uniform(0, 0.4)
        s += np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - t0) * rng.uniform(6, 20)) * (t >= t0) * 0.08
    s += rng.standard_normal(len(t)) * np.exp(-t * 10) * 0.5
    return s

def tick():
    t = T(0.03); return np.sin(2 * np.pi * 3000 * t) * np.exp(-t * 200) * 0.4

def noise_bed(d, k, g):
    nz = lp(rng.standard_normal(int(d * SR)), k); nz /= np.std(nz)
    t = T(d); return nz * np.minimum(1, np.minimum(t, d - t) / 0.5) * g

# ------------------------------------------------ Musik
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
# Teil 1: duesteres Ambient 1..59 s
t = 1.0; i = 0
while t < 59:
    add(music, pad(CH[i % 4], 4.6, 0.2), t, 0.35); t += 4.0; i += 1
for k, n in enumerate([69, 67, 64, 60, 64, 67, 69, 72, 71, 67]):
    add(music, piano(n, 3.0, 0.7), 50.0 + k * 0.9)
# Teil 2: Synthwave 67..137 (110 BPM)
BPM = 110; B = 60 / BPM
start, end = 67.0, 124.5
arp = [0, 7, 12, 7, 3, 7, 12, 15]
t = start; step = 0
while t < end:
    bar = int((t - start) / (4 * B)); ch = CH[bar % 4]
    full = t >= 72.0
    pos = step % 8
    if pos % 2 == 0: add(music, kick(), t, 0.8)
    if full and pos in (2, 6): add(music, snare(), t, 0.5)
    if full: add(music, hat(), t + B / 4, 0.8)
    root = ch[0] - 12
    add(music, bass(nfreq(root - 12), B / 2 * 0.95), t, 0.22)
    if full or t > 69.5:
        add(music, saw(nfreq(root + 12 + arp[step % 8] - (3 if ch[1] - ch[0] == 4 and arp[step % 8] == 3 else 0)), B / 2), t, 0.12)
    if pos == 0 and (step // 8) % 1 == 0:
        add(music, pad(ch, 4 * B + 0.4, 0.5), t, 0.22)
    t += B / 2; step += 1
add(music, whoosh(3.5, True), 117.6, 0.35)  # Riser vor dem Schlag
# Teil 3: Gipfel – triumphal 124.5..145
t = 121.9; i = 0
while t < 145:
    add(music, pad([n + 12 for n in CH[[2, 3, 0, 1][i % 4]]], 3.6, 0.6), t, 0.35)
    add(music, pad([CH[[2, 3, 0, 1][i % 4]][0] - 12], 3.6, 0.0), t, 0.5)
    t += 3.2; i += 1
for k, n in enumerate([76, 74, 72, 74, 76, 79, 76, 72]):
    add(music, piano(n, 3.0, 0.6), 126 + k * 1.6)
# Finale
add(music, impact(4.0), 145.4, 0.9)
add(music, pad([45, 52, 57], 10, 0.3), 145.4, 0.4)

# ------------------------------------------------ SFX
add(sfx, alarm(3.0), 4.0, 0.7)
add(sfx, click(), 6.9, 0.8)
for k in range(30): add(sfx, tick(), 13.2 + k * 0.053, 0.6)
add(sfx, whoosh(0.4), 14.0, 0.25); add(sfx, whoosh(0.4), 22.0, 0.25)
for k in range(8):
    add(sfx, whoosh(0.35), 30 + k * 1.25 - 0.1, 0.3)
    add(sfx, tick(), 30 + k * 1.25, 0.8)
for tt in (30.0, 33.75, 38.75): add(sfx, alarm(1.2), tt + 0.05, 0.4)
add(sfx, glass(), 43.3, 0.9)
add(sfx, impact(1.5), 43.3, 0.5)
for k in range(9): add(sfx, tick(), 60.2 + k * 0.22, 0.6)
add(sfx, alarm(2.6), 62.0, 0.8)
add(sfx, punchs(), 64.65, 1.0); add(sfx, impact(1.6), 64.65, 0.8)
# Schritte / Laufen
for k in range(int(8 * 2.2)): add(sfx, click(), 72 + k / 2.2, 0.12)
# Liegestuetze-Zaehler
for tt in (82.6, 83.6, 84.6): add(sfx, punchs(), tt, 0.25)
# Sandsack: Schlag bei ph=0.5 -> t = (n+0.5)/2.4
for n in range(int(13 * 2.4)):
    add(sfx, punchs(), 87 + (n + 0.5) / 2.4, 0.55)
for k in range(4): add(sfx, glass(), 87 + 0.4 + k * 3.0 + 2.2, 0.45)
add(sfx, noise_bed(1.3, 3, 0.18), 101.1)
for k in range(8): add(sfx, whoosh(0.3), 100 + k * 9.5 / 8 - 0.08, 0.3)
add(sfx, impact(2.5), 109.5 + 11.85, 1.0)
add(sfx, glass(), 109.5 + 11.85, 0.5)
add(sfx, noise_bed(12, 60, 0.12), 124.5)   # Wind
add(sfx, click(), 143.0, 0.6)

# ------------------------------------------------ Stimmen (ElevenLabs)
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "stimmen-elevenlabs"))
import voicemix
DEM = {"demonic": True}
NAR = {"reverb": 0.25}
PLACE = [
    # Erzaehler (Nils Parler)
    (0.4, "narr_00", 0.9, NAR),            # Jeder Tag begann gleich.
    (50.3, "narr_01", 0.9, NAR),           # Er glaubte es.
    (52.8, "narr_02", 0.9, NAR),           # Tag fuer Tag.
    (55.0, "narr_03", 0.95, NAR),          # Aber faul ist nicht, wer du bist ...
    (69.0, "narr_04", 1.0, NAR),           # Tag eins.
    (110.0, "narr_05", 1.0, NAR),          # Motivation bringt dich zum Start.
    (114.0, "narr_06", 1.0, NAR),          # Disziplin haelt dich am Laufen.
    (126.0, "narr_07", 1.0, NAR),          # Niemand kommt, um dich zu retten.
    (130.0, "narr_08", 1.0, NAR),          # Also rette dich selbst.
    (147.3, "narr_09", 1.0, NAR),          # Disziplin.
    (149.3, "narr_10", 0.95, NAR),         # Tag eins ...
    (150.61, "narr_11", 0.95, NAR),        # ... oder eines Tages.
    (152.5, "narr_12", 1.0, NAR),          # Du entscheidest.
    # Daemon (Spooky Spencer, tiefer + Hall)
    (16.0, "demon_00", 1.0, DEM), (19.5, "demon_01", 1.0, DEM),
    (24.0, "demon_02", 1.0, DEM), (26.9, "demon_03", 1.0, DEM),
    (44.0, "demon_04", 1.0, DEM), (47.0, "demon_05", 1.0, DEM),
    (80.4, "demon_06", 0.9, DEM), (87.4, "demon_07", 0.85, DEM),
    (90.4, "demon_08", 0.85, DEM), (93.4, "demon_09", 0.85, DEM),
    (96.4, "demon_10", 0.85, DEM), (117.9, "demon_11", 1.0, DEM),
    # Der Muede (Kevin)
    (8.0, "kevin_00", 0.85, {}),           # Nur noch fuenf Minuten ...
    (13.1, "kevin_01", 0.85, {}),          # Schon wieder ...
]
vox = voicemix.build(PLACE, N, SR)

# ------------------------------------------------ Mix
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
mix = 0.55 * norm(music) + 0.55 * norm(sfx) + 0.8 * norm(vox)
# Musik unter der Stimme etwas absenken (einfaches Ducking)
duck = voicemix.duck_env(vox, SR, 0.55)
mix = 0.55 * norm(music) * duck + 0.5 * norm(sfx) * (0.5 + 0.5 * duck) + 0.9 * norm(vox)
mix = np.tanh(mix * 1.1)
mix = mix / np.max(np.abs(mix)) * 0.9
fo = int(1.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([mix, np.roll(mix, 200)], 1)
with wave.open(os.path.join(OUT, "audio.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print("ok")
