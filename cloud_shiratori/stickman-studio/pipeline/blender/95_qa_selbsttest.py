"""95_qa_selbsttest.py - beweist, dass die Szenenpruefung Fehler wirklich findet.

Fuer jeden Fehlertyp wird eine saubere Szene gebaut, EIN Fehler absichtlich eingebaut und kontrolliert,
ob die zustaendige Pruefung ihn meldet. Dazu Gegenproben: gewollte Ausnahmen duerfen NICHT gemeldet werden.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/95_qa_selbsttest.py

Ergebnis: qa/berichte/selbsttest_szene.md (Tabelle Fehler -> erkannt ja/nein). Rueckgabewert 1 bei Luecken.
Nach jeder Aenderung an qa_scene.py oder an der Figur laufen lassen.
"""
import json
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, face, lighting, motion, qa_scene, stage  # noqa: E402
from studio.bl_utils import fcurves_of, mesh_object, new_action  # noqa: E402
from studio.config import path  # noqa: E402

ENDE = 60


def base():
    """Saubere Mini-Szene: A geht ins Bild, B steht und spricht, Kamera faehrt langsam heran."""
    scene, cam = stage.new_stage("SC_selbsttest", "tag_mittag", "vorschau", kamera_richtung=-18)
    scene.frame_start, scene.frame_end = 1, ENDE
    A = stage.add_figure("basis", cam)["rig"]
    new_action(A, "ACT_test_basis")
    steht = motion.walk_to(A, 1, (-1.45, 0.50), (-0.42, 0.02))
    motion.idle_keys(A, steht + 1, ENDE)
    A["studio_auftritt_bis"] = steht
    B = stage.add_figure("otto", cam, ort=(0.52, 0.12), blick_grad=-55)["rig"]
    new_action(B, "ACT_test_otto")
    motion.idle_keys(B, 1, ENDE)
    motion.talk(B, 10, 50, seed=7)
    for rig in (A, B):
        motion.finish(rig)
    for frame, hoehe, richtung in ((1, 3.9, -26), (ENDE, 3.4, -10)):
        camera.set_shot(cam, (0.05, 0.05, 0.98), hoehe, richtung, 6, 0.0, 30.0, frame=frame)
    camera.smooth(cam)
    lighting.apply(scene, "tag_mittag", -18)
    bpy.context.view_layer.update()
    return scene, cam, A, B


def part(rig, suffix):
    return next(o for o in rig.children if o.name.endswith(suffix))


# --------------------------------------------------------------------------- Fehler einbauen
def f_spec(sc, cam, A, B):
    spec = json.loads(B["studio_spec"])
    spec["rumpf"]["farbe"] = "#00FF00"
    B["studio_spec"] = json.dumps(spec, sort_keys=True, ensure_ascii=False)


def f_kleidung(sc, cam, A, B):
    part(B, "_rumpf").data.materials[0] = bpy.data.materials["MAT_stoff_gruen"]


def f_kopf_gross(sc, cam, A, B):
    for v in part(B, "_kopf").data.vertices:
        v.co.x *= 1.15


def f_skaliert(sc, cam, A, B):
    B.scale = (1.0, 1.0, 1.2)


def f_zwei_muender(sc, cam, A, B):
    aktiv = B.pose.bones["face"]["mund"]
    ob = next(o for o in B.children if o.get("studio_merkmal") == "mund" and o["studio_index"] != aktiv)
    ob.driver_remove("hide_render")
    ob.hide_render = False


def f_gesicht_fehlt(sc, cam, A, B):
    bpy.data.objects.remove(next(o for o in B.children if o.get("studio_merkmal") == "augen"))


def f_schwebt(sc, cam, A, B):
    B.location.z = 0.06


def f_steckt(sc, cam, A, B):
    B.location.z = -0.06


def f_schwebt_erlaubt(sc, cam, A, B):
    B.location.z = 0.06
    B["studio_schwebt"] = True


def _kiste(z):
    s = 0.2
    v = [(x, y, zz) for zz in (0, 2 * s) for x, y in ((-s, -s), (s, -s), (s, s), (-s, s))]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = mesh_object("PR_kiste", v, f, bpy.data.collections["COL_objekte"], smooth=False,
                     mats=[bpy.data.materials["MAT_welt_braun"]])
    ob.location = (1.6, 1.2, z)
    return ob


def f_objekt_schwebt(sc, cam, A, B):
    _kiste(0.25)


def f_objekt_steht(sc, cam, A, B):
    _kiste(0.0)


def f_schatten_aus(sc, cam, A, B):
    sc.eevee.use_shadows = False


def f_licht_ohne_schatten(sc, cam, A, B):
    bpy.data.objects["LGT_sonne"].data.use_shadow = False


def f_objekt_ohne_schatten(sc, cam, A, B):
    part(B, "_rumpf").visible_shadow = False


def f_kamerasprung(sc, cam, A, B):
    camera.set_shot(cam, (4.0, 3.0, 1.0), 3.0, 120, 6, 0.0, 30.0, frame=30)
    camera.set_shot(cam, (0.05, 0.05, 0.98), 3.6, -18, 6, 0.0, 30.0, frame=31)
    for idb in (cam, cam.data):
        for fc in fcurves_of(idb):
            for kp in fc.keyframe_points:
                kp.interpolation = "CONSTANT"


