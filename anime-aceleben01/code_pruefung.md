# Code-Prüfung zum Bauplan v2 (aceleben01)

Stand 25.12.2026, 21:30 Uhr. Paket „code_pruefung“, nachgebessert nach der Prüfung. Diese Datei baut nichts. Sie prüft den Bauplan am echten Code.

- Alle Pfade ohne Anfang sind ab `anime_tusche_plus/code/` gemeint. `F/` heißt `film/aceleben01/`, `R/` heißt `film/ruffyleben01/szenen/` (das Vorbild).
- „Zeile“ meint die Zeile in der Datei, Stand heute.
- Gerendert wurde jedes Bild einzeln und angesehen. Die Bilder liegen in `ausgabe/aceleben01/code_pruefung/`.
- **Zeiten:** Alle Sekunden und Bildnummern hier kommen aus `F/daten/zeiten.json` vom 25.12., 19:39 Uhr: Dauer 395,325 s, 11860 Bilder (0 bis 11859). In der Datei steht `echt_bis: 44` und `geschaetzt: true`. Ich lese das so: Sätze 1 bis 44 sind mit der echten Stimme gemessen, Sätze 45 bis 133 sind noch geschätzt. **Kommt eine neue `zeiten.json`, stimmen die Sekunden und Bildnummern hier nicht mehr.** Die Haken bleiben richtig. Bildnummern deshalb nie von hier abschreiben. Lies sie aus der Konsole: `einstellungen(…)` aus `F/szenen/hilf_ace.js` oder `window.film.szenen` (`vonBild`, `bisBild`).
- **Neuere Bausteine:** Seit meinem ersten Bericht (19:25 Uhr) sind die Hilfsdateien des Films, neue Figuren, Dinge, Schiffe und Orte dazugekommen. Wo hier „gibt es jetzt“ steht, habe ich die Datei und den Export gesehen, aber meist **nicht selbst gerendert**. Dafür gelten `anime-aceleben01/SZENEN_REZEPT.md`, `anime-aceleben01/BAUTEILE.md` und der Kopf der jeweiligen Datei. Bei Widerspruch gelten diese.
- **Geänderte Orte:** Das Paket „luecken_orte“ hat nach 20 Uhr `gefaengnis.js`, `wueste.js`, `meer.js`, `treppe_grab.js`, `marineford.js`, `corvo_berg.js` und `muellberg_schuppen.js` erweitert. Die Zeilennummern zu diesen Dateien sind hier auf dem Stand 21:15 Uhr.

## 0. Das Wichtigste zuerst

| Nr | Abweichung | Was tun |
|---|---|---|
| 1 | **Es gibt keinen harten Schnitt zwischen zwei Szenen.** Eine Szene ohne `ein` bekommt den Übergang `iris` (0,6 s, Kreis aus der Bildmitte, halb vor und halb nach der Grenze). | Jede Szene bekommt ein `ein`. Für die Kurzteile getrennt rendern (`o=nur:A,B,C`, `o=nur:D,E,F`, `o=nur:G,H,I`), dann gibt es an den Teilgrenzen keinen Übergang. |
| 2 | **`vordergrund` dauert 0,75 s**, nicht 0,9 s. Er beginnt 0,375 s vor der Grenze. | Für D01 und G01 `dauer: 0.9` schreiben, dann stimmt „0,45 s vor der Grenze“. |
| 3 | **Die Hilfsdateien des Films gibt es jetzt.** `F/szenen/hilf_ace.js` hat `zeigeOrt`, `zeig`, `aus`, `nur`, `fange`, `stelle`, `platz`, `pose`, `knieSitz`, `schattenriss`, `rede`, `hoertZu`, `wasserBand`, `platsch`, `einstellungen`, `kam`. `hilf_ace_faeden.js` hat `startbildAce`, `klippeAce`, `handAufsichtAce`, `erinnerungsBild`. `hilf_ace_gruppen.js` hat die Gruppen. | Von dort importieren (Abschnitt 7). Nicht aus ruffyleben01 importieren. Ketten für die Szene (`kette`, `schelle` wie in `R/hilf_IJ.js` 78, 88) habe ich in den drei Dateien nicht gefunden. |
| 4 | **`treppe_grab.js`, Teil `grab`: Boden ist 400**, nicht 300. | I06: `y: ort.boden` nehmen, nie eine feste Zahl. |
| 5 | **`wueste.js` ohne `teil`: Boden 380, Breite 1700.** Die Anker `mitte` [540, 380], `links` [240, 380], `rechts` [840, 380] gibt es jetzt. | G02: `legeOrt(b, baueWueste, {})`, Figuren auf `y: ort.boden`. |
| 6 | **Zelle (`gefaengnis.js`): Der gemalte Gefangene bei x = 1050 lässt sich jetzt abschalten.** | H01: `legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', gefangener: false, staub: true })`. Geprüft, Bild `n_zelle_knie_weit.png`. |
| 7 | **`klippe(b)` aus `hilf_faeden.js` hat eine feste Besetzung** (Ace als Kind von hinten, Ruffy sitzt und weint) und eine eigene Welt. | Nicht nehmen. Dafür gibt es jetzt `klippeAce(b, { besetzung })` in `hilf_ace_faeden.js` (Zeile 196): `'ace'` für A02, `'ace_garp'` für B02, `'ace_ruffy'` für C05. Nicht von mir gerendert. |
| 8 | **Ein rundes Erinnerungsbild gibt es doch:** `erinnerungsBild(b, opt)` in `hilf_ace_faeden.js` (Zeile 344). Mein erster Bericht war hier falsch. | H02, I06: bauen wie in Punkt 5. Geprüft, Bilder `n_rundbild.png`, `n_rundbild_k045.png`. Das Vollbild mit `vignette(b)` ist nur noch zweite Wahl. |
| 9 | **`zoomBild` ohne `rechteck` zoomt in die Bildmitte** (Rechteck 360 breit). | I07: `ein: { art: 'zoomBild', rechteck: (alt) => alt.schale() }`, I06 gibt `schale()` zurück. |
| 10 | **`erstelleTeufelsfrucht` hat keine Farbe** (fest lila). **`erstelleZeitung` und `zeitungsBild` zeigen fest Ruffys Steckbrief.** | Dafür gibt es jetzt in `flach2d/dinge_ace_plus.js`: `erstelleDunkleFrucht` (D1) und `erstelleAceZeitung` (`variante: 'zeitung'` oder `'steckbrief'`). Nicht von mir gerendert. |
| 11 | **`handAufsicht` zeigt nur eine Hand.** | G02: `handAufsichtAce(b, { boden: 'sand' })` aus `hilf_ace_faeden.js` (Zeile 265). Dort kommt Aces Hand von oben rechts dazu: `ha.zeichne(t, 'heil', { geben })`. Nicht von mir gerendert. |
| 12 | **Die Helfer in `hilf_brueder_plus.js` zeichnen nur in eine Figur oder ein Ding** (erster Wert ist der Zeichner `T`). | S2, S3 und die Schalen am Grab gibt es jetzt fertig (`flach2d/schiffe_ace_plus.js`, `treppe_grab.js` mit `ace: true`). Wer noch ein eigenes Ding braucht: mit `huelle()` aus `/flach2d/wesen_plus.js` bauen, darin die Helfer rufen. |
| 13 | **`erstelleFass` zeichnet immer einen weißen Schaumring.** | F01: Thatch bringt sein Fass selbst mit (`fig.trageFass()` in `flach2d/figur_thatch_plus.js`, Zeile 277). Kein eigenes Fass bauen. Nicht von mir gerendert. |
| 14 | **Übergang `mantel` ist fest dunkelgrün.** Er sieht anders aus als `rauch` (grau, mit Löchern). | G03 → H01 geht. Wer keinen grünen Stoff vor dem Gefängnis will, nimmt `blinzeln`. |
| 15 | **Wort-Haken: alle 187 werden gefunden**, auch mit der `zeiten.json` von 19:39 Uhr. Kein Haken fällt auf den Satzanfang. | Nichts ändern. `k` ist bei S60 „auf“ und S118 „Seite“ nicht nötig (Standard 1). |
| 16 | **H01: Die Pose `knien_ketten` allein sieht aus wie Stehen. Die Ketten der Figur enden frei in der Luft.** Sie laufen fest zu den Punkten `[x ± 520 · massstab, y + 800 · massstab]`. | `knieSitz(ace, 1, { hoch: 0.8 })` aus `hilf_ace.js` nehmen und an die zwei Punkte je einen Wandring setzen (`wandRinge` in Abschnitt 7). Geprüft, Bilder `n_zelle_knie_weit.png`, `n_zelle_knie_nah.png`. |
| 17 | **Alle Sekunden und Bildnummern haben sich mit der `zeiten.json` von 19:39 Uhr verschoben.** Der Film ist jetzt 395,3 s lang, vorher 374,1 s. 10 Stellen stehen länger als 3 s. | Abschnitt 5.3 ist neu gerechnet. Bildnummern immer aus der Konsole lesen. |
| 18 | **Liegen: Der Fußpunkt wird zur Körperachse.** Steht die Figur auf `y: ort.boden`, liegt der halbe Körper über der Bodenlinie. | Liegende Figur tiefer stellen (bei Maßstab 0,38 etwa 120 tiefer). Immer am echten Ort ansehen. Bilder `n_liegen_boden_dy0.png`, `n_liegen_boden_dy120.png`. |

## 1. So wurde geprüft

- Gelesen: `BAUPLAN.md` ganz, `orte_neu.md` (Abschnitte 7 bis 9, 13, 14), `figuren_neu.md` (Abschnitt 18, Abgleich), `F/motor/LIESMICH_PLUS.md`, `F/motor/LIESMICH.md`, `F/motor/zeit.js`, `F/motor/uebergang.js`, `F/motor/buehne2d.js`, `F/szene.js`, `F/szenen/hilf_plus.js`, `F/szenen/hilf_faeden.js`, die Köpfe aller genannten Orte und Figuren, `flach2d/dinge_plus.js`, `flach2d/schiffe_plus.js`, `flach2d/hilf_brueder_plus.js`, die Vorlage-Szenen in `R/abschnitt_C.js`, `_F.js`, `_J.js`, `_M.js`, `_P.js`.
- Eigene Prüfstände (nur diese zwei Dateien sind neu im Code):
  - `F/szenen/_pruef_ueb.js` für Übergänge.
  - `F/szenen/_pruef_orte.js` für Orte, Figuren, Fäden und Dinge.
- Wort-Haken: Node-Skript, das die Tabellen in `BAUPLAN.md` liest und `wortInfo()` genau nachbaut. Gegenprobe im Browser (Bild `wort.png`, Konsole).
- Erste Runde: 65 Einzelbilder gerendert. Nachbesserung: 10 neue Einzelbilder (`n_*.png`). Dazu fünf Bilder des Prüfers in `ausgabe/aceleben01/pruef_code_pruefung/` angesehen (`h01_nah_ketten`, `h01_gegenversuch_kniesitz`, `h01_t15`, `liegen_t13`, `c06_t2`). Alle Bilder angesehen. Die Konsole des Browsers zeigte keine Warnung und keinen Fehler aus dem Film (nur 403-Zeilen des Proxys für Chromes eigene Hintergrund-Anfragen, die sind harmlos).
- Die Bilder der ersten Runde sind mit den alten Zeiten und vor den Änderungen an den Orten gerendert. Sie zeigen Orte, Figuren und Übergänge richtig. Ihre alten Bildnummern und Sekunden gelten nicht mehr.

Aufruf der Prüfstände:

```
cd anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
node render/render.mjs film/aceleben01 --bild 135 --param "o=test:pruef_ueb;ohneut:1;q:PREVIEW" --aus ausgabe/aceleben01/code_pruefung/x.png
node render/render.mjs film/aceleben01 --bild 60 --param "o=test:pruef_orte;ohneut:1;q:PREVIEW;fall:zelle;knie:1;ringe:1;gef:0;staub:1;jx:250;ax:630;gx:1090;kx:700;ky:770;zoom:0.85" --aus ausgabe/aceleben01/code_pruefung/y.png
```

