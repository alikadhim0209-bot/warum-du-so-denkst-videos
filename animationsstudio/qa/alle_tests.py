#!/usr/bin/env python3
"""Fuehrt ALLE Testskripte nacheinander aus und protokolliert Befehl, Ergebnis, Rueckgabewert und Dauer (Auftrag 11).

    python qa/alle_tests.py [--ohne-blender]     ->  qa/berichte/alle_tests.json und .md

Die Ergebnisse stammen aus den Ausgaben der Tests selbst ("N von M"); nichts wird geschaetzt. Laufzeit mit Blender rund 15 Minuten.
Hinweis: Die Blender-Tests 05 und 09 schreiben ihre Protokolle neu (qa/berichte/selbsttest.md, figuren_mimik_auftrag10.json).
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

TESTS = [
    ("05 Szenenpruefung, 30 eingebaute Fehler", [B, "-b", "--factory-startup", "-P", "skripte/05_pruefung_selbsttest.py"], True),
    ("09 Figuren, Mimik, Gesten, Fingerabdruecke", [B, "-b", "--factory-startup", "-P", "skripte/09_figuren_und_mimik_pruefen.py", "--", "--ohne-bilder"], True),
    ("14 Gangarten (alt unveraendert, neu mit Grenzen)", [B, "-b", "--factory-startup", "-P", "skripte/14_gang_pruefen.py"], True),
    ("15 Schauplatz-Fingerabdruecke (neuer Code)", [B, "-b", "--factory-startup", "-P", "skripte/15_umgebung_fingerabdruck.py", "--", "--aus",
                                                     os.path.join(FA, "umgebung_fingerabdruck_a11.json"), "--stufen", "True,voll,deutlich"], True),
    ("Umgebung unveraendert (alt gegen neu)", [PY, "qa/umgebung_unveraendert.py", os.path.join(FA, "umgebung_fingerabdruck_a10.json"),
                                               os.path.join(FA, "umgebung_fingerabdruck_a11.json")], False),
    ("Pruefwerkzeuge", [PY, "qa/selbsttest_pruefwerkzeuge.py"], False),
    ("Stilbibliothek", [PY, "qa/stile_selbsttest.py"], False),
    ("Automatik (Geschichte -> Plan)", [PY, "qa/automatik_selbsttest.py"], False),
    ("Selbstkorrektur", [PY, "qa/selbstkorrektur_selbsttest.py"], False),
    ("Produktionskette (Bausteine)", [PY, "qa/kette_selbsttest.py"], False),
    ("Stilprofile = Messdaten", [PY, "werkzeuge/stilprofile_erzeugen.py", "--pruefen"], False),
    ("Testinventar", [PY, "qa/testinventar.py"], False),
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
    out = []
    for name, cmd, blender in TESTS:
        if blender and ohne_blender:
            out.append({"test": name, "befehl": " ".join(cmd), "status": "nicht ausgefuehrt (--ohne-blender)"})
            continue
        t = time.time()
        r = subprocess.run(cmd, cwd=WURZEL, capture_output=True, text=True)
        text = r.stdout + r.stderr
        out.append({"test": name, "befehl": " ".join(os.path.relpath(c, WURZEL) if c.startswith(WURZEL) else c for c in cmd), "rueckgabe": r.returncode,
                    "ergebnis": ergebnis(text), "sekunden": round(time.time() - t, 1), "status": "ausgefuehrt"})
        print(f"{name:52s} {out[-1]['ergebnis']:>40s}  rc={r.returncode}  {out[-1]['sekunden']} s", flush=True)
    stand = subprocess.run(["git", "-C", WURZEL, "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
    json.dump({"zeitpunkt": time.strftime("%Y-%m-%d %H:%M:%S"), "git_stand": stand, "tests": out}, open(os.path.join(HIER, "berichte", "alle_tests.json"), "w", encoding="utf-8"),
              indent=1, ensure_ascii=False)
    z = ["# Alle Tests", "", f"Ausgefuehrt am {time.strftime('%d.%m.%Y %H:%M')} auf dem Stand `{stand}` (plus nicht eingecheckte Aenderungen, falls vorhanden).", "",
         "| Test | Ergebnis | Rueckgabe | Dauer | Befehl |", "|---|---|---|---|---|"]
    z += [f"| {e['test']} | {e.get('ergebnis', e['status'])} | {e.get('rueckgabe', '-')} | {e.get('sekunden', '-')} s | `{e['befehl']}` |" for e in out]
    open(os.path.join(HIER, "berichte", "alle_tests.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    return 0 if all(e.get("rueckgabe", 0) == 0 for e in out) else 1


if __name__ == "__main__":
    sys.exit(main())
