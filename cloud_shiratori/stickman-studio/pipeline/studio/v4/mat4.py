"""Materialien Version 4. Braucht bpy.

- flach_schattiert: flaechige Farbe mit EINER gezeichneten Schattenseite (hart, leicht kuehl), berechnet aus der
  Blickrichtung der Kamera mit einem festen "Bildlicht" von rechts oben. So sieht die Schattenseite aus jedem Winkel
  gleich gezeichnet aus und haengt nicht von der Szenenbeleuchtung ab (kein Kugelglanz, kein Verlauf).
- kopf4: weisser Kopf mit einem flachen, leicht gebogenen Schattenband an der Unterkante (wie R1, R2, R6).
- maske4: Gesicht nur innerhalb des (eckigeren oder unten abgeflachten) Kopfumrisses sichtbar.
Die Lichtfarbe der Szene faerbt alles gleichmaessig ueber die Gruppe NG_figur3 (aus Version 3).
"""
import math

from ..bl_utils import hex_rgba
from ..materials import _new
from ..v3 import mat3
from ..v3.mat3 import _rechne
from .stil4 import HAUSSTIL


def schattenfarbe(color, staerke=None):
    st = HAUSSTIL["schatten"] if staerke is None else staerke
    r, g, b, a = hex_rgba(color)
    return (r * (1 - st * 1.05), g * (1 - st * 0.98), b * (1 - st * 0.80), 1.0)


def flach_schattiert(name, color, staerke=None):
    mat, nt = _new(name)
    n, l = nt.nodes, nt.links
    geo = n.new("ShaderNodeNewGeometry")
    vt = n.new("ShaderNodeVectorTransform")
    vt.vector_type, vt.convert_from, vt.convert_to = "NORMAL", "WORLD", "CAMERA"
    l.new(geo.outputs["Normal"], vt.inputs[0])
    lx, ly, lz = HAUSSTIL["licht"]
    lg = math.sqrt(lx * lx + ly * ly + lz * lz)
    dot = n.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = (lx / lg, ly / lg, lz / lg)
    l.new(vt.outputs[0], dot.inputs[0])
    kante = n.new("ShaderNodeMapRange")            # schmale weiche Kante, damit nichts flimmert
    kante.interpolation_type = "SMOOTHSTEP"
    kante.inputs["From Min"].default_value, kante.inputs["From Max"].default_value = -0.10, -0.02
    l.new(dot.outputs["Value"], kante.inputs["Value"])
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value, mix.inputs[7].default_value = schattenfarbe(color, staerke), hex_rgba(color)
    l.new(kante.outputs[0], mix.inputs[0])
    return mat3._fertig(mat, nt, mix.outputs[2], color, "flach4")


def karo(name, a, b, linie, staerke=None, skala=9.0):
    """Stoffmuster Karo (wie die Jacke in R3) mit derselben Schattenseite."""
    mat, nt = _new(name)
    n, l = nt.nodes, nt.links
    tc = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(tc.outputs["Object"], sep.inputs[0])
    streifen = []
    for achse in ("X", "Z"):
        m = _rechne(nt, "MULTIPLY", sep.outputs[achse], skala)
        fr = _rechne(nt, "FRACT", m)
        streifen.append(_rechne(nt, "LESS_THAN", fr, 0.22))
    beide = _rechne(nt, "MAXIMUM", streifen[0], streifen[1])
    mix0 = n.new("ShaderNodeMix")
    mix0.data_type = "RGBA"
    mix0.inputs[6].default_value, mix0.inputs[7].default_value = hex_rgba(a), hex_rgba(linie)
    l.new(beide, mix0.inputs[0])
    geo = n.new("ShaderNodeNewGeometry")
    vt = n.new("ShaderNodeVectorTransform")
    vt.vector_type, vt.convert_from, vt.convert_to = "NORMAL", "WORLD", "CAMERA"
    l.new(geo.outputs["Normal"], vt.inputs[0])
    lx, ly, lz = HAUSSTIL["licht"]
    lg = math.sqrt(lx * lx + ly * ly + lz * lz)
    dot = n.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = (lx / lg, ly / lg, lz / lg)
    l.new(vt.outputs[0], dot.inputs[0])
    kante = n.new("ShaderNodeMapRange")
    kante.interpolation_type = "SMOOTHSTEP"
    kante.inputs["From Min"].default_value, kante.inputs["From Max"].default_value = -0.10, -0.02
    l.new(dot.outputs["Value"], kante.inputs["Value"])
    dunkel = n.new("ShaderNodeMix")
    dunkel.data_type, dunkel.blend_type = "RGBA", "MULTIPLY"
    dunkel.inputs[0].default_value = 1.0
    l.new(mix0.outputs[2], dunkel.inputs[6])
    dunkel.inputs[7].default_value = (0.84, 0.85, 0.90, 1.0)
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    l.new(kante.outputs[0], mix.inputs[0])
    l.new(dunkel.outputs[2], mix.inputs[6])
    l.new(mix0.outputs[2], mix.inputs[7])
    return mat3._fertig(mat, nt, mix.outputs[2], a, "flach4")


