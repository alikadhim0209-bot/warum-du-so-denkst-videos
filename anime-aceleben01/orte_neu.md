# aceleben01 – Neue Orte, Schiffe und Dinge (Steckbriefe)

Stand 25.12.2026 · zu `skript_v1.md` (133 Sätze) und `BAUPLAN.md` (Bauplan v2, 40 Szenen) · Stil 3 „Tusche Plus“

Geschrieben ohne Zugriff auf den Code. Das Paket `anime_tusche_plus/` fehlt in dieser Umgebung.
Quellen: Heft 02 (Katalog, Teil 3, 5 und 6), Heft 03 (Abschnitt 2, 5, 6, 12, 13, 14, 16), `alis-zusatzregeln.md`.
Heft 01 hat keinen eigenen Abschnitt zu Orten. Von dort gelten nur: Licht von links oben, Tintenfarbe `0x0d0b10`, fünf Töne je Material, Schnellformel für Nebenteile, Strichstärken für Schiffe (Abschnitt 5.5) und „Hintergrund deutlich größer als die Kamera“ (Abschnitt 16).
Abgeglichen mit `figuren_neu.md` im selben Ordner (Größen von Whitebeard und Blackbeard, Whitebeards Zeichen, Farben der roten Blüte, Schattenwand F02). Diese Datei wurde nur gelesen, nicht geändert. Die Abschnittsnummern dort gelten für den Stand vom 25.12., 11:26 Uhr (bei der Prüfung neu abgeglichen).

**Geprüft am 25.12.2026** von einem unabhängigen Prüf-Chat gegen Bauplan, Katalog und Hefte, in zwei Durchgängen (der erste wurde unterbrochen). Was dabei geändert wurde, steht in Abschnitt 12 („Vom Prüfer geändert“). Neu aus der Prüfung sind: N6 (flache Felsinsel für D03 und D04), die Ansicht `bordwand` im Deck, die Tabelle aller 40 Szenen (7.6), die Liste „Fehler im Bauplan“ (Abschnitt 11) und die neu geordneten offenen Punkte (Abschnitt 13).

**Abgeglichen mit dem Bauplan v2 am 25.12.2026.** Der Bauplan v2 ist ab jetzt maßgeblich. Wo diese Datei ihm widersprach, ist sie angepasst. Was geändert wurde, steht in Abschnitt 14 am Ende. Die Abschnitte 11 und 12 beschreiben weiter die Prüfung gegen den Bauplan v1. Abschnitt 11 hat dazu die neue Spalte „Stand im Bauplan v2“.

**So liest du die Datei:**

- **Nummern:** N1–N6, S1–S4 und D1–D9 sind Nummern dieser Datei. Der Katalog hat eigene Nummern (O1–O63, S1–S9, D1–D13). Ist der Katalog gemeint, steht „Katalog“ davor, zum Beispiel „Katalog S9“ = das Fass.
- **Schiff oder Satz:** In den Szenenzeilen des Bauplans v2 heißt „S“ mit Zahl Satz (S45 = Satz 45). Die Schiffe heißen dort „Schiff S1“ bis „Schiff S4“. In dieser Datei ist S1–S4 immer ein Schiff. Sätze sind hier ausgeschrieben („Satz 5“).
- „(am Code prüfen)“ = aus den Heften abgeleitet, nicht am Code gesehen.
- „(an der Vorlage prüfen)“ = Merkmal aus One Piece, bei dem ich nicht sicher bin. Vor dem Bau im Wiki nachlesen. Nie ein Bild abpausen.
- Alle Koordinaten und Hex-Farben bei neuen Orten sind **Vorschläge**. Am ersten Probebild nachziehen.
- Dateinamen, Optionen und Anker der neuen Orte sind Vorschläge für die neue Datei. Der Aufbau folgt den vorhandenen Orten im Katalog.

---

## 0. Übersicht

| Nr. | Ort / Ding | Stand | Datei (Vorschlag) | Szenen | Aufwand |
|---|---|---|---|---|---|
| N1 | Stadt am Berg (Gasse, Abend) | **neu** | `orte/stadt_am_berg.js` | A01, I07 | mittel |
| N2 | Insel der Geburt (Zimmer, außen) | **neu** | `orte/geburtsinsel.js` | A03, Erinnerungsbild H02 | mittel |
| N3 | Müllberg außen, mit Feuer und ohne Feuer | **neu**, abgeleitet von `muellberg_schuppen.js` | `orte/muellberg_brand.js` | C03 (mit Feuer, Nacht), dazu B05 „draußen“ und C02 (beide mit `feuer: 0`, am Abend) | mittel |
| N4 | Deck von Whitebeards Schiff (4 Ansichten, 4 Tageszeiten) | **neu**, abgeleitet von `redforce_deck.js` | `orte/whitebeard_deck.js` | E01–E04, F01–F03, F04 (Ansicht `bordwand`) | **groß** |
| N5 | Insel Banaro (Trümmer, Nacht) | **neu**, abgeleitet von `marineford.js` Teil `ruinen` | `orte/banaro.js` | G03 | mittel |
| N6 | Flache Felsinsel im Meer (Vorschlag des Prüfers, weil `felsen.js` für D04 zu eng ist) | **neu, wenn kein vorhandener Ort passt** (vorher drei Strände am Code prüfen, siehe 6a). Abgeleitet von `felsen.js` und `meer.js` | `orte/felsinsel.js` | D03, D04 | klein bis mittel |
| S1 | Whitebeards Schiff von außen | **neu** | `flach2d/schiffe_ace_plus.js` → `erstelleWhitebeardSchiff` | H03, I01, fern in F04 und D04 (wenn gewünscht) | groß |
| S2 | Aces Feuer-Boot | **neu** | `flach2d/schiffe_ace_plus.js` → `erstelleFeuerboot` | F04, G01 | mittel |
| S3 | Spade-Schiff mit Pik-Flagge | **neu** | `flach2d/schiffe_ace_plus.js` → `erstelleSpadeSchiff` | D01, D02 (Ace und der Bote stehen an Deck) | mittel |
| S4 | Marine-Kriegsschiff (fällt vom Himmel) | **neu**, im Auftrag nicht genannt | `flach2d/schiffe_ace_plus.js` → `erstelleKriegsschiff` | H03, fern in A02 | mittel |
| D1 | Dunkle Frucht | **abgeleitet** von `erstelleTeufelsfrucht` | `flach2d/dinge_ace_plus.js` → `erstelleDunkleFrucht` | F02 | klein |
| D2 | Kuchen | **neu** | `dinge_ace_plus.js` → `erstelleKuchen` | F01 | klein |
| D3 | Suppenschale | **neu** | `dinge_ace_plus.js` → `erstelleSuppenschale` | E02 | klein |
| D4 | Netz | **neu** | `dinge_ace_plus.js` → `erstelleNetz` | E01 | mittel |
| D5 | Strichliste | **neu** (Zeichen-Helfer) | `orte/ace_teile.js` → `strichliste` | A03 (20 Striche), E01 (über 100) | klein |
| D6 | Brief mit Siegel, Brief schlicht | **abgeleitet** von `erstelleVivreCard` | `dinge_ace_plus.js` → `erstelleBrief` | D02, C04 | klein |
| D7 | Rucksack | **neu** | `dinge_ace_plus.js` → `erstelleRucksack` | F03 | klein |
| D8 | Aces Hut als Ding | **neu**, im Auftrag nicht genannt | `dinge_ace_plus.js` → `erstelleAceHut` | G03, I06 | klein |
| D9 | Rote Blüte am Boden | **neu**, im Auftrag nicht genannt, nur wenn nötig (die Blüte im Haar gehört zur Figur Rouge) | `dinge_ace_plus.js` → `erstelleBluete` | A03 | klein |
| – | Klippe, Dadans Hütte, Wald, Schlucht, Schatzbaum, Lichtung | **vorhanden** | `orte/corvo_berg.js` | A02, B01–B04, C01, C04 (nur Satz 38), C05 | – |
| – | Schuppen am Müllberg | **vorhanden, nur innen** (siehe 7.5) | `orte/muellberg_schuppen.js` | B05 bis „raus“ | – |
| – | Offenes Meer | **vorhanden, ohne Ufer, nur 2000 breit** (siehe 7.5) | `orte/meer.js` | C04, C06, D01, D02, F02, F04, G01 | – |
| – | Ufer: Strand von Fuschia | **vorhanden** (siehe 7.5) | `orte/fuschia_hafen.js`, `zeit: 'tag'`, Anker `strand` | C06 („W Ufer“) | – |
| – | Felsen im Meer | **vorhanden, aber eng** (siehe 7.1 und N6) | `orte/felsen.js` | D03 und D04 nur als Ausweichlösung (`breit: 1`, ohne Crew im Bild) | – |
| – | Alabasta | **vorhanden** | `orte/wueste.js` | G02 | – |
| – | Impel Down, Zelle | **vorhanden** | `orte/gefaengnis.js` | H01 | – |
| – | Marineford | **vorhanden** | `orte/marineford.js` | H02–H04, I01–I04 | – |
| – | Arena von Dressrosa | **vorhanden** (siehe 7.2) | `orte/dressrosa.js`, `teil: 'arena'`, Anker `podest` | I05 | – |
| – | Strahlen-Hintergrund | **vorhanden, ohne Orange** (siehe 7.2) | `orte/strahlen.js` | keine mehr. Nur noch, falls Ali bei I05 gegen die Arena entscheidet (offener Punkt 7) | – |
| – | Grab | **vorhanden, ohne Hut, Dolch und Schalen** (siehe 7.3) | `orte/treppe_grab.js`, `teil: 'grab'` | I06 | – |

Im Katalog gesucht und **nicht gefunden**: Moby Dick, Walkopf, Striker, Feuer-Boot, Banaro, Pik, Spade, Rouge, Suppe, Siegel, Brief, dunkle Frucht, Sessel. „Whitebeard“ steht dort nur einmal: als fehlendes Rückentattoo bei Ace. Ein Kriegsschiff gibt es nur als fester Teil von Orten (`marineford.js` Teil `bucht`, `justizinsel.js` Teil `bruecke`, fern in `alvida_schiff.js`), nicht als eigenes Schiff. Einen Thron mit einem Anker für die Sitzhöhe gibt es nur in `orange_stadt.js` (Teil `dach`: `thron`, `thronSitz`, `vorThron`). Das ist das Vorbild für Whitebeards Sitz. `fraueninsel.js` (Teil `terrasse`) hat nur einen Anker `thron` ohne Sitzhöhe. Arlong und Doflamingo zeichnen ihren Thron in der Figur (Pose `sitzen_thron`). Ein Netz gibt es nur bei Hintergrund-Fischern im Hafen. Einen Rucksack gibt es nur als Teil von Figuren. Eine Strichliste gibt es nur fest gezeichnet im Ort `kerker.js`.

---

## 1. Was für alle neuen Orte gilt

Aus Heft 02, Teil 6, und Heft 03, Abschnitt 5:

- **Form der Datei:** `export function baue(b, opt)`. Die Szene ruft `const ort = legeOrt(b, baue, { … })` und je Bild `ort.zeichne(t)`.
- **Was der Ort zurückgibt** (so bei den vorhandenen Orten): `breite`, `hoehe`, `boden`, wenn nötig `y0`, `ton`, `anker`, `schichten`, `mehr`. Genaue Feldnamen am Code prüfen. Belegt ist aus Heft 03 (Beispiel B08): `ort.boden`, `ort.anker.<name>` und `ort.schichten.find((s) => s.ebene === 29)?.gruppe`. Jede Schicht hat also `ebene` und `gruppe`. So kann eine Szene einen Teil des Orts bewegen oder ein Markenzeichen an seinen Träger hängen.
- **Koordinaten:** Bühne 1080 × 1920, y zeigt nach oben. Bei Zoom 1 steht die Kamera auf x 540, y 960. Der Ort liegt mittig um x 540. Beispiel `kneipe_fuschia.js`: Breite 3600 = x −1260 bis 2340.
- **Boden:** `boden` ist die Höhe der Füße. Standard 400. Figuren stehen auf `boden ± 60`. Weiter vorn = kleineres y und höhere Ebene.
- **Ebenen:** Zahl = Malreihenfolge. Hintergrund 0–48. **Figuren 50–71.** Möbel vor einer Figur 72. Vordergrund 84–88.
- **Parallaxe:** kleine Zahl = weit hinten. 1,0 = Spielebene. Über 1 = Vordergrund. Übliche Werte: Himmel 0,05–0,1 · Wolken 0,12–0,14 · Ferne 0,2–0,3 · Mittelgrund 0,5–0,9 · Spielebene 1,0 · Vordergrund 1,1–1,15.
- **Figurengröße:** Erwachsene Maßstab 0,40–0,50, Kind 0,45–0,60. Im Bild sind das: Ace als Kind rund 620 px (Maßstab 0,55), Ace mit 20 rund 706 px ohne Hut und 855 px mit Hut (0,45), Hafenpirat rund 750 px, Garp rund 680 px (Film-Maßstab 0,62 × 0,45).
- **Die Großen** (aus `figuren_neu.md`, Abschnitt 3.1): Whitebeard hat Film-Maßstab 0,40, das sind 2264 px neben Ace mit 1570 px. Im Bild bei 0,45: rund 1020 px stehend. Sitzend liegt sein Scheitel bei rund 790–830 px (`figuren_neu.md`, 4.2: Scheitel sitzend 1750–1850 im Maßstab von Ace). Blackbeard hat 0,62, im Bild rund 815 px. Diese Werte können sich am Probebild noch ändern (Whitebeard bis 0,46).
- **Totale:** Die Totale im Beispiel B08 (Heft 03) hat Zoom 0,62 und die Kameramitte bei y 930. Bei Zoom z sieht die Kamera 1080 ÷ z mal 1920 ÷ z, bei 0,62 also 1740 × 3100. Das Bild reicht dann von y −620 bis 2480. Vorschlag für neue Orte mit Totale: `hoehe` 3200 und `y0` −500. Die Kameramitte der Totale liegt dann bei y 1050 oder höher, sonst `y0` auf −650 setzen. Der Boden läuft bis `y0` weiter. Ob `hoehe` eine harte Grenze ist, ist offen: `fuschia_hafen.js` hat nur `hoehe: 2700` und trägt die Totale aus B08 trotzdem. Welches `y0` ohne Angabe gilt, steht nicht in den Heften (am Code prüfen).
- **Ort größer als das Bild** (Heft 01, Abschnitt 16: „Schwarzer Rand am Bild“). Faustregel für diese Datei: Neben jedem Anker, an dem eine Figur steht, bleiben mindestens 700 px Ort nach links und rechts. Dann passt eine Einstellung mit Zoom 0,8 ohne Rand. Kein Anker liegt über `y0 + hoehe`.
- **Standplätze nah beieinander.** Zwei Figuren, die zusammen im Bild sind (GK beide, HT beide), stehen höchstens rund 700 px auseinander. Dann reicht Zoom 0,9 bis 1,2, und die Figuren bleiben groß (Regel: Hauptfigur 45–65 % der Bildhöhe, mit dem Messmodus prüfen). Bei 1000 px Abstand müsste die Kamera auf Zoom 0,7 zurück, und Ace wäre nur noch ein Viertel der Bildhöhe.
- **Was zusammengehört, hat dieselbe Parallaxe.** Bug, Mast, Reling und Deck eines Schiffs liegen alle auf 1,0. Sonst rutscht der Bug bei einer Kamerafahrt gegen das Deck.
- **Sitzplätze** haben eine sichtbare, flache Oberseite (Heft 03, Abschnitt 13: „Sitzen nur auf einem Sitz mit sichtbarer Oberseite“). Der Ort nennt die Höhe der Sitzfläche als Anker.
- **Figur hinter einer Wand** (Bordwand, Fensterrahmen): Die Wand ist eine eigene Schicht vor den Figuren. Vorbild: Kutschenfenster in `kuchen_insel.js` (Ebene 66, „Figurenfüße hinter der Wand“) und die Bettdecke in `mutter_zimmer.js` (Ebene 72).
- **Tageszeit:** über `opt.zeit`. Der Ort gibt dazu einen Farbton zurück, zum Beispiel Abend `[0xe87a4c, 0.2]` (`fuschia.js`), Nacht `[0x1c2a5c, 0.4]`, Morgen `[0xffe0a8, 0.09]` (`wasserstadt.js`). Vermutlich färbt er die Figuren ins Licht des Orts (am Code prüfen).
- **Zeitfenster als Option:** Die vorhandenen Orte nehmen Filmzeit als `[t0, t1]` oder `t0`, zum Beispiel `opt.kalt` (`marineford.js`), `opt.sonne` (`sunny_deck.js`), `opt.bruch` (`muellberg_schuppen.js`). Dieses Muster übernehmen. Für den Wechsel von Tag und Nacht gibt es schon ein Vorbild: `opt.zyklus = [t0, dauer]` in `kuchen_insel.js` (Teil `feld`: ab `t0` wechseln Tag → Nacht → Tag → Nacht, je `dauer` Sekunden, weich). Für Zeitraffer: `opt.wechsel = [t0, dauerJe]` in `rusukaina.js`.
- **Mehrere Ansichten in einer Szene:** Viele Szenen im Bauplan wechseln den Ort oder die Ansicht (B01, B04, B05, C04, C06, E03, F02, F04, H02, H03, H04, I01). Wie das geht, steht nicht in den Heften. Im Vorbild gibt es Teil-Szenen mit Buchstaben (A04b, F05b, H04b, N02b). Vermutlich wird dort die Szene geteilt (am Code prüfen: zwei `legeOrt` in einer Szene oder Teil-Szenen).
- **Alles hängt nur von `t` ab.** Kein Zähler. Zufall nur mit Seed (`zufall(seed, i)`).
- **Leben:** mindestens 3 bewegte Dinge je Ansicht. Die neueren Orte im Katalog haben 4 oder mehr.
- **Licht** von links oben. Nie überstrahlt. Feuer hat keinen weißen Kern.
- **Baukästen zuerst nutzen:** `bau_ort.js` (himmel, wolke, berge, huegel, wellen, fass, kiste, stein, fahne, schrift, wolkenZug, voegel, rauch, treiben, staub, regen, sterne, ziegeldach) und `o1_teile.js` (mann, giebelhaus, segelboot, planken, seil, poller, lichtkegel). Oder `bau_ort2.js` (himmel, gelaende, nebelBand, fels, flammenForm, sterne, fugen, statist, flacker). Je Ort nur einen der beiden Baukästen wählen.
- **Prüfstand:** je Ort eine Probe-Szene `szenen/_ort_<name>.js`, Aufruf mit `o=test:ort_<name>;ohneut:1`. Je Ansicht und Tageszeit ein Einzelbild in voller Größe an Ali.
- **Markenzeichen:** `zeichen(b, { art, x, y, breite, ordnung, farbe, licht, grund })` aus `motor/markenzeichen2d.js`. Arten laut Heft 03: `geschnitzt`, `gebrannt`, `gemalt`, `gestickt`, `graviert`. An die Gruppe des Trägers hängen. Nie auf einem Gesicht. Kein eigenes Leuchten. Der Bauplan setzt drei Stellen: A01 (Fass, in N1), B01 (Holzschild über Dadans Tür, in `corvo_berg.js` nicht vorhanden, siehe 7.5) und E01 (Kiste, in N4).
- **Loop:** Der Ort braucht dafür keine eigene Option. Heft 03, Abschnitt 12: Eine gemeinsame Funktion zeichnet das erste und das letzte Bild und bekommt eine eigene Zeit. Sie gibt diese Zeit an `ort.zeichne(u)` weiter. Darum darf der Ort nur von der übergebenen Zeit abhängen.
- **Nichts abpausen.** Alles frei aus Formen. Keine echten Firmenlogos.
- **Alis Regeln:** Liegeplätze sind flach und frei von Dingen, damit die Figur gerade liegen kann. Kein verletztes Kind. Tod ohne Wunde.

---

## 2. N1 – Stadt am Berg (A01, I07)

Die Randstadt unter dem Berg Corvo. Eine Kneipengasse am Abend. Hier stellt Ace seine Frage. Das Startbild und das Loop-Bild entstehen hier.

**Datei und Aufruf**

```js
import { baue as baueStadt } from '../orte/stadt_am_berg.js';
const ort = legeOrt(b, baueStadt, { teil: 'gasse', zeit: 'abend' });
```

**Ansichten und Optionen**

| Option | Werte | Wirkung |
|---|---|---|
| `teil` | `'gasse'` (Standard) | Gasse von vorn. Links die Kneipe, rechts Häuser, hinten steigt die Gasse zum Berg an. |
| `teil` | `'unten'` (nur wenn Zeit bleibt) | Blick von unten: Giebel und Laterne ragen hoch, schmaler Himmel. Für „U Männer“. Geht auch mit `'gasse'` und tiefer Kamera. |
| `zeit` | `'abend'` (Standard) | Warmes Orange, Laternen an, Fenster leuchten. Andere Zeiten braucht der Film nicht. |
| `leute` | `true` / `false` | Hintergrund-Leute an oder aus. |
| `katzeFlieht` | Zeit `t0` | Ab dieser Zeit springt die Katze weg (Satz 5). Muster wie `opt.taubenAuf` in `orange_stadt.js`. Ohne Angabe bleibt sie sitzen. |

Eine Option für den Loop braucht der Ort nicht (siehe unten „Loop“).

**Maße:** `breite: 3000` (x −960 bis 2040), `hoehe: 3000`, `y0: -400`, `boden: 400`, `ton: [0xe87a4c, 0.2]`.

Warum so breit: vier Figuren nebeneinander (Ace und drei Männer) brauchen 1000 px. Bei Satz 5 fliegen die Männer nach rechts in die Kisten. Dafür ist rechts Platz bis x 1800. Die Figuren sind gestaffelt (y 390 bis 425), nicht in einer Reihe.

**Ebenen**

