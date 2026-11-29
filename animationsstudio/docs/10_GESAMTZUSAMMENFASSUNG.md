# 10 · Gesamtzusammenfassung – alles, was in diesem Projekt entstanden ist

Stand: 29.11.2026 · Repository `alikadhim0209-bot/warum-du-so-denkst-videos` (öffentlich), Branch `ccr-228fa3e2-1dl3xu`, Ordner `animationsstudio/`
Verfasser: Claude (KI-Assistent) in einer Claude-Code-Sitzung in der Cloud

**Wofür diese Datei ist.** Sie fasst die ganze Arbeit seit dem ersten Upload der Referenzvideos (28.11.2026, 17:18 Uhr) in einer Datei zusammen: alle Aufträge, was daraus entstanden ist, alle Prüfergebnisse, Fehler, offene Punkte und die Bewertung. Sie ist ohne andere Dokumente verständlich. Einzelheiten stehen in:

- `docs/08_arbeitsbericht.md` – alles bis zum ersten fertigen Film
- `docs/09_QUALITAETSPRUEFUNG_UND_VERBESSERUNGEN_ZUSAMMENFASSUNG.md` – die unabhängige Qualitätsprüfung

**Nicht Teil dieser Zusammenfassung:** Das Repository enthält ältere, eigenständige Projekte (z. B. „Ali.Clips – Die giftige Frau“, One-Piece-Vorschaubilder, Semmelweis-Clips vom 27.11.). Sie sind nicht in dieser Sitzung entstanden und werden hier nicht bewertet.

**Kennzeichnung und Grenzen**

- **(g)** gemessen mit einem Skript aus dem Repository · **(s)** gesehen am Einzelbild · **(Schätzung)** ausdrücklich markiert.
- **Ich kann Ton nicht hören.** Alle Tonaussagen sind Messungen.
- Videos sehe ich nur als Einzelbilder.
- Arbeitsumgebung: Linux-Container, 4 CPU-Kerne, **keine Grafikkarte**, Blender 5.2.5 LTS im Hintergrundmodus.

---

## 1. Auf einen Blick

1. **Ziel des Nutzers:** ein dauerhaftes, modulares, möglichst automatisches Animationsstudio für Horror-Shorts im Stil von drei Referenzvideos (Pocong, Hachishakusama, Teke Teke) – „Geschichte eingeben → fertiges Video erhalten“.
2. **Erste Stufe (28.11.):**
   - 2D-System mit dem Befehl `/horror` (SVG-Szenen, Stimme von ElevenLabs, berechnete Effekte)
   - zwei Mittagsfrau-Videos, das lange ohne Stimme, weil das ElevenLabs-Guthaben aufgebraucht war
   - Der Nutzer war nicht zufrieden.
3. **Zweite Stufe – Animationsstudio in Blender (seit 28.11., 22:58):**
   - Referenzanalyse in 17 Punkten, Style-Bible, Architektur mit 10 Bibliotheken
   - Python-Paket `studio/` mit 18 Modulen, Qualitätsprüfung für 11 Fehlerklassen
   - Hauptfigur mit 5 Outfits; drei Monster (Mittagsfrau, Krampus, Nachtkrapp) mit ausgearbeiteten Gesichtern, riesigen Augen mit kleiner Pupille, Skelett und eigenen Bewegungen
4. **Film „Drei Wesen“:** 30 s, 1080 × 1920, 30 Bilder/s, kostenlose Erzählstimme (Piper „Thorsten“, CC0), Ton, Untertitel.
   - Endfassung v1: Endabnahme bestanden mit 1 Hinweis.
5. **Auftrag 09 – unabhängige Prüfung:**
   - v1 hatte sichtbare Fehler, die die Prüfung übersehen hatte: rutschende Füße und Hufe, Geräusche ohne Bodenkontakt, angeschnittene Silhouetten, ruckende Köpfe, ein abgeschnittener Windstoß.
   - **Fassung v2** behebt sie: Endabnahme **bestanden ohne Hinweis**, Bildanalyse 0 statt 14 Fehler (g).
   - Neu sind drei Prüfwerkzeuge mit 24 Testfällen und drei getrennte Style-Bibles.
6. **Gesamtbewertung: 5,8 von 10** (eigene Einschätzung, Abschnitt 13). Die technische Basis und die Messbarkeit sind gut. Schwach sind Automatisierung (7 von 21 Schritten), Animation und der Ton, den bisher kein Mensch gehört hat.
7. **Freigaben nötig:** neue Gangart als Standard, Augenringe des Krampus, Zeiten in Sekunden, Knöchelgelenk, Drehbuch als Datei. Dazu vier ältere Grundsatzfragen (Abschnitt 11).

---

## 2. Grundsatzentscheidung: Papierfiguren auf einer 3D-Bühne

