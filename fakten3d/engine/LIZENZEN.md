# Herkunft und Lizenzen der Daten in engine/daten

Jede Gruppe trägt ihre Daten in einem eigenen Abschnitt ein.

## Figur (daten/mensch, erzeugt mit werkzeug/koerper.py, eigene_teile.py, ao.py)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `koerper.bin.gz`: Körpernetz hm08, Formziele, Skelett, Skin-Gewichte, Masken | MakeHuman/MPFB2, Kopie aus dem Python-Paket anny 0.6.2 (`data/mpfb2`) | CC0 1.0 (`LICENSE.md` liegt dort bei) |
| `koerper.bin.gz`: 52 Mimik-Regler | „Face Units“ von Mika Suominen, Kopie aus anny 0.6.2 (`data/faceunits01`) | CC0 1.0 (laut Paketbeschreibung von anny) |
| `ao.bin.gz` | selbst berechnet aus dem Körpernetz | wie Körpernetz |
| `teile/wimpern1–4` (Netz und Bild) | selbst erzeugt mit `werkzeug/eigene_teile.py`: Bänder über den Lidkanten-Hilfsflächen des Körpernetzes, Haare gezeichnet | eigenes Werk auf Grundlage des Körpernetzes (CC0 1.0) |
| `teile/kiefer` (nur Messpunkte, wird nicht gezeichnet) | selbst erzeugt mit `werkzeug/eigene_teile.py` aus den Hilfsgruppen `helper-upper/lower-teeth` | wie Körpernetz |
| Zähne, Zahnfleisch, Zunge | zur Laufzeit in `mund.js` erzeugt | eigenes Werk |
| Brauen | zur Laufzeit in `brauen.js` erzeugt | eigenes Werk |

