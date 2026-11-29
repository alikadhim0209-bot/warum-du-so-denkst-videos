#!/usr/bin/env python3
"""Selbsttest der Produktionskette (Auftrag 11, studio/produktion.py) – ohne Blender und ohne Stimme, laeuft in Sekunden.

    python qa/kette_selbsttest.py      ->  qa/berichte/kette_selbsttest.json, Rueckgabe 1 bei einem Fehler

Prueft die reinen Bausteine, mit denen skripte/13_geschichte_zu_video.py die vorhandenen Module verbindet: Sprechtext aus dem Drehbuch,
Zeitplan aus der gemessenen Stimme (bildgenau), Tonplan, film.json, Sperre gegen einen ganzen Film ohne Freigabe, und ob jeder
geplante Ton und jede Atmo von werkzeuge/tonmischung.py auch erzeugt werden kann. Den ganzen Lauf mit Blender, Stimme, Rendern und
Pruefung zeigt projekte/test_kette (ausgabe/produktion.json).
"""
import copy
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, WURZEL)
sys.path.insert(0, os.path.join(WURZEL, "werkzeuge"))
from studio import geschichte, planung, stilprofil, produktion  # noqa: E402

ERG = []


def test(name, ok, info=""):
    ERG.append({"test": name, "ok": bool(ok), "info": info})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({info})" if info else ""))


def kuenstliche_stimme(st):
    """Sprechzeiten wie von werkzeuge/stimme_piper.py: jeder Satz 0,32 s je Wort, danach seine Pause; Vorlauf und Nachlauf."""
    t, saetze = st["vorlauf_s"], []
    for i, s in enumerate(st["saetze"]):
        d = 0.32 * len(s["text"].split())
        saetze.append({"nr": i + 1, "text": s["text"], "start": round(t, 3), "ende": round(t + d, 3), "woerter": []})
        t += d + s["pause_s"]
    return {"dauer_s": round(t - st["saetze"][-1]["pause_s"] + st["nachlauf_s"], 3), "saetze": saetze}


