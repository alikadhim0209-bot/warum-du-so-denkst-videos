# Code-Prüfung zum Bauplan v2 (aceleben01)

Stand 25.12.2026, 19:25 Uhr. Paket „code_pruefung“. Diese Datei baut nichts. Sie prüft den Bauplan am echten Code.

- Alle Pfade ohne Anfang sind ab `anime_tusche_plus/code/` gemeint. `F/` heißt `film/aceleben01/`, `R/` heißt `film/ruffyleben01/szenen/` (das Vorbild).
- „Zeile“ meint die Zeile in der Datei, Stand heute.
- Gerendert wurde jedes Bild einzeln und angesehen. Die Bilder liegen in `ausgabe/aceleben01/code_pruefung/`.
- Die Zeiten kommen aus `F/daten/zeiten.json`. Das ist noch die Schätzung (`geschaetzt: true`). Mit der echten Stimme ändern sich alle Sekunden, die Haken bleiben richtig.

## 0. Das Wichtigste zuerst

| Nr | Abweichung | Was tun |
|---|---|---|
| 1 | **Es gibt keinen harten Schnitt zwischen zwei Szenen.** Eine Szene ohne `ein` bekommt den Übergang `iris` (0,6 s, Kreis aus der Bildmitte, halb vor und halb nach der Grenze). | Jede Szene bekommt ein `ein`. Für die Kurzteile getrennt rendern (`o=nur:A,B,C`, `o=nur:D,E,F`, `o=nur:G,H,I`), dann gibt es an den Teilgrenzen keinen Übergang. |
| 2 | **`vordergrund` dauert 0,75 s**, nicht 0,9 s. Er beginnt 0,375 s vor der Grenze. | Für D01 und G01 `dauer: 0.9` schreiben, dann stimmt „0,45 s vor der Grenze“. |
| 3 | **Die Hilfsdateien des Vorbilds fehlen im Film.** `zeigeOrt`, `stelle`, `zeig`, `nur`, `fange`, `schattenFigur`, `kette`, `schelle`, `erstelleAceHut`, `erstelleZeitungAce` gibt es nur in `R/hilf_*.js`. | Eine eigene Hilfsdatei des Films anlegen und die Funktionen dort neu schreiben (Abschnitt 7). Nicht aus ruffyleben01 importieren. |
| 4 | **`treppe_grab.js`, Teil `grab`: Boden ist 400**, nicht 300. | I06: `y: ort.boden` nehmen, nie eine feste Zahl. |
| 5 | **`wueste.js` ohne `teil`: Boden 380, Breite 1700, kein Anker `mitte`.** | G02: `legeOrt(b, baueWueste, {})`, Figuren auf `y: 380`, Anker `boden_mitte`. |
| 6 | **Zelle (`gefaengnis.js`): ein gemalter Gefangener steht fest bei x = 1050.** Er lässt sich nicht allein abschalten. | H01: Garp auf x ≈ 1050 stellen (deckt ihn ganz, Bild `zelle_garp_rechts.png`) oder die Kamera links von x = 950 halten. |
| 7 | **`klippe(b)` hat eine feste Besetzung** (Ace als Kind von hinten, Ruffy sitzt und weint) und eine eigene Welt, nicht `corvo_berg` `klippe`. | A02, B02 und C05 mit EINER eigenen Funktion auf `corvo_berg`, `teil: 'klippe'` bauen. Schattenriss geht (Bild `klippe_ort_ace_garp.png`). |
| 8 | **Es gibt kein rundes Erinnerungsbild.** Bild 16 in Heft 03 ist ein Standbild aus dem Übergang `zoomPunkt`. | H02, I06: zweiten Ort mit `legeOrt` laden, hart umschalten, `vignette(b)` darüber (Bild `erinnerung_2.png`). |
| 9 | **`zoomBild` ohne `rechteck` zoomt in die Bildmitte** (Rechteck 360 breit). | I07: `ein: { art: 'zoomBild', rechteck: (alt) => alt.schale() }`, I06 gibt `schale()` zurück. |
| 10 | **`erstelleTeufelsfrucht` hat keine Farbe** (fest lila). **`erstelleZeitung` und `zeitungsBild` zeigen fest Ruffys Steckbrief.** | D1 (dunkle Frucht) und Aces Steckbrief sind neue Dinge. Vorlage für den Steckbrief: `R/hilf_IJ.js`, Zeile 157. |
| 11 | **`handAufsicht` zeigt nur eine Hand.** | G02: Aces Hand in der Szene dazubauen oder die Übergabe wie im Vorbild im Halbbild zeigen und danach die Hand von oben. |
| 12 | **Die Helfer in `hilf_brueder_plus.js` zeichnen nur in eine Figur oder ein Ding** (erster Wert ist der Zeichner `T`). | S2, S3, Schalen am Grab: als eigenes Ding mit `huelle()` aus `/flach2d/wesen_plus.js` bauen, darin die Helfer rufen. |
| 13 | **`erstelleFass` zeichnet immer einen weißen Schaumring.** | F01 (Thatch trägt ein Fass): eigenes Fass als Ding bauen. |
| 14 | **Übergang `mantel` ist fest dunkelgrün.** Er sieht anders aus als `rauch` (grau, mit Löchern). | G03 → H01 geht. Wer keinen grünen Stoff vor dem Gefängnis will, nimmt `blinzeln`. |
| 15 | **Wort-Haken: alle 187 werden gefunden.** Kein Haken fällt auf den Satzanfang. | Nichts ändern. `k` ist bei S60 „auf“ und S118 „Seite“ nicht nötig (Standard 1). |

## 1. So wurde geprüft

- Gelesen: `BAUPLAN.md` ganz, `orte_neu.md` (Abschnitte 7 bis 9, 13, 14), `figuren_neu.md` (Abschnitt 18, Abgleich), `F/motor/LIESMICH_PLUS.md`, `F/motor/LIESMICH.md`, `F/motor/zeit.js`, `F/motor/uebergang.js`, `F/motor/buehne2d.js`, `F/szene.js`, `F/szenen/hilf_plus.js`, `F/szenen/hilf_faeden.js`, die Köpfe aller genannten Orte und Figuren, `flach2d/dinge_plus.js`, `flach2d/schiffe_plus.js`, `flach2d/hilf_brueder_plus.js`, die Vorlage-Szenen in `R/abschnitt_C.js`, `_F.js`, `_J.js`, `_M.js`, `_P.js`.
- Eigene Prüfstände (nur diese zwei Dateien sind neu im Code):
  - `F/szenen/_pruef_ueb.js` für Übergänge.
  - `F/szenen/_pruef_orte.js` für Orte, Figuren, Fäden und Dinge.
- Wort-Haken: Node-Skript, das die Tabellen in `BAUPLAN.md` liest und `wortInfo()` genau nachbaut. Gegenprobe im Browser (Bild `wort.png`, Konsole).
- 65 Einzelbilder gerendert, alle angesehen. Die Konsole des Browsers zeigte keine Warnung und keinen Fehler aus dem Film (nur 403-Zeilen des Proxys für Chromes eigene Hintergrund-Anfragen, die sind harmlos).

Aufruf der Prüfstände:

```
cd anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
node render/render.mjs film/aceleben01 --bild 107 --param "o=test:pruef_ueb;ohneut:1;q:PREVIEW" --aus ausgabe/aceleben01/code_pruefung/x.png
node render/render.mjs film/aceleben01 --bild 60 --param "o=test:pruef_orte;ohneut:1;q:PREVIEW;fall:zelle;gx:1050;ax:620;jx:250" --aus ausgabe/aceleben01/code_pruefung/y.png
```

Fälle in `_pruef_orte.js`: `klippefaden`, `klippeort` (`zwei:1` = mit Garp, `sil:0` = in Farbe), `zelle` (`ax`, `jx`, `gx`, `kx`, `ky`, `zoom`), `grab`, `wueste`, `hand` (`zu:glimmt`), `schuppen` (`zwei:1` = innen), `meerboot`, `aceliegen`, `ruffy17`, `kinder`, `sitzen`, `erinnerung` (`zwei:1`), `tagnacht` (`zwei:1`), `steckbrief`, `dinge`, `wort`, `ort` (`ort:hafen|arena|marine|corvo|meer|zelle|wueste`, `teil`, `zeit`, `stock`, `anker`, `fig:kind|marine|bandit|keine`, `nr`, `pose`, `ohnewaffe:1`, `ms`, `kx`, `ky`, `zoom`).

## 2. Die 15 Punkte aus Bauplan 7b

### Punkt 1: Mehrere Orte oder Ansichten in einer Szene. Tag und Nacht in einer Szene

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Mehrere `legeOrt` in einer Szene gehen. Das Vorbild macht es so. Je Bild wird ein Ort sichtbar geschaltet. | `R/abschnitt_C.js` 41–64 (Hafen und Berg), 149–165 (fünf Teile von `corvo_berg`), 287–304 (Schuppen `innen` und `schatten`). `R/hilf_AB.js` 13 (`zeigeOrt`). Eigene Probe: `erinnerung_1.png`, `erinnerung_2.png`. | In `baue(b)`: `const a = legeOrt(b, baueX, {...}), c = legeOrt(b, baueY, {...});`. In `zeichne(t)`: `zeigeOrt(a, t < tWechsel); zeigeOrt(c, t >= tWechsel);` und nur den sichtbaren Ort mit `ort.zeichne(t)` zeichnen. Figuren, die nur zu einem Ort gehören, mit ausschalten (`fig.wurzel.visible`, `fig.schatten.visible`). |
| `zeigeOrt` gibt es im Film nicht. | `F/szenen/` hat nur `hilf_plus.js` und `hilf_faeden.js`. | In die Hilfsdatei des Films schreiben (Abschnitt 7). |
| Teil-Szenen mit Buchstaben gibt es im Vorbild auch (A04b, F05b, H04b, N02b). Zwischen ihnen läuft dann aber ein Übergang. | `R/abschnitt_F.js` 405 (`F05b`, `ein: schub runter`). | Nur nehmen, wenn an der Stelle ein Übergang gewollt ist. Die IDs im Bauplan (A01 … I07) haben keine Teil-Szenen. |
| Tag und Nacht in einer Szene: Bei den vorhandenen Orten gibt es keinen einheitlichen Schalter. `meer.js` hat nur ein festes `zeit`. | `F/orte/meer.js` 1 und 25. Andere Orte haben eigene Schalter: `kuchen_insel.js` 571 (`zyklus`), `rusukaina.js` 22 (`wechsel`), `sunny_deck.js` 30 (`sonne`), `t3_insel.js` 7 (`aufgang`). | Sicherer Weg, der überall geht: denselben Ort zweimal laden, mit `zeit: 'abend'` und `zeit: 'nacht'`, und umschalten. Probe: `tagnacht_1.png`, `tagnacht_2.png`. E01, F02 (N4) und D03 (N6) sind neue Orte: dort gilt, was der Ort-Helfer in den Kopf seiner Datei schreibt (`nacht: [t0, t1]`, `zyklus`). Am Kopf der fertigen Datei nachlesen. |

