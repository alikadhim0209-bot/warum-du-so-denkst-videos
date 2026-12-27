# Orte für „Wärst du als Sanji geboren“ (sanjigeboren01)

Einbau in einer Szene (alle Orte gleich):
```js
import { baue as baueFelsen } from '../orte/felsen.js';
const ort = baueFelsen(b, { zeit: 'abend' });
for (const s of ort.schichten) b.ebene(s.gruppe, s.ebene, { parallaxe: s.parallaxe });
// Figur: y = ort.boden (oder Anker), Ebene 50–79;  in zeichne(t): ort.zeichne(t)
```
- Figur bei Maßstab 1 ≈ 1600 px hoch. „Maßstab“ unten = empfohlener Figuren-Maßstab für Erwachsene (Kind ≈ 0,55 × davon).
- Anker = `ort.anker.<name>` → [x, y]. „vor Figuren“ = Schichten des Orts mit Ebene ≥ 70 (Figur dahinter: Ebene 50–69; davor: höher).
- Probebild: aus dem Paket-Ordner `code/`:
  `node render/render.mjs <hilfsordner> --bild 0 --param "o=ort:felsen;zeit:abend;t:2;fig:0.55;fx:540;anker:1" --aus bild.png`
  Hilfsordner = Ordner mit `index.html` (lädt `./w/orte/probe/probe.js`) und Verknüpfung `w` → sanjigeboren01 (siehe Kopf von `orte/probe/probe.js`). Weitere Schlüssel: `kx, ky, zoom, q:PREVIEW`.
- Probebilder aller Orte: `pruefung/orte/` der Produktion sanjigeboren01 (nicht im Paket) (`uebersicht.png` = alle auf einem Blatt).
- Markenzeichen „ani.verse / 22“ ist schon eingebaut in: baratie_innen (Saal, Wandrahmen), mutter_zimmer (Wandrahmen), kreuzfahrt_kueche (Kiste). Die Schrift wird zuletzt gezeichnet: **keine Figur direkt davor stellen** (Rahmen/Kiste frei lassen).
- Lichthöfe sind flache Scheiben (Comic), kein weicher Verlauf.

## Neue Orte

| Ort (Datei) | Aufruf / Optionen | boden | Maßstab | Sätze im Skript |
|---|---|---|---|---|
| `germa_flotte.js` | `baue(b)` | 420 | 0,3 | 7–10, 33 |
| `germa_hof.js` | `baue(b)` | 430 | 0,5 | 12–20, 37–38 |
| `mutter_zimmer.js` | `baue(b)` | 330 | 0,6 | 15, 23–30 |
| `kerker.js` | `baue(b, { gitter: 'zu'|'offen', offenGrad: 0…1, ohneGitter: 1 })` | 330 | 0,6 | 2, 31–36, 148 |
| `kreuzfahrt_kueche.js` | `baue(b, { teil: 'kueche'|'sturm' })` | 450 / 440 | 0,6 / 0,55 | 39–46 |
| `felsen.js` | `baue(b, { zeit: 'tag'|'abend'|'nacht', schiff: 1 })` | 575 | 0,55 nah, 0,22 Totale | 3, 47–63 |
| `baratie_innen.js` | `baue(b, { teil: 'saal'|'kueche', loch: 1 })` | 450 | 0,6 | 66–79, 82 |
| `enies_raum.js` | `baue(b, { wand: 'ganz'|'kaputt' })` | 420 | 0,55 | 99–103 |
| `rosa_insel.js` | `baue(b, { arena: 1 })` | 420 | 0,5 | 119–125 |
| `kuchen_insel.js` | `baue(b, { teil: 'insel'|'hochzeit', wetter: 'sonne'|'regen' })` | 420 | 0,5 | 130–150 |
| `samurai_dach.js` | `baue(b, { feuer: 1|0, loch: 1 })` | 420 | 0,5 (Gegner bis 0,8) | 151–159 |

