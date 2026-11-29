"""Bewegungsbibliothek: wiederverwendbare Aktionen fuer jedes Skelett mit den Standardknochen.

Kennwerte aus der Referenzmessung: Gehen 1,33 Schritte/s, Wippen +-1,9 % der Koerperhoehe,
Beine starr wie Pendel (ca. +-27 Grad), alles weich interpoliert mit vollen 30 Bildern/s.

Aktionen (Bildzahlen bei 30 Bildern/s):
    AN_Stehen       90 Bilder, Schleife   leichtes Atmen
    AN_Gehen        45 Bilder, Schleife   2 Schritte (Pendelgang: Beine schwingen als Sinus um die feste Huefte)
    AN_Gehen_Bodenkontakt  45 Bilder, Schleife   2 Schritte, gleiche Schrittlaenge und Schrittzahl wie AN_Gehen, aber der
                    Standfuss bleibt am Boden stehen (Auftrag 09): Beinwinkel nach standbein_winkel(), die Huefte senkt
                    sich mit, der Schwungfuss hebt leicht ab. Beim Pendelgang rutscht der Standfuss bei jedem Schritt
                    etwa 5 cm zurueck und der Schwungfuss schleift ueber den Boden (gemessen in "Drei Wesen", Szene 1).
    AN_Rennen       20 Bilder, Schleife   2 Schritte, Oberkoerper vorgeneigt, Schal weht
    AN_Zeigen       12 Bilder, einmalig   vorderer Arm zeigt nach vorn
    AN_Erschrecken  14 Bilder, einmalig   Zusammenzucken mit kleinem Sprung
"""
import math
import bpy
from . import figur, naming

SCHRITT_GRAD = {"AN_Gehen": 27.0, "AN_Rennen": 42.0}
BEINLAENGE = 0.23            # Anteil der Koerperhoehe, mit dem die Schrittlaenge des Pendelgangs angesetzt ist


def _kurven(act, rig):
    ad = rig.animation_data
    out = []
    if getattr(act, "layers", None):
        for layer in act.layers:
            for strip in layer.strips:
                for bag in getattr(strip, "channelbags", []):
                    out += list(bag.fcurves)
    else:
        out = list(getattr(act, "fcurves", []))
    return out


def _beginne(rig, name):
    alt = bpy.data.actions.get(name)
    if alt:
        bpy.data.actions.remove(alt)
    rig.animation_data_create()
    act = bpy.data.actions.new(name)
    rig.animation_data.action = act
    return act


def _ruhe(rig):
    for pb in rig.pose.bones:
        pb.rotation_euler = (0, 0, 0)
        pb.location = (0, 0, 0)


def _beende(rig, act, laenge, schleife):
    for fc in _kurven(act, rig):
        if schleife:
            fc.modifiers.new("CYCLES")
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED" if not schleife else "AUTO"
        fc.update()
    act.use_frame_range = True
    act.frame_start, act.frame_end = 0, laenge
    act.use_cyclic = bool(schleife)
    act.use_fake_user = True
    act["laenge"] = laenge
    act["schleife"] = bool(schleife)
    rig.animation_data.action = None
    _ruhe(rig)
    return act


def baue_stehen(rig):
    H, L = rig["koerperhoehe"], 90
    act = _beginne(rig, "AN_Stehen")
    for i in range(9):
        f = L * i / 8; p = 2 * math.pi * i / 8
        figur.hebe(rig, "koerper", 0.004 * H * math.sin(p), f)
        figur.drehe(rig, "kopf", 1.2 * math.sin(p + 0.6), f)
        figur.drehe(rig, "schal", 1.5 * math.sin(p - 0.9), f)
    return _beende(rig, act, L, True)


