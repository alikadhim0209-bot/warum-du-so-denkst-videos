"""Eigenbewegung der Kulisse – das, was sich in einer Einstellung "von allein" bewegt.

Die Referenzen haben je Szene 3–6 solcher Bewegungen (Wedeln, Flackern, Partikel, Rauch); ohne sie wirkt ein Bild wie ein Standfoto
(Messwert "Helligkeitsleben", siehe docs/07_lueckenanalyse.md). Alle Bausteine laufen endlos und kosten beim Rendern nichts.

    welle(obj, ...)      wandernde Welle durch ein flaches Teil (Kornfeld, Gras, Vorhang)
    treibe(obj, ...)     Teilchen ziehen gleichmaessig und nahtlos wiederholt (Schnee faellt, Staub steigt)
    pendle(obj, ...)     sanftes Hin und Her eines Objekts (Nebelband, lose Feder)
    flackere(lampe, ...) unruhiges Licht (Feuer, Kerze, Fernseher)
"""
import math
import bpy


def welle(obj, ausschlag=0.03, wellenlaenge=2.4, periode=70, ab_hoehe=0.0, hoehe=1.0, phase=0.0):
    """Wiegt ein flaches Teil in einer Welle, die seitlich durchs Bild wandert. Unten (ab_hoehe) steht es fest, nach oben wird der Ausschlag groesser.

    Technik: zwei Formschluessel im Abstand einer Viertelwelle; ihre Staerken laufen als Sinus und Kosinus – zusammen ergibt das eine laufende Welle.
    """
    if obj.data.shape_keys is None:
        obj.shape_key_add(name="Basis")
    obj.data.shape_keys.name = obj.name + "_Form"          # danach benennt Blender die Animationsdaten passend zum Namenssystem
    k = 2 * math.pi / wellenlaenge
    bloecke = []
    for name, versatz in (("Welle_A", 0.0), ("Welle_B", math.pi / 2)):
        kb = obj.shape_key_add(name=name)
        kb.slider_min, kb.slider_max = -1.0, 1.0
        for i, v in enumerate(obj.data.vertices):
            g = max(0.0, min(1.0, (v.co.z - ab_hoehe) / max(1e-6, hoehe))) ** 2
            kb.data[i].co.x = v.co.x + ausschlag * g * math.sin(k * (v.co.x + obj.location.x) + phase + versatz)
        bloecke.append(kb)
    for j, kb in enumerate(bloecke):
        for i in range(9):
            kb.value = math.sin(2 * math.pi * i / 8 + j * math.pi / 2)
            kb.keyframe_insert("value", frame=1 + periode * i / 8)
    for fc in _kurven(obj.data.shape_keys):
        fc.modifiers.new("CYCLES")
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = kp.handle_right_type = "AUTO"
        fc.update()
    return obj


def treibe(obj, meter_pro_s=-0.6, hoehe=6.0, schwanken=0.0, schwank_periode=90, fps=30):
    """Laesst ein Teilchenfeld senkrecht ziehen (negativ = faellt) und wiederholt es nahtlos: eine Kopie haengt genau eine Feldhoehe darueber/darunter."""
    kopie = obj.copy()                                      # teilt sich die Geometrie mit dem Original
    kopie.name = obj.name + "_Folge"
    for c in obj.users_collection:
        c.objects.link(kopie)
    kopie["schwebt_erlaubt"] = True
    richtung = -1.0 if meter_pro_s < 0 else 1.0
    periode = abs(hoehe / meter_pro_s) * fps
    for o, start in ((obj, 0.0), (kopie, -richtung * hoehe)):
        z0 = o.location.z
        for f, z in ((1, z0 + start), (1 + periode, z0 + start + richtung * hoehe)):
            o.location.z = z
            o.keyframe_insert("location", index=2, frame=f)
        o.location.z = z0 + start
        if schwanken:
            o.keyframe_insert("location", index=0, frame=1)
        for fc in _kurven(o):
            if fc.data_path == "location" and fc.array_index == 2:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
                fc.modifiers.new("CYCLES")
            elif fc.data_path == "location" and fc.array_index == 0 and schwanken:
                m = fc.modifiers.new("FNGENERATOR")
                m.function_type, m.use_additive = "SIN", True
                m.amplitude, m.phase_multiplier = schwanken, 2 * math.pi / schwank_periode
            fc.update()
    return kopie


def pendle(obj, dx=0.5, dz=0.0, periode=240, phase=0.0):
    """Sanftes Hin und Her um die Ausgangslage (Meter)."""
    for i, a in ((0, dx), (2, dz)):
        if not a:
            continue
        obj.keyframe_insert("location", index=i, frame=1)
        for fc in _kurven(obj):
            if fc.data_path == "location" and fc.array_index == i and not fc.modifiers:
                m = fc.modifiers.new("FNGENERATOR")
                m.function_type, m.use_additive = "SIN", True
                m.amplitude, m.phase_multiplier, m.phase_offset = a, 2 * math.pi / periode, phase
                fc.update()
    return obj


def flackere(lampe, staerke=0.2, tempo=1.0, seed=0.0):
    """Unruhiges Licht: Rauschen auf der Helligkeit einer Lampe. staerke = Anteil der Grundhelligkeit, tempo 1 = Feuer, 3 = Fernseher."""
    daten = lampe.data
    daten.keyframe_insert("energy", frame=1)
    for fc in _kurven(daten):
        if fc.data_path == "energy" and not fc.modifiers:
            m = fc.modifiers.new("NOISE")
            m.blend_type = "ADD"
            m.strength, m.scale, m.phase, m.depth = daten.energy * staerke * 2.0, 7.0 / tempo, seed, 1
            fc.update()
    return lampe


def _kurven(block):
    ad = block.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    out = []
    for layer in act.layers:
        for strip in layer.strips:
            bag = strip.channelbag(ad.action_slot) if ad.action_slot else None
            if bag:
                out += list(bag.fcurves)
    return out
