"""Stufe 0 – prueft, ob dieser Rechner das Animationsstudio ausfuehren kann.

    blender -b --factory-startup -P skripte/00_umgebung_pruefen.py

Schreibt qa/berichte/umgebung.json und umgebung.md. Es wird nichts geschaetzt: jede Render-Engine
rendert tatsaechlich ein kleines Testbild, die Zeit wird gemessen.
"""
import json, os, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa
import bpy
from studio import konfig, szene, kamera, kulisse, licht, figur, render

aus = konfig.WURZEL / "qa" / "berichte"
aus.mkdir(parents=True, exist_ok=True)
b = {"zeit": time.strftime("%Y-%m-%d %H:%M:%S"), "blender": bpy.app.version_string, "blender_version": list(bpy.app.version), "python": sys.version.split()[0],
     "hintergrundmodus": bpy.app.background, "plattform": sys.platform, "kerne": os.cpu_count(), "ffmpeg": shutil.which("ffmpeg"), "ffprobe": shutil.which("ffprobe"),
     "schriften_vorhanden": sorted(p.name for p in konfig.SCHRIFTEN.glob("*.ttf")) if konfig.SCHRIFTEN.exists() else [],
     "bibliothek_beschreibbar": os.access(konfig.BIBLIOTHEK, os.W_OK), "erweiterungen_aktiv": sorted(bpy.context.preferences.addons.keys())}

sc = szene.neue_szene("umgebungstest")
kulisse.himmel("#11212f", "#070f23", name="Test"); kulisse.boden("#232c34", "Test"); licht.stimmung("nacht")
kulisse.laterne("T", 1.2); figur.baue_hauptfigur("Test")
cam = kamera.anlegen(); kamera.einstellung(cam, 0.6, 1.7, 5.0)
b["engines"] = {}
for eng in ("EEVEE", "CYCLES", "WORKBENCH"):
    try:
        ident = render.einstellen(sc, eng, "entwurf")
        ziel = str(aus / f"umgebung_test_{eng.lower()}.png")
        t1 = render.bild(ziel, sc)                     # erstes Bild: inklusive Shader-Uebersetzung
        t2 = render.bild(ziel, sc)                     # zweites Bild: reine Renderzeit
        b["engines"][eng] = {"ok": os.path.exists(ziel), "kennung": ident, "erstes_bild_s": t1, "folgebild_s": t2, "aufloesung": "540x960 (Entwurf)"}
    except Exception as e:
        b["engines"][eng] = {"ok": False, "fehler": f"{type(e).__name__}: {e}"[:300]}
try:
    import gpu
    b["grafik"] = {"schnittstelle": gpu.platform.backend_type_get(), "hersteller": gpu.platform.vendor_get(), "geraet": gpu.platform.renderer_get(), "version": gpu.platform.version_get()}
    b["grafik"]["software_rendering"] = any(k in b["grafik"]["geraet"].lower() for k in ("llvmpipe", "softpipe", "swiftshader", "lavapipe"))
except Exception as e:
    b["grafik"] = {"fehler": str(e)[:200]}
b["urteil"] = []
if tuple(bpy.app.version) < (4, 2, 0):
    b["urteil"].append("FEHLER: Blender ist aelter als 4.2 – das Studio ist fuer 5.2 LTS geschrieben und ab 4.2 LTS denkbar, aber ungetestet.")
elif tuple(bpy.app.version[:2]) != (5, 2):
    b["urteil"].append(f"Hinweis: getestet wurde Blender 5.2 LTS, hier laeuft {bpy.app.version_string}.")
if not b["ffmpeg"]:
    b["urteil"].append("FEHLER: ffmpeg fehlt (Schnitt, Ton, Messwerkzeuge).")
if b.get("grafik", {}).get("software_rendering"):
    b["urteil"].append("Hinweis: keine Grafikkarte – EEVEE rechnet auf dem Prozessor. Fuer ganze Videos ist das langsam (siehe Renderzeiten).")
if not all(v.get("ok") for v in b["engines"].values()):
    b["urteil"].append("FEHLER: mindestens eine Render-Engine laeuft nicht.")
if not b["urteil"]:
    b["urteil"].append("Alles in Ordnung.")
json.dump(b, open(aus / "umgebung.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
z = ["# Umgebungsbericht", "", f"- Zeitpunkt: {b['zeit']}", f"- Blender: **{b['blender']}** (Python {b['python']}), Hintergrundmodus: {b['hintergrundmodus']}", f"- Prozessorkerne: {b['kerne']}",
     f"- Grafik: {b.get('grafik')}", f"- ffmpeg: `{b['ffmpeg']}`", f"- Schriften: {', '.join(b['schriften_vorhanden']) or 'keine gefunden'}", "", "| Engine | laeuft | erstes Bild | Folgebild |", "|---|---|---|---|"]
for k, v in b["engines"].items():
    z.append(f"| {k} | {'ja' if v.get('ok') else 'NEIN: ' + v.get('fehler', '')} | {v.get('erstes_bild_s', '–')} s | {v.get('folgebild_s', '–')} s |")
z += ["", "## Urteil", ""] + [f"- {u}" for u in b["urteil"]]
open(aus / "umgebung.md", "w", encoding="utf-8").write("\n".join(z) + "\n")
print("UMGEBUNG " + json.dumps({"blender": b["blender"], "engines": b["engines"], "urteil": b["urteil"]}, ensure_ascii=False))
