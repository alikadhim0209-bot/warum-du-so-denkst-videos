"""Strassenszene fuer den Animationstest v3: Haeuserzeile mit Baeckerei und Cafe, Gehweg mit Bordstein, Strasse,
Laterne, Bank, Baum, Hydrant, Muelleimer, Blumenkaesten, Wolken. Braucht bpy.

Nur fuer den Charaktertest gebaut, noch nicht Teil der Umgebungsbibliothek. Haeuser und Objekte tragen eine duenne
Tuschekontur (etwa ein Drittel der Figurenlinie), damit Welt und Figuren zusammenpassen, ohne dass die Welt flach wirkt.
Koordinaten: Fassaden stehen bei y = 2,6 und schauen nach -Y (zur Kamera), der Gehweg ist 12 cm hoch.
"""
import math
from pathlib import Path

import bpy

from ..bl_utils import add_outline, hex_rgba, lathe_data, mesh_object, sphere_data, tube_data
from ..materials import _new, flat, surface
from ..v2.raum import Bau

Y_F = 2.60
GEHWEG_Z = 0.12
SCHRIFTEN = Path("C:/Windows/Fonts")


def _textur(name, a, b, art="ziegel", skala=(1.0, 1.0), ebene="xz", rau=0.85, glow=0.08, fuge="#7A726A", fugenbreite=0.02,
            breite=0.5, hoehe=0.25):
    """Welt-Material mit einfacher Struktur (Ziegel, Pflaster, Dachziegel, Putz, Asphalt) - gemalt, nicht fotografisch."""
    mat, nt = _new(name)
    n, l = nt.nodes, nt.links
    tc, sep, comb = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeSeparateXYZ"), n.new("ShaderNodeCombineXYZ")
    l.new(tc.outputs["Object"], sep.inputs[0])
    u, v = {"xz": ("X", "Z"), "xy": ("X", "Y"), "yz": ("Y", "Z")}[ebene]
    l.new(sep.outputs[u], comb.inputs["X"])
    l.new(sep.outputs[v], comb.inputs["Y"])
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (skala[0], skala[1], 1.0)
    l.new(comb.outputs[0], mp.inputs["Vector"])
    bsdf = n.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rau
    if art in ("ziegel", "pflaster", "dach"):
        tex = n.new("ShaderNodeTexBrick")
        tex.inputs["Color1"].default_value, tex.inputs["Color2"].default_value = hex_rgba(a), hex_rgba(b)
        tex.inputs["Mortar"].default_value = hex_rgba(fuge)
        tex.inputs["Mortar Size"].default_value = fugenbreite
        tex.inputs["Scale"].default_value = 1.0
        tex.inputs["Brick Width"].default_value = breite
        tex.inputs["Row Height"].default_value = hoehe
        tex.offset = 0.5
        l.new(mp.outputs[0], tex.inputs["Vector"])
        col = tex.outputs["Color"]
    else:
        tex = n.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = 4.0
        tex.inputs["Detail"].default_value = 3.0
        ramp = n.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.35, 0.68
        ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = hex_rgba(a), hex_rgba(b)
        l.new(mp.outputs[0], tex.inputs["Vector"])
        l.new(tex.outputs["Fac"], ramp.inputs["Fac"])
        col = ramp.outputs["Color"]
    l.new(col, bsdf.inputs["Base Color"])
    l.new(col, bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = glow
    out = n.new("ShaderNodeOutputMaterial")
    l.new(bsdf.outputs[0], out.inputs["Surface"])
    mat.diffuse_color = hex_rgba(a)
    mat["studio_typ"], mat["studio_farbe"] = "oberflaeche", a.upper()
    return mat


def _materialien():
    M = {}
    for key, (c, r) in {"rahmen": ("#F7F3EA", 0.6), "gesims": ("#F1E6D2", 0.8), "holz": ("#A8683A", 0.6),
                        "holz_dunkel": ("#6B4228", 0.6), "tuer_rot": ("#9C2F2A", 0.5), "tuer_blau": ("#2F5C9C", 0.5),
                        "tuer_gruen": ("#2E6B4F", 0.5), "gruen_dunkel": ("#2E5A44", 0.6), "eisen": ("#2C3A36", 0.5),
                        "gold": ("#D9A533", 0.4), "brot": ("#C27A3A", 0.8), "brot_hell": ("#E0A55C", 0.8),
                        "brot_dunkel": ("#8A4A22", 0.8), "rot": ("#D8362B", 0.6), "weiss": ("#F7F3EA", 0.6),
                        "markise_gruen": ("#3F9A6A", 0.7), "stamm": ("#7A5232", 0.9), "laub": ("#4FA34A", 0.9),
                        "laub_dunkel": ("#3A8A3C", 0.9), "blume_rot": ("#E8504A", 0.7), "blume_rosa": ("#F28DB2", 0.7),
                        "blume_gelb": ("#F7D04A", 0.7), "kasten": ("#B5543A", 0.8), "stein": ("#B8B2A8", 0.9),
                        "bordstein": ("#C9C4BC", 0.9), "markierung": ("#F4F1EA", 0.9), "schild_gruen": ("#24503E", 0.6),
                        "schild_braun": ("#4A2C1E", 0.6), "creme": ("#F6E7C1", 0.6), "tasse": ("#F7F3EA", 0.5),
                        "hydrant": ("#D8362B", 0.4), "muell": ("#3E6B52", 0.6), "kamin": ("#A0523E", 0.9)}.items():
        M[key] = surface(f"MAT_str_{key}", c, r)
    M["glas"] = surface("MAT_str_glas", "#5F8FB8", 0.25, glow=0.18)
    M["glanz"] = flat("MAT_str_glanz", "#CFE6F7", 1.0)
    M["innen"] = surface("MAT_str_innen", "#7A4A30", 0.9, glow=0.30)
    M["innen_cafe"] = surface("MAT_str_innen_cafe", "#8C5A3A", 0.9, glow=0.30)
    M["lampe"] = flat("MAT_str_lampe", "#FFF3D6", 1.0)
    M["wolke"] = flat("MAT_str_wolke", "#FFFFFF", 1.0)
    M["schrift"] = surface("MAT_str_schrift", "#F6E7C1", 0.6, glow=0.25)
    M["schrift_gold"] = surface("MAT_str_schrift_gold", "#F2C230", 0.5, glow=0.25)
    M["putz_creme"] = _textur("MAT_str_putz_creme", "#F2DDB0", "#EAD2A0", "putz", (1.2, 1.2))
    M["putz_mint"] = _textur("MAT_str_putz_mint", "#A9D9C2", "#9CCFB6", "putz", (1.2, 1.2))
    M["putz_lachs"] = _textur("MAT_str_putz_lachs", "#EBA68E", "#E39A82", "putz", (1.2, 1.2))
    M["putz_gelb"] = _textur("MAT_str_putz_gelb", "#F4D36E", "#EDC95F", "putz", (1.2, 1.2))
    M["putz_blau"] = _textur("MAT_str_putz_blau", "#A3C7EA", "#96BDE3", "putz", (1.2, 1.2))
    M["putz_beige"] = _textur("MAT_str_putz_beige", "#E6D6B6", "#DDCBA8", "putz", (1.2, 1.2))
    M["ziegel"] = _textur("MAT_str_ziegel", "#B85A44", "#A84E3A", "ziegel", (4.0, 4.0), fuge="#E2D6C6", fugenbreite=0.025)
    M["dach"] = _textur("MAT_str_dach", "#A13E30", "#8F3528", "dach", (3.0, 5.0), fuge="#5E241C", fugenbreite=0.03,
                        breite=0.6, hoehe=0.35)
    M["dach_grau"] = _textur("MAT_str_dach_grau", "#6E7584", "#626978", "dach", (3.0, 5.0), fuge="#3E434E",
                             fugenbreite=0.03, breite=0.6, hoehe=0.35)
    M["pflaster"] = _textur("MAT_str_pflaster", "#CFC8BC", "#C3BBAE", "pflaster", (3.2, 3.2), "xy", fuge="#9A9286",
                            fugenbreite=0.035, breite=1.0, hoehe=1.0)
    M["asphalt"] = _textur("MAT_str_asphalt", "#5C6170", "#535866", "putz", (0.8, 0.8), "xy", rau=0.95, glow=0.05)
    M["sockel"] = _textur("MAT_str_sockel", "#9A948A", "#8E887E", "pflaster", (2.5, 2.5), fuge="#6E685F", breite=0.8, hoehe=0.4)
    return M


def _streifen(B, p0, p1, p2, p3, mat):
    """Viereck aus vier Punkten (gegen den Uhrzeigersinn von vorn gesehen)."""
    B._add([p0, p1, p2, p3], [(0, 1, 2, 3)], mat)


def fenster(B, M, cx, z0, w=0.66, h=0.98, laden=None, kasten=False, bluete="blume_rot", grenzen=None):
    y = Y_F
    B.quader((w + 0.14, 0.09, 0.07), (cx, y - 0.035, z0 + h + 0.035), M["rahmen"])
    B.quader((w + 0.22, 0.18, 0.06), (cx, y - 0.08, z0 - 0.03), M["rahmen"])
    for s in (-1, 1):
        B.quader((0.07, 0.09, h), (cx + s * (w / 2 + 0.035), y - 0.035, z0 + h / 2), M["rahmen"])
    B.quader((w, 0.03, h), (cx, y - 0.012, z0 + h / 2), M["glas"])
    B.quader((0.045, 0.06, h), (cx, y - 0.03, z0 + h / 2), M["rahmen"])
    B.quader((w, 0.06, 0.045), (cx, y - 0.03, z0 + h * 0.64), M["rahmen"])
    yg = y - 0.031
    for (a, ln, br) in ((-0.22, 0.42, 0.07), (-0.02, 0.22, 0.04)):      # Spiegelung als schraege Lichtstreifen
        xa, za = cx + a * w, z0 + 0.12 * h
        _streifen(B, (xa, yg, za), (xa + br, yg, za), (xa + br + ln * 0.6, yg, za + ln), (xa + ln * 0.6, yg, za + ln), M["glanz"])
    if laden:
        for s in (-1, 1):
            lx = cx + s * (w / 2 + 0.07 + w * 0.23)
            if grenzen and not (grenzen[0] + 0.02 <= lx - w * 0.23 and lx + w * 0.23 <= grenzen[1] - 0.02):
                continue      # Laden wuerde ueber die Hauskante ragen und mit dem Nachbarhaus flimmern
            B.quader((w * 0.46, 0.05, h + 0.06), (lx, y - 0.03, z0 + h / 2), M[laden])
            for k in range(4):
                B.quader((w * 0.40, 0.055, 0.02), (cx + s * (w / 2 + 0.07 + w * 0.23), y - 0.032, z0 + h * (0.2 + 0.2 * k)), M["holz_dunkel"])
    if kasten:
        B.quader((w + 0.10, 0.16, 0.13), (cx, y - 0.14, z0 - 0.12), M["kasten"])
        for i in range(7):
            x = cx - w / 2 + 0.02 + i * (w - 0.04) / 6
            B.kugel(0.045 + 0.01 * (i % 2), (x, y - 0.15, z0 - 0.02 + 0.02 * (i % 3)), M[(bluete, "laub", bluete)[i % 3]])


def haus(env, M, name, x0, breite, hoehe, putz, dach="dach", laden=None, kaesten=(), kamin=True, erdgeschoss="tuer_fenster",
         tuer="tuer_blau"):
    B = Bau()
    cx = x0 + breite / 2
    B.quader((breite, 0.40, hoehe), (cx, Y_F + 0.20, hoehe / 2), M[putz])
    B.quader((breite + 0.01, 0.44, 0.50), (cx, Y_F + 0.18, 0.25), M["sockel"])
    B.quader((breite + 0.03, 0.50, 0.10), (cx, Y_F + 0.17, 2.92), M["gesims"])
    B.quader((breite + 0.14, 0.58, 0.22), (cx, Y_F + 0.13, hoehe), M["gesims"])
    # Dach: Satteldach nach hinten
    a, b = (x0 - 0.10, Y_F - 0.14, hoehe + 0.10), (x0 + breite + 0.10, Y_F - 0.14, hoehe + 0.10)
    c, d = (x0 + breite + 0.10, Y_F + 1.75, hoehe + 1.50), (x0 - 0.10, Y_F + 1.75, hoehe + 1.50)
    e, f = (x0 - 0.10, Y_F + 3.6, hoehe + 0.10), (x0 + breite + 0.10, Y_F + 3.6, hoehe + 0.10)
    B._add([a, b, c, d, e, f], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2), (0, 4, 5, 1)], M[dach])
    if kamin:
        kx = x0 + breite * 0.72
        B.quader((0.34, 0.34, 1.0), (kx, Y_F + 1.2, hoehe + 1.25), M["kamin"])
        B.quader((0.42, 0.42, 0.08), (kx, Y_F + 1.2, hoehe + 1.78), M["gesims"])
    n = max(2, int(breite / 1.05))
    for reihe in range(3):
        z = 3.25 + reihe * 1.55
        if z + 1.0 > hoehe - 0.25:
            break
        for i in range(n):
            x = x0 + breite * (i + 0.5) / n
            fenster(B, M, x, z, laden=laden, kasten=(reihe, i) in kaesten, bluete=("blume_rot", "blume_rosa", "blume_gelb")[(i + reihe) % 3],
                    grenzen=(x0, x0 + breite))
    if erdgeschoss == "tuer_fenster":
        tx = x0 + breite * 0.74
        B.quader((0.78, 0.10, 2.20), (tx, Y_F - 0.04, GEHWEG_Z + 1.10), M["rahmen"])
        B.quader((0.64, 0.10, 2.10), (tx, Y_F - 0.06, GEHWEG_Z + 1.05), M[tuer])
        B.quader((0.40, 0.11, 0.55), (tx, Y_F - 0.065, GEHWEG_Z + 1.55), M["glas"])
        B.kugel(0.035, (tx + 0.22, Y_F - 0.13, GEHWEG_Z + 1.02), M["gold"])
        B.quader((0.95, 0.30, 0.10), (tx, Y_F - 0.13, GEHWEG_Z + 0.05), M["stein"])
        fenster(B, M, x0 + breite * 0.30, 1.05, w=1.10, h=1.20, kasten=bool(kaesten), bluete="blume_rosa")
    ob = B.fertig(f"ENV_haus_{name}", env, kontur=0.006)
    return ob


