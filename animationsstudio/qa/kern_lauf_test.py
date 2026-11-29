#!/usr/bin/env python3
"""Test der neuen Steuerung mit ECHTEM Bau in Blender (Auftrag 13, Arbeitspaket 1). Laeuft mit normalem Python, startet Blender selbst.

    python qa/kern_lauf_test.py      ->  qa/berichte/kern_lauf_test.json (Rueckgabe 1 bei einem Fehler). Dauer rund 5 Minuten.

Fuehrt die Steuerung (studio/kern/lauf.py, Schritte 1–12 und 20) fuer die Testgeschichten A (Rennen) und C (zwei Monster) in einen
TEMPORAEREN Ordner aus – die Projektordner bleiben unberuehrt – und prueft am Ergebnis:
  1. GLEICHWERTIG: Die Bildanalyse der gebauten Szenen ist dieselbe wie die der alten Kette (eingecheckte Datei
     projekte/<name>/ausgabe/videoanalyse_kontrolle.json). Die neue Schicht veraendert also nicht, WAS gebaut wird.
  2. MEHR GEFUNDEN: Die Fehler aus Auftrag 12, die bisher nur ein Mensch am Clip sah, stehen jetzt als Befunde mit Ursache im
     Protokoll (Rennen auf der Stelle, still umgedrehte Gehrichtung, zwei Monster auf einem Platz, uebergangene Raumbezuege).
  3. EHRLICH: Gesamturteil "nicht bestanden", Rendern und Export gesperrt, nichts gerendert, kein Zustand "ok".
  4. NICHTS VERAENDERT: keine Datei des Projekts ausserhalb des Ausgabeordners angefasst, keine Fingerabdruck-Abweichung.
  5. WIEDERHOLBAR: zwei Laeufe derselben Geschichte liefern dieselben Befunde und dieselbe Vermessung.
Dazu zwei Negativfaelle ohne Blender: Projekt ohne Geschichte, Projekt mit nicht baubarem Drehbuch.
"""
import glob
import hashlib
import json
import os
import shutil
import sys
import tempfile
import time

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, WURZEL)
from studio.kern import befund, modell  # noqa: E402
from studio.kern.lauf import Lauf  # noqa: E402

F, A, FU, U, D, L = "erkennt_fehler", "kein_fehlalarm", "funktion", "unveraendert", "daten", "logik"
ERG = []


def test(name, ok, art, regel, fehlerart="-", info=""):
    ERG.append({"test": name, "ok": bool(ok), "art": art, "regel": regel, "fehlerart": fehlerart, "info": str(info)[:400]})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({str(info)[:200]})" if info and not ok else ""), flush=True)


def summen(ordner, ohne=None):
    out = {}
    for w, _, dateien in os.walk(ordner):
        if ohne and os.path.abspath(w).startswith(os.path.abspath(ohne)):
            continue
        for d in dateien:
            p = os.path.join(w, d)
            out[os.path.relpath(p, ordner)] = hashlib.sha256(open(p, "rb").read()).hexdigest()
    return out


def lies(p):
    return json.load(open(p, encoding="utf-8"))


def lauf(name, aus):
    projekt = os.path.join(WURZEL, "projekte", name)
    vorher = summen(projekt, ohne=os.path.join(projekt, "ausgabe", "kern"))
    t = time.time()
    p = Lauf(projekt, aus=aus).starte()
    return projekt, p, vorher, round(time.time() - t, 1)


