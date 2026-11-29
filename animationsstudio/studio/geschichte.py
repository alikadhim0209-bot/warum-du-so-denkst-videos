"""Geschichte -> Drehbuch (Auftrag 10): Szenenaufteilung, Ortswahl, Figurenwahl, Aktionen, Ausdruecke, Toene. Ohne Blender lauffaehig.

    from studio import geschichte
    d = geschichte.drehbuch_aus_text(text, stil="STYLE_002", titel="Drei Wesen")

Verfahren (regelbasiert, nachvollziehbar – jede Entscheidung steht im Beat unter "begruendung"):
  1. Saetze: Absaetze an Leerzeilen, Saetze an . ! ? … (Anfuehrungszeichen bleiben beim Satz).
  2. Szenen: jeder Absatz ist ein Kandidat. Ein Satz mit einem eindeutigen ORTSWORT eines anderen Ortes ("Kornfeld", "Zimmer",
     "Gasse" ...) beginnt eine neue Szene, auch mitten im Absatz.
  3. Ort je Szene: Punktzahl aus Ortswoertern (Ortsnamen zaehlen 3, Stimmungswoerter wie "Schnee", "Mittag" 1). Ohne Treffer: Ort davor.
  4. Figuren: Hauptfigur = haeufigster Name (gross geschrieben, mindestens zweimal, kein Monster-/Ortswort); Monster ueber ihre Woerter
     ("Krampus", "Ketten", "Rute" ...). Ein Monster ist ab dem Satz seiner ersten Erwaehnung in der Szene ("erscheinen").
  5. Aktionen und Ausdruecke ueber Verben und Gefuehlswoerter; ein Monsterverb zaehlt nur in einem Satz, der das Monster nennt
     (oder mit "er/sie/es" direkt an einen solchen Satz anschliesst).
  6. Dauer je Satz aus dem Sprechtempo des Stils (Woerter je Minute) plus seiner Pause nach dem Satz.
Grenzen: keine Grammatikanalyse – Verneinungen ("rannte NICHT weg") und Rueckblenden werden nicht erkannt. Das Drehbuch ist ein
Entwurf; studio/drehbuch.pruefe() und ein Mensch sollten es ansehen, bevor gerendert wird.
"""
import re

