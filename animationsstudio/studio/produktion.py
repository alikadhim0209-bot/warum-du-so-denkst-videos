"""Bausteine der Produktionskette GESCHICHTE -> VIDEO (Auftrag 11), ohne Blender lauffaehig und einzeln testbar
(qa/kette_selbsttest.py). Die Kette selbst steht in skripte/13_geschichte_zu_video.py.

    sprechtext(drehbuch, stilprofil)      Saetze in Drehbuch-Reihenfolge fuer werkzeuge/stimme_piper.py (Pause nach Satz aus dem Stil,
                                          am Szenenende 0,5 s laenger)
    zeitplan(drehbuch, sprechzeiten)      Satzdauern aus der GEMESSENEN Stimme statt geschaetzt: Satz i beginnt im Bild round(start*30)+1
    tonplan(plan, stilprofil, dauer)      Spannungskurve des Musikbetts: leise bis zum ersten Monster, dann ansteigend
    film(drehbuch, plan, profil, dauer)   film.json fuer werkzeuge/zusammenbau.py (Akzentfarbe des Stils, Uebergaenge aus dem Plan)
    render_grenze(bilder, sekunden, frei) Sperre: ohne Freigabe hoechstens `sekunden` rendern
    atmo_ereignis(szene)                  Atmo-Wechsel am Szenenanfang fuer werkzeuge/tonmischung.py
    lebendig_je_szene(d, aufruf, ausdr.)  Stufe der Umgebungsbewegung je Szene und woher sie kommt (Aufruf oder Drehbuch)
"""
import copy

FPS = 30
ATMO = {"dorfstrasse_nacht": "nacht_dorf", "kornfeld_mittag": "mittag_feld", "winterhof_nacht": "winter_nacht", "gasse_nacht": "nacht_gasse",
        "kinderzimmer_nacht": "zimmer_nacht"}
STIMME = {"stimme": "de_DE-thorsten-medium", "sprache": "de", "tempo": 1.25, "tonhoehe_halbtoene": -2.0, "vorlauf_s": 0.5, "nachlauf_s": 0.8}
SPERRE_SEKUNDEN = 15.0
STUFEN_LEBENDIG = (False, True, "voll", "deutlich")      # wie studio/schauplatz.py; Standard bleibt "voll"


def sprechtext(d, profil):
    pause = float(profil["ton"].get("pause_nach_satz_median_s", 0.7))
    saetze = []
    for si, sz in enumerate(d["szenen"]):
        for bi, b in enumerate(sz["beats"]):
            szenenende = bi == len(sz["beats"]) - 1 and si < len(d["szenen"]) - 1
            saetze.append({"text": b["text"], "pause_s": round(pause + (0.5 if szenenende else 0.0), 2), "marke": f"{sz['id']}:{bi}"})
    return dict(STIMME, saetze=saetze)


def zeitplan(d, zeiten):
    """Beats auf die gemessenen Satzanfaenge der Stimme legen. Gibt eine Kopie des Drehbuchs zurueck (das Original bleibt)."""
    n = sum(len(sz["beats"]) for sz in d["szenen"])
    if len(zeiten["saetze"]) != n:
        raise ValueError(f"Die Stimme hat {len(zeiten['saetze'])} Saetze, das Drehbuch {n}")
    starts = [s["start"] for s in zeiten["saetze"]]
    grenzen = [0.0] + starts[1:] + [zeiten["dauer_s"]]
    bilder = [int(round(t * FPS)) for t in grenzen]
    d2, i = copy.deepcopy(d), 0
    for sz in d2["szenen"]:
        for b in sz["beats"]:
            b["dauer_s"] = (bilder[i + 1] - bilder[i]) / FPS
            b["dauer_quelle"] = "gemessene Stimme"
            i += 1
    return d2


def tonplan(plan, profil, dauer):
    t_monster = None
    for sp in plan["szenen"]:
        for a in sp["aktionen"]:
            if a["art"] in ("erscheinen", "bewegen") and t_monster is None:
                t_monster = (a["bild0"] - 1) / FPS
    t_monster = t_monster if t_monster is not None else dauer * 0.5
    ton = profil["ton"]
    return {"dauer_s": round(dauer, 3), "tonart": "A", "bett_db_unter_stimme": ton.get("bett_abstand_zur_sprache_db", 9.0),
            "bassanteil": ton.get("bett_anteil_unter_120hz", 0.68), "stereobreite": 0.55, "lufs": ton.get("lufs_integriert", -16.4), "schlussblende_s": 0.7,
            "erklaerung": "automatisch (studio/produktion.py): Bett leise bis zum ersten Monster, dann ansteigend bis zum Schluss",
            "spannung": [[0.0, 0.55], [max(0.0, t_monster - 0.6), 0.62], [t_monster, 0.85], [dauer, 1.0]]}


def film(d, plan, profil, dauer):
    return {"titel": d.get("titel") or "Test", "akzent": profil["untertitel"]["akzentfarbe"], "dauer_s": dauer, "crf": 18, "schlussblende_s": 0.5,
            "uebergaenge": {sp["id"]: sp["uebergang_rein"] for sp in plan["szenen"][1:]}, "einblendungen": []}


def render_grenze(bilder_gesamt, sekunden=SPERRE_SEKUNDEN, freigegeben=False):
    """Letztes Bild, das gerendert werden darf. Ohne Freigabe hoechstens `sekunden` – ein ganzer Film braucht die Freigabe."""
    return bilder_gesamt if freigegeben else min(bilder_gesamt, int(round(sekunden * FPS)))


def atmo_ereignis(sp):
    return {"t": round((sp["bild0"] - 1) / FPS, 3), "bild": sp["bild0"], "art": "atmo", "name": ATMO[sp["ort"]]}


def lebendig_je_szene(d, aufruf="voll", ausdruecklich=False):
    """Stufe der Umgebungsbewegung je Szene: {szene: {"lebendig": stufe, "quelle": ...}}.

    Ein AUSDRUECKLICH angegebenes --lebendig gilt fuer alle Szenen dieses Laufs. Ohne Angabe gilt der Wert der Szene im Drehbuch,
    fehlt er, "voll". Ein Drehbuchwert False (keine Eigenbewegung) bleibt False.
    Behobener Fehler (Auftrag 11, Lauf 2 und 3): Vorher galt `szene.get("lebendig") or aufruf`. Weil studio/geschichte.py in jede Szene
    "voll" eintraegt, blieb --lebendig deutlich wirkungslos, und ein False im Drehbuch waere vom Aufruf ueberschrieben worden."""
    if aufruf not in STUFEN_LEBENDIG:
        raise ValueError(f"lebendig '{aufruf}' unbekannt - moeglich: {', '.join(str(x) for x in STUFEN_LEBENDIG)}")
    out = {}
    for sz in d["szenen"]:
        if ausdruecklich:
            out[sz["id"]] = {"lebendig": aufruf, "quelle": "Aufruf --lebendig"}
        elif "lebendig" in sz:
            out[sz["id"]] = {"lebendig": sz["lebendig"], "quelle": "Drehbuch"}
        else:
            out[sz["id"]] = {"lebendig": "voll", "quelle": "Standard"}
    return out
