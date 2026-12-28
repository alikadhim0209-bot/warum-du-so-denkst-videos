# Folge 14 „Pausenbrot“: Drehplan

Fest sind Skript, Stimmen, `timeline.json` (mit Lautzeiten), Regel, Größen und Kostüme (`plan.md`). Alles hängt an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. Z5 = fünfte Zeile des Kapitels. 60 Bilder/s, `V2=1`, Dateien `ep14-pausenbrot/shots3d/NN_kapitel.js`. Länge 9:10.

## Verteilung
| Teil | Kapitel | Sekunden |
|---|---|---|
| **B** | 01 muellauto, 02 gurke, 03 mathe, 04 aufessen, 05 liege, 06 schuppen; dazu **zuerst die Basis**: `cast.js`, `shots3d/_h.js` (Brot in allen Größen, `H.brot`), Kulisse `e14_haus` | 281 |
| **C** | 07 sonntag, 08 vorgarten, 09 bus, 10 wahrheit, 11 pullover; dazu Kulisse `e14_bus` (innen und außen), Pullover, Umbau der Küche | 261 |

B pusht die Basis so früh wie möglich und meldet sie C. C baut bis dahin `e14_bus` und die Küche. Eigene Helfer in `_teil_b.js`, `_teil_c.js`.

## Kulissen
- **`e14_haus`** (B): Umbau von `e8_strasse`/`strasse` (das Familienhaus). Haustür mit Fußmatte und runder Uhr darüber, Vorgarten 4,5 m tief mit Rasen, Gartenzwerg und Beet, niedriger Lattenzaun, **direkt dahinter die Bushaltestelle** (Schild, Bank, Bordstein), rechts der Zaun zu Frau Becker. Zustände: `d` Do 6:00 blau, `f` Fr früh, `g` Fr Nachmittag, `s` Sa Tag, `n` Sa Nacht, `m` So früh, `t` So Tag, `a` So Abend, `o` Mo 6:00 (Morgenrot), `p` Di 6:00. Ab Freitag steht das Brot als 3D-Körper in der Kulisse.
- **`e14_bus`** (C): Linienbus innen (Fahrerplatz mit Scheibe und Schild, Haltestangen, Uhr vorn, Fenster mit vorbeiziehender Straße, Frau Becker mit Einkaufsnetz) und außen.
- Vorhanden, nur umbauen: Küche `e8_kueche` oder `kueche`, Klasse `e5_klasse` t, Müllauto `muellauto` (aussen, aussen_zu), Schulhof `e9_schulhof`, Schlafzimmertür `e11_flur`. Fahrten neu mit `b_`/`c_` am Dateiende.

## Ton und Musik
Klänge zuerst aus `audio/elevenlabs/klang11/klang.json`. Fehlt etwas, sofort der Leitung melden (Name, Länge, wozu). **Neu da:** `knack` (zwei Fassungen, groß), `r_muellauto`, `muellpresse`, `r_bus`, `bus_tuer`, `luftbremse`, `motor_aus`, `schmieren`, `kauen_viele`, `streichen`, `telefon_alt`, `aufgelegt`, `schritte_barfuss`, `klebeband`, `stempel`, `kirchenglocke`, `r_strasse`. Vögel: `r_garten`. Schnarchen: `schnarchen`.
| Kap. | Raum | Musik |
|---|---|---|
| 01 | `r_garten`, dazu `r_muellauto` | `m_schleich`, Z8 Tempo |
| 02 | Küche, `r_uhr` | `m_warm`, Z3 aus, Z8 aus |
| 03 | Klasse | `m_verspielt`, ab Z10 leiser, Z12 aus |
| 04 | Vorgarten, ab Z6 `r_menge` | `m_verspielt2`, letzte Zeile aus |
| 05 | Vorgarten Nachmittag | `m_schleich`, bei „Knack“ **Stille davor und danach** |
| 06 | Vorgarten, ab Z17 Nacht | `m_verspielt`, Z12 bis Z14 aus, Nacht `m_teppich` |
| 07 | Sonntag, Glocken weit weg | `m_ukulele`, ab Z14 keine, Knack trocken, danach `m_spannung` leise |
| 08 | Nacht, Schnarchen durch die Tür | `m_spannung2`, ab Z9 aus, Wecker |
| 09 | Bus | `m_spannung`, an der Ampel aus, ab Z11 `herz` |
| 10 | Bus, Motor aus | **keine** bis Z8, `herz` bis „Kein Knack“, ab Z15 `m_warm2` ganz leise |
| 11 | Küche, dann Vorgarten | `m_warm`, Z13 aus, letztes Knack allein |

