# -*- coding: utf-8 -*-
"""tiere01 - der Braunbaer (pycairo-Sprite, Seitenansicht nach Bild-rechts, Kopf in 3/4-Ansicht; spiegel=True nach links).

Eigenes Skelett nach Baeren-Koerperbau (Sohlengaenger): Wirbelsaeule als Koerper-Rahmen (kipp um die Huefte),
Vorderbein Schulter -> Ellbogen (knickt nach hinten) -> Handgelenk -> Pranke (Sohle am Boden, 5 Krallen),
Hinterbein Huefte -> Knie (nach vorn) -> Ferse -> Pranke (ganze Sohle am Boden), kurzer Stummelschwanz, Hals, Kopf mit
Schnauze, Unterkiefer (klappt um das Kiefergelenk), runde Ohren. Beine als kraeftige Strichbeine wie der Hofhund.

    from baer import zeichne_baer
    meta = zeichne_baer(dict(aktion="rennen", u=1.4, t=0.5, mimik="bruellend"), "out/b.png")

Aktionen: stehen | schnuppern | gehen (u m) | rennen (u m, Galopp) | aufrichten (u 0..1 aufrichten, schlag 0..1 oder
          schlagen=True -> Prankenhiebe im Takt von t) | bruellen | rollen (u m, Kugel) | sitzen_nass (im Wasser)
Mimik:    ruhig | neugierig | schreck | wuetend | bruellend | erschoepft   (+ automatisches Blinzeln, ausser schreck/bruellend)
Weitere:  t, spiegel, groesse (1 = Schulterhoehe 0,92 m), licht (tier_basis.TON), maul 0..1 (ueberschreibt Mimik),
          kopf (Grad, + hoch), blick (-1..1 Pupillen), fell_straeuben 0..1, zerzaust 0..1, nass 0..1, nase_rot 0..1 (geschwollen),
          stich 0..1 (roter Punkt auf der Nase), zornesader 0..1, wasser_m (Wasserlinie; alles darunter weg), zittern 0..1,
          dornen=True (Dornen/Kletten im Fell), schatten=False.
Meta:     kopf_kasten, kopf_oben, nase, maul, pranke_l/r (vordere Pranken), hinten_l/r, ruecken, treffer (Pranke am vordersten
          Punkt des Hiebs), wasser_linie, hoehe_m.
"""
import math

import tier_basis as TB
from tier_basis import add, rot, weich, klemm, lerp

FELL = "#8a5733"
FELL_D = "#5c3820"
FELL_H = "#b07a4c"
BAUCH = "#9b6741"
MAUL = "#d9b48b"
MAUL_D = "#b88c64"
NASE = "#2b1f24"
KRALLE = "#f2e7d2"
INNEN = "#4a2230"
ZUNGE = "#d86a7c"
ZAHN = "#fbf6ec"

# Skelett (Meter, Koerper-Rahmen: x nach vorn, y nach oben, Ursprung beliebig - die Huefte wird in der Welt gesetzt)
HUEFT_L = (0.10, -0.20)
SCHULTER_L = (0.86, -0.16)
HALS_L = (0.98, 0.04)
SCHWANZ_L = (-0.14, -0.02)
VO, VU = 0.30, 0.29            # Oberarm, Unterarm
HO, HU = 0.33, 0.31            # Oberschenkel, Unterschenkel
BEIN_W = 0.12                  # Strichbein-Breite (Hund 0,056)
KOPF_AB = 0.23
KS = 1.22                      # Kopf-Massstab (grosser Kopf wie im Hausstil)
UMRISS = [(-0.02, 0.10), (0.30, 0.16), (0.62, 0.22), (0.82, 0.21), (1.02, 0.10), (1.10, -0.10), (1.04, -0.30),
          (0.82, -0.40), (0.50, -0.43), (0.18, -0.41), (-0.08, -0.34), (-0.18, -0.16)]
MITTE_L = (0.46, -0.12)
HUEFTE_RUHE = (-0.55, 0.56)

MIMIK = {   # augen: offen|gross|schmal|halb ; brauen: (hoehe, innen_kipp) ; maul ; straeuben
    "ruhig": dict(augen="offen", brauen=(0.0, 0.0), maul=0.0, straeuben=0.0, laecheln=0.5),
    "neugierig": dict(augen="offen", gr=1.15, brauen=(0.025, -0.012), maul=0.0, straeuben=0.0, laecheln=0.8),
    "schreck": dict(augen="gross", brauen=(0.045, -0.02), maul=0.45, straeuben=1.0, laecheln=0.0),
    "wuetend": dict(augen="schmal", brauen=(-0.01, 0.035), maul=0.35, straeuben=0.6, laecheln=-1.0, ader=1.0),
    "bruellend": dict(augen="schmal", brauen=(-0.005, 0.04), maul=1.0, straeuben=0.8, laecheln=-1.0, ader=0.6),
    "erschoepft": dict(augen="halb", brauen=(0.01, -0.03), maul=0.18, straeuben=0.0, laecheln=-0.6),
}