Zum ersten Aufruf: `_pruef_ueb.js` hat je Satz eine Szene. Der Übergang i liegt am Anfang von Satz i + 1. Bild 135 liegt 4 Bilder vor der ersten Grenze (Satz 2 beginnt bei 4,635 s = Bild 139). Dort sieht man den Übergang der Szene ohne `ein` (Bild `n_ueb_ohne_ein_135.png`). Der Prüfstand schreibt die Grenzen in die Konsole (Zeile „pruef_ueb: Grenze je Übergang“). Stand `zeiten.json` 19:39 Uhr: 1 ohne ein → Bild 139 · 2 flamme → 247 · 3 segel → 288 · 4 welle → 354 · 5 zeitung → 430 · 6 rauch → 511 · 7 mantel → 621 · 8 blinzeln → 701 · 9 zoomBild ohne → 788 · 10 zoomBild Schale → 929 · 11 welle 0.9 → 1057. Mit einer neuen `zeiten.json` ändern sich diese Zahlen. Dann die Zeile aus der Konsole lesen.

Fälle in `_pruef_orte.js`: `klippefaden`, `klippeort` (`zwei:1` = mit Garp, `sil:0` = in Farbe), `zelle` (`knie:1` = knieSitz, `arme:1` = dazu die Arme aus `knien_ketten`, `ringe:1` = Wandringe, `gef:0` = ohne gemalten Gefangenen, `staub:1`, `ax`, `jx`, `gx`, `kx`, `ky`, `zoom`), `grab`, `wueste`, `hand` (`zu:glimmt`), `schuppen` (`zwei:1` = innen), `meerboot` (`ay` = Aces Höhe, `kx`, `ky`, `zoom`), `liegenboden` (`dy` = Fußpunkt gegen `ort.boden`, `ax`, `ri`, `ohneschatten:1`, `kx`, `ky`, `zoom`), `rundbild` (`k` = Aufgehen 0 bis 1, `r` = Radius), `aceliegen`, `ruffy17`, `kinder`, `sitzen`, `erinnerung` (`zwei:1`), `tagnacht` (`zwei:1`), `steckbrief`, `dinge`, `wort`, `ort` (`ort:hafen|arena|marine|corvo|meer|zelle|wueste`, `teil`, `zeit`, `stock`, `anker`, `fig:kind|marine|bandit|keine`, `nr`, `pose`, `ohnewaffe:1`, `ms`, `kx`, `ky`, `zoom`).

## 2. Die 15 Punkte aus Bauplan 7b

### Punkt 1: Mehrere Orte oder Ansichten in einer Szene. Tag und Nacht in einer Szene

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Mehrere `legeOrt` in einer Szene gehen. Das Vorbild macht es so. Je Bild wird ein Ort sichtbar geschaltet. | `R/abschnitt_C.js` 41–64 (Hafen und Berg), 149–165 (fünf Teile von `corvo_berg`), 287–304 (Schuppen `innen` und `schatten`). `R/hilf_AB.js` 13 (`zeigeOrt`). Eigene Probe: `erinnerung_1.png`, `erinnerung_2.png`. | In `baue(b)`: `const a = legeOrt(b, baueX, {...}), c = legeOrt(b, baueY, {...});`. In `zeichne(t)`: `zeigeOrt(a, t < tWechsel); zeigeOrt(c, t >= tWechsel);` und nur den sichtbaren Ort mit `ort.zeichne(t)` zeichnen. Figuren, die nur zu einem Ort gehören, mit ausschalten (`fig.wurzel.visible`, `fig.schatten.visible`). |
| `zeigeOrt` gibt es jetzt im Film. | `F/szenen/hilf_ace.js` 146. Dazu `zeig` (148), `aus` (150), `nur` (152). | `import { zeigeOrt, zeig, nur } from './hilf_ace.js';` |
| Teil-Szenen mit Buchstaben gibt es im Vorbild auch (A04b, F05b, H04b, N02b). Zwischen ihnen läuft dann aber ein Übergang. | `R/abschnitt_F.js` 405 (`F05b`, `ein: schub runter`). | Nur nehmen, wenn an der Stelle ein Übergang gewollt ist. Die IDs im Bauplan (A01 … I07) haben keine Teil-Szenen. |
| Tag und Nacht in einer Szene: Bei den vorhandenen Orten gibt es keinen einheitlichen Schalter. `meer.js` hat nur ein festes `zeit`. | `F/orte/meer.js` Kopf und Zeile 32. Andere Orte haben eigene Schalter: `kuchen_insel.js` 571 (`zyklus`), `rusukaina.js` 22 (`wechsel`), `sunny_deck.js` 30 (`sonne`), `t3_insel.js` 7 (`aufgang`). | Sicherer Weg, der überall geht: denselben Ort zweimal laden, mit `zeit: 'abend'` und `zeit: 'nacht'`, und umschalten. Probe: `tagnacht_1.png`, `tagnacht_2.png`. E01, F02 (N4) und D03 (N6): Die Orte `whitebeard_deck.js` und `felsinsel.js` gibt es jetzt. Ihre Schalter stehen im Kopf der Datei und in `BAUTEILE.md` (Abschnitte n4_deck, n6_felsinsel). Ich habe sie nicht geprüft. |

### Punkt 2: Teilgrenzen. Szene ohne `ein`, Lage und Länge des Übergangs

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Fehlt `ein`, nimmt der Motor `iris`. Es gibt keine Art „Schnitt“. | `F/motor/uebergang.js` 30–37 (Zeile 32: `d.art ?? 'iris'`). Bilder der ersten Runde `ueb_ohne_ein_a.png` (kleiner Kreis in der Bildmitte), `_b` (an der Grenze), `_c` (kurz danach). Neu mit den heutigen Zeiten: `n_ueb_ohne_ein_135.png` (Bild 135, 4 Bilder vor der Grenze 139: Kreis in der Bildmitte, darin schon die nächste Szene). | Jede Szene außer A01 bekommt ein `ein` aus der Tabelle. |
| Länge: `zoomPunkt` 0,8 · `zoomBild` 0,85 · `klinge` 0,65 · `vordergrund` 0,75 · `iris` 0,6 · `schub` 0,5 · `wirbel` 0,85 · `blinzeln` 0,5 · `reissschwenk` 0,45 s. Erlaubt sind 0,4 bis 0,9 s. Dazu höchstens 80 % der kürzeren Nachbarszene. | `uebergang.js` 26 und 34. `F/szene.js` 41. | Andere Länge mit `dauer:` im `ein`. |
| Lage: `lage: 'mitte'` (Standard) = halb vor, halb nach der Grenze. `lage: 'anfang'` = beginnt an der Grenze. | `uebergang.js` 35 und 39. | D01 und G01 im Langvideo: `ein: { art: 'vordergrund', sorte: 'welle', dauer: 0.9 }`. Dann beginnt die Welle 0,45 s vor der Grenze, also in der Pause nach Satz 44 und 88 (die Pause ist in `zeiten.json` schon 1,0 s). Bilder `ueb_welle09_vor.png` (noch frei), `ueb_welle09_a.png` (erste Spritzer), `ueb_welle09_b.png` (0,29 s vor der Grenze: die Welle steht am linken Rand). |
| Einen Übergang gibt es nur, wenn die Szene davor geladen ist und genau an der Grenze endet. Die erste geladene Szene hat nie einen. | `F/szene.js` 36–43. | Kurzteile ohne Übergang: `o=nur:A,B,C` (C06 läuft bis Bild 4420 ohne Übergang), `o=nur:D,E,F` (D01 beginnt bei 147,335 s, erstes Bild 4421), `o=nur:G,H,I` (G01 beginnt bei 272,193 s, erstes Bild 8166). Letztes Bild des Films: 11859. Die Zeit bleibt die Filmzeit. Diese Zahlen gelten nur für die `zeiten.json` von 19:39 Uhr. `window.film.szenen[i].vonBild` rundet kaufmännisch und nennt für D01 das Bild 4420 (es liegt 2 ms vor der Grenze). Der Unterschied ist ein Bild. |
| Während des Übergangs werden beide Szenen gezeichnet. Die alte Szene bekommt Zeiten nach ihrem Ende, die neue Zeiten vor ihrem Anfang (je bis 0,45 s). | `F/szene.js` 45 und 93–111. | Jede Szene muss vor ihrem ersten Haken und nach ihrem letzten Haken ein gültiges Bild zeichnen. Keine Rechnung, die außerhalb der Szene bricht. |
| G01 ist nur 2,2 s lang. Mit `welle` 0,9 s vorn und `wirbel` 0,85 s hinten bleiben 1,3 s freies Bild. | Zeiten in Abschnitt 5. | So lassen oder G02 mit `dauer: 0.6` beginnen. |

### Punkt 3: `wort()`

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| `wort(n, 'text', k)` nimmt das k-te Wort, das mit dem Text **beginnt**. Vorher werden Großbuchstaben klein und alle Zeichen außer a–z, 0–9, ä, ö, ü, ß entfernt. | `F/motor/zeit.js` 42 (`nurWort`), 90–99. | Haken wie in der Tabelle schreiben. |
| Anführungszeichen vor dem Wort stören nicht. S48 „Feuerfaust“ wird gefunden (das Wort steht als `„Feuerfaust` in den Daten). | Skript: 159,381 s. Im Browser geprüft in der ersten Runde (Bild `wort.png`, alte Sekunden, gleicher Treffer). | `wort(48, 'Feuerfaust')`. |
| S60 „auf“ steht zweimal im Satz. `k` = 1 nimmt das erste (189,147 s). `k` = 2 wäre 190,047 s. S118 „Seite“ steht zweimal. `k` = 1 nimmt das erste (351,005 s). `k` = 2 wäre 351,503 s. | Skript mit der `zeiten.json` von 19:39 Uhr. Im Browser geprüft in der ersten Runde (Bild `wort.png`, alte Sekunden). | `wort(60, 'auf')` und `wort(118, 'Seite')`, ohne `k`. |
| Kurze Haken „Du“ (S17, S35, S44, S69, S101, S112, S130), „und“ (S33), „Wir“ (S73) treffen genau ein Wort. S45 „Spade“ trifft „Spade-Piraten.“ | Skript. | So lassen. |
| Achtung, stille Falle: Ist `k` größer als die Zahl der Treffer, nimmt `wort()` ohne Warnung das **erste** Wort, das den Text enthält. Eine Warnung kommt nur, wenn gar nichts passt. | `zeit.js` 93–95. | `k` nur setzen, wenn es das Wort wirklich so oft gibt. Die Konsole lesen. |
| Sprechsätze: `zitat(n)` gibt es. Alle 15 Sätze mit „S n →“ haben einen Sprecher in `zeiten.json`. Dazu Satz 4 (`mann`), den der Bauplan mit einem Wort-Haken führt. | `zeit.js` 118. | Satz 4 („Der dürfte gar nicht leben!“): Der Mann spricht, sein Mund bewegt sich. |

