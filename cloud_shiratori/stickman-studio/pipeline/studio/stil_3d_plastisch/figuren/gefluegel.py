# -*- coding: utf-8 -*-
"""tiere01 - Hahn, Rivalen-Hahn, Huehner (pycairo-Sprites, Seitenansicht nach Bild-rechts; spiegel=True nach links).

Eigenes Vogel-Skelett: Rumpf (kipp um die Rumpfmitte), Huefte -> Knie (nach vorn, im Gefieder) -> Fersengelenk (knickt nach hinten)
-> Lauf (gelb, Sporn beim Hahn) -> Zehen (3 vorn, 1 hinten), Hals (Laenge + Winkel) -> Kopf (Kamm, Kehllappen, Schnabel mit
Unterschnabel am Gelenk), Fluegel als Faecher aus 7 Federn am Schultergelenk (angelegt ... ganz offen), Schwanz (Hahn: Sichelfedern).

    from gefluegel import zeichne_vogel
    zeichne_vogel("hahn", dict(aktion="hacken", t=0.4, mimik="wuetend"), "h.png")

Arten (ART): hahn (weiss, orange-roter Halskragen, roter Kamm, gruen-schwarze Sichelfedern) | hahn2 (Rivale: schwarz-golden, Lauf grau) |
             huhn (braun, kleiner Kamm) | huhn2 (weiss) | huhn3 (schwarz mit hellen Sprenkeln) | huhn4 (rotbraun)
Aktionen:  stehen | gehen (u m) | rennen (u m) | picken (ruhig, gelassen weiterpicken; takt) | hacken (auf die Scheibe, schnell; takt) |
           plustern (u 0..1: Federn gestraeubt, Fluegel ab) | kraehen (Kopf hoch, Schnabel auf) | zetern (Schnabel weit, Fluegel hoch) |
           gackern (gemeiner Seitenblick, Schnabel auf/zu) | schubsen (u 0..1: Brust-Rempler nach vorn) |
           kaempfen (u 0..1 Sprung, Krallen vor, Fluegel schlagen mit t) | erschoepft (schwankt) | muede (leer, Kamm schlaff) |
           liegen (umgekippt, Fuesse in der Luft) | stange (sitzt nachts auf der Stange, Fusspunkt = Oberkante der Stange; mimik gruebeln) |
           achselzucken (u 0..1: Fluegel kurz hoch und wieder an)
Mimik:     neutral | wuetend | gemein | gelassen | schreck | erschoepft | muede | gruebeln (Augen weit offen, Augenringe) | stolz
Weitere:   t, spiegel, groesse (Std. je Art), licht, schnabel 0..1, fluegel 0..1, kopf (Grad), plustern 0..1, kamm_schlaff 0..1,
           augenringe 0..1, federn 0..1 (lose Federn fliegen ums Tier), federn_fehlen 0..1 (zerrupft), spiegelbild=True (blass/blaeulich,
           etwas durchsichtig - fuer das Bild in der Scheibe; dazu spiegel umkehren), schatten.
Meta:      kopf_kasten, kopf, schnabel (Spitze), auge, kamm_oben, fuss_l/r, brust, hoehe_m.
"""
import math

import cairo

import tier_basis as TB
from tier_basis import add, rot, weich, klemm, lerp

