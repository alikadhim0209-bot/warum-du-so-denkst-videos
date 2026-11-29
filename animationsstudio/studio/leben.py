"""Eigenbewegung der Kulisse – das, was sich in einer Einstellung "von allein" bewegt.

Die Referenzen haben je Szene 3–6 solcher Bewegungen (Wedeln, Flackern, Partikel, Rauch); ohne sie wirkt ein Bild wie ein Standfoto
(Messwert "Helligkeitsleben", siehe docs/07_lueckenanalyse.md). Alle Bausteine laufen endlos und kosten beim Rendern nichts.

    welle(obj, ...)      wandernde Welle durch ein flaches Teil (Kornfeld, Gras, Vorhang)
    treibe(obj, ...)     Teilchen ziehen gleichmaessig und nahtlos wiederholt (Schnee faellt, Staub steigt)
    pendle(obj, ...)     sanftes Hin und Her eines Objekts (Nebelband, lose Feder)
    flackere(lampe, ...) unruhiges Licht (Feuer, Kerze, Fernseher)

Auftrag 10 (Stufe lebendig="voll" der Schauplaetze) – neue Bausteine:
    ziehe(obj, ...)          gleichmaessiges Ziehen ohne Ende (Wolken, Nebelschwaden, Schatten)
    wabere(material, ...)    Schwaden eines wolkigen Materials verformen sich langsam
    boe(obj, ...)            Windboeen: Pflanzen neigen sich zeitweise, die Boee wandert ueber die Buehne
    wiege(obj, ...)          Wiegen um den Fusspunkt (Baum, Ast-Schatten) mit Boeen
    treibe_schraeg(obj, ...) Regen und Schneetreiben schraeg im Wind
    flackere_wert(...)       Flackern eines Material-Werts (Fenster, Schein, Kerze) – gleichlaufend mit einer Lampe moeglich
    fliege(obj, ...)         Flug quer durchs Bild mit Fluegelschlag und Pause (Fledermaeuse, Kraehen, Blaetter)
    steige(wolken, ...)      Rauchsaeule: Wolken steigen, wachsen, treiben ab und blenden aus
    blitz(bilder, ...)       Gewitter: Doppelblitz hellt Szenenlicht und Himmel auf
    schalte(material, ...)   Licht geht an und aus (ferne Fenster)
    verdecke(...)            bewegter Schatten: zieht eine Wolke vor Mond oder Sonne, wird deren Licht gedaempft
Jede Bewegung traegt sich in die Liste der Szene ein (Eigenschaft "studio_leben"); qa/umgebung_messen.py zaehlt sie
und prueft im gerenderten Bild, ob sie dort auch sichtbar ist.
"""
import json
import math
import bpy


def welle(obj, ausschlag=0.03, wellenlaenge=2.4, periode=70, ab_hoehe=0.0, hoehe=1.0, phase=0.0, gruppe=None):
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
    merke(gruppe or obj.name, "welle", [obj], bloecke=[obj.data.shape_keys])
    return obj


def treibe(obj, meter_pro_s=-0.6, hoehe=6.0, schwanken=0.0, schwank_periode=90, fps=30, gruppe=None):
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
    merke(gruppe or obj.name, "treibe", [obj, kopie], bloecke=[obj, kopie])
    return kopie


def pendle(obj, dx=0.5, dz=0.0, periode=240, phase=0.0, gruppe=None):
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
    merke(gruppe or obj.name, "pendle", [obj], bloecke=[obj])
    return obj


def flackere(lampe, staerke=0.2, tempo=1.0, seed=0.0, gruppe=None):
    """Unruhiges Licht: Rauschen auf der Helligkeit einer Lampe. staerke = Anteil der Grundhelligkeit, tempo 1 = Feuer, 3 = Fernseher."""
    daten = lampe.data
    daten.keyframe_insert("energy", frame=1)
    for fc in _kurven(daten):
        if fc.data_path == "energy" and not fc.modifiers:
            m = fc.modifiers.new("NOISE")
            m.blend_type = "ADD"
            m.strength, m.scale, m.phase, m.depth = daten.energy * staerke * 2.0, 7.0 / tempo, seed, 1
            fc.update()
    merke(gruppe or lampe.name, "flackere", [lampe], bloecke=[lampe.data])
    return lampe