def _welt(p, lokal):
    r = rot(lokal, p["kipp"])
    return (p["O"][0] + r[0], p["O"][1] + r[1])


def _setze_huefte(p, huefte):
    r = rot(HUEFT_L, p["kipp"])
    p["O"] = (huefte[0] - r[0], huefte[1] - r[1])


def _gang(c, schritt, hub, stand=0.6):
    c %= 1.0
    if c < stand:
        return schritt / 2 - schritt * (c / stand), 0.0
    q = (c - stand) / (1 - stand)
    return -schritt / 2 + schritt * weich(q), hub * math.sin(math.pi * q)


def _pose(z, t):
    akt = z.get("aktion", "stehen")
    std_mimik = {"bruellen": "bruellend", "sitzen_nass": "erschoepft", "aufrichten": "wuetend", "rennen": "schreck",
                 "rollen": "schreck", "schnuppern": "neugierig"}.get(akt, "ruhig")
    mim = z.get("mimik", std_mimik)
    mm = dict(MIMIK.get(mim, MIMIK["ruhig"]))
    atem = math.sin(t * 1.7)
    p = {"kipp": 0.0, "kopf": math.radians(float(z.get("kopf", 0.0))), "mimik": mim, "mm": mm,
         "maul": float(z["maul"]) if z.get("maul") is not None else mm["maul"], "pw": {}, "ohr": 0.0, "nase_zuck": 0.0}
    hx, hy = HUEFTE_RUHE
    huefte = (hx, hy + 0.006 * atem)
    sch_x = hx + (SCHULTER_L[0] - HUEFT_L[0])
    ruhe = {"lv": (sch_x + 0.03, 0.075), "rv": (sch_x + 0.11, 0.075), "lh": (hx - 0.03, 0.07), "rh": (hx + 0.05, 0.07)}
    pf = dict(ruhe)
    pw = {k: 0.0 for k in pf}
    if akt == "gehen":
        u = float(z.get("u", 0.0)); cyc = u / (0.40 / 0.6)
        for k, ph in (("lh", 0.0), ("lv", 0.25), ("rh", 0.5), ("rv", 0.75)):
            dx, hub = _gang(cyc + ph, 0.40, 0.09)
            pf[k] = (ruhe[k][0] + dx, ruhe[k][1] + hub)
            pw[k] = math.radians(-18) * (hub / 0.09)
        huefte = (hx, hy + 0.015 * math.sin(4 * math.pi * cyc))
        p["kipp"] = math.radians(1.5) * math.sin(2 * math.pi * cyc)
        p["kopf"] += 0.05 * math.sin(4 * math.pi * cyc + 0.6)
    elif akt == "rennen":
        u = float(z.get("u", 0.0)); cyc = u / 1.5
        for k, ph in (("lh", 0.0), ("rh", 0.10), ("lv", 0.50), ("rv", 0.60)):
            c = (cyc + ph) % 1.0
            if c < 0.42:
                dx, hub = 0.27 - 0.54 * (c / 0.42), 0.0
            else:
                q = (c - 0.42) / 0.58
                dx, hub = -0.27 + 0.54 * weich(q), 0.17 * math.sin(math.pi * q)
            pf[k] = (ruhe[k][0] + dx, ruhe[k][1] + hub)
            pw[k] = math.radians(-35) * (hub / 0.17)
        w2 = 2 * math.pi * cyc
        huefte = (hx, hy - 0.02 + 0.07 * max(0.0, math.sin(w2 + 1.3)))
        p["kipp"] = math.radians(8) * math.sin(w2 + 0.4)
        p["kopf"] += 0.10 * math.sin(w2) - math.radians(4)
        p["ohr"] = 0.5 * math.sin(w2 + 1.5)
    elif akt == "schnuppern":
        p["kopf"] += math.radians(-48) + 0.05 * math.sin(t * 2.3)
        p["nase_zuck"] = math.sin(t * 19.0) * (0.5 + 0.5 * math.sin(t * 2.3))
        huefte = (hx + 0.02, hy - 0.01)
        pf["lv"] = (ruhe["lv"][0] + 0.06, ruhe["lv"][1]); pf["rv"] = (ruhe["rv"][0] + 0.06, ruhe["rv"][1])
    elif akt == "bruellen":
        k = 0.5 + 0.5 * math.sin(t * 6.0)
        p["kipp"] = math.radians(7)
        p["kopf"] += math.radians(18) + 0.04 * k
        huefte = (hx - 0.03, hy - 0.02)
        pf["lv"] = (ruhe["lv"][0] + 0.05, ruhe["lv"][1]); pf["rv"] = (ruhe["rv"][0] + 0.10, ruhe["rv"][1])
        p["zittern_maul"] = 0.04 * k
    elif akt == "aufrichten":
        u = weich(float(z.get("u", 1.0)))
        p["kipp"] = math.radians(76) * u
        huefte = lerp((hx, hy), (hx + 0.22, 0.60), u)
        pf["lh"] = lerp(ruhe["lh"], (hx + 0.20, 0.07), u); pf["rh"] = lerp(ruhe["rh"], (hx + 0.30, 0.07), u)
        if z.get("schlagen"):
            sch = (t * 1.6) % 1.0
        else:
            sch = float(z.get("schlag", 0.0))
        p["_huefte"] = huefte
        _setze_huefte(p, huefte)
        schu = _welt(p, SCHULTER_L)
        treffer = None
        for k, ph, dz in (("lv", 0.0, 0.0), ("rv", 0.5, 0.06)):
            f = sch + ph
            f %= 1.0
            hieb = weich(f / 0.28) if f < 0.28 else 1 - weich((f - 0.28) / 0.72)
            if not z.get("schlagen") and z.get("schlag") is None:
                hieb = 0.15
            a = math.radians(78 - 108 * hieb)
            r = 0.50 - 0.04 * (1 - hieb)
            ziel = (schu[0] + 0.02 + dz + math.cos(a) * r, schu[1] + math.sin(a) * r)
            pf[k] = lerp(ruhe[k], ziel, u)
            pw[k] = a * u
            if k == "lv":
                treffer = hieb > 0.93
        p["treffer"] = bool(treffer) and u > 0.9
        p["kopf"] += math.radians(-6) * u
    elif akt == "sitzen_nass":
        p["kipp"] = math.radians(52)
        huefte = (-0.30, 0.25 + 0.004 * atem)
        pf["lh"] = (0.18, 0.10); pf["rh"] = (0.26, 0.12)
        pw["lh"] = math.radians(70); pw["rh"] = math.radians(64)
        p["kopf"] += math.radians(-16)
        p["sitz"] = True
        p["ohr"] = -0.5
    p["_huefte"] = huefte
    _setze_huefte(p, huefte)
    if akt == "sitzen_nass":
        schu = _welt(p, SCHULTER_L)
        pf["lv"] = (schu[0] + 0.20, 0.30 + 0.01 * atem); pf["rv"] = (schu[0] + 0.27, 0.27)
        pw["lv"] = math.radians(-70); pw["rv"] = math.radians(-65)
    if mim == "schreck" and akt in ("stehen", "schnuppern"):
        p["kipp"] += math.radians(5); p["kopf"] += math.radians(10)
        _setze_huefte(p, (p["_huefte"][0] - 0.04, p["_huefte"][1] + 0.02))
    zit = float(z.get("zittern", 0.0)) or (0.6 if z.get("nass", 0) and akt == "sitzen_nass" else 0.0)
    if zit:
        d = 0.006 * zit * math.sin(t * 61.0)
        p["O"] = (p["O"][0] + d, p["O"][1])
        p["zahnklappern"] = zit
    p["pf"] = pf
    p["pw"] = pw
    au = mm["augen"]
    if au in ("offen", "halb", "schmal") and mim not in ("bruellend",) and TB.blinzelt(t, 5):
        p["blinzeln"] = True
    return p


