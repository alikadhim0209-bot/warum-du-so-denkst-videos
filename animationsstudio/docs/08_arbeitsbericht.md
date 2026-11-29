# 08 · Arbeitsbericht – alles, was in diesem Projekt gemacht wurde

Stand: 29.11.2026 · Repository `alikadhim0209-bot/warum-du-so-denkst-videos` (öffentlich) · Branch `ccr-228fa3e2-1dl3xu` · Ordner `animationsstudio/`
Verfasser: Claude (KI-Assistent), in einer Claude-Code-Sitzung in der Cloud

**Wofür dieser Bericht ist.** Er ist für eine KI geschrieben, die prüfen soll, ob die Arbeit richtig gemacht wurde. Er nennt jeden Auftrag des Nutzers, was daraufhin entstanden ist, wo es liegt und wie es geprüft wurde. Ebenso offen steht hier, was **nicht** erledigt ist, wo ich ohne Rückfrage entschieden habe und welche Fehler mir unterlaufen sind.

**Regeln dieses Berichts**

- Zahlen stammen aus den genannten Dateien, vor allem aus den Messberichten unter `qa/berichte/`. Wo etwas geschätzt ist, steht „geschätzt“.
- Ich kann Ton nicht hören. Videos sehe ich nur als Einzelbilder. Urteile über Klang und Wirkung sind deshalb Messungen, keine Höreindrücke.
- Arbeitsumgebung: Linux-Container mit 4 CPU-Kernen, **ohne Grafikkarte**; Blender 5.2.5 LTS im Hintergrundmodus.
- Dieser Bericht stammt von der KI, deren Arbeit geprüft wird. Bitte gegen die genannten Dateien prüfen, nicht nur gegen diesen Text.

---

## 1. Kurzfassung

- **Fundament eines Animationsstudios in Blender:** Python-Paket `studio/` (18 Module), 8 Skripte, 10 Bibliotheken (9 davon befüllt), Qualitätsprüfung mit Selbsttest. Entstanden auf den großen Auftrag des Nutzers (Teil 1–6).
- **Analyse der Referenzvideos in 17 Punkten** – aber nur von **3 der 6** genannten Videos, weil nur drei hochgeladen waren.
- **Hauptfigur** mit 5 Outfits; **drei Monster** (Mittagsfrau, Krampus, Nachtkrapp) mit ausgearbeiteten Gesichtern, riesigen Augen mit kleiner Pupille, Skelett und eigenen Bewegungen.
- **Kurzfilm „Drei Wesen“** (30 s, 1080 × 1920, 30 Bilder/s) mit kostenloser Erzählstimme, Ton und Untertiteln. Er besteht die Endabnahme gegen die Referenzen mit **0 Fehlern und 1 Hinweis**. Die erste Fassung war mit 5 Fehlern durchgefallen.
- **Nicht erreicht:** das Langfristziel „Geschichte rein, Video raus“. Das Bauskript des Films ist von Hand geschrieben; die Stufen 4–7 des Plans sind offen.

---

## 2. Ausgangslage vor dem großen Auftrag

Vorher gab es ein 2D-System, den Befehl `/horror` (`.claude/skills/horror/`). Es baut Szenen als SVG, rendert sie mit Chromium, holt die Stimme von ElevenLabs („Vincent Crowe“) und berechnet Musik und Effekte selbst (`tools/sfx.py`). Damit entstand ein Mittagsfrau-Video **ohne Stimme**, weil das ElevenLabs-Guthaben bis 24.12.2026 aufgebraucht war (Commit `fc205b7`).

Der Nutzer war damit nicht zufrieden („Ich will es noch besser haben“) und schickte den großen Auftrag. Die spätere Messung bestätigt das: Endabnahme des alten Videos **durchgefallen, 5 Fehler, 7 Hinweise** (`qa/berichte/eigen_mittagsfrau_endabnahme.md`, Auswertung in `docs/07_lueckenanalyse.md`).

---

## 3. Die Aufträge des Nutzers und was daraus wurde

| # | Auftrag (Zitat oder sinngemäß) | Ergebnis | Commits |
|---|---|---|---|
| A1 | Großer Auftrag „Projekt: Aufbau eines professionellen 3D-Animationsstudios“: Teil 1 Analyse aller sechs Videos in 17 Punkten · Teil 2 Style-Bible mit 13 Teilstilen · Teil 3 Blender-Architektur mit 10 Bibliotheken, Ordnern, Namen · Teil 4 9:16, 1080 × 1920, 30 fps, optional 60 · Teil 5 Qualitätssicherung für 11 Fehlerklassen mit Bericht je Stufe · Teil 6 **noch kein komplettes Video**, erst Fundament, Programme, Plan und erste Blender-Python-Dateien · dazu Arbeitsregeln | Fundament, siehe Abschnitt 4 | `747d147`, `f5e0e56` |
| A2 | „Jetzt gib dem Charakter einfach nur andere Klamotten und zeig mir, wie die Monster aussehen.“ | Kleiderschrank mit 5 Outfits, drei Monster, Bilder | `962ad1a` |
| A3 | „Gib mal den beiden Viechern, den Monstern, immer so ein bisschen mehr Gesichtszüge, also so Augenringe, Falten …“ | Augenringe, Tränensäcke, Falten, eigene Merkmale; feste Regel | `962ad1a` |
| A4 | „Und Augen immer so offen, Pupille klein, so riesige Augen … Beim ersten zum Beispiel ist es super bei der blonden Frau.“ | riesige, weit offene Augen mit kleiner Pupille bei allen Monstern; feste, geprüfte Regel | `3dfccbb` |
| A5 | „Bist du fertig?“ | Stand berichtet, vier offene Entscheidungen genannt | – |
| A6 | „Schick mir das Video mal hier …“ (abgebrochen), dann: „Ja, mach die beweglich und mach daraus ein Video mit einer kostenlosen Stimme. Mach mal so 30 Sekunden Video.“ | Skelette und Bewegungen, kostenlose Stimme, 30-Sekunden-Film | `806207e`, `02598ec`, `1295711` |
| A7 | „Weiter“ | Film fertig gerendert, gemessen, überarbeitet; Stimme aus Lizenzgründen getauscht | `c437f43` |
| A8 | „Kannst du mir alles schreiben, was du bis jetzt gemacht hast …“ | dieser Bericht; dabei zwei nicht nachgeprüfte Skripte nachgeprüft (Abschnitt 9) | Commit dieses Berichts |

