"""73_v41_test.py - Animationstest Version 4.1: alle vier Grundcharaktere vor dem Cafe.

Vorher:   python pipeline/tools/v41_dialog_ton.py
Aufruf:   blender -b --factory-startup -P pipeline/blender/73_v41_test.py -- [--nur-szene] [--bilder 40,120] [--bereich 200-260]
Danach:   python pipeline/tools/v41_mischung.py ; python pipeline/tools/v41_lippen_pruefung.py

Geschichte (gut 23 s, zehn Kameraeinstellungen): Lea trinkt vor dem Cafe ihren Kaffee, Herr Brandt wartet ungeduldig
mit seinem Koffer. Max rennt mit der Brezel aus dem V4-Test heran und bremst ausser Atem.
Max: "Herr Brandt! Entschuldigung, ich bin da!" - Brandt (zeigt auf seine Uhr): "Sie sind zwoelf Minuten zu spaet." -
Lea: "Neuer Rekord." - Max (haelt ihm die Brezel hin): "Aber ich habe Ihnen eine Brezel mitgebracht!" - Oma Gerda kommt
mit dem Stock dazu: "Das ist meine Brezel, junger Mann!" - Brandt nimmt die Brezel: "Wer teilt, darf bleiben. Sie sind
eingestellt!" - Max: "Wirklich?!" - Lea hebt den Becher: "Willkommen im Team." Alle lachen.
Zeigt: Rennen und Gehen mit Stock, Atemlosigkeit, Gesten mit Handformen, drei Gegenstaende korrekt gehalten (Becher
aufrecht beim Trinken, Koffer pendelt, Stock), Uebergabe der Brezel, Reaktionen mit Verzoegerung, Mitnicken beim
Zuhoeren, Lachen mit dem ganzen Koerper, Gewichtsverlagerung, individuelle Mimik, Lippen nach Silbenkernen.
"""
import argparse
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

from studio import camera, lighting, qa_scene, render, stage  # noqa: E402
from studio.bl_utils import fcurves_of, new_action, save_blend, set_interpolation  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3, strasse  # noqa: E402
from studio.v41 import figur41, gesicht41, hand41, kamera41, pruefung41, requisit41  # noqa: E402
from studio.v41 import motion41 as m41  # noqa: E402

V41 = ROOT / "charakterdesign_v4_1"
BASE = V41 / "05_animationstest"
SPECS = V41 / "03_figuren" / "specs"
LICHT = "tag_mittag"
LEA_XY, LEA_H = (-1.55, 1.60), 40.0
BRANDT_XY, BRANDT_H = (-0.70, 1.15), 50.0
MAX_START, MAX_ZIEL, MAX_H = (4.70, 0.85), (0.15, 1.00), -45.0
GERDA_START, GERDA_ZIEL, GERDA_H = (5.00, 1.45), (1.05, 1.38), -55.0


def F(t):
    return round(t * 30) + 1


def wort(zeile, teil, sonst):
    return next((F(w["start"]) for w in zeile["woerter"] if teil in w["w"].lower()), sonst)


def keys_weg(rig, prop, fenster=None):
    fc = next((c for c in fcurves_of(rig) if c.data_path.endswith(f'["face"]["{prop}"]')), None)
    if fc is None:
        return 0
    n = 0
    while True:
        kp = next((k for k in fc.keyframe_points if fenster is None or any(a <= k.co[0] <= b for a, b in fenster)), None)
        if kp is None:
            break
        fc.keyframe_points.remove(kp, fast=True)
        n += 1
    fc.update()
    return n


def schulter_bei(d, side, xy, h_deg):
    s = 1 if side == "L" else -1
    lx, ly, lz = s * d.M["schulter"][0], d.M["schulter"][1], d.M["schulter"][2]
    h = math.radians(h_deg)
    c, sn = math.cos(h), math.sin(h)
    return Vector((xy[0] + lx * c - ly * sn, xy[1] + lx * sn + ly * c, d.z0 + lz))


def hand_genau(d, side, punkt, f, grenze=0.93):
    """Handziel, mit dem das Handgelenk genau auf einem Punkt der Welt liegt (solange der Arm reicht)."""
    M, s = d.M, (1 if side == "L" else -1)
    x, y = d.pos_bei(f)
    h = math.radians(d.dreh.bei(f)[0])
    dx, dy, dz = punkt[0] - x, punkt[1] - y, punkt[2] - d.z0
    c, sn = math.cos(-h), math.sin(-h)
    lok = Vector((dx * c - dy * sn, dx * sn + dy * c, dz))
    sh = Vector((s * M["schulter"][0], M["schulter"][1], M["schulter"][2]))
    v = lok - sh
    reich = v.length / d.S["arm"]
    if reich > grenze:
        v = v.normalized() * grenze * d.S["arm"]
    hand = sh + v
    wr = (s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2])
    return (hand.x - wr[0], hand.z - wr[2], -(hand.y - wr[1])), reich


