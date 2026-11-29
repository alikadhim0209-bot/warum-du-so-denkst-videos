#!/usr/bin/env python3
"""Selbsttest der Module aus Auftrag 14 (ohne Blender, ohne Rendern): Textverstaendnis, Buehne, Inszenierung, Planpruefung, Soll-Ist,
Produktionskette, Tonurteil, Klangerzeuger, Produktionsunterlagen.

    python qa/kern2_selbsttest.py      ->  qa/berichte/kern2_selbsttest.json, Rueckgabewert 1 bei einem Fehler

Wie in qa/kern_selbsttest.py gibt es je Regel, wo es sinnvoll ist, einen Fall, in dem sie melden MUSS (erkennt_fehler), und einen, in dem sie
NICHT melden darf (kein_fehlalarm). Am Ende: jede Regel, die planpruefung3 und sollist3 melden koennen, wurde in diesem Lauf wirklich ausgeloest.
Den Bau in Blender, die Tonmischung und den fertigen Film prueft der echte Lauf der Kette (skripte/30_film.py) – nicht dieser Test.
"""
import copy
import importlib.util
import json
import os
import re
import sys
import tempfile
import wave

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, WURZEL)
from studio import stilprofil, drehbuch as db  # noqa: E402
from studio.kern import befund, buehne as B, inszenierung as I, kette, modell, planpruefung3 as P3, protokoll, sollist3 as S3, steuerung, unterlagen, verstehen as V  # noqa: E402

F, A, FU, D, L = "erkennt_fehler", "kein_fehlalarm", "funktion", "daten", "logik"
ERG, AUSGELOEST, GRUPPE = [], set(), ["?"]
KAT = db.katalog()
MAN = json.load(open(os.path.join(WURZEL, "bibliothek", "manifest.json"), encoding="utf-8"))
PROFIL = stilprofil.lade("STYLE_002")
FILM = open(os.path.join(WURZEL, "projekte", "film_heimweg", "geschichte.txt"), encoding="utf-8").read().strip()


def test(name, ok, art, regel, fehlerart="-", info=""):
    ERG.append({"test": name, "ok": bool(ok), "gruppe": GRUPPE[0], "art": art, "regel": regel, "fehlerart": fehlerart, "info": str(info)[:300]})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({str(info)[:200]})" if info and not ok else ""))


def regeln(bef, stufe=None):
    AUSGELOEST.update(b["regel"] for b in bef)
    return sorted({b["regel"] for b in bef if stufe is None or b["stufe"] == stufe})


def ev(text, verfahren="auto"):
    return V.verstehe(text, verfahren=verfahren)["ereignisse"]


def eins(text, **soll):
    """Gibt es ein Ereignis mit genau diesen Feldern?"""
    return any(all(e.get(k) == w for k, w in soll.items()) for e in ev(text))


def zeiten_fuer(v):
    t, s = 0.5, []
    for x in v["saetze"]:
        s.append({"start": round(t, 3), "marke": x["id"], "woerter": []})
        t += len(x["text"].split()) / 2.3 + 0.9
    return {"saetze": s, "dauer_s": round(t + 0.8, 3)}


def plan(text):
    v = V.verstehe(text)
    return I.inszeniere(v, zeiten_fuer(v), PROFIL, KAT, MAN, titel="test", text=text)


def bew(m, **soll):
    return [x for sz in m["szenen"] for x in sz["bewegungen"] if all(x.get(k) == w for k, w in soll.items())]


