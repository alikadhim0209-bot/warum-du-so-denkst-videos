# 03 – Einen Film bauen (Stil 3 „Tusche Plus“)

Stand 25.12.2026. Vorbild ist der Film **ruffyleben01** („Ruffys Leben der Reihe nach“, Ani.Verse, 204 Sätze, 13:15 min, 109 Szenen).
Dieses Heft erklärt, wie aus einem Skript ein Film wird. Figuren stehen in Heft 01, Orte in Heft 02.

- Alle Pfade gelten ab dem Paket-Ordner. Der Film-Code liegt in `code/film/ruffyleben01/`.
- Start-Befehle für die Cloud (Linux) stehen in `code/LIESMICH.md`. Die Befehle hier zeigen nur das Muster.
- Die echten Unterlagen des Films liegen in `beispiel_ruffyleben01/` (Skript, Bauplan, Aufträge, Stimmen).

![Erstes und letztes Bild](../bilder/film/01_loop_erstes_und_letztes_bild.png)

*Bild 1: Links das erste Bild des Films, rechts das letzte. Beide sind gleich. So läuft der Film als Schleife (Loop).*

## 1. Das Wichtigste auf einer Seite

- **Format:** 1080 × 1920, 30 Bilder je Sekunde, hochkant. Intern wird doppelt so groß gerechnet und sauber verkleinert.
- **Verfahren:** flach 2D, nur Three.js, Kamera ohne Perspektive (orthografisch). Kein Blender.
- **Alles hängt nur von der Zeit `t` ab.** Bild n allein gerendert sieht genauso aus wie im Durchlauf. Kein Zähler, kein Zufall ohne Seed.
- **Nie feste Sekunden schreiben.** Jede Handlung hängt an einem Wort: `wort(28, 'Strohhut')`. Dann stimmt der Film auch, wenn die Stimme neu kommt.
- **Gesagt = gezeigt, im selben Moment.** Kein Satz ohne sichtbare Handlung.
- **Alle 2–3 s etwas Neues:** Schnitt, Punch-in, neue Handlung oder neuer Ortsteil.
- **Hauptfiguren groß:** 45–65 % der Bildhöhe. Totalen höchstens 1,5 s.
- **Messen statt schätzen:** Figurengröße und längstes Fenster ohne Schnitt je Szene mit dem Messmodus prüfen.
- **Untertitel nie auf Gesichtern.** Wort für Wort, abwechselnd weiß und rot.
- **Kein verletztes Kind zeigen.** Blut nur dezent.
- **Loop:** letztes Bild = erstes Bild. Am Filmende Nachlauf lassen.
- **Markenzeichen** „ani.verse“ mit „22“ eingearbeitet, an 2–4 Stellen (im Vorbild 6).

## 2. Der Ablauf von Skript bis Film

| Nr. | Schritt | Ergebnis | Vorbild im Paket |
|---|---|---|---|
| 1 | Skript mit Satznummern schreiben | `skript_v1.md`: jeder Satz hat eine Nummer, Abschnitte A, B, C … | `beispiel_ruffyleben01/skript_v1.md` |
| 2 | Bauplan schreiben | Szenenliste: je Szene Ort, Figuren, je Satz Wort → Bild, Kamera, Übergang, Untertitel-Lage, Geräusche | `beispiel_ruffyleben01/BAUPLAN.md` |
| 3 | Orte bauen | je Ort eine Datei mit Boden, Ankern, `zeichne(t)` | `AUFTRAG_ORTE.md`, Heft 02 |
| 4 | Platzhalter-Stimme | grobe Tonspur nur fürs Timing → erste `zeiten.json` | Abschnitt 9 |
| 5 | Szenen bauen | je Abschnitt eine Datei `szenen/abschnitt_X.js` | `AUFTRAG_SZENEN.md`, Abschnitt 5–7 |
| 6 | Prüfer je Abschnitt | Vorschau, Kontaktblätter, Messwerte, Fehlerliste A/B/C | Abschnitt 8 |
| 7 | Fehler beheben | nur die betroffenen Szenen | Abschnitt 8 |
| 8 | Echte Stimme | ElevenLabs, in Blöcken von 3–6 Sätzen | Abschnitt 9 |
| 9 | Wortzeiten einsetzen | neue `daten/zeiten.json` aus der echten Stimme (Whisper) | Abschnitt 9 |
| 10 | Geräuschliste und Musikplan | je Szene alles, was klingt; Musik je Abschnitt | Abschnitt 10 |
| 11 | Mischung | eine Tonspur, Stimme vorn | Abschnitt 10 |
| 12 | Rendern in Stücken | je ca. 600 Bilder ein Stück | Abschnitt 11 |
| 13 | Zusammenfügen | Stücke + Ton → fertiges Video | Abschnitt 11 |
| 14 | Loop prüfen | erstes und letztes Bild nebeneinander ansehen | Abschnitt 12 |

Wichtig bei der Reihenfolge:

- **Erst alles am Plan prüfen, dann bauen.** Skript, Einstellungen, Figuren-Plätze und Untertitel-Lagen stehen im Bauplan, bevor Code entsteht.
- **Platzhalter-Stimme vor den Szenen.** Die Szenen brauchen Wortzeiten. Die Platzhalter-Zeiten sind ungefähr richtig. Darum hängt alles an Wörtern, nie an Sekunden.
- **Echte Stimme erst am Ende.** Sie kostet Geld. Vorher muss der Wortlaut fest sein. Je Block genau eine Aufnahme.
- **Guthaben vor dem Bau prüfen** (ElevenLabs). Ohne Guthaben bleibt der Film stumm liegen.
- **Schwere Szenen** (Umarmung, Knien, Liegen, Tragen) baut das stärkste Modell. Sie werden an Einzelbildern in voller Größe geprüft.
- **Nach einer Änderung nie den ganzen Film neu rendern.** Nur die geänderten Stücke.

### 2.1 Das Skript

- Jeder Satz hat eine Nummer. Die Nummer ist der Schlüssel für alles: Szene, Stimme, Untertitel, Geräusch.
- Kopf des Skripts: Titelvorschlag (als Frage), **Botschaft in einem Satz**, Umfang, Sprecher, offene Fäden.
- Sätze, die eine Figur selbst spricht, beginnen mit `[Name]`. Beispiel: `29. [Shanks] Pass gut darauf auf. …`
- Richtwert: 3,3 gesprochene Wörter je Sekunde.
- Du-Form, kurze Sätze, einfache Wörter. Einstieg mit einer seltsamen Tat (Satz 1: „Du bist sieben Jahre alt und rammst dir ein Messer unter das linke Auge.“).
- **Offene Fäden:** Dinge, die früh gesetzt und spät aufgelöst werden (Gummi, Zettel von Ace, Strohhut, nicht schwimmen). Sie halten den Zuschauer bis zum Ende.
- Die Botschaft spricht der Erzähler am Schluss aus (Satz 203). Danach kommt nur noch der Loop-Satz.

### 2.2 Der Bauplan

Der Bauplan ist eine Tabelle. Eine Zeile je Szene. Spalten:

| Spalte | Inhalt |
|---|---|
| Szene | Kennung, z. B. `B07` (Abschnitt B, siebte Szene) |
| Sätze (s) | von–bis und geschätzte Länge |
| Ort | Datei und Ansicht, Tageszeit |
| Figuren | wer, in welcher Fassung (Kind, 17, 19, mit/ohne Hut) |
| Handlung Wort → Bild | je Satz: `S28 „Strohhut“ → Shanks setzt ihm den Hut auf` |
| Kamera | Folge der Einstellungen mit Kürzeln, dazu `HG:` = was sich im Hintergrund bewegt (mindestens 3 Dinge) |
| Ein | Übergang von der Szene davor |
| UT | Lage der Untertitel (oben, mitte, unten) |
| Geräusche | alles, was in der Szene klingt |

Kürzel der Kamera: **W** weit · **HT** Halbtotale (Kopf bis Knie) · **GK** Ganzkörper · **ÜS** über die Schulter · **V** von hinten · **U** von unten · **O** von oben · **MF** Mitfahrt · **PI→X** harter Punch-in auf X.

Weitere Teile des Bauplans: Regeln für alle Agenten (Abschnitt 0), Wiedererkennungsbilder der Fäden, Orteliste mit Farbpalette, Posen und Requisiten je Figur, Markenzeichen-Stellen.

### 2.3 Arbeit aufteilen

- Skript: ein Agent. Bauplan: ein Agent. Nie aufteilen.
- Orte: mehrere Agenten, je eine Orte-Liste. Auftrag: `AUFTRAG_ORTE.md`.
- Szenen: Pakete aus 1–3 Abschnitten (im Vorbild 8 Pakete). Auftrag: `AUFTRAG_SZENEN.md`.
- Jeder Agent ändert nur seine Dateien. Braucht er etwas Eigenes, legt er `szenen/hilf_<X>.js` an.
- Fehlt ein Ort noch: 5 Minuten warten, dann den ähnlichsten nehmen und mit `// TODO ORT` markieren.
- Nach dem Bau prüft je Abschnitt ein **frischer, unabhängiger Prüfer**. Erst danach wird behoben.

## 3. Der Film-Motor: Ordner

