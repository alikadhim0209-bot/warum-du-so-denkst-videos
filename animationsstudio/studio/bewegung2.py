"""Bewegungsbaukasten 2 (Auftrag 14): Bewegungen, die der Bau aus dem Modell film/3 braucht und die es bisher nicht gab. Laeuft in Blender.

Alles baut auf studio/bewegung.py auf (fester Standfuss, Abrollen, Anlauf und Schlussschritt) – die bestehenden Aktionen bleiben unveraendert.

  Gangarten der Hauptfigur   gehen (AN_Gehen_Natur, Bestand) · schnell_gehen · rennen · schleichen · rueckwaerts
                             jede mit festem Standfuss, eigener Koerperhaltung und – ueber bewegung.gehe_weich – Anlauf und Schlussschritt
  Koerper                    drehen (die Papierfigur klappt um ihre Hochachse) · fallen · aufstehen · springen
  Monster                    weg() bewegt ein Monster in seiner eigenen Gangart, auch in die Tiefe (hinter einem Haus hervor)

Die Schrittlaengen sind dieselben, mit denen studio/kern/inszenierung.py (GANG) die Wege plant; qa/kern2_selbsttest.py vergleicht beide.
"""
import math

import bpy

from . import bewegung, figur
from . import monsterbewegung as mb

H0 = 1.30
# art: Aktion, Schrittlaenge in Metern bei 1,30 m Koerperhoehe (negativ = rueckwaerts), Bilder je Doppelschritt im Grundtempo, Haltung
GAENGE = {
    "schnell_gehen": {"name": "AN_Gehen_Schnell", "schritt": 0.312, "L": 30, "arm": 24.0, "arm_basis": 3.0, "wippen": 0.045, "anheben": 0.030, "neigung": -5.0, "kopf": 3.5,
                      "schal": (-8.0, 8.0)},
    "rennen": {"name": "AN_Rennen_Natur", "schritt": 0.403, "L": 20, "arm": 40.0, "arm_basis": 8.0, "wippen": 0.060, "anheben": 0.070, "neigung": -10.0, "kopf": 6.0,
               "schal": (-26.0, 9.0)},
    "schleichen": {"name": "AN_Schleichen", "schritt": 0.195, "L": 60, "arm": 6.0, "arm_basis": 16.0, "wippen": 0.020, "anheben": 0.045, "neigung": -9.0, "kopf": 7.0,
                   "schal": (2.0, 3.0), "ducken": 0.035},
    "rueckwaerts": {"name": "AN_Rueckwaerts", "schritt": -0.169, "L": 38, "arm": 8.0, "arm_basis": 22.0, "wippen": 0.020, "anheben": 0.020, "neigung": 5.0, "kopf": 4.0,
                    "schal": (6.0, 4.0)},
}
AKTION = dict({k: v["name"] for k, v in GAENGE.items()}, gehen="AN_Gehen_Natur")
SCHRITT_M = dict({k: abs(v["schritt"]) for k, v in GAENGE.items()}, gehen=round(2 * bewegung.BEINLAENGE * math.sin(math.radians(27.0)) * H0, 4))