# ====================================================================== Textverstaendnis
def test_verstehen():
    GRUPPE[0] = "verstehen"
    R = "Textverstaendnis (studio/kern/verstehen.py)"
    test("Beispiel 1 'Das Kind rannte nach links.': Bewegung rennen, Kind, Richtung links", eins("Das Kind rannte nach links.", typ="bewegung", art="rennen", wer="kind", richtung="links"), FU, R, "Richtung nicht verstanden")
    test("Beispiel 2 'Das Kind floh nach links.': dieselbe Bewegung wie 'rannte' (Umschreibung)", eins("Das Kind floh nach links.", typ="bewegung", art="rennen", wer="kind", richtung="links"), FU, R, "Umschreibung nicht verstanden")
    e = ev("Links davon verschwand das Kind hinter dem Haus.")
    test("Beispiel 3 'Links davon verschwand das Kind hinter dem Haus.': Abgang, Seite links, hinter das Haus",
         len(e) == 1 and e[0]["typ"] == "abgang" and e[0]["seite"] == "links" and e[0]["nach"] == {"relation": "hinter", "ding": "haus"} and e[0]["richtung"] is None, FU, R,
         "Seite mit Richtung verwechselt", e)
    e = ev("Der Krampus kam nicht von links, sondern hinter dem Haus hervor.")
    test("Beispiel 4 'kam nicht von links, sondern hinter dem Haus hervor': Auftritt hinter dem Haus hervor, NICHT von links, Ereignis nicht verneint",
         len(e) == 1 and e[0]["typ"] == "auftritt" and e[0]["art"] == "hervor" and e[0]["von"] == {"relation": "hinter", "ding": "haus"} and e[0]["von_seite"] is None and not e[0]["verneint"],
         FU, R, "Verneinung eines Satzteils falsch", e)
    e = ev("Das Monster wartete, bis das Kind an ihm vorbeigelaufen war.")
    test("Beispiel 5 'wartete, bis das Kind an ihm vorbeigelaufen war': Warten des Monsters, Vorbeilaufen des Kindes AM Monster, Zeitbezug",
         len(e) == 2 and e[0]["art"] == "warten" and e[0]["wer"] != "kind" and e[1]["wer"] == "kind" and (e[1]["bezug"] or {}).get("relation") == "vorbei" and
         (e[1]["bezug"] or {}).get("zu") == e[0]["wer"] and (e[1]["zeit"] or {}).get("zu") == e[0]["id"], FU, R, "Reihenfolge oder Bezug falsch", e)
    e = ev("Der Nebel wurde immer dichter, während die Gestalt näher kam.")
    test("Beispiel 6 'Der Nebel wurde immer dichter, waehrend die Gestalt naeher kam': Umgebung Nebel staerker (kein Wesen) UND Naeherkommen, gleichzeitig",
         len(e) == 2 and e[0]["typ"] == "umgebung" and e[0]["objekt"] == "nebel" and e[0]["art"] == "staerker" and e[0]["wer"] is None and e[1]["art"] == "naehern" and
         (e[1]["zeit"] or {}).get("rel") == "waehrend", FU, R, "Umgebung als Figur gedeutet", e)
    test("Verneinung: 'Das Kind rannte nicht weg.' ist verneint", eins("Das Kind rannte nicht weg.", typ="bewegung", verneint=True), F, R, "Verneinung uebersehen")
    test("Verneinung: 'Niemand antwortete.' ist verneint", all(x["verneint"] for x in ev("Niemand antwortete.")), F, R, "Verneinung uebersehen")
    test("keine Verneinung: 'Das Kind rannte weg.'", eins("Das Kind rannte weg.", typ="bewegung", verneint=False), A, R)
    test("Absicht: 'Jonas wollte weglaufen.' ist nur beabsichtigt", eins("Jonas wollte weglaufen.", typ="bewegung", modal="absicht"), F, R, "Absicht als Handlung gedeutet")
    test("keine Absicht: 'Jonas lief weg.'", eins("Jonas lief weg.", typ="bewegung", modal=None), A, R)
    test("'von rechts' ist eine Herkunft, keine Bewegungsrichtung", eins("Der Krampus kam von rechts.", von_seite="rechts", richtung=None), FU, R, "Herkunft mit Richtung verwechselt")
    a, b = ev("Jonas lief nach rechts."), ev("Nach rechts lief Jonas.")
    test("Wortstellung: 'Jonas lief nach rechts.' = 'Nach rechts lief Jonas.'", [(x["typ"], x["art"], x["wer"], x["richtung"]) for x in a] == [(x["typ"], x["art"], x["wer"], x["richtung"]) for x in b] and a[0]["richtung"] == "rechts",
         FU, R, "Wortstellung veraendert die Deutung")
    e = ev("Jonas stand vor dem Haus. Hinter ihm stand der Krampus.")
    test("Lage zwischen Figuren: 'Hinter ihm stand der Krampus' -> Krampus hinter dem Kind", any(x["wer"] == "krampus" and x["lage"] == {"relation": "hinter", "zu": "kind"} for x in e), FU, R, "Raumbezug uebersehen", e)
    e = ev("Der Krampus trat hinter dem Haus hervor. Das Kind bemerkte ihn und rannte panisch nach links davon.")
    test("Fuerwort: 'bemerkte ihn' meint den Krampus; 'rannte' gehoert zum Kind", any(x["typ"] == "wahrnehmung" and x["wer"] == "kind" and x["objekt"] == "krampus" for x in e) and
         any(x["art"] == "rennen" and x["wer"] == "kind" and x["richtung"] == "links" for x in e), FU, R, "Fuerwort falsch bezogen", e)
    e = ev("Etwas klopfte ans Fenster.")
    test("Geraeusch ohne Quelle: 'Etwas klopfte ans Fenster' hat KEINEN Handelnden", len(e) == 1 and e[0]["typ"] == "geraeusch" and e[0]["wer"] is None and (e[0]["ort"] or {}).get("ding") == "fenster", FU, R,
         "Quelle erfunden", e)
    e = ev("„Lauf!“, rief die Mutter.")
    test("woertliche Rede: '„Lauf!“, rief die Mutter.' -> Sprechen mit Text und Sprecherin", any(x["typ"] == "sprechen" and x["text"] == "Lauf!" and x["wer"] for x in e), FU, R, "Rede nicht erkannt", e)
    v = V.verstehe("Die Mutter rief: „Komm sofort herein!“ Jonas rannte zur Tür.")
    test("woertliche Rede zerschneidet den Satz nicht (Satzzeichen in der Rede)", [s["text"] for s in v["saetze"]] == ["Die Mutter rief: „Komm sofort herein!“", "Jonas rannte zur Tür."] and
         any(x["text"] == "Komm sofort herein!" for x in v["ereignisse"]), FU, R, "Satz mitten in der Rede getrennt", [s["text"] for s in v["saetze"]])
    v = V.verstehe("Plötzlich stand eine Frau in Weiß zwischen den Ähren – die Mittagsfrau. Sie hob ihre Sichel.")
    test("Nachtrag '– die Mittagsfrau': die 'Frau' IST das Monster (kein zweiter Mensch)", list(v["wesen"]) == ["mittagsfrau"] and all(x["wer"] == "mittagsfrau" for x in v["ereignisse"]), FU, R,
         "Figur doppelt angelegt", v["wesen"])
    v = V.verstehe(FILM)
    gold = [("zustand", "zeit", None), ("bewegung", "gehen", "kind"), ("umgebung", "ziehen", None), ("umgebung", "flackern", None), ("auftritt", "hervor", "krampus"), ("geste", "rasseln", "krampus"),
            ("geraeusch", "kette", "krampus"), ("gefuehl", "entsetzt", "kind"), ("haltung", "drehen", "kind"), ("bewegung", "rennen", "kind"), ("bewegung", "stampfen", "krampus"),
            ("haltung", "fallen", "kind"), ("gefuehl", "zittern", "kind"), ("haltung", "aufstehen", "kind"), ("bewegung", "naehern", "krampus"), ("gefuehl", "drohen", "krampus"),
            ("geste", "drohen", "krampus"), ("haltung", "liegen", "kind"), ("sprechen", "denken", "kind"), ("geraeusch", "klopfen", None)]
    ist = [(x["typ"], x["art"], x["wer"]) for x in v["ereignisse"]]
    test("Filmgeschichte 'Heimweg': alle 20 Ereignisse wie erwartet (Art, Handelnder, Reihenfolge)", ist == gold, FU, R, "Ereignisliste weicht ab", [x for x in ist if x not in gold] + [x for x in gold if x not in ist])
    test("Filmgeschichte: jedes Ereignis nennt Fundstellen in seinem Satz (eigene Analyse besteht die Pruefung fuer externe Analysen)", V.pruefe_extern(v, FILM) == [], A, "verstehen.pruefe_extern")
    test("Filmgeschichte: zweimal verstanden = gleiches Ergebnis (wiederholbar)", json.dumps(V.verstehe(FILM), sort_keys=True) == json.dumps(v, sort_keys=True), FU, R, "nicht wiederholbar")
    # ---- Schnittstelle fuer eine Analyse von aussen
    kurz = "Das Kind rannte nach links."
    gut = V.verstehe(kurz)
    x = V.verstehe(kurz, extern=gut)
    test("extern: eine gueltige Analyse von aussen wird uebernommen", x["verfahren"].startswith("extern") and x["ereignisse"][0]["richtung"] == "links", A, "verstehen.pruefe_extern")
    ohne = dict(gut, ereignisse=[dict(gut["ereignisse"][0], belege=[])])
    test("extern: Ereignis ohne Fundstelle im Text wird erkannt (erfunden?)", any("keinen Beleg" in f for f in V.pruefe_extern(ohne, kurz)), F, "verstehen.pruefe_extern", "erfundenes Ereignis")
    fremd = dict(gut, ereignisse=[dict(gut["ereignisse"][0], wer="drache")])
    test("extern: Ereignis mit einem Wesen, das nicht angelegt ist, wird erkannt", any("nicht angelegt" in f for f in V.pruefe_extern(fremd, kurz)), F, "verstehen.pruefe_extern", "erfundene Figur")
    falsch = dict(gut, saetze=[{"id": "s01", "absatz": 0, "text": "Ganz anderer Satz."}])
    test("extern: Analyse zu einem anderen Text wird erkannt", any("stimmen nicht" in f for f in V.pruefe_extern(falsch, kurz)), F, "verstehen.pruefe_extern", "Analyse passt nicht zum Text")
    y = V.verstehe(kurz, verfahren="extern", extern=ohne)
    test("extern: eine abgelehnte Analyse fuehrt zum Rueckfall (Grammatikmodell), nicht zum Abbruch – und wird vermerkt", y["verfahren"].startswith("grammatik") and y.get("extern_abgelehnt") and
         y["ereignisse"][0]["richtung"] == "links", FU, R, "kein Rueckfall")
    knapp = {"saetze": gut["saetze"], "wesen": gut["wesen"], "ereignisse": [{"id": "e01", "satz": "s01", "typ": "bewegung", "art": "rennen", "wer": "kind", "belege": [[9, 15]], "richtung": "links"}]}
    z = V.verstehe(kurz, extern=knapp)
    test("extern: fehlende Wahlfelder werden ergaenzt (die Planung kann die Analyse verwenden)", z["ereignisse"][0]["verneint"] is False and z["ereignisse"][0]["bezug"] is None and
         len(plan_aus(z, kurz)["szenen"]) == 1, FU, R, "externe Analyse nicht verwendbar")
    # ---- Rueckfall ohne Grammatikmodell
    w = V.verstehe("Das Kind rannte nach links. Der Krampus stampfte heran.", verfahren="woerter")
    test("Rueckfall 'woerter': gleiches Schema, Richtung 'nach links' erkannt, Einschraenkung vermerkt", w["verfahren"].startswith("woerter") and all(all(f in e for f in V.PFLICHT) for e in w["ereignisse"]) and
         any(e["art"] == "rennen" and e["richtung"] == "links" for e in w["ereignisse"]) and any("Rueckfall" in o["grund"] for o in w["offen"]), FU, R, "Rueckfall unbrauchbar", w["offen"])
    test("Rueckfall 'woerter': daraus entsteht ein gueltiger Plan", modell.pruefe(plan_aus(w, "Das Kind rannte nach links. Der Krampus stampfte heran.")) == [], FU, R, "Rueckfall fuehrt zu keinem Plan")
    u = V.verstehe("Jonas frobnizierte die Tür.")
    test("unbekanntes Verb wird als offen gemeldet, nicht stillschweigend uebergangen", any("nicht im Lexikon" in o["grund"] or "kein Ereignis" in o["grund"] for o in u["offen"]), F, R, "Unverstandenes verschwiegen", u["offen"])


