"""leben.py - bewegte Hintergruende und Figuren-Einbindung. Braucht bpy. Alles deterministisch (feste Seeds).

zug(ob, n, v)                  Objekt gleichmaessig verschieben (Wolkenschicht, Fahrzeug im Hintergrund)
pendeln(ob, n, achse, grad)    leichtes Pendeln um den Objektursprung (Lampe, Schild)
wiegen(ob, n, grad)            Wiegen im Wind (Palmen, Aeste, Vorhang) - Ursprung vorher unten setzen: ursprung_unten(ob)
rauch(ort, n, ...)             aufsteigende Rauch-/Dampfballen, wachsen und loesen sich auf
flocken(n, mitte, groesse,...) Staub, Schnee, Funken in mehreren Tiefenebenen
voegel(n, start, weg, anzahl)  kleine Vogelschar mit Fluegelschlag
kontaktschatten(ctx)           weiche Bodenschatten unter allen stehenden/sitzenden Figuren (kein 'Aufkleber'-Eindruck)

Regel: Der Hintergrund lebt, aber er ueberlagert nie die Handlung - nichts davon nach vorn vor Gesichter setzen.
"""
import math
import random

import bpy
from mathutils import Vector


def _coll(name="COL_leben"):
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    return c


def _mat(name, farbe, alpha=1.0, leuchten=0.35):
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    h = farbe.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    aus = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*lin, 1.0)
    em.inputs["Strength"].default_value = 1.0
    if alpha >= 1.0:
        nt.links.new(em.outputs[0], aus.inputs["Surface"])
    else:
        mat.surface_render_method = "BLENDED"
        mix = nt.nodes.new("ShaderNodeMixShader")
        durch = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix.inputs[0].default_value = alpha
        nt.links.new(durch.outputs[0], mix.inputs[1])
        nt.links.new(em.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], aus.inputs["Surface"])
    return mat


def _netz(name, verts, faces, mat, coll=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    (coll or _coll()).objects.link(ob)
    ob.visible_shadow = False
    return ob


def _kugel(seg=12, ringe=8):
    v, f = [(0, 0, 1.0)], []
    for r in range(1, ringe):
        a = math.pi * r / ringe
        for s in range(seg):
            b = 2 * math.pi * s / seg
            v.append((math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a)))
    v.append((0, 0, -1.0))
    for s in range(seg):
        f.append((0, 1 + s, 1 + (s + 1) % seg))
    for r in range(ringe - 2):
        for s in range(seg):
            a, b = 1 + r * seg + s, 1 + r * seg + (s + 1) % seg
            f.append((a, a + seg, b + seg, b))
    letzte = len(v) - 1
    for s in range(seg):
        f.append((1 + (ringe - 2) * seg + (s + 1) % seg, 1 + (ringe - 2) * seg + s, letzte))
    return v, f


def zug(ob, n, v, ab=1):
    """v: Verschiebung je Bild (x, y, z)."""
    p0 = ob.location.copy()
    for f in (ab, n):
        ob.location = p0 + Vector(v) * (f - ab)
        ob.keyframe_insert("location", frame=f)
    _linear(ob)


def _linear(ob):
    from ..bl_utils import fcurves_of
    for fc in fcurves_of(ob):
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
        fc.update()


def pendeln(ob, n, achse=1, grad=2.5, periode=60, phase=0.0, schritt=3):
    r0 = ob.rotation_euler.copy()
    for f in range(1, n + schritt, schritt):
        r = r0.copy()
        r[achse] += math.radians(grad) * math.sin(2 * math.pi * f / periode + phase)
        ob.rotation_euler = r
        ob.keyframe_insert("rotation_euler", frame=min(f, n))


def ursprung_unten(ob):
    """Ursprung auf die Unterkante legen, damit wiegen() das Objekt am Fuss festhaelt."""
    from mathutils import Matrix
    ecken = [Vector(c) for c in ob.bound_box]
    m = Vector((sum(c.x for c in ecken) / 8, sum(c.y for c in ecken) / 8, min(c.z for c in ecken)))
    ob.data.transform(Matrix.Translation(-m))
    ob.location += m