def main():
    text = open(os.path.join(WURZEL, "projekte", "demo_automatik", "geschichte.txt"), encoding="utf-8").read()
    d = geschichte.drehbuch_aus_text(text, "STYLE_002", "Demo")
    profil = stilprofil.lade("STYLE_002")
    st = produktion.sprechtext(d, profil)
    beats = [b["text"] for sz in d["szenen"] for b in sz["beats"]]
    test("Sprechtext: alle Saetze in Drehbuch-Reihenfolge", [s["text"] for s in st["saetze"]] == beats, f"{len(st['saetze'])} Saetze")
    p = profil["ton"]["pause_nach_satz_median_s"]
    ende = [i for i, s in enumerate(st["saetze"]) if s["pause_s"] > p + 0.4]
    test("Sprechtext: Pause nach dem Satz aus dem Stil, am Szenenende 0,5 s laenger", st["saetze"][0]["pause_s"] == round(p, 2) and len(ende) == len(d["szenen"]) - 1,
         f"Stil {p} s, laengere Pausen bei Satz {[i + 1 for i in ende]}")
    zeiten = kuenstliche_stimme(st)
    original = copy.deepcopy(d)
    d_t = produktion.zeitplan(d, zeiten)
    plan = planung.plane(d_t, profil)
    test("Zeitplan: das Drehbuch selbst bleibt unveraendert", d == original)
    starts = [u["bild0"] for sz in plan["szenen"] for u in sz["untertitel"]]
    soll = [1] + [int(round(s["start"] * 30)) + 1 for s in zeiten["saetze"][1:]]
    test("Zeitplan: jeder Satz beginnt im Bild seines gemessenen Anfangs (bildgenau)", starts == soll, f"erste Abweichung {next(((a, b) for a, b in zip(starts, soll) if a != b), None)}")
    test("Zeitplan: Plan so lang wie die Stimme (hoechstens 1 Bild)", abs(plan["kennzahlen"]["dauer_s"] * 30 - zeiten["dauer_s"] * 30) <= 1.0,
         f"Plan {plan['kennzahlen']['dauer_s']} s, Stimme {zeiten['dauer_s']} s")
    kaputt = dict(zeiten, saetze=zeiten["saetze"][:-1])
    try:
        produktion.zeitplan(d, kaputt)
        test("Zeitplan: falsche Satzzahl -> klarer Fehler", False)
    except ValueError as e:
        test("Zeitplan: falsche Satzzahl -> klarer Fehler", True, str(e))
    tp = produktion.tonplan(plan, profil, zeiten["dauer_s"])
    kurve = tp["spannung"]
    test("Tonplan: Spannung steigt bis zum Schluss, Werte aus dem Stil", all(a[1] <= b[1] for a, b in zip(kurve, kurve[1:])) and kurve[-1] == [zeiten["dauer_s"], 1.0]
         and tp["lufs"] == profil["ton"]["lufs_integriert"], json.dumps(kurve))
    f = produktion.film(d, plan, profil, zeiten["dauer_s"])
    test("film.json: Akzentfarbe des gewaehlten Stils, Uebergang je Szenenwechsel aus dem Plan",
         f["akzent"] == profil["untertitel"]["akzentfarbe"] and list(f["uebergaenge"]) == [sp["id"] for sp in plan["szenen"][1:]], f"{f['akzent']} {f['uebergaenge']}")
    test("Sperre: 48-s-Film ohne Freigabe -> nur 15 s (450 Bilder)", produktion.render_grenze(1452) == 450)
    test("Sperre: mit Freigabe -> ganzer Film", produktion.render_grenze(1452, freigegeben=True) == 1452)
    test("Sperre: kurze Testsequenz (10 s) wird ganz gerendert", produktion.render_grenze(300) == 300)
    import tonmischung  # noqa: E402  (braucht numpy und den Klangbaukasten des /horror-Befehls)
    test("Atmo: jeder Schauplatz hat eine Atmo, die die Tonmischung kennt", set(produktion.ATMO.values()) <= set(tonmischung.ATMO),
         str(sorted(set(produktion.ATMO.values()) - set(tonmischung.ATMO))))
    toene = {t["art"] for sz in plan["szenen"] for t in sz["ton"]}
    test("Toene: jeder geplante Ton der Demo kann gemischt werden", toene <= set(tonmischung.EFFEKTE), str(sorted(toene - set(tonmischung.EFFEKTE))))
    katalog = json.load(open(os.path.join(WURZEL, "studio", "katalog.json"), encoding="utf-8"))
    test("Toene: Katalog der Effekte = Effekte der Tonmischung", set(katalog["effekte"]) == set(tonmischung.EFFEKTE),
         f"nur Katalog {sorted(set(katalog['effekte']) - set(tonmischung.EFFEKTE))}, nur Mischung {sorted(set(tonmischung.EFFEKTE) - set(katalog['effekte']))}")
    # Umgebungsstufe je Szene (Fehler aus Lauf 2 und 3: --lebendig deutlich blieb wirkungslos, weil das Drehbuch "voll" eintraegt)
    from studio import drehbuch as db  # noqa: E402
    st_d = produktion.lebendig_je_szene(d, "deutlich", ausdruecklich=True)
    test("Umgebung: ausdruecklich --lebendig deutlich gilt fuer alle Szenen, obwohl das Drehbuch \"voll\" eintraegt",
         all(sz.get("lebendig") == "voll" for sz in d["szenen"]) and all(v == {"lebendig": "deutlich", "quelle": "Aufruf --lebendig"} for v in st_d.values()),
         json.dumps(st_d, ensure_ascii=False))
    d_f = copy.deepcopy(d)
    d_f["szenen"][0]["lebendig"] = False
    del d_f["szenen"][-1]["lebendig"]
    st_f = produktion.lebendig_je_szene(d_f)
    test("Umgebung: ohne Angabe gilt das Drehbuch, False bleibt False (alte Regel 'oder' haette es ueberschrieben), fehlend = \"voll\"",
         st_f[d_f["szenen"][0]["id"]] == {"lebendig": False, "quelle": "Drehbuch"} and st_f[d_f["szenen"][-1]["id"]] == {"lebendig": "voll", "quelle": "Standard"},
         json.dumps(st_f, ensure_ascii=False))
    try:
        produktion.lebendig_je_szene(d, "stark", ausdruecklich=True)
        test("Umgebung: unbekannte Stufe -> klarer Fehler", False)
    except ValueError as e:
        test("Umgebung: unbekannte Stufe -> klarer Fehler", True, str(e))
    d_d = copy.deepcopy(d)
    for sz in d_d["szenen"]:
        sz["lebendig"] = "deutlich"
    fehler_d = [m for m in db.pruefe(d_d) if m["stufe"] == "fehler"]
    d_x = copy.deepcopy(d)
    d_x["szenen"][0]["lebendig"] = "stark"
    fehler_x = [m for m in db.pruefe(d_x) if m["stufe"] == "fehler" and m["pfad"].endswith(".lebendig")]
    test("Drehbuch-Pruefung: \"deutlich\" ist erlaubt, eine unbekannte Stufe bleibt ein Fehler", not fehler_d and len(fehler_x) == 1,
         f"deutlich: {len(fehler_d)} Fehler, 'stark': {[m['text'] for m in fehler_x]}")
    ok = all(t["ok"] for t in ERG)
    json.dump({"ergebnis": "bestanden" if ok else "durchgefallen", "tests": ERG}, open(os.path.join(HIER, "berichte", "kette_selbsttest.json"), "w", encoding="utf-8"),
              indent=1, ensure_ascii=False)
    print("KETTE", "bestanden" if ok else "durchgefallen", sum(t["ok"] for t in ERG), "von", len(ERG))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