**Quellen, geprüft am 24.12.2026:**
- MPFB2, `LICENSE.md`, Abschnitt C (https://raw.githubusercontent.com/makehumancommunity/mpfb2/master/LICENSE.md): Körpernetz, Formziele, Skelette, Texturen und „JSON data with mesh information“ sind „released under CC0 1.0 Universal“. Der volle CC0-Text liegt der benutzten Kopie bei (anny 0.6.2, `data/mpfb2/LICENSE.md`).
- MakeHuman, `LICENSE.md`, Abschnitt C (https://raw.githubusercontent.com/makehumancommunity/makehuman/master/LICENSE.md): dieselbe Aussage für „the base mesh and proxies, targets, textures, clothes, poses“. Der Programmcode bleibt AGPL und wird hier nicht benutzt.
- anny 0.6.2, `METADATA`, Abschnitt License: „data/mpfb2“ und „data/faceunits01“ (Face Units von Mika Suominen) ausdrücklich CC0 1.0. Der Code von anny steht unter Apache 2.0 und wird hier nicht benutzt.

**Entfernt am 24.12.2026:** alle früheren `teile/*` aus dem npm-Paket makehuman-data 0.0.2 (Haarteile, Schuhe shoes01–04, Brauen 001–012, Wimpern 01–04, Zähne, Zunge) samt `werkzeug/teile.py`. Die Dateien trugen den Vermerk „AGPL3“. Wahrscheinlich fallen sie unter die spätere CC0-Freigabe, Datei für Datei ließ sich das aber nicht bestätigen (static.makehumancommunity.org war nicht erreichbar). Die Option `kleidung:'alt'`, die shoes01 brauchte, ist mit entfallen.

## Bühne (daten/hdri, daten/stoffe)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `hdri/*.exr` (18 Umgebungen, 512×256) | Poly Haven, verkleinerte Fassungen aus dem npm-Paket `@pmndrs/assets` | CC0 1.0 (laut Paket und Poly Haven) |
| `stoffe/` ziegel, klinker, dielen, altholz, holz, nussbaum, holzparkett, steinfliesen, mauerstein, sichtbeton, teppich, samt, leinen, karo, Anteil an leder | Fotokacheln aus dem npm-Paket `fitout-assets` 1.2.0, ursprünglich Poly Haven: large_red_bricks, marble_01, brown_leather (Rob Tuytel); whitewashed_brick, interior_tiles (Charlotte Baglioni); oak_wood_planks, concrete_slab_wall (Dimitrios Savva); dark_wooden_planks (Amal Kumar); white_oak_veneer, walnut_veneer (Jenelle van Heerden); herringbone_parquet (Jenelle van Heerden, Sergej Majboroda); poly_wool_herringbone, velour_velvet, rough_linen, wool_boucle (colormass, Rico Cilliers) | CC0 1.0 (Paketangabe CC0-1.0) |
| alle übrigen `stoffe/*` | selbst erzeugt mit `werkzeug/stoffe.py` (prozedural) | eigenes Werk |

Küstenlinien der Erde (`engine/welt/land.js`): Natural Earth 1:50 Mio., gemeinfrei, aufbereitet aus dem npm-Paket `world-atlas` (ISC).

Die Fotokacheln wurden mit `werkzeug/stoffe.py` auf 1024 px gebracht, farblich angepasst und als AVIF gespeichert (`_f` Farbe, `_n` Normale + Rauheit, `_h` Höhe).

## Haare und Gesichter (daten/haare)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `haare/straehnen.png` (Strähnen-Atlas 1024×1024) | selbst erzeugt mit `werkzeug/straehnen.py` (prozedural) | eigenes Werk |
| `haare/haaratlas.png` (Strähnen, Härchen, Kringel für Haare und Bärte) | selbst erzeugt mit `werkzeug/haaratlas.py` (prozedural) | eigenes Werk |
| `haare/straehnen_fein.png` (feiner Strähnen-Atlas) | selbst erzeugt mit `werkzeug/straehnen_fein.py` (prozedural) | eigenes Werk |

Alle 36 Frisuren und 10 Bärte in `haare.js` werden zur Laufzeit selbst erzeugt, die 60 Personen in `gesichter.js` sind erfundene Regler-Kombinationen.

## Kleidung und Zubehör (daten/kleidung)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `kleidung/*_m.bin.gz`, `*_w.bin.gz` (alle Kleidungsstücke, Schuhe, Beiwerk) | selbst geschneidert mit `werkzeug/schneider.py`, `kleid_*.py`: Zuschnitt auf der Hülle des Körpernetzes hm08 (`helper-tights`, `helper-skirt`), eigene Stoffsimulation, eigene Kragen, Taschen, Knöpfe, Sohlen | eigenes Werk auf Grundlage des Körpernetzes (CC0 1.0, siehe Figur) |
| `kleidung/gewebe.bin.gz` (Gewebe und Muster) | selbst erzeugt mit `werkzeug/kleid_stoffe.py` (prozedural) | eigenes Werk |
| Hüte, Brillen, Kopfhörer | zur Laufzeit in `zubehoer.js` erzeugt | eigenes Werk |

Es werden keine fertigen MakeHuman-Kleider und keine Community-Teile benutzt, auch nicht shoes05/06. Keine Marken, Logos oder Hoheitszeichen.

## Schrift, Programmbibliotheken, Ton

| Datei | Herkunft | Lizenz |
|---|---|---|
| `engine/schrift/Montserrat.ttf` (Untertitel, Schrift im Bild) | Montserrat 9.000, © 2011 The Montserrat Project Authors (https://github.com/JulietaUla/Montserrat), laut Namenstabelle der Datei | SIL Open Font License 1.1 (kein CC0; Nutzung in Videos frei, Weitergabe der Schriftdatei nur mit Lizenzhinweis) |
| `three` 0.180.0 (über npm, nicht im Repo) | three.js | MIT |
| `n8ao` 2.1.2 (über npm, nicht im Repo) | n8ao | CC0 1.0 |
| `postprocessing` 6.39.6 (über npm, nicht im Repo) | pmndrs/postprocessing | Zlib |
| Geräusche und Musikbett | zur Laufzeit in `ton.py` erzeugt | eigenes Werk |

Die Sprachaufnahmen `videos/*/stimme.mp3` lagen fertig vor; ihre Herkunft ist hier nicht geprüft.
