# Folge 18 „Schritte“: Drehplan

Titel: **„Was wäre, wenn du nur 1.000 SCHRITTE am Tag hast?“** (Ali.clips, lang). Darum geht es: Bei null bleibst du stehen bis Mitternacht. DU und Mira wohnen 1.001 auseinander. Am Ende trägt die Stadt die beiden zusammen.

Fest: Skript, Regel, Rechentabelle (`plan.md`). **Die Stimmen sind Platzhalter**, darum hängt alles an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. Zn = n-te Zeile im Kapitel. 60 Bilder/s, `V2=1`, Entwurf mit `LEBEN=1 BILDRATE=30`. Dateien `ep18-schritte/shots3d/NN_kapitel.js`.

## Die zwei Bildzeichen
1. **Der Zähler:** schwarzes Band am Handgelenk, grüne Zahl, bei 0 rot. `H.band(k, r, seite, zahl)` an der Figur, `H.zaehler(k, zahl, …)` bildfüllend. **Immer genau die gesprochene Zahl.** Fällt der Fuß, springt die Zahl, im selben Bild `zaehler_tick`.
2. **Statue:** Wer auf null ist, steht mit beiden Füßen wie angeschraubt. Oben lebt alles weiter: Kopf, Arme, Atem. Nie blau, nie eingefroren, nie ein Effekt. `H.fest(...)` hält die Füße.

**Riesenschritte:** Alle gehen mit langen Beinen wie Störche, Knie hoch, ernstes Gesicht. DU auch, bis zum Schluss.

## Kulissen (Meter; x rechts, y nach hinten, z hoch)
**`e18_bach`** Bach läuft in die Tiefe, Wasser x −0,62…0,62, Spiegel z −0,3. DUs Seite x < 0, Miras Seite x > 0. Standplätze DU (−0,80, 0), Mira (0,80, 0). Weide (−3,3, 3,2). Ansichten `t` Tag · `n` Nacht · `m` Mühle, Nacht, ohne Weide.
**`e18_strasse`** Straße längs x. Die Haustür der Ansicht liegt bei (0, 0), Front schaut nach −y. Klingel neben der Tür. Gegenüber (Front y −11, schaut nach +y) wohnt Frau Lindner. Zum Bach geht es nach −x. Ansichten `m` Miras altes Haus, Nacht, leer, keine Gardinen · `d` DUs Haus, Nacht · `t` DUs Haus, Tag · `a` DUs Straße, Sonntagabend, alle Türen offen · `n` Miras neues Haus, Nacht.
**`e18_klein`** kleine Räume: `f` Flur mit Matratze · `s` Supermarkt · `k` Kirche · `g` Garten nebenan · `w` Wohnzimmer.
**Seiten bleiben gleich:** Zum Bach hin ist im Bild bei Mira immer links, bei DU immer rechts. DU trägt der Einbrecher von rechts, Mira trägt der Polizist von links.

## Ton
| Kap. | Raum | Musik | auf dem Bild |
|---|---|---|---|
| 01 | `r_nacht` | keine, ab Z6 `m_spannung` leise | Zähler, Stoff, Finger an der Wand |
| 02 | Straße, Laden, Kirche | `m_verspielt` | Joghurtlöffel, Orgel, Grillen |
| 03 | Garten, Bach | `m_ukulele` | Brötchen, Platsch, Enten |
| 04 | Wohnung | `m_schleich` | Uhr schlägt zwölf, Zahlen fallen |
| 05 | Bach | `m_verspielt2`, **ab Z5 aus** | Maßband, Brötchen, Platsch |
| 06 | Flur, Straße | `m_schleich` | Klappe, Schuhe, Klinke |
| 07 | `r_nacht` | `m_spannung2`, bei 499 kurz aus, ab „Zehn“ Herz | jeder Schritt ein Tick, langsamer werdend |
| 08 | `r_nacht` | keine | **Klingel, dann nichts**, Fenster |
| 09 | Straße nachts | ab Z8 `m_warm2` leise | Klingeln, Türen |
| 10 | Straße nachts | `m_warm` wächst | viele Klingeln, Ticks |
| 11 | Bach nachts | aus bis Z9, ab Z10 `m_abschied` sehr leise | Kragen, Wasser, **Stille nach „Dann schon.“** |
| 12 | Bach, Flur, Straße | `m_ukulele` wie 03, langsam | Motor, Türen, **die Klingel** |

## Einstellungen

### 01 klingel
1. Z1 · **Gesicht von DU nah, Arm lang gestreckt, Finger zittert**, T-Shirt lesbar. Kamera fährt am Arm entlang. 2. Z2 · weit: dunkle Straße, eine fremde Tür, DU klein davor. Zähler rot 0. 3. Z3 · Klingel riesig, der Finger kommt von links, bleibt einen Fingerbreit davor stehen. 4. Z4 · DU ruft, sieht nach oben. 5. Z5 · Handgelenk bildfüllend: 0 springt auf 1000, läuft herunter, rot. Dazu Leute, die auf der Straße stehen bleiben. Bei „verfällt“ rieselt der Rest als Zahlen weg. 6. Z6 · Laster am Straßenende, Rücklichter. 7. Z7 · wieder die Tür, langsam heran, dunkel.

