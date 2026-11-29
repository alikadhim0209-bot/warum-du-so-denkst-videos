"""Produktionssteuerung: die 20 Schritte GESCHICHTE -> VIDEO als Liste mit Abhaengigkeiten und Toren (Auftrag 13, Arbeitspaket 1).
Ohne Blender lauffaehig; Schritte, die Blender brauchen, starten es als eigenen Prozess (skripte/20_steuerung.py).

    SCHRITTE                 die 20 Schritte aus dem Master-Auftrag: Nummer, Name, System (A–I, Q), STAND DES MODULS
                             (vorhanden / teilweise / fehlt) und wovon der Schritt abhaengt
    fuehre_aus(funktionen, protokoll, bis=None, freigabe_rendern=False)
                             laeuft die Schritte der Reihe nach ab. funktionen: {nr: fn(kontext) -> (befunde, info)}.

TORE zwischen den Schritten:
    hart     Faellt ein harter Schritt durch (oder bricht er ab), laufen die Schritte, die von ihm abhaengen, NICHT
             ("nicht ausgefuehrt: Vorgaenger ..."). Hart sind die Schritte, ohne deren Ergebnis nichts Sinnvolles gebaut werden kann.
    weich    Die folgenden Schritte laufen weiter, damit ein Lauf ALLE Befunde sammelt.
    Rendern und Export (nur_fehlerfrei) sind gesperrt, solange irgendein Fehler offen ist – und unabhaengig davon durch die
    Produktionssperre, bis der Nutzer den Film freigibt.
Ein Schritt ohne Funktion ist "nicht vorhanden" (Stand "fehlt") oder "nicht ausgefuehrt" (in dieser Steuerung noch nicht angebunden).
Ein Schritt, der mit einem Programmfehler abbricht, ist "nicht bestanden" und meldet kern.schritt_abgebrochen – er verschwindet nicht.
"""
import traceback

from . import befund

# nr, name, system, stand, braucht, tor, nur_fehlerfrei, hinweis
SCHRITTE = [
    (1, "Geschichte eingeben", "A", "vorhanden", [], "hart", False, "projekt/geschichte.txt"),
    (2, "Geschichte analysieren", "A", "teilweise", [1], "weich", False, "studio/geschichte.py (Wortlisten); Tor: studio/kern/abdeckung.py"),
    (3, "Inhalt und Szenen strukturieren", "A", "teilweise", [2], "hart", False, "Szenen aus Absaetzen und Ortswoertern (studio/geschichte.py)"),
    (4, "Drehbuch erstellen", "B", "teilweise", [3], "hart", False, "drehbuch/1 + studio/drehbuch.pruefe; Zeitplan aus der gemessenen Stimme"),
    (5, "Figuren auswaehlen", "C", "teilweise", [4], "hart", False, "eine Hauptfigur (5 Outfits), 3 Monster; Fingerabdruecke aus dem Manifest"),
    (6, "Figurenpositionen planen", "E", "fehlt", [5], "weich", False, "keine Stellprobe: die Regie setzt feste Plaetze je Schauplatz – hier nur die Pruefung"),
    (7, "Bewegungen planen", "D", "teilweise", [5], "hart", False, "studio/planung.py (Zeiten); Modell film/2"),
    (8, "Kamera planen", "F", "teilweise", [7], "weich", False, "studio/planung.py (Groesse, Ziel, Bewegung nach Stilprofil)"),
    (9, "Umgebung und Licht planen", "G", "teilweise", [7], "weich", False, "Ort -> Schauplatz; keine eigene Lichtplanung"),
    (10, "Audio planen", "H", "teilweise", [7], "weich", False, "Toene aus Wortlisten, Atmo je Ort, Musikkurve (studio/produktion.py)"),
    (11, "Alle Szenen auf Fehler pruefen", "Q", "vorhanden", [7, 8, 9, 10], "weich", False, "studio/kern/modell.pruefe + planpruefung"),
    (12, "Animation erstellen", "D", "teilweise", [11], "weich", False, "studio/regie.py in Blender, Vermessung, Bildanalyse, Soll-Ist, Figurenabstand"),
    (13, "Audio erstellen und synchronisieren", "H", "teilweise", [12], "weich", False, "werkzeuge/tonmischung.py – in der alten Kette vorhanden, hier noch nicht angebunden"),
    (14, "Video rendern", "I", "vorhanden", [12], "hart", True, "studio/render.py – in der alten Kette vorhanden; Produktionssperre"),
    (15, "Video analysieren", "I", "vorhanden", [14], "weich", False, "qa/videometrik.py, audiometrik.py, bildfolge_pruefen.py – alte Kette"),
    (16, "Fehler korrigieren", "Q", "teilweise", [15], "weich", False, "studio/selbstkorrektur.py: nur der Bildausschnitt"),
    (17, "Erneut pruefen", "Q", "teilweise", [16], "weich", False, "Kontrollrunde der alten Kette"),
    (18, "Endabnahme", "Q", "teilweise", [17], "hart", False, "qa/stilvergleich.py; die menschliche Abnahme ist kein Schritt eines Programms"),
    (19, "Export", "I", "vorhanden", [18], "hart", True, "werkzeuge/zusammenbau.py – alte Kette"),
    (20, "Produktionsbericht", "Q", "vorhanden", [], "weich", False, "studio/kern/protokoll.py"),
]
FELDER = ("nr", "name", "system", "stand", "braucht", "tor", "nur_fehlerfrei", "hinweis")