ART = {
    "hahn": dict(g=1.0, koerper="#f4eee4", koerper_d="#cfc4bb", kragen="#e47a2e", kragen_d="#b4501f", fluegel="#efe3d2",
                 fluegel_spitze="#c96a2e", schwanz="#1e3a33", schwanz_h="#4a9a76", kamm="#e3392e", kamm_gr=1.0, lappen=1.0,
                 schnabel="#f2b431", bein="#f0b437", sichel=True, sporn=True, gesicht="#ef6a55"),
    "hahn2": dict(g=1.02, koerper="#2e272c", koerper_d="#1c171b", kragen="#e6ad45", kragen_d="#a8731f", fluegel="#352d33",
                  fluegel_spitze="#c98f2c", schwanz="#141d1a", schwanz_h="#2f7a5c", kamm="#d9302a", kamm_gr=1.1, lappen=1.1,
                  schnabel="#d9a03a", bein="#7a828c", sichel=True, sporn=True, gesicht="#e85848"),
    "huhn": dict(g=0.82, koerper="#a9683a", koerper_d="#7a4524", kragen="#cf914e", kragen_d="#9c6230", fluegel="#94582f",
                 fluegel_spitze="#5e3418", schwanz="#6b3a20", schwanz_h="#9a6238", kamm="#e3493a", kamm_gr=0.45, lappen=0.45,
                 schnabel="#efb43a", bein="#ecb33c", sichel=False, sporn=False, gesicht="#ec7262"),
    "huhn2": dict(g=0.80, koerper="#f3eee5", koerper_d="#d2c9bf", kragen="#f6f1ea", kragen_d="#d6ccc0", fluegel="#ece4d8",
                  fluegel_spitze="#cfc3b5", schwanz="#e9e1d5", schwanz_h="#ffffff", kamm="#e3493a", kamm_gr=0.5, lappen=0.5,
                  schnabel="#efb43a", bein="#ecb33c", sichel=False, sporn=False, gesicht="#ec7262"),
    "huhn3": dict(g=0.80, koerper="#3d363b", koerper_d="#262125", kragen="#5a5257", kragen_d="#332c31", fluegel="#433b41",
                  fluegel_spitze="#2a2428", schwanz="#2a2428", schwanz_h="#5d6a66", kamm="#e3493a", kamm_gr=0.5, lappen=0.5,
                  schnabel="#d9a63c", bein="#8a8f96", sichel=False, sporn=False, gesicht="#ec7262", sprenkel="#eee6dc"),
    "huhn4": dict(g=0.84, koerper="#b9592f", koerper_d="#86391b", kragen="#db8a44", kragen_d="#a2561f", fluegel="#a44c27",
                  fluegel_spitze="#6e2d14", schwanz="#4a2416", schwanz_h="#7d4428", kamm="#e3493a", kamm_gr=0.5, lappen=0.5,
                  schnabel="#efb43a", bein="#ecb33c", sichel=False, sporn=False, gesicht="#ec7262"),
}

TINTE = TB.TINTE
B0 = (0.0, 0.29)            # Rumpfmitte (stehend)
HUEFTE_L = (0.0, -0.085)
OB, UB, LAUF = 0.07, 0.075, 0.10
HALS_L = (0.11, 0.055)


