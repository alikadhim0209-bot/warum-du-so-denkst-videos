# /anime – Code-Anleitung „Stil 3 Tusche Plus“

Stand 24.12.2026. Zeigt an einer neutralen Musterfigur, wie eine eigene 2D-Figur aufgebaut, bewegt und gerendert wird. Der vollständige Code steht ab Teil B.

# Teil A – So wird es gebaut

## 1. Überblick

| Schicht | Datei | Aufgabe |
|---|---|---|
| Grundformen | `flach2d/form2d.js` | Ellipse, Kapsel, Hilfen für Vielecke |
| Farbe und Muster | `flach2d/stile.js` | Material, Schraffur |
| Tuschezeichner | `flach2d/tusche2d.js` | weiche Kurven, Kontur, Strähnen, Schablone |
| **Neuer Stil** | `flach2d/tusche_plus.js` | runde Glieder, Schatten mit Rücklicht, Falten, Augen |
| **Figur** | `flach2d/figur_muster.js` | Skelett, Körperteile, Gesicht, Bedienung |
| **Welt** | `flach2d/welt_hafen.js` | lebendige Hafenstadt mit Menschen, Tieren, Wind und Meer |
| **Bewegung** | `muster/film.js` | getestetes Bewegungsbeispiel |
| **Skelett-Test** | `muster/pruef_skelett.mjs` | prüft Knochen, Gelenke, Füße, Sprünge |
| Bildausgabe | `muster/ausgabe2x.js` | rechnet doppelt so groß, verkleinert auf 1080 × 1920 |
| Bühne | `muster/probe.js` | Hintergrund, Kamera, Probebilder und Testfilm |
| Kontrollblatt | `muster/blatt.py` | rendert mehrere Bilder auf ein Blatt |

`flach2d` liegt im Paket-Ordner `code/flach2d/`.

**Reihenfolge je Bild:** Pose setzen → Gesicht setzen → `aktualisiere()` → Skelett ausrechnen → alle Teile von hinten nach vorn zeichnen → ausgeben. Die Figur wird jedes Bild neu gezeichnet. So reißt nichts auf, wenn sie sich bewegt.

## 2. Was am Stil neu ist

| Vorher | Jetzt | Befehl |
|---|---|---|
| eckige Ellbogen und Knie | ein Glied aus einer durchgehenden, runden Außenlinie | `rohr()` |
| eine Schattenkante | Grundton, Schatten, Schraffur und heller Rand auf der Schattenseite | `form()` |
| Falten nur als Strich | Falte als Schattenkeil mit feiner Linie | `falte()` |
| weißes Auge mit Punkt | Iris in drei Tönen, Lidschatten, Wimpernkeil, zwei Lichter | `auge()` |
| Finger einzeln aufgesetzt | Hand und Finger als eine Form | `form()` mit mehreren Vielecken |
| Ärmel wie aufgesteckt | Ärmel geht ohne Strich in die Schulter über | Fläche ohne Kontur über der Naht |

## 3. Koordinaten und Maße

- Der Boden ist `y = 0`, nach oben wird größer. Die Figur ist rund 1465 hoch, die Mitte liegt bei `x = 0`.
- `L` ist die Seite mit positivem x (rechts im Bild), `R` die andere.
- Winkel sind Bogenmaß. 0 heißt: Arm oder Bein hängt gerade nach unten.
- Licht kommt immer von links oben.

## 4. Farben

Jedes Material hat fünf Töne. Nie nur eine Farbe angeben:

```js
haut: { h: 0xe9b88e,   // Grundton
        s: 0xc07f58,   // Schatten, wärmer und dunkler
        r: 0xdba27c,   // Rücklicht am Schattenrand
        l: 0x7f452c,   // Linien innen (nie Schwarz)
        g: 0xfbdcb8 }  // Glanz
```

Faustregel: Der Schatten ist ein Drittel dunkler und etwas satter, das Rücklicht liegt zwischen Grundton und Schatten.

## 5. Skelett

```js
kn('becken', null, [0, 800]);
kn('brust', 'becken', [0, 960]);
kn('oberarm_L', 'brust', [112, 1130]);
kn('unterarm_L', 'oberarm_L', [112, 920]);
kn('hand_L', 'unterarm_L', [112, 718]);
```

