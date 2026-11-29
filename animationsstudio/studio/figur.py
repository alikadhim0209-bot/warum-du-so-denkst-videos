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
LAGE = {"bein": 0.03, "sohle": 0.026, "stiefel": 0.024, "schuh": 0.02, "mantel": 0.0, "streifen": -0.006, "schal_ende": -0.01, "tasche": -0.012, "latz": -0.014, "traeger": -0.016, "knopf": -0.017,
        "kordel": -0.018, "arm": -0.02, "buendchen": -0.025, "hand": -0.03, "schal": -0.04, "kapuze_unten": -0.042, "kapuze_hinten": -0.046,
        "kontur": -0.05, "kopf": -0.06, "haar": -0.07, "muetze": -0.08, "bund": -0.09, "bommel": -0.10, "gesicht": -0.12}

AUSDRUECKE = {
    "neutral":  {"zeigen": ["Auge.L", "Auge.R", "Mund_Linie"]},
    "sorge":    {"zeigen": ["Auge.L", "Auge.R", "Braue.L", "Braue.R", "Mund_Sorge"], "brauen": 16},
    "angst":    {"zeigen": ["Ringauge.L", "Ringauge.R", "Pupille.L", "Pupille.R", "Mund_O", "Schweiss"]},
    "staunen":  {"zeigen": ["Ringauge.L", "Ringauge.R", "Pupille.L", "Pupille.R", "Mund_O"]},
    "augen_zu": {"zeigen": ["Auge_Zu.L", "Auge_Zu.R", "Mund_Sorge"]},
    "laecheln": {"zeigen": ["Auge.L", "Auge.R", "Mund_Laecheln"]},
    "ernst":    {"zeigen": ["Auge.L", "Auge.R", "Braue.L", "Braue.R", "Mund_Linie"], "brauen": -14},
    # Auftrag 10: weitere Ausdruecke – nur aus den vorhandenen Gesichtsteilen (Sichtbarkeit, Brauenwinkel und -hoehe,
    # Mundversatz, Formschluessel "gross" am offenen Mund). Die Grundform aller Teile bleibt, der Fingerabdruck auch.
    "wuetend":      {"zeigen": ["Auge.L", "Auge.R", "Braue.L", "Braue.R", "Mund_Sorge"], "brauen": -26, "brauen_hoehe": -0.010},
    "traurig":      {"zeigen": ["Auge.L", "Auge.R", "Braue.L", "Braue.R", "Mund_Sorge"], "brauen": 24, "brauen_hoehe": 0.006},
    "misstrauisch": {"zeigen": ["Auge.L", "Auge.R", "Braue.L", "Braue.R", "Mund_Linie"], "brauen_einzeln": {"L": (-4, 0.014), "R": (-20, -0.006)}, "mund_versatz": 0.014},
    "neugierig":    {"zeigen": ["Auge.L", "Auge.R", "Braue.L", "Braue.R", "Mund_Linie"], "brauen_einzeln": {"L": (10, 0.018), "R": (2, 0.004)}},
    "entsetzt":     {"zeigen": ["Ringauge.L", "Ringauge.R", "Pupille.L", "Pupille.R", "Braue.L", "Braue.R", "Mund_O", "Schweiss"], "brauen": 22, "brauen_hoehe": 0.016},
    "schreien":     {"zeigen": ["Ringauge.L", "Ringauge.R", "Pupille.L", "Pupille.R", "Braue.L", "Braue.R", "Mund_O"], "brauen": 24, "brauen_hoehe": 0.018, "mund_gross": 1.0},
    "erleichtert":  {"zeigen": ["Auge_Zu.L", "Auge_Zu.R", "Mund_Laecheln"]},
}
BRAUE_Z = (0.795 - 0.31 * 0.205) + 0.045                # Brauenhoehe in Anteilen der Koerperhoehe (wie beim Bau: ze + 0.045)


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


