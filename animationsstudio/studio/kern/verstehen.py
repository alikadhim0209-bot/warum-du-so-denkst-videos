"""Geschichtenverstaendnis (Auftrag 14): Text -> Wesen und Ereignisse. Reines Python; das Grammatikmodell ist austauschbar.

    v = verstehe(text)                       # nimmt das beste verfuegbare Verfahren
    v = verstehe(text, verfahren="grammatik")

VERFAHREN (Entscheidung Auftrag 14, begruendet in docs/16_ABSCHLUSSDOKUMENTATION.md):
    grammatik   spaCy mit dem deutschen Modell de_core_news_md: zerlegt jeden Satz in Teilsaetze mit Subjekt, Praedikat, Objekten,
                Umstandsangaben, Verneinung und Nebensatz-Art. Laeuft auf dem eigenen Rechner, kostet nichts, liefert bei gleichem
                Text immer dasselbe. Die BEDEUTUNG (was ein Verb fuer die Buehne heisst) kommt aus studio/kern/lexikon.py.
    extern      eine fertige Datei im selben Format (z. B. von einem grossen Sprachmodell erzeugt): wird geprueft, nicht geglaubt –
                jedes Ereignis muss Woerter des Satzes als Beleg nennen (pruefe_extern()).
    woerter     Rueckfall ohne Grammatikmodell: die alte Wortlisten-Analyse (studio/geschichte.py) als Ereignisse, dazu Richtungen
                und Verneinungen ueber einfache Muster. Deutlich schwaecher; die Lueckenpruefung meldet, was fehlt.

ERGEBNIS
    {"verfahren": ..., "saetze": [{"id", "absatz", "text"}],
     "wesen": {"kind": {"art": "mensch", "name": "Jonas", "genus": "m", "nennungen": 5}, "krampus": {"art": "monster", "monster": "Krampus"}},
     "ereignisse": [{"id": "e03", "satz": "s02", "folge": 1, "typ": "auftritt", "art": "hervor", "wer": "krampus",
                     "von": {"relation": "hinter", "ding": "haus"}, "richtung": None, "bezug": None, "weise": [], "verneint": False,
                     "modal": None, "zeit": None, "belege": [[von, bis], ...]}],
     "orte": [{"satz": "s01", "ort": "dorfstrasse_nacht", "woerter": ["Dorf"]}], "zeit": "nacht" | "tag" | None,
     "offen": [{"satz", "wort", "grund"}]}
Jedes Ereignis traegt, was der TEXT sagt. Fehlt eine Angabe (Richtung, Ort), bleibt das Feld None – die Regie entscheidet dann und
kennzeichnet es als Annahme. Verneinte Ereignisse (verneint=True) und nur Beabsichtigtes (modal) werden nicht als geschehen inszeniert.
"""
import json
import re

from . import lexikon as L

try:
    from .. import geschichte as G
except ImportError:                                   # ohne Paket
    import geschichte as G  # type: ignore

_NLP = None
MODELL = "de_core_news_md"
ZITAT = re.compile(r"[„\"»]([^“\"«”]+)[“\"«”]")
FEIN = {"kind", "junge", "bub", "mädchen", "bursche", "knabe", "kleine"}          # Umschreibungen der Hauptfigur


def grammatik_verfuegbar():
    try:
        _nlp()
        return True
    except Exception:
        return False


def _nlp():
    global _NLP
    if _NLP is None:
        import spacy
        _NLP = spacy.load(MODELL)
    return _NLP


def verstehe(text, verfahren="auto", extern=None):
    if verfahren == "extern" or (verfahren == "auto" and extern):
        # Schnittstelle fuer eine Analyse von aussen (z. B. ein Sprachmodell): gleiches Schema, wird GEPRUEFT. Faellt sie durch, gilt der Rueckfall.
        fehler = pruefe_extern(extern, text) if extern else ["keine externe Analyse uebergeben"]
        if not fehler:
            v = json.loads(json.dumps(extern))
            for i, e in enumerate(v["ereignisse"]):
                for feld, standard in STANDARD.items():
                    e.setdefault(feld, json.loads(json.dumps(standard)))
            v["verfahren"] = "extern (" + str(v.get("verfahren", "unbekannt")) + ")"
            for feld, standard in (("wesen", {}), ("orte", []), ("zeit", None), ("offen", [])):
                v.setdefault(feld, standard)
            return v
        v = verstehe(text, "auto")
        v["extern_abgelehnt"] = fehler
        v["offen"].append({"satz": None, "wort": None, "grund": "externe Analyse abgelehnt (" + "; ".join(fehler[:4]) + ") – Rueckfall auf " + v["verfahren"]})
        return v
    if verfahren in ("auto", "grammatik"):
        if grammatik_verfuegbar():
            return _Grammatik(text).ergebnis()
        if verfahren == "grammatik":
            raise RuntimeError(f"Grammatikmodell {MODELL} nicht installiert (pip install spacy; python -m spacy download {MODELL})")
    v = _woerter(text)
    for e in v["ereignisse"]:                                         # gleiches Schema wie das Grammatikverfahren: fehlende Wahlfelder mit Standardwerten
        for feld, standard in STANDARD.items():
            e.setdefault(feld, json.loads(json.dumps(standard)))
    return v


# ====================================================================== Verfahren "grammatik"
def _lemma(tok):
    """(Grundform, Vorsilbe) eines Verbs – ueber das Modell, die Stammliste und abtrennbare Vorsilben."""
    w, l = tok.text.lower(), tok.lemma_.lower()
    for kandidat in (l, L.STAEMME.get(w), w):
        if kandidat and (kandidat in L.VERBEN or kandidat in L.MODAL):
            return kandidat, None
    for k in _regelformen(w):
        if k in L.VERBEN:
            return k, None
    for quelle in (l, w):
        for p in sorted(L.PARTIKEL, key=len, reverse=True):
            if quelle.startswith(p) and len(quelle) > len(p) + 3:
                rest = quelle[len(p):]
                rest = rest[2:] if rest.startswith("ge") and len(rest) > 5 else rest
                for k in (rest, L.STAEMME.get(rest), L.STAEMME.get("ge" + rest), rest[:-1] + "en" if rest.endswith("t") else None,
                          rest + "n" if rest.endswith("e") else None, rest[:-2] + "en" if rest.endswith("te") else None):
                    if k and k in L.VERBEN:
                        return k, p
    if w.startswith("ge") and w.endswith("t") and w[2:-1] + "en" in L.VERBEN:
        return w[2:-1] + "en", None
    return l, None


def _regelformen(w):
    """Moegliche Grundformen einer regelmaessig gebeugten Form: stampfte -> stampfen, flatterte -> flattern, rennt -> rennen."""
    out = []
    for endung in ("test", "tet", "ten", "te", "st", "t", "e"):
        if w.endswith(endung) and len(w) > len(endung) + 2:
            stamm = w[:-len(endung)]
            out += [stamm + "en", stamm + "n", stamm + "eln", stamm + "ern"]
    return out


