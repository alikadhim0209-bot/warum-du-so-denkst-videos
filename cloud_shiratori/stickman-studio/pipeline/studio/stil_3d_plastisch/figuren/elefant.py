# -*- coding: utf-8 -*-
"""tiere02 - der Elefant (Savanne; pycairo-Sprite, Seitenansicht nach Bild-rechts, spiegel=True nach links).
Gleiche Flaeche wie alle Figuren: 1620 x 1500, Fusspunkt (810, 1370), 575,6 px/m (tier_basis.Mal, Zeichnen in Metern).

Eigenes Elefanten-Skelett (Saeulenbeine, Zehenspitzengaenger mit Sohlenpolster):
  Wirbelsaeule = Koerper-Rahmen (kipp um die Huefte), Schulter vorn, Huefte hinten, kurzer Nacken -> Kopf.
  Vorderbein: Schulter -> Ellbogen (knickt nur nach HINTEN) -> Handgelenk ("Knie" des Elefanten: Fuss klappt nur nach hinten)
              -> Fuss (Saeule mit Sohle, 3 Zehennaegel).
  Hinterbein: Huefte -> Knie (knickt nur nach VORN) -> Ferse -> Fuss.
  Ruessel: Gelenkkette aus 14 Gliedern (Kurve = Winkel je Glied, verjuengt, Querrillen, Finger + Nasenloecher an der Spitze,
           liegt nie unter dem Boden). Ohren am Ohrgrund drehbar (faecheln mit t, abspreizen), Stosszaehne, Schwanz-Kette mit Quaste.
  Gang ueber u (Meter Weg): Standphase = Fuss steht fest in der Welt (kein Rutschen), Elefanten-Passgang ohne Flugphase.

    from elefant import zeichne_elefant
    meta = zeichne_elefant("elefant", dict(aktion="rennen", u=1.2, t=0.4, staub=1), "out/e.png")

Figuren: elefant (Standard, grau) | elefant2 (Kuh, heller, kleine Zaehne, 0,93) | elefant3 (Bulle, dunkel, grosse Zaehne, 1,05)
         | elefant4 (Kuh ohne Zaehne, roetlich vom Staub, 0,97) | elefant_jung (Jungtier 0,55, grosser Kopf, Flaum, keine Zaehne)
Aktionen (aktion):
  stehen           Ohren faecheln langsam mit t, Ruessel pendelt, Bauch atmet
  gehen            u (m), ruhiger Passgang
  schreck          zuckt zurueck (Fuesse bleiben stehen), Kopf hoch, Ohren weit abgespreizt, Ruessel hoch gekruemmt
  trompeten        Ruessel steil hoch (S-Form), Maul offen, nahes Vorderbein leicht gehoben (Meta ruessel_spitze = Schall)
  stampfen         u 0..1 auf der Stelle: aufbaeumen (0..0,45), oben (..0,58), krachen runter (Aufprall 0,70..0,76), nachfedern
  rennen           u (m), schwerer Passgang ohne Flugphase (immer >= 2 Fuesse am Boden), Ohren wehen, Ruessel schlenkert
  zusammenbrechen  u 0..1: Vorderbeine knicken ein (Handgelenke auf den Boden, bis 0,40) -> Brust liegt (0,55)
                   -> Hinterteil sinkt, Knie auf den Boden (0,85) -> Kopf und Ruessel sinken ab (1,0 = liegen)
  liegen           erschoepft auf dem Bauch, Beine untergeklappt, Bauch hebt/senkt sich mit t, Ruessel schlaff am Boden
Mimik (mimik):     ruhig | neugierig | schreck | panik (Augen weit, Weiss rund um die Pupille) | erschoepft (Lider halb)
                   | wuetend  (+ automatisches Blinzeln ausser bei schreck/panik)
Weitere:  t, u, spiegel, groesse (x Figurgroesse; 1 = Schulterhoehe 1,15 m im Sprite), licht (tier_basis.TON + savanne*),
          maul 0..1, ohren 0..1 (Abspreizen ueberschreiben), ruessel (Zahl = Grundwinkel in Grad zum Kopf, oder Liste der
          Gliedwinkel in Grad), kopf (Grad, + hoch), blick (-1..1), schweiss 0..1 (Schweissperlen, nasse Flecken, Tropfen
          fallen mit t), ohr_wunde 0..1 (roter Mueckenstich am Ohr), staub 0..1 (Staubwoelkchen an den Fuessen bei rennen/
          gehen/stampfen/zusammenbrechen), zittern 0..1, schatten (Std. True).
Meta:     kopf_kasten (immer), kopf_oben, auge, ohr_stich, ruessel_spitze, fuss_vl, fuss_vr, fuss_hl, fuss_hr (Sohlenmitte),
          ruecken, aufprall (True im Aufprallbild beim Stampfen), hoehe_m (Schulterhoehe), figur, aktion, mimik, t, datei,
          groesse ([B, H]), fuss, px_je_m, spiegel.
"""
import math

import cairo

import tier_basis as TB
from tier_basis import add, rot, weich, klemm, lerp

# Savannen-Licht (nur ergaenzen, tier_basis bleibt unveraendert)
for _n, _f in (("savanne", (1.0, 0.95, 0.84)), ("savanne_mittag", (1.0, 0.97, 0.89)), ("savanne_abend", (1.0, 0.82, 0.64)),
               ("savanne_daemmerung", (0.86, 0.74, 0.80)), ("savanne_nacht", (0.62, 0.70, 0.95))):
    TB.TON.setdefault(_n, _f)

TINTE = TB.TINTE
NAGEL = "#ece3cf"
ZAHN = "#f4ecd8"
ZAHN_D = "#d8ccb0"
INNEN = "#4a2230"
ZUNGE = "#d86a7c"
OHR_INNEN = "#c99aa0"
AUGE_W = "#fbf7f0"
IRIS = "#3b2a26"
STICH = "#e0302a"
SCHWEISS = "#d6eefc"
STAUB = "#d8c39c"

VARIANTEN = {
    "elefant": dict(haut="#8e8a8f", g=1.00, zahn=1.0, ks=1.0, rl=1.0, flaum=False),
    "elefant2": dict(haut="#9d9597", g=0.93, zahn=0.45, ks=1.0, rl=1.0, flaum=False),     # Kuh, kleine Zaehne
    "elefant3": dict(haut="#76727a", g=1.05, zahn=1.35, ks=1.04, rl=1.0, flaum=False),     # Bulle, grosse Zaehne
    "elefant4": dict(haut="#a2958f", g=0.97, zahn=0.0, ks=1.0, rl=1.0, flaum=False),      # Kuh ohne Zaehne (Staub)
    "elefant_jung": dict(haut="#968c92", g=0.55, zahn=0.0, ks=1.30, rl=0.80, flaum=True),
}

