"""Ein Produktionslauf ueber die Steuerung (Auftrag 13, Arbeitspaket 1): verbindet die VORHANDENEN Module mit den Schritten 1–12
und 20. Ohne Blender lauffaehig bis Schritt 11; Schritt 12 startet Blender als eigenen Prozess (skripte/21_bauen_und_messen.py).

    from studio.kern.lauf import Lauf
    lauf = Lauf("projekte/test_a_rennen", runden=5, bis=12)
    lauf.starte()        ->  projekte/test_a_rennen/ausgabe/kern/{modell.json, protokoll.json, produktionsbericht.md, ...}

Nichts im Projektordner ausserhalb von ausgabe/kern/ wird angefasst: kein drehbuch.json, keine Ausgabe der alten Kette. Eine
vorhandene Stimme der alten Kette (ausgabe/produktion/) wird nur GELESEN, wenn ihr Sprechtext genau passt.
Gerendert wird hier nie. Die Schritte 13–19 kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); sie erscheinen im
Protokoll als "nicht ausgefuehrt" bzw. "gesperrt" – nicht als bestanden.
"""
import copy
import json
import os
import subprocess
import sys
import time

from . import abdeckung, altformat, befund, modell, planpruefung, protokoll, sollist, steuerung
from .. import drehbuch as db
from .. import geschichte, planung, produktion, stilprofil
from ..selbstkorrektur import Selbstkorrektur

WURZEL = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BLENDER = os.environ.get("BLENDER", "/opt/blender/blender")
PY = sys.executable
sys.path.insert(0, os.path.join(WURZEL, "qa"))
sys.path.insert(0, os.path.join(WURZEL, "werkzeuge"))


def lies(pfad):
    with open(pfad, encoding="utf-8") as f:
        return json.load(f)


def schreibe(pfad, daten):
    with open(pfad, "w", encoding="utf-8") as f:
        json.dump(daten, f, indent=1, ensure_ascii=False)


