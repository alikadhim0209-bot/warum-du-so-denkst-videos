"""Phonk-Beat + Sounddesign (eigene Synthese), 50 s, 44.1 kHz Stereo -> audio.wav"""
import sys, wave
import numpy as np

SR, DUR = 44100, 50.0
N = int(SR * DUR)
BPM = 140
BEAT = 60 / BPM
rng = np.random.default_rng(3)
mix = np.zeros(N)

def add(sig, t, gain=1.0):
    i = int(t * SR)
    if i >= N:
        return
    s = sig[: N - i]
    mix[i:i + len(s)] += s * gain

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 140 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(2.2 * np.sin(ph) * np.exp(-t * 6.5))

def snare():
    n = int(0.25 * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    nz = nz - np.convolve(nz, np.ones(8) / 8, "same")
    return (nz * 0.7 * np.exp(-t * 18) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25))

def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n); nz = np.diff(nz, prepend=0)
    return nz * np.exp(-t * (14 if open_ else 70)) * 0.35

def cowbell(freq, dur=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * freq * t)) + np.sign(np.sin(2 * np.pi * freq * 1.48 * t))
    s = np.convolve(s, np.ones(6) / 6, "same")
    return s * np.exp(-t * 11) * 0.22

def bass808(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t + 0.6 * np.sin(2 * np.pi * freq * 2 * t))
    return np.tanh(1.8 * s) * np.minimum(1, t / 0.005) * np.exp(-t * 1.6) * 0.55

def whoosh(dur=1.2, rise=True):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    out = np.zeros(n); y = 0.0
    a_s = (np.linspace(0.02, 0.35, n) if rise else np.linspace(0.35, 0.02, n))
    for i in range(n):
        y += a_s[i] * (nz[i] - y); out[i] = y
    e = (t / dur) ** 2 if rise else np.exp(-t * 4)
    return out * e * 0.8

def impact():
    n = int(1.6 * SR); t = np.arange(n) / SR
    f = 30 + 90 * np.exp(-t * 10)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    nz = rng.standard_normal(n) * np.exp(-t * 14) * 0.4
    return np.tanh(1.6 * (s + nz))

def crack():
    n = int(0.5 * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    clicks = np.zeros(n)
    for k in range(7):
        i = int(rng.uniform(0, 0.09) * SR); clicks[i:i + 60] += rng.uniform(0.6, 1.0)
    crunch = np.convolve(clicks, rng.standard_normal(200) * 0.4, "same")
    thud = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 9)
    return np.tanh(2.5 * (crunch + nz * np.exp(-t * 30) * 0.6 + thud))

# ------------------------------------------------ Song-Struktur
# Phonk-Cowbell-Riff (Hz), Achtel
RIFF = [622, 622, 554, 622, 0, 740, 622, 554, 466, 466, 554, 622, 0, 554, 466, 415]
BASS = [77.8, 77.8, 69.3, 61.7]  # Eb2, Eb2, Db2, B1 je Takt
CARDS = [(14.0, 15.5), (23.0, 24.5), (34.0, 36.0)]

def in_card(t):
    return any(a <= t < b for a, b in CARDS)

def level(t):  # Intensitaet 0..1
    if t < 4.8: return 0.4
    if t < 14: return 0.8
    return 1.0

