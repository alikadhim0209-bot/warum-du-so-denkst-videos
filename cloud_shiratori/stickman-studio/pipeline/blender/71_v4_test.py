"""71_v4_test.py - Produktionstest Version 4: Max ist spaet dran und rennt fast Oma Gerda um.

Vorher:   python pipeline/tools/v4_dialog_ton.py
Aufruf:   blender -b --factory-startup -P pipeline/blender/71_v4_test.py -- [--vorschau] [--nur-szene] [--bilder 40,120]
Danach:   python pipeline/tools/v4_mischung.py
          python pipeline/tools/v4_lippen_pruefung.py

Ablauf (gut 16 s, sieben Kameraeinstellungen): Gerda freut sich vor der Baeckerei auf ihre Brezel. Max rennt die
Strasse entlang, bremst gerade noch vor ihr, sie weicht erschrocken zurueck.
"Oh! Entschuldigung!" - "Junger Mann! Wohin denn so eilig?" - "Ich bin zu spaet zu meinem Vorstellungsgespraech!" -
Gerda wird weich, dreht sich zu ihm und reicht ihm ihre Brezel: "Dann nimm wenigstens eine Brezel mit." -
"Danke! Sie sind die Beste!" Max rennt weiter, Gerda lacht und schuettelt den Kopf.
Zeigt: Laufen mit Flugphase und Bremsen, Zurueckweichen, Umdrehen, Gesten mit Handformen, Uebergabe eines Requisits
von Hand zu Hand, bewegliche Brauen, weiche Ausdruckswechsel, Lidschlag mit Zwischenbildern, Lippen nach Lautstaerke.
Ergebnisse in charakterdesign_v4/05_animationstest/ und charakterdesign_v4/06_pruefung/.
"""
import argparse
import json
import math
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

from studio import camera, lighting, qa_scene, render, stage  # noqa: E402
from studio.bl_utils import fcurves_of, mesh_object, new_action, parent_to_bone, save_blend, set_interpolation, tube_data  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v2 import character2 as c2  # noqa: E402
from studio.v3 import mat3, strasse  # noqa: E402
from studio.v4 import figur4, gesicht4, mat4  # noqa: E402
from studio.v4 import motion4 as m4  # noqa: E402

V4 = ROOT / "charakterdesign_v4"
BASE = V4 / "05_animationstest"
SPECS = V4 / "03_figuren" / "specs"
LICHT = "tag_mittag"
GERDA_XY, GERDA_H, GERDA_H2 = (1.85, 1.45), -30.0, -50.0
MAX_START, MAX_ANKUNFT, MAX_H = (-4.4, 0.95), (1.0, 1.0), 55.0
AUSGANG = (6.8, 0.50)


def F(t):
    return round(t * 30) + 1


def wort(zeile, teil, sonst):
    return next((F(w["start"]) for w in zeile["woerter"] if teil in w["w"].lower()), sonst)


# --------------------------------------------------------------------------- Hilfen
def brezel(name, coll, ort, mat, hull, kontur, g=0.058):
    """Kleine Brezel als gezeichneter Schlauch (gleiche Form wie das Schild der Baeckerei)."""
    pts = [(math.sin(t) * (1.10 + 0.15 * math.cos(2 * t)), 0.75 * math.cos(t) - 0.25 * math.cos(2 * t))
           for t in (2 * math.pi * i / 40 for i in range(41))]
    arme = [[(-0.52, 0.32), (-0.18, -0.10), (0.18, -0.52), (0.50, -0.86)], [(0.52, 0.32), (0.18, -0.10), (-0.18, -0.52), (-0.50, -0.86)]]
    vs, fs = [], []
    for linie in [pts] + arme:
        v, f, _ = tube_data([(ort[0] + x * g, ort[1], ort[2] + y * g) for x, y in linie], 0.24 * g, sides=8)
        o = len(vs)
        vs += list(v)
        fs += [tuple(i + o for i in fc) for fc in f]
    ob = mesh_object(name, vs, fs, coll, mats=[mat])
    c2.kontur(ob, hull, kontur * 0.35, 0.2)
    return ob


def sichtbar(ob, keys):
    new_action(ob, f"ACT_sicht_{ob.name.lower()}")
    for fr, an in keys:
        ob.hide_render = ob.hide_viewport = not an
        ob.keyframe_insert("hide_render", frame=fr)
        ob.keyframe_insert("hide_viewport", frame=fr)
    set_interpolation(ob, "CONSTANT")


def keys_weg(rig, prop, fenster=None):
    """Schluesselbilder eines Gesichtswerts entfernen (alle oder nur in den Zeitfenstern [(a, b)])."""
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


def hand_genau(d, side, punkt, f, grenze=0.92):
    """Wie Darsteller.hand_zu, aber das Handgelenk liegt genau auf dem Punkt (solange der Arm reicht)."""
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


