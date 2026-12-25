# aceleben01 – Bauplan v2

Stand 25.12.2026 · zu `skript_v1.md` (133 Sätze, von Ali am 25.12. abgenommen, Wortlaut fest) · Stil 3 „Tusche Plus“

Geschrieben ohne Zugriff auf den Code (das Paket `anime_tusche_plus/` fehlt hier). **(am Code prüfen)** = aus den Heften abgeleitet, nicht am Code gesehen. Alle Namen neuer Dateien, Funktionen, Optionen und Anker sind Vorschläge.

Einzelheiten stehen nicht hier, sondern in `orte_neu.md` (Orte N1–N6, Schiffe S1–S4, Dinge D1–D9) und `figuren_neu.md` (Figuren). Die Nummern N, S und D in diesem Plan sind die aus `orte_neu.md`, nicht die des Katalogs.

## Was sich gegenüber v1 geändert hat

Grundlage: Gegenprüfung mit 31 Befunden (27 halten, 4 nicht), `orte_neu.md` Abschnitt 11 (28 Punkte), `figuren_neu.md` Abschnitt 18.

- **Geschichte:** I06 nur Sabo am Grab (Ruffy mit 19 entfällt). I04 ohne Hut, der Hut bleibt seit G03 auf Banaro. E03 ohne Hut-Übergabe, Ace trägt den Hut ab D01. C02 am Müllberg statt an Dadans Hütte. G02: Crew = Zoro, Nami, Lysop, Sanji, Chopper.
- **Loop:** Das Startbild ist das Bild bei t = 0, nicht erst bei „Fremden“.
- **Teilgrenzen:** eine feste Regel für die Schnitte nach Satz 44 und 88 (Abschnitt 0).
- **Orte:** an `orte_neu.md` angeglichen. Neu im Plan: N6 Felsinsel (D03, D04), Ansicht `bordwand` (F04), Müllberg ohne Feuer (B05 draußen, C02), Ufer `fuschia_hafen.js` (C06), Klippe für C04 Satz 38, Deck des Spade-Schiffs (D01, D02), Arena von Dressrosa statt Strahlen-Hintergrund (I05).
- **Figuren:** an `figuren_neu.md` angeglichen. Neu im Plan: Deck-Crew mit Marco, Thatch und Teach als Gästen, Spade-Crew, Angreifer mit Säbel, Piraten-Menge, Schattenrisse.
- **Schiffe und Dinge:** S1–S4 und D1–D9 aufgenommen.
- **Szenentabellen:** Länge je Szene, Spalte „Vorlage“, UT überall `auto`. Haken berichtigt (S36, S40, S54, S78, S60 mit `k`), Doppelhaken getrennt (S22, S64, S68, S80). Mehr Einstellungen in E04, H01, I07, je ein Schnitt mehr in H02 und I06. Totalen gekürzt (E03, D02, F02, I01). Hintergrund ergänzt (C02, F03, G03, H01, I05). Übergänge: H01 `vordergrund mantel`, G01 `vordergrund welle`, E03 `iris` mit Punkt.
- **Zweite Prüfung (Takt):** 51 Wort-Haken und 28 Einstellungen ergänzt (jetzt 187 Haken, 225 Einstellungen), damit in der Schätzung kein Bild länger als 3 s steht (Ausnahme A03: 3,1 s) und keine Totale länger als 1,5 s (Ausnahme A02: 1,6 s). Betroffen: A01, A03, B02–B05, C02–C06, D01, D02, D04, E02–E04, F02, F03, G02, G03, H01–H03, I02–I04. Der Wortlaut der Sätze ist unverändert. Schiffe heißen in den Szenenzeilen jetzt „Schiff S1“ bis „Schiff S4“.
- **Nicht übernommen** (Befund hält nicht): K5 und K6 (Reihenfolge der Sätze 56–57 und 45–46), S2 (Satz 85), B11 („schabloniert“). K1 (Satz 11) ist eine Frage an Ali, Abschnitt 7.
- **Folgen für andere Unterlagen** (dort noch nicht nachgezogen): `stimme_bloecke.md` (Pause nach Satz 44 und 88: 1,0 s statt 0,5 s). `tonliste.md` (Übergangs-Ton G01 und H01, Atmo C02 und I05, Flagge I06, Hut I04, Hut-Ton E03 bei „Division“, Schritte bei „Fremden“ in A01 und in I07: Ace steht dort schon). `upload_paket.md` (nennt für G01 noch `vordergrund blasen`). `orte_neu.md` (D8 nur noch G03 und I06, I05, C02). `figuren_neu.md` (E03: Hut sitzt, kein `hutHand`; Marco klopft Ace in E03 auf die Schulter).

## 0. Regeln für alle, die Szenen bauen

- **Wort-Haken:** Jede Handlung und jeder Schnitt hängt an EINEM Wort: `wort(n, '…')`. Das Wort steht als Wortanfang im Satz. Kommt es im Satz zweimal vor, `k` angeben (`k` = wievieltes Vorkommen). Keine feste Sekunde im Code. Sprechsätze laufen über `zitat(n)`; `wort()` gilt auch in einem Sprechsatz (Heft 03, Beispiel mit Satz 139). Die Konsole lesen: Findet `wort()` das Wort nicht, nimmt es still den Satzanfang.
- **Lückenlos:** `bis + 1` = `von` der nächsten Szene.
- **Takt:** In jedem 2–3-s-Fenster ein neuer Schnitt oder Blickwinkel. Kein Bild steht länger als 3 s. Die Einstellungen der Spalte Kamera folgen den Haken der Spalte Handlung in derselben Reihenfolge. Hat eine Einstellung dort kein eigenes Wort, hängt der Szenen-Chat sie an ein Wort desselben Satzes. Hauptfigur 45–65 % der Bildhöhe, mit dem Messmodus prüfen.
- **Takt mit echter Stimme:** Die Haken sind auf die Schätzung gerechnet. Im Vorbild sprach die Stimme etwa ein Drittel langsamer. Darum nach der Platzhalter-Stimme jede Szene messen. Steht ein Bild länger als 3 s, kommt ein Punch-in oder ein Reaktionsbild dazu, wieder an einem Wort. Steht eine Totale länger als 1,5 s, wandert der Schnitt auf ein früheres Wort (Abschnitt 7b, Punkt 13).
- **Totale höchstens 1,5 s**, dann harter Schnitt nah. Der Schnitt aus der Totale hängt am nächsten Haken der Tabelle. Er liegt in der Schätzung höchstens 1,5 s später (A02: 1,6 s). Endet eine Szene auf einer Totale, folgt nach höchstens 1,5 s ein harter Schnitt nah, an das Satzende gehängt (`wortEnde`). Einzige Ausnahme: F04 (die Weite ist die Aussage).
- **Schnitte in der Szene sind hart.** Zwischen zwei Szenen steht immer ein Übergang, nur mit Namen aus Heft 03, Abschnitt 6.2. Nie derselbe zweimal hintereinander (bei `vordergrund` zählt die Sorte).
- **Untertitel:** überall `ut: 'auto'` mit `autoUt`, nie auf einem Gesicht. Was in der Spalte UT in Klammern steht, ist nur ein Hinweis.
- **Mund:** Nur wer spricht, bewegt den Mund. Beim Erzähler bleiben alle Münder zu. Blickkontakt, blinzeln, Zuhörer reagieren.
- **Hintergrund lebt:** mindestens 3 bewegte Dinge je Einstellung (Spalte Kamera, „HG:“).
- **Arme natürlich, nicht überkreuzt. Liegende Figuren flach, Beine in Körperrichtung** (`alis-zusatzregeln.md`).
- **Schwere Szenen** (stärkstes Modell, Einzelbilder in voller Größe prüfen): Liegen und Umfallen: A01, A03, C03, D04, E01, H04, I04. Knien: D03, E03, H01, H02, I03. Tragen und Halten: A03, B01, B04, E01. Umarmung: I03.
- **Kein verletztes Kind zeigen:** B05 nur über Schatten, Reaktion, Schnitt. C04: kein Körper im Wasser. C02: fester Griff, kein Schmerzgesicht.
- **Tod ohne Wunde:** A03 (sinkende Hand, fallende Blüte). F02 (nur Schatten, kein Schlag, keine Waffe, kein fallender Körper). I03/I04 (Gegenlicht, Ruffys Gesicht, der Zettel verbrennt).
- **Es gibt nur die Vorderansicht.** Wer von hinten zu sehen ist, ist ein Schattenriss.
- **Loop:** letztes Bild = erstes Bild. Eine gemeinsame Funktion zeichnet beide (Abschnitt 3). Das gilt für das Langvideo und für Teil 3. Teil 1 und Teil 2 enden offen (Frage 9 in `upload_paket.md`).
- **Teilgrenzen (nach Satz 44 und nach Satz 88):**
  1. Die Stimme lässt nach Satz 44 und nach Satz 88 eine Pause von etwa 1,0 s (statt 0,5 s). Die Pause gehört zu C06 und F04 und ist der Nachlauf der Kurzteile: Das Bild läuft weiter, Musik und Geräusche klingen in 0,4 s aus.
  2. Geschnitten wird genau an der Szenengrenze: bei `satz(45).start` und bei `satz(89).start`.
  3. Die Kurzteile haben an der Grenze keinen Übergang. Die Bilder um die Grenze (0,45 s davor und danach) werden für die Kurzteile ohne den Übergang von D01 und G01 neu gerendert. Teil 2 und 3 zeigen im ersten Bild sofort die Szene. Der Übergangs-Ton entfällt dort. So plant es auch `upload_paket.md` (1.3, vier kurze Stücke). Ali muss dazu noch Ja sagen (Abschnitt 7, Frage 2).
  4. Im Langvideo bleibt der Übergang von D01 und G01 mit seinem Ton. Er beginnt 0,45 s vor der Grenze, also erst nach dem letzten Wort.
  5. Notweg, wenn nicht neu gerendert wird: Teil 1 und Teil 2 enden ein Bild, bevor der Übergang beginnt. Das geht nur mit der Pause von 1,0 s. Für die Anfänge von Teil 2 und Teil 3 gibt es keinen Notweg.
  - Am Code prüfen: wie eine Szene ohne `ein` gerendert wird, wo der Übergang genau liegt und wie lang er ist.
