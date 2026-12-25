# Stil-Handbuch „Stil 3 Tusche Plus“

Stand 25.12.2026. Für Alis Anime-Kanal Ani.Verse. Vorbild-Film: „ruffyleben01“ (Ruffys Leben der Reihe nach).

Dieses Handbuch beschreibt den Look so genau, dass ein anderer Chat neue Figuren im gleichen Stil bauen kann. Alles ist aus dem Code und aus Alis Regeln herausgelesen. Jede Zahl stammt aus einer genannten Datei. Was nur vermutet ist, steht als **Vermutung** da und noch einmal gesammelt in Abschnitt 17.

**Pfade:** Alle Pfade beginnen im Paket-Ordner `anime_tusche_plus/`. Der Code liegt in `code/`, die Bilder dieses Handbuchs in `bilder/stil/`. Es gibt keine Pfade auf Alis PC.

| Was | Wo im Paket |
|---|---|
| Zeichner (der Stil selbst) | `code/flach2d/tusche_plus.js`, `tusche2d.js`, `form2d.js`, `stile.js` |
| Vorlage eigene Figur | `code/flach2d/figur_muster.js` |
| Vorbild-Figur (von Ali abgenommen) | `code/flach2d/figur_ruffy_plus.js` |
| Alle anderen Figuren | `code/flach2d/figur_*_plus.js`, Tiere `wesen_plus.js`, Schiffe `schiffe_plus.js`, Dinge `dinge_plus.js` |
| Probe-Ordner je Figur | `code/blaetter/<name>_plus/` (probe.js, blatt.py, pruef_skelett.mjs) |
| Bewegungsbeispiel und Skelett-Test | `code/muster/film.js`, `code/muster/pruef_skelett.mjs` |
| Renderer | `code/render/render.mjs` |

Die Ordnernamen im Paket hat ein anderer Teil des Pakets angelegt. Stimmt ein Pfad nicht, gilt die Übersicht (LIESMICH) des Pakets.

---

# 1. Grundidee und Abgrenzung

- **Flach 2D.** Jede Figur besteht aus flachen Flächen (Vielecken). Es gibt keine 3D-Modelle, kein Licht-Rechnen, keine Texturen, keine Bilder.
- **Alles aus Code.** Eine Figur ist eine JavaScript-Datei. Sie zeichnet sich in jedem Bild neu aus ihrem Skelett. So reißt nichts auf, wenn sie sich bewegt.
- **Three.js, orthografisch.** Die Kamera hat keine Perspektive. 1 Einheit = 1 Pixel bei Bildbreite 1080 und Maßstab 1. Bildformat 1080 × 1920 (hochkant), 30 Bilder je Sekunde.
- **Kein Blender.** Blender wird für diesen Stil nie gebraucht. (Für Alis andere Formate gilt „Blender baut, Three.js rendert“. Für `/anime` gilt das ausdrücklich nicht.)
- **Kein Abpausen.** Nie ein Bild einbinden, nachzeichnen oder als Textur nehmen. Schickt Ali ein Bild, werden nur die Merkmale im Code nachgebaut.
- **Der Look in einem Satz:** dicke schwarze Tuschekontur mit lebendiger Breite, flache kräftige Farben, eine harte Schattenkante mit Schraffur und hellem Rand, Licht immer von links oben.

**Herkunft des Stils (damit alte Namen nicht verwirren):**

| Name | Datei | Was |
|---|---|---|
| Stil 3 Comic | `stile.js` (Eintrag 3), `bau2d.js` | erster Comic-Look, Zoro final_v1 (13.12.) |
| Stil 3 Tusche | `tusche2d.js` | weiche Kurven, Tuschelinien, Formen verschmelzen (23.12.) |
| **Stil 3 Tusche Plus** | `tusche_plus.js` | **aktuell** (24.12.): runde Glieder, Schatten mit Rücklicht, Faltenkeile, Iris in Stufen |

Neue Figuren nur noch mit `tusche_plus.js` bauen. `bau2d.js` und die alten Figuren (`figur_ruffy.js`, `figur_schwertkaempfer.js`, `figur_koch.js`) sind der alte Stand.

<div class="reihe">
<figure><img src="../bilder/stil/01_ruffy_ganz.png" alt="Ruffy ganz"><figcaption>Bild 1 – Ruffy, Pose <code>stehen</code>, Gesicht <code>grinsen</code>. Vorbild für alle Figuren (von Ali abgenommen am 24.12.).</figcaption></figure>
<figure><img src="../bilder/stil/02_ruffy_kopf.png" alt="Ruffy Kopf"><figcaption>Bild 2 – Ruffy, Kopf nah. Kreis-Augen, Narbe unter dem linken Auge (im Bild rechts), Nasenlinie links, Strohhut mit Geflecht.</figcaption></figure>
</div>

---

# 2. Der Stil in Zahlen (Kurzfassung)

| Regel | Wert | Quelle |
|---|---|---|
| Licht | immer von links oben, Richtung `L0 = [-0.80, 0.60]` | `tusche2d.js`, `tusche_plus.js` |
| Tintenfarbe (Kontur) | `0x0d0b10` (fast schwarz, leicht violett) | `TINTE` in `tusche2d.js` |
| Außenkontur Körper | 7 (Standard von `form()`) | `tusche_plus.js` |
| Kontur lebt | zum Licht 0,66-fach, auf der Schattenseite 1,34-fach (bei 7: rund 4,6 bis 9,4) | `konturRing()` |
| Schattenbreite `d` | Rumpf 20–22, Bein 15–20, Arm 14–18, Kopf 14–15, Hand 11–14, Kleinteile 3–8 | Figurdateien |
| Farbtöne je Material | 5: Grundton, Schatten, Rücklicht, Innenlinie, Glanz | `form()` |
| Rücklicht-Saum | 24 % von `d` am Schattenrand | `saum = 0.24` |
| Schraffur | im Schatten zwischen 66 % und 86 % von `d`, schräge Linien, Farbe = Innenlinie | `form()`, `stile.js` |
| Innenlinien | nie schwarz, immer der Ton `l` des Materials, Breite 2,2–4,6 | Figurdateien |
| Faltenkeil | Breite 9–13, dazu feine Linie (20 % der Breite, mindestens 2,4) | `falte()` |
| Glanzstrich | Breite 5–9 im Ton `g`, auf der Lichtseite | Figurdateien |
| Linienenden | laufen spitz aus (Restbreite 12 %) | `tuschestrich()` |
| Maßstab | 850 Pixel je Meter (Ruffy 1,74 m = 1479 Pixel bis zum Scheitel) | Dateiköpfe |
| Hintergrund Probebild | Papier `0xe9e2d0`, Boden `0xcfc6b0`, Schatten-Ellipse schwarz 30 % | `probe.js` |

Alle Breiten gelten in Figur-Einheiten bei Maßstab 1. Wird eine Figur kleiner gezeigt, werden die Linien mit kleiner.

---

# 3. Der Zeichner `TuschePlus` – jede Funktion mit Zahlen

Datei: `code/flach2d/tusche_plus.js` (65 Zeilen). Er erweitert `Tusche` aus `tusche2d.js`.

## 3.1 Licht und Kontur

Das Licht kommt immer aus derselben Richtung. Diese eine Zeile steuert Schatten und Konturbreite:

```js
const L0 = [-0.80, 0.60];                    // Richtung zum Licht: links oben
export const TINTE = 0x0d0b10;               // Farbe aller Konturen
```

Die Kontur ist kein gleich breiter Rand. Sie ist zum Licht dünn und auf der Schattenseite dick (`konturRing` in `tusche2d.js`):

```js
const ww = w * (1 - 0.34 * (m[0] * L0[0] + m[1] * L0[1])) / cos;   // m = Richtung nach außen
```

Bei `w = 7` ist die Linie links oben rund 4,6 breit und rechts unten rund 9,4. Das gibt den Tusche-Eindruck. **Nie eine Kontur mit fester Breite selbst zeichnen.**

Konturbreiten, wie sie in den Figuren stehen (Wert `kontur`):

| Teil | Kontur |
|---|---|
| Körper, Kopf, Rumpf, Arme, Beine, Kleidung groß | 7 (Standard) |
| Hut-Unterseite | 6,5 |
| Ohren, Haare hinten, Sohlen, Bund | 6 |
| Hutkrempe, Hutband, Bündchen | 5–5,5 |
| Finger als Einzelteil | 4,6 |
| Mund (offen) | 4,4 (Nami 3,8) |
| Auge (Kreis-Auge), Knopf | 3,6 |
| Stirnhaare bei schwarzem Haar | 3,4 |
| Ohrring, kleiner Knopf, Träne | 2,6–3,2 |
| Fläche ohne Kontur (Übergang, Ärmel über Schulter) | 0 |

Faustregel: Je kleiner das Teil, desto dünner die Kontur. Große Teile 7, mittlere 5–6, Kleinteile 2,6–4,6.

## 3.2 `form()` – Fläche mit Schatten, Schraffur und Rücklicht

Das ist die wichtigste Funktion. Jede Fläche einer Figur entsteht damit.

```js
form(polys, f, { kontur = 7, d = 15, schraff = true, saum = 0.24 } = {}) {
  const ref = this.flaeche(polys, { farbe: f.r, kontur });          // 1. ganze Form im Rücklicht-Ton + Kontur
  const zug = (k, farbe, o = {}) => { for (const p of polys)
    this._poly(p.map(([x, y]) => [x + L0[0] * d * k, y + L0[1] * d * k]), farbe, { ref, ...o }); };
  zug(saum, f.s);                                                    // 2. Schatten, um 24 % von d zum Licht geschoben
  if (schraff) { zug(0.66, f.l, { muster: 2 }); zug(0.86, f.s); }    // 3. Schraffur zwischen 66 % und 86 %
  zug(1, f.h);                                                       // 4. Grundton, um d zum Licht geschoben
  return ref;
}
```

So entsteht der Schatten: Dieselbe Form wird mehrmals übereinander gemalt, jedes Mal ein Stück weiter zum Licht geschoben. Alles bleibt in der Form (Schablone `ref`). Von der Schattenkante (rechts unten) nach innen sieht man deshalb:

| Abstand von der Schattenkante | Was man sieht | Ton |
|---|---|---|
| 0 bis 0,24 · d | heller Rand (Rücklicht) | `r` |
| 0,24 · d bis 0,66 · d | Schatten | `s` |
| 0,66 · d bis 0,86 · d | Schatten mit Schraffur | `s` + Linien in `l` |
| 0,86 · d bis 1,0 · d | Schatten | `s` |
| ab d | Grundton | `h` |

- `d` ist die Breite des Schattens. Große Formen bekommen ein großes `d` (Rumpf 20–22), kleine ein kleines (Ohr 7, Knopf 3–4).
- `schraff: false` bei kleinen oder sehr dunklen Teilen (Ohr, Sohle, Bund, Knopf, Finger, schwarze Haare).
- Die Schraffur sind schräge Linien, die von links oben nach rechts unten laufen. Sie wird im Bildraster erzeugt: alle 8 Pixel eine Linie von 2,2 Pixeln (`mod(q.x + q.y, 8.0) > 2.2` in `stile.js`). Sie wird also **nicht** kleiner, wenn die Figur kleiner wird.
- Der Stil-Eintrag muss `{ ...STILE[3], _ss: 2 }` sein. `_ss: 2` gleicht aus, dass intern doppelt so groß gerechnet wird. Fehlt es, ist die Schraffur doppelt so fein.