### Punkt 4: Startbild und Klippe als eigene Funktionen

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| `startbild(b)` aus `hilf_faeden.js` zeigt Ruffy als Kind mit Messer am Bug der Red Force. Für Ace nicht zu brauchen. | `F/szenen/hilf_faeden.js` 57. Bild `startbild_faden.png`. | Dafür gibt es jetzt `startbildAce(b, opt)` in `hilf_ace_faeden.js` (Zeile 106). Sie baut die Gasse (`ortOpt`: `teil: 'gasse'`, `zeit: 'abend'`), Ace als Kind und drei Hafenpiraten. Je Bild `zeichne(u, { krug })`. A01 und I07 rufen dieselbe Funktion. Nicht von mir gerendert. Einzelheiten: `BAUTEILE.md`, Abschnitt faeden. |
| `klippe(b)` aus `hilf_faeden.js` kann die Besetzung **nicht** wechseln. Sie baut immer Ace als Kind (Hinterkopf) und Ruffy als Kind (sitzt, Hut, weint). Die Welt ist selbst gezeichnet (Boden 520), nicht `corvo_berg`. | `hilf_faeden.js` 193–250. Bild `klippe_faden.png`. | Nicht nehmen. Dafür gibt es jetzt `klippeAce(b, { besetzung })` in `hilf_ace_faeden.js` (Zeile 196): `'ace'` (A02), `'ace_garp'` (B02), `'ace_ruffy'` (C05). Die Figuren sind Schattenrisse. Je Bild `kl.zeichne(t, { faust, neig })`. Nicht von mir gerendert. |
| Kleiner Bildfehler in `klippe(b)`: unten rechts neben dem Fels bleibt eine helle Ecke frei (Papier). | Bild `klippe_faden.png`, rechte untere Ecke. | Ein Grund mehr für die eigene Funktion. Wer `klippe(b)` doch nimmt, schneidet die Ecke mit der Kamera weg. |
| `klippe(b, { figuren: false })` gibt nur die Welt. `platzAce` und `platzRuffy` sind da, `sitzY` ist dann aber leer (kleiner Fehler). | `hilf_faeden.js` 250 (`sitzY: sitz?.sitzY`). | Nicht darauf bauen. |
| Schattenriss geht: Alle Farben einer Figur lassen sich je Bild auf einen dunklen Ton ziehen. | Jetzt im Film: `schattenriss(fig, k, ton)` in `hilf_ace.js` 229, `alsSchattenriss(fig, farbe)` in `hilf_ace_faeden.js` 167. Eigene Probe der ersten Runde in `_pruef_orte.js` (`schattenriss`). Bilder `klippe_ort_ace.png`, `klippe_ort_ace_garp.png`. | Importieren. `schattenriss` je Bild **nach** `fertig(fig)` rufen. Nur für einen eigenen Aufbau ohne `klippeAce`: Ort `legeOrt(b, baueCorvo, { teil: 'klippe' })`, Boden 400, Anker `rand` [540, 400], Kamera `x: 540, y: 920, zoom: 1`. Ace als Kind Maßstab 0,42 bei x = 430. Garp Maßstab 0,36 bei x = 730. |

### Punkt 5: Rundes Erinnerungsbild (H02, I06)

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Es gibt eine Funktion dafür: `erinnerungsBild(b, { radius: 300, ebene: 92, rand, ton: 0.3 })`. Sie gibt `{ sicht, zeichne, entferne }` zurück. Mein erster Bericht („gibt es nicht“) war falsch. | `F/szenen/hilf_ace_faeden.js` 344. Eigene Probe: Fall `rundbild` in `_pruef_orte.js`. Bilder `n_rundbild.png` (`k` = 1), `n_rundbild_k045.png` (`k` = 0,45). | In `baue(b)`: `const eb = erinnerungsBild(b, { radius: 300 });` Den Inhalt in die eigene Sicht bauen: `const mem = legeOrt(eb.sicht, baueCorvo, { teil: 'huette' }); const kind = figur(eb.sicht, erstelleAceKind, { x: 900, y: mem.boden, massstab: 0.5 });` Je Bild: `mem.zeichne(t); … fertig(kind); eb.sicht.schaue(900, mem.boden + 330, 1.15); eb.zeichne(t, { mitte: [540, 1420], k, zuWelt: kopfPunkt(ace) });` |
| Was man im Bild sieht: ein runder Ausschnitt mit hellem Rand und warmem Ton, darin ein eigener Ort mit eigener Figur. Drei kleine Blasen führen zum Kopf der Figur im Hauptbild. Der Kreis zeigt, was um den Punkt von `eb.sicht.schaue(x, y, zoom)` liegt. | Bild `n_rundbild.png`. | `mitte` ist die Kreismitte in Bild-Pixeln (y nach oben). `k` von 0 bis 1 lässt das Bild aufgehen. Bei `k` = 0,45 ist der Kreis schon in voller Größe zu sehen (Bild `n_rundbild_k045.png`). `zu` (Bild-Pixel) oder `zuWelt` (Weltpunkt) ist das Ziel der Blasen. |
| Zweite Wahl (in der ersten Runde geprüft): Erinnerung als kurzes Vollbild. Zweiten Ort laden, hart umschalten, `vignette(b, { innen: 260, aussen: 900 })` darüber. So macht es das Vorbild in P03 („Blitz-Erinnerungen“, je 0,4 s). | `R/abschnitt_P.js` 306. Bilder `erinnerung_1.png`, `erinnerung_2.png`. | Nur nehmen, wenn das runde Bild an einer Stelle nicht passt. |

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
| Steckbrief mit Ace: `erstelleZeitung` und `zeitungsBild` zeigen fest „WANTED · MONKEY D LUFFY · 3000000000“ mit Ruffys Gesicht. Nur `zustand.rot`. | `flach2d/dinge_plus.js` 149. `hilf_faeden.js` 349. Bild `steckbrief.png`. | Dafür gibt es jetzt `erstelleAceZeitung` in `flach2d/dinge_ace_plus.js`: Zeitung 520 × 680, mit `variante: 'steckbrief'` nur das Blatt 380 × 460. Zustand `rot`. Punkte `griff`, `griff2`, `mitte`, `steckbrief`. Nicht von mir gerendert. |

### Punkt 8: Was `figur_ace_plus.js` kann

| Gebraucht | Befund | Beleg | Was tun |
|---|---|---|---|
| Hut | Option `hut` (Standard an). Je Bild `ace.zustand.hutAn = 0/1`. Mit `ketten: true` gibt es keinen Hut. | `flach2d/figur_ace_plus.js` 8, 83. `R/abschnitt_J.js` 108, 496. Bild `ace_liegen.png`. | C06: `hut: true` bauen und `hutAn = 0`, oder gleich `hut: false`. G03: `hutAn` an einem Wort auf 0, dazu der Hut als Ding: `erstelleAceHut` (D8) in `flach2d/dinge_ace_plus.js`, gleich groß wie auf dem Kopf bei Maßstab von Ace × 1,063 (nicht von mir gerendert). |
| Ketten | Option `ketten: true`, Pose `knien_ketten`. Die Ketten gehören zur Figur. **Die Pose allein sieht aus wie Stehen** (die Beine bleiben fast gerade). **Die Ketten enden frei in der Luft:** Sie laufen von jeder Schelle fest zum Punkt `[±520, 800]` der Figur, in der Welt also `[x ± 520 · massstab, y + 800 · massstab]`. | `flach2d/figur_ace_plus.js` 8, 392–396, 501. Bilder des Prüfers `pruef_code_pruefung/h01_nah_ketten.png` (steht, Ketten frei), `h01_gegenversuch_kniesitz.png` (kniet, Ketten frei). Neu: `n_zelle_knie_weit.png`, `n_zelle_knie_nah.png`, `n_zelle_knie_arme_nah.png`. | H01 (geprüft), je Bild: `ruhe(ace, t, { x, y, staerke: 0.4 }); knieSitz(ace, 1, { hoch: 0.8 }); gefuehl(ace, 'ernst'); fertig(ace);` mit `knieSitz` aus `./hilf_ace.js` (Zeile 195). So kniet Ace klar lesbar, die Arme hängen natürlich. An die zwei Kettenenden je einen Wandring setzen: `wandRinge(b, x, y, massstab)` aus Abschnitt 7, in `baue(b)` **vor** der Figur rufen (Ebene 44). Wer die Arme nach außen gezogen will, ruft vor `knieSitz` noch `mitGewicht(ace, 1, () => ace.pose('knien_ketten'), { fuesse: false })` (Bild `n_zelle_knie_arme_nah.png`). Ohne Ring: `ketten: false` und eigene Ketten in der Szene. H02 bis H04 (Gerüst): Auch dort enden die Ketten in der Luft (Bilder `n_rundbild.png`, `n_rundbild_k045.png`). Das Vorbild J04 zeichnet eigene Ketten zum Pfahl (`R/abschnitt_J.js` 286–300, `kette` in `R/hilf_IJ.js` 78). In der Nahaufnahme prüfen. |
| Liegen | Geht mit `liegen(fig, k, { richtung })`. Flach, Beine in Körperrichtung, Arme am Körper. **Achtung am echten Boden:** Der Fußpunkt der Figur wird zur Körperachse. Steht die Figur auf `y: ort.boden`, liegt der halbe Körper über der Bodenlinie. Das sieht aus, als schwebe er vor der Hauswand. | `F/motor/bewegung_plus.js` 412. Bild `ace_liegen.png` (erste Runde, nur in der Luft geprüft). Bild des Prüfers `pruef_code_pruefung/liegen_t13.png`. Neu, Marineford Ruinen, Maßstab 0,38: `n_liegen_boden_dy0.png` (Fußpunkt auf `ort.boden`: hinteres Bein, Stiefel und Hand liegen über der Bodenlinie), `n_liegen_boden_dy120.png` (Fußpunkt 120 tiefer: der ganze Körper liegt auf der Bodenfläche). | D04, E01, I04: Die liegende Figur tiefer stellen, bei Maßstab 0,38 etwa `y: ort.boden - 120` (das sind rund 315 × Maßstab). Oder eine Bodenkante davorlegen. **Liegen immer am echten Ort ansehen**, nie nur in der Luft. Der Bodenschatten bleibt ein kleiner Fleck am Fußpunkt und passt nicht zur Länge des Körpers: `schatten: false` beim Bauen und bei Bedarf einen eigenen flachen Schatten zeichnen. Hinlegen als Folge: `hinfallen(fig, t, t0)` (Zeile 430). |
| Aufsetzen, Knien | Eine Pose „aufsetzen“ gibt es nicht. `aufstehen(fig, t, t0)` geht vom Liegen über ein Knie zum Stehen. Knien auf beiden Knien geht jetzt mit `knieSitz(fig, k, { hoch })`. | `bewegung_plus.js` 442. `hilf_ace.js` 195. Bild `n_zelle_knie_nah.png`. | Aufsetzen = `aufstehen` bis zur Hälfte (Figur kniet auf einem Knie) und dort halten, oder `knieSitz`. Sitzen am Boden gibt es nicht fertig. |
| Nass mit Decke | Die Figur selbst hat das nicht. Als Ding gibt es jetzt `erstelleDecke` in `flach2d/dinge_ace_plus.js`: Ursprung ist der Nacken der Figur, `schicht: 'hinten'`, `'vorn'` oder `'beide'`, Zustand `zu`, `nass`, `schulter`, `laenge`. | Kopf von `dinge_ace_plus.js`. Nicht von mir gerendert. | E02: `erstelleDecke` nehmen. Einzelheiten: `BAUTEILE.md`, Abschnitt dinge. „Nass“ über Tropfen (`R/hilf_N.js` 96 `nassTropfen` als Vorlage). |
| Rucksack | Die Figur selbst hat keinen. Als Ding gibt es jetzt `erstelleRucksack` (D7) in `flach2d/dinge_ace_plus.js`: Seesack 420 × 560, Zustand `offen`, `fuell`, Punkte `griff`, `oeffnung`, `schulter`, `schnalle`, `boden`. | Kopf von `dinge_ace_plus.js`. Nicht von mir gerendert. | F03: `erstelleRucksack` nehmen. Am Rücken ist er nicht zu sehen (nur Vorderansicht). Das Ding in der Hand oder am Boden zeigen. |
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
| Zelle: Es gibt zwei Fackeln (x = 200 und x = 1300, y = 800, Anker `fackel_l` [200, 978] und `fackel_r` [1300, 978]). In der empfohlenen Aufstellung sieht man aber nur die rechte, am rechten Bildrand. Die linke steht hinter Jinbe. | `F/orte/gefaengnis.js` 115, 116. Bild `n_zelle_knie_weit.png`. | Für H01 **nicht** auf die Fackeln als bewegtes Licht bauen. Im Bild zu sehen sind: Staub im Lichtstrahl (`staub: true`), die zwei hängenden Ketten oben, die rechte Fackel am Rand. Ich habe nur Einzelbilder gesehen, nicht die Bewegung im Lauf. |
| Der Anker `gitter` [1400, 400] (auch `zellengitter`) ist das Zellengitter rechts, nicht das Fenster. Das Fenster ist 320 × 220. Seine linke untere Ecke liegt bei [540, 1280], seine Mitte ist der Anker `fenster` [700, 1390]. Der Lichtkegel fällt auf den Anker `licht` [630, 400]. | Zeilen 103 (Fenster), 104 (Licht), 114 (Gitter), 116 (Anker). | Ace auf `licht` stellen (x = 630). Dann kniet er im Lichtstrahl. |
| Platz: Die Zelle ist 1400 breit (x 0 bis 1400). Drei Figuren passen. Geprüfte Aufstellung, alle Maßstab 0,36: Jinbe x = 250, Ace x = 630 (kniet, `y: ort.boden - 10`), Garp x = 1090, Kamera `x: 700, y: 770, zoom: 0.85`. | Bild `n_zelle_knie_weit.png`. Auch in Handygröße 360 × 640 angesehen: Ace kniet lesbar, ist aber klein. | So stellen. Kamera-Höhe: `y` höchstens `1900 − 960 / zoom` (bei Zoom 0,85 also 770). Höher kommt oben ein dunkler Streifen ins Bild, weil die Zelle nur bis etwa y = 1900 gemalt ist (Bild des Prüfers `h01_t15.png` mit `y: 1020`). Für „Hauptfigur 45–65 %“ auf Ace schneiden, z. B. `x: 630, y: 640, zoom: 2.2` (Bild `n_zelle_knie_nah.png`). Garp grinst im Standard: `gefuehl(garp, 'ernst')` setzen. |
| Der gemalte Gefangene bei x = 1050 lässt sich jetzt abschalten: `gefangener: false`. | Zeilen 10 (Kopf) und 112. Bilder `zelle.png` (erste Runde, mit ihm), `n_zelle_knie_weit.png` (ohne ihn). | H01: `gefangener: false` schreiben. Pritsche (links) und Eimer bleiben. Der Eimer ist der graue Kasten bei x ≈ 900 bis 990. Er steht links neben Garps Beinen. Das ist Einrichtung der Zelle, kein Fehler. |
| `stock: 'blau'` gibt es. Standard für die Zelle ist `'rot'`. | Zeile 23. | Immer `stock: 'blau'` schreiben. |
| `meer.js` ist 2000 breit (oder `opt.breite`), Boden (Wasserlinie) 330. | `F/orte/meer.js` 32. | Keine echte Mitfahrt. Das Boot bleibt in der Bildmitte, die Wellen tragen die Fahrt (so steht es auch im Bauplan). |
| `mehr.bootY` heißt am Ort `ort.bootY(t)` und `ort.bootRot(t)`. Es gibt sie nur mit `boot: true`. Dann zeichnet der Ort selbst ein Ruderboot in zwei Schichten (Ebene 56 hinten, 70 vorn). Der Bootsboden liegt etwa bei y = 372. Stellt man Ace dorthin, sind die Stiefel ganz zu sehen. Er steht dann scheinbar auf dem Rand. | `F/orte/o1b_meer_teile.js` 89–102. Bilder `meer_boot.png` (erste Runde, y = 372), Bild des Prüfers `c06_t2.png`. Neu, Maßstab 0,3: `n_meerboot_y350.png`, `n_meerboot_y335.png` (die Füße stehen hinter der Bordwand, man sieht nur die Stiefelschäfte). | C06: `legeOrt(b, baueMeer, { zeit: 'tag', boot: true })`, Ace auf Ebene 62, `x: ort.anker.boot_sitz[0]`, `y: 345 + ort.bootY(t)` (geprüft sind 335 und 350, beide gut), `ace.wurzel.rotation.z = ort.bootRot(t)`, `schatten: false`. Das Boot ist klein: Aces Beine stehen ab dem Knie über dem Rand. Wer das nicht will, lässt ihn sitzen (nicht geprüft). Für ein eigenes Boot die zwei Zeilen als Formel abschreiben: `Y = sin(t·1,3)·7`, `ROT = sin(t·1,1 + 0,5)·0,035`. |
| Regen und Gischt gibt es nur mit `zeit: 'sturm'`. Gewitterwolken und Blitz hat der Ort jetzt: `gewitter: true`, `blitz: [t, …]` (Sekunden der Szenenzeit, dünner Blitz von 0,35 s, nie Vollbild), `blitz_x`. | `meer.js` Kopf Zeilen 4–8, Code 50–53, Regen 82–83. Nicht von mir gerendert. | F04: `blitz: […]` am Ort setzen. Keinen eigenen Blitz bauen. |
| N3 „Abend ohne Feuer“: `muellberg_schuppen.js` hat keine Außenansicht. N3 ist der neue Ort `F/orte/muellberg_brand.js` (`export function baue(b, opt)`, Zeile 58). | Datei gesehen, nicht gerendert. | Kopf der Datei und `BAUTEILE.md`, Abschnitt n3_muellberg lesen. |

