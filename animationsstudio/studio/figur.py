"""Figuren-Baukasten: Papierpuppe mit Skelett und Gesichtsbibliothek.

Alle Masse sind Anteile der Koerperhoehe H (ohne Bommel) und stammen aus der Vermessung der
Referenzen (studio/stile/folklore_horror.json -> figur_hauptfigur). Dadurch bleibt jede Figur in
jeder Szene gleich proportioniert – die Qualitaetspruefung vergleicht genau diese Masse.

Aufbau
------
RG_<Name>            Skelett (Armature) mit Knochen wurzel, koerper, kopf, arm.L/R, bein.L/R, schal
CH_<Name>.<Teil>     Koerperteile als flache Formen, starr an je einen Knochen gebunden
FA_<Name>.<Teil>     Gesichtselemente; ein "Ausdruck" blendet eine feste Auswahl davon ein
FX_Schatten_<Name>   Bodenschatten

Blickrichtung: Standard ist "nach rechts". richtung(rig, -1) spiegelt die ganze Figur.
"""
import math
import bpy
from mathutils import Matrix, Vector
from . import konfig, formen, material, naming, licht, stil, szene as _szene

# Reihenfolge der Papierlagen (Meter Richtung Kamera; kleine Schritte, damit nichts flimmert)
LAGE = {"bein": 0.03, "schuh": 0.02, "mantel": 0.0, "schal_ende": -0.01, "arm": -0.02, "hand": -0.03, "schal": -0.04,
        "kontur": -0.05, "kopf": -0.06, "haar": -0.07, "muetze": -0.08, "bund": -0.09, "bommel": -0.10, "gesicht": -0.12}

AUSDRUECKE = {
    "neutral":  {"zeigen": ["Auge.L", "Auge.R", "Mund_Linie"]},
    "sorge":    {"zeigen": ["Auge.L", "Auge.R", "Braue.L", "Braue.R", "Mund_Sorge"], "brauen": 16},
    "angst":    {"zeigen": ["Ringauge.L", "Ringauge.R", "Pupille.L", "Pupille.R", "Mund_O", "Schweiss"]},
    "staunen":  {"zeigen": ["Ringauge.L", "Ringauge.R", "Pupille.L", "Pupille.R", "Mund_O"]},
    "augen_zu": {"zeigen": ["Auge_Zu.L", "Auge_Zu.R", "Mund_Sorge"]},
    "laecheln": {"zeigen": ["Auge.L", "Auge.R", "Mund_Laecheln"]},
    "ernst":    {"zeigen": ["Auge.L", "Auge.R", "Braue.L", "Braue.R", "Mund_Linie"], "brauen": -14},
}


def _knochen_achsen(arm_obj):
    """Fuer jeden Knochen: welche lokale Achse zeigt in die Tiefe (Welt-Y) und welche nach oben (Welt-Z)."""
    achsen = {}
    for b in arm_obj.data.bones:
        inv = b.matrix_local.to_3x3().inverted()
        info = {}
        for key, welt in (("tiefe", Vector((0, 1, 0))), ("hoch", Vector((0, 0, 1))), ("quer", Vector((1, 0, 0)))):
            v = inv @ welt
            i = max(range(3), key=lambda k: abs(v[k]))
            info[key] = [i, 1 if v[i] > 0 else -1]
        achsen[b.name] = info
    return achsen


def _binde(obj, rig, knochen):
    """Bindet ein Teil starr an einen Knochen, ohne es zu verschieben (Teil wurde an seiner Weltposition gebaut)."""
    obj.parent = rig
    obj.parent_type = "BONE"
    obj.parent_bone = knochen
    b = rig.data.bones[knochen]
    obj.matrix_parent_inverse = (b.matrix_local @ Matrix.Translation((0.0, b.length, 0.0))).inverted()