def _ist_verb(t):
    """Verb laut Modell – oder ein klein geschriebenes Wort, das das Modell verkannt hat, obwohl es eine bekannte Verbform ist ('erschrak')."""
    if t.pos_ in ("VERB", "AUX"):
        return True
    return t.text.islower() and t.pos_ in ("PROPN", "NOUN", "X", "ADJ", "ADV") and t.text not in L.STEIGERUNG and t.text not in L.GEFUEHL \
        and t.text not in L.WEISE_TEMPO and (t.text in L.STAEMME or _lemma(t)[0] in L.VERBEN)


def _ist_finit(t):
    return "Fin" in t.morph.get("VerbForm") or (t.pos_ not in ("VERB", "AUX") and _ist_verb(t))


def saetze(text):
    """Saetze der Geschichte: [(Absatz, Satz)]. Wie studio/geschichte.saetze, aber woertliche Rede bleibt ganz: ein Satzzeichen IN der Rede
    beendet den Satz nicht, und das Schlusszeichen der Rede bleibt erhalten („Komm herein!“, rief sie.)."""
    out = []
    for a, absatz in enumerate(p_ for p_ in re.split(r"\n\s*\n", text.strip()) if p_.strip()):
        absatz = " ".join(absatz.split())
        start, i, rede = 0, 0, False
        while i < len(absatz):
            c = absatz[i]
            if c in "„»":
                rede = True
            elif c in "“«”":
                rede = False
            elif c == '"':
                rede = not rede
            if c in ".!?…":
                j = i + 1
                while j < len(absatz) and absatz[j] in ".!?…":
                    j += 1
                schluss = j < len(absatz) and absatz[j] in "“«”\""
                if rede and not schluss:
                    i = j
                    continue                                              # Satzzeichen mitten in der Rede
                if schluss:
                    j += 1
                    rede = False
                    rest = absatz[j:].lstrip()
                    if rest[:1] == "," or rest[:1].islower():              # Begleitsatz folgt: „...!“, rief sie.
                        i = j
                        continue
                out.append((a, absatz[start:j].strip()))
                start = i = j
                continue
            i += 1
        if absatz[start:].strip():
            out.append((a, absatz[start:].strip()))
    return out


