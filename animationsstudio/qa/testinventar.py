#!/usr/bin/env python3
"""Testinventar (Auftrag 11, erweitert in Auftrag 12): welche Tests es gibt, was jeder prueft, wo sie sich ueberschneiden, wie viele
verschiedene Fehlerfaelle wirklich geprueft werden. Liest die Testfaelle aus den LETZTEN Protokollen (nicht aus dem Gedaechtnis) und
ordnet jeden ein.

Auftrag 12: (1) Jedes Protokoll schreibt der Test selbst. Bis Auftrag 11 kamen die 49 Faelle der Pruefwerkzeuge aus einer von Hand
gespeicherten Konsolenausgabe von Auftrag 10 (die Zahl stimmte, die Quelle war aber nicht der aktuelle Lauf). (2) Neue Skripte:
Kopfumriss, Kameramessung, Figurenabstand/Kamera-Abgleich. (3) Vergleich mit der Zaehlung von Auftrag 11 (243) je Skript.
(4) Gleichnamige Testfaelle und Faelle, die dasselbe in mehreren Skripten pruefen, werden eigens ausgewiesen.

    python qa/testinventar.py      ->  qa/berichte/testinventar.md und .json; Rueckgabe 1, wenn ein Testfall nicht eingeordnet ist

Arten:
    erkennt_fehler   ein Pruefwerkzeug muss einen eingebauten Fehler finden
    kein_fehlalarm   ein Pruefwerkzeug darf bei einem korrekten Fall oder Grenzfall NICHTS (bzw. nur einen Hinweis) melden
    funktion         eine Funktion des Studios ist vorhanden und tut, was sie soll (auch: neue Animation haelt Grenzwerte ein)
    unveraendert     etwas Bestehendes ist gleich geblieben (Fingerabdruecke, Dateien, alte Gaenge)
    daten            gespeicherte Daten stimmen mit ihrer Quelle ueberein
    logik            eine Berechnung oder Textanalyse liefert das erwartete Ergebnis
Je Testfall: "regel" = der genau gepruefte Mechanismus, "fehlerart" = der Fehler aus Sicht des Videos (bei erkennt_fehler / kein_fehlalarm).
"""
import json
import os
import re
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
B = os.path.join(HIER, "berichte")
VENV = "/root/.horror-venv/bin/python"

SUITEN = {
    "05": {"skript": "skripte/05_pruefung_selbsttest.py", "laeuft": "Blender", "protokoll": "qa/berichte/selbsttest.md", "prueft": "Szenenpruefung (studio/pruefung.py) mit 30 eingebauten Fehlern", "seit": "A06"},
    "09": {"skript": "skripte/09_figuren_und_mimik_pruefen.py", "laeuft": "Blender", "protokoll": "qa/berichte/figuren_mimik_auftrag10.json", "prueft": "Figuren, Monster, Mimik, Gesten, Fingerabdruecke", "seit": "A10"},
    "pw": {"skript": "qa/selbsttest_pruefwerkzeuge.py", "laeuft": "Python", "protokoll": "qa/berichte/selbsttest_pruefwerkzeuge.json", "prueft": "Videoanalyse, Ton-Bild, Endabnahme, Gesichtsdetails, Uebergaenge, Toleranzen, Umgebungsmessung", "seit": "A09 (24) + A10 (25) + A12 (31)"},
    "stile": {"skript": "qa/stile_selbsttest.py", "laeuft": "Python", "protokoll": "qa/berichte/stile_selbsttest.json", "prueft": "Stilbibliothek", "seit": "A10"},
    "automatik": {"skript": "qa/automatik_selbsttest.py", "laeuft": "Python", "protokoll": "qa/berichte/automatik_selbsttest.json", "prueft": "Geschichte -> Drehbuch -> Plan", "seit": "A10"},
    "profile": {"skript": "werkzeuge/stilprofile_erzeugen.py --pruefen", "laeuft": "Python", "protokoll": "(wird hier ausgefuehrt, Ergebnis in qa/berichte/stilprofile_pruefung.json)", "prueft": "Stilprofile = Messdaten", "seit": "A10"},
    "gang": {"skript": "skripte/14_gang_pruefen.py", "laeuft": "Blender", "protokoll": "qa/berichte/gang_auftrag11.json", "prueft": "alte Gaenge unveraendert, neue Uebergaenge", "seit": "A11"},
    "korrektur": {"skript": "qa/selbstkorrektur_selbsttest.py", "laeuft": "Python", "protokoll": "qa/berichte/selbstkorrektur_selbsttest.json", "prueft": "Selbstkorrektur ohne Pendeln", "seit": "A11"},
    "kette": {"skript": "qa/kette_selbsttest.py", "laeuft": "Python", "protokoll": "qa/berichte/kette_selbsttest.json", "prueft": "Produktionskette (Stimme, Dauer, Ton, Untertitel, Sperre)", "seit": "A11"},
    "umgebung": {"skript": "skripte/15_umgebung_fingerabdruck.py + qa/umgebung_unveraendert.py", "laeuft": "Blender + Python", "protokoll": "qa/berichte/umgebung_unveraendert.json",
                 "prueft": "alte Umgebungsstufen unveraendert (feste Vergleichswerte), Stufe deutlich, Probe-Stufe", "seit": "A11 (15) + A12 (10)"},
    "kopfumriss": {"skript": "skripte/17_kopfumriss_pruefen.py --bilder", "laeuft": "Blender", "protokoll": "qa/berichte/kopfumriss_auftrag12.json",
                   "prueft": "Bildrandregel fuer Muetze, Bommel, Hut, Haare, Hoerner an echten Figuren", "seit": "A12"},
    "kamera": {"skript": "qa/kameramessung_selbsttest.py", "laeuft": "Python", "protokoll": "qa/berichte/kameramessung_auftrag12.json",
               "prueft": "Kameramessung (qa/videometrik.py) an Clips mit bekannter Kamerabewegung", "seit": "A12"},
    "a10demo": {"skript": "qa/a10_demo_wiederholen.py", "laeuft": "Blender + Python", "protokoll": "qa/berichte/a10_demo_wiederholung_a12.json",
                "prueft": "alter Weg (skripte/12, OPTIONEN_A10, Regelstand a11) = eingecheckte Demo aus Auftrag 10", "seit": "A12 (in A11 von Hand)"},
    "abstand": {"skript": "qa/abstand_abgleich_selbsttest.py", "laeuft": "Python", "protokoll": "qa/berichte/abstand_abgleich_selbsttest.json",
                "prueft": "Figurenabstand, Abgleich gemessene gegen gebaute Kamera", "seit": "A12"},
    "kern": {"skript": "qa/kern_selbsttest.py", "laeuft": "Python", "protokoll": "qa/berichte/kern_selbsttest.json",
             "prueft": "Fundament studio/kern: Datenmodell, Entscheidungsregister, Adapter, Lueckenpruefung, Planpruefung, Soll-Ist, Befunde, Protokoll, Steuerung", "seit": "A13"},
    "kernlauf": {"skript": "qa/kern_lauf_test.py", "laeuft": "Python + Blender", "protokoll": "qa/berichte/kern_lauf_test.json",
                 "prueft": "neue Steuerung mit echtem Bau (Geschichten A und C): gleichwertig zur alten Kette, bekannte Fehler als Befunde, Sperren", "seit": "A13"},
    "kern2": {"skript": "qa/kern2_selbsttest.py", "laeuft": "Python", "protokoll": "qa/berichte/kern2_selbsttest.json",
              "prueft": "Auftrag 14: Textverstaendnis (Grammatikmodell, Rueckfall, externe Analyse), Buehne, Inszenierung, Planpruefung, Soll-Ist, Kette mit 21 Schritten, Tonurteil, Unterlagen", "seit": "A14"},
    "bewegung2": {"skript": "skripte/32_bewegung2_pruefen.py", "laeuft": "Blender", "protokoll": "qa/berichte/bewegung2_pruefung.json",
                  "prueft": "Auftrag 14: neue Gangarten (schnell gehen, rennen, schleichen, rueckwaerts), Drehen, Fallen, Aufstehen, Springen, Wege des Krampus zur Seite und nach vorn", "seit": "A14"},
    "film": {"skript": "qa/film_abnahme.py", "laeuft": "Python + ffmpeg", "protokoll": "qa/berichte/film_abnahme.json",
             "prueft": "Auftrag 14: technische Abnahme des fertigen Films projekte/film_heimweg (Datei, Aufloesung, Bildrate, Bilder, Tonspur, Protokoll der Kette)", "seit": "A14"},
}
A11_ZAEHLUNG = {"pw": 49, "gang": 33, "05": 31, "automatik": 27, "09": 26, "korrektur": 23, "kette": 18, "stile": 18, "umgebung": 15, "profile": 3}   # Stand Ende Auftrag 11: 243

