"""Bewegungen der Monster – jede Kreatur hat ihre eigene Fortbewegung (Style-Bible, Abschnitt Animationsstil).

    Mittagsfrau   gleitet knapp ueber dem Boden, pendelt wie an einem Faden, neigt den Kopf, hebt die Sichel
    Krampus       stampft schwer und wiegt sich, Glocken und Zunge schwingen nach, er schuettelt die Rute
    Nachtkrapp    huepft wie ein Vogel, ruckt mit dem Kopf, breitet die Schwingen aus

Zwei Arten von Aktionen (Bildzahlen bei 30 Bildern/s):

    Schleifen   AN_<Monster>_Stehen, _Schweben, _Stampfen, _Huepfen   – laufen nahtlos im Kreis; der Wechsel von einer
                Schleife zur naechsten wird ueber einige Bilder weich ueberblendet (ruhe() nach bewege()).
    Gesten      AN_<Monster>_Kopfneigen, _Sichelheben, _Drohen, _Zungenschlag, _Schwingen, _Kopfruck, _Kopfzucken, _Picken;
                weich (Auftrag 09): AN_Nachtkrapp_Kopfruck_weich, AN_Nachtkrapp_Kopfneigen (fuer Grossaufnahmen)
                – werden UEBER eine Schleife gelegt (geste()): ihre Werte addieren sich, die Endhaltung bleibt stehen.

Krampus mit festem Huf (Auftrag 09): bewege(krampus, ..., bodenkontakt=True) baut AN_Krampus_Stampfen_Bodenkontakt passend
zur Strecke – der Standhuf bleibt stehen, der Schwunghuf hebt ab. Beim Sinus-Stampfen glitten die Hufe in "Drei Wesen"
bis zu 37 cm ueber den Boden (qa/videoanalyse.py, Fund "rutschen").

Der Blick (Iris und Pupille beider Augen) wird direkt gesetzt: blick(rig, x, z, bild).
Die Augen bleiben dabei immer weit offen – es gibt bewusst kein Blinzeln (Stilregel und Referenz).
"""
import math
import bpy
from . import bewegung, figur

D, H = figur.drehe, figur.hebe


# ------------------------------------------------------------------ Grundbausteine
def schiebe(rig, knochen, dx, dz, bild=None):
    """Verschiebt einen Knochen in der Bildebene (Meter, aus Kamerasicht: dx nach rechts, dz nach oben)."""
    a = rig["achsen"][knochen]
    pb = rig.pose.bones[knochen]
    loc = list(pb.location)
    loc[a["quer"][0]] = dx * a["quer"][1]
    loc[a["hoch"][0]] = dz * a["hoch"][1]
    pb.location = loc
    if bild is not None:
        pb.keyframe_insert("location", frame=bild)


def blick(rig, x=0.0, z=0.0, bild=None, dauer=3):
    """Blickrichtung: x und z von -1 bis 1 (aus Kamerasicht x > 0 = nach rechts, z > 0 = nach oben).

    Bei 1 sitzt die Iris so weit am Rand, dass das Weisse gerade noch rundum sichtbar bleibt (rig["blick_max"]).
    Mit bild springt der Blick in `dauer` Bildern dorthin – Augen bewegen sich ruckartig, nie gleitend.
    """
    m = rig["blick_max"]
    x, z = max(-1.0, min(1.0, x)), max(-1.0, min(1.0, z))
    if bild is not None and dauer > 0:
        schiebe(rig, "blick", rig.get("blick_x", 0.0) * m, rig.get("blick_z", 0.0) * m, bild - dauer)
    schiebe(rig, "blick", x * m, z * m, bild)
    rig["blick_x"], rig["blick_z"] = x, z


def _schleife(rig, name, laenge, fn, punkte=12):
    act = bewegung._beginne(rig, name)
    for i in range(punkte + 1):
        fn(laenge * i / punkte, 2 * math.pi * i / punkte)
    return bewegung._beende(rig, act, laenge, True)