## 3.3 `rohr()` – Arme, Beine, Finger, Schwänze mit runden Gelenken

```js
export function rohr(pts, w, n = 26, rund = 0.34)     // pts = Gelenkpunkte, w = [[t, Radius], …]
// Rückgabe: { polys, an }   an(t, q) = Punkt auf dem Glied: t längs 0..1, q quer −1..1
```

- `pts`: zwei oder mehr Punkte, zum Beispiel Schulter, Ellbogen, Handgelenk.
- `w`: die Dicke entlang der Länge als **Radius** (halbe Breite). `t = 0` ist der Anfang, `t = 1` das Ende.
- `rund`: wie weich das Gelenk gerundet wird. In den Figuren 0,2 (Bein), 0,24–0,36 (Arm).
- Das Ergebnis ist **eine** durchgehende Außenlinie. Schlaufen in der Beuge fallen weg. Darum gibt es keine Zacken am Ellbogen.
- `an(t, q)` liefert Punkte, die mit dem Glied mitwandern. Alle Falten, Muskel-Linien und Glanzstriche so setzen.

Beispiel Ruffys Arm (`figur_ruffy_plus.js`), Radius von der Schulter bis zum Handgelenk:

```js
rohr([a, e, h], [[0, 35], [0.11, 37.5], [0.23, 33], [0.33, 34.5], [0.44, 27], [0.516, 25.5],
                 [0.63, 31], [0.76, 27], [0.93, 18.5], [1, 19]], 28, 0.3)
// Schulter 35 · Bizeps 37,5 · Ellbogen 25,5 · Unterarm-Bauch 31 · Handgelenk 18,5–19
```

## 3.4 `falte()` – Stofffalte als Keil

```js
falte(ref, pts, w, f) {
  this.linie(pts, w, f.s, { ref, a: 0.05, e: 0.3 });                                   // Schattenkeil: vorn spitz, hinten 30 %
  this.linie(pts.map(([x, y]) => [x - w * 0.28, y + w * 0.3]), Math.max(2.4, w * 0.2), f.l, { ref, a: 0.3, e: 0.05 });  // feine Linie daneben
}
```

- Eine Falte ist ein Keil im Schattenton plus eine dünne dunkle Linie, die leicht nach links oben versetzt ist.
- Breite `w`: 9–13 an Rumpf, Ärmel und Hose, 7 an Kinderkleidung.
- Drei Punkte genügen: Start am Rand des Stoffs, Mitte, Ende im Stoff. Falten sitzen dort, wo Stoff knickt: Ellbogen, Achsel, Schritt, Knie, Taille.
- Immer `ref` der Stoff-Form mitgeben, sonst läuft der Keil über den Rand.

## 3.5 `fleck()`, `wurf()`, `linie()`, `clip()`

| Funktion | Zweck | Beispiel |
|---|---|---|
| `fleck(ref, pts, farbe)` | weich gerundeter Formschatten oder Glanzfläche innerhalb einer Form | Haarschatten auf der Stirn, Schatten unter dem Pulli, Glanzband im Haar |
| `wurf(ref, polys, farbe, dx = 9, dy = -13)` | Schlagschatten: dieselbe Form um 9 nach rechts und 13 nach unten versetzt | Schatten eines Teils auf dem Teil darunter |
| `linie(pts, w, farbe, { ref, a, e })` | Tuschelinie durch Punkte, Enden laufen aus (`a`, `e` = Restbreite am Anfang/Ende, Standard 0,12) | Muskeln, Nähte, Glanzstriche, Brauen |
| `clip(ref, pts, farbe, { muster, alpha })` | beliebiges Vieleck, auf eine Form begrenzt | Pupille im Auge, Nagel am Finger |
| `flaeche(polys, { farbe, kontur })` | einfarbige Fläche ohne Schatten | Augenweiß, Mundhöhle, Rückseite der Weste |
| `kurve(pts)` | macht aus wenigen Punkten eine weiche Form; `[x, y, 1]` = harte Ecke | jeder Umriss |

Eine Naht oder ein Saum ist eine Linie mit voller Breite an beiden Enden: `{ a: 1, e: 1 }` (im Code oft `voll`), Breite 2,2–3, Farbe = Schatten- oder Linienton des Stoffs.

## 3.6 `auge()` – Auge mit Iris in drei Stufen

Siehe Abschnitt 8.3. Kurz: Augenweiß ohne Kontur, Iris aus drei Tönen (Rand, Grundton, heller Bogen unten), Pupille, Lidschatten, zwei Lichtpunkte, Wimpernkeil oben.

<div class="reihe">
<figure><img src="../bilder/stil/21_detail_arm_muster.png" alt="Arm der Musterfigur"><figcaption>Bild 21 – Musterfigur, Arm beim Winken. Runder Ellbogen (<code>rohr</code>), Faltenkeile am Ellbogen, heller Rand am Schatten, Ärmel ohne Strich an der Schulter, Bündchen.</figcaption></figure>
<figure><img src="../bilder/stil/20_detail_falten_ruffy.png" alt="Falten bei Ruffy"><figcaption>Bild 20 – Ruffy, Rumpf. Faltenkeile in Weste und Hose, Nähte, Knöpfe mit Glanzpunkt, Schraffur im Schatten, Muskel-Linien in Hautbraun statt Schwarz.</figcaption></figure>
</div>

---

# 4. Farben

## 4.1 Der Farbsatz: immer fünf Töne

Jedes Material bekommt fünf Töne. Nie nur eine Farbe angeben.

```js
haut: { h: 0xe9b88e,   // Grundton
        s: 0xc07f58,   // Schatten: wärmer und dunkler
        r: 0xdba27c,   // Rücklicht: heller Rand an der Schattenkante, liegt zwischen h und s
        l: 0x7f452c,   // Innenlinien (nie Schwarz)
        g: 0xfbdcb8 }  // Glanz
```

**Schnellformel** (aus `satz()` in `wesen_plus.js` und `hilf_mensch_plus.js`), wenn nur ein Grundton bekannt ist:

```js
s = h × 0,5, dann 8 % in Richtung 0x2c2650 (dunkles Blauviolett)
r = h × 0,8
l = h × 0,2
g = h, zur Hälfte mit Weiß gemischt
```

Bei Haut und wichtigen Kleidern werden die Töne von Hand gewählt (wärmer). Die Schnellformel ist für Nebenteile, Tiere, Schiffe und Dinge.

**Dunkle Teile (schwarze Hose, Stiefel, schwarzes Haar):** Sie werden nie eine schwarze Fläche. Der Grundton ist dunkel, aber Rücklicht, Linien und Glanz sind hell und bläulich. So bleibt die Form lesbar.

```js
stiefel: { h: 0x1d1d22, s: 0x0c0c10, r: 0x50536a, l: 0x6b6e84, g: 0x8185a0 }   // Zoro
haar:    { h: 0x17161d, s: 0x0b0a0f, r: 0x3a3d58, l: 0x565b78, g: 0x565b78 }   // Ruffy, schwarz
```

**Weiße Teile (Hemd, Shirt, Umschlag):** Der Grundton ist gebrochenes Weiß, der Schatten kühles Blaugrau.

```js
shirt: { h: 0xfbfbf6, s: 0xb9c3d6, r: 0xdde3ee, l: 0x6c7a96, g: 0xffffff }   // Nami
hemd:  { h: 0xf4f1ea, s: 0xb7b4c6, r: 0xd6d3dc, l: 0x8f8ca2, g: 0xffffff }   // Zoro
```

## 4.2 Hauttöne mit Hex-Werten (aus den Figurdateien)

| Figur | Grundton | Schatten | Rücklicht | Linie | Glanz |
|---|---|---|---|---|---|
| Musterfigur | `e9b88e` | `c07f58` | `dba27c` | `7f452c` | `fbdcb8` |
| Ruffy (alle Alter) | `f3c69c` | `cf8e63` | `e2aa80` | `8a4a2c` | `fde2c4` |
| Zoro | `f0c29a` | `c98a60` | `dfa67c` | `8a4a2c` | `fde0c2` |
| Nami | `f7d0ac` | `d69a72` | `e8b48c` | `9a5636` | `ffe8d0` |
| Sanji | `f3c9a4` | `cf9068` | – | `8a4a2c` | `fde4c8` |
| Lysop (dunkler) | `d6a274` | `a86c44` | – | `6e3c22` | `f0c79c` |
| Shanks | `f0c296` | `c88a60` | – | `8a4a2c` | `fde0c0` |
| Robin | `f2cba6` | `d3996e` | – | `96543a` | `ffe6cc` |
| Ace | `e8b787` | `c08052` | – | `7a3f24` | `f7d9b8` |
| Garp (älter) | `eab68c` | `c08058` | – | `7e4428` | `fad8b8` |
| Kaido | `dcae88` | `a87a58` | `c49670` | `5e3624` | `f2cfae` |
| Kaya (blass) | `f6dcc8` | `d9a98c` | – | `946048` | `fff0e2` |
| Buggy (Schminke) | `f6e9de` | `d2b2a6` | – | `8a5a58` | `ffffff` |
| Arlong (Fischmensch) | `70bde8` | `3d86bb` | – | `1d4a78` | `c6efff` |
| Jinbe (Fischmensch) | `4f86c9` | `2d5a9c` | – | `1b3a72` | `a6cbf0` |
| Moria (grau-lila) | `d8cdd9` | `a392ad` | – | `5c4870` | `f5eef5` |

„–“ heißt: Der Rücklicht-Ton steht in der Datei beim Farbsatz `C.haut`, nicht in der Tabelle `F`. Dort nachsehen.

**Regeln für neue Haut:**

- Grundton warm und hell. Der Bereich der menschlichen Figuren liegt zwischen `d6a274` (dunkler) und `f7d3b4` (sehr hell).
- Schatten warmbraun, nie grau. Gegenüber dem Grundton fällt Rot wenig (rund 15 %), Grün mehr (rund 28 %), Blau am meisten (rund 37 %). Gerechnet an Ruffy: `f3c69c` → `cf8e63`.
- Innenlinie ein dunkles Rotbraun (`8a4a2c` bei fast allen). Nie Schwarz für Muskeln und Falten in der Haut.
- Glanz fast weiß mit Wärme (`fde2c4`).
- Jede Figur bekommt einen eigenen Hautton. Zwei Figuren nebeneinander sollen sich auch im Hautton unterscheiden.
- Hinweis: Die Befehlsdatei nennt als alten Richtwert `#E8B48A` bis `#F0C6A0`. Die abgenommenen Figuren sind etwas heller. Im Zweifel gelten die Werte der Tabelle.

## 4.3 Feste Farben, die überall gleich sind

| Was | Farbe |
|---|---|
| Kontur (Tinte) | `0d0b10` |
| Zähne | `fbfaf5` |
| Mundhöhle | `5c1018` |
| Zunge | `d9605e` |
| Fingernagel | `fbdcc4` (Nami `fde0d0`) |
| Träne | `bfe4fb` |
| Augenweiß | `fffdf8` (Kreis-Auge), `fffcf4` (Iris-Auge) |
| Lidschatten im Augenweiß | `cfd3e4` (Kreis-Auge), `2a1c30` mit 32 % Deckkraft (Iris-Auge) |
| Trennlinien der Zähne | `aaa7b2`, Mittellinie `8d8a96` |
| Schraffur im Kinnschatten | `3a1a18` |
| Gold (Knopf, Schmuck) | `f3c93c`, Schatten `a8761c`, Glanz `fff0a0` |

