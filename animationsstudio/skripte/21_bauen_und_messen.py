"""Stufe 21 – Szenen aus dem Modell film/2 bauen und vermessen (Auftrag 13, Arbeitspaket 1). Wird von skripte/20_steuerung.py gestartet.

    blender -b --factory-startup -P skripte/21_bauen_und_messen.py -- MODELL.json --aus ORDNER [--korrekturen DATEI.json]

Gerendert wird NICHTS. Gebaut wird mit der unveraenderten Regie (studio/regie.baue_szene, OPTIONEN_A11 wie in der alten Kette
skripte/13) – das Modell wird dafuer verlustfrei in drehbuch/1 + plan/1 zurueckuebersetzt (studio/kern/altformat.zu_alt).
Schreibt nach ORDNER:
    vermessung/<szene>.json   qa/szene_vermessen.vermesse(), jedes Bild
    szenen/<szene>_ton.json   Tonereignisse (Atmo + Toene der Regie), wie die alte Kette
    bau.json                  je Szene: Rigs je Rolle, Bildausschnitte, Toene, Ergebnis der Szenenpruefung (studio/pruefung.py) und je
                              Fortbewegung der NATUERLICHE WEG fuer ihre Dauer (Schrittfrequenz x Schrittlaenge aus studio/bewegung.py)
                              – das Soll fuer studio/kern/sollist.py
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
os.environ["SZENE_VERMESSEN_ALS_MODUL"] = "1"
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, os.path.join(WURZEL, "qa"))
import bpy  # noqa: E402
import szene_vermessen as sv  # noqa: E402
from studio import regie, pruefung, bewegung, produktion  # noqa: E402
from studio.kern import altformat  # noqa: E402

MONSTER_SCHRITT_M = 1.0          # studio/regie.baue_szene(): ein Monster bewegt sich je "bewegen" um 1,0 m (x0 -+ 1.0)


def einfach(wert):
    """Nur, was sich als JSON schreiben laesst (die Schauplaetze geben auch Blender-Objekte zurueck)."""
    if isinstance(wert, (int, float, str, bool)) or wert is None:
        return wert
    if isinstance(wert, (list, tuple)):
        teile = [einfach(x) for x in wert]
        return teile if all(isinstance(x, (int, float, str, bool, list)) or x is None for x in teile) else None
    return None


def main():
    a = _pfad.argumente()
    aus = os.path.abspath(a[a.index("--aus") + 1])
    m = json.load(open(a[0], encoding="utf-8"))
    korr = json.load(open(a[a.index("--korrekturen") + 1], encoding="utf-8")) if "--korrekturen" in a else {}
    for o in (aus, os.path.join(aus, "vermessung"), os.path.join(aus, "szenen")):
        os.makedirs(o, exist_ok=True)
    d, plan = altformat.zu_alt(m)
    bau = {}
    for sp, sz in zip(plan["szenen"], m["szenen"]):
        sc, info = regie.baue_szene(sp, d, {int(k): v for k, v in korr.get(sp["id"], {}).items()}, optionen=regie.OPTIONEN_A11)
        sc.frame_set(sp["bild1"])
        e = pruefung.pruefe(sc, "Layout")
        v = sv.vermesse(sc, schritt=1)
        json.dump(v, open(os.path.join(aus, "vermessung", f"{sp['id']}.json"), "w", encoding="utf-8"))
        json.dump({"szene": sp["id"], "bild0": sp["bild0"], "bild1": sp["bild1"], "ereignisse": [produktion.atmo_ereignis(sp)] + info["toene"]},
                  open(os.path.join(aus, "szenen", f"{sp['id']}_ton.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        fps = sc.render.fps
        natur = {}
        for b in sz["bewegungen"]:
            rig = bpy.data.objects.get(info["rigs"].get(b["figur"], ""))
            if rig is None or b["art"] not in ("gehen", "rennen", "bewegen"):
                continue
            dauer = (b["bild1"] - b["bild0"]) / fps
            if b["art"] == "bewegen":
                weg = MONSTER_SCHRITT_M
            elif b["art"] == "gehen":
                weg = bewegung.natuerlicher_weg(rig, dauer)
            else:
                weg = bewegung.natuerlicher_weg(rig, dauer, "AN_Rennen", weich=False)
            natur[b["id"]] = {"natur_weg_m": round(float(weg), 4), "dauer_s": round(dauer, 3)}
        bau[sp["id"]] = {"rigs": info["rigs"], "rahmen": {str(k): list(v) for k, v in info["rahmen"].items()}, "toene": info["toene"],
                         "ort": {k: einfach(w) for k, w in info["ort"].items() if einfach(w) is not None}, "szenenpruefung": e, "bewegungen": natur,
                         "buehne_x": list(regie.BUEHNE_X), "optionen": dict(regie.OPTIONEN_A11)}
        print(f"  gebaut und vermessen {sp['id']}: Szenenpruefung {e['ergebnis']}", flush=True)
    json.dump(bau, open(os.path.join(aus, "bau.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("BAU fertig:", aus)


main()
