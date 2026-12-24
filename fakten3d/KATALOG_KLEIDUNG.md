# Katalog Kleidung und Zubehör

58 fertige Outfits, 45 Kleidungsstücke, 8 Paar Schuhe, 10 Beiwerk-Teile, 12 Kopfbedeckungen, 8 Brillen, Kopfhörer. Alles selbst geschneidert (Hülle des CC0-Körpers, Stoffsimulation, eigene Muster), ohne Marken und Hoheitszeichen. Jedes Stück passt sich beim Bau der Figur an deren Körperform an.

Bilder neu erzeugen: `python3 engine/werkzeug/katalog_kleidung.py` (oder einzelne Tafeln: `outfits haltung koerper einzelteile schuhe zubehoer stoffe`).

## Benutzung

```js
new Mensch({outfit:'anzug'})
new Mensch({outfit:'anzug',farben:{anzug:'#5a2430',krawatte:'#d9b24a'}})        // Farbrollen siehe Tabelle
new Mensch({outfit:'bauarbeiter',hut:{form:'bauhelm',farbe:'#f4f4f4'}})          // Kopfbedeckung austauschen, hut:false = ohne
new Mensch({outfit:'hemd',brille:'horn',zusatz:['uhr',{schnitt:'rucksack',farbe:'#a33'}]})
new Mensch({outfit:'strand',barfuss:true})
// frei zusammenstellen, von innen nach außen; rein:true = in die Hose gesteckt, rein:'rock', rein:'gummistiefel'
new Mensch({teile:['halbschuh',{schnitt:'hemd',farbe:'#cfe0f2',rein:true},{schnitt:'stoffhose',farbe:'#333a48'},{schnitt:'weste',farbe:'#6b5a45',gewebe:'tweed',muster:'fischgrat',farbe2:'#3a2d20'}]})
```

Angaben je Stück: `schnitt`, `farbe`, `farbe_z` (Bündchen, Kragen, Zweitstoff), `gewebe`, `muster`, `farbe2` (Musterfarbe), `rein`, `dick` (gleichmäßig weiter, in Metern).
Die alten Angaben (`oben, unten, schuhe, aermel, hose, rock, jacke, brille`) gelten weiter und benutzen die neue Kleidung. `kleidung:'alt'` holt die Übergangskleidung zurück.
`m.teile.oben`, `.unten`, `.schuhe`, `.sohle` zeigen auf die äußersten Stücke, jedes Stück liegt zusätzlich unter seinem Schnittnamen (`m.teile.sakko`). `m.sohle` ist die Höhe der Schuhsohle. Hüte, Brillen und Kopfhörer stehen in `m.zubehoer`.
Namenslisten: `OUTFITNAMEN, KLEIDERNAMEN(), SCHUHNAMEN, HUTNAMEN, BRILLENNAMEN, GEWEBE, MUSTER` aus `kleidung.js`.

## Outfits und ihre Farbrollen

![](katalog/kleidung/outfits_1.jpg)
![](katalog/kleidung/outfits_2.jpg)
![](katalog/kleidung/outfits_3.jpg)

| Outfit | Farbrollen |
|---|---|
| `alltag` | oben, hose, schuhe |
| `hemd` | hemd, hose, schuhe, guertel |
| `holzfaeller` | hemd, shirt, hose, schuhe |
| `hoodie` | oben, hose, schuhe |
| `pullover` | oben, hose, schuhe |
| `rolli` | oben, hose, schuhe |
| `polo` | oben, hose, schuhe |
| `bluse` | oben, hose, schuhe |
| `strickjacke` | jacke, hemd, hose, schuhe |
| `jacke` | jacke, shirt, hose, schuhe |
| `sommer` | oben, hose, schuhe |
| `urlaub` | hemd, hose, schuhe |
| `kleid` | kleid, schuhe |
| `rock` | oben, rock, schuhe |
| `anzug` | anzug, hemd, krawatte, schuhe, guertel |
| `anzug_weste` | anzug, hemd, krawatte, schuhe |
| `sakko` | sakko, hemd, hose, schuhe |
| `kostuem` | jacke, rock, bluse, schuhe |
| `smoking` | anzug, hemd, fliege, schuhe |
| `abendkleid` | kleid, schuhe |
| `mantel` | mantel, oben, hose, schuhe, schal |
| `bauarbeiter` | weste, oben, hose, schuhe, helm |
| `warnweste` | weste, oben, hose, schuhe |
| `handwerker` | latzhose, oben, schuhe |
| `arbeiter` | jacke, hose, shirt, schuhe |
| `kanalarbeiter` | weste, oben, hose, stiefel, helm |
| `labor` | kittel, oben, hose, schuhe |
| `forscher` | kittel, oben, hose, schuhe |
| `pflege` | oben, hose, schuhe |
| `landwirt` | hemd, latzhose, stiefel |
| `pilot` | anzug, hemd, krawatte, schuhe, streifen |
| `pilot_hemd` | hemd, hose, krawatte, schuhe |
| `kabine` | jacke, rock, bluse, tuch, schuhe |
| `marine1945` | hemd, hose, schuhe, muetze |
| `marineoffizier1945` | uniform, krawatte, schuhe |
| `buerger1904` | rock, weste, hose, hemd, fliege, schuhe |
| `arbeiter1904` | hemd, hose, traeger, schuhe, muetze |
| `dame1904` | bluse, rock, schuhe |
| `laeufer1904` | hemd, hose, schuhe |
| `buerger1919` | anzug, hemd, krawatte, schuhe, hut |
| `arbeiter1919` | hemd, weste, hose, schuhe, muetze |
| `dame1919` | mantel, bluse, rock, schuhe, hut |
| `detektiv` | mantel, anzug, hemd, krawatte, schuhe, hut |
| `ddr1970` | oben, hose, schuhe |
| `ddr_hemd` | hemd, hose, jacke, schuhe |
| `ddr_kittel` | kittel, schuhe, pulli |
| `ddr_mini` | oben, rock, schuhe |
| `ddr_arbeiter` | jacke, hose, shirt, schuhe |
| `schlafanzug` | stoff, schuhe |
| `jogger` | oben, hose, schuhe |
| `sport` | oben, hose, schuhe |
| `baden` | bad |
| `strand` | bad, schuhe |
| `winter` | jacke, hose, schuhe, muetze, schal, handschuhe |
| `parka` | jacke, hose, schuhe, oben |
| `regen` | jacke, hose, schuhe |
| `wandern` | oben, hose, schuhe, rucksack |
| `schule` | oben, hose, schuhe, rucksack |