```
code/film/ruffyleben01/
  index.html          Seite, die der Renderer öffnet
  szene.js            Zeitleiste: lädt Zeiten und Szenen, zeichnet Bild n
  daten/zeiten.json   Satz- und Wortzeiten (aus der Stimme gemessen)
  motor/              zeit.js, buehne2d.js, bewegung_plus.js, uebergang.js,
                      untertitel.js, effekte2d.js, markenzeichen2d.js,
                      LIESMICH_PLUS.md (Nachschlagewerk für Szenen)
  szenen/             abschnitt_A.js … abschnitt_P.js (die Szenen)
                      hilf_plus.js (Ort, Figur, Kamera, Untertitel-Lage)
                      hilf_faeden.js (Wiedererkennungsbilder)
                      hilf_<X>.js (Eigenes je Paket), _test_plus.js (Muster)
  orte/               je Ort eine Datei
```

Für einen neuen Film: den Ordner kopieren, `daten/` und `szenen/abschnitt_*.js` neu schreiben, Motor und Helfer behalten.

## 4. szene.js – die Zeitleiste

`szene.js` macht fünf Dinge:

1. **Zeiten laden:** `daten/zeiten.json`. Fehlt sie, liest der Motor `daten/skript.json` und rechnet mit 2,4 s je Satz (Ersatz). Aufbau von `skript.json`: `{ "saetze": [{ "nr": 1, "abschnitt": "A", "text": "…" }] }`. Eine der beiden Dateien muss da sein.
2. **Szenenlisten laden:** alle `szenen/abschnitt_X.js`, die es gibt. Fehlt eine, wird sie übersprungen.
3. **Zeit je Szene rechnen:** Eine Szene läuft von `satz(von).start` bis `satz(bis + 1).start`. Die Pause nach dem letzten Satz gehört also noch zur Szene.
4. **Je Bild:** nötige Szenen bauen (auch die Nachbarszene für den Übergang), zeichnen, Übergang mischen, Untertitel darüberlegen, ausgeben. Nicht mehr gebrauchte Szenen werden weggeräumt.
5. **Auskunft geben:** `window.film` (Dauer, Bilder, Szenen mit Start- und Endbild) und der Messmodus.

Parameter (alle in einem `--param`, getrennt mit `;`):

| Parameter | Wirkung |
|---|---|
| `o=q:PREVIEW` | rechnet intern 1× statt 2× (schnell, für Proben) |
| `o=nur:C` | lädt nur Abschnitt C (auch `nur:C,D`). Die Filmzeit bleibt gleich. |
| `o=test:1` | lädt nur das Muster `szenen/_test_plus.js` |
| `o=test:<name>` | lädt `szenen/_<name>.js` (z. B. `bewegung`, `uebergaenge`, `faeden`, `ort_<x>`) |
| `o=ohneut:1` | ohne Untertitel |
| `o=mess:von-bis-schritt` | Messmodus, siehe Abschnitt 8 |

Mehrere zusammen: `o=nur:C;q:PREVIEW;ohneut:1`.

### 4.1 zeiten.json

So sieht ein Satz in `daten/zeiten.json` aus (gekürzt):

```json
{ "nr": 29, "abschnitt": "B", "sprecher": "shanks",
  "text": "Pass gut darauf auf. Bring ihn mir zurück, wenn du ein großer Pirat bist.",
  "start": 97.968, "ende": 102.228,
  "woerter": [ { "w": "Pass", "s": 97.968, "e": 98.388 }, { "w": "gut", "s": 98.388, "e": 98.688 } ] }
```

- Zeiten in Sekunden Filmzeit. `sprecher` fehlt beim Erzähler.
- Oben in der Datei steht `dauer` (Filmlänge in Sekunden).

### 4.2 Zeit-Funktionen (motor/zeit.js)

| Funktion | Ergebnis |
|---|---|
| `satz(n)` | `{ start, ende, text, woerter }` des Satzes n. Nach dem letzten Satz: Filmende. |
| `wort(n, 'Text', k)` | Zeit, zu der das Wort im Satz n beginnt (k = wievieltes Vorkommen). Wortanfang genügt, Groß/Klein egal. |
| `wortEnde(n, 'Text')` | Zeit, zu der das Wort endet |
| `zitat(n)` | `{ sprecher, von, bis, woerter }`, wenn eine Figur den Satz spricht. Sonst `null`. |
| `weich(t, a, b)` | 0…1, weich von a bis b. Das wichtigste Werkzeug für jede Bewegung. |
| `huegel(t, a, b, r)` | 0 → 1 → 0 (kurze Geste) |
| `anteil`, `mische`, `klemme`, `ease` | Rechnen |
| `zufall(seed, i)`, `rauschen(x, seed)` | Zufall, der immer gleich ist |

Findet `wort()` das Wort nicht, warnt die Konsole und nimmt den Satzanfang. Deshalb die Konsole lesen.

## 5. Aufbau einer Szene

```js
{ id: 'B07',                         // Kennung wie im Bauplan
  von: 28, bis: 30,                  // Sätze. Lückenlos: bis + 1 = von der nächsten Szene
  ut: 'auto',                        // Untertitel-Lage: 'oben' | 'mitte' | 'unten' | 'auto' | 'aus' | { 53: 'oben', std: 'unten' }
  stark: ['Strohhut', 'Pass'],       // diese Wörter erscheinen größer und mit Ruck
  ein: { art: 'schub', richtung: 'links' },   // Übergang von der Szene davor
  baue(b) {                          // einmal: Ort, Figuren, Dinge anlegen, Zeiten ausrechnen
    …
    return { zeichne(t) { … } };     // je Bild: alles nur aus t setzen
  } }
```

**Feste Reihenfolge in `zeichne(t)`:**

1. `ort.zeichne(t)` – der Hintergrund lebt.
2. Je Figur **eine Grundhaltung**: `ruhe`, `gehen`, `rennen` oder `gehenVorn`. Sie setzt die Figur ganz zurück.
3. Haltungen mit Gewicht: `sitzen`, `knien`, `liegen`, `mitGewicht(…)`.
4. Zusätze: `gefuehl`, `sprechen`, `schauZu`, `greifen`, `halten`, `zeigen`, `weinen`, `erschrecken`, `schlag`, `gummiArm`. Dazu `fig.zustand` (Hut, Hände, Arme vor/hinter dem Körper).
5. `kamera(b, t, [ … ])`.
6. `fertig(fig)` für jede Figur (zeichnet, setzt Gehaltenes, Schatten).
7. `autoUt(b, [figuren])` – wählt die Untertitel-Lage, in der kein Kopf liegt.

Pflicht:

- `zeichne` muss auch 0,45 s vor dem Start und nach dem Ende der Szene stimmen (wegen des Übergangs).
- Wer die Grundhaltung vergisst, bekommt eingefrorene oder verrutschte Figuren.
- `gefuehl` und `zustand` immer **nach** der Grundhaltung setzen.
- Nur die Figur, die den Satz spricht, bewegt den Mund: `sprechen(fig, t, zitat(n).woerter)`. Beim Erzähler bleiben alle Münder zu.
- Koordinaten: Bühne 1080 breit, y nach oben, Boden des Orts = `ort.boden`. Figuren weiter vorn = kleineres y und höhere Ebene.
- Maßstab: Erwachsene 0,40–0,50, Kind 0,45–0,60. Das ergibt ca. 650–800 px Höhe.

Die vollständige Liste aller Bewegungen steht in `code/film/ruffyleben01/motor/LIESMICH_PLUS.md` (Abschnitt 4).

## 6. Kamera, Übergänge, Untertitel

### 6.1 kamera() – harte Schnitte und Punch-in

```js
kamera(b, t, [
  { t: -1,         auf: [shanks, kind], zoom: 1.2 },      // beide ganz im Bild
  { t: tCut,       punch: [x, y], zoom: 1.9 },            // Punch-in: harter Schnitt auf ein Detail
  { t: t29 - 0.05, auf: [shanks, kind], bisHuefte: true },// harter Schnitt zurück
  { t: tBr - 0.1,  punch: shanks, zoom: 1.75, tiefer: 0.3 },
]);
```

- Jede Zeile ist eine Einstellung. Sie gilt ab ihrer Zeit `t`. Der Wechsel ist immer ein **harter Schnitt**.
- Der Zoom bleibt in einer Einstellung fest. **Es gibt kein gleitendes Zoomen.**
- Drei Arten: frei `{ x, y, zoom }` · `{ auf: [Figuren] }` rahmt die Figuren ganz ein · `{ punch: Figur oder [x, y], zoom }` springt groß auf ein Detail.
- `fahrt: [dx, dy]` = langsame Fahrt in der Einstellung. Nur mit Grund (etwas folgen, Schiff legt ab).
- `ruhig: true` schaltet das leichte Treiben der Kamera ab. `tiefer` schiebt den Bildausschnitt beim Punch-in auf den Oberkörper.
- Nach jeder Einstellung läuft automatisch `schuetzeKoepfe`: kein Kopf breiter als ein Drittel des Bildes, kein Gesicht halb am Rand, kein Gesicht im Untertitel-Band.
- Takt: weit ↔ nah im Wechsel, alle 2–3 s. Totale höchstens 1,5 s, dann harter Schnitt nah.
- Blickwinkel wechseln: von unten, über die Schulter, Detail (Hand, Auge, Gegenstand), Gegenschuss, von oben.
- Kein Rollen, kein Kippen der Kamera.

