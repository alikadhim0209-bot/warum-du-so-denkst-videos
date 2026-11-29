#!/usr/bin/env python3
"""videoanalyse.py – wertet die Bild-fuer-Bild-Vermessung eines Films aus (qa/szene_vermessen.py) und listet Auffaelligkeiten mit Zeitstempel.

    python qa/videoanalyse.py VERMESSUNGSORDNER UNTERTITEL.ass [--aus BERICHT.json] [--ton SZENENORDNER] [--regelstand a12|a11]

--regelstand a11 rechnet genau wie vor Auftrag 12 (ohne die Regeln "kopfumriss" und die erweiterte Regel "kontakt_ton") und schreibt
den Bericht im alten Format – damit lassen sich aeltere Berichte Byte fuer Byte nachstellen. Ohne Angabe gilt die Umgebungsvariable
VIDEOANALYSE_REGELSTAND, sonst a12.

Findet, jeweils mit Zeitraum im fertigen Video (Bild 1 = 0,000 s):
    anschnitt     Kopf oder Gesicht teilweise ausserhalb des Bildes (sichtbar 2–98 %) – getrennt nach Auftritt (Figur bewegt sich) und Stand
    kopffreiheit  Kopf beruehrt den oberen Bildrand (weniger als 1 % Luft)
    randluft      Kopf beruehrt den linken oder rechten Bildrand (weniger als 1 % Luft), ist aber noch ganz im Bild (Auftrag 09)
    silhouette    Monster ragt oben aus dem Bild (Hoerner, Hut, Kranz abgeschnitten) – ausser in Grossaufnahmen (Auftrag 09)
    schrift       Kopf oder Monsterauge im Untertitel- oder Namensband, WAEHREND dort tatsaechlich Schrift steht (aus der .ass-Datei)
    tempo         Teile bewegen sich schneller als 5 % der Bildbreite je Bild (ohne Kamerasprung)
    ruck          Geschwindigkeit eines Teils aendert sich von einem Bild zum naechsten um mehr als 3 % der Bildbreite (ohne Kamerasprung)
    rutschen      ein Fuss (Kontaktpunkt aus qa/szene_vermessen.py) steht mindestens 3 Bilder lang am Boden (hoechstens 1 cm ueber
                  dem tiefsten Stand) und verschiebt sich dabei waagerecht um mehr als 2 cm – der Fuss gleitet ueber den Boden
                  (Auftrag 10: an einer Wende der Figur – sie klappt um, die Fuesse tauschen den Platz – wird getrennt gemessen)
                  (Fehler nur, wenn der Fuss dabei im Bild ist; ausserhalb des Bildes: Hinweis)
Auftrag 10 – neue Regeln:
    eintauchen    tiefster Punkt eines Beins mehr als 1,5 cm unter dem Buehnenboden, mindestens 2 Bilder (im Bild: FEHLER, sonst Hinweis)
                  – nur fuer Figuren, die in der Szene auf dem Buehnenboden stehen (tiefster Fuss irgendwann unter 5 cm)
    schweben      beide Fuesse gleichzeitig mehr als 3 cm ueber dem Boden DIESER Figur (= ihr tiefster Fussstand in der Szene: ein Kind
                  im Bett hat das Bett als Boden), mindestens 8 Bilder (0,27 s) – Sprung gewollt? (Hinweis)
    mimik_starr   Monster in Grossaufnahme (Gesicht >= 25 % der Bildhoehe) mindestens 3 s lang ohne jede Aenderung: weder Mimik
                  (Formschluessel aus der Vermessung) noch Kopfbewegung (Gesichtsmitte < 0,5 % Bildbreite) – erstarrtes Gesicht (Hinweis)
    fuesse_angeschnitten  Kopf ganz im Bild, keine Grossaufnahme, aber der Koerper endet knapp unter dem unteren Bildrand
                  (hoechstens 10 % seiner Hoehe abgeschnitten): Fuesse an den Knoecheln angeschnitten, mindestens 10 Bilder (Hinweis)
    gesicht_verdeckt  Kopf einer Figur zu mindestens 50 % hinter dem Koerper einer Figur weiter vorn, mindestens 10 Bilder (Hinweis)
    kontakt_ton   (nur mit --ton) Schritt-Toene (stampfen, schritt, tritt) gegen den gemessenen Fussaufsatz der Figuren derselben
                  Szene. Grenzen nach ITU-R BT.1359: Ton mehr als 45 ms zu frueh oder 125 ms zu spaet = Hinweis (wahrnehmbar),
                  mehr als 90 ms zu frueh oder 185 ms zu spaet = FEHLER (nicht mehr akzeptabel); kein Fussaufsatz innerhalb
                  +-0,5 s = FEHLER.
Auftrag 12 – neue und erweiterte Regeln (Regelstand a12):
    kopfumriss    BILDRANDREGEL FUER DEN KOPFUMRISS. Der Kopfumriss ist der tatsaechliche Aussenumriss des Kopfes samt allem, was am
                  Kopf sitzt (Muetze, Bommel, Hut, Kapuze, Haare, Hoerner, Ohren, Kranz, Accessoires – aus qa/szene_vermessen.py,
                  Feld kopfumriss_rand: alle deckenden Teile am Kopfknochen, soweit sie auf Kopfhoehe oder darueber liegen).
                  Ragt er um mehr als 2 Bildpunkte (bei 1080 x 1920) ueber den OBEREN, LINKEN oder RECHTEN
                  Bildrand, waehrend der Kopf selbst im Bild ist, ist er angeschnitten:
                      stehende Figur                                   -> FEHLER  (kopfumriss_stehend)
                      Figur tritt gerade auf oder ab (bewegt sich mehr als 5 cm; Zeitraeume unter 1 s werden dafuer auf 1 s
                      erweitert, damit eine gerade anlaufende Figur nicht als stehend gilt)  -> Hinweis (kopfumriss_auftritt)
                      Grossaufnahme (Kopf hoeher als 45 % des Bildes)  -> gewollt (kopfumriss_grossaufnahme)
                  Dieselbe Dreiteilung wie bei "anschnitt". Was vom Kopf am Koerper herabhaengt (langes Haar, Bart, Zunge – alles
                  unterhalb der Kinnlinie), gehoert nicht zum Kopfumriss: jede naehere Einstellung schneidet es zusammen mit dem
                  Koerper ab. Aus demselben Grund zaehlt der UNTERE Bildrand nicht. Durchscheinende Effekte (Atemwolke,
                  Lichtschein) haben keine feste Kontur und zaehlen ebenfalls nicht.
                  Ist der Kopf selbst schon zu 2–98 % angeschnitten, meldet das weiter die Regel "anschnitt" (kein Doppelbefund).
    kontakt_ton   erweitert: auch "schritt_weich" (Schritte der Hauptfigur). Jeder Ton wird genau EINEM Fussaufsatz zugeordnet
                  (naechster freier Aufsatz innerhalb +-0,5 s; nennt das Tonereignis eine Figur, nur deren Aufsaetze).
                      Ton am Aufsatz (frueh <= 45 ms, spaet <= 125 ms)        -> synchron
                      Ton versetzt                                             -> Hinweis / FEHLER (Grenzen wie bisher)
                      Ton ohne Fussaufsatz innerhalb +-0,5 s                   -> FEHLER  (kontakt_ton)
                      zweiter Ton fuer einen schon vertonten Aufsatz           -> FEHLER  (kontakt_ton_doppelt)
                      Aufsatz ohne Ton MITTEN in einer vertonten Schrittfolge  -> FEHLER  (kontakt_ton_fehlt)
                      Aufsatz ohne Ton am Anfang oder Ende einer solchen Folge -> Hinweis (kontakt_ton_fehlt_rand)
                  Eine Schrittfolge sind die Aufsaetze EINER Figur mit hoechstens 1,2 s Abstand. Folgen ganz ohne Schritt-Ton sind
                  kein Befund (stumme Schritte koennen gewollt sein); sie stehen im Bericht unter "schrittfolgen_ohne_ton".
                  Setzen beide Fuesse einer Figur innerhalb von 2 Bildern auf (Huepfer, Landung), ist das EIN Aufsatz ("L+R"):
                  ein Ton genuegt. Landegeraeusche ("landen", "landen_fern") prueft die Regel NICHT (eine Figur kann auf einem Zaun
                  oder Dach landen; die Messung kennt nur den Buehnenboden).
Dazu die Kameraeinstellungen je Szene. Kamerabewegungen ueber 25 % der Bildbreite je Sekunde sind entweder ein Kamerasprung
(danach ein anderer Bildausschnitt: mehr als 5 % Bildbreite oder 5 % Zoom Unterschied) oder ein Wackler (die Kamera kehrt zum
selben Ausschnitt zurueck). Sprungbilder werden nicht ausgewertet; Wacklerbilder schon (nur Tempo und Ruck nicht, dort bewegt
die Kamera alles mit).

Urteil (Auftrag 09, Regeln in URTEIL): FEHLER = Kopf einer stehenden Figur angeschnitten (ausser Grossaufnahmen, in denen der
Kopf hoeher als 45 % des Bildes ist), Monsterauge unter Schrift, Fuss rutscht. HINWEIS = alles andere. Rueckgabewert 1 bei FEHLER.
"""
import glob
import json
import math
import os
import re
import sys