Der große Auftrag spricht von einem „3D-Animationsstudio“. Die Messung der Referenzen zeigte aber: Sie sind **keine 3D-Animationen**, sondern flache Papierpuppen im Cutout-Stil. Kennzeichen sind starre Teile, die um Gelenke drehen, flache Farben und keine Schattierung (`docs/01`, Abschnitt 2).

Zwei Eigenschaften sind trotzdem räumlich:

- Ferne Ebenen bewegen sich bei Schwenks nur 57–81 % so weit wie die Spielebene (g).
- Die Kamera springt innerhalb einer Szene, statt zu schneiden (g).

Deshalb habe ich **flache Papierformen auf einer echten 3D-Bühne** gebaut, mit echter Kamera, echtem Licht und Tiefenstaffelung. Die Frage „Papierfiguren oder plastische 3D-Figuren?“ habe ich gestellt. Sie ist **unbeantwortet**; gearbeitet wurde mit meiner Empfehlung.

---

## 3. Alle Aufträge und Ergebnisse

| # | Datum, Zeit | Auftrag (Zitat oder sinngemäß) | Ergebnis | Commit |
|---|---|---|---|---|
| 1 | 28.11. 17:18 | Drei Referenzvideos: „Stil studieren, 1:1 umsetzen … mach mir ein Slash, dass ich das jedes Mal nutzen kann“ | Analyse, Stil-Bibel, Befehl `/horror` (2D: SVG → Bilder → MP4) | `38bce20` |
| 2 | 17:57 | „Gesichter und Körper der Monster sind wichtig … 10-Sekunden-Video“ | Mittagsfrau-Demo, 10 s | `38bce20` |
| 3 | 19:52–19:53 | „Ist diese Stimme kostenlos?“ – „Nimm Vincent Crowe.“ | Standardstimme von ElevenLabs (kostenpflichtig) | `3af8da1` |
| 4 | 21:55 | „Video erstmal ohne Ton … Sounds und Effekte immer dabei“ | Mittagsfrau in voller Länge ohne Sprecher; Sounddesign ist Pflicht im Befehl | `fc205b7` |
| 5 | 22:58 | **Großer Auftrag** „Aufbau eines professionellen 3D-Animationsstudios“: Analyse aller sechs Videos in 17 Punkten, gemeinsame Style-Bible, Blender-Architektur mit 10 Bibliotheken, 9:16/1080 × 1920/30 fps, QA für 11 Fehlerklassen, **noch kein Video** | Fundament (Abschnitt 4) – Analyse nur für **3 von 6** Videos, weil nur drei vorlagen | `747d147`, `f5e0e56` |
| 6 | 29.11. | „Gib dem Charakter andere Klamotten und zeig mir die Monster“ | 5 Outfits, 3 Monster, Bildtafeln | `962ad1a` |
| 7 | 29.11. | „Mehr Gesichtszüge: Augenringe, Falten“ | Augenringe, Tränensäcke, Falten, eigene Merkmale je Monster; Regel in der Style-Bible | `962ad1a` |
| 8 | 29.11. | „Augen immer so offen, Pupille klein, riesige Augen … wie bei der blonden Frau“ | Augenregel für alle Monster, geprüft in jeder Szene | `3dfccbb` |
| 9 | 29.11. | „Mach die beweglich und daraus ein Video mit kostenloser Stimme, so 30 Sekunden“ | Skelette, Bewegungen, Schauplätze, Stimme (Piper), Tonmischung, Zusammenbau, Film „Drei Wesen“ in drei Fassungen | `806207e` … `c437f43` |
| 10 | 29.11. | „Schreib alles auf, was du gemacht hast“ (für eine prüfende KI) | `docs/08_arbeitsbericht.md` | `7d0c9f7` |
| 11 | 29.11. | **Auftrag 09:** unabhängige Qualitätsprüfung von Video und System | Fehlerliste, Fassung v2, Prüfwerkzeuge, Style-Bibles, Roadmap, Bewertung; `docs/09_…` | `5653e86`, `0250a82`, `c11f986` |
| 12 | 29.11. | „Mach eine zusammenfassende Datei für alles“ | diese Datei | Commit dieser Datei |

---

## 4. Was heute existiert

### 4.1 Aufbau des Studios (`animationsstudio/`)