- **Länge:** Die Zahl in der Spalte Sätze ist eine Schätzung (Wörter ÷ 3,3 + 0,35 s je Satz, ohne die Pause an den Teilgrenzen). Mit dem Takt des Vorbilds (3,9 s je Satz) sind die Teile 2:52, 2:52 und 2:56 lang. Jeden Teil nach der echten Stimme messen, Teil 3 zuerst. Über 3:00: nur Aussetzer ab 0,75 s kürzen (Heft 03, 9.1), nie stauchen. Reicht das nicht, Ali fragen.
- **Mehrere Orte oder Ansichten in einer Szene** (B01, B04, B05, C04, C06, E03, F02, F04, H02, H03, H04, I01): zwei `legeOrt` oder Teil-Szenen mit Buchstaben wie im Vorbild (am Code prüfen).
- **Wiederverwenden vor Neubauen.** Die Spalte „Vorlage“ nennt die passende Szene aus ruffyleben01. Dort ist Ruffy die Hauptfigur, hier Ace (Zuordnung am Code prüfen).

Kamera-Kürzel: **W** weit · **HT** Halbtotale · **GK** Ganzkörper · **ÜS** über die Schulter · **V** von hinten · **U** von unten · **O** von oben · **MF** Mitfahrt · **PI→X** harter Punch-in auf X · **HG:** bewegt sich im Hintergrund.

## 1. Orte

Farbpalette, Ebenen, Anker und Maße je Ort: `orte_neu.md`, Abschnitte 2 bis 6a (neue Orte) und 7 (vorhandene Orte). Ort und Aufruf je Szene: dort Tabelle 7.6. Ersatz, solange ein Ort fehlt: dort Abschnitt 10.

| Ort | Datei / Ansicht | Stand | Szenen |
|---|---|---|---|
| N1 Stadt am Berg (Gasse, Abend) | `orte/stadt_am_berg.js`, `teil: 'gasse'` | **neu** | A01, I07 |
| N2 Insel der Geburt | `orte/geburtsinsel.js`, `teil: 'zimmer'` (`striche: 20`, Morgen), `'aussen'` | **neu** | A03, Erinnerungsbild in H02 |
| N3 Müllberg außen | `orte/muellberg_brand.js`, `teil: 'hang'`: `feuer: 1, zeit: 'nacht'` oder `feuer: 0, zeit: 'abend'` | **neu**, abgeleitet vom Schuppen | C03 (Feuer), B05 draußen und C02 (ohne Feuer) |
| N4 Deck von Whitebeards Schiff | `orte/whitebeard_deck.js`, `teil: 'deck'`, `'segel'`, `'wand'`, `'bordwand'`; `zeit`: tag, abend, nacht, morgen; `nacht: [t0, t1]`, `feuer`, `halbmast`, `nebel`, `striche` | **neu, groß** | E01–E04, F01–F03, F04 (`bordwand`) |
| N5 Insel Banaro (Trümmer, Nacht) | `orte/banaro.js`, `teil: 'ruine'` | **neu** | G03 |
| N6 Flache Felsinsel im Meer | `orte/felsinsel.js`, `teil: 'platte'`, `zyklus`, `dampf`. Vorher drei vorhandene Strände prüfen (Abschnitt 7). Ausweich: `felsen.js`, `breit: 1`, ohne Crew im Bild | **neu**, wenn kein vorhandener Ort passt | D03, D04 |
| Klippe am Berg Corvo | `corvo_berg.js`, `teil: 'klippe'` (Abend ist Standard) | da | A02, B02, C05, C04 (nur Satz 38) |
| Dadans Hütte, Wald, Schlucht | `corvo_berg.js`, `teil: 'huette'`, `'wald'`, `'schlucht'` | da | B01, B04 |
| Schatzbaum | `corvo_berg.js`, `teil: 'baumhaus'` | da | B03 |
| Lichtung mit Stumpf | `corvo_berg.js`, `teil: 'lichtung'` | da | C01 |
| Schuppen am Müllberg | `muellberg_schuppen.js`, `teil: 'schatten'`, `'innen'` mit `bruch` | da, nur innen | B05 bis „raus“ |
| Offenes Meer | `meer.js` (`zeit`: tag, abend, sturm, nacht; `stadt`, `saeule`) | da. Kein Ufer, kein Standplatz, nur 2000 breit: keine echte Mitfahrt | C04, C06, D01, D02, F02, F04, G01 |
| Ufer (Strand von Fuschia) | `fuschia_hafen.js`, `zeit: 'tag'`, Anker `strand` | da | C06 („W Ufer“) |
| Alabasta | `wueste.js` | da | G02 |
| Impel Down | `gefaengnis.js`, `teil: 'zelle'`, `stock: 'blau'` | da | H01 |
| Marineford | `marineford.js`, `teil: 'geruest'`, `'bucht'`, `'platz'`, `'ruinen'` | da | H02–H04, I01–I04 |
| Arena von Dressrosa | `dressrosa.js`, `teil: 'arena'`, Anker `podest` | da | I05 |
| Grab | `treppe_grab.js`, `teil: 'grab'` (Bodenhöhe 300) | da, ohne Hut, Dolch und Schalen | I06 |

`orte_neu.md` führt I05 noch auf `strahlen.js` und C02 an der Hütte. Hier gilt die Gegenprüfung (Arena, Müllberg).

**Farbidee der neuen Orte** (genaue Werte je Teil: `orte_neu.md`, jeweils der Absatz „Farben“):

| Ort | Farben |
|---|---|
| N1 | Abendhimmel von Violett nach Orange · Berg dunkelviolett · Hauswände sandfarben · Dächer ziegelrot · Pflaster graubraun · Laternen- und Fensterlicht warmgelb |
| N2 | Himmel blassgold · Meer türkis · Holzwand und Dielen warmbraun · Vorhang und Bettdecke cremeweiß · Blüte kräftig rot, Blatt grün |
| N3 | Müll in Rostbraun, Graugrün und Schmutzgelb wie im Schuppen (am Code prüfen) · mit Feuer: Himmel fast schwarz, Horizont dunkelrot, Flammen orange bis hellgelb · ohne Feuer: Abendhimmel in Lichtgold |
| N4 | Planken honigbraun · Reling und Aufbau braun · Rumpf und Walkopf weiß · Segel cremefarben · Flagge schwarz mit hellem Zeichen · Laternen- und Feuerlicht orange. Die Tageszeit färbt nur das Licht |
| N5 | Himmel tiefblau bis violett · Mond blass · Fels und Mauern grauviolett · verkohltes Holz fast schwarz · Glut orangerot. Der Ort bleibt kühl: Das Orange kommt von Aces Feuer, das Schwarz von Blackbeard |
| N6 | Fels grau mit heller Kante · Pfützen hellblau · Tang dunkelgrün · Meer blau (Tag), grauviolett (Abend), nachtblau (Nacht) · Gischt weiß. An `felsen.js` angleichen (am Code prüfen) |

## 2. Figuren, Dinge, Schiffe

Gesichter, Posen und Zustände je Figur: `figuren_neu.md`, Abschnitte 4 bis 14 (jeweils „Gesichter mit Szene“ und „Posen und Zustände mit Szene“). Wer welches Ding hält: dort Abschnitt 15. Aufruf, Maße und Farben der Schiffe und Dinge: `orte_neu.md`, Abschnitte 8 und 9.

