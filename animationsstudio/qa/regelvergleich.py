#!/usr/bin/env python3
"""regelvergleich.py – dieselbe Vermessung mit dem ALTEN (a11) und dem NEUEN (a12) Regelstand der Bildanalyse auswerten und die
Unterschiede auflisten (Auftrag 12: "Dokumentiere, welche bisherigen Ergebnisse sich dadurch aendern").

    python qa/regelvergleich.py NAME VERMESSUNGSORDNER UNTERTITEL.ass TONORDNER [--aus qa/berichte]

Schreibt  <aus>/<NAME>_videoanalyse_a11.json, <aus>/<NAME>_videoanalyse_a12.json und <aus>/<NAME>_regelvergleich.md.
Regelstand a11 = alle Regeln bis Auftrag 11; a12 = zusaetzlich "kopfumriss" und die erweiterte Regel "kontakt_ton"
(schritt_weich, Zuordnung eins zu eins, fehlende und doppelte Toene). Es wird nichts bewertet, was nicht in der Vermessung steht.
"""
import collections
import json
import os
import subprocess
import sys

QA = os.path.dirname(os.path.abspath(__file__))


def lauf(stand, ordner, ass, ton, pfad):
    subprocess.run([sys.executable, os.path.join(QA, "videoanalyse.py"), ordner, ass, "--aus", pfad, "--ton", ton, "--regelstand", stand], capture_output=True, text=True)
    return json.load(open(pfad, encoding="utf-8"))


def kurz(f):
    teile = [f["regel"], f["urteil"], f.get("szene", ""), str(f.get("figur", "")), f"{f['von_s']:.2f}–{f['bis_s']:.2f} s"]
    for k in ("rand", "teil", "ueberstand_px", "ton", "versatz_s", "fuss", "grund"):
        if f.get(k) not in (None, ""):
            teile.append(f"{k}={f[k]}")
    return " · ".join(teile)


def main():
    name, ordner, ass, ton = sys.argv[1:5]
    aus = sys.argv[sys.argv.index("--aus") + 1] if "--aus" in sys.argv else os.path.join(QA, "berichte")
    a = lauf("a11", ordner, ass, ton, os.path.join(aus, f"{name}_videoanalyse_a11.json"))
    n = lauf("a12", ordner, ass, ton, os.path.join(aus, f"{name}_videoanalyse_a12.json"))
    za = collections.Counter((f["regel"], f["urteil"]) for f in a["funde"])
    zn = collections.Counter((f["regel"], f["urteil"]) for f in n["funde"])
    schluessel = lambda f: json.dumps({k: v for k, v in f.items() if k != "urteil"}, sort_keys=True, ensure_ascii=False)
    alt = {schluessel(f) for f in a["funde"]}
    neue = [f for f in n["funde"] if schluessel(f) not in alt]
    weg = [f for f in a["funde"] if schluessel(f) not in {schluessel(x) for x in n["funde"]}]
    g = n.get("kontakt_ton_geprueft", [])
    z = [f"# Regelvergleich a11 gegen a12: {name}", "",
         "Dieselbe Vermessung, zwei Regelstaende von `qa/videoanalyse.py`. a11 = Regeln bis Auftrag 11, a12 = zusaetzlich die Regel `kopfumriss` und die erweiterte Regel `kontakt_ton`.", "",
         "| | a11 | a12 |", "|---|---|---|",
         f"| Urteil | {a['urteil']} | {n['urteil']} |", f"| Fehler | {a['fehler']} | {n['fehler']} |", f"| Hinweise | {a['hinweise']} | {n['hinweise']} |",
         f"| Schritt-Toene geprueft | {len(a.get('kontakt_ton_geprueft', []))} | {len(g)} |",
         f"| Kopfumriss vermessen | – | {'ja' if n.get('kopfumriss_vermessen') else 'NEIN (alte Vermessung: die Regel konnte nicht pruefen)'} |", "",
         "## Regeln, deren Zahl der Befunde sich aendert", "", "| Regel | Urteil | a11 | a12 |", "|---|---|---|---|"]
    z += [f"| {r} | {u} | {za[(r, u)]} | {zn[(r, u)]} |" for r, u in sorted(set(za) | set(zn)) if za[(r, u)] != zn[(r, u)]] or ["| – | – | – | – |"]
    z += ["", f"## Neue oder geaenderte Befunde in a12 ({len(neue)})", ""] + ([f"- {kurz(f)}" for f in neue] or ["- keine"])
    z += ["", f"## Befunde aus a11, die es in a12 so nicht mehr gibt ({len(weg)})", ""] + ([f"- {kurz(f)}" for f in weg] or ["- keine"])
    z += ["", "## Schritt-Toene in a12", "", "| Zeit | Ton | Figur | Fuss | Versatz | Status |", "|---|---|---|---|---|---|"]
    z += [f"| {k['zeit_s']:.2f} s | {k['ton']} | {k['figur']} | {k['fuss']} | {'' if k.get('versatz_s') is None else format(k['versatz_s'] * 1000, '+.0f') + ' ms'} | {k.get('status', '')} |" for k in g] or ["| – | – | – | – | – | – |"]
    z += ["", f"Aufsaetze ohne Ton: {len(n.get('kontakt_ohne_ton', []))}; Schrittfolgen ganz ohne Schritt-Ton (kein Befund): {len(n.get('schrittfolgen_ohne_ton', []))}."]
    open(os.path.join(aus, f"{name}_regelvergleich.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    print(f"REGELVERGLEICH {name}: a11 {a['fehler']} Fehler / {a['hinweise']} Hinweise -> a12 {n['fehler']} Fehler / {n['hinweise']} Hinweise; {len(neue)} neue Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
