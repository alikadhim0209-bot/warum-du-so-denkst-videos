# aceleben01 – Bauplan v1

Stand 25.12.2026 · zu `skript_v1.md` (133 Sätze, von Ali am 25.12. abgenommen) · Stil 3 „Tusche Plus“

Geschrieben ohne Zugriff auf den Code. Orte, Ansichten und Anker stammen aus dem Katalog (Heft 02). Vor dem Szenenbau am Code gegenprüfen.

## 0. Regeln für alle, die Szenen bauen

- Jede Handlung hängt an einem Wort: `wort(n, '…')`. Keine feste Sekunde im Code.
- Szenen lückenlos: `bis + 1` = `von` der nächsten Szene.
- Alle 2–3 s etwas Neues. Totalen höchstens 1,5 s. Hauptfigur 45–65 % der Bildhöhe. Mit dem Messmodus prüfen.
- Nur harte Schnitte beim Zoom. Zwischen Szenen immer ein Übergang, jedes Mal ein anderer.
- Untertitel `ut: 'auto'`, nie auf einem Gesicht.
- Nur wer spricht, bewegt den Mund. Blickkontakt, blinzeln, Zuhörer reagieren.
- Hintergrund lebt: mindestens 3 bewegte Dinge je Einstellung.
- **Arme natürlich, nicht überkreuzt. Liegende Figuren flach, Beine in Körperrichtung** (Alis Ansage, `alis-zusatzregeln.md`). Betroffen und groß zu prüfen: D04, E01, G03, I03, I04.
- **Kein verletztes Kind zeigen:** B05 nur über Schatten, Reaktion, Schnitt. C04: kein Körper im Wasser.
- **Tod ohne Wunde:** F02 (Thatch) nur Schatten. I03/I04 (Ace): Gegenlicht, Ruffys Gesicht, der Zettel verbrennt.
- Es gibt nur die Vorderansicht der Figuren. Rückenbilder nur als Schattenriss.

Kamera-Kürzel: **W** weit · **HT** Halbtotale · **GK** Ganzkörper · **ÜS** über die Schulter · **V** von hinten · **U** von unten · **O** von oben · **MF** Mitfahrt · **PI→X** harter Punch-in auf X · **HG:** bewegt sich im Hintergrund.

## 1. Orte

| Ort | Datei / Ansicht | Stand | Szenen |
|---|---|---|---|
| Stadt am Berg (Gasse am Abend) | neu: `orte/stadt_am_berg.js` | **neu** | A01, I07 |
| Klippe am Berg Corvo | `corvo_berg.js`, `teil: 'klippe'`, `zeit: 'abend'` | da | A02, B02, C05 |
| Insel der Geburt (Hütte am Meer, rote Blüten) | neu: `orte/geburtsinsel.js` | **neu** | A03, Erinnerungsbild in H02 |
| Dadans Hütte | `corvo_berg.js`, `teil: 'huette'` | da | B01, B04, C02 |
| Wald, Schlucht | `corvo_berg.js`, `teil: 'wald'`, `'schlucht'` | da | B01, B04 |
| Schatzbaum | `corvo_berg.js`, `teil: 'baumhaus'` | da | B03 |
| Schuppen am Müllberg | `muellberg_schuppen.js` (mit `bruch`) | da | B05 |
| Lichtung mit Stumpf | `corvo_berg.js`, `teil: 'lichtung'` | da | C01 |
| Müllberg außen, brennend | neu: Ansicht in `muellberg_schuppen.js` oder eigene Datei | **neu** | C03 |
| Offenes Meer | `meer.js` (`zeit`, `stadt`, `saeule`) | da | C04, C06, D01, D02, F04, G01 |
| Felsen im Meer | O14 | da | D03, D04 |
| Deck von Whitebeards Schiff | neu: `orte/whitebeard_deck.js` (Tag, Abend, Nacht) | **neu** | E01–E04, F01–F03 |
| Alabasta | `wueste.js` | da | G02 |
| Insel Banaro (Stadt in Trümmern, Nacht) | neu: `orte/banaro.js` | **neu** | G03 |
| Impel Down | `gefaengnis.js`, `teil: 'zelle'`, `stock: 'blau'` | da | H01 |
| Marineford | `marineford.js`, `teil: 'geruest'`, `'bucht'`, `'platz'`, `'ruinen'` | da | H02–H04, I01–I04 |
| Strahlen-Hintergrund | O48 | da | I05 |
| Grab | `treppe_grab.js`, `teil: 'grab'` | da | I06 |