def kopfpunkt(d, f, hoch=0.0):
    x, y = d.pos_bei(f)
    return (x, y, d.z0 + d.M["C"][2] + hoch)


def pruefe_bild(rep, scene, cam, darsteller):
    leer = []
    for f in range(scene.frame_start, scene.frame_end + 1):
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        q = cam.evaluated_get(deps).matrix_world.to_quaternion()
        drin = 0
        for d in darsteller:
            head = d.kopf_welt(deps)
            R = d.S["R"] * 1.08
            pts = [world_to_camera_view(scene, cam, head + q @ Vector(v) * R) for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0))]
            drin += all(0.0 <= p.x <= 1.0 and 0.0 <= p.y <= 1.0 and p.z > 0 for p in pts)
        if not drin:
            leer.append(f)
    if leer:
        rep.add("Bildaufbau", "WARNUNG", f"in {len(leer)} Bild(ern) ist kein Kopf ganz im Bild (erstes Bild {leer[0]})", bild=leer[0])
    else:
        rep.ok("Bildaufbau", "in jedem Bild ist mindestens ein Kopf ganz zu sehen")


# --------------------------------------------------------------------------- Szene
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--nur-szene", action="store_true")
    ap.add_argument("--ohne-pruefung", action="store_true")
    ap.add_argument("--bilder", default=None)
    ap.add_argument("--bereich", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    dialog = json.loads((BASE / "ton" / "dialog.json").read_text(encoding="utf-8"))
    mundton = json.loads((BASE / "ton" / "mund.json").read_text(encoding="utf-8"))
    Z = dialog["zeilen"]
    ENDE = F(dialog["dauer_s"]) - 1
    bild = lambda t: F(t)

    scene, cam = stage.new_stage("SC_charaktertest_v41", LICHT, "final", boden_material="MAT_welt_sand")
    scene.frame_start, scene.frame_end = 1, ENDE
    scene.eevee.use_raytracing = False
    scene.eevee.shadow_ray_count, scene.eevee.shadow_step_count = 4, 16
    strasse.strasse(scene)
    mat3.toenen(LICHT)
    gz = strasse.GEHWEG_Z
    figs = {}
    for cid, ort, h in (("lea", LEA_XY, LEA_H), ("brandt", BRANDT_XY, BRANDT_H), ("max", MAX_START, -90.0), ("gerda", GERDA_START, -90.0)):
        fig = figur41.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"])
        fig["rig"].location, fig["rig"].rotation_euler = (ort[0], ort[1], gz), (0.0, 0.0, math.radians(h))
        new_action(fig["rig"], f"ACT_test41_{cid}")
        fig["rig"]["studio_rolle"] = "neben"
        figs[cid] = fig
    figur41.zur_kamera(cam)
    bpy.context.view_layer.update()
    L = m41.Darsteller41(figs["lea"], seed=21, lebendig=0.85)
    B = m41.Darsteller41(figs["brandt"], seed=33, lebendig=0.75)
    X = m41.Darsteller41(figs["max"], seed=9, lebendig=1.2)
    G = m41.Darsteller41(figs["gerda"], seed=4, lebendig=0.85)
    alle = [L, B, X, G]
    nach_cid = {d.cid: d for d in alle}

    (s1, e1), (s2, e2), (s3, e3), (s4, e4), (s5, e5), (s6, e6), (s7, e7), (s8, e8) = [(F(z["start"]), F(z["ende"])) for z in Z]
    w_brandt = wort(Z[0], "brandt", s1 + 8)
    w_spaet = wort(Z[1], "spät", s2 + 30)
    w_brezel4 = wort(Z[3], "brezel", s4 + 35)
    w_meine = wort(Z[4], "meine", s5 + 10)
    w_teilt = wort(Z[5], "teilt", s6 + 8)
    w_eingestellt = wort(Z[5], "eingestellt", s6 + 50)
    w_willkommen = wort(Z[7], "willkommen", s8 + 2)

    # ---- Gegenstaende
    becher = requisit41.Requisit(figur41.requisit_fuer(figs["lea"], "becher", bpy.data.collections["COL_objekte"]), "aufrecht", tiefe=0.034)
    koffer = requisit41.Requisit(figur41.requisit_fuer(figs["brandt"], "koffer", bpy.data.collections["COL_objekte"]), "pendel", tiefe=0.030, pendel_laenge=0.15)
    stock = requisit41.Requisit(figur41.requisit_fuer(figs["gerda"], "stock", bpy.data.collections["COL_objekte"]), "aufrecht", tiefe=0.025)
    brezel = requisit41.Requisit(figur41.requisit_fuer(figs["max"], "brezel", bpy.data.collections["COL_objekte"]), "aufrecht", tiefe=0.030)
    becher.halten(1, L, "L")
    koffer.halten(1, B, "R")
    stock.halten(1, G, "R")
    brezel.halten(1, X, "R")
    for d, side in ((L, "L"), (B, "R"), (G, "R"), (X, "R")):
        d.handform(1, side, "halten")

    shL = L.M["schulter"][2]
    becher_ruhe = L.hand_lokal("L", (0.13, -0.20, shL - 0.17))
    becher_mund = L.hand_lokal("L", (0.10, -0.17, L.M["C"][2] - 0.92 * L.S["R"]))
    L.hand["L"] = m41.Kurve(becher_ruhe)

    # ================================================================ Lea: trinkt, kommentiert trocken, prostet
    L.kopf = m41.Kurve((4, 8, -3))
    gesicht41.setze_gesicht41(L.rig, frame=1, stimmung="neutral")
    L.blick(1, ("fest", (0.2, -0.3)))

    def schluck(d, f, dauer=30):
        d.hand["L"].setze(f, becher_mund, 10, "schwung4").setze(f + dauer - 10, becher_ruhe, 12, "weich")
        d.kopf.setze(f + 4, (-8, 6, 4), 10, "weich").setze(f + dauer - 8, (3, 8, -2), 12, "weich")
        gesicht41.setze_gesicht41(d.rig, frame=f + 8, augen="zu")
        gesicht41.setze_gesicht41(d.rig, frame=f + dauer - 6, augen=d.rig.get("v4_ruhe_augen", "lid"))

    schluck(L, 10, 34)

    # ================================================================ Brandt: wartet ungeduldig, schaut auf die Uhr
    B.kopf = m41.Kurve((2, 20, 0))
    gesicht41.setze_gesicht41(B.rig, frame=1, stimmung="neutral")
    B.blick(1, ("fest", (0.8, 0.0)))
    uhr = B.hand_lokal("L", (0.06, -0.24, B.M["schulter"][2] - 0.08))
    B.hand["L"].setze(16, uhr, 10, "schwung4").setze(46, (0, 0, 0), 12, "weich")
    B.kopf.setze(18, (16, -4, 0), 10, "weich").setze(46, (2, 24, 0), 12, "weich")
    B.blick(18, ("fest", (-0.2, -0.8)))
    B.ausdruck(24, "genervt")
    B.blick(46, ("fest", (0.9, 0.0)))

    # ================================================================ Max: rennt heran, ausser Atem
    probe = m41.Darsteller41(figs["max"], seed=9)
    dauer_lauf = probe.laufen(0, MAX_ZIEL, ende_richtung=MAX_H)
    ankunft = s1 - 9
    lauf = X.laufen(ankunft - dauer_lauf, MAX_ZIEL, ende_richtung=MAX_H)
    X.kopf = m41.Kurve((4, 0, 0))
    X.brauen = m41.Kurve((0.4, -0.45))
    gesicht41.setze_gesicht41(X.rig, frame=1, augen="punkt", brauen="besorgt", mund="oval")
    for i, fr in enumerate(range(lauf - dauer_lauf, lauf - 6, 5)):
        gesicht41.setze_gesicht41(X.rig, frame=max(1, fr), mund=("oval", "o_klein")[i % 2])
    X.blick(1, ("fest", (-0.85, 0.05)))
    X.handform(lauf + 8, "R", "halten")                                 # haelt die Brezel weiter fest
    X.blick(lauf - 14, B)
    # atemlos: nach vorn gebeugt, Haende auf die Oberschenkel, keucht
    knie_l = X.hand_lokal("L", (X.M["huefte"][0] + 0.05, -0.13, X.S["hueft_z"] - 0.10))
    knie_r = X.hand_lokal("R", (X.M["huefte"][0] + 0.05, -0.13, X.S["hueft_z"] - 0.10))
    X.rumpf.setze(lauf - 2, (24, 0, 0), 8, "schwung4").setze(s1 + 2, (4, 0, 0), 10, "schwung4")
    X.kopf.setze(lauf - 2, (-22, 0, 0), 8, "schwung4").setze(s1 + 2, (0, 4, 0), 10, "schwung4")
    X.hand["L"].setze(lauf - 1, knie_l, 7, "weich")
    X.hand["R"].setze(lauf - 1, knie_r, 7, "weich")
    X.ausdruck(lauf, "erleichtert", brauen_hoch=0.3)
    for i, fr in enumerate(range(lauf + 2, s1 - 1, 4)):
        gesicht41.setze_gesicht41(X.rig, frame=fr, mund=("oval", "o_klein")[i % 2])
    # Satz 1: richtet sich auf, rechte Hand entschuldigend hoch (mit der Brezel), linke offen
    X.ausdruck(s1, "verlegen", brauen_hoch=0.5, brauen_kipp=-0.4)
    X.hand["L"].setze(s1, X.hand_lokal("L", (0.27, -0.16, X.M["schulter"][2] + 0.02)), 9, "schwung4")
    X.handform(s1 + 3, "L", "flach")
    X.hand["R"].setze(s1 + 2, X.hand_lokal("R", (0.20, -0.20, X.M["schulter"][2] - 0.10)), 10, "weich")
    X.akzent(w_brandt, 0.8)
    X.hand["L"].setze(e1 + 2, (0, 0, 0), 12, "weich")
    X.handform(e1 + 8, "L", "rund")
    X.hand["R"].setze(e1 + 2, X.hand_lokal("R", (0.14, -0.17, X.M["schulter"][2] - 0.20)), 12, "weich")

    # Brandt und Lea reagieren auf die Ankunft
    B.blick(lauf - 20, X)
    B.kopf.setze(lauf - 18, (2, 6, 0), 10, "schwung4")
    B.reagiere(lauf - 4, "streng", verzoegerung=5)
    L.blick(lauf - 16, X)
    L.kopf.setze(lauf - 14, (2, 14, -2), 12, "weich")
    L.reagiere(s1 + 6, "genervt", verzoegerung=6)
    for d in (B, L):
        d.zuhoeren(Z[0]["woerter"], bild, 0.35)

    # ================================================================ Satz 2 Brandt: "Sie sind zwoelf Minuten zu spaet."
    B.ausdruck(s2 - 2, "streng", brauen_hoch=-0.35, brauen_kipp=0.55)
    B.hand["L"].setze(s2 - 4, uhr, 9, "schwung4")
    B.blick(s2, ("fest", (-0.2, -0.75)))
    B.kopf.setze(s2, (14, 0, 0), 8, "weich")
    B.blick(w_spaet - 6, X)
    B.kopf.setze(w_spaet - 6, (2, 8, 3), 8, "schwung4")
    B.hand["L"].setze(w_spaet - 4, B.hand_zu("L", kopfpunkt(X, w_spaet, -0.1), w_spaet, reich=0.82), 8, "schwung4")
    B.handform(w_spaet - 2, "L", "zeigen")
    B.akzent(w_spaet + 1, 1.0)
    B.hand["L"].setze(e2 + 4, (0, 0, 0), 12, "weich")
    B.handform(e2 + 10, "L", "rund")
    X.reagiere(s2, "aengstlich", verzoegerung=6, koerper="ducken", staerke=0.8)
    X.reagiere(w_spaet, "beschaemt", verzoegerung=7)
    L.reagiere(w_spaet, "stolz", verzoegerung=8)
    for d in (X, L):
        d.blick(s2 + 4, B)
        d.zuhoeren(Z[1]["woerter"], bild, 0.4)

    # ================================================================ Satz 3 Lea: "Neuer Rekord."
    L.ausdruck(s3 - 1, "stolz")
    L.kopf.setze(s3 - 2, (2, 18, 6), 8, "schwung4")
    L.akzent(s3 + 3, 0.6)
    schluck(L, e3 + 6, 30)
    X.blick(s3 + 3, L)
    X.reagiere(s3, "genervt", verzoegerung=8)
    B.blick(s3 + 5, L)
    B.kopf.setze(s3 + 5, (2, -10, 0), 10, "weich")

    # ================================================================ Satz 4 Max: haelt die Brezel hin
    X.ausdruck(s4 - 1, "begeistert", brauen_hoch=0.6)
    X.blick(s4, B)
    X.hand["R"].setze(s4 + 2, X.hand_zu("R", kopfpunkt(B, s4, -0.45), w_brezel4, reich=0.86), 12, "schwung4")
    X.hand["L"].setze(s4 + 6, X.hand_lokal("L", (0.18, -0.24, X.M["schulter"][2] - 0.14)), 12, "weich")
    X.handform(s4 + 8, "L", "offen")
    X.rumpf.setze(s4 + 2, (7, 0, 0), 10, "weich")
    X.akzent(w_brezel4, 1.0)
    B.blick(s4 + 6, X)
    B.reagiere(s4 + 4, "skeptisch", verzoegerung=6)
    B.kopf.setze(s4 + 10, (8, 6, -6), 12, "weich")
    B.blick(w_brezel4 + 4, (X.pos_bei(w_brezel4)[0] - 0.2, X.pos_bei(w_brezel4)[1] - 0.25, gz + 0.85))
    L.reagiere(s4 + 6, "skeptisch", verzoegerung=6)

    # ================================================================ Gerda kommt mit dem Stock: Satz 5
    probe_g = m41.Darsteller41(figs["gerda"], seed=4)
    dauer_g = probe_g.gehen(0, GERDA_ZIEL, ende_richtung=GERDA_H, schritt=0.20, takt=8)
    ankunft_g = s5 - 4
    G.gehen(ankunft_g - dauer_g, GERDA_ZIEL, ende_richtung=GERDA_H, schritt=0.20, takt=8)
    gesicht41.setze_gesicht41(G.rig, frame=1, stimmung="freundlich")
    G.blick(1, ("fest", (-0.8, -0.1)))
    G.blick(ankunft_g - 30, X)
    G.ausdruck(s5 - 3, "streng", brauen_hoch=-0.3, brauen_kipp=0.6)
    G.hand["R"].setze(s5 + 2, G.hand_lokal("R", (0.31, -0.05, G.M["schulter"][2] + 0.07)), 8, "schwung4")
    stock.art(s5 + 2, "starr", 6)
    for i, fr in enumerate(range(s5 + 10, e5 - 4, 7)):
        G.stoss(fr, "hand.R", (0.02 if i % 2 else -0.02, 0.03, 0.0), 6, "beule")
    G.akzent(w_meine + 1, 0.9)
    G.hand["R"].setze(e5 + 4, (0, 0, 0), 12, "weich")
    stock.art(e5 + 8, "aufrecht", 8)
    G.ausdruck(e5 + 6, "frech")
    for d in (X, B, L):
        d.blick(s5 - 6 + {"max": 0, "brandt": 4, "lea": 7}[d.cid], G)
    X.reagiere(w_meine, "geschockt", verzoegerung=5, koerper="schreck")
    X.hand["R"].setze(w_meine + 6, X.hand_lokal("R", (0.15, -0.18, X.M["schulter"][2] - 0.18)), 10, "weich")
    X.handform(w_meine + 4, "L", "rund")
    X.hand["L"].setze(e5 - 4, X.hand_lokal("L", (X.S["R"] * X.S["kopf_sx"] + 0.06, 0.04, X.M["C"][2] - 0.02)), 10, "schwung4")
    X.reagiere(e5 - 6, "beschaemt", verzoegerung=4)
    B.reagiere(s5 + 2, "ueberrascht", verzoegerung=6)
    L.reagiere(w_meine, "begeistert", verzoegerung=8)
    L.lachen(w_meine + 14, 30, 0.6)

    # ================================================================ Satz 6 Brandt: nimmt die Brezel, stellt Max ein
    X.hand["L"].setze(s6 + 6, (0, 0, 0), 12, "weich")
    B.blick(s6 - 4, G)
    B.blick(w_teilt - 2, X)
    B.ausdruck(s6 - 2, "nachdenklich", brauen_hoch=0.2)
    uebergabe = w_teilt + 12
    gp = Vector(X.pos_bei(uebergabe))
    bp = Vector(B.pos_bei(s6 - 4))
    richtung = (gp - bp).normalized()
    stand = gp - richtung * 0.80
    vor = (stand.x - bp.x, stand.y - bp.y)
    if math.hypot(*vor) > 0.03:
        B.schritt(s6 - 4, vor, dauer=9)
    shB = schulter_bei(B, "L", stand, B.dreh.bei(uebergabe)[0])
    shX = schulter_bei(X, "R", gp, X.dreh.bei(uebergabe)[0])
    P = shB + (shX - shB) * 0.45
    P.z = min(shB.z, shX.z) - 0.10
    hand_b, reich_b = hand_genau(B, "L", P - (shX - shB).normalized() * 0.03, uebergabe)
    hand_x, reich_x = hand_genau(X, "R", P + (shX - shB).normalized() * 0.03, uebergabe)
    print("UEBERGABE", {"bild": uebergabe, "schritt_m": round(math.hypot(*vor), 3), "reich_brandt": round(reich_b, 2), "reich_max": round(reich_x, 2)})
    X.hand["R"].setze(uebergabe - 12, hand_x, 11, "schwung4")
    B.hand["L"].setze(uebergabe - 10, hand_b, 10, "schwung4")
    B.handform(uebergabe - 6, "L", "offen")
    B.handform(uebergabe, "L", "halten")
    X.handform(uebergabe + 2, "R", "offen")
    brezel.halten(uebergabe, B, "L", uebergang=5)
    B.hand["L"].setze(uebergabe + 4, B.hand_lokal("L", (0.14, -0.22, B.M["schulter"][2] - 0.16)), 12, "weich")
    X.hand["R"].setze(uebergabe + 4, (0, 0, 0), 14, "weich")
    X.handform(uebergabe + 16, "R", "rund")
    B.ausdruck(w_eingestellt - 2, "gluecklich", nicken=0.8)
    X.reagiere(w_eingestellt, "ueberrascht", verzoegerung=5)
    G.reagiere(w_eingestellt, "zwinkernd", verzoegerung=8)
    G.blick(w_eingestellt + 8, X)
    L.reagiere(s6 + 4, "freundlich", verzoegerung=6)
    for d in (X, G, L):
        d.blick(s6 + {"max": 2, "gerda": 6, "lea": 9}[d.cid], B)
        d.zuhoeren(Z[5]["woerter"], bild, 0.35)

    # ================================================================ Satz 7 Max: "Wirklich?!" - Jubel
    X.ausdruck(s7 - 1, "geschockt", stark=True, brauen_hoch=0.9)
    X.blick(s7 - 2, B)
    jubel = e7 + 3
    for side in "LR":
        X.hand[side].setze(jubel, X.hand_lokal(side, (0.30, -0.06, X.M["schulter"][2] + 0.34)), 9, "schwung4")
        X.handform(jubel + 2, side, "offen")
    X.ausdruck(jubel + 2, "begeistert", brauen_hoch=0.7)
    X.reagiere(jubel, "begeistert", verzoegerung=1, koerper="freude")
    for d in (B, G, L):
        d.blick(s7 + {"brandt": 3, "gerda": 5, "lea": 6}[d.cid], X)

    # ================================================================ Satz 8 Lea: hebt den Becher - alle lachen
    L.ausdruck(s8 - 2, "freundlich")
    L.hand["L"].setze(w_willkommen - 2, L.hand_lokal("L", (0.20, -0.18, shL + 0.12)), 10, "schwung4")
    L.blick(s8, X)
    L.akzent(w_willkommen + 2, 0.7)
    L.hand["L"].setze(e8 + 8, becher_ruhe, 14, "weich")
    for side in "LR":
        X.hand[side].setze(s8 + 2, (0, 0, 0), 14, "weich")
        X.handform(s8 + 10, side, "rund")
    X.blick(s8 + 4, L)
    X.ausdruck(e8 + 2, "lachend")
    X.lachen(e8 + 4, 40, 1.0)
    G.ausdruck(e8 - 2, "lachend")
    G.lachen(e8, 44, 0.9)
    B.ausdruck(e8 + 6, "lachend")
    B.lachen(e8 + 8, 34, 0.6)
    L.ausdruck(e8 + 10, "lachend")
    L.lachen(e8 + 12, 30, 0.5)
    for d in (B, G):
        d.blick(s8 + 6, L)

    # ---- Mund: in den eigenen Saetzen nur die Mundspur aus dem Ton
    for d in alle:
        fenster = [(F(z["start"]) - 2, F(z["ende"]) + 2) for z in Z if z["sprecher"] == d.cid]
        if fenster:
            keys_weg(d.rig, "mund", fenster)
            d.mund_spur([e for e in mundton["mund"][d.cid] if any(a0 <= e["bild"] <= b0 for a0, b0 in fenster)])
    gesicht41.set_face41(X.rig, frame=e1 + 3, mund="verkniffen")
    gesicht41.set_face41(B.rig, frame=e2 + 3, mund="linie")
    gesicht41.set_face41(L.rig, frame=e3 + 3, mund="feixen")
    gesicht41.set_face41(X.rig, frame=e4 + 3, mund="grinsen_breit")
    gesicht41.set_face41(G.rig, frame=e5 + 3, mund="feixen")
    gesicht41.set_face41(B.rig, frame=e6 + 3, mund="laecheln_breit")
    gesicht41.set_face41(X.rig, frame=e7 + 3, mund="grinsen_breit")
    gesicht41.set_face41(L.rig, frame=e8 + 3, mund="feixen")
    for d in alle:
        d.backen(1, ENDE)

    # ================================================================ Kamera (zehn Einstellungen)
    k = {1: 1, 2: lauf - 36, 3: lauf - 3, 4: s2 - 4, 5: s3 - 4, 6: s4 - 5, 7: max(e4 + 2, s5 - 20), 8: s6 - 5, 9: s7 - 6, 10: s8 - 10}
    E = lambda n: (k[n + 1] - 1) if n < 10 else ENDE
    kamera41.einstellung(cam, [L, B], 1, 25, "halbnah", elev=5, lens=40)              # von vorn-rechts: beide Gesichter sichtbar
    kamera41.einstellung(cam, [L, B], E(1), 21, "halbnah", elev=5, lens=40, zoom=0.92)
    for fr in list(range(k[2], E(2), 6)) + [E(2)]:                        # mitfahren, Max rennt nach links
        x, y = X.pos_bei(fr)
        camera.set_shot(cam, (x - 0.25, y, gz + 0.85), 2.3, -38, 6, 0.0, 35, frame=fr)
    kamera41.einstellung(cam, [B, X], k[3], 10, "halbnah", elev=4, lens=40)
    kamera41.einstellung(cam, [B, X], E(3), 8, "halbnah", elev=4, lens=40, zoom=0.95)
    for fr, z in ((k[4], 1.0), (E(4), 0.93)):                              # Brandt nah, leicht von unten
        kamera41.einstellung(cam, [B], fr, 30, "nah", elev=-6, lens=50, zoom=z, rand=0.16)
    for fr, z in ((k[5], 1.0), (E(5), 0.92)):                              # Lea nah
        kamera41.einstellung(cam, [L], fr, 24, "nah", elev=3, lens=55, zoom=z, rand=0.16)
    for fr, z in ((k[6], 1.0), (E(6), 0.93)):                              # Max halbnah von vorn-links, bietet die Brezel an
        kamera41.einstellung(cam, [X], fr, -30, "halbnah", elev=3, lens=45, zoom=z, rand=0.30)
    kamera41.einstellung(cam, [B, X, G], k[7], 16, "total", elev=6, lens=35)   # Gerda kommt dazu
    kamera41.einstellung(cam, [B, X, G], E(7), 14, "total", elev=6, lens=35, zoom=0.94)
    kamera41.einstellung(cam, [B, X], k[8], 16, "halbnah", elev=4, lens=40)   # Uebergabe, beide Gesichter zur Kamera
    kamera41.einstellung(cam, [B, X], E(8), 14, "halbnah", elev=4, lens=40, zoom=0.95)
    kamera41.einstellung(cam, [X], k[9], -32, "nah", elev=2, lens=50, rand=0.20)   # "Wirklich?!" - Ranfahrt auf sein Gesicht
    kamera41.einstellung(cam, [X], E(9), -32, "nah", elev=2, lens=50, rand=0.20, zoom=0.92)
    kamera41.einstellung(cam, alle, k[10], 2, "total", elev=10, lens=32, zoom=1.04)   # alle vier
    kamera41.einstellung(cam, alle, ENDE, 4, "total", elev=9, lens=32, zoom=0.98)
    camera.smooth(cam)
    schnitte = tuple(k[n] for n in range(2, 11))
    for c in schnitte:
        camera.hard_cut(cam, c)
    lighting.apply(scene, LICHT, -5)
    mat3.toenen(LICHT)
    for ob in scene.objects:
        if ob.type == "LIGHT" and hasattr(ob.data, "use_shadow_jitter"):
            ob.data.use_shadow_jitter = False

    # ================================================================ Blick, Lidschlag, Gesicht-Sichtbarkeit, Gegenstaende
    for d in alle:
        keys_weg(d.rig, "blick_x")
        keys_weg(d.rig, "blick_y")
    m41.blicke_backen(alle, scene, cam, 1, ENDE, schnitte=schnitte)
    for d in alle:
        m41.blinzeln41(d, 1, ENDE)
    m41.gesicht_backen(alle, scene, cam, 1, ENDE)
    for d in alle:
        m41.brauen_weich(d.rig)
    print("GESICHT-WECHSEL", {d.cid: d.gesicht_wechsel for d in alle})
    requisiten = [becher, koffer, stock, brezel]
    requisit41.backen(requisiten, scene, 1, ENDE)

    # geplante Flugphasen beim Rennen fuer die allgemeine Bodenpruefung kennzeichnen
    for d in alle:
        d.rig["studio_schwebt"] = 0
        d.rig.keyframe_insert('["studio_schwebt"]', frame=1)
        vorher = 0
        for f in range(1, ENDE + 1):
            jetzt = int(any(d._zug_bei("L", g) and d._zug_bei("R", g) for g in (f, f - 1)))
            if jetzt != vorher:
                d.rig["studio_schwebt"] = jetzt
                d.rig.keyframe_insert('["studio_schwebt"]', frame=f)
                vorher = jetzt
        set_interpolation(d.rig, "CONSTANT", path_contains="studio_schwebt")

    # ---- Daten fuer Ton und Lippenpruefung
    (BASE / "ton").mkdir(parents=True, exist_ok=True)
    laeufe = [(ph["fs"], ph["fe"]) for d in alle for ph in d.lauf_phasen]
    schritte = [{"figur": d.cid, "t": round((z["f1"] - 1) / 30.0, 3), "laufen": any(a0 <= z["f1"] <= b0 for a0, b0 in laeufe)}
                for d in alle for side in "LR" for z in d.zuege[side] if 1 <= z["f1"] <= ENDE]
    (BASE / "ton" / "schritte.json").write_text(json.dumps(sorted(schritte, key=lambda s: s["t"]), indent=1), encoding="utf-8")
    ist = {}
    for d in alle:
        fc = next(c for c in fcurves_of(d.rig) if c.data_path.endswith('["face"]["mund"]'))
        ist[d.cid] = ["linie"] + [gesicht41.MUND[int(round(fc.evaluate(f)))] for f in range(1, ENDE + 1)]
    alt = json.loads((BASE / "mund_ist.json").read_text(encoding="utf-8")) if (BASE / "mund_ist.json").is_file() else None
    geaendert = sorted({f for sp in ist for f in range(1, ENDE + 1) if alt is None or alt.get(sp, [None] * (ENDE + 1))[f] != ist[sp][f]})
    (BASE / "mund_ist.json").write_text(json.dumps(ist, ensure_ascii=False), encoding="utf-8")
    (BASE / "zeiten.json").write_text(json.dumps({"ende": ENDE, "schnitte_bild": list(schnitte),
                                                  "schnitte_s": [round((c - 1) / 30.0, 3) for c in schnitte],
                                                  "ankunft_max": lauf, "uebergabe": uebergabe,
                                                  "zeilen": [(F(z["start"]), F(z["ende"])) for z in Z]}, indent=1), encoding="utf-8")
    (BASE / "szene").mkdir(exist_ok=True)
    blend = save_blend(BASE / "szene" / "SC_charaktertest_v41.blend")
    print("ZEITEN", {"ende": ENDE, "schnitte": list(schnitte), "ankunft": lauf, "uebergabe": uebergabe})

    if not a.ohne_pruefung:
        rep = qa_scene.Report(scene, "S3_animation")
        for key in ("technik", "namen", "schatten", "kamera", "material"):
            qa_scene.CHECKS[key](rep)
        # Bodenkontakt auf der gespeicherten Datei (frisch geladen), siehe 74_v41_bodenpruefung.py
        aus = subprocess.run([bpy.app.binary_path, "-b", str(blend), "-P", str(Path(__file__).with_name("74_v41_bodenpruefung.py"))],
                             capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
        for zeile in aus.splitlines():
            if zeile.startswith("BODEN|"):
                _, status, objekt, text, bildnr = zeile.split("|", 4)
                if status == "OK":
                    rep.ok("Bodenkontakt", text + " (gespeicherte Szene, frisch geladen)")
                else:
                    rep.add("Bodenkontakt", status, text, objekt, int(bildnr) if bildnr.strip().isdigit() else None)
        pruefung41.pruefe_figuren41(rep, [d.rig for d in alle], SPECS)
        pruefung41.pruefe_bewegung41(rep, scene, alle)
        pruefung41.pruefe_haende41(rep, scene, cam, alle, requisiten)
        pruefung41.pruefe_ueberdeckung41(rep, scene, cam, alle, Z, bild, schnitte)
        pruefe_bild(rep, scene, cam, alle)
        bericht = qa_scene.write(rep, "charaktertest_v41")
        (V41 / "06_pruefung").mkdir(exist_ok=True)
        shutil.copyfile(bericht, V41 / "06_pruefung" / "szenenpruefung_v41.md")
        c = rep.counts()
        print(f"QA: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise")
        for it in rep.items:
            if it["status"] != "OK":
                print(f"  {it['status']:8} {it['pruefung']:18} {str(it['objekt']):14} {it['text']} (Bild {it.get('bild')})")
    if a.bilder:
        for fr in [int(x) for x in a.bilder.split(",")]:
            render.render_still(scene, BASE / "probe" / f"probe_{fr:04d}.png", frame=fr)
        return
    if a.bereich:
        b0, b1 = (int(x) for x in a.bereich.split("-"))
        for fr in range(b0, b1 + 1):
            render.render_still(scene, BASE / "bilder" / f"bild_{fr:04d}.png", frame=fr)
        return
    if a.nur_szene:
        return
    render.render_frames(scene, BASE / "bilder", 1, ENDE)
    print("BILDER FERTIG", blend)


if __name__ == "__main__":
    main()