def _geste(rig, name, laenge, spuren):
    """spuren: {knochen: [(bild, grad), ...]} oder {("hebe", knochen): [(bild, meter), ...]}"""
    act = bewegung._beginne(rig, name)
    for ziel, punkte in spuren.items():
        for f, w in punkte:
            if isinstance(ziel, tuple):
                H(rig, ziel[1], w, f)
            else:
                D(rig, ziel, w, f)
    act = bewegung._beende(rig, act, laenge, False)
    act["geste"] = True
    return act


def _hart(act, rig, knochen):
    """Macht die Kurven eines Knochens ruckartig: flache Haltephasen ohne Ueberschwingen (Vogelkopf)."""
    for fc in bewegung._kurven(act, rig):
        if f'"{knochen}"' in fc.data_path:
            for kp in fc.keyframe_points:
                kp.handle_left_type = kp.handle_right_type = "VECTOR"
            fc.update()


# ------------------------------------------------------------------ Mittagsfrau
def _mittagsfrau(rig):
    def schweben(f, p):
        H(rig, "koerper", 0.035 * math.sin(p), f)
        D(rig, "koerper", 1.7 * math.sin(p - 0.5), f)
        D(rig, "kopf", -1.3 * math.sin(p - 0.2), f)
        D(rig, "haar", 2.0 * math.sin(p - 1.2), f)
        D(rig, "arm.L", 2.6 * math.sin(p - 0.9), f)
        D(rig, "arm.R", 2.0 * math.sin(p - 1.4), f)
    return [
        _schleife(rig, "AN_Mittagsfrau_Schweben", 120, schweben),
        _geste(rig, "AN_Mittagsfrau_Kopfneigen", 20, {"kopf": [(0, 0), (9, 19), (14, 15.5), (20, 16.5)], "haar": [(0, 0), (11, -9), (20, -7)]}),
        _geste(rig, "AN_Mittagsfrau_Sichelheben", 24, {"arm.R": [(0, 0), (4, 6), (15, -76), (19, -68), (24, -71)], "koerper": [(0, 0), (15, -1.5), (24, -1.0)]}),
        # Auftrag 10: weitere eigene Bewegungen
        _geste(rig, "AN_Mittagsfrau_Sichelschwung", 30, {"arm.R": [(0, 0), (6, -60), (12, -86), (17, 14), (21, 6), (30, -6)], "koerper": [(0, 0), (12, -2.5), (17, 3.0), (30, 1.0)],
                                                         "haar": [(0, 0), (14, -6), (19, 8), (30, 2)]}),
        _geste(rig, "AN_Mittagsfrau_Zeigen", 18, {"arm.L": [(0, 0), (8, 62), (12, 55), (18, 58)], "kopf": [(0, 0), (8, -4), (18, -3)]}),
        _geste(rig, "AN_Mittagsfrau_Lauern", 40, {"koerper": [(0, 0), (20, 5.5), (40, 4.5)], "kopf": [(0, 0), (16, 13), (24, 10.5), (40, 11.5)], "haar": [(0, 0), (20, -5), (40, -4)]}),
    ]


