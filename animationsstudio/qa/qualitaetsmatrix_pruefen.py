#!/usr/bin/env python3
"""Prueft die Qualitaetsmatrix gegen das Testinventar (Auftrag 13) und schreibt sie als lesbare Tabelle.

    python qa/qualitaetsmatrix_pruefen.py      ->  qa/berichte/qualitaetsmatrix.md und .json, Rueckgabe 1 bei einem falschen Verweis

Die Matrix (qa/qualitaetsmatrix.json) nennt je Kriterium einen positiven, einen negativen und einen Grenzfall-Test als
"suite: Testname". Dieses Skript ist KEIN Test der Qualitaet – es stellt sicher, dass die Matrix nichts behauptet, was es nicht gibt:
  - jedes Pflichtfeld ist ausgefuellt;
  - jeder genannte Test steht im Testinventar (qa/berichte/testinventar.json, also im letzten Protokoll seines Skripts) UND ist dort
    bestanden;
  - ein fehlender Test (null) ist nur erlaubt, wenn das Feld "luecke" ihn begruendet.
Ausgabe je Kriterium – vier Staende, damit "drei Tests vorhanden" nicht wie "Kriterium erfuellt" klingt:
    "drei Tests, ganze Definition"    alle drei Tests vorhanden und bestanden, und sie decken die ganze Definition ("tests_decken": "ganz")
    "drei Tests, Teil der Definition" alle drei vorhanden und bestanden, aber sie pruefen nur einen Teil dessen, was die Definition verlangt
    "Tests unvollstaendig"            ein oder zwei der drei Tests fehlen
    "kein Test"
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(HIER, "berichte")
PFLICHT = ("id", "name", "system", "definition", "messung", "grenze", "nachweis", "automatisch", "mensch", "luecke", "tests_decken", "tests_decken_grund")
STAENDE = ("drei Tests, ganze Definition", "drei Tests, Teil der Definition", "Tests unvollstaendig", "kein Test")
ARTEN = ("positiv", "negativ", "grenzfall")


def main():
    matrix = json.load(open(os.path.join(HIER, "qualitaetsmatrix.json"), encoding="utf-8"))
    inventar = json.load(open(os.path.join(B, "testinventar.json"), encoding="utf-8"))
    faelle = {f"{f['suite']}: {f['test']}": f for f in inventar["faelle"]}
    fehler, zeilen, out = [], [], []
    for k in matrix["kriterien"]:
        for feld in PFLICHT:
            if not k.get(feld):
                fehler.append(f"{k.get('id')}: Feld '{feld}' fehlt")
        if k.get("automatisch") not in ("ja", "teilweise", "nein"):
            fehler.append(f"{k.get('id')}: 'automatisch' muss ja, teilweise oder nein sein")
        tests = {}
        for art in ARTEN:
            verweis = k.get(art)
            if verweis is None:
                tests[art] = "fehlt"
                if not k.get("luecke"):
                    fehler.append(f"{k['id']}: {art} fehlt ohne Begruendung")
            elif verweis not in faelle:
                tests[art] = "VERWEIS FALSCH"
                fehler.append(f"{k['id']}: {art} verweist auf '{verweis}' – diesen Testfall gibt es im Testinventar nicht")
            elif not faelle[verweis]["ok"]:
                tests[art] = "NICHT BESTANDEN"
                fehler.append(f"{k['id']}: {art} '{verweis}' ist nicht bestanden")
            else:
                tests[art] = "bestanden"
        n = sum(v == "bestanden" for v in tests.values())
        if k.get("tests_decken") not in ("ganz", "teil"):
            fehler.append(f"{k.get('id')}: 'tests_decken' muss ganz oder teil sein")
        stand = (STAENDE[0] if k.get("tests_decken") == "ganz" else STAENDE[1]) if n == 3 else (STAENDE[2] if n else STAENDE[3])
        out.append({"id": k["id"], "name": k["name"], "system": k["system"], "tests": tests, "stand": stand, "automatisch": k.get("automatisch")})
        zeilen.append(k)
    zahl = {s: sum(o["stand"] == s for o in out) for s in STAENDE}
    json.dump({"kriterien": out, "zaehlung": zahl, "fehler": fehler}, open(os.path.join(B, "qualitaetsmatrix.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    z = ["# Qualitaetsmatrix", "", matrix["hinweis"], "",
         f"**{len(out)} Kriterien: {zahl[STAENDE[0]] + zahl[STAENDE[1]]} haben alle drei Testfaelle – bei {zahl[STAENDE[0]]} davon decken sie die ganze Definition, bei {zahl[STAENDE[1]]} "
         f"nur einen Teil; bei {zahl[STAENDE[2]]} fehlen Testfaelle, {zahl[STAENDE[3]]} hat keinen.** Ein vorhandener, bestandener Testfall heisst NICHT, dass das Kriterium "
         "fuer einen Film erfuellt ist.", "",
         "| Kriterium | System | automatisch pruefbar | positiver Test | negativer Test | Grenzfall | Stand |", "|---|---|---|---|---|---|---|"]
    for k, o in zip(zeilen, out):
        z.append(f"| {k['name']} | {k['system']} | {k['automatisch']} | {o['tests']['positiv']} | {o['tests']['negativ']} | {o['tests']['grenzfall']} | {o['stand']} |")
    for k, o in zip(zeilen, out):
        z += ["", f"## {k['name']} (System {k['system']})", "", f"- **Definition:** {k['definition']}", f"- **Messmethode:** {k['messung']}", f"- **Grenze:** {k['grenze']}"]
        for art, titel in zip(ARTEN, ("Positiver Test", "Negativer Test", "Grenzfall")):
            z.append(f"- **{titel}:** " + (f"`{k[art]}` – {o['tests'][art]}" if k.get(art) else "fehlt"))
        z += [f"- **Nachweis:** {', '.join('`' + n + '`' for n in k['nachweis'])}", f"- **Automatisch pruefbar:** {k['automatisch']}", f"- **Nur ein Mensch kann beurteilen:** {k['mensch']}",
              f"- **Decken die Tests die Definition?** {k['tests_decken']} – {k['tests_decken_grund']}", f"- **Luecke:** {k['luecke']}"]
    if fehler:
        z += ["", "## Fehler in der Matrix", ""] + [f"- {f}" for f in fehler]
    open(os.path.join(B, "qualitaetsmatrix.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    for f in fehler:
        print("  FEHLER ", f)
    print(f"QUALITAETSMATRIX {len(out)} Kriterien: {zahl[STAENDE[0]]} mit drei Tests fuer die ganze Definition, {zahl[STAENDE[1]]} fuer einen Teil, "
          f"{zahl[STAENDE[2]]} unvollstaendig, {zahl[STAENDE[3]]} ohne Test; {len(fehler)} falsche Verweise")
    return 1 if fehler else 0


if __name__ == "__main__":
    sys.exit(main())