FPS = 30
SPRUNG_TEMPO = 25.0                 # % der Bildbreite (bzw. Zoom) je Sekunde
SPRUNG_NETTO = 0.05                 # so viel muss sich der Ausschnitt insgesamt aendern, sonst ist es ein Wackler
RUTSCH_GRENZE_M = 0.02
GROSSAUFNAHME_KOPF = 0.45           # Kopf hoeher als dieser Anteil der Bildhoehe: Anschnitt ist gewollt
URTEIL = {"anschnitt_stehend": "FEHLER", "anschnitt_auftritt": "HINWEIS", "anschnitt_grossaufnahme": "OK", "schrift_auge": "FEHLER",
          "schrift_kopf": "HINWEIS", "rutschen": "FEHLER", "rutschen_ausserhalb": "HINWEIS", "kopffreiheit": "HINWEIS", "randluft": "HINWEIS",
          "silhouette": "HINWEIS", "tempo": "HINWEIS", "ruck": "HINWEIS",
          "eintauchen": "FEHLER", "eintauchen_ausserhalb": "HINWEIS", "schweben": "HINWEIS", "mimik_starr": "HINWEIS",
          "fuesse_angeschnitten": "HINWEIS", "gesicht_verdeckt": "HINWEIS", "kontakt_ton_hinweis": "HINWEIS", "kontakt_ton": "FEHLER"}
EINTAUCHEN_M, SCHWEBEN_M, SCHWEBEN_BILDER = 0.015, 0.03, 8
MIMIK_KOPF, MIMIK_SEKUNDEN = 0.25, 3.0
SCHRITT_TOENE = ("stampfen", "schritt", "tritt")
# ---- Auftrag 12 (Regelstand a12)
URTEIL_A12 = {"kopfumriss_stehend": "FEHLER", "kopfumriss_auftritt": "HINWEIS", "kopfumriss_grossaufnahme": "OK",
              "kontakt_ton_doppelt": "FEHLER", "kontakt_ton_fehlt": "FEHLER", "kontakt_ton_fehlt_rand": "HINWEIS"}
SCHRITT_TOENE_A12 = SCHRITT_TOENE + ("schritt_weich",)
UMRISS_UEBERSTAND_PX = 2.0          # so weit darf der Kopfumriss ueber den Bildrand ragen (Bildpunkte bei 1080 x 1920)
UMRISS_KANTEN = ("oben", "links", "rechts")
TON_SUCHE_S = 0.5                   # ein Ton gehoert hoechstens zu einem Fussaufsatz in diesem Abstand
SCHRITTFOLGE_LUECKE_S = 1.2         # Aufsaetze einer Figur mit hoechstens diesem Abstand bilden eine Schrittfolge
DOPPELAUFSATZ_BILDER = 2            # setzen beide Fuesse einer Figur innerhalb so vieler Bilder auf (Huepfer, Landung), ist das EIN Aufsatz
TON_FRUEH = (0.045, 0.090)            # Ton vor dem Bild: wahrnehmbar / nicht mehr akzeptabel (ITU-R BT.1359)
TON_SPAET = (0.125, 0.185)            # Ton nach dem Bild
BAND_UNTERTITEL = (0.775, 0.84)
BAND_NAME = (0.765, 0.865)          # Namenstafel + Herkunftszeile reichen etwas weiter


def zeit(bild):
    return (bild - 1) / FPS


