"""Soundtrack NUR NOCH EIN VIDEO: Musik + Geraeusche (synthetisch). Stimmen folgen spaeter (PLACE unten).
Aufruf: python3 audio.py <arbeitsordner>  -> <ordner>/audio.wav"""
import os, sys, wave
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "disziplin-kurzfilm", "src"))
OUT = sys.argv[1] if len(sys.argv) > 1 else "."
# Instrumente aus dem DISZIPLIN-Soundtrack wiederverwenden (ohne dessen Mix auszufuehren)
SR, DUR = 44100, 180.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
music = np.zeros(N); sfx = np.zeros(N)

def add(buf, sig, t, g=1.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    s = sig[: N - i]; buf[i:i + len(s)] += s * g
def T(d): return np.arange(int(d * SR)) / SR
def lp(x, k):
    k = max(1, int(k)); return np.convolve(x, np.ones(k) / k, "same")
def nfreq(n): return 440 * 2 ** ((n - 69) / 12)

def pad(notes, d, bright=0.3, att=1.2):
    t = T(d); s = np.zeros(len(t))
    for n in notes:
        f = nfreq(n)
        for det in (-0.12, 0.0, 0.12):
            s += np.sin(2 * np.pi * f * (1 + det / 100) * t) + bright * np.sin(2 * np.pi * 2 * f * t) * 0.3
    env = np.minimum(1, t / att) * np.minimum(1, (d - t) / 1.2)
    return s * env / (len(notes) * 3)
def piano(n, d=2.5, v=1.0):
    t = T(d); f = nfreq(n)
    s = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k)) / k for k in (1, 2, 3, 4))
    return s * np.minimum(1, t / 0.004) * v * 0.5
def kick(dec=7):
    t = T(0.4); f = 50 + 120 * np.exp(-t * 30)
    return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec))
def heartbeat():
    return np.concatenate([kick(12) * 0.9, np.zeros(int(0.05 * SR)), kick(12) * 0.6])
def hat():
    t = T(0.06); nz = np.diff(rng.standard_normal(len(t)), prepend=0); return nz * np.exp(-t * 60) * 0.25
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
    return s * ((t * 8) % 1.0 < 0.5) * ((t * 2) % 1.0 < 0.75)
def click():
    t = T(0.08); return rng.standard_normal(len(t)) * np.exp(-t * 80) * 0.8
def tick():
    t = T(0.03); return np.sin(2 * np.pi * 3000 * t) * np.exp(-t * 200) * 0.4
def buzz(d=0.9):
    t = T(d); s = np.sin(2 * np.pi * 170 * t) * (np.sin(2 * np.pi * 17 * t) > 0)
    return lp(s, 3) * ((t % 0.45) < 0.32) * 0.6
def ping():
    t = T(0.9); return (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * np.exp(-t * 6) * 0.4
def paper():
    t = T(0.7); return lp(rng.standard_normal(len(t)), 4) * np.sin(np.pi * t / 0.7) * 0.5
def snap():
    t = T(1.2); s = np.zeros(len(t))
    for k in range(30):
        f = rng.uniform(1500, 6000); t0 = rng.uniform(0, 0.25)
        s += np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - t0) * rng.uniform(8, 25)) * (t >= t0) * 0.08
    return s + rng.standard_normal(len(t)) * np.exp(-t * 18) * 0.7
def cluster(d, notes, g=1.0):
    t = T(d); s = np.zeros(len(t))
    for n in notes:
        f = nfreq(n); vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t + n)
        ph = np.cumsum(f * vib) / SR
        s += lp(2 * (ph % 1.0) - 1, 8)
    return s * np.minimum(1, t / (d * 0.9)) ** 2 * g / len(notes)
def noise_bed(d, k, g):
    nz = lp(rng.standard_normal(int(d * SR)), k); nz /= np.std(nz)
    t = T(d); return nz * np.minimum(1, np.minimum(t, d - t) / 0.5) * g