Teil 6 von A1 („noch kein komplettes Video“) galt für den ersten Schritt. Der Film entstand später, weil der Nutzer ihn in A6 ausdrücklich verlangt hat.

---

## 4. Der große Auftrag (A1), Anforderung für Anforderung

| Teil | Anforderung | Umsetzung | Nachweis | Stand |
|---|---|---|---|---|
| 1 | Analyse aller **sechs** Videos in 17 Punkten; Erkennbares von Geschätztem trennen; sagen, was nicht analysierbar ist; nichts erfinden | 17 Punkte für die **drei** vorhandenen Videos (Pocong, Hachishakusama, Teke Teke). Jede Aussage ist als gemessen (g) oder geschätzt (s) markiert. Eigener Abschnitt „Was ich nicht leisten konnte“: Ton nicht hörbar, Art der Effekte nur erschlossen, Mimik nur in Stichproben (rund 13 s), Korn nicht von Kompression trennbar, Herstellungsprogramm unbekannt | `docs/01_referenzanalyse.md`; Messwerkzeuge `qa/videometrik.py`, `qa/audiometrik.py`; Messdaten `docs/messdaten/` | **teilweise:** 3 von 6 Videos. Um die anderen drei habe ich gebeten, sie kamen nicht |
| 2 | gemeinsame Style-Bible mit 13 Teilstilen | 13 Abschnitte (Charakter, Modellierung, Animation, Umgebung, Objekte, Fahrzeuge, Kamera, Licht, Material, Farbe, Ton, Schnitt, Technik), mit (g)/(s); dazu ein maschinenlesbares Stilprofil | `docs/02_style_bible.md`, `studio/stile/folklore_horror.json` | erfüllt |
| 3 | modulare Blender-Python-Architektur, 10 Bibliotheken, Ordnerstruktur, Namenssystem | Bühnenkonzept, Paket `studio/`, Skripte `skripte/00–07`, 10 Bibliotheken unter `bibliothek/` mit Manifest und Fingerabdrücken, Namenssystem mit Präfixen (`CH_`, `RG_`, `FA_`, `AN_`, `PR_`, `EN_`, `MA_` …), das jede Szenenprüfung kontrolliert | `docs/03_blender_architektur.md` | Architektur erfüllt; Bibliotheken unterschiedlich weit (Tabelle unten) |
| 4 | 9:16, 1080 × 1920, 30 fps, optional 60 | festgelegt in `studio/konfig.py`, geprüft in jeder Szene („Technik“); 60 fps als Funktion `szene.setze_bildrate()` | Film: 1080 × 1920, 30 fps, 900 Bilder (ffprobe) | 30 fps erfüllt; **60 fps nie gerendert** |
| 5 | Qualitätssicherung für 11 Fehlerklassen, Bericht je Produktionsstufe | Szenenprüfung (heute 11 Prüfungen), Selbsttest mit eingebauten Fehlern (heute 30 von 30 erkannt), Prüfung der gerenderten Bilder, Verständlichkeit der Stimme, Endabnahme gegen Referenzbereiche | `docs/04_qualitaetssicherung.md`, `qa/berichte/` | 8 Klassen geprüft und getestet, 2 teilweise, 1 offen (Tabelle unten) |
| 6 | **kein** komplettes Video; erst Analyse, Style-Bible, Architektur, Bibliotheken, Programme und Erweiterungen, Plan, erste Blender-Python-Dateien; Ergebnisse als Dateien | so umgesetzt: Testszene „Stilprobe“ und 3,5-Sekunden-Bewegungstest statt Video | `docs/05_programme_und_erweiterungen.md`, `docs/06_implementierungsplan.md`, `projekte/_stilprobe/` | erfüllt |
| Regel | gründlich arbeiten; nichts Unverfügbares als vorhanden darstellen | Grenzen stehen in `docs/01` (Abschnitt 1), `docs/04` (Abschnitt 7), `docs/05` (Abschnitt 5), `docs/07` und hier in Abschnitt 10 | – | nach meinem Urteil erfüllt – bitte prüfen |
| Regel | wiederverwendbare Komponenten | Paket, Bibliotheken, Schauplätze, Bewegungen, Werkzeuge; der Film setzt sich daraus zusammen | – | erfüllt |
| Regel | kostenlose Werkzeuge bevorzugen | Blender, ffmpeg, Python, Piper, faster-whisper, Demucs – alle kostenlos. ElevenLabs (kostenpflichtig) im Studio nicht benutzt | `docs/05` | erfüllt |
| Regel | jeden manuellen Schritt genau erklären | Weg A (Cloud, nichts zu tun) und Weg B (eigener PC) Schritt für Schritt | `docs/05`, Abschnitt 4 | erfüllt |
| Regel | fehlende Informationen erfragen | vier Fragen gestellt (`docs/06`, „Entscheidungen“) | – | beantwortet ist nur die Stimme („kostenlos“); sonst gelten meine Empfehlungen |
| Ziel | langfristig: Geschichte und Skript rein → Storyboard, Szenen, Figuren, Umgebungen, Animation, Kamera, Stimme, Effekte, fertiges Video | Stufenplan 0–7. Werkzeuge für Stimme, Ton und Zusammenbau existieren; das Bauskript eines Films ist noch Handarbeit | `docs/06_implementierungsplan.md` | **nicht erreicht** |