ORTE = {
    "kornfeld_mittag": {"namen": ["kornfeld", "feld", "felder", "acker", "ähren", "ähre", "weizen"], "stimmung": ["mittag", "sonne", "hitze", "heiß", "sommer", "ernte", "korn"]},
    "winterhof_nacht": {"namen": ["hof", "bauernhof", "stall", "scheune"], "stimmung": ["schnee", "schneite", "winter", "frost", "eis", "kalt", "kälte", "nikolaus", "dezember"]},
    "gasse_nacht": {"namen": ["gasse", "gassen", "dächer", "dächern", "altstadt"], "stimmung": ["vollmond", "mond", "mondlicht", "mauer"]},
    "kinderzimmer_nacht": {"namen": ["zimmer", "kinderzimmer", "schlafzimmer", "bett"], "stimmung": ["decke", "kissen", "schlafen", "schlief", "fenster", "teddy", "nachtlicht"]},
    "dorfstrasse_nacht": {"namen": ["straße", "dorfstraße", "dorf", "laterne"], "stimmung": ["weg", "häuser", "zaun", "nachts", "dunkel"]},
}
MONSTER = {
    "Mittagsfrau": ["mittagsfrau", "sichel", "frau in weiß", "weiße frau"],
    "Krampus": ["krampus", "ketten", "kette", "rute", "hörner", "hufe", "zottel"],
    "Nachtkrapp": ["nachtkrapp", "rabe", "raben", "krähe", "riesenvogel", "schnabel", "federn"],
}
KIND_AKTION = [  # (Woerter, Aktion) – erste passende gewinnt
    (["rannte", "rennt", "renne", "floh", "flieht", "flüchtete", "lief davon", "lief weg"], {"art": "rennen"}),
    (["wich zurück", "weicht zurück", "trat zurück", "zurückwich", "rückwärts"], {"art": "geste", "name": "AN_Zurueckweichen"}),
    (["duckte", "duckt", "versteckte", "versteckt", "kauerte"], {"art": "geste", "name": "AN_Ducken"}),
    (["zitterte", "zittert", "bebte"], {"art": "geste", "name": "AN_Zittern"}),
    (["keuchte", "keucht", "atmete schwer", "außer atem"], {"art": "geste", "name": "AN_Keuchen"}),
    (["erschrak", "erschrickt", "zuckte", "fuhr zusammen"], {"art": "geste", "name": "AN_Erschrecken"}),
    (["hob die arme", "wehrte", "schützte sich"], {"art": "geste", "name": "AN_Abwehr"}),
    (["zeigte", "zeigt", "deutete"], {"art": "geste", "name": "AN_Zeigen"}),
    (["winkte", "winkt"], {"art": "geste", "name": "AN_Winken"}),
    (["nickte", "nickt"], {"art": "geste", "name": "AN_Nicken"}),
    (["ging", "geht", "lief", "läuft", "schlich", "schleicht", "spazierte", "wanderte", "trat"], {"art": "gehen"}),
]
MONSTER_AKTION = {
    "Mittagsfrau": [(["sichel", "schwang", "holte aus"], "Sichelschwung"), (["zeigte", "deutete"], "Zeigen"), (["lauerte", "lauert", "wartete", "starrte"], "Lauern")],
    "Krampus": [(["rasselte", "rasseln", "klirrte"], "Kette_rasseln"), (["brüllte", "brüllt", "grölte"], "Bruellen"), (["schnüffelte", "witterte", "roch"], "Schnueffeln"),
                (["duckte"], "Ducken"), (["stampfte", "stapfte", "kam näher", "schritt"], "bewegen")],
    "Nachtkrapp": [(["flatterte", "flügel", "flog"], "Fluegelschlag"), (["neigte", "kopf schief", "sah herein", "schaute herein", "spähte"], "Kopf_schief"),
                   (["trippelte", "hüpfte", "hopste"], "Trippeln")],
}
KIND_AUSDRUCK = [
    (["schrie", "kreischte"], "schreien"), (["erschrak", "entsetzt", "starr vor schreck", "erstarrte"], "entsetzt"),
    (["angst", "fürchtete", "furcht", "ängstlich", "bange", "atem an"], "angst"), (["wütend", "zornig", "ärgerte"], "wuetend"),
    (["weinte", "traurig", "schluchzte"], "traurig"), (["neugierig", "lugte", "spähte"], "neugierig"), (["erleichtert", "atmete auf"], "erleichtert"),
    (["misstrauisch", "zweifelte"], "misstrauisch"), (["unruhig", "besorgt", "mulmig", "sorge"], "sorge"), (["lächelte", "lachte", "froh", "fröhlich"], "laecheln"),
    (["schloss die augen", "kniff die augen"], "augen_zu"), (["staunte", "staunend"], "staunen"),
]
MONSTER_AUSDRUCK = {
    "Mittagsfrau": [(["grinste", "lächelte"], "grinsen"), (["fauchte", "zischte"], "fauchen"), (["starrte", "sah ", "blickte"], "starren")],
    "Krampus": [(["brüllte"], "bruellen"), (["zornig", "wütend", "wild"], "zorn"), (["lauerte"], "lauern"), (["schnaubte"], "schnauben")],
    "Nachtkrapp": [(["sträubte", "plusterte"], "straeuben"), (["lauerte", "starrte", "sah herein", "schaute herein"], "lauern"), (["zornig", "wütend", "hackte"], "zorn")],
}
TOENE = [(["schritte"], "schritt_weich"), (["stampf", "stapf"], "stampfen"), (["kette", "rasselt", "klirrt"], "kette"), (["glocke", "glöck"], "glocken"),
         (["rute"], "rute"), (["sichel"], "sichel"), (["knack", "knarr"], "knacken"), (["fauch", "zisch"], "fauchen"), (["flügel", "flatter"], "fluegel"),
         (["wind", "böe"], "wind_auf"), (["krächz", "kräh"], "kraechzen"), (["klopf", "pochte"], "klopfen"), (["knall", "schlug"], "einschlag")]
WETTER = [(["gewitter", "blitz", "donner"], "gewitter"), (["regen", "regnete", "regnet"], "regen"), (["schneesturm", "sturm"], "schneetreiben"), (["schneite", "schneit", "schneeflocken"], "schnee")]
OUTFIT = {"winterhof_nacht": "klassik", "kinderzimmer_nacht": "ringel", "kornfeld_mittag": "kappe", "gasse_nacht": "rotkapuze", "dorfstrasse_nacht": "klassik"}
NICHT_NAMEN = {"Es", "Er", "Sie", "Der", "Die", "Das", "Ein", "Eine", "In", "Im", "Am", "An", "Auf", "Als", "Doch", "Dann", "Da", "Aber", "Und", "Plötzlich",
               "Später", "Etwas", "Nur", "Noch", "Niemand", "Jemand", "Wer", "Was", "Wie", "Wo", "Ich", "Wir", "Ihr", "Mit", "Nach", "Vor", "Bei", "Zu",
               "Hinter", "Unter", "Über", "Zwischen", "Draußen", "Drinnen", "Immer", "Nie", "Manchmal", "Heute", "Gestern", "Morgen", "Nacht", "Tag", "Mittag",
               "Abend", "Winter", "Sommer", "Herbst", "Frühling", "Mutter", "Vater", "Oma", "Opa", "Kind", "Kinder", "Frau", "Mann", "Licht", "Fenster"}
