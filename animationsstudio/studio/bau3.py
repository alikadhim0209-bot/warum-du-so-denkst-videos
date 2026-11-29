"""Bau einer Szene aus dem Modell film/3 (Auftrag 14). Laeuft in Blender.

Der Bau ENTSCHEIDET NICHTS mehr: Plaetze, Wege, Richtungen, Zeitpunkte, Einstellungen und Effekte stehen im Modell (studio/kern/inszenierung.py).
Hier wird nur ausgefuehrt und vermessen. Was der Bau anpassen muss (ein Weg geht auf ganze Schritte auf), steht in der Vermessung – der
Soll-Ist-Vergleich (studio/kern/sollist3.py) macht daraus Befunde.

    sc, info = baue_szene(modell, szene, korrekturen)

  Figuren      Hauptfigur und Monster stehen an den Plaetzen der Stellprobe (x, Tiefe), verborgene Monster sind bis zu ihrem Auftritt unsichtbar
  Bewegungen   je Eintrag des Modells eine Bewegung aus studio/bewegung.py, bewegung2.py, monsterbewegung.py
  Kamera       je Einstellung ein Ausschnitt, der das Ziel wirklich enthaelt (gemessene Umrisse, perspektivisch auf die Spielebene gerechnet);
               Verfolgung faehrt mit, Push-in endet im geplanten Ausschnitt, Schnitte zwischen Einstellungen sind hart
  Umgebung     Effekte des Modells mit Zeitpunkt: ziehender Nebel mit Dichteverlauf, flackernde Laterne, Wind, fernes Gewitter, ...
  Ton          Schritt-Toene auf die gemessenen Fussaufsaetze, Aufprall auf das Bild des Aufpralls
  Vermessung   je Stichbild: wo ist jede Figur, was zeigt die Kamera, ist das Ziel ganz im Bild, beruehren sich Figuren
"""
import math

import bpy

from . import bewegung, bewegung2, bibliothek, figur, kamera, konfig, kulisse, leben, material, mimik, monster, regie, schauplatz, szene
from . import monsterbewegung as mb
from .kern import buehne as B

SEITEN = konfig.BREITE / konfig.HOEHE
# Groesse: (Bildhoehe als Vielfaches der Figurenhoehe, Bezug, Lage). fuesse: Boden liegt `lage` ueber dem unteren Bildrand (ueber dem
# Untertitelband, das bei 0,755 der Bildhoehe beginnt). kopf: Oberkante der Figur liegt `lage` unter dem oberen Bildrand.
RAHMEN = {"totale": (None, "fuesse", 0.27), "halbtotale": (1.62, "fuesse", 0.27), "halbnah": (0.95, "kopf", 0.11), "nah": (0.64, "kopf", 0.09),
          "grossaufnahme": (0.40, "kopf", 0.06)}
RAND = 0.30                    # Meter Luft links und rechts vom Ziel
SCHRITT_TON = {"gehen": "schritt_weich", "schleichen": "schritt_weich", "rueckwaerts": "schritt_weich", "schnell_gehen": "schritt_lauf", "rennen": "schritt_lauf"}
NEBEL_EBENEN = {"dorfstrasse_nacht": ((2.4, 1.7, 0.52, 0.30, 1.3), (0.65, 1.15, 0.40, 0.42, 1.5), (-1.2, 0.50, 0.26, 0.58, 1.7)),
                "gasse_nacht": ((2.2, 1.6, 0.50, 0.28, 1.3), (0.65, 1.1, 0.38, 0.40, 1.5), (-1.2, 0.50, 0.24, 0.55, 1.7)),
                "winterhof_nacht": ((2.4, 1.5, 0.42, 0.26, 1.3), (0.65, 1.0, 0.32, 0.38, 1.5), (-1.2, 0.45, 0.22, 0.50, 1.7)),
                "kornfeld_mittag": ((3.0, 1.4, 0.30, 0.22, 1.3), (1.4, 0.9, 0.22, 0.30, 1.5))}


def _teile(rig):
    return [o for o in regie.familie(rig) if o.type == "MESH" and not o.name.startswith("FX_Schatten")]


def umriss(rig):
    """Umriss der Figur im aktuellen Bild: (x0, x1, z0, z1, tiefe) in Metern."""
    xs, zs = [], []
    for o in _teile(rig):
        if o.hide_render:
            continue
        mw = o.matrix_world
        for ecke in o.bound_box:
            p = mw @ _vektor(ecke)
            xs.append(p.x); zs.append(p.z)
    if not xs:
        t = rig.matrix_world.translation
        return (t.x, t.x, t.z, t.z, t.y)
    return (min(xs), max(xs), min(zs), max(zs), rig.matrix_world.translation.y)


