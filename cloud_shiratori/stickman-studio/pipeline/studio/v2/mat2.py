"""Materialien v2: flaechige, gemalt wirkende Farbe statt Kugelschattierung. Braucht bpy.

Unterschied zu v1: Der Hell-Dunkel-Verlauf haengt am BILD (unten etwas dunkler/blauer, wie mit dem Pinsel
gesetzt) und nicht an der Lichtrichtung. Echtes Licht wirkt nur noch als Schlagschatten und als Farbstich.
So sieht ein Kopf wie eine weisse Scheibe mit hellblauem Rand aus und nicht wie eine beleuchtete Kugel."""
import bpy

from ..bl_utils import hex_rgba
from ..materials import _new, _socket


def gruppe():
    name = "NG_flach2"
    ng = bpy.data.node_groups.get(name)
    if ng:
        return ng
    ng = bpy.data.node_groups.new(name, "ShaderNodeTree")
    it = ng.interface
    _socket(it, "Grundfarbe", "NodeSocketColor", (1, 1, 1, 1))
    _socket(it, "Schattenfarbe", "NodeSocketColor", (0.75, 0.8, 0.95, 1))
    _socket(it, "Verlaufsfarbe", "NodeSocketColor", (0.8, 0.86, 1, 1))
    _socket(it, "Verlauf", "NodeSocketFloat", 0.5)
    _socket(it, "Schwelle", "NodeSocketFloat", 0.10)
    _socket(it, "Weichheit", "NodeSocketFloat", 0.05)
    _socket(it, "Lichtfarbe_Anteil", "NodeSocketFloat", 0.18)
    _socket(it, "Shader", "NodeSocketShader", out=True)
    n, l = ng.nodes, ng.links
    gi, go = n.new("NodeGroupInput"), n.new("NodeGroupOutput")
    diff = n.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Color"].default_value = (1, 1, 1, 1)
    s2r, bw = n.new("ShaderNodeShaderToRGB"), n.new("ShaderNodeRGBToBW")
    lo, hi = n.new("ShaderNodeMath"), n.new("ShaderNodeMath")
    lo.operation, hi.operation = "SUBTRACT", "ADD"
    band = n.new("ShaderNodeMapRange")
    band.interpolation_type, band.clamp = "SMOOTHSTEP", True

    def mix(blend="MIX"):
        m = n.new("ShaderNodeMix")
        m.data_type, m.blend_type = "RGBA", blend
        m.inputs[0].default_value = 1.0
        return m

    schatten, shade, grad, m1, tint, final = mix("MULTIPLY"), mix(), mix(), mix("MULTIPLY"), mix(), mix("MULTIPLY")
    geo = n.new("ShaderNodeNewGeometry")
    vt = n.new("ShaderNodeVectorTransform")
    vt.vector_type, vt.convert_from, vt.convert_to = "NORMAL", "WORLD", "CAMERA"
    sep = n.new("ShaderNodeSeparateXYZ")
    neg = n.new("ShaderNodeMath")
    neg.operation = "MULTIPLY"
    neg.inputs[1].default_value = -1.0
    vr = n.new("ShaderNodeMapRange")
    vr.interpolation_type, vr.clamp = "SMOOTHSTEP", True
    vr.inputs["From Min"].default_value, vr.inputs["From Max"].default_value = -0.02, 0.55
    gm = n.new("ShaderNodeMath")
    gm.operation = "MULTIPLY"
    lum = n.new("ShaderNodeMath")
    lum.operation = "MAXIMUM"
    lum.inputs[1].default_value = 0.03
    inv = n.new("ShaderNodeMath")
    inv.operation = "DIVIDE"
    inv.inputs[0].default_value = 1.0
    chroma = n.new("ShaderNodeVectorMath")
    chroma.operation = "SCALE"
    cap = n.new("ShaderNodeVectorMath")
    cap.operation = "MINIMUM"
    cap.inputs[1].default_value = (1.5, 1.5, 1.5)
    em = n.new("ShaderNodeEmission")
    grad.inputs[6].default_value = (1, 1, 1, 1)
    tint.inputs[6].default_value = (1, 1, 1, 1)
    l.new(diff.outputs[0], s2r.inputs[0])
    l.new(s2r.outputs["Color"], bw.inputs[0])
    l.new(gi.outputs["Schwelle"], lo.inputs[0])
    l.new(gi.outputs["Weichheit"], lo.inputs[1])
    l.new(gi.outputs["Schwelle"], hi.inputs[0])
    l.new(gi.outputs["Weichheit"], hi.inputs[1])
    l.new(bw.outputs[0], band.inputs["Value"])
    l.new(lo.outputs[0], band.inputs["From Min"])
    l.new(hi.outputs[0], band.inputs["From Max"])
    l.new(gi.outputs["Grundfarbe"], schatten.inputs[6])
    l.new(gi.outputs["Schattenfarbe"], schatten.inputs[7])
    l.new(band.outputs[0], shade.inputs[0])
    l.new(schatten.outputs[2], shade.inputs[6])
    l.new(gi.outputs["Grundfarbe"], shade.inputs[7])
    l.new(geo.outputs["Normal"], vt.inputs[0])
    l.new(vt.outputs[0], sep.inputs[0])
    l.new(sep.outputs["Y"], neg.inputs[0])
    l.new(neg.outputs[0], vr.inputs["Value"])
    l.new(vr.outputs[0], gm.inputs[0])
    l.new(gi.outputs["Verlauf"], gm.inputs[1])
    l.new(gm.outputs[0], grad.inputs[0])
    l.new(gi.outputs["Verlaufsfarbe"], grad.inputs[7])
    l.new(shade.outputs[2], m1.inputs[6])
    l.new(grad.outputs[2], m1.inputs[7])
    l.new(bw.outputs[0], lum.inputs[0])
    l.new(lum.outputs[0], inv.inputs[1])
    l.new(s2r.outputs["Color"], chroma.inputs[0])
    l.new(inv.outputs[0], chroma.inputs["Scale"])
    l.new(chroma.outputs[0], cap.inputs[0])
    l.new(gi.outputs["Lichtfarbe_Anteil"], tint.inputs[0])
    l.new(cap.outputs[0], tint.inputs[7])
    l.new(m1.outputs[2], final.inputs[6])
    l.new(tint.outputs[2], final.inputs[7])
    l.new(final.outputs[2], em.inputs["Color"])
    l.new(em.outputs[0], go.inputs["Shader"])
    return ng