def baue_hauptfigur(name="Erzaehler", hoehe=konfig.KOERPERHOEHE_KIND, farben=None, stilname="folklore_horror", mit_schatten=True):
    """Baut die Hauptfigur (gelbe Muetze mit Bommel, roter Schal, blauer Mantel) und gibt das Skelett zurueck."""
    H = hoehe
    F = dict(stil.lade(stilname)["farben"]["figur"]); F.update(farben or {})
    col = _szene.sammlung("COL_Figuren")
    P = lambda key: material.papier(f"{name}_{key.title()}", F[key])

    # ---------------------------------------------------------------- Skelett
    arm = bpy.data.armatures.new(naming.name("RG", name))
    rig = bpy.data.objects.new(naming.name("RG", name), arm)
    col.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    def knochen(n, kopf, ende, eltern=None):
        b = arm.edit_bones.new(n)
        b.head, b.tail = (kopf[0] * H, 0.0, kopf[1] * H), (ende[0] * H, 0.0, ende[1] * H)
        b.roll = 0.0
        if eltern:
            b.parent = arm.edit_bones[eltern]
        return b
    knochen("wurzel", (0, 0.0), (0, 0.10))
    knochen("koerper", (0, 0.24), (0, 0.52), "wurzel")
    knochen("kopf", (0, 0.57), (0, 0.795), "koerper")
    knochen("arm.L", (0.125, 0.49), (0.125, 0.29), "koerper")
    knochen("arm.R", (-0.125, 0.49), (-0.125, 0.29), "koerper")
    knochen("bein.L", (0.047, 0.25), (0.047, 0.02), "wurzel")
    knochen("bein.R", (-0.047, 0.25), (-0.047, 0.02), "wurzel")
    knochen("schal", (-0.085, 0.555), (-0.19, 0.43), "koerper")
    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in rig.pose.bones:
        pb.rotation_mode = "XYZ"
    rig.display_type = "WIRE"
    rig.hide_render = True

    def teil(key, pts, mat, lage, knochen_name, prefix="CH", z=0.0, x=0.0):
        o = formen.flaeche(naming.name(prefix, name, teil=key), pts, mat, (x * H, LAGE[lage], z * H), col)
        _binde(o, rig, knochen_name)
        return o
    S = lambda pts: [(px * H, pz * H) for px, pz in pts]          # Masse in H -> Meter

    # ---------------------------------------------------------------- Koerper
    for seite, sx in (("L", 1), ("R", -1)):
        teil(f"Bein_{seite}", S(formen.rechteck(0.066, 0.19, sx * 0.047, 0.145)), P("hose"), "bein", f"bein.{seite}")
        teil(f"Schuh_{seite}", S(formen.ellipse(0.058, 0.03, 32, sx * 0.047 + 0.018, 0.03)), P("schuh"), "schuh", f"bein.{seite}").location.y += 0.004 * sx
    teil("Mantel", S(formen.rundrechteck(0.30, 0.30, 0.07, 8, 0.0, 0.385)), P("mantel"), "mantel", "koerper")
    teil("Reissverschluss", S(formen.rechteck(0.008, 0.17, 0.0, 0.435)), P("reissverschluss"), "schal_ende", "koerper")
    for seite, sx in (("L", 1), ("R", -1)):
        teil(f"Arm_{seite}", S(formen.rundrechteck(0.085, 0.215, 0.04, 6, sx * 0.125, 0.39)), P("aermel"), "arm", f"arm.{seite}")
        teil(f"Hand_{seite}", S(formen.kreis(0.036, 32, sx * 0.125, 0.285)), P("hand"), "hand", f"arm.{seite}")
    teil("Schal", S(formen.rundrechteck(0.27, 0.066, 0.03, 6, 0.0, 0.555)), P("schal"), "schal", "koerper")
    teil("Schal_Ende", S(formen.strich((-0.085, 0.555), (-0.195, 0.425), 0.055)), P("schal"), "schal_ende", "schal")

    # ---------------------------------------------------------------- Kopf, Muetze
    R = 0.205
    cz = 0.795
    kont = stil.lade(stilname)["figur_hauptfigur"]["kontur_kopf"]
    teil("Kopf_Kontur", S(formen.kreis(R + kont, 72, 0.0, cz)), P("kontur"), "kontur", "kopf")
    teil("Kopf", S(formen.kreis(R, 72, 0.0, cz)), P("kopf"), "kopf", "kopf")
    # Haarband: waagerechter Streifen, seitlich vom Kopfkreis begrenzt
    z0, z1 = -0.004, 0.036
    a0, a1 = math.asin(z0 / R), math.asin(z1 / R)
    rechts = [(R * math.cos(a0 + (a1 - a0) * i / 6), cz + R * math.sin(a0 + (a1 - a0) * i / 6)) for i in range(7)]
    teil("Haarband", S(rechts + [(-px, pz) for px, pz in rechts[::-1]]), P("haar"), "haar", "kopf")
    hut_unten = cz + 0.030
    teil("Muetze", S(formen.kuppel(R * 2.06, 0.205, 40, 0.0, hut_unten, bauch=1.35)), P("muetze"), "muetze", "kopf")
    teil("Muetze_Bund", S(formen.rundrechteck(R * 2.10, 0.052, 0.018, 5, 0.0, hut_unten + 0.022)), P("muetze_bund"), "bund", "kopf")
    for i in range(-6, 7):
        teil(f"Bund_Rippe_{i + 6:02d}", S(formen.rechteck(0.004, 0.040, i * 0.031, hut_unten + 0.022)), P("muetze"), "bommel", "kopf")
    teil("Bommel", S(formen.kreis(0.05, 40, 0.0, hut_unten + 0.205 + 0.028)), P("bommel"), "bommel", "kopf")

    # ---------------------------------------------------------------- Gesicht
    gesicht = bpy.data.objects.new(naming.name("FA", name, teil="Gesicht"), None)
    gesicht.empty_display_size = 0.05
    col.objects.link(gesicht)
    _binde(gesicht, rig, "kopf")
    ze, zm, dx = cz - 0.31 * R, cz - 0.62 * R, 0.068

    def gteil(key, pts, mat, tiefer=0.0):
        o = formen.flaeche(naming.name("FA", name, teil=key), [(px * H, pz * H) for px, pz in pts], mat, (0.0, LAGE["gesicht"] - tiefer, 0.0), col)
        o.parent = gesicht                       # Gesicht-Empty steht im Ursprung -> Position bleibt erhalten
        return o
    dunkel, weiss = P("kontur"), P("kopf")
    for seite, sx in (("L", 1), ("R", -1)):
        gteil(f"Auge.{seite}", formen.ellipse(0.0125, 0.0175, 24, sx * dx, ze), dunkel)
        gteil(f"Ringauge.{seite}", formen.kreis(0.040, 40, sx * dx * 0.86, ze), dunkel)
        gteil(f"Ringauge_Weiss.{seite}", formen.kreis(0.031, 40, sx * dx * 0.86, ze), weiss, 0.01)
        gteil(f"Pupille.{seite}", formen.kreis(0.0115, 24, sx * dx * 0.86 + 0.006, ze), dunkel, 0.02)
        b = gteil(f"Braue.{seite}", formen.strich((-0.026, 0.0), (0.026, 0.0), 0.009), dunkel)
        b.location = (sx * dx * H, b.location.y, (ze + 0.045) * H)
        gteil(f"Auge_Zu.{seite}", formen.strich((sx * dx - 0.022, ze + 0.014), (sx * dx + 0.016, ze), 0.008) if sx > 0 else formen.strich((sx * dx + 0.022, ze + 0.014), (sx * dx - 0.016, ze), 0.008), dunkel)
        gteil(f"Auge_Zu2.{seite}", formen.strich((sx * dx - 0.022, ze - 0.014), (sx * dx + 0.016, ze), 0.008) if sx > 0 else formen.strich((sx * dx + 0.022, ze - 0.014), (sx * dx - 0.016, ze), 0.008), dunkel)
    gteil("Mund_Linie", formen.strich((-0.020, zm), (0.020, zm), 0.008), dunkel)
    gteil("Mund_Sorge", formen.bogen(0.030, 50, 130, 0.008, 16, 0.0, zm - 0.030), dunkel)
    gteil("Mund_Laecheln", formen.bogen(0.032, 230, 310, 0.008, 16, 0.0, zm + 0.028), dunkel)
    gteil("Mund_O", formen.ellipse(0.022, 0.030, 32, 0.0, zm - 0.004), P("mund_offen"))
    gteil("Schweiss", formen.tropfen(0.024, 0.036, 24, -0.135, cz - 0.040), P("schweiss"))

    rig["studio_typ"] = "figur"
    rig["studio_figur"] = name
    rig["koerperhoehe"] = H
    rig["achsen"] = _knochen_achsen(rig)
    rig["richtung"] = 1
    rig["ausdruck"] = "neutral"
    if mit_schatten:
        licht.bodenschatten(name, 0.46 * H, 0.42 * H, eltern=rig)      # auf dem Boden fast rund – in der Schraegsicht eine flache Ellipse
    ausdruck(rig, "neutral")
    blick(rig, 0.6)
    return rig