def baue_gang(rig, name, schritt, L, arm, arm_basis, wippen, anheben, neigung, kopf, schal, ducken=0.0, hub="frueh"):
    """Ein Gang mit festem Standfuss und Abrollen wie AN_Gehen_Natur, mit eigener Schrittlaenge und Koerperhaltung."""
    H = rig["koerperhoehe"]
    l = bewegung.beinlaenge(rig)
    richt = -1.0 if schritt < 0 else 1.0
    grad = richt * math.degrees(math.asin(min(0.95, abs(schritt) / H0 * H / (2.0 * l))))
    umrisse = {k: bewegung.bein_umriss(rig, k) for k in ("L", "R")}
    senkung = max(bewegung.bein_tiefe(umrisse["L"], 0.0) - bewegung.bein_tiefe(umrisse["L"], g) for g in (-grad, -grad / 2, 0.0, grad / 2, grad))
    extra = max(0.0, wippen * H - senkung)
    punkte = max(36, int(L))
    act = bewegung._beginne(rig, name)
    for i in range(punkte + 1):
        u = i / punkte; f = L * u; p = 2 * math.pi * u
        bewegung.gang_mit_bodenkontakt(rig, f, u, grad, l, anheben * H, hub=hub, umrisse=umrisse)
        nick = math.sin(2 * p - 2 * math.pi * 0.25 * 2 - 0.6)
        s_lag = math.sin(p - 2 * math.pi * 0.05)
        figur.drehe(rig, "arm.L", -arm * s_lag * richt + arm_basis, f)
        figur.drehe(rig, "arm.R", arm * s_lag * richt + arm_basis * 0.6, f)
        senk = math.sin(p - 2 * math.pi * 0.03)
        figur.hebe(rig, "koerper", -extra * senk * senk - ducken * H, f)
        figur.drehe(rig, "koerper", neigung + 1.2 * nick, f)
        figur.drehe(rig, "kopf", kopf - 0.7 * 1.2 * nick + 0.6 * math.sin(2 * p - 1.2), f)
        figur.drehe(rig, "schal", schal[0] + schal[1] * math.sin(2 * p - 1.6), f)
    act["schritt_m"] = abs(schritt) / H0 * H
    act["bein_grad"] = round(grad, 3)
    act["abrollen"] = True
    act["anheben_m"] = anheben * H
    act["hub"] = hub
    return bewegung._beende(rig, act, L, True)


def baue_alle(rig):
    """Legt die neuen Gangarten und Koerperbewegungen der Hauptfigur an (nach bewegung.baue_alle)."""
    out = [baue_gang(rig, **g) for g in GAENGE.values()]
    out.append(bewegung._pose_aktion(rig, "AN_Springen", 22, {
        ("hebe", "wurzel"): [(0, 0.0), (5, -0.035), (8, 0.02), (12, 0.20), (16, 0.04), (18, -0.03), (22, 0.0)],
        "koerper": [(0, 0), (5, -7), (10, 3), (18, -6), (22, 0)], "arm.L": [(0, 0), (5, -24), (11, 128), (17, 60), (22, 0)],
        "arm.R": [(0, 0), (5, -18), (11, 112), (17, 48), (22, 0)], "bein.L": [(0, 0), (9, 0), (12, -12), (16, 0), (22, 0)],
        "bein.R": [(0, 0), (9, 0), (12, 14), (16, 0), (22, 0)], "kopf": [(0, 0), (5, -4), (12, 6), (22, 0)]}))
    return out


def schrittlaenge(rig, art):
    return bpy.data.actions[AKTION[art]]["schritt_m"] * abs(rig.matrix_world.to_scale().z)


def gang(rig, art, x0, x1, bild0, bild1, anfang=True, ende=True, tiefe=None):
    """Die Hauptfigur bewegt sich in der Gangart `art` von x0 nach x1. anfang/ende: Anlauf aus dem Stand bzw. Schlussschritt in den Stand
    (False: die Figur ist schon in Bewegung bzw. bleibt es – Auftritt im Lauf, Abgang, Sturz). Rueckwaerts dreht sich die Figur nicht um."""
    return bewegung.gehe_weich(rig, x0, x1, bild0, bild1, aktion=AKTION[art], anfang="anlauf" if anfang else None, ende="stopp" if ende else None,
                               spiegeln=art != "rueckwaerts", tiefe=tiefe)


def _objektkurven(block, pfad):
    ad = block.animation_data
    out = []
    if not ad or not ad.action:
        return out
    for layer in ad.action.layers:
        for strip in layer.strips:
            bag = strip.channelbag(ad.action_slot) if ad.action_slot else None
            for fc in (bag.fcurves if bag else []):
                if fc.data_path == pfad:
                    out.append(fc)
    return out


