"""Lexikon des Geschichtenverstaendnisses (Auftrag 14). Reines Python.

Das Lexikon sagt, was ein Wort BEDEUTET – nicht, was im Film geschieht. Welche Figur etwas tut, wohin, wann und ob ueberhaupt
(Verneinung, Absicht), bestimmt die Grammatikanalyse in studio/kern/verstehen.py. Eintraege sind nach Grundform (Lemma) abgelegt;
STAEMME faengt Formen ab, die das Grammatikmodell nicht auf die Grundform bringt.

    VERBEN[lemma] = (typ, art)      typ: bewegung | auftritt | abgang | haltung | geste | gefuehl | wahrnehmung | angriff | sprechen |
                                         geraeusch | umgebung | zustand
"""

# ---------------------------------------------------------------- Verben
VERBEN = {
    # Fortbewegung
    "gehen": ("bewegung", "gehen"), "laufen": ("bewegung", "gehen"), "spazieren": ("bewegung", "gehen"), "wandern": ("bewegung", "gehen"),
    "schreiten": ("bewegung", "gehen"), "schlendern": ("bewegung", "gehen"), "marschieren": ("bewegung", "gehen"), "tappen": ("bewegung", "gehen"),
    "eilen": ("bewegung", "schnell_gehen"), "hasten": ("bewegung", "schnell_gehen"), "hetzen": ("bewegung", "rennen"),
    "rennen": ("bewegung", "rennen"), "fliehen": ("bewegung", "rennen"), "flüchten": ("bewegung", "rennen"), "stürmen": ("bewegung", "rennen"),
    "sprinten": ("bewegung", "rennen"), "rasen": ("bewegung", "rennen"), "davonlaufen": ("bewegung", "rennen"), "weglaufen": ("bewegung", "rennen"),
    "schleichen": ("bewegung", "schleichen"), "huschen": ("bewegung", "schleichen"), "pirschen": ("bewegung", "schleichen"), "tasten": ("bewegung", "schleichen"),
    "stampfen": ("bewegung", "stampfen"), "stapfen": ("bewegung", "stampfen"), "trampeln": ("bewegung", "stampfen"), "poltern": ("bewegung", "stampfen"),
    "humpeln": ("bewegung", "gehen"), "taumeln": ("bewegung", "gehen"), "wanken": ("bewegung", "gehen"), "torkeln": ("bewegung", "gehen"),
    "kriechen": ("bewegung", "schleichen"), "fliegen": ("bewegung", "fliegen"), "flattern": ("bewegung", "fliegen"), "schweben": ("bewegung", "schweben"),
    "gleiten": ("bewegung", "schweben"), "hüpfen": ("bewegung", "huepfen"), "hopsen": ("bewegung", "huepfen"), "trippeln": ("bewegung", "huepfen"),
    "kommen": ("bewegung", "kommen"), "nähern": ("bewegung", "naehern"), "nahen": ("bewegung", "naehern"), "treten": ("bewegung", "treten"),
    "folgen": ("bewegung", "folgen"), "verfolgen": ("bewegung", "folgen"), "jagen": ("bewegung", "folgen"), "nachlaufen": ("bewegung", "folgen"),
    "nachsetzen": ("bewegung", "folgen"), "hinterherlaufen": ("bewegung", "folgen"),
    "weichen": ("bewegung", "zurueck"), "zurückweichen": ("bewegung", "zurueck"), "zurücktreten": ("bewegung", "zurueck"),
    "ausweichen": ("bewegung", "ausweichen"), "vorbeilaufen": ("bewegung", "vorbei"), "vorbeigehen": ("bewegung", "vorbei"), "vorbeikommen": ("bewegung", "vorbei"),
    "erreichen": ("bewegung", "gehen"), "ankommen": ("bewegung", "gehen"), "heimgehen": ("bewegung", "gehen"), "umkehren": ("haltung", "drehen"),
    "überqueren": ("bewegung", "gehen"), "betreten": ("bewegung", "gehen"), "verlassen": ("abgang", "gehen"),
    # Auftritt und Abgang
    "erscheinen": ("auftritt", "erscheinen"), "auftauchen": ("auftritt", "erscheinen"), "hervortreten": ("auftritt", "hervor"),
    "hervorkommen": ("auftritt", "hervor"), "herauskommen": ("auftritt", "hervor"), "verschwinden": ("abgang", "verschwinden"),
    "entkommen": ("abgang", "rennen"), "lösen": ("auftritt", "erscheinen"),
    # Haltung, Koerper
    "stehen": ("haltung", "stehen"), "bleiben": ("haltung", "bleiben"), "stehenbleiben": ("haltung", "anhalten"), "anhalten": ("haltung", "anhalten"),
    "halten": ("haltung", "anhalten"), "stoppen": ("haltung", "anhalten"), "innehalten": ("haltung", "anhalten"), "verharren": ("haltung", "stehen"),
    "warten": ("haltung", "warten"), "lauern": ("haltung", "lauern"), "liegen": ("haltung", "liegen"), "sitzen": ("haltung", "sitzen"),
    "kauern": ("haltung", "ducken"), "ducken": ("haltung", "ducken"), "verstecken": ("haltung", "ducken"), "verbergen": ("haltung", "ducken"),
    "hocken": ("haltung", "ducken"), "erstarren": ("haltung", "erstarren"), "schlafen": ("haltung", "liegen"), "erwachen": ("haltung", "aufwachen"),
    "aufwachen": ("haltung", "aufwachen"), "drehen": ("haltung", "drehen"), "umdrehen": ("haltung", "drehen"), "wenden": ("haltung", "drehen"),
    "umwenden": ("haltung", "drehen"), "herumfahren": ("haltung", "drehen"), "fallen": ("haltung", "fallen"), "stürzen": ("haltung", "fallen"),
    "hinfallen": ("haltung", "fallen"), "stolpern": ("haltung", "fallen"), "straucheln": ("haltung", "fallen"), "aufstehen": ("haltung", "aufstehen"),
    "aufrappeln": ("haltung", "aufstehen"), "erheben": ("haltung", "aufstehen"), "aufrichten": ("haltung", "aufstehen"), "aufspringen": ("haltung", "aufstehen"),
    "springen": ("haltung", "springen"), "zusammenzucken": ("gefuehl", "entsetzt"), "zucken": ("gefuehl", "entsetzt"),
    # Gesten
    "zeigen": ("geste", "zeigen"), "deuten": ("geste", "zeigen"), "winken": ("geste", "winken"), "nicken": ("geste", "nicken"),
    "heben": ("geste", "heben"), "schwingen": ("geste", "schwingen"), "drohen": ("geste", "drohen"), "schütteln": ("geste", "schwingen"),
    "rasseln": ("geste", "rasseln"), "klirren": ("geste", "rasseln"), "schnüffeln": ("geste", "schnueffeln"), "wittern": ("geste", "schnueffeln"),
    "neigen": ("geste", "kopf_neigen"), "ausbreiten": ("geste", "fluegel"), "spreizen": ("geste", "fluegel"), "picken": ("geste", "picken"),
    "wehren": ("geste", "abwehr"), "schützen": ("geste", "abwehr"),
    # Angriff
    "angreifen": ("angriff", "angriff"), "packen": ("angriff", "greifen"), "greifen": ("angriff", "greifen"), "schlagen": ("angriff", "schlag"),
    "zuschlagen": ("angriff", "schlag"), "hauen": ("angriff", "schlag"), "ausholen": ("angriff", "schlag"), "schnappen": ("angriff", "greifen"),
    "hacken": ("angriff", "schlag"),
    # Gefuehl und Reaktion
    "erschrecken": ("gefuehl", "entsetzt"), "fürchten": ("gefuehl", "angst"), "ängstigen": ("gefuehl", "angst"), "zittern": ("gefuehl", "zittern"),
    "beben": ("gefuehl", "zittern"), "schlottern": ("gefuehl", "zittern"), "frieren": ("gefuehl", "zittern"), "keuchen": ("gefuehl", "keuchen"),
    "schnaufen": ("gefuehl", "keuchen"), "weinen": ("gefuehl", "traurig"), "schluchzen": ("gefuehl", "traurig"), "lächeln": ("gefuehl", "laecheln"),
    "lachen": ("gefuehl", "laecheln"), "staunen": ("gefuehl", "staunen"), "grinsen": ("gefuehl", "grinsen"), "aufatmen": ("gefuehl", "erleichtert"),
    "schnauben": ("gefuehl", "schnauben"), "fauchen": ("gefuehl", "fauchen"),
    # Wahrnehmung
    "sehen": ("wahrnehmung", "sehen"), "blicken": ("wahrnehmung", "sehen"), "schauen": ("wahrnehmung", "sehen"), "starren": ("wahrnehmung", "starren"),
    "anstarren": ("wahrnehmung", "starren"), "bemerken": ("wahrnehmung", "bemerken"), "entdecken": ("wahrnehmung", "bemerken"),
    "erkennen": ("wahrnehmung", "bemerken"), "erblicken": ("wahrnehmung", "bemerken"), "hören": ("wahrnehmung", "hoeren"), "lauschen": ("wahrnehmung", "hoeren"),
    "spüren": ("wahrnehmung", "bemerken"), "beobachten": ("wahrnehmung", "sehen"), "spähen": ("wahrnehmung", "sehen"), "ansehen": ("wahrnehmung", "sehen"),
    "umsehen": ("wahrnehmung", "umsehen"), "umblicken": ("wahrnehmung", "umsehen"),
    # Sprechen
    "sagen": ("sprechen", "sagen"), "sprechen": ("sprechen", "sagen"), "rufen": ("sprechen", "rufen"), "schreien": ("sprechen", "schreien"),
    "kreischen": ("sprechen", "schreien"), "brüllen": ("sprechen", "bruellen"), "flüstern": ("sprechen", "fluestern"), "murmeln": ("sprechen", "fluestern"),
    "fragen": ("sprechen", "sagen"), "antworten": ("sprechen", "sagen"), "denken": ("sprechen", "denken"), "wimmern": ("sprechen", "fluestern"),
    "knurren": ("sprechen", "bruellen"), "krächzen": ("sprechen", "kraechzen"), "grölen": ("sprechen", "bruellen"),
    # Geraeusche (Quelle = Subjekt)
    "klopfen": ("geraeusch", "klopfen"), "pochen": ("geraeusch", "klopfen"), "hämmern": ("geraeusch", "klopfen"), "knarren": ("geraeusch", "knacken"),
    "knacken": ("geraeusch", "knacken"), "knirschen": ("geraeusch", "knacken"), "quietschen": ("geraeusch", "knacken"), "krachen": ("geraeusch", "einschlag"),
    "knallen": ("geraeusch", "einschlag"), "läuten": ("geraeusch", "glocken"), "klingeln": ("geraeusch", "glocken"), "scheppern": ("geraeusch", "kette"),
    "rauschen": ("geraeusch", "wind_auf"), "heulen": ("umgebung", "wind"), "pfeifen": ("umgebung", "wind"),
    # Umgebung (Subjekt ist ein Ding der Umgebung)
    "wehen": ("umgebung", "wind"), "ziehen": ("umgebung", "ziehen"), "wabern": ("umgebung", "ziehen"), "kriechen_u": ("umgebung", "ziehen"),
    "regnen": ("umgebung", "regen"), "schneien": ("umgebung", "schnee"), "donnern": ("umgebung", "donner"), "grollen": ("umgebung", "donner"),
    "blitzen": ("umgebung", "blitz"), "zucken_u": ("umgebung", "blitz"), "flackern": ("umgebung", "flackern"), "erlöschen": ("umgebung", "aus"),
    "leuchten": ("umgebung", "leuchten"), "scheinen": ("umgebung", "leuchten"), "glühen": ("umgebung", "leuchten"), "verdunkeln": ("umgebung", "dunkler"),
    "aufziehen": ("umgebung", "ziehen"), "steigen": ("umgebung", "ziehen"), "hängen": ("umgebung", "ziehen"), "liegen_u": ("umgebung", "ziehen"),
    "prasseln": ("umgebung", "regen"), "peitschen": ("umgebung", "regen"), "rieseln": ("umgebung", "schnee"), "toben": ("umgebung", "staerker"),
    "werden": ("zustand", "werden"), "sein": ("zustand", "sein"), "haben": ("zustand", "haben"), "beginnen": ("zustand", "beginnen"),
    "aufhören": ("zustand", "enden"), "einsetzen": ("zustand", "beginnen"), "wissen": ("zustand", "wissen"), "geben": ("zustand", "sein"),
}
# Formen, die das Grammatikmodell nicht immer auf die Grundform bringt (Praeteritum starker Verben, Partizipien)
STAEMME = {"ging": "gehen", "gegangen": "gehen", "lief": "laufen", "gelaufen": "laufen", "rannte": "rennen", "gerannt": "rennen", "floh": "fliehen",
           "geflohen": "fliehen", "kam": "kommen", "gekommen": "kommen", "trat": "treten", "getreten": "treten", "stand": "stehen", "gestanden": "stehen",
           "lag": "liegen", "gelegen": "liegen", "saß": "sitzen", "gesessen": "sitzen", "fiel": "fallen", "gefallen": "fallen", "sprang": "springen",
           "gesprungen": "springen", "schlich": "schleichen", "geschlichen": "schleichen", "wich": "weichen", "gewichen": "weichen", "hob": "heben",
           "gehoben": "heben", "sah": "sehen", "gesehen": "sehen", "schrie": "schreien", "geschrien": "schreien", "rief": "rufen", "gerufen": "rufen",
           "zog": "ziehen", "gezogen": "ziehen", "erschrak": "erschrecken", "erschrocken": "erschrecken", "verschwand": "verschwinden",
           "verschwunden": "verschwinden", "blieb": "bleiben", "geblieben": "bleiben", "griff": "greifen", "gegriffen": "greifen", "schlug": "schlagen",
           "geschlagen": "schlagen", "schwang": "schwingen", "flog": "fliegen", "geflogen": "fliegen", "kroch": "kriechen", "stieg": "steigen",
           "begann": "beginnen", "hielt": "halten", "wandte": "wenden", "dachte": "denken", "stürzte": "stürzen", "stolperte": "stolpern",
           "stampfte": "stampfen", "stapfte": "stampfen", "wurde": "werden", "war": "sein", "hatte": "haben", "erschien": "erscheinen", "tauchte": "tauchen",
           "klopfte": "klopfen", "rasselte": "rasseln", "zitterte": "zittern", "drehte": "drehen", "folgte": "folgen", "wartete": "warten",
           "schoss": "schießen", "packte": "packen", "sank": "sinken", "glitt": "gleiten", "bemerkte": "bemerken", "hörte": "hören", "floss": "fließen",
           "heulte": "heulen", "grollte": "grollen", "flackerte": "flackern", "erlosch": "erlöschen", "brüllte": "brüllen", "flüsterte": "flüstern", "schlich": "schleichen", "erreichte": "erreichen", "saß": "sitzen", "stieß": "stoßen", "biss": "beißen", "rang": "ringen"}
