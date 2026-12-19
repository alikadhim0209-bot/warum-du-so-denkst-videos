"""Materialien v3: rein flaechige Farbe. Keine Lichtberechnung auf der Figur, also kein Kugelschatten, kein Glanz.
Die Lichtstimmung der Szene faerbt die ganze Figur gleichmaessig (Toenung). Braucht bpy."""
import bpy

from ..bl_utils import hex_rgba
from ..materials import _new, _socket
from .stil3 import TOENUNG


def gruppe():
    """NG_figur3: Farbe x Toenung -> leuchtet flach. Die Toenung ist ein Wert in der Gruppe, den toenen() setzt."""
    ng = bpy.data.node_groups.get("NG_figur3")
    if ng:
        return ng
    ng = bpy.data.node_groups.new("NG_figur3", "ShaderNodeTree")
    _socket(ng.interface, "Farbe", "NodeSocketColor", (1, 1, 1, 1))
    _socket(ng.interface, "Shader", "NodeSocketShader", out=True)
    n, l = ng.nodes, ng.links
    gi, go = n.new("NodeGroupInput"), n.new("NodeGroupOutput")
    rgb = n.new("ShaderNodeRGB")
    rgb.name = "toenung"
    rgb.outputs[0].default_value = (1, 1, 1, 1)
    mul = n.new("ShaderNodeMix")
    mul.data_type, mul.blend_type = "RGBA", "MULTIPLY"
    mul.inputs[0].default_value = 1.0
    em = n.new("ShaderNodeEmission")
    l.new(gi.outputs["Farbe"], mul.inputs[6])
    l.new(rgb.outputs[0], mul.inputs[7])
    l.new(mul.outputs[2], em.inputs["Color"])
    l.new(em.outputs[0], go.inputs["Shader"])
    return ng


def toenen(lichtstimmung):
    r, g, b = TOENUNG.get(lichtstimmung, (1, 1, 1))
    gruppe().nodes["toenung"].outputs[0].default_value = (r, g, b, 1)


def _rechne(nt, op, a, b=None):
    m = nt.nodes.new("ShaderNodeMath")
    m.operation = op
    for i, w in enumerate((a, b)):
        if w is None:
            continue
        if isinstance(w, (int, float)):
            m.inputs[i].default_value = w
        else:
            nt.links.new(w, m.inputs[i])
    return m.outputs[0]


def _fertig(mat, nt, farbe_out, color, typ, alpha=None, culling=False):
    g = nt.nodes.new("ShaderNodeGroup")
    g.node_tree = gruppe()
    if isinstance(farbe_out, tuple):
        g.inputs["Farbe"].default_value = farbe_out
    else:
        nt.links.new(farbe_out, g.inputs["Farbe"])
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    if alpha is None:
        nt.links.new(g.outputs[0], out.inputs["Surface"])
    else:
        tr, mix = nt.nodes.new("ShaderNodeBsdfTransparent"), nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(alpha, mix.inputs[0])
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(g.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs["Surface"])
    mat.use_backface_culling = culling
    mat.use_backface_culling_shadow = culling
    mat.diffuse_color = hex_rgba(color)
    mat["studio_typ"], mat["studio_farbe"] = typ, color.upper()
    return mat


def flach(name, color):
    mat, nt = _new(name)
    return _fertig(mat, nt, hex_rgba(color), color, "flach3")


def huelle(name, color):
    """Tusche fuer Konturhuellen an 3D-Teilen (Rumpf, Huete, Haare): nur von innen sichtbar."""
    mat, nt = _new(name)
    return _fertig(mat, nt, hex_rgba(color), color, "tusche", culling=True)


def kopf(name, color, modus, schattenfarbe, R, sichel=(0.050, 0.062, 0.972)):
    """Kopfflaeche: einfarbig, dazu hoechstens EINE flaechige Schattenform (schmale Sichel unten links)."""
    mat, nt = _new(name)
    if modus == "kein":
        return _fertig(mat, nt, hex_rgba(color), color, "kopf3")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sub = nt.nodes.new("ShaderNodeVectorMath")
    sub.operation = "SUBTRACT"
    sub.inputs[1].default_value = (sichel[0] * R, sichel[1] * R, 0.0)
    ln = nt.nodes.new("ShaderNodeVectorMath")
    ln.operation = "LENGTH"
    nt.links.new(tc.outputs["Object"], sub.inputs[0])
    nt.links.new(sub.outputs[0], ln.inputs[0])
    cmp = _rechne(nt, "GREATER_THAN", ln.outputs["Value"], sichel[2] * R)
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value, mix.inputs[7].default_value = hex_rgba(color), hex_rgba(schattenfarbe)
    nt.links.new(cmp, mix.inputs[0])
    return _fertig(mat, nt, mix.outputs[2], color, "kopf3")


def maske(name, color, karte, grenze, vor=0.0):
    """Gesichtsfarbe, die nur INNERHALB des Kopfumrisses sichtbar ist. So verschwindet das Gesicht am Kopfrand
    sauber, wenn die Figur sich wegdreht (wie in den Referenzen). karte = die zur Kamera gedrehte Kopfscheibe.
    Die Zeichnung schwebt etwas vor der Scheibe; die Rechnung gleicht die Perspektive aus."""
    mat, nt = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.object = karte
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    cam = nt.nodes.new("ShaderNodeCameraData")
    r2 = _rechne(nt, "ADD", _rechne(nt, "MULTIPLY", sep.outputs["X"], sep.outputs["X"]),
                 _rechne(nt, "MULTIPLY", sep.outputs["Y"], sep.outputs["Y"]))
    d2 = _rechne(nt, "MULTIPLY", cam.outputs["View Distance"], cam.outputs["View Distance"])
    h = _rechne(nt, "SQRT", _rechne(nt, "MAXIMUM", _rechne(nt, "SUBTRACT", d2, r2), 0.0001))
    f = _rechne(nt, "ADD", _rechne(nt, "DIVIDE", _rechne(nt, "SUBTRACT", sep.outputs["Z"], vor), h), 1.0)
    rr = _rechne(nt, "MULTIPLY", _rechne(nt, "SQRT", r2), f)
    cmp = _rechne(nt, "LESS_THAN", rr, grenze)
    return _fertig(mat, nt, hex_rgba(color), color, "gesicht3", alpha=cmp)