# ------------------------------------------------------------------ Liste der Eigenbewegungen
def schluessel(block):
    """Kennung eines animierten Datenblocks: OB:Objekt, KE:Formschluessel, LA:Lampe, MA:Material (Knotenbaum), NG:Knotengruppe."""
    if isinstance(block, bpy.types.Object):
        return "OB:" + block.name
    if isinstance(block, bpy.types.Key):
        return "KE:" + block.name
    if isinstance(block, bpy.types.Light):
        return "LA:" + block.name
    if isinstance(block, bpy.types.Material):
        return "MA:" + block.name
    if isinstance(block, bpy.types.NodeTree):
        for m in bpy.data.materials:
            if m.node_tree == block:
                return "MA:" + m.name
        return "NG:" + block.name
    return "??:" + getattr(block, "name", str(block))


def merke(gruppe, art, objekte, info="", bloecke=()):
    """Traegt eine Eigenbewegung in die Liste der Szene ein. gruppe = was sich bewegt (eine Gruppe = eine unabhaengige Bewegung);
    bloecke = die Datenbloecke, deren Animation diese Bewegung ausmacht (fuer den Einzeltest: nur sie laufen, alles andere steht)."""
    sc = bpy.context.scene
    try:
        liste = json.loads(sc.get("studio_leben", "[]"))
    except (TypeError, ValueError):
        liste = []
    liste.append({"gruppe": gruppe, "art": art, "objekte": [getattr(o, "name", str(o)) for o in objekte], "info": info,
                  "bloecke": [schluessel(b) for b in bloecke if b is not None]})
    sc["studio_leben"] = json.dumps(liste, ensure_ascii=False)


def liste(szene=None):
    """Alle eingetragenen Eigenbewegungen der Szene."""
    sc = szene or bpy.context.scene
    try:
        return json.loads(sc.get("studio_leben", "[]"))
    except (TypeError, ValueError):
        return []


def _fps(fps):
    return fps or bpy.context.scene.render.fps


def _kurve(block, pfad, index=None):
    for fc in _kurven(block):
        if fc.data_path == pfad and (index is None or fc.array_index == index):
            return fc
    return None


def _linear_ewig(fc):
    for kp in fc.keyframe_points:
        kp.interpolation = "LINEAR"
    fc.extrapolation = "LINEAR"
    fc.update()


def _zyklisch(fc, interpolation="BEZIER"):
    for kp in fc.keyframe_points:
        kp.interpolation = interpolation
        if interpolation == "BEZIER":
            kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
    if not any(m.type == "CYCLES" for m in fc.modifiers):
        fc.modifiers.new("CYCLES")
    fc.update()


# ------------------------------------------------------------------ Auftrag 10: Bausteine der Stufe "voll"
def ziehe(obj, meter_pro_s=0.2, achse=0, fps=None, gruppe=None):
    """Gleichmaessiges Ziehen ohne Ende entlang einer Achse (0 = x, 2 = z): Wolken, Nebelschwaden, Wolkenschatten."""
    fps = _fps(fps)
    a = obj.location[achse]
    obj.keyframe_insert("location", index=achse, frame=1)
    obj.location[achse] = a + meter_pro_s
    obj.keyframe_insert("location", index=achse, frame=1 + fps)
    obj.location[achse] = a
    _linear_ewig(_kurve(obj, "location", achse))
    merke(gruppe or obj.name, "ziehe", [obj], f"{meter_pro_s} m/s", bloecke=[obj])
    return obj


def wabere(material, tempo=0.03, fps=None, gruppe=None, objekte=()):
    """Die Schwaden eines wolkigen Materials (material.nebel_wolkig, Knoten 'Rauschen') verformen sich langsam: tempo = W-Einheiten pro Sekunde."""
    fps = _fps(fps)
    sock = material.node_tree.nodes["Rauschen"].inputs["W"]
    w0 = sock.default_value
    sock.keyframe_insert("default_value", frame=1)
    sock.default_value = w0 + tempo
    sock.keyframe_insert("default_value", frame=1 + fps)
    sock.default_value = w0
    _linear_ewig(_kurve(material.node_tree, sock.path_from_id("default_value")))
    merke(gruppe or material.name, "wabere", list(objekte), f"{tempo} W/s", bloecke=[material])
    return material


