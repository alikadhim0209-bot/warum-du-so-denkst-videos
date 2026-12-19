"""figur_rc.varianten - vier Aussehen-Varianten (A-D) des Baukastens, waehlbar per Parameter. Braucht bpy (nachbearbeiten() nur numpy + cv2).
Aendert KEINE bestehende Funktion: alles hier ist zusaetzlich. Beispiel (Reihenfolge einhalten):

    from studio.figur_rc import varianten as va
    scene, cam = stage.new_stage(...)                      # wie bisher
    va.licht(scene, "D", "mittag", kamera_richtung=-8)     # Licht-Preset + Variantenlicht (Randlicht)
    va.kulisse(scene, "D", "scheune")                      # Welt: gemalter Boden, Kieselsteine, Fassaden (je Variante anders)
    e = va.bauen_figur("D", figuren.EDDIE)                 # Figur; C/D: Revers/Kragen, gebogene Strichaermchen, weiche Haende
    gun = va.revolver(e, "D")                              # C/D: detaillierter Revolver (sonst der alte)
    ...                                                    # setze/mimik/hand_ziel/halte wie gewohnt
    va.anwenden(scene, "D")                                # ZULETZT: Umriss, Schattenweichheit, Farben der Toon-Materialien
    render.render_still(scene, "x.png"); va.nachbearbeiten("x.png", "x_final.png", "D")   # gemalter Verlauf, Randdunkelung, Korn

A  "Gemalt"      weicher gemalter Verlauf, Randdunkelung, duenne feine Umrisse, Pinsel-Glaettung, Kornstruktur
B  "Tusche"      dicke Tuschumrisse, flache Farben mit harter Kante, Comic-Druckraster, Kulisse flaecher
C  "Figur"       gebogene Strichaermchen mit weichen Haenden, Jacken-Revers + Kragen, detaillierter Revolver (Kulisse wie Pilot)
D  "Beste"       C-Figur + A-Malerei, leicht kraeftigere Umrisse, Randlicht, Kulisse mit Veranda/Planken/Draehten/Kieseln
"""
import math
import random

VARIANTEN = {
    "A": dict(name="Gemalt", umriss=0.55, tusche="#2B2542", weichheit=0.34, schatten=1.0, arme=False, kragen=False, revolver=False,
              kulisse="malerisch", randlicht=False,
              post=dict(malen=0.9, vignette=0.55, verlauf=0.9, korn=0.010, flaeche=0.9, poster=0, druck=0, sat=1.06)),
    "B": dict(name="Tusche", umriss=1.75, tusche="#0A0912", weichheit=0.004, schatten=0.35, arme=False, kragen=False, revolver=False,
              kulisse="flach", randlicht=False,
              post=dict(malen=0.0, vignette=0.0, verlauf=0.0, korn=0.02, flaeche=0.0, poster=9, druck=0.08, sat=1.18)),
    "C": dict(name="Figur", umriss=1.0, tusche="#1A1626", weichheit=0.05, schatten=1.0, arme=True, kragen=True, revolver=True,
              kulisse="standard", randlicht=False,
              post=dict(malen=0.0, vignette=0.12, verlauf=0.25, korn=0.0, flaeche=0.0, poster=0, druck=0, sat=1.0)),
    "D": dict(name="Beste", umriss=1.2, tusche="#1D1A33", weichheit=0.16, schatten=1.0, arme=True, kragen=True, revolver=True,
              kulisse="malerisch+", randlicht=True,
              post=dict(malen=0.8, vignette=0.45, verlauf=0.85, korn=0.007, flaeche=0.7, poster=0, druck=0, sat=1.08)),
}


def _v(v):
    if isinstance(v, dict):
        return v
    return VARIANTEN[str(v).upper()]


# =================================================================== Licht
def licht(scene, v, name="mittag", kamera_richtung=0.0):
    """Licht-Preset (wie licht.anwenden) + Variantenlicht (D: Randlicht)."""
    from . import licht as L
    P = _v(v)
    res = L.anwenden(scene, name, kamera_richtung)
    if P["randlicht"]:
        if name in ("goldene_stunde",):
            L.kante("LGT_kante", "#FFB060", 1.8, 20, 170)
        else:
            L.kante("LGT_kante", "#CFE0FF", 0.9, 22, 165)
    return res