def plan_aus(v, text):
    return I.inszeniere(v, zeiten_fuer(v), PROFIL, KAT, MAN, titel="test", text=text)


# ====================================================================== Buehne
def test_buehne():
    GRUPPE[0] = "buehne"
    R = "Buehnenmodell (studio/kern/buehne.py)"
    h = B.hindernisse("dorfstrasse_nacht", 3.45, 0.55)
    test("Hindernisse zwischen Tiefe 3,45 und 0,55 auf der Dorfstrasse: beide Haeuser, Zaun, Laterne", sorted(x[2] for x in h) == ["haus", "haus", "laterne", "zaun"], D, R, "-", h)
    x = B.durchlass("dorfstrasse_nacht", 0.85, 3.45, 0.55, 0.3)
    test("Durchlass fuer den Krampus (1,7 m breit) liegt in der Luecke zwischen den Haeusern", x is not None and 0.05 <= x <= 0.36, FU, R, "Weg durch ein Ding", x)
    test("kein Durchlass fuer eine 3 m breite Figur", B.durchlass("dorfstrasse_nacht", 1.5, 3.45, 0.55, 0.3) is None, F, R, "Weg durch ein Ding")
    test("gleiche Tiefe: keine Hindernisse", B.hindernisse("dorfstrasse_nacht", 0.55, 0.55) == [], A, R)
    test("Mindestabstand Kind–Krampus = halbe Breiten + Luft", B.mindestabstand({"art": "hauptfigur"}, {"art": "monster", "monster": "Krampus"}) == round(0.28 + 0.85 + B.LUFT, 2), D, R)
    quelle = open(os.path.join(WURZEL, "studio", "schauplatz.py"), encoding="utf-8").read()
    paare = [(r'kulisse\.haus\("Links", (-?[\d.]+)', B.ding("dorfstrasse_nacht", "haus", seite="links")["x"]), (r'kulisse\.haus\("Rechts", (-?[\d.]+)', B.ding("dorfstrasse_nacht", "haus", seite="rechts")["x"]),
             (r'kulisse\.laterne\("Strasse", (-?[\d.]+)', B.ding("dorfstrasse_nacht", "laterne")["x"]), (r'kulisse\.baum\("Dorf", (-?[\d.]+)', B.ding("dorfstrasse_nacht", "baum")["x"])]
    test("Lage der Dinge der Dorfstrasse stimmt mit studio/schauplatz.py ueberein (Haeuser, Laterne, Baum)", all(abs(float(re.search(m, quelle).group(1)) - w) < 1e-6 for m, w in paare), D, R, "Buehnenmodell veraltet")
    z = re.search(r'kulisse\.zaun\("Strasse", (-?[\d.]+), (-?[\d.]+)', quelle)
    d = B.ding("dorfstrasse_nacht", "zaun")
    test("Zaun der Dorfstrasse: Anfang und Ende wie in studio/schauplatz.py", abs(float(z.group(1)) - (d["x"] - d["breite"] / 2)) < 1e-6 and abs(float(z.group(2)) - (d["x"] + d["breite"] / 2)) < 1e-6, D, R, "Buehnenmodell veraltet")
    b2 = open(os.path.join(WURZEL, "studio", "bewegung2.py"), encoding="utf-8").read()
    gleich = all(abs(abs(float(re.search(r'"%s": \{"name": "[A-Za-z_]+", "schritt": (-?[\d.]+)' % art, b2).group(1))) - I.GANG[art][0]) < 1e-6 for art in ("schnell_gehen", "rennen", "schleichen", "rueckwaerts"))
    test("Schrittlaengen der Planung (inszenierung.GANG) = Schrittlaengen des Bewegungsbaukastens (bewegung2.GAENGE)", gleich, D, "Planung und Bau rechnen mit denselben Schritten", "Planung und Bau laufen auseinander")


