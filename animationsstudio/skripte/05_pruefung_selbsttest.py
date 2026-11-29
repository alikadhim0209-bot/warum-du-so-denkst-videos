"""Selbsttest der Qualitaetspruefung: baut eine fehlerfreie Szene, fuegt dann je EINEN typischen Fehler ein
und kontrolliert, ob die Pruefung genau diesen Fehler meldet.

    blender -b --factory-startup -P skripte/05_pruefung_selbsttest.py

Ergebnis: qa/berichte/selbsttest.md. Rueckgabewert 1, wenn ein Fehler unentdeckt bleibt.
"""
import math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa
import bpy
from studio import konfig, szene, kamera, kulisse, licht, figur, bewegung, pruefung, material


def baue():
    sc = szene.neue_szene("selbsttest")
    sc.frame_start, sc.frame_end = 1, 46
    kulisse.himmel("#11212f", "#070f23", name="Nacht"); kulisse.boden("#232c34", "Nacht"); licht.stimmung("nacht")
    kulisse.laterne("T", 1.4)
    rig = figur.baue_hauptfigur("Erzaehler")
    bewegung.baue_alle(rig)
    bewegung.laufe(rig, -0.8, -0.26, 1, 46)
    cam = kamera.anlegen()
    kamera.halten(cam, 1, 46, 0.2, 1.9, 6.0, zoom_pct_s=3.0)
    return sc, rig, cam

def kopf_groesser(sc, rig, cam):
    for n in ("CH_Erzaehler.Kopf", "CH_Erzaehler.Kopf_Kontur"):
        o = bpy.data.objects[n]; c = sum((v.co for v in o.data.vertices), o.data.vertices[0].co * 0) / len(o.data.vertices)
        for v in o.data.vertices: v.co = c + (v.co - c) * 1.15
def mantel_umfaerben(sc, rig, cam): bpy.data.objects["CH_Erzaehler.Oberteil"].data.materials[0] = material.papier("Falsch_Gruen", "#2f7a3c")
def gesicht_veraendern(sc, rig, cam):
    for v in bpy.data.objects["FA_Erzaehler.Auge.L"].data.vertices: v.co.z += 0.03
def verzerren(sc, rig, cam):
    rig.scale = (1.0, 1.0, 1.25); rig.keyframe_insert("scale", frame=1)        # als Schluesselbild, sonst setzt die Animation den Wert zurueck
def schweben(sc, rig, cam): bpy.data.objects["PR_Laterne_T.Mast"].location.z += 0.4
def schatten_weg(sc, rig, cam): bpy.data.objects.remove([c for c in rig.children if c.name.startswith("FX_Schatten")][0])
def kamera_kippen(sc, rig, cam): cam.rotation_euler = (math.radians(90), math.radians(3), 0)
def glanzmaterial(sc, rig, cam):
    m = bpy.data.materials.new("MA_Papier_Glanz"); m.node_tree.nodes.clear()
    n = m.node_tree.nodes.new("ShaderNodeBsdfPrincipled"); o = m.node_tree.nodes.new("ShaderNodeOutputMaterial"); m.node_tree.links.new(n.outputs[0], o.inputs[0])
    bpy.data.objects["CH_Erzaehler.Oberteil"].data.materials[0] = m
def schlagschatten(sc, rig, cam): [setattr(o.data, "use_shadow", True) for o in sc.objects if o.type == "LIGHT"]
def querformat(sc, rig, cam): sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
def gleiten(sc, rig, cam):
    rig.animation_data.nla_tracks.remove(rig.animation_data.nla_tracks[0])
def gelenk(sc, rig, cam):
    figur.drehe(rig, "bein.L", 95.0); rig.animation_data.nla_tracks.remove(rig.animation_data.nla_tracks[0])
    rig.animation_data_clear(); figur.drehe(rig, "bein.L", 95.0)
def doppeltes_licht(sc, rig, cam): bpy.data.node_groups["NG_Szenenlicht"].copy()
def zwei_muender(sc, rig, cam):
    o = bpy.data.objects["FA_Erzaehler.Mund_O"]; o.hide_render = o.hide_viewport = False
