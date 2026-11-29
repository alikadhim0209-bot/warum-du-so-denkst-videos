#!/usr/bin/env python3
"""Selbsttest der Automatisierung (Auftrag 10): Geschichte -> Drehbuch -> Pruefung -> Plan. Ohne Blender, laeuft in Sekunden.

    python qa/automatik_selbsttest.py      ->  qa/berichte/automatik_selbsttest.json, Rueckgabewert 1 bei einem Fehler

Prueft studio/geschichte.py (Saetze, Hauptfigur, Szenen, Orte, Monster, Reihenfolge der Aktionen, Wetter), studio/drehbuch.py
(gueltiges Drehbuch ohne Meldung, kaputte Drehbuecher mit genau benanntem Fehler) und studio/planung.py (lueckenlose Bildfolge,
Dauer, Anteile der Kamerabewegungen und Abblenden je Stil nahe am Stilprofil). Der Bau in Blender, die Vermessung und die
Selbstkorrektur prueft der Lauf skripte/12_geschichte_zu_storyboard.py (siehe projekte/demo_automatik/ausgabe/bericht.json).
"""
import copy
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HIER))
from studio import geschichte, drehbuch, planung, stilprofil  # noqa: E402

ERG = []


def test(name, ok, info=""):
    ERG.append({"test": name, "ok": bool(ok), "info": info})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({info})" if info else ""))


