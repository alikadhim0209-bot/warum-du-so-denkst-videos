"""Selbstkorrektur des Bildausschnitts (Auftrag 11) – laeuft ohne Blender, damit sie mit kuenstlichen Befunden pruefbar ist.

    from studio.selbstkorrektur import Selbstkorrektur
    sk = Selbstkorrektur(plan)
    for runde in range(1, 6):
        szenen bauen mit sk.korrekturen(), vermessen, Videoanalyse -> funde, vermessungen {szene_id: vermessung}
        r = sk.runde(runde, funde, vermessungen, ziele)          # ziele: {szene_id: {einstellung_nr: [Rig-Namen der Zielfiguren]}}
        if not r["neue_versuche"]:
            break
    sk.korrekturen()   -> die BESTEN gemessenen Ausschnitte (danach einmal bauen und messen: Kontrollrunde)
    sk.bericht()       -> je Einstellung: Stand, Verlauf, was nicht automatisch loesbar ist und warum

Was anders ist als in Auftrag 10 (skripte/12, dort pendelten die Fehler 3 -> 1 -> 3 -> 1):
  1. Nur das Ergebnis zaehlt: Eine Korrektur bleibt nur, wenn ihre Einstellung danach GEMESSEN besser ist (Punktzahl: FEHLER 10,
     Hinweis 1, nur Regeln des Bildausschnitts). Sonst wird sie zurueckgenommen – der beste gemessene Stand bleibt.
  2. Keine neuen Anschnitte: bringt eine Korrektur einen Anschnitt (Kopf, Fuesse, Silhouette) einer Figur, der vorher nicht da war,
     wird sie zurueckgenommen, auch wenn die Punktzahl sinkt.
  3. Eine Aenderung je Einstellung und Runde (der schwerste Befund entscheidet) – keine sich gegenseitig aufhebenden Korrekturen.
  4. Kein Stand wird zweimal versucht (Tabu-Liste); je Befund gibt es eine feste Reihe von Varianten (z. B. erst schieben und weiten,
     dann nur weiten). Sind alle Varianten verbraucht oder an der Grenze: "nicht automatisch loesbar" – gemeldet, nicht verdeckt.
  5. Feste Grenzen je Einstellung: Ausschnitt hoechstens 1,5-mal weiter, hoechstens 35 % der Bildbreite seitlich, 25 % der
     Bildhoehe senkrecht verschoben. Hoechstens 3 Versuche je Einstellung.
  6. Es werden nur Kamerawerte (dx, dz, faktor) erzeugt – nie etwas an Figuren, Kleidung oder Gesichtern.
  7. Nachbarn: Der Kamerasprung in die NAECHSTE Einstellung beginnt am Ausschnitt dieser Einstellung – eine Korrektur kann also die
     naechste Einstellung verschlechtern. Bewertet wird deshalb diese Einstellung plus die naechste; benachbarte Einstellungen werden
     nie in derselben Runde veraendert (sonst waere nicht zu erkennen, welche Aenderung was bewirkt hat).
Bewegungs- und Tonbefunde (rutschen, eintauchen, kontakt_ton ...) werden nur gemeldet.
Auftrag 12: Der Befund "kopfumriss_stehend" (Muetze, Bommel, Hut, Haare, Hoerner einer stehenden Figur angeschnitten – neue Regel in
qa/videoanalyse.py) ist korrigierbar und zaehlt als Anschnitt. Die noetige Verschiebung wird aus dem groessten gemessenen Ueberstand
des Kopfumrisses in der ganzen Einstellung berechnet (bei einem Push-in waechst er bis zum letzten Bild), plus 3 % Luft.
Hinweis zur Regel aus Auftrag 10: Fuer eine angeschnittene Nebenfigur verschob skripte/12 die Kamera ZU ihr hin (sie kam ins Bild),
obwohl der Kommentar "hinausschieben" sagt. Hier gibt es beides als getrennte Varianten mit richtigem Vorzeichen.
"""
import copy