def _laufzyklus(rig, name, L, bein, arm, wippen, neigung, schal_basis, schal_flattern, kopf):
    H = rig["koerperhoehe"]
    act = _beginne(rig, name)
    for i in range(9):
        f = L * i / 8; p = 2 * math.pi * i / 8
        s = math.sin(p)
        figur.drehe(rig, "bein.L", bein * s, f)
        figur.drehe(rig, "bein.R", -bein * s, f)
        figur.drehe(rig, "arm.L", -arm * s, f)
        figur.drehe(rig, "arm.R", arm * s, f)
        figur.hebe(rig, "koerper", -wippen * H * s * s, f)                # tiefster Punkt bei gespreizten Beinen
        figur.drehe(rig, "koerper", neigung, f)
        figur.drehe(rig, "schal", schal_basis + schal_flattern * math.sin(2 * p - 0.8), f)
        figur.drehe(rig, "kopf", kopf + 1.5 * math.sin(2 * p), f)
    return _beende(rig, act, L, True)


def baue_gehen(rig):
    return _laufzyklus(rig, "AN_Gehen", 45, bein=27.0, arm=14.0, wippen=0.038, neigung=0.0, schal_basis=0.0, schal_flattern=6.0, kopf=0.0)


def baue_rennen(rig):
    return _laufzyklus(rig, "AN_Rennen", 20, bein=42.0, arm=38.0, wippen=0.06, neigung=-8.0, schal_basis=-28.0, schal_flattern=9.0, kopf=4.0)


def baue_zeigen(rig):
    act = _beginne(rig, "AN_Zeigen")
    for f, w in ((0, 0.0), (6, 118.0), (10, 103.0), (12, 105.0)):
        figur.drehe(rig, "arm.L", w, f)
    for f, w in ((0, 0.0), (6, -3.0), (12, -2.0)):
        figur.drehe(rig, "koerper", w, f)
    return _beende(rig, act, 12, False)


def baue_erschrecken(rig):
    H = rig["koerperhoehe"]
    act = _beginne(rig, "AN_Erschrecken")
    for f, h in ((0, 0.0), (3, 0.06), (7, 0.0), (9, 0.012), (12, 0.0)):
        figur.hebe(rig, "koerper", h * H, f)
    for f, w in ((0, 0.0), (3, 52.0), (9, 18.0), (14, 22.0)):
        figur.drehe(rig, "arm.L", w, f)
        figur.drehe(rig, "arm.R", -w, f)
    for f, w in ((0, 0.0), (3, 6.0), (14, 3.0)):
        figur.drehe(rig, "kopf", w, f)
    return _beende(rig, act, 14, False)


# ------------------------------------------------------------------ Gang mit festem Standfuss (Auftrag 09)
def beinlaenge(rig, seite="L"):
    """Hueftgelenk bis Unterkante Fuss in Skelett-Einheiten, gemessen an der gebauten Figur in Ruhehaltung (gilt auch fuer Monster)."""
    arm = rig.data
    alt = arm.pose_position
    arm.pose_position = "REST"
    bpy.context.view_layer.update()
    try:
        knochen = f"bein.{seite}"
        huefte = (rig.matrix_world @ arm.bones[knochen].head_local).z
        teile = [o for o in bpy.data.objects if o.type == "MESH" and o.parent == rig and o.parent_type == "BONE" and o.parent_bone == knochen]
        unten = min((o.matrix_world @ v.co).z for o in teile for v in o.data.vertices)
    finally:
        arm.pose_position = alt
        bpy.context.view_layer.update()
    return (huefte - unten) / abs(rig.matrix_world.to_scale().z)


def standbein_winkel(u, grad):
    """Beinwinkel in Grad fuer einen Gang ohne Rutschen. u = Phase (0 … 1) ab dem Aufsetzen dieses Fusses vorn.

    0 … 0,5   Standphase: der Fuss steht, die Huefte zieht gleichmaessig darueber – sin(Winkel) faellt linear von +grad auf -grad.
    0,5 … 1   Schwungphase: der Fuss schwingt nach vorn (kubische Hermite-Kurve). Sie beginnt und endet mit derselben
              Geschwindigkeit wie die Standphase: der Fuss hebt ohne Ruck ab und setzt mit Geschwindigkeit null auf dem Boden auf
              (schwingt dafuer knapp 5 % der Schrittlaenge ueber die vordere Stellung hinaus und zieht dann zurueck).
    """
    u %= 1.0
    s = math.sin(math.radians(grad))
    if u < 0.5:
        return math.degrees(math.asin(s * (1.0 - 4.0 * u)))
    w = (u - 0.5) * 2.0
    x = -4.0 * w ** 3 + 6.0 * w ** 2 - w - 0.5                       # Fussposition vor der Huefte in Schrittlaengen: -0,5 … +0,5
    return math.degrees(math.asin(max(-1.0, min(1.0, 2.0 * s * x))))