def main():
    print("studio/geschichte.py")
    s = geschichte.saetze('Er rief: „Lauf!“ Dann war es still.\n\nAm Morgen schien die Sonne. Niemand sprach.')
    test("Saetze und Absaetze (Anfuehrungszeichen bleiben beim Satz)", [a for a, _ in s] == [0, 0, 1, 1] and s[0][1].startswith("Er rief"), json.dumps(s, ensure_ascii=False))
    text = open(os.path.join(os.path.dirname(HIER), "projekte", "demo_automatik", "geschichte.txt"), encoding="utf-8").read()
    test("Hauptfigur = haeufigster Name", geschichte.hauptfigur(text) == "Mia", str(geschichte.hauptfigur(text)))
    d = geschichte.drehbuch_aus_text(text, "STYLE_002", "Demo")
    orte = [sz["ort"] for sz in d["szenen"]]
    test("drei Szenen mit den richtigen Orten", orte == ["kornfeld_mittag", "winterhof_nacht", "kinderzimmer_nacht"], str(orte))
    test("Monster je Szene erkannt", [sz["figuren"] for sz in d["szenen"]] == [["kind", "mittagsfrau"], ["kind", "krampus"], ["kind", "nachtkrapp"]],
         str([sz["figuren"] for sz in d["szenen"]]))
    b = d["szenen"][0]["beats"][3]
    test("'erschrak und rannte davon': erst Erschrecken, dann Rennen", [a.get("name", a["art"]) for a in b["aktionen"]] == ["AN_Erschrecken", "rennen"], str(b["aktionen"]))
    b = d["szenen"][1]["beats"][2]
    test("'stampfte ... und bruellte': Krampus bewegt sich und bruellt", [a.get("name", a["art"]) for a in b["aktionen"]] == ["bewegen", "Bruellen"], str(b["aktionen"]))
    test("Monster erscheint im Satz seiner ersten Erwaehnung", d["szenen"][1]["beats"][1]["aktionen"][0] == {"figur": "krampus", "art": "erscheinen"})
    test("Begruendung je Entscheidung vorhanden", all(bt["begruendung"] or not (bt["aktionen"] or bt["ausdruecke"]) for sz in d["szenen"] for bt in sz["beats"]))
    w = geschichte.drehbuch_aus_text("Mia ging durch die Gasse. Es regnete in Strömen. Mia ging weiter.", "STYLE_002")
    test("Wetter aus dem Text (regnete -> regen)", w["szenen"][0]["wetter"] == "regen", str(w["szenen"][0]["wetter"]))
    n = geschichte.drehbuch_aus_text("Mia lag im Bett in ihrem Zimmer. Später lief Mia über das Kornfeld.", "STYLE_002")
    test("neuer Ortsname mitten im Absatz beginnt eine neue Szene", [sz["ort"] for sz in n["szenen"]] == ["kinderzimmer_nacht", "kornfeld_mittag"], str([sz["ort"] for sz in n["szenen"]]))

    print("studio/drehbuch.py")
    test("Demo-Drehbuch ohne Meldung", drehbuch.pruefe(d) == [], json.dumps(drehbuch.pruefe(d), ensure_ascii=False)[:200])
    faelle = [("ort", lambda x: x["szenen"][0].update(ort="mond"), "szenen[0].ort"),
              ("Geste", lambda x: x["szenen"][1]["beats"][0].update(aktionen=[{"figur": "krampus", "art": "geste", "name": "Tanzen"}]), "szenen[1].beats[0].aktionen[0]"),
              ("Monster geht", lambda x: x["szenen"][1]["beats"][0].update(aktionen=[{"figur": "krampus", "art": "gehen"}]), "szenen[1].beats[0].aktionen[0]"),
              ("Ausdruck", lambda x: x["szenen"][0]["beats"][0].update(ausdruecke={"kind": "gelangweilt"}), "szenen[0].beats[0].ausdruecke.kind"),
              ("Stil", lambda x: x.update(stil="STYLE_009"), "stil"),
              ("Figur fehlt in Szene", lambda x: x["szenen"][0]["beats"][0].update(aktionen=[{"figur": "krampus", "art": "erscheinen"}]), "szenen[0].beats[0].aktionen[0]"),
              ("Variante", lambda x: x["figuren"]["krampus"].update(variante="gold"), "figuren.krampus.variante")]
    for name, aendern, pfad in faelle:
        x = copy.deepcopy(d)
        aendern(x)
        m = [e for e in drehbuch.pruefe(x) if e["stufe"] == "fehler"]
        test(f"kaputtes Drehbuch ({name}) -> Fehler an {pfad}", any(e["pfad"] == pfad for e in m), json.dumps(m, ensure_ascii=False)[:160])

    print("studio/planung.py")
    for kennung, _ in stilprofil.liste():
        profil = stilprofil.lade(kennung)
        dd = dict(d, stil=kennung)
        p = planung.plane(dd, profil)
        bilder = [(e["bild0"], e["bild1"]) for sz in p["szenen"] for e in sz["einstellungen"]]
        lueckenlos = all(b1 + 1 == c0 for (_, b1), (c0, _) in zip(bilder, bilder[1:])) and bilder[0][0] == 1
        soll = sum(int(round(bt["dauer_s"] * 30)) for sz in dd["szenen"] for bt in sz["beats"])
        k = p["kennzahlen"]
        abw = max(abs(k["anteile_ist"][a] - k["anteile_soll"][a]) for a in k["anteile_soll"])
        test(f"{kennung}: Einstellungen lueckenlos, Dauer = Summe der Saetze", lueckenlos and bilder[-1][1] == soll, f"{bilder[-1][1]} von {soll} Bildern")
        test(f"{kennung}: Kamerabewegungen nahe am Stil (hoechstens 0,10 daneben)", abw <= 0.10, f"ist {k['anteile_ist']} soll {k['anteile_soll']}")
        test(f"{kennung}: erste Einstellung jeder Szene ist eine Totale", all(sz["einstellungen"][0]["groesse"] == "totale" for sz in p["szenen"]))
    ok = all(t["ok"] for t in ERG)
    json.dump({"ergebnis": "bestanden" if ok else "durchgefallen", "tests": ERG}, open(os.path.join(HIER, "berichte", "automatik_selbsttest.json"), "w", encoding="utf-8"),
              indent=1, ensure_ascii=False)
    print("AUTOMATIK", "bestanden" if ok else "durchgefallen", sum(t["ok"] for t in ERG), "von", len(ERG))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
