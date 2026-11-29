#!/usr/bin/env python3
"""Tonmischung eines Projekts: Stimme + Musikbett + Atmo + Effekte -> ton.wav (48 kHz Stereo, Endlautheit).

    python werkzeuge/tonmischung.py projekte/<projekt> [--dauer 30] [--szenen szenen] [--aus ton] [--spuren ORDNER [--nur-spuren]]

Liest   stimme.wav, sprechzeiten.json   (werkzeuge/stimme_piper.py)
        szenen/*_ton.json               (Tonereignisse aus dem Bauskript: Schritte, Klopfen, Einschlaege, Atmo-Wechsel)
        tonplan.json (optional)         Spannungskurve des Musikbetts und Pegel-Korrekturen
Schreibt ton.wav und ton_bericht.json (mit --aus NAME: NAME.wav und NAME_bericht.json – fuer eine weitere Fassung, ohne ton.wav zu ueberschreiben).
--szenen ORDNER   Tonereignisse aus ORDNER/*_ton.json (Standard: szenen)
--spuren ORDNER   schreibt zusaetzlich die Einzelspuren vor der Endbearbeitung: stimme.wav, musik.wav (Bett + Atmo), effekte.wav –
                  Grundlage fuer qa/tonsync.py. Mit --nur-spuren werden ton.wav und ton_bericht.json NICHT geschrieben (nichts ueberschrieben).

Gemischt wird nach den Messwerten der Referenzen (studio/stile/folklore_horror.json, Abschnitt ton):
    Stimme vorn und in der Mitte · Bett 6–10 dB darunter, 56–80 % seiner Energie unter 120 Hz, leise in ruhigen Passagen und
    anschwellend zum Hoehepunkt · fast mono (Korrelation 0,95–0,97) · -16,4 LUFS, Spitzen hoechstens -1,5 dBTP.
Die Klangerzeuger (Drone, Atmo, Grundeffekte) kommen aus .claude/skills/horror/tools/sfx.py – rein rechnerisch, keine Samples,
keine Lizenzfragen. Projektbezogene Effekte (Sichel, Kette, Fauchen ...) stehen hier in EFFEKTE.
"""
import glob
import json
import os
import subprocess
import sys

import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.normpath(os.path.join(HIER, "..", "..", ".claude", "skills", "horror", "tools")))
import sfx as S  # noqa: E402

SR = S.SR
STIMME_DB = -19.5                       # aktive Lautheit der Stimme vor der Endnormalisierung
rng = np.random.default_rng(77)


# ------------------------------------------------------------------ eigene Effekte
def _huelle(t, an, ab):
    return np.clip(t / max(an, 1e-4), 0, 1) * np.exp(-np.maximum(t - an, 0) / ab)


def _klang(t, teiltoene, ab):
    return sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t / (ab * d)) for f, a, d, p in teiltoene)


def schritt_weich():
    t = S.tvec(0.28)
    y = np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.045) + S.bp(S.noise(0.28), 700, 2800) * np.exp(-t / 0.035) * 0.5
    return S.stereo(y, 0.0)