def gang_mit_bodenkontakt(rig, f, u, grad, l, anheben):
    """Setzt Beine und Huefte fuer Phase u (0 … 1 je Doppelschritt; linker Fuss setzt bei 0,25 auf, rechter bei 0,75 – wie beim Pendelgang).
    l = Beinlaenge (Skelett-Einheiten), anheben = Hoehe des Schwungfusses in der Mitte des Schwungs (Skelett-Einheiten)."""
    phase = {"L": (u - 0.25) % 1.0, "R": (u - 0.75) % 1.0}
    winkel = {k: standbein_winkel(v, grad) for k, v in phase.items()}
    steh = "L" if phase["L"] < 0.5 else "R"
    figur.hebe(rig, "wurzel", l * (math.cos(math.radians(winkel[steh])) - 1.0), f)        # Huefte sinkt, der Standfuss bleibt am Boden
    for k in ("L", "R"):
        figur.drehe(rig, f"bein.{k}", winkel[k], f)
        figur.hebe(rig, f"bein.{k}", anheben * math.sin(2.0 * math.pi * (phase[k] - 0.5)) if phase[k] > 0.5 else 0.0, f)


def baue_gehen_bodenkontakt(rig, schritt=2 * BEINLAENGE * math.sin(math.radians(27.0)), L=45, arm=14.0, wippen=0.038, anheben=0.018, punkte=36):
    """AN_Gehen_Bodenkontakt. schritt = Schrittlaenge als Anteil der Koerperhoehe (Standard: wie AN_Gehen, also gleiche Schrittzahl);
    der Beinwinkel folgt aus der gemessenen Beinlaenge. wippen = gesamtes Auf und Ab des Oberkoerpers wie beim Pendelgang."""
    H = rig["koerperhoehe"]
    l = beinlaenge(rig)
    grad = math.degrees(math.asin(min(0.95, schritt * H / (2.0 * l))))
    extra = max(0.0, wippen * H - l * (1.0 - math.cos(math.radians(grad))))      # was die Huefte nicht schon an Wippen liefert
    act = _beginne(rig, "AN_Gehen_Bodenkontakt")
    for i in range(punkte + 1):
        u = i / punkte; f = L * u; p = 2 * math.pi * u; s = math.sin(p)
        gang_mit_bodenkontakt(rig, f, u, grad, l, anheben * H)
        figur.drehe(rig, "arm.L", -arm * s, f)
        figur.drehe(rig, "arm.R", arm * s, f)
        figur.hebe(rig, "koerper", -extra * s * s, f)
        figur.drehe(rig, "schal", 6.0 * math.sin(2 * p - 0.8), f)
        figur.drehe(rig, "kopf", 1.5 * math.sin(2 * p), f)
    act["schritt_m"] = schritt * H                 # Skelett-Einheiten je Schritt; laufe() rechnet mit der Groesse der Figur um
    act["bein_grad"] = round(grad, 2)
    return _beende(rig, act, L, True)


ALLE = {"AN_Stehen": baue_stehen, "AN_Gehen": baue_gehen, "AN_Rennen": baue_rennen, "AN_Zeigen": baue_zeigen, "AN_Erschrecken": baue_erschrecken,
        "AN_Gehen_Bodenkontakt": baue_gehen_bodenkontakt}


def baue_alle(rig):
    return [f(rig) for f in ALLE.values()]