def ass_fenster(pfad):
    fenster = {"untertitel": [], "name": []}
    for zeile in open(pfad, encoding="utf-8"):
        if not zeile.startswith("Dialogue:"):
            continue
        teile = zeile.split(",", 9)
        ebene, a, e, stil = int(teile[0].split(":")[1]), teile[1], teile[2], teile[3]
        sek = lambda s: int(s.split(":")[0]) * 3600 + int(s.split(":")[1]) * 60 + float(s.split(":")[2])
        fenster["untertitel" if stil == "Untertitel" else "name"].append((sek(a), sek(e)))
    return fenster


def aktiv(fenster, t):
    return any(a - 1e-6 <= t < e for a, e in fenster)


def strecken(bilder):
    """Aufeinanderfolgende Bildnummern zu Zeitraeumen zusammenfassen."""
    out = []
    for b in sorted(bilder):
        if out and b - out[-1][1] <= 1:
            out[-1][1] = b
        else:
            out.append([b, b])
    return out


def fussaufsaetze(bilder, namen):
    """Bild, Figur und Fuss jedes Fussaufsatzes: der tiefste Punkt eines Beins geht von mehr als 1 cm ueber dem Boden auf hoechstens 1 cm."""
    out = []
    for n in namen:
        reihe = [(b["bild"], b["figuren"][n]) for b in bilder if n in b["figuren"]]
        for s in ("L", "R"):
            if not all(x.get("fuesse", {}).get(s) for _, x in reihe):
                continue
            for (f0, x0), (f1, x1) in zip(reihe, reihe[1:]):
                if x0["fuesse"][s]["tiefster"][1] > 0.01 >= x1["fuesse"][s]["tiefster"][1]:
                    out.append((f1, n, s))
    return out


def kontakt_ton_a12(szene, aufsaetze, ereignisse):
    """Schritt-Toene und Fussaufsaetze einander eins zu eins zuordnen (Auftrag 12). Rueckgabe: (funde, geprueft, aufsaetze_ohne_ton,
    schrittfolgen_ohne_ton). Zugeordnet wird nach kleinstem Zeitabstand; jeder Aufsatz traegt hoechstens einen Ton."""
    funde, geprueft = [], []
    toene = sorted((e for e in ereignisse if e["art"] in SCHRITT_TOENE_A12), key=lambda e: e["bild"])
    zusammen = []                                                       # beide Fuesse fast gleichzeitig = ein Aufsatz ("L+R"): ein Ton genuegt
    for f, n, s_ in sorted(aufsaetze, key=lambda a: (a[1], a[0], a[2])):
        if zusammen and zusammen[-1][1] == n and f - zusammen[-1][0] <= DOPPELAUFSATZ_BILDER and s_ not in zusammen[-1][2].split("+"):
            zusammen[-1] = (zusammen[-1][0], n, zusammen[-1][2] + "+" + s_)
        else:
            zusammen.append((f, n, s_))
    aufsaetze = sorted(zusammen)
    paare = sorted(((abs(e["bild"] - a[0]), i, j) for i, e in enumerate(toene) for j, a in enumerate(aufsaetze)
                    if abs(e["bild"] - a[0]) / FPS <= TON_SUCHE_S and e.get("figur") in (None, a[1])))
    ton_zu, aufsatz_zu = {}, {}
    for _, i, j in paare:
        if i not in ton_zu and j not in aufsatz_zu:
            ton_zu[i], aufsatz_zu[j] = j, i
    def fund(e, regel, grund, a=None, dt=None):
        f = {"art": "kontakt_ton", "szene": szene, "figur": a[1] if a else (e.get("figur") or "-"), "von_s": round(e["t"], 2), "bis_s": round(e["t"], 2),
             "ton": e["art"], "grund": grund, "regel": regel}
        if a:
            f["fuss"] = a[2]
        if dt is not None:
            f["versatz_s"] = round(dt, 3)
        funde.append(f)
    for i, e in enumerate(toene):
        if i in ton_zu:
            a = aufsaetze[ton_zu[i]]
            dt = (e["bild"] - a[0]) / FPS                               # > 0: Ton nach dem Aufsatz
            if dt < -TON_FRUEH[1] or dt > TON_SPAET[1]:
                status = "versetzt (FEHLER)"; fund(e, "kontakt_ton", "Ton nicht mehr akzeptabel versetzt", a, dt)
            elif dt < -TON_FRUEH[0] or dt > TON_SPAET[0]:
                status = "versetzt (Hinweis)"; fund(e, "kontakt_ton_hinweis", "Versatz wahrnehmbar", a, dt)
            else:
                status = "synchron"
            geprueft.append({"szene": szene, "zeit_s": round(e["t"], 2), "ton": e["art"], "figur": a[1], "fuss": a[2], "versatz_s": round(dt, 3), "status": status})
            continue
        nahe = [a for a in aufsaetze if abs(e["bild"] - a[0]) / FPS <= TON_SUCHE_S and e.get("figur") in (None, a[1])]
        if nahe:                                                        # es gibt einen Aufsatz, aber der hat schon seinen Ton
            a = min(nahe, key=lambda a_: abs(e["bild"] - a_[0]))
            fund(e, "kontakt_ton_doppelt", "zweiter Ton fuer einen schon vertonten Fussaufsatz", a, (e["bild"] - a[0]) / FPS)
            geprueft.append({"szene": szene, "zeit_s": round(e["t"], 2), "ton": e["art"], "figur": a[1], "fuss": a[2], "versatz_s": round((e["bild"] - a[0]) / FPS, 3), "status": "doppelt"})
        else:
            fund(e, "kontakt_ton", "kein Fussaufsatz in der Szene gemessen" if not aufsaetze else "kein Fussaufsatz innerhalb ±0,5 s")
            geprueft.append({"szene": szene, "zeit_s": round(e["t"], 2), "ton": e["art"], "figur": e.get("figur") or "-", "fuss": "-", "versatz_s": None, "status": "ohne Fussaufsatz"})
    # Aufsaetze ohne Ton: je Figur Schrittfolgen bilden
    ohne, stumm = [], []
    for n in sorted({a[1] for a in aufsaetze}):
        eigene = [(j, a) for j, a in enumerate(aufsaetze) if a[1] == n]
        folgen = []
        for j, a in eigene:
            if folgen and (a[0] - folgen[-1][-1][1][0]) / FPS <= SCHRITTFOLGE_LUECKE_S:
                folgen[-1].append((j, a))
            else:
                folgen.append([(j, a)])
        for folge in folgen:
            vertont = [k for k, (j, a) in enumerate(folge) if j in aufsatz_zu]
            if not vertont:
                stumm.append({"szene": szene, "figur": n, "von_s": round(zeit(folge[0][1][0]), 2), "bis_s": round(zeit(folge[-1][1][0]), 2), "aufsaetze": len(folge)})
                continue
            for k, (j, a) in enumerate(folge):
                if j in aufsatz_zu:
                    continue
                mitten = vertont[0] < k < vertont[-1]
                regel = "kontakt_ton_fehlt" if mitten else "kontakt_ton_fehlt_rand"
                t = round(zeit(a[0]), 2)
                funde.append({"art": "kontakt_ton", "szene": szene, "figur": n, "fuss": a[2], "von_s": t, "bis_s": t, "ton": "-",
                              "grund": "Fussaufsatz ohne Ton mitten in einer vertonten Schrittfolge" if mitten else "Fussaufsatz ohne Ton am Anfang oder Ende einer vertonten Schrittfolge",
                              "regel": regel})
                ohne.append({"szene": szene, "zeit_s": t, "figur": n, "fuss": a[2], "status": "fehlt" if mitten else "fehlt am Rand"})
    return funde, geprueft, ohne, stumm