PRONOMEN = ("er ", "sie ", "es ", "ihr ", "sein ", "seine ", "ihre ")


def saetze(text):
    """[(absatz_nr, satz)] – Absaetze an Leerzeilen, Saetze an . ! ? … (Anfuehrungszeichen bleiben beim Satz)."""
    out = []
    for i, absatz in enumerate(a for a in re.split(r"\n\s*\n", text.strip()) if a.strip()):
        flach = " ".join(absatz.split())
        for s in re.split(r"(?<=[.!?…])[\"“”»«]?\s+(?=[\"„“»«]?[A-ZÄÖÜ0-9])", flach):
            if s.strip():
                out.append((i, s.strip()))
    return out


def _klein(s):
    return " " + re.sub(r"[^\wäöüß ]", " ", s.lower()) + " "


def _treffer(s, woerter):
    t = _klein(s)
    return [w for w in woerter if (" " + w) in t]


def _stelle(s, woerter):
    """Erste Stelle im Satz, an der eines der Woerter steht (fuer die Reihenfolge der Aktionen), sonst None."""
    t = _klein(s)
    pos = [t.find(" " + w) for w in woerter if (" " + w) in t]
    return min(pos) if pos else None


def _der_reihe_nach(s, regeln, hoechstens=2):
    """Alle passenden Regeln, geordnet nach ihrer Stelle im Satz ("erschrak und rannte davon" -> erst Erschrecken, dann Rennen)."""
    treffer = sorted(((_stelle(s, w), i, w, a) for i, (w, a) in enumerate(regeln) if _stelle(s, w) is not None), key=lambda x: (x[0], x[1]))
    out, gesehen = [], set()
    for _, _, w, a in treffer:
        schluessel = json_schluessel(a)
        if schluessel not in gesehen:
            gesehen.add(schluessel)
            out.append((w, a))
    return out[:hoechstens]


def json_schluessel(a):
    return a if isinstance(a, str) else tuple(sorted(a.items()))


def ort_punkte(s):
    out = {}
    for ort, w in ORTE.items():
        p = 3 * len(_treffer(s, w["namen"])) + len(_treffer(s, w["stimmung"]))
        if p:
            out[ort] = p
    return out


def hauptfigur(text):
    namen = {}
    monsterwoerter = {w for ws in MONSTER.values() for w in ws}
    for wort in re.findall(r"\b[A-ZÄÖÜ][a-zäöüß]{2,}\b", text):
        if wort in NICHT_NAMEN or wort.lower() in monsterwoerter or any(wort.lower() in o["namen"] + o["stimmung"] for o in ORTE.values()):
            continue
        namen[wort] = namen.get(wort, 0) + 1
    kandidaten = [(n, k) for k, n in namen.items() if n >= 2]
    return max(kandidaten)[1] if kandidaten else None