def f_kamerasprung_mit_marke(sc, cam, A, B):
    f_kamerasprung(sc, cam, A, B)
    sc.timeline_markers.new("SCHNITT_30", frame=30)
    sc.timeline_markers.new("SCHNITT_31", frame=31)
    A["studio_rolle"] = B["studio_rolle"] = "neben"   # hier geht es nur um den Sprung


def f_kopf_draussen(sc, cam, A, B):
    B.location.x = 2.6


def f_verdeckt(sc, cam, A, B):
    v = [(-1.2, 0, 0), (1.2, 0, 0), (1.2, 0, 2.2), (-1.2, 0, 2.2)]
    ob = mesh_object("ENV_wand", v, [(0, 1, 2, 3)], bpy.data.collections["COL_umgebung"], smooth=False,
                     mats=[bpy.data.materials["MAT_welt_grau"]])
    ob.location = (0.6, -0.9, 0)


def f_rutschen(sc, cam, A, B):
    for f, x in ((1, 0.52), (ENDE, 1.9)):
        B.location.x = x
        B.keyframe_insert("location", frame=f)


def f_arm_ueberstreckt(sc, cam, A, B):
    pb = B.pose.bones["ik_hand.L"]
    for f in (20, 40):
        pb.location = (0.9, 0.9, 0.0)
        pb.keyframe_insert("location", frame=f)


def f_name(sc, cam, A, B):
    ob = _kiste(0.0)
    ob.name = "Cube.001"


def f_textur(sc, cam, A, B):
    mat = bpy.data.materials.new("MAT_welt_schild")
    mat.node_tree.nodes.new("ShaderNodeTexImage")
    _kiste(0.0).data.materials[0] = mat


def _laute(B, versatz):
    keys = sorted({int(kp.co[0]) for fc in fcurves_of(B) if fc.data_path.endswith('["mund"]') for kp in fc.keyframe_points})
    fps = 30
    p = path("qa") / "berichte" / "_selbsttest_laute.json"
    p.write_text(json.dumps({"versatz_bilder": 0, "sprecher": {"otto": [{"t": (k + versatz) / fps, "laut": "A"} for k in keys[:-1]]}}),
                 encoding="utf-8")
    return str(p)


def f_lippen_passend(sc, cam, A, B):
    sc["studio_viseme_datei"] = _laute(B, 0)


def f_lippen_versetzt(sc, cam, A, B):
    sc["studio_viseme_datei"] = _laute(B, 70)   # Laute liegen weit hinter der Mundbewegung


def f_lippen_stumm(sc, cam, A, B):
    sc["studio_viseme_datei"] = _laute(B, 0).replace("\\", "/")
    for fc in fcurves_of(B):
        if fc.data_path.endswith('["mund"]'):
            while len(fc.keyframe_points):
                fc.keyframe_points.remove(fc.keyframe_points[0])


def f_ton_ok(sc, cam, A, B):
    wav = path("qa") / "berichte" / "_selbsttest_ton.wav"
    wav.write_bytes(b"RIFF")
    sc.timeline_markers.new("AKTION_klopfen", frame=20)
    sc["studio_ton_cues"] = json.dumps([{"t": 20 / 30, "datei": str(wav), "art": "sfx"}])


def f_ton_marke_ohne(sc, cam, A, B):
    f_ton_ok(sc, cam, A, B)
    sc.timeline_markers.new("AKTION_tuer", frame=44)


def f_ton_datei_fehlt(sc, cam, A, B):
    sc["studio_ton_cues"] = json.dumps([{"t": 0.5, "datei": "library/sound/sfx/SFX_gibt_es_nicht.wav", "art": "sfx"}])


def f_fps(sc, cam, A, B):
    sc.render.fps = 24


def f_aufloesung(sc, cam, A, B):
    sc.render.resolution_x = 1920
    sc.render.resolution_y = 1080