Manche Pakete haben einen kleinen Zusatz `kam(b, t, liste)` in ihrer Hilfsdatei. Er macht alle Einstellungen um den Faktor 1,4 näher. Grund: In der ersten Runde waren die Figuren zu klein.

### 6.2 Übergänge (ein: …)

Zwischen zwei Szenen steht nie ein harter Schnitt und nie ein Schwarz- oder Weißbild.

| Art | Bild |
|---|---|
| `schub` (links, rechts, hoch, runter) | neue Szene schiebt die alte weg |
| `reissschwenk` | schneller Schwenk mit Wischspur |
| `iris` (punkt) | Kreis schließt oder öffnet sich um einen Punkt |
| `zoomPunkt` (punkt) | Fahrt in einen Punkt, z. B. ins Auge, heraus in der neuen Szene |
| `zoomBild` (rechteck) | Zoom in ein Bild, Foto oder Fenster; darin beginnt die neue Szene |
| `blinzeln` | Lider schließen, beim Öffnen ist die neue Szene da |
| `wirbel` (farbe) | Wirbel aus Farbe |
| `klinge` | Schnitt wie von einer Klinge |
| `vordergrund` (sorte, richtung) | etwas zieht vorn durchs Bild: `mantel`, `segel`, `bambus`, `welle`, `flamme`, `zeitung`, `rauch`, `wolke`, `nebel`, `schnee`, `blasen` |

- Der Übergang passt zum Inhalt: Sturz ins Wasser → `blasen` nach oben. Brand → `flamme`. Steckbrief → `zeitung`. Winterinsel → `schnee`.
- Jedes Mal einen anderen wählen. Prüfstand: `o=test:uebergaenge;ohneut:1`.

### 6.3 Untertitel

- Wort für Wort: Jedes Wort erscheint genau, wenn es gesprochen wird, mit kleinem Ruck.
- Farben abwechselnd weiß und rot, dicke schwarze Kontur. Schriftgröße 86 px.
- Wörter aus `stark` sind 1,3-mal größer und kommen mit stärkerem Ruck.
- Anzeige in Gruppen von 2–4 Wörtern, höchstens 2 Zeilen, höchstens 780 px breit.
- Lagen (Mitte des Textblocks, y von oben): **oben 425, mitte 900, unten 1275**. Der Block ist höchstens ± 125 px hoch. Damit liegt alles im sicheren Bereich 300–1400.
- Schrift x 105–885. Rechts bleiben 195 px frei (Knöpfe der Plattform).
- **Nie auf einem Gesicht.** `ut: 'auto'` und je Bild `autoUt(b, [figuren])` nach `kamera()`: Es wählt unten → oben → mitte, je nachdem, wo kein Kopf im Band liegt.
- Der Disclaimer oder ein Aufruf wird nie gesprochen. Endfrage und Abo-Knopf nur nach Alis Ja.

## 7. Drei Beispielszenen aus dem echten Film

Der Code ist unverändert aus `code/film/ruffyleben01/szenen/`. Die Kommentare rechts stehen so im Original. Vor jedem Beispiel steht eine Erklärung.

### 7.1 Dialog: B07, die Hutübergabe (Sätze 28–30)

Skript:

- 28. Zum Abschied gibt er dir seinen Strohhut.
- 29. [Shanks] Pass gut darauf auf. Bring ihn mir zurück, wenn du ein großer Pirat bist.
- 30. [Ruffy] Das mache ich! Ich werde der Piratenkönig!

![Bild 2: „gibt er“ – beide ganz im Bild, die Hand hält den Hut hin. Untertitel unten, kein Kopf im Band.](../bilder/film/05_dialog_hutuebergabe_B07.png)

*Bild 2: „gibt er“ – beide ganz im Bild, die Hand hält den Hut hin. Untertitel unten, kein Kopf im Band.*

![Bild 3: „Bring ihn mir zurück“ – Shanks spricht. Sein Kopf liegt unten, darum springt der Untertitel nach oben (autoUt).](../bilder/film/06_dialog_punch_shanks_B07.png)

*Bild 3: „Bring ihn mir zurück“ – Shanks spricht. Sein Kopf liegt unten, darum springt der Untertitel nach oben (autoUt).*

![Bild 4: „Das mache ich!“ – der Junge schiebt die Krempe hoch, Tränen. Dorfleute im Hintergrund gehen weiter.](../bilder/film/07_dialog_kind_schwur_B07.png)

*Bild 4: „Das mache ich!“ – der Junge schiebt die Krempe hoch, Tränen. Dorfleute im Hintergrund gehen weiter.*


Was die Szene lehrt:

- **Zeiten zuerst:** Die erste Zeile in `baue` rechnet alle Zeitpunkte aus Wörtern (`tGi`, `tH`, `tPass` …). Keine Sekunde ist fest.
- **Drei Phasen** über einfache Wahr/Falsch-Werte: Hut auf Shanks' Kopf → Hut in der Hand → Hut auf dem Kind.
- **Nichts bewegt sich ohne Hand:** Shanks' rechte Hand greift an den Hut (`greifen`), nimmt ihn ab und setzt ihn auf. Der Hut hängt an der Hand (`hutHand` aus `hilf_faeden.js`).
- **Nur wer spricht, bewegt den Mund:** `sprechen(shanks, t, zitat(29).woerter)`, danach `sprechen(kind, t, zitat(30).woerter)`.
- **Blickkontakt:** `schauZu` in beide Richtungen.
- **Gefühl wechselt:** traurig → schreck → traurig → wut → grinsen. Dazu `weinen` und Tränen-Tropfen.
- **Kamera:** 9 Einstellungen in ca. 9 s. Weit und nah im Wechsel. Jeder Punch-in zeigt etwas Neues.
- Shanks ist mit `einarm: true` gebaut (er hat den Arm kurz davor verloren). Figuren bleiben so, wie die Geschichte sie lässt.