**Grundsatzentscheidung, die geprüft werden sollte.** Der Auftrag spricht von einem „3D-Animationsstudio“. Die Messung zeigte: Die Referenzen sind keine 3D-Animationen, sondern flache Papierfiguren (Cutout-Stil, `docs/01`, Abschnitt 2). Gebaut habe ich deshalb **flache Papierformen auf einer echten 3D-Bühne** – mit echter Kamera, echtem Licht und Tiefenstaffelung. Die Frage „Papierfiguren oder plastische 3D-Figuren?“ habe ich dem Nutzer vorgelegt. Sie ist unbeantwortet.

**Die 10 Bibliotheken heute** (Einzelheiten in `docs/03`, Abschnitt 3):

| # | Bibliothek | Inhalt | Stand |
|---|---|---|---|
| 1 | Charaktere | Hauptfigur mit 5 Outfits; 3 Monster mit Skelett | Grundstein |
| 2 | Gesichtsanimation | 7 Ausdrücke aus 19 Gesichtselementen (kein Lippen-Sync – den hat der Stil nicht) | Grundstein |
| 3 | Bewegungen | 18: 5 der Hauptfigur, 13 der Monster | Grundstein |
| 4 | Objekte | Laterne, Zaun | Anfang |
| 5 | Fahrzeuge | leer | geplant |
| 6 | Umgebungen | Haus, Baum, Gras; im Code 5 fertige Schauplätze | Grundstein |
| 7 | Materialien | 67 Materialien, 2 Knotengruppen | Grundstein |
| 8 | Kamerapresets | 10, aus den Messwerten | Grundstein |
| 9 | Beleuchtung | 6 Lichtstimmungen, 2 Lampen | Grundstein |
| 10 | Sound | Mischwerkzeug, 16 Effektarten, 5 Atmos – alles berechnet, nichts aufgenommen | Anfang |

**Die 11 Fehlerklassen heute** (Einzelheiten in `docs/04`, Abschnitt 2):

| # | Fehler | Stand |
|---|---|---|
| 1 | veränderte Gesichter | Fingerabdruck, Augen- und Mundregeln; bei Monstern Augen- und Faltenregeln – getestet |
| 2 | inkonsistente Kleidung | Fingerabdruck je Outfit – getestet |
| 3 | falsche Proportionen | Messung gegen Stilprofil – getestet |
| 4 | fehlerhafte Bewegungen | Gelenkgrenzen, Gleiten ohne Schritte – getestet |
| 5 | schwebende Objekte | getestet |
| 6 | unnatürliche Animationen | **teilweise** – Ruckeln und Beschleunigung werden nicht geprüft |
| 7 | fehlerhafte Kamerabewegungen | getestet; dazu Bildaufbau „kein Gesicht unter der Schrift“ |
| 8 | flackernde Materialien | getestet; Grenzwert im Video vorläufig |
| 9 | fehlende Schatten | getestet |
| 10 | unsynchrone Lippen | **offen.** Der Stil hat keinen Lippen-Sync (gemessen). Die geplante Ersatzprüfung „Ausdruck am Stichwort“ ist nicht gebaut |
| 11 | fehlende oder falsche Sounds | **teilweise.** Lautheit, Stereo und Musikbett werden gemessen. Der Abgleich „jede Effekt-Marke hat ein Tonereignis“ ist nicht gebaut; im Film entstehen die Tonereignisse direkt aus dem Bauskript |

---

## 5. Die Folgeaufträge im Einzelnen

### 5.1 Kleiderschrank und Monster (A2)

- **Kleiderschrank** (`studio/figur.py`): Outfits `rotkapuze` (Standard), `regen`, `ringel`, `kappe`, `klassik`. Körper und Gesicht bleiben gleich, nur die Kleidung wechselt. Je Outfit steht ein Fingerabdruck im Manifest. Bild: `docs/bilder/B04_kleiderschrank.png` (`skripte/06_kleiderschrank.py`).
- **Monster** (`studio/monster.py`): Mittagsfrau, Krampus, Nachtkrapp – jedes in einer passenden Szene mit der Hauptfigur als Maßstab (`skripte/07_monsterblatt.py`). Bilder: `docs/bilder/B05_monster_uebersicht.jpg`, `docs/bilder/M_*.jpg`.

### 5.2 Gesichtszüge (A3)