## 2. Figuren, Dinge, Schiffe

| Was | Stand | Hinweis |
|---|---|---|
| Ace als Kind, Ace (20; `hut`, `ketten`) | da | Ace mit 17 = Ace ohne Hut, bis er ihn in D01 trägt |
| Sabo als Kind, Sabo erwachsen | da | |
| Ruffy am Berg Corvo, Ruffy mit 17 (auch ohne Hut), Ruffy mit 19 | da | |
| Garp, Dadan, Bergräuber, Hafenpiraten, Jinbe, Akainu, Marine-Soldaten + Menge | da | |
| Strohhut-Crew (Zoro, Nami und weitere) | da | nur G02, als Gruppe im Hintergrund |
| **Whitebeard** | **neu** | Riese (6,66 m). Film-Maßstab in den Dateikopf. Linien dicker bauen. |
| **Blackbeard (Teach)** | **neu** | zwei Fassungen als Option: an Bord (F01–F02), mit Mantel (G03) |
| **Marco** | **neu** | E01, E02 |
| **Thatch** | **neu, einfach** | nur F02, aus dem Baukasten `hilf_mensch_plus.js` |
| **Rouge (Aces Mutter)** | **neu, einfach** | nur im Gegenlicht (A03, Erinnerungsbild H02) |
| **Roger, Marine-Chef** | **neu, nur Schatten** | A02 als Wolkenschatten, H02 als Schatten mit Sprech-Schnecke |
| Sabos Vater | neu, Baukasten | nur C02, Hand und Rücken-Schatten |
| Sake mit drei Schalen, Feuerfrucht, Vivre Card, Schatzkiste, Eisenrohr, Handschellen mit Schlüssel, Zeitung mit Steckbrief, Flagge der Weltregierung, Messer | da | |
| **Dunkle Frucht** | **neu** | F02, Variante der Teufelsfrucht |
| Sabos Boot, Schiff des Weltadligen, Ruderboot | da | |
| **Aces Feuer-Boot** | **neu** | F04, G01 |

Jede neue Figur: erst Figurenblatt an Ali, auf „passt“ warten.

## 3. Wiedererkennungsbilder (Fäden)

| Bild | gesetzt | wieder |
|---|---|---|
| **Startbild:** Ace als Kind vor den Fremden, das Rohr über der Schulter | A01 | I07 (Loop, letztes Bild = erstes Bild) |
| **Klippe:** Kind von hinten am Klippenrand, Abendhimmel (`klippe(b)`) | A02 | B02, C05 |
| **Drei Schalen** stoßen an | C01 | I06 (am Grab) |
| **Hand-Aufsicht mit Zettel** (`handAufsicht`): heil → glimmt → Asche | G02 | I03 |
| **Rote Blüte** der Mutter | A03 | H02 |

## 4. Markenzeichen „ani.verse“ + „22“

Drei Stellen, jede anders gemacht, in die Welt eingearbeitet:

1. A01: in ein Fass in der Gasse eingebrannt (gut erkennbar).
2. B01: als Holzschild über Dadans Tür geschnitzt (klein).
3. E01: auf eine Kiste an Deck schabloniert (klein).

## 5. Szenen

### Teil 1 – Akt 1

