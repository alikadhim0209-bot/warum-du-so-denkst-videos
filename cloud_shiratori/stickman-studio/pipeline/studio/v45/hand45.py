"""Haende Version 4.5. Braucht bpy.

Gesehen in 4.4: Die Haende waren schwarze Flaechen. Vor dem Koerper (Hand auf dem Knie, am Bauch, vor der Brust)
verschmolzen sie mit den schwarzen Armlinien zu einem Knaeuel; Finger waren nicht zu unterscheiden, die "Zwei" nicht als
Zahl zu lesen. Aufrechte Formen zeigten mit den Fingern zum Kopf (deshalb beruehrte die "Zwei" das Gesicht).

Neu in 4.5 (gleiche 13 Namen und Nummern wie 4.4, damit alles Bestehende weiter passt):
- Jede Hand ist eine HELLE Flaeche (Hautfarbe des Kopfes) mit schwarzer Umrisslinie - wie ein gezeichneter Handschuh.
  Finger sind einzelne helle Formen mit Luecken, also auch vor dunkler Kleidung und aus der Entfernung zu erkennen.
- Ruheform 'rund': ein ruhiger Faeustling mit Daumenansatz in Verlaengerung des Arms, dazu eine kurze Manschette am
  Handgelenk, die Arm und Hand sichtbar verbindet.
- 'zwei': zwei lange, deutlich gespreizte Finger (V), die anderen als Knoechel, Daumen quer davor.
- Aufrechte Formen (zwei, zeigefinger, daumen, winken, spreizen) zeigen nach OBEN (Welt), nicht mehr zum Kopf.
- 18 % groesser; die Zeichnung waechst weiter mit dem Kameraabstand (bis 1,5).
"""
import math

import bpy
from mathutils import Matrix, Vector

from ..bl_utils import parent_to_bone, set_interpolation
from ..v3.gesicht3 import Blatt
from ..v4.figur4 import _treiber_knochen
from ..v41 import hand41
from ..v44 import hand44

HANDFORMEN45 = list(hand44.HANDFORMEN44)
AUFRECHT45 = ("zwei", "zeigefinger", "daumen", "winken", "spreizen")
VOR_KAMERA = hand41.VOR_KAMERA
GROESSE45 = "min(1.5, max(1.0, 0.78 + 0.12 * d))"
FAKTOR = 1.18
RAND = 0.13            # Umrissbreite in Handgroessen


def _finger(basis, winkel, laenge, r, t=1):
    a = math.radians(winkel)
    return ((basis[0], basis[1]), (basis[0] + math.sin(a) * laenge, basis[1] - math.cos(a) * laenge), r)