def _schrift(name, text, font, groesse, ort, mat, coll, tiefe=0.014):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = text
    pfad = SCHRIFTEN / font
    if pfad.is_file():
        cu.font = bpy.data.fonts.load(str(pfad), check_existing=True)
    cu.size, cu.extrude = groesse, tiefe
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    cu.materials.append(mat)
    ob = bpy.data.objects.new(name, cu)
    coll.objects.link(ob)
    ob.location, ob.rotation_euler = ort, (math.radians(90), 0.0, 0.0)
    return ob


def _markise(B, M, x0, x1, z_wand, auskrag, fall, farben, n=10):
    """Gestreifte Markise mit Wellenkante."""
    y0, y1 = Y_F - 0.02, Y_F - auskrag
    z1 = z_wand - fall
    for i in range(n):
        xa, xb = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        m = M[farben[i % 2]]
        _streifen(B, (xa, y1, z1), (xb, y1, z1), (xb, y0, z_wand), (xa, y0, z_wand), m)
        _streifen(B, (xa, y0, z_wand), (xb, y0, z_wand), (xb, y1, z1), (xa, y1, z1), m)
        r = (xb - xa) / 2
        mx = (xa + xb) / 2
        pts = [(mx + r * math.cos(math.pi * k / 8), y1, z1 - r * 0.9 * math.sin(math.pi * k / 8)) for k in range(9)]
        B._add([(mx, y1, z1)] + pts, [(0, k + 1, k + 2) for k in range(8)], m)
        B._add([(mx, y1 + 0.002, z1)] + [(p[0], p[1] + 0.002, p[2]) for p in pts], [(0, k + 2, k + 1) for k in range(8)], m)