def _pose(z, t, a):
    akt = z.get("aktion", "stehen")
    std = {"hacken": "wuetend", "plustern": "wuetend", "zetern": "wuetend", "kaempfen": "wuetend", "schubsen": "wuetend",
           "erschoepft": "erschoepft", "muede": "muede", "liegen": "erschoepft", "stange": "gruebeln", "gackern": "gemein",
           "picken": "gelassen", "kraehen": "stolz", "achselzucken": "gelassen"}.get(akt, "neutral")
    mim = z.get("mimik", std)
    atem = math.sin(t * 2.4)
    p = dict(akt=akt, mimik=mim, kipp=math.radians(8), B=(B0[0], B0[1] + 0.004 * atem), hals_w=math.radians(72), hals_l=0.15,
             kopf=0.0, schnabel=0.0, fluegel=0.0, plustern=0.0, kamm_schlaff=0.0, schwanz_w=0.0, roll=0.0,
             fuss={"l": (0.035, 0.0), "r": (-0.035, 0.0)}, fuss_hub={"l": 0.0, "r": 0.0}, zehen_krumm=0.0, beine_steif=False,
             sitz=False, augen_zu=False)
    f = p["fuss"]
    if akt in ("gehen", "rennen"):
        u = float(z.get("u", 0.0))
        sl = 0.16 if akt == "gehen" else 0.26
        cyc = u / (sl * 2)
        for k, ph in (("l", 0.0), ("r", 0.5)):
            c = (cyc + ph) % 1.0
            if c < 0.55:
                dx, hub = sl / 2 - sl * c / 0.55, 0.0
            else:
                q = (c - 0.55) / 0.45
                dx, hub = -sl / 2 + sl * weich(q), (0.06 if akt == "gehen" else 0.09) * math.sin(math.pi * q)
            f[k] = (0.0 + dx, hub)
        bob = math.sin(4 * math.pi * cyc)
        p["B"] = (0.0, B0[1] + 0.01 * bob - (0.02 if akt == "rennen" else 0))
        p["hals_w"] = math.radians(70 - (20 if akt == "rennen" else 0)) + 0.12 * math.sin(4 * math.pi * cyc)   # Kopfnicken
        p["kopf"] = -0.12 * math.sin(4 * math.pi * cyc)
        if akt == "rennen":
            p["kipp"] = math.radians(-6); p["fluegel"] = 0.35 + 0.15 * math.sin(t * 20); p["schnabel"] = 0.4
    elif akt in ("picken", "hacken"):
        takt = float(z.get("takt", 1.1 if akt == "picken" else 3.2))
        ph = (t * takt) % 1.0
        hieb = weich(ph / 0.35) if ph < 0.35 else 1 - weich((ph - 0.35) / 0.65)
        if akt == "picken":
            p["kipp"] = math.radians(8 - 30 * hieb)
            p["hals_w"] = math.radians(70 - 115 * hieb); p["hals_l"] = 0.15 + 0.03 * hieb
            p["kopf"] = math.radians(-40) * hieb
        else:                                     # Scheibe vor ihm (horizontal hacken)
            p["kipp"] = math.radians(2 - 8 * hieb)
            p["hals_w"] = math.radians(60 - 45 * hieb); p["hals_l"] = 0.15 + 0.07 * hieb
            p["kopf"] = math.radians(-12) * hieb
            p["schnabel"] = 0.15
            p["plustern"] = 0.4
        p["hieb"] = hieb
    elif akt == "plustern":
        u = weich(float(z.get("u", 1.0)))
        p["plustern"] = u; p["fluegel_ab"] = u; p["fluegel"] = 0.05 * u * (1 + math.sin(t * 9)); p["kipp"] = math.radians(8 + 10 * u)
        p["hals_w"] = math.radians(72 + 5 * u); p["B"] = (0.0, B0[1] + 0.02 * u)
        p["schwanz_w"] = math.radians(15) * u
    elif akt == "kraehen":
        k = 0.5 + 0.5 * math.sin(t * 3.0)
        p["kipp"] = math.radians(22); p["hals_w"] = math.radians(95); p["kopf"] = math.radians(38)
        p["schnabel"] = 0.75 + 0.25 * k; p["fluegel"] = 0.2; p["B"] = (0.0, B0[1] + 0.02)
    elif akt == "zetern":
        k = abs(math.sin(t * 9.0))
        p["kipp"] = math.radians(14); p["hals_w"] = math.radians(55); p["hals_l"] = 0.17; p["kopf"] = math.radians(8)
        p["schnabel"] = 0.6 + 0.4 * k; p["fluegel"] = 0.85 + 0.1 * math.sin(t * 14); p["plustern"] = 0.7
        f["l"] = (0.07, 0.0)
    elif akt == "gackern":
        k = abs(math.sin(t * 7.0))
        p["hals_w"] = math.radians(78); p["kopf"] = math.radians(14 + 6 * math.sin(t * 3)); p["schnabel"] = 0.55 * k
        p["kipp"] = math.radians(12)
    elif akt == "schubsen":
        u = float(z.get("u", 0.5))
        st = math.sin(math.pi * klemm(u))
        p["B"] = (0.10 * st, B0[1] + 0.01 * st); p["kipp"] = math.radians(22 * st - 4)
        p["hals_w"] = math.radians(60 - 15 * st); p["fluegel"] = 0.25 * st; p["plustern"] = 0.5 * st
        f["l"] = (0.035 + 0.06 * st, 0.0)
    elif akt == "kaempfen":
        u = float(z.get("u", 0.5))
        h = 0.32 * math.sin(math.pi * klemm(u))
        p["B"] = (0.05 * math.sin(math.pi * u), B0[1] + h); p["kipp"] = math.radians(40)
        p["hals_w"] = math.radians(40); p["kopf"] = math.radians(-10); p["schnabel"] = 0.5
        p["fluegel"] = 0.6 + 0.4 * math.sin(t * 26.0); p["plustern"] = 1.0
        vor = weich(klemm(u * 2))
        f["l"] = (0.18 * vor + 0.03, h * 0.55 + 0.02); f["r"] = (0.14 * vor - 0.02, h * 0.50)
        p["fuss_hub"] = {"l": 1.0, "r": 1.0}
        p["krallen_vor"] = vor
    elif akt == "erschoepft":
        sw = math.sin(t * 1.6)
        p["kipp"] = math.radians(-4 + 6 * sw); p["B"] = (0.02 * sw, B0[1] - 0.03)
        p["hals_w"] = math.radians(35 + 8 * sw); p["kopf"] = math.radians(-25); p["schnabel"] = 0.35
        p["fluegel"] = 0.15; p["kamm_schlaff"] = 0.6
        f["l"] = (0.06, 0.0); f["r"] = (-0.07, 0.0)
    elif akt == "muede":
        p["kipp"] = math.radians(-2); p["B"] = (0.0, B0[1] - 0.025)
        p["hals_w"] = math.radians(45); p["kopf"] = math.radians(-22); p["kamm_schlaff"] = 1.0; p["fluegel"] = 0.08
    elif akt == "achselzucken":
        u = float(z.get("u", 0.5))
        k = math.sin(math.pi * klemm(u))
        p["fluegel"] = 0.55 * k; p["B"] = (0.0, B0[1] + 0.015 * k); p["kopf"] = math.radians(10) * k
        p["hals_w"] = math.radians(75)
    elif akt == "stange":
        p["sitz"] = True
        p["B"] = (0.0, 0.13 + 0.003 * atem); p["kipp"] = math.radians(4)
        p["hals_w"] = math.radians(72); p["hals_l"] = 0.11
        p["kopf"] = math.radians(-4 + 3 * math.sin(t * 0.7))
        f["l"] = (0.025, 0.0); f["r"] = (-0.02, 0.0)
        p["zehen_krumm"] = 1.0
    elif akt == "liegen":
        p["roll"] = math.radians(170); p["beine_steif"] = True; p["schnabel"] = 0.3; p["fluegel"] = 0.25
        p["kamm_schlaff"] = 0.5; p["hals_w"] = math.radians(15); p["kopf"] = math.radians(-62); p["schwanz_w"] = math.radians(75)
        p["augen_zu"] = True
    for k in ("schnabel", "fluegel", "plustern", "kamm_schlaff"):
        if z.get(k) is not None:
            p[k] = float(z[k])
    if z.get("kopf") is not None:
        p["kopf"] += math.radians(float(z["kopf"]))
    if mim == "muede":
        p["kamm_schlaff"] = max(p["kamm_schlaff"], 0.8)
    if mim not in ("schreck", "gruebeln") and not p["augen_zu"] and TB.blinzelt(t, 11 if a.get("sichel") else 17):
        p["blinzeln"] = True
    if mim == "gruebeln" and TB.blinzelt(t, 3, abstand=5.0, dauer=0.2):
        p["blinzeln"] = True
    return p