# ------------------------------------------------ Musik
C, G, Am, Fm = [60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]
# 0..20 hell, sanft
for i, ch in enumerate([C, G, Am, Fm, C]):
    add(music, pad(ch, 4.6, 0.4), 0.3 + i * 4.0, 0.35)
for k, n in enumerate([72, 76, 79, 76, 74, 71, 74, 79, 76, 72, 69, 72, 77, 76, 72, 72]):
    add(music, piano(n, 2.4, 0.6), 0.8 + k * 1.15)
add(music, impact(2.5), 20.0, 0.7)
# 22.5..72 dunkel: Am/F mit Puls
D1, D2 = [45, 52, 57, 60], [41, 48, 53, 56]
t = 22.5; i = 0
while t < 72:
    add(music, pad(D1 if i % 2 == 0 else D2, 4.4, 0.15), t, 0.42); t += 4.0; i += 1
t = 28.0
while t < 64:
    add(music, heartbeat(), t, 0.35); t += 1.0
for k, n in enumerate([69, 68, 64, 69, 68, 64, 60]):
    add(music, piano(n, 3.0, 0.45), 34 + k * 2.0)
# 72..102 grau: verstimmtes, dumpfes Klavier + Drone
add(music, noise_bed(30, 200, 0.05), 72)
for k in range(15):
    n = [64, 63, 60, 59, 57][k % 5]
    add(music, lp(piano(n, 3.0, 0.5) + piano(n + 0.3, 3.0, 0.3), 20), 72.5 + k * 2.0)
add(music, pad([40, 47], 30, 0.0, 3.0), 72, 0.5)
# 102..128 Eskalation
t = 102.0; bpm = 70
while t < 128.1:
    add(music, kick(9), t, 0.6 + 0.4 * (t - 102) / 26)
    if t > 112: add(music, hat(), t + 30 / bpm, 0.6)
    t += 60 / bpm; bpm = min(150, bpm + 2.6)
add(music, cluster(26, [45, 46, 52, 53, 57, 58], 0.9), 102.2, 0.5)
add(music, pad([33, 40], 26, 0.0, 6.0), 102.2, 0.8)
add(music, whoosh(4.5, True), 119.0, 0.4)
for tt in (113.0, 118.0, 123.5): add(music, impact(1.8), tt, 0.6)
add(music, impact(3.0), 128.2, 0.0)
# 130..152 Stille, einzelne Toene
for k, n in enumerate([64, 60, 57, 0, 64, 65, 64]):
    if n: add(music, piano(n, 4.0, 0.4), 134 + k * 2.4)
add(music, pad([45, 52], 8.0, 0.0, 2.0), 149, 0.25)
# 152..180 Hoffnung: Dur, Aufbruch
prog = [Fm, C, G, Am, Fm, C, G, C]
for i, ch in enumerate(prog):
    add(music, pad([n + 12 for n in ch], 3.9, 0.6), 152.0 + i * 3.5, 0.32)
    add(music, pad([ch[0] - 12], 3.9, 0.0), 152.0 + i * 3.5, 0.45)
for k, n in enumerate([72, 74, 76, 79, 76, 74, 72, 74, 76, 81, 79, 76, 77, 76, 74, 72]):
    add(music, piano(n, 2.6, 0.55), 153.0 + k * 1.15)
t = 163.0
while t < 172:
    add(music, kick(8), t, 0.35); add(music, hat(), t + 0.27, 0.5); t += 0.545
add(music, impact(4.0), 172.0, 0.6)
add(music, pad([48, 55, 60, 64], 8.0, 0.3), 172.0, 0.45)

# ------------------------------------------------ Geraeusche
add(sfx, buzz(), 14.9, 0.5)
add(sfx, whoosh(0.4), 22.4, 0.2)
for tt, _, _ in [(0, 0, 0), (4, 0, 0), (8, 0, 0), (12, 0, 0)][1:]:
    add(sfx, whoosh(0.35), 48 + tt - 0.15, 0.35); add(sfx, tick(), 48 + tt, 0.8)