def gemeinsam(name, projekt, p, vorher, aus):
    z = {s["nr"]: s["zustand"] for s in p["schritte"]}
    alt = lies(os.path.join(projekt, "ausgabe", "videoanalyse_kontrolle.json"))
    neu = lies(os.path.join(aus, "videoanalyse_kontrolle.json"))
    test(f"{name}: Bildanalyse der gebauten Szenen = eingecheckte Bildanalyse der alten Kette ({alt['fehler']} Fehler, {alt['hinweise']} Hinweise, jeder Fund gleich)",
         neu["funde"] == alt["funde"] and neu["urteil"] == alt["urteil"], U, "neue Steuerung baut dasselbe wie die alte Kette")
    test(f"{name}: Gesamturteil 'nicht bestanden' – berechnet, nicht behauptet", p["gesamturteil"] == "nicht bestanden" and p["zaehlung"]["fehler"] > 0, F,
         "protokoll.gesamturteil am echten Lauf", "Erfolgsmeldung trotz Fehler", p["gesamturteil"])
    test(f"{name}: Rendern (14) und Export (19) gesperrt; 13 und 15–18 'nicht ausgefuehrt' – nicht bestanden, nicht 'ok'", z[14] == z[19] == "gesperrt"
         and all(z[n] == "nicht ausgefuehrt" for n in (13, 15, 16, 17, 18)) and '"ok"' not in json.dumps([s["zustand"] for s in p["schritte"]]), F,
         "steuerung: Produktionssperre am echten Lauf", "Film ohne Freigabe gerendert", z)
    bilder = [f for f in glob.glob(os.path.join(aus, "**", "*"), recursive=True) if f.lower().endswith((".png", ".jpg", ".jpeg", ".mp4", ".exr", ".wav"))
              and os.sep + "stimme" + os.sep not in f]
    test(f"{name}: nichts gerendert und kein Ton gemischt (keine Bild-, Video- oder Tondatei im Ausgabeordner)", not bilder, U, "kein Rendern im Entwicklungslauf", info=bilder[:3])
    test(f"{name}: keine Datei des Projekts ausserhalb von ausgabe/kern veraendert ({len(vorher)} Dateien verglichen)",
         summen(projekt, ohne=os.path.join(projekt, "ausgabe", "kern")) == vorher, U, "Projektordner unveraendert")
    m = lies(os.path.join(aus, "modell.json"))
    test(f"{name}: das geschriebene Modell ist gueltig, enthaelt Soll-Ist-Werte und alle Befunde; jede Regel steht im Verzeichnis",
         modell.pruefe(m) == [] and m.get("ist") and len(m["befunde"]) == len(p["befunde"]) and all(b["regel"] in befund.REGELN for b in p["befunde"]), D,
         "modell.json des echten Laufs")
    test(f"{name}: keine Fingerabdruck-Abweichung an den gebauten Figuren (studio/pruefung.py)", not [b for b in p["befunde"] if b["regel"] == "figur.fingerabdruck"], U,
         "Fingerabdruecke der Figuren im echten Bau")
    return z, m


def hat(p, regel, stufe=None, **ort):
    return [b for b in p["befunde"] if b["regel"] == regel and (stufe is None or b["stufe"] == stufe) and all(b["ort"].get(k) == v for k, v in ort.items())]


