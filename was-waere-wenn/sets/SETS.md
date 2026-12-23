# Kulissen für Folge 1 – Bauplan

Baukasten: `sets/bl.py` (lesen!), Beispiel: `sets/wohnzimmer.py`. Ein Python-File pro Set, Dateiname = Set-Name.
Vorschau: `cd <projekt> && python3 sets/<name>.py` (ca. 3 s je Ansicht) → `build/plates/<name>_<view>_prev.jpg`.
Endbild: `python3 sets/<name>.py --final` (eine Datei `build/plates/<name>_<view>.jpg`, 2112×1188). Rendern ist per Lock serialisiert – bei Endbildern Geduld, im Hintergrund starten.

## Stil (Referenz: `/tmp/claude-0/s/903669065421/scratchpad/ref/four.jpg` und `ref/sheet.jpg`)
Weiche 3D-Spielzeugwelt: satte, warme Farben, abgerundete Kanten, sichtbare Schlagschatten, liebevolle kleine Details
(Regalkram, Blumen, Schilder, Muster), nichts leer oder steril, aber auch nicht ausgefressen (keine reinweißen Flächen großflächig;
bei Bedarf `render(..., exposure=-.3)`). Davor stehen später flache 2D-Figuren mit dicker dunkelblauer Kontur und weißen Köpfen –
darum: KEINE Menschen/Tiere ins Set bauen, Hintergrund hinter den Köpfen eher mittelhell/farbig statt weiß, freie Bodenfläche an den Ankern.

## Kamera
- Augenhöhe 1.0–1.6 m, fast waagerecht, Linse 26–35 mm. Bodenlinie der Figuren im unteren Drittel (Anker y ≈ 850–1020 von 1080).
- `ppm` am Hauptanker: Totale 200–300, Halbtotale 300–420, Nah 480–650 (Erwachsene sind 1.85 m, Kinder 1.0–1.3 m, die Figur soll
  in der Halbtotalen etwa 55–65 % der Bildhöhe haben). Bei Nah-Ansichten darf der Anker-Fußpunkt unter dem Bildrand liegen.
- Anker sind Bodenpunkte (z = 0 bzw. Stufenhöhe). Alle genannten Anker mit genau diesen Namen liefern, gern mehr.
- Dinge, die VOR Figuren gehören (Tischkante, Theke, Geländer vorn), als `fg=[objekte]` an `render` geben.
- Links/rechts im Bild: Kamera schaut nach +y, x nach rechts.
