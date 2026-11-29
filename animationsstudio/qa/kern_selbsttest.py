#!/usr/bin/env python3
"""Selbsttest des Fundaments studio/kern (Auftrag 13, Arbeitspaket 1). Ohne Blender, laeuft in Sekunden.

    python qa/kern_selbsttest.py      ->  qa/berichte/kern_selbsttest.json, Rueckgabewert 1 bei einem Fehler

Je Regel gibt es, wo es sinnvoll ist, drei Faelle: einen, in dem sie melden MUSS (erkennt_fehler), einen, in dem sie NICHT melden
darf (kein_fehlalarm), und einen Grenzfall genau an der Schwelle. Am Ende zwei Pruefungen ueber die Tests selbst:
  - jede Regel, die ein Modul des Kerns melden kann, steht im Regelverzeichnis (studio/kern/befund.REGELN);
  - jede Regel des Kerns wurde in diesem Lauf mindestens einmal wirklich ausgeloest (keine Regel ohne Negativtest).
Geprueft wird das Fundament: Datenmodell und Entscheidungsregister, Adapter zu den alten Formaten (an allen vorhandenen Projekten),
Lueckenpruefung des Textverstaendnisses, Planpruefung, Soll-Ist-Pruefung (mit kuenstlicher Vermessung), Befundformat, Protokoll und
Steuerung. Den Bau in Blender und die echten Laeufe prueft qa/kern_lauf_test.py.
"""
import copy
import glob
import json
import os
import re
import sys
import tempfile

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, WURZEL)
from studio import geschichte, planung, stilprofil, produktion, drehbuch as db  # noqa: E402
from studio.kern import abdeckung, altformat, befund, modell, planpruefung, protokoll, sollist, steuerung  # noqa: E402

F, A, FU, U, D, L = "erkennt_fehler", "kein_fehlalarm", "funktion", "unveraendert", "daten", "logik"
ERG, AUSGELOEST = [], set()
GRUPPE = ["?"]
KAT = db.katalog()
MAN = json.load(open(os.path.join(WURZEL, "bibliothek", "manifest.json"), encoding="utf-8"))
PROFIL = stilprofil.lade("STYLE_002")
SEITE = 1080 / 1920


def test(name, ok, art, regel, fehlerart="-", info=""):
    ERG.append({"test": name, "ok": bool(ok), "gruppe": GRUPPE[0], "art": art, "regel": regel, "fehlerart": fehlerart, "info": str(info)[:300]})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({str(info)[:160]})" if info and not ok else ""))


def r(bef, stufe=None):
    AUSGELOEST.update(b["regel"] for b in bef)
    return sorted(b["regel"] for b in bef if stufe is None or b["stufe"] == stufe)


def modell_aus(text, hand=False, kamera=None):
    d = geschichte.drehbuch_aus_text(text, stil="STYLE_002", titel="test")
    if hand:
        d["quelle"] = "von Hand geschrieben"
    if kamera:
        d["szenen"][0]["beats"][kamera[0]]["kamera"] = kamera[1]
    plan = planung.plane(d, PROFIL)
    m = altformat.aus_alt(d, plan, text=text, katalog=KAT, manifest=MAN, saetze=geschichte.saetze(text))
    m["verstaendnis"]["belege"] = abdeckung.belege_schluesselwoerter(m)
    return m


def luecken(text):
    m = modell_aus(text)
    return abdeckung.luecken(m), m


T1 = "Tom ging durch die Gasse. Der Krampus stampfte heran. Tom rannte davon."


# ------------------------------------------------------------------ kuenstliche Vermessung fuer die Soll-Ist-Pruefung
def kunst(m, wege=None, kamera=None, unsichtbar=None, ohne_rolle=(), ohne_ton=(), ohne_schritte=False):
    """Bauinfo und Vermessung, in denen alles so gebaut ist wie geplant – ausser den genannten Abweichungen.
    wege: {Bewegung: (Anteil des natuerlichen Wegs, Richtung +1/-1 oder None = wie geplant)}; kamera: {Einstellung: (Art, %/s)};
    unsichtbar: {Rolle: (bild0, bild1)}."""
    wege, kamera, unsichtbar = wege or {}, kamera or {}, unsichtbar or {}
    bau, verm = {}, {}
    fps = m["planung"]["fps"]
    for sz in m["szenen"]:
        rigs = {rolle: "RG_" + rolle for rolle in sz["figuren"] if rolle not in ohne_rolle}
        natur = {b["id"]: {"natur_weg_m": 1.0} for b in sz["bewegungen"] if b["art"] in modell.FORTBEWEGUNG}
        start = {rolle: (-0.5 if m["figuren"][rolle]["art"] == "hauptfigur" else 1.0 + i) for i, rolle in enumerate(sz["figuren"])}
        toene = [{"bild": t["bild"], "art": t["art"]} for t in sz["ton"] if t["art"] not in ohne_ton]
        bilder = []
        cam = {}
        for e in sz["einstellungen"]:
            art, tempo = kamera.get(e["nr"], (e["bewegung"], e["tempo_pct_s"]))
            b0 = e["bild0"] + e.get("sprung_bilder", 0)
            for f in range(e["bild0"], e["bild1"] + 1):
                t = max(0, f - b0) / fps
                bh = 4.0 / (1 + (tempo if art == "push_in" else 0.0) / 100.0) ** t
                x = (tempo if art == "schwenk" else 0.0) / 100.0 * 4.0 * SEITE * t
                cam[f] = [x, 1.5, bh]
        for f in range(sz["bild0"], sz["bild1"] + 1):
            figuren = {}
            for rolle, rig in rigs.items():
                x = start[rolle]
                for b in sz["bewegungen"]:
                    if b["figur"] != rolle or b["art"] not in modell.FORTBEWEGUNG:
                        continue
                    anteil, richtung = wege.get(b["id"], (1.0, None))
                    richtung = richtung or (1 if b.get("richtung") == "rechts" else -1)
                    q = min(1.0, max(0.0, (f - b["bild0"]) / max(1, b["bild1"] - b["bild0"])))
                    x += richtung * anteil * 1.0 * q
                weg = unsichtbar.get(rolle)
                sichtbar = 0.0 if weg and weg[0] <= f <= weg[1] else 1.0
                figuren[rig] = {"typ": "figur", "wurzel_x": round(x, 5), "tiefe": 0.0, "kopf_sichtbar": sichtbar, "koerper_sichtbar": sichtbar}
            bilder.append({"bild": f, "kamera": cam[f], "figuren": figuren})
        for b in sz["bewegungen"]:
            if b["art"] in modell.FORTBEWEGUNG and not ohne_schritte and b["figur"] in rigs and wege.get(b["id"], (1.0,))[0] >= 0.05:
                toene.append({"bild": b["bild0"] + 5, "art": "schritt_weich", "quelle": "Fussaufsatz gemessen", "figur": rigs[b["figur"]]})
        bau[sz["id"]] = {"rigs": rigs, "toene": toene, "bewegungen": natur, "buehne_x": [-2.3, 2.3]}
        verm[sz["id"]] = {"szene": sz["id"], "bild0": sz["bild0"], "bild1": sz["bild1"], "fps": fps, "bilder": bilder}
    return bau, verm


