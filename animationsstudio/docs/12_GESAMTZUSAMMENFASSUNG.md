# 12 · Gesamtzusammenfassung – alles bis einschließlich Auftrag 10 (zur unabhängigen Kontrolle)

Stand: 29.11.2026 · Repository `alikadhim0209-bot/warum-du-so-denkst-videos` (öffentlich) · Branch `ccr-228fa3e2-1dl3xu` · Ordner `animationsstudio/`
Verfasser: Claude (KI-Assistent) in einer Claude-Code-Sitzung in der Cloud. Diese Datei ersetzt nichts – sie fasst `docs/08` (bis zum ersten Film),
`docs/09` (Qualitätsprüfung), `docs/10` (Gesamtzusammenfassung bis Auftrag 09) und `docs/11` (Auftrag 10) in einer Datei zusammen.

**Kennzeichnung und Grenzen:** **(g)** = mit einem Skript aus dem Repository gemessen · **(s)** = an Einzelbildern gesehen · Schätzungen sind markiert.
Ich kann **keinen Ton hören** (alle Tonaussagen sind Messwerte) und Videos nur als Einzelbilder ansehen. Arbeitsumgebung: Linux-Container,
4 CPU-Kerne, **keine Grafikkarte**, Blender 5.2.5 LTS im Hintergrundmodus. Ältere Projekte im Repository (z. B. „Ali.Clips“, One-Piece-Bilder,
Semmelweis-Clips) sind nicht in dieser Sitzung entstanden und nicht Teil dieser Zusammenfassung.

---

## 1. Auf einen Blick

1. **Ziel des Nutzers:** ein dauerhaftes, modulares, möglichst automatisches Animationsstudio für Horror-Shorts im Stil von drei Referenzvideos
   (Pocong, Hachishakusama, Teke Teke) – „Geschichte eingeben → fertiges Video“.
2. **Stufe 1 (28.11.):** 2D-System `/horror` (SVG → Bilder → MP4, ElevenLabs-Stimme). Zwei Mittagsfrau-Videos; der Nutzer war nicht zufrieden;
   ElevenLabs-Guthaben ist aufgebraucht und wird seitdem nicht benutzt.
3. **Stufe 2 – Animationsstudio in Blender (ab 28.11. abends):** Referenzanalyse in 17 Punkten, Style-Bible, Architektur mit 10 Bibliotheken,
   Python-Paket `studio/`, Qualitätsprüfung, Hauptfigur mit 5 Outfits, drei Monster (Mittagsfrau, Krampus, Nachtkrapp) mit Skelett, Bewegungen,
   riesigen offenen Augen und kleinen Pupillen.
4. **Film „Drei Wesen“** (30 s, 1080 × 1920, 30 Bilder/s, kostenlose Stimme Piper „Thorsten“, CC0): v1 bestand die Endabnahme mit 1 Hinweis.
5. **Auftrag 09 – unabhängige Prüfung:** v1 hatte Fehler, die die Prüfung übersehen hatte (rutschende Füße/Hufe, Geräusche ohne Bodenkontakt,
   Anschnitte, ruckende Köpfe). **Fassung v2** behob sie (Endabnahme ohne Hinweis, Bildanalyse 0 statt 14 Fehler, g). Neue Prüfwerkzeuge,
   drei Style-Bibles.
6. **Auftrag 10 – nächstes Niveau:** mehr Ausdrücke, Monster-Mimik, Gesten, natürlicher Gang mit Abrollen; lebendige Umgebungen mit Einzelnachweis
   jeder Bewegung; Automatisierung **Geschichte → Drehbuch-JSON → Plan → Szenen → Prüfung → Selbstkorrektur → Storyboard**; kalibrierte, strengere
   Prüfungen; maschinenlesbare Stilbibliothek. **Kein neues Video.**
7. **Ehrlicher Kernbefund aus Auftrag 10:** Die strengeren Prüfungen lassen **v2 jetzt durchfallen** (Füße tauchen bis 3,7 cm in den Boden,
   zu wenig Korn, Krampus-Augenringe in der Großaufnahme unsichtbar). Außerdem war ein Teil der früheren „Eigenbewegung“ der Kulissen nie sichtbar.