def drehbuch_aus_text(text, stil="STYLE_002", titel="Ohne Titel", woerter_pro_min=None, pause_s=None):
    if woerter_pro_min is None or pause_s is None:
        try:
            from . import stilprofil
        except ImportError:
            import stilprofil  # type: ignore
        p = stilprofil.lade(stil)
        woerter_pro_min = woerter_pro_min or p["ton"]["woerter_pro_min"]
        pause_s = pause_s if pause_s is not None else p["ton"]["pause_nach_satz_median_s"]
    name = hauptfigur(text)
    liste = saetze(text)
    # Szenen: Absatz oder neuer eindeutiger Ortsname
    szenen, aktuell, ort_davor = [], None, "dorfstrasse_nacht"
    for absatz, s in liste:
        p = ort_punkte(s)
        namensorte = [o for o in p if _treffer(s, ORTE[o]["namen"])]
        neu_ort = max(namensorte, key=lambda o: p[o]) if namensorte else None
        if aktuell is None or absatz != aktuell["absatz"] or (neu_ort and aktuell["ort"] and neu_ort != aktuell["ort"]):
            aktuell = {"absatz": absatz, "saetze": [], "ort": None, "punkte": {}}
            szenen.append(aktuell)
        aktuell["saetze"].append(s)
        for o, v in p.items():
            aktuell["punkte"][o] = aktuell["punkte"].get(o, 0) + v
        if neu_ort and not aktuell["ort"]:
            aktuell["ort"] = neu_ort                                  # erster Ortsname der Szene legt sie fest; ein anderer beginnt eine neue
    rollen = {"kind": {"vorlage": "Erzaehler", "outfit": "klassik", "name_im_text": name}}
    d = {"format": "drehbuch/1", "titel": titel, "sprache": "de", "stil": stil, "quelle": "automatisch aus Text (studio/geschichte.py) – Entwurf",
         "figuren": rollen, "szenen": []}
    erstes_outfit = None
    for n, sz in enumerate(szenen):
        ort = max(sz["punkte"], key=sz["punkte"].get) if sz["punkte"] else ort_davor
        grund_ort = f"Ort {ort}: " + (", ".join(f"{o} {v}" for o, v in sorted(sz["punkte"].items(), key=lambda x: -x[1])) if sz["punkte"] else f"kein Ortswort – wie davor ({ort_davor})")
        ort_davor = ort
        erstes_outfit = erstes_outfit or OUTFIT.get(ort, "klassik")
        alltext = " ".join(sz["saetze"])
        wetter = next((w for ws, w in WETTER if _treffer(alltext, ws)), None)
        if wetter == "schnee" and ort == "winterhof_nacht":
            wetter = None                                             # der Winterhof hat seinen Schnee schon
        figs = ["kind"]
        monster_hier = [m for m, ws in MONSTER.items() if _treffer(alltext, ws)]
        for m in monster_hier:
            rolle = m.lower()
            rollen.setdefault(rolle, {"monster": m, **({"variante": "augenringe_deutlich"} if m == "Krampus" else {})})
            figs.append(rolle)
        beats, monster_da, letzter_monster_satz = [], set(), False
        for s in sz["saetze"]:
            b = {"text": s, "dauer_s": round(len(s.split()) / woerter_pro_min * 60 + pause_s, 2), "aktionen": [], "ausdruecke": {}, "ton": [], "begruendung": []}
            if not beats:
                b["begruendung"].append(grund_ort)
            genannt = [m for m in monster_hier if _treffer(s, MONSTER[m])]
            pronomen = _klein(s)[1:].startswith(PRONOMEN)
            for m in genannt:
                if m not in monster_da:
                    b["aktionen"].append({"figur": m.lower(), "art": "erscheinen"})
                    b["begruendung"].append(f"{m} erscheint: {', '.join(_treffer(s, MONSTER[m]))}")
                    monster_da.add(m)
            aktive_monster = genannt or ([m for m in monster_hier if m in monster_da] if pronomen and letzter_monster_satz else [])
            for m in aktive_monster:
                for woerter, geste in _der_reihe_nach(s, MONSTER_AKTION[m]):
                    b["aktionen"].append({"figur": m.lower(), "art": "bewegen", "richtung": "links"} if geste == "bewegen" else {"figur": m.lower(), "art": "geste", "name": geste})
                    b["begruendung"].append(f"{m}: {geste} ({', '.join(_treffer(s, woerter))})")
                for woerter, a in MONSTER_AUSDRUCK[m]:
                    t = _treffer(s, woerter)
                    if t:
                        b["ausdruecke"][m.lower()] = a
                        b["begruendung"].append(f"{m} Mimik {a} ({', '.join(t)})")
                        break
            kind_gemeint = (name and name in s) or not aktive_monster
            if kind_gemeint:
                for woerter, a in _der_reihe_nach(s, KIND_AKTION):
                    akt = dict(a, figur="kind")
                    if a["art"] in ("gehen", "rennen"):
                        akt["richtung"] = "links" if a["art"] == "rennen" and monster_da else "rechts"
                    b["aktionen"].append(akt)
                    b["begruendung"].append(f"{name or 'Hauptfigur'}: {a.get('name', a['art'])} ({', '.join(_treffer(s, woerter))})")
                for woerter, a in KIND_AUSDRUCK:
                    t = _treffer(s, woerter)
                    if t:
                        b["ausdruecke"]["kind"] = a
                        b["begruendung"].append(f"{name or 'Hauptfigur'} Ausdruck {a} ({', '.join(t)})")
                        break
            for woerter, effekt in TOENE:
                t = [w for w in woerter if w in s.lower()]
                if t and effekt not in b["ton"]:
                    b["ton"].append(effekt)
            letzter_monster_satz = bool(genannt) or (pronomen and letzter_monster_satz)
            beats.append(b)
        d["szenen"].append({"id": f"sz{n + 1:02d}", "ort": ort, "lebendig": "voll", "wetter": wetter, "figuren": figs, "beats": beats})
    rollen["kind"]["outfit"] = erstes_outfit or "klassik"
    return d
