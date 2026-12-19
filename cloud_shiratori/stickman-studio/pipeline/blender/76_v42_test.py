"""76_v42_test.py - Produktionstest Version 4.2 "Der Schluessel": alle vier Grundcharaktere, gut 26 s.

Vorher:   python pipeline/tools/v42_dialog_ton.py
Aufruf:   blender -b --factory-startup -P pipeline/blender/76_v42_test.py -- [--nur-szene] [--ohne-pruefung] [--bilder 40,120] [--bereich 200-260]
Danach:   python pipeline/tools/v42_mischung.py ; python pipeline/tools/v42_lippen_pruefung.py

Geschichte: Herr Brandt rüttelt an der verschlossenen Cafetür, dreht sich um und klopft seine Taschen ab.
Brandt: "Wo ist nur mein Schlüssel?" - Lea (mit Kaffee, zeigt auf seine andere Seite): "In der anderen Tasche?" -
Brandt (wütend, der Koffer schwingt): "Da habe ich schon geschaut!" - Max rennt die Strasse entlang, überholt Oma Gerda,
den Schlüssel hoch: "Herr Brandt! Ich habe ihn gefunden!" - Gerda kommt mit dem Stock nach: "Gefunden? Ich habe ihn dir
gezeigt!" - Max (verlegen, kratzt sich am Kopf): "Na gut, wir beide." - Lea (prostet): "Was für ein Team!" - Max gibt
Brandt den Schlüssel, Brandt hebt ihn hoch: "Dann gibt's heute Kuchen für alle!" - Gerda: "Aber mit Sahne!" - Jubel.

Neu gegenüber 4.1 (siehe charakterdesign_v4_2/README.md): Rennen aus motion42, Strasse aus strasse42, Totalen aus den
echten Posen gerahmt (kamera42), Leas deutlichere Mimik, zusätzliche Prüfungen (pruefung42).
"""
import argparse
import importlib.util
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

from studio import camera, lighting, qa_scene, render, stage  # noqa: E402
from studio.bl_utils import fcurves_of, new_action, save_blend, set_interpolation  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v41 import figur41, gesicht41, kamera41, pruefung41, requisit41  # noqa: E402
from studio.v42 import kamera42, motion42, pruefung42, requisit42, strasse42  # noqa: E402

# Hilfsfunktionen aus dem 4.1-Test wiederverwenden (die Datei wird nur gelesen)
_spec = importlib.util.spec_from_file_location("t41", Path(__file__).with_name("73_v41_test.py"))
t41 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(t41)
F, wort, keys_weg, schulter_bei, hand_genau, kopfpunkt, pruefe_bild = (t41.F, t41.wort, t41.keys_weg, t41.schulter_bei,
                                                                        t41.hand_genau, t41.kopfpunkt, t41.pruefe_bild)

V42 = ROOT / "charakterdesign_v4_2"
BASE = V42 / "05_animationstest"
SPECS = V42 / "03_figuren" / "specs"
LICHT = "tag_mittag"
LEA_XY, LEA_H = (-1.05, 1.55), 58.0
BRANDT_TUER, BRANDT_XY, BRANDT_H = (0.13, 2.13), (-0.12, 1.98), 4.0
MAX_START, MAX_ZIEL, MAX_H = (7.6, 1.05), (0.42, 1.30), -58.0
GERDA_START, GERDA_ZIEL, GERDA_H = (4.05, 1.95), (1.06, 1.46), -66.0
EINSTELLUNGEN = ["1 Totale Strasse", "2 Zweier Brandt/Lea", "3 Lea nah", "4 Brandt nah", "5 Max rennt (mitfahrend)",
                 "6 Dreier, Gerda kommt", "7 Gerda und Max", "8 Max nah", "9 Lea nah", "10 Uebergabe Max/Brandt",
                 "11 Vierer: Kuchen fuer alle", "12 Gerda halbnah", "13 Vierer: Jubel"]