# =================================================================== Figur
def bauen_figur(v, spec, sammlung=None):
    """koerper.bauen + Variantenteile (Revers/Kragen, gebogene Aermchen). Die Figur ist danach ganz normal bedienbar."""
    from . import koerper
    P = _v(v)
    fig = koerper.bauen(spec, sammlung)
    fig.variante = P
    if P["kragen"]:
        revers(fig)
    if P["arme"]:
        strichaermchen(fig)
    return fig


def _dunkler(hexcol, k):
    h = hexcol.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    f = (lambda c: max(0, min(255, int(c * k))))
    return "#%02X%02X%02X" % (f(r), f(g), f(b))


def revers(fig, kragen_hoch=0.055):
    """Jacken-Revers (zwei Klappen, V-Ausschnitt) + Stehkragen am Hals + dunkle Naehte, wie im Original."""
    from .flaeche import Flaeche
    from ..bl_utils import parent_to_bone
    F = fig.F
    jk = F["rumpf_farbe"]
    hell, dunk = _dunkler(jk, 1.38), _dunkler(jk, 0.62)
    fl = fig.rumpf_flaeche()
    t = fig.rumpf_h / 2
    # offene Jacke: der Hemd-Streifen (falls vorhanden) bleibt sichtbar; Revers klappt rechts/links daneben
    w0 = 0.075 if any(k.get("typ") == "hemd_streifen" for k in F["kleidung"]) else 0.035
    for s in (-1, 1):
        flap = [(s * w0, t + 0.004), (s * (w0 + 0.085), t - 0.012), (s * (w0 + 0.060), t - 0.075), (s * (w0 + 0.012), t - 0.17), (s * w0, t - 0.15)]
        fl.poly(flap, hell, 5, ringe=3)
        fl.linie(flap + [flap[0]], 0.0105, "tusche", 6, geschlossen=False, max_schritt=0.01)
        fl.linie([(s * (w0 + 0.085), t - 0.012), (s * (w0 + 0.19), t - 0.06)], 0.0065, "tusche", 6)       # Schulternaht
        fl.linie([(s * 0.12, t - 0.09), (s * 0.15, -t + 0.09)], 0.0055, dunk, 4, max_schritt=0.015)       # Seitennaht
        fl.linie([(s * 0.075, t - 0.11), (s * 0.095, t - 0.20)], 0.0045, "tusche", 6)                      # Kerbe
    # Stehkragen: zwei Baender um den Hals
    for s in (-1, 1):
        kr = [(s * 0.020, t + 0.012), (s * 0.115, t + 0.002), (s * 0.115, t - 0.030), (s * 0.075, t - 0.050), (s * 0.020, t - 0.026)]
        fl.poly(kr, _dunkler(jk, 1.22), 7, ringe=2)
        fl.linie(kr + [kr[0]], 0.0090, "tusche", 8, max_schritt=0.01)
    ob = fl.bauen(f"CL_{fig.id}_revers", fig.coll)
    parent_to_bone(ob, fig.rig, "torso")
    fig.teile.append(ob)
    ob["studio_figur"] = fig.id
    return ob