```js
{ id: 'B07', von: 28, bis: 30, ut: 'auto', stark: ['Strohhut', 'Pass', 'Piratenkönig'], ein: { art: 'schub', richtung: 'links' },
  baue(b) {
    const t28 = satz(28).start, tGi = wort(28, 'gibt'), tH = wort(28, 'Strohhut'), t29 = satz(29).start, tPass = wort(29, 'Pass'), tBr = wort(29, 'Bring'), tGr = wort(29, 'großer'), t30 = satz(30).start, tIch = wort(30, 'werde') - 0.3, tPk = wort(30, 'Piratenkönig');
    const ort = legeOrt(b, baueHafen, { zeit: 'morgen' }), BO = ort.boden, HS = ort.anker.hut_stelle ?? [1210, 400];
    const SX = HS[0] - 150, KX = HS[0] + 130;
    const shanks = figur(b, erstelleShanks, { x: SX, y: BO - 10, massstab: MS, ebene: 62, name: 'shanks', einarm: true });
    const kind = kindF(b, KX, BO - 20, { verband: false });
    const hh = hutHand(b, shanks, kind, { seite: 'R', variante: 'normal' });
    const tr = traenenTropfen(b, kind);
    const tAb = tGi - 0.35, tCut = tH - 0.55, tSitzt = tH + 0.2;                                             // Hand am Hut · Schnitt aufs Kind · Hut sitzt
    return { zeichne(t) {
      ort.zeichne(t);
      const hatHut = t < tAb, inHand = t >= tAb && t < tCut, setzt = t >= tCut && t < t29 - 0.05, traegt = t >= t29 - 0.05;
      ruhe(shanks, t, { seed: 6, x: SX, y: BO - 10 }); gefuehl(shanks, 'laecheln');
      ruhe(kind, t, { seed: 3, x: KX, y: BO - 20 });
      shanks.zustand.hut = hatHut ? 1 : 0; shanks.zustand.hutHand = inHand ? 1 : 0; kind.zustand.hut = traegt ? 1 : 0;
      const kopfS = punktWelt(shanks, 'kopf', [0, masse(shanks).kopfH * 1.05]), kopfK = punktWelt(kind, 'kopf', [0, masse(kind).kopfH * 0.9]);
      hh.hut.halter.visible = setzt;
      if (t < tCut) {
        // rechte Hand greift an den eigenen Hut, nimmt ihn ab, hält ihn dem Jungen hin
        const hoch = weich(t, t28 + 0.1, tAb), hin = weich(t, tAb + 0.05, tCut);
        const ziel = [mische(kopfS[0] - 10, SX + 190, hin), mische(kopfS[1] + 20, kopfK[1] + 330, hin)];
        greifen(shanks, 'R', ziel, hoch, { handWinkel: Math.PI * (1 - 0.15 * hin) }); shanks.zustand.arm.R = 'vor';
        gefuehl(kind, 'traurig'); schauZu(kind, kopfPunkt(shanks), 0.8);
      } else if (setzt) {
        const k = mische(0.3, 1, weich(t, tCut, tSitzt)); hh.zeichne(k);
        gefuehl(kind, k > 0.9 ? 'traurig' : 'schreck');
      } else {
        // Gespräch: Shanks tippt auf die Krempe, spricht; der Junge weint unter dem Hut, schiebt ihn hoch, ruft seinen Schwur mit beiden Fäusten oben
        sprechen(shanks, t, zitat(29).woerter, { geste: false, seed: 6 });
        const kp = kopfPunkt(kind), klopf = huegel(t, tPass + 0.2, tPass + 1.2, 0.25);
        if (klopf > 0.01) { greifen(shanks, 'R', [kp[0] - 40, kp[1] + 150], klopf, { hand: 'offen' }); shanks.zustand.arm.R = 'vor'; }
        const sch = weich(t, t30 - 0.2, t30 + 0.15), fs = weich(t, tPk - 0.3, tPk);
        gefuehl(kind, t < t30 - 0.2 ? 'traurig' : fs > 0.3 ? 'grinsen' : 'wut');
        if (t >= t30) sprechen(kind, t, zitat(30).woerter, { geste: false, seed: 3 });
        if (sch > 0 && fs < 0.5) { greifen(kind, 'R', punktWelt(kind, 'kopf', [-60, masse(kind).kopfH * 0.8]), sch * (1 - fs * 2), { hand: 'offen' }); kind.zustand.arm.R = 'vor'; }
        if (fs > 0) { greifen(kind, 'L', punktWelt(kind, 'oberarm_L', [50, 250]), fs, { hand: 'faust' }); greifen(kind, 'R', punktWelt(kind, 'oberarm_R', [-50, 250]), fs, { hand: 'faust' }); kind.zustand.arm.L = 'vor'; kind.zustand.arm.R = 'vor'; }
        if (fs < 0.5) weinen(kind, t, 0.7 * (1 - sch * 0.5));
      }
      schauZu(shanks, kopfPunkt(kind), 0.8); if (traegt) schauZu(kind, kopfPunkt(shanks), 0.6);
      fertig(shanks); fertig(kind);
      tr.zeichne(t, traegt && t < tPk - 0.3 ? 0.8 : setzt ? 0.5 : 0);
      const kp2 = kopfPunkt(kind);
      kam(b, t, [
        { t: -1, auf: [shanks, kind], zoom: 1.2 },                                                                  // beide ganz: er nimmt den Hut ab
        { t: tCut, punch: [kp2[0] - 30, kp2[1] + 40], zoom: 1.9 },                                                  // PI: die Hand setzt ihm den Hut auf
        { t: t29 - 0.05, auf: [shanks, kind], zoom: 1.08, bisHuefte: true },                                         // „Pass gut darauf auf“
        { t: tPass + 0.25, punch: [kp2[0] - 20, kp2[1] + 60], zoom: 2.0 },                                          // PI: Hand auf der Krempe
        { t: tBr - 0.1, punch: shanks, zoom: 1.75, tiefer: 0.3 },                                                   // Shanks spricht
        { t: tGr - 0.1, punch: [kp2[0] + 130, kp2[1] - 60], zoom: 2.0 },                                             // der Junge unter dem Hut, Tränen
        { t: t30 - 0.25, auf: [shanks, kind], zoom: 1.08, bisHuefte: true },                                        // er schiebt die Krempe hoch
        { t: tIch - 0.15, punch: [kp2[0] + 130, kp2[1] - 70], zoom: 1.9 },                                           // „Ich werde …
        { t: tPk - 0.35, auf: [shanks, kind], zoom: 1.15 },                                                         // … der Piratenkönig!“ beide ganz, Fäuste oben
      ]);
      autoUt(b, [shanks, kind]);
    } };
  } },
```

### 7.2 Kampf: J05, Ruffy rennt durch die Soldaten (Satz 127)

Skript: 127. Du rennst durch sie hindurch. Jeden Schlag steckst du ein.

![Bild 5: „Du rennst“ – Ruffy groß vorn, die Menge füllt das Bild, ein Gegner fliegt schon.](../bilder/film/09_kampf_rennt_durch_J05.png)

*Bild 5: „Du rennst“ – Ruffy groß vorn, die Menge füllt das Bild, ein Gegner fliegt schon.*

![Bild 6: „hindurch“ – zweiter Treffer. Die Kamera fährt mit ihm mit.](../bilder/film/10_kampf_treffer_J05.png)

*Bild 6: „hindurch“ – zweiter Treffer. Die Kamera fährt mit ihm mit.*


Was die Szene lehrt:

- **Bewegung statt Stellung:** `rennen` von links nach rechts über die ganze Szene. Die Kamera hängt an Ruffys Platz (`rx`), das ist eine Mitfahrt mit Grund.
- **Treffer genau berechnet:** `tp` = der Zeitpunkt, an dem Ruffy bei jedem Gegner ankommt. Vorher zielt der Gegner, danach fliegt er auf einer Wurfbahn weg, kippt und verschwindet.
- **Jeder Treffer hat ein Bild:** Staubwolke (`wolke`), Ruffy zuckt (`erschrecken`), kurzes Schrei-Gesicht.
- **Menge im Hintergrund:** `mengeMarine` mit 70 Soldaten, die marschieren und umfallen. So lebt der Hintergrund.
- **Tiefe:** Gegner auf verschiedenen Ebenen und Höhen, nicht in einer Reihe.
- **Kamera:** 5 Einstellungen in ca. 4 s. Ein Punch-in auf das Gesicht („Zähne zusammen“) zwischen zwei Treffern.

```js
// Ruffy rennt durch die Reihen: drei Soldaten stellen sich ihm in den Weg, er steckt die Schläge ein und rennt sie über den Haufen.
{ id: 'J05', von: 127, bis: 127, ut: 'auto', stark: ['rennst', 'Schlag', 'einsteckst'], ein: { art: 'schub', richtung: 'runter' },
  baue(b) {
    const ort = legeOrt(b, baueMarine, { teil: 'platz' }), BO = ort.boden, MS = 0.42, XA = 150, XB = 1850;
    const menge = mengeMarine(b.stil, { x: 900, y: BO + 30, massstab: 0.2, anzahl: 70, breite: 2400, tiefe: 5 }); b.ebene(menge.wurzel, 56);
    const gx = [640, 1080, 1500], gegner = gx.map((x, i) => { const m = figur(b, erstelleMarine, { nr: i + 3, x, y: BO - 36 + 8 * i, massstab: 0.4, ebene: 62 + (i % 2) * 4, name: 'gegner' + i }); m.wurzel.scale.x *= -1; return m; });
    const ruffy = RV(b, XA, BO - 30, MS, 64);
    const w = gx.map(() => wolke(b, 71, 7));
    const t1 = satz(127).start, tE = satz(127).ende, ta = t1 - 0.3, tb = tE + 0.25;
    const tp = gx.map((x) => ta + (x - 110 - XA) / (XB - XA) * (tb - ta));
    return {
      zeichne(t) {
        ort.zeichne(t);
        rennen(ruffy, t, { x0: XA, x1: XB, y: BO - 30, t0: ta, t1: tb, seed: 4 }); gefuehl(ruffy, 'wut');
        const rx = ruffy.wurzel.position.x;
        gegner.forEach((m, i) => {
          const u = t - tp[i];
          if (u <= 0) { ruhe(m, t, { seed: 14 + i, x: gx[i], y: BO - 36 + 8 * i }); posenFolge(m, t, [{ t: t1 - 2, pose: 'zielen' }, { t: tp[i], pose: 'zielen' }]); gefuehl(m, 'wut'); }
          else { ruhe(m, t, { seed: 14 + i, x: gx[i] + (300 + 90 * i) * u, y: BO - 36 + 8 * i + (760 - 160 * i) * u - 1400 * u * u, staerke: 0 }); mitGewicht(m, 1, () => m.pose('umfallen'), { fuesse: false }); gefuehl(m, 'schreck'); kippe(m, (i % 2 ? 1 : -1) * 4 * u, [0, 700]); m.wurzel.visible = u < 1.2; if (m.schatten) m.schatten.visible = false; }
          erschrecken(ruffy, t, tp[i], { von: [gx[i], BO + 400], rest: 0.05, dauer: 0.45, staerke: 0.6 });
          if (u > -0.05 && u < 0.3) gefuehl(ruffy, 'schrei');
          w[i].zeichne(t, tp[i], [gx[i] - 70, BO + 330], { radius: 130, dauer: 0.5 });
        });
        menge.zustand.t = t; menge.zustand.marsch = 0.6; menge.zustand.tempo = 6; menge.zustand.rennen = 0.4; menge.zustand.richtung = -1; menge.zustand.umfall = klemme(anteil(t, t1, tE)); menge.zustand.umfallRichtung = 'x'; menge.aktualisiere();
        kamera(b, t, [
          { t: t1 - 1, x: rx + 260, y: BO + 420, zoom: 1.1 },                                    // er rennt auf die Reihe zu
          { t: tp[0] - 0.3, x: rx + 90, y: BO + 400, zoom: 1.45 },                               // erster Schlag, er rennt durch
          { t: tp[1] - 0.4, punch: ruffy, zoom: 2.0, tiefer: 0.8 },                              // Zähne zusammen
          { t: tp[1] - 0.08, x: rx + 90, y: BO + 400, zoom: 1.45 },                              // zweiter
          { t: tp[2] - 0.4, x: rx + 200, y: BO + 420, zoom: 1.15 },                              // dritter, weiter aufs Gerüst zu
        ]);
        fertig(ruffy); gegner.forEach(fertig);
        autoUt(b, [ruffy, ...gegner]);
      },
    };
  } },
```

