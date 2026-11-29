"""Produktionsunterlagen und Produktionsbericht aus Modell, Bau und Protokoll (Auftrag 14). Reines Python.

    schreibe_alle(modell, ausgabe, sprechzeiten, bau, tonplan)  ->  AUSGABE/produktionsmaterial/*.md
        drehbuch.md · szenenplan.md · figurenplan.md · animationsplan.md · kameraplan.md · audiouebersicht.md
    produktionsbericht(protokoll, modell, name)                  ->  Text des Produktionsberichts (Schritte, Befunde, Abnahme)

Nichts hier wird von Hand geschrieben: jede Zeile kommt aus dem Modell film/3, aus der Vermessung des Baus oder aus dem Protokoll.
"""
import os

from . import modell as M

FPS = 30


def _s(bild):
    return f"{(bild - 1) / FPS:.2f}"


def _tab(kopf, zeilen):
    out = ["| " + " | ".join(kopf) + " |", "|" + "|".join("---" for _ in kopf) + "|"]
    for z in zeilen:
        out.append("| " + " | ".join(str(x if x is not None else "–").replace("|", "/").replace("\n", " ") for x in z) + " |")
    return "\n".join(out)


def _herkunft(m, pfad):
    e = M.gueltig(m).get(pfad)
    return (e["herkunft"], e["grund"]) if e else ("–", "–")


def drehbuch(m, zeiten):
    ev = m["verstaendnis"]["ereignisse"]
    zt = {s.get("marke"): s for s in (zeiten or {}).get("saetze", [])}
    out = [f"# Drehbuch – {m['titel']}", "", f"Automatisch aus der Geschichte erzeugt (Textverstaendnis: {m['verstaendnis']['verfahren']}). Dauer {m['planung']['dauer_s']} s, "
           f"{len(m['szenen'])} Szenen, {sum(len(sz['beats']) for sz in m['szenen'])} Saetze.", "", "## Geschichte", "", m["quelle"]["text"] or "", ""]
    for sz in m["szenen"]:
        out += [f"## {sz['id']} – {sz['ort']} (Bild {sz['bild0']}–{sz['bild1']}, {_s(sz['bild0'])}–{_s(sz['bild1'] + 1)} s)", "",
                f"Figuren: {', '.join(sz['figuren'])} · Licht: {sz['licht'].get('stimmung')} · Uebergang: {sz['uebergang_rein']}", ""]
        for j, bt in enumerate(sz["beats"]):
            z = zt.get(bt["satz"], {})
            out += [f"### {bt['id']} · {_s(bt['bild0'])}–{_s(bt['bild1'] + 1)} s · „{bt['text']}“", ""]
            if z.get("rollen"):
                out.append(f"- Stimme: Rollen {', '.join(z['rollen'])}")
            for e in ev:
                if e["satz"] != bt["satz"]:
                    continue
                zusatz = [f"Richtung {e['richtung']}" if e.get("richtung") else None, f"von {e['von_seite']}" if e.get("von_seite") else None,
                          f"{e['bezug']['relation']} {e['bezug'].get('zu') or ''}".strip() if e.get("bezug") else None,
                          f"{e['lage']['relation']} {e['lage'].get('zu') or ''}".strip() if e.get("lage") else None,
                          f"{e['von']['relation']} {e['von']['ding']}" if e.get("von") else None, f"{e['ort']['relation']} {e['ort']['ding']}" if e.get("ort") else None,
                          "VERNEINT – wird nicht gezeigt" if e["verneint"] else None, f"nur {e['modal']} – wird nicht gezeigt" if e.get("modal") else None,
                          f"Zeit: {e['zeit']}" if e.get("zeit") else None, f"vermutlich {e['vermutlich']}" if e.get("vermutlich") else None]
                out.append(f"- verstanden {e['id']}: {e['typ']}/{e['art']}" + (f" – {e['wer']}" if e.get("wer") else "") + (f" – {e['objekt']}" if e.get("objekt") else "") +
                           ("" if not any(zusatz) else " (" + "; ".join(x for x in zusatz if x) + ")"))
            for x in sz["bewegungen"]:
                if x["beat"] == j:
                    out.append(f"- Bild {x['bild0']}–{x['bild1']}: {x['figur']} – {x['art']}" + (f" {x['name']}" if x.get("name") else "") +
                               (f" nach {x['richtung']}" if x.get("richtung") else "") + (f", x {x['x0']} → {x['x1']} m" if abs(x['x1'] - x['x0']) > 0.02 else "") +
                               (f", Tiefe {x['tiefe0']} → {x['tiefe1']} m" if abs(x['tiefe1'] - x['tiefe0']) > 0.02 else ""))
            for a in sz["ausdruecke"]:
                if a["beat"] == j:
                    out.append(f"- Bild {a['bild']}: {a['figur']} – Ausdruck {a['ausdruck']}")
            for e in sz["einstellungen"]:
                if e["beat"] == j:
                    out.append(f"- Kamera {e['nr']} (Bild {e['bild0']}–{e['bild1']}): {e['groesse']}, Ziel {e['ziel']}, {e['bewegung']} – {e['grund']}")
            for t in sz["ton"]:
                if t["beat"] == j:
                    out.append(f"- Ton Bild {t['bild']}: {t['art']}" + (f" ({t['name']})" if t.get("name") else "") + (f" – {t['figur']}" if t.get("figur") else ""))
            out.append("")
    return "\n".join(out)