class _Grammatik:
    def __init__(self, text):
        self.text = text
        self.saetze = [{"id": f"s{i + 1:02d}", "absatz": a, "text": s} for i, (a, s) in enumerate(saetze(text))]
        self.docs = {}
        self.zitate = {}
        for s in self.saetze:
            roh = s["text"]
            zit = ZITAT.findall(roh)
            self.zitate[s["id"]] = zit
            # woertliche Rede wird fuer die Grammatik ausgeblendet (gleich viele Leerzeichen: die Fundstellen im Satz bleiben gueltig) –
            # sonst haelt das Modell Woerter der Rede fuer Subjekt oder Verb des Begleitsatzes („Lauf!“, rief die Mutter.)
            self.docs[s["id"]] = _nlp()(ZITAT.sub(lambda m_: " " * len(m_.group(0)), roh) if zit else roh)
        self.wesen, self.alias, self.ereignisse, self.orte, self.offen = {}, {}, [], [], []
        self.zeit = None
        self._wesen_sammeln()
        self.beiwort = {}                        # Wort, das das Modell faelschlich fuer das Subjekt hielt (Token-Nummer des echten Subjekts -> Token)
        self.letzte = []                         # zuletzt genannte Wesen (juengstes zuerst)
        self.subjekt_davor = None
        for s in self.saetze:
            self._satz(s)

    # ------------------------------------------------------------ Wesen
    def _wesen_sammeln(self):
        namen = {}
        for sid, doc in self.docs.items():
            for i, t in enumerate(doc):
                k = t.text.lower()
                if k in L.MONSTER:
                    m = L.MONSTER[k]
                    self.wesen.setdefault(m.lower(), {"art": "monster", "monster": m, "genus": L.MONSTER_GENUS[m], "nennungen": 0})["nennungen"] += 1
                elif t.text[0].isupper() and k not in L.DINGE and k not in L.UMGEBUNG and k not in L.MENSCHEN and k not in L.UNBESTIMMT and len(k) > 2 \
                        and not any(k in v for v in L.ORTE.values()) and not any(k in v for v in L.ORT_STIMMUNG.values()) \
                        and (t.pos_ == "PROPN" or t.ent_type_ == "PER") and t.dep_ in ("sb", "oa", "da", "nk", "pnc", "ROOT", "cj", "app", "ag"):
                    namen[t.text] = namen.get(t.text, 0) + 1
        menschen = [n for n, _ in sorted(namen.items(), key=lambda x: -x[1])]
        for j, n in enumerate(menschen):
            rolle = "kind" if j == 0 else f"mensch{j + 1}"
            self.wesen[rolle] = {"art": "mensch", "name": n, "genus": None, "nennungen": namen[n]}
            self.alias[n.lower()] = rolle
        for sid, doc in self.docs.items():                     # Nachtrag mit Gedankenstrich: "eine Frau in Weiss ... – die Mittagsfrau"
            m_ = re.search(r"[–—-]\s*(?:der|die|das|ein|eine)\s+(\w+)\s*[.!]?\s*$", doc.text)
            if m_ and m_.group(1).lower() in L.MONSTER:
                rolle = L.MONSTER[m_.group(1).lower()].lower()
                for t in doc:
                    k = t.text.lower()
                    if t.idx >= m_.start():
                        break
                    if t.pos_ in ("NOUN", "PROPN") and (k in L.MENSCHEN or k in L.UNBESTIMMT) and k not in FEIN and k not in self.alias:
                        self.alias[k] = rolle
                        break
        for sid, doc in self.docs.items():                     # Menschen ohne Namen ("das Kind", "die Mutter")
            for t in doc:
                k = t.text.lower()
                if k in L.MENSCHEN and t.pos_ in ("NOUN", "PROPN"):
                    if k in FEIN:
                        if "kind" not in self.wesen:
                            self.wesen["kind"] = {"art": "mensch", "name": None, "genus": L.MENSCHEN[k], "nennungen": 0, "umschreibung": t.text}
                        self.alias[k] = "kind"
                        self.wesen["kind"]["nennungen"] += 0 if self.wesen["kind"].get("name") else 1
                    elif k not in self.alias:
                        rolle = "kind" if "kind" not in self.wesen else f"mensch{sum(1 for w in self.wesen.values() if w['art'] == 'mensch') + 1}"
                        self.wesen[rolle] = {"art": "mensch", "name": None, "genus": L.MENSCHEN[k], "nennungen": 1, "umschreibung": t.text}
                        self.alias[k] = rolle
        self.monster = [r for r, w in self.wesen.items() if w["art"] == "monster"]

    def _bekannt(self, t):
        k = t.text.lower()
        return k in L.MONSTER or k in self.alias or k in L.UMGEBUNG or k in L.UNBESTIMMT or k in L.DINGE or k in L.PRONOMEN or k in L.MENSCHEN

    def _unbestimmt(self, tok):
        """'die Gestalt', 'das Wesen', 'etwas': das (zuletzt genannte) Monster – gibt es keines, ein unbekanntes Wesen."""
        for r in self.letzte:
            if self.wesen[r]["art"] == "monster":
                return r
        if self.monster:
            return self.monster[0]
        self.wesen.setdefault("wesen", {"art": "monster", "monster": None, "genus": L.UNBESTIMMT.get(tok.text.lower(), "n"), "nennungen": 0,
                                        "umschreibung": tok.text})["nennungen"] += 1
        self.monster = ["wesen"]
        return "wesen"

    def _wer(self, tok, klausel_subjekt=None, als_subjekt=False):
        """Welches Wesen meint dieses Wort? (Name, Monster, Umschreibung, Fuerwort) – sonst None."""
        if tok is None:
            return None
        k = tok.text.lower()
        if k in L.MONSTER:
            return L.MONSTER[k].lower()
        if k in self.alias:
            return self.alias[k]
        if k in L.UNBESTIMMT and tok.pos_ in ("NOUN", "PRON", "PROPN", "ADJ", "ADV", "DET") and (k not in ("schatten", "ding", "etwas") or als_subjekt):
            return self._unbestimmt(tok)
        if k in L.PRONOMEN and tok.pos_ in ("PRON", "DET"):
            genus, _ = L.PRONOMEN[k]
            if genus == "refl":
                return klausel_subjekt
            if k == "es" and als_subjekt and not any(self._passt(r, "n") for r in self.letzte):
                return None                                           # "Es war spaet": kein Wesen
            kandidaten = [r for r in self.letzte if r != klausel_subjekt or als_subjekt]
            if als_subjekt and self.subjekt_davor and self._passt(self.subjekt_davor, genus):
                return self.subjekt_davor                              # ein Fuerwort als Subjekt meint zuerst das Subjekt davor
            for r in kandidaten:
                if self._passt(r, genus):
                    return r
            return kandidaten[0] if kandidaten and genus != "pl" else None
        return None

    def _passt(self, rolle, genus):
        g = self.wesen[rolle].get("genus")
        return g is None or genus in ("pl",) or g in genus

    def _merke(self, rolle, tok=None):
        if rolle is None:
            return
        if tok is not None and self.wesen[rolle].get("genus") is None and tok.text.lower() in L.PRONOMEN:
            g = L.PRONOMEN[tok.text.lower()][0]
            if g in ("m", "f", "n"):
                self.wesen[rolle]["genus"] = g
        if rolle in self.letzte:
            self.letzte.remove(rolle)
        self.letzte.insert(0, rolle)

    # ------------------------------------------------------------ Satz -> Teilsaetze
    def _satz(self, s):
        doc = self.docs[s["id"]]
        finit = [t for t in doc if _ist_verb(t) and _ist_finit(t)]
        if not finit:
            finit = [t for t in doc if _ist_verb(t)][:1]
        if not finit:                                                 # Satz ohne Verb ("Stille.")
            self._ohne_verb(s, doc)
            return
        kopf_von = {}
        for t in doc:
            x = t
            while x not in finit and x.head.i != x.i:
                x = x.head
            kopf_von[t.i] = (x if x in finit else finit[0]).i
        klauseln = []
        for f in finit:
            teile = [t for t in doc if kopf_von[t.i] == f.i]
            klauseln.append(self._klausel(s, doc, f, teile, finit))
        # Subjekt erben: "erschrak UND rannte davon"
        nach_kopf = {k["finit"].i: k for k in klauseln}
        for k in klauseln:
            if k["subjekt_tok"] is None and not k["expletiv"]:
                x = k["finit"]
                while x.dep_ in ("cj", "cd") and x.head.i != x.i:
                    x = x.head
                    if x.i in nach_kopf and nach_kopf[x.i]["subjekt_tok"] is not None:
                        k["subjekt_tok"], k["geerbt"] = nach_kopf[x.i]["subjekt_tok"], True
                        break
        # Reihenfolge der Ereignisse nach den Zeitangaben
        for k in klauseln:
            eltern = k["finit"].head
            while eltern.i not in nach_kopf and eltern.head.i != eltern.i:
                eltern = eltern.head
            k["eltern"] = nach_kopf.get(eltern.i) if eltern.i != k["finit"].i else None
        ordnung = []
        for k in sorted(klauseln, key=lambda k: k["finit"].i):
            ordnung.append(k)
        for k in list(ordnung):
            if k["konj"] in ("nachdem",) and k["eltern"] in ordnung and ordnung.index(k) > ordnung.index(k["eltern"]):
                ordnung.remove(k); ordnung.insert(ordnung.index(k["eltern"]), k)          # "Y, nachdem X": X zuerst
            if k["konj"] == "bevor" and k["eltern"] in ordnung and ordnung.index(k) < ordnung.index(k["eltern"]):
                ordnung.remove(k); ordnung.insert(ordnung.index(k["eltern"]) + 1, k)      # "Bevor X, Y": Y zuerst
        erstes = None
        for k in sorted(klauseln, key=lambda k: k["finit"].i):       # in TEXTreihenfolge deuten (Fuerwoerter), in ZEITreihenfolge nummerieren
            folge = ordnung.index(k)
            neu = self._deute(s, doc, k, folge)
            for e in neu:
                if k["konj"] in ("waehrend",) and k["eltern"] and k["eltern"].get("ereignisse"):
                    e["zeit"] = {"rel": "waehrend", "zu": k["eltern"]["ereignisse"][0]}
                elif k["konj"] == "bis" and k["eltern"] and k["eltern"].get("ereignisse"):
                    e["zeit"] = {"rel": "beendet", "zu": k["eltern"]["ereignisse"][0]}
                elif k["konj"] in ("als", "nachdem", "bevor", "weil") and k["eltern"]:
                    e["zeit"] = {"rel": k["konj"], "zu": None}
            k["ereignisse"] = [e["id"] for e in neu]
            if neu and erstes is None:
                erstes = neu[0]
        for k in klauseln:                                           # Nebensatz stand VOR dem Hauptsatz: Bezug nachtragen
            if k["konj"] in ("waehrend", "bis") and k["eltern"] and k["eltern"].get("ereignisse"):
                for eid in k["ereignisse"]:
                    e = next(x for x in self.ereignisse if x["id"] == eid)
                    e["zeit"] = {"rel": "waehrend" if k["konj"] == "waehrend" else "beendet", "zu": k["eltern"]["ereignisse"][0]}

    def _klausel(self, s, doc, f, teile, finit):
        haupt, modal, kette = f, None, [f]
        lem, vorsilbe = _lemma(f)
        while True:                                                   # "war gelaufen", "wollte fliehen", "begann zu rennen"
            kinder = [c for c in haupt.children if _ist_verb(c) and c not in finit and c.dep_ in ("oc", "pd", "mo", "svp", "re", "cj")]
            l0, _ = _lemma(haupt)
            if kinder and (haupt.pos_ == "AUX" or l0 in L.MODAL or l0 in ("sein", "haben", "werden", "bleiben", "beginnen")):
                if l0 in L.MODAL:
                    modal = L.MODAL[l0]
                haupt = kinder[0]
                kette.append(haupt)
            else:
                break
        lem, vorsilbe = _lemma(haupt)
        l_fin, _ = _lemma(f)
        partikel = [c.text.lower() for v in kette for c in v.children if c.dep_ == "svp"] + ([vorsilbe] if vorsilbe else [])
        if l_fin == "bleiben" and (lem == "stehen" or "stehen" in partikel):
            lem, partikel = "stehenbleiben", [p for p in partikel if p != "stehen"]
        for p_ in list(partikel):                                     # "stand ... auf" -> aufstehen, "drehte sich um" -> umdrehen
            if p_ + lem in L.VERBEN:
                lem = p_ + lem
        subj = next((c for v in kette for c in v.children if c.dep_ == "sb"), None) or next((t for t in teile if t.dep_ == "sb" and not _ist_verb(t)), None)
        if subj is None:                                              # das Modell hat kein Subjekt markiert ("Jonas erschrak", "Etwas klopfte")
            for c in sorted(set(c for v in kette for c in v.children) | set(teile), key=lambda c: c.i):
                kk = c.text.lower()
                if c.dep_ in ("oa", "da", "op", "svp", "ng", "cd", "cj", "punct") or c.pos_ in ("ADP", "PUNCT", "CCONJ", "SCONJ", "DET") or _ist_verb(c) \
                        or c.head.pos_ == "ADP" or (f.dep_ == "cj" and c.i > f.i):          # kein Subjekt aus einer Praepositionalgruppe; "X und fiel in den Schnee"
                    continue
                if kk in L.MONSTER or kk in self.alias or kk in L.UMGEBUNG or kk in L.UNBESTIMMT or (kk in L.PRONOMEN and L.PRONOMEN[kk][1] == "sb") \
                        or (kk in L.DINGE and c.pos_ == "NOUN"):
                    subj = c
                    break
        objekt_ersatz = None
        vorn = min(teile, key=lambda t: t.i) if teile else None
        if vorn is not None and vorn.text.lower() in ("etwas", "jemand", "irgendetwas") and vorn.dep_ not in ("oa", "da") and (subj is None or subj.i != vorn.i):
            objekt_ersatz, subj = subj, vorn                          # "Etwas packte Jonas": das Modell haelt Jonas fuer das Subjekt
        if subj is not None and not self._bekannt(subj):              # "Dichter Nebel zog": das Modell haelt "Dichter" fuer das Subjekt
            ersatz = next((c for c in subj.children if c.dep_ in ("nk", "app", "cj") and self._bekannt(c)), None)
            if ersatz is not None:
                self.beiwort[ersatz.i] = subj
                subj = ersatz
        konj = next((L.KONJUNKTION.get(c.text.lower()) for v in kette for c in v.children if c.dep_ in ("cp", "mo") and c.pos_ == "SCONJ"), None)
        erste = min(teile, key=lambda t: t.i) if teile else f
        if konj is None and erste.text.lower() in L.KONJUNKTION and erste.pos_ in ("SCONJ", "ADV", "CCONJ") and erste.text.lower() not in ("da",):
            konj = L.KONJUNKTION[erste.text.lower()]
        neg_verb = any(c.dep_ == "ng" or c.text.lower() in ("nie", "niemals") for v in kette for c in v.children)
        neg_teil = [t for t in teile if (t.dep_ == "ng" or t.text.lower() in L.VERNEINUNG) and t.head not in kette]
        sondern = next((t for t in teile if t.lemma_.lower() == "sondern"), None)
        plusq = (l_fin in ("sein", "haben")) and haupt is not f and "Past" in f.morph.get("Tense")
        return {"finit": f, "haupt": haupt, "lemma": lem, "lemma_finit": l_fin, "partikel": partikel, "modal": modal, "subjekt_tok": subj, "geerbt": False,
                "konj": konj, "teile": teile, "neg_verb": neg_verb, "neg_teil": neg_teil, "sondern": sondern, "plusq": plusq,
                "expletiv": subj is not None and subj.text.lower() == "es" and subj.pos_ == "PRON", "kette": kette, "objekt_ersatz": objekt_ersatz}

    # ------------------------------------------------------------ Teilsatz -> Ereignisse
    def _neu(self, s, folge, typ, art, wer, belege, **mehr):
        e = {"id": f"e{len(self.ereignisse) + 1:02d}", "satz": s["id"], "folge": folge, "typ": typ, "art": art, "wer": wer, "richtung": None, "von_seite": None,
             "seite": None, "bezug": None, "lage": None, "von": None, "nach": None, "ort": None, "weise": [], "tempo": 0, "verneint": False, "modal": None, "zeit": None,
             "objekt": None, "text": None, "fern": False, "belege": sorted({(t.idx, t.idx + len(t.text)) for t in belege if t is not None})}
        e.update(mehr)
        self.ereignisse.append(e)
        return e

    def _ohne_verb(self, s, doc):
        for t in doc:
            k = t.text.lower()
            if k in L.UMGEBUNG:
                self._neu(s, 0, "umgebung", "da", None, [t], objekt=L.UMGEBUNG[k])
            self._ort(s, t)

    def _ort(self, s, t):
        k = t.text.lower()
        for ort, woerter in L.ORTE.items():
            if k in woerter:
                self.orte.append({"satz": s["id"], "ort": ort, "wort": t.text, "stark": True, "beleg": (t.idx, t.idx + len(t.text))})
        for ort, woerter in L.ORT_STIMMUNG.items():
            if k in woerter or t.lemma_.lower() in woerter:
                self.orte.append({"satz": s["id"], "ort": ort, "wort": t.text, "stark": False, "beleg": (t.idx, t.idx + len(t.text))})
        if k in L.ZEIT_NACHT and self.zeit is None:
            self.zeit = L.ZEIT_NACHT[k]

    def _pp(self, k, verneint):
        """Praepositionalgruppen des Teilsatzes: [(praep, Kernwort, Token der Praeposition)] – ohne den verneinten Teil."""
        out = []
        for t in k["teile"]:
            if t.pos_ == "ADP" and t.text.lower() not in ("zu",) or (t.pos_ == "ADP" and t.dep_ != "pm"):
                kern = next((c for c in t.children if c.dep_ in ("nk", "pnc") and c.pos_ in ("NOUN", "PROPN", "PRON", "ADV", "ADJ")), None)
                if kern is None and t.i + 1 < len(t.doc) and t.doc[t.i + 1].pos_ in ("PRON", "ADV", "NOUN", "PROPN"):
                    kern = t.doc[t.i + 1]
                if kern is not None and t not in verneint and kern not in verneint:
                    praep = t.lemma_.lower() if t.lemma_.lower() in L.RAUM_PRAEP else t.text.lower()
                    praep = {"im": "in", "am": "an", "ins": "in", "ans": "an", "zum": "zu", "zur": "zu", "vom": "von", "beim": "bei", "aufs": "auf",
                             "hinterm": "hinter", "vorm": "vor", "unterm": "unter", "überm": "über", "durchs": "durch"}.get(t.text.lower(), praep)
                    out.append((praep, kern, t))
        return out

    def _deute(self, s, doc, k, folge):
        lem, part, teile = k["lemma"], set(k["partikel"]), k["teile"]
        typ, art = L.VERBEN.get(lem, (None, None))
        # ---- Verneinung: ganzer Teilsatz oder nur ein Teil ("nicht von links, sondern hinter dem Haus hervor")
        verneint_teil = set()
        verneint = k["neg_verb"]
        for n in k["neg_teil"]:
            ziel = n.head
            if k["sondern"] is not None or ziel.pos_ in ("ADP", "ADV", "ADJ"):
                verneint_teil |= set(ziel.subtree) - set(k["sondern"].subtree if k["sondern"] is not None else [])
                verneint_teil.add(n)
                if k["sondern"] is None:
                    verneint = True                                    # "kam nicht von links": ohne Ersatz ist die Handlung so nicht geschehen
            else:
                verneint = True
        if any(t.text.lower() in ("kein", "keine", "keinen", "keinem", "keiner", "niemand", "niemanden", "nirgends", "nie", "niemals") for t in teile):
            verneint = True
        belege = [k["haupt"], k["finit"]] + [t for t in teile if t.dep_ == "svp"] + [t for t in teile if t.dep_ == "ng" or t.text.lower() in L.VERNEINUNG]
        if k["sondern"] is not None:
            belege.append(k["sondern"])
        for t in teile:
            self._ort(s, t)
        subj = k["subjekt_tok"]
        wer = self._wer(subj, als_subjekt=True) if subj is not None else None
        if k["expletiv"] and typ == "umgebung":
            wer = None                                                 # "Es schneite": kein Wesen
        if subj is None and not k["expletiv"] and typ in ("bewegung", "haltung", "gefuehl", "geste", "auftritt", "abgang", "wahrnehmung", "sprechen", "angriff"):
            wer = self.subjekt_davor                                   # Satz ohne Subjekt: es geht um dasselbe Wesen weiter
        if subj is not None and not k["geerbt"]:
            belege.append(subj)
            if subj.i in self.beiwort:
                belege.append(self.beiwort[subj.i])
        pps = self._pp(k, verneint_teil)
        adverbien = [t for t in teile if t.pos_ in ("ADV", "ADJ") and t not in verneint_teil and t not in k["kette"]]
        woerter = {t.text.lower(): t for t in teile if t not in verneint_teil}
        e_liste = []

        def fertig(e):
            e["verneint"], e["modal"] = verneint, k["modal"]
            for wort_, feld_ in (("draußen", "aussen"), ("drinnen", "innen")):
                if wort_ in woerter:
                    e[feld_] = True
                    e["belege"] = sorted(set(map(tuple, e["belege"])) | {(woerter[wort_].idx, woerter[wort_].idx + len(wort_))})
            gleich = next((x for x in e_liste if x["typ"] == e["typ"] and x["art"] == e["art"] and x["wer"] == e["wer"]), None) or \
                next((x for x in self.ereignisse[:-1] if x["satz"] == e["satz"] and x["typ"] == e["typ"] == "haltung" and x["art"] == e["art"] and x["wer"] == e["wer"]), None)
            if gleich is not None and gleich is not e:                    # "stolperte und fiel": ein Ereignis, beide Woerter sind Beleg
                gleich["belege"] = sorted(set(map(tuple, gleich["belege"])) | set(map(tuple, e["belege"])))
                for feld_ in ("nach", "von", "ort", "richtung", "bezug", "lage"):
                    gleich[feld_] = gleich[feld_] or e[feld_]
                self.ereignisse.remove(e)
                return gleich
            if k["plusq"]:
                e["vorzeitig"] = True
            e_liste.append(e)
            return e

        # ---- Subjekt ist kein Wesen: Umgebung, Ding, "es"
        skey = subj.text.lower() if subj is not None else None
        vermutlich = None
        if skey in ("etwas", "jemand", "irgendetwas", "irgendwas") and typ == "geraeusch":      # "Etwas klopfte": die Quelle ist UNBEKANNT – nur eine Vermutung
            vermutlich, wer = wer, None
        if wer is None:
            besitzer = None
            if subj is not None:
                for c in subj.children:
                    if c.text.lower() in L.BESITZ:
                        besitzer = next((r for r in self.letzte if self._passt(r, L.BESITZ[c.text.lower()])), None)
                        belege.append(c)
            praed = next((t for t in teile if t.dep_ == "pd" or (t.pos_ in ("ADJ", "ADV") and t.lemma_.lower() in L.STEIGERUNG)), None)
            fern = any(p == "in" and kern.text.lower() == "ferne" for p, kern, _ in pps) or "fern" in woerter or "weit" in woerter
            fern_bel = [t for p, kern, t in pps if kern.text.lower() == "ferne"] + [kern for p, kern, t in pps if kern.text.lower() == "ferne"]
            if skey in L.UMGEBUNG and (typ in ("umgebung", "zustand", "bewegung", "haltung", "geraeusch") or typ is None):
                was = L.UMGEBUNG[skey]
                aend = art if typ == "umgebung" else ({"beginnen": "beginnen", "enden": "enden"}.get(art, "da") if typ in ("zustand", "haltung") else "ziehen")
                if praed is not None and (praed.lemma_.lower() in L.STEIGERUNG or praed.text.lower() in L.STEIGERUNG):
                    aend = L.STEIGERUNG.get(praed.text.lower()) or L.STEIGERUNG[praed.lemma_.lower()]
                    belege.append(praed)
                for a in adverbien:
                    if a.lemma_.lower() in L.STEIGERUNG or a.text.lower() in L.STEIGERUNG:
                        aend = L.STEIGERUNG.get(a.text.lower()) or L.STEIGERUNG[a.lemma_.lower()]
                        belege.append(a)
                    if a.text.lower() == "immer":
                        belege.append(a)
                e = fertig(self._neu(s, folge, "umgebung", aend, None, belege + fern_bel, objekt=was, fern=fern))
                for p, kern, pt in pps:
                    if kern.text.lower() in L.DINGE and kern.text.lower() != "ferne":
                        e["ort"] = {"relation": p, "ding": L.DINGE[kern.text.lower()]}
                        e["belege"] = sorted(set(e["belege"]) | {(pt.idx, pt.idx + len(pt.text)), (kern.idx, kern.idx + len(kern.text))})
                return e_liste
            if typ == "umgebung" and (k["expletiv"] or subj is None):                 # "Es schneite", "Es donnerte"
                fertig(self._neu(s, folge, "umgebung", "beginnen", None, belege + fern_bel, objekt={"wind": "wind", "regen": "regen", "schnee": "schnee",
                                 "donner": "donner", "blitz": "blitz"}.get(art, art), fern=fern))
                return e_liste
            if typ in ("geraeusch", "geste", "sprechen") or (skey in L.DINGE and typ in ("umgebung", "zustand", "bewegung")):
                ding = L.DINGE.get(skey) if skey else None
                klang = {"rasseln": "kette", "klopfen": "klopfen", "knacken": "knacken", "einschlag": "einschlag", "glocken": "glocken", "kette": "kette",
                         "wind_auf": "wind_auf", "flackern": None, "leuchten": None, "aus": None, "bruellen": "bruellen", "schreien": "schrei"}.get(art, art)
                if typ == "umgebung":
                    e = fertig(self._neu(s, folge, "umgebung", art, None, belege, objekt=L.UMGEBUNG.get(skey, ding)))
                else:
                    e = fertig(self._neu(s, folge, "geraeusch", klang, besitzer or (self._unbestimmt(subj) if skey in L.UNBESTIMMT and not vermutlich else None), belege,
                                         objekt=ding, fern=fern, vermutlich=vermutlich))
                    if "draußen" in woerter:
                        e["fern"] = True
                        e["belege"] = sorted(set(e["belege"]) | {(woerter["draußen"].idx, woerter["draußen"].idx + 7)})
                for p, kern, pt in pps:
                    kk = kern.text.lower()
                    if kk in L.DINGE:
                        e["ort"] = {"relation": p, "ding": L.DINGE[kk]}
                        e["belege"] = sorted(set(e["belege"]) | {(pt.idx, pt.idx + len(pt.text)), (kern.idx, kern.idx + len(kern.text))})
                for a in adverbien:
                    if a.text.lower() in ("leise", "laut", "dumpf", "hell"):
                        e["weise"].append(a.text.lower())
                        e["belege"] = sorted(set(e["belege"]) | {(a.idx, a.idx + len(a.text))})
                return e_liste
            if typ == "zustand":                                                       # "Es war spaet", "Es wurde still"
                wort = praed.text.lower() if praed is not None else None
                if wort in L.ZEIT_NACHT:
                    self.zeit = self.zeit or L.ZEIT_NACHT[wort]
                    fertig(self._neu(s, folge, "zustand", "zeit", None, belege + [praed], objekt=L.ZEIT_NACHT[wort]))
                elif wort in L.STEIGERUNG:
                    fertig(self._neu(s, folge, "umgebung", L.STEIGERUNG[wort], None, belege + [praed], objekt="stille" if wort.startswith("still") else "dunkel"
                                     if "dunk" in wort or "finster" in wort else "kaelte"))
                elif any(t.text.lower() in L.UMGEBUNG for t in teile):
                    u = next(t for t in teile if t.text.lower() in L.UMGEBUNG)
                    fertig(self._neu(s, folge, "umgebung", "da", None, belege + [u], objekt=L.UMGEBUNG[u.text.lower()]))
                return e_liste
            if subj is not None:
                self.offen.append({"satz": s["id"], "wort": subj.text, "grund": "Subjekt ist weder ein Wesen noch ein bekanntes Ding der Umgebung"})
            return e_liste

        # ---- Subjekt ist ein Wesen
        self._merke(wer, subj)
        if not k["geerbt"]:
            self.subjekt_davor = wer
        ist_monster = self.wesen[wer]["art"] == "monster"
        if typ is None:
            self.offen.append({"satz": s["id"], "wort": k["haupt"].text, "grund": f"Verb '{lem}' steht nicht im Lexikon"})
            return e_liste
        # Raumangaben
        richtung = von_seite = seite = None
        bezug = lage = von = nach = ort = None
        for p, kern, pt in pps:
            kk = kern.text.lower()
            ziel = self._wer(kern, klausel_subjekt=wer)
            if kk in L.RICHTUNG:
                if p == "nach":
                    richtung = L.RICHTUNG[kk]
                elif p == "von":
                    von_seite = L.RICHTUNG[kk]
                belege += [pt, kern]
            elif ziel is not None and ziel != wer:
                rel = {"vor": "vor", "hinter": "hinter", "neben": "neben", "zu": "hin", "auf": "hin", "an": "vorbei" if "vorbei" in part or "vorbei" in woerter else "bei",
                       "von": "weg", "bei": "bei", "gegen": "hin", "nach": "folgen", "über": "ueber", "um": "um", "mit": "mit"}.get(p)
                if rel in ("vor", "hinter", "neben", "bei", "ueber", "um", "mit"):
                    lage = {"relation": rel, "zu": ziel}
                elif rel:
                    bezug = {"relation": rel, "zu": ziel}
                if rel:
                    belege += [pt, kern]
                    self._merke(ziel, kern)
                    self._merke(wer)
            elif kk in L.DINGE:
                ding = {"relation": p, "ding": L.DINGE[kk]}
                kette_ = "hervor" in part or "heraus" in part or "hervor" in woerter
                if p in ("aus", "von") or (p == "hinter" and kette_) or (p == "um" and typ in ("bewegung", "auftritt")):
                    von = ding
                elif p in ("zu", "auf", "an", "in", "hinter", "unter", "vor", "neben", "bis", "über", "durch", "entlang", "gegen", "bei", "zwischen"):
                    if typ in ("abgang",) or (typ in ("bewegung",) and p in ("zu", "bis", "hinter", "in", "auf", "an", "gegen")) or typ == "haltung" and art == "fallen":
                        nach = ding
                    else:
                        ort = ding
                belege += [pt, kern]
            elif any(kk in v for v in L.ORTE.values()) or (p == "nach" and kk in ("hause", "haus", "daheim")):
                belege += [pt, kern]
            elif kk in L.GEFUEHL_NOMEN and p in ("vor", "in", "mit", "voller"):
                fertig(self._neu(s, folge, "gefuehl", L.GEFUEHL_NOMEN[kk], wer, [pt, kern]))
        for a in adverbien:
            ak = a.text.lower()
            if ak in L.RICHTUNG and a.head.pos_ != "ADP":
                seite = L.RICHTUNG[ak]
                belege.append(a)
                davon = next((c for c in a.children if c.text.lower() == "davon"), None)
                if davon is not None:
                    belege.append(davon)
                    part.discard("davon")
        dativ = next((t for t in teile if t.dep_ == "da" and t not in verneint_teil), None)
        akk = next((t for t in teile if t.dep_ == "oa" and t not in verneint_teil), None) or k.get("objekt_ersatz")
        if dativ is not None and self._wer(dativ, klausel_subjekt=wer) not in (None, wer):
            z = self._wer(dativ, klausel_subjekt=wer)
            if "nach" in part or "hinterher" in part or art == "folgen" or "nach" in woerter and woerter["nach"].pos_ in ("ADP", "ADV", "PART"):
                bezug = {"relation": "folgen", "zu": z}
                if "nach" in woerter:
                    belege.append(woerter["nach"])
            elif "entgegen" in part or "entgegen" in woerter:
                bezug = {"relation": "hin", "zu": z}
            elif bezug is None and typ in ("bewegung", "geste", "angriff"):
                bezug = {"relation": "hin" if typ != "bewegung" or art in ("naehern", "kommen") else "bei", "zu": z}
            belege.append(dativ)
            self._merke(z, dativ)
            self._merke(wer)
        weise, tempo = [], 0
        for a in adverbien:
            ak, al = a.text.lower(), a.lemma_.lower()
            if ak in L.WEISE_TEMPO or al in L.WEISE_TEMPO:
                tempo += L.WEISE_TEMPO.get(ak, L.WEISE_TEMPO.get(al, 0))
                weise.append(ak)
                belege.append(a)
            if (ak in L.GEFUEHL or al in L.GEFUEHL) and not verneint:
                gef = L.GEFUEHL.get(ak) or L.GEFUEHL[al]
                fertig(self._neu(s, folge, "gefuehl", gef, wer, [a]))
                if ak in L.WEISE_TEMPO:
                    pass
        for t in teile:                                                # "zitternd", "keuchend" als Partizip
            tk = t.text.lower()
            if tk in L.GEFUEHL and t not in adverbien and t not in verneint_teil and t.i != k["haupt"].i:
                fertig(self._neu(s, folge, "gefuehl", L.GEFUEHL[tk], wer, [t]))
        mehr = dict(richtung=richtung, von_seite=von_seite, seite=seite, bezug=bezug, lage=lage, von=von, nach=nach, ort=ort, weise=weise, tempo=tempo)

        # ---- Bedeutung des Verbs mit Vorsilben und Angaben
        if typ == "bewegung":
            if art in ("treten", "kommen"):
                if "hervor" in part or "heraus" in part or (von is not None) or "hervor" in woerter:
                    typ, art = "auftritt", "hervor"
                elif "zurück" in part or "zurück" in woerter:
                    art = "zurueck"
                elif part & {"näher", "heran", "entgegen", "herbei"} or "näher" in woerter or (bezug and bezug["relation"] in ("hin", "folgen")):
                    art = "naehern"
                elif art == "kommen" and (von_seite or seite):
                    typ, art = "auftritt", "seite"
                elif art == "kommen":
                    art = "naehern" if len(self.wesen) > 1 else "gehen"
                else:
                    art = "gehen"
            if art in ("gehen", "stampfen", "schleichen", "schnell_gehen", "rennen", "huepfen", "fliegen", "schweben"):
                if part & {"näher", "heran", "entgegen", "herbei"} or woerter.keys() & {"näher", "heran"}:
                    mehr["bezug"] = bezug or {"relation": "hin", "zu": lage["zu"] if lage else None}
                if part & {"nach", "hinterher"} and bezug is None:
                    mehr["bezug"] = {"relation": "folgen", "zu": None}
                if part & {"davon", "weg", "fort", "los"} or woerter.keys() & {"davon", "weg", "fort"}:
                    if lem == "laufen":
                        art = "rennen"
                    mehr["bezug"] = mehr["bezug"] or {"relation": "weg", "zu": None}
                if part & {"vorbei"} and mehr["bezug"] is None:
                    mehr["bezug"] = {"relation": "vorbei", "zu": None}
                if part & {"zurück"} or "zurück" in woerter:
                    mehr["bezug"] = mehr["bezug"] or {"relation": "zurueck", "zu": None}
            if art == "gehen" and tempo >= 2:
                art = "rennen"
            elif art == "gehen" and tempo == 1:
                art = "schnell_gehen"
            if art == "folgen":
                mehr["bezug"] = bezug if bezug else {"relation": "folgen", "zu": self._wer(akk, klausel_subjekt=wer) if akk is not None else None}
                if akk is not None:
                    belege.append(akk)
            if art == "vorbei":
                art, mehr["bezug"] = "gehen", (dict(bezug, relation="vorbei") if bezug else {"relation": "vorbei", "zu": None})
            if akk is not None and akk.text.lower() in L.DINGE and mehr["nach"] is None and lem in ("erreichen", "betreten", "überqueren"):
                mehr["nach"] = {"relation": "zu", "ding": L.DINGE[akk.text.lower()]}
                belege.append(akk)
            for w in ("davon", "weg", "fort", "näher", "zurück", "heran", "vorbei", "hervor", "nach", "hinterher", "entgegen"):
                if w in woerter and woerter[w].pos_ in ("ADV", "ADP", "PART", "ADJ"):
                    belege.append(woerter[w])
            fertig(self._neu(s, folge, typ, art, wer, belege, **mehr))
        elif typ in ("auftritt", "abgang"):
            for w in ("hervor", "heraus", "davon"):
                if w in woerter:
                    belege.append(woerter[w])
            fertig(self._neu(s, folge, typ, art, wer, belege, **mehr))
        elif typ == "haltung":
            if art == "bleiben":
                art = "anhalten" if "stehen" in woerter else "stehen"
            if art == "drehen":
                for w in ("um", "herum"):
                    if w in woerter:
                        belege.append(woerter[w])
            if akk is not None and akk.text.lower() == "sich":
                belege.append(akk)
            fertig(self._neu(s, folge, "haltung", art, wer, belege, **mehr))
        elif typ == "gefuehl":
            fertig(self._neu(s, folge, "gefuehl", art, wer, belege, **mehr))
        elif typ == "wahrnehmung":
            obj = self._wer(akk, klausel_subjekt=wer) if akk is not None else None
            if akk is not None:
                belege.append(akk)
            if obj is None and bezug:
                obj = bezug["zu"]
            ding = None
            for p, kern, pt in pps:
                if kern.text.lower() in L.DINGE:
                    ding = L.DINGE[kern.text.lower()]
            if akk is not None and akk.text.lower() in L.DINGE:
                ding = L.DINGE[akk.text.lower()]
            if obj:
                self._merke(obj, akk)
                self._merke(wer)
            if obj is None and lage:
                obj = lage["zu"]
            fertig(self._neu(s, folge, "wahrnehmung", art, wer, belege, objekt=obj or ding, **{k_: v for k_, v in mehr.items() if k_ not in ("bezug",)}))
        elif typ == "geste":
            obj_ding = L.DINGE.get(akk.text.lower()) if akk is not None else None
            for p, kern, pt in pps:
                if kern.text.lower() in L.DINGE and p == "mit":
                    obj_ding = L.DINGE[kern.text.lower()]
                    belege += [pt, kern]
            if akk is not None:
                belege.append(akk)
            for a in adverbien:
                if a.text.lower() in L.GEFUEHL and L.GEFUEHL[a.text.lower()] in ("drohen", "lauern", "zorn"):
                    art = "drohen" if art == "heben" else art
            e = fertig(self._neu(s, folge, "geste", art, wer, belege, objekt=obj_ding, **mehr))
            if art == "rasseln":
                fertig(self._neu(s, folge, "geraeusch", "kette", wer, [k["haupt"]], objekt="kette"))
        elif typ == "angriff":
            z = self._wer(akk, klausel_subjekt=wer) if akk is not None else (bezug["zu"] if bezug else None)
            if akk is not None:
                belege.append(akk)
            fertig(self._neu(s, folge, "angriff", art, wer, belege, **dict(mehr, bezug={"relation": "hin", "zu": z})))
        elif typ == "sprechen":
            zit = self.zitate[s["id"]]
            e = fertig(self._neu(s, folge, "sprechen", art, wer, belege, text=zit[0] if zit else None, **mehr))
            if art in ("schreien", "bruellen", "kraechzen", "rufen"):
                fertig(self._neu(s, folge, "geraeusch", {"schreien": "schrei", "rufen": "schrei", "bruellen": "bruellen", "kraechzen": "kraechzen"}[art], wer, [k["haupt"]]))
        elif typ == "geraeusch":
            e = fertig(self._neu(s, folge, "geraeusch", art, wer, belege, **mehr))
            for p, kern, pt in pps:
                if kern.text.lower() in L.DINGE:
                    e["ort"] = {"relation": p, "ding": L.DINGE[kern.text.lower()]}
        elif typ == "umgebung" and art == "wind" and ist_monster:                    # "Der Krampus heulte"
            fertig(self._neu(s, folge, "sprechen", "bruellen", wer, belege, **mehr))
        elif typ == "zustand":
            praed = next((t for t in teile if t.dep_ == "pd"), None)
            if praed is not None and (praed.text.lower() in L.GEFUEHL or praed.lemma_.lower() in L.GEFUEHL):
                fertig(self._neu(s, folge, "gefuehl", L.GEFUEHL.get(praed.text.lower()) or L.GEFUEHL[praed.lemma_.lower()], wer, belege + [praed]))
            elif ort is not None or nach is not None:
                fertig(self._neu(s, folge, "haltung", "stehen", wer, belege, **mehr))
            else:
                self.offen.append({"satz": s["id"], "wort": k["haupt"].text, "grund": "Zustandsverb ohne erkennbare Aussage fuer die Buehne"})
        else:
            fertig(self._neu(s, folge, typ, art, wer, belege, **mehr))
        return e_liste

    # ------------------------------------------------------------ Ergebnis
    def ergebnis(self):
        for e in self.ereignisse:
            e["belege"] = [list(b) for b in e["belege"]]
        ohne_satz = {s["id"] for s in self.saetze} - {e["satz"] for e in self.ereignisse}
        for sid in sorted(ohne_satz):
            self.offen.append({"satz": sid, "wort": None, "grund": "aus diesem Satz ist kein Ereignis entstanden"})
        import spacy
        return {"verfahren": f"grammatik/1 (spaCy {spacy.__version__}, {MODELL})", "saetze": self.saetze, "wesen": self.wesen, "ereignisse": self.ereignisse,
                "orte": [dict(o, beleg=list(o["beleg"])) for o in self.orte], "zeit": self.zeit, "offen": self.offen}