def _feder_form(M, basis, w, l, b, farbe, spitze=None, rand=5):
    cr = M.cr
    cr.save(); cr.translate(*basis); cr.rotate(w)
    cr.move_to(0, 0)
    cr.curve_to(l * 0.3, b, l * 0.8, b * 0.9, l, 0)
    cr.curve_to(l * 0.8, -b * 0.9, l * 0.3, -b, 0, 0)
    cr.close_path()
    M.fuell(farbe, rand)
    if spitze:
        cr.move_to(l * 0.62, b * 0.75); cr.curve_to(l * 0.85, b * 0.6, l * 0.97, b * 0.2, l, 0)
        cr.curve_to(l * 0.97, -b * 0.2, l * 0.85, -b * 0.6, l * 0.62, -b * 0.75); cr.close_path()
        M.fuell(spitze, 0)
    M.linie([(l * 0.05, 0), (l * 0.85, 0)], 2.5, TINTE, 0.35)
    cr.restore()


def feder(M, pos, w, l, farbe="#f4eee4", spitze=None):
    """Lose Feder (fuer fliegende Federn): Kiel + Fahne."""
    _feder_form(M, pos, w, l, l * 0.22, farbe, spitze, 4)


def _fluegel(M, p, a, schulter, w0, nah=True):
    """Fluegel als Faecher aus 7 Federn: offen (p['fluegel']) dreht nach oben und spreizt."""
    o = klemm(p["fluegel"])
    farbe = a["fluegel"] if nah else TB.misch(a["fluegel"], a["koerper_d"], 0.5)
    sp = a["fluegel_spitze"]
    ab = klemm(p.get("fluegel_ab", 0.0))                                       # Fluegel haengend abgespreizt (plustern)
    w_basis = w0 + math.pi + math.radians(14) - math.radians(115) * o + math.radians(28) * ab   # angelegt: nach hinten; offen: nach oben
    spreiz = math.radians(4 + 16 * o + 9 * ab)
    for i in range(7):
        w = w_basis + (i - 3) * spreiz
        l = 0.20 + 0.02 * (3 - abs(i - 3)) * 0.5 + 0.06 * o
        _feder_form(M, schulter, w, l, 0.032, farbe, sp, 5)
    # Deckfedern (Schulter)
    dk = add(schulter, rot((0.06, 0.0), w_basis))
    M.ell(dk[0], dk[1], 0.085, 0.045, w_basis)
    M.fuell(TB.misch(farbe, a["fluegel_spitze"], 0.35), 6)
    if nah:
        for k in range(3):
            q = add(schulter, rot((0.02 - k * 0.035, -0.015), w_basis - math.pi))
            M.linie([q, add(q, rot((0.0, -0.025), w_basis - math.pi))], 3, a["koerper_d"], 0.7)


