"""Pruefungen Version 4.2 (zusaetzlich zu den Pruefungen aus 4.1). Braucht bpy.

- Beschriftung: Ragt eine Schrift ueber ihr Schild? Verdeckt etwas (Blumenkasten, Markise, Lampe ...) einen Teil
  der Schrift? (Strahlen aus mehreren Blickrichtungen auf ein Raster ueber jeder Schrift.)
- Schrift im Bild: In welchen Bildern ist eine Schrift nur teilweise im Bild (am Bildrand angeschnitten)?
- Bildrahmen: Sind in Ganzkoerper-Einstellungen Kopf und beide Fuesse jeder genannten Figur in jedem Bild ganz zu sehen?
  Wie viel der Bildhoehe nehmen die Figuren ein, wie viel leerer Boden liegt darunter?
- Lauf: Kontakte, Schrittabstaende, Schritte pro Sekunde, Fussgeschwindigkeit beim Abheben/Aufsetzen, Beinstreckung,
  Knie, Flugphasen - gemessen an der fertigen, ausgewerteten Figur (dieselbe Messung fuer 4.1 und 4.2).
- Schnitte: Achsensprung (zwei Figuren tauschen an einem Schnitt die Bildseite) und Sprungschnitt (fast gleiche
  Einstellung vor und nach dem Schnitt).
Alle Ergebnisse sind GEMESSEN; ob etwas gut aussieht, sagt erst der Blick auf die Bilder.
"""
import math

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ANKLE_Z = 0.04


# --------------------------------------------------------------------------- Beschriftung
def schriften(scene):
    return [o for o in scene.objects if o.get("v42_schild") is not None]


def _bbox(ob):
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    return (min(p.x for p in bb), max(p.x for p in bb), min(p.y for p in bb), max(p.y for p in bb),
            min(p.z for p in bb), max(p.z for p in bb))


def pruefe_schrift(rep, scene, richtungen=((0, 4), (0, 24), (-30, 6), (30, 6)), nx=28, nz=8):
    deps = bpy.context.evaluated_depsgraph_get()
    ergebnis = {}
    for ob in schriften(scene):
        x0, x1, y0, _, z0, z1 = _bbox(ob)
        sx0, sx1, sz0, sz1 = ob["v42_schild"]
        rand = min(x0 - sx0, sx1 - x1, z0 - sz0, sz1 - z1)
        eintrag = {"rand_cm": round(rand * 100, 1), "verkleinert": ob.get("v42_skaliert", 1.0), "verdeckt_prozent": {}}
        if rand < 0.005:
            rep.add("Beschriftung", "FEHLER", f"{ob.name}: Schrift ragt ueber ihr Schild ({rand * 100:.1f} cm Rand)", ob.name)
        for az, el in richtungen:
            a, e = math.radians(az), math.radians(el)
            d = Vector((-math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), -math.sin(e)))
            n, treffer = 0, {"fassade": 0, "strassenmoebel": 0}
            wer = set()
            for i in range(nx):
                for j in range(nz):
                    p = Vector((x0 + (x1 - x0) * (i + 0.5) / nx, y0 - 0.001, z0 + (z1 - z0) * (j + 0.5) / nz))
                    o = p - d * 6.0
                    hit, loc, _, _, hob, _ = scene.ray_cast(deps, o, d, distance=6.5)
                    n += 1
                    if hit and (loc - o).length < 6.0 - 0.004 and hob.name != ob.name:
                        treffer["fassade" if hob.name.startswith("ENV_") else "strassenmoebel"] += 1
                        wer.add(hob.name)
            eintrag["verdeckt_prozent"][f"{az}/{el}"] = {k: round(100.0 * v / n, 1) for k, v in treffer.items()}
            eintrag.setdefault("verdeckt_durch", {})[f"{az}/{el}"] = sorted(wer)
        werte = eintrag["verdeckt_prozent"]
        fassade = max(v["fassade"] for v in werte.values())
        frontal = max(werte[f"{az}/{el}"]["strassenmoebel"] for az, el in richtungen if az == 0)
        schraeg = max(v["strassenmoebel"] for v in werte.values())
        durch = sorted({n_ for v in eintrag["verdeckt_durch"].values() for n_ in v})
        if fassade > 1.0:
            rep.add("Beschriftung", "FEHLER", f"{ob.name}: von Teilen der Fassade zu {fassade} % verdeckt ({', '.join(durch)})", ob.name)
        elif frontal > 1.0:
            rep.add("Beschriftung", "WARNUNG", f"{ob.name}: von vorn zu {frontal} % von Strassenmoebeln verdeckt ({', '.join(durch)})", ob.name)
        elif schraeg > 1.0:
            rep.add("Beschriftung", "INFO", f"{ob.name}: nur von schraeg (30 Grad) zu {schraeg} % hinter {', '.join(durch)} - "
                                            f"haengt vom Kamerawinkel ab, wird je Einstellung geprueft", ob.name)
        ergebnis[ob.name] = eintrag
    if ergebnis and not any(it["status"] in ("FEHLER", "WARNUNG") and it["pruefung"] == "Beschriftung" for it in rep.items):
        rep.ok("Beschriftung", f"{len(ergebnis)} Schriften: alle mit Rand im Schild, nichts an der Fassade verdeckt sie, "
                               f"von vorn auch keine Strassenmoebel")
    return ergebnis