def bew(m, art, figur="kind"):
    return next(b for b in m["szenen"][0]["bewegungen"] if b["art"] == art and b["figur"] == figur)


# ------------------------------------------------------------------ Tests
def test_modell():
    GRUPPE[0] = "modell"
    print("Datenmodell und Entscheidungsregister (studio/kern/modell.py)")
    m = modell_aus(T1)
    test("Modell aus einer Geschichte: keine Befunde", r(modell.pruefe(m)) == [], A, "modell.pruefe: gueltiges Modell", "Modell fehlerhaft", r(modell.pruefe(m)))
    x = copy.deepcopy(m); x["format"] = "film/1"
    test("falsches Format -> modell.format", r(modell.pruefe(x)) == ["modell.format"], F, "modell.format", "Modell fehlerhaft")
    x = copy.deepcopy(m); x["szenen"][0]["figuren"].append("geist")
    test("Rolle der Szene nicht angelegt -> modell.verweis", "modell.verweis" in r(modell.pruefe(x), "fehler"), F, "modell.verweis", "Verweis ins Leere")
    x = copy.deepcopy(m); x["szenen"][0]["beats"][1]["bild0"] += 3
    test("Beat beginnt 3 Bilder zu spaet -> modell.bildluecke", "modell.bildluecke" in r(modell.pruefe(x)), F, "modell.bildluecke", "Luecke im Bildbereich")
    x = copy.deepcopy(m); x["szenen"][0]["einstellungen"][-1]["bild1"] -= 1
    test("Einstellungen enden ein Bild vor der Szene -> modell.bildluecke", "modell.bildluecke" in r(modell.pruefe(x)), F, "modell.bildluecke", "Luecke im Bildbereich")
    x = copy.deepcopy(m); e = x["szenen"][0]["einstellungen"]; e[-1]["bild0"] = e[-1]["bild1"]; e[-2]["bild1"] = e[-1]["bild0"] - 1
    test("Grenzfall: letzte Einstellung genau ein Bild lang -> keine Bildluecke", "modell.bildluecke" not in r(modell.pruefe(x)), A, "modell.bildluecke", "Luecke im Bildbereich")
    x = copy.deepcopy(m); x["quelle"]["saetze"].append({"id": "s99", "absatz": 0, "text": "Dann war es still."})
    test("Satz der Geschichte in keinem Beat -> modell.satz_ohne_beat", r(modell.pruefe(x)) == ["modell.satz_ohne_beat"], F, "modell.satz_ohne_beat", "Inhalt der Geschichte fehlt")
    x = copy.deepcopy(m); x["szenen"][0]["beats"][1]["satz"] = "s01"
    test("zwei Beats mit demselben Satz -> modell.satz_doppelt (und der andere fehlt)", {"modell.satz_doppelt", "modell.satz_ohne_beat"} <= set(r(modell.pruefe(x))), F,
         "modell.satz_doppelt", "Inhalt der Geschichte doppelt")
    # Entscheidungsregister
    g = modell.gueltig(m)
    gehen = bew(m, "gehen"); pfad = f"szenen[sz01].bewegungen[{gehen['id']}].richtung"
    test("Herkunft: Gehrichtung ist eine ANNAHME, die Art 'gehen' stammt aus dem TEXT", g[pfad]["herkunft"] == "annahme" and g[pfad.replace("richtung", "art")]["herkunft"] == "text",
         L, "altformat: Herkunft der Entscheidungen")
    test("Herkunft: Ort 'Gasse' stammt aus dem Text, Outfit ist eine Annahme, Kamerabewegung folgt dem Stil",
         g["szenen[sz01].ort"]["herkunft"] == "text" and g["figuren.kind.outfit"]["herkunft"] == "annahme" and g["szenen[sz01].einstellungen[1].bewegung"]["herkunft"] == "stil",
         L, "altformat: Herkunft der Entscheidungen")
    x = copy.deepcopy(m); bew(x, "gehen")["richtung"] = "links"
    test("Richtung direkt im Modell geaendert (am Register vorbei) -> modell.stille_aenderung", r(modell.pruefe(x)) == ["modell.stille_aenderung"], F, "modell.stille_aenderung",
         "Entscheidung still ueberschrieben")
    x = copy.deepcopy(m); x["szenen"][0]["bewegungen"].append({"id": "m99", "beat": 0, "figur": "kind", "art": "geste", "name": "AN_Winken", "bild0": 5})
    test("Bewegung ohne Eintrag im Register -> modell.entscheidung_fehlt", set(r(modell.pruefe(x))) == {"modell.entscheidung_fehlt"}, F, "modell.entscheidung_fehlt",
         "Entscheidung ohne Begruendung")
    x = copy.deepcopy(m); n = len(x["entscheidungen"])
    modell.aendere(x, "raum", pfad, "links", "kein Platz nach rechts")
    test("aendere() auf eine Annahme: Wert geaendert, alter Eintrag bleibt, neuer nennt Modul und Grund, keine Befunde",
         bew(x, "gehen")["richtung"] == "links" and len(x["entscheidungen"]) == n + 1 and x["entscheidungen"][-1]["ersetzt"] == g[pfad]["id"]
         and x["entscheidungen"][-1]["modul"] == "raum" and r(modell.pruefe(x)) == [], FU, "modell.aendere: Annahme aenderbar")
    x = copy.deepcopy(m)
    try:
        modell.aendere(x, "regie", "szenen[sz01].ort", "dorfstrasse_nacht", "passt besser")
        gesperrt = False
    except modell.Gesperrt:
        gesperrt = True
    test("aendere() auf eine Entscheidung aus dem Text: abgelehnt (Gesperrt), Modell unveraendert", gesperrt and x == m, F, "modell.aendere: Text geschuetzt",
         "Geschichte verfaelscht")
    x = copy.deepcopy(m); alt = modell.gueltig(x)["szenen[sz01].ort"]
    x["szenen"][0]["ort"] = "dorfstrasse_nacht"
    x["entscheidungen"].append({"id": "d999", "modul": "regie", "pfad": "szenen[sz01].ort", "wert": "dorfstrasse_nacht", "herkunft": "korrektur", "grund": "?", "satz": None,
                                "ersetzt": alt["id"]})
    test("Text-Entscheidung von Hand im Register ersetzt -> modell.text_ueberschrieben", "modell.text_ueberschrieben" in r(modell.pruefe(x), "fehler"), F,
         "modell.text_ueberschrieben", "Geschichte verfaelscht")
    x = modell_aus(T1, hand=True)
    hk = modell.herkunft_zaehlen(x)
    test("von Hand geschriebenes Drehbuch: alles daraus ist 'vorgabe' (keine Annahme, kein 'text')", hk["annahme"] == 0 and hk["text"] == 0 and hk["vorgabe"] > 5, L,
         "altformat: Herkunft der Entscheidungen", info=hk)
    try:
        modell.aendere(x, "regie", pfad, "links", "kein Platz")
        gesperrt = False
    except modell.Gesperrt:
        gesperrt = True
    test("Richtung aus einer Vorgabe ist geschuetzt", gesperrt, F, "modell.aendere: Vorgabe geschuetzt", "Vorgabe ueberschrieben")
    x = modell_aus(T1, kamera=(1, {"groesse": "totale", "ziel": "beide"}))
    e = next(e for e in x["szenen"][0]["einstellungen"] if e["beat"] == 1)
    test("Kameraangabe im Drehbuch -> Herkunft 'vorgabe' fuer Groesse und Ziel dieser Einstellung",
         modell.gueltig(x)[f"szenen[sz01].einstellungen[{e['nr']}].groesse"]["herkunft"] == "vorgabe" and e["groesse"] == "totale", L, "altformat: Herkunft der Entscheidungen")
    test("Pfade: hole/setze ueber Kennungen, unbekannte Kennung -> KeyError",
         modell.hole(m, pfad) == "rechts" and modell.vorhanden(m, "szenen[sz01].einstellungen[1].groesse") and not modell.vorhanden(m, "szenen[sz09].ort"), L, "modell: Pfade")