KLEIDUNG = {
    "rotkapuze": {"titel": "Roter Kapuzenpulli", "kopf": "haare", "hals": None, "oberteil": "hoodie", "schuhe": "sneaker",
                  "farben": {"oberteil": "#c5362c", "dunkel": "#9f2a22", "aermel": "#b3312a", "kordel": "#efe9dc", "hose": "#27324a", "schuh": "#ece7dc", "sohle": "#a9a498", "haar": "#3a2a20"}},
    "regen": {"titel": "Regenjacke mit Kapuze und Gummistiefeln", "kopf": "kapuze", "hals": None, "oberteil": "regenjacke", "schuhe": "stiefel",
              "farben": {"oberteil": "#1f6f78", "dunkel": "#18565e", "aermel": "#1b636b", "knopf": "#efe9dc", "hose": "#2a2f3a", "schuh": "#e0b12e", "sohle": "#b98f1f", "haar": "#151515"}},
    "ringel": {"titel": "Ringelpulli mit Latzhose", "kopf": "haare", "hals": None, "oberteil": "ringel", "schuhe": "sneaker",
               "farben": {"oberteil": "#efe6d0", "dunkel": "#27406e", "aermel": "#efe6d0", "latz": "#4a6a96", "latz_dunkel": "#3b577d", "knopf": "#e0b12e", "hose": "#4a6a96", "schuh": "#8a3b2b", "sohle": "#e8e2d4", "haar": "#b5562a"}},
    "kappe": {"titel": "Weste über Kapuzenpulli, Schirmmütze", "kopf": "kappe", "hals": None, "oberteil": "weste", "schuhe": "sneaker",
              "farben": {"oberteil": "#7b828c", "dunkel": "#5f666f", "aermel": "#747b85", "kordel": "#efe9dc", "weste": "#2f6b4f", "weste_dunkel": "#25563f", "kappe": "#d8782a", "kappe_dunkel": "#b35f1c",
                         "hose": "#2b2f3a", "schuh": "#ece7dc", "sohle": "#a9a498", "haar": "#151515"}},
    "klassik": {"titel": "Bommelmütze, Schal und Mantel (wie in den Referenzen)", "kopf": "bommelmuetze", "hals": "schal", "oberteil": "mantel", "schuhe": "schuh", "farben": {}},
}
STANDARD_KLEIDUNG = "rotkapuze"