# ====================================================================== Inszenierung
def test_inszenierung():
    GRUPPE[0] = "inszenierung"
    R = "Inszenierung (studio/kern/inszenierung.py)"
    m = plan(FILM)
    test("Filmgeschichte: drei Szenen an den Orten des Textes", [sz["ort"] for sz in m["szenen"]] == ["dorfstrasse_nacht", "winterhof_nacht", "kinderzimmer_nacht"], FU, R, "Szenenaufteilung falsch")
    test("Filmgeschichte: Modell gueltig, jede Entscheidung im Register", modell.pruefe(m) == [], A, "modell.pruefe (film/3)", "-", [b["text"] for b in modell.pruefe(m)][:3])
    test("Filmgeschichte: Planpruefung ohne Fehler", regeln(P3.pruefe(m), "fehler") == [], A, "planpruefung3", "-", [b["text"] for b in P3.pruefe(m) if b["stufe"] == "fehler"][:3])
    r = bew(m, art="rennen", figur="kind")
    test("Flucht 'nach links' geht nach links und ist ein Abgang (Text)", r and r[0]["richtung"] == "links" and r[0]["x1"] < r[0]["x0"] and r[0].get("abgang"), FU, R, "Richtung gedreht")
    test("Folgeszene: die Flucht geht in derselben Bildrichtung weiter (Auftritt von rechts nach links)", len(r) > 1 and r[1].get("auftritt") and r[1]["x1"] < r[1]["x0"], FU, R, "Richtung ueber den Schnitt gedreht")
    a = bew(m, art="auftritt", figur="krampus")[0]
    haus = B.ding("dorfstrasse_nacht", "haus", seite="rechts")
    test("'Hinter dem Haus hervor': der Krampus startet verborgen hinter dem rechten Haus (hinter der Hauskante, tiefer als die Wand)", a["weise"] == "hervor" and a["x0"] - 0.85 >= B.kante(haus, "links") and a["tiefe0"] > haus["tiefe"],
         FU, R, "Auftritt nicht wie im Text", a)
    test("der Weg nach vorn fuehrt durch den Durchlass, nicht durch die Hauswand", not any(b["regel"] == "raum.durch_ding" for b in P3.pruefe(m)) and bew(m, weise="vor"), FU, R, "Weg durch ein Ding")
    test("Sturz und Aufstehen stehen im Plan (fallen, aufstehen), danach zittert die Figur", bew(m, art="fallen") and bew(m, art="aufstehen") and bew(m, name="AN_Zittern"), FU, R, "Handlung fehlt")
    test("Reaktion ohne Textgrundlage ist als ANNAHME gekennzeichnet (Umdrehen zum Monster)", any(e["herkunft"] == "annahme" and "Reaktion" in e["grund"] for e in m["entscheidungen"]), FU, R, "Annahme nicht gekennzeichnet")
    test("'Etwas klopfte': der Schemen am Fenster ist als ANNAHME gekennzeichnet", any(e["herkunft"] == "annahme" and "etwas" in e["grund"] for e in m["entscheidungen"]), FU, R, "Annahme nicht gekennzeichnet")
    es = [e for sz in m["szenen"] for e in sz["einstellungen"]]
    test("Kamera: mindestens drei Groessen und drei Bewegungsarten im Film", len({e["groesse"] for e in es}) >= 3 and len({e["bewegung"] for e in es}) >= 3, FU, R, "immer dieselbe Einstellung",
         ({e["groesse"] for e in es}, {e["bewegung"] for e in es}))
    sz1 = m["szenen"][0]
    test("Kamera: der Umgebungssatz (Nebel, Laterne) bekommt eine Einstellung auf den ORT, die zur Laterne schwenkt", any(e["ziel"] == "ort" and e["beat"] == 1 and e.get("schwenk_zu") is not None for e in sz1["einstellungen"]), FU, R,
         "Umgebung nicht gezeigt")
    test("Kamera: 'Jonas erschrak' ist nah auf der Hauptfigur", any(e["groesse"] == "nah" and e["ziel"] == "kind" for e in sz1["einstellungen"]), FU, R, "Gefuehl nicht gezeigt")
    test("Umgebung: Nebel als Effekt mit Dichteverlauf, Laterne flackert im Satz, in dem sie genannt ist", {x["art"] for x in sz1["umgebung"]["effekte"]} == {"nebel", "laterne_flackern"} and
         next(x for x in sz1["umgebung"]["effekte"] if x["art"] == "nebel")["rampen"], FU, R, "Umgebungsereignis fehlt")
    sz3 = m["szenen"][2]
    arten = [t["art"] for t in sz3["ton"]]
    test("Ton: vor dem Klopfen eine kurze Stille, dann das Klopfen", "stille" in arten and "klopfen" in arten and arten.index("stille") < arten.index("klopfen"), FU, R, "Ton nicht geplant")
    test("Ton: der Sturz hat einen Aufprall", any(t["art"] == "aufprall" for t in m["szenen"][1]["ton"]), FU, R, "Ton nicht geplant")
    test("Musik: Spannungskurve steigt beim Auftritt des Monsters", max(w for _, w in m["musik"]["spannung"]) >= 0.85 and m["musik"]["spannung"][0][1] <= 0.6, FU, R, "Musik folgt dem Inhalt nicht")
    test("zweimal geplant = gleiches Modell (wiederholbar)", json.dumps(plan(FILM), sort_keys=True) == json.dumps(m, sort_keys=True), FU, R, "nicht wiederholbar")
    # ---- einzelne Regeln der Stellprobe
    li, re_ = plan("Jonas ging nach links."), plan("Jonas ging nach rechts.")
    test("'ging nach links' und 'ging nach rechts' ergeben entgegengesetzte Wege", bew(li, art="gehen")[0]["richtung"] == "links" and bew(re_, art="gehen")[0]["richtung"] == "rechts", FU, R, "Richtung gedreht")
    n = plan("Jonas stand auf der Dorfstraße. Der Krampus kam nicht.")
    test("verneintes Ereignis wird NICHT inszeniert ('Der Krampus kam nicht.')", not bew(n, figur="krampus"), F, R, "Gegenteil gezeigt")
    w = plan("Jonas stand auf der Dorfstraße. Er wollte weglaufen.")
    test("nur beabsichtigtes Ereignis wird NICHT inszeniert ('Er wollte weglaufen.')", not bew(w, art="rennen"), F, R, "Absicht als Handlung gezeigt")
    l = plan("Jonas stand auf der Dorfstraße. Der Krampus kam von links.")
    test("'kam von links': das Monster startet links von der Hauptfigur (Herkunft text)", l["szenen"][0]["stellprobe"]["krampus"]["seite"] == "links" and
         l["szenen"][0]["stellprobe"]["krampus"]["x"] < l["szenen"][0]["stellprobe"]["kind"]["x"] and modell.gueltig(l)["szenen[sz01].stellprobe.krampus.seite"]["herkunft"] == "text", FU, R, "Seite falsch")
    c = plan(open(os.path.join(WURZEL, "projekte", "test_c_zwei_monster", "geschichte.txt"), encoding="utf-8").read().strip())
    sp = c["szenen"][0]["stellprobe"]
    test("zwei Monster (Geschichte C): 'vor ihm' und 'hinter ihm' -> verschiedene Seiten, kein gemeinsamer Platz", sp["krampus"]["seite"] != sp["nachtkrapp"]["seite"] and
         "raum.ueberschneidung" not in regeln(P3.pruefe(c)), FU, R, "alle Monster am selben Platz")
    a_ = plan(open(os.path.join(WURZEL, "projekte", "test_a_rennen", "geschichte.txt"), encoding="utf-8").read().strip())
    ende = bew(a_, art="rennen")[0]
    test("Geschichte A: die Flucht endet AN der Laterne (das spaetere 'an der Laterne blieb er stehen' bestimmt Richtung und Ziel)", abs(ende["x1"] - (B.ding("dorfstrasse_nacht", "laterne")["x"] - 0.55)) < 0.45 and
         not ende.get("abgang"), FU, R, "Ziel der Flucht nicht eingeplant", ende)
    wt = plan(open(os.path.join(WURZEL, "projekte", "test_b_wetter", "geschichte.txt"), encoding="utf-8").read().strip())
    eff = [x["art"] for sz in wt["szenen"] for x in sz["umgebung"]["effekte"]]
    test("Geschichte B (Wetter): Wind, dichterer Schnee, Nebel und fernes Gewitter stehen als Effekte im Plan", all(x in eff for x in ("wind", "wetter_staerker", "nebel", "ferngewitter")), FU, R, "Umgebungsereignis fehlt", eff)
    nur = plan("Jonas stand auf der Dorfstraße. Der Krampus verschwand hinter dem Haus.")
    k_ = bew(nur, figur="krampus")
    test("Monster, das im Text nur verschwindet: steht von Anfang an im Bild (als Annahme), kein erfundener Auftritt; Plan ohne Fehler", k_ and all(x["art"] != "auftritt" for x in k_) and
         nur["szenen"][0]["stellprobe"]["krampus"]["sichtbar_ab"] == 1 and regeln(P3.pruefe(nur), "fehler") == [], FU, R, "Handlung erfunden", k_)
    test("Weg um das Haus fuehrt an der Hauptfigur vorbei: das Monster geht stattdessen zur Seite ab – mit Hinweis, nicht durch die Figur", any("kein Platz" in h for h in nur["szenen"][0]["planhinweise"]) and
         abs(k_[-1]["tiefe1"] - k_[-1]["tiefe0"]) < 0.01, FU, R, "Figuren stehen ineinander", nur["szenen"][0]["planhinweise"])
    frei = plan("Jonas stand links auf der Dorfstraße. Der Krampus kam von rechts. Dann verschwand der Krampus hinter dem Haus.")
    test("Geschichte mit Auftritt und Abgang des Monsters: Plan gueltig, ohne Fehler", modell.pruefe(frei) == [] and regeln(P3.pruefe(frei), "fehler") == [], A, "planpruefung3", "-",
         [b_["text"] for b_ in P3.pruefe(frei) if b_["stufe"] == "fehler"][:2])
    for name in ("demo_automatik", "test_kette", "test_d_beispielsatz"):
        g = plan(open(os.path.join(WURZEL, "projekte", name, "geschichte.txt"), encoding="utf-8").read().strip())
        test(f"Geschichte '{name}': Plan gueltig und ohne Planfehler", modell.pruefe(g) == [] and regeln(P3.pruefe(g), "fehler") == [], A, "planpruefung3", "-",
             [b["text"] for b in modell.pruefe(g) + P3.pruefe(g) if b["stufe"] == "fehler"][:3])