| Nr. | Parallaxe | Inhalt |
|---|---|---|
| 0 | 0,06 | Abendhimmel, Verlauf von Violett nach Orange, tiefe Sonne |
| 3 | 0,12 | Wolkenbänder, Vögel |
| 6 | 0,2 | Berg Corvo als Schattenriss, dünne Rauchfahne vom Müllberg |
| 10 | 0,3 | obere Stadt: hohe Mauer, Dächer, zwei Türme |
| 14 | 0,55 | hintere Häuserreihe, Treppe, die Gasse steigt an |
| 22 | 0,8 | mittlere Häuser, Wäscheleinen quer über die Gasse |
| 26 | 1,0 | Hausfronten: Kneipe links mit Tür, Fenstern, Schild; rechts Giebelhaus mit Markise |
| 30 | 1,0 | Pflaster, Rinnstein, Pfütze |
| 32 | 1,0 | Fass mit Markenzeichen, Kisten, Hocker, Laterne am Wandarm |
| 36 | 1,0 | Hintergrund-Leute, Katze |
| 84 | 1,12 | Vordergrund: Kistenecke unten rechts (nur y < 230), Markisen-Zipfel oben |
| 86 | 1,1 | treibender Staub, Laub |
| 88 | 1,0 | Lichtkegel der Laterne, höchstens 25 % Deckung. Parallaxe 1,0 wie die Laterne, sonst rutscht der Kegel bei einer Kamerabewegung von ihr weg. |

**Anker (Vorschlag)**

| Name | Punkt | Zweck |
|---|---|---|
| `mitte` | [540, 400] | Bildmitte am Boden |
| `ace` | [360, 390] | Standplatz Ace als Kind (Startbild). Mindestens 250 px rechts von der Fassmitte, damit Arm und Rohr das Zeichen nicht verdecken. |
| `fremde_1` | [660, 400] | Mann, der sich herunterbeugt (Satz 4) |
| `fremde_2` | [840, 425] | Mann mit Krug (Satz 3), etwas weiter hinten |
| `fremde_3` | [1020, 395] | dritter Mann |
| `fass` | [100, 400] | Fass mit Markenzeichen, 200 breit, Oberkante y 640 |
| `zeichen` | [100, 530] | Mitte des Markenzeichens auf dem Fassbauch |
| `kneipe_tuer` | [−260, 400] | Türschwelle der Kneipe |
| `laterne` | [1150, 1260] | Laterne am Wandarm rechts |
| `waesche` | [540, 1520] | Mitte der vorderen Wäscheleine |
| `katze` | [1330, 910] | Katze auf dem Fenstersims |
| `kisten` | [1500, 400] | Kistenstapel, Ziel des Flugs in Satz 5 |
| `staub` | [1350, 520] | Mitte der Staubwolke (Satz 5) |
| `gasse_hinten` | [560, 640] | Fluchtpunkt der Gasse |
| `berg` | [540, 1700] | Kuppe des Bergs |

**Farben**

| Teil | Hex |
|---|---|
| Himmel oben / unten | `0x5a4a7a` / `0xf2a25c` |
| Sonne | `0xffd27a` |
| Berg | `0x4a3d5e` |
| obere Stadt, Mauer | `0x8a6a6a` |
| Hauswand / Schatten | `0xe6cfa6` / `0xb89872` |
| Balken, Türen | `0x5a3a26` |
| Dach / Schatten | `0xb5553a` / `0x7e3524` |
| Pflaster / Fugen | `0x8d8378` / `0x5f574f` |
| Fensterlicht, Laterne | `0xffc35a`, `0xffb648` |
| Fass Holz / Ringe | `0x9a6a3c` / `0x4a4a52` |
| Wäsche | `0xf1ece0`, `0xc4473a`, `0x5f95b4` |

**Bewegt (mindestens 6):** Laterne schwingt und flackert, ihr Lichtkegel wandert · Wäsche weht · Katze zuckt mit dem Schwanz und springt bei Satz 5 weg (`opt.katzeFlieht = t0`) · Rauch aus zwei Schornsteinen · Wolken ziehen · Fensterlicht flackert · Kneipenschild pendelt · Staub und Laub treiben · ein Trinker hebt hinter dem Fenster den Krug.

**Abgeleitet von:** `fuschia_hafen.js` (Dorfplatz mit Giebelhäusern, Fässern, Laternen bei `zeit: 'abend'`), `orange_stadt.js` Teil `platz` (Häuser ringsum, Kistenstapel, Staub), `wasserstadt.js` Teil `gasse` (Wäsche, beleuchtete Fenster). Bauteile: `giebelhaus`, `mann`, `lichtkegel` aus `o1_teile.js`; `fass`, `kiste`, `rauch`, `staub`, `ziegeldach` aus `bau_ort.js`.

**Markenzeichen (Bauplan Abschnitt 4, Stelle 1):** in das Fass eingebrannt, gut erkennbar. `art: 'gebrannt'`, Mitte [100, 530], Breite 150. Das Fass steht links neben Ace und wird von keiner Figur verdeckt. Vorbild: Fass in `redforce_deck.js` (Anker `fass` [300, 400]). In der Einstellung „GK alle“ muss es im Bild sein. Die Kamera rahmt dort also x 0 bis 1080 ein, nicht nur die vier Figuren (`{ auf: […] }` schneidet das Fass sonst ab).

**Loop (A01 und I07).** Heft 03, Abschnitt 12, beschreibt die Lösung des Vorbilds: Eine gemeinsame Funktion in `szenen/hilf_faeden.js` zeichnet beide Bilder. In A01 heißt der Aufruf `sb.zeichne(t − satz(1).start, …)`, in der letzten Szene `sb.zeichne(t − Filmende, …)`. Bei u = 0 ist das Bild genau das erste. Im Bauplan v2 ist das Startbild das Bild bei t = 0, nicht erst das Bild bei „Fremden“: Ace steht dann schon vor den drei Männern, das Rohr über der Schulter. In I07 kommt bei „Frage“ genau diese Stellung wieder. Für diesen Film heißt das: eine neue Funktion (Vorschlag `startbildAce(b)`, am Code prüfen), die den Ort N1, Ace und die drei Männer anlegt und alles mit der eigenen Zeit u zeichnet, auch `ort.zeichne(u)`. Der Ort muss dafür nur von seiner Zeit abhängen. Prüfen: erstes und letztes Bild in voller Größe nebeneinander. Figur, Kamera und Hintergrund stehen gleich, auch Laterne, Wäsche und Katze.

**Szenen:** A01 (Sätze 1–5), I07 (Satz 133, Loop). Kamera in A01: GK alle (mit Fass) · PI→Ace Gesicht · ÜS Ace → Männer · U Männer · PI→Mund des Mannes · HT Staubwolke. Kamera in I07: PI→Ace Kind Gesicht · U Männer · GK alle (Startbild, mit Fass, dieselbe Kamera wie A01 bei t = 0).

**Was die Szene dazusetzt (alles vorhanden):** Krug = `erstelleBierkrug` (Glaskrug mit Bier). Rohr = Option `rohr` von `erstelleAceKind` (Standard `false`). Die Figur hat dazu laut Katalog `zustand.halt.L/R = 'rohr'` (Rohr in der Hand) und `zustand.haltW` (Winkel des Rohrs). Ob es damit über der Schulter liegt: am Code prüfen. Sonst das Ding `erstelleEisenrohr`. Staubwolke in Satz 5 = der Szenen-Helfer `wolke(b, ebene, …)` mit `w.zeichne(t, t0, [x, y], { radius, dauer })` aus dem Beispiel J05 in Heft 03, nicht der Ort.

---

## 3. N2 – Insel der Geburt (A03, Erinnerungsbild in H02)

Eine kleine Hütte am Meer, davor Sträucher mit roten Blüten. Rouge ist nur im Gegenlicht zu sehen. Darum ist das Fenster die Lichtquelle und liegt hinter ihr.

Laut `figuren_neu.md` (Abschnitt 8.8) hat Rouge zwei Posen: `fenster` (steht am Fenster, Satz 10) und `bett` (liegt flach im Bett unter einer Decke, Satz 11). Das Zimmer braucht also ein Bett von der Seite, in dem sie gerade liegen kann. Die fallende Blüte gehört zur Figur (`zustand.bluete`).

**Wichtig für das Gegenlicht:** Rouge hat in A03 nur dunkle Gegenlicht-Farben (`figuren_neu.md`, 8.6). Das stimmt nur, wenn das Fenster in beiden Posen hinter ihr liegt. Darum steht das Bett **unter dem Fenster**, nicht daneben. Das Bett kommt aus `figuren_neu.md`. Der Bauplan v2 plant es jetzt mit (A03, Satz 11: Rouge liegt im Bett, die Decke verdeckt Hüfte und Beine). Ali entscheidet noch (offener Punkt 9, Empfehlung: ja). Bleibt Rouge auch in Satz 11 am Fenster stehen, entfällt das Bett.

**Datei und Aufruf**

```js
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
const ort = legeOrt(b, baueGeburt, { teil: 'zimmer', striche: 20 });
```

**Ansichten und Optionen**

| Option | Werte | Wirkung |
|---|---|---|
| `teil` | `'zimmer'` (Standard) | Zimmer von vorn. Links an der Wand die Striche. In der Mitte das breite offene Fenster mit Meerblick, darunter das Bett von der Seite (Kopf links). Rechts vom Bett freier Platz am Fenster, dann die Tür. |
| `teil` | `'aussen'` | Hütte am Hang über dem Strand, Blütensträucher, Meer. Für das runde Erinnerungsbild in H02. |
| `zeit` | `'morgen'` (Standard) | Blasses Gold, starkes Gegenlicht. Mehr braucht der Film nicht. |
| `striche` | Zahl, Standard 20 | Anzahl der Striche an der Wand (zwanzig Monate, Satz 10). |

**Maße:** `breite: 3200` (x −1060 bis 2140), `hoehe: 2600`, `boden: 400`, `ton: [0xffd9a0, 0.18]`. Die Breite ist so gewählt, dass rechts neben Garp an der Tür noch 700 px Ort bleiben (kein schwarzer Rand).

**Ebenen, Teil `zimmer`**

| Nr. | Parallaxe | Inhalt |
|---|---|---|
| 0 | 0,08 | heller Morgenhimmel im Fenster |
| 3 | 0,14 | Wolken |
| 6 | 0,22 | Meer mit Horizont und Glitzern |
| 10 | 0,3 | Blütenstrauch draußen, Zweige ragen ins Fenster |
| 20 | 1,0 | Rückwand aus Brettern mit Fensteröffnung, Dielen, Tür |
| 22 | 1,0 | Striche in der Wand links neben dem Fenster, Wandbrett mit Krug |
| 26 | 1,0 | Vorhänge links und rechts, Fensterbank mit Blütenzweig |
| 44 | 1,0 | Bett: Kopfteil, Kissen, Matratze (hinter der Figur) |
| 72 | 1,0 | Bettdecke und vordere Bettkante (vor der liegenden Figur; Figur im Bett auf Ebene 50–71, Garp vor dem Bett ab 73) |
| 84 | 1,12 | Vordergrund: Hocker unten links, Vorhangsaum oben |
| 86 | 1,1 | Staub im Licht, treibende Blütenblätter |
| 88 | 1,0 | weicher Lichtkeil vom Fenster, höchstens 25 % Deckung |

**Ebenen, Teil `aussen`**

| Nr. | Parallaxe | Inhalt |
|---|---|---|
| 0 | 0,08 | Himmel, Sonne tief hinter dem Strauch |
| 3 | 0,14 | Wolken, Möwen |
| 6 | 0,22 | Meer, Horizont, ferne Insel |
| 14 | 0,55 | Strand mit Brandung, Hang |
| 26 | 1,0 | Hütte mit Schilfdach, Kamin, Fenster, Tür |
| 30 | 1,0 | Wiese, Pfad |
| 32 | 1,0 | Blütensträucher links und rechts |
| 84 | 1,12 | Blütenzweig vorn oben, Gras unten |
| 86 | 1,1 | treibende Blütenblätter |

**Anker (Vorschlag)**

| Name | Punkt | Teil | Zweck |
|---|---|---|---|
| `fenster` | [590, 1080] | zimmer | Mitte der Öffnung (x 60–1120, y 640–1520). Das Fenster ist breiter als das Bett und beginnt knapp über der Liegefläche. So liegt auch die liegende Figur vor dem hellen Fenster. |
| `fenster_steh` | [990, 400] | zimmer | Rouge steht rechts neben dem Fußende vor dem Fenster, im Gegenlicht (Pose `fenster`). Eine Hand erreicht den rechten Fensterrahmen bei x 1120. |
| `bett` | [410, 400] | zimmer | Mitte des Betts. Das Bett reicht von x −40 bis 860, die Liegefläche liegt bei y 560. Es steht unter dem Fenster. |
| `bett_kopf` | [80, 600] | zimmer | Kopf auf dem Kissen |
| `bett_fuss` | [740, 570] | zimmer | Fersen. Der Körper liegt flach von `bett_kopf` bis hier (Rouge ist rund 660 px lang). |
| `bett_hand` | [420, 640] | zimmer | hier liegt die offene Hand auf der Decke und sinkt (Satz 11) |
| `striche` | [−420, 1050] | zimmer | Mitte des Strich-Felds (420 × 160, vier Bündel in einer Zeile), an der Wand links neben dem Fenster |
| `garp_bett` | [1120, 400] | zimmer | Garp mit dem Tuchbündel am Fußende (Ebene ab 73, er steht vor der Bettkante) |
| `garp` | [1420, 400] | zimmer | Garp an der Tür |
| `tuer` | [1660, 400] | zimmer | Tür rechts |
| `bluete_boden` | [20, 385] | zimmer | hier landet die fallende Blüte, auf den Dielen vor dem Kopfende |
| `horizont` | [590, 1000] | zimmer | Horizont im Fenster |
| `huette` | [1250, 400] | aussen | Türschwelle |
| `strauch` | [250, 400] | aussen | Fuß des großen Blütenstrauchs, Platz für Rouge im Erinnerungsbild |
| `bluete_nah` | [330, 900] | aussen | große Blüte für den Punch-in |
| `gestirn` | [560, 1300] | aussen | Sonne hinter der Figur |
| `strand` | [−400, 370] | aussen | Wasserkante |

**Farben**

| Teil | Hex |
|---|---|
| Himmel oben / unten | `0xf7c98f` / `0xfbe7c2` |
| Meer / Glitzern | `0x6fb0b8` / `0xfff3d0` |
| Wand Holz / Schatten | `0x9c7650` / `0x6b4c30` |
| Dielen | `0x85613f` |
| Vorhang / Schatten | `0xf3ead8` / `0xc9bfae` |
| Bettdecke / Schatten | `0xe9dcc4` / `0xb3a488` |
| Blüte: Grund / Schatten / Rücklicht / Linie / Glanz | `0xd8262e` / `0x7d1922` / `0xb11f26` / `0x460f16` / `0xec9296` (aus `figuren_neu.md`, gleich wie die Blüte in Rouges Haar) |
| Stempel der Blüte | `0xf3c93c` |
| Blatt / Schatten | `0x4f8a4a` / `0x2f5a34` |
| Striche (Rille / helle Kante) | `0x4a3220` / `0xc9a57c` |
| Schilfdach | `0xb99a5c` |
| Fensterlicht | `0xffd9a0`, am Rand `0xf0a060` (gleich wie Rouges Rücklicht im Gegenlicht) |

**Bewegt, `zimmer`:** Vorhänge wehen · Wellen wogen · Glitzern flimmert · Blütenblätter treiben am Fenster vorbei · Blütenzweig nickt · Staub schwebt im Lichtkeil · Wolken ziehen.
**Bewegt, `aussen`:** Brandung läuft auf den Strand · Blüten und Gras wiegen · Blütenblätter treiben · Rauch steigt aus dem Kamin · Möwen fliegen · Wolken ziehen.

**Abgeleitet von:** `mutter_zimmer.js` (Zimmer mit Fenster, Vorhängen, Ordnung der Ebenen 44 / 72 / 84), `kerker.js` (Strichliste an der Wand), `fuschia.js` und `t3_insel.js` (Dorf und Strand am Meer). Die Striche zeichnet der Helfer D5.

**Markenzeichen:** keines. Der Bauplan sieht hier keine Stelle vor.

**Szenen:** A03 (Sätze 10–12): HT Rouge · PI→Striche · PI→Rouge · GK Garp · PI→Blüte · PI→Faust. H02 (Satz 109): rundes Erinnerungsbild mit Teil `aussen`, Kamera nah auf `strauch`. Wie das runde Bild gebaut wird, steht nicht in den Heften. Heft 03 zeigt es nur als Bild 16 („rundes Erinnerungsbild über der Figur“, Satz 203 in ruffyleben01). Am Code prüfen, ob es dafür eine Funktion gibt und ob sie einen zweiten Ort im Kreis zeichnen kann. Wenn nicht: Im Kreis reichen ein Himmelsverlauf, der Strauch und die Figur. Dann entfällt der Teil `aussen`.

**Was die Szene dazusetzt:** Tuchbündel mit Faust (fehlt im Katalog, Abschnitt 9), die Blüte am Boden (D9, nur wenn nötig).

**Rücksicht:** Der Tod der Mutter wird nur über die sinkende Hand und die fallende Blüte gezeigt. Im Bett liegt sie flach, die Decke folgt der Körperrichtung.

---

## 4. N3 – Müllberg außen, brennend (C03) und ohne Feuer (B05 draußen, C02)

Der Müllberg (Gray Terminal) bei Nacht in Flammen. Ace bleibt stehen. Die Piraten kippen um.

**Eigene Datei.** Der Bauplan v2 nennt jetzt die eigene Datei `orte/muellberg_brand.js` (dort Abschnitt 1). Sie ist sicherer als eine neue Ansicht in `muellberg_schuppen.js`: B05 benutzt den Schuppen mit `bruch`, und so ändert niemand eine Datei, die schon läuft.

**Zweiter Nutzen: B05 „draußen“.** In B05 stehen Ace und Ruffy ab Satz 26 („fragst“) draußen vor dem Schuppen. `muellberg_schuppen.js` hat nur die Ansichten `innen` und `schatten`, keine von außen. Derselbe Ort ohne Feuer und am Abend füllt diese Lücke. Der Zuschauer sieht dann in C03 den Platz brennen, an dem die Brüder Ruffy gerettet haben.

**Dritter Nutzen: C02.** Im Bauplan v2 spielt C02 (Satz 32) nicht mehr an Dadans Hütte, sondern hier am Müllberg, ohne Feuer und am Abend. Sabos Vater ist nur als Rücken-Schatten und als eine Hand im feinen Ärmel zu sehen. Piraten als Helfer sind nicht im Bild. Ali entscheidet noch (Bauplan v2, Abschnitt 7a, Frage 5; Empfehlung: ja). Sagt Ali Nein, bleibt C02 an Dadans Hütte (`corvo_berg.js`, Teil `huette`).

**Ausweichlösung für B05 ohne neuen Ort:** `corvo_berg.js`, Teil `wald`, `zeit: 'abend'`. Die drei Kinder stehen dann nach dem Schnitt im Wald. Der Bauplan v2 setzt B05 „draußen“ auf N3. Mit dem Wald als Ausweich hängt B05 nicht an einem neuen Ort.

**Datei und Aufruf**

```js
import { baue as baueBrand } from '../orte/muellberg_brand.js';
const ort = legeOrt(b, baueBrand, { feuer: 1, zeit: 'nacht' });     // C03
const ort = legeOrt(b, baueBrand, { feuer: 0, zeit: 'abend' });     // B05 draußen, C02
```

**Ansichten und Optionen**

| Option | Werte | Wirkung |
|---|---|---|
| `teil` | `'hang'` (Standard) | Freie Fläche vor dem Müllberg, links der Schuppen. Eine Ansicht reicht. Die Totale ist nur Kamera. |
| `zeit` | `'nacht'` (Standard) | Dunkler Himmel, von unten rot beleuchtet. C03. |
| `zeit` | `'abend'` | Abendhimmel in Lichtgold wie im Schuppen (dort fällt Abendlicht durch die Ritzen), `ton: [0xe87a4c, 0.2]`. B05 draußen, C02. |
| `feuer` | 0 bis 1, Standard 1 | Stärke der Flammen. 0,4 = es fängt an. 0 = kein Feuer, keine Glut, kein Feuerschein, nur dünner Müllrauch. |
| `leute` | `true` / `false` | fliehende Schatten weit hinten (nur mit Feuer). |

**Maße:** `breite: 3000` (x −960 bis 2040), `hoehe: 3200`, `y0: -500`, `boden: 400`, `ton: [0xe8541e, 0.22]`.

**Ebenen**

| Nr. | Parallaxe | Inhalt |
|---|---|---|
| 0 | 0,05 | Nachthimmel, am Horizont rot |
| 3 | 0,12 | Rauchdecke |
| 6 | 0,2 | hohe Stadtmauer als dunkler Riegel, oben kleine Lichter |
| 10 | 0,35 | Kamm des Müllbergs mit Flammenzungen |
| 14 | 0,55 | mittlere Müllhaufen, brennende Hüttengerippe |
| 22 | 0,9 | nahe Haufen: Reifen, Fässer, Balken, Flammen |
| 26 | 1,0 | Boden: Lehm, Asche, Müll, Pfütze spiegelt das Feuer |
| 30 | 1,0 | Schuppen links (ohne Feuer: Bretterwand mit dem Bruchloch aus B05; mit Feuer: brennendes Gerippe), umgestürzter Karren rechts |
| 32 | 1,0 | Feuerinseln und Glut hinter den Figuren |
| 84 | 1,12 | Vordergrund: Flammen und ein Balken unten in den Ecken (nur y < 260) |
| 86 | 1,1 | Funken, Ascheflocken |
| 88 | 1,0 | Feuerschein, pulsiert, höchstens 25 % Deckung |

**Anker (Vorschlag)**