# abtrennbare Vorsilben und was sie fuer eine Bewegung bedeuten
PARTIKEL = {"davon": {"bezug": "weg"}, "weg": {"bezug": "weg"}, "fort": {"bezug": "weg"}, "hinaus": {"bezug": "weg"}, "heran": {"bezug": "hin"},
            "herbei": {"bezug": "hin"}, "näher": {"bezug": "hin"}, "entgegen": {"bezug": "hin"}, "zu": {}, "hervor": {"auftritt": True},
            "heraus": {"auftritt": True}, "auf": {}, "um": {"drehen": True}, "herum": {"drehen": True}, "zurück": {"bezug": "zurueck"},
            "vorbei": {"bezug": "vorbei"}, "nach": {"bezug": "folgen"}, "hinterher": {"bezug": "folgen"}, "hin": {}, "nieder": {}, "an": {}, "stehen": {"anhalten": True},
            "zusammen": {}, "ein": {}, "aus": {}, "los": {"bezug": "weg"}, "weiter": {}}
MODAL = {"wollen": "absicht", "versuchen": "versuch", "können": "faehigkeit", "möchten": "absicht", "sollen": "auftrag", "müssen": "zwang", "dürfen": "erlaubnis",
         "wagen": "absicht", "trauen": "absicht", "beschließen": "absicht", "vorhaben": "absicht"}