add(sfx, alarm(3.4), 64.6, 0.6); add(sfx, click(), 67.5, 0.8)
add(sfx, buzz(), 73.0, 0.55); add(sfx, whoosh(0.3), 78.2, 0.3)
for tt in (85.0, 89.0, 93.0): add(sfx, paper(), tt, 0.45)
add(sfx, impact(1.2), 110.6, 0.6)  # Ruck am Kabel
add(sfx, click(), 132.0, 0.9)      # Bildschirm aus
add(sfx, noise_bed(20, 300, 0.03), 131)
add(sfx, click(), 143.3, 0.5); add(sfx, snap(), 143.4, 0.9); add(sfx, impact(1.5), 143.4, 0.4)
add(sfx, whoosh(1.2), 153.0, 0.3)  # Vorhang
for k in range(10): add(sfx, tick(), 158.4 + k * 0.14, 0.25)  # Tippen
add(sfx, ping(), 160.2, 0.6); add(sfx, ping(), 161.4, 0.5)
for k in range(int(9 * 2.9)): add(sfx, click(), 163 + k / 2.9, 0.1)

# ------------------------------------------------ Stimmen (ElevenLabs, folgt)
# (zeit, datei, gain, opts) – Zeiten = Textanzeige im Film
PLACE = [
    (29.6, "stimme_00", 1.0, {"demonic": True}),  # Nur ein kurzer Blick.
    (34.6, "stimme_01", 1.0, {"demonic": True}),  # Niemand merkt es.
    (40.1, "stimme_02", 1.0, {"demonic": True}),  # Du hast es dir verdient.
    (49.6, "stimme_03", 1.0, {"demonic": True}),  # Nur noch ein Video.
    (57.1, "stimme_04", 1.0, {"demonic": True}),  # Nur noch eine Stunde.
    (87.6, "stimme_05", 1.0, {"demonic": True}),  # Die brauchst du nicht.
    (95.1, "stimme_06", 1.0, {"demonic": True}),  # Du hast ja mich.
    (113.1, "stimme_07", 0.8, {"demonic": True}), # Du brauchst mich.
    (118.1, "stimme_08", 1.0, {"demonic": True}), # Du brauchst mich.
    (123.6, "stimme_09", 1.2, {"demonic": True}), # DU BRAUCHST MICH.
    (145.3, "stimme_10", 0.6, {"demonic": True}), # Du kommst zurück.
    (134.6, "jonas_00", 0.9, {}),                 # Wann hab ich aufgehört zu leben?
    (149.5, "jonas_01", 0.9, {}),                 # Nein.
    (164.1, "erz_00", 1.0, {"reverb": 0.25}),     # Das echte Leben ist langsamer.
    (168.5, "erz_01", 1.0, {"reverb": 0.25}),     # Aber es ist echt.
]
VDIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "stimmen")
vox = np.zeros(N)
if os.path.isdir(VDIR):
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "stimmen-elevenlabs"))
    import voicemix
    voicemix.DIR = VDIR
    vox = voicemix.build([p for p in PLACE if os.path.exists(os.path.join(VDIR, p[1] + ".flac"))], N, SR)

# ------------------------------------------------ Mix
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
if np.any(vox):
    import voicemix
    duck = voicemix.duck_env(vox, SR, 0.55)
    mix = 0.6 * norm(music) * duck + 0.5 * norm(sfx) * (0.5 + 0.5 * duck) + 0.9 * norm(vox)
else:
    mix = 0.6 * norm(music) + 0.5 * norm(sfx)
# kurze Stille nach dem Hoehepunkt
i0, i1 = int(128.2 * SR), int(130.3 * SR)
mix[i0:i1] *= np.linspace(0.0, 0.0, i1 - i0); mix[i0 - 400:i0] *= np.linspace(1, 0, 400)
mix = np.tanh(mix * 1.1); mix = mix / np.max(np.abs(mix)) * 0.9
fo = int(1.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([mix, np.roll(mix, 200)], 1)
with wave.open(os.path.join(OUT, "audio.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print("ok")