| Name | Punkt | Zweck |
|---|---|---|
| `mitte` | [540, 400] | |
| `ace` | [540, 400] | Ace bleibt stehen |
| `ring` | [540, 770] | Mitte der Druckringe (Aces Brust) |
| `pirat_1` | [860, 410] | |
| `pirat_2` | [1040, 385] | |
| `pirat_3` | [1220, 420] | |
| `pirat_4` | [150, 440] | links hinter Ace (hinten = größeres y und tiefere Ebene) |
| `vor_schuppen` | [240, 400] | B05: Ace steht hier vor Ruffy (Ruffy bei x 520), der Schuppen mit dem Bruchloch links dahinter. Sabo steht links hinter Ace bei [−20, 430]. |
| `sabo_weg` | [760, 400] | C02 (Vorschlag, neu beim Abgleich mit dem Bauplan v2): Sabo steht hier und dreht den Kopf. Ace steht bei `vor_schuppen` und streckt die Hand aus (Abstand 520 px). Woher der Rücken-Schatten und die Hand des Vaters kommen, legt die Szene fest. Vorschlag: von rechts, aus der Richtung der Stadtmauer. |
| `bruchloch` | [−420, 760] | Mitte des Lochs in der Schuppenwand (B05, Blick zurück) |
| `dadan_ein` | [−350, 400] | Dadan kommt von links |
| `flucht` | [−850, 400] | Weg aus dem Feuer. Nur eine Richtung: Dadan zieht Ace nach links aus dem Bild. Die Kamera folgt nicht bis dorthin, der Ort endet bei x −960. |
| `feuer_gross` | [1500, 750] | größte Flamme |
| `mauer` | [540, 1500] | Oberkante der Mauer |
| `haufen_l` / `haufen_r` | [−450, 400] / [1650, 400] | nahe Müllhaufen |

**Farben.** Die Farbidee des Schuppens ist Rostbraun, Graugrün, schmutziges Gelb, Lichtgold. Die genauen Werte aus `muellberg_schuppen.js` ablesen (am Code prüfen). Vorschlag:

| Teil | Hex |
|---|---|
| Himmel oben / Horizont | `0x1e1420` / `0x7a2a1c` |
| Rauch dunkel / hell | `0x3a3038` / `0x5a4a4a` |
| Flamme außen / Mitte / Kern | `0xe8541e` / `0xff9a2a` / `0xffd76a` |
| Glut | `0xc43a1a` |
| Müll: Rost / Graugrün / Schmutzgelb | `0x7a4a2e` / `0x5c6650` / `0xb89a4a` |
| Boden | `0x4a3a30` |
| Mauer | `0x2e2a36` |

**Bewegt mit Feuer (mindestens 6):** Flammen lodern in drei Tiefen · Rauchsäulen steigen und ziehen · Funken steigen · Asche fällt · Feuerschein pulsiert · ein Balken bricht etwa alle 5 s ein · Hitzeflimmern über dem Kamm · Krähen fliehen · die Pfütze flackert.
**Bewegt ohne Feuer (`feuer: 0`, mindestens 4):** dünner Müllrauch steigt · Krähen kreisen und hüpfen auf den Haufen · Papierfetzen wehen über den Boden · Wolken ziehen · Fliegen kreisen · Staub treibt im Abendlicht.

**Abgeleitet von:** `muellberg_schuppen.js` (Müllhaufen, Farben), `himmel_feuer.js` (Flammen, Rauch, Glutfunken, Feuerschein), `samurai_dach.js` (brennender Saal mit `opt.feuer`), `marineford.js` Teil `ruinen` (Glut, Asche). Flammenform: Baut der Ort wie der Schuppen auf `bau_ort.js`, passt die Funktion `flamme`, die `enies_raum.js` exportiert (so macht es `samurai_dach.js`). Baut er auf `bau_ort2.js`, dann `flammenForm` von dort. Für Figuren gibt es `flamme(T, p, gr, t, lehn)` in `hilf_brueder_plus.js`; ob sie in einem Ort brauchbar ist: am Code prüfen.

**Markenzeichen:** keines.

**Szenen:** C03 (Sätze 33–35): W Feuer (kurz) · HT Ace · PI→Ace schreit · GK Piraten kippen · PI→Hände · HT Dadan packt Ace. Übergang hinein: `vordergrund flamme`. Die Druckringe sind ein Effekt der Szene, nicht des Orts. Dazu mit `feuer: 0, zeit: 'abend'`: B05 ab „fragst“ (Sätze 26–28): HT Ace+Ruffy · PI→Ruffy · PI→Ace · HT beide (Hand auf dem Hut). Und C02 (Satz 32): HT Sabo · PI→Sabo · PI→Hand am Arm · PI→Ace. Übergang hinein: `klinge`.

**Rücksicht:** Das Kind steht nie in den Flammen. Der Streifen x 100 bis 950 bleibt frei von Feuer. Flammen liegen dahinter (bis Ebene 32) oder ganz vorn unten in den Ecken. In C02: fester Griff am Arm, kein Schmerzgesicht (Bauplan v2, Abschnitt 0).

---

## 5. N4 – Deck von Whitebeards Schiff (E01–E04, F01–F04)

Der größte neue Ort. Sieben Szenen an Deck und eine an der Bordwand (F04), vier Tageszeiten, vier Ansichten. Das Schiff ist riesig und weiß. Der Bug hat die Form eines Walkopfs.

**Datei und Aufruf**

```js
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'abend', feuer: true });
```

**Ansichten und Optionen**

| Option | Werte | Wirkung |
|---|---|---|
| `teil` | `'deck'` (Standard) | Deck von der Seite, sehr breit. Links der Aufbau mit Wand und Tür, in der Mitte freie Planken und der Mast, rechts Whitebeards Sitz. |
| `teil` | `'segel'` | Blick hoch auf das große Segel mit Whitebeards Zeichen. Unten ein Streifen Deck. Für Satz 68. |
| `teil` | `'wand'` | Bretterwand des Aufbaus nah, im Lichtkreis einer Laterne. Für die Schatten in Satz 80. |
| `teil` | `'bordwand'` | Blick von außen auf ein Stück der weißen Bordwand, nah. Oben die Reling, dahinter Masten und Himmel, unten das Wasser. Figuren stehen hinter der Reling und sind ab der Hüfte zu sehen. Für F04 (Whitebeard schaut Ace nach, Ace springt ins Boot). Geht auch für Platsch und Netz in E01. Vorbild: Teil `aussen` in `redforce_deck.js`. |
| `zeit` | `'tag'` (Standard) | Blauer Himmel, Möwen. E01, E03, F01, F02. |
| `zeit` | `'abend'` | Orange, Laternen an. E02, F04 (`bordwand`). |
| `zeit` | `'nacht'` | Tiefblau, Sterne, Mond. Laterne und Feuerschale sind die Lichtinseln. E01 (Angriff im Schlaf), E04, F02. |
| `zeit` | `'morgen'` | Blass und kühl, Dunst. F03. |
| `nacht` | `[t0, t1]` | In diesem Zeitfenster gilt Nacht, davor und danach `zeit`. Der Wechsel ist weich (rund 0,4 s). Für E01 und F02, die in einer Szene wechseln. Muster wie `opt.kalt` in `marineford.js` und `opt.zyklus` in `kuchen_insel.js`. Geht vielleicht auch mit zwei Orten in einer Szene (am Code prüfen). |
| `feuer` | `true` / `false` | Feuerschale brennt, Crew sitzt darum. E02, E04. |
| `halbmast` | `true` | Flagge auf halber Höhe, Segel schlaff, Crew steht still. F03. |
| `nebel` | 0 bis 1 | Nebelbänder über dem Deck. F02 bei Nacht. |
| `striche` | Zahl oder `[t0, t1, n0, n1]` | Strichliste an der Wand. Mit Zeitfenster wächst sie von `n0` auf `n1` (Satz 63, über hundert). |
| `sitzH` | Pixel, Standard 250 | Höhe der Sitzfläche über dem Deck. Richtet sich nach Whitebeards Größe im Bild (siehe unten). |
| `zeichen` | `'klein'` (Standard) / `'gross'` | Größe des Markenzeichens auf der Kiste. Muster wie `sunny_deck.js`. |
| `leute` | `true` / `false` | Crew im Hintergrund. |

**Maße**

| Teil | breite | x von–bis | hoehe | y0 | boden |
|---|---|---|---|---|---|
| `deck` | 4800 | −1860 bis 2940 | 3200 | −400 | 400 |
| `segel` | 2000 | −460 bis 1540 | 3200 | −400 | 400 |
| `wand` | 2000 | −460 bis 1540 | 2600 | 0 | 400 |
| `bordwand` | 2800 | −860 bis 1940 | 3200 | −400 | 760 (Standhöhe hinter der Reling) |

Warum so breit: Ace liegt in E01 flach an Deck. Bei Maßstab 0,45 ist er 706 px lang. Whitebeard sitzt weit rechts und ist in E02 hinter Ace zu sehen. Dazwischen liegen Mast, Feuer und Kiste. Rechts vom Sitz (Mitte x 2150, mit Armlehnen bis etwa x 2450) bleiben noch rund 500 px Schiff bis zum Rand. Mit 4000 Breite wäre der Rand bei x 2540 gewesen, und eine Einstellung auf Ace und Whitebeard hätte ins Leere gezeigt.

Der Ort ist 3200 hoch und reicht von y −400 bis 2800. Kein Anker liegt höher.

**Farbton je Tageszeit (`ton`)**

| zeit | Himmel oben / unten | Meer | ton |
|---|---|---|---|
| tag | `0x6fb6e0` / `0xbfe3f2` | `0x3f86a8` | keiner |
| abend | `0x5a4a7a` / `0xf2a25c` | `0x7a6a8a` | `[0xe87a4c, 0.2]` |
| nacht | `0x0f1730` / `0x24345e` | `0x16264a` | `[0x1c2a5c, 0.4]` |
| morgen | `0xa9c4d8` / `0xf3d9c9` | `0x7f9db0` | `[0xffe0a8, 0.09]` |

Bei Nacht müssen Gesichter lesbar bleiben. Die Lichtinseln von Laterne und Feuer liegen dort, wo die Figuren stehen.

**Ebenen, Teil `deck`**

| Nr. | Parallaxe | Inhalt |
|---|---|---|
| 0 | 0,1 | Himmel je Zeit, Sonne oder Mond |
| 3 | 0,14 | Wolken, bei Nacht Sterne |
| 8 | 0,25 | Meer, Horizont, zwei ferne Begleitschiffe als Schattenriss, Möwen. Diese Ebene hebt und neigt sich gegen das Deck. |
| 20 | 1,0 | Walkopf-Bug in Weiß und Vormast, rechts hinten. Parallaxe 1,0, weil der Bug zum selben Schiff gehört. |
| 22 | 1,0 | Reling hinten (Oberkante y 660), Wanten, Kranbalken |
| 24 | 1,0 | Hauptmast, Unterkante des Segels, Taue, Laterne |
| 26 | 1,0 | Aufbau: Bretterwand, Tür, Fenster, Strichliste |
| 30 | 1,0 | Planken, Luke |
| 32 | 1,0 | Kiste mit Markenzeichen, Fässer, Taurollen, Feuerschale, Fass als Tisch |
| 36 | 1,0 | Crew im Hintergrund |
| 44 | 1,0 | Whitebeards Sitz: Lehne, Felle, Sitzfläche (hinter der Figur, aber über den Planken; Muster `mutter_zimmer.js`, Ebene 44) |
| 72 | 1,0 | Armlehnen und Sitzkante (vor der sitzenden Figur) |
| 84 | 1,1 | Vordergrund: Tau, Block, ein Stück Reling unten (nur y < 240) |
| 85 | 1,05 | Nebel, Gischt |
| 88 | 1,0 | Lichtschein von Laterne und Feuer (abend, nacht), höchstens 25 % Deckung |

**Ebenen, Teil `segel`:** 0 → 0,1 Himmel · 3 → 0,14 Wolken · 20 → 1,0 Rahe, Wanten, Flagge · 24 → 1,0 Segel mit Zeichen (bläht sich) · 26 → 1,0 Mast · 30 → 1,0 Deckstreifen · 84 → 1,1 Taue vorn.

**Ebenen, Teil `wand`:** 0 → 0,1 Nachthimmel rechts · 8 → 0,25 Meer rechts · 22 → 1,0 Ecke der Reling · 26 → 1,0 Bretterwand mit Lichtkreis · 27 bleibt frei für die Schatten · 30 → 1,0 Planken · 32 → 1,0 Laterne am Haken, Taurolle · 85 → 1,05 Nebel.

**Ebenen, Teil `bordwand`:** 0 → 0,1 Himmel je Zeit · 3 → 0,14 Wolken, Möwen · 20 → 1,0 Masten, Wanten, Segelkante, Kranbalken (hinter den Figuren) · Figuren 50–71 auf `boden` 760 · 72 → 1,0 Bordwand mit Reling (Oberkante y 1010, Wasserlinie y 300; weiße Planken, Luken, Scheuerleiste; vor den Figuren) · 82 → 1,05 Wellenband und Gischt vor dem Rumpf · 84 → 1,1 vordere Welle unten (nur y < 240). Ein Boot (S2) liegt auf Ebene 76–80 zwischen Bordwand und Wellenband.

Die beiden Schatten baut nicht der Ort. Sie kommen aus `schatten_plus.js` (`figuren_neu.md`, Abschnitt 12). Der Ort liefert die Wand, den Lichtkreis und den Winkel der pendelnden Laterne, damit die Schatten im selben Takt schwanken. Vorschlag: `mehr.laterneWinkel(t)`, Muster wie `blitzZeit(t)` in `kreuzfahrt_kueche.js` (am Code prüfen).

**Anker, Teil `deck` (Vorschlag)**

| Name | Punkt | Zweck | Szenen |
|---|---|---|---|
| `mitte` | [540, 400] | | |
| `tuer` | [−950, 400] | Tür des Aufbaus, dunkler Eingang (Teachs Augen im Schatten) | F02 |
| `strichliste` | [−560, 1050] | Mitte der Liste, Fläche 520 × 430 (fünf Bündel je Zeile, fünf Zeilen, also Platz für 125 Striche; siehe D5) | E01 |
| `kran` | [620, 1150] | Spitze des Kranbalkens über der Reling, links vom Mast. Hier hängt das Netz über dem freien Deck. | E01 |
| `netz_zug` | [360, 430] | Marco steht an der Reling links vom Kranbalken und zieht am Tau des Netzes | E01 |
| `ueber_bord` | [1560, 660] | Oberkante der Reling hinter dem Tisch, rund 600 px links vom Sitz. Hier fliegt Ace hinüber. Der Flug ist kurz und bleibt mit Whitebeard in einem Bild. Dahinter spritzt die Fontäne hoch. | E01 |
| `liege` | [300, 400] | Mitte des Liegeplatzes. Die Planken x −100 bis 750 sind frei von Dingen. | E01 |
| `reling_steh` | [300, 430] | allein an der Reling | E04 |
| `fass_weg` | [−300, 460] bis [1300, 460] | Weg der Crew mit den Fässern | F01 |
| `kiste` | [860, 400] | Kiste mit Markenzeichen, Oberkante y 620 | E01, F03 |
| `zeichen` | [860, 505] | Mitte des Markenzeichens auf der Kistenfront | E01 |
| `mast` | [1080, 470] | Mastfuß | |
| `laterne` | [1180, 1240] | Laterne am Mast | E02, E04, F02 |
| `feuer` | [1380, 400] | Feuerschale | E02, E04 |
| `am_feuer_l` / `am_feuer_r` | [1200, 390] / [1560, 390] | Sitzplätze am Feuer: zwei niedrige Kisten mit sichtbarer Oberseite, Oberkante y 610. In E02 sitzt Ace auf `am_feuer_l`, direkt unter der Laterne. In E04 sitzt er dort mitten in der Crew. | E02, E04 |
| `marco_steh` | [970, 400] | Marco steht links neben Ace und reicht die Schale nach rechts (Abstand 230 px, eine Armlänge). Ace schaut dann nach rechts am Feuer vorbei zu Whitebeard. Die beiden Kisten stehen 360 px auseinander und das Feuer liegt dazwischen. Von Kiste zu Kiste kann man nichts reichen. | E02 |
| `tisch` | [1640, 400] | Fass als Tisch, Oberkante y 640 | E01 (Essen) |
| `vor_sitz` | [1800, 400] | hier kniet Ace (E03), hier steht Ace vor Whitebeard (E04) | E03, E04 |
| `crew_l` / `crew_r` | [1250, 450] / [1720, 450] | Zwischen diesen Punkten steht die Crew, die nah im Bild jubelt (E03) oder am Feuer sitzt (E04). Gestaffelt in der Tiefe (y 380 bis 460), nicht in einer Reihe. Die Crew selbst sind Figuren, nicht Teil des Orts. | E03, E04 |
| `sitz` | [2150, 400] | Whitebeards Fußpunkt | alle |
| `sitz_oben` | [2150, 400 + sitzH] | Sitzfläche. Sie ist flach und von vorn sichtbar (Regel „Sitz mit sichtbarer Oberseite“). Namen nach dem Vorbild `thron` / `thronSitz` in `orange_stadt.js`. | |
| `wb_steh` | [240, 410] | Whitebeard steht auf dem freien Deck links von Ace. Ace steht bei x 680 links vor der Kiste und packt. Zwischen beiden bleibt Platz für den Arm zur Schulter. | F03 |
| `bug` | [2620, 520] | Ansatz des Walkopfs | |
| `reling` | [540, 660] | Oberkante Reling | |
| `horizont` | [540, 960] | | |
| `flagge` | [1080, 2500] | Flagge am Masttopp, bei `halbmast` y 1700. Beide Werte liegen unter dem oberen Rand des Orts (y 2800). | F03 |

**Anker, Teil `segel`:** `vor_segel` [540, 400] (Ace als Schattenriss von hinten) · `zeichen_segel` [540, 1500] (Mitte des Zeichens, Breite 900) · `mast` [540, 470].

**Anker, Teil `wand`:** `schattenwand` [540, 980] (derselbe Punkt wie `schattenwand` in `muellberg_schuppen.js`) · `laterne` [900, 1560] · `roll_start` [250, 400] und `roll_ende` [900, 400] (Weg der rollenden Frucht) · `reling_ecke` [1300, 660].

**Anker, Teil `bordwand`:** `reling_steh` [540, 760] (Whitebeard hinter der Reling, F04) · `reling_kante` [540, 1010] (Oberkante der Reling) · `absprung` [980, 1010] (Ace steht kurz auf der Reling und springt, F04) · `wasser` [1100, 300] (Wasserlinie; Platz des Feuer-Boots und des Platschs) · `kran` [200, 1500] (Kranbalken, hier hängt das Netz, falls E01 hier spielt) · `horizont` [540, 1100].

Größen an der Bordwand: Die Reling ist 250 px über der Standhöhe. Bei Whitebeard (rund 1020 px) verdeckt sie ein Viertel, bei Ace (706 px) ein gutes Drittel. Beide sind damit bis über die Hüfte zu sehen.

**Whitebeards Sitz und seine Größe.** `figuren_neu.md` (Abschnitt 4.8) verlangt: Sitzfläche rund 560 über dem Deck und mindestens 900 breit, gemessen im Maßstab von Ace (Ace = 1570 px). Im Bild heißt das: mal Szenen-Maßstab.

| Szenen-Maßstab | `sitzH` | Breite der Sitzfläche | Whitebeard sitzend (Scheitel über dem Deck) | Oberkante der Lehne | Ace stehend | Ace kniend |
|---|---|---|---|---|---|---|
| 0,40 | 224 | 360 | rund 700–740 px | rund 780 px | 628 px | rund 450 px |
| 0,45 | 252 | 405 | rund 790–830 px | rund 880 px | 706 px | rund 505 px |
| 0,50 | 280 | 450 | rund 875–925 px | rund 980 px | 785 px | rund 560 px |

Die Spalte „Whitebeard sitzend“ folgt `figuren_neu.md`, Abschnitt 4.2: Sitzfläche bei rund 560, darüber Hüfte bis Scheitel rund 1200, zusammen 1750–1850 im Maßstab von Ace. Auch sitzend überragt er den stehenden Ace. Neben dem knienden Ace (1100–1150 im Maßstab von Ace) ist er gut 1,5-mal so hoch. Am Probebild messen. Die erste Fassung dieser Tabelle rechnete mit 1350 für den sitzenden Whitebeard; das war zu niedrig (`figuren_neu.md`, Abschnitt 18, Punkt 20).

Darum ist `sitzH` eine Option. Wird Whitebeards Film-Maßstab am Probebild größer (bis 0,46), wachsen Sitz und Lehne im selben Verhältnis (mal 1,15). Der Sitz selbst: breiter Holzsessel mit hoher Lehne (Oberkante knapp über seinem Scheitel, rund 1950 im Maßstab von Ace), Felle über der Lehne, breite Armlehnen. Lehne und Sitzfläche liegen hinter der Figur (Ebene 44), die Armlehnen und die Sitzkante davor (Ebene 72). Die Sitzfläche ist von vorn als helle Fläche zu sehen. Ob die Motor-Funktion `sitzen` mit Whitebeards großem Skelett arbeitet, ist offen (`figuren_neu.md`, 4.8; am Code prüfen).

**Whitebeards Zeichen** (Segel im Teil `segel`, Flagge am Mast): Totenkopf mit weißem Halbmond-Schnurrbart vor einem Kreuz aus zwei Knochen. Die Maße stehen in `figuren_neu.md`, Abschnitt 3.2. Dort ist ein gemeinsamer Helfer vorgeschlagen: `zeichenWhitebeard(T, ref, cx, cy, groesse, farben)` in `flach2d/hilf_whitebeard_plus.js`. Der Ort importiert ihn, damit Segel, Flagge und Marcos Tattoo gleich aussehen. Schädel und Knochen `0xf4f1e8` auf dunklem Grund. Frei aus Formen gezeichnet.

**Crew:** Der Ort zeichnet nur ferne, kleine Hintergrund-Leute (Ebene 36). Die Crew, die nah im Bild lacht, jubelt oder Fässer trägt, sind Figuren (`figuren_neu.md`, Abschnitt 14).

**Farben (Schiff, für alle Tageszeiten gleich; das Licht macht der `ton`)**

| Teil | Hex |
|---|---|
| Planken / Fugen | `0xb98850` / `0x7a5632` |
| Reling, Aufbau Holz / Schatten | `0x8a5a34` / `0x5a3a22` |
| Rumpf und Walkopf weiß / Schatten | `0xf2f0e8` / `0xb4bccb` |
| Segel / Schatten | `0xf0e6cc` / `0xc4b99c` |
| Flagge | `0x1d1d22`, Zeichen `0xf4f1e8` |
| Sitz Holz / Fell | `0x6a4326` / `0xe6dcc6` |
| Laternenlicht, Feuer | `0xffb648`, `0xe8742a`, `0xffc040` |
| Kiste Holz / Schablonenfarbe | `0x9a6a3c` / `0x2c2b33` |
| Strichliste (Kreide) | `0xf1ece0` |

