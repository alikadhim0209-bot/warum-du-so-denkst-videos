#!/usr/bin/env python3
"""Selbsttest der Stilbibliothek (Auftrag 10, Teil 5): sind die drei Stile vollstaendig, richtig und voneinander unabhaengig?

    python qa/stile_selbsttest.py      ->  qa/berichte/stile_selbsttest.json, Rueckgabewert 1 bei einem Fehler

Prueft:
  1. Jedes Profil laedt, traegt seine Kennung, hat alle Pflichtbereiche und stimmt mit den Messdaten seiner Referenz ueberein
     (werkzeuge/stilprofile_erzeugen.py --pruefen erzeugt sie neu und vergleicht).
  2. Laden und Aendern im Speicher veraendert keine Datei: Pruefsummen aller Stildateien (auch des gemeinsamen Profils
     folklore_horror.json) vorher = nachher; ein frisch geladenes Profil ist unveraendert.
  3. Unabhaengigkeit der Dateien: In einer Kopie des Stilordners wird STYLE_002 geaendert – STYLE_001 und STYLE_003 laden danach
     Wert fuer Wert identisch, STYLE_002 zeigt die Aenderung.
  4. Stilwahl je Projekt: Drehbuch mit "stil" liefert genau diesen Stil; ohne Feld oder mit unbekanntem Stil gibt es einen klaren Fehler.
  5. Trennschaerfe: Jede Referenz besteht den Vergleich mit ihrem eigenen Stil ohne FEHLER, mit den beiden fremden Stilen ergeben sich
     mehr Abweichungen (sonst waeren die Stile nicht unterscheidbar).
"""
import copy
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, WURZEL)
from studio import stilprofil  # noqa: E402

ERG = []


