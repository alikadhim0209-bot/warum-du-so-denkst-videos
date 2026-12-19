"""Pruefungen Version 4.5 - kommen zu allen bisherigen (4.1 bis 4.4) dazu. Braucht bpy.

- Gesicht:      Haende und Gegenstaende vor Gesichtern (Ergebnis des Gesichtsschutzes, gemessen am gerenderten Bild).
- Gesten:       Jede Geste einer gezeigten Figur muss am Schlagpunkt im Bild liegen, gross genug sein (Handhoehe im
                Bild) und darf nicht hinter etwas verschwinden.
- Glieder:      Beine und Arme duerfen nie laenger gestreckt sein als das Glied lang ist.
- Drehungen:    Koerperdrehung je Bild (Grenze 11 Grad) und abrupte Richtungswechsel im Lauf.
- Komposition:  Hoehe der Figuren im Hochformat, leerer Bildteil ueber den Koepfen, Lage der Gesichter.
- Passanten:    Jede Hintergrundfigur mit Taetigkeit muss wirklich zu sehen sein (Sichtstrahlen) und darf nie stoeren.
- Dialog:       Wer spricht, ist im Bild, sein Gesicht ist zu sehen und er ist der angesprochenen Figur zugewandt.
- Gleichzeitig: Keine zwei Figuren beginnen dieselbe Reaktion im selben Bild (Roboterwirkung).
"""
import math

import bpy
from mathutils import Vector

from ..v3.motion3 import wrap
from ..v42 import kamera42
from ..v44 import leben44
from . import motion45, schutz45


def _kam(scene, cam, f):
    scene.frame_set(f)
    mw = cam.matrix_world
    return mw.translation.copy(), mw.to_quaternion(), cam.data.lens


def _einst_bei(einst, f):
    return next((x for x in einst if x.von <= f <= x.bis), None)


def pruefe_gesicht(rep, befunde, protokoll):
    verst = [b for b in befunde if b["verstoss"]]
    erlaubt = [b for b in befunde if not b["verstoss"] and b["erlaubt"]]
    ueber = [k for k in protokoll if k.get("entscheidung", "").startswith("uebernommen")]
    zurueck = [k for k in protokoll if k.get("entscheidung", "").startswith("zurueck")]
    gruppen = schutz45._gruppen(befunde)
    for g in gruppen:
        b = max(g["befunde"], key=lambda b: max(b["augen"], b["mund"]))
        durch = ", ".join(sorted({f"{x[0]} {x[3]}" for x in b["durch"]}))
        rep.add("Gesicht 4.5", "FEHLER" if (b["augen"] > 0.35 or b["mund"] > 0.5) else "WARNUNG",
                f"{g['figur']}: Gesicht verdeckt in Bild {g['von']}-{g['bis']} (Augen {b['augen']:.0%}, Mund {b['mund']:.0%}) durch {durch}",
                g["figur"], g["von"])
    if not gruppen:
        rep.ok("Gesicht 4.5", f"kein Gesicht unbeabsichtigt verdeckt ({len(befunde)} Bilder am gerenderten Kopf-Ausschnitt gemessen, "
                              f"{len(erlaubt)} davon absichtlich - Geste angemeldet; {len(ueber)} Korrekturen uebernommen, {len(zurueck)} zurueckgenommen)")
    return {"gemessene_bilder": len(befunde), "verstoesse": len(verst), "abschnitte": [{k: v for k, v in g.items() if k != "befunde"} for g in gruppen],
            "absichtlich": len(erlaubt), "korrekturen_uebernommen": len(ueber), "korrekturen_zurueckgenommen": len(zurueck),
            "groesste_verdeckung": {t: round(max([b[t] for b in befunde if t not in b["erlaubt"]] or [0.0]), 3) for t in ("augen", "mund", "kopf")}}


