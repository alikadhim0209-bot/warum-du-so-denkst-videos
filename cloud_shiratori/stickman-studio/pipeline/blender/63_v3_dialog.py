"""63_v3_dialog.py - Animationstest des Charakterdesigns v3: zwei Figuren in einer Strassenszene.

Vorher einmal den Ton erzeugen:   python pipeline/tools/v3_dialog_ton.py
Aufruf:
    blender -b --factory-startup -P pipeline/blender/63_v3_dialog.py -- [--vorschau] [--nur-szene] [--bilder 40,120,200]
Danach Ton mischen und Video bauen:   python pipeline/tools/v3_mischung.py

Inhalt (13 s): Jonas kommt eilig die Strasse entlang, sucht, laeuft dabei an der Baeckerei vorbei und fragt Lea, die
mit einem Kaffee vor dem Cafe steht, wo die Baeckerei ist. Lea zeigt trocken hinter ihn. Er dreht sich um, sieht das
riesige Schild, erschrickt, dreht sich verlegen zurueck: "Oh, danke." Lea: "Gern geschehen." Sie lacht, er geht los.
Zeigt: Gehen mit festen Fuessen, Anlauf und Ankunft, Umdrehen mit Kopf voraus, Blickkontakt, Gewichtsverlagerung,
Gesten, Reaktionen, Lippenbewegung, bewegte Kamera mit Schnitten, Schatten auf dem Boden.
"""
import argparse
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

from studio import camera, lighting, motion, qa_scene, render, stage  # noqa: E402
from studio.bl_utils import new_action, save_blend  # noqa: E402
from studio.config import ROOT, rel  # noqa: E402
from studio.v3 import figur3, gesicht3, mat3, strasse  # noqa: E402
from studio.v3 import motion3 as m3  # noqa: E402

BASE = ROOT / "productions" / "_charaktertest_v3"
LIB = ROOT / "library" / "characters_v3" / "specs"


def F(t):
    return round(t * 30) + 1


def wort(zeile, teil, sonst):
    return next((F(w["start"]) for w in zeile["woerter"] if teil in w["w"].lower()), sonst)


# --------------------------------------------------------------------------- Pruefungen fuer v3-Figuren
def pruefe_figuren3(rep, rigs):
    deps = bpy.context.evaluated_depsgraph_get()
    for rig in rigs:
        cid, spec = rig["studio_figur"], json.loads(rig["studio_spec"])
        ok = True
        if figur3.fingerprint(spec) != rig["studio_pruefwert"]:
            rep.add("Figuren v3", "FEHLER", "Figurbeschreibung nach dem Bau veraendert", rig.name)
            ok = False
        lib = LIB / f"{cid}.json"
        if lib.is_file() and figur3.fingerprint(json.loads(lib.read_text(encoding="utf-8"))) != rig["studio_pruefwert"]:
            rep.add("Figuren v3", "FEHLER", "weicht von der Bibliothek ab", rig.name)
            ok = False
        teile = [o for o in bpy.data.objects if o.get("studio_figur") == cid]
        for merkmal, liste in (("augen", gesicht3.AUGEN), ("pupillen", gesicht3.AUGEN), ("brauen", gesicht3.BRAUEN), ("mund", gesicht3.MUND)):
            objs = [o for o in teile if o.get("v3_merkmal") == merkmal]
            sichtbar = [o for o in objs if not o.evaluated_get(deps).hide_render]
            if len(objs) != len(liste) or len(sichtbar) != 1:
                rep.add("Figuren v3", "FEHLER", f"Gesicht '{merkmal}': {len(objs)} Varianten, {len(sichtbar)} sichtbar", rig.name)
                ok = False
        if ok:
            rep.ok("Figuren v3", f"{cid}: Beschreibung wie in der Bibliothek, Gesicht vollstaendig (genau eine Form je Merkmal)")


