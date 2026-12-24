# Orte für „Er zählt die Fenster“

`web/orte-fenster.js` braucht `bau-echt.js`, `bausteine.js`, `maschine.js`; nur die Straße zusätzlich `auto-mama.js` und `cc0/`.

```js
import { baueFenster } from '/orte-fenster.js';
const w = await baueFenster('hof');        // Szene in w.s
w.auge([x, y, z]);                         // Schnee folgt der Kamera (vor w.zeit)
w.zeit(t);                                 // alles hängt nur von t und den gesetzten Schaltern ab
const c = w.kameras.sims;                  // { p, z, fov } fertig für 9:16
```

- 1 Einheit = 1 Meter. `w.punkte.<name>` = [x, y, z] für Füße oder Gegenstände, `w.teile.<name>` = bewegliche Gruppen, `w.l.<name>` = Lichter.
- Alle Schalter laufen von 0 bis 1, setzen einen Zustand und dürfen in jedem Bild in beliebiger Reihenfolge gerufen werden. Weiche An- und Abläufe macht der Film (z. B. `weich()`).
- Kamera: `near` .05, `far` 260 (Orte mit Blick nach draußen). Look der Testbilder: `{ kontrast: 1.04, vig: .72, linie: 2.7 }`.
- `w.wind` 0..1 treibt den Schnee zur Seite, `w.schneeNetz.visible = false` schaltet ihn ab.
- Schaut die Kamera in `wohnzimmer`, `nachbar` oder `krankenhaus` nicht zum Fenster, spart `w.aussen.visible = false` rund 0,3 s je Bild (sonst wieder auf `true`).
- Prüfen: `NODE_PATH=$(npm root -g) node film/ort-fenster.js <ausgabe> hof` rechnet alle empfohlenen Kamerapunkte (Seite `web/orte-fenster.html`, vorher `npm i three@0.170.0` in `web/`).

**Gemeinsamer Grundriss (Weltmaße):** Haus A (Du und Mutter) hat die Hoffront bei z = 0 und die Ecke bei (0, 0). Der 12. Stock liegt bei y = 33,6 (2,8 m je Stockwerk). Haus B steht 30 m gegenüber. Wohnzimmer, Hof, Nachbar und Flur passen genau aneinander.

## 1. `hof`: zwei Hochhäuser, Sims, Tiefblick
Weltmaße, y = 0 ist der Hof. Sims: 30 cm tief, Oberkante y = 33,6, Brüstung der Fenster 80 cm darüber.

- **Laufweg Sims:** `w.weg(s)` mit s = 0 (Fenster der Mutter, x = −4) bis 11,8 (Fenster des Nachbarn, z = −7,6), Hausecke bei s = 4. Liefert `{ p, ry, aussen }`: Ort, Laufrichtung und Blickrichtung mit dem Rücken an der Wand. Zwischen Wand und Kante sind 30 cm, also seitlich gehen lassen.
- **Schalter:** `w.fenster(links, rechts)` Fenster der Mutter, `w.fensterNachbar(l, r)` (offen voreingestellt), `w.lampeNachbar(k)`, `w.mutterTuer(k)` helle Tür hinten in der Wohnung (fliegt auf), `w.lichtB.setze(licht, vorhang)` das helle Fenster drüben: Licht 1/0, Vorhang 0 offen bis 1 zu (Figuren dahinter werden zum Umriss), `w.treppeB(stock)` Treppenlicht drüben wandert mit, `null` = aus.
- **Punkte:** `taeterB`, `frauB` (Zimmer drüben), `simsStart`, `simsEcke`, `simsNachbar`, `haustuerA`, `haustuerB`, `wegMitte`.
- **Kameras:** `start` (Mann im Fenster, Tele), `startWeit` (dunkle Front, ein Licht), `zwillinge` (beide Häuser), `sims`, `ecke`, `seite` (Richtung Nachbar), `tief` (Blick nach unten), `vogel`, `unten`, `hof` (Hof auf Augenhöhe).
- Rechenzeit: 0,5 bis 0,8 s je Bild bei 1080 × 1920.