# ====================================================================== Planpruefung: jede Regel muss ausloesen koennen
def test_planpruefung():
    GRUPPE[0] = "planpruefung"
    m0 = plan(FILM)

    def mit(aendern):
        m = copy.deepcopy(m0)
        aendern(m)
        return regeln(P3.pruefe(m))

    def setze(m, sz, bid, **werte):
        next(x for x in m["szenen"][sz]["bewegungen"] if x["id"] == bid).update(werte)

    renn = bew(m0, art="rennen", figur="kind")[0]
    test("verneintes Ereignis im Plan wird gemeldet", "geschichte.verneint_inszeniert" in mit(lambda m: next(e for e in m["verstaendnis"]["ereignisse"] if e["id"] == renn["ereignis"]).update(verneint=True)),
         F, "geschichte.verneint_inszeniert", "Gegenteil gezeigt")
    test("nur beabsichtigtes Ereignis im Plan wird gemeldet", "geschichte.verneint_inszeniert" in mit(lambda m: next(e for e in m["verstaendnis"]["ereignisse"] if e["id"] == renn["ereignis"]).update(modal="absicht")),
         F, "geschichte.verneint_inszeniert", "Absicht als Handlung gezeigt")
    test("Richtung gegen den Text wird gemeldet", "raum.richtung_gedreht" in mit(lambda m: setze(m, 0, renn["id"], richtung="rechts")), F, "raum.richtung_gedreht", "Richtung gedreht")
    auf = bew(m0, art="auftritt", figur="krampus")[0]
    test("Tiefenwechsel hinter der Hauswand wird gemeldet", "raum.durch_ding" in mit(lambda m: setze(m, 0, auf["id"], tiefe1=0.55, x1=auf["x0"])), F, "raum.durch_ding", "Figur geht durch ein Ding")
    test("Weg, der ohne Abgang ausserhalb der Spielflaeche endet, wird gemeldet", "raum.ausserhalb" in mit(lambda m: setze(m, 0, "m01", x1=7.5)), F, "raum.ausserhalb", "Figur verlaesst die Buehne")
    test("zu schnelle Bewegung fuer die Gangart wird gemeldet", "bewegung.tempo" in mit(lambda m: setze(m, 0, "m01", bild1=m0["szenen"][0]["bewegungen"][0]["bild0"] + 12)), F, "bewegung.tempo", "falsches Tempo")
    dreh = bew(m0, art="drehen", figur="kind")[0]
    test("zwei Bewegungen derselben Figur zur selben Zeit werden gemeldet", "bewegung.ueberschneidung" in mit(lambda m: setze(m, 0, dreh["id"], bild1=renn["bild0"] + 20)), F, "bewegung.ueberschneidung", "Bewegungen ueberlagern sich")

    def ineinander(m, tiefe):
        sz = m["szenen"][1]
        for x in sz["bewegungen"]:
            if x["figur"] == "krampus":
                x.update(x1=0.25, tiefe1=tiefe)
    test("zwei Figuren am selben Platz (gleiche Tiefe) werden gemeldet", "raum.ueberschneidung" in mit(lambda m: ineinander(m, 0.0)), F, "raum.ueberschneidung", "Figuren stehen ineinander")
    test("zwei Figuren genau hintereinander werden als Hinweis gemeldet (verdeckt)", "raum.verdeckt" in mit(lambda m: ineinander(m, 0.9)), F, "raum.verdeckt", "Figur verdeckt")
    test("gestaffelt mit seitlichem Versatz: kein Befund", not {"raum.ueberschneidung", "raum.verdeckt"} & set(regeln(P3.pruefe(m0))), A, "raum.ueberschneidung")

    def kurz(m):
        e = m["szenen"][0]["einstellungen"]
        e[0]["bild1"] = e[0]["bild0"] + 10
        e[1]["bild0"] = e[0]["bild1"] + 1
    test("Einstellung unter einer Sekunde wird gemeldet", "kamera.kurz" in mit(kurz), F, "kamera.kurz", "Schnitt zu schnell")
    test("Einstellung auf eine Figur, die noch nicht aufgetreten ist, wird gemeldet", "kamera.ziel_abwesend" in mit(lambda m: m["szenen"][0]["einstellungen"][0].update(ziel="krampus", ziel_rollen=["krampus"])),
         F, "kamera.ziel_abwesend", "Kamera zeigt leeren Platz")

    def gleich(m):
        for e in m["szenen"][0]["einstellungen"][:3]:
            e.update(groesse="halbtotale", ziel="kind", ziel_rollen=["kind"], bewegung="statisch")
    test("dreimal dieselbe Einstellung hintereinander wird gemeldet", "kamera.einfoermig" in mit(gleich), F, "kamera.einfoermig", "immer dieselbe Einstellung")
    test("Ereignis ohne jede Wirkung im Plan wird gemeldet", "geschichte.ereignis_offen" in mit(lambda m: m["szenen"][1].update(bewegungen=[x for x in m["szenen"][1]["bewegungen"] if x["art"] != "fallen"],
                                                                                                                             ton=[t for t in m["szenen"][1]["ton"] if t["art"] != "aufprall"])),
         F, "geschichte.ereignis_offen", "Handlung fehlt")
    test("Geraeusch des Textes, das im Tonplan fehlt, wird gemeldet", "ton.geraeusch_fehlt" in mit(lambda m: m["szenen"][0].update(ton=[t for t in m["szenen"][0]["ton"] if t["art"] != "kette"])), F, "ton.geraeusch_fehlt",
         "Ton fehlt")
    test("unveraenderter Plan: kein Fehler (kein Fehlalarm)", regeln(P3.pruefe(m0), "fehler") == [], A, "planpruefung3")


# ====================================================================== Soll-Ist mit kuenstlicher Vermessung
def kunst_bau(m):
    """Eine fehlerfreie Vermessung, wie skripte/31_bauen.py sie schreibt – aus dem Plan selbst gerechnet."""
    bau = {}
    for sz in m["szenen"]:
        zeilen = []
        for f in sorted(set(range(sz["bild0"], sz["bild1"] + 1, 3)) | {e["bild0"] for e in sz["einstellungen"]} | {e["bild1"] for e in sz["einstellungen"]}):
            e = next(x for x in sz["einstellungen"] if x["bild0"] <= f <= x["bild1"])
            zeile = {"bild": f, "einstellung": e["nr"], "kamera": [0, 1, 4], "figuren": {}}
            for r in sz["figuren"]:
                if r not in sz["stellprobe"]:
                    continue
                x, t = P3.lage(sz, r, f)
                h = B.halb(m["figuren"][r])
                zeile["figuren"][r] = {"x": x, "tiefe": t, "umriss": [x - h, x + h, 0.0, B.hoehe(m["figuren"][r])], "da": P3.da(sz, r, f), "im_bild": 1.0, "oben_frei": 0.1, "unten_frei": 0.2,
                                       "links_frei": 0.1, "rechts_frei": 0.1}
            zeilen.append(zeile)
        bau[sz["id"]] = {"szene": sz["id"], "figuren": {r: "RG_" + r for r in sz["figuren"]}, "kameraplan": [], "effekte": [{"id": x["id"], "art": x["art"], "gebaut": True} for x in sz["umgebung"]["effekte"]],
                         "bewegungen": [{"id": x["id"], "figur": x["figur"], "art": x["art"], "x1_ist": x["x1"], "aufsaetze": [x["bild0"] + 5]} for x in sz["bewegungen"]], "toene": [], "vermessung": zeilen}
    return bau


