# 04 · Qualitätssicherung

Stand: 29.11.2026

Grundsatz: **Geprüft wird gemessen, nicht nach Gefühl.** Jede Produktionsstufe endet mit einem Bericht als Markdown und JSON unter `qa/berichte/`. Fällt eine Prüfung durch, liefert das Skript den Rückgabewert 1 – so kann die Produktion später automatisch anhalten.

---

## 1. Die Werkzeuge

| Werkzeug | Prüft | Braucht | Stand |
|---|---|---|---|
| `skripte/00_umgebung_pruefen.py` | Rechner: Blender-Version, Render-Engines mit Zeitmessung, ffmpeg, Schriften | Blender | ausgeführt ✅ |
| `studio/pruefung.py` über `skripte/04_szene_pruefen.py` | eine Blender-Szene (11 Prüfungen, siehe unten) | Blender | ausgeführt ✅ |
| `skripte/05_pruefung_selbsttest.py` | die Prüfung selbst: baut 30 Fehler ein und kontrolliert, ob sie gefunden werden | Blender | ausgeführt ✅ |
| `qa/videometrik.py` | fertiges Video: Schnitt, Kamera, Helligkeit, Detaildichte, Korn, Helligkeitsleben | Python, ffmpeg | ausgeführt ✅ |
| `qa/audiometrik.py` | Tonspur: Lautheit, Stereo, Sprache, Musikbett, Stille-Löcher | Python, ffmpeg | ausgeführt ✅ |
| `qa/stilvergleich.py` | Endabnahme: Messwerte gegen die Referenzbereiche (`qa/referenzbereiche.json`); mit `--soll-dauer` auch für Kurzfilme | Python | ausgeführt ✅ |
| `qa/bildfolge_pruefen.py` | gerenderte Einzelbilder vor dem Zusammenbau: fehlende, schwarze, einfarbige und stehende Bilder, Aussetzer (ein Bild weicht von beiden Nachbarn ab) | Python, OpenCV | ausgeführt ✅, mit eingebauten Fehlern getestet |
| `qa/verstaendlichkeit.py` | Spracherkennung hört die fertige Mischung und vergleicht Wort für Wort mit dem Text – ein Wort, das in der Mischung verloren geht, zeigt zu laute Musik oder Effekte an | Python, faster-whisper | ausgeführt ✅ |

---

## 2. Die elf Fehlerklassen und wie sie erkannt werden

