"""80_v43_test.py - Produktionstest Version 4.3 "Der Kuchen": alle vier Grundcharaktere, 36,8 s.

Vorher:   python pipeline/tools/v43_dialog_ton.py
Aufruf:   blender -b --factory-startup -P pipeline/blender/80_v43_test.py -- [--nur-szene] [--ohne-pruefung] [--bilder 40,120]
Danach:   python pipeline/tools/v43_mischung.py ; python pipeline/tools/v43_lippen_pruefung.py

Geschichte (Fortsetzung von "Dann gibt's heute Kuchen fuer alle!" aus 4.2): Lea sitzt mit Kaffee auf der Cafe-Terrasse,
Herr Brandt steht ungeduldig am Fenster und schaut auf die Uhr: "Wo bleibt der Kuchen? Er ist ueberfaellig." - Lea, mit
der Tasse: "Geduld ist auch eine Tugend, Herr Brandt." - Oma Gerda kommt mit der Torte aus der Baeckerei: "Platz da! Hier
kommt der Kuchen!" - Max rennt von weit links heran (am Passanten auf der Bank vorbei, Tauben flattern auf): "Warten Sie,
ich helfe!" - bremst zu spaet, stolpert fast in Gerda hinein. Gerda: "Nicht rennen!" - gibt ihm die Torte. Max traegt sie
in winzigen Schritten: "Ganz vorsichtig, ganz vorsichtig." - stellt sie auf den Tisch, dreht sich um, Daumen hoch:
"Geschafft!" - Brandt hat den Koffer abgestellt und setzt sich, nimmt den Tortenheber: "Dann wird jetzt geteilt. Und zwar
gerecht." - Gerda setzt sich gemuetlich: "Fuer mich das groesste Stueck!" - eine Taube landet auf dem Tisch und pickt an
der Torte. Lea: "Zu spaet. Die Taube war schneller." - Max springt und wedelt: "Hey! Das ist unser Kuchen!" - Gerda steht
auf und droht mit dem Stock, die Taube fliegt davon, alle lachen.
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
from studio.v41 import gesicht41, pruefung41, requisit41  # noqa: E402
from studio.v42 import kamera42, pruefung42, strasse42  # noqa: E402
from studio.v43 import figur43, kamera43, leben43, motion43, pruefung43, requisit43  # noqa: E402

_spec = importlib.util.spec_from_file_location("t41", Path(__file__).with_name("73_v41_test.py"))
t41 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(t41)
F, wort, keys_weg, pruefe_bild = t41.F, t41.wort, t41.keys_weg, t41.pruefe_bild

V43 = ROOT / "charakterdesign_v4_3"
BASE = V43 / "05_animationstest"
SPECS = V43 / "03_figuren" / "specs"
LICHT = "tag_mittag"
GZ = strasse42.GEHWEG_Z
SITZ_Z = GZ + leben43.SITZ_HOEHE
TISCH = (-1.40, 1.40)
TISCH_Z = GZ + leben43.TISCH_HOEHE


def ring(r, grad):
    a = math.radians(grad)
    return (TISCH[0] + r * math.cos(a), TISCH[1] + r * math.sin(a))


def facing(h):
    a = math.radians(h)
    return math.sin(a), -math.cos(a)


def links(h):
    a = math.radians(h)
    return math.cos(a), math.sin(a)


# Sitzplaetze rund um den Tisch (Stuhlmitte), Blickrichtung leicht zur Kamera gedreht
STUHL = {"lea": (ring(0.66, 150), 70.0), "brandt": (ring(0.73, 95), 0.0), "gerda": (ring(0.85, 15), -50.0)}
BRANDT_START, BRANDT_H0 = (0.05, 2.20), -55.0                  # wartet an der Cafetuer, Lea gegenueber
GERDA_START = (3.52, 2.22)
GERDA_TREFF, GERDA_HT = (0.30, 0.82), -62.0
MAX_START, MAX_HT = (-9.5, 0.30), 85.0
MAX_TISCH, MAX_HTI = ring(0.46, -40), -130.0
MAX_W1, MAX_ENDE = (-0.35, 1.15), (-0.10, 1.85)                 # nach "Geschafft!" ans rechte Ende (Weg suedlich um Gerdas Stuhl)
TORTE_ORT = ring(0.16, -40)
HEBER_ORT, HEBER_DREH = ring(0.28, 100), 10.0
BECHER_ORT = ring(0.28, 160)
TAUBE_ORT = (TORTE_ORT[0] - 0.27, TORTE_ORT[1])
PASSANT_A = (-4.60, 1.82)
PASSANT_B0, PASSANT_B1 = (-6.40, 1.95), (-12.0, 2.00)
EINSTELLUNGEN = ["1 Cafe (Ranfahrt)", "2 Brandt geht zum Stuhl", "3 Lea nah", "4 Gerda kommt (mitfahrend)",
                 "5 Max rennt (mitfahrend)", "6 Beinahe-Zusammenstoss", "7 Ganz vorsichtig (mitfahrend)", "8 Geschafft",
                 "9 Brandt teilt", "10 Gerda setzt sich", "11 Alle am Tisch, Taube", "12 Lea nah", "13 Max: Hey!", "14 Schluss"]
SUBJEKTE = [("lea", "brandt"), ("brandt",), ("lea",), ("gerda",), ("max",), ("max", "gerda"), ("max",), ("max",), ("brandt",),
            ("gerda",), ("lea", "brandt", "max", "gerda"), ("lea",), ("max",), ("lea", "brandt", "max", "gerda")]


def wurzel_aus_stuhl(d, cid):
    """Stand der Figur vor ihrem Stuhl. Die Fuesse stehen mindestens 0,21 m vor der Stuhlmitte, also vor der Sitzflaeche
    (nicht darunter); das Gesaess sitzt dann etwas weiter vorn auf dem Sitz (Gerda: kurze Beine)."""
    (cx, cy), h = STUHL[cid]
    tief, zurueck = d.sitzmasse(SITZ_Z)
    fx, fy = facing(h)
    a = max(zurueck, 0.23)
    return (cx + fx * a, cy + fy * a), h


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--nur-szene", action="store_true")
    ap.add_argument("--ohne-pruefung", action="store_true")
    ap.add_argument("--bilder", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    dialog = json.loads((BASE / "ton" / "dialog.json").read_text(encoding="utf-8"))
    mundton = json.loads((BASE / "ton" / "mund.json").read_text(encoding="utf-8"))
    Z = dialog["zeilen"]
    ENDE = F(dialog["dauer_s"]) - 1
    bild = lambda t: F(t)

    scene, cam = stage.new_stage("SC_produktionstest_v43", LICHT, "final", boden_material="MAT_welt_sand")
    scene.frame_start, scene.frame_end = 1, ENDE
    scene.eevee.use_raytracing = False
    scene.eevee.shadow_ray_count, scene.eevee.shadow_step_count = 4, 16
    strasse42.strasse42(scene)
    mat3.toenen(LICHT)
    M = leben43.materialien()
    obj = bpy.data.collections["COL_objekte"]
    # ---- lebendige Strasse: Terrasse statt des alten Cafetischs, niedrige Bank, Baeume und Pflanzen im Wind, Blaetter,
    #      Wolken, Voegel (die 4.2-Teile werden in dieser Szene ersetzt, die 4.2-Dateien bleiben unveraendert)
    for alt in ("PR_cafe_tisch", "PR_baum", "PR_baum_links", "PR_kuebel_cafe", "PR_bank"):
        ob = bpy.data.objects.get(alt)
        if ob:
            bpy.data.objects.remove(ob, do_unlink=True)
    leben43.baum(obj, M, 8.0, -0.45, "PR_baum", 0, seed=1)
    leben43.baum(obj, M, -13.6, -0.45, "PR_baum_links", 1, seed=2)
    leben43.topfpflanze(obj, M, -3.18, 2.28, "PR_kuebel_cafe", 1.15, seed=4)
    bank = leben43.bank(obj, M, -4.6, 2.12)
    leben43.blaetter(obj, M, [(0.25, 2.35, 3.6, 0.4), (8.0, -0.45, 3.05, 0.78), (-13.6, -0.45, 2.70, 0.62)], 1, ENDE)
    leben43.wolken_ziehen(1, ENDE, 1.4)
    leben43.voegel(obj, M, 1, ENDE, anzahl=4)
    leben43.tisch(obj, M, TISCH[0], TISCH[1])

    # ---- Figuren
    figs = {}
    plaetze = {"lea": ((0, 0), 0.0), "brandt": (BRANDT_START, BRANDT_H0), "max": (MAX_START, 90.0), "gerda": (GERDA_START, 0.0),
               "passant_a": (PASSANT_A, 0.0), "passant_b": (PASSANT_B0, 10.0)}
    for cid, (ort, h) in plaetze.items():
        fig = figur43.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"], cam)
        fig["rig"].location, fig["rig"].rotation_euler = (ort[0], ort[1], GZ), (0.0, 0.0, math.radians(h))
        new_action(fig["rig"], f"ACT_test43_{cid}")
        fig["rig"]["studio_rolle"] = "hintergrund" if cid.startswith("passant") else "neben"   # wie 4.2: Bildrahmen je Einstellung
        figs[cid] = fig
    # Lea sitzt von Anfang an: Wurzel aus der Stuhlmitte (Masse der Figur)
    probe_l = motion43.Darsteller43(figs["lea"], seed=21)
    (lx, ly), lh = wurzel_aus_stuhl(probe_l, "lea")
    figs["lea"]["rig"].location, figs["lea"]["rig"].rotation_euler = (lx, ly, GZ), (0.0, 0.0, math.radians(lh))
    figur43.zur_kamera(cam)
    bpy.context.view_layer.update()
    L = motion43.Darsteller43(figs["lea"], seed=21)
    B = motion43.Darsteller43(figs["brandt"], seed=33)
    X = motion43.Darsteller43(figs["max"], seed=9)
    G = motion43.Darsteller43(figs["gerda"], seed=4)
    PA = motion43.Darsteller43(figs["passant_a"], seed=51)
    PB = motion43.Darsteller43(figs["passant_b"], seed=52)
    alle = [L, B, X, G]
    hintergrund = [PA, PB]
    HAUPT = {d.cid for d in alle}
    BRANDT_SITZ, BRANDT_HS = wurzel_aus_stuhl(B, "brandt")
    GERDA_SITZ, GERDA_HS = wurzel_aus_stuhl(G, "gerda")
    stuehle = {cid: leben43.stuhl(obj, M, STUHL[cid][0][0], STUHL[cid][0][1], STUHL[cid][1], f"PR_stuhl_{cid}") for cid in STUHL}
    print("PLAETZE", {"lea": (round(lx, 3), round(ly, 3)), "brandt": [round(v, 3) for v in BRANDT_SITZ],
                      "gerda": [round(v, 3) for v in GERDA_SITZ], "max_tisch": [round(v, 3) for v in MAX_TISCH]})

    (s1, e1), (s2, e2), (s3, e3), (s4, e4), (s5, e5), (s6, e6), (s7, e7), (s8, e8), (s9, e9), (s10, e10), (s11, e11) = \
        [(F(z["start"]), F(z["ende"])) for z in Z]
    w_ueber = wort(Z[0], "überfällig", s1 + 48)
    w_tugend = wort(Z[1], "tugend", s2 + 32)
    w_kuchen3 = wort(Z[2], "kuchen", s3 + 37)
    w_gerecht = wort(Z[7], "gerecht", s8 + 62)
    w_geteilt = wort(Z[7], "geteilt", s8 + 23)
    w_stueck = wort(Z[8], "stück", s9 + 22)
    w_taube = wort(Z[9], "taube", s10 + 31)
    w_kuchen11 = wort(Z[10], "kuchen", s11 + 30)

    # ---- Gegenstaende
    becher = requisit41.Requisit(requisit43.requisit_fuer43(figs["lea"], "becher", obj), "aufrecht", tiefe=0.034)
    koffer = requisit41.Requisit(requisit43.requisit_fuer43(figs["brandt"], "koffer", obj), "pendel", tiefe=0.030, pendel_laenge=0.15)
    stock = requisit41.Requisit(requisit43.requisit_fuer43(figs["gerda"], "stock", obj), "aufrecht", tiefe=0.025)
    torte = requisit41.Requisit(requisit43.requisit_fuer43(figs["gerda"], "torte", obj), "aufrecht", tiefe=0.020)
    heber = requisit41.Requisit(requisit43.requisit_fuer43(figs["brandt"], "tortenheber", obj), "aufrecht", tiefe=0.022)
    becher.halten(1, L, "R")
    koffer.halten(1, B, "L")                 # links: die rechte Hand bleibt frei fuer den Tortenheber
    stock.halten(1, G, "R")
    torte.halten(1, G, "L")
    heber_ort = Vector((HEBER_ORT[0], HEBER_ORT[1], TISCH_Z + 0.001))
    heber.ablegen(1, heber_ort, HEBER_DREH)
    for d, side in ((L, "R"), (B, "L"), (G, "R"), (G, "L")):
        d.handform(1, side, "halten")
    momente = []

    # ================================================================ Hintergrund: Passant A sitzt auf der Bank
    PA.sitzt(1, bank["v43_sitzhoehe"])
    for side in "LR":
        PA.hand[side] = motion43.Kurve(PA.hand_lokal(side, PA.knie_punkt()))
    PA.blick(1, ("fest", (0.25, -0.05)))

    # ================================================================ Lea: sitzt, trinkt, kommentiert trocken
    L.sitzt(1, SITZ_Z)
    R_l = L.S["R"]
    becher_ruhe = L.hand_lokal("R", (0.13, -0.20, L.M["schulter"][2] - 0.24))
    becher_mund = L.hand_lokal("R", (0.04, -0.25, L.M["C"][2] - 0.65 * R_l))
    becher_hoch = L.hand_lokal("R", (0.18, -0.25, L.M["schulter"][2] - 0.10))
    L.hand["R"] = motion43.Kurve(becher_ruhe)
    L.hand["L"] = motion43.Kurve(L.hand_lokal("L", L.knie_punkt()))
    gesicht41.setze_gesicht41(L.rig, frame=1, stimmung="neutral")
    L.blick(1, B)

    def schluck(f, dauer=32):
        L.hand["R"].setze(f, becher_mund, L.T(9), "sanft").setze(f + dauer - 10, becher_ruhe, L.T(11), "sanft")
        L.kopf.setze(f + 4, (-8, -5, -3), 10, "sanft").setze(f + dauer - 8, (2, 0, 0), 12, "sanft")
        gesicht41.setze_gesicht41(L.rig, frame=f + 9, augen="zu")
        gesicht41.setze_gesicht41(L.rig, frame=f + dauer - 7, augen=L.rig.get("v4_ruhe_augen", "lid"))
        L.ereignisse.append((f, "trinken"))

    schluck(14, 34)
    L.reagiere(w_ueber, "genervt", verzoegerung=8)
    L.ausdruck(s2 - 2, "stolz")
    L.kopf.setze(s2, (2, 14, 6), L.T(10), "sanft")
    L.geste(s2 + 6, "R", becher_hoch, 12)                         # hebt die Tasse ein wenig in Brandts Richtung
    L.akzent(w_tugend + 1, 0.5)
    L.hand["R"].setze(e2 + 2, becher_ruhe, L.T(14), "sanft")
    L.kopf.setze(e2 + 2, (0, 4, 0), L.T(12), "sanft")
    schluck(e2 + 14, 30)
    # Tasse auf den Tisch (Gerda kommt, Lea macht die Hand frei)
    ab_b = e2 + 62
    L.rumpf.setze(ab_b - 14, (16, 0, 0), 12, "sanft").setze(ab_b + 4, (0, 0, 0), 14, "sanft")
    becher_tisch = Vector((BECHER_ORT[0], BECHER_ORT[1], TISCH_Z + 0.051))
    zb, reich_b = L.hand_genau("R", becher_tisch, ab_b, grenze=0.95)
    L.geste(ab_b - 12, "R", zb, 12)
    becher.ablegen(ab_b, becher_tisch, 70.0, uebergang=4)
    L.handform(ab_b + 1, "R", "offen")
    L.hand["R"].setze(ab_b + 4, L.hand_lokal("R", L.knie_punkt()), L.T(12), "sanft")
    L.handform(ab_b + 10, "R", "rund")
    momente.append({"art": "abstellen", "name": "Becher (Lea)", "bild": ab_b, "von": (L, "R"), "zu": None, "ort": becher_tisch})
    print("BECHER_AB", {"bild": ab_b, "reich": round(reich_b, 2)})

    # ================================================================ Brandt: wartet am Fenster, Uhr, ungeduldig
    gesicht41.setze_gesicht41(B.rig, frame=1, stimmung="genervt")
    B.blick(1, ("fest", (-0.35, -0.10)))
    B.uhr_ansehen(8, "R", 26)
    B.blick(36, L)
    B.ausdruck(s1 - 2, "streng")
    bfx, bfy = facing(BRANDT_HS)
    ankunft_b = B.gehen43(s1 - 14, (BRANDT_SITZ[0] + 0.25, BRANDT_SITZ[1] - 0.07), ende_richtung=BRANDT_HS)
    ankunft_b = B.schritt(ankunft_b + 1, (-0.25, 0.07), dauer=8)    # Seitschritt vor den Stuhl (Fuesse nie unter dem Sitz)
    B.akzent(s1 + 12, 0.7)
    B.uhr_ansehen(w_ueber - 12, "R", 18)
    sitz_b = B.hinsetzen(ankunft_b + 1, SITZ_Z)
    B.blick(ankunft_b - 6, L)
    B.reagiere(s2 + 10, "skeptisch", verzoegerung=6)
    B.zuhoeren(Z[1]["woerter"], bild, 0.3)
    B.stoss(e2 + 4, "rumpf", (-3.0, 0.0, 0.0), 10, "nicken")            # beherrschtes Schnauben
    print("BRANDT_SITZT", {"ankunft": ankunft_b, "sitzt_ab": sitz_b})

    # ================================================================ Gerda: kommt mit der Torte aus der Baeckerei
    torte_hand = G.hand_lokal("L", (0.08, -0.24, G.M["schulter"][2] - 0.08))
    G.hand["L"] = motion43.Kurve(torte_hand)
    gesicht41.setze_gesicht41(G.rig, frame=1, stimmung="freundlich")
    G.blick(1, ("fest", (-0.5, 0.0)))
    probe_g = motion43.Darsteller43(figs["gerda"], seed=4)
    dauer_g = probe_g.gehen43(0, GERDA_TREFF, ende_richtung=GERDA_HT)
    ankunft_soll = s5 - 7 - 14
    ankunft_g = G.gehen43(ankunft_soll - dauer_g, GERDA_TREFF, ende_richtung=GERDA_HT)
    G.ausdruck(s3 - 2, "stolz")
    G.geste(s3 + 2, "L", G.hand_lokal("L", (0.11, -0.26, G.M["schulter"][2] - 0.03)), 12)       # Torte stolz etwas hoeher
    G.akzent(w_kuchen3 + 1, 0.8)
    G.geste(e3 + 6, "L", torte_hand, 14)
    L.blick(s3 + 4, G)
    L.reagiere(s3 + 4, "freundlich", verzoegerung=10)
    B.blick(s3 + 2, G)
    B.reagiere(s3, "erleichtert", verzoegerung=8)
    print("GERDA_WEG", {"start": ankunft_soll - dauer_g, "ankunft": ankunft_g})

    # ================================================================ Max: rennt heran, bremst zu spaet, stolpert
    fx, fy = facing(MAX_HT)
    max_treff = (GERDA_TREFF[0] - 0.62 * math.cos(math.radians(20)) - 0.13 * fx,
                 GERDA_TREFF[1] - 0.62 * math.sin(math.radians(20)) - 0.13 * fy)
    probe = motion43.Darsteller43(figs["max"], seed=9)
    dauer_lauf = probe.laufen(0, max_treff, ende_richtung=MAX_HT)
    ankunft = s5 - 7
    lauf_start = ankunft - dauer_lauf
    lauf = X.laufen(lauf_start, max_treff, ende_richtung=MAX_HT)
    gesicht41.setze_gesicht41(X.rig, frame=1, stimmung="begeistert")
    X.blick(1, ("fest", (0.85, 0.05)))
    X.blick(s4 - 6, G)
    X.ausdruck(s4 - 2, "begeistert")
    # "Warten Sie!": Hand im Rennen nach vorn gestreckt, unter dem Gesicht (eine Winkhand auf Kopfhoehe lag von der
    # mitfahrenden Kamera aus genau vor seinem Gesicht - gesehen in der ersten vollen Fassung)
    X.geste(s4 + 2, "R", X.hand_lokal("R", (X.M["schulter"][0] + 0.02, -0.30, X.M["schulter"][2] - 0.05)), 6, "offen")
    X.stoss(s4 + 12, "hand.R", (0.0, 0.03, 0.0), 8, "nicken")
    X.hand_zurueck(e4 - 2, "R", 8, None)
    X.stolpern(lauf - 3, facing(MAX_HT))
    X.ausdruck(lauf - 2, "geschockt", stark=True)
    G.erschrecken43(lauf - 4, 1.0)
    G.geste(lauf - 4, "L", G.hand_lokal("L", (0.16, -0.12, G.M["schulter"][2] + 0.06)), 6, art="zack", ausholen=0.0)  # Torte in Sicherheit
    G.ausdruck(lauf - 1, "aengstlich")
    G.blick(lauf - 20, X)
    for d in (L, B):
        d.blick(lauf - 34, X)
    L.erschrecken43(lauf - 30, 0.7)
    B.erschrecken43(lauf - 28, 0.9)
    # Passant A und die Tauben an der Bank reagieren, wenn Max vorbeirennt
    vorbei = next(f for f in range(lauf_start, lauf) if X.pos_bei(f)[0] > PASSANT_A[0] - 1.6)
    PA.blick(vorbei, X)
    PA.reagiere(vorbei + 6, "ueberrascht", verzoegerung=4)
    PA.blick(vorbei + 46, ("fest", (0.25, -0.05)))
    PA.reagiere(vorbei + 50, "neutral", verzoegerung=4)
    # Satz 5 Gerda: "Nicht rennen!" - Stock wackelt Richtung Max' Fuesse
    G.ausdruck(s5 - 2, "wuetend")
    G.geste(s5 - 2, "R", G.hand_lokal("R", (0.22, -0.20, G.M["schulter"][2] - 0.06)), 7)
    stock.art(s5 - 1, "starr", 5)
    for i, fr in enumerate(range(s5 + 4, e5 + 2, 6)):
        G.stoss(fr, "hand.R", (0.015 if i % 2 else -0.015, 0.02, 0.0), 6, "beule")
    G.akzent(s5 + 6, 1.0)
    G.hand_zurueck(e5 + 6, "R", 12, "halten")
    stock.art(e5 + 10, "aufrecht", 8)
    G.geste(e5 + 2, "L", torte_hand, 10)
    X.ausdruck(s5 + 4, "beschaemt")
    for side in "LR":
        X.geste(s5 + 4, side, X.hand_lokal(side, (X.M["schulter"][0] + 0.06, -0.20, X.M["schulter"][2] - 0.02)), 8, "flach")
    # Uebergabe der Torte: Gerda reicht, Max beugt sich vor und nimmt mit beiden Haenden
    uebergabe = e5 + 22
    gp = Vector((GERDA_TREFF[0], GERDA_TREFF[1], 0.0))
    xp = Vector((max_treff[0] + 0.13 * fx, max_treff[1] + 0.13 * fy, 0.0))
    P = gp.lerp(xp, 0.5)
    P.z = GZ + 0.70
    X.rumpf.setze(uebergabe - 14, (12, 0, 0), 10, "weich")
    zg, reich_g = G.hand_genau("L", P, uebergabe)
    G.geste(uebergabe - 14, "L", zg, 10)
    X.blick(e5 + 4, G)
    zx, reich_x = X.hand_genau("L", P, uebergabe)
    X.geste(uebergabe - 12, "L", zx, 10, "greifen")
    lx_, ly_ = links(MAX_HT)
    zr, _ = X.hand_genau("R", P - Vector((lx_ * 0.13, ly_ * 0.13, 0.0)), uebergabe)
    X.geste(uebergabe - 10, "R", zr, 10, "greifen")
    X.handform(uebergabe, "L", "halten")
    X.handform(uebergabe, "R", "flach")
    torte.halten(uebergabe, X, "L", uebergang=5)
    momente.append({"art": "uebergabe", "name": "Torte (Gerda an Max)", "bild": uebergabe, "von": (G, "L"), "zu": (X, "L"), "ort": None})
    G.handform(uebergabe + 2, "L", "offen")
    G.hand_zurueck(uebergabe + 6, "L", 14)
    G.ausdruck(uebergabe + 2, "skeptisch")
    GERDA_PLATZ = (0.62, 0.42)
    G.gehen43(uebergabe + 4, GERDA_PLATZ, ende_richtung=-55.0)
    print("UEBERGABE_TORTE", {"bild": uebergabe, "reich_max": round(reich_x, 2), "reich_gerda": round(reich_g, 2)})

    # ================================================================ Satz 6 Max: "Ganz vorsichtig" - winzige Schritte zum Tisch
    traege_L = X.hand_lokal("L", (0.02, -0.27, X.M["schulter"][2] - 0.14))
    traege_R = X.hand_lokal("R", (0.15, -0.25, X.M["schulter"][2] - 0.14))
    X.rumpf.setze(uebergabe + 4, (4, 0, 0), 10, "weich")
    X.hand["L"].setze(uebergabe + 4, traege_L, 10, "weich")
    X.hand["R"].setze(uebergabe + 4, traege_R, 10, "weich")
    X.ausdruck(uebergabe + 6, "nachdenklich")                         # konzentriert: Augen offen auf der Torte,
    gesicht41.set_face41(X.rig, frame=uebergabe + 7, augen="punkt", mund="zunge")   # Zungenspitze ('albern' schloss die Augen)
    dreh_ende = X.umdrehen43(uebergabe + 3, -123.0, 20)
    vorsicht = {"takt": 9, "schritt": 0.21, "hub": 0.07, "bob": 0.5, "arme": 0.0, "huefte": 0.5, "neigung": 3.0, "streuung": 0.10}
    vorsicht_ende = X.gehen43(max(s6 - 2, dreh_ende + 1), MAX_TISCH, ende_richtung=MAX_HTI, gang=vorsicht)
    X.blick(uebergabe + 8, ("fest", (0.0, -0.6)))
    for d in (L, G):
        d.blick(s6 + {"lea": 2, "gerda": 6}[d.cid], X)
    L.reagiere(s6 + 10, "skeptisch", verzoegerung=6)
    G.reagiere(s6 + 6, "besorgt", verzoegerung=6)
    B.blick(s6 - 4, X)
    B.reagiere(s6 + 8, "besorgt", verzoegerung=4)
    # Abstellen der Torte: in die Knie, weit vorbeugen, beide Haende
    torte_ort = Vector((TORTE_ORT[0], TORTE_ORT[1], TISCH_Z - 0.028))
    abstellen = vorsicht_ende + 12
    X.huefte.setze(abstellen - 15, (0.0, -0.11, 0.0), 13, "weich").setze(abstellen + 4, (0.0, 0.0, 0.0), 12, "weich")
    X.rumpf.setze(abstellen - 15, (38, 0, 0), 13, "weich")
    zl, reich_ab = X.hand_genau("L", torte_ort, abstellen, grenze=0.95)
    X.geste(abstellen - 13, "L", zl, 13)
    lx_, ly_ = links(MAX_HTI)
    zr, _ = X.hand_genau("R", torte_ort + Vector((-lx_ * 0.13, -ly_ * 0.13, 0.03)), abstellen, 0.95)
    X.geste(abstellen - 12, "R", zr, 12)
    torte.ablegen(abstellen, torte_ort, MAX_HTI, uebergang=4)
    momente.append({"art": "abstellen", "name": "Torte (Max)", "bild": abstellen, "von": (X, "L"), "zu": None, "ort": torte_ort})
    X.handform(abstellen + 1, "L", "offen")
    X.handform(abstellen + 1, "R", "offen")
    X.rumpf.setze(abstellen + 3, (-4, 0, 0), 10, "schwung43")
    X.hand_zurueck(abstellen + 3, "L", 10, "rund")
    X.hand_zurueck(abstellen + 3, "R", 10, "rund")
    print("ABSTELLEN", {"bild": abstellen, "reich": round(reich_ab, 2)})
    # Satz 7: "Geschafft!" - umdrehen, Daumen hoch
    X.umdrehen43(abstellen + 5, -40.0, 12)
    X.ausdruck(s7 - 6, "stolz")
    X.daumen_hoch(s7 - 7, "R", halten=24)
    X.stoss(s7, "huefte", (0.0, 0.02, 0.0), 8, "beule")
    X.hand_zurueck(e7 + 14, "R")
    X.blick(abstellen + 8, ("fest", (0.0, 0.0)))
    w1 = X.gehen43(e7 + 2, MAX_W1)
    seite_ende = X.gehen43(w1 + 1, MAX_ENDE, ende_richtung=-70.0)
    X.blick(w1 - 4, ("fest", (0.2, 0.1)))
    print("MAX_SEITE", {"w1": w1, "ende": seite_ende})
    L.reagiere(s7, "gluecklich", verzoegerung=8)
    G.reagiere(s7, "erleichtert", verzoegerung=10)
    B.reagiere(s7, "freundlich", verzoegerung=8)
    B.stoss(s7 + 10, "kopf", (5.0, 0.0, 0.0), 8, "nicken")              # knappes Nicken

    # ================================================================ Brandt nimmt den Tortenheber und teilt gerecht
    B.blick(abstellen + 2, tuple(torte_ort + Vector((0, 0, 0.12))))
    B.ausdruck(s8 - 3, "streng")
    greif_vor = s8 + 2
    B.rumpf.setze(greif_vor, (24, 0, 0), 10, "weich")
    greif_b, reich_h = B.greifen43(greif_vor + 1, "R", heber_ort, 10, grenze=0.95)
    heber.halten(greif_b, B, "R", uebergang=4)
    momente.append({"art": "aufnehmen", "name": "Tortenheber (Brandt)", "bild": greif_b, "von": None, "zu": (B, "R"), "ort": heber_ort})
    B.rumpf.setze(greif_b + 2, (6, 0, 0), 12, "weich")
    hoch = B.hand_lokal("R", (B.M["schulter"][0] + 0.06, -0.16, B.M["schulter"][2] + 0.12))
    hieb = B.hand_lokal("R", (B.M["schulter"][0] - 0.02, -0.30, B.M["schulter"][2] - 0.22))
    B.geste(w_geteilt - 8, "R", hoch, 8)
    heber.art(w_geteilt - 6, "starr", 5)                              # Heber zeigt mit dem Unterarm nach oben
    B.akzent(w_geteilt + 1, 0.6)
    B.hand["R"].setze(w_gerecht - 3, hieb, 4, "zack")                 # praeziser Hieb Richtung Torte
    B.stoss(w_gerecht + 1, "hand.R", (0.0, 0.012, 0.0), 6, "nicken")
    B.ereignisse.append((w_gerecht - 3, "hieb"))
    B.akzent(w_gerecht + 1, 1.0)
    heber.art(e8 + 4, "aufrecht", 8)
    B.hand["R"].setze(e8 + 6, B.hand_lokal("R", B.knie_punkt()), B.T(12), "weich")
    print("BRANDT", {"heber_greifen": greif_b, "reich": round(reich_h, 2)})
    for d in (L, X):
        d.zuhoeren(Z[7]["woerter"], bild, 0.35)
    L.blick(s8 - 2, B)
    X.blick(s8 - 2, B)
    X.zappeln(seite_ende + 10, s11 - 20, ruhig=[(s8 - 4, e8 + 4)])

    # ================================================================ Gerda: zu ihrem Stuhl, setzt sich gemuetlich
    probe_g2 = motion43.Darsteller43(figs["gerda"], seed=4)
    probe_g2.pos = motion43.Kurve(GERDA_PLATZ)
    vor_g = (GERDA_SITZ[0], GERDA_SITZ[1] - 0.18)
    dauer_g2 = probe_g2.gehen43(0, vor_g, ende_richtung=GERDA_HS)
    weg_g = G.gehen43(e8 - 8 - dauer_g2, vor_g, ende_richtung=GERDA_HS)
    weg_g = G.schritt(weg_g + 1, (0.0, 0.18), dauer=8)                 # Schritt nach hinten vor den Stuhl
    G.blick(e8 - dauer_g2, ("fest", (-0.3, 0.1)))
    G.blick(weg_g - 12, B)
    sitz_start_g = max(weg_g + 1, e8 + 2)
    sitz_g = G.hinsetzen(sitz_start_g, SITZ_Z, haende="keine")
    G.geste(sitz_g - 8, "L", G.hand_lokal("L", G.knie_punkt()), 12, "rund")
    G.hand["R"].setze(sitz_start_g, (0.0, G.sitz_tief, 0.0), G.T(18), "weich")     # Stock bleibt auf dem Boden
    G.ausdruck(sitz_g - 4, "erleichtert")
    print("GERDA", {"weg_ende": weg_g, "sitzt_ab": sitz_g})
    # Satz 9: "Fuer mich das groesste Stueck!"
    G.blick(s9 - 6, tuple(torte_ort + Vector((0, 0, 0.12))))
    G.ausdruck(s9 - 2, "frech")
    G.geste(s9 + 2, "L", G.hand_lokal("L", (0.05, -0.22, G.M["schulter"][2] - 0.08)), 8, "flach")   # Hand an die Brust: fuer mich
    G.akzent(w_stueck + 1, 0.9)
    G.hand_zurueck(e9 + 2, "L")
    G.lachen43(e9 + 4, 30, 0.8)
    X.lachen43(e9 + 6, 28, 0.7)
    L.lachen43(e9 + 10, 26, 0.8)
    B.lachen43(e9 + 12, 22, 0.8)

    # ================================================================ Taube landet auf dem Tisch, pickt an der Torte
    dieb = leben43.Taube(obj, M, "taube_dieb", (-5.0, -0.8), 90.0, seed=8)
    dieb.ort = Vector((-5.0, -0.8, 5.5))
    landung = e9 + 18
    dieb.ab = landung
    tisch_punkt = Vector((TAUBE_ORT[0], TAUBE_ORT[1], TISCH_Z + 0.002))
    gelandet = dieb.fliegen(landung, [Vector((-3.6, 0.3, GZ + 3.2)), Vector((-2.45, TAUBE_ORT[1] - 0.05, GZ + 1.25)), tisch_punkt], 26)
    f = dieb.drehen(gelandet + 3, -12.0, 5) + 4
    while f < e11 - 2:
        f = dieb.picken(f, 2) + 5
        if f < e11 - 20:
            f = dieb.hopsen(f, (0.025 * (1 if (f // 7) % 2 else -1), 0.0), 5) + 4
    weg_bahn = [tisch_punkt + Vector((0.4, -0.3, 0.6)), tisch_punkt + Vector((1.5, -0.8, 1.8)), tisch_punkt + Vector((5.0, -2.0, 4.5))]
    dieb.fliegen(e11 + 6, weg_bahn, 40)
    blick_taube = tuple(tisch_punkt + Vector((0, 0, 0.1)))
    for d in (L, B, X, G):
        d.blick(gelandet + {"lea": 2, "brandt": 6, "max": 4, "gerda": 8}[d.cid], blick_taube)
    L.reagiere(gelandet + 2, "ueberrascht", verzoegerung=4)
    B.erschrecken43(gelandet + 6, 0.8)
    B.reagiere(gelandet + 6, "wuetend", verzoegerung=6)
    X.reagiere(gelandet + 4, "geschockt", verzoegerung=4)
    G.reagiere(gelandet + 8, "ueberrascht", verzoegerung=4)
    # Satz 10 Lea: "Zu spaet. Die Taube war schneller." - zeigt trocken auf die Taube
    L.ausdruck(s10 - 2, "stolz")
    L.zeigen43(w_taube - 6, "R", blick_taube, reich=0.78, dauer=10)
    L.hand["R"].setze(e10 + 4, L.hand_lokal("R", L.knie_punkt()), L.T(14), "sanft")
    L.handform(e10 + 10, "R", "rund")
    # Satz 11 Max: "Hey! Das ist unser Kuchen!" - dreht sich zur Taube, springt, wedelt mit beiden Armen
    X.umdrehen43(s11 - 10, -55.0, 8)
    X.blick(s11 - 8, blick_taube)
    X.ausdruck(s11 - 2, "wuetend")
    X.springen(s11 + 2, 0.06, 9)
    for side in "LR":
        X.winken(s11 + 4, side, 36, hoehe=0.10)
    X.akzent(w_kuchen11 + 1, 1.0)
    for side in "LR":
        X.hand_zurueck(e11 + 10, side)
    # Gerda steht auf und droht mit dem Stock (Stock schraeg nach oben, zur Taube)
    steh_g = G.aufstehen(s11 + 6)
    G.hand["R"].setze(s11 + 6, (0.0, 0.0, 0.0), G.T(18), "weich")
    G.ausdruck(steh_g - 4, "wuetend")
    G.geste(steh_g, "R", G.hand_zu("R", tuple(tisch_punkt + Vector((0, 0, 0.7))), steh_g + 8, reich=0.92), 8)
    stock.art(steh_g + 1, "starr", 6)
    for i, fr in enumerate(range(steh_g + 8, steh_g + 34, 6)):
        G.stoss(fr, "hand.R", (0.02 if i % 2 else -0.02, 0.03, 0.0), 6, "beule")
    G.hand_zurueck(steh_g + 38, "R", 12, "halten")
    stock.art(steh_g + 42, "aufrecht", 8)
    print("SCHLUSS", {"gerda_steht": steh_g})
    # alle lachen
    schluss = e11 + 30
    X.ausdruck(schluss - 4, "lachend")
    X.lachen43(schluss, 40, 1.0)
    G.ausdruck(schluss + 4, "lachend")
    G.lachen43(schluss + 6, 40, 1.0)
    L.ausdruck(schluss + 2, "lachend")
    L.lachen43(schluss + 4, 34, 1.0)
    B.ausdruck(schluss + 8, "lachend")
    B.lachen43(schluss + 10, 30, 1.0)
    for d in alle:
        d.blick(e11 + 8, tuple(weg_bahn[1]))
        d.blick(schluss + 12, ("fest", (0.0, 0.05)))

    # ================================================================ Passant B geht im Hintergrund vorbei
    PB.blick(1, ("fest", (-0.3, 0.0)))
    PB.gehen43(s2 - 14, PASSANT_B1, ende_richtung=90.0)          # geht los, waehrend Lea spricht (dort im Hintergrund zu sehen)

    # ---- Mund: in den eigenen Saetzen nur die Mundspur aus dem Ton
    for d in alle:
        fenster = [(F(z["start"]) - 2, F(z["ende"]) + 2) for z in Z if z["sprecher"] == d.cid]
        if fenster:
            keys_weg(d.rig, "mund", fenster)
            d.mund_spur([e for e in mundton["mund"][d.cid] if any(a0 <= e["bild"] <= b0 for a0, b0 in fenster)])
    nach = {1: (B, "linie"), 2: (L, "feixen"), 3: (G, "laecheln_breit"), 4: (X, "grinsen_breit"), 5: (G, "linie"),
            6: (X, "zunge"), 7: (X, "grinsen_breit"), 8: (B, "linie"), 9: (G, "lachen"), 10: (L, "feixen"), 11: (X, "offen")}
    for nr, (d, mund) in nach.items():
        gesicht41.set_face41(d.rig, frame=F(Z[nr - 1]["ende"]) + 3, mund=mund)
    for d in alle + hintergrund:
        d.backen(1, ENDE)
    dieb.backen(1, ENDE)
    tauben = [dieb]
    for i, (ort, r, ziel) in enumerate((((-3.95, 1.30), 20.0, (-3.75, 2.22)), ((-3.50, 1.10), -60.0, (-3.35, 1.98)))):
        t = leben43.Taube(obj, M, f"taube_{i}", ort, r, seed=20 + i)
        auf = next(f for f in range(lauf_start, lauf) if X.pos_bei(f)[0] > ort[0] - 1.5) + i * 2
        f = 4 + i * 9
        while f < auf - 16:
            f = t.picken(f, 2) + 9 + i * 3
            if f < auf - 24:
                f = t.drehen(f, (-35.0, 40.0)[(f // 10) % 2], 6) + 7
        t.fliegen(auf, [Vector((ort[0] - 0.3, ort[1] + 0.3, GZ + 0.55)), Vector((ziel[0], ziel[1], GZ + 0.002))], 24)
        f = auf + 34
        while f < ENDE - 20:
            f = t.picken(f, 2) + 14
        t.backen(1, ENDE)
        tauben.append(t)
    bpy.context.view_layer.update()

    # ================================================================ Kamera (14 Einstellungen)
    # Jede Einstellung wird nach den echten, fertig ausgewerteten Posen gesucht; als Verdecker zaehlen ALLE Figuren
    # (Koepfe und Koerper), Schriften duerfen nicht am Bildrand angeschnitten sein.
    S = kamera42.schrift_ecken(scene)
    k = {1: 1, 2: s1 - 8, 3: s2 - 4, 4: e2 + 8, 5: s4 - 6, 6: lauf - 22, 7: max(s6 - 6, uebergabe + 15), 8: abstellen - 16, 9: s8 - 2, 10: e8 + 6,
         11: s9 - 6, 12: s10 - 4, 13: s11 - 4, 14: e11 + 6}
    N = 14
    E = lambda n: (k[n + 1] - 1) if n < N else ENDE
    frei, totalen = {}, {}
    # 1 Ranfahrt auf die Terrasse: Cafe mit ganzer Schrift, Lea am Tisch, Brandt an der Tuer
    wahl = None
    for H in (5.2, 5.5, 5.8, 6.1, 6.4):
        for cx in (-1.45, -1.35, -1.25, -1.15, -1.05):
            for az in (-6, -3, 0, 3, 6):
                ziel = Vector((cx, 1.55, GZ + 0.25 * H))
                if all(kamera42.schrift_ok(S, ziel + Vector((0.12 * i, 0, -0.03 * H * i)), H * (1.0 - 0.08 * i), az, 6, 32)
                       for i in (0, 0.5, 1)):
                    wahl = wahl or (H, cx, az)
    H1, cx1, az1 = wahl or (5.8, -1.25, 0)
    camera.set_shot(cam, (cx1, 1.55, GZ + 0.25 * H1), H1, az1, 6, 0.0, 32, frame=k[1])
    camera.set_shot(cam, (cx1 + 0.12, 1.55, GZ + 0.22 * H1), H1 * 0.92, az1, 6, 0.0, 32, frame=E(1))
    frei[1] = wahl is not None

    def fest(n, b, lens, zoom=0.95, daz=0.0):
        camera.set_shot(cam, b[2], b[3], b[0], b[1], 0.0, lens, frame=k[n])
        camera.set_shot(cam, b[2], b[3] * zoom, b[0] + daz, b[1], 0.0, lens, frame=E(n))
        totalen[n] = (b[0], b[1], round(b[4], 3), b[5], b[6])

    # 2 Brandt geht beim Reden zu seinem Stuhl und setzt sich (halbtotal, nach seinem ganzen Weg)
    fest(2, kamera43.beste43([B], alle, scene, range(k[2], E(2) + 1, 4), (-30, -20, -10, 0, 10, 20), (6, 10, 14, 18), 40, schriften=S,
                             schuetzen=HAUPT,
                             unten=0.06, oben=0.10, seite=0.10), 40, 0.94)
    # 3 Lea spricht zu Brandt (Zweier, Hintergrund weich)
    fest(3, kamera43.beste43([L, B], alle, scene, range(k[3], E(3) + 1, 4), (40, 55, 70, 25, 85), (4, 8, 12), 45, schriften=S,
                             schuetzen=HAUPT, unten=0.04, oben=0.07, seite=0.06), 45, 0.94)
    # 4 Gerda kommt aus der Baeckerei (mitfahrend, halbtotal)
    fahrt = list(range(k[4], E(4), 3)) + [E(4)]
    for fr in fahrt:
        x, y = G.pos_bei(fr)
        camera.set_shot(cam, (x - 0.30, y - 0.05, GZ + 0.68), 2.0, -26, 8, 0.0, 40, frame=fr)
    frei[4] = sum(not kamera42.schrift_ok(S, Vector((G.pos_bei(fr)[0] - 0.30, G.pos_bei(fr)[1] - 0.05, GZ + 0.68)), 2.0, -26, 8, 40)
                  for fr in fahrt)
    # 5 Max rennt (mitfahrend, Ganzkoerper, an Bank, Tauben und Passant vorbei)
    fahrt = list(range(k[5], E(5), 2)) + [E(5)]
    for fr in fahrt:
        x, y = X.pos_bei(fr)
        camera.set_shot(cam, (x + 0.35, y + 0.20, GZ + 0.66), 2.2, 34, 4, 0.0, 40, frame=fr)
    frei[5] = sum(not kamera42.schrift_ok(S, Vector((X.pos_bei(fr)[0] + 0.35, X.pos_bei(fr)[1] + 0.20, GZ + 0.66)), 2.2, 34, 4, 40)
                  for fr in fahrt)
    # 6 Beinahe-Zusammenstoss und Uebergabe (Zweier Max/Gerda)
    fest(6, kamera43.beste43([X, G], alle, scene, range(k[6], E(6) + 1, 4), (-20, -10, 0, 10, 20), (4, 8, 12, 16), 40,
                             schriften=S, haende=True, schuetzen=HAUPT, unten=0.05, oben=0.08, seite=0.10), 40)
    # 7 "Ganz vorsichtig": mitfahrend von vorn; die Kamera schwenkt im Bogen mit (von -100 auf -60 Grad), damit Gerda
    #   nicht hinter Max steht und Lea am Ende nicht vor der Kamera
    fahrt = list(range(k[7], E(7), 3)) + [E(7)]
    az7 = lambda fr: -45.0
    for fr in fahrt:
        x, y = X.pos_bei(fr)
        camera.set_shot(cam, (x, y, GZ + 0.86), 1.75, az7(fr), 14, 0.0, 40, frame=fr)
    frei[7] = sum(not kamera42.schrift_ok(S, Vector((X.pos_bei(fr)[0], X.pos_bei(fr)[1], GZ + 0.86)), 1.75, az7(fr), 14, 40) for fr in fahrt)
    # 8 Abstellen, "Geschafft!", Max geht ans Ende
    fest(8, kamera43.beste43([X], alle, scene, range(k[8], E(8) + 1, 4), (-60, -50, -40, -70, -30), (6, 10, 14), 38,
                             schriften=S, haende=True, schuetzen=HAUPT, unten=0.05, oben=0.08, seite=0.12), 38, 0.96)
    # 9 Brandt teilt (halbnah, sitzend; Torte im Bild)
    frei[9] = kamera43.nah43(scene, cam, B, alle, S, [(k[9] + 4, k[9], 1.0), (E(9), E(9), 0.93)], (0, 10, -10, 20, -20), "halbnah",
                             elev=12, lens=42, rand=0.36, schuetzen=HAUPT)
    # 10 Gerda setzt sich (halbtotal)
    fest(10, kamera43.beste43([G], alle, scene, range(k[10], E(10) + 1, 4), (-50, -40, -30, -20, -10, 0, 10, 20), (8, 12), 42, schriften=S,
                              schuetzen=HAUPT,
                              unten=0.08, oben=0.12, seite=0.20), 42, 0.96)
    # 11 Alle am Tisch, die Taube landet (langsame Ranfahrt)
    fest(11, kamera43.beste43(alle, alle, scene, range(k[11], E(11) + 1, 6), (-40, -30, -20, -10, 0, 10, 20), (10, 14, 18), 36, schriften=S,
                              haende=True, unten=0.045, oben=0.06, seite=0.06), 36, 0.94)
    # 12 Lea nah (zeigt auf die Taube)
    frei[12] = kamera43.nah43(scene, cam, L, alle, S, [(k[12], k[12], 1.0), (E(12), E(12), 0.94)], (40, 25, 55, 10, 70), "halbnah",
                              elev=6, lens=50, rand=0.30, schuetzen=HAUPT)
    # 13 Max: "Hey!" (Blickrichtung mit sichtbarem Gesicht)
    fest(13, kamera43.beste43([X, G], alle, scene, range(k[13], E(13) + 1, 4), (-30, -20, -10), (4, 8, 12), 40, schriften=S,
                              schuetzen=HAUPT,
                              haende=True, unten=0.05, oben=0.12, seite=0.24), 40, 0.97)
    # 14 Schluss: Gruppe, Gerda steht auf, Taube fliegt davon - langsames Zurueckfahren
    b14 = kamera43.beste43(alle, alle, scene, range(k[14], ENDE + 1, 6), (10, 20, 0), (10, 14), 34, schriften=S,
                           haende=True, unten=0.045, oben=0.06, seite=0.06)
    camera.set_shot(cam, b14[2], b14[3], b14[0], b14[1], 0.0, 34, frame=k[14])
    camera.set_shot(cam, b14[2], b14[3] * 1.10, b14[0], b14[1] + 3, 0.0, 34, frame=ENDE)
    totalen[14] = (b14[0], b14[1], round(b14[4], 3), b14[5], b14[6])
    # Zweier-Einstellungen im Gespraech: Hintergrund weicher (Blende 5,6 statt 8-14; beide Figuren bleiben scharf)
    for n in (3, 12):
        for fr in (k[n], E(n)):
            cam.data.dof.aperture_fstop = 5.6
            cam.data.dof.keyframe_insert("aperture_fstop", frame=fr)
    print("TOTALEN", totalen)
    print("SCHRIFT-FREI", frei)
    camera.smooth(cam)
    schnitte = tuple(k[n] for n in range(2, N + 1))
    for c in schnitte:
        camera.hard_cut(cam, c)
    lighting.apply(scene, LICHT, -5)
    mat3.toenen(LICHT)
    for ob in scene.objects:
        if ob.type == "LIGHT" and hasattr(ob.data, "use_shadow_jitter"):
            ob.data.use_shadow_jitter = False

    # ================================================================ Blick, Lidschlag, Gesicht-Sichtbarkeit, Gegenstaende
    for d in alle + hintergrund:
        keys_weg(d.rig, "blick_x")
        keys_weg(d.rig, "blick_y")
    motion43.blicke_backen(alle + hintergrund, scene, cam, 1, ENDE, schnitte=schnitte)
    for d in alle + hintergrund:
        motion43.blinzeln43(d, 1, ENDE)
    motion43.gesicht_backen(alle + hintergrund, scene, cam, 1, ENDE)
    for d in alle + hintergrund:
        motion43.brauen_weich(d.rig)
    requisiten = [becher, koffer, stock, torte, heber]
    requisit41.backen(requisiten, scene, 1, ENDE)

    # Flugphasen (Rennen, Springen) fuer die Bodenpruefung kennzeichnen
    for d in alle + hintergrund:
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
                for d in alle + hintergrund for side in "LR" for z in d.zuege[side] if 1 <= z["f1"] <= ENDE]
    (BASE / "ton" / "schritte.json").write_text(json.dumps(sorted(schritte, key=lambda s_: s_["t"]), indent=1), encoding="utf-8")
    ist = {}
    for d in alle:
        fc = next(c for c in fcurves_of(d.rig) if c.data_path.endswith('["face"]["mund"]'))
        ist[d.cid] = ["linie"] + [gesicht41.MUND[int(round(fc.evaluate(f)))] for f in range(1, ENDE + 1)]
    (BASE / "mund_ist.json").write_text(json.dumps(ist, ensure_ascii=False), encoding="utf-8")
    ph = X.lauf_phasen[0]
    zeiten = {"ende": ENDE, "schnitte_bild": list(schnitte), "schnitte_s": [round((c - 1) / 30.0, 3) for c in schnitte],
              "einstellungen": [[EINSTELLUNGEN[n - 1], k[n], E(n)] for n in range(1, N + 1)],
              "lauf": {"start": ph["fs"], "ende": ph["fe"], "kontakte": ph["kontakte"]}, "ankunft_max": lauf,
              "uebergabe_torte": uebergabe, "abstellen_torte": abstellen, "becher_ab": ab_b,
              "brandt_sitzt": sitz_b, "heber_greifen": greif_b, "gerda_sitzt": sitz_g, "gerda_steht": steh_g, "taube_landet": landung,
              "sitzphasen": {d.cid: d.sitz_phasen for d in alle + hintergrund},
              "ereignisse": {d.cid: sorted(d.ereignisse) for d in alle + hintergrund},
              "totalen": {str(n): list(v) for n, v in totalen.items()},
              "schrift_frei": {str(n): (list(v) if isinstance(v, tuple) else v) for n, v in frei.items()},
              "zeilen": [(F(z["start"]), F(z["ende"])) for z in Z]}
    (BASE / "zeiten.json").write_text(json.dumps(zeiten, indent=1, ensure_ascii=False), encoding="utf-8")
    (BASE / "szene").mkdir(exist_ok=True)
    blend = save_blend(BASE / "szene" / "SC_produktionstest_v43.blend")
    print("ZEITEN", {"ende": ENDE, "schnitte": list(schnitte), "ankunft": lauf})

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
        # 4.1-Figurenpruefung unveraendert - nur die Zahl der Handformen ist in 4.3 zehn statt sechs
        from studio.v41 import hand41
        from studio.v43 import hand43
        formen41 = hand41.HANDFORMEN
        hand41.HANDFORMEN = hand43.HANDFORMEN43
        try:
            pruefung41.pruefe_figuren41(rep, [d.rig for d in alle], SPECS)
        finally:
            hand41.HANDFORMEN = formen41
        pruefung41.pruefe_bewegung41(rep, scene, alle)
        pruefung41.pruefe_haende41(rep, scene, cam, alle, requisiten)
        pruefung41.pruefe_ueberdeckung41(rep, scene, cam, alle, Z, bild, schnitte)
        pruefe_bild(rep, scene, cam, alle)
        extra = {}
        extra["lauf"] = pruefung42.pruefe_lauf(rep, scene, X, ph["fs"] - 4, ph["fe"] + 4)
        extra["beschriftung"] = pruefung42.pruefe_schrift(rep, scene)
        extra["schrift_im_bild"] = pruefung42.pruefe_schrift_im_bild(rep, scene, cam, 1, ENDE, schnitte, EINSTELLUNGEN)
        ganz = [(EINSTELLUNGEN[4], k[5], E(5), [X]), (EINSTELLUNGEN[5], k[6], E(6), [X, G]), (EINSTELLUNGEN[10], k[11], E(11), alle),
                (EINSTELLUNGEN[13], k[14], ENDE, alle)]
        extra["rahmen"] = pruefung42.pruefe_rahmen(rep, scene, cam, ganz)
        extra["schnitte"] = pruefung42.pruefe_schnitte(rep, scene, cam, alle, schnitte)
        pruefung42.pruefe_kopfdrehung(rep, scene, alle)
        D = pruefung43.sammeln(scene, cam, alle + hintergrund, 1, ENDE)
        extra["stile"] = pruefung43.pruefe_stile(rep, D, alle)
        extra["zyklen"] = pruefung43.pruefe_zyklen(rep, D, alle + hintergrund)
        extra["rucke"] = pruefung43.pruefe_rucke(rep, D, alle, schnitte)
        extra["kamerafahrt"] = pruefung43.pruefe_kamerafahrt(rep, D, schnitte, EINSTELLUNGEN)
        extra["handgroesse"] = pruefung43.pruefe_handgroesse(rep, D, alle, schnitte)
        extra["proportion"] = pruefung43.pruefe_proportion43(rep, D, alle)
        extra["sitzen"] = pruefung43.pruefe_sitzen(rep, D, alle + hintergrund, list(stuehle.values()) + [bank])
        extra["greifen"] = pruefung43.pruefe_greifen(rep, scene, momente)
        extra["abstand"] = pruefung43.pruefe_abstand(rep, D, alle + hintergrund, TISCH, leben43.TISCH_RADIUS, TISCH_Z)
        extra["verdeckung"] = pruefung43.pruefe_verdeckung(rep, scene, cam, [set(x) for x in SUBJEKTE], alle + hintergrund, schnitte,
                                                           1, ENDE, EINSTELLUNGEN)
        (V43 / "06_pruefung").mkdir(exist_ok=True)
        (V43 / "06_pruefung" / "messungen_v43.json").write_text(json.dumps(extra, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
        bericht = qa_scene.write(rep, "produktionstest_v43")
        shutil.copyfile(bericht, V43 / "06_pruefung" / "szenenpruefung_v43.md")
        c = rep.counts()
        print(f"QA: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise")
        for it in rep.items:
            if it["status"] != "OK":
                print(f"  {it['status']:8} {it['pruefung']:18} {str(it['objekt']):14} {it['text']} (Bild {it.get('bild')})")
    if a.bilder:
        for fr in [int(x) for x in a.bilder.split(",")]:
            render.render_still(scene, BASE / "probe" / f"probe_{fr:04d}.png", frame=fr)
        return
    if a.nur_szene:
        return
    render.render_frames(scene, BASE / "bilder", 1, ENDE)
    print("BILDER FERTIG", blend)


if __name__ == "__main__":
    main()