| Ordner | Inhalt |
|---|---|
| `studio/` | Python-Paket für Blender, 18 Module: Konfiguration (`konfig`), Stil (`stil`, Profil `stile/folklore_horror.json`), Szene, Material, Formen, Figur, Monster, Bewegung, Monsterbewegung, Kamera, Licht, Kulisse, Schauplatz, Leben (Eigenbewegung), Render, Bibliothek, Namen, Prüfung |
| `skripte/` | 9 Stufen-Skripte: `00_umgebung_pruefen` … `07_monsterblatt`, neu `08_bildrate_test` |
| `bibliothek/` | 10 Bibliotheken als .blend + JSON, Manifest mit Fingerabdrücken |
| `werkzeuge/` | `stimme_piper.py` (Stimme mit Wortzeiten), `tonmischung.py` (Musik, Atmo, Effekte, Endlautheit), `zusammenbau.py` (Untertitel, Abblenden, Namenstafeln, MP4) |
| `qa/` | Messung und Prüfung: `videometrik`, `audiometrik`, `stilvergleich` (Endabnahme), `verstaendlichkeit`, `bildfolge_pruefen`; neu: `szene_vermessen`, `videoanalyse`, `tonsync`, `gesichtsdetails`, `selbsttest_pruefwerkzeuge` |
| `projekte/` | `_stilprobe` (Testszene) und `drei_wesen` (der Film) |
| `docs/` | 01 Referenzanalyse · 02 gemeinsame Style-Bible · 03 Architektur · 04 Qualitätssicherung · 05 Programme · 06 Implementierungsplan · 07 Lückenanalyse · 08 Arbeitsbericht · 09 Qualitätsprüfung · 10 diese Datei · `stile/` drei eigenständige Style-Bibles |

Namenssystem mit Präfixen: `CH_` Figurteil, `RG_` Skelett, `AN_` Bewegung, `MA_` Material, `PR_` Objekt, `EN_` Umgebung … Jede Szenenprüfung kontrolliert es.

### 4.2 Die 10 Bibliotheken

| # | Bibliothek | Inhalt | Stand |
|---|---|---|---|
| 1 | Charaktere | Hauptfigur mit 5 Outfits; 3 Monster mit Skelett | Grundstein |
| 2 | Gesichtsanimation | 7 Ausdrücke aus 19 Gesichtselementen (kein Lippen-Sync – den hat der Stil nicht, gemessen) | Grundstein |
| 3 | Bewegungen | **21:** 6 der Hauptfigur (u. a. neu `AN_Gehen_Bodenkontakt`), 15 der Monster; dazu das Krampus-Stampfen mit festem Huf, das passend zur Strecke gebaut wird | Grundstein |
| 4 | Objekte | Laterne, Zaun | Anfang |
| 5 | Fahrzeuge | leer | geplant |
| 6 | Umgebungen | Haus, Baum, Gras; im Code 5 Schauplätze | Grundstein |
| 7 | Materialien | 67 Materialien, 2 Knotengruppen | Grundstein |
| 8 | Kamerapresets | 10, aus Messwerten der Referenzen | Grundstein |
| 9 | Beleuchtung | 6 Lichtstimmungen, 2 Lampen | Grundstein |
| 10 | Sound | Mischwerkzeug, 16 Effektarten, 5 Atmos – alles berechnet, nichts aufgenommen | Anfang |

### 4.3 Figuren und Monster

- **Hauptfigur:** Kind mit flachem Papierpuppen-Körper, Maße aus den Referenzen (Kopf 0,41 der Körperhöhe usw., g).
  - Outfits: `rotkapuze` (Standard), `regen`, `ringel`, `kappe`, `klassik`. Körper und Gesicht bleiben gleich, je Outfit ein Fingerabdruck.
  - Bild: `docs/bilder/B04_kleiderschrank.png`.
- **Monster:**

  | Monster | Fingerabdruck | Erkennungszeichen | Skelett |
  |---|---|---|---|
  | Mittagsfrau | `c895b601190dc040` | Ährenkranz, Sichel, langes Haar, Hautrisse; gleitet (gewollt) | 7 Knochen |
  | Krampus | `99de10a87e141bac` | Hörner, Rute, Glocken, Zunge, Narbe, Warzen | 10 Knochen |
  | Nachtkrapp | `190a171200484e48` | Schnabel mit Zähnen, Schwingen, rissige Haut um die Augen | 9 Knochen |

  Bilder: `docs/bilder/M_*_ganz.jpg`, `M_*_nah.jpg`, `B05_monster_uebersicht.jpg`.
- **Augenregel** (Wunsch „Augen immer so offen, Pupille klein, riesige Augen“): Augapfel rundum sichtbar, rote Adern, kleine Pupille.
  - Gemessen: Augenradius 0,26 / 0,29 / 0,24 der halben Gesichtsbreite, Pupille 0,24 / 0,19 / 0,17 des Irisradius (Mittagsfrau / Krampus / Nachtkrapp, g).
  - Die Prüfung „Monster“ misst das in jeder Szene nach. Die Monster blinzeln nie.
- **Gesichtszüge:**
  - alle drei: Augenringe, Tränensäcke, Stirn-, Zornes- und Nasolabialfalten
  - je Monster eigene Merkmale
  - Kontrast im Film gemessen (g): Mittagsfrau deutlich (Falten 65, Ringe 27 von 255), Nachtkrapp in der Großaufnahme erkennbar (41 / 14), **Krampus-Augenringe praktisch unsichtbar (4–6)** – Vorschlag in Abschnitt 11.