| # | Fehler | Erkennung | Wo | Stand |
|---|---|---|---|---|
| 1 | Veränderte Charaktergesichter | Fingerabdruck über Form und Farbe aller Figurenteile gegen `bibliothek/manifest.json`; dazu Regeln: mindestens ein Auge sichtbar, genau ein Mund. Monster: derselbe Fingerabdruck, dazu die Augen- und Faltenregeln der Style-Bible | Szenenprüfung „Figuren“, „Monster“ | getestet ✅ |
| 2 | Inkonsistente Kleidung | derselbe Fingerabdruck (jede Umfärbung oder Formänderung ändert ihn) | Szenenprüfung „Figuren“ | getestet ✅ |
| 3 | Falsche Körperproportionen | Kopf, Oberteil, Beine werden an der Figur nachgemessen und mit dem Stilprofil verglichen; ungleichmäßige Skalierung wird abgelehnt | Szenenprüfung „Figuren“ | getestet ✅ |
| 4 | Fehlerhafte Bewegungen | Gelenkwinkel über alle Bilder gegen Grenzwerte (Monster bringen ihre Grenzen im Skelett mit); Figur, die sich über fünf Bilder fortbewegt, ohne die Beine zu bewegen | Szenenprüfung „Bewegungen“ | getestet ✅ |
| 5 | Schwebende Objekte | Unterkante jedes stehenden Objekts gegen den Boden (Toleranz 3 cm, Monster 5 cm), auch eingesunkene Objekte | Szenenprüfung „Schwebende Objekte“, „Monster“ | getestet ✅ |
| 6 | Unnatürliche Animationen | Schrittfrequenz wird aus Weg und Schrittlänge berechnet (Füße rutschen nicht); im fertigen Video: Kennzahlen gegen Referenz | `bewegung.laufe()`, Endabnahme | teilweise ✅ – Ruckeln und Beschleunigung noch nicht geprüft |
| 7 | Fehlerhafte Kamerabewegungen | Kippen oder Drehen, Bildhöhe außerhalb der Grenzen, zu lange schnelle Fahrten, stehende Kamera; Bildaufbau: kein Gesicht im Untertitelband; im fertigen Video: Zahl der Sprünge, Einstellungslängen, Zoomanteil | Szenenprüfung „Kamera“, „Bildaufbau“, Endabnahme | getestet ✅ |
| 8 | Flackernde Materialien | verbotene Glanz-Shader; verschiedenfarbige Flächen in gleicher Tiefe übereinander; im fertigen Video: Helligkeitsleben ruhiger Einstellungen | Szenenprüfung „Materialien“, „Flimmergefahr“, Endabnahme | getestet ✅ – Video-Grenzwert vorläufig |
| 9 | Fehlende Schatten | jede Figur und jedes Monster muss einen Bodenschatten haben; Lampen dürfen keine Schlagschatten werfen (Stilregel) | Szenenprüfung „Figuren“, „Monster“, „Licht“ | getestet ✅ |
| 10 | Unsynchronisierte Lippenbewegungen | **Der Stil hat keinen Lippen-Sync** (gemessen, siehe `01`, Abschnitt 4.2). Die Prüfung wird ersetzt durch: Ausdruck und Geste sitzen höchstens 3 Bilder neben dem Stichwort | geplant für Stufe 5 (braucht Wortzeiten) | **offen** |
| 11 | Fehlende oder falsche Sounds | Lautheit, Spitzenpegel, Stereobreite, Abstand und Bassanteil des Musikbetts gegen Referenz; geplant: jede Effekt-Marke des Skripts hat ein Tonereignis ±0,15 s | Endabnahme „Ton“ | teilweise ✅ – Marken-Abgleich **offen** |

---

## 3. Die Szenenprüfung im Einzelnen (`studio/pruefung.py`)

| Prüfung | Fehler, wenn … |
|---|---|
| Namenssystem | ein Objekt, Material, eine Knotengruppe oder Aktion nicht dem Muster folgt oder eine Kopie (`.001`) ist |
| Materialien | ein Mesh kein Material hat, ein Material nicht aus der Bibliothek stammt oder einen Glanz-Shader enthält |
| Figuren | Proportionen abweichen, die Figur verzerrt ist, der Fingerabdruck nicht stimmt, der Schatten fehlt, kein Auge oder nicht genau ein Mund sichtbar ist |
| Monster | die Augen zu klein, nicht weit offen oder verdeckt sind, die Pupille zu groß oder nicht rund ist, Augen, Augenringe oder Falten fehlen, der Fingerabdruck nicht stimmt, der Schatten fehlt, das Monster schwebt oder verzerrt ist |
| Schwebende Objekte | etwas mehr als 3 cm über oder 60 cm unter dem Boden steht |
| Bewegungen | ein Gelenk seine Grenze überschreitet (Hauptfigur und Monster) oder die Hauptfigur gleitet. Monster dürfen gleiten und hüpfen – das ist ihre Gangart |
| Kamera | sie gekippt ist, die Bildhöhe außerhalb 0,9–18 m liegt; Hinweis bei überlangen schnellen Fahrten oder völligem Stillstand |
| Bildaufbau | der Kopf einer Figur oder ein Monsterauge länger als 8 Bilder im Untertitelband liegt (77,5–84 % der Bildhöhe); Hinweis, wenn in einer Totale die Füße unter dem Band stehen. Für Figurenblätter abschaltbar (`ohne_untertitel`) |
| Licht | keine Lichtstimmung gesetzt ist, eine Lampe Schlagschatten wirft, mehr als eine Szenenlicht-Gruppe existiert |
| Flimmergefahr | (Hinweis) verschiedenfarbige Teile in gleicher Tiefe übereinander liegen |
| Technik | Auflösung, Bildrate oder Farbansicht vom Standard abweichen |

