"""Regie (Auftrag 10): baut eine Szene aus dem Plan (studio/planung.py) – Schauplatz, Figuren, Bewegungen, Ausdruecke, Kamera, Toene.

    from studio import regie
    sc, info = regie.baue_szene(plan_szene, drehbuch, korrekturen)

korrekturen = {Einstellungsnummer: {"dx": Meter, "dz": Meter, "faktor": Bildhoehe x}} – kommen aus der Selbstkorrektur
(skripte/12_geschichte_zu_storyboard.py) und verschieben bzw. weiten den Ausschnitt einer Einstellung.
Bildausschnitt je Einstellungsgroesse (h = Hoehe der Zielfigur(en), Fuesse = Bodenhoehe der Figur):
    totale        Bildhoehe max(4 m, 2,4 h), Fuesse bei 10 % ueber dem unteren Bildrand (Kopf aber nie tiefer als 68 % von oben)
    halbtotale    1,6 h, Fuesse bei 10 %
    halbnah       0,95 h, Kopf bei 28 % unter dem oberen Rand
    nah           0,60 h, Kopf bei 35 %
    grossaufnahme 0,33 h, Kopf bei 45 %
Bei "beide" muss der Ausschnitt beide Figuren fassen (Abstand + 0,8 m in der Breite).
Schritt-Toene (stampfen, schritt_weich) einer Fortbewegung werden auf die GEMESSENEN Fussaufsaetze gelegt.

Auftrag 11 – optionen (Standard = OPTIONEN_A10, damit skripte/12 und die Demo aus Auftrag 10 unveraendert bleiben):
    OPTIONEN_A11   gang="weich"      Hauptfigur geht mit bewegung.gehe(): Anlauf, AN_Gehen_Natur, Schlussschritt in den Stand; Strecke
                                     nach natuerlicher Schrittfrequenz (1,33 Schritte/s). A10: 1 m/s = 3,5 Schritte/s, danach sprangen
                                     die Fuesse in einem Bild in die Stehhaltung (13,7 cm, gemessen).
                   krampus="natur"   Krampus stampft mit Abrollen, Anlauf und Schlussschritt (A10: ein Huf blieb 10,2 cm in der Luft).
                   tempo="natuerlich"  Rennen mit 3 Schritten/s statt 2,2 m/s (A10: rund 6 Schritte/s).
                   schritte_ton=True leise Schritte der Hauptfigur auf ihren gemessenen Fussaufsaetzen.
"""
import bpy
from . import konfig, szene, schauplatz, figur, bewegung, monster, monsterbewegung as mb, mimik, kamera, bibliothek

ORTE = {"dorfstrasse_nacht": schauplatz.dorfstrasse_nacht, "kornfeld_mittag": schauplatz.kornfeld_mittag, "winterhof_nacht": schauplatz.winterhof_nacht,
        "gasse_nacht": schauplatz.gasse_nacht, "kinderzimmer_nacht": schauplatz.kinderzimmer_nacht}
RAHMEN = {"totale": (None, "fuesse", 0.10), "halbtotale": (1.6, "fuesse", 0.10), "halbnah": (0.95, "kopf", 0.28), "nah": (0.60, "kopf", 0.35),
          "grossaufnahme": (0.33, "kopf", 0.45)}
SCHRITT_TOENE = ("stampfen", "schritt_weich")
KOPF_HOECHSTENS = 0.68        # Kopfmitte hoechstens so weit unter dem oberen Bildrand – das Untertitelband beginnt bei 0,755
BUEHNE_X = (-2.3, 2.3)
OPTIONEN_A10 = {"gang": "a10", "krampus": "bodenkontakt", "tempo": "a10", "schritte_ton": False, "abstand": 0.0}
OPTIONEN_A11 = {"gang": "weich", "krampus": "natur", "tempo": "natuerlich", "schritte_ton": True, "abstand": 0.9}
# abstand (Auftrag 11): Mindestabstand Mitte zu Mitte zwischen zwei Figuren, wenn eine auf die andere zugeht oder zustampft. Im ersten Lauf
# der Kette stampfte der Krampus bis direkt hinter das Kind (die Figuren ueberlappten, keine Pruefregel bemerkte es).