def pruefe_gesten(rep, scene, cam, darsteller, einst, figs, min_hoehe=0.014):
    """Lesbarkeit: am Schlagpunkt liegt die Hand im Bild, ist gross genug und frei sichtbar."""
    erg, schlecht = [], 0
    for d in darsteller:
        namen = {o.name for o in figs[d.cid]["collection"].all_objects if o is not None}
        namen |= {o.name for o in bpy.data.objects if o.get("v41_requisit")}       # ein gehaltener Gegenstand verdeckt die eigene Hand nicht 'falsch'
        for (f0, schlag, ende, seite, art) in d.gesten:
            x = _einst_bei(einst, schlag + 3)
            if x is None or d.cid not in x.subjekte:
                erg.append({"figur": d.cid, "geste": art, "bild": schlag, "im_bild": False, "hinweis": "Figur nicht Gegenstand der Einstellung"})
                continue
            f = min(x.bis, schlag + 3)
            loc, quat, lens = _kam(scene, cam, f)
            deps = bpy.context.evaluated_depsgraph_get()
            re = d.rig.evaluated_get(deps)
            p = re.matrix_world @ re.pose.bones[f"hand.{seite}"].tail
            pr = kamera42.projektion(p, loc, quat, lens)
            hand = next((o for o in figs[d.cid]["collection"].all_objects if o is not None and "_hand_" in o.name and o.name.endswith(f".{seite}")
                         and not o.evaluated_get(deps).hide_render), None)
            groesse = (max(hand.evaluated_get(deps).dimensions) if hand is not None else 0.11) / max(0.1, pr[2]) * lens / 36.0 if pr else 0.0
            im_bild = pr is not None and 0.03 <= pr[0] <= 0.97 and 0.03 <= pr[1] <= 0.97
            frei = im_bild and leben44.sichtbar(scene, cam, lambda f_: [p], [f], namen) > 0
            e = {"figur": d.cid, "geste": art, "bild": f, "einstellung": x.name, "im_bild": im_bild, "frei": bool(frei),
                 "hand_hoehe_bild": round(groesse, 4)}
            erg.append(e)
            if not im_bild:
                schlecht += 1
                rep.add("Gesten 4.5", "WARNUNG", f"{d.cid}: Geste '{art}' liegt am Schlagpunkt ausserhalb des Bildes ({x.name})", d.cid, f)
            elif not frei:
                schlecht += 1
                rep.add("Gesten 4.5", "WARNUNG", f"{d.cid}: Geste '{art}' ist verdeckt ({x.name})", d.cid, f)
            elif groesse < min_hoehe:
                schlecht += 1
                rep.add("Gesten 4.5", "WARNUNG", f"{d.cid}: Geste '{art}' sehr klein im Bild ({groesse:.1%} der Bildhoehe, {x.name})", d.cid, f)
    gezeigt = [e for e in erg if e.get("einstellung")]
    if not schlecht:
        rep.ok("Gesten 4.5", f"{len(gezeigt)} Gesten gezeigter Figuren im Bild, frei und gross genug"
                             + (f" (kleinste Hand {min(e['hand_hoehe_bild'] for e in gezeigt):.1%} der Bildhoehe)" if gezeigt else ""))
    return erg


def pruefe_glieder(rep, messung):
    schlecht = False
    for cid, m in messung.items():
        for teil, name in (("bein", "Bein"), ("arm", "Arm")):
            if m[f"{teil}_ueber"]:
                schlecht = True
                fr = m[f"{teil}_ueber"]
                rep.add("Glieder 4.5", "FEHLER" if m[f"{teil}_max"] > 1.03 else "WARNUNG",
                        f"{cid}: {name} ueberstreckt in {len(fr)} Bildern (bis {m[f'{teil}_max']:.1%} der Laenge), erstes Bild {fr[0]}", cid, fr[0])
    if not schlecht:
        rep.ok("Glieder 4.5", "kein Bein und kein Arm ueberstreckt (groesste Streckung: "
                              + ", ".join(f"{c} Bein {m['bein_max']:.1%} Arm {m['arm_max']:.1%}" for c, m in messung.items()) + ")")
    return messung