# ------------------------------------------------------------------ Teile
def _pranke(M, gelenk, winkel, laenge, farbe, krallen=True, sohle_hoch=False):
    """Pranke vom Gelenk (Hand-/Fussgelenk) in Richtung winkel: dicker Ballen, 5 Krallen an der Spitze."""
    cr = M.cr
    cr.save(); cr.translate(*gelenk); cr.rotate(winkel)
    M.pfad(TB.catmull([(-0.03, 0.045), (laenge * 0.55, 0.05), (laenge, 0.02), (laenge + 0.01, -0.035), (laenge * 0.5, -0.06),
                       (-0.035, -0.05), (-0.06, 0.0)], 6))
    M.fuell(farbe, 7)
    if sohle_hoch:
        M.ell(laenge * 0.45, -0.005, laenge * 0.33, 0.032); M.fuell("#5a3a2c", 4)
        for k in range(4):
            M.ell(laenge * 0.86, -0.04 + k * 0.026, 0.017, 0.013); M.fuell("#5a3a2c", 3)
    if krallen:
        for k in range(5):
            yk = -0.035 + k * 0.017
            cr.move_to(laenge - 0.005, yk)
            cr.curve_to(laenge + 0.03, yk + 0.004, laenge + 0.05, yk - 0.006, laenge + 0.055, yk - 0.022)
            cr.curve_to(laenge + 0.035, yk - 0.012, laenge + 0.02, yk - 0.01, laenge - 0.005, yk - 0.008)
            cr.close_path(); M.fuell(KRALLE, 3)
    for k in range(3):                       # Zehenkerben
        yk = -0.02 + k * 0.02
        M.linie([(laenge - 0.045, yk), (laenge - 0.005, yk + 0.002)], 3)
    cr.restore()
    spitze = add(gelenk, rot((laenge + 0.05, 0.0), winkel))
    return spitze