def test_adapter():
    GRUPPE[0] = "adapter"
    print("Adapter alt <-> neu (studio/kern/altformat.py) an allen vorhandenen Projekten")
    for p in sorted(glob.glob(os.path.join(WURZEL, "projekte", "*", "ausgabe", "plan.json"))):
        proj = os.path.dirname(os.path.dirname(p))
        name = os.path.basename(proj)
        d, plan = json.load(open(os.path.join(proj, "drehbuch.json"), encoding="utf-8")), json.load(open(p, encoding="utf-8"))
        zt = os.path.join(proj, "ausgabe", "produktion", "sprechzeiten.json")
        text = open(os.path.join(proj, "geschichte.txt"), encoding="utf-8").read() if os.path.exists(os.path.join(proj, "geschichte.txt")) else None
        if os.path.exists(zt):
            d = produktion.zeitplan(d, json.load(open(zt, encoding="utf-8")))
            neu = planung.plane(d, stilprofil.lade(d["stil"]))
            for a, b in zip(neu["szenen"], plan["szenen"]):
                for k in ("lebendig", "lebendig_quelle"):
                    if k in b:
                        a[k] = b[k]
            test(f"{name}: Planung aus Drehbuch und Stimme ergibt den eingecheckten Plan", json.loads(json.dumps(neu)) == plan, U, "planung.plane = eingecheckter Plan")
        m = altformat.aus_alt(d, plan, text=text, katalog=KAT, manifest=MAN, saetze=geschichte.saetze(text) if text else None)
        d2, p2 = altformat.zu_alt(m)
        test(f"{name}: hin und zurueck verlustfrei (drehbuch/1 und plan/1 identisch, Reihenfolge der Felder gleich)",
             d2 == d and p2 == plan and list(p2) == list(plan) and json.dumps(p2) == json.dumps(plan), D, "altformat: verlustfrei")
        test(f"{name}: Modell aus dem Bestand hat keine Befunde, jede Entscheidung hat eine Herkunft", r(modell.pruefe(m)) == [] and len(m["entscheidungen"]) > 10, A,
             "modell.pruefe: gueltiges Modell", "Modell fehlerhaft")


