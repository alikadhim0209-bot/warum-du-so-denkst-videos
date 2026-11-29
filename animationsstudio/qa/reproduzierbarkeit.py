#!/usr/bin/env python3
"""reproduzierbarkeit.py – liefern zwei vollstaendige Testlaeufe dieselben Ergebnisse? (Auftrag 12)

    python qa/alle_tests.py --name lauf1  &&  python qa/reproduzierbarkeit.py merken lauf1
    python qa/alle_tests.py --name lauf2  &&  python qa/reproduzierbarkeit.py merken lauf2
    python qa/reproduzierbarkeit.py vergleichen lauf1 lauf2      ->  qa/berichte/reproduzierbarkeit.json und .md

"merken" liest nach einem Lauf ALLE Testprotokolle (dieselben, die das Testinventar liest) und haelt je Testfall Name und Ergebnis
fest, dazu die Pruefsummen der Dateien, die ein Lauf ohne Zeitstempel schreibt (Fingerabdruecke, Vermessungsberichte).
"vergleichen" stellt beide Laeufe gegenueber: Zahl der Faelle je Skript, jeder einzelne Testfall, die Pruefsummen.
Nicht verglichen werden Zeitpunkt und Dauer – sie sind bei jedem Lauf anders.
"""
import hashlib
import json
import os
import sys

QA = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(QA, "berichte")
sys.path.insert(0, QA)
import testinventar as ti  # noqa: E402

# Dateien, die jeder Lauf neu schreibt und die keinen Zeitstempel enthalten: sie muessen Byte fuer Byte gleich sein
FEST = ("umgebung_fingerabdruck_aktuell.json", "umgebung_unveraendert.json", "kopfumriss_auftrag12.json", "selbsttest_pruefwerkzeuge.json", "kameramessung_auftrag12.json",
        "abstand_abgleich_selbsttest.json", "stile_selbsttest.json", "automatik_selbsttest.json", "selbstkorrektur_selbsttest.json", "kette_selbsttest.json",
        "gang_auftrag11.json", "figuren_mimik_auftrag10.json", "a10_demo_wiederholung_a12.json", "testinventar.json",
        "kern_selbsttest.json", "kern_lauf_test.json")                 # Auftrag 13


