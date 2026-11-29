"""Uebergabepruefung nach dem Bau: Hat die Regie getan, was entschieden war? (Auftrag 13, Arbeitspaket 1). Ohne Blender lauffaehig.

Die Regie (studio/regie.py) trifft beim Bauen eigene Entscheidungen: sie dreht eine Gehrichtung um, wenn kein Platz ist, kuerzt
einen Weg am Buehnenrand, laesst ein Monster stehen, wenn der Abstand nicht reicht. Nichts davon stand bisher irgendwo – das naechste
Modul und der Bericht kannten nur den PLAN. Diese Pruefung vergleicht das Modell (Soll) mit der Vermessung der gebauten Szene (Ist,
qa/szene_vermessen.py) und meldet jede Abweichung, die groesser ist als ihre Grenze:

    bewegung.fehlt              geplante Fortbewegung, gebauter Weg < 5 cm                                              FEHLER
    bewegung.weg                gebauter Weg < 50 % des natuerlichen Wegs fuer diese Dauer (Schrittfrequenz x Schrittlaenge,
                                von der Bewegungsbibliothek berechnet): die Figur laeuft auf der Stelle                 FEHLER
                                50 – 80 %: deutlich verkuerzt                                                           Hinweis
    bewegung.richtung           gebaute Richtung ist der entschiedenen entgegengesetzt. Stammt die Richtung aus dem Text oder
                                einer Vorgabe: FEHLER. War sie eine Annahme: Hinweis (zulaessig, aber bisher nicht protokolliert).
    kamera.bewegung             geplante Kamerabewegung (statisch / Push-in / Schwenk) nicht gebaut: FEHLER; Tempo weicht um mehr
                                als 20 % (mindestens 0,3 %/s) ab: Hinweis
    kamera.ziel_unsichtbar      Kopf der Zielfigur in weniger als der Haelfte der Einstellung zu mindestens 50 % im Bild.
                                Ziel ist EINE Figur: FEHLER; Ziel "beide": Hinweis
    kamera.handlung_unsichtbar  eine Bewegung, Geste oder ein Ausdruck ist in weniger als der Haelfte seiner Dauer im Bild   Hinweis
    figur.fehlt                 eine Rolle der Szene wurde nicht gebaut                                                 FEHLER
    ton.geplant_fehlt           ein im Plan stehender Ton fehlt im gebauten Tonplan                                     FEHLER
    ton.schritte_fehlen         Fortbewegung am Boden ohne Schritt-Ton auf gemessenen Fussaufsaetzen                    Hinweis
    raum.ineinander / raum.beruehrung   aus qa/figurenabstand.py (dort begruendet)

Die Grenzen 50 % / 80 % / 20 % sind VORLAEUFIG (Arbeitspaket 1): gesetzt nach den Faellen aus Auftrag 12 (Rennen auf der Stelle:
11 % des natuerlichen Wegs; verkuerzter Gang am Buehnenrand), nicht an Zuschauern kalibriert.
"""
from . import befund, modell

QUELLE = "studio/kern/sollist.py"
SEITE = 1080 / 1920
WEG_FEHLT_M, WEG_FEHLER, WEG_HINWEIS = 0.05, 0.5, 0.8
KAMERA_TOLERANZ = (0.3, 0.2)            # %/s absolut, Anteil des Solls
SICHTBAR_ANTEIL = 0.5
GESTE_BILDER = 30


def _x(bilder, rig, bild):
    f = bilder.get(bild, {}).get("figuren", {}).get(rig)
    return f.get("wurzel_x") if f else None


def _anteil(bilder, rig, bild0, bild1, feld, schwelle):
    werte = [(bilder[b]["figuren"].get(rig) or {}).get(feld) for b in range(bild0, bild1 + 1) if b in bilder]
    werte = [w for w in werte if w is not None]
    return (sum(w >= schwelle for w in werte) / len(werte)) if werte else None