def test_sollist():
    GRUPPE[0] = "sollist"
    m = plan(FILM)
    b0 = kunst_bau(m)
    test("fehlerfreie Vermessung: kein Befund (kein Fehlalarm)", regeln(S3.vergleiche(m, b0)) == [], A, "sollist3", "-", [x["text"] for x in S3.vergleiche(m, b0)][:3])

    def mit(aendern, stufe=None):
        b = copy.deepcopy(b0)
        aendern(b)
        return regeln(S3.vergleiche(m, b), stufe)

    def zeilen(b, sz, einstellung, rolle, **werte):
        for z in b[sz]["vermessung"]:
            if z["einstellung"] == einstellung and rolle in z["figuren"]:
                z["figuren"][rolle].update(werte)
    nah = next(e for e in m["szenen"][0]["einstellungen"] if e["groesse"] == "nah")
    test("nicht gebaute Szene wird gemeldet", "bau.szene_fehlt" in mit(lambda b: b.pop("sz02")), F, "bau.szene_fehlt", "Szene fehlt")
    test("nicht gebaute Rolle wird gemeldet", "figur.fehlt" in mit(lambda b: b["sz01"]["figuren"].pop("krampus")), F, "figur.fehlt", "Figur fehlt")
    test("ausgelassene Bewegung wird gemeldet", "bewegung.fehlt" in mit(lambda b: b["sz01"]["bewegungen"][0].update(ausgelassen="zu kurz")), F, "bewegung.fehlt", "Bewegung fehlt")
    test("Bewegung endet 1 m neben dem Ziel: Fehler", "bewegung.ziel" in mit(lambda b: b["sz01"]["bewegungen"][0].update(x1_ist=b["sz01"]["bewegungen"][0]["x1_ist"] + 1.0), "fehler"), F, "bewegung.ziel", "Figur am falschen Ort")
    test("Bewegung endet 0,4 m neben dem Ziel: Hinweis, kein Fehler (ganze Schritte)", "bewegung.ziel" in mit(lambda b: b["sz01"]["bewegungen"][0].update(x1_ist=b["sz01"]["bewegungen"][0]["x1_ist"] + 0.4), "hinweis") and
         "bewegung.ziel" not in mit(lambda b: b["sz01"]["bewegungen"][0].update(x1_ist=b["sz01"]["bewegungen"][0]["x1_ist"] + 0.4), "fehler"), L, "bewegung.ziel")
    test("Bewegung endet 0,2 m neben dem Ziel: kein Befund", "bewegung.ziel" not in mit(lambda b: b["sz01"]["bewegungen"][0].update(x1_ist=b["sz01"]["bewegungen"][0]["x1_ist"] + 0.2)), A, "bewegung.ziel")
    test("Kopf / Hoerner oben angeschnitten wird gemeldet", "kamera.anschnitt" in mit(lambda b: zeilen(b, "sz01", nah["nr"], "kind", oben_frei=-0.03)), F, "kamera.anschnitt", "Kopf angeschnitten")
    test("Arm oder Hand seitlich angeschnitten wird gemeldet", "kamera.anschnitt" in mit(lambda b: zeilen(b, "sz01", nah["nr"], "kind", links_frei=-0.05)), F, "kamera.anschnitt", "Hand angeschnitten")
    fuss = next(e for e in m["szenen"][1]["einstellungen"] if e["groesse"] in ("totale", "halbtotale") and "kind" in e["ziel_rollen"] and e["bewegung"] != "verfolgung")
    test("Fuesse in einer Einstellung mit Fuessen angeschnitten wird gemeldet", "kamera.anschnitt" in mit(lambda b: zeilen(b, "sz02", fuss["nr"], "kind", unten_frei=-0.04)), F, "kamera.anschnitt", "Fuesse angeschnitten")
    test("unten angeschnitten in der Nahaufnahme ist gewollt: kein Befund", "kamera.anschnitt" not in mit(lambda b: zeilen(b, "sz01", nah["nr"], "kind", unten_frei=-0.3)), A, "kamera.anschnitt")
    test("Ziel ueberwiegend nicht im Bild wird gemeldet", "kamera.ziel_nicht_im_bild" in mit(lambda b: zeilen(b, "sz01", nah["nr"], "kind", im_bild=0.2)), F, "kamera.ziel_nicht_im_bild", "Kamera zeigt die Figur nicht")
    lauf = next(e for e in m["szenen"][0]["einstellungen"] if e["bewegung"] == "verfolgung" and e["ziel"] == "kind")
    test("Abgang: die Figur verlaesst das Bild – kein Befund fuer diese Bilder", not {"kamera.ziel_nicht_im_bild", "kamera.anschnitt"} & set(mit(lambda b: [z["figuren"]["kind"].update(im_bild=0.1, links_frei=-0.3)
         for z in b["sz01"]["vermessung"] if z["einstellung"] == lauf["nr"] and z["bild"] >= bew(m, art="rennen")[0]["bild0"]])), A, "kamera.anschnitt")
    fall = bew(m, art="fallen")[0]
    test("Handlung ausserhalb des Bildes wird gemeldet (Sturz nicht zu sehen)", "kamera.handlung_ausserhalb" in mit(lambda b: [z["figuren"]["kind"].update(im_bild=0.0) for z in b["sz02"]["vermessung"]
         if fall["bild0"] <= z["bild"] <= fall["bild1"]]), F, "kamera.handlung_ausserhalb", "Handlung nicht im Bild")

    def ueberlappen(b, tiefe):
        for z in b["sz02"]["vermessung"]:
            if z["figuren"]["krampus"]["da"]:
                z["figuren"]["krampus"].update(umriss=[0.0, 1.7, 0.0, 2.45], tiefe=tiefe)
                z["figuren"]["kind"].update(umriss=[0.0, 0.56, 0.0, 1.3], tiefe=0.0)
    test("Figuren ueberlappen bei gleicher Tiefe: Fehler", "raum.beruehrung" in mit(lambda b: ueberlappen(b, 0.2)), F, "raum.beruehrung", "Figuren stehen ineinander")
    test("Figuren gestaffelt (Tiefenabstand 0,75 m): kein Befund", "raum.beruehrung" not in mit(lambda b: ueberlappen(b, 0.75)), A, "raum.beruehrung")
    test("nicht gebauter Umgebungseffekt wird gemeldet", "umgebung.nicht_gebaut" in mit(lambda b: b["sz01"]["effekte"][0].update(gebaut=False, grund="Test")), F, "umgebung.nicht_gebaut", "Umgebungsereignis fehlt")
    test("fehlende Vermessung wird gemeldet", "bau.vermessung_fehlt" in mit(lambda b: b["sz03"].update(vermessung=[])), F, "bau.vermessung_fehlt", "Pruefung nicht moeglich")
    test("Fortbewegung ohne gemessenen Fussaufsatz wird gemeldet", "ton.schritte_fehlen" in mit(lambda b: b["sz01"]["bewegungen"][0].update(aufsaetze=[])), F, "ton.schritte_fehlen", "Schritt-Ton fehlt")
    # ---- Korrektur nach Ursache, mit Grenze
    b = copy.deepcopy(b0)
    zeilen(b, "sz01", nah["nr"], "kind", oben_frei=-0.03)
    bef = befund.einordnen(S3.vergleiche(m, b))
    k1, a1 = S3.korrigiere(bef, {})
    key = f"sz01/{nah['nr']}"
    test("Korrektur: angeschnittener Kopf -> Bildhoehe dieser Einstellung x 1,10, sonst nichts", k1 == {key: {"faktor": 1.1, "dx": 0.0, "dz": 0.0}} and a1[0]["modul"].startswith("studio/bau3.py"), FU,
         "sollist3.korrigiere", "Selbstkorrektur aendert das Falsche", k1)
    k = k1
    for _ in range(8):
        k, a = S3.korrigiere(bef, k)
    test("Korrektur hat eine feste Grenze (Faktor hoechstens 1,5) und endet als 'nicht loesbar' – keine Endlosschleife", k[key]["faktor"] <= 1.5 and a[0]["aenderung"] is None and
         bef[0]["status"] == "nicht_loesbar", F, "sollist3.korrigiere", "Endlosschleife")
    b = copy.deepcopy(b0)
    b["sz01"]["effekte"][0].update(gebaut=False, grund="Test")
    test("nicht korrigierbarer Befund loest keine Korrektur aus", S3.korrigiere(S3.vergleiche(m, b), {}) == ({}, []), A, "sollist3.korrigiere")