def _brezel_pfad(s, mitte, winkel):
    """Brezel als eine Linie: aussen herum, die beiden Arme ueberkreuzen sich unten in der Mitte."""
    pts = []
    for i in range(49):
        t = 2 * math.pi * i / 48
        x = math.sin(t) * (1.10 + 0.15 * math.cos(2 * t))
        y = 0.75 * math.cos(t) - 0.25 * math.cos(2 * t)
        pts.append((x, y))
    arme = [[(-0.52, 0.32), (-0.18, -0.10), (0.18, -0.52), (0.50, -0.86)], [(0.52, 0.32), (0.18, -0.10), (-0.18, -0.52), (-0.50, -0.86)]]
    ca, sa = math.cos(winkel), math.sin(winkel)
    out = lambda p: (mitte[0] + s * p[0] * ca, mitte[1] - s * p[0] * sa, mitte[2] + s * p[1])
    return [out(p) for p in pts], [[out(p) for p in a] for a in arme]


def baeckerei(env, obj, M, x0=0.9, breite=3.2, hoehe=6.7):
    haus(env, M, "baeckerei", x0, breite, hoehe, "putz_creme", laden="gruen_dunkel", kaesten={(0, 0), (0, 2)},
         erdgeschoss=None)
    B = Bau()
    sx0, sx1, z0, z1 = x0 + 0.30, x0 + 2.12, 0.62, 2.06
    cx, w = (sx0 + sx1) / 2, sx1 - sx0
    B.quader((w, 0.03, z1 - z0), (cx, Y_F - 0.012, (z0 + z1) / 2), M["innen"])
    for zb in (1.02, 1.50):
        B.quader((w - 0.04, 0.20, 0.035), (cx, Y_F - 0.10, zb), M["holz"])
    for i in range(6):
        x = sx0 + 0.18 + i * (w - 0.36) / 5
        B.kugel(0.085, (x, Y_F - 0.11, 1.09), M[("brot", "brot_dunkel", "brot_hell")[i % 3]], scale=(1.35, 0.85, 0.72))
    for i in range(4):
        x = sx0 + 0.28 + i * (w - 0.56) / 3
        B.kugel(0.075, (x, Y_F - 0.11, 1.57), M[("brot_hell", "brot")[i % 2]], scale=(1.0, 0.9, 0.8))
    for s in (-1, 1):
        B.quader((0.10, 0.12, z1 - z0 + 0.20), (cx + s * (w / 2 + 0.05), Y_F - 0.05, (z0 + z1) / 2), M["gruen_dunkel"])
    B.quader((w + 0.30, 0.22, 0.10), (cx, Y_F - 0.10, z0 - 0.05), M["gruen_dunkel"])
    B.quader((w + 0.30, 0.12, 0.10), (cx, Y_F - 0.05, z1 + 0.05), M["gruen_dunkel"])
    B.quader((0.20, 0.03, 0.10), (cx, Y_F - 0.032, (z0 + z1) / 2), M["glanz"])
    tx = x0 + 2.62
    B.quader((0.82, 0.10, 2.26), (tx, Y_F - 0.04, GEHWEG_Z + 1.13), M["gruen_dunkel"])
    B.quader((0.66, 0.11, 2.12), (tx, Y_F - 0.06, GEHWEG_Z + 1.06), M["tuer_gruen"])
    B.quader((0.44, 0.12, 0.80), (tx, Y_F - 0.065, GEHWEG_Z + 1.48), M["innen"])
    B.kugel(0.038, (tx - 0.23, Y_F - 0.14, GEHWEG_Z + 1.02), M["gold"])
    B.quader((1.00, 0.34, 0.10), (tx, Y_F - 0.15, GEHWEG_Z + 0.05), M["stein"])
    _markise(B, M, sx0 - 0.12, sx1 + 0.12, 2.42, 0.85, 0.42, ("rot", "weiss"), 10)
    B.quader((2.98, 0.08, 0.62), (x0 + 1.55, Y_F - 0.065, 2.98), M["schild_braun"])      # vor dem Gesims (y 2,52)
    for dz in (-0.29, 0.29):
        B.quader((2.98, 0.09, 0.03), (x0 + 1.55, Y_F - 0.075, 2.98 + dz), M["gold"])
    B.fertig("ENV_baeckerei_laden", env, kontur=0.006)
    _schrift("ENV_schrift_baeckerei", "BÄCKEREI", "COOPBL.TTF", 0.43, (x0 + 1.55, Y_F - 0.112, 2.97), M["schrift"], env)
    # Brezel am Ausleger, leicht zur Strasse gedreht
    A = Bau()
    bx = x0 + 3.05
    pfad = [(bx, Y_F, 3.62), (bx, Y_F - 0.40, 3.62), (bx, Y_F - 0.78, 3.62)]
    v, f, _ = tube_data(pfad, 0.022, sides=8)
    A._add(v, f, M["eisen"])
    v, f, _ = tube_data([(bx, Y_F - 0.02, 3.30), (bx, Y_F - 0.40, 3.60)], 0.016, sides=8)
    A._add(v, f, M["eisen"])
    for yk in (Y_F - 0.62, Y_F - 0.74):
        v, f, _ = tube_data([(bx, yk, 3.62), (bx, yk, 3.47)], 0.008, sides=6)
        A._add(v, f, M["eisen"])
    aussen, arme = _brezel_pfad(0.24, (bx, Y_F - 0.68, 3.22), math.radians(-30))
    v, f, _ = tube_data(aussen, 0.050, sides=10)
    A._add(v, f, M["gold"])
    for arm in arme:
        v, f, _ = tube_data(arm, 0.046, sides=10)
        A._add(v, f, M["gold"])
    brezel = A.fertig("PR_brezel_schild", obj, kontur=0.006, glatt=True)
    brezel["studio_schwebt"] = True       # haengt am Ausleger
    return {"schild": (x0 + 1.55, Y_F - 0.1, 2.98), "tuer": (tx, Y_F - 0.3), "brezel": (bx, Y_F - 0.68, 3.22)}