def pruefe(m, bau, vermessungen, schritt=None, abstand=None):
    """bau: {szene: Bauinfo aus skripte/21_bauen_und_messen.py}; vermessungen: {szene: Vermessung}; abstand: qa/figurenabstand.werte_szene."""
    out = []
    m.setdefault("ist", {})
    g = modell.gueltig(m)
    fps = m["planung"].get("fps", 30)

    def melde(regel, stufe, text, ursache=None, messwert=None, grenze=None, **ort):
        out.append(befund.neu(regel, stufe, text, schritt=schritt, quelle=QUELLE, ort=ort, ursache=ursache, messwert=messwert, grenze=grenze))

    for sz in m["szenen"]:
        sid = sz["id"]
        info, v = bau.get(sid), vermessungen.get(sid)
        if info is None or v is None:
            melde("figur.fehlt", "fehler", f"Szene {sid} wurde nicht gebaut oder nicht vermessen", szene=sid)
            continue
        bilder = {b["bild"]: b for b in v["bilder"]}
        rigs = info.get("rigs", {})
        rolle_von = {r: k for k, r in rigs.items()}
        ist = m["ist"].setdefault(sid, {"bewegungen": {}, "einstellungen": {}})
        for rolle in sz["figuren"]:
            if rolle not in rigs:
                melde("figur.fehlt", "fehler", f"Rolle '{rolle}' wurde nicht gebaut", szene=sid, figur=rolle)
        rand = info.get("buehne_x", [-2.3, 2.3])
        # ---- Bewegungen
        for b in sz["bewegungen"]:
            rig = rigs.get(b["figur"])
            if rig is None:
                continue
            ende = min(b.get("bild1", b["bild0"] + GESTE_BILDER), sz["bild1"])
            if b["art"] in modell.FORTBEWEGUNG:
                x0, x1 = _x(bilder, rig, b["bild0"]), _x(bilder, rig, ende)
                if x0 is None or x1 is None:
                    continue
                weg, natur = abs(x1 - x0), (info.get("bewegungen", {}).get(b["id"]) or {}).get("natur_weg_m")
                soll_r = {"rechts": 1, "links": -1}.get(b.get("richtung"))
                ist_r = 0 if weg < WEG_FEHLT_M else (1 if x1 > x0 else -1)
                frei = (rand[1] - x0) if (soll_r or ist_r or 1) > 0 else (x0 - rand[0])
                ist["bewegungen"][b["id"]] = {"x0": round(x0, 3), "x1": round(x1, 3), "weg_m": round(weg, 3), "natur_weg_m": natur,
                                              "richtung_ist": {1: "rechts", -1: "links", 0: None}[ist_r], "frei_bis_buehnenrand_m": round(frei, 3)}
                wer = f"{b['figur']}: {b['art']} (Bewegung {b['id']}, {(ende - b['bild0'] + 1) / fps:.1f} s)"
                ursache = f"Start bei x = {x0:.2f} m, bis zum Buehnenrand in Planrichtung {frei:.2f} m; die Regie kuerzt den Weg am Rand und an anderen Figuren"
                ort = dict(szene=sid, figur=b["figur"], satz=sz["beats"][b["beat"]]["satz"], von_s=round((b["bild0"] - 1) / fps, 2), bis_s=round(ende / fps, 2))
                if weg < WEG_FEHLT_M:
                    melde("bewegung.fehlt", "fehler", f"{wer} wurde nicht gebaut: Weg {weg * 100:.0f} cm", ursache=ursache, messwert={"weg_m": round(weg, 3), "natur_weg_m": natur},
                          grenze=f"Weg >= {WEG_FEHLT_M * 100:.0f} cm", **ort)
                elif natur:
                    anteil = weg / natur
                    if anteil < WEG_HINWEIS:
                        stufe = "fehler" if anteil < WEG_FEHLER else "hinweis"
                        melde("bewegung.weg", stufe, f"{wer}: gebauter Weg {weg:.2f} m = {anteil:.0%} des natuerlichen Wegs ({natur:.2f} m)"
                              + (" – die Beine laufen viel schneller, als die Figur vorankommt (Laufen auf der Stelle)" if stufe == "fehler" else " – deutlich verkuerzt"), ursache=ursache,
                              messwert={"weg_m": round(weg, 3), "natur_weg_m": natur, "anteil": round(anteil, 3)},
                              grenze=f"Fehler unter {WEG_FEHLER:.0%}, Hinweis unter {WEG_HINWEIS:.0%} (vorlaeufig)", **ort)
                if soll_r and ist_r and soll_r != ist_r:
                    e = g.get(f"szenen[{sid}].bewegungen[{b['id']}].richtung")
                    geschuetzt = bool(e) and e["herkunft"] in modell.GESCHUETZT
                    melde("bewegung.richtung", "fehler" if geschuetzt else "hinweis",
                          f"{wer}: entschieden war '{b['richtung']}', gebaut wurde '{ist['bewegungen'][b['id']]['richtung_ist']}'"
                          + (f" – die Richtung stammt aus {e['herkunft']} und darf nicht geaendert werden" if geschuetzt else
                             " – die Richtung war eine Annahme; die Regie hat sie geaendert, ohne es zu protokollieren"),
                          ursache="studio/regie.baue_szene(): 'kein Platz Richtung Monster: andersherum gehen'", messwert={"soll": b["richtung"], "x0": round(x0, 3), "x1": round(x1, 3)},
                          **ort)
                if weg >= WEG_FEHLT_M and b["figur"] in rigs and info.get("fliegt", {}).get(b["figur"]) is not True:
                    n = sum(1 for t in info.get("toene", []) if t.get("quelle") == "Fussaufsatz gemessen" and b["bild0"] <= t["bild"] <= ende
                            and t.get("figur", rig) == rig)
                    ist["bewegungen"][b["id"]]["schritt_toene"] = n
                    if n == 0:
                        melde("ton.schritte_fehlen", "hinweis", f"{wer}: kein Schritt-Ton auf einem gemessenen Fussaufsatz", **ort)
            if b["art"] != "erscheinen":
                a = _anteil(bilder, rig, b["bild0"], ende, "koerper_sichtbar", 0.25)
                if a is not None and a < SICHTBAR_ANTEIL:
                    melde("kamera.handlung_unsichtbar", "hinweis", f"{b['figur']}: {b.get('name') or b['art']} (Bewegung {b['id']}) ist nur in {a:.0%} ihrer Dauer im Bild",
                          messwert={"anteil_im_bild": round(a, 3)}, grenze=f"mindestens {SICHTBAR_ANTEIL:.0%} der Dauer zu mindestens 25 % im Bild",
                          szene=sid, figur=b["figur"], satz=sz["beats"][b["beat"]]["satz"], von_s=round((b["bild0"] - 1) / fps, 2), bis_s=round(ende / fps, 2))
        for a_ in sz["ausdruecke"]:
            rig = rigs.get(a_["figur"])
            if rig is None:
                continue
            ende = min(a_["bild"] + GESTE_BILDER, sz["bild1"])
            a = _anteil(bilder, rig, a_["bild"], ende, "kopf_sichtbar", 0.5)
            if a is not None and a < SICHTBAR_ANTEIL:
                melde("kamera.handlung_unsichtbar", "hinweis", f"{a_['figur']}: Ausdruck '{a_['ausdruck']}' ist nur in {a:.0%} der ersten Sekunde im Bild",
                      messwert={"anteil_im_bild": round(a, 3)}, grenze=f"Kopf in mindestens {SICHTBAR_ANTEIL:.0%} der Bilder zu mindestens 50 % im Bild",
                      szene=sid, figur=a_["figur"], satz=sz["beats"][a_["beat"]]["satz"], von_s=round((a_["bild"] - 1) / fps, 2), bis_s=round(ende / fps, 2))
        # ---- Kamera
        erscheint = {b["figur"]: b["bild0"] for b in sz["bewegungen"] if b["art"] == "erscheinen"}
        for e in sz["einstellungen"]:
            b0, b1 = e["bild0"] + e.get("sprung_bilder", 0), e["bild1"]
            if b0 not in bilder or b1 not in bilder or b1 <= b0:
                continue
            (xa, _, ha), (xb, _, hb) = bilder[b0]["kamera"], bilder[b1]["kamera"]
            t = (b1 - b0) / fps
            zoom = ((ha / hb) ** (1 / t) - 1) * 100
            schwenk = (xb - xa) / (ha * SEITE) / t * 100
            ist["einstellungen"][str(e["nr"])] = {"zoom_pct_s": round(zoom, 2), "schwenk_pct_s": round(schwenk, 2), "bildhoehe_m": [round(ha, 3), round(hb, 3)]}
            soll_z = e["tempo_pct_s"] if e["bewegung"] == "push_in" else 0.0
            soll_s = e["tempo_pct_s"] if e["bewegung"] == "schwenk" else 0.0
            tol = lambda soll: max(KAMERA_TOLERANZ[0], KAMERA_TOLERANZ[1] * abs(soll))
            ort = dict(szene=sid, einstellung=e["nr"], von_s=round((e["bild0"] - 1) / fps, 2), bis_s=round(e["bild1"] / fps, 2))
            mw = {"soll": e["bewegung"], "soll_pct_s": e["tempo_pct_s"], "zoom_pct_s": round(zoom, 2), "schwenk_pct_s": round(schwenk, 2)}
            art_ist = "push_in" if zoom > KAMERA_TOLERANZ[0] else ("pull_out" if zoom < -KAMERA_TOLERANZ[0] else ("schwenk" if abs(schwenk) > KAMERA_TOLERANZ[0] else "statisch"))
            if e["bewegung"] == "schwenk" and abs(zoom) <= KAMERA_TOLERANZ[0]:
                art_ist = "schwenk" if abs(schwenk) > KAMERA_TOLERANZ[0] else "statisch"
            if art_ist != e["bewegung"]:
                melde("kamera.bewegung", "fehler", f"Einstellung {e['nr']}: geplant {e['bewegung']} ({e['tempo_pct_s']} %/s), gebaut {art_ist} "
                                                   f"(Zoom {zoom:+.2f} %/s, seitlich {schwenk:+.2f} %/s)", messwert=mw, **ort)
            elif abs(zoom - soll_z) > tol(soll_z) or abs(abs(schwenk) - soll_s) > tol(soll_s):
                melde("kamera.bewegung", "hinweis", f"Einstellung {e['nr']}: Tempo weicht ab – geplant {e['tempo_pct_s']} %/s, gebaut Zoom {zoom:+.2f} %/s, seitlich {schwenk:+.2f} %/s",
                      messwert=mw, grenze="20 % des Solls, mindestens 0,3 %/s", **ort)
            ziele = [e["ziel"]] if e["ziel"] != "beide" else [r for r in sz["figuren"] if erscheint.get(r, 0) <= e["bild1"]]
            for rolle in ziele:
                rig = rigs.get(rolle)
                if rig is None:
                    continue
                ab = max(b0, erscheint.get(rolle, b0))
                a = _anteil(bilder, rig, ab, b1, "kopf_sichtbar", 0.5)
                if a is not None and a < SICHTBAR_ANTEIL:
                    melde("kamera.ziel_unsichtbar", "fehler" if e["ziel"] != "beide" else "hinweis",
                          f"Einstellung {e['nr']} ({e['groesse']} auf {e['ziel']}): der Kopf von {rolle} ist nur in {a:.0%} der Einstellung im Bild",
                          messwert={"anteil_im_bild": round(a, 3)}, grenze=f"Kopf in mindestens {SICHTBAR_ANTEIL:.0%} der Bilder zu mindestens 50 % im Bild", figur=rolle, **ort)
        # ---- Ton
        gebaut = {t["art"] for t in info.get("toene", [])}
        for art in sorted({t["art"] for t in sz["ton"]}):
            if art not in gebaut:
                melde("ton.geplant_fehlt", "fehler", f"der geplante Ton '{art}' fehlt im gebauten Tonplan der Szene", szene=sid)
        # ---- Raum und Szenenpruefung (vorhandene Werkzeuge, einheitliches Format)
        if abstand is not None:
            out.extend(befund.aus_figurenabstand(abstand(v), schritt=schritt, rolle_von=rolle_von))
        if info.get("szenenpruefung"):
            out.extend(befund.aus_szenenpruefung(info["szenenpruefung"], sid, schritt=schritt))
    return out
