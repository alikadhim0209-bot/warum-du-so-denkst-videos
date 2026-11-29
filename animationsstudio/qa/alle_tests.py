#!/usr/bin/env python3
"""Fuehrt ALLE Testskripte nacheinander aus und protokolliert Befehl, Ergebnis, Rueckgabewert und Dauer (Auftrag 11, erweitert in Auftrag 12 und 13).

    python qa/alle_tests.py [--ohne-blender] [--name NAME]    ->  qa/berichte/alle_tests.json und .md (mit --name: alle_tests_NAME.*)

Die Ergebnisse stammen aus den Ausgaben der Tests selbst ("N von M"); nichts wird geschaetzt. Laufzeit mit Blender rund 25 Minuten.
Jeder Schritt hat eine ART (Auftrag 12 – vorher standen Rechenschritte und Tests gleichberechtigt in einer Liste):
    test         prueft etwas und meldet "N von M"; nur diese Schritte zaehlen als Tests
    berechnung   erzeugt Daten fuer den folgenden Test (z. B. die aktuellen Schauplatz-Fingerabdruecke) – kein Test, nichts "bestanden"
    auswertung   wertet die Protokolle aus (Testinventar)
Die Tests schreiben ihre Protokolle selbst (qa/berichte/...). Feste Vergleichswerte (qa/referenz/...) schreibt kein Schritt.
"""
import json
import os
import re
import subprocess
import sys
import time

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
B = "/opt/blender/blender"
PY = sys.executable
FA = os.path.join(HIER, "referenz")
AKTUELL = os.path.join(HIER, "berichte", "umgebung_fingerabdruck_aktuell.json")
BL = [B, "-b", "--factory-startup", "-P"]

# (Name, Befehl, braucht Blender, Art)
TESTS = [
    ("05 Szenenpruefung, 30 eingebaute Fehler", BL + ["skripte/05_pruefung_selbsttest.py"], True, "test"),
    ("09 Figuren, Mimik, Gesten, Fingerabdruecke", BL + ["skripte/09_figuren_und_mimik_pruefen.py", "--", "--ohne-bilder"], True, "test"),
    ("14 Gangarten (alt unveraendert, neu mit Grenzen)", BL + ["skripte/14_gang_pruefen.py"], True, "test"),
    ("15 Schauplatz-Fingerabdruecke berechnen", BL + ["skripte/15_umgebung_fingerabdruck.py", "--", "--aus", AKTUELL, "--stufen", "True,voll,deutlich,probe12"], True, "berechnung"),
    ("Umgebung unveraendert (aktuell gegen feste Vergleichswerte)", [PY, "qa/umgebung_unveraendert.py", os.path.join(FA, "umgebung_fingerabdruck_a10.json"), AKTUELL,
                                                                    "--referenz", os.path.join(FA, "umgebung_fingerabdruck_a11.json")], False, "test"),
    ("17 Kopfumriss an echten Figuren (Auftrag 12)", BL + ["skripte/17_kopfumriss_pruefen.py", "--", "--bilder"], True, "test"),
    ("A10-Demo: alter Weg Geschichte -> Storyboard unveraendert", [PY, "qa/a10_demo_wiederholen.py"], True, "test"),
    ("Pruefwerkzeuge", [PY, "qa/selbsttest_pruefwerkzeuge.py"], False, "test"),
    ("Kameramessung an Clips mit bekannter Kamera (Auftrag 12)", [PY, "qa/kameramessung_selbsttest.py"], False, "test"),
    ("Figurenabstand und Kamera-Abgleich (Auftrag 12)", [PY, "qa/abstand_abgleich_selbsttest.py"], False, "test"),
    ("Stilbibliothek", [PY, "qa/stile_selbsttest.py"], False, "test"),
    ("Automatik (Geschichte -> Plan)", [PY, "qa/automatik_selbsttest.py"], False, "test"),
    ("Selbstkorrektur", [PY, "qa/selbstkorrektur_selbsttest.py"], False, "test"),
    ("Produktionskette (Bausteine)", [PY, "qa/kette_selbsttest.py"], False, "test"),
    ("Stilprofile = Messdaten", [PY, "werkzeuge/stilprofile_erzeugen.py", "--pruefen"], False, "test"),
    ("Kern: Fundament – Modell, Register, Adapter, Tore (Auftrag 13)", [PY, "qa/kern_selbsttest.py"], False, "test"),
    ("Kern: Steuerung mit echtem Bau, Geschichten A und C (Auftrag 13)", [PY, "qa/kern_lauf_test.py"], True, "test"),
    ("Kern 2: Verstehen, Inszenierung, Planpruefung, Soll-Ist, Kette, Ton (Auftrag 14)", [PY, "qa/kern2_selbsttest.py"], False, "test"),
    ("32 Bewegungsbaukasten 2: neue Gangarten, Drehen, Fallen, Aufstehen (Auftrag 14)", BL + ["skripte/32_bewegung2_pruefen.py"], True, "test"),
    ("Film 'Heimweg': technische Abnahme des fertigen Films (Auftrag 14)", [PY, "qa/film_abnahme.py"], False, "test"),
    ("Testinventar", [PY, "qa/testinventar.py"], False, "auswertung"),
    ("Qualitaetsmatrix (Verweise auf Testfaelle pruefen)", [PY, "qa/qualitaetsmatrix_pruefen.py"], False, "auswertung"),
]


