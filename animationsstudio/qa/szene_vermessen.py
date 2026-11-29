"""szene_vermessen.py – vermisst eine gespeicherte Szene Bild fuer Bild aus Sicht der Kamera (laeuft in Blender).

    blender -b SZENE.blend -P qa/szene_vermessen.py -- --aus ERGEBNIS.json [--schritt 1] [--polygone 405,410]

Je Bild: Kameraausschnitt (Mitte x/z, Bildhoehe) und Kameratempo; je Figur und Monster:
    kopf      Kopf bzw. Gesicht als Kasten im Bild (Anteile der Bildbreite/-hoehe, 0/0 = links oben) und sichtbarer Anteil
    kopfumriss  (Auftrag 12) der TATSAECHLICHE Aussenumriss des Kopfes samt allem, was am Kopf sitzt: Muetze, Bommel, Hut, Kapuze,
              Haare, Hoerner, Ohren, Kranz, Accessoires. Gemessen an den Eckpunkten der Teile – nicht an einem Namen. Es zaehlen
                  1. alle in diesem Bild sichtbaren Teile am Knochen "kopf" und an seinen Unterknochen (z. B. "haar", "zunge"),
                  2. die DECKEND sind (durchscheinende Effekte wie Atemwolke, Augenschein oder Wangenschatten haben keine feste
                     Kontur: Material mit surface_render_method "BLENDED"),
                  3. und davon nur, was AUF KOPFHOEHE ODER DARUEBER liegt (oberhalb der Kinnlinie = Unterkante von "kopf"). Was vom
                     Kopf am Koerper herabhaengt (langes Haar, Bart, Zunge), verlaesst jede naehere Einstellung zusammen mit dem
                     Koerper und ist kein Anschnitt des Kopfes.
              Dazu kopfumriss_sichtbar (Flaechenanteil im Bild) und kopfumriss_rand: je Bildkante, ueber die der Umriss hinausragt,
              das Teil mit dem groessten Ueberstand und der Ueberstand in Bildpunkten (bei 1080 x 1920). Rohmaterial fuer die
              Regel "kopfumriss" in qa/videoanalyse.py. "kopf" selbst bleibt unveraendert, damit alle aelteren Regeln gleich rechnen.
    augen     Augaepfel der Monster als Kaesten
    koerper   alle Teile zusammen als Kasten und sichtbarer Anteil
    wurzel_x  Ort der Figur auf der Buehne (Meter)
    punkte    Bildlage aller Teilmittelpunkte (fuer Bewegungstempo und Ruckanalyse)
    fuesse    je Bein (bein.L/bein.R) in Metern auf der Buehne: "kontakt" = der Punkt der Fusssohle, der in Ruhehaltung genau unter dem
              Hueftgelenk liegt (diesen Punkt halten die Gangarten mit Bodenkontakt fest), "tiefster" = tiefster Punkt aller Teile des
              Beins (Ferse oder Spitze) – Rohmaterial fuer die Pruefung auf Rutschen und Eintauchen in den Boden
    mimik     (nur Monster, Auftrag 10) Staerke jedes Mimik-Formschluessels in diesem Bild, z. B. {"zorn": 1.0, "lauern": 0.0}
              – Rohmaterial fuer die Pruefung auf erstarrte Gesichter in Grossaufnahmen (fehlt bei Monstern ohne Mimik)
--polygone: fuer die genannten Bilder zusaetzlich die Umrisse der Gesichtsteile jedes Monsters in Bildpunkten
            (Gesicht, Falten, Augenringe, Augaepfel) – Rohmaterial fuer qa/gesichtsdetails.py.
Das Ergebnis ist Rohmaterial fuer qa/videoanalyse.py; es bewertet nichts.
"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
from studio import konfig  # noqa: E402


def argumente():
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return {"aus": a[a.index("--aus") + 1], "schritt": int(a[a.index("--schritt") + 1]) if "--schritt" in a else 1,
            "polygone": [int(x) for x in a[a.index("--polygone") + 1].split(",")] if "--polygone" in a else []}


def im_bild(cam, p):
    c = cam.matrix_world.translation
    abstand = max(1e-6, p.y - c.y)
    h = konfig.SENSOR_HOEHE / cam.data.lens * abstand
    return 0.5 + (p.x - c.x) / (h * konfig.BREITE / konfig.HOEHE), 0.5 - (p.z - c.z) / h


def kasten(cam, objekte):
    xs, ys = [], []
    for o in objekte:
        if o.type != "MESH" or o.hide_render:
            continue
        m = o.matrix_world
        for v in o.data.vertices:
            x, y = im_bild(cam, m @ v.co)
            xs.append(x); ys.append(y)
    if not xs:
        return None
    return [min(xs), min(ys), max(xs), max(ys)]


def sichtbar(k):
    """Anteil der Kastenflaeche innerhalb des Bildes."""
    if not k:
        return None
    w, h = k[2] - k[0], k[3] - k[1]
    if w <= 0 or h <= 0:
        return 0.0
    ix = max(0.0, min(1.0, k[2]) - max(0.0, k[0]))
    iy = max(0.0, min(1.0, k[3]) - max(0.0, k[1]))
    return round(ix * iy / (w * h), 4)


def familie(o):
    out = []
    for c in o.children:
        out.append(c)
        out += familie(c)
    return out


def kopf_knochen(rig):
    """Namen des Knochens "kopf" und aller seiner Unterknochen (leer, wenn das Skelett keinen Kopfknochen hat)."""
    kn = rig.data.bones.get("kopf")
    return ({"kopf"} | {c.name for c in kn.children_recursive}) if kn else set()


def knochen_von(teil, rig):
    """Knochen, an dem ein Teil haengt – auch mittelbar (Gesichtsteile haengen am Gesicht, das Gesicht am Kopfknochen)."""
    o = teil
    while o is not None and o.parent is not None:
        if o.parent == rig:
            return o.parent_bone if o.parent_type == "BONE" else None
        o = o.parent
    return None


def deckend(teil):
    """Hat das Teil eine feste Kontur? Durchscheinende Materialien (material.fleck, material.schein ...: weiche Wolken und Lichtscheine)
    setzen surface_render_method "BLENDED"; Papier und Verlaeufe sind deckend."""
    mats = [sl.material for sl in teil.material_slots if sl.material]
    return not mats or any(getattr(m, "surface_render_method", "DITHERED") != "BLENDED" for m in mats)


def kopfumriss(cam, kopfteile, kinn=None):
    """Aussenumriss aller sichtbaren, deckenden Kopfteile: Kasten und je Bildkante das am weitesten hinausragende Teil.
    Gemessen wird an den Eckpunkten jedes Teils (wie kasten()); verborgene Teile (hide_render, z. B. ein anderer Mund) zaehlen nicht.
    kinn = Unterkante des Kopfes im Bild (Bildanteil): Eckpunkte darunter (herabhaengendes Haar, Bart, Zunge) zaehlen nicht."""
    gesamt, rand = None, {}
    for t in kopfteile:
        if t.type != "MESH" or t.hide_render or not deckend(t):
            continue
        m = t.matrix_world
        pts = [im_bild(cam, m @ v.co) for v in t.data.vertices]
        if kinn is not None:
            pts = [q for q in pts if q[1] <= kinn + 1e-6]
        if not pts:
            continue
        k = [min(q[0] for q in pts), min(q[1] for q in pts), max(q[0] for q in pts), max(q[1] for q in pts)]
        gesamt = k[:] if gesamt is None else [min(gesamt[0], k[0]), min(gesamt[1], k[1]), max(gesamt[2], k[2]), max(gesamt[3], k[3])]
        for kante, px in (("links", -k[0] * konfig.BREITE), ("oben", -k[1] * konfig.HOEHE), ("rechts", (k[2] - 1.0) * konfig.BREITE), ("unten", (k[3] - 1.0) * konfig.HOEHE)):
            if px > 0 and px > rand.get(kante, ("", 0.0))[1]:
                rand[kante] = (t.name.split(".", 1)[-1], px)
    return gesamt, {kante: [name, round(px, 1)] for kante, (name, px) in rand.items()}


def fuesse_vorbereiten(rig):
    """Ruhegeometrie der Beine: Bodenpunkt unter dem Hueftgelenk (Skelett-Raum) und die Teile je Bein."""
    arm = rig.data
    if "bein.L" not in arm.bones:
        return {}
    alt = arm.pose_position
    arm.pose_position = "REST"
    bpy.context.view_layer.update()
    inv = rig.matrix_world.inverted()
    out = {}
    for s in ("L", "R"):
        k = f"bein.{s}"
        teile = [o for o in familie(rig) if o.type == "MESH" and (not o.hide_render or o.get("erscheint_ab")) and o.parent_type == "BONE" and o.parent_bone == k]   # erscheint_ab: Monster tritt spaeter auf (studio/regie.py)
        if teile:
            unten = min((inv @ (o.matrix_world @ v.co)).z for o in teile for v in o.data.vertices)
            h = arm.bones[k].head_local
            out[s] = {"knochen": k, "punkt": Vector((h.x, h.y, unten)), "teile": teile}
    arm.pose_position = alt
    bpy.context.view_layer.update()
    return out


def fuesse(rig, info):
    out = {}
    for s, i in info.items():
        pb, b = rig.pose.bones[i["knochen"]], rig.data.bones[i["knochen"]]
        k = rig.matrix_world @ (pb.matrix @ b.matrix_local.inverted() @ i["punkt"])
        t = min((o.matrix_world @ v.co for o in i["teile"] for v in o.data.vertices), key=lambda q: q.z)
        out[s] = {"kontakt": [round(k.x, 4), round(k.z, 4)], "tiefster": [round(t.x, 4), round(t.z, 4)]}
    return out


def mimik(rig):
    """Werte der Mimik-Formschluessel (studio/mimik.py) im aktuellen Bild: {Ausdruck: hoechster Wert ueber alle Gesichtsteile}."""
    out = {}
    for t in familie(rig):
        sk = t.data.shape_keys if t.type == "MESH" else None
        if sk is None:
            continue
        for kb in sk.key_blocks:
            if kb.name.startswith("Mimik_"):
                out[kb.name[6:]] = round(max(out.get(kb.name[6:], 0.0), kb.value), 3)
    return out


def polygone(cam, rig):
    """Umrisse (Bildpunkte) der Gesichtsteile eines Monsters, gruppiert nach Teilart."""
    out = {}
    for t in familie(rig):
        art = t.get("studio_teilart")
        if t.type != "MESH" or t.hide_render or art not in ("gesicht", "falten", "augenring", "augapfel"):
            continue
        m = t.matrix_world
        pts = [im_bild(cam, m @ v.co) for v in t.data.vertices]
        for poly in t.data.polygons:
            out.setdefault(art, []).append([[round(pts[i][0] * konfig.BREITE, 1), round(pts[i][1] * konfig.HOEHE, 1)] for i in poly.vertices])
    return out


def main():
    arg = argumente()
    daten = vermesse(bpy.context.scene, arg["schritt"], arg["polygone"])
    json.dump(daten, open(arg["aus"], "w", encoding="utf-8"))
    print("VERMESSEN", daten["szene"], len(daten["bilder"]), "Bilder ->", arg["aus"])


def vermesse(sc, schritt=1, polygon_bilder=()):
    """Vermisst die Szene Bild fuer Bild (auch aus anderen Skripten aufrufbar, z. B. skripte/12_geschichte_zu_storyboard.py)."""
    arg = {"schritt": schritt, "polygone": list(polygon_bilder)}
    cam = sc.camera
    figuren = [o for o in sc.objects if o.type == "ARMATURE" and o.get("studio_typ") in ("figur", "monster")]
    bilder = list(range(sc.frame_start, sc.frame_end + 1, arg["schritt"]))
    sc.frame_set(sc.frame_start)
    bein_info = {r.name: fuesse_vorbereiten(r) for r in figuren}
    kopf_kn = {r.name: kopf_knochen(r) for r in figuren}                 # Auftrag 12: Kopfumriss samt Kopfbedeckung
    daten = {"szene": sc.name, "datei": bpy.data.filepath, "bild0": sc.frame_start, "bild1": sc.frame_end, "fps": sc.render.fps, "bilder": []}
    for f in bilder:
        sc.frame_set(f)
        c = cam.matrix_world.translation
        h = konfig.SENSOR_HOEHE * konfig.KAMERA_ABSTAND / cam.data.lens
        eintrag = {"bild": f, "kamera": [round(c.x, 4), round(c.z, 4), round(h, 4)], "figuren": {}}
        for rig in figuren:
            teile = [t for t in familie(rig) if t.type == "MESH" and not t.name.startswith("FX_")]
            if rig.get("studio_typ") == "figur":
                kopfteile = [t for t in teile if t.name.endswith(".Kopf")]
                augen = []
            else:
                kopfteile = [t for t in teile if t.get("studio_teilart") == "gesicht"]
                augen = [t for t in teile if t.get("studio_teilart") == "augapfel"]
            k = kasten(cam, kopfteile)
            b = kasten(cam, teile)
            am_kopf = [t for t in teile if knochen_von(t, rig) in kopf_kn[rig.name]] if kopf_kn[rig.name] else kopfteile
            ku, ku_rand = kopfumriss(cam, am_kopf, kinn=k[3] if k else None)
            punkte = {}
            for t in teile:
                if t.hide_render:
                    continue
                mitte = t.matrix_world @ (sum((v.co for v in t.data.vertices), Vector()) / max(1, len(t.data.vertices)))
                x, y = im_bild(cam, mitte)
                punkte[t.name.split(".", 1)[-1]] = [round(x, 5), round(y, 5)]
            eintrag["figuren"][rig.name] = {
                "typ": rig.get("studio_typ"), "wurzel_x": round(rig.matrix_world.translation.x, 4), "tiefe": round(rig.matrix_world.translation.y, 3),
                "richtung": 1 if rig.scale.x >= 0 else -1,            # Blickrichtung (figur.richtung spiegelt ueber scale.x)
                "kopf": [round(v, 4) for v in k] if k else None, "kopf_sichtbar": sichtbar(k),
                "kopfumriss": [round(v, 4) for v in ku] if ku else None, "kopfumriss_sichtbar": sichtbar(ku), "kopfumriss_rand": ku_rand,
                "koerper": [round(v, 4) for v in b] if b else None, "koerper_sichtbar": sichtbar(b),
                "augen": [[round(v, 4) for v in ka] for ka in (kasten(cam, [a]) for a in augen) if ka],      # unsichtbare Augen (Monster noch nicht erschienen) fehlen
                "punkte": punkte,
                "fuesse": fuesse(rig, bein_info[rig.name]),
            }
            if rig.get("studio_typ") == "monster":
                eintrag["figuren"][rig.name]["mimik"] = mimik(rig)
        daten["bilder"].append(eintrag)
    if arg["polygone"]:
        daten["polygone"] = {}
        for f in arg["polygone"]:
            sc.frame_set(f)
            daten["polygone"][str(f)] = {r.name: polygone(cam, r) for r in figuren if r.get("studio_typ") == "monster"}
    return daten


if os.environ.get("SZENE_VERMESSEN_ALS_MODUL") != "1":          # als Skript (blender -P) laufen; beim Import nur die Funktionen bereitstellen
    main()