def schritte():
    return [dict(zip(FELDER, s)) for s in SCHRITTE]


def fuehre_aus(funktionen, protokoll, kontext=None, bis=None, freigabe_rendern=False, nicht_angebunden=None, tabelle=None, immer=(20,)):
    """Gibt (alle Befunde, Kontext) zurueck. Das Urteil steht im Protokoll (protokoll.daten["gesamturteil"]).
    tabelle: eine andere Schritt-Tabelle als schritte() – fuer Tests und fuer spaetere Ausbaustufen.
    immer: Schritte, die auch nach `bis` laufen (der Produktionsbericht)."""
    kontext = {} if kontext is None else kontext
    alle, zustand = [], {}
    nicht_angebunden = nicht_angebunden or {}
    tabelle = tabelle or schritte()
    tor = {s["nr"]: s["tor"] for s in tabelle}
    for s in tabelle:
        nr = s["nr"]
        kopf = dict(system=s["system"], stand=s["stand"], modul=s["hinweis"])
        blockiert = [v for v in s["braucht"] if zustand.get(v) in ("nicht bestanden", "nicht ausgefuehrt", "nicht vorhanden", "gesperrt")
                     and (zustand.get(v) != "nicht bestanden" or tor[v] == "hart")]
        fn = funktionen.get(nr)
        if s["nur_fehlerfrei"] and not freigabe_rendern:
            z, grund = "gesperrt", "Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers"
        elif s["nur_fehlerfrei"] and any(b["stufe"] == "fehler" and b["status"] != "behoben" for b in alle):
            z, grund = "gesperrt", f"{sum(b['stufe'] == 'fehler' and b['status'] != 'behoben' for b in alle)} offene Fehler – gerendert wird erst, wenn keiner mehr offen ist"
        elif fn is None:
            z = "nicht vorhanden" if s["stand"] == "fehlt" else "nicht ausgefuehrt"
            grund = nicht_angebunden.get(nr) or ("das Modul gibt es noch nicht" if s["stand"] == "fehlt" else "in dieser Steuerung noch nicht angebunden")
        elif bis is not None and nr > bis and nr not in immer:
            z, grund = "nicht ausgefuehrt", f"dieser Lauf endet nach Schritt {bis}"
        elif blockiert:
            z, grund = "nicht ausgefuehrt", "Vorgaenger nicht bestanden oder nicht gelaufen: Schritt " + ", ".join(str(v) for v in blockiert)
        else:
            z = grund = None
        if z is not None:
            zustand[nr] = z
            protokoll.schritt(nr, s["name"], z, grund=grund, **kopf)
            continue
        try:
            bef, info = fn(kontext)
        except Exception as e:                                        # ein abgebrochener Schritt ist ein Befund, kein stilles Ende
            bef = [befund.neu("kern.schritt_abgebrochen", "fehler", f"Schritt {nr} ({s['name']}) abgebrochen: {type(e).__name__}: {e}", quelle="studio/kern/steuerung.py")]
            info = {"abbruch": traceback.format_exc()[-1500:]}
        for b in bef:
            b["schritt"] = nr
        bef = befund.einordnen(bef, start=len(alle) + 1)
        alle.extend(bef)
        z = befund.urteil(bef)
        if s["stand"] == "fehlt" and z != "nicht bestanden":
            z = "nicht vorhanden"                                     # nur die Pruefung lief; das planende Modul fehlt
        zustand[nr] = z
        protokoll.schritt(nr, s["name"], z, befunde=bef, **kopf, **(info or {}))
    protokoll.daten["befunde"] = alle
    protokoll.daten["zaehlung"] = befund.zaehle(alle)
    protokoll.schreibe()
    return alle, kontext