8. **Freigaben offen:** V1–V9 (Abschnitt 11) und vier ältere Grundsatzfragen.

---

## 2. Grundsatzentscheidung: Papierfiguren auf einer 3D-Bühne

Die Referenzen sind gemessen **keine 3D-Animationen**, sondern flache Papierpuppen (starre Teile, die um Gelenke drehen, flache Farben). Räumlich sind
nur die Tiefenstaffelung (ferne Ebenen bewegen sich bei Schwenks 57–81 % so weit, g) und Kamerasprünge innerhalb einer Szene. Gebaut wurden deshalb
flache Papierformen auf einer echten 3D-Bühne mit Kamera und Licht. Die Frage „Papier oder plastisches 3D?“ wurde gestellt und ist **unbeantwortet**.

---

## 3. Alle Aufträge

| # | Datum | Auftrag (sinngemäß) | Ergebnis | Commit(s) |
|---|---|---|---|---|
| 1 | 28.11. | Stil der drei Referenzen studieren, Befehl `/horror` | Analyse, Stil-Bibel, 2D-Befehl | `38bce20` |
| 2–4 | 28.11. | Monstergesichter, 10-s-Demo, Stimme, Sounddesign | Mittagsfrau-Demos | `38bce20`, `3af8da1`, `fc205b7` |
| 5 | 28.11. | **Großer Auftrag:** 3D-Animationsstudio, Analyse, Style-Bible, Architektur, QA, noch kein Video | Fundament (Analyse nur für 3 von 6 Videos – nur 3 lagen vor) | `747d147`, `f5e0e56` |
| 6–8 | 29.11. | Outfits, Monster zeigen, Augenringe/Falten, Augenregel | 5 Outfits, 3 Monster, Augenregel | `962ad1a`, `3dfccbb` |
| 9 | 29.11. | Monster beweglich, 30-s-Video mit kostenloser Stimme | Film „Drei Wesen“ v1 | `806207e` … `c437f43` |
| 10 | 29.11. | Arbeitsbericht für eine prüfende KI | `docs/08_arbeitsbericht.md` | `7d0c9f7` |
| 11 | 29.11. | **Auftrag 09:** unabhängige Qualitätsprüfung | Fehlerliste, v2, Prüfwerkzeuge, Style-Bibles | `5653e86`, `0250a82`, `c11f986` |
| 12 | 29.11. | Zusammenfassende Datei für alles | `docs/10_GESAMTZUSAMMENFASSUNG.md` | `1fb858e` |
| 13 | 29.11. | **Auftrag 10:** Animation, Umgebungen, Automatisierung, QA, Stilbibliothek, Bericht 11 | Abschnitt 7 | `5c18c3a`, `8240059`, `ca03a8f`, `7f3d22b`, `714925a`, `9be367a`, `6f563aa`, `26ca23f` |
| 14 | 29.11. | „Zusammenfassung für alles“ zur Kontrolle durch eine andere KI | diese Datei | Commit dieser Datei |

---

## 4. Was heute existiert

### 4.1 Aufbau (`animationsstudio/`)