def stampfen():
    t = S.tvec(0.9)
    f = 42 + 60 * np.exp(-t / 0.08)
    wumms = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    schnee = S.bp(S.noise(0.9), 1400, 5200) * _huelle(t, 0.01, 0.07) * 0.25
    return S.reverb(S.stereo(wumms + schnee, 0.1), 1.6, 0.25, 0.3)[: len(t) + SR // 2]


def glocken():
    t = S.tvec(1.4)
    y = np.zeros(len(t))
    for f0, start in ((1180, 0.0), (1420, 0.07), (990, 0.15)):
        tt = np.maximum(t - start, 0)
        y += (t >= start) * _klang(tt, [(f0, 1.0, 1.0, 0.0), (f0 * 2.76, 0.5, 0.6, 1.0), (f0 * 5.4, 0.25, 0.35, 2.0)], 0.35)
    return S.reverb(S.stereo(y * 0.5, -0.1), 1.2, 0.25, 0.7)[: len(t)]


def kette():
    dur = 1.0
    t = S.tvec(dur)
    y = np.zeros(len(t))
    for start in np.sort(rng.uniform(0.0, 0.75, 18)):
        tt = np.maximum(t - start, 0)
        f0 = rng.uniform(1900, 3200)
        y += (t >= start) * _klang(tt, [(f0, 1.0, 1.0, 0.0), (f0 * 1.71, 0.6, 0.7, 1.3), (f0 * 2.93, 0.35, 0.5, 2.1)], 0.028) * rng.uniform(0.35, 1.0)
    return S.reverb(S.stereo(y * 0.5, 0.1), 0.9, 0.2, 0.7)[: len(t)]


def rute():
    dur = 0.6
    t = S.tvec(dur)
    y = np.zeros(len(t))
    x = S.hp(S.noise(dur), 1800)
    for start in (0.0, 0.14, 0.28, 0.42):
        tt = t - start
        y += x * np.exp(-((tt - 0.05) / 0.035) ** 2)
    return S.stereo(y * 0.8, -0.15)


def sichel():
    t = S.tvec(1.3)
    ring = _klang(t, [(2090, 1.0, 1.0, 0.0), (3340, 0.7, 0.8, 1.0), (5120, 0.5, 0.55, 2.0), (7460, 0.3, 0.35, 0.5)], 0.26)
    schab = S.bp(S.noise(1.3), 3000, 9000) * np.exp(-((t - 0.05) / 0.04) ** 2) * 0.8
    return S.reverb(S.stereo((ring * 0.4 + schab) * 0.8, -0.2), 1.8, 0.3, 0.8)[: len(t)]


def knacken():
    dur = 0.5
    t = S.tvec(dur)
    y = np.zeros(len(t))
    x = S.bp(S.noise(dur), 900, 6500)
    for start, a in ((0.0, 1.0), (0.055, 0.6), (0.13, 0.85), (0.21, 0.4)):
        tt = np.maximum(t - start, 0)
        y += (t >= start) * (x * np.exp(-tt / 0.006) + 0.5 * np.sin(2 * np.pi * 180 * tt) * np.exp(-tt / 0.02)) * a
    return S.stereo(y, 0.0)


def fauchen():
    dur = 1.1
    t = S.tvec(dur)
    saege = 0.55 + 0.45 * (2 * ((t * 38) % 1.0) - 1)
    y = S.bp(S.noise(dur), 450, 3600) * saege * _huelle(t, 0.09, 0.42)
    knurr = np.sin(2 * np.pi * np.cumsum(72 + 10 * np.sin(2 * np.pi * 6 * t)) / SR) * _huelle(t, 0.05, 0.5) * 0.7
    return S.reverb(S.stereo(y + knurr, 0.1), 1.4, 0.25, 0.4)[: len(t)]


def landen(fern=False):
    t = S.tvec(0.4)
    y = np.sin(2 * np.pi * 118 * t) * np.exp(-t / 0.05) + S.bp(S.noise(0.4), 2200, 5200) * np.exp(-t / 0.012) * 0.5
    y += (t > 0.05) * S.bp(S.noise(0.4), 2600, 6000) * np.exp(-np.maximum(t - 0.05, 0) / 0.01) * 0.3
    if fern:
        y = S.lp(y, 420)
    return S.stereo(y, 0.15)


def kraechzen():
    k = S.make("crow")
    m = k.mean(1)
    n = int(len(m) / 0.62)                                   # langsamer abgespielt = tiefer: ein sehr grosser Vogel
    tief = np.interp(np.linspace(0, len(m) - 1, n), np.arange(len(m)), m)
    return S.reverb(S.stereo(tief, 0.1), 1.2, 0.25, 0.4)


def klopfen():
    glas = S.make("tap1")
    holz = S.make("knock1")
    n = max(len(glas), len(holz))
    return S.pad_to(glas, n) + S.pad_to(holz, n) * 0.35


# ------------------------------------------------------------------ Auftrag 14: Klaenge fuer die neuen Ereignisse (Rennen, Sturz, Auftritt, Wetter)
def schritt_lauf():
    t = S.tvec(0.2)
    y = np.sin(2 * np.pi * 118 * t) * np.exp(-t / 0.030) + S.bp(S.noise(0.2), 900, 3600) * np.exp(-t / 0.022) * 0.6
    return S.stereo(y, 0.0)


def aufprall():
    t = S.tvec(0.7)
    f = 38 + 70 * np.exp(-t / 0.05)
    wumms = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    stoff = S.bp(S.noise(0.7), 250, 2200) * _huelle(t, 0.004, 0.06) * 0.55
    return S.reverb(S.stereo(wumms + stoff, 0.0), 1.2, 0.2, 0.3)[: len(t) + SR // 3]


def auftritt():
    t = S.tvec(2.4)
    y = (np.sin(2 * np.pi * 55.0 * t) + 0.7 * np.sin(2 * np.pi * 58.3 * t) + 0.35 * np.sin(2 * np.pi * 110.4 * t)) * _huelle(t, 0.35, 0.9)
    y = y + S.lp(S.noise(2.4), 180) * _huelle(t, 0.2, 0.7) * 0.4
    return S.reverb(S.stereo(y, 0.0), 2.2, 0.3, 0.2)[: len(t) + SR]


def wind_heulen():
    y = S.wind(3.6, center=430, whistle=True)
    t = S.tvec(3.6)
    return y * (np.minimum(t / 0.3, 1.0) * np.minimum((3.6 - t) / 1.6, 1.0))[:, None]      # setzt in 0,3 s ein (messbar am Bild), klingt 1,6 s aus


def donner(fern=False):
    dauer = 4.2
    t = S.tvec(dauer)
    r = np.random.default_rng(5 if fern else 6)
    grollen = S.lp(S.noise(dauer, "brown"), 130 if fern else 240)
    huelle = sum(a * _huelle(np.maximum(t - t0, 0.0), 0.05, ab) * (t >= t0) for t0, a, ab in ((0.0, 1.0, 0.5), (0.45, 0.7, 0.7), (1.1, 0.55, 0.9), (1.9, 0.35, 1.1)))
    y = grollen * huelle
    if not fern:
        y = y + S.bp(S.noise(dauer), 900, 4200) * _huelle(t, 0.002, 0.07) * 0.8
    return S.reverb(S.stereo(y, 0.0), 2.8, 0.45 if fern else 0.3, 0.15)[: len(t) + SR]


def bruellen():
    t = S.tvec(1.3)
    f = 78 - 22 * t / 1.3
    saege = 2 * ((np.cumsum(f) / SR) % 1.0) - 1
    y = S.bp(saege + 0.5 * S.noise(1.3), 180, 1100) * (1 + 0.5 * np.sin(2 * np.pi * 27 * t)) * _huelle(t, 0.08, 0.5)
    return S.reverb(S.stereo(y, 0.0), 1.8, 0.3, 0.3)[: len(t) + SR // 2]


def schrei():
    """Ferner, kurzer Schrei – rein rechnerisch (zwei Formanten ueber einem gleitenden Grundton), bewusst leise und verhallt."""
    t = S.tvec(0.9)
    f = 520 + 190 * np.sin(np.pi * np.minimum(t / 0.5, 1.0)) + 14 * np.sin(2 * np.pi * 6.5 * t)
    saege = 2 * ((np.cumsum(f) / SR) % 1.0) - 1
    y = (S.bp(saege, 700, 1500) + 0.6 * S.bp(saege, 2200, 3400)) * _huelle(t, 0.06, 0.35)
    return S.reverb(S.stereo(y, 0.0), 2.0, 0.45, 0.4)[: len(t) + SR // 2]


def schritte_fern():
    t = S.tvec(1.5)
    y = sum(np.sin(2 * np.pi * 70 * np.maximum(t - t0, 0)) * np.exp(-np.maximum(t - t0, 0) / 0.06) * (t >= t0) for t0 in (0.0, 0.45, 0.9))
    return S.reverb(S.stereo(S.lp(y, 400), 0.0), 1.6, 0.4, 0.2)[: len(t) + SR // 2]


EFFEKTE = {  # Name -> (Erzeuger, Pegel in dB relativ zur Effekt-Grundlautheit = Stimme - 4 dB)
    "schritt_lauf": (schritt_lauf, -10.0), "aufprall": (aufprall, -4.0), "auftritt": (auftritt, -8.0), "wind_heulen": (wind_heulen, -11.0),
    "donner": (donner, -4.0), "donner_fern": (lambda: donner(True), -9.0), "bruellen": (bruellen, -5.0), "schritte_fern": (schritte_fern, -13.0), "schrei": (schrei, -11.0),
    "schritt_weich": (schritt_weich, -11.0), "stampfen": (stampfen, -6.0), "glocken": (glocken, -17.0), "kette": (kette, -14.0), "rute": (rute, -13.0),
    "sichel": (sichel, -12.0), "knacken": (knacken, -10.0), "fauchen": (fauchen, -7.0), "landen": (landen, -9.0), "landen_fern": (lambda: landen(True), -10.0),
    "fluegel": (lambda: S.make("whoosh"), -8.0), "wind_auf": (lambda: S.make("whoosh"), -15.0), "kraechzen": (kraechzen, -6.0), "klopfen": (klopfen, -2.0),
    "einschlag": (lambda: S.make("hit"), -6.0), "einschlag_gross": (lambda: S.make("hit"), -2.0),
}
ATMO = {"nacht_dorf": ("night", -19.0), "mittag_feld": ("field", -19.0), "winter_nacht": ("snow", -18.0), "nacht_gasse": ("forest", -19.0), "zimmer_nacht": ("indoor", -19.0)}
KLINGT_NICHT_UEBER_DEN_SCHNITT = {"kraechzen", "fauchen", "fluegel", "kette", "glocken", "rute", "sichel", "wind_auf", "landen", "stampfen", "schritt_weich",
                                  "schritt_lauf", "aufprall", "bruellen", "wind_heulen"}


def anteil_unter(x, hz=120.0):
    m = x.mean(1)
    spek = np.abs(np.fft.rfft(m)) ** 2
    f = np.fft.rfftfreq(len(m), 1 / SR)
    return float(spek[f < hz].sum() / max(1e-12, spek.sum()))


def main():
    projekt = os.path.abspath(sys.argv[1])
    arg = sys.argv[2:]
    zeiten = json.load(open(os.path.join(projekt, "sprechzeiten.json"), encoding="utf-8"))
    plan = json.load(open(os.path.join(projekt, "tonplan.json"), encoding="utf-8")) if os.path.exists(os.path.join(projekt, "tonplan.json")) else {}
    dauer = float(arg[arg.index("--dauer") + 1]) if "--dauer" in arg else float(plan.get("dauer_s", zeiten["dauer_s"]))
    N = int(dauer * SR)
    szenen_ordner = arg[arg.index("--szenen") + 1] if "--szenen" in arg else "szenen"
    aus = arg[arg.index("--aus") + 1] if "--aus" in arg else "ton"
    ereignisse = sorted((e for p in sorted(glob.glob(os.path.join(projekt, szenen_ordner, "*_ton.json"))) for e in json.load(open(p, encoding="utf-8"))["ereignisse"]), key=lambda e: e["t"])
    bericht = {"dauer_s": dauer, "effekte": {}, "atmo": []}

    # ---- Stimme (mono, Mitte)
    v = S.load(os.path.join(projekt, "stimme.wav"))
    stimme = np.zeros((N, 2))
    stimme[: min(N, len(v))] = v[:N]
    stimme = S.to_rms(stimme, STIMME_DB)
    sprech = np.zeros(N)
    for s in zeiten["saetze"]:
        for w in s["woerter"]:
            sprech[int(max(0, w["start"] - 0.05) * SR): int(min(dauer, w["ende"] + 0.12) * SR)] = 1.0
    sprech = S.smooth(sprech, 0.25)

    # ---- Musikbett: Moll-Drone, Bassanteil auf den Referenzwert gebracht, Lautstaerke folgt der Spannungskurve
    bett = S.drone(dauer, key=plan.get("tonart", "A"), seed=plan.get("seed", 7), intensity=1.0)[:N]
    roh = anteil_unter(bett)
    ziel = plan.get("bassanteil", 0.68)
    tief = np.stack([S.lp(bett[:, c], 120, 0.25) for c in range(2)], 1)
    hoch = bett - tief
    g = 1.0
    for _ in range(8):                                               # Tiefenanteil schrittweise auf den Zielwert regeln (gemessen wird am Spektrum)
        ist = anteil_unter(tief * g + hoch)
        g *= np.sqrt((ziel / (1 - ziel)) / max(1e-9, ist / (1 - ist)))
    bett = tief * g + hoch
    bett = S.to_rms(bett, STIMME_DB - plan.get("bett_db_unter_stimme", 8.0))
    kurve = plan.get("spannung", [[0.0, 0.7], [dauer, 1.0]])
    zeit = np.arange(N) / SR
    spannung = np.interp(zeit, [p[0] for p in kurve], [p[1] for p in kurve])
    bericht["bett"] = {"bassanteil_roh": round(roh, 3), "bassanteil_gemischt": round(anteil_unter(bett), 3), "spannung": kurve}

    # ---- Atmo: wechselt mit jeder Szene (kurze Ueberblendung auf dem Schnitt)
    atmo = np.zeros((N, 2))
    wechsel = [e for e in ereignisse if e["art"] == "atmo"]
    for i, e in enumerate(wechsel):
        name, pegel = ATMO[e["name"]]
        a = int(e["t"] * SR)
        b = int(wechsel[i + 1]["t"] * SR) if i + 1 < len(wechsel) else N
        stueck = S.to_rms(S.ambience(name, (b - a) / SR + 0.5), STIMME_DB + pegel + plan.get("atmo_db", {}).get(e["name"], 0.0))[: b - a]
        blende = np.minimum(1.0, np.minimum(np.arange(b - a), np.arange(b - a)[::-1]) / (0.12 * SR))[:, None]
        atmo[a:b] += stueck * blende
        bericht["atmo"].append({"t": e["t"], "name": e["name"]})

    # ---- Stille-Loecher vor Schockzeilen und Abducken unter der Stimme
    tor = np.ones(N)
    for e in ereignisse:
        if e["art"] == "stille":
            tor[int(max(0, e["t"] - 0.20) * SR): int(min(dauer, e["t"] + e.get("laenge", 0.30)) * SR)] = 0.05
    tor = S.smooth(tor, 0.08)
    musik = (bett * spannung[:, None] * (1 - 0.28 * sprech)[:, None] + atmo * (1 - plan.get("atmo_unter_stimme", 0.5) * sprech)[:, None]) * tor[:, None]

    # ---- Effekte
    fx = np.zeros((N, 2))

    schnitte = [e["t"] for e in wechsel[1:]]

    def setze(sig, t, db, bis_schnitt=False, szene_t=None):
        i = int(t * SR)
        if 0 <= i < N:
            sig = S.to_rms(sig, STIMME_DB - 4.0 + db)
            j = min(N, i + len(sig))
            stueck = sig[: j - i].copy()
            if bis_schnitt:                                          # Geraeusche einer Szene enden mit ihr (60 ms Ausblende auf dem Schnitt)
                # Ende der Szene, zu der das Ereignis gehoert (szene_t = Zeit im Bild). Frueher wurde vom vorgezogenen Startpunkt aus
                # gesucht: ein Klang mit Vorlauf vor den Schnitt in seine Szene (wind_auf, -0,3 s) wurde dann auf diesem Schnitt
                # abgeschnitten und war praktisch weg (Auftrag 09, gemessen mit qa/tonsync.py).
                naechster = min((c for c in schnitte if c > (t if szene_t is None else szene_t) + 0.05), default=None)
                if naechster is not None and int(naechster * SR) < j:
                    k = int(naechster * SR) - i
                    aus = int(0.06 * SR)
                    stueck[max(0, k - aus):k] *= np.linspace(1, 0, k - max(0, k - aus))[:, None]
                    stueck[k:] = 0.0
            fx[i:j] += stueck

    korr, versatz = plan.get("effekt_db", {}), plan.get("effekt_versatz_s", {})
    for e in ereignisse:
        if e["art"] in EFFEKTE:
            erzeuger, db = EFFEKTE[e["art"]]
            klang = erzeuger()
            if e.get("fern"):                                        # Auftrag 14: draussen / in der Ferne – dumpfer und leiser
                klang = np.stack([S.lp(klang[:, c], 1400) for c in range(2)], 1)
            setze(klang, e["t"] + versatz.get(e["art"], 0.0), db + korr.get(e["art"], 0.0) - (4.0 if e.get("fern") else 0.0) - (5.0 if e.get("leise") else 0.0),
                  e["art"] in KLINGT_NICHT_UEBER_DEN_SCHNITT, szene_t=e["t"])
            bericht["effekte"][e["art"]] = bericht["effekte"].get(e["art"], 0) + 1
    setze(S.make("hit"), max(0.0, zeiten["saetze"][0]["start"] - 0.02), -6.0)                 # Einschlag auf dem ersten Wort
    gross = [e["t"] for e in ereignisse if e["art"] == "einschlag_gross"]
    if gross:                                                                                 # Anlauf zum Hoehepunkt, danach Herzschlag bis zum Schluss
        r = S.make("riser")
        fin = plan.get("finale_db", 0.0)                                                       # Anlauf, Stich und Herzschlag gemeinsam lauter oder leiser
        setze(r, max(0.0, gross[0] - len(r) / SR + 0.45), -10.0 + fin)
        setze(S.make("sting"), gross[0], -8.0 + fin)
        h = S.make("heartbeat")
        t = gross[0] + 0.5
        while t < dauer - 0.6:
            setze(h, t, -10.0 + fin)
            t += len(h) / SR
        bericht["effekte"]["riser+sting+herzschlag"] = 1

    # ---- Summe: Effekte treten unter der Stimme zurueck, Begleitspur fast mono, Schlussblende, Endlautheit
    fx *= (1 - plan.get("effekte_unter_stimme", 0.5) * sprech)[:, None]
    if "--spuren" in arg:
        spuren = os.path.abspath(arg[arg.index("--spuren") + 1])
        os.makedirs(spuren, exist_ok=True)
        for name, spur in (("stimme", stimme), ("musik", musik), ("effekte", fx)):
            S.save(os.path.join(spuren, name + ".wav"), spur)
        print("SPUREN", spuren)
        if "--nur-spuren" in arg:
            return
    begleit = musik + fx
    mitte, seite = begleit.mean(1), (begleit[:, 0] - begleit[:, 1]) / 2
    seite *= plan.get("stereobreite", 0.35)
    begleit = np.stack([mitte + seite, mitte - seite], 1)
    # Wie deutlich liegt die Stimme ueber der Begleitung? Gemessen Wort fuer Wort im Sprachband (300–3400 Hz).
    sb, bb = S.bp(stimme.mean(1), 300, 3400), S.bp(begleit.mean(1), 300, 3400)
    abstand = []
    for satz in zeiten["saetze"]:
        for w in satz["woerter"]:
            a, b = int(w["start"] * SR), int(min(dauer, max(w["ende"], w["start"] + 0.12)) * SR)
            rs, rb = np.sqrt((sb[a:b] ** 2).mean()), np.sqrt((bb[a:b] ** 2).mean())
            abstand.append((round(float(20 * np.log10(max(rs, 1e-6) / max(rb, 1e-6))), 1), w["wort"], w["start"]))
    werte = [x[0] for x in abstand]
    bericht["stimme_ueber_begleitung_db"] = {"band": "300-3400 Hz, je Wort", "median": round(float(np.median(werte)), 1), "schwaechstes_wort": list(min(abstand)),
                                             "woerter_unter_6_db": [list(x) for x in abstand if x[0] < 6.0]}
    summe = stimme + begleit
    summe *= np.clip((dauer - zeit) / plan.get("schlussblende_s", 0.7), 0, 1)[:, None]
    roh_pfad, ziel_pfad = os.path.join(projekt, aus + "_roh.wav"), os.path.join(projekt, aus + ".wav")
    S.save(roh_pfad, summe * 0.8)
    kette_ = f"acompressor=threshold=-21dB:ratio={plan.get('verdichtung', 2.2)}:attack=15:release=220:makeup=1.5"
    zwischen = os.path.join(projekt, aus + "_verdichtet.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", roh_pfad, "-af", kette_, zwischen], check=True)
    S.loudnorm(zwischen, ziel_pfad, I=plan.get("lufs", -16.4), TP=-1.5)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ziel_pfad, "-ar", "48000", "-c:a", "pcm_s16le", ziel_pfad + ".48k.wav"], check=True)
    os.replace(ziel_pfad + ".48k.wav", ziel_pfad)
    os.remove(roh_pfad); os.remove(zwischen)
    # ---- Kontrolle
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", ziel_pfad, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    ende = r[r.rfind("Summary:"):]
    wert = lambda schluessel: float(ende.split(schluessel)[1].split()[0])
    y = S.load(ziel_pfad)
    bericht.update({"lufs": wert("I:"), "lautheitsumfang_lu": wert("LRA:"), "spitze_dbtp": wert("Peak:"),
                    "stereo_korrelation": round(float(np.corrcoef(y[:, 0], y[:, 1])[0, 1]), 3), "effekte_gesamt": int(sum(bericht["effekte"].values()))})
    json.dump(bericht, open(os.path.join(projekt, aus + "_bericht.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("TON " + json.dumps({k: bericht[k] for k in ("lufs", "lautheitsumfang_lu", "spitze_dbtp", "stereo_korrelation", "effekte_gesamt", "stimme_ueber_begleitung_db")}) + " bett " + json.dumps(bericht["bett"]["bassanteil_gemischt"]))


if __name__ == "__main__":
    main()