# Skelett (Meter, Koerper-Rahmen: Ursprung = nahe Huefte, x nach vorn, y nach oben)
HUEFT_L = (0.0, 0.0)
SCHULTER_L = (0.88, 0.02)
FERN = (0.06, 0.02)                  # ferne Beine: Gelenk leicht versetzt
NACKEN_L = (1.00, 0.16)
KOPF_AB = (0.18, 0.08)               # Nacken -> Kopfmitte (x KS, dreht mit dem Kopf)
SCHWANZ_L = (-0.30, 0.08)
VO, VU, LF = 0.45, 0.43, 0.15        # Oberarm, Unterarm, Vorderfuss (Handgelenk -> Sohle)
HO, HU, LFH = 0.47, 0.41, 0.14       # Oberschenkel, Unterschenkel, Hinterfuss (Ferse -> Sohle)
BV, BH = 0.21, 0.22                  # Beinbreiten
KNIE_R = 0.11                        # Hoehe des Gelenks, wenn Knie/Handgelenk am Boden liegt
HUEFTE_RUHE = (-0.61, 0.98)
RUHE = {"lv": (0.29, 0.0), "rv": (0.39, 0.0), "lh": (-0.63, 0.0), "rh": (-0.54, 0.0)}
GROSS = 0.92                         # Gesamtmassstab im Sprite (Schulterhoehe 1,25 m x 0,92 = 1,15 m; passt in alle Posen)
UMRISS = [(-0.30, -0.10), (-0.33, 0.06), (-0.24, 0.19), (-0.06, 0.24), (0.18, 0.22), (0.42, 0.18), (0.66, 0.24),
          (0.84, 0.27), (1.02, 0.22), (1.14, 0.04), (1.12, -0.20), (1.00, -0.40), (0.72, -0.47), (0.40, -0.49),
          (0.12, -0.44), (-0.12, -0.36), (-0.26, -0.24)]
FALTEN = [[(0.10, 0.10), (0.06, -0.08), (0.10, -0.27)], [(0.30, -0.38), (0.40, -0.42), (0.52, -0.40)],
          [(0.62, 0.08), (0.59, -0.10), (0.63, -0.30)], [(0.22, 0.02), (0.30, 0.0)], [(0.36, -0.12), (0.46, -0.14)],
          [(0.80, -0.30), (0.90, -0.33)], [(-0.18, 0.05), (-0.12, -0.04)], [(0.50, 0.08), (0.58, 0.07)],
          [(0.18, -0.22), (0.27, -0.25)], [(0.88, 0.12), (0.96, 0.08)]]
SCHAEDEL = [(-0.26, 0.02), (-0.20, 0.22), (-0.02, 0.32), (0.18, 0.28), (0.30, 0.12), (0.33, -0.04), (0.22, -0.16),
            (0.04, -0.20), (-0.14, -0.18), (-0.24, -0.10)]
OHR = [(-0.05, 0.22), (-0.20, 0.33), (-0.42, 0.36), (-0.60, 0.24), (-0.66, 0.02), (-0.60, -0.20), (-0.48, -0.34),
       (-0.38, -0.56), (-0.27, -0.48), (-0.18, -0.32), (-0.08, -0.16)]
OHR_R = (-0.06, 0.04)                # Ohrgrund (Drehpunkt)
OHR_STICH = (-0.36, 0.04)
AUGE = (0.11, 0.07)
RN = 14                              # Ruesselglieder
RL = 1.0                             # Ruessellaenge (m bei KS 1)

MIMIK = {   # weit: Augengroesse, lid: Oberlid deckt ab (0..1), pup: Pupillengroesse, brauen: (hoehe, innen_kipp)
    "ruhig": dict(weit=1.0, lid=0.28, pup=1.0, brauen=(0.0, 0.0), maul=0.0, blinz=True),
    "neugierig": dict(weit=1.08, lid=0.12, pup=1.05, brauen=(0.02, -0.012), maul=0.0, blinz=True),
    "schreck": dict(weit=1.30, lid=0.0, pup=0.62, brauen=(0.05, -0.022), maul=0.35, blinz=False),
    "panik": dict(weit=1.40, lid=0.0, pup=0.48, brauen=(0.06, -0.035), maul=0.8, blinz=False, zitter=0.35),
    "erschoepft": dict(weit=0.95, lid=0.58, pup=0.95, brauen=(-0.008, -0.03), maul=0.15, blinz=True, saecke=True),
    "wuetend": dict(weit=0.92, lid=0.36, pup=0.9, brauen=(-0.02, 0.035), maul=0.2, blinz=True),
}

PROFILE = {   # Ruessel: Grundwinkel (Grad zum Kopf) + Winkel je Glied (Grad)
    "hang": (-55.0, [-6.0] * 4 + [0.0] * 6 + [7.0] * 4),
    "hoch": (10.0, [13.0] * 8 + [8.0] * 6),
    "trompete": (52.0, [10.0] * 5 + [-13.0] * 5 + [6.0] * 4),
    "lauf": (-70.0, [-2.0] * 5 + [3.0] * 5 + [9.0] * 4),
    "boden": (-80.0, [-2.0] * 11 + [8.0] * 3),
}


# ------------------------------------------------------------------ Skelett / Pose
def _welt(p, lokal):
    r = rot(lokal, p["kipp"])
    return (p["O"][0] + r[0], p["O"][1] + r[1])


def _setze_huefte(p, huefte):
    r = rot(HUEFT_L, p["kipp"])
    p["O"] = (huefte[0] - r[0], huefte[1] - r[1])


def _dir(a):
    return (math.cos(a), math.sin(a))


def _gang(c, stand, schritt, hub):
    c %= 1.0
    if c < stand:
        return schritt / 2 - schritt * (c / stand), 0.0, 0.0, c / stand
    q = (c - stand) / (1 - stand)
    s = math.sin(math.pi * q)
    return -schritt / 2 + schritt * weich(q), hub * s, s, -1.0


def _knie_ziel(H, r=KNIE_R):
    """Hinterbein knieend: Knie vorn am Boden, Unterschenkel liegt nach hinten -> Ferse (Zielpunkt fuer die IK)."""
    dy = H[1] - r
    dx = math.sqrt(max(0.0, HO * HO - dy * dy))
    knie = (H[0] + dx, r)
    return (knie[0] - HU * 0.985, r + 0.005)


def _sohle(gelenk, a, L):
    return (gelenk[0] + L * math.cos(a), gelenk[1] + L * math.sin(a))


def _gelenk(sohle, a, L):
    return (sohle[0] - L * math.cos(a), sohle[1] - L * math.sin(a))