| Ordner | Inhalt |
|---|---|
| `studio/` | Python-Paket für Blender: konfig, stil, szene, material, formen, figur, monster, bewegung, monsterbewegung, **mimik** (A10), kamera, licht, kulisse, schauplatz, leben, render, bibliothek, naming, pruefung; **ohne Blender lauffähig (A10):** `stilprofil`, `drehbuch`, `geschichte`, `planung`; **regie** (A10, Blender); Stilprofile `stile/*.json`, Katalog `katalog.json` |
| `skripte/` | Stufen-Skripte 00–08 (Umgebung, Bibliothek, Stilprobe, Selbsttest, Monster, Bildrate), **09** Figuren/Mimik prüfen, **10** Umgebungen messen, **11** Katalog erzeugen, **12** Geschichte → Storyboard |
| `bibliothek/` | 10 Bibliotheken (.blend + JSON), Manifest mit Fingerabdrücken |
| `werkzeuge/` | Stimme (Piper, Wortzeiten), Tonmischung, Zusammenbau; **A10:** `stilprofile_erzeugen.py`, `storyboard_bogen.py` |
| `qa/` | videometrik, audiometrik, stilvergleich (Endabnahme), verstaendlichkeit, bildfolge_pruefen, szene_vermessen, videoanalyse, tonsync, gesichtsdetails; **A10:** uebergaenge, umgebung_messen, untertitel_akzentfarbe, toleranzen_kalibrieren, Selbsttests (`selbsttest_pruefwerkzeuge`, `stile_selbsttest`, `automatik_selbsttest`) |
| `projekte/` | `_stilprobe`, `drei_wesen` (Film), **`demo_automatik`** (A10: Geschichte → Storyboard) |
| `docs/` | 01 Referenzanalyse · 02 Style-Bible · 03 Architektur · 04 QA · 05 Programme · 06 Plan · 07 Lückenanalyse · 08 Arbeitsbericht · 09 Qualitätsprüfung · 10 Gesamtzusammenfassung (bis A09) · **11 Entwicklungsbericht (A10)** · 12 diese Datei · `stile/` drei Style-Bibles |

### 4.2 Figuren und Monster

- **Hauptfigur:** Papierpuppe, Maße aus den Referenzen; Outfits `rotkapuze`, `regen`, `ringel`, `kappe`, `klassik` (je ein Fingerabdruck).
  **14 Ausdrücke** (A10: +wütend, traurig, misstrauisch, neugierig, entsetzt, schreien, erleichtert).
- **Monster** (Fingerabdrücke unverändert seit ihrer Entstehung):

  | Monster | Fingerabdruck | Mimik (A10) | neue Gesten (A10) |
  |---|---|---|---|
  | Mittagsfrau | `c895b601190dc040` | grinsen, fauchen, starren | Sichelschwung, Zeigen, Lauern |
  | Krampus | `99de10a87e141bac` (Variante „deutlich“: `6a076a7599f60f44`) | zorn, bruellen, lauern, schnauben | Kette rasseln, Brüllen, Schnüffeln, Ducken |
  | Nachtkrapp | `190a171200484e48` | zorn, lauern, straeuben | Flügelschlag, Kopf schief, Trippeln |

- **Augenregel** (Nutzerwunsch): Augen riesig, weit offen, rundum weiß, Pupille klein; wird in jeder Szene gemessen; Mimik verändert die Augen nie.
- **Gesichtszüge:** Augenringe, Tränensäcke, Falten. Kontrast im Film (g): Mittagsfrau 65/27, Nachtkrapp 41/14, Krampus-Ringe 4–6 (unsichtbar);
  Variante „deutlich“ 11,4 (Standard bleibt „dunkel“, Vorschlag V5).
- **Bewegungen:** Kind u. a. Stehen, Gehen, Rennen, Zeigen, Erschrecken, `AN_Gehen_Bodenkontakt` (A09, fester Standfuß), **`AN_Gehen_Natur`**
  (A10: Armverzögerung, Nicken, Gewichtsübernahme, **Abrollen über Ferse und Ballen**), **7 neue Gesten** (Abwehr, Ducken, Zurückweichen, Winken,
  Nicken, Zittern, Keuchen), Kopfbewegung mit Ausholen/Überschwingen; Monster mit eigenen Gangarten (Krampus stampft mit festem Huf).

### 4.3 Schauplätze und Umgebung

Fünf Schauplätze: Dorfstraße (Nacht), Kornfeld (Mittag), Winterhof, Gasse, Kinderzimmer. `lebendig=True` = Stand bis A09 (unverändert).
**A10:** `lebendig="voll"` (Nebelschwaden, Böen, Baum im Wind, Rauch, Wolken und Wolkenschatten, Ast-Schatten, Staub nur im Lichtkegel,
flackernde Fenster/Laternen/Herdfeuer, ferne Lichter, Fledermäuse/Krähen, Blätter, funkelnde Sterne) und `wetter=` (`regen`, `gewitter`, `schnee`,
`schneetreiben`; innen nur hinter dem Fenster).