F, A, FU, U, D, L = "erkennt_fehler", "kein_fehlalarm", "funktion", "unveraendert", "daten", "logik"

# ------------------------------------------------------------------ Einordnung: Testname (wie im Protokoll) -> (Art, Regel, Fehlerart)
E = {
    "05": {
        "fehlerfreie Ausgangsszene": (A, "pruefung: alle Pruefungen an einer fehlerfreien Szene", "-"),
        "Kopf 15 % größer (falsche Proportion)": (F, "pruefung.figuren: Proportion Kopf", "Figur verzerrt"),
        "Oberteil umgefärbt (Kleidung verändert)": (F, "pruefung.figuren: Fingerabdruck (Material)", "Aussehen veraendert"),
        "Auge verschoben (Gesicht verändert)": (F, "pruefung.figuren: Fingerabdruck (Form)", "Aussehen veraendert"),
        "Figur in die Höhe gezogen (verzerrt)": (F, "pruefung.figuren: Proportion Beine", "Figur verzerrt"),
        "Laterne 40 cm angehoben (schwebt)": (F, "pruefung.schweben: Objekt", "Objekt oder Figur schwebt"),
        "Bodenschatten gelöscht": (F, "pruefung.figuren: Bodenschatten", "Bodenschatten fehlt"),
        "Kamera 3 Grad gekippt": (F, "pruefung.kamera: Neigung", "Kamera gekippt"),
        "Kamera viel zu weit (12 mm)": (F, "pruefung.kamera: Bildhoehe", "Einstellungsgroesse ausserhalb der Grenzen"),
        "Glanz-Shader auf dem Oberteil": (F, "pruefung.materialien: Glanz", "Glanzmaterial (Plastik-Look)"),
        "Lampe wirft Schlagschatten": (F, "pruefung.licht: Schlagschatten", "Schlagschatten statt Bodenschatten"),
        "Querformat 1920×1080": (F, "pruefung.technik: Format", "falsches Bildformat"),
        "Figur gleitet ohne Gehbewegung": (F, "pruefung.bewegung: Gleiten ohne Schritte", "Figur gleitet ohne Schritte"),
        "Bein um 95 Grad verdreht": (F, "pruefung.bewegung: Gelenkgrenze", "Gelenk ueberdreht"),
        "Zweite Szenenlicht-Gruppe (uneinheitliches Licht)": (F, "pruefung.licht: Lichtgruppen", "uneinheitliches Licht"),
        "Zwei Münder gleichzeitig sichtbar": (F, "pruefung.figuren: Mund", "zwei Muender sichtbar"),
        "Keine Lichtstimmung gesetzt": (F, "pruefung.licht: Stimmung", "keine Lichtstimmung"),
        "Objekt heißt 'Cube.001'": (F, "pruefung.namen", "Name verletzt das Namenssystem"),
        "Arm in gleicher Tiefe wie Oberteil": (F, "pruefung.flimmern: gleiche Tiefe", "Flimmergefahr"),
        "Kopf der Figur liegt im Untertitelband": (F, "pruefung.bildaufbau: Untertitelband", "Kopf unter dem Untertitel"),
        "Monsteraugen 30 % kleiner": (F, "pruefung.monster: Augengroesse", "Monsteraugen zu klein"),
        "Monster-Pupillen fast doppelt so groß": (F, "pruefung.monster: Pupillengroesse", "Pupille zu gross"),
        "Monster mit Schlitzpupillen": (F, "pruefung.monster: Pupillenform", "Pupille nicht rund"),
        "Monsterauge halb geschlossen": (F, "pruefung.monster: Augenoeffnung", "Auge nicht weit offen"),
        "Braue hängt über dem Monsterauge": (F, "pruefung.monster: Verdeckung", "Auge verdeckt"),
        "Monster ohne Augen (leere Höhlen)": (F, "pruefung.monster: Augen vorhanden", "Monster ohne Augen"),
        "Augenringe des Monsters gelöscht": (F, "pruefung.monster: Augenringe", "Augenringe fehlen"),
        "Falten des Monsters gelöscht (glattes Gesicht)": (F, "pruefung.monster: Falten", "Falten fehlen"),
        "Monsternase verschoben (Aussehen verändert)": (F, "pruefung.monster: Fingerabdruck", "Aussehen veraendert"),
        "Bodenschatten des Monsters gelöscht": (F, "pruefung.monster: Bodenschatten", "Bodenschatten fehlt"),
        "Monster 40 cm angehoben (schwebt)": (F, "pruefung.monster: Schweben", "Objekt oder Figur schwebt"),
    },
    "pw": {
        "fehlerfreie Szene: keine Funde, Rueckgabe 0": (A, "videoanalyse: alle Regeln an einer fehlerfreien Szene", "-"),
        "Fuss gleitet 5 cm am Boden -> FEHLER rutschen": (F, "videoanalyse.rutschen", "Fuss rutscht"),
        "Fuss wandert nur 1,4 cm -> kein Fund (Grenze 2 cm)": (A, "videoanalyse.rutschen (unter der Grenze)", "Fuss rutscht"),
        "Fuss bewegt sich in der Luft -> kein Rutschen": (A, "videoanalyse.rutschen (Fuss in der Luft)", "Fuss rutscht"),
        "Rutschen ausserhalb des Bildes -> nur HINWEIS": (F, "videoanalyse.rutschen_ausserhalb", "Fuss rutscht"),
        "Kopf einer stehenden Figur angeschnitten -> FEHLER": (F, "videoanalyse.anschnitt_stehend", "Kopf angeschnitten"),
        "Auftritt (Figur bewegt sich ins Bild) -> HINWEIS": (A, "videoanalyse.anschnitt_auftritt", "Kopf angeschnitten"),
        "Grossaufnahme (Kopf 65 % der Bildhoehe) -> gewollt, kein Fehler": (A, "videoanalyse.anschnitt_grossaufnahme", "Kopf angeschnitten"),
        "Kopf klebt am linken Rand (0,4 % Luft) -> HINWEIS randluft": (F, "videoanalyse.randluft", "zu wenig Randluft"),
        "Monster ragt oben 3 % aus dem Bild -> HINWEIS silhouette": (F, "videoanalyse.silhouette", "Silhouette angeschnitten"),
        "Monsterauge unter dem Untertitel -> FEHLER": (F, "videoanalyse.schrift_auge", "Schrift ueber Auge"),
        "Auge im Band, aber keine Schrift sichtbar -> kein Fund": (A, "videoanalyse.schrift_auge (ohne Schrift)", "Schrift ueber Auge"),
        "Kopf unter dem Untertitel -> HINWEIS": (F, "videoanalyse.schrift_kopf", "Kopf unter dem Untertitel"),
        "Wackler zerlegt die Einstellung nicht": (L, "videoanalyse.einstellungen (Wackler)", "-"),
        "Kamerasprung teilt in zwei Einstellungen": (L, "videoanalyse.einstellungen (Sprung)", "-"),
        "Klaenge an den Soll-Zeitpunkten -> bestanden": (A, "tonsync: alle Ereignisse richtig", "-"),
        "ganze Effektspur 0,25 s zu spaet -> durchgefallen": (F, "tonsync.versatz", "Effekt zeitversetzt"),
        "ein Klang fehlt -> genau dieses Ereignis FEHLT": (F, "tonsync.fehlt", "Effekt fehlt"),
        "leiser Klang (3–6 dB ueber Grund) -> schwach, nur Hinweis": (F, "tonsync.schwach", "Effekt zu leise"),
        "Ereignis 0,1 s nach einem anderen -> ueberlagert, nicht ok": (F, "tonsync.ueberlagert", "Effekte ueberlagert"),
        "ref1_pocong: alle Stilmerkmale im eigenen Referenzbereich (Ausnahmen dokumentiert)": (A, "stilvergleich: Referenz gegen den gemeinsamen Bereich", "Stil weicht ab"),
        "ref2_hachishakusama: alle Stilmerkmale im eigenen Referenzbereich (Ausnahmen dokumentiert)": (A, "stilvergleich: Referenz gegen den gemeinsamen Bereich", "Stil weicht ab"),
        "ref3_teketeke: alle Stilmerkmale im eigenen Referenzbereich (Ausnahmen dokumentiert)": (A, "stilvergleich: Referenz gegen den gemeinsamen Bereich", "Stil weicht ab"),
        "Endabnahme nennt die strenge Zaehlung": (L, "stilvergleich: strenge Zaehlung", "-"),
        "Fuss 3 cm unter dem Boden, im Bild -> FEHLER eintauchen": (F, "videoanalyse.eintauchen", "Fuss taucht ein"),
        "beide Fuesse 12 Bilder 10 cm in der Luft -> HINWEIS schweben": (F, "videoanalyse.schweben", "Objekt oder Figur schwebt"),
        "Figur sitzt die ganze Szene 20 cm hoch (Bett) -> weder schweben noch eintauchen": (A, "videoanalyse.schweben (eigener Boden)", "Objekt oder Figur schwebt"),
        "Figur dreht um (Fuesse tauschen den Platz) -> kein Rutschen": (A, "videoanalyse.rutschen (Wende)", "Fuss rutscht"),
        "dieselben Fusssprünge ohne Wende -> FEHLER rutschen": (F, "videoanalyse.rutschen (Fusssprung)", "Fuss rutscht"),
        "Monster-Grossaufnahme 4 s ohne Mimik und Kopfbewegung -> HINWEIS mimik_starr": (F, "videoanalyse.mimik_starr", "Monstermimik erstarrt"),
        "dieselbe Grossaufnahme mit Mimikwechsel alle 1 s -> kein mimik_starr": (A, "videoanalyse.mimik_starr (mit Wechsel)", "Monstermimik erstarrt"),
        "Koerper endet 4 % unter dem Bildrand (Knoechel) -> HINWEIS fuesse_angeschnitten": (F, "videoanalyse.fuesse_angeschnitten", "Fuesse angeschnitten"),
        "Kopf 20 Bilder hinter dem Koerper einer Figur weiter vorn -> HINWEIS gesicht_verdeckt": (F, "videoanalyse.gesicht_verdeckt", "Gesicht verdeckt"),
        "Ton 33 ms nach dem Fussaufsatz -> kein Fund": (A, "videoanalyse.kontakt_ton (unter der Grenze)", "Schritt-Ton versetzt"),
        "Ton 133 ms spaet -> HINWEIS": (F, "videoanalyse.kontakt_ton", "Schritt-Ton versetzt"),
        "Ton 233 ms spaet -> FEHLER": (F, "videoanalyse.kontakt_ton", "Schritt-Ton versetzt"),
        "Ton 67 ms zu frueh (wahrnehmbar ab 45 ms) -> HINWEIS": (F, "videoanalyse.kontakt_ton", "Schritt-Ton versetzt"),
        "Grossaufnahme, Augenringe 4,2 -> FEHLER": (F, "gesichtsdetails --grenzen", "Gesichtsdetails zu schwach"),
        "Grossaufnahme, Falten 36 / Ringe 12 -> ok": (A, "gesichtsdetails --grenzen (deutlich)", "Gesichtsdetails zu schwach"),
        "kleines Gesicht (30 000 Punkte) -> nicht beurteilbar": (A, "gesichtsdetails --grenzen (zu klein)", "Gesichtsdetails zu schwach"),
        "Abblende und Schnitt wie geplant -> bestanden": (A, "uebergaenge: alles wie geplant", "-"),
        "geplanter harter Schnitt fehlt -> FEHLER": (F, "uebergaenge.fehlt", "geplanter Uebergang fehlt"),
        "Schnitt mitten in der Szene ohne Kamerasprung -> FEHLER Scheinschnitt": (F, "uebergaenge.scheinschnitt", "Scheinschnitt"),
        "derselbe Schnitt mit Kamerasprung in Bild 45 -> gewollt, bestanden": (A, "uebergaenge.scheinschnitt (Kamerasprung)", "Scheinschnitt"),
        "Knack im Ton am Schnitt -> HINWEIS": (F, "uebergaenge.knack", "Knack am Schnitt"),
        "Korn-Toleranz kalibriert enger als vorher (0,35)": (L, "toleranzen_kalibrieren: Korn", "-"),
        "jede Referenz liegt gegen die beiden anderen hoechstens in Toleranz": (A, "toleranzen_kalibrieren: Gegenprobe", "Stil weicht ab"),
        "Helligkeitsleben einer Folge +1/-1 = 4,0 (|2. Ableitung|)": (L, "umgebung_messen: Helligkeitsleben", "-"),
        "Einzeltest: unbewegte Gruppe nicht sichtbar, Fleck sichtbar": (F, "umgebung_messen: Einzeltest", "Kulissenbewegung unsichtbar"),
    },
    "stile": {
        "drei Stile vorhanden": (FU, "stilprofil.liste", "-"),
        "STYLE_001 vollstaendig (Teke Teke)": (D, "stilprofil: Pflichtfelder", "-"),
        "STYLE_002 vollstaendig (Pocong)": (D, "stilprofil: Pflichtfelder", "-"),
        "STYLE_003 vollstaendig (Hachishakusama)": (D, "stilprofil: Pflichtfelder", "-"),
        "Profile stimmen mit den Messdaten ihrer Referenz (Neuerzeugung und Vergleich)": (D, "stilprofile = Messdaten", "-"),
        "Aendern im Speicher veraendert keine Stildatei (auch folklore_horror.json nicht)": (U, "stilprofil: Dateien bleiben", "-"),
        "frisch geladenes Profil ist unveraendert (kein geteilter Zwischenspeicher)": (U, "stilprofil: Zwischenspeicher", "-"),
        "Aenderung an STYLE_002 wirkt nur auf STYLE_002": (FU, "stilprofil: Unabhaengigkeit", "-"),
        "Originaldateien nach dem Kopietest unveraendert": (U, "stilprofil: Dateien bleiben", "-"),
        "Drehbuch mit stil=STYLE_003 waehlt Hachishakusama": (FU, "stilprofil: Stilwahl je Projekt", "-"),
        "Drehbuch {} ergibt einen klaren Fehler": (F, "stilprofil: Stil fehlt", "Stil fehlt im Drehbuch"),
        "Drehbuch {'stil': 'STYLE_009'} ergibt einen klaren Fehler": (F, "stilprofil: Stil unbekannt", "Stil unbekannt"),
        "ref3_teketeke gegen eigenen Stil STYLE_001: kein Fehler, alles im Bereich": (A, "stilvergleich --stil (eigener Stil)", "Stil weicht ab"),
        "ref3_teketeke gegen die fremden Stile: mehr Abweichungen als gegen den eigenen": (F, "stilvergleich --stil (fremder Stil)", "Stil weicht ab"),
        "ref1_pocong gegen eigenen Stil STYLE_002: kein Fehler, alles im Bereich": (A, "stilvergleich --stil (eigener Stil)", "Stil weicht ab"),
        "ref1_pocong gegen die fremden Stile: mehr Abweichungen als gegen den eigenen": (F, "stilvergleich --stil (fremder Stil)", "Stil weicht ab"),
        "ref2_hachishakusama gegen eigenen Stil STYLE_003: kein Fehler, alles im Bereich": (A, "stilvergleich --stil (eigener Stil)", "Stil weicht ab"),
        "ref2_hachishakusama gegen die fremden Stile: mehr Abweichungen als gegen den eigenen": (F, "stilvergleich --stil (fremder Stil)", "Stil weicht ab"),
    },
    "automatik": {
        "Saetze und Absaetze (Anfuehrungszeichen bleiben beim Satz)": (L, "geschichte.saetze", "-"),
        "Hauptfigur = haeufigster Name": (L, "geschichte.hauptfigur", "-"),
        "drei Szenen mit den richtigen Orten": (L, "geschichte: Szenen und Orte", "-"),
        "Monster je Szene erkannt": (L, "geschichte: Monster", "-"),
        "'erschrak und rannte davon': erst Erschrecken, dann Rennen": (L, "geschichte: Reihenfolge der Aktionen", "-"),
        "'stampfte ... und bruellte': Krampus bewegt sich und bruellt": (L, "geschichte: Reihenfolge der Aktionen", "-"),
        "Monster erscheint im Satz seiner ersten Erwaehnung": (L, "geschichte: Auftritt", "-"),
        "Begruendung je Entscheidung vorhanden": (L, "geschichte: Begruendungen", "-"),
        "Wetter aus dem Text (regnete -> regen)": (L, "geschichte: Wetter", "-"),
        "neuer Ortsname mitten im Absatz beginnt eine neue Szene": (L, "geschichte: Szenenwechsel im Absatz", "-"),
        "Demo-Drehbuch ohne Meldung": (A, "drehbuch.pruefe (gueltiges Drehbuch)", "-"),
        "kaputtes Drehbuch (ort) -> Fehler an szenen[0].ort": (F, "drehbuch.pruefe: Ort", "Drehbuch: unbekannter Ort"),
        "kaputtes Drehbuch (Geste) -> Fehler an szenen[1].beats[0].aktionen[0]": (F, "drehbuch.pruefe: Geste", "Drehbuch: unbekannte Geste"),
        "kaputtes Drehbuch (Monster geht) -> Fehler an szenen[1].beats[0].aktionen[0]": (F, "drehbuch.pruefe: Aktion passt nicht zur Figur", "Drehbuch: Aktion passt nicht zur Figur"),
        "kaputtes Drehbuch (Ausdruck) -> Fehler an szenen[0].beats[0].ausdruecke.kind": (F, "drehbuch.pruefe: Ausdruck", "Drehbuch: unbekannter Ausdruck"),
        "kaputtes Drehbuch (Stil) -> Fehler an stil": (F, "drehbuch.pruefe: Stil", "Stil unbekannt"),
        "kaputtes Drehbuch (Figur fehlt in Szene) -> Fehler an szenen[0].beats[0].aktionen[0]": (F, "drehbuch.pruefe: Figur nicht in der Szene", "Drehbuch: Figur nicht in der Szene"),
        "kaputtes Drehbuch (Variante) -> Fehler an figuren.krampus.variante": (F, "drehbuch.pruefe: Variante", "Drehbuch: unbekannte Variante"),
    },
}
for k in ("STYLE_001", "STYLE_002", "STYLE_003"):
    E["automatik"][f"{k}: Einstellungen lueckenlos, Dauer = Summe der Saetze"] = (L, "planung: lueckenlose Bildfolge", "-")
    E["automatik"][f"{k}: Kamerabewegungen nahe am Stil (hoechstens 0,10 daneben)"] = (L, "planung: Anteile der Kamerabewegung", "-")
    E["automatik"][f"{k}: erste Einstellung jeder Szene ist eine Totale"] = (L, "planung: Totale am Szenenbeginn", "-")
