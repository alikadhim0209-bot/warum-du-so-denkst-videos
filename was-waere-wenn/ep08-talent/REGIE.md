# Folge 8: Regieplan

Verbindlich für alle vier Teile (A, B, C, D). Das Skript ist fest. Wo dieser Plan und `plan.md` sich widersprechen, gilt `plan.md`; Zahlen, Paare und Hinweise dort sind Fakten.
Engine: Version 2 (`ENGINE.md`), alle Shots in `ep08-talent/shots3d/NN_kapitel.js`, immer mit `V2=1`.

> **Die Stimmen sind noch Platzhalter.** Alle Sekunden hier stammen aus `timeline.json` mit Platzhalterstimmen, die echten verschieben jede Zeit um 5 bis 15 %. Darum hängt **jede** Einstellung, Geste, Pointe und jeder Ton an Zeile und Wort (`S([3,'Wort'],…)`, `k.at`, `k.w('Wort')`), nie an einer festen Sekunde der Folge oder Bildnummer. Dauern innerhalb eines Shots relativ zu `k.d` oder zum nächsten Wort. Fahrten bekommen rund 25 % Längenreserve: Der Weg wird über `k.weg([0, .8, 'lin'])` gelegt, nicht bis zum Anschlag. Nach den echten Stimmen einmal `check` und Bogen für alle Kapitel wiederholen.

Inhalt: 1 Verteilung · 2 Regelbild und Durchläufer · 3 Kulissen und Fahrten · 4 Einstellungsplan · 5 Hinweise und Fallen · 6 Befehle

---

## 1. Verteilung

Gesamt 1078,2 s (Platzhalter). Schnittgrenze = Beginn der ersten Zeile des Kapitels minus 0,24 s (macht die Engine).

| Teil | Kapitel | von bis (s) | Sekunden |
|---|---|---|---|
| **A** | 01 hook, 02 gabel, 03 platz, 04 treppe, 05 schulter, 06 schleife | 0,0 bis 276,3 | 276,3 |
| **B** | 07 tuer, 08 nicken, 09 hochzeit, 10 pfosten, 11 stuehle, 12 nummern, 13 orgel | 276,3 bis 528,2 | 251,9 |
| **C** | 14 heft, 15 zaun, 16 bank, 17 links, 18 opa, 19 einstieg, 20 oben | 528,2 bis 792,4 | 264,2 |
| **D** | 21 kreis, 22 zehn, 23 wasserturm, 24 epilog | 792,4 bis 1078,2 | 285,8 |

| Kapitel | s | Zeilen | | Kapitel | s | Zeilen |
|---|---|---|---|---|---|---|
| 01 hook | 51,9 | 13 | | 13 orgel | 60,0 | 15 |
| 02 gabel | 65,9 | 16 | | 14 heft | 32,3 | 9 |
| 03 platz | 64,8 | 21 | | 15 zaun | 30,1 | 8 |
| 04 treppe | 39,9 | 12 | | 16 bank | 36,8 | 13 |
| 05 schulter | 16,5 | 5 | | 17 links | 27,2 | 9 |
| 06 schleife | 37,4 | 10 | | 18 opa | 29,4 | 9 |
| 07 tuer | 22,4 | 5 | | 19 einstieg | 59,9 | 24 |
| 08 nicken | 57,8 | 17 | | 20 oben | 48,6 | 16 |
| 09 hochzeit | 17,5 | 6 | | 21 kreis | 91,7 | 28 |
| 10 pfosten | 24,3 | 6 | | 22 zehn | 96,8 | 36 |
| 11 stuehle | 38,1 | 11 | | 23 wasserturm | 39,6 | 14 |
| 12 nummern | 31,7 | 8 | | 24 epilog | 57,7 | 17 |

**Übergaben zwischen den Teilen** (letztes Bild / erstes Bild):
- A → B: Edda am Ende des Maßbands auf dem Sportplatz, schreibt. Harter Schnitt: Bus von der Seite, Türen gehen vor DUs Nase zu.
- B → C: Eddas neun Finger in der Dämmerung, dahinter ihr Gesicht. Harter Schnitt: eine Hand, flach hingehalten, Morgenlicht vor der Schule.
- C → D: DU und EDDA an der Stange, beide zehn Finger, DU zieht den Kopf ein und schaut noch nicht. Teil D beginnt mit dem Blick nach unten. Haltung am Ende von 20 = Haltung am Anfang von 21: EDDA links, DU rechts, zwei Arme an der Stange.
- 21 zeigt vier Rückblenden mit **denselben Shots** wie 10, 09, 11 und 19: gleiche Fahrt, gleiche Standorte, gleiche Pose, dazu nur `H.ring`. Damit das aufgeht, legen Teil B (`shots3d/_rueck_b.js`: `R.pfosten`, `R.keks`, `R.stuehle`) und Teil C (`shots3d/_rueck_c.js`: `R.hand`) die vier Bilder als Funktion ab, Teil D ruft sie auf.
- 24 greift 05 auf (gleicher Bildausschnitt auf der Bank) und 08 (Hebelkasten, Schlüsselloch leer).

Geteilte Dateien, die **vor** den vier Teilen fertig sein müssen: `cast.js`, `shots3d/_h.js` (Kürzel und Regelbild), `shots3d/_e8.js` (alle Requisiten `e8_…`), Kulissen aus Abschnitt 3. Wer während des Bauens etwas ergänzt, ergänzt am Ende der Datei und ändert keine bestehende Zeichnung.

---

## 2. Regelbild und Durchläufer (verbindlich)

### 2.1 Der Punkt (`H.sprung`, `H.heim`)
- **Händedruck** (`H.sprung(k, { von, nach, talent, t })`): Beide Hände treffen sich, zwei kleine Schüttler (0,35 s). Dann löst sich aus der gebenden Hand ein leuchtender Punkt, Kern weiß, Hof in Talentfarbe, Kern 26 Bildpunkte bei Halbnah, Hof 90, springt in **0,45 s** im kleinen Bogen (Höhe .35 m) auf die andere Hand, federt einmal nach und bleibt als leuchtende Hand stehen (Hof 60, atmet mit 0,8 Hz). Die gebende Hand wird im selben Moment **grau #9a9aa8** (`sp.handFarbe = { R: … }`, rein ergänzend im Rig) und bleibt es bis Sonnenuntergang, in jeder Einstellung, in der man sie sieht.
- Ton immer gleich: `pop` (.3) auf den Druck, `magic` (.28) auf den Sprung, `plopp` (.2) auf die Landung.
- **Immer die rechte Hand** gibt und bekommt.

| Talent | Farbe | | Talent | Farbe |
|---|---|---|---|---|
| Becker silber | **#cfd6e4** | | Ärztin gelb | **#ffd23e** |
| Brandt lila | **#a66be0** | | Polizist blau | **#3f7fe8** |
| Busfahrer hellblau | **#7fd0f5** | | Edda grün | **#4cc35a** |
| Papa beige | **#e3c79a** | | Opa dunkelblau | **#34449a** |
| Torwart rot | **#e8403a** | | Koschel pink | **#ff5fa8** |