Jeder Knochen hat einen Namen, einen Elternknochen und einen Ruhepunkt. Dreht sich die Brust, gehen Arme und Kopf automatisch mit.

**Gelenkgrenzen wie beim Menschen** (`GRENZEN` in `figur_muster.js`, werden bei jedem Bild eingehalten):

| Gelenk | höchstens |
|---|---|
| Brust gegen Becken | 34° |
| Hals, Kopf | 23°, 29° |
| Ellbogen | 149° |
| Handgelenk | 69° |
| Hüfte, Knie | 109°, 143° |
| Fuß | 52° |

**Handseite:** `zustand.hand.L = 1` zeigt den Handrücken, `-1` die Handfläche. Dazwischen dreht der Unterarm. Beim Winken sieht man die Handfläche, der Daumen zeigt zum Kopf. `zustand.finger.L` von 0 (gestreckt) bis 1 (gekrümmt).

**Skelett-Test vor jedem Rendern:**

```bash
node muster/pruef_skelett.mjs
```

Er meldet: falsche Knochenlänge, vertauschte Schulterseite, Gelenk am Anschlag, Fuß rutscht oder schwebt, Gelenk springt, kaputte Form. Erst rendern, wenn dort `OK` steht.

## 6. Körperteile

**Arm oder Bein:** drei Punkte und die Dicke entlang der Länge (0 = Anfang, 1 = Ende).

```js
const b = rohr([schulter, ellbogen, ende], [[0, 50], [0.24, 49], [0.5, 40], [0.62, 42], [1, 31]], 28, 0.36);
const ref = T.form(b.polys, F.pulli, { d: 18 });       // d = Breite des Schattens
T.falte(ref, [b.an(0.5, 0.95), b.an(0.52, 0.5), b.an(0.51, 0)], 12, F.pulli);
```

`b.an(t, q)` liefert einen Punkt **auf** dem Glied: `t` längs, `q` quer von −1 bis 1. Alle Falten und Lichter so setzen, dann wandern sie mit.

**Rumpf, Schuh, Haare:** Punkte rundherum, `kurve()` macht sie weich. Eine `1` als dritter Wert ist eine harte Ecke.

```js
kurve([[-46, 1206], [46, 1206], [106, 772, 1], [-106, 772, 1]])
```

**Schablone:** `form()` gibt `ref` zurück. Alles, was `ref` bekommt, bleibt innerhalb dieser Form. So läuft nie ein Schatten über den Rand.

**Teile verbinden:** Gehören zwei Teile zusammen (Hand und Finger, Haube und Strähnen), alle Vielecke in **ein** `form()` geben. Dann entsteht keine Linie dazwischen.

## 7. Gesicht

- `P([x, y])` klebt am Kopf (Umriss, Haare).
- `G([x, y])` liegt auf einer gedachten Kugel. Mit `zustand.dreh` wandern Augen, Nase und Mund zur Seite (sinnvoll von −0,5 bis 0,5).
- Ein Gefühl besteht nur aus Zahlen, deshalb gehen Gesichter weich ineinander über:

```js
fig.gesicht('ruhig', 'wut', 0.5);   // halb ruhig, halb wütend
```

| Wert | Wirkung |
|---|---|
| `braue` | Braue hoch (+) oder runter (−) |
| `zorn` | innen runter (+) = wütend, innen hoch (−) = traurig |
| `lid` | Auge weit (über 1) oder müde (unter 1) |
| `winkel` | Mundwinkel hoch (+) oder runter (−) |
| `breite`, `offen` | Mundbreite und Öffnung |

## 8. Reihenfolge beim Zeichnen

Haare hinten → Beine → Hals → Rumpf → Arme → Kragen → Kopf. Was zuletzt kommt, liegt vorn. Hält die Figur die Hand vors Gesicht, den Arm nach dem Kopf zeichnen.

## 9. Bedienung

| Befehl | Wirkung |
|---|---|
| `fig.pose('stehen')`, `'winken'` | Grundhaltung |
| `fig.greife('L', [x, y], winkel, knick)` | Hand an einen Punkt, Ellbogen wird berechnet; `knick` 1 oder −1 wählt die Seite |
| `fig.stelle('L', [x, y], winkel)` | Fuß an einen Punkt, Knie wird berechnet |
| `fig.gesicht('froh')` | Gefühl |
| `fig.mund(0…1)`, `fig.lider(0…1)`, `fig.blick(x, y)` | Sprechen, Blinzeln, Blickrichtung |
| `fig.zustand.atem`, `.wind`, `.dreh` | Atmen, Haare im Wind, Kopfdrehung |
| `fig.aktualisiere()` | zeichnet die Figur, immer zuletzt |

