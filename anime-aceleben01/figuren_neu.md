# aceleben01 – Neue Figuren (Steckbriefe)

Stand 25.12.2026 · zu `skript_v1.md` (133 Sätze) und `BAUPLAN.md` (Bauplan v2, 40 Szenen) · Stil 3 „Tusche Plus“

Diese Datei ist eine Arbeitsunterlage. Sie enthält keinen Code. Mit ihr kann ein anderer Chat jede neue Figur sofort bauen.

Unabhängig geprüft am 25.12.2026 gegen Skript, Bauplan (alle 40 Szenen), Katalog und Stil-Handbuch. Was die Prüfung geändert hat, steht in Abschnitt 17. Was offen bleibt, steht in Abschnitt 18.

Am 25.12.2026 an den Bauplan v2 angeglichen. Was dabei geändert wurde, steht am Ende der Datei unter „Abgleich mit Bauplan v2“. Wo diese Datei und der Bauplan v2 sich widersprechen, gilt der Bauplan v2.

**So liest du die Kennzeichen:**

- **(am Code prüfen)** = aus den Heften abgeleitet, nicht am Code gesehen. Das Paket `anime_tusche_plus/` war beim Schreiben nicht vorhanden.
- **(im Wiki prüfen)** = Aussehen aus dem Gedächtnis beschrieben. Heft 01, Abschnitt 15 verlangt: vor dem Bau im Wiki nachlesen („Erscheinung“), nie raten. Was im Wiki nicht steht, im Dateikopf als „angenommen“ kennzeichnen.
- **Startwert** = Zahl zum Anfangen. Am Probebild und mit dem Skelett-Test nachstellen.

---

## 0. Was für alle neuen Figuren gilt

**Ergebnis der Katalog-Prüfung (Heft 02, per Suche):**

| Gesucht | Treffer im Katalog | Folge |
|---|---|---|
| Whitebeard, Newgate, Weißbart | nur ein Satz bei Ace („Rückentattoo fehlt“) | neu bauen |
| Blackbeard, Teach | keiner | neu bauen |
| Marco, Thatch | keiner | neu bauen |
| Rouge, Roger (als Figur) | keiner | neu bauen |
| Sengoku, Flottenadmiral, Marine-Chef | keiner | neu, nur Schatten |
| Sabos Vater, Adliger in Zivil | keiner (es gibt nur den Weltadligen im Schutzanzug, F4.5) | neu, nur Hand und Schatten |
| Marine-Bote | kein eigener Eintrag, aber `erstelleMarine` (F6.1, `nr` 0–5) | **wiederverwenden** |
| Spade-Crew | kein eigener Eintrag, aber `erstelleShanksCrew` aus `flach2d/figur_shankscrew_plus.js` (F2.2, `nr` 3–5 sind namenlose Piraten) und die Baukästen | **wiederverwenden oder Baukasten** |
| Angreifer mit Säbel (D01, Satz 47) | kein eigener Eintrag, aber `erstelleBandit` (F2.9, Pose `drohen` = Säbel hoch) und `erstelleMarine` (F6.1, Säbel an der Hüfte) | **wiederverwenden** (Abschnitt 13.3) |
| Schatten an der Bretterwand (B05) | Ort O34 `orte/muellberg_schuppen.js` hat schon `teil: 'schatten'` (nahe Schattenwand mit Lampenlicht, Anker `schattenwand`) | **wiederverwenden**, keine neue Figur, solange Ali am Probebild nichts anderes entscheidet. Empfehlung des Bauplans v2: eigene, ruhigere Schatten (Abschnitt 12.2) |
| Kind von hinten an der Klippe (A02, B02, C05) | Faden `klippe(b)` in `szenen/hilf_faeden.js` (Heft 03, Abschnitt 14) und Ansicht `teil: 'klippe'` in `corvo_berg.js` | Ansicht **wiederverwenden**. Der Faden wird nach Bauplan v2 eine eigene Funktion in der Hilfsdatei des Films. `klippe(b)` zeigt zwei Kinder und kommt nur für C05 in Frage, wenn sie passt (Abschnitt 12.3) |
| Figur im Bett unter einer Decke | keine Figur, aber Ort O35 `orte/mutter_zimmer.js`: Die Bettdecke liegt als eigene Ebene (72) vor der Figur und verdeckt die Beine; Anker `bett_kopf`, `bett_fuss` | **als Vorbild für Rouges Bett**; so plant es auch `orte_neu.md`, N2 (Abschnitt 8.8) |
| Hut wird aufgesetzt (E03) | Faden `hutHand(b, geber, nehmer, …)` in `szenen/hilf_faeden.js` | **entfällt.** Nach Bauplan v2 gibt es in E03 keine Hut-Übergabe. Ace trägt den Hut ab D01, er sitzt die ganze Szene. Dieser Film braucht den Faden nicht |

**Vorhandene Bausteine, die helfen:**

| Baustein | Datei | Wofür hier |
|---|---|---|
| Vorbild Hauptfigur | `flach2d/figur_ruffy_plus.js` | Aufbau, Schnittstelle |
| Großer Mann mit Umhang und Optionen | `flach2d/figur_shanks_plus.js` (Maße: Oberarm 250, Unterarm 232, Oberschenkel 406, Unterschenkel 394, Knöchel 84) | Marco, Thatch; Umhang über den Schultern für Whitebeard und Blackbeard |
| Menschen-Baukasten „dorf“ | `flach2d/hilf_dorf_plus.js` (`baueMensch`, `kopfUm`, Haare) – so sind laut Dateikopf Garp (124 Zeilen), Rayleigh (97 Zeilen), Dadan und Shanks' Crew gebaut. Kaido (147 Zeilen) und Big Mom nennen ihn auch im Dateikopf; die Helfer-Liste des Katalogs führt beide aber bei `hilf_neuewelt_plus.js` (am Code prüfen) | Marco; Blackbeard nur als zweite Wahl |
| Menschen-Baukasten für Gruppen | `flach2d/hilf_mensch_plus.js` (`baueMensch`, `schrift`) – so sind die Marine-Soldaten gebaut | Thatch, Crew |
| Riese mit innerer Vergrößerung (Linien wachsen mit) | `figur_admiral_plus.js` (in Shanks-Einheiten gebaut; Akainu SK 1,54, Breite `bw` 1,22, Film-Maßstab 0,6), `figur_kuma_plus.js` (RIESE 3,37, Film-Maßstab 0,28), `figur_moria_plus.js` (SK 3,34, Film-Maßstab 0,30) | Whitebeard, Blackbeard |
| Großer Mann über `groesse` | `flach2d/hilf_neuewelt_plus.js` (`baueFigur`): Jinbe = Entwurf 1700 × `groesse` 1,5; Doflamingo = Entwurf 1870 × 1,386 | zweite Wahl für Blackbeard (am Code prüfen, ob die Linien mitwachsen) |
| Mantel lose über den Schultern, goldene Schulterstücke | `figur_admiral_plus.js` (Marine-Mantel), `figur_garp_plus.js` (Mantel, Epauletten), `figur_shanks_plus.js` (Umhang) | Whitebeard, Blackbeard `mantel` |
| Sitz in der Figur | Pose `sitzen_thron` in `figur_arlong_plus.js` und `figur_doflamingo_plus.js` (dort zeichnet `zustand.thron = 1` den Thron mit) | Vorbild für Whitebeards `thronen` |
| Frau, schmal | `flach2d/figur_nami_plus.js` (Schulter ±104, Oberarm 205, Unterarm 192, Oberschenkel 360, Unterschenkel 350) | Rouge |
| Dinge mit Griff | `flach2d/dinge_plus.js`, im Film `ding(b, erstelle…, { massstab, ebene, punkt, variante })`, dann je Bild `halten(fig, 'R', d)` | alles, was eine Figur in der Hand hat |
| Menge | `flach2d/hilf_menge_plus.js` (`erstelleMenge(stil, { … }, A)`; `A` ist vermutlich das Aussehen, am Code prüfen), `mengeMarine` | Hintergrund |
| Kleine Zeichen-Helfer | `flach2d/hilf_brueder_plus.js`: `schale(T, p, r, fuell, w)`, `flamme`, `kette`, `schelle`, `zettel`, `boot`, `flagge` | Trinkschale, Suppenschale, Ketten (Abschnitt 15) |
| Fäden | `szenen/hilf_faeden.js`: `klippe(b)`, `handAufsicht(b, { boden })`. Den Faden `hutHand(b, geber, nehmer, …)` braucht dieser Film nicht mehr | Klippe von hinten (nach Bauplan v2 nur für C05, wenn sie passt; sonst die eigene Funktion des Films). Hand-Aufsicht mit Zettel (G02, I03) |
| Von außen gepackt | `punktWelt(fig, 'brust', …)` und `greifen(fig, 'R', punkt, staerke, { hand })` (Heft 03, Beispiel J11) | Whitebeards Hand auf Aces Schulter (F03), Marcos Hand auf Aces Schulter (E03), die Hand des Vaters an Sabos Arm (C02) |

**Feste Regeln (Heft 01, `alis-zusatzregeln.md`):**

- Maßstab 850 Pixel je Meter. Jede Figur in echter Größe bauen. Riesen bekommen einen **Film-Maßstab** in den Dateikopf.
- Jedes Material hat fünf Töne: `h` Grundton, `s` Schatten, `r` Rücklicht, `l` Innenlinie, `g` Glanz. Innenlinien nie schwarz. Kontur immer Tinte `0d0b10`.
- Feste Farben überall gleich: Zähne `fbfaf5`, Mundhöhle `5c1018`, Zunge `d9605e`, Nagel `fbdcc4`, Träne `bfe4fb`, Gold `f3c93c` / `a8761c` / `fff0a0`.
- Pflicht-Gesichter je Menschenfigur: das Standard-Gesicht, dazu `neutral`, `ernst`, `wut`, `traurig`, `schreck`, `lachen`. Bösewichte zusätzlich `hohn`.
- Schnittstelle wie Ruffy: `erstelle<Name>(stil, { x, y, massstab, …Optionen })` → `{ wurzel, knochen, zustand, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere }`.
- Im Film: `figur(b, erstelle<Name>, { x, y: ort.boden, massstab, ebene: 60, name, …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`. Gefühl mit `gefuehl(fig, name)`. Zweite Figur in der Szene: `fig.zeichner.basis = 100`, dritte 200.
- Vorhandene Dateien nie ändern. Immer eine neue Datei anlegen. Probe-Ordner: `code/blaetter/<name>_plus/` (probe.js, blatt.py, pruef_skelett.mjs).
- Erst Skelett-Test bis „OK“, dann Blatt rendern, jedes Einzelbild groß ansehen, dann an Ali. Erst nach „passt“ in die Szenen.
- Nie Bilder aus dem Anime einbetten oder abpausen. Keine echten Firmenlogos. Alles frei aus Formen.
- Kein verletztes Kind. Tod ohne Wunde. Blut nur dezent.
- **Arme:** jede Hand bleibt auf ihrer Körperseite. Unterarme kreuzen sich nicht. Ellbogen zeigt nach außen oder unten. Große Armbewegungen über die Gelenkwinkel mischen, nicht über den Handpunkt. Linker und rechter Arm nie spiegelgleich und nie im selben Moment. Das gilt auch im Sitzen: ein Arm liegt etwas anders als der andere. Muss eine Hand zum Mund (essen, trinken), ist das eine Ausnahme mit Grund; dann den Arm mit Absicht nach vorn legen (`zustand.arm.R = 'vor'`).
- **Liegen:** Körper flach, Beine in Körperrichtung, Unterschenkel nicht gekreuzt, Fersen am Boden. Hinlegen ist ein Ablauf (Knie → Hand stützt → Hüfte → Oberkörper → Beine).

**Farben in dieser Datei:** Hauttöne folgen der Hautregel aus Heft 01, Abschnitt 4.2 (Schatten: Rot −15 %, Grün −28 %, Blau −37 %; Rücklicht in der Mitte; Linie dunkles Rotbraun). Jede Figur hat einen eigenen Hautton, der sich von Ace (`e8b787`) klar unterscheidet. Dunkle Teile haben helles, bläuliches Rücklicht. Weiße Teile haben kühlen blaugrauen Schatten. Helle, kräftige Stoffe der Hauptfiguren (Hose, Schärpe, blondes Haar) sind von Hand gewählt wie bei Ace und Shanks: Schatten bei rund 70–80 % des Grundtons und gleich kräftig. Dunkle Stoffe und Nebenfiguren sind nach der Schnellformel aus Abschnitt 4.1 gerechnet; das Handbuch erlaubt sie nur für Nebenteile. Wird ein Linienton `l` am Probebild fast schwarz, aufhellen: Innenlinien sind nie schwarz. Alle Werte sind Startwerte für das Probebild.

---

## 1. Übersicht

| Nr. | Figur | Stand | Szenen | Spricht | Aufwand |
|---|---|---|---|---|---|
| 1 | **Whitebeard** | neu, Riese, eigene Datei | D04, E01, E02 (hinten), E03, E04, F03, F04, H03; als Wolkenschatten D02 | Satz 59, 73, 83 | **groß** |
| 2 | **Blackbeard (Teach)** | neu, eigene Datei, zwei Outfits | F01, F02 (`bord`), G03 (`mantel`); als Gast in E04 (`bord`) | nein | **groß** |
| 3 | **Marco** | neu, eigene Datei | E01, E02; als Gast in E03, E04, F03 | Satz 66 | **mittel** |
| 4 | **Thatch** | neu, Baukasten | F02; als Gast in E04, F01 | nein | **klein** |
| 5 | **Rouge** | neu, nur Gegenlicht | A03, Erinnerungsbild H02 | nein | **klein** |
| 6 | **Roger** | Schatten (Wolke) | A02, C06 | nein | **klein** |
| 7 | **Marine-Chef** | Schatten mit Sprech-Schnecke | H02 | nein (Lautsprecher-Ton) | **klein** |
| 8 | **Sabos Vater** | Schatten + eine Hand im Ärmel | C02 | nein | **klein** |
| 9 | **Schattenwand Thatch/Teach** | Schatten | F02 (Satz 80) | nein | **klein** |
| 10 | **Marine-Bote** | Baukasten, vorhandene Figur | D02 | nein | **klein** |
| 11 | **Spade-Crew** | Baukasten, 2–3 Leute | D01 (Hintergrund), D04 (Hintergrund und eine eigene Halbtotale bei „fliehen“). Zieht als Teil der Deck-Crew mit | nein | **klein** |
| 12 | **Angreifer mit Säbel** | vorhandene Figur | D01 (Satz 47 „Klingen“) | nein | **klein** |
| 13 | **Whitebeards Deck-Crew** | vorhandene Figuren und Baukasten, 5–6 Leute | E01, E02, E03, E04, F01, F03 | nein | **mittel** |
| 14 | **Piraten-Menge** | Menge mit neuem Aussehen | H04 | nein | **klein** |
| 15 | **Ace als Schattenriss von hinten** | Schatten | E03 (Satz 68) | nein | **klein** |

Die Nummern 12 bis 15 sind beim Durchgehen aller 40 Szenen aufgefallen. Der Bauplan v2 führt sie jetzt in seiner Liste (Abschnitt 2): Angreifer mit Säbel, Deck-Crew, Piraten-Menge und Ace von hinten als Schattenriss. Steckbriefe: 13.3, 14 und 12.3.

Gäste: Marco (E03, E04, F03), Thatch (E04, F01) und Teach (E04) stehen im Bauplan v2 als Gäste der Deck-Crew. Alis Ja dazu steht noch aus (Abschnitt 18, Punkt 6; Empfehlung: ja).

**Schon da und darum hier nicht beschrieben:** die Schatten an der Bretterwand in B05 (Ort `muellberg_schuppen.js`, `teil: 'schatten'`) und das Kind von hinten an der Klippe in A02, B02, C05 (Faden Klippe; nach Bauplan v2 eine eigene Funktion in der Hilfsdatei des Films, `klippe(b)` nur für C05, wenn sie passt). Hinweise dazu in 12.2 und 12.3. Für B05 empfiehlt der Bauplan v2 eigene, ruhigere Schatten; Ali entscheidet am Probebild (12.2).

## 2. Empfohlene Bau-Reihenfolge

