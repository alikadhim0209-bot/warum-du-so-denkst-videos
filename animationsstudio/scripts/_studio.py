"""Gemeinsamer Start für alle Skripte: Studio-Ordner finden, Argumente lesen, Szene leeren."""
import argparse
import sys
from pathlib import Path


def studio_root():
    try:
        p = Path(__file__).resolve()
        if (p.parent.parent / "studio" / "__init__.py").exists():
            return p.parent.parent
    except NameError:
        pass
    import bpy
    for t in bpy.data.texts:                       # Start aus dem Blender-Texteditor
        if t.filepath and "animationsstudio" in t.filepath:
            return Path(bpy.path.abspath(t.filepath)).resolve().parent.parent
    raise RuntimeError("Studio-Ordner nicht gefunden – Skript aus animationsstudio/scripts öffnen")


try:
    sys.stdout.reconfigure(line_buffering=True)      # Fortschritt sofort anzeigen (auch im Hintergrund)
except Exception:  # noqa: BLE001
    pass
ROOT = studio_root()
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
if str(ROOT / "scripts") not in sys.path:
    sys.path.insert(0, str(ROOT / "scripts"))


def args(extra=None):
    """Argumente nach '--' (blender -b -P skript.py -- --engine CYCLES)."""
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--engine", default="EEVEE", choices=["EEVEE", "CYCLES", "WORKBENCH"])
    p.add_argument("--quality", default="preview", choices=["preview", "final"])
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--out", default=str(ROOT / "renders" / "tests"))
    for a in (extra or []):
        p.add_argument(*a[0], **a[1])
    return p.parse_args(argv)


def clean_scene():
    import bpy
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.armatures, bpy.data.lights, bpy.data.cameras, bpy.data.curves, bpy.data.actions):
        for item in list(block):
            if item.users == 0:
                block.remove(item)
    sc = bpy.context.scene
    sc.timeline_markers.clear()
    return sc


def montage(paths, out_path, cols=None, gap=8, bg=(1, 1, 1, 1)):
    """Bilder nebeneinander/untereinander zu einem Kontaktbogen (nur Blender + numpy)."""
    import bpy
    import numpy as np
    imgs = []
    for p in paths:
        im = bpy.data.images.load(str(p))
        w, h = im.size
        a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)
        imgs.append(a); bpy.data.images.remove(im)
    cols = cols or len(imgs)
    rows = (len(imgs) + cols - 1) // cols
    h, w = imgs[0].shape[:2]
    canvas = np.ones((rows * h + (rows + 1) * gap, cols * w + (cols + 1) * gap, 4), np.float32) * np.array(bg, np.float32)
    for i, a in enumerate(imgs):
        r, c = i // cols, i % cols
        y0 = canvas.shape[0] - (r + 1) * (h + gap)            # Blender-Pixel: Zeile 0 unten
        x0 = gap + c * (w + gap)
        canvas[y0:y0 + h, x0:x0 + w] = a
    out = bpy.data.images.new("montage", canvas.shape[1], canvas.shape[0], alpha=True)
    out.pixels.foreach_set(canvas.ravel())
    out.filepath_raw = str(out_path)
    if str(out_path).lower().endswith((".jpg", ".jpeg")):          # Kontaktbögen klein halten
        out.file_format = "JPEG"
        out.save(quality=90)
    else:
        out.file_format = "PNG"; out.save()
    bpy.data.images.remove(out)
    return out_path
