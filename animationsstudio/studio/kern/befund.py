"""Einheitliches Befundformat, Regelverzeichnis und Urteil (Auftrag 13, Arbeitspaket 1). Ohne Blender lauffaehig.

Bisher meldet jedes Werkzeug in seinem eigenen Format: studio/drehbuch.py {"stufe", "pfad", "text"}, studio/pruefung.py
("fehler"|"warnung", Text) je Pruefung, qa/videoanalyse.py {"regel", "urteil": "FEHLER"|"HINWEIS", "szene", "figur", "von_s" ...},
qa/figurenabstand.py {"paar", "urteil": "FEHLER"|"Hinweis"|"ok"}. Die Kette musste die Formate einzeln kennen, und einige Ergebnisse
(Figurenabstand) flossen gar nicht in ein Urteil ein. Hier gibt es EIN Format:

    {"id": "B0007", "regel": "raum.plaetze", "stufe": "fehler" | "hinweis",
     "system": "E", "schritt": 11, "quelle": "studio/kern/planpruefung.py",
     "ort": {"szene": "sz01", "einstellung": 3, "figur": "krampus", "satz": "s04", "von_s": 7.2, "bis_s": 9.0, "pfad": "..."},
     "text": "...", "messwert": {...}, "grenze": "...", "ursache": "...",
     "korrigierbar": False, "status": "offen"}

REGELN ist das Verzeichnis aller Regeln: Kennung -> (System A-I oder Q, Kriterium der Qualitaetsmatrix, Kurzbeschreibung). Ein Befund
mit unbekannter Regel wird nicht verschluckt, sondern selbst gemeldet (kern.regel_unbekannt): so faellt auf, wenn ein Werkzeug
eine neue Regel einfuehrt, die niemand eingeordnet hat.

    urteil(befunde)  -> "bestanden" | "bestanden mit Hinweisen" | "nicht bestanden"   (berechnet; es gibt keinen anderen Weg)
"""
STUFEN = ("fehler", "hinweis")
STATUS = ("offen", "behoben", "nicht_loesbar")
SYSTEME = {"A": "Geschichte und Drehbuch", "B": "Regie und Drehbuch", "C": "Figuren und Monster", "D": "Animation", "E": "Raum", "F": "Kamera und Film",
           "G": "Umgebung und Licht", "H": "Ton", "I": "Rendern und Export", "Q": "Fundament (Modell, Protokoll, Steuerung)"}