1. **Whitebeard.** Längste Arbeit, acht Szenen, drei Sprechsätze, Größen-Entscheidung. Das Figurenblatt früh an Ali schicken, damit die Wartezeit genutzt wird.
2. **Rouge, Roger-Wolke, Sabos Vater.** Klein. Nur sie blockieren Akt 1 (A02, A03, C02, C06). Danach kann Teil 1 komplett gebaut werden. Alle anderen Figuren von Akt 1 gibt es schon. Folgt Ali bei B05 der Empfehlung des Bauplans v2 (eigene, ruhigere Schatten), kommen diese Schatten für Akt 1 dazu (12.2).
3. **Blackbeard.** Erst Outfit `bord` (F01, F02, Gast in E04), dann `mantel` (G03).
4. **Marco.** Braucht das gemeinsame Zeichen aus Abschnitt 3.2.
5. **Thatch und die Schattenwand F02.** Zusammen, weil beide nur für F02 sind.
6. **Marine-Bote, Spade-Crew, Angreifer mit Säbel, Deck-Crew.** Fast nur Auswahl und Probebild. Die Deck-Crew braucht Marco, Thatch und Teach als Gäste (Abschnitt 14) und kommt darum nach Schritt 5.
7. **Whitebeard-Wolke (D02) und Ace als Schattenriss (E03).** Zwei Umrisse im Schatten-Baustein.
8. **Marine-Chef und Piraten-Menge.** Nur H02 und H04.

Mit dem Schritt 7 ist Teil 2 frei, mit Schritt 8 Teil 3.

## 3. Größen und das gemeinsame Zeichen

### 3.1 Größenleiter im Film

Vergleichsfigur ist Ace (20): 1,85 m = Scheitel rund 1570 px, mit Hut bis rund 1900 px (Katalog F2.4). Ace als Kind: rund 1127 px.

| Figur | echte Größe | echte Pixel (850/m) | innere Vergrößerung SK | Film-Maßstab | Höhe im Film (Ace = 1570) | Verhältnis zu Ace |
|---|---|---|---|---|---|---|
| Whitebeard | 6,66 m | 5661 | 2,5 (Bauraum 2264 hoch) | **0,40** | 2264 | 1,44 |
| Blackbeard | 3,44 m | 2924 | 1,6 (Bauraum 1828 hoch) | **0,62** | 1813 | 1,15 |
| Marco | 2,03 m | 1726 | 1,02 auf Shanks-Maße | 1 | 1726 | 1,10 |
| Thatch | 1,95 m (angenommen) | 1658 | 0,98 auf Shanks-Maße | 1 | 1658 | 1,06 |
| Rouge | 1,65 m (angenommen) | 1403 | 0,97 auf Nami-Maße | 1 | 1403 | 0,89 |
| Marine-Bote | 1,80 m | 1530 | vorhanden | 1 | 1530 | 0,97 |
| Spade-Crew | 1,70–1,90 m | 1445–1615 | vorhanden | 1 | – | rund 1 |
| zum Vergleich: Jinbe | 3,01 m | 2559 | – | 0,8 (Katalog) | 2050 | 1,31 |
| zum Vergleich: Garp | 2,87 m | 2440 | – | 0,62 (Katalog) | 1510 | 0,96 |
| zum Vergleich: Akainu | 3,06 m | 2600 | 1,54 | 0,6 (Katalog) | 1560 | 0,99 |

**Warum 0,40 bei Whitebeard:** Die Hauptfigur soll 45–65 % der Bildhöhe füllen. Steht Ace mit 45 % im Bild und Whitebeard mit 65 %, ist das Verhältnis 1,44. Beide sind dann ganz im Bild. 1,44 × 1570 ÷ 5661 = 0,40. Außerdem gilt dann SK × Film-Maßstab = 2,5 × 0,40 = 1. Die Kontur ist damit genau so dick wie bei Ace (so machen es Moria und Kuma). Das erfüllt die Ansage „Linien dicker bauen“ aus dem Bauplan v1. Der Bauplan v2 nennt sie nicht mehr; die Rechnung gilt weiter.

**Warum 0,62 bei Blackbeard:** größer als Ace, deutlich kleiner als Whitebeard. 1,6 × 0,62 = 0,99, also gleiche Strichstärke.

**Am Probebild entscheiden:** ein Bild mit Ace, Jinbe, Blackbeard und Whitebeard nebeneinander. Jinbe steht in D03 neben Ace, Whitebeard gleich danach in D04 am selben Ort. Der Zuschauer vergleicht die beiden also direkt. Bei 0,40 ist Whitebeard nur 10 % höher als Jinbe (2264 zu 2050), in echt ist er mehr als doppelt so groß. Wirkt er zu klein, Film-Maßstab bis 0,46 hochstellen (2604 px, 1,66-mal Ace, 1,27-mal Jinbe; Ace füllt dann rund 39 % und Whitebeard 65 % der Bildhöhe). Soll er noch größer wirken, darf er in Zweier-Einstellungen nur bis zur Hüfte im Bild sein (Regel: Kopf bis mindestens Hüfte), dann geht bis 0,50.

**Wird der Film-Maßstab geändert:** Der Bauraum und SK = 2,5 bleiben, wie sie sind. Figur und Linien werden dann zusammen größer (bei 0,46 um 15 %). Das ist unschädlich und passt zur Ansage „Linien dicker bauen“. Faustregel: SK × Film-Maßstab zwischen 1,0 und 1,15 halten. Die Zahlen für Sitz, Hand und Höhe in Abschnitt 4 gelten für 0,40 und wachsen mit.

**Am Code prüfen:** wie der Szenen-Maßstab (Erwachsene 0,40–0,50) mit dem Film-Maßstab verrechnet wird. Vermutung: `massstab: MS * FILM_MASSSTAB`.

### 3.2 Gemeinsames Zeichen (Whitebeards Flagge)

Das Zeichen kommt an drei Stellen vor: als Tattoo auf Marcos Brust (E01, E02; als Gast auch E03, E04, F03), groß auf dem Segel (E03, gehört zum Ort `whitebeard_deck.js`) und auf der Flagge (F03, halbmast). Es muss überall gleich aussehen. Es ist das Piratenzeichen der Figur aus der Vorlage (wie Ruffys Strohhut-Flagge), kein Firmenlogo. Nicht abpausen, kein Bild einbetten: frei aus Formen zeichnen.

- Aufbau in einem Kasten von 2 × 2 Einheiten, Mitte bei 0/0 (im Wiki prüfen):
  - **Kreuz** aus zwei Knochen, senkrecht und waagrecht, je 1,9 lang und 0,22 dick, Enden als Knochen-Knubbel.
  - **Schädel** davor: Ellipse 0,42 breit × 0,46 hoch, zwei Augenhöhlen (Ellipsen 0,10 × 0,12), kleine Nasenkerbe.
  - **Halbmond-Schnurrbart** unter der Nase: weißer Bogen, 1,10 breit, Mitte 0,16 dick, Spitzen laufen nach oben aus bis auf Augenhöhe.
- Vorschlag: eine kleine Hilfsdatei `flach2d/hilf_whitebeard_plus.js` mit `zeichenWhitebeard(T, ref, cx, cy, groesse, farben)` (am Code prüfen). Der Whitebeard-Chat schreibt sie zuerst. Marco und der Ort importieren sie.
- Farben (im Wiki prüfen): Segel und Flagge Schädel `f4f1e8`, Knochen `f4f1e8`, Grund dunkel. Tattoo bei Marco in `3a3f8c`, ohne Schädel (nur Kreuz und Halbmond). Ob das Tattoo aus Linien besteht oder eine gefüllte Fläche ist: im Wiki prüfen.
- Aces Rückentattoo (Satz 68) zeigt dieselbe Form. Der Film zeigt es nicht an Ace (es gibt keine Rückenansicht), sondern groß auf dem Segel.

---

## 4. Whitebeard (Edward Newgate)

**Rolle im Film:** der stärkste Mann der Welt. Erst Gegner, dann der Vater, den Ace sich aussucht. Er lacht tief und spricht drei Sätze: „Werde mein Sohn!“ (59), „Ist doch egal, wer dein Vater war. Wir sind alle Kinder des Meeres.“ (73), „Lass ihn laufen. Diesmal habe ich ein schlechtes Gefühl.“ (83).

### 4.1 Datei und Aufruf (am Code prüfen)

- Datei: `flach2d/figur_whitebeard_plus.js`, Probe-Ordner `code/blaetter/whitebeard_plus/`
- Aufruf: `erstelleWhitebeard(stil, { x = 540, y = 230, massstab = 1, mantel = true, waffe = false } = {})`
- Export zusätzlich: `FILM_MASSSTAB = 0.40`, `HOEHE_PX = 5661`, `MASSE`, `POSEN`, `GRENZEN`
- Im Film: `figur(b, erstelleWhitebeard, { x, y: ort.boden, massstab: MS * FILM_MASSSTAB, ebene: 58, name: 'whitebeard' })`
- Vorlage: `figur_shanks_plus.js` (Umhang über den Schultern, nackte Brust wie Ruffy) mit innerer Vergrößerung wie `figur_kuma_plus.js`. Nicht aus dem Baukasten: Er hat drei Sprechsätze und mehrere Nahaufnahmen. Für den Mantel mit goldenen Schulterstücken in `figur_admiral_plus.js` und `figur_garp_plus.js` nachsehen.

### 4.2 Größe

- Echt 6,66 m = 5661 px bis zum Scheitel.
- Gebaut in einem Bauraum mit Scheitel 2264, Wurzel intern × 2,5.
- Film-Maßstab 0,40 → 2264 px hoch neben Ace (1570 px). Kopf von Ace reicht ihm bis zur Brust.
- Sitzend (E01–E04): Die Sitzfläche liegt bei rund 560, darüber kommen Hüfte bis Scheitel mit rund 1200. Der Scheitel liegt also bei rund 1750–1850 px. Auch sitzend überragt er den stehenden Ace (1570 px). Kniet Ace davor (rund 1100–1150 px), ist Whitebeard gut 1,5-mal so hoch (am Probebild messen). In E03 trägt Ace nach Bauplan v2 den Hut auch beim Knien. Mit Hut ist er rund 330 px höher; Whitebeards Kopf bleibt trotzdem darüber.

### 4.3 Körperbau in Formen (Startwerte im Bauraum)

| Teil | Wert |
|---|---|
| Knöchelhöhe | 100 |
| Unterschenkel / Oberschenkel | 470 / 490 (Hüfte bei 1060) |
| Becken, Bauch, Brust | [0, 1080], [0, 1230], [0, 1450] |
| Hals, Kopf (Kinn) | [0, 1890], [0, 1960] |
| Kopf Kinn bis Scheitel | 304 (Kopf zu Körper rund 1 : 7,4) |
| Schultergelenk | ±330 / 1800 |
| Oberarm / Unterarm | 400 / 370 (Handgelenk hängt bei 1030) |
| Hüftgelenk | ±110 / 1060 |

- **Kopfgröße:** 1 : 7,4 weicht vom Handbuch ab (gemessen 1 : 5,8 bis 1 : 6,6; bei sehr breitem Körper der Kopf eher 7 % größer). Grund: In der Vorlage sitzt ein kleiner Kopf auf einem riesigen Rumpf. Am Probebild eine zweite Fassung mit Kopf 340 daneben stellen (Kinn dann bei 1924, Hals bei 1854, Scheitel bleibt 2264). Die Fassung nehmen, bei der das Gesicht am Handy besser lesbar ist.
- **Rumpf:** sehr starke V-Form. Außenkante Schulter ±440, Brust ±380 bei y 1650, Taille ±250 bei y 1200, Hüfte ±270. Als eine Hautform, `d` 30.
- **Schattenbreiten `d`:** 30, 22 und 24 sind die Handbuch-Werte (Rumpf 20–22, Arm 14–18, Bein 15–20) mal 1,44, weil der Körper im Film 1,44-mal so groß ist. Die Linienbreiten bleiben wie bei Ace.
- **Hals:** kurz und dick, Trapezmuskel fällt schräg in die Schulter. Keine Kugel-Schultern.
- **Arme** (`rohr`, Radius): Schulter 98, Bizeps 112, Ellbogen 70, Unterarm-Bauch 86, Handgelenk 50. `d` 22.
- **Beine in der Hose:** oben 150, Knie 96, Wade 104, Knöchel im Stiefel 70. `d` 24.
- **Hände:** Bauweise wie Ruffy (Handformen `locker`, `offen`, `faust`), Größe rund 1,5-mal Aces Hand. Die Hand ist zweimal groß im Bild (D04 bei „Hand“, F03 bei „Whitebeard“ und „fest“): Finger, Knöchel, Nägel sauber bauen. In E03 gibt es nach Bauplan v2 keine Nahaufnahme seiner Hand.
- **Muskel-Linien** im Haut-Linienton: Brustmuskel mit Unterkante (Breite 6), Schlüsselbein (5), Bauchmuskeln als kurze Querstriche (4), Mittellinie (4,5). Alter zeigen: Brust und Bauch etwas weicher als bei Ace.
- **Narben auf der Brust** (im Wiki prüfen): eine lange schräge Narbe über die Brust, zwei bis drei kurze daneben. Linie in `9a3a30`, Breite 5, mit kurzen Querstichen.
- Kontur 7, Kleinteile 3–5 wie im Handbuch. Wegen SK × Film-Maßstab = 1 stimmen die Zahlen im Film.

### 4.4 Kopf, Haare, Bart

- **Kopfform:** breit und kantig, schwerer Kiefer, V-förmig zum Kinn, kräftiges Kinn. Nicht wie ein Kasten.
- **Schnurrbart:** das wichtigste Merkmal. Weißer Halbmond, Mitte unter der Nase, beide Spitzen schwingen nach oben und stehen breiter als der Kopf heraus (Spannweite rund 2-mal die Kopfbreite). Eine Form mit Farbsatz `bart`, Kontur 6, `d` 9, zwei bis drei Strähnenlinien je Seite. Die Spitzen folgen `zustand.wind` und wippen beim Lachen.
- **Mund** sitzt unter dem Bart und ist frei sichtbar. `mund(0…1)` muss gut lesbar sein (drei Sprechsätze). Beim Lachen großer offener Mund mit oberer Zahnreihe.
- **Kopftuch:** schwarzes Piratentuch, glatt über dem Schädel, hinten am Nacken geknotet, zwei kurze Zipfel (wehen im Wind). Keine Haare darunter sichtbar (im Wiki prüfen: im Alter ohne langes Haar).
- **Augen:** Iris-Auge, schmal (Faktor 0,85), tief liegend unter schweren Brauenwülsten. Iris goldbraun: Rand `3a2408`, Grundton `a8742a`, Licht `e8c070` (im Wiki prüfen).
- **Brauen:** dünn, hell (Farbe `d9d2bd`), bei `wut` stark nach innen unten (im Wiki prüfen, ob er sichtbare Brauen hat).
- **Nase:** groß, gerade, kantige Linie plus Nasenschatten.
- **Menschliche Merkmale (mindestens drei):** Stirnfalten (zwei Linien), Falten neben den Mundwinkeln, Krähenfüße, Narben auf der Brust.

### 4.5 Kleidung

- **Oberkörper nackt.**
- **Kapitänsmantel** (Option `mantel`, Standard an): weiß, liegt lose über den Schultern, Ärmel hängen leer herunter. Fällt hinter dem Körper bis zu den Waden. Goldene Schulterstücke mit Fransen. Innenfutter dunkelrot (im Wiki prüfen). Saum bewegt sich mit `zustand.wind`. Gebaut wie Shanks' Umhang: Rückseite zuerst, Schulterteile zuletzt.
- **Schärpe:** breites dunkles Tuch um die Taille, seitlich geknotet, ein Ende hängt.
- **Hose:** weit, hell cremefarben, in die Stiefel gesteckt. Faltenkeile an Schritt und Knie (Breite 13).
- **Stiefel:** schwarz, Schaft bis unters Knie, runde Spitze, kleiner Absatz. In D04 beginnt die Szene mit den Stiefeln groß von unten: Sohle, Naht und Glanzstrich sauber.
- **Waffe** (Option `waffe`, Standard aus): langer Stab mit breiter gebogener Klinge (Bisento), höher als er selbst. Nur für H03. Die rechte Faust umschließt den Schaft. Schaft zuerst zeichnen, Faust darüber.
- **Weggelassen:** Schläuche und Infusionen aus der Vorlage. Er soll stark wirken. Im Kampf trägt er sie auch in der Vorlage nicht (im Wiki prüfen); für D04 und H03 passt das also. An Deck sitzt er in der Vorlage oft mit Schläuchen. Bei Wunsch als Option `schlaeuche` nachrüsten.