def schrift_im_bild(scene, cam, f0, f1, schritt=1):
    """Je Bild die Schriften, die nur teilweise im Bild sind (Ecken teils innen, teils aussen)."""
    obs = schriften(scene)
    teil = {}
    for f in range(f0, f1 + 1, schritt):
        scene.frame_set(f)
        for ob in obs:
            x0, x1, y0, _, z0, z1 = _bbox(ob)
            ecken = [Vector((x, y0, z)) for x in (x0, x1) for z in (z0, z1)]
            pr = [world_to_camera_view(scene, cam, p) for p in ecken]
            drin = [0 <= p.x <= 1 and 0 <= p.y <= 1 and p.z > 0 for p in pr]
            if any(drin) and not all(drin):
                teil.setdefault(f, []).append(ob.name)
            elif not any(drin) and all(p.z > 0 for p in pr):
                xs, ys = [p.x for p in pr], [p.y for p in pr]
                if min(xs) < 1 and max(xs) > 0 and min(ys) < 1 and max(ys) > 0:       # Bildrand schneidet mitten durch
                    teil.setdefault(f, []).append(ob.name)
    return teil


def pruefe_schrift_im_bild(rep, scene, cam, f0, f1, schnitte, namen=None):
    teil = schrift_im_bild(scene, cam, f0, f1)
    grenzen = [f0] + list(schnitte) + [f1 + 1]
    ergebnis = []
    for i in range(len(grenzen) - 1):
        a, b = grenzen[i], grenzen[i + 1] - 1
        bilder = [f for f in range(a, b + 1) if f in teil]
        name = namen[i] if namen and i < len(namen) else f"Einstellung {i + 1}"
        ergebnis.append({"einstellung": name, "von": a, "bis": b, "angeschnitten_bilder": len(bilder),
                         "schriften": sorted({n for f in bilder for n in teil[f]})})
        if bilder:
            anteil = len(bilder) / (b - a + 1)
            rep.add("Schrift im Bild", "WARNUNG" if anteil > 0.25 else "INFO",
                    f"{name} (Bild {a}-{b}): {', '.join(ergebnis[-1]['schriften'])} in {len(bilder)} von {b - a + 1} Bildern "
                    f"am Bildrand angeschnitten", bild=bilder[0])
    if not teil:
        rep.ok("Schrift im Bild", "keine Schrift am Bildrand angeschnitten")
    return ergebnis