def familie(o):
    out = []
    for c in o.children:
        out += [c] + familie(c)
    return out


def _kopf(rig):
    if rig.get("studio_typ") == "figur":
        return rig.matrix_world @ rig.pose.bones["kopf"].head
    teile = [t for t in familie(rig) if t.type == "MESH" and t.get("studio_teilart") == "gesicht"]
    pts = [t.matrix_world @ v.co for t in teile for v in t.data.vertices]
    if not pts:
        return rig.matrix_world.translation
    from mathutils import Vector
    return sum(pts, Vector()) / len(pts)


def _hoehe(rig, manifest):
    if rig.get("studio_typ") == "figur":
        return konfig.KOERPERHOEHE_KIND
    return manifest["monster"].get(rig.get("studio_vorlage", rig.get("studio_figur")), {}).get("hoehe_m", 2.2)


def _sichtbar_ab(rig, bild, bild0):
    """Monster ist vor `bild` unsichtbar (Auftritt im Satz seiner ersten Erwaehnung)."""
    teile = [rig] + familie(rig) + [o for o in bpy.data.objects if o.name.startswith("FX_Schatten") and rig.get("studio_figur", "") in o.name]
    for o in teile:
        for f, wert in ((bild0, True), (bild - 1, True), (bild, False)):
            o.hide_render = wert
            o.keyframe_insert("hide_render", frame=f)
        o.hide_render = False
        o["erscheint_ab"] = bild                                      # fuer die Vermessung: das Teil gehoert dazu, auch wenn es anfangs verborgen ist


def rahmen(e, rigs, ziele, sc, manifest, korrektur=None):
    """Ausschnitt einer Einstellung: deckt die Zielfigur(en) ueber die GANZE Einstellung ab (5 Stichbilder – eine laufende Figur
    bleibt im Bild), Groesse nach RAHMEN. Gilt fuer die Mitte der Einstellung; Push-in und Schwenk gleicht baue_szene aus."""
    teile = [rigs[z] for z in ziele if z in rigs]
    stich = [int(e["bild0"] + (e["bild1"] - e["bild0"]) * q) for q in (0.0, 0.25, 0.5, 0.75, 1.0)]
    xs, kopf_z, fuesse = [], [], []
    for f in stich:
        sc.frame_set(f)
        for r in teile:
            k = _kopf(r)
            xs.append(k.x)
            kopf_z.append(k.z)
            fuesse.append(r.matrix_world.translation.z)
    h = max(_hoehe(r, manifest) for r in teile)
    faktor, bezug, lage = RAHMEN[e["groesse"]]
    bh = max(4.0, 2.4 * h) if faktor is None else faktor * h
    bh = max(bh, (max(xs) - min(xs) + 0.8) * konfig.HOEHE / konfig.BREITE)          # Weg und alle Ziele muessen in die Breite passen
    x = (min(xs) + max(xs)) / 2
    if bezug == "fuesse":
        z = min(fuesse) + (0.5 - lage) * bh                   # Fuesse liegen `lage` ueber dem unteren Bildrand ...
        z = min(z, max(kopf_z) + (KOPF_HOECHSTENS - 0.5) * bh)  # ... aber der Kopf bleibt ueber dem Untertitelband (weite Einstellung, kleine Figur)
    else:
        z = max(kopf_z) - (0.5 - lage) * bh                   # Kopf liegt `lage` unter dem oberen Bildrand
    if korrektur:
        bh *= korrektur.get("faktor", 1.0)
        x += korrektur.get("dx", 0.0)
        z += korrektur.get("dz", 0.0)
    lo, hi = konfig.BILDHOEHE_GRENZEN
    return round(x, 4), round(z, 4), round(max(lo, min(hi, bh)), 4)