### germa_flotte
Riesige Schneckenschiffe mit Burgen (North Blue, Stahlblau/Gold, Fahnen „66“); vorn eigene Burgmauer als Standfläche.
- Anker: `mauer` [540,420], `mauer_links` [230,420], `mauer_rechts` [820,420], `kanone` [150,470]; Blickziele `hauptburg_tor`, `hauptburg_turm`, `schnecke_kopf`, `flotte_links`, `flotte_rechts`.
- Vor Figuren: Ebene 82 (Welle ganz unten). Ohne Figur als Totale gut; ferne Schiffe erst mit Schwenk/Zoom 0,8 ganz zu sehen.
- Bewegt: Wolken, Möwen, Wellen, Schiffe wiegen, Rauch, Fahnen, Schneckenaugen, Laterne.

### germa_hof
Trainingshof vor dem Burgtor (Steinpflaster, Tor mit Fackeln, „66“-Banner, Übungspuppe, Brüstung mit Meerblick).
- Anker: `p1`…`p5` (x 150/345/540/735/930, y 430) für Kind + Brüder + Vater, `mitte`, `tor` [330,520], `bruestung` [920,520], `puppe` [1040,500], `feuerschale` [1240,500], `banner` [760,1224].
- Vor Figuren: Ebene 84 (Zinnen unten in den Ecken, y < 250).
- Hinweis: Bei x 540 steht die Torfackel hinter dem Kopf → Hauptfigur auf p1/p2/p4. Puppe erst mit Kamera nach rechts ganz im Bild.

### mutter_zimmer
Krankenzimmer: großes Bett (frontal: Kopfteil hinten, Fußteil vorn), Regenfenster links (kalt), Nachttisch mit Blumen und Lampe rechts (warm), Vorhänge, Teppich.
- Anker: `bett_sitz` [575,696] (Mutter sitzt im Bett: Figur Ebene 50–71, Decke/Fußteil liegen auf 72 davor), `bett_kopf` [575,860], `steh` [150,330] (Kind links am Bett), `steh_rechts` [985,330], `vor_bett` [575,200] (dann Figur Ebene ≥ 73), `hocker` [150,562], `lampe`, `vase`, `nachttisch`, `fenster`, `rahmen` [965,1510] (Markenzeichen), `tuer`.
- Vor Figuren: 72 (Decke + Fußteil), 84 (Vorhang links, Farn unten rechts).
- Hinweis: Im Bett sieht man von einer Figur nur den Oberkörper über der Decke. Bewegt: Regen, Tropfen an der Scheibe, Wolken, Vorhänge, Lampe, Blumen.

### kerker
Kellerzelle: Steinwand, Fackel (warm) gegen kalten Lichtstrahl aus dem Fensterloch, Pritsche, Stroh, Ketten, Eimer, Maus, Kiste mit Platz für Kochbuch und Topf.
- Anker: `mitte` [540,330], `buch` [770,594] (auf der Kiste), `buch_boden` [460,400], `pritsche_sitz` [300,630], `tuer` [540,330], `tuer_schloss` [722,915], `fackel` [870,1290], `fenster`, `eimer`, `maus`, `napf`.
- Vor Figuren: Ebene 84 = Gitter mit Tür (Durchgang x 300–780). `gitter:'offen'` (+ `offenGrad`) für Satz 35; `ohneGitter:1` = Blick von innen.
- Hinweis: Gitter zu → Querstrebe mit Schloss auf Bauchhöhe (y ≈ 900), Gesicht frei. Tür öffnet flach (Stauchen).

### kreuzfahrt_kueche
- `teil:'kueche'` (boden 450, Maßstab 0,6, Kind ≈ 0,33): Herd, hängende Pfannen, Regale, Bullauge, Tresen, Kiste mit Markenzeichen.
  Anker: `frei` [300,450], `herd` [180,450], `hinter_tresen` [850,470], `vor_tresen` [850,300], `tuer` [-430,450], `bullauge` [664,1300], `kiste` [528,860], `spuele`, `lampe`. Vor Figuren: 72 (Tresen x 566–1150, Platte y 770), 84 (Fass + Mehlsack unten links).
