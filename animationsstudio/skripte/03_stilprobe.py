"""Stufe 1 – Stilprobe: baut aus den Bibliotheken eine kleine Testszene und rendert sie.

    blender -b --factory-startup -P skripte/03_stilprobe.py [-- --ohne-film]

Zweck: Funktionsnachweis fuer Bibliothek, Figur, Bewegung, Kamera, Licht und Render – KEIN fertiges Video.
Ergebnis unter projekte/_stilprobe/: zwei Standbilder in Endqualitaet, ein 3,5-Sekunden-Bewegungstest in
Entwurfsqualitaet, gemessene Renderzeiten und der Qualitaetsbericht der Szene.
"""
import json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa
import bpy
from studio import konfig, stil, szene, kamera, kulisse, licht, figur, bewegung, render, pruefung, bibliothek as bib

import shutil
aus = konfig.PROJEKTE / "_stilprobe"
aus.mkdir(parents=True, exist_ok=True)
for alt in aus.glob("bilder_*"):                 # alte Bildfolgen entfernen, damit nichts Veraltetes im Film landet
    shutil.rmtree(alt)
N = stil.lade()["farben"]["nacht"]
sc = szene.neue_szene("sz010_dorfstrasse_nacht")
sc.frame_start, sc.frame_end = 1, 105

# ---- Kulisse (hinten nach vorn)
kulisse.himmel(N["himmel_unten"], N["himmel_oben"], name="Nacht")
kulisse.sterne(); kulisse.mond(-16.0, 44.0, 3.4)
kulisse.boden(N["boden"], "Nacht")
kulisse.silhouette("Berge", "#0b1420", konfig.TIEFE["fern"], 11.0, art="berge", seed=5)
kulisse.silhouette("Wald", N["silhouette"], konfig.TIEFE["hintergrund"], 3.6, art="baumreihe", seed=3)
for name, x in (("Links", -3.3), ("Rechts", 4.0)):
    col = bib.lade("Kulissen", "collections", ["EN_Haus_Nacht"])[0]
    col.name = f"EN_Haus_{name}"
    szene.sammlung("COL_Kulisse").children.link(col)
    for o in col.objects:
        o.name = o.name.replace("_Nacht.", f"_{name}.").replace("_Nacht", f"_{name}").replace(".001", "")
        if o.parent is None:
            o.location = (x, konfig.TIEFE["mittelgrund"], 0.0)
kulisse.baum("Dorf", 0.7, konfig.TIEFE["mittelgrund"] + 0.6, 5.4, stamm="#1b222c", krone="#16242b", seed=6)
kulisse.zaun("Strasse", -6.5, -0.9, konfig.TIEFE["hinter_spiel"], farbe="#39414d")
kulisse.laterne("Strasse", 1.25, konfig.TIEFE["hinter_spiel"])
licht.nebelband("Boden", "#93a4c8", 1.5, 80.0, konfig.TIEFE["mittelgrund"] - 0.4, 0.38)
for i, x in enumerate((-2.4, -1.5, -0.2, 1.0, 2.2, 3.0)):
    kulisse.grasbueschel(f"V{i}", x, konfig.TIEFE["vordergrund"] - 0.6 * (i % 2), 0.32, "#1c2a2a", seed=i)
licht.stimmung("nacht")

# ---- Figur und Bewegungen aus der Bibliothek
fcol = bib.lade("Figuren", "collections", ["CH_Erzaehler"])[0]
szene.sammlung("COL_Figuren").children.link(fcol)
rig = bpy.data.objects["RG_Erzaehler"]
bib.lade("Bewegungen", "actions", list(bewegung.ALLE))
gang = bewegung.laufe(rig, -1.05, -0.15, 1, 75)
bewegung.spiele(rig, "AN_Erschrecken", 76, halten=True)
figur.ausdruck(rig, "neutral", 1)
figur.ausdruck(rig, "angst", 78)
figur.blick(rig, 0.6, 1); figur.blick(rig, 0.6, 77); figur.blick(rig, 0.0, 79)

# ---- Kamera: ruhiger Push-in, dann Sprung in die Nahaufnahme, kleiner Wackler
cam = kamera.anlegen()
kamera.halten(cam, 1, 77, 0.25, 1.80, 7.2, zoom_pct_s=kamera.PRESETS["push_in"]["zoom_pct_s"])       # Boden bei 75 % der Bildhoehe: die Figur steht ueber den Untertiteln
kamera.sprung(cam, 78, -0.15, 0.70, 2.5, dauer=kamera.PRESETS["schock"]["dauer"])
kamera.halten(cam, 88, 105, -0.15, 0.70, 2.5, zoom_pct_s=kamera.PRESETS["ruhig"]["zoom_pct_s"])
kamera.wackler(cam, 79, kamera.PRESETS["wackler_leicht"]["dauer"], kamera.PRESETS["wackler_leicht"]["ausschlag_pct"])

bpy.ops.wm.save_as_mainfile(filepath=str(aus / "stilprobe.blend"))
bericht = pruefung.pruefe(sc, "Layout")
pruefung.schreibe(bericht, konfig.WURZEL / "qa" / "berichte" / "stilprobe_layout")

# ---- Standbilder in Endqualitaet + Zeitmessung beider Engines
zeiten = {"rechner": f"{os.cpu_count()} Prozessorkerne, keine Grafikkarte" if True else "", "gang": gang}
for eng in ("EEVEE", "CYCLES"):
    render.einstellen(sc, eng, "final")
    t_totale = render.bild(aus / f"stilprobe_totale_{eng.lower()}.png", sc, 40)
    t_nah = render.bild(aus / f"stilprobe_nah_{eng.lower()}.png", sc, 100)
    zeiten[eng] = {"final_1080x1920_totale_s": t_totale, "final_1080x1920_nah_s": t_nah}
if "--ohne-film" not in _pfad.argumente():
    for eng in ("EEVEE", "CYCLES"):
        render.einstellen(sc, eng, "entwurf")
        ordner = aus / f"bilder_{eng.lower()}"
        t = time.time()
        zeiten[eng]["entwurf_540x960_s_pro_bild"] = render.bildfolge(str(ordner), 1, 105 if eng == "EEVEE" else 12, sc)
        zeiten[eng]["entwurf_bilder"] = len(list(ordner.glob("*.png")))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", "1", "-i", str(aus / "bilder_eevee" / "b%05d.png"), "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(aus / "bewegungstest.mp4")], check=True)
for eng in ("EEVEE", "CYCLES"):
    z = zeiten[eng]
    mittel = (z["final_1080x1920_totale_s"] + z["final_1080x1920_nah_s"]) / 2
    z["hochrechnung_175s_video_final_stunden"] = round(mittel * 175 * 30 / 3600, 1)
json.dump(zeiten, open(aus / "renderzeiten.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("STILPROBE " + json.dumps({"qa": bericht["ergebnis"], "qa_meldungen": [m["text"] for p in bericht["pruefungen"] for m in p["meldungen"]][:12], "zeiten": zeiten}, ensure_ascii=False))
