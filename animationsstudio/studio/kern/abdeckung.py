"""Pruefung "Ist die Geschichte vollstaendig verstanden?" (Auftrag 13, Arbeitspaket 1). Ohne Blender lauffaehig.

Die Textanalyse (studio/geschichte.py) arbeitet mit Wortlisten. Was nicht auf einer Liste steht, faellt still weg – in Auftrag 12
"Nebel", "in der Ferne", "vor ihm", "hinter ihm". Keine Pruefung hat das bemerkt, weil jede Pruefung nur ansah, was die Analyse
ERZEUGT hatte, nie, was sie UEBERGANGEN hatte. Diese Pruefung dreht die Frage um:

    1. belege_schluesselwoerter(m)   Welche Woerter jedes Satzes haben eine Entscheidung im Modell ausgeloest? (Fuer die bisherige
                                     Analyse aus ihren eigenen Wortlisten und den tatsaechlich getroffenen Entscheidungen
                                     nachgerechnet. Ein kuenftiges Textverstaendnis liefert seine Belege selbst.)
    2. luecken(m)                    Alle uebrigen Woerter, nach ihrer Bedeutung fuer die Handlung geordnet:
        FEHLER   Verneinung (nicht, kein, nie ...)            – der Film zeigte sonst das Gegenteil
                 Absicht / Versuch / Moeglichkeit (wollte ...) – nur wenn der Satz trotzdem eine Handlung ausgeloest hat
                 Reihenfolge-Umkehr (bevor, nachdem, zuvor)    – der Film zeigt die Saetze in Textreihenfolge
                 Richtung (links, davon, hervor, zurueck ...)  – die Richtung wird sonst angenommen
                 Raumbezug zwischen Figuren (vor ihm, hinter dem Krampus)
                 Hauptwort ausserhalb einer Ortsangabe (Subjekt oder Objekt: "Nebel zog ...", "Das Kind bemerkte ...")
        Hinweis  Ortsangabe, deren Hauptwort nichts ausgeloest hat (auf die Mauer, in der Ferne)
                 Zeit- und Ursachenwoerter (ploetzlich, dann, weil ...)
                 uebrige Inhaltswoerter (alles, was kein Funktionswort ist)
                 Satz, der ausser Sprechtext und Einstellung nichts ausloest

GRENZEN (ehrlich): Die Pruefung findet Auslassungen; sie beweist kein Verstaendnis. Ein Wort gilt als belegt, sobald es IRGENDEINE
Entscheidung ausgeloest hat – "Mauer" zaehlt fuer die Ortswahl "Gasse", obwohl "auf die Mauer" als Ziel einer Bewegung gemeint war.
Wortarten werden ohne Grammatikanalyse bestimmt: Funktionswoerter ueber eine feste Liste, Hauptwoerter ueber die Grossschreibung
(am Satzanfang nicht entscheidbar – dort bleibt ein Hauptwort ein Hinweis). Verben lassen sich so nicht von Eigenschaftswoertern
trennen: ein uebergangenes Verb ("zog", "grollte", "bemerkte") ist deshalb nur ein Hinweis, obwohl es ein Ereignis bedeutet.
Die Listen der bedeutungstragenden Funktionswoerter sind geschlossene Wortklassen des Deutschen, keine Sammlung fuer Testfaelle.
"""
import re

from . import befund

try:
    from .. import geschichte as G
except ImportError:                                   # ohne Paket (Tests)
    import geschichte as G  # type: ignore

QUELLE = "studio/kern/abdeckung.py"
VERNEINUNG = {"nicht", "kein", "keine", "keinen", "keinem", "keiner", "keines", "nie", "niemals", "nirgends", "nirgendwo", "niemand", "nichts", "weder", "ohne"}
ABSICHT = {"wollte", "wollten", "will", "versuchte", "versuchten", "versucht", "konnte", "konnten", "könnte", "hätte", "hätten", "wäre", "wären", "würde", "würden",
           "sollte", "sollten", "beinahe", "fast", "vielleicht", "wagte", "traute", "träumte", "glaubte", "dachte", "stellte"}
UMKEHR = {"bevor", "nachdem", "zuvor", "vorher", "ehe", "davor"}
RICHTUNG = {"links", "rechts", "hinauf", "hinunter", "hinab", "herab", "herunter", "herauf", "davon", "weg", "fort", "heran", "näher", "zurück", "rückwärts", "vorwärts",
            "entgegen", "hinein", "hinaus", "herein", "heraus", "hervor", "vorbei", "hinterher", "nach oben", "nach unten", "weiter"}
