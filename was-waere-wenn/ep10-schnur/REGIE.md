# Folge 10: Regieplan

Verbindlich für alle vier Teile (A, B, C, D). Das Skript ist fest. Wo dieser Plan und `plan.md` sich widersprechen, gilt `plan.md`; Zahlen, Paare und Hinweise dort sind Fakten.
Engine: Version 2 (`ENGINE.md`), alle Shots in `ep10-schnur/shots3d/NN_kapitel.js`, immer mit `V2=1`.

**Zeiten sind vorläufig.** `timeline.json` stammt von Platzhalterstimmen. Mit den echten Stimmen verschiebt sich jede Zeile um etwa 5 bis 15 Prozent. Deshalb: Jede Einstellung, Geste, Pointe und jedes Geräusch hängt an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.at('Wort')`), **nie an einer Sekunde der Folge und nie an einer Bildnummer**. „Halten 0,5 s“ heißt: bis zum nächsten Anker stehen lassen, die Zahl ist die ungefähre Länge der Pause im Skript. Kamerafahrten bekommen rund 25 Prozent Reserve (Standard `k.weg([0, min(.8, .3·k.d), 'lin'])`, nie bis 1).

Inhalt: 1 Verteilung · 2 Regelbild und Durchläufer · 3 Kulissen und Fahrten · 4 Einstellungsplan · 5 Hinweise und Fallen · 6 Befehle

---

## 1. Verteilung

Alle Sekunden sind Platzhalterwerte und dienen nur dem Verteilen.

| Teil | Kapitel | Sekunden (vorläufig) | Kern |
|---|---|---|---|
| **A** | 01 hook, 02 regel, 03 faden, 04 hallenbad, 05 runden, 06 oskar | rund 270 | Regel lernen, Tempo, Marktplatz |
| **B** | 07 zug, 08 hochzeit, 09 rosi, 10 treppe, 11 steg, 12 dampfer, 13 verlass | rund 243 (dafür die meisten Orte) | Vorbilder für das Ende, größter Unsinn |
| **C** | 14 maentel, 15 kueche, 16 ehrenwort, 17 pferd, 18 knoten, 19 zurueck, 20 nebenan | rund 267 | es wird leise, dann der Weg nach Hause |
| **D** | 21 schlitz, 22 loslassen, 23 elf, 24 epilog | rund 279 | Tür, Knopf, Rathaustreppe |

| Kapitel | s | | Kapitel | s | | Kapitel | s |
|---|---|---|---|---|---|---|---|
| 01 hook | 56,6 | | 09 rosi | 34,0 | | 17 pferd | 53,1 |
| 02 regel | 45,9 | | 10 treppe | 35,8 | | 18 knoten | 30,6 |
| 03 faden | 55,3 | | 11 steg | 26,2 | | 19 zurueck | 39,5 |
| 04 hallenbad | 44,0 | | 12 dampfer | 40,1 | | 20 nebenan | 49,7 |
| 05 runden | 28,8 | | 13 verlass | 32,8 | | 21 schlitz | 77,7 |
| 06 oskar | 39,5 | | 14 maentel | 49,2 | | 22 loslassen | 74,1 |
| 07 zug | 33,8 | | 15 kueche | 25,7 | | 23 elf | 68,3 |
| 08 hochzeit | 40,1 | | 16 ehrenwort | 18,8 | | 24 epilog | 58,9 |

**Übergaben** (letztes Bild / erstes Bild):
- A → B: Garten, vorn DU mit **einer** neuen Schnur, hinten der Vater mit neun. Harter Schnitt auf die klappernde Anzeigetafel. DU trägt `du12`, links zwei orange Schnüre (Runden, Pferd), rechts der Faden.
- B → C: Abend auf dem Marktplatz, Jule guckt der müden roten Schnur nach. Harter Schnitt ins helle Treppenhaus. DU hat jetzt links Runden, Pferd, Wäscheleine, Mama „um sechs“, rechts den Faden.
- C → D: DU hängt waagerecht an der Klinke (`TU.s_links`), Gegenschnitt Rutsche. Kapitel 21 beginnt mit derselben Haltung in `TU.a_aussen`. Klinke, Hände, Schweif, Schnüre kommen aus `H.klinke(k)`, das baut Teil C und Teil D ruft es nur auf.
- Bilder, die wiederkehren, baut **einer**, alle anderen rufen auf: Knopf, Handgelenkbild, Gelenk nah (Requisitenbauer) · DU in der Luft `H.haengt` (A) · Pferd zu zweit `H.pferd` (C) · Rutsche waagerecht `H.rutsche` (C) · Schnitt mit Armen im Schlitz `H.arme` (D).

Geteilte Dateien, die **vor** den vier Teilen fertig sein müssen: `cast.js`, `shots3d/_h.js` (Kürzel, Schnurhelfer), `shots3d/_e10.js` (alle Requisiten `e10_…`), Kulissen aus Abschnitt 3. Wer später ergänzt, ergänzt am Ende der Datei und ändert keine bestehende Zeichnung.

---

## 2. Regelbild und Durchläufer (verbindlich)

### 2.1 Die Schnur (`H.schnur`)
Der wichtigste Baustein. **Immer von Handgelenk zu Handgelenk**, Ende A = Knoten (hat versprochen), Ende B = Schlaufe (wartet).
`H.schnur(k, von, nach, { farbe, dick, zug, ueber, vorn, t0, ab })`
- `von` / `nach`: Figurenrückgabe mit Seite (`[du, 'R']`), Weltpunkt `[x, y, z]` oder Bildrand (`'links'`, `'rechts'`). Ansatz ist das **Handgelenk**, 5 cm hinter der Hand, nie die Fingerspitze.
- `dick`: 0 Nähgarn · 1 Paketschnur · 2 Gartenschlauch · 3 Baumstamm, Zwischenwerte und Verläufe erlaubt (`[[0, 1], ['Gartenschlauch', 2]]`).

| Stufe | Durchmesser in der Welt | mindestens auf dem Bild | Zeichnung |
|---|---|---|---|
| Nähgarn | 4 mm | 3 px | einfache Linie, **#a9a7b0**, keine Kontur, halb so hell wie die Umgebung, wackelt leicht |
| Paketschnur | 14 mm | 8 px | Farbe, dunkle Kontur 3 px, schräge Drallstriche |
| Gartenschlauch | 38 mm | 18 px | Farbe, Kontur 5 px, Glanzstrich oben, Schatten auf dem Boden |
| Baumstamm | 320 mm | – | gedrehtes Seil, drei Stränge, Moos, liegt **auf dem Boden**, wird nie hochgehoben (nur Hallenbad; in 12 Brandts Schnur bei 2,4, „wie dein Arm“) |

- `zug` 0 hängt als Kettenlinie durch (bei .5 m Abstand 12 cm, bei 3 m 40 cm) und liegt auf dem Boden auf · .5 leicht gespannt · 1 schnurgerade und zittert (2 px, 14-mal je Sekunde).
- `ueber: [[x, y, z], …]` Zwischenpunkte für Ecken, Türschlitze, Treppen, Bürgersteig. An Ecken rund (12 cm), im Schlitz waagerecht durch die Bürste.
- Verdeckung: Schnüre werden je Abschnitt in die Tiefensortierung gestellt (Abschnitt hinter einer Figur wird vor ihr gezeichnet). `vorn: true` legt sie ganz nach vorn (nur am eigenen Arm).
- Zu Hause hängen nur kurze Stücke. Eine Schnur ist nie im Bild, ohne dass mindestens ein Ende stimmt.
- Fremde Schnüre auf der Straße (`H.liegend`) sind Nähgarn oder Paketschnur, höchstens vier je Bild, liegen ordentlich am Rand.

### 2.2 Farben
| Farbe | Wert | Schatten | heißt |
|---|---|---|---|
| Rot | **#e8453c** | #a82a2a | da sein |
| Gelb | **#ffc62e** | #c98a12 | bringen |
| Blau | **#3f8fe0** | #2560a4 | melden, zuhören |
| Orange | **#ff8a2b** | #c25a10 | mitmachen |
| Knallgrün | **#35d948** | #159a35 | immer. Als Nähgarn grau **#a9a7b0**, ab Dicke .5 läuft das Grün hinein |

Der Erzähler erklärt sie nie, also auch keine Legende. Knallgrün gibt es sonst **nirgends** im Bild: keine grünen Schilder, Luftballons, Kleider in diesem Ton. Das Hallenbad-Seil ist beige **#cdb78f** mit altem Gelb im Drall. Gold (#e9b949, hauchdünn) gehört nur dem alten Paar in 08.

### 2.3 Wo hängt was an DU
- **Rechtes Handgelenk: der Faden, in jeder Szene, ohne Ausnahme.** Guckt DU zu uns, ist das **links im Bild**. Nähgarn, darin eine Fluse (von `H.faden`, `H.du` und `H.handgelenk` selbst gemalt, `enden: ['fluse', …]`; 9 Punkte groß, unscharf): **Vor 18 darf nirgends ein Knoten zu erkennen sein.** Der Faden hängt ein kurzes Stück und verliert sich dann, oder er führt zu Mama und verschwindet im Gewirr ihrer losen Fäden.
- Nur das Brot (01, 03) sitzt auch rechts, in 01 außerdem Brandts Rot.
- **Linkes Handgelenk: alle anderen**, nebeneinander, Reihenfolge vom Handrücken zum Ellbogen wie in 2.4. Sie stehen immer in derselben Reihenfolge.
- **Mama:** links rotes Nadelkissen **#d8432f** am Band; darunter verdeckt die Schlaufe. Ein Faden hängt mehr herunter als nötig, sonst kein Hinweis. Rechts der gestickte Ärmel. Fünf lose graue Fäden an Schulter, Rücken, Schürze (`x.faeden`). Ohne Nadelkissen nur in 21 bis 23, dann ist die Schlaufe frei.
- Rosi: Schlaufe links. Bürgermeister: Knoten rechts. Jule, Brandt, Becker, Oskar: Schlaufe rechts.

### 2.4 Buchhaltung: Schnüre an DU (höchstens fünf)
`H.buch(kapitel, zeile)` gibt die Liste zurück; Teile rufen nur `H.duSchnuere(k, du)` auf und überschreiben Dicke und Zug.

| Kap. | Schnüre am Anfang (Dicke) | Änderung mit Anker | am Ende |
|---|---|---|---|
| 01 | rechts Faden (0), Brandt rot (2); links Oskar rot (2), Jule rot (2) | Z6 Faden kurz 1, bei „zu“ wieder 0 · Z9 Zupp: Brot gelb, rechts (1) · Z11 Jules rot 2,3 | fünf |
| 02 | fünf, wie Ende 01 | Z1 Bus hält: dreimal Rot saust ein | Faden, Brot |
| 03 | Faden, Brot (1) | Z13 Zupp: Anhören blau, links (1) · **Z15 Flutsch: Blau** · **Z17 Flutsch: Gelb** | nur Faden |
| 04 | Faden | keine | Faden |
| 05 | Faden | Z1 „zehn“: Runden orange (1) | Runden, Faden |
| 06 | Runden, Faden | Z6 Zupp: Pferd orange (1) | Runden, Pferd, Faden |
| 07, 08, 09 | Runden, Pferd, Faden | keine | gleich |
| 10 | Runden, Pferd, Faden | nach Z8 Zupp ohne Wort: Wäscheleine gelb (1) | + Leine |
| 11 | heute wie Ende 10; Rückblick **nur Faden** | Rückblick: jedes Wiedersehen Faden kurz 1, sofort 0 | wie 10 |
| 12 | Runden, Pferd, Leine, Faden | Z6 Runden 1 → 2,4, bleibt so bis das Schiff am Ufer liegt, dann 1 | gleich |
| 13 | Runden, Pferd, Leine, Faden | Z9 Zupp, müde: „um sechs“ rot (1) | fünf |
| 14 | Runden, Pferd, Leine, „um sechs“, Faden = fünf | nach Z4 Zupp ohne Wort: Jule „vorne“ orange. **Das wären sechs**: Darum zeigt dieses Bild nur den linken Arm, dort fünf, der Faden hängt am rechten außerhalb · Z6 Rot 1 → 2 · **Z8 Flutsch: Rot** (Dicke 2, mit Gegenschnitt Mama) | Runden, Pferd, Leine, Jule, Faden |
| 15 | fünf wie Ende 14 | **kein Zupp**. Die vier liegen unter dem Tisch, das Handgelenkbild zeigt sie nicht | gleich |
| 16, 17 | Runden, Pferd, Leine, Jule, Faden | keine. Reihenfolge der Auflösung im Kopf: „die anderen vier“ | gleich |
| 18 | wie 17, Dicke 1 | Z4 Faden 0 → 1 → 2 und grün; Z6/7 der Knoten | Faden jetzt grün (2) |
| 19 | fünf, Grün (2) | **nach Z3 Flutsch ohne Wort: Runden** · Z9 Pferd, Jule, Leine 1 → 2 | Pferd, Jule, Leine, Grün |
| 20, 21 | Pferd, Jule, Leine (2, zug 1), Grün (2) | 21 keine | gleich |
| 22 | wie 20 | Z8 Grün 2 → 1 → 0, wieder grau · Z19 Zupp: **zweites Grün**, Knoten bei Mama, Schlaufe an DUs **linkem** Gelenk (0) | Pferd, Jule, Leine, zwei Graue = fünf |
| 23 | wie Ende 22, drei davon beim Landen locker | Z8 Jule · Z10 Pferd | Leine, zwei Graue |
| 24 | Leine, zwei Graue | Z1 Leine · Z14 Zupp: Zimmer orange (1) | Zimmer, zwei Graue |

Brandts Runden orange und der Rest: Nach 19 nie wieder zeigen. Brautpaar, Rosi und Rohrbach laufen nach eigenem Plan (Rohrbach: sieben gelbe, drei links, vier rechts).

### 2.5 Knopfbild (`e10_knopf`), das private Zeichen
Bildfüllend, neunmal in der Folge, **immer derselbe Ausschnitt**: Kragen mittig, oben ragt das gehobene Kinn herein (Unterkante y 250), Knopf bei (960, 560), Knopfloch rechts daneben, Finger kommen von rechts unten.
Uniform **#c2334d**, Paspel #8f1f38, Knopf Gold **#f0b93a** mit vier Löchern, Durchmesser 120 Punkte. Hintergrund weiche Farbe des Ortes (`ort`: markt #cfe4f2, treppe #f3dfc2, steg #dfe6ee, garderobe #e6c9a4, rathaus #f6e6c4).
Optionen: `wer` ('mama', 'braeutigam' grauer Anzug mit weißem Kragen, 'mamaj'), `finger` ('du', 'mama', 'klein', 'keine'), `zu` 0..1, `sitz` ('recht', 'schief'), `zittern`, `handy`, `faden`, `schnur`.
Beim ersten Mal (01) muss man ohne Text verstehen: **deine Finger, ihr Knopf.** Darum Ärmel Petrol bei DU, Kirschrot bei Mama. Ton immer `plopp` .35, sonst nichts.
Reihe: 01 in der Luft · 08 Mama beim Bräutigam · 10 · 11 dreimal, sonntags nicht · 14 mit Handy · 17 ausgelassen (Uniform am Haken, nur der offene Knopf) · 21/22 durch die Tür, **falsches Loch** · 23 schief · 24 hinsehen, richtiges Loch.

### 2.6 Handgelenkbild (`e10_handgelenke`), das leere Bild
Kommt dreimal **pixelgleich** wieder (04, 15, 23): Blick von oben auf die eigenen Unterarme, Handflächen unten, warmes Licht von links, Kamera steht, kein `cam`, kein Wackeln, `vig` .3.
- `n: 300`: vorn zwei große Gelenke, dahinter Reihen über Reihen, nach hinten kleiner, verschiedene Haut- und Ärmelfarben, feste Zufallszahl 10.
- `n: 2`: genau die zwei vorderen Plätze (links Petrol = DU, rechts Kirschrot = Mama), dahinter Dunkel und Tischplatte.
- `n: 1`: nur der linke Platz; für den Zuschauer (04, Ärmel neutral **#d9c7ae**) und für DU (07, 13, 16) mit Schnüren.
- `zupp: { platz, farbe, t0 }` lässt an einem Gelenk eine Schlaufe erscheinen (nur 23).
In 04 und 15 bleibt es leer. Kein Ton außer dem, was dasteht. In 15 **keine** Musik.

### 2.7 Zupp und Flutsch
- **`H.zupp(k, t, o)`**: Schnur schnellt in 5 Bildern vom Knoten zur Schlaufe, wippt dreimal aus (.5 s), am Gelenk springt der Knoten 12 Punkte auf. Ton: `boing` .22 + `click` .3 gleichzeitig. `hoch: 1..7` je einen Ganzton höher.
- **`H.flutsch(k, t, o)`**: Schnur saust in 8 Bildern **zu dem, der sie hatte** ein, wie ein Staubsaugerkabel, das Ende schlägt einmal. Ton: `zip` .4 + `pop` .25.
- Beide werden auf **das gesprochene Wort** gelegt. Ohne Wort nur an diesen Stellen: 07 (nach „anruft“), 10 und 14 (Pause nach „Versprochen!“), 19 (nach „Zählt!“), 24 (siebenmal nach „nicht“). In 02 beim Bus und in 05 leise.
- **Kein Zupp** in 04, 15, 16. Bitte auch keinen kleinen Vorboten.
- Eigene Töne gibt es dafür nicht; die Mischung aus vorhandenen reicht. Nicht je Teil neu mischen.

### 2.8 Bildfüllende Bilder (`BILD …`, Helfer `H.bild`)
Im Plan steht `BILD Name`. Requisite dazu:

| Name | Requisite | Hinweise |
|---|---|---|
| Handgelenk | `e10_gelenk` | ein Gelenk nah, Optionen `wer`, `seite`, `ende` ('knoten', 'schlaufe', 'fluse', 'leer'), `schnuere`, `schwenk` 0..1 zum anderen Ende, `finger` |
| Handgelenke | `e10_handgelenke` | 2.6 |
| Knopf | `e10_knopf` | 2.5 |
| Schlitz | `e10_schlitz` | Messingrahmen **#d9a441**, schwarze Bürste, `blick` 'aussen' (Holz drumherum) oder 'innen' (man sieht hindurch), `schnur` |
| Schlitznah | `e10_schlitznah` | Tür als Kante, links Petrol-Arme, rechts Kragen, Mamas Hände; `arme` 0..2, `griff` 0..1, `zu` 0..1, `los` 0..1 |
| Uhr, Turmuhr, Steguhr | `e10_uhr` | `h`, `m`, `rahmen` ('bahnhof', 'turm', 'steg', 'kueche') |
| Karte | `e10_karte` | `art` 'hundert' (zwei Punkte) oder 'bus' (vierzehn Punkte) |
| Schublade, Stickerei, Nähkorb, Handy, Einladung, Ladenschild, Kordel, Finger, Kalender, Schuh, Auspuff, Anzeige, Denkblase | `e10_schublade`, `e10_stickerei`, `e10_naehkorb`, `e10_handy`, `e10_einladung`, `e10_ladenschild`, `e10_kordel`, `e10_finger`, `e10_kalender`, `e10_schuh`, `e10_auspuff`, `e10_anzeige`, `e10_denkblase` | je ein Bild, wenige Optionen |
| Busfenster, Abteil, Zugschnitt, Zugheck, Reling | `e10_bus`, `e10_abteil`, `e10_zugschnitt`, `e10_zugheck`, `e10_reling` | Rahmen 2D, Figuren davor als `k.actor` |
| Foto Krippe, Klassenfoto, Rückblende | `e10_foto` | `was` 'krippe', 'klasse', 'leine'; weißer Rand, leicht vergilbt |
| Steg leer | `e10_knopf` mit `leer: true` | gleicher Ausschnitt, nur Nebel |

Rückblenden erkennt man am Papierrand (`e10_foto`) oder an der warmen, blassen Tönung `#ffe9c9`; nie an Wellen oder Unschärfe.