def _pose(fig, z, t):
    akt = z.get("aktion", "stehen")
    std = {"schreck": "schreck", "trompeten": "panik", "stampfen": "panik", "rennen": "schreck",
           "zusammenbrechen": "erschoepft", "liegen": "erschoepft"}.get(akt, "ruhig")
    mim = z.get("mimik") or std
    mm = dict(MIMIK.get(mim, MIMIK["ruhig"]))
    u = float(z.get("u", 0.0 if akt in ("rennen", "gehen") else 1.0))
    p = {"kipp": 0.0, "kopf": math.radians(float(z.get("kopf", 0.0))), "mimik": mim, "mm": mm, "akt": akt, "KS": fig["ks"],
         "aufprall": False, "staub": [], "bauch": 0.0}
    hx, hy = HUEFTE_RUHE
    atem = math.sin(t * 1.5)
    huefte = (hx, hy + 0.005 * atem)
    pf = dict(RUHE)
    pa = {k: -math.pi / 2 for k in pf}
    spreiz = 0.0
    sx = 0.90 + 0.10 * math.sin(t * 1.7)                # Ohren faecheln
    ow = 0.05 * math.sin(t * 1.7 + 0.6)
    prof = {"hang": 1.0}
    pend = [0.035 * math.sin(t * 1.3 - i * 0.3) for i in range(RN)]
    schw = 0.10 * math.sin(t * 2.0)
    maul = mm["maul"]
    zit = mm.get("zitter", 0.0)
    knien = None
    if akt in ("gehen", "rennen"):
        if akt == "gehen":
            C, stand, hub = 0.95, 0.66, 0.10
            ph = (("lh", 0.0), ("lv", 0.22), ("rh", 0.5), ("rv", 0.72))
        else:
            C, stand, hub = 1.25, 0.56, 0.16
            ph = (("lh", 0.0), ("lv", 0.20), ("rh", 0.5), ("rv", 0.70))
        cyc = u / C
        schritt = C * stand
        for k, o in ph:
            dx, hb, sw, st = _gang(cyc + o, stand, schritt, hub)
            pf[k] = (RUHE[k][0] + dx, hb)
            pa[k] = math.radians(-90 - (55 if k[1] == "v" else 22) * sw)
            if akt == "rennen" and 0.0 <= st < 0.3:
                p["staub"].append((pf[k][0], st / 0.3, k[0] == "l"))
        w2 = 2 * math.pi * cyc
        if akt == "gehen":
            huefte = (hx, hy - 0.035 + 0.012 * math.cos(2 * w2))
            p["kipp"] = math.radians(1.0) * math.sin(w2)
            p["kopf"] += math.radians(2.5) * math.sin(w2 + 0.6)
            pend = [0.06 * math.sin(w2 - i * 0.35) for i in range(RN)]
            schw = 0.18 * math.sin(w2)
        else:
            huefte = (hx, hy - 0.075 + 0.022 * math.cos(2 * w2))
            p["kipp"] = math.radians(-2.0 + 1.5 * math.sin(w2))
            p["kopf"] += math.radians(-3.0 + 4.0 * math.sin(w2 + 0.5))
            sx = 1.06 + 0.10 * math.sin(2 * w2)
            ow = -0.14 + 0.07 * math.sin(2 * w2 + 1.0)
            prof = {"lauf": 1.0}
            pend = [math.radians(2.4) * math.sin(w2 - i * 0.45) for i in range(RN)]
            schw = -0.35 + 0.45 * math.sin(w2)
    elif akt == "schreck":
        huefte = (hx - 0.07, hy + 0.02)
        p["kipp"] = math.radians(5)
        p["kopf"] += math.radians(14)
        spreiz = 1.0
        prof = {"hoch": 1.0}
        pend = [0.03 * math.sin(t * 3.0 - i * 0.4) for i in range(RN)]
        zit = max(zit, 0.25)
        schw = 0.6
    elif akt == "trompeten":
        huefte = (hx - 0.04, hy - 0.03)
        p["kipp"] = math.radians(7)
        p["kopf"] += math.radians(12)
        spreiz = 0.9
        ow += 0.04 * math.sin(t * 9.0)
        prof = {"trompete": 1.0}
        pend = [0.02 * math.sin(t * 7.0 - i * 0.5) for i in range(RN)]
        maul = max(maul, 0.85)
        schw = 0.7
        p["_vl_hoch"] = True
    elif akt == "stampfen":
        if u < 0.45:
            r = weich(u / 0.45)
        elif u < 0.58:
            r = 1.0
        elif u < 0.70:
            q = (u - 0.58) / 0.12
            r = 1.0 - q * q
        else:
            r = 0.0
        dip = math.sin(math.pi * klemm((u - 0.70) / 0.30)) * (1.0 - klemm((u - 0.70) / 0.30)) * 1.6 if u >= 0.70 else 0.0
        p["aufprall"] = 0.70 <= u < 0.76
        p["kipp"] = math.radians(16.0 * r - 2.5 * dip)
        huefte = (hx - 0.06 * r, hy - 0.10 * r - 0.045 * dip)
        p["kopf"] += math.radians(10.0 * r - 4.0 * dip)
        spreiz = max(0.55, 0.9 * r)
        prof = {"hang": 1.0 - r, "hoch": r} if r > 0 else {"hang": 1.0}
        maul = max(maul * 0.6, 0.85 * r, 0.5 if p["aufprall"] else 0.0)
        schw = 0.5 * r + 0.3 * dip
        p["_stampf"] = (u, r)
        if u >= 0.70:
            for k in ("lv", "rv"):
                p["staub"].append((RUHE[k][0] + 0.06, klemm((u - 0.70) / 0.30), k == "lv"))
    elif akt in ("zusammenbrechen", "liegen"):
        if akt == "liegen":
            u = 1.0
        a = weich(klemm(u / 0.40))
        b = weich(klemm((u - 0.40) / 0.15))
        c = weich(klemm((u - 0.55) / 0.30))
        d = weich(klemm((u - 0.85) / 0.15))
        p["kipp"] = math.radians(-28.0 * a - 2.0 * b + 30.0 * c)
        huefte = (hx + 0.04 * a, hy - 0.10 * a - 0.02 * b - 0.38 * c)
        knien = (a, c)
        p["kopf"] += math.radians(6.0 * a - 4.0 * c - 16.0 * d)
        spreiz = 0.45 * a * (1 - c)
        sx = 0.92 + 0.03 * math.sin(t * 1.1)
        ow = 0.16 * d + 0.02 * math.sin(t * 1.1)
        wb = weich(klemm((u - 0.55) / 0.45))
        prof = {"hang": 1.0 - wb, "boden": wb}
        pend = [0.01 * math.sin(t * 1.0 - i * 0.3) for i in range(RN)]
        maul = maul + 0.3 * a * (1 - d)
        schw = -0.1 * d
        p["bauch"] = d * math.sin(t * 1.6)
        huefte = (huefte[0], huefte[1] + 0.008 * d * math.sin(t * 1.6))
        if 0.36 < u < 0.62:
            p["staub"].append((0.55, klemm((u - 0.36) / 0.26), True))
        if 0.78 < u < 1.0:
            p["staub"].append((-0.2, klemm((u - 0.78) / 0.22), True))
    # Ruhe/Schreck: kleine Atmung
    p["_huefte"] = huefte
    _setze_huefte(p, huefte)
    S = _welt(p, SCHULTER_L)
    Sf = _welt(p, add(SCHULTER_L, FERN))
    if knien:
        a, c = knien
        for k, s in (("lv", S), ("rv", Sf)):
            g0 = (RUHE[k][0], LF)
            g1 = (s[0] + 0.10 + (0.07 if k == "rv" else 0.0), KNIE_R)
            g = lerp(g0, g1, a)
            pa[k] = math.radians(-90.0 - 80.0 * a)
            pf[k] = _sohle(g, pa[k], LF)
        for k, hl in (("lh", HUEFT_L), ("rh", add(HUEFT_L, FERN))):
            H = _welt(p, hl)
            g0 = (RUHE[k][0], LFH)
            g1 = _knie_ziel(H)
            if k == "rh":
                g1 = (g1[0] + 0.05, g1[1])
            g = lerp(g0, g1, c)
            pa[k] = math.radians(-90.0 - 98.0 * c)
            pf[k] = _sohle(g, pa[k], LFH)
    if p.get("_stampf"):
        u_, r = p["_stampf"]
        for k, s, o in (("lv", S, 0.0), ("rv", Sf, 0.05)):
            rr = klemm(r - o * (1 - r)) if r < 1 else 1.0
            hoch = (s[0] + 0.33 + o, s[1] - 0.66)
            hoch_g = _gelenk(hoch, math.radians(-140), LF)
            boden = RUHE[k] if u_ < 0.58 else (RUHE[k][0] + 0.06, 0.0)
            boden_g = _gelenk(boden, -math.pi / 2, LF)
            g = lerp(boden_g, hoch_g, rr)
            pa[k] = math.radians(-90.0 - 50.0 * rr)
            pf[k] = _sohle(g, pa[k], LF)
    if p.get("_vl_hoch"):
        g = (S[0] + 0.16, 0.30)
        pa["lv"] = math.radians(-135)
        pf["lv"] = _sohle(g, pa["lv"], LF)
    spreiz = float(z["ohren"]) if z.get("ohren") is not None else spreiz
    p["spreiz"] = spreiz
    p["ohr_sx"] = sx * (1.0 + 0.18 * spreiz)
    p["ohr_w"] = ow - 0.30 * spreiz
    # Ruessel
    w = p["kipp"] + p["kopf"]
    # "boden" ist ein Weltwinkel (Ruessel faellt senkrecht zum Boden), alle anderen gelten relativ zum Kopf
    a0 = sum((PROFILE[n][0] - (math.degrees(w) if n == "boden" else 0.0)) * wt for n, wt in prof.items())
    ks = [sum(PROFILE[n][1][i] * w for n, w in prof.items()) for i in range(RN)]
    ru = z.get("ruessel")
    if isinstance(ru, (int, float)):
        a0 = float(ru)
    elif isinstance(ru, (list, tuple)) and ru:
        ks = [float(ru[i % len(ru)]) for i in range(RN)]
    p["r_a0"] = math.radians(a0)
    p["r_ks"] = [math.radians(k) + e for k, e in zip(ks, pend)]
    p["maul"] = klemm(float(z["maul"]) if z.get("maul") is not None else maul)
    p["schw"] = schw
    zit = float(z["zittern"]) if z.get("zittern") is not None else zit
    if zit:
        dx = 0.006 * zit * math.sin(t * 61.0)
        p["O"] = (p["O"][0] + dx, p["O"][1] + 0.003 * zit * math.sin(t * 47.0))
        p["kopf"] += 0.02 * zit * math.sin(t * 53.0)
    p["zit"] = zit
    p["pf"], p["pa"] = pf, pa
    if mm.get("blinz") and TB.blinzelt(t, 17, abstand=3.6):
        p["blinzeln"] = True
    # Kopf
    w = p["kipp"] + p["kopf"]
    neck = _welt(p, NACKEN_L)
    p["w"] = w
    p["hc"] = add(neck, rot((KOPF_AB[0] * fig["ks"], KOPF_AB[1] * fig["ks"]), w))
    return p