# --------------------------------------------------------------------------- Bildrahmen
def pruefe_rahmen(rep, scene, cam, einstellungen, rand=0.004):
    """einstellungen: Liste (name, f0, f1, [darsteller]) fuer Ganzkoerper-Einstellungen."""
    from .kamera42 import figurpunkte
    ergebnis = []
    for name, f0, f1, ds in einstellungen:
        fehler, anteile, boeden = [], [], []
        for f in range(f0, f1 + 1):
            scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            q = cam.evaluated_get(deps).matrix_world.to_quaternion()
            oben, unten = -1.0, 2.0
            for d in ds:
                for art, p, rx, rz in figurpunkte(d, deps, kopf_rand=1.25):
                    pts = [p] if art == "fuss" else [p + q @ Vector((rx, 0, 0)), p - q @ Vector((rx, 0, 0)), p + q @ Vector((0, rz, 0))]
                    for pp in pts:
                        c = world_to_camera_view(scene, cam, pp)
                        if not (rand <= c.x <= 1 - rand and rand <= c.y <= 1 - rand and c.z > 0):
                            fehler.append((f, d.cid, art))
                        oben, unten = max(oben, c.y), min(unten, c.y)
            anteile.append(oben - unten)
            boeden.append(unten)
        n = f1 - f0 + 1
        e = {"einstellung": name, "von": f0, "bis": f1, "figuren_anteil_mittel": round(sum(anteile) / n, 3),
             "boden_unten_mittel": round(sum(boeden) / n, 3), "bilder_mit_fehler": len({f for f, _, _ in fehler})}
        ergebnis.append(e)
        if fehler:
            f, cid, art = fehler[0]
            rep.add("Bildrahmen", "FEHLER", f"{name}: {e['bilder_mit_fehler']} Bild(er), in denen {art} von {cid} nicht ganz im Bild ist", bild=f)
        else:
            rep.ok("Bildrahmen", f"{name} (Bild {f0}-{f1}): Koepfe und Fuesse aller {len(ds)} Figuren in jedem Bild ganz zu sehen; "
                                 f"Figuren {e['figuren_anteil_mittel'] * 100:.0f} % der Bildhoehe, Boden darunter "
                                 f"{e['boden_unten_mittel'] * 100:.0f} %")
    return ergebnis