def _kopf(M, p, a, z, t, hk, w):
    cr = M.cr
    mim = p["mimik"]
    ks = 1.0
    cr.save(); cr.translate(*hk); cr.rotate(w)
    # Kamm (5 Zacken), schlaff = kippt nach hinten und haengt
    kg = a["kamm_gr"]
    ksl = klemm(p["kamm_schlaff"])
    cr.save(); cr.translate(-0.005, 0.042); cr.rotate(math.radians(-55) * ksl + 0.04 * math.sin(t * 6) * (1 - ksl))
    cr.scale(kg, kg * (1 - 0.35 * ksl))
    pts = [(-0.05, 0.0)]
    for i in range(5):
        x = -0.045 + i * 0.024
        hz = 0.055 + 0.012 * (2 - abs(i - 2))
        pts += [(x - 0.004, hz * 0.6), (x + 0.004, hz), (x + 0.012, hz * 0.62)]
    pts += [(0.07, 0.01), (0.04, -0.01)]
    M.glatt(pts, n=4); M.fuell_verlauf(M.verlauf(0, 0.07, 0, 0, (0, TB.misch(a["kamm"], "#ff9a88", 0.4)), (1, a["kamm"])), 6)
    cr.restore()
    # Kopf
    M.ell(0.0, 0.0, 0.058, 0.054); M.fuell(a["kragen"], 7)
    M.ell(0.022, 0.0, 0.032, 0.026); M.fuell(a["gesicht"], 0)
    # Kehllappen
    lg = a["lappen"]
    for dx, s in ((0.035, 1.0), (0.05, 0.8)):
        M.cr.move_to(dx - 0.012 * lg, -0.03)
        M.cr.curve_to(dx - 0.02 * lg, -0.07 * lg * s - 0.03, dx + 0.02 * lg, -0.07 * lg * s - 0.03, dx + 0.012 * lg, -0.03)
        M.cr.close_path(); M.fuell(a["kamm"], 5)
    # Schnabel (oben fest, unten am Gelenk)
    sa = math.radians(38) * klemm(p["schnabel"])
    gel = (0.045, -0.005)
    if sa > 0.02:
        M.pfad([gel, (0.10, -0.012), add(gel, rot((0.05, -0.008), -sa))]); M.fuell("#6a2632", 4, roh=True)
    M.pfad([add(gel, rot((0.0, -0.012), -sa)), add(gel, rot((0.048, -0.01), -sa)), add(gel, rot((0.0, -0.028), -sa))])
    M.fuell(TB.misch(a["schnabel"], "#b07a1e", 0.3), 5)
    M.pfad([(0.040, 0.018), (0.108, -0.010), (0.045, -0.012)]); M.fuell(a["schnabel"], 5)
    M.linie([(0.058, 0.010), (0.07, 0.008)], 2.5, TINTE, 0.6)
    # Auge
    ex, ey = 0.022, 0.012
    if mim == "gruebeln" or klemm(float(z.get("augenringe", 0.0))) > 0:
        ar = max(0.8 if mim == "gruebeln" else 0.0, float(z.get("augenringe", 0.0)))
        for k in range(2):
            M.linie([(ex - 0.022, ey - 0.020 - k * 0.008), (ex, ey - 0.028 - k * 0.008), (ex + 0.02, ey - 0.02 - k * 0.008)], 4, "#5b3a6e", 0.55 * ar, glatt=True)
    if p.get("augen_zu") or p.get("blinzeln"):
        M.linie([(ex - 0.016, ey), (ex, ey - 0.008), (ex + 0.016, ey)], 4.5, glatt=True)
    else:
        gr = {"schreck": 1.35, "gruebeln": 1.25}.get(mim, 1.0)
        M.ell(ex, ey, 0.017 * gr, 0.019 * gr); M.fuell("#fcf8ef", 4, roh=True)
        bx = {"gemein": -0.006, "gelassen": 0.0}.get(mim, 0.004)
        pr = 0.006 if mim in ("schreck", "gruebeln") else 0.0095
        M.ell(ex + bx, ey, pr, pr * 1.1); M.fuell("#1e1418", 0, roh=True)
        M.ell(ex + bx + 0.003, ey + 0.004, 0.003, 0.003); cr.set_source_rgba(1, 1, 1, 0.9); cr.fill()
        if mim in ("gemein", "muede", "erschoepft", "gelassen"):      # Lid halb
            h = {"gemein": 0.006, "muede": 0.002, "erschoepft": 0.0, "gelassen": 0.004}[mim]
            cr.save(); M.ell(ex, ey, 0.0175 * gr, 0.0195 * gr); cr.clip()
            cr.rectangle(ex - 0.03, ey + h, 0.06, 0.04); M.farbe(a["gesicht"]); cr.fill(); cr.restore()
            M.linie([(ex - 0.018, ey + h), (ex + 0.018, ey + h)], 4)
    # Braue
    bh = {"wuetend": (0.032, -0.010, 0.026, 0.006), "gemein": (0.030, 0.004, 0.034, -0.006), "schreck": (0.040, 0.0, 0.042, 0.0),
          "gruebeln": (0.036, -0.004, 0.036, 0.002), "erschoepft": (0.030, 0.006, 0.034, -0.004), "muede": (0.030, 0.004, 0.032, -0.004),
          "stolz": (0.034, 0.0, 0.036, 0.004)}.get(mim)
    if bh:
        M.linie([(ex - 0.018, ey + bh[0] + bh[1]), (ex + 0.02, ey + bh[2] + bh[3])], 6)
    cr.restore()
    kamm_oben = add(hk, rot((0.0, 0.11 * kg), w))
    spitze = add(hk, rot((0.108, -0.01), w))
    return kamm_oben, spitze, add(hk, rot((ex, ey), w))