---

# 5. Koordinaten, Maßstab und Proportionen

## 5.1 Koordinaten

- Der Boden ist `y = 0`. Nach oben wird `y` größer. Die Mitte der Figur liegt bei `x = 0`.
- `L` ist die Seite mit positivem `x`. Das ist **im Bild rechts** und die **linke** Körperseite der Figur. `R` ist die andere Seite.
- Steht im Dateikopf „Narbe unter dem LINKEN Auge (Bild rechts)“, ist die Körperseite der Figur gemeint.
- Winkel sind Bogenmaß. 0 heißt: Arm oder Bein hängt gerade nach unten.
- Die Figur wird mit `x`, `y`, `massstab` in die Szene gestellt. Standard im Probebild: `x = 540`, `y = 230`.

## 5.2 Maßstab

**850 Pixel je Meter.** Ruffy ist 1,74 m groß und misst 1479 Pixel vom Boden bis zum Scheitel (ohne Hut). Jede Figur wird in ihrer echten Größe im selben Maßstab gebaut. Alle Füße stehen auf derselben Bodenhöhe.

## 5.3 Maße der Vorbild-Figuren (Figur-Einheiten bei Maßstab 1)

| Figur | Größe | Scheitel | Schultergelenk x / y | Oberarm / Unterarm | Ober- / Unterschenkel | Knöchelhöhe | Kopf (Kinn bis Scheitel) | Kopf zu Körper |
|---|---|---|---|---|---|---|---|---|
| Musterfigur | – | 1442 | ±112 / 1130 | 210 / 202 | 358 / 344 | 80 | 222 | 1 : 6,5 |
| Ruffy | 1,74 m | 1479 | ±134 / 1142 | 220 / 206 | 364 / 348 | 70 | 253 | 1 : 5,8 |
| Zoro | 1,78 m | 1512 | ±156 / 1172 | 228 / 212 | 372 / 356 | 70 | 254 | 1 : 6,0 |
| Nami | 1,70 m | 1445 | ±104 / 1134 | 205 / 192 | 360 / 350 | 70 | 249 | 1 : 5,8 |
| Shanks | 1,99 m | rund 1660 | ±170 / 1322 | 250 / 232 | 406 / 394 | 84 | 251 | 1 : 6,6 |
| Ruffy als Kind (7 Jahre) | 1,15 m | 980 | ±80 / 686 | 142 / 132 | 160 / 160 | 52 | 246 | 1 : 4 |
| Chopper | 0,9 m mit Hut | 765 (Hutspitze) | eigenes Skelett | 80 / 75 | 70 / 65 | 30 | riesig | – |

Was man daran sieht:

- **Der Kopf ist bei allen fast gleich groß (222 bis 254).** Größere Menschen bekommen längere Beine und einen längeren Rumpf, keinen größeren Kopf.
- **Erwachsene:** Kopf rund 1/6 der Körperhöhe (gemessen 1 : 5,8 bis 1 : 6,6). Kein Chibi. Die Befehlsdatei nennt „ca. 1/7“ als alten Richtwert von Zoro final_v1. Die abgenommenen Tusche-Plus-Figuren haben größere Köpfe. Für neue Figuren die gemessenen Werte nehmen.
- **Männer breit, Frauen schmal:** Schultergelenk bei Zoro ±156, Ruffy ±134, Nami ±104.
- **Beine:** Ober- und Unterschenkel sind fast gleich lang (Verhältnis rund 1,04 : 1). Der Oberarm ist rund 7 % länger als der Unterarm.
- **Sehr breiter Körper:** Kopf rund 7 % größer zeichnen (Regel aus der Befehlsdatei), sonst wirkt er zu klein.

## 5.4 Kinder sind keine geschrumpften Erwachsenen

Aus `figur_ruffykind_plus.js` (von Ali abgenommen):

| Merkmal | Kind | Erwachsener (Ruffy) |
|---|---|---|
| Kopf zu Körper | 1 : 4 | 1 : 5,8 |
| Kopfgröße absolut | 246 (fast wie der Erwachsene) | 253 |
| Beine (Ober- + Unterschenkel) | 320 | 712 |
| Arme | 274 | 426 |
| Hals | fast keiner, Kopf sitzt auf den Schultern | deutlich |
| Hände, Füße | Faktor 0,74 und 0,76 | 1 |
| Rumpf | kurz und rund, keine Muskel-Linien | Muskeln |
| Gesicht | Pausbacken (rosa Fläche `f2ac91`, Ellipse 19 × 12,5, kleiner Lichtfleck), kleines Kinn, Stupsnase, große Augen | Wangenstriche, längeres Kinn |
| Falten im Stoff | wenige und klein (Breite 7) | viele (Breite 9–13) |

**Regel:** Für ein Kind immer ein eigenes Skelett mit eigenen Knochenlängen anlegen. Nie `massstab` kleiner stellen. Nie ein verletztes Kind zeigen.

<div class="reihe">
<figure><img src="../bilder/stil/08_kind_vergleich.png" alt="Kind neben Erwachsenem"><figcaption>Bild 8 – Ruffy als Kind (7 Jahre, 980 hoch) neben Ruffy als Erwachsenem (1479), gleicher Maßstab. Der Kopf ist fast gleich groß, der Körper ist ein anderer.</figcaption></figure>
<figure><img src="../bilder/stil/09_kind_jubeln.png" alt="Kind jubelt"><figcaption>Bild 9 – Ruffy als Kind, Pose <code>jubeln</code>. Kurze weiche Arme ohne Muskeln, Pausbacken, T-Shirt und Ärmel als eine Form.</figcaption></figure>
</div>

## 5.5 Riesen, Tiere, Schiffe

- **Riesen** werden in echter Größe gebaut. Im Dateikopf steht ein empfohlener Film-Maßstab, damit sie mit Ruffy ins Hochformat passen. Beispiel Kaido: 7,10 m = rund 6035 Pixel, Film-Maßstab 0,36.
- **Tiere und Monster** (`wesen_plus.js`) haben kein Menschen-Skelett. Rumpf und Hals sind `rohr()`-Ketten, Köpfe und Beine eigene Formen. Bedient werden sie nur über `fig.zustand` (Maul, Schritt, Schwanz).
- **Schiffe** (`schiffe_plus.js`) sind mit Rumpflänge 2600–3400 gebaut, Film-Maßstab 0,30. **Wichtig:** Ihre Strichstärken sind für diesen Maßstab ausgelegt: Außenkontur 20, mittlere Linien 13, feine 7 (`KO = 20, KM = 13, KF = 7`). Bei 0,30 ergibt das wieder rund 6, 4 und 2.
- **Regel daraus:** Wird etwas immer stark verkleinert gezeigt, die Linien beim Bauen um den Kehrwert dicker machen. Sonst wirkt es neben den Figuren zu fein.

<div class="reihe">
<figure><img src="../bilder/stil/11_riese_vergleich_kaido.png" alt="Kaido neben Ruffy"><figcaption>Bild 11 – Riese: Kaido (7,10 m) neben Ruffy (1,74 m), beide im selben Maßstab 0,3.</figcaption></figure>
<figure><img src="../bilder/stil/12_tiger.png" alt="Tiger"><figcaption>Bild 12 – Tier: Tiger aus <code>wesen_plus.js</code>, Maßstab 0,4. Eigener Körperbau, derselbe Zeichenstil.</figcaption></figure>
</div>

---

# 6. Skelett und Gelenkgrenzen

## 6.1 Knochen

Jeder Knochen hat einen Namen, einen Elternknochen und einen Ruhepunkt (Figur-Koordinaten). Dreht sich ein Knochen, gehen alle Kinder mit.

```js
// figur_ruffy_plus.js
kn('becken', null, [0, 800]); kn('bauch', 'becken', [0, 890]); kn('brust', 'bauch', [0, 1010]);
kn('hals', 'brust', [0, 1180]); kn('kopf', 'hals', [0, 1226]);
for (const s of [-1, 1]) { const X = s > 0 ? 'L' : 'R';
  kn('oberarm_' + X, 'brust', [s * 134, 1142]); kn('unterarm_' + X, 'oberarm_' + X, [s * 134, 922]);
  kn('hand_' + X, 'unterarm_' + X, [s * 134, 716]);
  kn('oberschenkel_' + X, 'becken', [s * 50, 782]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 50, 418]);
  kn('fuss_' + X, 'unterschenkel_' + X, [s * 50, 70]); }
```

| Knochen | Eltern | Bedeutung des Punkts |
|---|---|---|
| `becken` | – | Wurzel. Verschieben = ganze Figur verschieben (Gewicht verlagern, in die Knie gehen) |
| `bauch` | becken | Taille (fehlt bei der Musterfigur, dort nur becken → brust) |
| `brust` | bauch | Brustkorb, trägt die Arme und den Hals |
| `hals`, `kopf` | brust, hals | Halsansatz, Kinn-Punkt des Kopfs |
| `oberarm_L/R` | brust | Schultergelenk |
| `unterarm_L/R` | oberarm | Ellbogen |
| `hand_L/R` | unterarm | Handgelenk |
| `oberschenkel_L/R` | becken | Hüftgelenk |
| `unterschenkel_L/R` | oberschenkel | Knie |
| `fuss_L/R` | unterschenkel | Knöchel (steht 52–84 über dem Boden) |

Der Kopf hat seinen Ursprung am **Kinn**. Alle Kopf-Koordinaten zählen vom Kinn nach oben (Augen bei rund 100–118, Scheitel bei rund 230).

## 6.2 Gelenkgrenzen wie beim Menschen

Vor jedem Zeichnen werden alle Winkel begrenzt (`begrenze()`). Der Wert gilt gegenüber dem Elternknochen, in beide Richtungen.

```js
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6,
                         hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };   // Ruffy und alle Film-Figuren
```

| Gelenk | Bogenmaß | Grad |
|---|---|---|
| Bauch gegen Becken | 0,4 | 23° |
| Brust gegen Bauch | 0,45 | 26° (Musterfigur ohne Bauch: 0,6 = 34°) |
| Hals | 0,4 | 23° |
| Kopf | 0,5 | 29° |
| Schulter (Oberarm) | 3,1 | 178° |
| Ellbogen (Unterarm) | 2,6 | 149° |
| Handgelenk | 1,2 | 69° (in Posen auf 1,05 = 60° begrenzt, Hilfsfunktion `sanft`) |
| Hüfte (Oberschenkel) | 1,9 | 109° |
| Knie (Unterschenkel) | 2,5 | 143° |
| Fuß | 0,9 | 52° |

## 6.3 Skelett-Test

Vor jedem Rendern läuft der Test ohne Bild (`pruef_skelett.mjs` im Probe-Ordner der Figur). Er geht alle Posen mit allen Gesichtern durch und meldet:

- Knochenlänge stimmt nicht (mehr als 0,5 Abweichung)
- Schulter liegt auf der falschen Seite der Brust
- Fuß steht nicht auf dem Boden (mehr als 3 Abweichung von der Knöchelhöhe)
- Gelenk steht am Anschlag
- kaputte Form (weniger als 3 Punkte oder eine Zahl ist keine Zahl)

