"""Materialbibliothek.

Zwei Familien:
1. FIGUREN (Toon): flache Grundfarbe + ein steuerbarer Anteil echter Beleuchtung.
   Die Mischung kommt global aus Szenen-Eigenschaften (siehe set_character_light),
   damit alle Figuren in einer Einstellung gleich reagieren (Tag/Nacht).
2. UMGEBUNG (stilisiertes PBR): prozedurale Materialien ohne Bilddateien,
   damit die Bibliothek ohne Downloads funktioniert.

Alle Materialien funktionieren in EEVEE und Cycles.
"""
import bpy

from . import config
from .util import hex_rgba, name

# Szenen-Eigenschaften, die die Toon-Materialien lesen (Attribute-Node, Typ VIEW_LAYER)
P_LIT = "studio_beleuchtung"     # 0 = komplett flach, 1 = komplett beleuchtet
P_TINT = "studio_tint"           # Farbstich der Flachfarbe (z.B. Nacht-Blau)
P_TINT_AMT = "studio_tint_staerke"
P_DARK = "studio_dunkel"         # Abdunkeln der Flachfarbe (Nacht)
P_BOOST = "studio_hell_plus"     # Aufhellen der Flachfarbe (gleicht Tonemapping/Diffus-Anteil aus)


def _in(node, sock_name):
    """Eingang nach Name – bei Mix-Nodes gibt es Namen mehrfach, nur der aktive zählt."""
    for s in node.inputs:
        if s.name == sock_name and getattr(s, "enabled", True):
            return s
    return node.inputs[sock_name]


def _o(node, sock_name):
    for s in node.outputs:
        if s.name == sock_name and getattr(s, "enabled", True):
            return s
    return node.outputs[sock_name]


def _new(mat_name, reuse=True):
    mat = bpy.data.materials.get(mat_name)
    if mat and reuse:
        return mat, False
    mat = bpy.data.materials.new(mat_name)
    mat.use_nodes = True
    mat.node_tree.nodes.clear()
    return mat, True


def _out(nt, shader, x=600):
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    o.location = (x, 0)
    nt.links.new(shader, o.inputs["Surface"])
    return o


def set_character_light(scene, lit=0.3, tint="#FFFFFF", tint_amount=0.0, dark=0.0, boost=0.15):
    """Globale Toon-Steuerung pro Szene (wird von den Lichtpresets gesetzt)."""
    scene[P_BOOST] = float(boost)
    scene[P_LIT] = float(lit)
    scene[P_TINT] = hex_rgba(tint)
    scene[P_TINT_AMT] = float(tint_amount)
    scene[P_DARK] = float(dark)