**Bewegt, `deck` (mindestens 8):** Das Schiff schaukelt: Meer, Horizont und Himmel heben und neigen sich hinter der Reling · Segel bläht sich · Flagge flattert · Taue schwingen · Laterne pendelt mit Lichthof · Wellen wogen · Möwen (tag, abend) · Wolken ziehen · Sterne funkeln (nacht) · Feuerschale flackert, Funken steigen · Crew mit Rolle: schrubbt, trägt Fässer (F01), sitzt am Feuer (E02, E04), steht still (F03) · Nebelbänder ziehen (F02) · Gischt an der Reling.
**Bewegt, `segel`:** Segel bläht sich · Flagge flattert · Taue schwingen · Wolken ziehen · Möwe kreuzt.
**Bewegt, `wand`:** Laterne pendelt, der Lichtkreis wandert · die Flamme flackert · Nebel zieht · Wellen wogen rechts · ein Tau schwingt. (Die Schatten selbst gehören nicht zum Ort.)
**Bewegt, `bordwand`:** Wellen wogen am Rumpf · Gischt spritzt · der Rumpf hebt und senkt sich leicht gegen den Horizont · Taue und Segelkante schwingen · Wolken ziehen · Möwen (tag, abend) · Wasser läuft aus einer Luke.

**Abgeleitet von:** `redforce_deck.js` (Deck von der Seite, `zeit` tag / morgen / abend, Fass mit Markenzeichen, Crew bei der Arbeit), `sunny_deck.js` (`zeit: 'nacht'`, `opt.zeichen`), `kreuzfahrt_kueche.js` Teil `sturm` (Deck bei Nacht mit Laterne und Lichthof, Anker `ueber_bord`), `alvida_schiff.js` (Reling mit fester Oberkante, Luke), `muellberg_schuppen.js` Teil `schatten` (Schattenwand), `geisterschiff.js` mit `opt.fest` (Feuer und Fest an Deck). Bauteile: `planken`, `seil`, `mann`, `lichtkegel` aus `o1_teile.js`.

**Markenzeichen (Bauplan Abschnitt 4, Stelle 3):** auf die Kiste schabloniert, klein. Mitte [860, 505], Breite 120. Heft 03, Abschnitt 16, nennt „auf eine Kiste schabloniert“ als eine der sechs Stellen im Vorbild. Unter den Werten für `art` steht aber kein `schabloniert`. Vermutlich ist es dort `art: 'gemalt'`. Der Katalog nennt die Stelle: Im Ort `lamb_deck.js` trägt die Mandarinenkiste das Markenzeichen „gemalt/abgeschabt“ (Anker `kiste` und `kisteGroesse`). Von dort übernehmen (am Code prüfen). Aussehen: Buchstaben mit Stegen, Kanten leicht abgeschabt. In E01 liegt Ace links neben der Kiste, sie ist in „HT Ace“ im Bild.

**Szenen und was sie brauchen**

| Szene | zeit | Teil | Plätze |
|---|---|---|---|
| E01 (60–64) | tag, Fenster Nacht für „Schlaf“ | deck | Ace liegt bei `liege` und setzt sich auf · drei Angriffe bei `sitz` und `tisch` · PI auf `strichliste` · Flug über `ueber_bord`, dahinter Fontäne · Netz an `kran` |
| E02 (65–66) | abend, `feuer` | deck | Ace sitzt auf `am_feuer_l` · Marco steht bei `marco_steh` · Crew am Feuer bei `am_feuer_r` · Whitebeard hinten auf `sitz` |
| E03 (67–69) | tag | deck, dann segel | Ace kniet bei `vor_sitz` · Zeichen auf dem Segel nah, dann W auf das Segel mit Ace als Schattenriss von hinten bei `vor_segel` · Jubel der Crew, Marco klopft Ace auf die Schulter · Ace trägt den Hut die ganze Szene (keine Übergabe, kein loses Ding D8) |
| E04 (70–75) | nacht, `feuer` | deck | Ace bei `reling_steh` · beide bei `sitz` · Crew am Feuer |
| F01 (76–77) | tag | deck | Ace vorn bei `liege`, Teach dahinter · Crew auf `fass_weg` |
| F02 (78–80) | tag, dann nacht mit `nebel` | deck, dann wand, dann `meer.js` | Thatch auf freiem Deck · Teach bei `tuer` · Schatten an `schattenwand` · Frucht rollt · Ruderboot auf dem Meer |
| F03 (81–85) | morgen, `halbmast` | deck | Ace packt bei `kiste` · Whitebeard steht bei `wb_steh` |
| F04 (86–88) | abend | bordwand, dann `meer.js` | Ace springt von `absprung` ins Feuer-Boot bei `wasser` · Whitebeard bei `reling_steh` schaut ihm nach · danach Mitfahrt und Totale auf `meer.js` |

**Platsch und Netz in E01: zuerst an Deck lösen.** E01 hat acht Einstellungen in fünf Sätzen. Ein Ortswechsel kostet dort Zeit und Arbeit. Einfacher: „W Platsch“ ist eine weite Einstellung an Deck. Ace fliegt bei `ueber_bord` über die Reling, dahinter spritzt eine Fontäne hoch (Effekt der Szene; Vorbild ist die Aufschlag-Fontäne `fontaene: t0` in `meer.js`). „HT Netz“: Marco steht an der Reling und zieht am Tau, das Netz D4 hängt am `kran` über dem Deck, Ace sitzt tropfend darin. So braucht E01 nur den Teil `deck`.

**Ausweichlösung von außen:** der Teil `bordwand` (Ace fällt bei `wasser` ins Meer, das Netz hängt am `kran` der Bordwand). Nicht empfohlen ist `meer.js` mit dem Schiff S1 nah davor: S1 ist für den Film-Maßstab 0,30 gezeichnet (Kontur 20 px gebaut). Bei Maßstab 0,5–0,6 wird die Kontur 10–12 px dick und passt nicht mehr zu den Figuren (Heft 01, Abschnitt 5.5).

**F02, „W Boot“:** `meer.js` mit `zeit: 'nacht'` und dem vorhandenen `erstelleRuderboot`.

**Rücksicht:** Der Tod von Thatch ist nur als Schatten zu sehen. Kein Schlag, keine Waffe, kein fallender Körper (`figuren_neu.md`, Abschnitt 12). Dieses Bild braucht Alis Blick (Bauplan v2, Abschnitt 7a, Punkt 11: Probebilder). Der Liegeplatz in E01 ist flach und frei, damit Ace gerade liegt und sich in Ruhe aufsetzen kann.

---

## 6. N5 – Insel Banaro bei Nacht (G03)

Eine Stadt in Trümmern auf einer Felseninsel. Blackbeard sitzt auf einem Trümmerhaufen. Über Ace steht am Ende eine Feuerkugel, rechts die Finsternis.

**Datei und Aufruf**

```js
import { baue as baueBanaro } from '../orte/banaro.js';
const ort = legeOrt(b, baueBanaro, { zeit: 'nacht' });
```

**Ansichten und Optionen**

| Option | Werte | Wirkung |
|---|---|---|
| `teil` | `'ruine'` (Standard) | Zerstörte Straße von vorn. Eine Ansicht reicht. |
| `zeit` | `'nacht'` (Standard) | Tiefblau und Violett, Mond hinter Rauch. |
| `glut` | 0 bis 1, Standard 0,6 | Stärke der Glut in Rissen und Balken. |
| `sitzH` | Pixel, Standard 220 | Sitzhöhe auf dem Trümmerblock. Blackbeard steht bei Maßstab 0,45 rund 815 px hoch. Die Sitzfläche liegt bei etwa 27 % davon. |

**Maße:** `breite: 3200` (x −1060 bis 2140), `hoehe: 3400`, `y0: -500`, `boden: 400`, `ton: [0x1c2a5c, 0.35]`.

Warum so hoch: Die Totale „Sonne gegen Finsternis“ zeigt die Feuerkugel hoch über Ace. Bei Zoom 0,62 reicht das Bild bis y 2500 und höher.

**Ebenen**

| Nr. | Parallaxe | Inhalt |
|---|---|---|
| 0 | 0,05 | Nachthimmel, matter Mond |
| 3 | 0,12 | Sterne, Rauchschleier vor dem Mond |
| 6 | 0,2 | Felsnadeln und Tafelberge der Insel als Schattenriss |
| 10 | 0,3 | ferne Stadtreste: Turmstumpf, Dachgerippe |
| 14 | 0,5 | mittlere Ruinen: Giebel ohne Dach, Rauchsäulen |
| 22 | 0,8 | nahe Mauerreste, umgestürzter Wasserturm |
| 26 | 1,0 | Boden: aufgerissene Straße, Risse mit Glut, flacher Krater |
| 30 | 1,0 | Trümmerhaufen rechts (Blackbeards Sitz), Balken, Wagenrad |
| 32 | 1,0 | kleine Trümmer, Glutnester, Pfosten mit Schild |
| 84 | 1,12 | Vordergrund: Balken und Steine unten (nur y < 240) |
| 86 | 1,1 | Asche, Funken, Staub |
| 87 | 1,1 | Rauchfahnen vorn |

**Anker (Vorschlag)**

| Name | Punkt | Zweck |
|---|---|---|
| `mitte` | [540, 400] | |
| `ace` | [300, 400] | Standplatz Ace |
| `sitz` | [980, 400] | Fuß des Trümmerblocks. Abstand zu Ace 680 px, damit „GK beide“ mit Zoom rund 0,9 passt und beide groß bleiben. |
| `sitz_oben` | [980, 400 + sitzH] | Blackbeards Sitzfläche. Ein Block mit flacher, sichtbarer Oberseite, mindestens 500 breit (x 730 bis 1230). Davor ist der Boden eben, damit die Füße flach stehen. |
| `hut` | [480, 400] | freie, etwas hellere Fläche für den Hut am Boden (Satz 101), rechts neben Ace |
| `sonne` | [250, 1900] | Mitte der Feuerkugel über Ace, Durchmesser bis 900 |
| `finsternis` | [1150, 1500] | Mitte der schwarzen Wand über Blackbeard |
| `krater` | [620, 380] | flacher, kleiner Krater zwischen beiden (x 540 bis 700) |
| `turm` | [1900, 1300] | Turmstumpf |
| `horizont` | [540, 1000] | |

**Farben**

| Teil | Hex |
|---|---|
| Himmel oben / unten | `0x0e1226` / `0x2a2244` |
| Mond | `0xd9d4c0` |
| Fels | `0x2c2838` |
| Mauer / Schatten / helle Kante | `0x5a5262` / `0x38334a` / `0x8a8296` |
| verkohltes Holz | `0x2a2024` |
| Glut / heller Ton | `0xc8421c` / `0xff8a2a` |
| Rauch | `0x3a3644` |
| Boden / Staub | `0x47404e` / `0x6a6270` |

Der Ort bleibt kühl und neutral. Das Orange kommt von Aces Feuer, das Schwarz von Blackbeard. Beides sind Effekte der Szene.

**Bewegt (mindestens 6):** Rauchsäulen steigen · Glut flackert in den Rissen · Asche fällt · Funken steigen · ein Stofffetzen flattert am Pfosten · Staub weht über den Boden · Steinchen rieseln von einer Mauer · Rauch zieht vor dem Mond · das Schild pendelt.

**Abgeleitet von:** `marineford.js` Teil `ruinen` (Krater, Glut-Risse, Trümmer, Rauch, Asche), `schlachtfeld.js` (Rauchsäulen, Glut, Ruinen), `geisterschiff.js` mit `opt.truemmer`, `orange_stadt.js` (Hausformen), `wasserstadt.js` (`ton` bei Nacht).

**Markenzeichen:** keines.

**Szenen:** G03 (Sätze 96–101): GK Ace · HT Blackbeard · PI→Blackbeard · PI→Hand · GK beide · PI→Ace · U Ace mit Feuerkugel · W Sonne gegen Finsternis (kurz) · PI→Hut am Boden. Übergang hinein: `vordergrund rauch`. Die Vignette bis 80 % ist ein Effekt der Szene. Der Hut am Boden ist das Ding D8. Er fällt bei „Du“ (Satz 101) ins Bild und bleibt auf Banaro liegen. Danach hat Ace keinen Hut mehr. Als Ding kommt der Hut erst in I06 am Grab wieder.

---

## 6a. N6 – Flache Felsinsel im Meer (D03, D04) – Vorschlag des Prüfers

Der Bauplan v1 setzte D03 und D04 auf den vorhandenen Ort „Felsen im Meer“ (`felsen.js`). Der Bauplan v2 setzt beide Szenen auf N6 (`teil: 'platte'`). `felsen.js` passt für D04 nicht (Begründung in 7.1): Die Platte ist für zwei Figuren gebaut, und der Felsen ist ein steiler Turm ohne Weg nach unten. Whitebeard kann dort nicht ankommen, und Aces Leute können nicht fliehen. Darum hier ein eigener, einfacher Ort: eine flache, breite Felsplatte knapp über dem Wasser. D03 und D04 spielen am selben Platz. So versteht man: Hier hat Ace fünf Tage gekämpft, hier findet ihn Whitebeard.

Ob dieser Ort gebaut wird, entscheidet Ali (offener Punkt 2; Bauplan v2, Abschnitt 7a, Frage 3). Empfehlung dort: erst die Strände O50 (`syrup_kueste.js`), O16 (Fraueninsel, `fraueninsel.js`) und O52 (`t3_insel.js`) am Code prüfen. Passt keiner für Whitebeard und die Crew, wird N6 gebaut. Ohne N6 und ohne passenden Strand gilt die Ausweichlösung in 7.1.

**Vorher im Katalog gesucht:** Einen flachen, neutralen Felsen oder Strand am offenen Meer gibt es nicht. Die vorhandenen Strände gehören sichtbar zu anderen Inseln: `fraueninsel.js` Teil `strand` (Palmen, rotes Schloss), `syrup_kueste.js` Teil `strand` (Bucht mit der Flying Lamb), `fuschia_hafen.js` (Windmühlen, Steg), `t3_insel.js` (Nacht mit einem Sonnenaufgang, Palmen, nur 2000 breit). `rusukaina.js` hat eine Felsplatte, aber mit Vulkan und Dschungel. Keiner davon hat den mehrfachen Wechsel von Tag und Nacht. Das ist der Stand nach dem Katalog. Am Code sind die Strände noch nicht geprüft (siehe oben).

**Datei und Aufruf**

```js
import { baue as baueFelsinsel } from '../orte/felsinsel.js';
const ort = legeOrt(b, baueFelsinsel, { zeit: 'tag', zyklus: [t0, 0.8] });   // D03
const ort = legeOrt(b, baueFelsinsel, { zeit: 'abend' });                    // D04
```

**Ansichten und Optionen**

| Option | Werte | Wirkung |
|---|---|---|
| `teil` | `'platte'` (Standard) | Flache Felsplatte von vorn, dahinter Meer bis zum Horizont. Eine Ansicht reicht. |
| `zeit` | `'tag'` (Standard) / `'abend'` / `'nacht'` | Dieselben drei Zeiten wie `felsen.js`. Vorschlag: D03 am Tag, D04 am Abend (tiefe Sonne hinter Whitebeard). |
| `zyklus` | `[t0, dauer]` | Ab `t0` wechselt der Himmel Tag → Nacht → Tag → Nacht, je `dauer` Sekunden, weich. Für „fünf Tage“ in Satz 54. Muster und Name wie in `kuchen_insel.js`. |
| `dampf` | 0 bis 1 | Dampfschwaden über der Platte (Feuer trifft Wasser, D03). |

**Maße:** `breite: 3600` (x −1260 bis 2340), `hoehe: 3200`, `y0: -500`, `boden: 400`. `ton` je Zeit wie in Abschnitt 1.

**Ebenen**

| Nr. | Parallaxe | Inhalt |
|---|---|---|
| 0 | 0,06 | Himmel je Zeit, Sonne oder Mond |
| 3 | 0,12 | Wolken |
| 6 | 0,2 | Horizont, fernes Meer. Platz für ein fernes Schiff (S1 `fern`), das die Szene dazusetzt. |
| 10 | 0,3 | Wellenbänder hinten, Möwen |
| 14 | 0,55 | Brandung an der hinteren Kante der Platte, zwei Felszacken links und rechts |
| 26 | 1,0 | Felsplatte: flach, von x −760 bis 1840, Oberkante bei y 470, vordere Kante bei y 300 |
| 30 | 1,0 | Risse, flache Pfützen, Tang, Muscheln |
| 32 | 1,0 | Felsbrocken an den Rändern (links bei x −600, rechts bei x 1700), keine in der Mitte |
| 84 | 1,12 | Vordergrund: Felskante und Gischt unten (nur y < 240) |
| 86 | 1,1 | Gischt, Dampf |

**Anker (Vorschlag)**

| Name | Punkt | Zweck |
|---|---|---|
| `mitte` | [540, 400] | |
| `ace` | [300, 400] | Ace steht (D03) |
| `jinbe` | [820, 405] | Jinbe steht breit im Weg (D03). Er ist bei Maßstab 0,45 rund 920 px hoch. |
| `liege` | [420, 400] | Mitte des Liegeplatzes für Ace (D04). Die Platte ist von x 40 bis 800 eben und frei von Dingen. |
| `whitebeard` | [1250, 410] | Whitebeard steht (D04), rund 1020 px hoch. Zwischen ihm und Aces Kopf bleiben rund 200 px. |
| `feuerwand` | [−120, 400] | Fußlinie der Feuerwand (D04). Sie steht links hinter Ace, zwischen Whitebeard und der Crew. Ace bleibt auf Whitebeards Seite. |
| `flucht_start` / `flucht_ende` | [−300, 440] / [−1100, 440] | Weg der fliehenden Crew, hinter der Feuerwand nach links |
| `kante_l` / `kante_r` | [−760, 400] / [1840, 400] | Enden der Platte |
| `horizont` | [540, 1000] | |
| `gestirn` | [1250, 1500] | Sonne oder Mond. Am Abend steht die Sonne hinter Whitebeard. |

**Farben.** Die genauen Fels- und Meerfarben aus `felsen.js` ablesen (am Code prüfen), damit beide Orte zusammenpassen. Vorschlag:

| Teil | Hex |
|---|---|
| Fels / Schatten / helle Kante | `0x6e6a78` / `0x44414f` / `0xa09cab` |
| Pfütze | `0x7fb0c4` |
| Tang | `0x4a6a4a` |
| Meer tag / abend / nacht | `0x3f86a8` / `0x7a6a8a` / `0x16264a` |
| Gischt | `0xf4f8fa` |
| Himmel | wie die Tabelle „Farbton je Tageszeit“ in N4 |

**Bewegt (mindestens 5):** Wellenbänder wogen · Gischt spritzt an beiden Kanten · Wolken ziehen · Möwen fliegen (nicht nachts) · Sterne funkeln (nachts) · Pfützen glitzern · Dampf zieht (D03) · mit `zyklus` wandern Sonne und Mond.

**Abgeleitet von:** `felsen.js` (Farben, Gischt, drei Tageszeiten, Anker `horizont`, `gestirn`), `meer.js` (Wellen in drei Schichten), `kuchen_insel.js` (`zyklus`).

**Markenzeichen:** keines.

**Szenen:** D03 (Sätze 53–54): GK beide · PI→Jinbe · HT Schlag · PI→Ace · GK beide knien. D04 (Sätze 55–59): U Whitebeard · W Schlag (kurz) · HT Ace am Boden · GK Feuerwand · HT Crew flieht · PI→Hand · PI→Whitebeard. Feuerfaust, Wasserfaust, Druckwelle und Feuerwand sind Effekte der Szene.

**Rücksicht:** Der Liegeplatz ist flach und frei. Ace liegt gerade, Kopf, Brust, Becken und Fersen auf einer Linie, die Beine in Körperrichtung. Danach stützt er sich mit einer Hand hoch (Alis Zusatzregel 2).

---

## 7. Geprüft: Orte, die der Bauplan als vorhanden nennt

### 7.1 Felsen im Meer (O14) – vorhanden, für D04 zu eng

- Datei `orte/felsen.js`. Im Film ruffyleben01 nicht verwendet.
- Maße: `breite: 3800, hoehe: 6600, y0: -3800, boden: 575`. **Der Boden liegt bei 575, nicht bei 400.**
- Alle Ebenen haben Parallaxe 1,0. Bei Kamerafahrt gibt es keine Tiefe.
- Optionen: `zeit` (tag, abend, nacht), `schiff: 1`, `grat: 1`, `breit: 1` (Platte 1,26-mal breiter, x −77 bis 1162).
- Anker: `kind`, `jeff`, `platte_mitte`, `kante`, `kante_links`, `fuss`, `horizont`, `gestirn`, `schiff`.
- Gebaut für zwei Figuren im Maßstab 0,5–0,6.
- **D03 passt knapp:** Ace und Jinbe. Jinbe ist bei Maßstab 0,45 rund 920 px hoch (Film-Maßstab 0,8), also größer als die Figuren, für die die Platte gebaut ist. `breit: 1` nehmen. Der Wechsel von Tag und Nacht geht nur über `zeit`. Dafür den Ort mehrfach anlegen oder ein Zeitfenster nachrüsten (am Code prüfen). Ein Vorbild für den Wechsel in einem Ort ist `opt.zyklus` in `kuchen_insel.js`.
- **D04 passt nicht:** Whitebeard (rund 1020 px hoch, gut 500 breit), Ace liegend (706 px lang), eine Feuerwand und eine fliehende Crew haben auf 1240 px keinen Platz. Dazu kommt die Logik: Der Felsen ist ein steiler Turm „ohne Weg nach unten“. Whitebeard kann nicht ankommen, die Crew kann nicht fliehen.
- **Empfehlung (wie im Bauplan v2, Abschnitt 7a, Frage 3):** erst die Strände O50 (`syrup_kueste.js`), O16 (Fraueninsel) und O52 am Code prüfen. Passt keiner für Whitebeard und die Crew, den neuen Ort N6 (Abschnitt 6a) für D03 und D04 bauen.
- **Ausweichlösung ohne neuen Ort:** D03 auf `felsen.js` mit `breit: 1`. D04 ebenfalls dort, aber ohne Crew im Bild: Die Feuerwand steht am linken Rand der Platte, die Crew ist nur als Rufe zu hören oder klein auf einem Schiff am Horizont (`schiff: 1`). Whitebeard und der liegende Ace sind dann nie zusammen ganz im Bild, nur im Wechsel (U Whitebeard · HT Ace am Boden). Bodenhöhe 575 beachten.