def pruefe_bewegung3(rep, scene, darsteller):
    """Fuesse duerfen nicht rutschen, solange sie stehen; Arme und Beine nicht ueberstreckt; keine Kopfrucke."""
    for d in darsteller:
        rig, pb = d.rig, d.rig.pose.bones
        bein = pb["leg_upper.L"].length + pb["leg_lower.L"].length
        arm = pb["arm_upper.L"].length + pb["arm_lower.L"].length
        rutsch, kontakt, ueber_b, ueber_a, ruck = [], 0, [], [], []
        prev = {}
        for f in range(scene.frame_start, scene.frame_end + 1):
            scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            re = rig.evaluated_get(deps)
            mw = re.matrix_world
            cur = {"kopf": (mw @ re.pose.bones["head"].matrix).to_quaternion()}
            for side in "LR":
                cur[side] = mw @ re.pose.bones[f"foot.{side}"].head
                steht = d._zug_bei(side, f) is None and d._zug_bei(side, f - 1) is None
                if steht and side in prev:
                    kontakt += 1
                    if (cur[side].xy - prev[side].xy).length > 0.004:
                        rutsch.append(f)
                if (mw @ re.pose.bones[f"ik_foot.{side}"].head - mw @ re.pose.bones[f"leg_upper.{side}"].head).length > bein * 1.03:
                    ueber_b.append(f)
                if (mw @ re.pose.bones[f"ik_hand.{side}"].head - mw @ re.pose.bones[f"arm_upper.{side}"].head).length > arm * 1.03:
                    ueber_a.append(f)
            if "kopf" in prev and math.degrees(prev["kopf"].rotation_difference(cur["kopf"]).angle) > 50:
                ruck.append(f)
            prev = cur
        probleme = False
        if len(rutsch) > 0.02 * max(1, kontakt):
            rep.add("Bewegung v3", "WARNUNG", f"Fuss rutscht in {len(rutsch)} von {kontakt} Standbildern", rig.name, rutsch[0])
            probleme = True
        for lst, text in ((ueber_b, "Bein ueberstreckt (mehr als 3 %)"), (ueber_a, "Arm ueberstreckt (mehr als 3 %)"),
                          (ruck, "Kopf dreht mehr als 50 Grad in einem Bild")):
            if lst:
                rep.add("Bewegung v3", "WARNUNG", f"{text}: {len(lst)} Bild(er)", rig.name, lst[0])
                probleme = True
        if not probleme:
            rep.ok("Bewegung v3", f"{d.cid}: {kontakt} Standbilder ohne Rutschen, keine Ueberstreckung, keine Rucke")


def pruefe_bild(rep, scene, cam, darsteller, ausnahme):
    """In jedem Bild muss mindestens ein Kopf ganz im Bild sein (ausser waehrend der Schildaufnahme)."""
    leer = []
    for f in range(scene.frame_start, scene.frame_end + 1):
        if ausnahme[0] <= f <= ausnahme[1]:
            continue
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
        bereiche, a0 = [], leer[0]
        for p, q in zip(leer, leer[1:] + [None]):
            if q != p + 1:
                bereiche.append(f"{a0}-{p}" if p > a0 else str(a0))
                a0 = q
        rep.add("Bildaufbau", "WARNUNG", f"in {len(leer)} Bild(ern) ist kein Kopf ganz im Bild (Bilder {', '.join(bereiche[:8])})", bild=leer[0])
    else:
        rep.ok("Bildaufbau", "in jedem Bild (ausser der Schildaufnahme) ist mindestens ein Kopf ganz zu sehen")