# ------------------------------------------------------------------ Krampus
def _krampus(rig):
    def stehen(f, p):
        H(rig, "koerper", 0.012 * math.sin(p), f)
        D(rig, "kopf", 1.6 * math.sin(p - 0.4), f)
        D(rig, "zunge", 6.0 * math.sin(2 * p - 0.7), f)
        D(rig, "arm.R", 1.6 * math.sin(3 * p), f)
        D(rig, "arm.L", 1.5 * math.sin(p - 0.8), f)
        D(rig, "glocken", 2.0 * math.sin(p - 1.0), f)
        for k in ("bein.L", "bein.R"):                           # Beine stehen gerade und am Boden – auch nach einem Gang mit angehobenem Schwunghuf
            D(rig, k, 0.0, f); H(rig, k, 0.0, f)
        H(rig, "wurzel", 0.0, f)

    def stampfen(f, p):
        s = math.sin(p)
        D(rig, "bein.L", 17.0 * s, f)
        D(rig, "bein.R", -17.0 * s, f)
        H(rig, "koerper", -0.055 * s * s, f)                      # sackt bei jedem Auftritt ein
        D(rig, "koerper", 3.2 * math.sin(p - 0.3), f)             # wiegt sich von Seite zu Seite
        D(rig, "kopf", -2.6 * math.sin(p - 0.5), f)
        D(rig, "arm.L", -9.0 * s, f)
        D(rig, "arm.R", 6.0 * math.sin(p + 0.6), f)
        D(rig, "glocken", 11.0 * math.sin(p - 0.9), f)            # Glocken und Zunge haengen nach
        D(rig, "zunge", 12.0 * math.sin(p - 1.2), f)
    return [
        _schleife(rig, "AN_Krampus_Stehen", 90, stehen),
        _schleife(rig, "AN_Krampus_Stampfen", 40, stampfen, punkte=16),
        _geste(rig, "AN_Krampus_Drohen", 34, {"arm.R": [(0, 0), (6, -20), (10, -9), (14, -23), (18, -10), (22, -24), (26, -12), (34, -16)],
                                              "kopf": [(0, 0), (8, 6), (34, 4)], "koerper": [(0, 0), (8, -2.5), (34, -1.5)]}),
        _geste(rig, "AN_Krampus_Zungenschlag", 26, {"zunge": [(0, 0), (5, 24), (11, -20), (17, 13), (22, -6), (26, 0)]}),
        # Auftrag 10: weitere eigene Bewegungen
        _geste(rig, "AN_Krampus_Kette_rasseln", 24, {"arm.L": [(0, 0), (3, 12), (7, -6), (11, 10), (15, -4), (19, 8), (24, 0)], "glocken": [(0, 0), (5, 12), (10, -9), (15, 8), (24, 0)]}),
        _geste(rig, "AN_Krampus_Bruellen", 30, {"kopf": [(0, 0), (6, -9), (14, 9), (22, 6), (30, 6.5)], "koerper": [(0, 0), (6, -3), (14, 4), (30, 2.5)],
                                                 "zunge": [(0, 0), (10, 22), (18, 14), (30, 12)]}),
        _geste(rig, "AN_Krampus_Schnueffeln", 24, {"kopf": [(0, 0), (3, 5), (6, 0.5), (9, 5), (12, 0.5), (15, 5), (18, 0.5), (24, 0)]}),
        _geste(rig, "AN_Krampus_Ducken", 30, {("hebe", "koerper"): [(0, 0.0), (10, -0.08), (30, -0.065)], "koerper": [(0, 0), (10, 7.5), (30, 6.0)], "kopf": [(0, 0), (12, -5), (30, -4)]}),
    ]