### 4.4 Schauplätze und Eigenbewegung

Fünf Schauplätze (`studio/schauplatz.py`): Dorfstraße bei Nacht, Kornfeld am Mittag, Winterhof, Gasse, Kinderzimmer. Eigenbewegung (`studio/leben.py`): wogendes Korn und Gras, Schnee, Staub, Nebel, flackerndes Licht.

### 4.5 Stimme, Ton, Zusammenbau

- **Stimme:** Piper `de_DE-thorsten-medium`, frei (CC0), zwei Halbtöne tiefer; Wortzeiten mit faster-whisper gemessen.
  - Die zuerst benutzte `thorsten-high` hat laut Modellkarte ein Grundmodell mit Forschungslizenz. Ich habe die Lizenz zu spät geprüft – mein Fehler – und die Stimme danach ohne neues Rendern getauscht.
- **Tonmischung:** Moll-Fläche mit Spannungskurve, Atmo je Szene, 16 Effektarten aus den Bewegungen des Bauskripts. Effekte weichen unter der Stimme, fast mono, −16,4 LUFS.
  - Auftrag 09: Fehler der Schnittregel behoben. Einzelspuren lassen sich ausgeben, eine Fassung kann in eine eigene Datei gemischt werden.
- **Zusammenbau:**
  - Karaoke-Untertitel nach Referenzmaß (Textmitte bei 80,6 % der Bildhöhe, höchstens 3 Wörter, gesprochenes Wort in der Akzentfarbe)
  - Namenstafeln, Abblenden 4 + 4 Bilder bis 25 % Helligkeit, Schlussblende

---

## 5. Referenzen und Stile

**Vorhanden:** nur **3 von 6** Referenzvideos. Um die anderen drei habe ich gebeten; sie kamen nicht.

| Merkmal (g) | Ref 1 Pocong | Ref 2 Hachishakusama | Ref 3 Teke Teke |
|---|---|---|---|
| Länge | 175,2 s | 177,2 s | 175,4 s |
| Szenen / harte Schnitte | 29 / 9 | 30 / 6 | 36 / 13 |
| Kamerasprünge (Dauer) | 18 (14,5 Bilder) | 7 (35 Bilder) | 14 (13,5 Bilder) |
| Einstellungen | 46 | 36 | 47 |
| mittlere Helligkeit / dunkle Bilder | 65 / 66 % | 94 / 21 % | 85 / 50 % |
| Lautheit / Spitze | −16,6 LUFS / +2,8 dBTP | −17,2 / −0,1 | −15,4 / +1,0 |
| Sprechtempo | 143 Wörter/min | 142 | 143 |

**Style-Bibles**

- **Gemeinsame Style-Bible** `docs/02_style_bible.md`: so im großen Auftrag verlangt („gemeinsame Style-Bible“ aus allen Referenzen). Mangel, festgestellt in Auftrag 09: Einige Tabellen mischen Werte verschiedener Referenzen.
- **Eigenständige Style-Bibles** (Auftrag 09) unter `docs/stile/`, nur aus vorhandenen Messdaten und Übersichtsbögen:
  - `STYLE_001_TekeTeke.md` (Ref 3): schnellster Schnitt, viele statische Einstellungen, kalte Schneenacht, lautester Ton, rote Untertitel
  - `STYLE_002_Pocong.md` (Ref 1): dunkelster Stil, die meisten Kamerasprünge, Schattenspiel-Legende, goldene Untertitel
  - `STYLE_003_Hachishakusama.md` (Ref 2): hellster Stil, Kamera fast immer in Fahrt, wenige langsame Sprünge, viele Stille-Löcher

**Urheberrecht:** Standbilder und Erzähltext der fremden Referenzvideos liegen **nicht** im öffentlichen Repository, nur Messwerte und eigene Bilder.

---

## 6. Der Film „Drei Wesen“

**Text** (56 Wörter, von mir geschrieben, gesprochen in 24,1 s):

> Meine Großmutter hat mir von drei Wesen erzählt. Die Mittagsfrau. Sie wartet mittags im Kornfeld, mit einer Sichel in der Hand. Der Krampus. Er kommt im Dezember, mit Kette und Rute. Und der Nachtkrapp. Er holt Kinder, die nachts noch draußen sind. Ich habe nie daran geglaubt. Bis gestern Nacht etwas an mein Fenster geklopft hat.

**Aufbau:**

| Zeit | Szene |
|---|---|
| 0–3,5 s | Dorfstraße: das Kind geht |
| 3,5–9,1 s | Kornfeld: die Mittagsfrau |
| 9,1–14,1 s | Winterhof: der Krampus stampft heran |
| 14,1–19,0 s | Gasse: der Nachtkrapp hüpft |
| 19,0–30,0 s | Kinderzimmer: der Rabe klopft dreimal ans Fenster, Sprung auf seine Augen |