### 02 joghurt
1. Z1 · Flur, DU mit Riesenschritten zum Klo, 1000 → 989. 2. Z2 · Straße von der Seite, sieben Leute wie Störche. 3. Z3 · drei schnelle Bilder: Hüpfen, Rollschuh, rückwärts, jedes Mal tickt es. 4. Z4 · Supermarkt, Mann im Gang, alle schieben sich vorbei; Zeitsprung, er löffelt. 5. Z5 · Kirche, Bräutigam drei Schritte vor dem Altar; beide rufen, der Pfarrer hält sich ein Ohr zu. 6. Z6 · Garten, Einbrecher mit Sack, genau vier Schritte dahinter der Polizist, Arm ausgestreckt. 7. Z7 · Zweier, sie sehen aneinander vorbei. Einbrecher zuckt die Schultern. 8. Z8 · Baby auf Papas Arm, winzige Hand, Zähler 1000. Der Vater darunter: 0.

### 03 weide
1. Z1 · Flug über Straße und Bach. 2. Z2 · Mira kommt, Riesenschritt, winkt. 3. Z3 · beide zählen herunter, bleiben an der Kante stehen, 500 und 500, dazwischen Wasser. 4. Z4 · beide strecken sich, kippen, **Schnitt**: beide klitschnass am Ufer. 5. Z5 · weit, der Bach, keine Brücke. 6. Z6 · Angel mit Spielkarte am Haken über dem Wasser. 7. Z7, Z8 · beide werfen, **die Brötchen treffen sich in der Mitte**, fallen. 8. Z9 · Enten, sehr dick, eine sinkt etwas. 9. Z10 · Flur bei Nacht, DU schläft auf der Matratze, Schuhe schauen heraus. 10. Z11 · beide am Bach, Abendlicht, Hände winken genau gleich.

### 04 vierunddreissig
1. Z1 · Miniatur aus Kreide auf dem Gehweg: Weg, Bach, zwei fehlende Kreuze. 2. Z2 · DU zu Papa im Sessel. 3. Z3, Z4 · Papas Handgelenk: 34. Er hält die andere Hand darüber. 4. Z5 · Wanduhr zwölf, 34 → 1000. 5. Z6, Z7 · Stadt bei Nacht, aus jedem Fenster steigen kleine Zahlen auf und verlöschen. 6. Z8, Z9 · DU und Papa. „Nein.“ stehen lassen. 7. Z10 bis Z12 · Frau Lindner hinter ihrer Scheibe, kerzengerade, der Zähler 990 neben ihr. Bett, Fenster, Bett in drei Bildern.

### 05 spinat
1. Z1 · DU steht am Türrahmen, Strich, Maßband. 2. Z2 · beide am Bach mit Dosen, kauen, gleiches Gesicht. 3. Z3, Z4 · Maßband riesig, Daumen an der Marke, DU reißt den Arm hoch. 4. Z5 · Mira nah, sie sieht aufs Wasser. **Musik aus.** 5. Z6 bis Z9 · Schuss und Gegenschuss über den Bach, immer größer. 6. Z10 · Kreide: DU sechs Meter hoch neben dem Haus. 7. Z11 bis Z14 · Mira zögert vor „Ja.“, die Hand am Rucksack, daran die Taschenlampe. 8. Z15 · zwei Brötchen, eine Sekunde später Platsch. Die Enten sehen nach oben.

### 06 flur
1. Z1 · Möbelpacker tragen eine Stehlampe, dann Miras Papa in derselben Haltung, dann Mama. 2. Klappe, beide schlafen zwischen Kartons. 3. Z2 · vier Fahrer nebeneinander in der Kabine, vier Zähler auf 1000. 4. Z3 bis Z5 · Flur, DU mit angezogenen Knien, Mama mit Wäschekorb. DU sieht nicht hoch. 5. Z6 · Fernsehlicht im Türspalt, DU steht auf, Klinke, Zähler **1000**, die Tür geht auf, Nacht.

### 07 rueckwaerts
Eine Linie, ein Ziel: DU läuft immer von **links nach rechts**. Der Zähler ist in jeder Einstellung im Bild. 1. Z1 · Weg zur Mühle, erster Schritt 999. 2. Z2 · drei Schnitte im Gehen: 700, 600, 500. 3. Z3 · Uferkante, die Fußspitzen drehen sich um. 4. Z4 · **Sprung in Zeitlupe**, Zähler 500 → 499 beim Aufkommen. Stille. 5. Z5 · DU sieht zurück. 6. Z6 · weit bachabwärts: kleines Licht springt, Enten schimpfen. DU sieht nur kurz hin. 7. Z7 · Straße, Mülltonnen in anderer Farbe, DU grüßt eine. 8. Z8, Z9 · 200, Handschuh rot auf dem Pflaster, DU, Handschuh, DU. Weiter. 9. Z10 bis Z14 · Ampel, Mann mit Einkaufstüte, Licht wechselt. **80** groß, dann sein Gesicht. 10. Z15 · Füße, Tür, Füße, Tür: 10, 5, 3, 2. 11. Z16 · 1. Der letzte Schritt.