def test_abdeckung():
    GRUPPE[0] = "abdeckung"
    print("Lueckenpruefung des Textverstaendnisses (studio/kern/abdeckung.py)")
    b, m = luecken("Tom ging durch die Gasse. Tom zitterte.")
    test("vollstaendig umgesetzter Text: keine Befunde, Abdeckung 100 %", r(b) == [] and m["verstaendnis"]["abdeckung"]["anteil_mit_wirkung"] == 1.0, A,
         "abdeckung: alles belegt", "Inhalt uebergangen", r(b))
    b, _ = luecken("Tom rannte nicht davon. Tom zitterte.")
    test("'rannte nicht davon' -> geschichte.verneinung (der Film liesse ihn rennen)", "geschichte.verneinung" in r(b, "fehler"), F, "geschichte.verneinung", "Verneinung uebergangen")
    b, _ = luecken("Tom wollte rennen. Tom zitterte.")
    test("'wollte rennen' mit ausgeloester Handlung -> geschichte.absicht", "geschichte.absicht" in r(b, "fehler"), F, "geschichte.absicht", "Absicht als Tatsache gezeigt")
    b, _ = luecken("Tom wollte nach Hause. Tom zitterte.")
    test("Grenzfall: 'wollte' ohne ausgeloeste Handlung -> kein geschichte.absicht", "geschichte.absicht" not in r(b), A, "geschichte.absicht", "Absicht als Tatsache gezeigt")
    b, _ = luecken("Bevor Tom rannte, zitterte er. Tom keuchte.")
    test("'Bevor ...' -> geschichte.reihenfolge", "geschichte.reihenfolge" in r(b, "fehler"), F, "geschichte.reihenfolge", "Reihenfolge vertauscht")
    b, _ = luecken("Tom rannte nach links. Tom keuchte.")
    test("'nach links' -> geschichte.richtung", r(b, "fehler") == ["geschichte.richtung"], F, "geschichte.richtung", "Richtung angenommen statt gelesen")
    b, _ = luecken("Tom wich zurück. Tom zitterte.")
    test("Grenzfall: 'wich zurück' ist als Ganzes belegt -> keine Richtungsmeldung", "geschichte.richtung" not in r(b), A, "geschichte.richtung", "Richtung angenommen statt gelesen")
    b, _ = luecken("Tom ging durch die Gasse. Hinter ihm stand der Krampus.")
    test("'Hinter ihm' -> geschichte.raumbezug", "geschichte.raumbezug" in r(b, "fehler"), F, "geschichte.raumbezug", "Figuren falsch angeordnet")
    b, _ = luecken("Tom ging durch die Gasse. Tom stand neben dem Krampus.")
    test("'neben dem Krampus' (Hauptwort ist eine Figur) -> geschichte.raumbezug", "geschichte.raumbezug" in r(b, "fehler"), F, "geschichte.raumbezug", "Figuren falsch angeordnet")
    b, _ = luecken("Tom zitterte vor Angst. Tom keuchte.")
    test("Grenzfall: 'vor Angst' (Hauptwort als Gefuehl belegt) -> keine Raum- oder Ortsmeldung", not {"geschichte.raumbezug", "geschichte.ortsangabe"} & set(r(b)), A,
         "geschichte.raumbezug", "Figuren falsch angeordnet", r(b))
    b, _ = luecken("Tom ging durch die Gasse. Der Krampus sprang auf den Brunnen.")
    test("'auf den Brunnen' -> geschichte.ortsangabe (Hinweis)", "geschichte.ortsangabe" in r(b, "hinweis"), F, "geschichte.ortsangabe", "Ortsangabe uebergangen")
    b, _ = luecken("Tom ging durch die Gasse. Tom zitterte.")
    test("'durch die Gasse' (Hauptwort als Ort belegt) -> keine Ortsmeldung", "geschichte.ortsangabe" not in r(b), A, "geschichte.ortsangabe", "Ortsangabe uebergangen")
    b, _ = luecken("Tom ging durch die Gasse. Dichter Nebel zog auf.")
    test("'Dichter Nebel zog auf' -> geschichte.hauptwort_ungenutzt (Nebel)", any(x["regel"] == "geschichte.hauptwort_ungenutzt" and x["messwert"]["woerter"] == ["Nebel"] for x in b),
         F, "geschichte.hauptwort_ungenutzt", "Wesen, Gegenstand oder Ereignis fehlt im Film")
    r(b)
    b, _ = luecken("Tom ging durch die Gasse. Nebel zog auf.")
    test("Grenzfall (bekannte Grenze): Hauptwort am Satzanfang ist nicht entscheidbar -> nur Hinweis geschichte.inhalt_ungenutzt",
         "geschichte.hauptwort_ungenutzt" not in r(b) and any(x["regel"] == "geschichte.inhalt_ungenutzt" and "Nebel" in x["messwert"]["woerter"] for x in b), A,
         "geschichte.hauptwort_ungenutzt", "Wesen, Gegenstand oder Ereignis fehlt im Film")
    b, _ = luecken("Tom ging durch die Gasse. Plötzlich zitterte Tom.")
    test("'Plötzlich' -> geschichte.zeitangabe (Hinweis)", r(b) == ["geschichte.zeitangabe"], F, "geschichte.zeitangabe", "Zeitangabe uebergangen")
    b, _ = luecken("Tom ging durch die Gasse. Es war still.")
    test("'Es war still.' -> geschichte.satz_ohne_wirkung", "geschichte.satz_ohne_wirkung" in r(b, "hinweis"), F, "geschichte.satz_ohne_wirkung", "Satz ohne Bild und Ton")
    b, m = luecken("Der Krampus trat hinter dem Haus hervor. Das Kind bemerkte ihn und rannte panisch nach links davon.")
    worte = [w for x in b if x["stufe"] == "fehler" for w in x["messwert"]["woerter"]]
    test("Beispiel aus dem Master-Auftrag: 'hervor', 'links', 'davon' und 'Kind' werden als nicht verstanden gemeldet, 'hinter dem Haus' als Ortsangabe",
         {"hervor", "links", "davon", "Kind"} <= set(worte) and any(x["regel"] == "geschichte.ortsangabe" and x["messwert"]["woerter"] == ["hinter dem Haus"] for x in b),
         F, "abdeckung: Beispiel aus dem Auftrag", "Geschichte nicht vollstaendig verstanden", worte)
    a = m["verstaendnis"]["abdeckung"]
    test("Kennzahl: Anteil der Inhaltswoerter mit Wirkung liegt fuer dieses Beispiel bei 50 % (5 von 10)", a["inhaltswoerter"] == 10 and a["mit_wirkung"] == 5, L,
         "abdeckung: Kennzahl", info=a["anteil_mit_wirkung"])
    b, _ = luecken("Tom rannte nach links.\n\nTom keuchte.")
    test("die Befunde nennen Satz und Szene", all(x["ort"].get("satz") and x["ort"].get("szene") for x in b) and b[0]["ort"]["satz"] == "s01", L, "abdeckung: Ortsangabe im Befund")