**Monster in Bewegung.** Die Monsterprüfung misst nicht nur ein Bild, sondern bis zu 40 Bilder gleichmäßig über die Szene. So fällt auch ein Arm auf, der nur kurz vor ein Auge schwingt. Gemessen wird in den eigenen Achsen der Teile – ein geneigter Kopf verfälscht nichts. Für den Stand gilt: Irgendwann in der Szene muss das Monster den Boden berühren (ein Hüpfer ist erlaubt, Dauerschweben nur mit dem Kennzeichen `schwebt_erlaubt`, wie bei der Mittagsfrau).

**Wie die Monsterprüfung misst.** Beim Bau kennzeichnet `monster.Bau.teil()` jedes Teil: Gesicht, Augapfel, Iris, Pupille, Augenring, Falten. Die Prüfung misst diese Teile in der Szene nach und vergleicht mit den Grenzwerten im Stilprofil (Abschnitt `monster`). Für „verdeckt“ legt sie 61 Messpunkte in jeden Augapfel und zählt, wie viele unter einem anderen deckenden Teil des Monsters liegen. Die Zahlen der drei vorhandenen Monster stehen in `02_style_bible.md`, Abschnitt Monster.

Aufruf:

```
blender -b projekte/<projekt>/szenen/<szene>.blend -P skripte/04_szene_pruefen.py -- --stufe Animation --name <bericht>
```

---

## 4. Nachweis: Der Selbsttest

`skripte/05_pruefung_selbsttest.py` baut eine fehlerfreie Szene, fügt je **einen** Fehler ein und prüft, ob die zuständige Prüfung ihn meldet. Ergebnis vom 29.11.2026 (`qa/berichte/selbsttest.md`):

- fehlerfreie Ausgangsszene (Hauptfigur, Laterne, Krampus): **bestanden**
- eingebaute Fehler erkannt: **30 von 30**

Getestet wurden: Kopf vergrößert · Oberteil umgefärbt · Auge verschoben · Figur verzerrt · Laterne angehoben · Schatten gelöscht · Kamera gekippt · Kamera zu weit · Glanz-Shader · Schlagschatten · Querformat · gleitende Figur · verdrehtes Bein · zweite Szenenlicht-Gruppe · zwei Münder · fehlende Lichtstimmung · falscher Name · Arm in gleicher Tiefe wie Oberteil · Kopf im Untertitelband.

Dazu elf Fehler am Monster: Augen 30 % kleiner · Pupillen fast doppelt so groß · Schlitzpupillen · Auge halb geschlossen · Braue hängt über dem Auge · keine Augen · Augenringe gelöscht · Falten gelöscht · Nase verschoben · Schatten gelöscht · Monster angehoben. Bei diesen elf zählt nur die Meldung der passenden Regel als Treffer.

Der Selbsttest wird nach jeder Änderung an Figur oder Prüfung wiederholt.

---

## 5. Die Endabnahme (`qa/stilvergleich.py`)

Ein fertiges Video wird genauso vermessen wie die Referenzen und mit deren Wertebereich verglichen.

```
python qa/videometrik.py VIDEO --out qa/berichte --tag NAME
python qa/audiometrik.py VIDEO --out qa/berichte --tag NAME [--woerter wortzeiten.json]
python qa/stilvergleich.py qa/berichte/NAME
```

Bewertung je Merkmal: *im Referenzbereich* · *in Toleranz* · *Hinweis* · *FEHLER*.