## 2. `wohnzimmer`: Wohnzimmer der Mutter, 12. Stock
Ursprung = Fußboden unter der Fenstermitte an der Außenkante der Fassade, Fenster nach +z. Raum x −2,4 bis 2,4, z −4,9 bis −0,3, Höhe 2,5. In Weltmaße: + (−4 / 33,6 / 0). Draußen liegen derselbe Hof, das Haus gegenüber und der Sims wie in `hof`.

- **Fenster:** 1,8 × 1,5 m, Brüstung 0,8 m, zwei Flügel nach innen. **Wohnungstür:** Rückwand, Mitte x = −1,5, 0,9 × 2,03 m, geht nach innen auf (Band links, Klinke bei x = −1,11, y = 1,05). Dahinter 4 m Hausflur.
- **Laufweg:** Tür (−1,5 / −4,05) → über den Teppich → Fenster (0 / −0,95). Der Tisch steht rechts (1,22 / −1,85, Ø 0,95, Höhe 0,745), das Sofa links an der Wand. Der Weg in der Mitte ist frei. Aus dem Fenster: Stuhl 2 (Sitz 0,46) → Fensterbank (0,8) → Sims (z = 0,16).
- **Schalter:** `vorhang(zu, spalt, mitte)` 0 offen, 1 bis auf den Spalt zu (Breite und Ort des Spalts in Metern, Vorgabe .05 und .42), `fenster(l, r)`, `wehen(k)` Schnee weht herein, `tasse(k)` 0 steht, 0–1 fällt vom Tisch (rund 0,4 s), 1–2 zerspringt, `lampe(k)`, `uhr(h, m)`, `klinke(k)`, `tuer(k)` (bis .07 hält die Kette, sie spannt sich mit), `kette(1/0)` vorgelegt oder hängend, `bruch(k)` Splitter an Schloss und Zarge, `spalt(licht, fuesse, dx)` Licht unter der Tür mit zwei Fußschatten, `flurlicht(k)`, `lichtB.setze(licht, vorhang)`, `treppeB(stock)`.
- **Punkte:** `mutterFenster`, `duFenster`, `tisch`, `tasse1`, `tasse2` (fällt), `vorTuer`, `hinterTuer`, `fensterbank`, `sims`, `taeterB` (im Zimmer gegenüber), `klinke`, `stuhl1`, `stuhl2`.
- **Kameras:** `totale`, `fenster`, `spalt` (Tele durch den Vorhangspalt auf das helle Fenster, dazu `vorhang(1, .12)`), `tisch`, `tassen`, `tuer`, `kette`, `tuerspalt`, `vonTuer` (aus dem Flur, dazu `tuer(1)`), `hinunter` (aus dem offenen Fenster in die Tiefe), `boden` (Scherben, dazu `tasse(2)`).
- Rechenzeit: 1,1 bis 1,6 s je Bild bei 1080 × 1920.

## 3. `nachbar`: Wohnung des Nachbarn, 12. Stock
Ursprung = Fußboden unter der Fenstermitte an der Außenkante der **Seitenfassade**, Fenster nach +x. Raum x −4,3 bis −0,3, z −2,3 bis 2,2, Höhe 2,5. In Weltmaße: + (0 / 33,6 / −7,6). Vor dem Fenster läuft der Sims weiter (Ankunft von +z).

- **Fenster:** 1,8 × 1,5 m, Brüstung 0,8, steht offen, Vorhänge wehen. **Tür zum Hausflur:** Wand x = −4,3, Mitte z = −1,6, geht nach innen auf (Band bei z = −1,15, Klinke bei z = −1,99).
- **Laufweg:** Sims (0,16 / 0) → Fensterbank → `amFenster` (−0,75 / 0) → über den runden Teppich (Mitte −2,2 / −0,15) → Tür (−3,75 / −1,6). Links von der Tür Anrichte mit Aquarium (z = −2,3), Sessel und Stehlampe in der Ecke x −0,7, z 1,9, Regal und Tisch an der Rück- und Südwand.
- **Schalter:** `fensterNachbar(l, r)` (voreingestellt 1 / .85), `wehVorhang(k)`, `wehen(k)` Schnee im Zimmer, `lampe(k)` **0 = Lampe aus**: nur noch Nachtlicht vom Fenster und das Aquarium, `aquarium(k)`, `tuer(k)`, `klinke(k)`, `flurlicht(k)`, `uhr(h, m)`.
- **Punkte:** `sims`, `fensterbank`, `amFenster`, `mitte`, `mutter`, `du`, `nachbar`, `taeter` (direkt vor dem Fenster), `vorTuer`, `hinterTuer`, `klinke`, `lampe`.
- **Kameras:** `totale`, `fenster`, `hinein` (vom Sims ins warme Zimmer), `nachbar` (Halbnah), `umriss` (Umriss vor dem Fenster, dazu `lampe(0)`), `tuer` (dazu `tuer(1)`), `lampe`, `aquarium`, `boden`.
- Rechenzeit: 1,5 bis 2,1 s je Bild bei 1080 × 1920.