| Was | Stand | Hinweis |
|---|---|---|
| Ace als Kind (Rohr) | da | A01–C05, I07 |
| Ace (20; `hut`, `ketten`) | da | C06 ohne Hut. D01 bis G03 mit Hut. Der Hut bleibt in G03 liegen. H01–H04 `ketten`, I01–I04 `hut: false` |
| Sabo als Kind, Sabo erwachsen | da | Sabo erwachsen: I05, I06 |
| Ruffy am Berg Corvo | da | B04–C06 |
| Ruffy mit 17 | da | G02: dieselbe Figur wie in F05 des Vorbilds (laut Katalog `erstelleRuffy17x`, am Code prüfen). H03–I04: `erstelleRuffy17x`, Hut-Zustand am Code prüfen |
| Garp, Dadan, Bergräuber, Hafenpiraten, Jinbe, Akainu, Marine-Soldaten, `mengeMarine` | da | Jinbe in H01 mit den Helfern `kette`, `schelle` |
| Strohhut-Crew | da | nur G02, Gruppe hinten: Zoro, Nami, Lysop, Sanji, Chopper. East-Blue-Fassung (`erstelleZoro`, `erstelleNami`, `erstelleLysop`, `erstelleSanji`, `erstelleChopper`), keine X-Fassungen |
| **Whitebeard** | **neu, groß** | Riese, Film-Maßstab 0,40 (bis 0,46). D04, E01–E04, F03, F04, H03 |
| **Blackbeard (Teach)** | **neu, groß** | `outfit: 'bord'` (F01, F02, Gast in E04), `'mantel'` (G03) |
| **Marco** | **neu, mittel** | E01, E02. Gast in E03, E04, F03 |
| **Thatch** | **neu, klein** (Baukasten) | F02. Gast in E04, F01 |
| **Rouge** | **neu, klein** | nur Gegenlicht: A03. Erinnerungsbild H02 |
| **Schatten** (ein Baustein, sieben Umrisse) | **neu, klein** | Roger als Wolke (A02, C06) · Whitebeard als Wolke (D02) · Marine-Chef mit Sprech-Schnecke (H02) · Sabos Vater: Rücken-Schatten und eine Hand in Farbe (C02) · Schattenwand Thatch und Teach (F02) · Ace von hinten (E03) |
| Marine-Bote | da (`erstelleMarine`) | D02 |
| Spade-Crew, 2–3 Leute | da (`erstelleShanksCrew`, `nr` 3–5) | D01, D04. Ziehen als Teil der Deck-Crew mit |
| Angreifer mit Säbel | da (`erstelleBandit`, Pose `drohen`) | D01, Satz 47. Eine `nr`, die nicht bei Dadan steht |
| **Deck-Crew** | Gäste und Spade-Crew, dazu **2–3 neue Matrosen** | E01–E04, F01, F03. Leute je Szene: `figuren_neu.md` 14.1 |
| **Piraten-Menge** | **neu** (`erstelleMenge` mit neuem Aussehen) | H04 |
| Schattenrisse an der Klippe | Faden, Abschnitt 3 | A02, B02, C05 |
| **Schiffe S1–S4** | **neu** | S1 Whitebeards Schiff von außen (H03, I01, fern in F04 und D04) · S2 Aces Feuer-Boot (F04, G01), aufgebaut aus den Helfern `boot` und `flamme` · S3 Spade-Schiff mit Pik-Flagge (D01, D02), Flagge aus dem Helfer `flagge` · S4 Marine-Kriegsschiff (H03, fern in A02). Die drei Helfer stehen laut Katalog in `hilf_brueder_plus.js` (am Code prüfen) |
| Sabos Boot, Schiff des Weltadligen, Ruderboot | da | C04, F02. C06: Ruderboot oder Helfer `boot` |
| **Dinge D1–D9** | **neu** | D1 Dunkle Frucht (F02) · D2 Kuchen mit Teller (F01) · D3 Suppenschale (E02) · D4 Netz (E01) · D5 Strichliste (A03, E01) · D6 Brief mit Siegel (D02), Brief schlicht (C04) · D7 Rucksack (F03) · D8 Aces Hut (G03, I06) · D9 Rote Blüte am Boden (A03, nur wenn nötig) |
| **Kleinteile** | **neu** | Tuchbündel mit Faust (A03, B01) · Sprech-Schnecke (H02) · große Trinkschale (E01, E02) · Decke (E02). Steckbrief mit Ace (D01), wenn `erstelleZeitung` und `zeitungsBild` ihn nicht können (am Code prüfen) |
| Feuerfrucht, Vivre Card, Schatzkiste, Eisenrohr, Handschellen mit Schlüssel, Zeitung, Bierkrug, Messer, Fass, Flagge der Weltregierung | da | Krug in A01 und E04 = `erstelleBierkrug`. Dolch am Grab = `erstelleMesser`, Griff angleichen |
| Flasche, Schalen, Gießstrahl | da (Helfer `flasche`, `schale`, `strahl`) | C01, I06. Nicht `erstelleSake`: Das Ding bringt einen eigenen Stumpf mit |

**Posen und Dinge der neuen Figuren** (Beschreibung je Pose: `figuren_neu.md`, Abschnitte 4.8, 5.8, 6.8, 7.8 und 8.8; alle Namen sind Vorschläge):

| Figur | Posen und Zustände (Szene) | Dinge in der Hand |
|---|---|---|
| Whitebeard | `stehen` (D04, F04, H03) · `schlag`, `hand_reichen` (D04) · `thronen` (E01–E04) · `trinken` (E01, E02) · `abwehr` (E01) · `lachen` (E04) · `hand_schulter` (F03) | große Trinkschale (E01, E02) · Waffe nur in H03 |
| Blackbeard | `stehen` (F01, F02) · `essen`, `lachen`, `abwinken` (F01) · `lauern` (F02) · `sitzen`, `hand_reichen`, `zustand.dunkel` (G03) · sitzt lachend am Rand (Gast in E04) | Kuchen mit Teller, D2 (F01) |
| Marco | `stehen` (E01–E04, F03) · `netz_ziehen` (E01) · `reichen`, `hocken` (E02) · klopft Ace auf die Schulter (E03, fehlt noch in `figuren_neu.md`) | Netz, D4 (E01) · Suppenschale, D3 (E02) |
| Thatch | `stehen`, `frucht_hoch` (F02) · trägt ein Fass (F01) · sitzt am Feuer (E04) | Dunkle Frucht, D1 (F02) · Fass (F01) |
| Rouge | `fenster`, `bett` mit `zustand.handSinkt` und `zustand.bluete` (A03) · `brust` (H02) | keine. Die Bettdecke gehört zum Ort N2 |
| Ace (vorhanden) | nass mit Decke (E02) · Rucksack (F03) · liegen und aufsetzen (D04, E01, I04). Was die Figur davon schon kann: am Code prüfen | Brief mit Siegel, D6 (D02) · Vivre Card (G02) · Rucksack, D7 (F03) |
| Andere (vorhanden) | – | Garp: Tuchbündel (A03, B01) · Ace als Kind: Brief schlicht (C04) · Marine-Bote: Brief mit Siegel (D02) · Marine-Chef: Sprech-Schnecke (H02) · Angreifer: Säbel (D01) |

Jede neue Figur, jeder neue Ort und jedes neue Schiff: erst ein Blatt an Ali, auf „passt“ warten. Vor dem Bau das Aussehen im Wiki nachlesen, nichts abpausen.

## 3. Wiedererkennungsbilder (Fäden)

| Bild | gesetzt | wieder |
|---|---|---|
| **Startbild:** Ace als Kind steht vor den drei Fremden, das Rohr über der Schulter. Es ist das Bild bei t = 0. Eigene gemeinsame Funktion in der Hilfsdatei des Films, nicht `startbild(b)` aus `hilf_faeden.js` (am Code prüfen) | A01 | I07 (letztes Bild = erstes Bild) |
| **Klippe:** gleiche Einstellung von hinten auf den Rand (`corvo_berg.js`, `teil: 'klippe'`), Figuren als Schattenriss. Eigene Funktion in der Hilfsdatei des Films. `klippe(b)` aus `hilf_faeden.js` zeigt zwei Kinder: nur für C05, wenn sie passt (am Code prüfen) | A02 (Ace allein) | B02 (Ace und Garp), C05 (Ace und Ruffy) |
| **Drei Schalen** | C01 (stoßen an) | I06 (am Grab) |
| **Hand-Aufsicht mit Zettel** (`handAufsicht`): heil → glimmt → Asche | G02 | I03 |
| **Rote Blüte** der Mutter | A03 | H02 |

## 4. Markenzeichen „ani.verse“ + „22“

Drei Stellen, jede anders gemacht, in die Welt eingearbeitet (`zeichen(b, { art, … })`, an den Träger gehängt):

1. A01: in ein Fass in der Gasse eingebrannt, gut erkennbar (`art: 'gebrannt'`). Das Fass muss in „GK alle“ im Bild sein.
2. B01: als Holzschild über Dadans Tür geschnitzt, klein (`art: 'geschnitzt'`). Der Ort hat kein Schild: mit `zeichen` am Anker `huette_tuer` ergänzen. Die Tür muss in „HT Garp“ im Bild sein.
3. E01: auf eine Kiste an Deck schabloniert, klein (vermutlich `art: 'gemalt'` wie die Kiste in `lamb_deck.js`, am Code prüfen). Die Kiste muss in „HT Ace“ im Bild sein.

