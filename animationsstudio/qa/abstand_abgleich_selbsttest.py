#!/usr/bin/env python3
"""Selbsttest der beiden Messwerkzeuge aus Auftrag 12 (reines Python, ohne Blender und ohne Video):

    qa/figurenabstand.py   bleiben zwei Figuren raeumlich getrennt?
    qa/kamera_abgleich.py  stimmt die am Bild gemessene Kamerabewegung mit der gebauten Kamera ueberein?

    python qa/abstand_abgleich_selbsttest.py     ->  qa/berichte/abstand_abgleich_selbsttest.json, Rueckgabe 1 bei einem Fehler

Kuenstliche Vermessungen und Messberichte mit genau einem eingebauten Fall je Test. Dazu zwei Proben an gespeicherten echten Daten:
Geschichte C (zwei Monster) und die Testsequenz der Kette (alter gegen neuer Messbericht).
"""
import json
import os
import subprocess
import sys
import tempfile

QA = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(QA)
TESTS = []


def test(name, ok, info=""):
    TESTS.append({"test": name, "ok": bool(ok), "info": info})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({info})" if info else ""))


# ------------------------------------------------------------------ Figurenabstand
def figur(x, breite, tiefe=0.0, kopf=0.25, sichtbar=1.0, da=True):
    """Kasten einer Figur im Bild: Bildbreite 3,4 m, Bildmitte bei x = 0; Koerper 0,3 bis 0,9 der Bildhoehe, Kopf darueber."""
    if not da:
        return {"wurzel_x": x, "tiefe": tiefe, "koerper": None, "koerper_sichtbar": None, "kopf": None}
    b = lambda w, y0, y1: [0.5 + (x - w / 2) / 3.4, y0, 0.5 + (x + w / 2) / 3.4, y1]
    return {"wurzel_x": x, "tiefe": tiefe, "koerper": b(breite, 0.3, 0.9), "koerper_sichtbar": sichtbar, "kopf": b(kopf, 0.3, 0.42)}


def vermessung(fn, bilder=60):
    return {"szene": "t", "bild0": 1, "bild1": bilder, "fps": 30, "bilder": [{"bild": f, "kamera": [0, 1, 6], "figuren": fn(f)} for f in range(1, bilder + 1)]}


def abstand(v):
    with tempfile.TemporaryDirectory() as d:
        json.dump(v, open(os.path.join(d, "t.json"), "w"))
        aus = os.path.join(d, "aus.json")
        r = subprocess.run([sys.executable, os.path.join(QA, "figurenabstand.py"), d, "--aus", aus], capture_output=True, text=True)
        return r.returncode, json.load(open(aus))