### 2.9 Uhrzeit
Immer an einer Uhr im Bild, nie als Schrift: 01 7:59, bei „acht“ 8:00 · 12 9:00, dann 9:02 · 14 sechs, zehn nach sechs, sieben, acht · 17 7:00, im Kindergarten 7:20 · 18 10:10 · 19 10:38 · 20 10:46 · 22 10:52 · 23 10:54, dann 11:00.
Die Wanduhr im vorhandenen Kindergarten steht fest auf zehn nach zehn: `e10_uhr` darüberlegen oder den Ausschnitt so wählen, dass sie nicht zu sehen ist.

### 2.10 Einblendungen (`k.text`, `Lilita`, weiß #fffdf4 mit Strich #2a2140, höchstens zwei Wörter, höchstens 1,2 s)
Nur diese: 02 „100 m“ · 05 „4000 m“ · 07 „100 m“ · 19 „3900 m“, dann „4000 m“. Sonst keine Schrift, **nie gesprochene Sätze als Text**, keine Pfeile. Auf Gegenständen steht so wenig wie möglich: Anzeige „voraussichtlich“, Einladung nur Bilder, Ladenschild durchgestrichene Rolle, Stickerei nur Schlingen (den Wortlaut hört man erst in 23).

### 2.11 Licht, Tageszeit, Kleidung
Jahreszeit Mai, helles Grün mit Blaustich (nie Knallgrün). `tint` multipliziert nur.

| Kap. | Tag, Zeit | Ansicht / `tint` | DU | MAMA | JULE | Andere |
|---|---|---|---|---|---|---|
| 01 | Mo 7:59 | MA a | `du12`, Laken und Socken an den Ärmeln | `mama10`, Knopf offen, dann zu | `jule12` im Bus | Becker, Brandt, Oskar |
| 02 | Mo tagsüber | SR a, KG a | `du12` | | | Rohrbach, Straßenleute |
| 03 | Mo abends | KU `#ffe3c2`; Rückblick `du7` | `du12` | `mama10` mit Schürze | | |
| 04 | Di mittags | MA a | `du12` | | `jule12` | Bürgermeister, Rosi, Menge |
| 05 | Di 14 Uhr | SP a | `du12` | | `jule12` | Brandt, Klasse |
| 06 | Di 15 Uhr | KG a | `du12` | | | Becker, Oskar, Vater, neun Kinder |
| 07 | Di 16 Uhr | BH a | `du12`, Eis | | `jule12`, Eis | Mann, Frau, Schaffner |
| 08 | Di 17 Uhr | MA a, GA a | `du12` | `mama10` | | Brautpaar, Onkel, altes Paar |
| 09 | Di 17:30 | MA a `#ffeccf` | `du12` | | | Rosi, Bürgermeister |
| 10 | Mi 7 Uhr | TH a `#fff0d8`; SR a | `du12`, Ranzen | `mama10`, sieben Jacken überm Arm | | Rohrbach, Becker |
| 11 | früher, morgens | SE b | `du8` | `mamau` (gleiche Uniform, längerer Pony) | `jule8` | Kinder |
| 12 | Mi 9 Uhr | SE a | `du12`, Rucksack | | `jule12` | Brandt, 26 Mitschüler |
| 13 | Mi abends | MA b | `du12`, nasse Schuhe | `mama10`, Ärmel hoch | `jule12` | Bürgermeister, Menge |
| 14 | Do 7; 18 bis 19; 20 Uhr | TH a `#fff0d8`; KI `#ffdcae`; GA b | `du12`; `du12k` (Pferd vorn) | `mama10`, Ärmel hoch | `jule12h` | |
| 15 | Fr abends | KN a | `du12` | `mama10`, Ärmel hoch, dann runter | | |
| 16 | Fr nachts | TU c | `du12p` Schlafanzug | nur Schatten | | |
| 17 | Sa 7 bis 10 Uhr | TU a `#fff0d8`; SR a; KG b | `du12s` Hoodie, Pferdehosen, Schweif | nur Schatten | `jule12k` Pferdekopf | Oskar, Becker, acht Verkäufer, Brandt auf Rad |
| 18 | Sa 10:10 | BH a | `du12s` | | | |
| 19 | Sa 10:20 bis 10:40 | BH a, SR a, KG b | `du12s` | | `jule12k` | Brandt, Friseur, Bäcker, Becker, Oskar |
| 20, 21, 22 | Sa 10:46 bis 10:53 | TH a, TU a/b/d, KG b | `du12s` | `mama10s`: Uniform, **kein Nadelkissen**, Knopf offen, Ärmel hoch | `jule12k` | Rückblende 21: `mamaj`, `du4` |
| 23 | Sa 10:54 bis 11 Uhr | KG b, SR a, MA c | `du12s` | `mama10s`, Knopf schief, Ärmel runter | `jule12k` | alle |
| 24 | Sa, So, Mo, Di | SR a, MA a, TH a | `du12` | `mama10` mit Nadelkissen | | Rosi, Bürgermeister, Rohrbach, sieben Kunden |

### 2.12 Weitere Durchläufer
- **Schweif:** vier Meter, glatte Kordel **#e9e2d2** mit Quaste, `H.schweif` als hängende Kurve, läuft immer nach und klemmt in jeder Ladentür. DU dreht sich nie danach um, jeder andere schon.
- **Handy:** Anruferbilder statt Namen: Wäscheklammer = Becker, Nadelkissen = Mama, Ohr mit Ohrring = Jule.
- **Lolli:** Oskar spricht nie. Kopf und Lolli bewegen sich immer zusammen.
- **Rohrbach** streichelt jeden Boden, auf dem er steht (auch in 02, klein).
- **Nie zu Ende gesprochen:** „Das brauchst du ni...“ in 10 und 22: gleiche Handbewegung (Finger vor den Mund), gleicher Bildausschnitt halbnah.
- **„Kannst du ein bisschen höher?“** Becker in 01, DU in 22: gleiche Kopfneigung nach links, gleiches höfliches Gesicht.
- **Hinweg läuft im Bild nach links, Heimweg nach rechts.** 17 nach links, 19 und 20 nach rechts, der Flug in 22 nach links hinunter, 23 wieder nach rechts.
- **Hintergrundwitze** höchstens einer je Bild: Blumenmann mit vierzehn Knoten (02), Meise im Seil (04), Schirm des alten Paars (08).

---

## 3. Kulissen und Fahrten

Schreibweise im Plan: `KÜRZEL.fahrt`. Im Code: Set `<datei>_<ansicht>`, Fahrt `<datei>_<fahrt>`; Beispiel `MA.t_mitte` = `S(1, 'e10_markt_a', { fahrt: 'e10_markt_t_mitte' }, k => …)`. Bei den neuen Kulissen sagt der Anfang des Fahrtnamens die Ansicht:

| Kürzel | Datei | Anfang → Ansicht |
|---|---|---|
| MA | `e10_markt` | `t_` a (Tag) · `a_` b (Mittwochabend) · `f_` c (Samstag, Fest) |
| SR | `e10_strasse` | `t_` a |
| KG | `e10_kita` | `t_` a (Dienstag) · `s_` b (Samstag, Luftballons) |
| SE | `e10_see` | `h_` a (heute) · `r_` b (früher, Morgennebel) |
| TH | `e10_treppe` | `t_` a |
| TU | `e10_tuer` | `a_` a (Tag, Tür ganz, zu) · `s_` b (Schnitt durch die Tür) · `n_` c (Nacht) · `o_` d (Tür offen) |
| GA | `e10_garderobe` | `t_` a (Tag) · `a_` b (dunkel, eine Lampe) |
| BH | `e10_bahnhof` | `t_` a |
| KU | `kueche` | alle a |
| KN | `e7_kueche` | alle a |
| KI | `kindergarten` (`sto…`) und `e4b_kindergarten` (`k1`) | alle a |
| SP | `sportplatz` | alle a |

Koordinaten in Metern (x rechts, y nach hinten, z hoch), „pos → ziel, Linse“. „steht“ = eine Stütze, im Shot `k.weg(.5)`.
**Alle Standorte der neuen Kulissen sind geplant, noch nicht mit Figuren geprüft.** Der Kulissenbauer prüft jeden mit Testfiguren (DU 1,50 m, Mama 1,68 m) und schreibt Abweichungen in den Kopf der Fahrten-Datei; **die Kopfzeilen dort gelten vor dieser Tabelle.** Fahrtnamen bleiben, wie sie hier stehen.

### 3.1 Vorhandene Kulissen, unverändert nehmen

| Kürzel | Set | Fahrten (echte Namen) | Standorte | wer |
|---|---|---|---|---|
| **KU** | `kueche` a | `e2k1` beide am Tisch · `e2k2` über DU auf Mama · `e2k3` über Mama auf DU · `e2k5` DU nah · `e2k7` ganze Küche · `e2k8` Tischplatte · `n2` Küchenzeile von der Gegenseite | DU sitzt (1.05, .6), blick 0; MAMA sitzt (2.85, .7), blick 180, oder steht an der Spüle (.12, 1.35), blick 100 | A |
| **KN** | `e7_kueche` a (Nacht) | `tot` Lichtinsel · `du` DU nah · `tisch` Platte von oben, steht · `ueber` über DU auf Mama | DU (1.05, .6), MAMA (2.85, .7), Tassen (1.75, .62) und (2.2, .66), z .748; Wasserkocher auf der Zeile, in `tot` links hinten | C |
| **SP** | `sportplatz` a | `e2p1` Totale · `e2p2` halbnah · `hoo2` seitliche Totale · `hoo8` hoch und weit · `hoo9` neben Herrn Brandt | Brandt (1.25, 1.8); in `hoo8` Kreis um (0, 2), Halbmesser 2,2; Hütchen und Bälle stehen schon da | A |
| **KI** | `kindergarten` a | `sto4` DU halbnah · `sto7` ganze Figuren vor dem Regenbogen | Pferd: `H.pferd(k, [.1, 1.1], 180, …)` passt in `sto7` und `k1` ganz ins Bild; DU allein (−.35, .3), blick −60 | C |
| | `e4b_kindergarten` a | `k1` Totale schräg, Fenster links | gleich | C |

### 3.2 Neue Kulissen (Vorsatz `e10_`)

**MA `e10_markt` (Gruppe 2), a = Tag, b = Mittwochabend, c = Samstag.** Umbau von `e7_markt` / `obernicken` ohne Pult, Bühne, Kegelbahn. Rathaus im Westen (Front x −13.2, Mitte y −1.6) samt Säulen 75 cm angehoben: Podest x −13.2..−11.0, z .75, davor sechs Stufen bis x −9.2, über die ganze Säulenbreite, Tür sichtbar und zu öffnen (fest ins Bild gerechnet: zu in `t_*`, offen in `t_ratauf` und allen `a_*`/`f_*`, dahinter ein beleuchteter Flur; „geht auf“ = Schnitt von `t_rat` auf `t_ratauf`). Säulen bei x −12.25, y −4.1, −3.35, .15, .9. Brunnen (0, −2.6), Rand z .55, breit genug zum Stehen. Glockenturm (0, 8), Zifferblatt leer (Zeiger als `e10_uhr`). **Rosis Kiosk** bei (6.4, 3.2), Front nach −y, gelb-weiße Markise, Klappe, Regal, kein Text; davor 4 m freier Platz für das Seil (Requisite). b: Laternen und Lichterketten an, Himmel violett. c: Wimpel (rot, gelb, blau, weiß, **kein Grün**), Blumen am Podest, hellster Himmel der Folge.

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_mitte` | DU halbtotal in der Luft, Turm schräg dahinter | (−2.8, −2.5, 1.3) → (−3.6, 1.6, 1.15), 27, bis (−3.3, −2.4, 1.3) |
| `t_nahr` (steht) | Hand und Gesicht, Schnüre nach rechts | (−3.9, −.7, 1.4) → (−3.1, 1.6, 1.35), 31 |
| `t_nahl` | Hand links im Bild, Platz für Mama | (−2.9, −1.0, 1.35) → (−4.2, 1.6, 1.25), 30, 25 cm heran |
| `t_boden` (steht) | Schuhe und 20 cm Luft | (−2.6, −.6, .42) → (−3.6, 1.6, .5), 30 |
| `t_hoch` | winziges DU, Schnüre in drei Richtungen | (3.6, −9.6, 6.0) → (−3.6, 1.6, .8), 26, bis (2.6, −9.9, 6.0) |
| `t_flug` | seitlich neben allem, was fliegt, nach rechts (Kamera 2,3 m hoch, damit der Brunnenfisch nicht verdeckt) | (−2, −5.6, 2.3) → (−.8, 1.6, 1.35) bis (6, −5.6, 2.3) → (7.2, 1.6, 1.35), 27, neun Stützen |
| `t_rat` | Rathaustür und Stufen | (−6.0, −6.4, 1.5) → (−11.6, −1.6, 1.7), 27, 40 cm heran |
| `t_ratauf` | wie `t_rat`, Tür offen | wie `t_rat` |
| `t_treppe` | Redner halbnah auf dem Podest, von unten schräg | (−7.6, −4.2, 1.5) → (−11.3, −1.8, 1.75), 31 |
| `t_volk` | über den Redner auf den Platz | (−12.65, −3.05, 2.6) → (−4, −.3, .95), 26, bis y −2.85 |
| `t_reihe` | zwei bis drei Personen in der Menge, halbnah | (−3.4, −3.6, 1.4) → (−4.6, −.4, 1.2), 30 |
| `t_kiosk` | Kiosk, Seil, Platz bis zum Rathaus | (1.6, −4.4, 1.7) → (5.4, 2.0, 1.0), 26, bis (1.0, −4.2, 1.7) |
| `t_rosi` | Rosi auf dem Seil, halbnah, freier Platz rechts neben ihr | (3.4, −1.2, 1.35) → (5.1, 1.8, 1.05), 30 |
| `t_rosig` (steht) | Gegenschuss auf DU, Platz und Rathaus dahinter | (6.5, 1.3, 1.6) → (3.7, .75, 1.2), 30 |
| `a_rat` | über die Köpfe zur Rathaustür | (−3.4, −4.0, 2.2) → (−11.8, −1.6, 1.9), 27, 60 cm heran |
| `a_treppe` | Redner, wie `t_treppe` | (−7.6, −4.2, 1.5) → (−11.3, −1.8, 1.75), 31 |
| `a_brunnen` | DU auf dem Rand, Menge und Lichter hinten | (2.7, −5.9, 1.1) → (−.3, −2.8, 1.5), 28 |
| `a_volk` | jubelnde Köpfe in der Tiefe | (−8.6, −3.6, 2.2) → (−1.5, −1.4, 1.1), 27, langsamer Schwenk |
| `a_jule` | Jule am Brunnen, DU darüber angeschnitten | (−3.6, −4.6, 1.4) → (−1.5, −2.9, 1.3), 31 |
| `a_mama` | Mama an der Tür, halbnah | (−8.8, −3.4, 1.9) → (−12.0, −1.2, 1.95), 32 |
| `f_tot` | Platz, Treppe, Pferd kommt an | (−1.6, −8.2, 3.2) → (−9.4, −1.4, 1.1), 26 |
| `f_mama` | Mama und Bürgermeister, halbnah, steht fast | (−8.4, −3.6, 2.0) → (−11.4, −1.8, 2.05), 33, 20 cm heran |
| `f_ueber` | über Mamas Schulter, ganzer Platz | (−12.9, −2.8, 2.75) → (−5, .2, .9), 26 |
| `f_volk` | Brautpaar in der Menge | (−6.0, −3.9, 1.6) → (−4.2, −.2, 1.3), 30 |
| `f_pferd` | Pferd der Länge nach vor der Treppe | (−7.6, −5.0, 1.3) → (−7.4, −1.2, .95), 29, 50 cm nach rechts |
| `f_linie` | von oben über alle Köpfe hinunter zum Hinterteil | (−11, −8.6, 5.8) → (−6, 0, 1), dann (−8.2, −6.0, 3.0) → (−6.2, −.8, 1.0), dann (−6.4, −3.8, 1.3) → (−6.4, −1.2, .95), 27, drei Stützen |

Standorte: DU hängt (−3.6, 1.6, z .2), blick −90, Brandts Schnur nach (−13, 5.5, 1), Oskars und Jules nach (14, 1.6, 1) · MAMA daneben (−4.65, 1.35), blick 0 · BECKER (−2.5, 1.2) · Redner (−11.3, −1.8, .75), blick −10 · Mama an der Tür (−12.4, −1.0, .75) · DU auf dem Brunnen (−.6, −3.6, .55), blick −120 · JULE (−1.7, −3.3) · DU und JULE in der Menge (−4.1, −.5) und (−5.1, −.5) · ROSI sitzt (4.8, 1.8, Sitz z .5), Bürgermeister (5.8, 1.8) · Pferd vorn (−8.2, −1.2), hinten (−6.6, −1.2), blick 180 · Becker (−5.6, −1.4) · Menge x −8..−1, y −4..4 (Startzahl 10, vorn die Gasse y −2.4..−.6 frei; in `f_linie` auch der Umkreis von 1,5 m um (−6.4, −3.8), dort endet die Kamera). Braucht: A, B, D.

**SR `e10_strasse` (Gruppe 2), Tag, a.** Neu aus Bausteinen von `e7_strasse` und `baeckerei`: links acht verschiedene Läden (je 3,6 m, Türmitten x = −25.2 + 3.6·i, i 0..7; Front y 3), rechts Ecke mit Seitengasse (x 2.4..5), dann euer Mehrfamilienhaus (x 5..14, drei Stockwerke, Haustür bei x 8.6 steht 24 Grad nach innen offen, freie Kante links bei (8.16, 3.58)), daneben Wäscheplatz (x 14.5..20) mit zwei Pfosten bei (15.4, 1.6) und (18.8, 1.6), **ohne Leine**. Gehweg y .2..3, Straße y −4.2..0. Von rechts gezählt: Laden 1 (x 0) Haushaltswaren, 2 Friseur, 3 Bäcker, 4 Blumen, 5 Schuhe, 6 Bücher, 7 Spielzeug, 8 Angelbedarf (x −25.2). Jede Tür mit Messingschlitz samt Bürste auf 95 cm Höhe; in `t_tuer1`..`t_tuer8` bleibt die Öffnung im 3D-Bild leer und dunkel, die Tür ist dort die Requisite `e10_ladentuer` (auf/zu, klemmt); in allen anderen Fahrten sind die Ladentüren zu und fest im Bild. Schilder nur Bildzeichen.

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_lang` | seitlich an allen Läden entlang nach rechts (rückwärts abgespielt: Hinweg) | (−24, −3.8, 1.4) → (−22.6, 1.4, 1.0) bis (−2, −3.8, 1.4) → (−.6, 1.4, 1.0), 27, zehn Stützen (weniger reißt Löcher; `Z` beschneidet das Bild von selbst um 5 Prozent, eigenes `cam` hier nie unter 1.05 und nie tiefer als y 521) |
| `t_nah` | dasselbe, eine Person nah, kürzer | (−13, −1.3, 1.35) → (−12.2, 1.5, 1.2) bis (−8, −1.3, 1.35) → (−7.2, 1.5, 1.2), 31, sechs Stützen |
| `t_quer` | zwei Personen halbnah auf dem Gehweg | (−4.6, −2.0, 1.4) → (−3.0, 1.6, 1.1), 29, 30 cm |
| `t_ecke` | Hausecke, Gasse, Schnur biegt ab | (−1.4, −2.8, 1.5) → (3.2, 2.6, .9), 27 |
| `t_haus` | euer Haus mit Haustür, Gehweg davor | (4.4, −3.6, 1.5) → (8.4, 2.6, 1.2), 26, 40 cm |
| `t_hof` | Wäscheplatz ganz | (13.4, −3.2, 1.5) → (17.0, 1.8, 1.1), 27 |
| `t_hofn` (steht) | zwei Personen am Pfosten, halbnah | (14.8, −1.4, 1.4) → (16.4, 1.3, 1.15), 31 |
| `t_tuer1` … `t_tuer8` (stehen) | je Laden **dieselbe** Einstellung schräg von rechts | (x+1.9, −.6, 1.3) → (x−.1, 2.6, 1.0), 29, x = Türmitte des Ladens |