def wiegen(ob, n, grad=1.5, periode=75, phase=0.0):
    pendeln(ob, n, achse=1, grad=grad, periode=periode, phase=phase)


def rauch(ort, n, name="FX_rauch", farbe="#9AA0A8", ballen=8, hoehe=1.6, radius=0.12, wind=(0.25, 0.0, 0.0),
          dauer=55, alpha=0.5, seed=1, ab=1):
    rnd = random.Random(seed)
    v, f = _kugel()
    mat = _mat(f"MAT_{name}", farbe, alpha)
    obs = []
    for k in range(ballen):
        ob = _netz(f"{name}_{k}", v, f, mat)
        start = rnd.uniform(0, dauer)
        dx, dy = rnd.uniform(-0.5, 0.5) * radius, rnd.uniform(-0.5, 0.5) * radius
        for bild in range(1, n + 1, 3):
            t = ((bild - ab + start) % dauer) / dauer
            ob.location = Vector(ort) + Vector((dx, dy, hoehe * t)) + Vector(wind) * t * t
            s = radius * (0.35 + 1.5 * t) * min(1.0, t * 6) * max(0.0, 1.0 - max(0.0, t - 0.7) / 0.3)
            ob.scale = (s, s, s * 0.85)
            if bild < ab:
                ob.scale = (0, 0, 0)
            ob.keyframe_insert("location", frame=bild)
            ob.keyframe_insert("scale", frame=bild)
        obs.append(ob)
    return obs


def flocken(n, mitte, groesse, anzahl=140, farbe="#FFFFFF", radius=0.012, fall=(0.05, 0.0, -0.5), schwanken=0.06,
            name="FX_flocken", seed=3, alpha=0.9):
    """Teilchen in einem Quader (mitte, groesse), fallen mit 'fall' (m/s) und beginnen oben wieder."""
    rnd = random.Random(seed)
    v, f = _kugel(6, 4)
    mat = _mat(f"MAT_{name}", farbe, alpha)
    m, g = Vector(mitte), Vector(groesse)
    obs = []
    for k in range(anzahl):
        ob = _netz(f"{name}_{k}", v, f, mat)
        p0 = Vector((rnd.uniform(-0.5, 0.5) * g.x, rnd.uniform(-0.5, 0.5) * g.y, rnd.uniform(-0.5, 0.5) * g.z))
        s = radius * rnd.uniform(0.6, 1.5)
        ob.scale = (s, s, s)
        ph = rnd.uniform(0, 6.28)
        letzte = None
        for bild in range(1, n + 1, 3):
            t = bild / 30.0
            p = p0 + Vector(fall) * t
            p.z = ((p.z + g.z / 2) % g.z) - g.z / 2
            p.x = ((p.x + g.x / 2) % g.x) - g.x / 2
            p.x += math.sin(t * 2.0 + ph) * schwanken
            sprung = letzte is not None and (abs(p.z - letzte.z) > g.z / 2 or abs(p.x - letzte.x) > g.x / 2)
            ob.location = m + p
            ob.keyframe_insert("location", frame=bild)
            ob.scale = (0, 0, 0) if sprung else (s, s, s)
            ob.keyframe_insert("scale", frame=bild)
            letzte = p
        obs.append(ob)
    return obs


def voegel(n, start, weg, anzahl=5, spannweite=0.7, farbe="#2A2A33", name="FX_vogel", seed=5):
    """Vogelschar: startet bei 'start', legt in der Einstellung 'weg' zurueck."""
    rnd = random.Random(seed)
    mat = _mat(f"MAT_{name}", farbe)
    obs = []
    s = spannweite / 2
    for k in range(anzahl):
        ob = _netz(f"{name}_{k}", [(0, 0, 0), (-s, -0.08, 0.0), (-s * 0.45, 0.02, 0.05), (s, -0.08, 0.0), (s * 0.45, 0.02, 0.05)],
                   [(0, 2, 1), (0, 3, 4)], mat)
        off = Vector((rnd.uniform(-2, 2), rnd.uniform(-1.5, 1.5), rnd.uniform(-0.7, 0.7))) * spannweite
        ph = rnd.uniform(0, 6.28)
        for bild in range(1, n + 1, 2):
            t = (bild - 1) / max(1, n - 1)
            ob.location = Vector(start) + off + Vector(weg) * t
            ob.keyframe_insert("location", frame=bild)
            ob.scale = (1.0, 1.0, 1.0 + 4.0 * math.sin(bild * 0.55 + ph))
            ob.keyframe_insert("scale", frame=bild)
        obs.append(ob)
    return obs


