"""Stufe 19 – Auftrag 12: einen KURZEN PROBECLIP aus einem Projekt der Kette rendern (laeuft in Blender). Kein Film: nur der
angegebene Ausschnitt, ohne Ton, halbe Aufloesung.

    blender -b --factory-startup -P skripte/19_kette_probeclip.py -- PROJEKT --von 7.0 --bis 11.0 --aus DATEI.mp4 [--prozent 50] [--standbilder 7.5,9.0]

Baut die Szenen genau wie die Kette (PROJEKT/drehbuch.json, ausgabe/plan.json, bester Stand der Selbstkorrektur aus
ausgabe/produktion.json, studio/regie.py mit OPTIONEN_A11) und rendert die Bilder des Zeitraums. PROJEKT/ausgabe bleibt unberuehrt.
Hoechstens 8 Sekunden je Aufruf (Sperre: ein Probeclip ist kein Film). --standbilder schreibt zusaetzlich einzelne Bilder als PNG
neben den Clip (Zeiten in Sekunden des ganzen Films).
"""
import json
import os
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
from studio import drehbuch as db, regie, render  # noqa: E402

HOECHSTENS_S = 8.0


def main():
    a = _pfad.argumente()
    projekt = os.path.abspath(a[0])
    wert = lambda k, std=None: a[a.index(k) + 1] if k in a else std
    von, bis = float(wert("--von", 0.0)), float(wert("--bis", 4.0))
    if bis - von > HOECHSTENS_S:
        raise SystemExit(f"Ein Probeclip ist hoechstens {HOECHSTENS_S:.0f} s lang (verlangt: {bis - von:.1f} s)")
    ziel = os.path.abspath(wert("--aus"))
    prozent = int(wert("--prozent", 50))
    stand = [float(x) for x in wert("--standbilder", "").split(",") if x]
    aus = os.path.join(projekt, "ausgabe")
    d = db.lade(os.path.join(projekt, "drehbuch.json"))
    plan = json.load(open(os.path.join(aus, "plan.json"), encoding="utf-8"))
    prot = json.load(open(os.path.join(aus, "produktion.json"), encoding="utf-8"))
    korr = {}
    for e in next(s for s in prot["schritte"] if s["nr"] == 8).get("selbstkorrektur", []):
        if e.get("bester_stand"):
            korr.setdefault(e["szene"], {})[int(e["einstellung"])] = e["bester_stand"]
    fps = plan["fps"]
    b0, b1 = int(round(von * fps)) + 1, int(round(bis * fps))
    ordner = ziel[:-4] + "_bilder"
    os.makedirs(ordner, exist_ok=True)
    zeiten = []
    for sp in plan["szenen"]:
        f0, f1 = max(b0, sp["bild0"]), min(b1, sp["bild1"])
        einzel = [int(round(t * fps)) + 1 for t in stand if sp["bild0"] <= int(round(t * fps)) + 1 <= sp["bild1"]]
        if f0 > f1 and not einzel:
            continue
        sc, info = regie.baue_szene(sp, d, korr.get(sp["id"], {}), optionen=regie.OPTIONEN_A11)
        render.einstellen(sc, None, "entwurf")
        sc.render.resolution_percentage = prozent
        for f in range(f0, f1 + 1):
            zeiten.append(render.bild(os.path.join(ordner, f"c{f - b0 + 1:05d}.png"), sc, f))
        for f in einzel:
            render.bild(ziel[:-4] + f"_{(f - 1) / fps:05.2f}s.png", sc, f)
        print(f"PROBECLIP {sp['id']}: Bilder {f0}-{f1}, Standbilder {einzel}", flush=True)
    if zeiten:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(fps), "-i", os.path.join(ordner, "c%05d.png"), "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", ziel], check=True)
    json.dump({"projekt": os.path.relpath(projekt, os.path.dirname(HIER)), "von_s": von, "bis_s": bis, "bilder": [b0, b1], "prozent": prozent, "korrekturen": korr,
               "sekunden_pro_bild": round(sum(zeiten) / len(zeiten), 2) if zeiten else None, "ton": "keiner (Probeclip)"},
              open(ziel[:-4] + ".json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"PROBECLIP fertig: {ziel} ({len(zeiten)} Bilder)", flush=True)
    return 0


main()