**Fassungen:**

| Fassung | Ergebnis der Endabnahme | Was geändert wurde |
|---|---|---|
| Fassung 1 | durchgefallen, 5 Fehler | zu viele Sprünge und Einstellungen, Zoom überall, Musik in Sprechpausen zu laut |
| Fassung 2 | durchgefallen, 3 Fehler | Kopfrucke des Raben wirkten in der Großaufnahme wie Schnitte |
| **v1** (geliefert als „video (9).mp4“) | bestanden mit 1 Hinweis | kleines Kopfzucken; Stimme aus Lizenzgründen getauscht |
| **v2** (Auftrag 09) | **bestanden ohne Hinweis** | siehe Tabelle unten |

**v1 gegen v2** (alle Werte g):

| Was | v1 | v2 |
|---|---|---|
| Rutschweg Kind (Standfuß / Schwungfuß je Schritt) | 6,0 / 23,5 cm | ≤ 0,3 cm |
| Rutschweg Krampus (im Bild) | 11,3 / 44,8 cm | 0,0 cm |
| Fuß beim Schritt- bzw. Stampfgeräusch | 3,5 / 4,5 cm in der Luft | am Boden (0,0–0,1 cm) |
| Mittagsfrau 7,4–7,8 s: Ährenkranz | 1,5 % über dem oberen Rand | 4,0 % Luft |
| Krampus 12,1–12,6 s: Hörner | 1,4 % über dem oberen Rand | 4,2 % Luft |
| Kind 25,2–26,2 s: Kopf am linken Rand | 0,0 % Luft | 3,5 % Luft |
| Krampus-Gesicht nah (Helligkeit / Faltenkontrast) | 60 / 28 | 71 / 36 |
| Ruckfunde am Kopf des Nachtkrapp | 12 | 0 |
| Windstoß bei 3,3 s | von Schnittregel abgeschnitten (1,7 dB) | vorhanden, aber schwach (4,2 dB) – hörbar? nicht geprüft |
| Bildanalyse | 14 Fehler, 45 Hinweise | 0 Fehler, 26 Hinweise |
| Endabnahme, streng gezählt | 9 von 22 Merkmalen im Referenzbereich, 12 nur in Toleranz, 1 Hinweis | 12 im Bereich, 10 in Toleranz, 0 Hinweise |
| Verständlichkeit (Spracherkennung) | 54 von 56 Wörtern | 54 von 56 Wörtern |

**Dateien:**

- `projekte/drei_wesen/video.mp4` (v1, unverändert, MD5 `862bd571…`)
- `projekte/drei_wesen/video_v2.mp4` (v2, 12,9 MB, MD5 `f411208e…`)
- Bauanleitung: `projekte/drei_wesen/LIES_MICH.md`
- Bildvergleich: `docs/bilder/09_v1_v2_vergleich.jpg`

Für v2 wurden 712 von 900 Bildern neu gerendert; 188 sind bitgleich aus v1 übernommen.

**Weiterhin nicht gut** (g):

- Helligkeitsleben nur halb so hoch wie in den Referenzen (das Bild wirkt ruhiger)
- 9 Einstellungen je 30 s (Referenzen 6–8)
- Abblenden 8 statt 6–7 Bilder
- Ferse und Spitze der starren Füße tauchen beim neuen Gang bis 3,7 cm unter die Standhöhe (ohne Knöchel nicht vermeidbar)

---

## 7. Qualitätssicherung

**Stufen:**

1. Szenenprüfung in Blender (`studio/pruefung.py`, 11 Prüfungen)
2. Prüfung der gerenderten Bildfolge
3. Endabnahme gegen die Referenzbereiche: 22 Stilmerkmale + Technik
4. Verständlichkeit der Stimme
5. Neu (Auftrag 09):
   - Bildanalyse aus der Szenenvermessung: Rutschen, Anschnitt, Randluft, Silhouette, Kopffreiheit, Schrift über Kopf oder Auge, Tempo, Ruck
   - Ton-Bild-Synchronität: jedes Effekt-Ereignis gegen die Effektspur
   - Gesichtsdetails

**Selbsttests (g):**

- Szenenprüfung: **30 von 30** eingebauten Fehlern erkannt
- neue Prüfwerkzeuge: **24 von 24** Testfällen bestanden (eingebaute Fehler und Fehlalarm-Proben)

**Die 11 Fehlerklassen heute:**