### Punkt 2: Teilgrenzen. Szene ohne `ein`, Lage und Länge des Übergangs

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Fehlt `ein`, nimmt der Motor `iris`. Es gibt keine Art „Schnitt“. | `F/motor/uebergang.js` 30–37 (Zeile 32: `d.art ?? 'iris'`). Bilder `ueb_ohne_ein_a.png` (0,15 s vor der Grenze: kleiner Kreis in der Bildmitte), `_b` (an der Grenze), `_c` (0,12 s danach). | Jede Szene außer A01 bekommt ein `ein` aus der Tabelle. |
| Länge: `zoomPunkt` 0,8 · `zoomBild` 0,85 · `klinge` 0,65 · `vordergrund` 0,75 · `iris` 0,6 · `schub` 0,5 · `wirbel` 0,85 · `blinzeln` 0,5 · `reissschwenk` 0,45 s. Erlaubt sind 0,4 bis 0,9 s. Dazu höchstens 80 % der kürzeren Nachbarszene. | `uebergang.js` 26 und 34. `F/szene.js` 41. | Andere Länge mit `dauer:` im `ein`. |
| Lage: `lage: 'mitte'` (Standard) = halb vor, halb nach der Grenze. `lage: 'anfang'` = beginnt an der Grenze. | `uebergang.js` 35 und 39. | D01 und G01 im Langvideo: `ein: { art: 'vordergrund', sorte: 'welle', dauer: 0.9 }`. Dann beginnt die Welle 0,45 s vor der Grenze, also in der Pause nach Satz 44 und 88 (die Pause ist in `zeiten.json` schon 1,0 s). Bilder `ueb_welle09_vor.png` (noch frei), `ueb_welle09_a.png` (erste Spritzer), `ueb_welle09_b.png` (0,29 s vor der Grenze: die Welle steht am linken Rand). |
| Einen Übergang gibt es nur, wenn die Szene davor geladen ist und genau an der Grenze endet. Die erste geladene Szene hat nie einen. | `F/szene.js` 36–43. | Kurzteile ohne Übergang: `o=nur:A,B,C` (C06 läuft bis Bild 3784 ohne Übergang), `o=nur:D,E,F` (D01 beginnt bei Bild 3785 sofort), `o=nur:G,H,I` (G01 beginnt bei Bild 7531 sofort). Die Zeit bleibt die Filmzeit. |
| Während des Übergangs werden beide Szenen gezeichnet. Die alte Szene bekommt Zeiten nach ihrem Ende, die neue Zeiten vor ihrem Anfang (je bis 0,45 s). | `F/szene.js` 45 und 93–111. | Jede Szene muss vor ihrem ersten Haken und nach ihrem letzten Haken ein gültiges Bild zeichnen. Keine Rechnung, die außerhalb der Szene bricht. |
| G01 ist nur 2,2 s lang. Mit `welle` 0,9 s vorn und `wirbel` 0,85 s hinten bleiben 1,3 s freies Bild. | Zeiten in Abschnitt 5. | So lassen oder G02 mit `dauer: 0.6` beginnen. |

### Punkt 3: `wort()`

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| `wort(n, 'text', k)` nimmt das k-te Wort, das mit dem Text **beginnt**. Vorher werden Großbuchstaben klein und alle Zeichen außer a–z, 0–9, ä, ö, ü, ß entfernt. | `F/motor/zeit.js` 42 (`nurWort`), 90–99. | Haken wie in der Tabelle schreiben. |
| Anführungszeichen vor dem Wort stören nicht. S48 „Feuerfaust“ wird gefunden (das Wort steht als `„Feuerfaust` in den Daten). | Skript und Browser: 138,196 s. Bild `wort.png`. | `wort(48, 'Feuerfaust')`. |
| S60 „auf“ steht zweimal im Satz. `k` = 1 nimmt das erste (167,962 s). `k` = 2 wäre 168,862 s. S118 „Seite“ steht zweimal. `k` = 1 nimmt das erste (329,820 s). `k` = 2 wäre 330,318 s. | Browser-Konsole, Bild `wort.png`. | `wort(60, 'auf')` und `wort(118, 'Seite')`, ohne `k`. |
| Kurze Haken „Du“ (S17, S35, S44, S69, S101, S112, S130), „und“ (S33), „Wir“ (S73) treffen genau ein Wort. S45 „Spade“ trifft „Spade-Piraten.“ | Skript. | So lassen. |
| Achtung, stille Falle: Ist `k` größer als die Zahl der Treffer, nimmt `wort()` ohne Warnung das **erste** Wort, das den Text enthält. Eine Warnung kommt nur, wenn gar nichts passt. | `zeit.js` 93–95. | `k` nur setzen, wenn es das Wort wirklich so oft gibt. Die Konsole lesen. |
| Sprechsätze: `zitat(n)` gibt es. Alle 15 Sätze mit „S n →“ haben einen Sprecher in `zeiten.json`. Dazu Satz 4 (`mann`), den der Bauplan mit einem Wort-Haken führt. | `zeit.js` 118. | Satz 4 („Der dürfte gar nicht leben!“): Der Mann spricht, sein Mund bewegt sich. |

### Punkt 4: Startbild und Klippe als eigene Funktionen

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| `startbild(b)` zeigt Ruffy als Kind mit Messer am Bug der Red Force. Für Ace nicht zu brauchen. | `F/szenen/hilf_faeden.js` 57. Bild `startbild_faden.png`. | Eigene Funktion in der Hilfsdatei des Films, z. B. `startbildAce(b)`. Sie baut Ort N1, Ace als Kind (`rohr: true`, Pose `rohr_schulter`), drei Hafenpiraten, das Fass mit dem Zeichen. A01 und I07 rufen dieselbe Funktion mit derselben Kamera. |
| `klippe(b)` kann die Besetzung **nicht** wechseln. Sie baut immer Ace als Kind (Hinterkopf) und Ruffy als Kind (sitzt, Hut, weint). Die Welt ist selbst gezeichnet (Boden 520), nicht `corvo_berg`. | `hilf_faeden.js` 193–250. Bild `klippe_faden.png`. | Für C05 passt das Bild inhaltlich. Es sieht aber anders aus als `corvo_berg`, `teil: 'klippe'` (andere Farben, anderer Fels). Für den Faden „gleiche Einstellung“ müssen A02, B02 und C05 aus EINER Funktion kommen. Empfehlung: eigene Funktion `klippeAce(b, { wer })` auf `corvo_berg` `klippe`. |
| Kleiner Bildfehler in `klippe(b)`: unten rechts neben dem Fels bleibt eine helle Ecke frei (Papier). | Bild `klippe_faden.png`, rechte untere Ecke. | Ein Grund mehr für die eigene Funktion. Wer `klippe(b)` doch nimmt, schneidet die Ecke mit der Kamera weg. |
| `klippe(b, { figuren: false })` gibt nur die Welt. `platzAce` und `platzRuffy` sind da, `sitzY` ist dann aber leer (kleiner Fehler). | `hilf_faeden.js` 250 (`sitzY: sitz?.sitzY`). | Nicht darauf bauen. |
| Schattenriss geht: Alle Farben einer Figur lassen sich je Bild auf einen dunklen Ton ziehen. | `R/hilf_IJ.js` 198 (`schattenFigur`). Eigene Probe in `_pruef_orte.js` (`schattenriss`). Bilder `klippe_ort_ace.png`, `klippe_ort_ace_garp.png`. | In die Hilfsdatei des Films schreiben (Abschnitt 7). Je Bild **nach** `fertig(fig)` rufen. Ort: `legeOrt(b, baueCorvo, { teil: 'klippe' })`, Boden 400, Anker `rand` [540, 400], Kamera `x: 540, y: 920, zoom: 1`. Ace als Kind Maßstab 0,42 bei x = 430. Garp Maßstab 0,36 bei x = 730. |

### Punkt 5: Rundes Erinnerungsbild (H02, I06)

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Es gibt keine Funktion dafür, weder im Film noch im Vorbild. Das runde Bild in Heft 03 (Bild 16) ist ein Standbild aus dem Übergang von P03 nach P04. | `R/abschnitt_P.js` 306 (`ein: { art: 'zoomPunkt', … }`). Suche nach „rund“, „Erinnerung“, „kreis“ in `R/` und `F/` ohne Treffer. | Kein rundes Bild planen. |
| Einen zweiten Ort in einem Kreis zeichnen geht mit den vorhandenen Mitteln nicht. Jede Ebene leert die Schablone für sich. | `F/motor/buehne2d.js` 5–7, 27–39, 61–68. | Ersatz 1 (geprüft): Erinnerung als kurzes Vollbild. Zweiten Ort laden, hart umschalten, `vignette(b, { innen: 260, aussen: 900 })` mit `k = 1` und Mitte auf dem Kopf der Figur. So macht es auch das Vorbild in P03 („Blitz-Erinnerungen“, je 0,4 s). Bilder `erinnerung_1.png`, `erinnerung_2.png`. Ersatz 2 (nicht geprüft): ein eigenes Ding mit `huelle()`, das ein kleines gemaltes Bild in einem Kreis zeichnet (`T.clip` schneidet Formen an einer Grundform ab). Eine ganze Figur lässt sich so nicht beschneiden. |