def _linear(block, pfad, bild0, bild1):
    for fc in _objektkurven(block, pfad):
        for kp in fc.keyframe_points:
            if bild0 - 0.5 <= kp.co.x <= bild1 + 0.5:
                kp.interpolation = "LINEAR"
        fc.update()


def drehen(rig, bild, dauer, nach):
    """Die Figur dreht sich um: die Papierfigur klappt um ihre Hochachse (wird schmal, zeigt dann in die andere Richtung). nach = +1 / -1."""
    alt = int(rig.get("richtung", 1))                  # nicht rig.scale.x: der Wert folgt dem zuletzt ausgewerteten Bild, nicht dem Stand der Planung
    if alt == (1 if nach >= 0 else -1):
        return False
    b = abs(rig.scale.x)
    mitte = bild + dauer // 2
    for f, wert in ((bild, alt * b), (mitte - 1, alt * b * 0.14), (mitte, -alt * b * 0.14), (bild + dauer, -alt * b)):
        rig.scale.x = wert
        rig.keyframe_insert("scale", frame=f)
    _linear(rig, "scale", bild, bild + dauer)
    rig["richtung"] = -alt
    return True


def _schatten(rig):
    return [o for o in rig.children if o.name.startswith("FX_Schatten")]


def _nachkommen(o):
    out = []
    for c in o.children:
        out += [c] + _nachkommen(c)
    return out


def _tiefster_punkt(rig):
    """Tiefster Punkt ALLER sichtbaren Teile der Figur (auch Gesicht, Muetze und was an anderen Teilen haengt) – ohne den Bodenschatten."""
    z = []
    for o in _nachkommen(rig):
        if o.type == "MESH" and not o.name.startswith("FX_Schatten") and not o.hide_render:
            mw = o.matrix_world
            z += [(mw @ v.co).z for v in o.data.vertices]
    return min(z) if z else rig.matrix_world.translation.z


def _lage_schluessel(rig, bild0, bild1, punkte, boden_z, schritt=1):
    """Kippt die ganze Figur um ihre Fuesse (Drehung um die Tiefenachse) und hebt sie so an, dass kein Teil unter den Boden reicht."""
    sc = bpy.context.scene
    for f, grad in punkte:
        rig.rotation_euler[1] = math.radians(grad)
        rig.keyframe_insert("rotation_euler", index=1, frame=f)
    for fc in _objektkurven(rig, "rotation_euler"):
        for kp in fc.keyframe_points:
            if bild0 - 0.5 <= kp.co.x <= bild1 + 0.5:
                kp.interpolation = "BEZIER"; kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
        fc.update()
    rig.location.z = boden_z
    rig.keyframe_insert("location", index=2, frame=bild0)
    rig.keyframe_insert("location", index=2, frame=bild1)
    werte = []
    for f in range(bild0, bild1 + 1, schritt):
        sc.frame_set(f)
        werte.append((f, max(0.0, boden_z - _tiefster_punkt(rig))))
    for f, hub in werte:
        rig.location.z = boden_z + hub
        rig.keyframe_insert("location", index=2, frame=f)
    _linear(rig, "location", bild0, bild1)
    return werte[-1][1] if werte else 0.0