### 7.3 Ruhiger Gefühlsmoment: J11, Jinbe zieht Ruffy hoch (Sätze 138–139)

Skript:

- 138. Du denkst, du hast alles verloren.
- 139. [Jinbe] Zähl nicht, was du verloren hast. Zähl, was du noch hast!

![Bild 7: Ruffy liegt verdreht im Gras, nicht steif wie ein Brett. Der Hut liegt links daneben. Jinbe kniet.](../bilder/film/13_ruhig_liegt_J11.png)

*Bild 7: Ruffy liegt verdreht im Gras, nicht steif wie ein Brett. Der Hut liegt links daneben. Jinbe kniet.*

![Bild 8: Jinbe hat ihn an der Weste hochgezogen. Gesicht an Gesicht, Tränen. Untertitel oben, weil unten die Gesichter sind.](../bilder/film/14_ruhig_gesicht_an_gesicht_J11.png)

*Bild 8: Jinbe hat ihn an der Weste hochgezogen. Gesicht an Gesicht, Tränen. Untertitel oben, weil unten die Gesichter sind.*


Was die Szene lehrt:

- **Liegen natürlich:** Pose `am_boden`, dazu einzelne Gelenke leicht verdreht und ein Kopf, der sich leise bewegt. Auch im Liegen gibt es keinen Stillstand.
- **Ein einziger Wert steuert alles:** `hoch` (0 = liegt, 1 = kniet). Aus ihm folgen Platz, Pose, Blick und Hände.
- **Von außen gepackt:** Jinbes Faust greift an einen Punkt auf Ruffys Brust (`punktWelt(ruffy, 'brust', …)`). Die Hand folgt dem Körper.
- **Höhepunkt nah am Gesicht**, mit Tränen (`traenenTropfen`). Aber nie näher als Kopf und Schultern beider Figuren.
- **Ruhe heißt nicht Standbild:** 5 Einstellungen, die Kamera treibt leicht, Blätter und Gras bewegen sich.
- Die Figur für diese Zeit (`RV` = Ruffy mit Verband, ohne Hut) ist oben in der Datei als kurze Funktion angelegt.

```js
{ id: 'J11', von: 138, bis: 139, ut: 'auto', stark: ['verloren', 'Zähl', 'noch hast'], ein: { art: 'wirbel', farbe: 0x7a9a5a },
  baue(b) {
    const ort = legeOrt(b, baueFrauen, { teil: 'lichtung', zeit: 'tag' }), BO = ort.boden, L = ort.anker.lichtung ?? [800, 400];
    const RX = L[0] + 150, RX1 = L[0] - 60, RY = BO - 40, JX = L[0] + 290, JY = BO + 30, MS = 0.42;
    const felsen = gruppe(b, 56); for (const [dx, r] of [[-430, 60], [-330, 36], [560, 55]]) felsen.add(form(b.stil, ellipse(L[0] + dx, BO - 30, r * 1.6, r, 0, 18), 0x8a8478, { ordnung: 0, kontur: 1.2 }));
    const jinbe = figur(b, erstelleJinbe, { x: JX, y: JY, massstab: MS, ebene: 60, name: 'jinbe' });
    const ruffy = RV(b, RX, RY, MS, 64, { hut: false });
    const hut = ding(b, erstelleStrohhut, { massstab: 0.36, ebene: 62, punkt: 'mitte' }), trR = traenenTropfen(b, ruffy, { ebene: 68 });
    const s138 = satz(138), s139 = satz(139), t1 = s138.start, tVerl = wort(138, 'verloren'), t2 = s139.start, tZ = wort(139, 'Zähl', 1), tZ2 = wort(139, 'Zähl', 2), tE = s139.ende, Z = zitat(139);
    return {
      zeichne(t) {
        ort.zeichne(t);
        const hoch = weich(t, t2 + 0.1, t2 + 0.85), pack = weich(t, t2 - 0.45, t2 + 0.05);
        // Ruffy: liegt verdreht auf dem Rücken, starrt in den Himmel, Tränen; wird an der Weste hochgezogen und kniet dann
        ruhe(ruffy, t, { seed: 3, x: mische(RX, RX1, hoch), y: RY + 40 * Math.sin(Math.PI * hoch), staerke: 0.4 + 0.6 * hoch, blick: false });
        mitGewicht(ruffy, 1 - hoch, () => { ruffy.pose('am_boden'); const R = ruffy.knochen; R.unterschenkel_R.rotation.z += 0.7; R.oberschenkel_R.rotation.z += 0.25; R.unterschenkel_L.rotation.z -= 0.3; R.unterarm_L.rotation.z += 0.45; R.kopf.rotation.z += 0.08 * Math.sin(t * 1.3); }, { fuesse: false });
        knieSitz(ruffy, hoch, { hoch: 0.62 });
        const RK = ruffy.knochen, RZ = ruffy.zustand; RZ.hut = false; RZ.traenen = 0.8;
        gefuehl(ruffy, t < t2 ? 'traurig' : hoch < 1 ? 'schreck' : 'weinen'); if (hoch > 0.3) { RK.kopf.rotation.z -= 0.1 * hoch; schauZu(ruffy, kopfPunkt(jinbe), hoch); for (const [X, q] of [['L', 1], ['R', -1]]) greifen(ruffy, X, [ruffy.wurzel.position.x + q * 120, RY + 90], hoch, { hand: 'locker' }); }
        // Jinbe: kniet hinter ihm (ein Knie), beugt sich vor, packt die Weste, zieht ihn hoch, redet
        ruhe(jinbe, t, { seed: 6, x: JX, y: JY }); knien(jinbe, 1, { bein: 'L', haende: 'knie' });
        const JK = jinbe.knochen; JK.brust.rotation.z += 0.1 * pack * (1 - hoch); JK.bauch.rotation.z += 0.08 * pack * (1 - hoch);
        const bp = punktWelt(ruffy, 'brust', [0, 30]);
        greifen(jinbe, 'R', [bp[0] + 14, bp[1] + 6], pack, { hand: 'faust' }); jinbe.zustand.arm.R = 'vor';
        gefuehl(jinbe, t < t2 - 0.5 ? 'ernst' : 'wut'); schauZu(jinbe, kopfPunkt(ruffy), 0.9); if (Z) sprechen(jinbe, t, Z.woerter, { geste: false });
        const hand = weich(t, tZ2 - 0.15, tZ2 + 0.25); if (hand > 0) greifen(jinbe, 'L', [JX + 250, JY + 700], hand, { hand: 'offen' });
        hut.halter.position.set(L[0] - 300, BO - 24, 0); hut.halter.rotation.z = 0.25;
        const kR = kopfPunkt(ruffy), kJ = kopfPunkt(jinbe);
        kamera(b, t, [
          { t: t1 - 1, x: RX - 110, y: BO + 400, zoom: 1.12 },                                   // Ruffy liegt im Gras, Jinbe kniet hinter ihm
          { t: Math.max(t1 + 1.0, tVerl - 0.3), x: kR[0] + 60, y: kR[1] + 40, zoom: 2.0 },      // sein Gesicht: leerer Blick, Tränen
          { t: t2 - 0.45, x: L[0] + 110, y: BO + 430, zoom: 1.15 },                              // Jinbe packt ihn an der Weste und zieht ihn hoch
          { t: tZ + 0.35, x: (kR[0] + kJ[0]) / 2, y: (kR[1] + kJ[1]) / 2 - 40, zoom: 1.7 },      // Gesicht an Gesicht
          { t: tZ2 - 0.1, x: L[0] + 110, y: BO + 430, zoom: 1.15 },                              // „Zähl, was du noch hast!“
        ]);
        fertig(ruffy); fertig(jinbe); trR.zeichne(t, RZ.traenen);
        autoUt(b, [ruffy, jinbe]);
      },
    };
  } },
```

### 7.4 Kurz und still: B08, der Junge bleibt am Strand (Satz 31)

![Bild 9: „Dann segelt er weiter“ – weite Einstellung. Der Junge klein links, das Schiff legt ab. Hier darf die Figur klein sein: Das Bild sagt „allein“.](../bilder/film/08_ruhig_strand_B08.png)

*Bild 9: „Dann segelt er weiter“ – weite Einstellung. Der Junge klein links, das Schiff legt ab. Hier darf die Figur klein sein: Das Bild sagt „allein“.*


Die kürzeste Szene des Abschnitts. Sie zeigt, wie ein Ort verändert wird (das Schiff aus dem Ort wird kleiner gerechnet) und wie eine weite Einstellung mit einer langsamen Fahrt (`fahrt`) Gefühl trägt.