def pruefe_drehungen(rep, darsteller, f0, f1, versteckt=None):
    erg, schlecht = {}, False
    for d in darsteller:
        dr = motion45.drehrate(d, f0, f1)
        ueber = [f for f in dr["ueber_11"] if not (versteckt and versteckt(d, f))]
        # abrupte Richtungswechsel: Bewegungsrichtung aendert sich in 5 Bildern um mehr als 75 Grad bei Tempo > 0,6 m/s
        knicke = []
        for f in range(f0 + 6, f1 - 6):
            a, b, c = d.pos_bei(f - 5), d.pos_bei(f), d.pos_bei(f + 5)
            v1, v2 = (b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1])
            l1, l2 = math.hypot(*v1), math.hypot(*v2)
            if l1 > 0.10 and l2 > 0.10:
                w = abs(wrap(math.degrees(math.atan2(v2[1], v2[0]) - math.atan2(v1[1], v1[0]))))
                if w > 75.0 and not (versteckt and versteckt(d, f)) and (not knicke or f - knicke[-1] > 12):
                    knicke.append(f)
        erg[d.cid] = {"max_grad_je_bild": dr["max_grad_je_bild"], "bilder_ueber_11_grad": ueber, "abrupte_richtungswechsel": knicke}
        if ueber:
            schlecht = True
            rep.add("Drehung 4.5", "WARNUNG", f"{d.cid}: dreht sich bis {dr['max_grad_je_bild']} Grad je Bild ({len(ueber)} Bilder ueber 11 Grad)", d.cid, ueber[0])
        for f in knicke:
            schlecht = True
            rep.add("Drehung 4.5", "WARNUNG", f"{d.cid}: abrupter Richtungswechsel im Lauf", d.cid, f)
    if not schlecht:
        rep.ok("Drehung 4.5", "keine Drehung ueber 11 Grad je Bild, kein abrupter Richtungswechsel (groesste: "
                              + ", ".join(f"{c} {m['max_grad_je_bild']}" for c, m in erg.items()) + " Grad je Bild)")
    return erg


def pruefe_komposition(rep, komposition, gruppe_min=0.40, leer_max=0.30):
    schlecht = False
    for k in komposition:
        if k["art"] == "gruppe" and k["figuren_hoehe"] < gruppe_min:
            schlecht = True
            rep.add("Komposition 4.5", "WARNUNG", f"{k['einstellung']}: Figuren nur {k['figuren_hoehe']:.0%} der Bildhoehe (Ziel {gruppe_min:.0%})")
        if k["art"] not in ("totale", "mitfahrt") and k["leer_oben"] > leer_max:
            schlecht = True
            rep.add("Komposition 4.5", "WARNUNG", f"{k['einstellung']}: {k['leer_oben']:.0%} des Bildes ueber den Koepfen leer")
        if k["gesichter_x"] is not None and not (0.22 <= k["gesichter_x"] <= 0.78) and k["art"] != "mitfahrt":
            schlecht = True
            rep.add("Komposition 4.5", "WARNUNG", f"{k['einstellung']}: Gesichter am Bildrand (Mitte bei {k['gesichter_x']:.0%} der Breite)")
    gr = [k["figuren_hoehe"] for k in komposition if k["art"] == "gruppe"]
    if not schlecht:
        rep.ok("Komposition 4.5", f"{len(komposition)} Einstellungen: Gesichter in der Bildmitte, kein grosser leerer Bildteil"
                                  + (f", Gruppen {min(gr):.0%}-{max(gr):.0%} der Bildhoehe" if gr else ""))
    return komposition


def pruefe_passanten(rep, passanten, min_bilder=30):
    """passanten: Liste {name, taetigkeit, sichtbar: [(einstellung, anteil)], bilder_sichtbar, stoert: n, reaktionen: [...]}."""
    schlecht = False
    for p in passanten:
        if p["bilder_sichtbar"] < min_bilder:
            schlecht = True
            rep.add("Passanten 4.5", "WARNUNG", f"{p['name']} ({p['taetigkeit']}): nur {p['bilder_sichtbar']} Bilder zu sehen", p["name"])
        if p.get("stoert"):
            schlecht = True
            rep.add("Passanten 4.5", "WARNUNG", f"{p['name']}: verdeckt oder ueberlagert eine Hauptfigur in {p['stoert']} Stichprobenbildern", p["name"])
    arten = sorted({p["taetigkeit"] for p in passanten if p["bilder_sichtbar"] >= min_bilder})
    if not schlecht:
        rep.ok("Passanten 4.5", f"{len(passanten)} Passanten mit Taetigkeit zu sehen ({', '.join(arten)}), keiner stoert; "
                                + "; ".join(f"{p['name']} {p['bilder_sichtbar'] / 30.0:.1f} s" for p in passanten))
    return {"passanten": passanten, "taetigkeiten_sichtbar": arten}