def _bein(M, pts, farbe, rand=8):
    M.strich(pts, BEIN_W, farbe, rand=rand)


def _koerper_kurve(p, z):
    kurve = TB.catmull(UMRISS, 9)
    st = max(float(z.get("fell_straeuben", 0.0)), p["mm"]["straeuben"])
    zz = float(z.get("zerzaust", 0.0))
    nass = float(z.get("nass", 0.0))

    def sf(q, i):
        oben = klemm((q[1] + 0.05) / 0.2)
        vorn = klemm((1.05 - q[0]) / 0.3)
        return 0.012 + 0.075 * st * oben * vorn + 0.05 * zz + 0.01 * nass
    if nass > 0.05:     # nass: Fell klebt (kaum Spitzen), Zipfel haengen in der Welt nach unten (siehe _zeichne_koerper)
        return kurve
    return TB.zotteln(kurve, MITTE_L, sf, seed=4, jede=3 if not zz else 2)


def _fell_farben(z):
    nass = float(z.get("nass", 0.0))
    k = 1.0 - 0.28 * nass
    return (TB.misch(FELL, "#3e2a20", 0.3 * nass), TB.misch(FELL_D, "#2a1c16", 0.3 * nass), TB.misch(FELL_H, "#6b4a33", 0.35 * nass), k)