Standorte: in `t_tuer…` DU (x−.35, 1.7), Verkäufer in der Tür (x+.25, 3.2); auf dem Gehweg y 1.4; Rad y −.4; BECKER (17.1, 1.2), DU (15.9, 1.1); Rohrbach rutscht von (7.0, 1.4) nach (9.6, 1.4). Bauaufwand sparen: Laden 4 bis 8 dürfen sich nur in Farbe, Auslage und Markise unterscheiden. Braucht: A, B, C, D.

**KG `e10_kita` (Gruppe 2), a = Dienstag, b = Samstag.** Umbau von `garten`: ohne dicken Baum vorn, Schuppen, Büsche in der Mitte. Fassade y 4.2, sonnengelb mit bunten Fensterläden, Tür mit Schlitz x −1.6, Fenster (1.2, z 1.1..2.1) mit Platz für `e10_uhr`. **Rutsche** rot, Bahnmitte x 2.2, Fuß (2.2, −.25), Leiter hinten (2.4, 2.1..2.6), Podest z 1.3, kräftige Pfosten (1.9, 1.9) und (2.9, 1.9), der rechte ist nach rechts frei, man kann sich waagerecht daran festhalten. **Sandkasten** rund (−.4, −.8), Halbmesser 1,1, Sand z .12, Förmchen. Niedriger Holzzaun hinten und seitlich, Törchen links (−5.4, 1) und rechts (5.4, 1), beide offen. b: Luftballons am Zaun und an der Rutsche (rot, gelb, blau, orange), langer Tisch (−3.2, 2.6) mit neun Bechern.

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tot` / `s_tot` | Garten ganz, vorn eine Person | (−3.6, −6.4, 1.6) → (.6, 1.2, .85), 26, 40 cm |
| `t_oskar` / `s_oskar` | Kinderhöhe, Oskar und DU | (−3.2, −2.6, .95) → (−1.7, .6, .8), 29 |
| `t_becker` / `s_becker` | zwei Erwachsenengrößen halbnah | (.6, −2.6, 1.35) → (−1.4, .9, 1.1), 29 |
| `t_rutsche` / `s_rutsche` | Rutsche seitlich, Platz links für waagerechte Leute | (.2, −3.4, 1.25) → (2.5, 1.4, 1.05), 27 |
| `s_weg` | über den Garten zum rechten Törchen (rückwärts: zum linken Bildrand) | (1.4, −3.8, 1.5) → (4.8, 1.0, .9), 27, 50 cm |
| `s_sand` | Sandkasten tief | (−2.2, −3.4, .7) → (−.3, −.7, .55), 29 |

Standorte: DU (−1.2, .6), OSKAR (−2.1, .5), BECKER (−.1, 1.0), JULE (.9, .9), Vater (1.7, .6), Bollerwagen (−2.9, .3); an der Rutsche waagerecht: Hände am Pfosten (2.9, 1.9), z 1.5 Oskar, 1.05 Jule, .6 Becker, Füße zeigen **nach rechts** (dorthin zieht es). Braucht: A, C, D.

**SE `e10_see` (Gruppe 2), a = heute, b = früher.** Umbau von `seetag` ohne Angler, Hocker, Parkbänke, Verleih. Steg bei x 6.9 (y −1.6..7.5, Breite 1,5), Anlegepfosten, Uhr als Mast bei (5.2, −.6), Zifferblatt leer, Mitte (5.14, −.76, 2.62), Halbmesser .33, zur Wiese gedreht. Wiese y −14..0 mit Blumen, links Weide mit Zaun x < −12. Felsen und Dampfer als Requisiten. b: tiefe Sonne, Nebelschicht, drei bunte Zelte bei (−1.5, −4.5), (.6, −5.4), (2.4, −4.2), Haltestellenschild bei (10, −5).

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `h_steg` | Steg ganz, Wasser dahinter | (5.3, −5.8, 1.7) → (6.75, 3.5, .8), 27, 40 cm; der Uhrenmast steht links neben den Leuten |
| `h_du` | DU halbnah am Stegende, schräg | (4.6, 3.0, 1.35) → (6.8, 5.6, 1.1), 30 |
| `h_ruecken` (steht) | hinter DU, Wasser, Schnur | (7.7, 2.9, 1.65) → (6.6, 14, .9), 29 |
| `h_see` | nur Wasser | (6.9, 6.5, 1.3) → (4, 30, 1.6), 34 |
| `h_fels` | Wasser flach, Platz für Felsen vorn rechts | (−4, 1.5, .9) → (6, 26, 1.4), 32, 60 cm |
| `h_wiese` | Totale: Wiese vorn, See dahinter, sehr langsam nach links | (3, −17, 3.4) → (3, 6, .6) bis (−6, −17, 3.4) → (−6, 6, .6), 27, drei Stützen |
| `h_ufer` (steht) | Uferkante, Platz für den Bug | (−9.6, −5.6, 1.5) → (−6.4, .4, 1.0), 28 |
| `r_lager` | Zelte, zwei Kinder halbnah | (−1.3, −10.6, 1.35) → (.5, −4.8, .85), 28, 30 cm heran; Kinder bei (−.75, −7.6) und (.15, −7.6) |
| `r_steg` | Steg ganz, Nebel, Gegenlicht | (5.5, −5.4, 1.4) → (6.75, 4.5, .9), 28; Mast links |
| `r_nah` | zwei Personen am Stegende | (4.7, 3.4, 1.1) → (6.9, 5.6, 1.0), 30 |

Standorte: DU (6.9, 5.8), MAMA (6.9, 4.8) blick 90, `du8` (6.9, 5.9) blick −90 (`H.PL.SE`, für `h_du` und `r_nah`); in `h_steg` und `r_steg` guckt die Kamera den Steg entlang, dort versetzen: MAMA (7.2, 4.8), DU oder `du8` (6.5, 5.9); in `h_wiese` DU y −4, läuft x 5 → −9, der Dampfer immer 7 m hinter ihm bei y 9, z −.3. Braucht: B, D (ein Bild).

**TH `e10_treppe` (Gruppe 1), a.** Umbau von `treppe`: Mehrfamilienhaus statt Jacken und Bilder, links Haustür in der **linken Stirnwand** (x −4.1, y .3), Holz petrolblau mit Fenster, steht handbreit offen, zum Klappen gibt es die Fahrten `t_hausoffen` und `t_hauszu`; unten bunter **Fliesenboden** (x −4.1..−.8) mit Muster, sechs Briefkästen an der Rückwand. Treppe steigt nach rechts, Podest x 2.15..4.4, z 1.8. **Eure Wohnungstür in der rechten Stirnwand** (x 4.4, Schlitzmitte y .6, z 2.75, grün-blau **#3f6f8f**, Messingschlitz mit Bürste auf 95 cm über dem Podest, Klinke zum Betrachter hin), davor Fußmatte. So liegt die Tür genau wie in TU: Treppe links, Wohnung rechts. Zweiter Boden `schoen` für 24: wie das Muster, reicher, als Requisite `e10_fliesen` darübergelegt.

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tot` | alles: Haustür, Treppe, Podest | (−1.2, −5.4, 1.9) → (.5, .6, 1.5), 25, 40 cm |
| `t_ober` | Podest, zwei Personen vor der Wohnungstür | (1.2, −2.9, 3.0) → (3.3, .5, 2.85), 29 |
| `t_oberr` (steht) | Gegenseite: DU nah, Treppe hinter ihm | (4.1, −1.5, 3.25) → (2.75, .55, 2.95), 30 |
| `t_knopf` (steht) | Mama nah, Tür dahinter | (1.9, −1.3, 3.2) → (3.55, .5, 3.1), 32 |
| `t_haus` | Haustür und Fliesen | (−.4, −2.9, 1.35) → (−3.2, .5, .95), 28, 30 cm |
| `t_hausoffen` / `t_hauszu` | gleiche Kamera wie `t_haus`, Haustür ganz auf / zu (Klappen = harter Wechsel; gilt für 10.5, 20.1 „Durch“, 22.26 „durch“, 24.9: dort den Shot teilen oder gleich `t_hausoffen` / `t_hauszu` nehmen) | wie `t_haus` |
| `t_boden` (steht) | Fliesen und Hand | (−1.4, −1.5, .95) → (−2.7, .1, .1), 30 |
| `t_flug` | mit DU die Treppe hinunter nach links | (3.0, −3.2, 3.0) → (2.4, .5, 2.6) bis (−2.2, −3.2, 1.4) → (−3.0, .4, 1.1), 26 (neun Stützen gebaut) |

Standorte (`H.PL.TH`): DU (2.62, .5, 1.8) blick 0, MAMA (3.78, .5, 1.8) blick 180; ROHRBACH kniet (−2.9, .1) blick 150; Schnüre die Treppe hinunter über (2.1, .3, 2.3), (−.7, .3, .6), (−4.0, .3, .8). Braucht: B, C, D.

**TU `e10_tuer` (Gruppe 1), die wichtigste Kulisse. a = Tag, b = Schnitt, c = Nacht, d = Tür offen.** Wand mit Wohnungstür bei x 0, Tür in der Ebene y −.5..+.45, 90 cm breit, 2,05 m hoch, gleiche Farbe wie in TH. Links (x −3.4..0) Podest mit denselben Fliesenleisten und der ersten Treppenstufe nach unten bei x −1.9; rechts (x 0..4.2) euer Flur: Dielen, warme Tapete, Garderobenhaken mit **Mamas Uniform** (1.3, y 1.35, Loch: Uniform ist Requisite `e10_uniform`), Badtür (2.3, 1.4) mit Lichtspalt, Mamas Zimmertür (3.5, 1.4) mit Lichtspalt, Schuhhocker als **bewegliche** Requisite `e10_hocker`. Alles nach −y offen, Böden beide z 0. **Schlitz: Mitte z .95, 34 cm breit in y (−.17..+.17), 11 cm hoch, Messingrahmen, Bürste**, breit genug für zwei Unterarme. Klinke z 1.05 bei y −.36 (zum Betrachter hin). Tür öffnet nach innen (+x).
b: Vorderwand und vordere Türhälfte (alles y < −.02) weggeschnitten, Schnittfläche hell **#f3dcae**, 5 cm dick, der Schlitz als Lücke in der Schnittfläche. Arme und Schnur verschwinden über das Tiefenbild **im** Türblatt: an Figur und Requisite `dick: .01` setzen (kein `vordergrund` nötig).

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `a_aussen` | Podest: DU waagerecht an der Klinke, Tür ganz | (−2.7, −2.4, 1.4) → (−.8, .1, 1.0), 28, 25 cm |
| `a_innen` | Flur: Tür von innen, Schlitz, Platz für Mamas Schulter | (2.1, −1.9, 1.35) → (.2, .1, 1.05), 29 |
| `a_flur` | Flur der Länge nach: Uniform, Badtür | (.4, −2.8, 1.45) → (1.9, 1.2, 1.1), 27, 50 cm nach rechts |
| `s_tot` | Schnitt, beide Seiten gleich breit, Tür genau in der Bildmitte | (0, −4.3, 1.15) → (0, .1, .95), 29, 30 cm heran |
| `s_schlitz` | Schnitt, zwei Köpfe und der Schlitz | (0, −2.3, 1.05) → (0, .1, .98), 31 |
| `s_links` | DU nah am Schlitz | (.2, −1.95, 1.1) → (−.8, .1, 1.02), 34 |
| `s_rechts` | Mama nah am Schlitz | (−.2, −1.95, 1.1) → (.95, .1, 1.05), 34 |
| `s_hocker` (steht) | Hocker, Hände auf den Knien | (1.7, −1.7, .95) → (.6, .1, .62), 30 |
| `n_tot` | Flur nachts, DU auf dem Hocker, Lichtstreifen | (1.4, −3.0, 1.4) → (3.2, .9, .8), 28 |
| `n_du` (steht) | DU nah an der Zimmertür | (2.2, −.9, 1.15) → (3.1, .85, .95), 31 |
| `n_spalt` (steht) | Boden vor der Tür, Lichtstreifen | (2.7, −.4, .5) → (3.5, 1.35, .08), 32 |
| `n_tot0`, `n_du0`, `n_spalt0` | dieselben Kameras, Mamas Licht ist aus (ab 16.5.Licht) | wie oben |
| `o_tuer` | Tür offen, warmes Licht fällt aufs Podest | (−2.5, −2.2, 1.45) → (−.2, .1, 1.05), 29, 20 cm heran |
| `o_schuh` (steht) | Schwelle und Schuhe | (−1.3, −1.2, .45) → (−.1, .05, .15), 31 |

Standorte: DU hängt mit den Händen an der Klinke (−.08, −.36, 1.05), Körper waagerecht nach links bis x −1.6, Drehpunkt Hände; Arme im Schlitz: Schultern (−.5, 0, 1.0), Hände (.3, 0, 1.12) · MAMA sitzt (.62, .05, Sitz z .46) blick 180, Kragen bei z 1.12, Füße gegen die Tür (.08, z .2) · Mama tritt heraus (.35 → −.55, .05) blick 180 · nachts DU auf dem Hocker (3.05, .85) blick 90. Braucht: C, D.

**GA `e10_garderobe` (Gruppe 1), a = Tag, b = dunkel.** Neu, Bausteine (Theke, Haken, Mäntel) aus `flur` und `baeckerei`. Raum x −4..4.4, y −3..3.6, H 3,4, Holz honigfarben, Tapete creme mit rotem Streifen. Theke y .5 (x −2.2..1.8, z .95), dahinter vier Hakenreihen in die Tiefe (y 1.6, 2.2, 2.8, 3.4; Messinghaken mit runden Nummern 1 bis 40), Mäntel in zehn gedeckten Farben, Schultern alle zum Mittelgang (x 0, 90 cm breit). **Haken 17** (−2.7, 1.5, z 2.35) frei für den Onkel. Messingspule (Loch: Requisite `e10_spule`) auf der Theke (1.35, .5). Eingang in der linken Wand (x −4, y −.45..1.05). Rechts hinten der **Saal**: Trennwand x 2.0, offener Rahmen y .7 (x 2.1..4.3), Stühle, Bogenfenster, Tisch (3.6, 2.75). b: alles blau, eine Tischlampe auf der Theke (−1.35, .55) und ein warmer Kegel im Mittelgang, wo Mamas kleiner Hocker steht (0, 2.1).

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tot` | Theke, Hakenreihen, Schlange von links | (−2.9, −2.7, 1.6) → (.3, 1.4, 1.2), 26, 40 cm |
| `t_knopf` | Kunde und Mama vor der Theke, **wie `TH.t_knopf`** | (−1.7, −2.0, 1.45) → (.1, −.2, 1.3), 31 |
| `t_gegen` (steht) | Gegenseite, Mama nah, Tür mit DU hinten | (1.6, −1.7, 1.5) → (−.2, −.1, 1.35), 31 |
| `t_spule` (steht) | Spule halbnah, Schnüre laufen auf | (.4, −1.2, 1.4) → (1.4, .7, 1.05), 31 |
| `t_haken` (steht) | Haken 17 mit Onkel, ganz | (−1.2, −1.5, 1.4) → (−2.7, 1.5, 1.5), 28 |
| `t_saal` | Brautpaar im Saal, Gäste an der Seite | (1.7, −1.6, 1.5) → (3.5, 1.7, 1.15), 28, 30 cm |
| `t_erst` | Rückblende, Theke auf Kinderhöhe | (−1.9, −1.7, 1.05) → (.1, −.1, 1.0), 29 |
| `a_tot` | dunkler Raum, zwei kleine Figuren | (−2.05, −2.85, 1.7) → (.3, 1.7, .95), 26, sehr langsam 30 cm |
| `a_gasse` | Mittelgang, Mäntel links und rechts, Mama am Ende | (.5, −.9, 1.4) → (0, 2.2, .95), 29 |
| `a_mama` (steht) | Mama nah zwischen Mänteln | (.55, .55, 1.15) → (0, 2.1, 1.0), 31 |
| `a_du` (steht) | DU nah, hinter ihm die Lampe | (.4, 2.0, 1.35) → (−.86, 0, 1.15), 31 |
| `a_ueber` | über DU auf Mama | (−1.32, −1.62, 1.65) → (.2, 2.0, .95), 29 |

Standorte: MAMA vor der Theke (.45, −.2) blick 180, Kunde (−.45, −.2) blick 0 (Bräutigam, `mamaj` spiegelbildlich) · Mama hinter der Theke (.4, 1.0) · `du4` (.0, −.9) · Brautpaar (3.2, 1.7) und (4.0, 1.7) · altes Paar (2.7, 2.9) · abends DU (−.4, −.4), MAMA sitzt (0, 2.1, Sitz z .4) blick −90. In b ist die Theke in der Mitte offen (Durchgang x −.7...7). Braucht: A (drei Bilder), B, C, D (Rückblende).

**BH `e10_bahnhof` (Gruppe 1), Tag, a.** Umbau von `bahnsteig`: Bahnsteig x −14..14, Kante y 1.2, Gleis dahinter frei, Dach mit Säulen bleibt. Anzeigetafel hängt bei (−1.6, −.2, z 2.7), Klappen leer (Text als Requisite). **Fahrplansäule** (2.2, .2), rund, 2,2 m hoch, kräftig. Bahnhofsuhr (−3.6, −.4, z 2.8), leer. Rechts kleiner Laden (6.6, −1.4), Tür mit Schlitz zum Betrachter, Körbe davor. Boden hell, damit die grüne Schnur leuchtet.

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tot` | Bahnsteig, Tafel, Uhr, Gleis | (−4.6, −5.8, 1.7) → (.2, 1.4, 1.5), 26, 40 cm |
| `t_paar` | Zugfenster und Frau davor | (−1.6, −2.4, 1.45) → (.2, 1.3, 1.45), 29, 25 cm |
| `t_saeule` (steht) | Säule, Platz rechts für die waagerechte Frau | (.6, −3.2, 1.35) → (2.9, .3, 1.2), 28 |
| `t_fern` (steht) | Gleis in die Tiefe nach rechts | (7.9, .35, 1.7) → (34, 3.5, 1.4), 34 |
| `t_zwei` | DU und Jule, halbnah | (−2.4, −4.0, 1.35) → (−3.6, −1.0, 1.1), 30 |
| `t_laden` | Laden und Uhr | (3.6, −5.0, 1.45) → (6.2, −1.4, 1.1), 28 |
| `t_knoten` | DU nah, steht fast still | (3.7, −4.3, 1.25) → (4.7, −2.2, 1.12), 32, 15 cm heran |
| `t_weg` | grüne Linie den Bahnsteig entlang | (−.9, −2.05, 1.5) → (9, −2.2, .65), 26, 50 cm |

Standorte: Frau (.5, .4) blick 90, Mann im Fenster (.5, 1.9, z .55), JULE (−4.1, −1.0), DU (−3.1, −1.0), in 18 DU (4.7, −2.2) blick −60. Zug fährt nach rechts ab. **Achtung:** In 18 und 19 führt die Grüne nach rechts aus dem Bahnhof (Heimweg), der Laden steht also **am rechten Ende**. Braucht: B, C.