### Punkt 6: `zoomBild` (I07: Schale aus I06)

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| `zoomBild` braucht `rechteck: [xMitte, yMitte, breite]` in Bild-Pixeln der **alten** Szene (y nach oben, 9:16). Ohne Angabe gilt `[540, 960, 360]`, also die Bildmitte. | `F/motor/uebergang.js` 297. Bilder `ueb_zoombild_ohne_b.png` (Mitte) und `ueb_zoombild_schale_b.png` (auf die Schale). | I06 gibt in `baue` zurück: `schale: () => { const p = b.zuBild(sx, sy); return [p[0], p[1], 230]; }`. I07 schreibt `ein: { art: 'zoomBild', rechteck: (alt) => alt?.schale?.() ?? [540, 700, 260] }`. |
| `rechteck` und `punkt` dürfen Funktionen sein. Sie bekommen das Rückgabe-Objekt der alten und der neuen Szene (mit `.b` = deren Bühne). | `F/szene.js` 94 und 104. | Wie oben. Gleiches Muster für `zoomPunkt` in B05 (Ritze), F02 (Teachs Auge), I03 (Zettel) und für `iris` in B02 (Sonne), E03 (Sitz): die alte Szene gibt eine Funktion zurück, z. B. `auge: () => b.zuBild(x, y)`. |

### Punkt 7: Ruffy mit 17. Steckbrief mit Ace

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| G02: Das Vorbild nimmt in F05 `erstelleRuffy17x` (Maßstab 0,46) und Ace mit `hut: true` (0,46) in `wueste.js`, `teil: 'oase'`. Die Karte ist `erstelleVivreCard` als Ding, `halten(ace, 'R', card.halter)`, danach `halten(ruffy, 'L', …)`. | `R/abschnitt_F.js` 335–386. | G02 genauso. Achtung: Aces Pose `zettel_geben` zeichnet schon selbst einen Zettel. Dann kein zweites Ding dazu (Bild `wueste.png` zeigt beide Zettel, das ist der Fehler). Entweder Pose mit eigenem Zettel oder `stehen` mit `greifen` und Ding. |
| H03 bis I04: Das Vorbild nimmt in J04 bis J09 `erstelleRuffy17x` mit `verband: true`, Maßstab 0,3 in Marineford. | `R/abschnitt_J.js` 41 (`RV`), 43 (`MR = 0.3`). | Gleiche Figur, `verband: true`. |
| Hut-Zustand: `erstelleRuffy17x({ hut, verband })`. Je Bild `fig.zustand.hut = true/false`. Der liegende Hut ist ein eigenes Ding (`erstelleStrohhut`). | `flach2d/figur_ruffy17x_plus.js` 77. `R/abschnitt_J.js` 749. Bild `ruffy17.png`. | H03 bis I02: Hut auf. I03 und I04: nach Bauplan. Liegt der Hut am Boden: `ding(b, erstelleStrohhut, …)` und `ruffy.zustand.hut = false`. |
| Steckbrief mit Ace: `erstelleZeitung` und `zeitungsBild` zeigen fest „WANTED · MONKEY D LUFFY · 3000000000“ mit Ruffys Gesicht. Nur `zustand.rot`. | `flach2d/dinge_plus.js` 149. `hilf_faeden.js` 349. Bild `steckbrief.png`. | Neues Ding bauen. Vorlage: `erstelleZeitungAce` in `R/hilf_IJ.js` 157 (Blatt mit Strichschrift und leerem Fotorahmen, die Figur steht davor). Text und Zahl für D01 anpassen. Kein echtes Logo. |

### Punkt 8: Was `figur_ace_plus.js` kann

| Gebraucht | Befund | Beleg | Was tun |
|---|---|---|---|
| Hut | Option `hut` (Standard an). Je Bild `ace.zustand.hutAn = 0/1`. Mit `ketten: true` gibt es keinen Hut. | `flach2d/figur_ace_plus.js` 8, 83. `R/abschnitt_J.js` 108, 496. Bild `ace_liegen.png`. | C06: `hut: true` bauen und `hutAn = 0`, oder gleich `hut: false`. G03: `hutAn` an einem Wort auf 0, dazu Hut als Ding (D8). |
| Ketten | Option `ketten: true`, Pose `knien_ketten`. Die Ketten gehören zur Figur. | Zeile 8. `R/abschnitt_J.js` 195, 384. Bild `zelle_garp_rechts.png`. | H01 bis H04: `mitGewicht(ace, 1, () => ace.pose('knien_ketten'), { fuesse: false })`. |
| Liegen | Geht mit `liegen(fig, k, { richtung })`. Flach, Beine in Körperrichtung, Arme am Körper. | `F/motor/bewegung_plus.js` 412. Bild `ace_liegen.png`. | D04, E01, I04. Hinlegen als Folge: `hinfallen(fig, t, t0)` (Zeile 430). |
| Aufsetzen | Eine Pose „aufsetzen“ gibt es nicht. `aufstehen(fig, t, t0)` geht vom Liegen über ein Knie zum Stehen. | `bewegung_plus.js` 442. | Aufsetzen = `aufstehen` bis zur Hälfte (Figur kniet auf einem Knie) und dort halten. Sitzen am Boden gibt es nicht fertig. |
| Nass mit Decke | Gibt es nicht. | Zustände in Zeile 8 und im Zustand-Objekt. | E02: Decke als eigenes Kleinteil über die Schultern (eigene Ebene vor der Figur). „Nass“ über Tropfen (`R/hilf_N.js` 96 `nassTropfen` als Vorlage). |
| Rucksack | Gibt es nicht. | wie oben. | F03: D7 als Ding, am Rücken nicht zu sehen (nur Vorderansicht). Riemen oder das Ding in der Hand zeigen. |
| Posen | `stehen`, `hut_tippen`, `zettel_geben`, `knien_ketten`, `dazwischen`, `sinken`. Gesichter: `standard` (Grinsen), `ernst`, `traurig`, `lachen`, `laecheln_traenen`. Zustand: `flammen`, `flammenT`, `halt.L/R = 'zettel'`, `traenen`. | Datei-Kopf und POSEN. | Aces Standardgesicht grinst. In ernsten Szenen immer `gefuehl(ace, 'ernst')` setzen. |

### Punkt 9: Spalte „Vorlage“ und I05

| Szene | Vorlage | Stimmt? | Was die Vorlage hergibt |
|---|---|---|---|
| B05 | C04 (`R/abschnitt_C.js` 283) | ja | Schuppen `innen` mit `bruch` und `schatten`, drei Hafenpiraten (`nr` 0, 1, 2), Sabo. |
| C04 | C06 (458) | ja | `meer.js` `zeit: 'abend', stadt: true`, Sabo im `erstelleSaboBoot` (beide Maßstab 0,42), `erstelleAdelsschiff` (0,42, `wasser: 0`). |
| G02 | F05, F05b (`R/abschnitt_F.js` 335, 405) | ja | Übergabe der Karte, danach `handAufsicht(b, { boden: 'sand' })`. |
| H01 | J02 (`R/abschnitt_J.js` 133) | nur der Ort | J02 zeigt die Zelle leer. Ace sitzt dort nicht in der Zelle. Der Aufruf `legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau' })` stimmt. |
| H02 | J04 (286) | ja | `marineford.js` `teil: 'geruest'`, Ace `ketten: true`, Garp Maßstab 0,3 daneben. |
| I01–I04 | J06–J09 (361, 426, 544, 682) | ja | Schlüssel, Akainu im Gegenlicht (`wer: 'akainu'`, Maßstab 0,4), Ace dazwischen, Umarmung, Zettel verbrennt. Kein Blut, keine Wunde. |
| I05 | M04 (`R/abschnitt_M.js` 227) | **ja, M04 ist die Szene mit der Feuerfrucht** | `dressrosa.js` `teil: 'arena'`, Sabo Maßstab 0,46, `erstelleFeuerfrucht` als Ding (0,4). |

### Punkt 10: Zelle, Meer, N3

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Zelle: Es gibt zwei Fackeln (x = 200 und x = 1300, y = 800). | `F/orte/gefaengnis.js` 108. Bild `zelle.png`. | Für H01 als bewegtes Licht nutzen. |
| Der Anker `gitter` [1400, 400] ist das Zellengitter rechts (x 1400 bis 2700), nicht das Fenster. Das Fenster liegt bei [540, 1280], 320 × 220, mit Lichtkegel. | Zeilen 97, 98 (Fenster und Licht), 107 (Gitter). | Fenster über feste Zahlen ansprechen. |
| Platz: Die Zelle ist 1400 breit (x 0 bis 1400). Drei Figuren passen. Maßstab 0,36: Garp x = 1050, Ace x = 620, Jinbe x = 250, Kamera `x: 640, y: 1020, zoom: 0.85`. | Bild `zelle_garp_rechts.png`. | So stellen. Ace kniet und ist dann klein neben den zwei Riesen. Für „Hauptfigur 45–65 %“ auf Ace schneiden. |
| Ein gemalter Gefangener steht fest bei x = 1050. Er liegt auf Ebene 32 zusammen mit Pritsche, Eimer, Ketten. Allein abschalten geht nicht. | Zeilen 104–106. Bild `zelle.png` (er schaut hinter Garp hervor), `zelle_jinbe_rechts.png` (seine Beine zwischen Jinbes Beinen). | Garp mit dem langen Mantel auf x ≈ 1050 stellen oder die Kamera links halten (Bildrand rechts unter x = 950). Wunsch an den Ort-Chat: Option `gefangener: false`. |
| `stock: 'blau'` gibt es. Standard für die Zelle ist `'rot'`. | Zeile 17. | Immer `stock: 'blau'` schreiben. |
| `meer.js` ist 2000 breit, Boden (Wasserlinie) 330. | `F/orte/meer.js` 25. | Keine echte Mitfahrt. Das Boot bleibt in der Bildmitte, die Wellen tragen die Fahrt (so steht es auch im Bauplan). |
| `mehr.bootY` heißt am Ort `ort.bootY(t)` und `ort.bootRot(t)`. Es gibt sie nur mit `boot: true`. Dann zeichnet der Ort selbst ein Ruderboot in zwei Schichten (Ebene 56 hinten, 70 vorn). | `F/orte/o1b_meer_teile.js` 89–102. Bild `meer_boot.png`. | C06: `legeOrt(b, baueMeer, { zeit: 'tag', boot: true })`, Ace auf Ebene 62, `y: 372 + ort.bootY(t)`, `ace.wurzel.rotation.z = ort.bootRot(t)`. Für ein eigenes Boot (S2) die zwei Zeilen als Formel abschreiben: `Y = sin(t·1,3)·7`, `ROT = sin(t·1,1 + 0,5)·0,035`. |
| Regen und Gischt gibt es nur mit `zeit: 'sturm'`. Einen Blitz hat der Ort nicht. | `meer.js` 66–70. | F04: Blitz in der Szene dazusetzen (dünn, fern, nie Weißbild). |
| N3 „Abend ohne Feuer“: `muellberg_schuppen.js` hat keine Außenansicht. N3 ist ein neuer Ort (`F/orte/muellberg_brand.js` entsteht gerade). | `F/orte/muellberg_schuppen.js` 16. | Am Kopf von `muellberg_brand.js` nachlesen, sobald der Ort fertig gemeldet ist. |