RAUM_PRAEP = {"vor", "hinter", "neben", "über", "unter", "zwischen", "auf", "an", "in", "aus", "durch", "um", "bei", "gegen", "entlang", "zu",
              "im", "am", "ins", "ans", "aufs", "vom", "zum", "zur", "beim", "vors", "hinters", "unterm", "überm"}
ZEIT = {"plötzlich", "dann", "danach", "später", "zuerst", "schließlich", "endlich", "erst", "als", "während", "sobald", "bis", "weil", "denn", "deshalb", "darum",
        "daher", "da", "kaum", "gleich", "sofort", "inzwischen", "währenddessen", "wieder", "noch", "schon", "jetzt", "nun", "zugleich", "gleichzeitig"}
FIGURPRONOMEN = {"ihm", "ihn", "ihr", "ihnen", "sich", "ihnen", "mir", "mich", "dir", "dich", "uns", "euch", "sie", "er", "es"}
STOPP = {"der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "einem", "einer", "eines", "er", "sie", "es", "ihn", "ihm", "ihr", "ihnen", "sich", "ich", "du",
         "wir", "man", "mich", "mir", "dich", "dir", "uns", "euch", "sein", "seine", "seinen", "seinem", "seiner", "seines", "ihre", "ihren", "ihrem", "ihrer", "ihres",
         "mein", "meine", "dein", "deine", "unser", "unsere", "dieser", "diese", "dieses", "diesen", "diesem", "jener", "jene", "jenes", "was", "wer", "wie", "wo",
         "alle", "alles", "allen", "etwas", "jemand", "war", "waren", "ist", "sind", "wird", "werden", "wurde", "wurden", "hatte", "hatten", "hat", "haben", "gewesen",
         "worden", "bin", "bist", "und", "oder", "aber", "doch", "sondern", "dass", "ob", "wenn", "auch", "nur", "so", "sehr", "ganz", "gar", "ja", "zu", "mit", "nach",
         "von", "für", "selbst", "eben", "wohl", "mal", "hier", "dort", "dabei", "damit", "dazu", "darauf", "daran", "darin", "immer"} | RAUM_PRAEP
_WORT = re.compile(r"[A-Za-zÄÖÜäöüß]+")


def woerter(satz):
    """[(von, bis, wort)] – Stellen im Satz."""
    return [(m.start(), m.end(), m.group(0)) for m in _WORT.finditer(satz)]


def _ganzes_wort(satz, von, laenge):
    bis = von + laenge
    while bis < len(satz) and _WORT.fullmatch(satz[bis]):
        bis += 1
    while von > 0 and _WORT.fullmatch(satz[von - 1]):
        von -= 1
    return von, bis


def _stellen(satz, liste):
    """Stellen, an denen studio/geschichte._treffer() ein Wort der Liste findet (Wortanfang, auch mehrere Woerter)."""
    t = G._klein(satz)
    out = []
    for w in liste:
        pos = t.find(" " + w)
        while pos >= 0:
            out.append(_ganzes_wort(satz, pos, len(w)))
            pos = t.find(" " + w, pos + 1)
    return out