Alle neuen Kulissen in `BODEN` (`engine/fahrt.js`) eintragen, Werte der Vorlage übernehmen.

---

## 4. Einstellungsplan

Lesehilfe: `ab` = Anker. „3“ = Beginn der Zeile 3 des Kapitels (jede Zeile zählt, auch Dialog), „3.Wort“ = Wort in dieser Zeile, „3.Wort#2“ = zweites Vorkommen, „3.=wort“ = genau dieses ganze Wort, „3+1.2“ = 1,2 s nach Beginn der Zeile, nur für stille Bilder; dort besser `k.at('letztes Wort', 1)`, sobald echte Stimmen da sind. Wer spricht, steht im Skript. „Halten“ = Kamera steht, `noblink`, nichts Neues. `mood` und Geräusche in der letzten Spalte; „—“ = kein Ton. Wo keine Schnur erwähnt ist, gilt die Buchhaltung 2.4: Sie ist trotzdem da.

### 01 hook · Teil A · Stimmung `spannung` leise, ab Z6 `neugierig`, ab Z10.schlägt `froehlich`
Witz: Du wirst zerrissen, und alle nutzen es praktisch. DU hängt waagerecht ausgebreitet (`H.haengt`), Gesicht müde und höflich. Schnüre laut 2.4: fünf. Uhr am Turm 7:59, ab Z10 8:00.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | MA.t_mitte | DU halbtotal in der Luft, Arme weit, dicke rote Schnüre laufen links und rechts aus dem Bild. Füße baumeln | mood `spannung`; `streng` leise |
| 1.Schnur | MA.t_nahr | Nah: Handgelenk rechts im Bild, zwei rote Knoten, die Schnur zittert | `creak` leise |
| 2 | MA.t_hoch | Totale von oben: winziges DU zwischen zwei gespannten Linien, Leute gehen darunter durch zur Arbeit | — |
| 2.Marktplatz | BILD Turmuhr | Uhr 7:59, der Zeiger zittert | `tick` |
| 2.drei | MA.t_nahr | DU nah, guckt nach links, nach rechts, zählt mit den Zehen | — |
| 2.acht#2 | MA.t_mitte | Ein Hund bleibt unter DU stehen, guckt hoch, geht weiter | — |
| 3 | MA.t_hoch | Drei Schnüre, drei Himmelsrichtungen, eine biegt um die Rathausecke, eine geht über den Brunnen, eine zur Straße. Halten 0,3 s | `streng` leise |
| 4 | MA.t_boden | Tief: Schuhspitzen, darunter Pflaster, 20 cm Luft, ein kleiner Schatten | — |
| 4.Links | MA.t_nahl | Ruck nach links im Bild, der ganze Körper folgt | `creak` |
| 4.rechts | MA.t_nahr | Ruck nach rechts | `creak` |
| 4.Becker | MA.t_mitte | Frau Becker mit Korb kommt ins Bild und klammert ein Laken an deinen Ärmel, so wie an jede Leine | `click` |
| 4.Wäsche | MA.t_mitte | Näher (`cam` 1.15): Socken hängen schon am anderen Arm. DU guckt die Socken an | `click` |
| 5 | MA.t_boden | Der Zipfel vom Laken wischt über das Pflaster, daneben Beckers Schuhe | — |
| 5.Laken | MA.t_mitte | Becker, Klammer im Mund, ganz sachlich. DU hebt sich zwei Zentimeter. **Halten 0,5 s** | `streng` kurz |
| 6 | MA.t_rat, dann MA.t_ratauf | Rathaustür geht auf, Mama in Uniform kommt eilig die Stufen herunter | mood `neugierig`; `door` |
| 6.Sie | MA.t_nahl | Mama stellt sich vor die Hand links im Bild, hebt das Kinn, guckt an DU vorbei in den Himmel. Oberster Knopf offen. Der Faden zwischen den beiden ist kurz Paketschnur, grünlich | — |
| 6.Drei | BILD Handgelenk | Deine Hand: zwei Finger klemmen unter roter Schnur, drei wackeln frei | `click` leise |
| 6.Damit | BILD Knopf | **Knopfbild 2.5**, erstes Mal, glasklar: deine drei Finger, **ihr** Kragen, Knopf durchs Loch | `plopp` |
| 6.zu | MA.t_nahl | Mama senkt das Kinn, streicht über den Knopf. Der Faden wird Nähgarn und grau, niemand sieht hin | — |
| 7 | MA.t_nahl | Mama, schon halb im Gehen | — |
| 8 | MA.t_nahr | DU, bevor die Frage zu Ende ist, sehr ernst | — |
| 9 | MA.t_nahl | **Zupp**: gelbe Schnur zwischen beiden, sie wippt. Mama geht, die Schnur läuft ihr nach | `H.zupp` |
| 10 | BILD Turmuhr | Zeiger springt auf 8:00 | `bell` ×2; mood `froehlich` |
| 10.Links | SP.hoo2 | Brandt am Spielfeldrand, Schnur straff, er stemmt die Fersen ein und guckt auf die Stoppuhr | `whistle` |
| 10.Rechts | KG.t_oskar | Oskar im Bollerwagen, Lolli, Schnur straff, der Wagen rollt schon | `squeak` |
| 10.Jule | BILD Busfenster | Jule am Fenster des Schulbusses, das Handgelenk durch den Spalt, sie guckt auf die Uhr | `engine` leise |
| 10.sitzt | MA.t_mitte | DU, drei Richtungen gleichzeitig. Er schließt kurz die Augen. Halten 0,3 s | `streng` |
| 11 | MA.t_flug | Der Bus fährt hinten nach rechts aus dem Bild. **Halten 0,4 s**, dann bist du weg | `engine`, `whoosh` |
| 12 | MA.t_flug | DU fliegt nach rechts durchs Bild, Arm voraus, das Laken wie ein Umhang | `whoosh2` |
| 12.Wäsche | MA.t_flug | Hinter dir Socken, Unterhose, Klammern in einer Reihe | `flap` |
| 12.Oskar | MA.t_flug | Oskar im Bollerwagen, waagerecht, begeistert, Lolli fest im Mund | `slide_up` |
| 12.ganz | MA.t_hoch | Totale: ein Bus, dahinter alles an einer Linie, wie ein Drachenschwanz | — |
| 12.Waagerecht | MA.t_flug | Brandt, waagerecht, Arme angelegt, Klemmbrett unterm Kinn. Halten 0,3 s | `whoosh` |
| 13 | MA.t_flug | Brandt nah, brüllt sachlich, die Pfeife weht seitlich | — |
| 13.Alle | MA.t_hoch | Weit weg: alle Füße klappen gleichzeitig zusammen, sogar die Socken. **Halten 0,6 s** | `click` |

### 02 regel · Teil A · Stimmung `gemuetlich`, Z7 bis 10 `neugierig`
Regel ohne Rechnen, nur Alltag. Schnüre an DU: Z1 lösen sich die drei roten; danach Faden und Brot.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SR.t_hof | Der Bus hält. Alle landen in Frau Beckers Wäscheleine, die reißt. Dreimal saust Rot ein (Bild, kein Wort darüber) | mood `gemuetlich`; `skid`, `H.flutsch` ×3 |
| 1.Sobald | KG.t_becker | Ein Kind flüstert einem anderen etwas zu, das andere nickt | — |
| 1.Versprechen | BILD Handgelenk | Zwei leere Handgelenke, dann die Schnur: Knoten links, Schlaufe rechts | `H.zupp` |
| 1.hängt | KG.t_becker | Beide Kinder heben die Arme und gucken an der Schnur entlang. Halten 0,3 s | — |
| 2 | SR.t_lang | Ladenstraße am Morgen, dünne Schnüre liegen dort, wo jemand gegangen ist, ordentlich am Rand | — |
| 2.jede | SR.t_ecke | Eine rote Schnur biegt sauber um die Hausecke, ein Radfahrer hebt sie an wie eine Absperrung | `bell` leise |
| 2.Schlitz | SR.t_tuer1 | Ladentür, Messingschlitz mit Bürste, eine Schnur rutscht durch | `swish` leise |
| 3 | BILD Karte | Zwei Punkte, Schnur dazwischen wird straff. Einblendung „100 m“ auf „hundert“ | `creak` |
| 3.Eine | SR.t_lang | DU läuft, der graue Faden schleift hinterher, DU merkt nichts | — |
| 3.Aber | SR.t_quer | Eine Frau an der Haltestelle guckt auf die Uhr, ihre Schnur wird Paketschnur | `tick` |
| 3.dicker | SR.t_quer | Sie verschränkt die Arme: Gartenschlauch. Am anderen Ende rutscht jemand rückwärts ins Bild | `creak`, `skid` |
| 4 | SR.t_lang | Ein Mann wird von einem armdicken Seil die Straße entlang gezogen, er liest dabei Zeitung | `skid` |
| 4.niemals | SR.t_tuer1 | Am anderen Ende: ein Dackel, sitzt vor der Tür, guckt. **Halten 0,5 s** | `bark` leise |
| 5 | SR.t_quer | Eine Frau reicht einem Mann einen Kuchen durchs Fenster, die Schnur saust ein | `H.flutsch` |
| 5.Oder | SR.t_quer | Zwei Nachbarn, eine Tonne auf halbem Weg zum Bordstein | — |
| 5.brauchst | SR.t_quer | Der eine winkt ab, die Schnur saust ein, der andere lässt die Tonne sofort stehen | `H.flutsch` |
| 6 | BILD Schublade | Schublade geht auf: lauter Scheren, alle Klingen verbogen, eine Säge mit runden Zähnen | `metal` |
| 6.kaputter | BILD Schublade | Eine Hand legt noch eine dazu, die Schublade geht nicht mehr zu. Halten 0,3 s | `metal`, `knock` |
| 7 | BILD Handgelenk | Linkes Gelenk mit **Knoten**, groß | `click` |
| 7.wartet | BILD Handgelenk | Schwenk zum anderen Ende: **Schlaufe**, locker, daneben eine Armbanduhr | `click` |
| 8 | SR.t_haus | Rohrbach vor deinem Haus, Werkzeugkasten, sieben Schnüre in zwei Bündeln | mood `neugierig` |
| 8.Sieben | BILD Handgelenk | Seine beiden Handgelenke, drei und vier Knoten | `click` |
| 8.Links | SR.t_quer | Links ziehen drei Kunden, rechts vier, alle mit verschränkten Armen | `streng` leise |
| 8.rutscht | SR.t_haus | Er steht völlig still und rutscht. Knieschoner ziehen zwei Schleifspuren. Hinten kauft ein Mann mit vierzehn Knoten sehr viele Blumen | `creak` |
| 9 | SR.t_quer | Rohrbach, gekränkt, beide Hände voll Schnur | — |
| 10 | SR.t_quer | DU daneben, geht im Tempo seines Rutschens mit | — |
| 10.Schnur | SR.t_haus | Rohrbach verlässt langsam das Bild. DU bleibt stehen. **Halten 0,6 s** | `creak` leise |

### 03 faden · Teil A · Stimmung `gemuetlich`, Z3 `schleich`, Z11 `ruhig`, ab Z14 `gemuetlich`
Alles Wichtige liegt offen da und niemand sieht hin: Nadelkissen, ein Faden zu viel, der hochgekrempelte Ärmel. Mama hört nie auf zu arbeiten.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KU.e2k7 | Küche im Abendlicht. Mama am Spülbecken, DU am Tisch mit Heft | mood `gemuetlich`; `splash` leise |
| 1.Garderobe | GA.t_tot | Rückblende einen Satz lang: Mama hinter der Theke, vor ihr eine Schlange mit Knöpfen in der Hand | — |
| 1.Knöpfe | GA.t_knopf | Nadel durch, zack, fertig, der Nächste | `zip` |
| 1.Sogar | KU.n2 | Mama spült, den linken Arm mit dem **Nadelkissen** hoch aus dem Wasser gehalten | `drip` |
| 1.überall | KU.n2 | Näher: an Schulter, Rücken, Schürze lose Fäden. Vom Nadelkissen hängt einer mehr herunter als nötig | — |
| 2 | KU.e2k5 | DU zieht den grauen Faden zwischen zwei Fingern hoch und schielt daran entlang | mood `ruhig` leise |
| 2.schon | BILD Handgelenk | Dein Gelenk, Nähgarn, daran etwas wie eine Fluse. **Kein Knoten erkennbar** | — |
| 3 | KU.e2k7 | Rückblende (`du7`): kleines DU, Faden in der Hand, unter dem Tisch durch, hinter dem Vorhang vor | mood `schleich` |
| 3.Mamas | BILD Nähkorb | Kopfüber im Nähkorb, der Korb steht auf Mamas Schoß | `plopp` |
| 3.zweihundert | BILD Nähkorb | Zweihundert Fäden, deiner verschwindet darin. Oben am Rand Mamas Handgelenk mit Nadelkissen. Halten 0,3 s | — |
| 4 | KU.e2k5 | DU zu Mama hinüber | mood `gemuetlich` |
| 5 | KU.n2 | Mama, ohne sich umzudrehen. Ein Teller tropft. Halten 0,3 s | `drip` |
| 6 | KU.e2k5 | DU, Geduld mit Erwachsenen | — |
| 7 | KU.n2 | Mama trocknet genau denselben Teller noch einmal ab. **Halten 0,3 s** | `squeak` leise |
| 8 | KU.e2k5 | DU lehnt sich zurück, großer Blick ins Weite | — |
| 8.Pferd | KU.e2k7 | Totale: DU guckt feierlich zur Küchentür, als käme gleich eins. Mama guckt auch hin. Halten 0,4 s | — |
| 9 | KU.e2k1 | Mama setzt sich, krempelt den rechten Ärmel hoch | — |
| 9.reingestickt | BILD Stickerei | Innenseite des Ärmels: eine lange Zeile Stiche. Man erkennt Fadenschlingen, **keinen Text** | mood `ruhig` |
| 10 | KU.e2k2 | Mama, stolz und leise, fährt mit dem Finger die Zeile entlang | — |
| 10.Dafür | KU.e2k3 | DU hört zu, schon mit einem Auge am Handy | — |
| 10.Und | KU.e2k2 | Mama guckt auf ihr leeres Handgelenk rechts. Halten 0,3 s | — |
| 11 | KU.e2k1 | Mama hält DU den Ärmel hin, kleiner Blick | — |
| 12 | KU.e2k3 | DU, sofort, ernst gemeint | — |
| 13 | KU.e2k1 | **Zupp**: blau, von dir zu ihr | `H.zupp` |
| 13.brummt | KU.e2k8 | Handy wandert brummend über den Tisch, das blaue Ende wackelt mit | `rumble` leise |
| 14 | KU.e2k2 | Mama krempelt den Ärmel schon wieder herunter, freundlich | — |
| 15 | KU.e2k1 | Blau saust ein, DU ist halb aus dem Stuhl | `H.flutsch` |
| 16 | KU.n2 | Mama holt mit dem Rücken zu uns etwas aus dem Schrank | `creak` |
| 17 | KU.e2k3 | DU, in der Tür, guckt auf sein Handgelenk: Gelb saust ein, nur der graue hängt noch | `H.flutsch` |
| 18 | KU.e2k8 | Knäckebrot auf dem Teller, genau zwei Scheiben. **Halten 0,5 s** | `crack` leise |

### 04 hallenbad · Teil A · Stimmung `kapelle` leise, Z6 bis 8 aus (`pause`), ab Z9 `neugierig`
Das Handgelenkbild wird hier eingeführt. Kamera und Ausschnitt merken: Es kommt in 15 und 23 genau so wieder.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | MA.t_rat | Mittag. Der Bürgermeister schiebt das Wickelgestell über den Platz, es quietscht | mood `kapelle`; `squeak` |
| 1.Darauf | MA.t_kiosk | Seil, dick wie ein Baumstamm, eine Rolle mannshoch | `rumble` leise |
| 1.Baumstamm | MA.t_hoch | Von oben: das Gestell quer über den halben Platz, Leute steigen darüber wie über eine Bank | — |
| 1.dreißig | MA.t_rosi | Nah: Moos am Seil, eine Meise nistet darin | `chirp` |
| 2 | MA.t_kiosk | Totale: kleiner Mann, riesige Rolle, weiter hinten gehen Leute. **Halten 0,6 s** | — |
| 3 | BILD Handgelenk | Sein Gelenk mit **Knoten**, der größer ist als seine Hand | `creak` |
| 3.Schlaufe | MA.t_rosi | Rosi vorm Kiosk, **Schlaufe** am linken Gelenk, sie poliert sie wie einen Armreif | — |
| 3.Weiter | MA.t_hoch | Er geht los, winkt. Das Seil streckt sich am Boden, wird schnurgerade | `streng` |
| 3.Deshalb | MA.t_rat | Er läuft auf der Stelle, lächelt, schüttelt dabei zwei Leuten die Hand. Halten 0,3 s | `skid` leise |
| 4 | MA.t_treppe | Bürgermeister auf den Stufen, Arme breit | `horn` leise |
| 4.verspreche | MA.t_volk | Über seine Schulter: der volle Platz, vorn DU und Jule | — |
| 5 | MA.t_volk | Dreihundert Köpfe senken sich gleichzeitig | mood `pause` |
| 5.Handgelenke | BILD Handgelenke | **Handgelenkbild 2.6**, n 300: Reihen leerer Gelenke, nichts bewegt sich. Halten 0,8 s | — |
| 6 | BILD Handgelenke | Dieselbe Einstellung. Eine Fliege läuft über ein Gelenk. **Halten 0,4 s** | — |
| 7 | MA.t_treppe | Bürgermeister, Arme noch oben, guckt an seinem Ärmel nach | — |
| 7.bisschen | MA.t_treppe | Er lässt die Arme langsam sinken. Halten 0,5 s | — |
| 8 | MA.t_reihe | Jule zu DU, ohne den Blick zu heben. Halten 0,4 s | mood `neugierig` |
| 9 | MA.t_reihe | DU dreht sich zu uns, freundliche Lehrerhand | — |
| 9.Morgen | MA.t_reihe | Näher (`cam` 1.2), DU wartet. Jule guckt mit in die Kamera. **1,0 s still, Zeit zum Nachsprechen** | — |
| 10 | BILD Handgelenke | n 1: ein einzelnes leeres Handgelenk, aus deiner Sicht. Halten 0,5 s | `tick` leise |
| 11 | MA.t_reihe | DU guckt, als sähe er dein Handgelenk, nickt mitfühlend | — |
| 11.Kommentare | MA.t_reihe | Jule zeigt mit dem Daumen nach unten, dorthin, wo die Kommentare sind. Halten 0,3 s | `pop` |

### 05 runden · Teil A · Stimmung `froehlich`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SP.e2p1 | Sportplatz, die Klasse in einer Reihe, alle mit Klammerabdruck im Haar | mood `froehlich`; `whistle` |
| 1.Bettlaken | BILD Auspuff | Schulbus von hinten, am Auspuff das Laken von gestern | `engine` |
| 1.Dafür | SP.hoo9 | Brandt streckt sein Handgelenk hin, alle nicken | — |
| 1.zehn | SP.e2p1 | Achtundzwanzig orange Schnüre schießen gleichzeitig zu ihm, er schwankt | `H.zupp` ×3 |
| 1.Jeder | SP.hoo9 | Brandt nah, sehr zufrieden | — |
| 2 | SP.hoo8 | Von oben: alle laufen im Kreis um ihn herum, ein Karussell | `drum` leise |
| 2.steht | SP.hoo9 | Die Schnüre wickeln sich bis zur Brust, er guckt auf die Stoppuhr | `swish` |
| 2.Nach | SP.hoo2 | Ein orangefarbener Kegel, oben die Kappe | `swish` ×2 |
| 2.Pfeife | SP.hoo9 | Nur noch die Pfeife schaut heraus. Sie pfeift | `whistle` leise |
| 3 | SP.e2p2 | Jule läuft an uns vorbei, sachlich. Der Kegel nickt. Halten 0,4 s | — |
| 4 | SP.e2p2 | DU läuft daneben, Handy am Ohr | `rumble` leise |
| 4.Becker | BILD Handy | Anruferbild: Wäscheklammer | — |
| 5 | SP.hoo9 | DU zum Kegel, der sich halb ausgewickelt hat | — |
| 6 | SP.hoo9 | Brandt, ein Arm frei, zeigt an den Himmel, Finger für Finger | — |
| 6.Viertausend | SP.hoo8 | Einblendung „4000 m“. Von oben: DU verlässt den Kreis, die orange Schnur läuft hinterher | `pop` |
| 6.Mir | SP.hoo2 | Brandt, wieder allein im Kreis der anderen. Halten 0,4 s | — |

