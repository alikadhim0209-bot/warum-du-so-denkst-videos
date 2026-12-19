"""regie.py - Handlung -> passende Inszenierung (Vorschlag fuer neue Filme; ohne bpy).

Einfache, nachvollziehbare Regeln - die Regie entscheidet am Bild, ob der Vorschlag taugt.
    from studio.cine import regie
    regie.vorschlag("Zwei Figuren sprechen")
"""
REGELN = [
    (("betritt", "kommt herein", "geht hinein"), "fahrt_in_den_raum", "kamera.seitfahrt/dolly hinter der Figur her"),
    (("sprechen", "sagt", "dialog", "fragt", "antwortet"), "perspektivwechsel",
     "Zweier -> zum Sprecher (kamera.dolly) -> kamera.ueber_schulter -> Reaktion -> Zweier"),
    (("entdeckt", "sieht", "bemerkt"), "blickrichtung", "Gesicht, dann das Gesehene aus derselben Blickrichtung"),
    (("faehrt los", "fliegt", "startet", "landet"), "mitfliegen", "kamera.mitfliegen (seitlich -> hinten)"),
    (("monster", "kreatur", "erscheint"), "enthuellung", "langsame Enthuellung: kamera.seitfahrt hinter Deckung hervor"),
    (("spannung", "befehl", "drohung", "angst"), "push_in", "kamera.dolly langsam heran"),
    (("verfolg", "jagt", "flieht"), "verfolgung", "kamera.mitfliegen mit Wackeln"),
    (("naechsten tag", "monat", "spaeter", "zeitsprung", "jahre"), "zeitsprung", "uebergang schwarz oder Blende"),
    (("trauer", "weint", "tot", "gestorben", "beerdig"), "ruhig_nah", "ruhige Nahaufnahme, sehr langsame Annaeherung"),
    (("ueberrasch", "taucht", "ploetzlich"), "perspektivsprung", "gezielter Schnitt auf neue Perspektive"),
]


def vorschlag(handlung):
    t = handlung.lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue")
    treffer = [(name, wie) for woerter, name, wie in REGELN if any(w in t for w in woerter)]
    return treffer or [("ruhe", "ruhige Einstellung, hoechstens minimales Atmen der Kamera")]