def merken(name):
    out = {"suiten": {}, "dateien": {}}
    for suite in ti.SUITEN:
        gelesen = ti.lies(suite)
        out["suiten"][suite] = [[n, bool(ok)] for n, ok in (gelesen or [])]
    for d in FEST:
        p = os.path.join(B, d)
        out["dateien"][d] = hashlib.md5(open(p, "rb").read()).hexdigest() if os.path.exists(p) else None
    lauf = os.path.join(B, f"alle_tests_{name}.json")
    out["lauf"] = json.load(open(lauf, encoding="utf-8")) if os.path.exists(lauf) else None
    json.dump(out, open(os.path.join(B, f"reproduzierbarkeit_{name}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"GEMERKT {name}: {sum(len(v) for v in out['suiten'].values())} Testfaelle aus {len(out['suiten'])} Protokollen, {len(FEST)} Pruefsummen")


def vergleichen(a, b):
    A = json.load(open(os.path.join(B, f"reproduzierbarkeit_{a}.json"), encoding="utf-8"))
    C = json.load(open(os.path.join(B, f"reproduzierbarkeit_{b}.json"), encoding="utf-8"))
    zeilen, abw = [], []
    for suite in A["suiten"]:
        x, y = A["suiten"][suite], C["suiten"].get(suite, [])
        gleich = x == y
        zeilen.append({"skript": suite, a: len(x), b: len(y), "bestanden_" + a: sum(ok for _, ok in x), "bestanden_" + b: sum(ok for _, ok in y), "jeder_fall_gleich": gleich})
        if not gleich:
            nx, ny = dict(map(tuple, x)), dict(map(tuple, y))
            abw += [f"{suite}: {n}: {nx.get(n)} -> {ny.get(n)}" for n in sorted(set(nx) | set(ny)) if nx.get(n) != ny.get(n)]
    dateien = {d: {"gleich": A["dateien"].get(d) == C["dateien"].get(d) and A["dateien"].get(d) is not None, a: A["dateien"].get(d), b: C["dateien"].get(d)} for d in FEST}
    schritte = []
    if A.get("lauf") and C.get("lauf"):
        for e, f in zip(A["lauf"]["tests"], C["lauf"]["tests"]):
            schritte.append({"schritt": e["test"], "art": e.get("art"), a: e.get("ergebnis"), b: f.get("ergebnis"), "gleich": e.get("ergebnis") == f.get("ergebnis") and e.get("rueckgabe") == f.get("rueckgabe")})
    ok = all(z["jeder_fall_gleich"] for z in zeilen) and all(s["gleich"] for s in schritte)
    out = {"ergebnis": "gleich" if ok else "ABWEICHUNG", "laeufe": [a, b], "zeitpunkte": [A.get("lauf", {}).get("zeitpunkt") if A.get("lauf") else None, C.get("lauf", {}).get("zeitpunkt") if C.get("lauf") else None],
           "je_skript": zeilen, "abweichende_testfaelle": abw, "dateien": dateien, "schritte": schritte}
    json.dump(out, open(os.path.join(B, "reproduzierbarkeit.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    n = sum(z[a] for z in zeilen)
    md = ["# Reproduzierbarkeit der Testlaeufe (Auftrag 12)", "",
          f"Erzeugt von `qa/reproduzierbarkeit.py` aus zwei vollstaendigen Laeufen von `qa/alle_tests.py` ({out['zeitpunkte'][0]} und {out['zeitpunkte'][1]}).", "",
          f"Ergebnis: **{'beide Laeufe liefern fuer jeden der ' + str(n) + ' Testfaelle dasselbe Ergebnis' if ok else 'ABWEICHUNG'}**.", "",
          f"| Skript | Faelle {a} | Faelle {b} | bestanden {a} | bestanden {b} | jeder Fall gleich |", "|---|---|---|---|---|---|"]
    md += [f"| {z['skript']} | {z[a]} | {z[b]} | {z['bestanden_' + a]} | {z['bestanden_' + b]} | {'ja' if z['jeder_fall_gleich'] else '**nein**'} |" for z in zeilen]
    md += ["", "## Schritte des Testlaufs", "", f"| Schritt | Art | {a} | {b} | gleich |", "|---|---|---|---|---|"]
    md += [f"| {s['schritt']} | {s['art']} | {s[a]} | {s[b]} | {'ja' if s['gleich'] else '**nein**'} |" for s in schritte]
    md += ["", "## Dateien, die jeder Lauf neu schreibt (Pruefsumme MD5)", "",
           "Gleich = Byte fuer Byte dieselbe Datei. Verschieden heisst nicht falsch: manche Protokolle enthalten Messwerte mit Rundungsrauschen oder Pfade.", "",
           "| Datei | gleich |", "|---|---|"]
    md += [f"| `qa/berichte/{d}` | {'ja' if v['gleich'] else 'nein'} |" for d, v in dateien.items()]
    if abw:
        md += ["", "## Abweichende Testfaelle", ""] + [f"- {x}" for x in abw]
    open(os.path.join(B, "reproduzierbarkeit.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")
    print(f"REPRODUZIERBARKEIT: {out['ergebnis']} – {n} Testfaelle, {sum(v['gleich'] for v in dateien.values())} von {len(dateien)} Dateien Byte fuer Byte gleich")
    return 0 if ok else 1


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "merken":
        merken(sys.argv[2])
    elif len(sys.argv) >= 4 and sys.argv[1] == "vergleichen":
        sys.exit(vergleichen(sys.argv[2], sys.argv[3]))
    else:
        print(__doc__)