```js
// ================================================================================================================ B08 (Satz 31)
// Strand am Morgen: der Junge groß vorn, Hände an der Krempe, hinter ihm legt die Red Force ab · weit: er bleibt klein am Strand zurück, das Schiff wird kleiner
{ id: 'B08', von: 31, bis: 31, ut: 'auto', stark: ['segelt', 'Strand'], ein: { art: 'iris', punkt: [540, 1100] },
  baue(b) {
    const t31 = satz(31).start, tSeg = wort(31, 'segelt'), tUnd = wort(31, 'Und'), tStr = wort(31, 'Strand');
    const ort = legeOrt(b, baueHafen, { zeit: 'morgen', schiff: true, brandung: false }), BO = ort.boden;
    const KX = 610, KY = BO - 60;
    const kind = kindF(b, KX, KY, { hut: true });
    const tr = traenenTropfen(b, kind);
    const schiffG = ort.schichten.find((s) => s.ebene === 29)?.gruppe;
    const tFahrt0 = tSeg - 0.2;
    return { zeichne(t) {
      ort.zeichne(t);
      // Red Force fährt weg: wird kleiner und rückt Richtung Horizont (um den Heck-Mittelpunkt skaliert)
      if (schiffG) { const u = weich(t, tFahrt0, tFahrt0 + 3.2), sc = 1 - 0.7 * u; schiffG.scale.set(sc, sc, 1); schiffG.position.set(1050 * (1 - sc) + 360 * u, 500 * (1 - sc) + 70 * u, 0); }
      ruhe(kind, t, { seed: 3, x: KX, y: KY }); kind.zustand.hut = 1;
      pose(kind, 1, 'huthalten'); gefuehl(kind, t < tStr ? 'traurig' : 'trotzig');
      if (t < tUnd) weinen(kind, t, 0.5);
      fertig(kind);
      tr.zeichne(t, t < tUnd ? 0.7 : 0.2);
      const kp = kopfPunkt(kind);
      kam(b, t, [
        { t: t31 - 1, punch: [kp[0] + 40, kp[1] - 110], zoom: 2.0, ruhig: true },                                // der Junge groß, Hände an der Krempe; hinter ihm das Schiff
        { t: tSeg + 0.75, x: 900, y: 930, zoom: 0.62, fahrt: [60, 0], ruhig: true },                              // das Schiff legt ab
        { t: tUnd - 0.1, x: 820, y: 880, zoom: 0.75, fahrt: [150, 0], ruhig: true },                              // W: er bleibt am Strand zurück, das Schiff wird klein
      ]);
      autoUt(b, [kind]);
    } };
  } },
```

## 8. Prüfen: Vorschau, Kontaktblatt, Messmodus

### 8.1 Vorschau und Kontaktblatt

Muster der Befehle (genaue Pfade: `code/LIESMICH.md`):

```bash
# Einzelbild in voller Qualität. Bild n = Sekunde × 30
node render/render.mjs film/ruffyleben01 --bild 2940 --param "o=nur:B" --aus pruefung/B/b2940.png
# Vorschau-Clip in halber Größe
node render/render.mjs film/ruffyleben01 --von 2700 --sekunden 12 --vorschau --param "o=nur:B;q:PREVIEW" --aus pruefung/B/b.mp4
# Kontaktblatt mit 2 Bildern je Sekunde
ffmpeg -y -i b.mp4 -vf "fps=2,scale=216:-1,tile=8x6" -frames:v 1 B_kontakt_1.png
```

- Der Renderer nimmt nur **einen** `--param`. Kein `&` darin.
- Nie zwei Renders gleichzeitig starten. Auf Alis PC läuft alles über eine Warteschlange. In der Cloud gibt es sie nicht: einfach nacheinander rendern.
- **Jedes Kontaktblatt ansehen** und abhaken: Figuren ganz im Bild · Gesichter frei · Handlung passt zum Satz · kein 3-s-Fenster ohne Ereignis · nichts geht durch etwas · nichts schwebt · Untertitel-Lage · Hintergrund vollständig.
- Verdächtige Stellen als Einzelbild in voller Größe ansehen. Hände, Umarmungen und liegende Figuren immer groß prüfen.
- Die Konsole lesen: Fehler, fehlende Wörter, Warnungen zu Gelenkgrenzen.
- Höchstens 2 Korrekturrunden je Abschnitt. Danach nur noch das Betroffene.

### 8.2 Messmodus

```bash
node render/render.mjs film/ruffyleben01 --bild 0 --param "o=nur:B;mess:2700-3300-5" --bericht mess_B.json
```

- `mess:von-bis-schritt` in Bildnummern. Der Bericht enthält je Bild: Szene, Punch-in ja/nein, Zoom und je sichtbarer Figur den Rahmen des Kopfes und der ganzen Figur in Bildpunkten.
- Ist `kopf` im Bericht leer (`null`, bei Nami und Sanji so gemessen): Figurgröße aus `ganz` nehmen und den Kopf mit `kopfImBild(b, fig)` aus `szenen/hilf_plus.js` prüfen.
- Daraus je Szene rechnen:
    - **Zeitanteil, in dem die größte Figur mindestens 40 % der Bildhöhe hat.** Ziel: mindestens 60 % der Zeit.
    - **Längstes Fenster ohne Schnitt oder Handlung.** Ziel: höchstens 3 s.
    - Kopf im Untertitel-Band? Kopf breiter als 350 px (ein Drittel der Bildbreite)? Kopf am Rand angeschnitten?
- **Messen, nicht schätzen.** Auf dem kleinen Kontaktblatt sehen winzige Figuren oft „gut genug“ aus.

### 8.3 So nicht: drei Bilder aus der ersten Runde

Diese Bilder stammen aus der ersten Fassung von Abschnitt G. Sie wurden zurückgegeben.

![So nicht 1: Die Figur ist winzig. Oben Himmel, unten Mauer, dazwischen fast nichts. Die Einstellung stand über 4 s.](../bilder/film/so_nicht_1_figur_winzig.png)

*So nicht 1: Die Figur ist winzig. Oben Himmel, unten Mauer, dazwischen fast nichts. Die Einstellung stand über 4 s.*

![So nicht 2: Sieben Figuren in einer Reihe, alle klein, die halbe Bildhöhe ist leere Mauer. Keine Tiefe.](../bilder/film/so_nicht_2_reihe_klein.png)

*So nicht 2: Sieben Figuren in einer Reihe, alle klein, die halbe Bildhöhe ist leere Mauer. Keine Tiefe.*

![So nicht 3: Ruffy ruft seinen wichtigsten Satz, ist aber nur ein Viertel so hoch wie das Bild.](../bilder/film/so_nicht_3_sprecher_klein_bild_leer.png)

*So nicht 3: Ruffy ruft seinen wichtigsten Satz, ist aber nur ein Viertel so hoch wie das Bild.*

![So ist es richtig: derselbe Satz nach der Korrektur. Ruffy füllt das Bild, Kopf bis Knie, Gefühl im Gesicht.](../bilder/film/18_nachher_figur_gross_G05.png)

*So ist es richtig: derselbe Satz nach der Korrektur. Ruffy füllt das Bild, Kopf bis Knie, Gefühl im Gesicht.*


## 9. Stimme

### 9.1 Regeln

- **Erzähler:** KonradKlar (ElevenLabs, Modell `eleven_v4`). Figuren sprechen mit eigener Rollenstimme. Liste: `beispiel_ruffyleben01/stimmen.md`.
- **Blöcke von 3–6 Sätzen.** Zusammenhängende Sätze eines Sprechers in einer Aufnahme. Nie jeden Satz einzeln. So laufen Betonung und Atem durch.
- **Jeder Satz bekommt einen Gefühls-Tag:** `[excited]`, `[sad]`, `[whispers]`, `[shocked]`, `[angry]`, `[serious]` … Das Gefühl wechselt mit dem Inhalt. Monoton ist verboten.
- **Nie stauchen, nie dehnen, nie mitten im Satz schneiden.** Das Bild richtet sich nach der Stimme, nie umgekehrt.
- **Normales Tempo.** Nichts schneller machen.
- Natürliche Pausen und Atmer bleiben. Nur echte Aussetzer ab ca. 0,75 s kürzen. Trennen nur in Satzpausen.
- Wortenden mindestens 0,1 s ausklingen lassen, weich blenden. Pausen zwischen Sätzen verschieden lang (0,2–0,5 s).
- **Gesprochen wird ab Sekunde 0 bis zum Ende.**
- Alte Aufnahmen wiederverwenden, wenn der Satz gleich ist. Bei Änderungen nur den geänderten Block neu.
- **Erst prüfen, dann bezahlen:** neuen Wortlaut zuerst mit einer kostenlosen Stimme testen. ElevenLabs erst am Schluss, je Block genau eine Aufnahme.

### 9.2 Die Kette im Vorbild

1. **Blockplan:** Sätze zu Blöcken ordnen (im Vorbild 96 Blöcke), je Block Sprecher, Text mit Tags, Zeichenzahl.
2. **Platzhalter-Stimme:** kostenlose lokale Stimme, nur für das Timing. Daraus die erste `zeiten.json`.
3. **Szenen bauen und prüfen** mit diesen Zeiten.
4. **Echte Stimme:** je Block eine Aufnahme. Blöcke mit Pausen von 0,2–0,5 s aneinanderlegen → eine Stimmspur.
5. **Wortzeiten messen:** die fertige Stimmspur mit Whisper abhören (Wortzeiten), mit dem Skript abgleichen → neue `daten/zeiten.json`.
6. **Abweichungen prüfen:** fehlende oder verschluckte Wörter, falsche Aussprache. Nur den betroffenen Block neu.
7. Film neu ansehen: Weil alles an Wörtern hängt, passt die Handlung von selbst. Nur lange Pausen prüfen (Abschnitt 13, „kein Stillstand“).

