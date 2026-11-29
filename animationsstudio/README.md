# Animationsstudio

Ein dauerhaftes, wiederverwendbares Produktionssystem für animierte Hochkant-Videos (YouTube Shorts, TikTok, Instagram) in **Blender 5.2 LTS**, gesteuert mit Python.

Erster Stil: **Folklore-Horror im Papierpuppen-Look**, vermessen an drei Referenzvideos.

> **Stand 29.11.2026: Fundament und erster Kurzfilm.** Analyse, Style-Bible, Architektur, Bibliotheken und Qualitätssicherung stehen und sind ausgeführt. Der erste Film ist fertig und besteht die Endabnahme gegen die Referenzen (0 Fehler, 1 Hinweis): 30 Sekunden mit drei beweglichen Monstern, kostenloser Stimme, Ton und Untertiteln. Seit Auftrag 11 läuft die Kette GESCHICHTE → VIDEO bis zum fertigen MP4. Getestet ist sie mit einer 13,7-s-Testgeschichte (gerendert) und seit Auftrag 12 mit drei weiteren (ohne Renderlauf) – dabei haben sich deutliche Fehler der Kette gezeigt, die dokumentiert, aber nicht behoben sind. Seit Master-Auftrag 13 gibt es einen Gesamtplan für das Studio und das Fundament dazu (`studio/kern`: ein Datenmodell, ein Register aller Entscheidungen, einheitliche Befunde, eine Steuerung mit Toren) – siehe [docs/15](docs/15_MASTERPLAN_ANIMATIONSSTUDIO.md). Ein ganzer Film (über 15 s) ist gesperrt, bis der Nutzer ihn freigibt – siehe [docs/13](docs/13_PRODUKTIONSINTEGRATION_UND_AUTOMATISIERUNG.md) und [docs/14](docs/14_QUALITAETSPRUEFUNG_UND_MEHRFACHTEST.md).

## Von der Geschichte zum Film (Master-Auftrag 14)

Eine Textdatei genügt: `projekte/<name>/geschichte.txt` schreiben, dann

```bash
python skripte/30_film.py projekte/<name> --bis 14        # verstehen, planen, bauen, vermessen, Ton – ohne zu rendern
python skripte/30_film.py projekte/<name> --freigabe      # alle 21 Schritte bis zur fertigen MP4
```

Die Kette versteht, wer was wohin tut (Grammatikmodell), stellt die Figuren in einer Stellprobe, plant Bewegung, Kamera, Umgebung und Ton,
baut und vermisst die Szenen in Blender, mischt den Ton, rendert, prüft den fertigen Film und schreibt Bericht und Produktionsmaterial.
Anleitung: [docs/16_START_UND_PRODUKTIONSANLEITUNG.md](docs/16_START_UND_PRODUKTIONSANLEITUNG.md) ·
Abschlussdokumentation: [docs/16_ABSCHLUSSDOKUMENTATION.md](docs/16_ABSCHLUSSDOKUMENTATION.md)

**Referenzfilm „Heimweg“:** [▶ projekte/film_heimweg/ausgabe/film/film_heimweg_film.mp4](projekte/film_heimweg/ausgabe/film/film_heimweg_film.mp4) ·
[Produktionsbericht](projekte/film_heimweg/ausgabe/film/produktionsbericht.md) ·
[Produktionsmaterial](projekte/film_heimweg/ausgabe/film/produktionsmaterial/) – technisch geprüft, **von keinem Menschen angesehen oder angehört**.

Die ältere Kette `skripte/13_geschichte_zu_video.py` und die Zwischenstufe `skripte/20_steuerung.py` bleiben nur als Vergleichsstände für die Tests erhalten.

## Erster Film: „Drei Wesen“ (30 s)

**[▶ projekte/drei_wesen/video.mp4](projekte/drei_wesen/video.mp4)** · [so ist er gebaut](projekte/drei_wesen/LIES_MICH.md) · [Endabnahme](qa/berichte/drei_wesen_endabnahme.md)

![Einstellungen](projekte/drei_wesen/einstellungen.jpg)