| Szene | Sätze | Ort | Figuren | Handlung Wort → Bild | Kamera | Ein | UT | Geräusche |
|---|---|---|---|---|---|---|---|---|
| A01 | 1–5 | Stadt am Berg, Abend | Ace Kind, 3 Hafenpiraten | S1 „Fremden“ → Ace tritt vor drei Männer, Rohr über der Schulter (Startbild). S2 → Ace spricht, Blick hoch. S3 „lachen“ → Männer lachen, einer hebt den Krug. S4 „leben“ → Mann beugt sich herunter, Hohn. S5 „zu“ → Ace holt aus, Staubwolke, Männer fliegen. | GK alle · PI→Ace Gesicht · U Männer · PI→Mund des Mannes · HT Staubwolke. HG: Laterne schwingt, Wäsche, Katze | Loop aus I07 | auto | Gasse, Lachen, Krug, Schlag, Poltern |
| A02 | 6–9 | Klippe, Abend | Ace Kind | S6 „Sohn“ → Ace von hinten am Rand, Fäuste (Faden Klippe). S7 „Roger“ → am Himmel formt eine Wolke Rogers Schatten. S8 „stirbt“ → Schatten zerfällt. S9 „Marine“ → Marine-Schiffe am Horizont, Suchlichter. | V Ace · PI→Fäuste · W Himmel (kurz) · PI→Ace Gesicht · HT Schiffe. HG: Brandung, Möwen, Rauch | wirbel (Staubfarbe) | auto | Brandung, Wind, Möwen, fernes Horn |
| A03 | 10–12 | Insel der Geburt | Rouge (Gegenlicht), Garp | S10 „zwanzig“ → Rouge am Fenster, Hand auf dem Bauch, 20 Striche an der Wand. S11 „Namen“ → Garp hält ein Tuchbündel, Rouges Hand sinkt, rote Blüte fällt. S12 „Ace“ → kleine Faust aus dem Tuch. | HT Rouge · PI→Striche · GK Garp · PI→Blüte · PI→Faust. HG: Vorhang, Wellen, Blüten | vordergrund welle | unten | Wellen, Wind, Baby leise, Blüte fällt (Effektton) |
| B01 | 13–14 | Hütte, dann Wald | Garp, Dadan, Bergräuber, Ace Kind | S13 „versteckt“ → Garp trägt das Bündel den Pfad hoch, Dadan und Räuber erschrecken. S14 „wild“ → Ace (10) rennt durch den Wald, Krähen fliegen auf. | HT Garp · PI→Dadan Gesicht · MF Ace im Wald · PI→Ace. HG: Feuer, Wäscheleine, Affen, Laub | schub hoch | auto | Schritte, Feuer, Räuber rufen, Laub, Krähen |
| B02 | 15–17 | Klippe, Abend | Ace Kind, Garp | S15 „geboren“ → beide sitzen am Rand, Ace schaut zu Garp. S16 → Garp spricht, Hand auf Aces Kopf. S17 „nicht“ → Ace schaut aufs Meer. | ÜS Garp → Ace · PI→Ace Gesicht · HT Garp · V beide (Faden). HG: Brandung, Möwen, Sonne sinkt | iris (Sonne) | oben | Brandung, Wind, Stoff |
| B03 | 18–19 | Schatzbaum | Ace Kind, Sabo Kind | S18 „Sabo“ → Sabo grinst vom Ast. S19 „Baum“ → beide stecken Münzen ins Baumloch, Schatzkiste. | HT Sabo · GK beide · PI→Baumloch mit Münzen. HG: Krähen, Rauch vom Müllberg, Strickleiter schwingt | reissschwenk | auto | Münzen, Kiste, Krähen |
| B04 | 20–23 | Hütte, Wald, Schlucht | Garp, Ruffy Kind, Ace Kind | S20 „Strohhut“ → Garp setzt Ruffy ab. S21 „hinterher“ → Ruffy rennt Ace nach. S22 „spuckst“ → Ace spuckt, Ruffy wischt sich ab; Ace läuft über die Seilbrücke. S23 „Monate“ → Ruffy wieder hinter ihm, Laub wechselt die Farbe. | HT Garp+Ruffy · MF beide im Wald · PI→Ruffy Gesicht · W Brücke (kurz) · PI→Ruffy grinst. HG: Affen, Brücke schwankt, Wasserfall | vordergrund bambus | auto | Schritte, Spucken, Brücke knarrt, Wasserfall |
| B05 | 24–28 | Schuppen am Müllberg | Ruffy Kind, Ace Kind, Sabo Kind, Hafenpiraten (nur Schatten) | S24 „Piraten“ → große Schatten an der Bretterwand, Ruffy klein von hinten. S25 „Wort“ → Ruffys Mund fest zu, trotzig. S26 „raus“ → Wand bricht, Ace und Sabo mit Rohren; „fragst“ → draußen, Ace vor Ruffy. S27 → Ruffy spricht, Tränen. S28 „Bruder“ → Aces Gesicht wird weich, Hand auf Ruffys Hut. | HT Schatten · PI→Ruffy Gesicht · GK Wand bricht · HT Ace+Ruffy · PI→Ruffy · PI→Ace. HG: Öllampe pendelt, Lichtstrahlen, Staub | zoomPunkt (Ritze) | oben | Lampe quietscht, Holz bricht, Rohre, Schniefen |
| C01 | 29–31 | Lichtung mit Stumpf | Ace Kind, Sabo Kind, Ruffy Kind | S29 „Sake“ → Ace stellt Flasche und Schalen auf den Stumpf. S30 → Ace spricht und gießt ein. S31 „stoßt“ → drei Schalen klacken (Faden). | GK drei · PI→Flasche · HT Ace · PI→drei Schalen. HG: Lichtflecken, Libelle, Meer | schub links | unten | Flasche, Gießen, Schalen klacken |
| C02 | 32 | Hütte | Sabo Kind, Sabos Vater (Hand, Schatten), Ace Kind | „zurück“ → eine Hand im feinen Ärmel packt Sabos Arm, Sabo schaut zurück, Ace streckt die Hand aus. | HT Sabo · PI→Hand am Arm · PI→Ace. HG: Feuer, Räuber | klinge | auto | Schritte, Stoff, Ruf |
| C03 | 33–35 | Müllberg außen, Feuer | Ace Kind, Hafenpiraten, Dadan | S33 „brennt“ → Flammen, Ace bleibt stehen. S34 „schreist“ → Druckringe gehen von Ace aus, Piraten kippen um. S35 „war“ → Ace starrt auf seine Hände, Dadan packt ihn. | W Feuer (kurz) · HT Ace · PI→Ace schreit · GK Piraten kippen · PI→Hände. HG: Flammen, Funken, Rauch | vordergrund flamme | oben | Feuer, Schrei, Druckwelle (Effektton), Körper fallen |
| C04 | 36–38 | Offenes Meer, `stadt: true` | Sabo Kind, Ace Kind | S36 „Flagge“ → Sabos Boot mit Flagge. S37 „schießt“ → Schiff des Weltadligen, Kanonenblitz, Wassersäule (kein Körper). S38 „tot“ → Aces Gesicht, in der Hand ein Brief. | HT Boot · PI→Flagge · W Schiff (kurz) · HT Wassersäule · PI→Ace. HG: Wellen, Möwen, Rauch | vordergrund segel | auto | Wellen, Flagge, Kanone, Wasser, Papier |
| C05 | 39–42 | Klippe, Abend | Ruffy Kind, Ace Kind | S39 „weint“ → Ruffy weint, Hut im Gesicht. S40 „vor ihn“ → Ace stellt sich vor ihn. S41 → Ace spricht, Faust. S42 „das“ → Aces Gesicht fest. | HT Ruffy · GK beide · PI→Ace · V beide (Faden). HG: Brandung, Möwen, Wolken | blinzeln | oben | Weinen, Brandung, Wind |
| C06 | 43–44 | Offenes Meer, Tag | Ace (ohne Hut), Ruffy Kind, Dadan (klein am Ufer) | S43 „See“ → Ace im kleinen Boot, winkt nicht, grinst. S44 „Namen“ → Blick zum Horizont, am Himmel wieder Rogers Wolkenschatten. | GK Ace im Boot · PI→Ace · W Ufer (kurz) · HT Ace + Himmel. HG: Wellen, Segel, Möwen | schub rechts | auto | Segel, Wellen, Rufe vom Ufer |