## 4. `flur`: Hausflur im 12. Stock, und `kabine`: leere Aufzugkabine
**`flur`**, Ursprung = Fußboden vor der Mitte der Aufzugtür auf der Flurachse. x −0,95 bis 0,95, z −5 bis 3,1, Höhe 2,5. In Weltmaße: + (−5,45 / 33,6 / −8,2).

- **Türen:** Aufzug Wand x = −0,95, Mitte z = 0 (0,9 × 2,05 m, Kabine dahinter bis x = −2,6). Treppenhaus gegenüber, Wand x = 0,95, Mitte z = −2,6, geht zum Flur hin auf (Band bei z = −3,07); durch den Spalt der zufallenden Tür sieht man den Aufzug. Nachbar Wand x = 0,95, Mitte z = −1,0. Mutter am Ende z = 3,1, Mitte x = 0. Beide Wohnungstüren gehen vom Flur weg auf.
- **Laufweg Flucht:** Nachbartür (0,35 / −1,0) → am Aufzug vorbei gesehen → Treppenhaustür (0,35 / −2,6) → `inTreppe` (1,75 / −2,6). Täter: Nachbartür → `vorAufzug` → `inAufzug`.
- **Schalter:** `aufzug(k)` beide Türpaare, `anzeige(stock, richtung)` rote Ziffern außen und innen (1 bis 13, unter 1 = „E“, Richtung −1/0/1), `ruf(k)` Ruftaste leuchtet, `kabinenlicht(k)`, `knopfInnen(n)` leuchtender Knopf (0 = E, −1 = keiner), `beschlag(dunst, abdruck, lauf)`, `treppentuer(k)`, `mutterTuer(k)`, `nachbarTuer(k)`, `nachbarLicht(k)`, `licht(vorn, hinten)` zwei Leuchtröhren (Flackern).
- **Punkte:** `vorAufzug`, `inAufzug`, `taeter`, `vorTreppe`, `inTreppe`, `vorMutter`, `hinterMutter`, `vorNachbar`, `hinterNachbar`, `ruf`.
- **Kameras:** `totale`, `zurueck`, `aufzug`, `taeter` (in die offene Kabine, dazu `aufzug(1)`), `anzeige`, `spalt` (aus dem Treppenhaus durch die zufallende Tür, dazu `treppentuer(.4)`, `aufzug(.9)`; er steht am besten bei x −0,75 bis −1,2), `treppe`, `mutterTuer`, `nachbarTuer`.

**`kabine`**, Ursprung = Mitte der Türebene am Boden, Kabine nach −z: x −0,65 bis 0,65, z −1,67 bis −0,19, Höhe 2,2. Für Innenbilder, das geteilte Bild und „Er ist leer“.

- **Schalter:** `aufzug(k)`, `anzeige(stock, richtung)`, `knopfInnen(n)`, `beschlag(dunst, abdruck, lauf)`: Spiegel beschlägt, Handabdruck erscheint, Tropfen laufen; `kabinenlicht(k)`, `fahrt(t, k)` leichtes Zittern der Fahrt.
- **Punkte:** `mann`, `spiegel`, `tafel`, `vorTuer`. **Kameras:** `vorne` (von außen in die Kabine), `spiegel`, `abdruck`, `tafel`, `anzeigeInnen`, `anzeigeAussen` (für das geteilte Bild), `oben`.
- Der Spiegel zeigt ein gemaltes Spiegelbild der leeren Kabine; Figuren spiegeln sich nicht. Steht jemand davor, `beschlag(1)` setzen.
- Rechenzeit beide: 0,9 bis 1,1 s je Bild bei 1080 × 1920.