NICHT_GESCHEHEN = ("absicht", "versuch", "faehigkeit", "auftrag", "erlaubnis")       # die Handlung wird gewollt, aber nicht (sicher) ausgefuehrt
VERNEINUNG = {"nicht", "nie", "niemals", "kein", "keine", "keinen", "keinem", "keiner", "nirgends", "kaum"}

# ---------------------------------------------------------------- Wesen
MONSTER = {"krampus": "Krampus", "mittagsfrau": "Mittagsfrau", "nachtkrapp": "Nachtkrapp", "rabe": "Nachtkrapp", "riesenrabe": "Nachtkrapp", "krähe": "Nachtkrapp",
           "riesenvogel": "Nachtkrapp", "vogel": "Nachtkrapp", "teufel": "Krampus", "unhold": "Krampus", "kornfrau": "Mittagsfrau", "roggenmuhme": "Mittagsfrau",
           "erntefrau": "Mittagsfrau", "sichelfrau": "Mittagsfrau"}
MONSTER_GENUS = {"Krampus": "m", "Mittagsfrau": "f", "Nachtkrapp": "m"}
UNBESTIMMT = {"gestalt": "f", "wesen": "n", "monster": "n", "ungeheuer": "n", "kreatur": "f", "schatten": "m", "ding": "n", "etwas": "n", "bestie": "f", "untier": "n",
              "geschöpf": "n", "erscheinung": "f", "unhold": "m", "fremde": "m", "verfolger": "m"}