# --------------------------------------------------------------------------- Pruefungen
def pruefe_figuren4(rep, rigs):
    deps = bpy.context.evaluated_depsgraph_get()
    for rig in rigs:
        cid, spec = rig["studio_figur"], json.loads(rig["studio_spec"])
        ok = figur4.fingerprint(spec) == rig["studio_pruefwert"]
        lib = SPECS / f"{cid}.json"
        if lib.is_file() and figur4.fingerprint(json.loads(lib.read_text(encoding="utf-8"))) != rig["studio_pruefwert"]:
            ok = False
            rep.add("Figuren v4", "FEHLER", "weicht von der Figurenbibliothek (03_figuren/specs) ab", rig.name)
        teile = [o for o in bpy.data.objects if o.get("studio_figur") == cid]
        for merkmal, n, soll in (("augen", len(gesicht4.AUGEN), 1), ("pupillen", len(gesicht4.AUGEN), 1),
                                 ("brauen", 2 * len(gesicht4.BRAUEN), 2), ("mund", len(gesicht4.MUND), 1)):
            objs = [o for o in teile if o.get("v3_merkmal") == merkmal]
            sicht = [o for o in objs if not o.evaluated_get(deps).hide_render]
            if len(objs) != n or len(sicht) != soll:
                rep.add("Figuren v4", "FEHLER", f"Gesicht '{merkmal}': {len(objs)} Teile, {len(sicht)} sichtbar (soll {soll})", rig.name)
                ok = False
        haende = [o for o in teile if o.name.startswith(f"GEO_{cid}_hand_")]
        if len([o for o in haende if not o.evaluated_get(deps).hide_render]) != 2:
            rep.add("Figuren v4", "FEHLER", "nicht genau eine Handform je Hand sichtbar", rig.name)
            ok = False
        if ok:
            rep.ok("Figuren v4", f"{cid}: wie in der Figurenbibliothek, genau eine Form je Gesichtsmerkmal und je Hand")