def kopf4(name, color, schattenfarbe_hex, R):
    """Weisser Kopf, unten ein flaches, leicht nach oben gebogenes Schattenband (etwa das untere Viertel)."""
    mat, nt = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    xr = _rechne(nt, "DIVIDE", sep.outputs["X"], R)
    grenze = _rechne(nt, "ADD", _rechne(nt, "MULTIPLY", _rechne(nt, "MULTIPLY", xr, xr), 0.20 * R), -0.60 * R)
    unten = _rechne(nt, "LESS_THAN", sep.outputs["Y"], grenze)
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value, mix.inputs[7].default_value = hex_rgba(color), hex_rgba(schattenfarbe_hex)
    nt.links.new(unten, mix.inputs[0])
    return mat3._fertig(mat, nt, mix.outputs[2], color, "kopf4")


def maske4(name, color, karte, R, eckig=2.0, unten_flach=0.0, vor=0.10, rand=0.955):
    """Gesichtsfarbe nur innerhalb des Kopfumrisses (Superellipse mit abgeflachter Unterseite, wie umriss4).
    Die Rechnung gleicht die Perspektive aus, weil das Gesicht vor der Kopfscheibe schwebt."""
    mat, nt = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.object = karte
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    cam = nt.nodes.new("ShaderNodeCameraData")
    x, y = sep.outputs["X"], sep.outputs["Y"]
    r2 = _rechne(nt, "ADD", _rechne(nt, "MULTIPLY", x, x), _rechne(nt, "MULTIPLY", y, y))
    d2 = _rechne(nt, "MULTIPLY", cam.outputs["View Distance"], cam.outputs["View Distance"])
    h = _rechne(nt, "SQRT", _rechne(nt, "MAXIMUM", _rechne(nt, "SUBTRACT", d2, r2), 0.0001))
    f = _rechne(nt, "ADD", _rechne(nt, "DIVIDE", _rechne(nt, "SUBTRACT", sep.outputs["Z"], vor), h), 1.0)
    rr = rand * R
    u = _rechne(nt, "ABSOLUTE", _rechne(nt, "DIVIDE", _rechne(nt, "MULTIPLY", x, f), rr))
    vy = _rechne(nt, "DIVIDE", _rechne(nt, "MULTIPLY", y, f), rr)
    # unten abgeflacht: negative y werden gestreckt, bevor die Form geprueft wird
    unten = _rechne(nt, "LESS_THAN", vy, 0.0)
    streck = _rechne(nt, "ADD", _rechne(nt, "MULTIPLY", unten, 1.0 / max(0.05, 1.0 - unten_flach) - 1.0), 1.0)
    v = _rechne(nt, "ABSOLUTE", _rechne(nt, "MULTIPLY", vy, streck))
    summe = _rechne(nt, "ADD", _rechne(nt, "POWER", u, eckig), _rechne(nt, "POWER", v, eckig))
    drin = _rechne(nt, "LESS_THAN", summe, 1.0)
    return mat3._fertig(mat, nt, hex_rgba(color), color, "gesicht4", alpha=drin)