### 4.6 Farbsätze

| Material | h | s | r | l | g |
|---|---|---|---|---|---|
| haut | `e0a874` | `be7949` | `cf905f` | `7a4226` | `f1d0af` |
| bart (weiß) | `f7f4ec` | `bcc2d2` | `dee1ea` | `7e88a2` | `ffffff` |
| kopftuch (schwarz) | `1f1e25` | `0d0c11` | `4e526a` | `696d86` | `8488a2` |
| mantel (weiß) | `f4f1e8` | `b6b7c8` | `d7d6df` | `8a8ba2` | `ffffff` |
| mantelFutter (dunkelrot) | `8e1f26` | `54151d` | `74191f` | `300d14` | `c68f92` |
| gold (Schulterstücke) | `f3c93c` | `a8761c` | `d4a82e` | `6e4a10` | `fff0a0` |
| schaerpe (dunkel) | `2b2634` | `15121c` | `55506e` | `716c8a` | `8d88a4` |
| hose (creme) | `efe4c4` | `c2b089` | `d9caa7` | `7a6848` | `fbf5e2` |
| stiefel (schwarz) | `211f24` | `0e0d11` | `4a4c62` | `64667e` | `7c7f98` |
| klinge (Stahl) | `c9ced8` | `7f879c` | `a9afbf` | `4a5066` | `ffffff` |
| schaft (dunkles Holz) | `4a3424` | `2e211c` | `3d2b1e` | `1b1413` | `a49a92` |

Einzelfarben: Narbe `9a3a30`, Braue `d9d2bd`. Der Hautton ist dunkler und goldener als bei Ace (`e8b787`), Garp (`eab68c`) und Marco, damit sich die Figuren nebeneinander unterscheiden.

### 4.7 Gesichter mit Szene

| Gesicht | Aussehen | Szene |
|---|---|---|
| `standard` | ruhig, leichtes Lächeln, Lider halb schwer | E02 (hinten; bei Satz 66 „Wort“ über Aces Schulter zu sehen), E03 (Satz 67, Ace kniet vor dem Sitz) |
| `neutral` | Mund zu, Brauen gerade | D04 (Satz 55), E01 („beim Essen“, wehrt gelangweilt ab), E04 (Satz 71, hört zu), F04 |
| `ernst` | Brauen tief, Mund fest | D04 (Satz 56), F03 (Satz 84–85, Ace schiebt die Hand weg), H03 |
| `wut` | Brauen stark nach innen, Zähne | Pflicht, im Plan nicht gebraucht |
| `traurig` | Brauen innen hoch, Mund nach unten | Pflicht, als Reserve für F04 |
| `schreck` | Augen weit | Pflicht |
| `lachen` | Kopf leicht im Nacken, großer offener Mund, Augen als Bögen, Bartspitzen oben | D04 (Satz 58), E04 (Satz 72, Nahaufnahme) |
| `laecheln` | warm, Augen schmal, Mund geschlossen; beim Sprechen öffnet `mund()` | D04 (Satz 59, spricht „Werde mein Sohn!“), E03 (Satz 69), E04 (Satz 73–75, spricht Satz 73; ab „Wir“ Nahaufnahme, er spricht weiter: Mund und Bart sind groß im Bild) |
| `sorge` | Brauen innen hoch, Stirnfalten tiefer, Mund fest; beim Sprechen öffnet `mund()` | F03 (Satz 82–83, spricht Satz 83), F04 (Satz 87) |
| `schlaf` | Augen zu (Bögen nach unten), Mund leicht offen | E01 (Satz 62, „im Schlaf“) |

### 4.8 Posen und Zustände mit Szene

| Pose / Zustand | Beschreibung | Szene |
|---|---|---|
| `stehen` | breitbeinig, Gewicht auf beiden Beinen, Arme leicht angewinkelt neben dem Körper, Finger locker | D04, F04, H03 |
| `schlag` | ein Arm holt auf seiner Seite kurz aus und stößt mit offener Hand nach vorn unten. Der andere Arm bleibt ruhig. Die Druckwelle ist ein Effekt der Szene | D04 (Satz 56) |
| `hand_reichen` | die Hand auf Aces Seite geht offen nach vorn unten zu Ace, Handfläche oben. Die andere Hand locker an der Hüfte. Für beide Seiten bauen (am Code prüfen: Option der Pose oder zwei Namen) | D04 (Satz 58–59; bei „Hand“ Nahaufnahme der Hand, danach Nahaufnahme von Whitebeard beim Sprechen) |
| `thronen` | sitzt im großen Sitz, Rücken angelehnt, Knie auseinander. Ein Unterarm liegt flach auf der Lehne, die andere Hand hängt locker über die Lehne (nicht spiegelgleich) | E01 (Satz 62 „Schlaf“: dazu Kopf auf die Brust gesunken, Gesicht `schlaf`, Atem langsam und tief), E02, E03, E04 |
| `trinken` | wie `thronen`, die rechte Hand hebt eine große Schale zum Mund. Die Hand kommt mit Absicht vor das Gesicht: `zustand.arm.R = 'vor'` | E01 („beim Essen“), E02 hinten |
| `abwehr` | sitzend, ein Unterarm wischt auf seiner Seite kurz nach außen (Ace fliegt über Bord). Der Bauplan v2 zeigt drei Angriffe in drei Ganzkörper-Bildern („Schlaf“, „Essen“, „Feuer“). Die Abwehr muss darum aus `thronen` mit Gesicht `schlaf`, aus `trinken` (der freie Arm wehrt ab) und wach gegen das Feuer gehen | E01 (Satz 62–64) |
| `lachen` | Brust hebt sich, Kopf in den Nacken, eine Hand flach auf dem Knie | E04 (Satz 72) |
| `hand_schulter` | stehend, leicht vorgebeugt, die Hand auf Aces Seite liegt auf dessen Schulter. Die Hand folgt Aces Körper (`punktWelt(ace, …)`, am Code prüfen). Nach Bauplan v2 kommt bei „Whitebeard“ zuerst nur die Hand ins Bild (Nahaufnahme), bei „fest“ liegt sie auf der Schulter. Bei „schlechtes“ sind beide im Bild, die Hand liegt noch. In Satz 84 („nicht“) schiebt Ace sie weg: Die Hand löst sich, bleibt kurz offen in der Luft und sinkt dann | F03 (Satz 82–84) |
| `zustand.wind`, `windY` | Mantel, Kopftuch-Zipfel, Bartspitzen | F04, H03 |
| `zustand.atem` | Brust hebt sich deutlich (großer Körper, langsam) | alle |
| `zustand.hand.L/R` | `locker`, `offen`, `faust` | D04, F03 |

Sitzen: Vermutlich reicht die Motor-Funktion `sitzen` mit der Pose `stehen` als Grundlage (am Code prüfen, ob sie mit dem großen Skelett arbeitet). Geht das nicht, die Pose in die Figur bauen wie `sitzen_thron` bei Arlong und Doflamingo. Der Sitz selbst gehört zum Ort `whitebeard_deck.js`: Sitzfläche rund 560 über dem Deck (im Maßstab von Ace), mindestens 900 breit. Mit dem Ort-Chat abstimmen.

### 4.9 Optionen

- `mantel: true | false` – Kapitänsmantel über den Schultern. In E01 (Schlaf, Essen) darf er aus sein.
- `waffe: false | true` – Bisento in der rechten Hand, nur H03.

### 4.10 Am Handy sofort erkennbar

1. Weißer Halbmond-Schnurrbart mit Spitzen nach oben.
2. Riesiger nackter Oberkörper mit Narben, darüber der weiße Mantel mit Goldschultern.
3. Schwarzes Kopftuch und die Größe neben Ace.

### 4.11 Bewegung

- Langsam und schwer. Jede Bewegung dauert länger als bei Ace. Erst die Schulter, dann der Ellbogen, dann die Hand.
- `hand_reichen` und `hand_schulter`: immer die Hand auf der Seite, auf der Ace steht. Nie über die Körpermitte greifen.
- `schlag`: der Arm bleibt auf seiner Seite. Kein Schwung quer über die Brust.
- `lachen`: Schultern und Brust gehen auf und ab, Bartspitzen wippen nach. Die Arme bleiben ruhig.
- Er liegt im Film nie.
- D04 beginnt von unten (Stiefel, dann ganz). Die Figur muss bis zu den Sohlen sauber gebaut sein.

### 4.12 Figurenblatt für Ali

- Vier Haltungen ganz: `stehen` (mit Mantel), `hand_reichen`, `thronen`, `stehen` mit `waffe`.
- Vier Gesichter als Kopf-Nahaufnahme: `standard`, `lachen`, `sorge`, `ernst`.
- Vergleichsbild: Ace, Jinbe, Blackbeard, Whitebeard nebeneinander im Film-Maßstab.
- Ein Detailbild der offenen Hand neben Aces Schulter.

---

## 5. Blackbeard (Marshall D. Teach)

**Rolle im Film:** erst der freundliche, laute Mann in Aces Division, der nie nach oben will. Dann der Verräter. Dann der Gegner mit der Finsternis. Er hat keinen Sprechsatz, aber er lacht.

### 5.1 Datei und Aufruf (am Code prüfen)

- Datei: `flach2d/figur_blackbeard_plus.js`, Probe-Ordner `code/blaetter/blackbeard_plus/`
- Aufruf: `erstelleBlackbeard(stil, { x = 540, y = 230, massstab = 1, outfit = 'bord' } = {})`
- Export zusätzlich: `FILM_MASSSTAB = 0.62`, `HOEHE_PX = 2924`
- Im Film: `figur(b, erstelleBlackbeard, { …, massstab: MS * FILM_MASSSTAB, name: 'teach', outfit: 'bord' })`
- Vorlage, erste Wahl: Kopie von `figur_admiral_plus.js` in der Bauweise von Akainu (innere Vergrößerung SK, breiter Körper über `bw`, Mantel über den Schultern, Linien wachsen mit). Grund: Er ist der Hauptgegner mit Nahaufnahmen (Auge, Hand), eigenen Zuständen und zwei Outfits. Das Handbuch (Abschnitt 14.1) nennt den Baukasten nur für Nebenfiguren. Aus der Admiral-Datei kommt nur die Bauweise; die Maße aus 5.3 gelten (eigener Bauraum 1828, SK 1,6).
- Zweite Wahl: Baukasten `hilf_dorf_plus.js` (wie Garp) oder `hilf_neuewelt_plus.js` (`baueFigur` mit `groesse`, wie Jinbe). Nur wenn der Baukasten Bauch, Zahnlücken, `gesichtSchatten` und die schwarze Hand zulässt und die Linien beim Verkleinern nicht dünner werden (Handbuch, Abschnitt 17, Punkt 3: bei den Baukasten-Riesen nicht geprüft).
- Beide Outfits in einer Datei (gleiches Alter, anderes Outfit = Option).

### 5.2 Größe

- Echt 3,44 m = 2924 px. Bauraum mit Scheitel 1828, Wurzel intern × 1,6.
- Film-Maßstab 0,62 → 1813 px neben Ace (1570 px). Er ist einen Kopf größer und doppelt so breit.

### 5.3 Körperbau in Formen (Startwerte im Bauraum)

| Teil | Wert |
|---|---|
| Knöchelhöhe | 84 |
| Unterschenkel / Oberschenkel | 360 / 370 (Hüfte bei 814) |
| Becken, Bauch, Brust | [0, 830], [0, 960], [0, 1150] |
| Hals, Kopf (Kinn) | [0, 1470], [0, 1528] |
| Kopf Kinn bis Scheitel | 300 (breiter Körper: Kopf 7 % größer, rund 1 : 6,1) |
| Schultergelenk | ±235 / 1400 |
| Oberarm / Unterarm | 285 / 265 |
| Hüftgelenk | ±95 / 814 |

- **Rumpf:** Fassform. Breiteste Stelle am Bauch ±330 bei y 1000, Brust ±300 bei y 1300, Schultern außen ±310. Der Bauch hängt leicht über die Schärpe.
- **Beine:** kurz und dünn im Vergleich zum Rumpf. Radius oben 78, Knie 50, Wade 54, Knöchel 32.
- **Arme:** kräftig, aber weich. Schulter 62, Oberarm 66, Ellbogen 46, Unterarm 54, Handgelenk 34.
- **Brust und Bauch frei** (Hemd offen): Brusthaar als kurze gebogene Linien in `3a2a26`, Breite 3, in zwei Feldern auf der Brust und einem Streifen zum Nabel. Nabel als kurzer Bogen.
- Keine Muskel-Linien wie bei Ace. Nur eine Bauchfalte über der Schärpe.

### 5.4 Kopf, Haare, Bart

- **Kopfform:** rund und breit, dicke Wangen, breites Kinn, kurzer dicker Hals.
- **Mund:** sehr breit. **Zahnlücken:** oben und unten fehlen je zwei bis drei Zähne (dunkle Felder in der Zahnreihe, in jeder Mundform). Das wichtigste Merkmal.
- **Nase:** groß, lang, leicht krumm, an der Spitze rötlich (`cf7862`).
- **Augen:** kleine Kreis-Augen (Radius rund 17), kleine Pupille (0,6). Wirkt gierig. Dicke schwarze Brauen.
- **Haare:** schwarze, wirre Locken bis in den Nacken, unter dem Kopftuch hervor. Strähnen breit und unordentlich, nach außen gebogen. Keine Strähne über den Augen.
- **Bart:** schwarzer struppiger Bart rund um den Kiefer, vom Ohr zum Ohr, als Zacken-Form. Stoppeln auf der Oberlippe.
- **Kopftuch:** schwarz, über der Stirn glatt, seitlich geknotet.
- **Menschliche Merkmale:** Zahnlücken, rote Nase, Doppelkinn-Falte, Brusthaar.

### 5.5 Kleidung (im Wiki prüfen)

**Outfit `bord`** (F01, F02, als Gast in E04 – als Mann in Whitebeards Crew):
- weißes, etwas schmutziges Hemd, vorn ganz offen, Ärmel hochgekrempelt
- grüne Hose, gelbe Schärpe um den Bauch
- schwarze Stiefel, schwarzes Kopftuch
- kein Schmuck, keine Waffen. Er soll harmlos wirken.

**Outfit `mantel`** (G03 – als Kapitän Blackbeard):
- wie oben, aber Hemd dunkelrot
- darüber ein großer schwarzer Kapitänsmantel mit goldener Kante, lose über den Schultern (gebaut wie bei Whitebeard und Shanks)
- Perlenketten um den Hals, Ringe mit Steinen an allen Fingern (Gold)
- in der Schärpe drei Pistolengriffe und eine Flasche (nur als Formen in der Schärpe, nicht benutzt)

### 5.6 Farbsätze

| Material | h | s | r | l | g |
|---|---|---|---|---|---|
| haut | `dea083` | `bd7353` | `ce8a6b` | `7a3c28` | `f3cdb6` |
| haar und bart (schwarz) | `19171e` | `0b0a0f` | `3c3f5a` | `585d7a` | `6a6f8c` |
| kopftuch (schwarz) | `23222a` | `100f14` | `4f5269` | `6a6d85` | `8386a0` |
| hemdWeiss (`bord`) | `efe9d8` | `b0adb8` | `d2cec6` | `807c8c` | `fffdf6` |
| hemdRot (`mantel`) | `a3272c` | `5f1a21` | `862024` | `361015` | `d19396` |
| hose (grün) | `3f6b3a` | `284028` | `345830` | `18251a` | `9fb59c` |
| schaerpe (gelb) | `e4b83a` | `b97f20` | `cf9c2d` | `6e4612` | `f7e296` |
| stiefel (schwarz) | `1e1c20` | `0c0b0e` | `4c4a58` | `67657a` | `807e94` |
| mantel (schwarz, nur `mantel`) | `26242d` | `111016` | `565a78` | `6a7090` | `8a90ae` |
| gold (Kante, Ringe, Ketten) | `f3c93c` | `a8761c` | `d4a82e` | `6e4a10` | `fff0a0` |
| finsternis (Effekt an der Hand) | `140e1e` | `07050c` | `5a3a8c` | `2a1c48` | `9a7ae0` |