def pruefe_bewegung4(rep, scene, darsteller):
    """Stehende Fuesse rutschen nicht und stehen auf dem Boden (Flugphasen beim Laufen sind geplant und ausgenommen),
    keine Ueberstreckung, keine Kopfrucke (weder grosse Drehung noch Einzelbild-Sprung), Kopf bleibt gleich gross."""
    for d in darsteller:
        rig, pb = d.rig, d.rig.pose.bones
        bein = pb["leg_upper.L"].length + pb["leg_lower.L"].length
        arm = pb["arm_upper.L"].length + pb["arm_lower.L"].length
        karte = bpy.data.objects[f"GEO_{d.cid}_kopf"]
        rutsch, kontakt, schwebt, ueber_b, ueber_a, ruck, groesse, flug = [], 0, [], [], [], [], [], 0
        boden0 = None
        prev, skala0, kopfpos = {}, None, []
        for f in range(scene.frame_start, scene.frame_end + 1):
            scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            re = rig.evaluated_get(deps)
            mw = re.matrix_world
            cur = {"kopf": (mw @ re.pose.bones["head"].matrix).to_quaternion()}
            kopfpos.append(mw @ re.pose.bones["head"].tail)
            stehen = 0
            for side in "LR":
                cur[side] = mw @ re.pose.bones[f"foot.{side}"].head
                steht = d._zug_bei(side, f) is None and d._zug_bei(side, f - 1) is None
                if steht:
                    stehen += 1
                    boden0 = boden0 if boden0 is not None else cur[side].z
                    if side in prev:
                        kontakt += 1
                        if (cur[side].xy - prev[side].xy).length > 0.004:
                            rutsch.append(f)
                    if abs(cur[side].z - boden0) > 0.012:
                        schwebt.append(f)
                if (mw @ re.pose.bones[f"ik_foot.{side}"].head - mw @ re.pose.bones[f"leg_upper.{side}"].head).length > bein * 1.03:
                    ueber_b.append(f)
                if (mw @ re.pose.bones[f"ik_hand.{side}"].head - mw @ re.pose.bones[f"arm_upper.{side}"].head).length > arm * 1.03:
                    ueber_a.append(f)
            flug += bool(d._zug_bei("L", f) and d._zug_bei("R", f))
            if "kopf" in prev and math.degrees(prev["kopf"].rotation_difference(cur["kopf"]).angle) > 50:
                ruck.append(f)
            sk = karte.evaluated_get(deps).matrix_world.to_scale()
            skala0 = skala0 if skala0 is not None else sk.copy()
            if abs(sk.x / skala0.x - 1) > 0.01 or abs(sk.z / skala0.z - 1) > 0.01:
                groesse.append(f)
            prev = cur
        # Einzelbild-Sprung: der Kopf bewegt sich in einem Bild deutlich, davor und danach kaum (sieht aus wie ein Bildsprung)
        dk = [0.0] + [(kopfpos[i] - kopfpos[i - 1]).length for i in range(1, len(kopfpos))]
        sprung = [scene.frame_start + i for i in range(1, len(dk) - 1) if dk[i] > 0.006 and dk[i] > 3 * max(dk[i - 1], dk[i + 1], 0.001)]
        probleme = False
        for lst, text in ((sprung, "Kopf springt in einem einzelnen Bild (Ruck)"), (rutsch if len(rutsch) > 0.02 * max(1, kontakt) else [], f"Fuss rutscht ({len(rutsch)} von {kontakt} Standbildern)"),
                          (schwebt, "stehender Fuss nicht auf dem Boden"), (ueber_b, "Bein ueberstreckt (mehr als 3 %)"),
                          (ueber_a, "Arm ueberstreckt (mehr als 3 %)"), (ruck, "Kopf dreht mehr als 50 Grad in einem Bild"),
                          (groesse, "Kopfgroesse aendert sich")):
            if lst:
                rep.add("Bewegung v4", "WARNUNG", f"{text}: {len(lst)} Bild(er)", rig.name, lst[0])
                probleme = True
        if not probleme:
            rep.ok("Bewegung v4", f"{d.cid}: {kontakt} Standbilder ohne Rutschen und auf dem Boden, {flug} geplante Flugbilder "
                                  f"beim Laufen, keine Ueberstreckung, keine Rucke oder Einzelbild-Spruenge, Kopfgroesse konstant")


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
    ap.add_argument("--vorschau", action="store_true")
    ap.add_argument("--nur-szene", action="store_true")
    ap.add_argument("--bereich", default=None, help="nur diese Bilder neu rendern, z. B. 200-280")
    ap.add_argument("--bilder", default=None)
    ap.add_argument("--nur-geaenderte-muender", action="store_true",
                    help="nur die Bilder neu rendern, in denen sich ein Mundbild gegenueber mund_ist.json geaendert hat")
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    dialog = json.loads((BASE / "ton" / "dialog.json").read_text(encoding="utf-8"))
    mundton = json.loads((BASE / "ton" / "mund.json").read_text(encoding="utf-8"))
    Z = dialog["zeilen"]
    ENDE = F(dialog["dauer_s"]) - 1

    scene, cam = stage.new_stage("SC_charaktertest_v4", LICHT, "vorschau" if a.vorschau else "final", boden_material="MAT_welt_sand")
    scene.frame_start, scene.frame_end = 1, ENDE
    # wie im Test v3: kein Bildschirm-Raytracing, mehr Schattenstrahlen (gegen Flackern); nur in dieser Testszene
    scene.eevee.use_raytracing = False
    scene.eevee.shadow_ray_count, scene.eevee.shadow_step_count = 4, 16
    strasse.strasse(scene)
    mat3.toenen(LICHT)
    gz = strasse.GEHWEG_Z
    figs = {}
    for cid, ort, h in (("gerda", GERDA_XY, GERDA_H), ("max", MAX_START, 90.0)):
        fig = figur4.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"])
        fig["rig"].location, fig["rig"].rotation_euler = (ort[0], ort[1], gz), (0.0, 0.0, math.radians(h))
        new_action(fig["rig"], f"ACT_test_{cid}")
        fig["rig"]["studio_rolle"] = "neben"     # Nahaufnahmen zeigen bewusst nur eine Figur; Bildaufbau wird eigens geprueft
        figs[cid] = fig
    figur4.zur_kamera(cam)
    bpy.context.view_layer.update()
    G = m4.Darsteller4(figs["gerda"], seed=4, lebendig=0.85)
    X = m4.Darsteller4(figs["max"], seed=9, lebendig=1.2)
    ger, mx = G.rig, X.rig
    SG, SX = G.S, X.S

    (s1, e1), (s2, e2), (s3, e3), (s4, e4), (s5, e5) = [(F(z["start"]), F(z["ende"])) for z in Z]
    w_spaet = wort(Z[2], "spät", s3 + 9)
    w_vorst = wort(Z[2], "vorstell", s3 + 23)
    w_brezel = wort(Z[3], "brezel", s4 + 29)
    w_beste = wort(Z[4], "beste", s5 + 27)

    # ---- Brezel: in Gerdas linker Hand (vor dem Faeustling); Max' Brezel wird erst bei der Uebergabe angehaengt
    hull = bpy.data.materials["MAT_huelle4_141018"]
    brezel_mat = bpy.data.materials.get("MAT_f4_c27a3a") or mat4.flach_schattiert("MAT_f4_c27a3a", "#C27A3A")
    wr = figs["gerda"]["masse"]["handgelenk"]
    ort = ger.matrix_world @ Vector((wr[0] + 0.005, wr[1] - 0.040, wr[2] - 0.050))
    br_g = brezel("ACC_gerda_brezel", bpy.data.collections["COL_objekte"], ort, brezel_mat, hull, SG["kontur"])
    parent_to_bone(br_g, ger, "hand.L")
    br_m = brezel("ACC_max_brezel", bpy.data.collections["COL_objekte"], ort, brezel_mat, hull, SG["kontur"])
    for ob, cid in ((br_g, "gerda"), (br_m, "max")):
        ob["studio_requisit_von"] = cid

    # ================================================================ Gerda
    G.kopf = m4.Kurve((14, 6, 4))                                       # schaut auf ihre Brezel
    figur4.setze_gesicht(ger, frame=1, stimmung="freundlich")
    G.blick(1, ("fest", (0.35, -0.8)))
    G.hand["L"] = m4.Kurve(G.hand_lokal("L", (0.12, -0.22, G.M["schulter"][2] - 0.12)))
    G.hand["L"].setze(16, G.hand_lokal("L", (0.12, -0.25, G.M["schulter"][2] - 0.05)), 12, "weich")   # hebt sie ein wenig
    G.ausdruck(20, "gluecklich", nicken=0.5)
    G.kopf.setze(18, (8, 4, 8), 12, "weich")

    probe = m4.Darsteller4(figs["max"], seed=9)
    dauer_lauf = probe.laufen(0, MAX_ANKUNFT, ende_richtung=MAX_H)
    ankunft = s1 - 3
    G.hand["L"].setze(ankunft - 18, G.hand_lokal("L", (0.14, -0.18, G.M["schulter"][2] - 0.20)), 8, "weich")
    G.kopf.bewege(ankunft - 16, (0, -20, 0), 6, "schwung4")             # hoert die Schritte, dreht den Kopf
    G.blick(ankunft - 16, X)
    G.ausdruck(ankunft - 14, "ueberrascht")
    G.ausdruck(ankunft - 3, "geschockt", stark=True, nicken=0.8)
    G.schritt(ankunft - 5, (0.12, 0.07), dauer=8)                       # weicht zurueck
    G.stoss(ankunft - 3, "rumpf", (-8, 0, 0), 14, "nachschwingen")
    G.stoss(ankunft - 3, "hand.L", (0.0, 0.05, 0.0), 10, "nachschwingen")
    G.hand["R"].setze(ankunft - 3, tuple(0.7 * v for v in G.handpose("R", "abwehr")), 5, "schwung4")
    G.ausdruck(s1 + 12, "streng", mund="linie", brauen_hoch=-0.3, brauen_kipp=0.6)
    G.hand["R"].setze(s1 + 14, (0, 0, 0), 12, "weich")
    # "Junger Mann! Wohin denn so eilig?" - Stock drohend hoch, vorgebeugt
    G.ausdruck(s2 - 2, "streng", mund="linie", brauen_hoch=-0.4, brauen_kipp=0.75)
    # Stock seitlich neben dem Kopf in der Luft schuetteln (vor dem Gesicht wuerde er es verdecken)
    G.hand["R"].setze(s2 - 4, G.hand_lokal("R", (0.31, -0.05, G.M["schulter"][2] + 0.07)), 6, "schwung4")
    for i, fr in enumerate(range(s2 + 2, e2 - 2, 6)):
        G.stoss(fr, "hand.R", (0.02 if i % 2 else -0.02, 0.03, 0.0), 6, "beule")
    G.rumpf.setze(s2, (7, -8, 0), 8, "schwung4").setze(e2 + 6, (1, 0, 0), 10, "weich")
    G.kopf.setze(s2, (6, -16, 8), 6, "schwung4")
    for w in Z[1]["woerter"]:
        if len(w["w"]) > 3:
            G.akzent(F(w["start"]) + 1, 0.9)
    G.hand["R"].setze(e2 + 8, (0, 0, 0), 10, "weich")
    # hoert skeptisch zu, ueberlegt, wird weich
    G.ausdruck(s3 + 8, "skeptisch")
    G.kopf.setze(s3 + 8, (2, -14, -10), 10, "weich")
    G.ausdruck(e3 + 4, "nachdenklich", brauen_hoch=0.2)
    G.blick(e3 + 4, ("fest", (0.5, 0.6)))
    G.kopf.setze(e3 + 4, (-6, -6, 6), 12, "weich")
    G.ausdruck(s4 - 6, "freundlich", brauen_hoch=0.3, brauen_kipp=-0.2)
    G.blick(s4 - 4, X)
    G.kopf.setze(s4 - 4, (4, -6, 6), 10, "weich")
    G.umdrehen(s4 - 2, GERDA_H2, dauer=12)                             # dreht sich zu ihm
    G.ausdruck(w_brezel + 2, "gluecklich", nicken=0.6)
    for w in Z[3]["woerter"]:
        if len(w["w"]) > 4:
            G.akzent(F(w["start"]) + 1, 0.7)

    # ================================================================ Max
    lauf = X.laufen(ankunft - dauer_lauf, MAX_ANKUNFT, ende_richtung=MAX_H)
    X.kopf = m4.Kurve((4, 6, 0))
    X.brauen = m4.Kurve((0.35, -0.4))
    figur4.setze_gesicht(mx, frame=1, augen="punkt", brauen="besorgt", mund="oval")
    for i, fr in enumerate(range(8, lauf - 8, 5)):                    # keucht beim Rennen
        figur4.setze_gesicht(mx, frame=fr, mund=("oval", "o_klein")[i % 2])
    X.blick(1, ("fest", (0.85, 0.05)))
    X.blick(lauf - 16, G)
    X.ausdruck(lauf - 5, "geschockt", stark=True, nicken=1.0)
    X.stoss(lauf - 3, "rumpf", (-10, 0, 0), 14, "nachschwingen")
    # "Oh! Entschuldigung!" - beide Haende flach und entschuldigend hoch, verlegener Blick
    for side in "LR":
        X.hand[side].setze(s1 - 2, X.hand_lokal(side, (0.27, -0.14, X.M["schulter"][2] + 0.06)), 6, "schwung4")
        X.handform(s1, side, "flach")
        X.hand[side].setze(e1 + 4, (0, 0, 0), 10, "weich")
        X.handform(e1 + 8, side, "rund")
    X.ausdruck(s1 + 6, "verlegen", brauen_hoch=0.5, brauen_kipp=-0.5)
    X.blick(s1 + 8, ("fest", (0.45, -0.45)))
    X.blick(e1 - 6, G)
    X.kopf.setze(s1, (8, 4, -8), 6, "schwung4").setze(e1 + 4, (2, 10, 4), 10, "weich")
    X.rumpf.setze(s1, (8, 0, 0), 6, "schwung4").setze(e1 + 4, (2, 0, 0), 10, "weich")
    # Gerda schimpft: Max zieht den Kopf ein
    X.ausdruck(s2 + 6, "aengstlich", brauen_hoch=0.3, brauen_kipp=-0.6)
    X.kopf.setze(s2 + 6, (10, 6, 6), 10, "weich")
    X.huefte.setze(s2 + 6, (0, -0.02, 0), 10, "weich").setze(e2, (0, 0, 0), 10, "weich")
    # "Ich bin zu spaet ...": Haende an den Kopf, dann zeigt er, wohin er muss
    X.ausdruck(s3, "aengstlich", stark=True, brauen_hoch=0.6, brauen_kipp=-0.5)
    for side in "LR":
        X.hand[side].setze(s3 - 4, X.hand_lokal(side, (SX["R"] * SX["kopf_sx"] + 0.07, 0.0, X.M["C"][2] - 0.10)), 7, "weich")
        X.handform(s3 - 2, side, "offen")
    for i, fr in enumerate(range(w_spaet - 2, w_spaet + 14, 4)):
        X.kopf.setze(fr, (4, 16 if i % 2 == 0 else -6, 0), 4, "weich")
    ziel_zeigen = (6.0, 0.9, gz + 1.0)
    X.hand["L"].setze(w_vorst - 4, X.hand_zu("L", ziel_zeigen, w_vorst, reich=0.84), 6, "schwung4")
    X.handform(w_vorst - 2, "L", "zeigen")
    X.hand["R"].setze(w_vorst - 4, (0, 0, 0), 8, "weich")
    X.handform(w_vorst, "R", "rund")
    X.kopf.setze(w_vorst - 2, (0, 24, 4), 6, "schwung4")
    X.blick(w_vorst - 4, ziel_zeigen)
    X.blick(e3 + 2, G)
    X.hand["L"].setze(e3 + 6, (0, 0, 0), 10, "weich")
    X.handform(e3 + 10, "L", "rund")
    X.kopf.setze(e3 + 4, (4, 8, 4), 10, "weich")
    X.ausdruck(w_brezel + 4, "ueberrascht", stark=True)

    # ================================================================ Uebergabe der Brezel (Gerda links -> Max links)
    uebergabe = min(w_brezel + 20, e4 - 2)
    rG, rM = 0.94 * SG["arm"], 0.94 * SX["arm"]
    gp = Vector(G.pos_bei(uebergabe))
    xp = Vector(X.pos_bei(w_brezel - 6))
    richt = (xp - gp).normalized()
    shG = schulter_bei(G, "L", gp, G.dreh.bei(uebergabe)[0])
    stand, P = None, None
    for i in range(46):
        D = 0.95 - 0.01 * i
        xy = gp + richt * D
        shM = schulter_bei(X, "L", xy, X.dreh.bei(uebergabe)[0])
        P = shG + (shM - shG) * (rG / (rG + rM))
        P.z = shG.z + 0.02
        stand = xy
        if (P - shG).length <= rG and (P - shM).length <= rM:
            break
    vor = (stand.x - xp.x, stand.y - xp.y)
    # zwei kurze Schritte statt eines grossen (ein Schritt von 0,5 m wuerde die Beine ueberstrecken)
    X.schritt(w_brezel - 8, (vor[0] / 2, vor[1] / 2), dauer=7)
    X.schritt(w_brezel + 1, (vor[0] / 2, vor[1] / 2), dauer=7)
    shM = schulter_bei(X, "L", stand, X.dreh.bei(uebergabe)[0])
    quer = (shM - shG).normalized()
    hand_g, reich_g = hand_genau(G, "L", P - quer * 0.02, uebergabe, grenze=0.95)
    hand_m, reich_m = hand_genau(X, "L", P + quer * 0.035 + Vector((0, 0, -0.01)), uebergabe, grenze=0.95)
    print("UEBERGABE", {"bild": uebergabe, "abstand_m": round((stand - gp).length, 3), "schritt_m": round(math.hypot(*vor), 3),
                        "reich_gerda": round(reich_g, 2), "reich_max": round(reich_m, 2)})
    G.hand["L"].setze(w_brezel - 8, hand_g, 10, "schwung4")
    G.handform(uebergabe + 1, "L", "offen")
    G.hand["L"].setze(uebergabe + 3, (0, 0, 0), 14, "weich")
    G.handform(uebergabe + 14, "L", "rund")
    X.hand["L"].setze(uebergabe - 10, hand_m, 10, "schwung4")
    X.handform(uebergabe - 8, "L", "offen")
    X.handform(uebergabe, "L", "faust")
    X.hand["L"].setze(uebergabe + 3, X.hand_lokal("L", (0.14, -0.20, X.M["schulter"][2] - 0.02)), 10, "weich")
    X.ausdruck(uebergabe + 2, "gluecklich", nicken=0.8)
    X.schritt(uebergabe + 6, (-vor[0] * 0.4, -vor[1] * 0.4), dauer=7)
    X.schritt(uebergabe + 15, (-vor[0] * 0.4, -vor[1] * 0.4), dauer=7)

    # ---- "Danke! Sie sind die Beste!" - strahlt, winkt mit rechts, rennt los
    X.ausdruck(s5, "lachend", brauen_hoch=0.6)
    X.hand["R"].setze(s5 + 2, X.hand_lokal("R", (0.50, -0.08, X.M["schulter"][2] + 0.20)), 8, "schwung4")
    X.handform(s5 + 2, "R", "offen")
    for i, fr in enumerate(range(s5 + 10, e5, 5)):
        X.stoss(fr, "hand.R", (0.04 if i % 2 == 0 else -0.04, 0, 0), 5, "beule")
    X.akzent(w_beste, 1.0)
    X.stoss(w_beste, "huefte", (0, -0.025, 0), 8, "beule")
    weg = e5 + 6
    for side in "LR":
        X.hand[side].setze(weg - 2, (0, 0, 0), 6, "weich")
    X.laufen(weg, AUSGANG, ende_richtung=90.0)
    X.ausdruck(weg, "gluecklich")
    X.blick(weg, ("fest", (0.9, 0.0)))
    a0, b0 = Vector(X.pos_bei(weg)), Vector(AUSGANG)
    u = (b0 - a0).normalized()
    rel = Vector(G.pos_bei(weg)) - a0
    print("AUSGANG Abstand zu Gerda", round(abs(rel.x * u.y - rel.y * u.x), 3), "m")

    # ---- Gerda: lacht ihm nach und schuettelt den Kopf
    G.ausdruck(w_beste, "lachend", brauen_hoch=0.4)
    G.blick(weg + 4, X)
    for i, fr in enumerate(range(weg + 6, weg + 46, 8)):
        G.kopf.setze(fr, (-6, -10 + (18 if i % 2 == 0 else -2), -6), 7, "weich")
    G.hand["L"].setze(weg + 30, G.handpose("L", "huefte"), 12, "weich")
    G.ausdruck(weg + 50, "frech")

    # ---- Mund: in den eigenen Zeilen nur die Mundspur aus dem Ton, danach gewollte Ausdruecke
    for d, sp in ((X, "max"), (G, "gerda")):
        fenster = [(F(z["start"]) - 2, F(z["ende"]) + 2) for z in Z if z["sprecher"] == sp]
        keys_weg(d.rig, "mund", fenster)
        spur = [e for e in mundton["mund"][sp] if any(a0 <= e["bild"] <= b0 for a0, b0 in fenster)]
        if sp == "gerda":                  # beim Schimpfen ist der Mund zwischen den Woertern gerade, nicht laechelnd
            a2, b2 = F(Z[1]["start"]) - 2, F(Z[1]["ende"]) + 2
            spur = [dict(e, mund="linie") if a2 <= e["bild"] <= b2 and e["mund"] == "laecheln" else e for e in spur]
        d.mund_spur(spur)
    figur4.setze_gesicht(mx, frame=e1 + 3, mund="wellig")
    figur4.setze_gesicht(mx, frame=e3 + 3, mund="wellig")
    figur4.setze_gesicht(mx, frame=e5 + 3, mund="grinsen")
    figur4.setze_gesicht(ger, frame=e2 + 3, mund="linie")
    figur4.setze_gesicht(ger, frame=e4 + 3, mund="laecheln")
    for d in (X, G):
        d.backen(1, ENDE)
    sichtbar(br_g, [(1, True), (uebergabe, False)])
    sichtbar(br_m, [(1, False), (uebergabe, True)])

    # ================================================================ Kamera (sieben Einstellungen)
    k1 = 37
    c1, c2_, c3, c4, c5 = lauf - 8, s2 - 3, s3 - 3, s4 - 8, uebergabe + 8

    def zweier(f, az, rand=0.10):
        """Ziel und sichtbare Hoehe, damit beide Koepfe mit Rand ins Hochformat passen."""
        r = (math.cos(math.radians(az)), math.sin(math.radians(az)))
        ps = [(d.pos_bei(f), d.S["R"] * d.S["kopf_sx"] * 1.1) for d in (X, G)]
        s_ = [p[0] * r[0] + p[1] * r[1] for p, _ in ps]
        breite = max(s + hw for s, (_, hw) in zip(s_, ps)) - min(s - hw for s, (_, hw) in zip(s_, ps)) + 2 * rand
        mx_, my_ = (ps[0][0][0] + ps[1][0][0]) / 2, (ps[0][0][1] + ps[1][0][1]) / 2
        return (mx_, my_), max(2.2, breite * 16 / 9)

    zf0, hf0 = zweier(c4, 20)
    zf1, hf1 = zweier(uebergabe - 6, 20)
    print("UEBERGABE-EINSTELLUNG", {"anfang": (round(zf0[0], 2), round(zf0[1], 2), round(hf0, 2)), "uebergabe": (round(zf1[0], 2), round(zf1[1], 2), round(hf1, 2))})
    gk = G.pos_bei(c2_)
    schuesse = [(1, (1.80, 1.45, gz + 0.72), 1.65, -14, 4, 45), (k1 - 1, (1.82, 1.45, gz + 0.74), 1.50, -12, 4, 45)]
    for fr in list(range(k1, c1 - 1, 6)) + [c1 - 1]:                  # mitfahren, waehrend Max rennt
        x, y = X.pos_bei(fr)
        schuesse.append((fr, (x + 0.30, y, gz + 0.85), 2.2, 35, 6, 35))
    schuesse += [
        (c1, (1.42, 1.25, gz + 0.80), 2.75, -10, 5, 32), (c2_ - 1, (1.45, 1.26, gz + 0.82), 2.55, -8, 5, 32),
        (c2_, (gk[0] - 0.04, gk[1] - 0.03, gz + 0.90), 1.42, -22, 3, 55), (c3 - 1, (gk[0] - 0.04, gk[1] - 0.03, gz + 0.91), 1.34, -20, 3, 55),
        (c3, (1.02, 0.98, gz + 1.08), 1.50, 24, 3, 50), (c4 - 1, (1.03, 0.98, gz + 1.09), 1.42, 22, 3, 50),
        (c4, (zf0[0], zf0[1], gz + 0.84), hf0, 20, 8, 35), (uebergabe - 6, (zf1[0], zf1[1], gz + 0.80), hf1, 20, 8, 35),
        (c5 - 1, (zf1[0], zf1[1], gz + 0.80), hf1 * 1.02, 19, 8, 35),
        (c5, (1.50, 1.20, gz + 0.92), 3.0, -4, 5, 32), (weg + 6, (1.52, 1.21, gz + 0.92), 2.95, -4, 5, 32),
        (ENDE, (1.97, 1.50, gz + 0.85), 2.05, -8, 5, 35)]
    for fr, ziel, hoehe, richtung, elev, lens in schuesse:
        camera.set_shot(cam, ziel, hoehe, richtung, elev, 0.0, lens, frame=fr)
    camera.smooth(cam)
    schnitte = (k1, c1, c2_, c3, c4, c5)
    for c in schnitte:
        camera.hard_cut(cam, c)
    lighting.apply(scene, LICHT, -5)
    mat3.toenen(LICHT)
    for ob in scene.objects:
        if ob.type == "LIGHT" and hasattr(ob.data, "use_shadow_jitter"):
            ob.data.use_shadow_jitter = False

    # ================================================================ Blick, Lidschlag, Gesicht-Sichtbarkeit
    for d in (X, G):                       # Blickwerte der Stimmungen weg: der Blick folgt nur den Blickzielen
        keys_weg(d.rig, "blick_x")
        keys_weg(d.rig, "blick_y")
    m4.blicke_backen([X, G], scene, cam, 1, ENDE, schnitte=schnitte)
    for d in (X, G):
        m4.blinzeln4(d, 1, ENDE)
    m4.gesicht_backen([X, G], scene, cam, 1, ENDE)
    for d in (X, G):
        m4.brauen_weich(d.rig)
    print("GESICHT-WECHSEL", {d.cid: d.gesicht_wechsel for d in (X, G)})

    # ---- Brezel nahtlos uebergeben: Max' Brezel uebernimmt genau die Lage von Gerdas Brezel im Uebergabebild
    scene.frame_set(uebergabe)
    deps = bpy.context.evaluated_depsgraph_get()
    W = br_g.evaluated_get(deps).matrix_world.copy()
    re = mx.evaluated_get(deps)
    bone = mx.data.bones["hand.L"]
    eltern = re.matrix_world @ re.pose.bones["hand.L"].matrix @ Matrix.Translation((0, bone.length, 0))
    br_m.parent, br_m.parent_type, br_m.parent_bone = mx, "BONE", "hand.L"
    br_m.matrix_parent_inverse = eltern.inverted() @ W
    br_m.matrix_basis = Matrix.Identity(4)
    bpy.context.view_layer.update()
    scene.frame_set(uebergabe)
    deps = bpy.context.evaluated_depsgraph_get()
    sprung = (br_m.evaluated_get(deps).matrix_world.translation - W.translation).length
    print("UEBERGABE Sprung der Brezel", round(sprung * 1000, 1), "mm")

    # ---- Daten fuer Ton und Lippenpruefung
    (BASE / "ton").mkdir(parents=True, exist_ok=True)
    laeufe = [(ph["fs"], ph["fe"]) for d in (X, G) for ph in d.lauf_phasen]
    schritte = [{"figur": d.cid, "t": round((z["f1"] - 1) / 30.0, 3), "laufen": any(a0 <= z["f1"] <= b0 for a0, b0 in laeufe)}
                for d in (X, G) for side in "LR" for z in d.zuege[side] if 1 <= z["f1"] <= ENDE]
    (BASE / "ton" / "schritte.json").write_text(json.dumps(sorted(schritte, key=lambda s: s["t"]), indent=1), encoding="utf-8")
    ist = {}
    for d, sp in ((X, "max"), (G, "gerda")):
        fc = next(c for c in fcurves_of(d.rig) if c.data_path.endswith('["face"]["mund"]'))
        ist[sp] = ["linie"] + [gesicht4.MUND[int(round(fc.evaluate(f)))] for f in range(1, ENDE + 1)]
    alt = json.loads((BASE / "mund_ist.json").read_text(encoding="utf-8")) if (BASE / "mund_ist.json").is_file() else None
    geaendert = sorted({f for sp in ist for f in range(1, ENDE + 1) if alt is None or alt[sp][f] != ist[sp][f]})
    (BASE / "mund_ist.json").write_text(json.dumps(ist, ensure_ascii=False), encoding="utf-8")
    (BASE / "zeiten.json").write_text(json.dumps({"ende": ENDE, "schnitte_bild": list(schnitte),
                                                  "schnitte_s": [round((c - 1) / 30.0, 3) for c in schnitte],
                                                  "ankunft": lauf, "uebergabe": uebergabe, "weg": weg,
                                                  "zeilen": [(s1, e1), (s2, e2), (s3, e3), (s4, e4), (s5, e5)]}, indent=1),
                                      encoding="utf-8")

    # Geplante Flugphasen beim Laufen (beide Fuesse in der Luft) fuer die allgemeine Bodenpruefung kennzeichnen
    for d in (X, G):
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
    (BASE / "szene").mkdir(exist_ok=True)
    blend = save_blend(BASE / "szene" / "SC_charaktertest_v4.blend")
    rep = qa_scene.Report(scene, "S3_animation")
    for key in ("technik", "namen", "boden", "schatten", "kamera", "material"):
        qa_scene.CHECKS[key](rep)
    pruefe_figuren4(rep, [mx, ger])
    pruefe_bewegung4(rep, scene, [X, G])
    pruefe_bild(rep, scene, cam, [X, G])
    bericht = qa_scene.write(rep, "charaktertest_v4")
    (V4 / "06_pruefung").mkdir(exist_ok=True)
    shutil.copyfile(bericht, V4 / "06_pruefung" / "szenenpruefung_v4.md")          # kurzer Name: Windows-Pfadlaenge
    c = rep.counts()
    print(f"QA: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise -> {Path(bericht).name}")
    for it in rep.items:
        if it["status"] != "OK":
            print(f"  {it['status']:8} {it['pruefung']:12} {str(it['objekt']):22} {it['text']} (Bild {it.get('bild')})")
    print("ZEITEN", {"ende": ENDE, "schnitte": list(schnitte), "ankunft": lauf, "uebergabe": uebergabe, "weg": weg,
                     "zeilen": [(s1, e1), (s2, e2), (s3, e3), (s4, e4), (s5, e5)]})
    if a.bilder:
        for fr in [int(x) for x in a.bilder.split(",")]:
            render.render_still(scene, BASE / "probe" / f"probe_{fr:04d}.png", frame=fr)
        return
    if a.bereich:
        b0, b1 = (int(x) for x in a.bereich.split("-"))
        for fr in range(b0, b1 + 1):
            render.render_still(scene, BASE / "bilder" / f"bild_{fr:04d}.png", frame=fr)
        return
    if a.nur_geaenderte_muender:
        print("MUND GEAENDERT in", len(geaendert), "Bildern:", geaendert)
        for fr in geaendert:
            render.render_still(scene, BASE / "bilder" / f"bild_{fr:04d}.png", frame=fr)
        return
    if a.nur_szene:
        return
    render.render_frames(scene, BASE / "bilder", 1, ENDE)
    print("BILDER FERTIG", blend)


if __name__ == "__main__":
    main()