# (Beschreibung, Pruefung, Einbau, erwarteter schlimmster Status)
TESTS = [
    ("Gegenprobe: saubere Szene, alle Pruefungen", "alles", None, "OK"),
    ("Technik: 24 statt 30 Bilder/s", "technik", f_fps, "FEHLER"),
    ("Technik: Querformat statt Hochformat", "technik", f_aufloesung, "FEHLER"),
    ("Name: Objekt heisst 'Cube.001'", "namen", f_name, "WARNUNG"),
    ("Gesicht/Identitaet: Figurbeschreibung nachtraeglich veraendert", "figuren", f_spec, "FEHLER"),
    ("Kleidung: Rumpf traegt eine andere Farbe", "figuren", f_kleidung, "FEHLER"),
    ("Proportion: Kopf 15 % breiter", "figuren", f_kopf_gross, "FEHLER"),
    ("Proportion: Figur in der Hoehe gestreckt", "figuren", f_skaliert, "FEHLER"),
    ("Gesicht: zwei Muender gleichzeitig sichtbar", "figuren", f_zwei_muender, "FEHLER"),
    ("Gesicht: eine Augenvariante fehlt", "figuren", f_gesicht_fehlt, "FEHLER"),
    ("Figur schwebt 6 cm ueber dem Boden", "boden", f_schwebt, "FEHLER"),
    ("Figur steckt 6 cm im Boden", "boden", f_steckt, "FEHLER"),
    ("Gegenprobe: Schweben mit Vermerk 'studio_schwebt' erlaubt", "boden", f_schwebt_erlaubt, "OK"),
    ("Objekt schwebt 25 cm ueber dem Boden", "boden", f_objekt_schwebt, "FEHLER"),
    ("Gegenprobe: Objekt steht auf dem Boden", "boden", f_objekt_steht, "OK"),
    ("Schatten in den Render-Einstellungen aus", "schatten", f_schatten_aus, "FEHLER"),
    ("Hauptlicht wirft keinen Schatten", "schatten", f_licht_ohne_schatten, "FEHLER"),
    ("Rumpf wirft keinen Schatten", "schatten", f_objekt_ohne_schatten, "WARNUNG"),
    ("Kamera springt ohne Schnittmarke", "kamera", f_kamerasprung, "FEHLER"),
    ("Gegenprobe: Kamerasprung mit Schnittmarke", "kamera", f_kamerasprung_mit_marke, "OK"),
    ("Hauptfigur ausserhalb des Bildes", "kamera", f_kopf_draussen, "WARNUNG"),
    ("Hauptfigur von einer Wand verdeckt", "kamera", f_verdeckt, "WARNUNG"),
    ("Fuesse rutschen (Figur gleitet im Stand)", "bewegung", f_rutschen, "WARNUNG"),
    ("Arm ueberstreckt (Handziel zu weit weg)", "bewegung", f_arm_ueberstreckt, "WARNUNG"),
    ("Bildtextur fehlt", "material", f_textur, "FEHLER"),
    ("Gegenprobe: Lippen passen zur Lautliste", "lippen", f_lippen_passend, "OK"),
    ("Lippen: Laute und Mundbewegung versetzt", "lippen", f_lippen_versetzt, "FEHLER"),
    ("Lippen: Figur spricht, Mund bewegt sich nicht", "lippen", f_lippen_stumm, "FEHLER"),
    ("Gegenprobe: Aktion mit Geraeusch belegt", "ton", f_ton_ok, "OK"),
    ("Ton: Aktionsmarke ohne Geraeusch", "ton", f_ton_marke_ohne, "FEHLER"),
    ("Ton: Tondatei der Geraeuschliste fehlt", "ton", f_ton_datei_fehlt, "FEHLER"),
]
RANK = {"OK": 0, "INFO": 0, "WARNUNG": 1, "FEHLER": 2}


def main():
    rows, luecken = [], 0
    for text, key, inject, expect in TESTS:
        sc, cam, A, B = base()
        if inject:
            inject(sc, cam, A, B)
            bpy.context.view_layer.update()
        rep = qa_scene.Report(sc, "selbsttest")
        for k in (list(qa_scene.CHECKS) if key == "alles" else [key]):
            qa_scene.CHECKS[k](rep)
        worst = max((i for i in rep.items), key=lambda i: RANK[i["status"]], default={"status": "OK", "text": ""})
        got = "OK" if RANK[worst["status"]] == 0 else worst["status"]
        ok = got == expect
        luecken += 0 if ok else 1
        rows.append((text, key, expect, got, "ja" if ok else "NEIN", worst["text"] if got != "OK" else ""))
        print(f"{'ok  ' if ok else 'LUECKE'} {text:62} erwartet {expect:8} gemeldet {got:8} {worst['text'][:70] if got != 'OK' else ''}")
    for tmp in ("_selbsttest_laute.json", "_selbsttest_ton.wav"):
        (path("qa") / "berichte" / tmp).unlink(missing_ok=True)
    out = path("qa") / "berichte" / "selbsttest_szene.md"
    lines = ["# Selbsttest der Szenenpruefung", "", f"- Datum: {datetime.now().strftime('%d.%m.%Y %H:%M')}",
             f"- Blender {bpy.app.version_string}",
             f"- **Ergebnis: {len(rows) - luecken} von {len(rows)} Faellen wie erwartet**" + ("" if not luecken else f", {luecken} LUECKE(N)"),
             "", "Jeder Fall baut eine saubere Szene, fuegt genau einen Fehler ein und prueft, ob er gemeldet wird.",
             "Gegenproben sind Faelle, die NICHT gemeldet werden duerfen.", "",
             "| Fall | Pruefung | erwartet | gemeldet | stimmt | Meldung |", "|---|---|---|---|---|---|"]
    lines += [f"| {t} | {k} | {e} | {g} | {o} | {m} |" for t, k, e, g, o, m in rows]
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"SELBSTTEST SZENE: {len(rows) - luecken} von {len(rows)} wie erwartet -> {out}")
    sys.exit(1 if luecken else 0)


if __name__ == "__main__":
    main()