### 4.4 Stimme, Ton, Zusammenbau

Piper `de_DE-thorsten-medium` (CC0), Wortzeiten mit faster-whisper; Tonmischung (Moll-Fläche, Atmo, 16 berechnete Effekte, −16,4 LUFS);
Zusammenbau mit Karaoke-Untertiteln (Textmitte 80,6 % der Bildhöhe, gesprochenes Wort in der Akzentfarbe), Namenstafeln, Abblenden.
Die zuerst benutzte Stimme `thorsten-high` hatte eine Forschungslizenz – zu spät geprüft (mein Fehler), danach ohne Neurendern getauscht.

### 4.5 Automatisierung (A10)

`geschichte.txt` → **Drehbuch-JSON** (`studio/geschichte.py`: Szenen, Orte, Hauptfigur, Monster, Aktionen in Satzreihenfolge, Ausdrücke, Töne, Wetter,
jede Entscheidung mit Begründung) → **Prüfung** gegen den aus dem Code erzeugten Katalog (`studio/drehbuch.py`) → **Plan** (`studio/planung.py`:
Einstellungen, Größe nach Inhalt, Kamerabewegung und Übergänge im Verhältnis des gewählten Stils) → **Szenen** (`studio/regie.py`, Schritt-Töne auf
gemessene Fußaufsätze) → **Szenenprüfung, Vermessung, Videoanalyse** → **Selbstkorrektur** des Bildausschnitts (Bewegungs-/Tonfehler werden nur
gemeldet) → **Storyboard**. Noch **nicht** in der Kette: Stimme, Untertitel aus echten Wortzeiten, Tonmischung, Rendern, Zusammenbau.

### 4.6 Stilbibliothek (A10)

`studio/stile/STYLE_001_TekeTeke.json`, `STYLE_002_Pocong.json`, `STYLE_003_Hachishakusama.json` – je aus den Messdaten genau einer Referenz;
Stilwahl je Projekt (Feld `"stil"`); Endabnahme gegen einen Einzelstil (`--stil`). Untertitel-Akzentfarben gemessen: Pocong `#ffd05a`,
Hachishakusama `#ff6449`, Teke Teke `#ff797b`. Das gemeinsame Profil `folklore_horror.json` und die Style-Bibles in `docs/stile/` bleiben.

---

## 5. Der Film „Drei Wesen“

Text (56 Wörter, von mir): „Meine Großmutter hat mir von drei Wesen erzählt. Die Mittagsfrau. Sie wartet mittags im Kornfeld, mit einer Sichel in der Hand.
Der Krampus. Er kommt im Dezember, mit Kette und Rute. Und der Nachtkrapp. Er holt Kinder, die nachts noch draußen sind. Ich habe nie daran geglaubt.
Bis gestern Nacht etwas an mein Fenster geklopft hat.“ Szenen: Dorfstraße 0–3,5 s · Kornfeld 3,5–9,1 · Winterhof 9,1–14,1 · Gasse 14,1–19,0 ·
Kinderzimmer 19,0–30,0.

| Fassung | Endabnahme (alte Regeln) | Bemerkung |
|---|---|---|
| Fassung 1 / 2 | durchgefallen (5 / 3 Fehler) | verworfen |
| **v1** `projekte/drei_wesen/video.mp4` | bestanden, 1 Hinweis | unverändert |
| **v2** `projekte/drei_wesen/video_v2.mp4` (A09) | bestanden ohne Hinweis | Rutschweg Kind ≤ 0,3 cm (v1 bis 23,5 cm), Krampus 0,0 cm (v1 bis 44,8 cm), Anschnitte behoben, Bildanalyse 0 statt 14 Fehler |

