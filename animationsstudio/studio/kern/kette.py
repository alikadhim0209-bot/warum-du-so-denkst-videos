"""Die Produktionskette GESCHICHTE -> FERTIGES VIDEO in 21 Schritten (Auftrag 14). Ohne Blender lauffaehig; Blender laeuft als eigener Prozess.

    python skripte/30_film.py projekte/<name> [--stil STYLE_002] [--bis 13] [--freigabe] [--qualitaet sendung] [--prozesse 3] [--verfahren auto]

Diese Kette ist DIE Produktionskette des Studios. Die alte Kette (skripte/13_geschichte_zu_video.py) und die Zwischenstufe aus Auftrag 13
(skripte/20_steuerung.py) bleiben nur als Vergleichsstand fuer die Regressionstests erhalten (docs/16_ABSCHLUSSDOKUMENTATION.md).

Jeder Schritt gibt Befunde im einheitlichen Format zurueck (studio/kern/befund.py); die Tore setzt studio/kern/steuerung.py:
gerendert und exportiert wird nur ohne offenen Fehler und mit Freigabe. Alles liegt unter PROJEKT/ausgabe/film/.
"""
import copy
import glob
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time

from . import abdeckung, befund, inszenierung, modell, planpruefung3, protokoll, sollist3, steuerung, verstehen

WURZEL = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PY = sys.executable
BLENDER = os.environ.get("BLENDER", "/opt/blender/blender")
FPS = 30
QUELLE = "studio/kern/kette.py"
STIMME = {"stimme": "de_DE-thorsten-medium", "sprache": "de", "tempo": 1.25, "tonhoehe_halbtoene": -2.0, "vorlauf_s": 0.5, "nachlauf_s": 0.8}
# Rollenstimmen fuer woertliche Rede: dieselbe Stimme, anders gestellt (die Bibliothek hat EINE Erzaehlstimme; angehoert hat das niemand)
ROLLENSTIMME = {"mensch": {"tonhoehe_halbtoene": 2.5, "tempo": 1.15}, "monster": {"tonhoehe_halbtoene": -7.0, "tempo": 1.45}, "gedanke": {"hall": True, "pegel": 0.85}}

SCHRITTE = [
    (1, "Geschichte eingeben", "A", "vorhanden", [], "hart", False, "PROJEKT/geschichte.txt"),
    (2, "Geschichte analysieren", "A", "vorhanden", [1], "hart", False, "studio/kern/verstehen.py: Grammatikmodell (spaCy), Rueckfall Wortlisten, Schnittstelle fuer eine externe Analyse"),
    (3, "Ereignisse und Beziehungen verstehen", "A", "vorhanden", [2], "weich", False, "Ereignisliste (wer, was, wo, Richtung, Bezug, Verneinung, Absicht, Zeitfolge); Lueckenpruefung studio/kern/abdeckung.py"),
    (4, "Drehbuch erstellen", "B", "vorhanden", [3], "hart", False, "Sprechtext mit Rollen, Stimme (werkzeuge/stimme_piper.py), Zeitplan aus der gemessenen Stimme"),
    (5, "Szenen planen", "B", "vorhanden", [4], "hart", False, "studio/kern/inszenierung.py: Szenen aus den Orten des Textes, Beats aus den Saetzen"),
    (6, "Figuren auswaehlen", "C", "vorhanden", [5], "hart", False, "Besetzung aus der Figurenbibliothek, Fingerabdruecke aus dem Manifest"),
    (7, "Raeumliche Stellprobe", "E", "vorhanden", [6], "hart", False, "Plaetze, Seiten, Wege um Hindernisse (studio/kern/buehne.py) – vor jeder Animation"),
    (8, "Bewegungen planen", "D", "vorhanden", [7], "weich", False, "je Ereignis eine Bewegung mit Bild, Ort und Tiefe; Reaktionen als Annahme gekennzeichnet"),
    (9, "Kamera planen", "F", "vorhanden", [7], "weich", False, "je Beat ein bis zwei Einstellungen nach dem Inhalt"),
    (10, "Umgebung und Licht planen", "G", "vorhanden", [7], "weich", False, "Umgebungsereignisse des Textes als Effekte mit Zeitpunkt; Lichtstimmung des Schauplatzes"),
    (11, "Audio planen", "H", "vorhanden", [7], "weich", False, "Geraeusche der Ereignisse, Atmo je Ort, Stille, Spannungskurve der Musik"),
    (12, "Alle Plaene kontrollieren", "Q", "vorhanden", [8, 9, 10, 11], "weich", False, "studio/kern/modell.pruefe + studio/kern/planpruefung3.py"),
    (13, "Szenen animieren", "D", "vorhanden", [12], "hart", False, "skripte/31_bauen.py (studio/bau3.py), Vermessung, Soll-Ist (studio/kern/sollist3.py), Korrektur in Runden"),
    (14, "Audio erstellen und synchronisieren", "H", "vorhanden", [13], "weich", False, "werkzeuge/tonmischung.py; qa/tonsync.py, qa/verstaendlichkeit.py, Lautheit, Sprache gegen Musik"),
    (15, "Szenen rendern", "I", "vorhanden", [13], "hart", True, "skripte/31_bauen.py --von --bis in parallelen Prozessen; qa/bildfolge_pruefen.py"),
    (16, "Video zusammensetzen", "I", "vorhanden", [14, 15], "hart", False, "werkzeuge/zusammenbau.py: Bilder, Abblenden, Untertitel, Ton"),
    (17, "Bild und Ton kontrollieren", "Q", "vorhanden", [16], "weich", False, "Datei, Bildfolge, Schwarzbilder, Tonspur, Kontaktboegen aus dem fertigen Film"),
    (18, "Fehler korrigieren", "Q", "vorhanden", [17], "weich", False, "Ursache -> verantwortliches Modul -> Korrektur (Bilder neu, Ton neu); feste Grenzen"),
    (19, "Erneut rendern, falls erforderlich", "I", "vorhanden", [18], "weich", False, "nur was die Korrektur betrifft; danach dieselbe Kontrolle wie Schritt 17"),
    (20, "Endprodukt exportieren", "I", "vorhanden", [16], "hart", True, "Filmdatei, Produktionsmaterial (studio/kern/unterlagen.py)"),
    (21, "Produktionsbericht", "Q", "vorhanden", [], "weich", False, "studio/kern/protokoll.py, studio/kern/unterlagen.py"),
]


def tabelle():
    return [dict(zip(steuerung.FELDER, s)) for s in SCHRITTE]


def lies(pfad):
    with open(pfad, encoding="utf-8") as f:
        return json.load(f)


def schreibe(pfad, daten):
    os.makedirs(os.path.dirname(pfad), exist_ok=True)
    with open(pfad, "w", encoding="utf-8") as f:
        json.dump(daten, f, indent=1, ensure_ascii=False)