def boe(obj, ausschlag=0.05, ab_hoehe=0.0, hoehe=1.0, staerke=1.0, dauer_s=3.0, versatz_s=0.0, seed=0.0, fps=None, gruppe=None):
    """Windboeen: das Teil neigt sich zeitweise in Windrichtung (+x), oben staerker als unten (unten steht es fest).
    Technik: Formschluessel "Boe" (Neigung); seine Staerke folgt einem langsamen Rauschen (Dauer einer Boee ~ dauer_s).
    versatz_s verschiebt das Rauschen zeitlich: x / Boeengeschwindigkeit -> die Boee laeuft sichtbar ueber die Buehne."""
    fps = _fps(fps)
    if obj.data.shape_keys is None:
        obj.shape_key_add(name="Basis", from_mix=False)
    obj.data.shape_keys.name = obj.name + "_Form"
    kb = obj.shape_key_add(name="Boe", from_mix=False)
    kb.slider_min, kb.slider_max = -1.0, 2.0
    for i, v in enumerate(obj.data.vertices):
        g = max(0.0, min(1.0, (v.co.z - ab_hoehe) / max(1e-6, hoehe))) ** 2
        kb.data[i].co.x = v.co.x + ausschlag * g
        kb.data[i].co.z = v.co.z - 0.25 * ausschlag * g * g          # der geneigte Halm wird oben etwas kuerzer
    kb.value = 0.5
    kb.keyframe_insert("value", frame=1)
    fc = _kurve(obj.data.shape_keys, kb.path_from_id("value"))
    m = fc.modifiers.new("NOISE")
    m.blend_type = "REPLACE"
    m.strength, m.scale, m.phase, m.offset, m.depth = 2.0 * staerke, dauer_s * fps, seed, versatz_s * fps, 1
    fc.update()
    merke(gruppe or obj.name, "boe", [obj], f"Boeen ~{dauer_s} s", bloecke=[obj.data.shape_keys])
    return obj


def boe_welle(obj, ausschlag=0.06, wellenlaenge=6.0, periode_s=3.0, ab_hoehe=0.0, hoehe=1.0, boe_dauer_s=4.0, seed=0.0, fps=None, gruppe=None):
    """Boeen, die ueber ein breites Teil hinweglaufen (Kornfeld): eine Neigungswelle nur in Windrichtung (+x) zieht durchs Feld,
    ein langsames Rauschen laesst die Boeen kommen und gehen (0 = Flaute, 2 = starke Boee). Drei Formschluessel:
    Boe_C (gleichmaessige Neigung) und Boe_S/Boe_K (zusammen eine laufende Welle, wie bei welle())."""
    fps = _fps(fps)
    if obj.data.shape_keys is None:
        obj.shape_key_add(name="Basis", from_mix=False)
    obj.data.shape_keys.name = obj.name + "_Form"
    k = 2 * math.pi / wellenlaenge
    bloecke = {}
    for name, f in (("Boe_C", lambda x: 0.5), ("Boe_S", lambda x: 0.5 * math.sin(k * x)), ("Boe_K", lambda x: 0.5 * math.cos(k * x))):
        kb = obj.shape_key_add(name=name, from_mix=False)
        kb.slider_min, kb.slider_max = -2.0, 2.0
        for i, v in enumerate(obj.data.vertices):
            g = max(0.0, min(1.0, (v.co.z - ab_hoehe) / max(1e-6, hoehe))) ** 2
            kb.data[i].co.x = v.co.x + ausschlag * g * f(v.co.x + obj.location.x)
        bloecke[name] = kb
    bloecke["Boe_C"].value = 1.0
    bloecke["Boe_C"].keyframe_insert("value", frame=1)
    T = periode_s * fps
    for name, phase in (("Boe_S", 0.0), ("Boe_K", math.pi / 2)):         # sin(kx - wt) = sin(kx)cos(wt) + cos(kx)cos(wt + pi/2): laeuft nach +x
        kb = bloecke[name]
        for i in range(9):
            kb.value = math.cos(2 * math.pi * i / 8 + phase)
            kb.keyframe_insert("value", frame=1 + T * i / 8)
    for name, kb in bloecke.items():
        fc = _kurve(obj.data.shape_keys, kb.path_from_id("value"))
        if name != "Boe_C":
            _zyklisch(fc)
        m = fc.modifiers.new("NOISE")                                    # gemeinsame Huellkurve: gleiche Rauschwerte fuer alle drei
        m.blend_type = "MULTIPLY"
        m.strength, m.scale, m.phase, m.depth = 2.0, boe_dauer_s * fps, seed, 1
        fc.update()
    merke(gruppe or obj.name, "boe_welle", [obj], f"Welle {wellenlaenge} m / {periode_s} s, Boeen ~{boe_dauer_s} s", bloecke=[obj.data.shape_keys])
    return obj