### 7.2 I05: Arena von Dressrosa (O11) – vorhanden. Strahlen-Hintergrund (O48) nur noch als Ausweich

Im Bauplan v2 spielt I05 (Satz 131) in der vorhandenen Arena von Dressrosa, nicht mehr vor dem Strahlen-Hintergrund. Ali entscheidet noch (offener Punkt 7; Empfehlung: Arena, sie ist vorhanden und der richtige Ort).

**Arena (so plant es der Bauplan v2).** Die Angaben stammen aus dem Katalog (O11):

- Datei `orte/dressrosa.js`, `teil: 'arena'`. `breite: 3400, hoehe: 3800, boden: 420`. **Der Boden liegt bei 420, nicht bei 400.** Im Film immer `ort.boden` nehmen.
- Der Teil zeigt den Kampfplatz des Kolosseums von innen: Sandboden, Wasserring (Graben) rund um den Platz, Podest mit Truhe, Publikumsränge hoch an drei Seiten.
- Anker: `podest` [540, 560] (Oberseite des Podests, die Truhe steht daneben auf [610, 560]), `ring` [540, 420], `publikum` [540, 1500], dazu `mitte` [540, 420], `links` [200, 420], `rechts` [900, 420]. `opt.ansicht: 'oben'` (Blick von oben) braucht I05 nicht. Eine Option `zeit` hat der Ort nicht.
- Bewegt: Das Publikum jubelt und wippt, der Wasserring wellt. Der Bauplan v2 nennt im Hintergrund von I05 außerdem Fahnen. Der Katalog nennt Fahnen für den Ort, aber nicht ausdrücklich für die Arena (am Code prüfen). Fehlen sie dort, braucht I05 ein anderes drittes bewegtes Ding.
- Die Szene setzt dazu: Sabo erwachsen am Podest, `erstelleFeuerfrucht` (aus der Truhe), die Flamme in seiner Faust. Kamera: HT Sabo · PI→Faust. Übergang hinein: `wirbel` (Orange).
- Im Vorbild benutzen die Szenen M01–M06 diesen Ort. Der Bauplan v2 nennt M04 als Vorlage. Ob M04 die Szene mit der Feuerfrucht ist: am Code prüfen (Bauplan v2, Abschnitt 7b, Punkt 9).

**Strahlen-Hintergrund (nur, wenn Ali gegen die Arena entscheidet):**

- Datei `orte/strahlen.js`, `breite: 2000, hoehe: 2600, boden: 300`, Ebenen 1 → 0,15 und 30 → 1,0.
- `opt.farbe`: `gruen`, `rot`, `blau`, `gelb`. **Orange gibt es nicht.** Für I05 dann `gelb` oder `rot` nehmen oder die Farbe `orange` ergänzen.
- Bewegt: zwei Strahlenkränze drehen gegenläufig, Glanz pulsiert, Sterne funkeln, Punkte steigen.

### 7.3 Grab (O55) – vorhanden, aber leer

- Datei `orte/treppe_grab.js`, `opt.teil: 'grab'`, `opt.regen`. `breite: 2000, hoehe: 2600, boden: 300`.
- Anker: `grab`, `vor_grab`, `baum`, `mitte`.
- Der Ort zeigt einen Grabstein unter einem großen Baum auf einem Hügel. Bewegt: Wolken, Baumkrone, Gras, fallende Blätter, nickende Blumen, Räucherrauch, Vögel, fernes Segelboot.
- **Wer am Grab steht (Bauplan v2):** nur Sabo erwachsen. Ruffy kommt in I06 nicht vor. Am Stein sind Aces Hut (D8) und der Dolch. Zwei Schalen stehen schon, die dritte stellt Sabo bei „liebt“ ab. Kamera: GK Sabo am Grab · PI→Hut und Dolch · PI→drei Schalen · HT Grab + Erinnerungsbild.
- **Fehlt für I06:** Hut und Dolch am Grab und die drei Schalen davor. Das setzt die Szene dazu: D8 (Aces Hut), `erstelleMesser` als Dolch (Farbe des Griffs an Aces Dolch am Gürtel angleichen), für die drei Schalen der Helfer `schale(T, p, r, fuell, w)` aus `hilf_brueder_plus.js`. **Nicht `erstelleSake` nehmen:** Dieses Ding bringt einen Baumstumpf mit (Katalog D6: „Stumpf mit Flasche und drei Schalen“). Eine Flagge hat der Ort nicht. Der Bauplan v2 plant I06 ohne Flagge (offener Punkt 8, Empfehlung: weglassen). Ohne Flagge bleiben als bewegte Dinge genug: Baumkrone, Gras, Blumen, Blätter, Rauch. Nur wenn Ali die Flagge doch will: eine kleine Fahne mit `fahne` aus `bau_ort.js` oder dem Helfer `flagge(T, m, gr, wind)` an einer Stange neben dem Stein, mit Whitebeards Zeichen (am Code prüfen).
- Die Bodenhöhe ist laut Eintrag 300, nicht 400. Die Übersichtstabelle des Katalogs nennt für die Datei „300 / 400“. Welcher Wert zum Teil `grab` gehört: am Code prüfen, im Film immer `ort.boden` nehmen.
- Das runde Erinnerungsbild (drei Kinder am Stumpf) braucht `corvo_berg.js` Teil `lichtung` oder nur die drei Figuren mit dem Stumpf (siehe N2, Hinweis zum runden Bild). Für den Stumpf ohne Ort gibt es zwei fertige Wege: das Ding `erstelleSake` (Stumpf mit Flasche und drei Schalen) oder bei `erstelleAceKind` der Zustand `zustand.stumpf` (Baumstumpf mit drei Schalen rechts neben der Figur).

### 7.4 Impel Down, Zelle (O19) – passt

- Datei `orte/gefaengnis.js`, `teil: 'zelle'`, `stock: 'blau'`. `breite: 3400, hoehe: 2600, boden: 400`.
- Zelle: Pritsche, Eimer, Ketten, Fenstergitter mit Lichtstrahl. Anker: `zelle_mitte`, `pritsche`, `gitter`, `mitte`.
- Offen: Fackeln nennt der Katalog nur bei Tor und Gang ausdrücklich. Ein Anker für das Gitterfenster fehlt in der Liste. Der Bauplan v2 braucht ihn nicht mehr: H01 beginnt dort mit dem Übergang `vordergrund mantel`, ein `zoomBild` auf das Gitterfenster gibt es nicht mehr. Ob `gitter` das Fenstergitter oder das Zellengitter meint, ist unklar. Garp soll „vor dem Gitter“ stehen. Platz für drei Figuren prüfen: Ace kniet, Jinbe ist bei Maßstab 0,45 rund 920 px hoch, Garp rund 680 px (am Code prüfen).

### 7.5 Weitere Orte – vorhanden, mit Lücken

| Ort | Datei | Geprüft |
|---|---|---|
| Klippe | `corvo_berg.js`, `teil: 'klippe'` | Abend ist dort Standard. Anker `rand` [540, 400], `sonne`, `horizont`. Bewegt: Brandung, Möwen, Rauch am Horizont. Marine-Schiffe mit Suchlichtern (A02) und Rogers Wolkenschatten (A02, C06) hat der Ort nicht. Das setzt die Szene dazu (S4 `fern`, Schatten aus `figuren_neu.md`, Abschnitt 10). Der Faden `klippe(b)` aus `hilf_faeden.js` zeigt laut Heft 03 „zwei Kinder an der Klippe“. A02 braucht ein Kind, B02 ein Kind und Garp. Der Bauplan v2 legt darum fest: eine eigene Funktion in der Hilfsdatei des Films (`szenen/hilf_<X>.js`), die Figuren als Schattenriss. `klippe(b)` nur für C05 (Ace und Ruffy), wenn sie passt (am Code prüfen). „Sonne sinkt“ (B02) nennt der Katalog bei der Klippe nicht, nur einen Anker `sonne`. Ein Vorbild für eine sinkende Sonne ist `opt.sonne = [t0, t1]` in `sunny_deck.js` (am Code prüfen). Auch ohne sie hat die Klippe drei bewegte Dinge. Im Bauplan v2 steht an der Klippe auch Ace mit Sabos Brief (C04, nur Satz 38). |
| Hütte, Wald, Schlucht, Schatzbaum, Lichtung | `corvo_berg.js`, `teil: 'huette'`, `'wald'`, `'schlucht'`, `'baumhaus'`, `'lichtung'` | Alle Teile gibt es (dazu `fluss` und `dornen`, die dieser Film nicht braucht). `hoehe` ist 2800. Die Breite hängt vom Teil ab: Der Wald ist 6400 px breit und für die Mitfahrt gebaut (B01, B04), die Breite der anderen Teile nennt der Katalog nicht (am Code prüfen). Hütte: Der Pfad steigt nach rechts, `mehr.bodenY(x)` liefert die Höhe (Garp trägt das Bündel hoch). C02 spielt im Bauplan v2 nicht mehr an der Hütte, sondern auf N3. Schlucht: Die Brücke liegt bei y 500. Lichtung: Stumpf mit `stumpf_oben` [540, 560]. Das Holzschild mit Markenzeichen über Dadans Tür (Stelle 2) hat der Ort nicht. Mit `zeichen(…, art: 'geschnitzt')` am Anker `huette_tuer` ergänzen. **Fehlt:** Laub, das die Farbe wechselt (B04, Satz 23). `opt.zeit` kennt nur `tag`, `nachmittag`, `abend`. Lösung im Bauplan v2: fallendes Laub als Effekt der Szene in drei Farben nacheinander (offener Punkt 11, Empfehlung: ja). Die andere Möglichkeit wäre ein Zeitraffer nach dem Muster `opt.wechsel` in `rusukaina.js`; dafür müsste `corvo_berg.js` geändert werden. **C01:** Der Ort hat den Stumpf schon. Flasche und Schalen mit den Helfern `flasche`, `schale`, `strahl` aus `hilf_brueder_plus.js` auf `stumpf_oben` setzen. `erstelleSake` brächte einen zweiten Stumpf mit. In der Hand geht es ohne neues Ding: `erstelleAceKind` hat laut Katalog `zustand.halt.L/R = 'flasche'` oder `'schale'` und `zustand.fuell` (Sake in der Schale). Ob Sabo und Ruffy als Kind das auch haben: am Code prüfen. |
| Schuppen | `muellberg_schuppen.js`, `teil: 'innen'`, `'schatten'`, `opt.bruch` | `breite: 3000, hoehe: 2800, boden: 400`. Passt für B05 bis Satz 26 („raus“). Zwei Dinge beachten: 1. Der Teil `schatten` hat die Schatten fest eingebaut: „eine ausholende Faust und der hängende Junge“. Der Bauplan v2 will „große Schatten an der Bretterwand“ und danach Ruffys Gesicht nah. „Ruffy klein von hinten“ steht dort nicht mehr. Er nimmt zuerst die fertige Schattenwand und schickt ein Probebild an Ali (offener Punkt 5). Die Empfehlung dort: eigene, ruhigere Schatten, also im Teil `innen` eigene Schatten auf die Rückwand legen (am Code prüfen). 2. **Eine Ansicht von außen gibt es nicht.** B05 spielt ab „fragst“ draußen. Dafür N3 mit `feuer: 0, zeit: 'abend'`. |
| Offenes Meer | `meer.js` | `breite: 2000, hoehe: 2600, boden: 330`. `zeit`: tag, abend, sturm, nacht. `stadt: true` (Hafenstadt Goa), `saeule: true` (Wassersäule), `boot: true` (Ruderboot, `mehr.bootY`, `bootRot`), `fontaene: t0` (Aufschlag-Fontäne), `sicht: 'oben'` (Aufsicht). Anker: `boot`, `horizont`, `moewen`, `gestirn`. **Vier Lücken:** 1. Der Ort ist nur 2000 breit. Bei Zoom 1 bleibt der Kamera je Seite 460 px Weg, bei Zoom 0,62 nur 130 px. Eine echte Mitfahrt (F04, G01) geht nicht. Lösung: Das Boot bleibt in der Bildmitte, die Wellen wandern ohnehin, dazu Heckwelle und Gischt am Boot (S2). 2. Es gibt kein Ufer. C06 will „W Ufer“ mit Ruffy und Dadan. Dafür gibt es einen fertigen Ort: `fuschia_hafen.js` mit `zeit: 'tag'`. Ruffy und Dadan stehen am Anker `strand` [−200, 400], die Brandung läuft bei `brandung` [−200, 360] auf. Der Hafen liegt an derselben Küste: Der Katalog nennt `corvo_berg.js` den „Berg Corvo hinter Fuschia“. Im Bild sind dann die Windmühlen von Fuschia (offener Punkt 10). 3. Es gibt keinen Standplatz an Land. In C04 steht Ace mit dem Brief in der Hand, in D02 stehen Ace und der Bote: D02 an Deck von S3, C04 auf einem zweiten Ort (`corvo_berg.js` Teil `klippe`, so steht es jetzt im Bauplan v2; dort spielt gleich danach C05). 4. Für F04 fehlen bei `abend` Sturmwolken und Blitze. Regen und Gischt gibt es nur bei `sturm`, einen Blitz nennt der Katalog bei `meer.js` gar nicht (G01, F04). Die Szene setzt Wolken (`wolke` aus `bau_ort.js`) und einen dünnen Blitz dazu. Vorbild: Blitz als dünner Strich, nie Vollbild, 0,35 s (Katalog, `wolkeninsel.js`) und `blitzZeit(t)` in `kreuzfahrt_kueche.js`. |
| Alabasta | `wueste.js` | Bodenhöhe 380. Karawane, Fahnen am Palast und wehender Sand sind da. Werte von `opt.teil`, Breite und Anker nennt der Katalog nicht (am Code prüfen). Bis dahin Ace und Ruffy um x 540 auf `ort.boden` stellen, die Crew dahinter. |
| Marineford | `marineford.js`, `teil: 'platz'`, `'geruest'`, `'bucht'`, `'ruinen'` | `breite: 3400, hoehe: 2700, boden: 400`. Alle vier Teile gibt es. Gerüst: `geruest_oben` liegt bei y ≈ 780. Die Glocke im Turm ist im Teil `ruinen` (Anker `glocke`). `opt.kalt = [t0, t1]` bringt Frostschleier und Eisschollen. Für die Mitfahrten in H04 und I01 ist der Platz breit genug (im Vorbild rennt Ruffy dort von x 150 bis 1850). **Fehlt:** Whitebeards Schiff und das fallende Kriegsschiff (S1, S4). Eine Fontäne (H03) hat der Ort nicht, sie ist ein Effekt der Szene. H03 zeigt außer der Bucht auch Ace auf dem Gerüst (PI→Ace), braucht also zwei Teile in einer Szene. H02 braucht das Gerüst und für die Menge unten den Platz. Die Piraten-Menge für H04 fehlt im Katalog (`figuren_neu.md`, Abschnitt 14). |

### 7.6 Alle 40 Szenen: Ort, Aufruf und was noch fehlt

„Setzt die Szene dazu“ heißt: Der Ort hat es nicht, es kommt als Ding, Figur oder Effekt in die Szene. **Fett** = Lücke, die vor dem Szenenbau geklärt sein muss.

Stand: an den Bauplan v2 angeglichen. Die Schiffe heißen hier wie in den Szenenzeilen des Bauplans „Schiff S1“ bis „Schiff S4“.

| Szene | Ort und Aufruf | Zeit | Setzt die Szene dazu / Lücke |
|---|---|---|---|
| A01 | N1 `stadt_am_berg.js`, `teil: 'gasse'` | Abend | Krug, Rohr, Staubwolke. Startbild als gemeinsame Funktion (Loop). Das Startbild ist das Bild bei t = 0. |
| A02 | `corvo_berg.js`, `teil: 'klippe'` | Abend | Rogers Wolkenschatten, Marine-Schiffe am Horizont (Schiff S4, `fern`) mit Suchlicht. Faden Klippe: eigene Funktion in der Hilfsdatei des Films (Ace allein, Schattenriss). |
| A03 | N2 `geburtsinsel.js`, `teil: 'zimmer'`, `striche: 20` | Morgen | Tuchbündel mit Faust, Blüte |
| B01 | `corvo_berg.js`, erst `'huette'`, dann `'wald'` | Tag | Tuchbündel, Holzschild mit Markenzeichen. Zwei Ansichten in einer Szene. |
| B02 | `corvo_berg.js`, `'klippe'` | Abend | nichts. Sinkende Sonne nur, wenn der Ort sie kann (siehe 7.5). Faden Klippe mit Kind und Garp: eigene Funktion in der Hilfsdatei des Films. |
| B03 | `corvo_berg.js`, `'baumhaus'` | Tag | `erstelleSchatzkiste`. Münzen hat der Ort (Anker `baumloch`). |
| B04 | `corvo_berg.js`, `'huette'`, `'wald'`, `'schlucht'` | Tag | Fallendes Laub in drei Farben nacheinander als Effekt der Szene (der Ort selbst kann die Farbe nicht wechseln). Drei Ansichten in einer Szene. |
| B05 | `muellberg_schuppen.js`, `'schatten'` und `'innen'` mit `bruch`; **draußen: N3** mit `feuer: 0, zeit: 'abend'` (Ausweich: `corvo_berg.js`, `'wald'`, `zeit: 'abend'`) | Abend | zwei Eisenrohre. **Schatten der Piraten: Die fertige Schattenwand zeigt eine ausholende Faust und den hängenden Jungen. Probebild an Ali** (siehe 7.5). |
| C01 | `corvo_berg.js`, `'lichtung'` | Tag | Flasche, drei Schalen, Gießstrahl (Helfer oder `zustand.halt` bei Ace als Kind) |
| C02 | N3 `muellberg_brand.js`, `feuer: 0, zeit: 'abend'` (nur wenn Ali Nein sagt: `corvo_berg.js`, `'huette'`) | Abend | Hand in Farbe und Rücken-Schatten des Vaters. Keine Piraten als Helfer im Bild. |
| C03 | N3 `muellberg_brand.js`, `feuer: 1, zeit: 'nacht'` | Nacht | Druckringe |
| C04 | `meer.js`, `stadt: true`, `saeule: true`; Satz 38: `corvo_berg.js`, `'klippe'` | Tag | `erstelleSaboBoot`, `erstelleAdelsschiff`, Brief D6 (schlicht). In Satz 38 steht Ace mit dem Brief an der Klippe, weil `meer.js` keinen Standplatz hat. Zwei Orte in einer Szene. |
| C05 | `corvo_berg.js`, `'klippe'` | Abend | nichts. Faden Klippe (Ace und Ruffy): `klippe(b)`, wenn sie passt, sonst die eigene Funktion. |
| C06 | `meer.js`; „W Ufer“: `fuschia_hafen.js`, `zeit: 'tag'`, Anker `strand` | Tag | kleines Boot: Helfer `boot(T, p, schicht, L)` in zwei Schichten oder `erstelleRuderboot`. Rogers Wolkenschatten. Ruffy und Dadan stehen klein am Ufer von `fuschia_hafen.js`, weil `meer.js` kein Ufer hat (siehe 7.5). Zwei Orte in einer Szene. |
| D01 | `meer.js` mit Schiff S3 (Ace steht an Deck) | Tag | Feuerfrucht, Angreifer mit Säbel, Feuersäule, Zeitung mit Aces Steckbrief (`erstelleZeitung` oder der Faden `zeitungsBild`), Spade-Crew |
| D02 | `meer.js`, an Deck von Schiff S3 (beide stehen an Deck) | Tag | Brief D6 (mit Siegel), Whitebeards Wolkenschatten |
| D03 | N6 `felsinsel.js`, `teil: 'platte'`, `zyklus`, `dampf` (sonst `felsen.js`, `breit: 1`) | Tag und Nacht | Feuerfaust, Wasserfaust. Dampf: auf N6 die Option `dampf`, sonst setzt ihn die Szene dazu. |
| D04 | N6 `felsinsel.js`, `teil: 'platte'`, `zeit: 'abend'` (sonst `felsen.js`, siehe 7.1) | Abend | Druckwelle, Feuerwand, Spade-Crew, fern Schiff S1 (wenn gewünscht) |
| E01 | N4 `'deck'`, `nacht: [t0, t1]`, `striche` | Tag, kurz Nacht | Messer, Netz D4, Trinkschale, Fontäne, Crew |
| E02 | N4 `'deck'`, `feuer: true` | Abend | Suppenschale D3, Decke, Crew |
| E03 | N4 `'deck'`, dann `'segel'` | Tag | Crew, Ace als Schattenriss von hinten vor dem Segel. Kein Hut als Ding: Ace trägt den Hut die ganze Szene. |
| E04 | N4 `'deck'`, `feuer: true` | Nacht | Krüge, Crew |
| F01 | N4 `'deck'` | Tag | Kuchen D2, Fässer (siehe Abschnitt 9), Crew |
| F02 | N4 `'deck'`, dann `'wand'` mit `nebel`, dann `meer.js` `zeit: 'nacht'` | Tag, dann Nacht | Dunkle Frucht D1, zwei Schatten, `erstelleRuderboot` |
| F03 | N4 `'deck'`, `halbmast: true` | Morgen | Rucksack D7, Crew |
| F04 | N4 `'bordwand'`, dann `meer.js`, `zeit: 'abend'` | Abend | Feuer-Boot (Schiff S2), Sturmwolken, ferner dünner Blitz. Keine echte Mitfahrt auf `meer.js`. |
| G01 | `meer.js`, `zeit: 'sturm'` | Sturm | Feuer-Boot (Schiff S2), dünner Blitz (nie Vollbild). Keine echte Mitfahrt auf `meer.js`. |
| G02 | `wueste.js` | – (der Ort hat keine Option `zeit`) | Vivre Card, Faden `handAufsicht` (heil), Crew |
| G03 | N5 `banaro.js`, `teil: 'ruine'` | Nacht | Feuerkugel, Finsternis, Hut D8 (fällt ins Bild und bleibt liegen), Vignette |
| H01 | `gefaengnis.js`, `teil: 'zelle'`, `stock: 'blau'` | dunkel | Ketten (Option `ketten` bei Ace, Helfer `kette`, `schelle`). Platz für drei Figuren prüfen. |
| H02 | `marineford.js`, `'geruest'` (Menge unten: `'platz'`) | – (der Ort hat keine Option `zeit`) | Schatten des Marine-Chefs, Sprech-Schnecke, Menge, rundes Erinnerungsbild (N2 `'aussen'`) |
| H03 | `marineford.js`, `'bucht'`, für Ace `'geruest'` | – (der Ort hat keine Option `zeit`) | Schiff S1 mit `auftauchen`, Schiff S4 fällt, Fontäne |
| H04 | `marineford.js`, `'platz'` und `'geruest'` | – (der Ort hat keine Option `zeit`) | `mengeMarine`, **Piraten-Menge fehlt** |
| I01 | `marineford.js`, `'geruest'`, `'platz'`, `'bucht'` | – (der Ort hat keine Option `zeit`) | `erstelleHandschellen` (mit Schlüssel), Feuerfaust, Gummi-Arm, Schiff S1 in der Bucht |
| I02 | `marineford.js`, `'ruinen'` | – (der Ort hat keine Option `zeit`) | Glut an Akainus Faust |
| I03 | `marineford.js`, `'ruinen'` | – (der Ort hat keine Option `zeit`) | Faden `handAufsicht` (glimmt, Asche), oranges Gegenlicht |
| I04 | `marineford.js`, `'ruinen'` | – (der Ort hat keine Option `zeit`) | Kein Hut: Er liegt seit G03 auf Banaro. Die Glocke hat der Ort. |
| I05 | `dressrosa.js`, `teil: 'arena'`, Anker `podest` (nur wenn Ali Nein sagt: `strahlen.js`, siehe 7.2) | – (der Ort hat keine Option `zeit`) | Feuerfrucht aus der Truhe, Flamme in Sabos Faust. Bodenhöhe 420. |
| I06 | `treppe_grab.js`, `teil: 'grab'` | Tag | Nur Sabo am Grab. Hut D8, Dolch, drei Schalen (zwei stehen schon, die dritte stellt Sabo ab), rundes Erinnerungsbild. Keine Flagge. Bodenhöhe 300. |
| I07 | N1 wie A01 | Abend | wie A01, letztes Bild = erstes Bild (die Stellung von A01 bei t = 0) |