# ------------------------------------------------------------------ Nachtkrapp
def _nachtkrapp(rig):
    def stehen(f, p):
        H(rig, "koerper", 0.010 * math.sin(p), f)
        D(rig, "fluegel.L", 1.6 * math.sin(p - 0.6), f)
        D(rig, "fluegel.R", -1.6 * math.sin(p - 0.6), f)
        D(rig, "schwanz", 3.0 * math.sin(p - 1.0), f)
    stehen_act = _schleife(rig, "AN_Nachtkrapp_Stehen", 96, stehen)

    def huepfen(f, p):
        luft = math.sin(p / 2) ** 2                               # 0 am Boden, 1 am hoechsten Punkt
        H(rig, "wurzel", 0.24 * math.sin(p / 2), f)
        D(rig, "bein.L", 13.0 * luft, f)
        D(rig, "bein.R", -13.0 * luft, f)
        D(rig, "fluegel.L", 15.0 * luft, f)
        D(rig, "fluegel.R", -15.0 * luft, f)
        D(rig, "schwanz", 9.0 * math.sin(p), f)
        D(rig, "koerper", -3.0 * math.sin(p), f)
        D(rig, "kopf", 5.0 * math.sin(p), f)
    huepfen_act = _schleife(rig, "AN_Nachtkrapp_Huepfen", 16, huepfen, punkte=8)

    ruck = _geste(rig, "AN_Nachtkrapp_Kopfruck", 44, {"kopf": [(0, 0), (3, 15), (16, 15), (19, -11), (33, -11), (36, 13), (44, 13)]})
    _hart(ruck, rig, "kopf")
    # Fuer Grossaufnahmen: dieselbe Vogelbewegung, aber klein. Ein Ruck von 15 Grad verschiebt in der Grossaufnahme das ganze Bild
    # und wirkt wie ein harter Schnitt (gemessen in der ersten Endabnahme von "Drei Wesen").
    zucken = _geste(rig, "AN_Nachtkrapp_Kopfzucken", 36, {"kopf": [(0, 0), (2, 5), (13, 5), (15, -4), (26, -4), (28, 4), (36, 4)]})
    _hart(zucken, rig, "kopf")
    # Weiche Fassungen (Auftrag 09): Die harten Rucke springen in der Grossaufnahme um 6 % der Bildbreite in einem Bild
    # (gemessen mit qa/videoanalyse.py). Weich = gleiche Stellungen, aber mit Anlauf und Auslauf ueber 5 Bilder.
    weich = _geste(rig, "AN_Nachtkrapp_Kopfruck_weich", 44, {"kopf": [(0, 0), (5, 15), (16, 15), (21, -11), (33, -11), (38, 13), (44, 13)]})
    neigen = _geste(rig, "AN_Nachtkrapp_Kopfneigen", 40, {"kopf": [(0, 0), (16, 6), (40, 7)]})               # fuer Grossaufnahmen: langsam schief legen
    # drei Schnabelhiebe im Abstand von 15 Bildern: Treffer bei Bild 3, 18 und 33 (dort sitzt das Klopfgeraeusch)
    picken = _geste(rig, "AN_Nachtkrapp_Picken", 40, {("hebe", "kopf"): [(0, 0.0), (3, -0.075), (7, 0.0), (15, 0.0), (18, -0.075), (22, 0.0), (30, 0.0), (33, -0.075), (37, 0.0), (40, 0.0)],
                                                      "kopf": [(0, 0), (3, 5), (7, 0), (15, 0), (18, -4), (22, 0), (30, 0), (33, 5), (37, 0), (40, 0)]})
    _hart(picken, rig, "kopf")
    return [
        stehen_act, huepfen_act, ruck, zucken, weich, neigen, picken,
        # Auftrag 10: weitere eigene Bewegungen
        _geste(rig, "AN_Nachtkrapp_Fluegelschlag", 24, {"fluegel.L": [(0, 0), (5, 42), (10, -8), (15, 40), (20, -4), (24, 0)],
                                                        "fluegel.R": [(0, 0), (5, -42), (10, 8), (15, -40), (20, 4), (24, 0)], ("hebe", "wurzel"): [(0, 0.0), (5, 0.03), (10, 0.0), (15, 0.03), (24, 0.0)]}),
        _geste(rig, "AN_Nachtkrapp_Kopf_schief", 16, {"kopf": [(0, 0), (3, -3), (10, 22), (13, 19), (16, 20)]}),
        _geste(rig, "AN_Nachtkrapp_Trippeln", 24, {("hebe", "wurzel"): [(0, 0.0), (4, 0.05), (8, 0.0), (12, 0.05), (16, 0.0), (20, 0.05), (24, 0.0)],
                                                    "bein.L": [(0, 0), (4, 8), (8, 0), (12, 8), (16, 0), (20, 8), (24, 0)], "bein.R": [(0, 0), (4, -8), (8, 0), (12, -8), (16, 0), (20, -8), (24, 0)]}),
        _geste(rig, "AN_Nachtkrapp_Schwingen", 18, {"fluegel.L": [(0, 0), (9, 74), (13, 63), (18, 67)], "fluegel.R": [(0, 0), (9, -74), (13, -63), (18, -67)],
                                                    ("hebe", "koerper"): [(0, 0.0), (9, 0.07), (18, 0.04)], "schwanz": [(0, 0), (9, -8), (18, -4)]}),
    ]