Epochen: 1904 (`buerger1904 arbeiter1904 dame1904 laeufer1904`), 1919 (`buerger1919 arbeiter1919 dame1919`), 1945 (`marine1945 marineoffizier1945`, ohne Hoheitszeichen), DDR der 1970er (`ddr1970 ddr_hemd ddr_kittel ddr_mini ddr_arbeiter`).

## Haltungen und Körperformen

![](katalog/kleidung/haltung.jpg)
![](katalog/kleidung/koerper.jpg)

## Kleidungsstücke

`abendkleid` (nur Frau), `arbeitshose`, `arbeitsjacke`, `badeanzug` (nur Frau), `badehose` (nur Mann), `bluse` (nur Frau), `daunenjacke`, `gehrock` (nur Mann), `hemd`, `hemdarbeit`, `hemdkurz`, `hemdstehkragen`, `hemdzu`, `hoodie`, `jacke`, `jeans`, `jogginghose`, `kittelschuerze` (nur Frau), `kleid` (nur Frau), `kniestruempfe`, `laborkittel`, `langrock` (nur Frau), `latzhose`, `leggings`, `mantel`, `minirock` (nur Frau), `parka`, `polo`, `pullover`, `rock` (nur Frau), `rolli`, `sakko`, `schlafhemd`, `schlafhose`, `schlaghose`, `shorts`, `socken`, `stoffhose`, `strickjacke`, `strumpfhose` (nur Frau), `tanktop`, `tshirt`, `warnweste`, `weste`, `zweireiher`

![](katalog/kleidung/einzelteile_1.jpg)
![](katalog/kleidung/einzelteile_2.jpg)

## Schuhe

`sneaker`, `halbschuh`, `stiefel`, `schnuerstiefel`, `gummistiefel`, `sandalen`, `badelatschen`, `ballerinas` (nur Frau), barfuß mit `barfuss:true`

![](katalog/kleidung/schuhe.jpg)

## Zubehör

- Kopfbedeckung (`hut:`): bauhelm, cap, muetze (`bommel:true`), hut, strohhut, zylinder, melone, schiebermuetze, matrosenmuetze, schirmmuetze, schiffchen, barett. Haare legen sich darunter an.
- Brille (`brille:`): rund, eckig, pilot, katze, horn, halbrand, sonnenbrille, schutzbrille, auch `{form,farbe}`
- `kopfhoerer:true` oder Farbe
- Beiwerk (`zusatz:` oder in `teile:`): `krawatte`, `fliege`, `halstuch`, `schal`, `uhr`, `handschuhe`, `arbeitshandschuhe`, `rucksack`, `guertel`, `hosentraeger`

![](katalog/kleidung/zubehoer.jpg)

## Gewebe und Muster

- Gewebe: glatt, jersey, baumwolle, hemdstoff, denim, strick, feinstrick, rippe, cord, leder, lack, wolle, tuch, tweed, fleece, nylon, seide, knopf, metall, reflex, gummi, sohle
- Muster: ohne, streifen, karo, punkte, blumen, nadelstreifen, quer, fischgrat, vichy

![](katalog/kleidung/stoffe.jpg)

## Grenzen

- Tempo (1080×1920, zwei bekleidete Figuren, SwiftShader): etwa 1,2 bis 1,35 s je Bild, das erste Bild 4 bis 6 s. Bau: einfache Kleidung etwa 0,3 s, Anzug mit Weste 1,4 bis 1,9 s je Figur.
- Die Innenseite des Stoffs ist ein eigenes schlichtes Netz (`m.teile.x.userData.innen`) ohne Muster, nur im Mischton.
- Senkrecht gehobene Arme: Jacken- und Kapuzenkragen durchdringen sich am Hals sichtbar. Arme besser bis etwa Kopfhöhe heben oder T-Shirt/Hemd wählen.
- Parka im Sitzen und Rennen: Taschenklappe reißt leicht auf. Sneaker-Schnürung sticht am Hosensaum etwas durch. Sohlen sind in Nahaufnahme recht dick.
- Ärmel sind weit geschnitten, Kragenkanten in Nahaufnahme leicht unruhig.

- Der Stoff ist fertig simuliert und bewegt sich mit dem Skelett. Er schwingt und flattert nicht nach.
- Im Sitzen liegen Rock, Kleid und lange Mäntel an den Oberschenkeln an, der Saum wellt sich dabei etwas und der hintere Teil hängt frei. Mit Stuhl oder Tisch im Bild fällt das kaum auf, Nahaufnahmen des Schoßes besser meiden.
- Bei weit gehobenen Armen gehen Jacke und Weste an der Schulter stark mit hoch.
- Ein neues Stück braucht einen Lauf von `werkzeug/kleid_schnitte.py name:m name:w` (etwa 20 s), kein Zeichenprogramm.