# ====================================================================== Kette: Tabelle, Tore, Bausteine
def test_kette():
    GRUPPE[0] = "kette"
    t = kette.tabelle()
    namen = ["Geschichte eingeben", "Geschichte analysieren", "Ereignisse und Beziehungen verstehen", "Drehbuch erstellen", "Szenen planen", "Figuren auswaehlen", "Raeumliche Stellprobe",
             "Bewegungen planen", "Kamera planen", "Umgebung und Licht planen", "Audio planen", "Alle Plaene kontrollieren", "Szenen animieren", "Audio erstellen und synchronisieren",
             "Szenen rendern", "Video zusammensetzen", "Bild und Ton kontrollieren", "Fehler korrigieren", "Erneut rendern, falls erforderlich", "Endprodukt exportieren", "Produktionsbericht"]
    test("die Kette hat genau die 21 Schritte des Master-Auftrags 14, in dieser Reihenfolge", [s["name"] for s in t] == namen and [s["nr"] for s in t] == list(range(1, 22)), D, "kette.SCHRITTE")
    test("alle 21 Schritte haben eine Funktion (kein Schritt 'nicht vorhanden')", all(callable(getattr(kette.Kette, f"s{i}", None)) for i in range(1, 22)) and all(s["stand"] == "vorhanden" for s in t), D, "kette.SCHRITTE",
         "Schritt nicht angebunden")

    def lauf(fehler_in=None, freigabe=True, bis=None, hinweis_in=None):
        def fn(nr):
            def f(k):
                if nr == fehler_in:
                    return [befund.neu("film.datei", "fehler", "Testfehler")], {}
                if nr == hinweis_in:
                    return [befund.neu("film.menschliche_abnahme_fehlt", "hinweis", "Testhinweis")], {}
                return [], {}
            return f
        p = protokoll.Protokoll(None, projekt="test")
        steuerung.fuehre_aus({i: fn(i) for i in range(1, 22)}, p, bis=bis, freigabe_rendern=freigabe, tabelle=kette.tabelle(), immer=(21,))
        return {s["nr"]: s["zustand"] for s in p.daten["schritte"]}, p.daten["gesamturteil"]

    z, u = lauf()
    test("alle Schritte ohne Befund: 'technisch bestanden – menschliche Abnahme ausstehend' (nie 'fertig' oder 'freigegeben')", set(z.values()) == {"bestanden"} and u.startswith("technisch bestanden") and
         "ausstehend" in u, L, "protokoll.gesamturteil", "falsche Erfolgsmeldung", u)
    z, u = lauf(freigabe=False)
    test("ohne Freigabe: Rendern (15) und Export (20) gesperrt, Zusammenbau und Kontrolle laufen nicht, Urteil 'unvollstaendig'", z[15] == "gesperrt" and z[20] == "gesperrt" and
         z[16] == z[17] == "nicht ausgefuehrt" and u == "unvollstaendig" and z[14] == "bestanden", F, "kette: Produktionssperre", "Rendern ohne Freigabe", z)
    z, u = lauf(fehler_in=12)
    test("Fehler in der Plankontrolle (12): gebaut wird noch, GERENDERT wird nicht (15 gesperrt), Urteil 'nicht bestanden'", z[12] == "nicht bestanden" and z[13] == "bestanden" and z[15] == "gesperrt" and
         u == "nicht bestanden", F, "kette: Rendern nur ohne offenen Fehler", "Rendern trotz Fehler", z)
    z, u = lauf(fehler_in=14)
    test("Fehler im Ton (14): es wird nicht gerendert", z[15] == "gesperrt" and u == "nicht bestanden", F, "kette: Rendern nur ohne offenen Fehler", "Rendern trotz Fehler", z)
    z, u = lauf(fehler_in=13)
    test("Bau (13) durchgefallen: Ton, Rendern, Zusammenbau, Export laufen nicht – der Bericht (21) trotzdem", z[14] == "nicht ausgefuehrt" and z[16] == "nicht ausgefuehrt" and z[20] in ("gesperrt", "nicht ausgefuehrt") and
         z[21] == "bestanden", F, "kette: hartes Tor nach dem Bau", "Folgeschritte laufen trotz Fehler", z)
    z, u = lauf(fehler_in=2)
    test("Textverstaendnis (2) durchgefallen: nichts wird geplant", z[3] == z[5] == z[13] == "nicht ausgefuehrt", F, "kette: hartes Tor nach dem Verstehen", "Planung ohne Verstaendnis", z)
    z, u = lauf(bis=13)
    test("--bis 13: Schritte danach 'nicht ausgefuehrt', Bericht laeuft, Urteil 'unvollstaendig'", z[14] == "nicht ausgefuehrt" and z[21] == "bestanden" and u == "unvollstaendig", L, "kette: Teilstrecke")
    z, u = lauf(hinweis_in=17)
    test("nur Hinweise: Schritt 'bestanden mit Hinweisen', Export laeuft", z[17] == "bestanden mit Hinweisen" and z[20] == "bestanden", A, "kette: Hinweise sperren nicht")
    with tempfile.TemporaryDirectory() as tmp:
        k = kette.Kette(tmp, aus=os.path.join(tmp, "aus"))
        bef, _ = k.s1({})
        test("fehlende Geschichte wird als Fehler gemeldet", regeln(bef, "fehler") == ["geschichte.eingabe"], F, "geschichte.eingabe", "leere Eingabe")
        open(os.path.join(tmp, "geschichte.txt"), "w", encoding="utf-8").write("„Lauf!“, rief die Mutter. Jonas rannte nach links.")
        k = kette.Kette(tmp, aus=os.path.join(tmp, "aus"))
        k.s1({}); k.s2({})
        st, n = k._sprechtext()
        teile = st["saetze"][0].get("teile", [])
        test("Rollenstimme: die woertliche Rede bekommt einen eigenen Teil mit anderer Stimmlage, der Begleitsatz bleibt beim Erzaehler", n == 1 and len(teile) == 2 and teile[0]["text"] == "Lauf!" and
             teile[0]["rolle"] != "erzaehler" and "tonhoehe_halbtoene" in teile[0] and teile[1]["rolle"] == "erzaehler" and "teile" not in st["saetze"][1], FU, "kette._sprechtext", "Rede ohne Rolle", teile)
    test("Stand der Bauprogramme ist eine Pruefsumme (gerenderte Bilder werden bei geaendertem Bau verworfen)", re.fullmatch(r"[0-9a-f]{16}", kette.stand_des_baus()) is not None, D, "kette.stand_des_baus")