def _kopf(M, p, z, t, km, w):
    """Kopf im Kopfrahmen (Meter, x vorn, y oben). km = Kopfmitte (Welt), w = Drehung."""
    cr = M.cr
    mm = p["mm"]
    fell, fell_d, fell_h, _ = _fell_farben(z)
    nass = float(z.get("nass", 0.0))
    cr.save(); cr.translate(*km); cr.rotate(w); cr.scale(KS, KS)
    # fernes Ohr (hinter dem Kopf)
    oa = p["ohr"] * 0.05
    M.ell(0.05 + oa, 0.185, 0.062, 0.058); M.fuell(fell_d, 7)
    # Schaedel (zottelig bei straeuben/zerzaust/nass)
    st = max(float(z.get("fell_straeuben", 0.0)), mm["straeuben"]) + float(z.get("zerzaust", 0.0))
    kreis = [(math.cos(a) * 0.215, math.sin(a) * 0.195) for a in [i * 2 * math.pi / 40 for i in range(40)]]
    if st > 0.05 or nass > 0.05:
        kreis = TB.zotteln(kreis, (0, 0), lambda q, i: (0.02 + 0.03 * min(st, 1.2)) * klemm((q[1] + 0.05) / 0.2) + 0.008,
                           seed=9, jede=2, nach_unten=(lambda q: 0.035 * nass * klemm(-q[1] / 0.15)) if nass > 0 else None)
    M.pfad(kreis)
    M.fuell_verlauf(M.verlauf(0, 0.2, 0, -0.2, (0, fell_h), (0.55, fell), (1, fell_d)), 8)
    M.glanz([(-0.12, 0.13), (-0.04, 0.175), (0.05, 0.18)], 7, 0.35 if not nass else 0.6)
    # nahes Ohr
    M.ell(-0.10 - oa, 0.165 + oa * 0.3, 0.066, 0.062); M.fuell(fell, 7)
    M.ell(-0.10 - oa, 0.16, 0.035, 0.033); M.fuell(MAUL_D, 0)
    # Unterkiefer + Maul offen
    auf = klemm(p["maul"] + p.get("zittern_maul", 0.0))
    if p.get("zahnklappern"):
        auf = max(auf, 0.08 + 0.07 * (0.5 + 0.5 * math.sin(t * 40.0)))
    gel = (0.05, -0.085)
    kw = math.radians(-38) * auf
    kiefer = [(0.05, -0.07), (0.16, -0.095), (0.27, -0.10), (0.29, -0.125), (0.22, -0.155), (0.10, -0.15), (0.04, -0.115)]
    kiefer = [add(gel, rot((q[0] - gel[0], q[1] - gel[1]), kw)) for q in kiefer]
    if auf > 0.04:
        innen = [(0.06, -0.075), (0.29, -0.095)] + [kiefer[2], kiefer[1], (kiefer[0][0] + 0.01, kiefer[0][1])]
        M.glatt(innen, n=5); M.fuell(INNEN, 6, roh=True)
        zun = [add(gel, rot((q[0] - gel[0], q[1] - gel[1]), kw * 0.9)) for q in [(0.09, -0.11), (0.17, -0.105), (0.24, -0.115), (0.16, -0.13)]]
        M.glatt(zun, n=5); M.fuell(ZUNGE, 0, roh=True)
        for xz in (0.255, 0.155):             # obere Eckzaehne
            M.pfad([(xz - 0.014, -0.092), (xz + 0.014, -0.094), (xz + 0.002, -0.092 - 0.045 * min(1, auf * 2))]); M.fuell(ZAHN, 3, roh=True)
        for xz in (0.235, 0.15):              # untere Eckzaehne (am Kiefer)
            a_ = add(gel, rot((xz - 0.012 - gel[0], -0.103 - gel[1]), kw)); b_ = add(gel, rot((xz + 0.012 - gel[0], -0.103 - gel[1]), kw))
            c_ = add(gel, rot((xz - gel[0], -0.103 + 0.035 * min(1, auf * 2) - gel[1]), kw))
            M.pfad([a_, b_, c_]); M.fuell(ZAHN, 3, roh=True)
    M.glatt(kiefer, n=5); M.fuell(MAUL_D, 7)
    # Schnauze (Oberkiefer)
    M.glatt([(0.04, -0.02), (0.14, 0.02), (0.26, 0.02), (0.315, -0.02), (0.30, -0.085), (0.22, -0.10), (0.10, -0.085), (0.03, -0.07)], n=6)
    M.fuell_verlauf(M.verlauf(0, 0.03, 0, -0.1, (0, "#e8c8a2"), (1, MAUL)), 8)
    # Mundlinie (geschlossen): laecheln / grimmig
    if auf <= 0.04:
        l = mm.get("laecheln", 0.0)
        M.linie([(0.28, -0.085), (0.20, -0.095), (0.12, -0.095 + 0.012 * l), (0.085, -0.075 + 0.02 * l)], 6, glatt=True)
    M.linie([(0.285, -0.035), (0.283, -0.08)], 5)
    # Nase (geschwollen + rot)
    nr = float(z.get("nase_rot", 0.0))
    nz = p.get("nase_zuck", 0.0) * 0.006
    gx = 1 + 0.9 * nr
    M.ell(0.285 + 0.012 * nr, -0.012 + nz + 0.01 * nr, 0.052 * gx, 0.036 * gx)
    c = TB.misch(NASE, "#d9443a", nr)
    M.fuell(c, 6, roh=True)
    if nr > 0.05:
        M.ell(0.30, 0.012 + 0.014 * nr, 0.018 * gx, 0.009 * gx); M.cr.set_source_rgba(1, 0.85, 0.85, 0.65); M.cr.fill()
        for k in range(3):     # Pochen
            ang = math.radians(20 + k * 35)
            r0 = 0.07 * gx + 0.015 * math.sin(t * 9.0)
            M.linie([(0.30 + math.cos(ang) * r0, 0.01 + math.sin(ang) * r0), (0.30 + math.cos(ang) * (r0 + 0.03), 0.01 + math.sin(ang) * (r0 + 0.03))], 5, "#e04a3a", 0.8)
    else:
        M.ell(0.27, 0.004 + nz, 0.014, 0.008); M.cr.set_source_rgba(1, 1, 1, 0.75); M.cr.fill()
    M.ell(0.31 + 0.01 * nr, -0.02 + nz, 0.008, 0.006); M.cr.set_source_rgba(0.05, 0.03, 0.04, 0.9); M.cr.fill()
    st_ = float(z.get("stich", 0.0))
    if st_ > 0.01 and nr < 0.3:
        M.ell(0.268, 0.020, 0.009 * st_ + 0.003, 0.008 * st_ + 0.003); M.fuell("#e8332c", 2, roh=True)
    # Augen (3/4: nahes + fernes Auge)
    blick = float(z.get("blick", 0.0)) * 0.008
    for (ex, ey, g, innen) in ((0.045, 0.055, 1.0, 1), (0.155, 0.065, 0.82, -1)):
        _auge(M, p, ex, ey, g, innen, blick, z)
    # Zornesader
    ad = max(float(z.get("zornesader", 0.0)), mm.get("ader", 0.0))
    if ad > 0.05:
        cx, cy = 0.10, 0.165
        s = 0.03 * (0.9 + 0.15 * math.sin(t * 8))
        for a_ in (0.6, 2.2, 3.8, 5.4):
            M.linie([(cx + math.cos(a_) * s * 0.3, cy + math.sin(a_) * s * 0.3), (cx + math.cos(a_) * s, cy + math.sin(a_) * s)], 7, "#e0302a", ad)
    cr.restore()