E["profile"] = {f"{k}: stimmt mit den Messdaten": (D, "stilprofile = Messdaten", "-") for k in ("STYLE_001", "STYLE_002", "STYLE_003")}
E["09"] = {}
for o in ("rotkapuze", "regen", "ringel", "kappe", "klassik"):
    E["09"][f"Fingerabdruck Hauptfigur, Outfit {o}"] = (U, "Fingerabdruck = Manifest", "Aussehen veraendert")
for m in ("Mittagsfrau", "Krampus", "Nachtkrapp"):
    E["09"][f"Fingerabdruck {m} (mit Mimik-Formschluesseln)"] = (U, "Fingerabdruck = Manifest", "Aussehen veraendert")
E["09"].update({
    "Krampus-Variante 'deutlich': eigener Fingerabdruck": (FU, "Variante mit eigenem Fingerabdruck", "-"),
    "Krampus-Variante 'deutlich': stimmt mit dem Manifest": (U, "Fingerabdruck = Manifest", "Aussehen veraendert"),
    "neue Aktionen der Figur gebaut": (FU, "bewegung: Aktionen gebaut", "-"),
    "alle 14 Ausdruecke der Figur setzbar": (FU, "figur.ausdruck", "-"),
    "Mittagsfrau: Mimik grinsen, fauchen, starren angelegt, kein Augenteil veraendert": (FU, "mimik: Formschluessel, Augen unberuehrt", "-"),
    "Krampus: Mimik zorn, bruellen, lauern, schnauben angelegt, kein Augenteil veraendert": (FU, "mimik: Formschluessel, Augen unberuehrt", "-"),
    "Nachtkrapp: Mimik zorn, lauern, straeuben angelegt, kein Augenteil veraendert": (FU, "mimik: Formschluessel, Augen unberuehrt", "-"),
    "Testszene besteht die Szenenpruefung (Gelenke, Augenregel, Fingerabdruecke, Schatten)": (FU, "Testszene besteht die Szenenpruefung", "-"),
})
for m, gs in {"Mittagsfrau": ("Sichelschwung", "Zeigen", "Lauern"), "Krampus": ("Kette_rasseln", "Bruellen", "Schnueffeln", "Ducken"),
              "Nachtkrapp": ("Fluegelschlag", "Kopf_schief", "Trippeln")}.items():
    for g in gs:
        E["09"][f"{m}: neue Bewegung {g} gebaut"] = (FU, "monsterbewegung: Geste gebaut", "-")