# ------------------------------------------------------------------ Steuerung
def teile(rig, praefix=None):
    name = rig["studio_figur"]
    out = []
    for o in bpy.data.objects:
        if o.name.startswith((f"CH_{name}.", f"FA_{name}.")) and (praefix is None or o.name.startswith(praefix)):
            p = o
            while p is not None and p != rig:
                p = p.parent
            if p == rig:
                out.append(o)
    return out


def ausdruck(rig, name_ausdruck, bild=None):
    """Schaltet einen festen Gesichtsausdruck (schlagartig, wie in der Referenz – kein Ueberblenden)."""
    spec = AUSDRUECKE[name_ausdruck]
    name = rig["studio_figur"]
    zeigen = set(spec["zeigen"])
    for seite in ("L", "R"):
        if f"Ringauge.{seite}" in zeigen:
            zeigen.add(f"Ringauge_Weiss.{seite}")
        if f"Auge_Zu.{seite}" in zeigen:
            zeigen.add(f"Auge_Zu2.{seite}")
    for o in teile(rig, f"FA_{name}."):
        key = o.name.split(".", 1)[1]
        if key == "Gesicht":
            continue
        aus = key not in zeigen
        o.hide_render = aus
        o.hide_viewport = aus
        if bild is not None:
            o.keyframe_insert("hide_render", frame=bild)
            o.keyframe_insert("hide_viewport", frame=bild)
    w = math.radians(spec.get("brauen", 0))
    for seite, sx in (("L", 1), ("R", -1)):
        b = bpy.data.objects.get(naming.name("FA", name, teil=f"Braue.{seite}"))
        if b:
            b.rotation_euler = (0.0, sx * w, 0.0)          # positiv = innere Enden hoch (Sorge), negativ = innen runter (ernst)
            if bild is not None:
                b.keyframe_insert("rotation_euler", frame=bild)
    rig["ausdruck"] = name_ausdruck