*Bilder aus allen Einstellungen: Dorfstraße – Mittagsfrau – Krampus – Nachtkrapp – Kinderzimmer mit dem Raben am Fenster.*

![Stilprobe](docs/bilder/B02_stilprobe_totale_und_nah.jpg)

*Stilprobe: aus den Bibliotheken gebaut und in Blender gerendert (links Totale, rechts nach dem Kamerasprung). Ein Funktionsnachweis, noch kein fertiges Bild.*

![Monster](docs/bilder/B05_monster_uebersicht.jpg)

*Die ersten drei Monster: Mittagsfrau, Krampus und Nachtkrapp – links mit der Hauptfigur als Maßstab, rechts in der Großaufnahme. Alle drei haben ein Skelett, eine eigene Gangart, Gesten und einen beweglichen Blick.*

## Dokumentation

| Datei | Inhalt |
|---|---|
| [docs/01_referenzanalyse.md](docs/01_referenzanalyse.md) | Analyse der drei Referenzen in 17 Punkten, gemessen und geschätzt getrennt |
| [docs/02_style_bible.md](docs/02_style_bible.md) | die verbindliche visuelle Identität |
| [docs/03_blender_architektur.md](docs/03_blender_architektur.md) | Bühne, zehn Bibliotheken, Ordner, Namen, Ablauf, Renderzeiten |
| [docs/04_qualitaetssicherung.md](docs/04_qualitaetssicherung.md) | Prüfungen für alle Fehlerklassen, Berichte je Stufe |
| [docs/05_programme_und_erweiterungen.md](docs/05_programme_und_erweiterungen.md) | was installiert sein muss, manuelle Schritte |
| [docs/06_implementierungsplan.md](docs/06_implementierungsplan.md) | Stufenplan und offene Entscheidungen |
| [docs/07_lueckenanalyse.md](docs/07_lueckenanalyse.md) | warum das bisherige Ergebnis nicht gereicht hat – und die Gegenprobe mit dem ersten Film |
| [docs/08_arbeitsbericht.md](docs/08_arbeitsbericht.md) | **Arbeitsbericht zur Prüfung:** alle Aufträge, was umgesetzt ist und was nicht, eigene Entscheidungen, Fehler, Messergebnisse |
| [docs/09_QUALITAETSPRUEFUNG_UND_VERBESSERUNGEN_ZUSAMMENFASSUNG.md](docs/09_QUALITAETSPRUEFUNG_UND_VERBESSERUNGEN_ZUSAMMENFASSUNG.md) | **Auftrag 09:** unabhängige Qualitätsprüfung von Video und System, Fehlerliste mit Zeitstempeln, Fassung v2, neue Prüfwerkzeuge, Roadmap, Bewertung |
| [docs/10_GESAMTZUSAMMENFASSUNG.md](docs/10_GESAMTZUSAMMENFASSUNG.md) | **Alles in einer Datei:** alle Aufträge seit dem ersten Upload, was entstanden ist, Prüfergebnisse, Fehler, offene Entscheidungen, Roadmap, Bewertung |
| [docs/stile/](docs/stile/LIES_MICH.md) | eigenständige Style-Bibles je Referenz: STYLE_001 TekeTeke, STYLE_002 Pocong, STYLE_003 Hachishakusama |
| [docs/11_ENTWICKLUNGSBERICHT.md](docs/11_ENTWICKLUNGSBERICHT.md) | **Auftrag 10:** Animation, lebendige Umgebungen, Automatisierung Geschichte → Storyboard, kalibrierte Prüfungen, Stilbibliothek – Änderungen, Tests, offene Probleme, Vorschläge zur Freigabe |
| [docs/12_GESAMTZUSAMMENFASSUNG.md](docs/12_GESAMTZUSAMMENFASSUNG.md) | Gesamtzusammenfassung bis einschließlich Auftrag 10 |
| [docs/13_PRODUKTIONSINTEGRATION_UND_AUTOMATISIERUNG.md](docs/13_PRODUKTIONSINTEGRATION_UND_AUTOMATISIERUNG.md) | **Auftrag 11:** neuer Gang mit Anlauf und Schlussschritt, Krampus-Stampfen, Kette Geschichte → Video (Testsequenz), Selbstkorrektur ohne Pendeln, sichtbare Umgebungen, Testinventar, Hörprüfung |
| [docs/13_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md](docs/13_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md) | Gesamtzusammenfassung bis einschließlich Auftrag 11, zur Kontrolle durch eine andere KI |
| [docs/14_QUALITAETSPRUEFUNG_UND_MEHRFACHTEST.md](docs/14_QUALITAETSPRUEFUNG_UND_MEHRFACHTEST.md) | **Auftrag 12:** Prüflücken geschlossen (Kopfbedeckungen, Kontakt-Ton, Zoom-Fehlalarm der Kameramessung), drei Testgeschichten durch die Kette, Umgebungsproben (Nebel, Scheinwerfer), Fehlerbilanz und Testzählung bereinigt |
| [docs/14_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md](docs/14_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md) | Gesamtzusammenfassung von Auftrag 12, zur Kontrolle durch eine andere KI |
| [docs/15_MASTERPLAN_ANIMATIONSSTUDIO.md](docs/15_MASTERPLAN_ANIMATIONSSTUDIO.md) | **Master-Auftrag 13:** Ziel, Leitlinien, Zielarchitektur (neun Systeme und ein Fundament), die Pipeline mit 20 Schritten und Toren, die verbindliche Qualitätsmatrix, Testszenarien |
| [docs/15_BESTANDSAUFNAHME_UND_ARCHITEKTUR.md](docs/15_BESTANDSAUFNAHME_UND_ARCHITEKTUR.md) | Was es wirklich gibt: jedes Modul mit Zustand, Lücken, Qualitätsproblemen und Kategorie; wo Entscheidungen verloren gehen; Datenmodell `film/2`; technische Risiken |
| [docs/15_ENTWICKLUNGSFAHRPLAN.md](docs/15_ENTWICKLUNGSFAHRPLAN.md) | Zehn Arbeitspakete mit Abhängigkeiten, Abnahmekriterien und Aufwandsschätzung |
| [docs/15_UMSETZUNGSBERICHT.md](docs/15_UMSETZUNGSBERICHT.md) | Arbeitspaket 1 (Fundament): was gebaut wurde, Ergebnisse an fünf Geschichten, Tests, Nachweise der Produktionssperren |
| [docs/15_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md](docs/15_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md) | Gesamtzusammenfassung des Master-Auftrags 13, zur Kontrolle durch eine andere KI |
| [docs/16_ABSCHLUSSDOKUMENTATION.md](docs/16_ABSCHLUSSDOKUMENTATION.md) | **Master-Auftrag 14:** die Produktionskette mit 21 Schritten, Textverständnis, Stellprobe, neue Bewegungen, Kamera, Umgebung, Ton, Selbstkorrektur; der Film „Heimweg“ mit Abnahme; Tests; offene Probleme; was das Studio kann und was nicht |
| [docs/16_START_UND_PRODUKTIONSANLEITUNG.md](docs/16_START_UND_PRODUKTIONSANLEITUNG.md) | Einrichten, ein neues Video aus einer eigenen Geschichte produzieren, wie man Geschichten schreibt, die das Studio versteht, Bericht lesen, Fehlerbehebung |
| [docs/hoerpruefung/HOERPROTOKOLL.md](docs/hoerpruefung/HOERPROTOKOLL.md) | Hörpaket (MP3) und Protokoll zum Ausfüllen durch einen Menschen |