## 5. Szenen

Spalte Sätze: von–bis und geschätzte Länge. Spalte Vorlage: Szene aus ruffyleben01. „S“ mit Zahl vor einem Haken heißt Satz (S45 = Satz 45). Schiffe heißen in den Zeilen „Schiff S1“ bis „Schiff S4“. „Du“ als Haken ist das erste Wort des Satzes. „(weit)“ in der Spalte Handlung ist die Totale der Spalte Kamera.

### Teil 1 – Akt 1 (Sätze 1–44, geschätzt 128 s = 2:08)

| Szene | Sätze | Ort | Figuren | Handlung Wort → Bild | Kamera | Ein | UT | Geräusche | Vorlage |
|---|---|---|---|---|---|---|---|---|---|
| A01 | 1–5 · 11,4 s | N1 `'gasse'`, Abend | Ace Kind, 3 Hafenpiraten | Bild bei t = 0 ist das Startbild: Ace steht schon vor den drei Männern, Rohr über der Schulter. S1 „Fremden“ → Ace nah, er hebt das Kinn. S2 → Ace spricht, Blick hoch. S2 „Piratenkönig“ → Gegenschuss: die drei Männer drehen sich zu ihm und hören zu (Münder zu). S3 „lachen“ → Männer lachen, einer hebt den Krug. S4 „leben“ → Mann beugt sich herunter, Hohn. S5 „zu“ → Ace holt aus, Staubwolke, Männer fliegen in die Kisten. | GK alle (mit Fass) · PI→Ace Gesicht · ÜS Ace → Männer · U Männer · PI→Mund des Mannes · HT Staubwolke. HG: Laterne schwingt, Wäsche weht, Katze (springt bei S5 weg) | Loop aus I07 | auto | Gasse, Lachen, Krug, Schlag, Poltern | – |
| A02 | 6–9 · 9,6 s | `corvo_berg.js` `'klippe'`, Abend | Ace Kind (Schattenriss, dann von vorn), Roger (Wolkenschatten) | S6 „Sohn“ → Ace von hinten am Rand, Fäuste (Faden Klippe). S7 „Roger“ → am Himmel formt eine Wolke Rogers Schatten. S8 „stirbt“ → Schatten zerfällt. S9 „Marine“ → Marine-Schiffe am Horizont (Schiff S4, `fern`), Suchlichter. | V Ace · PI→Fäuste · W Himmel (kurz) · PI→Ace Gesicht · HT Schiffe. HG: Brandung, Möwen, Rauch am Horizont | wirbel (Staubfarbe) | auto | Brandung, Wind, Möwen, fernes Horn | – |
| A03 | 10–12 · 10,4 s | N2 `'zimmer'`, `striche: 20`, Morgen | Rouge (Gegenlicht), Garp | S10 „zwanzig“ → Rouge am Fenster, Hand auf dem Bauch, 20 Striche an der Wand. S10 „findet“ → Rouge nah, sie schaut aufs Meer hinaus. S11 „Namen“ → Garp hält ein Tuchbündel; Rouge liegt im Bett (die Decke verdeckt Hüfte und Beine), ihre offene Hand sinkt auf die Decke, die rote Blüte fällt. S12 „Ace“ → kleine Faust aus dem Tuch. | HT Rouge · PI→Striche · PI→Rouge · GK Garp · PI→Blüte · PI→Faust. HG: Vorhänge wehen, Wellen, Blütenblätter treiben | vordergrund welle | auto (unten) | Wellen, Wind, Baby leise, Blüte fällt (Effektton) | – |
| B01 | 13–14 · 6,8 s | `corvo_berg.js` `'huette'`, dann `'wald'`, Tag | Garp, Dadan, Bergräuber, Ace Kind | S13 „versteckt“ → Garp trägt das Bündel den Pfad hoch, Dadan und Räuber erschrecken. S14 „wild“ → Ace (10) rennt durch den Wald, Krähen fliegen auf. | HT Garp · PI→Dadan Gesicht · MF Ace im Wald · PI→Ace. HG: Feuer, Wäscheleine, Affen, Laub | schub hoch | auto | Schritte, Feuer, Räuber rufen, Laub, Krähen | – |
| B02 | 15–17 · 9,5 s | `corvo_berg.js` `'klippe'`, Abend | Ace Kind, Garp | S15 „geboren“ → beide sitzen am Rand, Ace schaut zu Garp. S16 → Garp spricht, Hand auf Aces Kopf. S17 „Du“ → Ace nah, er versteht nicht. S17 „nicht“ → Ace schaut aufs Meer. S17 „Merk“ → beide von hinten am Rand (Faden). | ÜS Garp → Ace · PI→Ace Gesicht · HT Garp · PI→Ace · V beide (Faden). HG: Brandung, Möwen, Rauch am Horizont. Sinkende Sonne nur, wenn der Ort sie kann (am Code prüfen) | iris (Sonne) | auto (oben) | Brandung, Wind, Stoff | – |
| B03 | 18–19 · 6,2 s | `corvo_berg.js` `'baumhaus'`, Tag | Ace Kind, Sabo Kind | S18 „Sabo“ → Sabo grinst vom Ast. S19 „Geld“ → beide rennen zum Schatzbaum, die Taschen voll. S19 „Baum“ → beide stecken Münzen ins Baumloch, Schatzkiste. | HT Sabo · GK beide · PI→Baumloch mit Münzen. HG: Krähen, Rauch vom Müllberg, Strickleiter schwingt | reissschwenk | auto | Münzen, Kiste, Krähen | – |
| B04 | 20–23 · 12,6 s | `corvo_berg.js` `'huette'`, `'wald'`, `'schlucht'`, Tag | Garp, Ruffy Kind, Ace Kind | S20 „Strohhut“ → Ruffy nah unter dem Strohhut, Garp setzt ihn ab. S21 „Ruffy“ → Ace schaut finster herüber (Arme hängen locker) und geht weg. S21 „hinterher“ → Ruffy rennt Ace nach. S22 „spuckst“ → Ace spuckt, Ruffy wischt sich ab. S22 „Wald“ → Ace läuft über die Seilbrücke. S23 „Monate“ → Ruffy wieder hinter ihm, fallendes Laub in drei Farben nacheinander (Effekt der Szene). | HT Garp+Ruffy · PI→Ruffy · GK Ace · MF beide im Wald · PI→Ruffy Gesicht · W Brücke (kurz) · PI→Ruffy grinst. HG: Affen, Brücke schwankt, Wasserfall | vordergrund bambus | auto | Schritte, Spucken, Brücke knarrt, Wasserfall | – |
| B05 | 24–28 · 14,5 s | `muellberg_schuppen.js` `'schatten'`, dann `'innen'` mit `bruch`; ab „fragst“ N3 `feuer: 0, zeit: 'abend'` | Ruffy Kind, Ace Kind, Sabo Kind, Hafenpiraten (nur Schatten) | S24 „Piraten“ → große Schatten an der Bretterwand (fertige Schattenwand; Probebild an Ali, Abschnitt 7). S24 „Schatz“ → Ruffys Gesicht nah, trotzig (keine Wunde, kein Schmerzgesicht). S25 „Wort“ → sein Mund fest zu, ganz nah. S26 „raus“ → Wand bricht, Ace und Sabo mit Rohren. S26 „fragst“ → draußen, Ace vor Ruffy. S27 → Ruffy spricht, Tränen. S28 „Moment“ → Aces Gesicht wird weich. S28 „Bruder“ → seine Hand auf Ruffys Hut. | HT Schattenwand · PI→Ruffy Gesicht · PI→Ruffys Mund · GK Wand bricht · HT Ace+Ruffy · PI→Ruffy · PI→Ace · HT beide (Hand auf dem Hut). HG innen: Öllampe pendelt, Lichtstrahlen, Staub. HG draußen: Müllrauch, Krähen, Papierfetzen | zoomPunkt (Ritze) | auto (oben) | Lampe quietscht, Holz bricht, Rohre, Schniefen | C04 |
| C01 | 29–31 · 8,0 s | `corvo_berg.js` `'lichtung'`, Tag | Ace Kind, Sabo Kind, Ruffy Kind | S29 „Sake“ → Ace stellt Flasche und Schalen auf den Stumpf des Orts (Anker `stumpf_oben`). S30 → Ace spricht und gießt ein. S31 „stoßt“ → drei Schalen klacken (Faden). | GK drei · PI→Flasche · HT Ace · PI→drei Schalen. HG: Lichtflecken, Libelle, Meer | schub links | auto (unten) | Flasche, Gießen, Schalen klacken | – |
| C02 | 32 · 4,3 s | N3 `feuer: 0, zeit: 'abend'` | Sabo Kind, Sabos Vater (Hand in Farbe, Rücken-Schatten), Ace Kind | S32 „Adligen“ → Sabo nah, er dreht den Kopf. S32 „Vater“ → der Rücken-Schatten des Vaters fällt über ihn. S32 „zurück“ → eine Hand im feinen Ärmel packt Sabos Arm, Sabo schaut zurück, Ace streckt die Hand aus. | HT Sabo · PI→Sabo · PI→Hand am Arm · PI→Ace. HG: Müllrauch steigt, Krähen kreisen, Papierfetzen wehen | klinge | auto | Schritte, Stoff, Ruf, Krähen | – |
| C03 | 33–35 · 10,1 s | N3 `feuer: 1, zeit: 'nacht'` | Ace Kind, Hafenpiraten, Dadan | S33 „brennt“ → der Müllberg in Flammen (weit). S33 „und“ → Ace vor den Flammen, er bleibt stehen. S34 „schreist“ → Druckringe gehen von Ace aus. S34 „fallen“ → die Piraten kippen um. S35 „Du“ → Ace starrt auf seine Hände. S35 „war“ → Dadan packt ihn. | W Feuer (kurz) · HT Ace · PI→Ace schreit · GK Piraten kippen · PI→Hände · HT Dadan packt Ace. HG: Flammen, Funken, Rauch | vordergrund flamme | auto (oben) | Feuer, Schrei, Druckwelle (Effektton), Körper fallen | – |
| C04 | 36–38 · 8,9 s | `meer.js`, `stadt: true`, `saeule: true`, Tag; Satz 38: `corvo_berg.js` `'klippe'` | Sabo Kind, Ace Kind | S36 „Piratenflagge“ → Sabos Boot mit Flagge. S37 „schießt“ → Schiff des Weltadligen, Kanonenblitz. S37 „Stücke“ → Wassersäule (kein Körper). S38 „tot“ → Aces Gesicht, in der Hand ein Brief (D6 schlicht). | HT Boot · PI→Flagge · W Schiff (kurz) · HT Wassersäule · PI→Ace. HG: Wellen, Möwen, Rauch | vordergrund segel | auto | Wellen, Flagge, Kanone, Wasser, Papier | C06 |
| C05 | 39–42 · 10,2 s | `corvo_berg.js` `'klippe'`, Abend | Ruffy Kind, Ace Kind | S39 „weint“ → Ruffy weint, Hut im Gesicht. S40 „vor“ → Ace stellt sich vor ihn. S41 → Ace spricht, Faust. S41 „schwachen“ → Ruffy schaut unter dem Hut hoch (Mund zu). S42 „Merk“ → Aces Gesicht fest. S42 „das“ → beide von hinten am Rand (Faden). | HT Ruffy · GK beide · PI→Ace · PI→Ruffy · PI→Ace · V beide (Faden). HG: Brandung, Möwen, Wolken | blinzeln | auto (oben) | Weinen, Brandung, Wind | – |
| C06 | 43–44 · 5,9 s | `meer.js`, Tag; „W Ufer“: `fuschia_hafen.js`, Anker `strand` | Ace (ohne Hut), Ruffy Kind, Dadan (klein am Ufer), Roger (Wolkenschatten) | S43 „See“ → Ace im kleinen Boot, winkt nicht, grinst. S44 „Du“ → weit hinten das Ufer, Ruffy und Dadan klein. S44 „Namen“ → Blick zum Horizont, am Himmel wieder Rogers Wolkenschatten. Danach Nachlauf (Teilgrenze). | GK Ace im Boot · PI→Ace · W Ufer (kurz) · HT Ace + Himmel. HG: Wellen, Möwen, Wolken | schub rechts | auto | Wellen, Wind, Rufe vom Ufer | – |