**Was die Prüfungen aus Auftrag 10 über v2 sagen (g):**

| Prüfung | Ergebnis | Befund | Bericht |
|---|---|---|---|
| Videoanalyse mit neuen Regeln | **durchgefallen**, 9 Fehler (vorher 0) | Fußspitze des Kindes taucht 3,5–3,7 cm in den Boden, Krampus 2,4–3,1 cm (Ursache: starrer Fuß ohne Abrollen) | `qa/berichte/drei_wesen_v2_videoanalyse_auftrag10.json` |
| Endabnahme kalibriert | **durchgefallen** | Korn 0,423 statt 0,486–0,518 (± 0,02); Hinweise Lautheitsumfang, Helligkeitsleben | `drei_wesen_v2_endabnahme_kalibriert.md` |
| Gesichtsdetails (Großaufnahme) | **durchgefallen** | Krampus-Augenringe 4,1–4,2 (Grenze 10) | `drei_wesen_v2_gesichtsdetails_sz03.json` |
| Szenenübergänge | bestanden | 4 Übergänge richtig, kein Knack | `drei_wesen_v2_uebergaenge.json` |
| Einzelstile | je 3–5 Fehler | v2 wurde auf den gemeinsamen Bereich hin gebaut | `drei_wesen_v2_endabnahme_STYLE_00X.md` |

v2 wurde **nicht** neu produziert (Arbeitsregel A10). Für eine Fassung v3 sind Freigaben nötig (V1, V3, V5).

---

## 6. Qualitätssicherung

**Stufen:** (1) Szenenprüfung in Blender (`studio/pruefung.py`: Namen, Materialien, Figuren/Proportionen, Monster/Augenregel/Fingerabdrücke,
Schweben, Bewegung, Kamera, Bildaufbau, Licht, Flimmergefahr, Technik) · (2) Bildfolge · (3) Bildanalyse aus der Vermessung (`qa/videoanalyse.py`) ·
(4) Ton-Bild (`qa/tonsync.py`, A10: Schritt-Ton gegen Fußaufsatz) · (5) Gesichtsdetails · (6) Übergänge · (7) Endabnahme (`qa/stilvergleich.py`) ·
(8) Verständlichkeit.

**Regeln der Bildanalyse:** Anschnitt, Kopffreiheit, Randluft, Silhouette, Schrift über Kopf/Auge, Tempo, Ruck, Rutschen (A09); **A10:** Eintauchen
(> 1,5 cm, FEHLER), Schweben (eigener Boden je Figur), erstarrte Monstermimik, Füße angeschnitten, Gesicht verdeckt, Kontakt-Ton (ITU-R BT.1359:
Hinweis ab 45 ms früh / 125 ms spät, FEHLER ab 90 / 185 ms), Wende ist kein Rutschen.

**Toleranzen:** alt = `max(min_tol, toleranz × Bereichsbreite)`. **Kalibriert (A10, `--regeln kalibriert`, neue Datei):** größter Leave-one-out-
Abstand der drei Referenzen, mindestens die Messgenauigkeit. Korn 0,35 → 0,02 (alte Regel 17-fach zu großzügig), Lautheitsumfang 1,5 → 0,5 LU,
Stereo 0,057 → 0,017, Satzpause 0,2 → 0,06 s; zu streng waren u. a. Anteil dunkler Bilder (0,09 → 0,29), True Peak (0,3 → 1,8 dB).
Gegenprobe: alte Regeln ließen echte Referenzen gegeneinander 8-mal durchfallen, kalibrierte 0-mal (per Konstruktion). Standard bleibt „alt“ (V3).

**Behobene Fehlalarme (A10):** Mantelbreite wurde in der aktuellen Pose gemessen (im Rennen zu breit) → jetzt Ruhehaltung; spät auftretende
Monster galten bei Bild 1 als „ohne Augen“ → jetzt ab Auftritt; Wende der Papierpuppe galt als Rutschen → getrennt gemessen.

---

## 7. Auftrag 10 im Detail (Ergebnisse, g)

