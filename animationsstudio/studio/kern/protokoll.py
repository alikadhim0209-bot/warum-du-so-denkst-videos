"""Schrittprotokoll und Gesamturteil eines Produktionslaufs (Auftrag 13, Arbeitspaket 1). Ohne Blender lauffaehig.

Die alte Kette schreibt je Schritt status "ok" – auch dann, wenn die Pruefung dieses Schritts durchgefallen ist ("ok" hiess dort:
der Schritt ist gelaufen). Am Ende stand "GESCHICHTE->VIDEO fertig", gleichgueltig, was die Pruefungen gemeldet hatten. Hier hat
jeder Schritt genau einen ZUSTAND aus einer festen Liste, und das Gesamturteil wird daraus BERECHNET:

    bestanden                 gelaufen, keine Befunde
    bestanden mit Hinweisen   gelaufen, nur Hinweise
    nicht bestanden           gelaufen, mindestens ein Fehler – oder mit einem Programmfehler abgebrochen
    nicht ausgefuehrt         nicht gelaufen (Vorgaenger nicht bestanden, ausserhalb dieses Laufs, noch nicht angebunden)
    nicht vorhanden           das Modul fuer diesen Schritt gibt es noch nicht
    gesperrt                  darf nicht laufen (Produktionssperre oder offene Fehler vor dem Rendern)

    gesamturteil(schritte):
        "nicht bestanden"                                    sobald ein Schritt nicht bestanden ist
        "unvollstaendig"                                     sonst, solange ein Schritt nicht ausgefuehrt, nicht vorhanden oder gesperrt ist
        "technisch bestanden – menschliche Abnahme ausstehend"   sonst. "Fertig" oder "freigegeben" kann dieses Protokoll nicht melden:
                                                             Sicht- und Hoerpruefung durch einen Menschen sind ein eigener Schritt.
"""
import hashlib
import json
import os
import time

ZUSTAENDE = ("bestanden", "bestanden mit Hinweisen", "nicht bestanden", "nicht ausgefuehrt", "nicht vorhanden", "gesperrt")
OFFEN = ("nicht ausgefuehrt", "nicht vorhanden", "gesperrt")


def pruefsumme(pfad):
    h = hashlib.sha256()
    with open(pfad, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()[:16]


def gesamturteil(schritte):
    z = [s["zustand"] for s in schritte]
    if "nicht bestanden" in z:
        return "nicht bestanden"
    if any(x in OFFEN for x in z):
        return "unvollstaendig"
    return "technisch bestanden – menschliche Abnahme ausstehend"


class Protokoll:
    def __init__(self, pfad=None, **kopf):
        self.pfad = pfad
        self.daten = {"format": "protokoll/2", "start": time.strftime("%Y-%m-%d %H:%M:%S"), **kopf, "schritte": [], "gesamturteil": None,
                      "menschliche_abnahme": {"sichtpruefung": "ausstehend", "hoerpruefung": "ausstehend"}}
        self._t = time.time()

    def schritt(self, nr, name, zustand, system=None, stand=None, befunde=(), dateien=(), **info):
        if zustand not in ZUSTAENDE:
            raise ValueError(f"Zustand '{zustand}' unbekannt – moeglich: {', '.join(ZUSTAENDE)}")
        jetzt = time.time()
        eintrag = {"nr": nr, "name": name, "system": system, "stand_des_moduls": stand, "zustand": zustand, "sekunden": round(jetzt - self._t, 1),
                   "fehler": sum(b["stufe"] == "fehler" for b in befunde), "hinweise": sum(b["stufe"] == "hinweis" for b in befunde),
                   "befunde": [b["id"] for b in befunde],
                   "dateien": {os.path.basename(p): pruefsumme(p) for p in dateien if os.path.isfile(p)}, **info}
        self._t = jetzt
        self.daten["schritte"].append(eintrag)
        self.daten["gesamturteil"] = gesamturteil(self.daten["schritte"])
        self.schreibe()
        return eintrag

    def schreibe(self):
        if self.pfad:
            with open(self.pfad, "w", encoding="utf-8") as f:
                json.dump(self.daten, f, indent=1, ensure_ascii=False)