def _schwanz(M, p, a, anker, w0, t):
    pl = p["plustern"]
    if a["sichel"]:
        for i in range(6):                      # Sichelfedern: steigen nach hinten-oben und fallen im Bogen nach hinten
            wv = w0 + p["schwanz_w"] + 0.03 * math.sin(t * 2 + i)
            l = 0.78 + 0.12 * pl - 0.04 * i
            loc = [(0.0, 0.0), (-0.07 * l, 0.15 * l - 0.012 * i), (-0.19 * l, 0.20 * l - 0.03 * i), (-0.29 * l, 0.12 * l - 0.045 * i),
                   (-0.32 * l, 0.0 - 0.05 * i)]
            pts = TB.catmull([add(anker, rot(q, wv)) for q in loc], 7, zu=False)
            farbe = a["schwanz"] if i % 2 == 0 else TB.misch(a["schwanz"], a["schwanz_h"], 0.4)
            M.strich(pts, 0.032 - 0.003 * i, farbe, rand=5)
            M.linie(pts[4:16], 3, a["schwanz_h"], 0.7)
        for i in range(3):                    # Satteldecken (kragenfarben)
            wa = w0 + math.radians(160 + i * 14)
            _feder_form(M, add(anker, (0.04, 0.01)), wa, 0.11, 0.028, a["kragen"], a["kragen_d"], 5)
    else:
        for i in range(5):
            wa = w0 + math.radians(105 + i * 11) + p["schwanz_w"]
            _feder_form(M, anker, wa, 0.15 + 0.01 * (2 - abs(i - 2)) + 0.03 * pl, 0.035,
                        a["schwanz"] if i % 2 else TB.misch(a["schwanz"], a["schwanz_h"], 0.35), None, 5)