MENSCHEN = {"kind": "n", "junge": "m", "bub": "m", "mädchen": "n", "bursche": "m", "knabe": "m", "mann": "m", "frau": "f", "bauer": "m", "bäuerin": "f",
            "wanderer": "m", "mutter": "f", "vater": "m", "großmutter": "f", "großvater": "m", "oma": "f", "opa": "m", "schwester": "f", "bruder": "m",
            "magd": "f", "knecht": "m", "nachbar": "m", "nachbarin": "f", "kleine": "n", "tochter": "f", "sohn": "m"}
PRONOMEN = {"er": ("m", "sb"), "sie": ("f", "sb"), "es": ("n", "sb"), "ihn": ("m", "ob"), "ihm": ("mn", "ob"), "ihr": ("f", "ob"), "ihnen": ("pl", "ob"),
            "sich": ("refl", "ob"), "ihrer": ("f", "ob"), "seiner": ("mn", "ob")}
BESITZ = {"sein": "mn", "seine": "mn", "seinen": "mn", "seinem": "mn", "seiner": "mn", "seines": "mn", "ihr": "f", "ihre": "f", "ihren": "f", "ihrem": "f", "ihrer": "f"}

# ---------------------------------------------------------------- Orte und Dinge
ORTE = {"dorfstrasse_nacht": ["dorf", "dorfstraße", "straße", "weg", "pfad", "heimweg", "landstraße", "platz", "dorfplatz", "marktplatz", "kreuzung"],
        "kornfeld_mittag": ["kornfeld", "feld", "acker", "weizenfeld", "roggenfeld", "getreidefeld", "wiese"],
        "winterhof_nacht": ["hof", "bauernhof", "innenhof", "stall", "scheune", "gehöft"],
        "gasse_nacht": ["gasse", "altstadt", "hinterhof", "durchgang", "stadt"],
        "kinderzimmer_nacht": ["zimmer", "kinderzimmer", "schlafzimmer", "kammer", "stube", "bett"]}