def keine_stimmung(sc, rig, cam): del sc["studio_stimmung"]
def falscher_name(sc, rig, cam): bpy.data.objects["PR_Laterne_T.Mast"].name = "Cube.001"
def flimmerlage(sc, rig, cam): bpy.data.objects["CH_Erzaehler.Arm_L"].location.y = bpy.data.objects["CH_Erzaehler.Oberteil"].location.y
def kamera_zu_weit(sc, rig, cam): cam.data.lens = 12.0; cam.data.animation_data_clear()

FAELLE = [("Kopf 15 % größer (falsche Proportion)", kopf_groesser, "Figuren"), ("Oberteil umgefärbt (Kleidung verändert)", mantel_umfaerben, "Figuren"),
          ("Auge verschoben (Gesicht verändert)", gesicht_veraendern, "Figuren"), ("Figur in die Höhe gezogen (verzerrt)", verzerren, "Figuren"),
          ("Laterne 40 cm angehoben (schwebt)", schweben, "Schwebende"), ("Bodenschatten gelöscht", schatten_weg, "Figuren"),
          ("Kamera 3 Grad gekippt", kamera_kippen, "Kamera"), ("Kamera viel zu weit (12 mm)", kamera_zu_weit, "Kamera"),
          ("Glanz-Shader auf dem Oberteil", glanzmaterial, "Materialien"), ("Lampe wirft Schlagschatten", schlagschatten, "Licht"),
          ("Querformat 1920×1080", querformat, "Technik"), ("Figur gleitet ohne Gehbewegung", gleiten, "Bewegungen"),
          ("Bein um 95 Grad verdreht", gelenk, "Bewegungen"), ("Zweite Szenenlicht-Gruppe (uneinheitliches Licht)", doppeltes_licht, "Licht"),
          ("Zwei Münder gleichzeitig sichtbar", zwei_muender, "Figuren"), ("Keine Lichtstimmung gesetzt", keine_stimmung, "Licht"),
          ("Objekt heißt 'Cube.001'", falscher_name, "Namenssystem"), ("Arm in gleicher Tiefe wie Oberteil", flimmerlage, "Flimmergefahr")]

sc, rig, cam = baue()
basis = pruefung.pruefe(sc, "Selbsttest")
zeilen, alle_ok = [], basis["ergebnis"] != "durchgefallen"
for titel, fehler, erwartet in FAELLE:
    sc, rig, cam = baue()
    fehler(sc, rig, cam)
    e = pruefung.pruefe(sc, "Selbsttest")
    treffer = [p for p in e["pruefungen"] if p["titel"].startswith(erwartet) and p["status"] != "ok"]
    ok = bool(treffer)
    alle_ok &= ok
    text = treffer[0]["meldungen"][0]["text"] if ok else "NICHT ERKANNT"
    zeilen.append((titel, erwartet, "ja" if ok else "NEIN", text[:150]))
md = ["# Selbsttest der Szenenprüfung", "", f"- Zeitpunkt: {time.strftime('%Y-%m-%d %H:%M:%S')}", f"- Blender: {bpy.app.version_string}",
      f"- Fehlerfreie Ausgangsszene: **{basis['ergebnis']}**", f"- Eingebaute Fehler erkannt: **{sum(z[2] == 'ja' for z in zeilen)} von {len(zeilen)}**", "",
      "| Eingebauter Fehler | Zuständige Prüfung | erkannt | Meldung |", "|---|---|---|---|"] + [f"| {a} | {b} | {c} | {d} |" for a, b, c, d in zeilen]
ziel = konfig.WURZEL / "qa" / "berichte" / "selbsttest.md"
ziel.write_text("\n".join(md) + "\n", encoding="utf-8")
print("SELBSTTEST basis:", basis["ergebnis"], "| erkannt", sum(z[2] == "ja" for z in zeilen), "von", len(zeilen), "| nicht erkannt:", [z[0] for z in zeilen if z[2] != "ja"])
if basis["ergebnis"] == "durchgefallen":
    print("BASISFEHLER", [m["text"] for p in basis["pruefungen"] for m in p["meldungen"]])
sys.exit(0 if alle_ok else 1)
