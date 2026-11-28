"""QA-Bericht für eine Szene (.blend).

Aufruf:
  blender -b meine_szene.blend -P animationsstudio/scripts/03_qa_scene.py -- --stage Animation --out berichte/
  mit Lip-Sync-Prüfung:  ... -- --audio stimme.wav --rig RIG_ben
Ergebnis: qa_szene.json + qa_szene.md im --out-Ordner. Rückgabecode 1, wenn FEHLER gefunden wurden.
"""
import os as _os, sys as _sys  # Skript-Ordner in den Suchpfad (für Start per -P und aus dem Texteditor)
_here = _os.path.dirname(_os.path.abspath(globals().get("__file__", "")))
if not _os.path.exists(_os.path.join(_here, "_studio.py")):
    import bpy as _bpy
    _here = next((_os.path.dirname(_bpy.path.abspath(t.filepath)) for t in _bpy.data.texts
                  if t.filepath.endswith(".py") and "animationsstudio" in t.filepath), _here)
_sys.path.insert(0, _here)
import _studio  # noqa: E402
import bpy  # noqa: E402

from studio import qa  # noqa: E402

A = _studio.args([(("--stage",), dict(default="Animation")), (("--audio",), dict(default="")),
                  (("--rig",), dict(default="")), (("--step",), dict(type=int, default=1))])
rep = qa.run(bpy.context.scene, stage=A.stage, out_dir=A.out, audio=A.audio or None,
             lipsync_rig=A.rig or None, frame_step=A.step)
s = rep.summary()
print(f"QA {A.stage}: {s}  ->  {A.out}")
for i in rep.items:
    if i["status"] != "OK":
        print(f"  [{i['status']}] {i['pruefung']}: {i['detail']} (Frame {i['frame']}, {i['objekt']})")
if s["FEHLER"]:
    _sys.exit(1)