def _auge(M, p, ex, ey, g, innen, blick, z):
    mm = p["mm"]
    art = mm["augen"]
    gr = mm.get("gr", 1.0) * g * 1.2
    bh, bk = mm["brauen"]
    if p.get("blinzeln"):
        M.linie([(ex - 0.022 * g, ey), (ex, ey - 0.008 * g), (ex + 0.022 * g, ey)], 6, glatt=True)
    elif art == "gross":
        M.ell(ex, ey + 0.006, 0.034 * gr, 0.042 * gr); M.fuell("#fbf7f0", 5, roh=True)
        M.ell(ex + 0.006 + blick, ey + 0.004, 0.011 * gr, 0.013 * gr); M.fuell(NASE, 0, roh=True)
    else:
        M.ell(ex + blick * 0.5, ey, 0.021 * gr, 0.027 * gr); M.fuell(NASE, 0, roh=True)
        M.ell(ex + 0.007 * g, ey + 0.010 * g, 0.006 * g, 0.006 * g); M.cr.set_source_rgba(1, 1, 1, 0.9); M.cr.fill()
        if art in ("halb", "schmal"):
            dk = 0.026 if art == "halb" else 0.02
            M.cr.save(); M.ell(ex + blick * 0.5, ey, 0.024 * gr, 0.03 * gr); M.cr.clip()
            M.cr.rectangle(ex - 0.04 * g, ey + (0.002 if art == "halb" else -0.004), 0.08 * g, 0.06 * g)
            M.farbe(TB.misch(FELL_H, FELL, 0.55), roh=True); M.cr.fill(); M.cr.restore()
            yl = ey + (0.002 if art == "halb" else -0.004)
            M.linie([(ex - 0.025 * g, yl), (ex + 0.025 * g, yl)], 5)
    # Braue (Keil): innen = Richtung Schnauzenmitte
    by = ey + 0.045 * gr + bh
    ia = bk * innen
    x0, x1 = ex - 0.026 * g, ex + 0.026 * g
    y0 = by - ia if innen < 0 else by + ia * 0
    if innen > 0:   # nahes Auge: innen = rechts
        pts = [(x0, by), (x1, by - bk)]
    else:           # fernes Auge: innen = links
        pts = [(x0, by - bk), (x1, by)]
    M.linie(pts, 10 * g)


def _zeichne_koerper(M, p, z, t):
    cr = M.cr
    fell, fell_d, fell_h, _ = _fell_farben(z)
    pf, pw = p["pf"], p["pw"]

    def vorderbein(k):
        s = _welt(p, SCHULTER_L if k == "lv" else (SCHULTER_L[0] + 0.05, SCHULTER_L[1] + 0.02))
        e, wgel = TB.ik(s, pf[k], VO, VU, -1)
        return [s, e, wgel]

    def hinterbein(k):
        h = _welt(p, HUEFT_L if k == "lh" else (HUEFT_L[0] + 0.06, HUEFT_L[1] + 0.02))
        kn, f = TB.ik(h, pf[k], HO, HU, +1)
        return [h, kn, f]
    # ferne Beine (dunkler)
    hb = hinterbein("rh"); _bein(M, hb, fell_d); _pranke(M, hb[-1], pw["rh"], 0.17, fell_d, sohle_hoch=p.get("sitz", False))
    vb = vorderbein("rv"); _bein(M, vb, fell_d); sp_r = _pranke(M, vb[-1], pw["rv"], 0.14, fell_d)
    # Stummelschwanz
    sw = _welt(p, SCHWANZ_L)
    M.ell(sw[0], sw[1], 0.06, 0.05, p["kipp"] + 0.5); M.fuell(fell, 7)
    # Rumpf
    kurve = [_welt(p, q) for q in _koerper_kurve(p, z)]
    nass = float(z.get("nass", 0.0))
    if nass > 0.05:
        kurve = TB.zotteln(kurve, _welt(p, MITTE_L), lambda q, i: 0.008 + 0.03 * float(z.get("zerzaust", 0.0)), seed=4, jede=2,
                           nach_unten=lambda q: 0.045 * nass)
    M.pfad(kurve)
    top = _welt(p, (0.5, 0.22)); bot = _welt(p, (0.5, -0.43))
    M.fuell_verlauf(M.verlauf(top[0], top[1], bot[0], bot[1], (0, fell_h), (0.45, fell), (1, fell_d)), 9)
    # Bauchschatten + Glanz auf dem Ruecken
    M.cr.save(); M.pfad(kurve); M.cr.clip()
    b1 = _welt(p, (0.48, -0.47))
    M.ell(b1[0], b1[1], 0.55, 0.14, p["kipp"]); M.farbe(fell_d, 0.55); M.cr.fill()
    M.cr.restore()
    M.glanz([_welt(p, (0.05, 0.11)), _welt(p, (0.35, 0.17)), _welt(p, (0.62, 0.21))], 8, 0.32 + 0.3 * float(z.get("nass", 0)))
    for i in range(7):   # Fellstriche
        q = _welt(p, (0.08 + i * 0.13, -0.05 + 0.08 * math.sin(i * 1.7)))
        r = _welt(p, (0.12 + i * 0.13, -0.11 + 0.08 * math.sin(i * 1.7)))
        M.linie([q, r], 4, fell_d, 0.5)
    if z.get("dornen"):
        for i in range(9):
            q = _welt(p, (0.0 + i * 0.12, 0.10 + 0.05 * math.sin(i * 2.1) - 0.25 * (i % 2)))
            M.ell(q[0], q[1], 0.022, 0.022); M.fuell("#6f7d3a", 4, roh=True)
            for a in range(6):
                aa = a * math.pi / 3
                M.linie([(q[0] + math.cos(aa) * 0.02, q[1] + math.sin(aa) * 0.02), (q[0] + math.cos(aa) * 0.034, q[1] + math.sin(aa) * 0.034)], 3, "#5a6630")
    # nahe Beine mit Muskel-Andeutung
    hb = hinterbein("lh")
    M.ell((hb[0][0] + hb[1][0]) / 2, (hb[0][1] + hb[1][1]) / 2 + 0.02, 0.17, 0.12, math.atan2(hb[1][1] - hb[0][1], hb[1][0] - hb[0][0]))
    M.fuell(fell, 8)
    _bein(M, hb[1:], fell); _pranke(M, hb[-1], pw["lh"], 0.17, fell, sohle_hoch=p.get("sitz", False))
    vb = vorderbein("lv")
    M.ell((vb[0][0] + vb[1][0]) / 2, (vb[0][1] + vb[1][1]) / 2, 0.15, 0.10, math.atan2(vb[1][1] - vb[0][1], vb[1][0] - vb[0][0]))
    M.fuell(fell, 8)
    _bein(M, vb[1:], fell); sp_l = _pranke(M, vb[-1], pw["lv"], 0.14, fell)
    # Hals
    hals = _welt(p, HALS_L)
    hd = p["kipp"] * 0.75 + 0.45 + p["kopf"] * 0.8
    km = (hals[0] + math.cos(hd) * KOPF_AB, hals[1] + math.sin(hd) * KOPF_AB)
    hb0 = _welt(p, (0.86, -0.02))
    M.strich([hb0, hals, km], 0.27, fell, rand=8)
    M.strich([hb0, hals, km], 0.27, fell)
    w = p["kipp"] * 0.2 + p["kopf"]
    _kopf(M, p, z, t, km, w)
    return dict(km=km, w=w, pranke_l=sp_l, pranke_r=sp_r, hinten_l=hb[-1], hinten_r=hinterbein("rh")[-1])