**Animation:** tiefster Fußpunkt beim neuen Gang −0,06 cm (alter Gang −3,63 cm), Gleiten 0,0 cm (alt 0,19 cm), Kopfwippen 4,7 cm; 14 Ausdrücke,
10 Mimik-Ausdrücke, 17 neue Gesten; alle Fingerabdrücke unverändert; Bildtafeln `docs/bilder/10_ausdruecke_und_mimik.png`, `10_gang_natur.jpg`.

**Umgebungen** (Probeclips ohne Figuren; Einzeltest: nur die geprüfte Bewegung läuft; sichtbar = ≥ 20 von 57 600 Punkten ändern sich um > 3 Graustufen;
Kontrolle ohne Leben = 0,000 / 0 %):

| Schauplatz | alt: sichtbar/eingetragen · bewegte Fläche · Helligkeitsleben | voll |
|---|---|---|
| Dorfstraße | 1/3 · 0,6 % · 0,088 | 8/11 · 21,6 % · 0,203 |
| Gasse | 0/2 · 0,0 % · 0,002 | 8/10 · 36,5 % · 0,162 |
| Winterhof | 2/3 · 40,8 % · 0,130 | 6/7 · 44,2 % · 0,183 |
| Kinderzimmer | 2/3 · 4,8 % · 0,012 | 8/8 · 22,6 % · 0,015 |
| Kornfeld | 2/2 · 24,8 % · 0,003 | 7/7 · 51,2 % · 0,006 |

Referenz: 3–6 Bewegungen je Szene, Helligkeitsleben 0,164–0,222. Unsichtbar: altes Nebelband, altes Mond-/Laternenflackern, Sterne der Dorfstraße
(15 Punkte). Wetter: Regen 1 924 Punkte, Blitz +18 % Helligkeit, Schneetreiben 1 988 Punkte, Regen hinter dem Kinderzimmerfenster nur 281 (kaum
sichtbar). Bild: `docs/bilder/10_umgebung_bewegungskarten.jpg`, Bericht `qa/berichte/umgebung_auftrag10.md`.

**Automatisierung – Demo** `projekte/demo_automatik` (eigene Geschichte, 12 Sätze; Lauf rund 4 Minuten): Drehbuch automatisch, Prüfung ohne Meldung;
3 Szenen (Kornfeld/Mittagsfrau, Winterhof/Krampus, Kinderzimmer/Nachtkrapp); 12 Einstellungen, 48,4 s; Kamerabewegung 25/42/33 % gegen Stil
24/41/35 %; Szenenprüfung 3/3 bestanden; 6 Schritt-Töne mit 0 ms Versatz; Fehler je Runde 3 → 1 → 3 → 1, 24 Korrekturen; **1 Fehler bleibt**
(Kopf 0,2 s angeschnitten nach einem Kamerasprung), 3 Einstellungen an der Korrekturgrenze. Gesehen (s): Mütze zweimal am Rand; „Etwas klopfte ans
Fenster“ zeigt das Kind statt des Fensters. Storyboard `projekte/demo_automatik/ausgabe/storyboard.png`.

---

## 8. Fehler im Verlauf (Auswahl, ehrlich)

- 2D-System: langes Video ohne Stimme (Guthaben leer), fiel später in der Endabnahme durch.
- Fundament: unsichtbare Augen, verrutschte Teile, Lichtlecks, falsche Kopfmessung, drei falsche Angaben in der alten Stil-Bibel – behoben.
- Film: Köpfe unter Untertiteln, Fassung 1 zu hektisch, Kopfrucke wie Schnitte, Effekte über der Stimme, **Stimmlizenz zu spät geprüft**.
- Auftrag 09 fand: rutschender Pendelgang (meine Doku hatte das Gegenteil behauptet), abgeschnittener Windstoß, Wackler als Sprünge gezählt.
- Auftrag 10 fand bzw. korrigierte: unsichtbare Eigenbewegungen, eingetauchte Füße in v2, zu großzügige Toleranzen, eine erste Untertitelfarb-Messung
  mit Pinselstrichen statt Schrift (verworfen), Flackern zu stark (Helligkeitsleben 0,49 statt ≤ 0,22, korrigiert), Selbstkorrektur, die zuerst
  pendelte (12 → 9 → 11 Fehler), mehrere falsche eigene Vermutungen beim Fußgleiten (in `docs/11` benannt), Fehlalarme alter Regeln.