- `teil:'sturm'` (boden 440, Maßstab 0,55): Deck bei Nacht im Sturm, Regen, Blitz, große Welle.
  Anker: `deck` [660,440], `deck_links` [240,440], `reling` [830,520], `ueber_bord` [830,994], `mast` [330,520], `laterne` [474,1290], `kajuete_tuer`, `blitz`. Vor Figuren: 84, 86 (Regen), 87 (Gischt), 88 (Blitz-Aufhellung).
  `ort.blitzZeit(t)`: Blitz alle 6,5 s ab t ≈ 2,2. Große Welle über die Reling bei x 830 alle 7 s (Höhepunkt t ≈ 4,5–7,4, dann +7) → Satz 45 darauf legen (Ort-Zeit ggf. versetzt aufrufen: `ort.zeichne(t - versatz)`). Figur besser bei x ≥ 700 (Laterne sonst am Kopf).

### felsen
Nackter hoher Felsen im leeren Meer, oben kleine Platte. Alle Schichten Parallaxe 1.
- Anker: `kind` [300,575], `jeff` [790,575], `platte_mitte` [540,575], `kante` [1020,550], `kante_links` [62,548], `fuss` [540,-2440], `horizont` [540,900], `gestirn`, `schiff` [990,900].
- Kamera: `ort.kamera.nah` {kx 540, ky 960, zoom 1}, `ort.kamera.weit` {kx 540, ky −700, zoom 0,34} (ganzer Felsen klein im Meer; Figuren dann Maßstab ≈ 0,22 oder weglassen).
- `schiff:1`: Schiff am Horizont fährt langsam (x = 990 − 7·t). Vor Figuren: nur 82 (vorderes Meer, erst in der Totalen).
- Bewegt: Wellen, Lichtbahn, Wolken, Möwen (nicht nachts), Brandung, Sterne.

### baratie_innen (passt zu `baratie.js` außen)
- `teil:'saal'` (boden 450, Maßstab 0,6): Speisesaal, Tische, Kronleuchter, Fenster zum Meer, Bar links, Treppe rechts, Markenzeichen-Rahmen.
  Anker: `mitte` [540,450], `tisch_links` [100,470], `tisch_rechts` [980,470], `bar` [-40,450], `tuer` [-360,450], `treppe` [1060,450], `galerie` [540,2024], `fenster_links`, `fenster_rechts`, `rahmen` [612,1590], `leuchter`, `loch` [905,1700], `einschlag` [600,600]. Vor Figuren: 72 (vordere Tische, Mitten x 70 und 1010, Platte y 770), 84 (Stuhllehne unten rechts).
- `loch:1`: Loch oben rechts (Kanonenkugel), Lichtstrahl, Staub, Splitter, Kugel + Trümmer am Boden (zusätzlich Ebene 74). Für das Loch Kamera hoch (ky ≈ 1150).
- `teil:'kueche'` (boden 450, Maßstab 0,6): große blau-weiß geflieste Küche. Anker: `frei` [250,450], `herd` [120,450], `hinter_tisch` [830,470], `vor_tisch` [830,300], `durchreiche` [1150,1010], `tuer` [-720,450], `spuele`. Vor Figuren: 72 (Arbeitstisch x 500–1130, Platte y 770), 84.
- Hinweis: Gäste sind einfache, stille Rückenfiguren.

### enies_raum
Steinsaal der Regierungsinsel: blaugraue Quaderwand, 2 Bogenfenster (Blick auf Himmel und das ferne Tor), rote Banner, 2 Säulen mit Feuerschalen (x 10 und 1130), Flügeltür links, Gewehrständer rechts, Schachbrettboden mit rotem Läufer.
- `wand:'kaputt'`: statt des rechten Fensters großes gezacktes Loch (x 640–1050, y 740–1610), Trümmer am Wandfuß, Staub, fallende Brocken → nach Satz 103 (Wolf fliegt durch die Wand). Vorher `wand:'ganz'`.
- Anker: `mitte` [540,420], `links` [250,420] (Sanji), `rechts`/`wolf` [830,420], `loch` [845,1180], `fenster` [250,1250], `tuer` [-280,560], `banner` [540,1500].
- Vor Figuren: nur 84 (Steinbrüstung in den unteren Ecken, y < 250).