def _zeichne_kugel(M, p, z, t):
    """Baer rollt als Kugel den Hang hinunter: Rumpf rund, Kopf + Pranken drehen sich mit."""
    u = float(z.get("u", 0.0))
    R = 0.50
    th = -u / R
    mitte = (0.0, R + 0.02 * abs(math.sin(u * 3.0)))
    fell, fell_d, fell_h, _ = _fell_farben(z)
    zz = max(0.5, float(z.get("zerzaust", 0.0)))

    def ort(a, r=R):
        return (mitte[0] + math.cos(a + th) * r, mitte[1] + math.sin(a + th) * r)
    # Pranken hinten (fern)
    for a in (math.radians(-60), math.radians(-150)):
        q = ort(a, R * 0.95)
        if q[1] > 0.30:
            _pranke(M, q, a + th - math.pi / 2, 0.14, fell_d)
    kreis = [(mitte[0] + math.cos(i * 2 * math.pi / 48) * R, mitte[1] + math.sin(i * 2 * math.pi / 48) * R) for i in range(48)]
    kreis = TB.zotteln(kreis, mitte, lambda q, i: 0.02 + 0.03 * zz, seed=int(u * 7) % 5, jede=2)
    M.pfad(kreis)
    M.fuell_verlauf(M.verlauf(0, mitte[1] + R, 0, mitte[1] - R, (0, fell_h), (0.5, fell), (1, fell_d)), 9)
    # Bauch-Wirbel (zeigt die Drehung)
    M.cr.save(); M.cr.translate(*mitte); M.cr.rotate(th)
    M.ell(0.05, -0.05, R * 0.55, R * 0.45, 0.4); M.farbe(BAUCH, 0.6); M.cr.fill()
    for k in range(5):
        a = k * 2 * math.pi / 5
        M.linie([(math.cos(a) * 0.15, math.sin(a) * 0.15), (math.cos(a + 0.6) * 0.32, math.sin(a + 0.6) * 0.32)], 5, fell_d, 0.55, glatt=False)
    M.cr.restore()
    # nahe Pranken
    sp = []
    for a in (math.radians(20), math.radians(-30)):
        q = ort(a, R * 0.92)
        if q[1] < 0.28:          # wuerde in den Boden ragen -> Pranke liegt angelegt an der Kugel
            q = ort(a, R * 0.75)
        sp.append(_pranke(M, q, a + th + 0.6 + (0.0 if q[1] > 0.28 else 1.2), 0.15, fell))
    # Kopf an der Kugel (dreht mit, Gesicht nach aussen)
    ak = math.radians(100)
    km = ort(ak, R * 0.78)
    w = ak + th - math.pi / 2
    _kopf(M, p, z, t, km, w)
    return dict(km=km, w=w, pranke_l=sp[0], pranke_r=sp[1], hinten_l=ort(-1.0), hinten_r=ort(-2.6), mitte=mitte, R=R)


