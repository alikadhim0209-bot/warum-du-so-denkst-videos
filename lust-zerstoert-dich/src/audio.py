"""Soundtrack LUST ZERSTÖRT DICH (DE): Musik + Geraeusche synthetisch, Stimmen aus ../stimmen/*.flac (falls vorhanden).
Aufruf: python3 audio.py <arbeitsordner>  -> <ordner>/audio.wav"""
import os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.argv_out = sys.argv[1] if len(sys.argv) > 1 else "."
OUT = sys.argv_out
sys.argv = [sys.argv[0], "/dev/null"]
# Instrumente aus dem anderen Soundtrack (nur Funktionen, die Datei wird nicht ausgefuehrt)
import importlib.util
_spec = importlib.util.spec_from_file_location("nva", os.path.join(HERE, "..", "..", "nur-noch-ein-video", "src", "audio.py"))
src = open(os.path.join(HERE, "..", "..", "nur-noch-ein-video", "src", "audio.py")).read()
lib = src.split("# ------------------------------------------------ Musik")[0]
ns = {"__file__": os.path.join(HERE, "x.py")}
exec(lib, ns)
SR = ns["SR"]; DUR = 200.0; N = int(SR * DUR)
music = np.zeros(N); sfx = np.zeros(N)
g = ns
T, lp, nfreq = g["T"], g["lp"], g["nfreq"]
pad, piano, kick, heartbeat, hat = g["pad"], g["piano"], g["kick"], g["heartbeat"], g["hat"]
impact, whoosh, click, tick, buzz, ping, paper, snap, cluster, noise_bed = (g[k] for k in
    ("impact", "whoosh", "click", "tick", "buzz", "ping", "paper", "snap", "cluster", "noise_bed"))
rng = np.random.default_rng(3)

