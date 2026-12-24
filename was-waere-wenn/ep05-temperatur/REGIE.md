# Folge 5: Regie (Leitung)

Grundlage sind `script.txt`, `timeline.json` und die Stimmen. Alle drei sind fertig, daran wird nichts geändert. Warum etwas so passiert, steht in `plan.md`. Hier steht, **wie es aussieht**. Wo sich etwas widerspricht, gilt für Fakten `plan.md`, für Bilder diese Datei.

Lesen vor dem Bauen: `HUMOR.md`, `ENGINE.md` (Version 2), `TEAM.md`, `plan.md`, diese Datei ganz (nicht nur den eigenen Teil: Durchläufer stehen in Abschnitt 2).

**In einem Satz:** Der Einzige, der nie anfasst, war der Erste, der angefasst hat. Jedes Bild mit Papa zählt darauf ein: Er ist nie kalt zu DU, er ist immer einen Schritt zu weit weg, und er schaut dabei hin.

---

## 1. Verteilung

| Teil | Kapitel | Sekunden | Bilder (30 fps) |
|---|---|---|---|
| **A** | 01 hook 57,2 (1715) · 02 juli 46,9 (1407) · 03 fenster 30,1 (901) · 04 kiste 44,2 (1325) · 05 regel 55,1 (1654) · 06 anleitung 27,2 (817) | **260,6** | **7819** |
| **B** | 07 eier 46,9 (1406) · 08 tee 37,8 (1134) · 09 buegeln 31,2 (937) · 10 eisbahn 25,2 (756) · 11 bus 23,2 (696) · 12 fieber 41,0 (1229) · 13 tausend 58,7 (1762) | **264,0** | **7920** |
| **C** | 14 umarmen 41,4 (1243) · 15 scheibe 20,5 (616) · 16 hamster 24,3 (728) · 17 fragen 25,8 (775) · 18 winterfest 27,1 (811) · 19 dunkel 23,0 (690) · 20 minuten 75,4 (2262) · 21 acht 49,5 (1485) | **287,0** | **8610** |
| **D** | 22 schritt 72,6 (2176) · 23 nacht 127,0 (3809) · 24 epilog 72,4 (2171) | **271,9** | **8156** |
| | zusammen | **1083,5** | **32505** |

Dateinamen: `shots3d/NN_kapitel.js`, genau wie oben (`01_hook.js` … `24_epilog.js`). Jeder Teil ändert nur seine eigenen Dateien. `cast.js` und `shots3d/_h.js` sind gemeinsam: Wer dort etwas braucht, ergänzt nur (nichts umbenennen, nichts umfärben) und nennt es in der Meldung.

**Übergaben, bei denen zwei Teile dasselbe Bild brauchen**
- B → C: Tafelbild mit zwei Eimern (07) ist Punkt für Punkt dasselbe wie in 20 bis 24.
- A → C, D: Nebelhand auf der Scheibe (03) hat Größe, Lage und Bildausschnitt für 08, 15, 20 (Eishand), 23 (Rückblende) und 24.
- A → B, C, D: Laken mit Schritten (02) ist der Baustein für 09, 14, 22, 24. Gleiche Abstände, gleiche Achse.
- C → D: Ende von 21 und Anfang von 22 stehen am selben Fleck. Papa links (Fensterseite), DU rechts.

---

## 2. Regelbild und Durchläufer (verbindlich)

### 2.1 Haut, Leuchten, Zahl

Das Leuchten sitzt **in der Haut** (Gesicht, Hals, Hände, Unterarme), nie auf Kleidung oder Haaren. Dazu ein weicher Schein um die Figur. Baustein `H.glut(wert)` liefert Hautfarbe, Schein und Zahlfarbe; niemand mischt selbst.

| Wert | Kapitel | Haut | Schein (Farbe, Stärke) | Zahl | Sonst sichtbar |
|---|---|---|---|---|---|
| 200 | 04, 05, 06 bis „Ritsch" | `#fb8a3a` | `#ff9a3c` .50 | `#fff3c0` | Luft flimmert über der Hand |
| 300 | 01 | `#ff7a2a` | `#ff8a2a` .70 | `#fff3c0` | Startblock dampft an den Fußsohlen |
| 100 | 08 | `#f59a52` | `#ffab55` .35 | `#fff3c0` | kleiner Dampf an der Tasse |
| 220 | 09 | `#fc873a` | `#ff9a3c` .55 | `#fff3c0` | Hemd dampft |
| −50 | 10 | `#8cbcf0` | `#7fc4ff` .35 | `#ffffff` | Reif auf Wimpern, Brauen, Schultern |
| 45 | 11 | `#ecaa84` | keiner | `#c8472f` | nur rosige Wangen |
| 39,5 | 12 | `#eda58a` | keiner | `#c8472f` | rote Ohren, sonst gesund und gelangweilt |
| 1000 | 13 | `#fff6df` | `#fffbe8` 1.0, Rand `#ffd977` | `#d98a1a` | weiß, helles Licht 3 m weit, Umriss bleibt lesbar |
| 37 | 14, 15 bis zum Drehen, nach jedem „Ritsch" | `#e9b48a` (normal) | keiner | `#a9a4a0`, dünn | Zahl grau wie ein ausgeschaltetes Display |
| −40 | 15 Schluss, 16 | `#97c3ee` | `#7fc4ff` .28 | `#ffffff` | Reif, Atem unsichtbar (Atem ist so kalt wie die Luft) |
| 66 | 18, 19, 20, 21, 22, 23, 24 (Sonntag) | `#f2a266` | `#ffa04a` .28 | `#fff3c0` | mild, wie eine Lampe unter der Decke |
| 8 (DU) | 24 Januar | `#cfb6b4` | keiner | `#2f7fe0` | kein Reif |
| **8 (Papa)** | ab 21 | Hände und Unterarme `#a9c9ee` | `#7fb6ff` .18, nur Hände | `#2f7fe0` | Gesicht bleibt wie immer, nur blass |

- **Orange beginnt bei etwa 60**, davor nur Hautton. Reif nur im Minus.
- **Papas Gesicht** ist in der ganzen Folge einen Ton blasser als in Folge 1 (`#d3a487` statt `#dca37a`). Nur während der Berührung in 22, 23 und 24 hat er den alten warmen Ton. Das sieht man, ohne dass es jemand sagt.
- **Die Berührung (22, 23, 24):** Orange und Blau gehen in 0,6 s gemeinsam aus, beide Zahlen werden grau `37`. Lassen sie los, kommen beide in 0,3 s zurück. In 22 vor dem Schritt leuchten beide sichtbar, sonst fehlt der Moment.
- **Die Zahl** steht groß auf dem Handrücken: Ziffernhöhe zwei Drittel des Handrückens, runde Schrift, leicht schräg mit der Hand gedreht. Lesbar heißt: in Halbnah mindestens 60 Bildpunkte hoch. In Totalen nicht zeigen, dafür nächster Shot nah. Nah-Handrücken ist eine große Requisite (`e5_handruecken`) 0,5 m vor stehender Kamera, nicht die kleine Rig-Hand.
- **„Ritsch":** immer gleich und immer in dieser Reihenfolge: (1) Rädchen springt, 3 Bilder, Ziffernblatt wackelt nach. (2) Leuchten aus, von den Fingerspitzen zum Hals, 0,35 s. (3) 0,5 s Ruhe. Ton: `click` und 0,04 s später `zip` (.5). Kein Glitzer, kein `magic`.
- **„Zisch":** `hiss`, dazu ein weicher weißer Dampfball, der nach oben wegrollt und nach 1 s weg ist.

### 2.2 Thermometer

Altes Fieberthermometer aus Messing und Glas, handlang, so breit wie zwei Finger, an der Seite ein geriffeltes Rädchen `#d9a441`. Körper `#f4ead2`, Skala rot über, blau unter null.
- **Vorn:** Fenster mit der eingestellten Zahl, immer lesbar. Skala mit wenigen Strichen: −50, 0, 37, 1000. Klein und handschriftlich bei 41: **„Arzt rufen"**. Bei 1000 steht nichts mehr, nur ein kleines Fragezeichen.
- **Hinten:** eingeritzt, *nicht als lesbarer Satz*, sondern als drei kleine Ritzbilder: Hand, Rädchen, Mond. Darunter Mond durchgestrichen und ein Vorhängeschloss. Dazu feine Kratzlinien, die nach Schrift aussehen.
- **Zwei Betriebsarten nicht verwechseln:** Rädchen (eingestellte Zahl, rot auf Creme) und Messen (Zahl läuft, dunkel auf hellem Blau `#dff0ff`). Gemessen wird in 08 (54), 12 (39,5), 17 (20, 12, 8), 20 und 22 (alle Eiwerte).
- **Im Finale** hängt das Thermometer an der Schnur am Ei. Jeder gesprochene Messwert steht **groß im Bild** als Thermometer-Requisite am Rand (rechts, ein Viertel der Bildhöhe), Zahl wechselt genau auf dem Wort. Farben: unter 30 `#3f8fe0`, 30 bis 41 `#3fae6b`, ab 42 `#e8452f`. Kein schwebender Text daneben.

### 2.3 Papas Handschuhe (die Spur, an der man es merken kann)

1. **Vor Kapitel 21 ist sein Handrücken nie frei.** Auch nicht beim Umziehen, nicht im Hintergrund. In 03, 08, 15 zieht er den Handschuh mit dem Rücken zu uns aus, und man sieht durch die Scheibe nur die **Innenfläche**; der Jackenärmel reicht bis zu den Fingerwurzeln.
2. Alltagspaar: Wolle grau `#8f97a3` mit rostrotem Bund `#a8442f`. In 04 bis 06 heil (das spielt vor dem Schwimmbad). **Ab 01 mit Loch** an der rechten Zeigefingerspitze: also in 01, 08, 09, 12, 14, 15, 17, 18.
3. 02 (Juli davor): dasselbe Paar, heil. 03: heil. 13: **dickes Paar** Skihandschuhe `#3d5a80`, ohne Loch, das Wasser bleibt sonst kalt. 21 bis 23: **bloße Hände**, Jacke. 24 Januar: Handschuhe egal, er steht drinnen und macht mit dem bloßen Finger den Punkt. 24 Juli: keine.
4. Papa schwitzt nie, dampft nie aus dem Mund, hat bei Schnee ungetaute Flocken auf den Handschuhen. Wo alle anderen Atemwolken haben (11, 13 Anfang, 16, 18), hat er keine. Nicht zeigen, nur nie falsch machen.
5. Die Fingerkuppe im Loch ist normal blass, **nicht blau**. Verraten darf es nur, was sie berührt: Schlüssel geht aus (01), Tee hört auf zu kochen (08), Anzeige fällt (17).
6. **Ein Schritt** Abstand ist messbar: 1,1 m zwischen den Bauchseiten. Papa steht in jeder Szene mit DU genau dort, außer 05 und 17 (Tisch dazwischen), 06 (Türrahmen).

### 2.4 Nebelhand und Punkt

- Ort: rechte untere Scheibe des Küchenfensters, Mitte der Hand bei Welt **(.34, 2.47, 1.56)**, Höhe 0,24 m. Rechte Hand von außen, also von innen gesehen Daumen **links**. Diese Lage gilt für 03, 08, 15 und 24.
- Aussehen: matter Beschlag `#f4fbff`, Alpha .75, weiche Ränder, Tröpfchen am unteren Rand. Kein weißer Comic-Aufkleber. Muss über `H.wandbild` (Verzerrung aus drei `k.p3`-Punkten) auf der Glasebene liegen, nicht zur Kamera gedreht.
- Rhythmus immer gleich: Hand auf dem Wort „drauf" an die Scheibe, auf „weg" ab, 0,2 s später liegt der Beschlag allein da.
- Punkt: Zeigefingerkuppe, 3 cm, klar durchsichtig, **genau in die Mitte des Handtellers**. Ton `plopp` (.35).
- Eishand in 20 (`e5_eishand`): gleiche Größe und Form, aber als Loch im dicken Eis: Rand glasig, dahinter dunkelblau, Tropfen laufen. Daumen zuerst, dann vier Finger. Sie taut **von außen** auf.
- Punkt in 22 auf Papas Rücken: gleicher Finger, gleiche Bewegung, gleiches `plopp`, noch leiser. Kein Leuchtpunkt.
- Rückblende 23: Papas blaue Hand auf der Babystirn hat **denselben Bildausschnitt** wie die Hand an der Scheibe in 03 (Fahrten `t5` und `r5` haben die gleiche Kamera).

### 2.5 Laken und „Schritte"

- Weiß `#fbf7ec`, zwei blaue Streifen `#7fb2dd` an der Kante. **Ab 09** brauner Abdruck einer linken Hand `#8a5326`, Rand etwas dunkler, in der Ecke, die DU hält. Er ist danach immer drauf: 14, 17, 18 (Tischdecke, vorn sichtbar), 20 (unter DUs Kopf), 22 (guckt aus dem Schnee), 23, 24.
- **Schrittmaß:** Abstand der Körper bei „Vier" 3,2 m, „Drei" 2,5, „Zwei" 1,8, Stehen vor dem letzten 1,1, „Einer"/zu 0,42 m. Achse immer quer zum Bild, **Papa links, DU rechts**. Pro Zahlwort ein Schritt, beide gleichzeitig, Fuß setzt auf dem Wort auf (`thud` .12). Das Laken hängt durch und kommt mit jedem Schritt höher.
- Requisite `e5_laken` mit `stufe` 4..0 (Zwischenwerte erlaubt), gehalten an vier Punkten, die aus den echten Handpunkten beider Figuren kommen.
- „Fasst du mal mit an?" wird immer gleich gespielt: Er hält zwei Ecken hoch, Laken vor der Brust, Kopf 6° schräg, schaut auf das Laken, nicht auf DU. Danach mindestens 0,4 s stehen lassen. In 22 macht DU **exakt dieselbe Pose**, in 24 wieder Papa, und diesmal schaut er DU an.

### 2.6 Weitere Durchläufer

| Gag | Vorne | Hinten | Bildregel |
|---|---|---|---|
| „Es zieht" | 02, 17 | 21, 23, 24 | 02: Rauch steigt kerzengerade. 17: Fenster war zu. 21: Es zieht wirklich, Haare und Laken wehen waagrecht. 24: DU sagt es, Gesicht genau wie Papa in 02 |
| Daumen hoch | 02 Papa | 16 DU, 24 Jule | Immer rechter Arm, halb hoch, Gesicht neutral. Gleicher Bildausschnitt in 16 wie in 02 |
| Grillzange | 02 | 14, 17, 22 (fehlt) | In 22 greift Papas Hand einmal ins Leere an der Hüfte |
| Zwei Eimer | 07 | 21, 24 | siehe 2.7 |
| Vier Wärmflaschen | 06 | 24 | rot, orange, gelb, grün. Mama trägt sie immer gestapelt bis zum Kinn |
| Rollbraten | 09 gefroren, 13 braun | 24 | gleiches Netz, gleiche Form, nur Farbe: `#b7cbe0`, `#9a4f25`, rosa `#d98a86` |
| Fünf Finger auf etwas | 03 Nebel | 09 braun, 20 Eis, 22 Schnee | überall dieselbe Handform (eine Zeichenfunktion) |
| Loch im Handschuh | 01 | 08, 17 | siehe 2.3 |
| Hamster | 03 schaut zu | 16 leeres Rad | In 03 lebt er in Ruhe weiter: läuft, bleibt stehen, schaut |
| Küken in der Jacke | 18 | 24 | Acht gelbe Köpfe, zwei Reihen, einer schaut immer in die falsche Richtung |
| Busfahrer | 11 | 14 | Mütze, müde Augen; fährt in 14 fast wieder weg, ohne zu umarmen |