def belege_schluesselwoerter(m):
    """Belege fuer die Analyse studio/geschichte.py: [{"satz", "von", "bis", "wort", "zweck"}] – nur fuer Entscheidungen, die im Modell stehen."""
    out = []
    saetze = {s["id"]: s["text"] for s in m["quelle"]["saetze"]}

    def merke(sid, stellen, zweck):
        for von, bis in stellen:
            out.append({"satz": sid, "von": von, "bis": bis, "wort": saetze[sid][von:bis], "zweck": zweck})

    namen = {rolle: f.get("name_im_text") for rolle, f in m["figuren"].items() if f.get("name_im_text")}
    for sz in m["szenen"]:
        ort = G.ORTE.get(sz["ort"], {"namen": [], "stimmung": []})
        wetter = next((ws for ws, w in G.WETTER if w == sz["umgebung"].get("wetter")), [])
        monster = {r: m["figuren"][r]["monster"] for r in sz["figuren"] if m["figuren"].get(r, {}).get("art") == "monster"}
        for j, beat in enumerate(sz["beats"]):
            sid, s = beat["satz"], saetze[beat["satz"]]
            merke(sid, _stellen(s, ort["namen"] + ort["stimmung"]), "ort")
            merke(sid, _stellen(s, wetter), "wetter")
            for name in namen.values():
                merke(sid, [(x.start(), x.end()) for x in re.finditer(re.escape(name), s)], "figur")
            for mon in monster.values():
                merke(sid, _stellen(s, G.MONSTER.get(mon, [])), "figur")
            for b in [x for x in sz["bewegungen"] if x["beat"] == j]:
                rolle = b["figur"]
                if rolle in monster:
                    ziel = "bewegen" if b["art"] == "bewegen" else b.get("name")
                    for ws, geste in G.MONSTER_AKTION.get(monster[rolle], []):
                        if geste == ziel:
                            merke(sid, _stellen(s, ws), "bewegung")
                else:
                    for ws, a in G.KIND_AKTION:
                        if a["art"] == b["art"] and a.get("name") == b.get("name"):
                            merke(sid, _stellen(s, ws), "bewegung")
            for a in [x for x in sz["ausdruecke"] if x["beat"] == j]:
                tabelle = G.MONSTER_AUSDRUCK.get(monster.get(a["figur"]), []) if a["figur"] in monster else G.KIND_AUSDRUCK
                for ws, name in tabelle:
                    if name == a["ausdruck"]:
                        merke(sid, _stellen(s, ws), "ausdruck")
            for t in [x for x in sz["ton"] if x["beat"] == j]:
                for ws, effekt in G.TOENE:
                    if effekt == t["art"]:
                        for w in ws:
                            pos = s.lower().find(w)
                            if pos >= 0:
                                merke(sid, [_ganzes_wort(s, pos, len(w))], "ton")
    eindeutig = {(b["satz"], b["von"], b["bis"], b["zweck"]): b for b in out}
    return sorted(eindeutig.values(), key=lambda b: (b["satz"], b["von"], b["zweck"]))