### Punkt 11: Dunkle Frucht. Markenzeichen auf der Kiste

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| `erstelleTeufelsfrucht` hat **keine** Farboption. Sie ist fest lila (0x8a4ab0) mit Wirbeln. Zustand nur `rot`. | `flach2d/dinge_plus.js` 51–52. Bild `dinge.png`. | D1 gibt es jetzt als eigenes Ding: `erstelleDunkleFrucht` in `flach2d/dinge_ace_plus.js`. Nicht von mir gerendert. |
| Die Kiste in `lamb_deck.js` trägt `art: 'gemalt'`, 110 breit, Farbe 0xf4ecd6, `grund` 0xc89a64. | `F/orte/lamb_deck.js` 172. | E01: `zeichen(b, { art: 'gemalt', x, y, breite: 110, farbe: 0xf4ecd6, grund: <Farbe der Kiste>, dreh: -0.02 })` an die Schicht der Kiste hängen. |
| Arten von `zeichen`: `geschnitzt` (Standard), `graviert`, `gebrannt`, `gestickt`, `gemalt`. | `F/motor/markenzeichen2d.js` 87–118. | A01 `gebrannt` (Beispiel `F/orte/redforce_deck.js` 154), B01 `geschnitzt` (Beispiel `F/orte/kneipe_fuschia.js` 71), E01 `gemalt`. |

### Punkt 12

Siehe Abschnitt 3 (`orte_neu.md`, Punkte 15–27) und Abschnitt 4 (`figuren_neu.md`, Punkte 11–19).

### Punkt 13: Takt

| Befund | Beleg | Was die Szenen-Helfer tun |
|---|---|---|
| Der Messmodus ist da: `o=mess:von-bis-schritt` mit `--bild n --bericht datei`. Er misst Kopf- und Figurenrahmen je Bild. | `F/szene.js` 124–126. | Nach dem Bau jeder Szene laufen lassen. |
| Stehzeiten mit der `zeiten.json` von 19:39 Uhr (aus den Haken gerechnet, Abschnitt 5.3): **10 Stellen in 9 Szenen liegen über 3 s.** A02 „Sohn“ → „Roger“ 3,16 · A03 „findet“ → „Namen“ 3,28 und „Namen“ → „Ace“ 3,56 · B01 „wild“ → Ende 3,41 · B02 Anfang → „geboren“ 3,19 · B05 S27 → „Moment“ 3,56 · C01 „stoßt“ → Ende 3,03 · C04 Anfang → „Piratenflagge“ 3,05 · C06 „Namen“ → Ende 3,70 (Nachlauf, gewollt) · H01 „angekettet“ → „Neben“ 3,19. | Skript. | An jeder dieser Stellen ein Bild dazwischen an ein Wort hängen. H01: z. B. Punch-in auf die Schellen an einem Wort von Satz 103. `einstellungen()` aus `hilf_ace.js` warnt in der Konsole ab 3,0 s (Totale ab 1,5 s). |
| Die im Bauplan genannten Stellen: A03 „findet“ bis „Namen“ **3,28 s** (Bauplan: 3,1). D03 Anfang bis „Jinbe“ 2,69 s. D02 Anfang bis „Platz“ 1,67 s. H01 Anfang bis „Marine“ 1,53 s. I04 Anfang bis „Antwort“ 1,36 s. I03 Anfang bis „Knie“ 1,80 s. | Skript. | A03 liegt jetzt über 3 s: teilen. Die anderen stimmen mit dem Bauplan überein. |
| Totalen: A02 „Roger“ bis „stirbt“ **2,68 s** (Bauplan: 1,6). C03 „brennt“ bis „und“ 1,36 s. H03 „taucht“ bis „ganzen“ 1,37 s. | Skript. | A02: Die Himmel-Totale liegt weit über 1,5 s. Die Totale teilen oder erst an einem späteren Wort beginnen. |
| Sätze 45 bis 133 sind noch geschätzt. Mit der echten Stimme wurden die Szenen A01 bis C06 zusammen von 126,15 s auf 147,34 s länger (17 %). Kommt das bei den übrigen Sätzen auch so, werden dort alle Lücken ab 2,5 s zu rund 3 s oder mehr. Insgesamt gibt es heute 32 Lücken ab 2,5 s (Liste in 5.3). | Skript, alter und neuer Stand. | Schon beim Bau an diesen Stellen ein zweites Bild vorsehen. |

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
| `handAufsicht(b, { boden, haut, kamera })` zeichnet **eine** Hand (rechte Hand, Daumen links) und die Karte. Böden: `deck`, `stein`, `gras`, `sand` oder eine Farbzahl. Zustand: `heil`, `glimmt`, `faellt`, `asche` oder Zahl 0 bis 1. | `F/szenen/hilf_faeden.js` 128–136. Bilder `hand_heil.png`, `hand_glimmt.png`. | G02: Dafür gibt es jetzt `handAufsichtAce(b, { boden: 'sand' })` in `hilf_ace_faeden.js` (Zeile 265). Aces Hand kommt von oben rechts, legt den Zettel in Ruffys Hand und geht wieder: `ha.zeichne(t, 'heil', { geben })`, `geben` von 0 bis 1. Nicht von mir gerendert. I03: dieselbe Funktion mit `boden: 'stein'`, `geben` = 1, Zustand als Zahl von 0 nach 1. |
| Die Funktion füllt das ganze Bild und braucht keinen Ort. In einer Szene mit Ort muss man sie ein- und ausschalten. | `F/szenen/hilf_ace.js` 157 (`fange`). | `const ha = fange(b, () => handAufsichtAce(b, …));` Je Bild `ha.zeige(an); zeigeOrt(ort, !an); if (an) ha.r.zeichne(…);` |

## 3. `orte_neu.md`, Abschnitt 13, Punkte 15–27