# Kennung: (System, Kriterium der Qualitaetsmatrix, Beschreibung)
REGELN = {
    # ---- Fundament
    "kern.regel_unbekannt": ("Q", "selbstkorrektur", "ein Werkzeug meldet eine Regel, die nicht im Verzeichnis steht"),
    "kern.schritt_abgebrochen": ("Q", "gesamtfilm", "ein Schritt der Pipeline ist mit einem Programmfehler abgebrochen"),
    "modell.format": ("Q", "drehbuch", "Format oder Pflichtfeld des Datenmodells fehlt"),
    "modell.verweis": ("Q", "drehbuch", "Verweis auf eine Figur, einen Satz oder eine Szene, die es nicht gibt"),
    "modell.satz_ohne_beat": ("A", "geschichtenverstaendnis", "ein Satz der Geschichte kommt in keinem Beat vor (Inhalt ginge verloren)"),
    "modell.satz_doppelt": ("A", "geschichtenverstaendnis", "ein Satz der Geschichte steht in mehreren Beats"),
    "modell.bildluecke": ("B", "drehbuch", "Bildbereiche von Szenen, Beats oder Einstellungen haben Luecken oder ueberschneiden sich"),
    "modell.entscheidung_fehlt": ("Q", "drehbuch", "ein entschiedener Wert hat keinen Eintrag im Entscheidungsregister"),
    "modell.stille_aenderung": ("Q", "drehbuch", "ein Wert im Modell weicht von der gueltigen Entscheidung ab – jemand hat ihn ohne Eintrag geaendert"),
    "modell.text_ueberschrieben": ("A", "geschichtenverstaendnis", "eine Entscheidung aus dem Text oder eine Vorgabe wurde durch eine andere ersetzt"),
    # ---- A Geschichte
    "geschichte.eingabe": ("A", "geschichtenverstaendnis", "die Geschichte fehlt oder ist leer"),
    "geschichte.verneinung": ("A", "geschichtenverstaendnis", "Verneinung im Satz, die keine Entscheidung beeinflusst hat (Gefahr: das Gegenteil wird gezeigt)"),
    "geschichte.absicht": ("A", "geschichtenverstaendnis", "Absicht, Versuch oder Moeglichkeit im Satz – die Handlung wird trotzdem als geschehen gezeigt"),
    "geschichte.reihenfolge": ("A", "geschichtenverstaendnis", "Wort, das die zeitliche Reihenfolge umkehren kann (bevor, nachdem, zuvor), nicht ausgewertet"),
    "geschichte.richtung": ("A", "geschichtenverstaendnis", "Richtungsangabe im Satz, die keine Entscheidung ausgeloest hat"),
    "geschichte.raumbezug": ("A", "geschichtenverstaendnis", "raeumliche Beziehung zwischen Figuren (vor ihm, hinter ihr), die keine Entscheidung ausgeloest hat"),
    "geschichte.hauptwort_ungenutzt": ("A", "geschichtenverstaendnis", "Hauptwort ausserhalb einer Ortsangabe, das keine Entscheidung ausgeloest hat"),
    "geschichte.ortsangabe": ("A", "geschichtenverstaendnis", "Ortsangabe (Praeposition + Hauptwort), deren Hauptwort keine Entscheidung ausgeloest hat"),
    "geschichte.zeitangabe": ("A", "geschichtenverstaendnis", "zeitliche oder ursaechliche Angabe, nicht ausgewertet (Reihenfolge des Textes wird angenommen)"),
    "geschichte.inhalt_ungenutzt": ("A", "geschichtenverstaendnis", "Inhaltswort des Satzes, das keine Entscheidung ausgeloest hat"),
    "geschichte.satz_ohne_wirkung": ("A", "geschichtenverstaendnis", "ein Satz hat ausser dem Sprechtext nichts ausgeloest"),
    # ---- Drehbuch (aus studio/drehbuch.py)
    "drehbuch.fehler": ("B", "drehbuch", "studio/drehbuch.pruefe: so nicht baubar"),
    "drehbuch.warnung": ("B", "drehbuch", "studio/drehbuch.pruefe: baubar, aber vermutlich ungewollt"),
    # ---- Plan (vor dem Bau)
    "raum.plaetze": ("E", "raum", "mehr Figuren brauchen einen eigenen Platz, als der Schauplatz bereitstellt"),
    "animation.auftritt_fehlt": ("D", "bewegung", "eine Figur 'erscheint' ohne Auftrittsbewegung (wird nur eingeblendet)"),
    "kamera.umgebungssatz": ("F", "kamera", "der Satz handelt von keiner Figur, die Einstellung zeigt aber eine Figur nah"),
    "kamera.ziel_handelt_nicht": ("F", "kamera", "die Einstellung zielt auf eine Figur, waehrend eine ANDERE Figur handelt"),
    "regie.einstellung_kurz": ("B", "drehbuch", "Einstellung kuerzer als 0,5 s"),
    # ---- Auftrag 14: Plan film/3 (studio/kern/planpruefung3.py)
    "geschichte.verstehen_rueckfall": ("A", "geschichtenverstaendnis", "das Grammatikmodell war nicht verfuegbar – verstanden wurde nur mit Wortlisten (Rueckfall)"),
    "geschichte.offen": ("A", "geschichtenverstaendnis", "das Textverstaendnis konnte etwas nicht deuten (unbekanntes Verb, Fuerwort ohne Bezug)"),
    "geschichte.verneint_inszeniert": ("A", "geschichtenverstaendnis", "ein verneintes oder nur beabsichtigtes Ereignis wird als geschehen gezeigt"),
    "geschichte.ereignis_offen": ("A", "geschichtenverstaendnis", "ein Ereignis des Textes hat im Plan nichts ausgeloest"),
    "geschichte.annahme": ("A", "geschichtenverstaendnis", "der Text laesst etwas offen – die Regie hat zurueckhaltend entschieden (Annahme, im Register gekennzeichnet)"),
    "raum.richtung_gedreht": ("E", "raum", "eine Bewegung geht in eine andere Richtung, als der Text sagt"),
    "raum.durch_ding": ("E", "raum", "eine Figur wechselt die Tiefe an einer Stelle, an der ein Ding steht (ginge durch Wand, Zaun, Mast)"),
    "raum.ausserhalb": ("E", "raum", "ein Weg endet ausserhalb der Spielflaeche, ohne Abgang zu sein"),
    "raum.ueberschneidung": ("E", "raum", "zwei Figuren stehen laut Plan am selben Platz"),
    "raum.verdeckt": ("E", "raum", "zwei Figuren stehen fast genau hintereinander – die hintere ist verdeckt"),
    "raum.planhinweis": ("E", "raum", "Hinweis der Stellprobe (kein Platz fuer einen Weg, Weg gekuerzt, Abstand gehalten)"),
    "bewegung.tempo": ("D", "bewegung", "geplantes Tempo passt nicht zur Gangart"),
    "bewegung.ueberschneidung": ("D", "bewegung", "zwei Bewegungen derselben Figur ueberschneiden sich zeitlich"),
    "kamera.kurz": ("F", "kamera", "Einstellung kuerzer als eine Sekunde"),
    "kamera.ziel_abwesend": ("F", "kamera", "die Einstellung zielt auf eine Figur, die noch nicht aufgetreten ist"),
    "kamera.einfoermig": ("F", "kamera", "drei Einstellungen hintereinander zeigen dasselbe"),
    "ton.geraeusch_fehlt": ("H", "audio", "ein Geraeusch des Textes steht nicht im Tonplan"),
    # ---- Auftrag 14: Soll-Ist film/3 (studio/kern/sollist3.py)
    "bau.szene_fehlt": ("D", "bewegung", "eine Szene des Plans wurde nicht gebaut"),
    "bau.vermessung_fehlt": ("Q", "selbstkorrektur", "eine gebaute Szene wurde nicht vermessen"),
    "bewegung.ziel": ("D", "bewegung", "eine Bewegung endet an einem anderen Ort als geplant"),
    "kamera.ziel_nicht_im_bild": ("F", "kamera", "die Zielfigur ist in der Einstellung ueberwiegend nicht im Bild (gemessene Umrisse)"),
    "kamera.anschnitt": ("F", "kamera", "die Zielfigur ist am Bildrand angeschnitten (Kopf, Hoerner, Haende, Fuesse)"),
    "kamera.handlung_ausserhalb": ("F", "kamera", "eine Bewegung findet ueberwiegend ausserhalb des Bildes statt"),
    "umgebung.nicht_gebaut": ("G", "umgebung", "ein geplanter Umgebungseffekt wurde nicht gebaut"),
    # ---- Auftrag 14: fertiger Film (studio/kern/kette.py)
    "ton.mischung": ("H", "audio", "die Tonmischung ist fehlgeschlagen oder verfehlt Lautheit bzw. Spitzenpegel"),
    "ton.sync": ("H", "synchronisation", "ein Toneffekt setzt nicht an dem Bild ein, an dem die Bewegung geschieht (qa/tonsync.py)"),
    "ton.verstaendlichkeit": ("H", "audio", "die Spracherkennung versteht Woerter der Erzaehlstimme in der fertigen Mischung nicht"),
    "ton.hoerpruefung_fehlt": ("H", "audio", "kein Mensch hat den Ton gehoert – die Messung ersetzt das Hoeren nicht"),
    "render.bildfolge": ("I", "render", "fehlende, schwarze, eingefrorene oder falsch grosse Bilder in der gerenderten Bildfolge"),
    "render.abbruch": ("I", "render", "das Rendern wurde nicht vollstaendig abgeschlossen"),
    "film.datei": ("I", "render", "die Filmdatei fehlt oder hat falsche Aufloesung, Bildrate, Laenge oder keine Tonspur"),
    "film.uebergang": ("B", "gesamtfilm", "ein Szenenuebergang ist nicht so im Film, wie er geplant war (qa/uebergaenge.py)"),
    "film.sichtpruefung": ("Q", "gesamtfilm", "Ergebnis der Sichtung der Kontaktboegen aus dem fertigen Film"),
    "film.menschliche_abnahme_fehlt": ("Q", "gesamtfilm", "der Film ist technisch fertig, aber von keinem Menschen angesehen und freigegeben"),
    # ---- Soll-Ist nach dem Bau
    "bewegung.richtung": ("D", "bewegung", "gebaute Bewegungsrichtung weicht von der entschiedenen ab"),
    "bewegung.weg": ("D", "bewegung", "gebauter Weg ist viel kuerzer als der natuerliche Weg fuer diese Dauer (Bewegung auf der Stelle)"),
    "bewegung.fehlt": ("D", "bewegung", "eine geplante Fortbewegung wurde nicht gebaut"),
    "raum.ineinander": ("E", "raum", "zwei Figuren stehen ineinander (qa/figurenabstand.py: FEHLER)"),
    "raum.beruehrung": ("E", "raum", "zwei Figuren beruehren oder ueberlagern sich (qa/figurenabstand.py: Hinweis)"),
    "kamera.ziel_unsichtbar": ("F", "kamera", "die Zielfigur einer Einstellung ist in dieser Einstellung kaum im Bild"),
    "kamera.handlung_unsichtbar": ("F", "kamera", "eine Handlung findet ausserhalb des Bildes statt"),
    "kamera.bewegung": ("F", "kamera", "gebaute Kamerabewegung weicht von der geplanten ab (Art oder Tempo)"),
    "figur.fehlt": ("C", "figurenkontinuitaet", "eine Rolle der Szene wurde nicht gebaut"),
    "figur.fingerabdruck": ("C", "figurenkontinuitaet", "Aussehen einer Figur weicht vom Fingerabdruck der Bibliothek ab (studio/pruefung.py)"),
    "ton.geplant_fehlt": ("H", "synchronisation", "ein geplanter Ton fehlt im gebauten Tonplan"),
    "ton.schritte_fehlen": ("H", "synchronisation", "eine Fortbewegung mit Bodenkontakt hat keinen Schritt-Ton auf gemessenen Aufsaetzen"),
    # ---- Szenenpruefung in Blender (studio/pruefung.py)
    "szene.fehler": ("C", "figurenkontinuitaet", "studio/pruefung.py meldet einen Fehler der gebauten Szene"),
    "szene.warnung": ("C", "figurenkontinuitaet", "studio/pruefung.py meldet einen Hinweis zur gebauten Szene"),
}
# Regeln von qa/videoanalyse.py (Regelstand a12): System und Kriterium je Regel
_VA = {"anschnitt_stehend": "F", "anschnitt_auftritt": "F", "anschnitt_grossaufnahme": "F", "kopffreiheit": "F", "kopfumriss_stehend": "F", "kopfumriss_auftritt": "F",
       "kopfumriss_grossaufnahme": "F", "randluft": "F", "silhouette": "F", "fuesse_angeschnitten": "F", "gesicht_verdeckt": "F", "schrift_auge": "F", "schrift_kopf": "F",
       "rutschen": "D", "rutschen_ausserhalb": "D", "eintauchen": "D", "eintauchen_ausserhalb": "D", "schweben": "D", "ruck": "D", "tempo": "D", "mimik_starr": "D",
       "kontakt_ton": "H", "kontakt_ton_hinweis": "H", "kontakt_ton_doppelt": "H", "kontakt_ton_fehlt": "H", "kontakt_ton_fehlt_rand": "H"}