### Teil 2 – Akt 2 (Sätze 45–88, geschätzt 126 s = 2:06)

| Szene | Sätze | Ort | Figuren | Handlung Wort → Bild | Kamera | Ein | UT | Geräusche | Vorlage |
|---|---|---|---|---|---|---|---|---|---|
| D01 | 45–48 · 12,6 s | `meer.js`, Tag, mit Schiff S3 (Ace steht an Deck) | Ace (ab hier mit Hut), Spade-Crew (2–3), Angreifer mit Säbel | S45 „Bande“ → Ace am Bug. S45 „Spade“ → die Flagge mit Pik nah, die Crew jubelt. S46 „Frucht“ → Ace beißt in die Feuerfrucht. S46 „Feuer“ → seine Hand wird Flamme. S47 „Klingen“ → der Säbel des Angreifers fährt durch Aces Flammen-Schulter. S47 „Faust“ → Feuersäule (weit). S47 „nieder“ → Ace nah im Feuerschein, grinst. S48 „Feuerfaust“ → Zeitung mit Aces Steckbrief (Anführungszeichen vor dem Wort: am Code prüfen). | HT Ace · PI→Flagge · PI→Frucht · PI→Hand · GK Säbel · W Feuersäule (kurz) · PI→Ace · PI→Zeitung. HG: Wellen, Flagge flattert, Crew jubelt | vordergrund welle (nur im Langvideo) | auto | Biss, Feuer zündet, Säbel, Explosion, Papier | – |
| D02 | 49–52 · 9,6 s | `meer.js`, Tag, an Deck von Schiff S3 | Ace, Marine-Bote, Whitebeard (Wolkenschatten) | S49 „Platz“ → Bote hält einen Brief mit Siegel hin (D6). S49 „Samurai“ → Ace nah, er schaut auf den Brief. S50 „ab“ → Brief verbrennt in Aces Hand. S51 „eines“ → Ace steht fest da, Blick zum Horizont. S51 „besiegen“ → er zeigt zum Horizont. S52 „Whitebeard“ → riesiger Schatten in den Wolken. | HT beide · PI→Ace · PI→Brief brennt · GK Ace · W Schatten (kurz) · PI→Ace grinst. HG: Wellen, Möwen, Asche | vordergrund zeitung | auto | Papier, Flamme, Wind, tiefer Ton | – |
| D03 | 53–54 · 6,8 s | N6 `'platte'`, `zyklus`, `dampf` | Ace, Jinbe | S53 „Jinbe“ → Jinbe steht breit im Weg. S54 „fünf“ → Feuerfaust gegen Wasserfaust, Himmel wechselt Tag und Nacht. S54 „keiner“ → beide sinken auf die Knie. | GK beide · PI→Jinbe · HT Schlag · PI→Ace · GK beide knien. HG: Brandung, Himmel wechselt, Dampf | wirbel (Wasserblau) | auto (oben) | Brandung, Feuer, Wasser, Schläge, Keuchen | – |
| D04 | 55–59 · 12,4 s | N6 `'platte'`, `zeit: 'abend'` | Ace, Whitebeard, Spade-Crew (Hintergrund) | S55 „selbst“ → Whitebeards Stiefel, dann er ganz. S56 „Schlag“ → Druckwelle (weit). S56 „liegst“ → Ace liegt (flach, Beine in Körperrichtung). S57 „Wand“ → Ace stützt sich hoch, Feuerwand. S57 „fliehen“ → die Crew flieht hinter der Feuerwand. S58 „Hand“ → Whitebeard lacht, streckt die Hand hin. S59 → er spricht. | U Whitebeard · W Schlag (kurz) · HT Ace am Boden · GK Feuerwand · HT Crew flieht · PI→Hand · PI→Whitebeard. HG: Feuer, Crew rennt, Wellen | schub runter | auto (Whitebeards Kopf oben beachten) | Schritt schwer, Druckwelle, Feuer, Lachen | – |
| E01 | 60–64 · 14,8 s | N4 `'deck'`, Tag, `nacht: [t0, t1]`, `striche` | Ace, Whitebeard, Marco, Deck-Crew (3–4) | S60 „auf“ (erstes Vorkommen, `k`) → Ace liegt an Deck, setzt sich auf (Hand stützt, dann Hüfte). S61 „fesselt“ → schaut auf seine freien Hände. S62 „Schlaf“ → Angriff 1. S62 „Essen“ → Angriff 2. S62 „Feuer“ → Angriff 3. S63 „hundert“ → Strichliste an der Wand wächst. S64 „Bord“ → Ace fliegt über die Reling, Platsch. S64 „fischen“ → Marco zieht ihn im Netz heraus (an Deck). | HT Ace · PI→Hände · GK Angriff 1 · GK Angriff 2 · GK Angriff 3 · PI→Strichliste · W Platsch (kurz) · HT Netz. HG: Segel, Crew lacht, Möwen | blinzeln | auto | Holz, Messer, Schnarchen, Feuer, Platsch, Netz | – |
| E02 | 65–66 · 8,6 s | N4 `'deck'`, Abend, `feuer: true` | Ace (nass, Decke), Marco, Whitebeard (hinten), Deck-Crew (3–4, am Feuer) | S65 „Marco“ → Marco reicht eine Schale Suppe. S66 → Marco spricht. S66 „Welt“ → Ace hört zu und zieht die Decke enger (Mund zu). S66 „Wort“ → Ace schaut über die Schulter zu Whitebeard. | HT beide · PI→Suppe · PI→Marco · PI→Ace · ÜS Ace → Whitebeard hinten. HG: Laterne pendelt, Crew am Feuer, Wellen | vordergrund segel | auto (oben) | Wellen, Feuer, Schale, Stimmen fern | – |
| E03 | 67–69 · 7,4 s | N4 `'deck'`, dann `'segel'`, Tag | Ace (mit Hut), Whitebeard, Marco, Deck-Crew (5–6), Ace als Schattenriss von hinten | S67 „kniest“ → Ace kniet vor Whitebeards Sitz. S68 „Zeichen“ → Whitebeards Zeichen groß auf dem Segel. S68 „Rücken“ → Ace davor als Schattenriss von hinten. S69 „Du“ → Halbtotale: die Crew steht um Ace. S69 „Kommandant“ → Crew jubelt, Marco klopft Ace auf die Schulter, Ace hebt die Faust und grinst. Der Hut sitzt die ganze Szene. | GK beide · PI→Ace · PI→Zeichen auf dem Segel · W Segel + Schattenriss (kurz) · HT Jubel · PI→Ace grinst. HG: Segel bläht sich, Flagge flattert, Crew | iris (Whitebeards Sitz) | auto (unten) | Knie auf Holz, Segel schlägt, Jubel | – |
| E04 | 70–75 · 16,3 s | N4 `'deck'`, Nacht, `feuer: true` | Ace, Whitebeard, Deck-Crew (5–6) mit Marco, Thatch und Teach | S70 „Geheimnis“ → Ace allein an der Reling, Blick unten. S71 „Nachts“ → Ace steht vor Whitebeard. S71 „Roger“ → Ace nah, Blick hoch (Mund zu). S72 „lacht“ → Whitebeard lacht. S73 → er spricht. S73 „Wir“ → Whitebeard nah, er spricht weiter. S74 „ersten“ → Ace: Schreck. S74 „egal“ → seine Augen nah: Lächeln mit Tränen. S75 „Familie“ → Crew am Feuer, Ace mittendrin. | HT Ace · PI→Fäuste an der Reling · GK beide · PI→Ace (Mund zu, Blick zu Whitebeard) · PI→Whitebeard lacht · HT Whitebeard spricht · PI→Whitebeard · PI→Ace (Schreck) · PI→Aces Augen (Lächeln mit Tränen) · HT Crew am Feuer · PI→Ace mittendrin. HG: Sterne, Laterne, Feuer, Wellen | vordergrund wolke | auto (Whitebeards Kopf oben beachten) | Wellen, Lachen tief, Feuer, Krüge | – |
| F01 | 76–77 · 7,1 s | N4 `'deck'`, Tag | Ace, Teach, Deck-Crew (2–3) mit Thatch | Ab Szenenbeginn: Ace vorn an Deck, hinter ihm Teach. S76 „Teach“ → Teach nah, er isst Kuchen. S77 „lacht“ → beide im Bild, Teach lacht breit. S77 „oben“ → er winkt ab. | HT Ace vorn, Teach hinten · PI→Teach · GK beide. HG: Crew trägt Fässer, Segel, Möwen | reissschwenk | auto | Lachen, Kauen, Fässer rollen | – |
| F02 | 78–80 · 10,7 s | N4 `'deck'` Tag, dann `'wand'` mit `nebel` (Nacht), dann `meer.js` `zeit: 'nacht'` | Thatch, Teach, Schattenwand Thatch und Teach | S78 „Teufelsfrucht“ → Thatch hält die dunkle Frucht hoch. S79 „Teach“ → Teach hinten an der Tür, im Schatten. S79 „gewartet“ → seine Augen nah. S80 „Nacht“ → nur Schatten an der Wand, der große wächst hinter dem kleinen hoch. S80 „Thatch“ → Schnitt: die Frucht rollt über die Planken. S80 „flieht“ → ein Ruderboot verschwindet. | HT Thatch · PI→Frucht · HT Teach an der Tür · PI→Teachs Augen · HT Schattenwand · PI→Frucht rollt · W Boot (kurz) · PI→leere Stelle an Deck. HG: Laterne pendelt, Nebel, Wellen | zoomPunkt (Teachs Auge) | auto (oben) | Laterne, dumpfer Schlag (leise), Frucht rollt, Ruder | – |
| F03 | 81–85 · 12,7 s | N4 `'deck'`, Morgen, `halbmast: true` | Ace, Whitebeard, Deck-Crew (4–5) mit Marco | Ab Szenenbeginn: Ace packt den Rucksack. S81 „dich“ → Ace nah, er zieht den Riemen fest. S81 „Schuld“ → Blick hart. S82 „Whitebeard“ → eine große Hand kommt ins Bild. S82 „fest“ → sie liegt auf Aces Schulter. S83 → Whitebeard spricht. S83 „schlechtes“ → beide im Bild, die Hand liegt noch auf der Schulter. S84 „nicht“ → Ace schiebt die Hand weg. S85 → Ace spricht, Wut. | HT Ace · PI→Ace · PI→Hand auf Schulter · PI→Whitebeard · GK beide · PI→Ace. HG: Flagge auf halbmast weht, Wellen, Möwen, Taue schwingen (die Crew steht still) | klinge | auto (unten) | Rucksack, Schritte, Wind | – |
| F04 | 86–88 · 7,4 s | N4 `'bordwand'`, Abend, dann `meer.js` `zeit: 'abend'` | Ace, Whitebeard (an der Reling) | S86 „Boot“ → Ace springt ins Feuer-Boot (Schiff S2), die Flamme treibt es an. S87 „allein“ → Whitebeard schaut ihm nach. S88 „zerstört“ → Boot klein, vorn Sturmwolken und ein ferner dünner Blitz (setzt die Szene dazu). Danach Nachlauf (Teilgrenze). | GK Sprung · MF Boot (Boot bleibt in der Bildmitte, Wellen und Gischt tragen die Fahrt) · PI→Ace · HT Whitebeard · W Boot + Sturm (Ausnahme: die Weite ist die Aussage, langsame Fahrt). HG: Wellen, Gischt, Blitze fern | schub links | auto | Flamme faucht, Gischt, Donner fern | – |