## Schnellstart

```bash
bash werkzeuge/blender_installieren.sh                                   # einmal je Rechner oder Cloud-Sitzung
B=/opt/blender/blender                                                   # auf dem eigenen PC: Pfad zu blender

$B -b --factory-startup -P skripte/00_umgebung_pruefen.py                # Rechner prüfen, Renderzeiten messen
$B -b --factory-startup -P skripte/01_bibliothek_bauen.py                # Bibliotheken neu aufbauen
$B -b --factory-startup -P skripte/02_figurenblatt.py                    # Figurenblatt rendern
$B -b --factory-startup -P skripte/03_stilprobe.py                       # Testszene bauen, prüfen, rendern
$B -b --factory-startup -P skripte/05_pruefung_selbsttest.py             # prüft die Prüfung (30 eingebaute Fehler)
$B -b projekte/_stilprobe/stilprobe.blend -P skripte/04_szene_pruefen.py -- --stufe Animation
$B -b --factory-startup -P skripte/06_kleiderschrank.py                  # alle Outfits der Hauptfigur
$B -b --factory-startup -P skripte/07_monsterblatt.py                    # Monster in Szene: Ganzkörper und Großaufnahme

# ---- ein Film (Beispiel: projekte/drei_wesen)
python werkzeuge/stimme_piper.py projekte/drei_wesen/sprechtext.json     # kostenlose Stimme sprechen lassen, Wortzeiten messen
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --standbilder # Szenen bauen, prüfen, je Einstellung ein Kontrollbild
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --render sendung   # alle Bilder rendern (fortsetzbar)
python werkzeuge/tonmischung.py projekte/drei_wesen                      # Stimme + Musikbett + Atmo + Effekte
python werkzeuge/zusammenbau.py projekte/drei_wesen                      # Bilder + Abblenden + Untertitel + Ton -> video.mp4

python qa/videometrik.py  VIDEO.mp4 --out qa/berichte --tag name         # fertiges Video vermessen
python qa/audiometrik.py  VIDEO.mp4 --out qa/berichte --tag name
python qa/stilvergleich.py qa/berichte/name                              # Endabnahme gegen die Referenzen (Kurzfilm: --soll-dauer 29.5 30.5)
```

