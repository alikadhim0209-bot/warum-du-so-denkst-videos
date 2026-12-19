"""82_v44_test.py - Produktionstest Version 4.4 "Die Ueberraschung": drei Szenen, alle vier Grundcharaktere, 49,7 s.

Vorher:   python pipeline/tools/v44_dialog_ton.py
Aufruf:   blender -b --factory-startup -P pipeline/blender/82_v44_test.py -- [--nur-szene] [--ohne-pruefung] [--bilder 40,120]
Bilder:   blender -b <szene.blend> -P pipeline/blender/83_v44_bilder.py -- 1-1491
Danach:   python pipeline/tools/v44_mischung.py ; python pipeline/tools/v44_lippen_pruefung.py ; ...

Geschichte: Szene 1 (Bank): Lea fluestert Max zu, dass Oma Gerda Geburtstag hat. Max will den Kuchen holen - "Aber renn
nicht wieder." - "Ich renne doch nie!" - und rennt los (1). Szene 2 (Baeckerei): Fast stoesst er mit Herrn Brandt
zusammen, der gerade mit einem Kuchen herauskommt - "rein zufaellig". Max nimmt den Kuchen und rennt damit los (2).
Szene 3 (Cafe-Terrasse): Max stellt den Kuchen auf den Tisch, Lea sieht Gerda kommen, alle eilen auf ihre Plaetze,
"Ueberraschung!", Gerda ist geruehrt. Max: "Und ich bin kein einziges Mal gerannt!" - Lea: "Doch. Zweimal."

Was hier im DREHBUCH steht: wer in welcher Szene ist, wer was sagt (Ton), wer was tut (Handlungen mit Bezug auf Saetze
und Woerter). Was AUTOMATISCH geplant wird: Sitz- und Stehplaetze (aufstellung44), Wege um alle Hindernisse
(A-Stern), Startzeiten aus der gewuenschten Ankunft, Einstellungsart und Kamera jeder Einstellung (kamera44),
Hintergrundleben passend zu den Einstellungen (leben44), Pruefung mit Korrektur (pruefung44).
"""
import argparse
import hashlib
import importlib.util
import json
import math
import shutil
import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

from studio import lighting, qa_scene, render, stage  # noqa: E402
from studio.bl_utils import fcurves_of, new_action, save_blend, set_interpolation  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v41 import gesicht41, pruefung41, requisit41  # noqa: E402
from studio.v42 import kamera42, pruefung42, strasse42  # noqa: E402
from studio.v43 import leben43, motion43, pruefung43  # noqa: E402
from studio.v44 import aufstellung44, figur44, hand44, kamera44, leben44, motion44, pruefung44  # noqa: E402
from studio.v44.motion44 import facing, richtung_von  # noqa: E402

_spec = importlib.util.spec_from_file_location("t41", Path(__file__).with_name("73_v41_test.py"))
t41 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(t41)
F, wort, keys_weg, pruefe_bild = t41.F, t41.wort, t41.keys_weg, t41.pruefe_bild

V43, V44 = ROOT / "charakterdesign_v4_3", ROOT / "charakterdesign_v4_4"
BASE = V44 / "05_animationstest"
SPECS = V44 / "03_figuren" / "specs"
LICHT = "tag_mittag"
GZ = strasse42.GEHWEG_Z
SITZ_Z = GZ + leben43.SITZ_HOEHE
BANK = (-4.6, 2.12)
TISCH = (-1.50, 1.15)
TISCH_Z = GZ + leben43.TISCH_HOEHE
TUER_BAECKEREI = (3.52, 2.12)

# =============================================================================================== DREHBUCH (Eingabe)
DREHBUCH = {
    "titel": "Die Ueberraschung",
    "szenen": {1: {"ort": "Bank", "figuren": ["lea", "max"]},
               2: {"ort": "Baeckerei", "figuren": ["max", "brandt"]},
               3: {"ort": "Cafe-Terrasse", "figuren": ["lea", "max", "brandt", "gerda"]}},
    "saetze": {1: {"szene": 1, "an": "max", "stimmung": "freundlich"},
               2: {"szene": 1, "an": "lea", "stimmung": "begeistert"},
               3: {"szene": 1, "an": "max", "stimmung": "skeptisch"},
               4: {"szene": 1, "an": "lea", "stimmung": "stolz", "haende": True},
               5: {"szene": 2, "an": "max", "stimmung": "streng"},
               6: {"szene": 2, "an": "brandt", "stimmung": "begeistert", "haende": True},
               7: {"szene": 2, "an": "max", "stimmung": "verlegen"},
               8: {"szene": 2, "an": "brandt", "stimmung": "begeistert", "haende": True},
               9: {"szene": 3, "an": "alle", "stimmung": "begeistert", "kommt": "gerda"},
               10: {"szene": 3, "an": "alle", "stimmung": "begeistert", "haende": True},
               11: {"szene": 3, "an": "alle", "stimmung": "gluecklich"},
               12: {"szene": 3, "an": "gerda", "stimmung": "freundlich"},
               13: {"szene": 3, "an": "alle", "stimmung": "stolz"},
               14: {"szene": 3, "an": "max", "stimmung": "frech", "haende": True}},
}


def zeit_log(t0, was):
    print(f"[{time.time() - t0:6.1f} s] {was}", flush=True)


def sichtbar_ab(fig, an, aus=None, extra=()):
    """Figur erst ab Bild 'an' sichtbar (und ab 'aus' wieder weg) - Auftritt ausserhalb des Bildes.
    Die Rig-Eigenschaft 'studio_versteckt' wird geschluesselt; JEDES Teil liest sie ueber einen Treiber. Teile, die
    schon einen Formtreiber haben (Hand- und Gesichtsformen), bekommen ihn erweitert - Schluessel auf hide_render
    allein wuerden vom Formtreiber ueberschrieben (gefunden in 4.4: schwebende Haende/Augen vor dem Auftritt)."""
    rig = fig["rig"]
    for fc in [c for c in fcurves_of(rig) if "studio_versteckt" in c.data_path]:
        while len(fc.keyframe_points):
            fc.keyframe_points.remove(fc.keyframe_points[0], fast=True)
    for f, wert in ((1, 1.0), (an, 0.0)) + (((aus, 1.0),) if aus else ()):
        rig["studio_versteckt"] = wert
        rig.keyframe_insert('["studio_versteckt"]', frame=f)
    set_interpolation(rig, "CONSTANT", path_contains="studio_versteckt")
    teile = [o for o in fig["collection"].all_objects if o is not None and o is not rig] + list(extra)
    for ob in teile:
        for pfad in ("hide_render", "hide_viewport"):
            fc = ob.animation_data.drivers.find(pfad) if ob.animation_data else None
            if fc is None:
                if pfad == "hide_viewport":
                    continue
                fc = ob.driver_add(pfad)
                fc.driver.type = "SCRIPTED"
                fc.driver.expression = "0"
            drv = fc.driver
            if not any(v.name == "versteckt" for v in drv.variables):
                var = drv.variables.new()
                var.name, var.type = "versteckt", "SINGLE_PROP"
                var.targets[0].id = rig
                var.targets[0].data_path = '["studio_versteckt"]'
                drv.expression = f"(({drv.expression}) + (versteckt > 0.5)) > 0"      # einfacher Ausdruck (ohne Python)
    return teile