def _hw(p, q):
    return add(p["hc"], rot((q[0] * p["KS"], q[1] * p["KS"]), p["w"]))


def _ruessel_kette(p, fig):
    KS = p["KS"]
    l = KS * RL * fig["rl"] / RN
    basis = _hw(p, (0.235, -0.06))
    a = p["w"] + p["r_a0"]
    pts = [add(basis, (-math.cos(a) * 0.07 * KS, -math.sin(a) * 0.07 * KS)), basis]
    ws = [0.21 * KS, 0.21 * KS]
    winkel = [a, a]
    am_boden = False
    for i in range(RN):
        s = (i + 1) / RN
        hb = KS * (0.20 - 0.135 * s) / 2
        if am_boden:
            a += (max(0.0, p["r_ks"][i]) + math.radians(19)) if i >= RN - 5 else 0.0
        else:
            a += p["r_ks"][i]
        q = add(pts[-1], (math.cos(a) * l, math.sin(a) * l))
        if q[1] < hb + 0.006:              # Ruessel liegt auf dem Boden auf, nie darunter
            am_boden = True
            a = 0.0                       # liegt immer nach vorn (nie unter die Brust)
            dy = (hb + 0.006) - pts[-1][1]
            dx = math.sqrt(max(0.0, l * l - dy * dy)) if abs(dy) < l else 0.0
            q = (pts[-1][0] + dx, hb + 0.006)
        pts.append(q)
        ws.append(2 * hb)
        winkel.append(a)
    return pts, ws, winkel


# ------------------------------------------------------------------ Zeichnen: Teile
def _farben(fig, z):
    haut = fig["haut"]
    return dict(haut=haut, d=TB.misch(haut, "#3a3340", 0.32), h=TB.misch(haut, "#e4dde2", 0.35),
                fern=TB.misch(haut, "#3a3340", 0.24), lippe=TB.misch(haut, "#c98f96", 0.35))


def _fuss(M, gelenk, a, L, farbe):
    """Saeulenfuss vom Gelenk in Richtung a (Sohle bei x = L), 3 Zehennaegel am unteren Vorderrand."""
    cr = M.cr
    cr.save(); cr.translate(*gelenk); cr.rotate(a)
    M.glatt([(-0.03, -0.104), (L * 0.6, -0.118), (L, -0.128), (L + 0.008, -0.06), (L + 0.008, 0.08), (L, 0.132),
             (L * 0.6, 0.124), (-0.03, 0.104)], zu=True, n=5)
    M.fuell(farbe, 8)
    M.linie([(L * 0.35, -0.10), (L * 0.42, 0.0), (L * 0.35, 0.10)], 3, TINTE, 0.4, glatt=True)
    for y in (0.098, 0.035, -0.028):
        M.ell(L - 0.016, y, 0.022, 0.027); M.fuell(NAGEL, 3)
    cr.restore()
    return _sohle(gelenk, a, L)