# ---------------------------------------------------------------------------------
# Toon-Gruppe: ein gemeinsamer Node-Group, alle Figurenmaterialien benutzen ihn
# ---------------------------------------------------------------------------------
def toon_group():
    gname = "NG_Studio_Toon"
    ng = bpy.data.node_groups.get(gname)
    if ng:
        return ng
    ng = bpy.data.node_groups.new(gname, "ShaderNodeTree")
    ng.interface.new_socket("Farbe", in_out="INPUT", socket_type="NodeSocketColor").default_value = (0.8, 0.8, 0.8, 1)
    ng.interface.new_socket("Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    N, L = ng.nodes, ng.links
    gi = N.new("NodeGroupInput"); gi.location = (-900, 0)
    go = N.new("NodeGroupOutput"); go.location = (700, 0)

    def attr(prop, y):
        a = N.new("ShaderNodeAttribute"); a.attribute_type = "VIEW_LAYER"; a.attribute_name = prop
        a.location = (-900, y); return a
    a_lit, a_tint, a_amt, a_dark = attr(P_LIT, -250), attr(P_TINT, -420), attr(P_TINT_AMT, -590), attr(P_DARK, -760)
    a_boost = attr(P_BOOST, -930)

    # Flachfarbe = Farbe * mix(weiß, Tint, Stärke) * (1 - Dunkel)
    tint = N.new("ShaderNodeMix"); tint.data_type = "RGBA"; tint.location = (-600, -400)
    _in(tint, "A").default_value = (1, 1, 1, 1)
    L.new(a_amt.outputs["Fac"], _in(tint, "Factor")); L.new(a_tint.outputs["Color"], _in(tint, "B"))
    mul = N.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.location = (-350, -150)
    _in(mul, "Factor").default_value = 1.0
    L.new(gi.outputs["Farbe"], _in(mul, "A")); L.new(_o(tint, "Result"), _in(mul, "B"))
    inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0; inv.location = (-600, -700)
    L.new(a_dark.outputs["Fac"], inv.inputs[1])
    plus = N.new("ShaderNodeMath"); plus.operation = "ADD"; plus.inputs[0].default_value = 1.0; plus.location = (-600, -900)
    L.new(a_boost.outputs["Fac"], plus.inputs[1])
    strength = N.new("ShaderNodeMath"); strength.operation = "MULTIPLY"; strength.location = (-350, -800)
    L.new(inv.outputs["Value"], strength.inputs[0]); L.new(plus.outputs["Value"], strength.inputs[1])
    emis = N.new("ShaderNodeEmission"); emis.location = (-100, -100)
    L.new(_o(mul, "Result"), emis.inputs["Color"]); L.new(strength.outputs["Value"], emis.inputs["Strength"])
    # beleuchteter Anteil
    diff = N.new("ShaderNodeBsdfDiffuse"); diff.location = (-100, 150)
    L.new(gi.outputs["Farbe"], diff.inputs["Color"])
    mix = N.new("ShaderNodeMixShader"); mix.location = (300, 0)
    L.new(a_lit.outputs["Fac"], mix.inputs["Fac"])
    L.new(emis.outputs["Emission"], mix.inputs[1]); L.new(diff.outputs["BSDF"], mix.inputs[2])
    L.new(mix.outputs["Shader"], go.inputs["Shader"])
    return ng


def toon(label, color_hex, reuse=True):
    """Figurenmaterial: MAT_Toon_<label>."""
    mat, fresh = _new(name("material", "Toon", label), reuse)
    if not fresh:
        return mat
    nt = mat.node_tree
    g = nt.nodes.new("ShaderNodeGroup"); g.node_tree = toon_group(); g.location = (300, 0)
    g.inputs["Farbe"].default_value = hex_rgba(color_hex)
    _out(nt, g.outputs["Shader"])
    mat.diffuse_color = hex_rgba(color_hex)          # Viewport-Farbe = QA-Referenz
    mat["studio_farbe"] = color_hex
    return mat


def outline(color_hex=config.COLOR_LINE):
    """Konturmaterial für den Inverted-Hull-Trick (vorne transparent, hinten Linienfarbe)."""
    mat, fresh = _new(name("material", "Kontur"))
    if not fresh:
        return mat
    nt = mat.node_tree; N, L = nt.nodes, nt.links
    geo = N.new("ShaderNodeNewGeometry"); geo.location = (-400, 200)
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = hex_rgba(color_hex); em.location = (-200, 50)
    tr = N.new("ShaderNodeBsdfTransparent"); tr.location = (-200, -100)
    mix = N.new("ShaderNodeMixShader"); mix.location = (100, 0)
    L.new(geo.outputs["Backfacing"], mix.inputs["Fac"])
    L.new(em.outputs["Emission"], mix.inputs[1]); L.new(tr.outputs["BSDF"], mix.inputs[2])
    _out(nt, mix.outputs["Shader"], 400)
    mat.use_backface_culling = True
    mat.diffuse_color = hex_rgba(color_hex)
    return mat


def line_solid(color_hex=config.COLOR_LINE):
    """Strich-Arme/-Beine: reine Linienfarbe, unbeleuchtet."""
    mat, fresh = _new(name("material", "Linie"))
    if fresh:
        em = mat.node_tree.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = hex_rgba(color_hex)
        _out(mat.node_tree, em.outputs["Emission"])
        mat.diffuse_color = hex_rgba(color_hex)
    return mat


# ---------------------------------------------------------------------------------
# Umgebung: stilisiertes PBR
# ---------------------------------------------------------------------------------
def pbr(label, color_hex, roughness=0.6, metallic=0.0, coat=0.0, emission_hex=None, emission=0.0, alpha=1.0):
    mat, fresh = _new(name("material", label))
    if not fresh:
        return mat
    nt = mat.node_tree
    b = nt.nodes.new("ShaderNodeBsdfPrincipled"); b.location = (200, 0)
    b.inputs["Base Color"].default_value = hex_rgba(color_hex)
    b.inputs["Roughness"].default_value = roughness
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Alpha"].default_value = alpha
    if emission_hex:
        b.inputs["Emission Color"].default_value = hex_rgba(emission_hex)
        b.inputs["Emission Strength"].default_value = emission
    _out(nt, b.outputs["BSDF"])
    mat.diffuse_color = hex_rgba(color_hex)
    return mat


def procedural(label, hex_a, hex_b, kind="noise", scale=6.0, roughness=0.7, bump=0.15, metallic=0.0, mortar_hex=None):
    """Prozedurales Material ohne Bilddateien.
    kind: noise (Putz, Sand, Asphalt, Stein) | wave (Holz) | checker (Fliesen) | brick (Ziegel) | voronoi (Pflaster)"""
    mat, fresh = _new(name("material", label))
    if not fresh:
        return mat
    nt = mat.node_tree; N, L = nt.nodes, nt.links
    tc = N.new("ShaderNodeTexCoord"); tc.location = (-1000, 0)
    mp = N.new("ShaderNodeMapping"); mp.location = (-800, 0)
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    if kind == "wave":
        tex = N.new("ShaderNodeTexWave"); tex.inputs["Scale"].default_value = 2.0
        tex.inputs["Distortion"].default_value = 6.0; tex.inputs["Detail"].default_value = 3.0
        fac = tex.outputs["Fac"]
    elif kind == "checker":
        tex = N.new("ShaderNodeTexChecker"); tex.inputs["Scale"].default_value = 1.0
        tex.inputs["Color1"].default_value = hex_rgba(hex_a); tex.inputs["Color2"].default_value = hex_rgba(hex_b)
        fac = tex.outputs["Fac"]
    elif kind == "brick":
        tex = N.new("ShaderNodeTexBrick")
        tex.inputs["Color1"].default_value = hex_rgba(hex_a); tex.inputs["Color2"].default_value = hex_rgba(hex_b)
        tex.inputs["Mortar"].default_value = hex_rgba(mortar_hex or "#B9AE9C")
        tex.inputs["Scale"].default_value = 1.0
        fac = tex.outputs["Fac"]
    elif kind == "voronoi":
        tex = N.new("ShaderNodeTexVoronoi"); tex.inputs["Scale"].default_value = 1.0
        tex.feature = "DISTANCE_TO_EDGE"
        fac = tex.outputs["Distance"]
    else:
        tex = N.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value = 1.0
        tex.inputs["Detail"].default_value = 6.0; tex.inputs["Roughness"].default_value = 0.55
        fac = tex.outputs["Fac"]
    tex.location = (-600, 0)
    L.new(mp.outputs["Vector"], tex.inputs["Vector"])
    b = N.new("ShaderNodeBsdfPrincipled"); b.location = (200, 0)
    b.inputs["Roughness"].default_value = roughness; b.inputs["Metallic"].default_value = metallic
    if kind in ("checker", "brick"):
        L.new(tex.outputs["Color"], b.inputs["Base Color"])
    else:
        ramp = N.new("ShaderNodeValToRGB"); ramp.location = (-350, 0)
        ramp.color_ramp.elements[0].color = hex_rgba(hex_a); ramp.color_ramp.elements[1].color = hex_rgba(hex_b)
        if kind == "voronoi":
            ramp.color_ramp.elements[0].position = 0.02; ramp.color_ramp.elements[1].position = 0.06
        L.new(fac, ramp.inputs["Fac"]); L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    if bump > 0:
        bp = N.new("ShaderNodeBump"); bp.location = (-50, -250); bp.inputs["Strength"].default_value = bump
        L.new(fac, bp.inputs["Height"]); L.new(bp.outputs["Normal"], b.inputs["Normal"])
    _out(nt, b.outputs["BSDF"])
    mat.diffuse_color = hex_rgba(hex_a)
    return mat


def glass(label="Glas", tint_hex="#DDEEFF", roughness=0.02):
    mat, fresh = _new(name("material", label))
    if fresh:
        b = mat.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
        b.inputs["Base Color"].default_value = hex_rgba(tint_hex)
        b.inputs["Transmission Weight"].default_value = 1.0
        b.inputs["Roughness"].default_value = roughness
        b.inputs["IOR"].default_value = 1.45
        _out(mat.node_tree, b.outputs["BSDF"])
        mat.diffuse_color = hex_rgba(tint_hex, 0.3)
    return mat


def emissive(label, color_hex, strength=5.0):
    mat, fresh = _new(name("material", label))
    if fresh:
        e = mat.node_tree.nodes.new("ShaderNodeEmission")
        e.inputs["Color"].default_value = hex_rgba(color_hex); e.inputs["Strength"].default_value = strength
        _out(mat.node_tree, e.outputs["Emission"])
        mat.diffuse_color = hex_rgba(color_hex)
    return mat


# Fertige Bibliothek: Name -> Fabrik (für build_library und Automatisierung)
LIBRARY = {
    "Sand":            lambda: procedural("Sand", "#D9B98A", "#C9A574", "noise", 3.0, 0.95, 0.25),
    "Asphalt":         lambda: procedural("Asphalt", "#3A3C42", "#2A2B30", "noise", 12.0, 0.9, 0.2),
    "Gras":            lambda: procedural("Gras", "#4E8B2F", "#6BAA3A", "noise", 8.0, 0.9, 0.3),
    "Putz_Hell":       lambda: procedural("Putz_Hell", "#E8E1D3", "#D8CFBE", "noise", 4.0, 0.85, 0.08),
    "Holz_Dunkel":     lambda: procedural("Holz_Dunkel", "#5A3A22", "#3E2716", "wave", 1.5, 0.6, 0.1),
    "Holz_Hell":       lambda: procedural("Holz_Hell", "#B98A5A", "#9C6F43", "wave", 1.5, 0.55, 0.1),
    "Fliesen_Schach":  lambda: procedural("Fliesen_Schach", "#F2F2F2", "#1A1A1A", "checker", 1.0, 0.25, 0.0),
    "Ziegel_Rot":      lambda: procedural("Ziegel_Rot", "#9C3B2A", "#B24A35", "brick", 2.0, 0.8, 0.1),
    "Pflaster":        lambda: procedural("Pflaster", "#8C8478", "#6E675D", "voronoi", 3.0, 0.85, 0.2),
    "Metall_Gold":     lambda: pbr("Metall_Gold", "#E2B04A", 0.25, 1.0),
    "Metall_Stahl":    lambda: pbr("Metall_Stahl", "#9AA3AD", 0.3, 1.0),
    "Plastik_Weiss":   lambda: pbr("Plastik_Weiss", "#F4F4F2", 0.35),
    "Plastik_Schwarz": lambda: pbr("Plastik_Schwarz", "#1E1F22", 0.4),
    "Lack_Rot":        lambda: pbr("Lack_Rot", "#C8141E", 0.2, 0.0, coat=1.0),
    "Lack_Tuerkis":    lambda: pbr("Lack_Tuerkis", "#2BB5A0", 0.2, 0.0, coat=1.0),
    "Reifen":          lambda: pbr("Reifen", "#1B1B1D", 0.8),
    "Glas":            lambda: glass(),
    "Licht_Warm":      lambda: emissive("Licht_Warm", "#FFC782", 8.0),
    "Bildschirm_Blau": lambda: emissive("Bildschirm_Blau", "#5AA9FF", 2.5),
}


def get(label):
    """Material aus der Bibliothek holen (wird beim ersten Mal erzeugt)."""
    return LIBRARY[label]()