---

## 8. Schiffe

**Gemeinsam für alle vier.** Eigene Datei `flach2d/schiffe_ace_plus.js`, damit `schiffe_plus.js` unberührt bleibt. Gleiche Form wie dort:

- `erstelle…(stil, { x, y, massstab })` → `{ wurzel, zustand, aktualisiere(), punkte() }`
- Fahrtrichtung nach rechts. Wasserlinie bei `punkte().wasser`.
- **Namen:** In den Szenenzeilen des Bauplans v2 heißen die vier „Schiff S1“ bis „Schiff S4“. Ein „S“ mit Zahl allein ist dort ein Satz.
- `zustand` wie bei den vorhandenen Schiffen: `ansicht` (`'seite'` / `'bug'`), `wiegen`, `wind`, `segel` 0..1, `flagge`, `wasser` 1 / 0, `wasserFarbe`.
- Im Film: `const w = stelle(b, erstelle…, { x, y, massstab, ebene, zustand: { … } })`, je Bild `w.zustand.… = …` und `w.aktualisiere()`.
- Farben mit der Schnellformel aus Heft 01 (Schatten = Grundton × 0,5 und 8 % zu `0x2c2650`).
- Linien für den Film-Maßstab auslegen, in dem das Schiff meist zu sehen ist. Faustregel aus Heft 01 (Abschnitt 5.5 und 16): Kontur gebaut = 6 ÷ Film-Maßstab. Bei 0,30 also 20 px (S1, S4), bei 0,5 rund 12 px (S2), bei 0,78 rund 8 px (S3). Wird ein Schiff viel größer gezeigt als geplant, werden die Linien zu dick. Wird es viel kleiner gezeigt, werden sie dünn; in der Ferne stört das wenig.
- **Größe von Figur und Schiff:** Die Schiffe des Vorbilds sind klein gebaut (Rumpf 2600–3400 px, bei 0,30 also rund 800–1000 px im Bild). Eine Figur ist bei Maßstab 0,45 rund 700 px hoch. Steht sie an Bord, wirkt das Schiff wie ein Boot. Wie das Vorbild das löst (Ruffy auf dem Löwenkopf der Sunny, Punkt `kopf`): am Code prüfen.
- **Figur an Bord:** Die Figur muss zwischen Rückseite und Bordwand stehen. Vorbild ist `boot(T, p, schicht, L)` in `hilf_brueder_plus.js` mit zwei Schichten. Ob `stelle()` ein Schiff auf zwei Ebenen legen kann: am Code prüfen.

### S1 – Whitebeards Schiff von außen

| | |
|---|---|
| Aufruf | `erstelleWhitebeardSchiff(stil, { x, y, massstab, variante })` |
| Merkmale | Riesiges weißes Schiff. Der Bug ist ein runder Walkopf mit breiter Maullinie. Drei Masten mit cremefarbenen Segeln, auf dem Hauptsegel Whitebeards Zeichen. Schwarze Flagge. Hohe Bordwand, viele Luken. Das Zeichen kommt aus dem gemeinsamen Helfer `zeichenWhitebeard` (`figuren_neu.md`, Abschnitt 3.2), damit es überall gleich aussieht. |
| Größe | Rumpf 3400 px gebaut. Film-Maßstab 0,30 (dafür sind die Linien ausgelegt), dann ist es 1020 px lang. **Achtung H03:** Whitebeard ist bei Szenen-Maßstab 0,45 selbst 1020 px hoch, also so hoch wie das Schiff lang. Vorschlag für „W Auftauchen“ und „HT Whitebeard“: Schiff bei 0,45 (1530 px lang, Kontur 9 px), Whitebeard bei Szenen-Maßstab 0,30 (rund 680 px) auf `stand`; die Halbtotale ist dann ein Punch-in. Am Probebild entscheiden (offener Punkt 12). |
| `variante` | `'haupt'` (Standard) · `'fern'` = einfacher Schattenriss für die zwei bis drei Begleitschiffe („mit seiner ganzen Flotte“, Satz 110) |
| `zustand` zusätzlich | `auftauchen` 0..1 (0 = unter Wasser, nur dunkler Schatten und Blasen · 0,5 = der Bug bricht steil durch · 1 = liegt gerade) · `nass` 0..1 (Wasser läuft in Bahnen ab) · `halbmast` 0 / 1 |
| `punkte()` | `stand` (oben auf dem Walkopf), `deck`, `reling` (Platz für eine kleine Figur an der Reling), `heck`, `mast`, `flagge`, `zeichen` (Mitte des Hauptsegels), `wasser` |
| Farben | Rumpf `0xf2f0e8`, Schatten `0xb4bccb` · Unterwasserschiff `0x4a5a78` · Deck `0xb98850` · Segel `0xf0e6cc` · Flagge `0x1d1d22` · Zeichen `0xf4f1e8` · Maullinie und Auge `0x2c2b33` |
| Bewegt | Rumpf wiegt · Segel blähen sich · Flagge flattert · Gischt am Bug · Wasser läuft ab (`nass`) |
| Abgeleitet von | `erstelleSunny` und `erstelleRedForce` in `schiffe_plus.js` (Aufbau, Zustände, Punkte). Die Farben müssen zum Deck N4 passen. |
| Szenen | H03 (Satz 110, `ansicht: 'bug'`, taucht in der Bucht von Marineford auf) · I01 (Satz 119, in der Bucht) · F04 nur in der letzten Totale („W Boot + Sturm“, Satz 88), klein hinter dem Feuer-Boot, wenn gewünscht · fern in D04, wenn gewünscht. **Nicht** für die nahen Bilder in F04 (Sprung, Whitebeard an der Reling) und nicht für Platsch und Netz in E01: Dafür gibt es den Ort N4 (Teil `bordwand` und Teil `deck`). |

### S2 – Aces Feuer-Boot

| | |
|---|---|
| Aufruf | `erstelleFeuerboot(stil, { x, y, massstab, schicht })` |
| Merkmale | Kleines flaches Boot für eine Person. Gelber Rumpf, spitzer Bug, kleiner Mast mit Segel. Hinten ein runder Antrieb, aus dem Aces Flamme schlägt. Form an der Vorlage prüfen. |
| Größe | Rumpf 2000 px gebaut. Film-Maßstab 0,5 wie Ruderboot und Sabos Boot. Dann ist es 1000 px lang, Ace steht 706 px hoch darauf. |
| `schicht` | `'hinten'` / `'vorn'` / `'alles'`. Ace steht dazwischen. |
| `zustand` zusätzlich | `flamme` 0..1 (Antrieb) · `flammeT` (Zeit) · `gischt` 0..1 (Heckwelle) · `neigung` (Winkel, für hohe Wellen in G01) |
| `punkte()` | `stand` (Standplatte hinter dem Mast), `motor` (Austritt der Flamme), `bug`, `wasser` |
| Farben | Rumpf `0xe8b83a` · Kiel `0x8a3a26` · Mast `0x9a6a3c` · Segel `0xf0e6cc` · Antrieb Metall `0x727985` · Flamme `0xe8742a` und `0xffc040` (wie die Feuerfrucht) |
| Bewegt | Flamme faucht und flackert · Heckwelle und Gischt · Rumpf wiegt · Segel zittert |
| Abgeleitet von | `erstelleSaboBoot` und `erstelleRuderboot` (kleines Boot mit Mast), `flamme()` aus `hilf_brueder_plus.js`. Der Bauplan v2 nennt als Bausteine die Helfer `boot` und `flamme` aus `hilf_brueder_plus.js` (am Code prüfen). |
| Szenen | F04 (Sätze 86–88: GK Sprung · MF Boot · W Boot und Sturm) · G01 (Satz 89: MF im Sturm, `meer.js` mit `zeit: 'sturm'`) |
| Offen | `meer.js` liefert `mehr.bootY` und `bootRot` für das Ruderboot (`boot: true`). Ob das auch für ein eigenes Boot nutzbar ist: am Code prüfen. |

### S3 – Spade-Schiff mit Pik-Flagge

| | |
|---|---|
| Aufruf | `erstelleSpadeSchiff(stil, { x, y, massstab, schicht })` |
| Merkmale | Kleines Piratenschiff mit einem Hauptmast. Cremefarbenes Segel mit schwarzem Pik. Schwarze Flagge: Totenkopf vor einem Pik. Genaue Flagge an der Vorlage prüfen. |
| Größe | Rumpf 2400 px gebaut. In D01 und D02 Maßstab 0,75–0,8 (rund 1870 px lang), damit Ace und zwei bis drei Leute an Deck stehen können (Deck rund 1300 px nutzbar). Die Linien für diesen Maßstab auslegen: Kontur rund 8 px gebaut. `meer.js` ist 2000 breit, das Schiff füllt den Ort also fast ganz: Kamera nicht schwenken. In der Ferne (0,30) werden die Linien dünn; das ist für ein kleines Schiff am Horizont in Ordnung. |
| `zustand` zusätzlich | keine. Die Feuersäule in Satz 47 ist ein Effekt der Szene. |
| `punkte()` | `stand` (Vordeck am Bug, Aces Platz), `deck`, `heck`, `mast`, `flagge`, `wasser` |
| Farben | Rumpf Holz `0xb98850` · Band `0x2c2b33` · Segel `0xf0e6cc` · Pik `0x1d1d22` · Zier `0xe8742a` |
| Bewegt | Rumpf wiegt · Segel bläht sich · Flagge flattert · Gischt am Bug |
| Abgeleitet von | `erstelleFlyingLamb` (kleine Karavelle) und `erstelleSaboBoot` (schwarze Flagge) in `schiffe_plus.js`. Die Flagge allein gibt es als Helfer `flagge(T, m, gr, wind)` in `hilf_brueder_plus.js`. |
| Szenen | D01 (Sätze 45–48) und D02 (Sätze 49–52, Ace und der Marine-Bote stehen an Deck), dazu `meer.js` mit `zeit: 'tag'` |
| Sparfassung | Wenn die Zeit knapp ist: Aufbau von Sabos Boot größer und mit Pik-Flagge. Dann stehen aber höchstens zwei Figuren an Deck. |

### S4 – Marine-Kriegsschiff (im Auftrag nicht genannt, der Film braucht es)

| | |
|---|---|
| Aufruf | `erstelleKriegsschiff(stil, { x, y, massstab, variante })` |
| Merkmale | Graublaues Marine-Schiff mit weißen Segeln, darauf in Blau die Schrift „MARINE“. Kanonen am Bug. |
| Größe | Rumpf 3000 px gebaut. Film-Maßstab 0,30. |
| `variante` | `'haupt'` · `'fern'` = Schattenriss mit Suchlicht (A02, Satz 9) |
| `zustand` zusätzlich | `neig` (Winkel im Fall) · `bruch` 0..1 (zerbricht beim Aufschlag) · `segelFetzen` 0..1 |
| `punkte()` | `stand` (Bug, Ruffys Platz), `deck`, `mast`, `wasser` |
| Farben | Rumpf `0x8c98aa` · Band `0xf4f1ea` · Segel `0xf4f1ea` · Schrift `0x3a6fcf` |
| Abgeleitet von | Vielleicht gibt es die Form schon als Bauteil in `marineford.js` (Teil `bucht`) oder `o3_helfer.js`. Dort zuerst nachsehen (am Code prüfen). Sonst wie `erstelleAdelsschiff`. |
| Szenen | H03 (Satz 111, „O Schiff fällt“, Ruffy vorn) · fern in A02 |

---

## 9. Dinge

**Gemeinsam.** Eigene Datei `flach2d/dinge_ace_plus.js`, damit `dinge_plus.js` unberührt bleibt. Gleiche Form wie dort:

- `erstelle…(stil, { x, y, massstab })` → `{ wurzel, zustand, aktualisiere(), punkte() }`
- Ursprung (0, 0) = Mitte des Dings, y nach oben, 850 px = 1 m.
- `punkte().griff` = `{ p, a }`: Stelle, an der die Handfläche zupackt.
- Frei im Bild: `stelle(b, erstelle…, { x, y, massstab, ebene })`. In der Hand: `const d = ding(b, erstelle…, { massstab, ebene, punkt })`, je Bild `halten(fig, 'R', d)`.
- Nichts schwebt. Jedes Ding sitzt in einer Hand oder liegt auf etwas.

| Nr. | Ding | Aufruf | Merkmale und Maße (bei Maßstab 1) | `zustand` | `punkte()` | Farben | Abgeleitet von | Szene |
|---|---|---|---|---|---|---|---|---|
| D1 | **Dunkle Frucht** | `erstelleDunkleFrucht` | Dunkelviolette Frucht aus vielen tropfenförmigen Knollen, jede mit Spirale, oben ein Stiel. Durchmesser 190. Form an der Vorlage prüfen. | `roll` (Winkel; Weg = Winkel × 95 × Maßstab) · `schein` 0..1 (dunkler violetter Hof, kein Leuchten) | `griff`, `stiel` | Grund `0x4a2a6a` · Schatten `0x24143a` · Rücklicht `0x6a4a8e` · Linien `0x9a82c0` · Glanz `0xb09ad8` · Stiel `0x5a7a3a` | `erstelleTeufelsfrucht` (lila mit Spiralen) und `erstelleFeuerfrucht`. Ob dort eine `variante` reicht: am Code prüfen. | F02: Thatch hält sie hoch, PI, dann rollt sie über die Planken |
| D2 | **Kuchen** | `erstelleKuchen` | Ein Stück Kirschkuchen in der Hand, 200 breit. Variante `'teller'`: Teller mit dem Rest des Kuchens, 420 breit, für die andere Hand. | `biss` 0..3 (es fehlt immer mehr) · `kruemel` 0..1 | `griff` (unter dem Stück) | Teig `0xd9a55a` · Rand `0xa8742c` · Füllung `0x9a1c2c` · Teller `0xf1ece0` | neu, einfache Form | F01: Teach isst hinter Ace |
| D3 | **Suppenschale** | `erstelleSuppenschale` | Holzschale, 230 breit, 110 hoch, mit Suppe. Zwei bis drei Dampffäden. Löffel als Option. | `fuell` 0..1 · `dampf` 0..1 · `dampfT` (Zeit) | `griff` (unten, Schale ruht auf der Handfläche) · `rand` (zweite Hand bei der Übergabe) | Holz `0x9a6a3c` · innen `0x6a4326` · Suppe `0xd9a04a` · Dampf `0xf4f0e6` | Helfer `schale(T, p, r, fuell, w)` in `hilf_brueder_plus.js` (rote Sake-Schale, kleiner) | E02: Marco reicht sie Ace. Bei der Übergabe halten kurz beide. |
| D4 | **Netz** | `erstelleNetz` | Grobes Fischernetz als Sack an einem Tau. 800 breit, 900 hoch. Zwei Schichten: `'hinten'` und `'vorn'`, die Figur sitzt dazwischen. | `last` 0..1 (Sack hängt durch) · `schwing` (Winkel) · `tropfen` 0..1 · `tauL` (Länge des Taus) | `haken` (oben am Tau) · `sitz` (Hüfte der Figur im Netz) · `rand` | Tau `0xb99a5c` · Schatten `0x7a6236` · Knoten `0x5a4526` · Tropfen `0xbfe4fb` | neu. Maschen als Rauten aus Tuschestrichen. | E01: Marco zieht Ace heraus. Film-Maßstab 0,5. |
| D5 | **Strichliste** | `strichliste(m, x, y, n, opt)` in `orte/ace_teile.js` | Zeichen-Helfer für Orte, kein eigenes Ding. `n` Striche in Bündeln zu fünf: vier senkrecht, einer quer. Strich 60 hoch, Bündel 90 breit, Zeile 85 hoch. Bündel je Zeile über `opt.jeZeile`, Standard zehn (N2: vier, N4: fünf). Jeder Strich leicht schief, mit Seed. | `n` (Anzahl). Im Ort als Option `striche`. | – | Kreide `0xf1ece0` (Deck) · Rille `0x4a3220` mit heller Kante `0xc9a57c` (Hütte) | `kerker.js` hat eine Strichliste fest in der Wand. Dort nachsehen (am Code prüfen). | A03: 20 Striche · E01: über 100 |
| D6 | **Brief** | `erstelleBrief(stil, { variante })` | `'siegel'`: gefalteter Brief mit rundem rotem Siegel, 260 × 180. `'schlicht'`: Sabos Brief ohne Siegel, leicht zerknittert. | `brand` 0..1 (glimmt am Rand, verbrennt zu Asche; wie die Vivre Card) · `offen` 0..1 | `griff` (untere Kante) · `siegel` | Papier `0xf4f0e0` (wie Vivre Card) · Schrift `0x6c7a96` · Siegel `0xb4262a` · Zeichen im Siegel wie auf der Flagge der Weltregierung (Farbe am Code ablesen) | `erstelleVivreCard` (`zustand.brand`), Helfer `zettel(T, p, w, rot)`. `erstelleAce` hat laut Katalog schon `zustand.halt.L/R = 'zettel'`; ob dieser Zettel auch verbrennen kann: am Code prüfen. Ace als Kind hat das nicht. | D02: der Bote hält ihn hin, er verbrennt in Aces Hand · C04: Brief in Aces Hand (`'schlicht'`) |
| D7 | **Rucksack** | `erstelleRucksack` | Seesack mit Klappe und einem Schulterriemen. 420 breit, 560 hoch. Farbe an der Vorlage prüfen. | `offen` 0..1 (Klappe) · `fuell` 0..1 (wird voller) | `griff` (Riemen oben) · `oeffnung` (hier packt die Hand hinein) · `schulter` | Vorschlag Oliv `0x5c6e3c` · Streifen `0xb9c48a` · Riemen `0x6a4326` · Schnalle `0xe3b23a` | Einen Rucksack gibt es nur als Teil von Figuren (Lysop, Fassung `'kampf'`: Rucksack mit Bettrolle, Farbe `8a6a3c`). | F03: Ace packt auf der Kiste |
| D8 | **Aces Hut** | `erstelleAceHut` | Oranger Cowboyhut mit zwei Smileys (einer grinst, einer ist traurig), rote Perlenkette am Band, Kinnriemen mit kleinem Rinderschädel (so steht es im Kopf von `figur_ace_plus.js`). Muss genau so aussehen wie der Hut an der Figur. | `staub` 0..1 · `kipp` (Winkel, liegt schief am Boden) | `griff` (Krempe) · `kopf` (Sitz auf dem Kopf; im Bauplan v2 nicht mehr gebraucht, weil niemand Ace den Hut aufsetzt) | aus `figur_ace_plus.js`: Hut `0xf0892b` · Schatten `0xb85f14` · Unterseite `0x7a410d` · Linien `0xa85a14` · Glanz `0xfcc47a` · Band `0x7a1a16` · Perle `0xc9222b` | Hut-Zeichnung in `figur_ace_plus.js`. Ob sie dort eine eigene Funktion ist: am Code prüfen. | G03: fällt ins Bild und liegt am Boden (Satz 101) · I06: am Grab, beim Dolch. Nicht mehr in E03 (Ace trägt den Hut ab D01, keine Übergabe) und nicht mehr in I04 (der Hut bleibt seit G03 auf Banaro). |
| D9 | **Rote Blüte** (nur wenn nötig) | `erstelleBluete` | Rote Blüte mit fünf großen Blättern und gelbem Stempel. Durchmesser 150. Die Blüte in Rouges Haar gehört zur Figur und fällt über `zustand.bluete` (`figuren_neu.md`, 8.8). Dieses Ding braucht es nur, wenn die Blüte am Boden liegen bleibt oder groß allein im Bild ist (PI→Blüte). | `dreh` (Winkel) · `welk` 0..1 | `griff` (Stielansatz) | Blüte `0xd8262e` · Schatten `0x7d1922` · Rücklicht `0xb11f26` · Linie `0x460f16` · Glanz `0xec9296` · Stempel `0xf3c93c` · Blatt `0x4f8a4a` (gleich wie Figur und Ort N2) | `blume` in `bau_ort.js` | A03: liegt am Boden (Faden „Rote Blüte“) |

