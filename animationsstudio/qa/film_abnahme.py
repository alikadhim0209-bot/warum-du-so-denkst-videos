#!/usr/bin/env python3
"""Technische Abnahme des fertigen Films aus der Produktionskette (Auftrag 14) – unabhaengig von der Kette nachgemessen.

    python qa/film_abnahme.py [projekte/film_heimweg]     ->  qa/berichte/film_abnahme.json, Rueckgabewert 1 bei einem Fehler

Die Kette prueft ihren Film selbst (Schritte 14–19). Dieser Test misst die ABGELIEFERTE Datei noch einmal mit eigenen Mitteln (ffprobe, ffmpeg,
OpenCV) und vergleicht mit Protokoll und Modell: Aufloesung, Bildrate, Laenge, Zahl der Bilder, lesbare Bilder, schwarze und stehende Bilder,
Tonspur, Lautheit, Pruefsumme, Vollstaendigkeit des Lieferpakets, Wiederholbarkeit der Planung.
Er SIEHT und HOERT den Film nicht: ob er gut ist, beurteilt nur ein Mensch. Das Protokoll muss die menschliche Abnahme als ausstehend fuehren.
"""
import hashlib
import json
import os
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, WURZEL)
ERG = []
F, A, FU, D = "erkennt_fehler", "kein_fehlalarm", "funktion", "daten"


def test(name, ok, regel, art=FU, fehlerart="-", info=""):
    ERG.append({"test": name, "ok": bool(ok), "gruppe": "film", "art": art, "regel": regel, "fehlerart": fehlerart, "info": str(info)[:300]})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({str(info)[:200]})" if info and not ok else ""))