## 5. `treppenhaus`: Treppenhaus, Erdgeschoss bis 13
Ursprung = Mitte des Treppenauges, y = 0 ist das Erdgeschoss, Stockwerk n liegt bei y = 2,8 n (12. Stock = 33,6). Innen x −1,4 bis 1,4, z −2,3 bis 2,4, das Auge ist 50 cm breit und von 12 bis ganz unten offen.

- **Aufbau je Stockwerk:** Podest vor der Tür (z 1 bis 2,4), rechts (x > 0) acht Stufen hinunter nach −z, Zwischenpodest mit Glasbausteinen (z −2,3 bis −1), links (x < 0) acht Stufen weiter hinunter. Stufe 17,5 × 28,6 cm, Lauf 1,15 m breit. Große Stockwerkzahl links neben der Tür (x = −0,78, Mitte 1,72 m hoch), unten ein „E“.
- **Türen:** Mitte x = 0,55, z = 2,4, Stahltür mit Drahtglas, 0,95 m. Beweglich in 12, 7 und 0: `tuer(k, stock)` (Vorgabe Stock 12), geht zum Podest hin auf, dahinter der Hausflur quer, der Aufzug schräg gegenüber (3,15 / 4,3).
- **Laufweg:** `w.weg(u)` mit u = Stockwerk als Kommazahl; 12 = Podest 12, 11,5 = Zwischenpodest darunter, 11 = Podest 11. Abwärts laufen heißt u wird kleiner. Liefert `{ p, ry, stock, stufe }` (Mittellinie des Laufs, Laufrichtung). Ein Stockwerk sind rund 9,6 m Weg (`STOCKMETER()`). `w.boden(x, z, y)` gibt die Höhe der Stufe unter einem Fuß, `w.griff(u)` den Punkt auf dem Handlauf mit Richtung `{ p, d }` (Rohr Ø 4,2 cm), z. B. für die Hand auf dem Geländer.
- **Licht:** je Stockwerk eine Lampe, `licht(k)` alle zusammen, `lampeStock(n, k)` eine einzelne (Flackern, Ausfall). **`w.folge(p)` in jedem Bild mit der Hauptfigur oder dem Ort der Handlung rufen**, das Licht mit Schatten läuft dann mit.
- **Punkte:** `podest12`, `vorTuer12`, `hinterTuer12`, `podest7`, `unten`, `haustuerSeite`, `auge`, `zahl12`.
- **Kameras:** `oben`, `tuer`, `laufen` (hinter der Mutter die Treppe hinunter), `wende`, `verfolgt` (Blick zurück nach oben), `zahl`, `schacht` (von 12 in die Tiefe), `hinauf` (von unten bis oben), `hand` (Geländer schräg von unten), `unten`.
- Rechenzeit: 1,0 bis 1,3 s je Bild bei 1080 × 1920.

## 6. `halle`: Eingangshalle, Erdgeschoss
Gleicher Ursprung und gleiches Treppenhaus wie `treppenhaus` (Stockwerke 0 bis 9 sind gebaut, der Blick nach oben ist echt). Halle z 2,56 bis 8,2, x −4,2 bis 2,0, Höhe 2,55. Der Treppenlauf kommt bei (−0,8 / 1,6) unten an.