def boeen_treiben(obj, meter=0.25, dauer_s=3.0, seed=0.0, fps=None, gruppe=None):
    """Boeen fuer ein mit treibe() bewegtes Teilchenfeld (Schnee): beide Haelften (Original und _Folge) werden gemeinsam seitlich
    verweht – gleiches Rauschen, damit die nahtlose Wiederholung erhalten bleibt."""
    fps = _fps(fps)
    teile = [obj] + [o for o in bpy.data.objects if o.name == obj.name + "_Folge"]
    for o in teile:
        fc = _kurve(o, "location", 0)
        if fc is None:
            o.keyframe_insert("location", index=0, frame=1)
            fc = _kurve(o, "location", 0)
        m = fc.modifiers.new("NOISE")
        m.blend_type = "REPLACE"
        m.strength, m.scale, m.phase, m.depth = 2.0 * meter, dauer_s * fps, seed, 1
        fc.update()
    merke(gruppe or obj.name, "boeen_treiben", teile, f"±{meter} m", bloecke=teile)
    return teile


def wiege(obj, grad=0.8, periode_s=4.0, boe_grad=1.2, boe_dauer_s=3.0, versatz_s=0.0, seed=0.0, fps=None, gruppe=None):
    """Wiegen um den Ursprung des Objekts (Stammfuss, Astansatz): gleichmaessiges Schwingen plus Boeen-Ausschlag."""
    fps = _fps(fps)
    obj.keyframe_insert("rotation_euler", index=1, frame=1)
    fc = _kurve(obj, "rotation_euler", 1)
    if grad:
        g = fc.modifiers.new("FNGENERATOR")
        g.function_type, g.use_additive = "SIN", True
        g.amplitude, g.phase_multiplier, g.phase_offset = math.radians(grad), 2 * math.pi / (periode_s * fps), seed
    if boe_grad:
        n = fc.modifiers.new("NOISE")
        n.blend_type = "REPLACE"
        n.strength, n.scale, n.phase, n.offset, n.depth = 2 * math.radians(boe_grad), boe_dauer_s * fps, seed, versatz_s * fps, 1
    fc.update()
    merke(gruppe or obj.name, "wiege", [obj], f"±{grad}° / {periode_s} s, Boeen ±{boe_grad}°", bloecke=[obj])
    return obj


def treibe_schraeg(obj, meter_pro_s=-6.0, winkel_grad=-12.0, hoehe=9.0, schwanken=0.0, schwank_periode=90, fps=None, gruppe=None):
    """Wie treibe(), aber schraeg (Regen, Schneetreiben im Wind): das Teilchenfeld haengt an einem gekippten Traeger und zieht
    entlang dessen Achse; die nahtlose Wiederholung laeuft entlang derselben Achse. winkel_grad < 0: faellt nach rechts."""
    from . import naming
    traeger = bpy.data.objects.new(naming.name("FX", "Traeger", obj.name.split("_", 1)[-1]), None)
    for c in obj.users_collection:
        c.objects.link(traeger)
    w = math.radians(winkel_grad)
    traeger.location = (obj.location.x - 0.5 * hoehe * math.sin(w), obj.location.y, obj.location.z)
    traeger.rotation_euler = (0.0, w, 0.0)
    traeger["schwebt_erlaubt"] = True
    obj.location = (0.0, 0.0, 0.0)
    obj.parent = traeger
    kopie = treibe(obj, meter_pro_s=meter_pro_s, hoehe=hoehe, schwanken=schwanken, schwank_periode=schwank_periode, fps=_fps(fps), gruppe=gruppe or obj.name)
    return kopie