# --------------------------------------------------------------------------- Lauf
def lauf_messen(scene, rig, f0, f1, gz):
    """Misst einen Lauf an der ausgewerteten Figur. Gibt Kennzahlen und Bild-fuer-Bild-Werte zurueck."""
    beinlaenge = {s: (rig.data.bones[f"leg_upper.{s}"].length + rig.data.bones[f"leg_lower.{s}"].length) * rig.scale.z for s in "LR"}
    roh = []
    for f in range(f0 - 1, f1 + 2):
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        re = rig.evaluated_get(deps)
        mw = re.matrix_world
        vor = (mw.to_3x3() @ Vector((0, -1, 0))).normalized()
        e = {"f": f, "koerper": mw.translation.copy(), "vor": vor}
        for s in "LR":
            fuss = mw @ re.pose.bones[f"foot.{s}"].head
            h = mw @ re.pose.bones[f"leg_upper.{s}"].head
            k = mw @ re.pose.bones[f"leg_upper.{s}"].tail
            a = mw @ re.pose.bones[f"leg_lower.{s}"].tail
            achse = (a - h).normalized()
            quer = (k - h) - achse * (k - h).dot(achse)
            e[s] = {"p": fuss, "hoehe": fuss.z - gz - ANKLE_Z, "streckung": (a - h).length / beinlaenge[s], "knie_vor": quer.dot(vor)}
        roh.append(e)
    kontakte, abheben = {"L": [], "R": []}, {"L": [], "R": []}
    v_auf, v_ab, v_max, flug, streck, knie_rueck, knie_wechsel = [], [], 0.0, 0, 0.0, 0, 0
    reihe = {"bild": [], "hoehe_L": [], "hoehe_R": [], "v_L": [], "v_R": [], "v_koerper": [], "streckung_L": [], "streckung_R": [],
             "knie_L": [], "knie_R": []}
    knie_gestreckt = 0
    for i in range(1, len(roh) - 1):
        e, vorher = roh[i], roh[i - 1]
        reihe["bild"].append(e["f"])
        reihe["v_koerper"].append(round((e["koerper"] - vorher["koerper"]).length * 1000, 1))
        luft = 0
        for s in "LR":
            boden, boden_v = e[s]["hoehe"] < 0.006, vorher[s]["hoehe"] < 0.006
            v = (e[s]["p"] - vorher[s]["p"])
            vh = math.hypot(v.x, v.y) * 1000
            reihe[f"hoehe_{s}"].append(round(e[s]["hoehe"] * 1000, 1))
            reihe[f"v_{s}"].append(round(vh, 1))
            reihe[f"streckung_{s}"].append(round(e[s]["streckung"], 3))
            reihe[f"knie_{s}"].append(round(e[s]["knie_vor"] * 1000, 1))
            v_max = max(v_max, vh)
            if boden and not boden_v:
                kontakte[s].append(e["f"])
                v_auf.append(vh)
            if not boden and boden_v:
                abheben[s].append(e["f"])
                v_ab.append(vh)
            luft += not boden
            streck = max(streck, e[s]["streckung"])
            if e[s]["knie_vor"] < -0.003:
                knie_rueck += 1
            if abs(e[s]["knie_vor"]) <= 0.003:
                knie_gestreckt += 1
            if e[s]["knie_vor"] * vorher[s]["knie_vor"] < 0 and min(abs(e[s]["knie_vor"]), abs(vorher[s]["knie_vor"])) > 0.003:
                knie_wechsel += 1                                  # echtes Umklappen vorn <-> hinten
        flug += luft == 2
    alle = sorted(kontakte["L"] + kontakte["R"])
    abst = [b - a for a, b in zip(alle, alle[1:])]
    mitte = abst[1:-2] if len(abst) > 4 else abst
    takt = sum(mitte) / len(mitte) if mitte else 0
    return {"kontakte": kontakte, "abheben": abheben, "schrittabstaende": abst, "kleinster_abstand": min(abst) if abst else None,
            "takt_bilder": round(takt, 2), "schritte_pro_s": round(30.0 / takt, 2) if takt else None,
            "fuss_v_aufsetzen_mm": round(max(v_auf), 1) if v_auf else None, "fuss_v_abheben_mm": round(max(v_ab), 1) if v_ab else None,
            "fuss_v_max_mm": round(v_max, 1), "flugbilder": flug, "bein_streckung_max": round(streck, 3),
            "knie_rueckwaerts": knie_rueck, "knie_wechsel": knie_wechsel, "knie_gestreckt_bilder": knie_gestreckt, "reihe": reihe}


def pruefe_lauf(rep, scene, d, f0, f1):
    m = lauf_messen(scene, d.rig, f0, f1, d.z0)
    txt = (f"{d.cid}: {m['schritte_pro_s']} Schritte/s (alle {m['takt_bilder']} Bilder), Schrittabstaende {m['schrittabstaende']}, "
           f"kleinster {m['kleinster_abstand']} Bilder; Fuss beim Aufsetzen hoechstens {m['fuss_v_aufsetzen_mm']} mm/Bild, beim Abheben "
           f"{m['fuss_v_abheben_mm']} mm/Bild; Bein hoechstens {m['bein_streckung_max'] * 100:.0f} % gestreckt; Knie "
           f"{m['knie_rueckwaerts']}x rueckwaerts, {m['knie_wechsel']} Wechsel")
    probleme = []
    if m["kleinster_abstand"] is not None and m["kleinster_abstand"] < 5:
        probleme.append(f"Fuesse setzen nur {m['kleinster_abstand']} Bilder nacheinander auf")
    if m["knie_rueckwaerts"] or m["knie_wechsel"]:
        probleme.append("Knie knickt rueckwaerts oder wechselt die Richtung")
    if m["bein_streckung_max"] > 1.03:
        probleme.append("Bein ueberstreckt")
    if (m["fuss_v_aufsetzen_mm"] or 0) > 45 or (m["fuss_v_abheben_mm"] or 0) > 45:
        probleme.append("Fuss setzt mit Schwung auf oder reisst beim Abheben los")
    if probleme:
        rep.add("Lauf", "FEHLER", "; ".join(probleme) + " - " + txt, d.cid)
    else:
        rep.ok("Lauf", txt)
    return m