ORT_STIMMUNG = {"kornfeld_mittag": ["mittag", "mittagshitze", "sonne", "ernte", "hitze", "ähre", "ähren", "korn", "sommer"],
                "winterhof_nacht": ["schnee", "winter", "frost", "eis", "nikolaus", "dezember", "verschneit"],
                "gasse_nacht": ["mauer", "pflaster", "dach", "dächer", "vollmond"],
                "kinderzimmer_nacht": ["decke", "kissen", "bettdecke", "fenster", "vorhang", "teddy", "nachttisch"],
                "dorfstrasse_nacht": ["laterne", "zaun", "haus", "häuser", "dorfrand"]}
INNEN = {"kinderzimmer_nacht"}
# Dinge, die es auf den Buehnen gibt oder die ein Wesen traegt: Wort -> Kennung (studio/kern/buehne.py kennt ihre Lage)
DINGE = {"haus": "haus", "häuser": "haus", "hütte": "haus", "scheune": "haus", "stall": "haus", "hausecke": "haus", "ecke": "haus", "mauer": "haus", "wand": "haus",
         "tür": "tuer", "türe": "tuer", "tor": "tuer", "eingang": "tuer", "fenster": "fenster", "scheibe": "fenster", "fensterscheibe": "fenster",
         "laterne": "laterne", "straßenlaterne": "laterne", "lampe": "laterne", "licht": "laterne", "baum": "baum", "bäume": "baum", "tanne": "baum", "eiche": "baum",
         "zaun": "zaun", "gartenzaun": "zaun", "bett": "bett", "decke": "bett", "bettdecke": "bett", "schatten": "schatten", "dunkel": "schatten",
         "dunkelheit": "schatten", "finsternis": "schatten", "nacht": "schatten", "nebel": "nebel", "wald": "wald", "waldrand": "wald", "boden": "boden",
         "schnee": "boden", "pflaster": "boden", "erde": "boden", "korn": "korn", "ähren": "korn", "halme": "korn", "ferne": "ferne", "himmel": "himmel",
         "mond": "mond", "garten": "garten", "kette": "kette", "ketten": "kette", "rute": "rute", "sichel": "sichel", "glocke": "glocken", "glocken": "glocken",
         "schnabel": "schnabel", "flügel": "fluegel", "schwingen": "fluegel", "horn": "horn", "hörner": "horn", "arm": "arm", "arme": "arm", "hand": "arm",
         "hände": "arm", "kopf": "kopf", "augen": "augen", "auge": "augen", "atem": "atem", "herz": "herz", "schritte": "schritte", "schritt": "schritte"}