### rosa_insel (Kamabakka)
Rosa Insel, Herzbäume, rosa Schloss, 3000 px breit für Lauf-Schwenk (kx −400 … 1500).
- Anker: `mitte` [540,420], `links` [180,420], `rechts` [900,420], `lauf_start` [-710,420], `lauf_ende` [1790,420], `arena` [540,420], `gegner` [860,420], `hinterweg` [540,600], `schloss`, `baum_links`, `baum_rechts`.
- `arena:1`: runde Steinplatte mit Herz-Mosaik (x −60 … 1140) für die Duelle.
- Vor Figuren: 84 (Büsche/Blumen unten bis y ≈ 300), 86 (Blütenblätter).
- Bewegt: 9 Jägerinnen in Kleidern rennen auf zwei Bahnen hinter der Figur, 11 tanzen/winken auf den Hügeln (einfache Gelenkfiguren, nur Hintergrund), Herz-Wolken, Fahnen, Meer, Bäume.

### kuchen_insel (Whole Cake Island)
- `teil:'insel'` (Standard), `wetter:'sonne'|'regen'`: Süßigkeiten-Landschaft, Keks-Weg, Kuchenschloss in der Ferne. Regen = dieselbe Welt, kühl und gedeckt, Regen in 3 Tiefen, Pfützen (Satz 144–146).
  Anker: `mitte` [540,420], `links` [220,420], `rechts` [860,420], `sanji` [360,420], `ruffy` [720,420], `schloss`, `fluss`, `zaun`. Vor Figuren: 84 (Bonbons unten bis y ≈ 300), 86 (Streusel, Sonne), 88 (vorderer Regen).
- `teil:'hochzeit'`: Dachterrasse mit riesiger Torte (x 180–900, y 616–2326, Brautpaar-Podest bis y ≈ 2700), Ballons, Wimpel, Tische.
  Anker: `altar` [540,612], `torte`, `braut` [620,420], `braeutigam` [460,420], `gaeste_links` [200,420], `gaeste_rechts` [880,420], `tisch_links` [-110,420], `tisch_rechts` [1190,420], `tisch_hinten_links`, `tisch_hinten_rechts`, `gelaender_links`, `gelaender_rechts`.
  Vor Figuren: 72 (vordere Tische), 86 (Konfetti). Besser mit Zoom 0,8–0,85 (Maßstab 0,42–0,45 für Gruppen); ganze Torte: ky 1500, Zoom 0,6.

### samurai_dach (Onigashima, brennender Festsaal)
Rot-goldener Saal im Schloss: Stellschirme, Bühne mit violettem Vorhang (Hörner-Schädel), Lampionkette, rote Säulen, Galerie, Trommel, Sake-Fässer; Flammen, Rauch, Funken.
- `feuer:0` = Saal vor dem Brand (Satz 151–152). `loch:1` = Loch rechts (x 670–1080, y 720–1610) mit Nachthimmel und Mond → Satz 159 (Gegner fliegt hinaus).
- Anker: `mitte` [540,420], `links` [240,420] (Sanji), `rechts` [840,420], `gegner` [860,420], `buehne` [340,654], `loch` [875,1180], `vorhang` [340,1150], `trommel`.
- Vor Figuren: 84 (Flammen + verkohlte Balken unten, y < 330), 86 (einzelne Funken).
- Für Satz 156–157 (Gespräch mit dem Schwertkämpfer) auch `dach_wolken.js` möglich.

## Vorhandene Orte (unverändert aus zorogeboren01, passen)
| Ort | wofür hier |
|---|---|
| `baratie.js` | Restaurant von außen: Satz 64–65, 71–73 (Plattform), 80–86 (Flotte, Abschied im Boot: Anker `plattform`, `boot`) |
| `schiff_deck.js` | Strohhut-Schiff: 87–90, 126–129 |
| `meer.js` | All Blue 40–41/164, Flug 118, Schluss |
| `wueste.js` | Mr. Prince 91–94 |
| `geisterschiff.js` | Riese mit Bärenohren 104–112 |
| `samurailand.js`, `dach_wolken.js` | Land der Samurai 151, Dach 156–157 |
| `himmel_feuer.js`, `strahlen.js` | Tritt mit Flammen 101–102, 158; Steckbriefe 95–98, 128, 160; Einstieg |
| `dunkle_insel.js`, `schloss_innen.js` | Reserve (z. B. 130–137 Einladung/Drohung im Saal) |