def baue_stampfen_bodenkontakt(rig, grad=17.0, anheben=0.10, punkte=40):
    """AN_Krampus_Stampfen_Bodenkontakt: dieselben schweren Schritte wie AN_Krampus_Stampfen (40 Bilder, Auftritt bei einem Viertel
    und drei Vierteln), aber der Standhuf bleibt am Boden und der Schwunghuf hebt ab (anheben = Anteil der Beinlaenge).
    grad < 0 = Gang nach links (aus Kamerasicht)."""
    l = bewegung.beinlaenge(rig)
    act = bewegung._beginne(rig, "AN_Krampus_Stampfen_Bodenkontakt")
    L = 40
    for i in range(punkte + 1):
        u = i / punkte; f = L * u; p = 2 * math.pi * u; s = math.sin(p)
        bewegung.gang_mit_bodenkontakt(rig, f, u, grad, l, anheben * l)
        H(rig, "koerper", -0.055 * s * s, f)                      # sackt bei jedem Auftritt ein (wie AN_Krampus_Stampfen)
        D(rig, "koerper", 3.2 * math.sin(p - 0.3), f)
        D(rig, "kopf", -2.6 * math.sin(p - 0.5), f)
        D(rig, "arm.L", -9.0 * s, f)
        D(rig, "arm.R", 6.0 * math.sin(p + 0.6), f)
        D(rig, "glocken", 11.0 * math.sin(p - 0.9), f)
        D(rig, "zunge", 12.0 * math.sin(p - 1.2), f)
    act["schritt_m"] = 2 * l * abs(math.sin(math.radians(grad)))
    act["bein_grad"] = round(grad, 2)
    return bewegung._beende(rig, act, L, True)


def baue_stampfen_natur(rig, grad=17.0, anheben=0.10, punkte=40, name="AN_Krampus_Stampfen_Natur"):
    """Auftrag 11: Stampfen mit festem Huf UND Abrollen – die Huefte folgt dem tiefsten Punkt beider Hufe (Ecke der flachen Hufsohle),
    sodass kein Huf mehr in den Boden taucht (v2: 2,4–3,1 cm). Dazu schwerer: der Schwunghuf hebt langsam ab, steht spaet am hoechsten
    und faellt schnell (Profil "stampf"), der Koerper sackt kurz NACH jedem Aufprall ein, der Kopf nickt mit, Glocken und Zunge haengen
    nach. Gleiche Schrittzahl wie AN_Krampus_Stampfen (40 Bilder je Doppelschritt). AN_Krampus_Stampfen_Bodenkontakt bleibt unveraendert."""
    l = bewegung.beinlaenge(rig)
    umrisse = {k: bewegung.bein_umriss(rig, k) for k in ("L", "R")}
    act = bewegung._beginne(rig, name)
    L = 40
    for i in range(punkte + 1):
        u = i / punkte; f = L * u; p = 2 * math.pi * u; s = math.sin(p)
        bewegung.gang_mit_bodenkontakt(rig, f, u, grad, l, anheben * l, hub="stampf", umrisse=umrisse)
        aufprall = (0.5 + 0.5 * math.cos(4 * math.pi * (u - 0.30))) ** 3    # 1 kurz nach jedem Auftritt (Hufe setzen bei 0,25 und 0,75 auf)
        H(rig, "koerper", -0.022 - 0.05 * aufprall, f)                    # sackt nach dem Aufprall ein (Gewicht), sonst leicht gebeugt
        D(rig, "koerper", 3.2 * math.sin(p - 0.3), f)                      # wiegt sich von Seite zu Seite
        D(rig, "kopf", -2.6 * math.sin(p - 0.5) + 2.5 * aufprall, f)       # nickt beim Aufprall
        D(rig, "arm.L", -9.0 * s, f)
        D(rig, "arm.R", 6.0 * math.sin(p + 0.6), f)
        D(rig, "glocken", 11.0 * math.sin(p - 0.9) + 6.0 * aufprall, f)    # Glocken schlagen beim Aufprall aus
        D(rig, "zunge", 12.0 * math.sin(p - 1.2), f)
    act["schritt_m"] = 2 * l * abs(math.sin(math.radians(grad)))
    act["bein_grad"] = round(grad, 3)
    act["abrollen"] = True
    act["anheben_m"] = anheben * l
    act["hub"] = "stampf"
    return bewegung._beende(rig, act, L, True)