def strichaermchen(fig, radius=0.0108):
    """Ersetzt die steifen Staebe durch EINE weich gebogene Roehre je Arm (Skinning auf Ober- und Unterarmknochen, weicher Ellbogen),
    ruhige Haltung mit leichtem Bogen nach aussen, weiche Faeustlings-Haende (wenn die Hand nichts haelt: Finger sind versteckt)."""
    import bpy
    from mathutils import Vector
    from ..bl_utils import mesh_object, tube_data, add_outline
    from . import material as mt
    from ..bl_utils import sphere_data, parent_to_bone
    F, cid, rig = fig.F, fig.id, fig.rig
    sx, L = F["schulter_x"], F["arm_laenge"]
    zs = fig.z1 - 0.10
    ink = mt.tusche()
    for s, side in ((1, "L"), (-1, "R")):
        for nm in ("oberarm", "unterarm"):
            ob = bpy.data.objects.get(f"GEO_{cid}_{nm}.{side}")
            if ob:
                ob.hide_render = ob.hide_viewport = True
        sh = Vector((s * sx, 0.0, zs))
        el = Vector((s * (sx + 0.035), 0.030, zs - L * 0.50))
        wr = Vector((s * (sx + 0.050), -0.010, zs - L))
        pts = []
        n = 18
        for i in range(n + 1):
            t = i / n
            # quadratische Bezierkurve durch Schulter, (Ellbogen-Ausbuchtung), Handgelenk
            ctrl = el * 2 - (sh + wr) * 0.5
            p = (1 - t) ** 2 * sh + 2 * (1 - t) * t * ctrl + t * t * wr
            pts.append(tuple(p))
        v, f, par = tube_data(pts, radius, sides=10)
        v = list(v)
        sv, sf = sphere_data(radius, pts[0], 8, 6)
        o = len(v)
        v += list(sv)
        f = list(f) + [tuple(i + o for i in fc) for fc in sf]
        par = list(par) + [0.0] * len(sv)
        ob = mesh_object(f"GEO_{cid}_aermchen.{side}", v, f, fig.coll, mats=[ink])
        vu = ob.vertex_groups.new(name=f"arm_upper.{side}")
        vl = ob.vertex_groups.new(name=f"arm_lower.{side}")
        for i, p in enumerate(par):
            w = min(max((p - 0.38) / 0.24, 0.0), 1.0)
            w = w * w * (3 - 2 * w)
            vu.add([i], 1.0 - w, "REPLACE")
            vl.add([i], w, "REPLACE")
        mod = ob.modifiers.new("MOD_rig", "ARMATURE")
        mod.object = rig
        ob.parent = rig
        fig.teile.append(ob)
        ob["studio_figur"] = cid
        # --- weiche Haende (Faeustling): Handflaeche + Daumen als Ellipsoide am Handknochen
        _weiche_hand(fig, side, wr)
    # ruhige Haltung: leichter Bogen nach aussen/vorn
    _ruhe(fig)


def _weiche_hand(fig, side, wr):
    """Faeustling-Hand (rund, weich) am Handknochen; haelt die Hand etwas, ruft halte() die Finger wieder sichtbar."""
    import bpy
    from ..bl_utils import add_outline, mesh_object, parent_to_bone, sphere_data
    from . import material as mt
    cid, rig = fig.id, fig.rig
    hs = fig.F["hand"]["groesse"]
    skin = mt.farbe(fig.F["hand"]["farbe"] or fig.F["haut"], "toon", haut=(fig.F["hand"]["stil"] == "haut"))
    ts = 1.0 if side == "L" else -1.0
    teile = []
    mitte = (wr[0], wr[1], wr[2] - 0.050 * hs)
    v, f = sphere_data(1.0, mitte, 16, 10, scale=(0.040 * hs, 0.030 * hs, 0.056 * hs))
    palm = mesh_object(f"GEO_{cid}_faeustling.{side}", v, f, fig.coll, mats=[skin])
    add_outline(palm, mt.tusche(), 0.0065 * hs)
    parent_to_bone(palm, rig, f"hand.{side}")
    daumen = (wr[0] - ts * 0.036 * hs, wr[1] - 0.004, wr[2] - 0.040 * hs)
    v, f = sphere_data(1.0, daumen, 12, 8, scale=(0.015 * hs, 0.016 * hs, 0.032 * hs))
    th = mesh_object(f"GEO_{cid}_daumen_weich.{side}", v, f, fig.coll, mats=[skin])
    add_outline(th, mt.tusche(), 0.005 * hs)
    parent_to_bone(th, rig, f"hand.{side}")
    for ob in (palm, th):
        ob["studio_figur"] = cid
        fig.teile.append(ob)
    fig.__dict__.setdefault("weich", {})[side] = [palm, th]
    _finger_sichtbar(fig, side, False)
    # halte() soll die Finger wieder einblenden: Methode umhaengen
    alt = fig.halte

    def halte(seite, gegenstand, frame=None, _alt=alt):
        _finger_sichtbar(fig, seite, True)
        return _alt(seite, gegenstand, frame)
    fig.halte = halte