| Punkt | Befund | Beleg | Was tun |
|---|---|---|---|
| 15 Mehrere Orte | Zwei oder mehr `legeOrt` in einer Szene, umschalten mit `zeigeOrt`. | Siehe Punkt 1. | Siehe Punkt 1. |
| 16 Tag und Nacht | Kein gemeinsamer Schalter. Zwei Orte laden geht immer. | Siehe Punkt 1. Bilder `tagnacht_1/2.png`. | Siehe Punkt 1. |
| 17 Rundes Erinnerungsbild | Gibt es: `erinnerungsBild` in `hilf_ace_faeden.js`. | Siehe Punkt 5. | Siehe Punkt 5. |
| 18 `y0` | Ohne Angabe gilt `y0 = -300`. Der Inhalt reicht von `y0` bis `y0 + hoehe`. | `F/orte/bau_ort.js` 12, 97. | Neue Orte: `y0` nur angeben, wenn tiefer gemalt wird. |
| 18 `hoehe` | Keine harte Grenze für die Kamera. `kamera()` liest `bereich` nicht. Außerhalb ist nur nichts gemalt. Der Himmel reicht weit nach unten (`fuss` 1600). | `bau_ort.js` 128, 278. `F/szenen/hilf_plus.js` (kein Treffer für `bereich`). | Bei Fahrten nach oben prüfen, ob dort noch etwas gemalt ist. Im Vorbild gibt es dafür `kamOrt` (`R/hilf_CD.js` 148). Im Film gibt es jetzt `kam(b, t, E, { ort, rand })` in `hilf_ace.js` 130 (nicht von mir geprüft). |
| 18 `ton` | `ton: [farbe, k]` färbt nur, was der Ort malt. Figuren bleiben, wie sie sind. | `bau_ort.js` 98, 163, 173. | Figuren im Abend- oder Nachtlicht je Bild selbst tönen (`schattenriss` aus `hilf_ace.js` mit kleinem `k`, z. B. 0,2). |
| 19 Schiff in zwei Schichten | `stelle()` legt ein Schiff auf **eine** Ebene. Im Vorbild steht die Figur einfach eine Ebene davor (Sabo 62, Boot 61). Zwei Schichten hat das Boot von `meer.js` mit `boot: true`. | `F/szenen/hilf_ace.js` 173 (`stelle`). `R/abschnitt_C.js` 458 ff. | S1 bis S4 gibt es jetzt in `flach2d/schiffe_ace_plus.js` (`erstelleWhitebeardSchiff`, `erstelleSpadeSchiff`, `erstelleKriegsschiff`, `erstelleFeuerboot`, dazu `punktWelt`, `setzeSchiff`). Wie die Schichten dort gehen, steht in `BAUTEILE.md`, Abschnitt schiffe. Nicht von mir gerendert. |
| 19 `bootY`, `bootRot` | Nutzbar, aber nur mit `boot: true`. | Siehe Punkt 10. | Siehe Punkt 10. |
| 19 Größe an Bord | Kleines Boot: Figur und Boot gleicher Maßstab (0,42). Große Schiffe im Vorbild: Schiff 0,30 bis 0,5 als Kulisse auf Ebene 27 bis 40, Figuren davor mit 0,4 bis 0,5 (nicht maßstäblich). | `R/abschnitt_E.js` 246, 312. `R/abschnitt_F.js` 58, 477. | So übernehmen. Maßstäblich an Bord stehen Figuren nur auf einem Deck-Ort (N4). |
| 20 `klippe(b)` | Kann weder ein Kind allein noch einen Erwachsenen neben dem Kind. | Siehe Punkt 4. | `klippeAce` nehmen. |
| 21 Zeichen auf der Kiste | `art: 'gemalt'`. | Siehe Punkt 11. | Siehe Punkt 11. |
| 22 `treppe_grab.js` | Teil `grab`: Boden **400**. Die 300 gehören zum Teil `treppe`. Anker: `mitte` [540, 400], `grab` [300, 438], `vor_grab` [600, 400], `baum` [930, 450], `stein_oben`. Ohne Option stehen am Grab Blumen und Räucherstäbchen. Neu: `ace: true` setzt Aces Hut auf den Stein, hängt den Dolch daran und stellt rote Schalen davor (`schalen: 0…3`, `schale3: Sekunde`). Dann gibt es die Anker `hut`, `dolch`, `schale_1` bis `schale_3`, `schalen`. Option `regen`. | `F/orte/treppe_grab.js` 8–12 (Kopf), 21 (Treppe), 117 (Grab), 173–178. Bild `grab.png` (erste Runde, ohne `ace`). `ace: true` nicht von mir gerendert. | I06: `{ teil: 'grab', ace: true }`, Figuren auf `y: ort.boden`. Im Bauplan (Abschnitt 1) und in `orte_neu.md` „Bodenhöhe 300“ in 400 ändern. |
| 22 `wueste.js` | `opt.teil`: `sturm`, `stadt`, `gruft`, `oase` (aus `wueste_teile.js`, Boden 400, 3300 breit). Ohne `teil`: Düne mit Palast, Boden 380, Breite 1700, Höhe 2500. Anker: `mitte` [540, 380], `links` [240, 380], `rechts` [840, 380] (die drei sind neu), `boden_mitte` [540, 380], `palast`, `saeule_links`, `saeule_rechts`, `duene_fern`, `kamm`, `treibsand`, `sonne`. Kein `zeit`. | `F/orte/wueste.js` 45, 121–123. Bild `wueste.png` (erste Runde). | G02: entweder ohne `teil` (Boden 380) oder wie das Vorbild `teil: 'oase'` (Boden 400, dort gemalte Leute auf Ebene 34 ausblenden). |
| 22 `corvo_berg.js` | Breite: `wald` 6400, alle anderen Teile 3400. Boden 400. | Bilder `ort_corvo_*.png` (die Maße stehen im Bild). | – |
| 22 Zelle | Fackeln: In der empfohlenen Aufstellung ist nur die rechte zu sehen. `gitter` = Zellengitter. Platz reicht. `gefangener: false` und `staub: true` gibt es jetzt. | Siehe Punkt 10. | Siehe Punkt 10. |
| 22 Arena | Die Arena hat Fahnen (zwei Masten bei x = -180 und x = 1260). Boden 420, Breite 3400. Anker: `mitte`, `links`, `rechts`, `podest` [400, 640], `truhe` [795, 668], `ring`, `publikum`, `oben`. M04 ist die Szene mit der Feuerfrucht. | `F/orte/dressrosa.js` 172, 201. Bild `ort_arena.png`. | I05: Figur auf `podest` oder wie im Vorbild auf dem Boden bei x = 620 (`R/abschnitt_M.js` 231). |
| 23 Meer 2000 breit | Reicht für F04 und G01, wenn das Boot in der Bildmitte bleibt. Bei Zoom 1 sieht man 1080 von 2000. Weiter als Zoom 0,6 nicht aufziehen (dann 1800 breit). Neu: `opt.breite` macht das Meer breiter (nicht geprüft). | `F/orte/meer.js` 32. | Keine Fahrt der Kamera über mehr als ± 400. |
| 24 Farben Schuppen | Rost 0x8a5a3c, Graugrün 0x7c8a74, Gelb 0xcdb866, Braun 0x6e4a32, Licht 0xffd890. | `F/orte/muellberg_schuppen.js` 16. | Für N3 übernehmen. |
| 24 Farben Felsen | Tag: Himmel 0xc4ecf8 bis 0x1574d0, See 0x45b8e4 und 0x0e5cae, Schaum weiß. Abend und Nacht stehen im selben Block. | `F/orte/felsen.js` 17–22. | Für N6 dort ablesen. |
| 24 Flagge der Weltregierung | Tuch 0xf6f4ee, Zeichen blau 0x2a4a9a (blauer Kreis, darin ein heller Ring mit acht blauen Speichen, in der Mitte ein blauer Kern), Mast 0x8a6038. | `flach2d/dinge_plus.js` 133–145. | Für das Siegel (D6) dieselben zwei Farben. Kein echtes Logo abpausen. |
| 25 Kriegsschiff | Am Ort gibt es nur eine ferne Silhouette: `schiffSilhouette(ort, schicht, x, y, laenge, { maste, flagge, rumpf, segel })`. In `marineford.js` lässt sie sich jetzt mit `schiffe: false` abschalten. Als eigenes Schiff gibt es jetzt `erstelleKriegsschiff` (S4). | `F/orte/o3_helfer.js` 274. `F/orte/marineford.js` 86. Bild `ort_marine_bucht.png` (erste Runde). `flach2d/schiffe_ace_plus.js` 515 (nicht von mir gerendert). | „Fern in A02“: `corvo_berg.js`, Teil `klippe`, hat dafür jetzt `marine: true` (Marine-Schiffe als Schattenrisse am Horizont, Anker `marine`). Zusammen mit `klippeAce`: `legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, marine: true })` baut nur die Zusätze (`corvo_berg.js` 15–19). Nicht von mir gerendert. Nah in H03: `erstelleKriegsschiff`. |
| 26 Rohr bei Ace als Kind | Die Pose `rohr_schulter` legt das Rohr über die Schulter. Option `rohr: true`. Dazu `zustand.halt.L/R = 'rohr'` und `haltW` (Winkel). | `flach2d/figur_acekind_plus.js` 71. Bild `kinder.png`. | `figur(b, erstelleAceKind, { rohr: true })`, `fig.pose('rohr_schulter')`. |
| 26 Zettel verbrennt in Aces Hand | Nein. Der Zettel der Figur (`halt = 'zettel'`) kennt keinen Brand. Brennen kann nur das Ding `erstelleVivreCard` (`zustand.brand`) und die Hand-Aufsicht. | `flach2d/figur_ace_plus.js` 387–389. `dinge_plus.js` 120. | Brand immer über das Ding oder die Hand-Aufsicht zeigen. |
| 26 Fass tragen | `erstelleFass` lässt sich als Ding halten (Punkte `oeffnung`, `stand`, `deck`, `wasser`). Es zeichnet aber immer einen weißen Schaumring unten. | `flach2d/schiffe_plus.js` 640–649. Bild `dinge.png`. | F01: Thatch hat sein Fass in der Figur. Nach `gehen()` oder `ruhe()` je Bild `fig.trageFass()` rufen (`flach2d/figur_thatch_plus.js` 24, 277). Nicht von mir gerendert. |
| 27 Namen der neuen Orte | Alle sechs neuen Orte liegen jetzt vor: `F/orte/stadt_am_berg.js` (N1), `geburtsinsel.js` (N2), `muellberg_brand.js` (N3), `whitebeard_deck.js` (N4), `banaro.js` (N5), `felsinsel.js` (N6). Dazu `ace_zusatz.js`, `ace_teile.js`, `flach2d/schiffe_ace_plus.js`, `flach2d/dinge_ace_plus.js`. Ich habe sie nicht gerendert. | Verzeichnis, 21:15 Uhr. | Optionen und Anker im Kopf der Datei und in `BAUTEILE.md` (Abschnitte n1_stadt bis n6_felsinsel, schiffe, dinge) lesen, nicht aus `orte_neu.md`. |

## 4. `figuren_neu.md`, Abschnitt 18, Punkte 11–19