_KRIT = {"F": "bildkomposition", "D": "bewegung", "H": "synchronisation"}
for _r, _s in _VA.items():
    REGELN["bild." + _r] = (_s, _KRIT[_s], f"qa/videoanalyse.py, Regel {_r}")


def neu(regel, stufe, text, schritt=None, quelle=None, ort=None, messwert=None, grenze=None, ursache=None, korrigierbar=False):
    if stufe not in STUFEN:
        raise ValueError(f"Stufe '{stufe}' unbekannt")
    system = REGELN[regel][0] if regel in REGELN else "?"
    return {"id": None, "regel": regel, "stufe": stufe, "system": system, "schritt": schritt, "quelle": quelle, "ort": ort or {}, "text": text,
            "messwert": messwert, "grenze": grenze, "ursache": ursache, "korrigierbar": bool(korrigierbar), "status": "offen"}


def einordnen(befunde, start=1):
    """Kennungen vergeben und unbekannte Regeln selbst melden. Gibt die (ergaenzte) Liste zurueck."""
    out = list(befunde)
    for b in [b for b in out if b["regel"] not in REGELN]:
        out.append(neu("kern.regel_unbekannt", "fehler", f"Regel '{b['regel']}' steht nicht im Regelverzeichnis (studio/kern/befund.py)", schritt=b.get("schritt"),
                       quelle="studio/kern/befund.py", ort=b.get("ort")))
    for i, b in enumerate(out):
        b["id"] = f"B{start + i:04d}"
    return out