| # | Klasse | Stand |
|---|---|---|
| 1–3 | Gesichter, Kleidung, Proportionen | zuverlässig (Fingerabdrücke, Messung gegen Stilprofil) |
| 4 | fehlerhafte Bewegungen | Gelenkgrenzen; **neu:** Rutschen (FEHLER ab 2 cm) |
| 5 | schwebende Objekte | geprüft; eigene Regel „Fuß schwebt beim Gehen“ fehlt noch |
| 6 | unnatürliche Animationen | **neu:** Tempo und Ruck je Teil (Hinweise) |
| 7 | Kamera und Bildaufbau | **neu:** Anschnitt, Randluft, Silhouette; Wackler zählen nicht mehr als Sprünge |
| 8 | flackernde Materialien | geprüft; Video-Grenzwert vorläufig |
| 9 | fehlende Schatten | geprüft |
| 10 | Lippen-Sync | Stil hat keinen; Ersatzprüfung „Ausdruck am Stichwort“ **offen** |
| 11 | fehlende Sounds | **neu:** Ton-Bild-Synchronität |

**Toleranzregel der Endabnahme:**

- Bereich = kleinster bis größter Wert der drei Referenzen.
- Toleranz = max(`min_tol`, `toleranz` × Bereichsbreite).
- Bis 1 Toleranz außerhalb gilt als bestanden, bis 2 Toleranzen als Hinweis, darüber als Fehler.
- **Stereo 0,977** gegen Bereich 0,953–0,972: Die Toleranz ist 0,057, also liegt der Wert „in Toleranz“.
- Kreuzprüfung (der Bereich aus zwei Referenzen, die dritte wird geprüft): Selbst echte Referenzen würden in 12 % der Fälle durchfallen; einige Toleranzen sind dagegen sehr großzügig (z. B. Korn 18-fach).
- Die Grenzwerte wurden laut Git-Verlauf **nie nachträglich verändert**.

**Was die Prüfung übersehen hatte:** v1 bestand alle Stufen und hatte trotzdem die Fehler aus Abschnitt 6. Die neuen Werkzeuge finden sie jetzt.

---

## 8. Fehler im Verlauf und Korrekturen (Auswahl)

- **2D-System:** Das lange Mittagsfrau-Video hatte keine Stimme (Guthaben leer) und fiel später in der Endabnahme durch (5 Fehler, 7 Hinweise).
- **Fundament:**
  - unsichtbare Augen (Namensfunktion), verrutschte Teile beim Binden, Lichtlecks in Cycles, falsche automatische Kopfmessung (0,60 statt 0,41)
  - drei falsche Angaben in der alten Stil-Bibel
  - alles behoben (`docs/08`, Abschnitt 7)
- **Monster:** ein Dutzend Sichtkorrekturen, z. B. Sichel zu dünn, Kind am Bildrand, Schnabel verdeckt Augen.
- **Film:**
  - Köpfe unter den Untertiteln
  - Fassung 1 zu hektisch
  - Kopfrucke wirkten wie Schnitte
  - Effekte über der Stimme
  - **Stimmlizenz zu spät geprüft**
- **Erst in Auftrag 09 entdeckt:**
  - Der Pendelgang rutscht. Meine eigene Doku behauptete das Gegenteil – berichtigt.
  - Der Windstoß wurde von einer Schnittregel abgeschnitten.
  - Die Bildanalyse zählte Wackler als Sprünge.
  - Ein Bild-Zeitplan fehlte: Nach dem Stimmtausch hätte ein Neubau andere Bilder ergeben. Behoben mit `sprechzeiten_bild.json`.
- **Prüfregeln, die während der Produktion geändert wurden**, sind einzeln mit Grund und Selbsttestfall dokumentiert (`docs/08`, Abschnitt 7).

---

## 9. Entscheidungen ohne Rückfrage

1. Papierfiguren auf 3D-Bühne (Abschnitt 2).
2. Der Nachtkrapp bekam echte Augen statt leerer Höhlen, weil die Augenregel „immer“ gilt.
3. Geschichte, Text und Dramaturgie des Films stammen von mir.
4. Renderqualität „sendung“ (EEVEE 8 Samples) statt „final“, um die Renderzeit ohne Grafikkarte zu halbieren.
5. Eigene Umrechnung der Zählwerte der Endabnahme auf 30 s.
6. Akzentfarbe der Untertitel `#fdd264` (aus Referenz 1).
7. **Auftrag 09:** Fassung v2 als Teil-Neurendern (712 Bilder) statt nur eines Vorschlags. Ich werte das als Korrektur, nicht als neue Produktion; v1 ist unangetastet.
8. **Auftrag 09:** Die neue Gangart ist *nicht* Standard geworden, damit v1 reproduzierbar bleibt.

---

## 10. Testergebnisse – Übersicht