def main():
    ordner, ass = sys.argv[1], sys.argv[2]
    stand = sys.argv[sys.argv.index("--regelstand") + 1] if "--regelstand" in sys.argv else os.environ.get("VIDEOANALYSE_REGELSTAND", "a12")
    if stand not in ("a11", "a12"):
        sys.exit(f"--regelstand {stand}: unbekannt (a11 oder a12)")
    A12 = stand == "a12"
    urteile = dict(URTEIL, **URTEIL_A12) if A12 else URTEIL
    aus = sys.argv[sys.argv.index("--aus") + 1] if "--aus" in sys.argv else None
    ton_ordner = sys.argv[sys.argv.index("--ton") + 1] if "--ton" in sys.argv else None
    tonplaene = {}
    if ton_ordner:
        for tp in glob.glob(os.path.join(ton_ordner, "*_ton.json")):
            t_ = json.load(open(tp, encoding="utf-8"))
            tonplaene[t_["szene"]] = t_
    fenster = ass_fenster(ass)
    funde, einstellungen, alle_kontakte = [], [], []
    aufsaetze_ohne_ton, schrittfolgen_ohne_ton, umriss_vermessen = [], [], 0
    for pfad in sorted(glob.glob(os.path.join(ordner, "*.json"))):
        d = json.load(open(pfad, encoding="utf-8"))
        bilder = d["bilder"]
        # Kameratempo je Bild (Prozent der Bildbreite bzw. Zoom je Sekunde)
        tempo = {}
        for a, b in zip(bilder, bilder[1:]):
            (x0, z0, h0), (x1, z1, h1) = a["kamera"], b["kamera"]
            tempo[b["bild"]] = max(abs(math.log(h0 / h1)), math.hypot(x1 - x0, z1 - z0) / (h0 * 1080 / 1920)) * 100 * FPS
        tempo[bilder[0]["bild"]] = 0.0
        schnell = {f for f, v in tempo.items() if v > SPRUNG_TEMPO}
        kam = {b["bild"]: b["kamera"] for b in bilder}
        sprung, wackler = set(), set()
        laeufe = []                                                  # schnelle Bilder, die hoechstens 3 Bilder auseinander liegen, sind ein Ereignis
        for a, e in strecken(schnell):
            if laeufe and a - laeufe[-1][1] <= 4:
                laeufe[-1][1] = e
            else:
                laeufe.append([a, e])
        for a, e in laeufe:
            vor, nach = kam.get(a - 1, kam[a]), kam.get(e + 1, kam[e])
            netto = max(abs(math.log(vor[2] / nach[2])), math.hypot(nach[0] - vor[0], nach[1] - vor[1]) / (vor[2] * 1080 / 1920))
            (sprung if netto > SPRUNG_NETTO else wackler).update(range(a, e + 1))
        # Einstellungen: Abschnitte zwischen Kamerasprüngen
        ruhig = [b for b in bilder if b["bild"] not in sprung]
        for s in strecken([b["bild"] for b in ruhig]):
            a = next(b for b in bilder if b["bild"] == s[0]); e = next(b for b in bilder if b["bild"] == s[1])
            dauer = (s[1] - s[0] + 1) / FPS
            zoom = (a["kamera"][2] / e["kamera"][2]) ** (1 / max(dauer, 1e-6)) - 1 if dauer > 0.2 else 0.0
            einstellungen.append({"szene": d["szene"], "von_s": round(zeit(s[0]), 2), "bis_s": round(zeit(s[1]) + 1 / FPS, 2), "dauer_s": round(dauer, 2),
                                  "bildhoehe_m": [a["kamera"][2], e["kamera"][2]], "zoom_pro_s_pct": round(zoom * 100, 1),
                                  "wackler": len([w for w in laeufe if w[0] in wackler and s[0] <= w[0] <= s[1]])})
        namen = sorted({n for b in bilder for n in b["figuren"]})
        for n in namen:
            reihe = [(b["bild"], b["figuren"][n]) for b in bilder if n in b["figuren"]]
            # Anschnitt
            angeschnitten = [f for f, x in reihe if x["kopf_sichtbar"] is not None and 0.02 < x["kopf_sichtbar"] < 0.98 and f not in sprung]
            for s in strecken(angeschnitten):
                teil = [x for f, x in reihe if s[0] <= f <= s[1]]
                bewegt = abs(teil[-1]["wurzel_x"] - teil[0]["wurzel_x"]) > 0.05
                kante = []
                for x in teil:
                    k = x["kopf"]
                    if k[0] < 0: kante.append("links")
                    if k[2] > 1: kante.append("rechts")
                    if k[1] < 0: kante.append("oben")
                    if k[3] > 1: kante.append("unten")
                gross = max(x["kopf"][3] - x["kopf"][1] for x in teil) > GROSSAUFNAHME_KOPF
                funde.append({"art": "anschnitt", "szene": d["szene"], "figur": n, "von_s": round(zeit(s[0]), 2), "bis_s": round(zeit(s[1]) + 1 / FPS, 2),
                              "bilder": s[1] - s[0] + 1, "kleinster_sichtbarer_anteil": min(x["kopf_sichtbar"] for x in teil),
                              "rand": sorted(set(kante)), "figur_bewegt_sich": bewegt, "grossaufnahme": gross,
                              "regel": "anschnitt_grossaufnahme" if gross else ("anschnitt_auftritt" if bewegt else "anschnitt_stehend")})
            # Kopffreiheit oben
            eng = [f for f, x in reihe if x["kopf"] and -0.5 < x["kopf"][1] < 0.01 and x["kopf_sichtbar"] and x["kopf_sichtbar"] > 0.5 and f not in sprung]
            for s in strecken(eng):
                funde.append({"art": "kopffreiheit", "szene": d["szene"], "figur": n, "von_s": round(zeit(s[0]), 2), "bis_s": round(zeit(s[1]) + 1 / FPS, 2), "bilder": s[1] - s[0] + 1,
                              "regel": "kopffreiheit"})
            # Kopfumriss (Auftrag 12): Kopf samt Muetze, Bommel, Hut, Haaren, Hoernern ragt ueber den oberen oder einen seitlichen Bildrand
            if A12:
                umriss_vermessen += sum(1 for _, x in reihe if x.get("kopfumriss"))
                def ueber(x):
                    return {k: v for k, v in (x.get("kopfumriss_rand") or {}).items() if k in UMRISS_KANTEN and v[1] > UMRISS_UEBERSTAND_PX}
                raus = [f for f, x in reihe if x.get("kopfumriss") and x["kopf"] and (x["kopf_sichtbar"] or 0) >= 0.98 and ueber(x) and f not in sprung]
                for s in strecken(raus):
                    teil = [x for f, x in reihe if s[0] <= f <= s[1]]
                    rand_ = max(0, (FPS - (s[1] - s[0] + 1) + 1) // 2)       # kurze Zeitraeume auf 1 s erweitern: eine Figur, die gerade anlaeuft, "steht" nicht
                    wege = [x["wurzel_x"] for f, x in reihe if s[0] - rand_ <= f <= s[1] + rand_]
                    bewegt = max(wege) - min(wege) > 0.05
                    gross = max(x["kopf"][3] - x["kopf"][1] for x in teil) > GROSSAUFNAHME_KOPF
                    px, kante, name = max((v[1], k, v[0]) for x in teil for k, v in ueber(x).items())
                    funde.append({"art": "kopfumriss", "szene": d["szene"], "figur": n, "von_s": round(zeit(s[0]), 2), "bis_s": round(zeit(s[1]) + 1 / FPS, 2),
                                  "bilder": s[1] - s[0] + 1, "rand": sorted({k for x in teil for k in ueber(x)}), "teil": name, "ueberstand_px": round(px, 1),
                                  "figur_bewegt_sich": bewegt, "grossaufnahme": gross,
                                  "regel": "kopfumriss_grossaufnahme" if gross else ("kopfumriss_auftritt" if bewegt else "kopfumriss_stehend")})
            # Randluft links/rechts: Kopf ganz im Bild, aber am Rand
            gross_f = lambda x: x["kopf"] and x["kopf"][3] - x["kopf"][1] > GROSSAUFNAHME_KOPF
            eng = [f for f, x in reihe if x["kopf"] and x["kopf_sichtbar"] and x["kopf_sichtbar"] >= 0.98 and min(x["kopf"][0], 1 - x["kopf"][2]) < 0.01
                   and not gross_f(x) and f not in sprung]
            for s in strecken(eng):
                funde.append({"art": "randluft", "szene": d["szene"], "figur": n, "von_s": round(zeit(s[0]), 2), "bis_s": round(zeit(s[1]) + 1 / FPS, 2), "bilder": s[1] - s[0] + 1,
                              "regel": "randluft"})
            # Silhouette eines Monsters oben angeschnitten (nicht in Grossaufnahmen)
            if reihe and reihe[0][1].get("typ") == "monster":
                oben = [f for f, x in reihe if x["koerper"] and x["koerper"][1] < 0 and (x["koerper_sichtbar"] or 0) > 0.5 and not gross_f(x) and f not in sprung]
                for s in strecken(oben):
                    teil = [x for f, x in reihe if s[0] <= f <= s[1]]
                    funde.append({"art": "silhouette", "szene": d["szene"], "figur": n, "von_s": round(zeit(s[0]), 2), "bis_s": round(zeit(s[1]) + 1 / FPS, 2),
                                  "bilder": s[1] - s[0] + 1, "ueber_rand_pct": round(-min(x["koerper"][1] for x in teil) * 100, 1), "regel": "silhouette"})
            # Schrift ueber Kopf / Augen, nur wenn dort Schrift steht
            for f, x in reihe:
                t = zeit(f)
                kaesten = ([("Kopf", x["kopf"])] if x["kopf"] else []) + [("Auge", a) for a in x["augen"]]
                for was, k in kaesten:
                    for band, fen, name in ((BAND_UNTERTITEL, fenster["untertitel"], "Untertitel"), (BAND_NAME, fenster["name"], "Namenstafel")):
                        if not aktiv(fen, t):
                            continue
                        h = k[3] - k[1]
                        ueberdeckt = max(0.0, min(k[3], band[1]) - max(k[1], band[0])) / h if h > 0 else 0.0
                        sichtbar_x = k[2] > 0.05 and k[0] < 0.95
                        if ueberdeckt > 0.10 and sichtbar_x:
                            funde.append({"art": "schrift", "szene": d["szene"], "figur": n, "teil": was, "schrift": name, "bild": f, "zeit_s": round(t, 2), "ueberdeckt": round(ueberdeckt, 2)})
            # Rutschen: Kontaktpunkt eines Fusses steht am Boden und verschiebt sich waagerecht (Meter auf der Buehne)
            fuesse = [s for s in ("L", "R") if all(x.get("fuesse", {}).get(s) for _, x in reihe)]
            if fuesse:
                boden = min(x["fuesse"][s]["kontakt"][1] for _, x in reihe for s in fuesse)
                def im_bild(f, x, s):
                    cx, cz, h = kam[f]; fak = (12 + x["tiefe"]) / 12; k = x["fuesse"][s]["kontakt"]
                    return 0 <= 0.5 + (k[0] - cx) / (h * fak * 1080 / 1920) <= 1 and 0 <= 0.5 - (k[1] - cz) / (h * fak) <= 1
                wenden = {f for (f0, x0), (f, x) in zip(reihe, reihe[1:]) if x.get("richtung", 1) != x0.get("richtung", 1)}   # Figur klappt um (Papierpuppe)
                for s in fuesse:
                    unten = [(f, x["fuesse"][s]["kontakt"]) for f, x in reihe if x["fuesse"][s]["kontakt"][1] <= boden + 0.01]
                    laeufe = []
                    for a, e in strecken([f for f, _ in unten]):          # an einer Wende trennen: dort tauschen die Fuesse den Platz, sie rutschen nicht
                        grenzen = [w for w in sorted(wenden) if a < w <= e]
                        for w in grenzen:
                            laeufe.append((a, w - 1))
                            a = w
                        laeufe.append((a, e))
                    for a, e in laeufe:
                        xs = [k[0] for f, k in unten if a <= f <= e]
                        weg = max(xs) - min(xs)
                        if e - a + 1 >= 3 and weg > RUTSCH_GRENZE_M:
                            sichtbar = sum(im_bild(f, x, s) for f, x in reihe if a <= f <= e and f not in sprung)
                            funde.append({"art": "rutschen", "szene": d["szene"], "figur": n, "fuss": s, "von_s": round(zeit(a), 2), "bis_s": round(zeit(e) + 1 / FPS, 2),
                                          "bilder": e - a + 1, "davon_im_bild": sichtbar, "weg_cm": round(weg * 100, 1), "regel": "rutschen" if sichtbar else "rutschen_ausserhalb"})
                eigener_boden = min(x["fuesse"][s]["tiefster"][1] for _, x in reihe for s in fuesse)
                auf_buehne = eigener_boden < 0.05                      # steht irgendwann auf dem Buehnenboden (nicht im Bett, auf einem Podest ...)
                # Eintauchen: tiefster Punkt eines Beins unter dem Buehnenboden (z = 0)
                for s in (fuesse if auf_buehne else []):
                    tief = [f for f, x in reihe if x["fuesse"][s]["tiefster"][1] < -EINTAUCHEN_M and f not in sprung]
                    for a, e in strecken(tief):
                        if e - a + 1 >= 2:
                            teil = [x for f, x in reihe if a <= f <= e]
                            sichtbar = sum(im_bild(f, x, s) for f, x in reihe if a <= f <= e)
                            funde.append({"art": "eintauchen", "szene": d["szene"], "figur": n, "fuss": s, "von_s": round(zeit(a), 2), "bis_s": round(zeit(e) + 1 / FPS, 2),
                                          "bilder": e - a + 1, "tiefe_cm": round(-min(x["fuesse"][s]["tiefster"][1] for x in teil) * 100, 1),
                                          "regel": "eintauchen" if sichtbar else "eintauchen_ausserhalb"})
                # Schweben: beide Fuesse zugleich in der Luft (laenger als ein Laufschritt)
                if len(fuesse) == 2:
                    luft = [f for f, x in reihe if min(x["fuesse"][s]["tiefster"][1] for s in fuesse) > max(0.0, eigener_boden) + SCHWEBEN_M and f not in sprung]
                    for a, e in strecken(luft):
                        if e - a + 1 >= SCHWEBEN_BILDER:
                            teil = [x for f, x in reihe if a <= f <= e]
                            funde.append({"art": "schweben", "szene": d["szene"], "figur": n, "von_s": round(zeit(a), 2), "bis_s": round(zeit(e) + 1 / FPS, 2), "bilder": e - a + 1,
                                          "hoehe_cm": round((max(min(x["fuesse"][s]["tiefster"][1] for s in fuesse) for x in teil) - max(0.0, eigener_boden)) * 100, 1), "regel": "schweben"})
            # Erstarrtes Monstergesicht in der Grossaufnahme: weder Mimik noch Kopfbewegung
            if reihe and reihe[0][1].get("typ") == "monster":
                nah = [f for f, x in reihe if x["kopf"] and x["kopf"][3] - x["kopf"][1] >= MIMIK_KOPF and (x["kopf_sichtbar"] or 0) > 0.5 and f not in sprung]
                for a, e in strecken(nah):
                    teil = [x for f, x in reihe if a <= f <= e]
                    fenster_n = int(MIMIK_SEKUNDEN * FPS)
                    i = 0
                    while i + fenster_n <= len(teil):
                        stueck = teil[i:i + fenster_n]
                        mitten = [((x["kopf"][0] + x["kopf"][2]) / 2, (x["kopf"][1] + x["kopf"][3]) / 2) for x in stueck]
                        weg = max(max(m[0] for m in mitten) - min(m[0] for m in mitten), (max(m[1] for m in mitten) - min(m[1] for m in mitten)) * 1920 / 1080)
                        schluessel = sorted({k for x in stueck for k in x.get("mimik", {})})
                        mimik_weg = max((max(x.get("mimik", {}).get(k, 0) for x in stueck) - min(x.get("mimik", {}).get(k, 0) for x in stueck) for k in schluessel), default=0.0)
                        if weg < 0.005 and mimik_weg < 0.05:
                            funde.append({"art": "mimik_starr", "szene": d["szene"], "figur": n, "von_s": round(zeit(a + i), 2), "bis_s": round(zeit(a + i + fenster_n - 1) + 1 / FPS, 2),
                                          "bilder": fenster_n, "kopfweg_bildbreite": round(weg, 4), "mimik_vermessen": bool(schluessel), "regel": "mimik_starr"})
                            i += fenster_n
                        else:
                            i += FPS // 2
            # Fuesse knapp angeschnitten (Bildgrenze an den Knoecheln) – nur bei Figuren, die auf dem Buehnenboden stehen
            steht = bool(fuesse) and min(x["fuesse"][s]["tiefster"][1] for _, x in reihe for s in fuesse) < 0.05
            knapp = [f for f, x in reihe if steht and x["koerper"] and x["kopf"] and (x["kopf_sichtbar"] or 0) >= 0.98 and x["kopf"][3] - x["kopf"][1] < GROSSAUFNAHME_KOPF
                     and 1.0 < x["koerper"][3] <= 1.0 + 0.10 * (x["koerper"][3] - x["koerper"][1]) and f not in sprung]
            for a, e in strecken(knapp):
                if e - a + 1 >= 10:
                    funde.append({"art": "fuesse_angeschnitten", "szene": d["szene"], "figur": n, "von_s": round(zeit(a), 2), "bis_s": round(zeit(e) + 1 / FPS, 2), "bilder": e - a + 1,
                                  "regel": "fuesse_angeschnitten"})
            # Tempo und Ruck der Teile im Bild (Bildbreite je Bild)
            vorher, v_vorher = None, {}
            for f, x in reihe:
                if vorher is not None and not ({f, f - 1} & (sprung | wackler)):
                    v = {}
                    for teil, p in x["punkte"].items():
                        q = vorher["punkte"].get(teil)
                        if q:
                            v[teil] = (p[0] - q[0], (p[1] - q[1]) * 1920 / 1080)     # beide Achsen in Bildbreiten
                    if v:
                        schnellstes = max(v, key=lambda k: math.hypot(*v[k]))
                        tempo_max = math.hypot(*v[schnellstes])
                        if tempo_max > 0.05:
                            funde.append({"art": "tempo", "szene": d["szene"], "figur": n, "bild": f, "zeit_s": round(zeit(f), 2), "teil": schnellstes, "bildbreite_je_bild": round(tempo_max, 3)})
                        rucke = {k: math.hypot(v[k][0] - v_vorher[k][0], v[k][1] - v_vorher[k][1]) for k in v if k in v_vorher}
                        if rucke:
                            k_max = max(rucke, key=rucke.get)
                            if rucke[k_max] > 0.03:
                                funde.append({"art": "ruck", "szene": d["szene"], "figur": n, "bild": f, "zeit_s": round(zeit(f), 2), "teil": k_max, "aenderung_bildbreite_je_bild": round(rucke[k_max], 3)})
                    v_vorher = v
                else:
                    v_vorher = {}
                vorher = x
        # Gesicht verdeckt: Kopf einer Figur hinter dem Koerper einer Figur weiter vorn
        for n in namen:
            for m_ in namen:
                if m_ == n:
                    continue
                verdeckt = []
                for b in bilder:
                    A, B = b["figuren"].get(n), b["figuren"].get(m_)
                    if not A or not B or not A["kopf"] or not B["koerper"] or B["tiefe"] >= A["tiefe"] - 0.05 or b["bild"] in sprung:
                        continue
                    k, kb = A["kopf"], B["koerper"]
                    flaeche = (k[2] - k[0]) * (k[3] - k[1])
                    ueber = max(0.0, min(k[2], kb[2]) - max(k[0], kb[0])) * max(0.0, min(k[3], kb[3]) - max(k[1], kb[1]))
                    if flaeche > 0 and ueber / flaeche >= 0.5 and (A["kopf_sichtbar"] or 0) > 0.5:
                        verdeckt.append(b["bild"])
                for a, e in strecken(verdeckt):
                    if e - a + 1 >= 10:
                        funde.append({"art": "gesicht_verdeckt", "szene": d["szene"], "figur": n, "vor_ihr": m_, "von_s": round(zeit(a), 2), "bis_s": round(zeit(e) + 1 / FPS, 2),
                                      "bilder": e - a + 1, "regel": "gesicht_verdeckt"})
        # Kontakt-Ton: Schritt-Toene gegen gemessenen Fussaufsatz
        plan = tonplaene.get(d["szene"])
        if plan and A12:
            f_, g_, o_, st_ = kontakt_ton_a12(d["szene"], fussaufsaetze(bilder, namen), plan["ereignisse"])
            funde.extend(f_); alle_kontakte.extend(g_); aufsaetze_ohne_ton.extend(o_); schrittfolgen_ohne_ton.extend(st_)
        elif plan:
            kontakt_geprueft = []
            aufsaetze = []
            for n in namen:
                reihe = [(b["bild"], b["figuren"][n]) for b in bilder if n in b["figuren"]]
                for s in ("L", "R"):
                    if not all(x.get("fuesse", {}).get(s) for _, x in reihe):
                        continue
                    for (f0, x0), (f1, x1) in zip(reihe, reihe[1:]):
                        if x0["fuesse"][s]["tiefster"][1] > 0.01 >= x1["fuesse"][s]["tiefster"][1]:
                            aufsaetze.append((f1, n, s))
            for ereignis in plan["ereignisse"]:
                if ereignis["art"] not in SCHRITT_TOENE:
                    continue
                if not aufsaetze:
                    funde.append({"art": "kontakt_ton", "szene": d["szene"], "figur": "-", "von_s": round(ereignis["t"], 2), "bis_s": round(ereignis["t"], 2),
                                  "ton": ereignis["art"], "grund": "kein Fussaufsatz in der Szene gemessen", "regel": "kontakt_ton"})
                    continue
                f_, n_, s_ = min(aufsaetze, key=lambda a_: abs(a_[0] - ereignis["bild"]))
                dt = (ereignis["bild"] - f_) / FPS                     # > 0: Ton nach dem Aufsatz
                kontakt_geprueft.append({"szene": d["szene"], "zeit_s": round(ereignis["t"], 2), "ton": ereignis["art"], "figur": n_, "fuss": s_, "versatz_s": round(dt, 3)})
                if abs(dt) > 0.5:
                    regel, grund = "kontakt_ton", "kein Fussaufsatz innerhalb ±0,5 s"
                elif dt < -TON_FRUEH[1] or dt > TON_SPAET[1]:
                    regel, grund = "kontakt_ton", "Ton nicht mehr akzeptabel versetzt"
                elif dt < -TON_FRUEH[0] or dt > TON_SPAET[0]:
                    regel, grund = "kontakt_ton_hinweis", "Versatz wahrnehmbar"
                else:
                    continue
                funde.append({"art": "kontakt_ton", "szene": d["szene"], "figur": n_, "fuss": s_, "von_s": round(ereignis["t"], 2), "bis_s": round(ereignis["t"], 2),
                              "ton": ereignis["art"], "versatz_s": round(dt, 3), "grund": grund, "regel": regel})
            alle_kontakte.extend(kontakt_geprueft)
    funde.sort(key=lambda x: (x.get("von_s", x.get("zeit_s", 0)), x["art"]))
    # Zusammenfassen: Tempo/Ruck/Schrift je Figur zu Zeitraeumen
    zusammen = []
    for art in ("tempo", "ruck", "schrift"):
        gruppen = {}
        for x in funde:
            if x["art"] == art:
                gruppen.setdefault((x["szene"], x["figur"], x.get("teil") if art == "schrift" else ""), []).append(x)
        for (szene, figur, teil), xs in gruppen.items():
            for s in strecken([x["bild"] for x in xs]):
                block = [x for x in xs if s[0] <= x["bild"] <= s[1]]
                wert = max(block, key=lambda x: x.get("bildbreite_je_bild", x.get("aenderung_bildbreite_je_bild", x.get("ueberdeckt", 0))))
                zusammen.append({"art": art, "szene": szene, "figur": figur, "von_s": round(zeit(s[0]), 2), "bis_s": round(zeit(s[1]) + 1 / FPS, 2), "bilder": s[1] - s[0] + 1,
                                 "spitze": {k: v for k, v in wert.items() if k not in ("art", "szene", "figur", "bild", "zeit_s")}})
    for x in zusammen:
        x["regel"] = {"tempo": "tempo", "ruck": "ruck"}.get(x["art"]) or ("schrift_auge" if x["spitze"].get("teil") == "Auge" else "schrift_kopf")
    ergebnis = [x for x in funde if x["art"] in ("anschnitt", "kopffreiheit", "randluft", "silhouette", "rutschen", "eintauchen", "schweben", "mimik_starr",
                                                 "fuesse_angeschnitten", "gesicht_verdeckt", "kontakt_ton", "kopfumriss")] + zusammen
    for x in ergebnis:
        x["urteil"] = urteile[x["regel"]]
    ergebnis.sort(key=lambda x: (x["von_s"], x["art"]))
    fehler = [x for x in ergebnis if x["urteil"] == "FEHLER"]
    urteil = "durchgefallen" if fehler else ("bestanden mit Hinweisen" if any(x["urteil"] == "HINWEIS" for x in ergebnis) else "bestanden")
    bericht = {"urteil": urteil, "fehler": len(fehler), "hinweise": sum(x["urteil"] == "HINWEIS" for x in ergebnis), "regeln": urteile,
               "einstellungen": einstellungen, "funde": ergebnis, "kontakt_ton_geprueft": alle_kontakte, "schwellen": {"anschnitt": "Kopf 2–98 % sichtbar", "kopffreiheit": "< 1 % Luft oben",
               "schrift": "> 10 % der Kopf-/Augenhoehe im Schriftband, waehrend Schrift steht", "tempo": "> 5 % Bildbreite je Bild", "ruck": "> 3 % Bildbreite je Bild Geschwindigkeitsaenderung",
               "rutschen": f"Kontaktpunkt am Boden (<= 1 cm), >= 3 Bilder, > {RUTSCH_GRENZE_M * 100:g} cm waagerecht", "sprung": f"> {SPRUNG_TEMPO:g} %/s und > {SPRUNG_NETTO * 100:g} % neuer Ausschnitt",
               "grossaufnahme": f"Kopf hoeher als {GROSSAUFNAHME_KOPF * 100:g} % des Bildes",
               "eintauchen": f"> {EINTAUCHEN_M * 100:g} cm unter dem Boden, >= 2 Bilder", "schweben": f"beide Fuesse > {SCHWEBEN_M * 100:g} cm, >= {SCHWEBEN_BILDER} Bilder",
               "mimik_starr": f"Gesicht >= {MIMIK_KOPF * 100:g} % Bildhoehe, {MIMIK_SEKUNDEN:g} s ohne Mimik- und Kopfbewegung",
               "kontakt_ton": f"Ton frueh > {TON_FRUEH[0] * 1000:g}/{TON_FRUEH[1] * 1000:g} ms, spaet > {TON_SPAET[0] * 1000:g}/{TON_SPAET[1] * 1000:g} ms (Hinweis/FEHLER)"}}
    if A12:
        bericht["regelstand"] = "a12"
        bericht["kontakt_ohne_ton"] = aufsaetze_ohne_ton
        bericht["schrittfolgen_ohne_ton"] = schrittfolgen_ohne_ton
        bericht["kopfumriss_vermessen"] = umriss_vermessen > 0          # False: alte Vermessung ohne Kopfumriss – die Regel konnte nicht pruefen
        bericht["schwellen"]["kopfumriss"] = (f"Kopf samt Kopfbedeckung, Haaren und Anbauten mehr als {UMRISS_UEBERSTAND_PX:g} Bildpunkte ueber dem oberen, "
                                              "linken oder rechten Bildrand, Kopf selbst im Bild")
        bericht["schwellen"]["kontakt_ton"] += (f"; Toene {', '.join(SCHRITT_TOENE_A12)}; eins zu eins je Fussaufsatz innerhalb ±{TON_SUCHE_S:g} s; "
                                                 f"Schrittfolge = Aufsaetze einer Figur mit hoechstens {SCHRITTFOLGE_LUECKE_S:g} s Abstand")
    if aus:
        json.dump(bericht, open(aus, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for e in einstellungen:
        print(f"EINSTELLUNG {e['szene']:15s} {e['von_s']:6.2f}–{e['bis_s']:6.2f} s  ({e['dauer_s']:.2f} s)  Bildhoehe {e['bildhoehe_m'][0]:.2f}→{e['bildhoehe_m'][1]:.2f} m  Zoom {e['zoom_pro_s_pct']:+.1f} %/s  Wackler {e['wackler']}")
    for x in ergebnis:
        rest = {k: v for k, v in x.items() if k not in ("art", "szene", "von_s", "bis_s", "urteil", "regel")}
        print(f"FUND {x['von_s']:6.2f}–{x['bis_s']:6.2f} s  {x['urteil']:7s} {x['art']:12s} {x['szene']:15s} {json.dumps(rest, ensure_ascii=False)}")
    for k in alle_kontakte:
        if k.get("versatz_s") is None:
            print(f"KONTAKT {k['zeit_s']:6.2f} s  {k['szene']:15s} {k['ton']:9s} {k.get('status')}")
            continue
        print(f"KONTAKT {k['zeit_s']:6.2f} s  {k['szene']:15s} {k['ton']:9s} {k['figur']} {k['fuss']}  Ton {k['versatz_s'] * 1000:+.0f} ms gegen Fussaufsatz" + (f"  [{k['status']}]" if k.get("status") else ""))
    for k in aufsaetze_ohne_ton:
        print(f"AUFSATZ OHNE TON {k['zeit_s']:6.2f} s  {k['szene']:15s} {k['figur']} {k['fuss']}  [{k['status']}]")
    if A12 and not umriss_vermessen:
        print("HINWEIS: Die Vermessung enthaelt keinen Kopfumriss (aelter als Auftrag 12) – die Regel kopfumriss konnte nicht pruefen.")
    print(f"VIDEOANALYSE {urteil} | {bericht['fehler']} Fehler, {bericht['hinweise']} Hinweise")
    return 1 if fehler else 0


if __name__ == "__main__":
    sys.exit(main())