def urteil(befunde):
    offen = [b for b in befunde if b.get("status", "offen") != "behoben"]
    if any(b["stufe"] == "fehler" for b in offen):
        return "nicht bestanden"
    return "bestanden mit Hinweisen" if offen else "bestanden"


def zaehle(befunde):
    offen = [b for b in befunde if b.get("status", "offen") != "behoben"]
    return {"fehler": sum(b["stufe"] == "fehler" for b in offen), "hinweise": sum(b["stufe"] == "hinweis" for b in offen)}


# ------------------------------------------------------------------ Umsetzer aus den vorhandenen Formaten
def aus_drehbuch(meldungen, schritt=None):
    return [neu("drehbuch." + ("fehler" if m["stufe"] == "fehler" else "warnung"), "fehler" if m["stufe"] == "fehler" else "hinweis", m["text"], schritt=schritt,
                quelle="studio/drehbuch.py", ort={"pfad": m.get("pfad")}) for m in meldungen]


def aus_szenenpruefung(ergebnis, szene, schritt=None):
    """studio/pruefung.pruefe(): je Pruefung Meldungen ("fehler"|"warnung"). Fingerabdruck-Fehler bekommen ihre eigene Regel."""
    out = []
    for p in ergebnis.get("pruefungen", []):
        for m in p["meldungen"]:
            fehler = m["stufe"] == "fehler"
            regel = "figur.fingerabdruck" if fehler and ("Fingerabdruck" in m["text"] or "Aussehen weicht" in m["text"]) else ("szene.fehler" if fehler else "szene.warnung")
            out.append(neu(regel, "fehler" if fehler else "hinweis", f"{p['titel']}: {m['text']}", schritt=schritt, quelle="studio/pruefung.py", ort={"szene": szene}))
    return out


