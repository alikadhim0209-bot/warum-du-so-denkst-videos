#!/usr/bin/env python3
"""Erzeugt die maschinenlesbaren Stilprofile studio/stile/STYLE_00X_<Name>.json aus den Messdaten JE REFERENZ (Auftrag 10).

    python werkzeuge/stilprofile_erzeugen.py            legt fehlende Profile an, vorhandene bleiben unberuehrt
    python werkzeuge/stilprofile_erzeugen.py --pruefen  vergleicht vorhandene Profile mit dem, was die Messdaten heute ergeben
    python werkzeuge/stilprofile_erzeugen.py --ersetzen STYLE_002   ersetzt GENAU dieses eine Profil (nur auf ausdrueckliche Anweisung)

Jedes Profil enthaelt nur Werte seiner einen Referenz (g = gemessen) – nichts wird zwischen den Stilen gemischt:
  referenzwerte   alle Merkmale der Endabnahme (qa/referenzbereiche.json) als Einzelwert dieser Referenz -> stilvergleich --stil
  schnitt, kamera Einstellungsdauer, Anteile statisch/Push-in/Schwenk, Tempo, Spruenge, Abblenden -> Kamera- und Schnittplanung
  bild            Helligkeit, Detaildichte, Korn, Helligkeitsleben, Paletten je Szenentyp (nur Proben dieser Referenz)
  untertitel      Grund- und Akzentfarbe (qa/untertitel_akzentfarbe.py), Schriftzeile
  ton             Lautheit, Bett, Sprechtempo, Pausen, Effektdichte
  umgebung        Eigenbewegungen je Schauplatz (docs/01, Abschnitt 4.13)
Quellen: qa/berichte/<ref>_metrik.json, <ref>_audio.json, docs/messdaten/paletten.json, docs/messdaten/<ref>_sfx.json,
docs/messdaten/untertitel_farben.json. Die Style-Bibles in docs/stile/ bleiben die lesbare Fassung; Abweichungen von dort
um wenige Prozentpunkte koennen aus der Definition kommen (hier: statisch = |Zoom| <= 0,3 %/s und |Schwenk| <= 1 %/s).
"""
import argparse
import hashlib
import json
import os
import sys

import numpy as np

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIEL = os.path.join(WURZEL, "studio", "stile")
STILE = {
    "STYLE_001": {"name": "Teke Teke", "datei": "STYLE_001_TekeTeke.json", "ref": "ref3_teketeke", "kurz": "Ref3", "bible": "docs/stile/STYLE_001_TekeTeke.md",
                  "eigenbewegungen": {"Schneestadt": ["Schornsteinrauch", "flackernde Fenster", "Lichterkette der Bruecke", "Schneeflocken", "vorbeifahrender Zug",
                                                      "Himmel wechselt von Daemmerung zu Nacht"], "Bahnuebergang": ["blinkendes Signal", "Schnee", "Automat", "Zug"]}},
    "STYLE_002": {"name": "Pocong", "datei": "STYLE_002_Pocong.json", "ref": "ref1_pocong", "kurz": "Ref1", "bible": "docs/stile/STYLE_002_Pocong.md",
                  "eigenbewegungen": {"Dorf am Tag": ["Palmwedel", "Bananenblaetter", "Rauch am Vulkan", "Grasbueschel im Vordergrund"],
                                      "Friedhof bei Nacht": ["Gluehwuermchen", "Blueten", "Bluetenblaetter im Lichtkegel"]}},
    "STYLE_003": {"name": "Hachishakusama", "datei": "STYLE_003_Hachishakusama.json", "ref": "ref2_hachishakusama", "kurz": "Ref2", "bible": "docs/stile/STYLE_003_Hachishakusama.md",
                  "eigenbewegungen": {"Veranda": ["Wolke", "Windspiel", "Sonnenblumen", "Stromleitung"], "Innenraum": ["Lampenschein pulsiert", "Uhrzeiger laufen"]}},
}


def lies(pfad):
    return json.load(open(os.path.join(WURZEL, pfad), encoding="utf-8"))


def hole(d, pfad):
    for teil in pfad.split("."):
        if not isinstance(d, dict) or teil not in d:
            return None
        d = d[teil]
    return d


def r(x, n=3):
    return None if x is None else round(float(x), n)