Erst rendern, wenn `OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung` erscheint. Posen, in denen die Füße absichtlich nicht am Boden sind (Sprung, Knien), stehen in `POSEN_LUFT` oder `FUSS_FREI`.

## 6.4 Wie Haut am Skelett hängt

- **Arme, Beine:** Die Gelenkpunkte kommen aus dem Skelett, `rohr()` legt die Haut darum.
- **Rumpf:** Punkte werden weich zwischen Becken, Bauch und Brust gemischt (`rumpf(p)`, in der Musterfigur `ru(p)`). Unter `y ≈ 830` folgt ein Punkt dem Becken, über `y ≈ 1020` der Brust, dazwischen dem Bauch. Darum knickt der Rumpf nicht, sondern biegt sich.
- **Kopf:** `P([u, v])` klebt fest am Kopf (Umriss, Ohren). `G([u, v])` liegt auf einer gedachten Kugel und wandert mit `zustand.dreh` zur Seite (Augen, Nase, Mund). `H([u, v])` ist für Haare und Hut. Sinnvoller Bereich für `dreh`: −0,5 bis 0,5.

---

# 7. Körper

## 7.1 Körperbau nach Alis Regeln

- **Athletische V-Form** bei Kämpfern: breite Schultern, schmale Taille, dicker Hals mit Trapezmuskel.
- **Schultern:** Der Trapez fällt schräg in den Deltamuskel. Keine aufgesetzten Kugeln, kein Buckel oben, kein Konturstrich zwischen Brust und Schulter. Dort steht nur eine dünne Muskelfurche.
- **Bizeps:** rund, nie eckig. Der Delta läuft keilförmig zwischen Bizeps und Trizeps aus. Die Außenlinie Schulter → Bizeps → Ellbogen ist eine flüssige S-Kurve.
- **Unterarme:** breit nur am Muskelbauch nahe dem Ellbogen, zum Handgelenk schmal. Sehnen nur angedeutet.
- **Brust und Bauch:** Brustmuskel mit Unterkante, Bauchmuskeln als kurze Querstriche, Mittellinie, Nabel.
- **Gelenke:** keine schwarze Fuge an Ellbogen oder Schulter. Kontur nur außen.
- **Unter Kleidung** zeichnen sich Muskeln im Stoff ab (Wölbung, Falten). Zoro: Der Brustmuskel ist im Hemd als Faltenkeil der Breite 9 gezeichnet.

## 7.2 So steht es im Code (Ruffy, nackter Oberkörper)

```js
const r = T.form([kurve(R([...h, ...sp(h, -1).reverse()]))], C.haut, { d: 20 });   // Rumpf-Haut als eine Form
m([[14, 1172], [44, 1168], [84, 1180], [112, 1176]], 4);          // Schlüsselbein
m([[6, 1078], [34, 1062 - at], [74, 1066 - at], [106, 1092]], 4.6);   // Brustmuskel (at = Atmen)
m([[13, 1010], [36, 1007]], 3); m([[13, 962], [34, 960]], 3); m([[11, 916], [30, 914]], 2.8);   // Bauchmuskeln
l([[0, 1164], [1, 1110], [0, 1080]], 3.4);                         // Mittellinie
l([[-66, 1140], [-52, 1146], [-34, 1142]], 7, F.hautH);            // Glanz auf der Lichtseite
```

| Linie in der Haut | Breite | Ton |
|---|---|---|
| Brustmuskel | 4,6 | `l` (Hautbraun) |
| Schlüsselbein | 4 | `l` |
| Deltamuskel, Bizeps, Knie | 3,4–3,6 | `l` |
| Bauchmuskeln, Halsmuskel, Wade | 2,8–3 | `l` |
| Sehnen, Schienbein, Fingerknöchel | 2,2–2,6 | `l` |
| Glanz auf Schulter und Brust | 6–7 | `g` |

**Kinnschatten auf dem Hals:** Die Kopfform wird als Schatten auf den Hals gelegt, in drei Lagen: Schatten, Schraffur (`3a1a18`, 12 tiefer), wieder Schatten (26 tiefer).

**Atmen:** `zustand.atem` (0 bis 1) hebt die Brust um rund 5 und macht den Brustkorb breiter.

## 7.3 Arme

- Arm und Handfläche sind **eine Form** (kein Strich am Handgelenk).
- Dicke: siehe `rohr()`-Beispiel in 3.3. Frauen dünner: Nami Radius 27 an der Schulter bis 15 am Handgelenk. Im Pulli (Musterfigur): 50 bis 31.
- **Schulterstück:** Bei ärmelloser oder kurzärmliger Kleidung liegt ein Stück Stoff über dem Armansatz (`schulterStueck` bei Ruffy). So wirkt die Schulter nie wie eine aufgesteckte Kugel.
- **Ärmel ohne Strich:** Beim langen Ärmel wird nach dem Arm eine Fläche **ohne Kontur** im Stoff-Grundton über die Naht gelegt, dann eine kleine Falte (Breite 9). So steht in der Musterfigur:

```js
T._poly(kurve([[44, 1150], [80, 1167], [112, 1166], [128, 1130], [104, 1082], [66, 1066], [42, 1100]]
  .map(([u, w]) => an('brust', [s * u, w]))), F.pulli.h);   // Ärmel geht ohne Strich in die Schulter über
```

- **Armlage:** `zustand.arm.L/R` sagt, wann der Arm gezeichnet wird: `'hinter'` (vor dem Körper, hinter dem Kopf; Standard), `'vor'` (vor dem Kopf, zum Beispiel Hand am Hut), `'ganz_hinten'` (hinter dem Körper).

## 7.4 Beine und Füße

- Bein als `rohr()` durch Hüfte, Knie, Knöchel. Ruffy (nackt): Radius 58 oben, 34,5 am Knie, 39 an der Wade, 19 am Knöchel. Nami: 55 bis 18. Hose (Musterfigur): 66 bis 40. Zoro (Hose): 70 bis 24.
- Bein und Fuß sind eine Form (`T.form([...bn.polys, fuss], C.haut, { d: 15 })`).
- Der Fuß zeigt nach außen. `zustand.fuss.L/R = 1` oder `-1` dreht ihn um.
- Zehen als kurze Bogenlinien (Breite 3), der große Zeh bekommt einen Nagel.
- **Welches Bein vorn liegt:** `zustand.bein.L/R`. Die größere Zahl wird später gezeichnet und liegt vorn.

---

# 8. Kopf und Gesicht

## 8.1 Kopfform

Der Umriss ist eine halbe Linie vom Kinn bis zum Scheitel. Sie wird gespiegelt und mit `kurve()` weich gemacht.

```js
// Ruffy: rundes Gesicht
const um = [[0, -4 - kf], [26, -kf * 0.95], [54, 20 - kf * 0.6], [77, 54], [88, 96], [89, 140], [82, 190], [50, 222], [0, 230]];
// Zoro: kantiger Kiefer, V-förmig zum schmalen Kinn
const um = [[0, -4 - kf], [15, -3 - kf], [35, 6 - kf * 0.8], [57, 31 - kf * 0.4], [70, 58], [78, 100], [81, 145], [78, 192], [50, 228], [0, 236]];
// Nami: weiches Gesicht, schmales Kinn
const um = [[0, -3 - kf], [18, 0 - kf * 0.95], [42, 20 - kf * 0.6], [62, 54], [75, 98], [79, 146], [75, 192], [48, 224], [0, 232]];
// Kind: Pausbacken (bk = Backen aufblasen)
const um = [[0, -kf], [30, 3 - kf * 0.95], [60, 17 - kf * 0.6], [84 + bk, 46], [94 + bk, 90], [93, 140], [85, 190], [52, 224], [0, 232]];
```

- `kf` ist der Kiefer. Öffnet sich der Mund, wandert das Kinn nach unten (`mundAuf × 14` plus ein fester Wert je Mundform, 6 bis 20).
- Dazu die Kopfgröße `KG`: Ruffy 1,10, Zoro/Nami/Kind 1,06, Shanks/Lysop 1,04, Sanji 0,97.
- **Alis Regeln:** Kiefer kantig, aber V-förmig zum schmaleren Kinn. Nie gleich breit wie ein Kasten. Gesicht nicht zu lang: Nase, Mund und Kinn liegen kompakt. Die Seitenkontur läuft ohne Knick vom Kinn bis in die Haare. Das Ohr sitzt außen daran.
- **Jede Figur braucht eine eigene Kopfform.** Nicht nur die Frisur tauschen. Dazu mindestens drei menschliche Merkmale (Narbe, Sommersprossen, Falten, Bartschatten, Grübchen, Brille).
- **Ohren:** je eine eigene Form, Kontur 6, `d: 7`, ohne Schraffur, innen eine Linie (Breite 3). Lage ungefähr `u` 76–104, `v` 84–138.
- Kopf-Fläche: `form(…, C.haut, { d: 15 })` (Musterfigur 14).

## 8.2 Zwei Augen-Arten

Im Stil gibt es zwei Arten. Beide sind erlaubt. Welche, hängt von der Figur ab.

**A. Kreis-Auge** (Ruffy, Ruffy als Kind; Alis Wahl vom 18.12. für Ruffy):

| Teil | Wert |
|---|---|
| Lage | `cx = ±37`, `cy = 110` (Kopf-Koordinaten) |
| Größe | Radius 24,5 breit, 26 hoch (Gesicht „Schreck“: Höhe × 1,12) |
| Augenweiß | `fffdf8`, Kontur 3,6 |
| Lidschatten im Weiß | `cfd3e4`, oberer Rand |
| Pupille | schwarzer Punkt, Radius 8,6 × `pupille` (Wut 0,85, Schreck 0,55) |
| Lichtpunkt | weiß, Radius 27 % der Pupille, links oben in der Pupille |
| Lidstrich | Breite 7, obere Hälfte des Kreises |
| Braue | Breite 9, Haarfarbe, außen spitz |
| Wut | das Lid schneidet den Kreis innen schräg ab (`zorn` über 0) |
| Lachen | Auge wird ein Bogen nach oben (Breite 6,5); Blinzeln ein Bogen nach unten |

**B. Iris-Auge** (`T.auge()`; Musterfigur, Shanks, alle Figuren aus den Baukästen, Nami mit eigener Fassung):

```js
k(0, 0, 13.6, 16.4, iris[0]);    // Rand der Iris, dunkel
k(0, 0, 11.6, 14.4, iris[1]);    // Grundton
k(0, -5.4, 9.4, 8.2, iris[2]);   // heller Bogen unten
k(0, 0, 5.4, 7, 0x0c0a10);       // Pupille
// Lidschatten 0x2a1c30 mit 32 % über die obere Hälfte
k(-4.6, 6, 4, 4.8, 0xffffff);    // großes Licht, links oben
k(5, -7, 2, 2.4, 0xffffff);      // kleines Licht, rechts unten
// darüber der Wimpernkeil in Tinte, außen breiter und bis x = 39 ausgezogen
// untere Lidlinie 2,8 und Lidfalte 2,6 im Haut-Linienton
```

| Iris | Rand | Grundton | Licht unten |
|---|---|---|---|
| Musterfigur (türkis) | `173a4a` | `2f8296` | `8fdcd8` |
| Braun (Shanks, Baukasten-Standard) | `1c1210` | `4a2f22` | `8a5e44` |
| Nami (hellbraun) | `4a2410` | `9a5426` | `d9955a` |
| Kaido | `1a1210` | `4a2a1c` | `8a5a38` |