**Schon da und für diese Szenen zu nehmen:** `erstelleBierkrug` (Krug in A01, Krüge in E04) · `erstelleMesser` (Messer in E01, Dolch am Grab in I06) · `erstelleFeuerfrucht` (D01, I05) · `erstelleVivreCard` (G02, I03) · `erstelleZeitung` (D01) · die Helfer `schale`, `flasche`, `strahl` (C01, I06) · `erstelleSake` nur dort, wo der Stumpf mit ins Bild soll (rundes Erinnerungsbild in I06), denn das Ding bringt seinen eigenen Stumpf mit · `erstelleHandschellen` (H01, I01) · `erstelleEisenrohr` (A01, B05) · `erstelleSchatzkiste` (B03) · `erstelleWeltflagge` · `erstelleRuderboot` (F02) · `erstelleSaboBoot` und `erstelleAdelsschiff` (C04).

**Beim Durchgehen des Bauplans außerdem nicht im Katalog gefunden** (kleine Teile; dieselbe Liste steht in `figuren_neu.md`, Abschnitt 15). Am einfachsten baut P6 sie mit:

| Was | Szene | Hinweis |
|---|---|---|
| Tuchbündel mit kleiner Faust | A03, B01 | Im Katalog steht nur die Pose `kind_halten` bei den Bergräubern. Das Baby ist nie als Figur zu sehen. |
| Sprech-Schnecke | H02 | Laut `figuren_neu.md` (11.1) ein Ding in Farbe, das nah gezeigt wird. |
| Große Trinkschale | E01, E02 | Whitebeard hält sie. Steht sonst auf dem Fass am Anker `tisch`. |
| Decke um Aces Schultern | E02 | Als Zustand der Figur oder als Tuch-Ding. |
| Teller zum Kuchen | F01 | Teach hält ihn in der anderen Hand. In D2 als Variante mitbauen. |
| Säbel des Gegners | D01 | Säbel gibt es nur fest an Figuren (Pose `drohen` der Bergräuber). Der Bauplan v2 nimmt genau das: Der Angreifer ist `erstelleBandit` mit der Pose `drohen`. Ein eigenes Ding braucht es nicht. |
| Steckbrief mit Ace | D01 | Neu im Bauplan v2. Nur nötig, wenn `erstelleZeitung` und der Faden `zeitungsBild` Aces Steckbrief nicht zeigen können (am Code prüfen). |
| Fass zum Tragen | F01 | Kein neues Ding: `erstelleFass` in `schiffe_plus.js` (Katalog S9, Holzfass mit Eisenringen, echte Größe bei Maßstab 1,0). Es ist als schwimmendes Fass gebaut. Ob es sich tragen lässt und ob das Wasserband abschaltbar ist (`zustand.wasser`): am Code prüfen. Sonst zeichnet der Ort die Fassträger als Hintergrund-Leute mit `fass` aus `bau_ort.js`, wie die Crew in `redforce_deck.js`. |
| Kleines Boot für Ace | C06 | Kein neues Ding: `erstelleRuderboot` (Katalog S7) oder der Helfer `boot(T, p, schicht, L)` in zwei Schichten. Ein Segel haben beide nicht. Der Bauplan v2 nennt im Hintergrund von C06 kein Segel mehr (Wellen, Möwen, Wolken), es fehlt also nichts. `erstelleSaboBoot` hätte Mast und Segel, aber die schwarze Flagge (am Code prüfen, ob sie abschaltbar ist). |

---

## 10. Was parallel gebaut werden kann

Jeder Chat ändert nur seine eigenen Dateien. Kein Paket wartet auf ein anderes.

| Paket | Inhalt | Dateien | Aufwand |
|---|---|---|---|
| P1 | N1 Stadt am Berg | `orte/stadt_am_berg.js`, `szenen/_ort_stadt_am_berg.js` | mittel |
| P2 | N2 Insel der Geburt | `orte/geburtsinsel.js`, Probe-Szene | mittel |
| P3 | N3 Müllberg außen (mit und ohne Feuer) und N5 Banaro (beide Feuer, Rauch, Trümmer) | `orte/muellberg_brand.js`, `orte/banaro.js`, Probe-Szenen | mittel + mittel |
| P4 | N4 Whitebeard-Deck | `orte/whitebeard_deck.js`, Probe-Szene | groß. Stärkstes Modell. |
| P5 | S1–S4 Schiffe | `flach2d/schiffe_ace_plus.js`, Blatt mit allen vier | groß |
| P6 | D1–D9 Dinge, die Kleinteile aus Abschnitt 9 und der Helfer Strichliste | `flach2d/dinge_ace_plus.js`, `orte/ace_teile.js`, Blatt mit allen Dingen | mittel |
| P7 | N6 Felsinsel, nur wenn Ali zustimmt und keiner der drei Strände passt (offener Punkt 2). Kann auch der Chat von P1 übernehmen. | `orte/felsinsel.js`, Probe-Szene | klein bis mittel |

**Damit niemand warten muss:**

- **Strichliste (D5):** P6 baut den Helfer zuerst, das ist eine halbe Stunde Arbeit. Ist er noch nicht da, zeichnen P2 und P4 die Striche nach den Maßen aus D5 selbst und tauschen später.
- **Walkopf und Schiffsfarben:** P4 (Deck) und P5 (Schiff von außen) nehmen dieselben Hex-Werte aus dieser Datei. Es gibt keine Abhängigkeit im Code.
- **Whitebeards Zeichen:** Der Whitebeard-Chat (Chat A in `figuren_neu.md`) liefert den Helfer `zeichenWhitebeard` zuerst. Bis dahin zeichnen P4 und P5 das Zeichen nach den Maßen aus `figuren_neu.md` 3.2 selbst und tauschen später.
- **Whitebeards Sitz:** P4 baut mit `sitzH: 250`. Ändert sich Whitebeards Film-Maßstab am Probebild, ändert sich nur diese Zahl.
- **Schattenwand F02:** P4 baut nur die Wand mit Laterne. Die Schatten kommen von Chat D (`schatten_plus.js`).
- **Himmelstöne:** Chat D (Rogers Wolkenschatten, Rouge im Gegenlicht) braucht die Himmelsfarben der Orte. Sie stehen in den Farbtabellen dieser Datei.
- **Blütenfarben:** P2 (Ort), P6 (Ding D9) und die Figur Rouge nehmen dieselben Hex-Werte.
- **Aces Hut (D8):** P6 liest nur die Farben aus dem Katalog. Die Figurdatei wird nicht geändert.
- **Szenen-Chats:** Fehlt ein Ort noch, gilt Heft 03, Abschnitt 2.3: den ähnlichsten Ort nehmen und mit `// TODO ORT` markieren.

| Fehlt noch | Ersatz bis dahin |
|---|---|
| Stadt am Berg | `fuschia_hafen.js`, `zeit: 'abend'`, Anker `platz` |
| Insel der Geburt | `mutter_zimmer.js` |
| Müllberg brennend (C03) | `himmel_feuer.js` oder `marineford.js` Teil `ruinen` |
| Müllberg ohne Feuer (B05 draußen, C02) | `corvo_berg.js` Teil `wald`, `zeit: 'abend'`. Für C02 geht auch der Teil `huette` |
| Whitebeard-Deck | `redforce_deck.js` (tag, morgen, abend), `sunny_deck.js` (nacht) |
| Bordwand (F04) | `redforce_deck.js` Teil `aussen` |
| Banaro | `marineford.js` Teil `ruinen` |
| Felsinsel | `felsen.js` mit `breit: 1` (Bodenhöhe 575 beachten) |
| Whitebeards Schiff | `erstelleRedForce` |
| Feuer-Boot | `erstelleSaboBoot` |
| Spade-Schiff | `erstelleFlyingLamb` |
| Marine-Kriegsschiff | `erstelleAdelsschiff` |

**Reihenfolge beim Zeigen:** je Ort zuerst ein Einzelbild je Ansicht und Tageszeit an Ali. Erst nach „passt“ in die Szenen. Alte Fassungen nie überschreiben (`_v2`, `_v3`).

---

## 11. Fehler im Bauplan

Hier steht, wo der Bauplan v1 auf etwas verwies, das es laut Katalog so nicht gibt oder das anders ist, als der Bauplan annahm. Die Spalten „Stelle im Bauplan“, „Was der Katalog sagt“ und „Lösung in dieser Datei“ beschreiben den Stand der Prüfung gegen den Bauplan v1. Sie sind unverändert.

**Stand jetzt:** Der Bauplan v2 hat alle 28 Punkte nachgezogen. Das ist Punkt für Punkt am Bauplan v2 geprüft und steht in der neuen Spalte „Stand im Bauplan v2“. Dort steht auch, was trotzdem offen bleibt: eine Frage an Ali (Bauplan v2, Abschnitt 7a) oder eine Prüfung am Code (Abschnitt 7b). Zwei Punkte hat der Bauplan v2 anders gelöst als hier vorgeschlagen: Punkt 18 (I05 in der Arena statt vor dem Strahlen-Hintergrund) und Punkt 26 (Aces Hut als Ding nur noch in G03 und I06; der Säbel sitzt an der Figur).

### 11.1 Orte (Bauplan Abschnitt 1, Abschnitt 4 und die Szenenzeilen)

| Nr. | Stelle im Bauplan | Was der Katalog sagt | Lösung in dieser Datei | Stand im Bauplan v2 |
|---|---|---|---|---|
| 1 | Abschnitt 1: „Felsen im Meer, O14, da“ für D03 und D04 | `orte/felsen.js` hat den Boden bei 575, nicht bei 400. Die Platte ist für zwei Figuren gebaut (mit `breit: 1` x −77 bis 1162). Der Felsen ist ein steiler Turm „ohne Weg nach unten“. Alle Ebenen haben Parallaxe 1,0. D04 mit Whitebeard, liegendem Ace, Feuerwand und fliehender Crew passt dort nicht. | N6 (Abschnitt 6a) oder die Ausweichlösung in 7.1 | Im Bauplan v2 nachgezogen. D03 und D04 stehen auf N6 (`teil: 'platte'`). `felsen.js` ist nur noch Ausweich (`breit: 1`, ohne Crew im Bild). **Offen:** Frage 3 an Ali. Vorher die Strände O50, O16 und O52 am Code prüfen. |
| 2 | D03: „Himmel wechselt Tag und Nacht“ | `felsen.js` kennt nur ein festes `zeit` (tag, abend, nacht). Einen Wechsel in einem Ort hat nur `kuchen_insel.js` (`zyklus`). | N6 mit `zyklus` | Im Bauplan v2 nachgezogen. D03: N6 mit `zyklus` und `dampf`. **Offen am Code:** Tag und Nacht in einer Szene (7b, Punkt 1). |
| 3 | Abschnitt 1: „Schuppen am Müllberg, `muellberg_schuppen.js` (mit `bruch`)“ für B05 | Der Ort hat nur die Teile `innen` und `schatten`. Eine Ansicht von außen gibt es nicht. B05 spielt ab „fragst“ draußen. | N3 mit `feuer: 0, zeit: 'abend'`, sonst `corvo_berg.js` Teil `wald` | Im Bauplan v2 nachgezogen. B05 ab „fragst“: N3 mit `feuer: 0, zeit: 'abend'`. Der Schuppen gilt nur bis „raus“. **Offen am Code:** N3 am Abend ohne Feuer (7b, Punkt 10). |
| 4 | B05, Satz 24: „große Schatten an der Bretterwand, Ruffy klein von hinten“ | Der Teil `schatten` zeigt fest eingebaut „eine ausholende Faust und den hängenden Jungen“. Das ist ein anderes Bild als im Bauplan, und es berührt die Regel „kein verletztes Kind“. | Probebild an Ali (offener Punkt 5) | Im Bauplan v2 nachgezogen. B05 nimmt die fertige Schattenwand, danach Ruffys Gesicht nah. „Ruffy klein von hinten“ entfällt. **Offen:** Probebild an Ali (7a, Punkt 11; Empfehlung: eigene, ruhigere Schatten). |
| 5 | C06: „Dadan (klein am Ufer)“, Kamera „W Ufer“ auf `meer.js` | `meer.js` hat kein Ufer. | vorhandener Ort `fuschia_hafen.js`, Anker `strand` (7.5) | Im Bauplan v2 nachgezogen. C06: „W Ufer“ auf `fuschia_hafen.js`, Anker `strand`. **Offen:** Frage 12 an Ali (Empfehlung: ja). |
| 6 | C04, Satz 38: Ace steht mit dem Brief. D02: „HT beide“ auf dem offenen Meer | `meer.js` hat keinen Standplatz. Anker sind nur `boot`, `horizont`, `moewen`, `gestirn`. | C04: Klippe. D02: an Deck von S3 | Im Bauplan v2 nachgezogen. C04, Satz 38: `corvo_berg.js`, `'klippe'`. D02: an Deck von Schiff S3. **Offen:** Frage 12 an Ali zu C04 (Empfehlung: ja). |
| 7 | F04 und G01: „MF Boot“ | `meer.js` ist nur 2000 breit. Eine echte Mitfahrt geht nicht. | Boot bleibt in der Bildmitte, Wellen und Gischt tragen die Fahrt (7.5) | Im Bauplan v2 nachgezogen. F04 und G01: Das Boot bleibt in der Bildmitte. Abschnitt 1 nennt die Breite 2000 und „keine echte Mitfahrt“. |
| 8 | F04: „Blitze fern“ und Sturmwolken am Abend. G01: „Blitz“ | Regen und Gischt gibt es bei `meer.js` nur mit `zeit: 'sturm'`. Einen Blitz nennt der Katalog dort gar nicht. | die Szene setzt Wolken und einen dünnen Blitz dazu (7.5) | Im Bauplan v2 nachgezogen. F04: Sturmwolken und ein ferner dünner Blitz. G01: dünner Blitz, nie Vollbild. Beides setzt die Szene dazu. |
| 9 | A02: „Marine-Schiffe am Horizont, Suchlichter“. A02, C06: Rogers Wolkenschatten. D02: Whitebeards Schatten in den Wolken | Die Klippe und das Meer haben nichts davon. | S4 `fern`, Schatten aus `figuren_neu.md` | Im Bauplan v2 nachgezogen. A02: Schiff S4 `fern` mit Suchlichtern. Die Wolkenschatten von Roger (A02, C06) und Whitebeard (D02) stehen in Abschnitt 2 beim Baustein „Schatten“. |
| 10 | Abschnitt 3: Faden „Klippe (`klippe(b)`)“ in A02 und B02 | Heft 03: Die Funktion zeigt „zwei Kinder an der Klippe“. A02 hat ein Kind, B02 ein Kind und Garp. | am Code prüfen, sonst eigene Fassung (7.5) | Im Bauplan v2 nachgezogen. Abschnitt 3: eigene Funktion in der Hilfsdatei des Films. `klippe(b)` nur für C05, wenn sie passt. **Offen am Code** (7b, Punkt 4). |
| 11 | B02: „Sonne sinkt“ | Bei der Klippe nennt der Katalog nur den Anker `sonne`, keine sinkende Sonne. | 7.5 | Im Bauplan v2 nachgezogen. B02: „Sinkende Sonne nur, wenn der Ort sie kann“. **Offen am Code.** |
| 12 | B04, Satz 23: „Laub wechselt die Farbe“ | `corvo_berg.js` kennt bei `zeit` nur tag, nachmittag, abend. Einen Wechsel der Jahreszeit gibt es dort nicht. | Laub als Effekt der Szene (7.5) | Im Bauplan v2 nachgezogen. B04: fallendes Laub in drei Farben als Effekt der Szene. **Offen:** Frage 13 an Ali (Empfehlung: ja). |
| 13 | Abschnitt 4, Stelle 2 (B01): „Holzschild über Dadans Tür“ | Der Teil `huette` hat kein Schild. | `zeichen(…, art: 'geschnitzt')` am Anker `huette_tuer` | Im Bauplan v2 nachgezogen. Abschnitt 4, Stelle 2: Schild mit `zeichen` am Anker `huette_tuer` ergänzen. |
| 14 | Abschnitt 4, Stelle 3 (E01): „auf eine Kiste schabloniert“ | `zeichen` kennt als `art` nur geschnitzt, gebrannt, gemalt, gestickt, graviert. | `gemalt`, Vorbild `lamb_deck.js` (Abschnitt 5) | Im Bauplan v2 nachgezogen. Abschnitt 4, Stelle 3: vermutlich `art: 'gemalt'` wie in `lamb_deck.js`. Das Wort „schabloniert“ bleibt als Beschreibung. **Offen am Code** (7b, Punkt 11). |
| 15 | Abschnitt 1: Whitebeard-Deck „(Tag, Abend, Nacht)“ | F03 verlangt „Morgen“. Es sind vier Tageszeiten. E01 und F02 wechseln die Tageszeit in einer Szene. | N4: `zeit: 'morgen'` und das Zeitfenster `nacht` | Im Bauplan v2 nachgezogen. Abschnitt 1: `zeit` tag, abend, nacht, morgen und `nacht: [t0, t1]`. **Offen am Code:** Tag und Nacht in einer Szene (7b, Punkt 1). |
| 16 | H01: Hintergrund „Fackeln“ in der Zelle | `gefaengnis.js`: Fackeln nennt der Katalog bei `tor` und `gang`. Bei `zelle` stehen nur Pritsche, Eimer, Ketten und das Fenstergitter mit Lichtstrahl. | am Code prüfen (7.4) | Im Bauplan v2 nachgezogen. H01: „Fackeln nur, wenn die Zelle sie hat“. **Offen am Code** (7b, Punkt 10). |
| 17 | H03: Hintergrund „Fontäne“ | `marineford.js` hat keine. Eine Aufschlag-Fontäne als Option hat nur `meer.js` (`fontaene: t0`). | Effekt der Szene | Im Bauplan v2 nachgezogen. H03: Fontäne als Effekt der Szene. |
| 18 | I05: Strahlen-Hintergrund für Feuer und Orange | `strahlen.js` kennt nur gruen, rot, blau, gelb. Bodenhöhe 300. | 7.2 | Im Bauplan v2 nachgezogen. Aber anders als hier vorgeschlagen: I05 spielt jetzt in der Arena von Dressrosa (`dressrosa.js`, `teil: 'arena'`), nicht mehr vor `strahlen.js`. Siehe 7.2. **Offen:** Frage 4 an Ali (Empfehlung: Arena). Am Code: Ist M04 die Szene mit der Feuerfrucht (7b, Punkt 9)? |
| 19 | I06: „Grab mit Hut und Dolch“, Hintergrund „Flagge“ | `treppe_grab.js`, Teil `grab`, zeigt einen Grabstein unter einem Baum. Hut, Dolch und Flagge gibt es dort nicht. Bodenhöhe 300. | 7.3 | Im Bauplan v2 nachgezogen. Abschnitt 1: Grab „ohne Hut, Dolch und Schalen“, Bodenhöhe 300. Hut (D8), Dolch und Schalen setzt die Szene dazu. Im Hintergrund steht keine Flagge mehr. **Offen:** Frage 14 an Ali (Empfehlung: weglassen). |
| 20 | H02 und I06: „rundes Erinnerungsbild“ | Heft 03 zeigt es nur als Bild 16. Eine Funktion dafür ist nicht genannt. | am Code prüfen (Abschnitt 3) | Im Bauplan v2 nachgezogen. Als Prüfpunkt aufgenommen. **Offen am Code** (7b, Punkt 5). |
| 21 | B01, B04, B05, C04, C06, E03, F02, F04, H03, H04, I01: zwei oder drei Orte oder Ansichten in einer Szene | In den Beispielen aus Heft 03 legt jede Szene genau einen Ort an. Das Vorbild hat Teil-Szenen mit Buchstaben (A04b, N02b). | am Code prüfen (Abschnitt 1) | Im Bauplan v2 nachgezogen. Abschnitt 0 nennt die Szenen (jetzt auch H02) und beide Wege. **Offen am Code** (7b, Punkt 1). |
| 22 | Abschnitt 7, Punkt 4: „fünf neue Orte“ | Es sind mehr: dazu kommen die Außenansicht am Schuppen, die Ansicht `bordwand` und vielleicht die Felsinsel. C06 braucht außerdem `fuschia_hafen.js`. | Abschnitt 0 | Im Bauplan v2 nachgezogen. Abschnitt 7c: 6 neue Orts-Dateien mit 10 Ansichten. `fuschia_hafen.js` steht in Abschnitt 1. |

### 11.2 Schiffe und Dinge (Bauplan Abschnitt 2)