def _neu(regel, stufe, text, **mehr):
    ort = {k: v for k, v in mehr.items() if k in ("szene", "einstellung", "figur", "satz", "von_s", "bis_s")}
    return befund.neu(regel, stufe, text, quelle=mehr.get("quelle", QUELLE), ort=ort, messwert=mehr.get("messwert"), grenze=mehr.get("grenze"), ursache=mehr.get("ursache"),
                      korrigierbar=mehr.get("korrigierbar", False))


def _lauf(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, cwd=WURZEL, **kw)


def stand_des_baus():
    """Pruefsumme ueber die Bauprogramme: aendert sich eines, sind gerenderte Bilder nicht mehr gueltig."""
    h = hashlib.sha256()
    for p in sorted(glob.glob(os.path.join(WURZEL, "studio", "*.py"))) + [os.path.join(WURZEL, "studio", "kern", "buehne.py"), os.path.join(WURZEL, "skripte", "31_bauen.py")]:
        h.update(open(p, "rb").read())
    return h.hexdigest()[:16]


def ton_urteil(lautheit, soll_lufs, sprache_ueber_begleitung_db):
    """Urteil ueber die Mischung aus drei Messwerten: Lautheit (Ziel +- 1,5 LUFS), Spitzenpegel (hoechstens -1,0 dBFS; gemessen wird auf 0,1 dB),
    Abstand der Sprache zur Begleitung waehrend gesprochen wird (mindestens 6 dB – Musik und Geraeusche duerfen die Sprache nicht ueberdecken)."""
    bef = []
    if lautheit.get("lufs") is None or abs(lautheit["lufs"] - soll_lufs) > 1.5:
        bef.append(_neu("ton.mischung", "fehler", f"Lautheit {lautheit.get('lufs')} LUFS, Ziel {soll_lufs} LUFS", messwert=lautheit, grenze=f"{soll_lufs} +- 1,5 LUFS",
                        ursache="Endnormalisierung der Tonmischung"))
    if lautheit.get("spitze_dbfs") is not None and lautheit["spitze_dbfs"] > -0.95:
        bef.append(_neu("ton.mischung", "fehler", f"Spitzenpegel {lautheit['spitze_dbfs']} dBFS", messwert=lautheit, grenze="<= -1,0 dBFS", ursache="Begrenzung der Tonmischung"))
    if sprache_ueber_begleitung_db is not None and sprache_ueber_begleitung_db < 6.0:
        bef.append(_neu("ton.mischung", "fehler", f"waehrend gesprochen wird, liegt die Sprache nur {sprache_ueber_begleitung_db:.1f} dB ueber Musik und Geraeuschen",
                        messwert={"abstand_db": round(sprache_ueber_begleitung_db, 1)}, grenze=">= 6 dB", ursache="Musikbett oder Effekte zu laut unter der Stimme"))
    return bef


def verstaendlichkeit_urteil(mischung, stimme):
    """mischung / stimme: Berichte von qa/verstaendlichkeit.py (woerter, richtig_erkannt, anteil, abweichungen) fuer die fertige Mischung und die rohe Stimme.
    Fehler, wenn die Mischung mehr als 10 % der Woerter kostet (Begleitung ueberdeckt Sprache). Hinweis, wenn die Erkennung insgesamt unter 95 % bleibt."""
    bef = []
    verlust = max(0, stimme["richtig_erkannt"] - mischung["richtig_erkannt"]) / max(1, mischung["woerter"])
    if verlust > 0.10:
        bef.append(_neu("ton.verstaendlichkeit", "fehler", f"in der fertigen Mischung versteht die Spracherkennung {mischung['richtig_erkannt']} von {mischung['woerter']} Woertern, in der rohen Stimme "
                        f"{stimme['richtig_erkannt']} – die Mischung kostet {verlust * 100:.0f} % der Woerter", messwert={"verlust": round(verlust, 3), "abweichungen": mischung.get("abweichungen", [])[:6]},
                        grenze="hoechstens 10 % Verlust durch die Mischung", ursache="Musik oder Geraeusche ueberdecken die Sprache", quelle="qa/verstaendlichkeit.py"))
    elif mischung["anteil"] < 0.95:
        bef.append(_neu("ton.verstaendlichkeit", "hinweis", f"die Spracherkennung versteht in der Mischung {mischung['anteil'] * 100:.0f} % der Woerter (rohe Stimme: {stimme['anteil'] * 100:.0f} %); "
                        f"Abweichungen: {mischung.get('abweichungen', [])[:4]}", messwert={"anteil_mischung": mischung["anteil"], "anteil_stimme": stimme["anteil"]}, grenze=">= 95 %",
                        ursache="seltene Woerter oder Aussprache der Stimme – nicht die Mischung" if verlust <= 0.03 else "teils die Mischung", quelle="qa/verstaendlichkeit.py"))
    return bef