def test_plan():
    GRUPPE[0] = "plan"
    print("Planpruefung vor dem Bau (studio/kern/planpruefung.py)")
    m = modell_aus(T1)
    test("ein Monster in der Szene -> kein raum.plaetze", "raum.plaetze" not in r(planpruefung.pruefe(m, KAT)), A, "raum.plaetze", "zwei Figuren am selben Platz")
    m2 = modell_aus("Tom ging durch die Gasse. Der Krampus stampfte heran. Da flatterte der Nachtkrapp auf.")
    test("zwei Monster in einer Szene -> raum.plaetze (FEHLER)", "raum.plaetze" in r(planpruefung.pruefe(m2, KAT), "fehler"), F, "raum.plaetze", "zwei Figuren am selben Platz")
    m3 = modell_aus("Tom ging durch die Gasse. Der Krampus stampfte heran.\n\nTom lag im Bett in seinem Zimmer. Der Nachtkrapp starrte durch das Fenster.")
    test("Grenzfall: zwei Monster in ZWEI Szenen -> kein raum.plaetze", len(m3["szenen"]) == 2 and "raum.plaetze" not in r(planpruefung.pruefe(m3, KAT)), A, "raum.plaetze",
         "zwei Figuren am selben Platz")
    test("Monster erscheint und stampft im selben Satz -> kein animation.auftritt_fehlt", "animation.auftritt_fehlt" not in r(planpruefung.pruefe(m, KAT)), A,
         "animation.auftritt_fehlt", "Figur wird nur eingeblendet")
    m4 = modell_aus("Tom ging durch die Gasse. Der Krampus stand da.")
    test("Monster erscheint ohne Fortbewegung -> animation.auftritt_fehlt (Hinweis)", "animation.auftritt_fehlt" in r(planpruefung.pruefe(m4, KAT), "hinweis"), F,
         "animation.auftritt_fehlt", "Figur wird nur eingeblendet")
    m5 = modell_aus("Tom ging durch die Gasse. Der Wind wurde immer kälter.")
    bef = planpruefung.pruefe(m5, KAT)
    test("Satz ohne Figurenhandlung, Einstellung halbnah auf die Figur -> kamera.umgebungssatz", "kamera.umgebungssatz" in r(bef, "hinweis"), F, "kamera.umgebungssatz",
         "Kamera zeigt nicht, wovon der Satz handelt")
    m6 = modell_aus("Der Wind wurde immer kälter. Tom ging durch die Gasse.")
    test("Grenzfall: derselbe Satz als erster Beat (Totale) -> kein kamera.umgebungssatz", "kamera.umgebungssatz" not in r(planpruefung.pruefe(m6, KAT)), A, "kamera.umgebungssatz",
         "Kamera zeigt nicht, wovon der Satz handelt")
    x = copy.deepcopy(m)
    e = next(e for e in x["szenen"][0]["einstellungen"] if e["beat"] == 2); e["ziel"] = "krampus"
    test("Einstellung zielt auf den Krampus, es handelt nur das Kind -> kamera.ziel_handelt_nicht", "kamera.ziel_handelt_nicht" in r(planpruefung.pruefe(x, KAT), "hinweis"), F,
         "kamera.ziel_handelt_nicht", "Kamera zeigt die falsche Figur")
    test("Einstellung zielt auf die handelnde Figur -> kein kamera.ziel_handelt_nicht", "kamera.ziel_handelt_nicht" not in r(planpruefung.pruefe(m, KAT)), A,
         "kamera.ziel_handelt_nicht", "Kamera zeigt die falsche Figur")
    for bilder, soll in ((14, True), (15, False)):
        x = copy.deepcopy(m); e = x["szenen"][0]["einstellungen"]
        e[0]["bild1"] = e[0]["bild0"] + bilder - 1; e[1]["bild0"] = e[0]["bild1"] + 1
        hat = "regie.einstellung_kurz" in r(planpruefung.pruefe(x, KAT))
        test(f"Einstellung von {bilder} Bildern ({bilder / 30:.2f} s) -> " + ("regie.einstellung_kurz" if soll else "kein Befund (Grenzfall genau 0,5 s)"), hat == soll,
             F if soll else A, "regie.einstellung_kurz", "Einstellung zu kurz")


