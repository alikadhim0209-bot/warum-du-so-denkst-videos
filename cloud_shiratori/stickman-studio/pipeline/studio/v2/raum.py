"""Testraum fuer den Dialogtest: eine kleine Kueche mit Tisch, Fenster, Regal, Uhr, Lampe, Pflanze. Braucht bpy.

Nur fuer den Charaktertest gebaut, noch nicht Teil der Umgebungsbibliothek. Objekte tragen eine duenne Kontur
(halb so stark wie bei Figuren), Waende und Boden nicht."""
import math

import bpy

from ..bl_utils import add_outline, hex_rgba, lathe_data, mesh_object, sphere_data
from ..materials import _new, flat, surface


class Bau:
    """Sammelt Quader, Drehkoerper und Kugeln zu EINEM Objekt (damit nichts einzeln in der Luft haengt)."""

    def __init__(self):
        self.v, self.f, self.mi, self.mats = [], [], [], []

    def _add(self, verts, faces, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        o = len(self.v)
        self.v += list(verts)
        self.f += [tuple(i + o for i in fc) for fc in faces]
        self.mi += [self.mats.index(mat)] * len(faces)

    def quader(self, groesse, ort, mat):
        sx, sy, sz = (g / 2 for g in groesse)
        x, y, z = ort
        v = [(x + a * sx, y + b * sy, z + c * sz) for c in (-1, 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        self._add(v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat)

    def dreh(self, profil, mitte, mat, seg=28):
        v, f = lathe_data(profil, seg, center=mitte)
        self._add(v, f, mat)

    def kugel(self, r, ort, mat, scale=(1, 1, 1)):
        v, f = sphere_data(r, ort, 18, 12, scale=scale)
        self._add(v, f, mat)

    def fertig(self, name, coll, kontur=None, glatt=False):
        ob = mesh_object(name, self.v, self.f, coll, smooth=glatt, mats=self.mats)
        ob.data.polygons.foreach_set("material_index", self.mi)
        if kontur:
            add_outline(ob, bpy.data.materials["MAT_tusche"], kontur)
        return ob


def _dielen(name, a, b):
    mat, nt = _new(name)
    tex = nt.nodes.new("ShaderNodeTexBrick")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (2.2, 9.0, 1.0)
    tex.inputs["Color1"].default_value, tex.inputs["Color2"].default_value = hex_rgba(a), hex_rgba(b)
    tex.inputs["Mortar"].default_value = hex_rgba("#5A3A2A")
    tex.inputs["Mortar Size"].default_value = 0.012
    tex.inputs["Scale"].default_value = 1.0
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.55
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs[0], out.inputs["Surface"])
    mat["studio_typ"], mat["studio_farbe"] = "oberflaeche", a.upper()
    return mat


def kueche(scene):
    """Baut die Kueche um den Ursprung. Figuren stehen bei x = -0.62 und +0.62, der Tisch dahinter in der Mitte."""
    env, obj = bpy.data.collections["COL_umgebung"], bpy.data.collections["COL_objekte"]
    M = {k: surface(f"MAT_raum_{k}", c, r) for k, (c, r) in {
        "wand": ("#F3D9A4", 0.9), "sockel": ("#3FA39A", 0.8), "holz": ("#B5763E", 0.5), "holz_dunkel": ("#7A4A2A", 0.5),
        "weiss": ("#F7F3EA", 0.5), "rot": ("#D8362B", 0.6), "blau": ("#2F6FE0", 0.6), "gelb": ("#F2C230", 0.6),
        "gruen": ("#3FA35A", 0.7), "ton": ("#C96A3A", 0.8), "metall": ("#8C93A6", 0.35), "kuchen": ("#6B3F2A", 0.8),
        "teppich": ("#C24A4A", 0.95)}.items()}
    M["himmel"] = flat("MAT_raum_fenster", "#BFE3FF", 1.0)
    M["birne"] = flat("MAT_raum_birne", "#FFE2A8", 2.0)
    M["tusche"] = bpy.data.materials["MAT_tusche"]
    boden = bpy.data.objects["ENV_boden"]
    boden.data.materials[0] = _dielen("MAT_raum_dielen", "#C98B52", "#B87A44")

    w = Bau()   # Waende mit Sockel, Fensterrahmen, Tuer, Regal, Uhr: alles fest mit der Wand verbunden
    w.quader((7.0, 0.12, 3.2), (0, 1.75, 1.6), M["wand"])
    w.quader((0.12, 5.0, 3.2), (-3.2, -0.6, 1.6), M["wand"])
    w.quader((0.12, 5.0, 3.2), (3.2, -0.6, 1.6), M["wand"])
    w.quader((7.0, 0.14, 0.95), (0, 1.74, 0.475), M["sockel"])
    w.quader((7.0, 0.17, 0.06), (0, 1.72, 0.98), M["holz_dunkel"])
    wand = w.fertig("ENV_kueche_wand", env)
    f = Bau()
    f.quader((1.5, 0.06, 1.25), (-0.15, 1.67, 1.95), M["himmel"])
    for x in (-0.93, 0.63):
        f.quader((0.09, 0.12, 1.45), (x, 1.66, 1.95), M["weiss"])
    for z in (1.27, 2.63):
        f.quader((1.65, 0.12, 0.09), (-0.15, 1.66, z), M["weiss"])
    f.quader((0.05, 0.10, 1.25), (-0.15, 1.65, 1.95), M["weiss"])
    f.quader((1.5, 0.10, 0.05), (-0.15, 1.65, 1.95), M["weiss"])
    f.quader((1.8, 0.22, 0.05), (-0.15, 1.60, 1.22), M["holz"])
    f.fertig("ENV_kueche_fenster", env, 0.008)
    t = Bau()
    t.quader((0.95, 0.08, 2.1), (2.1, 1.66, 1.05), M["blau"])
    t.quader((0.75, 0.03, 0.8), (2.1, 1.61, 1.45), M["wand"])
    t.kugel(0.045, (1.74, 1.58, 1.02), M["gelb"])
    t.fertig("ENV_kueche_tuer", env, 0.008)
    r = Bau()
    r.quader((1.25, 0.24, 0.05), (-2.05, 1.58, 1.55), M["holz"])
    r.quader((1.25, 0.24, 0.05), (-2.05, 1.58, 2.05), M["holz"])
    for i, (key, h) in enumerate((("rot", 0.30), ("blau", 0.26), ("gelb", 0.32), ("gruen", 0.24), ("weiss", 0.29))):
        r.quader((0.09, 0.19, h), (-2.52 + i * 0.105, 1.58, 1.575 + h / 2), M[key])
    r.dreh([(0, 2.075), (0.10, 2.075), (0.13, 2.20), (0.09, 2.33), (0, 2.33)], (-1.80, 1.58), M["ton"])
    r.dreh([(0, 2.075), (0.07, 2.075), (0.07, 2.25), (0, 2.25)], (-2.30, 1.58), M["weiss"])
    r.fertig("ENV_kueche_regal", env, 0.007)
    u = Bau()
    u.dreh([(0, -0.03), (0.21, -0.03), (0.21, 0.03), (0, 0.03)], (0, 0), M["rot"], 32)
    u.dreh([(0, 0.031), (0.175, 0.031), (0.175, 0.036), (0, 0.036)], (0, 0), M["weiss"], 32)
    uhr = u.fertig("ENV_kueche_uhr", env, 0.008, glatt=False)
    uhr.rotation_euler, uhr.location = (math.radians(90), 0, 0), (1.15, 1.66, 2.25)
    z = Bau()
    z.quader((0.014, 0.15, 0.006), (0, 0.065, 0), M["tusche"])
    zeiger = z.fertig("ENV_kueche_uhrzeiger", env)
    zeiger.parent, zeiger.location = uhr, (0, 0, 0.040)
    for fr, ang in ((scene.frame_start, 0.0), (scene.frame_end, -math.radians(360 * (scene.frame_end - scene.frame_start) / 300))):
        zeiger.rotation_euler = (0, 0, ang)
        zeiger.keyframe_insert("rotation_euler", frame=fr)
    zeiger.animation_data.action.name = "ACT_uhrzeiger"

    ti = Bau()  # Tisch mit Teller, Kruemeln, Tasse, Kuchenplatte
    ti.dreh([(0, 0.70), (0.52, 0.70), (0.53, 0.725), (0.52, 0.75), (0, 0.75)], (0, 0.42), M["holz"], 40)
    ti.dreh([(0, 0.0), (0.24, 0.0), (0.22, 0.04), (0.05, 0.07), (0.05, 0.70), (0, 0.70)], (0, 0.42), M["holz_dunkel"], 20)
    ti.dreh([(0, 0.752), (0.13, 0.752), (0.15, 0.768), (0, 0.768)], (0.24, 0.25), M["weiss"], 24)       # Teller
    for i, (dx, dy) in enumerate(((0.0, 0.0), (0.05, 0.03), (-0.04, 0.04), (0.03, -0.05), (-0.06, -0.02), (0.08, -0.01))):
        ti.kugel(0.011 + 0.003 * (i % 2), (0.24 + dx, 0.25 + dy, 0.776), M["kuchen"], scale=(1, 1, 0.7))
    ti.dreh([(0, 0.752), (0.045, 0.752), (0.052, 0.84), (0, 0.84)], (-0.26, 0.30), M["rot"], 18)        # Tasse
    ti.dreh([(0, 0.752), (0.16, 0.752), (0.16, 0.762), (0, 0.762)], (-0.02, 0.66), M["weiss"], 24)       # Kuchenplatte
    ti.dreh([(0, 0.762), (0.11, 0.762), (0.11, 0.83), (0, 0.83)], (-0.02, 0.66), M["kuchen"], 24)
    tisch = ti.fertig("PR_tisch_gedeckt", obj, 0.007)
    p = Bau()
    p.dreh([(0, 0.0), (0.15, 0.0), (0.19, 0.32), (0, 0.32)], (-2.55, 0.9), M["ton"], 20)
    for i, (dx, dz, rr) in enumerate(((0, 0.62, 0.22), (-0.14, 0.50, 0.15), (0.15, 0.52, 0.16), (0.02, 0.86, 0.15))):
        p.kugel(rr, (-2.55 + dx, 0.9, dz), M["gruen"], scale=(1, 1, 1.25))
    p.fertig("PR_pflanze", obj, 0.008, glatt=True)
    tp = Bau()
    tp.dreh([(0, 0.004), (1.25, 0.004), (1.25, 0.012), (0, 0.012)], (0, 0.25), M["teppich"], 40)
    tp.fertig("ENV_kueche_teppich", env)
    la = Bau()  # Haengelampe ueber dem Tisch
    la.quader((0.012, 0.012, 0.75), (0, 0.42, 2.75), M["tusche"])
    la.dreh([(0.03, 2.38), (0.22, 2.20), (0.23, 2.19), (0.04, 2.40)], (0, 0.42), M["gelb"], 24)
    la.kugel(0.05, (0, 0.42, 2.24), M["birne"])
    lampe = la.fertig("ENV_kueche_lampe", env, 0.007)
    lampe["studio_kein_schatten"] = True
    lampe.visible_shadow = False
    ld = bpy.data.lights.new("LGT_lampe", "POINT")
    ld.color, ld.energy, ld.shadow_soft_size = (1.0, 0.82, 0.55), 22.0, 0.12
    lo = bpy.data.objects.new("LGT_lampe", ld)
    bpy.data.collections["COL_licht"].objects.link(lo)
    lo.location = (0, 0.20, 1.95)
    return {"wand": wand, "tisch": tisch, "teller": (0.24, 0.25, 0.77)}