def _vektor(ecke):
    from mathutils import Vector
    return Vector((ecke[0], ecke[1], ecke[2]))


def _auf_spielebene(u, cx, cz):
    """Wo der Umriss auf der Spielebene ERSCHEINT, von einer Kamera bei (cx, cz) gesehen (Perspektive)."""
    k = konfig.KAMERA_ABSTAND / (konfig.KAMERA_ABSTAND + u[4])
    return (cx + (u[0] - cx) * k, cx + (u[1] - cx) * k, cz + (u[2] - cz) * k, cz + (u[3] - cz) * k)


def _baue_figuren(m, sz, info):
    rigs = {}
    n = sz["bild1"] - sz["bild0"] + 1
    for rolle in sz["figuren"]:
        f = m["figuren"][rolle]
        sp = sz["stellprobe"].get(rolle, {})
        if f["art"] == "monster":
            x, tiefe = sp.get("x", info.get("monster_x", 0.6)), sp.get("tiefe", 0.45)
            if f["monster"] == "Krampus" and f.get("variante") == "augenringe_deutlich":
                w = monster.baue_krampus(f["monster"], x, tiefe, augenringe_stil="deutlich")
            else:
                w = monster.MONSTER[f["monster"]](f["monster"], x, tiefe)
            mb.baue_alle(w)
            mb.ruhe(w, sz["bild0"], sz["bild1"], ein=0)
            if sp.get("sichtbar_ab", sz["bild0"]) > sz["bild0"]:
                regie._sichtbar_ab(w, sp["sichtbar_ab"], sz["bild0"])
            rigs[rolle] = w
        else:
            k = figur.baue_hauptfigur("Erzaehler", outfit=f.get("outfit") or "klassik")
            bewegung.baue_alle(k)
            bewegung2.baue_alle(k)
            z = sp.get("z", 0.0)
            k.location = (sp.get("x", info["figur_x"]), sp.get("tiefe", 0.0), z)
            if z:
                k["schwebt_erlaubt"] = True
            bewegung.spiele(k, "AN_Stehen", sz["bild0"], wiederholungen=max(1.0, n / 60.0), halten=False)
            figur.ausdruck(k, "neutral", sz["bild0"])
            figur.richtung(k, sp.get("blick", 1), sz["bild0"])
            figur.blick(k, 0.45, sz["bild0"])
            rigs[rolle] = k
    return rigs