def main():
    t0 = time.time()
    ap = argparse.ArgumentParser()
    ap.add_argument("--nur-szene", action="store_true")
    ap.add_argument("--ohne-pruefung", action="store_true")
    ap.add_argument("--bilder", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    dialog = json.loads((BASE / "ton" / "dialog.json").read_text(encoding="utf-8"))
    mundton = json.loads((BASE / "ton" / "mund.json").read_text(encoding="utf-8"))
    Z = {z["nr"]: z for z in dialog["zeilen"]}
    ENDE = F(dialog["dauer_s"]) - 1
    s = {n: F(z["start"]) for n, z in Z.items()}
    e = {n: F(z["ende"]) for n, z in Z.items()}
    W = lambda n, teil, sonst=None: wort(Z[n], teil, sonst if sonst is not None else s[n])
    plan_log, korrektur_log, hintergrund_log = [], [], []

    # ------------------------------------------------------------------ Figuren unveraendert aus 4.3 (Kopie + Pruefsumme)
    SPECS.mkdir(parents=True, exist_ok=True)
    gleich = {}
    for p in sorted((V43 / "03_figuren" / "specs").glob("*.json")):
        ziel = SPECS / p.name
        if not ziel.exists():
            shutil.copyfile(p, ziel)
        gleich[p.name] = hashlib.sha256(p.read_bytes()).hexdigest() == hashlib.sha256(ziel.read_bytes()).hexdigest()
    print("SPECS_GLEICH_4_3", gleich)

    # ------------------------------------------------------------------ Szene
    scene, cam = stage.new_stage("SC_produktionstest_v44", LICHT, "final", boden_material="MAT_welt_sand")
    scene.frame_start, scene.frame_end = 1, ENDE
    scene.eevee.use_raytracing = False
    scene.eevee.shadow_ray_count, scene.eevee.shadow_step_count = 4, 16
    strasse42.strasse42(scene)
    mat3.toenen(LICHT)
    M = leben43.materialien()
    obj = bpy.data.collections["COL_objekte"]
    for alt in ("PR_cafe_tisch", "PR_baum", "PR_baum_links", "PR_kuebel_cafe", "PR_bank"):
        ob = bpy.data.objects.get(alt)
        if ob:
            for k in list(ob.children):
                bpy.data.objects.remove(k, do_unlink=True)
            bpy.data.objects.remove(ob, do_unlink=True)
    for name in ("PR_baum_krone", "PR_baum_links_krone"):
        ob = bpy.data.objects.get(name)
        if ob:
            bpy.data.objects.remove(ob, do_unlink=True)
    leben43.topfpflanze(obj, M, -3.18, 2.28, "PR_kuebel_cafe", 1.15, seed=4)
    bank = leben43.bank(obj, M, *BANK)
    tisch = leben43.tisch(obj, M, *TISCH)
    leben43.wolken_ziehen(1, ENDE, 1.4)
    baeume44 = []
    for i, (bx_, by_) in enumerate(((4.45, 1.92), (0.78, 1.70), (-8.70, 1.92), (-10.05, 1.92))):
        st_, kr_ = leben43.baum(obj, M, bx_, by_, f"PR_baum44_{i}", 1, seed=40 + i)
        baeume44.append({"x": bx_, "y": by_, "stamm": st_, "krone": kr_})
    bpy.context.view_layer.update()
    welt = aufstellung44.Welt(scene)
    zeit_log(t0, f"Hindernisse gelesen: {len(welt.hindernisse)} ({', '.join(sorted(welt.hindernisse))})")

    # ------------------------------------------------------------------ Figuren bauen
    figs = {}
    for cid in ("lea", "max", "brandt", "gerda", "passant_a", "passant_b"):
        fig = figur44.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"], cam)
        new_action(fig["rig"], f"ACT_test44_{cid}")
        fig["rig"]["studio_rolle"] = "hintergrund" if cid.startswith("passant") else "neben"
        figs[cid] = fig

    def stelle(cid, xy, h):
        figs[cid]["rig"].location = (xy[0], xy[1], GZ)
        figs[cid]["rig"].rotation_euler = (0.0, 0.0, math.radians(h))

    # Sitzplaetze auf der Bank (aus der Bankgeometrie: Sitzmitte, Abstand 0,72 m, leicht zueinander gedreht)
    bb = [bank.matrix_world @ Vector(c) for c in bank.bound_box]
    sitz_mitte_y = BANK[1] - 0.05
    sitze = {"lea": (BANK[0] - 0.36, 12.0), "max": (BANK[0] + 0.36, -12.0)}
    for cid, (sx, h) in sitze.items():
        stelle(cid, (sx, sitz_mitte_y - 0.25), h)
        probe = motion44.Darsteller44(figs[cid], seed=1)
        tief, zurueck = probe.sitzmasse(SITZ_Z)
        fx, fy = facing(h)
        ab = max(zurueck, 0.27)
        stelle(cid, (sx + fx * ab, sitz_mitte_y + fy * ab), h)
    plan_log.append({"schritt": "Sitzplaetze Bank", "bank_x": [round(min(p.x for p in bb), 2), round(max(p.x for p in bb), 2)],
                     "lea": [round(v, 3) for v in figs["lea"]["rig"].location[:2]], "max": [round(v, 3) for v in figs["max"]["rig"].location[:2]]})
    stelle("brandt", TUER_BAECKEREI, 0.0)
    stelle("gerda", (-12.4, 1.30), 90.0)
    stelle("passant_a", (-14.0, 1.10), 90.0)
    stelle("passant_b", (14.0, 0.90), -90.0)
    figur44.zur_kamera(cam)
    bpy.context.view_layer.update()
    L = motion44.Darsteller44(figs["lea"], seed=21)
    X = motion44.Darsteller44(figs["max"], seed=9)
    B = motion44.Darsteller44(figs["brandt"], seed=33)
    G = motion44.Darsteller44(figs["gerda"], seed=4)
    PA = motion44.Darsteller44(figs["passant_a"], seed=51)
    PB = motion44.Darsteller44(figs["passant_b"], seed=52)
    alle = [L, X, B, G]
    hintergrund = [PA, PB]
    HAUPT = {d.cid for d in alle}
    DS = {d.cid: d for d in alle + hintergrund}
    R = {d.cid: d.S["R"] for d in alle + hintergrund}

    # ------------------------------------------------------------------ Gegenstaende
    torte = requisit41.Requisit(figur44.requisit_fuer(figs["brandt"], "torte", obj), "aufrecht", tiefe=0.020)
    stock = requisit41.Requisit(figur44.requisit_fuer(figs["gerda"], "stock", obj), "aufrecht", tiefe=0.025)
    momente = []
    torte.halten(1, B, "L")
    stock.halten(1, G, "R")
    traege_B = {sd: B.hand_lokal(sd, (0.07, -0.25, B.M["schulter"][2] - 0.13)) for sd in "LR"}
    for sd in "LR":
        B.hand[sd] = motion44.Kurve(traege_B[sd])
        B.handform(1, sd, "halten" if sd == "L" else "flach")
    G.handform(1, "R", "halten")
    for d in (L, X):
        d.sitzt(1, SITZ_Z)
        for sd in "LR":
            d.hand[sd] = motion44.Kurve(d.hand_lokal(sd, d.knie_punkt()))

    # ================================================================ SZENE 1 - Bank
    gesicht41.setze_gesicht41(L.rig, frame=1, stimmung="freundlich")
    gesicht41.setze_gesicht41(X.rig, frame=1, stimmung="neutral")
    L.kopf = motion44.Kurve((0.0, 22.0, 0.0))                 # Gespraech auf der Bank: Koepfe zueinander (Lea nach links,
    X.kopf = motion44.Kurve((0.0, -22.0, 0.0))                # Max nach rechts - aus Sicht der Figur)
    L.blick(1, X)
    X.blick(1, ("fest", (0.2, 0.0)))
    # Satz 1 Lea: "Psst, Max! Heute hat Oma Gerda Geburtstag." - beugt sich zu Max, Hand am Mund (fluestern)
    L.ausdruck(s[1] - 2, "freundlich")
    L.rumpf.setze(s[1] - 8, (5.0, 0.0, -7.0), 12, "sanft").setze(e[1] + 6, (0.0, 0.0, 0.0), 16, "sanft")
    L.geste(s[1] - 6, "R", L.hand_lokal("R", (0.07, -0.21, L.M["C"][2] - 0.78 * L.S["R"])), 10, "flach")
    L.hand["R"].setze(W(1, "heute") + 2, L.hand_lokal("R", L.knie_punkt()), L.T(14), "sanft")
    L.akzent(W(1, "geburt") + 1, 0.6)
    X.blick(s[1] + 2, L)
    X.reagiere(W(1, "geburt"), "ueberrascht", verzoegerung=6)
    X.stoss(W(1, "geburt") + 6, "huefte", (0.0, 0.012, 0.0), 8, "beule")
    # Satz 2 Max: "Echt? Dann braucht sie einen Kuchen!" - Finger gespreizt hoch
    X.ausdruck(s[2] - 2, "begeistert")
    X.akzent(s[2] + 1, 0.8)
    for sd in "LR":
        X.geste(W(2, "kuchen") - 6, sd, X.hand_lokal(sd, (X.M["schulter"][0] + 0.10, -0.16, X.M["schulter"][2] + 0.06)), 7, "spreizen")
        X.hand["L" if sd == "L" else "R"].setze(e[2] + 8, X.hand_lokal(sd, X.knie_punkt()), X.T(12), "weich")
        X.handform(e[2] + 14, sd, "rund")
    X.akzent(W(2, "kuchen") + 1, 1.0)
    L.reagiere(s[2] + 4, "gluecklich", verzoegerung=6)
    L.zuhoeren(Z[2]["woerter"], F, 0.4)
    # Satz 3 Lea: "Genau. Holst du ihn? Aber renn nicht wieder." - nickt, dann erhobener Zeigefinger (wackelt)
    L.ausdruck(s[3] - 2, "freundlich")
    L.akzent(s[3] + 1, 0.7)
    L.ausdruck(W(3, "aber") - 2, "skeptisch")
    w_renn = W(3, "renn")
    L.geste(w_renn - 8, "R", L.hand_lokal("R", (L.M["schulter"][0] + 0.02, -0.20, L.M["schulter"][2] + 0.05)), 8, "zeigefinger")
    for i in range(3):
        L.stoss(w_renn + i * 5, "hand.R", (0.014 if i % 2 else -0.014, 0.0, 0.0), 5, "beule")
    L.hand["R"].setze(e[3] + 6, L.hand_lokal("R", L.knie_punkt()), L.T(14), "sanft")
    L.handform(e[3] + 14, "R", "rund")
    X.blick(s[3] - 2, L)
    X.finger_spiel(s[3] + 4, e[3] - 4, "L")
    X.reagiere(w_renn, "verlegen", verzoegerung=6)
    # Satz 4 Max: "Ich renne doch nie!" - steht auf, Handflaechen offen (unschuldig)
    X.kopf.setze(s[4] - 10, (0.0, 0.0, 0.0), X.T(12), "weich")
    steh = X.aufstehen(s[4] - 8)
    X.ausdruck(s[4] - 2, "stolz")
    for sd in "LR":
        X.geste(s[4] + 2, sd, X.hand_lokal(sd, (X.M["schulter"][0] + 0.12, -0.18, X.M["schulter"][2] - 0.08)), 7, "offen")
        X.hand_zurueck(e[4] + 1, sd, 6, "rund")
    L.reagiere(e[4], "skeptisch", verzoegerung=4)

    # ---- Lauf 1: Treffpunkt vor der Baeckerei automatisch so legen, dass Max rechtzeitig ankommt
    ankunft1 = s[5] - 7
    frueh = max(steh + 2, e[4] + 3)
    treff = None
    for verschub in [k * 0.25 for k in range(0, 14)]:
        mitte = (TUER_BAECKEREI[0] - 0.55 - verschub, 1.55)
        paar = welt.paar(mitte, 0.0, 0.98, R["max"] + 0.05, R["brandt"] + 0.05, 0.0, cheat=32.0)
        if paar is None:
            continue
        (p_max, h_max), (p_br, h_br) = paar
        weg1 = welt.weg(tuple(X.pos.bei(frueh)), p_max, R["max"], andere=[(L.pos.bei(frueh)[0], L.pos.bei(frueh)[1], R["lea"] + 0.05)])
        if weg1 is None:
            continue
        dauer = X.rennen44(frueh, weg1, ende_richtung=h_max, nur_dauer=True) - frueh
        if frueh + dauer <= ankunft1:
            treff = (p_max, h_max, p_br, h_br, weg1, dauer, verschub)
            break
    if treff is None:
        raise RuntimeError("kein erreichbarer Treffpunkt vor der Baeckerei")
    p_max, h_max, p_br, h_br, weg1, dauer1, verschub = treff
    start1 = ankunft1 - dauer1
    lauf1 = X.rennen44(start1, weg1, ende_richtung=h_max)
    plan_log.append({"schritt": "Lauf 1 (Max, Bank -> Baeckerei)", "treffpunkt": [round(v, 2) for v in p_max], "verschoben_m": verschub,
                     "weg": [[round(v, 2) for v in p] for p in weg1], "start": start1, "ankunft": lauf1, "soll": ankunft1})
    X.ausdruck(start1 - 2, "begeistert")
    X.blick(start1 - 4, ("fest", (0.6, 0.05)))
    # Gruppe fuer die Ueberraschung: Bogen um den Tisch, offen zur Kamera (Strassenseite), Blick zu Gerdas Platz
    # Hufeisen offen zur Kamera: von vorn gesehen gleiche Abstaende im Bild (0,62 m, mehr als zwei Koerperradien), damit
    # sich niemand verdeckt; Gerda am Westende (dort kommt sie an), Brandt am Ostende, Lea und Max hinten
    RB = 0.85
    winkel = [math.degrees(math.acos(max(-1.0, min(1.0, xr)))) for xr in (-0.99, -0.36, 0.30, 0.96)]
    G_PLATZ = welt.stellplatz((TISCH[0] + RB * math.cos(math.radians(winkel[0])), TISCH[1] + RB * math.sin(math.radians(winkel[0]))), R["gerda"] + 0.05)
    bogen = welt.bogen(TISCH, RB, winkel[1:], (R["lea"] + 0.05, R["max"] + 0.05, R["brandt"] + 0.05), 0.0, cheat=24.0,
                       andere=[(G_PLATZ[0], G_PLATZ[1], R["gerda"] + 0.10)], blick=G_PLATZ)
    (p_lea3, h_lea3), (p_max3, h_max3), (p_br3, h_br3) = bogen
    h_g3 = richtung_von(TISCH[0] + 0.3 - G_PLATZ[0], TISCH[1] + 0.25 - G_PLATZ[1])
    h_g3 = aufstellung44.Welt.zur_kamera(h_g3, 0.0, 26.0)
    plan_log.append({"schritt": "Aufstellung Ueberraschung", "gerda": [round(v, 2) for v in G_PLATZ],
                     "bogen": {c: [round(p[0], 2), round(p[1], 2), round(h, 1)] for c, (p, h) in zip(("lea", "max", "brandt"), bogen)}})
    # Lea schaut ihm nach, schuettelt den Kopf, steht auf und geht zur Cafe-Terrasse (waehrend Szene 2, nicht im Bild)
    L.blick(start1 + 2, X)
    L.kopf.setze(start1 + 4, (0.0, 30.0, 0.0), L.T(10), "sanft").setze(start1 + 50, (0.0, 0.0, 0.0), L.T(14), "sanft")
    L.stoss(start1 + 26, "kopf", (0.0, 9.0, 0.0), 10, "beule")
    L.stoss(start1 + 36, "kopf", (0.0, -9.0, 0.0), 10, "beule")
    L_WARTEN = p_lea3                       # wartet gleich auf ihrem Platz (nicht im Weg der mitfahrenden Kamera von Lauf 2)
    steh_l = L.aufstehen(start1 + 60)
    weg_l = welt.weg(tuple(L.pos.bei(steh_l + 2)), L_WARTEN, R["lea"])
    lea_da = L.gehen44(steh_l + 4, weg_l, ende_richtung=h_lea3)
    plan_log.append({"schritt": "Lea zur Terrasse", "warteplatz": [round(v, 2) for v in L_WARTEN], "weg": [[round(v, 2) for v in p] for p in weg_l],
                     "ankunft": lea_da})

    # ================================================================ SZENE 2 - Baeckerei
    gesicht41.setze_gesicht41(B.rig, frame=1, stimmung="freundlich")
    B.blick(1, ("fest", (0.0, -0.1)))
    weg_b0 = welt.weg(TUER_BAECKEREI, p_br, R["brandt"])
    dauer_b0 = B.gehen44(0, weg_b0, ende_richtung=h_br, nur_dauer=True)
    raus = B.gehen44(ankunft1 - 3 - dauer_b0, weg_b0, ende_richtung=h_br)
    plan_log.append({"schritt": "Brandt kommt aus der Baeckerei", "weg": [[round(v, 2) for v in p] for p in weg_b0], "ankunft": raus})
    # Beinahe-Zusammenstoss
    X.stolpern(lauf1 - 3, facing(h_max))
    X.ausdruck(lauf1 - 2, "geschockt", stark=True)
    B.erschrecken43(lauf1 - 4, 1.0)
    for sd in "LR":
        B.geste(lauf1 - 4, sd, B.hand_lokal(sd, (0.10, -0.20, B.M["schulter"][2] + 0.04)), 6, art="zack", ausholen=0.0, gewicht=False)
    B.blick(lauf1 - 16, X)
    X.blick(lauf1 - 10, B)
    # Satz 5 Brandt: "Vorsicht, junger Mann!"
    B.ausdruck(s[5] - 2, "streng")
    B.akzent(s[5] + 1, 0.9)
    B.akzent(W(5, "mann") + 1, 0.6)
    for sd in "LR":
        B.hand[sd].setze(e[5] + 4, traege_B[sd], B.T(14), "weich")
    X.ausdruck(s[5] + 6, "verlegen")
    # Satz 6 Max: "Herr Brandt! Ist der Kuchen etwa fuer Oma Gerda?" - zeigt auf den Kuchen
    X.ausdruck(s[6] - 2, "begeistert")
    kuchen_pkt = lambda f: tuple(Vector(B.pos_bei(f)) .to_3d() + Vector((0, 0, GZ + B.M["schulter"][2] - 0.05)))
    X.zeigen43(W(6, "kuchen") - 8, "R", kuchen_pkt(W(6, "kuchen")), reich=0.80, dauer=8)
    X.hand_zurueck(e[6] + 2, "R")
    X.akzent(W(6, "gerda") + 1, 0.7)
    B.zuhoeren(Z[6]["woerter"], F, 0.35)
    B.haltung44(s[6], e[6], "ruhig")
    # Satz 7 Brandt: "Rein zufaellig. Ich kam gerade vorbei." - schaut weg, verlegen
    B.ausdruck(s[7] - 2, "verlegen")
    B.kopf.setze(s[7] - 2, (12.0, 14.0, 0.0), B.T(12), "weich").setze(W(7, "vorbei") - 4, (0.0, 0.0, 0.0), B.T(12), "weich")
    B.akzent(W(7, "zuf") + 1, 0.5)
    X.zuhoeren(Z[7]["woerter"], F, 0.5)
    X.haltung44(s[7], e[7], "zappeln", freie=("L", "R"))
    X.ausdruck(W(7, "vorbei") + 4, "frech")
    # Satz 8 Max: "Dann tragen wir ihn zusammen!" - greift mit beiden Haenden nach dem Kuchen
    X.ausdruck(s[8] - 2, "begeistert")
    greif = W(8, "zusammen") + 2
    bfx, bfy = facing(h_br)
    P_torte = Vector((B.pos_bei(greif)[0] + bfx * 0.32, B.pos_bei(greif)[1] + bfy * 0.32, GZ + B.M["schulter"][2] - 0.10))
    # Position passend zur Handlung: Max tritt so weit heran, dass der Kuchen in Armreichweite liegt (0,40 m vor ihm)
    mx_, my_ = X.pos_bei(greif - 30)
    d0 = math.hypot(P_torte.x - mx_, P_torte.y - my_)
    tritt = max(0.0, d0 - 0.40)
    if tritt > 0.03:
        X.schritt(greif - 30, ((P_torte.x - mx_) / d0 * tritt, (P_torte.y - my_) / d0 * tritt), dauer=8)
    plan_log.append({"schritt": "Max tritt zum Greifen heran", "abstand_vorher": round(d0, 2), "schritt_m": round(tritt, 2)})
    lx_, ly_ = math.cos(math.radians(h_max)), math.sin(math.radians(h_max))
    kontakt, reich_x = X.greifen44(greif - 14, "L", P_torte + Vector((lx_ * 0.07, ly_ * 0.07, 0.0)), 14)
    X.greifen44(greif - 13, "R", P_torte - Vector((lx_ * 0.07, ly_ * 0.07, 0.0)), 14, form_ende="flach")
    torte.halten(kontakt, X, "L", uebergang=5)
    momente.append({"art": "uebergabe", "name": "Kuchen (Brandt an Max)", "bild": kontakt, "von": (B, "L"), "zu": (X, "L"), "ort": None})
    for sd in "LR":
        B.loslassen44(kontakt + 2, sd)
    B.ausdruck(kontakt + 4, "skeptisch")
    traege_X = {sd: X.hand_lokal(sd, (0.06 if sd == "L" else 0.12, -0.27, X.M["schulter"][2] - 0.14)) for sd in "LR"}
    for sd in "LR":
        X.hand[sd].setze(kontakt + 3, traege_X[sd], X.T(10), "weich")
    plan_log.append({"schritt": "Uebergabe Kuchen", "bild": kontakt, "reich_max": round(reich_x, 2)})

    # ---- Lauf 2: Max rennt mit dem Kuchen zum Tisch (Stellplatz am Tisch auf seiner Seite, frei von Lea)
    andere_l = [(L_WARTEN[0], L_WARTEN[1], R["lea"] + 0.08)]
    am_tisch = None
    for w in (-25, -10, -40, 5, -55):
        p = (TISCH[0] + 0.72 * math.cos(math.radians(w)), TISCH[1] + 0.72 * math.sin(math.radians(w)))
        if welt.frei(p[0], p[1], R["max"] + 0.04, andere_l):
            am_tisch = p
            break
    h_tisch = richtung_von(TISCH[0] - am_tisch[0], TISCH[1] - am_tisch[1])
    start2 = kontakt + 6
    weg2 = welt.weg(tuple(X.pos_bei(start2)), am_tisch, R["max"], andere=andere_l + [(p_br[0], p_br[1], R["brandt"] + 0.1)])
    lauf2 = X.rennen44(start2, weg2, ende_richtung=h_tisch, faeuste=())
    plan_log.append({"schritt": "Lauf 2 (Max mit Kuchen -> Tisch)", "stellplatz": [round(v, 2) for v in am_tisch],
                     "weg": [[round(v, 2) for v in p] for p in weg2], "start": start2, "ankunft": lauf2})
    X.blick(start2, ("fest", (-0.5, 0.0)))
    B.blick(start2 + 6, X)
    B.stoss(start2 + 20, "kopf", (0.0, 8.0, 0.0), 9, "beule")
    B.stoss(start2 + 29, "kopf", (0.0, -8.0, 0.0), 9, "beule")
    for sd in "LR":
        B.hand_zurueck(start2 + 10, sd, 14)

    # ================================================================ SZENE 3 - Cafe-Terrasse
    # Kuchen abstellen
    tx_, ty_ = X.pos_bei(lauf2)
    dt = math.hypot(TISCH[0] - tx_, TISCH[1] - ty_)
    ran = max(0.0, dt - 0.52)
    nah_ende = X.schritt(lauf2 + 2, ((TISCH[0] - tx_) / dt * ran, (TISCH[1] - ty_) / dt * ran), dauer=8) if ran > 0.03 else lauf2
    plan_log.append({"schritt": "Max tritt an den Tisch", "abstand_vorher": round(dt, 2), "schritt_m": round(ran, 2)})
    torte_ort = Vector((TISCH[0] + (tx_ - TISCH[0]) / dt * 0.10, TISCH[1] + (ty_ - TISCH[1]) / dt * 0.10, TISCH_Z - 0.028))
    ab = nah_ende + 10
    lx_, ly_ = math.cos(math.radians(h_tisch)), math.sin(math.radians(h_tisch))
    kontakt_ab, reich_ab = X.ablegen44(ab - 12, "L", torte_ort + Vector((lx_ * 0.07, ly_ * 0.07, 0.0)))
    X.ablegen44(ab - 11, "R", torte_ort - Vector((lx_ * 0.07, ly_ * 0.07, -0.02)))
    torte.ablegen(kontakt_ab, torte_ort, h_tisch, uebergang=4)
    momente.append({"art": "abstellen", "name": "Kuchen (Max auf den Tisch)", "bild": kontakt_ab, "von": (X, "L"), "zu": None, "ort": torte_ort})
    frei_x = max(X.loslassen44(kontakt_ab + 1, sd) for sd in "LR") + 2
    X.ausdruck(kontakt_ab + 4, "stolz")
    plan_log.append({"schritt": "Kuchen abstellen", "bild": kontakt_ab, "reich": round(reich_ab, 2)})
    L.blick(lauf2 - 30, X)
    L.erschrecken43(lauf2 - 6, 0.6)
    L.reagiere(lauf2 - 4, "skeptisch", verzoegerung=4)
    X.blick(lauf2 + 2, ("fest", (0.0, -0.4)))

    # Max geht vom Tisch auf seinen Platz
    weg_x3 = welt.weg(tuple(X.pos_bei(frei_x)), p_max3, R["max"], andere=[(L_WARTEN[0], L_WARTEN[1], R["lea"] + 0.05)])
    x_platz = X.gehen44(frei_x, weg_x3, ende_richtung=h_max3)
    plan_log.append({"schritt": "Max auf seinen Platz", "weg": [[round(v, 2) for v in p] for p in weg_x3], "ankunft": x_platz})
    # Satz 9 Lea: "Da kommt sie! Alle bereit?" - zeigt nach Westen, dann rennt sie (kurz, aufrecht) auf ihren Platz
    gerda_blick = lambda f: (G.pos_bei(f)[0], G.pos_bei(f)[1], GZ + 1.0)
    L.ausdruck(s[9] - 2, "begeistert")
    L.blick(s[9] - 10, G)
    L.zeigen43(W(9, "kommt") - 6, "R", gerda_blick(W(9, "kommt")), reich=0.82, dauer=9)
    L.hand_zurueck(W(9, "alle") - 2, "R")
    L.blick(W(9, "alle") - 2, X)
    L.akzent(W(9, "bereit") + 1, 0.6)
    L.stoss(e[9] + 4, "huefte", (0.0, 0.010, 0.0), 6, "beule")
    # Brandt: geht zur Terrasse; das letzte Stueck trabt er (eigener Laufstil), Ankunft vor "Ueberraschung!"
    andere_b = [(p_max3[0], p_max3[1], R["max"] + 0.05), (am_tisch[0], am_tisch[1], R["max"])]
    vor_br = (p_br3[0] + 2.4, p_br3[1] - 0.55)
    vor_br = welt.stellplatz(vor_br, R["brandt"] + 0.05)
    weg_b1 = welt.weg(tuple(B.pos_bei(start2 + 30)), vor_br, R["brandt"], andere=andere_b)
    b_geh = B.gehen44(start2 + 30, weg_b1)
    trab_start = max(b_geh + 1, e[9] - 4)
    weg_b2 = welt.weg(tuple(B.pos_bei(trab_start)), p_br3, R["brandt"], andere=andere_b[:1])
    b_platz = B.rennen44(trab_start, weg_b2, ende_richtung=h_br3)
    plan_log.append({"schritt": "Brandt zur Terrasse (gehen, dann traben)", "gehen": [[round(v, 2) for v in p] for p in weg_b1],
                     "traben": [[round(v, 2) for v in p] for p in weg_b2], "ankunft": b_platz})
    # Gerda: kommt von Westen; Startzeit aus der gewuenschten Ankunft (vor "Ueberraschung!")
    g_ankunft = s[10] - 10
    g_start_ort = (-12.4, 1.30)
    weg_g = welt.weg(g_start_ort, G_PLATZ, R["gerda"], andere=[(L_WARTEN[0], L_WARTEN[1], R["lea"] + 0.05)])
    g_dauer = G.gehen44(0, weg_g, ende_richtung=h_g3, nur_dauer=True)
    g_los = g_ankunft - g_dauer
    g_da = G.gehen44(g_los, weg_g, ende_richtung=h_g3)
    sichtbar_ab(figs["gerda"], max(1, g_los - 2), extra=[stock.ob])
    plan_log.append({"schritt": "Gerda kommt", "weg": [[round(v, 2) for v in p] for p in weg_g], "los": g_los, "ankunft": g_da,
                     "soll": g_ankunft})
    gesicht41.setze_gesicht41(G.rig, frame=1, stimmung="freundlich")
    G.blick(1, ("fest", (0.3, 0.0)))
    G.blick(g_da - 40, X)
    # Satz 10 Max: "Ueberraschung!" - alle jubeln, jeder auf seine Art
    X.ausdruck(s[10] - 3, "begeistert")
    X.jubeln44(s[10] - 2, 30)
    L.ausdruck(s[10], "gluecklich")
    L.freuen44(s[10] + 2)
    B.ausdruck(s[10] + 2, "freundlich")
    B.freuen44(s[10] + 4)
    for d in (L, X, B):
        d.blick(s[10] - 12, G)
    # Gerda: Haende an die Wangen
    G.ausdruck(s[10] + 6, "ueberrascht", stark=True)
    G.ueberrascht44(s[10] + 6, frei=("L",))                  # rechts haelt sie den Stock
    G.hand_zurueck(W(11, "verr") - 4, "L", 14, "rund")
    # Satz 11 Gerda: "Fuer mich? Ihr seid ja verrueckt!"
    G.ausdruck(s[11] - 2, "gluecklich")
    G.akzent(W(11, "verr") + 1, 0.9)
    G.lachen43(e[11] + 2, 28, 0.8)
    G.blick(s[11], L)
    G.blick(W(11, "ihr") , X)
    # Satz 12 Brandt: "Herzlichen Glueckwunsch, Frau Gerda." - kleine Verbeugung, Hand zum Kuchen
    B.ausdruck(s[12] - 2, "freundlich")
    B.stoss(s[12] + 2, "rumpf", (14.0, 0.0, 0.0), 18, "nicken")
    B.geste(W(12, "frau") - 6, "R", B.hand_zu("R", tuple(torte_ort + Vector((0, 0, 0.12))), W(12, "frau"), reich=0.72), 9, "offen")
    B.hand_zurueck(e[12] + 6, "R")
    G.blick(s[12] - 4, B)
    G.reagiere(e[12], "gluecklich", verzoegerung=6)
    G.haltung44(e[12] + 10, s[14] - 6, "haende_am_stock", freie=("L",))
    # Satz 13 Max: "Und ich bin kein einziges Mal gerannt!" - stolz, Hand auf der Brust
    X.ausdruck(s[13] - 2, "stolz")
    X.geste(s[13] + 2, "R", X.hand_lokal("R", (0.04, -0.22, X.M["schulter"][2] - 0.10)), 8, "flach")
    X.akzent(W(13, "gerannt") + 1, 0.9)
    X.hand_zurueck(e[13] + 4, "R")
    X.blick(s[13] - 4, G)
    for d in (L, B, G):
        d.blick(s[13] + 4, X)
    B.haltung44(s[13], e[13], "arme_verschraenkt")
    # Satz 14 Lea: "Doch. Zweimal." - zaehlt mit den Fingern
    L.ausdruck(s[14] - 2, "frech")
    L.blick(s[14] - 6, X)
    zu_max = aufstellung44.Welt.zur_kamera(richtung_von(p_max3[0] - p_lea3[0], p_max3[1] - p_lea3[1]), 0.0, 40.0)
    L.umdrehen43(s[14] - 22, zu_max, 12)
    sd_z = "L" if math.sin(math.radians(zu_max)) < 0 else "R"          # Hand auf der Kameraseite (links(h) zeigt zur Kamera)
    hoch_z = L.hand_lokal(sd_z, (L.M["schulter"][0] + 0.17, -0.07, L.M["C"][2] + 0.02))
    L.geste(W(14, "doch") - 7, sd_z, hoch_z, 8, "zeigefinger", gewicht=False)
    L.handform(W(14, "zwei") - 1, sd_z, "zwei")
    L.stoss(W(14, "zwei"), f"hand.{sd_z}", (0.0, 0.02, 0.0), 6, "beule")
    L.ereignisse.append((W(14, "zwei"), "zaehlen"))
    L.hand_zurueck(e[14] + 16, sd_z)
    X.reagiere(W(14, "zwei"), "verlegen", verzoegerung=6)
    # alle lachen (jeder auf seine Art)
    schluss = e[14] + 10
    for d, v in ((G, 0), (B, 8), (L, 4), (X, 14)):
        d.ausdruck(schluss + v - 2, "lachend")
        d.lachen43(schluss + v, 36, 1.0)
    for d in alle:
        d.blick(schluss + 20, ("fest", (0.0, 0.05)))

    # ---- Koerpersprache beim Zuhoeren (wo die Figur steht, die Haende frei sind und laenger zugehoert wird)
    for nr, z in Z.items():
        sp = z["sprecher"]
        for d in alle:
            if d.cid == sp or d.cid not in DREHBUCH["szenen"][DREHBUCH["saetze"][nr]["szene"]]["figuren"]:
                continue
            if any(ph["fs"] - 10 <= s[nr] <= ph["fe"] + 10 for ph in d.gehen_phasen + d.lauf_phasen):
                continue
            d.zuhoeren(z["woerter"], F, 0.35)

    # ---- Mund aus der Tonspur, Nachbilder
    for d in alle:
        fenster = [(F(z["start"]) - 2, F(z["ende"]) + 2) for z in Z.values() if z["sprecher"] == d.cid]
        if fenster:
            keys_weg(d.rig, "mund", fenster)
            d.mund_spur([m for m in mundton["mund"][d.cid] if any(a0 <= m["bild"] <= b0 for a0, b0 in fenster)])
    for nr, (d, mund) in {1: (L, "laecheln"), 2: (X, "grinsen_breit"), 3: (L, "feixen"), 4: (X, "grinsen_breit"), 5: (B, "linie"),
                          6: (X, "offen"), 7: (B, "linie"), 8: (X, "grinsen_breit"), 9: (L, "laecheln_breit"), 10: (X, "lachen"),
                          11: (G, "lachen"), 12: (B, "laecheln"), 13: (X, "grinsen_breit"), 14: (L, "feixen")}.items():
        gesicht41.set_face41(d.rig, frame=F(Z[nr]["ende"]) + 3, mund=mund)
    zeit_log(t0, "Hauptfiguren geplant - backen")
    for d in alle:
        d.backen(1, ENDE)
    bpy.context.view_layer.update()
    zeit_log(t0, "Hauptfiguren gebacken")

    # ================================================================ KAMERA (automatisch)
    S = kamera42.schrift_ecken(scene)
    takte = []
    # Mitfahrt erst, wenn Max losgerannt ist (vorher stand er von der Kamera aus vor Lea - gemessen); das Aufspringen
    # zeigt die Zweier-Einstellung davor
    lauf_takte = [(X, start1 + 18, ankunft1 + 1), (X, start2 - 4, kontakt_ab + 6)]
    takte.append({"von": 1, "bis": s[1] - 5, "art": "ort", "szene": 1})
    for nr, z in sorted(Z.items()):
        meta = DREHBUCH["saetze"][nr]
        an = meta["an"]
        t = {"von": s[nr] - 4, "bis": e[nr], "art": "dialog", "szene": meta["szene"], "sprecher": z["sprecher"], "nr": nr,
             "ausdruck": z["ausdruck"], "an": an, "haende": meta.get("haende", False), "partner": [an] if an in DS else None}
        if meta.get("kommt"):
            t.update(art="ankunft", kommt=meta["kommt"])
        takte.append(t)
    for d, a0, a1 in lauf_takte:
        takte.append({"von": a0, "bis": a1, "art": "bewegung", "szene": 1 if a0 < s[5] else 3, "bewegt": d.cid})
    takte.append({"von": e[9] + 2, "bis": s[10] - 6, "art": "gruppe", "szene": 3, "grund": "alle eilen auf ihre Plaetze"})
    takte.append({"von": e[14] + 4, "bis": ENDE, "art": "schluss", "szene": 3})
    takte = [t for t in takte if not (t["art"] == "dialog" and any(b["art"] == "bewegung" and b["von"] <= t["von"] <= b["bis"] for b in takte))]
    szenen_fig = {k: v["figuren"] for k, v in DREHBUCH["szenen"].items()}
    einst = kamera44.regeln(takte, szenen_fig, ENDE)
    planer = kamera44.Planer(scene, cam, alle + hintergrund, welt, S, HAUPT, log=plan_log)
    planer._im_spiel = lambda d, f: (d.cid in HAUPT and not (d.cid == "gerda" and f < g_los)) or False
    zeit_log(t0, f"Regeln: {len(einst)} Einstellungen - Suche")
    planer.plane(einst, szenen_fig)
    planer.anwenden()
    zeit_log(t0, "Kamera geplant")
    for e_ in einst:
        w = e_.wahl
        print(f"  EINST {e_.name:34} {e_.von:5}-{e_.bis:5} az {w['az']:6.1f} el {w['el']:4.1f} H {w['H']:5.2f} P {w['punkte']:8.1f}  {e_.quelle[:70]}")
    pruefung44.korrigiere(planer, runden=3, log=korrektur_log)
    zeit_log(t0, f"Kamera geprueft und korrigiert ({len(korrektur_log)} Eintraege)")
    for k_ in korrektur_log:
        print("  KORREKTUR", k_)

    # ================================================================ HINTERGRUND (nach den Einstellungen)
    elemente = []
    spur = leben44.kamera_spur(planer, 1, ENDE, schritt=6)
    alle_wege = [(x_, y_) for d in alle for w in d.wege for x_, y_ in w["punkte"]]
    alle_wege += [d.pos_bei(f) for d in alle for f in range(1, ENDE, 10)]
    plaetze = leben44.baum_suche(spur, welt, alle_wege, n_max=3, log=hintergrund_log)
    baeume = leben44.baeume_planen(planer, obj, M, einst, hoechstens=3, log=hintergrund_log, kandidaten=[(x_, y_) for x_, y_, n_ in plaetze])
    for b_ in baeume:
        welt.kreis(b_["name"], b_["x"], b_["y"], 0.52)
        elemente.append({"name": f"Baum x={b_['x']}", "art": "Baum", "sichtbar": b_["sichtbar_in"]})
    for b_ in baeume44:
        ok_, wo_, grund_ = leben44.baum_pruefen(planer, b_["stamm"], b_["krone"], einst, (b_["x"], b_["y"]))
        hintergrund_log.append({"element": f"Baum an der Fassade x={b_['x']}", "ergebnis": "bleibt" if ok_ else f"entfernt ({grund_})",
                                "sichtbar_in": wo_, "hinweis": grund_})
        if ok_:
            baeume.append({"x": b_["x"], "y": b_["y"], "sichtbar_in": wo_})
            elemente.append({"name": f"Baum an der Fassade x={b_['x']}", "art": "Baum", "sichtbar": wo_})
        else:
            weg_name = b_["stamm"].name
            for zelle_, n_ in list(welt.namen.items()):          # auch aus dem Hindernisraster nehmen
                if n_ == weg_name:
                    welt.block[zelle_[0]][zelle_[1]] = False
                    del welt.namen[zelle_]
                    welt.zmin.pop(zelle_, None)
                    welt.zmax.pop(zelle_, None)
            welt._abstand()
            for o in (b_["krone"], b_["stamm"]):
                bpy.data.objects.remove(o, do_unlink=True)
    if baeume:
        welt._abstand()
        leben43.blaetter(obj, M, [(b_["x"], b_["y"], 3.0, 0.6) for b_ in baeume], 1, ENDE)
    # Tauben vor der Bank: sichtbar in Szene 1, nicht in Max' Weg; fliegen auf, wenn er vorbeirennt
    e_s1 = [x for x in einst if x.szene == 1 and x.art != "mitfahrt"]
    tauben = []
    kand_t = [(BANK[0] + dx, dy) for dy in (1.30, 1.05, 0.80) for dx in (-0.5, -0.1, 0.3, -0.9, 0.7)]

    def taube_vordergrund(ort):
        """True, wenn die Taube in einer Einstellung der Szene naeher an der Kamera ist als die Hauptfiguren und gross
        im Bild waere (gesehen im 4.4-Probelauf: Taube gross vorn im Zweier)."""
        p = Vector((ort[0], ort[1], GZ + 0.1))
        for f, S_ in spur.items():
            if f > s[5] or not S_["koepfe"]:
                continue
            pr = kamera42.projektion(p, S_["loc"], S_["quat"], S_["lens"])
            if pr is None or not (0.0 <= pr[0] <= 1.0 and 0.0 <= pr[1] <= 1.0):
                continue
            groesse = 0.25 / pr[2] * S_["lens"] / 36.0
            vorn = (p - S_["loc"]).length < min(kz for _, _, _, kz, _ in S_["koepfe"]) - 0.3
            if groesse > 0.16 or (vorn and pr[1] > 0.35):
                return True
        return False
    for i, ort in enumerate(kand_t):
        if len(tauben) >= 3:
            break
        if any(math.hypot(ort[0] - t_.ort.x, ort[1] - t_.ort.y) < 0.45 for t_ in tauben):
            continue
        # (im Weg von Max ist erlaubt: die Taube fliegt auf, sobald er 1,7 m nah ist)
        if taube_vordergrund(ort) or not welt.frei(ort[0], ort[1], 0.12):
            hintergrund_log.append({"element": f"Taube bei {ort}", "ergebnis": "verworfen (Vordergrund oder Hindernis)"})
            continue
        t_ = leben43.Taube(obj, M, f"taube44_{i}", ort, (-30.0, 25.0, 60.0)[len(tauben)], seed=30 + i)
        auf = next((f for f in range(start1, lauf1) if math.hypot(X.pos_bei(f)[0] - ort[0], X.pos_bei(f)[1] - ort[1]) < 1.7), start1 + 10)
        f = 3 + len(tauben) * 7
        while f < auf - 14:
            f = t_.picken(f, 2) + 8 + len(tauben) * 2
            if f < auf - 22:
                f = t_.drehen(f, (-30.0, 35.0)[(f // 9) % 2], 6) + 6
        weg_flug = [Vector((ort[0] - 0.2, ort[1] - 0.3, GZ + 0.8)), Vector((ort[0] - 1.2, ort[1] + 0.2, GZ + 2.6)),
                    Vector((ort[0] - 3.0, ort[1] + 1.4, GZ + 7.8))]
        flug_ende = t_.fliegen(auf + len(tauben) * 2, weg_flug, 34)
        t_.backen(1, ENDE)
        for f in range(flug_ende + 1, ENDE + 1):                  # ueber dem Dach verschwunden: nicht mehr da
            t_.koerper.scale = (0.0, 0.0, 0.0)
            t_.koerper.keyframe_insert("scale", frame=f)
        bpy.context.view_layer.update()
        anteil = leben44.sichtbar(scene, cam, lambda f, t_=t_: [t_.koerper.matrix_world.translation + Vector((0, 0, 0.08))],
                                  [f for x in e_s1 for f in range(x.von + 2, min(x.bis, auf), 6)], {t_.koerper.name, t_.kopf.name})
        hintergrund_log.append({"element": f"Taube {i}", "ort": [round(v, 2) for v in ort], "sichtbar_szene1": round(anteil, 2),
                                "ergebnis": "gesetzt" if anteil >= 0.3 else "verworfen"})
        if anteil >= 0.3:
            tauben.append(t_)
            elemente.append({"name": f"Taube {i}", "art": "Taube", "sichtbar": [(x.nr, round(leben44.sichtbar(
                scene, cam, lambda f, t_=t_: [t_.koerper.matrix_world.translation + Vector((0, 0, 0.08))], list(range(x.von + 2, x.bis, 8)),
                {t_.koerper.name}), 2)) for x in e_s1]})
        else:
            for o in [t_.koerper, t_.kopf] + t_.fluegel:
                bpy.data.objects.remove(o, do_unlink=True)
    # Voegel: kleine Schar durch den oberen Bildteil der Totale (Szene 1) und einer Gruppeneinstellung (Szene 3)
    for x in [x for x in einst if x.art in ("totale", "gruppe") and x.dauer() >= 60][:2]:
        obs, anteil, info = leben44.schar_durchs_bild(scene, cam, obj, M, x, f"PR_vogel44_{x.nr}", seed=x.nr)
        hintergrund_log.append({"element": f"Voegel in Einstellung {x.nr}", "ergebnis": "gesetzt" if obs else "nicht moeglich",
                                "sichtbar": round(anteil, 2), **info})
        if obs:
            elemente.append({"name": f"Voegel ({x.name})", "art": "Voegel", "sichtbar": [(x.nr, round(anteil, 2))]})
    # Passanten: Suche ueber Wege entlang der Strasse (A-Stern) und Startzeiten - moeglichst lange im HINTERGRUND der
    # gewaehlten Einstellungen, nie davor, nie im Weg einer Hauptfigur; danach mit Sichtstrahlen nachgemessen
    routen = leben44.routen_tueren(welt, 0.30)
    hintergrund_log.append({"passanten": "Suche", "routen": [n for n, _ in routen], "stichproben": len(spur)})
    andere_p = []
    for P_ in (PA, PB):
        gesetzt = False
        for versuch in range(3):
            best = leben44.passant_suche(spur, welt, P_, routen, andere=andere_p, ende=ENDE - 30, log=hintergrund_log)
            if best is None:
                break
            pts = best["punkte"]
            t_start = best["t0"]
            if t_start < 1:                                   # war schon unterwegs: Weg ab der Stelle zu Bild 1
                pf = motion44.Pfad(pts)
                s0 = (1 - t_start - 5) * best["v"]
                pts = [pf.bei(s0)] + [q for q, c in zip(pf.p[1:], pf.cum[1:]) if c > s0]
                t_start = 1
            h0 = richtung_von(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])
            P_.rig.location = (pts[0][0], pts[0][1], GZ)
            P_.rig.rotation_euler = (0.0, 0.0, math.radians(h0))
            bpy.context.view_layer.update()
            neu_P = motion44.Darsteller44(figs[P_.cid], seed=P_.seed)
            neu_P.z0 = GZ
            neu_P.pos, neu_P.dreh = motion44.Kurve(pts[0]), motion44.Kurve((h0,))
            lx0, ly0 = math.cos(math.radians(h0)), math.sin(math.radians(h0))
            neu_P.stand = {sd: (pts[0][0] + lx0 * sg * neu_P.hx, pts[0][1] + ly0 * sg * neu_P.hx, h0) for sd, sg in (("L", 1), ("R", -1))}
            neu_P.start_stand = dict(neu_P.stand)
            DS[P_.cid] = neu_P
            hintergrund[hintergrund.index(P_)] = neu_P
            P_ = neu_P
            ende_p = P_.gehen44(t_start, pts[1:])
            sichtbar_ab(figs[P_.cid], t_start if best["t0"] < 1 else max(1, t_start - 2), min(ENDE + 5, ende_p + 3))
            gesicht41.setze_gesicht41(P_.rig, frame=1, stimmung="neutral")
            P_.blick(1, ("fest", (0.0, 0.0)))
            # Hintergrund reagiert auf die Handlung: wer Max rennen sieht, schaut ihm nach; bei "Ueberraschung!" schaut er hin
            for d_, a0, a1 in lauf_takte:
                for f in range(a0, a1, 3):
                    qx, qy = P_.pos_bei(f)
                    mx2, my2 = d_.pos_bei(f)
                    if math.hypot(qx - mx2, qy - my2) < 3.0 and t_start <= f <= ende_p:
                        P_.blick(f, d_)
                        P_.blick(f + 45, ("fest", (0.0, 0.0)))
                        P_.reagiere(f + 4, "ueberrascht", verzoegerung=4)
                        P_.reagiere(f + 50, "neutral", verzoegerung=4)
                        break
            if t_start <= s[10] <= ende_p and math.hypot(P_.pos_bei(s[10])[0] - TISCH[0], P_.pos_bei(s[10])[1] - TISCH[1]) < 7.0:
                P_.blick(s[10] + 4, G)
                P_.reagiere(s[10] + 6, "freundlich", verzoegerung=6)
            P_.backen(1, ENDE)
            bpy.context.view_layer.update()
            namen_p = {o.name for o in figs[P_.cid]["collection"].all_objects if o is not None}
            sicht = []
            for x in einst:
                fr = [f for f in range(x.von + 2, x.bis, 6) if t_start <= f <= ende_p]
                if fr:
                    a_ = leben44.sichtbar(scene, cam, lambda f, P_=P_: [P_.kopf_welt(bpy.context.evaluated_depsgraph_get())], fr, namen_p)
                    if a_ > 0:
                        sicht.append((x.nr, round(a_ * len(fr) / max(1, len(range(x.von + 2, x.bis, 6))), 2)))
            hintergrund_log.append({"passant": P_.cid, "route": best["route"], "von": t_start, "bis": ende_p, "stichproben_sichtbar": best["n"],
                                    "sichtbar_nachgemessen": sicht, "ergebnis": "gesetzt" if sicht else "nicht sichtbar - neuer Versuch"})
            if sicht:
                elemente.append({"name": f"{P_.cid} ({best['route']})", "art": "Passant", "sichtbar": sicht})
                andere_p += [(f, *P_.pos_bei(f)) for f in range(1, ENDE + 1, 6)]
                gesetzt = True
                break
            routen = [r_ for r_ in routen if r_[0] != best["route"]]
        if not gesetzt:
            # Ausweichplan (kleines Ereignis an einem Ort, den die Einstellungen zeigen): sobald Lea und Max die Bank
            # verlassen haben, kommt der Passant aus einer Haustuer, geht zur frei gewordenen Bank und setzt sich
            frei_bank = max(steh_l + 60, start1 + 120)
            tuer_p = None
            for tx_ in (-7.36, -10.68):
                tuer_p = welt.stellplatz((tx_, 1.92), R[P_.cid] + 0.05, suche=0.6)
                if tuer_p and all(math.hypot(tuer_p[0] - ax, tuer_p[1] - ay) > 0.7 for _, ax, ay in andere_p):
                    break
            if tuer_p is not None:
                h_t = richtung_von(BANK[0] - tuer_p[0], 0.0)
                P_.rig.location = (tuer_p[0], tuer_p[1], GZ)
                P_.rig.rotation_euler = (0.0, 0.0, math.radians(h_t))
                bpy.context.view_layer.update()
                neu_P = motion44.Darsteller44(figs[P_.cid], seed=P_.seed)
                neu_P.z0 = GZ
                neu_P.pos, neu_P.dreh = motion44.Kurve(tuer_p), motion44.Kurve((h_t,))
                lx0, ly0 = math.cos(math.radians(h_t)), math.sin(math.radians(h_t))
                neu_P.stand = {sd: (tuer_p[0] + lx0 * sg * neu_P.hx, tuer_p[1] + ly0 * sg * neu_P.hx, h_t) for sd, sg in (("L", 1), ("R", -1))}
                neu_P.start_stand = dict(neu_P.stand)
                DS[P_.cid] = neu_P
                hintergrund[hintergrund.index(P_)] = neu_P
                P_ = neu_P
                tief_, zur_ = P_.sitzmasse(SITZ_Z)
                platz_b = (BANK[0] - 0.36, sitz_mitte_y - max(zur_, 0.27))
                weg_b = welt.weg(tuer_p, platz_b, R[P_.cid])
                if weg_b:
                    da_b = P_.gehen44(frei_bank, weg_b, ende_richtung=0.0)
                    sitzt_ab = P_.hinsetzen(da_b + 2, SITZ_Z)
                    sichtbar_ab(figs[P_.cid], max(1, frei_bank - 2))
                    gesicht41.setze_gesicht41(P_.rig, frame=1, stimmung="neutral")
                    P_.blick(1, ("fest", (0.2, 0.0)))
                    P_.blick(s[10] - 6, G)
                    P_.reagiere(s[10] + 4, "freundlich", verzoegerung=6)
                    P_.backen(1, ENDE)
                    bpy.context.view_layer.update()
                    namen_p = {o.name for o in figs[P_.cid]["collection"].all_objects if o is not None}
                    sicht = []
                    for x in einst:
                        fr = [f for f in range(x.von + 2, x.bis, 6) if f >= frei_bank]
                        if fr:
                            a_ = leben44.sichtbar(scene, cam, lambda f, P_=P_: [P_.kopf_welt(bpy.context.evaluated_depsgraph_get())], fr, namen_p)
                            if a_ > 0:
                                sicht.append((x.nr, round(a_ * len(fr) / max(1, len(range(x.von + 2, x.bis, 6))), 2)))
                    hintergrund_log.append({"passant": P_.cid, "route": "Haustuer -> freie Bank, setzt sich (Ausweichplan)", "von": frei_bank,
                                            "bis": ENDE, "sitzt_ab": sitzt_ab, "sichtbar_nachgemessen": sicht,
                                            "ergebnis": "gesetzt" if sicht else "nicht sichtbar"})
                    if sicht:
                        elemente.append({"name": f"{P_.cid} (setzt sich auf die freie Bank)", "art": "Passant", "sichtbar": sicht})
                        gesetzt = True
        if not gesetzt:
            hintergrund_log.append({"passant": P_.cid, "ergebnis": "kein Auftritt"})
            sichtbar_ab(figs[P_.cid], ENDE + 5)
            P_.backen(1, ENDE)
    PA, PB = hintergrund
    zeit_log(t0, f"Hintergrund geplant ({len(elemente)} Elemente)")
    # Kamera mit Passanten erneut pruefen (Passanten duerfen kein Gesicht verdecken)
    planer._im_spiel = lambda d, f: (d.cid in HAUPT and not (d.cid == "gerda" and f < g_los)) or (
        d.cid in ("passant_a", "passant_b") and any(h_.get("passant") == d.cid and h_.get("von", 10 ** 6) <= f <= h_.get("bis", -1)
                                                    and h_.get("ergebnis") == "gesetzt" for h_ in hintergrund_log))
    planer.D = {d.cid: d for d in alle + hintergrund}
    pruefung44.korrigiere(planer, runden=2, log=korrektur_log)
    schnitte = [x.von for x in einst[1:]]
    lighting.apply(scene, LICHT, -5)
    mat3.toenen(LICHT)
    for ob in scene.objects:
        if ob.type == "LIGHT" and hasattr(ob.data, "use_shadow_jitter"):
            ob.data.use_shadow_jitter = False

    # ================================================================ Blick, Lidschlag, Gesichter, Gegenstaende
    sichtbare = alle + [P_ for P_ in hintergrund if any(h_.get("passant") == P_.cid and h_.get("ergebnis") == "gesetzt" for h_ in hintergrund_log)]
    for d in alle + hintergrund:
        keys_weg(d.rig, "blick_x")
        keys_weg(d.rig, "blick_y")
    motion43.blicke_backen(alle + hintergrund, scene, cam, 1, ENDE, schnitte=schnitte)
    for d in alle + hintergrund:
        motion43.blinzeln43(d, 1, ENDE)
    motion43.gesicht_backen(alle + hintergrund, scene, cam, 1, ENDE)
    for d in alle + hintergrund:
        motion43.brauen_weich(d.rig)
    requisiten = [torte, stock]
    requisit41.backen(requisiten, scene, 1, ENDE)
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
    zeit_log(t0, "Gesichter und Gegenstaende gebacken")

    # ---- Daten fuer Ton, Lippenpruefung, Vergleich
    (BASE / "ton").mkdir(parents=True, exist_ok=True)
    laeufe = [(ph["fs"], ph["fe"]) for d in alle for ph in d.lauf_phasen]
    def im_bild(d, f):
        """Schritt nur hoerbar, wenn die Figur in dem Bild zu sehen ist (in 4.4 laufen Figuren auch ausserhalb der
        Einstellung - ihre Schritte lagen sonst unter fremden Saetzen; gemessen: 'etwa' wurde zu 'etwas')."""
        scene.frame_set(f)
        mw = cam.matrix_world
        x_, y_ = d.pos_bei(f)
        pr = kamera42.projektion(Vector((x_, y_, GZ + 0.3)), mw.translation, mw.to_quaternion(), cam.data.lens)
        return pr is not None and -0.05 <= pr[0] <= 1.05 and pr[2] < 12.0
    schritte = [{"figur": d.cid, "t": round((z_["f1"] - 1) / 30.0, 3), "laufen": any(a0 <= z_["f1"] <= b0 for a0, b0 in laeufe)}
                for d in sichtbare for sd in "LR" for z_ in d.zuege[sd] if 1 <= z_["f1"] <= ENDE and im_bild(d, z_["f1"])]
    (BASE / "ton" / "schritte.json").write_text(json.dumps(sorted(schritte, key=lambda s_: s_["t"]), indent=1), encoding="utf-8")
    ist = {}
    for d in alle:
        fc = next(c for c in fcurves_of(d.rig) if c.data_path.endswith('["face"]["mund"]'))
        ist[d.cid] = ["linie"] + [gesicht41.MUND[int(round(fc.evaluate(f)))] for f in range(1, ENDE + 1)]
    (BASE / "mund_ist.json").write_text(json.dumps(ist, ensure_ascii=False), encoding="utf-8")
    namen = [x.name for x in einst]
    zeiten = {"ende": ENDE, "schnitte_bild": schnitte, "schnitte_s": [round((c - 1) / 30.0, 3) for c in schnitte],
              "einstellungen": [[x.name, x.von, x.bis, x.art, x.subjekte, x.quelle] for x in einst],
              "kamera": [{"nr": x.nr, "art": x.art, "az": x.wahl["az"], "el": x.wahl["el"], "H": round(x.wahl["H"], 3), "lens": x.wahl["lens"],
                          "punkte": x.wahl["punkte"]} for x in einst],
              "laeufe": {d.cid: [w for w in d.wege if w["art"] == "rennen"] for d in alle},
              "wege": {d.cid: d.wege for d in alle + hintergrund}, "uebergabe": kontakt, "abstellen": kontakt_ab,
              "gerda_los": g_los, "zeilen": [(s[n], e[n]) for n in sorted(Z)],
              "ereignisse": {d.cid: sorted(d.ereignisse) for d in alle + hintergrund}}
    (BASE / "zeiten.json").write_text(json.dumps(zeiten, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
    (V44 / "06_pruefung").mkdir(parents=True, exist_ok=True)
    (V44 / "06_pruefung" / "planung_log.json").write_text(json.dumps(plan_log, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
    (V44 / "06_pruefung" / "korrektur_log.json").write_text(json.dumps(korrektur_log, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
    (V44 / "06_pruefung" / "hintergrund_log.json").write_text(json.dumps(hintergrund_log, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
    (BASE / "szene").mkdir(exist_ok=True)
    blend = save_blend(BASE / "szene" / "SC_produktionstest_v44.blend")
    zeit_log(t0, f"gespeichert {blend.name}")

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
        from studio.v41 import hand41
        formen41 = hand41.HANDFORMEN
        hand41.HANDFORMEN = hand44.HANDFORMEN44
        try:
            pruefung41.pruefe_figuren41(rep, [d.rig for d in alle], SPECS)
        finally:
            hand41.HANDFORMEN = formen41
        pruefung41.pruefe_bewegung41(rep, scene, alle)
        pruefung41.pruefe_haende41(rep, scene, cam, alle, requisiten)
        pruefung41.pruefe_ueberdeckung41(rep, scene, cam, alle, list(Z.values()), F, schnitte)
        pruefe_bild(rep, scene, cam, alle)
        extra = {}
        extra["lauf_max"] = [pruefung42.pruefe_lauf(rep, scene, X, ph["fs"] - 4, ph["fe"] + 4) for ph in X.lauf_phasen]
        extra["beschriftung"] = pruefung42.pruefe_schrift(rep, scene)
        extra["schrift_im_bild"] = pruefung42.pruefe_schrift_im_bild(rep, scene, cam, 1, ENDE, schnitte, namen)
        def nach_ankunft(x):
            v = x.von
            if x.art == "mitfahrt":
                return v
            for c in x.subjekte:
                for ph in DS[c].gehen_phasen + DS[c].lauf_phasen:
                    if ph["fs"] <= x.von + 2 and x.von <= ph["fe"] <= x.bis:
                        v = max(v, ph["fe"] + 6)
            return v
        ganz = [(x.name, nach_ankunft(x), x.bis, [DS[c] for c in x.subjekte]) for x in einst
                if x.art in ("totale", "gruppe", "halbtotale", "mitfahrt") and nach_ankunft(x) < x.bis - 10]
        extra["auftritte"] = [{"einstellung": x.name, "von": x.von, "auftritt_bis": nach_ankunft(x)} for x in einst if nach_ankunft(x) > x.von]
        extra["rahmen"] = pruefung42.pruefe_rahmen(rep, scene, cam, ganz)
        extra["schnitte"] = pruefung42.pruefe_schnitte(rep, scene, cam, alle, schnitte)
        pruefung42.pruefe_kopfdrehung(rep, scene, alle)
        D = pruefung44.sammeln44(scene, cam, sichtbare, 1, ENDE)
        extra["stile"] = pruefung43.pruefe_stile(rep, D, alle)
        extra["zyklen"] = pruefung43.pruefe_zyklen(rep, D, sichtbare)
        extra["rucke"] = pruefung43.pruefe_rucke(rep, D, alle, schnitte)
        extra["kamerafahrt"] = pruefung43.pruefe_kamerafahrt(rep, D, schnitte, namen)
        extra["handgroesse"] = pruefung43.pruefe_handgroesse(rep, D, alle, schnitte)
        extra["proportion"] = pruefung43.pruefe_proportion43(rep, D, alle)
        extra["sitzen"] = pruefung43.pruefe_sitzen(rep, D, alle, [bank])
        extra["greifen"] = pruefung43.pruefe_greifen(rep, scene, momente)
        extra["abstand"] = pruefung43.pruefe_abstand(rep, D, sichtbare, TISCH, leben43.TISCH_RADIUS, TISCH_Z)
        extra["verdeckung43"] = pruefung43.pruefe_verdeckung(rep, scene, cam, [set(x.subjekte) for x in einst], sichtbare, schnitte, 1, ENDE, namen)
        planer._cache = {}
        extra["einstellungen44"] = pruefung44.pruefe_einstellungen(rep, planer)
        def versteckt(d, f):
            r_ = d.rig
            fc = next((c for c in fcurves_of(r_) if "studio_versteckt" in c.data_path), None)
            return fc is not None and fc.evaluate(f) > 0.5
        extra["kollision44"] = pruefung44.pruefe_kollision(rep, welt, sichtbare, 1, ENDE, versteckt)
        extra["blick44"] = pruefung44.pruefe_blick(rep, planer)
        extra["rennen44"] = pruefung44.pruefe_rennen(rep, alle)
        extra["hintergrund44"] = pruefung44.pruefe_hintergrund(rep, elemente)
        extra["korrekturen"] = korrektur_log
        (V44 / "06_pruefung" / "messungen_v44.json").write_text(json.dumps(extra, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
        bericht = qa_scene.write(rep, "produktionstest_v44")
        shutil.copyfile(bericht, V44 / "06_pruefung" / "szenenpruefung_v44.md")
        c = rep.counts()
        print(f"QA: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise")
        for it in rep.items:
            if it["status"] != "OK":
                print(f"  {it['status']:8} {it['pruefung']:18} {str(it['objekt']):14} {it['text']} (Bild {it.get('bild')})")
        blend = save_blend(BASE / "szene" / "SC_produktionstest_v44.blend")
    zeit_log(t0, "fertig")
    if a.bilder:
        for fr in [int(x) for x in a.bilder.split(",")]:
            render.render_still(scene, BASE / "probe" / f"probe_{fr:04d}.png", frame=fr)
        return
    if a.nur_szene:
        return
    render.render_frames(scene, BASE / "bilder", 1, ENDE)


if __name__ == "__main__":
    main()