def _finger_sichtbar(fig, side, an):
    import bpy
    cid = fig.id
    for ob in list(bpy.data.objects):
        n = ob.name
        if n.startswith(f"GEO_{cid}_f_") and n.endswith(f".{side}") or n == f"GEO_{cid}_mittelhand.{side}":
            ob.hide_render = ob.hide_viewport = not an
    for ob in getattr(fig, "weich", {}).get(side, []):
        ob.hide_render = ob.hide_viewport = an


def _ruhe(fig):
    """Arme haengen locker mit Bogen (Ellbogen nach hinten-aussen, Handgelenk leicht vor dem Koerper)."""
    from mathutils import Vector
    F = fig.F
    zs = fig.z1 - 0.10
    L = F["arm_laenge"]
    sx = F["schulter_x"]
    for s, side in ((1, "L"), (-1, "R")):
        loc = fig.rig.location
        fig.hand_ziel(side, Vector((loc.x + s * (sx + 0.095), loc.y - 0.050, loc.z + zs - L * 0.90)),
                      finger=(0, 0, -1), handflaeche=(-s, 0, 0))


# =================================================================== Revolver
def revolver(fig, v, groesse=1.0, **kw):
    """Variante C/D: detaillierter Revolver (Auswurfstange, Trommelrillen, Schrauben, Hahn, Abzug, Glanzstreifen). Sonst der alte."""
    from . import requisit
    P = _v(v)
    g = requisit.revolver(fig, groesse, **kw)
    if not P["revolver"]:
        return g
    from . import material as mt
    from .requisit import _objekt, box, zyl, kappe
    from ..bl_utils import tube_data
    s = groesse
    metall = kw.get("metall", "#4A5F86")
    teile = []
    # 0 dunkles Metall, 1 Glanz, 2 Messing, 3 Tusche
    teile.append((*zyl((0, 0.16 * s, 0.026 * s), (0, 0.55 * s, 0.026 * s), 0.016 * s, 10), 0))                       # Auswurfstange
    teile.append((*zyl((0, 0.10 * s, 0.040 * s), (0, 0.17 * s, 0.040 * s), 0.028 * s, 12), 0))                       # Stangenlager
    teile.append((*box((0, 0.36 * s, 0.1305 * s), (0.014 * s, 0.46 * s, 0.006 * s)), 1))                             # Glanzstreifen oben auf dem Lauf
    teile.append((*box((0.040 * s, 0.34 * s, 0.100 * s), (0.008 * s, 0.50 * s, 0.010 * s)), 1))                       # Glanzstreifen seitlich
    teile.append((*box((-0.040 * s, 0.34 * s, 0.072 * s), (0.008 * s, 0.50 * s, 0.008 * s)), 1))
    for k in range(6):                                                                                              # Trommelrillen
        a = 2 * math.pi * (k + 0.5) / 6
        cx, cz = 0.083 * s * math.cos(a), 0.090 * s + 0.083 * s * math.sin(a)
        teile.append((*zyl((cx, 0.08 * s, cz), (cx, 0.24 * s, cz), 0.0085 * s, 6), 3))
    for sd in (-1, 1):                                                                                              # Schrauben + Platte
        teile.append((*zyl((sd * 0.047 * s, 0.015 * s, 0.100 * s), (sd * 0.052 * s, 0.015 * s, 0.100 * s), 0.014 * s, 10), 2))
        teile.append((*zyl((sd * 0.047 * s, 0.075 * s, 0.140 * s), (sd * 0.052 * s, 0.075 * s, 0.140 * s), 0.009 * s, 8), 2))
    teile.append((*box((0, -0.035 * s, 0.205 * s), (0.026 * s, 0.040 * s, 0.030 * s)), 0))                          # Hahnspor
    teile.append((*box((0, -0.002 * s, 0.045 * s), (0.016 * s, 0.020 * s, 0.050 * s)), 0))                          # Abzug
    teile.append((*zyl((0, 0.625 * s, 0.085 * s), (0, 0.645 * s, 0.085 * s), 0.040 * s, 14), 3))                    # Muendung dunkel
    teile.append((*zyl((0, 0.05 * s, 0.090 * s), (0, 0.062 * s, 0.090 * s), 0.060 * s, 16), 1))                     # Glanzring Rahmen
    bog = [(0, 0.06 * s + 0.07 * s * math.sin(math.pi * t), -0.01 * s - 0.065 * s * math.cos(math.pi * t) + 0.04 * s) for t in [i / 12 for i in range(13)]]
    teile.append((*tube_data(bog, 0.0075 * s, 6)[:2], 0))                                                            # Abzugsbuegel
    for k in range(4):                                                                                              # Griffrillen
        teile.append((*box((0, -0.033 * s, -0.10 * s + k * 0.035 * s), (0.056 * s, 0.006 * s, 0.010 * s)), 3))
    mats = [mt.farbe(_dunkler(metall, 0.78)), mt.farbe("#C4D8F8", "flat"), mt.farbe(kw.get("messing", "#D8A93A")), mt.tusche()]
    extra = _objekt(f"ACC_{fig.id}_revolver_detail", teile, mats, fig.coll, umriss=0.004 * s ** 0.5)
    fig.teile.append(extra)
    g["objekte"].append(extra)
    return g


