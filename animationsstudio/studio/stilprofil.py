"""Stilbibliothek (Auftrag 10): drei eigenstaendige Stilprofile STYLE_001-003 – jedes Projekt waehlt genau einen.

    from studio import stilprofil
    stilprofil.liste()                        -> [("STYLE_001", "Teke Teke"), ("STYLE_002", "Pocong"), ("STYLE_003", "Hachishakusama")]
    p = stilprofil.lade("STYLE_001")          -> Profil als NEUE Kopie: Aendern im Speicher beruehrt weder die Datei noch andere Stile
    p = stilprofil.fuer_projekt(drehbuch)     -> Profil aus dem Feld "stil" eines Drehbuchs (dict oder Pfad zur JSON-Datei)
    stilprofil.pruefsummen()                  -> {Kennung: sha256 der Datei} – Grundlage des Unabhaengigkeitstests
    stilprofil.vergleichsregeln("STYLE_001")  -> Regeln fuer qa/stilvergleich.py --stil (Einzelwert dieser Referenz)

Unabhaengigkeit: Jeder Stil ist eine eigene Datei (studio/stile/STYLE_00X_<Name>.json), erzeugt aus den Messdaten genau einer
Referenz (werkzeuge/stilprofile_erzeugen.py). Es gibt keinen gemeinsamen Zwischenspeicher – jedes lade() liest die Datei neu.
Das bisherige gemeinsame Profil (stil.lade("folklore_horror")) bleibt unveraendert und wird hiervon nicht beruehrt.
Laeuft ohne Blender (keine bpy-Abhaengigkeit). STUDIO_STILE (Umgebungsvariable) zeigt auf einen anderen Ordner (nur fuer Tests).
"""
import glob
import hashlib
import json
import os

_HIER = os.path.dirname(os.path.abspath(__file__))


def ordner():
    return os.environ.get("STUDIO_STILE") or os.path.join(_HIER, "stile")


def _dateien():
    out = {}
    for pfad in sorted(glob.glob(os.path.join(ordner(), "STYLE_*.json"))):
        kennung = "_".join(os.path.basename(pfad).split("_")[:2])
        out[kennung] = pfad
    return out


def liste():
    return [(k, json.load(open(p, encoding="utf-8"))["name"]) for k, p in _dateien().items()]


def lade(kennung):
    """Liest das Profil frisch aus seiner Datei (keine geteilten Objekte zwischen Aufrufen oder Stilen)."""
    dateien = _dateien()
    if kennung not in dateien:
        raise KeyError(f"Stil '{kennung}' gibt es nicht – vorhanden: {', '.join(dateien) or 'keiner'} (Ordner {ordner()})")
    with open(dateien[kennung], encoding="utf-8") as f:
        p = json.load(f)
    if p.get("kennung") != kennung:
        raise ValueError(f"{dateien[kennung]} traegt die Kennung {p.get('kennung')!r} statt {kennung!r}")
    return p


def fuer_projekt(drehbuch):
    """Stil eines Projekts: Feld "stil" im Drehbuch (dict oder Pfad). Ohne Feld -> Fehler, damit kein Projekt unbemerkt einen Stil erbt."""
    if isinstance(drehbuch, str):
        with open(drehbuch, encoding="utf-8") as f:
            drehbuch = json.load(f)
    kennung = drehbuch.get("stil")
    if not kennung:
        raise ValueError("Drehbuch ohne Feld 'stil' – bitte einen Stil waehlen: " + ", ".join(f"{k} ({n})" for k, n in liste()))
    return lade(kennung)


def pruefsummen():
    return {k: hashlib.sha256(open(p, "rb").read()).hexdigest() for k, p in _dateien().items()}


def vergleichsregeln(kennung, referenzbereiche=None):
    """Regeln fuer den Vergleich mit EINEM Stil: Bereich = Einzelwert dieser Referenz, Toleranz = dieselbe Toleranz wie beim
    gemeinsamen Bereich (max(min_tol, toleranz x Spannweite der drei Referenzen)). Fehlt ein Einzelwert, gilt die gemeinsame Regel."""
    p = lade(kennung)
    referenzbereiche = referenzbereiche or os.path.join(os.path.dirname(_HIER), "qa", "referenzbereiche.json")
    gemeinsam = json.load(open(referenzbereiche, encoding="utf-8"))
    out = {k: v for k, v in gemeinsam.items() if k not in ("video", "ton")}
    out["stil"] = f"{kennung} – {p['name']} ({p['referenz']})"
    out["referenzdauer_s"] = p["schnitt"]["dauer_s"]                 # Zaehlwerte eines Kurzfilms werden auf DIESE Referenz umgerechnet
    for gruppe in ("video", "ton"):
        out[gruppe] = {}
        for key, regel in gemeinsam[gruppe].items():
            wert = p["referenzwerte"][gruppe].get(key)
            lo, hi = regel["ref"]
            tol = max(regel.get("min_tol", 0.0), regel.get("toleranz", 0.0) * (hi - lo))
            if wert is None:
                out[gruppe][key] = dict(regel, was=regel["was"] + " (kein Einzelwert – gemeinsamer Bereich)")
            else:
                out[gruppe][key] = dict(regel, ref=[wert, wert], toleranz=0.0, min_tol=round(tol, 4), was=regel["was"])
    return out