## 10. Bewegen

Alles hängt nur an der Zeit `t`, nie an Zufall oder am vorigen Bild. So sieht jedes Bild bei jedem Rendern gleich aus.

```js
const auf = (v) => weich((t - 0.4 - v) / 0.55);                 // 0 → 1, v = Verspätung
const K = fig.knochen, arm = ['oberarm_L', 'unterarm_L', 'hand_L'];
fig.pose('stehen');
const a = arm.map((k) => K[k].rotation.z);                      // Winkel im Stand
fig.greife('L', [318 + 30 * Math.sin(t * 9), 1330], 2.95, -1);  // Winkel beim Winken
arm.forEach((k, i) => {                                         // Schulter zuerst, dann Ellbogen, dann Hand
  const b = K[k].rotation.z, d = Math.atan2(Math.sin(b - a[i]), Math.cos(b - a[i]));
  K[k].rotation.z = a[i] + d * auf(i * 0.07);
});
fig.zustand.hand.L = 1 - 2 * auf(0.05);                         // Handrücken → Handfläche
fig.aktualisiere();
```

Große Armbewegungen immer über die Winkel mischen. Mischt man nur den Handpunkt, klappt der Ellbogen unterwegs um. `greife` ist richtig, wenn die Hand einen Gegenstand hält.

Der vollständige getestete Ablauf steht in `film.js` (Aufruf `o=film`).

### Was eine Figur menschlich macht

1. **Atmen:** Brust hebt sich, Schultern und Hände gehen minimal mit.
2. **Gewicht verlagern:** Becken wandert langsam von Bein zu Bein, die Füße bleiben fest, die Knie gleichen aus.
3. **Reihenfolge:** Schulter, Ellbogen, Hand, Finger starten nacheinander. Nie alles gleichzeitig.
4. **Nachziehen:** Hand, Haare und Stoff kommen etwas später an als der Körper.
5. **Gefühl zuerst:** Das Gesicht ändert sich kurz vor der Bewegung.
6. **Augen zuerst:** Erst der Blick, dann der Kopf, dann der Körper.
7. **Blinzeln unregelmäßig**, gern beim Blickwechsel.
8. **Finger nie starr:** in Ruhe leicht gekrümmt, bei Angst stärker.
9. **Gegenbewegung:** Hebt sich ein Arm, lehnt der Körper leicht dagegen.
10. **Weicher Anfang, weiches Ende.** Nie mit gleicher Geschwindigkeit von A nach B.

**Gehen, Rennen, Springen, Kampf:** Dafür gibt es `anime_studio/studio/bewegung.py`. Es plant feste Fußpunkte in der Welt, damit kein Fuß rutscht:

```python
from studio.bewegung import Spur, gelenke
from studio.figuren import MASSE
s = Spur("test", x=0, r=1)
s.tu("gehen", nach=1500)
s.tu("springen", nach=2200)
punkte = gelenke(s.haltung(1.2), MASSE)     # alle Gelenke bei 1,2 Sekunden
```

Dieses Modul rechnet eine Seitenansicht. **Die Verbindung zur Musterfigur (Vorderansicht) ist noch nicht gebaut.**

## 11. Lebendige Welt

`welt_hafen.js` baut die Welt je Bild neu, von hinten nach vorn: Himmel, Meer, Platz, Häuser, Menschen und Tiere, Vordergrund.

```js
const welt = new Hafenstadt(stil, gruppe);
welt.zeichne(t);        // t in Sekunden
```

**Größen stimmen von allein:** Der Horizont liegt bei `y = 850`. `boden(s)` sagt, wo ein Ding mit Maßstab `s` steht. `s = 1` ist die Hauptfigur, `s = 0,3` steht weiter hinten und ist entsprechend kleiner. Weiter hinten heißt auch: hellere Farben, dünnere Kontur.