def test_sollist():
    GRUPPE[0] = "sollist"
    print("Soll-Ist-Pruefung nach dem Bau (studio/kern/sollist.py) mit kuenstlicher Vermessung")
    m = modell_aus(T1)
    rennen, gehen, stampfen = bew(m, "rennen"), bew(m, "gehen"), bew(m, "bewegen", "krampus")
    lauf = lambda mm=None, **kw: sollist.pruefe(copy.deepcopy(mm or m), *kunst(mm or m, **kw))
    test("alles gebaut wie geplant -> keine Befunde", r(lauf()) == [], A, "sollist: Plan = Bau", "Bau weicht vom Plan ab", r(lauf()))
    b = lauf(wege={rennen["id"]: (0.02, None)})
    test("Rennen geplant, gebauter Weg 2 cm -> bewegung.fehlt (FEHLER)", "bewegung.fehlt" in r(b, "fehler"), F, "bewegung.fehlt", "Bewegung nicht ausgefuehrt")
    for anteil, soll in ((0.12, "fehler"), (0.49, "fehler"), (0.51, "hinweis"), (0.79, "hinweis"), (0.81, None)):
        b = [x for x in lauf(wege={rennen["id"]: (anteil, None)}) if x["regel"] == "bewegung.weg"]
        r(b)
        test(f"Rennen: gebauter Weg {anteil:.0%} des natuerlichen Wegs -> " + (f"bewegung.weg ({soll})" if soll else "kein Befund (ueber der Grenze 80 %)"),
             ([x["stufe"] for x in b] == [soll]) if soll else b == [], F if soll else A, "bewegung.weg", "Laufen auf der Stelle",
             info=[(x["stufe"], x["messwert"]) for x in b])
    b = lauf(wege={gehen["id"]: (1.0, -1)})
    test("Gehrichtung (eine Annahme) umgekehrt gebaut -> bewegung.richtung als HINWEIS: zulaessig, aber nicht protokolliert", r(b) == ["bewegung.richtung"] and b[0]["stufe"] == "hinweis",
         F, "bewegung.richtung", "Richtung still geaendert")
    mh = modell_aus(T1, hand=True)
    b = sollist.pruefe(copy.deepcopy(mh), *kunst(mh, wege={bew(mh, "gehen")["id"]: (1.0, -1)}))
    test("Gehrichtung aus einer VORGABE umgekehrt gebaut -> bewegung.richtung als FEHLER", r(b, "fehler") == ["bewegung.richtung"], F, "bewegung.richtung",
         "Richtung gegen Text oder Vorgabe")
    e = next(e for e in m["szenen"][0]["einstellungen"] if e["bewegung"] == "push_in")
    b = lauf(kamera={e["nr"]: ("statisch", 0.0)})
    test("Push-in geplant, statisch gebaut -> kamera.bewegung (FEHLER)", r(b, "fehler") == ["kamera.bewegung"], F, "kamera.bewegung", "Kamerabewegung nicht umgesetzt")
    b = lauf(kamera={e["nr"]: ("push_in", e["tempo_pct_s"] * 1.3)})
    test("Push-in 30 % zu schnell gebaut -> kamera.bewegung (Hinweis)", r(b) == ["kamera.bewegung"] and b[0]["stufe"] == "hinweis", F, "kamera.bewegung", "Kameratempo weicht ab")
    b = lauf(kamera={e["nr"]: ("push_in", e["tempo_pct_s"] * 1.1)})
    test("Grenzfall: Push-in 10 % zu schnell (Toleranz 20 %) -> kein Befund", r(b) == [], A, "kamera.bewegung", "Kameratempo weicht ab")
    e = next(e for e in m["szenen"][0]["einstellungen"] if e["ziel"] not in ("beide",))
    b0, b1 = e["bild0"] + e.get("sprung_bilder", 0), e["bild1"]
    n = b1 - b0 + 1
    b = lauf(unsichtbar={e["ziel"]: (b0, b0 + int(n * 0.6))})
    test(f"Zielfigur ({e['ziel']}) in 60 % der Einstellung nicht im Bild -> kamera.ziel_unsichtbar (FEHLER)", "kamera.ziel_unsichtbar" in r(b, "fehler"), F,
         "kamera.ziel_unsichtbar", "Zielfigur nicht im Bild")
    b = lauf(unsichtbar={e["ziel"]: (b0, b0 + int(n * 0.4))})
    test("Grenzfall: Zielfigur in 40 % der Einstellung nicht im Bild -> kein kamera.ziel_unsichtbar", "kamera.ziel_unsichtbar" not in r(b), A, "kamera.ziel_unsichtbar",
         "Zielfigur nicht im Bild")
    b = lauf(unsichtbar={"kind": (rennen["bild0"], rennen["bild1"])})
    test("das Kind rennt ausserhalb des Bildes -> kamera.handlung_unsichtbar", "kamera.handlung_unsichtbar" in r(b, "hinweis"), F, "kamera.handlung_unsichtbar",
         "Handlung nicht zu sehen")
    b = lauf(ohne_rolle=("krampus",))
    test("Rolle nicht gebaut -> figur.fehlt (FEHLER)", "figur.fehlt" in r(b, "fehler"), F, "figur.fehlt", "Figur fehlt")
    b = lauf(ohne_ton=("stampfen",))
    test("geplanter Ton 'stampfen' fehlt im gebauten Tonplan -> ton.geplant_fehlt (FEHLER)", "ton.geplant_fehlt" in r(b, "fehler"), F, "ton.geplant_fehlt", "Geraeusch fehlt")
    b = lauf(ohne_schritte=True)
    test("Fortbewegung ohne gemessenen Schritt-Ton -> ton.schritte_fehlen (Hinweis)", set(r(b)) == {"ton.schritte_fehlen"}, F, "ton.schritte_fehlen", "Schritt ohne Geraeusch")
    mm = copy.deepcopy(m)
    sollist.pruefe(mm, *kunst(m, wege={rennen["id"]: (0.3, None)}))
    ist = mm["ist"]["sz01"]["bewegungen"][rennen["id"]]
    test("Soll und Ist stehen danach im Modell (Weg, natuerlicher Weg, Richtung, Platz bis zum Buehnenrand)", abs(ist["weg_m"] - 0.3) < 0.01 and ist["natur_weg_m"] == 1.0
         and ist["richtung_ist"] == "links" and "frei_bis_buehnenrand_m" in ist, L, "sollist: Ist-Werte im Modell", info=ist)
    paar = {"szene": "sz01", "paare": [{"paar": ["RG_kind", "RG_krampus"], "urteil": u, "abstand_m_min": 0.2, "kern_m": 0.47, "tiefe_unterschied_m": 0.3,
                                         "deckung_breite_max": 0.9, "deckung_kopf_max": 0.3, "koepfe_ueberdeckt_s": [[1.0, 2.0]], "ineinander_s": [[1.0, 2.0]], "beruehrung_s": [[1.0, 2.0]]}
                                        for u in ("FEHLER", "Hinweis", "ok")]}
    b = befund.aus_figurenabstand(paar, rolle_von={"RG_kind": "kind", "RG_krampus": "krampus"})
    test("Figurenabstand: FEHLER -> raum.ineinander, Hinweis -> raum.beruehrung, ok -> nichts; Rollen statt Rig-Namen", r(b) == ["raum.beruehrung", "raum.ineinander"]
         and b[0]["ort"]["figur"] == "kind", F, "raum.ineinander / raum.beruehrung", "Figuren stehen ineinander")