### Punkt 11: Dunkle Frucht. Markenzeichen auf der Kiste

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| `erstelleTeufelsfrucht` hat **keine** Farboption. Sie ist fest lila (0x8a4ab0) mit Wirbeln. Zustand nur `rot`. | `flach2d/dinge_plus.js` 51–52. Bild `dinge.png`. | D1 ist ein neues Ding. Form wie die Frucht, dunkles Violett bis Schwarz. |
| Die Kiste in `lamb_deck.js` trägt `art: 'gemalt'`, 110 breit, Farbe 0xf4ecd6, `grund` 0xc89a64. | `F/orte/lamb_deck.js` 172. | E01: `zeichen(b, { art: 'gemalt', x, y, breite: 110, farbe: 0xf4ecd6, grund: <Farbe der Kiste>, dreh: -0.02 })` an die Schicht der Kiste hängen. |
| Arten von `zeichen`: `geschnitzt` (Standard), `graviert`, `gebrannt`, `gestickt`, `gemalt`. | `F/motor/markenzeichen2d.js` 87–118. | A01 `gebrannt` (Beispiel `F/orte/redforce_deck.js` 154), B01 `geschnitzt` (Beispiel `F/orte/kneipe_fuschia.js` 71), E01 `gemalt`. |

### Punkt 12

Siehe Abschnitt 3 (`orte_neu.md`, Punkte 15–27) und Abschnitt 4 (`figuren_neu.md`, Punkte 11–19).

### Punkt 13: Takt

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Der Messmodus ist da: `o=mess:von-bis-schritt` mit `--bild n --bericht datei`. Er misst Kopf- und Figurenrahmen je Bild. | `F/szene.js` 124–126. | Nach dem Bau jeder Szene laufen lassen. |
| Stehzeiten nach der Schätzung (aus den Haken gerechnet, Abschnitt 5.3): Über 3 s liegt nur H01 („angekettet“ bis „Neben“, 3,20 s). C06 steht am Ende 3,35 s (Nachlauf, gewollt). | Skript. | H01: ein Bild dazwischen an ein Wort von Satz 103 hängen (z. B. Punch-in auf die Schellen). |
| Die im Bauplan genannten Stellen: A03 „findet“ bis „Namen“ 2,93 s (Bauplan: 3,1). D03 Anfang bis „Jinbe“ 2,69 s. D02 Anfang bis „Platz“ 1,67 s. H01 Anfang bis „Marine“ 1,53 s. I04 Anfang bis „Antwort“ 1,36 s. I03 Anfang bis „Knie“ 1,80 s. | Skript. | Stimmt mit dem Bauplan überein bis auf A03 (etwas kürzer). |
| Totalen: A02 „Roger“ bis „stirbt“ **1,74 s** (Bauplan: 1,6). C03 „brennt“ bis „und“ 1,09 s. H03 „taucht“ bis „ganzen“ 1,37 s. | Skript. | A02: Die Himmel-Totale liegt über 1,5 s. Schnitt an ein früheres Wort von Satz 7 hängen. |
| Mit der echten Stimme (im Vorbild ein Drittel langsamer) werden alle Lücken ab 2,3 s zu über 3 s. Das sind 31 Stellen (Liste in 5.3). | Skript. | Schon beim Bau an diesen Stellen ein zweites Bild vorsehen. |

### Punkt 14: Zwei `vordergrund` hintereinander

| Paar | Befund | Beleg | Was tun |
|---|---|---|---|
| C03 → C04: `flamme`, `segel` | Sehr verschieden. Flammen orange, zackig. Segel cremeweiß mit Mast, glatt. | `ueb_flamme_a.png`, `ueb_segel_a.png`. Blatt `blaetter/code_pruefung_uebergaenge.png`. | So lassen. `flamme` mit `richtung: 'hoch'`. |
| D01 → D02: `welle`, `zeitung` | Sehr verschieden. Welle blau mit Schaum. Zeitung: viele helle Blätter. | `ueb_welle_a.png`, `ueb_zeitung_a.png`. | So lassen. |
| G03 → H01: `rauch`, `mantel` | Verschieden genug. Rauch: graue Ballen mit Durchblick. Mantel: deckender Stoff, **fest dunkelgrün** (0x2f6e3a), keine Farboption. | `ueb_rauch_b.png`, `ueb_mantel_a.png`. `uebergang.js` 230–237. Farbe gibt es nur bei `wirbel` (Zeile 324). | Technisch in Ordnung. Ein grüner Mantel passt aber nicht zu Marine oder Gefängnis. Empfehlung: H01 mit `blinzeln` (Bild `ueb_blinzeln_a.png`). Dann ist I04 der nächste `blinzeln`, weit genug weg. E01 hat auch `blinzeln`, das stört nicht. |
| Sorten, die es gibt | `bambus` (Standard), `segel`, `mantel`, `welle`, `flamme`, `zeitung`, `rauch`, `wolke`, `nebel`, `schnee`, `blasen`. Alle Sorten des Bauplans sind dabei. | `uebergang.js` 10–12, 307. | – |
| `wirbel` mit Farbe | `farbe:` wirkt (Standard grün 0x58a84a). | Zeile 324. | A02 (Staub), D03 (Wasserblau), G02 (Sand), I05 (Orange): `ein: { art: 'wirbel', farbe: 0x… }`. |

### Punkt 15: Hand-Aufsicht in G02

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| `handAufsicht(b, { boden, haut, kamera })` zeichnet **eine** Hand (rechte Hand, Daumen links) und die Karte. Eine zweite Hand gibt es nicht. Böden: `deck`, `stein`, `gras`, `sand` oder eine Farbzahl. Zustand: `heil`, `glimmt`, `faellt`, `asche` oder Zahl 0 bis 1. | `F/szenen/hilf_faeden.js` 128–136. Bilder `hand_heil.png`, `hand_glimmt.png`. | G02 wie im Vorbild: erst die Übergabe im Halbbild (Ace hält die Karte, Ruffy nimmt sie), dann harter Schnitt auf die Hand von oben mit der Karte (`'heil'`). Soll Aces Hand von oben ins Bild kommen: eigene Form in der Szene auf einer Ebene über der Hand (`ha.mitte` = [540, 900] ist die Mitte der Handfläche). I03: dieselbe Funktion mit `boden: 'stein'`, Zustand als Zahl von 0 nach 1. |
| Die Funktion füllt das ganze Bild und braucht keinen Ort. In einer Szene mit Ort muss man sie ein- und ausschalten. | `R/abschnitt_J.js` 35 (`fange`), 429, 448. | `fange(b, () => handAufsicht(b, …))` in die Hilfsdatei des Films schreiben (Abschnitt 7). Dann `ha.zeige(an)` und `zeigeOrt(ort, !an)`. |

## 3. `orte_neu.md`, Abschnitt 13, Punkte 15–27