def lautheit(datei):
    """Integrierte Lautheit, Spitzenpegel und Lautheitsumfang einer Ton- oder Filmdatei (ffmpeg ebur128)."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", datei, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    zus = r.stderr[r.stderr.rfind("Summary:"):]
    wert = lambda name: float(zus.split(name)[1].split()[0]) if name in zus else None
    return {"lufs": wert("I:"), "spitze_dbfs": wert("Peak:"), "lra": wert("LRA:")}


class Kette:
    def __init__(self, projekt, stil="STYLE_002", bis=None, freigabe=False, qualitaet="sendung", prozesse=3, verfahren="auto", runden=3, aus=None, lebendig="voll"):
        self.projekt = os.path.abspath(projekt)
        self.name = os.path.basename(self.projekt)
        self.aus = aus or os.path.join(self.projekt, "ausgabe", "film")
        self.stil, self.bis, self.freigabe, self.qualitaet, self.prozesse, self.verfahren, self.runden, self.lebendig = stil, bis, freigabe, qualitaet, prozesse, verfahren, runden, lebendig
        self.m = None
        self.planer = None
        self.v = None

    def pfad(self, *teile):
        return os.path.join(self.aus, *teile)

    # ------------------------------------------------------------------ 1–3 Geschichte
    def s1(self, k):
        p = os.path.join(self.projekt, "geschichte.txt")
        if not os.path.exists(p) or not open(p, encoding="utf-8").read().strip():
            return [_neu("geschichte.eingabe", "fehler", f"{os.path.relpath(p, WURZEL)} fehlt oder ist leer")], {}
        self.text = open(p, encoding="utf-8").read().strip()
        return [], {"datei": os.path.relpath(p, WURZEL), "zeichen": len(self.text), "woerter": len(self.text.split())}

    def s2(self, k):
        extern = None
        p_ext = os.path.join(self.projekt, "verstaendnis_extern.json")
        if self.verfahren == "extern":                                        # Schnittstelle: eine Analyse von aussen (z. B. ein Sprachmodell), gleiches Schema, wird geprueft
            extern = lies(p_ext)
        self.v = verstehen.verstehe(self.text, verfahren=self.verfahren, extern=extern)
        schreibe(self.pfad("verstaendnis.json"), self.v)
        bef = []
        if self.v.get("extern_abgelehnt"):
            bef.append(_neu("geschichte.verstehen_rueckfall", "hinweis", "die externe Analyse wurde abgelehnt: " + "; ".join(self.v["extern_abgelehnt"][:4]) +
                            f" – verstanden wurde mit dem Rueckfall ({self.v['verfahren']})", quelle="studio/kern/verstehen.py"))
        if self.v["verfahren"] == "woerter":
            bef.append(_neu("geschichte.verstehen_rueckfall", "hinweis", "das Grammatikmodell (spaCy de_core_news_md) stand nicht zur Verfuegung – verstanden wurde mit Wortlisten: "
                            "Richtung, Bezug, Verneinung und Zeitfolge sind dann nur grob erfasst", quelle="studio/kern/verstehen.py"))
        return bef, {"verfahren": self.v["verfahren"], "saetze": len(self.v["saetze"]), "wesen": {r: (w.get("name") or w.get("monster") or w.get("umschreibung")) for r, w in self.v["wesen"].items()},
                     "ereignisse": len(self.v["ereignisse"]), "orte": sorted({o["ort"] for o in self.v["orte"]})}

    def s3(self, k):
        bef = []
        ev = self.v["ereignisse"]
        for o in self.v.get("offen", []):
            bef.append(_neu("geschichte.offen", "hinweis", o.get("text") if isinstance(o, dict) else str(o), satz=o.get("satz") if isinstance(o, dict) else None, quelle="studio/kern/verstehen.py"))
        info = {"nach_typ": {}, "verneint": [e["id"] for e in ev if e["verneint"]], "nur_beabsichtigt": [e["id"] for e in ev if e.get("modal")],
                "mit_richtung": [e["id"] for e in ev if e.get("richtung") or e.get("von_seite")], "mit_bezug": [e["id"] for e in ev if e.get("bezug") or e.get("lage")],
                "zeitbeziehungen": [e["id"] for e in ev if e.get("zeit")]}
        for e in ev:
            info["nach_typ"][e["typ"]] = info["nach_typ"].get(e["typ"], 0) + 1
        if not any(e["typ"] in ("bewegung", "auftritt", "abgang", "haltung", "geste", "angriff", "gefuehl") for e in ev):
            bef.append(_neu("geschichte.ereignis_offen", "fehler", "in der Geschichte wurde keine einzige Handlung einer Figur verstanden – daraus laesst sich kein Film planen",
                            quelle="studio/kern/verstehen.py"))
        return bef, info

    # ------------------------------------------------------------------ 4 Drehbuch: Sprechtext, Stimme, Zeitplan
    def _sprechtext(self):
        from studio import stilprofil
        self.profil = stilprofil.lade(self.stil)
        orte = inszenierung._orte_je_satz(self.v)
        pause = float(self.profil["ton"].get("pause_nach_satz_median_s", 0.7))
        saetze, rollen = [], 0
        for i, s in enumerate(self.v["saetze"]):
            wechsel = i + 1 < len(self.v["saetze"]) and orte[self.v["saetze"][i + 1]["id"]] != orte[s["id"]]
            eintrag = {"text": s["text"], "pause_s": round(pause + (0.5 if wechsel else 0.0), 2), "marke": s["id"]}
            rede = [e for e in self.v["ereignisse"] if e["satz"] == s["id"] and e["typ"] == "sprechen" and e.get("text") and e.get("wer")]
            if rede and rede[0]["text"] in s["text"]:
                e = rede[0]
                zitat = e["text"]
                a = s["text"].index(zitat)
                davor, danach = s["text"][:a].strip(" „\"»“«”,"), s["text"][a + len(zitat):].strip(" „\"»“«”")
                art = "gedanke" if e["art"] == "denken" else ("monster" if self.v["wesen"].get(e["wer"], {}).get("art") == "monster" else "mensch")
                teile = ([{"text": davor, "rolle": "erzaehler"}] if len(davor) > 1 else []) + [dict({"text": zitat, "rolle": e["wer"], "art": art}, **ROLLENSTIMME[art])] + \
                        ([{"text": danach.lstrip(", "), "rolle": "erzaehler"}] if len(danach.strip(" ,.!?")) > 1 else [])
                if len(teile) > 1:
                    eintrag["teile"] = teile
                    rollen += 1
            saetze.append(eintrag)
        return dict(STIMME, saetze=saetze), rollen

    def s4(self, k):
        neu, rollen = self._sprechtext()
        p_text, p_zeit, p_wav = self.pfad("sprechtext.json"), self.pfad("sprechzeiten.json"), self.pfad("stimme.wav")
        wie = "vorhandene Stimme wiederverwendet (Sprechtext unveraendert)"
        if not (os.path.exists(p_text) and os.path.exists(p_zeit) and os.path.exists(p_wav) and lies(p_text) == neu):
            schreibe(p_text, neu)
            r = _lauf([PY, os.path.join(WURZEL, "werkzeuge", "stimme_piper.py"), p_text])
            if r.returncode != 0:
                raise RuntimeError("stimme_piper.py: " + r.stderr.strip()[-500:])
            wie = "Stimme neu erzeugt (werkzeuge/stimme_piper.py)"
        self.zeiten = lies(p_zeit)
        z = self.zeiten
        bef = []
        anteil = z.get("woerter_von_der_erkennung_bestaetigt", 0) / max(1, z.get("woerter_gesamt", 1))
        if anteil < 0.9:
            bef.append(_neu("ton.verstaendlichkeit", "hinweis", f"die Spracherkennung bestaetigt nur {anteil * 100:.0f} % der Woerter der rohen Stimme", messwert={"anteil": round(anteil, 3)},
                            grenze=">= 90 %", quelle="werkzeuge/stimme_piper.py"))
        return bef, {"stimme": wie, "dauer_s": z["dauer_s"], "saetze": len(z["saetze"]), "woerter_pro_min": z.get("woerter_pro_min"), "saetze_mit_rollenstimme": rollen,
                     "zeitplan": "Satzanfaenge der gemessenen Stimme", "hinweis": "die Stimme entsteht hier, weil ihre Satzlaengen den Zeitplan aller Bewegungen bestimmen; angehoert hat sie niemand"}

    # ------------------------------------------------------------------ 5–11 Planung
    def s5(self, k):
        from studio import drehbuch
        self.planer = inszenierung.Planer(self.v, self.zeiten, self.profil, drehbuch.katalog(), lies(os.path.join(WURZEL, "bibliothek", "manifest.json")),
                                          titel=self.name, stil=self.stil, text=self.text, lebendig=self.lebendig)
        self.m = self.planer.szenen()
        bef = []
        for e in modell.gueltig(self.m).values():
            if e["herkunft"] == "annahme" and e["pfad"].endswith(".ort"):
                bef.append(_neu("geschichte.annahme", "hinweis", f"{e['pfad']} = {e['wert']}: {e['grund']}", satz=e.get("satz"), quelle="studio/kern/inszenierung.py"))
        return bef, {"szenen": [{"id": sz["id"], "ort": sz["ort"], "bild": [sz["bild0"], sz["bild1"]], "saetze": len(sz["beats"]), "sekunden": round((sz["bild1"] - sz["bild0"] + 1) / FPS, 2)}
                                for sz in self.m["szenen"]], "dauer_s": self.m["planung"]["dauer_s"]}

    def s6(self, k):
        bef = []
        g = modell.gueltig(self.m)
        for rolle, f in self.m["figuren"].items():
            for feld in ("vorlage", "monster"):
                e = g.get(f"figuren.{rolle}.{feld}")
                if e and e["herkunft"] == "annahme":
                    bef.append(_neu("geschichte.annahme", "hinweis", f"Rolle {rolle}: {e['grund']}", figur=rolle, quelle="studio/kern/inszenierung.py"))
            if f["art"] == "monster" and not f.get("fingerabdruck_soll"):
                bef.append(_neu("figur.fingerabdruck", "hinweis", f"Rolle {rolle} ({f.get('monster')}): im Manifest der Bibliothek steht kein Fingerabdruck", figur=rolle))
        return bef, {"figuren": {r: {"art": f["art"], "figur": f.get("monster") or f.get("vorlage"), "outfit": f.get("outfit"), "variante": f.get("variante"), "name_im_text": f.get("name_im_text")}
                                 for r, f in self.m["figuren"].items()}, "szenen": {sz["id"]: sz["figuren"] for sz in self.m["szenen"]}}

    def s7(self, k):
        self.planer.stellprobe()
        bef = []
        for sz in self.m["szenen"]:
            for h in sz.get("planhinweise", []):
                bef.append(_neu("raum.planhinweis", "hinweis", h, szene=sz["id"], quelle="studio/kern/inszenierung.py"))
        g = modell.gueltig(self.m)
        for pfad, e in g.items():
            if ".stellprobe." in pfad and e["herkunft"] == "annahme":
                bef.append(_neu("geschichte.annahme", "hinweis", f"{pfad} = {e['wert']}: {e['grund']}", satz=e.get("satz"), quelle="studio/kern/inszenierung.py"))
        return bef, {"stellprobe": {sz["id"]: sz["stellprobe"] for sz in self.m["szenen"]}}

    def s8(self, k):
        bef = []
        g = modell.gueltig(self.m)
        for pfad, e in g.items():
            if ".bewegungen[" in pfad and pfad.endswith(".art") and e["herkunft"] == "annahme":
                bef.append(_neu("geschichte.annahme", "hinweis", f"{pfad} = {e['wert']}: {e['grund']}", satz=e.get("satz"), quelle="studio/kern/inszenierung.py"))
        arten = {}
        for sz in self.m["szenen"]:
            for x in sz["bewegungen"]:
                arten[x["art"]] = arten.get(x["art"], 0) + 1
        return bef, {"bewegungen": sum(arten.values()), "nach_art": arten, "ausdruecke": sum(len(sz["ausdruecke"]) for sz in self.m["szenen"]),
                     "blicke": sum(len(sz.get("blicke", [])) for sz in self.m["szenen"]), "hinweis": "Bewegungen entstehen zusammen mit der Stellprobe (Schritt 7); hier ausgewertet"}

    def s9(self, k):
        self.planer.kamera()
        es = [e for sz in self.m["szenen"] for e in sz["einstellungen"]]
        zaehle = lambda feld: {w: sum(1 for e in es if e[feld] == w) for w in sorted({e[feld] for e in es})}
        return [], {"einstellungen": len(es), "groessen": zaehle("groesse"), "bewegungen": zaehle("bewegung"), "ziele": {w: sum(1 for e in es if e["ziel"] == w) for w in sorted({e["ziel"] for e in es})},
                    "mittlere_dauer_s": round(sum(e["bild1"] - e["bild0"] + 1 for e in es) / FPS / max(1, len(es)), 2)}

    def s10(self, k):
        self.planer.umgebung()
        return [], {"szenen": {sz["id"]: {"ort": sz["ort"], "licht": sz["licht"].get("stimmung"), "wetter": sz["umgebung"].get("wetter"),
                                          "effekte": [{"art": x["art"], "ereignis": x.get("ereignis")} for x in sz["umgebung"]["effekte"]]} for sz in self.m["szenen"]}}

    def s11(self, k):
        self.planer.ton()
        arten = {}
        for sz in self.m["szenen"]:
            for t in sz["ton"]:
                arten[t["art"]] = arten.get(t["art"], 0) + 1
        return [], {"geplante_toene": arten, "musik_spannung": self.m["musik"]["spannung"], "hinweis": "Schritt-Toene kommen erst im Bau dazu: sie liegen auf den gemessenen Fussaufsaetzen"}

    def s12(self, k):
        bef = modell.pruefe(self.m) + planpruefung3.pruefe(self.m)
        try:
            # die Lueckenpruefung aus Auftrag 13 kennt Bewegung, Ausdruck und Ton je Satz – Umgebungseffekte, Blicke und Rollenstimmen zaehlen hier ebenfalls als Wirkung
            ev_satz = {e["id"]: e["satz"] for e in self.m["verstaendnis"]["ereignisse"]}
            mit_wirkung = {ev_satz.get(x.get("ereignis")) for sz in self.m["szenen"] for x in sz["umgebung"]["effekte"] + sz.get("blicke", [])}
            mit_wirkung |= {s.get("marke") for s in self.zeiten["saetze"] if s.get("rollen")}
            for b in abdeckung.luecken(self.m):
                if b["regel"] == "geschichte.satz_ohne_wirkung" and b["ort"].get("satz") in mit_wirkung:
                    continue
                if b["stufe"] == "hinweis" or b["regel"] in ("geschichte.verneinung", "geschichte.absicht"):
                    bef.append(b)
        except Exception as e:                                               # die Lueckenpruefung darf den Lauf nicht abbrechen
            bef.append(_neu("geschichte.offen", "hinweis", f"Lueckenpruefung nicht moeglich: {type(e).__name__}: {e}", quelle="studio/kern/abdeckung.py"))
        self.m["planung"]["herkunft"] = modell.herkunft_zaehlen(self.m)
        schreibe(self.pfad("modell.json"), self.m)
        return bef, {"entscheidungen": len(self.m["entscheidungen"]), "herkunft": self.m["planung"]["herkunft"], "modell": os.path.relpath(self.pfad("modell.json"), WURZEL)}

    # ------------------------------------------------------------------ 13 Bau, Vermessung, Soll-Ist, Korrektur
    def _baue(self, extra=()):
        cmd = [BLENDER, "-b", "--factory-startup", "-P", os.path.join(WURZEL, "skripte", "31_bauen.py"), "--", self.pfad("modell.json"), self.aus,
               "--korrekturen", self.pfad("korrekturen.json")] + list(extra)
        r = _lauf(cmd)
        if "FERTIG" not in r.stdout:
            raise RuntimeError("31_bauen.py: " + (r.stdout[-900:] + r.stderr[-600:]))
        return r.stdout

    def s13(self, k):
        korrekturen, verlauf, bef = {}, [], []
        schreibe(self.pfad("korrekturen.json"), korrekturen)
        for runde in range(1, self.runden + 2):
            self._baue(["--messen"])
            bau = {sz["id"]: lies(self.pfad("bau", sz["id"] + ".json")) for sz in self.m["szenen"] if os.path.exists(self.pfad("bau", sz["id"] + ".json"))}
            bef = sollist3.vergleiche(self.m, bau)
            fehler = [b for b in bef if b["stufe"] == "fehler"]
            verlauf.append({"runde": runde, "fehler": len(fehler), "hinweise": len(bef) - len(fehler), "regeln": sorted({b["regel"] for b in fehler})})
            if not any(b.get("korrigierbar") for b in fehler) or runde > self.runden:
                break
            if len(verlauf) >= 2 and verlauf[-1]["fehler"] >= verlauf[-2]["fehler"] and runde >= 3:
                verlauf[-1]["abbruch"] = "keine Verbesserung gegenueber der Runde davor"
                break
            korrekturen, aenderungen = sollist3.korrigiere(bef, korrekturen)
            verlauf[-1]["korrekturen"] = aenderungen
            if not any(a["aenderung"] for a in aenderungen):
                break
            schreibe(self.pfad("korrekturen.json"), korrekturen)
        self.m["korrekturen"] = {"bildausschnitt": korrekturen, "verlauf": verlauf}
        schreibe(self.pfad("modell.json"), self.m)
        self.bau = {sz["id"]: lies(self.pfad("bau", sz["id"] + ".json")) for sz in self.m["szenen"]}
        toene = {}
        for d in self.bau.values():
            for t in d["toene"]:
                toene[t["art"]] = toene.get(t["art"], 0) + 1
        return bef, {"runden": verlauf, "korrekturen": korrekturen, "toene_nach_dem_bau": toene, "bauzeit_s": {s: d["bauzeit_s"] for s, d in self.bau.items()},
                     "pruefung": "geometrisch an gemessenen Umrissen (jedes dritte Bild) – kein gerendertes Bild"}

    # ------------------------------------------------------------------ 14 Ton
    def _tonplan(self):
        ton = self.profil["ton"]
        return {"dauer_s": self.m["planung"]["dauer_s"], "tonart": "A", "bett_db_unter_stimme": ton.get("bett_abstand_zur_sprache_db", 9.0), "bassanteil": ton.get("bett_anteil_unter_120hz", 0.68),
                "stereobreite": 0.55, "lufs": ton.get("lufs_integriert", -16.4), "schlussblende_s": 0.7, "spannung": self.m["musik"]["spannung"],
                "erklaerung": "studio/kern/kette.py: Spannungskurve aus dem Inhalt (" + self.m["musik"]["erklaerung"] + ")", "effekt_db": dict(self.ton_korrektur)}

    def _mische(self):
        schreibe(self.pfad("tonplan.json"), self._tonplan())
        r = _lauf([PY, os.path.join(WURZEL, "werkzeuge", "tonmischung.py"), self.aus, "--spuren", self.pfad("spuren")])
        if r.returncode != 0 or not os.path.exists(self.pfad("ton.wav")):
            raise RuntimeError("tonmischung.py: " + (r.stdout[-400:] + r.stderr[-600:]))

    def _lautheit(self, datei):
        return lautheit(datei)

    def _ton_pruefen(self):
        import numpy as np
        import wave
        bef, info = [], {}
        lw = self._lautheit(self.pfad("ton.wav"))
        info["lautheit"] = lw
        soll = self.profil["ton"].get("lufs_integriert", -16.4)

        def spur(name):
            with wave.open(self.pfad("spuren", name + ".wav")) as w:
                x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
                return x.reshape(-1, w.getnchannels()).mean(1), w.getframerate()

        stimme, sr = spur("stimme")
        musik, _ = spur("musik")
        effekte, _ = spur("effekte")
        maske = np.zeros(len(stimme), bool)
        for s in self.zeiten["saetze"]:
            for w in s["woerter"]:
                maske[int(w["start"] * sr): int(w["ende"] * sr)] = True
        n = min(len(stimme), len(musik), len(effekte), len(maske))
        db = lambda x: float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9))
        ab = db(stimme[:n][maske[:n]]) - db((musik[:n] + effekte[:n])[maske[:n]])
        info["sprache_ueber_begleitung_db"] = round(ab, 1)
        bef += ton_urteil(lw, soll, ab)
        # Bild-Ton-Synchronitaet: setzt jeder Effekt an seinem Bild ein?
        name = "film_" + self.name
        r = _lauf([PY, os.path.join(WURZEL, "qa", "tonsync.py"), self.aus, self.pfad("spuren", "effekte.wav"), "--name", name])
        p = os.path.join(WURZEL, "qa", "berichte", name + "_tonsync.json")
        if os.path.exists(p):
            ts = lies(p)
            os.makedirs(self.pfad("qa"), exist_ok=True)
            shutil.copyfile(p, self.pfad("qa", "tonsync.json"))
            info["tonsync"] = {x: ts[x] for x in ("ereignisse", "ok", "schwach", "fehlt", "ueberlagert", "einsatz_median_s", "einsatz_max_s")}
            for z in ts["zeilen"]:
                if z["urteil"] == "FEHLT":
                    bef.append(_neu("ton.sync", "fehler", f"Effekt {z.get('art')} bei {z.get('t_soll')} s (Bild {z.get('bild')}) setzt in der Effektspur nicht ein", von_s=z.get("t_soll"),
                                    messwert={"art": z.get("art"), "anstieg_db": z.get("anstieg_db")}, grenze=">= 3 dB Anstieg", ursache="Effekt zu leise oder unter der Stimme abgesenkt",
                                    korrigierbar=True, quelle="qa/tonsync.py"))
            schwach = [z for z in ts["zeilen"] if z["urteil"] == "schwach"]
            if schwach:
                bef.append(_neu("ton.sync", "hinweis", f"{len(schwach)} Effekte heben sich nur schwach ab (3–6 dB): " + ", ".join(sorted({str(z.get('art')) for z in schwach})),
                                messwert={"anzahl": len(schwach)}, quelle="qa/tonsync.py"))
        else:
            bef.append(_neu("ton.sync", "fehler", "qa/tonsync.py hat keinen Bericht geschrieben: " + (r.stdout + r.stderr)[-300:]))
        # Verstaendlichkeit: dieselbe Spracherkennung hoert die rohe Stimme UND die fertige Mischung. Massgeblich ist, was die Mischung KOSTET –
        # Woerter, die die Erkennung schon in der rohen Stimme nicht versteht (seltene Namen, Aussprache der Stimme), sind kein Fehler der Mischung.
        anteile = {}
        for was, datei in (("mischung", "ton.wav"), ("stimme", "stimme.wav")):
            _lauf([PY, os.path.join(WURZEL, "qa", "verstaendlichkeit.py"), self.aus, "--ton", datei, "--name", f"{name}_{was}"])
            p = os.path.join(WURZEL, "qa", "berichte", f"{name}_{was}_verstaendlichkeit.json")
            if os.path.exists(p):
                anteile[was] = lies(p)
                shutil.copyfile(p, self.pfad("qa", f"verstaendlichkeit_{was}.json"))
        if "mischung" in anteile and "stimme" in anteile:
            vs, roh = anteile["mischung"], anteile["stimme"]
            verlust = max(0, roh["richtig_erkannt"] - vs["richtig_erkannt"]) / max(1, vs["woerter"])
            info["verstaendlichkeit"] = {"woerter": vs["woerter"], "in_der_mischung_erkannt": vs["richtig_erkannt"], "in_der_rohen_stimme_erkannt": roh["richtig_erkannt"],
                                         "anteil_mischung": vs["anteil"], "anteil_stimme": roh["anteil"], "verlust_durch_die_mischung": round(verlust, 3)}
            bef += verstaendlichkeit_urteil(vs, roh)
        else:
            bef.append(_neu("ton.verstaendlichkeit", "fehler", "qa/verstaendlichkeit.py hat keinen Bericht geschrieben", quelle="qa/verstaendlichkeit.py"))
        return bef, info

    def s14(self, k):
        self.ton_korrektur = {}
        verlauf = []
        for runde in (1, 2, 3):
            self._mische()
            bef, info = self._ton_pruefen()
            fehlend = sorted({b["messwert"]["art"] for b in bef if b["regel"] == "ton.sync" and b["stufe"] == "fehler" and b.get("korrigierbar")})
            verlauf.append({"runde": runde, "fehler": sum(b["stufe"] == "fehler" for b in bef), "effekte_ohne_einsatz": fehlend, "effekt_db": dict(self.ton_korrektur)})
            if not fehlend or runde == 3:
                break
            for art in fehlend:                                              # Ursache: Effekt zu leise -> dieser Effekt 4 dB lauter (hoechstens +8 dB)
                self.ton_korrektur[art] = min(8.0, self.ton_korrektur.get(art, 0.0) + 4.0)
        bef.append(_neu("ton.hoerpruefung_fehlt", "hinweis", "kein Mensch hat Stimme, Musik und Geraeusche gehoert – Lautheit, Einsatz und Verstaendlichkeit sind gemessen, der Klang ist ungeprueft"))
        info.update({"runden": verlauf, "tonplan": os.path.relpath(self.pfad("tonplan.json"), WURZEL), "datei": os.path.relpath(self.pfad("ton.wav"), WURZEL)})
        return bef, info

    # ------------------------------------------------------------------ 15 Rendern
    def _render_stand(self):
        return {"bau": stand_des_baus(), "modell": hashlib.sha256(json.dumps([self.m["figuren"], self.m["szenen"]], sort_keys=True).encode()).hexdigest()[:16],
                "korrekturen": lies(self.pfad("korrekturen.json")), "qualitaet": self.qualitaet}

    def _rendere(self, bilder=None):
        """Rendert alle fehlenden Bilder in parallelen Prozessen. bilder: nur diese Bildnummern (vorher geloescht)."""
        letztes = self.m["szenen"][-1]["bild1"]
        ordner = self.pfad("bilder")
        os.makedirs(ordner, exist_ok=True)
        fehlend = [f for f in range(1, letztes + 1) if not os.path.exists(os.path.join(ordner, f"b{f:05d}.png"))]
        if not fehlend:
            return {"gerendert": 0, "sekunden": 0.0}
        t0 = time.time()
        n = max(1, min(self.prozesse, len(fehlend) // 20 or 1))
        grenzen = [fehlend[int(len(fehlend) * i / n)] for i in range(n)] + [fehlend[-1] + 1]
        procs = []
        for i in range(n):
            cmd = [BLENDER, "-b", "--factory-startup", "-P", os.path.join(WURZEL, "skripte", "31_bauen.py"), "--", self.pfad("modell.json"), self.aus, "--korrekturen", self.pfad("korrekturen.json"),
                   "--von", str(grenzen[i]), "--bis", str(grenzen[i + 1] - 1), "--ziel", ordner, "--qualitaet", self.qualitaet]
            procs.append(subprocess.Popen(cmd, stdout=open(self.pfad(f"render_{i}.log"), "w"), stderr=subprocess.STDOUT, cwd=WURZEL))
        codes = [p.wait() for p in procs]
        rest = [f for f in range(1, letztes + 1) if not os.path.exists(os.path.join(ordner, f"b{f:05d}.png"))]
        return {"gerendert": len(fehlend) - len(rest), "noch_fehlend": len(rest), "sekunden": round(time.time() - t0, 1), "prozesse": n, "rueckgaben": codes,
                "sekunden_je_bild": round((time.time() - t0) / max(1, len(fehlend) - len(rest)), 2)}

    def _bildfolge(self):
        name = "film_" + self.name
        r = _lauf([PY, os.path.join(WURZEL, "qa", "bildfolge_pruefen.py"), self.aus, "--bilder", "bilder", "--name", name])
        p = os.path.join(WURZEL, "qa", "berichte", name + "_render.json")
        bef, info = [], {}
        if not os.path.exists(p):
            return [_neu("render.bildfolge", "fehler", "qa/bildfolge_pruefen.py hat keinen Bericht geschrieben: " + (r.stdout + r.stderr)[-300:])], info
        b = lies(p)
        os.makedirs(self.pfad("qa"), exist_ok=True)
        shutil.copyfile(p, self.pfad("qa", "bildfolge.json"))
        info = {"ergebnis": b.get("ergebnis"), "fehler": len(b.get("fehler", [])), "hinweise": len(b.get("hinweise", []))}
        for f in b.get("fehler", [])[:40]:
            bef.append(_neu("render.bildfolge", "fehler", f if isinstance(f, str) else json.dumps(f, ensure_ascii=False), korrigierbar=True, ursache="Bild fehlt oder ist beschaedigt",
                            quelle="qa/bildfolge_pruefen.py"))
        if b.get("hinweise"):
            bef.append(_neu("render.bildfolge", "hinweis", f"{len(b['hinweise'])} Hinweise der Bildfolgepruefung, z. B. {b['hinweise'][0] if isinstance(b['hinweise'][0], str) else json.dumps(b['hinweise'][0], ensure_ascii=False)}",
                            quelle="qa/bildfolge_pruefen.py"))
        return bef, info

    def s15(self, k):
        stand, p_stand = self._render_stand(), self.pfad("bilder", "stand.json")
        verworfen = 0
        if os.path.isdir(self.pfad("bilder")) and (not os.path.exists(p_stand) or lies(p_stand) != stand):
            alt = glob.glob(self.pfad("bilder", "b*.png"))
            verworfen = len(alt)
            for f in alt:
                os.remove(f)
        os.makedirs(self.pfad("bilder"), exist_ok=True)
        schreibe(p_stand, stand)
        info = self._rendere()
        info["verworfene_alte_bilder"] = verworfen
        bef = []
        if info.get("noch_fehlend"):
            bef.append(_neu("render.abbruch", "fehler", f"{info['noch_fehlend']} Bilder fehlen nach dem Rendern (siehe render_*.log)", messwert=info))
            return bef, info
        b2, i2 = self._bildfolge()
        info["bildfolge"] = i2
        return bef + b2, info

    # ------------------------------------------------------------------ 16 Zusammenbau
    def _film_json(self):
        return {"titel": self.m["titel"], "akzent": self.profil["untertitel"]["akzentfarbe"], "dauer_s": self.m["planung"]["dauer_s"], "crf": 18, "schlussblende_s": 0.5,
                "uebergaenge": {sz["id"]: sz["uebergang_rein"] for sz in self.m["szenen"][1:]}, "einblendungen": []}

    def _baue_zusammen(self):
        schreibe(self.pfad("film.json"), self._film_json())
        r = _lauf([PY, os.path.join(WURZEL, "werkzeuge", "zusammenbau.py"), self.aus, "--bilder", "bilder", "--aus", "video.mp4"])
        if r.returncode != 0 or not os.path.exists(self.pfad("video.mp4")):
            raise RuntimeError("zusammenbau.py: " + (r.stdout[-300:] + r.stderr[-700:]))
        return json.loads(r.stdout[r.stdout.index("FILM") + 4:].strip().splitlines()[0]) if "FILM" in r.stdout else {}

    def s16(self, k):
        return [], self._baue_zusammen()

    # ------------------------------------------------------------------ 17 Kontrolle am fertigen Film
    def _kontrolle(self):
        import cv2
        import numpy as np
        bef, info = [], {}
        video = self.pfad("video.mp4")
        r = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_entries", "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_frames,sample_rate,channels",
                            "-of", "json", video], capture_output=True, text=True)
        d = json.loads(r.stdout or "{}")
        bild = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), None)
        ton = next((s for s in d.get("streams", []) if s.get("codec_type") == "audio"), None)
        soll_bilder = self.m["szenen"][-1]["bild1"]
        info["datei"] = {"mb": round(int(d.get("format", {}).get("size", 0)) / 1e6, 2), "sekunden": round(float(d.get("format", {}).get("duration", 0)), 3), "bild": bild, "ton": ton}
        if bild is None:
            return [_neu("film.datei", "fehler", "die Filmdatei hat keine Bildspur oder ist nicht lesbar")], info
        if (bild["width"], bild["height"]) != (1080, 1920):
            bef.append(_neu("film.datei", "fehler", f"Aufloesung {bild['width']}x{bild['height']}, verlangt 1080x1920", grenze="1080x1920"))
        if bild["r_frame_rate"] != "30/1":
            bef.append(_neu("film.datei", "fehler", f"Bildrate {bild['r_frame_rate']}, verlangt 30/1", grenze="30 Bilder/s"))
        if int(bild.get("nb_read_frames", 0)) != soll_bilder:
            bef.append(_neu("film.datei", "fehler", f"der Film hat {bild.get('nb_read_frames')} Bilder, geplant sind {soll_bilder}", grenze=f"{soll_bilder} Bilder"))
        if ton is None:
            bef.append(_neu("film.datei", "fehler", "der Film hat keine Tonspur"))
        elif abs(float(d["format"]["duration"]) - soll_bilder / FPS) > 0.15:
            bef.append(_neu("film.datei", "fehler", f"Laenge {d['format']['duration']} s, geplant {soll_bilder / FPS:.2f} s", grenze="+- 0,15 s"))
        # jedes Bild des fertigen Films lesen: dunkle und eingefrorene Bilder (ausserhalb der Blenden)
        cap = cv2.VideoCapture(video)
        schnitte = [sz["bild0"] for sz in self.m["szenen"][1:]]
        dunkel, gleich, hell, vorher, i = [], [], [], None, 0
        proben = {}
        while True:
            ok, f = cap.read()
            if not ok:
                break
            i += 1
            klein = cv2.resize(f, (135, 240), interpolation=cv2.INTER_AREA)
            h = float(klein.mean())
            hell.append(h)
            nahe_blende = any(abs(i - s) <= 5 for s in schnitte) or i > soll_bilder - 18
            if h < 6.0 and not nahe_blende:
                dunkel.append(i)
            if vorher is not None and float(np.abs(klein.astype(np.int16) - vorher).mean()) < 0.02 and not nahe_blende:
                gleich.append(i)
            vorher = klein.astype(np.int16)
            if (i - 1) % 15 == 0:
                proben[i] = cv2.resize(f, (270, 480), interpolation=cv2.INTER_AREA)
        cap.release()
        info["bilder_gelesen"] = i
        info["helligkeit"] = {"mittel": round(sum(hell) / max(1, len(hell)), 1), "min": round(min(hell), 1) if hell else None, "max": round(max(hell), 1) if hell else None}
        if i != soll_bilder:
            bef.append(_neu("film.datei", "fehler", f"nur {i} von {soll_bilder} Bildern lassen sich aus der Filmdatei lesen (beschaedigt?)"))
        if dunkel:
            bef.append(_neu("render.bildfolge", "fehler", f"{len(dunkel)} schwarze Bilder ausserhalb der Blenden, z. B. Bild {dunkel[:5]}", messwert={"bilder": dunkel[:30]}, korrigierbar=True,
                            ursache="Bild nicht oder leer gerendert"))
        laeufe = []
        for f in gleich:
            if laeufe and f == laeufe[-1][1] + 1:
                laeufe[-1][1] = f
            else:
                laeufe.append([f, f])
        lang = [l for l in laeufe if l[1] - l[0] >= 5]
        if lang:
            bef.append(_neu("render.bildfolge", "hinweis", f"{len(lang)} Stellen, an denen das Bild 6 Bilder oder laenger stillsteht: {lang[:5]}", messwert={"bereiche": lang[:20]}))
        # Szenenuebergaenge: an jedem geplanten Wechsel muss die Abblende messbar sein
        for sz in self.m["szenen"][1:]:
            c = sz["bild0"]
            if sz["uebergang_rein"] == "abblende" and c + 3 < len(hell):
                tief, davor = min(hell[c - 5:c + 4]), max(hell[c - 12:c - 6] or [0])
                if davor > 8 and tief > 0.75 * davor:
                    bef.append(_neu("film.uebergang", "fehler", f"Abblende vor {sz['id']} (Bild {c}) nicht messbar: Helligkeit faellt nur von {davor:.1f} auf {tief:.1f}", szene=sz["id"],
                                    messwert={"davor": round(davor, 1), "tief": round(tief, 1)}, grenze="Abfall auf hoechstens 75 %"))
        # Tonspur der Filmdatei
        lw = self._lautheit(video)
        info["lautheit_film"] = lw
        if lw["lufs"] is None or lw["lufs"] < -30:
            bef.append(_neu("film.datei", "fehler", f"die Tonspur des Films ist stumm oder fast stumm ({lw['lufs']} LUFS)"))
        # Kontaktboegen aus dem FERTIGEN Film (jedes 15. Bild = alle 0,5 s) – fuer die Sichtung
        ordner = self.pfad("kontaktboegen")
        shutil.rmtree(ordner, ignore_errors=True)
        os.makedirs(ordner)
        nummern = sorted(proben)
        boegen = []
        for j in range(0, len(nummern), 24):
            teil = nummern[j:j + 24]
            kacheln = []
            for nr in teil:
                kachel = proben[nr].copy()
                cv2.putText(kachel, f"{nr}  {(nr - 1) / FPS:.1f}s", (6, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
                kacheln.append(kachel)
            while len(kacheln) % 8:
                kacheln.append(np.zeros_like(kacheln[0]))
            ziel = os.path.join(ordner, f"bogen_{len(boegen) + 1:02d}.png")
            cv2.imwrite(ziel, np.vstack([np.hstack(kacheln[z:z + 8]) for z in range(0, len(kacheln), 8)]))
            boegen.append(os.path.relpath(ziel, WURZEL))
        info["kontaktboegen"] = boegen
        return bef, info

    def s17(self, k):
        bef, info = self._kontrolle()
        self.kontrolle = bef
        bef = bef + [_neu("film.menschliche_abnahme_fehlt", "hinweis", "der Film ist technisch geprueft, aber von keinem Menschen angesehen und angehoert – ob Bewegung, Kamera, "
                                                                     "Stimmung und Ton ueberzeugen, kann nur ein Mensch am fertigen Video beurteilen")]
        return bef, info

    # ------------------------------------------------------------------ 18 + 19 Korrektur nach Ursache
    def s18(self, k):
        plan = []
        for b in self.kontrolle:
            if b["stufe"] != "fehler":
                continue
            if b["regel"] == "render.bildfolge" and b.get("korrigierbar"):
                plan.append({"befund": b["text"], "ursache": b.get("ursache") or "Bild nicht oder fehlerhaft gerendert", "modul": "studio/render.py ueber skripte/31_bauen.py",
                             "korrektur": "betroffene Bilder loeschen und neu rendern, Film neu zusammenbauen", "bilder": (b.get("messwert") or {}).get("bilder", [])})
            elif b["regel"] == "film.datei":
                plan.append({"befund": b["text"], "ursache": "Zusammenbau unvollstaendig oder mit falschen Werten", "modul": "werkzeuge/zusammenbau.py",
                             "korrektur": "Film neu zusammenbauen", "bilder": []})
            else:
                plan.append({"befund": b["text"], "ursache": "nicht automatisch zuzuordnen", "modul": None, "korrektur": None, "bilder": []})
        self.korrekturplan = plan
        return [], {"korrekturen": plan, "regel": "hoechstens EINE Korrekturrunde am fertigen Film; was danach bleibt, bleibt als Fehler stehen"}

    def s19(self, k):
        machbar = [p for p in self.korrekturplan if p["korrektur"]]
        if not machbar:
            offen = [p for p in self.korrekturplan if not p["korrektur"]]
            return ([_neu("film.datei", "fehler", f"{len(offen)} Fehler am fertigen Film lassen sich nicht automatisch beheben: " + "; ".join(p["befund"][:80] for p in offen[:3]))] if offen else []), \
                   {"erneut_gerendert": 0, "grund": "keine Korrektur noetig" if not self.korrekturplan else "keine automatische Korrektur moeglich"}
        bilder = sorted({f for p in machbar for f in p["bilder"]})
        for f in bilder:
            ziel = self.pfad("bilder", f"b{f:05d}.png")
            if os.path.exists(ziel):
                os.remove(ziel)
        info = self._rendere() if bilder else {"gerendert": 0}
        info["zusammenbau"] = self._baue_zusammen()
        bef, kontrolle = self._kontrolle()
        info["kontrolle_danach"] = {"fehler": sum(b["stufe"] == "fehler" for b in bef), "hinweise": sum(b["stufe"] == "hinweis" for b in bef)}
        info["erneut_gerendert"] = len(bilder)
        self.kontrolle = bef
        return [b for b in bef if b["stufe"] == "fehler"], info

    # ------------------------------------------------------------------ 20 + 21 Export und Bericht
    def s20(self, k):
        from . import unterlagen
        ziel = self.pfad(f"{self.name}_film.mp4")
        shutil.copyfile(self.pfad("video.mp4"), ziel)
        dateien = unterlagen.schreibe_alle(self.m, self.aus, self.zeiten, getattr(self, "bau", {}), lies(self.pfad("tonplan.json")) if os.path.exists(self.pfad("tonplan.json")) else {})
        self.export = ziel
        return [], {"film": os.path.relpath(ziel, WURZEL), "mb": round(os.path.getsize(ziel) / 1e6, 2), "pruefsumme_sha256_16": protokoll.pruefsumme(ziel),
                    "produktionsmaterial": [os.path.relpath(p, WURZEL) for p in dateien]}

    def s21(self, k):
        return [], {"bericht": os.path.relpath(self.pfad("produktionsbericht.md"), WURZEL), "protokoll": os.path.relpath(self.pfad("protokoll.json"), WURZEL)}

    def starte(self):
        os.makedirs(self.aus, exist_ok=True)
        stand = subprocess.run(["git", "-C", WURZEL, "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
        self.protokoll = protokoll.Protokoll(self.pfad("protokoll.json"), projekt=os.path.relpath(self.projekt, WURZEL), git_stand=stand, steuerung="studio/kern/kette.py (Auftrag 14: 21 Schritte)",
                                             aufruf={"stil": self.stil, "bis_schritt": self.bis, "freigabe": self.freigabe, "qualitaet": self.qualitaet, "prozesse": self.prozesse,
                                                     "verfahren": self.verfahren})
        fn = {i: getattr(self, f"s{i}") for i in range(1, 22)}
        self.befunde, _ = steuerung.fuehre_aus(fn, self.protokoll, bis=self.bis, freigabe_rendern=self.freigabe, tabelle=tabelle(), immer=(21,))
        if self.m is not None:
            self.m["befunde"] = copy.deepcopy(self.befunde)
            schreibe(self.pfad("modell.json"), self.m)
        from . import unterlagen
        with open(self.pfad("produktionsbericht.md"), "w", encoding="utf-8") as f:
            f.write(unterlagen.produktionsbericht(self.protokoll.daten, self.m, self.name))
        return self.protokoll.daten