# Umgebungserscheinungen (Subjekt eines Umgebungsereignisses oder im Text genannt)
UMGEBUNG = {"nebel": "nebel", "dunst": "nebel", "nebelschwaden": "nebel", "schwaden": "nebel", "rauch": "rauch", "qualm": "rauch", "wind": "wind", "sturm": "wind",
            "böe": "wind", "böen": "wind", "luftzug": "wind", "regen": "regen", "regentropfen": "regen", "schnee": "schnee", "schneeflocken": "schnee",
            "flocken": "schnee", "schneesturm": "schneetreiben", "schneetreiben": "schneetreiben", "gewitter": "gewitter", "donner": "donner", "blitz": "blitz",
            "blitze": "blitz", "laterne": "laterne", "straßenlaterne": "laterne", "kerze": "laterne", "lampe": "laterne", "licht": "laterne", "mond": "mond",
            "vollmond": "mond", "wolken": "wolken", "wolke": "wolken", "dunkelheit": "dunkel", "finsternis": "dunkel", "stille": "stille", "kälte": "kaelte",
            "frost": "kaelte", "feuer": "feuer", "blätter": "blaetter", "laub": "blaetter", "staub": "staub", "sterne": "sterne"}
STEIGERUNG = {"dicht": "staerker", "dichter": "staerker", "stark": "staerker", "stärker": "staerker", "heftig": "staerker", "heftiger": "staerker", "laut": "staerker",
              "lauter": "staerker", "dunkel": "dunkler", "dunkler": "dunkler", "finster": "dunkler", "finsterer": "dunkler", "schwach": "schwaecher",
              "schwächer": "schwaecher", "leise": "schwaecher", "leiser": "schwaecher", "hell": "heller", "heller": "heller", "still": "still", "stiller": "still",
              "kalt": "kaelter", "kälter": "kaelter", "nah": "naeher", "näher": "naeher"}
RICHTUNG = {"links": "links", "rechts": "rechts"}
RAUM_PRAEP = {"vor": "vor", "hinter": "hinter", "neben": "neben", "über": "ueber", "unter": "unter", "auf": "auf", "an": "an", "in": "in", "aus": "aus", "durch": "durch",
              "zu": "zu", "bei": "bei", "zwischen": "zwischen", "entlang": "entlang", "gegen": "gegen", "um": "um", "von": "von", "nach": "nach", "bis": "bis"}
# Gefuehle aus Eigenschafts- und Umstandswoertern
GEFUEHL = {"ängstlich": "angst", "angstvoll": "angst", "bang": "angst", "bange": "angst", "furchtsam": "angst", "panisch": "entsetzt", "entsetzt": "entsetzt",
           "erschrocken": "entsetzt", "starr": "entsetzt", "zitternd": "zittern", "bebend": "zittern", "keuchend": "keuchen", "atemlos": "keuchen", "wütend": "wuetend",
           "zornig": "wuetend", "traurig": "traurig", "weinend": "traurig", "neugierig": "neugierig", "erleichtert": "erleichtert", "misstrauisch": "misstrauisch",
           "unruhig": "sorge", "besorgt": "sorge", "mulmig": "sorge", "froh": "laecheln", "fröhlich": "laecheln", "staunend": "staunen", "müde": "augen_zu",
           "drohend": "drohen", "lauernd": "lauern", "grimmig": "zorn", "wild": "zorn"}