def pruefe_dialog(rep, scene, cam, DS, einst, saetze, figs, gegenschnitte=()):
    """saetze: Liste {nr, sprecher, an, von, bis}. Sprecher im Bild, Gesicht sichtbar, der angesprochenen Figur zugewandt."""
    erg, schlecht = [], False
    for z in saetze:
        d = DS[z["sprecher"]]
        namen = {o.name for o in figs[d.cid]["collection"].all_objects if o is not None}
        frames = list(range(z["von"] + 2, z["bis"], 5))
        absicht = [f for f in frames if any(a <= f <= b and n == z["nr"] for a, b, n in gegenschnitte)]
        fr = [f for f in frames if f not in absicht]
        im_bild = frei = zur_kamera = 0
        for f in fr:
            loc, quat, lens = _kam(scene, cam, f)
            deps = bpy.context.evaluated_depsgraph_get()
            kopf = d.kopf_welt(deps)
            pr = kamera42.projektion(kopf, loc, quat, lens)
            if pr is None or not (0.04 <= pr[0] <= 0.96 and 0.04 <= pr[1] <= 0.98):
                continue
            im_bild += 1
            frei += leben44.sichtbar(scene, cam, lambda f_: [kopf], [f], namen) > 0
            h = math.radians(d.dreh.bei(f)[0])
            blick = Vector((math.sin(h), -math.cos(h), 0.0))
            zur = (loc - kopf)
            zur.z = 0.0
            zur_kamera += blick.dot(zur.normalized()) > -0.17          # nicht mehr als 100 Grad von der Kamera weg
        zugewandt = None
        if z.get("an") in DS and fr:
            o = DS[z["an"]]
            fm = fr[len(fr) // 2]
            zugewandt = abs(d.winkel_zu(fm, o.pos_bei(fm)) - d.kopf.bei(fm)[1]) <= 80.0     # Koerper und Kopfdrehung zusammen
        n = max(1, len(fr))
        e = {"satz": z["nr"], "sprecher": d.cid, "an": z.get("an"), "im_bild": round(im_bild / n, 2), "gesicht_frei": round(frei / n, 2),
             "zur_kamera": round(zur_kamera / n, 2), "zugewandt": zugewandt, "gegenschnitt_bilder": len(absicht) * 5}
        erg.append(e)
        if e["im_bild"] < 0.8 or e["gesicht_frei"] < 0.75:
            schlecht = True
            rep.add("Dialog 4.5", "WARNUNG", f"Satz {z['nr']} ({d.cid}): Sprecher nur in {e['im_bild']:.0%} der Bilder im Bild, Gesicht frei in {e['gesicht_frei']:.0%}", d.cid, z["von"])
        elif e["zur_kamera"] < 0.8:
            schlecht = True
            rep.add("Dialog 4.5", "WARNUNG", f"Satz {z['nr']} ({d.cid}): spricht von der Kamera abgewandt", d.cid, z["von"])
        if zugewandt is False:
            schlecht = True
            rep.add("Dialog 4.5", "WARNUNG", f"Satz {z['nr']} ({d.cid}): spricht zu {z['an']}, ist aber abgewandt", d.cid, z["von"])
    if not schlecht:
        rep.ok("Dialog 4.5", f"{len(saetze)} Saetze: Sprecher im Bild, Gesicht sichtbar, der angesprochenen Figur zugewandt"
                             + (f" ({len(gegenschnitte)} absichtlicher Gegenschnitt auf die Zuhoererin)" if gegenschnitte else ""))
    return erg


def pruefe_gleichzeitig(rep, darsteller):
    """Gleiche Reaktion zweier Figuren im selben Bild (+-1) = Roboterwirkung."""
    arten = ("reaktion_", "lachen", "ueberrascht", "freuen", "jubeln", "drehen")
    liste = sorted((f, a, d.cid) for d in darsteller for f, a in d.ereignisse if a.startswith(arten))
    treffer = []
    for i, (f, a, c) in enumerate(liste):
        for g, b, c2 in liste[i + 1:]:
            if g - f > 1:
                break
            if b == a and c2 != c:
                treffer.append({"bild": f, "art": a, "figuren": [c, c2]})
    for t in treffer:
        rep.add("Gleichzeitig 4.5", "WARNUNG", f"{' und '.join(t['figuren'])} beginnen '{t['art']}' im selben Bild", bild=t["bild"])
    if not treffer:
        rep.ok("Gleichzeitig 4.5", f"{len(liste)} Reaktionen: keine zwei Figuren beginnen dieselbe Reaktion im selben Bild")
    return {"reaktionen": len(liste), "gleichzeitig": treffer}