Einzelfarben: Nase und Wangen `cf7862`, Brusthaar `3a2a26`, Zahnlücke = Mundhöhle `5c1018`. Der Hautton ist rötlicher und dunkler als bei Ace (`e8b787`), weil beide in F01 und G03 nebeneinander stehen.

### 5.7 Gesichter mit Szene

| Gesicht | Aussehen | Szene |
|---|---|---|
| `standard` | breites Grinsen mit Zahnlücken, Augen freundlich | F01 (Satz 76) |
| `lachen` | Mund weit offen, Kopf im Nacken, Augen als Bögen | F01 (Satz 77), Gast in E04 (Satz 75, sitzt lachend am Rand) |
| `neutral`, `ernst`, `traurig`, `schreck` | Pflicht | Reserve |
| `gier` | Kopf gesenkt, obere Gesichtshälfte im Schatten, nur das Augenweiß und die kleine Pupille leuchten, Mund ein schmaler Strich | F02 (Satz 79: bei „Teach“ hinten an der Tür im Schatten, bei „gewartet“ Nahaufnahme der Augen) |
| `hohn` | breites, schiefes Grinsen (ein Mundwinkel höher), eine Braue hoch, Zahnlücken sichtbar | G03 (Satz 96–98; bei „Blackbeard“ Nahaufnahme des Gesichts mit breitem Grinsen) |
| `wut` | Brauen tief, Zähne gebleckt | G03 (Satz 100) |

Für `gier` ein eigener Zustand `zustand.gesichtSchatten` 0…1: ein dunkler `fleck` (Farbe `2a1c30`, Deckkraft bis 70 %) über Stirn und Augenpartie. Die Augen werden danach gezeichnet und bleiben hell. Bei „gewartet“ sind sie groß im Bild und müssen dort sauber aussehen. Der Übergang `zoomPunkt` (Teachs Auge) steht im Bauplan v2 in der Spalte „Ein“ von F02. Er liegt also am Wechsel von F01 nach F02, nicht mitten in F02 (Schnitte in der Szene sind hart). Am Code prüfen, auf welches Bild er zielt. Zielt er auf Teach am Ende von F01 (beim Abwinken), muss dort ein Auge offen und sauber sein, nicht als Bogen wie im Gesicht `lachen`.

### 5.8 Posen und Zustände mit Szene

| Pose / Zustand | Beschreibung | Szene |
|---|---|---|
| `stehen` | breit, Bauch vor, Daumen in der Schärpe | F01, F02 |
| `essen` | die rechte Hand führt ein Kuchenstück zum Mund, die linke hält den Teller auf Bauchhöhe. Jede Hand auf ihrer Seite. Die Hand am Mund liegt mit Absicht vorn: `zustand.arm.R = 'vor'` | F01 (Satz 76) |
| `lachen` | Bauch wackelt, Kopf im Nacken, die freie Hand klopft auf ihrer Seite auf den eigenen Bauch | F01 (Satz 77) |
| `abwinken` | die freie Hand wedelt neben der eigenen Schulter, Handfläche nach außen, kleine Bewegung aus dem Handgelenk | F01 (Satz 77, „will nie nach oben“) |
| `lauern` | steht hinten an der Tür, halb im Dunkeln, Kopf gesenkt, Arme hängen | F02 (Satz 79) |
| `sitzen` | sitzt breitbeinig auf Trümmern. Ein Unterarm liegt auf dem Knie, die andere Hand stützt sich auf den Oberschenkel (nicht spiegelgleich). Als Gast in E04 sitzt er so im Outfit `bord` auf einer Kiste oder einem Fass am Rand der Runde, Gesicht `lachen` | G03 (Satz 96), Gast in E04 (Satz 75) |
| `hand_reichen` | eine Hand offen nach vorn zu Ace, Handfläche oben | G03 (Satz 98) |
| `zustand.dunkel` 0…1 | schwarzer Rauch um eine Hand: 0 aus, 0,5 Rauch um die Finger, 1 die ganze Hand ist schwarz mit violettem Rand | G03 (Satz 97 „Finsternis“: Nahaufnahme der Hand; Satz 100) |
| `zustand.halt.L/R` oder `halten()` | Kuchenstück, Teller | F01 |
| `zustand.wind` | Mantel, Haare, Tuch | G03 |

`hand_reichen` in G03 ist mit Absicht dieselbe Geste wie bei Whitebeard in D04. Whitebeard bietet eine Familie an, Blackbeard einen Platz als Untergebener. Gleiche Haltung, anderes Gesicht (`hohn` statt `lachen`), anderes Licht.

### 5.9 Optionen

- `outfit: 'bord' | 'mantel'`
- Umschalten je Bild ist nicht nötig. Die Outfits kommen nie in derselben Szene vor.

### 5.10 Am Handy sofort erkennbar

1. Breites Grinsen mit Zahnlücken.
2. Runder Bauch mit offenem Hemd und Brusthaar.
3. Schwarzes Kopftuch, wirre schwarze Locken und Bart. In G03 dazu der schwarze Mantel und die schwarze Hand.

### 5.11 Bewegung

- Schwer und wippend. Beim Lachen bewegt sich der Bauch, nicht die Arme.
- `essen`: Hand mit Kuchen geht auf ihrer Seite hoch zum Mund, der Ellbogen zeigt nach außen unten. Der Teller bleibt auf der anderen Seite. Nichts kreuzt.
- `abwinken`: klein halten, Hand zwischen Hüfte und Schulter.
- `sitzen` in G03: nur auf einem Sitz mit sichtbarer Oberseite (Trümmerblock). Füße stehen flach, Knie zeigen nach außen. In E04 gilt dasselbe für die Kiste oder das Fass am Feuer.
- Er liegt im Film nie. Der Schlag gegen Thatch (Satz 80) wird nicht mit dieser Figur gezeigt, nur als Schatten (Abschnitt 12).

### 5.12 Figurenblatt für Ali

- Vier Haltungen ganz: `stehen` (`bord`), `essen` (`bord`), `sitzen` (`mantel`), `hand_reichen` mit `zustand.dunkel = 1` (`mantel`).
- Vier Gesichter nah: `standard`, `lachen`, `gier`, `hohn`.
- Vergleichsbild neben Ace.

---

## 6. Marco

**Rolle im Film:** Whitebeards Kommandant. Er fischt Ace aus dem Wasser, gibt ihm Suppe und sagt den Satz, der Ace umstimmt: „Weil er uns Söhne nennt. Die Welt hasst uns, aber dieses Wort macht uns glücklich.“ (66). Nach Bauplan v2 steht er außerdem als Gast an Deck: In E03 klopft er Ace auf die Schulter, in E04 und F03 steht er bei der Crew (Alis Ja steht noch aus, Abschnitt 18, Punkt 6).

### 6.1 Datei und Aufruf (am Code prüfen)

- Datei: `flach2d/figur_marco_plus.js`, Probe-Ordner `code/blaetter/marco_plus/`
- Aufruf: `erstelleMarco(stil, { x = 540, y = 230, massstab = 1 } = {})`
- Vorlage: Baukasten `hilf_dorf_plus.js` (wie Rayleigh) oder Kopie von `figur_shanks_plus.js`. Der Kopf braucht eine eigene Form. Der Baukasten reicht nur, wenn er die lange Kopfform, den Haarbüschel und die halben Lider zulässt (am Code prüfen). Sonst die Kopie von Shanks nehmen: Marco spricht einen Satz und ist nah im Bild.

### 6.2 Größe

- 2,03 m = 1726 px. Film-Maßstab 1. Ein kleines Stück größer als Ace (1570 px).

### 6.3 Körperbau in Formen

- Skelett: Shanks-Maße (Oberarm 250, Unterarm 232, Oberschenkel 406, Unterschenkel 394, Knöchel 84) × 1,02.
- Schlank und sehnig, nicht breit. Schultergelenk ±150 (Shanks ±170).
- Arme (Radius): Schulter 36, Bizeps 39, Ellbogen 26, Unterarm 31, Handgelenk 19.
- Brust frei: flache Brustmuskeln, drei Paar Bauchmuskel-Striche, Mittellinie.
- **Tattoo auf der Brust:** das Zeichen aus Abschnitt 3.2 ohne Schädel (Kreuz und Halbmond), Farbe `3a3f8c`, Breite der Linien 7, über die ganze Brust (im Wiki prüfen: Linien oder gefüllte Fläche, genaue Farbe). Mit `ref` der Hautform, damit es am Rand der Jacke endet.

### 6.4 Kopf, Haare, Bart

- **Kopfform:** lang und schmal, schmales Kinn.
- **Haare:** nur oben auf dem Kopf ein blonder Büschel aus sechs bis acht kurzen, dicken, nach oben und außen stehenden Strähnen (wirkt wie das Blattwerk einer Ananas). Die Kopfseiten sind kahl. Kein Strich am Haaransatz: Büschel als eine Form, die in die Kopfhaut übergeht.
- **Augen:** Iris-Auge, schmal. Die oberen Lider hängen immer halb (`lid` höchstens 0,6). Er wirkt müde und ruhig. Das ist sein Blick in jedem Gesicht.
- **Brauen:** dünn, dunkelblond.
- **Kinn:** einige Bartstoppeln als kurze Striche (`b08a5a`).
- **Nase:** gerade Linie.
- **Menschliche Merkmale:** halbe Lider, Stoppeln, Brust-Tattoo, leichte Falte unter den Augen.

### 6.5 Kleidung (im Wiki prüfen)

- offene violette Jacke mit kurzen Ärmeln, vorn ganz offen, Brust und Bauch frei
- hellblaue Schärpe um die Hüfte, darüber ein goldener Gürtel
- dunkle graublaue Hose bis unter das Knie
- dunkle Riemen-Sandalen, ein Fußkettchen am linken Knöchel (Bild rechts)

### 6.6 Farbsätze

| Material | h | s | r | l | g |
|---|---|---|---|---|---|
| haut | `f3cfa9` | `cf956a` | `e1b28a` | `8e5030` | `fae1c7` |
| haar (blond) | `f0d060` | `c29030` | `d9b048` | `78541c` | `fbeeb0` |
| jacke (violett) | `6b4fa3` | `403063` | `584186` | `251c3a` | `b5a7d1` |
| schaerpe (hellblau) | `8cc4e8` | `5c92c4` | `74abd6` | `284e7c` | `cce6f8` |
| guertel (gold) | `f3c93c` | `a8761c` | `d4a82e` | `6e4a10` | `fff0a0` |
| hose (graublau) | `414a63` | `292d3f` | `353d51` | `181a26` | `a0a4b1` |
| sandalen (dunkel) | `2b2422` | `130f0e` | `5a4e4c` | `746866` | `8e8280` |

Einzelfarben: Tattoo `3a3f8c`, Stoppeln `b08a5a`, Iris braun (Rand `1c1210`, Grundton `4a2f22`, Licht `8a5e44`). Der Hautton ist heller als bei Ace, damit sich beide in E02 unterscheiden.

### 6.7 Gesichter mit Szene

| Gesicht | Aussehen | Szene |
|---|---|---|
| `standard` | ruhig, halbe Lider, Mund leicht schief nach oben | E01 (Netz), E02 (Satz 65; Satz 66, Anfang: Nahaufnahme, er spricht), E04 (Gast, steht bei der Crew) |
| `laecheln` | warm, Mund geschlossen, Augen fast zu | E02 (Satz 66, zweiter Halbsatz „glücklich“), E03 (Satz 69, klopft Ace auf die Schulter) |
| `ernst` | Brauen gerade, Mund fest | E02 (Satz 66, „Die Welt hasst uns“), F03 (Gast, steht still, Kopf gesenkt) |
| `neutral`, `wut`, `traurig`, `schreck`, `lachen` | Pflicht | Reserve (`traurig` als zweite Wahl für F03) |

Satz 66 im Bauplan v2: Marco ist nur am Anfang des Satzes nah im Bild. Bei „Welt“ schneidet der Plan auf Ace, bei „Wort“ über Aces Schulter auf Whitebeard. Marco spricht weiter, ist dann aber höchstens am Bildrand. `ernst` und `laecheln` sind in E02 darum nur zu sehen, wenn er im Bild bleibt.

### 6.8 Posen und Zustände mit Szene

| Pose / Zustand | Beschreibung | Szene |
|---|---|---|
| `stehen` | locker, Gewicht auf einem Bein, eine Hand in der Hüfte | E01, E02; als Gast E03, E04, F03 (in F03 Kopf gesenkt, beide Hände locker unten) |
| `netz_ziehen` | die rechte Hand zieht das Seil auf ihrer Seite in zwei bis drei langen Zügen nach oben, die linke bleibt in der Hüfte. Er zieht mit einer Hand, lässig. Das Seil läuft über die Reling; sie trägt das Gewicht | E01 (Satz 64) |
| `reichen` | leicht vorgebeugt, eine Hand hält die Suppenschale nach vorn unten zu Ace | E02 (Satz 65) |
| `hocken` oder Motor `sitzen` | sitzt neben Ace auf einer Kiste (Sitz mit sichtbarer Oberseite, `sitzKiste`). Ein Unterarm auf dem Knie, die andere Hand stützt hinten auf der Kiste | E02 (Satz 66) |
| `schulter_klopfen` (Name ist ein Vorschlag) | steht neben Ace. Die Hand auf Aces Seite klopft zwei- bis dreimal kurz auf Aces Schulter, Bewegung aus dem Ellbogen. Die Hand folgt Aces Körper (`punktWelt(ace, …)` und `greifen`, am Code prüfen), damit nichts schwebt. Die andere Hand bleibt in der Hüfte. Aces Hut sitzt, Marcos Hand berührt ihn nicht | E03 (Satz 69 „Kommandant“, Halbtotale) |
| `halten()` | Seil mit Netz, Suppenschale | E01, E02 |

### 6.9 Optionen

Keine. Die blauen Flammen aus der Vorlage braucht der Film nicht.

### 6.10 Am Handy sofort erkennbar

1. Blonder Haarbüschel oben auf dem sonst kahlen Kopf.
2. Müder Blick mit halben Lidern.
3. Offene violette Jacke mit dem Zeichen auf der Brust, hellblaue Schärpe.

### 6.11 Bewegung

- Ruhig und sparsam. Kleine Gesten.
- `netz_ziehen`: nur ein Arm arbeitet. So kreuzt nichts. Die Schulter geht mit, der Körper lehnt sich leicht zurück.
- `reichen`: die Schale sitzt fest in der Hand (Daumen auf dem Rand). Die andere Hand bleibt auf ihrer Seite.
- Beim Sprechen (Satz 66) bewegt nur Marco den Mund. Ace hört zu, zieht die Decke enger (Mund zu) und schaut dann über die Schulter zu Whitebeard.
- `schulter_klopfen` (E03): die Hand auf Aces Seite nehmen, nie über die eigene Körpermitte greifen. Klein und locker, kein Schlag. Erst hebt sich die Schulter, dann der Unterarm.

### 6.12 Figurenblatt für Ali

- Vier Haltungen ganz: `stehen`, `netz_ziehen`, `reichen`, sitzend.
- Vier Gesichter nah: `standard`, `laecheln`, `ernst`, `lachen`.
- Ganzkörper neben Ace, am besten gleich in der Pose `schulter_klopfen`.

---

## 7. Thatch

**Rolle im Film:** Aces Freund. Er findet die dunkle Frucht und stirbt dafür. Groß zu sehen ist er nur in F02, wenige Sekunden. Nach Bauplan v2 ist er vorher zweimal Gast in der Deck-Crew: In E04 sitzt er am Feuer, in F01 trägt er ein Fass (Alis Ja steht noch aus, Abschnitt 18, Punkt 6). Einfach halten.

### 7.1 Datei und Aufruf (am Code prüfen)

- Datei: `flach2d/figur_thatch_plus.js`
- Aufruf: `erstelleThatch(stil, { x = 540, y = 230, massstab = 1 } = {})`
- Vorlage: Baukasten `hilf_mensch_plus.js` (`baueMensch` mit Beschreibung, wie die Marine-Soldaten). Rund 60–100 Zeilen.

### 7.2 Größe

- Angenommen 1,95 m = 1658 px (keine sichere Angabe, im Wiki prüfen). Film-Maßstab 1.

### 7.3 Körperbau

- Shanks-Maße × 0,98. Normal kräftig, freundlich, leichte Rundung am Bauch.