def _falten_bein(M, e, wr, breite, farbe_d):
    d = (wr[0] - e[0], wr[1] - e[1])
    ln = math.hypot(*d) or 1e-6
    d = (d[0] / ln, d[1] / ln)
    n = (-d[1], d[0])
    for f in (0.28, 0.55, 0.78):
        c = (e[0] + d[0] * ln * f, e[1] + d[1] * ln * f)
        M.linie([(c[0] + n[0] * breite * 0.42, c[1] + n[1] * breite * 0.42), (c[0] + d[0] * 0.014, c[1] + d[1] * 0.014),
                 (c[0] - n[0] * breite * 0.42, c[1] - n[1] * breite * 0.42)], 3, farbe_d, 0.55, roh=False, glatt=True)


def _bein(M, p, k, F, nah):
    vorn = k[1] == "v"
    if vorn:
        s = _welt(p, SCHULTER_L if k == "lv" else add(SCHULTER_L, FERN))
        gz = _gelenk(p["pf"][k], p["pa"][k], LF)
        e, wr = TB.ik(s, gz, VO, VU, -1)          # Ellbogen nur nach hinten
        L, br = LF, BV
    else:
        s = _welt(p, HUEFT_L if k == "lh" else add(HUEFT_L, FERN))
        gz = _gelenk(p["pf"][k], p["pa"][k], LFH)
        e, wr = TB.ik(s, gz, HO, HU, +1)          # Knie nur nach vorn
        L, br = LFH, BH
    farbe = F["haut"] if nah else F["fern"]
    if nah:
        mx, my = (s[0] + e[0]) / 2, (s[1] + e[1]) / 2
        ang = math.atan2(e[1] - s[1], e[0] - s[0])
        M.ell(mx, my, (VO if vorn else HO) * 0.62, 0.20 if not vorn else 0.17, ang)
        M.fuell(farbe, 8)
        M.strich([e, wr], br, farbe, rand=8)
        M.ell(e[0], e[1], br * 0.5, br * 0.5); M.fuell(farbe, 0)
    else:
        M.strich([s, e, wr], br, farbe, rand=8)
    _falten_bein(M, e, wr, br, F["d"])
    sohle = _fuss(M, wr, p["pa"][k], L, farbe)
    return sohle


def _schwanz(M, p, F, t):
    r = _welt(p, SCHWANZ_L)
    a = p["kipp"] + math.radians(-93) + 0.20 * p["schw"]
    pts = [r]
    for i in range(6):
        a += 0.025 * math.sin(t * 2.4 - i * 0.6) - 0.015 * p["schw"]
        pts.append(add(pts[-1], (math.cos(a) * 0.085, math.sin(a) * 0.085)))
    M.strich(pts, 0.036, F["haut"], rand=6)
    e = pts[-1]
    for j in range(7):
        aa = a + math.radians(-30 + j * 10)
        M.linie([e, (e[0] + math.cos(aa) * 0.075, e[1] + math.sin(aa) * 0.075)], 6, "#2e2630", 1.0)
    M.ell(e[0], e[1], 0.018, 0.018); M.fuell(F["haut"], 4)


def _ohr_pts(p, fern=False):
    sx, ow = p["ohr_sx"], p["ohr_w"]
    out = []
    for q in OHR:
        v = rot(((q[0] - OHR_R[0]) * sx, q[1] - OHR_R[1]), ow)
        if fern:
            v = (v[0] * 0.82, v[1] * 0.88)
        out.append((OHR_R[0] + v[0] + (-0.03 if fern else 0.0), OHR_R[1] + v[1] + (0.07 if fern else 0.0)))
    return out


def _ohr_punkt(p, q):
    v = rot(((q[0] - OHR_R[0]) * p["ohr_sx"], q[1] - OHR_R[1]), p["ohr_w"])
    return (OHR_R[0] + v[0], OHR_R[1] + v[1])


def _kopfrahmen(M, p):
    cr = M.cr
    cr.save(); cr.translate(*p["hc"]); cr.rotate(p["w"]); cr.scale(p["KS"], p["KS"])


def _ohr_nah(M, p, z, F, t):
    cr = M.cr
    _kopfrahmen(M, p)
    pts = _ohr_pts(p)
    M.glatt(pts, n=6)
    M.fuell_verlauf(M.verlauf(-0.3, 0.35, -0.3, -0.5, (0, F["h"]), (0.5, F["haut"]), (1, F["d"])), 8)
    sp = p["spreiz"]
    if sp > 0.05:                       # abgespreizt: Innenseite (rosa-grau) wird sichtbar
        m = (-0.36, -0.02)
        inn = [(m[0] + (q[0] - m[0]) * 0.74, m[1] + (q[1] - m[1]) * 0.74) for q in pts]
        M.glatt(inn, n=6); M.farbe(OHR_INNEN, 0.55 * sp); cr.fill()
    for v in ((-0.10, 0.10, -0.32, 0.22, -0.52, 0.16), (-0.10, 0.0, -0.36, -0.02, -0.55, -0.10), (-0.10, -0.10, -0.30, -0.22, -0.42, -0.40)):
        a1 = _ohr_punkt(p, (v[0], v[1])); a2 = _ohr_punkt(p, (v[2], v[3])); a3 = _ohr_punkt(p, (v[4], v[5]))
        M.linie([a1, a2, a3], 4, F["d"], 0.45, roh=False, glatt=True)
    # Ohrfalte am Grund
    M.linie([_ohr_punkt(p, (-0.10, 0.20)), _ohr_punkt(p, (-0.13, 0.02)), _ohr_punkt(p, (-0.11, -0.14))], 5, TINTE, 0.5, glatt=True)
    ow_ = float(z.get("ohr_wunde", 0.0))
    if ow_ > 0.01:
        q = _ohr_punkt(p, OHR_STICH)
        r0 = 0.016 + 0.014 * ow_
        M.ell(q[0], q[1], r0 * 1.9, r0 * 1.7); M.cr.set_source_rgba(0.95, 0.45, 0.45, 0.35 * ow_); M.cr.fill()
        M.ell(q[0], q[1], r0, r0 * 0.9); M.fuell(STICH, 3, roh=True)
        M.ell(q[0] - r0 * 0.3, q[1] + r0 * 0.3, r0 * 0.3, r0 * 0.25); M.cr.set_source_rgba(1, 0.85, 0.85, 0.8); M.cr.fill()
    cr.restore()