def zeichne_baer(zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    t = float(z.get("t", 0.0))
    sp = bool(z.get("spiegel", False))
    g = float(z.get("groesse", 1.0))
    p = _pose(z, t)
    sf = TB.neue_flaeche(surface)
    import cairo
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, TB.B, TB.H)
    cr = cairo.Context(tmp)
    M = TB.Mal(cr, g, z.get("licht", "tag"), sp)
    akt = z.get("aktion", "stehen")
    if z.get("schatten", True) and akt != "sitzen_nass":
        TB.boden_schatten(M, 0.15 if akt != "rollen" else 0.0, 0.85 if akt != "rollen" else 0.45)
    if akt == "rollen":
        r = _zeichne_kugel(M, p, z, t)
    else:
        r = _zeichne_koerper(M, p, z, t)
    nass = float(z.get("nass", 0.0))
    if nass > 0.05:        # Tropfen fallen
        for i in range(9):
            x = -0.6 + i * 0.17 + 0.03 * math.sin(i * 3.1)
            y0 = 0.95 - 0.25 * abs(math.sin(i * 1.3))
            ph = (t * 1.4 + TB.rausch(i, 2)) % 1.0
            y = y0 - ph * 0.6
            M.cr.move_to(x, y + 0.03); M.cr.curve_to(x + 0.018, y, x + 0.015, y - 0.02, x, y - 0.02)
            M.cr.curve_to(x - 0.015, y - 0.02, x - 0.018, y, x, y + 0.03); M.cr.close_path()
            M.fuell("#9fd3f2", 3, a=0.9 * nass, roh=True)
    # Meta-Punkte (Kopf)
    km, w = r["km"], r["w"]
    kp = [add(km, rot((q[0] * KS, q[1] * KS), w)) for q in ((-0.24, 0.24), (0.36, 0.24), (0.36, -0.18), (-0.24, -0.18))]
    nase = add(km, rot((0.30 * KS, -0.01 * KS), w))
    maul = add(km, rot((0.20 * KS, -0.11 * KS), w))
    oben = add(km, rot((0.0, 0.22 * KS), w))
    meta_m = dict(kopf_oben=oben, nase=nase, maul=maul, pranke_l=r["pranke_l"], pranke_r=r["pranke_r"],
                  hinten_l=r["hinten_l"], hinten_r=r["hinten_r"])
    meta = {k: M.P(v) for k, v in meta_m.items()}
    meta["kopf_kasten"] = TB.kasten_px(M, kp)
    if akt != "rollen":
        meta["ruecken"] = M.P(_welt(p, (0.5, 0.2)))
    wl = z.get("wasser_m")
    M.fertig()
    TB.koernung(tmp, 0.045)
    if wl is not None:
        y_px = TB.FUSS[1] - float(wl) * TB.PX_JE_M * g
        TB.unter_linie_weg(tmp, y_px)
        cr2 = cairo.Context(tmp)
        M2 = TB.Mal(cr2, g, z.get("licht", "tag"), sp)
        for k in range(3):          # Wasserring/Schaum an der Linie
            x = -0.35 + k * 0.35
            M2.ell(x + 0.05 * math.sin(t * 2 + k), float(wl), 0.24, 0.025); M2.linie([], 1) if False else None
            M2.cr.set_source_rgba(0.93, 0.97, 1.0, 0.75); M2.cr.set_line_width(M2.px(6)); M2.cr.stroke()
        M2.fertig()
        meta["wasser_linie"] = round(y_px, 1)
    ctx = cairo.Context(sf); ctx.set_source_surface(tmp, 0, 0); ctx.paint()
    TB.speichern(sf, ziel_png)
    meta.update(figur="baer", aktion=akt, mimik=p["mimik"], t=round(t, 3), datei=str(ziel_png) if ziel_png else None,
                groesse=[TB.B, TB.H], fuss=list(TB.FUSS), px_je_m=round(TB.PX_JE_M * g, 2), spiegel=sp,
                treffer=bool(p.get("treffer", False)), hoehe_m=round(0.92 * g, 2))
    return meta