def _bein(M, p, a, k, huefte, nah, t):
    fx, fy = p["fuss"][k]
    farbe_f = a["koerper"] if nah else a["koerper_d"]
    bein = a["bein"] if nah else TB.misch(a["bein"], "#7a6a50", 0.35)
    if p["sitz"]:
        ferse = (fx - 0.06, fy + 0.035)
    elif p.get("beine_steif"):
        ferse = (fx - 0.01, fy + LAUF)
    else:
        ferse = (fx - 0.018, fy + LAUF)
    knie, ferse = TB.ik(huefte, ferse, OB, UB, +1)
    if not p["sitz"]:
        M.strich([huefte, knie, (lerp(knie, ferse, 0.45))], 0.048, farbe_f, rand=6)       # befiederter Schenkel
        M.strich([lerp(knie, ferse, 0.4), ferse, (fx, fy)], 0.019, bein, rand=4)
    else:                                                                              # sitzt: nur kurzer Lauf unter dem Gefieder
        M.strich([(fx - 0.03, fy + 0.05), (fx, fy)], 0.019, bein, rand=4)
    if a.get("sporn") and not p["sitz"]:
        s = lerp(ferse, (fx, fy), 0.45)
        M.linie([s, (s[0] - 0.025, s[1] + 0.006)], 6, bein, roh=False)
    kr = p["zehen_krumm"] or p.get("krallen_vor", 0.0) * 0.5
    for i, (l, dy) in enumerate(((0.065, 0.0), (0.05, 0.006))):
        if kr > 0.5 and p["sitz"]:
            pts = [(fx, fy), (fx + l * 0.7, fy + 0.002), (fx + l * 0.9, fy - 0.03)]   # umgreift die Stange
        elif p.get("krallen_vor", 0) > 0.2:
            pts = [(fx, fy), (fx + l * 0.8, fy - 0.01 - 0.01 * i), (fx + l, fy - 0.035)]
        else:
            pts = [(fx, fy + dy), (fx + l, fy + dy)]
        M.linie(pts, 6.5, bein, roh=False, glatt=len(pts) > 2)
        M.linie([pts[-1], (pts[-1][0] + 0.008, pts[-1][1] - 0.006)], 4, "#3a2a22")
    M.linie([(fx, fy), (fx - 0.035, fy + (0.0 if not p["sitz"] else -0.02))], 6, bein, roh=False)
    return (fx, fy)


def _rumpf_kurve(p, a):
    pl = p["plustern"]
    s = 1.0 + 0.16 * pl
    pts = [(0.17, 0.05), (0.12, 0.10), (0.0, 0.115), (-0.12, 0.10), (-0.19, 0.06), (-0.20, -0.01), (-0.13, -0.09),
           (0.0, -0.115), (0.12, -0.08), (0.18, -0.02)]
    k = TB.catmull([(q[0] * s, q[1] * s) for q in pts], 8)
    if pl > 0.05:
        k = TB.zotteln(k, (0, 0), lambda q, i: 0.010 + 0.022 * pl, seed=21, jede=3)
    return k