### Teil 2 – Akt 2

| Szene | Sätze | Ort | Figuren | Handlung Wort → Bild | Kamera | Ein | UT | Geräusche |
|---|---|---|---|---|---|---|---|---|
| D01 | 45–48 | Offenes Meer, Tag | Ace, 2–3 Crew (Baukasten) | S45 „Bande“ → Ace am Bug, Flagge mit Pik. S46 „Frucht“ → beißt in die Feuerfrucht, Hand wird Flamme. S47 „Klingen“ → Säbel fährt durch Flammen-Schulter; „Faust“ → Feuersäule. S48 „Feuerfaust“ → Zeitung mit Steckbrief. | HT Ace · PI→Frucht · PI→Hand · GK Säbel · W Feuersäule (kurz) · PI→Zeitung. HG: Wellen, Flagge, Crew jubelt | vordergrund welle | auto | Biss, Feuer zündet, Säbel, Explosion, Papier |
| D02 | 49–52 | Offenes Meer, Tag | Ace, Marine-Bote | S49 „Platz“ → Bote hält einen Brief mit Siegel hin. S50 „ab“ → Brief verbrennt in Aces Hand. S51 „besiegen“ → Ace zeigt zum Horizont. S52 „Whitebeard“ → riesiger Schatten in den Wolken. | HT beide · PI→Brief brennt · PI→Ace · W Schatten (kurz). HG: Wellen, Möwen, Asche | vordergrund zeitung | auto | Papier, Flamme, Wind, tiefer Ton |
| D03 | 53–54 | Felsen im Meer | Ace, Jinbe | S53 „Jinbe“ → Jinbe steht breit im Weg. S54 „fünf Tage“ → Feuerfaust gegen Wasserfaust, Himmel wechselt Tag und Nacht; „keiner“ → beide sinken auf die Knie. | GK beide · PI→Jinbe · HT Schlag · PI→Ace · GK beide knien. HG: Brandung, Himmel wechselt, Dampf | wirbel (Wasserblau) | oben | Brandung, Feuer, Wasser, Schläge, Keuchen |
| D04 | 55–59 | Felsen im Meer | Ace, Whitebeard, Crew (Hintergrund) | S55 „selbst“ → Whitebeards Stiefel, dann er ganz. S56 „Schlag“ → Druckwelle, Ace liegt (flach, Beine in Körperrichtung). S57 „Wand“ → Ace stützt sich hoch, Feuerwand, Crew flieht. S58 „Hand“ → Whitebeard lacht, streckt die Hand hin. S59 → er spricht. | U Whitebeard · W Schlag (kurz) · HT Ace am Boden · GK Feuerwand · PI→Hand · PI→Whitebeard. HG: Feuer, Crew rennt, Wellen | schub runter | oben | Schritt schwer, Druckwelle, Feuer, Lachen |
| E01 | 60–64 | Whitebeards Deck, Tag und Nacht | Ace, Whitebeard, Marco, Crew | S60 „auf“ → Ace liegt an Deck, setzt sich auf (Hand stützt, dann Hüfte). S61 „fesselt“ → schaut auf seine freien Hände. S62 „Schlaf“ / „Essen“ / „Feuer“ → drei kurze Angriffe. S63 „hundert“ → Strichliste an der Wand. S64 „Bord“ → Ace fliegt über die Reling, Platsch; Marco zieht ihn im Netz heraus. | HT Ace · PI→Hände · GK Angriff 1 · GK Angriff 2 · GK Angriff 3 · PI→Strichliste · W Platsch (kurz) · HT Netz. HG: Segel, Crew lacht, Möwen | blinzeln | auto | Holz, Messer, Schnarchen, Feuer, Platsch, Netz |
| E02 | 65–66 | Whitebeards Deck, Abend | Ace (nass, Decke), Marco | S65 „Marco“ → Marco reicht eine Schale Suppe. S66 → Marco spricht, Ace hört zu, schaut zu Whitebeard. | HT beide · PI→Suppe · PI→Marco · ÜS Ace → Whitebeard hinten. HG: Laterne, Crew am Feuer, Wellen | vordergrund segel | oben | Wellen, Feuer, Schale, Stimmen fern |
| E03 | 67–69 | Whitebeards Deck, Tag | Ace, Whitebeard, Crew | S67 „kniest“ → Ace kniet vor Whitebeards Sitz. S68 „Zeichen“ → Whitebeards Zeichen groß auf dem Segel hinter Ace, Ace davor als Schattenriss von hinten. S69 „Kommandant“ → Crew jubelt, Ace bekommt den Hut aufgesetzt. | GK beide · PI→Ace · W Segel + Schattenriss (kurz) · HT Jubel · PI→Ace grinst. HG: Segel, Flagge, Crew | iris | unten | Knie auf Holz, Segel schlägt, Jubel |
| E04 | 70–75 | Whitebeards Deck, Nacht | Ace, Whitebeard | S70 „Geheimnis“ → Ace allein, Blick unten. S71 „Roger“ → sagt es Whitebeard. S72 „lacht“ → Whitebeard lacht. S73 → er spricht. S74 „egal“ → Ace: Schreck, dann Lächeln mit Tränen. S75 „Familie“ → Crew am Feuer, Ace mittendrin. | HT Ace · GK beide · PI→Whitebeard · PI→Ace · HT Crew am Feuer. HG: Sterne, Laterne, Feuer, Wellen | vordergrund wolke | oben | Wellen, Lachen tief, Feuer, Krüge |
| F01 | 76–77 | Whitebeards Deck, Tag | Ace, Teach, Crew | S76 „Teach“ → Teach hinter Ace, isst Kuchen. S77 „lacht“ → lacht breit; „oben“ → winkt ab. | HT Ace vorn, Teach hinten · PI→Teach · GK beide. HG: Crew trägt Fässer, Segel, Möwen | reissschwenk | auto | Lachen, Kauen, Fässer rollen |
| F02 | 78–80 | Whitebeards Deck, Tag, dann Nacht | Thatch, Teach | S78 „Frucht“ → Thatch hält die dunkle Frucht hoch. S79 „gewartet“ → Teachs Augen im Schatten. S80 „Nacht“ → nur Schatten an der Wand, die Frucht rollt über die Planken, ein Ruderboot verschwindet. | HT Thatch · PI→Frucht · PI→Teachs Augen · HT Schattenwand · PI→Frucht rollt · W Boot (kurz). HG: Laterne pendelt, Nebel, Wellen | zoomPunkt (Teachs Auge) | oben | Laterne, dumpfer Schlag (leise), Frucht rollt, Ruder |
| F03 | 81–85 | Whitebeards Deck, Morgen | Ace, Whitebeard | S81 „Schuld“ → Ace packt den Rucksack, Blick hart. S82 „fest“ → Whitebeards Hand auf seiner Schulter. S83 → Whitebeard spricht. S84 „nicht“ → Ace schiebt die Hand weg. S85 → Ace spricht, Wut. | HT Ace · PI→Hand auf Schulter · PI→Whitebeard · GK beide · PI→Ace. HG: Crew still, Flagge auf halbmast, Wellen | klinge | unten | Rucksack, Schritte, Wind |
| F04 | 86–88 | Offenes Meer, Abend | Ace, Whitebeard (klein an der Reling) | S86 „Boot“ → Ace springt ins Feuer-Boot, Flamme treibt es an. S87 „allein“ → Whitebeard schaut ihm nach. S88 „zerstört“ → Boot klein, vorn Sturmwolken. | GK Sprung · MF Boot · PI→Ace · HT Whitebeard · W Boot + Sturm. HG: Wellen, Gischt, Blitze fern | schub links | auto | Flamme faucht, Gischt, Donner fern |