def test(name, ok, info=""):
    ERG.append({"test": name, "ok": bool(ok), "info": info})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({info})" if info else ""))


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def main():
    pflicht = ("kennung", "name", "referenz", "referenzwerte", "schnitt", "kamera", "bild", "untertitel", "ton", "umgebung")
    stile = dict(stilprofil.liste())
    test("drei Stile vorhanden", sorted(stile) == ["STYLE_001", "STYLE_002", "STYLE_003"], json.dumps(stile, ensure_ascii=False))
    for k in stile:
        p = stilprofil.lade(k)
        fehlt = [f for f in pflicht if f not in p]
        test(f"{k} vollstaendig ({p['name']})", not fehlt and p["kennung"] == k, ", ".join(fehlt))
    r = subprocess.run([sys.executable, os.path.join(WURZEL, "werkzeuge", "stilprofile_erzeugen.py"), "--pruefen"], capture_output=True, text=True)
    test("Profile stimmen mit den Messdaten ihrer Referenz (Neuerzeugung und Vergleich)", r.returncode == 0, r.stdout.strip().replace("\n", " | ")[:300])

    dateien = sorted([os.path.join(stilprofil.ordner(), f) for f in os.listdir(stilprofil.ordner()) if f.endswith(".json")])
    vorher = {os.path.basename(d): sha(d) for d in dateien}
    for k in stile:                                                 # im Speicher kraeftig aendern
        p = stilprofil.lade(k)
        p["untertitel"]["akzentfarbe"] = "#000000"
        p["kamera"].clear()
        p["referenzwerte"]["video"]["szenen"] = -1
    nachher = {os.path.basename(d): sha(d) for d in dateien}
    test("Aendern im Speicher veraendert keine Stildatei (auch folklore_horror.json nicht)", vorher == nachher, f"{len(vorher)} Dateien")
    frisch_ok = all(stilprofil.lade(k)["untertitel"]["akzentfarbe"] != "#000000" and stilprofil.lade(k)["kamera"] for k in stile)
    test("frisch geladenes Profil ist unveraendert (kein geteilter Zwischenspeicher)", frisch_ok)

    original = {k: stilprofil.lade(k) for k in stile}
    tmp = tempfile.mkdtemp()
    try:
        for d in dateien:
            shutil.copy(d, tmp)
        datei_002 = [f for f in os.listdir(tmp) if f.startswith("STYLE_002")][0]
        p = json.load(open(os.path.join(tmp, datei_002), encoding="utf-8"))
        p["untertitel"]["akzentfarbe"] = "#12ab34"
        p["kamera"]["einstellung_dauer_median_s"] = 99.0
        json.dump(p, open(os.path.join(tmp, datei_002), "w", encoding="utf-8"), ensure_ascii=False)
        os.environ["STUDIO_STILE"] = tmp
        geaendert = stilprofil.lade("STYLE_002")
        andere_gleich = all(stilprofil.lade(k) == original[k] for k in ("STYLE_001", "STYLE_003"))
        test("Aenderung an STYLE_002 wirkt nur auf STYLE_002", geaendert["untertitel"]["akzentfarbe"] == "#12ab34" and andere_gleich,
             f"STYLE_001/003 Wert fuer Wert gleich: {andere_gleich}")
    finally:
        os.environ.pop("STUDIO_STILE", None)
        shutil.rmtree(tmp)
    test("Originaldateien nach dem Kopietest unveraendert", {os.path.basename(d): sha(d) for d in dateien} == vorher)

    test("Drehbuch mit stil=STYLE_003 waehlt Hachishakusama", stilprofil.fuer_projekt({"stil": "STYLE_003"})["name"] == "Hachishakusama")
    for drehbuch, erwartet in (({}, ValueError), ({"stil": "STYLE_009"}, KeyError)):
        try:
            stilprofil.fuer_projekt(drehbuch)
            test(f"Drehbuch {drehbuch} ergibt einen Fehler", False, "kein Fehler")
        except erwartet as e:
            test(f"Drehbuch {drehbuch} ergibt einen klaren Fehler", True, str(e)[:90])

    zuordnung = {"STYLE_001": "ref3_teketeke", "STYLE_002": "ref1_pocong", "STYLE_003": "ref2_hachishakusama"}
    tabelle = {}
    for ref in zuordnung.values():
        for k in stile:
            basis = os.path.join(tempfile.gettempdir(), "stile_trenn")
            os.makedirs(basis, exist_ok=True)
            for endung in ("_metrik.json", "_audio.json"):
                shutil.copy(os.path.join(HIER, "berichte", ref + endung), os.path.join(basis, ref + endung))
            r = subprocess.run([sys.executable, os.path.join(HIER, "stilvergleich.py"), os.path.join(basis, ref), "--stil", k], capture_output=True, text=True)
            e = json.load(open(os.path.join(basis, f"{ref}_endabnahme_{k}.json"), encoding="utf-8"))
            tabelle[(ref, k)] = e["streng"]
    for k, ref in zuordnung.items():
        eigen = tabelle[(ref, k)]
        fremd = [tabelle[(ref, f)] for f in stile if f != k]
        abw = lambda s_: s_["fehler"] + s_["hinweis"] + s_["nur_in_toleranz"]
        test(f"{ref} gegen eigenen Stil {k}: kein Fehler, alles im Bereich", eigen["fehler"] == 0 and eigen["im_referenzbereich"] == eigen["merkmale"] - eigen["fehlt"],
             f"{eigen['im_referenzbereich']} von {eigen['merkmale']} im Bereich")
        test(f"{ref} gegen die fremden Stile: mehr Abweichungen als gegen den eigenen", all(abw(f) > abw(eigen) for f in fremd),
             "; ".join(f"{f}: {tabelle[(ref, f)]['im_referenzbereich']} im Bereich, {tabelle[(ref, f)]['nur_in_toleranz']} Toleranz, {tabelle[(ref, f)]['hinweis']} Hinweis, {tabelle[(ref, f)]['fehler']} Fehler"
                       for f in stile if f != k))
    shutil.rmtree(os.path.join(tempfile.gettempdir(), "stile_trenn"), ignore_errors=True)
    ok = all(t["ok"] for t in ERG)
    json.dump({"ergebnis": "bestanden" if ok else "durchgefallen", "tests": ERG,
               "trennschaerfe": {f"{a} gegen {b}": v for (a, b), v in tabelle.items()}},
              open(os.path.join(HIER, "berichte", "stile_selbsttest.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("STILE", "bestanden" if ok else "durchgefallen", sum(t["ok"] for t in ERG), "von", len(ERG))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
