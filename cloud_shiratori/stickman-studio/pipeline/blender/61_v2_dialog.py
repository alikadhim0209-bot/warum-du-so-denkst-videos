"""61_v2_dialog.py - Animationstest des Charakterdesigns v2: zwei Figuren im Gespraech, bewegte Kamera, 3D-Raum.

Vorher einmal den Ton erzeugen:   python pipeline/tools/v2_dialog_ton.py
Aufruf:
    blender -b --factory-startup -P pipeline/blender/61_v2_dialog.py -- [--vorschau] [--nur-szene] [--bilder 40,120,200]

Zeigt: Sprechen mit Lippenbewegung aus den Wortzeiten, Kopfbewegung, Gesten, Reaktion aufeinander,
harte Mimikwechsel, Blinzeln, Kamerafahrten und Schnitte, Lampenlicht im Raum.
Ergebnis in productions/_charaktertest_v2/: szenen/, render/bilder/, ausgabe/charaktertest_v2.mp4, dazu der QA-Bericht.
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
from studio.v2 import character2, face2, mat2, raum  # noqa: E402
from studio.v2 import motion2 as m2  # noqa: E402

BASE = ROOT / "productions" / "_charaktertest_v2"
LIB = ROOT / "library" / "characters_v2" / "specs"


def F(t):
    return round(t * 30) + 1


def wort(zeile, teil, sonst):
    return next((F(w["start"]) for w in zeile["woerter"] if teil in w["w"].lower()), sonst)


def pruefe_figuren(rep, rigs):
    """Figurenpruefung fuer v2 (die v1-Pruefung kennt die neuen Gesichtslisten nicht)."""
    deps = bpy.context.evaluated_depsgraph_get()
    for rig in rigs:
        cid, spec = rig["studio_figur"], json.loads(rig["studio_spec"])
        ok = True
        if character2.fingerprint(spec) != rig["studio_pruefwert"]:
            rep.add("Figuren v2", "FEHLER", "Figurbeschreibung nach dem Bau veraendert", rig.name); ok = False
        lib = LIB / f"{cid}.json"
        if lib.is_file() and character2.fingerprint(json.loads(lib.read_text(encoding="utf-8"))) != rig["studio_pruefwert"]:
            rep.add("Figuren v2", "FEHLER", "weicht von der Bibliothek ab", rig.name); ok = False
        soll, teile = json.loads(rig["studio_soll"]), {o.name: o for o in rig.children}
        kopf, rumpf = teile[f"GEO_{cid}_kopf"], teile[f"GEO_{cid}_rumpf"]
        mess = {"kopf_durchmesser": max(v.co.x for v in kopf.data.vertices) - min(v.co.x for v in kopf.data.vertices),
                "rumpf_hoehe": max(v.co.z for v in rumpf.data.vertices) - min(v.co.z for v in rumpf.data.vertices),
                "hoehe": max(v.co.z for v in kopf.data.vertices)}
        ab = [f"{k} {v:.3f} statt {soll[k]:.3f}" for k, v in mess.items() if abs(v - soll[k]) > 0.02 * soll[k]]
        if ab:
            rep.add("Figuren v2", "FEHLER", "Proportionen: " + "; ".join(ab), rig.name); ok = False
        if (rumpf.data.materials[0].get("studio_farbe") or "") != spec["rumpf"]["farbe"].upper():
            rep.add("Figuren v2", "FEHLER", "Kleidungsfarbe weicht ab", rig.name); ok = False
        for merkmal, liste in (("augen", face2.AUGEN), ("brauen", face2.BRAUEN), ("mund", face2.MUND)):
            objs = [o for o in rig.children if o.get("v2_merkmal") == merkmal]
            sichtbar = [o for o in objs if not o.evaluated_get(deps).hide_render]
            if len(objs) != len(liste) or len(sichtbar) != 1:
                rep.add("Figuren v2", "FEHLER", f"Gesicht '{merkmal}': {len(objs)} Varianten, {len(sichtbar)} sichtbar", rig.name); ok = False
        if ok:
            rep.ok("Figuren v2", f"{cid}: Beschreibung, Proportionen, Kleidung, Gesicht in Ordnung")


def pruefe_bild(rep, scene, cam, rigs, ausnahme):
    """In jedem Bild muss mindestens ein Kopf ganz im Bild sein (ausser in der Detailaufnahme)."""
    leer = []
    for f in range(scene.frame_start, scene.frame_end + 1):
        if ausnahme[0] <= f <= ausnahme[1]:
            continue
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        ce = cam.evaluated_get(deps)
        q = ce.matrix_world.to_quaternion()
        drin = 0
        for rig in rigs:
            re = rig.evaluated_get(deps)
            head = re.matrix_world @ re.pose.bones["face"].head
            R = json.loads(rig["v2_masse"])["R"]
            pts = [world_to_camera_view(scene, cam, head + q @ Vector(d) * R) for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0))]
            drin += all(0.0 <= p.x <= 1.0 and 0.0 <= p.y <= 1.0 and p.z > 0 for p in pts)
        if not drin:
            leer.append(f)
    if leer:
        rep.add("Bildaufbau", "WARNUNG", f"in {len(leer)} Bild(ern) ist kein Kopf ganz im Bild", bild=leer[0])
    else:
        rep.ok("Bildaufbau", "in jedem Bild (ausser der Detailaufnahme) ist mindestens ein Kopf ganz zu sehen")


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

    scene, cam = stage.new_stage("SC_charaktertest_v2", "innen_warm", "vorschau" if a.vorschau else "final", boden_material="MAT_welt_braun")
    scene.frame_start, scene.frame_end = 1, ENDE
    ort = raum.kueche(scene)
    ort["tisch"].location = (0.0, 0.14, 0.012)      # Tisch etwas nach hinten und auf den Teppich
    ort["teller"] = (0.24, 0.39, 0.782)
    figs = {}
    for cid, x, blick in (("a_lea", -0.48, 52), ("a_jonas", 0.48, -52)):
        fig = character2.build(json.loads((LIB / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"])
        rig = fig["rig"]
        rig.location, rig.rotation_euler = (x, 0.0, 0.012), (0, 0, math.radians(blick))   # 1,2 cm: steht auf dem Teppich
        rig["studio_rolle"] = "neben"     # Nahaufnahmen zeigen bewusst nur eine Figur; der Bildaufbau wird unten eigens geprueft
        motion.face_to_camera(rig, cam, 0.42)
        new_action(rig, f"ACT_test_{cid}")
        figs[cid] = fig
    lea, jon = figs["a_lea"]["rig"], figs["a_jonas"]["rig"]
    cz = figs["a_lea"]["masse"]["C"][2]

    s1, e1, s2, e2, s3, e3, s4, e4 = [F(z[k]) for z in Z for k in ("start", "ende")]
    kuchen = wort(Z[0], "kuchen", e1 - 12)
    niemals = wort(Z[1], "niemals", s2 + 6)
    teller = wort(Z[2], "teller", (s3 + e3) // 2 + 8)
    kruemel = wort(Z[3], "kr", s4 + 10)
    akz = {z["nr"]: [F(w["start"]) for w in z["woerter"] if len(w["w"]) > 4] for z in Z}

    # ---- Lea: fragt, hoert misstrauisch zu, zeigt auf den Teller, ist am Ende sauer
    H = lambda rig, side, name: m2.hand(rig, side, name)
    kopf = m2.Spur((0, 30, 0)).setze(e1 + 4, (2, 30, 9), 10)
    m2.nicken(kopf, s2 + 30, (2, 30, 9), 6, 2, 9)
    kopf.setze(s3 - 3, (-3, 30, -4), 6).setze(teller - 2, (14, 8, 0), 5).setze(teller + 22, (0, 32, -6), 8)
    m2.kopf_schuetteln(kopf, e4 + 6, (2, 30, -4), 9, 2, 6)
    hl = m2.Spur(H(lea, "L", "huefte")).setze(teller - 6, H(lea, "L", "zeigen_tief"), 6).setze(e3 + 16, H(lea, "L", "huefte"), 9)
    hr = m2.Spur(H(lea, "R", "huefte")).setze(s1 + 6, H(lea, "R", "offen"), 7).setze(e1 - 4, H(lea, "R", "huefte"), 8)
    ru = m2.Spur((2, 0)).setze(s3, (7, 0), 10).setze(e3 + 16, (1, 2), 12)
    m2.spiele(lea, 1, ENDE, kopf, hl, hr, ru, akz[1] + akz[3], seed=3)
    face2.set_face(lea, frame=1, stimmung="skeptisch")
    face2.set_face(lea, frame=s1, augen="punkt", brauen="skeptisch")
    face2.set_face(lea, frame=e1 + 3, stimmung="skeptisch")
    face2.set_face(lea, frame=s3, augen="halb", brauen="boese")
    face2.set_face(lea, frame=e3 + 3, stimmung="skeptisch", mund="schief")
    face2.set_face(lea, frame=e4 + 4, stimmung="wuetend")
    m2.lippen(lea, laute["a_lea"], ruhe="linie")

    # ---- Jonas: ahnungslos, erschrickt, streitet ab, wird ertappt, lacht verlegen
    kopf = m2.Spur((0, -30, 0)).setze(kuchen, (-8, -30, 0), 3).setze(kuchen + 14, (0, -30, 0), 8)
    m2.kopf_schuetteln(kopf, niemals, (0, -26, 0), 15, 3, 4)
    kopf.setze(e2 + 4, (-3, -30, 5), 8).setze(teller + 6, (17, -6, 0), 4).setze(s4, (6, -4, 8), 6).setze(kruemel + 10, (0, -24, 6), 8)
    kopf.setze(e4 + 8, (-4, -10, -8), 6)
    hl = m2.Spur((0, 0, 0)).setze(niemals - 2, H(jon, "L", "abwehr"), 4).setze(niemals + 34, H(jon, "L", "offen"), 7)
    hl.setze(e2 + 6, (0, 0, 0), 9).setze(s4 + 4, H(jon, "L", "kopf"), 7)
    hr = m2.Spur((0, 0, 0)).setze(niemals - 2, H(jon, "R", "abwehr"), 4).setze(niemals + 34, H(jon, "R", "offen"), 7).setze(e2 + 6, (0, 0, 0), 9)
    ru = m2.Spur((0, 0)).setze(kuchen, (-5, 0), 3).setze(kuchen + 16, (0, 0), 8).setze(teller + 6, (-7, 0), 4).setze(s4 + 6, (2, 3), 10)
    m2.spiele(jon, 1, ENDE, kopf, hl, hr, ru, akz[2] + akz[4], seed=8)
    motion.squash(jon, kuchen)
    motion.squash(jon, teller + 6, 0.2)
    face2.set_face(jon, frame=1, stimmung="gluecklich")
    face2.set_face(jon, frame=kuchen, stimmung="ueberrascht")
    face2.set_face(jon, frame=s2, augen="offen", brauen="hoch", wangen=0)
    face2.set_face(jon, frame=e2 + 3, stimmung="gluecklich")
    face2.set_face(jon, frame=teller + 6, stimmung="geschockt")
    face2.set_face(jon, frame=s4, augen="offen_klein", brauen="besorgt", schweiss=1)
    face2.set_face(jon, frame=e4 + 3, stimmung="verlegen")
    face2.set_face(jon, frame=e4 + 22, stimmung="lachend", schweiss=1)
    m2.lippen(jon, laute["a_jonas"], ruhe="linie")
    for i, rig in enumerate((lea, jon)):
        m2.blinzeln(rig, 1, ENDE, seed=4 + i)
        motion.finish(rig)

    # ---- Kamera: vier Einstellungen, in jeder bewegt
    c2, c3, c4 = s2 - 4, s3 - 4, s4 - 3
    zwei, tl = (0.0, 0.05, 1.0), ort["teller"]
    jx, lx = (0.48, 0, cz - 0.12), (-0.48, 0, cz - 0.12)
    for fr, ziel, hoehe, richtung, elev in (
            (1, zwei, 3.45, -9, 6), (c2 - 1, zwei, 3.15, -1, 6),                       # 1 beide, langsam heran
            (c2, jx, 1.55, -16, 4), (c3 - 1, jx, 1.40, -22, 4),                         # 2 nah Jonas, ueber Leas Seite
            (c3, lx, 1.55, 18, 4), (teller - 5, lx, 1.42, 14, 4),                       # 3 nah Lea ...
            (teller + 5, tl, 0.66, 2, 40), (c4 - 1, tl, 0.58, 6, 40),                   # ... Ruck auf den Teller
            (c4, jx, 1.36, -12, 3), (e4 + 6, jx, 1.26, -15, 3),                         # 4 gross Jonas ...
            (e4 + 30, zwei, 3.35, 3, 6), (ENDE, zwei, 3.2, 6, 6)):                     # ... Rueckzug auf beide
        camera.set_shot(cam, ziel, hoehe, richtung, elev, 0.0, 35.0, frame=fr)
    camera.smooth(cam)
    for c in (c2, c3, c4):
        camera.hard_cut(cam, c)
    lighting.apply(scene, "innen_warm", 5)
    mat2.licht_abgleichen(lighting.PRESETS["innen_warm"]["schatten"])
    scene["studio_viseme_datei"] = rel(BASE / "ton" / "laute.json")

    blend = save_blend(BASE / "szenen" / "SC_charaktertest_v2.blend")
    rep = qa_scene.Report(scene, "S3_animation")
    for key in ("technik", "namen", "boden", "schatten", "kamera", "bewegung", "material", "lippen"):
        qa_scene.CHECKS[key](rep)
    pruefe_figuren(rep, [lea, jon])
    pruefe_bild(rep, scene, cam, [lea, jon], (teller - 4, c4 - 1))
    bericht = qa_scene.write(rep, "charaktertest_v2")
    c = rep.counts()
    print(f"QA: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise -> {bericht.name}")
    for it in rep.items:
        if it["status"] not in ("OK",):
            print(f"  {it['status']:8} {it['pruefung']:12} {it['objekt']:22} {it['text']}")
    print("ZEITEN", {"ende": ENDE, "schnitte": [c2, c3, c4], "teller": teller, "kuchen": kuchen, "niemals": niemals})
    if a.bilder:
        for fr in [int(x) for x in a.bilder.split(",")]:
            render.render_still(scene, BASE / "render" / "probe" / f"probe_{fr:04d}.png", frame=fr)
        return
    if a.nur_szene:
        return
    frames = render.render_frames(scene, BASE / "render" / "bilder", 1, ENDE)
    mp4 = render.encode(frames, BASE / "ausgabe" / "charaktertest_v2.mp4", audio=BASE / "ton" / "dialog.wav")
    print("CLIP", mp4)


if __name__ == "__main__":
    main()