| Prüfung | Ergebnis |
|---|---|
| Selbsttest Szenenprüfung | 30 von 30 Fehlern erkannt |
| Selbsttest Prüfwerkzeuge | 24 von 24 Testfällen bestanden |
| Szenenprüfung v1 und v2 | je 5 von 5 Szenen bestanden |
| Bildfolge v1 und v2 | je 900 von 900 Bildern, 0 Fehler |
| Endabnahme v1 / v2 | bestanden mit 1 Hinweis / **bestanden ohne Hinweis** |
| Bildanalyse v1 / v2 | 14 Fehler / **0 Fehler** |
| Ton-Bild v1 / v2 | durchgefallen (Windstoß fehlt) / bestanden mit Hinweisen (2 Effekte schwach) |
| Effekte am Bild | 27 von 29 prüfbaren Effekten setzen −0,05 … +0,09 s um ihr Bild ein, Median −0,002 s |
| Untertitel gegen Stimme | Median −0,002 s, mittlere Abweichung 0,04 s |
| Verständlichkeit | 54 von 56 Wörtern („im“ → „in“, „Nachtkrapp“ → „Nachtgrab“; ob Aussprache oder Erkennung: nicht hörbar für mich) |
| Fingerabdrücke nach allen Änderungen | unverändert |
| 60 Bilder/s | **nicht tauglich**: Zeiten sind in Bildern festgelegt; Gesten und Kamerasprünge liefen doppelt so schnell |
| Stilprobe | bestanden mit 1 Hinweis (Füße bei 78 % statt höchstens 77,5 % der Bildhöhe) |

**Nicht ausgeführt:**

- Hörprüfung jeder Art
- Prüfung auf echten Telefonen
- Rendern in Endqualität (Cycles) für den Film
- Endabnahme gegen einen einzelnen Stil

---

## 11. Offene Entscheidungen und Freigaben

**Aus Auftrag 09 – brauchen deine Freigabe:**

1. Neue Gangart `AN_Gehen_Bodenkontakt` als Standard für alle künftigen Filme?
2. Augenringe des Krampus: so lassen, Variante B (`#7a2c3c`, Kontrast 5,5 → 8,8) oder stärkere Varianten testen? Eine Änderung ändert seinen Fingerabdruck. Bild: `docs/bilder/09_krampus_augenringe_varianten.jpg`.
3. Architektur: Zeiten in Sekunden statt in Bildern (Voraussetzung für 60 fps), Knöchelgelenk im Skelett, Drehbuch als JSON-Datei statt als Python-Code.

**Ältere Grundsatzfragen** (seit dem großen Auftrag offen):

4. Papierfiguren auf 3D-Bühne (wie die Referenzen) oder plastische 3D-Figuren?
5. Rendern weiter in der Cloud (ohne Grafikkarte, gemessen 66–72 min je 30 s Film) oder auf einem eigenen PC mit Grafikkarte?
6. Die drei fehlenden Referenzvideos hochladen?
7. Stimme: Piper „Thorsten medium“ (kostenlos) behalten oder ElevenLabs (kostenpflichtig, Guthaben ab 24.12.)?

---

## 12. Offene Aufgaben und Roadmap

**Offen:**

- Hörprüfung durch einen Menschen
- Ausdrucksbibliothek für Monster
- Insert-Einstellungen, Titelkarte mit Gefahrenleiste, Legenden-Segment
- Fahrzeuge und Nebenfiguren
- Fehlerklasse 10 und eine Regel „Schweben“
- Grenzwerte für Gesichtsdetails, Endabnahme gegen einen einzelnen Stil, Neu-Eichung großzügiger Toleranzen
- mehr Eigenbewegung in den Kulissen
- Rutschen auch in `AN_Rennen` beheben

**Stand der 21 Schritte „Geschichte → Video“:**

- **7 automatisch:** Stimme, Effekte, Musik, Untertitel, Zusammenfügen, Rendern, Export
- **9 teilweise:** Szenen aufteilen, Figuren, Umgebungen, Objekte, Animationen, Kamera, Licht, Qualitätskontrolle, Fehlererkennung
- **5 fehlen:** Geschichte analysieren, Drehbuch, Storyboard, Figurenauswahl, Fehlerkorrektur

**Roadmap** (Reihenfolge = Priorität; Aufwand geschätzt):

1. **Grundlagen**
   - ein Befehl je Film `produziere.py` mit allen Prüfstufen als Tor (≈ 1 Tag)
   - Drehbuch als JSON (≈ 2–3 Tage, Freigabe)
   - Zeiten in Sekunden (≈ 1 Tag, Freigabe)
   - Stilwahl je Film (≈ ½ Tag)
2. **Automatisierung**
   - Geschichte → Sprechtext und Szenenplan (mit deiner Freigabe)
   - automatische Einstellungsplanung nach dem gewählten Stil
   - Storyboard-Bilder vor dem großen Rendern
   - einfache Selbstkorrekturen
3. **Qualität**
   - Knöchelgelenk, Monster-Mimik, Augenringe Krampus
   - echte Klänge statt Synthese, regelmäßiger Hörtest
   - mehr Schauplätze je Stil
   - Rendern mit Grafikkarte
