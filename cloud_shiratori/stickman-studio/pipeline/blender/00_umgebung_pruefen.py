"""00_umgebung_pruefen.py - prueft, ob dieser Rechner fuer das Studio bereit ist.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/00_umgebung_pruefen.py

Schreibt qa/berichte/umgebung.json und gibt eine kurze Liste aus. Aendert nichts am System.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio.config import CFG, ROOT, path  # noqa: E402


def main():
    rows = []

    def add(punkt, ok, wert):
        rows.append({"punkt": punkt, "status": "OK" if ok else "FEHLT", "wert": str(wert)})

    add("Blender-Version", bpy.app.version >= (5, 2, 0), bpy.app.version_string)
    engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    add("Render-Engine EEVEE", CFG["render"]["engine"] in engines, ", ".join(engines))
    sc = bpy.context.scene
    # Winziger Proberender: beweist, dass EEVEE ohne Fenster rendern kann, und weckt die Grafikkarte auf
    import tempfile
    import time
    try:
        sc.render.resolution_x, sc.render.resolution_y = 54, 96
        sc.render.filepath = str(Path(tempfile.gettempdir()) / "studio_proberender.png")
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        add("Proberender ohne Fenster", Path(sc.render.filepath).is_file(), f"{time.time() - t0:.1f} s")
        Path(sc.render.filepath).unlink(missing_ok=True)
        import gpu
        add("Grafikkarte", True, gpu.platform.renderer_get())
    except Exception as exc:
        add("Proberender / Grafikkarte", False, exc)
    for vt in (CFG["render"]["view_transform"],):
        try:
            sc.view_settings.view_transform = vt
            add(f"Farbdarstellung '{vt}'", True, "vorhanden")
        except TypeError as exc:
            add(f"Farbdarstellung '{vt}'", False, exc)
    for tool in ("ffmpeg", "ffprobe"):
        exe = shutil.which(tool)
        ver = subprocess.run([tool, "-version"], capture_output=True, text=True).stdout.splitlines()[0] if exe else "nicht im PATH"
        add(tool, bool(exe), ver)
    for key in CFG["pfade"]:
        add(f"Ordner {CFG['pfade'][key]}", path(key).is_dir(), "vorhanden" if path(key).is_dir() else "fehlt")
    specs = sorted(p.stem for p in (path("figuren") / "specs").glob("*.json"))
    add("Figurbeschreibungen", bool(specs), ", ".join(specs) or "keine")

    out = path("qa") / "berichte" / "umgebung.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"studio": CFG["studio"], "wurzel": str(ROOT), "punkte": rows}, indent=2, ensure_ascii=False),
                   encoding="utf-8")
    width = max(len(r["punkt"]) for r in rows)
    for r in rows:
        print(f"{r['status']:6} {r['punkt']:{width}}  {r['wert']}")
    fehlt = [r for r in rows if r["status"] != "OK"]
    print("UMGEBUNG:", "ALLES BEREIT" if not fehlt else f"{len(fehlt)} PUNKT(E) FEHLEN")


if __name__ == "__main__":
    main()