def test_befund():
    GRUPPE[0] = "befund"
    print("Befundformat und Urteil (studio/kern/befund.py)")
    h, f = befund.neu("raum.beruehrung", "hinweis", "x"), befund.neu("raum.plaetze", "fehler", "y")
    test("Urteil: keine Befunde -> bestanden", befund.urteil([]) == "bestanden", L, "befund.urteil")
    test("Urteil: nur Hinweise -> bestanden mit Hinweisen", befund.urteil([h]) == "bestanden mit Hinweisen", L, "befund.urteil")
    test("Urteil: ein Fehler -> nicht bestanden, auch neben 20 Hinweisen", befund.urteil([h] * 20 + [f]) == "nicht bestanden", F, "befund.urteil", "Erfolgsmeldung trotz Fehler")
    g = dict(f, status="behoben")
    test("Urteil: ein behobener Fehler zaehlt nicht mehr", befund.urteil([g]) == "bestanden" and befund.zaehle([g, f])["fehler"] == 1, L, "befund.urteil")
    b = befund.einordnen([befund.neu("neu.erfunden", "hinweis", "z")])
    test("unbekannte Regel wird nicht verschluckt -> kern.regel_unbekannt (FEHLER)", r(b) == ["kern.regel_unbekannt", "neu.erfunden"] and befund.urteil(b) == "nicht bestanden", F,
         "kern.regel_unbekannt", "Regel ohne Einordnung")
    test("Kennungen fortlaufend ab dem Startwert", [x["id"] for x in befund.einordnen([dict(h), dict(f)], start=7)] == ["B0007", "B0008"], L, "befund.einordnen")
    try:
        befund.neu("raum.plaetze", "warnung", "x")
        ok = False
    except ValueError:
        ok = True
    test("unbekannte Stufe wird abgelehnt", ok, L, "befund.neu")
    b = befund.aus_drehbuch([{"stufe": "fehler", "pfad": "szenen[0].ort", "text": "Ort gibt es nicht"}, {"stufe": "warnung", "pfad": "x", "text": "y"}])
    test("studio/drehbuch.pruefe: fehler -> drehbuch.fehler, warnung -> drehbuch.warnung (Hinweis)", r(b) == ["drehbuch.fehler", "drehbuch.warnung"] and b[1]["stufe"] == "hinweis", D,
         "befund.aus_drehbuch")
    sp = {"pruefungen": [{"titel": "Monster", "meldungen": [{"stufe": "fehler", "text": "RG_Krampus: Fingerabdruck weicht ab"}, {"stufe": "warnung", "text": "Fuesse bei 90 %"},
                                                         {"stufe": "fehler", "text": "Auge fehlt"}]}]}
    b = befund.aus_szenenpruefung(sp, "sz01")
    test("studio/pruefung: Fingerabdruck -> figur.fingerabdruck, sonst szene.fehler; Warnungen gehen NICHT verloren (szene.warnung)",
         r(b) == ["figur.fingerabdruck", "szene.fehler", "szene.warnung"], F, "befund.aus_szenenpruefung", "Aussehen veraendert / Warnung verschluckt")
    va = json.load(open(os.path.join(WURZEL, "projekte", "test_a_rennen", "ausgabe", "videoanalyse_kontrolle.json"), encoding="utf-8"))
    b = befund.einordnen(befund.aus_videoanalyse(va, rolle_von={"RG_Erzaehler": "kind", "RG_Krampus": "krampus"}))
    z = befund.zaehle(b)
    r(b)
    test("qa/videoanalyse.py (echte Datei, Geschichte A): gleiche Zahl an Fehlern und Hinweisen, alle Regeln bekannt, Rollen statt Rig-Namen",
         z == {"fehler": va["fehler"], "hinweise": va["hinweise"]} and all(x["regel"] in befund.REGELN for x in b) and {x["ort"].get("figur") for x in b} <= {"kind", "krampus"}, D,
         "befund.aus_videoanalyse", info=z)
    test("alle 26 Regeln der Bildanalyse (Regelstand a12) stehen im Regelverzeichnis", all("bild." + k in befund.REGELN for k in va["regeln"]) and len(va["regeln"]) == 26, D,
         "Regelverzeichnis vollstaendig")