## Einstellungen
Bauplan; bessere Bildideen sind willkommen, solange Regel, Größe und Zeit stimmen. Je Einstellung im Code eine Kommentarzeile: Körper · Hände · Gesicht und Blick · was nach 3 s neu ist · Geräusche · 3D-Technik. Keine Zeile über 4 s ohne neue Handlung oder Schnitt.

### 01 muellauto
1. Z1 · **Bild 1: DUs Gesicht an der Kruste**, Wange plattgedrückt, schiebt mit ganzer Kraft. Kamera zieht zurück: ein meterlanges Brot, DU, das Müllauto mit offener Klappe.
2. Z2 · von der Seite, Füße rutschen im nassen Gras; [2 'Papa'] DU sieht erschrocken zur Haustür, Uhr zeigt 6:00. [2 'geschmiert'] nah: Käse, Butter, vier Gurkenscheiben.
3. Z3 · Müllmann hebt eine Hand, beugt sich ernst über das Brot. Z4 DU hinter dem Brot, nur Augen. 0,5 s. Z5 er nickt, zieht den Hebel.
4. Z6 · Klappe geht zu, Käse klemmt kurz und rutscht nach. DU klopft sich die Hände ab, geht lässig.
5. Z7 · Schulhof: Brot in der Hand, Wurf in die Tonne. Z8 Haustür von innen, Tür auf, Matte, Brot; Uhr springt auf 6:00. Straßentonne, Deckel geht nicht ganz zu. Z9 Container, DU springt am Deckel hoch. **Dieselbe Kamera, das Brot dreimal größer** (Gegenschnitt am gleichen Bildpunkt).
6. Z10 · nah: großes Brot wird aufgeklappt wie ein Buch, das kleine hineingelegt, zugeklappt, glattgestrichen.
7. Z11 · das Meterbrot in der Klappe (Rückgriff auf 1), Kamera fährt an den Daumenabdruck, DU hält den Daumen daneben.
8. Z12 · Müllmann auf dem Trittbrett, winkt. Z13 DU allein auf der Straße, das Winken stirbt ab. 0,6 s.

### 02 gurke
1. Z1 · Küche 4:55, Papa zieht die Jacke an, geht; Uhr läuft im Zeitraffer auf 6:00, an der Tür rumst es. 2. Z2 · Papa schmiert im Licht der Dunstabzugshaube, auf Zehenspitzen, legt vier Gurkenscheiben hin wie Münzen. Fahrplan am Kühlschrank im Hintergrund.
3. Z3 · DUs Gesicht, ganz ruhig, 0,6 s. 4. Z4 · Rückblick: `du4`, Käsegesicht, strahlt; Papa sieht aus, als hätte er einen Preis gewonnen. [4 'genau'] dieselbe Bewegung heute, der Kalender blättert. 5. Z5 · Jule isst zufrieden neben DU; [5 'Zahnspange'] sie lächelt: Metall. Sie schiebt das Brot langsam zurück.
6. Z6, Z7 · **Leitbild:** Papa mit der leeren Dose links, Weste offen, hoffnungsvoll; DU rechts. Z8 DU nickt zu schnell. 7. Z9 · Papa spült die Dose von Hand, summt, trocknet sie ab. DU sieht zu, das Lächeln geht weg.

### 03 mathe
1. Z1 · DU meldet sich. Z2 · die Klasse dreht sich um, Brandt legt die Kreide hin wie etwas Zerbrechliches. 2. Z3 · Brandt stapelt Würfel an der Tafel: zwei, vier, acht; bei „achtmal“ kippt der Stapel fast. **Die acht Würfel sieht man wirklich.** 3. Z4 bis Z6 · Brandt geht in die Knie, Augenhöhe, sehr interessiert. Z7 noch ernster. 0,6 s.
4. Z8 · Jule schreibt auf den Tisch (Schrift nur unter dem Stift): 100 g, 800 g, 6 kg, 51 kg. 5. Z9 bis Z11 · Zweier: DU hoffnungsvoll, Jule ohne aufzusehen. 6. Z12 · Jule schreibt weiter, hört auf, legt die Hand flach darauf. Z13, Z14 · sie sieht DU lange an.