def _fuehre_bewegungen_aus(m, sz, rigs, sc, toene):
    ist = []
    boden = {r: rigs[r].location.z for r in rigs}
    for x in sorted(sz["bewegungen"], key=lambda x: (x["bild0"], x["id"])):
        rolle, rig, art = x["figur"], rigs[x["figur"]], x["art"]
        b0, b1 = x["bild0"], max(x["bild1"], x["bild0"] + 1)
        eintrag = {"id": x["id"], "figur": rolle, "art": art, "bild0": b0, "bild1": b1, "x0_soll": x["x0"], "x1_soll": x["x1"], "x1_ist": x["x1"]}
        ist_monster = m["figuren"][rolle]["art"] == "monster"
        if not ist_monster and art in bewegung2.AKTION:
            if b1 - b0 < 14 or abs(x["x1"] - x["x0"]) < 0.5 * bewegung2.schrittlaenge(rig, art):
                eintrag["ausgelassen"] = "zu kurz fuer einen Schritt"
            else:
                r = bewegung2.gang(rig, art, x["x0"], x["x1"], b0, b1, anfang=not x.get("auftritt"), ende=not (x.get("abgang") or x.get("ende") == "stolpern"))
                eintrag.update({"x1_ist": r["x_ende"], "schritte": r["schritte_gesamt"], "schritte_pro_s": r["schritte_pro_s"], "bild_steht": r["bild_steht"]})
                auf = regie.fussaufsaetze(rig, b0, b1)
                for f in auf:
                    toene.append({"bild": f, "t": round((f - 1) / sc.render.fps, 3), "art": SCHRITT_TON[art], "quelle": "Fussaufsatz gemessen", "figur": rig.name, "rolle": rolle,
                                  "bewegung": x["id"]})
                eintrag["aufsaetze"] = auf
        elif not ist_monster and art == "drehen":
            eintrag["gedreht"] = bewegung2.drehen(rig, b0, b1 - b0, 1 if x.get("richtung") == "rechts" else -1)
        elif not ist_monster and art == "fallen":
            danach = [y["bild0"] for y in sz["bewegungen"] if y["figur"] == rolle and y["art"] == "aufstehen" and y["bild0"] >= b1]
            r = bewegung2.fallen(rig, b0, b1 - b0, min(danach) if danach else sz["bild1"] + 1, boden_z=boden[rolle])
            for f, wert in ((b0, x["x0"]), (b0 + round(0.7 * (b1 - b0)), x["x1"])):
                rig.location.x = wert
                rig.keyframe_insert("location", index=0, frame=f)
            eintrag["aufprall_bild"] = r["aufprall_bild"]
            for t in toene:
                if t["art"] == "aufprall" and t.get("figur") == rolle and abs(t["bild"] - r["aufprall_bild"]) <= 30:
                    t["bild"], t["t"], t["quelle"] = r["aufprall_bild"], round((r["aufprall_bild"] - 1) / sc.render.fps, 3), "Aufprall gemessen"
        elif not ist_monster and art == "aufstehen":
            r = bewegung2.aufstehen(rig, b0, b1 - b0, boden_z=boden[rolle])
            eintrag["bild_steht"] = r["steht_bild"]
        elif not ist_monster and art == "springen":
            bewegung2.springen(rig, b0)
            for t in toene:
                if t["art"] == "landen" and t.get("figur") == rolle and abs(t["bild"] - (b0 + 17)) <= 12:
                    t["bild"], t["t"] = b0 + 17, round((b0 + 16) / sc.render.fps, 3)
        elif art == "geste":
            if ist_monster:
                mb.geste(rig, x["name"], b0)
            else:
                act = bpy.data.actions[x["name"]]
                if x.get("schleife"):
                    bewegung.spiele(rig, act, b0, wiederholungen=max(1.0, (b1 - b0) / act["laenge"]), halten=False, ein=4, aus=4)
                else:
                    bewegung.spiele(rig, act, b0, halten=False, aus=4)
        elif ist_monster and art in ("auftritt", "bewegen"):
            if x.get("weise") == "da":
                eintrag["weise"] = "da"
            else:
                r = bewegung2.weg(rig, x["x0"], x["x1"], b0, b1, tiefe0=x.get("tiefe0"), tiefe1=x.get("tiefe1"), gleiten=x.get("weise") == "fenster")
                eintrag.update({"weise": r["weise"], "x1_ist": r.get("x_ende", x["x1"])})
                if r["weise"] != "gleiten":
                    auf = regie.fussaufsaetze(rig, b0, b1)
                    for f in auf:
                        toene.append({"bild": f, "t": round((f - 1) / sc.render.fps, 3), "art": "stampfen" if r["weise"] == "stampfen" else "landen", "quelle": "Fussaufsatz gemessen",
                                      "figur": rig.name, "rolle": rolle, "bewegung": x["id"]})
                    eintrag["aufsaetze"] = auf
        else:
            eintrag["ausgelassen"] = f"Art '{art}' kann der Bau nicht ausfuehren"
        ist.append(eintrag)
    return ist


def _ausdruecke_und_blicke(m, sz, rigs, sc):
    for a in sz["ausdruecke"]:
        rig = rigs[a["figur"]]
        if a["monster"]:
            mimik.mimik(rig, a["ausdruck"], a["bild"], dauer=4)
        else:
            figur.ausdruck(rig, a["ausdruck"], a["bild"])
    for bl in sz.get("blicke", []):
        rig = rigs.get(bl["figur"])
        if rig is None:
            continue
        sc.frame_set(bl["bild"])
        seite = 1 if bl["zu_x"] >= rig.matrix_world.translation.x else -1
        if m["figuren"][bl["figur"]]["art"] == "monster":
            mb.blick(rig, 0.8 * seite, 0.0, bl["bild"])
        else:
            wert = 0.9 * seite * int(rig.get("richtung", 1))
            if not rig.get("liegt"):
                bewegung.kopf_bewegen(rig, 4.0 * (1 if wert > 0 else -1), bl["bild"], dauer=10, blick_ziel=wert)


# ------------------------------------------------------------------ Kamera
def _ziel_umrisse(e, rigs, sc, bilder, sichtbar_ab):
    """Umrisse der Ziel-Figuren in den Stichbildern: {bild: [umriss, ...]} – nur Figuren, die in diesem Bild schon auf der Buehne sind."""
    out = {}
    for f in bilder:
        sc.frame_set(f)
        out[f] = [umriss(rigs[r]) for r in e["ziel_rollen"] if r in rigs and sichtbar_ab.get(r, 0) <= f]
    return out