# ====================================================================== Rueckfall "woerter"
def _woerter(text):
    """Ohne Grammatikmodell: die Wortlisten aus studio/geschichte.py als Ereignisse. Richtung nur ueber 'nach links/rechts'."""
    d = G.drehbuch_aus_text(text, titel="rueckfall", woerter_pro_min=150, pause_s=0.7)
    saetze = [{"id": f"s{i + 1:02d}", "absatz": a, "text": s} for i, (a, s) in enumerate(G.saetze(text))]
    wesen, ereignisse, orte, offen = {}, [], [], []
    for rolle, f in d["figuren"].items():
        wesen[rolle] = {"art": "monster", "monster": f["monster"], "genus": L.MONSTER_GENUS.get(f["monster"])} if "monster" in f else \
            {"art": "mensch", "name": f.get("name_im_text"), "genus": None}
    nr = 0
    for sz in d["szenen"]:
        for b in sz["beats"]:
            nr += 1
            sid = f"s{nr:02d}"
            klein = b["text"].lower()
            richtung = "links" if "nach links" in klein else ("rechts" if "nach rechts" in klein else None)
            verneint = bool(re.search(r"\b(nicht|nie|niemals|kein\w*)\b", klein))
            orte.append({"satz": sid, "ort": sz["ort"], "wort": None, "stark": True, "beleg": [0, 0]})
            for a in b["aktionen"]:
                typ = {"gehen": ("bewegung", "gehen"), "rennen": ("bewegung", "rennen"), "bewegen": ("bewegung", "stampfen"), "erscheinen": ("auftritt", "erscheinen"),
                       "geste": ("geste", a.get("name", "").replace("AN_", "").lower())}.get(a["art"], ("haltung", "stehen"))
                ereignisse.append({"id": f"e{len(ereignisse) + 1:02d}", "satz": sid, "folge": 0, "typ": typ[0], "art": typ[1], "wer": a["figur"], "richtung": richtung,
                                   "von_seite": None, "seite": None, "bezug": None, "von": None, "nach": None, "ort": None, "weise": [], "tempo": 0, "verneint": verneint,
                                   "modal": None, "zeit": None, "objekt": None, "text": None, "fern": False, "belege": []})
            for rolle, ausdruck in b["ausdruecke"].items():
                ereignisse.append({"id": f"e{len(ereignisse) + 1:02d}", "satz": sid, "folge": 0, "typ": "gefuehl", "art": ausdruck, "wer": rolle, "richtung": None,
                                   "von_seite": None, "seite": None, "bezug": None, "von": None, "nach": None, "ort": None, "weise": [], "tempo": 0, "verneint": verneint,
                                   "modal": None, "zeit": None, "objekt": None, "text": None, "fern": False, "belege": []})
            for t in b["ton"]:
                ereignisse.append({"id": f"e{len(ereignisse) + 1:02d}", "satz": sid, "folge": 0, "typ": "geraeusch", "art": t, "wer": None, "richtung": None,
                                   "von_seite": None, "seite": None, "bezug": None, "von": None, "nach": None, "ort": None, "weise": [], "tempo": 0, "verneint": verneint,
                                   "modal": None, "zeit": None, "objekt": None, "text": None, "fern": False, "belege": []})
    offen.append({"satz": None, "wort": None, "grund": "Rueckfall ohne Grammatikmodell: Raumbezuege, Zeitfolge, Absichten und Umgebungsereignisse werden nicht verstanden"})
    return {"verfahren": "woerter/1 (Rueckfall: studio/geschichte.py)", "saetze": saetze, "wesen": wesen, "ereignisse": ereignisse, "orte": orte, "zeit": None, "offen": offen}