### 04 aufessen
1. Z1 · Haustür auf: Brot füllt den Weg, daneben als Maß Papas Umriss an der Messlatte im Türrahmen (1,85). Müllauto rollt langsam vorbei, Scheibe geht einen Spalt auf. 2. Z2 bis Z4 · Müllmann hinter der Scheibe; bei „März“ geht sie wieder zu.
3. Z5 · DU sieht das Brot an, krempelt die Ärmel hoch. 4. Z6 · Startlinie aus 28 Kindern, Totale von oben; bei „los“ Ansturm. 5. Z7 bis Z9 · mitten im Getümmel Frau Becker am Zaun, eigene Gabel dabei. Sie steckt die Gabel wieder ein.
6. Z10 · Uhr eine Stunde weiter, alle liegen im Gras, einer kaut noch. Vorn fehlt eine lächerlich kleine Ecke. 7. Z11 · Jule misst mit der Küchenwaage im Gras, trocken. 8. Z12 · Bremse, Druckluft, über dem Zaun das Dach eines Busses. Alle Köpfe hoch.

### 05 liege
1. Z1 · Laken fliegt, 28 Kinder springen über den Zaun, Uhr zählt; das Laken deckt alles bis auf eine Gurkenscheibe, DU steckt sie darunter. 2. Z2 · Papa mit Dose im Gartentor, sieht die weiße Fläche, sein Gesicht wird weich. 3. Z3 · er setzt sich, das Brot gibt langsam nach, er legt sich hin. Schuhe fallen einzeln. 4. Z4, Z5 · Augen zu, Nase arbeitet. DU steht vor einer Gurkenscheibe. Z6 zu schnell.
5. Z7 · **Leitbild:** Dose links, DU rechts. 6. Z8 · Schnitt durch die Liege: Laken, Kruste, Käse, Papa oben glücklich. 7. Z9 · DU. 8. Z10 · „Knack“: Stille, unter dem Laken läuft ein Riss durch die Kruste, das Laken hebt sich eine Handbreit. DU sieht es, Papa nicht. 9. Z11 · Papa halb im Schlaf. 10. Z12 · Zeitraffer: Schatten wandern, Mama deckt ihn zu, DU sitzt daneben und hält Wache.

### 06 schuppen
1. Z1 · **Kamera fährt am Brot hoch** wie an einem Hochhaus, oben die Regenrinne, eine Taube. [1 'Butter'] Jule drückt mit dem Zollstock in die Butter. 2. Z2 bis Z5 · Mann vom Amt geht einmal herum, taucht auf der anderen Seite wieder auf; „Mit Dach?“ beide sehen hoch, 0,4 s. 3. Z6 · Krustenrand als Vordach, ein Krümel fällt dem Mann auf den Block. Z7, Z8 · er stempelt, klebt den Zettel ans Brot, der Zettel rutscht in der Butter.
4. Z9 bis Z12 · Mama mit Omas Paket davor, ganz ruhig; DU daneben. Z13 · ihr Blick hoch, dann zu DU. Z14 · nah, leise, freundlich. 5. Z15 · Paket einen Spalt auf: grellbunte Wolle, sofort zu. 6. Z16 · Altkleidercontainer: DU mit einem Müllsack voll Krümel, Mama mit einem Pullover halb in der Klappe. Beide sehen in verschiedene Richtungen. 0,6 s. (Der Pullover ist **der**, der in 11 zurückkommt: Streifen, ein Hirsch.)
7. Z17 · Nacht, Papa mit Lebkuchenherz um den Hals, geht einmal herum, Hand an der Kruste. Z18 leise zu sich. 8. Z19 · DU oben am Fenster. Papa sieht hoch, winkt müde, **fragt nicht**. Tür zu, Licht aus. Das Brot steht still, kein Knack. 0,5 s.

### 07 sonntag
1. Z1 · Hand an der Klinke, Augen fest zu, Tür auf; ein Auge auf. Zettel vom Amt hängt noch auf gleicher Höhe. 2. Z2 bis Z4 · Jule mit Maßband auf der Leiter, dreimal; DU hält die Luft an. 3. Z5 · Tanz ums Brot, Nachbar im Unterhemd macht das Fenster zu. 4. Z6 · Jule bleibt mitten im Schritt stehen. Z7 · beide sitzen an der Butterseite, Gedanken als kleine Zeichnungen: Tonne durchgestrichen, Liege mit Pfeil nach oben, Jule mit leerer Dose. Z8 · sie sieht DU an.
5. Z9 · Papa auf der Leiter mit Zeitungshut, streicht weinrot; die Krume saugt die Farbe weg. Z10, Z11 · Becker über den Zaun, klopft daran. 0,7 s. 6. Z12, Z13 · Küche, Abendlicht: **Leitbild**, Papa mit Farbe im Haar, Dose links. Z14 nah, er strahlt. Z15 DU, ganz leise. 7. Z16 · „Knack.“ Bild bleibt auf DUs Gesicht, im Fenster dahinter ruckt das Brot. Tassen klirren. 0,8 s. 8. Z17 · DU am Fenster. Z18 · Schnitt auf gestern: Papa nachts, der nicht fragt. Zurück: DU weiß es.