def _ausschnitt(e, m, umrisse, korrektur):
    """x, z, Bildhoehe einer Einstellung, in der ALLE Ziel-Umrisse der Stichbilder liegen (zwei Durchgaenge wegen der Perspektive)."""
    faktor, bezug, lage = RAHMEN[e["groesse"]]
    h = max([m["figuren"][r]["hoehe_m"] for r in e["ziel_rollen"]] or [1.3])
    bh = max(4.0, 2.4 * h) if faktor is None else faktor * h
    alle = [u for us in umrisse.values() for u in us]
    cx = (min(u[0] for u in alle) + max(u[1] for u in alle)) / 2
    cz = (min(u[2] for u in alle) + max(u[3] for u in alle)) / 2
    for _ in range(3):
        p = [_auf_spielebene(u, cx, cz) for u in alle]
        x0, x1, z0, z1 = min(q[0] for q in p), max(q[1] for q in p), min(q[2] for q in p), max(q[3] for q in p)
        bh = max(bh, (x1 - x0 + 2 * RAND) / SEITEN)
        if bezug == "fuesse":
            bh = max(bh, (z1 - z0) / (1.0 - lage - 0.07))                       # Oberkante bleibt 7 % unter dem oberen Bildrand
            cz = z0 + (0.5 - lage) * bh
        else:
            cz = z1 - (0.5 - lage) * bh
        cx = (x0 + x1) / 2
    if korrektur:
        bh *= korrektur.get("faktor", 1.0)
        cx += korrektur.get("dx", 0.0)
        cz += korrektur.get("dz", 0.0)
    lo, hi = konfig.BILDHOEHE_GRENZEN
    return cx, cz, max(lo, min(hi, bh))


def _ausschnitt_ort(e, korrektur, innen=False, umrisse=()):
    o = dict(e["ziel_ort"])
    for u in umrisse:                                                          # Figuren, die dicht dabei stehen, gehoeren ganz ins Bild
        o["x0"], o["x1"] = min(o["x0"], u[0] - RAND), max(o["x1"], u[1] + RAND)
        o["z0"], o["z1"] = min(o["z0"], u[2] - 0.15), max(o["z1"], u[3] + 0.2)
    breite, hoehe = o["x1"] - o["x0"], o["z1"] - o["z0"]
    bh = max(hoehe / 0.70, breite / SEITEN)
    cx = (o["x0"] + o["x1"]) / 2
    if o["z0"] <= 0.01:
        cz = -(0.15 if innen else 0.24) * bh + bh / 2                          # Boden liegt 24 % (innen 15 %) ueber dem unteren Bildrand
    else:
        cz = (o["z0"] + o["z1"]) / 2 - 0.08 * bh                              # das Ding liegt etwas ueber der Bildmitte (unten steht die Schrift)
    if korrektur:
        bh *= korrektur.get("faktor", 1.0)
        cx += korrektur.get("dx", 0.0)
        cz += korrektur.get("dz", 0.0)
    return cx, cz, bh