def fussaufsaetze(rig, bild0, bild1):
    """Bilder, in denen ein Fuss der Figur auf dem Boden aufsetzt (tiefster Punkt eines Beins geht von > 1 cm auf <= 1 cm)."""
    sc = bpy.context.scene
    beine = {s: [o for o in familie(rig) if o.type == "MESH" and o.parent_type == "BONE" and o.parent_bone == f"bein.{s}"] for s in ("L", "R")}
    beine = {s: t for s, t in beine.items() if t}
    if not beine:
        return []
    boden = rig.matrix_world.translation.z
    vorher, out = {}, []
    for f in range(bild0, bild1 + 1):
        sc.frame_set(f)
        for s, teile in beine.items():
            z = min((o.matrix_world @ v.co).z for o in teile for v in o.data.vertices) - boden
            if s in vorher and vorher[s] > 0.01 >= z:
                out.append(f)
            vorher[s] = z
    return sorted(out)


def _schritt_toene(toene, rig, b0, b1, art, fps):
    """Schritt-Toene einer Fortbewegung auf die gemessenen Fussaufsaetze legen (vorhandene Schritt-Toene in diesem Bereich ersetzen)."""
    aufsaetze = fussaufsaetze(rig, b0, b1)
    if not aufsaetze:
        return 0
    alt = [t for t in toene if t["art"] in SCHRITT_TOENE and b0 <= t["bild"] <= b1]
    for t in alt:
        toene.remove(t)
    for f in aufsaetze:
        toene.append({"bild": f, "t": round((f - 1) / fps, 3), "art": alt[0]["art"] if alt else art, "quelle": "Fussaufsatz gemessen",
                      "figur": rig.name})                              # Auftrag 12: die Kontakt-Ton-Pruefung ordnet den Ton nur Aufsaetzen DIESER Figur zu
    return len(aufsaetze)


def _frei(x0, richtung, andere, abstand):
    """Wie weit eine Figur von x0 in `richtung` gehen kann: bis zum Buehnenrand und bis `abstand` vor der naechsten Figur in dieser Richtung."""
    rand = (BUEHNE_X[1] - x0) if richtung > 0 else (x0 - BUEHNE_X[0])
    for xa in andere:
        if (xa - x0) * richtung > 0:
            rand = min(rand, abs(xa - x0) - abstand)
    return max(0.0, rand)