def luecken(m, schritt=None):
    """Befunde zu allem, was im Text steht und keine Entscheidung ausgeloest hat; dazu Kennzahlen in m["verstaendnis"]["abdeckung"]."""
    out, je_satz = [], []
    belege = {}
    for b in m["verstaendnis"].get("belege", []):
        belege.setdefault(b["satz"], []).append(b)
    wirkung = {}
    for sz in m["szenen"]:
        for j, beat in enumerate(sz["beats"]):
            wirkung[beat["satz"]] = (sz["id"], [x for x in sz["bewegungen"] if x["beat"] == j], [x for x in sz["ausdruecke"] if x["beat"] == j],
                                     [x for x in sz["ton"] if x["beat"] == j])

    def melde(regel, stufe, text, sid, worte):
        out.append(befund.neu(regel, stufe, text, schritt=schritt, quelle=QUELLE, ort={"satz": sid, "szene": wirkung.get(sid, (None,))[0]}, messwert={"woerter": worte}))

    for s in m["quelle"]["saetze"]:
        sid, text = s["id"], s["text"]
        bl = belege.get(sid, [])
        zweck = lambda v, b_: next((x["zweck"] for x in bl if x["von"] < b_ and v < x["bis"]), None)
        ws = woerter(text)
        klein = [w.lower() for _, _, w in ws]
        szene, bew, ausdr, ton = wirkung.get(sid, (None, [], [], []))
        handlung = [x for x in bew if x["art"] != "erscheinen"]
        erledigt, inhalt_alle, inhalt_frei, zeit = set(), [], [], []
        for i, (von, bis, w) in enumerate(ws):
            k = klein[i]
            if zweck(von, bis):
                continue
            if k in VERNEINUNG:
                melde("geschichte.verneinung", "fehler", f"Verneinung '{w}' im Satz „{text}“ hat keine Entscheidung beeinflusst", sid, [w])
                erledigt.add(i)
            elif k in UMKEHR:
                melde("geschichte.reihenfolge", "fehler", f"'{w}' kann die Reihenfolge der Ereignisse umkehren; gezeigt wird die Reihenfolge des Textes („{text}“)", sid, [w])
                erledigt.add(i)
            elif k in ABSICHT and handlung:
                melde("geschichte.absicht", "fehler", f"'{w}' (Absicht, Versuch oder Moeglichkeit) – trotzdem wird "
                                                      f"{', '.join(x.get('name') or x['art'] for x in handlung)} als geschehen gezeigt („{text}“)", sid, [w])
                erledigt.add(i)
            elif k in RICHTUNG or (k == "nach" and i + 1 < len(ws) and klein[i + 1] in ("links", "rechts", "oben", "unten", "vorn", "hinten")):
                if k == "nach":
                    continue
                melde("geschichte.richtung", "fehler", f"Richtungsangabe '{w}' hat keine Entscheidung ausgeloest („{text}“)"
                      + (f" – die Richtung von {', '.join(x['figur'] + ':' + x['art'] for x in bew if x.get('richtung'))} ist eine Annahme" if any(x.get("richtung") for x in bew) else ""),
                      sid, [w])
                erledigt.add(i)
            elif k in RAUM_PRAEP:
                ziel = None
                for n in range(i + 1, min(i + 5, len(ws))):
                    v2, b2, w2 = ws[n]
                    z2 = zweck(v2, b2)
                    if klein[n] in FIGURPRONOMEN and n <= i + 2:
                        ziel = ("figur", n)
                        break
                    if z2 == "figur":
                        ziel = ("figur", n)
                        break
                    if w2[0].isupper():
                        ziel = (z2 or "frei", n)
                        break
                    if klein[n] in RAUM_PRAEP or klein[n] in ("und", "oder", "aber"):
                        break
                if ziel is None:
                    continue
                phrase = text[von:ws[ziel[1]][1]]
                if ziel[0] == "figur" and k not in ("zu", "bei", "mit", "von", "vom", "zum", "zur", "beim", "in", "im", "ins", "aus", "durch", "um", "gegen", "an", "am", "ans"):
                    melde("geschichte.raumbezug", "fehler", f"raeumliche Beziehung „{phrase}“ zwischen Figuren hat keine Entscheidung ausgeloest („{text}“)", sid, [phrase])
                    erledigt.update(range(i, ziel[1] + 1))
                elif ziel[0] == "frei":
                    melde("geschichte.ortsangabe", "hinweis", f"Ortsangabe „{phrase}“ hat keine Entscheidung ausgeloest („{text}“)", sid, [phrase])
                    erledigt.update(range(i, ziel[1] + 1))
        for i, (von, bis, w) in enumerate(ws):
            k = klein[i]
            if k in STOPP and k not in ZEIT:
                continue
            if k in ZEIT:
                if not zweck(von, bis) and i not in erledigt:
                    zeit.append(w)
                continue
            if k in VERNEINUNG or k in UMKEHR or k in ABSICHT or k in RICHTUNG:
                if i not in erledigt and not zweck(von, bis):
                    inhalt_alle.append(w)
                    inhalt_frei.append(w)
                else:
                    inhalt_alle.append(w)
                continue
            inhalt_alle.append(w)
            if not zweck(von, bis):
                inhalt_frei.append(w)
        rest_i = [i for i, (v_, b_, w) in enumerate(ws) if w in inhalt_frei and i not in erledigt and not zweck(v_, b_)]
        haupt = [ws[i][2] for i in rest_i if i > 0 and ws[i][2][0].isupper()]         # Grossschreibung = Hauptwort (am Satzanfang nicht entscheidbar)
        rest = [ws[i][2] for i in rest_i if ws[i][2] not in haupt]
        if haupt:
            melde("geschichte.hauptwort_ungenutzt", "fehler", f"Hauptwort ohne Wirkung: {', '.join(haupt)} – ein Wesen, Gegenstand oder Ereignis der Geschichte kommt im Film nicht vor "
                                                              f"(„{text}“)", sid, haupt)
        if zeit:
            melde("geschichte.zeitangabe", "hinweis", f"Zeit- oder Ursachenwort {', '.join(repr(w) for w in zeit)} nicht ausgewertet – gezeigt wird die Reihenfolge des Textes", sid, zeit)
        if rest:
            melde("geschichte.inhalt_ungenutzt", "hinweis", f"ohne Wirkung: {', '.join(rest)} („{text}“)", sid, rest)
        if not handlung and not ausdr and not ton and not any(x["art"] == "erscheinen" for x in bew) and not any(b["zweck"] == "wetter" for b in bl):
            melde("geschichte.satz_ohne_wirkung", "hinweis", f"der Satz loest ausser Sprechtext und Einstellung nichts aus: „{text}“", sid, [])
        je_satz.append({"satz": sid, "inhaltswoerter": len(inhalt_alle), "ohne_wirkung": len(inhalt_frei), "woerter_ohne_wirkung": inhalt_frei})
    n, frei = sum(x["inhaltswoerter"] for x in je_satz), sum(x["ohne_wirkung"] for x in je_satz)
    m["verstaendnis"]["abdeckung"] = {"inhaltswoerter": n, "mit_wirkung": n - frei, "anteil_mit_wirkung": round((n - frei) / n, 3) if n else None, "je_satz": je_satz,
                                      "hinweis": "Anteil der Inhaltswoerter, die irgendeine Entscheidung ausgeloest haben – eine Untergrenze fuer Auslassungen, kein Mass fuer Verstaendnis"}
    return out