def einordnen_a11(suite, name):
    """Namen der neuen Selbsttests aus Auftrag 11 (selbstkorrektur, kette, umgebung) nach ihrem Muster einordnen."""
    if suite == "korrektur":
        art = F if ("zurueckgenommen" in name or "gemeldet" in name or "keine Kamerakorrektur" in name) else L
        if "alte Logik" in name or "Vergleich" in name:
            art = L
        return (art, "selbstkorrektur: " + name.split(":")[0], "Korrektur verschlechtert das Bild" if art == F else "-")
    if suite == "kette":
        if name.startswith("Sperre"):
            return (FU, "produktion.render_grenze (Sperre ohne Freigabe)", "-")
        if name.startswith("Umgebung: unbekannte Stufe"):
            return (F, "produktion.lebendig_je_szene: Stufe", "unbekannte Umgebungsstufe")
        if name.startswith("Drehbuch-Pruefung"):
            return (F, "drehbuch.pruefe: lebendig", "unbekannte Umgebungsstufe")
        if name.startswith("Umgebung:"):
            return (L, "produktion.lebendig_je_szene: Vorrang Aufruf/Drehbuch", "-")
        if "Fehler" in name:
            return (F, "produktion.zeitplan: Satzzahl", "Stimme passt nicht zum Drehbuch")
        return (L, "produktion: " + name.split(":")[0], "-")
    if suite == "umgebung":
        if name.startswith("Schauplatz unveraendert"):
            return (U, "Schauplatz-Fingerabdruck = Stand vor Auftrag 11", "-")
        return (FU, "Gegenprobe: Stufe deutlich baut anders", "-")
    return None