| Punkt | Befund | Beleg | Was tun |
|---|---|---|---|
| 11 Namen | `flach2d/figur_whitebeard_plus.js` mit `erstelleWhitebeard(stil, { x, y, massstab, mantel, waffe, kopfGr })`, `FILM_MASSSTAB = 0.40`, `SITZ_POSEN = thronen, trinken, abwehr, abwehr_L, lachen`. `figur_blackbeard_plus.js` mit `erstelleBlackbeard(stil, { outfit = 'bord' })`, `FILM_MASSSTAB = 0.62`, `SITZ_HOEHE = 420`. `figur_rouge_plus.js` mit `erstelleRouge(stil, { bauch, gesicht, licht })` und `hibiskus`. Jetzt auch da: `figur_marco_plus.js` (`erstelleMarco`, `FILM_MASSSTAB = 1`, `SITZ_HOEHE = 470`), `figur_thatch_plus.js` (`erstelleThatch(stil, { stiefel })`, `FILM_MASSSTAB = 1`, `fig.trageFass()`), `figur_spadecrew_plus.js` (`erstelleSpadeCrew(stil, { nr })`), `figur_deckcrew_plus.js` (`erstelleDeckCrew(stil, { nr })`), `schatten_plus.js` (`erstelleSchatten`, `setzeSchatten`; wer: `roger`, `whitebeard`, `marinechef`, `vater`, `vaterhand`, `thatch`, `teach`, `ace_ruecken`, `pirat`). | Verzeichnis `flach2d/`, 21:15 Uhr. Alle nur als Datei und Export gesehen, nicht von mir gerendert. | Posen, Gesichter und Maße in `BAUTEILE.md` (Abschnitte whitebeard, blackbeard, rouge, marco, thatch, schatten, gruppen) und im Kopf der Datei lesen. |
| 12 Maßstab | Der Wert `massstab` in `figur(b, erstelle, { massstab })` ist der einzige Maßstab. Die Empfehlung „Film-Maßstab“ im Kopf einer Figur ist nur ein Hinweis für Hochformat. Gleiches `massstab` = echte Größenverhältnisse (Ace Scheitel rund 1570 px, das sind 1480 im Bauraum mal Skelett-Faktor; Garp 2440 px, Jinbe 2559 px bei 1). | `F/szenen/hilf_plus.js` 33. Köpfe von `figur_garp_plus.js`, `figur_jinbe_plus.js`. Bild `zelle_garp_rechts.png` (alle 0,36). | Riesen neben Ace: gleiches `massstab` für echte Verhältnisse, sonst Riese × Film-Maßstab (Garp 0,62, Jinbe 0,8, Akainu 0,6, Whitebeard 0,40). |
| 12 `sitzen` mit großem Skelett | Geht. Geprüft mit Jinbe und Garp auf `sitzKiste`. | `F/motor/bewegung_plus.js` 360, 369. `hilf_plus.js` 71. Bild `sitzen.png`. | `const k = sitzKiste(b, { x, boden, breite, hoehe: sitzHoehe(fig) }); … sitzen(fig, k.sitzY)`, Figur auf `y: k.fussY`. Whitebeard hat eigene Sitz-Posen, dort nicht `sitzen()` nehmen. |
| 12 Linien bei Riesen | Die Linien wachsen mit dem Maßstab mit. Bei gleichem `massstab` sind sie bei Jinbe, Garp und Ace gleich dick. | Bild `zelle_garp_rechts.png`. | – |
| 13 `baueMensch` | Es gibt drei Baukästen: `hilf_dorf_plus.js` (Garp, Dadan, Bergräuber, Shanks-Crew), `hilf_eastblue_plus.js` (Hafenpiraten), `hilf_mensch_plus.js` (Marine). Eine Figur ist eine Beschreibung `S` aus Maßen, Farben und Zeichen-Haken (`haarVorn`, `haarHinten`, `rumpf`, `kopfLinien`, `kopfOben`, `vorKopf`, `halten(X)` …). | `flach2d/hilf_dorf_plus.js` 1–6. `hilf_eastblue_plus.js` 1–6. | Thatch und Marco gibt es jetzt als eigene Dateien (siehe Punkt 11). Nichts mehr zu bauen. |
| 14 Figur einfarbig | Geht (Schattenriss). | Siehe Punkt 4. | Siehe Abschnitt 7. |
| 14 Schatten im Schuppen | `teil: 'schatten'` malt feste Schatten an die Wand. Es sind gemalte Formen des Orts, keine Figuren. Neu: `schatten: 'faust'` (Standard wie bisher: ausholende Faust und hängender Junge), `'ruhig'` (drei große ruhige Schatten von Männern, kein Schlag, kein Kind) oder `'leer'`. | `F/orte/muellberg_schuppen.js` 5–6. Bild `schuppen_schatten.png` (erste Runde, `faust`). `ruhig` und `leer` nicht von mir gerendert. | B05: Wahl nach Bauplan. Der Schlag selbst ist nie zu sehen. F02 (Schattenwand Thatch und Teach): `setzeSchatten` aus `flach2d/schatten_plus.js` mit `thatch` und `teach` (nicht von mir gerendert). |
| 14 Rundes Erinnerungsbild | Gibt es: `erinnerungsBild`. | Siehe Punkt 5. | – |
| 15 `klippe(b)` | Passt inhaltlich für C05. Besetzung nicht wechselbar. | Siehe Punkt 4. | `klippeAce` nehmen. |
| 16 Marine: Gewehr | Abschaltbar: nach `fig.pose('stehen')` je Bild `fig.zustand.waffe = null`. Der Säbel an der Hüfte bleibt. | `flach2d/figur_marine_plus.js` 82, 109–122. Bilder `ort_marine_platz_bote.png` (ohne Gewehr), `fig_marine_stehen.png` (mit). | D02 Bote: `erstelleMarine`, `nr` 0 bis 5, Gewehr aus. |
| 16 Bergräuber mit Säbel | `nr: 0` (Anführer) trägt den Säbel an der Hüfte. Die Pose `drohen` gibt **jeder** `nr` einen Säbel in die Hand. | `flach2d/figur_bandit_plus.js` 9, 77, 137–139, 167. Bilder `fig_bandit0_drohen.png`, `fig_bandit3_drohen.png`. | D01 Angreifer: Dafür gibt es jetzt `angreifer(b, { nr: 5 })` in `hilf_ace_gruppen.js` (Zeile 250), für den Boten `marineBote(b, …)` (Zeile 165). Nicht von mir gerendert. `nr: 0` ist der Anführer mit der Narbe (aus Ruffys Geschichte), besser nicht nehmen. |
| 17 `erstelleMenge` | Der dritte Wert `A` ist die Figurenart: `{ name, anzahlVarianten, variante(nr) }`. Ein neues Aussehen geht also ohne Änderung an der Datei. | `flach2d/hilf_menge_plus.js` 56–62. Beispiel `mengeMarine` in `figur_marine_plus.js` 139. | H04 Piraten-Menge: Dafür gibt es jetzt `piratenMenge`, `marineMenge` und `schlacht` in `hilf_ace_gruppen.js` (Zeilen 396, 402, 411), dazu `PIRATEN_ART`. Nicht von mir gerendert. |
| 17 `schale` | `schale(T, p, r = 52, fuell, w)`: Größe über `r`. Die Farbe ist fest rot (0xc9222b) mit goldenem Rand. | `flach2d/hilf_brueder_plus.js` 28–37. | Große Trinkschale (E01, E02): Dafür gibt es jetzt `erstelleTrinkschale` in `flach2d/dinge_ace_plus.js` (560 breit, Zustand `fuell`, `neigen`). Nicht von mir gerendert. |
| 17 Fass | Tragbar, aber mit Schaumring. | Siehe Punkt 26 oben. | Thatch: `fig.trageFass()`. |
| 18 Ace | Siehe Punkt 8. | – | – |
| 19 Jinbe in Ketten | Jinbe hat keine Ketten. Posen: `stehen`, `tragen`, `sanft`, `packen`, `steuern`. Gesichter: `standard`, `neutral`, `ernst`, `wut`, `traurig`, `schreck`, `lachen`. | `flach2d/figur_jinbe_plus.js` 5–8, 53, 261–274. | Ketten in der Szene zeichnen. Eine fertige Funktion dafür habe ich im Film nicht gefunden (`hilf_ace.js`, `hilf_ace_faeden.js`, `hilf_ace_gruppen.js`, `ace_zusatz.js`: kein Treffer für „kette“). Vorlage zum Abschreiben: `kette(b, ebene, n, farbe)` und `schelle(b, ebene, farbe)` in `R/hilf_IJ.js` 78 und 88 (`kette.zeichne(p0, p1, durchhang)`). Die Helfer `kette` und `schelle` in `hilf_brueder_plus.js` zeichnen nur in eine Figur. Jinbe sitzt mit `sitzen()` (Bild `sitzen.png`). |

## 5. Wort-Haken

### 5.1 Ergebnis

- 40 Szenen, lückenlos (`bis + 1` = `von` der nächsten).
- 187 Wort-Haken und 15 Satzanfang-Haken, zusammen 202. Die Zahl 187 stimmt mit dem Bauplan.
- **Alle 187 Wort-Haken werden als Wortanfang gefunden.** Keiner läuft über den Notweg „enthält“, keiner fällt auf den Satzanfang. Das gilt für die `zeiten.json` von 19:39 Uhr und auch für die alte `zeiten_geschaetzt.json`.
- Gegenprobe im Browser mit dem echten `wort()`: in der ersten Runde mit den alten Zeiten gemacht, gleiche Treffer (Bild `wort.png`). Die neuen Sekunden kommen nur aus dem Skript.

### 5.2 Haken, die man kennen sollte

| Haken | Treffer | Zeit | Urteil |
|---|---|---|---|
| S48 „Feuerfaust“ | Wort `„Feuerfaust` | 159,381 s | in Ordnung, das Anführungszeichen wird entfernt |
| S60 „auf“ | 2 Treffer, `k` = 1 nimmt Wort 3 | 189,147 s | in Ordnung, gemeint ist das erste (`k` = 2 wäre 190,047 s) |
| S118 „Seite“ | 2 Treffer, `k` = 1 nimmt das erste | 351,005 s | in Ordnung, gemeint ist das erste (`k` = 2 wäre 351,503 s) |
| S45 „Spade“ | Wort „Spade-Piraten.“ | 149,221 s | in Ordnung (Wortanfang) |
| S33 „und“ | ein Treffer | 109,775 s | eindeutig |
| S73 „Wir“ | ein Treffer | 228,805 s | eindeutig |
| „Du“ in S17, S35, S44, S69, S101, S112, S130 | immer Wort 1 | – | eindeutig |
| „Teach“ in S76, S79, S96 · „Zettel“ in S93, S123, S127 · „Finsternis“ in S97, S100 · „Merk“ in S17, S42, S95 · „lacht“ in S72, S77 · „Roger“ in S7, S71 | je Satz ein Treffer | – | eindeutig, weil `wort()` nur im genannten Satz sucht |

### 5.3 Zeiten und Bildnummern je Szene

**Stand: `zeiten.json` vom 25.12., 19:39 Uhr.** Sätze 1 bis 44 (A01 bis C06) echte Stimme, Sätze 45 bis 133 (D01 bis I07) noch Schätzung. Mit jeder neuen `zeiten.json` ist diese Tabelle neu zu rechnen.

Bild = Sekunde × 30. „Erstes Bild“ ist das erste Bild, dessen Zeit in der Szene liegt (aufgerundet). `window.film.szenen` rundet kaufmännisch, das kann um ein Bild abweichen. „Lücke“ = Zeit ohne Haken in der Szene (Anfang, Haken, Ende). Die Schwelle ist überall 2,5 s. **Fett** = über 3 s.

| Szene | Sätze | Start s | Ende s | Länge s | erstes Bild | letztes Bild | Haken | Lücken ab 2,5 s |
|---|---|---|---|---|---|---|---|---|
| A01 | 1–5 | 0,00 | 14,34 | 14,3 | 0 | 430 | 6 | Anfang → „Fremden“ 2,65 · „Piratenkönig“ → „lachen“ 2,79 |
| A02 | 6–9 | 14,34 | 26,27 | 11,9 | 431 | 787 | 4 | „Sohn“ → „Roger“ **3,16** · „Roger“ → „stirbt“ 2,68 · „stirbt“ → „Marine“ 2,56 · „Marine“ → Ende 2,73 |
| A03 | 10–12 | 26,27 | 39,09 | 12,8 | 788 | 1172 | 4 | „zwanzig“ → „findet“ 2,52 · „findet“ → „Namen“ **3,28** · „Namen“ → „Ace“ **3,56** |
| B01 | 13–14 | 39,09 | 47,22 | 8,1 | 1173 | 1416 | 2 | „versteckt“ → „wild“ 2,88 · „wild“ → Ende **3,41** |
| B02 | 15–17 | 47,22 | 57,90 | 10,7 | 1417 | 1736 | 5 | Anfang → „geboren“ **3,19** · S16 → „Du“ 2,82 |
| B03 | 18–19 | 57,90 | 65,09 | 7,2 | 1737 | 1952 | 3 | „Geld“ → „Baum“ 2,80 |
| B04 | 20–23 | 65,09 | 77,25 | 12,2 | 1953 | 2317 | 6 | – |
| B05 | 24–28 | 77,25 | 93,33 | 16,1 | 2318 | 2799 | 8 | S27 → „Moment“ **3,56** |
| C01 | 29–31 | 93,33 | 103,11 | 9,8 | 2800 | 3093 | 3 | „Sake“ → S30 2,50 · S30 → „stoßt“ 2,89 · „stoßt“ → Ende **3,03** |
| C02 | 32 | 103,11 | 107,56 | 4,5 | 3094 | 3226 | 3 | – |
| C03 | 33–35 | 107,56 | 117,56 | 10,0 | 3227 | 3526 | 6 | – |
| C04 | 36–38 | 117,56 | 128,69 | 11,1 | 3527 | 3860 | 4 | Anfang → „Piratenflagge“ **3,05** · „Piratenflagge“ → „schießt“ 2,76 |
| C05 | 39–42 | 128,69 | 140,66 | 12,0 | 3861 | 4219 | 6 | „weint“ → „vor“ 2,56 · S41 → „schwachen“ 2,65 |
| C06 | 43–44 | 140,66 | 147,34 | 6,7 | 4220 | 4420 | 3 | „Namen“ → Ende **3,70** (Nachlauf) |
| D01 | 45–48 | 147,34 | 160,43 | 13,1 | 4421 | 4812 | 8 | – |
| D02 | 49–52 | 160,43 | 169,88 | 9,5 | 4813 | 5096 | 6 | – |
| D03 | 53–54 | 169,88 | 176,40 | 6,5 | 5097 | 5291 | 3 | Anfang → „Jinbe“ 2,69 |
| D04 | 55–59 | 176,40 | 188,62 | 12,2 | 5292 | 5658 | 7 | „fliehen“ → „Hand“ 2,89 |
| E01 | 60–64 | 188,62 | 202,69 | 14,1 | 5659 | 6080 | 8 | „auf“ → „fesselt“ 2,61 · „fesselt“ → „Schlaf“ 2,56 |
| E02 | 65–66 | 202,69 | 211,57 | 8,9 | 6081 | 6347 | 4 | „Marco“ → S66 2,57 |
| E03 | 67–69 | 211,57 | 218,96 | 7,4 | 6348 | 6568 | 5 | – |
| E04 | 70–75 | 218,96 | 234,85 | 15,9 | 6569 | 7045 | 9 | – |
| F01 | 76–77 | 234,85 | 241,53 | 6,7 | 7046 | 7245 | 3 | – |
| F02 | 78–80 | 241,53 | 251,85 | 10,3 | 7246 | 7555 | 6 | „Teufelsfrucht“ → „Teach“ 2,80 |
| F03 | 81–85 | 251,85 | 264,16 | 12,3 | 7556 | 7924 | 8 | – |
| F04 | 86–88 | 264,16 | 272,19 | 8,0 | 7925 | 8165 | 3 | „allein“ → „zerstört“ 2,77 |
| G01 | 89 | 272,19 | 274,40 | 2,2 | 8166 | 8232 | 1 | – |
| G02 | 90–95 | 274,40 | 291,09 | 16,7 | 8233 | 8732 | 9 | – |
| G03 | 96–101 | 291,09 | 305,29 | 14,2 | 8733 | 9158 | 9 | – |
| H01 | 102–106 | 305,29 | 319,39 | 14,1 | 9159 | 9581 | 7 | „angekettet“ → „Neben“ **3,19** |
| H02 | 107–109 | 319,39 | 331,29 | 11,9 | 9582 | 9938 | 6 | – |
| H03 | 110–113 | 331,29 | 342,26 | 11,0 | 9939 | 10267 | 7 | – |
| H04 | 114–116 | 342,26 | 347,65 | 5,4 | 10268 | 10429 | 3 | – |
| I01 | 117–119 | 347,65 | 354,85 | 7,2 | 10430 | 10645 | 3 | – |
| I02 | 120–122 | 354,85 | 361,60 | 6,8 | 10646 | 10848 | 4 | – |
| I03 | 123–127 | 361,60 | 375,15 | 13,5 | 10849 | 11254 | 9 | – |
| I04 | 128–130 | 375,15 | 382,05 | 6,9 | 11255 | 11461 | 4 | – |
| I05 | 131 | 382,05 | 385,84 | 3,8 | 11462 | 11575 | 2 | – |
| I06 | 132 | 385,84 | 390,55 | 4,7 | 11576 | 11716 | 2 | „leben“ → „liebt“ 2,74 |
| I07 | 133 | 390,55 | 395,32 | 4,8 | 11717 | 11859 | 3 | – |