# ====================================================================== Pruefung einer externen Analyse
PFLICHT = ("id", "satz", "typ", "art", "wer", "belege")
STANDARD = {"folge": 0, "richtung": None, "von_seite": None, "seite": None, "bezug": None, "lage": None, "von": None, "nach": None, "ort": None, "weise": [], "tempo": 0,
            "verneint": False, "modal": None, "zeit": None, "objekt": None, "text": None, "fern": False}


def pruefe_extern(v, text):
    """Eine von aussen gelieferte Analyse (z. B. eines Sprachmodells) wird geprueft: Form, Verweise und BELEGE. Jedes Ereignis muss
    Stellen seines Satzes nennen; ein Ereignis ohne Beleg ist erfunden. Gibt eine Liste von Fehlertexten zurueck (leer = brauchbar)."""
    fehler = []
    saetze_ = {f"s{i + 1:02d}": s for i, (_, s) in enumerate(saetze(text))}
    if [s.get("text") for s in v.get("saetze", [])] != list(saetze_.values()):
        fehler.append("die Saetze der Analyse stimmen nicht mit dem Text ueberein")
    for e in v.get("ereignisse", []):
        for f in PFLICHT:
            if f not in e:
                fehler.append(f"Ereignis {e.get('id')}: Feld '{f}' fehlt")
        if e.get("satz") not in saetze_:
            fehler.append(f"Ereignis {e.get('id')}: Satz '{e.get('satz')}' gibt es nicht")
            continue
        if e.get("wer") is not None and e["wer"] not in v.get("wesen", {}):
            fehler.append(f"Ereignis {e.get('id')}: Wesen '{e['wer']}' ist nicht angelegt")
        if not e.get("belege"):
            fehler.append(f"Ereignis {e.get('id')} ({e.get('typ')}/{e.get('art')}) nennt keinen Beleg im Satz – erfunden?")
        for a, b in e.get("belege") or []:
            if not (0 <= a < b <= len(saetze_[e["satz"]])):
                fehler.append(f"Ereignis {e.get('id')}: Beleg {a}–{b} liegt ausserhalb des Satzes")
    return fehler


if __name__ == "__main__":
    import sys
    v = verstehe(open(sys.argv[1], encoding="utf-8").read() if len(sys.argv) > 1 else sys.stdin.read())
    print(json.dumps(v, indent=1, ensure_ascii=False))