def zeichne_vogel(art, zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    a = ART[art]
    t = float(z.get("t", 0.0))
    sp = bool(z.get("spiegel", False))
    g = float(z.get("groesse", a["g"]))
    p = _pose(z, t, a)
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, TB.B, TB.H)
    cr = cairo.Context(tmp)
    M = TB.Mal(cr, g, z.get("licht", "hof"), sp)
    if z.get("schatten", True) and not p["sitz"]:
        TB.boden_schatten(M, 0.0, 0.22 if not p["roll"] else 0.26, a=0.22 * (1 - 0.6 * klemm((p["B"][1] - 0.3) / 0.3)))
    roll = p["roll"]
    if roll:
        cr.save(); cr.translate(0.0, 0.13); cr.rotate(roll); cr.translate(-p["B"][0], -p["B"][1])
    Bm, kipp = p["B"], p["kipp"]

    def W(q):
        r = rot(q, kipp)
        return (Bm[0] + r[0], Bm[1] + r[1])
    huefte_l, huefte_r = W((HUEFTE_L[0] + 0.01, HUEFTE_L[1])), W((HUEFTE_L[0] - 0.03, HUEFTE_L[1] + 0.01))
    schulter = W((0.07, 0.035))
    # ferne Seite
    if p["fluegel"] > 0.12:
        _fluegel(M, p, a, W((0.09, 0.05)), kipp, nah=False)
    fr = _bein(M, p, a, "r", huefte_r, False, t)
    _schwanz(M, p, a, W((-0.15, 0.05)), kipp, t)
    # Rumpf
    kurve = [W(q) for q in _rumpf_kurve(p, a)]
    M.pfad(kurve)
    top, bot = W((0, 0.12)), W((0, -0.12))
    M.fuell_verlauf(M.verlauf(top[0], top[1], bot[0], bot[1], (0, TB.misch(a["koerper"], "#ffffff", 0.25)), (0.55, a["koerper"]),
                              (1, a["koerper_d"])), 8)
    if a.get("sprenkel"):
        for i in range(22):
            q = W((-0.16 + (i * 0.37) % 0.32, -0.08 + (i * 0.53) % 0.17))
            M.ell(q[0], q[1], 0.008, 0.006); M.farbe(a["sprenkel"], 0.85); cr.fill()
    ff = float(z.get("federn_fehlen", 0.0))
    if ff > 0:
        for i in range(int(6 * ff)):
            q = W((-0.12 + i * 0.05, -0.02 + 0.04 * math.sin(i * 2.3)))
            M.ell(q[0], q[1], 0.018, 0.012); M.fuell("#f2c2b4", 3)
    M.glanz([W((-0.10, 0.08)), W((0.0, 0.10)), W((0.09, 0.085))], 6, 0.5)
    fl = _bein(M, p, a, "l", huefte_l, True, t)
    # Hals (Halskragen) + Kopf
    hb = W(HALS_L)
    hw = p["hals_w"] + kipp * 0.5
    hk = (hb[0] + math.cos(hw) * p["hals_l"], hb[1] + math.sin(hw) * p["hals_l"])
    kopf_w = p["kopf"] + kipp * 0.3 + (hw - math.radians(72)) * 0.35
    pl = p["plustern"]
    nw = (-math.sin(hw), math.cos(hw))
    br = 0.07 + 0.035 * pl
    hals = [add(hk, (nw[0] * -0.045 + math.cos(hw) * 0.02, nw[1] * -0.045 + math.sin(hw) * 0.02)),
            add(lerp(hb, hk, 0.5), (nw[0] * -br, nw[1] * -br)), W((0.16, -0.06)), W((0.04, 0.02)),
            add(lerp(hb, hk, 0.4), (nw[0] * br * 1.1, nw[1] * br * 1.1)), add(hk, (nw[0] * 0.05, nw[1] * 0.05))]
    hk_kurve = TB.catmull(hals, 6)
    hk_kurve = TB.zotteln(hk_kurve, lerp(hb, hk, 0.5), lambda q, i: 0.007 + 0.035 * pl, seed=8, jede=2)
    M.pfad(hk_kurve)
    M.fuell_verlauf(M.verlauf(hk[0], hk[1], hb[0], hb[1] - 0.08, (0, a["kragen"]), (1, a["kragen_d"])), 7)
    for i in range(5):
        q = lerp(hb, hk, 0.15 + i * 0.15)
        M.linie([add(q, (nw[0] * 0.02, nw[1] * 0.02)), add(q, (nw[0] * -0.03 - 0.01, nw[1] * -0.03 - 0.03))], 3, a["kragen_d"], 0.6)
    # naher Fluegel
    _fluegel(M, p, a, schulter, kipp, nah=True)
    kamm_oben, spitze, auge = _kopf(M, p, a, z, t, hk, kopf_w)
    if roll:
        cr.restore()

        def R(q):
            r = rot((q[0] - Bm[0], q[1] - Bm[1]), roll)
            return (r[0], r[1] + 0.13)
    else:
        R = lambda q: q
    # lose Federn
    nf = float(z.get("federn", 0.0))
    if nf > 0:
        for i in range(int(2 + 10 * nf)):
            ph = (t * 0.45 + TB.rausch(i, 5)) % 1.0
            x = (TB.rausch(i, 6) - 0.5) * 0.7 + 0.08 * math.sin(t * 3 + i)
            y = 0.65 - ph * 0.65 + 0.05 * math.sin(t * 2 + i)
            farbe = a["koerper"] if i % 3 else a["kragen"]
            feder(M, (x, y), t * 3.0 + i * 1.7, 0.07 + 0.03 * TB.rausch(i, 7), farbe)
    meta = dict(kopf=M.P(R(hk)), schnabel=M.P(R(spitze)), auge=M.P(R(auge)), kamm_oben=M.P(R(kamm_oben)), fuss_l=M.P(R(fl)),
                fuss_r=M.P(R(fr)), brust=M.P(R(W((0.15, -0.02)))))
    meta["kopf_kasten"] = TB.kasten_px(M, [R(add(hk, rot(q, kopf_w))) for q in ((-0.07, 0.12), (0.12, 0.12), (0.12, -0.09), (-0.07, -0.09))])
    M.fertig()
    TB.koernung(tmp, 0.04)
    if z.get("spiegelbild"):
        TB.blass_blau(tmp, 0.35, 0.78)
    sf = TB.neue_flaeche(surface)
    ctx = cairo.Context(sf); ctx.set_source_surface(tmp, 0, 0); ctx.paint()
    TB.speichern(sf, ziel_png)
    meta.update(figur=art, aktion=p["akt"], mimik=p["mimik"], t=round(t, 3), datei=str(ziel_png) if ziel_png else None,
                groesse=[TB.B, TB.H], fuss=list(TB.FUSS), px_je_m=round(TB.PX_JE_M * g, 2), spiegel=sp,
                hoehe_m=round(0.55 * g, 2), hieb=round(p.get("hieb", 0.0), 3))
    return meta
