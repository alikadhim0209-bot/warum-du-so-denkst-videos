#!/usr/bin/env python3
"""tonsync.py – sitzt jeder Toneffekt dort, wo das Bauskript ihn verlangt? (Bild-Ton-Synchronitaet, Auftrag 09)

    python qa/tonsync.py projekte/<projekt> EFFEKTSPUR.wav [--szenen szenen] [--name BERICHT]

EFFEKTSPUR.wav ist die Effekt-Einzelspur aus  werkzeuge/tonmischung.py projekte/<projekt> --spuren ORDNER --nur-spuren
(ohne Stimme, Musik und Atmo; ton.wav wird dabei nicht angeruehrt). Die Soll-Zeitpunkte stehen in <szenen>/*_ton.json –
das Bauskript schreibt sie aus denselben Bildern, an denen die Bewegung passiert (Fuss setzt auf, Schnabel trifft die Scheibe).
Dazu kommen gewollte Versaetze aus tonplan.json (effekt_versatz_s), genau wie in der Tonmischung.

Je Ereignis: Wie weit steigt die Effektspur im Fenster -0,05 … +0,15 s ueber ihren Pegel davor (Median 0,30 … 0,05 s vorher)?
Langsam einsetzende Klaenge (Windstoss, Fluegelschlag) bekommen 0,35 s mehr Spielraum.
    ok          mindestens 6 dB – der Klang setzt messbar an dieser Stelle ein (Einsatzzeit wird angegeben)
    schwach     3 … 6 dB – der Klang ist da, hebt sich aber kaum ab (z. B. im Ausklang eines anderen Klangs): HINWEIS
    FEHLT       unter 3 dB – an dieser Stelle setzt nichts ein: FEHLER
    ueberlagert das Ereignis folgt weniger als 0,30 s auf ein anderes und laesst sich in der Summe nicht einzeln pruefen

Rueckgabewert 1, wenn mindestens ein pruefbares Ereignis FEHLT. Bericht: qa/berichte/<NAME>_tonsync.json
Die Pruefung misst Pegel – sie hoert nicht, ob der Klang zum Bild passt.
"""
import glob
import json
import os
import subprocess
import sys

import numpy as np

KEINE_EFFEKTE = {"atmo", "stille"}
LANGSAM = {"wind_auf", "fluegel", "wind_heulen", "donner_fern", "auftritt"}      # Auftrag 14: weitere anschwellende Klaenge
ANSTIEG_DB = 6.0
SCHWACH_DB = 3.0
ABSTAND_S = 0.30


def lade(pfad, sr=16000):
    roh = subprocess.run(["ffmpeg", "-v", "error", "-i", pfad, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(roh, np.float32), sr


def pruefe(projekt, spur, szenen="szenen"):
    plan_pfad = os.path.join(projekt, "tonplan.json")
    versatz = json.load(open(plan_pfad, encoding="utf-8")).get("effekt_versatz_s", {}) if os.path.exists(plan_pfad) else {}
    x, sr = lade(spur)
    hop = int(0.005 * sr)
    n = len(x) // hop
    env = 20 * np.log10(np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)
    t_env = np.arange(n) * hop / sr
    alle = sorted((e for p in glob.glob(os.path.join(projekt, szenen, "*_ton.json")) for e in json.load(open(p, encoding="utf-8"))["ereignisse"]), key=lambda e: e["t"])
    effekte = [dict(e, t_soll=e["t"] + versatz.get(e["art"], 0.0)) for e in alle if e["art"] not in KEINE_EFFEKTE]
    zeilen = []
    for i, e in enumerate(effekte):
        soll = e["t_soll"]
        spiel = 0.15 + (0.35 if e["art"] in LANGSAM else 0.0)
        a, b = np.searchsorted(t_env, soll - 0.30), np.searchsorted(t_env, soll - 0.05)
        vorher = float(np.median(env[a:b])) if b > a else -90.0
        c, d = np.searchsorted(t_env, soll - 0.05), np.searchsorted(t_env, soll + spiel)
        fenster = env[c:d]
        anstieg = float(fenster.max() - vorher) if len(fenster) else None
        treffer = np.where(fenster >= vorher + ANSTIEG_DB)[0]
        einsatz = round(float(t_env[c + treffer[0]] - soll), 3) if len(treffer) else None
        davor = [f for f in effekte[:i] if 0 <= soll - f["t_soll"] < ABSTAND_S]
        if davor:
            urteil = "ueberlagert"
        elif einsatz is not None:
            urteil = "ok"
        else:
            urteil = "schwach" if anstieg is not None and anstieg >= SCHWACH_DB else "FEHLT"
        zeilen.append({"t_soll": round(soll, 3), "bild": e["bild"], "art": e["art"], "einsatz_s": einsatz,
                       "anstieg_db": None if anstieg is None else round(anstieg, 1), "urteil": urteil})
    return zeilen


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    projekt, spur = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
    arg = sys.argv[3:]
    opt = lambda k, d=None: arg[arg.index("--" + k) + 1] if "--" + k in arg else d
    name = opt("name", os.path.basename(projekt))
    zeilen = pruefe(projekt, spur, opt("szenen", "szenen"))
    ok = [z for z in zeilen if z["urteil"] == "ok"]
    fehlt = [z for z in zeilen if z["urteil"] == "FEHLT"]
    schwach = [z for z in zeilen if z["urteil"] == "schwach"]
    zeig = os.path.relpath(spur, projekt) if spur.startswith(projekt + os.sep) else os.path.join(os.path.basename(os.path.dirname(spur)), os.path.basename(spur))
    ergebnis = {"projekt": name, "spur": zeig, "regel": f"ok >= {ANSTIEG_DB:g} dB, schwach >= {SCHWACH_DB:g} dB Anstieg im Fenster -0,05 … +0,15 s (langsame Klaenge +0,35 s)",
                "ereignisse": len(zeilen), "ok": len(ok), "schwach": len(schwach), "fehlt": len(fehlt), "ueberlagert": len(zeilen) - len(ok) - len(fehlt) - len(schwach),
                "einsatz_median_s": float(np.median([z["einsatz_s"] for z in ok])) if ok else None,
                "einsatz_max_s": max((z["einsatz_s"] for z in ok), default=None),
                "ergebnis": "durchgefallen" if fehlt else ("bestanden mit Hinweisen" if schwach else "bestanden"), "zeilen": zeilen}
    ziel = os.path.join(os.path.dirname(os.path.abspath(__file__)), "berichte", name + "_tonsync.json")
    json.dump(ergebnis, open(ziel, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"TONSYNC {ergebnis['ergebnis']} | {len(zeilen)} Effekte: {len(ok)} ok, {len(schwach)} schwach, {len(fehlt)} ohne Einsatz, {ergebnis['ueberlagert']} ueberlagert"
          f" | Einsatz Median {ergebnis['einsatz_median_s']} s, max {ergebnis['einsatz_max_s']} s -> {ziel}")
    for z in fehlt + schwach:
        print("  ", z["urteil"], z)
    return 1 if fehlt else 0


if __name__ == "__main__":
    sys.exit(main())