def aus_videoanalyse(va, schritt=None, rolle_von=None):
    """qa/videoanalyse.py: funde mit "regel" und "urteil" (FEHLER|HINWEIS). rolle_von: {Rig-Name: Rolle}."""
    out = []
    korrigierbar = ("anschnitt_stehend", "kopfumriss_stehend", "schrift_auge", "kopffreiheit", "schrift_kopf", "fuesse_angeschnitten", "randluft")
    for f in va.get("funde", []):
        ort = {k: f[k] for k in ("szene", "von_s", "bis_s") if k in f}
        if f.get("figur"):
            ort["figur"] = (rolle_von or {}).get(f["figur"], f["figur"])
        rest = {k: v for k, v in f.items() if k not in ("regel", "urteil", "szene", "figur", "von_s", "bis_s", "art")}
        kurz = ", ".join(f"{k} {v}" for k, v in rest.items() if isinstance(v, (int, float, str)) and not isinstance(v, bool) and k != "grund")
        out.append(neu("bild." + f["regel"], "fehler" if f["urteil"] == "FEHLER" else "hinweis", (f.get("grund") or f["regel"]) + (f" ({kurz})" if kurz else ""),
                       schritt=schritt, quelle=f"qa/videoanalyse.py ({va.get('regelstand', '?')})", ort=ort, messwert=rest, korrigierbar=f["regel"] in korrigierbar))
    return out


def aus_figurenabstand(szene_auswertung, schritt=None, rolle_von=None):
    """qa/figurenabstand.werte_szene(): je Paar "FEHLER" | "Hinweis" | "ok"."""
    out = []
    r = rolle_von or {}
    for p in szene_auswertung.get("paare", []):
        if p["urteil"] == "ok":
            continue
        fehler = p["urteil"] == "FEHLER"
        a, b = (r.get(x, x) for x in p["paar"])
        zeiten = p["ineinander_s"] + p["koepfe_ueberdeckt_s"] if fehler else p["beruehrung_s"]
        out.append(neu("raum.ineinander" if fehler else "raum.beruehrung", "fehler" if fehler else "hinweis",
                       f"{a} und {b}: Abstand der Mitten mindestens {p['abstand_m_min']} m (Koerperkern {p['kern_m']} m), Kaesten ueberdeckt bis {p['deckung_breite_max']:.0%}",
                       schritt=schritt, quelle="qa/figurenabstand.py", ort={"szene": szene_auswertung["szene"], "figur": a, "figur2": b,
                                                                             **({"von_s": zeiten[0][0], "bis_s": zeiten[-1][1]} if zeiten else {})},
                       messwert={k: p[k] for k in ("abstand_m_min", "kern_m", "tiefe_unterschied_m", "deckung_breite_max", "deckung_kopf_max")},
                       grenze="Fehler: Mitten naeher als der Koerperkern oder Koepfe > 20 % ueberdeckt; Hinweis: Kaesten > 10 % ueberdeckt (je > 0,33 s)"))
    return out