### 06 oskar · Teil A · Stimmung `gemuetlich`, Z4 bis 8 aus, ab Z9 `froehlich`
Oskar sagt nie etwas. Er guckt und nickt, mehr nicht. Schnüre: Faden, Runden, ab Z6 Pferd.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KG.t_tot | Garten am Nachmittag, Kinder, Rutsche, Frau Becker am Tor | mood `gemuetlich`; `laugh` leise |
| 1.Den | KG.t_oskar | Oskar (gelbe Latzhose, Lolli) neben dem Bollerwagen, an dem noch eine Socke klemmt | — |
| 1.festhalten | KG.t_becker | Becker legt Oskars Hand in deine und geht zwei Schritte weg | — |
| 1.fünf | KG.t_oskar | Oskar nah, Lolli von links nach rechts | `plopp` leise |
| 1.Deshalb | KG.t_oskar | DU beugt sich hinunter, fragt stumm etwas. Er nickt. Er nickt auch ohne Frage. Halten 0,3 s | — |
| 2 | KG.t_becker | Becker hebt Hemdchen aus dem Korb, redet nebenbei | — |
| 2.Er | KG.t_becker | Becker, Hände messen etwas in der Luft: sehr groß | — |
| 3 | KG.t_oskar | DU, Stirnfalte, Blick nach oben rechts | — |
| 3.irgendwas | BILD Denkblase | Ein hochgekrempelter Ärmel, unscharf, zerfällt wieder | mood `pause` |
| 4 | KG.t_oskar | Oskar guckt. Lange | — |
| 5 | KG.t_becker | DU, so vorsichtig wie möglich, Hand wackelt | — |
| 6 | BILD Handgelenk | **Zupp**: orange. Halten 0,4 s | `H.zupp` |
| 7 | KG.t_becker | DU hält Becker das Handgelenk hin | — |
| 8 | KG.t_oskar | Oskar nickt noch. Halten 0,4 s | — |
| 9 | KG.t_becker | DU verhandelt mit den Händen: so? Oder nur so? | mood `froehlich` |
| 10 | KG.t_oskar | Becker und Oskar gucken DU gleichzeitig an. Halten 0,5 s | — |
| 11 | KG.t_rutsche | Oskars Vater neben der Rutsche, ein Baum aus Kindern | — |
| 11.neun | KG.t_rutsche | Näher: neun orange Schnüre, neun Kinder sitzen, hängen, eins schläft. Er blinzelt | `laugh` leise |
| 11.Beim | KG.t_oskar | DU guckt von Oskar zum Vater und zurück | — |
| 11.Nächstes | KG.t_rutsche | Ein Kind hält ihm ein gemaltes Pony vors Gesicht | `paper` |
| 12 | KG.t_tot | Totale: vorn DU mit einer Schnur, hinten der Vater mit neun. **Halten 0,6 s** | — |

### 07 zug · Teil B · Stimmung `neugierig`, Z5 `pause`, ab Z7 `gemuetlich`
Der Mann im Zug wird nie dramatisch: Er hat es bequem. Die Schnur ist hier blau (melden).

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | BH.t_tot | Bahnsteig, Anzeigetafel klappert | mood `neugierig`; `flap` |
| 1.voraussichtlich | BILD Anzeige | Klapptafel: hinter jedem Zug dasselbe lange Wort, alle Uhrzeiten sind Striche | `click` ×4 |
| 1.Die | BH.t_tot | Ein Schaffner geht vorbei und zeigt stolz beide Handgelenke. Leer. Halten 0,3 s | — |
| 2 | BH.t_paar | Mann im Zugfenster (Spalt offen), seine Frau davor | — |
| 2.verspricht | BH.t_paar | Er redet, sie nickt. **Zupp** ohne Wort: blau, Knoten bei ihm | `H.zupp` |
| 2.Der | BH.t_paar | Der Zug ruckt an, beide winken mit dem Arm, an dem die Schnur hängt | `horn`, `engine` |
| 3 | BH.t_fern | Der Zug fährt, die Schnur läuft aus. Einblendung „100 m“ auf „hundert“ | `engine` leise |
| 3.bleibt | BILD Abteil | Der Mann bleibt in der Luft stehen, der Sitz fährt unter ihm weg | mood `pause`; `creak` |
| 3.Der#2 | BILD Abteil | Hinter ihm gleitet eine Frau mit Kaffee vorbei, grüßt. Halten 0,3 s | — |
| 4 | BILD Zugschnitt | Zug von der Seite aufgeschnitten: vier Wagen, er rutscht waagerecht hindurch, Türen auf, Türen zu | `door` ×3 |
| 4.klebt | BILD Zugheck | Letzte Scheibe von außen, sein Gesicht platt, Handy in der Hand | `splat` leise |
| 4.Auf | BH.t_saeule | Seine Frau hängt waagerecht an der Fahrplansäule, Handtasche weht | `streng` |
| 4.Fahrplan | BH.t_saeule | Ein Reisender liest neben ihr den Fahrplan zu Ende. Halten 0,4 s | — |
| 5 | BILD Zugheck | Er wählt mit der Nase | `click` ×2 |
| 5.Fensterplatz | BH.t_fern | Ganz weit weg: Zugende, ein winziges plattes Gesicht. Halten 0,3 s | — |
| 6 | BH.t_saeule | Blau saust ein, sie steht wieder und richtet die Frisur, das Telefon am Ohr | `H.flutsch` |
| 7 | BH.t_zwei | Jule mit Stoppuhr, DU daneben, beide Eis in der Hand | mood `gemuetlich` |
| 7.Warum | BH.t_zwei | Jule, ehrlich ratlos | — |
| 8 | BH.t_zwei | DU schüttelt den Kopf über solche Leute | — |
| 9 | BILD Handgelenke | n 1, DUs linker Arm mit zweimal Orange, davor die rechte Hand mit dem Eis und dem grauen Faden | — |
| 9.deinen | BH.t_zwei | DU zieht den Ärmel darüber, leckt am Eis. **Halten 0,5 s** | `munch` leise |

### 08 hochzeit · Teil B · Stimmung `kapelle` leise, Z3 bis 5 `ruhig`, ab Z6 `froehlich`
Vorbild für das Ende: gleiches Kinn, gleicher Satz, gleiche Farbe. Mama spricht hier genau so leise wie in 23.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | MA.t_rat | Rathaus mit Blumen und Schleifen | mood `kapelle`; `bell` |
| 1.An | GA.t_tot | Garderobe: Mäntel, Nummern, Gäste in Festkleidung geben Mäntel ab | — |
| 1.wickelt | GA.t_spule | Mama dreht eine große Messingspule, die Schnüre der Gäste laufen darauf wie Garn | `zip` |
| 1.sonst | GA.t_saal | Durch die Saaltür: ein Gast geht, seine Schnur läuft sauber an der Wand entlang | — |
| 1.siebzehn | GA.t_haken | Haken 17: ein Onkel hängt am Handgelenk, im Mantel, liest das Programm, geduldig. **Halten 0,5 s** | `creak` leise |
| 2 | GA.t_knopf | Bräutigam vor Mama, beide Hände am Kragen, alles zittert | mood `ruhig`; `shiver` |
| 2.Kragen | BILD Knopf | **Knopfbild 2.5**, `wer: 'braeutigam'`: Knopf neben dem Loch, noch mal daneben | `click` ×2 |
| 3 | GA.t_knopf | Er hebt das Kinn. Mama tritt heran, Nadeln im Mundwinkel | — |
| 3.mach | BILD Knopf | Ihre Finger, ein Griff, zu. Halten 0,3 s | `plopp` |
| 4 | GA.t_gegen | Mama streicht ihm den Kragen glatt | — |
| 4.Das | GA.t_gegen | Sie guckt ihn an, freundlich prüfend. Am Türrahmen lehnt DU und sucht seine Jacke | — |
| 5 | GA.t_knopf | Er nickt, ernst, zu oft | — |
| 5.Dann | GA.t_saal | Im Saal: Braut und Bräutigam von der Seite, helles Licht | — |
| 5.Immer | GA.t_saal | Er sagt es. Alle im Saal gucken auf seine Hand. Halten 0,3 s | — |
| 6 | GA.t_saal | **Zupp**: Paketschnur, **knallgrün** | `H.zupp`; mood `froehlich` |
| 6.Knoten | BILD Handgelenk | Knoten bei ihm, Schwenk, Schlaufe bei ihr | `click` ×2 |
| 7 | GA.t_saal | Er hebt sie hoch | `whoosh` leise |
| 7.dünn | BILD Handgelenk | Grün wird schmal, **grau wie Nähgarn**. Gleiches Bild wie dein Faden in 03 | — |
| 7.Er#2 | GA.t_saal | Er stellt sie ab | `thud` leise |
| 7.Dick | BILD Handgelenk | Gartenschlauch, knallgrün, beide Gelenke werden zusammengezogen. Halten 0,3 s | `boing` |
| 8 | GA.t_saal | Hoch damit, wieder dünn. Ein altes Paar sieht zu, zwischen ihnen ein goldener, hauchdünner Faden | `whoosh` leise |
| 8.Treppe | MA.t_rat | Er trägt sie die Rathaustreppe hinunter, Knie wackeln | `applause` leise |
| 8.ins | MA.t_treppe | Er setzt sie auf den Fahrersitz, ohne loszulassen, und klemmt sich dahinter | `door` |
| 8.Fahren | MA.t_hoch | Das Auto fährt los. Sie lenkt, auf seinem Schoß. **Halten 0,6 s** | `engine` leise |

### 09 rosi · Teil B · Stimmung `gemuetlich`, Z5 bis 7 `ruhig`
Keine Liebesgeschichte, eine Freundschaft mit Kaffee. Rosi guckt zum Bürgermeister, nie zu DU.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | MA.t_kiosk | Kiosk in der Nachmittagssonne, davor sitzt Rosi | mood `gemuetlich`; `chirp` |
| 1.Auf | MA.t_rosi | Sie sitzt auf einer Seilrolle wie auf einem Sofa. Halten 0,3 s | — |
| 1.hältst | MA.t_rosi | DU hält ihr den grauen Faden hin | — |
| 2 | MA.t_rosig | DU, ein Fachgespräch | — |
| 3 | MA.t_rosi | Rosi kneift ein Auge zu, zieht am Faden, lässt los | `boing` sehr leise |
| 3.Meine | MA.t_rosi | Sie klopft auf ihr Seil | `thud` leise |
| 4 | MA.t_kiosk | Bürgermeister kommt klein über den Platz, zwei Becher, geht wie auf Eis | — |
| 4.dreißig | MA.t_reihe | Rückblende, blass: derselbe Weg, ein Junge mit Amtskette aus Papier, zwei Becher | — |
| 4.Kakao | MA.t_rosi | Kleines Mädchen mit roten Locken auf einem sehr dünnen Seil, Kakaobart. Halten 0,3 s | `sip` leise |
| 5 | MA.t_rosig | DU, sachlich | mood `ruhig` |
| 6 | MA.t_rosi | Rosi rückt auf dem Seil ein Stück zur Seite | `creak` leise |
| 6.neben | MA.t_kiosk | Der freie Platz neben ihr, genau einer. Der Bürgermeister ist noch weit | — |
| 7 | MA.t_rosi | Rosi, Hand auf der Schlaufe, Blick zum Platz | — |
| 7.kommt | MA.t_rosi | Weiter dieselbe Einstellung, Kamera steht. **Halten 0,7 s** | — |
| 8 | MA.t_kiosk | Bürgermeister strahlt, verschüttet nichts | mood `gemuetlich` |
| 9 | MA.t_rosi | Rosi nimmt den Becher, ganz weich | — |
| 9+0.7 | MA.t_kiosk | Beide auf dem Hallenbad, zwei Becher, DU geht aus dem Bild. **Halten 0,5 s** | `sip` leise |

### 10 treppe · Teil B · Stimmung `ruhig`, Z5 bis 9 `gemuetlich`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TH.t_tot | Treppenhaus, Morgenlicht fällt durch die offene Haustür unten links | mood `ruhig`; `chirp` leise |
| 1.Mama | TH.t_ober | Vor der Wohnungstür: Mama hebt das Kinn, DU gegenüber mit Ranzen | — |
| 1.Du | BILD Knopf | **Knopfbild 2.5**, genau wie in 01 | `plopp` leise |
| 1.näht | TH.t_ober | Mama trägt über dem Arm sieben fremde Jacken, alle Knöpfe perfekt | — |
| 1.hält | TH.t_knopf | Mama guckt eine Spur zu harmlos | — |
| 2 | TH.t_knopf | Mama weich, dann sieht sie, was sie sagt. **Abbruch mitten im Wort**, Hand vor dem Mund, als wäre es Husten. Halten 0,5 s | — |
| 3 | TH.t_oberr | DU, schon halb auf der Treppe | — |
| 4 | TH.t_knopf | Mama lächelt, zupft einen Faden vom Ärmel. Der graue zwischen euch bleibt dran. Halten 0,4 s | — |
| 5 | TH.t_haus | Haustür steht handbreit offen, klappt, geht wieder auf | mood `gemuetlich`; `creak`, `knock` |
| 5.Davor | TH.t_haus | Rohrbach kniet mit dem Rücken zur Tür | — |
| 5.streichelt | TH.t_boden | Seine Hand fährt zärtlich über eine Fliese | `squeak` leise |
| 6 | TH.t_haus | Rohrbach zeigt vage in Richtung Tür, ohne hinzusehen | — |
| 6.Aber | TH.t_boden | Fliesen groß, Muster wie ein Teppich | — |
| 6.Schöne | TH.t_haus | Er seufzt. DU steigt über ihn drüber. Halten 0,4 s | — |
| 7 | SR.t_hof | Draußen: Frau Becker, Arme voll nasser Hemden | `drip` |
| 7.Ihre | SR.t_hof | Zwei Pfosten, dazwischen nichts, am Boden ein trauriges Stück Leine | — |
| 7.Da | BILD Rückblende | Montag, blass: DU, Laken, Bollerwagen, Brandt, alles in einer Leine | `crash` leise |
| 8 | SR.t_hofn | DU, Hand schon in der Luft | — |
| 8+1.4 | BILD Handgelenk | **Zupp** ohne Wort: gelb. Drei Schnüre und der Faden | `H.zupp` |
| 9 | SR.t_hofn | Becker, ganz ruhig | — |
| 9.nass | SR.t_hof | Sie hängt ein nasses Hemd über deine Schulter. Halten 0,4 s | `drip` |

### 11 steg · Teil B · Stimmung `ruhig`, Z4 und Z5 `gemuetlich`
Rückblick: DU `du8`, Jule `jule8`, Mama `mamau`. Nur der Faden hängt an DU. Bei jedem Wiedersehen ist er für einen Moment **Paketschnur** und sofort wieder Nähgarn.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SE.h_steg | Heute: der See, die Klasse mit Rucksäcken von hinten. DU schlendert als Letzter, alle Schnüre hängen locker | mood `ruhig`; `wind` leise |
| 1.Dritte | SE.r_lager | Weiche Blende auf früher: drei Zelte, Kinder in Gummistiefeln | `chirp` |
| 1.vierzehn | BILD Karte | Buslinie mit vierzehn Punkten, am Ende ein Zelt | `click` ×4 |
| 2 | SE.r_lager | Früher Nebel, aus dem Zelt schaut ein Kopf | — |
| 2.Am | SE.r_steg | Am Ende des Stegs steht Mama. In Uniform, kerzengerade, als wäre das normal | — |
| 2.In | SE.r_nah | Sie hält feierlich eine Zahnbürste hin. Der Faden ist kurz Paketschnur | — |
| 3 | SE.r_nah | Kinn hoch, ganz kleine Finger | — |
| 3.Knopf | BILD Knopf | **Knopfbild 2.5** mit Kinderfingern. Der Faden wird dünn | `plopp` leise |
| 3.zurück | SE.r_steg | Mama geht den ganzen Steg zurück, hinten wartet der Bus | `engine` leise |
| 4 | SE.r_steg | Nächster Morgen, gleiche Stelle, gleiches Kinn, Zahnpasta. Halten 0,3 s | mood `gemuetlich`; `chirp` |
| 5 | SE.r_nah | Dritter Morgen: der Deckel, auf der flachen Hand. **Halten 0,4 s** | `click` leise |
| 6 | SE.r_lager | Kleine Jule vor dem Zelt, putzt, zeigt mit der Bürste | — |
| 7 | SE.r_lager | DU, neben ihr, mit Schaum | mood `ruhig` |
| 7.Sonntag | SE.r_steg | Der leere Steg, Wasser, Nebel | — |
| 7.frei | SE.r_steg | Kamera steht. Niemand kommt. **Halten 0,6 s** | `splash` sehr leise |

### 12 dampfer · Teil B · Stimmung `gemuetlich`, Z2 bis 6 `spannung` leise, Z8 aus, ab Z10 `gross` leise
Größter Unsinn, kleinste Regung. DU ahnt nichts. Die orange Schnur zu Brandt wird armdick.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SE.h_steg | Derselbe Steg, heute. Dampfer am Ende, Pfeife, Leinen los | mood `gemuetlich`; `horn` |
| 1.neun | BILD Steguhr | Uhr 9:00 | `tick` |
| 1.Um#2 | SE.h_steg | DU kommt angelaufen, das Eis tropft. Uhr hinten 9:02, der Steg ist leer | — |
| 1.=da | SE.h_ruecken | Über DUs Schulter: der Dampfer, schon klein. Halten 0,3 s | `horn` fern |
| 2 | SE.h_see | Mitten auf dem See: Rauch kommt noch einmal, dann nicht mehr | mood `spannung`; `engine`, dann `fail` leise |
| 2.Wind | SE.h_see | Der Dampfer dreht sich langsam quer | `wind` |
| 2.Felsen | SE.h_fels | Schwarze Felsen im Vordergrund, dahinter kommt er seitlich näher | — |
| 2.siebenundzwanzig | BILD Reling | Kinder dicht an dicht an der Reling, mitten drin Brandt, der zählt sie | `whistle` leise |
| 2.Dein | SE.h_du | DU, Handy klingelt in der Tasche | `bell` leise |
| 3 | BILD Reling | Jule mit Handy, Wind im Haar, gelassen | — |
| 4 | SE.h_du | DU winkt, obwohl niemand es sehen kann | — |
| 5 | BILD Reling | Jule guckt über die Schulter. Ein Felsen gleitet ins Bild. **Halten 0,4 s** | `creak` |
| 6 | BILD Handgelenk | Orange: Paketschnur, Gartenschlauch, dick wie dein Arm | `creak`, `streng` leise |
| 6.So | SE.h_du | DU hebt den Arm, er ist schwer, guckt gerührt | — |
| 6.gewartet | SE.h_ruecken | Die Schnur geht übers Wasser bis zum Schiff. Halten 0,3 s | — |
| 7 | BILD Reling | Jule, fast fürsorglich | — |
| 7.Du | SE.h_fels | Nur noch ein Meter bis zum Felsen. Die Schnur strafft sich. Halten 0,4 s | `creak` |
| 8 | SE.h_ruecken | Nur dein Rücken, die Schultern, der See. **Halten 0,3 s** | mood `pause` |
| 9 | SE.h_wiese | Totale von weit weg. Winziges DU dreht sich um und geht nach links | — |
| 9+1.1 | SE.h_wiese | Es zieht einmal am Arm, geht weiter. Der Dampfer ruckt vom Felsen weg. **Halten 0,9 s, fast still** | `creak` fern |
| 10 | SE.h_wiese | DU läuft über die Wiese, pflückt eine Blume | mood `gross` leise |
| 10.hinter | SE.h_wiese | Kamera gleitet zurück: am ganzen Ende der Schnur der Dampfer, siebenundzwanzig Kinder winken | `horn` leise |
| 10.Dampfer | SE.h_see | Der Bug, eine kleine Welle davor, ein Schwan weicht aus. Halten 0,5 s | `splash` leise |
| 11 | SE.h_wiese | Ein Pferd auf der Weide sieht DU nach. Halten 0,3 s | `chirp` |
| 11+1.2 | SE.h_ufer | Der Dampfer liegt am Ufer. Brandt klettert von Bord und zeigt DU stumm zehn Finger | `thud` leise |