def form45(form, t):
    """Beschreibung einer Handform in Handgroessen: Handflaeche (cx, cy, rx, ry), Teile (Kapseln oder Linienzuege mit
    Radius), 'oben' (Teile, die mit eigenem Umriss vor der Handflaeche liegen), 'linien' (duenne schwarze Linien)."""
    F = {"hand": (0.0, -1.0, 0.78, 0.80), "teile": [], "oben": [], "linien": [], "knoechel": []}
    if form == "rund":
        F["hand"] = (0.0, -1.08, 0.70, 0.94)
        F["teile"] = [((t * 0.50, -0.78), (t * 0.90, -1.22), 0.23)]
    elif form in ("offen", "winken", "spreizen"):
        winkel = {"offen": (-36, -12, 12, 36), "winken": (-27, -9, 9, 27), "spreizen": (-50, -17, 17, 50)}[form]
        lang = {"offen": 1.15, "winken": 1.30, "spreizen": 1.30}[form]
        F["hand"] = (0.0, -0.95, 0.80, 0.80)
        F["teile"] = [_finger((math.sin(math.radians(w)) * 0.48, -1.28), w, lang, 0.19) for w in winkel]
        F["teile"].append(((t * 0.55, -0.78), (t * (1.45 if form != "spreizen" else 1.65), -0.92 if form != "spreizen" else -0.55), 0.21))
    elif form == "faust":
        F["hand"] = (0.0, -1.0, 0.82, 0.80)
        F["knoechel"] = [(kx, -1.62, 0.26) for kx in (-0.45, 0.0, 0.45)]
        F["oben"] = [((t * 0.72, -0.62), (t * 0.05, -0.98), 0.20)]
    elif form in ("zeigen", "zeigefinger"):
        F["hand"] = (0.0, -0.92, 0.74, 0.74)
        F["teile"] = [((t * 0.16, -1.20), (t * 0.24, -2.95 if form == "zeigen" else -3.30), 0.21 if form == "zeigen" else 0.23)]
        F["knoechel"] = [(-t * 0.28, -1.52, 0.24), (-t * 0.60, -1.22, 0.22)]
        F["oben"] = [((t * 0.68, -0.60), (t * 0.10, -1.02), 0.19)]
    elif form == "flach":
        F["hand"] = (0.0, -0.95, 0.74, 0.74)
        F["teile"] = [((0.0, -1.0), (0.0, -2.10), 0.70), ((t * 0.52, -0.72), (t * 1.25, -1.05), 0.21)]
        F["linien"] = [[(kx, -1.70), (kx, -2.55)] for kx in (-0.33, 0.0, 0.33)]
    elif form == "halten":
        F["hand"] = (0.0, -1.02, 0.86, 0.82)
        F["knoechel"] = [(kx, -1.66, 0.25) for kx in (-0.46, 0.0, 0.46)]
        F["oben"] = [((t * 0.76, -0.50), (-t * 0.10, -0.42), 0.20)]
    elif form == "daumen":
        F["hand"] = (0.0, -1.0, 0.86, 0.82)
        F["teile"] = [((t * 0.20, -1.42), (t * 0.30, -2.80), 0.29)]
        F["knoechel"] = [(-t * 0.62, -0.62 - k, 0.25) for k in (-0.02, 0.42, 0.86)]
    elif form in ("greifen", "greifen_halb"):
        F["hand"] = (0.0, -0.92, 0.72, 0.76)
        k = 1.0 if form == "greifen" else 0.55
        for dx in (-0.42, -0.06, 0.30):
            x0 = -t * dx
            F["teile"].append(([(x0, -1.38), (x0 - t * 0.10 * k, -1.38 - 0.62 * (0.6 + 0.4 * k)), (x0 + t * 0.28, -1.38 - 1.0 * (0.55 + 0.45 * k))], 0.18))
        F["teile"].append(([(t * 0.62, -0.85), (t * (0.72 + 0.33 * k), -1.42), (t * (0.62 + 0.18 * k), -1.40 - 0.50 * k)], 0.21))
    elif form == "zwei":
        F["hand"] = (0.0, -0.95, 0.78, 0.76)
        F["teile"] = [_finger((t * 0.30, -1.25), t * 17, 2.15, 0.235), _finger((-t * 0.16, -1.30), -t * 17, 2.15, 0.235)]
        F["knoechel"] = [(-t * 0.58, -1.30, 0.23)]
        F["oben"] = [((t * 0.70, -0.66), (-t * 0.12, -1.04), 0.20)]
    else:
        raise ValueError(f"unbekannte Handform {form}")
    return F


def _strich(d, pts, r, mat, layer, h):
    if not isinstance(pts, list):
        pts = [pts[0], pts[1]]
    d.strich([(x * h, y * h) for x, y in pts], 2 * r * h, mat, layer, spitz=1.0, druck=0.0, wellig=0.0)