def baue_hauptfigur(name="Erzaehler", hoehe=konfig.KOERPERHOEHE_KIND, outfit=None, farben=None, stilname="folklore_horror", mit_schatten=True):
    """Baut die Hauptfigur in einem Outfit aus dem Kleiderschrank (KLEIDUNG) und gibt das Skelett zurueck.

    Koerper, Kopf und Gesicht sind immer gleich (Masse aus der Referenzvermessung); gewechselt wird nur die Kleidung.
    """
    H = hoehe
    outfit = outfit or STANDARD_KLEIDUNG
    K = KLEIDUNG[outfit]
    F = dict(stil.lade(stilname)["farben"]["figur"])
    if outfit == "klassik":
        F.update({"oberteil": F["mantel"], "dunkel": F["aermel"]})
    F.update(K["farben"]); F.update(farben or {})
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

    S = lambda pts: [(px * H, pz * H) for px, pz in pts]          # Masse in H -> Meter

    def teil(key, pts, mat, lage, knochen_name, prefix="CH"):
        o = formen.flaeche(naming.name(prefix, name, teil=key), S(pts), mat, (0.0, LAGE[lage], 0.0), col)
        _binde(o, rig, knochen_name)
        return o

    def teile_(key, liste, mat, lage, knochen_name):
        o = formen.flaechen(naming.name("CH", name, teil=key), [S(u) for u in liste], mat, (0.0, LAGE[lage], 0.0), col)
        _binde(o, rig, knochen_name)
        return o

    # ---------------------------------------------------------------- Beine und Schuhe
    for seite, sx in (("L", 1), ("R", -1)):
        teil(f"Bein_{seite}", formen.rechteck(0.066, 0.19, sx * 0.047, 0.145), P("hose"), "bein", f"bein.{seite}")
        if K["schuhe"] == "stiefel":
            teil(f"Stiefel_{seite}", formen.rundrechteck(0.078, 0.105, 0.02, 5, sx * 0.047, 0.075), P("schuh"), "stiefel", f"bein.{seite}")
            teil(f"Stiefelrand_{seite}", formen.rechteck(0.082, 0.014, sx * 0.047, 0.122), P("sohle"), "sohle", f"bein.{seite}")
        if K["schuhe"] == "sneaker":
            teil(f"Sohle_{seite}", formen.rundrechteck(0.122, 0.02, 0.01, 4, sx * 0.047 + 0.018, 0.012), P("sohle"), "sohle", f"bein.{seite}")
        teil(f"Schuh_{seite}", formen.ellipse(0.058, 0.03, 32, sx * 0.047 + 0.018, 0.03), P("schuh"), "schuh", f"bein.{seite}").location.y += 0.004 * sx

    # ---------------------------------------------------------------- Oberteil
    art = K["oberteil"]
    if art == "regenjacke":
        teil("Oberteil", formen.rundrechteck(0.31, 0.375, 0.07, 8, 0.0, 0.3475), P("oberteil"), "mantel", "koerper")
        teil("Leiste", formen.rechteck(0.012, 0.34, 0.0, 0.345), P("dunkel"), "schal_ende", "koerper")
        teile_("Knoepfe", [formen.kreis(0.013, 20, 0.026, z) for z in (0.475, 0.385, 0.295)], P("knopf"), "knopf", "koerper")
        teile_("Taschenklappen", [formen.rundrechteck(0.075, 0.03, 0.012, 4, sx * 0.088, 0.262) for sx in (1, -1)], P("dunkel"), "tasche", "koerper")
    else:
        teil("Oberteil", formen.rundrechteck(0.30, 0.30, 0.07, 8, 0.0, 0.385), P("oberteil"), "mantel", "koerper")
    if art == "mantel":
        teil("Reissverschluss", formen.rechteck(0.008, 0.17, 0.0, 0.435), P("reissverschluss"), "schal_ende", "koerper")
    if art in ("hoodie", "weste"):
        teil("Kapuze_Unten", formen.ellipse(0.150, 0.058, 40, 0.0, 0.562), P("dunkel"), "kapuze_unten", "koerper")
        teil("Bund", formen.rundrechteck(0.30, 0.04, 0.02, 5, 0.0, 0.255), P("dunkel"), "tasche", "koerper")
        teile_("Kordeln", [formen.strich((sx * 0.020, 0.530), (sx * 0.030, 0.452), 0.008) for sx in (1, -1)] + [formen.kreis(0.008, 12, sx * 0.030, 0.448) for sx in (1, -1)], P("kordel"), "kordel", "koerper")
    if art == "hoodie":
        teil("Tasche", formen.rundrechteck(0.175, 0.085, 0.035, 6, 0.0, 0.318), P("dunkel"), "tasche", "koerper")
    if art == "weste":
        teile_("Weste", [formen.rundrechteck(0.112, 0.285, 0.05, 6, sx * 0.096, 0.392) for sx in (1, -1)], P("weste"), "tasche", "koerper")
        teile_("Weste_Naehte", [formen.rechteck(0.105, 0.007, sx * 0.096, z) for sx in (1, -1) for z in (0.47, 0.41, 0.35, 0.29)], P("weste_dunkel"), "latz", "koerper")
    if art == "ringel":
        def halb(z, b=0.30, h=0.30, r=0.07, c=0.385):
            d = max(0.0, abs(z - c) - (h / 2 - r))
            return b / 2 - r + math.sqrt(max(0.0, r * r - d * d))
        teile_("Streifen", [formen.rechteck(2 * halb(z) - 0.004, 0.026, 0.0, z) for z in (0.505, 0.455, 0.405)], P("dunkel"), "streifen", "koerper")
        teil("Hosenbund", formen.rundrechteck(0.30, 0.13, 0.065, 8, 0.0, 0.30), P("latz"), "streifen", "koerper")
        teil("Latz", formen.rundrechteck(0.165, 0.13, 0.02, 4, 0.0, 0.40), P("latz"), "latz", "koerper")
        teile_("Traeger", [formen.strich((sx * 0.062, 0.455), (sx * 0.088, 0.535), 0.03) for sx in (1, -1)], P("latz"), "latz", "koerper")
        teil("Latz_Tasche", formen.rundrechteck(0.08, 0.05, 0.012, 4, 0.0, 0.385), P("latz_dunkel"), "traeger", "koerper")
        teile_("Latz_Knoepfe", [formen.kreis(0.012, 16, sx * 0.062, 0.448) for sx in (1, -1)], P("knopf"), "knopf", "koerper")

    # ---------------------------------------------------------------- Arme
    for seite, sx in (("L", 1), ("R", -1)):
        teil(f"Arm_{seite}", formen.rundrechteck(0.085, 0.215, 0.04, 6, sx * 0.125, 0.39), P("aermel"), "arm", f"arm.{seite}")
        if art == "ringel":
            teile_(f"Arm_Streifen_{seite}", [formen.rechteck(0.085, 0.024, sx * 0.125, z) for z in (0.465, 0.42, 0.375, 0.33)], P("dunkel"), "buendchen", f"arm.{seite}")
        if art in ("hoodie", "weste"):
            teil(f"Buendchen_{seite}", formen.rundrechteck(0.087, 0.032, 0.014, 4, sx * 0.125, 0.303), P("dunkel"), "buendchen", f"arm.{seite}")
        teil(f"Hand_{seite}", formen.kreis(0.036, 32, sx * 0.125, 0.285), P("hand"), "hand", f"arm.{seite}")
    if K["hals"] == "schal":
        teil("Schal", formen.rundrechteck(0.27, 0.066, 0.03, 6, 0.0, 0.555), P("schal"), "schal", "koerper")
        teil("Schal_Ende", formen.strich((-0.085, 0.555), (-0.195, 0.425), 0.055), P("schal"), "schal_ende", "schal")

    # ---------------------------------------------------------------- Kopf
    R = 0.205
    cz = 0.795
    kont = stil.lade(stilname)["figur_hauptfigur"]["kontur_kopf"]
    kopfart = K["kopf"]
    if kopfart == "kapuze":
        teil("Kapuze_Hinten", formen.kreis(R * 1.17, 72, 0.0, cz + 0.012), P("oberteil"), "kapuze_hinten", "kopf")
    teil("Kopf_Kontur", formen.kreis(R + kont, 72, 0.0, cz), P("kontur"), "kontur", "kopf")
    teil("Kopf", formen.kreis(R, 72, 0.0, cz), P("kopf"), "kopf", "kopf")

    def haarband(z0, z1):
        a0, a1 = math.asin(z0 / R), math.asin(z1 / R)
        rechts = [(R * math.cos(a0 + (a1 - a0) * i / 6), cz + R * math.sin(a0 + (a1 - a0) * i / 6)) for i in range(7)]
        teil("Haarband", rechts + [(-px, pz) for px, pz in rechts[::-1]], P("haar"), "haar", "kopf")

    if kopfart == "bommelmuetze":
        haarband(-0.004, 0.036)
        hut_unten = cz + 0.030
        teil("Muetze", formen.kuppel(R * 2.06, 0.205, 40, 0.0, hut_unten, bauch=1.35), P("muetze"), "muetze", "kopf")
        teil("Muetze_Bund", formen.rundrechteck(R * 2.10, 0.052, 0.018, 5, 0.0, hut_unten + 0.022), P("muetze_bund"), "bund", "kopf")
        teile_("Bund_Rippen", [formen.rechteck(0.004, 0.040, i * 0.031, hut_unten + 0.022) for i in range(-6, 7)], P("muetze"), "bommel", "kopf")
        teil("Bommel", formen.kreis(0.05, 40, 0.0, hut_unten + 0.205 + 0.028), P("bommel"), "bommel", "kopf")
    elif kopfart == "haare":
        haar_unten = cz + 0.062
        stuecke = [formen.kuppel(R * 2.09, (cz + R * 1.045) - haar_unten, 36, 0.0, haar_unten, bauch=1.25)]       # Haarkappe
        n_z = 7
        for i in range(n_z):                                           # Pony: einzelne Zacken unter der Kappe
            xa = -R * 1.03 + 2 * R * 1.03 * i / n_z
            xb = xa + 2 * R * 1.03 / n_z
            tief = cz + 0.010 + 0.014 * ((i * 5) % 3)
            stuecke.append([(xa - 0.004, haar_unten + 0.004), (xb + 0.004, haar_unten + 0.004), ((xa + xb) / 2 + 0.006 * ((i % 2) * 2 - 1), tief)])
        teile_("Haar", stuecke, P("haar"), "muetze", "kopf")
        teile_("Haar_Wirbel", [formen.band([(0.00, cz + R * 1.00), (0.03, cz + R * 1.15), (0.085, cz + R * 1.20)], 0.05, 0.0),
                               formen.band([(-0.04, cz + R * 1.00), (-0.045, cz + R * 1.12), (-0.015, cz + R * 1.19)], 0.04, 0.0)], P("haar"), "bund", "kopf")
    elif kopfart == "kapuze":
        haarband(0.030, 0.085)
        unten = cz + 0.078
        teil("Kapuze_Stirn", formen.kuppel(R * 2.14, (cz + R * 1.10) - unten, 40, 0.0, unten, bauch=1.6), P("oberteil"), "muetze", "kopf")
        teil("Kapuze_Saum", formen.rundrechteck(R * 2.14, 0.016, 0.008, 4, 0.0, unten + 0.004), P("dunkel"), "bund", "kopf")
    elif kopfart == "kappe":
        haarband(-0.004, 0.050)
        unten = cz + 0.045
        teil("Kappe", formen.kuppel(R * 2.07, R * 0.86, 40, 0.0, unten, bauch=1.35), P("kappe"), "muetze", "kopf")
        teil("Kappe_Schirm", formen.rundrechteck(R * 1.35, 0.034, 0.017, 6, R * 0.95, unten + 0.012), P("kappe_dunkel"), "bund", "kopf")
        teil("Kappe_Knopf", formen.kreis(0.014, 16, 0.0, unten + R * 0.86), P("kappe_dunkel"), "bommel", "kopf")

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
    mund_o = gteil("Mund_O", formen.ellipse(0.022, 0.030, 32, 0.0, zm - 0.004), P("mund_offen"), 0.004)
    mund_o.shape_key_add(name="Basis")                   # Formschluessel fuer "schreien": groesser offener Mund, Grundform bleibt
    kb = mund_o.shape_key_add(name="gross")
    for i, v in enumerate(mund_o.data.vertices):
        kb.data[i].co = (v.co.x * 1.22, v.co.y, (zm - 0.004) * H + (v.co.z - (zm - 0.004) * H) * 1.65)
    kb.value = 0.0
    gteil("Schweiss", formen.tropfen(0.024, 0.036, 24, -0.135, cz - 0.040), P("schweiss"))

    rig["studio_typ"] = "figur"
    rig["studio_figur"] = name
    rig["outfit"] = outfit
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
    H = rig["koerperhoehe"]
    for seite, sx in (("L", 1), ("R", -1)):
        grad, hoehe = spec.get("brauen_einzeln", {}).get(seite, (spec.get("brauen", 0), spec.get("brauen_hoehe", 0.0)))
        b = bpy.data.objects.get(naming.name("FA", name, teil=f"Braue.{seite}"))
        if b:
            b.rotation_euler = (0.0, sx * math.radians(grad), 0.0)          # positiv = innere Enden hoch (Sorge), negativ = innen runter (ernst)
            if bild is not None:
                b.keyframe_insert("rotation_euler", frame=bild)
            if "brauen_einzeln" in spec or "brauen_hoehe" in spec or b.animation_data:      # alte Ausdruecke aendern die Hoehe nicht
                b.location.z = (BRAUE_Z + hoehe) * H
                if bild is not None:
                    b.keyframe_insert("location", index=2, frame=bild)
    for teil in ("Mund_Linie", "Mund_Sorge", "Mund_Laecheln", "Mund_O"):
        m_ = bpy.data.objects.get(naming.name("FA", name, teil=teil))
        if m_ is None:
            continue
        if "mund_versatz" in spec or m_.location.x != 0.0:
            m_.location.x = spec.get("mund_versatz", 0.0) * H
            if bild is not None:
                m_.keyframe_insert("location", index=0, frame=bild)
        if teil == "Mund_O" and m_.data.shape_keys and "gross" in m_.data.shape_keys.key_blocks:
            kb = m_.data.shape_keys.key_blocks["gross"]
            if "mund_gross" in spec or kb.value != 0.0:
                kb.value = spec.get("mund_gross", 0.0)
                if bild is not None:
                    kb.keyframe_insert("value", frame=bild)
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
    """Misst die tatsaechlichen Proportionen der gebauten Figur (fuer die Qualitaetspruefung) – unabhaengig von der Kleidung.
    Auftrag 10: gemessen in der Ruhehaltung – im Rennen ist der Koerper geneigt und der Kasten um den Mantel breiter (Fehlalarm)."""
    arm = rig.data
    alt = arm.pose_position
    arm.pose_position = "REST"
    bpy.context.view_layer.update()
    try:
        return _masse(rig)
    finally:
        arm.pose_position = alt
        bpy.context.view_layer.update()


def _masse(rig):
    name, H = rig["studio_figur"], rig["koerperhoehe"]
    def bb(key, prefix="CH"):
        o = bpy.data.objects.get(naming.name(prefix, name, teil=key))
        if o is None:
            return None
        pts = [o.matrix_world @ v.co for v in o.data.vertices]
        return min(p.x for p in pts), min(p.z for p in pts), max(p.x for p in pts), max(p.z for p in pts)
    kopf, ober, schuh, bein = bb("Kopf"), bb("Oberteil"), bb("Schuh_L"), bb("Bein_L")
    boden = rig.matrix_world.translation.z
    fuss = min(schuh[1], bb("Schuh_R")[1]) - boden
    return {"koerperhoehe_soll": H, "hoehe_ist": round(kopf[3] - boden - fuss, 4), "kopf_durchmesser": round((kopf[2] - kopf[0]) / H, 4),
            "mantel_breite": round((ober[2] - ober[0]) / H, 4), "beine_mit_schuhen": round((bein[3] - schuh[1]) / H, 4), "fuss_ueber_boden_m": round(fuss, 4)}