### 13 verlass · Teil B · Stimmung `kapelle`, ab Z7 `ruhig`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | MA.a_rat | Abend, Lichter an, der ganze Platz voll | mood `kapelle`; `applause` |
| 1.Du | MA.a_brunnen | DU auf dem Brunnenrand, nasse Schuhe, vier Schnüre | `splash` leise |
| 2 | MA.a_treppe | Bürgermeister auf der Treppe, tief bewegt | — |
| 2.hätte | MA.a_volk | Alle nicken und stellen es sich vor | `gasp` leise |
| 2.Zum | MA.a_treppe | Er zeigt mit beiden Armen auf DU | — |
| 2.kein#2 | MA.a_brunnen | DU nickt bescheiden | — |
| 3 | MA.a_volk | Dreihundert reißen die Arme hoch | `applause` |
| 3.Kein | MA.a_brunnen | Vorn schunkeln zwei im Takt, Brandt dirigiert mit der Pfeife | `applause`, `drum` |
| 3.Du | MA.a_brunnen | DU verbeugt sich, einmal nach jeder Seite | — |
| 4 | MA.a_jule | Jule neben dem Brunnen, Arme verschränkt | — |
| 5 | MA.a_jule | DU, strahlend. Halten 0,4 s | — |
| 6 | MA.a_volk | Schwenk über jubelnde Köpfe | mood `ruhig` |
| 6.Rathaustür | MA.a_rat | Ganz hinten an der Tür Mama, klein, unbewegt | — |
| 6.krempelt | MA.a_mama | Näher: Ärmel hoch, ein Finger tippt darauf | — |
| 6.tippt | BILD Stickerei | Finger auf den Stichen, zweimal. Halten 0,3 s | `tick` ×2 leise |
| 7 | MA.a_jule | DU ruft über alle Köpfe, beide Daumen hoch | — |
| 7.Versprochen | MA.a_rat | Mama guckt auf ihr Handgelenk | — |
| 8 | BILD Handgelenke | n 1, DUs linker Arm mit seinen drei Schnüren: Es passiert nichts. DU dreht die Hand um, als wäre sie auf der anderen Seite. **Halten 0,6 s** | mood `pause` |
| 9 | BILD Handgelenk | **Zupp**, müde, mit einem kleinen Knick: rot | `H.zupp` leise |
| 10 | MA.a_jule | Jule guckt der Schnur nach. **Halten 0,6 s** | — |

### 14 maentel · Teil C · Stimmung `gemuetlich`, Z5 bis 8 `froehlich`, Z9 aus, ab Z10 `traurig` sehr leise
Zwei Farben: Lampenlicht im Kindergarten, blaues Dunkel in der Garderobe. Niemand macht einen Vorwurf.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TH.t_ober | Donnerstagmorgen, Mama mit Kinn hoch, DU mit Ranzen | mood `gemuetlich` |
| 1.Du | BILD Knopf | **Knopfbild 2.5**, daneben ragt das Handy groß ins Bild | `plopp` leise |
| 1.Handy | TH.t_knopf | DUs Blick klebt am Handy, der Daumen wischt | `click` |
| 1.Finger | TH.t_knopf | Mama guckt auf die Hand, die es allein kann. Halten 0,3 s | — |
| 2 | KI.k1 | Kindergarten am Abend, bunte Girlande, die Uhr zeigt sechs. Ein graues Pferd auf vier Turnschuhen steht im Raum | mood `froehlich` |
| 2.Im | KI.sto7 | Das Pferd kratzt sich mit einem Turnschuh | `squeak` |
| 2.vorne | KI.sto4 | DUs Gesicht im Pferdemaul | — |
| 2.hinten | KI.sto7 | Hinten hebt sich der Stoff, Jules Gesicht | — |
| 3 | KI.sto4 | Jule, aus dem Hinterteil, sehr genau | — |
| 3.Krippenspiel | BILD Foto Krippe | Foto: ein Esel von hinten, zwei Zöpfe schauen heraus | `shutter` |
| 3.Klassenfoto | BILD Klassenfoto | Foto: alle Gesichter, ganz am Rand ein Ohr mit Ohrring. Halten 0,3 s | `shutter` |
| 4 | KI.sto7 | DU nimmt den Pferdekopf ab, Hand aufs Herz | — |
| 4+1.5 | BILD Handgelenk | **Zupp** ohne Wort: orange, nur dieser Arm im Bild | `H.zupp` |
| 5 | KI.sto7 | Jule hat den Kopf auf, bevor das Bild wechselt, und wiehert innerlich | `plopp` |
| 6 | BILD Handgelenk | Derselbe Arm, weiter oben: Rot, erst Paketschnur, dann Gartenschlauch. Es zieht. Uhr hinten zehn nach sechs | `creak` |
| 7 | KI.k1 | DU, zu der Schnur wie zu einem Hund. Halten 0,5 s | — |
| 8 | KI.sto7 | Jule galoppiert vorne, DU stolpert hinten nach. Uhr: sieben | — |
| 8.Flutsch | GA.a_mama | **Kurzer Gegenschnitt, 0,6 s**: Mama zwischen Mänteln, ihre Lippen bewegen sich ohne Ton | — |
| 8.Einfach | KI.sto7 | Rot ist weg. DU guckt auf den leeren Fleck am Arm | `H.flutsch` |
| 9 | KI.k1 | DU reißt den Arm hoch, sehr fröhlich. Halten 0,6 s | — |
| 10 | BILD Uhr | Zwölf Zahlen, Zeiger auf acht | mood `pause`; `tick` |
| 10.welche | KI.sto4 | DU nah, das Lächeln bleibt einen Moment zu lang stehen. **Halten 0,6 s** | — |
| 11 | GA.a_tot | Garderobe, dunkel bis auf eine Lampe. DU steht außer Atem am Rand, noch in Pferdehosen über dem Arm | mood `traurig` leise |
| 11.Mama | GA.a_gasse | Zwischen zwei Reihen Mänteln, auf dem kleinen Hocker: Mama | — |
| 11.Ärmel | GA.a_mama | Näher: der Ärmel noch hochgekrempelt | — |
| 12 | GA.a_du | DU, atemlos, hält das leere Gelenk hoch wie einen Beweis | — |
| 13 | GA.a_mama | Mama, leise. **Halten 0,9 s, kein Ton** | — |
| 14 | GA.a_ueber | Über DU: Mama nickt zu den Mänteln | — |
| 14.Mänteln | GA.a_gasse | Zwanzig Mäntel, alle ihr zugewandt | — |
| 15 | GA.a_du | DU | — |
| 16 | GA.a_gasse | Mama streicht einem Mantel den Kragen glatt | — |
| 16+1.1 | GA.a_tot | Totale: zwei kleine Figuren, viele leere Mäntel. **Halten 0,9 s** | — |

### 15 kueche · Teil C · Stimmung: Z1 `ruhig` sehr leise, ab Z3 aus bis zum Ende
Das leiseste Kapitel. Kamera steht fast immer. Nichts erklären, nichts dazutun.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KN.tot | Küche bei Nacht, nur die rote Lampe. Mama stellt zwei Tassen hin | mood `ruhig`; `click` ×2 leise |
| 1.Mama | KN.ueber | Über DU: Mama setzt sich, Uniform, Nadelkissen, offener Blick | — |
| 2 | KN.du | DU, ganz ernst, ohne das Handy | — |
| 2.Versprochen | KN.ueber | Mama nickt. Beide halten still. Halten 0,8 s | — |
| 3 | KN.du | DU senkt den Blick | mood `pause` |
| 3.Handgelenke | BILD Handgelenke | **Handgelenkbild 2.6**, n 2, genau dieselbe Einstellung wie in 04. **Halten 1,1 s** | — |
| 4 | BILD Handgelenke | Dieselbe Einstellung, unverändert. Eine Tasse dampft am Rand. **Halten 1,1 s** | — |
| 5 | KN.ueber | Mama, freundlich, als ginge es um den Bus. Halten 0,9 s | — |
| 6 | KN.tisch | Tischplatte: zwei Gelenke, zwei Tassen, dazwischen Platz | — |
| 6.Wasserkocher | KN.tot | Der Wasserkocher auf der Zeile zittert, dampft | `bubbles` leise |
| 6.klickt | KN.tot | Der Schalter springt. Dampf wird dünn. Halten 0,8 s | `click` |
| 7 | KN.ueber | Mama krempelt den Ärmel herunter, eine Falte nach der anderen | — |
| 7.Handgelenk | KN.tisch | Der Stoff geht bis über die Hand. Halten 0,6 s | — |
| 8 | KN.du | DU guckt auf den Stoff, sagt nichts | — |
| 8+1.0 | KN.tot | Totale, zwei am Tisch, die Lampe. **Halten 1,2 s** | — |

### 16 ehrenwort · Teil C · Stimmung `pause`, ab Z6 `schleich`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TU.n_tot | Flur, Nacht. DU im Schlafanzug auf dem Schuhhocker, unter der Tür ein warmer Lichtstreifen | mood `pause` |
| 1.vor | TU.n_du | DU nah, Kopf fast an der Tür. An ihm fünf Schnüre, eine davon geht unter der Tür durch | — |
| 2 | TU.n_du | DU, halblaut | — |
| 2.wirklich | BILD Handgelenke | n 1: nichts Neues. Halten 0,5 s | — |
| 3 | TU.n_du | Lauter, Hand auf der Brust | — |
| 4 | TU.n_tot | Noch lauter, er steht jetzt auf dem Hocker | `creak` leise |
| 4.Mit | TU.n_du | Er tippt auf eine Uhr, die er nicht trägt. Halten 0,7 s | — |
| 5 | TU.n_spalt | Lichtstreifen am Boden, zwei Schattenfüße gehen weg | — |
| 5.Licht | TU.n_spalt0 | Der Streifen geht aus. **Halten 0,9 s** | `click` leise |
| 6 | TU.n_du0 | DU setzt sich im Dunkeln hin, denkt praktisch | mood `schleich` |
| 6.Um | TU.n_tot0 | Er steht auf, Haltung wie auf einer Rathaustreppe | — |
| 6.Vorher | BILD Handgelenk | Vier Schnüre am linken Arm: orange, orange, gelb, orange. Am rechten der Faden, unbeachtet am Bildrand | `click` ×4 |

### 17 pferd · Teil C · Stimmung `schleich`, ab Z3 `froehlich`, Z14 und 15 `neugierig` leise
DU trägt jetzt `du12s`: graue Fellhosen, vier Meter Schweif. Der Schweif schleift immer nach und klemmt in jeder Ladentür. **DU merkt es nie, alle anderen immer.**

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TU.a_flur | Flur, sieben Uhr. Die Uniform hängt am Haken, oberster Knopf offen | mood `schleich`; `splash` leise |
| 1.Mama | TU.a_flur | Unter der Badtür Licht, Zahnputzgeräusch, ein Schatten | `bubbles` leise |
| 1.schleichst | TU.a_flur | DU auf Zehenspitzen an der Uniform vorbei, stoppt kurz vor dem Ärmel, geht weiter. Der Schweif streift den Knopf | `creak` leise |
| 1.schon | TU.a_innen | Die Wohnungstür schließt sich, der graue Faden läuft durch die Bürste nach | `door` leise |
| 2 | SR.t_haus | Auf der Straße: vorne ein müder Mensch, hinten ein Pferd | — |
| 2.Mit | SR.t_lang | Der Schweif, die Kamera fährt an ihm entlang, er hört nicht auf | `swish` |
| 2.Kordel | BILD Kordel | Vier Meter glatte, feste Kordel, ganz nah. Halten 0,3 s | — |
| 3 | KG.s_tot | Kindergarten mit Luftballons, Frau Becker auf der Leiter | mood `froehlich`; `balloon` |
| 4 | KG.s_oskar | DU breitet die Arme aus, Hinterteil wackelt | `tada` leise |
| 5 | KG.s_oskar | Oskar geht einmal herum, prüft Schweif, Hufe, Naht | `click` ×2 |
| 5.hält | BILD Einladung | Gemalte Einladung: ein Pferd und eine Uhr auf elf | `paper` |
| 5.elf | KG.s_oskar | Oskar zeigt auf die Uhr im Fenster: zwanzig nach sieben. Halten 0,3 s | `tick` |
| 6 | KG.s_oskar | DU hockt sich hin, macht ihm ein Angebot | — |
| 7 | KG.s_oskar | Oskar schüttelt den Kopf, der Lolli schwingt in Gegenrichtung mit. Halten 0,3 s | `squeak` leise |
| 8 | KG.s_becker | Neben der Rutsche steht Jule, Pferdekopf auf, sie steht einfach da | — |
| 9 | KG.s_becker | DU flüstert ihr ins Pferdeohr | — |
| 10 | KG.s_becker | Jule hebt den Kopf ab, verschwitzt, sofort bereit. Halten 0,3 s | `plopp` |
| 11 | KG.s_tot | Alle gucken auf DUs Hinterteil. DU auch. **Halten 0,4 s** | — |
| 12 | KG.s_weg | Fahrt rückwärts: DU rennt nach links aus dem Bild, die Schnüre laufen mit | `whoosh` leise |
| 12.Bis | KG.s_rutsche | Oskar, Jule, Becker winken friedlich, ihre Schnüre sind dünn | — |
| 12.rennst | SR.t_lang | DU galoppiert die Ladenstraße entlang, ein Rad mit Brandt fährt daneben | `bell` leise |
| 12.Im | SR.t_tuer1 | Laden eins. Hinter der Scheibe schüttelt jemand den Kopf | `ding` |
| 12.Schnüre | BILD Ladenschild | Schild mit durchgestrichener Garnrolle, darunter viele Hände mit Schnüren dran (**kein Satz**) | — |
| 12.Haben | SR.t_tuer1 | DU geht weiter, die Tür fällt auf den Schweif | `knock`, `creak` |
| 13 | SR.t_tuer2 | Dasselbe beim Friseur, der Friseur zieht am Schweif und staunt | `ding`, `knock` |
| 13.auch | SR.t_tuer3 | **Sechs Türen im Stakkato** (`t_tuer3` bis `t_tuer8`, je 0,25 bis 0,3 s in einem Shot-Block): jedes Mal klemmt er, jedes Mal ein anderes Verkäufergesicht | `ding` ×3, `knock` ×3 |
| 13.Dein | SR.t_tuer8 | DU zieht, ohne sich umzudrehen. Der Verkäufer zeigt auf vier Meter beste Kordel. DU schüttelt den Kopf: Leine sucht er. Halten 0,3 s | `boing` |
| 14 | BILD Handy | Anruferbild Mama: ein Nadelkissen | mood `neugierig` leise; `bell` |
| 14.Du | SR.t_lang | DU guckt hin, steckt es weg, nickt sich zu | — |
| 15 | BILD Handy | Noch einmal dasselbe Bild. Halten 0,5 s | `bell` leiser |

### 18 knoten · Teil C · Stimmung `gemuetlich` bis Z1, dann `pause`, ab Z4 `spannung` leise, ab Z7 aus
Erste Wendung. Ab Z6 so wenig Bewegung wie möglich. Der Faden ist hier zum ersten Mal unübersehbar.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | BH.t_laden | Kleiner Bahnhofsladen, DU rein und raus, Bahnhofsuhr zehn nach zehn | mood `gemuetlich`; `ding` |
| 1.Auch | BH.t_laden | Tür fällt auf den Schweif. DU guckt in seine leeren Hände | `knock` |
| 2 | BH.t_knoten | Ein kleiner Ruck am rechten Arm. Halten 0,3 s | mood `pause`; `creak` leise |
| 3 | BILD Handgelenk | Linker Arm: orange, orange. Beide hängen locker | — |
| 3.Es | BH.t_knoten | DU hebt den anderen Arm, langsam. **Halten 0,6 s** | — |
| 4 | BILD Handgelenk | Grau, dünn, dann Paketschnur, die Farbe kommt | mood `spannung` leise; `creak` |
| 4.Paketschnur | BILD Handgelenk | Gleiche Einstellung, dicker, grünlich | `creak` |
| 4.Gartenschlauch | BH.t_weg | Die Schnur liegt als leuchtende Linie den ganzen Bahnsteig entlang nach rechts | `streng` leise |
| 4.Knallgrün | BH.t_knoten | Grün spiegelt sich in DUs Gesicht. Halten 0,4 s | — |
| 5 | BH.t_knoten | DU dreht das Handgelenk zu sich | — |
| 5.ersten | BILD Handgelenk | Langsam heran: die Fluse von früher, jetzt groß, noch von der Hand halb verdeckt | — |
| 5.Handgelenk | BH.t_knoten | DU hält die Luft an. Halten 0,5 s | — |
| 6 | BILD Handgelenk | Er dreht die Hand auf. **Halten 0,5 s** | mood `pause` |
| 7 | BILD Handgelenk | **Ein Knoten**, groß, schief gebunden wie von einem Kind. Nichts bewegt sich. **Halten 1,0 s** | — |
| 8 | BH.t_knoten | DU, sehr sachlich, die Pferdebeine dabei im Bild. Halten 0,5 s | — |
| 9 | BH.t_knoten | DU guckt an der Schnur entlang | — |
| 9.Seit | BH.t_weg | Die grüne Linie bis zum Ende des Bahnsteigs, daneben klein DU. **Halten 1,0 s** | — |