Summe: 10 Lücken über 3 s in 9 Szenen, 32 Lücken ab 2,5 s. Die Teile: Teil 1 (A bis C) Bild 0 bis 4420, Teil 2 (D bis F) Bild 4421 bis 8165, Teil 3 (G bis I) Bild 8166 bis 11859. Die Pausen nach Satz 44 und nach Satz 88 sind je 1,0 s lang.

Die Längen weichen von der Spalte im Bauplan ab. Der Bauplan schätzt gerundet und kennt die echte Stimme noch nicht.

Jede Szene steht in ihrer eigenen Datei `F/szenen/sz_<ID>.js` (`export const szene = { id, von, bis, ut, stark, ein, baue(b) }`). Die Dateien `abschnitt_A.js` bis `abschnitt_I.js` sammeln sie. Eine fehlende oder kaputte Datei wird übersprungen, mit Meldung in der Konsole. Einzelne Szene laden: `o=nur:A;sz:A01`. So steht es in `F/szenen/abschnitt_A.js` 1–12 und `F/szene.js` 23.

## 6. Liste: gibt es so · heißt anders · fehlt

### 6.1 Orte und Ansichten

| Im Bauplan | Stand | Genau |
|---|---|---|
| `corvo_berg.js` `teil: 'klippe'` | gibt es so | Boden 400, Abend ist Standard. Anker `rand` [540, 400], `sonne`, `horizont`. Neu (`corvo_berg.js` 15–19, nicht von mir gerendert): `sonne: [t0, t1]` (die Sonne sinkt, B02), `sonneHub`, `marine: true` (Schiffe am Horizont, A02), `zusatz: true` (baut nur diese Zusätze, für Szenen mit `klippeAce`). Für den Faden `klippeAce` nehmen. |
| `corvo_berg.js` `'huette'`, `'wald'`, `'schlucht'`, `'baumhaus'`, `'lichtung'` | gibt es so | Dazu `fluss`, `dornen`. `zeit`: `tag`, `nachmittag`, `abend`. `leute: false`. Anker: Hütte `huette_tuer`, `feuer`, `mitte`, `hang`, `pfad_unten`, `pfad_oben`, `wasche` · Wald `mitte`, `weg_anfang`, `weg_ende` · Schlucht `bruecke_links`, `bruecke_mitte`, `bruecke_rechts`, `fluss`, `wasserfall` · Baumhaus `stamm`, `baumloch`, `ast`, `plattform`, `leiter` · Lichtung `stumpf`, `stumpf_oben` [540, 560], `mitte`. |
| Anker `huette_tuer` (B01, Schild) | gibt es so | An der Hütte gibt es gemalte Hintergrund-Leute (`leute: false` schaltet sie ab). Neu: `schild: true`, Anker `schild` [1750, 1147] (nicht von mir gerendert). |
| `muellberg_schuppen.js` `'schatten'`, `'innen'` mit `bruch` | gibt es so | `bruch` = Sekunde. Anker `seil_ende`, `balken`, `wand`, `lampe`, `boden`, `tuer`, `schattenwand` [540, 980], `ratte`, `haufen_l`, `haufen_r`. Keine Außenansicht. Neu im Teil `schatten`: `schatten: 'faust'`, `'ruhig'` oder `'leer'`. |
| `meer.js` `zeit`: tag, abend, sturm, nacht; `stadt`, `saeule` | gibt es so | Dazu `rauch`, `unter`, `strudel`, `fontaene`, `boot`, `sicht: 'oben'`. Neu: `gewitter`, `blitz`, `blitz_x`, `breite`, `tief`. Boden 330, Breite 2000. Anker `boot` [540, 330], `horizont`, `moewen`, `gestirn`, `stadt`, `strudel`, `saeule`, `fontaene`, mit `boot: true` auch `boot_sitz`, `boot_ruder`, mit Blitz auch `blitz`. |
| `fuschia_hafen.js` `zeit: 'tag'`, Anker `strand` | gibt es so | `strand` [-200, 400]. `zeit`: `tag`, `morgen`, `abend`. Der Ort hat eigene gemalte Leute (Fischer, Wirtin, Kinder). Am Bild prüfen, wer im Ausschnitt steht. |
| `wueste.js` | gibt es so | Ohne `teil`: Boden 380, Breite 1700, Anker `mitte`, `links`, `rechts`, `boden_mitte`. Siehe Abschnitt 3, Punkt 22. |
| `gefaengnis.js` `teil: 'zelle'`, `stock: 'blau'` | gibt es so | Anker `zelle_mitte` = `mitte` [700, 400], `pritsche` [360, 530], `gitter` = `zellengitter` [1400, 400], `fenster` [700, 1390], `licht` [630, 400], `fackel_l` [200, 978], `fackel_r` [1300, 978]. Optionen `gefangener: false`, `staub: true`. |
| `marineford.js` `'geruest'`, `'bucht'`, `'platz'`, `'ruinen'` | gibt es so | Boden 400, Breite 3400. Option `kalt: [t0, t1]`, neu `schiffe: false`. Kein `zeit`. Anker: `geruest_boden`, `geruest_oben`, `pfahl`, `treppe` · `kai`, `bucht`, `schiff`, neu `wasser` [1200, 600], `kai_rand` [1200, 400] · `platz`, `front`, `flagge` · `ruinen_mitte`, `glocke`, `krater`. In jedem Teil `mitte`. |
| `dressrosa.js` `teil: 'arena'`, Anker `podest` | gibt es so | Boden 420. |
| `treppe_grab.js` `teil: 'grab'` (Bodenhöhe 300) | gibt es, **Boden ist 400** | Neu: `ace: true` (Hut, Dolch, Schalen am Grab). Siehe Abschnitt 3, Punkt 22. |
| `felsen.js`, `breit: 1` (Ausweich N6) | gibt es so | Optionen `zeit`, `schiff`, `grat`, `breit`. |
| N1 `stadt_am_berg.js`, N2 `geburtsinsel.js`, N3 `muellberg_brand.js` | gibt es jetzt | Nicht von mir gerendert. `BAUTEILE.md`, Abschnitte n1_stadt, n2_geburt, n3_muellberg. |
| N4 `whitebeard_deck.js`, N5 `banaro.js`, N6 `felsinsel.js` | gibt es jetzt | Nicht von mir gerendert. `BAUTEILE.md`, Abschnitte n4_deck, n5_banaro, n6_felsinsel. |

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
| Spade-Crew | gibt es jetzt eigen | `erstelleSpadeCrew(stil, { nr })` in `flach2d/figur_spadecrew_plus.js`, als Gruppe `spadeCrew(b, …)` in `hilf_ace_gruppen.js` (Zeile 214). Nicht von mir gerendert. Die alte Lösung aus `erstelleShanksCrew`, `nr` 3–5, geht weiter. |
| Angreifer: `erstelleBandit`, Pose `drohen` | gibt es so | Siehe Abschnitt 4, Punkt 16. Als Baustein `angreifer(b, …)` in `hilf_ace_gruppen.js`. |
| Whitebeard, Blackbeard, Rouge | gibt es jetzt | Siehe Abschnitt 4, Punkt 11. Nicht von mir gerendert. |
| Marco, Thatch, Schatten-Baustein, Matrosen, Piraten-Menge | gibt es jetzt | `erstelleMarco`, `erstelleThatch`, `erstelleSchatten` und `setzeSchatten`, `erstelleDeckCrew` und `deckCrew(b, ort, …)`, `piratenMenge`. Siehe Abschnitt 4, Punkte 11 und 17. Nicht von mir gerendert. |

### 6.3 Dinge, Schiffe, Helfer