# ------------------------------------------------------------------ Anwenden
def spiele(rig, aktion, start=1, wiederholungen=1.0, tempo=1.0, halten=True, ueberlagern=False, ein=0, aus=0):
    """Legt eine Aktion als Streifen auf die Zeitleiste der Figur (NLA). tempo > 1 = schneller.

    halten: True = Anfangs- und Endhaltung bleiben stehen · "danach" = nur die Endhaltung bleibt stehen · False = nichts.
    ein / aus: Bilder, ueber die der Streifen weich ein- bzw. ausgeblendet wird (Uebergang zwischen zwei Bewegungen).
    """
    act = bpy.data.actions[aktion] if isinstance(aktion, str) else aktion
    rig.animation_data_create()
    spur = rig.animation_data.nla_tracks.new()
    spur.name = f"{act.name}@{int(start)}"
    st = spur.strips.new(act.name, int(start), act)
    if hasattr(st, "action_slot") and st.action_slot is None and len(act.slots):
        st.action_slot = act.slots[0]
    st.action_frame_start, st.action_frame_end = 0, act.get("laenge", act.frame_range[1])
    st.repeat = max(0.01, wiederholungen)
    st.scale = 1.0 / tempo
    st.extrapolation = "HOLD_FORWARD" if halten == "danach" else ("HOLD" if halten else "NOTHING")
    st.blend_type = "COMBINE" if ueberlagern else "REPLACE"
    st.use_auto_blend = False
    st.blend_in, st.blend_out = float(ein), float(aus)
    return st


def laufe(rig, x0, x1, bild0, bild1, aktion="AN_Gehen", tiefe=None):
    """Laesst die Figur von x0 nach x1 gehen. Das Schritt-Tempo wird so gewaehlt, dass die Schrittlaenge zur Strecke passt.

    Beim Pendelgang AN_Gehen stimmt das nur im Mittel – innerhalb jedes Schritts rutscht der Standfuss vor und zurueck.
    Mit aktion="AN_Gehen_Bodenkontakt" bleibt der Standfuss stehen (gleiche Schrittzahl)."""
    act = bpy.data.actions[aktion]
    H = rig["koerperhoehe"] * abs(rig.scale.z)
    figur.richtung(rig, 1 if x1 >= x0 else -1, bild0)
    y = rig.location.y if tiefe is None else tiefe
    rig.location = (x0, y, rig.location.z); rig.keyframe_insert("location", frame=bild0)
    rig.location = (x1, y, rig.location.z); rig.keyframe_insert("location", frame=bild1)
    ad = rig.animation_data
    if ad and ad.action:
        kurven = []
        for layer in ad.action.layers:
            for strip in layer.strips:
                bag = strip.channelbag(ad.action_slot) if ad.action_slot else None
                if bag:
                    kurven += list(bag.fcurves)
        for fc in kurven:
            if fc.data_path == "location":
                for kp in fc.keyframe_points:
                    if bild0 - 0.5 <= kp.co.x <= bild1 + 0.5:
                        kp.interpolation = "LINEAR"
    if "schritt_m" in act:                                                                    # an der Figur gemessene Schrittlaenge
        schritt = act["schritt_m"] * abs(rig.scale.z)
    else:
        schritt = 2 * BEINLAENGE * H * math.sin(math.radians(SCHRITT_GRAD.get(aktion, 27.0)))     # Meter pro Schritt
    zyklen = abs(x1 - x0) / (2 * schritt)                                                    # 1 Zyklus = 2 Schritte
    L = act.get("laenge", 45)
    tempo = zyklen * L / max(1, bild1 - bild0)
    st = spiele(rig, act, bild0, zyklen, tempo, halten=False)
    return {"schritte_pro_s": round(2 * zyklen / ((bild1 - bild0) / bpy.context.scene.render.fps), 2), "tempo": round(tempo, 2), "streifen": st.name}


def pose_aus_aktion(rig, aktion, bild):
    """Stellt die Figur in die Pose, die eine Aktion an einem bestimmten Bild hat (fuer Standbilder und Figurenblaetter)."""
    act = bpy.data.actions[aktion] if isinstance(aktion, str) else aktion
    for fc in _kurven(act, rig):
        try:
            ziel = rig.path_resolve(fc.data_path)
        except ValueError:
            continue
        ziel[fc.array_index] = fc.evaluate(bild)