def _bewege_natur(rig, x0, x1, bild0, bild1, anheben=0.10, schritte_pro_s=1.5):
    """Krampus stampft mit Abrollen, Anlauf aus dem Stand und Schlussschritt in den Stand (Auftrag 11).
    Die Schrittzahl S folgt dem natuerlichen Tempo (1,5 Schritte/s wie AN_Krampus_Stampfen); Anlauf und Schlussschritt legen je einen
    halben Schritt zurueck, also Weg = (2 S - 2) * d mit d = halbe Schrittlaenge. Der Beinwinkel wird so gewaehlt, dass die Strecke genau
    aufgeht (Vorzeichen = Richtung, Monster stehen frontal)."""
    richt = 1.0 if x1 >= x0 else -1.0
    l = bewegung.beinlaenge(rig)
    D_ = abs(x1 - x0) / abs(rig.matrix_world.to_scale().z)
    schritte = max(2, int(math.floor((bild1 - bild0) / 30.0 * schritte_pro_s + 0.5)))
    d = D_ / (2 * schritte - 2)
    grad = richt * math.degrees(math.asin(min(0.9, d / l)))
    gesichert = bewegung.aktive_aktion_sichern(rig)
    act = baue_stampfen_natur(rig, grad, anheben, name=f"AN_Krampus_Stampfen_Natur_{rig.name}_{int(bild0)}")
    bewegung.aktive_aktion_zurueck(rig, gesichert)
    out = bewegung.gehe_weich(rig, x0, x1, bild0, bild1, aktion=act, anfang="anlauf", ende="stopp", spiegeln=False, ruhe=RUHE[art(rig)], bremsen=False)
    out["bein_grad"] = round(grad, 2)
    return out


BAUER = {"Mittagsfrau": _mittagsfrau, "Krampus": _krampus, "Nachtkrapp": _nachtkrapp}
GANGART = {"Mittagsfrau": "AN_Mittagsfrau_Schweben", "Krampus": "AN_Krampus_Stampfen", "Nachtkrapp": "AN_Nachtkrapp_Huepfen"}
RUHE = {"Mittagsfrau": "AN_Mittagsfrau_Schweben", "Krampus": "AN_Krampus_Stehen", "Nachtkrapp": "AN_Nachtkrapp_Stehen"}


def art(rig):
    return rig.get("studio_vorlage", rig["studio_figur"])


def baue_alle(rig):
    """Legt alle Aktionen des Monsters an (einmal je Datei; ein zweites Monster derselben Art benutzt sie mit)."""
    return BAUER[art(rig)](rig)


# ------------------------------------------------------------------ Anwenden
def ruhe(rig, bild0, bild1, ein=8):
    """Monster steht (oder schwebt) von bild0 bis bild1 auf der Stelle. ein = Bilder fuer den weichen Uebergang aus der Bewegung davor."""
    act = bpy.data.actions[RUHE[art(rig)]]
    return bewegung.spiele(rig, act, bild0, max(0.01, (bild1 - bild0) / act["laenge"]), 1.0, halten=False, ein=ein)