def teste_abstand():
    rc, b = abstand(vermessung(lambda f: {"Kind": figur(-1.0, 0.45), "Monster": figur(1.0, 1.4, 0.3)}))
    test("Abstand: zwei Figuren 2 m auseinander -> bestanden, keine Deckung", rc == 0 and b["urteil"] == "bestanden" and b["szenen"][0]["paare"][0]["deckung_breite_max"] == 0, b["urteil"])
    rc, b = abstand(vermessung(lambda f: {"Kind": figur(0.0, 0.45), "Monster": figur(0.9, 2.3, 0.3, kopf=0.5)}))
    p = b["szenen"][0]["paare"][0]
    test("Abstand: breites Monster (Arme, Rute) 0,9 m neben dem Kind, Kaesten ueberdecken sich ganz -> Hinweis 'beruehren sich', kein FEHLER (die Koerperkerne sind getrennt)",
         rc == 0 and p["urteil"] == "Hinweis" and p["abstand_m_min"] == 0.9 and p["deckung_breite_max"] > 0.9 and p["kern_m"] < 0.9, f"{p['urteil']} Kasten {p['deckung_breite_max']} Kern {p['kern_m']} m")
    rc, b = abstand(vermessung(lambda f: {"Kind": figur(0.0, 0.45), "Monster": figur(0.3, 2.3, 0.3, kopf=0.5)}))
    p = b["szenen"][0]["paare"][0]
    test("Abstand: Monster 0,3 m neben dem Kind (naeher als die halbe Summe der Kopfbreiten) -> FEHLER 'stehen ineinander'",
         rc == 1 and p["urteil"] == "FEHLER" and p["ineinander_s"], f"{p['urteil']} Abstand {p['abstand_m_min']} Kern {p['kern_m']} m")
    rc, b = abstand(vermessung(lambda f: {"A": figur(0.0, 0.5), "B": figur(0.1, 0.5)}))
    p = b["szenen"][0]["paare"][0]
    test("Abstand: Koepfe ueberdecken sich -> FEHLER", rc == 1 and p["deckung_kopf_max"] > 0.2 and p["koepfe_ueberdeckt_s"], str(p["deckung_kopf_max"]))
    rc, b = abstand(vermessung(lambda f: {"A": figur(0.0, 0.5), "B": figur(0.4, 0.5, kopf=0.25)}))
    p = b["szenen"][0]["paare"][0]
    test("Abstand: Figuren streifen sich (20 % der Breite) -> Hinweis, kein Fehler", rc == 0 and p["urteil"] == "Hinweis" and 0.15 < p["deckung_breite_max"] < 0.25, f"{p['urteil']} {p['deckung_breite_max']}")
    rc, b = abstand(vermessung(lambda f: {"A": figur(0.0, 0.5), "B": figur(0.0 if 20 <= f <= 24 else 2.0, 0.5, 0.3)}))
    p = b["szenen"][0]["paare"][0]
    test("Abstand: Deckung nur 5 Bilder lang (0,17 s) -> ok (kuerzer als 0,33 s)", rc == 0 and p["urteil"] == "ok" and p["deckung_breite_max"] == 1.0, p["urteil"])
    rc, b = abstand(vermessung(lambda f: {"A": figur(0.0, 0.5), "B": figur(0.0, 0.5, da=f > 30)}))
    p = b["szenen"][0]["paare"][0]
    test("Abstand: Monster erst ab Bild 31 erschienen -> nur die gemeinsamen 30 Bilder zaehlen", p["bilder_gemeinsam"] == 30 and p["urteil"] == "FEHLER", str(p["bilder_gemeinsam"]))
    rc, b = abstand(vermessung(lambda f: {"A": figur(0.0, 0.5), "B": figur(0.0, 0.5, sichtbar=0.0)}))
    test("Abstand: zweite Figur ausserhalb des Bildes -> kein Paar, bestanden", rc == 0 and b["paare"] == 0, str(b["paare"]))
    echt = os.path.join(WURZEL, "projekte", "test_c_zwei_monster", "ausgabe", "vermessung")
    if os.path.isdir(echt):
        r = subprocess.run([sys.executable, os.path.join(QA, "figurenabstand.py"), echt], capture_output=True, text=True)
        test("Abstand, echte Daten: Geschichte C (Krampus haelt 0,9 m Abstand, sein Arm liegt ueber dem Kind; beide Monster 0,94 m auseinander) -> zwei Hinweise, kein FEHLER",
             r.returncode == 0 and "RG_Erzaehler / RG_Krampus: Hinweis" in r.stdout and "RG_Krampus / RG_Nachtkrapp: Hinweis" in r.stdout, r.stdout.strip().splitlines()[0])


# ------------------------------------------------------------------ Kamera-Abgleich
def kamera_szene():
    """150 Bilder: Push-in 3 %/s (Bild 1-60), Sprung in 14 Bildern (61-74), danach stehende Kamera (75-150)."""
    bilder = []
    for f in range(1, 151):
        if f <= 60:
            x, h = 0.0, 6.0 / 1.03 ** ((f - 1) / 30)
        elif f < 75:
            q = (f - 60) / 14
            x, h = 1.0 * q, (6.0 / 1.03 ** (59 / 30)) * (1 - q) + 2.6 * q
        else:
            x, h = 1.0, 2.6
        bilder.append({"bild": f, "kamera": [x, 1.5, h], "figuren": {}})
    return {"szene": "t", "bild0": 1, "bild1": 150, "fps": 30, "bilder": bilder}


def metrik(halte, snaps):
    mache = lambda f0, f1, z: dict({"t0": f0 / 30, "dauer": (f1 - f0) / 30, "f0": f0, "f1": f1}, **({} if z is None else {"zoom_pct_s": z, "pan_x_pct_s": 0.0, "messung": "direkt", "bewegung": "x"}))
    return {"meta": {"dauer_s": 5.0, "fps": 30}, "verfahren": "a12", "zusammenfassung": {"anteil_einstellungen_mit_zoom": None},
            "szenen": [{"halte": [mache(*h) for h in halte], "snaps": [{"f0": a, "f1": b, "dx_pct": -20.0, "zoom": 1.0} for a, b in snaps]}]}


def abgleich(m, v=None):
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, "v"))
        json.dump(v or kamera_szene(), open(os.path.join(d, "v", "t.json"), "w"))
        json.dump(m, open(os.path.join(d, "m_metrik.json"), "w"))
        aus = os.path.join(d, "aus.json")
        r = subprocess.run([sys.executable, os.path.join(QA, "kamera_abgleich.py"), os.path.join(d, "v"), os.path.join(d, "m_metrik.json"), "--aus", aus], capture_output=True, text=True)
        return r.returncode, json.load(open(aus))


