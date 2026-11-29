"""Baut die Szenen eines Films aus dem Modell film/3, vermisst sie und rendert auf Wunsch Bilder (Auftrag 14). Laeuft in Blender.

    blender -b --factory-startup -P skripte/31_bauen.py -- MODELL.json AUSGABE [--szenen sz01,sz02] [--korrekturen DATEI.json]
            [--messen] [--bilder 10,50,120] [--von A --bis B] [--ziel ORDNER] [--qualitaet layout|entwurf|sendung|final] [--prozent N]

  ohne --bilder/--von   nur bauen (und mit --messen vermessen): AUSGABE/bau/<szene>.json, AUSGABE/szenen/<szene>_ton.json
  --bilder              einzelne Bilder (Filmzaehlung) nach --ziel (Standard AUSGABE/vorschau)
  --von A --bis B       Bildfolge nach --ziel (Standard AUSGABE/bilder); vorhandene Bilder werden uebersprungen (Fortsetzen nach Abbruch)
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa: E402,F401
import bpy  # noqa: E402
from studio import bau3, render  # noqa: E402

arg = _pfad.argumente()
opt = lambda k, d=None: arg[arg.index("--" + k) + 1] if "--" + k in arg else d
m = json.load(open(arg[0], encoding="utf-8"))
aus = os.path.abspath(arg[1])
szenen = opt("szenen")
szenen = szenen.split(",") if szenen else [s["id"] for s in m["szenen"]]
korrekturen = json.load(open(opt("korrekturen"), encoding="utf-8")) if opt("korrekturen") and os.path.exists(opt("korrekturen")) else {}
bilder = [int(x) for x in opt("bilder").split(",")] if opt("bilder") else []
von, bis = (int(opt("von")), int(opt("bis"))) if opt("von") else (None, None)
qualitaet = opt("qualitaet", "entwurf")
os.makedirs(os.path.join(aus, "bau"), exist_ok=True)
os.makedirs(os.path.join(aus, "szenen"), exist_ok=True)
for sz in m["szenen"]:
    if sz["id"] not in szenen:
        continue
    hier = [f for f in bilder if sz["bild0"] <= f <= sz["bild1"]]
    folge = None
    if von is not None:
        a, b = max(von, sz["bild0"]), min(bis, sz["bild1"])
        if a <= b:
            folge = (a, b)
    if (bilder or von is not None) and not hier and not folge and "--messen" not in arg:
        continue
    t0 = time.time()
    sc, info = bau3.baue_szene(m, sz, korrekturen)
    rigs = info.pop("rigs")
    cam = info.pop("kamera")
    daten = {"szene": sz["id"], "ort": sz["ort"], "bild0": sz["bild0"], "bild1": sz["bild1"], "figuren": {r: rig.name for r, rig in rigs.items()},
             "kameraplan": info["kameraplan"], "bewegungen": info["bewegungen"], "effekte": info["effekte"], "toene": info["toene"], "bauzeit_s": None}
    if "--messen" in arg:
        daten["vermessung"] = bau3.vermesse(m, sz, rigs, cam, sc)
    daten["bauzeit_s"] = round(time.time() - t0, 1)
    if "--messen" in arg or not os.path.exists(os.path.join(aus, "bau", sz["id"] + ".json")):
        json.dump(daten, open(os.path.join(aus, "bau", sz["id"] + ".json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        json.dump({"szene": sz["id"], "ort": sz["ort"], "bild0": sz["bild0"], "bild1": sz["bild1"], "figuren": daten["figuren"], "ereignisse": info["toene"]},
                  open(os.path.join(aus, "szenen", sz["id"] + "_ton.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"GEBAUT {sz['id']} {sz['ort']} Bild {sz['bild0']}–{sz['bild1']} in {daten['bauzeit_s']} s, Toene {len(info['toene'])}, Effekte {[e['art'] for e in info['effekte'] if e['gebaut']]}")
    if hier or folge:
        render.einstellen(sc, qualitaet=qualitaet)
        if opt("prozent"):
            sc.render.resolution_percentage = int(opt("prozent"))
        if hier:
            ziel = opt("ziel", os.path.join(aus, "vorschau"))
            os.makedirs(ziel, exist_ok=True)
            for f in hier:
                render.bild(os.path.join(ziel, f"b{f:05d}.png"), sc, f)
        if folge:
            ziel = opt("ziel", os.path.join(aus, "bilder"))
            s_bild = render.bildfolge(ziel, folge[0], folge[1], sc)
            print(f"GERENDERT {sz['id']} Bild {folge[0]}–{folge[1]}: {s_bild} s je Bild")
print("FERTIG")