- Augengröße über einen Faktor: Nami 1,27 (große Augen, dazu einzelne Wimpern außen), Zoro 0,92 (schmal, hart, Lidstrich 7), Shanks und Baukasten 0,8.
- Ist das Auge fast zu (`offen` unter 0,08–0,1), wird nur ein Bogen gezeichnet (Breite 6–6,5).
- **Alis Regeln:** Brauen dünn und schwarz, außer die Figur verlangt es anders. Augen mit kräftigem Lidstrich. Mimik deutlich. Jede Figur blinzelt.

<div class="reihe">
<figure><img src="../bilder/stil/18_detail_auge_nami.png" alt="Auge Nami"><figcaption>Bild 18 – Nami, Gesicht nah: Iris-Augen (Faktor 1,27). Drei Iris-Stufen, Pupille, zwei Lichter, Lidschatten, Wimpernkeil, feine Braue.</figcaption></figure>
<figure><img src="../bilder/stil/19_detail_auge_shanks.png" alt="Auge Shanks"><figcaption>Bild 19 – Shanks, Kopf nah (ohne Hut): Iris-Augen aus <code>T.auge</code> (Faktor 0,8), drei Narben über dem linken Auge (im Bild rechts), Bartstoppeln.</figcaption></figure>
</div>

## 8.3 Mund

Eine Mundform ist eine kleine Tabelle. `o` ist die Oberkante von links nach rechts, `u` die Unterkante von rechts nach links. Koordinaten zählen vom Kinn.

```js
grinsen: { o: [[-64, 66, 1], [-34, 52], [0, 48], [34, 52], [64, 66, 1]], u: [[50, 34], [26, 17], [0, 12], [-26, 17], [-50, 34]], zahn: 'ganz' },
lachen:  { o: […], u: […], zahn: 'oben', kiefer: 16 },
zu:      { linie: [[-34, 50], [-16, 44], [6, 43], [30, 48]] },      // geschlossener Mund = eine Linie, Breite 5
```

- `zahn: 'ganz'`: der ganze Mund ist Zahnreihe (Grinsen, Wut). Trennlinien Breite 2,2, Mittellinie Breite 3.
- `zahn: 'oben'`: obere Zahnreihe, darunter Mundhöhle und Zunge (Lachen, Schrei).
- `kiefer`: so weit geht das Kinn mit nach unten.
- Kontur des offenen Munds 4,4 (Nami 3,8).
- **Sprechen:** `fig.mund(0…1)` senkt die Unterkante um bis zu 24 (Nami 18, Baukasten 20). Ein Strich-Mund wird ab 0,06 zur kleinen offenen Form `klein`.
- Bei Grinsen und Lachen kommen Lachfalten neben den Mundwinkeln dazu (Breite 4,2), unter dem Mund eine kurze Kinnfalte (Breite 3, Hautton).

**Gesichter** sind fertige Zusammenstellungen:

```js
grinsen: { mund: 'grinsen', auge: 'kreis', zorn: 0,    hoch: 0,    pupille: 1 },
wut:     { mund: 'wut',     auge: 'kreis', zorn: 1.25, hoch: -0.4, pupille: 0.85 },
traurig: { mund: 'traurig', auge: 'kreis', zorn: -1,   hoch: 0.3,  pupille: 1.1, traenen: 1 },
schreck: { mund: 'schreck', auge: 'weit',  zorn: -0.4, hoch: 1,    pupille: 0.55 },
```

`zorn` über 0 zieht die Brauen innen herunter (wütend), unter 0 innen hoch (traurig). `hoch` hebt oder senkt die ganze Braue (× 12).

Pflicht je Menschenfigur: das Standard-Gesicht der Figur, dazu `neutral`, `ernst`, `wut`, `traurig`, `schreck`, `lachen`. Bösewichte zusätzlich `hohn`.

## 8.4 Nase, Wangen, Merkmale

| Figur | Nase |
|---|---|
| Ruffy | nur eine Tintenlinie (Breite 4,6) auf der linken Bildseite |
| Zoro | gerade, kantige Linie (4,4) plus kleiner Nasenschatten |
| Musterfigur | Schattenfleck plus kurze Linie (3,6) im Haut-Linienton |
| Kind | kleine Stupsnase (Breite 4) |

- Wangenstriche bei Ruffy: drei kurze Striche je Seite, Breite 2,6, Farbe `c9694c`.
- Erkennungsmerkmale müssen klar sichtbar sein. Ruffys Narbe: eine Querlinie (3,8) mit zwei Stichen (3,4).
- **Haarschatten oder Hutschatten auf der Stirn:** ein `fleck` im Haut-Schattenton über die obere Stirn.

<div class="reihe">
<figure><img src="../bilder/stil/03_ruffy_kopf_wut.png" alt="Ruffy wütend"><figcaption>Bild 3 – Ruffy, Gesicht <code>wut</code>. Das Lid schneidet das Kreis-Auge schräg ab, die Brauen gehen innen herunter, der Mund zeigt die Zahnreihe.</figcaption></figure>
<figure><img src="../bilder/stil/23_detail_kopf_zoro.png" alt="Zoro Kopf"><figcaption>Bild 23 – Zoro, Kopf nah. Kantiger V-Kiefer, schmale Augen, Stachelhaare mit Glanzbogen, drei Ohrringe mit Ring durchs Ohrläppchen.</figcaption></figure>
</div>

---

# 9. Haare

- Haare bestehen aus **Strähnen**. Eine Strähne ist `locke(b, t, w, k)`: Ansatz `b`, Spitze `t`, Breite `w` am Ansatz, Biegung `k` (Anteil der Länge).
- Übliche Werte: Breite 20–46, Biegung ±0,05 bis ±0,18. Linke Kopfseite positive Biegung, rechte negative, dann biegen sich die Spitzen nach außen.
- **Zwei Lagen:** Haare hinten (hinter dem Kopf, zuerst gezeichnet) und Haare vorn (Stirn, zuletzt).
- **Alle Strähnen einer Lage kommen in ein `form()`.** Haube und Strähnen verschmelzen dann. Es gibt keinen Strich am Haaransatz.

```js
// Ruffy, Haare hinten: Ellipse + 10 Strähnen als eine Form
const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 118, 88, 92).map(h)],
                 C.haar, { kontur: 6, d: 8, schraff: false });
// Glanz: kurze Linien, Breite 4,4, im hellen Haarton
```

| Haar | Kontur | `d` | Schraffur | Glanz |
|---|---|---|---|---|
| schwarz (Ruffy) hinten | 6 | 8 | nein | Linien 4,4 in `565b78` (Blaugrau) |
| schwarz (Ruffy) Stirn | 3,4 | 6 | nein | Linien 4 |
| orange (Nami) hinten | 6,5 | 12 | ja | Strähnenlinien 3,4 im Linienton |
| orange (Nami) vorn | 5,5 | 11 | ja | Glanzband als `fleck` plus Linie 5 |
| braun (Musterfigur) | 6 | 12 | ja | Glanzfläche plus Linien 3,4 |
| grün (Zoro) | – | – | – | Glanzbogen Breite 7 und 5 |

**Alis Regeln für Haare:**

- Stachelig nach oben und außen, unordentlich, aber kurz und nah am Kopf (bei Stachelfrisuren). Kein Topfschnitt, keine Helmform, keine zu hohen Stacheln.
- Farbe immer mit dunklerer Schattenstufe und Glanzbogen.
- Am Haaransatz **keine Linie, kein Band, keine Schraffur.** Die Stirnhaut geht direkt in die Haare über.
- Stirnsträhnen weich und spitz, nie als Buchstabenform („W“).
- Keine Strähne über der Pupille. Haare nie über dem Gesicht.
- Frauen und Mädchen haben lange Haare (mindestens schulterlang), wenn die Vorlage es erlaubt. Nami hat laut Vorlage einen kinnlangen Bob; das ist die Ausnahme für bekannte Figuren.
- **Wind:** `zustand.wind` verschiebt jede Spitze um rund 14 je Einheit, jede Strähne etwas anders. `zustand.windY` hebt sie.

<div class="reihe">
<figure><img src="../bilder/stil/22_detail_haare_nami.png" alt="Nami Kopf"><figcaption>Bild 22 – Nami, Kopf nah. Haube, Pony und Seitensträhnen als eine Form, Glanzband, Strähnenlinien, längere Strähne vor dem linken Ohr (im Bild rechts).</figcaption></figure>
<figure><img src="../bilder/stil/05_nami_ganz.png" alt="Nami ganz"><figcaption>Bild 5 – Frau: Nami, Pose <code>huefte</code>. Schmale Schultern (±104), Taille, schlanke Glieder, eigenes Skelett.</figcaption></figure>
</div>

---

# 10. Hände

**Alis Regeln:** Hände mit echten Fingern (je 3 Glieder, Daumen 2), Knöcheln und Nägeln an den Spitzen. Nie Kugeln oder Scheiben. Hand, Handgelenk und Unterarm sind immer sichtbar verbunden. Eine Hand in der Hüfte ist eine klare Faust, vom Handrücken gesehen. Griffe sind ganz umschlossen.

Im Code gibt es **zwei Bauweisen**:

## 10.1 Bauweise „eine Form“ (Musterfigur – das Ziel des Stils)

Handfläche, vier Finger und Daumen kommen in **ein** `form()`. Es entsteht keine Linie zwischen Hand und Fingern.

```js
const r = T.form([kurve(fl.map(P)), ...f.flatMap((q) => q.polys), ...d.polys], F.haut, { d: 11 });   // Hand als EINE Form
for (const q of f) for (const t of [0.3, 0.56, 0.8])                                                // drei Gelenkfalten je Finger
  T.linie([q.an(t, 0.66), q.an(t + 0.02, 0), q.an(t, -0.66)], 2.6, F.haut.l, { ref: r });
```

- Finger sind kleine `rohr()` mit Radius 8,8 bis 9,6, der Daumen 16 → 8,6.
- `zustand.hand.L = 1` zeigt den Handrücken (mit drei Knöchel-Strichen), `-1` die Handfläche (mit drei Handlinien). Dazwischen dreht der Unterarm.
- `zustand.finger.L` von 0 (gestreckt) bis 1 (gekrümmt). In Ruhe 0,15, nie ganz starr.

## 10.2 Bauweise „Handformen“ (Ruffy und alle One-Piece-Figuren)

Feste Handformen als Tabelle: `locker`, `offen`, `faust`, bei Ruffy dazu `vorn` (Faust zur Kamera), bei Nami `zeigen`.

```js
const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 14 });            // Arm + Handfläche = eine Form
const teil = (pl) => T.form(pl, C.haut, { kontur: 4.6, d: 5.5, schraff: false });
for (const i of [3, 2, 1, 0]) {                                                  // kleiner Finger zuerst, Zeigefinger zuletzt
  const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j), 8)));
  T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel);                       // Nagel an der Spitze
  T.clip(ref, el([bx, by - 4], 10.5, 8), F.haut);                                // Fingeransatz in den Handrücken einbinden
}
```