def _zahn(M, p, groesse, fern, F):
    if groesse <= 0.01:
        return
    cr = M.cr
    _kopfrahmen(M, p)
    b = (0.17 + (0.05 if fern else 0.0), -0.19 + (0.01 if fern else 0.0))
    Lz = 0.40 * groesse
    n = 9
    pts = [b]
    a = math.radians(-78)
    for i in range(n):
        a += math.radians(118.0 / n)
        pts.append(add(pts[-1], (math.cos(a) * Lz / n, math.sin(a) * Lz / n)))
    li, re = [], []
    for i, q in enumerate(pts):
        s = i / n
        hb = (0.055 * (0.75 + 0.25 * min(groesse, 1.4)) * (1 - s) + 0.008 * s) / 2
        q0 = pts[max(0, i - 1)]; q1 = pts[min(n, i + 1)]
        d = (q1[0] - q0[0], q1[1] - q0[1]); ln = math.hypot(*d) or 1e-6
        nn = (-d[1] / ln, d[0] / ln)
        li.append((q[0] + nn[0] * hb, q[1] + nn[1] * hb)); re.append((q[0] - nn[0] * hb, q[1] - nn[1] * hb))
    M.pfad(li + re[::-1])
    farbe = ZAHN_D if fern else ZAHN
    M.fuell(farbe, 5)
    if not fern:
        M.glanz([pts[2], pts[5], pts[7]], 4, 0.5)
        M.ell(b[0], b[1] + 0.005, 0.040, 0.030, math.radians(-20)); M.fuell(F["haut"], 5)   # Lippenscheide
    cr.restore()


def _maul(M, p, F):
    cr = M.cr
    _kopfrahmen(M, p)
    m = p["maul"]
    if m > 0.04:
        M.glatt([(0.02, -0.13), (0.20, -0.11), (0.25, -0.19 - 0.10 * m), (0.13, -0.26 - 0.12 * m), (0.02, -0.22 - 0.06 * m)], n=5)
        M.fuell(INNEN, 6, roh=True)
        M.ell(0.12, -0.21 - 0.085 * m, 0.07, 0.03 + 0.012 * m, math.radians(-8)); M.fuell(ZUNGE, 0, roh=True)
    J = (0.02, -0.19)
    kw = math.radians(-28) * m
    lip = [(0.02, -0.17), (0.14, -0.20), (0.24, -0.245), (0.20, -0.285), (0.10, -0.29), (0.02, -0.255)]
    lip = [add(J, rot((q[0] - J[0], q[1] - J[1]), kw)) for q in lip]
    M.glatt(lip, n=5); M.fuell(F["lippe"], 7)
    cr.restore()


def _schaedel_pfad(M, p):
    cr = M.cr
    _kopfrahmen(M, p)
    M.glatt(SCHAEDEL, n=7)
    cr.restore()


def _ruessel_pfad(M, pts, ws, winkel):
    li, re = [], []
    for q, w_, a in zip(pts, ws, winkel):
        n = (-math.sin(a), math.cos(a))
        li.append((q[0] + n[0] * w_ / 2, q[1] + n[1] * w_ / 2)); re.append((q[0] - n[0] * w_ / 2, q[1] - n[1] * w_ / 2))
    li = TB.catmull(li, 3, zu=False); re = TB.catmull(re, 3, zu=False)
    e, a = pts[-1], winkel[-1]
    hb = ws[-1] / 2
    bogen = [(e[0] + math.cos(a + math.pi / 2 - k * math.pi / 6) * hb, e[1] + math.sin(a + math.pi / 2 - k * math.pi / 6) * hb) for k in range(1, 6)]
    M.pfad(li + bogen + re[::-1])


def _kopf_und_ruessel(M, p, z, t, F, fig):
    cr = M.cr
    pts, ws, winkel = _ruessel_kette(p, fig)
    hc = p["hc"]
    grad = M.verlauf(hc[0], hc[1] + 0.34 * p["KS"], hc[0], hc[1] - 1.0, (0, F["h"]), (0.35, F["haut"]), (1, F["d"]))
    # gemeinsamer Umriss: erst beide Konturen breit, dann beide Flaechen -> keine Naht zwischen Kopf und Ruessel
    c = TB.hexc(TINTE)
    for f in (_schaedel_pfad, None):
        if f:
            f(M, p)
        else:
            _ruessel_pfad(M, pts, ws, winkel)
        cr.set_source_rgba(c[0], c[1], c[2], 1); cr.set_line_width(M.px(16)); cr.stroke()
    _schaedel_pfad(M, p); cr.set_source(grad); cr.fill()
    _ruessel_pfad(M, pts, ws, winkel); cr.set_source(grad); cr.fill()
    # Querrillen
    for i in range(3, len(pts) - 1):
        q, w_, a = pts[i], ws[i], winkel[i]
        n = (-math.sin(a), math.cos(a)); d = (math.cos(a), math.sin(a))
        for off in (0.0, 0.5):
            if off and i >= len(pts) - 2:
                continue
            qq = add(q, (d[0] * off * 0.07 * p["KS"], d[1] * off * 0.07 * p["KS"]))
            M.linie([(qq[0] + n[0] * w_ * 0.44, qq[1] + n[1] * w_ * 0.44), (qq[0] + d[0] * 0.012, qq[1] + d[1] * 0.012),
                     (qq[0] - n[0] * w_ * 0.44, qq[1] - n[1] * w_ * 0.44)], 3 if off else 4, F["d"], 0.55 if not off else 0.35,
                    roh=False, glatt=True)
    # Spitze: Endscheibe mit Nasenloechern + Finger
    e, a = pts[-1], winkel[-1]
    hb = ws[-1] / 2
    cr.save(); cr.translate(*e); cr.rotate(a)
    M.pfad([(0.004, hb * 0.6), (0.036 * p["KS"], hb * 0.85), (0.03 * p["KS"], hb * 0.2), (0.004, hb * 0.1)])
    M.fuell(F["haut"], 5)
    M.ell(0.006, 0.0, 0.016 * p["KS"], hb * 0.95); M.fuell(F["h"], 5)
    M.ell(0.008, hb * 0.38, 0.006 * p["KS"], hb * 0.22); M.fuell("#2b2028", 0, roh=True)
    M.ell(0.008, -hb * 0.38, 0.006 * p["KS"], hb * 0.22); M.fuell("#2b2028", 0, roh=True)
    cr.restore()
    # Ruessel-Glanz an der Oberseite
    gl = []
    for i in range(2, len(pts) - 3, 2):
        q, w_, a = pts[i], ws[i], winkel[i]
        n = (-math.sin(a), math.cos(a))
        gl.append((q[0] + n[0] * w_ * 0.28, q[1] + n[1] * w_ * 0.28))
    if len(gl) >= 3:
        M.glanz(gl[:4], 5, 0.30)
    # Stirn- und Wangenfalten
    _kopfrahmen(M, p)
    M.glanz([(-0.12, 0.24), (0.0, 0.29), (0.13, 0.26)], 7, 0.35)
    for v in (((0.12, 0.20), (0.20, 0.19), (0.26, 0.14)), ((0.16, 0.13), (0.24, 0.10), (0.28, 0.05)),
              ((-0.02, -0.08), (0.06, -0.12), (0.14, -0.12))):
        M.linie(list(v), 4, F["d"], 0.45, roh=False, glatt=True)
    if fig.get("flaum"):
        for k in range(9):
            ang = math.radians(150 - k * 12)
            b0 = (math.cos(ang) * 0.20, 0.04 + math.sin(ang) * 0.27)
            b1 = (b0[0] + math.cos(ang) * 0.05 + 0.01 * math.sin(k * 2.0), b0[1] + math.sin(ang) * 0.055)
            M.linie([b0, b1], 3, "#4a3f48", 0.85)
    cr.restore()
    return pts[-1], winkel[-1]