def _kamera(m, sz, rigs, sc, korrekturen, toene):
    cam = kamera.anlegen()
    b = B.buehne(sz["ort"])
    sichtbar_ab = {r: sp.get("sichtbar_ab", sz["bild0"]) for r, sp in sz["stellprobe"].items()}
    fps = sc.render.fps
    plan = []
    for e in sz["einstellungen"]:
        kor = (korrekturen or {}).get(f"{sz['id']}/{e['nr']}") or (korrekturen or {}).get(str(e["nr"]))
        b0, b1 = e["bild0"], e["bild1"]
        t = (b1 - b0 + 1) / fps
        tempo = e.get("tempo_pct_s", 0.0)
        eintrag = {"nr": e["nr"], "bild0": b0, "bild1": b1, "groesse": e["groesse"], "ziel": e["ziel"], "bewegung": e["bewegung"]}
        if e["ziel"] == "ort":
            us = []
            if e.get("mit_figuren"):
                sc.frame_set((b0 + b1) // 2)
                us = [umriss(rigs[r]) for r in e["ziel_rollen"] if r in rigs]
            x, z, bh = _ausschnitt_ort(e, kor, innen=b["innen"], umrisse=us)
            if e["bewegung"] == "schwenk" and e.get("schwenk_zu") is not None:
                lo, hi = b["kamera"]
                xa, xb = max(lo, min(hi, e.get("schwenk_von", x))), max(lo, min(hi, e["schwenk_zu"]))
                kamera.einstellung(cam, xa, z, bh, b0, "BEZIER")                 # kurz stehen, weich losfahren, weich ankommen, kurz stehen
                kamera.einstellung(cam, xa, z, bh, min(b0 + 6, b1), "BEZIER")
                kamera.einstellung(cam, xb, z, bh, max(b0 + 7, b1 - 10), "BEZIER")
                kamera.einstellung(cam, xb, z, bh, b1, "BEZIER")
                eintrag.update({"x_von": round(xa, 3), "x_bis": round(xb, 3)})
            else:
                zoom = tempo if e["bewegung"] == "push_in" else (-tempo if e["bewegung"] == "pull_out" else 0.0)
                bh0 = bh * (1 + zoom / 100.0) ** t                                # der geplante Ausschnitt ist der ENGSTE (Ende des Push-in)
                kamera.einstellung(cam, x, z, bh0 if zoom >= 0 else bh, b0, "LINEAR")
                kamera.einstellung(cam, x, z, bh if zoom >= 0 else bh / (1 + zoom / 100.0) ** t, b1, "LINEAR")
            eintrag.update({"x": round(x, 3), "z": round(z, 3), "bildhoehe": round(bh, 3)})
        elif e["bewegung"] == "verfolgung":
            bilder = list(range(b0, b1 + 1))
            us = _ziel_umrisse(e, rigs, sc, bilder, sichtbar_ab)
            mitte = {f: ((min(u[0] for u in us[f]) + max(u[1] for u in us[f])) / 2 if us[f] else None) for f in bilder}
            stich = {f: us[f] for f in bilder[::max(1, len(bilder) // 6)] if us[f]}
            # Groesse aus EINEM Bild (die Figur fuellt das Bild wie geplant), Lage aus allen
            erste = next(iter(stich.values()))
            _, z, bh = _ausschnitt(e, m, {0: erste}, kor)
            for f, u in stich.items():
                _, z_f, bh_f = _ausschnitt(e, m, {0: u}, kor)
                bh, z = max(bh, bh_f), (z if bh >= bh_f else z_f)
            if e.get("luft"):
                bh *= 1.0 + 0.12 * e["luft"]
            werte = [mitte[f] for f in bilder]
            letzter = next((w for w in werte if w is not None), b["figur_x"])
            for i, w in enumerate(werte):
                if w is None:
                    werte[i] = letzter
                letzter = werte[i]
            glatt = []
            for i in range(len(werte)):
                a, c = max(0, i - 5), min(len(werte), i + 6)
                glatt.append(sum(werte[a:c]) / (c - a))
            richtung = 1 if werte[-1] >= werte[0] else -1
            vorhalt = 0.10 * bh * SEITEN * richtung if abs(werte[-1] - werte[0]) > 0.3 else 0.0
            lo, hi = b["kamera"]
            for i in range(0, len(bilder), 2):
                kamera.einstellung(cam, max(lo, min(hi, glatt[i] + vorhalt)), z, bh, bilder[i], "LINEAR")
            kamera.einstellung(cam, max(lo, min(hi, glatt[-1] + vorhalt)), z, bh, b1, "LINEAR")
            eintrag.update({"z": round(z, 3), "bildhoehe": round(bh, 3), "x_von": round(glatt[0] + vorhalt, 3), "x_bis": round(glatt[-1] + vorhalt, 3)})
        else:
            ab = b0 + int((b1 - b0) * e.get("stich_ab", 0.0))                    # Auftritt: der Ausschnitt gilt dem Ort, an dem die Figur ankommt – sie tritt INS Bild
            bilder = sorted({int(ab + (b1 - ab) * q) for q in (0.0, 0.17, 0.33, 0.5, 0.67, 0.83, 1.0)})
            us = _ziel_umrisse(e, rigs, sc, bilder, sichtbar_ab)
            us = {f: u for f, u in us.items() if u}
            if not us:                                                           # Ziel ist in der ganzen Einstellung nicht da: Platz der Stellprobe zeigen
                sp = sz["stellprobe"].get(e["ziel_rollen"][0] if e["ziel_rollen"] else "", {})
                x, z, bh = sp.get("x", b["figur_x"]), 1.2, 4.0
            else:
                x, z, bh = _ausschnitt(e, m, us, kor)
            zoom = tempo if e["bewegung"] == "push_in" else (-tempo if e["bewegung"] == "pull_out" else 0.0)
            faktor = (1 + abs(zoom) / 100.0) ** t
            # Push-in: endet im geplanten Ausschnitt, beginnt weiter. Die Lage bleibt so, dass der Bezug (Boden bzw. Oberkante) stehen bleibt.
            _, bezug, lage = RAHMEN[e["groesse"]]
            def z_fuer(bh_):
                return z + ((0.5 - lage) * (bh_ - bh) if bezug == "fuesse" else -(0.5 - lage) * (bh_ - bh))
            if zoom > 0:
                kamera.einstellung(cam, x, z_fuer(bh * faktor), bh * faktor, b0, "LINEAR")
                kamera.einstellung(cam, x, z, bh, b1, "LINEAR")
            elif zoom < 0:
                kamera.einstellung(cam, x, z, bh, b0, "LINEAR")
                kamera.einstellung(cam, x, z_fuer(bh * faktor), bh * faktor, b1, "LINEAR")
            else:
                kamera.einstellung(cam, x, z, bh, b0, "LINEAR")
                kamera.einstellung(cam, x, z, bh, b1, "LINEAR")
            eintrag.update({"x": round(x, 3), "z": round(z, 3), "bildhoehe": round(bh, 3)})
        plan.append(eintrag)
        if e.get("wackler_bei_ton"):
            for tn in toene:
                if tn["art"] == e["wackler_bei_ton"] and b0 <= tn["bild"] <= b1:
                    kamera.wackler(cam, tn["bild"], dauer=8, ausschlag_pct=0.7, seed=tn["bild"])
    for tn in toene:
        if tn["art"] == "aufprall":
            kamera.wackler(cam, tn["bild"], dauer=7, ausschlag_pct=0.9, seed=tn["bild"])
    return cam, plan


# ------------------------------------------------------------------ Umgebung
def _wert_schluessel(sock, punkte):
    for f, w in punkte:
        sock.default_value = w
        sock.keyframe_insert("default_value", frame=f)


def _laternen():
    lichter = [o for o in bpy.data.objects if o.type == "LIGHT" and o.parent is not None and "Laterne" in o.parent.name]
    mats = [bpy.data.materials.get(n) for n in ("MA_Schein_Kegel_Strasse", "MA_Schein_Strasse", "MA_Schein_Insel_Strasse")]
    return lichter, [x for x in mats if x is not None]


def _folge(block_kurven, pfad, bild0, bild1, basis, muster, index=None):
    """Legt eine Folge von Helligkeitswerten (Anteile von basis) als Schluessel an – ein Ereignis, kein Dauerrauschen."""
    n = len(muster)
    return [(bild0 + round((bild1 - bild0) * i / (n - 1)), basis * w) for i, w in enumerate(muster)]


def _effekte(sz, sc, info):
    gebaut = []
    ort = sz["ort"]
    for x in sz["umgebung"].get("effekte", []):
        art = x["art"]
        if art == "nebel":
            ebenen = NEBEL_EBENEN.get(ort)
            if not ebenen:
                gebaut.append({"id": x["id"], "art": art, "gebaut": False, "grund": "fuer diesen Schauplatz gibt es keinen ziehenden Nebel (Innenraum)"})
                continue
            schwaden = schauplatz._nebel_ziehend(f"{sz['id']}_", "#a9b8da", ebenen)
            rampen = x.get("rampen") or [[sz["bild0"], sz["bild1"], 0.7, 0.7]]
            for sw, (_, _, deck, _, _) in zip(schwaden, ebenen):
                knoten = sw.material_slots[0].material.node_tree.nodes["Deckkraft"]
                punkte = [(sz["bild0"], deck * rampen[0][2])]
                for r0, r1, w0, w1 in rampen:
                    punkte += [(r0, deck * w0), (r1, deck * w1)]
                _wert_schluessel(knoten.inputs[1], punkte)
                tree = sw.material_slots[0].material.node_tree
                for fc in leben._kurven(tree):
                    if "Deckkraft" in fc.data_path or knoten.inputs[1].path_from_id("default_value") == fc.data_path:
                        for kp in fc.keyframe_points:
                            kp.interpolation = "LINEAR"
            gebaut.append({"id": x["id"], "art": art, "gebaut": True, "ebenen": len(schwaden), "objekte": [s.name for s in schwaden], "rampen": rampen,
                           "vor_der_spielebene_hoehe_m": min(e[1] for e in ebenen if e[0] < 0) if any(e[0] < 0 for e in ebenen) else None})
        elif art in ("laterne_flackern", "laterne_aus"):
            lichter, mats = _laternen()
            if not lichter and not mats:
                gebaut.append({"id": x["id"], "art": art, "gebaut": False, "grund": "auf diesem Schauplatz steht keine Laterne"})
                continue
            b0, b1 = x["bild0"], x["bild1"]
            if art == "laterne_aus":
                muster, spanne = (1.0, 0.2, 0.8, 0.0, 0.0), (b0, min(b0 + 24, sz["bild1"]))
            else:                                                             # unregelmaessiges, deutlich sichtbares Flackern: faellt fast aus, faengt sich wieder
                muster = (1.0, 0.25, 0.95, 0.12, 0.7, 0.18, 1.0, 1.0, 0.3, 0.9, 0.08, 0.6, 1.0, 0.22, 1.0)
                spanne = (b0 + 10, max(b0 + 40, b1 - 8))
            n = len(muster)
            bilder = [spanne[0] + round((spanne[1] - spanne[0]) * (i / (n - 1)) ** 1.0) for i in range(n)]
            for l in lichter:
                basis = l.data.energy
                for f, w in zip(bilder, muster):
                    l.data.energy = basis * w
                    l.data.keyframe_insert("energy", frame=f)
                l.data.energy = basis
                for fc in leben._kurven(l.data):
                    if fc.data_path == "energy":
                        for kp in fc.keyframe_points:
                            kp.interpolation = "CONSTANT" if spanne[0] <= kp.co.x < spanne[1] else kp.interpolation
            for mat in mats:
                knoten = mat.node_tree.nodes["Staerke"]
                sock = knoten.outputs[0] if knoten.type == "VALUE" else knoten.inputs[1]
                basis = sock.default_value
                pfad = sock.path_from_id("default_value")
                for fc in leben._kurven(mat.node_tree):                        # Dauerrauschen dieses Werts ersetzen: im Ereignis zaehlt die Folge
                    if fc.data_path == pfad:
                        for mod in list(fc.modifiers):
                            mod.use_restricted_range = True
                            mod.frame_start, mod.frame_end = -100000, spanne[0] - 1
                _wert_schluessel(sock, list(zip(bilder, [basis * w for w in muster])))
                sock.default_value = basis
                for fc in leben._kurven(mat.node_tree):
                    if fc.data_path == pfad:
                        for kp in fc.keyframe_points:
                            if spanne[0] <= kp.co.x < spanne[1]:
                                kp.interpolation = "CONSTANT"
            gebaut.append({"id": x["id"], "art": art, "gebaut": True, "bilder": bilder, "lichter": len(lichter), "lichtformen": len(mats)})
        elif art == "wind":
            staerke = x.get("staerke", 1.0)
            # Blaetter, die der Wind durchs Bild treibt (zwei Tiefen), ab dem Satz, in dem der Wind genannt ist – wie die Spreu im Kornfeld
            blaetter = kulisse.blaetter(f"{sz['id']}Wind", 5, konfig.TIEFE["vordergrund"] + 1.2, 0.10) + kulisse.blaetter(f"{sz['id']}WindHinten", 4, 0.7, 0.09, seed=5)
            start_s = (x["bild0"] - 1) / sc.render.fps
            for i, o in enumerate(blaetter):
                leben.fliege(o, -6.0, 6.0, 0.35 + 0.42 * (i % 5), dauer_s=(3.4 - 0.25 * (i % 3)) / max(0.6, staerke), pause_s=0.5 + 0.3 * (i % 4), bogen=0.5 + 0.1 * (i % 3),
                             start_s=start_s + 0.35 * i, schlag_s=0.0, drehen=1.5, gruppe="Wind")
                for f, wert in ((sz["bild0"], True), (x["bild0"] - 1, True), (x["bild0"], False)):
                    o.hide_render = wert
                    o.keyframe_insert("hide_render", frame=f)
                o.hide_render = False
            gebaut.append({"id": x["id"], "art": art, "gebaut": True, "objekte": [o.name for o in blaetter]})
        elif art in ("ferngewitter", "blitz"):
            himmel = next((o for o in bpy.data.objects if o.name.startswith("EN_Himmel")), None)
            leben.blitz(x["bilder"], 0.55 if art == "ferngewitter" else 1.6, himmel.material_slots[0].material if himmel else None, gruppe="Gewitter")
            gebaut.append({"id": x["id"], "art": art, "gebaut": True, "bilder": x["bilder"]})
        elif art == "dunkler":
            material.setze_szenenlicht(staerke=1.0, bild=x["bild0"])
            material.setze_szenenlicht(staerke=0.62, bild=x["bild1"])
            gebaut.append({"id": x["id"], "art": art, "gebaut": True})
        elif art == "wetter_staerker":
            tiefen = ((1.5, 170, 6.5), (-1.5, 80, 5.5))
            objekte = []
            for j, (tiefe, n, hoehe) in enumerate(tiefen):
                k = (konfig.KAMERA_ABSTAND + tiefe) / konfig.KAMERA_ABSTAND
                fl = kulisse.flocken(f"{sz['id']}Dichter{j}", n, tiefe, 9.0 * k, hoehe * k, 0.022, "#e6ecf6", seed=51 + j)
                leben.treibe_schraeg(fl, -1.5 - 0.4 * j, -30.0, hoehe=hoehe * k, schwanken=0.10, schwank_periode=80, gruppe="Schnee dichter")
                for f, wert in ((sz["bild0"], True), (x["bild0"] - 1, True), (x["bild0"], False)):
                    fl.hide_render = wert
                    fl.keyframe_insert("hide_render", frame=f)
                fl.hide_render = False
                objekte.append(fl.name)
            gebaut.append({"id": x["id"], "art": art, "gebaut": True, "objekte": objekte})
        else:
            gebaut.append({"id": x["id"], "art": art, "gebaut": False, "grund": f"Effekt '{art}' ist im Bau nicht vorhanden"})
    return gebaut


# ------------------------------------------------------------------ Vermessung
def _im_bild(cam, sc):
    bh = konfig.SENSOR_HOEHE * konfig.KAMERA_ABSTAND / cam.data.lens
    return cam.matrix_world.translation.x, cam.matrix_world.translation.z, bh


def vermesse(m, sz, rigs, cam, sc, schritt=3):
    """Je Stichbild: Lage jeder Figur, Kameraausschnitt, Anteil jeder Figur im Bild, Abstaende. Grundlage des Soll-Ist-Vergleichs."""
    sichtbar_ab = {r: sp.get("sichtbar_ab", sz["bild0"]) for r, sp in sz["stellprobe"].items()}
    bilder = sorted(set(list(range(sz["bild0"], sz["bild1"] + 1, schritt)) + [e["bild0"] for e in sz["einstellungen"]] + [e["bild1"] for e in sz["einstellungen"]]))
    out = []
    for f in bilder:
        sc.frame_set(f)
        cx, cz, bh = _im_bild(cam, sc)
        halb_b, halb_h = bh * SEITEN / 2, bh / 2
        e = next((e for e in sz["einstellungen"] if e["bild0"] <= f <= e["bild1"]), None)
        zeile = {"bild": f, "einstellung": e["nr"] if e else None, "kamera": [round(cx, 3), round(cz, 3), round(bh, 3)], "figuren": {}}
        for rolle, rig in rigs.items():
            u = umriss(rig)
            p = _auf_spielebene(u, cx, cz)
            da = sichtbar_ab.get(rolle, 0) <= f and not rig.hide_render
            breite, hoehe = max(1e-6, p[1] - p[0]), max(1e-6, p[3] - p[2])
            ix = max(0.0, min(p[1], cx + halb_b) - max(p[0], cx - halb_b)) / breite
            iz = max(0.0, min(p[3], cz + halb_h) - max(p[2], cz - halb_h)) / hoehe
            zeile["figuren"][rolle] = {"x": round(rig.matrix_world.translation.x, 3), "tiefe": round(u[4], 3), "umriss": [round(v, 3) for v in u[:4]], "da": bool(da),
                                       "im_bild": round(ix * iz, 3), "oben_frei": round((cz + halb_h - p[3]) / bh, 3), "unten_frei": round((p[2] - (cz - halb_h)) / bh, 3),
                                       "links_frei": round((p[0] - (cx - halb_b)) / (2 * halb_b), 3), "rechts_frei": round((cx + halb_b - p[1]) / (2 * halb_b), 3)}
        out.append(zeile)
    return out


def baue_szene(m, sz, korrekturen=None):
    sc = szene.neue_szene(sz["id"])
    sc.frame_start, sc.frame_end = sz["bild0"], sz["bild1"]
    umg = sz.get("umgebung", {})
    info = regie.ORTE[sz["ort"]](lebendig=umg.get("lebendig", "voll"), **({"wetter": umg["wetter"]} if umg.get("wetter") else {}))
    rigs = _baue_figuren(m, sz, info)
    toene = [dict(t, t=round((t["bild"] - 1) / sc.render.fps, 3)) for t in sz.get("ton", [])]
    ist = _fuehre_bewegungen_aus(m, sz, rigs, sc, toene)
    _ausdruecke_und_blicke(m, sz, rigs, sc)
    effekte = _effekte(sz, sc, info)
    cam, kameraplan = _kamera(m, sz, rigs, sc, korrekturen, toene)
    sc.frame_set(sz["bild0"])
    return sc, {"rigs": rigs, "kamera": cam, "kameraplan": kameraplan, "bewegungen": ist, "effekte": effekte, "toene": sorted(toene, key=lambda t: (t["bild"], t["art"])),
                "ort": {k: v for k, v in info.items() if isinstance(v, (int, float, str, tuple, list))}}