def kontaktschatten(ctx, radius=0.30, staerke=0.34, boden=0.007, max_hoehe=0.25):
    """Weicher Schatten unter jeder Figur, die auf dem Boden steht (rig.location.z <= max_hoehe, kein Elternobjekt).
    Der Schatten folgt dem Becken Bild fuer Bild und verschwindet mit der Figur."""
    sc = ctx.scene
    ringe, seg = 5, 28
    verts, faces = [(0.0, 0.0, 0.0)], []
    for r in range(1, ringe + 1):
        for s in range(seg):
            a = 2 * math.pi * s / seg
            verts.append((math.cos(a) * r / ringe, math.sin(a) * r / ringe, 0.0))
    for s in range(seg):
        faces.append((0, 1 + s, 1 + (s + 1) % seg))
    for r in range(ringe - 1):
        for s in range(seg):
            a, b = 1 + r * seg + s, 1 + r * seg + (s + 1) % seg
            faces.append((a, a + seg, b + seg, b))
    angelegt = []
    ziele = {cid: fig["rig"] for cid, fig in ctx.figs.items()
             if fig["rig"].parent is None and -0.05 <= fig["rig"].location.z <= max_hoehe}
    if not ziele:
        return angelegt
    for cid, rig in ziele.items():
        ob = _netz(f"FX_schatten_{cid}", verts, faces, _mat("MAT_cine_schatten", "#1A120C", 0.999, 0.0))
        mat = bpy.data.materials.get("MAT_cine_schatten_weich")
        if mat is None:
            mat = bpy.data.materials.new("MAT_cine_schatten_weich")
            mat.use_nodes = True
            mat.surface_render_method = "BLENDED"
            nt = mat.node_tree
            nt.nodes.clear()
            aus = nt.nodes.new("ShaderNodeOutputMaterial")
            mix = nt.nodes.new("ShaderNodeMixShader")
            durch = nt.nodes.new("ShaderNodeBsdfTransparent")
            em = nt.nodes.new("ShaderNodeEmission")
            em.inputs["Color"].default_value = (0.012, 0.008, 0.006, 1.0)
            att = nt.nodes.new("ShaderNodeAttribute")
            att.attribute_name = "dichte"
            mul = nt.nodes.new("ShaderNodeMath")
            mul.operation = "MULTIPLY"
            mul.inputs[1].default_value = staerke
            nt.links.new(att.outputs["Fac"], mul.inputs[0])
            nt.links.new(mul.outputs[0], mix.inputs[0])
            nt.links.new(durch.outputs[0], mix.inputs[1])
            nt.links.new(em.outputs[0], mix.inputs[2])
            nt.links.new(mix.outputs[0], aus.inputs["Surface"])
        ob.data.materials[0] = mat
        a = ob.data.attributes.new("dichte", "FLOAT", "POINT")
        for i, v in enumerate(verts):
            r = math.hypot(v[0], v[1])
            a.data[i].value = max(0.0, 1.0 - r) ** 1.3
        angelegt.append((cid, rig, ob))
    for bild in range(1, ctx.n + 1):
        sc.frame_set(bild)
        for cid, rig, ob in angelegt:
            pb = rig.pose.bones
            knochen = next((pb[k] for k in ("becken", "huefte", "wurzel", "rumpf") if k in pb), None)
            p = rig.matrix_world @ (knochen.head if knochen else Vector((0, 0, 0)))
            versteckt = float(rig.get("studio_versteckt", 0.0)) > 0.5 or rig.hide_render
            ob.location = (p.x, p.y, boden)
            s = 0.0 if versteckt else radius
            ob.scale = (s, s * 0.8, 1.0)
            ob.keyframe_insert("location", frame=bild)
            ob.keyframe_insert("scale", frame=bild)
    sc.frame_set(1)
    return [o for _, _, o in angelegt]