- Jeder Finger ist ein eigenes Teil aus drei Kapseln mit dünner Kontur (4,6). Fingerradius 9,4 / 9,8 / 9,3 / 8,1 (Zeige- bis kleiner Finger), Nami 8,3 / 8,7 / 8,2 / 7,1.
- Der Ansatz jedes Fingers wird mit einer Haut-Ellipse überdeckt. So geht er in den Handrücken über.
- Daumen: zwei Kapseln, Radius 12 → 10,5 → 9.
- Handgröße: Faktor 1,12 × `zustand.handGr` (Kind 0,74). `zustand.daumen.L/R = ±1` legt die Daumenseite fest.
- **Offener Punkt** laut Figuren-Steckbrief von Ruffy: „Finger sind Einzelteile“. **Vermutung:** Für neue Figuren ist die Bauweise „eine Form“ die bessere Wahl, weil sie der Stilregel „Hand als eine Form“ entspricht. Die Film-Figuren sind aber mit Bauweise 10.2 abgenommen. Beide passen zusammen ins Bild.

<div class="reihe">
<figure><img src="../bilder/stil/17_detail_hand_muster_eine_form.png" alt="Hand Musterfigur"><figcaption>Bild 17 – Musterfigur, Handfläche beim Winken. Hand und Finger als eine Form, Gelenkfalten, Handlinien, Bündchen schließt an.</figcaption></figure>
<figure><img src="../bilder/stil/15_detail_hand_ruffy_offen.png" alt="Hand Ruffy offen"><figcaption>Bild 15 – Ruffy, Handform <code>offen</code>. Finger als Einzelteile mit dünner Kontur, Nägel, Ansatz in den Handrücken eingebunden.</figcaption></figure>
</div>

<div class="reihe">
<figure><img src="../bilder/stil/16_detail_hand_ruffy_faust.png" alt="Faust Ruffy"><figcaption>Bild 16 – Ruffy, Handform <code>faust</code> in der Hüfte (Pose <code>lachen</code>), vom Handrücken gesehen.</figcaption></figure>
<figure><img src="../bilder/stil/04_ruffy_stolz.png" alt="Ruffy stolz"><figcaption>Bild 4 – Ruffy, Pose <code>stolz</code>: eine Hand am Hut (Arm <code>'vor'</code>), Faust in der Hüfte, Gewicht auf einem Bein.</figcaption></figure>
</div>

---

# 11. Kleidung, Schuhe, Schmuck, Waffen

## 11.1 Kleidung

- **Vollständig:** Falten, Säume, Nähte, Knöpfe, Bund. Jedes Kleidungsstück hat einen eigenen Farbsatz mit fünf Tönen.
- **Die Hose läuft vom Gürtel ohne Kante nach unten.** Der Bund wird zuerst als Fläche gezeichnet, die Hosenbeine darüber, dann die vordere Hosenfläche **ohne Kontur** (`kontur: 0`) über die Naht.
- Ein Hosenbein ist eine Form entlang des Oberschenkels, etwas weiter als das Bein (Ruffy: Bein-Radius 58, Hosenbein-Rand 50–70).
- Faltenkeile an: Schritt, Knie, Ellbogen, Achsel, Taille. 5–6 Falten je Hosenbein oder Ärmel sind üblich.
- Seitennaht: Linie Breite 2,4 im Linienton, volle Breite an beiden Enden.
- Ein Glanzstrich je großem Teil auf der Lichtseite (Breite 5–7).
- **Knopf:** Ellipse 9,5 × 10, `form(…, C.knopf, { d: 4, kontur: 3.6, schraff: false })`, ein Glanzpunkt links oben, zwei Löcher. Auf der anderen Seite das Knopfloch als kurze Linie (Breite 4).
- **Wind:** `zustand.wind` und `windY` bewegen offene Säume (Weste, Umhang) mit `wx(t) = wind × 26 × t²`. Unten bewegt es sich stark, oben gar nicht.
- **Aufdruck und Schrift** entstehen aus Linien (Strichschrift in `hilf_mensch_plus.js`, Funktion `schrift`). Keine echten Firmenlogos.
- **Beruf und Rolle** müssen an der Kleidung sofort erkennbar sein (Marine: Kappe mit Schrift, Koch: Jacke und Schürze).

## 11.2 Schuhe

- **Sandale (Ruffy):** Sohle als eigene Form (Kontur 6, `d: 6`, ohne Schraffur). Riemen = zwei Linien übereinander: erst Tinte Breite 13, dann Farbe Breite 7,5. Das ergibt ein Band mit Kontur.
- **Stiefel (Zoro):** Schaft und Fuß als eine Form (`d: 13`), Schaft bis unters Knie, am Knöchel schmaler, runde Spitze, Sohle mit kleinem Absatz, Stulpe als Linie (3), Glanz am Schaft (5).
- **Turnschuh (Musterfigur):** Schuh `d: 14`, zwei helle Streifen (Breite 7), Sohle als eigene helle Form.

## 11.3 Schmuck

- Groß genug für das Gesamtbild und **sichtbar befestigt**.
- Zoros Ohrringe: je ein Ring (Ellipse 5,2 × 6, Kontur 2,6) mit Loch in Hautfarbe direkt am Ohrläppchen, daran ein Tropfen (Länge 44–49, Radius 6,6, `d: 3`, Kontur 3,2) mit weißem Glanzpunkt. Nie daneben in der Luft.
- Armreif, Kette, Perlen: eigene Form mit Gold-Farbsatz, ohne Schraffur.

## 11.4 Waffen

Zoros Schwerter (`figur_zoro_plus.js`, Funktion Katana) zeigen, wie viele Teile dazugehören:

| Teil | Wie gezeichnet |
|---|---|
| Scheide | lange Form, Glanzkante (Linie 3) auf der Lichtseite, Mundstück und Endkappe als dunkle Abschnitte, kleiner goldener Ring |
| Griff | Länge rund 172, Wicklung aus gekreuzten Linien (Breite 6,5, alle 19) → Rautenmuster |
| Stichblatt | Ellipse 28 × 9, Kontur 5 |
| Zwingen, Knauf | kleine Kapseln, Gold oder dunkles Metall, Kontur 3,6 |
| Klinge | helle Form, Grat (Linie 2,2), weiße Härtelinie (2) |

- Die Hand **umschließt** den Griff: Griff zuerst zeichnen, dann die Faust darüber. `fig.griff(i, d)` liefert bei Zoro den Punkt auf dem Griff, an den die Hand greift.
- Gegenstände in der Hand folgen der Hand. Nie schwebend, nie durch Finger.
- Fertige Dinge (Strohhut, Messer, Teufelsfrucht, Krug, Zeitung …) stehen in `dinge_plus.js`.

<div class="reihe">
<figure><img src="../bilder/stil/06_zoro_ganz.png" alt="Zoro ganz"><figcaption>Bild 6 – Zoro, Pose <code>stehen</code>. V-Form, weißes Hemd mit kühlem Schatten, dunkle Hose und Stiefel mit hellem Rand, drei Schwerter.</figcaption></figure>
<figure><img src="../bilder/stil/24_detail_schwerter_zoro.png" alt="Zoro Schwerter"><figcaption>Bild 24 – Zoro, Pose <code>griff</code>: Die rechte Hand umschließt den Griff. Wicklung als Rauten, Stichblatt, Scheiden mit Glanzkante.</figcaption></figure>
</div>

<div class="reihe">
<figure><img src="../bilder/stil/07_shanks_ganz.png" alt="Shanks ganz"><figcaption>Bild 7 – Großer Mann: Shanks (1,99 m), Umhang, Hemd, Schwert. Zweites Muster neben Ruffy.</figcaption></figure>
<figure><img src="../bilder/stil/10_chopper_ganz.png" alt="Chopper"><figcaption>Bild 10 – Kleines Tierwesen: Chopper (0,9 m mit Hut). Eigenes Skelett, Hufe statt Finger, Fellzacken.</figcaption></figure>
</div>

<div class="reihe">
<figure><img src="../bilder/stil/13_schiff_flying_lamb.png" alt="Flying Lamb"><figcaption>Bild 13 – Schiff: Flying Lamb aus <code>schiffe_plus.js</code>, Maßstab 0,3, Seitenansicht. Linien für diesen Maßstab dicker gebaut.</figcaption></figure>
<figure><img src="../bilder/stil/14_muster_ganz.png" alt="Musterfigur"><figcaption>Bild 14 – Musterfigur (<code>figur_muster.js</code>), Pose <code>winken</code>, Gesicht <code>froh</code>. Neutrale eigene Figur zum Kopieren.</figcaption></figure>
</div>

---

# 12. Zeichenreihenfolge

Was zuletzt gezeichnet wird, liegt vorn. Die Reihenfolge ist fest, nur Arme und Beine können getauscht werden.

**Musterfigur:** Haare hinten → Bein R → Bein L → Hals → Rumpf → Arm R → Arm L → Kragen → Kopf.

**Ruffy (vollständig):**

1. Rückseite der Weste (dunkles Innenfutter `6e0f1a`)
2. Arme mit Lage `'ganz_hinten'`
3. Haare hinten
4. Hosenbund
5. Beine und Hosenbeine (Reihenfolge nach `zustand.bein`)
6. Körper (Haut)
7. Hose vorn (ohne Kontur, deckt die Naht)
8. Weste links und rechts
9. Arme mit Lage `'hinter'`
10. Schulterstücke
11. Kopf vorn: Ohren, Gesicht, Stirnhaare, Hut
12. Arme mit Lage `'vor'`

Rahmen dazu:

```js
function zeichne() { begrenze(); fk(); kopfLage(); T.beginne(); /* … alle Teile … */ T.ende(); }
```

`begrenze()` hält die Gelenkgrenzen ein. `fk()` rechnet das Skelett aus. `T.beginne()` und `T.ende()` gehören immer um das Zeichnen. Stehen zwei Figuren in **einer** Szene, bekommt die zweite `fig.zeichner.basis = 100`, die dritte 200. Sonst mischen sich ihre Teile.

---

# 13. Die Bedienung einer Figur (API)

Jede Menschenfigur wird gleich bedient.

```js
import { STILE } from '/flach2d/stile.js';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
const stil = { ...STILE[3], _ss: 2 };
const fig = erstelleRuffy(stil, { x: 540, y: 230, massstab: 1 });
szene.add(fig.wurzel);
fig.pose('stehen').gesicht('grinsen');
fig.aktualisiere();                      // immer zuletzt, in jedem Bild
```

| Befehl | Wirkung |
|---|---|
| `erstelle<Name>(stil, { x, y, massstab, … })` | baut die Figur; weitere Optionen je Figur (`hut`, `narbe`, `outfit`, `nr` …) stehen im Dateikopf |
| `fig.wurzel` | Three.js-Gruppe für die Szene |
| `fig.knochen` | alle Knochen nach Namen (`fig.knochen.brust.rotation.z = 0.1`) |
| `fig.zustand` | alle stufenlosen Werte (siehe unten) |
| `fig.pose(name)` | Grundhaltung; Namen in `POSEN` (exportiert) |
| `fig.gesicht(name)` | Gefühl; Namen in `fig.gesichter` |
| `fig.greife('L', [x, y], handWinkel, { knick })` | Hand an einen Punkt (Figur-Koordinaten), der Ellbogen wird berechnet; `knick` 1 oder −1 wählt die Beugeseite. Musterfigur: `knick` als vierter Wert ohne Klammern |
| `fig.stelle('L', [x, y], fussWinkel, knick)` | Knöchel an einen Punkt, das Knie wird berechnet |
| `fig.drehe(knochen, winkel)` | einen Knochen direkt drehen |
| `fig.lider(0…1)` | 1 = offen, 0 = zu (Blinzeln) |
| `fig.mund(0…1)` | Mund öffnen zum Sprechen; `fig.mund('lachen')` wählt die Mundform |
| `fig.blick(x, y)` | Blickrichtung, je −1 bis 1 |
| `fig.punkte()` | alle Gelenke als `{ p: [x, y], a: Winkel }`, zum Beispiel `fig.punkte().hand_L.p` |
| `fig.aktualisiere()` | zeichnet die Figur neu |