- Bausteine `augenringe()` und `kraehenfuesse()`, dazu Stirn-, Zornes- und Nasolabialfalten.
- Je Monster ein eigenes Merkmal: Krampus genähte Narbe und Warzen, Nachtkrapp rissige Haut um die Augen und Zähne im Schnabel, Mittagsfrau Risse in der Haut.
- Regel in der Style-Bible: „Gesichtszüge immer ausgearbeitet … Ein glattes Monstergesicht gilt als unfertig.“

### 5.3 Augenregel (A4)

- Bei allen Monstern ist der Augapfel rundum sichtbar, mit roten Adern. Gemessen: Augenradius 0,26 / 0,29 / 0,24 der halben Gesichtsbreite, Pupille 0,24 / 0,19 / 0,17 des Irisradius (Mittagsfrau / Krampus / Nachtkrapp). Die Mittagsfrau ist das Vorbild.
- **Selbst entschieden:** Der Nachtkrapp hatte vorher leere Augenhöhlen. Er hat jetzt echte Augen, weil die Regel „immer“ gilt. Das habe ich dem Nutzer gesagt.
- Die Regel steht als Zahlen im Stilprofil (Abschnitt `monster`) und wird von der Prüfung „Monster“ in `studio/pruefung.py` nachgemessen: Größe, Öffnung, Iris, Pupille, Rundheit, verdeckter Anteil, Augenringe, Faltenlinien, Fingerabdruck, Schatten, Bodenkontakt. Der Selbsttest bekam 11 Monster-Fehlerfälle dazu.
- Auch im 2D-System `/horror`: Pupillengröße einstellbar (Standard 0,22), Regel in `SKILL.md`.

### 5.4 Bewegliche Monster und 30-Sekunden-Film (A6, A7)

**Skelette** (`studio/monster.py`). Jedes Monster ist ein Skelett `RG_<Name>`, jedes flache Teil hängt starr an einem Knochen. Knochen: Mittagsfrau 7 (u. a. Arme, Haar), Krampus 10 (u. a. Beine, Glocken, Zunge), Nachtkrapp 9 (u. a. Flügel, Schwanz). Ein eigener Knochen „blick“ trägt Iris und Pupille beider Augen. Das Aussehen ist unverändert: Die Fingerabdrücke nach dem Umbau sind identisch mit denen davor.

**Bewegungen** (`studio/monsterbewegung.py`, gespeichert in der Bibliothek):

| Monster | Gangart (Schleife) | Gesten |
|---|---|---|
| Mittagsfrau | Schweben – pendelt wie an einem Faden | Kopfneigen, Sichelheben |
| Krampus | Stehen, Stampfen | Drohen (Rute schütteln), Zungenschlag |
| Nachtkrapp | Stehen, Hüpfen | Kopfruck, Kopfzucken (für Großaufnahmen), Picken, Schwingen |

Dazu eine Blicksteuerung: Der Blick springt ruckartig, die Monster blinzeln nie.

**Schauplätze** (`studio/schauplatz.py`): Dorfstraße, Kornfeld, Winterhof, Gasse und als erster Innenraum ein Kinderzimmer. **Eigenbewegung** (`studio/leben.py`): wogendes Korn und Gras, fallender Schnee, treibender Staub, ziehender Nebel, flackerndes Licht.

**Kostenlose Stimme** (`werkzeuge/stimme_piper.py`). Installiert ist Piper 1.8; fünf deutsche Stimmen wurden geladen und vermessen. Jeder Satz wird einzeln gesprochen und zwei Halbtöne tiefer gestellt; die Zeit jedes Wortes misst faster-whisper nach. Mit `--zeitplan` lässt sich die Stimme eines fertigen Films tauschen, ohne neu zu rendern. Den Text (56 Wörter, 9 Sätze) habe ich selbst geschrieben, der Nutzer hatte keinen vorgegeben.

**Film** (`projekte/drei_wesen/`, Bauanleitung in `LIES_MICH.md`):

- **Bauskript** `bauen.py` mit fünf Szenen. Schnitte, Gesten und Kamerasprünge hängen an den gemessenen Wortzeiten. Jede Bewegung meldet ihr Tonereignis (Schritt, Klopfen, Einschlag …).
- **Tonmischung** `werkzeuge/tonmischung.py`: Moll-Drone mit geregeltem Bassanteil und Spannungskurve, Atmo je Szene, 16 Effektarten (36 Ereignisse), Musik und Effekte weichen unter der Stimme, fast mono, Endlautheit −16,4 LUFS.
- **Zusammenbau** `werkzeuge/zusammenbau.py`: Karaoke-Untertitel nach Referenzmaß (Source Sans 3 Bold, Textmitte bei 80,6 % der Bildhöhe, höchstens 3 Wörter, gesprochenes Wort in der Akzentfarbe), Namenstafeln für die Monster, Abblenden 4 + 4 Bilder bis auf 25 % Helligkeit, Schlussblende.

**Verlauf:**