def einordnen_a12(suite, name):
    """Testfaelle aus Auftrag 12 nach dem Muster ihres Namens einordnen (die Namen nennen das erwartete Ergebnis)."""
    klein = name.lower()
    meldet = any(w in name for w in ("-> FEHLER", "-> HINWEIS", ": FEHLER", "FEHLER kopfumriss", "FEHLER nach", "durchgefallen", "FALSCH", "weicht ab", "'uebersehen'",
                                      "'falsch gemeldet'", "-> Hinweis", "'Zoomrate weicht ab'", "Hinweis (Auftritt"))
    still = any(w in klein for w in ("kein befund", "kein fehlalarm", "synchron", "gewollt", "kein fehler", "-> bestanden", "-> ok", "stimmt ueberein", "-> passt",
                                     "kein paar", "nicht geprueft", "kein absturz"))
    if suite == "pw" and name.startswith("A12 "):
        kopf = any(w in klein for w in ("muetze", "bommel", "hut ", "haare", "kopf", "umriss", "schirm", "anschnitt", "toleranz"))
        regel = "videoanalyse.kopfumriss (a12)" if kopf else "videoanalyse.kontakt_ton (a12)"
        art_fehler = "Kopfbedeckung oder Haare angeschnitten" if kopf else "Ton nicht am Fusskontakt"
        if "Regelstand a11" in name:
            return (U, "videoanalyse --regelstand a11 (alte Regeln nachstellbar)", "-")
        if "alte Vermessung" in name or "gelistet" in name:
            return (FU, regel + ": Sonderfall", "-")
        return (F if meldet and not still else A, regel, art_fehler)
    if suite == "kopfumriss":
        if "Regelstand a11" in name:
            return (U, "videoanalyse --regelstand a11 (alte Regeln nachstellbar)", "-")
        if any(w in name for w in ("Voraussetzung", "gemessener Ueberstand", "im gerenderten Bild", "der Kopf selbst", "bewegt sich wirklich", "Durchscheinend oder deckend", "aeltere Regel")):
            return (L, "Kopfumriss: Voraussetzung oder Messgenauigkeit des Falls", "-")
        return (F if meldet and not still else A, "videoanalyse.kopfumriss an echter Figur (a12)", "Kopfbedeckung oder Haare angeschnitten")
    if suite == "kamera":
        return (FU, "videometrik: Kamerabewegung erkennen (" + name.split(": ", 1)[-1] + ")", "-")
    if suite == "a10demo":
        return (U, "alter Weg skripte/12 = Demo aus Auftrag 10", "-")
    if suite == "abstand":
        if name.startswith("Abgleich: SOLL") or "zaehlen" in name:
            return (L, "Messwerkzeug: Grundlage", "-")
        ab = name.startswith("Abstand")
        return (F if meldet and not still else A, "figurenabstand" if ab else "kamera_abgleich", "Figuren stehen ineinander" if ab else "Kameramessung weicht von der gebauten Kamera ab")
    return None