def blick(rig, wert, bild=None):
    """Verschiebt das Gesicht zur Blickseite: 0 = frontal, 1 = ganz in Laufrichtung (Referenz: 0,2 Kopfdurchmesser)."""
    g = bpy.data.objects[naming.name("FA", rig["studio_figur"], teil="Gesicht")]
    D = 0.41 * rig["koerperhoehe"]
    g.location = (0.2 * D * max(-1.0, min(1.0, wert)), 0.0, 0.0)      # Elternmatrix ist herausgerechnet -> Weltachsen
    if bild is not None:
        g.keyframe_insert("location", frame=bild)


def richtung(rig, r, bild=None):
    """r = +1: Figur schaut nach rechts, r = -1: nach links (spiegelt Schal, Gesicht, Schuhe mit)."""
    rig.scale.x = abs(rig.scale.x) * (1 if r >= 0 else -1)
    rig["richtung"] = 1 if r >= 0 else -1
    if bild is not None:
        rig.keyframe_insert("scale", frame=bild)
        _konstant(rig, "scale", bild)


def _konstant(block, pfad, bild):
    ad = block.animation_data
    if not ad or not ad.action:
        return
    act = ad.action
    kurven = []
    if getattr(act, "layers", None):
        for layer in act.layers:
            for strip in layer.strips:
                bag = strip.channelbag(ad.action_slot) if ad.action_slot else None
                if bag:
                    kurven += list(bag.fcurves)
    for fc in kurven:
        if fc.data_path == pfad:
            for kp in fc.keyframe_points:
                if abs(kp.co.x - bild) < 0.5:
                    kp.interpolation = "CONSTANT"


def drehe(rig, knochen, grad, bild=None):
    """Dreht einen Knochen in der Bildebene. Positiv = gegen den Uhrzeigersinn aus Kamerasicht (bei Blick nach rechts)."""
    i, s = rig["achsen"][knochen]["tiefe"]
    pb = rig.pose.bones[knochen]
    rot = list(pb.rotation_euler)
    rot[i] = -math.radians(grad) * s
    pb.rotation_euler = rot
    if bild is not None:
        pb.keyframe_insert("rotation_euler", frame=bild)


def hebe(rig, knochen, meter, bild=None):
    """Verschiebt einen Knochen senkrecht (Wippen beim Gehen, Sprung)."""
    i, s = rig["achsen"][knochen]["hoch"]
    pb = rig.pose.bones[knochen]
    loc = list(pb.location)
    loc[i] = meter * s
    pb.location = loc
    if bild is not None:
        pb.keyframe_insert("location", frame=bild)


def masse(rig):
    """Misst die tatsaechlichen Proportionen der gebauten Figur (fuer die Qualitaetspruefung)."""
    name, H = rig["studio_figur"], rig["koerperhoehe"]
    def bb(key, prefix="CH"):
        o = bpy.data.objects.get(naming.name(prefix, name, teil=key))
        if o is None:
            return None
        pts = [o.matrix_world @ v.co for v in o.data.vertices]
        return min(p.x for p in pts), min(p.z for p in pts), max(p.x for p in pts), max(p.z for p in pts)
    kopf, mantel, schuh, muetze = bb("Kopf"), bb("Mantel"), bb("Schuh_L"), bb("Muetze")
    fuss = min(schuh[1], bb("Schuh_R")[1]) - rig.matrix_world.translation.z
    oben = max(kopf[3], muetze[3]) - rig.matrix_world.translation.z
    return {"koerperhoehe_soll": H, "hoehe_ist": round(oben - fuss, 4), "kopf_durchmesser": round((kopf[2] - kopf[0]) / H, 4),
            "mantel_breite": round((mantel[2] - mantel[0]) / H, 4), "mantel_hoehe": round((mantel[3] - mantel[1]) / H, 4),
            "beine_mit_schuhen": round((mantel[1] - schuh[1]) / H, 4), "fuss_ueber_boden_m": round(fuss, 4)}