def _auge(M, p, z, t, F):
    cr = M.cr
    mm = p["mm"]
    _kopfrahmen(M, p)
    ex, ey = AUGE
    weit = mm["weit"]
    rx, ry = 0.066 * weit, 0.079 * weit
    blick = float(z.get("blick", 0.0)) * 0.012
    zi = p["zit"] * 0.004 * math.sin(t * 57.0)
    # Augenhoehle (Hautfalte rund ums Auge)
    M.ell(ex, ey, rx + 0.022, ry + 0.02); M.farbe(F["d"], 0.35); cr.fill()
    if p.get("blinzeln"):
        M.ell(ex, ey, rx, ry); M.fuell(F["h"], 5)
        M.linie([(ex - rx, ey + 0.004), (ex, ey - 0.018), (ex + rx, ey + 0.004)], 7, glatt=True)
        for k in range(3):
            x = ex - rx * 0.5 + k * rx * 0.5
            M.linie([(x, ey - 0.012), (x - 0.008, ey - 0.03)], 3)
    else:
        M.ell(ex, ey, rx, ry); M.fuell(AUGE_W, 5, roh=True)
        ir = 0.037 * mm["pup"] * min(weit, 1.1)
        ix, iy = ex + 0.016 + blick + zi, ey - 0.004
        M.ell(ix, iy, ir, ir * 1.08); M.fuell(IRIS, 0, roh=True)
        M.ell(ix + 0.002, iy, ir * 0.55, ir * 0.6); M.fuell("#120c0e", 0, roh=True)
        M.ell(ix + ir * 0.35, iy + ir * 0.45, ir * 0.32, ir * 0.32); cr.set_source_rgba(1, 1, 1, 0.95); cr.fill()
        lid = mm["lid"]
        if lid > 0.01:
            cr.save(); M.ell(ex, ey, rx, ry); cr.clip()
            yl = ey + ry - 2 * ry * lid
            cr.rectangle(ex - rx - 0.01, yl, 2 * rx + 0.02, ry * 2 + 0.02)
            M.farbe(F["h"]); cr.fill()
            M.linie([(ex - rx, yl + 0.004), (ex, yl - 0.006), (ex + rx, yl + 0.004)], 6, glatt=True)
            cr.restore()
            ylid = yl
        else:
            ylid = ey + ry
        M.ell(ex, ey, rx, ry); M.rand(5)
        # Wimpern (Elefanten haben lange Wimpern)
        for k in range(3):
            x = ex - rx * 0.55 + k * rx * 0.45
            y0 = min(ylid, ey + ry * math.sqrt(max(0.0, 1 - ((x - ex) / rx) ** 2))) - 0.002
            M.linie([(x, y0), (x - 0.012, y0 + 0.022)], 3)
        if mm.get("saecke"):
            M.linie([(ex - rx * 0.8, ey - ry - 0.012), (ex, ey - ry - 0.022), (ex + rx * 0.8, ey - ry - 0.012)], 4, TINTE, 0.6, glatt=True)
    # Braue (Hautwulst)
    bh, bk = mm["brauen"]
    by = ey + ry + 0.028 + bh
    yv = min(by - bk, 0.262)                   # Braue bleibt im Schaedel
    M.linie([(ex - 0.066, min(by + 0.004, 0.262)), (ex, min(by + 0.012 - bk * 0.5, 0.268)), (ex + 0.058, yv)], 9, TINTE, 0.85, glatt=True)
    # Kraehenfuesse hinter dem Auge
    for k in (-1, 0, 1):
        M.linie([(ex - rx - 0.018, ey + k * 0.022), (ex - rx - 0.045, ey + k * 0.034)], 3, F["d"], 0.6, roh=False)
    cr.restore()


def _schweiss(M, p, z, t, F):
    sw = float(z.get("schweiss", 0.0))
    if sw <= 0.01:
        return
    cr = M.cr
    for i, q in enumerate([(0.15, 0.10), (0.45, 0.04), (0.72, 0.14), (0.30, -0.16), (0.92, -0.06), (-0.06, 0.02),
                           (0.58, -0.26), (0.06, -0.20)]):
        w_ = _welt(p, q)
        M.ell(w_[0] + 0.02, w_[1] - 0.03, 0.06, 0.04); M.farbe(F["d"], 0.22 * sw); cr.fill()   # nasser Fleck
        if TB.rausch(i, 5) < 0.35 + 0.65 * sw:
            M.cr.move_to(w_[0], w_[1] + 0.03)
            M.cr.curve_to(w_[0] + 0.02, w_[1], w_[0] + 0.017, w_[1] - 0.022, w_[0], w_[1] - 0.022)
            M.cr.curve_to(w_[0] - 0.017, w_[1] - 0.022, w_[0] - 0.02, w_[1], w_[0], w_[1] + 0.03)
            M.cr.close_path(); M.fuell(SCHWEISS, 3, a=0.9, roh=True)
            M.ell(w_[0] - 0.005, w_[1] - 0.004, 0.005, 0.007); cr.set_source_rgba(1, 1, 1, 0.9); cr.fill()
    for i in range(int(3 + 5 * sw)):     # fallende Tropfen vom Bauch
        q = _welt(p, (0.05 + i * 0.13, -0.45 + 0.04 * math.sin(i)))
        ph = (t * 1.3 + TB.rausch(i, 8)) % 1.0
        y = q[1] - ph * max(0.05, q[1] - 0.02)
        x = q[0]
        M.cr.move_to(x, y + 0.026); M.cr.curve_to(x + 0.016, y, x + 0.013, y - 0.018, x, y - 0.018)
        M.cr.curve_to(x - 0.013, y - 0.018, x - 0.016, y, x, y + 0.026); M.cr.close_path()
        M.fuell(SCHWEISS, 3, a=0.85 * sw, roh=True)
    _kopfrahmen(M, p)
    for q in ((-0.06, 0.24), (0.06, 0.25)):
        M.cr.move_to(q[0], q[1] + 0.025); M.cr.curve_to(q[0] + 0.016, q[1], q[0] + 0.013, q[1] - 0.018, q[0], q[1] - 0.018)
        M.cr.curve_to(q[0] - 0.013, q[1] - 0.018, q[0] - 0.016, q[1], q[0], q[1] + 0.025); M.cr.close_path()
        M.fuell(SCHWEISS, 3, a=0.9 * sw, roh=True)
    cr.restore()


