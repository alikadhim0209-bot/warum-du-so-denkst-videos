"""Figur Version 4.4 = Figur 4.3 (unveraendertes Design, Glieder mit Knie und Ellbogen) mit 13 Handformen. Braucht bpy."""
from ..v43 import figur43, requisit43
from . import hand44


def build(spec, parent_collection=None, cam=None):
    fig = figur43.build(spec, parent_collection, cam)
    rig, M, coll = fig["rig"], fig["masse"], fig["collection"]
    ink = next((o.data.materials[0] for o in coll.objects if o.name.startswith(f"GEO_{spec['id']}_arm.")), None)
    hand44.haende44(spec["id"], coll, rig, M, ink, fig["hand"], cam, seed=(sum(map(ord, spec["id"])) % 100) / 37.0)
    for ob in [o for o in coll.all_objects if o is not None]:
        ob["studio_figur"] = spec["id"]
    fig["teile"] = [o for o in coll.all_objects if o is not None]
    rig["v44"] = True
    return fig


def zur_kamera(cam):
    figur43.zur_kamera(cam)


requisit_fuer = requisit43.requisit_fuer43