| Punkt | Befund | Beleg | Was tun |
|---|---|---|---|
| 15 Mehrere Orte | Zwei oder mehr `legeOrt` in einer Szene, umschalten mit `zeigeOrt`. | Siehe Punkt 1. | Siehe Punkt 1. |
| 16 Tag und Nacht | Kein gemeinsamer Schalter. Zwei Orte laden geht immer. | Siehe Punkt 1. Bilder `tagnacht_1/2.png`. | Siehe Punkt 1. |
| 17 Rundes Erinnerungsbild | Gibt es nicht. | Siehe Punkt 5. | Siehe Punkt 5. |
| 18 `y0` | Ohne Angabe gilt `y0 = -300`. Der Inhalt reicht von `y0` bis `y0 + hoehe`. | `F/orte/bau_ort.js` 12, 97. | Neue Orte: `y0` nur angeben, wenn tiefer gemalt wird. |
| 18 `hoehe` | Keine harte Grenze für die Kamera. `kamera()` liest `bereich` nicht. Außerhalb ist nur nichts gemalt. Der Himmel reicht weit nach unten (`fuss` 1600). | `bau_ort.js` 128, 278. `F/szenen/hilf_plus.js` (kein Treffer für `bereich`). | Bei Fahrten nach oben prüfen, ob dort noch etwas gemalt ist. Im Vorbild gibt es dafür `kamOrt` (`R/hilf_CD.js` 148). |
| 18 `ton` | `ton: [farbe, k]` färbt nur, was der Ort malt. Figuren bleiben, wie sie sind. | `bau_ort.js` 98, 163, 173. | Figuren im Abend- oder Nachtlicht je Bild selbst tönen (`schattenFigur` mit kleinem `k`, z. B. 0,2). |
| 19 Schiff in zwei Schichten | `stelle()` legt ein Schiff auf **eine** Ebene. Im Vorbild steht die Figur einfach eine Ebene davor (Sabo 62, Boot 61). Zwei Schichten hat nur das Boot von `meer.js` mit `boot: true`. | `R/hilf_AB.js` 48. `R/abschnitt_C.js` 458 ff. | Für S2 und S3: als Ding in zwei Teilen bauen (hinten, vorn) oder die Figur davorstellen. Der Helfer `boot(T, p, schicht, L)` kennt `schicht: 'hinten'` und `'vorn'` (`flach2d/hilf_brueder_plus.js` 100). |
| 19 `bootY`, `bootRot` | Nutzbar, aber nur mit `boot: true`. | Siehe Punkt 10. | Siehe Punkt 10. |
| 19 Größe an Bord | Kleines Boot: Figur und Boot gleicher Maßstab (0,42). Große Schiffe im Vorbild: Schiff 0,30 bis 0,5 als Kulisse auf Ebene 27 bis 40, Figuren davor mit 0,4 bis 0,5 (nicht maßstäblich). | `R/abschnitt_E.js` 246, 312. `R/abschnitt_F.js` 58, 477. | So übernehmen. Maßstäblich an Bord stehen Figuren nur auf einem Deck-Ort (N4). |
| 20 `klippe(b)` | Kann weder ein Kind allein noch einen Erwachsenen neben dem Kind. | Siehe Punkt 4. | Eigene Funktion. |
| 21 Zeichen auf der Kiste | `art: 'gemalt'`. | Siehe Punkt 11. | Siehe Punkt 11. |
| 22 `treppe_grab.js` | Teil `grab`: Boden **400**. Die 300 gehören zum Teil `treppe`. Anker: `mitte` [540, 400], `grab` [300, 438], `vor_grab` [600, 400], `baum` [930, 450]. Am Grab stehen Blumen und Räucherstäbchen, kein Hut, kein Dolch, keine Schalen. Option `regen`. | `F/orte/treppe_grab.js` 13, 109, 165. Bild `grab.png`. | Im Bauplan (Abschnitt 1) und in `orte_neu.md` „Bodenhöhe 300“ in 400 ändern. |
| 22 `wueste.js` | `opt.teil`: `sturm`, `stadt`, `gruft`, `oase` (aus `wueste_teile.js`, Boden 400, 3300 breit). Ohne `teil`: Düne mit Palast, Boden 380, Breite 1700, Höhe 2500. Anker: `boden_mitte` [540, 380], `palast`, `saeule_links`, `saeule_rechts`, `duene_fern`, `kamm`, `treibsand`, `sonne`. Kein `zeit`. | `F/orte/wueste.js` 43, 119–121. Bild `wueste.png`. | G02: entweder ohne `teil` (Boden 380) oder wie das Vorbild `teil: 'oase'` (Boden 400, dort gemalte Leute auf Ebene 34 ausblenden). |
| 22 `corvo_berg.js` | Breite: `wald` 6400, alle anderen Teile 3400. Boden 400. | Bilder `ort_corvo_*.png` (die Maße stehen im Bild). | – |
| 22 Zelle | Fackeln ja. `gitter` = Zellengitter. Platz reicht. | Siehe Punkt 10. | Siehe Punkt 10. |
| 22 Arena | Die Arena hat Fahnen (zwei Masten bei x = -180 und x = 1260). Boden 420, Breite 3400. Anker: `mitte`, `links`, `rechts`, `podest` [400, 640], `truhe` [795, 668], `ring`, `publikum`, `oben`. M04 ist die Szene mit der Feuerfrucht. | `F/orte/dressrosa.js` 172, 201. Bild `ort_arena.png`. | I05: Figur auf `podest` oder wie im Vorbild auf dem Boden bei x = 620 (`R/abschnitt_M.js` 231). |
| 23 Meer 2000 breit | Reicht für F04 und G01, wenn das Boot in der Bildmitte bleibt. Bei Zoom 1 sieht man 1080 von 2000. Weiter als Zoom 0,6 nicht aufziehen (dann 1800 breit). | `F/orte/meer.js` 25. | Keine Fahrt der Kamera über mehr als ± 400. |
| 24 Farben Schuppen | Rost 0x8a5a3c, Graugrün 0x7c8a74, Gelb 0xcdb866, Braun 0x6e4a32, Licht 0xffd890. | `F/orte/muellberg_schuppen.js` 13. | Für N3 übernehmen. |
| 24 Farben Felsen | Tag: Himmel 0xc4ecf8 bis 0x1574d0, See 0x45b8e4 und 0x0e5cae, Schaum weiß. Abend und Nacht stehen im selben Block. | `F/orte/felsen.js` 17–22. | Für N6 dort ablesen. |
| 24 Flagge der Weltregierung | Tuch 0xf6f4ee, Zeichen blau 0x2a4a9a (blauer Kreis, darin ein heller Ring mit acht blauen Speichen, in der Mitte ein blauer Kern), Mast 0x8a6038. | `flach2d/dinge_plus.js` 133–145. | Für das Siegel (D6) dieselben zwei Farben. Kein echtes Logo abpausen. |
| 25 Kriegsschiff | Es gibt nur eine ferne Silhouette: `schiffSilhouette(ort, schicht, x, y, laenge, { maste, flagge, rumpf, segel })`. Sie braucht einen Ort und eine Schicht. | `F/orte/o3_helfer.js` 274. `F/orte/marineford.js` 84. Bild `ort_marine_bucht.png`. | Für „fern in A02“ reicht die Silhouette nur in einem eigenen Ort. S4 nah (H03) ist neu. |
| 26 Rohr bei Ace als Kind | Die Pose `rohr_schulter` legt das Rohr über die Schulter. Option `rohr: true`. Dazu `zustand.halt.L/R = 'rohr'` und `haltW` (Winkel). | `flach2d/figur_acekind_plus.js` 71. Bild `kinder.png`. | `figur(b, erstelleAceKind, { rohr: true })`, `fig.pose('rohr_schulter')`. |
| 26 Zettel verbrennt in Aces Hand | Nein. Der Zettel der Figur (`halt = 'zettel'`) kennt keinen Brand. Brennen kann nur das Ding `erstelleVivreCard` (`zustand.brand`) und die Hand-Aufsicht. | `flach2d/figur_ace_plus.js` 387–389. `dinge_plus.js` 120. | Brand immer über das Ding oder die Hand-Aufsicht zeigen. |
| 26 Fass tragen | `erstelleFass` lässt sich als Ding halten (Punkte `oeffnung`, `stand`, `deck`, `wasser`). Es zeichnet aber immer einen weißen Schaumring unten. | `flach2d/schiffe_plus.js` 640–649. Bild `dinge.png`. | Für F01 ein eigenes Fass ohne Schaum bauen. |
| 27 Namen der neuen Orte | Bei der Prüfung lagen schon vor: `F/orte/stadt_am_berg.js`, `geburtsinsel.js`, `muellberg_brand.js` (alle mit `export function baue(b, opt)`). Noch nicht da: `whitebeard_deck.js`, `banaro.js`, `felsinsel.js`, `schiffe_ace_plus.js`, `dinge_ace_plus.js`. Die Dateien sind im Bau, ich habe sie nicht gerendert. | Verzeichnis, 19:18 Uhr. | Optionen und Anker am Kopf der fertigen Datei lesen, nicht aus `orte_neu.md`. |

## 4. `figuren_neu.md`, Abschnitt 18, Punkte 11–19