def szenenplan(m):
    out = [f"# Szenenplan – {m['titel']}", "", _tab(["Szene", "Ort", "Bild", "Sekunden", "Dauer s", "Figuren", "Licht", "Wetter", "Effekte", "Uebergang"],
           [[sz["id"], sz["ort"], f"{sz['bild0']}–{sz['bild1']}", f"{_s(sz['bild0'])}–{_s(sz['bild1'] + 1)}", round((sz["bild1"] - sz["bild0"] + 1) / FPS, 2), ", ".join(sz["figuren"]),
             sz["licht"].get("stimmung"), sz["umgebung"].get("wetter"), ", ".join(x["art"] for x in sz["umgebung"]["effekte"]) or "–", sz["uebergang_rein"]] for sz in m["szenen"]]), ""]
    for sz in m["szenen"]:
        out += [f"## {sz['id']} – {sz['ort']}", "", "Herkunft des Orts: %s – %s" % _herkunft(m, f"szenen[{sz['id']}].ort"), ""]
        out.append(_tab(["Beat", "Bild", "Sekunden", "Satz"], [[bt["id"], f"{bt['bild0']}–{bt['bild1']}", f"{_s(bt['bild0'])}–{_s(bt['bild1'] + 1)}", bt["text"]] for bt in sz["beats"]]))
        if sz["umgebung"]["effekte"]:
            out += ["", "Umgebungseffekte:", ""]
            out.append(_tab(["Effekt", "Zeitpunkt", "aus Ereignis"], [[x["art"], x.get("rampen") or x.get("bilder") or f"{x.get('bild0')}–{x.get('bild1')}", x.get("ereignis")] for x in sz["umgebung"]["effekte"]]))
        for h in sz.get("planhinweise", []):
            out.append(f"- Hinweis der Stellprobe: {h}")
        out.append("")
    return "\n".join(out)


def figurenplan(m):
    out = [f"# Figurenplan – {m['titel']}", "", _tab(["Rolle", "Art", "Figur der Bibliothek", "Outfit / Variante", "Name im Text", "Hoehe m", "Herkunft der Wahl"],
           [[r, f["art"], f.get("monster") or f.get("vorlage"), f.get("outfit") or f.get("variante"), f.get("name_im_text"), f.get("hoehe_m"),
             "%s – %s" % _herkunft(m, f"figuren.{r}.{'monster' if f['art'] == 'monster' else 'vorlage'}")] for r, f in m["figuren"].items()]), "", "## Stellprobe je Szene", ""]
    for sz in m["szenen"]:
        out += [f"### {sz['id']} – {sz['ort']}", "", _tab(["Rolle", "x m", "Tiefe m", "Blick", "sichtbar ab Bild", "verborgen hinter", "Seite (Herkunft)"],
                [[r, sp.get("x"), sp.get("tiefe"), {1: "rechts", -1: "links"}.get(sp.get("blick")), sp.get("sichtbar_ab"), sp.get("verborgen_hinter"),
                  (f"{sp['seite']} (%s – %s)" % _herkunft(m, f"szenen[{sz['id']}].stellprobe.{r}.seite")) if sp.get("seite") else "–"] for r, sp in sz["stellprobe"].items()]), ""]
    return "\n".join(out)