Auftrag 11 – Geschichte → Video und Tests:

```bash
$B -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_kette --stil STYLE_002 --qualitaet sendung   # ganze Kette, Sperre 15 s
$B -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_kette_deutlich --stil STYLE_002 --qualitaet sendung --lebendig deutlich
$B -b --factory-startup -P skripte/14_gang_pruefen.py [-- --bilder]       # alte Gänge unverändert, neue ohne Springen/Schweben/Eintauchen
python qa/alle_tests.py                                                   # alle Testskripte, Protokoll qa/berichte/alle_tests.md
python qa/testinventar.py                                                 # welche Tests es gibt, Überschneidungen, Fehlerarten
python werkzeuge/hoerpruefung.py                                          # Hörpaket und Hörprotokoll (docs/hoerpruefung)
```

Auftrag 12 – Prüfung absichern (kein Film; die Prüfregeln a12 und die Kameramessung a12 sind seither Standard, die alten Stände bleiben aufrufbar):

```bash
$B -b --factory-startup -P skripte/17_kopfumriss_pruefen.py -- --bilder   # Bildrandregel für Mütze, Bommel, Hut, Haare, Hörner an echten Figuren
python qa/regelvergleich.py NAME VERMESSUNG UNTERTITEL.ass TONORDNER     # dieselbe Vermessung mit den Regeln a11 und a12 (videoanalyse.py --regelstand)
$B -b --factory-startup -P skripte/18_kameraproben.py -- --ziel qa/kameraproben   # Clips mit genau bekannter Kamerabewegung
python qa/kameramessung_selbsttest.py                                     # Kameramessung (videometrik.py --verfahren a12|a11) an diesen Clips
python qa/kamera_abgleich.py VERMESSUNG NAME_metrik.json                  # gemessene gegen gebaute Kamera
python qa/figurenabstand.py VERMESSUNG                                    # stehen Figuren ineinander oder berühren sie sich?
$B -b --factory-startup -P skripte/19_kette_probeclip.py -- PROJEKT --von 7 --bis 11 --aus CLIP.mp4   # kurzer Probeclip (höchstens 8 s)
python qa/a10_demo_wiederholen.py                                         # der alte Weg (skripte/12) liefert die Demo aus Auftrag 10 unverändert
python qa/reproduzierbarkeit.py vergleichen lauf1 lauf2                   # zwei Läufe von alle_tests.py --name ... vergleichen
```