### Teil 3 – Akt 3

| Szene | Sätze | Ort | Figuren | Handlung Wort → Bild | Kamera | Ein | UT | Geräusche |
|---|---|---|---|---|---|---|---|---|
| G01 | 89 | Offenes Meer, Sturm | Ace | „jagst“ → Feuer-Boot rast durch hohe Wellen, Ace hält den Hut fest. | MF Boot · PI→Ace. HG: Wellen, Regen, Blitz | vordergrund blasen | auto | Sturm, Flamme, Donner |
| G02 | 90–95 | Alabasta | Ace, Ruffy 17, Crew (Gruppe hinten) | S90 „Bruder“ → beide grinsen, Faust an Faust. S91 „Crew“ → Crew hinter Ruffy. S92 „verbeugst“ → Ace verbeugt sich. S93 „Zettel“ → Zettel in Ruffys Hand (Faden Hand-Aufsicht, heil). S94 → Ace spricht. S95 „Zettel“ → Zettel nah. | GK beide · PI→Fäuste · HT Crew · GK Verbeugung · PI→Hand-Aufsicht · PI→Ace · PI→Zettel. HG: Sand weht, Karawane, Palast-Fahnen | wirbel (Sand) | oben | Wind, Sand, Stoff, Papier |
| G03 | 96–101 | Insel Banaro, Nacht | Ace, Blackbeard | S96 „Teach“ → Blackbeard sitzt auf Trümmern. S97 „Finsternis“ → schwarzer Rauch um seine Hand. S98 „anschließt“ → streckt die Hand aus. S99 „Nein“ → Ace schüttelt den Kopf, Fäuste brennen. S100 „Sonne“ → Feuerkugel über Ace; „Finsternis“ → schwarze Wand. S101 „verlierst“ → der Hut liegt am Boden, dunkler Rand zieht zu (Vignette bis 80 %, Mitte bleibt sichtbar). | HT Blackbeard · PI→Hand · GK beide · PI→Ace · W Sonne gegen Finsternis (kurz) · PI→Hut am Boden. HG: Trümmer, Rauch, Glut | vordergrund rauch | oben | Wind, tiefes Dröhnen, Feuer, Stille am Schluss |
| H01 | 102–106 | Impel Down, Zelle | Ace (Ketten), Jinbe, Garp | S102 „Marine“ → Ketten schließen sich. S103 „angekettet“ → Ace kniet in Ketten. S104 „Jinbe“ → Jinbe daneben. S105 „Garp“ → Garp vor dem Gitter. S106 → Ace spricht. | PI→Ketten · GK Ace · HT Ace+Jinbe · ÜS Garp → Ace · PI→Ace. HG: Fackeln, Tropfen, Ketten schwingen | zoomBild (Gitterfenster) | oben | Ketten, Tropfen, Fackel, Schritte |
| H02 | 107–109 | Marineford, Gerüst | Ace (Ketten), Marine-Chef (Schatten), Marine-Menge | S107 „Gerüst“ → Ace oben, kniend. S108 „verrät“ → Schatten mit Sprech-Schnecke, Menge unten raunt. S109 „Mutter“ → rundes Erinnerungsbild: Rouge mit roter Blüte. | U Gerüst · HT Ace · PI→Schnecke · W Menge (kurz) · PI→Ace + Erinnerungsbild. HG: Flaggen, Soldaten, Wolken | schub hoch | unten | Wind, Menge raunt, Lautsprecher (Effektton) |
| H03 | 110–113 | Marineford, Bucht | Whitebeard, Ruffy 17, Ace | S110 „taucht“ → Whitebeards Schiff schießt aus dem Wasser. S111 „Himmel“ → Kriegsschiff fällt, Ruffy vorn. S112 „verschwinden“ → Ace schreit. S113 → Ruffy spricht. | W Auftauchen (kurz) · HT Whitebeard · O Schiff fällt · PI→Ace · PI→Ruffy. HG: Eisschollen, Fontäne, Soldaten | vordergrund nebel | auto | Wasser bricht auf, Jubel, Pfeifen im Fall, Aufschlag |
| H04 | 114–116 | Marineford, Platz und Gerüst | Ace, Marine-Menge, Piraten (Menge) | S114 „kämpfen“ → Menge kämpft, Soldaten fallen um. S115 „weinst“ → Tränen bei Ace. S116 „leben“ → Ace hebt den Kopf. | MF Menge · PI→Ace · PI→Augen. HG: Rauch, Asche, Flaggen | reissschwenk | unten | Schlacht fern, Rufe, Ketten |
| I01 | 117–119 | Marineford, Gerüst und Platz | Ruffy 17, Ace | S117 „Ketten“ → Schlüssel dreht, Ketten fallen. S118 „Seite“ → beide rennen, Feuerfaust und Gummi-Arm. S119 „Schiffe“ → Schiffe in der Bucht. | PI→Schlüssel · GK beide · MF Rennen · PI→beide grinsen · W Bucht (kurz). HG: Soldaten weichen, Rauch, Asche | klinge | auto | Schlüssel, Ketten fallen, Schritte, Feuer |
| I02 | 120–122 | Marineford, Ruinen | Akainu, Ace, Ruffy 17 | S120 „Akainu“ → Akainu hinten, Glut an der Faust. S121 → er spricht. S122 „stehen“ → Aces Füße stoppen, er dreht den Kopf. | HT Akainu · PI→Akainu · PI→Aces Füße · PI→Ace. HG: Glut-Risse, Asche, Rauch | vordergrund flamme | oben | Glut zischt, Schritte stoppen, Wind |
| I03 | 123–127 | Marineford, Ruinen | Ruffy 17, Ace, Akainu (Rand) | S123 „Knie“ → Ruffy kniet, Hand nach dem Zettel (Hand-Aufsicht, glimmt). S124 „aus“ → Glutlicht fällt auf Ruffy. S125 „dazwischen“ → Ace steht vor Ruffy, Arme breit, oranges Gegenlicht. S126 „Versprechen“ → Aces Gesicht ruhig. S127 „Arme“ → Ace sinkt in Ruffys Arme (Umarmung, groß prüfen); „Asche“ → Zettel zerfällt. | HT Ruffy · PI→Hand-Aufsicht · PI→Ruffy Gesicht · GK Ace davor · PI→Ace · HT Umarmung · PI→Asche. HG: Asche, Glut, Rauch | zoomPunkt (Zettel) | oben | Glut, dumpfer Schlag (leise), Stille, Papier knistert |
| I04 | 128–130 | Marineford, Ruinen | Ace, Ruffy 17 | S128 „Antwort“ → Gesicht an Gesicht. S129 → Ace spricht, Lächeln mit Tränen. S130 „Lächeln“ → Augen zu, er sinkt zur Seite (liegt flach, Beine in Körperrichtung); der Hut liegt daneben. | PI→beide Gesichter · PI→Ace · HT beide · PI→Hut. HG: Asche fällt, Glocke pendelt, Rauch | blinzeln | unten | Atem, Glocke fern, Wind |
| I05 | 131 | Strahlen-Hintergrund | Sabo erwachsen | „Feuerfrucht“ → Sabo beißt hinein; „lebt“ → Flamme in seiner Faust. | HT Sabo · PI→Faust. HG: Strahlen, Funken | wirbel (Orange) | unten | Biss, Feuer zündet |
| I06 | 132 | Grab | Ruffy 19, Sabo erwachsen | „liebt“ → Grab mit Hut und Dolch, davor drei Schalen (Faden). Rundes Erinnerungsbild: drei Kinder am Stumpf. | GK beide am Grab · PI→drei Schalen · HT Grab + Erinnerungsbild. HG: Blüten, Gras, Flagge | vordergrund wolke | unten | Wind, Flagge, Schalen leise |
| I07 | 133 | Stadt am Berg, Abend | Ace Kind, 3 Hafenpiraten | „Frage“ → Startbild wie A01: Ace vor den Fremden, Rohr über der Schulter. Nachlauf, dann Loop. | wie A01, erstes Bild | zoomBild (Schale) | auto | Gasse wie A01 |

## 6. Musik je Akt

- Akt 1: neugierig und warm, wird ab C03 ernst.
- Akt 2: Abenteuer, breit; ab F02 dunkel.
- Akt 3: spannend und schwer; ab I03 still, ein einzelnes Instrument; I07 zurück zum Anfangsmotiv.

## 7. Offene Punkte

1. **Rückenansicht fehlt.** Aces Rückentattoo (Satz 68) zeigt der Plan als Zeichen auf dem Segel mit Ace als Schattenriss davor.
2. **Marine-Chef und Roger** nur als Schatten. Eine eigene Figur wäre mehr Arbeit.
3. **Thatchs Tod (Satz 80)** und **Aces Tod** bewusst ohne Detail. Beide Stellen brauchen Alis Blick auf ein Probebild.
4. **Fünf neue Figuren (Whitebeard, Blackbeard, Marco, Thatch, Rouge), drei Schatten-Figuren und fünf neue Orte:** Das ist der größte Teil der Arbeit.
5. **Stimmen:** Rollenstimmen für Whitebeard, Marco, Akainu und Ace fehlen noch (Liste `stimmen.md` liegt im Paket).