### 7.4 Kopf, Haare, Bart (im Wiki prüfen)

- **Haare:** braune, große Tolle. Sie steht weit nach vorn oben über die Stirn (im Bild als hohe, runde Welle über dem Kopf), Seiten glatt nach hinten. Die Tolle ist auch als Schatten sofort zu erkennen. Das wird in Satz 80 gebraucht.
- **Bart:** kleiner dunkler Kinnbart.
- **Narbe:** kurze genähte Narbe am linken Auge (Bild rechts).
- **Gesicht:** offen, breites Lächeln, runde Augen (Iris-Auge, Faktor 0,9).

### 7.5 Kleidung (im Wiki prüfen)

- weiße Jacke wie ein Koch (zweireihig, Knöpfe), weiße Hose
- gelbes Halstuch
- dunkle Stiefel

### 7.6 Farbsätze

| Material | h | s | r | l | g |
|---|---|---|---|---|---|
| haut | `f0c49c` | `cc8d62` | `dea97f` | `8a4a2c` | `fde0c4` |
| haar (braun) | `7a4a26` | `482d1d` | `643d1f` | `2a1a14` | `c9a070` |
| jacke und hose (weiß) | `f8f6f0` | `bac2d4` | `dde2ec` | `74809a` | `ffffff` |
| tuch (gelb) | `e8c23c` | `867029` | `be9f31` | `4b3f1a` | `f4e09e` |
| stiefel (dunkelbraun) | `3a2a22` | `1c1410` | `6a5a52` | `85756c` | `a09088` |

Einzelfarbe: Narbe `9a3a30`. Der Hautton ist heller als bei Ace und bei Teach (`dea083`), der in F02 neben ihm steht.

### 7.7 Gesichter mit Szene

| Gesicht | Szene |
|---|---|
| `standard` (breites Lächeln) | F02 (Satz 78, Anfang), Gast in F01 (trägt ein Fass) |
| `lachen` (staunt und freut sich) | F02 (Satz 78, „Teufelsfrucht“), Gast in E04 (Satz 75, am Feuer) |
| `neutral`, `ernst`, `wut`, `traurig`, `schreck` | Pflicht, kommen aus dem Baukasten (am Code prüfen) |

### 7.8 Posen mit Szene

| Pose | Beschreibung | Szene |
|---|---|---|
| `stehen` | locker | F02 |
| `frucht_hoch` | die rechte Hand hält die dunkle Frucht neben dem Kopf hoch, auf ihrer Seite, nicht vor dem Gesicht. Die linke Hand in der Hüfte. Blick auf die Frucht. Nach der Halbtotale folgt eine Nahaufnahme der Frucht: Die Hand an der Frucht muss groß sauber sein | F02 (Satz 78 „Teufelsfrucht“) |
| Fass tragen (Gast) | trägt ein Fass fest in beiden Händen vor dem Bauch (Ausnahme mit Grund, wie in 14.3). `erstelleFass`, am Code prüfen, ob es sich tragen lässt | F01 (Hintergrund) |
| am Feuer sitzen (Gast) | Motor `sitzen` auf Kiste oder Fass mit sichtbarer Oberseite, Krug in einer Hand, die Arme nicht spiegelgleich | E04 (Satz 75, Halbtotale) |

Am Code prüfen: ob eine Figur aus `baueMensch` sitzen und ein Fass tragen kann. Geht das nicht, bekommt Thatch die zwei Haltungen in seiner Datei.

Die dunkle Frucht ist ein Ding und gehört nicht in diese Figur. Sie steht im Bauplan als neu; `orte_neu.md` plant sie als `erstelleDunkleFrucht` (am Code prüfen). Thatch hält sie mit `halten(fig, 'R', d)`.

### 7.9 Optionen

Keine.

### 7.10 Am Handy sofort erkennbar

1. Große braune Haartolle.
2. Weiße Kochjacke mit gelbem Halstuch.
3. Kinnbart und Narbe am Auge.

### 7.11 Bewegung und Rücksicht

- Arm mit der Frucht: Ellbogen nach außen, Hand höchstens auf Kopfhöhe neben dem Kopf.
- **Sein Tod wird mit dieser Figur nicht gezeigt.** Er fällt nicht und liegt nicht im Bild. Satz 80 läuft nur über die Schattenwand (Abschnitt 12), die rollende Frucht und das Ruderboot. Das letzte Bild von F02 ist nach Bauplan v2 die leere Stelle an Deck.

### 7.12 Figurenblatt für Ali

Ein Blatt reicht: `stehen` und `frucht_hoch` ganz, dazu zwei Gesichter nah (`standard`, `lachen`). Neben Ace.

---

## 8. Rouge (Aces Mutter)

**Rolle im Film:** Sie trägt Ace zwanzig Monate, bringt ihn zur Welt und stirbt. Der Zuschauer sieht sie nie richtig. Ihr Zeichen ist die rote Blüte (Faden: gesetzt in A03, wieder in H02).

### 8.1 Datei und Aufruf (am Code prüfen)

- Datei: `flach2d/figur_rouge_plus.js`
- Aufruf: `erstelleRouge(stil, { x = 540, y = 230, massstab = 1, bauch = 1, gesicht = 0 } = {})`
- Vorlage: `figur_muster.js` (128 Zeilen) mit den Frauen-Maßen von Nami. Keine volle Hauptfigur.

### 8.2 Größe

- Angenommen 1,65 m = 1403 px (keine sichere Angabe). Film-Maßstab 1.
- Garp steht im Film-Maßstab 0,62 rund 1510 px hoch. Er ist damit nur wenig größer als sie. Stehen beide in einer Einstellung, Garp größer stellen oder die beiden getrennt zeigen (der Bauplan zeigt sie getrennt).

### 8.3 Körperbau in Formen

- Nami-Maße × 0,97: schmale Schultern (Gelenk ±100), schlanke Arme, Taille.
- **Bauch:** `zustand.bauch` 0…1. Bei 1 ist der Bauch deutlich rund (A03, Satz 10). Eine Hand liegt darauf.
- Langes Kleid bis zu den Knöcheln als eine ruhige Form. So fallen Beine und Füße einfach aus.

### 8.4 Kopf und Haare (im Wiki prüfen)

- **Haare:** lang, gewellt, bis unter die Schulterblätter, rotblond. Haube und Strähnen als eine Form. Im Gegenlicht ist der Umriss der Wellen das Erkennungszeichen.
- **Blüte:** große rote Hibiskus-Blüte mit fünf Blättern und gelbem Stempel, seitlich im Haar über dem linken Ohr (Bild rechts). Sie ist als eigene Form gebaut und kann sich lösen: `zustand.bluete` 0 = im Haar, 0…1 = fällt (für A03, Satz 11).
- **Gesicht:** im Gegenlicht nicht sichtbar. Für das Erinnerungsbild `gesicht` 0…1: bei 1 erscheinen geschlossene, lächelnde Augen (zwei Bögen), ein kleiner Mund und **Sommersprossen wie bei Ace**. Mehr nicht.

### 8.5 Kleidung (im Wiki prüfen)

- helle rosa Bluse mit langen Ärmeln, langer dunkler Rock. Im Gegenlicht nur als Umriss.

### 8.6 Farbsätze

**Gegenlicht (A03):** Alle Teile dunkel, der Rücklicht-Ton ist das warme Licht vom Fenster. So zeichnet `form()` den hellen Rand von selbst.

| Material | h | s | r | l | g |
|---|---|---|---|---|---|
| koerper (Gegenlicht) | `3b2c44` | `241a2e` | `f0a060` | `15101c` | `ffd9a0` |
| haar (Gegenlicht) | `4a2f3c` | `2c1c28` | `f6b070` | `1a1018` | `ffe0b0` |
| bluete (rot, immer in Farbe) | `d8262e` | `7d1922` | `b11f26` | `460f16` | `ec9296` |

**Erinnerungsbild (H02), weiches Licht:**

| Material | h | s | r | l | g |
|---|---|---|---|---|---|
| haut | `f5d2b2` | `d09770` | `e3b591` | `9a5c40` | `fae2cb` |
| haar (rotblond) | `f0a888` | `cc7a60` | `de9174` | `7c3e30` | `fcd8c8` |
| bluse (hellrosa) | `f4c6c2` | `ce969c` | `e1aeaf` | `865460` | `fde8e6` |
| rock (dunkel) | `4a3f6a` | `2e2743` | `3d3457` | `1b1728` | `a49fb4` |

Einzelfarben: Stempel der Blüte `f3c93c`, Sommersprossen `c98a6a`.

Die Blüte ist in beiden Fassungen die einzige kräftige Farbe an ihr. Deshalb erkennt man sie in H02 sofort wieder.

### 8.7 Gesichter mit Szene

| Gesicht | Szene |
|---|---|
| keines (Gegenlicht, `gesicht = 0`) | A03, auch in der Nahaufnahme bei Satz 10 „findet“ |
| `laecheln` (Augen zu, Sommersprossen, `gesicht = 1`) | H02, rundes Erinnerungsbild |

Keine Pflicht-Gesichter. Sie spricht nicht und zeigt kein anderes Gefühl. Im Dateikopf als Ausnahme vermerken.

### 8.8 Posen und Zustände mit Szene

| Pose / Zustand | Beschreibung | Szene |
|---|---|---|
| `fenster` | steht am Fenster, Kopf leicht gesenkt, eine Hand auf dem Bauch, die andere am Fensterrahmen. Bei „findet“ zeigt der Bauplan v2 sie nah: Sie hebt den Kopf und schaut aufs Meer hinaus (Vorschlag: `zustand.blickMeer` 0…1). Sie bleibt im Gegenlicht. Der Umriss von Haar, Blüte und Schulter muss auch groß sauber sein | A03 (Satz 10: „zwanzig“ Halbtotale, „findet“ Nahaufnahme) |
| `bett` | liegt im Bett, von der Seite gesehen, so wie es `orte_neu.md` (N2) baut: Kopf auf dem Kissen am Anker `bett_kopf`, Fersen bei `bett_fuss`. Körper flach, Beine in Körperrichtung. Die Bettdecke gehört zum Ort und liegt auf einer Ebene vor der Figur (Vorbild O35 `mutter_zimmer.js`). Sie verdeckt Hüfte und Beine ganz. Sichtbar sind Kopf, Haare, Schultern und ein Arm. Die offene Hand liegt auf der Decke (Anker `bett_hand`). Vorbild für das flache Liegen: Pose `am_boden` bei Ruffy (liegt auf dem Rücken, Kopf links). Der Bauplan v2 nennt das Bett jetzt selbst (Satz 11 „Namen“: Rouge liegt im Bett, die Decke verdeckt Hüfte und Beine). Er zeigt dabei Garp ganz und dann die Blüte nah; Rouge ist am Bildrand oder nur mit der Hand im Bild. Ob sie im Bett liegt, fragt der Bauplan Ali noch (Abschnitt 18; Empfehlung: ja) | A03 (Satz 11) |
| `zustand.handSinkt` 0…1 | die offene Hand sinkt langsam auf die Decke, die Finger öffnen sich | A03 (Satz 11, „stirbt“) |
| `zustand.bluete` 0…1 | die Blüte löst sich und fällt. Der Bauplan v2 zeigt sie dabei nah. Liegt sie danach am Boden, ist das das Ding D9 aus `orte_neu.md` (nur wenn nötig) | A03 (Satz 11) |
| `brust` | Kopf und Schultern, leicht geneigt, Blüte im Haar | H02 (Erinnerungsbild) |

### 8.9 Optionen

- `bauch` (0…1), `gesicht` (0…1). Kein Outfit-Wechsel.

### 8.10 Am Handy sofort erkennbar

1. Die rote Blüte im Haar.
2. Lange gewellte Haare als Umriss im Gegenlicht.
3. Die Hand auf dem runden Bauch (A03) und die Sommersprossen wie Ace (H02).

### 8.11 Bewegung und Rücksicht

- Langsam und ruhig. In A03 bewegen sich nur die Hand auf dem Bauch (leises Streichen), der Kopf und die Haare im Wind vom Fenster.
- `bett`: flach liegen, nichts schräg. Die Decke aus dem Ort verdeckt Hüfte und Beine ganz; ihre Wölbung folgt der Körperrichtung. So gibt es keine sichtbaren Beine, die schräg stehen könnten. Die Anker dafür (`bett_kopf`, `bett_fuss`, `bett_hand`) stehen in `orte_neu.md`, N2.
- **Tod ohne Wunde:** nur die sinkende Hand und die fallende Blüte. Kein Blut, kein Schmerzgesicht.
- **Das Baby** ist nie als Figur zu sehen: nur das Tuchbündel in Garps Armen und eine kleine Faust (Satz 12). Die Faust ist eine einzelne Handform aus dem Kinder-Skelett, Größe rund 40 % einer Kinderhand (am Code prüfen: am einfachsten als kleines Ding am Bündel).

### 8.12 Figurenblatt für Ali

Zwei Bilder reichen: `fenster` im Gegenlicht (ganz) und das runde Erinnerungsbild mit Blüte und Sommersprossen. Dazu die Frage an Ali, ob das Gesicht im Erinnerungsbild so sichtbar sein soll (Empfehlung wie im Bauplan v2: leicht sichtbar, Augen zu).

---

## 9. Schatten-Figuren: gemeinsame Bauweise

Roger, die Whitebeard-Wolke, der Marine-Chef, Sabos Vater, die Schattenwand in F02 und Ace von hinten in E03 sind keine Figuren mit Skelett. Jede ist ein Umriss aus einer oder zwei Flächen.

- Vorschlag: eine Datei `flach2d/schatten_plus.js` mit `erstelleSchatten(stil, { wer, x, y, massstab, farbe, deckkraft })` → `{ wurzel, zustand, aktualisiere(), punkte() }`, bedient wie ein Ding (am Code prüfen).
- `wer`: `'roger'`, `'whitebeard'`, `'marinechef'`, `'vater'`, `'thatch'`, `'teach'`, `'ace_ruecken'`.
- Umriss mit `kurve()` aus wenigen Punkten, als `flaeche` ohne Kontur. Kein Schatten, keine Schraffur.
- Bewegung nur über `zustand` (zum Beispiel `zerfall`, `arm`, `schwank`).
- **Vorbild im Paket:** Der Ort `orte/muellberg_schuppen.js` hat mit `teil: 'schatten'` schon eine Schattenwand (helle Bretterwand mit Lampenlicht, Schatten darauf, Anker `schattenwand`). Am Code nachsehen, wie die Schatten dort gezeichnet sind, und es genauso machen. Dort liegt die Schattenwand im Ort, nicht in einer Figur. Für F02 ist es in `orte_neu.md` so geregelt: Der Ort `whitebeard_deck.js` (Teil `wand`) liefert die Bretterwand, den Lichtkreis und den Winkel der pendelnden Laterne; die Ebene 27 bleibt frei. Die beiden Schatten kommen aus `schatten_plus.js`.
- **Am Code prüfen:** ob sich eine vorhandene Figur einfarbig füllen lässt (die Musterfigur hat die Option `farben`). Dann entsteht ein Schattenriss ohne neue Zeichnung. Ein stehender Schattenriss von hinten sieht aus wie der von vorn.
- Jeder Schatten muss am Umriss allein erkennbar sein. Darum bekommt jeder ein klares Kopf-Merkmal.

## 10. Roger (Wolkenschatten)

- **Szenen:** A02 (Satz 7 „Roger“ → die Wolke formt den Schatten; Satz 8 „stirbt“ → der Schatten zerfällt), C06 (Satz 44 „Namen“ → der Schatten steht wieder am Himmel).
- **Datei und Aufruf:** `erstelleSchatten(stil, { wer: 'roger', … })` (am Code prüfen). Er liegt in einer Himmel-Ebene hinter den Möwen. Die Orte `corvo_berg.js` und `meer.js` haben ihn nicht; die Szene setzt ihn dazu (so steht es in `orte_neu.md`).
- **Größe:** keine Körpergröße. Die Gestalt ist rund 900 breit und 1100 hoch im Bild, nur Kopf und Schultern. Sie füllt den Himmel über dem Kind.
- **Umriss (im Wiki prüfen):**
  - breite Schultern mit Kapitänsmantel und Schulterstücken, hoher Kragen
  - zerzaustes Haar bis in den Nacken
  - **Schnurrbart mit zwei dünnen Spitzen, die seitlich nach oben stehen.** Er bleibt schmaler als der Kopf. So verwechselt ihn niemand mit Whitebeard.
  - breites Grinsen als heller Spalt im Schatten (nur in C06, wo er für Ace ein Ziel ist; in A02 ohne Grinsen)