### 08 vorgarten
1. Z1 · DU schreibt auf die beschlagene Scheibe (Schrift nur unter dem Finger): 3 × 8; draußen steht das Brot schief. [1 'Haus'] Vorstellung: 8 Meter, Schatten über dem Haus. 2. Z2 · Fahrt über den Zaun: Haltestelle, Fahrplan 6:00. 3. Z3 · Fahrplan am Kühlschrank, neuer Kreis, daneben Papas kleine Zeichnung: Bus, Haus, DU am Fenster. 4. Z4 · Flur, DU vor der Tür, Finger zählen vier Wörter, Schnarchen. Z5 zur Tür, tapfer. Z6 · Tür, still. Etwas Farbe blättert ab. 5. Z7 · Wecker, nah: Hand stellt ihn (Zeiger auf halb fünf, der kleine Schalter steht auf „nachm.“, man kann es sehen). 6. Z8 · DU im Bett zur Kamera, auf der Bettdecke klein ein leeres Kommentarfeld aus Papier. 7. Z9 · Augen auf, helles Licht, 5:41, Wecker nah, der Schalter. 8. Z10 · Küche leer, Dose auf dem Tisch, Haken ohne Jacke.

### 09 bus
1. Z1 · Lauf: barfuß, Pfütze, drei Straßen, Bus kommt, Sprung in die Tür, 5:52 auf der Busuhr. 2. Z2 bis Z4 · DU außer Atem, Papa sieht auf die Straße, zeigt auf das Schild; Schild nah. 3. Z5, Z6 · Papas Augen im Spiegel. 4. Z7 bis Z9 · Rot, Papa Hände auf zehn vor zwei. 5. Z10 · 5:58, Haus kommt ins Bild, das Brot ragt schief über den Zaun; Bus hält dicht davor, Spalt eine Handbreit. 6. Z11, Z12 · DU rüttelt an der Stange, Papa zeigt auf die Uhr. 7. Z13 · Schlüssel dreht, Motor aus: **Stille.** Er dreht sich ganz um, die Mütze ab. 8. Z14 · freundlich, nichtsahnend. 0,7 s.

### 10 wahrheit
1. Z1 · Bild in Schichten: Bus, Zaun, Brot, Haus. Uhr 5:59:20, Sekundenzeiger läuft sichtbar. 2. Z2 · über Papas Schulter auf DU. DU öffnet den Mund. 0,6 s. 3. Z3 · Nein. 4. Z4 · nah, schlicht. 5. Z5 · es bricht heraus; hinten im Fenster bebt das Brot. 6. Z6 · Papa, nichts. Uhr auf 6:00. DU klammert sich an die Stange, Augen zu, **Schwarzblende nicht**: Bild bleibt auf den geschlossenen Lidern. 0,9 s. 7. Z7 · Vögel. 8. Z8 · Blick hinaus: Haus im ersten Licht, eingedrückter Rasen, der Amtszettel liegt im Gras; Fahrt zur Matte: das kleine Brot mit weinrotem Farbstrich.
9. Z9 · Papa sieht nach vorn, sagt es. 0,8 s. 10. Z10 bis Z13 · Schuss, Gegenschuss, beide werden kleiner und wärmer. Z14, Z15 · Papa auf dem Trittabsatz, auf einer Höhe mit DU. Hier **keine** Gags, keine Bewegung hinten. 0,8 s, dann Umarmung. 11. Z16 · Becker beugt sich in den Gang. Z17 · Papa über DUs Schulter, sieht hinaus. 12. Z18 · Uhr 6:01, Papa sieht nicht hin.

### 11 pullover
1. Z1 bis Z5 · Küche, warm, zwei Bretter, zwei Rücken, der eine kleine auf dem Hocker. Papa hält die Käsescheibe über die Marmelade. 2. Z6 · DU schmiert Papas Brot, vier Gurkenscheiben sitzen aufgereiht am Rand. 3. Z7 · Uhr 6:00, Mama macht auf. Z8 · riesiger Pullover mit Streifen und Hirsch, Totale. 4. Z9 · DU und Papa im Türrahmen. 5. Z10, Z11 · Telefon mit Spiralkabel, Mama hält es weg vom Ohr. 6. Z12 · Mama sieht den Pullover an, **Luft holen**, ganze Familie schüttelt den Kopf. 7. Z13 · strahlend. 8. Z14 · „Knack.“: Am Pullover platzt eine Naht, er ruckt größer. Schnitt genau danach, kein Nachbild, kein Schwarz.