4. **Optional:** 60 fps, Plattform-Varianten. Veröffentlichung nur mit ausdrücklicher Freigabe.

---

## 13. Bewertung (eigene Einschätzung, 1–10)

| Kriterium | Note | Status | Kurzbegründung |
|---|---|---|---|
| Charakterdesign | 7 | getestet | Fingerabdrücke stabil, Augenregel erfüllt; Krampus-Augenringe kaum sichtbar, keine Monster-Mimik |
| Animation | 5 | teilweise | v1 rutschte und ruckte; v2 sauber gemessen, aber Füße ohne Knöchel, Gesten teils sehr schnell |
| Kameraarbeit | 6 | getestet | folgt der Referenzstatistik; v1 mit Anschnitten (v2 behoben); etwas zu viele Einstellungen |
| Beleuchtung | 6 | teilweise | Szenenlicht färbt Figuren wie in den Referenzen; Dämmerung ungetestet; Bild ruhiger als Referenzen |
| Umgebungen | 6 | teilweise | 5 Schauplätze mit Eigenbewegung; nur ein Innenraum |
| Materialien | 6 | getestet | flach, ohne Glanz, kein Flimmern; weniger Korn als die Referenzen |
| Sounddesign | 5 | teilweise (nicht gehört) | Messwerte im Bereich oder in Toleranz, Effekte bildgenau; synthetische Klänge; Hörprüfung fehlt |
| Schnitt | 6 | getestet | Übergänge nach Referenz; Abblenden etwas zu lang |
| Technische Qualität | 8 | getestet | Format, Bildrate, Codec, Lautheit, vollständige Bildfolge; Rendern langsam |
| Wiederverwendbarkeit | 7 | teilweise | Module und Bibliotheken; Drehbuch noch Projekt-Code |
| Automatisierungsgrad | 3 | teilweise | 7 von 21 Schritten automatisch |
| Zuverlässigkeit der QA | 5 | getestet | hat v1 durchgelassen; jetzt erweitert und mit 54 Testfällen abgesichert; Toleranzen teils großzügig |

**Gesamt: 5,8 von 10** (Mittel, Schätzung).

---

## 14. Zum Ansehen und Nachprüfen

**Ansehen:**

- `projekte/drei_wesen/video_v2.mp4` (neu) und `video.mp4` (v1)
- `docs/bilder/09_v1_v2_vergleich.jpg` (sechs Stellen v1/v2)
- `09_gang_kind_v1_v2.jpg`, `09_gang_krampus_v1_v2.jpg` (Gang vorher/nachher)
- `B04_kleiderschrank.png`, `B05_monster_uebersicht.jpg`

**Nachprüfen** (aus `animationsstudio/`; Blender 5.2 LTS; Python 3 mit `numpy`, `scipy`, `opencv-python-headless`, `faster-whisper`, `piper-tts`):

```bash
B=blender
$B -b --factory-startup -P skripte/05_pruefung_selbsttest.py                  # erwartet: 30 von 30
python qa/selbsttest_pruefwerkzeuge.py                                         # erwartet: 24 von 24
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --fassung v2        # erwartet: fünf Szenen bestanden
python qa/videometrik.py projekte/drei_wesen/video_v2.mp4 --out qa/berichte --tag pruefung_v2
python qa/audiometrik.py projekte/drei_wesen/video_v2.mp4 --out qa/berichte --tag pruefung_v2 --woerter projekte/drei_wesen/wortzeiten_messung.json
python qa/stilvergleich.py qa/berichte/pruefung_v2 --soll-dauer 29.5 30.5     # erwartet: bestanden
```

**Commits dieser Sitzung** (Branch `ccr-228fa3e2-1dl3xu`):

| Commit | Inhalt |
|---|---|
| `38bce20` | `/horror`-Befehl + Mittagsfrau-Demo |
| `3af8da1` | Standardstimme Vincent Crowe |
| `fc205b7` | Mittagsfrau in voller Länge (ohne Sprecher) |
| `747d147`, `f5e0e56` | Animationsstudio: Messwerkzeuge, Paket, Bibliotheken, Doku, QA |
| `962ad1a` | Outfits und drei Monster |
| `3dfccbb` | Augenregel |
| `806207e` | bewegliche Monster, Schauplätze, Stimme, Ton, Zusammenbau |
| `02598ec` | Stimme tauschen ohne neues Rendern |
| `1295711` | Fassung 1 verworfen |
| `c437f43` | Endfassung v1 |
| `7d0c9f7` | Arbeitsbericht 08 |
| `5653e86`, `0250a82`, `c11f986` | Auftrag 09: Prüfwerkzeuge, Gang, Style-Bibles, Fassung v2 |
| Commit dieser Datei | Gesamtzusammenfassung |