def flackere_wert(block, sock, staerke=0.2, tempo=1.0, seed=0.0, gruppe=None, objekte=(), pfad_wert="default_value", symmetrisch=False):
    """Unruhe auf einem Material-Wert (Leuchten eines Fensters, Staerke eines Scheins). Mit denselben tempo/seed wie
    flackere(lampe) flackert der Wert genau im Takt der Lampe (gleiche Rauschfunktion).
    symmetrisch=True (Auftrag 10): Grundwert x (1 +- staerke) – das Licht wird auch DUNKLER. Nur heller werdende Lichter
    verschwinden in hellen Flaechen fast ganz (die Farbdarstellung drueckt Lichter zusammen; gemessen: 1-5 Graustufen)."""
    basis = getattr(sock, pfad_wert)
    sock.keyframe_insert(pfad_wert, frame=1)
    fc = _kurve(block, sock.path_from_id(pfad_wert))
    if fc is not None and not fc.modifiers:
        m = fc.modifiers.new("NOISE")
        m.blend_type = "REPLACE" if symmetrisch else "ADD"
        m.strength, m.scale, m.phase, m.depth = basis * staerke * 2.0, 7.0 / tempo, seed, 1
        fc.update()
    merke(gruppe or getattr(block, "name", "Wert"), "flackere_wert", list(objekte), f"±{staerke}", bloecke=[block])
    return sock


def fliege(obj, x0, x1, z, dauer_s=6.0, pause_s=8.0, bogen=0.3, start_s=0.0, schlag_s=0.28, schlag_tiefe=0.35, drehen=0.0, fps=None, gruppe=None):
    """Flug quer durchs Bild, dann Pause ausserhalb des Bildes – endlos wiederholt (Fledermaeuse, Kraehen, wehende Blaetter).
    schlag_s > 0: Fluegelschlag ueber die Hoehe (Skalierung z); drehen = Umdrehungen je Flug (taumelnde Blaetter)."""
    fps = _fps(fps)
    f0, T, P = 1 + start_s * fps, dauer_s * fps, pause_s * fps
    n = 8
    for i in range(n + 1):
        u = i / n
        obj.location.x = x0 + (x1 - x0) * u
        obj.location.z = z + bogen * math.sin(2 * math.pi * u) * (1 - 0.4 * u)
        obj.keyframe_insert("location", index=0, frame=f0 + T * u)
        obj.keyframe_insert("location", index=2, frame=f0 + T * u)
        if drehen:
            obj.rotation_euler.y = 2 * math.pi * drehen * u
            obj.keyframe_insert("rotation_euler", index=1, frame=f0 + T * u)
    obj.keyframe_insert("location", index=0, frame=f0 + T + P)          # Pause rechts ausserhalb, dann Sprung nach links (unsichtbar)
    obj.keyframe_insert("location", index=2, frame=f0 + T + P)
    if drehen:
        obj.keyframe_insert("rotation_euler", index=1, frame=f0 + T + P)
    for fc in _kurven(obj):
        if fc.data_path in ("location", "rotation_euler"):
            _zyklisch(fc, "LINEAR")
    if schlag_s:
        s0 = obj.scale.z
        for k, faktor in enumerate((1.0, schlag_tiefe, 1.0)):
            obj.scale.z = s0 * faktor
            obj.keyframe_insert("scale", index=2, frame=f0 + 0.5 * schlag_s * fps * k)
        obj.scale.z = s0
        _zyklisch(_kurve(obj, "scale", 2))
    obj["schwebt_erlaubt"] = True
    merke(gruppe or obj.name, "fliege", [obj], f"alle {dauer_s + pause_s:.0f} s", bloecke=[obj])
    return obj