Wichtige Werte in `fig.zustand` (Ruffy-Bauweise):

| Wert | Bedeutung |
|---|---|
| `dreh` | Kopfdrehung, −0,5 bis 0,5 |
| `wind`, `windY` | Haare und Stoff im Wind |
| `atem` | Atmen, 0 bis 1 |
| `lid`, `mundAuf`, `blick`, `pupille`, `traenen` | Gesicht stufenlos |
| `hand.L/R` | Handform: `'locker'`, `'offen'`, `'faust'`, `'vorn'` |
| `handGr.L/R`, `daumen.L/R`, `handBiegung.L/R` | Handgröße, Daumenseite, Fingerbiegung |
| `arm.L/R` | `'hinter'`, `'vor'`, `'ganz_hinten'` |
| `bein.L/R` | welches Bein vorn liegt |
| `fuss.L/R` | Fuß zeigt nach außen (1) oder innen (−1) |
| `hutWinkel`, `hutHoch` | Hut kippen, anheben |

Bei der Musterfigur sind Gefühle Zahlen (`braue`, `zorn`, `lid`, `winkel`, `breite`, `offen`) und lassen sich mischen: `fig.gesicht('ruhig', 'wut', 0.5)`. Bei den Film-Figuren schaltet `gesicht(name)` hart um. Das ist ein offener Punkt (siehe 17).

**Tiere, Schiffe, Dinge:** `erstelle…(stil, { x, y, massstab })` gibt `{ wurzel, zustand, aktualisiere(), punkte() }` zurück. Bewegliches nur über `zustand`.

**Bewegung:** Alles hängt nur an der Zeit `t`, nie am Zufall oder am vorigen Bild. Große Armbewegungen über die Gelenkwinkel mischen, nicht über den Handpunkt. Sonst klappt der Ellbogen unterwegs um. Beispiel in `code/muster/film.js`.

---

# 14. Neue Figur – Schritt für Schritt

## 14.1 Welche Vorlage?

| Fall | Vorlage |
|---|---|
| eigene, einfache Figur lernen und bauen | `figur_muster.js` (128 Zeilen, übersichtlich) |
| Hauptfigur für einen Film, bekannte Figur | `figur_ruffy_plus.js` kopieren (so wurden Zoro, Nami, Sanji, Lysop, Shanks gebaut) |
| großer Mann mit Umhang und Optionen | `figur_shanks_plus.js` als zweites Muster |
| Kind | `figur_ruffykind_plus.js` |
| Nebenfigur, Gruppe mit mehreren Aussehen (`nr`) | Baukasten `hilf_mensch_plus.js` (`baueMensch` mit Beschreibung `S`) |
| Tier, Monster | `wesen_plus.js` (Funktion `huelle`) |
| Schiff, Gegenstand | `schiffe_plus.js`, `dinge_plus.js` |

Vorher immer nachsehen, ob es die Figur schon gibt (rund 60 Figuren, Blätter im Bilder-Ordner des Pakets). Nichts doppelt bauen. Vorhandene Dateien nie ändern, immer eine neue Datei anlegen.

## 14.2 Die Schritte

1. **Merkmale aufschreiben.** Alter, Größe in Metern, Kopfform, Nase, Augen, Haare, Kleidung, Schuhe, Schmuck, Waffen, mindestens drei Besonderheiten. Bei bekannten Figuren im Wiki nachlesen (Abschnitt 15). Fehlt später ein Merkmal, ist es ein Fehler.
2. **Datei kopieren.** `figur_ruffy_plus.js` → `figur_<name>_plus.js`. Funktion umbenennen: `erstelle<Name>`. Den Kopf der Datei neu schreiben: wer, welche Fassung, Merkmale, Farbliste, Optionen.
3. **Farben.** Tabelle `F` und die Farbsätze `C` ändern. Jeder Farbsatz hat alle fünf Töne (Abschnitt 4). Eigener Hautton.
4. **Skelett.** Größe × 850 = Scheitelhöhe in Pixeln. Knochenlängen und Schulterbreite danach setzen (Tabelle 5.3 als Anhalt). `MASSE` exportieren. Die Längen in `greife` und `stelle` (bei Ruffy 220, 206, 364, 348) auf die neuen Werte ändern, sonst meldet der Skelett-Test falsche Knochenlängen.
5. **Kopf.** Umriss `um` neu formen, `KG` setzen, Ohren, Augenart wählen (Kreis oder Iris), Brauen, Nase, Mundformen `MUND`, Gesichter `GES`. Die Figur darf nicht „Ruffy mit anderer Frisur“ sein.
6. **Haare.** Strähnenlisten für hinten und vorn neu schreiben. Je Lage ein `form()`. Glanz dazu.
7. **Körperbau.** Dicken in `rohr()` für Arme und Beine, Rumpfpunkte, Muskel-Linien nur bei Figuren, die Muskeln haben.
8. **Kleidung.** Rumpfform, Ärmel, Kragen, Bund, Hose oder Rock, Schuhe. Falten, Nähte, Knöpfe. Schulterstück oder Fläche ohne Kontur an der Ärmelnaht.
9. **Posen.** `stehen` plus mindestens drei zur Figur passende. In jeder Pose stehen die Füße auf der Knöchelhöhe. Handgelenke mit `sanft` begrenzen.
10. **Probe-Ordner.** `code/blaetter/ruffy_plus/` kopieren, in `probe.js` und `pruef_skelett.mjs` den Import und die Knochenlängen umstellen.
11. **Skelett-Test** laufen lassen, bis `OK` erscheint.
12. **Blatt rendern:** vier Haltungen ganz und vier Gesichter als Kopf-Nahaufnahme. Jedes Einzelbild groß ansehen (Abschnitt 18).
13. **Fehler beheben** und als neue Fassung rendern (`v2`, `v3` …). Alte Fassungen nie überschreiben. Höchstens drei Runden, dann abgeben und Offenes ehrlich nennen.
14. **Ali zeigen:** Ganzkörper und Kopf-Nahaufnahme neben Ruffy. Erst nach seinem „passt“ in Szenen einbauen und in die Figuren-Sammlung eintragen.

Will Ali auswählen: 10 Gesichter (Nahaufnahme) und 10 Körper (Ganzkörper) als Übersicht mit Nummern rendern. Er wählt, dann kombinieren.

## 14.3 Kleines Gerüst (aus der Musterfigur, gekürzt)

```js
import * as THREE from 'three';
import { TuschePlus, rohr, kurve, ellipse, kapsel, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';

export const FARBEN = { haut: { h: 0xe9b88e, s: 0xc07f58, r: 0xdba27c, l: 0x7f452c, g: 0xfbdcb8 }, /* … */ };
export const GRENZEN = { brust: 0.6, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2,
                         oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };

export function erstelleNeu(stil, { x = 540, y = 230, massstab = 1, farben = FARBEN } = {}) {
  const F = farben, wurzel = new THREE.Group(); wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  // 2 Skelett: kn(name, eltern, ruhepunkt) …
  // 3 Zustand Z …
  // 4 Körperteile: function bein(X) { … rohr … T.form … T.falte … }
  // 5 Kopf: function kopf() { … }
  // 6 function zeichne() { begrenze(); fk(); T.beginne(); kopfLage(); haarHinten(); bein('R'); bein('L');
  //                        hals(); rumpf(); arm('R'); arm('L'); kragen(); kopf(); T.ende(); }
  // 7 Bedienung: return { wurzel, knochen, zustand, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere };
}
```

---

# 15. Bekannte Figuren: originalgetreu

Lehre aus dem Film ruffygeboren01 (Ali, 19.12.):

- Kleidung, Farben, Frisur und Merkmale **genau** wie im Anime. Nie raten. Nie „ähnliche“ Farben nehmen.
- Vor dem Bauen je Figur im Wiki nachlesen (Abschnitt „Erscheinung“ oder „Appearance“). Das Outfit des passenden Abschnitts der Geschichte nehmen (zum Beispiel „vor dem Zeitsprung“).
- Die Farbliste und die Merkmale stehen im Kopf der Datei. Beispiel Zoro:

```js
// Fassung East Blue, vor dem Zeitsprung: 1,78 m, muskulös mit V-Form, kurze grüne Stachelhaare,
// drei goldene Tropfen-Ohrringe am LINKEN Ohr (Bild rechts) mit Ring durchs Ohrläppchen,
// weißes kurzärmliges Hemd mit drei Knöpfen am Kragen, grüner Haramaki, schwarze Hose in schwarzen Stiefeln,
// FARBEN: Haut f0c29a · Haar 5fbf72 (Schatten 2f8a48, Glanz a9e8b4) · Hemd f4f1ea · Haramaki 3d8a46 · Hose 26272f …
```

- Was im Wiki nicht steht, als „angenommen“ im Dateikopf kennzeichnen (so bei Ace: Stiefelfarbe).
- **Links und rechts** beachten: „linkes Auge“ der Figur ist im Bild rechts.
- Verschiedene Fassungen derselben Figur (anderes Outfit, gleiches Alter) als Option derselben Datei. Anderes Alter = eigene Datei mit eigenem Skelett.
- Jede Figur hat eigene Gesichtszüge im selben Zeichenstil. Sie muss auf den ersten Blick erkennbar sein.
- Viele Details: Falten, Säume, Knöpfe, Muster, Haarsträhnen mit Schatten und Glanz.
- Vor dem Szenenbau ein Figurenblatt an Ali schicken und auf „passt“ warten.
- Es sind Fan-Figuren. Nie Bilder aus dem Anime einbinden oder abpausen. Keine echten Firmenlogos.
- Blut nur sehr dezent. Kein verletztes Kind.

---

# 16. Häufige Fehler mit Gegenbeispiel