def add(buf, sig, t, gg=1.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    s = sig[: N - i]; buf[i:i + len(s)] += s * gg

def bounce():
    t = T(0.25); return np.sin(2 * np.pi * (120 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 22) * 0.9
def clap():
    t = T(0.15); return rng.standard_normal(len(t)) * np.exp(-t * 40) * 0.8
def knock():
    t = T(0.18); return np.tanh(3 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 30) + rng.standard_normal(len(t)) * np.exp(-t * 60) * 0.3)
def step():
    t = T(0.12); return lp(rng.standard_normal(len(t)), 10) * np.exp(-t * 40) * 0.8

C, G, Am, Fm = [60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]
# ------------------------------------------------ Musik
# 0..15 locker, warm (Chill-Beat)
t = 0.0; i = 0
while t < 15:
    ch = [C, G, Am, Fm][i % 4]
    add(music, pad(ch, 3.0, 0.4, 0.3), t, 0.3)
    for k, off in enumerate((0, 0.75, 1.5, 2.25)):
        add(music, piano(ch[k % 3] + 12, 1.2, 0.35), t + off)
    add(music, kick(9), t, 0.35); add(music, kick(9), t + 1.5, 0.35)
    for k in range(6): add(music, hat(), t + 0.25 + k * 0.5, 0.4)
    t += 3.0; i += 1
# 15..31 Nacht, Entdeckung, Wohlgefuehl
add(music, pad([45, 52, 57], 10, 0.1), 15.0, 0.35)
add(music, pad([48, 55, 60, 64, 67], 6.5, 0.7, 2.5), 24.6, 0.45)   # Wohlgefuehl-Schwall
add(music, pad([45, 52, 57], 4, 0.1), 29.0, 0.3)
# 31.5..43 Alltag, unruhig
for k in range(6): add(music, pad([[57, 60, 64], [53, 57, 60]][k % 2], 2.2, 0.2), 31.5 + k * 1.9, 0.25)
# 43..75 dunkel
t = 43.0; i = 0
while t < 75:
    add(music, pad([45, 52, 57, 60] if i % 2 == 0 else [41, 48, 53, 56], 4.4, 0.15), t, 0.42); t += 4.0; i += 1
t = 53.0
while t < 70:
    add(music, heartbeat(), t, 0.3 if not (60 <= t < 65) else 0.7); t += 0.9 if t < 60 else 0.7
# 75..103 traurig
for k, n in enumerate([64, 62, 60, 59, 57, 59, 60, 55, 57, 60, 59, 57, 55, 57]):
    add(music, piano(n, 3.0, 0.5), 75.5 + k * 1.95)
add(music, pad([45, 52], 28, 0.0, 3.0), 75, 0.45)
# 103..113 fast still
add(music, pad([45, 52], 4, 0.0, 2.0), 103, 0.2)
# 113..145 Rueckfall, Druck
add(music, pad([33, 40], 16, 0.0, 2.0), 114.8, 0.6)
add(music, cluster(14, [45, 46, 52, 53], 0.8), 115, 0.3)
add(music, piano(57, 5, 0.7), 129.0); add(music, piano(60, 5, 0.5), 129.0); add(music, piano(64, 5, 0.4), 129.0)
add(music, cluster(11, [45, 46, 52, 53, 57, 58], 1.0), 134.0, 0.45)
add(music, whoosh(3.0, True), 139.0, 0.35); add(music, impact(2.0), 142.0, 0.5)
# 145..157 Wendung, hoffnungsvoll
for i, ch in enumerate([Fm, C, G, Am]):
    add(music, pad([n + 12 for n in ch], 3.2, 0.5), 146.5 + i * 2.6, 0.3)
add(music, piano(72, 2.5, 0.6), 152.2); add(music, piano(76, 2.5, 0.6), 152.6); add(music, piano(79, 3, 0.6), 153.0)
# 157..175 Kampf, leiser werdend
for k in range(6):
    add(music, pad([45, 52, 57], 2.6, 0.1), 157 + k * 2.5, 0.35 * (1 - k * 0.12))
# 175..189 Triumph
t = 175.0; i = 0
while t < 189:
    ch = [C, G, Am, Fm][i % 4]
    add(music, pad([n + 12 for n in ch], 2.3, 0.6), t, 0.32)
    add(music, pad([ch[0] - 12], 2.3, 0.0), t, 0.45)
    add(music, kick(8), t, 0.5); add(music, kick(8), t + 1.0, 0.45)
    for k in range(4): add(music, hat(), t + 0.25 + k * 0.5, 0.5)
    t += 2.0; i += 1
for k, n in enumerate([72, 76, 79, 81, 79, 76, 77, 76, 74, 72, 74, 76]):
    add(music, piano(n, 2.0, 0.55), 177.5 + k * 0.95)
# 189..200 Abspann
add(music, pad([48, 55, 60, 64], 11, 0.3), 189, 0.4)

# ------------------------------------------------ Geraeusche
add(sfx, noise_bed(9.5, 60, 0.05), 0)
for tt in (0.4, 0.8): add(sfx, bounce(), tt, 0.6)
add(sfx, bounce(), 2.3, 0.4); add(sfx, clap(), 2.9, 0.7)
for k in range(8): add(sfx, step(), 4.0 + k * 0.4, 0.3)
for k in range(10): add(sfx, step(), 9.6 + k * 0.42, 0.3)
for k in range(8): add(sfx, tick(), 15.2 + k * 0.5, 0.5)
for k in range(10): add(sfx, tick(), 19.2 + k * 0.28, 0.25)
add(sfx, whoosh(0.5, True), 21.6, 0.4); add(sfx, buzz(0.4), 22.0, 0.5)   # Fund-Glitch
for k in range(8): add(sfx, tick(), 29.1 + k * 0.5, 0.4)
for k in range(9): add(sfx, step(), 39.1 + k * 0.45, 0.35)
add(sfx, whoosh(1.2), 43.4, 0.3)
for k in range(9): add(sfx, tick(), 71.4 + k * 0.2, 0.3)
add(sfx, ping(), 73.3, 0.4)
for k in range(14): add(sfx, bounce(), 75.2 + k * 0.52, 0.35)
add(sfx, ping(), 80.6, 0.6)
for k in range(12): add(sfx, step(), 85.2 + k * 0.4, 0.25)
add(sfx, click(), 106.2, 0.9)
add(sfx, whoosh(1.0), 108.0, 0.3)
for k in range(3): add(sfx, knock(), 121.1 + k * 0.3, 0.9)
add(sfx, whoosh(0.8), 122.2, 0.3)
for k in range(16): add(sfx, tick(), 147.6 + k * 0.17, 0.3)
add(sfx, ping(), 150.4, 0.5); add(sfx, ping(), 152.2, 0.7)
for k in range(6): add(sfx, whoosh(0.4), 157 + k * 2.5 - 0.1, 0.25)
add(sfx, snap(), 170.4, 1.0); add(sfx, impact(1.8), 170.4, 0.5)
for k in range(5): add(sfx, bounce(), 175.1 + k * 0.29, 0.4)
add(sfx, impact(1.2), 177.2, 0.4); add(sfx, bounce(), 177.8, 0.6); add(sfx, bounce(), 178.4, 0.4)
add(sfx, clap(), 185.8, 0.8)

# ------------------------------------------------ Stimmen (ElevenLabs)
DEM = {"demonic": True}
PLACE = [  # (zeit, datei, gain, opts)
    (22.4, "fig_00", 0.8, DEM),   # nur eins. nur mal sehen.
    (29.4, "fig_01", 0.9, DEM),   # nur einmal.
    (45.7, "fig_02", 1.0, DEM),   # los.
    (48.1, "fig_03", 1.0, DEM),   # niemand wird es erfahren.
    (50.7, "fig_04", 1.0, DEM),   # du hast es verdient.
    (65.4, "fig_05", 1.0, DEM),   # noch eins.
    (116.1, "fig_06", 1.0, DEM),  # du brauchst mich.
    (134.6, "fig_01", 1.0, DEM),  # nur einmal.
    (137.1, "fig_05", 1.0, DEM),  # noch eins.
    (139.5, "fig_06", 1.1, DEM),  # du brauchst mich.
    (158.6, "fig_01", 0.9, DEM), (161.1, "fig_05", 0.7, DEM), (164.05, "fig_06", 0.5, DEM), (166.1, "fig_07", 0.35, DEM),
    (12.2, "held_00", 0.9, {}),   # hey.
    (12.8, "lena_00", 0.9, {}),   # hey.
    (32.4, "lehrer_00", 0.3, {}), # … und deshalb … (leise, unter dem Erzaehler)
    (35.9, "lehrer_01", 0.9, {}), # Hörst du zu?
    (88.1, "lena_01", 0.9, {}),   # hey!
    (109.7, "held_01", 0.9, {}),  # fertig. nie wieder.
    (124.1, "tim_00", 0.9, {}),   # wir vermissen dich, bro.
]
# Erzaehler (Nils Parler), Startzeiten aus narr.py
sys.path.insert(0, HERE)
from narr import LINES as NARR
for k, (t0, _, _) in enumerate(NARR):
    PLACE.append((t0, f"erz_{k:02d}", 0.85, {"reverb": 0.12}))
VDIR = os.path.join(HERE, "..", "stimmen")
vox = np.zeros(N)
if os.path.isdir(VDIR):
    sys.path.insert(0, os.path.join(HERE, "..", "..", "stimmen-elevenlabs"))
    import voicemix
    voicemix.DIR = VDIR
    vox = voicemix.build([p for p in PLACE if os.path.exists(os.path.join(VDIR, p[1] + ".flac"))], N, SR)

def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
if np.any(vox):
    import voicemix
    duck = voicemix.duck_env(vox, SR, 0.75)
    mix = 0.42 * norm(music) * duck + 0.38 * norm(sfx) * (0.4 + 0.6 * duck) + 1.0 * norm(vox)
else:
    mix = 0.6 * norm(music) + 0.5 * norm(sfx)
mix = np.tanh(mix * 1.1); mix = mix / np.max(np.abs(mix)) * 0.9
fo = int(2.0 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([mix, np.roll(mix, 200)], 1)
with wave.open(os.path.join(OUT, "audio.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print("ok")