# =================================================================== Kulisse
def _boden_material(hell, mittel, dunkel, fleck=0.5):
    import bpy
    from ..bl_utils import hex_rgba
    m = bpy.data.materials.new("RC_boden_malerisch")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    n, l = nt.nodes, nt.links
    geo = n.new("ShaderNodeNewGeometry")
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(geo.outputs["Position"], sep.inputs[0])
    noise = n.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 0.9
    noise.inputs["Detail"].default_value = 5.0
    noise.inputs["Roughness"].default_value = 0.6
    l.new(geo.outputs["Position"], noise.inputs["Vector"])
    noise2 = n.new("ShaderNodeTexNoise")
    noise2.inputs["Scale"].default_value = 7.0
    noise2.inputs["Detail"].default_value = 3.0
    l.new(geo.outputs["Position"], noise2.inputs["Vector"])
    # Entfernungsverlauf: nah (y klein) dunkler, fern heller und dunstiger
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -3.0
    mr.inputs["From Max"].default_value = 14.0
    l.new(sep.outputs["Y"], mr.inputs["Value"])
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = hex_rgba(dunkel)
    e1 = ramp.color_ramp.elements.new(0.45)
    e1.color = hex_rgba(mittel)
    ramp.color_ramp.elements[-1].position = 1.0
    ramp.color_ramp.elements[-1].color = hex_rgba(hell)
    mix = n.new("ShaderNodeMath")
    mix.operation = "MULTIPLY_ADD"
    mix.inputs[1].default_value = 0.0
    # Wert = Entfernung*0.65 + Flecken*0.35  (zwei Rauschen gemischt)
    add = n.new("ShaderNodeMath")
    add.operation = "ADD"
    sc1 = n.new("ShaderNodeMath"); sc1.operation = "MULTIPLY"; sc1.inputs[1].default_value = 0.62
    sc2 = n.new("ShaderNodeMath"); sc2.operation = "MULTIPLY"; sc2.inputs[1].default_value = 0.34 * fleck * 2
    sc3 = n.new("ShaderNodeMath"); sc3.operation = "MULTIPLY"; sc3.inputs[1].default_value = 0.08
    l.new(mr.outputs[0], sc1.inputs[0])
    l.new(noise.outputs["Fac"], sc2.inputs[0])
    l.new(noise2.outputs["Fac"], sc3.inputs[0])
    a1 = n.new("ShaderNodeMath"); a1.operation = "ADD"
    l.new(sc1.outputs[0], a1.inputs[0]); l.new(sc2.outputs[0], a1.inputs[1])
    a2 = n.new("ShaderNodeMath"); a2.operation = "ADD"
    l.new(a1.outputs[0], a2.inputs[0]); l.new(sc3.outputs[0], a2.inputs[1])
    l.new(a2.outputs[0], ramp.inputs["Fac"])
    # Fahrspur: heller weicher Streifen schraeg ueber den Boden (wie im Original)
    bsdf = n.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.95
    l.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    for key in ("Emission Color", "Emission"):
        if key in bsdf.inputs:
            l.new(ramp.outputs["Color"], bsdf.inputs[key])
            break
    if "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Strength"].default_value = 0.14
    out = n.new("ShaderNodeOutputMaterial")
    l.new(bsdf.outputs[0], out.inputs["Surface"])
    return m