def steige(wolken, hoehe=2.2, drift=0.9, dauer_s=6.0, groesse=(0.35, 1.7), fps=None, gruppe=None):
    """Rauchsaeule: jede Wolke steigt vom Ursprung auf, waechst, treibt mit dem Wind (+x) ab und blendet aus (Objekt-Alpha,
    Material material.rauch). Die Wolken sind gleichmaessig ueber den Zyklus verteilt – die Saeule ist von Bild 1 an voll."""
    fps = _fps(fps)
    T = dauer_s * fps
    for k, o in enumerate(wolken):
        x0, z0 = o.location.x, o.location.z
        f0 = 1 - T * k / len(wolken)
        for u, alpha in ((0.0, 0.0), (0.12, 1.0), (0.45, 0.75), (0.8, 0.3), (1.0, 0.0)):
            o.location.x = x0 + drift * u ** 1.6
            o.location.z = z0 + hoehe * u ** 0.85
            s = groesse[0] + (groesse[1] - groesse[0]) * u
            o.scale = (s, 1.0, s)
            o.color = (1.0, 1.0, 1.0, alpha)
            f = f0 + T * u
            o.keyframe_insert("location", index=0, frame=f)
            o.keyframe_insert("location", index=2, frame=f)
            o.keyframe_insert("scale", index=0, frame=f)
            o.keyframe_insert("scale", index=2, frame=f)
            o.keyframe_insert("color", index=3, frame=f)
        for fc in _kurven(o):
            _zyklisch(fc, "BEZIER" if fc.data_path != "location" else "LINEAR")
        o["schwebt_erlaubt"] = True
    merke(gruppe or "Rauch", "steige", wolken, f"{len(wolken)} Wolken, {dauer_s} s", bloecke=wolken)
    return wolken


def blitz(bilder, staerke=1.6, himmel=None, gruppe="Gewitter"):
    """Gewitter: an jedem Bild aus `bilder` ein Doppelblitz. Hellt das Szenenlicht (NG_Szenenlicht 'Staerke') auf und, wenn
    angegeben, den Himmel (Material aus kulisse.himmel). Bilder bewusst setzen – ein Blitz ist ein Ereignis, kein Dauerflackern."""
    from . import material as _material
    ziele = [(_material.szenenlicht_gruppe(), _material.szenenlicht_gruppe().nodes["Staerke"].outputs[0], 1.0)]
    if himmel is not None:
        werte = [n for n in himmel.node_tree.nodes if n.type == "VALUE"]
        if werte:
            ziele.append((himmel.node_tree, werte[0].outputs[0], 0.8))
    for block, sock, anteil in ziele:
        basis = sock.default_value
        for f in sorted(bilder):
            for df, faktor in ((-1, 0.0), (0, 1.0), (2, 0.0), (4, 0.6), (7, 0.0)):
                sock.default_value = basis * (1.0 + anteil * staerke * faktor)
                sock.keyframe_insert("default_value", frame=f + df)
        sock.default_value = basis
        fc = _kurve(block, sock.path_from_id("default_value"))
        if fc:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
            fc.update()
    merke(gruppe, "blitz", [], f"Bilder {sorted(bilder)}", bloecke=[b for b, _, _ in ziele])


def schalte(material_wert, zeiten_s, an_wert, aus_wert=0.0, start_an=False, fps=None, gruppe=None, objekte=()):
    """Licht geht an und aus (ferne Fenster): material_wert = (block, sock); zeiten_s = Umschaltzeitpunkte in Sekunden."""
    fps = _fps(fps)
    block, sock = material_wert
    an = start_an
    sock.default_value = an_wert if an else aus_wert
    sock.keyframe_insert("default_value", frame=1)
    for t in sorted(zeiten_s):
        an = not an
        sock.default_value = an_wert if an else aus_wert
        sock.keyframe_insert("default_value", frame=1 + t * fps)
    fc = _kurve(block, sock.path_from_id("default_value"))
    if fc:
        for kp in fc.keyframe_points:
            kp.interpolation = "CONSTANT"
        fc.update()
    merke(gruppe or getattr(block, "name", "Licht"), "schalte", list(objekte), f"{len(zeiten_s)} Wechsel", bloecke=[block])