def einordnen_a13(suite, name, _speicher={}):
    """Die Tests aus Auftrag 13 tragen Art, Regel und Fehlerart selbst im Protokoll (kein Raten aus dem Namen)."""
    if suite not in ("kern", "kernlauf", "kern2", "film", "bewegung2"):
        return None
    if suite not in _speicher:
        pfad = os.path.join(WURZEL, SUITEN[suite]["protokoll"])
        _speicher[suite] = {t["test"]: (t["art"], t["regel"], t.get("fehlerart", "-")) for t in json.load(open(pfad, encoding="utf-8")).get("tests", [])} if os.path.exists(pfad) else {}
    return _speicher[suite].get(name)


def einordnen_gang(name):
    """skripte/14_gang_pruefen.py erzeugt seine Namen: 'alter Gang unveraendert: X' und '<szenario>: <kennzahl> <= <grenze>'."""
    if name.startswith("alter Gang unveraendert"):
        return (U, "alter Gang Bild fuer Bild = Basis", "-")
    if name.startswith("Rennen: natuerlicher Weg"):
        return (FU, "bewegung.natuerlicher_weg: Takt Rennen", "falsches Tempo")
    m = re.match(r"(.+): (\w+)_cm <= ", name)
    if m:
        art = {"eintauchen": "Fuss taucht ein", "rutschen": "Fuss rutscht", "gleiten": "Fuss rutscht", "ruck": "Pose springt (Plopp)", "schweben": "Objekt oder Figur schwebt"}[m.group(2)]
        return (FU, f"neuer Gang haelt Grenze: {m.group(2)}", art)
    return None