**Kurzfilme.** Die Referenzbereiche für Zählwerte (Szenen, harte Schnitte, Kamerasprünge, Einstellungen, Wackler) gelten für rund 175 Sekunden. Mit `--soll-dauer 29.5 30.5` rechnet die Endabnahme sie auf die Länge des Films um – verglichen wird dann die Dichte, nicht die Anzahl.

**Eigene Ziele statt Referenzwert** gelten bei zwei Merkmalen: Auflösung (1080 × 1920 statt 720 × 1280) und Spitzenpegel (höchstens −1 dBTP; die Referenzen übersteuern teils). Deshalb „fallen“ die Referenzvideos in genau diesen zwei Punkten durch – das ist beabsichtigt.

**Erste Anwendung:** mein bisheriges Mittagsfrau-Video. Ergebnis: durchgefallen, 5 Fehler und 7 Hinweise. Die Auswertung steht in `07_lueckenanalyse.md`.

---

## 6. Berichte je Produktionsstufe

| Stufe | Bericht | Vorhanden |
|---|---|---|
| 0 Umgebung | `qa/berichte/umgebung.md` | ja |
| 1 Bibliothek | `qa/berichte/selbsttest.md`, Figurenblatt `docs/bilder/B01_figurenblatt.png`, je Monster `qa/berichte/monster_<name>.md` | ja (alle drei Monster: bestanden) |
| 4 Layout | `qa/berichte/stilprobe_layout.md`, je Filmszene `qa/berichte/drei_wesen_sz0*.md` | ja (Stilprobe: bestanden mit 1 Hinweis; Drei Wesen: alle fünf Szenen bestanden) |
| 5 Animation | `qa/berichte/stilprobe_animation.md` | ja (bestanden mit 1 Hinweis: Füße bei 78 % der Bildhöhe) |
| 6 Render | `qa/berichte/<name>_render.md` | ja (Drei Wesen: 900 Bilder, bestanden) |
| 7 Ton | `projekte/<name>/ton_bericht.json`, `qa/berichte/<name>_verstaendlichkeit.json` | ja (Drei Wesen: −16,4 LUFS, 54 von 56 Wörtern verstanden) |
| 8 Endabnahme | `qa/berichte/<name>_endabnahme.md` | ja: Referenzen, altes Mittagsfrau-Video (durchgefallen), Drei Wesen erste Fassung (durchgefallen, `drei_wesen_fassung1_endabnahme.md`) und Endfassung (**bestanden mit 1 Hinweis**) |
| 2 Drehbuch | – | geplant, siehe `06_implementierungsplan.md` (Stufe 4) |

---

## 7. Grenzen der Prüfung – ehrlich benannt

1. **Schönheit wird nicht gemessen.** Die Prüfung findet Abweichungen von Regeln, kein „sieht nicht gut aus“. Dafür gibt es Figurenblatt und Stilprobe zur Sichtkontrolle.
2. **Der Fingerabdruck prüft die Bauform,** nicht das gerenderte Bild. Ein Vergleich gerenderter Gesichter mit dem Figurenblatt ist für Stufe 6 geplant.
3. **Die Monsterprüfung misst Größen, keine Wirkung.** Sie erkennt zu kleine oder verdeckte Augen, aber nicht, ob ein Monster gruselig aussieht. Verdeckt ein Teil einer *anderen* Figur das Auge, bemerkt sie das nicht.
4. **Die Grenzwerte der Endabnahme** stützen sich auf nur drei Referenzen. Die Toleranzen sind deshalb großzügig und werden mit jedem geprüften Video nachgeschärft.
5. **Das Helligkeitsleben** ist ein neues Maß; sein Grenzwert ist vorläufig.
6. **Effektarten** (ist das wirklich ein Klopfen?) kann keine der Prüfungen beurteilen – nur, ob zur Marke ein Ereignis vorhanden ist.