- **Sonnenuntergang** (`H.heim(k, { von, nach, talent, t })`): Der bunte Punkt löst sich, hoher Bogen, 0,9 s, verlässt das Bild oder landet beim Besitzer, dessen Hand wieder Farbe bekommt. Ton `whistle` (.12) + `plopp` (.2). DU guckt ihm **immer** nach.
- **DUs eigenes Talent** hat die Farbe von normalem Nachmittagslicht: Verlauf **#fffdf2** Mitte zu **#fff3cf** Rand, am Tag unsichtbar. Beim Händedruck springt also nur **ein** sichtbarer Punkt, nie zwei. Niemand im Team zeichnet am Tag einen Gegenpunkt, auch nicht „ganz schwach“.
- **Der helle Moment** (`H.hell(k, figur, t, { seite })`): Bei jedem Sonnenuntergang von 02 bis 18 wird es **0,5 s nach** dem Abflug des bunten Punkts **hinter DUs Rücken** 0,6 s lang hell: warmer Schein (#fff3cf, 55 % Deckkraft, Radius 1,1 m) auf Rücken, Boden und Nachbarn, die Quelle bleibt hinter dem Körper. Kein Ton, kein Blick, keine Kamera dafür. Er kommt niedrig von der Gegenseite, der bunte geht hoch weg. Vorkommen: 08, 13 (hier nur als Schein auf Eddas Brille), 15; in 02 und 18 sieht man den Sonnenuntergang nicht im Bild, dort nichts erfinden. In 22 steht DU zum ersten Mal richtig herum.
- Gleicher Schein schwach (25 %) und dauerhaft: 02 Z15, am Fenster hinter Frau Becker, wenn Mama stehen bleibt (`H.hell` mit `dauer`). Nur diese eine Ausnahme.

### 2.2 Finger an der Kante (`H.finger`) und Zählwerk
Das wichtigste Bild der Folge. **Finger müssen zählbar sein.** Die Hände der Rigfiguren sind dafür zu klein und zu grob. Darum gilt: Ist eine Zahl gesprochen oder im Plan genannt, kommt eine **gezeichnete Großaufnahme** `e8_haende`.
- Aufbau: zwei Hände von vorn über der Kante, je fünf klar getrennte Finger (Daumen zählt), 1920 Punkte breit gedacht, jeder Finger rund 90 breit, Nägel hell, Lücke zwischen Fingern mindestens 22. Finger, die loslassen, klappen nach oben weg und verschwinden hinter der Handfläche; übrige bleiben **genau**, wo sie waren. Reihenfolge des Loslassens immer gleich: linke Hand Daumen, Zeige, Mittel, Ring, Klein, dann rechte Hand Daumen, Zeige, Mittel, Ring; der **kleine Finger rechts** ist immer der letzte (22 „nur noch der kleine“).
  Daraus folgt: 8 = links drei, rechts fünf · 5 = rechts fünf · 2 = rechts Ring und klein · 1 = klein.
- Eddas Haut **#7a4a2e**, Nägel #d9a98a, Ärmelbündchen grau #8b90a0, Westenrand orange. DUs Haut wie im Rig, Bündchen Petrol **#1f9d8f**. Knöchel hell (#a8724f), wenn sie fest klammert (`fest: 0..1`), bei zehn immer 1.
- `H.finger(k, { wer, kante, n: [[t, zahl], …], dazu: [[t, zahl]], zaehler: true })`. Wechsel je 0,18 s, Ton `tick` (.25) je Finger. `dazu` = DUs Finger liegen auf derselben Kante daneben.
- Kanten: `tisch` (Holz #c98d55), `treppe` (Holz #a4552e mit weißen Stäben), `zaun` (weiße Latten), `rummel` (Rohr gelb **#f2b632**), `bande` (weiß), `bank` (Holzlatte braun), `gondel` (Rohr gelb, dahinter Himmel), `stange` (senkrecht, Rohr **#e8ecf4** mit rotem Ring; Finger liegen übereinander), `luft` (neun Finger hoch, Handflächen zur Kamera).
- **Zählwerk** (`e8_zaehler`): kleiner Kasten rechts neben den Händen, **#2a2140**, Rand 8 in Orange **#ff8a1f**, Ziffern `Lilita` 150 Punkte **#ffe28a**, rollt wie ein Kilometerzähler (0,18 s). Höchstens zehn. Nur in den Großaufnahmen, nie in Halbnahen. In 22 zwei Kästen nebeneinander: Edda Rand orange links, DU Rand Petrol rechts.
- In Halbnahen und Totalen hält Edda sich mit der normalen Righand fest, `fest` sieht man am Gesicht und an hochgezogenen Schultern.

| Kap. | Zahl | Kante | | Kap. | Zahl | Kante |
|---|---|---|---|---|---|---|
| 01 | 2 | Bande | | 13 | 9 | Luft |
| 03 | 10 → 8 → 5 → 2 | Tisch | | 14 | 0 (Heft) | – |
| 04 | 10, DU legt einen dazu, 9 → 8 … → 0 | Treppe | | 15 | 10 | Rummel |
| 08 | 8 → (Sonne) 2 | Rummel | | 16 | 2, durch die Scheibe 10 | Bank |
| 11 | 0 | – (offene Hände) | | 19 | 10 → 8 → 5 → 2; 0, 0, 10, DU auch 10 | Rummel, Gondelrand |
| 12 | 4, DU dazu, 3 → 2, weg: 4 | Zaun | | 20 | 10, bleibt 10 | Stange |
| | | | | 21 | 10 → 9 → 10 | Stange |
| | | | | 22 | EDDA 10 → 0, DU 0 → 10 | Stange |
| | | | | 24 | EDDA 0, DU 10, 10, 10 | Gondelrand |

### 2.3 Der Ruhekreis (`H.ruhe`), das versteckte Regelbild
**Radius 2,40 m um die Hand, die gerade DUs Talent trägt.** Wer drin ist: `calm`, Schultern unten, sitzt, gähnt, kaut, schläft. Wer draußen ist: Hektik, schimpft, rennt, fuchtelt, guckt auf die Uhr. Übergang höchstens 30 cm, die Grenze liegt wie mit dem Lineal gezogen.
- Das gilt in **jeder** Szene vor 21, auch für Statisten im Hintergrund. Aber: **Keine Einstellung zeigt es aus.** Keine Fahrt darauf zu, keine Schärfe, kein Ton, kein Pfeil, kein Blick einer Figur, außer wo unten steht, dass Edda misst.
- `H.ruhe(k, leute, mitte)` nimmt die Plätze der Statisten, rechnet den Abstand zur Mitte und vergibt Pose und Miene nach fester Startzahl. Bewegte Figuren (`gang`) wechseln an der Grenze selbst: Tempo auf die Hälfte, Arme runter. Niemand setzt Statisten von Hand anders.
- DU selbst und der Träger merken nichts und spielen normal.

| Kap. | Mitte | Drinnen | Draußen |
|---|---|---|---|
| 01, 10 | Torwart (−.4, 0) in ST | Brandt am Pfosten, Edda an der Bande, Reihen 1 bis 2 direkt hinter dem Tor lehnen zurück | Reihen seitlich streiten, Mitspieler raufen sich die Haare; ab dem dritten Schritt Brandt |
| 02 | Becker (−.45, 1.35) in KU | Mama auf dem Weg zum Ofen; Opa im Sessel ist nach Z9 eingeschlafen (das kann er ohnehin am besten) | Mama am Ofen vorher |
| 03 | DU (−.42, .62) in KL | Edda, die Reihe direkt hinter DU döst | hintere Ecken: Papierflieger, Streit ums Lineal |
| 04 | DU auf der Treppe | Edda, zwei bis drei Kinder direkt dahinter packen Brote aus | weiter oben schimpfen sie |
| 05 | DU auf der Bank | Mann mit Aktentasche | Frau an der Straßenlaterne tippt mit dem Fuß |
| 06 | Brandt (.2, 3.2) in SP | drei Kinder legen sich auf den Rücken | sieben Kinder pumpen Liegestütze |
| 07 | Busfahrer im Bus | die ersten zwei Fensterreihen, Servietten auf dem Schoß | hinten Fäuste an den Scheiben |
| 08 | Papa zu Hause, also **niemand** am Rad | – | alle in der Schlange drängeln, Edda acht Finger; nach Sonnenuntergang DU: Edda zwei, die zwei Nächsten gähnen |
| 09 | Papa (2.85, .7) in KU | Mama auf ihrem Stuhl | nach Sonnenuntergang keiner mehr |
| 11 | erst DU (−.45, 1.7) in WZ, dann Ärztin (3.0, 1.5) | zwölf Leute, danach dieselben um die Ärztin | – |
| 12 | DU | die drei, an denen DU gerade vorbeigeht; Edda, solange DU am Zaun steht | Rest der Schlange drängelt |
| 13 | Polizist | die zwei Autos vor ihm, auf dem Rummel sechs Leute um ihn | 35 Autos hupen; Rummel wuselt |
| 14, 15 | Edda | neun Leute am Tisch; elf in der Schlange | Nachbartische streiten; hinter den elf wird geschubst |
| 16 | DU | Mann, Edda | – |
| 17 | DU in KL | die leere Bank | Edda hinten an der Wand, 3,6 m weit weg |
| 18 | Opa auf der Bank in GA | vier Schläfer | – |
| 19 | DU, dann Koschel | Edda zwei; danach die ersten drei Leute an den Hebeln gähnen | Edda ab drei Metern Höhe |
| 20 | Koschel, 42 m tiefer | – (man sieht es nicht) | beide oben |

### 2.4 Die Auflösung von oben (`H.kreis`, nur 21 und 22)
**Keine Figuren in einer Kamera von oben, sie sind flach.** Kulisse OB liefert den leeren Rummelplatz steil von oben, `H.kreis` malt die Leute als **Köpfe von oben** an `k.p3`-Punkten: Mamas Dutt (Haar #6b3f22, Mantel **#c94a6a**), Polizeimütze #2c4a86, Feuerwehrhelm **#ffcf3a**, Brandts weiße Kappe, Opas Glatze mit weißem Kranz, Beckers lila Locken, sonst Haarschöpfe in sechs Farben. Jeder mit zwei Schultern und einer **Tüte Mandeln** (rot-weiß gestreift #e2453a, drei braune Punkte). Mitte: Koschels Schiebermütze **#5a4a3a** hüpft (Schatten wird größer und kleiner), Arme fuchteln.
- Dreißig im Kreis, fest verteilt, alle innerhalb 2,40 m, die äußersten berühren den Rand. Draußen laufen rund 40 Köpfe weiter. Wer den Rand überquert, bremst in 0,4 s ab und bekommt eine Tüte (`paper`).
- **Der Rand:** heller Ring auf dem Boden, #fff3cf, 14 Punkte, weich, 40 % Deckkraft innen ein Hauch (8 %). Er erscheint erst auf 21 Z5 „Kreis“ (0,8 s aufblenden), vorher muss man ihn selbst sehen können.
- `H.ring(k, mitte)` ist derselbe Ring als liegende Ellipse in den vier Rückblenden.
- Vorn im Bild der Gondelboden (Holz, gelbe Kante) mit **Eddas Schuhspitzen** (rote Turnschuhe **#d8433a** mit weißer Kappe). In 24 dieselben Schuhe.

### 2.5 Das Zuhör-Gesicht (`H.ZUHOER`)
Papas berühmtes teilnahmsvolles Gesicht: Kopf 8 Grad schief, Brauen innen hoch, Mund kleines verständiges Lächeln, langsames Nicken alle 1,6 s, **Blick knapp am Gegenüber vorbei**. Immer exakt dieselben Werte, auf PAPA (01) und auf DU (08). Beim Abschalten rutschen Brauen und Mund in 0,3 s nach unten wie ein Rollo (`slide_down`), darunter das normale Gesicht. In 09 hat Papa stattdessen ein **ehrliches** Gesicht: Augen folgen einem unsichtbaren Fußball. In 24 hört er wirklich zu: ruhiger Kopf, Blick genau auf den Spieler, die Mimik geht mit jedem Ton mit.

### 2.6 Weitere Durchläufer
- **Warnweste** EDDA: Orange **#ff8a1f**, zwei Silberstreifen **#d9e0ea**, in **jeder** Szene, auch im Klassenzimmer. In 22 leuchten die Streifen 0,5 s auf (#ffffff mit Hof). In 23 klebt links an der Schulter noch ein getrockneter Fleck (21: „gesabbert“, ab 14).
- **Eddas Heft** (`e8_heft`): blau **#3c5a9a**, kariert, Eselsohr, unterm Arm oder in der Hand. Innen nur gemalte Zeilen, einzige lesbare Dinge: „53“ (03), Striche und Kreise mit „2,40“ (10, 21). In 14 und 23 leere Seite, oben „Do“.
- **Maßband** (`e8_massband`): gelb **#ffd23e** mit schwarzen Strichen, Dose am Gürtel. 06 lang ausgezogen, 10 am Pfosten, 11 kurz auf dem Schoß, 21 neben dem Kreis.
- **Blauer Fahrchip** (`e8_chip`): Plastik **#2f6fe0**, geriffelt, Riesenrad geprägt. 04, 18, 19.
- **Kuchengabel** (`e8_gabel`): silbern, drei Zinken, die linke etwas breiter. 02 und 24, gleiche Zeichnung.
- **Absperrband** (`e8_band`, `e8_schleife`): rot **#e2453a** und weiß, immer mit großer Schleife. 06 und 24.
- **Schlüssel** (`e8_schluessel`): messing **#d9a441**, 14 cm lang, mit rotem Holzanhänger, steckt groß im Hebelkasten (08, 15, 19). In 21 bis 23 steckt er auch. In 24 ist er ein **winziges Päckchen mit riesiger Schleife**.
- **Drei Hebel:** links gelb, Mitte weiß, rechts blau. Links = fahren.
- **Lampe in der Gondel** (`e8_lampe`): grün **#4cd07a** / rot **#ff4a3a**, sie färbt Dach und Haare im Umkreis (`H.lampe`). Umschalten `click` (.4). Rot bleibt von 20 Z2 bis 22 Z36 in **jedem** Gondelbild.
- **Schrauben:** Renate links, Doris rechts, Sechskant #b9c0cf; Renate hat einen kleinen Kratzer wie ein Lächeln.
- **Mandeltüten** ab 08 am Stand, 21 überall, 22 fliegen dreißig Stück.
- **Mann mit Aktentasche** immer dieselbe Figur `mann`, gleicher Kippwinkel (62 Grad nach DUs Seite), gleicher Ton `thud` (.25).
- **Nummer zwei** (`geige`): schmal, Rollkragen senfgelb, Geigenkasten links, Bohrmaschine rechts. 12, 17 (durchs Fenster), 24.
- **DU geht an der Wand**, guckt nie nach unten: in 04, 08, 13, 19 bleibt der Blick waagrecht oder oben.
- **Ben** ist ab 06 Z5 bis Kapitelende hinten eingepackt und hüpft.

### 2.7 Einblendungen (`k.text`, `Lilita`, weiß mit Strich #2a2140)
Nur diese, höchstens 1,4 s: 01 „0:7“, „0:8“; 10 „0:9“ (alle auf der Anzeigetafel, wenn sie im Bild ist, sonst oben) · 02 „6 TAGE VORHER“ · 03 „MONTAG“ · 06 „DIENSTAG“ · 07 „MITTWOCH“ · 08 „DONNERSTAG“ · 10 „SAMSTAG“ · 19 klein am Bildrand „1 m“, „2 m“, „3 m“ · 22 „16:32“ · 24 „MONTAG“. Dazu Zahlen im Zählwerk und Schriften **auf Dingen**: Kassenschild „LETZTE FAHRT 16:32“, „53“ und „2,40“ im Heft.
**Nie gesprochene Sätze als Text**, auch nicht „Das kann doch jeder“. Der Zuschauer-Aufruf in 03 ist ein Bild, kein Text.

### 2.8 Licht, Tageszeit, Kleidung je Kapitel
November. Bäume kahl oder gelb, Licht tief und weich, nie Sommergrün. `tint` macht nur dunkler, Werte aus der Tabelle nehmen.

| Kap. | Tag, Zeit | Ansicht | Kleidung | `tint` |
|---|---|---|---|---|
| 01 | Sa, 14:30 | ST | DU Hoodie und **Schal** (rot-weiß), PAPA Jacke offen über Karohemd, EDDA Weste, BRANDT Anzug | – |
| 02 | So, 15:00 | KU.t | DU Hoodie, alle Hauskleidung, BECKER Violett | – |
| 03 | Mo, 9:00 | KL.b | alle Schule | – |
| 04 | Mo, 9:50 | TR.a | wie 03 | – |
| 05 | Mo, 13:30 | BU.t | DU Hoodie | – |
| 06 | Di, 10:30 | SP | BRANDT Grün, Klasse Sportzeug, EDDA Weste über Trainingsjacke | – |
| 07 | Mi, 7:40 bis 8:30 | BU.t, TR.f | wie 03 | #f3eee6 |
| 08 | Do, 16:10 → 16:34 | RU.t → RU.d | DU Hoodie, linke Hand frei, KOSCHEL Weinrot | t –, d #c9c2dc |
| 09 | Do, 16:22 → 16:34 | KU.a | MAMA, PAPA zu Hause | – |
| 10 | Sa, 14:45 | ST | wie 01, DU nicht im Bild | #fff4e4 |
| 11 | Mo, 11:00 | WZ | ÄRZTIN weiß, EDDA Ärmel hoch, danach Pflaster | – |
| 12 | Di, 18:30 | SR.h | MAMA nicht da, Schlange in Jacken | – (Kulisse dunkel) |
| 13 | Mi, 15:30 → 16:35 | SR.k, RU.t → RU.d | POLIZIST blau | t –, d #c9c2dc |
| 14 | Do, 7:50; 12:30 | KL.c, KL.k | – | – |
| 15 | Do, 16:15 → 16:35 | RU.t, RU.z → RU.d | – | t –, d #c9c2dc |
| 16 | Do, 17:00 | BU.d | – | #dcd6ec |
| 17 | Fr, 7:20; 8:00 | KU.t, KL.c | – | #fbeee0 |
| 18 | Fr, 14:30; 18:00 | GA.t, GA.n | OPA Strickjacke, DU mit Laub | n #b4b8dc |
| 19 | Sa, 16:05 bis 16:20 | RU.t, GO.u | DU Hoodie, EDDA Weste | – |
| 20 | Sa, 16:22 | GO.n | wie 19 | – |
| 21 | Sa, 16:24 | GO.n, OB.t | unten MAMA im **Mantel**, OPA, BECKER | – |
| 22 | Sa, 16:32 → 16:36 | GO.s, OB.d, RU.d | wie 21 | – (Kulisse) |
| 23 | Sa, 16:40 | GO.b, RU.d | wie 21 | b #b9bfe0 |
| 24 | Mo, 13:30; 15:30; 18:30 | BU.t, SR.e, RU.x, GO.b | PAPA Karohemd, BRANDT Anzug | x, b #b9bfe0 |

Die Sonne steht im Rummel und in der Gondel immer **links hinten**. Mittwoch, Donnerstag und Samstag geht sie zur selben Zeit unter, also gleiches Licht in RU.t.

---

## 3. Kulissen und Fahrten

Kürzel im Plan: `RU.t_gel` = Kulisse RU, Ansicht t, Fahrt `t_gel`; im Code `S(3, 'e8_rummel_t', { fahrt: 'e8_rummel_t_gel' }, k => …)`. Der erste Buchstabe der Fahrt ist immer die Ansicht. „steht“ = ein Stützbild, `k.weg(.5)`. Maße in Metern, Welt (x rechts, y vom Betrachter weg, z hoch). Alle Fahrten sehen nach +y; die Zielpunkte sind Vorschläge, der Kulissenbau darf nach der Puppenprobe bis .4 m schieben, die **Standorte bleiben**. Bildausschnitte und Standorte sind für die wichtigsten Fahrten mit einer Lochkamera nachgerechnet (Köpfe im Bild), aber noch nicht gerendert: Puppenprobe bleibt Pflicht.
2D = kein 3D-Bild, sondern `H.bild` (gezeichnet, füllt das Bild, weicher Farbgrund aus der Kulisse davor).

### 3.1 Vorhandene Blicke aus Folge 2 (Kürzel bleiben; gerechnet in `e8_kueche` und `e8_klasse`, damit Tisch und Licht zu KU und KL passen)

| Kürzel | Fahrt | zeigt | Standorte | Braucht |
|---|---|---|---|---|
| KUALT | `e8_kueche` t (in 09: a): `e2k4` | Stuhl rechts nah, blaue Tür dahinter | PAPA (2.85, .7) | B, C |
| KUALT | `e8_kueche` t: `e2k8` (steht) | Tischplatte halb von oben | Kuchen, Kekse, Hände auf (1.98, .62, z .748) | A |
| KLALT | `e8_klasse` b (ab Kapitel 14: c): `e2k1` | beide am Doppeltisch, Korkwand, kein Fenster | DU sitzt (−.42, .62), EDDA (.42, .62), blick −90, Sitz wie Folge 2 (150) | A |
| KLALT | `e8_klasse` b (ab Kapitel 14: c): `e2k2` (steht) | DU nah | wie oben | A, C |
| KLALT | `e8_klasse` b (ab Kapitel 14: c): `e2k4` (steht) | Tischplatte von oben | Heft (−.1, .1, z .71) | A, C |

Alle anderen alten Kulissen zeigen Sommergrün oder die falsche Tageszeit. Darum gibt es dünne Umbauten (`e8_…`), die die alte Datei einlesen, Texte ersetzen und neu rendern (Muster: `sets/e7_kueche.py`, `sets/e7_klasse.py`). Die alten Dateien bleiben unangetastet.

### 3.2 Neue Kulissen (Vorsatz `e8_`)

Gruppe 1: **RU, OB, ST, BU, SP, TR**. Gruppe 2: **GO, SR, KL, WZ, GA, KU**. RU und GO sind die beiden wirklich neuen Orte, dort steckt die meiste Arbeit; alles andere ist Umbau.

**RU `e8_rummel` (Gruppe 1), außen, Neubau.** Ansichten: `t` später Nachmittag, tiefe Sonne links hinten, Lampen aus · `d` gerade nach Sonnenuntergang, Himmel unten orange, oben violett, alle Lichterketten an · `x` Montagabend, dunkelblau, Buden abgebaut, Kisten und Planen, Riesenrad mit Lichtern · `z` Zaunseite (eigene kleine Kulisse).
Riesenrad: Nabe (0, 6 bis 13, 22), Halbmesser 20,5, Ebene quer zum Bild, zwei A-Stützen, **beide hinter dem Rad** (y 10.6 und 12.6), damit vorn alles frei ist. **24 Gondeln** in sechs Farben, rund, offen, mit Dach; oberste Gondel mit Boden auf z 41, Dachspitze rund 43 („zweiundvierzig Meter“). Die gebauten Gondeln hängen in der Ebene **y 6.9**, sonst stießen sie an Mandelstand und Kasse; das Requisit `e8_gondel` auf dem Podest bleibt bei y 5.0. Eure Gondel ist **gelb #f2b632**, Boden Holz, und kommt genau einmal vor: in `t` ist sie die fehlende unterste (dort steht das Requisit), in `d` und `x` hängt sie ganz oben (dort und am Rand in OB `d` etwas leuchtender, damit sie abends nicht orange wirkt); in `d` fehlt die unterste ebenfalls, in `x` sind alle 24 da. Anker `gond0..gond23` (Mitte Gondelboden, 0 = unten, im Uhrzeigersinn je 15 Grad), `nabe`. **Keine Sonnenscheibe eingebaut**, nur ihr Schein links hinten; wer sie braucht, nimmt die Anker `sonne_tief` oder `sonne_rand`. **Rad drehen:** `t_tot_frei`, `d_tot_frei`, `x_tot_frei` zeigen das Bild ohne Rad und Gondeln, dazu freigestellt `build/plates/e8_rad_t.png` (`_d`, `_x`; Bild 45 m breit, Mitte = Nabe, ohne Gondeln) und je Farbe `e8_rad_<v>_gondel_<farbe>.png` (3,6 m breit, Bildmitte 1,3 m über dem Gondelboden), beides aus `python3 sets/e8_rummel.py --view d --rad`. Eine Speiche hat einen roten Farbklecks (Renate-Seite).
Boden Schotter und Bretterweg, Laub in den Ecken. **Einstieg:** Holzpodest x −2.2..1.6, y 4.1..5.5, z .3, zwei Stufen vorn. **Geländer:** gelbes Rohr, Handlauf z 1.02, bei y 2.6 von x −4.6 bis −.5 (Leute stehen dahinter, Hände auf dem Rohr von vorn zu sehen). **Hebelkasten** (1.9, 3.1), Pult .8 breit, z 1.0, drei Hebel, seitlich großes Schlüsselloch mit Schlüssel. **Mandelstand** (4.6, 4.6), rot-weiße Markise, Theke y 4.0, liegt **innerhalb** von 2,40 m um Koschel. **Kasse** (7.8, 5.2), Häuschen, Schild „LETZTE FAHRT 16:32“. Links **Orgelplatz**: fünf Drehorgeln in verschiedenen Farben bei x −12.2, −10.7, −9.2, −7.7, −6.2, y 2.4; davor Platz. Hinten Buden, Karussellspitze, kahle Bäume, eine gelbe Birke. Rechts hinten eine Einfahrt für den Feuerwehrwagen (14, 2).
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tot`, `d_tot`, `x_tot` | ganzes Rad, Rummel klein davor | (−14, −58, 1.7) → (0, 6, 19), 24, bis (−11, −58, 1.7) |
| `t_rad` (steht) | steil hinauf, DUs Blick nach oben, **ohne Figuren** | (−1.0, −5, 1.4) → (0, 6, 21), 24 |
| `t_gel`, `d_gel` | Geländer halbnah, zwei Leute | (−.4, −.7, 1.45) → (−1.8, 2.95, 1.12), 28, 40 cm nach links |
| `t_geln`, `d_geln` | Edda am Geländer nah | (−1.1, .85, 1.36) → (−2.1, 2.95, 1.28), 32 |
| `t_einst` | Einstieg halbtotal: Geländer, Podest, Koschel | (−3.6, −2.4, 1.55) → (.7, 4.5, 1.2), 27, 50 cm nach rechts |
| `t_hebel`, `d_hebel`, `x_hebel` | Koschel am Hebelkasten halbnah | (.6, .3, 1.45) → (2.5, 3.2, 1.18), 30 |
| `t_pult` (steht) | Hebel und Schlüssel nah, Platz für Hände | (1.35, 1.55, 1.55) → (1.9, 3.1, 1.02), 34 |
| `t_stand`, `d_stand` | Mandelstand mit Koschel links im Anschnitt | (1.9, −.9, 1.5) → (4.1, 4.0, 1.2), 28 |
| `t_platz`, `d_platz` | Menge, Rad angeschnitten | (−9, −9.5, 2.2) → (1.4, 3.6, 1.5), 26, 60 cm nach rechts |
| `t_kasse` (steht) | Kassenschild | (6.3, 1.9, 1.5) → (7.8, 5.2, 1.75), 32 |
| `t_orgel`, `d_orgel` | DU auf dem Eimer links, fünf Orgeln, dahinter Leute und Rad | (−16.6, −5.4, 1.6) → (−10.9, 2.3, 1.3), 26 |
| `t_eimer` | DU auf dem Eimer nah, Dreiviertel | (−12.9, −2.1, 1.75) → (−14.4, .6, 1.62), 30 |
| `d_poli` | Polizist halbnah in der Menge | (−15.3, −1.9, 1.45) → (−17.2, 1.6, 1.3), 30 |
| `t_fern` (steht) | Tele vom Zaun auf die Schlange, dreißig Meter | (−14, −21.5, 1.6) → (−2.2, 3, 1.25), 95 |
| `x_kisten` | Brandt packt, Gondeln mit Schleifen am Boden | (−6.5, −4, 1.6) → (−1.5, 4, 1.2), 28 |
| `z_du` | DU hinter dem Lattenzaun, Straße mit kahlen Bäumen dahinter | (.9, −2.3, 1.45) → (0, .4, 1.3), 31 |
| `z_tot` | Zaun lang, DU klein und allein | (−3.8, −7.5, 1.6) → (.6, .4, 1.4), 27 |
Standorte: EDDA (−2.25, 2.95), DU (−1.2, 2.95), blick −90 bis −60; Schlange dahinter y 3.4..4.0 und links weiter; elf in 15: Halbkreis um EDDA, Abstand 1,0 bis 2,2 m (Tabelle `ELF` in `sets/fahrten/e8_rummel.py`); KOSCHEL (2.7, 3.2), nebenherlaufend Podestkante y 3.9; Gondel-Requisit (−1.4 → 1.4, 5.0, z .3), Ansicht t. DU auf Eimer (−14.5, .6, z .34), blick 0; POLIZIST Rummel (−17.2, 1.6), blick 0; Orgelspieler je Orgel y 3.2; EDDA in 13 am linken Geländerende (−4.3, 2.95). FEUERWEHRMANN von (13, 1.6) nach (4.0, 2.2); MAMA von (−10, 1.2) nach (1.2, 2.0). `z`: Zaun y 0, Latten 1.15 hoch, DU (0, .55), blick −90. **Leer lassen:** alles x −1.5..1.5, y −1..2.4. Braucht: B, C, D.

**OB `e8_oben` (Gruppe 1), Blick aus der obersten Gondel nach unten.** Gleiches Modell wie RU (importieren, nicht neu bauen), ohne Menschen, ohne Rad, nur eine Speiche läuft unten aus dem Bild. Ansichten `t` und `d` wie RU. Boden ruhig halten, damit Köpfe lesbar sind: Kies hell **#d9c7a4**, um den Hebelkasten frei. Anker für `H.kreis`: `mitte` (2.7, 3.2, 1.5), `rand` 24 Punkte im Abstand 2,40 m auf z .02, `rein1..8` Startpunkte 14 m entfernt.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tief`, `d_tief` (steht) | vorn Gondelboden mit gelber Kante im unteren Bildviertel, tief unten der ganze Rummel | (2.4, 2.6, 42.4) → (2.4, 3.6, 0), 26 |
| `t_platz`, `d_platz` (steht) | Platz ohne Gondelboden, 19 m hoch sichtbar: Kreis klein in der Mitte, draußen Platz zum Rennen | (2.7, 2.6, 42.4) → (2.7, 3.2, 0), 46 |
| `t_kreis` | nah auf den Kreis, 10 m sichtbar, Kreis halb so hoch wie das Bild | (2.7, 2.6, 42.4) → (2.7, 3.2, 0), 84, bis Linse 92 |
Wichtig: oben im Bild ist Norden (+y), der Hebelkasten steht links von Koschel; Kamera und Ziel haben darum dasselbe x (sonst kippt das Bild). Mandelstand und Kasse stehen nur hier etwas weiter weg (Theke (6.3, 4.9), Anker `verkaeufer`), damit die Markise nicht im Kreis liegt; der Bretterweg ist schmaler. Braucht: D.

**ST `e8_stadion` (Gruppe 1), Umbau von `e6_stadion`.** Tag, voll, ohne Haus, ohne Gleise und Schneise. Neuer Nullpunkt und um 90 Grad gedreht: **Pfosten (0, 0)**, zweiter Pfosten (−7.32, 0), Tor nach −y offen, Netz bis y 2, Feld y < 0, Torlinie y 0. Werbebande (Höhe .9, weiß, ohne Schrift, bunte Formen) hinter dem Pfosten bei y 1.25, x .2..9. Tribüne steigt ab y 5 nach hinten: Reihe i bei y 5 + .8 i, z 1.2 + .44 i. **Reihe zwölf** = (y 13.8, z 6.04): dort vier Sitzschalen frei bei x 2.0..5.0, davor und dahinter Tupfen-Menge wie bisher, aber die Reihen 10 bis 14 zwischen x −1 und 8 mit richtigen leeren Sitzen für Figuren (alle 57,5 cm einer, Sitzmitte 40 cm hinter der Stufenkante, Sitzhöhe .45, Anker `sitz12_1` bis `sitz12_16`, ebenso 10, 11, 13, 14). Anzeigetafel hinten rechts, Feld für `k.text` frei (Anker `tafel`).
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tot` | Tor, Tribüne, Tafel | (−14, −27, 4) → (1, 6, 4.6), 24, bis (−12, −27, 4) |
| `tor` | Tor halbtotal, Torwart am Pfosten, Bande | (2.5, −9, 1.6) → (−2.4, .4, 1.25), 27 |
| `pfosten` | Pfosten halbnah: Torwart, Brandt, dahinter Edda | (1.8, −3.6, 1.42) → (.4, .5, 1.12), 28 |
| `brandt` | Brandt nah, Pfosten links im Bild | (1.9, −1.8, 1.45) → (.62, .35, 1.36), 32 |
| `bande` | Edda hinter der Bande nah | (2.4, −.8, 1.4) → (1.4, 1.5, 1.18), 32 |
| `weg` | Brandts drei Schritte, quer | (−1.4, −4.9, 1.5) → (2.1, .5, 1.15), 27 |
| `reihe` | DU und PAPA in Reihe zwölf, halbnah | (1.7, 11.1, 7.45) → (3.05, 13.8, 7.02), 30 |
| `reihen` (steht) | DU nah, links Papa angeschnitten | (3.6, 11.9, 7.4) → (2.55, 13.8, 7.12), 32 |
| `block` | Tribüne von unten, ganzer Block, für tausend drehende Köpfe | (−4, 1.5, 3.4) → (3, 13.5, 6.2), 26 |
Standorte: TORWART lehnt (−.4, 0), blick 170; BRANDT (.6, .3), blick −120; EDDA hinter der Bande (1.35, 1.5), blick −100; Brandts Schritte (1.6), (2.6), (3.6; .3); DU sitzt (2.55, 14.2, z 6.04), PAPA (3.7, 14.2, z 6.04), ein Sitz dazwischen bleibt frei, blick −90. Braucht: A, B, D.

**BU `e8_bushalt` (Gruppe 1), Umbau von `bushalt` b.** November: Bäume kahl oder gelb, Laub, Hecke braun, Wiese matt. Ansichten `t` Tag, `d` Dämmerung (Himmel violett, Laterne an, Wartehäuschen innen warm). Bank auf **2,9 m** verbreitern, Sitze (1.15 | 2.1 | 3.05, 1.7), Sitzhöhe .49. Fahrplan ohne lesbare Schrift. Gegenüber von hinten sichtbar: Mietshaus, im **dritten Stock** ein offenes Küchenfenster als Loch (−3.4, 10.4, z 7.6..8.9).
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_bank`, `d_bank` | Bank halbnah, drei Plätze | (1.0, −2.3, 1.35) → (2.15, 1.5, .98), 28, 40 cm nach rechts |
| `t_banknah` (steht) | MANN und DU nah | (.95, −.85, 1.3) → (1.65, 1.6, 1.08), 31 |
| `d_banknah` (steht) | DU und EDDA nah, MANN nur Schopf | (1.9, −.85, 1.3) → (2.6, 1.6, 1.08), 31 |
| `t_tot`, `d_tot` | Haltestelle ganz, Straße vorn frei | (−2.6, −5.4, 1.5) → (1.2, .6, 1.1), 27 |
| `t_bus` | weit genug für den ganzen Bus als Requisit | (−4.2, −10.5, 1.7) → (.6, −1.4, 1.5), 28 |
| `t_stock` (steht) | Fenster im dritten Stock | (−.6, −6, 1.6) → (−3.4, 10.4, 8.2), 60 |
| `d_heck` | aus dem abfahrenden Bus zurück auf die Bank, 2 Stützen auseinander | (4.9, −3.6, 1.95) → (2.5, 1.6, .95), 34, bis (8.6, −4.4, 1.95), Stützbild in der Mitte |
Standorte: MANN sitzt links (1.15, 1.7), DU Mitte (2.1, 1.7), EDDA rechts (3.05, 1.7), blick −90; Bus y −2.0, Front bei x 3.4, Tür vorn; DU einsteigend (2.9, −.7). Braucht: A, B, C, D.

**SP `e8_sportplatz` (Gruppe 1), Umbau von `sportplatz` a.** November, Schule hinten, kahle Pappeln. **Sandgrube** x 1.2..6.0, y 1.2..3.0, Sand auf z .01 bis .05, Holzrand bis z .06, Balken bei x .9, Anlaufbahn rot von x −11 bis .9, y 1.6..2.6. Kleines Tor links hinten (−4, 7).
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tot` | alles: Bahn, Grube, Klasse | (−3.4, −7.2, 1.9) → (1.2, 3.2, 1.0), 26, 60 cm nach rechts |
| `lauf` | mit DU den Anlauf entlang | (−7.5, −1.9, 1.4) → (−5.4, 2.1, 1.15), 28, bis (−1.6, −1.9, 1.4) → (.5, 2.1, 1.1) |
| `brandt` | Brandt halbnah | (1.3, .1, 1.45) → (.2, 3.2, 1.22), 30 |
| `klasse` | Liegestütze und Rückenlage nebeneinander | (−2.8, −1.1, 1.5) → (−1.2, 4.2, .7), 26 |
| `band` (steht) | auf Bandende und Boden, 30 Grad von oben | (2.0, 1.1, 1.3) → (1.6, 3.5, .1), 32 |
| `edda` | am anderen Ende: Edda nah | (3.5, 1.2, 1.4) → (2.6, 3.4, 1.15), 31 |
Standorte: BRANDT (.2, 3.2), EDDA (2.6, 3.2), genau 2,40 m auseinander; drei Liegende (−.6, 4.4), (.7, 4.8), (−1.4, 3.9); sieben mit Liegestützen x −6..−3.6 und 4.4..6.5, y 3.6..5.6; BEN hüpft hinten y 7.6 von x −3 nach 5. Braucht: A.

**TR `e8_treppe` (Gruppe 1), Umbau von `treppe` a, plus Flurstück.** Ansicht `a` Schultreppenhaus: Familienfotos, Jacken, Läufer und BAD-Tür raus, dafür Fliesensockel grün, Stufen grau, Geländer Holz mit weißen Stäben, Podest rechts bis x 8 verlängert, Fenster ohne Sommergrün. Ansicht `f` Schulflur quer: drei offene Türrahmen hintereinander, die Türebenen stehen **quer zum Gang** (x −2.4, 0, 2.4), Türblätter sind Requisiten, Spinde an der Rückwand y 2.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `a_oben` | Podest, Edda am Geländer, Schule dahinter | (1.6, −2.7, 3.0) → (2.9, .75, 2.7), 28 |
| `a_hand` (steht) | Handlauf nah, zwei Gesichter dahinter | (2.0, −1.3, 3.1) → (2.75, .7, 2.85), 32 |
| `a_lauf` | mit beiden die Stufen hinunter | (2.1, −3.2, 2.6) → (1.9, .7, 2.1), 28, bis (−.6, −3.2, 1.6) → (−.4, .6, 1.1) |
| `a_tot` | ganze Treppe, zwei Zonen | (−2.6, −5.4, 1.9) → (1.5, .7, 1.9), 25 |
| `a_unten` | Fuß der Treppe, beide halbnah | (−2.9, −2.6, 1.4) → (−1.2, −.1, 1.15), 29 |
| `f_quer` | DU geht nach rechts, Türen gehen zu | (−3.0, −3.4, 1.45) → (−2.2, .4, 1.15), 28, bis (1.8, −3.4, 1.45) → (2.4, .4, 1.15) |
| `f_nase` (steht) | Türkante im Profil, Platz für eine Nase | (.05, −1.9, 1.5) → (0, .4, 1.42), 36 |
Standorte a: EDDA (2.75, .65, z 1.8), DU geht an der Wand (y .95), am Geländer (3.7, .65, z 1.8); Stufen `stufe1..9`; Fuß DU (−1.7, −.2), EDDA (−.75, −.2). f: Gang y .4. Braucht: A, B.

**GO `e8_gondel` (Gruppe 2), eure Gondel, Neubau. Wichtigste Kulisse der Folge.** Boden rund, Halbmesser 1.25, z 0 = Boden, Holzplanken, gelbe Kante. Brüstung Rohr gelb z 1.0, vorn (−y) eine 0,9 m breite Öffnung mit eingehängtem Bügel z .8. **Stange** in der Mitte (0, 0), Ø 7 cm, hell mit rotem Ring auf z 1.2. Bank hinten im Bogen, Sitz z .45. Dach gewölbt, gelb-weiß, Unterseite Holz z 2.25, zwei Schraubenköpfe: Renate (−.28, 0), Doris (.2, 0), Lampenfassung (0, −.3, 2.1) für `e8_lampe`. Dach auf vier dünnen Streben, damit die Gesichter frei sind.
**Aussicht:** Stadt 41 m tiefer, Dächer in warmen Farben, Kirchturm, Fluss, Ringstraße, kahle Alleen, Hügel. **Wasserturm** rechts hinten bei (150, 330), 34 m hoch, Kessel mit blauer Kappe; gleich links daneben ein vierstöckiges Haus, ein Fenster als Anker `altzimmer`. Sonne links hinten. Ansichten: `u` ein bis drei Meter Höhe, dahinter Budendächer, Markise und Baumkronen · `n` 16:22, Sonne zwei Finger breit überm Horizont, langes Goldlicht · `s` Sonne weg, orange Streifen, Stadt noch unbeleuchtet, Anker `licht1..60` für Fenster, die `H.lichter` nacheinander einschaltet · `b` blaue Stunde, Stadt voller Lichter, Lichterketten am Rad.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `n_tot`, `s_tot`, `b_tot` | ganze Gondel vor der Stadt | (−2.8, −6.4, 1.9) → (.1, 0, 1.15), 28, 50 cm nach rechts |
| `u_paar`, `n_paar`, `s_paar` | beide an der Stange halbnah | (.4, −3.05, 1.45) → (0, .05, 1.2), 28, 30 cm nach links |
| `n_edda`, `s_edda` | Edda nah, Stange rechts im Bild | (.55, −1.98, 1.4) → (−.46, .05, 1.27), 32, 15 cm nach links |
| `n_du`, `s_du` | DU nah, Stange links im Bild | (−.55, −1.98, 1.44) → (.48, .05, 1.36), 32, 15 cm nach rechts |
| `n_stange`, `s_stange` (steht) | Stange groß, Stadt weich, Platz für `H.finger` | (.05, −1.2, 1.35) → (0, 0, 1.22), 40 |
| `n_dach`, `s_dach` (steht) | hinauf zu Lampe, Renate, Doris | (−.35, −1.35, 1.3) → (.02, 0, 2.2), 28 |
| `n_boden` (steht) | Füße links und rechts der Stange, 40 Grad von oben, der Bügel ist ausgeblendet | (.08, −1.62, 1.32) → (−.02, −.16, .06), 30 |
| `u_bank`, `n_bank`, `s_bank`, `b_bank` | beide sitzen, halbnah | (.15, −2.75, 1.22) → (0, .7, .98), 28, 25 cm heran |
| `n_rand`, `s_rand` | DU am Rand, Arme frei, Himmel (vordere rechte Dachstrebe und Nachbargondel ausgeblendet) | (−1.9, −2.9, 1.25) → (.95, −.35, 1.35), 28 |
| `b_blick` | über beide hinweg auf die Stadt, Stange links, Wasserturm rechts im Bild | (.3, −1.65, 1.62) → (1.1, 6, 1.2), 28, 12 cm nach rechts |
| `b_turm` (steht) | Tele: Wasserturm, daneben das Fenster | (0, 1.4, 1.6) → (147, 330, −20), 120 |
Standorte: an der Stange EDDA (−.48, .05), blick −30, DU (.48, .05), blick −150; auf der Bank EDDA (−.48, .74), DU (.48, .74), blick −90, Sitz .45; DU am Rand (.85, −.45), blick −60. Braucht: C, D.

**SR `e8_strasse` (Gruppe 2), Umbau.** Drei Ansichten. `h` euer Haus am Abend und `e` dasselbe am Nachmittag: aus `strasse`, November, Haustür (1.6, 7.5) mit zwei breiten Stufen (oben x .35..2.85, y 6.7..7.45, z .36, unten z .18), Fenster warm (h), Gartenweg, weißer Lattenzaun y 5.0 (Oberkante z .98) mit offenem Tor x .9..2.3, Gehweg y 3..4.7, Laterne. Kein roter Kasten, kein Bezug auf Folge 7. `k` Kreuzung am Tag: aus `e3c_strasse`, November, Wasserturm klein am Ende der Straße, Kreuzung frei, Mitte (0, 1.5) mit rundem Podest.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `h_tot` | Haus, Schlange aus dem Tor nach rechts den Gehweg entlang | (−4.6, −5.8, 1.9) → (2.6, 5, 1.3), 26, 60 cm nach rechts |
| `h_tuer` | Haustür halbnah durch das offene Tor, GEIGE links, Tür rechts daneben | (1.95, 2.7, 1.5) → (1.35, 7.0, 1.3), 30 |
| `h_zaun` | Edda hinter dem Zaun, DU läuft dahinter vorbei | (−.4, 1.4, 1.42) → (−1.35, 5.2, 1.15), 29 |
| `h_reihe` | die Schlange schräg entlang | (3.2, .9, 1.5) → (6.4, 3.9, 1.2), 28 |
| `e_tuer` | durch das offene Tor, Tag: Stufen mit drei Plätzen (x .95, 1.6, 2.25; y 6.85, Sitz auf z .36) | (1.35, 3.0, 1.5) → (1.6, 7.0, .98), 29, 25 cm heran |
| `k_poli` | Polizist halbnah | (1.4, −2.0, 1.45) → (.05, 1.5, 1.32), 30 |
| `k_tot` | Kreuzung: Polizist, zwei Autos, Stühle | (−3.1, −6.2, 1.9) → (−.6, 1.6, 1.0), 26, 50 cm nach rechts |
| `k_stau` | die Autoreihe entlang bis zum Horizont | (−5.2, −1.9, 1.7) → (−14, 3.0, 1.0), 30 |
Standorte h/e: EDDA (−1.4, 5.25), blick −90, Hände auf den Latten; DU läuft im Garten y 5.7 von (.9) nach (−.6) und zurück zur Tür (1.6, 6.9); GEIGE erster vor der Tür (1.1, 5.9), in 17 und 24 sitzt er auf der Stufe (.95, 6.85). k: POLIZIST (0, 1.5, z .12); zwei Autos nebeneinander quer, Nase nach rechts, Front x −1.0, y .9 und 2.9; Campingstühle (−1.2, −.1) und (−.6, .1), beide unter 2,40 m vom Polizisten; dahinter 35 Autos nach links (17 echte, Rest gemalt). DU (1.15, 1.3). Braucht: B, D.

**KL `e8_klasse` (Gruppe 2), Umbau von `klasse` b, plus Kantine.** Ansicht `b`: in den Fenstern November und das **Riesenrad im Aufbau** (nur untere zwei Drittel, Kran daneben). Ansicht `c`: dasselbe Zimmer mit **fertigem** Rad (14, 17). Auf dem Tisch kein Apfel, keine Mathearbeit. Hinten rechts an der Wand ein Einzelplatz (2.6, 2.5). Ansicht `k` Kantine: gleicher Raum, Tafelgrün weg, helle Kacheln, Essensausgabe hinten, **zwei** lange Tische: vorn links leer (−1.6, .3), hinten rechts voll (1.3, 1.9), je 2,6 m.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `b_fenster`, `c_fenster` | beide am Tisch, Fenster mit Riesenrad | (1.2, −1.25, 1.27) → (−.53, .42, 1.1), 26, 14 cm nach links |
| `b_rad` (steht) | das Fenster nah, Rad im Bau | (−.4, −.6, 1.5) → (−3.4, .75, 1.72), 34 |
| `b_edda` (steht), `c_edda` (steht) | Edda nah am Tisch | (1.15, −1.2, 1.2) → (.42, .65, 1.08), 29 |
| `b_tot`, `c_tot` | Klasse, Fenster links, hinten rechts die Wand | b (1.6, −3.25, 1.9) → (−.7, 1.6, .9), 23, 30 cm nach rechts; c (.9, −3.3, 1.9) → (−.6, 1.6, .9), 23, 30 cm nach links |
| `k_tot` | beide Tische | (−3.2, −2.9, 1.8) → (.6, 1.4, .95), 26 |
| `k_edda` | Eddas Tisch halbnah, Schläfer rechts | (−.35, −.75, 1.72) → (1.4, 2.2, 1.0), 29 |
| `k_du` | DU allein, leere Bank neben dir, hinten Eddas Tisch unscharf | (−3.0, −1.5, 1.35) → (−1.5, .45, 1.08), 29 |
Standorte: DU (−.42, .62), EDDA (.42, .62) wie KLALT; BRANDT (−.2, −.75), blick 90; EDDA in 17 (2.6, 2.5) am Einzeltisch (2.6, 1.95); Kantine DU (−1.6, .74), blick −80, EDDA (1.3, 2.34), blick −90, Sitz .45; acht Leute um sie: hintere Bank y 2.34, x .1 .7 1.9 2.5, vordere Bank y 1.42, x .05 1.55 2.05 2.55 (die Lücke x .4..1.2 bleibt frei, durch sie sieht die Kamera Edda). Braucht: A, C, D.

**WZ `e8_wartezimmer` (Gruppe 2), kleiner Neubau im Stil von `e3b_zahnarzt`.** Raum x −4..4, y −3..3. Heller Linoleumboden **leer** (die zwölf Stühle sind Requisiten und müssen rutschen), feste rote Kinderbank (0, 1.95) für zwei, Tür zum Sprechzimmer in der rechten Wand (Öffnung x 4, y 1.4..2.4) offen mit Licht, Plakat mit Zahn und Pflaster, Fenster mit kahlem Baum, Spieltisch, Wanduhr.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tot` | ganzer Raum, über die Stühle hinweg | (−3.1, −4.2, 2.42) → (.4, 1.5, .8), 26, 50 cm nach rechts |
| `bank` | DU und EDDA halbnah | (.55, −1.2, 1.3) → (0, 1.75, 1.0), 29 |
| `aerztin` | Tür halbnah (die zwei vordersten Stühle von nachher hier weglassen) | (1.55, −1.5, 1.88) → (2.8, 1.6, 1.18), 29, 15 cm heran |
| `boden` (steht) | Stuhlbeine und leerer Boden zwischen DU und den anderen | (−1.7, −2.6, 1.35) → (.9, 1.6, .35), 28 |
| `edda` (steht) | EDDA nah vor der Tür | (1.5, −.7, 1.35) → (2.35, 1.3, 1.15), 32 |
Standorte: DU sitzt (−.45, 1.7), EDDA (.45, 1.7), blick −90. **Zwölf Stühle vorher** (alle unter 2,35 m von DU): (−1.4, 2.45) (−2.2, 2.4) (−1.45, 1.35) (−2.3, 1.25) (−1.7, .35) (−.75, .3) (1.3, 2.45) (1.45, 1.35) (.55, .35) (1.4, .3) (.45, 2.6) (−.45, 2.6). ÄRZTIN (3.0, 1.5). **Nachher** (alle unter 2,35 m von ihr): (1.0, 2.4) (1.85, 2.6) (2.7, 2.65) (1.0, 1.45) (1.9, 1.5) (1.2, .5) (2.1, .6) (2.95, .5) (3.6, 2.4) (3.65, .6) (1.6, −.2) (2.5, −.25). Beide Listen als `STUEHLE` in der Fahrtendatei und in `_h.js`. Braucht: B, D.

**GA `e8_garten` (Gruppe 2), Umbau von `e5_garten`.** November: kahler Apfelbaum, dichtes Laub, großer Laubhaufen links neben der Bank. Kein Grill, keine Wäscheleine. **Lange Gartenbank** Mitte (1.05, .3), 4,3 m breit (x −1.1..3.2), Sitz .46. Baum (1.75, 2.0), Laterne am Pfosten (−.95, 1.25). Ansichten `t` Nachmittag, `n` dunkel, Licht aus dem Küchenfenster rechts, Laterne.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tot`, `n_tot` | Bank, Baum, Haufen | t (2.6, −4.7, 1.6) → (.1, .4, .95), 27, 50 cm nach links; n (2.6, −4.9, 1.6) → (.35, .4, .95), 26, 40 cm nach links |
| `t_nah` | DU und OPA halbnah | (.9, −2.6, 1.35) → (.3, .3, 1.02), 29 |
| `t_laub` (steht) | Laubhaufen, 30 Grad von oben | (−1.2, −2.1, 1.35) → (−1.7, .1, .3), 30 |
| `n_nah` | OPA und DU nah, Schläfer rechts im Bild | (−1.3, −2.4, 1.35) → (.2, .3, 1.0), 29 |
Standorte: OPA (.7, .3), DU (−.25, .3), blick −90; Laubhaufen (−1.75, .1), DU liegt darin; abends vier Schläfer (1.5) (2.2) (2.9; .3) und einer quer davor im Gras (1.9, −.7), alle unter 2,40 m von Opa. Braucht: C.

**KU `e8_kueche` (Gruppe 2), Umbau von `kueche` a.** Fenster wie im Original (Mitte x .1, 1,36 breit), dahinter November: Vorgarten, Haustürstufe mit Platz für eine sitzende Figur (−.85, 5.6, z .5). Obstschale raus, Tisch frei. Backofen mit eigenem Fenster und Rauch-Anker `ofen`. Opas Sessel links vorn (−2.6, .6). Ansichten `t` heller Tag, `a` Abendrot, das in Z5 weggeht (`H.dunkler`, Tint von – auf #cfc8e2 in 1 s).
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tisch`, `a_tisch` | Tisch mit allen, Fenster links | (1.2, −2.8, 1.45) → (1.9, .65, 1.0), 28, 40 cm nach rechts |
| `t_ganz` | ganze Küche mit Sessel und Ofen | (.6, −3.1, 1.6) → (−.3, 1.0, 1.0), 24 |
| `t_becker` | Becker vor dem Fenster, Ofen links | (.7, −1.4, 1.4) → (−.5, 1.4, 1.15), 28 |
| `t_du` (steht), `a_mama` (steht) | Stuhl links nah, Zeile und Fenster dahinter | (2.05, −.75, 1.16) → (1.12, .62, 1.06), 28 |
| `t_fenster` (steht) | Fenster nah, Vorgarten mit Stufe lesbar | (.7, .15, 1.8) → (.1, 2.6, 1.62), 34 |
Standorte: DU sitzt (1.05, .6), PAPA sitzt (2.85, .7), MAMA steht (.12, 1.35), in 09 sitzt MAMA links (1.05, .6); BECKER (−.45, 1.35); OPA sitzt im Sessel (−2.6, .6), blick −50; Ofen (−1.6, 2.2). Mama rennt von (1.6, −.4) zum Ofen, vorbei an Becker. Braucht: A, B, C, D.

---
### 3.3 Gezeichnete Bilder und Requisiten (`shots3d/_e8.js`)

Alle Namen mit Vorsatz `e8_`, 400 Einheiten = 1 m für Weltrequisiten, Bildpunkte für 2D-Bilder. Muster und Nachschlagen: `ep07-zeitung/shots3d/_e7.js` (`e7_hand`, `e7_zaehlhand`), `ep06-haus-zieht-um/shots3d/_fahrzeuge.js` (Bus, Auto mit Insassen). Zeichnungen dürfen übernommen und umgefärbt werden, die Dateien der anderen Folgen bleiben unberührt.

| Im Plan | Requisit | Inhalt |
|---|---|---|
| 2D FINGER, 2D ZWEI | `e8_haende`, `e8_zaehler` | Abschnitt 2.2; alle Kanten, `dazu`, Haut und Bündchen je Person, graue rechte Hand (15), Handflächen offen (0), beschlagene Scheibe als Rand (16) |
| 2D Händedruck | `e8_haendedruck` | zwei Unterarme von links und rechts, `von`, `nach` (Haut, Ärmel), Zustände offen, gedrückt, Punkt, grau; Grund weich aus Tageslichtfarbe, in 22 Stadt mit Lichtern |
| 2D Graue Hand | `e8_hand` | eine Hand groß, `f` grau oder Haut |
| 2D Schlösser | `e8_schloss` | Fahrradschloss, Sparschwein, Geschenkeschrank, Hebelkasten, dazu die Gabel |
| 2D Regel | `e8_regel` | Sonnenbogen, zwei Hände, Punkt, Nacht |
| 2D Heft | `e8_heft` | Seiten: `53`, `baelle` (neun Bälle, Kreis, 2,40), `elf`, `zwoelf` (zwölf Kreise), `leer` (oben „Do“), Blättern |
| 2D Chip | `e8_chip` | Handfläche, Tag und Nacht |
| 2D Zuschauer | `e8_sofa` | Sofa von hinten, Umriss mit Fragezeichen, Pizza, Sprechblase |
| 2D Brandt, 2D Denkblase, 2D Alles, 2D Jules Stuhl | `e8_gedanke`, `e8_suchbild`, `e8_stuhlzettel` | Einzelbilder |
| 2D Hände | `e8_basteln` | Hände falten Schleife (lila) und Ballonhund (gelb) |
| 2D Füße, 2D Schuhe, 2D Bart | `e8_fuesse`, `e8_schuhe`, `e8_bart` | Eimer, Turnschuh und Hausschuh, Kakaobart |
| 2D Busfenster | `e8_busfenster` | zwei Fenster, Servietten, Eierbecher, Fahrer von hinten |

In der Welt: `e8_punkt`, `e8_gondel` (vorn und hinten getrennt, Insassen dazwischen), `e8_lampe`, `e8_bus` (weiß-blau, Fenster mit Insassen, Tür `auf: 0..1`), `e8_auto` (fünf Farben), `e8_campingstuhl`, `e8_thermoskanne`, `e8_stuhl` (Wartezimmer, rutscht mit Figur), `e8_tuerblatt` (dreht sich um die Kante, im Profil nur ein Strich), `e8_massband`, `e8_heftzu`, `e8_tuete`, `e8_mandeln` (Regen), `e8_gabel`, `e8_kuchen` (hell, verbrannt), `e8_ei`, `e8_paket` (glatt, zerknittert, winzig), `e8_band`, `e8_schleife` (vier Größen), `e8_eingepackt` (Ben), `e8_ballonhund` (vier oder fünf Beine, Leine), `e8_geige`, `e8_geigenkasten`, `e8_bohrmaschine`, `e8_aktentasche`, `e8_eimer`, `e8_schluessel`, `e8_taschentuch`, `e8_schraubenschluessel`, `e8_beil`, `e8_ball`, `e8_pommes`, `e8_salz`, `e8_topf`, `e8_tablett`, `e8_pudding`, `e8_teller` (Kekse), `e8_kanne`, `e8_lappen`, `e8_laub` (Haufen, Blatt auf Kopf, sechs Häufchen), `e8_rechen`, `e8_brot`, `e8_papierhut`, `e8_kiste`, `e8_feuerwehr`, `e8_pflaster`, `e8_koepfe` (Draufsicht, 2.4), `e8_menge` (gemaltes Band).

### 3.4 Figuren (`cast.js`)

Grundlage `ep01-ein-bein/cast.js`, Muster `ep07-zeitung/cast.js`. **Neu:** `edda` 1,54 m, `koschel` 1,58 m breit (`dims` rund, wie der Drucker in Folge 7, anderes Gesicht), `geige`, `mann`, `ben`, `feuerwehrmann`, `eierkocher`.
Varianten: `du14`, `du14s` (Schal), `du14l` (Laub im Haar) · `edda`, `eddap` (Pflaster), `eddaf` (Fleck auf der Weste, ab 14 Kantine) · `koschel`, `koscheloben` (ohne Mütze), `koschelb` (Lesebrille) · `brandt`, `brandtw` (Weitsprungschuhe), `brandth` (ein Hausschuh, 14) · `mama`, `mamam` (Mantel) · `papa`, `papaj` (offene Jacke) · `opa`, `opasteht`, `opaj` (Jacke, 22) · `becker` · `polizist`, `polizisto` (ohne Mütze) · `torwart`, `busfahrer`, `aerztin`. Dazu `mit1` bis `mit9` (Klasse), `wart1` bis `wart12` (Wartezimmer, 12 klar verschiedene Leute), `m1` bis `m24` (Menge, Schlange, mit Jacken), `kind1` bis `kind3`.
Eine graue Hand ist keine Variante, sondern `sp.handFarbe` zur Laufzeit über `H.A(…, { grau: 1 })`.

---

## 4. Einstellungsplan

**So liest man die Tabellen.** Spalte „ab“ = Beginn des Shots: `3` = Zeile 3 des Kapitels, `3.Fenster` = Wort „Fenster“ in Zeile 3, `3.der#2` = zweites „der“, `3+1.2` = 1,2 s nach Zeilenbeginn (nur wo kein Wort passt, wird bei neuen Stimmen mit geprüft). Im Code `S([3, 'Fenster'], …)`, `S(3, …, { off: 1.2 })`. „Halten“ = Bild steht, `noblink`, keine Kamerafahrt; ist nach dem letzten Wort zu wenig Pause, geht das Halten zu Lasten des nächsten Bilds, nie des Tons. `—` im Ton = nichts, bitte auch nichts dazutun.
**Spiel:** trocken und ruhig, aber das Gesicht lebt: Jede Figur wechselt in jedem Shot über 1,5 s mindestens einmal die Miene (Blick, Braue, Mundwinkel), auch wer zuhört. Die Pointe kommt durch das, was zu sehen ist.
**H.finger-Bilder** sind mit „FINGER“ bezeichnet und stehen in der Spalte Fahrt als 2D.

### 01 hook (51,9 s, Teil A) · Stimmung `spannung`, Z4 aus, ab Z5 `froehlich`, ab Z10 `neugierig`
Witz: Der beste Torwart des Landes hält dem Ball die Tür auf. Und keiner am Pfosten findet das schlimm.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | 2D Händedruck | Zwei Hände groß: eine in Petrolbündchen, eine im Torwarthandschuh. Schütteln | mood `spannung`; `pop` |
| 1.einem | 2D Händedruck | Der rote Punkt springt hinüber, DUs Hand leuchtet, der Handschuh wird grau (`H.sprung` in groß) | `magic`, `plopp` |
| 1.leihen | ST.tot | Volles Stadion, Tag, Tor klein in der Mitte | `applause` leise |
| 2 | ST.tor | Kurzer Rückgriff im selben Licht: DU mit Schal und TORWART vor dem Tor, Hände noch zusammen, DU strahlt | — |
| 2.Torwart | ST.pfosten | TORWART nah am Pfosten, sieht seine graue rechte Hand an, ganz friedlich | — |
| 2.Jetzt | ST.tot | Anzeigetafel springt auf „0:7“. Halten 0,4 s | `tick`; `aww` |
| 3 | ST.tor | Ein Stürmer läuft an, Schuss, der Ball kommt auf uns zu | `kick` |
| 3.Der#2 | ST.tor | TORWART geht in aller Ruhe zwei Schritte zur Seite bis an den Pfosten | — |
| 3.zeigt | ST.pfosten | Er lehnt sich an, streckt höflich den Arm: bitte sehr, da entlang. Miene eines Platzanweisers (`H.BITTE`) | — |
| 4 | ST.tor | Der Ball rollt vorbei ins Netz, wird immer langsamer, liegt. TORWART nickt ihm zu. „0:8“. Halten 0,6 s | `swish`; mood `pause` |
| 5 | ST.reihe | Reihe zwölf: DU mit Schal, rechte Hand rot leuchtend um eine Pommes, PAPA daneben | mood `froehlich` |
| 5.Reihe | ST.reihen | DU nah, isst die leuchtende Pommes, merkt nichts | `munch` |
| 5.neben | ST.reihe | PAPA nickt dem Spielfeld zu. Links und rechts streiten Fans | — |
| 6 | ST.block | Ball fliegt aus dem Feld im Bogen in die Tribüne, wird größer | `kick`, `whoosh` |
| 6.Du | ST.reihen | DUs Hand schießt von allein hoch, Ball klebt darin. DU schaut noch zur Pommes. Links heißt links: Die **linke** Hand fängt, die rechte leuchtet | `punch` leise |
| 7 | ST.block | Alle Tupfen und zwölf echte Köpfe drehen sich auf einen Schlag um. Halten 0,5 s | `whoosh`; auf „um“ Stille |
| 8 | ST.reihen | DU hält Ball und Pommes, wird klein, verlegen, versucht den Ball hinter dem Rücken zu verstecken | — |
| 9 | ST.reihe | **PAPA** mit dem Zuhör-Gesicht, Blick aufs Feld, nimmt sich mit zwei Fingern eine Pommes von DU. **Halten 0,8 s** | `munch` leise |
| 10 | ST.tot | Tafel: Uhr zeigt 79, Sonne tief genug für lange Schatten | mood `neugierig` |
| 10.Sein | ST.pfosten | TORWART am Pfosten, graue Hand, winkt einem Schmetterling, der nicht da ist. BRANDT eine Armlänge daneben | — |
| 10.Sonnenuntergang | ST.reihen | DU blinzelt zur Sonne, guckt auf die rote Hand, schiebt sie in den Ärmel | — |
| 10.In | ST.block | Fans in der Seite schimpfen, hinter dem Tor sitzen sie zurückgelehnt, Füße hoch. Nicht betonen | — |
| 11 | ST.tor | Ballkinder in Schulshirts entlang der Bande, eines gähnt | — |
| 11.Am | ST.brandt | BRANDT mit weißer Kappe, Pfeife um den Hals, Hände in den Taschen | — |
| 11.Sonst | 2D Brandt | Gedankenbild, Rand wolkig: derselbe BRANDT krebsrot, brüllt einen Einwurf an, Kappe hebt ab | `whistle`, `rumble` leise |
| 12 | ST.brandt | Zurück: BRANDT sanft wie im Urlaub, klopft dem Pfosten auf die Schulter. Halten 0,5 s | — |
| 13 | ST.bande | EDDA hinter der Bande, Weste leuchtet, Heft unterm Arm, ernst | — |
| 13.Sie | ST.pfosten | Alle drei im Bild: TORWART, BRANDT, EDDA. Ein Ball zischt weit an ihr vorbei, sie zuckt nicht | `whoosh` |
| 13.Mit | 2D FINGER | Bande weiß, zwei Finger liegen darauf. Zählwerk **2**. Halten bis Kapitelende | `tick` |

### 02 gabel (65,9 s, Teil A) · Stimmung `gemuetlich`, Z4 bis 6 `schleich`, ab Z7 `neugierig`, Z13 aus, ab Z15 `froehlich`
Witz: Es gibt ein Talent im Raum, und es kocht keinen Kuchen, singt nicht und leuchtet nicht. Man sieht es nur an Mamas Füßen.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KU.t_tisch | „6 TAGE VORHER“. Geburtstagstisch, Kuchenplatz leer, vierzehn Kerzen in einer Schachtel. DU mit Papierhut, MAMA, PAPA, OPA im Sessel | mood `gemuetlich`; `tada` leise |
| 1.Frau | KU.t_becker | BECKER kommt herein, Violett, Gabel in der Brusttasche, strahlt | `door` |
| 1.gratuliert | KU.t_tisch | BECKER und DU geben sich die Hand über den Tisch | `pop` |
| 2 | 2D Händedruck | Silberner Punkt springt, DUs Hand leuchtet | `magic`, `plopp` |
| 2.Ihre#2 | 2D Händedruck | BECKERS Hand wird vom Handgelenk zu den Fingerspitzen grau | — |
| 3 | KUALT.e2k8 | Die leuchtende Hand nimmt sich eine Kuchengabel. DUs Kopf am Bildrand sieht ihr überrascht nach | `click` |
| 3.Fahrradschloss | 2D Schlösser | Fahrradschloss groß, Gabel hinein, springt auf | `click` |
| 3.Sparschwein | 2D Schlösser | Sparschwein, Gabel in den Bauch, Klappe auf, Münzen fallen, Schwein guckt beleidigt | `click`, `kasse` leise |
| 3.Geschenkeschrank | 2D Schlösser | Schranktür mit Zettel ohne Schrift, Gabel, auf: Geschenke rutschen heraus. DU wird von einem halb begraben | `click`, `crash` leise |
| 4 | KU.t_becker | BECKER betrachtet die graue Hand, dann ihre Handtasche, ganz sachlich. Hinter ihr ist das Fenster hell | mood `schleich` |
| 5 | KU.t_tisch | MAMA stellt Teller hin, ohne aufzuschauen | `knock` |
| 6 | KU.t_becker | BECKER ehrlich ratlos. **Halten 0,7 s** | — |
| 7 | 2D Regel | Zwei Hände auf Petrolgrund, darüber eine kleine Sonne, die einen Bogen zieht. Punkt springt nach rechts | mood `neugierig`; `pop`, `magic` |
| 7.kannst | 2D Regel | Rechte Hand: Gabel tanzt zwischen den Fingern | — |
| 7.Und#2 | 2D Regel | Linke Hand grau, versucht dieselbe Gabel zu halten, sie fällt | `plopp` |
| 8 | 2D Regel | Ein Finger geht hoch: eine Hand. Weitere Hände wollen herein und prallen sanft ab | `boing` leise |
| 8.Ist | 2D Regel | Sonne sinkt, Punkt fliegt zurück, beide Hände normal | `whistle` leise, `plopp` |
| 8.Danach | 2D Regel | Nacht, Mond. Noch ein Händedruck: nichts. Halten 0,4 s | `wind` leise |
| 9 | KU.t_ganz | OPA im Sessel, erhobener Zeigefinger, der Rest der Familie dreht sich zu ihm | — |
| 9.Liegt | KU.t_tisch | DU, dahinter PAPA, der stolz nickt und keine Ahnung hat | — |
| 9.Bei | KU.t_ganz | OPA reibt sich das Knie. Er schließt kurz die Augen und bleibt gleich so | `creak` |
| 10 | KU.t_tisch | MAMA bleibt mit Teller stehen, Groschen fällt, ehrlich begeistert, zeigt auf BECKER | `ding` |
| 11 | KU.t_becker | Fünf Köpfe rücken von allen Seiten um Beckers graue Hand zusammen | `suspense_hit` leise |
| 11.Da | 2D Graue Hand | Die Hand, groß, grau. Nichts. Ein Krümel fällt herunter. **Halten 0,7 s** | mood `pause`; `tick` |
| 12 | KU.t_becker | BECKER singt mit großer Geste, PAPA hält sich höflich ein Ohr zu | `squeak` |
| 12.Sie#2 | KU.t_tisch | Sie wirft drei Eier hoch, sehr zuversichtlich | `whoosh` |
| 12.Mama | KU.t_ganz | Die Eier sind unten. MAMA nimmt schon einen Lappen vom Haken, bevor das dritte fällt | `splat` ×3 |
| 13 | KU.t_becker | BECKER mit Eigelb am Ärmel, trocken | — |
| 14 | KU.t_du | DU nah. Papierhut rutscht. | — |
| 14.Du | KU.t_du | gleiches Bild, `k.cam` 1,15: DU nickt langsam, das passt schon. **Halten 0,8 s** | — |
| 15 | KU.t_ganz | Rauch aus dem Ofen. MAMA reißt die Arme hoch und rennt los. OPA schläft | mood `froehlich`; `hiss` |
| 15.Neben | KU.t_becker | MAMA kommt in vollem Lauf ins Bild, neben BECKER werden ihre Schritte lang und weich, sie bleibt stehen. Hinter beiden wird das Fenster ganz langsam hell | `skid` leise |
| 16 | KU.t_becker | MAMA betrachtet den schwarzen Kuchen, völlig einverstanden, legt den Kopf schief. Rauch zieht durchs Bild. Halten 0,8 s | — |

### 03 platz (64,8 s, Teil A) · Stimmung `neugierig`, Z6 `schleich`, Z9 bis 12 aus, ab Z13 `ruhig`, ab Z20 `froehlich`
Witz: Edda zählt Finger, DU zählt sie nicht und fragt nach Klavier. Die Lösung der ganzen Folge fällt in Zeile 16.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KL.b_tot | „MONTAG“. Klasse wuselt, DU am Doppeltisch, Platz daneben leer | mood `neugierig`; `bell` |
| 1.Jule | 2D Jules Stuhl | Leerer Stuhl, auf der Lehne ein Zettel mit roten Punkten gemalt | — |
| 1.Da | KL.b_tot | EDDA geht durch die Reihen, orange wie ein Verkehrszeichen, setzt sich | — |
| 1.Edda | KL.b_edda | EDDA nah, richtet die Brille | — |
| 2 | KLALT.e2k1 | BRANDT beugt sich vor den Tisch, Pfeife baumelt | — |
| 3 | KL.b_edda | EDDA, reine Feststellung | — |
| 4 | KLALT.e2k1 | BRANDT mustert die Weste, dann die Streifen, wird unterwegs milder | — |
| 5 | KL.b_edda | EDDA. **Halten 0,6 s**; hinter ihr schmeißt jemand etwas über sie hinweg | `whoosh` leise |
| 6 | 2D FINGER | Tischkante, zehn Finger, Knöchel hell. Zählwerk **10** | mood `schleich`; `creak` |
| 6.Du | KLALT.e2k1 | DU erzählt mit großen Händen von Frau Becker (jongliert drei unsichtbare Eier), EDDA hört zu | — |
| 6.Acht | 2D FINGER | **8** | `tick` ×2 |
| 6.Fünf | 2D FINGER | **5** (gleicher Shot weiter, `n` läuft; kein Schnitt nötig) → auf „Zwei“ **2** | `tick` ×3, `tick` ×3 |
| 7 | KLALT.e2k2 | DU sieht auf ihre Finger, ehrlich interessiert | — |
| 8 | KL.b_fenster | DU hält ihr die Hand hin. Zwei ihrer Finger liegen noch auf der Kante | — |
| 9 | KL.b_edda | EDDA sieht die Hand an wie ein Fundstück, trocken. Halten 0,4 s | mood `pause` |
| 10 | KLALT.e2k4 | Sie klappt das Heft auf, blättert, blättert | `paper` |
| 10.dreiundfünfzig | 2D Heft | Lange Liste gemalter Zeilen, unten eingekringelt **53** | `zip` leise |
| 10.Die | KL.b_edda | EDDA schaut kurz hoch, prüft, ob ihr noch eine einfällt | — |
| 11 | KL.b_edda | gleiches Bild näher (`k.cam` 1,15), sie dreht den Kopf zu DU | — |
| 12 | KLALT.e2k2 | DU zuckt mit den Schultern, fast stolz. Halten 0,4 s | — |
| 13 | 2D FINGER | Zwei Finger, Zählwerk **2**. Dahinter unscharf ihr Gesicht, sie sieht hin | mood `ruhig` |
| 13.Auf#2 | KL.b_fenster | Sie schaut DU an | — |
| 13.Aus | KL.b_rad | Fenster: Kran hebt eine gelbe Gondel ans halbe Riesenrad | `creak` leise |
| 14 | KL.b_edda | EDDA, Brille spiegelt das Rad | — |
| 14.Da | KL.b_fenster | Beide von vorn, hinter ihnen das Rad | — |
| 14.Mir | KL.b_edda | EDDA, eine Spur leiser, sachlich. Kein Mitleid spielen | — |
| 15 | KLALT.e2k2 | DU stirnrunzelnd, praktisch gedacht | — |
| 16 | KL.b_edda | EDDA. Steht, **Halten 0,5 s**. Der wichtigste Satz, genau so nebenbei wie die anderen | — |
| 17 | KLALT.e2k2 | DU winkt ab, grinst | — |
| 18 | KL.b_edda | EDDA nickt einmal, abgehakt | `tick` leise |
| 19 | KLALT.e2k1 | DU springt halb auf, Arme weit, großspurig; EDDA rückt ihr Heft vor ihm in Sicherheit | — |
| 19.Ich#2 | KLALT.e2k2 | DU mustert die eigene Hand, dreht sie, hat schon einen Plan | — |
| 20 | 2D Zuschauer | Zwei Sofaplätze von hinten vor einem leuchtenden Fernseher, links du (leer, Umriss), rechts ein Umriss mit Fragezeichen | mood `froehlich`; `pop` |
| 20.Was | 2D Zuschauer | Über dem Umriss drehen sich drei Bilder: Fußball, durchgestrichen | — |
| 20.Eher | 2D Zuschauer | Pizzakarton, letztes Stück, eine Hand kommt so schnell, dass nur Staub bleibt | `whoosh`, `munch` |
| 20.Schreib | 2D Zuschauer | Eine Sprechblase klappt auf, leer, blinkender Strich | `pop` |
| 21 | 2D Zuschauer | DUs Hand zuckt vor, eine kleine Edda-Hand mit Westenärmel klopft darauf | `knock` |
| 21.Er | 2D Zuschauer | Der Umriss greift ungestört nach dem nächsten Stück | `munch` |

### 04 treppe (39,9 s, Teil A) · Stimmung `schleich`, ab Z6 `ruhig`, ab Z11 `gemuetlich`
Witz: Eine halbe Schule steht im Stau, und die vorderste Reihe macht Pause. Mit Lineal getrennt.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TR.a_oben | EDDA steht oben am Geländer, hinter ihr drängt die Schule | mood `schleich`; `bell` leise |
| 1.Zehn | 2D FINGER | Handlauf Holz, zehn Finger, **10** | `creak` |
| 1.hinter | TR.a_tot | Totale: ein oranger Punkt, dahinter Stau bis in den Flur | `honk` leise |
| 2 | TR.a_lauf | DU schiebt sich an der Wand lang, Schulter an den Fliesen | — |
| 2.Runter | TR.a_oben | DU neben ihr, Blick streng geradeaus, sieht den Treppenrand nicht an | — |
| 3 | TR.a_hand | EDDA erklärt es wie eine Gebrauchsanweisung | — |
| 4 | TR.a_hand | DU rechnet | — |
| 5 | TR.a_hand | EDDA. **Halten 0,5 s** (gleicher Shot wie Z3 und Z4, nur `k.cam` 1,12 auf EDDA) | — |
| 6 | 2D FINGER | Von rechts kommt **ein** Finger mit Petrolbündchen und legt sich neben ihre zehn | mood `ruhig`; `tick` leise |
| 7 | TR.a_hand | DU, ganz selbstverständlich | — |
| 8 | TR.a_hand | EDDA sieht den Finger an, dann DU, dann den Finger | — |
| 8.Dann | 2D FINGER | Ihr linker Daumen hebt ab. Zählwerk bleibt noch stehen | — |
| 9 | 2D FINGER | **9** … auf „Acht“ **8** | `tick`, `tick` |
| 9.Stufe | TR.a_lauf | Beide gehen, DU an der Wand, EDDA am Geländer, je Stufe ein Finger weniger (Zählwerk klein nicht nötig) | `tick` je Stufe |
| 9.Weiter | TR.a_tot | Oben Fäuste und offene Münder | `honk` leise |
| 9.Die | TR.a_lauf | Direkt hinter den beiden sitzen drei auf den Stufen und packen in Ruhe Pausenbrote aus. Einer bietet dem anderen Gurke an | `paper` |
| 10 | 2D FINGER | Leeres Geländerende, eine Hand schwebt darüber. Zählwerk **0**. Halten 0,5 s | `ding` leise |
| 11 | TR.a_unten | EDDA kramt in der Westentasche | mood `gemuetlich` |
| 11.blauen | 2D Chip | Der Chip in ihrer Handfläche, Riesenrad geprägt, glänzt | `ding` leise |
| 11.Eine#2 | TR.a_unten | DU nimmt ihn, dreht ihn, steckt ihn ein | — |
| 12 | TR.a_unten | EDDA schaut zum Fenster, als könnte man von hier etwas sehen | — |
| 12.Daneben | TR.a_unten | näher (`k.cam` 1,18): nur EDDA, die Stimme bleibt sachlich, der Blick nicht. DU versteht es und sagt nichts | — |

### 05 schulter (16,5 s, Teil A) · Stimmung `gemuetlich`, Z5 aus
Witz: Der nervöseste Mann der Stadt gegen den gemütlichsten Sitzplatz der Welt.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | BU.t_tot | Haltestelle, MANN allein auf der Bank, Aktentasche auf den Knien | mood `gemuetlich` |
| 1.Ein | BU.t_bank | MANN guckt auf die Uhr, auf die Straße, auf die Uhr. Knie wippt | `tick` ×3 |
| 2 | BU.t_bank | DU kommt von rechts und setzt sich. Das Knie bleibt sofort stehen | — |
| 3 | BU.t_banknah | Sein Kopf sinkt in Zeitlupe auf DUs Schulter | `snore` |
| 4 | BU.t_banknah | DU guckt auf den Kopf, dann in die Ferne, sehr daran gewöhnt | `snore` |
| 4.Du | BU.t_bank | Halbnah, ganz still: ein gelbes Blatt fällt auf seine Aktentasche, keiner räumt es weg | — |
| 5 | BU.t_tot | Bus schiebt sich herein | `engine`, `brake` |
| 5.du | BU.t_bank | DU steht auf und geht aus dem Bild | — |
| 5.der#2 | BU.t_bank | MANN kippt langsam wie ein Baum und schläft im Liegen weiter. **Halten 0,8 s** | mood `pause`; `thud` |

### 06 schleife (37,4 s, Teil A) · Stimmung `froehlich`, Z2 `ruhig`, Z6 aus, ab Z7 `schleich`, Z9 `neugierig`
Witz: Man rechnet mit Weitsprung und bekommt Geschenkpapier. Und Liegestütze ohne Stütze.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SP.tot | „DIENSTAG“. Sportplatz, Klasse in zwei Reihen, Sandgrube | mood `froehlich`; `whistle` |
| 1.Herr | SP.brandt | BRANDT, Brust raus, hinter ihm denkt man sich Pokale; er springt im Stand zehn Zentimeter | `hop` |
| 1.Du | SP.brandt | DU gibt ihm die Hand, lila Punkt springt, Brandts Hand wird grau | `pop`, `magic`, `plopp` |
| 2 | SP.brandt | DU neben ihm, Schultern sinken, sieht sehr zufrieden aus: So fühlt sich Können an | mood `ruhig` |
| 3 | SP.lauf | DU rennt an, Blick auf die Grube, sauberer Laufstil | mood `froehlich`; `drum` leise |
| 3.Deine | SP.band | Kurz vor dem Balken: Die lila Hände greifen sich das rot-weiße Absperrband, DUs Beine laufen noch zwei Schritte weiter | `brake`, `zip` |
| 4 | SP.brandt | BRANDT erschrickt und versteckt hinter dem Rücken ein ordentlich verpacktes Päckchen | `gasp` leise |
| 4.Geschenke | 2D Hände | DUs lila Hände falten, ziehen, eine perfekte Schleife. Blumenladenqualität | `paper`, `tada` leise |
| 5 | SP.band | Der Ball, quadratisch eingepackt, mit Schleife | `zip` |
| 5.Das | SP.tot | Das kleine Tor hinten: Schleife, drei Meter breit | `zip` |
| 5.Ben | SP.klasse | BEN bis zur Nase eingewickelt, blinzelt | `zip`, `squeak` |
| 5.Alles | SP.klasse | BEN bekommt die Schleife auf den Kopf. DU begutachtet. Halten 0,5 s | `pop` |
| 6 | SP.brandt | BRANDT brüllt. In den Händen ein zerknittertes Geburtstagspaket, an dem beide Hände mit Klebeband festkleben | mood `pause`; `whistle` |
| 6.Alle | SP.tot | Die Klasse fällt auf Kommando um. BEN hüpft hinten durchs Bild, ab jetzt immer | `thud` ×2, `hop` |
| 7 | SP.klasse | Weit weg: sieben Kinder pumpen sauber im Takt | mood `schleich`; `drum` leise |
| 7.Wer#2 | SP.klasse | (Fahrt läuft nach rechts) Direkt bei ihm: Ein Kind legt sich hin, noch halbwegs Richtung Liegestütz | — |
| 7.Auf | SP.klasse | … dreht sich um, Hände hinter den Kopf. Zwei weitere, Wolken gucken. Halten 0,4 s | `aww` leise |
| 8 | SP.brandt | BRANDT brüllt nach unten, aber schon ein bisschen ratlos. Das Paket klebt noch | — |
| 8.Wo | SP.band | Von oben die Drei auf dem Rücken: Einer zeigt freundlich in den Himmel | — |
| 9 | SP.band | Im Gras läuft ein gelbes Maßband von Brandts Schuhen aus dem Bild | mood `neugierig`; `zip` leise |
| 9.Am | SP.edda | Am anderen Ende hockt EDDA und liest ab | — |
| 10 | SP.edda | EDDA lässt das Band einschnappen, schreibt eine Zahl ins Heft, guckt auf BRANDT, dann auf DU. Halten 0,5 s. BEN hüpft hinten vorbei | `zip`, `click` |

### 07 tuer (22,4 s, Teil B) · Stimmung `froehlich`, Z3 aus, ab Z4 `gemuetlich`
Witz: Ein Zentimeter ist eine Kunst. Und ohne sie wartet ein Bus auf Eier.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | BU.t_tot | „MITTWOCH“. DU sprintet zum Bus, die Tür schließt genau vor der Nase, BUSFAHRER hebt die Hand zum Gruß | mood `froehlich`; `hiss`, `door` |
| 1.vor | 2D Händedruck | Tür doch noch einmal auf: Hand in Hand, hellblauer Punkt springt | `pop`, `magic`, `plopp` |
| 2 | TR.f_quer | DU geht zufrieden den Flur entlang, hinter DU fällt die erste Tür zu | `door` |
| 2.jede | TR.f_quer | Zweite Tür, zu. Ein Schüler mit Tablett bremst | `door` |
| 2.Einen | TR.f_nase | BRANDTS Nase, daneben die Türkante. Ein Zentimeter Luft. Halten 0,5 s | `door`; `squeak` leise |
| 3 | TR.f_nase | BRANDT im Profil brüllt die Tür an, die Kappe ist nach hinten gerutscht | mood `pause` |
| 3.Wir | TR.f_nase | gekränkt, nicht böse (`k.cam` 1,12) | — |
| 4 | BU.t_bus | Der Bus steht mit offener Tür an der Haltestelle, BUSFAHRER am Steuer, graue Hand, winkt freundlich nach oben | mood `gemuetlich`; `engine` leise |
| 4.auf | BU.t_stock | Fenster dritter Stock: Mann im Bademantel zeigt auf einen Topf, hebt vier Finger | `bubbles` |
| 4.Der#2 | BU.t_stock | näher (`k.cam` 1,18): Er pustet auf den Löffel. Kein bisschen in Eile | — |
| 5 | BU.t_bus | Hinterer Teil des Busses: Fäuste und Stirnen an den Scheiben | `knock` ×4 |
| 5.Vorne | 2D Busfenster | Zwei vordere Fenster: Leute mit Servietten auf dem Schoß und Eierbechern bereit | — |
| 5.fragt | 2D Busfenster | Einer tippt dem BUSFAHRER auf die Schulter, macht die Streubewegung. Der reicht einen Salzstreuer nach hinten. Halten 0,5 s | `ding` leise |

### 08 nicken (57,8 s, Teil B) · Stimmung `gemuetlich`, ab Z3 `froehlich`, Z11 `ruhig`, Z13 aus, ab Z15 `ruhig`
Witz: DU hört so gut zu, dass sogar Herr Koschel weint, und denkt dabei an Mandeln. Dann geht das Gesicht aus wie ein Rollo.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KUALT.e2k4 | „DONNERSTAG“. PAPA, Morgenlicht, dreht einen Schraubenzieher in den Händen, falsch herum | mood `gemuetlich` |
| 1.Er | KUALT.e2k4 | DUs Hand kommt ins Bild, beiger Punkt springt | `pop`, `magic`, `plopp` |
| 2 | KUALT.e2k4 | PAPA setzt das Zuhör-Gesicht auf … und es hält nicht mehr, es rutscht ihm herunter. Er wundert sich | `slide_down` |
| 3 | RU.t_tot | Erstes Bild vom fertigen Riesenrad, tiefe Sonne, es dreht sich. Groß wirken lassen | mood `froehlich`; `swish` leise |
| 3.Edda | RU.t_gel | DU und EDDA am Geländer. DU mit beiger rechter Hand, dahinter drängelt die Schlange | — |
| 3.Herr | RU.t_hebel | KOSCHEL gibt nacheinander Leuten die Hand, zack, zack. DU streckt nur die linke hin, die hat Pause | `pop` leise ×2 |
| 4 | RU.t_hebel | KOSCHEL breitet die Arme aus und ruft die Durchsage, der Schnauzer bebt | `horn` leise |
| 4.Viertausend | RU.t_rad | Hinauf ins Gestänge | — |
| 4.Die | RU.t_hebel | Er zeigt mit dem Schraubenschlüssel steil nach oben, zärtlich | `ding` |
| 5 | RU.t_gel | DU: Zuhör-Gesicht rastet ein, begeistert ohne jeden Inhalt. EDDA sieht DU von der Seite an | `click` leise |
| 6 | RU.t_gel | DU nickt, nickt, nickt; die Augen wandern Millimeter für Millimeter nach rechts | — |
| 6.Du | 2D Denkblase | Über DUs nickendem Kopf: eine einzelne Mandel, sie dreht sich | `pop` |
| 6.Der | RU.t_stand | Der Stand, Dampf, Tüten in Reih und Glied | `hiss` leise |
| 7 | RU.t_pult | KOSCHELS Hände am Kasten, der Schlüssel steckt groß daneben. Lampe an einer Gondel grün | `click` |
| 7.Rote | RU.t_pult | rot; der Zeigefinger geht hoch | `click` |
| 7.Und | RU.t_hebel | KOSCHEL, feierlich, das ist ein Gesetz | — |
| 8 | RU.t_gel | DU, dasselbe Gesicht, derselbe Neigungswinkel | — |
| 9 | RU.t_hebel | KOSCHEL, zum ersten Mal ohne Durchsage-Stimme, tippt sich an die Brust | — |
| 10 | RU.t_gel | DU, exakt Papas Ton aus 01. **Halten 0,7 s** | — |
| 11 | RU.t_hebel | KOSCHEL nimmt die Mütze ab | mood `ruhig` |
| 11.Er | RU.t_hebel | Er schnäuzt sich in ein Taschentuch, aus dem ein Schraubenschlüssel fällt | `honk` leise, `metal` |
| 12 | RU.t_geln | EDDA, schaut zum Einstieg, nicht zu DU | — |
| 13 | 2D FINGER | Geländer gelb, **8** | `creak` |
| 13.Da | RU.t_tot | Sonne berührt den Rand, Schatten laufen über den Platz | mood `pause` |
| 13.dein | RU.d_gel | Der beige Punkt springt hoch aus dem Bild, DU schaut ihm nach. Hinter DUs Rücken wird es kurz hell. Das Gesicht fällt herunter wie ein Rollo | `whistle` leise, `slide_down`, `plopp` |
| 14 | RU.d_gel | DU blinzelt, sieht sich um wie nach dem Aufwachen. Halten 0,4 s | — |
| 15 | 2D FINGER | **8 → 2**, sechs Finger gehen gleichzeitig hoch, still | mood `ruhig`; `tick` |
| 15.Edda | RU.d_geln | EDDA betrachtet ihre Hände | — |
| 15.Dann | RU.d_geln | und dann DU, sehr genau. In der Schlange hinter ihnen gähnen zwei | — |
| 16 | RU.d_geln | EDDA, fast ein Lächeln (`k.cam` 1,12) | — |
| 17 | RU.d_gel | DU zeigt die leeren Handflächen, empört; EDDA schaut auf die Hände, dann weg. Das Rad geht hinter ihnen aus dem Takt weiter. Halten 0,6 s | — |

### 09 hochzeit (17,5 s, Teil B) · Stimmung `gemuetlich`, Z5 aus
Witz: Die friedlichste Ehekrise der Welt hat ein Ablaufdatum: Sonnenuntergang.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KU.a_tisch | MAMA links, PAPA rechts, Kekse in der Mitte, Abendrot im Fenster. MAMA erzählt und zeigt auf einen Backenzahn | mood `gemuetlich` |
| 1.Papa | KUALT.e2k4 | PAPA, Augen folgen einem unsichtbaren Ball von links nach rechts | `kick` ganz leise |
| 1.Heute | KUALT.e2k4 | Er zuckt mit dem Fuß, Mund „Tor“, kein Gesicht mehr davor. Seine Hand ist grau | `applause` ganz leise |
| 2 | KU.a_mama | MAMA, ehrlich neugierig, gar nicht böse | mood `pause` |
| 3 | KUALT.e2k4 | PAPA, ebenso ehrlich. **Halten 0,6 s** | — |
| 4 | KU.a_mama | MAMA erleichtert, legt den Kopf schief | mood `gemuetlich` |
| 4.Keks | KU.a_tisch | **Rückblende R.keks:** Sie schiebt ihm den Teller hin. Er nimmt einen. Beide kauen | `munch` |
| 5 | KU.a_tisch | Das Abendrot wandert aus dem Fenster, die Küche wird eine Stufe kühler | mood `pause`; `tick` ×2 |
| 6 | KU.a_mama | Genau eine Sekunde später: MAMA hört auf zu kauen, Augen groß, Teller wird langsam zurückgezogen. **Halten 0,8 s** | `brake` leise |

### 10 pfosten (24,3 s, Teil B) · Stimmung `gross` leise, Z4 aus, ab Z6 `neugierig`
Witz: Wut mit Reichweite. Drei Schritte vor, drei zurück.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | ST.tot | „SAMSTAG“, Tafel „0:9“. Lange Schatten | mood `gross` leise; `whistle` |
| 1.Abpfiff | ST.pfosten | TORWART winkt dem letzten Ball hinterher, BRANDT entspannt daneben, EDDA an der Bande mit Stift | `applause` leise |
| 2 | ST.weg | BRANDT schlendert los. Ein Schritt | `tick` |
| 2.Zwei | ST.weg | Schultern gehen hoch | `tick` |
| 2.Drei | ST.weg | Hals rot, Hände Fäuste | `tick` |
| 3 | ST.weg | BRANDT explodiert, Kappe hebt ab (`k.cam` 1,15). Halten 0,3 s | `whistle`, mood `pause` |
| 4 | ST.weg | Er stürmt zurück | `drum` |
| 4.Zwei | ST.weg | Schritt wird kürzer, Fäuste gehen auf | — |
| 4.Eins | ST.pfosten | Er steht wieder am Pfosten, sieht den erhobenen Zeigefinger an und nimmt ihn herunter. **Rückblende R.pfosten:** diese Haltung | — |
| 5 | ST.brandt | BRANDT klopft dem TORWART auf den Rücken. Samt. **Halten 0,6 s** | — |
| 6 | ST.weg | Zeitraffer: raus, rein, raus, rein, Beine wie ein Aufziehmännchen | mood `neugierig`; `boing` leise ×4 |
| 6.Edda | ST.bande | EDDA schreibt, ohne hinzusehen. Maßband liegt auf der Bande | `zip` leise |
| 6.Bälle | 2D Heft | Seite: neun kleine Bälle in einer Reihe, jeder mit Pfeil vorbei an einem Strichmädchen mit Weste | `tick` ×3 |
| 6.vorbeigeflogen | 2D Heft | Darunter ein Kreis, Strichmann in der Mitte, daneben „2,40“ halb unter dem Daumen | — |
| 6.Zur | ST.tor | Rückgriff: TORWART und Ballkinder ziehen zum anderen Tor um, EDDA trägt die Weste wie einen Umzugskarton hinterher, genau im gleichen Abstand | `hop` leise |

### 11 stuehle (38,1 s, Teil B) · Stimmung `gemuetlich`, Z4 aus, ab Z7 `froehlich`, Z11 `neugierig`
Witz: Zwölf Stühle haben eine Meinung. Edda bittet um genau das, was DU gerade verschenkt.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | WZ.tot | Wartezimmer, zwölf Leute im Kreis der Stühle, völlig entspannt, einer strickt, einer schläft | mood `gemuetlich`; `tock` leise |
| 1.Im#2 | WZ.bank | DU und EDDA in der Mitte auf der roten Bank | — |
| 1.Du | WZ.bank | DU gähnt, ansteckend: der Nachbar gähnt mit | — |
| 2 | WZ.bank | EDDA sieht DU nicht an, dreht das Ende vom Maßband. | — |
| 2.Nur | WZ.bank | näher (`k.cam` 1,15), jetzt sieht sie hin | — |
| 3 | WZ.bank | DU springt auf, die Idee! EDDA bleibt mit halb offenem Mund sitzen | — |
| 4 | WZ.aerztin | ÄRZTIN in der Tür, Mundschutz am Kinn, Luftballon in der Kitteltasche | `door`; mood `pause` |
| 4.Du | WZ.aerztin | Händedruck, gelber Punkt springt | `pop`, `magic`, `plopp` |
| 5 | WZ.boden | Stuhlbeine zittern | `shiver`, `knock` leise |
| 5.Dann | WZ.tot | **Rückblende R.stuehle:** Alle zwölf Stühle rutschen samt Leuten quer durch den Raum, die Leute lesen weiter | `skid` ×2, `squeak` |
| 5.Weg | WZ.tot | Zwischen DU und den anderen ist auf einmal viel Boden | `skid` |
| 5.rüber | WZ.aerztin | Zwölf Leute dicht um die ÄRZTIN, rücken noch einmal zurecht. Halten 0,4 s | `squeak` leise |
| 6 | WZ.aerztin | ÄRZTIN dreht geübt einen Ballon … | `squeak` ×2 |
| 6.Bis | WZ.aerztin | … und reicht einem Kind einen Hund mit **fünf Beinen**. Das Kind bedankt sich höflich. Halten 0,6 s | `boing` leise |
| 7 | 2D Hände | DUs gelbe Hände knoten in zwei Sekunden einen perfekten Hund | mood `froehlich`; `squeak` ×3 |
| 7.Mit | WZ.bank | Hund mit Leine. EDDA hält ihn, als wäre er echt | `bark` leise |
| 7.Sie | WZ.aerztin | EDDA geht an der ÄRZTIN vorbei durch die Tür, der Hund schwebt hinterher | — |
| 7.Alleine | WZ.tot | DU sitzt allein auf der Bank, leerer Raum, sehr stolz | `door` leise |
| 8 | WZ.edda | EDDA kommt heraus, Pflaster am Arm | — |
| 8.sind | 2D FINGER | Offene Hände, Handflächen oben, Hundeleine drin. Zählwerk **0** | `ding` leise |
| 9 | WZ.edda | EDDA, ehrlich verblüfft | — |
| 10 | WZ.bank | DU zeigt auf den Hund, Beweis geführt | — |
| 11 | WZ.edda | EDDA dreht sich langsam um | mood `neugierig` |
| 11.guckt | 2D Graue Hand | Die Hand der ÄRZTIN am Türrahmen, **grau**, kein Punkt | — |
| 11.Hand | WZ.edda | EDDA zieht das Maßband ein Stück heraus. Halten 0,6 s | `zip` leise |

### 12 nummern (31,7 s, Teil B) · Stimmung `froehlich`, Z3 `ruhig`, Z5 aus, Z7 aus
Witz: Fünfzig Leute wollen DUs Hand. Eine will, dass DU sich hinsetzt.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SR.h_tot | Dunkel, warmes Haus, Schlange aus dem Tor den Gehweg entlang | mood `froehlich` |
| 1.Jeder | SR.h_reihe | Leute mit Beweisstücken: Pokal, Kochlöffel, Einrad, ein Mann mit gar nichts und Hoffnung. BRANDT in Weitsprungschuhen, dreht sich weg | — |
| 2 | SR.h_tuer | GEIGE steht vor DU, Kasten in der Linken | — |
| 2.Und | SR.h_tuer | Rechte Hand: Bohrmaschine, einmal kurz | `engine` kurz, hoch |
| 3 | SR.h_zaun | EDDA hinter dem Zaun, neben der Schlange, im Laternenlicht | mood `ruhig` |
| 3.Vier | 2D FINGER | Zaunlatten, **4** | `creak` leise |
| 3.Du | SR.h_zaun | DU eilt im Garten vorbei, bleibt eine Sekunde stehen, legt einen Finger dazu | — |
| 4 | SR.h_zaun | DU, schon halb im Weitergehen, freundlich, Kopf bei der Schlange | — |
| 5 | 2D FINGER | **3**, **2** (`dazu: 1`) | `tick`, `tick` |
| 5.Da | SR.h_tuer | DU ist schon an der Haustür und nickt dem Nächsten zu | — |
| 5.Vier | 2D FINGER | DUs Finger ist weg. **4** | mood `pause`; `tick` ×2 |
| 6 | SR.h_tuer | DU ruft über die Schulter zum Zaun, großzügig | — |
| 7 | SR.h_zaun | EDDA. Schaut auf den Platz neben sich | — |
| 7.Ich | SR.h_zaun | näher (`k.cam` 1,18). Halten 0,5 s nach „hinsetzt“ | — |
| 8 | SR.h_tuer | DU: beide Daumen, schon wieder umgedreht. Hinter DU auf der Stufe wären drei Plätze frei | mood `froehlich` |
| 8.Erst | SR.h_tot | Totale: Trubel links, rechts vom Tor ein oranger Punkt, allein | — |

### 13 orgel (60,0 s, Teil B) · Stimmung `froehlich`, Z2 aus, Z4 `schleich`, Z5 aus, Z6 bis 9 `kapelle`, ab Z10 aus, Z15 `ruhig`
Witz: Der größte Triumph der Folge, und Edda hält ein Schild aus neun Fingern hoch, das keiner lesen kann.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SR.k_poli | POLIZIST auf dem Podest dirigiert den Verkehr wie ein Orchester | mood `froehlich`; `honk` |
| 1.Ihr | SR.k_poli | Händedruck mit DU, blauer Punkt | `pop`, `magic`, `plopp` |
| 1.Danach | SR.k_poli | Er winkt. Winkt größer. Graue Hand | — |
| 1.keiner | SR.k_tot | Kreuzung frei, zwei Autos direkt vor ihm, keiner rührt sich | mood `pause`; `wind` leise |
| 2 | SR.k_poli | POLIZIST fleht. Halten 0,4 s | — |
| 3 | SR.k_tot | Motor aus, Fenster runter | `engine` kurz, `click` ×2 |
| 3.Einer | SR.k_tot | Fahrer klappt zwei Campingstühle auf, genau neben dem Podest, bietet dem anderen Fahrer einen an, Thermoskanne | `creak`, `sip` |
| 3.Dahinter | SR.k_stau | Autoschlange bis zum Horizont, alles hupt | `honk` ×4 |
| 4 | RU.t_orgel | Rummel, DU mit einem Eimer unterm Arm vor fünf Drehorgeln | mood `schleich`; `metal` leise |
| 4.Höher | 2D Füße | DUs Schuhe auf dem Eimer, dreißig Zentimeter überm Boden, die Zehen klammern | `creak` |
| 4.Fünf | RU.t_orgel | Fünf Spieler kurbeln gegeneinander an, Leute halten sich die Ohren zu und kauen | `horn`, `streng` |
| 5 | RU.t_eimer | DU hebt beide Arme, blaue Hand leuchtet | — |
| 5.Stille | RU.t_eimer | Fäuste zu. **Ton komplett weg** | mood `pause` |
| 5.Vierhundert | RU.t_platz | Menge, alle Kiefer stehen still, einer mit halber Mandel. **Halten 0,8 s** | absolute Stille |
| 6 | RU.t_eimer | Hände auf | — |
| 6.Ein | RU.t_orgel | Fünf Orgeln, ein Lied, alle fünf Spieler im selben Takt. Das Rad dreht im Takt | mood `kapelle`; `tada` leise |
| 7 | SR.k_stau | Alle Autos hupen im Takt, Scheibenwischer schwenken mit | `honk` ×3 im Takt |
| 8 | RU.t_eimer | DU dirigiert, sucht EDDA, zeigt: für dich! | — |
| 8.Sie | RU.t_geln | EDDA am Geländer, beide Hände erhoben | — |
| 8.neun | 2D FINGER | Neun Finger in der Luft, Zählwerk **9**, dahinter ihr Gesicht: kein Wunsch | `tick` |
| 9 | RU.t_eimer | DU versteht: neun! Schlägt neunmal zu, strahlt | `drum` ×9 auf den Rest der Zeile verteilt |
| 10 | RU.t_tot | Letzter Ton, Sonne weg, Lichterketten springen an | mood `pause`; `bass_drop` leise |
| 10.Das | RU.d_orgel | Der blaue Punkt steigt hoch und fliegt nach links | `whistle` leise |
| 10.Polizisten | RU.d_poli | landet beim POLIZISTEN, Hand wieder rosig | `plopp` |
| 10.Du | RU.d_orgel | DU von der Seite, sieht nach links, dem Blau nach | — |
| 10.Edda | RU.d_geln | **EDDA guckt an der Kamera vorbei hinter DU, heller Schein auf beiden Brillengläsern.** Quelle nie zeigen. Halten 0,6 s | — |
| 11 | RU.d_platz | Vierhundert klatschen | `applause` |
| 11.Der | RU.d_poli | POLIZIST nimmt die Mütze ab | `applause` leiser |
| 12 | RU.d_poli | POLIZIST, sehr bewegt, `touched`, sieht auf seine Hände | — |
| 13 | RU.d_poli | dreht sich freundlich zu DU | — |
| 14 | 2D Graue Hand | DUs eigene Hand, ganz normal, nichts. Halten 0,5 s | — |
| 15 | RU.d_geln | EDDA, unbewegt, Hände oben | mood `ruhig` |
| 15.neun | 2D FINGER | Neun Finger, Zählwerk **9**. Halten bis Ende | — |

### 14 heft (32,3 s, Teil C) · Stimmung `neugierig`, Z6 `schleich`, ab Z7 aus, Z9 `ruhig`
Witz: Beide sehen alles. Eine schreibt es auf, einer sagt es.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | 2D Händedruck | Eine dunkle Hand, flach hingehalten, Morgenlicht. DUs Hand zögert | mood `neugierig` |
| 1.Edda | KL.c_fenster | EDDA steht am Tisch, Arm ausgestreckt, wischt die Hand vorher noch einmal an der Weste ab | — |
| 1.Trotz | KLALT.e2k2 | DU, überrumpelt und geschmeichelt | — |
| 2 | KL.c_fenster | DU nimmt die Hand noch nicht, neugierig | — |
| 3 | KL.c_edda | EDDA. Halten 0,4 s | — |
| 4 | 2D Händedruck | Grüner Punkt springt | `pop`, `magic`, `plopp` |
| 4.Und | KLALT.e2k2 | DUs Augen werden groß, Pupillen springen von Punkt zu Punkt | `tick` ×3 |
| 4.Alles | 2D Alles | Klasse als Suchbild: feine grüne Linien zu einem offenen Schnürsenkel, einem Kaugummi, einem Spickzettel im Ärmel | `tick` ×4 |
| 5 | KL.c_edda | EDDA, graue Hand auf dem Heft | — |
| 5.Sie#2 | KLALT.e2k4 | Heft, eng beschrieben, Stift | `zip` leise |
| 5.Du | KL.c_tot | DU steigt mit einem Bein auf den Stuhl, holt Luft | — |
| 6 | KL.c_tot | DU zeigt, überdreht. BRANDT sieht nach unten | mood `schleich` |
| 6.zwei | 2D Schuhe | Ein Turnschuh, ein Hausschuh | `ding` leise |
| 6.Und | KL.c_tot | DU zeigt auf ein Mädchen und gleich auf das nächste, zwei Köpfe laufen rot an | `gasp` |
| 6.Und#2 | KL.c_tot | (`k.cam` 1,15) Ein Junge mit stolzem Schnurrbart | — |
| 6.Kakao | 2D Bart | Der Junge leckt sich die Oberlippe. Kein Bart mehr. Halten 0,4 s | `sip` |
| 7 | KL.k_du | DU allein am Tisch, Tablett, dreht den Löffel | mood `pause` |
| 8 | KL.k_tot | Zwei Tische: einer leer, einer voll | — |
| 8.Neben | KL.k_edda | Neun Leute eng um EDDA, einer teilt seinen Pudding. Keiner redet laut | `munch` leise |
| 8.Einer | KL.k_edda | (`k.cam` 1,18) Mitschüler schläft an ihrer Schulter, Mund auf der Weste. EDDA sitzt kerzengerade, damit er nicht kippt | `snore` |
| 9 | KL.k_edda | EDDA schaut in die Runde, zählt mit den Augen | mood `ruhig` |
| 9.Die | 2D Heft | Seite, oben „Do“, sonst leer. Der Stift liegt quer darauf. Halten 0,6 s | — |

### 15 zaun (30,1 s, Teil C) · Stimmung `ruhig`, Z3 bis 5 aus, Z6 `spannung` leise, ab Z7 `traurig`, Z8 aus
Witz bleibt aus. Es ist das erste Mal, dass die gute Absicht wehtut.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | RU.t_tot | Riesenrad, tiefe Sonne | mood `ruhig` |
| 1.Ohne | RU.t_einst | EDDA in der Schlange, elf Leute als sauberer Halbkreis um sie, gähnen, plaudern leise | — |
| 1.keiner | RU.t_platz | Eine zweite Schlange am Stand: dort wird geschubst | — |
| 1.Nur | RU.t_geln | EDDA zwischen ruhigen Leuten, Schultern an den Ohren | — |
| 1.zehn | 2D FINGER | Geländer gelb, **10**, die rechte Hand grau. Zählwerk ruckt | `creak` |
| 2 | RU.z_tot | DU klein hinter dem langen Zaun, grüne Hand auf der Latte | `wind` leise |
| 2.Auf | RU.t_fern | Tele: EDDA winzig, zwischen den Leuten | — |
| 3 | RU.z_du | DU ruft, laut, meint es gut, Hände als Trichter | mood `pause` |
| 3.Das | RU.z_du | (`k.cam` 1,15) DU hört sich selbst beim letzten Wort | — |
| 4 | RU.t_fern | Elf Köpfe drehen sich zu EDDA, nicht zu DU. Exakt gleichzeitig | `whoosh` leise |
| 5 | RU.t_geln | EDDA nah. Sie macht sich kleiner. **Halten 1,0 s, ganz still, nichts drüberlegen** | — |
| 6 | RU.t_einst | KOSCHEL hält den Bügel der gelben Gondel auf, die Mütze in der anderen Hand | mood `spannung` leise |
| 6.Edda | RU.t_geln | EDDA schüttelt den Kopf, die Hände bleiben | — |
| 7 | RU.t_tot | Sonne sinkt hinter die Stadt | mood `traurig` |
| 7.Das | RU.z_du | Der grüne Punkt steigt hoch und weg. DU guckt ihm nach. Hinter DU wird es kurz hell, die kahlen Bäume leuchten auf | `whistle` leise, `plopp` leise |
| 7.Du | RU.z_du | DUs Augen beruhigen sich, das Gesicht nicht | — |
| 8 | RU.d_gel | Der Platz am Geländer: leer. EDDA ist weg. Halten bis Ende | mood `pause` |

### 16 bank (36,8 s, Teil C) · Stimmung `ruhig`, Z6 bis 9 aus, ab Z11 `traurig`
Witz: Die richtige Antwort klingt wie eine Beleidigung.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | BU.d_tot | Dämmerung, Laterne, MANN auf der Bank | mood `ruhig` |
| 1.Du | BU.d_bank | DU setzt sich, MANN sinkt sofort an die Schulter, geübt | `snore` leise |
| 2 | BU.d_bank | EDDA kommt von rechts, setzt sich auf die andere Seite, lässt keine Lücke | — |
| 2.Zwei | 2D FINGER | Bankkante, **2** | `tick` leise |
| 3 | BU.d_banknah | DU schaut geradeaus, fragt nebenbei, will es dringend wissen | — |
| 4 | BU.d_banknah | EDDA nickt zur Straße | — |
| 5 | BU.d_banknah | (`k.cam` 1,12, auf DU) DU dreht sich ihr zu, hoffnungsvoll | — |
| 6 | BU.d_banknah | EDDA. **Halten 1,2 s nach dem Wort. Keine Musik, kein Geräusch** | mood `pause` |
| 7 | BU.d_bank | DUs Lächeln wartet auf den Rest und geht dann | — |
| 8 | BU.d_banknah | EDDA, ganz ruhig. MANN schnarcht | `snore` leise |
| 9 | BU.d_banknah | DU verletzt (`k.cam` 1,12) | — |
| 10 | BU.d_bank | DU steht auf | — |
| 10.Der | BU.d_bank | MANN kippt um und landet mit dem Kopf neben EDDA. Halten 0,4 s | `thud` |
| 11 | BU.d_bank | EDDA sieht nach unten auf die Weste mit dem Fleck, sagt es der Weste | mood `traurig` |
| 12 | BU.d_tot | Bus kommt, DU steigt ein, ohne sich umzudrehen | `engine`, `hiss` |
| 12.Der | BU.d_tot | Tür zu, genau einen Zentimeter vor EDDAS Nase. Sie ist aufgestanden | `door` |
| 13 | BU.d_heck | Aus der Heckscheibe: Die Bank wird kleiner, EDDA sitzt wieder, MANN liegt | `engine` leise |
| 13.Zehn | 2D FINGER | Durch die beschlagene Scheibe, etwas unscharf: Bankkante, **10**. Zählwerk ohne Ton. Halten bis Ende | mood `pause` |

### 17 links (27,2 s, Teil C) · Stimmung `gemuetlich`, Z3 aus, ab Z4 `neugierig`, Z9 `traurig`
Witz: Links stellt sich rechts vor. Danach suchen zwei Eltern ein Wort und finden es dreimal knapp nicht.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KU.t_fenster | Erstes Licht am Fenster, DUs Haarwirbel unten im Bild | mood `gemuetlich`; `chirp` |
| 1.gibst | KU.t_du | DU am leeren Tisch, linke Hand stellt sich der rechten vor, Verbeugung | — |
| 1.Links | 2D Händedruck | Links schüttelt rechts, beide Petrolbündchen | `pop` |
| 2 | KU.t_du | DU, förmlich | — |
| 3 | 2D Händedruck | Warten. Nichts. Halten 0,5 s | mood `pause`; `tick` |
| 4 | KU.t_tisch | Frühstück: MAMA mit Kanne, PAPA mit Brot, DU mit einer Frage. Im Fenster hinten sitzt GEIGE auf der Haustürstufe | mood `neugierig` |
| 5 | KU.t_du | DU stützt beide Hände auf, ernst | — |
| 6 | KU.t_tisch | MAMA setzt an, sucht in der Luft … | — |
| 6.Du#2 | KU.t_tisch | … findet es, freut sich, stellt DU ein Brot hin | — |
| 7 | KUALT.e2k4 | PAPA nickt, anerkennend, das ist Lob | `munch` leise |
| 8 | KU.t_du | DU lässt den Kopf auf die Tischplatte sinken. Hinten winkt GEIGE mit der Bohrmaschine. Halten 0,4 s | `knock` leise |
| 9 | KL.c_tot | Klasse, Riesenrad fertig im Fenster, DU allein am Doppeltisch | mood `traurig` |
| 9.leer | KLALT.e2k2 | DU legt einen Finger auf die leere Tischhälfte | — |
| 9.Edda | KL.c_tot | Hinten an der Wand sitzt EDDA, beide Hände an der Tischkante. DU dreht sich nicht um (`k.cam` 1,15 nach rechts). Halten bis Ende | — |

### 18 opa (29,4 s, Teil C) · Stimmung `gemuetlich`, Z3 aus, ab Z5 `schleich`, Z8 `gemuetlich`, Z9 aus
Witz: DU verschläft das Experiment, Opa verpasst die Pointe.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | GA.t_tot | Garten im Laub, DU und OPA auf der langen Bank | mood `gemuetlich` |
| 1.gibst | GA.t_nah | Händedruck, dunkelblauer Punkt springt | `pop`, `magic`, `plopp` |
| 2 | GA.t_nah | DU erhebt den Zeigefinger, erklärt die Versuchsanordnung, Augen klappen mitten im Wort zu | — |
| 3 | GA.t_laub | DU fällt seitlich aus der Bank in den Laubhaufen, nur Turnschuhe schauen heraus | mood `pause`; `thud`, `paper` |
| 4 | GA.t_nah | OPA sitzt hellwach da, graue Hand, völlig neue Erfahrung. Halten 0,5 s | `snore` |
| 5 | GA.n_tot | Dunkel, Laterne, Licht aus der Küche. Vier Schläfer aneinander auf Opas Bank | mood `schleich`; `wind` leise |
| 5.du#3 | GA.n_nah | DU setzt sich auf, Laub im Haar, ein Blatt auf der Nase | `paper` leise |
| 6 | GA.n_nah | OPA, empört über den Nachmittag | — |
| 6.Was | GA.n_nah | (`k.cam` 1,12) Er zeigt neben sich: Er hat das Laub nach Größe sortiert, sechs saubere Häufchen | — |
| 7 | GA.n_nah | DU beugt sich vor, letzte Hoffnung | — |
| 8 | GA.n_nah | OPA schüttelt den Kopf | mood `gemuetlich` |
| 8.Vier | GA.n_tot | Die vier: BRIEFTRÄGER mit Tasche, Nachbarin mit Einkaufsnetz, PAPA mit Rechen, ein Jogger im Ausfallschritt | `snore` ×2 |
| 8.Nur | GA.n_nah | OPA, ein bisschen beleidigt. DU hat es nicht gehört. **Halten 0,7 s** | — |
| 9 | GA.n_nah | DU stülpt beide Taschen um: ein Blatt, ein Krümel | mood `pause`; `paper` leise |
| 9.Nur | 2D Chip | Blauer Chip auf der Handfläche, dunkel, glänzt einmal. Halten bis Ende | `ding` leise |

### 19 einstieg (59,9 s, Teil C) · Stimmung `neugierig` leise, Z2 bis 6 `ruhig`, Z8 aus, ab Z12 `froehlich` leise, ab Z19 `schleich`, ab Z22 `spannung`
Witz: Leere Hände halten genau zwei Minuten. Und Herr Koschel liest seine Hebel wie eine Speisekarte.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | RU.t_tot | Rummel fast leer, Wimpel im Wind, tiefe Sonne | mood `neugierig` leise; `wind` |
| 1.letzter | RU.t_platz | Letzte Leute, eine Bude klappt zu | `door` leise |
| 1.An | RU.t_kasse | Schild „LETZTE FAHRT 16:32“ | — |
| 1.Da | RU.t_tot | Sonne zwei Handbreit über dem Horizont (`k.cam` 1,15) | — |
| 2 | RU.t_einst | Leeres Rad, EDDA allein am Geländer, die Locken wehen | mood `ruhig`; `wind` leise |
| 2.Zehn | 2D FINGER | **10** | `creak` |
| 3 | RU.t_gel | DU stellt sich daneben. Kein Wort, erst einmal | — |
| 3.zeigst | RU.t_gel | DU zeigt beide Handflächen, leer | — |
| 4 | RU.t_gel | DU, fast entschuldigend | — |
| 5 | RU.t_geln | EDDA. Ein halber Mundwinkel. Halten 0,4 s | — |
| 6 | 2D FINGER | **10 → 8**, **5**, **2** | `tick` je Finger |
| 7 | RU.t_einst | Beide steigen in die gelbe Gondel (`e8_gondel`), setzen sich | `creak` |
| 7.Das | RU.t_hebel | KOSCHEL läuft im Schritt neben der Gondel her | `engine` leise |
| 7.hält | RU.t_einst | Er streckt DU die Hand hin, Routine, strahlt. **Rückblende R.hand** (nächster Händedruck, gleiche Pose) | — |
| 8 | GO.u_bank | DU guckt nach oben | mood `pause` |
| 8.Zweiundvierzig | RU.t_rad | Das Rad von unten, sehr hoch. Halten 0,4 s | `wind` |
| 9 | GO.u_bank | EDDA sieht es kommen, Finger gehoben | — |
| 10 | RU.t_einst | DUs Hand greift zu | `pop` |
| 11 | GO.u_bank | EDDA, ein Wort zu spät. Der Mund bleibt offen | — |
| 12 | 2D Händedruck | Pinker Punkt springt, Koschels Hand wird grau | mood `froehlich` leise; `magic`, `plopp` |
| 12.Sofort | RU.t_einst | DU tief entspannt, KOSCHEL noch einen Schritt nebenher, EDDA atmet auch ruhig. Alle drei in einem Kreis | — |
| 13 | GO.u_bank | DU, stolz, zeigt die pinke Hand | — |
| 14 | GO.u_bank | EDDA, sachlich (`k.cam` 1,12) | — |
| 15 | GO.u_bank | DU grinst, ahnt nichts Gutes | — |
| 16 | GO.u_bank | EDDA mit exakt **Papas** Zuhör-Gesicht, 0,5 s lang, dann sofort wieder ihres. Halten 0,5 s | `click` leise |
| 17 | RU.t_hebel | KOSCHEL setzt sich eine Lesebrille auf, fährt mit dem Finger von Hebel zu Hebel | — |
| 17.wie | RU.t_pult | Gelb, weiß, blau. Der Schlüssel steckt daneben | — |
| 18 | RU.t_hebel | KOSCHEL fragt einen Fahrgast, der gähnt | — |
| 19 | GO.u_paar | Gondel steigt, beide sitzen noch. EDDA kündigt es an wie eine Haltestelle | mood `schleich` |
| 20 | GO.u_bank | DU mustert sie | — |
| 21 | GO.u_bank | EDDA nickt. Halten 0,3 s | — |
| 22 | 2D FINGER | Gelber Gondelrand, klein „1 m“ am Bildrand, offene Hände, **0** | mood `spannung`; `tock` |
| 22.Zwei | 2D FINGER | „2 m“, **0**, Budendach sinkt hinten vorbei | `tock` |
| 23 | 2D FINGER | „3 m“. Zehn Finger schlagen auf den Rand, **10** | `tock`, `knock` |
| 24 | GO.u_bank | Schwenk: daneben noch zehn, Petrolbündchen. Beide starren geradeaus. **Halten 0,6 s** | — |

### 20 oben (48,6 s, Teil C) · Stimmung `spannung` leise, Z3 aus, ab Z5 `schleich`, Z8 aus, ab Z10 `ruhig`, Z13 aus
Witz: DU ruft im schlimmsten Moment die beste Durchsage der Welt.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | GO.n_tot | Gondel ganz oben, Stadt darunter, Goldlicht. Ruck, alles schwankt | mood `spannung` leise; `metal`, `creak` |
| 1.Herr | RU.t_pult | Koschels graue Hand am weißen Hebel, zufrieden mit der Wahl | `click` |
| 2 | GO.n_tot | EDDA springt auf | `creak` |
| 2.klammert | GO.n_edda | EDDA mit beiden Armen an der Stange | `squeak` |
| 2.Unter | GO.n_dach | Lampe springt von Grün auf Rot | `click` |
| 2.Das | GO.n_tot | Stillstand. Nur Wind | `brake`, `wind` |
| 3 | GO.n_bank | DU sitzt, zitiert, erschrickt über den eigenen Satz | mood `pause` |
| 4 | GO.n_dach | Renate, mit dem Kratzer wie ein Lächeln | — |
| 4.Die#2 | GO.n_dach | Doris (`k.cam` 1,18). DU kennt sie jetzt alle | `ding` leise |
| 5 | GO.n_rand | DU ruft hinunter, ohne hinunterzusehen, die Augen fest geschlossen | mood `schleich`; `wind` leise |
| 6 | RU.t_pult | Graue Hand zieht den gelben Hebel | `click` |
| 6.Es | GO.n_dach | Lampe: rot. Halten 0,5 s | `tick` ×2 |
| 7 | GO.n_paar | DU steht auf, EDDA an der Stange | — |
| 7.Edda | GO.n_edda | EDDA schüttelt den Kopf, winzig | — |
| 7.Du | GO.n_du | DU beugt sich vor, warm, legt sich die Worte zurecht, die pinke Hand hebt sich von selbst | — |
| 8 | GO.n_du | Koschels Durchsage, exakt sein Ton, seine Armbewegung. Die Augen sind entsetzt | mood `pause`; `horn` leise |
| 8.Es | GO.n_rand | „hoch hinaus“ mit großer Geste Richtung Abgrund | — |
| 9 | 2D FINGER | Stange, **10**, Knöchel weiß. Halten 0,4 s | `squeak` |
| 10 | GO.n_paar | DU schüttelt die pinke Hand aus, atmet | mood `ruhig` |
| 10.Du | GO.n_stange | Ein Petrolfinger legt sich zu den zehn | `tick` leise |
| 11 | GO.n_du | DU, leise, wie auf der Treppe | — |
| 12 | 2D FINGER | **10** (`dazu: 1`). Nichts passiert. Halten 0,5 s | `tock` |
| 13 | GO.n_du | DU bricht zusammen, laut | mood `pause` |
| 13.Ich#2 | GO.n_paar | DU sieht die pinke Hand an. Beide halten sich an derselben Stange fest | `wind` leise |
| 14 | GO.n_edda | EDDA, plötzlich sehr ruhig in der Stimme, Augen auf DU | — |
| 15 | GO.n_du | DU dreht den Kopf weg | — |
| 16 | GO.n_edda | EDDA. Halten bis Ende, sie hebt das Kinn Richtung Rand | — |

### 21 kreis (91,7 s, Teil D) · Stimmung `neugierig` leise, Z6 bis 7 aus, ab Z8 `ruhig`, Z15 bis 18 aus, ab Z19 `spannung` leise, Z24 bis 28 aus
Witz: Von oben sieht Angst aus wie Mandelverkauf. Alles, was vorher ein Gag war, bekommt hier einen Rand.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | GO.n_du | DU guckt zum ersten Mal in dieser Folge nach unten, ein Auge zuerst | mood `neugierig` leise; `wind` |
| 1.der | OB.t_tief | Vorn Gondelkante und Eddas Schuhspitzen, tief unten rennen Köpfe durcheinander, Arme zeigen hoch | `whoosh` leise |
| 1.Ein | RU.t_platz | FEUERWEHRMANN springt vom Wagen, Helm, Beil, entschlossen | `thud` |
| 1.stürmt | RU.t_stand | Er stürmt von rechts auf KOSCHEL zu | `drum` leise |
| 2 | RU.t_stand | Sein Schritt wird weich, das Beil sinkt | `skid` leise |
| 3 | RU.t_stand | Er kauft Mandeln. Zahlt passend. **Halten 0,6 s** | `kasse` leise |
| 4 | RU.t_platz | MAMA im Mantel, von links, schreit | `gasp` |
| 4.Sie#2 | RU.t_platz | Sie rennt | — |
| 4.Sie#3 | RU.t_stand | Sie geht | — |
| 4.Sie#4 | RU.t_stand | Sie nimmt eine Tüte, bedankt sich. Der Feuerwehrmann hält ihr seine Serviette hin | `paper` |
| 5 | OB.t_platz | Draufsicht: Köpfe rennen herein und bleiben stehen, wie an einer unsichtbaren Schnur | — |
| 5.Kreis | OB.t_platz | Der helle Rand blendet auf (`H.kreis`, 0,8 s) | `ding` ganz leise |
| 5.Dreißig | OB.t_kreis | Nah: Dutt, Helm, Polizeimütze, weiße Kappe, lila Locken, alle kauen | `munch` leise |
| 5.In | OB.t_kreis | In der Mitte hüpft die Schiebermütze, fuchtelt | `boing` leise ×2 |
| 6 | GO.n_du | DU, stirnrunzelnd | mood `pause` |
| 7 | GO.n_edda | EDDA, fast nebenbei. **Halten 1,0 s** | — |
| 8 | ST.pfosten | **R.pfosten** mit `H.ring` auf dem Rasen, Mitte Torwart. BRANDT nimmt den Zeigefinger herunter | mood `ruhig`; `whoosh2` leise |
| 9 | KU.a_tisch | **R.keks** mit Ring um PAPA, MAMA sitzt darin | `whoosh2` leise |
| 10 | WZ.tot | **R.stuehle** mit Ring um die ÄRZTIN, die Stühle rutschen hinein | `whoosh2` leise, `skid` leise |
| 10.rutschen+0.45 | RU.t_einst | In der Pause, stumm, **R.hand** mit Ring um KOSCHEL: DU beim Einsteigen, tief entspannt, mitten im Kreis. Nichts erklären, Ton aus. Reicht bis in das erste Wort von Z11 | mood `pause` |
| 11.Meter | GO.n_edda | EDDA hält sich mit beiden Armen und redet dabei wie bei einem Referat | — |
| 11.Da | OB.t_kreis | Der Rand, daneben liegt gemalt ihr gelbes Maßband von der Mütze bis zur Kante: genau passend | `zip` |
| 11.Da#2 | GO.n_edda | EDDA. Mit dem Kinn zeigt sie auf das Heft in der Westentasche | — |
| 11.zwölfmal | 2D Heft | Seite mit zwölf Kreisen, jeder abgehakt, überall „2,40“. Halten 0,5 s | `tick` leise; mood `pause` |
| 12 | GO.n_du | DU widerspricht, noch nicht fertig damit | mood `ruhig` |
| 13 | GO.n_edda | EDDA | — |
| 13.Elf | 2D Heft | Elf kleine Strichfiguren schlafen im Kreis, in der Mitte eine mit Weste und zehn Strichen an den Händen | `tick` leise |
| 14 | GO.n_edda | EDDA, `k.cam` 1,12. Halten 0,6 s | — |
| 15 | GO.n_du | DU, ganz leise | mood `pause` |
| 16 | GO.n_edda | EDDA sieht DU an, ohne Vorwurf | — |
| 16.Bus | BU.d_heck | Kurz: die Bank aus der Heckscheibe, sie wird kleiner | `engine` leise |
| 17 | GO.n_du | DU | — |
| 18 | GO.n_edda | EDDA, minimal verlegen. Halten 0,5 s | — |
| 19 | GO.n_tot | Gondel gegen die tiefe Sonne, rote Lampe | mood `spannung` leise; `wind` |
| 19.Ausgerechnet | GO.n_rand | DU sieht zur Sonne: Sie sitzt gemütlich auf einem Dachfirst | — |
| 19.Noch | GO.n_stange | Hände an der Stange, langer Schatten. Dehnen | `tock` ×2 |
| 20 | GO.n_paar | DU fragt, um sie abzulenken und weil es wichtig ist | — |
| 21 | KL.k_edda | Der volle Tisch in der Kantine, EDDA kerzengerade, neun Leute | `munch` ganz leise |
| 21.Keiner | GO.n_edda | EDDA, Blick weit weg, froh | — |
| 22 | GO.n_edda | (`k.cam` 1,15) Sie sieht auf den Fleck an der Schulter. Halten 0,4 s | — |
| 23 | GO.n_tot | Bö, Wimpel knallt, die Gondel dreht sich halb | `wind`, `creak` |
| 23.Eddas | GO.n_boden | Die roten Schuhe rutschen über die Planken bis an die gelbe Kante. Ein Blatt fällt darüber hinaus | `skid` |
| 24 | GO.n_edda | EDDA, Lippen blau, sachlich | mood `pause` |
| 25 | GO.n_du | DU | — |
| 26 | GO.n_edda | EDDA, ehrlich enttäuscht | — |
| 27 | 2D FINGER | Stange, Zählwerk **10 → 9**. Es sieht wie eine gute Nachricht aus, 0,5 s lang | `tick` |
| 27.Sie | GO.n_edda | Sie schiebt den Finger mit dem Kinn zurück (Hand als Requisit an der Stange). Zählwerk nicht zeigen | `squeak` leise |
| 28 | GO.n_paar | DU steht daneben, Hände offen, hilflos. EDDA zittert | `wind` leise |
| 28.Du#2 | GO.n_tot | Von außen, klein: zwei stehen. DU rückt einen halben Schritt näher. Halten bis Ende | — |

### 22 zehn (96,8 s, Teil D) · Stimmung aus, Z2 `ruhig`, Z4 `gross`, Z11 bis 16 völlig aus, ab Z17 `ruhig`, Z26 bis 30 aus, ab Z31 `ruhig` sehr leise, Z36 `froehlich` nur zwei Takte
Witz und Herz: Zehn Finger wechseln den Besitzer. Hier nie eilen, jede Zahl bekommt ihren Schlag.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | GO.s_tot | „16:32“. Der letzte Sonnenrand geht, die Farben kippen von Gold auf Violett | mood `pause`; `tick` |
| 2 | GO.s_du | Der pinke Punkt löst sich von DUs Hand | mood `ruhig`; `whistle` leise |
| 2.nach | OB.d_tief | Er fällt, wird winzig, landet auf der hüpfenden Mütze | `plopp` leise |
| 2.Sonst | GO.s_du | DUs Kopf will hinterher und bleibt stehen … | — |
| 2.Heute | GO.s_rand | … DU dreht sich zum ersten Mal zum Licht. Von unten steigt es hell herauf | `magic` sehr leise |
| 3 | GO.s_rand | Warmes, gewöhnliches Nachmittagslicht auf DUs Gesicht | — |
| 3.Es#2 | OB.d_platz | Der helle Punkt über dem Platz, der Kreis unten verliert seinen Rand | — |
| 4 | OB.d_platz | Er steigt weiter. Unten halten dreißig Köpfe im Kauen inne | — |
| 4.da | RU.d_stand | Dreißig Tüten fliegen gleichzeitig hoch, Mandelregen. FEUERWEHRMANN rauft sich den Helm | mood `gross`; `gasp`, `whoosh` |
| 5 | RU.d_stand | MAMA schreit, Mandeln im Haar | — |
| 6 | RU.d_platz | BRANDT brüllt nach oben, Kappe hebt ab. Alle anderen brüllen mit | `whistle` |
| 7 | RU.d_platz | Menge, jeder zeigt eine andere Lösung vor: Leiter, Lasso, Kniebeuge | `horn` leise, `honk` |
| 7.Opa | RU.d_stand | OPA macht es mit gefalteten Händen an der Wange vor | `snore` leise |
| 7.Edda | GO.s_edda | EDDA kneift die Augen zu | — |
| 8 | GO.s_edda | EDDA (`k.cam` 1,15) | — |
| 9 | GO.s_paar | DU löst sich von der Stange, die eigene Hand zittert | — |
| 9.Du#2 | GO.s_rand | DU dreht sich zum Rand, Blick nach unten, zum ersten Mal mit Absicht. Beide Arme hoch | `drum` leise |
| 10 | GO.s_rand | (`k.cam` 1,12) DUs Hand: nur eine Hand, kein Blau | — |
| 11 | GO.s_rand | Fäuste zu. **Ab hier eine Sekunde völlige Stille, auch kein Wind** | mood `pause` |
| 11+0.5 | RU.d_platz | Vierhundert Münder zu. Der POLIZIST macht unten dieselbe Geste mit. Halten in der Stille | absolute Stille |
| 12 | GO.s_rand | Das Helle steigt über den Rand | `wind` sehr leise |
| 12.streift | GO.s_edda | Es streift die Weste, alle Silberstreifen leuchten auf, 0,5 s | `magic` sehr leise |
| 12.Dann | GO.s_paar | Es landet auf DUs Hand … | `plopp` leise |
| 12.geht | GO.s_du | … und geht aus. DU sieht die Hand an. | — |
| 13 | GO.s_du | DU, ruhig, stellt es fest | — |
| 14 | GO.s_edda | EDDA macht die Augen nicht auf | — |
| 15 | GO.s_edda | EDDA | — |
| 16 | GO.s_stange | Ein Petrolfinger legt sich zu ihren zehn | `tick` leise |
| 17 | 2D ZWEI | Großbild mit **zwei Zählwerken**: orange **10**, petrol **1**. Ihr linker Daumen hebt ab | mood `ruhig`; — |
| 18 | 2D ZWEI | **9**. DU legt den nächsten dazu: **2** | `tick`, `tick` |
| 19 | 2D ZWEI | **8**/3, **7**/4, **6**/5, jede Zahl auf ihr Wort | `tick` ×2 je Zahl |
| 20 | GO.s_edda | EDDA öffnet die Augen, erst eins. (**3**/8, Zählwerk nicht zeigen) | — |
| 21 | 2D ZWEI | Nur ihr kleiner Finger liegt noch, **1**/**9**. Halten 0,5 s | `tock` |
| 22 | GO.s_du | DU fragt wie an der Kasse | — |
| 23 | GO.s_edda | EDDA, großzügig | — |
| 24 | GO.s_paar | Sie lässt los, setzt sich. **0**/**10** | `tick`, `creak` leise |
| 25 | GO.s_dach | Lampe rot. Halten | `tock` |
| 26 | GO.s_bank | EDDA von der Bank aus, sieht zu DU hoch. DUs Hüfte und Arme im Anschnitt | mood `pause` |
| 27 | 2D ZWEI | Zehn Petrolfinger, Knöchel weiß, Zählwerk **10**, das orange steht auf **0** | — |
| 28 | GO.s_du | DU, ehrlich, ein bisschen Panik | — |
| 29 | GO.s_edda | EDDA sitzt (Standort Bank), stimmt zu | — |
| 30 | GO.s_edda | (`k.cam` 1,15) Die wärmste Zeile der Folge, leise, Blick zu DU. **Halten 0,8 s** | — |
| 31 | GO.s_bank | Sie hält DU die Hand hin | mood `ruhig` sehr leise |
| 31.Trotz | 2D Händedruck | Die flache Hand, wie in 14 | — |
| 32 | GO.s_du | DU | — |
| 33 | GO.s_bank | EDDA. Hand bleibt da | — |
| 34 | 2D Händedruck | DU nimmt sie, groß im Bild. Dahinter gehen in der Stadt die Lichter an (`H.lichter`) | — |
| 34.Nichts | 2D Händedruck | Kein Punkt, kein Glanz, nur zwei Hände. Halten | — |
| 35 | GO.s_bank | DU setzt sich neben sie, lässt die Hand nicht los | `creak` leise |
| 36 | GO.s_dach | Rot | `click` |
| 36.Grün | GO.s_dach | Grün. **Halten 0,8 s** | `ding`; mood `froehlich` |

### 23 wasserturm (39,6 s, Teil D) · Stimmung `gemuetlich`, Z2 bis 8 `ruhig`, Z10 aus, ab Z11 `gemuetlich`
Witz: Herr Koschel kann es wieder blind. Mama vergisst mitten im Satz, warum sie schimpft.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | RU.d_hebel | KOSCHEL legt den gelben Hebel um und erklärt dabei schon wieder jemandem etwas | mood `gemuetlich`; `click` |
| 1.Ohne | RU.d_hebel | Sein Blick bleibt beim Zuhörer (`k.cam` 1,12) | — |
| 1.Das | RU.d_tot | Das Rad dreht sich, Lichter an | `engine` leise |
| 2 | GO.b_tot | Gondel vor blauer Stadt, grüne Lampe | mood `ruhig` |
| 2.bis | GO.b_blick | Zwei Hinterköpfe, dazwischen Lichter und der Wasserturm | — |
| 3 | GO.b_turm | Wasserturm, daneben ein warmes Fenster, das gerade angeht | `click` ganz leise |
| 4 | GO.b_bank | DU, vorsichtig | — |
| 5 | GO.b_bank | EDDA überlegt ehrlich | — |
| 5.Ich | GO.b_bank | (`k.cam` 1,12) erleichtert | — |
| 6 | GO.b_bank | DU, Blick auf die eigenen Schuhe, bekommt den Satz nicht fertig | — |
| 7 | 2D Heft | Seiten blättern, 53 Zeilen, Striche, Kreise | `paper` |
| 8 | 2D Heft | Oben „Do“, sonst leer. Ihr Daumen streicht darüber und schlägt um | `paper` leise |
| 8.steht | GO.b_bank | Sie klappt zu. Beide gucken geradeaus, beide wissen es. Halten 0,5 s | — |
| 9 | RU.d_platz | MAMA rennt aus der Menge zur Gondel, Mantel fliegt | `drum` leise |
| 9.Mit | RU.d_gel | Schritt für Schritt langsamer, der Zeigefinger sinkt mit | — |
| 10 | RU.d_gel | MAMA, Donnerstimme … mitten im Satz ist die Luft raus | mood `pause` |
| 11 | RU.d_gel | Sie drückt DU, zieht EDDA an der Weste dazu | mood `gemuetlich`; `heart` leise |
| 12 | RU.d_hebel | KOSCHEL, gerührt, Mütze an der Brust | — |
| 12.Und | RU.d_hebel | Er schnäuzt sich, wieder fällt ein Schraubenschlüssel | `metal` leise |
| 13 | RU.d_gel | DU, Sachstand | — |
| 14 | RU.d_hebel | KOSCHEL, tief beruhigt, Blick nach oben. Halten 0,5 s | `ding` leise |

### 24 epilog (57,7 s, Teil D) · Stimmung `gemuetlich`, Z4 `ruhig`, Z5 aus, ab Z6 `froehlich`, Z9 `ruhig`, Z11 bis 16 aus, Z17 `ende`
Witz: Alles aus der Folge wird eingepackt, auch der Schlüssel. Und am Ende kann Edda etwas nicht, und es ist völlig egal.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | BU.t_tot | „MONTAG“. Haltestelle, gleicher Bildausschnitt wie 05 | mood `gemuetlich` |
| 1.Der | BU.t_banknah | MANN an DUs Schulter | `snore` |
| 1.Dein#2 | BU.t_tot | Bus kommt | `engine`, `brake` |
| 2 | BU.t_bank | DU bleibt sitzen, schaut dem Bus nach. Auf der Bank schlafen inzwischen vier (zwei am Boden angelehnt). Im Bus schaut keiner heraus. Halten 0,6 s | `hiss`, `snore` leise |
| 3 | SR.e_tuer | GEIGE sitzt auf der Stufe, Kasten auf den Knien, Bohrmaschine daneben, hat Blätter auf den Schultern | — |
| 3.Du | SR.e_tuer | GEIGE streckt hoffnungsvoll die Hand aus, DU klopft sie freundlich herunter | — |
| 3.Du#2 | SR.e_tuer | DU setzt sich daneben. GEIGES Schultern sinken | `creak` leise |
| 4 | SR.e_tuer | GEIGE spielt, erbärmlich, mit Hingabe | mood `ruhig`; `streng`, `squeak` |
| 4.Papa | SR.e_tuer | PAPA in der Haustür. Kein Zuhör-Gesicht: Man sieht ihm jeden Ton an, und er bleibt trotzdem (`k.cam` 1,18) | `squeak` |
| 5 | SR.e_tuer | MAMA taucht hinter PAPA auf, freundlich und endgültig. GEIGE sieht zur Bohrmaschine. **Halten 0,7 s** | mood `pause`; `engine` kurz |
| 6 | RU.x_tot | Montagabend, das Rad mit Lichtern, unten Kisten | mood `froehlich` |
| 6.Herr | RU.x_kisten | BRANDT zieht mit Zungenspitze eine Schleife um eine Gondel | `zip`, `paper` |
| 6.Vierundzwanzig | RU.x_tot | Eine Schleife nach der anderen ploppt an den Gondeln auf, reihum | `pop` ×5 |
| 6.dreiundzwanzig | RU.x_tot | Oben bleibt eine ohne. | — |
| 7 | RU.x_kisten | BRANDT brüllt es dem leeren Platz zu, dann streichelt er die Schleife. BEN, immer noch eingepackt, hüpft vorbei | `hop` |
| 8 | RU.x_kisten | Er sucht die letzte Gondel, Band in der Hand | — |
| 8.Den | RU.x_hebel | Hebelkasten, Schlüsselloch leer. BRANDT hält ein **winziges Päckchen mit riesiger Schleife** hoch, stolz | `tada` leise |
| 8.eingepackt | RU.x_hebel | KOSCHEL, EDDA und DU sehen das Päckchen an. Keiner traut sich an die Schleife | — |
| 8.Frau | RU.x_hebel | BECKER kommt mit Kuchen ins Bild und zieht die Kuchengabel aus der Brusttasche | `ding` leise |
| 8.Kuchengabel | 2D Schlösser | Gabel ins Schlüsselloch, klick, auf (gleiche Zeichnung wie 02) | `click` |
| 9 | RU.x_tot | Das Rad dreht sich und hält, eure gelbe Gondel ganz oben | mood `ruhig`; `engine` leise |
| 9.Diesmal | RU.x_hebel | KOSCHEL lehnt sich an den Kasten und sieht nach oben, zufrieden | — |
| 10 | GO.b_bank | EDDA sitzt, baumelt mit den roten Schuhen | — |
| 10.Null | 2D FINGER | Gondelrand, Edda offen im Schoß, Zählwerk orange **0** | `tick` leise |
| 10.Du | GO.b_bank | DU daneben, kerzengerade | — |
| 10.Zehn | 2D FINGER | Zehn Petrolfinger um den Rand, Zählwerk petrol **10** | `creak` |
| 11 | GO.b_bank | EDDA legt feierlich einen Finger neben DUs | mood `pause` |
| 12 | 2D FINGER | **10** (`dazu: 1`). Nichts | `tock` |
| 13 | 2D FINGER | Edda legt den nächsten dazu | — |
| 14 | 2D FINGER | **10**. Halten 0,4 s | `tock` |
| 15 | GO.b_bank | DU, vorwurfsvoll und sehr froh | — |
| 16 | GO.b_bank | EDDA (`k.cam` 1,12) | — |
| 17 | GO.b_bank | EDDA zuckt mit den Schultern, wie DU in 03. Beide sehen auf die Stadt | mood `ende` |
| 17+1.4 | GO.b_tot | Von außen: gelbe Gondel ohne Schleife, grüne Lampe, zwei sitzen nebeneinander, unten die Lichter. DU hält sich immer noch fest. Dann `fade` | — |

---

## 5. Hinweise und Fallen (aus Folge 5 bis 7 und dem Bauauftrag)

**Zeit und Anker**
1. Stimmen kommen neu: nur Zeile und Wort als Anker, keine Folgensekunden, keine Bildnummern, auch nicht für Töne. `k.w('Wort')` und `k.we('Wort')` geben die Zeit im Shot. Bei zwei Ankern dicht hintereinander (unter .35 s) mit `Math.max` absichern, die Engine bricht unter .2 s Abstand ab.
2. Wortsuche nimmt Wortanfänge: „Ihre“ trifft „ihrer“, „Im“ trifft „Impftag“, „Sie“ trifft „sieht“. Im Plan ist das mit `#2`, `#3` schon eingerechnet; im Code `[7, 'Und', 2]` oder genau `'=Und'`.
3. Reserve: Fahrten nur bis 80 % des Wegs nutzen. Wird eine Zeile kürzer, darf eine Pointe Haltezeit verlieren, aber nie unter 0,4 s.

**Kamera und Schnitt**
4. Rund 600 Einstellungen, Median etwa 1,7 s, am kürzesten 0,5. Nicht weiter zerteilen. Zwei Shots hintereinander auf derselben Fahrt brauchen klar andere Größe (`k.cam` bis 1,2), Weganteil oder Person, sonst zusammenlegen.
5. Höchstens ein Viertel frontal, Figuren 20 bis 70 Grad wegdrehen. Etwa zwei Fünftel der Shots stehen (`k.weg(.5)`), in Pointen immer.
6. Erster Shot jedes Kapitels harter Schnitt, ohne das vorige Bild verständlich. `fade` nur am Ende von 24.
7. Kamera nie steiler als 35 Grad von oben, sobald eine Rigfigur im Bild ist. Ausnahme ist nur OB, dort gibt es keine Rigfiguren, sondern `H.kreis`. `RU.t_rad` und `GO.*_dach` ohne Figuren.
8. Pose steht bei t 0. In den ersten 6 Bildern springt niemand in seine Haltung.

**Figuren**
9. 2,0 bis 2,3 m = nah, 2,8 bis 3,2 m = halbnah (zwei Leute je .5 bis .65 m neben der Mitte), 4 bis 5 m = ganz, ab 6 m Totale. Köpfe sind .75 m breit, Abstand der Figuren mindestens .9 m, in der Gondel .96 m.
10. `arms: 'palm'` verdeckt im Profil das Gesicht, dafür `H.BITTE`. Zwischen zwei Armhaltungen mindestens .4 s, eine Pose mindestens 1 s.
11. Bei Händedruck in der Halbnahen treffen sich die Righände auf .55 m Höhe der Brust; der Sprung beginnt an `handR` aus der Figurenrückgabe, nicht geschätzt. In der Großaufnahme immer `e8_haendedruck`.
12. `ruhig: true` für alle, `noblink: true` beim Halten. Wer spricht, bewegt sich etwas mehr. Bei ab 0,8 s Stand trotzdem eine kleine Bewegung im Bild (Wind, Lampe, Atem).
13. DU 1,70 m, EDDA 1,54 m, KOSCHEL 1,58 m und breit. DU bleibt geschlechtsneutral: auch in Kommentaren und Dateinamen nie „er“ oder „sie“.
14. Sitzen: `legs: 'sit'` mit Sitzhöhe aus Abschnitt 3 (`H.sitz`), Oberschenkel auf der Fläche prüfen. Mund frei halten, kein Requisit davor, wenn jemand spricht.
15. Stumme Figuren `talk: false`. Dieselbe `voice` nie zweimal im Bild (Doppelgänger in Zeitraffer und Gedankenbildern ebenfalls `talk: false`).
16. Mengen: vorn 8 bis 14 echte Figuren, dahinter `e8_menge`. Feste Plätze über Startzahl, damit niemand zwischen zwei Shots umzieht. Posen immer über `H.ruhe`.

**Regelbild**
17. Vor der Abgabe jedes Kapitel einmal **nur auf den Hintergrund** ansehen: Stimmt der Ruhekreis nach Tabelle 2.3? Danach einmal **nur auf Hände**: Zahl, Reihenfolge, graue Hand rechts, Farbe des Punkts.
18. Fingerbilder am Standbild nachzählen, bei jedem Wechsel. Das ist der Fehler, den Zuschauer finden.
19. Den hellen Moment hinter DU nicht betonen und nirgends erklären. Wer ihn in 13 mit Quelle zeigt, nimmt 22 die Wirkung.
20. Rückblenden in 21 nur über `_rueck_b.js` und `_rueck_c.js`. Neu gebaut sehen sie falsch aus.
21. Die rote Lampe ist von 20 Z2 bis 22 Z36 in jedem Gondelbild an und färbt mit.

**Licht, Kulisse, Ton**
22. `tint` multipliziert, kann nur dunkler. Figuren bekommen denselben Tint von allein.
23. Neue Kulissen brauchen einen `BODEN`-Eintrag in `engine/fahrt.js` (Schatten), am Ende ergänzen: `e8_gondel` Holz, `e8_rummel` und `e8_oben` Kies, `e8_sportplatz` und `e8_garten` mit `gras`.
24. In Innenräumen nicht nach −y schauen. Draußen gilt dasselbe: alles ist nur für Blick nach +y gebaut, darum hat der Zaun eine eigene Ansicht `z`.
25. Zeichnungen auf Glas, Tafel oder Schild nur bei stehender Kamera.
26. 0 bis 3 `k.sfx` je Shot, meist .2 bis .5, nur Namen aus `audio/sfx`; 1 bis 5 `k.mood` je Kapitel. `mood('pause')` = jetzt nichts. Die Stillen in 13 (Z5), 15 (Z5), 16 (Z6) und 22 (Z11) sind Teil der Geschichte: dort weder Musik noch Rauschen.
27. Nur Entwürfe rechnen, bis die Leitung `--final` freigibt. Jede Rechnung mit `flock`, Einzelbefehle unter 2 Minuten oder im Hintergrund. Eigene Zwischendateien löschen, fremde nie. Kein git-Befehl, der etwas verändert.

---

## 6. Fahrten-Befehle

Entwurf (halbe Größe): genau so. Fertig: `--final` anhängen, im Hintergrund, erst nach Freigabe und nach den echten Stimmen. Jeden Aufruf auf dem geteilten Rechner mit `flock /tmp/ww-schwer1` (Gruppe 1 und Teile A, B) oder `flock /tmp/ww-schwer2` (Gruppe 2 und Teile C, D) davor. Zeilen **nicht zusammenlegen** und Ansichten nicht mischen. Fahrten, die ein anderer Teil schon gerechnet hat (`build/fahrten/<set>_<fahrt>/fahrt.json` vorhanden), nicht noch einmal rechnen.
Vorher: `mkdir -p build/ep08-talent && cp ep08-talent/timeline.json build/ep08-talent/`.
Beispiel fertig: `flock /tmp/ww-schwer2 python3 sets/e8_gondel.py --view s --fahrt s_paar --final`.

**Teil A**
```
python3 sets/e8_stadion.py --view a --fahrt bande,block,brandt,pfosten,reihe,reihen,tor,tot
python3 sets/e8_bushalt.py --view t --fahrt t_bank,t_banknah,t_tot
python3 sets/e8_sportplatz.py --view a --fahrt band,brandt,edda,klasse,lauf,tot
python3 sets/e8_treppe.py --view a --fahrt a_hand,a_lauf,a_oben,a_tot,a_unten
python3 sets/e8_klasse.py --view b --fahrt b_edda,b_fenster,b_rad,b_tot
python3 sets/e8_kueche.py --view t --fahrt t_becker,t_du,t_ganz,t_tisch
python3 sets/e8_kueche.py --view t --fahrt t_e2k8
python3 sets/e8_klasse.py --view b --fahrt b_e2k1,b_e2k2,b_e2k4
```

**Teil B**
```
python3 sets/e8_rummel.py --view d --fahrt d_gel,d_geln,d_orgel,d_platz,d_poli
python3 sets/e8_rummel.py --view t --fahrt t_eimer,t_gel,t_geln,t_hebel,t_orgel,t_platz,t_pult,t_rad,t_stand,t_tot
python3 sets/e8_stadion.py --view a --fahrt bande,brandt,pfosten,tor,tot,weg
python3 sets/e8_bushalt.py --view t --fahrt t_bus,t_stock,t_tot
python3 sets/e8_treppe.py --view f --fahrt f_nase,f_quer
python3 sets/e8_strasse.py --view h --fahrt h_reihe,h_tot,h_tuer,h_zaun
python3 sets/e8_strasse.py --view k --fahrt k_poli,k_stau,k_tot
python3 sets/e8_wartezimmer.py --view a --fahrt aerztin,bank,boden,edda,tot
python3 sets/e8_kueche.py --view a --fahrt a_mama,a_tisch
python3 sets/e8_kueche.py --view t --fahrt t_e2k4
python3 sets/e8_kueche.py --view a --fahrt a_e2k4
```

**Teil C**
```
python3 sets/e8_rummel.py --view d --fahrt d_gel
python3 sets/e8_rummel.py --view t --fahrt t_einst,t_fern,t_gel,t_geln,t_hebel,t_kasse,t_platz,t_pult,t_rad,t_tot
python3 sets/e8_rummel.py --view z --fahrt z_du,z_tot
python3 sets/e8_bushalt.py --view d --fahrt d_bank,d_banknah,d_heck,d_tot
python3 sets/e8_gondel.py --view n --fahrt n_bank,n_dach,n_du,n_edda,n_paar,n_rand,n_stange,n_tot
python3 sets/e8_gondel.py --view u --fahrt u_bank,u_paar
python3 sets/e8_klasse.py --view c --fahrt c_edda,c_fenster,c_tot
python3 sets/e8_klasse.py --view k --fahrt k_du,k_edda,k_tot
python3 sets/e8_garten.py --view n --fahrt n_nah,n_tot
python3 sets/e8_garten.py --view t --fahrt t_laub,t_nah,t_tot
python3 sets/e8_kueche.py --view t --fahrt t_du,t_fenster,t_tisch
python3 sets/e8_kueche.py --view t --fahrt t_e2k4
python3 sets/e8_klasse.py --view c --fahrt c_e2k2,c_e2k4
```

**Teil D**
```
python3 sets/e8_rummel.py --view d --fahrt d_gel,d_hebel,d_platz,d_stand,d_tot
python3 sets/e8_rummel.py --view t --fahrt t_einst,t_platz,t_stand
python3 sets/e8_rummel.py --view x --fahrt x_hebel,x_kisten,x_tot
python3 sets/e8_oben.py --view d --fahrt d_platz,d_tief
python3 sets/e8_oben.py --view t --fahrt t_kreis,t_platz,t_tief
python3 sets/e8_stadion.py --view a --fahrt pfosten
python3 sets/e8_bushalt.py --view d --fahrt d_heck
python3 sets/e8_bushalt.py --view t --fahrt t_bank,t_banknah,t_tot
python3 sets/e8_gondel.py --view b --fahrt b_bank,b_blick,b_tot,b_turm
python3 sets/e8_gondel.py --view n --fahrt n_boden,n_du,n_edda,n_paar,n_rand,n_stange,n_tot
python3 sets/e8_gondel.py --view s --fahrt s_bank,s_dach,s_du,s_edda,s_paar,s_rand,s_stange,s_tot
python3 sets/e8_strasse.py --view e --fahrt e_tuer
python3 sets/e8_klasse.py --view k --fahrt k_edda
python3 sets/e8_wartezimmer.py --view a --fahrt tot
python3 sets/e8_kueche.py --view a --fahrt a_tisch
```

**Danach je Kapitel** (Beispiel Kapitel 21)
```
V2=1 node engine/cli.js check ep08-talent kreis
V2=1 flock /tmp/ww-schwer2 node engine/cli.js sheet ep08-talent kreis --n 3 --w 640 --out <zwischenablage>/kreis.jpg
V2=1 flock /tmp/ww-schwer2 node engine/render.js ep08-talent --ch kreis --crf 20 --audio /ohne-ton.wav --out uebergabe/ep08/kreis.mp4
```
Fertig ist ein Kapitel erst, wenn `check` ohne Fehler läuft, das Video mit 4 Bildern je Sekunde einmal ganz angesehen wurde und die zwei Durchgänge aus Punkt 17 gemacht sind. Nach den echten Stimmen: `timeline.json` neu kopieren, `check`, Bogen, nur die Stellen mit zu kurzer Haltezeit nachziehen.