# ====================================================================== Ton: Urteil und Klangerzeuger
def test_ton():
    GRUPPE[0] = "ton"
    R = "ton.mischung"
    gut = {"lufs": -16.4, "spitze_dbfs": -1.5}
    test("Mischung im Ziel: kein Befund", kette.ton_urteil(gut, -16.4, 12.0) == [], A, R)
    test("Lautheit 2 LUFS zu leise: Fehler", regeln(kette.ton_urteil({"lufs": -18.5, "spitze_dbfs": -3.0}, -16.4, 12.0)) == [R], F, R, "falsche Lautheit")
    test("Lautheit genau an der Grenze (1,5 LUFS daneben): kein Befund", kette.ton_urteil({"lufs": -17.9, "spitze_dbfs": -3.0}, -16.4, 12.0) == [], L, R)
    test("keine Lautheit messbar (stumm): Fehler", regeln(kette.ton_urteil({"lufs": None, "spitze_dbfs": None}, -16.4, 12.0)) == [R], F, R, "Ton stumm")
    test("Spitzenpegel -0,2 dBFS: Fehler (Uebersteuerung)", regeln(kette.ton_urteil({"lufs": -16.4, "spitze_dbfs": -0.2}, -16.4, 12.0)) == [R], F, R, "Uebersteuerung")
    test("Spitzenpegel -1,0 dBFS: kein Befund (Grenze)", kette.ton_urteil({"lufs": -16.4, "spitze_dbfs": -1.0}, -16.4, 12.0) == [], L, R)
    test("Sprache nur 3 dB ueber der Begleitung: Fehler (Musik ueberdeckt Sprache)", regeln(kette.ton_urteil(gut, -16.4, 3.0)) == [R], F, R, "Musik ueberdeckt Sprache")
    test("Sprache 6 dB ueber der Begleitung: kein Befund (Grenze)", kette.ton_urteil(gut, -16.4, 6.0) == [], L, R)
    V_ = "ton.verstaendlichkeit"
    ber = lambda richtig: {"woerter": 40, "richtig_erkannt": richtig, "anteil": richtig / 40, "abweichungen": []}
    test("Verstaendlichkeit: Mischung und rohe Stimme gleich gut verstanden (39 von 40): kein Befund", kette.verstaendlichkeit_urteil(ber(39), ber(39)) == [], A, V_)
    test("Verstaendlichkeit: die Mischung kostet 8 von 40 Woertern: Fehler (Begleitung ueberdeckt Sprache)", regeln(kette.verstaendlichkeit_urteil(ber(31), ber(39)), "fehler") == [V_], F, V_, "Musik ueberdeckt Sprache")
    test("Verstaendlichkeit: seltene Woerter schon in der rohen Stimme nicht erkannt (33 von 40 in beiden): Hinweis, kein Fehler der Mischung", regeln(kette.verstaendlichkeit_urteil(ber(33), ber(33)), "hinweis") == [V_] and
         regeln(kette.verstaendlichkeit_urteil(ber(33), ber(33)), "fehler") == [], L, V_)
    test("Verstaendlichkeit: genau 10 % Verlust (4 von 40): noch kein Fehler (Grenze)", regeln(kette.verstaendlichkeit_urteil(ber(35), ber(39)), "fehler") == [], L, V_)
    import numpy as np
    with tempfile.TemporaryDirectory() as tmp:
        def datei(name, pegel):
            t = np.arange(48000 * 4) / 48000.0
            x = (np.sin(2 * np.pi * 440 * t) * pegel * 32767).astype(np.int16)
            with wave.open(os.path.join(tmp, name), "w") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes(x.tobytes())
            return os.path.join(tmp, name)
        laut, leise = kette.lautheit(datei("laut.wav", 0.99)), kette.lautheit(datei("leise.wav", 0.01))
        test("Lautheitsmessung an einer echten Datei: lauter Ton wird als Uebersteuerung, leiser Ton als zu leise beurteilt", laut["spitze_dbfs"] > -0.9 and leise["lufs"] < -30 and
             kette.ton_urteil(laut, -16.4, 12.0) and kette.ton_urteil(leise, -16.4, 12.0), F, R, "Messung erkennt nichts", (laut, leise))
    spec = importlib.util.spec_from_file_location("tonmischung_test", os.path.join(WURZEL, "werkzeuge", "tonmischung.py"))
    tm = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tm)
    neu = ("schritt_lauf", "aufprall", "auftritt", "wind_heulen", "donner", "donner_fern", "bruellen", "schritte_fern")
    kaputt = []
    for n in neu:
        x = tm.EFFEKTE[n][0]()
        if not (x.ndim == 2 and x.shape[1] == 2 and len(x) > 2000 and not np.isnan(x).any() and float(np.abs(x).max()) > 0.05):
            kaputt.append(n)
    test("die acht neuen Klaenge der Tonmischung lassen sich erzeugen (Stereo, nicht leer, keine ungueltigen Werte)", not kaputt, FU, "werkzeuge/tonmischung.EFFEKTE", "Klang fehlt", kaputt)
    m = plan(FILM)
    geplant = {t["art"] for sz in m["szenen"] for t in sz["ton"]} | {"schritt_weich", "schritt_lauf", "stampfen", "landen"}
    kennt = set(tm.EFFEKTE) | {"atmo", "stille"}
    test("jeder Ton, den die Planung oder der Bau erzeugen kann, ist der Tonmischung bekannt", (geplant | set(I.KLANG.values()) | {"wind_heulen", "donner", "donner_fern", "aufprall", "auftritt", "landen", "fluegel"}) <= kennt,
         D, "werkzeuge/tonmischung.EFFEKTE", "geplanter Ton bleibt stumm", sorted((geplant | set(I.KLANG.values())) - kennt))
    test("jede Atmo der Planung ist der Tonmischung bekannt", set(I.ATMO.values()) <= set(tm.ATMO), D, "werkzeuge/tonmischung.ATMO", "Atmo fehlt")


# ====================================================================== Unterlagen
def test_unterlagen():
    GRUPPE[0] = "unterlagen"
    m = plan(FILM)
    v = V.verstehe(FILM)
    z = dict(zeiten_fuer(v), stimme="test", woerter_gesamt=90)
    for s, x in zip(z["saetze"], v["saetze"]):
        s.update(text=x["text"], ende=s["start"] + 1.0)
    with tempfile.TemporaryDirectory() as tmp:
        dateien = unterlagen.schreibe_alle(m, tmp, z, kunst_bau(m), {"lufs": -16.4})
        texte = {os.path.basename(p): open(p, encoding="utf-8").read() for p in dateien}
    test("Produktionsmaterial: Drehbuch, Szenen-, Figuren-, Animations-, Kameraplan und Audiouebersicht werden geschrieben", sorted(texte) == ["animationsplan.md", "audiouebersicht.md", "drehbuch.md", "figurenplan.md",
         "kameraplan.md", "szenenplan.md"] and all(len(t) > 400 for t in texte.values()), FU, "unterlagen.schreibe_alle", "Lieferpaket unvollstaendig")
    test("Drehbuch nennt jeden Satz der Geschichte", all(s["text"] in texte["drehbuch.md"] for s in v["saetze"]), FU, "unterlagen.drehbuch", "Satz fehlt")
    test("Animationsplan nennt die Herkunft jeder Bewegung (text / regel / annahme)", all(w in texte["animationsplan.md"] for w in ("text", "annahme", "regel")), FU, "unterlagen.animationsplan")
    p = protokoll.Protokoll(None, projekt="test")
    steuerung.fuehre_aus({i: (lambda k: ([], {})) for i in range(1, 22)}, p, freigabe_rendern=True, tabelle=kette.tabelle(), immer=(21,))
    bericht = unterlagen.produktionsbericht(p.daten, m, "test")
    test("Produktionsbericht trennt technisch / geometrisch / visuell / menschlich und nennt die menschliche Abnahme 'ausstehend'", all(w in bericht for w in ("technisch", "geometrisch", "visuell", "menschlich", "ausstehend")) and
         "freigegeben" not in bericht.lower().replace("nicht freigegeben", ""), FU, "unterlagen.produktionsbericht", "erfundene Abnahme")


def test_regeln():
    GRUPPE[0] = "regeln"
    plan_regeln = set(re.findall(r'melde\("([a-z_]+\.[a-z_0-9]+)"', open(os.path.join(WURZEL, "studio", "kern", "planpruefung3.py"), encoding="utf-8").read()))
    ist_regeln = set(re.findall(r'melde\("([a-z_]+\.[a-z_0-9]+)"', open(os.path.join(WURZEL, "studio", "kern", "sollist3.py"), encoding="utf-8").read()))
    kette_regeln = set(re.findall(r'_neu\("([a-z_]+\.[a-z_0-9]+)"', open(os.path.join(WURZEL, "studio", "kern", "kette.py"), encoding="utf-8").read()))
    fehlt = sorted((plan_regeln | ist_regeln | kette_regeln) - set(befund.REGELN))
    test("jede Regel aus planpruefung3, sollist3 und kette steht im Regelverzeichnis", not fehlt, D, "befund.REGELN", "Regel ohne Einordnung", fehlt)
    stumm = sorted((plan_regeln | ist_regeln) - AUSGELOEST)
    test("jede Regel aus planpruefung3 und sollist3 wurde in diesem Lauf wirklich ausgeloest (keine Regel ohne Negativtest)", not stumm, L, "Tests decken alle Regeln", "Regel ohne Test", stumm)
    from studio.kern import befund as bf
    krit = {k["id"] for k in json.load(open(os.path.join(HIER, "qualitaetsmatrix.json"), encoding="utf-8"))["kriterien"]}
    falsch = sorted({r for r, (_, k, _) in bf.REGELN.items() if k not in krit})
    test("jede Regel des Verzeichnisses verweist auf ein Kriterium der Qualitaetsmatrix", not falsch, D, "befund.REGELN", "Regel ohne Kriterium", falsch)


def main():
    for t in (test_verstehen, test_buehne, test_inszenierung, test_planpruefung, test_sollist, test_kette, test_ton, test_unterlagen, test_regeln):
        print(t.__name__)
        try:
            t()
        except Exception as e:                                               # ein abgebrochener Testblock ist ein Fehler, kein stilles Ende
            import traceback
            test(f"{t.__name__} abgebrochen: {type(e).__name__}: {e}", False, L, "Testlauf", "Test bricht ab", traceback.format_exc()[-300:])
    ok = sum(e["ok"] for e in ERG)
    json.dump({"bestanden": ok, "gesamt": len(ERG), "tests": ERG}, open(os.path.join(HIER, "berichte", "kern2_selbsttest.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"KERN2-SELBSTTEST {ok} von {len(ERG)} bestanden")
    return 0 if ok == len(ERG) else 1


if __name__ == "__main__":
    sys.exit(main())