Master-Auftrag 13 – Fundament des Produktionssystems (**Entwicklungsbereich, kein Produktionsstandard**; die alte Kette `skripte/13` bleibt der Weg zum Video):

```bash
python skripte/20_steuerung.py projekte/test_a_rennen                     # neue Steuerung: Schritte 1–12 und 20 der Pipeline, ohne Rendern;
                                                                          # Modell, Protokoll und Bericht in PROJEKT/ausgabe/kern/
python qa/kern_selbsttest.py                                              # Fundament studio/kern: Modell, Entscheidungsregister, Adapter, Tore (ohne Blender)
python qa/kern_lauf_test.py                                               # neue Steuerung mit echtem Bau in Blender, Vergleich mit der alten Kette
python qa/qualitaetsmatrix_pruefen.py                                     # Qualitätsmatrix (qa/qualitaetsmatrix.json) gegen das Testinventar
```

Die neue Steuerung baut mit der unveränderten Regie dasselbe wie die alte Kette, misst aber jede Übergabe zwischen den Modulen, führt ein Register
aller Entscheidungen mit ihrer Herkunft (aus dem Text, Annahme, Stil …) und berechnet das Urteil aus den Befunden. Sie rendert nicht.

Die Werkzeuge außerhalb von Blender brauchen Python 3 mit `numpy`, `scipy`, `opencv-python-headless`, für die Stimme zusätzlich `piper-tts` und `faster-whisper` (siehe `docs/05_programme_und_erweiterungen.md`).

## Was vorhanden ist

| Bereich | Stand |
|---|---|
| Paket `studio/` | 18 Module: Bühne, Papier-Material mit Szenenlicht, Figur mit Skelett, 7 Gesichtsausdrücken und 5 Outfits, 3 bewegliche Monster, 18 Bewegungen, 5 Schauplätze mit Eigenbewegung, Kamera-Rig, Licht, Kulissen, Bibliothek, Render, Prüfung |
| Bibliotheken `bibliothek/` | Materialien, Hauptfigur mit Kleiderschrank, 3 Monster mit Skelett, 18 Bewegungen, 2 Gegenstände, 4 Kulissenteile, 2 Lampen, 6 Lichtstimmungen, 10 Kamerapresets – Fahrzeuge noch leer |
| Werkzeuge `werkzeuge/` | kostenlose Erzählstimme mit Wortzeiten (Piper, CC0-Stimme; austauschbar ohne neues Rendern), Tonmischung nach Referenzwerten, Zusammenbau mit Untertiteln und Abblenden |
| Qualitätssicherung `qa/` | Szenenprüfung (11 Prüfungen, darunter Augenregel der Monster und „kein Gesicht unter der Schrift“), Selbsttest 30 von 30, Prüfung der gerenderten Bilder, Verständlichkeit der Stimme, Endabnahme gegen Referenzbereiche – auch für Kurzfilme |
| Belege | [Kleiderschrank](docs/bilder/B04_kleiderschrank.png), [Monster](docs/bilder/B05_monster_uebersicht.jpg), [Figurenblatt](docs/bilder/B01_figurenblatt.png), [Bewegungstest](projekte/_stilprobe/bewegungstest.mp4), [Bildstreifen](docs/bilder/B03_bewegungstest_bildstreifen.jpg), [Farbskript](docs/bilder/A01_farbskript_referenzen_vs_bisher.png) |

## Verhältnis zum `/horror`-Befehl

Der vorhandene Befehl `/horror` (2D-System unter `.claude/skills/horror/`) bleibt unverändert benutzbar. Dieses Studio ist sein geplanter Nachfolger und übernimmt ab Stufe 7. Zwei Dinge teilen sich beide Systeme schon: die Schriften und den Klangerzeuger für Musikbett und Effekte (`sfx.py`).

## Hinweis zu den Referenzen

Standbilder aus den Referenzvideos liegen bewusst nicht in diesem öffentlichen Repository. Hier stehen nur Messwerte und eigene Bilder.