### Teil 3 – Akt 3 (Sätze 89–133, geschätzt 125 s = 2:05)

| Szene | Sätze | Ort | Figuren | Handlung Wort → Bild | Kamera | Ein | UT | Geräusche | Vorlage |
|---|---|---|---|---|---|---|---|---|---|
| G01 | 89 · 2,5 s | `meer.js`, `zeit: 'sturm'` | Ace | S89 „jagst“ → das Feuer-Boot (Schiff S2) rast durch hohe Wellen, Ace hält den Hut fest. | MF Boot (Boot bleibt in der Bildmitte) · PI→Ace. HG: Wellen, Regen, dünner Blitz (setzt die Szene dazu, nie Vollbild) | vordergrund welle (nur im Langvideo) | auto | Sturm, Flamme, Donner | – |
| G02 | 90–95 · 16,9 s | `wueste.js` | Ace, Ruffy 17, Strohhut-Crew (fünf, Gruppe hinten) | Ab Szenenbeginn: Ace im Wüstenwind. S90 „triffst“ → Ace und Ruffy stehen sich gegenüber, beide grinsen. S90 „Bruder“ → Faust an Faust. S91 „Crew“ → Crew hinter Ruffy. S92 „verbeugst“ → Ace verbeugt sich. S92 „bittest“ → die Crew staunt (Münder zu). S93 „gibst“ → Hand-Aufsicht: Aces Hand kommt ins Bild. S93 „Zettel“ → der Zettel liegt in Ruffys Hand (Faden Hand-Aufsicht, heil). S94 → Ace spricht. S95 „Merk“ → Zettel nah. | HT Ace · GK beide · PI→Fäuste · HT Crew · GK Verbeugung · HT Crew staunt · PI→Hand-Aufsicht · PI→Ace · PI→Zettel. HG: Sand weht, Karawane, Palast-Fahnen | wirbel (Sand) | auto (oben) | Wind, Sand, Stoff, Papier | F05 |
| G03 | 96–101 · 14,2 s | N5 `'ruine'`, Nacht | Ace, Blackbeard (`mantel`) | Ab Szenenbeginn: Ace geht durch die Trümmer. S96 „Teach“ → Blackbeard sitzt auf Trümmern. S97 „Blackbeard“ → sein Gesicht nah, breites Grinsen. S97 „Finsternis“ → schwarzer Rauch um seine Hand. S98 „anschließt“ → streckt die Hand aus. S99 „Nein“ → Ace schüttelt den Kopf, Fäuste brennen. S100 „Sonne“ → Ace von unten, die Feuerkugel über ihm. S100 „Finsternis“ → weit: die schwarze Wand steht gegen die Feuerkugel. S101 „Du“ → der Hut fällt ins Bild. S101 „verlierst“ → der Hut liegt am Boden (D8), dunkler Rand zieht zu (Vignette bis 80 %, Mitte bleibt sichtbar). | GK Ace · HT Blackbeard · PI→Blackbeard · PI→Hand · GK beide · PI→Ace · U Ace mit Feuerkugel · W Sonne gegen Finsternis (kurz) · PI→Hut am Boden. HG: Rauch zieht, Glut flackert, Asche weht, Stofffetzen flattert | vordergrund rauch | auto (oben) | Wind, tiefes Dröhnen, Feuer, Stille am Schluss | – |
| H01 | 102–106 · 13,9 s | `gefaengnis.js`, `teil: 'zelle'`, `stock: 'blau'` | Ace (`ketten`), Jinbe (in Ketten), Garp | S102 „Marine“ → Ketten schließen sich. S103 „angekettet“ → Ace kniet in Ketten. S104 „Neben“ → Jinbe sitzt daneben. S104 „Jinbe“ → Jinbe nah. S105 „Garp“ → Garp vor dem Gitter. S105 „sagst“ → Garp nah (Mund zu). S106 → Ace spricht. | PI→Ketten · GK Ace · HT Ace+Jinbe · PI→Jinbe · ÜS Garp → Ace · PI→Garp · PI→Ace. HG: Staub im Lichtstrahl, Tropfen, Ketten schwingen (Fackeln nur, wenn die Zelle sie hat) | vordergrund mantel | auto (oben) | Ketten, Tropfen, Schritte | J02 |
| H02 | 107–109 · 12,3 s | `marineford.js` `'geruest'`, Menge unten `'platz'`; Erinnerungsbild N2 `'aussen'` | Ace (`ketten`), Marine-Chef (Schatten), Marine-Menge, Rouge (Erinnerungsbild) | S107 „Gerüst“ → Ace oben, kniend. S108 „verrät“ → Schatten mit Sprech-Schnecke. S108 „Welt“ → weit: die Menge unten raunt. S108 „bist“ → Ace nah, Kopf gesenkt. S109 „Mutter“ → rundes Erinnerungsbild: Rouge mit roter Blüte. S109 „Vaters“ → Ace senkt den Blick. | U Gerüst · HT Ace · PI→Schnecke · W Menge (kurz) · PI→Ace · HT Ace + Erinnerungsbild · PI→Aces Gesicht. HG: Flaggen, Soldaten, Wolken | schub hoch | auto (unten) | Wind, Menge raunt, Lautsprecher (Effektton) | J04 |
| H03 | 110–113 · 11,1 s | `marineford.js` `'bucht'`, für Ace `'geruest'` | Whitebeard (steht auf Schiff S1, mit Waffe), Ruffy 17, Ace (`ketten`) | S110 „taucht“ → Whitebeards Schiff (Schiff S1) schießt aus dem Wasser, Fontäne (Effekt der Szene). S110 „ganzen“ → Whitebeard steht am Bug. S111 „Himmel“ → das Kriegsschiff (Schiff S4) fällt. S111 „Ruffy“ → Ruffy vorn auf dem fallenden Schiff. S112 „Du“ → Ace am Gerüst, nah, die Ketten spannen sich. S112 „verschwinden“ → Ace schreit. S113 → Ruffy spricht. | W Auftauchen (kurz) · HT Whitebeard · O Schiff fällt · PI→Ruffy · PI→Ace · PI→Ruffy. HG: Eisschollen, Fontäne, Soldaten | vordergrund nebel | auto | Wasser bricht auf, Jubel, Pfeifen im Fall, Aufschlag | – |
| H04 | 114–116 · 5,6 s | `marineford.js` `'platz'` und `'geruest'` | Ace (`ketten`), Marine-Menge, Piraten-Menge | S114 „kämpfen“ → Menge kämpft, Soldaten fallen um (keine Wunden). S115 „weinst“ → Tränen bei Ace. S116 „leben“ → Ace hebt den Kopf. | MF Menge · PI→Ace · PI→Augen. HG: Rauch, Asche, Flaggen | reissschwenk | auto (unten) | Schlacht fern, Rufe, Ketten | – |
| I01 | 117–119 · 7,4 s | `marineford.js` `'geruest'`, `'platz'`, `'bucht'` | Ruffy 17, Ace (ohne Hut) | S117 „Ketten“ → Schlüssel dreht, Ketten fallen. S118 „Seite“ (erstes Vorkommen) → beide rennen, Feuerfaust und Gummi-Arm. S119 „Schiffe“ → Schiffe in der Bucht (Schiff S1). | PI→Schlüssel · GK beide · MF Rennen · PI→beide grinsen · W Bucht (kurz) · PI→Ruffy. HG: Soldaten weichen, Rauch, Asche | klinge | auto | Schlüssel, Ketten fallen, Schritte, Feuer | J06–J09 |
| I02 | 120–122 · 6,8 s | `marineford.js` `'ruinen'` | Akainu, Ace, Ruffy 17 | S120 „Akainu“ → Akainu hinten, Glut an der Faust. S121 → er spricht. S121 „Versager“ → Ace im Laufen, nah, seine Augen werden schmal (Mund zu). S122 „stehen“ → Aces Füße stoppen, er dreht den Kopf. | HT Akainu · PI→Akainu · PI→Ace im Laufen · PI→Aces Füße · PI→Ace. HG: Glut-Risse, Asche, Rauch | vordergrund flamme | auto (oben) | Glut zischt, Schritte stoppen, Wind | J06–J09 |
| I03 | 123–127 · 13,9 s | `marineford.js` `'ruinen'` | Ruffy 17, Ace, Akainu (Rand) | S123 „Knie“ → Ruffy kniet. S123 „Zettel“ → seine Hand greift nach dem Zettel (Hand-Aufsicht, glimmt). S124 „aus“ → Glutlicht fällt auf Ruffy. S125 „dazwischen“ → Ace steht vor Ruffy, Arme breit, oranges Gegenlicht. S126 „Versprechen“ → Aces Gesicht ruhig. S127 „fällst“ → Ace sinkt nach vorn. S127 „Arme“ → Ruffy hält ihn (Umarmung). S127 „Zettel“ → Hand-Aufsicht: der Zettel brennt. S127 „Asche“ → er zerfällt. | HT Ruffy · PI→Hand-Aufsicht · PI→Ruffy Gesicht · GK Ace davor · PI→Ace · HT Umarmung · PI→Asche. HG: Asche, Glut, Rauch | zoomPunkt (Zettel) | auto (oben) | Glut, dumpfer Schlag (leise), Stille, Papier knistert | J06–J09 |
| I04 | 128–130 · 7,1 s | `marineford.js` `'ruinen'` | Ace (ohne Hut), Ruffy 17 | S128 „Antwort“ → Gesicht an Gesicht. S129 → Ace spricht, Lächeln mit Tränen. S130 „Du“ → beide im Bild. S130 „Lächeln“ → Augen zu, seine Hand rutscht von Ruffys Schulter, er sinkt zur Seite (liegt flach, Beine in Körperrichtung). | PI→beide Gesichter · PI→Ace · HT beide · PI→Aces offene Hand am Boden, Asche fällt. HG: Asche fällt, Glocke pendelt, Rauch | blinzeln | auto (voraussichtlich oben) | Atem, Glocke fern, Wind | J06–J09 |
| I05 | 131 · 3,7 s | `dressrosa.js`, `teil: 'arena'` | Sabo erwachsen | S131 „Feuerfrucht“ → Sabo am Podest beißt in die Frucht aus der Truhe. S131 „lebt“ → Flamme in seiner Faust. | HT Sabo · PI→Faust. HG: Publikum jubelt, Wasserring wellt, Fahnen | wirbel (Orange) | auto (unten) | Biss, Feuer zündet, Publikum | M04 |
| I06 | 132 · 4,9 s | `treppe_grab.js`, `teil: 'grab'` | Sabo erwachsen | Ab Satzanfang: Sabo am Grab, am Stein Aces Hut (D8) und Dolch, zwei Schalen stehen schon. S132 „leben“ → Hut und Dolch nah. S132 „liebt“ → Sabo stellt die dritte Schale ab (Faden). Rundes Erinnerungsbild: drei Kinder am Stumpf. | GK Sabo am Grab · PI→Hut und Dolch · PI→drei Schalen · HT Grab + Erinnerungsbild. HG: Blätter fallen, Gras und Baumkrone wiegen, Räucherrauch steigt | vordergrund wolke | auto (unten) | Wind, Blätter, Schale wird abgestellt | – |
| I07 | 133 · 4,6 s | N1 `'gasse'`, Abend, wie A01 | Ace Kind, 3 Hafenpiraten | S133 „Jungen“ → Ace als Kind nah. S133 „Fremden“ → die Männer von unten. S133 „Frage“ → Startbild: genau die Stellung von A01 bei t = 0. Nachlauf, dann Loop. | PI→Ace Kind Gesicht · U Männer · GK alle (Startbild, mit Fass, dieselbe Kamera wie A01 bei t = 0). HG wie A01: Laterne schwingt, Wäsche weht, Katze | zoomBild (Schale) | auto | Gasse wie A01 | – |