| Punkt | Befund | Beleg | Was tun |
|---|---|---|---|
| 11 Namen | Schon da (im Bau, nicht gerendert): `flach2d/figur_whitebeard_plus.js` mit `erstelleWhitebeard(stil, { x, y, massstab, mantel, waffe, kopfGr })`, `FILM_MASSSTAB = 0.40`, `MASSE.sitz = 560`, `SITZ_POSEN = thronen, trinken, abwehr, abwehr_L, lachen`. `figur_blackbeard_plus.js` mit `erstelleBlackbeard(stil, { outfit = 'bord' })`, `FILM_MASSSTAB = 0.62`, `SITZ_HOEHE = 420`. `figur_rouge_plus.js` mit `erstelleRouge(stil, { bauch, gesicht, licht })` und `hibiskus`. `hilf_whitebeard_plus.js` mit `zeichenWhitebeard(T, ref, cx, cy, groesse, farben)`, `zeichenWhitebeardTattoo`, `zeichenWhitebeardMaler`. Noch nicht da: Marco, Thatch, Schatten, Spade-Crew, Deck-Crew. | Verzeichnis `flach2d/`, 19:18 Uhr. | Namen aus den fertigen Dateien nehmen. Die Vorschläge stimmen bisher. |
| 12 Maßstab | Der Wert `massstab` in `figur(b, erstelle, { massstab })` ist der einzige Maßstab. Die Empfehlung „Film-Maßstab“ im Kopf einer Figur ist nur ein Hinweis für Hochformat. Gleiches `massstab` = echte Größenverhältnisse (Ace Scheitel 1480 px, Garp 2440 px, Jinbe 2559 px bei 1). | `F/szenen/hilf_plus.js` 33. Köpfe von `figur_garp_plus.js`, `figur_jinbe_plus.js`. Bild `zelle_garp_rechts.png` (alle 0,36). | Riesen neben Ace: gleiches `massstab` für echte Verhältnisse, sonst Riese × Film-Maßstab (Garp 0,62, Jinbe 0,8, Akainu 0,6, Whitebeard 0,40). |
| 12 `sitzen` mit großem Skelett | Geht. Geprüft mit Jinbe und Garp auf `sitzKiste`. | `F/motor/bewegung_plus.js` 360, 369. `hilf_plus.js` 71. Bild `sitzen.png`. | `const k = sitzKiste(b, { x, boden, breite, hoehe: sitzHoehe(fig) }); … sitzen(fig, k.sitzY)`, Figur auf `y: k.fussY`. Whitebeard hat eigene Sitz-Posen, dort nicht `sitzen()` nehmen. |
| 12 Linien bei Riesen | Die Linien wachsen mit dem Maßstab mit. Bei gleichem `massstab` sind sie bei Jinbe, Garp und Ace gleich dick. | Bild `zelle_garp_rechts.png`. | – |
| 13 `baueMensch` | Es gibt drei Baukästen: `hilf_dorf_plus.js` (Garp, Dadan, Bergräuber, Shanks-Crew), `hilf_eastblue_plus.js` (Hafenpiraten), `hilf_mensch_plus.js` (Marine). Eine Figur ist eine Beschreibung `S` aus Maßen, Farben und Zeichen-Haken (`haarVorn`, `haarHinten`, `rumpf`, `kopfLinien`, `kopfOben`, `vorKopf`, `halten(X)` …). Tolle, Kochjacke, Narbe, lange Kopfform gibt es nicht als fertige Schalter. | `flach2d/hilf_dorf_plus.js` 1–6. `hilf_eastblue_plus.js` 1–6. | Thatch und Marco: eigene Haken zeichnen, Vorlage `figur_bandit_plus.js` (sechs Leute aus einer Datei). |
| 14 Figur einfarbig | Geht (Schattenriss). | Siehe Punkt 4. | Siehe Abschnitt 7. |
| 14 Schatten im Schuppen | `teil: 'schatten'` malt zwei **feste** Schatten an die Wand: eine Faust, die ausholt, und einen hängenden Jungen. Es sind gemalte Formen des Orts, keine Figuren. | `F/orte/muellberg_schuppen.js` (Teil `schatten`). Bild `schuppen_schatten.png`. | B05: so nehmen. Der Schlag selbst ist nicht zu sehen. F02 (Schattenwand Thatch und Teach): neu bauen, mit Schattenriss-Figuren. |
| 14 Rundes Erinnerungsbild | Gibt es nicht. | Siehe Punkt 5. | – |
| 15 `klippe(b)` | Passt inhaltlich für C05. Besetzung nicht wechselbar. | Siehe Punkt 4. | Eigene Funktion. |
| 16 Marine: Gewehr | Abschaltbar: nach `fig.pose('stehen')` je Bild `fig.zustand.waffe = null`. Der Säbel an der Hüfte bleibt. | `flach2d/figur_marine_plus.js` 82, 109–122. Bilder `ort_marine_platz_bote.png` (ohne Gewehr), `fig_marine_stehen.png` (mit). | D02 Bote: `erstelleMarine`, `nr` 0 bis 5, Gewehr aus. |
| 16 Bergräuber mit Säbel | `nr: 0` (Anführer) trägt den Säbel an der Hüfte. Die Pose `drohen` gibt **jeder** `nr` einen Säbel in die Hand. | `flach2d/figur_bandit_plus.js` 9, 77, 137–139, 167. Bilder `fig_bandit0_drohen.png`, `fig_bandit3_drohen.png`. | D01 Angreifer: `erstelleBandit` mit `nr` 3, 4 oder 5 und Pose `drohen`. `nr: 0` ist der Anführer mit der Narbe (aus Ruffys Geschichte), besser nicht nehmen. |
| 17 `erstelleMenge` | Der dritte Wert `A` ist die Figurenart: `{ name, anzahlVarianten, variante(nr) }`. `variante` gibt Farben, Kopfart, Waffe, Kleidung zurück. Ein neues Aussehen geht also ohne Änderung an der Datei. | `flach2d/hilf_menge_plus.js` 56–62. Beispiel `mengeMarine` in `figur_marine_plus.js` 139. | H04 Piraten-Menge: `erstelleMenge(stil, opt, { name: 'pirat', anzahlVarianten: 6, variante: (nr) => ({ … }) })`. Zustand: `marsch`, `tempo`, `jubel`, `zeigen`, `umfall`. |
| 17 `schale` | `schale(T, p, r = 52, fuell, w)`: Größe über `r`. Die Farbe ist fest rot (0xc9222b) mit goldenem Rand. | `flach2d/hilf_brueder_plus.js` 28–37. | Große Trinkschale (E01, E02): `r` größer. Andere Farbe: eigene Form. |
| 17 Fass | Tragbar, aber mit Schaumring. | Siehe Punkt 26 oben. | Eigenes Fass. |
| 18 Ace | Siehe Punkt 8. | – | – |
| 19 Jinbe in Ketten | Jinbe hat keine Ketten. Posen: `stehen`, `tragen`, `sanft`, `packen`, `steuern`. Gesichter: `standard`, `neutral`, `ernst`, `wut`, `traurig`, `schreck`, `lachen`. | `flach2d/figur_jinbe_plus.js` 5–8, 53, 261–274. | Ketten in der Szene zeichnen. Vorlage: `kette(b, ebene, n, farbe)` und `schelle(b, ebene, farbe)` in `R/hilf_IJ.js` 78 und 88 (`kette.zeichne(p0, p1, durchhang)`). Die Helfer `kette` und `schelle` in `hilf_brueder_plus.js` zeichnen nur in eine Figur. Jinbe sitzt mit `sitzen()` (Bild `sitzen.png`). |

## 5. Wort-Haken

### 5.1 Ergebnis

- 40 Szenen, lückenlos (`bis + 1` = `von` der nächsten).
- 187 Wort-Haken und 15 Satzanfang-Haken, zusammen 202. Die Zahl 187 stimmt mit dem Bauplan.
- **Alle 187 Wort-Haken werden als Wortanfang gefunden.** Keiner läuft über den Notweg „enthält“, keiner fällt auf den Satzanfang.
- Gegenprobe im Browser mit dem echten `wort()`: gleiche Werte (Bild `wort.png`).

### 5.2 Haken, die man kennen sollte

| Haken | Treffer | Zeit | Urteil |
|---|---|---|---|
| S48 „Feuerfaust“ | Wort 7 `„Feuerfaust` | 138,20 s | in Ordnung, das Anführungszeichen wird entfernt |
| S60 „auf“ | 2 Treffer, `k` = 1 nimmt Wort 3 | 167,96 s | in Ordnung, gemeint ist das erste |
| S118 „Seite“ | 2 Treffer, `k` = 1 nimmt Wort 3 | 329,82 s | in Ordnung, gemeint ist das erste |
| S45 „Spade“ | Wort 7 „Spade-Piraten.“ | 128,04 s | in Ordnung (Wortanfang) |
| S33 „und“ | Wort 6 | 92,74 s | eindeutig |
| S73 „Wir“ | Wort 8 | 207,62 s | eindeutig |
| „Du“ in S17, S35, S44, S69, S101, S112, S130 | immer Wort 1 | – | eindeutig |
| „Teach“ in S76, S79, S96 · „Zettel“ in S93, S123, S127 · „Finsternis“ in S97, S100 · „Merk“ in S17, S42, S95 · „lacht“ in S72, S77 · „Roger“ in S7, S71 | je Satz ein Treffer | – | eindeutig, weil `wort()` nur im genannten Satz sucht |

### 5.3 Zeiten und Bildnummern je Szene (Schätzung)

Bild = Sekunde × 30. „Längste Lücke“ = längste Zeit ohne Haken in der Szene (Anfang, Haken, Ende).

