"""Materialbibliothek: Toon-Kern, Tusche, flache und leuchtende Flaechen, Welt-Materialien. Braucht bpy.

Grundidee (aus der Referenzanalyse):
- Figuren sind flaechig gefaerbt, bekommen aber Licht: eine helle und eine Schattenstufe mit weicher Kante,
  dazu die Farbe des Szenenlichts (gelbe Lampe, blaue Nacht).
- Konturen sind fast schwarz mit Blauviolett-Stich und unabhaengig vom Licht.
"""
import bpy

from .bl_utils import hex_rgba

# Studio-Palette (sRGB-Hex). Quelle: Messung der Referenzen, siehe docs/02_style_bible.md
PALETTE = {
    "tusche": "#1A1626",
    "haut_weiss": "#FFFFFF",
    "schatten_kuehl": "#B9C3E6",
    "schatten_warm": "#E3C9B4",
    "rot": "#D8362B", "orange": "#F08A2E", "gelb": "#F2C230", "gruen": "#3FA35A", "tuerkis": "#2FB5A6",
    "blau": "#2F6FE0", "dunkelblau": "#1F2A6B", "lila": "#7A4BC4", "pink": "#E8619A", "braun": "#8A5A2B",
    "sand": "#D9B27C", "creme": "#EFE3CF", "grau": "#8C93A6", "dunkelgrau": "#3B3F52", "weiss": "#F5F3EE",
    "mund_innen": "#7A1F2B", "zunge": "#E46A7A", "zahn": "#FFFFFF",
    "himmel_oben": "#1B6FE0", "himmel_horizont": "#8FC6FF", "nacht_oben": "#0B1050", "nacht_horizont": "#2B3FB0",
    "gold_oben": "#3B4FB0", "gold_horizont": "#FFB36B",
}


def _new(name):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    return mat, nt


def _socket(iface, name, kind, default=None, out=False):
    s = iface.new_socket(name=name, in_out="OUTPUT" if out else "INPUT", socket_type=kind)
    if default is not None:
        s.default_value = default
    return s


def toon_group():
    """Node-Gruppe NG_toon_kern: zweistufiger Toon-Shader, der Schlagschatten und Lichtfarbe uebernimmt."""
    name = "NG_toon_kern"
    ng = bpy.data.node_groups.get(name)
    if ng:
        return ng
    ng = bpy.data.node_groups.new(name, "ShaderNodeTree")
    it = ng.interface
    _socket(it, "Grundfarbe", "NodeSocketColor", (1, 1, 1, 1))
    _socket(it, "Schattenfarbe", "NodeSocketColor", hex_rgba(PALETTE["schatten_kuehl"]))
    _socket(it, "Schwelle", "NodeSocketFloat", 0.30)
    _socket(it, "Weichheit", "NodeSocketFloat", 0.04)
    _socket(it, "Lichtfarbe_Anteil", "NodeSocketFloat", 0.25)
    _socket(it, "Shader", "NodeSocketShader", out=True)
    n, l = ng.nodes, ng.links
    gi, go = n.new("NodeGroupInput"), n.new("NodeGroupOutput")
    diff = n.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Color"].default_value = (1, 1, 1, 1)
    s2r = n.new("ShaderNodeShaderToRGB")
    bw = n.new("ShaderNodeRGBToBW")
    lo, hi = n.new("ShaderNodeMath"), n.new("ShaderNodeMath")
    lo.operation, hi.operation = "SUBTRACT", "ADD"
    band = n.new("ShaderNodeMapRange")
    band.interpolation_type = "SMOOTHSTEP"
    band.clamp = True
    shadow = n.new("ShaderNodeMix")  # Grundfarbe * Schattenfarbe
    shadow.data_type, shadow.blend_type = "RGBA", "MULTIPLY"
    shadow.inputs[0].default_value = 1.0
    shade = n.new("ShaderNodeMix")  # Schatten <-> Licht
    shade.data_type = "RGBA"
    lum_safe = n.new("ShaderNodeMath")
    lum_safe.operation = "MAXIMUM"
    lum_safe.inputs[1].default_value = 0.03
    inv = n.new("ShaderNodeMath")
    inv.operation = "DIVIDE"
    inv.inputs[0].default_value = 1.0
    chroma = n.new("ShaderNodeVectorMath")
    chroma.operation = "SCALE"
    cap = n.new("ShaderNodeVectorMath")
    cap.operation = "MINIMUM"
    cap.inputs[1].default_value = (1.6, 1.6, 1.6)
    tint = n.new("ShaderNodeMix")  # Weiss <-> Lichtfarbe
    tint.data_type = "RGBA"
    tint.inputs[6].default_value = (1, 1, 1, 1)
    final = n.new("ShaderNodeMix")
    final.data_type, final.blend_type = "RGBA", "MULTIPLY"
    final.inputs[0].default_value = 1.0
    em = n.new("ShaderNodeEmission")

    l.new(diff.outputs[0], s2r.inputs[0])
    l.new(s2r.outputs["Color"], bw.inputs[0])
    l.new(gi.outputs["Schwelle"], lo.inputs[0])
    l.new(gi.outputs["Weichheit"], lo.inputs[1])
    l.new(gi.outputs["Schwelle"], hi.inputs[0])
    l.new(gi.outputs["Weichheit"], hi.inputs[1])
    l.new(bw.outputs[0], band.inputs["Value"])
    l.new(lo.outputs[0], band.inputs["From Min"])
    l.new(hi.outputs[0], band.inputs["From Max"])
    l.new(gi.outputs["Grundfarbe"], shadow.inputs[6])
    l.new(gi.outputs["Schattenfarbe"], shadow.inputs[7])
    l.new(band.outputs[0], shade.inputs[0])
    l.new(shadow.outputs[2], shade.inputs[6])
    l.new(gi.outputs["Grundfarbe"], shade.inputs[7])
    l.new(bw.outputs[0], lum_safe.inputs[0])
    l.new(lum_safe.outputs[0], inv.inputs[1])
    l.new(s2r.outputs["Color"], chroma.inputs[0])
    l.new(inv.outputs[0], chroma.inputs["Scale"])
    l.new(chroma.outputs[0], cap.inputs[0])
    l.new(gi.outputs["Lichtfarbe_Anteil"], tint.inputs[0])
    l.new(cap.outputs[0], tint.inputs[7])
    l.new(shade.outputs[2], final.inputs[6])
    l.new(tint.outputs[2], final.inputs[7])
    l.new(final.outputs[2], em.inputs["Color"])
    l.new(em.outputs[0], go.inputs["Shader"])
    return ng


