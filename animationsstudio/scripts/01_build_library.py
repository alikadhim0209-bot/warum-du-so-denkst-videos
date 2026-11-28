"""Baut die Studio-Bibliothek als .blend-Dateien (für Blenders Asset-Browser).

Aufruf:  blender -b -P animationsstudio/scripts/01_build_library.py
Ergebnis:
  bibliothek/gesichter/IMG_Gesicht_*.png      Gesichts-Atlanten
  bibliothek/figuren/<id>.blend               je Figur eine Datei (Collection als Asset markiert)
  bibliothek/STUDIO_Bibliothek.blend          alle Figuren, Materialien, Requisiten, Fahrzeuge, Set-Bausteine
In Blender: Bearbeiten > Einstellungen > Dateipfade > Asset-Bibliotheken > "+" > Ordner 'bibliothek' wählen.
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

from studio import character, config, environment, face, materials, props, vehicles  # noqa: E402


def mark(col, desc, tags):
    col.asset_mark()
    col.asset_data.description = desc
    for t in tags:
        col.asset_data.tags.new(t, skip_if_exists=True)


def save(path):
    bpy.ops.file.make_paths_relative()
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True, relative_remap=True)
    print("  gespeichert:", path)


print("== Gesichts-Atlanten")
for layer in face.LAYER_ORDER:
    img = face.build_atlas(layer, force=True)
    print(f"  {layer}: {img.size[0]}x{img.size[1]}")

specs = sorted(config.CHAR_DIR.glob("*.json"))
print("== Figuren einzeln")
for sp in specs:
    _studio.clean_scene()
    c = character.build(sp.stem)
    col = bpy.data.collections[f"COL_CHR_{c.id}"]
    mark(col, f"{c.spec.get('name', c.id)} – {c.spec.get('rolle', '')}", ["Figur", c.id])
    save(config.CHAR_DIR / f"{sp.stem}.blend")

print("== Gesamtbibliothek")
_studio.clean_scene()
for i, sp in enumerate(specs):
    c = character.build(sp.stem, location=(i * 1.2, 0, 0))
    mark(bpy.data.collections[f"COL_CHR_{c.id}"], c.spec.get("name", c.id), ["Figur"])
# Materialien auf Musterkugeln
import bmesh  # noqa: E402
from studio.util import collection  # noqa: E402
mcol = collection("COL_Materialmuster")
for i, (label, make) in enumerate(materials.LIBRARY.items()):
    mat = make(); mat.asset_mark(); mat.asset_data.tags.new("Material", skip_if_exists=True)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=0.3)
    me = bpy.data.meshes.new(f"GEO_Muster_{label}"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(me.name, me); mcol.objects.link(o)
    o.location = (i % 6 * 0.8, 4 + i // 6 * 0.8, 0.3); me.materials.append(mat)
# Requisiten
pcol = collection("COL_Requisiten")
props.phone(loc=(0, 8, 1.0)); props.table(loc=(1.5, 8, 0)); props.chair(loc=(3.0, 8, 0))
props.door(loc=(4.5, 8, 0)); props.wall_clock(loc=(6.0, 8, 2.0)); props.hanging_lamp(loc=(7.5, 8, 2.6))
props.crate(loc=(9.0, 8, 0)); props.sign(text="BAHNHOF", loc=(10.5, 8, 2.0))
mark(pcol, "Requisiten: Handy, Tisch, Stuhl, Tür, Uhr, Lampe, Kiste, Schild", ["Requisite"])
# Fahrzeuge
for i, (st, colr) in enumerate((("limousine", "#C8141E"), ("suv", "#F2F2F2"), ("sport", "#2BB5A0"))):
    vehicles.car(f"VEH_{st.capitalize()}", st, colr, loc=(i * 5.5, 14, 0))
mark(bpy.data.collections["COL_Fahrzeuge"], "Autos: Limousine, SUV, Sportwagen", ["Fahrzeug"])
# Set-Bausteine
environment.street(30, 7, 2.5)
mark(bpy.data.collections["COL_Set"], "Set-Bausteine: Straße", ["Set"])
save(config.LIB_DIR / "STUDIO_Bibliothek.blend")
print("Fertig.")