def baue_szene(sp, d, korrekturen=None, optionen=None):
    korrekturen = korrekturen or {}
    o = dict(OPTIONEN_A10, **(optionen or {}))
    manifest = bibliothek.lies_manifest()
    sc = szene.neue_szene(sp["id"])
    sc.frame_start, sc.frame_end = sp["bild0"], sp["bild1"]
    info = ORTE[sp["ort"]](lebendig=sp.get("lebendig", "voll"), **({"wetter": sp["wetter"]} if sp.get("wetter") else {}))
    rollen = d["figuren"]
    rigs, ort_x = {}, {}
    n = sp["bild1"] - sp["bild0"] + 1
    for rolle in sp["figuren"]:
        f = rollen[rolle]
        if "monster" in f:
            x = info.get("monster_x", 0.6)
            tiefe = info.get("monster_tiefe", 0.3)
            if f["monster"] == "Krampus" and f.get("variante") == "augenringe_deutlich":
                w = monster.baue_krampus(f["monster"], x, tiefe, augenringe_stil="deutlich")
            else:
                w = monster.MONSTER[f["monster"]](f["monster"], x, tiefe)
            mb.baue_alle(w)
            mb.ruhe(w, sp["bild0"], sp["bild1"], ein=0)
            rigs[rolle] = w
        else:
            k = figur.baue_hauptfigur("Erzaehler", outfit=f.get("outfit") or "klassik")
            bewegung.baue_alle(k)
            k.location = (info["figur_x"], 0.0, info.get("figur_z", 0.0))
            if info.get("figur_z"):
                k["schwebt_erlaubt"] = True                           # sitzt im Bett
            bewegung.spiele(k, "AN_Stehen", sp["bild0"], wiederholungen=max(1.0, n / 60.0), halten=False)
            figur.ausdruck(k, "neutral", sp["bild0"])
            rigs[rolle] = k
        ort_x[rolle] = rigs[rolle].location.x
    erschienen = {a["figur"]: a["bild0"] for a in sp["aktionen"] if a["art"] == "erscheinen"}
    for rolle, f0 in erschienen.items():
        if f0 > sp["bild0"]:
            _sichtbar_ab(rigs[rolle], f0, sp["bild0"])
    toene = [dict(t) for t in sp["ton"]]
    for a in sp["aktionen"]:
        rig = rigs[a["figur"]]
        if a["art"] == "gehen" and o["gang"] == "weich" and rig.get("studio_typ") == "figur":
            dauer_s = (a["bild1"] - a["bild0"]) / sc.render.fps
            richtung = 1 if a.get("richtung", "rechts") == "rechts" else -1
            x0 = ort_x[a["figur"]]
            andere = [x for r_, x in ort_x.items() if r_ != a["figur"]]
            schritt = bpy.data.actions["AN_Gehen_Natur"]["schritt_m"] * abs(rig.scale.z)
            frei = _frei(x0, richtung, andere, o["abstand"])
            if frei < 2 * schritt and _frei(x0, -richtung, andere, o["abstand"]) > frei:   # kein Platz Richtung Monster: andersherum gehen
                richtung = -richtung                                                        # (die Richtung steht nie im Text, geschichte.py setzt sie fest)
                frei = _frei(x0, richtung, andere, o["abstand"])
            weg = bewegung.natuerlicher_weg(rig, dauer_s)                 # (Schritte - 1) * Schrittlaenge: ganze Schritte, passt zum Raster von gehe()
            if weg > frei:
                weg = int(frei / schritt) * schritt                       # nicht ueber den Buehnenrand: ganze Schritte weniger
            if weg >= schritt:
                r = bewegung.gehe(rig, x0, x0 + richtung * weg, a["bild0"], a["bild1"])
                ort_x[a["figur"]] = r["x_ende"]
                if o["schritte_ton"]:
                    _schritt_toene(toene, rig, a["bild0"], a["bild1"], "schritt_weich", sc.render.fps)
        elif a["art"] in ("gehen", "rennen"):
            dauer_s = (a["bild1"] - a["bild0"]) / sc.render.fps
            aktion = "AN_Gehen_Natur" if a["art"] == "gehen" else "AN_Rennen"
            richtung = 1 if a.get("richtung", "rechts") == "rechts" else -1
            x0 = ort_x[a["figur"]]
            if o["tempo"] == "natuerlich" and a["art"] == "rennen":       # Auftrag 11: Strecke nach der Schrittfrequenz, nicht 2,2 m/s
                weg = min(bewegung.natuerlicher_weg(rig, dauer_s, "AN_Rennen", weich=False), (BUEHNE_X[1] - x0) if richtung > 0 else (x0 - BUEHNE_X[0]))
                bewegung.laufe(rig, x0, x0 + richtung * weg, a["bild0"], a["bild1"], aktion="AN_Rennen")
                ort_x[a["figur"]] = x0 + richtung * weg
                if o["schritte_ton"]:
                    _schritt_toene(toene, rig, a["bild0"], a["bild1"], "schritt_weich", sc.render.fps)
                continue
            weg = min((1.0 if a["art"] == "gehen" else 2.2) * dauer_s, (BUEHNE_X[1] - x0) if richtung > 0 else (x0 - BUEHNE_X[0]))
            act = bpy.data.actions[aktion]
            zyklus = 2 * (act["schritt_m"] * abs(rig.scale.z) if "schritt_m" in act else 0.5)
            n = max(0, int(weg / zyklus - 0.25))                      # endet beim Fersenaufsatz (Phase n + 0,25): BEIDE Fuesse am Boden. Die letzte
            weg = (n + 0.25) * zyklus                                 # Gangpose bleibt stehen – mitten im Schwung hielt sie einen Fuss 2,7 cm in der Luft,
            x1 = x0 + richtung * weg                                  # bei halbem Zyklus sprangen die Fuesse 7-12 cm (beides gemessen)
            bewegung.laufe(rig, x0, x1, a["bild0"], a["bild1"], aktion=aktion)
            ort_x[a["figur"]] = x1
        elif a["art"] == "bewegen":
            x0 = ort_x[a["figur"]]
            x1 = max(BUEHNE_X[0], min(BUEHNE_X[1], x0 + (-1.0 if a.get("richtung", "links") == "links" else 1.0)))
            if o["abstand"]:                                          # Auftrag 11: nicht in eine andere Figur hineinstampfen
                r_ = 1 if x1 >= x0 else -1
                x1 = x0 + r_ * min(abs(x1 - x0), _frei(x0, r_, [x for k_, x in ort_x.items() if k_ != a["figur"]], o["abstand"]))
                if abs(x1 - x0) < 0.25:                               # zu wenig Platz: stehen bleiben (Geste und Mimik laufen trotzdem)
                    continue
            ist_krampus = rig.get("studio_vorlage", rig.get("studio_figur")) == "Krampus"
            mb.bewege(rig, x0, x1, a["bild0"], a["bild1"], bodenkontakt=("natur" if ist_krampus and o["krampus"] == "natur" else ist_krampus))
            ort_x[a["figur"]] = x1
            aufsaetze = fussaufsaetze(rig, a["bild0"], a["bild1"])
            if aufsaetze:                                             # Schritt-Toene auf die gemessenen Aufsaetze legen
                schritt = [t for t in toene if t["art"] in SCHRITT_TOENE and a["bild0"] <= t["bild"] <= a["bild1"]]
                for t in schritt:
                    toene.remove(t)
                for f in aufsaetze:
                    toene.append(dict({"bild": f, "t": round((f - 1) / sc.render.fps, 3), "art": schritt[0]["art"] if schritt else "stampfen", "quelle": "Fussaufsatz gemessen"},
                                      **({"figur": rig.name} if o["schritte_ton"] else {})))   # Figur nur mit OPTIONEN_A11 (Auftrag 12); der Standard A10 schreibt wie bisher
        elif a["art"] == "geste":
            if rig.get("studio_typ") == "figur":
                bewegung.spiele(rig, a["name"], a["bild0"], halten=False)
            else:
                mb.geste(rig, a["name"], a["bild0"])
    for e in sp["ausdruecke"]:
        rig = rigs[e["figur"]]
        if e["monster"]:
            mimik.mimik(rig, e["ausdruck"], e["bild"], dauer=4)
        else:
            figur.ausdruck(rig, e["ausdruck"], e["bild"])
    cam = kamera.anlegen()
    rahmen_je = {}
    for e in sp["einstellungen"]:
        ziele = [r for r in sp["figuren"] if r in rigs and (r not in erschienen or erschienen[r] <= e["bild1"])] if e["ziel"] == "beide" else [e["ziel"]]
        x, z, bh = rahmen(e, rigs, ziele, sc, manifest, korrekturen.get(e["nr"]))
        rahmen_je[e["nr"]] = (x, z, bh)
        tempo = e["tempo_pct_s"]
        zoom = tempo if e["bewegung"] == "push_in" else 0.0
        schwenk = (tempo if x < sum(r.location.x for r in rigs.values()) / len(rigs) else -tempo) if e["bewegung"] == "schwenk" else 0.0
        b0 = e["bild0"] + e["sprung_bilder"]
        halb = (e["bild1"] + 1 - b0) / sc.render.fps / 2          # Ausschnitt gilt fuer die Mitte: Startwerte so, dass Zoom/Schwenk dort ankommen
        bh0 = bh * (1 + zoom / 100.0) ** halb
        x0 = x - schwenk / 100.0 * (bh0 * konfig.BREITE / konfig.HOEHE) * halb
        if e["sprung_bilder"]:
            kamera.sprung(cam, e["bild0"], x0, z, bh0, dauer=e["sprung_bilder"])
        kamera.halten(cam, b0, e["bild1"] + 1, x0, z, bh0, zoom_pct_s=zoom, schwenk_x_pct_s=schwenk)
    sc.frame_set(sp["bild0"])
    return sc, {"rigs": {k: v.name for k, v in rigs.items()}, "rahmen": rahmen_je, "toene": sorted(toene, key=lambda t: t["bild"]), "ort": info}