| Nr. | Stelle im Bauplan | Was der Katalog sagt | Lösung in dieser Datei | Stand im Bauplan v2 |
|---|---|---|---|---|
| 23 | Als neues Schiff steht nur „Aces Feuer-Boot“ | Der Film braucht drei weitere Schiffe, die es nicht gibt: Whitebeards Schiff von außen (H03 „schießt aus dem Wasser“, I01), ein Marine-Kriegsschiff (H03 „Kriegsschiff fällt“, A02) und das Schiff der Spade-Piraten (D01 „Ace am Bug, Flagge mit Pik“, D02). Ein Kriegsschiff gibt es nur als festen Teil von Orten. | S1, S3, S4 | Im Bauplan v2 nachgezogen. Abschnitt 2: Schiffe S1–S4, alle neu. In den Szenenzeilen heißen sie „Schiff S1“ bis „Schiff S4“. |
| 24 | „Sake mit drei Schalen: da“ | `erstelleSake` ist „Stumpf mit Flasche und drei Schalen“. Das Ding bringt einen Baumstumpf mit. In C01 hat der Ort schon einen Stumpf, am Grab in I06 gehört keiner hin. | Helfer `flasche`, `schale`, `strahl` | Im Bauplan v2 nachgezogen. Abschnitt 2: Helfer `flasche`, `schale`, `strahl` für C01 und I06, nicht `erstelleSake`. |
| 25 | „Messer: da“, in I06 als „Dolch“ | `erstelleMesser` ist ein kleines Messer mit Holzgriff (Ruffys Messer). Aces Dolch am Gürtel ist Teil der Figur und kein eigenes Ding. | Messer nehmen, Griff an den Dolch angleichen (7.3) | Im Bauplan v2 nachgezogen. Abschnitt 2: Dolch am Grab = `erstelleMesser`, Griff angleichen. |
| 26 | Liste der Dinge | Diese Dinge kommen in den Szenenzeilen vor, stehen aber nicht in der Liste und fehlen im Katalog: Kuchen (F01), Suppenschale (E02), Netz (E01), Brief mit Siegel (D02), Sabos Brief (C04), Rucksack (F03), Aces Hut als loses Ding (G03, I04, I06), Strichliste (A03, E01), Tuchbündel (A03, B01), Sprech-Schnecke (H02), Säbel (D01), Decke (E02), Trinkschale (E01). | D1–D9 und die Kleinteile in Abschnitt 9 | Im Bauplan v2 nachgezogen. Zum Teil anders als hier: D1–D9 und die Kleinteile stehen in Abschnitt 2. Aces Hut als loses Ding (D8) nur noch in G03 und I06, nicht mehr in I04. Der Säbel ist kein eigenes Ding, er sitzt an der Figur (`erstelleBandit`, Pose `drohen`). |
| 27 | Liste der Dinge | Diese Dinge gibt es, sie stehen aber nicht in der Liste: Bierkrug (Krug in A01, Krüge in E04), Fass (F01, Katalog S9). | Abschnitt 9 | Im Bauplan v2 nachgezogen. Abschnitt 2: Krug in A01 und E04 = `erstelleBierkrug`. Das Fass steht bei den vorhandenen Dingen. |
| 28 | H04: „Piraten (Menge)“ | Fertige Mengen gibt es nur als `mengeMarine`, `mengeFischpirat`, `mengeAmazone`, `mengeWano`. | `figuren_neu.md`, Abschnitt 14.4 | Im Bauplan v2 nachgezogen. Abschnitt 2: Piraten-Menge neu (`erstelleMenge` mit neuem Aussehen), H04. |

### 11.3 Was der Bauplan richtig nennt

Geprüft und in Ordnung:

- `corvo_berg.js` mit den Teilen `klippe` (Abend ist dort Standard), `huette`, `wald`, `schlucht`, `baumhaus`, `lichtung`.
- `meer.js` mit `zeit`, `stadt`, `saeule`.
- `gefaengnis.js` mit `teil: 'zelle'` und `stock: 'blau'`.
- `marineford.js` mit `geruest`, `bucht`, `platz`, `ruinen`. Die Glocke hängt im Teil `ruinen`, die Eisschollen liegen in der Bucht.
- `wueste.js` (Karawane, Fahnen am Palast, wehender Sand), `treppe_grab.js` mit `teil: 'grab'`. `strahlen.js` (O48) gibt es auch, der Bauplan v2 braucht es aber nicht mehr.
- Neu im Bauplan v2 und am Katalog geprüft: `dressrosa.js` mit `teil: 'arena'` und dem Anker `podest` (I05, siehe 7.2). `fuschia_hafen.js` mit dem Anker `strand` (C06).
- Dinge: Feuerfrucht, Vivre Card, Schatzkiste, Eisenrohr, Handschellen mit Schlüssel, Zeitung mit Steckbrief, Flagge der Weltregierung. Schiffe: Sabos Boot, Schiff des Weltadligen, Ruderboot.
- Die Fäden `handAufsicht` und `klippe` gibt es in `hilf_faeden.js`. Alle Übergänge des Bauplans v2 gibt es (Heft 03, Abschnitt 6.2), auch die Sorten `welle`, `bambus`, `flamme`, `segel`, `zeitung`, `wolke`, `rauch`, `nebel` und `mantel`. Neu im Bauplan v2: G01 beginnt mit `vordergrund welle` (nur im Langvideo), H01 mit `vordergrund mantel`. Die Sorte `blasen` gibt es weiter, der Bauplan v2 benutzt sie nicht mehr.

---

## 12. Vom Prüfer geändert

**Erster Durchgang** (unterbrochen; hier steht, was an der Datei und am Bericht des Schreibers zu erkennen ist):

1. N6 „Flache Felsinsel“ ergänzt, weil `felsen.js` für D04 nicht passt.
2. N4: vierte Ansicht `bordwand` für F04 ergänzt. Das Deck ist 4800 statt 4000 breit.
3. E01, Platsch und Netz: Lösung an Deck statt über `meer.js` mit dem Schiff S1 nah davor.
4. Loop: Die Option `opt.phase` ist gestrichen. Es gilt die Lösung aus Heft 03, Abschnitt 12 (eine gemeinsame Funktion mit eigener Zeit).
5. N3 gilt mit `feuer: 0, zeit: 'abend'` auch für B05 „draußen“.
6. Tabelle 7.6 mit allen 40 Szenen. Lücken der vorhandenen Orte in 7.5 (Schuppen, Meer, Berg Corvo, Marineford).
7. Vorbilder für den Wechsel von Tag und Nacht genannt (`zyklus`, `wechsel`).

**Zweiter Durchgang:**

1. **Whitebeard sitzend war zu niedrig gerechnet** (610 px bei 0,45). Richtig sind 790–830 px. Die Tabelle zu `sitzH` hat jetzt auch die Höhe der Lehne und den knienden Ace. Abschnitt 1 nennt den neuen Wert.
2. **N5 Banaro:** Ace und Blackbeard standen 1000 px auseinander. Für „GK beide“ wären die Figuren zu klein geworden. Jetzt 680 px. Hut, Krater, Feuerkugel und Finsternis sind mitgerückt.
3. **N4, E02:** Ace und Marco saßen auf zwei Kisten mit dem Feuer dazwischen und konnten sich nichts reichen. Jetzt sitzt Ace auf `am_feuer_l`, Marco steht bei dem neuen Anker `marco_steh`. Dazu neue Anker für Figuren, die bisher keinen Platz hatten: `netz_zug` (Marco am Netz, E01), `crew_l` und `crew_r` (Crew nah im Bild, E03 und E04) und in N3 der Platz für Sabo in B05.
4. **N4, Strichliste:** Die Fläche reichte nur für genau 100 Striche. Jetzt 520 × 430 für 125 Striche („über hundert“).
5. **N1:** Der Lichtkegel der Laterne lag auf einer Ebene mit Parallaxe 1,1. Er liegt jetzt auf Ebene 88 mit 1,0, wie die Laterne.
6. **S1:** Der Steckbrief nannte das Schiff noch für E01 und für die nahen Bilder in F04. Das widersprach Abschnitt 5. Jetzt einheitlich. Dazu der Hinweis auf das Größenverhältnis in H03 (Whitebeard so hoch wie das Schiff lang).
7. **Schiffe, Linienstärke:** Die Regel „Kontur 20 px“ gilt nur bei Film-Maßstab 0,30. S2 (0,5) und S3 (0,78) brauchen dünnere gebaute Linien.
8. **C06, Ufer:** Der vorhandene Ort `fuschia_hafen.js` hat einen Strand. Er steht jetzt in 0, 7.5 und 7.6.
9. **B05:** Ausweichlösung ohne neuen Ort ergänzt (Wald). Der Hinweis auf die fertige Schattenwand steht jetzt auch in 7.6.
10. **Am Katalog berichtigt:** `corvo_berg.js` hat nicht „Breite 2800“ (nur `hoehe: 2800`, die Breite hängt vom Teil ab). Einen Anker `thron` hat auch `fraueninsel.js`. Die Bodenhöhe von `treppe_grab.js` steht im Katalog einmal als 300 und einmal als „300 / 400“. `enies_raum.js` exportiert `flamme` für Orte. Die Kiste mit gemaltem Markenzeichen liegt in `lamb_deck.js`.
11. **Wiederverwenden:** Ace als Kind hat laut Katalog schon `zustand.halt` (Rohr, Flasche, Schale), `zustand.stumpf` und `zustand.fuell`. Ace mit 20 hat `zustand.halt = 'zettel'`. `erstelleFass` gibt es (Katalog S9). Das steht jetzt bei A01, C01, D6, 7.3 und in Abschnitt 9.
12. **Abschnitt 1:** Die Rechnung zur Totale stimmte nicht ganz (bei Zoom 0,62 reicht das Bild bis y −620). Neue Regel „Standplätze nah beieinander“.
13. **Widersprüche beseitigt:** `erstelleSake` stand unter „schon da“ für C01 und I06, obwohl 7.3 und 7.5 davon abraten. Die alten offenen Punkte 5 (keine Bordwand) und 10 (`opt.phase`) waren überholt.
14. **Pakete:** N6 hat jetzt ein Paket (P7). Die Ersatz-Tabelle nennt auch Bordwand, Felsinsel, Spade-Schiff, Kriegsschiff und B05 draußen.
15. **Kopf der Datei:** Hinweis auf die doppelten Nummern (S und D gibt es auch im Katalog). Verweise auf die Abschnitte 11 bis 13 stimmen jetzt.
16. Abschnitt 11 „Fehler im Bauplan“ geschrieben. Offene Punkte neu geordnet (Abschnitt 13).

**Geprüft und nicht geändert:**

- Jede Ansicht der neuen Orte nennt `boden` (N4 `bordwand`: 760 als Standhöhe hinter der Reling) und hat mindestens drei bewegte Dinge.
- Ebenen und Parallaxe folgen dem Muster der vorhandenen Orte: Himmel 0,05–0,1 · Ferne 0,2–0,3 · Mittelgrund 0,5–0,9 · Spielebene 1,0 · Vordergrund 1,05–1,12. Was zu einem Schiff gehört, liegt auf 1,0.
- Die Farben sind Vorschläge. Sie sind gedeckt, das Feuer hat keinen weißen Kern, kein Licht deckt mehr als 25 %.
- Kein echtes Firmenlogo. Whitebeards Zeichen, das Pik der Spade-Piraten und die Schrift „MARINE“ sind Zeichen aus der Vorlage und werden frei aus Formen gezeichnet.
- Rücksicht: kein Kind im Feuer (N3), Tod ohne Wunde (N2, N4 Teil `wand`), Liegeplätze flach und frei (N2, N4, N6).
- Dateinamen, `opt.teil`-Werte, Maße und Anker der vorhandenen Orte in Abschnitt 7 stimmen mit dem Katalog überein. Die Ausnahmen stehen oben unter Punkt 10.

---

## 13. Offene Punkte

**Ali entscheidet:**

1. **Müllberg (N3):** eigene Datei `muellberg_brand.js` (Empfehlung) oder neue Ansicht im Schuppen. Und: B05 „draußen“ am selben Platz ohne Feuer (Empfehlung) oder im Wald. Der Bauplan v2 plant beides so wie hier empfohlen und stellt dazu keine eigene Frage mehr. Neu dazu (Bauplan v2, Abschnitt 7a, Frage 5): **C02** am Müllberg statt an Dadans Hütte, ohne Piraten als Helfer im Bild? Empfehlung: ja.
2. **D03 und D04:** neuer Ort N6 „Flache Felsinsel“? Empfehlung (wie Bauplan v2, Frage 3): erst die Strände O50 (`syrup_kueste.js`), O16 (Fraueninsel) und O52 am Code prüfen. Passt keiner für Whitebeard und die Crew, N6 bauen. Die Ausweichlösung auf `felsen.js` ohne Crew im Bild steht in 7.1.
3. **Whitebeards Größe im Bild.** `figuren_neu.md` schlägt Film-Maßstab 0,40 vor und lässt bis 0,46 offen. Erst nach dem Probebild mit Ace daneben stehen `sitzH`, die Lehne und die Bildausschnitte auf dem Deck fest. Empfehlung (wie Bauplan v2, Frage 10): mit 0,40 beginnen, Vergleichsbild mit Ace und Jinbe.
4. **Schattenwand in F02:** Thatchs Tod nur als Schatten. Probebild.
5. **Schattenwand in B05:** Der vorhandene Ort zeigt eine ausholende Faust und den hängenden Jungen. Passt das zu „kein verletztes Kind“? Probebild. Empfehlung (wie Bauplan v2, Frage 11): eigene, ruhigere Schatten.
6. **Ansicht `bordwand`:** Erledigt. Sie steht jetzt im Bauplan v2 (F04: Sprung und Whitebeard an der Reling). Für E01 plant der Bauplan v2 Platsch und Netz an Deck, wie hier empfohlen. Die Bordwand bleibt dafür die Ausweichlösung.
7. **I05:** Arena von Dressrosa statt Strahlen-Hintergrund? Empfehlung (wie Bauplan v2, Frage 4): Arena. Sie ist vorhanden und der richtige Ort (7.2). Nur wenn Ali beim Strahlen-Hintergrund bleibt: `gelb` oder `rot` nehmen, oder die Farbe Orange ergänzen. Das wäre eine Änderung an einer vorhandenen Datei.
8. **I06, Flagge am Grab:** kleine Fahne mit Whitebeards Zeichen dazusetzen oder weglassen? Empfehlung (wie Bauplan v2, Frage 14): weglassen. Der Bauplan v2 plant I06 ohne Flagge.
9. **A03, Bett:** Liegt Rouge in Satz 11 im Bett oder bleibt sie am Fenster stehen? Empfehlung (wie Bauplan v2, Frage 6): im Bett. So planen es jetzt der Bauplan v2, `figuren_neu.md` und dieser Ort. Ohne Bett wird N2 kleiner.
10. **C06, Ufer:** `fuschia_hafen.js` als Ufer nehmen? Dann sind die Windmühlen von Fuschia im Bild. Und C04, Satz 38: Ace mit dem Brief an der Klippe? Empfehlung (wie Bauplan v2, Frage 12): beides ja.
11. **B04, Laub wechselt die Farbe:** als Effekt der Szene (fallendes Laub in drei Farben) oder als neue Option in `corvo_berg.js`? Empfehlung (wie Bauplan v2, Frage 13): als Effekt der Szene, keine vorhandene Datei ändern.
12. **H03, Größe von Whitebeard zum Schiff:** Bei den üblichen Maßstäben ist er so hoch, wie das Schiff lang ist. Vorschlag in S1. Probebild (Bauplan v2, Frage 11: „Whitebeard auf dem Schiff“).
13. **Nicht im Auftrag, aber vom Film gebraucht:** Aces Hut als Ding (D8), Marine-Kriegsschiff (S4), Spade-Schiff (S3), vielleicht die rote Blüte am Boden (D9) und die Kleinteile aus Abschnitt 9 (Tuchbündel, Sprech-Schnecke, Trinkschale, Decke, Teller, Säbel). Der Bauplan v2 hat alles aufgenommen (dort Abschnitt 2 und 7c). Ausnahme: Der Säbel ist dort kein eigenes Ding, er sitzt an der Figur des Angreifers.

**An der Vorlage prüfen (im Wiki nachlesen, nichts abpausen):**

14. Form des Feuer-Boots. Flagge und Schiff der Spade-Piraten. Form der dunklen Frucht. Farbe von Aces Rucksack. Aufbau und Farben von Whitebeards Zeichen. Whitebeards Schiff: Zahl der Masten, Form des Walkopfs. Aussehen der Insel Banaro und des Zimmers bei Aces Geburt.

**Am Code prüfen, sobald das Paket da ist:**

15. **Mehrere Orte oder Ansichten in einer Szene** (B01, B04, B05, C04, C06, E03, F02, F04, H02, H03, H04, I01): zwei `legeOrt` in einer Szene oder Teil-Szenen mit Buchstaben?
16. **Tag und Nacht in einer Szene** (E01, F02, D03): Zeitfenster am Ort (`nacht`, `zyklus`) oder zwei Orte?
17. **Rundes Erinnerungsbild** (H02, I06): Gibt es eine Funktion? Kann sie einen zweiten Ort im Kreis zeichnen?
18. **Maße:** Welches `y0` gilt ohne Angabe? Ist `hoehe` eine harte Grenze? Was macht `ton` mit den Figuren?
19. **Schiffe:** Kann `stelle()` ein Schiff in zwei Schichten legen (Figur an Bord)? Sind `mehr.bootY` und `bootRot` von `meer.js` für ein eigenes Boot nutzbar? Wie groß stehen Figuren im Vorbild auf einem Schiff?
20. **Fäden:** Kann `klippe(b)` ein Kind allein (A02) und einen Erwachsenen neben dem Kind (B02)? Der Bauplan v2 plant dafür eine eigene Funktion und nimmt `klippe(b)` nur für C05, wenn sie passt. Die Frage zu `hutHand` entfällt: In E03 sitzt der Hut, es gibt keine Übergabe mehr.
21. **Markenzeichen auf der Kiste:** welche `art` die Kiste in `lamb_deck.js` hat.
22. **Vorhandene Orte:** Bodenhöhe von `treppe_grab.js` im Teil `grab` (300 oder 400). Werte von `opt.teil` und Breite bei `wueste.js`. Breite der Teile von `corvo_berg.js`. Bei `gefaengnis.js`, Teil `zelle`: Gibt es Fackeln, was meint der Anker `gitter`, reicht der Platz für Ace, Jinbe und Garp? Bei `dressrosa.js`, Teil `arena` (I05): Hat die Arena Fahnen, und ist M04 die Szene mit der Feuerfrucht?
23. **`meer.js` ist nur 2000 breit:** Reicht das für F04 und G01 ohne echte Mitfahrt? Sonst braucht es eine breitere Fassung.
24. **Farben ablesen:** `muellberg_schuppen.js` für N3, `felsen.js` für N6, die Flagge der Weltregierung für das Siegel (D6).
25. **Kriegsschiff:** Gibt es die Form schon in `marineford.js` (Teil `bucht`) oder in `o3_helfer.js`?
26. **Zustände der Figuren:** Liegt das Rohr bei Ace als Kind mit `zustand.halt` und `haltW` über der Schulter? Kann der Zettel in Aces Hand verbrennen? Lässt sich `erstelleFass` tragen?
27. **Alle Namen dieser Datei** (Dateien, Funktionen, Optionen, Anker der neuen Orte, Schiffe und Dinge) sind Vorschläge. Keiner ist am Code gesehen.

**Mit anderen Chats klären:**

28. **`figuren_neu.md`, Abschnitt 18, Punkt 20** (sitzender Whitebeard) ist hier erledigt. **Punkt 21** (Stehplätze und Größe auf dem Schiff) ist hier als offener Punkt 12 aufgenommen.
29. **Doppelte Nummern:** S1–S4 und D1–D9 dieser Datei gibt es mit anderer Bedeutung auch im Katalog. `figuren_neu.md` benutzt an einer Stelle die Katalog-Nummern (D10 = Bierkrug). In Aufträgen an andere Chats immer den Namen dazuschreiben.
30. **Bauplan nachziehen:** Erledigt. Der Bauplan v2 hat die Punkte aus Abschnitt 11 nachgezogen (dort die Spalte „Stand im Bauplan v2“). Umgekehrt ist diese Datei jetzt an den Bauplan v2 angeglichen (Abschnitt 14).

---

## 14. Abgleich mit Bauplan v2

Am 25.12.2026 an `BAUPLAN.md` (Bauplan v2) angeglichen. Geändert ist nur, was dem Bauplan v2 widersprach oder überholt war. Nichts ist gestrichen, was weiter gilt. Die Nummern der Abschnitte und Punkte sind gleich geblieben.

- **I05:** spielt in der Arena von Dressrosa (`dressrosa.js`, `teil: 'arena'`), nicht mehr vor `strahlen.js`. Stellen: 0, 7.2 (neu, mit den Angaben aus dem Katalog), 7.6, 11.3, 13 Punkt 7.
- **C02:** spielt auf N3 ohne Feuer, nicht mehr an Dadans Hütte. Stellen: 0, 4 (dazu der neue Anker `sabo_weg` als Vorschlag), 7.5, 7.6, 10, 13 Punkt 1.
- **Aces Hut (D8):** nur noch G03 und I06. In E03 sitzt der Hut, in I04 gibt es keinen. Stellen: 0, 5, 6, 7.6, 9, 13 Punkt 20.
- **I06:** nur Sabo am Grab, keine Flagge. Stellen: 0, 7.3, 7.6, 13 Punkt 8.
- **Übergänge:** G01 `vordergrund welle`, H01 `vordergrund mantel` (7.4, 11.3).
- **Schiffe:** In Tabelle 7.6 heißen sie „Schiff S1“ bis „Schiff S4“. In N1 steht statt „S3“, „S4“ und „S5“ jetzt „Satz 3“, „Satz 4“ und „Satz 5“.
- **Kleinere Stellen:** Kamera-Listen bei N1, N2, N3, N5 und N6. Startbild bei t = 0. C04 an der Klippe und C06 am Ufer als geplant. H02 bei den Szenen mit mehreren Ansichten. F02 beim Meer. Bett in A03. Schattenwand B05. Laub B04. Faden Klippe. Säbel und Steckbrief bei den Kleinteilen. N6 erst nach der Prüfung der drei Strände.
- **Abschnitt 11:** neue Spalte „Stand im Bauplan v2“ für alle 28 Punkte. Alle sind nachgezogen, Punkt 18 und Punkt 26 anders als hier vorgeschlagen.
- **Abschnitt 13:** Die Fragen an Ali haben dieselbe Empfehlung wie im Bauplan v2, Abschnitt 7a (Punkte 1, 2, 3, 5, 7 bis 12). Erledigt sind Punkt 6 und Punkt 30. Die Abschnitte 11 (Spalten 1 bis 4) und 12 sind unverändert.
- **Im Bauplan v2 noch zu berichtigen:** Dort steht an zwei Stellen, diese Datei sei noch nicht nachgezogen (Zeile „Folgen für andere Unterlagen“: D8, I05, C02; und der Satz unter der Orte-Tabelle in Abschnitt 1: I05 auf `strahlen.js`, C02 an der Hütte). Das stimmt jetzt nicht mehr.