**Schon eingebaut:** ziehende Wolken, Möwen (schlagen und gleiten), glitzerndes Meer, schaukelndes Segelboot, Leuchtturm, Rauch im Wind, Vorhänge, Blumenkästen, flatternde Markisen, schwingendes Bäckerschild, winkende Nachbarin, Katze mit Schwanz und Blinzeln, vier Menschen, Hund an der Leine, Tauben, Wolkenschatten, Wimpelkette, fallende Blätter.

### Figuren im Hintergrund: immer richtige Figuren

**Keine zufälligen Leute.** Jede Figur im Hintergrund ist genauso eine richtige Figur wie die Hauptfigur, nur kleiner.

1. **Rolle und Ziel:** Vor dem Bauen je Figur ein Satz: Wer ist das, woher kommt sie, wohin will sie? Wer keinen Satz hat, kommt nicht ins Bild.
2. **Passt zur Geschichte, zum Ort und zur Zeit:** Kleidung, Alter, Beruf und Gegenstände gehören dorthin.
3. **Vollständiger Körper:** eigenes Skelett, Gesicht, Hände, Haare, Schuhe. Keine Schablonen, keine Schatten, keine Kopien.
4. **Eigenes Aussehen:** Jede unterscheidet sich in Gesicht, Hautton, Haaren, Statur und Kleidung.
5. **Bleibt gleich:** Kommt sie in einer anderen Szene wieder, sieht sie genauso aus.
6. **Bewegt sich echt:** Füße rutschen nicht, Arme schwingen gegengleich, echtes Tempo (Gehen rund 1 m/s, Radfahren ab 2,5 m/s).
7. **Tut etwas Sinnvolles** und reagiert, wenn vorn etwas Lautes oder Schlimmes passiert.
8. **Taucht nie im Bild auf oder verschwindet.** Sie kommt vom Rand, aus einer Tür oder um eine Ecke.
9. **Richtige Größe und Schatten** über `boden(s)`.
10. **Lenkt nicht ab:** ruhigere Farben als die Hauptfigur, nichts Wichtiges direkt hinter deren Gesicht.

Besetzungsliste der Hafenstadt als Muster:

| Figur | Wer und wohin | Erkennbar an |
|---|---|---|
| Fischer | geht nach der Schicht nach Hause | Mütze, blaue Jacke, graues Haar |
| Frau im roten Mantel | kommt vom Markt | Korb mit Obst, langes dunkles Haar |
| Radfahrer | fährt zur Arbeit | türkise Mütze, gelbe Jacke, Fahrrad |
| Hundebesitzerin | Runde mit dem Hund am Hafen | grüner Pullover, langes blondes Haar, rote Leine |
| Nachbarin | grüßt die Hauptfigur vom Fenster | rotes Oberteil, winkt zurück |

So wird ein Mensch angelegt:

```js
this.mensch(x, 0.38, 1, { oben: 0x5d8f63, hose: 0x3d4258, schuh: 0xa5633f, haut: 0xf0c6a0, haar: 0xc98a45, lang: true }, t);
//          Ort Größe Richtung   Aussehen; dazu möglich: muetze, rock, tasche
```

### Ideen für noch mehr Leben

| Bereich | Ideen |
|---|---|
| Himmel | Drachen, Heißluftballon, Flugzeugstreifen, Regenbogen nach Regen, Sterne und Sternschnuppe |
| Wetter | Pfützen mit Spiegelung, Regentropfen am Fenster, Nebel, Böe, die Hüte mitnimmt, Atemwolken |
| Menschen | Kind mit Luftballon, Marktfrau stapelt Obst, Straßenmusiker, Paar streitet leise, Postbote klingelt, Mann jagt seinem Hut nach |
| Tiere | Möwe klaut ein Brötchen, Katze springt aufs Dach, Eichhörnchen, Schmetterling, Hund bellt die Tauben an |
| Fahrzeuge | Straßenbahn, Lieferwagen mit offener Tür, Fähre legt an, Roller, Kran lädt Kisten |
| Häuser | Licht geht an, jemand lüftet das Bett, Wäsche flattert, Uhr läuft richtig, Tür geht auf und zu |
| Kleinteile | Dampf aus der Tasse, rollender Apfel, Zeitung im Wind, Brunnen, Funken, Seifenblasen |
| Kleine Geschichte | Im Hintergrund läuft eine eigene Mini-Handlung über mehrere Szenen (Katze und Möwe jagen denselben Fisch) |
| Reaktion | Passiert vorn etwas, drehen sich alle um, Tauben fliegen auf, Fenster gehen auf |