- **Haustür:** Wand z = 8,2, zweiflügelig aus Aluminium und Glas. Der bewegliche Flügel steht links (x −1,99 bis −0,92), geht nach **draußen** auf (Schild „DRÜCKEN“), Griffstange bei x = −1,08, Höhe 0,62 bis 1,56. Rechts daneben steht das feste Glas.
- **Türöffner:** Wand z = 8,2, x = −2,52, Knopf 1,09 m, Lämpchen 1,18 m hoch. **Aufzug:** Wand z = 2,56, Mitte x = −2,75.
- **Laufweg:** Treppenfuß → (−0,9 / 5,0) → Haustür (−1,45 / 7,65), Mutter am Öffner (−2,25 / 7,7) → `draussen` (−1,45 / 9,6). Der Täter kommt über die Treppe hinterher.
- **Schalter:** `tuer(k)`, `ruetteln(k, t)` klemmt und schlägt gegen den Rahmen (k = Kraft, t = Zeit), `oeffner(druck, gruen)` rotes oder grünes Lämpchen, `aufzug(k)` (grelles Licht fällt in die Halle), `anzeige(stock, richtung)`, `kabinenlicht(k)`, `beschlag(dunst, abdruck, lauf)`, `ruf(k)`, `hallenlicht(k)`, `treppenlicht(k)`, `licht(k)` alles, `lampeStock(n, k)`; dazu `weg(u)`, `boden(x, z, y)`, `griff(u)` wie im Treppenhaus.
- **Punkte:** `treppenfuss`, `mitte`, `vorTuer`, `mutterOeffner`, `oeffner`, `griff`, `vorAufzug`, `inKabine`, `handOben` (Geländer im 1. Stock), `draussen`.
- **Kameras:** `totale`, `tuer`, `oeffner`, `zurueck` (von der Haustür auf Aufzug und Treppe), `aufzug`, `kabine` („Er ist leer“, dazu `aufzug(1)`), `schacht` (senkrecht hinauf), `hand` (schräg hinauf zum Geländer), `treppe`, `draussen` (vom Weg in die Halle).
- Rechenzeit: 1,0 bis 1,4 s je Bild bei 1080 × 1920.

## 7. `strasse`: vor dem Haus im Schnee, mit Streifenwagen
**Weltmaße genau wie `hof`** (Haustür x = −13,6, z = 0, Hof nach +z). Was bisher auf `hof` gestellt ist, lässt sich ohne Umrechnen auf `strasse` umstellen (ohne Absenken, y = 0 ist der Boden). Unterschied: Boden, Hauswand bis 5,6 m, Haustür, Hecken und Klingeltafel sind echt beleuchtet und nehmen Schatten an; hinten steht derselbe Hof.

- **Boden:** echter Schnee x −25 bis −2,5, z 0 bis 15,5. Zugang x −14,8 bis −12,4 festgetreten, y = 0 bis 0,02. Schneewall am Bordstein z 3,1 bis 3,6 (bis 0,24 hoch, am Zugang offen), Fahrspuren z 4,5 / 5,9 / 7,1 / 8,5.
- **Haustür:** beweglicher Flügel x −14,69 bis −13,62, geht nach draußen auf: `tuer(k)`. Vordach bis z = 1,73, Unterkante 2,62. Dahinter die gemalte Halle (für Bilder in der Halle bitte `halle` nehmen).
- **Wagen:** steht auf (−10,9 / 11,6), gedreht um −1,25 (so wie bisher bei dir), die beiden geparkten Autos an der Stelle sind entfernt. `w.wagen` ist das Fahrzeug aus `streifenwagen-fenster.js` (nur für diesen Film: POLIZEI, reines Blaulicht, deutsches Kennzeichen „QX 12·4071“, das Kürzel QX gibt es nicht; `auto-mama.js` bleibt bei POLICE), `streife({ blau, licht, motor, tueren: { vl: .9 } })` setzt seine Werte, `zeit(t)` spielt Blaulicht ab. Das Blaulicht läuft über beide Fassaden, Bäume und Schnee. Ohne Blaulicht: `streife({ blau: 0 })`, ganz ohne Wagen: `w.wagen.g.visible = false` oder `baueFenster('strasse', { wagen: false })`. Schatten im Scheinwerferlicht: `{ scheinSchatten: true }`, kostet 0,3 s.
- **Weitere Schalter:** `tuerlicht(k)`, `hallenlicht(k)`, `treppeB(stock)`, `lichtB.setze(k)`.
- **Punkte:** `haustuer`, `vorTuer`, `weg`, `faellt`, `strasse`, `polizist`, `wagen`, `fahrertuer`, `klingel`, `gehwegLinks`, `gehwegRechts`.
- **Kameras:** `totale`, `haustuer`, `vonTuer` (aus der Haustür auf den Wagen), `wagen`, `hinauf` (Fassade hoch), `schnee` (flach über dem Boden), `oben` (steigende Schlusskamera), `gehweg`, `ruecken`.
- Rechenzeit: 1,3 bis 1,6 s ohne Figuren, mit zwei Figuren nah am Wagen rund 2,1 s je Bild bei 1080 × 1920. Der Ort braucht `streifenwagen-fenster.js` und `cc0/flaechen/` (liegen beide auf diesem Zweig).