def flach(name, color, haut=False, verlauf=0.5):
    """Haut: weiss mit hellblauem unteren Rand. Stoff: Farbe mit etwas dunklerem unteren Rand."""
    mat, nt = _new(name)
    g = nt.nodes.new("ShaderNodeGroup")
    g.node_tree = gruppe()
    g.inputs["Grundfarbe"].default_value = hex_rgba(color)
    g.inputs["Verlaufsfarbe"].default_value = hex_rgba("#CFDDF6" if haut else "#B4AECB")
    g.inputs["Verlauf"].default_value = verlauf if haut else 0.75
    g.inputs["Schwelle"].default_value = 0.10 if haut else 0.20
    g.inputs["Weichheit"].default_value = 0.05 if haut else 0.10
    g.inputs["Schattenfarbe"].default_value = hex_rgba("#D7DEF2" if haut else "#B9C3E6")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(g.outputs[0], out.inputs["Surface"])
    mat.diffuse_color = hex_rgba(color)
    mat["studio_typ"], mat["studio_farbe"], mat["studio_haut"] = "flach2", color.upper(), bool(haut)
    return mat


def tusche(name, color):
    mat, nt = _new(name)
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_rgba(color)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    mat.use_backface_culling = True
    mat.use_backface_culling_shadow = True
    mat.diffuse_color = hex_rgba(color)
    mat["studio_typ"], mat["studio_farbe"] = "tusche", color.upper()
    return mat


def licht_abgleichen(preset_schatten):
    """Schattenfarbe der v2-Materialien an die Lichtstimmung anpassen (nach lighting.apply aufrufen)."""
    ng = bpy.data.node_groups.get("NG_flach2")
    if not ng:
        return
    c = hex_rgba(preset_schatten)
    soft = tuple(v + (1 - v) * 0.6 for v in c[:3]) + (1.0,)
    for mat in bpy.data.materials:
        if mat.node_tree:
            for node in mat.node_tree.nodes:
                if node.bl_idname == "ShaderNodeGroup" and node.node_tree == ng:
                    node.inputs["Schattenfarbe"].default_value = soft if mat.get("studio_haut") else c