### 2.7 Tafelbild

Das Tafelbild ist eine Zeichnung `e5_tafelbild` auf der Tafelebene (`H.wandbild`), Kreideweiß `#f3f1e6`, zwei Farben erlaubt: Orange `#ffb35c`, Blau `#8cc6ff`.
Links Eimer 1 mit „90" (orange), daneben Eimer 2 mit „10" (blau), Pfeile in einen dritten, größeren Eimer mit „50". Untere rechte Hälfte der Tafel bleibt **leer**. Dort schreibt DU in 21: `66 + 8`, darunter `74`, darunter `: 2`, zuletzt `37`, zweimal unterstrichen. Zustände: `eimer` (07, 20), `rechnung` 0..1 (21), `voll` (22 bis 24), `gewischt` 0..1 (24: die Eimer verschwinden, **die Rechnung bleibt stehen**, Brandt schreibt nichts dazu; DU sagt nur „Grad.").

### 2.8 Einblendungen

- Höchstens eine je Kapitel, höchstens 1,2 s, höchstens zwei Wörter oder eine Zahl. Nie ein gesprochener Satz.
- Erlaubt sind: 04 „Kommentare" als leere Sprechblase mit blinkendem Strich; 13 „1000" im Moment des Drehens; 18 das Schild am Topf „66°"; 20 und 22 die Messwerte am Thermometer.
- Schriften auf Dingen (Fahrplan, „Arzt rufen", Rechnung, 66° am Topf) sind keine Einblendungen und dürfen stehen.
- Der Zettel in 19 zeigt eine **Zeichnung**: Ei, Pfeil, Haus mit Uhr. Kein Satz.

### 2.9 Licht, Tageszeit, Kleidung je Kapitel

| Kap. | Wann | Licht | DU | Papa | andere |
|---|---|---|---|---|---|
| 01 | Mi 3. Dez, Vormittag | hell, kühles Türkis, Schneelicht durch hohe Fenster | Badesachen: türkises Badeshirt, dunkelblaue Shorts | Hemd, Handschuhe, ab Zeile 16 Loch | Klasse in Badesachen; Jule mit Badekappe **und Schal**; Brandt Trainingsanzug, Pfeife, Stoppuhr |
| 02 | Juli davor | Mittagssonne, satt | Sommer: türkises T-Shirt, kurze Hose, 13 | Hemd lang, Handschuhe heil | Becker Strickjacke mit Sonnenhut, Mama Kleid |
| 03 | Herbstmorgen | flach, golden, kein Schnee; das Standbild mit elf Fenstern im Winter | Hoodie | Arbeitsjacke, Handschuhe heil | Jule drei Schals |
| 04 | Ende Nov., Nachmittag | drinnen warm, draußen Schneetag hellblau | Hoodie, draußen offene Winterjacke, keine Handschuhe | im Bild nicht nötig | Jule Wintermantel, drei Schals |
| 05 | derselbe Abend | Hängelampe über dem Tisch, Fenster dunkelblau mit Schnee | Hoodie | Hemd, Handschuhe heil | Mama Kleid |
| 06 | Abende | Kinderzimmer blau, Flur orange | Schlafanzug türkis mit gelbem Bund | Hemd, Handschuhe heil | Mama Bademantel pink |
| 07 | Mo 1. Dez | heller Schultag, Fenster weiß | Hoodie | nicht da | Brandt Trainingsanzug; Klasse |
| 08 | Do 4. Dez, Morgen | Schneemorgen, weich | Hoodie | Hemd, dann Jacke; Loch | Mama Kleid |
| 09 | Sa 6. Dez | hell, Fenster offen | Hoodie, dann nasses Hemd drüber | Hemd, Loch | Mama; Becker im Fenster, Wintermantel |
| 10 | Mo 8. Dez | wie 01, Eis macht alles hellblau; Zeile 6 Abendton | Badesachen | nicht da | Jule Badesachen und Schal; Brandt **Neopren** |
| 11 | Di 9. Dez, 7 Uhr früh | tiefe Morgensonne, blaue Schatten | Winterjacke | nicht da | Jule drei Schals; Frau, Mann, Hund, Busfahrer |
| 12 | Mi 10. Dez | Tag hell, dann Abend mit Flurlicht, dann Morgen gelb | Schlafanzug | Hemd, Loch | Ärztin, Mama |
| 13 | Sa 13. Dez | Rand Winter blau, Mitte Hochsommer | Hoodie, Ärmel hoch | Wintermantel, **dicke Handschuhe** | Jule **fünf** Schals; Becker Sonnenhut |
| 14 | So 14. Dez | Mittag bedeckt; Wohnzimmer Abendlampe | Hoodie | Hemd, Loch | ganze Stadt im Mantel |
| 15 | Mo 15. Dez, früh | grau, kein Sonnenfleck | Hoodie | Jacke, Loch | – |
| 16 | derselbe Morgen | grauweiß, still, es schneit nicht | Winterjacke | – | Jule drei Schals |
| 17 | Tage danach | grau, abends Tischlampe | Hoodie | Hemd, Loch | Mama |
| 18 | So 21. Dez | blaue Stunde, Buden warm, dann Sturm | Winterjacke | Jacke, Loch, nur im Hintergrund | Mama Mantel, Brandt mit acht Küken |
| 19 | Abend | warm, dann schwarzblau | Hoodie, **ohne Jacke** | – | – |
| 20–22 | Nacht | dunkelblau, DU ist die Lichtquelle, Schnee fliegt waagrecht | Hoodie | Jacke voller Schnee, **bloße Hände, Zahl 8** | – |
| 23 | Nacht bis Sonnenaufgang | wie oben, ab Zeile 27 windstill, ab 32 rosa Rand, 42 Sonne | Hoodie, Laken um beide | wie 22 | Küken |
| 24 | neun Uhr / Januar / Juli | Morgensonne, Schneetag, Hochsommer | Hoodie mit Laken; Winterjacke; T-Shirt | Jacke; Hemd; Kurzarm, blaue Unterarme | Jule **fünf** Schals, dann vier; Brandt; Mama |

**Nacht:** Am Shot nur `tint` setzen, Bilder sind schon nachts gerechnet. `amb` für Figuren im Sturmzimmer `[.72,.74,1.0]`, Figuren im Schein von DU (Abstand unter 1,2 m) zusätzlich mit `H.schein(k, wert)` warm von der Seite.

---

## 3. Kulissen

Koordinaten: x rechts, y nach hinten, z hoch, Meter. Alle neuen Dateien haben **nur Ansicht `a`**, Befehl also immer `python3 sets/<datei>.py --view a --fahrt …`. Der erste Buchstabe der Fahrt wählt den **Zustand** (Licht, Schnee, Kaputtes). Nur Fahrten mit gleichem Buchstaben in einem Aufruf rechnen, sonst stimmt der Zustand nicht.
Vorschlagswerte `pos → ziel, Linse`; „→→" heißt zweites Stützbild. Die Kulissenbauer dürfen bis 0,3 m und 3° nachstellen, wenn etwas im Weg ist, aber Name, Seite und Einstellungsgröße bleiben.

### 3.1 `e5_hallenbad` (neu) – Teile A (01), B (08, 10)

Raum x −5,8..5,8, y −7..13,5, Decke 5 m. Becken x −4..4, y 0..12, Tiefe 1,7, Wasser bei z −.12. Startblock (0,−.45), Oberkante z .62. Fensterband links (x −5,8), draußen Schnee. Getränkeautomat rechts an der Wand (5.35,−1.8), Vorderseite nach links, Klappe offen, Spindreihe daneben.
Zustände: **v** voll · **l** leer, nasse Kacheln, eine vergessene Schwimmnudel am Grund (Dampf steht **nicht** im Set: dünne Schwaden über der Beckenkante zeichnen, damit sie ziehen) · **w** wie l, zwei Handbreit Wasser, gelber Gartenschlauch über den **rechten** Rand (4.62,5.05), Strahl steht im Set · **g** zugefroren, Eis mit Kratzspuren, Reif am Rand.
Anker: block (0,−.45,.62) · brandt (−1.9,−.7) · klasse (−2.6..2.6,−6.2) · rand (.1,−.25) · grund (−.6,3..9,−1.7) · drueben (0,12.6) · automat (4.55,−1.8) · papa (4.35,−1.55) · du_papa (3.1,−2.2) · eismitte (.4,6.2) · jule_eis (2.0,5.1) · finger (−.75,−.22,0) am Beckenrand in g2 · schlauch (4.62,5.05). Papas Werkzeugkoffer ist Requisite (zeichnen, vor Papa bei (3.9,−2.2)). Drei Startblöcke, DUs Block ist die 2

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| v1, g1 | Totale vom Wasser: Block vorn, Klasse winzig dahinter. g1: Eisfläche mit Läufern | (1.3,5.6,1.3) →→ (.7,4.6,1.35) → (−.1,−1.6,1.15), 29 |
| v2, g2 | Seitlich: Block im Profil. g2: tief auf Finger am Rand | v2 (−4.6,−2.7,1.55) →→ (−4.0,−2.8,1.5) → (.1,−.5,1.35), 30 · g2 (−2.1,−1.2,.6) → (−.75,.15,0), 34 (Finger links neben dem Block) |
| v3 | DU nah auf dem Block, Halbprofil | (−1.5,1.2,1.75) → (0,−.45,1.85), 35 |
| v4, l4 | Brandt nah, von DU aus schräg unten | (−.35,−2.2,1.45) → (−1.9,−.7,1.55), 34 |
| v6, l6, g6 | Über Schulter von hinten längs übers Becken | (1.0,−2.9,2.4) →→ (.8,−2.6,2.5) → (0,5.5,−.3), 27 |
| l5 | Klasse halbnah (Locken) | (−3.4,−2.2,1.4) →→ (−3.0,−2.1,1.4) → (.2,−6.2,1.1), 28 |
| l7 | Beckengrund, ganz tief, lang | (−3.1,1.6,−1.35) → (.9,8.5,−.9), 26 |
| l8 | Automat, Papa und DU im Profil | (2.9,−4.6,1.5) →→ (3.3,−4.5,1.45) → (3.9,−1.8,1.15), 30 |
| l9 | Hände nah, steht | (3.2,−2.9,1.35) → (4.2,−1.7,1.15), 38 |
| w1 | Schlauch im leeren Becken, steht | (−2.4,−1.3,1.7) → (1.2,3.6,−.6), 28 |
| g3 | Brandt im Eis, Kamera auf Eishöhe | (−2.3,3.2,.95) →→ (−2.0,3.0,.95) → (1.0,6.0,.65), 30 |
| g4 | Gegen auf Jule, über Brandts Schulter | (−.7,7.9,1.05) → (1.6,5.5,.95), 31 |

### 3.2 `e5_kueche` (baut `kueche` a um) – Teile A (03, 05), B (08), C (15, 17, 19), D (23 Rückblende, 24)

Unverändert: Raum, Tisch (1.98,.62) Radius .54, Fenster Mitte x .1, Breite 1.36, z 1.14–2.24, Wand y 2.5. Neu: Fensterbrett **leer**, Vorhänge ganz offen, durchsichtiges Glas; draußen echte Einfahrt (Boden, Hecke, Papas rostroter Lieferwagen bei (1.6,7.2), Weg zum Fenster); Außenwand um das Fenster bei y 2.75; Gegenwand bei y −3.4 für die Blicke zurück. Dritter Stuhl rechts am Tisch für Mama, Obst und Streusel weg. Lampe über dem Tisch. Die Tür rechts ist zu. Freie Zettelfläche an der oberen Kühlschranktür: Ebene y 1.775, x −3.4..−2.9, z 1.3..1.8 (Anker zettel (−3.12,1.775,1.55)).
Zustände: **t** Herbstmorgen ohne Schnee · **a** Abend, Lampe an, Schnee draußen · **s** Schneemorgen · **n** Stromausfall, nur Schneelicht vom Fenster, Kühlschrank-Lämpchen aus · **r** Rückblende vor 13 Jahren: Nacht, Schnee, kleine Lampe, **Gitterbett** bei (.35,1.55) quer vor dem Fenster, alter runder Kühlschrank mit offener Klappe rechts neben dem Fenster (1.03,2.08), Drehknopf auf 8, davor Anker kuehlschrank (1.15,1.2), in r1 und r6 im Bild; rotes Telefon auf dem Tisch.
Anker: du_fenster (.45,1.75) · papa_aussen (.35,3.05) · auto (.9,6.2) · tisch_du (1.2,.35) sitzt · tisch_papa (2.05,1.35) sitzt · tisch_mama (2.75,.7) sitzt · kuehlschrank (−2.15,1.1) · mitte (.1,.2) · nebelhand (.34,2.47,1.56) auf der Scheibe · babystirn (.4225,2.14,1.572) für r5 · bett_kopf (.73,1.55,.6) für r1 und r6

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| x1 | Totale von links vorn, ganze Küche | (−2.2,−2.7,1.6) →→ (−1.7,−2.9,1.6) → (1.0,1.3,1.05), 27 |
| x2 | Tisch halbtotal, alle drei | (1.5,−2.5,1.45) →→ (1.9,−2.6,1.45) → (1.95,.75,.95), 28 |
| x3 | Über DUs Schulter (rechter Rand) auf Papa links, Mama Mitte | (.2,.8,1.45) → (2.2,.98,1.1), 32 |
| x4 | Gegenrichtung auf DU | (3.05,1.75,1.42) → (1.2,.3,1.08), 32 |
| x5 | **Scheibe nah**, steht. Nebelhand füllt ein Drittel der Bildhöhe | (.62,1.35,1.6) → (.34,2.5,1.56), 38 |
| x6 | Fenster schräg halbnah: DU innen im Halbprofil, Papa draußen | (−1.05,.35,1.55) →→ (−.85,.2,1.55) → (.45,2.7,1.32), 30 |
| x7 | Von draußen über Papas Rücken auf DU hinter Glas | (.95,4.9,1.7) → (.35,2.4,1.38), 32 |
| x8 | Durchs Fenster auf die Einfahrt, Papa am Auto | (.28,1.75,1.65) → (1.1,6.6,1.15), 31 |
| x9 | Kühlschrank mit Zettelfläche, steht | (−.7,−.9,1.45) → (−2.6,1.3,1.2), 31 |

Zu bauen (x durch Zustand ersetzen): **t5 t6 t7 t8 · a1 a2 a3 a4 a6 a9 · s2 s3 s5 s6 s7 s8 · n1 n6 n9 · r1 r5 r6**. `r5` hat exakt die Kamera von `t5`; das Gitterbett steht so, dass die Babystirn dort liegt, wo sonst die Nebelhand ist (dafür steht in `r5` ein eigenes, angehobenes Bett am Fenster, Kissen unter Anker babystirn; `r1` und `r6` mit normaler Höhe). Zusätzlich **s6o** = `s6` ohne Lieferwagen, für das Wegfahren in 15.

### 3.3 `e5_garten` (baut `garten` c um) – Teile A (02), D (24)

Ansicht c: Schuppen, Baum nach (2.25,1.75) gerückt, Hecke. Neu: Wäscheleine von Pfosten (−1.0,1.35) zum Baum, z 1.85, mit Klammern, ohne Laken (das Laken ist Figur-Requisite). Holzkohlegrill (−2.1,.1), Gartentisch rechts (2.7,−.28), Mamas Liege (2.5,.52), Liegefläche z .36, Gegenrichtung mit Hauswand und Terrassentür bei y −5,5. Der Gartenschlauch liegt ordentlich.
Anker: grill (−1.6,.0) · becker (−.35,−.15) · falt_papa / falt_du auf y −.7, Mitte x .4 · leine (.4,1.1) · mama (2.4,.5) · liege (2.5,.52,.36) · rost (−2.1,.1,.88) · tisch (2.7,−.28,.745) · leine_l (−1.0,1.35,1.85) · leine_r (1.8,1.62,1.88) · huhn (1.35,.3)

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| g1 | Totale, Rauchsäule, Leine | (2.9,−4.9,1.7) →→ (2.2,−5.1,1.65) → (−.3,.5,1.15), 28 |
| g2 | Grill, Papa und Becker im Halbprofil | (.6,−2.7,1.45) →→ (.3,−2.8,1.45) → (−1.2,.0,1.15), 31 |
| g3 | **Faltprofil**: Achse quer, vier Schritte passen ins Bild | (.4,−4.6,1.35) → (.4,−.7,1.05), 30, steht |
| g4 | Zwischen den beiden, über DU auf Papa | (2.0,−1.75,1.5) → (−.35,−.6,1.2), 32 |
| g5 | Gegenrichtung zur Hauswand, über Papa auf DU | (−1.35,.75,1.5) → (1.0,−1.0,1.15), 31 |
| g6 | Paar nah, 35° von vorn | (−1.0,−3.0,1.4) → (.4,−.7,1.15), 36 |

### 3.4 `e5_schneehaus` (baut `hauswinter` a um) – Teile A (03 Standbild, 04), B (13 Anfang), C (16, 19)

Zustände: **t** Haus von DU am hellen Schneetag, ohne Lichterketten, ohne Leiter, Fenster nicht erleuchtet · **j** Jules Haus: Wand `#9fd2c0`, Dach mit zwei Gauben, Tür gelb, **zusammen elf Fenster** (5 oben, 4 unten, 2 Gauben), Futternapf und Hamster-Plakat am Zaun, grauer stiller Morgen · **n** Haus von DU bei Stromausfall im Sturm: alles schwarzblau, Fenster dunkel, Laterne aus; vom Eingang nach vorn rechts ein nasser schwarzer Weg (.7 m breit, Asphalt, Ränder angetaut). Er liegt **nur in n2** und reicht von der Stufe bis hinter die Kamera; **n2o** ist dasselbe Bild mit unberührtem Schnee. n2 über n2o hinter den Schritten von DU aufziehen. n1 ist ohne Weg.
Anker: tuer (1.35,−3.5,.15) · stufe (1.35,−3.75,.15) sitzt · du_t (1.6,−5.0) · jule_t (−2.4,−5.0) · du_j (−.4,−5.0) · hinten_weg (3.8,−8.5) · weg_anfang (1.42,−4.15) · in j f1..f11 = Fenstermitten (f1–f5 oben, f6–f9 unten, f10 f11 Gauben, je von links)

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| t1 | Schneeballachse quer, beide im Profil | (−.9,−9.6,1.5) →→ (−.4,−9.6,1.5) → (−.4,−4.9,1.05), 29 |
| t2, j4 | über Jule auf DU | t2 (−3.9,−5.9,1.5) → (.6,−4.95,1.1), 32 · j4 (2.9,−3.6,1.5) → (−.3,−4.65,1.1), 32 |
| t3, j3 | über DU auf Jule | t3 (3.1,−5.9,1.5) → (−1.4,−4.95,1.1), 32 · j3 (−1.3,−6.3,1.45) → (1.35,−3.7,.95), 32 |
| j1 | Fassade frontal, alle elf Fenster, steht | (−.2,−14.5,2.2) → (−.2,−2.7,2.7), 30 |
| j2 | Jule auf der Stufe, tief | (2.9,−6.6,.95) →→ (2.6,−6.7,.95) → (1.2,−3.8,.75), 32 |
| n1 | Schwarze Stadt von schräg oben, Haus und Dächer | (6.5,−14.0,6.5) →→ (6.0,−13.5,6.3) → (−1.0,0,1.6), 27 |
| n2, n2o | DU rennt aus der Tür auf uns zu und vorbei, Weg bleibt | (3.6,−8.8,1.2) → (1.2,−3.6,1.0), 28, steht |

### 3.5 `e5_klasse` (baut `klasse` a um) – Teile B (07), C (20, 21), D (22, 23, 24)

Unverändert: Raum x ±3,8, y −3,5..3,5; Tafel Mitte (−.45, 3.5), z 1.07–2.33, Breite 3,16; Lehrertisch (1.95,2.35).
Weg: Rechnungen, Geometrie und ABC an der Tafel. Neu in allen Zuständen: **umgebauter Kühlschrank** weiß/hellblau (−3.35,−1.05), Tür nach rechts, mit Kabeln, Thermostat und Klebeband, innen ein Fach mit neun nummerierten Nestern in drei Stufen (vorn 7 8 9, z .945; Nest der Neun = Anker `ei9` (−3.055,−.87,.945), Ei .10 hoch, etwas kleiner); **Flurtür** rechts (3.8,−.6), öffnet nach innen; niedrige Bücherbank (z .45, tief .45) unter dem vorderen Fenster (−3.45,.1); Gegenwand y −3,5 mit Garderobe; Boden vor der Tafel und die Achse y .9 frei von Tischen. Über der Tafel ein Kalenderstreifen 1–21 (in n und m sind 20 Tage durchgestrichen). Zeichenflächen für `H.wandbild`: Tafel y 3.385; Eis x −3.765, y 1.36–2.64, z 1.33–2.67.
Zustände:
- **t** heller Schneetag, Kühlschranktür zu/auf als Zeichnung lösbar (Bauart: Tür offen gebaut, Eier drin, Schilder Schneeflocke 28 und Spiegelei 42 innen an der Tür).
- **n** Sturmnacht: Fenster vorn (Mitte (−3.8,.1)) **eingeschlagen**, dicker Ast steckt schräg darin und reicht bis zum Kühlschrank; Kühlschrank **ohne Tür**, sie ist in **zwei Teilen**: der obere lehnt mit den Schildern hinter dem Kühlschrank an der Wand (−3.2,−2.3), der untere liegt am Boden (−1.6,−1.6), damit der Platz vor dem Fach frei bleibt; Scherben; Nester leer mit Schalen, **Ei neun ist Requisite** auf `ei9`; zweites Fenster (Mitte (−3.8,2.0)) **dick vereist**, milchig hellblau; Schneewehe auf Bank und erster Tischreihe; auf dem Lehrertisch eine Schneeschicht mit freier Fläche für das Laken. Kein Topf, keine Tasse, kein Eimer (auch den Papierkorb weg).
- **m** derselbe Raum am Morgen, Schnee liegt still, Sonne steht **im kaputten Fenster** (Strahl nach (.5,2.5)), Tafel hell.

Anker: kuehlschrank (−2.35,−.45) · fensterplatz (−3.4,.1,.45) auf der Bank · papa_rein (−2.7,.3) · flurtuer (3.1,−.6) · tisch_liege (1.95,2.35,.78), Kopf links · eisfenster (−3.0,2.0) · tafel_schreibt (.35,2.85) · **Achse** papa/du auf y .9, Mitte x −.5 (Papa links zum Fenster, sein Rücken hält beim letzten Schritt den Wind ab) · **Sitzplatz** papa (−.85,3.15), du (−.35,3.15) am Boden, Rücken an der Wand unter der Tafel

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| t1, n1, m1 | Totale von hinten rechts, Tafel und Kühlschrank | (2.9,−3.0,1.75) →→ (2.4,−3.1,1.75) → (−1.0,1.3,1.05), 26 |
| t2, n2 | Kühlschrank halbnah, daneben Platz für zwei | (−.5,−2.6,1.4) →→ (−.7,−2.7,1.4) → (−3.0,−.8,1.15), 29 |
| t3, n3 | **Fach mit Nummer neun nah**, steht | (−2.35,−1.25,1.25) → (−3.3,−1.05,1.05), 36 |
| t4, n4, m4 | Tafel halbnah schräg von rechts | (1.5,.3,1.5) →→ (1.2,.2,1.5) → (−.45,3.4,1.6), 29 |
| t5 | Gegenrichtung von der Tafel auf die Klasse | (−.9,3.0,1.6) → (.7,−1.4,1.0), 28 |
| n5 | Flurtür, DU zieht | (1.2,−2.4,1.4) → (3.5,−.5,1.1), 30 |
| n6 | Lehrertisch, DU liegt oder Laken im Schnee | (.45,.95,1.4) →→ (.55,.8,1.35) → (1.95,2.4,.92), 31 |
| n7 | **Eisfenster nah**, steht. Hand wie in `t5` der Küche | (−2.65,1.75,1.75) → (−3.8,2.05,1.8), 38 |
| n8, m8 | Kaputtes Fenster halbnah schräg | (−.8,−.9,1.4) →→ (−1.0,−1.1,1.4) → (−3.6,.2,1.5), 29 |
| n9 | **Faltprofil** quer, vier Schritte passen ins Bild | (−.5,−3.0,1.35) → (−.5,.9,1.05), 28, steht |
| n10 | Paar nah, 35° von vorn | (1.05,−1.35,1.45) → (−.5,.9,1.15), 36 |
| n11 | über DU auf Papa | (1.35,−.15,1.5) → (−1.3,.95,1.25), 32 |
| n12 | über Papa auf DU | (−2.4,−.15,1.65) → (.4,.95,1.15), 32 |
| n13, m13 | Sitzende halbtotal, tief, von rechts | (1.15,.9,.8) →→ (.85,.8,.8) → (−.6,3.2,.62), 31 |
| n14, m14 | Sitzende nah zu zweit, von links | (−1.75,1.55,.85) → (−.55,3.15,.72), 36 |
| n15 | Papa nah | (.35,2.05,.82) → (−.85,3.2,.82), 37 |
| n16 | DU nah | (−1.5,2.05,.78) → (−.35,3.2,.68), 38 |
| n17, m17 | Weit durch den Raum, die beiden klein unter der Tafel, Schnee davor | (2.7,−2.2,.85) →→ (2.2,−2.5,.85) → (−1.5,2.4,.95), 26 |
| n18, m18 | Blick der beiden zum kaputten Fenster | (1.1,3.1,1.0) → (−3.5,1.5,1.2), 28 |

### 3.6 `e5_markt` (baut `markt` a um) – Teile B (13), C (14)

DU-Mitte **(0,−6.0)** auf einer umgedrehten Obstkiste (z .4). Kreidestrich: weißer Kreis Radius 10 m, im Bild nur vorn und seitlich sichtbar. Innerhalb: trockenes, leeres Pflaster (die leere Fläche ist der Witz). Dahinter 10,5–12,5 m: Liegestühle, Sonnenschirme, Eiswagen bei (7.15,2.45), ganz hinter dem Strich. Dahinter Schneemauer 1,2 m hoch, dann verschneite Dächer. **Weg müssen:** Bühne „Stadtfest“, Karussell, Zuckerwatte- und Obststand, Wimpelketten, Bäume grün. An die Stelle der Bühne kommt hinten links ein Haus mit rot-weißer Markise und Schild „Bäckerei“ (wie `baeckerei` b). Straße und Uhrturm in der Mitte bleiben, verschneit. Wo die Ringe nicht auf den Platz passen: Häuser einen Meter nach hinten, Radius nicht unter 8.
Zustände: **a** Mittag, Licht kommt von der Mitte (warm, weich) · **b** derselbe Platz am Abend, Himmel violett, Mitte glüht · **c** Sonntag: Kreis nur noch Rest, alles normal verschneit, bedeckter Himmel, Schlange-Gasse von der Mitte bis zur Bäckerei hinten links.
Anker: du (0,−6,.4) · strich_papa (−4.88,−15.02), gleich hinter dem Strich · glas_halt (−1.8,−8.6), 3 m vor DU · liegen (Bogen, Radius 11) · jule (9.6,−1.6) · becker (−1.6,−8.4 mit langer Grillgabel) · eiswagen (Verkäufer 7.75,3.15) · eis_kunde (6.45,1.35) · schlange1 (0,−4.7), schlange2 (−1.6,−2.0), schlange3 (−3.6,1.8), schlange4 (−5.4,5.6), baeckerei (−6.15,9.6,.17)

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| a1, b1 | Totale von oben: leerer Kreis, DU winzig, voller Rand | (4.5,−18.5,6.2) →→ (3.6,−18.8,6.0) → (0,−3.0,.4), 26 |
| a2, b2 | DU halbnah, Rand unscharf dahinter | (1.9,−9.0,1.3) →→ (1.6,−9.1,1.3) → (0,−6.0,1.05), 33 |
| a3 | Am Rand entlang: Liegestühle, Eiswagen | (1.8,.2,1.35) →→ (3.0,.8,1.35) → (7.6,3.0,1.0), 28 |
| a4, b4 | Über DUs Schulter zum Strich, Papa klein | (.75,−4.4,1.75) → (−2.6,−12.6,.9), 30 |
| a5 | Papa mit dem Glas, Gang vom Strich, seitlich | (2.6,−14.5,1.4) →→ (2.9,−13.9,1.4) → (−4.4,−11.4,1.0), 28 |
| a6 | Jule zwischen Badegästen, nah | (8.0,−3.7,1.2) → (9.7,−1.5,.95), 34 |
| c1 | Schlange in die Tiefe bis zur Bäckerei. Von schräg oben, damit man alle sieht: etwa 15 Leute mit 1,0 m Abstand entlang schlange1 bis baeckerei, von hinten nach vorn anlegen, `zu:` zum Vordermann | (4.2,−7.9,2.3) →→ (3.7,−8.3,2.3) → (−3.2,−.6,.75), 27 |
| c2 | Umarmung nah, Schlange dahinter | (−1.9,−8.2,1.45) → (.05,−5.9,1.2), 34 |

### 3.7 `e5_schulhof` (neu, Fassade wie die Schule auf dem `sportplatz`) – Teile C (18), D (24)

Gelbe Schule, rotes Dach, Uhr, Schild „SCHULE"; Front y 0, Tür Mitte (0,0), drei Stufen; Klassenfenster rechts daneben. Hof y −13..0, leicht abfallend nach links vorn. Drei Holzbuden links (−6,−3), (−4,−3.05), (−6.4,−6.4), Lichterketten, zwei Laternen, Punschtisch (1.5,−4.8) quer, 1,8 m breit, Topf darauf als eigene Requisite (nicht einbauen). In **f** ist das Laken mit der braunen Hand als Tischdecke eingebaut, in **s** ist der Tisch blank (Laken ist dann Requisite bei DU).
Zustände: **f** Fest, blaue Stunde, Schnee am Boden · **s** Sturm, Ketten reißen, halbe Buden dunkel, Schnee waagrecht · **m** Morgen, Buden umgeweht, Schnee **bis zur halben Tür**, freigeschaufelter Graben 1 m breit von der Tür nach vorn bis zu einem freien Platz um Jule; rechter Türflügel steht einen Spalt offen.
Anker: du (1.0,−4.0) hinter dem Tisch · mama (2.1,−3.95) · brandt (−1.5,−5.2) · punsch (1.5,−4.8,.85) · papa_bude (−3.35,−5.0) vor „Glühwein“ · topf_start (3.4,−4.6), topf_ende (−5.4,−8.8) · tuer (0,−.55,.45) · jule_m (.15,−4.6) · du_m (0,−1.75) · umarmung_m (.1,−3.1) für m2

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| f1, s1 | Totale schräg, Schule hinten | (5.2,−12.4,2.1) →→ (4.6,−12.6,2.0) → (−.8,−2.8,1.5), 27 |
| f2 | Punschtisch halbnah, Laken mit Hand vorn | (−.2,−7.6,1.4) →→ (.1,−7.7,1.4) → (1.4,−4.5,1.05), 31 |
| f3 | Brandt nah, Köpfe im Kragen | (.1,−7.4,1.35) → (−1.45,−5.2,1.3), 34 |
| f4 | Über DU vom Tisch in den Hof | (2.5,−2.3,1.75) → (−1.6,−6.8,.9), 29 |
| s2 | Rollbahn diagonal, tief, steht | (−5.0,−10.8,.7) → (1.2,−4.2,.9), 28 |
| m1 | Tür von außen, Graben, Schaufeln | (2.6,−6.9,1.5) →→ (2.2,−7.0,1.5) → (0,−1.0,1.05), 29 |
| m2 | Umarmung nah vor der Tür | (−1.75,−4.7,1.4) → (.1,−3.0,1.2), 34 |

### 3.8 `e5_wohnzimmer` (baut `wohnzimmer` a samt Umbau aus seiner Fahrten-Datei um) – Teile B (09), C (14, 17)

Raum x ±3,5, y −4,4..2,5. Weg: Bauklötze, Spielzeug (DU ist 13), grüne Landschaft im Fenster. Neu: Fenster (2.0,2.5) **echt offen nach innen**, z .95–2.3, davor draußen Schnee und Platz für Frau Becker; Bügelbrett (.9,1.35) mit Wäschekorb; Zimmertür mit großer Klinke **links** (−3.5,−.4), offen, das Blatt steht hinter der Öffnung quer in den Raum (so ist die Klinke in t1, t4, a4, a5 zu sehen); Wäscheständer (−2.7,−1.75), leer (Laken ist Requisite); Achse y −.9 frei, Couchtisch nach hinten rechts.
Zustände: **t** heller Schneesamstag · **a** Abend, Stehlampe, Fenster zu und dunkel.
Anker: du_buegeln (.35,.75) · mama (1.35,.85) · becker (2.0,2.98) · papa_tuer (−2.95,−.42) · klinke (−2.72,−.04,1.08) · staender (−2.7,−1.75,.97) · Achse y −.9, Mitte x −.4 (Papa links, DU rechts)

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| t1, a1 | Totale von rechts vorn | (2.7,−3.7,1.65) →→ (2.2,−3.9,1.65) → (−.9,.6,1.0), 26 |
| t2 | Bügelecke halbnah | (−1.0,−1.5,1.4) →→ (−.7,−1.6,1.4) → (.9,1.0,1.1), 30 |
| t3 | Fenster mit Becker | (.4,.1,1.5) → (2.0,2.6,1.45), 32 |
| t4, a4 | Tür mit Papa, Klinke | (−.6,−2.3,1.4) → (−3.1,−.4,1.15), 31 |
| t5, a5 | **Faltprofil** quer | (−.4,−4.2,1.35) → (−.4,−.9,1.05), 26, steht |
| t6, a6 | nah auf Laken / Paar, 35° von vorn | (1.1,−3.15,1.4) → (−.4,−.9,1.15), 36 |
| a7 | über Papa auf DU | (−2.25,−1.9,1.65) → (.6,−.85,1.15), 32 |
| a8 | über DU auf Papa | (1.35,−1.95,1.45) → (−1.5,−.85,1.25), 32 |

### 3.9 `e5_bushalt` (baut `bushalt` b um) – Teil B (11)

Schnee auf Dach, Bank, Gehweg und Hecke, Bäume kahl oder verschneit, tiefe Morgensonne, Eiszapfen. Fahrbahn y ≈ −2 geräumt, nass. Gegenüber Häuserzeile bei y −9 für `b3`. Schilder „Linie 7" und Fahrplan bleiben.
Anker: du (.4,.35) · jule (−.05,.25) · frau (.8,.7) · mann (1.35,.45) · hund (1.3,−.05) · bus (.4,−2.0), Tür bei x −.9

| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| b1 | Totale schräg wie `sh1` | (−2.6,−4.6,1.5) →→ (−1.7,−4.8,1.45) → (.9,.5,1.05), 27 |
| b2 | Traube halbnah | (−1.6,−2.3,1.35) →→ (−1.3,−2.4,1.35) → (.5,.4,1.1), 32 |
| b3 | Von hinten über die Traube auf den Bus | (−1.55,2.3,1.85) → (.35,−2.0,1.2), 26, steht (DU und Jule links neben dem Pfosten frei) |
| b4 | Tief: Hundehöhe | (.0,−1.7,.5) → (1.1,.2,.6), 32 |

### 3.10 Vorhandene Kulissen, die reichen

| Ort | Fahrten (echte Namen) | Kapitel | Hinweis |
|---|---|---|---|
| `flur` a | `n1` (von links, Garderobe und Türrahmen), `cs1` (Garderobe nah, Kommode rechts) | 02 (Fotowand), 04 | Entwürfe gesehen, gut. **`n2` und `cs2` nicht nehmen**: dort steht im Fenster ein grüner Sommer. Anker mitte (.1,.3), links (−1.55,.3), rechts (1.7,.3) |
| `kinderzimmer` b (Abend) | `cs4` (über DUs Rücken zur offenen Tür), `cs5` (aus dem Flur zurück), `cs6` (Tür nah), `e2b3` (DU nah), `e2b4` (Bett bei Nacht) | 06, 12 | Alle gesehen, gut; nur `e2b3` noch nicht. Der Nachttisch steht nur in den `e2b`-Bildern, deshalb das Thermometer nicht in `cs4` zeigen. Papa auf dem Stuhl bei tuer (.46,1.75), Mama im flur (.46,2.7) |
| `kinderzimmer` a (Tag) | `sz1` (Bett schräg), `sz2` (Bett nah) | 12 | gesehen, gut. `sz3` nicht (grüne Bäume im Fenster) |
| `kueche` a | `st2` (Esstisch) | 02 (Baby, erstes Wort), 14, 23 | gesehen, gut: Tisch rechts der Mitte, links Fenster mit grünem Hügel (Rückblende spielt im Frühling, passt). Hochstuhl vor den Tisch zeichnen |

Mehr Kulissen gibt es nicht. Wer etwas vermisst: erst prüfen, ob eine Requisite vor unscharfem Grund reicht (`k.schaerfe`).

---

## 4. Einstellungsplan je Kapitel

**So lesen:** Zahl vorn = Satznummer im Kapitel. `/` = Schnitt, dahinter das Wort, auf dem geschnitten wird. Fahrten ohne Setname gehören zur Hauptkulisse des Kapitels. „steht" = `k.weg(.5)`. **Halten** = Pause aus der Zeitleiste ganz ausspielen, `noblink: true`, keine neue Bewegung. Die Sekunden in Klammern sind Kapitelzeit.
Grundspiel: DU `deadpan`, Papa `neutral` mit halben Lidern, Brandt ernst wie bei Olympia, Mama freundlich und praktisch, Jule müde und klug, Becker wach. Niemand kommentiert die Regel mit dem Gesicht, alle nehmen sie als Umstand hin.

### TEIL A

#### 01 hook – `e5_hallenbad` v, dann l · Fahrten v1 v2 v3 v4 v6 l4 l5 l6 l7 l8 l9 · 0 bis 57 s · etwa 31 Einstellungen
Mood: `schleich` ab 0, `keine` bei „Zisch", `neugierig` ab Satz 12, `ruhig` (leise) ab Satz 15.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | v3 / `jeden` v3 näher, Handrücken nah | Erstes Bild sofort klar: DU auf dem Block, glüht orange, schaut geradeaus wie an der Bushaltestelle. Luft flimmert. Dann Thermometer in der Hand, Rädchen klickt einmal, springt zurück (es sitzt fest) | `tick`, `streng` .3 |
| 2 | v2 / `Deine` Handrücken nah | Zehen über der Blockkante, unter den Füßen steigt Dampf auf. Handrücken: **300** groß | `hiss` .2 |
| 3 | v3 steht | DU schaut kurz nach unten auf den Bauch. An der Hand klebt noch ein schwarzer Pizzarand. **Halten .5** | – |
| 4 | v1 / `sehr` v1 weiter / `Und` v4 | „Sehr weit": Klasse winzig an der Rückwand, einer mit Taucherbrille winkt zaghaft. Brandt hebt die Hand mit fünf Fingern, die andere drückt die Stoppuhr | `tick` |
| 5, 7 | v4 | Finger klappen ein. Er sieht nur auf die Uhr, nie auf DU | `whistle` .25 |
| 6, 8 | v3 / v2 | DU dreht nur den Kopf, zeigt ihm höflich den Handrücken. Bei 8 zeigt DU auf das Rädchen und zieht: sitzt fest | `streng` .3 |
| 9 | v4 / `Zwei` v1 | Brandt zufrieden, das Problem ist damit geklärt | – |
| 10 | v6 / `Zisch` weiß | DU geht in die Knie, springt ordentlich ab, ganz Sportabzeichen. Kurz vor dem Wasser weiße Wand über das ganze Bild | `hop`, `hiss` 1.0, `keine` |
| 11 | l6 / `auch` l7 / `Und` l5 | Dampf reißt auf: Becken **leer**. DU steht unten auf Kacheln, Arme noch in Tauchhaltung. Dann die Klasse: alle mit perfekten Locken, Brandts Schnauzer auch. Einer wickelt eine Locke um den Finger. **Halten .5** | `drip`, `boing` .2 |
| 12 | l7 / `Herr` l4 | DU geht unten, ganz ruhig, die Badelatschen quietschen; die Schwimmnudel im Weg, DU steigt drüber. Brandt schaut oben auf die Uhr | `squeak` je Schritt |
| 13 | l6 | Brandt am Rand klein oben, DU unten winzig, bleibt stehen. **Halten .6** | – |
| 14 | l8 / `In` l9 | Papa kniet mit Schraubenzieher am Automaten, Werkzeugkoffer. Handschuhe werden nah gezeigt, ohne Nachdruck | `metal` .3 |
| 15 | l9 / `Papa` l8 | Der Schlüssel glüht wie eine Lampe, rutscht, dreht sich zweimal. Papa fängt mit einer Hand, ohne hinzusehen | `metal`, `punch` .3 |
| 16 | l9 steht / `Aber` l9 / `Ein` l9 | Faust qualmt. Hand auf: Schlüssel **grau**, ein bisschen Reif am Rand (nur wer hinschaut, sieht es). Loch, Finger guckt raus und bewegt sich einmal. DU schaut auf den Schlüssel, nicht auf den Finger | `hiss` .4, `plopp` .3 |
| 17 | l8 | Papa betrachtet den Finger, sachlich. **Halten .6** | `wind` .15 |
| 18 | l8 weiter | Ein Schritt zurück, Blick noch bei DU. DU schaut auf die eigenen Hände (300): falsche Fährte, DU glaubt, zu heiß zu sein. **Halten .5** | Schritt `thud` .15 |

#### 02 juli – `e5_garten` g1 g2 g3 g4 g5 g6, `flur` n1, `kueche` st2 · 47 s · etwa 26
Mood: `froehlich` ab 0, `ruhig` ab Satz 7, `gemuetlich` ab 8.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | flur n1 / `Er` n1 näher | Papa zieht Handschuhe an und hängt das Paar davor **ans Ende einer Leine mit sehr vielen Paaren** quer durch den Flur. Alle gleich grau | `flap` .3 |
| 2 | g1 / `Die` Würstchen nah vor g2 / `Papa` g2 | Rauch steigt **kerzengerade**. Alle fächeln, Mama liegt flach im Liegestuhl. Würstchen haben Schweißtropfen. Papa: trockenes Gesicht, Hemd zugeknöpft | `hiss` .2, `chirp` |
| 3, 4 | g2 / g2 enger | Becker beugt sich vor. Papa wendet eine Wurst, ohne aufzusehen | – |
| 5 | g2 / `Lange` g1 | Finger hoch. Totale: Rauch wie mit dem Lineal gezogen, kein Blatt bewegt sich, der Finger steht. Papa schaut in die andere Richtung. **Halten .7** | `chirp` leise |
| 6 | g5 / `Papa` g2 / `Auf` flur n1 mit Fotowand | Zaungespräch: zwei Eltern umarmen Kinder im Hintergrund. Papa Daumen hoch, DU nickt. Dann **dreizehn Rahmen**, langsam vorbei: Strand, Einschulung, Zelt … Papa jedes Mal eine Armlänge daneben, auf einem nur sein Ellbogen im Bild | `shutter` je 4 Rahmen |
| 7 | kueche st2 / `Mama` st2 näher | Rückblende, leicht warm getönt: Baby im Hochstuhl, Mama beugt sich vor, Arme auf, strahlend. Baby sieht **an ihr vorbei zum linken Bildrand**, dort verschwindet gerade ein dicker Jackenärmel. Mamas Lächeln bleibt stehen, eine Spur zu lang. **Halten .5** | `aww` .2 |
| 8, 9 | g4 / `Er` g3 / g4 | Papa klammert das Laken ab, prüft die Kante. „Fasst du mal mit an?"-Pose (2.5) | `flap` |
| 10 | g3 steht, bis „Zwei" / `Vor` g6 | Vier Schritte mit Lakenstufen. Vor dem letzten stoppt Papa, DU ist schon halb unterwegs und stoppt auch. Beide halten die Ecken hoch, sehen sich an. Ein Vogel auf der Leine | `thud` .12 je Schritt |
| 11 | g6 / `Grillzange` nah | Von der Hüfte: Zange klickt zweimal, nimmt die Ecken einzeln, sehr vorsichtig | `click` `click` |
| 12 | g3 steht | Papa hält ein Paket wie ein zerknülltes Zelt, klopft einmal drauf, nickt. Danach stumm: Becker am Rand hebt **wieder den Finger**. **Halten bis Ende** | – |

#### 03 fenster – `e5_kueche` t5 t6 t7 t8, `e5_schneehaus` j1 · 30 s · etwa 15
Mood: `ruhig` ab 0. Das zärtlichste Kapitel vorn: nichts darüberlegen.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | t6 | DU mit Müslischale am Fenster, Papa geht draußen mit Werkzeugkoffer vorbei | `door` .3 |
| 2 | t7 (Rücken von Papa, Handschuh ab, Hand vom Körper verdeckt) / `Hand` **t5 steht** / `Aber` t5 / `Fünf` t5 | Innenfläche an Scheibe, Ärmel bis zu den Fingern. „weg": Hand geht, Beschlag bleibt. In t5 kommt hinter dem Beschlag Papa unscharf ins Weite | `plopp` .1, sonst still |
| 3 | t5 / `Hand` t8 / `Punkt` t6 | DUs Finger, Punkt in die Mitte. Durch das Fenster: Papa am Auto dreht sich **erst jetzt** um, sieht den Punkt, steigt ein | `plopp` .35, `engine` .2 |
| 4 | t6 mit Jule statt Papa / `Elf` **schneehaus j1**, höchstens 3 s / `Nichts` j1 weiter | Jule drückt innen im Haus an die Scheibe. Standbild: an elf Fenstern elf Handflächen von DU und Jule (abwechselnd), nirgends Beschlag. An einem der Hamster, Pfote an der Scheibe | `click` je Fenster, schnell |
| 5 | t6 | Jule neben DU, Schal bis zur Nase, klopft fachmännisch an die Scheibe. **Halten .5** | `knock` .2 |

#### 04 kiste – `flur` n1 cs1, `e5_schneehaus` t1 t2 t3 · 44 s · etwa 23
Mood: `neugierig` ab 0, `froehlich` ab 5, `pause` ab 9.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | n1 / `Papa` cs1 | DU sieht durch die Tür Schneeflocken fallen (Zeichnung am Bildrand), zieht große Kiste unter der Garderobe vor, Deckel auf: **alles grau, alles gleich** | `creak` |
| 2 | cs1 (über den Kistenrand) / `Darin` nah / `Von` Thermometer nah | DU wirft Handschuhpaare über die Schulter, bis die Kiste leer ist. Brauner Fäustling `#7b4a2a`, Schnur, etwas klappert darin. Skala: klein „41 Arzt rufen". Finger folgt der Skala bis 1000 | `flap`, `tick` |
| 3 | Thermometer nah | Zeigefinger bleibt bei 1000, dann Blick zu uns. **Halten .5** | – |
| 4 | nah / `Du` nah | Im Fenster steht **8** in Blau. Eine Sekunde ruhig zeigen, ohne Betonung. DU dreht, es rattert, bleibt bei **200** hart stehen. Orange kriecht den Arm hoch, DU merkt nichts | `tick` schnell, `click` |
| 5 | t1 / `Du` t3 / `Sie` t1 | Schneeball fliegt, DU fängt: Dampfball, leere Hand. Zweiter: gleich | `whoosh`, `hiss` ×2 |
| 6, 7 | t1 (Zeitraffer: Wurf-Rhythmus, sechs Treffer in 1,5 s) / `guckt` t2 | Jule stapft um DU herum, sieht hinter den Rücken, dann **in DUs Kapuze**. Rings um DU liegt grünes Gras in einem Kreis | `hiss` ×6 leise |
| 8 | t2 / `Auf` Handrücken nah | Beide sehen auf die Hand: **200** | – |
| 9 | t3 / `Ohne` flur n1 | DU will Jule die Hand in den Nacken legen, Jule weicht ohne hinzusehen aus. Dann: **Jule** legt Mama am Flurtelefon ihre eiskalte Hand in den Nacken. Mama streckt sich wie ein Lineal | `gasp`, `shiver` .4 |
| 10 | flur n1 steht | Mama bläst sich starr eine Strähne aus der Stirn. Daneben leere Sprechblase „Kommentare" mit blinkendem Strich (1,2 s) | `pop` .3 |

#### 05 regel – `e5_kueche` a1 a2 a3 a4 a6 · 55 s · etwa 28
Mood: `gemuetlich` ab 0, `spannung` (leise) ab 7, `neugierig` ab 11. Hier müssen alle Sätze der Regel klar im Bild sein.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | a2 / `Papa` a3 | DU hält eine Scheibe Brot, sie wird streifenweise braun. DU wendet sie wie ein Koch. Papa legt die Gabel **sehr leise** hin | `hiss` .2, `metal` .2 |
| 2 | a3 | Papa sieht auf das Thermometer neben DUs Teller, nicht auf das Brot | – |
| 3, 4 | a3 / Thermometer nah | Handschuhhand dreht es um. Papa mit erhobenem Finger: sein Lieblingssatz | `click` |
| 5 | Rückseite nah / `Deine` a4 / `bis` nah | Ritzbilder Hand, Rädchen, Mond: Finger wandert mit | – |
| 6 | Rückseite nah | Mond durchgestrichen, Schloss. **Halten .3** | `click` .3 |
| 7, 8 | a4 / a2 | DU fragt nebenbei, kaut. Mama hört auf zu kauen, Blick zu Papa. Papa sieht aufs Brot. **Halten .5**, alle drei im Bild | Musik weg |
| 9 | a4 | Rauch vor DUs Gesicht, Brot schwarz. DU pustet | `hiss` .4 |
| 10 | a3 / `Jede` a3 näher | Papa schiebt das Thermometer zurück, lässt den Finger noch darauf. „Bevor es hell wird": er sieht zum Fenster | – |
| 11 | nah Rädchen / `Und` a2 / `Nur` a4 | DU zerrt am Rädchen, keine Bewegung. DU nimmt die Gabel: glüht. Trinkt: Saft blubbert. Zupft am Ärmel: heil | `streng`, `bubbles` |
| 12 | a6 / `Sogar` a4 | DU am offenen Fenster, Schnee auf der Hand, zuckt die Achseln. Beißt in dampfende Pizza, zuckt die Achseln | `munch` |
| 13 | a1 | Mama will im Vorbeigehen drücken, bremst einen Finger breit vorher, tätschelt die Stuhllehne | – |
| 14 | a2 / `Mit` a4 | Roter dicker Topflappen `#d9483b`, Mama streichelt, DU lehnt sich hinein. Schön, einen Moment lang | – |
| 15 | a2 steht (Uhr an der Wand springt eine Minute) / `Der` a4 | Rauchfaden aus dem Topflappen, Mama streichelt noch weiter | `tick`, `hiss` .3 |
| 16 | a4 | Mama hält den qualmenden Lappen am Zipfel hoch, wie beim Backen. Papa hinten sieht auf **seine** Handschuhe. **Halten .7** | – |

#### 06 anleitung – `kinderzimmer` b: cs4 cs5 cs6 e2b3 e2b4 · 27 s · etwa 13
Mood: `gemuetlich` ab 0, `ruhig` ab 6.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | cs4 / `Hinter` cs6 | Papa auf Küchenstuhl **genau auf der Schwelle**, Buch auf den Knien. DU liegt im langen Schlafanzug auf und unter einer silbernen **Löschdecke** (Bettzeug hält 200 Grad nicht aus), leichter Schein darunter. Mama geht vorbei, vier Wärmflaschen bis zum Kinn | Schritte `thud` .1 |
| 2, 3 | e2b3 / cs6 | DU zählt mit den Augen. Mama ohne stehen zu bleiben; Papa liest sehr angestrengt im Buch | – |
| 4 | cs4 / `Er` cs6 | Buchdeckel: Zeichnung eines Kühlschranks, abgegriffen, mit Lesebändchen | `paper` |
| 5 | cs6 / e2b3 | Papa liest wie ein Märchen. DUs Lider sinken Wort für Wort | – |
| 6 | cs5 | Kopf fällt um. Das Lesebändchen steckt bei Kapitel zwei, unberührt | – |
| 7 | e2b4, Thermometer auf Nachttisch nah | Ritsch, Schein unter der Decke geht aus. **Halten .5** | `click` `zip` |
| 8 | Handrücken nah auf der Löschdecke (**37**, grau) / `Papa` cs4 / `Erst` cs5 | Papa beugt sich vor, bleibt dabei auf dem Stuhl, liest die Zahl. Erst dann Stuhl leise hoch, Tür zu, Lichtstreifen wird schmal | `door` .3 |

### TEIL B

#### 07 eier – `e5_klasse` t1 t2 t3 t4 t5 · 47 s · etwa 25
Mood: `neugierig` ab 0.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | t1 / `Papa` t2 | Kühlschrank mit Klebeband, Kabeln und **außen angebrachtem Heizkörperregler**. Kinder darum, Jacken noch an | `rumble` .15 |
| 2 | t3 / `Herr` t4 | Neun Eier, Nummern mit Filzstift. Brandt pfeift neben Jules Ohr, sie schließt nur die Augen | `whistle` |
| 3 | t4 / `Unter` t2 / `Über` t5 | Brandt klopft auf den Kalender (21 Tage). Zwei Schilder an der Tür: Schneeflocke 28, Spiegelei 42 | `punch` .2 |
| 4 | t3 / `Du` t2 | Nummer neun: schief geschrieben, etwas kleiner. Brandt hängt DU feierlich den Schulschlüssel um wie eine Medaille | `metal` .3 |
| 5, 6, 7 | t2 / t2 enger / t4 | DU streckt gerade den Finger aus. „Siehe Frühstück": Brandt zeigt auf das Spiegelei-Schild. **Halten .5** | `whistle` .3 |
| 8, 9 | t4 / `Zusammenkippen` Tafel nah | Kreide quietscht, Tafelbild 2.7 entsteht Strich für Strich, ohne „50" | `squeak` |
| 10 | t5 | Jule meldet sich gar nicht erst, sagt es in den Schal. Brandt schreibt 50 | `squeak` |
| 11 | t3 | DU mit Nase am Ei, von innen aus dem Kühlschrank gesehen. **DU fasst nichts an**, Hände auf dem Rücken | – |
| 12, 13 | t5 / t2 | Ganze Klasse dreht sich um. DU meint das Ei. **Halten .6** | – |
| 14 | t4 | Brandt rahmt die Eimer dick ein und unterstreicht dreimal, Kreide bricht. Letztes Bild: Tafel allein, 0,5 s | `crack` .3 |

#### 08 tee – `e5_hallenbad` w1, `e5_kueche` s2 s3 s5 s6 s7 · 38 s · etwa 20
Mood: `gemuetlich` ab 0, `ruhig` ab 10. Beweis für das Finale: Hand an der Tasse beide **gleichzeitig**, Dampf weg, Zahl 54. Das muss jeder sehen.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | w1 steht / `Mit` w1 | Riesiges Becken, dünner Strahl. Brandt sitzt daneben und stoppt die Zeit | `drip` |
| 2 | s2 / `Der` Tasse nah | Tasse auf dem Tisch ruhig, DU greift zu: sprudelt sofort über. Handrücken **100** | `bubbles` |
| 3, 4 | s3 / `Kurz` Tasse nah, steht | Papa greift mit der rechten Hand zu, **die nackte Fingerkuppe liegt am Porzellan**. Vier Hände an einer Tasse, zwei orange, zwei grau | – |
| 5, 6 | Tasse nah / `Mama` s2 | Blubbern stirbt ab, Oberfläche glatt wie ein Spiegel. Thermometer rein: **54**. Mama trinkt sofort ab, zufrieden | `sip` |
| 7 | Tasse nah | Papa lässt los, sofort Sturm in der Tasse. Mama hat noch den Schnauzbart aus Tee | `bubbles` |
| 8, 9 | s2 / s3 | Papa dreht die Tasse um und liest den **Boden**. Tee läuft aus. DU nickt. **Halten .5** | `drip` |
| 10 | s7 / `Hand` s5 steht / `Du` s6 / `Mit` s5 | Wie 03, genau gleiche Bilder. Dann DUs Finger mit Glut. Auf dem Punkt schmilzt der Beschlag kreisförmig weg, Tropfen rinnt | `plopp`, `hiss` .4 |
| 11 | s5 steht | Klare Scheibe, dahinter Papa. DU nimmt den Finger ganz langsam zurück | – |
| 12 | s7 | Von draußen: Papas Hinterkopf, dahinter DU hinter leerem Glas. Papa hebt die Hand ein Stück, lässt sie. **Halten bis Ende** | `wind` .15 |

#### 09 buegeln – `e5_wohnzimmer` t1 t2 t3 t4 t5 t6 · 31 s · etwa 17
Mood: `froehlich` ab 0, `ruhig` ab 9.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | t2 / `Nasses` t2 / `Hemd` t2 / `Glatt` t1 | Fließband: Mama wirft nasses Hemd über DU, Dampfstoß, Hemd ab, steht von allein. Stapel wächst. DU ist gelangweilter Kleiderbügel | `hiss` je Hemd, `flap` |
| 2 | t2 | Mama hebt ein Seidenhemd mit zwei Fingern. DU schließt die Augen und denkt sichtbar angestrengt | – |
| 3, 4 | t3 | Schneeluft, Frau Becker schiebt Rollbraten mit Eiszapfen über das Fensterbrett, in DUs Arm. Zischt | `metal` .3, `hiss` |
| 5, 6 | t4 | Papa füllt die Tür, Laken hochgehalten: Pose 2.5. Alles wird ruhig | Musik leiser |
| 7, 8 | t2 / t4 | DU zeigt die Hand **220**. Papa hebt eine Ecke an, einen Zentimeter | – |
| 9 | t5 steht | Beide halten. Rauchfaden zwischen DUs Fingern. Niemand bewegt sich. Nasen zucken | `hiss` .3 |
| 10 | t6, Laken nah | DU nimmt die Hand weg: brauner Abdruck, fünf Finger, sauber wie ein Stempel. Er hat die Form der Nebelhand | – |
| 11 | t6 | Papa hält ihn gegen das Licht, ehrlich interessiert. Durch das Laken scheint der Abdruck auf sein Gesicht. **Halten .5** | – |
| 12 | t4 steht | Papa klemmt zwei Ecken an die Türklinke, geht rückwärts, faltet, die Tür geht langsam mit | `creak` |

#### 10 eisbahn – `e5_hallenbad` g1 g2 g3 g4 g6 · 25 s · etwa 13
Mood: `froehlich` ab 3.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | g6 mit gezeichnetem Wasser darüber / `Also` nah Rädchen | Becken voll, Brandt schwimmt schon. DU hebt die Hand zum Schwur, dreht auf **−50**, Reif schießt über Brauen | `splash` .2, `tick` |
| 2 | g2 / `Knister` g2 weiter | Ein Finger. Vom Finger aus rennt die Eiskante nach hinten | `freeze`, `crack` .4 |
| 3 | g1 / `In` g3 | Klasse in Badehosen auf Schlittschuhen, einer mit Schwimmflügeln. Brandt steckt bis zum Bauch, Arme verschränkt, Neopren | `swish` |
| 4, 5 | g4 / g3 | Jule bremst vor ihm, Schal zur Badekappe. Er schwimmt mit den Armen auf dem Eis weiter | `squeak` |
| 6 | g3 `tint` `#cdb8ff` / `Er` g3 enger | Zwei Feuerwehrleute sägen einen Kreis wie im Comic, Brandt hebt sich im Eiszylinder. Klopft an die Uhr | `metal`, `tick` |
| 7 | g3 | Er steht im Eisblock wie eine Pokalfigur. **Halten .6** | – |

#### 11 bus – `e5_bushalt` b1 b2 b3 b4 · 23 s · etwa 12
Mood: `gemuetlich` ab 0.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1, 2 | b2 | Jule: drei Schals, Augen und Nase. Zeigt mit dem Handschuh auf das Rädchen: **45** | `tick` |
| 3 | b1 / `Jule` b2 / `Dann noch` b2 / `Dann ein` b1 / `Dann der` **b4** | Leute stehen weit verteilt in der Kälte. Ohne ein Wort rückt einer nach dem anderen an, bis eine **Traube** steht. Der Hund lehnt sich im Sitzen an DUs Bein, schließt die Augen. Außer DU haben alle Atemwolken; die werden kleiner | `wind` .2, `shiver` bis `Jule` |
| 4 | b3 steht (4,6 s, einzige lange Einstellung) | Bus hält, Türen auf, Busfahrer schaut. Keiner lässt los. Türen zu. Bus fährt | `brake`, `door`, `door`, `engine` |
| 5 | b2 | Jule mit geschlossenen Augen an der Schulter | – |
| 6 | b1 | Traube ist jetzt fünfzehn Leute groß, ein Postbote kommt dazu. DU schaut geradeaus wie auf dem Startblock. Hier lächelt DU zum ersten Mal kurz. **Halten .6** | – |

#### 12 fieber – `kinderzimmer` a: sz1 sz2; b: cs4 cs6 e2b4 · 41 s · etwa 20
Mood: `froehlich` (leise) ab 0, `ruhig` ab 6. Tag (a) bis Satz 5, Abend (b) Satz 6 bis 8, Morgen (a, `tint` `#ffe9c4`) ab 9.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | `e5_hallenbad` g6 mit Eisschollen gezeichnet (1,8 s) / `Also` sz1 / `Neununddreißig` Handrücken nah | Brandt am Block zwischen Schollen, zeigt aufs Wasser. DU im Bett mit Comic, dreht aufs Kranksein, **39,5** | `splash` .2, `tick` |
| 2 | sz2, drei Schnitte: `Ohr`, `Arm`, `Zeh` | Ärztin immer mit gleichem Ernst. Zeh ragt aus der Decke | `ding` .3 je Stelle |
| 3, 4 | sz2 / sz1 | Sie misst die **Bettdecke**, den Bettpfosten, dann sich selbst | `ding` .2 |
| 5 | sz1 | Mama lehnt am Regal, Arme verschränkt. DU legt die Hand langsam unter die Decke | – |
| 6 | cs6 / `Ihm` Scherben nah, dann cs6 | Papa in der Tür, Jacke noch an. Er sieht die Zahl. Scherben am Boden, er merkt es nicht. Lachen hört hier auf | `glass` **0,3 s vor** `Ihm` |
| 7 | cs4 / `Lappen` e2b4 / `Lappen weg` e2b4 | Er setzt sich zum ersten Mal **an das Bett** (Stuhl .7 m weg), langer Arm. Lappen auf Stirn, Lappen weg, gleicher Takt wie „Hand drauf, Hand weg" | `drip` .15 |
| 8 | e2b4 / `Papa` e2b4 / `bis` cs4 | Ritsch, Zahl **37**. Papa macht weiter. Zeitraffer nur über Fensterlicht: schwarz, blau, grau. Er sitzt in vier Bildern jeweils exakt gleich | `click` `zip`, `tick` |
| 9 | sz2 / `Eine` sz1 | Lappen auf der Stirn, **Reif am Saum**. DU nimmt ihn ab, schaut ihn an. Neben dem Stuhl: nichts, wo eine Schüssel stehen müsste. **Halten .6** | – |
| 10–12 | sz2 / sz1 / sz1 steht | Papa graue Augenringe, setzt sich gerade hin. „Weiß ich." Er steht auf, zieht mit dem Handschuh die Decke glatt, ohne DU zu berühren. **Halten bis Ende** | – |

#### 13 tausend – `e5_schneehaus` t1 t2, `e5_markt` a1–a6, b1 b2 b4 · 59 s · etwa 30
Mood: `neugierig` ab 0, `gross` ab 4 (leise), `ruhig` ab 15.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | schneehaus t1 | Leute in Decken an Fenstern, Eiszapfen **auch innen** an der Lampe. Atemwolken | `wind`, `shiver` |
| 2, 3 | t2 / Thermometer nah | Jule, fünf Schals, sieht aufs Rädchen. DU dreht: 1000, hinter der Zahl nichts mehr. Weißblende | `tick` schnell, `bass_drop` .5 |
| 4 | a1 / `Um` a3 / `Liegestühle` a3 / `vierhundert` a1 | DU winzig und weiß in der Mitte eines großen leeren Kreises. Am Rand voller Hochsommer, **hinter den Liegestühlen eine Mauer aus Schnee** | `laugh` .2, `chirp` |
| 5, 6 | a3 | Verkäufer hinter Eiswagen strahlt wie eine Braut. Alle in der Schlange trinken Eis **aus der Waffel** | `sip`, `kasse` |
| 7, 8 | a6 | Zwischen Badehosen Jule komplett eingepackt, nippt am heißen Tee | – |
| 9, 10 | a2 / `Der` a2 | Becker, Sonnenhut, zehn Meter lange Grillgabel, Rollbraten halb braun, halb grau. DU dreht sich mit dem Hocker ein Viertel | `creak` |
| 11 | a2 / `Der nächste` a1 / `hinter` a4 | Erst alles lustig, dann bleibt a1 stehen: Kreis ist wirklich leer. Einer winkt DU, DU winkt zurück | Lachen wird leiser |
| 12 | a4 (Papa steigt über den Strich) / a5 / `Drei` a5 | Volles Glas, vorsichtiger Gang. Pegel fällt mit jedem Schritt, Dampf steigt auf. Bei 3 m **leer** | `thud` .1, `bubbles`, `hiss` |
| 13, 14 | a5 / a5 Zeitraffer, elf Glasringe auf dem Pflaster | Er geht wieder. Gesicht trocken. **Halten .4** | `slide_up` .2 |
| 15 | b1 / `und` b1 / `Papa` b4 | Familien gehen, jedes Kind auf einem Arm. Mama wartet mit dem Schlitten. Einer bleibt am Strich: Klappstuhl, Buch, Lampe | `snow` |
| 16 | b4 | Papa ruft durch die hohlen Hände über den ganzen Platz | – |
| 17 | b2 | Ritsch: Licht geht aus, sofort fallen die ersten Flocken in den Kreis | `click` `zip`, `wind` .2 |

### TEIL C

#### 14 umarmen – `e5_markt` c1 c2, `e5_wohnzimmer` a1 a4 a5 a6 a7 a8, `kueche` st2 · 41 s · etwa 20
Mood: `froehlich` ab 0, `ruhig` ab 2, `keine` ab 11. Hier kippt die Folge. Ab Satz 5 kein Gag-Geräusch mehr.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | c1 / `Also` Hand nah (**37** grau) / `Die` c1 / `Der` c2 in schnellen Schnitten | Umarmungen im Halbsekundentakt: Brandt (hebt DU hoch), Ärztin (misst dabei), Frau mit Hund, Hund, Busfahrer (kommt zurück). Der Eisverkäufer zweimal, beim zweiten Mal mit falschem Bart | `pop` .2 je Schnitt |
| 2 | a1 | Lampe, Schnee vor dem Fenster, Laken auf dem Ständer, brauner Abdruck zu uns | – |
| 3 | a4 | Pose 2.5, mitten im Raum | – |
| 4 | a5 steht | DU ist froh, geht schnell. Schritte wie immer | `thud` .12 |
| 5 | a6 / `streckt` nah | Papa stoppt. Zange kommt ins Bild | `click` .3, einmal |
| 6, 7 | a7 / a8 | DU zeigt die Hand, wie einen Ausweis. Papa sieht sie lange an | – |
| 8 | a7 | DU leise, zählt nicht vor, schaut aufs Laken | – |
| 9, 10 | a8 / a7 | **Halten** nach „Doch" (.7) | – |
| 11 | a8 | Er sieht dabei nicht DU an, sondern seine Handschuhe | – |
| 12 | kueche st2, 2 s, enger als in 02 | Dieselbe Rückblende: Baby, Mama. Am Rand die dicke Jacke, jetzt deutlicher | – |
| 13 | a5 steht | Eine Seite des Lakens fällt langsam. Papa hält seine noch hoch. **Halten bis Ende** | `flap` .15 |

#### 15 scheibe – `e5_kueche` s5 s6 s8 · 20,5 s · etwa 9 (bewusst ruhig, bis 3 s)
Mood: `traurig` ab 0, sehr leise. Keine neuen Ideen, dieselben Bilder wie 03, nur ohne Punkt.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | s5 steht | Hand drauf, Hand weg | – |
| 2 | s6 | DU am Fenster, Hand halb oben, **37** grau | – |
| 3 | s5 | Finger im Anschnitt, einen Zentimeter vor dem Glas. Bleibt. Geht zurück. **Halten .5** | – |
| 4 | s8 | Papa am Auto, Tür offen, Schlüssel in der Hand, schaut zum Fenster | – |
| 5 | s5 steht (4,4 s) | Beschlag schrumpft: Daumen, dann Finger. Dahinter unscharf Papa, der immer noch steht. **Halten bis Satz 6** | `drip` .1 |
| 6 | s6, Rädchen nah | Entschlossen, zu fest. **−40**, Reif kriecht hoch. Durch das Fenster fährt der Wagen weg | `tick`, `freeze` .5, `engine` .15 |

#### 16 hamster – `e5_schneehaus` j2 j3 j4 · 24 s · etwa 11
Mood: `traurig` weiter. Der Witz (Hundert in Hamster) wird ernst gespielt.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | j2 / `Da` Rad nah | Jule auf der Stufe, Rad im Schoß, ein Finger dreht es langsam weiter | `creak` .15 |
| 2 | j2 / `Das` j3 | Sie schaut das Rad an | – |
| 3 | j3 | Rad ablegen, Arme auf, kommt näher | `snow` |
| 4 | j3 weiter | DU **einen Schritt zurück**: gleiche Größe, gleicher Winkel wie Papa in 01 | `thud` .15 |
| 5 | j4 | Hand **−40**, weiß bereift | – |
| 6 | j3 / `Du` j4 | Arme bleiben oben, sinken wenig. DU: Daumen hoch, **exakt Papas Pose aus 02**. DU sieht die eigene Hand an und merkt es | – |
| 7 | j3 | Jule sieht den Daumen an. Rad quietscht noch einmal. **Halten bis Ende** | `creak` .1 |

#### 17 fragen – `e5_kueche` a2 a3 a4 a6, `e5_wohnzimmer` a4 a5 · 26 s · etwa 14
Mood: `pause` ab 0, `ruhig` ab 6.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1, 2 | a4 / a2 | Mama schält Kartoffeln, antwortet ohne Pause, hält die nächste Kartoffel an | – |
| 3, 4 | a3 | Papa hinter Anleitung. Umblättern | `paper` |
| 5 | a6 / `Es` a6 enger | Er geht zum Fenster, rüttelt am Griff: zu. Macht es auf und wieder zu, damit es stimmt. **Halten .5** | `click`, `click` |
| 6 | a3 / `Er` Thermometer nah / `Die` nah steht | Handschuhfinger mit Loch schiebt. **Nackte Kuppe am Glas.** Anzeige läuft | – |
| 7 | nah steht | **20 → 12 → 8** genau auf den Worten. Die 8 ist blau | `tick` ×3 |
| 8 | a3 / a4 | Papa zieht den Finger weg. DU sieht auf Finger, auf Zahl, kommt nicht drauf. **Halten .6** | – |
| 9 | wohnzimmer a5 / `Er` a4 | Papa allein, Laken an Klinke und Grillzange, tritt sich selbst darauf. DU in der Tür, geht weiter | `creak` .2 |

#### 18 winterfest – `e5_schulhof` f1 f2 f3 f4 s1 s2, `e5_klasse` n6 · 27 s · etwa 15
Mood: `froehlich` ab 0, `spannung` ab 5.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | f1 / `Euer` f2 | Fest mit Laternen, Papa **weit hinten** an der Glühweinbude, winkt. Tischdecke mit brauner Hand vorn | `laugh` .2, `bell` .2 |
| 2 | f2 / `Also` f2 nah | Schild am Topf „66°". DU hält den Topf an beiden Griffen, Punsch dampft gleichmäßig. Hand **66**. Leute wärmen sich im Vorbeigehen | `bubbles` .2 |
| 3 | f3 | Brandt mit offenem Kragen, acht Köpfe. Er spricht gedämpft, zum ersten Mal | `chirp` |
| 4 | f3 / `Noch` f4 | Er flüstert laut, pfeift aus Rücksicht ohne Ton in die Pfeife. Alle Köpfe schauen zu DU | `chirp` |
| 5 | s1 / `Der` **s2** / `Du` s1 / `und alle` klasse n6 (0,9 s) | Windstoß, Lichter reißen. Topf kippt, rollt **quer durchs ganze Bild**, an Brandt vorbei, aus dem Bild; man hört ihn noch lange. DU greift, was wichtig ist: das Laken. Wirft es auf den Lehrertisch | `wind` 1.0, `metal` ×4 leiser werdend, `crash` .3 |

#### 19 dunkel – `e5_kueche` a9 n9 n1 n6, `e5_schneehaus` n1 n2 · 23 s · etwa 13
Mood: `spannung` ab 0, erst nur das Brummen.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | a9 | DU mit Brot vor dem Kühlschrank, Papas Werkzeughaken leer, Mamas Mantel weg. Leises Brummen | `rumble` .2 |
| 2 | n9 | Klack, dunkel. Nur DUs Glut 66 beleuchtet die Tür. Stille. **Halten .5** | `click`, Musik und Brummen weg |
| 3 | n6 (Blick raus) / schneehaus n1 / `Du` n9 | Fenster für Fenster erlischt die Stadt. DU und Kühlschrank sehen sich an, lang | `bass_drop` .3 |
| 4 | n1 / `Du` n9 (Zettel) / `Dann` n9 / `und` schneehaus n2 | Handy zeigt durchgestrichene Balken. Zettel: Ei, Pfeil, Haus mit Uhr. Griff, Griff, Griff: Thermometer, Fäustling, Schlüssel. **Ohne Jacke** raus | `tick`, `paper`, `door` |
| 5 | schneehaus n2 steht | DU rennt an uns vorbei. Bild bleibt: hinter den Schritten schmilzt ein schwarzer Weg in den Schnee, dampft | `hiss` .4, `wind` |

#### 20 minuten – `e5_klasse` n1 n2 n3 n5 n6 n7 n8 · 75 s · etwa 42
Mood: `spannung` ab 0, `keine` ab 9, `ruhig` ab 12. Alle Messwerte groß nach 2.2. **Kein Topf, keine Tasse, kein Eimer im Raum.**

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | n1 / `Ein` n8 / `und` n2 | Schnee fällt im Klassenzimmer. Ast steckt im Fenster. Kühlschrank ohne Tür, zwei Türteile am Boden | `wind` .8, `glass` .3 |
| 2 | n5 / `Du` n5 / `Er` n5 | Tür schlägt zu. DU stemmt beide Füße an die Wand, hängt waagrecht an der Klinke. Tür gibt nicht nach | `door` 1.0, `streng` |
| 3 | n2 / `Und` n3 steht | Riss, das Ei wackelt. Drei kleine Klopfer. **Halten .5** | `knock` .4 ×3 |
| 4 | n3 / `Dreiunddreißig` nah | Schnur, Thermometer: **33**. 28 ist auf der Skala rot markiert | `tick` |
| 5 | n2 / `Nach` n1 / `Und` n2 | Lichtschalter klickt tot. DU rechnet an Fingern. Hand halb ausgestreckt, die andere hält sie fest. Spiegelei-Schild am Türteil am Boden | `click` |
| 6 | n2 (Hand daneben, Flocken und Glut werden weggeblasen) / `Also` n3 (Fäustling von oben über das Ei, **ohne es zu berühren**) / `Hand` n3 / `Nach` nah / `Hand weg` n2 / `Der` n3 | Werte genau auf den Worten: **37** grün, **42** rot, **29** blau. DU atmet auf bei 37, dann Schreck. Wolle dampft | `ding` .3, `hiss`, `wind` |
| 7 | n3 / `Nach` nah | Der Fäustling **tropft sichtbar**. Zwei Sekunden, **42** | `drip`, `hiss` |
| 8 | n2 | Hände in die Achseln geklemmt | – |
| 9 | n6 / `Also` n6 | DU schiebt Schnee vom Tisch, legt sich hin wie ins Bett, zieht eine Ecke Laken hoch. Augen sehr fest zu | – |
| 10 | n6 enger | Beschwörend, zur Decke | – |
| 11 | n6 steht | Augen gehen auf. Sehr wach. Flocke landet auf der Nase und verdampft. **Halten .5** | `hiss` .1 |
| 12 | n7 / `Und` n7 steht | Blick vom Tisch zum Eis. In der dicken Schicht wird eine Stelle dunkel | `crack` .3 |
| 13 | n7 steht, 3 s | Daumen. Vier Finger. Hand. Draußen Sturm, dahinter ein Umriss | `drip` ×2 |
| 14 | n6 (DU richtet sich auf) | Gesicht: erkennt sie | – |
| 15 | n7 | Punkt in die Mitte, DUs Finger schmilzt mit Zisch ein Loch, dahinter ein Auge von Papa. **Halten bis Ende** | `plopp` .4 |

#### 21 acht – `e5_klasse` n8 n2 n4 n5 n10 n11 n12, Rückgriffe · 49,5 s · etwa 27
Mood: `ruhig` ab 0, `keine` bei 5, `spannung` ab 8, `neugierig` ab 11.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | n8 | Bein, Schnee, noch ein Bein, bleibt am Ast hängen. Nicht heldenhaft | `streng`, `snow` |
| 2 | n8 / `Hier` n8 enger | Papa steht im Wind, Haare und Laken waagrecht. Sagt es, weil es stimmt. Dazwischen kurz n5: rüttelt mit **bloßen** Händen an der Flurtür | `wind`, `door` .4 |
| 3 | n2 | DU fast ein Lächeln | – |
| 4 | n12 / `und` Hände nah (noch keine Zahl, Handflächen) | DU sieht seine Hände. Zum ersten Mal nackt | Wind leiser |
| 5, 6 | Handrücken nah, steht | Papa dreht die Hand langsam um: **8**, blau. Auf „Acht." **Halten 1.0**, nichts bewegt sich | alles still, `heart` .3 |
| 7 | drei Standbilder je .8 s | Schlüssel in seiner Hand (01, l9) / Scheibe (08, `s5`) / Lappen mit Reif (12, sz2). Gleicher Ausschnitt wie damals, die Hand jetzt **blau ohne Handschuh** | `tick` je Bild leise |
| 8 | n11 | Papa praktisch, sieht schon aufs Ei | – |
| 9, 10 | n12 / n11 | Zwei Leute verhandeln wie am Küchentisch | – |
| 11 | n10 / `dann` beide Handrücken nah, **66** und **8** nebeneinander | Blick wandert | – |
| 12–14 | n12 / n11 / n12 | Papa: „Jetzt?" echte Verwunderung. DU baut die Tasse mit den Händen in die Luft | `ding` .3 |
| 15 | n4 / `Sechsundsechzig` Tafel nah / `Vierundsiebzig` / `Durch` | Kreide, Schnee auf der Leiste. Zeilen erscheinen auf den Worten. Hinten hält Papa das Thermometer am Ei: **29** | `squeak` |
| 16 | Tafel nah steht | **37**, zweimal unterstrichen | `squeak` |
| 17 | n4 | Papa vor der Tafel, Hände hängen. Rechnet nach, es stimmt. Ein sehr kleines Lachen durch die Nase. **Halten bis Ende** | – |

### TEIL D

#### 22 schritt – `e5_klasse` n2 n6 n9 n10 n11 n12 · 72,5 s · etwa 34
Mood: `spannung` ab 0, `ruhig` ab 4, `keine` ab 11, `gross` **erst ab Satz 16 nach „Einunddreißig"** und leise. Höhepunkt der Folge: Einstellungen dürfen ab Satz 13 bis 4 s stehen.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1, 2 | n2 / n2 enger | Beide Hände ausgestreckt, beide ziehen zurück | – |
| 3 | n2 / `Papa` n11 / `Dreißig` nah / `Überall` n2 / `Achtundzwanzig` nah | Fäustling zwischen ihnen. Papa hält ihn mit **zwei Fingern am langen Arm** wie eine nasse Socke. Wo sie anfassen, ist die Wolle trocken, drumherum flattert sie. **30 → 28,4** | `wind`, `tick` |
| 4, 5 | n12 / n11 | Kein Vorwurf. „Ich bin immer so weit weg": er sieht seinen eigenen Arm an. **Halten 1.0** | Wind leiser |
| 6 | n6 steht (Schnee, fünf braune Finger ragen heraus) / `Das` n6 / `Du` n12 | DU zieht das Laken heraus, Schnee rutscht. Schnur über den Kopf, Fäustling mit Ei hängt vor dem Bauch. Zwei Ecken hoch | `flap`, `snow` |
| 7 | n12 | **Papas Pose aus 2.5**, exakt. **Halten .8** | Musik weg |
| 8 | n9 / `Für` nah am Fäustling | Papa nimmt zwei Ecken. Der Fäustling hängt frei in der Mitte | – |
| 9 | n9 steht bis „Zwei" / `Vor` n10 / `Nur` nah Hüfte | Vier Schritte. Papa stoppt bei 1,1 m. Rechte Hand greift zur Hüfte, wo nie etwas anderes war als die Zange: **leer**. Kein Lacher-Geräusch | `thud` .12 |
| 10, 11 | n11 / n12 | – | – |
| 12 | nah | **28,1** | `tick` |
| 13, 14 | n11 / n12 | Beide schauen aufs Ei, nicht auf sich | – |
| 15 | **n9 steht**, ganz | Er geht. Ein Schritt. Das Laken schließt sich. Stirn an Schläfe | `thud` .2, danach **1,3 s Stille, auch kein Wind** |
| 16 | n10 / `Einunddreißig` nah / `Siebenunddreißig` nah / `Und` n10 | Orange und Blau gehen gemeinsam aus, von der Berührung weg nach außen. **31 → 37**, grün, bleibt stehen. Laken als Zelt, Schnee fliegt außen vorbei | `ding` .3, Musik setzt ein |
| 17 | n12 / `Das` n10 | DUs Gesicht über seiner Schulter. Augen weit, dann zu. Kein Weinen ausspielen | – |
| 18 | n12 (Papas Hand offen auf DUs Rücken, erst starr, dann liegt sie wirklich auf) / `Du` n11, Rücken von Papa | Punkt mit einem Finger auf seinen Jackenrücken. **Halten 1.0** | `plopp` .2 |
| 19 | n10 enger | Papa mit geschlossenen Augen, Verwunderung wie bei einem Messwert. Gesicht im warmen Ton. **Halten bis Ende** | – |

#### 23 nacht – `e5_klasse` n13–n18, dann m8 m13 m14 m17 m18, `e5_kueche` r1 r5 r6, `kueche` st2 · 127 s · etwa 55
Mood: `gemuetlich` (sehr leise) ab 0, `ruhig` ab 6, `keine` ab 27, `gross` leise ab 40. Zwei Leute reden mit den Gesichtern nach vorn, nicht zueinander: das macht es leichter. Zugluft außen, unter dem Laken warm. Hände bleiben **immer** in Kontakt, sonst leuchtet es wieder.
Schnittfolge Dialog: n15 (Papa) und n16 (DU) nah, dazwischen alle 3 bis 4 Sätze n13, n14 oder n17, damit man den Raum behält. Zuhörer im Bild ist oft besser als der Sprecher.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | n17 / `Solange` n13 / `Nach` n14 / `Aber` n18 / `Sonst` n16 | Rutschen an der Tafel runter, Kreidestaub auf der Jacke. DU schaut zum dunklen Fenster | `wind` .4 |
| 2, 3, 4 | n15 / n16 / n14 | Automatismus: Papa hat die Stimme schon tief. DU reißt die Augen auf. Papa ein bisschen stolz | – |
| 5 | n16 | – | – |
| 6 | n15 / `Einundvierzig` **r1** / `Der` r1 | Küche vor 13 Jahren, Gitterbett, junger Papa ohne Handschuhe, Haut warm. Telefonhörer liegt daneben | Wind dumpf |
| 7 | r6 / `Ich` Rädchen nah | Thermometer aus dem alten Kühlschrank geschraubt. **Hand wird blau**, vom Finger zum Gelenk | `freeze` .3 |
| 8 | r6 / n15 | Zeigt auf den Kühlschrank mit einer 8 am Regler. **Halten .4** | – |
| 9, 10 | n16 / n15 | – | – |
| 11 | **r5 steht** / `Die` r5 / `Ich` r1 | Blaue Hand auf der Babystirn, gleicher Ausschnitt wie die Nebelhand. Drauf. Weg. Dazwischen Fensterlicht: schwarz, blau, grau | sehr still |
| 12, 13 | r6 (Morgenlicht) / `Ich nicht` Hand nah | Baby schläft, rosig. Papa will das Rädchen zurückdrehen, die Hand bleibt blau. **Halten 1.1** | – |
| 14 | n15 | Dreht mit der freien Hand am Rädchen, das bei DU festsitzt: läuft frei, nichts passiert | `tick` .3 |
| 15, 16 | n16 / n15 | „Am Morgen": Blick zur Seite. **Halten .5** | – |
| 17, 18 | n14 / kueche st2 **ganz**: jetzt sieht man alles | Papa mit drei Jacken übereinander, Arme abstehend, hält Baby. Baby verzieht das Gesicht. Mama strahlt noch | – |
| 19, 20 | n16 / n15 | „Hab ich nicht geschafft." **Halten 1.1**, das trägt | – |
| 21, 22 | n16 / n15 | Bei „zurückgegangen" kein Rückblick, nur Gesicht | – |
| 23–26 | n16 / n15 / n14 / n14 | „Eben." Beide sehen geradeaus. **Halten .6** | – |
| 27 | n17 / `und` n13 / `Dann` n18 / `Ihr` n14 | Zeitraffer an der Wanduhr, DUs Hände erzählen. Laken weht nicht. Dann hört das Flockentreiben auf, letzte Flocke sinkt. Beide merken es. Beide sagen nichts | Wind stirbt, **Stille** |
| 28 | n14 `tint` `#c9d2ff` / `Ihr` n13 | Fäustling wackelt, gelber Kopf mit Schalenhut. Schaut beide an | `crack` .2, `chirp` .3 |
| 29–31 | n16 / n15 / n14 | „Ja." ohne sich zu rühren. **Halten .6** | – |
| 32 | n18 | Rosa Rand am Fenster | – |
| 33 | n16 | Schnell gesprochen, schon ausgedacht | – |
| 34, 35 | n15 / n14 | Papa sieht auf den Eierschlüssel an DUs Hals, dann weg. „Einer reicht." **Halten .9** | – |
| 36, 37 | n16 / n15 | Er zeigt mit dem Kinn auf den braunen Abdruck | – |
| 38 | n14 / `Lesen` n14 | Papa kennt es auswendig. Bei DU sinken die Lider wie in 06 | – |
| 39 | n16 | Ritsch, **37**. Sein Blau geht im selben Moment wieder an | `click` `zip` |
| 40 | m13 / `Das Laken` m14 | Loslassen, **sofort**, wie von einer Herdplatte. Stopft das Laken fest, ohne Haut zu berühren. Küken klettert DU in die Halsbeuge | `flap` .1 |
| 41 | m17 / `Dann` m18 | Ein Schritt zurück, wie in 01, diesmal wissen wir warum. Steigt auf die Bank, stellt sich in das Fensterloch, breit, Arme an den Rahmen | `snow` .2 |
| 42 | **m8 steht** | Umriss, Sonne geht hinter ihm auf, Strahlen links und rechts vorbei, sein Schatten liegt genau auf DU. **Halten bis Ende** | Musik auf |

#### 24 epilog – `e5_schulhof` m1 m2, `e5_klasse` m1 m4, `e5_kueche` s5 s6 s7, `e5_garten` g1–g6 · 72,4 s · etwa 38
Mood: `froehlich` (weich) ab 0, `ruhig` ab 10, `gemuetlich` ab 14, `ende` ab 18.

| Satz | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | m1 / `Draußen` m1 | Drei Schaufeln, Tür geht einen Spalt auf. Jule, fünf Schals, Daumen hoch, vorsichtshalber | `snow`, `door` |
| 2, 3 | m2 / m2 enger | DU geht am Daumen **vorbei** und umarmt. Daumen steht hinter DUs Rücken noch in der Luft, klappt dann ein | – |
| 4 | m2 | Zieht **einen** Schal aus, hängt ihn DU um. Vier bleiben | `swish` |
| 5 | klasse m1 / `Dann` m1 / `und` m4 | Mama liest, Lippen bewegen sich. Liest noch mal. Nimmt das Thermometer ab. Stopft Brandt vier Wärmflaschen zu acht Küken in die Jacke: er wird quadratisch | `squeak` .3, `chirp` |
| 6 | m4 | Mama tippt auf ihre Brust: Wärmflaschen braucht sie nicht mehr. Papa steht einen Schritt daneben, sieht zu Boden, freut sich | – |
| 7, 8, 9 | m4 / m4 / m1 | Brandt liest streng. „Grad." Er wischt die **Eimer** weg, die Rechnung bleibt. Küken nicken mit | `whistle` .2 |
| 10 | s7 (jetzt **DU draußen, Papa drinnen**) / `Hand` s5 steht / `Papa` s6 | DUs Hand macht den Nebel, **8**. Papas bloßer blauer Finger macht den Punkt. Lächelt | `plopp` .35 |
| 11 | g1 / `Auf` g2 / `Frau` g2 | Kurze Ärmel, blaue Unterarme als Buffet. Mama schläft an seinen Rücken gelehnt im Schatten. Becker stapelt | `chirp`, `thud` .2 |
| 12, 13 | g2 | Papa prüft den Stapel, sachkundig. Endlich Kapitel zwei. **Halten .5** | – |
| 14 | g4 Boden nah / `und` nah | Großes weißes Huhn, **nur der Kopf** steckt im Fäustling. Schnarcht | `snore` .2 |
| 15, 16 | g1 / g4 | Leine, Laken mit Abdruck. Pose 2.5, aber er schaut **DU** an | `flap` |
| 17 | **g3 steht**, 3,4 s | Vier, drei, zwei, **einer**. Kein Stopp. Beide Farben aus | `thud` .12 je Schritt |
| 18 | g6 | Laken völlig verknüllt zwischen ihnen. **Halten .5** | – |
| 19 | g5 | Becker über den Rollbraten hinweg, Hut rutscht | – |
| 20 | g6 / `Aber` g6 enger | Papa holt Luft, Mund geht auf | – |
| 21 | g6 | DU, Wange an seiner Schulter, Papas Gesicht aus 02. **Letztes Bild:** g1, Rauch steigt kerzengerade. Becker hebt den Finger, überlegt, nimmt ihn wieder runter | Musik aus, `chirp` |

---

## 5. Hinweise und Fallen

**Aufstellen**
- Abstand zur Kamera für eine Person (1,7 m, Linse um 30): 2,0–2,3 m nah, 2,8–3,2 m halbnah (zwei Leute je ±.65 m), 4–5 m ganz, ab 6 m Totale. Schulterblick: vorn 1,7 m und .95 m seitlich, hinten 2,4 m.
- Nur sitzende und liegende Leute brauchen tiefe Kameras (`n13`–`n16`). Figuren sitzen am Boden: `legs: 'sitfloor'`, nie auf der Kante schweben.
- Füße immer auf dem Boden: Position in Weltkoordinaten (`welt:`), nie im Bild schieben. Auf der Bank im kaputten Fenster z .45, Startblock z .62, Beckengrund z −1,7.
- `klasse.n18`/`m18`: DUs Kopf steht vor Papa. Entweder nur DU von hinten im Anschnitt zeigen oder Papa in dieser Einstellung nach vorn versetzen (etwa (−1.25,2.6)). `hof.m2`: Jule auf umarmung_m, nicht auf jule_m (außerhalb des Bildes).
- `H.menge` schaut ohne Angabe nach vorn (−y). In `bad.v1` und allen Bildern vom Wasser zum Startblock `blick: 90` oder `zu:` mitgeben, sonst sieht man Hinterköpfe.
- Zwei, die reden, bekommen gegenseitig `zu:`. Höchstens ein Viertel der Einstellungen frontal.
- Wer anfasst, muss **wirklich** anfassen: Handpunkte im nahen Gitterbild prüfen (Tasse, Laken, Lappen, Fäustling).

**Arme**
- `arms: 'palm'` verdeckt im Profil das eigene Gesicht. Stattdessen offene Haltung `{ L: [.45, .42, 'palm', 0, 'front', undefined, .75], R: … }` (in `_h.js` als `H.BITTE`).
- Beim Falten liegen beide Hände auf Schulterhöhe, Ellbogen leicht gebeugt. Laken **vor** den Körpern, aber hinter den vorderen Händen zeichnen.
- Umarmung ist kein fertiger Baustein: `H.umarmung(k, a, b, u)` zeichnet hintere Arme, Körper, vordere Arme getrennt über `tiefe`. Erst als Standbild prüfen, dann bewegen.
- Handschuhe über `handschuh: '#…'` in der Figur, die Hand wird dadurch größer. Requisiten daran anpassen.

**Kamera**
- `k.weg([0, 1, 'lin'])` fährt durch, `k.weg(.5)` steht und ist billig. Gut zwei Fünftel der Einstellungen stehen lassen, alle mit „steht" zwingend: Dort liegen Zeichnungen auf Scheiben und Tafeln.
- Zwei Schnitte hintereinander auf dieselbe Fahrt: entweder Größe deutlich ändern (`k.cam`, ab 1.35) oder Weganteil springen lassen. Sonst sieht es wie ein Ruckler aus.
- Zeichnungen auf Glas, Eis, Tafel und Tuch **immer** über `H.wandbild` (aus drei Weltpunkten verzerrt), nie zur Kamera gedreht.
- Durchsichtiges Glas zählt nicht zur Geometrie: Figuren dahinter sind sichtbar, Beschlag und Eis müssen deshalb gezeichnet sein.
- `k.schaerfe` für Nahes vor weitem Grund, bei Text und Zahlen aus.

**Zeit**
- Einstellung beginnt 0,12 s vor dem Satz, bei einem Wort 0,06 s davor. Zwei Anfänge mindestens 0,2 s auseinander. Die erste Einstellung beginnt mit dem Kapitel.
- Wirkung **auf** dem Wort (`k.w('Wort')`), Geräusch gleich mit. Gleiche Wörter im Satz mit Nummer ansprechen (`['Hand', 2]` nach dem Muster in `ENGINE.md`).
- Pausen nach Pointen stehen in der Zeitleiste. Nicht mit neuer Bewegung füllen.
- Zahlen sprechen sich lang („Neunundzwanzig"): Ziffer springt am Wortanfang.

**Licht**
- Nacht: am Shot nur `tint`, Kulisse ist schon dunkel gerechnet. Doppelt dunkel wird matschig. Gesichter müssen lesbar bleiben, DU ist die Lampe.
- Bei 1000 Grad nicht alles überstrahlen: Umriss, Augen und Zahl müssen bleiben.
- Neue Außen- und Innensets brauchen einen Eintrag für Bodenschatten (`BODEN` in `engine/fahrt.js`). Schnee: Werte von `hauswinter`, Innen: vom Ausgangsset. Macht die Basis, nicht die Teile.

**Geräusche:** Nur Namen aus `audio/sfx.py` (`whoosh whoosh2 swish flap wind hiss pop plopp hop thud bigthud punch splat splash balloon crack knock glass metal crash tick tock click shutter kasse zip drum door creak squeak boing streng engine rumble horn brake skid spark paper snow drip bubbles heart shiver munch sip bark chirp kick whistle quack honk laugh gasp snore aww applause ding bell tada fail suspense_hit magic slide_up slide_down bass_drop freeze unfreeze`). `bling` gibt es nicht. Je Einstellung höchstens drei, in 14 ab Satz 5, 15, 16, 22 und 23 fast keine.

**Inhaltliche Fallen (vor Abgabe abhaken)**
1. Papas Handrücken vor 21 irgendwo frei? Falsches Paar, Loch zu früh (04–06) oder vergessen (08, 09, 12, 14, 15, 17, 18)?
2. Zahl auf DUs Hand stimmt mit der Tabelle 2.1? Nach „Ritsch" wirklich aus?
3. Laken ab 09 mit Abdruck, davor ohne?
4. In 20: Fäustling berührt das Ei nicht mit der Hand, Tür in zwei Teilen, kein Gefäß im Raum?
5. In 22: Haut berührt Haut, bevor die Farben ausgehen?
6. In 23: Solange sie sitzen, Kontakt? Nach dem Ritsch kein Kontakt mehr?
7. Personen mit Atemwolke draußen, Papa ohne?
8. Kein gesprochener Satz als Text?

---

## 6. Fahrten-Befehle

**Entwurf** wie unten. **Endgültig:** derselbe Befehl mit `--final` am Ende. Die Aufrufe **nicht zusammenlegen**, der Anfangsbuchstabe der Fahrt schaltet Licht und Umbauten. Jede Rechnung über `flock /tmp/ww-schwer1` oder `flock /tmp/ww-schwer2`, im Hintergrund. Erst alle Entwürfe ansehen (`build/fahrten/<set>_<id>/k0.png`), dann erst endgültig rechnen. Fahrten, die zwei Teile brauchen, stehen bei beiden: Wer sie zuerst fertig hat, meldet es der Leitung.

**A**
```
python3 sets/e5_hallenbad.py --view a --fahrt v1,v2,v3,v4,v6
python3 sets/e5_hallenbad.py --view a --fahrt l4,l5,l6,l7,l8,l9
python3 sets/e5_garten.py --view a --fahrt g1,g2,g3,g4,g5,g6
python3 sets/e5_kueche.py --view a --fahrt t5,t6,t7,t8
python3 sets/e5_kueche.py --view a --fahrt a1,a2,a3,a4,a6
python3 sets/e5_schneehaus.py --view a --fahrt j1
python3 sets/e5_schneehaus.py --view a --fahrt t1,t2,t3
python3 sets/flur.py --view a --fahrt n1
python3 sets/flur.py --view a --fahrt cs1
python3 sets/kueche.py --view a --fahrt st2
python3 sets/kinderzimmer.py --view b --fahrt cs4,cs5,cs6
python3 sets/kinderzimmer.py --view b --fahrt e2b3,e2b4
```
**B**
```
python3 sets/e5_klasse.py --view a --fahrt t1,t2,t3,t4,t5
python3 sets/e5_hallenbad.py --view a --fahrt w1
python3 sets/e5_hallenbad.py --view a --fahrt g1,g2,g3,g4,g6
python3 sets/e5_kueche.py --view a --fahrt s2,s3,s5,s6,s7
python3 sets/e5_wohnzimmer.py --view a --fahrt t1,t2,t3,t4,t5,t6
python3 sets/e5_bushalt.py --view a --fahrt b1,b2,b3,b4
python3 sets/kinderzimmer.py --view a --fahrt sz1,sz2
python3 sets/kinderzimmer.py --view b --fahrt cs4,cs6
python3 sets/kinderzimmer.py --view b --fahrt e2b4
python3 sets/e5_schneehaus.py --view a --fahrt t1,t2
python3 sets/e5_markt.py --view a --fahrt a1,a2,a3,a4,a5,a6
python3 sets/e5_markt.py --view a --fahrt b1,b2,b4
```
**C**
```
python3 sets/e5_markt.py --view a --fahrt c1,c2
python3 sets/e5_wohnzimmer.py --view a --fahrt a1,a4,a5,a6,a7,a8
python3 sets/kueche.py --view a --fahrt st2
python3 sets/e5_kueche.py --view a --fahrt s5,s6,s6o,s8
python3 sets/e5_kueche.py --view a --fahrt a2,a3,a4,a6,a9
python3 sets/e5_kueche.py --view a --fahrt n1,n6,n9
python3 sets/e5_schneehaus.py --view a --fahrt j2,j3,j4
python3 sets/e5_schneehaus.py --view a --fahrt n1,n2,n2o
python3 sets/e5_schulhof.py --view a --fahrt f1,f2,f3,f4
python3 sets/e5_schulhof.py --view a --fahrt s1,s2
python3 sets/e5_klasse.py --view a --fahrt n1,n2,n3,n4,n5,n6,n7,n8,n10,n11,n12
python3 sets/e5_hallenbad.py --view a --fahrt l9
python3 sets/kinderzimmer.py --view a --fahrt sz2
```
**D**
```
python3 sets/e5_klasse.py --view a --fahrt n2,n6,n9,n10,n11,n12
python3 sets/e5_klasse.py --view a --fahrt n13,n14,n15,n16,n17,n18
python3 sets/e5_klasse.py --view a --fahrt m1,m4,m8,m13,m14,m17,m18
python3 sets/e5_kueche.py --view a --fahrt r1,r5,r6
python3 sets/e5_kueche.py --view a --fahrt s5,s6,s7
python3 sets/kueche.py --view a --fahrt st2
python3 sets/e5_schulhof.py --view a --fahrt m1,m2
python3 sets/e5_garten.py --view a --fahrt g1,g2,g3,g4,g5,g6
```

---

## 7. Gemeinsame Bausteine (vor den Teilen gebaut)

`cast.js` mit den Figuren und Kleidungen aus 2.9. `shots3d/_h.js` mit:
`H.S` Kurzform für Einstellungen (Muster Folge 4) · `H.glut(wert)` · `H.schein(k, wert)` · `H.zahl` (kleine Zahl auf der Rig-Hand) · `H.handruecken(k, {wer, wert})` groß · `H.ritsch(k, t)` · `H.zisch(k, t, punkt)` · `H.thermo(k, {seite, wert, messen, rad})` · `H.wandbild(k, p0, px, pz, fn)` · `H.nebelhand(k, {drauf, weg, punkt, schrumpf})` · `H.eishand` · `H.laken(k, a, b, stufe, {abdruck})` · `H.falten(k, zeiten, {bis})` (führt Figuren und Laken gemeinsam) · `H.umarmung` · `H.tafel(k, zustand)` · `H.faeustling(k, {nass, ei, kueken})` · `H.schnee(k, {waagrecht})` · `H.atem(k, figur)` · `H.BITTE`.
