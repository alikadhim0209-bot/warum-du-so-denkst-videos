#!/usr/bin/env python3
"""Prueft die Qualitaetsmatrix gegen das Testinventar (Auftrag 13) und schreibt sie als lesbare Tabelle.

    python qa/qualitaetsmatrix_pruefen.py      ->  qa/berichte/qualitaetsmatrix.md und .json, Rueckgabe 1 bei einem falschen Verweis

Die Matrix (qa/qualitaetsmatrix.json) nennt je Kriterium einen positiven, einen negativen und einen Grenzfall-Test als
"suite: Testname". Dieses Skript ist KEIN Test der Qualitaet – es stellt sicher, dass die Matrix nichts behauptet, was es nicht gibt:
  - jedes Pflichtfeld ist ausgefuellt;
  - jeder genannte Test steht im Testinventar (qa/berichte/testinventar.json, also im letzten Protokoll seines Skripts) UND ist dort
    bestanden;
  - ein fehlender Test (null) ist nur erlaubt, wenn das Feld "luecke" ihn begruendet.
Ausgabe je Kriterium: "vollstaendig belegt" (alle drei Tests vorhanden und bestanden), "teilweise belegt" oder "nicht belegt".
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(HIER, "berichte")
PFLICHT = ("id", "name", "system", "definition", "messung", "grenze", "nachweis", "automatisch", "mensch", "luecke")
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
        stand = "vollstaendig belegt" if n == 3 else ("teilweise belegt" if n else "nicht belegt")
        out.append({"id": k["id"], "name": k["name"], "system": k["system"], "tests": tests, "stand": stand, "automatisch": k.get("automatisch")})
        zeilen.append(k)
    zahl = {s: sum(o["stand"] == s for o in out) for s in ("vollstaendig belegt", "teilweise belegt", "nicht belegt")}
    json.dump({"kriterien": out, "zaehlung": zahl, "fehler": fehler}, open(os.path.join(B, "qualitaetsmatrix.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    z = ["# Qualitaetsmatrix", "", matrix["hinweis"], "",
         f"**{len(out)} Kriterien: {zahl['vollstaendig belegt']} vollstaendig belegt, {zahl['teilweise belegt']} teilweise, {zahl['nicht belegt']} nicht belegt.** "
         "„Belegt“ heisst: der genannte Testfall steht im letzten Testprotokoll und ist bestanden. Es heisst NICHT, dass das Kriterium fuer einen Film erfuellt ist.", "",
         "| Kriterium | System | automatisch pruefbar | positiver Test | negativer Test | Grenzfall | Stand |", "|---|---|---|---|---|---|---|"]
    for k, o in zip(zeilen, out):
        z.append(f"| {k['name']} | {k['system']} | {k['automatisch']} | {o['tests']['positiv']} | {o['tests']['negativ']} | {o['tests']['grenzfall']} | {o['stand']} |")
    for k, o in zip(zeilen, out):
        z += ["", f"## {k['name']} (System {k['system']})", "", f"- **Definition:** {k['definition']}", f"- **Messmethode:** {k['messung']}", f"- **Grenze:** {k['grenze']}"]
        for art, titel in zip(ARTEN, ("Positiver Test", "Negativer Test", "Grenzfall")):
            z.append(f"- **{titel}:** " + (f"`{k[art]}` – {o['tests'][art]}" if k.get(art) else "fehlt"))
        z += [f"- **Nachweis:** {', '.join('`' + n + '`' for n in k['nachweis'])}", f"- **Automatisch pruefbar:** {k['automatisch']}", f"- **Nur ein Mensch kann beurteilen:** {k['mensch']}",
              f"- **Luecke:** {k['luecke']}"]
    if fehler:
        z += ["", "## Fehler in der Matrix", ""] + [f"- {f}" for f in fehler]
    open(os.path.join(B, "qualitaetsmatrix.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    for f in fehler:
        print("  FEHLER ", f)
    print(f"QUALITAETSMATRIX {len(out)} Kriterien: {zahl['vollstaendig belegt']} vollstaendig belegt, {zahl['teilweise belegt']} teilweise, {zahl['nicht belegt']} nicht belegt; "
          f"{len(fehler)} falsche Verweise")
    return 1 if fehler else 0


if __name__ == "__main__":
    sys.exit(main())