def kieselsteine(anzahl=70, bereich=(-5, 5, -3, 6), farbe="#C9A57A", seed=3):
    import bpy
    from ..bl_utils import ensure_collection, mesh_object, sphere_data
    from .. import materials as _m
    from . import material as mt
    rnd = random.Random(seed)
    coll = ensure_collection("COL_umgebung")
    mat = _m.surface("RC_kiesel", farbe, 0.9, 0.0, 0.10)
    for i in range(anzahl):
        x, y = rnd.uniform(bereich[0], bereich[1]), rnd.uniform(bereich[2], bereich[3])
        r = rnd.uniform(0.014, 0.038) * (1 + max(0.0, -y) * 0.15)
        v, f = sphere_data(1.0, (x, y, 0), 10, 6, scale=(r, r * 0.9, r * 0.55))
        ob = mesh_object(f"ENV_kiesel{i}", v, f, coll, mats=[mat])


def kulisse(scene, v, motiv="scheune", **kw):
    """Welt je Variante. motiv: 'scheune' (Eddie, rote Fassade) | 'waffen' (Zielen) | 'foto' (beide). Rueckgabe: Beschreibung."""
    from . import kulisse as K
    P = _v(v)
    art = P["kulisse"]
    boden = dict(hell="#E9C48E", mittel="#D4A468", dunkel="#8A6E78")           # Sand: nah violett-dunkel, fern hell-gelb
    if motiv == "foto":
        boden = dict(hell="#E7B66E", mittel="#C98F4E", dunkel="#6E5A6E")
    ob = K.boden_farbe("#D9B27C")
    if art.startswith("malerisch"):
        ob.data.materials[0] = _boden_material(**boden)
        kieselsteine(90 if art.endswith("+") else 50)
    elif art == "flach":
        K.boden_farbe("#E1B77A")
    if motiv == "scheune":
        _fassaden_scheune(art)
    elif motiv == "waffen":
        _fassaden_waffen(art)
    else:
        _fassaden_foto(art)
    # Wolken wie im Pilot (weiche runde Haufen)
    if motiv in ("scheune", "waffen"):
        K.wolke("w1", (-6, 25, 9), 2.2)
        K.wolke("w2", (9, 30, 11), 2.6)
    if art.endswith("+"):
        _draehte(motiv)
    return art


def _fassaden_scheune(art):
    from . import kulisse as K
    K.fassade("scheune", -3.5, 7.0, 7.0, 4.6, "#B23A2E", dach="#E8DCC0", schild="FEED & LIVERY", tiefe=5)
    K.fassade("blau", 4.5, 9.0, 6.0, 4.0, "#4A6FA8", dach="#2A3A5A", fenster=True, tiefe=5)
    K.mast("mast", 1.6, 8.0)
    if art in ("malerisch", "malerisch+"):
        _veranda("scheune_v", -3.5, 7.0, 7.0, "#6A4632")
        _planken("scheune_p", -3.5, 7.0, 7.0, 4.6, "#8E2C24", 22)
        _planken("blau_p", 4.5, 9.0, 6.0, 4.0, "#3B5A90", 16)
        if art.endswith("+"):
            _veranda("blau_v", 4.5, 9.0, 6.0, "#3A3050")
            _fass("fass1", -1.4, 5.2)
            _fass("fass2", 0.9, 5.6, 0.42)


def _fassaden_waffen(art):
    from . import kulisse as K
    K.fassade("gun", 7.0, 9.0, 8.0, 4.0, "#5A3E2E", dach="#C8A050", schild="GUNS", tiefe=5)
    if art in ("malerisch", "malerisch+"):
        _planken("gun_p", 7.0, 9.0, 8.0, 4.0, "#46301F", 26)
        _veranda("gun_v", 7.0, 9.0, 8.0, "#E0B050")