# --------------------------------------------------------------------------- Szene
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--vorschau", action="store_true")
    ap.add_argument("--nur-szene", action="store_true")
    ap.add_argument("--bilder", default=None, help="nur diese Einzelbilder rendern, kommagetrennt")
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    dialog = json.loads((BASE / "ton" / "dialog.json").read_text(encoding="utf-8"))
    laute = json.loads((BASE / "ton" / "laute.json").read_text(encoding="utf-8"))["sprecher"]
    Z = dialog["zeilen"]
    ENDE = F(dialog["dauer_s"]) - 1

    scene, cam = stage.new_stage("SC_charaktertest_v3", "tag_mittag", "vorschau" if a.vorschau else "final", boden_material="MAT_welt_sand")
    scene.frame_start, scene.frame_end = 1, ENDE
    # Gegen Flackern: kein Bildschirm-Raytracing (seine Schaetzung von Spiegelung und Umgebungslicht aendert sich mit jeder
    # Kamerabewegung, besonders am Bildrand) und mehr Schattenstrahlen. Gilt nur fuer diese Testszene; der Studio-Standard
    # in render.py bleibt unveraendert, bis Ali eine Aenderung freigibt.
    scene.eevee.use_raytracing = False
    scene.eevee.shadow_ray_count, scene.eevee.shadow_step_count = 4, 16
    ziele = strasse.strasse(scene)
    mat3.toenen("tag_mittag")
    gz = strasse.GEHWEG_Z
    figs = {}
    for cid, x, h in (("v1_lea", -0.38, 35.0), ("v1_jonas", 2.80, -90.0)):
        fig = figur3.build(json.loads((LIB / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"])
        fig["rig"].location, fig["rig"].rotation_euler = (x, 0.95, gz), (0.0, 0.0, math.radians(h))
        new_action(fig["rig"], f"ACT_test_{cid}")
        fig["rig"]["studio_rolle"] = "neben"   # Nahaufnahmen zeigen bewusst nur eine Figur; Bildaufbau wird unten eigens geprueft
        figs[cid] = fig
    figur3.zur_kamera(cam)
    L = m3.Darsteller(figs["v1_lea"], seed=3, lebendig=0.9)
    J = m3.Darsteller(figs["v1_jonas"], seed=8, lebendig=1.15)
    lea, jon = L.rig, J.rig
    CL = figs["v1_lea"]["masse"]["C"]
    RL = figs["v1_lea"]["stil"]["R"]

    (s1, e1), (s2, e2), (s3, e3), (s4, e4) = [(F(z["start"]), F(z["ende"])) for z in Z]
    w_wo = wort(Z[0], "wo", s1 + 14)
    w_baeck = wort(Z[0], "ckerei", e1 - 14)
    w_hinter = wort(Z[1], "hinter", s2 + 12)
    w_danke = wort(Z[2], "danke", s3 + 6)
    w_gesch = wort(Z[3], "geschehen", s4 + 6)
    schild = ziele["schild"]

    # ================================================================ Jonas
    # Ankunft genau dann, wenn er nach "Entschuldigung" mit "wo ist hier ..." anfaengt
    schritt, takt = 0.46 * J.beinlaenge, 8
    n = max(2, round((2.80 - 0.38) / schritt) + 1)
    f_los = w_wo - (5 + 2 * max(5, round(takt * 0.85)) + (n - 2) * takt) + 2
    ank = J.gehen(f_los, (0.38, 0.95), ende_richtung=-55.0, takt=takt)
    J.kopf = m3.Kurve((-12, -38, 3))
    J.kopf.setze(18, (-6, -18, -4), 10, "weich").setze(36, (-14, -42, 2), 12, "weich")
    J.kopf.bewege(s1 - 4, (2, 8, 0), 8, "schwung")                    # entdeckt Lea, dreht den Kopf zu ihr
    J.kopf.setze(w_wo + 2, (-2, 4, 9), 10, "weich").setze(e1 + 2, (2, 6, 12), 10, "weich")
    J.hand["L"].setze(s1 - 3, tuple(0.88 * v for v in J.handpose("L", "hoch")), 8, "schwung")    # winkt beim Rufen
    J.hand["L"].setze(w_wo, J.handpose("L", "offen"), 8, "weich")
    J.hand["R"].setze(w_wo + 2, J.handpose("R", "offen"), 9, "weich")
    J.hand["L"].setze(e1 + 8, (0, 0, 0), 12, "weich")
    J.hand["R"].setze(e1 + 10, (0, 0, 0), 12, "weich")
    J.rumpf.setze(w_wo, (-3, 0, 2), 10, "weich").setze(e1 + 6, (0, 0, 0), 12, "weich")
    figur3.setze_gesicht(jon, frame=1, augen="punkt", brauen="besorgt", mund="kurz", schweiss=0)
    figur3.setze_gesicht(jon, frame=s1, augen="punkt", brauen="hoch", mund="linie")
    figur3.setze_gesicht(jon, frame=e1 + 1, augen="punkt", brauen="hoch", mund="kurz")
    J.blick(1, ("fest", (0.3, 0.7)))
    J.blick(24, ("fest", (-0.6, 0.6)))
    J.blick(44, ("fest", (0.5, 0.8)))
    J.blick(s1 - 6, L)
    for w in Z[0]["woerter"]:
        if len(w["w"]) > 4:
            J.akzent(F(w["start"]) + 1, 0.9)
    J.akzent(e2 + 2, 0.5)                                              # nickt, nachdem Lea geantwortet hat

    # Umdrehen zur Baeckerei: Kopf voraus, dann der Koerper; Blick hoch zum Schild
    f_dreh = e2 + 7
    fertig = J.umdrehen(f_dreh, 100.0, dauer=13, kopf_ende=(-16, 22, 0))
    J.blick(f_dreh, ("fest", (0.8, 0.4)))
    J.blick(fertig, schild)
    figur3.setze_gesicht(jon, frame=f_dreh, augen="punkt", brauen="neutral", mund="kurz")
    # Schreck: Kopf staucht, Haende hoch, Augen und Mund weit auf
    f_schreck = fertig + 30                                            # nach der ruhigen Fahrt auf das Schild
    figur3.setze_gesicht(jon, frame=f_schreck, stimmung="geschockt")
    J.kopf.setze(f_schreck - 1, (-4, -95, 6), 6, "weich")             # Doppelblick: Kopf schnellt zur Kamera zurueck
    J.blick(f_schreck, ("fest", (0.0, 0.1)))
    motion.squash(jon, f_schreck, 0.2)
    J.stoss(f_schreck, "huefte", (0, -0.03, 0), 14, "nachschwingen")
    J.stoss(f_schreck, "rumpf", (-9, 0, 0), 16, "nachschwingen")
    J.hand["L"].setze(f_schreck, tuple(0.88 * v for v in J.handpose("L", "abwehr")), 4, "schwung")
    J.hand["R"].setze(f_schreck, tuple(0.88 * v for v in J.handpose("R", "abwehr")), 4, "schwung")
    # zurueck zu Lea, verlegen; kratzt sich am Kopf
    f_zurueck = max(f_schreck + 16, s3 - 6)
    J.umdrehen(f_zurueck, -55.0, dauer=14, kopf_vorweg=0.0, kopf_ende=(6, -4, -8))
    J.hand["R"].setze(f_zurueck, (0, 0, 0), 10, "weich")
    J.hand["L"].setze(f_zurueck + 2, J.handpose("L", "kopf"), 10, "weich")
    J.blick(f_zurueck + 2, ("fest", (-0.5, -0.5)))
    J.blick(w_danke - 2, L)
    figur3.setze_gesicht(jon, frame=f_zurueck, stimmung="verlegen")
    J.akzent(w_danke + 1, 1.0)
    figur3.setze_gesicht(jon, frame=e3 + 2, augen="punkt", brauen="besorgt", mund="laecheln", wangen=1, schweiss=1)
    J.hand["L"].setze(s4 + 4, (0, 0, 0), 12, "weich")
    # geht los zur Baeckerei
    f_weg = e4 + 12
    J.gehen(f_weg, (2.95, 1.70), ende_richtung=110.0, takt=8)
    J.kopf.setze(f_weg, (0, 14, 0), 10, "weich")                      # schaut zur Tuer der Baeckerei, weg von der Kamera
    J.blick(f_weg, ("fest", (0.7, 0.2)))
    figur3.setze_gesicht(jon, frame=f_weg, stimmung="freundlich", wangen=1)

    # ================================================================ Lea
    trinken = L.hand_lokal("L", (0.05, -RL * 1.22, CL[2] - 0.42 * RL))
    halten = L.hand_lokal("L", (0.13, -0.20, CL[2] - RL - 0.22))
    L.hand["L"] = m3.Kurve(trinken)
    L.hand["L"].setze(s1 + 2, halten, 9, "schwung")                     # Tasse runter, als Jonas ruft
    L.kopf = m3.Kurve((-6, -20, 4))
    L.kopf.bewege(s1 + 1, (0, 6, -3), 7, "schwung")                     # Kopf schnellt zu ihm (die Augen machen den Rest)
    L.kopf.setze(w_baeck + 4, (-2, 8, 10), 10, "weich")                  # schiefer Kopf: wirklich?
    figur3.setze_gesicht(lea, frame=1, augen="zu", brauen="keine", mund="kurz")
    figur3.setze_gesicht(lea, frame=s1 + 1, augen="lid", brauen="hoch", mund="kurz")
    figur3.setze_gesicht(lea, frame=w_baeck + 5, stimmung="skeptisch")
    L.blick(1, None)
    L.blick(s1 + 1, J)
    # Antwort: zeigt trocken mit der Kaffeetasse an ihm vorbei auf die Baeckerei, die andere Hand in der Huefte
    laden = (2.6, 2.3, gz + 1.45)
    L.hand["L"].setze(s2 - 4, L.hand_zu("L", laden, s2, reich=0.80), 9, "schwung")
    L.hand["R"].setze(s2 - 6, L.handpose("R", "huefte"), 10, "weich").setze(e2 + 26, (0, 0, 0), 12, "weich")
    L.rumpf.setze(s2 - 3, (2, 10, 0), 8, "weich").setze(e2 + 20, (0, 0, 0), 12, "weich")
    L.kopf.setze(w_hinter, (-4, 12, 6), 7, "schwung").setze(e2 + 4, (0, 8, 4), 10, "weich")
    figur3.setze_gesicht(lea, frame=s2 - 1, augen="lid_tief", brauen="skeptisch", mund="kurz")
    for w in Z[1]["woerter"]:
        if len(w["w"]) > 4:
            L.akzent(F(w["start"]) + 1, 0.8)
    # trinkt, waehrend Jonas sich umdreht; muss sich das Lachen verkneifen
    L.hand["L"].setze(e2 + 20, trinken, 10, "weich").setze(f_schreck - 4, halten, 9, "weich")
    figur3.setze_gesicht(lea, frame=e2 + 22, augen="zu", brauen="keine", mund="kurz")
    figur3.setze_gesicht(lea, frame=f_schreck - 3, augen="lid", brauen="hoch", mund="kringel")
    L.blick(e2 + 22, None)
    L.blick(f_schreck - 3, J)
    figur3.setze_gesicht(lea, frame=w_danke - 4, stimmung="freundlich")
    L.kopf.setze(f_schreck, (-3, 8, -6), 10, "weich")
    # "Gern geschehen": freundlich, hebt die Tasse
    L.hand["L"].setze(s4 - 2, L.hand_lokal("L", (0.16, -0.24, CL[2] - RL + 0.02)), 8, "schwung")
    L.hand["L"].setze(e4 + 8, halten, 10, "weich")
    L.akzent(w_gesch + 2, 1.0)
    figur3.setze_gesicht(lea, frame=e4 + 2, stimmung="lachend")
    for i, fr in enumerate(range(e4 + 4, e4 + 30, 6)):                  # lacht: Schultern huepfen
        L.stoss(fr, "rumpf", (4.0 - i * 0.6, 0, 0), 6, "beule")
    for i, (fr, dr) in enumerate(((e4 + 14, 20), (e4 + 22, -6), (e4 + 30, 16), (e4 + 38, 0), (e4 + 46, 8))):
        L.kopf.setze(fr, (-4, dr, -6), 7, "weich")                       # schuettelt laechelnd den Kopf
    figur3.setze_gesicht(lea, frame=e4 + 48, stimmung="freundlich")
    L.hand["L"].setze(e4 + 58, trinken, 12, "weich")
    figur3.setze_gesicht(lea, frame=e4 + 64, augen="zu", brauen="keine", mund="kurz")
    L.blick(f_weg + 4, J)

    # Mund: erst Stimmungen, dann Lippen (die Mundbilder gewinnen), dann der Ruhemund nach jeder Zeile
    L.lippen(laute["v1_lea"], ruhe="kurz")
    J.lippen(laute["v1_jonas"], ruhe="linie")
    figur3.setze_gesicht(jon, frame=e1 + 1, mund="kurz")
    figur3.setze_gesicht(lea, frame=e2 + 1, mund="schief")
    figur3.setze_gesicht(jon, frame=e3 + 2, mund="laecheln")
    figur3.setze_gesicht(lea, frame=e4 + 2, mund="lachen")
    for d in (L, J):
        d.backen(1, ENDE)

    # ================================================================ Kamera
    c1, c2, c3, c4, c5 = s2 - 3, e2 + 3, f_schreck - 2, s4 - 4, e4 + 7
    zwei = (0.0, 0.95, gz + 0.90)
    lea_n, jon_n = (-0.38, 0.95, gz + 1.13), (0.38, 0.95, gz + 0.98)
    for fr, ziel, hoehe, richtung, elev, lens in (
            (1, (2.15, 0.95, gz + 1.25), 3.9, -12, 7, 30), (int(ank * 0.55), (1.15, 0.95, gz + 1.05), 3.2, -9, 6, 30),
            (ank + 6, (0.03, 0.95, gz + 0.95), 2.85, -5, 5, 32), (c1 - 1, (0.0, 0.95, gz + 0.95), 2.65, -3, 5, 32),
            (c1, lea_n, 1.52, 15, 3, 55), (c2 - 1, (-0.36, 0.95, gz + 1.13), 1.40, 17, 3, 55),
            (c2, jon_n, 1.65, -20, 4, 35), (fertig - 10, (0.55, 0.95, gz + 1.08), 1.72, -14, 5, 35),
            (fertig + 16, (2.12, 1.70, gz + 2.72), 7.1, -4, 6, 30),
            (c3 - 1, (2.14, 1.70, gz + 2.74), 6.95, -3, 6, 30),
            (c3, zwei, 2.85, -4, 5, 32), (c4 - 1, (0.02, 0.95, gz + 0.95), 2.65, -2, 5, 32),
            (c4, lea_n, 1.50, 14, 3, 55), (c5 - 1, (-0.36, 0.95, gz + 1.13), 1.38, 16, 3, 55),
            (c5, (0.45, 1.0, gz + 1.0), 3.0, -6, 6, 30), (ENDE, (2.25, 1.6, gz + 1.95), 5.1, -4, 8, 30)):
        camera.set_shot(cam, ziel, hoehe, richtung, elev, 0.0, lens, frame=fr)
    camera.smooth(cam)
    for c in (c1, c2, c3, c4, c5):
        camera.hard_cut(cam, c)
    lighting.apply(scene, "tag_mittag", -4)
    mat3.toenen("tag_mittag")
    for ob in scene.objects:
        if ob.type == "LIGHT" and hasattr(ob.data, "use_shadow_jitter"):
            ob.data.use_shadow_jitter = False

    # ================================================================ Blick, Blinzeln
    m3.blicke_backen([L, J], scene, cam, 1, ENDE, schnitte=(c1, c2, c3, c4, c5))
    for d in (L, J):
        m3.blinzeln(d, 1, ENDE)
    m3.gesicht_backen([L, J], scene, cam, 1, ENDE)
    print("GESICHT-WECHSEL", {d.cid: d.gesicht_wechsel for d in (L, J)})
    scene["studio_viseme_datei"] = rel(BASE / "ton" / "laute.json")
    schritte = [{"figur": d.cid, "t": round((z["f1"] - 1) / 30.0, 3)} for d in (L, J) for side in "LR" for z in d.zuege[side]
                if 1 <= z["f1"] <= ENDE]
    (BASE / "ton").mkdir(parents=True, exist_ok=True)
    (BASE / "ton" / "schritte.json").write_text(json.dumps(sorted(schritte, key=lambda s: s["t"]), indent=1), encoding="utf-8")

    blend = save_blend(BASE / "szenen" / "SC_charaktertest_v3.blend")
    rep = qa_scene.Report(scene, "S3_animation")
    for key in ("technik", "namen", "boden", "schatten", "kamera", "material", "lippen"):
        qa_scene.CHECKS[key](rep)
    pruefe_figuren3(rep, [lea, jon])
    pruefe_bewegung3(rep, scene, [L, J])
    pruefe_bild(rep, scene, cam, [L, J], (fertig - 10, c3 - 1))    # Fahrt auf das Schild und Schildaufnahme
    bericht = qa_scene.write(rep, "charaktertest_v3")
    c = rep.counts()
    print(f"QA: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise -> {bericht.name}")
    for it in rep.items:
        if it["status"] != "OK":
            print(f"  {it['status']:8} {it['pruefung']:12} {it['objekt']:22} {it['text']}")
    print("ZEITEN", {"ende": ENDE, "schnitte": [c1, c2, c3, c4, c5], "ankunft": ank, "dreh": f_dreh, "schreck": f_schreck,
                     "zurueck": f_zurueck, "weg": f_weg, "zeilen": [(s1, e1), (s2, e2), (s3, e3), (s4, e4)]})
    if a.bilder:
        for fr in [int(x) for x in a.bilder.split(",")]:
            render.render_still(scene, BASE / "render" / "probe" / f"probe_{fr:04d}.png", frame=fr)
        return
    if a.nur_szene:
        return
    render.render_frames(scene, BASE / "render" / "bilder", 1, ENDE)
    print("BILDER FERTIG", blend)


if __name__ == "__main__":
    main()