Im Vorbild wuchs der Film durch die echte Stimme von ca. 10 min (Schätzung) auf 13:15 min. Kein Code musste umgeschrieben werden.

## 10. Geräusche, Musik, Mischung

### 10.1 Geräuschliste

- Je Szene alles auflisten, was im Bild in echt klingt, und jedes abhaken. Fehlt eines, ist es ein Fehler.
- Auch was in echt stumm ist, bekommt einen Effektton (Klinge blinkt → Blinkton).
- Jeder Eintrag hängt wie das Bild an einem Wort:

```json
{ "szene": "A01", "satz": 1, "wort": null, "versatz_s": 0.0,
  "sound_id": "hafen_wellen", "datei": "ambience/hafen_wellen.mp3",
  "lautstaerke_db": -26.0, "dauer_s": null, "schleife": true, "bis_satz": 2,
  "was": "Wellen am Rumpf" }
```

- `wort: null` = Satzanfang. `schleife: true` = Raumton bis zum Ende von `bis_satz`.
- `lautstaerke_db` ist der Abstand zur Stimme. Raumtöne ca. −26 bis −28, Ereignisse lauter.
- Im Vorbild: 813 Einträge, 255 verschiedene Geräusche.
- Quellen in dieser Reihenfolge: Pixabay, Mixkit, dann eigene erzeugte Geräusche. Nie etwas nur ungefähr Passendes nehmen.

### 10.2 Musikplan

- Durchgehend Musik, leise unter der Stimme. Episch oder spannend, sie steigert sich zur Wendung.
- Je Abschnitt ein Stück, passend zur Stimmung. Wechsel an Szenengrenzen.
- Pegel: 21–25 LU unter der Stimme, solange gesprochen wird. In Sprechpausen 6 dB lauter.

### 10.3 Mischung (Werte des Vorbilds)

| Was | Wert |
|---|---|
| Format | Stereo, 48 kHz, 24 bit, genau so lang wie der Film |
| Gesamtpegel | −14 LUFS, Spitzen höchstens −1 dBFS |
| Raumtöne beim Sprechen | −5 dB |
| Ereignisse beim Sprechen | −3 dB |
| Alle Geräusche zusammen | nie lauter als Stimme −6 dB |
| Blenden | mindestens 30 ms |
| Geräusch über die Szenengrenze | klingt in 0,4 s aus |

- **Die Stimme steht immer vorn.** Geräusche und Musik werden beim Sprechen abgesenkt.
- Ein Geräusch klingt nur, solange seine Quelle im Bild ist.
- Nach dem Mischen den Ton mit Whisper abhören und mit dem Skript vergleichen. Versteht Whisper ein Wort schlecht, ist dort etwas zu laut.
- Lautheit, Spitzen, Stille und Standbild prüft Ali selbst mit seinem Vor-Versand-Check.

## 11. Rendern in Stücken und Zusammenfügen

- Erst wenn die Vorschau fehlerfrei ist, in voller Qualität rendern.
- **In Stücken von ca. 600 Bildern** (20 s). Jedes Stück als eigene Datei. Bleibt ein Stück hängen: abbrechen und nur dieses neu starten.
- Volle Qualität: ohne `q:PREVIEW` (intern doppelte Größe, sauber verkleinert).
- Muster:

```bash
# Stück 7 = Bilder 3600 bis 4199
node render/render.mjs film/ruffyleben01 --von 3600 --sekunden 20 --aus ausgabe/stueck_007.mp4
# Stücke ohne neues Kodieren aneinanderhängen, dann Ton anlegen
ffmpeg -f concat -safe 0 -i liste.txt -c copy bild.mp4
ffmpeg -i bild.mp4 -i mix_final.wav -c:v copy -c:a aac -b:a 192k -shortest film_v1.mp4
```

- Upload-Datei mit mindestens 16 Mbit/s. Zu groß? Bitrate senken, nie Auflösung oder Bildrate.
- **Nach einer Änderung nur die betroffenen Stücke neu rendern** und einsetzen. Unverändertes per Prüfsumme nachweisen.
- Zwischenbilder nach dem Zusammenfügen löschen.
- Nähte prüfen: an jeder Stückgrenze und jeder Abschnittsgrenze zwei Bilder davor und danach nebeneinander ansehen. Kein Sprung, kein Schwarzbild.
- Jede neue Fassung bekommt einen neuen Namen (`_v2`). Alte Fassungen nie überschreiben.

## 12. Der Loop

- **Letztes Bild = erstes Bild.** Im Vorbild zeichnet dieselbe Funktion beide: `startbild(b)` aus `hilf_faeden.js`.
    - In A01: `sb.zeichne(t − satz(1).start, { arm })`.
    - In P04: `sb.zeichne(t − Filmende, { arm: 1 })`. Bei `u = 0` ist das Bild genau das erste.
- Der letzte Satz führt zurück in den Anfang: „Und angefangen hat das alles mit einem Jungen, einem Piratenschiff und einem Messer.“ (Satz 204)
- **Nachlauf am Filmende:** Nach dem letzten Wort noch kurz Bild und Ton lassen, damit der Übergang in den Anfang weich ist. Das letzte Wort darf nicht abgeschnitten werden.
- Kein Schwarzbild am Anfang oder Ende. Das erste Bild zeigt sofort Inhalt, gesprochen wird ab Sekunde 0.
- Prüfen: erstes und letztes Bild in voller Größe nebeneinander (Bild 1 oben). Die Figur, die Kamera und der Hintergrund müssen gleich stehen. Nur der Untertitel darf anders sein.

## 13. Alle Lehren (Pflicht)

### Bild und Figuren

- **Figurengröße 45–65 %** der Bildhöhe für Hauptfiguren. Das Hochformat ist gefüllt.
- **Totalen höchstens 1,5 s**, dann harter Schnitt nah. Ausnahme: Die Weite ist die Aussage (Bild 9).
- **Kein Stillstand, auch nicht in Pausen.** Zwischen zwei Sätzen können 0–6 s liegen. Jede Lücke bekommt Handlung aus der Geschichte, an die Satzgrenze gehängt. Ist die Pause kurz, wird sie einfach abgeschnitten.
- **In jedem 2–3-s-Fenster** ein neuer Schnitt oder Blickwinkel und sichtbare Körperbewegung der Hauptfiguren.
- **Figuren in der Tiefe staffeln**, nicht in einer Reihe aufstellen. Nicht immer links und rechts an derselben Stelle.
- **Figuren ganz im Bild:** Kopf bis mindestens Hüfte. Gesicht nie angeschnitten, höchstens ein Drittel der Bildbreite. Beide Gesprächspartner komplett sichtbar.
- **Nichts bewegt sich ohne Hand.** Dinge sitzen fest in der Faust (`halten`). Nichts schwebt, niemand geht durch Gegenstände, Füße am Boden.
- **Gehen:** keine langen Wege im Profil. Die Figuren sind von vorn gezeichnet. Wege kurz halten (bis ca. 3 s), sonst Schnitt, Kamerafahrt oder `gehenVorn`.
- **Sitzen** nur auf einem Sitz mit sichtbarer Oberseite (`sitzKiste`).
- **Liegende Figuren natürlich**, nicht steif wie ein Brett.
- **Mimik:** Gesicht je Gefühl wechseln, Blickkontakt, blinzeln, Zuhörer reagieren. Höhepunkte nah am Gesicht mit Tränen.
- **Hintergrund lebt** in jeder Einstellung: mindestens 3 bewegte Dinge. Leute im Hintergrund haben Rolle und Ziel.
- **Licht nie überstrahlt.** Keine weißen Blitze über das ganze Bild, keine neuen Glüh-Effekte.
- **Erwachsener Look.** Große Übertreibung nur bei den Original-Momenten (Bild 13).

### Rücksicht

- **Kein verletztes Kind zeigen.** Der Messer-Moment: nur Armbewegung von hinten, danach Tuch und Pflaster. Schläge auf Kinder nur über Reaktion, Schnitt oder Schatten.
- Blut dezent. Ein Tod ohne Wunde im Detail (Licht, Reaktion, brennender Zettel).
- „Alles wird schwarz“: nur eine Vignette bis 80 %, die Mitte bleibt sichtbar. Nie ein Schwarzbild.

### Arbeit

- **Messen statt schätzen** (Abschnitt 8.2).
- Erst am Plan prüfen, dann bauen, dann zeigen.
- Schwere Szenen dem stärksten Modell geben und groß prüfen.
- Je Abschnitt ein unabhängiger Prüfer, dann erst beheben.
- Nur Geändertes neu rendern.
- Guthaben für die Stimme vor dem Bau prüfen.
- Fertige Bausteine zuerst suchen und wiederverwenden (Figuren, Orte, Fäden, Geräusche, alte Aufnahmen).

## 14. Wiedererkennungsbilder (Fäden)