def toon(name, color, shadow=None, threshold=0.30, softness=0.04, light_tint=0.25):
    mat, nt = _new(name)
    g = nt.nodes.new("ShaderNodeGroup")
    g.node_tree = toon_group()
    g.inputs["Grundfarbe"].default_value = hex_rgba(color)
    g.inputs["Schattenfarbe"].default_value = hex_rgba(shadow or PALETTE["schatten_kuehl"])
    g.inputs["Schwelle"].default_value = threshold
    g.inputs["Weichheit"].default_value = softness
    g.inputs["Lichtfarbe_Anteil"].default_value = light_tint
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(g.outputs[0], out.inputs["Surface"])
    mat.diffuse_color = hex_rgba(color)
    mat["studio_typ"] = "toon"
    mat["studio_farbe"] = color.upper()
    return mat


def ink(name="MAT_tusche", color=None):
    """Kontur- und Linienfarbe. Nicht vom Licht abhaengig, Rueckseiten ausgeblendet (noetig fuer die Konturhuelle)."""
    color = color or PALETTE["tusche"]
    mat, nt = _new(name)
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_rgba(color)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    mat.use_backface_culling = True
    # Auch fuer Schatten nur Vorderseiten zaehlen: sonst wirft die Konturhuelle Schatten auf den eigenen Koerper
    mat.use_backface_culling_shadow = True
    mat.diffuse_color = hex_rgba(color)
    mat["studio_typ"] = "tusche"
    mat["studio_farbe"] = color.upper()
    return mat


def flat(name, color, strength=1.0):
    """Flache, selbstleuchtende Farbe (Schilder, Bildschirme, 2D-Effekte). strength > 1 erzeugt Gluehen."""
    mat, nt = _new(name)
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_rgba(color)
    em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    mat.diffuse_color = hex_rgba(color)
    mat["studio_typ"] = "leuchtend" if strength > 1.0 else "flach"
    mat["studio_farbe"] = color.upper()
    return mat


def surface(name, color, roughness=0.7, metallic=0.0, glow=0.10):
    """Welt-Material fuer Raeume, Objekte, Fahrzeuge: echte Lichtberechnung mit Glanz.
    'glow' ist eine kleine Eigenhelligkeit: Das Umgebungslicht der Szenen ist bewusst schwach (damit die
    Toon-Schatten der Figuren sauber bleiben); so saufen Schatten in der Welt trotzdem nicht ab."""
    mat, nt = _new(name)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = hex_rgba(color)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    for key in ("Emission Color", "Emission"):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = hex_rgba(color)
            break
    if "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Strength"].default_value = glow
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(bsdf.outputs[0], out.inputs["Surface"])
    mat.diffuse_color = hex_rgba(color)
    mat["studio_typ"] = "oberflaeche"
    mat["studio_farbe"] = color.upper()
    return mat


def build_core_library():
    """Legt die Kernmaterialien an und gibt sie als dict zurueck."""
    P = PALETTE
    mats = {
        "tusche": ink(),
        "haut_weiss": toon("MAT_haut_weiss", P["haut_weiss"]),
        "zahn": toon("MAT_zahn", P["zahn"]),
        "mund_innen": flat("MAT_mund_innen", P["mund_innen"]),
        "zunge": flat("MAT_zunge", P["zunge"]),
    }
    for key in ("rot", "orange", "gelb", "gruen", "tuerkis", "blau", "dunkelblau", "lila", "pink", "braun",
                "sand", "creme", "grau", "dunkelgrau", "weiss"):
        mats[f"stoff_{key}"] = toon(f"MAT_stoff_{key}", P[key])
        mats[f"welt_{key}"] = surface(f"MAT_welt_{key}", P[key])
    mats["lack_rot"] = surface("MAT_lack_rot", P["rot"], roughness=0.25)
    mats["metall"] = surface("MAT_metall", P["grau"], roughness=0.35, metallic=1.0)
    mats["lampe_warm"] = flat("MAT_lampe_warm", "#FFD9A0", strength=6.0)
    mats["bildschirm"] = flat("MAT_bildschirm", "#7FD4FF", strength=3.0)
    return mats