| Szene | Sätze | Start s | Ende s | Länge s | erstes Bild | letztes Bild | Haken | Lücken ab 2,4 s |
|---|---|---|---|---|---|---|---|---|
| A01 | 1–5 | 0,00 | 11,25 | 11,2 | 0 | 337 | 6 | – |
| A02 | 6–9 | 11,25 | 20,69 | 9,4 | 338 | 620 | 4 | „Sohn“ → „Roger“ 2,55 |
| A03 | 10–12 | 20,69 | 31,20 | 10,5 | 621 | 935 | 4 | „findet“ → „Namen“ 2,93 · „Namen“ → „Ace“ 2,52 |
| B01 | 13–14 | 31,20 | 38,10 | 6,9 | 936 | 1142 | 2 | „versteckt“ → „wild“ 2,95 · „wild“ → Ende 2,65 |
| B02 | 15–17 | 38,10 | 47,66 | 9,6 | 1143 | 1429 | 5 | Anfang → „geboren“ 2,75 · S16 → „Du“ 2,53 |
| B03 | 18–19 | 47,66 | 53,83 | 6,2 | 1430 | 1614 | 3 | „Geld“ → „Baum“ 2,67 |
| B04 | 20–23 | 53,83 | 65,31 | 11,5 | 1615 | 1959 | 6 | – |
| B05 | 24–28 | 65,31 | 79,48 | 14,2 | 1960 | 2384 | 8 | „fragst“ → S27 2,43 · S27 → „Moment“ 2,82 |
| C01 | 29–31 | 79,48 | 87,09 | 7,6 | 2385 | 2612 | 3 | S30 → „stoßt“ 2,50 · „stoßt“ → Ende 2,46 |
| C02 | 32 | 87,09 | 91,05 | 4,0 | 2613 | 2731 | 3 | – |
| C03 | 33–35 | 91,05 | 100,70 | 9,7 | 2732 | 3020 | 6 | – |
| C04 | 36–38 | 100,70 | 109,81 | 9,1 | 3021 | 3294 | 4 | Anfang → „Piratenflagge“ 2,52 |
| C05 | 39–42 | 109,81 | 119,99 | 10,2 | 3295 | 3599 | 6 | S41 → „schwachen“ 2,47 |
| C06 | 43–44 | 119,99 | 126,15 | 6,2 | 3600 | 3784 | 3 | „Namen“ → Ende **3,35** (Nachlauf) |
| D01 | 45–48 | 126,15 | 139,25 | 13,1 | 3785 | 4177 | 8 | – |
| D02 | 49–52 | 139,25 | 148,70 | 9,4 | 4178 | 4460 | 6 | – |
| D03 | 53–54 | 148,70 | 155,21 | 6,5 | 4461 | 4656 | 3 | Anfang → „Jinbe“ 2,69 |
| D04 | 55–59 | 155,21 | 167,43 | 12,2 | 4657 | 5022 | 7 | „fliehen“ → „Hand“ 2,89 |
| E01 | 60–64 | 167,43 | 181,51 | 14,1 | 5023 | 5445 | 8 | „auf“ → „fesselt“ 2,62 · „fesselt“ → „Schlaf“ 2,56 |
| E02 | 65–66 | 181,51 | 190,39 | 8,9 | 5446 | 5711 | 4 | „Marco“ → S66 2,57 |
| E03 | 67–69 | 190,39 | 197,77 | 7,4 | 5712 | 5933 | 5 | – |
| E04 | 70–75 | 197,77 | 213,66 | 15,9 | 5934 | 6409 | 9 | – |
| F01 | 76–77 | 213,66 | 220,34 | 6,7 | 6410 | 6610 | 3 | „Teach“ → „lacht“ 2,43 |
| F02 | 78–80 | 220,34 | 230,67 | 10,3 | 6611 | 6920 | 6 | „Teufelsfrucht“ → „Teach“ 2,81 |
| F03 | 81–85 | 230,67 | 242,97 | 12,3 | 6921 | 7289 | 8 | S85 → Ende 2,45 |
| F04 | 86–88 | 242,97 | 251,01 | 8,0 | 7290 | 7530 | 3 | „Boot“ → „allein“ 2,47 · „allein“ → „zerstört“ 2,77 |
| G01 | 89 | 251,01 | 253,22 | 2,2 | 7531 | 7596 | 1 | – |
| G02 | 90–95 | 253,22 | 269,90 | 16,7 | 7597 | 8096 | 9 | „Bruder“ → „Crew“ 2,48 |
| G03 | 96–101 | 269,90 | 284,11 | 14,2 | 8097 | 8523 | 9 | – |
| H01 | 102–106 | 284,11 | 298,21 | 14,1 | 8524 | 8946 | 7 | „angekettet“ → „Neben“ **3,20** |
| H02 | 107–109 | 298,21 | 310,10 | 11,9 | 8947 | 9302 | 6 | Anfang → „Gerüst“ 2,48 |
| H03 | 110–113 | 310,10 | 321,07 | 11,0 | 9303 | 9632 | 7 | „ganzen“ → „Himmel“ 2,44 |
| H04 | 114–116 | 321,07 | 326,47 | 5,4 | 9633 | 9794 | 3 | – |
| I01 | 117–119 | 326,47 | 333,67 | 7,2 | 9795 | 10010 | 3 | – |
| I02 | 120–122 | 333,67 | 340,42 | 6,8 | 10011 | 10212 | 4 | „Versager“ → „stehen“ 2,41 |
| I03 | 123–127 | 340,42 | 353,97 | 13,6 | 10213 | 10619 | 9 | – |
| I04 | 128–130 | 353,97 | 360,86 | 6,9 | 10620 | 10825 | 4 | – |
| I05 | 131 | 360,86 | 364,65 | 3,8 | 10826 | 10939 | 2 | – |
| I06 | 132 | 364,65 | 369,37 | 4,7 | 10940 | 11081 | 2 | „leben“ → „liebt“ 2,74 |
| I07 | 133 | 369,37 | 374,14 | 4,8 | 11082 | 11224 | 3 | – |

Die Längen weichen leicht von der Spalte im Bauplan ab (z. B. B04: Bauplan 12,6 s, hier 11,5 s), weil der Bauplan gerundet schätzt.

Die Szenen-Dateien heißen nach dem Buchstaben der Szene: `F/szenen/abschnitt_A.js` bis `abschnitt_I.js`. Der Motor lädt sie von selbst und überspringt, was fehlt (`F/szene.js` 23, 29).

## 6. Liste: gibt es so · heißt anders · fehlt

### 6.1 Orte und Ansichten

| Im Bauplan | Stand | Genau |
|---|---|---|
| `corvo_berg.js` `teil: 'klippe'` | gibt es so | Boden 400, Abend ist Standard. Anker `rand` [540, 400], `sonne`, `horizont`. |
| `corvo_berg.js` `'huette'`, `'wald'`, `'schlucht'`, `'baumhaus'`, `'lichtung'` | gibt es so | Dazu `fluss`, `dornen`. `zeit`: `tag`, `nachmittag`, `abend`. `leute: false`. Anker: Hütte `huette_tuer`, `feuer`, `mitte`, `hang`, `pfad_unten`, `pfad_oben`, `wasche` · Wald `mitte`, `weg_anfang`, `weg_ende` · Schlucht `bruecke_links`, `bruecke_mitte`, `bruecke_rechts`, `fluss`, `wasserfall` · Baumhaus `stamm`, `baumloch`, `ast`, `plattform`, `leiter` · Lichtung `stumpf`, `stumpf_oben` [540, 560], `mitte`. |
| Anker `huette_tuer` (B01, Schild) | gibt es so | An der Hütte gibt es gemalte Hintergrund-Leute (`leute: false` schaltet sie ab). |
| `muellberg_schuppen.js` `'schatten'`, `'innen'` mit `bruch` | gibt es so | `bruch` = Sekunde. Anker `seil_ende`, `balken`, `wand`, `lampe`, `boden`, `tuer`, `schattenwand` [540, 980], `ratte`, `haufen_l`, `haufen_r`. Keine Außenansicht. |
| `meer.js` `zeit`: tag, abend, sturm, nacht; `stadt`, `saeule` | gibt es so | Dazu `rauch`, `unter`, `strudel`, `fontaene`, `boot`, `sicht: 'oben'`. Boden 330, Breite 2000. Anker `boot` [540, 330], `horizont`, `moewen`, `gestirn`, `stadt`, `strudel`, `saeule`, `fontaene`, mit `boot: true` auch `boot_sitz`, `boot_ruder`. |
| `fuschia_hafen.js` `zeit: 'tag'`, Anker `strand` | gibt es so | `strand` [-200, 400]. `zeit`: `tag`, `morgen`, `abend`. Der Ort hat eigene gemalte Leute (Fischer, Wirtin, Kinder). Am Bild prüfen, wer im Ausschnitt steht. |
| `wueste.js` | gibt es so, Werte anders | Ohne `teil`: Boden 380, Breite 1700, Anker `boden_mitte`. Siehe Abschnitt 3, Punkt 22. |
| `gefaengnis.js` `teil: 'zelle'`, `stock: 'blau'` | gibt es so | Anker `zelle_mitte` [700, 400], `pritsche` [360, 530], `gitter` [1400, 400], `mitte`. Gemalter Gefangener bei x = 1050. |
| `marineford.js` `'geruest'`, `'bucht'`, `'platz'`, `'ruinen'` | gibt es so | Boden 400, Breite 3400. Option `kalt: [t0, t1]`. Kein `zeit`. Anker: `geruest_boden`, `geruest_oben`, `pfahl`, `treppe` · `kai`, `bucht`, `schiff` · `platz`, `front`, `flagge` · `ruinen_mitte`, `glocke`, `krater`. In jedem Teil `mitte`. |
| `dressrosa.js` `teil: 'arena'`, Anker `podest` | gibt es so | Boden 420. |
| `treppe_grab.js` `teil: 'grab'` (Bodenhöhe 300) | gibt es, **Boden ist 400** | Siehe Abschnitt 3, Punkt 22. |
| `felsen.js`, `breit: 1` (Ausweich N6) | gibt es so | Optionen `zeit`, `schiff`, `grat`, `breit`. |
| N1 `stadt_am_berg.js`, N2 `geburtsinsel.js`, N3 `muellberg_brand.js` | Datei liegt vor, im Bau | Nicht gerendert, Optionen nicht geprüft. |
| N4 `whitebeard_deck.js`, N5 `banaro.js`, N6 `felsinsel.js` | fehlt noch | – |

### 6.2 Figuren

| Im Bauplan | Stand | Genau |
|---|---|---|
| Ace als Kind (Rohr) | gibt es so | `erstelleAceKind(stil, { rohr })`. Posen `stehen`, `rohr_schulter`, `einschenken`, `schale_heben`. Gesichter `standard`, `ernst`, `traurig`, `lachen`, `grinsen`. `zustand.halt.L/R` = `'rohr'`, `'flasche'`, `'schale'`, dazu `haltW`, `stumpf`, `fuell`. |
| Ace (20; `hut`, `ketten`) | gibt es so | Siehe Punkt 8. |
| Sabo als Kind | gibt es so | `erstelleSaboKind(stil, { rohr, hut })`. Posen `stehen`, `winken`, `im_boot`. Kein `halt` für Flasche oder Schale. |
| Sabo erwachsen | gibt es so | `erstelleSabo(stil, { ketten, hut })`. Posen `stehen`, `arm_festhalten`, `umarmen`, `feuerfaust`. Zustand `feuer`, `feuerHand`, `hutAn`. Gesichter mit `laecheln_traenen`. |
| Ruffy am Berg Corvo | gibt es so | `erstelleRuffyKindBerg(stil, { narbe, hut, gefesselt, verband })`. Posen `stehen`, `jubeln`, `trotzig`, `tapfer`, `gefesselt`, `huthalten`. |
| Ruffy mit 17 | gibt es so | `erstelleRuffy17x(stil, { hut, verband })`. Posen `stehen`, `stolz`, `lachen`, `winken`, `am_boden`, `knien_halten`, `schrei`, `sitzen_regen`, `zaehlen`. Zustand `nacken`, `regen`, `nass`. |
| Garp | gibt es so | `erstelleGarp`. Posen `stehen`, `packen`, `werfen`, `lachen`. Film-Maßstab 0,62. |
| Dadan | gibt es so | `erstelleDadan`. Posen `stehen`, `arme_verschraenkt`, `schimpfen`. |
| Bergräuber | gibt es so | `erstelleBandit(stil, { nr })`, `nr` 0 bis 5. Posen `stehen`, `bier_schuetten`, `drohen`, `rudern`, `kind_halten`, `stossen`. |
| Hafenpiraten | gibt es so | `erstelleHafenpirat(stil, { nr })`, `nr` 0 bis 5. Posen `stehen`, `drohen`, `ausholen`. `zustand.knueppel`. Nie gegen ein Kind richten. |
| Jinbe | gibt es so | Ohne Ketten. Film-Maßstab 0,8. |
| Akainu | heißt anders: `erstelleAdmiral(stil, { wer: 'akainu' })` | Datei `flach2d/figur_admiral_plus.js`. Posen `stehen`, `zeigen`, `ausholen`, `zuschlagen`. Film-Maßstab 0,6. |
| Marine-Soldaten, Marine-Bote | gibt es so | `erstelleMarine(stil, { nr })`. Posen `stehen`, `zielen`, `rennen`, `umfallen`, `salut`. |
| `mengeMarine` | gibt es so | In `flach2d/figur_marine_plus.js` 139. |
| Strohhut-Crew (East Blue) | gibt es so | `erstelleZoro`, `erstelleNami`, `erstelleLysop`, `erstelleSanji`, `erstelleChopper`. Bild `wueste.png`. |
| Spade-Crew aus `erstelleShanksCrew`, `nr` 3–5 | gibt es so | 3 kleiner breiter Matrose, 4 langer Dürrer mit Dreispitz, 5 runder Koch. Posen `stehen`, `aufschreien`, `lachen_krug`, `zeigen`. |
| Angreifer: `erstelleBandit`, Pose `drohen` | gibt es so | Siehe Abschnitt 4, Punkt 16. |
| Whitebeard, Blackbeard, Rouge | Datei liegt vor, im Bau | Siehe Abschnitt 4, Punkt 11. |
| Marco, Thatch, Schatten-Baustein, Matrosen, Piraten-Menge | fehlt noch | – |