- **Farben:** Wolke am Abend (A02) hell `f2c7a0`, Wolkenschatten `b8788c`, Gestalt `7a4a78` mit 75 % Deckkraft. Wolke am Tag (C06) hell `f6f6f2`, Wolkenschatten `b9c3d6`, Gestalt `8e9bb8`. Die Töne an den Himmel des Orts anpassen (`corvo_berg.js`, `meer.js`).
- **Zustände:** `zustand.form` 0…1 (lose Wolken ziehen zur Gestalt zusammen), `zustand.zerfall` 0…1 (die Gestalt reißt in drei bis fünf Wolkenfetzen, die auseinander treiben).
- **Gesichter:** keine. **Posen:** keine.
- **Am Handy erkennbar:** 1. Schnurrbart-Spitzen, 2. breite Mantelschultern, 3. die riesige Größe über dem kleinen Kind.
- **Bewegung:** sehr langsam, wie echte Wolken. Der Zerfall beginnt am Rand, der Kopf löst sich zuletzt.
- **Achtung Takt:** Im Bauplan v2 steht der Himmel in A02 nur kurz im Bild (in der Schätzung 1,6 s von „Roger“ bis „stirbt“). Die Gestalt muss in dieser Zeit lesbar sein. Darum startet `zustand.form` dort nicht bei 0, sondern schon weit oben (Startwert 0,5). Bei „stirbt“ schneidet der Plan auf Aces Gesicht. Ob der Zerfall noch im Himmel-Bild beginnt oder hinter Ace am Himmel läuft, klärt der Szenen-Chat. In C06 steht das Bild länger (Halbtotale mit Nachlauf).
- **Für Ali:** ein Bild aus A02 (Kind von hinten, Gestalt am Himmel) und ein Bild mitten im Zerfall.

Der „riesige Schatten in den Wolken“ für Whitebeard in D02 (Satz 52) ist ein zweiter Wolkenschatten. Er nutzt denselben Baustein mit `wer: 'whitebeard'`: Umriss mit Kopftuch und dem Halbmond-Schnurrbart. So sieht der Zuschauer den Bart schon, bevor Whitebeard in D04 kommt. Unterschied zu Roger: glatter Kopf ohne Haar, der Bart ein dicker Halbmond, der breiter ist als der Kopf, keine Kragenspitzen. Der Umriss muss zur Figur aus Abschnitt 4 passen (mit Chat A abgleichen). Auch diese Totale ist nach Bauplan v2 kurz (höchstens rund 1,5 s): Der Schatten ist schon fast fertig geformt, wenn der Schnitt kommt.

## 11. Marine-Chef (Schatten) und Sabos Vater

### 11.1 Marine-Chef

- **Szene:** H02 (Satz 108 „verrät“ → Schatten mit Sprech-Schnecke, Nahaufnahme der Schnecke, die Menge raunt).
- **Datei und Aufruf:** `erstelleSchatten(stil, { wer: 'marinechef', … })` (am Code prüfen).
- **Größe:** Vorlage 2,79 m (im Wiki prüfen). Als Schatten rund 1,5-mal so hoch wie ein Soldat. Er steht oben auf dem Gerüst hinter Ace oder fällt als Schatten auf die Wand.
- **Umriss (im Wiki prüfen):**
  - Marine-Kappe, darauf sitzt **eine Möwe** (als Umriss mit ausgebreiteten Flügeln)
  - runde Haar-Wolke links und rechts unter der Kappe
  - **langer, geflochtener Kinnbart** als schmaler Zopf
  - Marine-Mantel über den Schultern mit Schulterstücken, die Ärmel hängen leer
  - eine Hand hält den Hörer der Sprech-Schnecke vor den Mund
- **Farben:** Schatten `1c2238`, heller Rand zum Licht `50536a`. Zwei kleine weiße Kreise für die Brillengläser (`ffffff`, 80 % Deckkraft). Mehr Farbe nicht.
- **Zustände:** `zustand.sprech` 0…1 (der Kopf nickt leicht im Takt), `zustand.arm` (Hörer zum Mund). Kein sichtbarer Mund.
- **Die Sprech-Schnecke** selbst ist ein Ding in Farbe und wird nah gezeigt. Sie fehlt im Katalog. Der Bauplan v2 führt sie bei den neuen Kleinteilen (siehe auch Abschnitt 15).
- **Am Handy erkennbar:** 1. Möwe auf der Kappe, 2. Zopfbart, 3. Mantel mit Schulterstücken.
- **Bewegung:** fast still. Nur der Arm mit dem Hörer und der Mantel im Wind.
- **Für Ali:** ein Bild aus H02 mit Gerüst, Ace und Schatten.

### 11.2 Sabos Vater

- **Szene:** C02, nach Bauplan v2 am Müllberg (N3, ohne Feuer, Abend) statt an Dadans Hütte. Ali muss dazu noch Ja sagen (Abschnitt 18; Empfehlung: ja). Ablauf in Satz 32: „Adligen“ → Sabo nah, er dreht den Kopf. „Vater“ → der Rücken-Schatten des Vaters fällt über ihn. „zurück“ → eine Hand im feinen Ärmel packt Sabos Arm, Sabo schaut zurück, Ace streckt die Hand aus. Im Bild sind nur Sabo, Ace und der Vater (Schatten und Hand).
- **Datei und Aufruf:** `erstelleSchatten(stil, { wer: 'vater', … })` für den Rücken-Schatten. Die Hand ist ein eigenes kleines Teil in Farbe im selben Baustein: `zustand.hand` 0…1 (am Code prüfen). Für „Vater“ dazu ein Zustand, mit dem sich der Schatten über Sabo schiebt (Vorschlag: `zustand.faellt` 0…1).
- **Größe:** Erwachsener, rund 1,80 m. Neben Sabo als Kind (rund 1127 px) ragt er bis über den Bildrand. Man sieht nie sein Gesicht.
- **Keine Abweichung mehr:** Der Bauplan v1 nannte „Baukasten“. Der Bauplan v2 plant wie diese Datei einen Rücken-Schatten und eine Hand in Farbe. Grund: Eine ganze Baukasten-Figur müsste ihr Gesicht verstecken, und Figuren dürfen nicht angeschnitten werden. Schatten und Hand sind weniger Arbeit und halten die Regel ein.
- **Rücken-Schatten (im Wiki prüfen):** hoher Zylinder, steifer Mantel mit eckigen Schultern, gerader Stock. Er steht mit dem Rücken zur Kamera (Rückenbilder gibt es nur als Schattenriss).
- **Die Hand (in Farbe, nah; Ärmel und Schmuck angenommen, im Wiki prüfen):**
  - blasse, gepflegte Hand, Handrücken zu sehen, Finger umschließen Sabos Unterarm ganz
  - weiße Rüschen-Manschette
  - dunkelblauer Ärmel mit einem goldenen Knopf
  - ein goldener Ring am Ringfinger
- **Farbsätze:**

| Material | h | s | r | l | g |
|---|---|---|---|---|---|
| hand (blass) | `f4d6c0` | `cf9a79` | `e2b89c` | `94604a` | `fae4d2` |
| aermel (dunkelblau) | `2e2a52` | `1e1b36` | `565a80` | `6e7298` | `9694a8` |
| manschette (weiß) | `fbfaf5` | `c2c8d8` | `e2e5ee` | `8088a0` | `ffffff` |
| ring, knopf (gold) | `f3c93c` | `a8761c` | `d4a82e` | `6e4a10` | `fff0a0` |

  Schatten `241c30`.
- **Am Handy erkennbar:** 1. Zylinder, 2. Rüschen-Manschette, 3. Ring. Der Zylinder ist ein Echo auf Sabos eigenen blauen Zylinder: Man versteht sofort, dass das sein Vater ist.
- **Bewegung und Rücksicht:** Die Hand greift von ihrer Seite ins Bild, nicht quer. Sie sitzt an einem Punkt von Sabos Unterarm und folgt ihm (`punktWelt(sabo, …)`, am Code prüfen), damit nichts schwebt. Der Griff ist fest, aber Sabo wird nicht gerissen und nicht verletzt. Sabo dreht den Kopf zu Ace. Kein Schmerzgesicht beim Kind.
- **Für Ali:** ein Nahbild der Hand an Sabos Arm.

## 12. Schattenwände und Schattenrisse

### 12.1 Schattenwand Thatch und Teach (F02, Satz 80)

Der Bauplan zeigt den Mord nur als Schatten an der Wand. Dafür braucht es zwei Umrisse. Sie gehören in denselben Baustein (`wer: 'thatch'`, `wer: 'teach'`).

- **Thatch-Schatten:** Umriss mit der großen Haartolle, in einer Hand die Frucht (runder Umriss mit Stiel).
- **Teach-Schatten:** runder, breiter Umriss mit Kopftuch-Knoten und wirren Locken. Deutlich größer als der Thatch-Schatten.
- **Ablauf:** Die Laterne pendelt, beide Schatten schwanken mit (`zustand.schwank`). Der große Schatten wächst hinter dem kleinen hoch (`zustand.nah` 0…1). Dann Schnitt auf die Frucht, die über die Planken rollt. Danach kommen die Totale mit dem Ruderboot und zum Schluss die leere Stelle an Deck.
- **Nicht zeigen:** keinen Schlag, keine Waffe im Umriss, keinen fallenden Körper. Der dumpfe Ton kommt beim Schnitt.
- **Farbe:** Schatten `1a1622` mit 80 % Deckkraft auf der Holzwand, Rand weich über eine zweite, etwas größere Fläche mit 35 %.
- **Ruderboot (Satz 80, Totale):** Im Boot sitzt derselbe Teach-Umriss klein und dunkel, zwei Ruder in den Händen. Das Ruderboot gibt es (`erstelleRuderboot` in `schiffe_plus.js`, Katalog S7).
- **Für Ali:** ein Probebild. Der Bauplan v2 führt die Stelle unter den Probebildern für Ali (Abschnitt 7a, Punkt 11).

### 12.2 Schatten an der Bretterwand (B05, Satz 24)

- Der Bauplan zeigt die Hafenpiraten in B05 nur als große Schatten an der Bretterwand (Satz 24 „Piraten“). Danach kommt Ruffys Gesicht nah (trotzig, keine Wunde, kein Schmerzgesicht). Ruffy von hinten gibt es im Bauplan v2 nicht.
- **Das gibt es schon:** Ort `orte/muellberg_schuppen.js` mit `teil: 'schatten'` (nahe Schattenwand, Lampenlicht, Anker `schattenwand`) und `bruch` für die brechende Wand. Bleibt die fertige Wand, braucht es keine neue Figur.
- **Am Code prüfen:** Laut Dateikopf zeigt die vorhandene Schattenwand eine ausholende Faust und den hängenden Jungen. Der Bauplan dieses Films beschreibt nur „große Schatten“. Am Einzelbild ansehen, ob das Bild so in diesen Film passt, und Ali zeigen (Probebild, Bauplan v2, Abschnitt 7a, Punkt 11). Die Regel bleibt: kein Schlag im Bild, kein verletztes Kind.
- **Empfehlung des Bauplans v2:** eigene, ruhigere Schatten statt der fertigen Wand. Ali entscheidet. Sagt Ali Ja, kommen ruhige Umrisse der Hafenpiraten dazu: stehende Männer, keine ausholende Faust, kein hängender Junge. Wer sie baut und ob sie im Ort oder im Schatten-Baustein liegen, ist noch nicht festgelegt (mit dem Ort-Chat klären).

### 12.3 Schattenrisse von hinten

Es gibt nur die Vorderansicht der Figuren. Wer von hinten zu sehen ist, ist ein Schattenriss.

| Szene | Wer | Stand |
|---|---|---|
| A02 (Satz 6 „Sohn“) | Ace als Kind allein am Klippenrand, Fäuste geballt. Danach folgt eine Nahaufnahme der Fäuste: Sie müssen im Umriss klar als Fäuste lesbar sein | nach Bauplan v2 eine eigene Funktion in der Hilfsdatei des Films. `klippe(b)` zeigt laut Heft 03 zwei Kinder |
| B02 (Satz 17 „Merk“; davor sind beide von vorn zu sehen) | Garp und Ace als Kind sitzen am Rand | eigene Funktion des Films, mit einem Umriss für Garp (breit, Mantel über den Schultern). Am Code prüfen, ob `klippe(b)` die Besetzung wechseln kann |
| C05 (Satz 42 „das“; davor von vorn) | Ruffy und Ace als Kinder | `klippe(b)`, wenn sie passt (am Code prüfen); sonst die eigene Funktion des Films |
| E03 (Satz 68 „Rücken“) | Ace erwachsen mit Hut, steht vor dem Segel mit dem Zeichen (Ort `whitebeard_deck.js`, Teil `segel`, Anker `vor_segel` laut `orte_neu.md`) | **neu:** `erstelleSchatten(stil, { wer: 'ace_ruecken', … })` (am Code prüfen) |

**Ace als Schattenriss (E03):**

- Umriss: Hut mit breiter Krempe auf dem Kopf, darunter zerzaustes Haar bis zum Nacken, breite Schultern, schmale Hüfte, knielange Shorts, Stiefel. Nach Bauplan v2 trägt Ace den Hut ab D01, er sitzt die ganze Szene E03. Der Schattenriss trägt ihn also auch. Arme hängen leicht angewinkelt, Fäuste locker.
- Größe: wie Ace, rund 1570 px bis zum Scheitel, mit Hut bis rund 1900 px im Maßstab der Figuren.
- Farbe: `1a1622`, 85 % Deckkraft, ohne Kontur. Das Segel dahinter ist hell, das Zeichen groß darüber und daneben sichtbar. Der Umriss verdeckt auch mit Hut höchstens das untere Drittel des Zeichens (am Probebild prüfen).
- Bewegung: Atem, Haare im Wind (`zustand.wind`), Kopf hebt sich langsam zum Zeichen.
- Die Einstellung ist eine kurze Totale (höchstens 1,5 s).

**Über die Schulter (ÜS):** Der Bauplan v2 hat vier solche Einstellungen: A01 (über Ace als Kind auf die Männer), B02 und H01 (über Garp auf Ace), E02 (über Ace auf Whitebeard hinten). Die Schulter vorn ist von hinten gesehen. Nach der Regel oben ist sie also ein dunkler Schattenriss am Bildrand. Am Code prüfen, wie ruffyleben01 solche Bilder löst. Braucht es eigene Umrisse, gehören sie in den Schatten-Baustein: Garp (deckt sich mit dem Garp-Umriss für B02), Ace als Kind, Ace mit Decke.

---

## 13. Baukasten-Figuren

### 13.1 Marine-Bote (D02)

- **Szene:** D02, an Deck von Aces Schiff (Schiff S3). Satz 49 „Platz“ → der Bote hält einen Brief mit Siegel hin (Halbtotale mit Ace). Satz 49 „Samurai“ → Ace nah, er schaut auf den Brief. Satz 50 „ab“ → der Brief verbrennt in Aces Hand. Danach zeigt Ace zum Horizont.
- **Wiederverwenden:** `erstelleMarine(stil, { x, y, massstab, nr })` aus `flach2d/figur_marine_plus.js` (Katalog F6.1). 1,80 m = rund 1530 px. Posen laut Katalog: `stehen`, `zielen`, `rennen`, `umfallen`, `salut`. Gesichter `standard`, `neutral`, `ernst`, `wut`, `traurig`, `schreck`, `lachen`.
- **Welche `nr`:** einen ruhigen, schmalen Soldaten wählen (am Blatt der sechs Varianten aussuchen). Nicht dieselbe `nr`, die später in H02–I01 groß im Bild ist.
- **Am Code prüfen:** ob Gewehr und Säbel abschaltbar sind. Ein Bote mit Gewehr im Anschlag wirkt falsch. Geht es nicht: kleine neue Datei `figur_marinebote_plus.js` aus `hilf_mensch_plus.js` mit denselben Farben (`weiss f3f1ea`, `marineBlau 1d3d78`, `tuchBlau 3d7ad0`), ohne Gewehr, mit Umhängetasche und einem weißen Mantel über den Schultern als Zeichen für „Offizier“.
- **Ablauf:** `salut` → der Arm senkt sich → die andere Hand reicht den Brief auf ihrer Seite nach vorn (`greife`, Brief mit `halten`). Beim Verbrennen: `schreck`, ein halber Schritt zurück, beide Hände leicht hoch neben den Schultern, die eine etwas früher und höher als die andere. Nach Bauplan v2 ist der Bote nur in der Halbtotale zu Satz 49 sicher im Bild. Das Verbrennen zeigt der Plan nah an Aces Hand. Die Reaktion des Boten ist darum Reserve für den Fall, dass er danach am Bildrand steht.
- **Am Handy erkennbar:** weiße Uniform, blaues Halstuch, Kappe mit Schriftzug. Dazu der Brief mit rotem Siegel.
- **Für Ali:** kein eigenes Blatt nötig, die Figur ist abgenommen. Ein Szenenbild aus D02 reicht.

