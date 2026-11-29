"""Stufe 16 – ein Projekt der Kette GESCHICHTE -> VIDEO noch einmal BAUEN und VERMESSEN, ohne zu rendern und ohne etwas zu ueberschreiben
(Auftrag 12). Laeuft in Blender.

    blender -b --factory-startup -P skripte/16_kette_nachmessen.py -- PROJEKT --aus ORDNER [--regelstand a12]

Liest PROJEKT/drehbuch.json, PROJEKT/ausgabe/plan.json und den besten Stand der Selbstkorrektur aus PROJEKT/ausgabe/produktion.json,
baut jede Szene genau wie die Kette (studio/regie.py mit OPTIONEN_A11), vermisst sie Bild fuer Bild mit dem AKTUELLEN
qa/szene_vermessen.py und wertet sie mit qa/videoanalyse.py aus. Alles landet in ORDNER (vermessung/*.json, videoanalyse_<stand>.json);
PROJEKT/ausgabe bleibt unberuehrt.

Zweck: eine schon gerenderte Testsequenz mit neuen oder erweiterten Pruefregeln nachpruefen (z. B. den Kopfumriss samt Muetze), ohne
sie neu zu rendern. Zur Kontrolle vergleicht das Skript alle Messfelder, die es schon vorher gab, mit der gespeicherten Vermessung des
Projekts: sind sie gleich, ist es nachweislich dieselbe Bildfolge.
"""
import json
import os
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
os.environ["SZENE_VERMESSEN_ALS_MODUL"] = "1"
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, os.path.join(WURZEL, "qa"))
import szene_vermessen as sv  # noqa: E402
from studio import drehbuch as db, regie  # noqa: E402

NEUE_FELDER = ("kopfumriss", "kopfumriss_sichtbar", "kopfumriss_rand")     # in Auftrag 12 hinzugekommen


def ohne_neue_felder(v):
    for b in v["bilder"]:
        for f in b["figuren"].values():
            for k in NEUE_FELDER:
                f.pop(k, None)
    return v


def main():
    a = _pfad.argumente()
    projekt = os.path.abspath(a[0])
    ziel = os.path.abspath(a[a.index("--aus") + 1])
    staende = a[a.index("--regelstand") + 1].split(",") if "--regelstand" in a else ["a11", "a12"]
    os.makedirs(os.path.join(ziel, "vermessung"), exist_ok=True)
    aus = os.path.join(projekt, "ausgabe")
    d = db.lade(os.path.join(projekt, "drehbuch.json"))
    plan = json.load(open(os.path.join(aus, "plan.json"), encoding="utf-8"))
    prot = json.load(open(os.path.join(aus, "produktion.json"), encoding="utf-8"))
    korr = {}
    for e in next(s for s in prot["schritte"] if s["nr"] == 8).get("selbstkorrektur", []):
        if e.get("bester_stand"):
            korr.setdefault(e["szene"], {})[int(e["einstellung"])] = e["bester_stand"]
    gleich = {}
    for sp in plan["szenen"]:
        sc, info = regie.baue_szene(sp, d, korr.get(sp["id"], {}), optionen=regie.OPTIONEN_A11)
        v = sv.vermesse(sc, schritt=1)
        json.dump(v, open(os.path.join(ziel, "vermessung", f"{sp['id']}.json"), "w", encoding="utf-8"))
        alt_pfad = os.path.join(aus, "vermessung", f"{sp['id']}.json")
        if os.path.exists(alt_pfad):
            alt = json.load(open(alt_pfad, encoding="utf-8"))
            neu = ohne_neue_felder(json.loads(json.dumps(v)))
            neu["datei"] = alt.get("datei")
            gleich[sp["id"]] = alt == neu
        print(f"NACHGEMESSEN {sp['id']}: {len(v['bilder'])} Bilder, alte Messfelder gleich: {gleich.get(sp['id'])}", flush=True)
    ergebnis = {"projekt": os.path.relpath(projekt, WURZEL), "korrekturen": korr, "alte_messfelder_gleich": gleich, "videoanalyse": {}}
    prod = os.path.join(aus, "produktion")
    for stand in staende:
        pfad = os.path.join(ziel, f"videoanalyse_{stand}.json")
        r = subprocess.run(["python3", os.path.join(WURZEL, "qa", "videoanalyse.py"), os.path.join(ziel, "vermessung"), os.path.join(prod, "untertitel.ass"),
                            "--aus", pfad, "--ton", os.path.join(prod, "szenen"), "--regelstand", stand], capture_output=True, text=True)
        va = json.load(open(pfad, encoding="utf-8"))
        ergebnis["videoanalyse"][stand] = {"urteil": va["urteil"], "fehler": va["fehler"], "hinweise": va["hinweise"],
                                           "befunde": [{k: f.get(k) for k in ("regel", "urteil", "szene", "figur", "von_s", "bis_s", "rand", "teil", "ueberstand_px", "ton", "grund")
                                                        if f.get(k) is not None} for f in va["funde"]]}
        print(f"VIDEOANALYSE {stand}: {va['urteil']} ({va['fehler']} Fehler, {va['hinweise']} Hinweise)", flush=True)
    json.dump(ergebnis, open(os.path.join(ziel, "nachmessung.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    return 0


main()