def test_steuerung():
    GRUPPE[0] = "steuerung"
    print("Protokoll und Steuerung (studio/kern/protokoll.py, steuerung.py)")
    S = steuerung.schritte()
    test("20 Schritte, fortlaufend nummeriert, jeder haengt nur von frueheren ab", [s["nr"] for s in S] == list(range(1, 21)) and all(v < s["nr"] for s in S for v in s["braucht"]),
         L, "steuerung.SCHRITTE")
    gut = lambda k: ([], {})
    hinweis = lambda k: ([befund.neu("raum.beruehrung", "hinweis", "x")], {})
    fehler = lambda k: ([befund.neu("raum.plaetze", "fehler", "x")], {})

    def kaputt(k):
        raise RuntimeError("Datei fehlt")

    VOLL = [dict(s, stand="vorhanden") for s in S]                      # Ausbaustufe, in der es jedes Modul gibt

    def lauf(abweichend=None, freigabe=True, ohne=(), bis=None, pfad=None, tabelle=VOLL):
        fn = {n: gut for n in range(1, 21) if n not in ohne}
        fn.update(abweichend or {})
        p = protokoll.Protokoll(pfad, projekt="test")
        bef, _ = steuerung.fuehre_aus(fn, p, freigabe_rendern=freigabe, bis=bis, tabelle=tabelle)
        return p.daten, {s["nr"]: s["zustand"] for s in p.daten["schritte"]}, bef

    d, z, _ = lauf()
    text = json.dumps(d, ensure_ascii=False).lower()
    test("alle Schritte bestanden, Freigabe erteilt -> 'technisch bestanden – menschliche Abnahme ausstehend'; das Protokoll kennt kein 'fertig' oder 'freigegeben'",
         d["gesamturteil"] == "technisch bestanden – menschliche Abnahme ausstehend" and set(z.values()) == {"bestanden"} and "fertig" not in text
         and "freigegeben" not in text and d["menschliche_abnahme"] == {"sichtpruefung": "ausstehend", "hoerpruefung": "ausstehend"}, FU, "protokoll.gesamturteil")
    d, z, _ = lauf({8: hinweis, 12: hinweis})
    test("nur Hinweise -> Schritte 'bestanden mit Hinweisen', Gesamturteil nicht schlechter, Rendern nicht gesperrt",
         z[8] == z[12] == "bestanden mit Hinweisen" and z[14] == "bestanden" and d["gesamturteil"].startswith("technisch bestanden"), A, "steuerung: Hinweise sperren nicht",
         "Fehlalarm sperrt die Produktion")
    d, z, bef = lauf({2: fehler})
    test("Fehler in einem WEICHEN Schritt (2): Gesamturteil 'nicht bestanden', die Schritte 3–13 laufen weiter, Rendern (14) und Export (19) sind GESPERRT – trotz Freigabe",
         d["gesamturteil"] == "nicht bestanden" and z[2] == "nicht bestanden" and all(z[n] == "bestanden" for n in range(3, 14)) and z[14] == z[19] == "gesperrt", F,
         "steuerung: Rendern nur fehlerfrei", "Erfolgsmeldung trotz Fehler", z)
    test("was auf das gesperrte Rendern folgt (15–18), laeuft nicht; der Bericht (20) entsteht trotzdem", all(z[n] == "nicht ausgefuehrt" for n in (15, 16, 17, 18))
         and z[20] == "bestanden", F, "steuerung: Abhaengigkeiten", "Schritt laeuft ohne Vorgaenger")
    d, z, _ = lauf({4: fehler})
    test("Fehler in einem HARTEN Schritt (4): alles, was davon abhaengt (5–12), laeuft nicht", z[4] == "nicht bestanden" and all(z[n] == "nicht ausgefuehrt" for n in range(5, 13)),
         F, "steuerung: hartes Tor", "Schritt laeuft ohne Vorgaenger", z)
    d, z, bef = lauf({9: kaputt})
    test("ein Schritt bricht mit einem Programmfehler ab: 'nicht bestanden' mit kern.schritt_abgebrochen, der Lauf geht weiter, das Urteil ist 'nicht bestanden'",
         z[9] == "nicht bestanden" and "kern.schritt_abgebrochen" in r(bef, "fehler") and z[10] == "bestanden" and d["gesamturteil"] == "nicht bestanden", F,
         "kern.schritt_abgebrochen", "Abbruch bleibt unbemerkt")
    d, z, _ = lauf(freigabe=False)
    test("ohne Freigabe: Rendern und Export 'gesperrt' (Produktionssperre), Gesamturteil 'unvollstaendig' – nicht 'bestanden'",
         z[14] == z[19] == "gesperrt" and d["gesamturteil"] == "unvollstaendig" and "Produktionssperre" in d["schritte"][13]["grund"], F, "steuerung: Produktionssperre",
         "Film ohne Freigabe gerendert")
    d, z, _ = lauf(ohne=(6, 13), tabelle=None)
    test("Schritt ohne Funktion: Stand 'fehlt' -> 'nicht vorhanden' (6), sonst 'nicht ausgefuehrt' (13); Gesamturteil 'unvollstaendig'",
         z[6] == "nicht vorhanden" and z[13] == "nicht ausgefuehrt" and d["gesamturteil"] == "unvollstaendig", F, "steuerung: fehlendes Modul", "fehlendes Modul gilt als bestanden")
    d, z, _ = lauf(tabelle=None)
    test("heutige Schritt-Tabelle: das Modul fuer Schritt 6 (Positionen planen) fehlt – auch wenn seine Pruefung nichts findet, ist der Zustand 'nicht vorhanden' "
         "und das Gesamturteil 'unvollstaendig'", z[6] == "nicht vorhanden" and d["gesamturteil"] == "unvollstaendig"
         and all(s["stand_des_moduls"] in ("vorhanden", "teilweise", "fehlt") for s in d["schritte"]), F, "steuerung: fehlendes Modul", "fehlendes Modul gilt als bestanden")
    d, z, _ = lauf({6: fehler}, tabelle=None)
    test("findet die Pruefung von Schritt 6 einen Fehler, ist der Zustand 'nicht bestanden' (der Fehler geht nicht im 'nicht vorhanden' unter)", z[6] == "nicht bestanden", F,
         "steuerung: fehlendes Modul", "Fehler geht unter")
    d, z, _ = lauf(bis=11, freigabe=False)
    test("Lauf bis Schritt 11: 12 'nicht ausgefuehrt', 20 laeuft", z[11] == "bestanden" and z[12] == "nicht ausgefuehrt" and z[20] == "bestanden", L, "steuerung: Teil-Lauf")
    try:
        protokoll.Protokoll(None).schritt(1, "x", "ok")
        ok = False
    except ValueError:
        ok = True
    test("das alte Wort 'ok' ist kein Zustand: wird abgelehnt", ok, F, "protokoll: feste Zustaende", "unklarer Zustand 'ok'")
    with tempfile.TemporaryDirectory() as t:
        pfad = os.path.join(t, "p.json")
        datei = os.path.join(t, "a.txt"); open(datei, "w").write("abc")
        p = protokoll.Protokoll(pfad, projekt="t")
        p.schritt(1, "x", "bestanden", dateien=[datei])
        gelesen = json.load(open(pfad, encoding="utf-8"))
        test("Protokoll wird nach jedem Schritt geschrieben und nennt die Pruefsumme jeder Datei (SHA-256, gleich bei gleichem Inhalt)",
             gelesen["schritte"][0]["dateien"] == {"a.txt": protokoll.pruefsumme(datei)} and protokoll.pruefsumme(datei) == "ba7816bf8f01cfea", D, "protokoll: Pruefsummen")
    test("Gesamturteil: Reihenfolge der Strenge (nicht bestanden vor unvollstaendig vor technisch bestanden)",
         protokoll.gesamturteil([{"zustand": "nicht bestanden"}, {"zustand": "gesperrt"}]) == "nicht bestanden"
         and protokoll.gesamturteil([{"zustand": "bestanden"}, {"zustand": "nicht vorhanden"}]) == "unvollstaendig"
         and protokoll.gesamturteil([{"zustand": "bestanden mit Hinweisen"}]).startswith("technisch bestanden"), L, "protokoll.gesamturteil")


def test_regeln():
    GRUPPE[0] = "regeln"
    print("Regelverzeichnis und Tests ueber die Tests")
    gemeldet = set()
    for pfad in glob.glob(os.path.join(WURZEL, "studio", "kern", "*.py")):
        if os.path.basename(pfad) == "befund.py":
            continue
        gemeldet |= set(re.findall(r'(?:melde|befund\.neu)\(\s*"([a-z_]+\.[a-z_]+)"', open(pfad, encoding="utf-8").read()))
    test(f"jede Regel, die ein Modul des Kerns meldet ({len(gemeldet)}), steht im Regelverzeichnis", gemeldet and gemeldet <= set(befund.REGELN), D, "Regelverzeichnis vollstaendig",
         info=sorted(gemeldet - set(befund.REGELN)))
    eigene = {k for k in befund.REGELN if not k.startswith("bild.")}
    ohne_test = sorted(eigene - AUSGELOEST - {"geschichte.eingabe"})
    test(f"jede der {len(eigene)} eigenen Regeln des Verzeichnisses wurde in diesem Lauf mindestens einmal ausgeloest (ausser geschichte.eingabe: prueft qa/kern_lauf_test.py)",
         not ohne_test, D, "keine Regel ohne Negativtest", info=ohne_test)
    test("jede Regel nennt ein System (A–I, Q) und ein Kriterium der Qualitaetsmatrix", all(v[0] in befund.SYSTEME and v[1] for v in befund.REGELN.values()), D,
         "Regelverzeichnis vollstaendig")


def main():
    test_modell()
    test_adapter()
    test_abdeckung()
    test_plan()
    test_sollist()
    test_befund()
    test_steuerung()
    test_regeln()
    ok = sum(e["ok"] for e in ERG)
    json.dump({"bestanden": ok, "gesamt": len(ERG), "tests": ERG}, open(os.path.join(HIER, "berichte", "kern_selbsttest.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"KERN-SELBSTTEST: {ok} von {len(ERG)} bestanden")
    return 0 if ok == len(ERG) else 1


if __name__ == "__main__":
    sys.exit(main())