def _staub(M, p, z, t):
    st = float(z.get("staub", 0.0))
    if st <= 0.01 or not p["staub"]:
        return
    cr = M.cr
    for i, (x, alter, nah) in enumerate(p["staub"]):
        for k in range(4):
            r = (0.05 + 0.10 * alter) * (0.7 + 0.5 * TB.rausch(k + i * 4, 3)) * (0.6 + 0.5 * st)
            dx = (k - 1.5) * 0.07 * (0.6 + alter)
            dy = 0.03 + 0.06 * alter * TB.rausch(k, 9)
            M.ell(x + dx, dy + r * 0.5, r, r * 0.75)
            M.farbe(STAUB, 0.65 * st * (1.0 - 0.75 * alter)); cr.fill_preserve()
            c = TB.hexc("#a08a66"); cr.set_source_rgba(c[0], c[1], c[2], 0.35 * st * (1 - alter)); cr.set_line_width(M.px(3)); cr.stroke()


def _koerper(M, p, z, F):
    cr = M.cr
    bauch = p["bauch"]
    um = []
    for q in UMRISS:
        if bauch and q[1] > -0.2:
            q = (q[0], q[1] + 0.022 * bauch * klemm((q[1] + 0.2) / 0.4))
        um.append(_welt(p, q))
    kurve = TB.catmull(um, 9)
    M.pfad(kurve)
    top = _welt(p, (0.45, 0.25)); bot = _welt(p, (0.45, -0.49))
    M.fuell_verlauf(M.verlauf(top[0], top[1], bot[0], bot[1], (0, F["h"]), (0.45, F["haut"]), (1, F["d"])), 9)
    cr.save(); M.pfad(kurve); cr.clip()
    b1 = _welt(p, (0.45, -0.54))
    M.ell(b1[0], b1[1], 0.72, 0.16, p["kipp"]); M.farbe(F["d"], 0.5); cr.fill()
    for f in FALTEN:
        M.linie([_welt(p, q) for q in f], 4, F["d"], 0.45, roh=False, glatt=len(f) > 2)
    cr.restore()
    M.glanz([_welt(p, (-0.18, 0.15)), _welt(p, (0.10, 0.22)), _welt(p, (0.40, 0.17))], 8, 0.30)
    M.glanz([_welt(p, (0.62, 0.22)), _welt(p, (0.80, 0.25))], 7, 0.25)


# ------------------------------------------------------------------ Hauptfunktion
def zeichne_elefant(figur, zustand, ziel_png=None, surface=None):
    z = dict(zustand or {})
    figur = figur if figur in VARIANTEN else "elefant"
    fig = dict(VARIANTEN[figur])
    t = float(z.get("t", 0.0))
    sp = bool(z.get("spiegel", False))
    g = GROSS * fig["g"] * float(z.get("groesse", 1.0))
    p = _pose(fig, z, t)
    F = _farben(fig, z)
    sf = TB.neue_flaeche(surface)
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, TB.B, TB.H)
    cr = cairo.Context(tmp)
    M = TB.Mal(cr, g, z.get("licht", "tag"), sp)
    akt = p["akt"]
    liegt = akt in ("liegen", "zusammenbrechen")
    if z.get("schatten", True):
        TB.boden_schatten(M, -0.12 + (0.06 if liegt else 0.0), 1.0 if not liegt else 1.1)
    # 1) fernes Ohr (lugt hinter Kopf/Ruecken hervor)
    _kopfrahmen(M, p)
    M.glatt(_ohr_pts(p, fern=True), n=6); M.fuell(F["fern"], 7)
    cr.restore()
    # 2) Schwanz, ferne Beine
    _schwanz(M, p, F, t)
    fuss = {}
    fuss["hr"] = _bein(M, p, "rh", F, False)
    fuss["vr"] = _bein(M, p, "rv", F, False)
    # 3) Rumpf, nahe Beine
    _koerper(M, p, z, F)
    fuss["hl"] = _bein(M, p, "lh", F, True)
    fuss["vl"] = _bein(M, p, "lv", F, True)
    # 4) Kopf: ferner Zahn, Maul, Schaedel + Ruessel, naher Zahn, nahes Ohr, Auge
    _zahn(M, p, fig["zahn"], True, F)
    _maul(M, p, F)
    spitze, spitze_w = _kopf_und_ruessel(M, p, z, t, F, fig)
    _zahn(M, p, fig["zahn"], False, F)
    _ohr_nah(M, p, z, F, t)
    _auge(M, p, z, t, F)
    _schweiss(M, p, z, t, F)
    _staub(M, p, z, t)
    # Meta
    kp = [_hw(p, q) for q in ((-0.30, 0.36), (0.40, 0.36), (0.40, -0.34), (-0.30, -0.34))]
    meta_m = dict(kopf_oben=_hw(p, (0.0, 0.32)), auge=_hw(p, AUGE), ohr_stich=_hw(p, _ohr_punkt(p, OHR_STICH)),
                  ruessel_spitze=add(spitze, (math.cos(spitze_w) * 0.02, math.sin(spitze_w) * 0.02)),
                  fuss_vl=fuss["vl"], fuss_vr=fuss["vr"], fuss_hl=fuss["hl"], fuss_hr=fuss["hr"],
                  ruecken=_welt(p, (0.45, 0.20)))
    meta = {k: M.P(v) for k, v in meta_m.items()}
    meta["kopf_kasten"] = TB.kasten_px(M, kp)
    M.fertig()
    TB.koernung(tmp, 0.045)
    ctx = cairo.Context(sf); ctx.set_source_surface(tmp, 0, 0); ctx.paint()
    TB.speichern(sf, ziel_png)
    meta.update(figur=figur, aktion=akt, mimik=p["mimik"], t=round(t, 3), datei=str(ziel_png) if ziel_png else None,
                groesse=[TB.B, TB.H], fuss=list(TB.FUSS), px_je_m=round(TB.PX_JE_M * g, 2), spiegel=sp,
                aufprall=bool(p["aufprall"]), hoehe_m=round(1.25 * g, 2), ruessel_winkel=round(math.degrees(spitze_w), 1))
    return meta