def teste_abgleich():
    rc, b = abgleich(metrik([(0, 58, 3.05), (76, 149, 0.0)], [(60, 73)]))
    test("Abgleich: SOLL aus der Vermessung: 2 Einstellungen (Push-in, kein Zoom), 1 Sprung", b["soll"]["einstellungen"] == 2 and b["soll"]["spruenge"] == 1 and
         [e["zoomart"] for e in b["soll"]["liste"]] == ["push_in", "kein Zoom"], json.dumps([(e["f0"], e["f1"], e["zoom_pct_s"]) for e in b["soll"]["liste"]]))
    test("Abgleich: Messung trifft alles -> stimmt ueberein", rc == 0 and b["urteil"] == "stimmt ueberein", b["urteil"])
    rc, b = abgleich(metrik([(0, 58, 0.05), (76, 149, 0.0)], [(60, 73)]))
    test("Abgleich: Push-in als 'kein Zoom' gemessen -> Zoom-ART FALSCH", rc == 1 and b["zoomart_falsch"] == 1, str(b["zoomart_falsch"]))
    rc, b = abgleich(metrik([(0, 58, None), (76, 149, 0.0)], [(60, 73)]))
    test("Abgleich: Einstellung ohne Messwert -> weicht ab (so entstand '0 % Zoomfahrten')", rc == 1 and b["ohne_messwert"] == 1, str(b["ohne_messwert"]))
    rc, b = abgleich(metrik([(0, 149, 1.0)], []))
    test("Abgleich: Sprung nicht gemessen -> 'uebersehen', die Einstellung darueber hat keine SOLL-Einstellung", rc == 1 and len(b["spruenge_uebersehen"]) == 1, str(b["spruenge_uebersehen"]))
    rc, b = abgleich(metrik([(0, 58, 3.0), (76, 100, 0.0), (112, 149, 0.0)], [(60, 73), (102, 110)]))
    test("Abgleich: zusaetzlicher Sprung gemessen, wo die Kamera steht -> 'falsch gemeldet'", rc == 1 and len(b["spruenge_falsch"]) == 1 and b["spruenge_falsch"][0]["f0"] == 102, str(b["spruenge_falsch"]))
    rc, b = abgleich(metrik([(0, 58, 3.4), (76, 149, 0.0)], [(60, 73)]))
    test("Abgleich: Zoomrate 0,4 %/s daneben, Art richtig -> passt (Toleranz 0,5 %/s)", rc == 0 and b["zoomrate_weicht_ab"] == 0, str(b["abweichung_zoom_pct_s_max"]))
    rc, b = abgleich(metrik([(0, 58, 4.2), (76, 149, 0.0)], [(60, 73)]))
    test("Abgleich: Zoomrate 1,2 %/s daneben, Art richtig -> 'Zoomrate weicht ab' (vermerkt, kein Fehler der Art)", b["zoomrate_weicht_ab"] == 1 and b["zoomart_falsch"] == 0, str(b["abweichung_zoom_pct_s_max"]))
    verm = os.path.join(WURZEL, "projekte", "test_kette", "ausgabe", "vermessung")
    for stand, datei, erw in (("a11", "kette_test_kette_metrik.json", {"ohne_messwert": 2, "uebersehen": 1, "falsch": 1}),
                              ("a12", "kette_test_kette_a12_metrik.json", {"ohne_messwert": 0, "uebersehen": 0, "falsch": 1})):
        pfad = os.path.join(QA, "berichte", datei)
        if not (os.path.isdir(verm) and os.path.exists(pfad)):
            continue
        with tempfile.TemporaryDirectory() as d:
            aus = os.path.join(d, "a.json")
            subprocess.run([sys.executable, os.path.join(QA, "kamera_abgleich.py"), verm, pfad, "--aus", aus], capture_output=True, text=True)
            b = json.load(open(aus))
        ist = {"ohne_messwert": b["ohne_messwert"], "uebersehen": len(b["spruenge_uebersehen"]), "falsch": len(b["spruenge_falsch"])}
        zusatz = b["zoomart_falsch"] == 0 and (stand == "a11" or all(z["urteil"] == "passt" for z in b["abgleich"]))
        test(f"Abgleich, echte Daten: Testsequenz, Messbericht {stand} -> {erw}" + ("" if stand == "a11" else ", alle Einstellungen passen"), ist == erw and zusatz, f"{ist}, Zoomanteil gemessen {b['gemessen']['anteil_mit_zoom']}, SOLL {b['soll']['anteil_mit_zoom']}")


def main():
    teste_abstand()
    teste_abgleich()
    n = sum(t["ok"] for t in TESTS)
    json.dump({"tests": TESTS, "bestanden": n, "gesamt": len(TESTS)}, open(os.path.join(QA, "berichte", "abstand_abgleich_selbsttest.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"SELBSTTEST ABSTAND UND KAMERA-ABGLEICH {n} von {len(TESTS)} bestanden")
    return 0 if n == len(TESTS) else 1


if __name__ == "__main__":
    sys.exit(main())