def ergebnis(text):
    m = re.findall(r"(\d+)\s+von\s+(\d+)", text)
    if m:
        return f"{m[-1][0]} von {m[-1][1]}"
    m = re.findall(r"^FINGERABDRUCK \S+ \S+ [0-9a-f]{16}", text, re.M)          # skripte/15: eine Zeile je Schauplatz und Stufe
    if m:
        return f"{len(m)} Fingerabdruecke geschrieben"
    m = re.findall(r"STYLE_\d{3}: stimmt mit den Messdaten", text)
    if m:
        return f"{len(m)} von 3"
    m = re.search(r"TESTINVENTAR .*", text)
    return m.group(0) if m else (text.strip().splitlines() or ["?"])[-1][:120]


def main():
    ohne_blender = "--ohne-blender" in sys.argv
    name = "_" + sys.argv[sys.argv.index("--name") + 1] if "--name" in sys.argv else ""
    out = []
    for titel, cmd, blender, art in TESTS:
        if blender and ohne_blender:
            out.append({"test": titel, "art": art, "befehl": " ".join(cmd), "status": "nicht ausgefuehrt (--ohne-blender)"})
            continue
        t = time.time()
        r = subprocess.run(cmd, cwd=WURZEL, capture_output=True, text=True)
        text = r.stdout + r.stderr
        out.append({"test": titel, "art": art, "befehl": " ".join(os.path.relpath(c, WURZEL) if c.startswith(WURZEL) else c for c in cmd), "rueckgabe": r.returncode,
                    "ergebnis": ergebnis(text), "sekunden": round(time.time() - t, 1), "status": "ausgefuehrt"})
        print(f"{titel:60s} {art:11s} {out[-1]['ergebnis']:>40s}  rc={r.returncode}  {out[-1]['sekunden']} s", flush=True)
    stand = subprocess.run(["git", "-C", WURZEL, "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
    # Summe nur ueber die echten Tests: "N von M" aus ihren eigenen Ausgaben
    paare = [re.match(r"(\d+) von (\d+)", e.get("ergebnis", "")) for e in out if e["art"] == "test"]
    summe = {"tests_schritte": sum(e["art"] == "test" for e in out), "berechnungen": sum(e["art"] == "berechnung" for e in out),
             "bestanden": sum(int(m.group(1)) for m in paare if m), "gesamt": sum(int(m.group(2)) for m in paare if m),
             "schritte_ohne_zaehlung": [e["test"] for e, m in zip([e for e in out if e["art"] == "test"], paare) if not m]}
    json.dump({"zeitpunkt": time.strftime("%Y-%m-%d %H:%M:%S"), "git_stand": stand, "summe": summe, "tests": out},
              open(os.path.join(HIER, "berichte", f"alle_tests{name}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    z = ["# Alle Tests", "", f"Ausgefuehrt am {time.strftime('%d.%m.%Y %H:%M')} auf dem Stand `{stand}` (plus nicht eingecheckte Aenderungen, falls vorhanden).", "",
         f"**{summe['bestanden']} von {summe['gesamt']} Testfaellen bestanden** in {summe['tests_schritte']} Testschritten; dazu {summe['berechnungen']} Rechenschritt(e) und das Testinventar, "
         "die keine Tests sind.", "",
         "| Schritt | Art | Ergebnis | Rueckgabe | Dauer | Befehl |", "|---|---|---|---|---|---|"]
    z += [f"| {e['test']} | {e['art']} | {e.get('ergebnis', e['status'])} | {e.get('rueckgabe', '-')} | {e.get('sekunden', '-')} s | `{e['befehl']}` |" for e in out]
    open(os.path.join(HIER, "berichte", f"alle_tests{name}.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    print(f"ALLE TESTS: {summe['bestanden']} von {summe['gesamt']} Testfaellen in {summe['tests_schritte']} Testschritten bestanden")
    return 0 if all(e.get("rueckgabe", 0) == 0 for e in out) else 1


if __name__ == "__main__":
    sys.exit(main())