Ein Faden ist ein Bild, das mehrmals im Film **genau gleich** wiederkommt: gleiche Einstellung, gleiche Pose, gleiche Farben. Der Zuschauer erkennt es sofort. Jedes ist eine gemeinsame Funktion in `szenen/hilf_faeden.js`.

![Bild 10: „Unterwasser-Blick“ (nicht schwimmen). Gesetzt in B03, wieder in O05, Gegenbild in P02.](../bilder/film/03_faden_unterwasser_B03.png)

*Bild 10: „Unterwasser-Blick“ (nicht schwimmen). Gesetzt in B03, wieder in O05, Gegenbild in P02.*

![Bild 11: „Wangen-Zug“ (Gummi, die dümmste Kraft). Gesetzt in B03, aufgelöst in F08 und O09.](../bilder/film/04_faden_wangenzug_B03.png)

*Bild 11: „Wangen-Zug“ (Gummi, die dümmste Kraft). Gesetzt in B03, aufgelöst in F08 und O09.*

![Bild 12: „Hand-Aufsicht“ (Zettel von Ace). Heil in F05, glimmt in H04, fällt in J07, Asche in J09.](../bilder/film/11_faden_hand_aufsicht_J07.png)

*Bild 12: „Hand-Aufsicht“ (Zettel von Ace). Heil in F05, glimmt in H04, fällt in J07, Asche in J09.*


| Funktion | Bild |
|---|---|
| `startbild(b)` | Junge am Bug mit erhobenem Messer (erstes und letztes Bild) |
| `wangenZug(b, fig, …)` | Hand zieht die Wange lang |
| `handAufsicht(b, { boden })` | offene Hand von oben mit Zettel: heil, glimmt, fällt, Asche |
| `klippe(b)` | Abendhimmel, zwei Kinder an der Klippe |
| `hutHand(b, geber, nehmer, …)` | eine Hand setzt den Hut auf einen Kopf |
| `unterwasserBlick(b, fig, …)` | Blick von unten zur hellen Oberfläche, Figur sinkt |
| `zeitungsBild(b, …)` | Zeitung mit Steckbrief bildfüllend |
| `ding(b, erstelle, …)` | Gegenstand mit Griff, zum Halten in der Faust |

## 15. Weitere Bilder aus dem Film

![Bild 13: Erlaubte Übertreibung, weil sie aus der Vorlage stammt: Seilspringen mit dem Drachen.](../bilder/film/15_uebertreibung_gear5_O09.png)

*Bild 13: Erlaubte Übertreibung, weil sie aus der Vorlage stammt: Seilspringen mit dem Drachen.*

![Bild 14: Zwei Figuren, beide ganz und groß, klare Lichtstimmung (Abend), Windmühlen drehen sich.](../bilder/film/02_zwei_figuren_gross_A04b.png)

*Bild 14: Zwei Figuren, beide ganz und groß, klare Lichtstimmung (Abend), Windmühlen drehen sich.*

![Bild 15: Der stärkste Moment, nah. Zwei Gesichter, Tränen, Untertitel unter den Köpfen.](../bilder/film/12_gefuehl_nah_J08.png)

*Bild 15: Der stärkste Moment, nah. Zwei Gesichter, Tränen, Untertitel unter den Köpfen.*

![Bild 16: Die Botschaft (Satz 203). Dazu ein rundes Erinnerungsbild über der Figur.](../bilder/film/16_schluss_botschaft_P03.png)

*Bild 16: Die Botschaft (Satz 203). Dazu ein rundes Erinnerungsbild über der Figur.*


## 16. Markenzeichen „ani.verse“ + „22“

![Bild 17: Das Zeichen „ani.verse“ mit „22“ ist als Dock-Zeichen auf das Hallentor der Werft gemalt (Bildmitte rechts, hinter dem Arm). Es gehört zur Welt und teilt sich mit dem Tor.](../bilder/film/17_markenzeichen_tor_G09.png)

*Bild 17: Das Zeichen „ani.verse“ mit „22“ ist als Dock-Zeichen auf das Hallentor der Werft gemalt (Bildmitte rechts, hinter dem Arm). Es gehört zur Welt und teilt sich mit dem Tor.*


- Schriftzug „ani.verse“, darunter „22“. Als Teil der Welt, nie als Einblendung.
- 2–4 Stellen im Film, davon mindestens eine gut erkennbar, die anderen klein. Im Vorbild 6 Stellen, jede anders gemacht: in ein Fass eingebrannt, als Holzschild in der Kneipe geschnitzt, auf eine Kiste schabloniert, auf das Werft-Tor gemalt, in einen Stoff-Vorhang gestickt, in den Mastsockel geschnitzt.
- **Eingearbeitet statt aufgeklebt.** Je Träger eine eigene Machart:

```js
import { zeichen } from '../motor/markenzeichen2d.js';
zeichen(b, { art: 'gebrannt', x, y, breite, ordnung, farbe, licht, grund });
// art: 'geschnitzt' | 'gebrannt' | 'gemalt' | 'gestickt' | 'graviert'
```

- An den Träger hängen (z. B. an die Gruppe der Kiste), damit es sich mit ihm bewegt.
- Nie auf einem Gesicht. Kein eigenes Leuchten. Farben aus der Szene.
- Vor dem Rendern jede Stelle nah ansehen. Wirkt es wie ein Aufkleber: neu machen.

## 17. Die drei Formate

### 17.1 Lebensgeschichte (Vorbild ruffyleben01)

- Das Leben einer Figur streng der Reihe nach, von der Kindheit bis heute. Langvideo, 10–13 min. Danach in Kurzvideos schneiden.
- Du-Form: „Du bist sieben Jahre alt …“. Der Zuschauer ist die Figur.
- Einstieg mit der seltsamsten Tat. Das Warum kommt erst später (Satz 11).
- Offene Fäden setzen und spät auflösen. Mit „Merk dir das.“ markieren.
- Jede Szene dient der Botschaft: Die Figur verliert sichtbar und steht sichtbar wieder auf.
- Schluss: Botschaft in einem Satz, dann der Loop-Satz zurück zum Anfang.
- Einzelne Sätze sprechen die Figuren selbst (im Vorbild 18 von 204).

### 17.2 „Wärst du als … geboren“ (Langvideo)

Hauptskript für alle Figuren: `code/vorlagen/HAUPTSKRIPT_geboren_zoro.md` (Zoro, 164 Sätze, ca. 8 min). Jedes neue Skript folgt diesem Aufbau:

| Teil | Inhalt |
|---|---|
| A | Einstieg mit den härtesten Momenten, dann „Aber gerade bist du ein Kind …“, ein lustiger Fakt mit „Merk dir das“ |
| B | Kindheit und das Versprechen oder der Schwur |
| C–E | Weg zur Crew, große Niederlage, stärker werden, ein Opfer |
| F | „Kurze Pause“ mit Kommentar-Aufruf, dann die zwei Jahre |
| G | heute, die größten Kämpfe. „Merk dir das“ wird aufgelöst. |
| H | Schluss: Kopfgeld, lustiger Fakt, „Nicht schlecht für …“, Endfrage als Entweder-oder |

- Du-Form, kurze Sätze, einzelne Sätze sprechen die Figuren selbst.
- Pause und Endfrage gehören bei diesem Format dazu.

### 17.3 „Du hast die Kräfte von …“ (Kurzvideo)

- Du-Form. Alltagsszenen mit den Kräften der Figur, eine Gefahr, ein lustiger Fakt.
- Flacher Hintergrund (Laden, Wiese, grüne Strahlen, Sportstudio). Banner-Schrift oben.
- Das Skript liefert Ali. Länge nach der Geschichte.

### Für alle Formate

- Bekannte Figuren originalgetreu: Kleidung, Farben, Frisur und Merkmale wie in der Vorlage. Nur eigene Code-Zeichnungen, nie Bilder übernehmen.
- Titel als Frage, die das Ende nicht verrät.
- Endfrage, Abo- und Folgen-Knopf nur nach Alis Ja (Ausnahme: „Wärst du als … geboren“, siehe oben).
- Loop immer.

## 18. Prüfliste vor dem Zeigen

1. Skript: Botschaft in einem Satz, Satznummern lückenlos, Sprecher markiert.
2. Bauplan: jede Zeile hat Wort → Bild, Kamera, Übergang, Untertitel-Lage, Geräusche.
3. Szenen lückenlos (`bis + 1` = nächstes `von`), keine feste Sekunde im Code.
4. Konsole ohne Fehler und ohne Gelenk-Warnungen.
5. Messwerte je Szene: Figur groß genug, kein Fenster über 3 s.
6. Jedes Kontaktblatt angesehen, schwere Szenen groß.
7. Untertitel nie auf einem Gesicht.
8. Stimme: Whisper-Abgleich mit dem Skript, kein Wort verschluckt.
9. Geräuschliste abgehakt, Stimme vorn.
10. Nähte an allen Stück- und Abschnittsgrenzen angesehen.
11. Loop: erstes und letztes Bild gleich, Nachlauf vorhanden.
12. Markenzeichen an 2–4 Stellen, eingearbeitet.
13. Format 1080 × 1920, 30 fps, mindestens 16 Mbit/s.
