#!/usr/bin/env python3
"""a10_demo_wiederholen.py – beweist, dass der ALTE Weg Geschichte -> Storyboard (skripte/12, Regie-Standard OPTIONEN_A10, Regelstand
a11) nach allen spaeteren Aenderungen noch dasselbe Ergebnis liefert wie der eingecheckte Demo-Lauf aus Auftrag 10.

    python qa/a10_demo_wiederholen.py      ->  qa/berichte/a10_demo_wiederholung_a12.json und .md, Rueckgabe 1 bei einer Abweichung

Ablauf (nichts im Repository wird ueberschrieben):
  1. projekte/demo_automatik/geschichte.txt in einen leeren Arbeitsordner kopieren – das Drehbuch entsteht neu.
  2. blender -P skripte/12_geschichte_zu_storyboard.py -- ORDNER --stil STYLE_002 --runden 4   mit VIDEOANALYSE_REGELSTAND=a11
     (die Regeln, mit denen die Demo entstand; der neue Stand a12 meldet zusaetzlich Kopfumriss und alle Schritt-Toene).
  3. Jede Datei mit projekte/demo_automatik/ vergleichen:
       Vermessung        gleich, nachdem die drei in Auftrag 12 hinzugekommenen Felder (kopfumriss ...) entfernt sind
       Videoanalyse, Korrekturen, Untertitel, Ton   Byte fuer Byte gleich
       Drehbuch, Plan, Bericht                        gleich bis auf Titel bzw. Projektpfad (= Name des Arbeitsordners)
       Storyboard-Bilder   Pixel fuer Pixel gleich
Jeder Vergleich ist ein Testfall.
"""
import glob
import json
import os
import shutil
import subprocess
import sys
import tempfile

QA = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(QA)
DEMO = os.path.join(WURZEL, "projekte", "demo_automatik")
BLENDER = "/opt/blender/blender"
NEUE_FELDER = ("kopfumriss", "kopfumriss_sichtbar", "kopfumriss_rand")
TESTS = []


def test(name, ok, info=""):
    TESTS.append({"test": name, "ok": bool(ok), "info": info})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({info})" if info else ""), flush=True)


def lade(p):
    return json.load(open(p, encoding="utf-8"))


def ohne(d, *schluessel):
    return {k: v for k, v in d.items() if k not in schluessel}


def bilder_gleich(a, b):
    import cv2
    import numpy as np
    x, y = cv2.imread(a, cv2.IMREAD_UNCHANGED), cv2.imread(b, cv2.IMREAD_UNCHANGED)
    return x is not None and y is not None and x.shape == y.shape and bool(np.array_equal(x, y))


def main():
    arbeit = tempfile.mkdtemp(prefix="a10demo_")
    try:
        shutil.copy(os.path.join(DEMO, "geschichte.txt"), arbeit)
        r = subprocess.run([BLENDER, "-b", "--factory-startup", "-P", os.path.join(WURZEL, "skripte", "12_geschichte_zu_storyboard.py"), "--", arbeit, "--stil", "STYLE_002", "--runden", "4"],
                           cwd=WURZEL, capture_output=True, text=True, env=dict(os.environ, VIDEOANALYSE_REGELSTAND="a11"))
        test("skripte/12 laeuft durch (Regie-Standard OPTIONEN_A10, Regelstand a11)", os.path.exists(os.path.join(arbeit, "ausgabe", "bericht.json")), (r.stdout + r.stderr).strip().splitlines()[-1][:160] if (r.stdout + r.stderr).strip() else "")
        neu, alt = os.path.join(arbeit, "ausgabe"), os.path.join(DEMO, "ausgabe")
        for p in sorted(glob.glob(os.path.join(alt, "vermessung", "*.json"))):
            q = os.path.join(neu, "vermessung", os.path.basename(p))
            if not os.path.exists(q):
                test(f"Vermessung {os.path.basename(p)} gleich", False, "fehlt"); continue
            a, b = lade(p), lade(q)
            for bild in b["bilder"]:
                for f in bild["figuren"].values():
                    for k in NEUE_FELDER:
                        f.pop(k, None)
            b["datei"] = a.get("datei")
            test(f"Vermessung {os.path.basename(p)} gleich (ohne die drei neuen Felder)", a == b, f"{len(a['bilder'])} Bilder")
        byte = sorted(glob.glob(os.path.join(alt, "videoanalyse_runde*.json"))) + [os.path.join(alt, "korrekturen.json"), os.path.join(alt, "untertitel.ass")] + sorted(glob.glob(os.path.join(alt, "ton", "*.json")))
        for p in byte:
            q = os.path.join(neu, os.path.relpath(p, alt))
            test(f"{os.path.relpath(p, alt)} Byte fuer Byte gleich", os.path.exists(q) and open(p, "rb").read() == open(q, "rb").read())
        for datei, feld in (("drehbuch.json", "titel"), (os.path.join("ausgabe", "plan.json"), "titel"), (os.path.join("ausgabe", "bericht.json"), "projekt")):
            p, q = os.path.join(DEMO, datei), os.path.join(arbeit, datei)
            test(f"{datei} gleich bis auf das Feld '{feld}'", os.path.exists(q) and ohne(lade(p), feld) == ohne(lade(q), feld))
        sb = sorted(glob.glob(os.path.join(alt, "storyboard", "*.png")))
        gleich = sum(bilder_gleich(p, os.path.join(neu, "storyboard", os.path.basename(p))) for p in sb)
        test(f"Storyboard: {len(sb)} Bilder Pixel fuer Pixel gleich", gleich == len(sb) and len(sb) > 0, f"{gleich} von {len(sb)}")
        runden = [lade(p) for p in sorted(glob.glob(os.path.join(neu, "videoanalyse_runde*.json")))]
        verlauf = " -> ".join(f"{x['fehler']} / {x['hinweise']}" for x in runden)
    finally:
        shutil.rmtree(arbeit, ignore_errors=True)
    n = sum(t["ok"] for t in TESTS)
    ok = n == len(TESTS)
    ber = os.path.join(QA, "berichte", "a10_demo_wiederholung_a12")
    json.dump({"ergebnis": "bestanden" if ok else "durchgefallen", "regelstand": "a11", "runden_fehler_hinweise": verlauf, "tests": TESTS}, open(ber + ".json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    z = ["# Wiederholung des Demo-Laufs aus Auftrag 10 (nach Auftrag 12)", "",
         "Erzeugt von `qa/a10_demo_wiederholen.py`: der alte Weg `skripte/12_geschichte_zu_storyboard.py` (Regie-Standard `OPTIONEN_A10`) in einem leeren Arbeitsordner, "
         "mit den Pruefregeln von damals (`VIDEOANALYSE_REGELSTAND=a11`), verglichen mit dem eingecheckten `projekte/demo_automatik/`.", "",
         f"Ergebnis: **{'der alte Weg ist unveraendert' if ok else 'ABWEICHUNG'}** ({n} von {len(TESTS)} Vergleichen). Runden (Fehler / Hinweise): {verlauf}.", "",
         "| Vergleich | Ergebnis | Angabe |", "|---|---|---|"] + [f"| {t['test']} | {'gleich' if t['ok'] else '**verschieden**'} | {t['info']} |" for t in TESTS]
    open(ber + ".md", "w", encoding="utf-8").write("\n".join(z) + "\n")
    print(f"A10-DEMO WIEDERHOLT: {n} von {len(TESTS)} Vergleichen gleich")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