## 8. `krankenhaus`: Krankenhauszimmer im vierten Stock
Ursprung = Boden unter der Fenstermitte, Zimmer nach −z: x −2,3 bis 2,3, z −5,0 bis −0,3, Höhe 2,7. In Weltmaße: + (−4 / 11,2 / 0). Der Blick hinaus ist also derselbe wie aus dem Wohnzimmer, nur im vierten Stock: das helle Fenster drüben liegt bei (1,6 / 1,55 / 30) auf Augenhöhe. Der Mann gegenüber steht auf (0,7 bis 2,5 / 0 / 31,0 bis 31,3), genau deine Plätze aus `hof4` + 4 in x.

- **Bett:** Kopf an der Wand x = −2,3, Mitte (−1,18 / −2,45), Fußende bei x = −0,13. Liegefläche 0,60 hoch, Kopf auf dem Kissen bei `kopf` (−1,88 / 0,74 / −2,45), Hüfte bei x −1,2, Füße bei x −0,3. Gitter an beiden Seiten, vorn oben. Die Bettdecke hat schon die Form eines Körpers von der Brust (x −1,6) bis zu den Füßen: es genügt, Kopf, Schultern und Arme der Mutter zu zeigen.
- **Liegende Figur (mit `fe-mutter` geprüft):** `w.hinlegen(figur, { augen, kopf, dreh })`. Erst die Figur wie stehend stellen (`ort: [0, 0, 0]`, kein `rumpf`, Arme `haengen`, `gesicht`), danach in jedem Bild `hinlegen` aufrufen. Es setzt Lage und Drehung, legt den Kopf auf das Kissen und streckt die Füße. Beim ersten Aufruf je Figur formen sich Decke und Kissen nach ihrem Körper (rund 0,1 s, danach gemerkt; `neu: true` misst neu, `w.bettLeer()` stellt das leere Bett her). `augen` 1 zu (Standard) bis 0 (Gesicht bleibt, wie `gesicht` es gesetzt hat), `kopf` Neigung zur Brust in Grad (27), `dreh` Kopf zur Seite in Grad. Gemessen an rund 1.700 Körperpunkten zu vier Zeiten im Atemzug: nichts sticht durch die Decke. Der Ort muss auf Höhe 0 stehen (`ab` = 0).
- **Tür:** Rückwand z = −5,0, Mitte x = 1,25 (1,1 breit), Band links, geht ins Zimmer auf; Drahtglasscheibe, dahinter heller Flur mit Stühlen. Polizist auf `polizist` (1,15 / −5,95), durch die Scheibe zu sehen.
- **Uhr:** Wand x = 2,3 bei z −2,45, 2,02 hoch, steht auf 5:12. **Stuhl:** (0,42 / −1,62). **Heizkörper** unter dem Fenster bis z −0,45.
- **Schalter:** `decke(k)` 0 flach, 1 jemand liegt darunter; atmet mit `zeit(t)`. `puls(schläge)` Takt am Monitor (sonst 58), `lese(k)` warme Leselampe, `raumlicht(k)` Deckenlicht (sonst aus), `flurlicht(k)`, `tuer(k)`, `vorhang(l, r)` 0 offen, `fenster(l, r)`, `lichtB.setze(licht, vorhang)` das Fenster gegenüber.
- **Punkte:** `kopf`, `liegeHuefte`, `liegeFuss`, `amBett`, `stuhl` (Sitzhöhe), `amFenster`, `tuer`, `polizist`, `uhr`, `fensterMitte`, `hellesFenster`, `taeterB`.
- **Kameras:** `totale` (von der Tür), `bett`, `gesicht`, `uhr`, `monitor`, `fenster` (ein helles Fenster drüben), `hinaus`, `fensterNah` (Tele auf das helle Fenster), `tuer`, `flur` (dazu `tuer(.9)`), `vonOben`.
- Rechenzeit: 1,4 bis 1,7 s je Bild bei 1080 × 1920.