1. **Fassung 1** (Stimme `thorsten-high`): 900 Bilder in 66 Minuten gerendert. Endabnahme **durchgefallen: 5 Fehler, 5 Hinweise** – zu viele Kamerasprünge, zu viele und zu kurze Einstellungen, Zoom in jeder Einstellung, Musik in Sprechpausen zu laut. Der Bericht bleibt erhalten: `qa/berichte/drei_wesen_fassung1_endabnahme.md`.
2. **Fassung 2:** drei statt sechs Kamerasprünge, Einstellungen ohne Zoom, leisere Mischung um die Stimme, flackerndes Licht; 669 Bilder neu (50 min). Endabnahme: 3 Fehler. Alle drei kamen von Kopfrucken des Raben in der extremen Großaufnahme, die das Messwerkzeug als harte Schnitte las – das ganze Bild verschob sich dabei.
3. **Endfassung:** In der Großaufnahme ersetzt die kleine Geste „Kopfzucken“ (5° statt 15°) den Kopfruck; 76 Bilder neu (6 min). Endabnahme: **bestanden, 0 Fehler, 1 Hinweis**.
4. **Stimmentausch** nach der Lizenzprüfung (Abschnitt 6, Punkt 3): `thorsten-medium` statt `thorsten-high`, ohne neues Rendern. Die Satzgrenzen weichen höchstens 0,01 s ab, einzelne Wörter höchstens 0,12 s. Endabnahme erneut: 0 Fehler, 1 Hinweis.

**An den Nutzer geschickt, in dieser Reihenfolge:** Übersicht der Einstellungen (Zwischenstand) · 9-Sekunden-Vorschau (Fassung 1, `thorsten-high`) · Fassung 1 · Fassung mit Kopfzucken (`thorsten-high`) · Endfassung (`thorsten-medium`). Ich habe ihn gebeten, nur die letzte Datei zu verwenden.

---

## 6. Entscheidungen, die ich ohne Rückfrage getroffen habe

1. **Papierfiguren auf einer 3D-Bühne** statt plastischer 3D-Figuren (Abschnitt 4). Dem Nutzer vorgelegt, unbeantwortet; die Arbeit lief mit meiner Empfehlung weiter.
2. **Der Nachtkrapp bekam echte Augen** statt leerer Höhlen, weil die Augenregel „immer“ gilt.
3. **Stimme:** Zuerst `de_DE-thorsten-high` – sie hatte im Vergleich von fünf Stimmen das beste Messergebnis. Danach Tausch auf `de_DE-thorsten-medium`. Grund: Laut Modellkarte ist `thorsten-high` aus der englischen Stimme „lessac“ weitertrainiert, deren Daten unter einer Forschungslizenz stehen. `thorsten-medium` ist durchgehend CC0 (Datensatz Thorsten-Voice CC0, Grundmodell „rdh“ CC0). Das ist meine Lesart der Modellkarten, keine Rechtsberatung. **Mein Fehler:** Die Lizenz hätte ich vor der ersten Auslieferung prüfen müssen. Die Lizenzen aller fünf geladenen Stimmen stehen in `docs/05`, Abschnitt 1.
4. **Renderqualität „sendung“:** EEVEE mit 8 statt 16 Samples (Stufe „final“), um die Renderzeit ohne Grafikkarte etwa zu halbieren – gemessen 4,2–4,8 statt 7,9–9,7 Sekunden je Bild. Ein Vergleich an vergrößerten Bildausschnitten zeigte kaum Unterschiede an Kanten. Trotzdem eine Abweichung von der eigenen Endqualität.
5. **Geschichte und Text des Films** habe ich erfunden (die Großmutter erzählt von drei Wesen; am Ende klopft der Rabe ans Fenster). Die Herkunftsangaben auf den Namenstafeln stammen aus allgemeinem Sagenwissen, nicht aus einer Recherche.
6. **Endabnahme für Kurzfilme:** Die Zählwerte der Referenzen (Szenen, Schnitte, Sprünge, Einstellungen, Wackler) habe ich linear von rund 176 s auf 30 s umgerechnet. Das ist meine eigene Methode; ob ein Kurzfilm dieselbe Dichte haben sollte, ist nicht belegt.
7. **Akzentfarbe der Untertitel** #fdd264 (in Referenz 1 gemessen), Schluss mit Kamerasprung auf die Augen und Herzschlag – Dramaturgie meine Wahl.
8. **Datenschutz und Urheberrecht im öffentlichen Repository:** Standbilder der Referenzvideos und deren Erzähltext liegen nicht im Repository, nur Messwerte und eigene Bilder.

---

## 7. Fehler, die ich gemacht und korrigiert habe

### Beim Fundament

- Die Augen der Figur waren unsichtbar: Die Namensfunktion entfernte Punkte aus Teilnamen → Bereinigung je Namensteil.
- Teile verrutschten beim Binden an Knochen; in Cycles entstanden Schraffuren → nur die Eltern-Inverse setzen, Lagen im Abstand von 1 cm.
- Lichtleck in Cycles durch leuchtendes Papier → Leuchten nur für Kamerastrahlen.
- verzerrter Lichtkegel → Gitter statt Trapez.
- Aus der Bibliothek geladene Teile behielten Tageslicht (doppelte Szenenlicht-Gruppe) → Duplikate auflösen, dazu eine Prüfung.
- Der Bewegungstest benutzte alte Bilder → Ordner wird vorher geleert.
- Der Selbsttest erkannte „verzerrte Figur“ nicht → Fehler als Schlüsselbild eingebaut.
- dunkler Keil im Haar → feste Normale, Haar aus konvexen Teilen.
- Die automatische Proportionsmessung lieferte einen Kopf von 0,60 der Körperhöhe (Fehler in der Bildzerlegung) → von Hand nachgemessen: 0,41.
- Effekte auf der fertigen Mischung zu zählen war sinnlos → Stimme vorher mit Demucs abgetrennt.
- Die alte Stil-Bibel des 2D-Systems hatte drei falsche Angaben (Abblende 0,45 s, deutliches Korn, keine Kamerasprünge) → korrigiert.