def bewege(rig, x0, x1, bild0, bild1, zyklen=None, weich=True, bodenkontakt=False):
    """Bewegt das Monster in seiner Gangart von x0 nach x1. zyklen = Zahl der Schritte / Huepfer / Schwebe-Wellen (Standard: natuerliches Tempo).

    bodenkontakt=True (nur Krampus): Stampfen mit festem Standhuf; der Beinwinkel wird so gewaehlt, dass zwei Schritte je Zyklus
    genau die Strecke ergeben. Die Fahrt ist dann gleichmaessig (weich wird ignoriert), sonst rutscht der Huf beim Anfahren.
    bodenkontakt="natur" (Auftrag 11, nur Krampus): Abrollen ohne Eintauchen, schwerer Aufprall, Anlauf und Schlussschritt – danach stehen
    beide Hufe am Boden (mit True blieb in der Regie aus Auftrag 10 ein Huf 10,2 cm in der Luft stehen, gemessen). Gibt dann das
    Ergebnis von bewegung.gehe_weich() zurueck (x_ende, bild_steht ...)."""
    if bodenkontakt == "natur" and art(rig) == "Krampus":
        return _bewege_natur(rig, x0, x1, bild0, bild1)
    act = bpy.data.actions[GANGART[art(rig)]]
    if bodenkontakt and art(rig) == "Krampus":
        n = zyklen or max(1, round((bild1 - bild0) / act["laenge"]))
        l = bewegung.beinlaenge(rig) * abs(rig.matrix_world.to_scale().z)
        ad = rig.animation_data
        vorher = (ad.action, getattr(ad, "action_slot", None)) if ad else (None, None)     # Bauen einer Aktion loest die aktive Aktion
        richtung = 1.0 if x1 >= x0 else -1.0                      # Monster stehen frontal und werden nicht gespiegelt: nach links = Beine andersherum
        act = baue_stampfen_bodenkontakt(rig, richtung * math.degrees(math.asin(min(0.9, abs(x1 - x0) / (2 * n) / (2 * l)))))
        if vorher[0] is not None:
            rig.animation_data.action = vorher[0]
            if vorher[1] is not None:
                rig.animation_data.action_slot = vorher[1]
        weich = False
    y, z = rig.location.y, rig.location.z
    for f, x in ((bild0, x0), (bild1, x1)):
        rig.location = (x, y, z)
        rig.keyframe_insert("location", frame=f)
    if not weich:
        ad = rig.animation_data
        for layer in ad.action.layers:
            for strip in layer.strips:
                bag = strip.channelbag(ad.action_slot) if ad.action_slot else None
                for fc in (bag.fcurves if bag else []):
                    if fc.data_path == "location":
                        for kp in fc.keyframe_points:
                            if bild0 - 0.5 <= kp.co.x <= bild1 + 0.5:
                                kp.interpolation = "LINEAR"
    L = act["laenge"]
    n = zyklen or max(1, round((bild1 - bild0) / L))
    return bewegung.spiele(rig, act, bild0, n, n * L / max(1, bild1 - bild0), halten="danach")      # Endhaltung bleibt, bis ruhe() uebernimmt


def gleite(rig, x0, x1, bild0, bild1):
    """Verschiebt das Monster weich von x0 nach x1, ohne eine Gangart zu starten (fuer Schwebende: die Schleife laeuft einfach weiter)."""
    y, z = rig.location.y, rig.location.z
    for f, x in ((bild0, x0), (bild1, x1)):
        rig.location = (x, y, z)
        rig.keyframe_insert("location", frame=f)


def kopf_bewegen(rig, grad, bild, dauer=12, blick_xz=None, augen_voraus=2):
    """Natuerliche Kopfbewegung eines Monsters (Auftrag 10): die Augen springen `augen_voraus` Bilder vorher (blick_xz = (x, z)),
    dann Ausholen (12 %), Ueberschwingen (+8 %), Einpendeln auf `grad`. Liegt als Geste ueber der laufenden Schleife."""
    gesichert = bewegung.aktive_aktion_sichern(rig)
    act = _geste(rig, f"AN_{art(rig)}_Kopf_{rig.name}_{int(bild)}", dauer,
                 {"kopf": [(0, 0), (0.2 * dauer, -0.12 * grad), (0.72 * dauer, 1.08 * grad), (dauer, grad)]})
    bewegung.aktive_aktion_zurueck(rig, gesichert)
    if blick_xz is not None:                                         # Blick-Schluessel erst danach setzen (liegen in der aktiven Aktion)
        blick(rig, blick_xz[0], blick_xz[1], bild - augen_voraus + 3, dauer=3)
    return bewegung.spiele(rig, act, bild, 1.0, 1.0, halten=True, ueberlagern=True)


def geste(rig, name, bild, tempo=1.0):
    """Legt eine Geste ueber die laufende Bewegung. name ohne Vorsilbe, z. B. geste(krampus, "Drohen", 120)."""
    return bewegung.spiele(rig, bpy.data.actions[f"AN_{art(rig)}_{name}"], bild, 1.0, tempo, halten=True, ueberlagern=True)
