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

Auftrag 10 (alle zusaetzlich, die bisherigen Aktionen sind unveraendert):
    AN_Gehen_Natur  45 Bilder, Schleife   Gang mit festem Standfuss wie AN_Gehen_Bodenkontakt, dazu Koerpermechanik:
                    Oberkoerper leicht vorgeneigt und nickt im Schritt mit, Absenken kurz NACH dem Aufsetzen (Gewicht
                    uebernehmen), Arme schwingen verzoegert nach, Kopf gleicht das Nicken aus, Schal schleppt nach,
                    Schwungfuss hebt frueh ab (Fussfreiheit gleich nach dem Abdruck)
    AN_Abwehr       16 Bilder, einmalig   beide Arme schuetzend nach vorn oben, Oberkoerper weicht zurueck
    AN_Ducken       14 Bilder, einmalig   Oberkoerper sackt, Arme ueber den Kopf
    AN_Zurueckweichen 18 Bilder, einmalig zurueckgelehnt, vorderer Arm abwehrend, Kopf zurueck
    AN_Winken       36 Bilder, einmalig   Arm hoch, drei Winker, wieder herunter
    AN_Nicken       20 Bilder, einmalig   zweimal nicken
    AN_Zittern      24 Bilder, Schleife   kleines, schnelles Zittern von Koerper, Kopf und Armen (Angst, Kaelte)
    AN_Keuchen      30 Bilder, Schleife   schweres Atmen nach dem Rennen
    kopf_bewegen()  Kopfbewegung nach Animationsregeln: Augen gehen voraus, kurzes Ausholen, Ueberschwingen, Einpendeln

Auftrag 11 (zusaetzlich; ohne die neuen Angaben laufen alle bisherigen Aufrufe Bild fuer Bild wie vorher – geprueft mit
skripte/14_gang_pruefen.py gegen qa/referenz/gang_basis_a10.json):
    laufe(..., anfang="anlauf", ende="stopp")   weicher Anlauf aus dem Stand und Schlussschritt in den Stand (nur Gaenge mit Abrollen:
                    AN_Gehen_Natur, Krampus-Stampfen "natur"). Der Schlussschritt: der vordere Fuss bleibt stehen, die Huefte bremst
                    gleichmaessig ab und zieht ueber ihn, der hintere Fuss schwingt angehoben nach vorn und setzt mit Geschwindigkeit null
                    auf; danach uebernimmt die Stehhaltung ohne Sprung. Vorher sprangen die Fuesse am Gangende in einem Bild in die
                    Stehhaltung (13,7 cm, gemessen).
    gehe()          der Produktionsgang: AN_Gehen_Natur mit Anlauf und Schlussschritt, Weg passend zu ganzen Schritten
    natuerlicher_weg()  Strecke, die eine Figur in einer Zeit mit 1,33 Schritten/s (Referenz) schafft