class Lauf:
    def __init__(self, projekt, stil="STYLE_002", runden=5, bis=12, lebendig=None, aus=None):
        self.projekt = os.path.abspath(projekt)
        self.name = os.path.basename(os.path.normpath(self.projekt))
        self.aus = aus or os.path.join(self.projekt, "ausgabe", "kern")
        self.stil, self.runden, self.bis, self.lebendig = stil, runden, bis, lebendig
        self.katalog = db.katalog()
        self.manifest = lies(os.path.join(WURZEL, "bibliothek", "manifest.json"))
        self.m = None

    # ------------------------------------------------------------------ Schritte
    def s1_eingeben(self, k):
        pfad = os.path.join(self.projekt, "geschichte.txt")
        if not os.path.isfile(pfad) or not open(pfad, encoding="utf-8").read().strip():
            return [befund.neu("geschichte.eingabe", "fehler", f"keine Geschichte: {os.path.relpath(pfad, WURZEL)} fehlt oder ist leer", quelle="studio/kern/lauf.py")], {}
        k["text"] = open(pfad, encoding="utf-8").read()
        k["saetze"] = geschichte.saetze(k["text"])
        return [], {"saetze": len(k["saetze"]), "woerter": len(k["text"].split()), "dateien": [pfad]}

    def s2_analysieren(self, k):
        pfad = os.path.join(self.projekt, "drehbuch.json")
        if os.path.isfile(pfad):
            k["d"], quelle = db.lade(pfad), "vorhandenes drehbuch.json des Projekts (nicht ueberschrieben)"
        else:
            k["d"] = geschichte.drehbuch_aus_text(k["text"], stil=self.stil, titel=self.name)
            quelle = "studio/geschichte.drehbuch_aus_text()"
            pfad = os.path.join(self.aus, "drehbuch.json")
            schreibe(pfad, k["d"])
        k["profil"] = stilprofil.lade(k["d"].get("stil") or self.stil)
        if any(x["stufe"] == "fehler" for x in db.pruefe(k["d"], self.katalog)):
            return [], {"quelle": quelle, "hinweis": "Drehbuch nicht baubar – die Lueckenpruefung entfaellt, siehe Schritt 4"}
        k["m0"] = altformat.aus_alt(k["d"], planung.plane(k["d"], k["profil"]), text=k["text"], katalog=self.katalog, manifest=self.manifest, saetze=k["saetze"])
        k["m0"]["verstaendnis"]["belege"] = abdeckung.belege_schluesselwoerter(k["m0"])
        bef = abdeckung.luecken(k["m0"])
        a = k["m0"]["verstaendnis"]["abdeckung"]
        return bef, {"quelle": quelle, "verfahren": k["m0"]["verstaendnis"]["verfahren"], "inhaltswoerter": a["inhaltswoerter"], "mit_wirkung": a["mit_wirkung"],
                     "anteil_mit_wirkung": a["anteil_mit_wirkung"], "herkunft_der_entscheidungen": modell.herkunft_zaehlen(k["m0"]), "dateien": [pfad]}

    def s3_strukturieren(self, k):
        d = k["d"]
        beats = [b["text"] for sz in d["szenen"] for b in sz["beats"]]
        bef = [befund.neu("modell.satz_ohne_beat", "fehler", f"Satz der Geschichte fehlt im Drehbuch: „{s}“", quelle="studio/kern/lauf.py")
               for _, s in k["saetze"] if s not in beats]
        bef += [befund.neu("modell.satz_doppelt", "fehler", f"Satz steht mehrfach im Drehbuch: „{s}“", quelle="studio/kern/lauf.py")
                for s in sorted(set(beats)) if beats.count(s) > 1 and [x for _, x in k["saetze"]].count(s) < beats.count(s)]
        g = modell.gueltig(k["m0"]) if "m0" in k else {}
        return bef, {"szenen": [{"id": sz["id"], "ort": sz.get("ort"), "saetze": len(sz["beats"]),
                                 "ort_herkunft": (g.get(f"szenen[{sz['id']}].ort") or {}).get("herkunft")} for sz in d["szenen"]]}

    def _stimme(self, k):
        st = produktion.sprechtext(k["d"], k["profil"])
        for ordner in (os.path.join(self.aus, "stimme"), os.path.join(self.projekt, "ausgabe", "produktion")):
            p = [os.path.join(ordner, n) for n in ("sprechtext.json", "sprechzeiten.json", "stimme.wav")]
            if all(os.path.isfile(x) for x in p) and lies(p[0]) == st:
                return lies(p[1]), ordner, "vorhandene Stimme benutzt (Sprechtext unveraendert)"
        ordner = os.path.join(self.aus, "stimme")
        os.makedirs(ordner, exist_ok=True)
        schreibe(os.path.join(ordner, "sprechtext.json"), st)
        r = subprocess.run([PY, os.path.join(WURZEL, "werkzeuge", "stimme_piper.py"), os.path.join(ordner, "sprechtext.json")], capture_output=True, text=True)
        if r.returncode != 0:
            raise RuntimeError("stimme_piper.py: " + r.stderr.strip()[-400:])
        return lies(os.path.join(ordner, "sprechzeiten.json")), ordner, "Stimme neu erzeugt (werkzeuge/stimme_piper.py)"

    def s4_drehbuch(self, k):
        bef = befund.aus_drehbuch(db.pruefe(k["d"], self.katalog))
        if any(b["stufe"] == "fehler" for b in bef):
            return bef, {}
        k["zeiten"], k["stimme_ordner"], wie = self._stimme(k)
        k["d_t"] = produktion.zeitplan(k["d"], k["zeiten"])
        return bef, {"zeitplan": "aus der gemessenen Stimme", "stimme": wie, "dauer_s": k["zeiten"]["dauer_s"], "woerter_pro_min": k["zeiten"].get("woerter_pro_min"),
                     "hinweis": "die Stimme entsteht schon hier, weil ihre Satzlaengen den Zeitplan bestimmen; angehoert hat sie niemand"}

    def s5_figuren(self, k):
        man = self.manifest.get("monster", {})
        rollen = {}
        for rolle, f in k["d"]["figuren"].items():
            if "monster" in f:
                e = man.get(f["monster"], {})
                rollen[rolle] = {"monster": f["monster"], "variante": f.get("variante"),
                                 "fingerabdruck_soll": e.get("varianten", {}).get(f.get("variante")) if f.get("variante") else e.get("fingerabdruck")}
            else:
                rollen[rolle] = {"vorlage": f.get("vorlage"), "outfit": f.get("outfit"), "name_im_text": f.get("name_im_text")}
        return [], {"rollen": rollen, "je_szene": {sz["id"]: sz["figuren"] for sz in k["d"]["szenen"]},
                    "hinweis": "Auswahl aus dem Drehbuch; ob das Aussehen stimmt, prueft Schritt 12 am gebauten Rig (Fingerabdruck)"}

    def s6_positionen(self, k):
        bef = [b for b in planpruefung.pruefe(k["m0"], self.katalog) if b["regel"].startswith("raum.")]
        return bef, {"plaetze_je_ort": {sz["ort"]: {x: self.katalog["orte"].get(sz["ort"], {}).get(x) for x in ("figur_x", "monster_x")} for sz in k["m0"]["szenen"]},
                     "hinweis": "es gibt keine Stellprobe; geprueft wird nur, ob die festen Plaetze des Schauplatzes reichen"}

    def s7_bewegungen(self, k):
        plan = planung.plane(k["d_t"], k["profil"])
        stufen = produktion.lebendig_je_szene(k["d_t"], self.lebendig or "voll", self.lebendig is not None)
        for sp in plan["szenen"]:
            sp["lebendig"], sp["lebendig_quelle"] = stufen[sp["id"]]["lebendig"], stufen[sp["id"]]["quelle"]
        k["plan"] = plan
        m = altformat.aus_alt(k["d_t"], plan, text=k["text"], katalog=self.katalog, manifest=self.manifest, saetze=k["saetze"])
        m["verstaendnis"]["belege"] = k["m0"]["verstaendnis"]["belege"]
        m["verstaendnis"]["abdeckung"] = k["m0"]["verstaendnis"]["abdeckung"]
        self.m = k["m"] = m
        d2, p2 = altformat.zu_alt(m)
        if d2 != k["d_t"] or p2 != plan:
            raise RuntimeError("Adapter nicht verlustfrei: zu_alt(aus_alt(...)) weicht ab")
        return modell.pruefe(m), {"bewegungen": {sz["id"]: [f"{b['figur']}:{b.get('name') or b['art']}@{b['bild0']}" for b in sz["bewegungen"]] for sz in m["szenen"]},
                                 "dauer_s": plan["kennzahlen"]["dauer_s"], "entscheidungen": len(m["entscheidungen"]), "herkunft": modell.herkunft_zaehlen(m),
                                 "adapter_verlustfrei": True}

    def s8_kamera(self, k):
        k["planbefunde"] = planpruefung.pruefe(k["m"], self.katalog)
        kz = k["plan"]["kennzahlen"]
        return [b for b in k["planbefunde"] if b["regel"].startswith("kamera.")], {
            "einstellungen": {sz["id"]: [f"E{e['nr']} {e['groesse']}/{e['ziel']}/{e['bewegung']} ({e['grund']})" for e in sz["einstellungen"]] for sz in k["m"]["szenen"]},
            "kamera_ist": kz["anteile_ist"], "kamera_stil": kz["anteile_soll"]}

    def s9_umgebung(self, k):
        return [], {"je_szene": {sz["id"]: dict(sz["umgebung"], ort=sz["ort"]) for sz in k["m"]["szenen"]},
                    "hinweis": "Licht und Eigenbewegung kommen fest aus dem Schauplatz; eine eigene Licht- und Wetterplanung gibt es nicht"}

    def s10_audio(self, k):
        k["tonplan"] = produktion.tonplan(k["plan"], k["profil"], k["zeiten"]["dauer_s"])
        return [], {"geplante_toene": {sz["id"]: [f"{t['art']}@{t['bild']}" for t in sz["ton"]] for sz in k["m"]["szenen"]},
                    "atmo": {sz["id"]: produktion.ATMO.get(sz["ort"]) for sz in k["m"]["szenen"]}, "musik_spannung": k["tonplan"]["spannung"],
                    "hinweis": "Schritt-Toene legt erst die Regie auf die gemessenen Fussaufsaetze (Schritt 12)"}

    def s11_pruefen(self, k):
        return [b for b in k["planbefunde"] if not b["regel"].startswith(("kamera.", "raum."))], {"geprueft": "Auftritte, Einstellungsdauern; Struktur des Modells siehe Schritt 7"}

    # ---- Schritt 12
    def _baue(self, korrekturen, name):
        ordner = os.path.join(self.aus, "bau")
        kp = os.path.join(self.aus, "korrekturen.json")
        schreibe(kp, korrekturen)
        r = subprocess.run([BLENDER, "-b", "--factory-startup", "-P", os.path.join(WURZEL, "skripte", "21_bauen_und_messen.py"), "--",
                            os.path.join(self.aus, "modell.json"), "--aus", ordner, "--korrekturen", kp], capture_output=True, text=True, cwd=WURZEL)
        if "BAU fertig" not in r.stdout:
            raise RuntimeError("Bau in Blender fehlgeschlagen: " + (r.stderr.strip() or r.stdout.strip())[-800:])
        bau = lies(os.path.join(ordner, "bau.json"))
        verm = {sid: lies(os.path.join(ordner, "vermessung", f"{sid}.json")) for sid in bau}
        va_pfad = os.path.join(self.aus, f"videoanalyse_{name}.json")
        subprocess.run([PY, os.path.join(WURZEL, "qa", "videoanalyse.py"), os.path.join(ordner, "vermessung"), os.path.join(self.aus, "untertitel.ass"),
                        "--aus", va_pfad, "--ton", os.path.join(ordner, "szenen")], capture_output=True, text=True)
        return bau, verm, lies(va_pfad)

    def s12_animation(self, k):
        import figurenabstand
        import zusammenbau as zb
        m, plan = k["m"], k["plan"]
        schreibe(os.path.join(self.aus, "modell.json"), m)
        film = produktion.film(k["d_t"], plan, k["profil"], k["zeiten"]["dauer_s"])
        zb.schreibe_ass(os.path.join(self.aus, "untertitel.ass"), k["zeiten"], film)
        sk = Selbstkorrektur(plan)
        runden = []
        for r in range(1, self.runden + 1):
            bau, verm, va = self._baue(sk.korrekturen(), f"runde{r}")
            ziele = {sp["id"]: {e["nr"]: (list(bau[sp["id"]]["rigs"].values()) if e["ziel"] == "beide" else [bau[sp["id"]]["rigs"].get(e["ziel"])])
                                for e in sp["einstellungen"]} for sp in plan["szenen"]}
            res = sk.runde(r, va["funde"], verm, ziele)
            runden.append({"runde": r, "bildanalyse": va["urteil"], "fehler": va["fehler"], "hinweise": va["hinweise"], "neue_versuche": len(res["neue_versuche"]),
                           "angenommen": len(res["angenommen"]), "zurueckgenommen": len(res["zurueckgenommen"])})
            if not res["neue_versuche"]:
                break
        bau, verm, va = self._baue(sk.bestand(), "kontrolle")
        k["bau"], k["vermessung"], k["bildanalyse"] = bau, verm, va
        rolle_von = {rig: rolle for info in bau.values() for rolle, rig in info["rigs"].items()}
        bef = befund.aus_videoanalyse(va, rolle_von=rolle_von)
        bef += sollist.pruefe(m, bau, verm, abstand=figurenabstand.werte_szene)
        m["korrekturen"] = {}
        for sid, kor in sk.bestand().items():                          # Korrekturen der Selbstkorrektur gehoeren ins Register
            for nr, wert in kor.items():
                m["korrekturen"].setdefault(sid, {})[str(nr)] = wert
                modell.entscheide(m, "selbstkorrektur", f"korrekturen.{sid}.{nr}", wert, "korrektur",
                                  f"Bildausschnitt der Einstellung {nr} nach gemessenem Befund verschoben/geweitet (studio/selbstkorrektur.py)")
        schreibe(os.path.join(self.aus, "modell.json"), m)
        return bef, {"optionen_regie": "OPTIONEN_A11 (wie die alte Kette; der Standard OPTIONEN_A10 ist unveraendert)", "runden": runden, "bildanalyse_kontrolle": va["urteil"],
                     "bildanalyse_fehler": va["fehler"], "bildanalyse_hinweise": va["hinweise"], "regelstand": va.get("regelstand"),
                     "selbstkorrektur": {f"{sid}/E{nr}": w for sid, kor in sk.bestand().items() for nr, w in kor.items()},
                     "szenenpruefung": {sid: info["szenenpruefung"]["ergebnis"] for sid, info in bau.items()}, "gerendert": "nichts",
                     "dateien": [os.path.join(self.aus, "modell.json"), os.path.join(self.aus, "videoanalyse_kontrolle.json")]}

    def s20_bericht(self, k):
        return [], {"dateien_im_ordner": os.path.relpath(self.aus, WURZEL)}

    # ------------------------------------------------------------------ Lauf
    def starte(self):
        os.makedirs(self.aus, exist_ok=True)
        stand = subprocess.run(["git", "-C", WURZEL, "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
        self.protokoll = protokoll.Protokoll(os.path.join(self.aus, "protokoll.json"), projekt=os.path.relpath(self.projekt, WURZEL), git_stand=stand,
                                             steuerung="studio/kern (Auftrag 13, Arbeitspaket 1 – Entwicklungsbereich)",
                                             aufruf={"stil": self.stil, "runden": self.runden, "bis_schritt": self.bis, "lebendig": self.lebendig})
        fn = {1: self.s1_eingeben, 2: self.s2_analysieren, 3: self.s3_strukturieren, 4: self.s4_drehbuch, 5: self.s5_figuren, 6: self.s6_positionen,
              7: self.s7_bewegungen, 8: self.s8_kamera, 9: self.s9_umgebung, 10: self.s10_audio, 11: self.s11_pruefen, 12: self.s12_animation, 20: self.s20_bericht}
        grund = "kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6"
        self.befunde, self.kontext = steuerung.fuehre_aus(fn, self.protokoll, bis=self.bis, nicht_angebunden={n: grund for n in (13, 15, 16, 17, 18)})
        if self.m is not None:
            self.m["befunde"] = copy.deepcopy(self.befunde)
            schreibe(os.path.join(self.aus, "modell.json"), self.m)
        from . import bericht
        with open(os.path.join(self.aus, "produktionsbericht.md"), "w", encoding="utf-8") as f:
            f.write(bericht.markdown(self.protokoll.daten, self.m, self.name))
        return self.protokoll.daten