### 19 zurueck · Teil C · Stimmung `neugierig`, ab Z3 `froehlich`, ab Z7 `spannung` leise
**Der Heimweg läuft immer von links nach rechts.** Alles, was an der Grünen hängt, kommt mit.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | BH.t_weg | DU läuft der Schnur nach, der Arm voraus | mood `neugierig` |
| 1.Sie | SR.t_lang | Ladenstraße: DU trabt, die Schnur zieht im genau passenden Tempo | — |
| 1.gerade | SR.t_lang | DU wird langsamer, sie auch. Er merkt es und wird wieder schneller. Halten 0,3 s | — |
| 2 | SR.t_tuer2 | Friseur: acht Handtücher rutschen von der Stange auf die Schnur | `flap` |
| 2.Bäcker | SR.t_tuer3 | Bäcker: sieben Brezeln fädeln sich auf, der Bäcker zählt mit | `plopp` ×3 |
| 2.Die | SR.t_lang | Alles in einer Reihe hinter DU: Handtücher, Brezeln, Schweif | — |
| 2.Neben | SR.t_lang | Brandt auf dem Rad, freihändig, Stoppuhr, an ihm die orange Schnur | `bell` |
| 2.Mit#2 | SR.t_nah | Brandt nah, bläst | `whistle` |
| 3 | SR.t_nah | Brandt; Einblendung „3900 m“, springt auf „4000 m“ | `tick` ×3 |
| 3.Zählt | SR.t_lang | Orange saust ein, Brandt fährt kurz freihändig jubelnd weiter und biegt ab. Halten 0,4 s | `H.flutsch`, `ding` |
| 4 | BILD Uhr | Uhr 10:38 | `tick` |
| 4.Kindergarten | KG.s_tot | Fest: Ballons, neun Kinder in einer Reihe, jedes mit Becher | mood `froehlich` |
| 4.Pferd | KG.s_oskar | Jule als Vorderteil. Hinten hängt der Stoff leer herunter. Halten 0,4 s | — |
| 5 | KG.s_oskar | Jule hebt den Pferdekopf an, sehr genau | — |
| 6 | KG.s_becker | Becker hält nasse Hemdchen hoch, voller Kakao | `drip` |
| 6.Neun | KG.s_becker | Näher: neun Hemdchen, neun Flecken, ihre Schlaufe wird dicker. Halten 0,4 s | `creak` leise |
| 7 | BILD Handgelenk | Linker Arm: drei Schnüre, alle enden hier | mood `spannung` leise |
| 7.Die | KG.s_weg | Die grüne läuft durch die Kinder, durch das Tor, nach rechts weiter. Halten 0,6 s | — |
| 8 | KG.s_weg | DU auch. Er geht einfach. Halten 0,4 s | — |
| 9 | KG.s_rutsche | Oskar, Jule und Becker sehen ihm nach, drei Schnüre rollen sich ab | — |
| 9.Nach | KG.s_rutsche | Die drei straffen sich. Alle drei greifen gleichzeitig nach der Rutsche. Halten 0,5 s | `creak`, `streng` |

### 20 nebenan · Teil C · Stimmung `spannung` leise, Z3 `pause`, Z6 bis 8 aus, ab Z10 `gemuetlich` leise
Komisch und eng. Die Brezel ist wichtiger als alles andere. Ab Z4 gilt Kulisse TU: Treppenhaus links, Flur rechts.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SR.t_ecke | Die grüne Schnur biegt in deine Straße, DU hinterher, Brezeln hüpfen | mood `spannung` leise |
| 1.Durch | TH.t_haus | Durch die Haustür, die von selbst aufschwingt. DU stemmt sich gegen drei Schnüre | `creak` |
| 1.Treppe | TH.t_tot | Die Treppe hoch, Stufe für Stufe, grün voraus, bunt hinterher | `thud` ×2 |
| 2 | TH.t_ober | Vor der Wohnungstür. Die Schnur geht hinein | — |
| 2.Durch | BILD Schlitz | Der Messingschlitz, die Bürste, die dicke grüne Schnur darin. **Halten 0,7 s** | `swish` leise |
| 3 | TH.t_oberr | DU liest das eigene Klingelschild, guckt die Tür an wie eine fremde. Halten 0,4 s | mood `pause` |
| 4 | BILD Uhr | Uhr 10:46 | `tick` |
| 4.Drei | TU.a_aussen | Drei Schnüre, dick wie Gartenschläuche, die Treppe hinunter | mood `spannung` leise; `creak` |
| 4.Im | KG.s_rutsche | Gegenschnitt: Oskar, Jule, Becker waagerecht an der Rutsche, Becker hält den Korb fest | `streng` |
| 4.Du | TU.a_aussen | DU waagerecht an der Klinke, wie ein Fähnchen | `streng` |
| 4.Schuhe | TU.a_aussen | Näher: Sohlen suchen die Türmatte, erreichen sie nicht | `squeak` |
| 5 | TU.a_aussen | Das Handy leuchtet in der Tasche, Anruferbild Jule | `bell` |
| 5.Diesmal | TU.s_links | DU sieht hin, wirklich willig | — |
| 5.Finger | BILD Finger | Zehn Finger um eine Klinke. Halten 0,3 s | `bell` leiser |
| 6 | TU.s_schlitz | Die Brezel kommt an der Schnur gerutscht und verschwindet in der Bürste. Halten 0,3 s | mood `pause`; `plopp` |
| 7 | TU.a_innen | **Nur ihre Stimme**, von innen der Schlitz, eine Brezel hängt im Flur. Halten 0,6 s | — |
| 8 | TU.s_links | DU, Kopf an der Tür | — |
| 9 | TU.a_innen | Mamas Hand hält die Brezel, vom Rest nur Schulter und Rücken. Halten 0,3 s | — |
| 10 | TU.s_links | DU, freundlich, waagerecht. Halten 0,4 s | mood `gemuetlich` leise |
| 11 | TU.a_innen | Mama drückt die Klinke, die Tür geht einen Fingerbreit auf | `click` |
| 11.Drei | TU.a_aussen | Drei Schnüre rucken, die Tür knallt wieder zu | `knock`, `streng` |
| 12 | TU.a_innen | Mama, zur Tür | — |
| 13 | TU.s_links | DU. Halten 0,4 s | — |
| 14 | TU.s_links | DU, präzise | — |
| 14.Becker | KG.s_rutsche | Drei Leute waagerecht, Becker nickt freundlich. **Halten 0,6 s** | `creak` leise |

### 21 schlitz · Teil D · Stimmung `pause` bis Z7, Z8 bis 14 `ruhig` sehr leise, Z15 bis 17 `neugierig` leise, ab Z18 `pause`
Höhepunkt der Wahrheit. Fast nur drei Einstellungen: Schlitz, DU links, Mama rechts. Die Rückblicke zeigen **nur Mamas Kinn und deine Finger**, sonst nichts. DU hängt von Z1 bis Z14 weiter waagerecht an der Klinke, aber das Bild macht keinen Witz mehr daraus.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TU.a_aussen | DU zieht sich an der Klinke heran, Auge an die Bürste | mood `pause`; `streng` leise |
| 1.Mama | BILD Schlitz | Blick durch den Schlitz (`blick: 'innen'`): Messingrahmen oben und unten, dazwischen Kirschrot und Goldknöpfe | — |
| 1.Da | BILD Schlitz | Die Uniform dreht sich, ein Handgelenk kommt ins Bild. Das Nadelkissen fehlt | — |
| 1.sitzt | BILD Schlitz | Eine Schlaufe, fingerdick, liegt eng am Gelenk. **Halten 0,5 s** | — |
| 2 | BILD Schlitz | Gleiche Einstellung, näher (`cam` 1.15), die Farbe leuchtet auf dem Messing. **Halten 0,8 s** | — |
| 3 | TU.s_links | DU nah, flüstert beinahe | — |
| 4 | TU.s_rechts | Mama kniet sich an den Schlitz, schüttelt den Kopf | — |
| 4.deine | TU.s_schlitz | Beide im Bild, dazwischen die Tür, die Grüne geht in der Mitte durch | — |
| 4.andere | TU.s_rechts | Mama hebt ihr Handgelenk ein wenig, fast entschuldigend. Halten 0,7 s | — |
| 5 | TU.s_links | DU, das Gesicht wird klein | — |
| 6 | TU.s_rechts | Mama, sofort | — |
| 7 | TU.s_rechts | Dieselbe Einstellung, sie sagt es schnell und praktisch | — |
| 7+0.8 | TU.s_links | DU rechnet nach. Nichts bewegt sich außer den Augen. **Halten 1,1 s, kein Ton** | — |
| 8 | TU.s_hocker | Der Schuhhocker rutscht über die Dielen vor den Schlitz | mood `ruhig`; `skid` sehr leise |
| 8.setzt | TU.s_tot | Totale des Schnitts: links DU waagerecht, rechts Mama auf dem Hocker, der Schlitz genau in der Mitte | — |
| 8.Dann | TU.s_rechts | Sie hebt das Kinn, langsam. Halten 0,6 s | — |
| 9 | BILD Knopf | **Knopfbild 2.5**: Kragen offen, keine Finger da. **Halten 0,9 s** | — |
| 10 | BILD Knopf | Rückblick, `ort: 'markt'`: deine drei freien Finger, rote Schnur am Rand | `tick` leise |
| 10.Links | TU.s_links | DU erinnert sich, Augen gehen nach links, nach rechts | — |
| 10.Und | BILD Knopf | Rückblick Markt: Mamas Kinn hebt sich ins Bild. Halten 0,5 s | — |
| 11 | BILD Knopf | Rückblick, `ort: 'steg'`: Kinderfinger, dreimal dasselbe Bild, dreimal anderes Morgenlicht | `plopp` ×3 sehr leise |
| 11.Und | BILD Steg leer | Gleicher Ausschnitt, nur Nebel, kein Kragen. Halten 0,5 s | — |
| 12 | BILD Knopf | Rückblick, `ort: 'treppe'`: deine Finger, im Vordergrund ein Handy | — |
| 12.allein | TU.s_links | DU guckt auf seine Finger an der Klinke. Halten 0,7 s | — |
| 13 | TU.s_links | DU, wirklich verwundert | — |
| 14 | TU.s_rechts | Mama, ohne Vorwurf, ein kleines Schulterzucken | — |
| 14+1.2 | TU.s_schlitz | Beide Köpfe an derselben Tür. **Halten 0,9 s** | — |
| 15 | GA.t_erst | Rückblende, warm: Garderobe, Mama jung (`mamaj`), Uniform mit Bügelfalten, noch kein Nadelkissen | mood `neugierig` leise |
| 15.Meine | BILD Knopf | `wer: 'mamaj'`: ihre eigenen Finger zittern am Loch vorbei | `shiver` |
| 15.Knopf | GA.t_erst | An der Theke warten schon drei Leute, die gucken höflich weg | — |
| 15.absagen | GA.t_erst | Sie greift nach ihrem Mantel | — |
| 16 | GA.t_erst | Unter der Theke kommt DU mit vier (`du4`) hervor | `pop` leise |
| 16.Vier | BILD Schuh | Ein Schuh, eine Ringelsocke. Halten 0,3 s | — |
| 16.Machst | BILD Knopf | `wer: 'mamaj'`, `finger: 'klein'`: ganz kleine Finger, **falsches Loch** | `plopp` |
| 16.Den#2 | GA.t_erst | Beide auf Augenhöhe, `du4` sehr ernst. Mama hört auf zu zittern | — |
| 17 | BILD Handgelenk | **Zupp**: knallgrün, einen Moment dick, dann Nähgarn und grau. Halten 0,6 s | `H.zupp` |
| 18 | TU.s_links | DU, es klingt nach einem Witz und ist keiner | mood `pause` |
| 19 | TU.s_rechts | Mama nah, lächelt nicht einmal besonders. **Halten 0,9 s** | — |
| 20 | TU.s_links | DU, eine halbe Empörung | — |
| 21 | TU.s_rechts | Mama, freundlich endgültig | — |
| 22 | TU.s_rechts | Sie streicht die Grüne glatt | — |
| 23 | TU.s_rechts | Trocken, fast lachend | — |
| 23+0.9 | TU.s_schlitz | Beide müssen kurz grinsen, jeder auf seiner Seite. **Halten 0,9 s** | — |

### 22 loslassen · Teil D · Stimmung Z1 bis 7 `spannung` leise, Z8 bis 20 `ruhig`, Z21 bis 25 aus, ab Z26 `froehlich`
Die Hände sind die Hauptfigur. `BILD Schlitznah` ist **ein** gemeinsames Bild mit Tür, Armen, Kragen, Bürste.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TU.s_hocker | Mamas Hände auf ihren Knien, zittern. Halten 0,4 s | mood `spannung`; `shiver` leise |
| 2 | TU.s_links | DU guckt auf die Klinke, dann auf den Schlitz | — |
| 3 | BILD Schlitznah | Ein Arm in Petrol kommt durch die Bürste | `swish` |
| 3.Mama | TU.s_rechts | Mama packt das Handgelenk mit beiden Händen | `thud` leise |
| 3.Dann | BILD Schlitznah | Der zweite Arm | `swish` |
| 3.Drei | TU.a_aussen | Außen: DU steckt bis zu den Schultern in der Tür, die Beine wehen treppab | `streng` |
| 3.stemmt | TU.s_tot | Schnitt: links reißt es, rechts Mama auf dem Hocker, beide Füße gegen die Tür. Halten 0,3 s | `creak` |
| 4 | TU.s_rechts | Mamas Hände um deine Gelenke, ganz ruhig | — |
| 4.Ihre | BILD Schlitznah | Nah: vier Hände, kein Zittern. Halten 0,5 s | — |
| 5 | TU.s_links | DU, höflich, Wange an der Tür. **Gleiche Melodie wie Frau Becker in 01**, gleiche Kopfhaltung | — |
| 5+1.0 | TU.s_rechts | Mama rutscht auf dem Hocker ein Stück höher | `squeak` leise |
| 6 | BILD Schlitznah | Finger tasten: Knopf. Dann: Loch. Daneben gibt es ein zweites Loch | — |
| 6.Blind | TU.s_links | DU, Augen zu, Zungenspitze im Mundwinkel | — |
| 6.Tür | TU.s_tot | Schnitt: Tür in der Mitte, alles zieht | `streng` leise |
| 6.Pferdeschweif | TH.t_tot | Treppenhaus: vier Meter Schweif wehen die Stufen hinunter. Halten 0,4 s | `flap` |
| 7 | BILD Schlitznah | Der Knopf rutscht durch. **Halten 0,6 s** | `plopp` |
| 8 | TU.s_schlitz | Die Grüne im Schlitz, dick | mood `ruhig` |
| 8.Paketschnur | BILD Handgelenk | Sie wird schmal | `swish` leise |
| 8.Nähgarn | BILD Handgelenk | Grau, dünn, wie in 03. Halten 0,6 s | — |
| 9 | TU.s_rechts | Mama schielt auf ihren Kragen, trocken | — |
| 10 | TU.s_links | DU, sofort bereit | — |
| 11 | TU.s_rechts | Mama, Lächeln, **bricht mitten im Wort ab**, dieselbe Hand am Mund wie in 10. **Halten 0,7 s** | — |
| 12 | TU.s_rechts | Dieselbe Einstellung, leiser. Halten 0,5 s | — |
| 13 | TU.s_links | DU, fragt wirklich | — |
| 14 | TU.s_rechts | Mama, scheu, guckt auf den Faden. **Halten 0,9 s** | — |
| 15 | TU.s_links | DU, der Groschen fällt | — |
| 16 | TU.s_rechts | Mama, fast beleidigt. Halten 0,5 s | — |
| 17 | TU.s_links | DU, einladend, genau ihre Worte | — |
| 18 | TU.s_schlitz | Mama beugt sich an den Schlitz, DU dreht das Ohr hin. Die Bürste zittert von ihrem Atem. Kein Laut. Halten 0,7 s | — |
| 19 | BILD Handgelenk | **Zupp**: zweites grünes Nähgarn, **Knoten bei Mama, Schlaufe bei dir** (dein linkes Gelenk). Halten 0,4 s | `H.zupp` heller |
| 20 | TU.s_links | DU, leise stolz. **Halten 0,8 s** | — |
| 21 | BILD Uhr | Uhr 10:52 | mood `pause`; `tick` |
| 21.Solange | TU.s_tot | Schnitt: Sie hält ihn, und er hält ihr damit die Tür zu | `streng` leise |
| 22 | TU.s_rechts | Mama, ganz klein. Halten 0,5 s | — |
| 23 | TU.s_links | DU macht den Mund auf. Man erwartet das Wort | — |
| 23.Und | TU.s_links | Gleiche Einstellung. Mund zu. **Halten 0,5 s** | — |
| 24 | TU.s_links | DU, ruhig, zum ersten Mal. **Halten 0,6 s** | — |
| 25 | BILD Schlitznah | Ihre Hände um deine Gelenke | — |
| 25.Dann | BILD Schlitznah | Sie gehen auf. **Halten 0,5 s** | — |
| 26 | TH.t_flug | DU fliegt waagerecht die Treppe hinunter, Schweif hinterher | mood `froehlich`; `whoosh` |
| 26.durch | TH.t_haus | Durch die Haustür, die genau im richtigen Moment aufklappt | `door`, `whoosh2` |
| 27 | TU.o_tuer | Oben: Die Wohnungstür geht auf, Licht aus dem Flur | `creak` leise |
| 27.Mama | TU.o_schuh | Nur Schuhe und Schwelle. Ein Schritt. Halten 0,4 s | mood `ruhig` |
| 28 | TU.o_tuer | Mama steht im Treppenhaus, Knopf schief, guckt die Treppe hinunter. **Halten 0,9 s** | — |

### 23 elf · Teil D · Stimmung `froehlich`, Z11 bis 17 `ruhig`, Z18 aus, ab Z19 `gross`, ab Z22 `ruhig`
Alles aus der Folge kommt zusammen. Bis Z10 Tempo, ab Z11 steht die Kamera meist. Jule im Pferdekopf vorn, DU hinten, Oskar obenauf: Reihenfolge nie vertauschen, das Pferd läuft **von links nach rechts**, auf dem Markt auf die Treppe zu (nach links).

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KG.s_sand | DU landet bäuchlings im Sandkasten, Sand rieselt aus seinem Haar | mood `froehlich`; `thud`, `snow` |
| 1.Noch | BILD Uhr | Uhr 10:54 | `tick` |
| 2 | KG.s_sand | Jule mit Pferdekopf beugt sich ins Bild | — |
| 3 | KG.s_sand | DU guckt drei Schnüre entlang: Oskar, Jule, Frau Becker | — |
| 3.Am | SE.h_wiese | Ein Bild lang: das Kind auf der Wiese, der Dampfer hinterher | `horn` leise |
| 4 | KG.s_sand | DU steht auf, Sand fällt, Arm zum Tor | — |
| 4.Wer | KG.s_becker | Er geht einen Schritt auf die drei zu: Alle drei Schnüre werden **sofort locker** | `boing` leise |
| 5 | KG.s_oskar | Oskar nickt. Der Lolli kippt mit. Halten 0,3 s | — |
| 6 | SR.t_lang | Ein ganzes Pferd trabt die Ladenstraße entlang, vor acht Ladentüren stehen acht Verkäufer | `drum` leise |
| 6.Vorne | SR.t_nah | Nacheinander am Pferd entlang: Jule | — |
| 6.hinten | SR.t_nah | DU, gebückt, vergnügt, ein Auge aus dem Stoff | — |
| 6.oben | SR.t_lang | Oskar obenauf, Lolli wie ein Zepter | — |
| 7 | SR.t_nah | Jule reißt den Pferdekopf hoch, **zum ersten Mal laut** | — |
| 8 | BILD Handgelenk | Orange „vorne“ saust ein. Halten 0,3 s | `H.flutsch` |
| 9 | SR.t_lang | Neun Kinder am Schweif, wie an einem Geländer, Frau Becker am Ende mit dem Korb | `laugh` |
| 9.jeder | SR.t_ecke | An der Ecke: ein Kind steigt ab, ein anderes auf | `hop` |
| 9.Bei | SR.t_quer | Oskars Vater, neun Schnüre sausen ein, er wird bei jeder ein Stück gerader | `H.flutsch` ×3 |
| 9.neunmal | SR.t_quer | Er reibt sich die Handgelenke, hüpft einmal. Halten 0,3 s | `H.flutsch` ×2 |
| 10 | BILD Turmuhr | Punkt elf | `bell` |
| 10.Rathaustreppe | MA.f_tot | Voller Platz, Wimpel. Das Pferd kommt vor der Treppe zum Stehen | `applause` leise |
| 10.klopft | MA.f_pferd | Oskar klopft auf den Pferdehals, ernst wie ein Kunde. Seine Schnur saust ein | `thud` ×2 leise, `H.flutsch` |
| 11 | MA.f_mama | Mama oben auf der Treppe, Blatt gibt es keins. Der Knopf sitzt schief. Halten 0,3 s | mood `ruhig` |
| 12 | MA.f_mama | Bürgermeister daneben, diskret, Hand vor dem Schnauzbart | — |
| 13 | BILD Knopf | `sitz: 'schief'`, ihre Hand legt sich kurz darüber | — |
| 13+1.0 | MA.f_mama | Der Bürgermeister nickt, versteht nichts. Halten 0,4 s | — |
| 14 | MA.f_mama | Sie krempelt den Ärmel herunter. Sie braucht die Stickerei nicht. Halten 0,3 s | — |
| 15 | MA.f_ueber | Über ihre Schulter: der ganze Platz, ganz vorn das Pferd | — |
| 16 | MA.f_mama | Mama nah, leise und sicher, **derselbe Ausdruck wie beim Bräutigam in 08** | — |
| 16.dem | MA.f_pferd | DUs Kopf kommt hinten aus dem Pferd. Halten 0,5 s | — |
| 17 | MA.f_mama | Mama. **Halten 0,8 s, nichts bewegt sich** | — |
| 18 | BILD Handgelenke | **Handgelenkbild 2.6**, n 300, genau wie in 04. **Halten 1,0 s** | mood `pause` |
| 19 | BILD Handgelenke | **Zupp**: ein einziges Gelenk bekommt eine Schlaufe, knallgrün. Halten 0,5 s | `H.zupp` |
| 20 | MA.f_volk | In der Menge der Bräutigam, die Braut noch immer auf dem Arm, auf seinem Gelenk jetzt zwei grüne. Halten 0,3 s | mood `gross` |
| 21 | MA.f_ueber | Eine, zwei, drei grüne Linien aus der Menge zu Mama | `H.zupp` ×3, jedes höher |
| 21.Dann | MA.f_linie | Hunderte über alle Köpfe, ein grünes Zelt über dem Platz. Halten 0,5 s | `magic` leise |
| 22 | MA.f_linie | Eine ist ein paar Töne heller | mood `ruhig` |
| 22.Sie | MA.f_linie | Kamera folgt ihr über die Köpfe, langsam, nach unten | — |
| 22.hinteren | MA.f_pferd | Sie endet am Hinterteil des Pferdes. **Halten 0,5 s** | — |
| 23 | MA.f_pferd | Frau Becker beugt sich zum Pferd, besorgt, Taschentuch schon in der Hand. Halten 0,4 s | — |
| 24 | MA.f_pferd | Jule, vorn, ganz sachlich. **Halten 1,1 s**; das Hinterteil zieht einmal die Nase hoch | `heart` sehr leise |