## 6. Musik je Akt

- Akt 1: neugierig und warm, wird ab C03 ernst.
- Akt 2: Abenteuer, breit; ab F02 dunkel.
- Akt 3: spannend und schwer; ab I03 still, ein einzelnes Instrument; I07 zurück zum Anfangsmotiv.

Einzelheiten und die Enden von Teil 1 und 2: `tonliste.md`, Abschnitt c).

## 7. Offene Punkte

### (a) Ali entscheidet

1. **Satz 11** weicht von der Vorlage ab: Dort nennt Rouge das Kind Gol D. Ace, den Namen Portgas wählt Ace später selbst. So lassen oder ändern? Empfehlung: so lassen, der Faden „Name der Mutter“ braucht diesen Anfang. Bei einer Änderung muss vor Satz 109 weiter gesagt sein, dass Portgas der Name der Mutter ist; A03 wird erst danach angepasst.
2. **Kurzteile:** An den Grenzen neu rendern (ohne Übergang, mit 1 s Pause) statt nur schneiden? Empfehlung: ja, sonst endet ein Teil mitten im Wisch, und Teil 2 und 3 fangen mitten im Wisch an. Die Pause macht Teil 1 und Teil 2 je etwa 0,5 s länger.
3. **D03 und D04:** neuer Ort N6 „Felsinsel“? Empfehlung: erst die Strände O50 (`syrup_kueste.js`), O16 (Fraueninsel) und O52 am Code prüfen. Passt keiner für Whitebeard und die Crew, N6 bauen.
4. **I05:** Arena von Dressrosa statt Strahlen-Hintergrund? Empfehlung: Arena (vorhanden, der richtige Ort).
5. **C02:** am Müllberg statt an Dadans Hütte, ohne Piraten als Helfer im Bild? Empfehlung: ja.
6. **A03:** Liegt Rouge in Satz 11 im Bett? Empfehlung: ja, so planen es Figur und Ort.
7. **Deck-Crew:** Marco (E03, E04, F03), Thatch (E04, F01) und Teach (E04) als Gäste? Empfehlung: ja, so kennt man Thatch und Teach vor F02.
8. **Spade-Crew:** vorhandene Piraten (Shanks' Leute aus ruffyleben01) oder eigene Datei mit Aces Vize? Empfehlung: vorhandene.
9. **Angreifer in D01:** fremder Pirat oder Marine-Soldat? Empfehlung: fremder Pirat (vorhandener Bergräuber mit Säbel).
10. **Whitebeard:** Film-Maßstab 0,40 bis 0,46 und Kopfgröße am Vergleichsbild mit Ace und Jinbe. Empfehlung: mit 0,40 beginnen. Waffe nur in H03.
11. **Probebilder:** Schattenwand B05 (die fertige Wand zeigt eine ausholende Faust und den hängenden Jungen; Empfehlung: eigene, ruhigere Schatten), Schattenwand F02, Aces Tod (I03, I04), Whitebeard auf dem Schiff (H03).
12. **C06 und C04:** Ufer aus `fuschia_hafen.js` (mit Windmühlen) und Ace mit dem Brief an der Klippe? Empfehlung: ja.
13. **B04:** Laub in drei Farben als Effekt der Szene? Empfehlung: ja, keine vorhandene Datei ändern.
14. **I06:** Flagge am Grab? Empfehlung: weglassen.
15. **Rouge im Erinnerungsbild (H02):** Gesicht leicht sichtbar oder ganz im Gegenlicht? Empfehlung: leicht sichtbar, Augen zu.
16. Stimmen, Uhrzeiten, Thumbnail und das offene Ende von Teil 1 und Teil 2 (ohne Loop): Fragen in `stimme_bloecke.md`, `tonliste.md`, `upload_paket.md`.

### (b) Am Code prüfen

1. Mehrere Orte oder Ansichten in einer Szene. Tag und Nacht in einer Szene (E01, F02, D03).
2. Teilgrenzen: Szene ohne `ein` rendern, Lage und Länge des Übergangs.
3. `wort()`: Anführungszeichen vor dem Wort (S48). `k`, wenn ein Wort zweimal im Satz steht (S60 „auf“, S118 „Seite“: gemeint ist jeweils das erste, laut Heft 03 also `k` = 1). Kurze Wörter als Haken („Du“, „und“, „Wir“): Im Skript ist jeder Haken als Wortanfang in seinem Satz eindeutig. Am Code nur prüfen, dass `wort()` genauso zählt.
4. Startbild und Klippe als eigene Funktionen. Kann `klippe(b)` die Besetzung wechseln?
5. Rundes Erinnerungsbild (H02, I06): Gibt es eine Funktion? Kann sie einen zweiten Ort zeigen?
6. `zoomBild`: Braucht es ein Rechteck der alten Szene (I07: Schale aus I06)?
7. Ruffy mit 17: welche Figur in G02, Hut-Zustand in H03–I04. Steckbrief mit Ace.
8. Was `figur_ace_plus.js` kann: nass mit Decke, Rucksack, liegen und aufsetzen.
9. Spalte „Vorlage“ und I05 (ist M04 die Szene mit der Feuerfrucht?).
10. `gefaengnis.js`, Zelle: Fackeln, Anker `gitter`, Platz für drei Figuren. `meer.js`: 2000 breit, `mehr.bootY` für ein eigenes Boot. N3: Abend ohne Feuer.
11. Dunkle Frucht: Hat `erstelleTeufelsfrucht` eine Farboption? Markenzeichen auf der Kiste: welche `art`.
12. Alles Weitere: `orte_neu.md` Abschnitt 13 (Punkte 15–27), `figuren_neu.md` Abschnitt 18 (Punkte 11–19).
13. Takt mit echter Stimme: Stehzeit jeder Einstellung mit dem Messmodus messen. Schon in der Schätzung an der Grenze von 3 s: A03 („findet“ bis „Namen“, 3,1 s; die Bilder zu Satz 11 bleiben bis zu Alis Antwort auf Frage 1, wie sie sind), D02 (Ace vor dem Zeigen), D03 (Szenenbeginn bis „Jinbe“), H01 und I04 (erstes Bild), I03 (erstes Bild). Totalen an der Grenze von 1,5 s: A02 (Himmel, 1,6 s von „Roger“ bis „stirbt“), C03 (Feuer, 1,5 s), H03 (Auftauchen, 1,5 s). Alle anderen Totalen liegen in der Schätzung bei 0,9 bis 1,3 s. C06 und F04 stehen am Schluss länger, das ist der Nachlauf der Kurzteile.
14. Zwei `vordergrund`-Übergänge hintereinander mit anderer Sorte: C03 → C04 (flamme, segel), D01 → D02 (welle, zeitung), G03 → H01 (rauch, mantel). Am Prüfstand ansehen, ob sie verschieden genug wirken. Rauch und Mantel sind beide dunkel; Ausweich für H01: `blinzeln`.
15. Hand-Aufsicht in G02: Aces Hand legt den Zettel in Ruffys Hand. Kann `handAufsicht` eine zweite Hand zeigen?

### (c) Umfang: was neu zu bauen ist

v1 nannte fünf Figuren, drei Schatten und fünf Orte. Es ist etwa doppelt so viel:

| Was | Zahl | Im Einzelnen |
|---|---|---|
| Orte | 6 neue Dateien mit 10 Ansichten | N1 (1), N2 (2), N3 (1, mit und ohne Feuer), N4 (4, vier Tageszeiten, groß), N5 (1), N6 (1, entfällt, wenn ein vorhandener Strand passt) |
| Schiffe | 4 | S1 (groß), S2, S3, S4 |
| Dinge | 9 und 4 Kleinteile | D1–D9; Tuchbündel, Sprech-Schnecke, Trinkschale, Decke. Vielleicht ein Steckbrief mit Ace |
| Figuren mit Skelett | 5 | Whitebeard (groß), Blackbeard (groß, zwei Outfits), Marco, Thatch, Rouge |
| Schatten | 1 Baustein mit 7 Umrissen | Roger, Whitebeard-Wolke, Marine-Chef, Sabos Vater mit Hand, Thatch, Teach, Ace von hinten |
| Gruppen | 2 kleine Dateien | 2–3 Matrosen für die Deck-Crew, neues Aussehen für die Piraten-Menge |
| Helfer | 3 | Whitebeards Zeichen, Startbild, Klippe |
| Szenen | 40 | 12 davon wechseln den Ort oder die Ansicht |

Vorhanden und wiederverwendet: 18 Ansichten aus 9 Orts-Dateien, alle Figuren aus Akt 1 außer Rouge, Roger und Sabos Vater, dazu Jinbe, Akainu, Marine, Strohhut-Crew, Marine-Bote, Spade-Crew und Angreifer.

Reihenfolge und was parallel geht: `figuren_neu.md` Abschnitt 2 und 16, `orte_neu.md` Abschnitt 10. Akt 1 braucht an Neuem nur: Rouge, Rogers Wolke, Sabos Vater, N1, N2, N3, S4 (fern), Tuchbündel, Strichliste und Sabos Brief.