---

## 9. Entscheidungen ohne Rückfrage

Papierfiguren auf 3D-Bühne · Nachtkrapp mit echten Augen (Augenregel) · Geschichte/Text des Films von mir · Renderqualität „sendung“ · Umrechnung der
Zählwerte auf 30 s · Akzentfarbe `#fdd264` im Film · v2 als Teil-Neurendern (A09) · **A10:** alle neuen Funktionen nur additiv, alte Standards
unverändert (`lebendig=True`, `AN_Gehen` in `laufe()`, Krampus „dunkel“, Regeln „alt“), damit v1/v2 reproduzierbar bleiben; Demo-Geschichte von mir.

---

## 10. Testübersicht (alle ausgeführt, Stand A10)

| Test | Ergebnis |
|---|---|
| `skripte/05_pruefung_selbsttest.py` (30 eingebaute Fehler) | 30 / 30 erkannt |
| `skripte/09_figuren_und_mimik_pruefen.py` | 26 / 26 |
| `qa/selbsttest_pruefwerkzeuge.py` | 49 / 49 (24 aus A09 + 25 neu) |
| `qa/stile_selbsttest.py` | 18 / 18 |
| `qa/automatik_selbsttest.py` | 27 / 27 |
| `werkzeuge/stilprofile_erzeugen.py --pruefen` | 3 / 3 Profile = Messdaten |
| Umgebungen (`skripte/10`, `qa/umgebung_messen.py`) | 11 Clips, Tabelle Abschnitt 7 |
| Demo `skripte/12_geschichte_zu_storyboard.py` | Abschnitt 7 |
| Film v2, Endabnahme alte Regeln | bestanden ohne Hinweis (A09) |
| Film v2, neue Prüfungen | siehe Abschnitt 5 |

---

## 11. Offen und zur Freigabe

**Offene Probleme:** v2 behält seine Mängel (kein neues Video); Krampus-Stampfgang taucht weiter ein; nach dem Gehen bleibt die letzte Gangpose stehen
(kein weicher Übergang); Helligkeitsleben in Kornfeld/Kinderzimmer niedrig; Textanalyse ohne Grammatik (Verneinung, „wer ist sie“); Satzdauer
geschätzt; Stimme/Mischung/Zusammenbau nicht in der Kette; Toleranzen aus nur drei Referenzen; `bibliothek/bewegungen.blend` noch ohne Abrollen.
**Der Ton wurde nie von einem Menschen angehört.**

**Vorschläge (nicht umgesetzt):** V1 Abrollen für alle Gangarten / `AN_Gehen_Natur` als Standard · V2 Fußgelenk (ändert Fingerabdrücke) ·
V3 kalibrierte Toleranzen als Standard + Filmkorn im Zusammenbau · V4 `lebendig="voll"` als Standard · V5 Krampus „deutlich“ als Standard ·
V6 JSON-Kette als Standardweg und bis zum fertigen Video erweitern · V7 Zeiten in Sekunden · V8 Bibliothek neu aufbauen · V9 Gesichtsdetails und
Kontakt-Ton fest in der Endabnahme. **Ältere Grundsatzfragen** (aus `docs/10`): Papier oder plastisches 3D, Analyse der fehlenden 3 von 6 Videos,
Stimme (kostenlos/kostenpflichtig), Bewertung des Tons durch einen Menschen.

---

## 12. Bewertung (eigene Schätzung, 1–10)