def cafe(env, obj, M, x0=-2.9, breite=3.8, hoehe=5.9):
    haus(env, M, "cafe", x0, breite, hoehe, "putz_mint", dach="dach_grau", laden=None, kaesten={(0, 1), (0, 2)},
         erdgeschoss=None)
    B = Bau()
    sx0, sx1, z0, z1 = x0 + 0.25, x0 + 2.55, 0.55, 2.10
    cx, w = (sx0 + sx1) / 2, sx1 - sx0
    B.quader((w, 0.03, z1 - z0), (cx, Y_F - 0.012, (z0 + z1) / 2), M["innen_cafe"])
    for i in range(3):                                         # Lampen und Tische drinnen als einfache Formen
        x = sx0 + 0.4 + i * (w - 0.8) / 2
        B.kugel(0.09, (x, Y_F - 0.03, 1.82), M["lampe"], scale=(1, 0.3, 0.7))
        B.quader((0.40, 0.03, 0.04), (x, Y_F - 0.03, 1.02), M["holz_dunkel"])
    B.quader((w, 0.025, z1 - z0), (cx, Y_F - 0.045, (z0 + z1) / 2), M["glas"])
    for (a, ln, br) in ((-0.35, 0.95, 0.10), (-0.18, 0.55, 0.05), (0.20, 0.70, 0.08)):
        xa, za = cx + a * w, z0 + 0.15
        _streifen(B, (xa, Y_F - 0.06, za), (xa + br, Y_F - 0.06, za), (xa + br + ln * 0.55, Y_F - 0.06, za + ln),
                  (xa + ln * 0.55, Y_F - 0.06, za + ln), M["glanz"])
    for s in (-1, 1):
        B.quader((0.09, 0.12, z1 - z0 + 0.18), (cx + s * (w / 2 + 0.045), Y_F - 0.06, (z0 + z1) / 2), M["weiss"])
    B.quader((w + 0.27, 0.12, 0.08), (cx, Y_F - 0.06, z1 + 0.05), M["weiss"])
    B.quader((w + 0.27, 0.22, 0.08), (cx, Y_F - 0.10, z0 - 0.04), M["weiss"])
    B.quader((0.05, 0.07, z1 - z0), (cx, Y_F - 0.07, (z0 + z1) / 2), M["weiss"])
    tx = x0 + 3.15
    B.quader((0.80, 0.10, 2.24), (tx, Y_F - 0.04, GEHWEG_Z + 1.12), M["weiss"])
    B.quader((0.64, 0.11, 2.12), (tx, Y_F - 0.06, GEHWEG_Z + 1.06), M["tuer_rot"])
    B.quader((0.42, 0.12, 0.85), (tx, Y_F - 0.065, GEHWEG_Z + 1.45), M["glas"])
    B.kugel(0.036, (tx - 0.22, Y_F - 0.14, GEHWEG_Z + 1.02), M["gold"])
    _markise(B, M, sx0 - 0.10, sx1 + 0.10, 2.45, 0.80, 0.38, ("markise_gruen", "weiss"), 12)
    B.quader((1.90, 0.08, 0.50), (cx, Y_F - 0.065, 2.95), M["schild_gruen"])          # vor dem Gesims
    B.fertig("ENV_cafe_laden", env, kontur=0.006)
    _schrift("ENV_schrift_cafe", "CAFÉ", "BRLNSDB.TTF", 0.40, (cx, Y_F - 0.112, 2.94), M["schrift"], env)
    # Tisch und Stuhl draussen
    T = Bau()
    tx, ty = x0 + 0.95, 1.85
    T.dreh([(0, GEHWEG_Z), (0.20, GEHWEG_Z), (0.18, GEHWEG_Z + 0.03), (0.03, GEHWEG_Z + 0.05), (0.03, GEHWEG_Z + 0.72), (0, GEHWEG_Z + 0.72)],
           (tx, ty), M["eisen"], 18)
    T.dreh([(0, GEHWEG_Z + 0.72), (0.34, GEHWEG_Z + 0.72), (0.35, GEHWEG_Z + 0.75), (0, GEHWEG_Z + 0.75)], (tx, ty), M["weiss"], 28)
    T.dreh([(0, GEHWEG_Z + 0.75), (0.035, GEHWEG_Z + 0.75), (0.042, GEHWEG_Z + 0.84), (0, GEHWEG_Z + 0.84)], (tx + 0.1, ty - 0.05), M["tasse"], 14)
    sx, sy = tx - 0.58, ty + 0.05
    T.quader((0.42, 0.42, 0.04), (sx, sy, GEHWEG_Z + 0.46), M["holz"])
    T.quader((0.42, 0.04, 0.42), (sx, sy + 0.20, GEHWEG_Z + 0.70), M["holz"])
    for dx in (-0.18, 0.18):
        for dy in (-0.18, 0.18):
            T.quader((0.035, 0.035, 0.46), (sx + dx, sy + dy, GEHWEG_Z + 0.23), M["eisen"])
    T.fertig("PR_cafe_tisch", obj, kontur=0.005)
    return {"tisch": (tx, ty)}


