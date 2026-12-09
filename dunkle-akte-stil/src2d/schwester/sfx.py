"""Sounddesign ganzer Film (alles synthetisch): Musikbett, Summen, Pfanne, Handy, Schock, Schritte, Tuer.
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


# ===== Akt 2-5 =====
def sh(name): return [s for s in T["shots"] if s["name"] == name]
def fl(name, flag, k=0): return sh(name)[k]["flags"][flag]
S2 = shot("bedKnock")["t0"]; END = shot("theEnd")["t0"]
# Bett kommt nach der Stille zurueck, Intensitaet je Einstellung
INT = {"bedKnock": .5, "closetOpen": .6, "lenaPsst": .5, "slats": .7, "closetLena": .8, "burstOut": 1.6, "holdCloset": 1.5,
       "climbOut": 1.0, "roomFight": 1.7, "windowJump": 1.6, "legsGrass": .9, "houseLook": .7, "houseCall": .7, "houseBurst": 1.5,
       "fusedClose": 1.8, "streetLights": 1.6, "grabbed": 1.6, "rearWindow": 1.1, "carInside": 1.7, "underCar": 1.0, "seat": .8,
       "drive": .8, "radio": .6, "driveCity": .9, "driveBridge": 1.0, "bridgeCall": 1.1, "bridgeBang": 1.5, "lenaReal": .7,
       "bridgeLine": 1.4, "bridgeFire": 1.7, "embers": .5, "lenaEnd": .45, "theEnd": .3}
lv = np.zeros(n, dtype=np.float32); tn = np.zeros(n, dtype=np.float32)
for s_ in T["shots"]:
    if s_["t0"] < S2 - 0.01: continue
    g = INT.get(s_["name"], .8); i0, i1 = int(s_["t0"] * SR), min(n, int(s_["t1"] * SR))
    lv[i0:i1] = g; tn[i0:i1] = max(0, g - 0.9)
lv = lp(lv, 1.2); tn = lp(tn, 1.5)
out += ((drone * 0.05 + air * 0.055) * lv * env(S2, D, 2.0, 2.5)).astype(np.float32)
out += (ten * 0.016 * tn).astype(np.float32)

def knock(t0, g=0.5):
    tt = np.arange(int(0.3 * SR)) / SR
    add(out, (np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 30) + bp(rng.standard_normal(len(tt)), 300, 1800) * np.exp(-tt * 45)).astype(np.float32), t0, g)
def shotgun(t0, g=0.55):
    tt = np.arange(int(0.9 * SR)) / SR
    x = rng.standard_normal(len(tt)) * np.exp(-tt * 22) + lp(rng.standard_normal(len(tt)), 600) * np.exp(-tt * 5) * 0.8 + np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 9)
    add(out, x.astype(np.float32), t0, g)
def gun(t0, g=0.6):
    """Pistolenschuss: harter Knall, Druck im Bass, kurzer Hall. Zeiten = Muendungsfeuer im Bild."""
    tt = np.arange(int(1.1 * SR)) / SR; nz = rng.standard_normal(len(tt))
    x = nz * np.exp(-tt * 70) * 1.6 + bp(nz, 800, 5000) * np.exp(-tt * 28) * 1.2 + lp(nz, 500) * np.exp(-tt * 6) * 0.9 + np.sin(2 * np.pi * (70 - 25 * np.minimum(tt * 8, 1)) * tt) * np.exp(-tt * 12) * 1.3
    x[int(0.11 * SR):] += (bp(nz, 400, 2500) * np.exp(-tt * 4.5))[: len(tt) - int(0.11 * SR)] * 0.35
    add(out, np.tanh(x * 1.2).astype(np.float32), t0, g)
def bedseg(x, t0, t1, g, a=0.4, r=0.4):
    global out
    out += (x * g * env(t0, t1, a, r)).astype(np.float32)
def steps(t0, t1, dt=0.24, g=0.22):
    k = 0; tt0 = t0
    while tt0 < t1: thump(tt0, g * (1 if k % 2 else .8), 95 if k % 2 else 72); tt0 += dt; k += 1
def click(t0, g=0.25):
    tt = np.arange(int(0.08 * SR)) / SR
    add(out, (bp(rng.standard_normal(len(tt)), 1500, 6000) * np.exp(-tt * 90)).astype(np.float32), t0, g)

# Akt 2: Klopfen, Schrank, Kampf, Sprung
b = shot("bedKnock"); [knock(b["t0"] + 0.5 + i * 0.32) for i in range(3)]; [knock(b["t0"] + 3.6 + i * 0.32, .4) for i in range(3)]
ping(fl("closetOpen", "hand") - 0.1) if False else knock(fl("closetOpen", "hand"), .25)
hit(fl("closetLena", "neck"), 0.3); hit(fl("closetLena", "mouth"), 0.42)
bo = shot("burstOut"); scream(bo["t0"], 2.4, 0.1); knock(bo["t0"] + 2.2, .9)
hc = shot("holdCloset"); tt0 = hc["t0"] + 0.3
while tt0 < hc["t1"]: knock(tt0, .45 + .3 * (tt0 > fl("holdCloset", "strong"))); tt0 += 0.55 if tt0 < fl("holdCloset", "jump") else 0.3
hit(fl("holdCloset", "eyes"), 0.22); hit(fl("holdCloset", "jump"), 0.3)
rf = shot("roomFight"); knock(rf["t0"] + 0.3, .9); hit(fl("roomFight", "second"), 0.35)
scream(fl("roomFight", "second") + .3, 5.5, 0.09); scream(fl("roomFight", "second") + 1.1, 5.0, 0.07)
hit(fl("roomFight", "leap"), 0.4)
wj = shot("windowJump"); shotgun(wj["t0"] + 0.5, .25); bedseg(bp(noise, 300, 2500), wj["t0"] + .6, wj["t1"], .12, .2, .1)
lg = shot("legsGrass"); hit(lg["t0"], 0.4); click(fl("legsGrass", "crack"), .9); knock(fl("legsGrass", "crack"), .6)
# Nachtluft/Grillen draussen
cr = bp(noise, 3800, 5200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 17 * t))) * (np.sin(2 * np.pi * 0.9 * t) > 0)
bedseg(cr, lg["t0"], shot("carInside")["t0"], 0.02, 1.5, 1)
# Akt 3: Notruf, Ausbruch, Polizei, Auto
hc_ = shot("houseCall"); [bedseg(np.sin(2 * np.pi * 425 * t), fl("houseCall", "call") - 2.6 + i * 1.3, fl("houseCall", "call") - 2.0 + i * 1.3, .03, .02, .02) for i in range(2)]
bedseg(bp(noise, 400, 3000), fl("houseCall", "call"), fl("houseCall", "still"), 0.015, .1, .1)
hb = shot("houseBurst"); shotgun(hb["t0"] + 0.2, .4); hit(hb["t0"] + 0.2, .35); scream(hb["t0"] + .4, 4.5, .09); steps(fl("houseBurst", "runs"), hb["t1"], .2, .25)
hit(shot("fusedClose")["t0"], .45)
sl_ = shot("streetLights")
sir = np.sin(2 * np.pi * np.cumsum(650 + 250 * np.sign(np.sin(2 * np.pi * 0.9 * t))) / SR)
bedseg(lp(sir, 1800), sl_["t0"], fl("streetLights", "attack") + 1, 0.035, 2.5, 1.5)
[gun(fl("streetLights", "shoot") + d_, .6) for d_ in (0, .35, .8, 1.5, 2.1)]
hit(fl("streetLights", "attack"), .4); scream(fl("streetLights", "attack"), 3.5, .09)
hit(shot("grabbed")["t0"], .35)
rw = shot("rearWindow"); eng = lp(np.sign(np.sin(2 * np.pi * np.cumsum(48 + 6 * np.sin(2 * np.pi * .3 * t)) / SR)), 260) + lp(noise, 300) * 1.2
bedseg(eng, rw["t0"], shot("carInside")["t0"] + 4.5, 0.05, .6, .3)
hit(fl("rearWindow", "jump"), .4)
ci = shot("carInside"); bedseg(bp(noise, 900, 3500), fl("carInside", "swerve"), fl("carInside", "swerve") + 2.2, .12, .1, 1.2)
[gun(fl("carInside", "shot") + d_, .65) for d_ in (0, .45, .9)]; hit(fl("carInside", "claws"), .4); scream(fl("carInside", "claws"), 4, .09)
hit(fl("carInside", "grab"), .3); [gun(fl("carInside", "fire") + d_, .8) for d_ in (0, .5, 1.0, 1.5, 2.0)]; click(fl("carInside", "click"), .7)
uc = sh("underCar"); steps(fl("underCar", "cop"), fl("underCar", "chase"), .3, .2); scream(fl("underCar", "chase"), 3.2, .08); hit(fl("underCar", "chase") + .2, .3)
# Akt 4: unter dem Auto, Krallen, Flucht
f4 = uc[1]["flags"]; hit(f4["m"], .3); hit(f4["claw1"], .35); hit(f4["claw2"], .35)
[click(f4["claw1"] + d_, .5) for d_ in (0, .15, .3)]; [click(f4["claw2"] + d_, .5) for d_ in (0, .15, .3)]
steps(f4["walk"], f4["bend"], .55, .2); hit(f4["near"], .4); gun(f4["cop2"], .55); gun(f4["cop2"] + .6, .55); [gun(fl("underCar", "chase") + d_, .4) for d_ in (.6, 1.2, 1.9)]; scream(f4["cop2"] + .3, 2.5, .08)
steps(f4["out"], uc[1]["t1"], .22, .22)
se = shot("seat"); knock(se["t0"] + .4, .7); bedseg(lp(noise, 500) + eng * .3, se["t0"] + 2.5, se["t0"] + 4, .12, .2, .8)
# Fahrt: Motor in jeder Fahr-/Funk-Einstellung, Funkrauschen
D0 = se["t0"] + 3.5; D1 = shot("bridgeCall")["t0"] + 1.2
eng2 = lp(np.sign(np.sin(2 * np.pi * np.cumsum(62 + 14 * np.clip((t - D0) / 40, 0, 1) + 3 * np.sin(2 * np.pi * .21 * t)) / SR)), 300) + lp(noise, 350) * 1.5
bedseg(eng2, D0, D1, 0.04, 1.5, 1.0)
for r_ in sh("radio"):
    bedseg(bp(noise, 800, 3200), r_["t0"], r_["t1"], .03, .05, .05); click(r_["t0"], .35); click(r_["t1"] - .05, .3)
dr = sh("drive"); f_s = [d_ for d_ in dr if "slip" in d_["flags"]][0]["flags"]["slip"]; bedseg(bp(noise, 900, 3500), f_s, f_s + 1.5, .1, .1, .9)
f_r = [d_ for d_ in dr if "runner" in d_["flags"]][0]["flags"]; hit(f_r["runner"], .35); steps(f_r["runner"], f_r["gas"] + 1.5, .16, .16)
ru = [r_ for r_ in sh("radio") if "unit4" in r_["flags"]][0]; [shotgun(ru["t0"] + .6 + d_, .22) for d_ in (0, .4, 1.1)]; scream(ru["t0"] + 1.6, 2.2, .05)
# Akt 5: Bruecke, Feuer, Ende
bc = shot("bridgeCall"); bedseg(bp(noise, 900, 3500), bc["t0"], bc["t0"] + 1.2, .1, .1, .8); hit(bc["t0"] + .2, .3)
steps(fl("bridgeCall", "walk"), bc["t1"], .6, .18)
bb = shot("bridgeBang"); [shotgun(bb["t0"] + d_, .6) for d_ in (.2, .6, 1.1)]; hit(fl("bridgeBang", "fall"), .35)
bedseg(lp(sir, 1800), fl("bridgeBang", "cops"), shot("embers")["t0"], 0.02, 1.5, 3)
bl = shot("bridgeLine"); [gun(fl("bridgeLine", "shoot") + d_, .6) for d_ in (0, .3, .7, 1.2, 1.6)]
fire_t = fl("bridgeLine", "fire"); hit(fire_t, .45)
fcr = bp(noise * (rng.random(n) > 0.97), 800, 6000) * 2.5 + lp(noise, 700) * 1.2
bedseg(fcr, fire_t, shot("lenaEnd")["t1"], .09, .6, 4); 
out += (fcr * 0.1 * env(fire_t, shot("embers")["t0"], .5, 2.5)).astype(np.float32)
scream(fire_t + .3, 4.0, .1)
bf = sh("bridgeFire"); f1 = bf[1]["flags"]; [gun(f1["shoot"] + d_, .6) for d_ in (0.3, .7, 1.3, 2.4, 3.6)]; [gun(bf[2]["flags"]["back"] + d_, .6) for d_ in (.15, .45, .75)]
scream(f1["down"] + .5, 6, .08); hit(f1["climb"], .4); hit(bf[2]["t0"], .5); scream(bf[2]["t0"], 1.2, .1)

# Ducking unter der Stimme, Mix
e = lp(np.abs(voice), 6); duck = 1 - 0.45 * np.clip(e / 0.05, 0, 1)
mixd = voice * 1.0 + out * duck
mixd = np.tanh(mixd * 1.25) / np.tanh(1.25)
mixd /= max(1e-6, np.max(np.abs(mixd))) / 0.92
sf.write(f"{B}/mix.wav", np.stack([mixd, mixd], 1).astype(np.float32), SR)
print("mix ok", D, "slam", round(slam, 2), "mouth", t_mouth)