| Kriterium | bis A09 | nach A10 | Begründung |
|---|---|---|---|
| Charakterdesign | 7 | 7,5 | 14 Ausdrücke, Monster-Mimik, Augenringe-Variante; Nachtkrapp-Mimik schwach |
| Animation | 5 | 6 | Gang ohne Eintauchen, Gesten, Kopfbewegung; kein Knöchel, harte Übergänge |
| Kamera | 6 | 6 | automatische Planung nach Stil; Anschnitte in der Demo |
| Beleuchtung | 6 | 6,5 | Flackern, Mondabdunklung, Blitz |
| Umgebungen | 6 | 7 | 6–8 nachgewiesene Bewegungen je Schauplatz, Wetter |
| Materialien | 6 | 6 | weniger Korn als die Referenzen (jetzt Fehler) |
| Sounddesign | 5 | 5 | nicht gehört |
| Schnitt | 6 | 6 | Übergänge geprüft; Abblenden etwas lang |
| Technik | 8 | 8 | Format, Lautheit; Rendern ohne Grafikkarte langsam |
| Wiederverwendbarkeit | 7 | 7,5 | Stilbibliothek, Katalog, Module ohne Blender |
| Automatisierung | 3 | 5 | Geschichte → Storyboard automatisch; Ton/Video noch nicht |
| Zuverlässigkeit der QA | 5 | 6,5 | strenger, kalibriert, 124 Testfälle über alle Selbsttests; Grenzen aus wenigen Fällen |
| **Gesamt** | **5,8** | **6,4** | Schätzung – bitte unabhängig prüfen |

---

## 13. Zum Nachprüfen (aus `animationsstudio/`)

```bash
B=blender   # 5.2 LTS; Python 3 mit numpy, opencv-python-headless, faster-whisper, piper-tts
$B -b --factory-startup -P skripte/05_pruefung_selbsttest.py              # 30 von 30
$B -b --factory-startup -P skripte/09_figuren_und_mimik_pruefen.py -- --ohne-bilder   # 26 von 26
python qa/selbsttest_pruefwerkzeuge.py                                     # 49 von 49
python qa/stile_selbsttest.py                                              # 18 von 18
python qa/automatik_selbsttest.py                                          # 27 von 27
python werkzeuge/stilprofile_erzeugen.py --pruefen                         # 3 Profile stimmen
python qa/toleranzen_kalibrieren.py                                        # schreibt referenzbereiche_kalibriert.json neu (gleiche Werte)
python qa/stilvergleich.py qa/berichte/drei_wesen_v2 --soll-dauer 29 31 --regeln kalibriert   # durchgefallen (Korn)
$B -b --factory-startup -P skripte/10_umgebung_pruefen.py -- --ziel /tmp/umg --stufen alt,voll   # danach:
python qa/umgebung_messen.py /tmp/umg                                      # Tabelle Abschnitt 7
$B -b --factory-startup -P skripte/12_geschichte_zu_storyboard.py -- projekte/demo_automatik --stil STYLE_002 --runden 4
```

Hinweis: Die Vermessung von v2 (Grundlage der Videoanalyse) liegt nicht im Repository; sie entsteht neu mit
`$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --fassung v2` und `$B -b projekte/drei_wesen/szenen_v2/<szene>.blend -P qa/szene_vermessen.py -- --aus <datei>.json`.
Referenzvideos und ihre Standbilder liegen aus Urheberrechtsgründen **nicht** im öffentlichen Repository.

**Was eine prüfende KI besonders kontrollieren sollte:** (1) ob die Messverfahren (Einzeltest der Umgebung, kalibrierte Toleranzen, Kontakt-Ton,
Gesichtsgrenzen) das messen, was sie behaupten; (2) ob „bestanden“-Ergebnisse durch zu weite Grenzen zustande kommen; (3) ob die Demo-Kette ohne
Handeingriff läuft (Commit `6f563aa`, Ordner `projekte/demo_automatik/ausgabe`); (4) ob v1/v2 unverändert sind (`video.mp4` MD5 `862bd571…`,
`video_v2.mp4` MD5 `f411208e…`); (5) ob die Fingerabdrücke der Figuren gleich geblieben sind (`skripte/09`).
