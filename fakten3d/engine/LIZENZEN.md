# Herkunft und Lizenzen der Daten in engine/daten

Jede Gruppe trägt ihre Daten in einem eigenen Abschnitt ein.

## Figur (daten/mensch, erzeugt mit werkzeug/koerper.py, teile.py, ao.py)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `koerper.bin.gz`: Körpernetz hm08, Formziele, Skelett, Skin-Gewichte, Masken | MakeHuman/MPFB2, Kopie aus dem Python-Paket anny 0.6.2 (`data/mpfb2`) | CC0 1.0 (`LICENSE.md` liegt dort bei) |
| `koerper.bin.gz`: 52 Mimik-Regler | „Face Units“ von Mika Suominen, Kopie aus anny 0.6.2 (`data/faceunits01`) | CC0 1.0 (laut Paketbeschreibung von anny) |
| `ao.bin.gz` | selbst berechnet aus dem Körpernetz | wie Körpernetz |
| `teile/*`: Haare (short01–04, bob01/02, long01, ponytail01, Braid01, afro01), Schuhe shoes01–04, Brauen 001–012, Wimpern 01–04, Zähne, Zunge samt Texturen | MakeHuman-Systemteile (MakeHuman Team, Manuel Bastioni, Jonas Hauquier), Kopie aus dem npm-Paket makehuman-data 0.0.2 | siehe Hinweis |

**Hinweis zu `teile/*` (offener Punkt):** Die benutzten Kopien stammen aus einem alten Paket und tragen in den Dateien noch den Vermerk „AGPL3“ (Stand 2014/2015). Das MakeHuman-Projekt hat seine mitgelieferten Teile später unter CC0 1.0 freigegeben: https://raw.githubusercontent.com/makehumancommunity/makehuman/master/LICENSE.md, Abschnitt C („Clothes (any MHCLO-based asset)“, „Textures“, „The base mesh and proxies“). Dass genau diese Dateien darunter fallen, ist daraus abgeleitet und nicht Datei für Datei bestätigt. Sauberer Abschluss: dieselben Teile aus dem heutigen offiziellen Paket „MakeHuman system assets“ neu einlesen (werkzeug/teile.py). static.makehumancommunity.org war aus dieser Umgebung nicht erreichbar.

Vom Paket anny werden nur die CC0-Daten benutzt, kein Programmcode.

## Bühne (daten/hdri, daten/stoffe)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `hdri/*.exr` (18 Umgebungen, 512×256) | Poly Haven, verkleinerte Fassungen aus dem npm-Paket `@pmndrs/assets` | CC0 1.0 (laut Paket und Poly Haven) |
| `stoffe/` ziegel, klinker, dielen, altholz, holz, nussbaum, holzparkett, steinfliesen, mauerstein, sichtbeton, teppich, samt, leinen, karo, Anteil an leder | Fotokacheln aus dem npm-Paket `fitout-assets` 1.2.0, ursprünglich Poly Haven: large_red_bricks, marble_01, brown_leather (Rob Tuytel); whitewashed_brick, interior_tiles (Charlotte Baglioni); oak_wood_planks, concrete_slab_wall (Dimitrios Savva); dark_wooden_planks (Amal Kumar); white_oak_veneer, walnut_veneer (Jenelle van Heerden); herringbone_parquet (Jenelle van Heerden, Sergej Majboroda); poly_wool_herringbone, velour_velvet, rough_linen, wool_boucle (colormass, Rico Cilliers) | CC0 1.0 (Paketangabe CC0-1.0) |
| alle übrigen `stoffe/*` | selbst erzeugt mit `werkzeug/stoffe.py` (prozedural) | eigenes Werk |

Die Fotokacheln wurden mit `werkzeug/stoffe.py` auf 1024 px gebracht, farblich angepasst und als AVIF gespeichert (`_f` Farbe, `_n` Normale + Rauheit, `_h` Höhe).

## Haare und Gesichter (daten/haare)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `haare/straehnen.png` (Strähnen-Atlas 1024×1024) | selbst erzeugt mit `werkzeug/straehnen.py` (prozedural) | eigenes Werk |
| `haare/straehnen_fein.png` (feiner Strähnen-Atlas) | selbst erzeugt mit `werkzeug/straehnen_fein.py` (prozedural) | eigenes Werk |

Alle 36 Frisuren und 10 Bärte in `haare.js` werden zur Laufzeit selbst erzeugt, die 60 Personen in `gesichter.js` sind erfundene Regler-Kombinationen. Die MakeHuman-Haarteile aus `teile/*` werden seitdem nicht mehr automatisch geladen, nur noch nach ausdrücklichem `ladeTeil('bob02')`. Der offene Lizenzpunkt oben betrifft damit im Normalfall nur noch Schuhe, Brauen, Wimpern, Zähne und Zunge.

## Kleidung und Zubehör (daten/kleidung)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `kleidung/*_m.bin.gz`, `*_w.bin.gz` (alle Kleidungsstücke, Schuhe, Beiwerk) | selbst geschneidert mit `werkzeug/schneider.py`, `kleid_*.py`: Zuschnitt auf der Hülle des Körpernetzes hm08 (`helper-tights`, `helper-skirt`), eigene Stoffsimulation, eigene Kragen, Taschen, Knöpfe, Sohlen | eigenes Werk auf Grundlage des Körpernetzes (CC0 1.0, siehe Figur) |
| `kleidung/gewebe.bin.gz` (Gewebe und Muster) | selbst erzeugt mit `werkzeug/kleid_stoffe.py` (prozedural) | eigenes Werk |
| Hüte, Brillen, Kopfhörer | zur Laufzeit in `zubehoer.js` erzeugt | eigenes Werk |

Es werden keine fertigen MakeHuman-Kleider und keine Community-Teile benutzt, auch nicht shoes05/06. Keine Marken, Logos oder Hoheitszeichen. Die Schuhe `shoes01` aus `teile/*` werden nur noch mit `kleidung:'alt'` angezogen.