### 6.3 Dinge, Schiffe, Helfer

| Im Bauplan | Stand | Genau |
|---|---|---|
| Feuerfrucht | gibt es so | `erstelleFeuerfrucht`, Zustand `rot`. |
| Vivre Card | gibt es so | `erstelleVivreCard`, Zustand `brand`, `rot`. |
| Schatzkiste | gibt es so | `erstelleSchatzkiste`, Zustand `auf`. |
| Eisenrohr | gibt es so | `erstelleEisenrohr`, Punkte `griff`, `spitze`. |
| Handschellen mit Schlüssel | gibt es so | `erstelleHandschellen`, Zustand `auf`, Punkt `schluessel`. |
| Zeitung | gibt es, fest mit Ruffys Steckbrief | `erstelleZeitung`. |
| Bierkrug | gibt es so | `erstelleBierkrug`, Zustand `voll`, `neigen`. |
| Messer | gibt es so | `erstelleMesser`. |
| Fass | gibt es, mit Schaumring | `erstelleFass` in `schiffe_plus.js`. |
| Flagge der Weltregierung | gibt es so | `erstelleWeltflagge`, Zustand `wind`, `brand`. |
| Sabos Boot, Schiff des Weltadligen, Ruderboot | gibt es so | `erstelleSaboBoot` (mit Piratenflagge, Zustand `flagge`, `segel`, `rudern`), `erstelleAdelsschiff`, `erstelleRuderboot`. Maßstab 0,42 bis 0,5. |
| Helfer `flasche`, `schale`, `strahl` | gibt es, aber nur mit Zeichner `T` | `flach2d/hilf_brueder_plus.js` 28, 40, 49. In der Szene nicht direkt zu rufen. Ace als Kind hat sie über `zustand.halt` und die Posen `einschenken`, `schale_heben` schon eingebaut. |
| Helfer `boot`, `flamme`, `flagge` | gibt es, aber nur mit Zeichner `T` | Zeilen 100, 91, 117. `flagge` ist fest schwarz. |
| Helfer `kette`, `schelle` | gibt es, aber nur mit Zeichner `T` | Zeilen 81, 74. Für die Szene: Vorlage in `R/hilf_IJ.js`. |
| `erstelleSake` | gibt es so | Bringt Stumpf, Flasche und drei Schalen mit (Zustand `voll`). Bild `dinge.png`. |
| `stelle()` | **fehlt im Film** | Nur in `R/hilf_AB.js` 48 (und Kopien). |
| `zeigeOrt()` | **fehlt im Film** | Nur in `R/hilf_AB.js` 13. |
| `hilf_AB.js`, `hilf_CD.js` des Films | **fehlt** | – |
| `startbild(b)`, `klippe(b)`, `handAufsicht`, `zeitungsBild`, `ding` | gibt es so | `F/szenen/hilf_faeden.js`. Dazu `wangenZug`, `hutHand`, `unterwasserBlick`. |
| `legeOrt`, `figur`, `kamera`, `autoUt`, `vignette`, `sitzKiste`, `hintergrundLeute`, `traenenTropfen` | gibt es so | `F/szenen/hilf_plus.js`. |
| `zeichen(b, { art })` | gibt es so | `F/motor/markenzeichen2d.js` 87. |
| D1 bis D9, Kleinteile, S1 bis S4 | fehlt noch | – |

## 7. Bausteine für die Hilfsdatei des Films

Diese Funktionen brauchen fast alle Szenen. Sie stehen im Vorbild, aber nicht im Film. Bitte EINE gemeinsame Datei anlegen (z. B. `F/szenen/hilf_ace.js`) und dort neu schreiben. Die ersten drei habe ich in `_pruef_orte.js` so benutzt und gerendert.

```js
/** Ort ein- oder ausschalten. */
export const zeigeOrt = (ort, an) => { for (const s of ort.schichten) if (s.gruppe) s.gruppe.visible = !!an; };

/** Figur ein- oder ausschalten (mit Bodenschatten). */
export const aus = (f, an) => { f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; };

/** Schattenriss: alle Farben k-weit zum dunklen Ton. Je Bild NACH fertig(fig). k = 0 stellt die Farben zurück. */
export function schattenriss(fig, k = 1, ton = 0x1a1016) {
  const mat = fig.zeichner?.mat; if (!mat) return;
  const tc = new THREE.Color(ton);
  for (const [, m] of mat) { const u = m.uniforms?.farbe; if (!u) continue; if (!m.userData.c0) m.userData.c0 = u.value.clone(); u.value.copy(m.userData.c0).lerp(tc, k); }
}
```

Dazu als Vorlage abschreiben (nicht importieren): `fange` (`R/abschnitt_J.js` 35), `stelle` (`R/hilf_AB.js` 48), `kette` und `schelle` für die Szene (`R/hilf_IJ.js` 78, 88), `erstelleAceHut` (`R/hilf_IJ.js` 282, das ist D8), `erstelleZeitungAce` (`R/hilf_IJ.js` 157), `knieSitz` (`R/hilf_IJ.js` 317), `platsch` und `wasserBand` (`R/hilf_AB.js` 104, 88).

Neue Dinge baut man mit `huelle(stil, name, o, Z, (T, Z, fig) => { … })` aus `/flach2d/wesen_plus.js`. In der Zeichen-Funktion gibt es den Zeichner `T`. Dort gehen die Helfer aus `hilf_brueder_plus.js`.

## 8. Gerenderte Bilder

Ordner `anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/`. Alle in Vorschau-Schärfe (`q:PREVIEW`), 1080 × 1920.

- Übergänge: `ueb_ohne_ein_a/b/c`, `ueb_flamme_a/b`, `ueb_segel_a/b`, `ueb_welle_a/b`, `ueb_zeitung_a/b`, `ueb_rauch_a/b`, `ueb_mantel_a/b`, `ueb_blinzeln_a/b`, `ueb_zoombild_ohne_a/b/c`, `ueb_zoombild_schale_a/b/c`, `ueb_welle09_vor/a/b`.
- Fäden: `klippe_faden`, `klippe_ort_ace`, `klippe_ort_ace_garp`, `klippe_ort_farbe`, `startbild_faden`, `hand_heil`, `hand_glimmt`, `steckbrief`.
- Orte: `zelle`, `zelle_jinbe_rechts`, `zelle_garp_rechts`, `grab`, `wueste`, `meer_boot`, `schuppen_schatten`, `schuppen_innen`, `tagnacht_1/2`, `erinnerung_1/2`, `ort_hafen_strand`, `ort_arena`, `ort_marine_bucht`, `ort_marine_platz_bote`, `ort_marine_ruinen`, `ort_corvo_huette`, `ort_corvo_wald`, `ort_corvo_schlucht`, `ort_corvo_baumhaus`, `ort_corvo_lichtung`.
- Figuren und Dinge: `ace_liegen`, `ruffy17`, `kinder`, `sitzen`, `fig_bandit0_drohen`, `fig_bandit3_drohen`, `fig_marine_stehen`, `dinge`, `wort`.

Blätter für Ali in `anime-aceleben01/blaetter/`: `code_pruefung_klippe.png`, `code_pruefung_uebergaenge.png`, `code_pruefung_teilgrenze_zoombild.png`, `code_pruefung_orte_figuren.png`.

## 9. Offen

1. Die neuen Orte und Figuren sind im Bau. Ihre Optionen, Anker und Posen sind hier **nicht** geprüft. Jeder Szenen-Helfer liest den Kopf der fertigen Datei.
2. Die Stehzeiten sind aus der Schätzung gerechnet. Mit der echten Stimme neu messen (Messmodus).
3. Der Ersatz 2 für das runde Erinnerungsbild (kleines gemaltes Bild im Kreis als Ding) ist nicht gebaut und nicht gerendert.
4. Aces zweite Hand in der Hand-Aufsicht (G02) ist nicht gebaut.
5. Wunsch an den Ort-Chat: `gefaengnis.js`, Teil `zelle`, Option `gefangener: false`. Ich habe keine vorhandene Datei geändert.
6. Im Bauplan und in `orte_neu.md` berichtigen: Grab-Boden 400 statt 300 · `vordergrund` für D01 und G01 mit `dauer: 0.9` · Wüste Boden 380 und Anker `boden_mitte` · A02 Totale 1,74 s statt 1,6 s.