# ------------------------------------------------------------------ Testfaelle aus den Protokollen lesen
def lies(suite):
    s = SUITEN[suite]
    pfad = os.path.join(WURZEL, s["protokoll"]) if not s["protokoll"].startswith("(") else None
    if suite == "profile":
        r = subprocess.run([VENV, os.path.join(WURZEL, "werkzeuge", "stilprofile_erzeugen.py"), "--pruefen"], capture_output=True, text=True)
        out = [(m.group(1) + ": stimmt mit den Messdaten", True) for m in re.finditer(r"(STYLE_\d{3}): stimmt mit den Messdaten", r.stdout)] + \
              [(m.group(1) + ": stimmt mit den Messdaten", False) for m in re.finditer(r"(STYLE_\d{3}): (?!stimmt)", r.stdout)]
        json.dump({"tests": [{"test": n, "ok": ok} for n, ok in out]}, open(os.path.join(B, "stilprofile_pruefung.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        return out
    if pfad is None or not os.path.exists(pfad):
        return None
    if suite == "05":
        text = open(pfad, encoding="utf-8").read()
        out = [("fehlerfreie Ausgangsszene", "Fehlerfreie Ausgangsszene: **bestanden**" in text)]
        for z in text.splitlines():
            t = [x.strip() for x in z.strip().strip("|").split("|")]
            if len(t) >= 4 and t[2] in ("ja", "nein") and t[0] != "Eingebauter Fehler":
                out.append((t[0], t[2] == "ja"))
        return out
    if suite == "kamera":                                           # ein Testfall je Clip (jeder besteht aus mehreren Einzelpruefungen)
        d = json.load(open(pfad, encoding="utf-8"))
        return [(f"{name}: {' -> '.join(e['art_soll'] for e in f.get('einstellungen', [])) or 'Messung'}" + (" [bekannte Grenze]" if f.get("grenze") else ""), bool(f["ok"]))
                for name, f in d["faelle"].items()]
    d = json.load(open(pfad, encoding="utf-8"))
    return [(t["test"], bool(t["ok"])) for t in d.get("tests", [])]


def main():
    faelle, fehlt_einordnung, fehlt_protokoll, suiten_stand = [], [], [], {}
    for suite in SUITEN:
        gelesen = lies(suite)
        if gelesen is None:
            suiten_stand[suite] = "kein Protokoll"
            continue
        suiten_stand[suite] = f"{sum(ok for _, ok in gelesen)} von {len(gelesen)} bestanden"
        for name, ok in gelesen:
            e = E.get(suite, {}).get(name) or (einordnen_gang(name) if suite == "gang" else None) or einordnen_a13(suite, name) or einordnen_a12(suite, name) or einordnen_a11(suite, name)
            if e is None:
                fehlt_einordnung.append(f"{suite}: {name}")
                continue
            faelle.append({"suite": suite, "test": name, "ok": ok, "art": e[0], "regel": e[1], "fehlerart": e[2]})
        namen = {n for n, _ in gelesen}
        for n in E.get(suite, {}):
            if n not in namen:
                fehlt_protokoll.append(f"{suite}: {n}")
    zaehl = lambda xs: dict(sorted(((k, xs.count(k)) for k in set(xs)), key=lambda kv: (-kv[1], kv[0])))   # Auftrag 12: bei gleicher Zahl nach Name – sonst
    #                                                                                               wechselt die Reihenfolge von Lauf zu Lauf (Mengen sind ungeordnet)
    fehler_tests = [f for f in faelle if f["art"] == F]
    regeln = sorted({f["regel"] for f in faelle})
    fehlerarten = sorted({f["fehlerart"] for f in fehler_tests})
    mehrfach_regel = {r: [f"{f['suite']}: {f['test']}" for f in faelle if f["regel"] == r] for r in regeln}
    mehrfach_regel = {r: v for r, v in mehrfach_regel.items() if len(v) > 1}
    mehrfach_art = {}
    for a in fehlerarten:
        regeln_a = sorted({f["regel"] for f in faelle if f["fehlerart"] == a and f["art"] == F})
        suiten_a = sorted({f["suite"] for f in faelle if f["fehlerart"] == a and f["art"] == F})
        if len(regeln_a) > 1:
            mehrfach_art[a] = {"regeln": regeln_a, "suiten": suiten_a}
    bis_a10 = [f for f in faelle if f["suite"] in ("05", "09", "stile", "automatik")] + [f for f in faelle if f["suite"] == "pw" and not f["test"].startswith("A12 ")]
    je_suite_jetzt = {k: sum(1 for f in faelle if f["suite"] == k) for k in SUITEN}
    vergleich = {k: {"auftrag_11": A11_ZAEHLUNG.get(k, 0), "jetzt": je_suite_jetzt[k], "neu": je_suite_jetzt[k] - A11_ZAEHLUNG.get(k, 0)} for k in SUITEN}
    namen_alle = [f["test"] for f in faelle]
    gleichnamig = sorted({n for n in namen_alle if namen_alle.count(n) > 1})
    bereich = lambda r: r.split(":")[0].split(" (")[0].split(" an echter")[0].strip()
    bereiche = {}
    for f in faelle:
        bereiche.setdefault(bereich(f["regel"]), set()).add(f["suite"])
    mehrere_skripte = {b_: sorted(v) for b_, v in sorted(bereiche.items()) if len(v) > 1}
    erg = {
        "suiten": {k: dict(v, stand=suiten_stand.get(k)) for k, v in SUITEN.items()},
        "zaehlung": {
            "testfaelle_gesamt": len(faelle), "bestanden": sum(f["ok"] for f in faelle),
            "je_suite": zaehl([f["suite"] for f in faelle]), "je_art": zaehl([f["art"] for f in faelle]),
            "bis_A10_fuenf_skripte": len(bis_a10),
            "bis_A10_ohne_fehlerfreie_Ausgangsszene": len(bis_a10) - sum(1 for f in bis_a10 if f["test"] == "fehlerfreie Ausgangsszene"),
            "verschiedene_regeln": len(regeln),
            "fehlererkennungs_tests": len(fehler_tests),
            "verschiedene_fehlerarten_die_erkannt_werden": len(fehlerarten),
            "auftrag_11_gesamt": sum(A11_ZAEHLUNG.values()), "neu_seit_auftrag_11": len(faelle) - sum(A11_ZAEHLUNG.values()),
            "vergleiche_mit_festen_werten": sum(1 for f in faelle if f["art"] == U),
        },
        "vergleich_mit_auftrag_11": vergleich, "gleichnamige_testfaelle": gleichnamig, "derselbe_bereich_in_mehreren_skripten": mehrere_skripte,
        "fehlerarten": {a: sorted({f"{f['suite']}: {f['test']}" for f in fehler_tests if f["fehlerart"] == a}) for a in fehlerarten},
        "ueberschneidung_gleiche_regel": mehrfach_regel,
        "ueberschneidung_gleiche_fehlerart_mehrere_regeln": mehrfach_art,
        "nicht_eingeordnet": fehlt_einordnung, "im_protokoll_nicht_gefunden": fehlt_protokoll, "faelle": faelle,
    }
    json.dump(erg, open(os.path.join(B, "testinventar.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    z = erg["zaehlung"]
    md = ["# Testinventar", "", "Erzeugt von `qa/testinventar.py` aus den letzten Testprotokollen. Jede Zahl ist gezaehlt, nicht geschaetzt.", "",
          "## Testskripte", "", "| Kuerzel | Skript | laeuft in | prueft | seit | Stand |", "|---|---|---|---|---|---|"]
    md += [f"| {k} | `{v['skript']}` | {v['laeuft']} | {v['prueft']} | {v['seit']} | {suiten_stand.get(k)} |" for k, v in SUITEN.items()]
    md += ["", "## Zaehlung", "",
           f"- Testfaelle insgesamt (alle Protokolle): **{z['testfaelle_gesamt']}**, davon bestanden {z['bestanden']}",
           f"- Je Skript: " + ", ".join(f"{k} {v}" for k, v in z["je_suite"].items()),
           f"- Je Art: " + ", ".join(f"{k} {v}" for k, v in z["je_art"].items()),
           f"- Bis Auftrag 10 (fuenf Skripte 05, 09, pw, stile, automatik): {z['bis_A10_fuenf_skripte']} Faelle; ohne die fehlerfreie Ausgangsszene von 05, "
           f"die das Protokoll nicht mitzaehlt: {z['bis_A10_ohne_fehlerfreie_Ausgangsszene']} (= 30 + 26 + 49 + 18 + 27 = 150)",
           f"- Davon Vergleiche mit festen Werten (Fingerabdruecke, alte Gaenge, alter Regelstand; Art 'unveraendert'): {z['vergleiche_mit_festen_werten']}. "
           "Das BERECHNEN oder SCHREIBEN von Fingerabdruecken ist kein Testfall und wird nirgends mitgezaehlt.",
           f"- Stand Ende Auftrag 11: {z['auftrag_11_gesamt']} Faelle; seither neu: {z['neu_seit_auftrag_11']}",
           f"- Verschiedene gepruefte Regeln/Mechanismen: **{z['verschiedene_regeln']}**",
           f"- Tests, in denen ein Werkzeug einen eingebauten Fehler finden muss: {z['fehlererkennungs_tests']}",
           f"- Verschiedene Fehlerarten, deren Erkennung getestet ist: **{z['verschiedene_fehlerarten_die_erkannt_werden']}**", "",
           "## Verschiedene Fehlerarten (Erkennung getestet)", "", "| Fehlerart | Tests |", "|---|---|"]
    md += [f"| {a} | {len(v)}: " + "; ".join(v) + " |" for a, v in erg["fehlerarten"].items()]
    md += ["", "## Ueberschneidungen", "", "### Dieselbe Regel mehrfach geprueft (Grenzwerte, Varianten, Wiederholung je Stil)", "",
           "| Regel | Faelle |", "|---|---|"] + [f"| {r} | {len(v)}: " + "; ".join(v) + " |" for r, v in mehrfach_regel.items()]
    md += ["", "### Dieselbe Fehlerart von mehreren Regeln oder Werkzeugen erkannt (gewollte Doppelung auf verschiedenen Stufen)", "",
           "| Fehlerart | Regeln | Skripte |", "|---|---|---|"] + [f"| {a} | {'; '.join(v['regeln'])} | {', '.join(v['suiten'])} |" for a, v in mehrfach_art.items()]
    md += ["", "## Vergleich mit der Zaehlung von Auftrag 11", "", "| Skript | Auftrag 11 | jetzt | neu |", "|---|---|---|---|"]
    md += [f"| {k} | {v['auftrag_11']} | {v['jetzt']} | {v['neu']:+d} |" for k, v in vergleich.items()]
    md += [f"| **Summe** | **{z['auftrag_11_gesamt']}** | **{z['testfaelle_gesamt']}** | **{z['neu_seit_auftrag_11']:+d}** |",
           "", "## Derselbe Bereich in mehreren Skripten geprueft", "",
           "Gewollt auf verschiedenen Stufen (z. B. die Kopfumriss-Regel an kuenstlichen Zahlen, an echten Figuren und in der Selbstkorrektur) – die Faelle "
           "zaehlen einzeln, pruefen aber teilweise dasselbe.", "", "| Bereich | Skripte |", "|---|---|"]
    md += [f"| {b_} | {', '.join(v)} |" for b_, v in mehrere_skripte.items()] or ["| – | – |"]
    md += ["", "## Gleichnamige Testfaelle", ""] + ([f"- {n}" for n in gleichnamig] or ["- keine (jeder Testfall hat einen eigenen Namen)"])
    if fehlt_einordnung or fehlt_protokoll:
        md += ["", "## Unstimmigkeiten", ""] + [f"- nicht eingeordnet: {x}" for x in fehlt_einordnung] + [f"- eingeordnet, aber nicht im Protokoll: {x}" for x in fehlt_protokoll]
    open(os.path.join(B, "testinventar.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")
    print(f"TESTINVENTAR {z['testfaelle_gesamt']} Faelle, {z['verschiedene_regeln']} Regeln, {z['verschiedene_fehlerarten_die_erkannt_werden']} Fehlerarten; "
          f"nicht eingeordnet {len(fehlt_einordnung)}, nicht gefunden {len(fehlt_protokoll)}")
    for x in fehlt_einordnung + fehlt_protokoll:
        print("  ?", x)
    return 1 if fehlt_einordnung else 0


if __name__ == "__main__":
    sys.exit(main())