| Im Bauplan | Stand | Genau |
|---|---|---|
| Feuerfrucht | gibt es so | `erstelleFeuerfrucht`, Zustand `rot`. |
| Vivre Card | gibt es so | `erstelleVivreCard`, Zustand `brand`, `rot`. |
| Schatzkiste | gibt es so | `erstelleSchatzkiste`, Zustand `auf`. |
| Eisenrohr | gibt es so | `erstelleEisenrohr`, Punkte `griff`, `spitze`. |
| Handschellen mit Schlüssel | gibt es so | `erstelleHandschellen`, Zustand `auf`, Punkt `schluessel`. |
| Zeitung | gibt es, fest mit Ruffys Steckbrief | `erstelleZeitung`. Für Ace: `erstelleAceZeitung` in `flach2d/dinge_ace_plus.js`. |
| Bierkrug | gibt es so | `erstelleBierkrug`, Zustand `voll`, `neigen`. |
| Messer | gibt es so | `erstelleMesser`. |
| Fass | gibt es, mit Schaumring | `erstelleFass` in `schiffe_plus.js`. Thatch trägt sein eigenes Fass (`fig.trageFass()`). |
| Flagge der Weltregierung | gibt es so | `erstelleWeltflagge`, Zustand `wind`, `brand`. |
| Sabos Boot, Schiff des Weltadligen, Ruderboot | gibt es so | `erstelleSaboBoot` (mit Piratenflagge, Zustand `flagge`, `segel`, `rudern`), `erstelleAdelsschiff`, `erstelleRuderboot`. Maßstab 0,42 bis 0,5. |
| Helfer `flasche`, `schale`, `strahl` | gibt es, aber nur mit Zeichner `T` | `flach2d/hilf_brueder_plus.js` 28, 40, 49. In der Szene nicht direkt zu rufen. Ace als Kind hat sie über `zustand.halt` und die Posen `einschenken`, `schale_heben` schon eingebaut. |
| Helfer `boot`, `flamme`, `flagge` | gibt es, aber nur mit Zeichner `T` | Zeilen 100, 91, 117. `flagge` ist fest schwarz. |
| Helfer `kette`, `schelle` | gibt es, aber nur mit Zeichner `T` | Zeilen 81, 74. Für die Szene: Vorlage in `R/hilf_IJ.js` 78, 88. Im Film nicht gefunden. |
| `erstelleSake` | gibt es so | Bringt Stumpf, Flasche und drei Schalen mit (Zustand `voll`). Bild `dinge.png`. |
| `stelle()` | gibt es jetzt | `F/szenen/hilf_ace.js` 173. |
| `zeigeOrt()` | gibt es jetzt | `F/szenen/hilf_ace.js` 146. |
| Hilfsdateien des Films | gibt es jetzt, heißen anders | `F/szenen/hilf_ace.js`, `hilf_ace_faeden.js`, `hilf_ace_gruppen.js` (nicht `hilf_AB.js`, `hilf_CD.js`). |
| `startbild(b)`, `klippe(b)`, `handAufsicht`, `zeitungsBild`, `ding` | gibt es so | `F/szenen/hilf_faeden.js`. Dazu `wangenZug`, `hutHand`, `unterwasserBlick`. Für Ace: `startbildAce`, `klippeAce`, `handAufsichtAce`, `erinnerungsBild` in `hilf_ace_faeden.js`. |
| `legeOrt`, `figur`, `kamera`, `autoUt`, `vignette`, `sitzKiste`, `hintergrundLeute`, `traenenTropfen` | gibt es so | `F/szenen/hilf_plus.js`. |
| `zeichen(b, { art })` | gibt es so | `F/motor/markenzeichen2d.js` 87. |
| D1 bis D9, Kleinteile | gibt es jetzt | `flach2d/dinge_ace_plus.js`: `erstelleDunkleFrucht`, `erstelleKuchen`, `erstelleSuppenschale`, `erstelleNetz`, `erstelleBrief`, `erstelleRucksack`, `erstelleAceHut`, `erstelleBluete`, `erstelleTuchbuendel`, `erstelleSprechSchnecke`, `erstelleTrinkschale`, `erstelleDecke`, `erstelleAceZeitung`. Nicht von mir gerendert. `BAUTEILE.md`, Abschnitt dinge. |
| S1 bis S4 | gibt es jetzt | `flach2d/schiffe_ace_plus.js`: `erstelleWhitebeardSchiff`, `erstelleSpadeSchiff`, `erstelleKriegsschiff`, `erstelleFeuerboot`. Nicht von mir gerendert. `BAUTEILE.md`, Abschnitt schiffe. |

## 7. Bausteine für die Szenen

Die gemeinsame Hilfsdatei gibt es jetzt. Nichts mehr aus dem Vorbild abschreiben, was hier steht. Import in einer Szenen-Datei `F/szenen/sz_<ID>.js`:

```js
import { zeigeOrt, zeig, aus, nur, fange, stelle, platz, pose, knieSitz, schattenriss, rede, hoertZu, einstellungen, kam } from './hilf_ace.js';
import { startbildAce, klippeAce, handAufsichtAce, erinnerungsBild } from './hilf_ace_faeden.js';
import { marineBote, spadeCrew, angreifer, deckCrew, piratenMenge, marineMenge, schlacht } from './hilf_ace_gruppen.js';
```

Davon habe ich selbst benutzt und gerendert: `knieSitz` und `erinnerungsBild`. Die anderen Namen habe ich als Export gesehen. Wie man sie ruft, steht in `SZENEN_REZEPT.md` und `BAUTEILE.md`.

Was im Film noch fehlt, sind Wandringe für Aces Ketten in der Zelle (H01). Dieser Baustein ist in `_pruef_orte.js` geprüft (Bilder `n_zelle_knie_weit.png`, `n_zelle_knie_nah.png`). Er gehört in die Szene H01, abschreiben:

```js
import { form } from '../motor/effekte2d.js';   // gruppe() kommt aus hilf_plus.js wie in den anderen Szenen

const kreisPunkte = (r, n = 20) => Array.from({ length: n }, (_, k) => [Math.cos(Math.PI * 2 * k / n) * r, Math.sin(Math.PI * 2 * k / n) * r]);

/** Zwei Wandringe genau an den Enden von Aces Ketten. x, y, massstab = die Werte der Ace-Figur. In baue(b) VOR der Figur rufen. */
function wandRinge(b, x, y, massstab, { ebene = 44, eisen = 0x4a4a54, hell = 0x8d929c } = {}) {
  const g = gruppe(b, ebene), m = massstab;
  for (const s of [1, -1]) {
    const px = x + s * 520 * m, py = y + 800 * m;
    const platte = form(b.stil, [[-34 * m, -34 * m], [34 * m, -34 * m], [34 * m, 34 * m], [-34 * m, 34 * m]], eisen, { kontur: 0.7, ordnung: 0 }); platte.position.set(px, py + 22 * m, 0); g.add(platte);
    const ring = form(b.stil, kreisPunkte(34 * m), hell, { kontur: 0.6, ordnung: 1 }); ring.position.set(px, py - 6 * m, 0); g.add(ring);
    const loch = form(b.stil, kreisPunkte(18 * m), eisen, { kontur: 0.5, ordnung: 2 }); loch.position.set(px, py - 6 * m, 0); g.add(loch);
  }
  return g;
}
```

Geprüftes Rezept für H01 (Zelle):

```js
// baue(b)
const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', gefangener: false, staub: true }), BO = ort.boden, MS = 0.36;
wandRinge(b, 630, BO - 10, MS);
const ace = figur(b, erstelleAce, { x: 630, y: BO - 10, massstab: MS, ebene: 64, ketten: true, hut: false });
const jinbe = figur(b, erstelleJinbe, { x: 250, y: BO - 4, massstab: MS, ebene: 62 });
const garp = figur(b, erstelleGarp, { x: 1090, y: BO - 16, massstab: MS, ebene: 63 });
// je Bild
ruhe(ace, t, { seed: 5, x: 630, y: BO - 10, staerke: 0.4 }); knieSitz(ace, 1, { hoch: 0.8 }); gefuehl(ace, 'ernst'); fertig(ace);
// Kamera weit: x 700, y 770, zoom 0.85 · nah auf Ace: x 630, y 640, zoom 2.2
```

Die Ringe sitzen fest an der Wand. Die Kettenenden hängen am Standort der Figur (`x`, `y`, `massstab`), nicht am Körper: Auch im Kniesitz treffen sie die Ringe. Wer den Standort der Figur verschiebt oder die Figur dreht, muss die Ringe je Bild nachführen (`g.position`). Ich habe das an Einzelbildern (Bild 60) gesehen, nicht im Lauf.

Ketten für andere Figuren (Jinbe) und für das Gerüst: Vorlage `kette` und `schelle` in `R/hilf_IJ.js` 78 und 88, abschreiben, nicht importieren.

Neue Dinge baut man mit `huelle(stil, name, o, Z, (T, Z, fig) => { … })` aus `/flach2d/wesen_plus.js`. In der Zeichen-Funktion gibt es den Zeichner `T`. Dort gehen die Helfer aus `hilf_brueder_plus.js`.

## 8. Gerenderte Bilder

Ordner `anime_tusche_plus/code/ausgabe/aceleben01/code_pruefung/`. Alle in Vorschau-Schärfe (`q:PREVIEW`), 1080 × 1920.

- Übergänge (erste Runde, alte Zeiten): `ueb_ohne_ein_a/b/c`, `ueb_flamme_a/b`, `ueb_segel_a/b`, `ueb_welle_a/b`, `ueb_zeitung_a/b`, `ueb_rauch_a/b`, `ueb_mantel_a/b`, `ueb_blinzeln_a/b`, `ueb_zoombild_ohne_a/b/c`, `ueb_zoombild_schale_a/b/c`, `ueb_welle09_vor/a/b`.
- Fäden (erste Runde): `klippe_faden`, `klippe_ort_ace`, `klippe_ort_ace_garp`, `klippe_ort_farbe`, `startbild_faden`, `hand_heil`, `hand_glimmt`, `steckbrief`.
- Orte (erste Runde, vor den Änderungen an den Orten): `zelle`, `zelle_jinbe_rechts`, `zelle_garp_rechts`, `grab`, `wueste`, `meer_boot`, `schuppen_schatten`, `schuppen_innen`, `tagnacht_1/2`, `erinnerung_1/2`, `ort_hafen_strand`, `ort_arena`, `ort_marine_bucht`, `ort_marine_platz_bote`, `ort_marine_ruinen`, `ort_corvo_huette`, `ort_corvo_wald`, `ort_corvo_schlucht`, `ort_corvo_baumhaus`, `ort_corvo_lichtung`.
- Figuren und Dinge (erste Runde): `ace_liegen`, `ruffy17`, `kinder`, `sitzen`, `fig_bandit0_drohen`, `fig_bandit3_drohen`, `fig_marine_stehen`, `dinge`, `wort`.
- Nachbesserung (25.12., 21 Uhr, heutiger Stand der Orte und Zeiten): `n_zelle_knie_weit` (dazu `n_zelle_knie_weit_360` in Handygröße), `n_zelle_knie_nah`, `n_zelle_knie_arme_nah`, `n_rundbild`, `n_rundbild_k045`, `n_meerboot_y350`, `n_meerboot_y335`, `n_liegen_boden_dy0`, `n_liegen_boden_dy120`, `n_ueb_ohne_ein_135`.

Blätter für Ali in `anime-aceleben01/blaetter/`: `code_pruefung_klippe.png`, `code_pruefung_uebergaenge.png`, `code_pruefung_teilgrenze_zoombild.png` (alle drei aus der ersten Runde) und `code_pruefung_orte_figuren.png` (neu: Zelle weit, Zelle nah, rundes Erinnerungsbild, Liegen am Boden).

## 9. Offen

1. Die neuen Orte, Figuren, Dinge, Schiffe und die meisten Hilfsfunktionen habe ich **nicht** selbst gerendert. Ich habe nur Datei und Export gesehen. Selbst gerendert sind `knieSitz`, `erinnerungsBild`, `gefangener: false` und `staub: true` der Zelle. Für alles andere gelten `BAUTEILE.md`, `SZENEN_REZEPT.md` und der Kopf der Datei.
2. Die Zeiten der Sätze 45 bis 133 sind noch Schätzung. Mit der nächsten `zeiten.json` Abschnitt 5.3 neu rechnen und die Stehzeiten neu messen (Messmodus, `einstellungen`).
3. Die neuen Sekunden der Wort-Haken kommen nur aus meinem Node-Skript. Die Gegenprobe im Browser stammt aus der ersten Runde mit den alten Zeiten.
4. Die Wandringe für H01 stehen nur in `_pruef_orte.js` und als Abschrift in Abschnitt 7. In eine gemeinsame Datei durfte ich sie nicht schreiben. Ketten für die Szene (Jinbe, Gerüst H02 bis H04) gibt es im Film noch nicht als Funktion.
5. Am Gerüst (H02 bis H04) enden die Ketten der Ace-Figur frei in der Luft (Bild `n_rundbild.png`). Das ist nicht gelöst. In der Totale fällt es kaum auf, in der Nahaufnahme schon.
6. C06: Ace sitzend im Boot habe ich nicht geprüft, nur stehend mit y = 335 und 350.
7. Liegen: Geprüft ist nur Ace mit Maßstab 0,38 in Marineford Ruinen, Richtung 1. Für andere Maßstäbe und Orte den Fußpunkt am Bild einstellen.
8. `BAUTEILE.md` (Abschnitt code_pruefung, Zeilen 206, 233 und 275) trägt noch den alten Text: Beispiel-Aufruf mit `--bild 107`, H01-Rezept nur mit der Pose `knien_ketten`, alte Teilgrenzen 3784/3785 und 7531. Die Datei gehört nicht zu diesem Paket, ich habe sie nicht geändert. Dort bitte dieselben drei Stellen berichtigen.
9. Im Bauplan und in `orte_neu.md` berichtigen: Grab-Boden 400 statt 300 · `vordergrund` für D01 und G01 mit `dauer: 0.9` · A02 Totale „Roger“ bis „stirbt“ 2,68 s statt 1,6 s · A03 „findet“ bis „Namen“ 3,28 s.