def strasse(scene):
    """Baut die ganze Strasse. Gibt wichtige Punkte zurueck (Schild der Baeckerei, Tuer, Standorte)."""
    env, obj = bpy.data.collections["COL_umgebung"], bpy.data.collections["COL_objekte"]
    M = _materialien()
    boden = bpy.data.objects["ENV_boden"]
    boden.data.materials[0] = M["asphalt"]
    g = Bau()
    g.quader((30.0, Y_F + 0.96, GEHWEG_Z), (0.0, (Y_F - 0.96) / 2, GEHWEG_Z / 2), M["pflaster"])
    gehweg = g.fertig("ENV_gehweg", env)
    gehweg["studio_boden"] = True
    k = Bau()
    k.quader((30.0, 0.18, GEHWEG_Z + 0.012), (0.0, -1.05, (GEHWEG_Z + 0.012) / 2), M["bordstein"])
    for i in range(-5, 6):
        k.quader((1.6, 0.13, 0.006), (i * 3.0, -3.4, 0.003), M["markierung"])
    k.quader((30.0, 0.10, 0.006), (0.0, -1.45, 0.003), M["markierung"])
    k.fertig("ENV_bordstein", env, kontur=0.004)
    ziele = {}
    ziele.update(baeckerei(env, obj, M))
    ziele.update(cafe(env, obj, M))
    haus(env, M, "lachs", -6.5, 3.6, 7.2, "putz_lachs", laden="holz", kaesten={(0, 0), (1, 1)})
    haus(env, M, "gelb", -9.8, 3.3, 6.2, "putz_gelb", dach="dach_grau", kaesten={(0, 1)}, tuer="tuer_rot")
    haus(env, M, "blau", 4.1, 3.1, 7.5, "putz_blau", laden="weiss", kaesten={(1, 0)}, tuer="tuer_gruen")
    haus(env, M, "beige", 7.2, 3.5, 6.0, "putz_beige", kaesten={(0, 0), (0, 2)})
    haus(env, M, "ziegel", 10.7, 3.4, 6.8, "ziegel", dach="dach_grau")
    haus(env, M, "weit_links", -13.2, 3.4, 6.6, "putz_blau", kaesten={(0, 1)})
    # Laterne
    L = Bau()
    lx, ly = -1.85, -0.62
    L.dreh([(0, GEHWEG_Z), (0.13, GEHWEG_Z), (0.12, GEHWEG_Z + 0.08), (0.07, GEHWEG_Z + 0.20), (0.05, GEHWEG_Z + 0.45), (0, GEHWEG_Z + 0.45)],
           (lx, ly), M["eisen"], 16)
    v, f, _ = tube_data([(lx, ly, GEHWEG_Z + 0.4), (lx, ly, 3.55)], 0.042, sides=10)
    L._add(v, f, M["eisen"])
    L.dreh([(0, 3.50), (0.09, 3.50), (0.17, 3.62), (0.14, 3.92), (0.20, 3.96), (0.03, 4.10), (0, 4.12)], (lx, ly), M["eisen"], 16)
    L.dreh([(0, 3.60), (0.12, 3.62), (0.11, 3.90), (0, 3.90)], (lx, ly), M["lampe"], 16)
    L.fertig("PR_laterne", obj, kontur=0.006, glatt=True)
    # Bank vor dem Lachs-Haus
    Bk = Bau()
    bx, by = -4.6, 2.12
    Bk.quader((1.50, 0.44, 0.05), (bx, by - 0.05, GEHWEG_Z + 0.44), M["holz"])
    for z in (0.62, 0.78):
        Bk.quader((1.50, 0.05, 0.11), (bx, by + 0.19, GEHWEG_Z + z), M["holz"])
    for dx in (-0.62, 0.62):
        Bk.quader((0.06, 0.40, 0.42), (bx + dx, by - 0.05, GEHWEG_Z + 0.21), M["eisen"])
        Bk.quader((0.06, 0.06, 0.48), (bx + dx, by + 0.19, GEHWEG_Z + 0.66), M["eisen"])
    Bk.fertig("PR_bank", obj, kontur=0.005)
    # Baum mit Beet
    Bm = Bau()
    tx, ty = 5.7, -0.45
    Bm.dreh([(0.42, GEHWEG_Z), (0.50, GEHWEG_Z), (0.50, GEHWEG_Z + 0.16), (0.42, GEHWEG_Z + 0.16)], (tx, ty), M["stein"], 28)
    Bm.dreh([(0, GEHWEG_Z), (0.43, GEHWEG_Z), (0.43, GEHWEG_Z + 0.10), (0, GEHWEG_Z + 0.10)], (tx, ty), M["stamm"], 28)
    v, f, _ = tube_data([(tx, ty, GEHWEG_Z), (tx + 0.04, ty, 1.6), (tx - 0.02, ty, 2.6)], 0.09, sides=10)
    Bm._add(v, f, M["stamm"])
    for i, (dx, dy, dz, r) in enumerate(((0, 0, 3.05, 0.78), (-0.55, 0.1, 2.75, 0.55), (0.58, -0.05, 2.80, 0.58),
                                         (0.15, -0.35, 3.45, 0.55), (-0.25, 0.25, 3.55, 0.50), (0.35, 0.35, 2.55, 0.45))):
        Bm.kugel(r, (tx + dx, ty + dy, dz), M["laub" if i % 2 == 0 else "laub_dunkel"], scale=(1.0, 1.0, 0.88))
    Bm.fertig("PR_baum", obj, kontur=0.007, glatt=True)
    # Hydrant und Muelleimer
    H = Bau()
    hx, hy = -5.6, -0.70
    H.dreh([(0, GEHWEG_Z), (0.11, GEHWEG_Z), (0.11, GEHWEG_Z + 0.05), (0.08, GEHWEG_Z + 0.07), (0.08, GEHWEG_Z + 0.55),
            (0.10, GEHWEG_Z + 0.57), (0.09, GEHWEG_Z + 0.63), (0.04, GEHWEG_Z + 0.72), (0, GEHWEG_Z + 0.73)], (hx, hy), M["hydrant"], 18)
    v, f, _ = tube_data([(hx - 0.15, hy, GEHWEG_Z + 0.42), (hx + 0.15, hy, GEHWEG_Z + 0.42)], 0.035, sides=8)
    H._add(v, f, M["hydrant"])
    H.fertig("PR_hydrant", obj, kontur=0.005, glatt=True)
    Mu = Bau()
    mx, my = 4.55, -0.62
    g2 = GEHWEG_Z + 0.002
    Mu.dreh([(0, g2), (0.20, g2), (0.22, g2 + 0.85), (0.24, g2 + 0.88), (0.0, g2 + 0.88)], (mx, my), M["muell"], 20)
    Mu.fertig("PR_muelleimer", obj, kontur=0.005)
    # Wolken weit hinten
    W = Bau()
    for i, (x, z, s) in enumerate(((-18, 13, 2.2), (-6, 16, 1.6), (7, 14, 2.5), (19, 15.5, 1.9), (-27, 15, 1.7), (28, 12.5, 2.0))):
        for j, (dx, dz, r) in enumerate(((0, 0, 1.0), (1.1, 0.25, 0.8), (-1.0, 0.15, 0.75), (0.45, 0.65, 0.7), (-0.5, 0.55, 0.6))):
            W.kugel(r * s, (x + dx * s, 38.0 + i * 1.5, z + dz * s), M["wolke"], scale=(1.0, 0.45, 0.62))
    wolken = W.fertig("ENV_wolken", env, glatt=True)
    wolken.visible_shadow = False
    wolken["studio_kein_schatten"] = True
    return ziele
