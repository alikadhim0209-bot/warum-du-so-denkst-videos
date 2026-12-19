"""figur_rc.hand - Hand mit Skelett: Mittelhand, vier Finger mit je drei Gliedern, Daumen mit zwei Gliedern. Braucht bpy (die
Rechenfunktionen greif_loesen/fk laufen auch ohne).

Handraum (Knochenraum von hand.L/R): Y = Richtung der Finger, Z = Handflaechen-Normale (Handflaeche zeigt zu +Z), X = quer.
Fingerkruemmung = Drehung um X (positiv = Fingerspitzen zur Handflaeche). Der Daumen liegt auf der Koerper-Innenseite.
Haende halten Gegenstaende wirklich: greif_loesen() rechnet fuer einen runden Griff (Radius) die Fingerwinkel so, dass alle
drei Glieder jedes Fingers den Griff beruehren; Fehler wird als 'abstand_max' gemeldet.
"""
import math

import bpy
from mathutils import Matrix, Vector

from ..bl_utils import mesh_object, sphere_data, tube_data, parent_to_bone, add_outline
from . import material as mt

PALM_LAENGE = 0.050
FINGER = [  # name, x (quer, in Handbreiten), Glied-Laengen
    ("zeige", 0.027, (0.026, 0.018, 0.014)),
    ("mittel", 0.009, (0.029, 0.019, 0.015)),
    ("ring", -0.009, (0.027, 0.018, 0.014)),
    ("klein", -0.027, (0.021, 0.014, 0.012)),
]
DAUMEN = (0.040, 0.018, (0.030, 0.024))        # x, y-Ansatz, Glieder
FINGER_R = 0.0105

POSEN = {   # Winkel (Grad) je Gelenk: Finger (g1, g2, g3), Daumen (t1, t2)
    "offen": dict(finger=(0, 0, 0), spreiz=0, daumen=(0, 0)),
    "entspannt": dict(finger=(22, 28, 18), spreiz=0, daumen=(10, 14)),
    "spreizen": dict(finger=(0, 0, 0), spreiz=14, daumen=(0, 0)),
    "faust": dict(finger=(85, 95, 65), spreiz=0, daumen=(45, 35)),
    "zeigen": dict(finger=(85, 95, 65), spreiz=0, daumen=(40, 35), zeige=(0, 0, 0)),
    "pistole": dict(finger=(85, 95, 65), spreiz=0, daumen=(0, 0), zeige=(0, 0, 0)),
    "winken": dict(finger=(0, 0, 0), spreiz=10, daumen=(0, 0)),
}


def fk(winkel, laengen, start=(0.0, 0.0)):
    """Ebene Vorwaertskinematik in (y, z): Gliedenden fuer kumulative Winkel (Grad); Start = Fingergrundgelenk."""
    y, z, th, pts = start[0], start[1], 0.0, []
    for a, l in zip(winkel, laengen):
        th += math.radians(a)
        y, z = y + l * math.cos(th), z + l * math.sin(th)
        pts.append((y, z))
    return pts


def greif_loesen(radius, hs=1.0, finger_r=FINGER_R):
    """Fingerwinkel fuer einen runden Griff. Gibt dict: mitte=(y, z) der Griffachse im Handraum, finger={name: (a1,a2,a3)},
    daumen=(t1,t2), abstand_max (m, Abweichung der Gelenke von der Griffoberflaeche; 0 = liegt auf)."""
    rg = (radius + finger_r * hs)
    y0 = PALM_LAENGE * hs
    res = {"finger": {}, "mitte": None}
    c = (y0 + FINGER[1][2][0] * hs * 0.55, rg * 0.98)
    res["mitte"] = c
    worst = 0.0
    for name, x, L in FINGER:
        Ls = [l * hs for l in L]
        best = None
        for si in range(0, 181):
            s = si / 100.0
            for w2 in (0.8, 1.0, 1.25):
                for w3 in (0.6, 0.9, 1.2):
                    ang = (s * 60, s * 60 * w2, s * 60 * w3)
                    pts = fk(ang, Ls, (y0, 0.0))
                    # alle Gelenke ausser dem Grundgelenk: Abstand zur Griffachse soll = rg sein, Spitze darf nicht tiefer
                    err = 0.0
                    for p in pts[:2]:
                        err += (math.hypot(p[0] - c[0], p[1] - c[1]) - rg) ** 2
                    d_tip = math.hypot(pts[2][0] - c[0], pts[2][1] - c[1])
                    err += (d_tip - rg) ** 2 * 1.5
                    if best is None or err < best[0]:
                        best = (err, ang, pts)
        res["finger"][name] = best[1]
        for p in best[2]:
            worst = max(worst, abs(math.hypot(p[0] - c[0], p[1] - c[1]) - rg))
    res["daumen"] = (50.0, 55.0)
    res["abstand_max"] = worst
    return res


