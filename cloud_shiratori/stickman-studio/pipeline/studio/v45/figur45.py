"""Figur Version 4.5 = Figur 4.4 (Design, Farben, Proportionen, Glieder unveraendert) mit den Haenden 4.5. Braucht bpy."""
from ..v43 import figur43
from ..v44 import figur44
from . import hand45


def build(spec, parent_collection=None, cam=None):
    fig = figur44.build(spec, parent_collection, cam)
    rig, M, coll, S = fig["rig"], fig["masse"], fig["collection"], fig["stil"]
    ink = next((o.data.materials[0] for o in coll.all_objects if o is not None and o.name.startswith(f"GEO_{spec['id']}_arm.")), None)
    haut = fig["mats"](S.get("haut", "#FBF8F2"))
    hand45.haende45(spec["id"], coll, rig, M, ink, haut, fig["hand"], cam, seed=(sum(map(ord, spec["id"])) % 100) / 37.0)
    for ob in [o for o in coll.all_objects if o is not None]:
        ob["studio_figur"] = spec["id"]
    fig["teile"] = [o for o in coll.all_objects if o is not None]
    rig["v45"] = True
    return fig


def zur_kamera(cam):
    figur43.zur_kamera(cam)


requisit_fuer = figur44.requisit_fuer