### Bei den Monstern

- Nach Sichtprüfung einzeln korrigiert: Kornfeld sah aus wie Berge, Sichel zu dünn, Hals vor dem Kleid, Staub vor den Gesichtern, Bart vor der Zunge, Nachtkrapp zu dunkel, Kind am Bildrand abgeschnitten, Lagen von Monster und Kind kreuzten sich, Streifen-Outfit ohne sichtbare Streifen.
- Der Schnabelansatz des Nachtkrapp verdeckte die neuen Augen → Augen versetzt.

### Beim Film

- Beim ersten Zusammenbau lagen Köpfe unter den Untertiteln → alle Kameras gesenkt (Boden bei rund 75 % der Bildhöhe), Rendern abgebrochen und neu gestartet, neue Prüfung „Bildaufbau“ mit Selbsttestfall.
- Fassung 1 war zu hektisch geschnitten (Endabnahme) → Fassung 2.
- Der Kopfruck in der Großaufnahme wirkte wie Schnitte → „Kopfzucken“.
- Effekte überdeckten stellenweise die Stimme (Messung je Wort) → Effekte, Atmo und Finale leiser; Effekte weichen unter der Stimme.
- Die Stimmlizenz habe ich erst nach der Auslieferung geprüft → Stimme getauscht.
- Zwei geänderte Skripte (03 Stilprobe, 07 Monsterblatt) hatte ich nicht neu ausgeführt, und drei Zahlen in der Dokumentation waren veraltet → beim Schreiben dieses Berichts nachgeholt (Abschnitt 9).

### Prüfregeln, die ich während der Produktion geändert habe

Das sollte eine prüfende KI besonders ansehen, weil es wie nachträgliches Verschieben der Messlatte aussehen kann. Jede Änderung mit Grund und Absicherung:

| Prüfung | Änderung | Grund | Absicherung |
|---|---|---|---|
| Monster: Augengröße | Messung in den eigenen Achsen der Teile statt in Weltachsen | ein geneigter Kopf verfälschte das Maß | Werte der Standfiguren unverändert (0,26 / 0,29 / 0,24) |
| Monster | Messung über bis zu 40 Bilder der Szene statt über eines | bewegte Teile können ein Auge kurz verdecken; das soll auffallen | Selbsttest: 11 Monsterfälle erkannt |
| Monster: Stand | „berührt irgendwann in der Szene den Boden“ statt „in jedem Bild“; die Mittagsfrau darf schweben | Hüpfen und Schweben sind Gangarten | Selbsttestfall „Monster 40 cm angehoben“ erkannt |
| Bewegungen: Gleiten | Fehler erst nach 5 Bildern hintereinander ohne Beinbewegung | beim Gehen kreuzen die Beine kurz die Mitte – Fehlalarm in Szene 1 | Selbsttestfall „Figur gleitet“ erkannt |
| Bildaufbau (neu) | Füße-Regel nur für Figuren auf der Spielebene; Bilder während eines Kamerasprungs zählen nicht; jedes 2. statt jedes 8. Bild | Fehlalarme: Rabe hinter dem Fenster; Kopf des Kindes wischt während eines 14-Bilder-Sprungs durchs Band, als gar kein Untertitel zu sehen war | Selbsttestfall „Kopf im Untertitelband“ erkannt |
| Bildfolge (neu) | Aussetzer nur, wenn die beiden Nachbarbilder einander gleichen | eine schnelle Bewegung (Bild 868) war als Aussetzer gemeldet | mit eingebautem Aussetzer, schwarzem, fehlendem und doppeltem Bild getestet – alle erkannt |
| Endabnahme | Option `--soll-dauer`, rechnet Zählwerte auf die Filmlänge um | die Referenzbereiche gelten für rund 176 s | Methode, siehe Abschnitt 6, Punkt 6 |

---

## 8. Messergebnisse der Endfassung

**Endabnahme** (`qa/berichte/drei_wesen_endabnahme.md`, Kurzfilm-Umrechnung auf 30 s): **bestanden mit 1 Hinweis.**

| Merkmal | Film | Referenz | Urteil |
|---|---|---|---|
| Auflösung, Bildrate, Dauer, Codec | 1080 × 1920, 30, 30,0 s, H.264 | Ziel | ok |
| Szenen | 7 | 4,9–6,1 | in Toleranz |
| typische Szenenlänge | 4,9 s | 3,9–6,0 s | im Bereich |
| harte Schnitte | 3 | 1,0–2,2 | in Toleranz |
| Dauer einer Abblende | 8 Bilder | 6–7 | in Toleranz |
| Kamerasprünge | 4 | 1,2–3,1 | in Toleranz |
| Kamera-Einstellungen | 10 | 6,1–8,0 | **Hinweis** |
| typische Dauer einer Einstellung | 2,4 s | 2,7–3,5 s | in Toleranz |
| Einstellungen mit Zoomfahrt | 78 % | 40–82 % | im Bereich |
| Helligkeit / dunkle Bilder | 86 / 28 % | 65–94 / 21–66 % | im Bereich |
| Detaildichte | 4,3 % | 2,9–5,0 % | im Bereich |
| Korn | 0,42 | 0,49–0,52 | in Toleranz |
| Helligkeitsleben ruhiger Einstellungen | 0,087 | 0,164–0,222 | in Toleranz (Grenzwert vorläufig) |
| Lautheit / Spitze | −16,4 LUFS / −1,5 dBTP | −17,2 bis −15,4 / höchstens −1 | im Bereich |
| Lautheitsumfang | 3,0 LU | 3,7–4,2 | in Toleranz |
| Stereo-Korrelation | 0,977 | 0,953–0,972 | in Toleranz |
| Musikbett in Sprechpausen | 5,2 dB unter der Stimme | 6,1–9,5 dB | in Toleranz |
| Bassanteil des Musikbetts | 70 % | 56–80 % | im Bereich |
| Sprechtempo / Pause nach Satz | 140,6 Wörter/min / 0,86 s | 141,8–143,2 / 0,79–0,86 s | in Toleranz / im Bereich |