def _fassaden_foto(art):
    from . import kulisse as K
    K.fassade("foto", 0, 5.0, 12.0, 5.0, "#4C6EA6", dach="#E8DCC0", schild="PHOTOGRAPHS", tiefe=5)
    if art in ("malerisch", "malerisch+"):
        _planken("foto_p", 0, 5.0, 12.0, 5.0, "#3B5A90", 36)
        _veranda("foto_v", 0, 5.0, 12.0, "#E0B050")


def _planken(name, x, y, breite, hoehe, farbe, anzahl):
    """Senkrechte Bretterfugen vor die Fassade (duenne dunkle Staebe)."""
    from . import kulisse as K
    for i in range(anzahl):
        px = x - breite / 2 + breite * (i + 0.5) / anzahl
        K.quader(f"ENV_{name}{i}", (px, y - 0.035, hoehe * 0.5), (0.025, 0.02, hoehe * 0.98), K.welt_mat(farbe), 0)


def _veranda(name, x, y, breite, farbe):
    """Vordach mit Pfosten ueber dem Gehsteig: Tiefe, Schatten, Schichtung wie im Original."""
    from . import kulisse as K
    m = K.welt_mat(farbe)
    K.quader(f"ENV_{name}_dach", (x, y - 1.1, 2.45), (breite + 0.3, 2.4, 0.16), m, 0.02)
    K.quader(f"ENV_{name}_steg", (x, y - 1.2, 0.07), (breite, 2.2, 0.14), K.welt_mat("#7A5A3E"), 0.02)
    n = max(2, int(breite / 2.2))
    for i in range(n + 1):
        K.quader(f"ENV_{name}_pf{i}", (x - breite / 2 + breite * i / n, y - 2.15, 1.25), (0.14, 0.14, 2.4), m, 0.015)


def _fass(name, x, y, r=0.38):
    from ..bl_utils import ensure_collection, mesh_object, tube_data
    from . import kulisse as K
    from . import material as mt
    from ..bl_utils import add_outline
    v, f, _ = tube_data([(x, y, 0), (x, y, 0.8)], r, 14)
    ob = mesh_object(f"ENV_{name}", v, f, ensure_collection("COL_umgebung"), mats=[K.welt_mat("#7A4E2A")])
    add_outline(ob, mt.tusche(), 0.02)


def _draehte(motiv):
    """Zwei durchhaengende Leitungen ueber die Strasse (wie im Original) - als duenne Roehren."""
    import bpy
    from ..bl_utils import ensure_collection, mesh_object, tube_data
    from . import kulisse as K
    if motiv != "scheune":
        return
    m = K.welt_mat("#1A1830")
    for k, dz in enumerate((0.0, -0.35)):
        pts = [(1.6 + t * 9.0, 8.0 - 0.4, 7.2 + dz + 0.35 * t - 0.9 * math.sin(math.pi * t) * 0.35) for t in [i / 16 for i in range(17)]]
        pts = [(1.6 + t * 9.0, 7.6, 6.9 + dz + 0.9 * t - 0.45 * math.sin(math.pi * t)) for t in [i / 16 for i in range(17)]]
        v, f, _ = tube_data(pts, 0.012, 5)
        mesh_object(f"ENV_draht{k}", v, f, ensure_collection("COL_umgebung"), mats=[m])


# =================================================================== Anwenden (ZULETZT)
def anwenden(scene, v):
    """Umrissdicke und -farbe, Schattenweichheit/-staerke der Toon-Materialien. Nach dem Bauen aller Figuren aufrufen."""
    import bpy
    from . import licht as L
    from . import material as mt
    from ..bl_utils import hex_rgba
    P = _v(v)
    mt.set_tusche(P["tusche"])
    L.umriss(P["umriss"])
    for m in bpy.data.materials:
        if m.get("studio_typ") != "toon" or not m.node_tree:
            continue
        for n in m.node_tree.nodes:
            if n.bl_idname != "ShaderNodeGroup":
                continue
            n.inputs["Weichheit"].default_value = P["weichheit"]
            if P["schatten"] < 1.0:                       # flachere Farben: Schattenfarbe zum Weissen ziehen
                if "rc_schatten0" not in m:
                    m["rc_schatten0"] = list(n.inputs["Schattenfarbe"].default_value)
                s0 = m["rc_schatten0"]
                k = P["schatten"]
                n.inputs["Schattenfarbe"].default_value = tuple(1.0 - (1.0 - s0[i]) * k for i in range(3)) + (1.0,)
    scene["rc_variante"] = P["name"]