def main():
    projekt = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else os.path.join(WURZEL, "projekte", "film_heimweg"))
    name = os.path.basename(projekt)
    aus = os.path.join(projekt, "ausgabe", "film")
    film = os.path.join(aus, f"{name}_film.mp4")
    lies = lambda p: json.load(open(os.path.join(aus, p), encoding="utf-8"))
    vorhanden = os.path.exists(film)
    test("die Filmdatei liegt vor", vorhanden, "film.datei", fehlerart="Film fehlt", info=film)
    if not vorhanden:
        return ende()
    m, p = lies("modell.json"), lies("protokoll.json")
    r = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_entries", "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_frames,channels,sample_rate", "-of", "json", film],
                       capture_output=True, text=True)
    d = json.loads(r.stdout or "{}")
    bild = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), {})
    ton = next((s for s in d.get("streams", []) if s.get("codec_type") == "audio"), {})
    dauer = float(d.get("format", {}).get("duration", 0))
    soll = m["szenen"][-1]["bild1"]
    test("Aufloesung 1080 x 1920", (bild.get("width"), bild.get("height")) == (1080, 1920), "film.datei", fehlerart="falsche Aufloesung", info=bild)
    test("Bildrate 30 Bilder je Sekunde", bild.get("r_frame_rate") == "30/1", "film.datei", fehlerart="falsche Bildrate", info=bild.get("r_frame_rate"))
    test("Laenge zwischen 30 und 60 Sekunden", 30.0 <= dauer <= 60.0, "film.datei", fehlerart="falsche Laenge", info=dauer)
    test("Zahl der Bilder = geplante Zahl der Bilder im Modell", int(bild.get("nb_read_frames", 0)) == soll, "film.datei", fehlerart="Bilder fehlen", info=(bild.get("nb_read_frames"), soll))
    test("Tonspur vorhanden (AAC, Stereo, 48 kHz)", ton.get("codec_name") == "aac" and ton.get("channels") == 2 and ton.get("sample_rate") == "48000", "film.datei", fehlerart="Ton fehlt", info=ton)
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", film, "-f", "null", "-"], capture_output=True, text=True)
    test("die ganze Datei laesst sich ohne Fehlermeldung abspielen (Bild und Ton)", r.returncode == 0 and not r.stderr.strip(), "film.datei", fehlerart="beschaedigte Datei", info=r.stderr[-200:])
    import cv2
    import numpy as np
    cap = cv2.VideoCapture(film)
    hell, gleich, vorher, n = [], 0, None, 0
    schnitte = [sz["bild0"] for sz in m["szenen"][1:]]
    dunkel = []
    laengster, lauf = 0, 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        n += 1
        k = cv2.resize(f, (135, 240), interpolation=cv2.INTER_AREA).astype(np.int16)
        h = float(k.mean())
        hell.append(h)
        blende = any(abs(n - s) <= 5 for s in schnitte) or n > soll - 18
        if h < 6.0 and not blende:
            dunkel.append(n)
        if vorher is not None and float(np.abs(k - vorher).mean()) < 0.02:
            lauf += 1
            laengster = max(laengster, lauf)
        else:
            lauf = 0
        vorher = k
    cap.release()
    test("alle Bilder lassen sich einzeln lesen", n == soll, "render.bildfolge", fehlerart="Bilder fehlen", info=(n, soll))
    test("kein schwarzes Bild ausserhalb der Blenden", not dunkel, "render.bildfolge", fehlerart="schwarze Bilder", info=dunkel[:10])
    test("das Bild steht nirgends laenger als 10 Bilder vollstaendig still (eingefroren)", laengster < 10, "render.bildfolge", fehlerart="eingefrorene Bilder", info=laengster)
    for sz in m["szenen"][1:]:
        c = sz["bild0"]
        test(f"Abblende vor {sz['id']} (Bild {c}) ist im Film messbar", min(hell[c - 5:c + 4]) < 0.75 * max(hell[c - 12:c - 6]), "film.uebergang", fehlerart="Uebergang fehlt",
             info=(round(min(hell[c - 5:c + 4]), 1), round(max(hell[c - 12:c - 6]), 1)))
    from studio.kern import kette
    lw = kette.lautheit(film)
    test("Lautheit des Films im Ziel (-16,4 LUFS +- 1,5) und Spitzen hoechstens -1,0 dBFS", kette.ton_urteil(lw, -16.4, None) == [], "ton.mischung", fehlerart="falsche Lautheit", info=lw)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", film, "-af", "silencedetect=noise=-50dB:d=2.0", "-f", "null", "-"], capture_output=True, text=True)
    test("keine Tonluecke von zwei Sekunden oder mehr", "silence_start" not in r.stderr, "ton.mischung", fehlerart="Ton setzt aus", info=[z for z in r.stderr.splitlines() if "silence_" in z][:3])
    # ---- Inhalt laut Modell
    figs = m["figuren"]
    test("mehrere Szenen", len(m["szenen"]) >= 2, "Endprodukt: mehrere Szenen", D, info=len(m["szenen"]))
    test("mindestens eine Hauptfigur und ein Monster", any(f["art"] == "hauptfigur" for f in figs.values()) and any(f["art"] == "monster" for f in figs.values()), "Endprodukt: Besetzung", D)
    arten = {x["art"] for sz in m["szenen"] for x in sz["bewegungen"]}
    test("Bewegungen im Film: mindestens gehen, rennen, drehen, fallen, aufstehen, Auftritt, Geste", {"gehen", "rennen", "drehen", "fallen", "aufstehen", "auftritt", "geste"} <= arten, "Endprodukt: Animation", D, info=sorted(arten))
    es = [e for sz in m["szenen"] for e in sz["einstellungen"]]
    test("Kamera: mindestens drei Einstellungsgroessen und drei Bewegungsarten", len({e["groesse"] for e in es}) >= 3 and len({e["bewegung"] for e in es}) >= 3, "Endprodukt: Kamera", D)
    toene = {t["art"] for sz in m["szenen"] for t in lies(f"szenen/{sz['id']}_ton.json")["ereignisse"]}
    test("Sounddesign: Atmo, Schritte auf Fussaufsaetzen, Monster-, Aufprall- und Umgebungsgeraeusch im gebauten Tonplan", {"atmo", "schritt_weich", "schritt_lauf", "stampfen", "aufprall", "kette", "klopfen"} <= toene,
         "Endprodukt: Sounddesign", D, info=sorted(toene))
    # ---- Protokoll der Kette
    z = {s["nr"]: s["zustand"] for s in p["schritte"]}
    test("das Protokoll fuehrt alle 21 Schritte, keiner ist 'nicht bestanden', 'gesperrt' oder 'nicht ausgefuehrt'", sorted(z) == list(range(1, 22)) and all(v.startswith("bestanden") for v in z.values()),
         "kette: vollstaendiger Lauf", fehlerart="Kette unvollstaendig", info={k: v for k, v in z.items() if not v.startswith("bestanden")})
    test("kein offener Fehler im Protokoll", not [b for b in p.get("befunde", []) if b["stufe"] == "fehler" and b["status"] == "offen"], "kette: vollstaendiger Lauf", fehlerart="offener Fehler",
         info=[b["text"][:80] for b in p.get("befunde", []) if b["stufe"] == "fehler"][:3])
    test("Gesamturteil 'technisch bestanden – menschliche Abnahme ausstehend'; Sicht- und Hoerpruefung stehen auf 'ausstehend' (nichts erfunden)", p["gesamturteil"].startswith("technisch bestanden") and
         p["menschliche_abnahme"] == {"sichtpruefung": "ausstehend", "hoerpruefung": "ausstehend"}, "protokoll.gesamturteil", fehlerart="erfundene Abnahme", info=p["gesamturteil"])
    s20 = next(s for s in p["schritte"] if s["nr"] == 20)
    summe = hashlib.sha256(open(film, "rb").read()).hexdigest()[:16]
    test("die Filmdatei ist die, die das Protokoll beim Export vermerkt hat (Pruefsumme)", s20.get("pruefsumme_sha256_16") == summe, "kette: Export", fehlerart="Datei nachtraeglich geaendert", info=(s20.get("pruefsumme_sha256_16"), summe))
    material = ["drehbuch.md", "szenenplan.md", "figurenplan.md", "animationsplan.md", "kameraplan.md", "audiouebersicht.md"]
    test("Lieferpaket: Produktionsmaterial (6 Dateien), Produktionsbericht und Kontaktboegen liegen vor", all(os.path.getsize(os.path.join(aus, "produktionsmaterial", x)) > 300 for x in material if os.path.exists(os.path.join(aus, "produktionsmaterial", x)))
         and all(os.path.exists(os.path.join(aus, "produktionsmaterial", x)) for x in material) and os.path.exists(os.path.join(aus, "produktionsbericht.md")) and
         len([x for x in os.listdir(os.path.join(aus, "kontaktboegen")) if x.endswith(".png")]) >= 1 if os.path.isdir(os.path.join(aus, "kontaktboegen")) else False, "Endprodukt: Lieferpaket", D, fehlerart="Lieferpaket unvollstaendig")
    # ---- Wiederholbarkeit: aus Geschichte und Sprechzeiten entsteht wieder genau dieser Plan
    from studio import stilprofil, drehbuch
    from studio.kern import verstehen, inszenierung
    text = open(os.path.join(projekt, "geschichte.txt"), encoding="utf-8").read().strip()
    neu = inszenierung.inszeniere(verstehen.verstehe(text), lies("sprechzeiten.json"), stilprofil.lade(m["stil"]), drehbuch.katalog(), json.load(open(os.path.join(WURZEL, "bibliothek", "manifest.json"), encoding="utf-8")),
                                  titel=name, stil=m["stil"], text=text)
    h = lambda x: hashlib.sha256(json.dumps([x["figuren"], x["szenen"]], sort_keys=True).encode()).hexdigest()
    test("Wiederholbarkeit: aus Geschichte und Sprechzeiten entsteht wieder genau der Plan des gerenderten Films", h(neu) == h(m), "Planung wiederholbar", fehlerart="Plan nicht wiederholbar")
    return ende()


def ende():
    ok = sum(e["ok"] for e in ERG)
    json.dump({"bestanden": ok, "gesamt": len(ERG), "tests": ERG}, open(os.path.join(HIER, "berichte", "film_abnahme.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"FILM-ABNAHME {ok} von {len(ERG)} bestanden")
    return 0 if ok == len(ERG) else 1


if __name__ == "__main__":
    sys.exit(main())