def animationsplan(m, bau):
    out = [f"# Animationsplan – {m['titel']}", "", "Soll = Plan der Stellprobe, Ist = gebaut und vermessen (skripte/31_bauen.py). Herkunft: text = steht im Text, regel = folgt zwingend, "
           "annahme = der Text laesst es offen.", ""]
    for sz in m["szenen"]:
        ist = {x["id"]: x for x in (bau.get(sz["id"]) or {}).get("bewegungen", [])}
        zeilen = []
        for x in sz["bewegungen"]:
            i = ist.get(x["id"], {})
            h, g = _herkunft(m, f"szenen[{sz['id']}].bewegungen[{x['id']}].art")
            zeilen.append([x["id"], sz["beats"][x["beat"]]["id"], x["figur"], x["art"] + (f" {x['name']}" if x.get("name") else "") + (f" ({x['weise']})" if x.get("weise") else ""),
                           f"{x['bild0']}–{x['bild1']}", x.get("richtung"), f"{x['x0']} → {x['x1']}", f"{x['tiefe0']} → {x['tiefe1']}", i.get("x1_ist"),
                           (f"{i.get('schritte')} Schritte" if i.get("schritte") else "") + (f", {len(i['aufsaetze'])} Aufsaetze" if i.get("aufsaetze") else "") or "–", h, g])
        out += [f"## {sz['id']} – {sz['ort']}", "", _tab(["Nr.", "Beat", "Figur", "Bewegung", "Bild", "Richtung", "x Soll m", "Tiefe m", "x Ist m", "gebaut", "Herkunft", "Grund"], zeilen), ""]
        if sz["ausdruecke"]:
            out += [_tab(["Ausdruck", "Bild", "Figur", "Herkunft", "Grund"], [[a["ausdruck"], a["bild"], a["figur"], *_herkunft(m, f"szenen[{sz['id']}].ausdruecke[{a['id']}].ausdruck")] for a in sz["ausdruecke"]]), ""]
        if sz.get("blicke"):
            out += [_tab(["Blick", "Bild", "Figur", "zu x", "Grund"], [["Blick", bl["bild"], bl["figur"], bl["zu_x"], bl.get("grund") or f"Ereignis {bl.get('ereignis')}"] for bl in sz["blicke"]]), ""]
    return "\n".join(out)


def kameraplan(m, bau):
    out = [f"# Kameraplan – {m['titel']}", ""]
    alle = [e for sz in m["szenen"] for e in sz["einstellungen"]]
    out += [f"{len(alle)} Einstellungen, mittlere Dauer {sum(e['bild1'] - e['bild0'] + 1 for e in alle) / FPS / max(1, len(alle)):.2f} s. Schnitte zwischen Einstellungen sind hart, "
            "zwischen Szenen liegt eine Abblende.", ""]
    for sz in m["szenen"]:
        ist = {x["nr"]: x for x in (bau.get(sz["id"]) or {}).get("kameraplan", [])}
        zeilen = []
        for e in sz["einstellungen"]:
            i = ist.get(e["nr"], {})
            zeilen.append([e["nr"], f"{e['bild0']}–{e['bild1']}", round((e["bild1"] - e["bild0"] + 1) / FPS, 2), e["groesse"], e["ziel"] + (f" ({', '.join(e['ziel_rollen'])})" if e["ziel"] in ("beide", "ort") and e["ziel_rollen"] else ""),
                           e["bewegung"] + (f" {e['tempo_pct_s']} %/s" if e.get("tempo_pct_s") else ""), i.get("bildhoehe"), i.get("x", f"{i.get('x_von')} → {i.get('x_bis')}" if i.get("x_von") is not None else None), e["grund"]])
        out += [f"## {sz['id']} – {sz['ort']}", "", _tab(["Nr.", "Bild", "Dauer s", "Groesse", "Ziel", "Bewegung", "Bildhoehe m (gebaut)", "Bildmitte x m (gebaut)", "Grund"], zeilen), ""]
    k = (m.get("korrekturen") or {}).get("bildausschnitt") or {}
    out += ["## Korrekturen des Bildausschnitts nach der Vermessung", "", "keine" if not k else _tab(["Einstellung", "Korrektur"], [[a, b] for a, b in k.items()]), ""]
    return "\n".join(out)