### 08 handschuh
1. Z1 · Bild aus 01, Z2, gleiche Kamera. 2. Z2, Z3 · DU ruft. 3. Z4 · Handschuh aus, ein Auge zu. 4. Z5 · Flug des Handschuhs, trifft den Knopf. Klingeln. DU strahlt. 5. Z6 · **nichts.** Strahlen geht langsam weg. 6. Z7 · Blick durchs Fenster: leere Zimmer, helle Flecken an der Wand. 7. Z8 bis Z10 · Umschnitt: gegenüber Licht, Frau Lindner. 8. Z11, Z12 · DU, sie, **DUs Gesicht**. 9. Z13 · dasselbe Bild wie Z1, **gespiegelt**: Mira vor DUs Tür, Arm lang, Taschenlampe in der Hand, 0.

### 09 lindner
1. Z1 · 995, ihre Augen, DU klein unten. 2. Z2 · sie macht das Fenster zu. 3. Z3 · Haustür, Hausschuhe, der erste Schritt seit elf Jahren. Sie hebt DU an, nichts bewegt sich. 4. Z4 · „Nein.“ 5. Z5 bis Z8 · Nachbartür, Schlafanzug, er sieht an ihr vorbei. 6. Z9 · er trägt, 44 läuft herunter, 0. Licht in der nächsten Tür. 7. Z10 bis Z12 · DUs Haustür von innen, Papa öffnet, Mira. 8. Z13 · 34, dieselbe Einstellung wie in 04. 9. Z14 · er nimmt die Hand weg und hebt sie hoch.

### 10 reihe
1. Z1 · Busfahrer, drei Schritte: 3, 2, 1, 0, übergibt wie einen Fahrschein. 2. Z2 · Braut mit Schleppe, Mann mit Joghurt, dazwischen Frau Lindner von Tür zu Tür. 3. Z3 · Uhr 21:40, **lange Fahrt an der Reihe entlang**, leere Arme, alle grinsen. 4. Z4 · Frau Lindner, 0, sie sieht ihr Handgelenk an und freut sich. 5. Z5 bis Z7 · Fenster, Sack, Einbrecher. 6. Z8 · 31, er setzt den Sack ab. Gegenüber die Mütze des Polizisten.

### 11 schritt
Lange Einstellungen. 1. Z1 · weit, beide Ufer, wie 03 Z3. 2. Z2 · Polizist ruft nach hinten. 3. Z3 · die Reihe, Arme hoch, rote Nullen bis in die Tiefe. 4. Z4, Z5 · Baby, 1000, hebt stolz den Arm. 5. Z6 · Blickwechsel, dann beugen sich beide, **Riser**, Füße an der Kante, Wasser, die Hand am Kragen. 6. Z7 · trocken. 7. Z8 · halbnah, die Kinder hängen einander gegenüber. 8. Z9 · Uhr 21:58, Arme suchen, zu hoch, zu tief. 9. Z10 · **Umarmung, nah, 1,4 s, nichts sonst.** `H.umarmung`. 10. Z11 bis Z13 · nah, Wange an Wange. 11. Z14 · von unten aus dem Wasser: vier Enten in einer Reihe, sehen hoch.

### 12 schuhe
1. Z1 · Scheinwerfer über dem Wasser, der Laster hält, vier Fahrer. Tausch der Kinder. 2. Z2, Z3 · Mira am Fenster, DU am Ufer. 3. Z4 · Rücklichter, dann die Reihe, still. 4. Z5 · Frau Lindner, sieht geradeaus. 5. Z6 · Flur, DU und Papa nebeneinander, Knie hoch, zwei Paar Schuhe. 6. Z7 · **Straße, jede Tür offen, warmes Licht, in jeder Tür jemand mit Schuhen.** 7. Z8 · drei Träger, drei Bilder, gleicher Ausschnitt, andere Landschaft. 8. Z9 · die Nachbarin, freundlich, Hausschuhe in der Hand, Turnschuhe an. 9. Z10 · fremde Tür, gleiche Kamera wie 01 Z2, sie setzt DU ab, 0. 10. Z11 · Zähler **1000**. Ein Schritt, 999. **Der Finger drückt die Klingel, riesig, wie 01 Z3.** 11. Z12 · Mira macht auf. 12. Z13, Z14 · DU nah. „Nur so.“ Miras Gesicht. Ende hell, das Bild steht nie.

## Gegenprobe vor dem Rechnen
Zahl im Bild = gesprochene Zahl? · rote Handschuhe: zwei bis Zweihundert, einer bis 08, danach keiner · Taschenlampe bei Mira ab 05 · DU immer von links nach rechts zu Mira · Lider offen in 08, 11, 12 · Füße der Statuen rutschen nie · zwölf Leute je Kette, keiner doppelt · Untertitelzone unten frei.