**Grundregel:** In jeder Einstellung bewegen sich mindestens drei Ebenen: vorn, Mitte, hinten.

## 12. Rendern

Im Paket gibt es keine Warteschlange: direkt mit `node render/render.mjs …` rendern, nie zwei Renders gleichzeitig. `blatt.py` ruft den Renderer selbst auf.

Kontrollblatt mit mehreren Bildern (Haltung, Gesicht, Ausschnitt; mit `/` getrennt):

```bash
cd muster
python blatt.py test_v1 "stehen,ruhig,ganz/winken,froh,ganz/stehen,wut,kopf"
```

Testfilm, 4 Sekunden:

```bash
cd ..   # Paket-Ordner code/
node render/render.mjs muster --sekunden 4 --param o=film --aus ausgabe/film.mp4
```

## 13. Neue Figur in 8 Schritten

1. Merkmale aufschreiben: Alter, Kopfform, Nase, Haare, Kleidung, mindestens drei Besonderheiten.
2. `figur_muster.js` unter neuem Namen kopieren.
3. `FARBEN` ändern (alle fünf Töne je Material).
4. Kopfumriss `um`, Haare und Ohren ändern. Nicht nur die Frisur tauschen.
5. Körperbau: Schulterbreite im Skelett, Dicken in `rohr()`, Rumpfpunkte.
6. Kleidung: Rumpfform, Kragen, Bund, Taschen, Schuhe.
7. In `probe.js` den Import auf die neue Datei ändern und das Kontrollblatt rendern.
8. Prüfen, Fehler beheben, unter neuer Fassung speichern.

## 14. Prüfliste vor dem Zeigen

- Ellbogen und Knie rund, keine Zacken in der Beuge?
- Ärmel ohne Strich an der Schulter, Bündchen schließt an der Hand?
- Fünf Finger je Hand, Daumen auf der richtigen Seite?
- Arm nicht vor dem Gesicht?
- Haaransatz ohne Band, keine Strähne über der Pupille?
- Jedes Gefühl auch klein am Handy erkennbar?
- Skelett-Test zeigt `OK`?
- Hintergrundfiguren: jede mit Rolle, eigenem Aussehen und Ziel?
- Mindestens drei bewegte Ebenen?
- Kein schwarzer Rand am Bild (Hintergrund größer als der Ausschnitt)?

## 15. Häufige Fehler

| Fehler | Ursache | Lösung |
|---|---|---|
| Schulter sieht aus wie eine Wurst | Kontur des Ärmels liegt auf dem Rumpf | Fläche ohne Kontur darüber, dann eine kleine Falte |
| Ellbogen knickt ins Gesicht | falsche Beugeseite | `knick` umdrehen |
| Ellbogen klappt beim Heben um | Handpunkt gemischt | Gelenkwinkel mischen (Abschnitt 10) |
| Schatten läuft über den Rand | `ref` fehlt | `{ ref }` mitgeben |
| Linie zwischen Hand und Finger | zwei einzelne Formen | alle Vielecke in ein `form()` |
| Linien liegen über anderen Figuren | halbdurchsichtige Teile werden getrennt sortiert | alle Materialien der Welt auf `transparent = true` (siehe `Hafenstadt`) |
| Schwarzer Fleck oder Teil fehlt | Punkt mit drei Werten in `ellipse()` gestreut | `.slice(0, 2)` |
| Kontur wellig | Glied aus Einzelstücken | `rohr()` nehmen |

## 16. Was noch fehlt

- Vorderansicht mit leichter Kopfdrehung ist fertig. Seiten- und Rückansicht gibt es noch nicht.
- Die Hafenstadt ist der erste Ort. Weitere Orte (Innenraum, Wald, Nacht) fehlen noch.
- Hintergrundfiguren sind einfacher gezeichnet als die Hauptfigur und reagieren noch nicht auf sie.
- Stimmen, Ton, ganze Szenen und automatische Qualitätskontrolle sind geplant, aber noch nicht gebaut.
- `geschichte.py` und `regie.py` sind geschrieben, aber noch nicht getestet. Deshalb stehen sie nicht in dieser Anleitung.