"""
import math
import bpy
from . import figur, naming

SCHRITT_GRAD = {"AN_Gehen": 27.0, "AN_Rennen": 42.0}
BEINLAENGE = 0.23            # Anteil der Koerperhoehe, mit dem die Schrittlaenge des Pendelgangs angesetzt ist
SCHRITTE_PRO_S = {"AN_Gehen_Natur": 1.33, "AN_Gehen": 1.33, "AN_Gehen_Bodenkontakt": 1.33, "AN_Rennen": 3.0}   # Referenz: Gehen 1,33 Schritte/s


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


def bein_umriss(rig, seite="L"):
    """Auftrag 10: alle Punkte eines Beins (Hose, Schuh ...) relativ zum Hueftgelenk in Skelett-Einheiten, x = nach vorn, z = nach oben
    (Ruhehaltung). Grundlage fuer das Abrollen: wie tief reicht das Bein bei einem Winkel unter die Huefte?"""
    arm = rig.data
    alt = arm.pose_position
    arm.pose_position = "REST"
    bpy.context.view_layer.update()
    try:
        knochen = f"bein.{seite}"
        inv = rig.matrix_world.inverted()
        h = arm.bones[knochen].head_local
        teile = [o for o in bpy.data.objects if o.type == "MESH" and o.parent == rig and o.parent_type == "BONE" and o.parent_bone == knochen]
        punkte = [inv @ (o.matrix_world @ v.co) for o in teile for v in o.data.vertices]
    finally:
        arm.pose_position = alt
        bpy.context.view_layer.update()
    return [(p.x - h.x, p.z - h.z) for p in punkte]


def bein_tiefe(umriss, grad):
    """Wie tief reicht das um `grad` geschwenkte Bein unter das Hueftgelenk (positiv = nach vorn, gegen den Uhrzeigersinn)?
    Bei schraegem Bein ist das nicht mehr der Punkt unter der Huefte, sondern Ferse (Bein vorn) oder Ballen (Bein hinten)."""
    w = math.radians(grad)
    c, s_ = math.cos(w), math.sin(w)
    return max(-(x * s_ + z * c) for x, z in umriss)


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


def gang_mit_bodenkontakt(rig, f, u, grad, l, anheben, hub="sinus", umrisse=None):
    """Setzt Beine und Huefte fuer Phase u (0 … 1 je Doppelschritt; linker Fuss setzt bei 0,25 auf, rechter bei 0,75 – wie beim Pendelgang).
    l = Beinlaenge (Skelett-Einheiten), anheben = Hoehe des Schwungfusses in der Mitte des Schwungs (Skelett-Einheiten).
    hub = "sinus" (hoechster Punkt in der Mitte des Schwungs) oder "frueh" (hebt gleich nach dem Abdruck ab, Auftrag 10).
    umrisse = {"L": bein_umriss(...), "R": ...} (Auftrag 10): Abrollen – die Huefte folgt dem TIEFSTEN Punkt des Standbeins
    (Ferse beim Aufsetzen, Ballen beim Abdruck), sodass kein Teil des Fusses unter den Boden taucht. Ohne umrisse wie bisher:
    der Punkt unter dem Hueftgelenk bleibt am Boden (Spitze und Ferse tauchen bei schraegem Bein etwas ein)."""
    phase = {"L": (u - 0.25) % 1.0, "R": (u - 0.75) % 1.0}
    winkel = {k: standbein_winkel(v, grad) for k, v in phase.items()}
    steh = "L" if phase["L"] < 0.5 else "R"
    hub_k = {}
    for k in ("L", "R"):
        w = 2.0 * (phase[k] - 0.5)
        if hub == "frueh":
            hub_k[k] = anheben * math.sin(math.pi * max(0.0, w) ** 0.75) if phase[k] > 0.5 else 0.0
        elif hub == "stampf":           # Auftrag 11: hebt schwer ab, hoechster Punkt spaet, faellt schnell auf den Boden (Stampfen)
            hub_k[k] = anheben * math.sin(math.pi * max(0.0, w) ** 1.6) if phase[k] > 0.5 else 0.0
        else:
            hub_k[k] = anheben * math.sin(math.pi * w) if phase[k] > 0.5 else 0.0
    if umrisse:                         # Fuss rollt ab: die Huefte steht so hoch, dass KEIN Teil eines Fusses (auch des abhebenden) unter den Boden reicht
        tiefe = max(bein_tiefe(umrisse[k], winkel[k]) - hub_k[k] for k in ("L", "R"))
        figur.hebe(rig, "wurzel", tiefe - bein_tiefe(umrisse[steh], 0.0), f)
    else:
        figur.hebe(rig, "wurzel", l * (math.cos(math.radians(winkel[steh])) - 1.0), f)    # Huefte sinkt, der Standfuss bleibt am Boden
    for k in ("L", "R"):
        figur.drehe(rig, f"bein.{k}", winkel[k], f)
        figur.hebe(rig, f"bein.{k}", hub_k[k], f)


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


def baue_gehen_natur(rig, schritt=2 * BEINLAENGE * math.sin(math.radians(27.0)), L=45, arm=15.0, wippen=0.038, anheben=0.022, punkte=45):
    """AN_Gehen_Natur (Auftrag 10): fester Standfuss wie AN_Gehen_Bodenkontakt, dazu die Koerpermechanik eines echten Gangs."""
    H = rig["koerperhoehe"]
    l = beinlaenge(rig)
    grad = math.degrees(math.asin(min(0.95, schritt * H / (2.0 * l))))
    umrisse = {k: bein_umriss(rig, k) for k in ("L", "R")}                  # Abrollen ueber Ferse und Ballen (vor _beginne: Ruhehaltung messen)
    senkung = max(bein_tiefe(umrisse["L"], 0.0) - bein_tiefe(umrisse["L"], g) for g in (-grad, -grad / 2, 0.0, grad / 2, grad))
    extra = max(0.0, wippen * H - senkung)                                    # was die abrollende Huefte nicht schon an Wippen liefert
    act = _beginne(rig, "AN_Gehen_Natur")
    for i in range(punkte + 1):
        u = i / punkte; f = L * u; p = 2 * math.pi * u
        gang_mit_bodenkontakt(rig, f, u, grad, l, anheben * H, hub="frueh", umrisse=umrisse)
        nick = math.sin(2 * p - 2 * math.pi * 0.25 * 2 - 0.6)              # Oberkoerper nickt einmal je Schritt, kurz nach dem Aufsetzen am tiefsten
        s_lag = math.sin(p - 2 * math.pi * 0.05)                           # Arme schwingen 5 % des Zyklus verzoegert nach
        figur.drehe(rig, "arm.L", -arm * s_lag + 2.0, f)
        figur.drehe(rig, "arm.R", arm * s_lag + 2.0, f)
        senk = math.sin(p - 2 * math.pi * 0.03)                            # Gewicht uebernehmen: tiefster Punkt knapp nach dem Aufsetzen
        figur.hebe(rig, "koerper", -extra * senk * senk, f)
        figur.drehe(rig, "koerper", -2.5 + 1.2 * nick, f)                  # leicht vorgeneigt (Blick nach rechts: negativ = nach vorn)
        figur.drehe(rig, "kopf", 2.0 - 0.7 * 1.2 * nick + 0.6 * math.sin(2 * p - 1.2), f)   # Kopf gleicht das Nicken weitgehend aus
        figur.drehe(rig, "schal", 3.0 + 7.0 * math.sin(2 * p - 1.6), f)    # Schal schleppt nach
    act["schritt_m"] = schritt * H
    act["bein_grad"] = round(grad, 2)
    act["abrollen"] = True                        # Auftrag 11: Kenndaten fuer Anlauf und Schlussschritt (aendern die Bewegung nicht)
    act["anheben_m"] = anheben * H
    act["hub"] = "frueh"
    return _beende(rig, act, L, True)


def aktive_aktion_sichern(rig):
    """Das Bauen einer Aktion (_beginne/_beende) loest die aktive Aktion des Skeletts – darin liegen z. B. die Wege aus laufe()
    und Blick-Schluessel. Vorher sichern, danach mit aktive_aktion_zurueck() wieder anhaengen."""
    ad = rig.animation_data
    return (ad.action, getattr(ad, "action_slot", None)) if ad else (None, None)


def aktive_aktion_zurueck(rig, gesichert):
    if gesichert[0] is not None:
        rig.animation_data.action = gesichert[0]
        if gesichert[1] is not None:
            rig.animation_data.action_slot = gesichert[1]


def _pose_aktion(rig, name, laenge, spuren, schleife=False):
    """Kleine Aktion aus Stuetzpunkten: spuren = {knochen: [(bild, grad), ...]} oder {("hebe", knochen): [(bild, Anteil der Koerperhoehe), ...]}."""
    H = rig["koerperhoehe"]
    act = _beginne(rig, name)
    for ziel, punkte in spuren.items():
        for f, w in punkte:
            if isinstance(ziel, tuple):
                figur.hebe(rig, ziel[1], w * H, f)
            else:
                figur.drehe(rig, ziel, w, f)
    return _beende(rig, act, laenge, schleife)


def baue_abwehr(rig):
    return _pose_aktion(rig, "AN_Abwehr", 16, {"arm.L": [(0, 0), (5, 112), (10, 100), (16, 104)], "arm.R": [(0, 0), (6, 96), (11, 86), (16, 90)],
                                               "koerper": [(0, 0), (5, 6), (16, 4.5)], "kopf": [(0, 0), (5, 7), (16, 5)]})


def baue_ducken(rig):
    return _pose_aktion(rig, "AN_Ducken", 14, {("hebe", "koerper"): [(0, 0.0), (6, -0.055), (10, -0.045), (14, -0.048)],
                                               "koerper": [(0, 0), (6, -10), (14, -8)], "kopf": [(0, 0), (6, -9), (14, -7)],
                                               "arm.L": [(0, 0), (6, 150), (10, 140), (14, 143)], "arm.R": [(0, 0), (7, 138), (11, 128), (14, 131)]})


def baue_zurueckweichen(rig):
    return _pose_aktion(rig, "AN_Zurueckweichen", 18, {"koerper": [(0, 0), (6, 9), (12, 7), (18, 7.5)], "kopf": [(0, 0), (5, 9), (18, 6)],
                                                       "arm.L": [(0, 0), (6, 64), (12, 56), (18, 58)], "arm.R": [(0, 0), (6, -34), (18, -28)]})


def baue_winken(rig):
    pts = [(0, 0), (8, 150)] + [(8 + 4 * k, 150 + (16 if k % 2 else -16)) for k in range(1, 6)] + [(30, 150), (36, 0)]
    return _pose_aktion(rig, "AN_Winken", 36, {"arm.L": pts, "kopf": [(0, 0), (8, 3), (30, 3), (36, 0)]})


def baue_nicken(rig):
    return _pose_aktion(rig, "AN_Nicken", 20, {"kopf": [(0, 0), (4, -8), (8, 1), (12, -6), (16, 0.5), (20, 0)]})


def baue_zittern(rig):
    spuren = {"koerper": [], "kopf": [], "arm.L": [], "arm.R": []}
    for i in range(13):
        f = 24 * i / 12
        spuren["koerper"].append((f, 1.2 * math.sin(2 * math.pi * 6 * i / 12)))
        spuren["kopf"].append((f, 1.6 * math.sin(2 * math.pi * 6 * i / 12 + 1.1)))
        spuren["arm.L"].append((f, 4.0 + 2.2 * math.sin(2 * math.pi * 6 * i / 12 + 2.0)))
        spuren["arm.R"].append((f, -4.0 + 2.2 * math.sin(2 * math.pi * 6 * i / 12 + 0.4)))
    return _pose_aktion(rig, "AN_Zittern", 24, spuren, schleife=True)


def baue_keuchen(rig):
    spuren = {("hebe", "koerper"): [], "koerper": [], "kopf": []}
    for i in range(9):
        f = 30 * i / 8; p = 2 * math.pi * i / 8
        spuren[("hebe", "koerper")].append((f, 0.012 * math.sin(p)))
        spuren["koerper"].append((f, -3.0 + 1.6 * math.sin(p - 0.4)))
        spuren["kopf"].append((f, -2.0 + 2.4 * math.sin(p - 0.9)))
    return _pose_aktion(rig, "AN_Keuchen", 30, spuren, schleife=True)


def kopf_bewegen(rig, grad, bild, dauer=10, blick_ziel=None, augen_voraus=2):
    """Natuerliche Kopfbewegung (Auftrag 10) als Geste ueber der laufenden Bewegung: kurzes Ausholen in die Gegenrichtung (12 %),
    Hauptbewegung mit Ueberschwingen (+8 %), Einpendeln auf `grad`. Mit blick_ziel gehen die Augen `augen_voraus` Bilder vorher los
    (Figur: figur.blick, Wert -1 … 1)."""
    if blick_ziel is not None:
        g = bpy.data.objects.get(naming.name("FA", rig["studio_figur"], teil="Gesicht"))
        if g is not None:
            g.keyframe_insert("location", frame=bild - augen_voraus)
        figur.blick(rig, blick_ziel, bild + 1)
    name = f"AN_Kopf_{rig['studio_figur']}_{int(bild)}"
    gesichert = aktive_aktion_sichern(rig)
    act = _beginne(rig, name)
    for f, w in ((0, 0.0), (0.2 * dauer, -0.12 * grad), (0.72 * dauer, 1.08 * grad), (dauer, grad)):
        figur.drehe(rig, "kopf", w, f)
    act = _beende(rig, act, dauer, False)
    aktive_aktion_zurueck(rig, gesichert)
    act["geste"] = True
    return spiele(rig, act, bild, 1.0, 1.0, halten=True, ueberlagern=True)


ALLE = {"AN_Stehen": baue_stehen, "AN_Gehen": baue_gehen, "AN_Rennen": baue_rennen, "AN_Zeigen": baue_zeigen, "AN_Erschrecken": baue_erschrecken,
        "AN_Gehen_Bodenkontakt": baue_gehen_bodenkontakt,
        "AN_Gehen_Natur": baue_gehen_natur, "AN_Abwehr": baue_abwehr, "AN_Ducken": baue_ducken, "AN_Zurueckweichen": baue_zurueckweichen,
        "AN_Winken": baue_winken, "AN_Nicken": baue_nicken, "AN_Zittern": baue_zittern, "AN_Keuchen": baue_keuchen}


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


def laufe(rig, x0, x1, bild0, bild1, aktion="AN_Gehen", tiefe=None, anfang=None, ende=None):
    """Laesst die Figur von x0 nach x1 gehen. Das Schritt-Tempo wird so gewaehlt, dass die Schrittlaenge zur Strecke passt.

    Beim Pendelgang AN_Gehen stimmt das nur im Mittel – innerhalb jedes Schritts rutscht der Standfuss vor und zurueck.
    Mit aktion="AN_Gehen_Bodenkontakt" bleibt der Standfuss stehen (gleiche Schrittzahl).
    Auftrag 11: anfang="anlauf" und/oder ende="stopp" (nur AN_Gehen_Natur) -> gehe_weich(): weicher Uebergang aus dem und in den Stand.
    Ohne diese Angaben ist laufe() unveraendert (Standard bleibt AN_Gehen, damit alte Projekte gleich bleiben)."""
    if anfang or ende:
        return gehe_weich(rig, x0, x1, bild0, bild1, aktion=aktion, anfang=anfang, ende=ende, tiefe=tiefe)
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


# ------------------------------------------------------------------ Uebergaenge Stehen <-> Gehen (Auftrag 11)
BEIN_PFADE = ('pose.bones["bein.L"]', 'pose.bones["bein.R"]', 'pose.bones["wurzel"]')


def _werte_aus_aktion(act, rig, bild):
    """{(data_path, index): Wert} aller Kurven einer Aktion an einem Aktionsbild (Schleifen-Modifikatoren werden mit ausgewertet)."""
    return {(fc.data_path, fc.array_index): fc.evaluate(bild) for fc in _kurven(act, rig)} if act is not None else {}


def _ruhe_werte(rig, ruhe_act, bild):
    """Werte der Ruhe-Aktion genau so, wie ihr Streifen sie im Bild `bild` abspielt (damit der Uebergang ohne Sprung anschliesst)."""
    if ruhe_act is None:
        return {}
    ad = rig.animation_data
    for spur in (ad.nla_tracks if ad else []):
        for st in spur.strips:
            if st.action == ruhe_act and st.frame_start <= bild <= st.frame_end:
                lang = max(1e-6, st.action_frame_end - st.action_frame_start)
                return _werte_aus_aktion(ruhe_act, rig, st.action_frame_start + ((bild - st.frame_start) / max(1e-6, st.scale)) % lang)
    return _werte_aus_aktion(ruhe_act, rig, 0.0)


def _hub_profil(tau, art):
    if art == "frueh":
        return math.sin(math.pi * tau ** 0.75)
    if art == "stampf":
        return math.sin(math.pi * tau ** 1.6)
    return math.sin(math.pi * tau)


def uebergangsphase(art, steh):
    """Gangphase, in der ein Uebergang an den Gang anschliesst. Links setzt bei 0,25 auf, rechts bei 0,75.
    stopp: beginnt im Aufsatz des Standfusses `steh`. anlauf: endet im Aufsatz des anderen (schwingenden) Fusses."""
    vorn = steh if art == "stopp" else ("R" if steh == "L" else "L")
    return 0.25 if vorn == "L" else 0.75


def baue_uebergang(rig, gang, art, dauer, ruhe=None, bild=None, name=None, bremsen=True, steh="L"):
    """Anlauf oder Schlussschritt (Auftrag 11) zu einem Gang mit Abrollen. Gibt (Aktion, d) zurueck; d = Weg der Wurzel in Skelett-Einheiten.

    art = "stopp":  beginnt im Fersenaufsatz des Fusses `steh` (links: Gangphase 0,25, rechts: 0,75). Dieser Fuss bleibt stehen, die
                    Huefte bremst gleichmaessig von Gangtempo auf null und zieht ueber ihn (Weg d = l * sin(Beinwinkel)), der andere Fuss
                    schwingt angehoben nach vorn neben ihn und setzt mit Geschwindigkeit null auf. Endet in der Stehhaltung.
    art = "anlauf": das Spiegelbild: aus der Stehhaltung beschleunigt die Huefte, der Fuss `steh` bleibt stehen (wird zum hinteren Fuss),
                    der andere schwingt nach vorn und setzt im Gangtempo auf – dort beginnt der Gang (Phase nach uebergangsphase()).
    Die Huefte folgt dem tiefsten Punkt beider Beine (Abrollen) wie im Gang. Oberkoerper, Arme, Kopf, Schal gleiten weich von der
    Gangpose in die Ruhepose (ruhe = Aktion, die danach bzw. davor laeuft; bild = Bild, in dem sie anschliesst). bremsen: Oberkoerper
    lehnt sich beim Stopp kurz zurueck bzw. beim Anlauf vor (nur Figuren im Profil, nicht frontale Monster)."""
    act = bpy.data.actions[gang] if isinstance(gang, str) else gang
    ruhe_act = bpy.data.actions.get(ruhe) if isinstance(ruhe, str) else ruhe
    schwung = "R" if steh == "L" else "L"
    l = beinlaenge(rig)
    grad = float(act["bein_grad"])
    d = l * math.sin(math.radians(grad))
    umrisse = {k: bein_umriss(rig, k) for k in ("L", "R")}
    anheben = float(act.get("anheben_m", 0.0))
    L = act.get("laenge", 45)
    phase = uebergangsphase(art, steh)
    gang_w = _werte_aus_aktion(act, rig, phase * L)
    ruhe_w = _ruhe_werte(rig, ruhe_act, bild) if bild is not None else _werte_aus_aktion(ruhe_act, rig, 0.0)
    oben = [k for k in gang_w if not k[0].startswith(BEIN_PFADE)]
    t0 = {k: bein_tiefe(umrisse[k], 0.0) for k in ("L", "R")}
    # Bezugstiefe der Huefte: im Gang die Ruhetiefe des Standbeins (Phase 0,25: links, Phase 0,75: rechts), im Stand die des tieferen Beins
    gang_steh = "L" if phase == 0.25 else "R"
    bezug0, bezug1 = (t0[gang_steh], max(t0.values())) if art == "stopp" else (max(t0.values()), t0[gang_steh])
    dreh = None
    if bremsen and "koerper" in rig["achsen"]:
        i_k, s_k = rig["achsen"]["koerper"]["tiefe"]
        dreh = ('pose.bones["koerper"].rotation_euler', i_k, s_k)
    gesichert = aktive_aktion_sichern(rig)
    neu = _beginne(rig, name or f"{act.name}_{'Stopp' if art == 'stopp' else 'Anlauf'}")
    for i in range(dauer + 1):
        tau = i / dauer
        glatt = 3 * tau ** 2 - 2 * tau ** 3
        if art == "stopp":
            X = d * (2 * tau - tau * tau)                                   # gleichmaessig abbremsen: Tempo am Anfang = Gangtempo
            fuss_steh, fuss_schwung = d, -d + 2 * d * glatt
        else:
            X = d * tau * tau                                               # gleichmaessig beschleunigen: Tempo am Ende = Gangtempo
            fuss_steh, fuss_schwung = 0.0, 2 * d * glatt
        w_steh = math.degrees(math.asin(max(-1.0, min(1.0, (fuss_steh - X) / l))))
        w_schwung = math.degrees(math.asin(max(-1.0, min(1.0, (fuss_schwung - X) / l))))
        hub = anheben * _hub_profil(tau, act.get("hub", "sinus"))
        tiefe = max(bein_tiefe(umrisse[steh], w_steh), bein_tiefe(umrisse[schwung], w_schwung) - hub)
        figur.hebe(rig, "wurzel", tiefe - (bezug0 + (bezug1 - bezug0) * glatt), i)
        figur.drehe(rig, f"bein.{steh}", w_steh, i); figur.hebe(rig, f"bein.{steh}", 0.0, i)
        figur.drehe(rig, f"bein.{schwung}", w_schwung, i); figur.hebe(rig, f"bein.{schwung}", hub, i)
        for (pfad, idx) in oben:
            v0, v1 = (gang_w[(pfad, idx)], ruhe_w.get((pfad, idx), 0.0)) if art == "stopp" else (ruhe_w.get((pfad, idx), 0.0), gang_w[(pfad, idx)])
            v = v0 + (v1 - v0) * glatt
            if dreh and pfad == dreh[0] and idx == dreh[1]:
                v += -math.radians((2.0 if art == "stopp" else -2.0) * math.sin(math.pi * tau)) * dreh[2]
            ziel = rig.path_resolve(pfad)
            ziel[idx] = v
            rig.keyframe_insert(data_path=pfad, index=idx, frame=i)
    neu = _beende(rig, neu, dauer, False)
    aktive_aktion_zurueck(rig, gesichert)
    neu["uebergang"] = art
    return neu, d


def natuerlicher_weg(rig, sekunden, aktion="AN_Gehen_Natur", weich=True):
    """Strecke in Metern, die die Figur in `sekunden` mit natuerlicher Schrittfrequenz schafft (Gehen 1,33 Schritte/s laut Referenz).
    weich=True: mit Anlauf und Schlussschritt – beide brauchen die Zeit eines Schritts, legen aber nur einen halben zurueck,
    daher (Schritte - 1) * Schrittlaenge."""
    act = bpy.data.actions[aktion]
    schritt = act["schritt_m"] * abs(rig.scale.z) if "schritt_m" in act else \
        2 * BEINLAENGE * rig["koerperhoehe"] * abs(rig.scale.z) * math.sin(math.radians(SCHRITT_GRAD.get(aktion, 27.0)))   # wie laufe() rechnet
    schritte = max(2, int(math.floor(SCHRITTE_PRO_S.get(aktion, 1.33) * sekunden + 0.5)))
    return schritt * (schritte - 1 if weich else schritte)


def gehe_weich(rig, x0, x1, bild0, bild1, aktion="AN_Gehen_Natur", anfang="anlauf", ende="stopp", spiegeln=True, ruhe="AN_Stehen", bremsen=True, tiefe=None):
    """Gang mit Anlauf und/oder Schlussschritt (Auftrag 11). bild0 … bild1 umfasst ALLES: Anlauf, Gang, Schlussschritt.
    Mit ende="stopp" wird die Strecke auf ganze Schritte gebracht (der Gang endet im Fersenaufsatz) – das Ergebnis nennt das wirkliche
    Ziel x_ende. spiegeln=False fuer frontale Monster (Richtung steckt dann im Vorzeichen des Beinwinkels der Aktion).
    Rueckgabe: x_ende, bild_gang (Beginn/Ende des Gangteils), bild_steht, dauer_uebergang, zyklen, tempo, schritte_pro_s."""
    act = bpy.data.actions[aktion] if isinstance(aktion, str) else aktion
    if not act.get("abrollen"):
        raise ValueError(f"{act.name}: Anlauf und Schlussschritt gibt es nur fuer Gaenge mit Abrollen (AN_Gehen_Natur, Krampus 'natur')")
    sc = bpy.context.scene
    richt = 1 if x1 >= x0 else -1
    groesse = abs(rig.matrix_world.to_scale().z)
    d_skelett = beinlaenge(rig) * math.sin(math.radians(float(act["bein_grad"])))
    dw = abs(d_skelett) * groesse                                       # Weg eines Uebergangs in Metern = ein Viertel Doppelschritt
    zyklus = 4 * dw
    a, e = (1 if anfang else 0), (1 if ende else 0)
    phase0 = uebergangsphase("anlauf", "L") if anfang else 0.0          # Anlauf: links bleibt stehen, rechts schwingt zuerst (Phase 0,75)
    zyklen = max(0.0, (abs(x1 - x0) - (a + e) * dw) / zyklus)
    if e:                                                                # Gang endet in einem Fersenaufsatz: Zyklen auf halbe Doppelschritte
        o = 0.0 if a else 0.25                                           # (mit Anlauf) bzw. auf 0,25 + halbe (ohne) bringen
        zyklen = max(o, math.floor((zyklen - o) * 2 + 0.5) / 2 + o)
    phase1 = (phase0 + zyklen) % 1.0
    steh_stopp = "L" if abs(phase1 - 0.25) < 1e-6 else "R"
    W = zyklen * zyklus
    F = bild1 - bild0
    dauer = int(round(2 * dw * F / (W + 2 * dw * (a + e)))) if (a + e) else 0
    dauer = max(6, min(dauer, (F - 8) // max(1, a + e))) if (a + e) else 0
    g0, g1 = bild0 + a * dauer, bild1 - e * dauer
    if spiegeln:
        figur.richtung(rig, richt, bild0)
    out = {"aktion": act.name, "dauer_uebergang": dauer, "zyklen": round(zyklen, 3), "schritte_gesamt": int(round(2 * zyklen)) + a + e,
           "stopp_standfuss": steh_stopp if e else None}
    if a:
        an, _ = baue_uebergang(rig, act, "anlauf", dauer, ruhe=ruhe, bild=bild0, name=f"{act.name}_Anlauf_{rig.name}_{int(bild0)}", bremsen=bremsen, steh="L")
    if e:
        stopp, _ = baue_uebergang(rig, act, "stopp", dauer, ruhe=ruhe, bild=bild1, name=f"{act.name}_Stopp_{rig.name}_{int(g1)}", bremsen=bremsen,
                                  steh=steh_stopp)
    y = rig.location.y if tiefe is None else tiefe
    z = rig.location.z
    xa = x0 + richt * a * dw
    xb = xa + richt * W
    schluessel = []
    if a:
        schluessel += [(bild0 + i, x0 + richt * dw * (i / dauer) ** 2) for i in range(dauer)]
    schluessel += [(g0, xa), (g1, xb)]
    if e:
        schluessel += [(g1 + i, xb + richt * dw * (2 * (i / dauer) - (i / dauer) ** 2)) for i in range(1, dauer + 1)]
    for f, x in schluessel:
        rig.location = (x, y, z)
        rig.keyframe_insert("location", frame=f)
    ad = rig.animation_data
    for layer in (ad.action.layers if ad and ad.action else []):
        for strip in layer.strips:
            bag = strip.channelbag(ad.action_slot) if ad.action_slot else None
            for fc in (bag.fcurves if bag else []):
                if fc.data_path == "location":
                    for kp in fc.keyframe_points:
                        if bild0 - 0.5 <= kp.co.x <= bild1 + 0.5:
                            kp.interpolation = "LINEAR"
    if a:
        spiele(rig, an, bild0, 1.0, 1.0, halten=False)
    L = act.get("laenge", 45)
    tempo = zyklen * L / max(1, g1 - g0)
    spur = rig.animation_data.nla_tracks.new()
    spur.name = f"{act.name}@{int(g0)}"
    st = spur.strips.new(act.name, int(g0), act)
    if hasattr(st, "action_slot") and st.action_slot is None and len(act.slots):
        st.action_slot = act.slots[0]
    st.action_frame_end = phase0 * L + L
    st.action_frame_start = phase0 * L
    st.repeat = max(0.01, zyklen)
    st.scale = 1.0 / max(1e-6, tempo)
    st.extrapolation = "NOTHING"
    st.blend_type = "REPLACE"
    st.use_auto_blend = False
    if e:
        spiele(rig, stopp, g1, 1.0, 1.0, halten=False)
    out.update({"x_ende": round(xb + richt * e * dw, 4), "bild_gang": (int(g0), int(g1)), "bild_steht": int(g1 + dauer) if e else None,
                "tempo": round(tempo, 3), "schritte_pro_s": round(2 * zyklen / ((g1 - g0) / sc.render.fps), 2) if g1 > g0 else 0.0,
                "streifen": st.name, "gang_streifen_ende": round(st.frame_end, 3)})
    return out


def gehe(rig, x0, x1, bild0, bild1, tiefe=None):
    """Der Produktionsgang (Auftrag 11): AN_Gehen_Natur mit Anlauf aus dem Stand und Schlussschritt in den Stand."""
    return gehe_weich(rig, x0, x1, bild0, bild1, aktion="AN_Gehen_Natur", anfang="anlauf", ende="stopp", tiefe=tiefe)


def pose_aus_aktion(rig, aktion, bild):
    """Stellt die Figur in die Pose, die eine Aktion an einem bestimmten Bild hat (fuer Standbilder und Figurenblaetter)."""
    act = bpy.data.actions[aktion] if isinstance(aktion, str) else aktion
    for fc in _kurven(act, rig):
        try:
            ziel = rig.path_resolve(fc.data_path)
        except ValueError:
            continue
        ziel[fc.array_index] = fc.evaluate(bild)