GEFUEHL_NOMEN = {"angst": "angst", "furcht": "angst", "panik": "entsetzt", "schreck": "entsetzt", "entsetzen": "entsetzt", "schrecken": "entsetzt", "wut": "wuetend",
                 "zorn": "wuetend", "sorge": "sorge", "erleichterung": "erleichtert", "neugier": "neugierig"}
WEISE_TEMPO = {"langsam": -1, "gemächlich": -1, "zögernd": -1, "vorsichtig": -1, "leise": -1, "behutsam": -1, "schwer": -1, "schwerfällig": -1,
               "schnell": 1, "hastig": 1, "eilig": 1, "rasch": 1, "panisch": 2, "blitzschnell": 2, "kopflos": 2}
ZEIT_NACHT = {"nacht": "nacht", "nachts": "nacht", "abend": "nacht", "abends": "nacht", "spät": "nacht", "mitternacht": "nacht", "dämmerung": "nacht", "dunkel": "nacht",
              "mittag": "tag", "mittags": "tag", "morgen": "tag", "morgens": "tag", "tag": "tag", "nachmittag": "tag"}
KONJUNKTION = {"während": "waehrend", "als": "als", "bevor": "bevor", "ehe": "bevor", "nachdem": "nachdem", "bis": "bis", "sobald": "nachdem", "weil": "weil", "da": "weil",
               "wenn": "als", "indem": "waehrend", "kaum": "als"}
ZEIT_ADVERB = {"dann": "danach", "danach": "danach", "später": "danach", "plötzlich": "ploetzlich", "sofort": "sofort", "zuvor": "davor", "vorher": "davor",
               "schließlich": "danach", "endlich": "danach", "zuerst": "zuerst", "gleichzeitig": "waehrend", "zugleich": "waehrend", "inzwischen": "waehrend",
               "da": "danach", "nun": "danach", "jetzt": "danach"}
# Was ein Monster kann: Ereignis -> Gestenname der Bibliothek (studio/katalog.json)
MONSTER_GESTE = {"Krampus": {"rasseln": "Kette_rasseln", "drohen": "Drohen", "heben": "Drohen", "schwingen": "Drohen", "schnueffeln": "Schnueffeln", "bruellen": "Bruellen",
                             "ducken": "Ducken", "stampfen": "Stampfen", "greifen": "Zungenschlag", "schlag": "Drohen", "angriff": "Drohen", "lauern": "Schnueffeln"},
                 "Mittagsfrau": {"heben": "Sichelheben", "schwingen": "Sichelschwung", "schlag": "Sichelschwung", "angriff": "Sichelschwung", "zeigen": "Zeigen",
                                 "lauern": "Lauern", "kopf_neigen": "Kopfneigen", "drohen": "Sichelheben", "greifen": "Zeigen"},
                 "Nachtkrapp": {"fluegel": "Fluegelschlag", "fliegen": "Fluegelschlag", "picken": "Picken", "schlag": "Picken", "angriff": "Picken", "kopf_neigen": "Kopf_schief",
                                "lauern": "Kopf_schief", "huepfen": "Trippeln", "drohen": "Schwingen", "schwingen": "Schwingen", "greifen": "Picken", "kraechzen": "Kopfruck"}}
MONSTER_MIMIK = {"Krampus": {"bruellen": "bruellen", "zorn": "zorn", "drohen": "zorn", "lauern": "lauern", "schnauben": "schnauben", "grinsen": "lauern", "starren": "lauern",
                             "angriff": "bruellen", "schlag": "zorn", "greifen": "zorn"},
                 "Mittagsfrau": {"grinsen": "grinsen", "fauchen": "fauchen", "starren": "starren", "lauern": "starren", "drohen": "fauchen", "angriff": "fauchen", "schlag": "fauchen"},
                 "Nachtkrapp": {"zorn": "zorn", "lauern": "lauern", "starren": "lauern", "drohen": "straeuben", "angriff": "zorn", "schlag": "zorn", "kraechzen": "zorn"}}
KIND_AUSDRUCK = {"angst": "angst", "entsetzt": "entsetzt", "zittern": "angst", "keuchen": "sorge", "wuetend": "wuetend", "traurig": "traurig", "neugierig": "neugierig",
                 "erleichtert": "erleichtert", "misstrauisch": "misstrauisch", "sorge": "sorge", "laecheln": "laecheln", "staunen": "staunen", "augen_zu": "augen_zu",
                 "schreien": "schreien", "rufen": "schreien"}