def audiouebersicht(m, zeiten, bau, tonplan):
    z = zeiten or {}
    out = [f"# Audiouebersicht – {m['titel']}", "", "## Stimme", "",
           f"Piper, Stimme {z.get('stimme')}, Tempo {z.get('tempo')}, Tonhoehe {z.get('tonhoehe_halbtoene')} Halbtoene. {z.get('woerter_gesamt')} Woerter in {z.get('sprechende_s')} s "
           f"({z.get('woerter_pro_min')} Woerter/min); von der Spracherkennung bestaetigt: {z.get('woerter_von_der_erkennung_bestaetigt')}.", "",
           _tab(["Satz", "Sekunden", "Text", "Rollen"], [[s.get("marke"), f"{s['start']:.2f}–{s['ende']:.2f}", s["text"], ", ".join(s.get("rollen", ["erzaehler"]))] for s in z.get("saetze", [])]), "",
           "## Geraeusche je Szene (nach dem Bau: Schritte liegen auf gemessenen Fussaufsaetzen)", ""]
    for sz in m["szenen"]:
        toene = (bau.get(sz["id"]) or {}).get("toene") or sz["ton"]
        einzeln = [t for t in toene if not str(t["art"]).startswith("schritt") and t["art"] != "stampfen"]
        schritte = {}
        for t in toene:
            if str(t["art"]).startswith("schritt") or t["art"] == "stampfen":
                s = schritte.setdefault((t["art"], t.get("rolle") or t.get("figur")), [])
                s.append(t["bild"])
        out += [f"### {sz['id']} – {sz['ort']}", "", _tab(["Sekunde", "Bild", "Klang", "Figur", "Quelle"],
                [[f"{t['t']:.2f}", t["bild"], t["art"] + (f" ({t['name']})" if t.get("name") else "") + (" – fern" if t.get("fern") else ""), t.get("figur") or t.get("rolle"),
                  t.get("quelle") or (f"Ereignis {t['ereignis']}" if t.get("ereignis") else "Plan")] for t in einzeln]), ""]
        if schritte:
            out += [_tab(["Schritte", "Figur", "Anzahl", "Bilder der Fussaufsaetze"], [[a, r, len(b), ", ".join(str(x) for x in b)] for (a, r), b in schritte.items()]), ""]
    out += ["## Musik", "", f"Spannungskurve (Sekunde, Staerke 0–1): {m.get('musik', {}).get('spannung')}", "", m.get("musik", {}).get("erklaerung", ""), "",
            "## Mischung", "", "\n".join(f"- {k}: {v}" for k, v in (tonplan or {}).items() if k not in ("spannung",)), "",
            "Gehoert hat diese Mischung niemand. Gemessen sind Lautheit, Spitzenpegel, Abstand der Sprache zur Begleitung, Einsatz jedes Effekts an seinem Bild und die Verstaendlichkeit "
            "fuer eine Spracherkennung (Schritt 14 im Produktionsbericht).", ""]
    return "\n".join(out)


def schreibe_alle(m, aus, zeiten, bau, tonplan):
    ordner = os.path.join(aus, "produktionsmaterial")
    os.makedirs(ordner, exist_ok=True)
    texte = {"drehbuch.md": drehbuch(m, zeiten), "szenenplan.md": szenenplan(m), "figurenplan.md": figurenplan(m), "animationsplan.md": animationsplan(m, bau),
             "kameraplan.md": kameraplan(m, bau), "audiouebersicht.md": audiouebersicht(m, zeiten, bau, tonplan)}
    out = []
    for name, text in texte.items():
        with open(os.path.join(ordner, name), "w", encoding="utf-8") as f:
            f.write(text + "\n")
        out.append(os.path.join(ordner, name))
    return out


def _ort(o):
    return ", ".join(f"{k} {v}" for k, v in (o or {}).items() if v is not None) or "–"