### 13.2 Spade-Crew (D01, D04)

- **Szenen:** D01 (2–3 Leute jubeln bei „Spade“ im Hintergrund an Deck von Schiff S3, Flagge mit Pik), D04 (dieselben fliehen bei „fliehen“ hinter der Feuerwand, eigene Halbtotale). Danach ziehen sie als Teil der Deck-Crew mit (Abschnitt 14).
- **Weg A, wiederverwenden:** `erstelleShanksCrew(stil, { nr })` aus `flach2d/figur_shankscrew_plus.js` mit `nr` 3 (kleiner breiter Matrose mit blauem Kopftuch), 4 (langer Dürrer mit Dreispitz) und 5 (kugeliger Smutje). Diese drei sind namenlose Piraten und kommen in diesem Film sonst nicht vor. Posen: `stehen`, `aufschreien`, `lachen_krug`, `zeigen`. Kein Neubau.
  - Nicht nehmen: die Hafenpiraten (sie sind die Fremden in A01 und I07 und die Piraten in B05 und C03) und die Bergräuber, die in B01 bei Dadan stehen (C02 spielt nach Bauplan v2 am Müllberg, ohne Dadan und ohne Räuber). Sonst sieht der Zuschauer dieselben Gesichter in zwei Rollen.
  - Zwei Nachteile: Wer den Film ruffyleben01 kennt, hat die drei als Shanks' Leute gesehen. Und `nr` 5 ist ein Koch in Weiß; auf Whitebeards Deck steht er dann neben Thatch, der auch wie ein Koch aussieht. Für das Deck `nr` 5 weglassen oder weit weg von Thatch stellen.
- **Weg B, Baukasten:** neue Datei `flach2d/figur_spadecrew_plus.js` aus `hilf_mensch_plus.js`, `erstelleSpadeCrew(stil, { x, y, massstab, nr })` mit drei Aussehen (am Code prüfen):
  - `nr` 0: schlanker Mann mit hellblauem welligem Haar und schwarzer Augenmaske (Aces Vize aus der Vorlage, im Wiki prüfen), dunkle Jacke
  - `nr` 1: breiter Mann mit Kopftuch und Weste, nackte Arme
  - `nr` 2: junge Frau mit langem Zopf, Hemd und Schärpe
  - Farben als Startwerte: Haar hellblau `7ab8e0` / `486a85` / `6497b8` / `2a3c4d` / `bcdcf0`, Hemd blau `3d6aa8` / `263f66` / `32578a` / `17243b` / `9eb4d4`, Weste braun `8a5a30` / `513623` / `714a27` / `2f1f17` / `c4ac98`. Hauttöne aus dem Baukasten, je Person verschieden.
- **Empfehlung:** Weg A, wie im Bauplan v2 (Ali entscheidet, Abschnitt 18, Punkt 5). Die Crew ist meist klein im Hintergrund. Nur in D04 hat sie eine eigene Halbtotale („fliehen“). Weg B nur, wenn Ali Aces Vize erkennbar haben will.
- **Posen im Film:** D01 jubeln (Arme hoch ist hier erlaubt, versetzt, nicht spiegelgleich). D04 rennen weg (Motor `rennen`), Gesicht `schreck`, ein Blick zurück zu Ace. In der Halbtotale sind Gesichter und Laufbewegung gut zu sehen: am Einzelbild groß prüfen.
- **Für Ali:** ein Szenenbild aus D01.

### 13.3 Angreifer mit Säbel (D01, Satz 47)

- **Szene:** D01, Satz 47 „Klingen“ → ein Säbel fährt durch Aces Flammen-Schulter (Ganzkörper). Der Bauplan v2 nennt den Angreifer jetzt in der Spalte „Figuren“ und in seiner Liste (`erstelleBandit`, Pose `drohen`). Ein Säbel ohne Hand darf nicht durchs Bild fliegen (Regel: nichts bewegt sich ohne Hand).
- **Weg A:** `erstelleBandit(stil, { x, y, massstab, nr })` aus `flach2d/figur_bandit_plus.js` (Katalog F2.9) mit der vorhandenen Pose `drohen` (Säbel hoch). Eine `nr` wählen, die in B01 nicht bei Dadan steht, zum Beispiel `nr` 5 (Riese mit blondem Zopf und Augenklappe). Im Film ist er ein fremder Pirat. Am Code prüfen, ob jede `nr` den Säbel trägt.
- **Weg B:** `erstelleMarine` (Säbel an der Hüfte laut Katalog). Dann fehlen die Pose für den Hieb und der Säbel in der Hand (am Code prüfen). Passt zur Geschichte, weil in Satz 47 danach Schiffe brennen.
- **Empfehlung des Bauplans v2:** Weg A, ein fremder Pirat. Ali entscheidet (Abschnitt 18, Punkt 8).
- **Ablauf:** ausholen auf der eigenen Seite → Hieb schräg nach unten durch die Schulter aus Flammen → `schreck`, weil die Klinge nichts trifft. Der Hieb über die Gelenkwinkel, nicht über den Handpunkt.
- **Rücksicht:** keine Wunde, kein Blut. Die Schulter ist in diesem Moment Feuer (`zustand.flammen` bei Ace).
- **Für Ali:** ein Szenenbild aus D01.

## 14. Whitebeards Deck-Crew und die Piraten-Menge

Diese Leute stehen im Bauplan in sechs Szenen an Deck und einmal als Menge. Sie haben keinen Katalog-Eintrag. Der Bauplan v2 führt sie jetzt in seiner Liste (Abschnitt 2: Deck-Crew und Piraten-Menge) und verweist für die Leute je Szene auf 14.1. Ohne sie fehlt in E03 der Jubel und in E04 das Bild zu Satz 75 „Du hast eine Familie“.

### 14.1 Was die Crew in jeder Szene tut

| Szene | Handlung | Wie nah | Leute |
|---|---|---|---|
| E01 | lacht über Aces Angriffe | Hintergrund | 3–4. Marco ist in der Szene eine eigene Figur |
| E02 | sitzt am Feuer | Hintergrund, klein | 3–4. Marco ist in der Szene eine eigene Figur |
| E03 (Satz 69) | steht bei „Du“ um Ace, jubelt bei „Kommandant“. Marco klopft Ace auf die Schulter. Keine Hut-Übergabe: Ace trägt den Hut die ganze Szene | Halbtotale | 5–6, dazu Marco |
| E04 (Satz 75) | sitzt am Feuer, Ace mittendrin, Krüge | Halbtotale, das Bild für „Familie“. Danach eine Nahaufnahme von Ace mittendrin | 5–6 mit Marco, Thatch und Teach |
| F01 | trägt Fässer | Hintergrund | 2–3 mit Thatch |
| F03 | steht still, Köpfe gesenkt | Hintergrund | 4–5 mit Marco |

Die Zahlen und die Gäste stehen so in der Spalte „Figuren“ des Bauplans v2.

### 14.2 Wer das ist

- **Die neuen Figuren als Gäste, ohne Mehrarbeit:** Marco steht in E03, E04 und F03 mit an Deck. Thatch sitzt in E04 am Feuer und trägt in F01 ein Fass. Teach sitzt in E04 lachend am Rand. So kennt der Zuschauer Thatch und Teach schon, bevor F02 kommt. Das ändert kein Wort im Skript. Der Bauplan v2 hat die Gäste in die Spalte „Figuren“ und in seine Liste eingetragen. Alis Ja steht noch aus (Bauplan v2, Abschnitt 7a, Frage 7; Empfehlung: ja).
- **Aces eigene Leute:** die Spade-Crew aus 13.2. Das passt zur Geschichte: Aces Leute gehen mit ihm zu Whitebeard.
- **Zwei bis drei Matrosen dazu:** neue kleine Datei `flach2d/figur_deckcrew_plus.js` aus `hilf_mensch_plus.js`, `erstelleDeckCrew(stil, { x, y, massstab, nr })` (am Code prüfen), oder die Spade-Datei um drei Aussehen erweitern. Aussehen einfach und klar verschieden: ein Großer mit Bart und Weste, ein Schmaler mit Kopftuch, eine Frau mit kurzem Haar und Jacke. Farben wie bei der Spade-Crew, Hauttöne je Person verschieden.
- **Tiefe dahinter:** Ferne, kleine Leute zeichnet der Ort selbst (`orte_neu.md`, Deck, Ebene 36). Eine Menge braucht es an Deck darum nicht. Die Figuren aus diesem Abschnitt sind die Leute, die nah im Bild lachen, jubeln, sitzen und tragen.

### 14.3 Posen und Dinge

- **Lachen, jubeln:** bei `erstelleShanksCrew` die Pose `lachen_krug` (Bierkrug hoch) und `zeigen`. Achtung: `aufschreien` heißt dort „erschrocken, Hände hoch“, das ist kein Jubel. Bei der Menge gibt es `zustand.jubel`. Arme versetzt heben, nie spiegelgleich.
- **Am Feuer sitzen:** Motor `sitzen` auf Kisten und Fässern mit sichtbarer Oberseite (`sitzKiste`). Krug in der Hand: Bierkrug (Katalog D10) mit `halten`.
- **Fässer tragen:** `erstelleFass` gibt es in `schiffe_plus.js` (Katalog S9). Am Code prüfen, ob es sich tragen lässt (`halten`, `mitGewicht`). Das Fass sitzt fest in beiden Händen vor dem Bauch; das ist eine Ausnahme mit Grund.
- **Still stehen (F03):** `stehen`, Kopf gesenkt, Gesicht `traurig` oder `ernst`, Hände locker neben den Hüften.
- **Schulterklopfen statt Hut (E03):** Nach Bauplan v2 gibt es in E03 keine Hut-Übergabe. Ace trägt den Hut ab D01, er sitzt die ganze Szene. Der Faden `hutHand` entfällt für diesen Film. Dafür klopft Marco Ace bei „Kommandant“ auf die Schulter (Pose `schulter_klopfen` in 6.8). Ace hebt die Faust und grinst. Aces Hut als Ding (D8, in `orte_neu.md` als `erstelleAceHut` geplant) kommt nach Bauplan v2 nur noch in G03 und I06 vor.

### 14.4 Piraten-Menge (H04)

- Satz 114 „kämpfen“: Menge kämpft, Soldaten fallen um. Die Marine-Seite gibt es: `mengeMarine` mit `zustand.umfall`.
- Die Piraten-Seite: `erstelleMenge(stil, { … }, A)` mit neuem Piraten-Aussehen (am Code prüfen; im Katalog stehen nur `marine`, `fischpirat`, `amazone`, `wano`), Zustände `marsch`, `rennen`, `jubel`. Vorhandene Dateien nicht ändern: Das neue Aussehen kommt in eine neue Datei. Bunte Kopftücher, Westen, Säbel. Keine einzelnen Gesichter nötig.
- Rücksicht: Umfallen ja, keine Wunden, kein Blut in der Menge.

Das ist eine eigene Aufgabe für den Chat, der die Baukasten-Figuren macht (Chat E).

## 15. Dinge, die diese Figuren in der Hand haben und die noch fehlen

Diese Datei beschreibt nur Figuren. Beim Durchgehen sind aber Dinge aufgefallen, die im Bauplan v1 nicht als neu standen und im Katalog fehlen. Inzwischen nimmt `orte_neu.md` sie auf (Dinge D1 bis D9 und die Liste danach) und teilt sie einem Chat zu. Der Bauplan v2 führt sie jetzt auch (Abschnitt 2: Dinge D1 bis D9 und Kleinteile). Maßgeblich für Datei und Aufruf der Dinge ist `orte_neu.md`. Hier steht nur, wer was hält:

| Ding | Wer hält es | Szene |
|---|---|---|
| Brief mit Siegel (D6) | Marine-Bote, dann Ace | D02 |
| Brief schlicht (D6, schlichte Fassung) | Ace als Kind | C04 (Satz 38, an der Klippe) |
| Dunkle Frucht (D1) | Thatch | F02 |
| Kuchenstück und Teller (D2) | Teach | F01 |
| Suppenschale (D3) | Marco | E02 (Helfer `schale` wie oben; am Code prüfen, ob die Farbe wählbar ist, sonst ist die Schale rot wie die Sake-Schalen) |
| Seil mit Fischernetz (D4) | Marco | E01 |
| Große Trinkschale | Whitebeard | E01, E02 (Helfer `schale(T, p, r, fuell, w)` in `hilf_brueder_plus.js` mit großem Radius, am Code prüfen) |
| Bisento (langer Stab mit Klinge) | Whitebeard | H03 (in der Figur als Option `waffe` vorgesehen) |
| Sprech-Schnecke | Marine-Chef | H02 |
| Tuchbündel mit kleiner Faust | Garp | A03, B01 |
| Decke, Rucksack (D7) | Ace | E02, F03 |
| Bettdecke | Rouge | A03 (gehört zum Ort `geburtsinsel.js`, Ebene 72 vor der Figur; steht in `orte_neu.md`, N2) |
| Säbel in der Hand | Angreifer | D01 (bei `erstelleBandit` in der Pose `drohen` vorhanden) |
| Fass zum Tragen | Deck-Crew, darunter Thatch als Gast | F01 (`erstelleFass`, Katalog S9, am Code prüfen) |
| Whitebeards Sitz | – (gehört zum Ort) | E01–E04 |

Vorhanden und wiederverwendbar: Bierkrug (D10), Messer (D2), Zeitung (D9), Vivre Card (D7), Ruderboot (S7), Fass (S9). Die Teufelsfrucht (D3) ist die Grundlage für die dunkle Frucht; eine dunkle `variante` ist im Katalog nicht belegt. `orte_neu.md` plant sie als eigenes Ding `erstelleDunkleFrucht`. Ketten und Schellen für Jinbe in H01: Helfer `kette` und `schelle` in `hilf_brueder_plus.js`. Aces Hut als Ding (D8) hält niemand in der Hand: Er fällt in G03 zu Boden und liegt in I06 am Grab. In E03 trägt Ace ihn auf dem Kopf, in I01 bis I04 trägt er keinen Hut.

---

## 16. Was parallel gebaut werden kann

Jeder Chat schreibt nur neue, eigene Dateien. Niemand ändert eine vorhandene Datei. So gibt es keine Konflikte.

| Chat | Baut | Dateien (am Code prüfen) | Hängt ab von |
|---|---|---|---|
| **A** (stärkstes Modell) | Whitebeard und das gemeinsame Zeichen | `figur_whitebeard_plus.js`, `hilf_whitebeard_plus.js`, `blaetter/whitebeard_plus/` | nichts. Liefert das Zeichen zuerst (wenige Zeilen), damit C und der Ort-Chat es nutzen können |
| **B** | Blackbeard, beide Outfits | `figur_blackbeard_plus.js`, `blaetter/blackbeard_plus/` | nichts |
| **C** | Marco und Thatch | `figur_marco_plus.js`, `figur_thatch_plus.js`, je ein Probe-Ordner | Zeichen von A (bis dahin nach Abschnitt 3.2 selbst zeichnen und später tauschen) |
| **D** | Rouge und alle Schatten (Roger, Whitebeard-Wolke, Marine-Chef, Sabos Vater, Schattenwand F02, Ace von hinten für E03) | `figur_rouge_plus.js`, `schatten_plus.js` | Umriss Thatch und Teach mit B und C abgleichen (Tolle, Kopftuch), Umriss der Whitebeard-Wolke mit A. Himmelstöne, Bett und Schattenwand mit dem Ort-Chat |
| **E** | Baukasten: Marine-Bote, Spade-Crew, Angreifer mit Säbel, Deck-Crew, Piraten-Menge | Auswahl vorhandener Figuren, höchstens `figur_spadecrew_plus.js`, `figur_deckcrew_plus.js` und ein neues Aussehen für die Menge | für die Deck-Crew in E03, E04, F01 und F03: Marco und Thatch von C, Teach von B |

