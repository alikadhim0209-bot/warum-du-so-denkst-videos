"""Gegenprobe zu Geschichte C (Auftrag 12): zwei Monster erscheinen, KEINES bewegt sich. Wo stellt die Regie sie hin?

    blender -b --factory-startup -P projekte/test_c_zwei_monster/gegenprobe_ohne_bewegung.py -- ORDNER
    python qa/figurenabstand.py ORDNER/v

Ergebnis am 29.11.2026: beide Monster bei x = 0,32 m, Tiefe 0,3 m (Abstand 0,0 m, Koepfe zu 88 % uebereinander) -> qa/figurenabstand.py meldet FEHLER.
Die Bildanalyse (qa/videoanalyse.py) hat dafuer keine Regel.
"""
import json, os, sys
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(W, "skripte"))
import _pfad  # noqa
os.environ["SZENE_VERMESSEN_ALS_MODUL"] = "1"
sys.path.insert(0, os.path.join(W, "qa"))
import szene_vermessen as sv
from studio import geschichte, planung, stilprofil, regie
ziel = _pfad.argumente()[0]
text = "Tom stand in der engen Gasse. Da erschien der Krampus vor ihm. Dann landete der Nachtkrapp und starrte ihn an."
d = geschichte.drehbuch_aus_text(text, stil="STYLE_002", titel="Gegenprobe")
plan = planung.plane(d, stilprofil.lade("STYLE_002"))
sp = plan["szenen"][0]
print("AKTIONEN", [(a["figur"], a["art"]) for a in sp["aktionen"]])
sc, info = regie.baue_szene(sp, d, {}, optionen=regie.OPTIONEN_A11)
v = sv.vermesse(sc, schritt=3)
os.makedirs(os.path.join(ziel, "v"), exist_ok=True)
json.dump(v, open(os.path.join(ziel, "v", "sz01.json"), "w"))
b = v["bilder"][-1]
print("ORTE", {n: (f["wurzel_x"], f["tiefe"]) for n, f in b["figuren"].items()})