**Zum einen Hinweis (10 Einstellungen):** Zwei davon sind Fehldeutungen des Messwerkzeugs. Es zählt das Ausbreiten der Flügel bei 15,8 s als Kamerasprung und das letzte Kopfzucken in der Großaufnahme bei 28,4 s als harten Schnitt. Gebaut sind 9 Einstellungen, 3 Kamerasprünge und 2 harte Schnitte. Auch 9 Einstellungen liegen noch über dem Referenzbereich von 6–8.

**Weitere Prüfungen**

| Prüfung | Ergebnis | Bericht |
|---|---|---|
| Szenenprüfung der fünf Szenen | alle bestanden | `qa/berichte/drei_wesen_sz0*.md` |
| gerenderte Bilder | 900 von 900, keine fehlenden, schwarzen oder springenden | `qa/berichte/drei_wesen_render.md` |
| Selbsttest der Prüfung | 30 von 30 eingebauten Fehlern erkannt | `qa/berichte/selbsttest.md` |
| Verständlichkeit | Spracherkennung versteht in der fertigen Mischung 54 von 56 Wörtern („im“ → „in“, „Nachtkrapp“ → „Nachtgrab“) | `qa/berichte/drei_wesen_verstaendlichkeit.json` |
| Stimme über Musik und Effekten | im Mittel 12,4 dB je Wort im Sprachband | `projekte/drei_wesen/ton_bericht.json` |
| Monster (Standbilder) | alle drei bestanden | `qa/berichte/monster_*.md` |

**Vergleich mit dem alten Mittagsfrau-Video:** steht in `docs/07_lueckenanalyse.md`, Abschnitt 6 – von 5 Fehlern und 7 Hinweisen auf 0 Fehler und 1 Hinweis. Ein 30-Sekunden-Film ist aber kein 175-Sekunden-Video; das ist dort ebenfalls vermerkt.

---

## 9. Nachprüfung beim Schreiben dieses Berichts

Beim Zusammentragen fiel auf, dass zwei Skripte geändert, aber nicht neu ausgeführt waren und drei Zahlen in der Dokumentation nicht mehr stimmten. Nachgeholt:

| Was | Ergebnis |
|---|---|
| `skripte/07_monsterblatt.py` (jetzt mit Skeletten und den neuen Schauplätzen) | läuft; alle drei Monster-Szenen bestanden; Augenmaße unverändert |
| Bibliothek: Monster aus `bibliothek/figuren/monster.blend` laden und prüfen | Skelette mit 7 / 10 / 9 Knochen, 67 / 74 / 62 Teile, 3 / 4 / 6 Bewegungen; Monsterprüfung bestanden, Fingerabdrücke stimmen |
| `skripte/03_stilprobe.py` (Kamera abgesenkt, damit die Figur über den Untertiteln steht) | läuft; Szene **bestanden mit 1 Hinweis**: In der halbnahen Einstellung stehen die Füße bei 78 % der Bildhöhe, erlaubt sind höchstens 77,5 %. Grenzfall, nicht korrigiert. Bilder `docs/bilder/B02_…` und `B03_…` neu erzeugt. Renderzeiten neu gemessen: EEVEE-Endqualität 8,8–9,7 s je Bild, Cycles 26–32 s (`projekte/_stilprobe/renderzeiten.json`) |
| Dokumentation | „17 Bewegungen“ → 18 (`README.md`), „Monster (12)“ → 13 (`docs/03`), Modulzahl ergänzt (`docs/06`) |

---

## 10. Bekannte Grenzen und offene Punkte

