"""portal.py - Fahrt DURCH ein Bild (Foto, Karte, Bildschirm, Fenster) in die naechste Einstellung. Braucht bpy.

Idee: Auf dem Bild in Szene A liegt eine Flaeche mit dem ERSTEN BILD von Szene B (zuerst B rendern!). Die Flaeche
leuchtet selbst (Farben bleiben exakt, View Transform 'Standard'). Faehrt die Kamera so weit heran, dass die Flaeche
das Bild genau fuellt, ist A am Ende bildgleich mit B-Anfang - der Wechsel ist unsichtbar.
Waehrend der Fahrt wird aus dem alten Foto (durchsichtig) nach und nach das 'echte' Bild (deckend).

    p = portal.flaeche(ctx.scene, bild_pfad, mitte=(0, 2.52, 1.3), hoehe=0.5)       # haengt an der Wand, schaut nach -Y
    portal.einblenden(p, f_ab, f_voll)                                              # Foto -> echte Szene
    ort, ziel, lens = portal.endlage(mitte=(0, 2.52, 1.3), hoehe=0.5, lens=40)      # letzte Station der Kamerafahrt
    kamera.fahrt(ctx, [..., (ctx.n, ort, ziel, lens)], ruhe=(True, False), schaerfe=False)
"""
import bpy
from mathutils import Vector

SENSOR = 36.0


def endlage(mitte, hoehe, lens=40.0, normale=(0.0, -1.0, 0.0), rand=0.997):
    """Kamerastandort, bei dem die 9:16-Flaeche das Hochformatbild genau fuellt (Sensor 36 mm auf der Hoehe)."""
    m, n = Vector(mitte), Vector(normale).normalized()
    d = hoehe * lens / SENSOR * rand
    return m + n * d, m.copy(), lens


def flaeche(scene, bild_pfad, mitte, hoehe, normale=(0.0, -1.0, 0.0), name="FX_portal", ton=(1.0, 1.0, 1.0)):
    """Selbstleuchtende 9:16-Flaeche mit dem Bild. Gibt das Objekt zurueck (Eigenschaft 'deckung' 0..1)."""
    w = hoehe * 9.0 / 16.0
    n = Vector(normale).normalized()
    oben = Vector((0, 0, 1))
    rechts = oben.cross(n).normalized()          # von vorn gesehen nach rechts
    m = Vector(mitte)
    v = [m - rechts * w / 2 - oben * hoehe / 2, m + rechts * w / 2 - oben * hoehe / 2,
         m + rechts * w / 2 + oben * hoehe / 2, m - rechts * w / 2 + oben * hoehe / 2]
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in v], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c
    me.update()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.surface_render_method = "BLENDED"
    nt = mat.node_tree
    nt.nodes.clear()
    aus = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    durch = nt.nodes.new("ShaderNodeBsdfTransparent")
    em = nt.nodes.new("ShaderNodeEmission")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(bild_pfad), check_existing=True)
    tex.extension = "EXTEND"
    tex.interpolation = "Linear"
    mul = nt.nodes.new("ShaderNodeVectorMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = ton
    deck = nt.nodes.new("ShaderNodeValue")
    deck.name = "deckung"
    deck.outputs[0].default_value = 1.0
    nt.links.new(tex.outputs["Color"], mul.inputs[0])
    nt.links.new(mul.outputs[0], em.inputs["Color"])
    nt.links.new(deck.outputs[0], mix.inputs[0])
    nt.links.new(durch.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], aus.inputs["Surface"])
    me.materials.append(mat)
    ob.visible_shadow = False
    return ob


def einblenden(ob, f_ab, f_voll, von=0.0, bis=1.0):
    wert = ob.data.materials[0].node_tree.nodes["deckung"].outputs[0]
    wert.default_value = von
    wert.keyframe_insert("default_value", frame=f_ab)
    wert.default_value = bis
    wert.keyframe_insert("default_value", frame=f_voll)