- A, B, C, D und E können gleichzeitig starten.
- **Vor dem Start einmal festlegen** (ein Chat, wenige Minuten): Film-Maßstab von Whitebeard und Blackbeard (Abschnitt 3.1) und die Hauttöne. Sonst passen die Figuren nebeneinander nicht.
- **Nicht parallel:** das Vergleichsbild Ace – Jinbe – Blackbeard – Whitebeard. Es braucht A und B und entsteht zum Schluss.
- **Rendern darf parallel laufen:** Jeder Chat kann alleine rendern (Alis Ansage vom 25.12.2026, `alis-zusatzregeln.md` Abschnitt 4).
- **Jede Figur einzeln an Ali**, auf „passt“ warten, dann in die Szenen. Höchstens drei Runden je Figur, dann abgeben und Offenes nennen.
- Die Szenen-Chats für Akt 1 können starten, sobald D mit Rouge, Roger und Sabos Vater fertig ist. Akt 2 braucht A, B (`bord`), C, E und von D die Whitebeard-Wolke, die Schattenwand F02 und Ace von hinten. Akt 3 braucht A, B (`mantel`), D (Marine-Chef, Rouge im Erinnerungsbild) und E (Piraten-Menge).

## 17. Was die Prüfung geändert hat

Unabhängige Prüfung am 25.12.2026. Der Wortlaut des Skripts ist unberührt.

1. **Fehlende Figuren ergänzt:** Angreifer mit Säbel in D01 (13.3), Whitebeards Deck-Crew und die Piraten-Menge als eigener Steckbrief (14), Ace als Schattenriss von hinten in E03 (12.3).
2. **Schon Vorhandenes eingetragen statt neu:** Schattenwand im Schuppen für B05 (`muellberg_schuppen.js`, `teil: 'schatten'`), Faden `klippe(b)`, Faden `hutHand` (nach Bauplan v2 nicht mehr gebraucht, siehe „Abgleich mit Bauplan v2“), die Bettdecke als eigene Ebene wie im Ort O35, die Pose `am_boden` als Vorbild für flaches Liegen, Helfer `schale`, `kette`, `schelle`, Fass und Ruderboot.
3. **Zahl berichtigt:** Whitebeard sitzt rund 1750–1850 px hoch, nicht 1350. Ace kniet rund 1100–1150 px hoch, nicht 950.
4. **Hauttöne:** Blackbeard und Thatch lagen fast auf Aces Hautton. Beide haben jetzt einen eigenen.
5. **Stoff-Farben:** helle Stoffe und blondes Haar hatten zu dunkle, graue Schatten aus der Schnellformel. Sechs Farbsätze sind neu gewählt (Whitebeards Hose, Blackbeards Schärpe, Marcos Haar und Schärpe, Rouges Haar und Bluse).
6. **Vorlage Blackbeard:** erste Wahl ist jetzt die Bauweise von Akainu, der Baukasten ist zweite Wahl.
7. **Arme und Liegen:** Whitebeards `hand_reichen` nennt jetzt die Hand auf Aces Seite (vorher „rechte Hand“, Widerspruch zu 4.11). Marcos `netz_ziehen` war „Hand über Hand mit einer Hand“. Sitzhaltungen sind nicht mehr spiegelgleich. Hand am Mund mit `zustand.arm = 'vor'`. Rouges Pose `bett` nennt jetzt die Anker und die Decke aus `orte_neu.md`.
8. **Gesichter ergänzt:** Whitebeard spricht Satz 59 mit `laecheln`, hört in Satz 71 `neutral` zu, schläft in E01 in der Pose `thronen`.
9. **Kanon:** Rogers Haar reicht bis in den Nacken. Sein Bart ist dünn und schmal, damit ihn niemand mit Whitebeards Halbmond verwechselt. Das Zeichen heißt nicht mehr „erfunden“. Sabos Vater ist jetzt als „im Wiki prüfen“ gekennzeichnet.
10. **Größe:** Jinbe steht in D03 direkt vor Whitebeards Auftritt. Der Vergleich und die Folge für SK stehen jetzt in 3.1. Die Kopfgröße 1 : 7,4 ist als Abweichung vom Handbuch gekennzeichnet.
11. **Katalog-Angaben berichtigt:** Posen der Marine-Soldaten vollständig, Dateiname der Shanks-Crew, Hafenpiraten auch in B05 und C03, dunkle `variante` der Teufelsfrucht ist nicht belegt.
12. **Abgleich mit `orte_neu.md`:** Sitz, Bett, Schattenwand F02, Segel, Wolkenschatten und die Liste der Dinge passen jetzt zu den Orten. Ein Widerspruch bleibt und steht in Abschnitt 18, Punkt 20.

## 18. Offene Punkte

**Ali entscheidet:**

1. **Whitebeards Größe im Film.** Vorschlag Film-Maßstab 0,40 (1,44-mal so hoch wie Ace, beide ganz im Bild). Dann ist er nur 10 % höher als Jinbe aus der Szene davor. Bis 0,46 geht es ohne Anschnitt, darüber nur angeschnitten. Entscheidung am Vergleichsbild mit Ace und Jinbe. Empfehlung (wie im Bauplan v2): mit 0,40 beginnen.
2. **Whitebeards Kopf:** klein wie in der Vorlage (1 : 7,4) oder größer nach Handbuch (Kopf 340). Entscheidung am Probebild (Bauplan v2: am Vergleichsbild mit Ace und Jinbe).
3. **Whitebeard ohne Schläuche und mit Waffe nur in H03.** So vorgeschlagen.
4. **Rouge im Erinnerungsbild:** Gesicht leicht sichtbar (geschlossene Augen, Sommersprossen wie Ace) oder ganz im Gegenlicht. Empfehlung (wie im Bauplan v2): leicht sichtbar, Augen zu.
5. **Spade-Crew:** vorhandene Piraten wiederverwenden (Weg A) oder eigene kleine Datei mit Aces Vize (Weg B). Bei Weg A kennt man die drei aus ruffyleben01 als Shanks' Leute. Empfehlung (wie im Bauplan v2): vorhandene Piraten, Weg A.
6. **Marco, Thatch und Teach als Gäste in der Deck-Crew:** Marco in E03, E04 und F03, Thatch in E04 und F01, Teach in E04. Das stellt Thatch und Teach früher vor. Der Bauplan v2 hat die Gäste schon eingetragen und fragt Ali danach. Empfehlung (wie im Bauplan v2): ja.
7. **Schattenwand F02** (Thatchs Tod) und **Schattenwand B05:** je ein Probebild. In B05 zeigt der vorhandene Ort laut Katalog eine ausholende Faust und den hängenden Jungen. Passt das Bild so in diesen Film? Empfehlung für B05 (wie im Bauplan v2): eigene, ruhigere Schatten.
8. **Angreifer in D01:** fremder Pirat (vorhandener Bergräuber mit Säbel) oder Marine-Soldat. Empfehlung (wie im Bauplan v2): fremder Pirat.

Dazu kommen aus dem Bauplan v2 (Abschnitt 7a) vier Fragen an Ali, die diese Figuren betreffen. Sie stehen hier ohne Nummer, damit die Punkte 9 bis 24 ihre Nummern behalten:

- **Satz 11** (Frage 1): Der Satz weicht von der Vorlage ab. Dort nennt Rouge das Kind Gol D. Ace, den Namen Portgas wählt Ace später selbst. So lassen oder ändern? Empfehlung: so lassen, der Faden „Name der Mutter“ braucht diesen Anfang. Die Bilder zu Satz 11 in A03 (Rouge im Bett, sinkende Hand, Blüte) bleiben bis zu Alis Antwort, wie sie sind. A03 wird erst danach angepasst.
- **A03, Bett** (Frage 6): Liegt Rouge in Satz 11 im Bett? Empfehlung: ja, so planen es Figur und Ort.
- **C02** (Frage 5): am Müllberg statt an Dadans Hütte, ohne Piraten als Helfer im Bild? Empfehlung: ja. Für Sabos Vater ändert das nur den Hintergrund (11.2).
- **Probebilder** (Frage 11): außer den Schattenwänden B05 und F02 auch Aces Tod (I03, I04) und Whitebeard auf dem Schiff (H03).

**Im Wiki nachlesen, bevor gebaut wird:**

9. Kleidung und Farben von Whitebeard (Mantelfutter, Augen, Brauen, Narben, Schläuche), Blackbeard (beide Outfits), Marco (Tattoo: Linien oder Fläche, Sandalen, Fußkettchen), Thatch, Rouge, Roger, dem Marine-Chef, Sabos Vater und Aces Vize. Dazu der Aufbau und die Farben von Whitebeards Zeichen.
10. Die Größen von Thatch (1,95 m) und Rouge (1,65 m) sind angenommen.

**Am Code prüfen, sobald das Paket da ist:**

11. Alle vorgeschlagenen Dateinamen und Aufrufe: `erstelleWhitebeard`, `erstelleBlackbeard`, `erstelleMarco`, `erstelleThatch`, `erstelleRouge`, `erstelleSchatten`, `erstelleSpadeCrew`, `erstelleDeckCrew`, `zeichenWhitebeard`. Keiner ist am Code gesehen.
12. Die Verrechnung von Szenen-Maßstab und Film-Maßstab. Ob `sitzen` mit dem großen Skelett arbeitet. Ob die Linien bei den Baukasten-Riesen mitwachsen.
13. Was `baueMensch` als Beschreibung annimmt (Tolle, Kochjacke, Narbe bei Thatch; lange Kopfform und Haarbüschel bei Marco).
14. Ob sich eine Figur einfarbig füllen lässt (für Schattenrisse) und wie `muellberg_schuppen.js` seine Schatten zeichnet. Ob es eine Funktion für das runde Erinnerungsbild gibt (Heft 03 zeigt eines in Bild 16).
15. Ob `klippe(b)` für C05 passt und ob sie die Besetzung wechseln kann (A02: ein Kind allein, B02: ein Erwachsener neben dem Kind). Der Bauplan v2 plant die Klippe als eigene Funktion in der Hilfsdatei des Films. Die Frage zu `hutHand` entfällt: E03 hat keine Hut-Übergabe mehr.
16. Ob Gewehr und Säbel der Marine-Soldaten abschaltbar sind (Bote) und welche `nr` von `erstelleBandit` den Säbel trägt.
17. Ob `erstelleMenge` über den dritten Wert `A` ein neues Aussehen annimmt. Ob `schale` eine andere Farbe und Größe kann. Ob `erstelleFass` tragbar ist.
18. Was `figur_ace_plus.js` schon kann. Der Film braucht bei Ace: nass mit Decke (E02), Rucksack (F03), liegen und aufsetzen (D04, E01, I04). Der Hut wird nicht aufgesetzt. Hut-Zustände nach Bauplan v2: C06 ohne Hut, D01 bis G03 mit Hut (in G01 hält Ace ihn fest, in G03 fällt er und bleibt liegen), H01 bis H04 `ketten`, I01 bis I04 `hut: false`. Der Katalog nennt nur `ketten`, `hut`, `zustand.flammen` und `zustand.halt`.
19. Jinbe sitzt in H01 in Ketten neben Ace. Der Katalog nennt bei Jinbe keine Ketten. Lösung vermutlich über die Helfer `kette` und `schelle`.

**Mit anderen Chats klären:**

20. **`orte_neu.md` rechnet noch mit dem alten Wert für den sitzenden Whitebeard.** Dort steht „rund 610 px sitzend“ bei Szenen-Maßstab 0,45 (aus 1350 × 0,45). Richtig sind rund 790–830 px. Der Ort-Chat muss seine Tabelle zu `sitzH` (Spalte „Whitebeard sitzend“), die Höhe der Lehne und die Bildausschnitte auf dem Deck nachziehen. Die Sitzfläche (rund 560, mindestens 900 breit) bleibt.
21. **Whitebeards Schiff von außen** steht jetzt im Bauplan v2 als Schiff S1 (H03, I01, fern in F04 und D04). Whitebeard steht in der Pose `stehen` am Bug von S1 (H03, mit Waffe). In F04 steht er an der Reling; der Bauplan v2 nimmt dafür die Ansicht `bordwand` des Decks (N4). Die Stehplätze und seine Größe zum Schiff mit dem Ort-Chat abgleichen.
22. **Bauplan nachziehen:** erledigt im Bauplan v2. Er nennt jetzt den Angreifer in D01, die Deck-Crew, die Piraten-Menge, Ace als Schattenriss und das Bett in A03. Offen ist nur noch Alis Antwort zum Bett (siehe oben bei „Ali entscheidet“; Empfehlung: ja). Sagt Ali Nein und Rouge bleibt in Satz 11 am Fenster stehen, entfallen die Pose `bett` und das Bett im Ort.
23. **Wer baut die Whitebeard-Wolke und Rogers Wolke in die Szene?** Laut `orte_neu.md` haben die Orte `corvo_berg.js` und `meer.js` sie nicht; die Szene setzt sie dazu. Der Schatten-Baustein muss also in der Himmel-Ebene der Szene liegen (am Code prüfen, welche Ebene).
24. Gelesen, aber nicht geändert: `orte_neu.md` (Stand 25.12., 11:23 Uhr), für den Abgleich von Sitz, Bett, Schattenwand, Segel und Dingen. Nicht gelesen: `stimme_bloecke.md`, `tonliste.md`, `upload_paket.md`.

---

## Abgleich mit Bauplan v2

Stand 25.12.2026. Abgeglichen mit `BAUPLAN.md` (Bauplan v2): Änderungsliste, Abschnitte 0 bis 4, Szenentabellen in Abschnitt 5, Fragen in Abschnitt 7a. Der Wortlaut der 133 Sätze ist unberührt. Die Nummern der Abschnitte und der Punkte in Abschnitt 18 sind gleich geblieben.

- **E03:** keine Hut-Übergabe, kein Faden `hutHand`. Ace trägt den Hut die ganze Szene, auch der Schattenriss vor dem Segel trägt ihn (0, 4.2, 12.3, 14.1, 14.3, 18).
- **Marco:** neue Pose `schulter_klopfen` für E03. Dazu Gast in E04 und F03, mit Gesichtern und Posen (1, 3.2, 6.7, 6.8, 6.11).
- **Thatch und Teach als Gäste:** Thatch sitzt in E04 am Feuer und trägt in F01 ein Fass. Teach sitzt in E04 lachend am Rand (1, 5.7, 5.8, 7.7, 7.8, 14.1, 15, 16).
- **Orte und Fäden:** C02 am Müllberg mit drei Haken, Bergräuber nur noch in B01 (11.2, 13.2, 13.3). Klippe als eigene Funktion des Films, `klippe(b)` nur für C05 (0, 12.3). B05 ohne Ruffy von hinten (12.2).
- **Neue Haken und Einstellungen nachgetragen:** Whitebeard (4.3, 4.7, 4.8), Blackbeard (5.7, 5.8), Marco (6.7), Thatch (7.8), Rouge (8.7, 8.8), Roger und Whitebeard-Wolke (10), Schattenrisse und Bilder über die Schulter (12.3), Marine-Bote und Spade-Crew (13.1, 13.2).
- **Berichtigt:** Der Übergang `zoomPunkt` (Teachs Auge) liegt am Wechsel von F01 nach F02 (5.7). Der Haken in F02 heißt „Teufelsfrucht“ (7.7).
- **Hinweise „fehlt im Bauplan“ angepasst:** Angreifer, Deck-Crew, Piraten-Menge, Ace als Schattenriss, Sprech-Schnecke, Schiff S1, Bett in A03 und Sabos Vater stehen jetzt im Bauplan v2 (1, 11, 13.3, 14, 15, 18).
- **Fragen an Ali:** bleiben offen, jetzt mit der Empfehlung des Bauplans v2. Vier Fragen aus Abschnitt 7a sind dazugekommen (18).
- **Ohne Änderung:** I04, I05, I06 und die Strohhut-Crew in G02. Diese Datei beschreibt dort nichts, es sind vorhandene Figuren. Aces Hut-Zustände stehen in Abschnitt 18, Punkt 18.