def fallen(rig, bild, dauer, liegt_bis, boden_z=0.0):
    """Die Figur stolpert und faellt in Blickrichtung der Laenge nach hin; sie bleibt bis `liegt_bis` liegen (dann folgt aufstehen() oder das Szenenende)."""
    r = int(rig.get("richtung", 1))
    rig["fall_richtung"] = r
    name = f"AN_Fallen_{rig.name}_{int(bild)}"
    d = dauer
    gesichert = bewegung.aktive_aktion_sichern(rig)
    act = bewegung._pose_aktion(rig, name, max(d + 1, liegt_bis - bild), {
        "arm.L": [(0, 0), (0.27 * d, 118), (0.7 * d, 158), (d, 166)], "arm.R": [(0, 0), (0.27 * d, 96), (0.7 * d, 142), (d, 150)],
        "koerper": [(0, 0), (0.27 * d, -14), (0.7 * d, -4), (d, -5)], "kopf": [(0, 0), (0.27 * d, 9), (0.7 * d, 20), (0.85 * d, 12), (d, 17)],
        "bein.L": [(0, 0), (0.27 * d, -20), (0.7 * d, -8), (d, -5)], "bein.R": [(0, 0), (0.27 * d, 14), (0.7 * d, 7), (d, 4)],
        "schal": [(0, 0), (0.4 * d, -30), (d, -12)]})
    bewegung.aktive_aktion_zurueck(rig, gesichert)
    bewegung.spiele(rig, act, bild, 1.0, 1.0, halten=False)
    punkte = [(bild, 0.0), (bild + round(0.2 * d), r * 10.0), (bild + round(0.48 * d), r * 46.0), (bild + round(0.7 * d), r * 86.0), (bild + round(0.84 * d), r * 79.0),
              (bild + d, r * 84.0)]
    hub = _lage_schluessel(rig, bild, bild + d, punkte, boden_z)
    for s in _schatten(rig):
        for f, w in ((bild, 1.0), (bild + round(0.6 * d), 0.0)):
            s.scale = (w, w, w)
            s.keyframe_insert("scale", frame=f)
    rig["liegt"] = True
    return {"aktion": name, "aufprall_bild": bild + round(0.7 * d), "hub_m": round(hub, 3)}


def aufstehen(rig, bild, dauer, boden_z=0.0):
    """Aus dem Liegen wieder auf die Fuesse: aufstuetzen, Oberkoerper hoch, aufrichten, kurz nachfedern."""
    r = int(rig.get("fall_richtung", rig.get("richtung", 1)))
    name = f"AN_Aufstehen_{rig.name}_{int(bild)}"
    d = dauer
    gesichert = bewegung.aktive_aktion_sichern(rig)
    act = bewegung._pose_aktion(rig, name, d, {
        "arm.L": [(0, 166), (0.3 * d, 74), (0.7 * d, 22), (d, 0)], "arm.R": [(0, 150), (0.3 * d, 58), (0.7 * d, 14), (d, 0)],
        "koerper": [(0, -5), (0.35 * d, -30), (0.75 * d, -9), (d, 0)], "kopf": [(0, 17), (0.35 * d, 12), (0.8 * d, -3), (d, 0)],
        "bein.L": [(0, -5), (0.35 * d, -22), (0.8 * d, -3), (d, 0)], "bein.R": [(0, 4), (0.35 * d, 26), (0.8 * d, 4), (d, 0)],
        "schal": [(0, -12), (0.5 * d, 10), (d, 0)]})
    bewegung.aktive_aktion_zurueck(rig, gesichert)
    bewegung.spiele(rig, act, bild, 1.0, 1.0, halten=False)
    punkte = [(bild, r * 84.0), (bild + round(0.25 * d), r * 62.0), (bild + round(0.55 * d), r * 24.0), (bild + round(0.8 * d), r * 3.0), (bild + round(0.9 * d), -r * 2.0),
              (bild + d, 0.0)]
    _lage_schluessel(rig, bild, bild + d, punkte, boden_z)
    rig.location.z = boden_z
    rig.keyframe_insert("location", index=2, frame=bild + d)
    rig.rotation_euler[1] = 0.0
    for s in _schatten(rig):
        for f, w in ((bild + round(0.5 * d), 0.0), (bild + d, 1.0)):
            s.scale = (w, w, w)
            s.keyframe_insert("scale", frame=f)
    rig["liegt"] = False
    return {"aktion": name, "steht_bild": bild + d}


def springen(rig, bild):
    return bewegung.spiele(rig, "AN_Springen", bild, halten=False)