# --------------------------------------------------------------------------- Schnitte
def pruefe_schnitte(rep, scene, cam, darsteller, schnitte):
    ergebnis = []
    for c in schnitte:
        lage = []
        for f in (c - 1, c):
            scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            mw = cam.evaluated_get(deps).matrix_world
            blick = (mw.to_3x3() @ Vector((0, 0, -1))).normalized()
            sicht = {}
            for d in darsteller:
                p = world_to_camera_view(scene, cam, d.kopf_welt(deps))
                if 0.03 <= p.x <= 0.97 and 0.0 <= p.y <= 1.0 and p.z > 0:
                    sicht[d.cid] = p.x
            hoehe = cam.data.dof.focus_distance * 36.0 / cam.data.lens
            lage.append((blick, sicht, hoehe))
        winkel = math.degrees(lage[0][0].angle(lage[1][0]))
        groesse = max(lage[0][2], lage[1][2]) / max(1e-6, min(lage[0][2], lage[1][2]))
        beide = sorted(set(lage[0][1]) & set(lage[1][1]))
        tausch = [(a, b) for i, a in enumerate(beide) for b in beide[i + 1:]
                  if (lage[0][1][a] - lage[0][1][b]) * (lage[1][1][a] - lage[1][1][b]) < 0]
        e = {"schnitt": c, "winkel_grad": round(winkel, 1), "groesse_faktor": round(groesse, 2), "seitentausch": tausch}
        ergebnis.append(e)
        if tausch:
            rep.add("Schnitte", "WARNUNG", f"Schnitt bei Bild {c}: Achsensprung - {tausch} tauschen die Bildseite", bild=c)
        if winkel < 12 and groesse < 1.25:
            rep.add("Schnitte", "WARNUNG", f"Schnitt bei Bild {c}: fast gleiche Einstellung ({winkel:.0f} Grad, Groesse x{groesse:.2f}) - Sprungschnitt", bild=c)
    if not any(it["pruefung"] == "Schnitte" and it["status"] != "OK" for it in rep.items):
        rep.ok("Schnitte", f"{len(schnitte)} Schnitte: kein Achsensprung, kein Sprungschnitt (Winkel {min(e['winkel_grad'] for e in ergebnis):.0f}-"
                           f"{max(e['winkel_grad'] for e in ergebnis):.0f} Grad oder Groessenwechsel)")
    return ergebnis


# --------------------------------------------------------------------------- Kopfdrehung (korrigiert)
def pruefe_kopfdrehung(rep, scene, darsteller, grenze=50.0):
    """Wie die Kopfdrehungs-Pruefung aus 4.1, aber richtig gerechnet: Ein Quaternion und sein Negatives sind dieselbe
    Drehung; die 4.1-Pruefung meldete beim Durchgang durch 180 Grad Weltdrehung faelschlich ~358 Grad."""
    for d in darsteller:
        rig, prev, schlecht, groesste = d.rig, None, [], 0.0
        for f in range(scene.frame_start, scene.frame_end + 1):
            scene.frame_set(f)
            deps = bpy.context.evaluated_depsgraph_get()
            re = rig.evaluated_get(deps)
            q = (re.matrix_world @ re.pose.bones["head"].matrix).to_quaternion()
            if prev is not None:
                w = math.degrees(prev.rotation_difference(q).angle)
                w = min(w, 360.0 - w)
                groesste = max(groesste, w)
                if w > grenze:
                    schlecht.append(f)
            prev = q
        if schlecht:
            rep.add("Kopfdrehung", "WARNUNG", f"{d.cid}: Kopf dreht mehr als {grenze:.0f} Grad in einem Bild ({len(schlecht)} Bilder)", rig.name, schlecht[0])
        else:
            rep.ok("Kopfdrehung", f"{d.cid}: groesste Kopfdrehung von Bild zu Bild {groesste:.1f} Grad (richtig gerechnet)")