t = 0.0; step = 0
eighth = BEAT / 2
while t < DUR:
    if not in_card(t) and t < 47.5 + 0.01 or (t >= 47.5 and t < 47.6):
        lv = level(t)
        bpos = step % 8  # Achtel in einem Takt (4/4)
        if bpos in (0, 3, 5) or (bpos == 6 and lv >= 1):
            add(kick(), t, 0.9)
        if bpos in (2, 6):
            add(snare(), t, 0.55 * lv)
        add(hat(open_=(bpos == 7)), t, 0.6 if lv > 0.5 else 0.4)
        if lv >= 1 or t > 4.8:  # 16tel-Hats im Vollteil
            if lv >= 1:
                add(hat(), t + eighth / 2, 0.35)
        if lv >= 0.8:
            f = RIFF[step % 16]
            if f:
                add(cowbell(f), t, 0.9 * lv)
        if bpos == 0 and lv >= 0.8:
            add(bass808(BASS[(step // 8) % 4], 4 * BEAT), t, 1.0)
    t += eighth; step += 1

# Uebergaenge
for a, b in CARDS:
    add(whoosh(1.0, True), a - 1.0, 0.7)
    add(impact(), a, 0.9)
    add(whoosh(0.8, False), b - 0.15, 0.5)
    add(impact(), b, 0.6)
add(impact(), 4.8, 0.5)               # Besessenheit dreht auf
add(crack(), 36.0 + 3.0, 1.0)         # Arm reisst ab
add(impact(), 36.0 + 3.0, 0.8)
add(whoosh(1.0, True), 46.5, 0.7)
add(impact(), 47.5, 1.0)              # "WELCHER BIST DU?"
# Nachhall-Pad am Ende
tt = np.arange(int(2.5 * SR)) / SR
pad = sum(np.sin(2 * np.pi * f * tt) for f in (155.6, 233.1, 311.1)) * np.exp(-tt * 1.2) * 0.12
add(pad, 47.5)

# Regen-Ambience (Tag 100) & Wind (Tag 365)
def noise_bed(a, b, cutoff, gain):
    n = int((b - a) * SR); nz = rng.standard_normal(n)
    k = max(1, int(SR / cutoff)); nz = np.convolve(nz, np.ones(k) / k, "same")
    fade = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.4 * SR))
    add(nz * fade * gain / np.std(nz) * 0.1, a)
noise_bed(24.5, 34.0, 6000, 0.9)
noise_bed(36.0, 50.0, 400, 0.7)

# Stimmen (ElevenLabs, eleven_v4)
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "stimmen-elevenlabs"))
import voicemix
NAR = {"reverb": 0.3}
PLACE = [
    (0.35, "narr_04", 1.0, NAR),     # Tag eins.  (Erzaehler, Nils Parler)
    (14.1, "narr_13", 1.0, NAR),     # Dreissig Tage spaeter.
    (23.1, "narr_14", 1.0, NAR),     # Hundert Tage spaeter.
    (34.0, "narr_15", 1.0, NAR),     # Dreihundertfuenfundsechzig Tage spaeter.
    (47.6, "narr_16", 1.0, NAR),     # Welcher bist du?
    (6.2, "kevin_02", 0.9, {}),      # Motivation (Kevin): Ich schaff das nie.
    (8.3, "kevin_03", 0.9, {}),      # Ich bin nicht gut genug.
    (26.0, "kevin_04", 0.9, {}),     # Das ist unmoeglich.
    (28.5, "kevin_05", 0.9, {}),     # Er hatte nur Glueck.
    (37.0, "kevin_06", 0.9, {}),     # Ich fang morgen an.
    (10.1, "obs_00", 1.0, {"reverb": 0.15}),   # Besessenheit (Alexandro): Ich hoere nie auf.
    (40.0, "obs_01", 1.0, {"reverb": 0.15}),   # Nie fertig.
    (42.6, "obs_02", 1.0, {"reverb": 0.3}),    # Wer traegt die Boote?!
]
vox = voicemix.build(PLACE, N, SR)
duck = voicemix.duck_env(vox, SR, 0.6)

# Master
mix = np.tanh(mix * 0.9)
mix /= np.max(np.abs(mix))
mix = 0.6 * mix * duck + 0.95 * vox / (np.max(np.abs(vox)) + 1e-9)
mix = np.tanh(mix * 1.05)
mix /= np.max(np.abs(mix)) / 0.89
fade_n = int(0.4 * SR)
mix[-fade_n:] *= np.linspace(1, 0, fade_n)
st = np.stack([mix, np.roll(mix, 220) * 0.98], 1)
pcm = (st * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else "audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok")