# ------------------------------------------------------------------ Monster
def _tiefe_rampe(rig, bild0, bild1, t0, t1):
    """Die Schluessel des Weges liegen schon; ihre Tiefe (y) laeuft jetzt von t0 nach t1 – das Monster kommt nach vorn oder geht nach hinten."""
    for fc in _objektkurven(rig, "location"):
        if fc.array_index != 1:
            continue
        for kp in fc.keyframe_points:
            if bild0 - 0.5 <= kp.co.x <= bild1 + 0.5:
                q = (kp.co.x - bild0) / max(1, bild1 - bild0)
                q = 3 * q * q - 2 * q ** 3
                kp.co.y = t0 + (t1 - t0) * q
                kp.handle_left.y = kp.handle_right.y = kp.co.y
                kp.interpolation = "LINEAR"
        fc.update()
    rig.location.y = t1


def weg(rig, x0, x1, bild0, bild1, tiefe0=None, tiefe1=None, gleiten=False):
    """Ein Monster bewegt sich von x0 nach x1 – Krampus stampft mit festem Huf, Anlauf und Schlussschritt; Mittagsfrau schwebt; Nachtkrapp
    huepft. gleiten=True: ohne Gangart (hinter einer Wand, von der nur der Oberkoerper zu sehen ist). tiefe0/tiefe1: Weg in die Tiefe."""
    art = mb.art(rig)
    t0 = rig.location.y if tiefe0 is None else tiefe0
    t1 = t0 if tiefe1 is None else tiefe1
    rig.location.y = t0
    out = {"art": art, "weise": "gleiten"}
    strecke = abs(x1 - x0)
    if art == "Krampus" and not gleiten and strecke < 0.25 and abs(t1 - t0) > 0.3:
        # Weg auf die Kamera zu: die Figur steht frontal, also stampft sie auf der Stelle, waehrend sie naeher kommt (und dabei groesser wird)
        dauer = (bild1 - bild0) / bpy.context.scene.render.fps
        zyklen = max(1.0, round(dauer * 1.6 / 2 * 2) / 2)
        gesichert = bewegung.aktive_aktion_sichern(rig)
        act = mb.baue_stampfen_natur(rig, 2.5, 0.13, name=f"AN_Krampus_Stampfen_Vor_{rig.name}_{int(bild0)}")
        bewegung.aktive_aktion_zurueck(rig, gesichert)
        bewegung.spiele(rig, act, bild0, zyklen, zyklen * act["laenge"] / max(1, bild1 - bild0), halten=False, ein=3, aus=5)
        mb.gleite(rig, x0, x1, bild0, bild1)
        _linear(rig, "location", bild0, bild1)
        out.update({"weise": "stampfen", "x_ende": x1, "zyklen": zyklen})
    elif gleiten or art == "Mittagsfrau" or strecke < 0.25:
        mb.gleite(rig, x0, x1, bild0, bild1)
        _weich(rig, bild0, bild1)
    elif art == "Krampus":
        dauer = (bild1 - bild0) / bpy.context.scene.render.fps
        l = bewegung.beinlaenge(rig) * abs(rig.matrix_world.to_scale().z)
        frequenz = 1.5
        while frequenz < 2.6 and strecke / (2 * max(2, int(math.floor(dauer * frequenz + 0.5))) - 2) > 0.36 * l:      # Schritte nicht ueberdehnen: lieber schneller treten
            frequenz += 0.1
        r = mb._bewege_natur(rig, x0, x1, bild0, bild1, schritte_pro_s=frequenz)
        out.update({"weise": "stampfen", "x_ende": r["x_ende"], "bild_steht": r["bild_steht"], "schritte": r["schritte_gesamt"], "bein_grad": r.get("bein_grad"),
                    "schritte_pro_s": round(frequenz, 1)})
    else:
        mb.bewege(rig, x0, x1, bild0, bild1)
        out["weise"] = "huepfen"
    if abs(t1 - t0) > 1e-6:
        _tiefe_rampe(rig, bild0, bild1, t0, t1)
    return out


def _weich(rig, bild0, bild1):
    for fc in _objektkurven(rig, "location"):
        for kp in fc.keyframe_points:
            if bild0 - 0.5 <= kp.co.x <= bild1 + 0.5:
                kp.interpolation = "BEZIER"; kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
        fc.update()