| Fehler | Falsch | Richtig |
|---|---|---|
| Eckiger Ellbogen, Zacken in der Beuge | Oberarm und Unterarm als zwei Kapseln | ein `rohr([schulter, ellbogen, hand], …)` |
| Schulter sieht aus wie eine Wurst oder Kugel | Kontur des Ärmels liegt auf dem Rumpf | Fläche ohne Kontur über der Naht, dann kleine Falte; oder Schulterstück |
| Linie zwischen Hand und Fingern | Handfläche und Finger als getrennte `form()` | alle Vielecke in ein `form()`; oder Fingeransatz mit Haut-Ellipse überdecken |
| Strich am Haaransatz | Haube und Strähnen einzeln mit Kontur | Haube und alle Strähnen in ein `form()` |
| Schatten oder Falte läuft über den Rand | `T.linie(pts, 10, farbe)` ohne Schablone | `{ ref }` der Form mitgeben |
| Schwarze Muskel- oder Faltenlinien | `T.linie(…, TINTE)` in der Haut | Linienton `l` des Materials (Haut `8a4a2c`) |
| Schwarze Hose ist ein schwarzer Fleck | Farbsatz mit `h`, `s`, `r` alle fast schwarz | Rücklicht und Linien hell-bläulich (`50536a`, `6b6e84`), Glanzstrich |
| Nur eine Farbe je Material | `{ h: 0x3d8a72 }` | alle fünf Töne, sonst fehlen Schatten und Rücklicht |
| Kind wirkt wie ein kleiner Erwachsener | `massstab: 0.66` am Erwachsenen | eigenes Skelett, Kopf 1 : 4, kurze Glieder, keine Muskeln |
| Riese: Kopf passt nicht ins Bild | Maßstab 1 im Film | empfohlenen Film-Maßstab aus dem Dateikopf nehmen |
| Schiff wirkt zu fein neben den Figuren | Kontur 7 bei Maßstab 0,3 | Linien um den Kehrwert dicker bauen (20, 13, 7) |
| Ellbogen knickt ins Gesicht | falsche Beugeseite | `knick` umdrehen (1 ↔ −1) |
| Ellbogen klappt beim Heben um | Handpunkt zwischen zwei Posen gemischt | Gelenkwinkel mischen |
| Schulter auf der falschen Seite, Knochen zu kurz | IK-Längen nicht an das neue Skelett angepasst | Längen in `greife` und `stelle` = Knochenlängen; Skelett-Test |
| Fuß schwebt oder rutscht | Becken verschoben, Füße nicht neu gestellt | nach jeder Becken-Bewegung `fig.stelle(…)` neu aufrufen |
| Schwarzer Fleck oder Teil fehlt | Punkt mit drei Werten in `ellipse()` gestreut | `.slice(0, 2)` |
| Teile zweier Figuren mischen sich | zwei Figuren in einer Szene, gleiche Zeichenfolge | `fig.zeichner.basis = 100` für die zweite; oder jede Figur als eigene Lage rendern |
| Linien liegen über anderen Figuren | halbdurchsichtige Teile werden getrennt sortiert | alle Materialien der Welt auf `transparent = true` |
| Schraffur doppelt so fein | `stil` ohne `_ss: 2` | `{ ...STILE[3], _ss: 2 }` |
| Arm verdeckt das Gesicht | Hand vor dem Kopf ohne Grund | Pose ändern; Arm nur mit Absicht `'vor'` |
| Schmuck schwebt | Ohrring neben dem Ohr | Ring durchs Ohrläppchen, Tropfen hängt daran |
| Gesicht wie ein Kasten | Kiefer unten so breit wie oben | Umriss V-förmig zum Kinn (Punkte bei `v < 60` nach innen) |
| Stirnsträhnen wie ein „W“ | drei gleiche Zacken | ungleiche, weiche, spitze Strähnen mit Biegung |
| Schwarzer Rand am Bild | Hintergrund so groß wie der Ausschnitt | Hintergrund deutlich größer als die Kamera |
| Figur sieht aus wie Ruffy mit Perücke | nur Frisur und Farben getauscht | eigener Kopfumriss, eigene Augen, Nase, Mund, Statur |

---

# 17. Vermutungen und offene Punkte

Diese Punkte sind **nicht** sicher aus Alis Regeln oder dem Code belegt:

1. **Vermutung:** Die Bauweise „Hand als eine Form“ (Musterfigur) ist das Ziel für neue Figuren. Belegt ist nur: Die Stilbeschreibung nennt „Hand als eine Form“, und Ruffys Steckbrief nennt „Finger sind Einzelteile“ als offenen Punkt. Ali hat die Film-Figuren mit Einzelfingern abgenommen.
2. **Vermutung:** Kopfgröße rund 1/6 ist gewollt. Belegt ist: Die Befehlsdatei sagt „ca. 1/7“ (Stand Zoro final_v1, alter Stil), die abgenommenen Tusche-Plus-Figuren messen 1 : 5,8 bis 1 : 6,6.
3. **Vermutung:** Bei Riesen aus den Baukästen (Kaido, Big Mom) werden die Linien beim Verkleinern dünner, ohne Ausgleich. Geprüft wurde der Ausgleich nur bei Schiffen und beim Kaido-Drachen (dort steht er im Dateikopf). Bei Riesen im Film ein Probebild neben Ruffy ansehen.
4. **Vermutung:** Der Bereich der Hauttöne (`d6a274` bis `f7d3b4`) ist keine Regel von Ali, sondern der Bereich der vorhandenen Figuren.
5. **Vermutung:** Die Prozentwerte „Rot −15 %, Grün −28 %, Blau −37 %“ für den Hautschatten sind an Ruffy nachgerechnet. Die anderen Figuren liegen ähnlich, sind aber von Hand gewählt.
6. **Offen im Code:** Gesichter der Film-Figuren wechseln hart (`gesicht(name)`), nur die Musterfigur mischt weich.
7. **Offen im Code:** Es gibt nur die Vorderansicht mit leichter Kopfdrehung. Seiten- und Rückansicht einer Figur gibt es nicht. Vierbeiner und Schiffe sind Seitenansichten, Schiffe haben zusätzlich eine Bugansicht.
8. **Offen im Code:** Das Geh- und Lauf-Modul (`bewegung.py`, Seitenansicht) ist nicht mit den Vorderansicht-Figuren verbunden.
9. **Nicht geprüft:** Dieses Handbuch hat nicht alle rund 60 Figurdateien Zeile für Zeile gelesen. Vollständig gelesen: `tusche_plus.js`, `tusche2d.js`, `form2d.js`, `stile.js`, `figur_muster.js`, `figur_ruffy_plus.js`. In Teilen gelesen: Nami, Zoro, Ruffy als Kind, Shanks, Kaido, Chopper, `hilf_mensch_plus.js`, `hilf_dorf_plus.js`, `wesen_plus.js`, `schiffe_plus.js`.

---

# 18. Prüfliste vor dem Zeigen

Jedes Einzelbild in voller Größe ansehen, nicht nur das kleine Übersichtsblatt.

**Form**

- [ ] Ellbogen und Knie rund, keine Zacken in der Beuge?
- [ ] Schulter ohne Kugel, ohne Buckel, ohne Strich zwischen Brust und Schulter?
- [ ] Ärmel ohne Strich an der Schulter, Bündchen schließt an der Hand?
- [ ] Fünf Finger je Hand, Daumen auf der richtigen Seite, Nägel, keine Linie zwischen Hand und Fingern?
- [ ] Hand, Handgelenk und Unterarm verbunden?
- [ ] Haaransatz ohne Band und ohne Linie, keine Strähne über der Pupille?
- [ ] Kiefer V-förmig, Gesicht nicht zu lang, Ohr sitzt außen an der Kontur?
- [ ] Keine Flecken, keine Fugen, keine schwebenden Teile (heranzoomen)?

**Stil**

- [ ] Kontur links oben dünn, rechts unten dick?
- [ ] Jede Fläche mit Schatten rechts unten und hellem Rand an der Schattenkante?
- [ ] Schraffur nur im Schatten großer Flächen?
- [ ] Innenlinien im Materialton, nicht schwarz?
- [ ] Dunkle Teile mit hellem Rand und Glanz, keine schwarze Fläche?
- [ ] Mindestens ein Glanzstrich je großem Teil auf der Lichtseite?
- [ ] Faltenkeile an Ellbogen, Achsel, Schritt, Knie?
- [ ] Neben Ruffy: wie aus demselben Film (Strichstärke, Farbkraft, Augen-Stil)?

**Figur**

- [ ] Alle Merkmale der Liste sichtbar (Narbe, Schmuck, Waffen, Muster)?
- [ ] Bekannte Figur: Farben und Kleidung laut Wiki, linke und rechte Seite richtig?
- [ ] Eigene Gesichtszüge, mindestens drei Merkmale, eigener Hautton?
- [ ] Kind: Kopf 1 : 4, kurze Glieder, keine Muskeln?
- [ ] Schmuck befestigt, Gegenstände fest in der Hand, Griffe umschlossen?
- [ ] Kleidung vollständig, passt zu Rolle und Ort?

**Skelett und Technik**

- [ ] Skelett-Test zeigt `OK`?
- [ ] Füße in jeder Pose auf dem Boden, kein Gelenk am Anschlag?
- [ ] Arm nicht durch den Körper, nicht ungewollt vor dem Gesicht?
- [ ] Mund öffnet sich (`mund(0…1)`), Lider schließen (`lider(0)`)?
- [ ] Jedes Gefühl auch klein am Handy erkennbar?
- [ ] Kein schwarzer Rand am Bild?
- [ ] Neue Fassung unter neuem Namen gespeichert, alte nicht überschrieben?

---

# 19. Bilder dieses Handbuchs

Alle Bilder sind am 25.12.2026 neu aus dem Code gerendert, 1080 × 1920 Pixel, eine Aufnahme je Datei, ohne Nachbearbeitung. Ordner: `bilder/stil/`.

| Nr. | Datei | Inhalt |
|---|---|---|
| 1 | `01_ruffy_ganz.png` | Ruffy ganz, stehen, grinsen |
| 2 | `02_ruffy_kopf.png` | Ruffy Kopf nah, grinsen |
| 3 | `03_ruffy_kopf_wut.png` | Ruffy Kopf nah, wut |
| 4 | `04_ruffy_stolz.png` | Ruffy ganz, Pose stolz, lachen |
| 5 | `05_nami_ganz.png` | Frau: Nami ganz, Pose huefte |
| 6 | `06_zoro_ganz.png` | Zoro ganz, stehen |
| 7 | `07_shanks_ganz.png` | großer Mann: Shanks ganz |
| 8 | `08_kind_vergleich.png` | Kind neben Erwachsenem (Ruffy 7 Jahre und Ruffy) |
| 9 | `09_kind_jubeln.png` | Kind: Ruffy 7 Jahre, Pose jubeln |
| 10 | `10_chopper_ganz.png` | Tierwesen: Chopper |
| 11 | `11_riese_vergleich_kaido.png` | Riese: Kaido neben Ruffy, Maßstab 0,3 |
| 12 | `12_tiger.png` | Tier: Tiger, Maßstab 0,4 |
| 13 | `13_schiff_flying_lamb.png` | Schiff: Flying Lamb, Maßstab 0,3 |
| 14 | `14_muster_ganz.png` | Musterfigur ganz, winken, froh |
| 15 | `15_detail_hand_ruffy_offen.png` | Detail Hand: Ruffy, offen |
| 16 | `16_detail_hand_ruffy_faust.png` | Detail Hand: Ruffy, Faust in der Hüfte |
| 17 | `17_detail_hand_muster_eine_form.png` | Detail Hand: Musterfigur, eine Form |
| 18 | `18_detail_auge_nami.png` | Detail Augen: Nami, Gesicht nah, Iris in Stufen |
| 19 | `19_detail_auge_shanks.png` | Detail Augen: Shanks, Kopf nah, `T.auge` |
| 20 | `20_detail_falten_ruffy.png` | Detail Falten: Ruffy, Weste und Hose |
| 21 | `21_detail_arm_muster.png` | Detail Arm: Musterfigur, Ärmel, Ellbogen, Falten |
| 22 | `22_detail_haare_nami.png` | Detail Haare: Nami, Kopf nah |
| 23 | `23_detail_kopf_zoro.png` | Detail Kopf: Zoro, Haare und Ohrringe |
| 24 | `24_detail_schwerter_zoro.png` | Detail Waffen: Zoro, Schwerter und Griff |