def schluck(d, f, mund, ruhe, dauer=30):
    d.hand["L"].setze(f, mund, 10, "schwung4").setze(f + dauer - 10, ruhe, 12, "weich")
    d.kopf.setze(f + 4, (-8, 6, 4), 10, "weich").setze(f + dauer - 8, (3, 8, -2), 12, "weich")
    gesicht41.setze_gesicht41(d.rig, frame=f + 8, augen="zu")
    gesicht41.setze_gesicht41(d.rig, frame=f + dauer - 6, augen=d.rig.get("v4_ruhe_augen", "lid"))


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

    scene, cam = stage.new_stage("SC_produktionstest_v42", LICHT, "final", boden_material="MAT_welt_sand")
    scene.frame_start, scene.frame_end = 1, ENDE
    scene.eevee.use_raytracing = False
    scene.eevee.shadow_ray_count, scene.eevee.shadow_step_count = 4, 16
    ziele = strasse42.strasse42(scene)
    mat3.toenen(LICHT)
    gz = strasse42.GEHWEG_Z
    figs = {}
    for cid, ort, h in (("lea", LEA_XY, LEA_H), ("brandt", BRANDT_TUER, 180.0), ("max", MAX_START, -90.0), ("gerda", GERDA_START, -80.0)):
        fig = figur41.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"])
        fig["rig"].location, fig["rig"].rotation_euler = (ort[0], ort[1], gz), (0.0, 0.0, math.radians(h))
        new_action(fig["rig"], f"ACT_test42_{cid}")
        fig["rig"]["studio_rolle"] = "neben"
        figs[cid] = fig
    figur41.zur_kamera(cam)
    bpy.context.view_layer.update()
    L = motion42.Darsteller42(figs["lea"], seed=21, lebendig=0.85)
    B = motion42.Darsteller42(figs["brandt"], seed=33, lebendig=0.75)
    X = motion42.Darsteller42(figs["max"], seed=9, lebendig=1.2)
    G = motion42.Darsteller42(figs["gerda"], seed=4, lebendig=0.85)
    alle = [L, B, X, G]

    (s1, e1), (s2, e2), (s3, e3), (s4, e4), (s5, e5), (s6, e6), (s7, e7), (s8, e8), (s9, e9) = [(F(z["start"]), F(z["ende"])) for z in Z]
    w_anderen = wort(Z[1], "anderen", s2 + 6)
    w_geschaut = wort(Z[2], "geschaut", s3 + 15)
    w_ich4 = wort(Z[3], "ich", s4 + 24)
    w_gefunden4 = wort(Z[3], "gefunden", s4 + 49)
    w_ich5 = wort(Z[4], "ich", s5 + 16)
    w_gezeigt = wort(Z[4], "gezeigt", s5 + 59)
    w_beide = wort(Z[5], "beide", s6 + 26)
    w_team = wort(Z[6], "team", s7 + 21)
    w_kuchen = wort(Z[7], "kuchen", s8 + 15)
    w_alle = wort(Z[7], "alle", s8 + 32)
    w_sahne = wort(Z[8], "sahne", s9 + 7)

    # ---- Gegenstaende
    col_obj = bpy.data.collections["COL_objekte"]
    becher = requisit41.Requisit(figur41.requisit_fuer(figs["lea"], "becher", col_obj), "aufrecht", tiefe=0.034)
    koffer = requisit41.Requisit(figur41.requisit_fuer(figs["brandt"], "koffer", col_obj), "pendel", tiefe=0.030, pendel_laenge=0.15)
    stock = requisit41.Requisit(figur41.requisit_fuer(figs["gerda"], "stock", col_obj), "aufrecht", tiefe=0.025)
    schluessel = requisit41.Requisit(requisit42.requisit_fuer42(figs["max"], "schluessel", col_obj), "aufrecht", tiefe=0.028)
    becher.halten(1, L, "L")
    koffer.halten(1, B, "R")
    stock.halten(1, G, "R")
    schluessel.halten(1, X, "R")
    for d, side in ((L, "L"), (B, "R"), (G, "R"), (X, "R")):
        d.handform(1, side, "halten")

    # ================================================================ Lea: trinkt, kommentiert, zeigt, prostet
    shL = L.M["schulter"][2]
    becher_ruhe = L.hand_lokal("L", (0.13, -0.20, shL - 0.17))
    becher_mund = L.hand_lokal("L", (0.10, -0.17, L.M["C"][2] - 0.92 * L.S["R"]))
    L.hand["L"] = motion42.Kurve(becher_ruhe)
    L.kopf = motion42.Kurve((3, 6, -2))
    gesicht41.setze_gesicht41(L.rig, frame=1, stimmung="neutral")
    L.blick(1, B)
    schluck(L, 16, becher_mund, becher_ruhe, 32)
    L.reagiere(s1 + 4, "skeptisch", verzoegerung=8)
    L.zuhoeren(Z[0]["woerter"], bild, 0.35)
    # Satz 2: "In der anderen Tasche?" - zeigt mit der freien Hand auf Brandts andere Seite
    L.ausdruck(s2 - 2, "stolz")
    L.kopf.setze(s2 - 2, (2, 14, 6), 8, "schwung4")
    zielpunkt = (BRANDT_XY[0] - 0.22, BRANDT_XY[1] - 0.05, gz + 0.62)
    L.hand["R"].setze(w_anderen - 8, L.hand_zu("R", zielpunkt, w_anderen, reich=0.80), 9, "schwung4")
    L.handform(w_anderen - 5, "R", "zeigen")
    L.akzent(w_anderen + 1, 0.6)
    L.hand["R"].setze(e2 + 6, (0, 0, 0), 12, "weich")
    L.handform(e2 + 12, "R", "rund")
    L.reagiere(w_geschaut, "genervt", verzoegerung=8)
    schluck(L, e3 + 10, becher_mund, becher_ruhe, 30)

    # ================================================================ Brandt: Tuer, Umdrehen, Taschen, Wut
    B.kopf = motion42.Kurve((6, 0, 0))
    gesicht41.setze_gesicht41(B.rig, frame=1, stimmung="genervt")
    klinke = Vector(ziele["klinke"]) + Vector((0.0, -0.035, 0.0))
    hk, reich_k = hand_genau(B, "L", klinke, 8, grenze=0.92)
    B.hand["L"].setze(4, hk, 8, "schwung4")
    B.handform(8, "L", "halten")
    for i, fr in enumerate(range(14, 38, 4)):                       # ruettelt an der Tuer
        B.stoss(fr, "hand.L", (0.0, 0.010, 0.030 if i % 2 == 0 else -0.030), 4, "beule")
        B.stoss(fr, "rumpf", (2.0 if i % 2 == 0 else -1.5, 0.0, 0.0), 4, "beule")
    B.hand["L"].setze(40, (0, 0, 0), 10, "weich")
    B.handform(44, "L", "rund")
    B.kopf.setze(36, (4, 0, 0), 6, "weich")
    dreh_ende = B.umdrehen(46, BRANDT_H, dauer=14, kopf_vorweg=0.45)
    halb = ((BRANDT_XY[0] - BRANDT_TUER[0]) / 2, (BRANDT_XY[1] - BRANDT_TUER[1]) / 2)
    B.schritt(dreh_ende + 1, halb, dauer=8)                       # zwei kleine Schritte weg von der Tuer
    B.schritt(dreh_ende + 11, halb, dauer=8)
    B.blick(46, L)
    B.ausdruck(dreh_ende - 4, "besorgt")
    # Satz 1: klopft mit der linken Hand die Taschen ab (Hose, Brust), schaut an sich herunter
    tasche = (B.M["huefte"][0] + 0.11, -0.06, B.S["hueft_z"] + 0.02)
    brust = (0.07, -0.19, B.M["schulter"][2] - 0.16)
    klopf_ende = B.abklopfen(s1 - 14, "L", [tasche, brust, tasche], takt=7, dauer=6)
    B.handform(s1 - 12, "L", "flach")
    B.kopf.setze(s1 - 14, (16, 6, 0), 10, "weich").setze(s1 + 14, (14, -6, 0), 12, "weich").setze(e1 - 2, (2, 10, 0), 10, "schwung4")
    B.blick(s1 - 12, ("fest", (0.0, -0.9)))
    B.blick(e1 - 4, L)
    B.hand["L"].setze(klopf_ende + 2, (0, 0, 0), 12, "weich")
    B.handform(klopf_ende + 6, "L", "rund")
    B.akzent(s1 + 20, 0.6)
    B.zuhoeren(Z[1]["woerter"], bild, 0.3)
    B.reagiere(w_anderen, "skeptisch", verzoegerung=6)
    # Satz 3: wuetend - Faust schuettelt, Koffer schwingt
    B.ausdruck(s3 - 2, "wuetend")
    B.hand["L"].setze(s3 - 2, B.hand_lokal("L", (0.24, -0.20, B.M["schulter"][2] + 0.05)), 8, "schwung4")
    B.handform(s3, "L", "faust")
    B.hand["R"].setze(s3, B.hand_lokal("R", (0.30, -0.06, B.S["hueft_z"] + 0.12)), 9, "schwung4")
    for i, fr in enumerate(range(s3 + 6, e3 - 2, 6)):
        B.stoss(fr, "hand.L", (0.0, 0.03 if i % 2 == 0 else -0.02, 0.0), 6, "beule")
    B.akzent(w_geschaut + 1, 1.0)
    B.stoss(s3 + 2, "rumpf", (-5.0, 0.0, 0.0), 14, "nicken")
    B.hand["L"].setze(e3 + 4, (0, 0, 0), 12, "weich")
    B.hand["R"].setze(e3 + 4, (0, 0, 0), 14, "weich")
    B.handform(e3 + 10, "L", "rund")
    B.ausdruck(e3 + 8, "genervt")

    # ================================================================ Max: rennt heran, ueberholt Gerda, Schluessel hoch
    probe = motion42.Darsteller42(figs["max"], seed=9)
    dauer_lauf = probe.laufen(0, MAX_ZIEL, ende_richtung=MAX_H)
    ankunft = w_ich4 - 3
    lauf = X.laufen(ankunft - dauer_lauf, MAX_ZIEL, ende_richtung=MAX_H)
    lauf_start = ankunft - dauer_lauf
    X.kopf = motion42.Kurve((4, 0, 0))
    X.brauen = motion42.Kurve((0.5, 0.0))
    gesicht41.setze_gesicht41(X.rig, frame=1, stimmung="begeistert")
    X.blick(1, ("fest", (-0.85, 0.05)))
    # laufen() setzt Faeuste fuer das Rennen - die rechte Hand haelt aber den Schluessel: diese Eintraege entfernen
    X.handformen = [hf for hf in X.handformen if not (hf[1] == "R" and hf[0] >= lauf_start - 4)]
    # "Herr Brandt!" im Laufen: Schluessel hochhalten
    hoch_r = X.hand_lokal("R", (0.20, -0.10, X.M["C"][2] + 0.10))
    X.hand["R"].setze(s4 - 6, hoch_r, 8, "schwung4")
    X.blick(s4 - 10, B)
    X.ausdruck(s4 - 2, "begeistert", brauen_hoch=0.7)
    # angekommen: "Ich habe ihn gefunden!" - stolz, Schluessel zu Brandt hin, linke Hand in die Huefte
    X.hand["R"].setze(lauf - 2, X.hand_zu("R", kopfpunkt(B, lauf, -0.25), lauf, reich=0.80), 10, "schwung4")
    X.hand["L"].setze(lauf, X.hand_lokal("L", (X.M["huefte"][0] + 0.13, 0.02, X.S["hueft_z"] + 0.05)), 10, "weich")
    X.handform(lauf + 4, "L", "flach")
    X.ausdruck(w_ich4, "stolz", brauen_hoch=0.4)
    X.akzent(w_gefunden4 + 1, 1.0)
    X.stoss(lauf + 1, "rumpf", (5.0, 0.0, 0.0), 18, "nicken")      # ausser Atem
    X.stoss(lauf + 14, "rumpf", (3.0, 0.0, 0.0), 16, "nicken")
    # Lea und Brandt hoeren ihn rufen, drehen die Koepfe
    B.blick(s4 + 4, X)
    B.kopf.setze(s4 + 4, (2, -16, 0), 10, "schwung4")
    B.reagiere(s4, "ueberrascht", verzoegerung=7)
    L.blick(s4 + 6, X)
    L.kopf.setze(s4 + 6, (2, -4, -2), 12, "weich")
    L.reagiere(s4, "ueberrascht", verzoegerung=9, koerper="schreck", staerke=0.5)
    B.reagiere(w_gefunden4, "erleichtert", verzoegerung=8)
    L.reagiere(w_gefunden4, "freundlich", verzoegerung=10)
    for d in (B, L):
        d.zuhoeren(Z[3]["woerter"][2:], bild, 0.35)

    # ================================================================ Gerda: kommt mit dem Stock nach
    probe_g = motion42.Darsteller42(figs["gerda"], seed=4)
    dauer_g = probe_g.gehen(0, GERDA_ZIEL, ende_richtung=GERDA_H, schritt=0.18, takt=9)
    ankunft_g = s5 - 2                                         # kommt in Einstellung 6 von rechts ins Bild, bleibt in 7 stehen
    G.gehen(ankunft_g - dauer_g, GERDA_ZIEL, ende_richtung=GERDA_H, schritt=0.18, takt=9)
    G.kopf = motion42.Kurve((4, 0, 0))
    gesicht41.setze_gesicht41(G.rig, frame=1, stimmung="freundlich")
    G.blick(1, ("fest", (-0.6, 0.0)))
    G.blick(lauf_start + 30, X)
    G.reagiere(lauf - 20, "skeptisch", verzoegerung=6)
    # Satz 5: "Gefunden?" (Kopf schief) - "Ich" (Hand an die Brust) - "gezeigt!" (Stock nach vorn oben)
    G.ausdruck(s5 - 2, "skeptisch", brauen_hoch=0.4)
    G.kopf.setze(s5 - 2, (4, -6, 10), 8, "schwung4")
    G.hand["L"].setze(w_ich5 - 6, G.hand_lokal("L", (0.05, -0.17, G.M["schulter"][2] - 0.12)), 8, "schwung4")
    G.handform(w_ich5 - 3, "L", "flach")
    G.akzent(w_ich5 + 1, 0.7)
    G.hand["L"].setze(w_gezeigt - 6, (0, 0, 0), 12, "weich")
    G.handform(w_gezeigt, "L", "rund")
    G.ausdruck(w_gezeigt - 4, "streng", brauen_hoch=-0.3, brauen_kipp=0.6)
    G.hand["R"].setze(w_gezeigt - 6, G.hand_lokal("R", (0.30, -0.12, G.M["schulter"][2] + 0.06)), 8, "schwung4")
    stock.art(w_gezeigt - 4, "starr", 6)
    for i, fr in enumerate(range(w_gezeigt + 4, e5 + 4, 6)):
        G.stoss(fr, "hand.R", (0.018 if i % 2 else -0.018, 0.025, 0.0), 6, "beule")
    G.akzent(w_gezeigt + 2, 0.9)
    G.hand["R"].setze(e5 + 8, (0, 0, 0), 12, "weich")
    stock.art(e5 + 12, "aufrecht", 8)
    G.ausdruck(e5 + 8, "zwinkernd")
    for d in (X, B, L):
        d.blick(s5 - 4 + {"max": 0, "brandt": 3, "lea": 6}[d.cid], G)
    X.reagiere(s5, "geschockt", verzoegerung=5, koerper="schreck")
    X.hand["R"].setze(s5 + 6, X.hand_lokal("R", (0.16, -0.18, X.M["schulter"][2] - 0.16)), 12, "weich")
    X.hand["L"].setze(s5 + 6, (0, 0, 0), 12, "weich")
    X.handform(s5 + 10, "L", "rund")
    X.reagiere(w_gezeigt, "beschaemt", verzoegerung=6)
    B.reagiere(w_ich5, "skeptisch", verzoegerung=8)
    L.reagiere(w_ich5, "begeistert", verzoegerung=8)
    L.schritt(s5 + 6, (0.17, 0.07), dauer=8)                     # kommt neugierig naeher (zwei kleine Schritte,
    L.schritt(s5 + 18, (0.16, 0.06), dauer=8)                    #  ein grosser ueberstreckte das Bein)
    L.lachen(w_gezeigt + 10, 26, 0.5)

    # ================================================================ Satz 6 Max: "Na gut, wir beide." - kratzt sich am Kopf
    kratz = X.hand_lokal("L", (X.S["R"] * X.S["kopf_sx"] + 0.05, 0.04, X.M["C"][2] + 0.02))
    X.hand["L"].setze(s6 - 8, kratz, 10, "schwung4")
    X.handform(s6 - 4, "L", "rund")
    for fr in range(s6 + 2, e6 - 6, 5):
        X.stoss(fr, "hand.L", (0.0, 0.012, 0.0), 5, "beule")
    X.ausdruck(s6 - 2, "verlegen", brauen_hoch=0.45, brauen_kipp=-0.35)
    X.blick(s6, G)
    X.kopf.setze(s6, (4, 8, 8), 10, "weich")
    X.ausdruck(w_beide - 2, "freundlich")
    X.akzent(w_beide + 1, 0.6)
    X.hand["L"].setze(e6 + 2, (0, 0, 0), 12, "weich")
    G.reagiere(w_beide, "lachend", verzoegerung=6)
    G.lachen(w_beide + 8, 24, 0.6)
    B.reagiere(s6 + 6, "nachdenklich", verzoegerung=6)

    # ================================================================ Satz 7 Lea: "Was fuer ein Team!" - prostet
    L.ausdruck(s7 - 2, "stolz")
    L.blick(s7, X)
    L.hand["L"].setze(w_team - 8, L.hand_lokal("L", (0.20, -0.20, shL + 0.10)), 10, "schwung4")
    L.akzent(w_team + 1, 0.7)
    L.hand["L"].setze(e7 + 6, becher_ruhe, 14, "weich")
    B.reagiere(w_team, "freundlich", verzoegerung=8)
    X.reagiere(w_team, "gluecklich", verzoegerung=6)
    for d in (X, G, B):
        d.blick(s7 + {"max": 2, "gerda": 5, "brandt": 8}[d.cid], L)

    # ================================================================ Uebergabe: Max gibt Brandt den Schluessel
    uebergabe = e7 + 26
    xp = Vector(X.pos_bei(uebergabe))
    bp = Vector(B.pos_bei(uebergabe))
    shB = schulter_bei(B, "L", bp, B.dreh.bei(uebergabe)[0])
    shX = schulter_bei(X, "R", xp, X.dreh.bei(uebergabe)[0])
    P = shB + (shX - shB) * 0.5
    P.z = min(shB.z, shX.z) - 0.12
    hand_b, reich_b = hand_genau(B, "L", P - (shX - shB).normalized() * 0.03, uebergabe)
    hand_x, reich_x = hand_genau(X, "R", P + (shX - shB).normalized() * 0.03, uebergabe)
    print("UEBERGABE", {"bild": uebergabe, "abstand_m": round((xp - bp).length, 3), "reich_brandt": round(reich_b, 2), "reich_max": round(reich_x, 2)})
    X.blick(e7 + 6, B)
    B.blick(e7 + 8, X)
    X.hand["R"].setze(uebergabe - 16, hand_x, 12, "schwung4")
    X.ausdruck(uebergabe - 14, "freundlich")
    B.hand["L"].setze(uebergabe - 10, hand_b, 10, "schwung4")
    B.handform(uebergabe - 6, "L", "offen")
    B.handform(uebergabe, "L", "halten")
    X.handform(uebergabe + 2, "R", "offen")
    schluessel.halten(uebergabe, B, "L", uebergang=5)
    anschauen = B.hand_lokal("L", (0.16, -0.24, B.M["C"][2] - 0.30))
    B.hand["L"].setze(uebergabe + 4, anschauen, 12, "weich")
    B.blick(uebergabe + 6, ("fest", (0.25, -0.35)))
    B.ausdruck(uebergabe + 8, "erleichtert")
    X.hand["R"].setze(uebergabe + 4, (0, 0, 0), 14, "weich")
    X.handform(uebergabe + 16, "R", "rund")

    # ================================================================ Satz 8 Brandt: "Dann gibt's heute Kuchen fuer alle!"
    B.ausdruck(s8 - 3, "gluecklich", nicken=0.6)
    B.blick(s8 - 2, X)
    B.hand["L"].setze(w_kuchen - 8, B.hand_lokal("L", (0.22, -0.14, B.M["C"][2] + 0.12)), 10, "schwung4")
    B.akzent(w_alle + 1, 1.0)
    B.hand["R"].setze(w_alle - 4, B.hand_lokal("R", (0.26, -0.10, B.S["hueft_z"] + 0.10)), 9, "schwung4")
    X.reagiere(w_kuchen, "begeistert", verzoegerung=6, koerper="freude")
    L.reagiere(w_kuchen, "gluecklich", verzoegerung=9)
    G.reagiere(w_kuchen, "gluecklich", verzoegerung=7)
    for d in (X, G, L):
        d.blick(s8 + {"max": 2, "gerda": 5, "lea": 8}[d.cid], B)
        d.zuhoeren(Z[7]["woerter"], bild, 0.35)

    # ================================================================ Satz 9 Gerda: "Aber mit Sahne!" - Stock hoch, Jubel
    G.ausdruck(s9 - 2, "frech")
    G.blick(s9, B)
    G.hand["R"].setze(w_sahne - 8, G.hand_lokal("R", (0.33, -0.02, G.M["schulter"][2] + 0.18)), 9, "schwung4")
    stock.art(w_sahne - 6, "starr", 6)
    G.akzent(w_sahne + 1, 0.9)
    G.hand["R"].setze(e9 + 16, (0, 0, 0), 14, "weich")
    stock.art(e9 + 20, "aufrecht", 8)
    jubel = e9 + 4
    for side in "LR":
        X.hand[side].setze(jubel, X.hand_lokal(side, (0.30, -0.06, X.M["schulter"][2] + 0.34)), 9, "schwung4")
        X.handform(jubel + 2, side, "offen")
    X.ausdruck(jubel, "lachend")
    X.springen(jubel + 8, 0.07, 10)
    X.springen(jubel + 30, 0.05, 9)
    X.lachen(jubel + 44, 34, 1.0)
    for side in "LR":
        X.hand[side].setze(jubel + 52, (0, 0, 0), 16, "weich")
        X.handform(jubel + 60, side, "rund")
    B.hand["L"].setze(e8 + 8, B.hand_lokal("L", (0.16, -0.22, B.M["schulter"][2] - 0.10)), 14, "weich")
    B.hand["R"].setze(e8 + 8, (0, 0, 0), 14, "weich")
    B.ausdruck(e9 + 2, "lachend")
    B.lachen(e9 + 4, 36, 0.6)
    G.ausdruck(e9 + 4, "lachend")
    G.lachen(e9 + 6, 40, 0.8)
    L.ausdruck(s9 + 8, "lachend")
    L.hand["L"].setze(jubel + 4, L.hand_lokal("L", (0.20, -0.18, shL + 0.14)), 10, "schwung4")
    L.lachen(jubel + 8, 32, 0.6)
    L.hand["L"].setze(jubel + 50, becher_ruhe, 14, "weich")
    for d in (B, X, L):
        d.blick(s9 + 2, G)
    for d in alle:
        d.blick(jubel + 20, ("fest", (0.0, 0.1)))

    # ---- Mund: in den eigenen Saetzen nur die Mundspur aus dem Ton
    for d in alle:
        fenster = [(F(z["start"]) - 2, F(z["ende"]) + 2) for z in Z if z["sprecher"] == d.cid]
        if fenster:
            keys_weg(d.rig, "mund", fenster)
            d.mund_spur([e for e in mundton["mund"][d.cid] if any(a0 <= e["bild"] <= b0 for a0, b0 in fenster)])
    gesicht41.set_face41(B.rig, frame=e1 + 3, mund="schief")
    gesicht41.set_face41(L.rig, frame=e2 + 3, mund="feixen")
    gesicht41.set_face41(B.rig, frame=e3 + 3, mund="zaehne_wut")
    gesicht41.set_face41(X.rig, frame=e4 + 3, mund="grinsen_breit")
    gesicht41.set_face41(G.rig, frame=e5 + 3, mund="feixen")
    gesicht41.set_face41(X.rig, frame=e6 + 3, mund="verkniffen")
    gesicht41.set_face41(L.rig, frame=e7 + 3, mund="feixen")
    gesicht41.set_face41(B.rig, frame=e8 + 3, mund="laecheln_breit")
    gesicht41.set_face41(G.rig, frame=e9 + 3, mund="lachen")
    for d in alle:
        d.backen(1, ENDE)
    bpy.context.view_layer.update()

    # ================================================================ Kamera (zwoelf Einstellungen)
    k = {1: 1, 2: 58, 3: s2 - 4, 4: e2 + 6, 5: e3 + 5, 6: lauf - 12, 7: s5 - 4, 8: e5 + 8, 9: e6 + 8, 10: e7 + 4,
         11: uebergabe + 21, 12: e8 + 6, 13: e9 + 4}
    E = lambda n: (k[n + 1] - 1) if n < 13 else ENDE
    S = kamera42.schrift_ecken(scene)
    frei = {}
    # 1 Totale: ganzes Cafe mit Schild (Schild ganz im Bild), Brandt an der Tuer, Lea am Tisch
    camera.set_shot(cam, (-0.92, 2.0, 2.92), 6.10, 0, 6, 0.0, 32, frame=k[1])
    camera.set_shot(cam, (-0.88, 2.0, 2.90), 5.95, 1, 6, 0.0, 32, frame=E(1))
    frei[1] = kamera42.schrift_ok(S, Vector((-0.92, 2.0, 2.92)), 6.10, 0, 6, 32) and kamera42.schrift_ok(S, Vector((-0.88, 2.0, 2.90)), 5.95, 1, 6, 32)
    # 2 Zweier Brandt und Lea (dreht sich um, klopft die Taschen ab)
    frei[2] = kamera42.einstellung_frei(cam, [L, B], S, [(E(1) + 30, k[2], 1.0), (E(2), E(2), 0.94)], 19, "halbnah", elev=4, lens=40)
    # 3 Lea nah (von vorn-rechts, ihre Blickseite)
    frei[3] = kamera42.einstellung_frei(cam, [L], S, [(k[3], k[3], 1.0), (E(3), E(3), 0.93)], 30, "nah", elev=3, lens=55, rand=0.16)
    # 4 Brandt nah, leicht von unten
    frei[4] = kamera42.einstellung_frei(cam, [B], S, [(k[4], k[4], 1.0), (E(4), E(4), 0.93)], -14, "nah", elev=-3, lens=50, rand=0.16)
    # 5 mitfahrende Kamera: Max rennt die Strasse entlang, ueberholt Gerda (Ganzkoerper, Lauf gut zu sehen);
    #   Hoehe und Neigung so gewaehlt, dass die Ladenschilder ueber dem Bild bleiben
    fahrt = list(range(k[5], E(5), 2)) + [E(5)]
    beste5 = None
    for el5, z5, h5 in ((5, 0.80, 2.25), (9, 0.78, 2.20), (12, 0.76, 2.15), (15, 0.74, 2.10), (18, 0.72, 2.05), (22, 0.70, 2.0)):
        fehl = 0
        for fr in fahrt:
            x, y = X.pos_bei(fr)
            fehl += not kamera42.schrift_ok(S, Vector((x - 0.30, y + 0.10, gz + z5)), h5, -48, el5, 40)
        if beste5 is None or fehl < beste5[0]:
            beste5 = (fehl, el5, z5, h5)
        if fehl == 0:
            break
    for fr in fahrt:
        x, y = X.pos_bei(fr)
        camera.set_shot(cam, (x - 0.30, y + 0.10, gz + beste5[2]), beste5[3], -48, beste5[1], 0.0, 40, frame=fr)
    frei[5] = (beste5[1], beste5[0] == 0)
    # 6 Dreier nach den echten Posen: Max bremst, "Ich habe ihn gefunden!", Gerda kommt von rechts dazu
    b6 = kamera42.beste_totale([L, B, X], scene, range(k[6], E(6) + 1, 6), (-20, -12, -4, 4, 12, 20), (6, 10, 14), 38,
                               schriften=S, unten=0.05, oben=0.06, seite=0.07)
    camera.set_shot(cam, b6[2], b6[3], b6[0], b6[1], 0.0, 38, frame=k[6])
    camera.set_shot(cam, b6[2], b6[3] * 0.98, b6[0], b6[1], 0.0, 38, frame=E(6))
    # 7 Gerda und Max (beide blicken nach vorn-links)
    frei[7] = kamera42.einstellung_frei(cam, [X, G], S, [(k[7] + 10, k[7], 1.0), (E(7) - 10, E(7), 0.95)], -14, "halbnah", elev=4, lens=42)
    # 8 Max nah - deutlich anderer Winkel und enger als 7 (kein Sprungschnitt)
    #   (von -42 Grad stand Gerda genau hinter seinem Kopf - jetzt -10 Grad, enger als 7, damit kein Sprungschnitt)
    frei[8] = kamera42.einstellung_frei(cam, [X], S, [(k[8], k[8], 0.90), (E(8), E(8), 0.84)], -10, "nah", elev=2, lens=50, rand=0.18)
    # 9 Lea nah
    frei[9] = kamera42.einstellung_frei(cam, [L], S, [(k[9], k[9], 1.0), (E(9), E(9), 0.94)], 28, "nah", elev=3, lens=55, rand=0.16)
    # 10 Uebergabe als Zweier von vorn-links: der Schluessel wandert ZWISCHEN den beiden (in der Totale lag die
    #    Uebergabe hinter Max' Kopf - gesehen in der Durchsicht)
    frei[10] = kamera42.einstellung_frei(cam, [X, B], S, [(k[10] + 8, k[10], 1.0), (E(10), E(10), 0.95)], -40, "halbnah", elev=5, lens=42)
    # 11 Vierer: "Dann gibt's heute Kuchen fuer alle!" - groesstmoeglich, Fuesse und Koepfe ganz, kein Gesicht verdeckt
    b10 = kamera42.beste_totale(alle, scene, range(k[11], E(11) + 1, 6), (-24, -16, -8, 0, 8, 16, 24), (6, 10, 14, 18), 38,
                                schriften=S, unten=0.045, oben=0.05, seite=0.06, haende=True)
    camera.set_shot(cam, b10[2], b10[3], b10[0], b10[1], 0.0, 38, frame=k[11])
    camera.set_shot(cam, b10[2], b10[3] * 0.985, b10[0], b10[1], 0.0, 38, frame=E(11))
    # 12 Gerda halbnah: "Aber mit Sahne!"
    frei[12] = kamera42.einstellung_frei(cam, [G], S, [(k[12] + 6, k[12], 1.0), (E(12), E(12), 0.95)], -2, "halbnah", elev=3, lens=45, rand=0.24)
    # 13 Vierer: Jubel (zurueck in die Totale; dazwischen liegt Einstellung 12, also kein Sprungschnitt)
    b12 = kamera42.beste_totale(alle, scene, range(k[13], ENDE + 1, 6), (-24, -16, -8, 0, 8, 16, 24), (6, 10, 14, 18), 36, schriften=S,
                                unten=0.045, oben=0.05, seite=0.06, haende=True)
    camera.set_shot(cam, b12[2], b12[3], b12[0], b12[1], 0.0, 36, frame=k[13])
    camera.set_shot(cam, b12[2], b12[3] * 0.98, b12[0], b12[1], 0.0, 36, frame=ENDE)
    frei.update({6: b6[5], 11: b10[5], 13: b12[5]})
    print("TOTALEN", {n_: [b_[0], b_[1], round(b_[4], 3), "schrift_ok" if b_[5] else "SCHRIFT", f"ueberdeckt {b_[6]}"]
                      for n_, b_ in (("6", b6), ("11", b10), ("13", b12))})
    print("SCHRIFT-FREI", frei)
    camera.smooth(cam)
    schnitte = tuple(k[n] for n in range(2, 14))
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
    motion42.blicke_backen(alle, scene, cam, 1, ENDE, schnitte=schnitte)
    for d in alle:
        motion42.blinzeln42(d, 1, ENDE)
    motion42.gesicht_backen(alle, scene, cam, 1, ENDE)
    for d in alle:
        motion42.brauen_weich(d.rig)
    print("GESICHT-WECHSEL", {d.cid: d.gesicht_wechsel for d in alle})
    requisiten = [becher, koffer, stock, schluessel]
    requisit41.backen(requisiten, scene, 1, ENDE)

    # Flugphasen (Rennen, Springen) fuer die allgemeine Bodenpruefung kennzeichnen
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

    # ---- Daten fuer Ton, Lippenpruefung, Vergleich
    (BASE / "ton").mkdir(parents=True, exist_ok=True)
    laeufe = [(ph["fs"], ph["fe"]) for d in alle for ph in d.lauf_phasen]
    schritte = [{"figur": d.cid, "t": round((z["f1"] - 1) / 30.0, 3), "laufen": any(a0 <= z["f1"] <= b0 for a0, b0 in laeufe)}
                for d in alle for side in "LR" for z in d.zuege[side] if 1 <= z["f1"] <= ENDE]
    (BASE / "ton" / "schritte.json").write_text(json.dumps(sorted(schritte, key=lambda s: s["t"]), indent=1), encoding="utf-8")
    ist = {}
    for d in alle:
        fc = next(c for c in fcurves_of(d.rig) if c.data_path.endswith('["face"]["mund"]'))
        ist[d.cid] = ["linie"] + [gesicht41.MUND[int(round(fc.evaluate(f)))] for f in range(1, ENDE + 1)]
    (BASE / "mund_ist.json").write_text(json.dumps(ist, ensure_ascii=False), encoding="utf-8")
    ph = X.lauf_phasen[0]
    zeiten = {"ende": ENDE, "schnitte_bild": list(schnitte), "schnitte_s": [round((c - 1) / 30.0, 3) for c in schnitte],
              "einstellungen": [[EINSTELLUNGEN[n - 1], k[n], E(n)] for n in range(1, 14)],
              "lauf": {"start": ph["fs"], "ende": ph["fe"], "kontakte": ph["kontakte"]}, "ankunft_max": lauf, "uebergabe": uebergabe,
              "totalen": {"6": list(b6[:2]) + [round(b6[4], 3)], "11": list(b10[:2]) + [round(b10[4], 3)], "13": list(b12[:2]) + [round(b12[4], 3)]},
              "schrift_frei": {str(n): (list(v) if isinstance(v, tuple) else v) for n, v in frei.items()},
              "zeilen": [(F(z["start"]), F(z["ende"])) for z in Z]}
    (BASE / "zeiten.json").write_text(json.dumps(zeiten, indent=1, ensure_ascii=False), encoding="utf-8")
    (BASE / "szene").mkdir(exist_ok=True)
    blend = save_blend(BASE / "szene" / "SC_produktionstest_v42.blend")
    print("ZEITEN", {"ende": ENDE, "schnitte": list(schnitte), "ankunft": lauf, "uebergabe": uebergabe})

    if not a.ohne_pruefung:
        rep = qa_scene.Report(scene, "S3_animation")
        for key in ("technik", "namen", "schatten", "kamera", "material"):
            qa_scene.CHECKS[key](rep)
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
        extra = {}
        extra["lauf"] = pruefung42.pruefe_lauf(rep, scene, X, ph["fs"] - 4, ph["fe"] + 4)
        extra["beschriftung"] = pruefung42.pruefe_schrift(rep, scene)
        extra["schrift_im_bild"] = pruefung42.pruefe_schrift_im_bild(rep, scene, cam, 1, ENDE, schnitte, EINSTELLUNGEN)
        ganz = [(EINSTELLUNGEN[4], k[5], E(5), [X]), (EINSTELLUNGEN[5], k[6], E(6), [L, B, X]),
                (EINSTELLUNGEN[10], k[11], E(11), alle), (EINSTELLUNGEN[12], k[13], ENDE, alle)]
        extra["rahmen"] = pruefung42.pruefe_rahmen(rep, scene, cam, ganz)
        extra["schnitte"] = pruefung42.pruefe_schnitte(rep, scene, cam, alle, schnitte)
        pruefung42.pruefe_kopfdrehung(rep, scene, alle)
        (V42 / "06_pruefung").mkdir(exist_ok=True)
        (V42 / "06_pruefung" / "messungen_v42.json").write_text(json.dumps(extra, indent=1, ensure_ascii=False), encoding="utf-8")
        bericht = qa_scene.write(rep, "produktionstest_v42")
        shutil.copyfile(bericht, V42 / "06_pruefung" / "szenenpruefung_v42.md")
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