def zeichne45(d, form, h, t):
    """Handgelenk bei (0, 0), Finger zeigen nach unten (-v), Daumen zur Seite t. Erst alle Umrisse (schwarz, um RAND
    groesser), dann alle Flaechen (hell) - so entsteht EIN Umriss um die ganze Hand, Finger bleiben getrennt."""
    F = form45(form, t)
    cx, cy, rx, ry = F["hand"]
    o = RAND
    teile = []
    for teil in F["teile"]:
        teile.append((list(teil[0]), teil[1]) if isinstance(teil[0], list) else ([teil[0], teil[1]], teil[2]))
    # Manschette: verbindet Arm und Hand sichtbar
    d.strich([(0.0, 0.10 * h), (0.0, (cy + ry * 0.4) * h)], 2 * (0.30 + o) * h, "tusche", 0, spitz=1.0, druck=0.0, wellig=0.0)
    d.disc(cx * h, cy * h, (rx + o) * h, (ry + o) * h, "tusche", 0, n=30, rings=1)
    for pts, r in teile:
        _strich(d, pts, r + o, "tusche", 0, h)
    for kx, ky, kr in F["knoechel"]:
        d.disc(kx * h, ky * h, (kr + o) * h, (kr + o) * h, "tusche", 0, n=14, rings=1)
    d.strich([(0.0, 0.02 * h), (0.0, (cy + ry * 0.4) * h)], 2 * 0.30 * h, "haut", 1, spitz=1.0, druck=0.0, wellig=0.0)
    d.disc(cx * h, cy * h, rx * h, ry * h, "haut", 1, n=30, rings=1)
    for pts, r in teile:
        _strich(d, pts, r, "haut", 1, h)
    for kx, ky, kr in F["knoechel"]:
        d.disc(kx * h, ky * h, kr * h, kr * h, "haut", 1, n=14, rings=1)
    for p0, p1, r in F["oben"]:
        _strich(d, [p0, p1], r + o * 0.8, "tusche", 2, h)
        _strich(d, [p0, p1], r, "haut", 3, h)
    for pts in F["linien"]:
        d.strich([(x * h, y * h) for x, y in pts], 0.09 * h, "tusche", 2, spitz=1.0, druck=0.0, wellig=0.0)


def haende45(cid, coll, rig, M, ink, haut, h, cam=None, seed=1.0):
    """Alle 13 Handformen je Hand im neuen Stil; ersetzt die Hand-Objekte aus 4.4."""
    for ob in [o for o in coll.all_objects if o is not None and o.get("v41_hand")]:
        bpy.data.objects.remove(ob, do_unlink=True)
    oben = bpy.data.objects.get(f"CTL_{cid}_oben")
    if oben is None:
        oben = bpy.data.objects.new(f"CTL_{cid}_oben", None)
        coll.objects.link(oben)
        oben.parent = rig
        oben.location = (0.0, 0.0, 80.0)
        oben.hide_render = True
        oben["studio_schwebt"] = True
    hg = h * FAKTOR
    teile = []
    for s, side in ((1, "L"), (-1, "R")):
        w = Vector((s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2]))
        pb = rig.pose.bones[f"hand.{side}"]
        pb["form"] = 0
        pb.id_properties_ui("form").update(min=0, max=len(HANDFORMEN45) - 1, description=" | ".join(HANDFORMEN45))
        for idx, form in enumerate(HANDFORMEN45):
            d = Blatt(seed + idx * 0.31 + s * 0.17, 0.0004, VOR_KAMERA)
            zeichne45(d, form, hg, -s)
            ob = d.build(f"GEO_{cid}_hand_{form}.{side}", coll, {"tusche": ink, "haut": haut})
            ob.matrix_world = Matrix.Translation(w) @ Matrix.Rotation(math.radians(90), 4, "X")
            parent_to_bone(ob, rig, f"hand.{side}")
            c = ob.constraints.new("DAMPED_TRACK")
            c.name, c.track_axis = "K3_kamera_hand", "TRACK_Z"
            if form in AUFRECHT45:
                c = ob.constraints.new("LOCKED_TRACK")
                c.name, c.target = "K45_aufrecht", oben
                c.track_axis, c.lock_axis = "TRACK_NEGATIVE_Y", "LOCK_Z"
            _treiber_knochen(ob, rig, f"hand.{side}", "form", f"v != {idx}")
            if cam is not None:
                for i in range(3):
                    fc = ob.driver_add("scale", i)
                    drv = fc.driver
                    drv.type = "SCRIPTED"
                    var = drv.variables.new()
                    var.name, var.type = "d", "LOC_DIFF"
                    var.targets[0].id = ob
                    var.targets[1].id = cam
                    drv.expression = GROESSE45
            ob["v41_hand"] = side
            ob["v43_hand"] = form
            ob["studio_figur"] = cid
            ob["studio_kein_schatten"] = True
            ob.visible_shadow = False
            teile.append(ob)
    rig["v41_hand_groesse"] = h
    rig["v45_hand"] = True
    return teile


def handform(rig, side, form, frame=None):
    pb = rig.pose.bones[f"hand.{side}"]
    pb["form"] = HANDFORMEN45.index(form)
    if frame is not None:
        pb.keyframe_insert('["form"]', frame=frame)
        set_interpolation(rig, "CONSTANT", path_contains='["form"]')