def bauen(figur, seite, wurzel, hs=1.0, stil="haut", farbe="#FBF3E4", rand=0.006):
    """Baut Hand-Skelett und Geometrie. wurzel = Handgelenk (Welt, Ruhepose). Liefert Liste der Objekte."""
    rig, coll = figur.rig, figur.coll
    ink = mt.tusche()
    skin = mt.farbe(farbe, "toon", haut=True) if stil == "haut" else mt.farbe(farbe, "toon")
    ts = 1.0 if seite == "L" else -1.0              # Daumen auf der Innenseite (L: lokal +X)
    wx, wy, wz = wurzel
    W = lambda x, y, z: (wx - x, wy - z, wz - y)       # Handraum -> Welt (Ruhepose)

    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    eb = rig.data.edit_bones
    h = eb[f"hand.{seite}"]
    h.tail = Vector(W(0, PALM_LAENGE * hs, 0))
    h.align_roll((0, -1, 0))
    knoch = {}
    for name, x, L in FINGER:
        parent, y = f"hand.{seite}", PALM_LAENGE * hs
        for k, l in enumerate(L, 1):
            b = eb.new(f"f_{name}{k}.{seite}")
            b.head = Vector(W(ts * x * hs, y, 0))
            b.tail = Vector(W(ts * x * hs, y + l * hs, 0))
            b.parent = eb[parent]
            b.use_connect = k > 1
            b.align_roll((0, -1, 0))
            b.use_deform = False
            parent, y = b.name, y + l * hs
            knoch[b.name] = (b.head.copy(), b.tail.copy(), FINGER_R * hs * (1.0 - 0.1 * (k - 1)))
    parent, y = f"hand.{seite}", DAUMEN[1] * hs
    for k, l in enumerate(DAUMEN[2], 1):
        b = eb.new(f"f_daumen{k}.{seite}")
        b.head = Vector(W(ts * DAUMEN[0] * hs, y, 0))
        b.tail = Vector(W(ts * DAUMEN[0] * hs, y + l * hs * 0.98, 0.0))
        b.parent = eb[parent]
        b.use_connect = k > 1
        b.align_roll((0, -1, 0))
        b.use_deform = False
        parent, y = b.name, y + l * hs
        knoch[b.name] = (b.head.copy(), b.tail.copy(), FINGER_R * hs * 1.08)
    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in rig.pose.bones:
        pb.rotation_mode = "XYZ"

    objs = []
    # Mittelhand = flacher Ellipsoid
    pc = W(0, PALM_LAENGE * hs * 0.55, 0)
    v, f = sphere_data(1.0, pc, 20, 12, scale=(0.040 * hs, 0.020 * hs, 0.034 * hs))
    palm = mesh_object(f"GEO_{figur.id}_mittelhand.{seite}", v, f, coll, mats=[skin])
    add_outline(palm, ink, rand * hs)
    parent_to_bone(palm, rig, f"hand.{seite}")
    objs.append(palm)
    for bname, (hd, tl, r) in knoch.items():
        path = [tuple(hd), tuple(tl)]
        v, f, _ = tube_data(path, r, sides=8)
        sv, sf = sphere_data(r * 1.0, tuple(tl), 8, 6)
        off = len(v)
        v = list(v) + list(sv)
        f = list(f) + [tuple(i + off for i in fc) for fc in sf]
        ob = mesh_object(f"GEO_{figur.id}_{bname}", v, f, coll, mats=[skin])
        add_outline(ob, ink, rand * 0.8 * hs)
        parent_to_bone(ob, rig, bname)
        objs.append(ob)
    # Manschette (Handschuhrand)
    if stil == "handschuh":
        v, f, _ = tube_data([W(0, -0.012 * hs, 0), W(0, 0.010 * hs, 0)], 0.030 * hs, sides=14)
        cuff = mesh_object(f"GEO_{figur.id}_manschette.{seite}", v, f, coll, mats=[skin])
        add_outline(cuff, ink, rand * hs)
        parent_to_bone(cuff, rig, f"hand.{seite}")
        objs.append(cuff)
    figur.hand_teile = getattr(figur, "hand_teile", {})
    figur.hand_teile[seite] = objs
    return objs


def farbe_setzen(figur, seite, hexcol, haut=False):
    """Handschuh an/aus: Farbe der ganzen Hand wechseln (z. B. 'handschuh' schwarz, 'haut' wieder Hautfarbe)."""
    m = mt.farbe(hexcol, "toon", haut=haut)
    for o in figur.hand_teile[seite]:
        o.data.materials[0] = m


def pose(figur, seite, name, frame=None, spreiz=None):
    """Handform setzen (Name aus POSEN) und optional als Schluessel einfuegen."""
    p = POSEN[name]
    _setzen(figur.rig, seite, p["finger"], p.get("spreiz", 0), p["daumen"], p, frame)


def _setzen(rig, seite, finger, spreiz, daumen, extra=None, frame=None):
    extra = extra or {}
    ts = 1.0 if seite == "L" else -1.0
    for i, (name, x, L) in enumerate(FINGER):
        a = extra.get(name, None) or (finger[name] if isinstance(finger, dict) else finger)
        for k in range(3):
            pb = rig.pose.bones[f"f_{name}{k+1}.{seite}"]
            pb.rotation_euler = (math.radians(a[k]), 0.0, math.radians(spreiz * (1.5 - i) * ts * -0.6) if k == 0 else 0.0)
            if frame is not None:
                pb.keyframe_insert("rotation_euler", frame=frame)
    for k in range(2):
        pb = rig.pose.bones[f"f_daumen{k+1}.{seite}"]
        pb.rotation_euler = (math.radians(daumen[k]), 0.0, 0.0)
        if frame is not None:
            pb.keyframe_insert("rotation_euler", frame=frame)


def greifen(figur, seite, radius, frame=None, hs=1.0):
    """Finger um einen runden Griff schliessen. Gibt das Loesungs-dict zurueck (mitte = Griffachse im Handraum)."""
    r = greif_loesen(radius, hs)
    _setzen(figur.rig, seite, r["finger"], 0, r["daumen"], None, frame)
    return r


def an_knochen(ob, rig, bone, lokal):
    """Objekt in Knochenraum (Ursprung = Knochenkopf) platzieren: lokal = Matrix im Raum des Knochens."""
    b = rig.data.bones[bone]
    ob.parent, ob.parent_type, ob.parent_bone = rig, "BONE", bone
    ob.matrix_parent_inverse = Matrix.Identity(4)
    ob.matrix_basis = Matrix.Translation((0, -b.length, 0)) @ lokal