### 24 epilog · Teil D · Stimmung `gemuetlich`, Z5 `ruhig`, ab Z6 `froehlich`, ab Z10 `gemuetlich`, Schluss `ende`
Sechs kleine Bilder und dann noch einmal die Treppe. DU ohne Pferdehosen (`du12`), an ihm nur noch zwei graue Fäden.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SR.t_hofn | DU reicht Frau Becker feierlich vier Meter Schweif | mood `gemuetlich` |
| 1.Flutsch | BILD Handgelenk | Gelb saust ein | `H.flutsch` |
| 1.Ab | SR.t_hof | Zwischen den Pfosten hängt der Schweif, am einen Ende noch der Pferdekopf, daran Hemden und Socken. Halten 0,4 s | `flap` leise |
| 2 | MA.t_kiosk | Sonntag, Rosi auf dem Seil, neben ihr sitzen fünf weitere Leute wie auf einer Bank | `chirp` |
| 2.Eine | BILD Handgelenk | Ihr linkes Gelenk: ein grünes Haar und ein Baumstamm | — |
| 2.Bürgermeister | MA.t_rosi | Er kommt mit zwei Bechern, sie klopft auf das Seil | `thud` leise |
| 3 | MA.t_rosi | Rosi, ganz ruhig, guckt ihn an. **Halten 0,4 s** | — |
| 4 | MA.t_kiosk | Das Seil saust unter allen weg, den ganzen Platz entlang | `H.flutsch` groß, `rumble` |
| 4.Sechs | MA.t_kiosk | Sechs Leute auf dem Pflaster, alle noch mit gerader Haltung. Halten 0,3 s | `thud` ×3 |
| 5 | MA.t_rosi | Montag, gleiche Stelle, nur ein Klappstuhl mehr. Er kommt, zwei Becher, geht zum ersten Mal ganz leicht | mood `ruhig` |
| 5.trotzdem | MA.t_rosi | Er setzt sich. Sie rückt keinen Zentimeter mehr weg. **Halten 0,5 s** | `sip` leise |
| 6 | TH.t_haus | Dienstag. Rohrbach in der Haustür | mood `froehlich`; `creak` |
| 6.Wirklich | BILD Kalender | Abreißkalender: Dienstag, dick eingekreist | `paper` |
| 6.Mit | SR.t_haus | Draußen: sieben Kunden an einem Arm, wie Hunde beim Ausführen | `streng` leise |
| 7 | TH.t_boden | Rohrbach nimmt die Mütze ab und kniet vor der Fliese | — |
| 7.Ich#2 | TH.t_haus | Er steht auf, größer als vorher. Halten 0,5 s | — |
| 8 | SR.t_haus | Sieben Leute gucken sich an, zucken die Schultern | — |
| 8+1.4 | BILD Handgelenk | **Siebenmal Flutsch** ohne Wort, zuletzt zwei leere Gelenke. Halten 0,4 s | `H.flutsch` ×7, jedes höher |
| 9 | TH.t_haus | Die Haustür klappt, geht wieder auf | `creak`, `knock` |
| 9.Aber | TH.t_boden | Neue Fliesen (Boden `schoen`), ein Teppich aus Farben, Rohrbach pustet darüber | — |
| 10 | TH.t_ober | Oben vor der Wohnungstür: Mama hebt das Kinn. Zwischen euch zwei graue Fäden | mood `gemuetlich` |
| 10.Du | BILD Knopf | **Knopfbild 2.5**, richtiges Loch | `plopp` |
| 10.Diesmal | TH.t_knopf | DU guckt hin. Das Handy bleibt in der Tasche. Halten 0,6 s | — |
| 11 | TH.t_knopf | Mama, ganz nebenbei | — |
| 12 | TH.t_oberr | DU holt Luft, der Mund formt schon ein K | — |
| 12.Und | TH.t_oberr | Mund zu. Blick nach oben, nach rechts, auf das Handgelenk. Halten 0,5 s | — |
| 13 | TH.t_oberr | DU, sehr vorsichtig. **Halten 0,7 s** | — |
| 14 | BILD Handgelenk | **Zupp**: orange. **Halten 0,4 s** | `H.zupp` |
| 14+0.6 | TH.t_knopf | Beide gucken auf die Schnur, gleich überrascht. Halten 0,4 s | — |
| 15 | TH.t_oberr | DU, empört wie in 06, diesmal mit Vergnügen | — |
| 16 | TH.t_ober | Mama geht schon die Treppe hinunter, ohne sich umzudrehen | mood `ende` |
| 16+1.3 | TH.t_tot | Die orange Schnur zieht ihn ein kleines Stück hinterher. **Halten 1,2 s**, dann `fade` | `creak` leise |

---

## 5. Hinweise und Fallen (aus den Folgen 5 bis 7)

**Kamera und Schnitt**
1. Rund 600 Einstellungen, Median mit Platzhalterstimmen 1,7 s, erlaubt .8 bis 4 s (Stakkato in 17 ausgenommen). Nicht weiter zerteilen. Ist eine Einstellung mit echter Stimme länger als 4 s, `k.cam` oder Weganteil ändern, nicht den Anker verschieben. Ist sie unter .8 s, mit der nächsten zusammenlegen.
2. Zwei Shots hintereinander auf derselben Fahrt nur mit deutlich anderer Größe (`k.cam` bis 1,2), anderem Weganteil oder anderer Person. In 15, 18, 21, 22 ist die Wiederholung gewollt.
3. Höchstens ein Viertel frontal. Frontal gedacht sind nur die bildfüllenden Bilder, `TU.s_tot`, `TU.s_schlitz` und der Aufruf in 04. Sonst dreht sich jede Figur 20 bis 70 Grad weg.
4. Etwa zwei Fünftel der Shots stehen (`k.weg(.5)`), in Pointen immer. Kamera nie steiler als 35 Grad von oben, nie unter z .4.
5. Erster Shot jedes Kapitels: harter Schnitt, ohne Vorwissen verständlich. `fade` nur ganz am Ende von 24.
6. Pose bei t 0 steht schon, Bewegungen beginnen frühestens bei .15 s. Lidschläge nicht auf Schnitte legen.
7. Wortsuche nimmt Wortanfänge: „Ein“ trifft auch „Einmal“, „Da“ auch „Dann“. Genau: `'=Da'`, zweites Vorkommen: `#2`. Nach dem Einsetzen der echten Stimmen `check` für jedes Kapitel erneut laufen lassen; bricht ein Anker, ist fast immer das Wort anders zerlegt.

**Figuren**
8. Abstände: 2,0 bis 2,3 m nah, 2,8 bis 3,2 m halbnah, 4 bis 5 m ganz, ab 6 m Totale. Köpfe sind .75 m breit: mindestens .9 m zwischen zwei Figuren. Schulterblick 1,7 m entfernt, .95 m seitlich, `weich: 3`.
9. `arms: 'palm'` verdeckt im Profil das Gesicht: `H.BITTE` nehmen. Armwechsel mindestens .4 s, Pose mindestens 1 s, Vierteldrehung .7 bis 1 s.
10. `ruhig: true` für alle, aber **Mimik wechselt**: je Shot ein Gesicht, je Satz höchstens eine kleine Änderung (Braue, Blick, Mundwinkel). Trocken heißt nicht starr: keine Einstellung länger als .8 s ganz ohne Bewegung, außer in den Halten-Pointen.
11. Hände und Handgelenke immer aus der Figurenrückgabe (`handL`, `handR`). Eine geschätzte Schnur löst sich beim ersten Armwechsel vom Arm; das ist der häufigste Fehler in dieser Folge. Schnüre **nach** den Figuren aufrufen, Tiefe übernimmt `H.schnur`.
12. Fliegende und hängende Figuren: `H.haengt` (01, waagerecht frontal) und `H.fliegt` (Profil, Drehpunkt Hände). Haare, Schürze, Schweif zeigen in Zugrichtung **weg vom Halt**. Gesicht bleibt höflich.
13. DU bleibt geschlechtsneutral; „er“ in Notizen meint „DU“ und kommt nie ins Bild. Dieselbe Stimme nie zweimal im Bild; bei Telefon, Türstimme (20.7) und stummem Gegenschnitt (14.8) `talk: false`.
14. Mengen: vorn 10 bis 14 echte Figuren, dahinter `e10_menge`. Feste Verteilung (`H.leute` mit Startzahl 10). Im Handgelenkbild niemals Figuren.

**Schnüre**
15. Vor der Abgabe jedes Kapitels Shot für Shot prüfen: Faden am rechten Gelenk da? Zahl und Reihenfolge nach 2.4? Kein Knoten vor 18? Kein Knallgrün außerhalb von 01 (Hauch), 08, 18 bis 23? Diese vier Fragen findet jeder Zuschauer.
16. Schnur straff: Beide Enden zeigen es, auch das, was gerade nicht spricht. Schnur dünn: Sie darf nie jemanden ziehen.
17. In TU verschwindet alles, was durch den Schlitz geht, **im** Türblatt (Vordergrundebene). Arme und Schnur nie davor malen. Fertiges Rezept für 22 (geprüft in `s_tot`, `s_schlitz`, `s_rechts`, `s_links`, `s_hocker`, `a_aussen`): `k.prop('e10_hocker', { welt: [.75, .15, 0] }); const a = H.arme(k, { n: 2, koerper: 1 }), m = H.sitz(k, 'mama10s', H.PL.TU.MAMA); H.schnur(k, [a, 'rechts'], [m, 'links'], { farbe: 'gruen', dick: 2 });` In 20 und 21 hängt DU an der Klinke: `H.klinke`, dann `H.faden(k, du, m)`.
18. Baumstamm-Seil liegt immer auf. Es ist eine Requisite mit Schatten und wird von Menschen als Sitzbank benutzt. Worauf jemand sitzt (`e10_seilbank`, `e10_rolle`, `H.seil`, `e10_hocker`), **vor** den Figuren aufrufen und .15 bis .25 m weiter hinten als der Sitzende, sonst liegt es über den Beinen. Geprüft in `MA.t_rosi`: Seilbank (5.4, 1.95), Rosi und Bürgermeister auf `H.PL.MA.ROSI` / `BM`.

**Licht, Requisiten, Ton**
19. `tint` kann nur dunkler. Werte aus 2.11 nehmen. Bildfüllende Bilder haben ihren eigenen Hintergrund und keinen `tint`.
20. Requisiten in Weltkoordinaten (`k.prop(name, { welt, s })`), 400 Einheiten = 1 m. Was sich berührt (Tür, Arme, Kragen), ist **ein** gemeinsames Bild.
21. Geräusche 0 bis 3 je Shot, .2 bis .5, nur Namen aus `audio/sfx.py`; je Kapitel ein bis vier `mood`. Stille in 14 (ab Z9), 15, 18 (ab Z6), 21, 22 (Z21 bis 25) und 23.18 ist Teil der Geschichte: kein Raumrauschen dazutun.
22. „Zupp“ und „Flutsch“ nur über `H.zupp` und `H.flutsch`. Hört man das Wort und den Ton, liegt der Ton 2 Bilder **vor** dem Wort und leiser.
23. Dämpfung der Stimmen durch die Tür (20 bis 22) macht die Endmischung, nicht der Shot.

---

## 6. Fahrten-Befehle

Entwurf (halbe Größe): genau so. Fertig: `--final` anhängen, im Hintergrund, erst nach der Abnahme der Entwürfe. Jeden Aufruf mit `flock /tmp/ww-schwer1` oder `flock /tmp/ww-schwer2` davor. Aufrufe **nicht zusammenlegen**: Licht und Umbauten hängen vom Anfang des Fahrtnamens ab. Neue Kulissen brauchen vorher einmal `python3 sets/<datei>.py --view <ansicht>`.
Fahrten, die zwei Teile brauchen, stehen bei beiden; wer sie schon in `sets/` findet, rechnet sie nicht noch einmal.
Vorher: `mkdir -p build/ep10-schnur && cp ep10-schnur/timeline.json build/ep10-schnur/` (nach dem Einbau echter Stimmen wiederholen).

**Teil A**
```
python3 sets/e10_garderobe.py --view a --fahrt t_knopf,t_tot
python3 sets/e10_kita.py --view a --fahrt t_becker,t_oskar,t_rutsche,t_tot
python3 sets/e10_markt.py --view a --fahrt t_boden,t_flug,t_hoch,t_kiosk,t_mitte,t_nahl,t_nahr
python3 sets/e10_markt.py --view a --fahrt t_rat,t_ratauf,t_reihe,t_rosi,t_treppe,t_volk
python3 sets/e10_strasse.py --view a --fahrt t_ecke,t_haus,t_hof,t_lang,t_quer,t_tuer1
python3 sets/kueche.py --view a --fahrt e2k1,e2k2,e2k3,e2k5,e2k7,e2k8
python3 sets/kueche.py --view a --fahrt n2
python3 sets/sportplatz.py --view a --fahrt e2p1,e2p2
python3 sets/sportplatz.py --view a --fahrt hoo2,hoo8
python3 sets/sportplatz.py --view a --fahrt hoo9
```

**Teil B**
```
python3 sets/e10_bahnhof.py --view a --fahrt t_fern,t_paar,t_saeule,t_tot,t_zwei
python3 sets/e10_garderobe.py --view a --fahrt t_gegen,t_haken,t_knopf,t_saal,t_spule,t_tot
python3 sets/e10_markt.py --view a --fahrt t_hoch,t_kiosk,t_rat,t_reihe,t_rosi,t_rosig,t_treppe
python3 sets/e10_markt.py --view b --fahrt a_brunnen,a_jule,a_mama,a_rat,a_treppe,a_volk
python3 sets/e10_see.py --view a --fahrt h_du,h_fels,h_ruecken,h_see,h_steg,h_ufer,h_wiese
python3 sets/e10_see.py --view b --fahrt r_lager,r_nah,r_steg
python3 sets/e10_strasse.py --view a --fahrt t_hof,t_hofn
python3 sets/e10_treppe.py --view a --fahrt t_boden,t_haus,t_hausoffen,t_hauszu,t_knopf,t_ober,t_oberr,t_tot
```

**Teil C**
```
python3 sets/e10_bahnhof.py --view a --fahrt t_knoten,t_laden,t_weg
python3 sets/e10_garderobe.py --view b --fahrt a_du,a_gasse,a_mama,a_tot,a_ueber
python3 sets/e10_kita.py --view b --fahrt s_becker,s_oskar,s_rutsche,s_tot,s_weg
python3 sets/e10_strasse.py --view a --fahrt t_ecke,t_haus,t_lang,t_nah,t_tuer1,t_tuer2,t_tuer3
python3 sets/e10_strasse.py --view a --fahrt t_tuer4,t_tuer5,t_tuer6,t_tuer7,t_tuer8
python3 sets/e10_treppe.py --view a --fahrt t_haus,t_hausoffen,t_hauszu,t_knopf,t_ober,t_oberr,t_tot
python3 sets/e10_tuer.py --view a --fahrt a_aussen,a_flur,a_innen
python3 sets/e10_tuer.py --view b --fahrt s_links,s_schlitz
python3 sets/e10_tuer.py --view c --fahrt n_du,n_spalt,n_tot
python3 sets/e10_tuer.py --view c --fahrt n_du0,n_spalt0,n_tot0
python3 sets/e4b_kindergarten.py --view a --fahrt k1
python3 sets/e7_kueche.py --view a --fahrt du,tisch,tot,ueber
python3 sets/kindergarten.py --view a --fahrt sto4,sto7
```

**Teil D**
```
python3 sets/e10_garderobe.py --view a --fahrt t_erst
python3 sets/e10_kita.py --view b --fahrt s_becker,s_oskar,s_sand
python3 sets/e10_markt.py --view a --fahrt t_kiosk,t_rosi
python3 sets/e10_markt.py --view c --fahrt f_linie,f_mama,f_pferd,f_tot,f_ueber,f_volk
python3 sets/e10_see.py --view a --fahrt h_wiese
python3 sets/e10_strasse.py --view a --fahrt t_ecke,t_haus,t_hof,t_hofn,t_lang,t_nah,t_quer
python3 sets/e10_treppe.py --view a --fahrt t_boden,t_flug,t_haus,t_hausoffen,t_hauszu,t_knopf,t_ober,t_oberr,t_tot
python3 sets/e10_tuer.py --view a --fahrt a_aussen
python3 sets/e10_tuer.py --view b --fahrt s_hocker,s_links,s_rechts,s_schlitz,s_tot
python3 sets/e10_tuer.py --view d --fahrt o_schuh,o_tuer
```

**Danach je Kapitel** (Beispiel Kapitel 21)
```
V2=1 node engine/cli.js check ep10-schnur schlitz
V2=1 node engine/cli.js sheet ep10-schnur schlitz --n 3 --w 640 --out <zwischenablage>/schlitz.jpg
V2=1 node engine/render.js ep10-schnur --ch schlitz --crf 28 --audio /ohne-ton.wav --out <zwischenablage>/schlitz.mp4
```
Fertig ist ein Kapitel erst, wenn `check` ohne Fehler läuft, die Schnurprüfung (Hinweis 15) erledigt ist und das Video mit 4 Bildern je Sekunde einmal ganz angesehen wurde. Nach dem Einbau der echten Stimmen genügt es, `check` und den Bogen zu wiederholen, wenn alles an Ankern hängt.