# =================================================================== Nachbearbeitung (Bild -> Bild, ohne bpy)
def nachbearbeiten(src, dst, v, seed=7):
    """Gemalter Verlauf, Randdunkelung, Pinsel-Glaettung (kantentreu), Korn, Comic-Raster - je nach Variante."""
    import cv2
    import numpy as np
    P = _v(v)["post"]
    img = cv2.imread(str(src), cv2.IMREAD_COLOR)
    h, w = img.shape[:2]
    if P["malen"] > 0:
        sig = 6 + 26 * P["malen"]
        sm = cv2.edgePreservingFilter(img, flags=1, sigma_s=sig, sigma_r=0.22 + 0.2 * (1 - P["malen"]))
        img = cv2.addWeighted(img, 1 - 0.8 * P["malen"], sm, 0.8 * P["malen"], 0)
    f = img.astype(np.float32) / 255.0
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ny, nx = yy / h, xx / w
    if P["verlauf"] > 0:
        k = P["verlauf"]
        # Himmel oben satter und dunkler, Boden unten zu Violettblau (Umgebungsverdunklung), Horizontband heller
        top = np.clip(1.0 - ny * 3.0, 0, 1)[..., None]
        bot = np.clip((ny - 0.62) / 0.38, 0, 1)[..., None]
        f = f * (1 - 0.16 * k * top) + np.array([0.20, 0.10, 0.02])[None, None, :] * 0.10 * k * top * 0
        f = f * (1 - 0.30 * k * bot) + np.array([0.34, 0.26, 0.55])[None, None, :] * 0.30 * k * bot * 0.55
        glow = np.exp(-((ny - 0.44) / 0.12) ** 2)[..., None]
        f = f + np.array([0.06, 0.04, 0.01])[None, None, :] * k * glow
    if P["vignette"] > 0:
        d = np.sqrt(((nx - 0.5) / 0.5) ** 2 * 0.8 + ((ny - 0.47) / 0.55) ** 2)
        vig = 1 - P["vignette"] * np.clip(d - 0.45, 0, 1) ** 1.6 * 0.95
        f = f * vig[..., None] + (1 - vig[..., None]) * np.array([0.10, 0.07, 0.20])[None, None, :] * 0.35
    rng = np.random.default_rng(seed)
    if P["flaeche"] > 0:                                   # malerische Flecken (grosse weiche Helligkeitswolken)
        lo = rng.standard_normal((h // 64 + 2, w // 64 + 2)).astype(np.float32)
        lo = cv2.resize(lo, (w, h), interpolation=cv2.INTER_CUBIC)
        f = f * (1 + 0.035 * P["flaeche"] * lo[..., None])
    if P["korn"] > 0:
        g = rng.standard_normal((h, w)).astype(np.float32)
        g = cv2.GaussianBlur(g, (0, 0), 0.8)
        f = f * (1 + P["korn"] * 3.0 * g[..., None])
    if P["poster"] > 0:
        n = P["poster"]
        f = np.round(f * n) / n
    if P["druck"] > 0:                                     # Comic-Druckraster in den dunkleren Flaechen
        per = 6.0
        dots = (np.sin(xx * 2 * math.pi / per) * np.sin(yy * 2 * math.pi / per))
        lum = f.mean(axis=2)
        mask = np.clip((0.62 - lum) * 2.2, 0, 1) * (dots > 0.35)
        f = f * (1 - P["druck"] * 2.0 * mask[..., None])
    if P["sat"] != 1.0:
        hsv = cv2.cvtColor(np.clip(f, 0, 1).astype(np.float32), cv2.COLOR_BGR2HSV)
        hsv[..., 1] = np.clip(hsv[..., 1] * P["sat"], 0, 1)
        f = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
    out = (np.clip(f, 0, 1) * 255 + 0.5).astype(np.uint8)
    cv2.imwrite(str(dst), out)
    return dst