def wandere(obj, x0, x1, dauer_s=2.6, pause_s=9.0, start_s=1.0, wert=None, an=1.0, blende_s=0.35, laenge_s=150.0, fps=None, gruppe=None):
    """Auftrag 11: ein Lichtfleck (z. B. Scheinwerfer eines vorbeifahrenden Autos) wandert in dauer_s von x0 nach x1, weich ein- und
    ausgeblendet, und wiederholt das nach pause_s. wert = (block, sock) der Leuchtstaerke; ohne wert nur die Bewegung.
    Zwischen zwei Durchgaengen ist der Fleck unsichtbar und springt (unsichtbar) an den Anfang zurueck."""
    fps = _fps(fps)
    n = int(laenge_s * fps)
    t = start_s
    while 1 + t * fps < n:
        f0, f1, fb = int(1 + t * fps), int(1 + (t + dauer_s) * fps), max(1, int(blende_s * fps))
        obj.location.x = x0
        obj.keyframe_insert("location", index=0, frame=f0)
        obj.location.x = x1
        obj.keyframe_insert("location", index=0, frame=f1)
        if wert is not None:
            block, sock = wert
            for f, v in ((f0, 0.0), (f0 + fb, an), (f1 - fb, an), (f1, 0.0)):
                sock.default_value = v
                sock.keyframe_insert("default_value", frame=f)
        t += dauer_s + pause_s
    fc = _kurve(obj, "location", 0)
    if fc:
        punkte = sorted(fc.keyframe_points, key=lambda k: k.co.x)
        for a, b in zip(punkte, punkte[1:]):                          # nach dem Ende eines Durchgangs: stehen bleiben (unsichtbar)
            a.interpolation = "CONSTANT" if abs(a.co[1] - x1) < 1e-6 and abs(b.co[1] - x0) < 1e-6 else "LINEAR"
        fc.update()
    if wert is not None:
        fcw = _kurve(wert[0], wert[1].path_from_id("default_value"))
        if fcw:
            for kp in fcw.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
            fcw.update()
    merke(gruppe or obj.name, "wandere", [obj], f"{x0:+.2f} -> {x1:+.2f} m in {dauer_s} s, alle {dauer_s + pause_s:.1f} s",
          bloecke=[obj] + ([wert[0]] if wert is not None else []))
    return obj


def verdecke(wolken, licht_x, licht_r, ziele, dauer_s=150.0, daempfung=0.55, schritt=5, fps=None, gruppe=None, objekte=()):
    """Bewegter Schatten: zieht eine Wolke (Eintraege aus kulisse.wolken, mit ziehe() bewegt) vor Mond oder Sonne, wird deren
    Licht gedaempft – weich ein- und ausgeblendet. ziele = [(block, sock, pfad_wert)], z. B. Lampenenergie oder Schein-Staerke.
    Die Wolkenpositionen werden aus Startlage und Geschwindigkeit berechnet (keine Schaetzung)."""
    fps = _fps(fps)
    n = int(dauer_s * fps)
    def deckung(f):
        d = 0.0
        for w in wolken:
            x = w["x"] + w["v"] * (f - 1) / fps
            abstand = abs(x - licht_x)
            innen, aussen = max(0.0, w["halb"] - licht_r), w["halb"] + licht_r
            if abstand < aussen:
                t = 1.0 if abstand <= innen else (aussen - abstand) / max(1e-6, aussen - innen)
                d = max(d, t * t * (3 - 2 * t) * w.get("dichte", 1.0))
        return d
    werte = [deckung(f) for f in range(1, n + 1, schritt)]
    for block, sock, pfad in ziele:
        fc = _kurve(block, sock.path_from_id(pfad))
        basis = fc.keyframe_points[0].co[1] if fc is not None and len(fc.keyframe_points) else getattr(sock, pfad)   # Grundwert, nicht ein zufaellig ausgewerteter Flackerwert
        letzter = None
        for i, d in enumerate(werte):
            naechster = werte[i + 1] if i + 1 < len(werte) else d
            if letzter is not None and d == letzter and naechster == d:
                continue                                              # nur dort Schluessel, wo sich die Deckung aendert
            setattr(sock, pfad, basis * (1.0 - daempfung * d))
            sock.keyframe_insert(pfad, frame=1 + i * schritt)
            letzter = d
        setattr(sock, pfad, basis)
    merke(gruppe or "Wolkenschatten", "verdecke", [o for o in objekte if o is not None], f"Deckung max {max(werte):.2f}", bloecke=[b for b, _, _ in ziele])
    return werte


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