def main():
    tmp = tempfile.mkdtemp(prefix="kern_lauf_")
    try:
        print("Geschichte A (Rennen): Lauf 1")
        aus_a = os.path.join(tmp, "a1")
        projekt, p, vorher, sek = lauf("test_a_rennen", aus_a)
        z, m = gemeinsam("A", projekt, p, vorher, aus_a)
        weg = hat(p, "bewegung.weg", "fehler", figur="kind")
        test("A: 'Rennen auf der Stelle' steht als FEHLER mit Ursache im Protokoll (gebauter Weg unter 20 % des natuerlichen, Ursache: Buehnenrand)",
             len(weg) == 1 and weg[0]["messwert"]["anteil"] < 0.2 and "Buehnenrand" in weg[0]["ursache"], F, "bewegung.weg am echten Bau", "Laufen auf der Stelle",
             [b["messwert"] for b in weg])
        ri = hat(p, "bewegung.richtung", "hinweis", figur="kind")
        test("A: die still umgedrehte Gehrichtung (geplant rechts, gebaut links) ist als Hinweis gemeldet – die Richtung war eine Annahme", len(ri) == 1
             and ri[0]["messwert"]["soll"] == "rechts", F, "bewegung.richtung am echten Bau", "Richtung still geaendert")
        test("A: 'rannte davon' – die Richtungsangabe ist als nicht verstanden gemeldet (Schritt 2 nicht bestanden)", z[2] == "nicht bestanden"
             and any(b["messwert"]["woerter"] == ["davon"] for b in hat(p, "geschichte.richtung", "fehler")), F, "geschichte.richtung am echten Lauf",
             "Richtung angenommen statt gelesen")
        test("A: Hinweise der Szenenpruefung (studio/pruefung.py) erscheinen im Protokoll – die alte Kette las nur deren Fehler", len(hat(p, "szene.warnung")) >= 1, F,
             "befund.aus_szenenpruefung am echten Bau", "Warnung verschluckt")
        ein = m["ist"]["sz01"]["einstellungen"]
        plan = {str(e["nr"]): e for e in m["szenen"][0]["einstellungen"]}
        test("A: gebaute Kamerabewegung = geplante in jeder Einstellung (kein kamera.bewegung), Push-in-Tempo auf 0,1 %/s genau",
             not hat(p, "kamera.bewegung") and all(abs(ein[k]["zoom_pct_s"] - (e["tempo_pct_s"] if e["bewegung"] == "push_in" else 0.0)) < 0.1 for k, e in plan.items() if k in ein),
             A, "kamera.bewegung am echten Bau", "Kamerabewegung nicht umgesetzt", ein)
        print("Geschichte A: Lauf 2 (Wiederholbarkeit)")
        aus_a2 = os.path.join(tmp, "a2")
        _, p2, _, _ = lauf("test_a_rennen", aus_a2)
        kern = lambda q: [(b["id"], b["regel"], b["stufe"], b["text"], json.dumps(b["messwert"], sort_keys=True)) for b in q["befunde"]]
        test(f"A: zwei Laeufe liefern dieselben {len(p['befunde'])} Befunde (Kennung, Regel, Stufe, Text, Messwert) und dieselbe Vermessung (Byte fuer Byte)",
             kern(p) == kern(p2) and summen(os.path.join(aus_a, "bau", "vermessung")) == summen(os.path.join(aus_a2, "bau", "vermessung")), D, "Lauf wiederholbar")
        print("Geschichte C (zwei Monster)")
        aus_c = os.path.join(tmp, "c")
        projekt, p, vorher, _ = lauf("test_c_zwei_monster", aus_c)
        z, m = gemeinsam("C", projekt, p, vorher, aus_c)
        test("C: zwei Monster, ein Platz – vor dem Bau als FEHLER gemeldet (Schritt 6 nicht bestanden)", z[6] == "nicht bestanden" and len(hat(p, "raum.plaetze", "fehler")) == 1, F,
             "raum.plaetze am echten Lauf", "zwei Figuren am selben Platz")
        test("C: 'Vor ihm' und 'hinter ihm' sind als nicht verstandene Raumbezuege gemeldet", sorted(w for b in hat(p, "geschichte.raumbezug", "fehler") for w in b["messwert"]["woerter"])
             == ["Vor ihm", "hinter ihm"], F, "geschichte.raumbezug am echten Lauf", "Figuren falsch angeordnet")
        paare = sorted((b["ort"]["figur"], b["ort"]["figur2"]) for b in hat(p, "raum.beruehrung", "hinweis"))
        test("C: beide Beruehrungen (Kind/Krampus, Krampus/Nachtkrapp) stehen im Protokoll – der Figurenabstand ist Teil des Laufs", paare == [("kind", "krampus"), ("krampus", "nachtkrapp")],
             F, "raum.beruehrung am echten Bau", "Figuren beruehren sich", paare)
        print("Negativfaelle ohne Blender")
        leer = os.path.join(tmp, "leer")
        os.makedirs(leer)
        p = Lauf(leer).starte()
        z = {s["nr"]: s["zustand"] for s in p["schritte"]}
        test("Projekt ohne Geschichte: Schritt 1 'nicht bestanden' (geschichte.eingabe), die Schritte 2–12 laufen nicht, Urteil 'nicht bestanden'",
             z[1] == "nicht bestanden" and hat(p, "geschichte.eingabe", "fehler") and all(z[n] == "nicht ausgefuehrt" for n in range(2, 13)) and p["gesamturteil"] == "nicht bestanden",
             F, "geschichte.eingabe", "leere Eingabe laeuft durch", z)
        kaputt = os.path.join(tmp, "kaputt")
        os.makedirs(kaputt)
        shutil.copy(os.path.join(WURZEL, "projekte", "test_a_rennen", "geschichte.txt"), kaputt)
        d = lies(os.path.join(WURZEL, "projekte", "test_a_rennen", "drehbuch.json"))
        d["szenen"][0]["ort"] = "mondbasis"
        json.dump(d, open(os.path.join(kaputt, "drehbuch.json"), "w", encoding="utf-8"), ensure_ascii=False)
        p = Lauf(kaputt).starte()
        z = {s["nr"]: s["zustand"] for s in p["schritte"]}
        test("nicht baubares Drehbuch (Ort gibt es nicht): Schritt 4 'nicht bestanden' (drehbuch.fehler), 5–12 laufen nicht – Blender wird gar nicht gestartet",
             z[4] == "nicht bestanden" and hat(p, "drehbuch.fehler", "fehler") and all(z[n] == "nicht ausgefuehrt" for n in range(5, 13)) and not os.path.isdir(os.path.join(kaputt, "ausgabe", "kern", "bau")),
             F, "steuerung: hartes Tor am echten Lauf", "nicht baubares Drehbuch wird gebaut", z)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    ok = sum(e["ok"] for e in ERG)
    print(f"Dauer des ersten Laufs von Geschichte A: {sek} s")           # steht nicht im Protokoll: die Datei soll bei jedem Lauf gleich sein
    json.dump({"bestanden": ok, "gesamt": len(ERG), "tests": ERG}, open(os.path.join(HIER, "berichte", "kern_lauf_test.json"), "w", encoding="utf-8"),
              indent=1, ensure_ascii=False)
    print(f"KERN-LAUFTEST: {ok} von {len(ERG)} bestanden")
    return 0 if ok == len(ERG) else 1


if __name__ == "__main__":
    sys.exit(main())