KORRIGIERBAR = ("anschnitt_stehend", "kopfumriss_stehend", "schrift_auge", "kopffreiheit", "schrift_kopf", "fuesse_angeschnitten", "randluft")   # Reihenfolge = Vorrang
RAHMEN_REGELN = set(KORRIGIERBAR) | {"silhouette", "gesicht_verdeckt", "kopfumriss_auftritt"}
ANSCHNITT = {"anschnitt_stehend", "kopfumriss_stehend", "fuesse_angeschnitten", "silhouette"}
UMRISS_LUFT = 0.03          # so viel Luft (Anteil der Bildhoehe bzw. -breite) soll der Kopfumriss nach der Korrektur zum Rand haben
GEWICHT = {"FEHLER": 10, "HINWEIS": 1}
GRENZEN = {"faktor_max": 1.5, "dx_bildbreiten": 0.35, "dz_bildhoehen": 0.25, "versuche": 3}
FPS = 30


def _schluessel(k):
    return (round(k.get("dx", 0.0), 3), round(k.get("dz", 0.0), 3), round(k.get("faktor", 1.0), 3))


class Selbstkorrektur:
    def __init__(self, plan, grenzen=None):
        self.g = dict(GRENZEN, **(grenzen or {}))
        self.einst = {}
        for sp in plan["szenen"]:
            for e in sp["einstellungen"]:
                self.einst[(sp["id"], e["nr"])] = {"szene": sp["id"], "nr": e["nr"], "bild0": e["bild0"], "bild1": e["bild1"], "ziel": e.get("ziel"),
                                                  "stand": {}, "bester": None, "probe": None, "tabu": {_schluessel({})}, "versuche": 0,
                                                  "status": "offen", "grund": "", "verlauf": []}

    # -------------------------------------------------------------- Zuordnung und Bewertung
    def _einstellung(self, fund):
        bild = int(round(fund["von_s"] * FPS)) + 1
        for (sz, _), e in self.einst.items():
            if sz == fund.get("szene") and e["bild0"] <= bild <= e["bild1"]:
                return e
        return None

    def _befunde(self, funde):
        je = {k: [] for k in self.einst}
        for f in funde:
            if f.get("urteil") in (None, "OK") or f.get("regel") not in RAHMEN_REGELN:
                continue
            e = self._einstellung(f)
            if e is not None:
                je[(e["szene"], e["nr"])].append(f)
        return je

    @staticmethod
    def punkte(befunde):
        return sum(GEWICHT.get(f.get("urteil"), 0) for f in befunde)

    @staticmethod
    def _anschnitte(befunde):
        """Welche Figur wo angeschnitten ist. "anschnitt_stehend" (Kopf selbst) und "kopfumriss_stehend" (nur Muetze, Haare ...) sind
        DERSELBE Anschnitt am Kopf: Wird aus einem angeschnittenen Kopf ein nur noch angeschnittener Bommel, ist das kein neuer
        Anschnitt, sondern ein kleinerer (Auftrag 12 – sonst sperrte die Regel "keine neuen Anschnitte" den Weg zur Loesung)."""
        return {(Selbstkorrektur._familie(f["regel"]), f.get("figur")) for f in befunde if f["regel"] in ANSCHNITT}

    @staticmethod
    def _familie(regel):
        return "kopf" if regel in ("anschnitt_stehend", "kopfumriss_stehend") else regel

    @staticmethod
    def _anschnitt_text(befunde, neu):
        """Die neuen Anschnitte mit dem Namen ihrer Regel (fuer den Bericht): z. B. "kopfumriss_stehend B"."""
        return ", ".join(sorted({f"{f['regel']} {f.get('figur')}" for f in befunde if f["regel"] in ANSCHNITT and (Selbstkorrektur._familie(f["regel"]), f.get("figur")) in neu}))

    # -------------------------------------------------------------- Korrektur-Varianten je Befund
    @staticmethod
    def _umriss_bedarf(fund, bilder):
        """Wie weit (Meter auf der Spielebene) der Kopfumriss der Figur im Zeitraum des Befunds hoechstens ueber jede Bildkante ragt."""
        a, e = int(round(fund["von_s"] * FPS)) + 1, int(round(fund.get("bis_s", fund["von_s"]) * FPS))
        bedarf = {"oben": 0.0, "links": 0.0, "rechts": 0.0}
        for b in bilder:
            ku = (b["figuren"].get(fund.get("figur")) or {}).get("kopfumriss")
            if not ku or not (a <= b["bild"] <= max(a, e)):
                continue
            h = b["kamera"][2]
            bedarf["oben"] = max(bedarf["oben"], -ku[1] * h)
            bedarf["links"] = max(bedarf["links"], -ku[0] * h * 1080 / 1920)
            bedarf["rechts"] = max(bedarf["rechts"], (ku[2] - 1.0) * h * 1080 / 1920)
        return bedarf

    @staticmethod
    def _varianten(fund, eintrag, ist_ziel, bilder=()):
        """Moegliche Aenderungen des Ausschnitts fuer einen Befund, in fester Reihenfolge (Meter auf der Spielebene / Faktor)."""
        cx, cz, h = eintrag["kamera"]
        breite = h * 1080 / 1920
        k = (eintrag["figuren"].get(fund.get("figur")) or {}).get("kopf")
        r = fund["regel"]
        if r == "kopfumriss_stehend":                                    # Auftrag 12: Muetze, Bommel, Hut, Haare, Hoerner angeschnitten
            bedarf = Selbstkorrektur._umriss_bedarf(fund, bilder or [eintrag])
            rand = fund.get("rand", [])
            if "oben" in rand and ist_ziel:
                dz = bedarf["oben"] + UMRISS_LUFT * h
                return [("hoeher bis ueber den Kopfumriss", {"dz": dz}), ("hoeher und weiter", {"dz": 0.6 * dz, "faktor": 1.10}), ("nur weiten", {"faktor": 1.18})]
            seite = [s_ for s_ in ("links", "rechts") if s_ in rand]
            if seite and ist_ziel:
                dx = (bedarf["rechts"] + UMRISS_LUFT * breite) if "rechts" in seite else -(bedarf["links"] + UMRISS_LUFT * breite)
                if len(seite) == 2:                                      # an beiden Seiten angeschnitten: nur weiten hilft
                    return [("weiten", {"faktor": 1.15}), ("staerker weiten", {"faktor": 1.30})]
                return [("zum Kopfumriss schieben", {"dx": dx}), ("schieben und weiten", {"dx": 0.6 * dx, "faktor": 1.10}), ("nur weiten", {"faktor": 1.18})]
            if seite:                                                    # Nebenfigur: hinausschieben oder hereinholen
                mitte = (k[0] + k[2]) / 2 if k else (0.0 if "links" in seite else 1.0)
                weg = 0.3 * breite if mitte < 0.5 else -0.3 * breite
                herein = (bedarf["rechts"] + UMRISS_LUFT * breite) if "rechts" in seite else -(bedarf["links"] + UMRISS_LUFT * breite)
                return [("Nebenfigur hereinholen", {"dx": herein}), ("Nebenfigur hinausschieben", {"dx": weg}), ("weiten", {"faktor": 1.15})]
            return [("hoeher und weiter", {"dz": bedarf["oben"] + UMRISS_LUFT * h, "faktor": 1.08}), ("nur weiten", {"faktor": 1.18})]
        if r == "anschnitt_stehend" and "oben" in fund.get("rand", []) and ist_ziel:      # Kopf oben angeschnitten: zuerst hoeher
            dz = max(0.06, -k[1] + 0.06) * h if k else 0.10 * h
            bedarf = Selbstkorrektur._umriss_bedarf(fund, bilder or [eintrag])["oben"]
            if bedarf > 0:                                               # Auftrag 12: gleich bis ueber Muetze und Bommel heben, nicht nur bis ueber den Kopf
                dz = max(dz, bedarf + UMRISS_LUFT * h)
            return [("hoeher", {"dz": dz}), ("hoeher und weiter", {"dz": max(0.08 * h, 0.6 * dz), "faktor": 1.10}),
                    ("nur weiten", {"faktor": 1.18})]
        if r in ("anschnitt_stehend", "randluft") and k:
            mitte = (k[0] + k[2]) / 2
            if not ist_ziel and "oben" not in fund.get("rand", []):
                weg = 0.3 * breite if mitte < 0.5 else -0.3 * breite           # Kamera von der Nebenfigur weg: sie verlaesst das Bild
                return [("Nebenfigur hinausschieben", {"dx": weg}), ("Nebenfigur hereinholen", {"dx": -weg, "faktor": 1.10}), ("weiten", {"faktor": 1.15})]
            return [("zur Figur schieben und weiten", {"dx": (mitte - 0.5) * breite * 0.8, "faktor": 1.12}), ("nur weiten", {"faktor": 1.18}),
                    ("staerker zur Figur schieben", {"dx": (mitte - 0.5) * breite * 1.1})]
        if r == "kopffreiheit":
            return [("hoeher und weiter", {"dz": 0.08 * h, "faktor": 1.08}), ("nur weiten", {"faktor": 1.14})]
        if r in ("schrift_kopf", "schrift_auge") and k:
            unten = k[3]
            return [("Kopf aus dem Schriftband heben", {"dz": -max(0.05, unten - 0.70) * h}), ("tiefer und weiter", {"dz": -0.06 * h, "faktor": 1.08})]
        if r == "fuesse_angeschnitten":
            return [("weiten und senken", {"faktor": 1.10, "dz": -0.05 * h}), ("nur senken", {"dz": -0.08 * h})]
        return []

    def _addiere(self, alt, k):
        return {"dx": round(alt.get("dx", 0.0) + k.get("dx", 0.0), 3), "dz": round(alt.get("dz", 0.0) + k.get("dz", 0.0), 3),
                "faktor": round(alt.get("faktor", 1.0) * k.get("faktor", 1.0), 3)}

    def _in_grenzen(self, k, h):
        breite = h * 1080 / 1920
        return (k["faktor"] <= self.g["faktor_max"] + 1e-9 and abs(k["dx"]) <= self.g["dx_bildbreiten"] * breite + 1e-9
                and abs(k["dz"]) <= self.g["dz_bildhoehen"] * h + 1e-9)

    # -------------------------------------------------------------- eine Runde
    @staticmethod
    def _messung(e, vermessungen):
        """Die Bilder der Vermessung, die zu dieser Einstellung gehoeren – gemessen mit dem Stand, der gerade gebaut war."""
        v = vermessungen.get(e["szene"])
        return [b for b in (v or {}).get("bilder", []) if e["bild0"] <= b["bild"] <= e["bild1"]]

    def _nachbar(self, key):
        n = (key[0], key[1] + 1)
        return n if n in self.einst else None

    def runde(self, nr, funde, vermessungen, ziele):
        """Bewertet die gemessenen Befunde des Stands, der in dieser Runde gebaut war, und schlaegt neue Versuche vor."""
        je = self._befunde(funde)
        out = {"runde": nr, "angenommen": [], "zurueckgenommen": [], "neue_versuche": [], "gesperrt": [], "punkte": sum(self.punkte(b) for b in je.values())}
        # 1. erste Messung festhalten bzw. die Versuche der letzten Runde bewerten (diese Einstellung + die naechste, wegen des Kamerasprungs)
        for key, e in self.einst.items():
            if e["bester"] is None:
                e["bester"] = {"stand": copy.deepcopy(e["stand"]), "punkte": self.punkte(je[key]), "befunde": je[key], "messung": self._messung(e, vermessungen)}
        for key, e in self.einst.items():
            if e["probe"] is None:
                continue
            nb = self._nachbar(key)
            bef = je[key] + (je[nb] if nb else [])
            p = self.punkte(bef)
            neu_an = self._anschnitte(bef) - e["probe"]["anschnitte_vorher"]
            besser = p < e["probe"]["punkte_vorher"] and not neu_an
            e["verlauf"].append({"runde": nr, "versuch": e["probe"]["name"], "stand": copy.deepcopy(e["stand"]), "punkte": p,
                                 "vorher": e["probe"]["punkte_vorher"], "angenommen": besser,
                                 "grund": "" if besser else ("neuer Anschnitt: " + self._anschnitt_text(bef, neu_an) if neu_an else "nicht besser")})
            if besser:
                e["bester"] = {"stand": copy.deepcopy(e["stand"]), "punkte": self.punkte(je[key]), "befunde": je[key], "messung": self._messung(e, vermessungen)}
                if nb:                                                  # der Sprung in die naechste Einstellung hat sich mit veraendert
                    n = self.einst[nb]
                    n["bester"].update(punkte=self.punkte(je[nb]), befunde=je[nb], messung=self._messung(n, vermessungen))
                    if n["status"] in ("geloest", "ohne Befund") and any(f["regel"] in KORRIGIERBAR for f in je[nb]):
                        n["status"] = "offen"                           # neuer Befund durch den Nachbarn: wieder pruefen
                out["angenommen"].append(key)
            else:
                e["stand"] = copy.deepcopy(e["bester"]["stand"])         # zuruecknehmen: der beste gemessene Stand bleibt
                out["zurueckgenommen"].append(key)
            e["probe"] = None
        # 2. neue Versuche – nie zwei benachbarte Einstellungen in derselben Runde
        belegt = set()
        for key, e in self.einst.items():
            if e["status"] != "offen":
                continue
            if (key[0], key[1] - 1) in belegt:
                continue
            offen = [f for f in e["bester"]["befunde"] if f["regel"] in KORRIGIERBAR]
            if not offen:
                e["status"] = "geloest" if e["verlauf"] else "ohne Befund"
                continue
            if e["versuche"] >= self.g["versuche"]:
                e["status"], e["grund"] = "nicht automatisch loesbar", f"{e['versuche']} Versuche ohne Verbesserung bzw. mit neuem Anschnitt"
                continue
            offen.sort(key=lambda f: (-GEWICHT.get(f.get("urteil"), 0), KORRIGIERBAR.index(f["regel"])))
            f = offen[0]
            bilder = e["bester"].get("messung") or []
            bild = int(round(f["von_s"] * FPS)) + 1
            eintrag = min(bilder, key=lambda b: abs(b["bild"] - bild)) if bilder else None
            if eintrag is None:
                e["status"], e["grund"] = "nicht automatisch loesbar", "keine Vermessung"
                continue
            ist_ziel = f.get("figur") in ziele.get(e["szene"], {}).get(e["nr"], [])
            h = eintrag["kamera"][2]
            gewaehlt = None
            for name, k in self._varianten(f, eintrag, ist_ziel, bilder):
                kand = self._addiere(e["bester"]["stand"], k)
                if _schluessel(kand) in e["tabu"]:
                    continue
                if not self._in_grenzen(kand, h):
                    out["gesperrt"].append({"einstellung": key, "variante": name, "stand": kand})
                    e["tabu"].add(_schluessel(kand))
                    continue
                gewaehlt = (name, kand)
                break
            if gewaehlt is None:
                e["status"] = "nicht automatisch loesbar"
                e["grund"] = f"Befund {f['regel']} ({f.get('urteil')}, {f.get('figur')}): alle Varianten versucht oder an der Grenze"
                continue
            e["tabu"].add(_schluessel(gewaehlt[1]))
            e["stand"] = gewaehlt[1]
            nb = self._nachbar(key)
            vorher = e["bester"]["befunde"] + (self.einst[nb]["bester"]["befunde"] if nb else [])
            e["probe"] = {"name": f"{gewaehlt[0]} wegen {f['regel']}", "befund": {k: f.get(k) for k in ("regel", "urteil", "figur", "von_s")},
                          "punkte_vorher": self.punkte(vorher), "anschnitte_vorher": self._anschnitte(vorher)}
            e["versuche"] += 1
            belegt.add(key)
            out["neue_versuche"].append({"einstellung": key, "variante": gewaehlt[0], "befund": f["regel"], "stand": gewaehlt[1]})
        return out

    # -------------------------------------------------------------- Ausgabe
    def korrekturen(self):
        """{szene_id: {einstellung_nr (str): {dx, dz, faktor}}} – nur Kamerawerte."""
        out = {}
        for (sz, nr), e in self.einst.items():
            if e["stand"]:
                out.setdefault(sz, {})[str(nr)] = {k: e["stand"][k] for k in ("dx", "dz", "faktor") if k in e["stand"]}
        return out

    def bestand(self):
        """Wie korrekturen(), aber immer der beste GEMESSENE Stand (fuer die Kontrollrunde)."""
        out = {}
        for (sz, nr), e in self.einst.items():
            st = (e["bester"] or {}).get("stand") or {}
            if st:
                out.setdefault(sz, {})[str(nr)] = {k: st[k] for k in ("dx", "dz", "faktor") if k in st}
        return out

    def bericht(self):
        zeilen = []
        for (sz, nr), e in sorted(self.einst.items()):
            b = e["bester"] or {}
            zeilen.append({"szene": sz, "einstellung": nr, "status": e["status"], "grund": e["grund"], "versuche": e["versuche"],
                           "bester_stand": b.get("stand", {}), "punkte_am_ende": b.get("punkte"),
                           "offene_befunde": [{k: f.get(k) for k in ("regel", "urteil", "figur", "von_s")} for f in b.get("befunde", [])],
                           "verlauf": e["verlauf"]})
        return zeilen