def produktionsbericht(p, m, name):
    out = [f"# Produktionsbericht und Qualitaetsbericht – {name}", "", f"Lauf vom {p.get('start')}, Git-Stand {p.get('git_stand')}, Steuerung: {p.get('steuerung')}.", "",
           f"**Gesamturteil der Kette: {p.get('gesamturteil')}**", "",
           "Dieses Urteil ist aus den Zustaenden der 21 Schritte BERECHNET. „Technisch bestanden“ heisst: alle Schritte sind gelaufen und kein Fehler ist offen. "
           "Es heisst nicht, dass der Film gut ist – das kann nur ein Mensch am fertigen Video beurteilen.", "",
           f"Menschliche Abnahme: Sichtpruefung {p['menschliche_abnahme']['sichtpruefung']}, Hoerpruefung {p['menschliche_abnahme']['hoerpruefung']}.", "", "## Die 21 Schritte", "",
           _tab(["Nr.", "Schritt", "System", "Zustand", "Fehler", "Hinweise", "Sekunden", "Grund / Modul"],
                [[s["nr"], s["name"], s.get("system"), s["zustand"], s.get("fehler", 0), s.get("hinweise", 0), s.get("sekunden"), s.get("grund") or s.get("modul")] for s in p["schritte"]]), ""]
    bef = p.get("befunde", [])
    fehler, hinweise = [b for b in bef if b["stufe"] == "fehler"], [b for b in bef if b["stufe"] == "hinweis"]
    out += [f"## Befunde: {len(fehler)} Fehler, {len(hinweise)} Hinweise", ""]
    for titel, liste in (("Fehler", fehler), ("Hinweise", hinweise)):
        out += [f"### {titel}", "", "keine" if not liste else _tab(["Nr.", "Schritt", "Regel", "Wo", "Befund", "Messwert", "Grenze", "Ursache", "Status"],
                [[b["id"], b["schritt"], b["regel"], _ort(b["ort"]), b["text"], b.get("messwert"), b.get("grenze"), b.get("ursache"), b["status"]] for b in liste]), ""]
    out += ["## Was die einzelnen Schritte ergeben haben", ""]
    kurz = ("nr", "name", "system", "stand_des_moduls", "zustand", "sekunden", "fehler", "hinweise", "befunde", "dateien", "modul", "grund")
    for s in p["schritte"]:
        rest = {k: v for k, v in s.items() if k not in kurz}
        if rest:
            out += [f"### Schritt {s['nr']} – {s['name']} ({s['zustand']})", ""]
            for k, v in rest.items():
                text = str(v)
                out.append(f"- {k}: {text if len(text) < 1500 else text[:1500] + ' …'}")
            out.append("")
    if m is not None:
        h = M.herkunft_zaehlen(m)
        out += ["## Entscheidungen nach Herkunft", "", "text = steht in der Geschichte · regel = folgt aus dem Text oder der Buehne · annahme = der Text laesst es offen, die Regie hat "
                "zurueckhaltend entschieden · stil/vorgabe/korrektur wie benannt.", "", _tab(["Herkunft", "Anzahl"], [[k, v] for k, v in sorted(h.items())]), "", "### Annahmen im Einzelnen", ""]
        ann = [e for e in M.gueltig(m).values() if e["herkunft"] == "annahme"]
        out += ["keine" if not ann else _tab(["Pfad", "Wert", "Grund"], [[e["pfad"], e["wert"], e["grund"]] for e in ann]), ""]
    out += ["## Abnahme", "", "| Stufe | Stand |", "|---|---|", f"| technisch (Datei, Bildfolge, Tonspur, Lautheit, Synchronitaet) | siehe Schritte 14–19 |",
            "| geometrisch (gemessene Umrisse: Anschnitte, Ziel im Bild, Beruehrungen) | siehe Schritt 13 |",
            "| visuell an gerenderten Bildern (Kontaktboegen aus dem fertigen Film) | Boegen liegen unter kontaktboegen/; gesichtet werden sie ausserhalb der Kette |",
            "| menschlich (ansehen und anhoeren) | **ausstehend** – die Kette kann das nicht leisten und behauptet es nicht |", ""]
    return "\n".join(out) + "\n"