def profil(kennung):
    s = STILE[kennung]
    ref = s["ref"]
    met = lies(f"qa/berichte/{ref}_metrik.json")
    aud = lies(f"qa/berichte/{ref}_audio.json")
    sfx = lies(f"docs/messdaten/{ref}_sfx.json")
    regeln = lies("qa/referenzbereiche.json")
    pal = lies("docs/messdaten/paletten.json")
    ut = lies("docs/messdaten/untertitel_farben.json")["referenzen"][ref]
    z = met["zusammenfassung"]
    dauer = met["meta"]["dauer_s"]
    halte = [h for sz in met["szenen"] for h in sz["halte"] if "zoom_pct_s" in h]
    zoom = np.array([h["zoom_pct_s"] for h in halte])
    pan = np.array([h.get("pan_x_pct_s", 0.0) for h in halte])
    schwenk = np.abs(pan) > 1.0
    push = zoom > 0.3
    sprung_bilder = [sn["bilder"] for sz in met["szenen"] for sn in sz.get("snaps", [])]
    refwerte = {"video": {k: z.get(k) for k in regeln["video"]}, "ton": {k: hole(aud, k) for k in regeln["ton"]}}
    return {
        "kennung": kennung, "name": s["name"], "referenz": f"{s['kurz']} ({ref})", "style_bible": s["bible"], "version": 1,
        "erzeugt_von": "werkzeuge/stilprofile_erzeugen.py",
        "quellen": [f"qa/berichte/{ref}_metrik.json", f"qa/berichte/{ref}_audio.json", f"docs/messdaten/{ref}_sfx.json", "docs/messdaten/paletten.json",
                    "docs/messdaten/untertitel_farben.json", "docs/01_referenzanalyse.md (4.13)"],
        "hinweis": "Nur Messwerte dieser einen Referenz (g). Unabhaengig von den anderen Profilen: wer diese Datei aendert, aendert keinen anderen Stil.",
        "referenzwerte": refwerte,
        "schnitt": {"dauer_s": r(dauer, 2), "szenen": z["szenen"], "szenendauer_median_s": z["szenendauer_median_s"], "abblenden": z["abblenden"],
                    "harte_schnitte": z["harte_schnitte"], "anteil_abblenden": r(z["abblenden"] / max(1, z["abblenden"] + z["harte_schnitte"]), 2),
                    "abblende_dauer_bilder_median": z["abblende_dauer_bilder_median"]},
        "kamera": {"einstellungen": z["einstellungen_gesamt"], "einstellung_dauer_median_s": z["einstellung_dauer_median_s"],
                   "halte_gemessen": len(halte), "anteil_statisch": r(((~schwenk) & (np.abs(zoom) <= 0.3)).mean(), 2), "anteil_push_in": r(push.mean(), 2),
                   "anteil_pull_out": r((zoom < -0.3).mean(), 2), "anteil_schwenk": r(schwenk.mean(), 2),
                   "push_in_pct_s_median": r(np.median(zoom[push]), 2) if push.any() else None,
                   "schwenk_pct_s_median": r(np.median(np.abs(pan[schwenk])), 2) if schwenk.any() else None,
                   "spruenge": z["snaps"], "spruenge_pro_min": r(z["snaps"] / dauer * 60, 2), "sprung_bilder_median": z["snap_bilder_median"],
                   "sprung_bilder_alle": sprung_bilder, "wackler": z["wackler"]},
        "bild": {"helligkeit_mittel": z["helligkeit_mittel"], "anteil_dunkler_bilder": z["anteil_dunkler_bilder"], "kantendichte_median": z["kantendichte_median"],
                 "korn_std_median": z["korn_std_median"], "helligkeitsleben": z["flimmern_helligkeit"], "identische_folgebilder": z["identische_folgebilder"],
                 "paletten": {typ: [p for p in proben if p["quelle"].startswith(s["kurz"] + " ")] for typ, proben in pal.items()
                              if any(p["quelle"].startswith(s["kurz"] + " ") for p in proben)}},
        "untertitel": {"grundfarbe": ut["grundfarbe"], "akzentfarbe": ut["akzentfarbe"], "akzent_farbton_grad": ut["akzent_farbton_grad"],
                       "schriftzeile_bildhoehe": ut["band"], "art": "Wort fuer Wort; das gesprochene Wort in der Akzentfarbe, weisse Schrift mit dunklem Schlagschatten",
                       "bilder_mit_untertitel": ut["bilder_mit_untertitel"], "bilder_mit_akzent": ut["bilder_mit_akzent"]},
        "ton": {"lufs_integriert": hole(aud, "lautheit.lufs_integriert"), "lra_lu": hole(aud, "lautheit.lra_lu"), "true_peak_dbtp": hole(aud, "lautheit.true_peak_dbtp"),
                "stereo_korrelation": hole(aud, "stereo.korrelation_lr"), "bett_abstand_zur_sprache_db": hole(aud, "bett.abstand_zur_sprache_db"),
                "bett_anteil_unter_120hz": hole(aud, "bett.energieanteil_unter_120hz"), "woerter_pro_min": hole(aud, "sprache.woerter_pro_min_gesamt"),
                "pause_nach_satz_median_s": hole(aud, "sprache.pause_nach_satz_median_s"), "stille_loecher": len(aud.get("stille_loecher", [])),
                "effektgruppen_pro_10s": sfx.get("gruppen_pro_10s"), "ausblende_letzte_s_db": hole(aud, "ende.ausblende_letzte_s_db")},
        "umgebung": {"helligkeitsleben": z["flimmern_helligkeit"], "eigenbewegungen_je_schauplatz": s["eigenbewegungen"],
                     "quelle": "docs/01_referenzanalyse.md, Abschnitt 4.13 (Bewegungskarten, g)"},
    }


def pruefsumme(pfad):
    return hashlib.sha256(open(pfad, "rb").read()).hexdigest()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--pruefen", action="store_true")
    ap.add_argument("--ersetzen", default=None, help="Kennung eines Profils, das ersetzt werden darf")
    a = ap.parse_args()
    os.makedirs(ZIEL, exist_ok=True)
    abweichend = 0
    for kennung, s in STILE.items():
        pfad = os.path.join(ZIEL, s["datei"])
        neu = profil(kennung)
        text = json.dumps(neu, indent=1, ensure_ascii=False) + "\n"
        if a.pruefen:
            gleich = os.path.exists(pfad) and json.load(open(pfad, encoding="utf-8")) == neu
            abweichend += not gleich
            print(f"{kennung}: {'stimmt mit den Messdaten' if gleich else 'WEICHT AB oder fehlt'}  ({pfad})")
            continue
        if os.path.exists(pfad) and a.ersetzen != kennung:
            print(f"{kennung}: vorhanden, unveraendert gelassen  (sha256 {pruefsumme(pfad)[:16]})")
            continue
        open(pfad, "w", encoding="utf-8").write(text)
        print(f"{kennung}: geschrieben  {pfad}  (sha256 {pruefsumme(pfad)[:16]})")
    return 1 if abweichend else 0


if __name__ == "__main__":
    sys.exit(main())