1. **Nur 3 von 6 Referenzvideos** sind analysiert.
2. **Ton:** nicht gehört, nur gemessen. Musik und Effekte sind berechnet, nicht aufgenommen; ob sie gut klingen, ist unbewiesen.
3. **Stimme:** freie Sprachsynthese. Ob sie lebendig genug klingt, muss ein Mensch beurteilen.
4. **Rechenzeit ohne Grafikkarte:** 30 s Film ≈ 66 min Rendern. Ein Video von 175 s bräuchte geschätzt 6,5 Stunden in der Qualität des Films (4,5 s je Bild) und 13,4 Stunden in Endqualität (`projekte/_stilprobe/renderzeiten.json`).
5. **Automatik fehlt:** Von der Geschichte zum Video gibt es noch keinen durchgehenden Weg (Stufen 4–7). Das Bauskript des Films ist Handarbeit.
6. **Es fehlen** Fahrzeuge, Nebenfiguren, Inserts (Handy, Notizblatt …), das Legenden-Segment und die volle Titelkarte mit Gefahrenleiste.
7. **Helligkeitsleben** 0,087 – weiter unter dem Referenzbereich 0,164–0,222 (in Toleranz, Grenzwert vorläufig). Es fehlen Rauch, flackernde Fenster, Partikel in Innenräumen.
8. **Abblende:** gemessen 8 Bilder, Referenz 6–7. Die eigene Vorgabe „4 + 4 Bilder“ passt nicht ganz zum gemessenen Bereich (in Toleranz).
9. **Fehlerklasse 10** offen, **6 und 11** teilweise.
10. **Die Grenzwerte der Endabnahme** beruhen auf nur 3 Referenzen.
11. **Lizenzen:** Stimmen nach Modellkarten beurteilt, keine Rechtsberatung. Klänge selbst berechnet, Schriften unter OFL.
12. **60 fps** sind vorgesehen, aber nie gerendert.
13. **Stilprobe:** besteht mit einem Hinweis (Füße bei 78 % statt höchstens 77,5 % der Bildhöhe in der halbnahen Einstellung).
14. **Nicht im Repository**, weil jederzeit neu erzeugbar: die Szenendateien des Films (`.blend`), die 900 Einzelbilder, die Tonmischung `ton.wav`.

---

## 11. Offene Entscheidungen des Nutzers

Aus `docs/06_implementierungsplan.md`:

1. Papierfiguren auf 3D-Bühne (wie die Referenzen) oder plastische 3D-Figuren?
2. Rendern weiter in der Cloud oder auf einem eigenen PC mit Grafikkarte?
3. Die drei fehlenden Referenzvideos hochladen?
4. Stimme: „Thorsten medium“ behalten oder für ganze Videos ElevenLabs (ab 24.12.)?

---

## 12. So prüft man nach

Alles liegt öffentlich unter
`https://github.com/alikadhim0209-bot/warum-du-so-denkst-videos/tree/ccr-228fa3e2-1dl3xu/animationsstudio`

**Zuerst lesen:** `README.md` → `docs/01`–`docs/07` → `projekte/drei_wesen/LIES_MICH.md` → die Berichte unter `qa/berichte/`.

**Selbst ausführen** (aus dem Ordner `animationsstudio`; Blender 5.2 LTS; Python 3 mit `numpy`, `scipy`, `opencv-python-headless`, `faster-whisper`, `piper-tts`):

```bash
B=blender   # Pfad zu Blender 5.2 LTS
$B -b --factory-startup -P skripte/05_pruefung_selbsttest.py              # erwartet: 30 von 30
$B -b --factory-startup -P skripte/07_monsterblatt.py                     # erwartet: alle drei bestanden
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --standbilder  # erwartet: fünf Szenen bestanden
python qa/videometrik.py projekte/drei_wesen/video.mp4 --out qa/berichte --tag pruefung
python qa/audiometrik.py projekte/drei_wesen/video.mp4 --out qa/berichte --tag pruefung --woerter projekte/drei_wesen/wortzeiten_messung.json
python qa/stilvergleich.py qa/berichte/pruefung --soll-dauer 29.5 30.5   # erwartet: bestanden mit 1 Hinweis
python qa/verstaendlichkeit.py projekte/drei_wesen --ton video.mp4         # erwartet: 54 von 56
```

---

## Anhang A – Commits auf dem Branch

| Commit | Inhalt |
|---|---|
| `38bce20`, `3af8da1`, `fc205b7` | 2D-System `/horror`, Standardstimme, Mittagsfrau-Video ohne Stimme (vor dem großen Auftrag) |
| `747d147` | Studio: Messwerkzeuge, Paket, Bibliotheken, Stilprobe |
| `f5e0e56` | Dokumentation, Qualitätssicherung, Figurenblatt, Endabnahme |
| `962ad1a` | Kleiderschrank der Hauptfigur und drei Monster (mit Gesichtszügen) |
| `3dfccbb` | Augenregel der Monster, Prüfung „Monster“ |
| `806207e` | bewegliche Monster, Schauplätze, kostenlose Stimme, Ton, Zusammenbau |
| `02598ec` | Stimme tauschen ohne neues Rendern (`--zeitplan`) |
| `1295711` | Fassung 1 gemessen und verworfen, Fassung 2 in Arbeit |
| `c437f43` | Endfassung des Films, Stimmentausch aus Lizenzgründen |
| dieser Commit | Arbeitsbericht, Nachprüfung der Skripte 03 und 07, Zahlen in der Doku |

## Anhang B – Endabnahme der drei Fassungen

| | Fassung 1 | Fassung 2 | Endfassung |
|---|---|---|---|
| Ergebnis | durchgefallen | durchgefallen | **bestanden mit Hinweisen** |
| Fehler | 5: Kamerasprünge 7, Einstellungen 14, Einstellungsdauer 1,3 s, Zoom in 100 % der Einstellungen, Musik in Pausen nur 2,0 dB unter der Stimme | 3: Szenen 9, harte Schnitte 5, Einstellungen 12 – alle durch die Kopfrucke in der Großaufnahme | 0 |
| Hinweise | 5: Szenen, harte Schnitte, Wackler, Helligkeitsleben, Lautheitsumfang | 2: Einstellungsdauer, Helligkeitsleben | 1: Einstellungen 10 |
