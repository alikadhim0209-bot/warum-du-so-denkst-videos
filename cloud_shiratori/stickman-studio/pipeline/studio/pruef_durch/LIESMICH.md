# pruef_durch – geht eine Figur durch einen Gegenstand? (A4, Ali 14.12.)

Ein gemeinsames Prüfwerkzeug für alle Stickman-Produktionen mit dem banane01-Gerüst
(`voll\regie.json`, `voll\three\szene.json` + `geo.bin`, `voll\figuren_*.py`). Rendert nichts, schreibt nichts in den Produktionsordner.

## Aufruf (vor jedem Render, nach jeder Regie-Änderung)

```
python C:\Users\Alika\stickman-studio\pipeline\studio\pruef_durch\pruef_durch.py <produktion>\voll
```

Rückgabe: `0` = sauber, `1` = Treffer (nicht rendern/liefern, erst Regie reparieren), `2` = Fehler.
Laufzeit: etwa 20 s–2 min je Video (gemessen: handy01, wanze01, probe01, fernseher01).

Nützliche Schalter:

| Schalter | Wirkung |
|---|---|
| `--bilder 600-900` | nur diese Bilder (schnell nach einer Szenen-Änderung) |
| `--figuren FRAU,HUND` | nur diese Tafeln |
| `--tiefe 0.03` | Mindest-Eindringtiefe in m (Standard 3 cm) |
| `--flaeche 12` | Mindest-verdeckte Figurfläche in cm² (Standard 12) |
| `--auflage 0.04` | Auflagezone unter einer Oberseite (Standard 4 cm) |
| `--ohne "Regal\|Pflanze"` | weitere Objektnamen ausschließen (Regex) |
| `--nur "Moebel"` | nur diese Objekte prüfen |
| `--json pfad.json` | alle Treffer als JSON (Pfad außerhalb der Produktion) |
| `--ersatz` | ohne Figurenmodul (grobe Strichfigur aus `pos` + `l/r.ziel`) |
| `--schritt 3` | nur jedes 3. Bild, um Treffer herum alle (etwa 1/3 Zeit; 1–2-Bild-Blitzer können fehlen) |
| `--jobs 6`, `--res 0.2` | Prozesse / Maßstab der Figurenmaske (0,2 = 0,9 cm je Pixel) |

Ausgabe je Treffer-Strecke: Figur, Körperteil (Hand r/l + Ding, Fuß, Unterschenkel, Oberschenkel/Hüfte, Rumpf/Arm, Kopf; Hund),
Gegenstand (`Objekt#Teil`, Mitte x/y/z), Bilder von–bis mit Sekunden (Bild/30), Eindringtiefe, verdeckte Fläche, Pose.

## Wie es rechnet

1. **Welt** aus `geo.bin`: nur Dreiecke in der Nähe der Figuren, zerlegt in zusammenhängende Teile.
   - Körper: exakter Innen-Test mit senkrechten Strahlen auf 2-cm-Raster (auch L-Formen, Sofas, Tische mit Beinen).
   - Dünne Flächen ≥ 40 cm (Wände, Böden, Decken als Ebene): Figurteil liegt **hinter** der Ebene (von der Figur aus) und auf der Fläche (Löcher wie Türen zählen nicht).
   - Aus: Glas/Leucht/Additiv/Licht-Materialien, Himmel/Boden/Gras/Türen/Licht/Schilder/Bilder/Decke (Name; Decke = Bett- und Zimmerdecke), kleine Flächen, Raumhüllen um die Figur, Boden/Teppich unter den Füßen.
   - Bewegt: `b.welt.obj` (an, s, v, r, rzx) und Autos (`b.autos` pos/gier) werden je Bild mitbewegt.
2. **Figur**: die echte Figurenebene je Bild (`pose_fuer`/`male` des Figurenmoduls, klein im Speicher gezeichnet), jeder deckende Pixel
   wird wie in `film.js` auf die Tafel gestellt (Blick zur Kamera, Neigung nick·0,55). Hände, Unterarme, Füße, Unterschenkel, Rumpf
   und gehaltene Dinge zählen also genau so, wie sie gemalt werden.
3. **Treffer**: verdeckte Figurfläche ≥ `--flaeche` mit Tiefe ≥ `--tiefe`, nur was im Kamerabild liegt.
   **Kein Fehler**: Auflegen bis `--auflage` unter einer freien Oberseite (Hand auf Tisch, Ding auf Platte, Sitzen, Liegen) –
   außer die Figur geht direkt unter der Platte weiter (dann ist sie durch); solche „nur durch dünne Platte“-Treffer zählen erst ab 4facher `--flaeche`.
   Boden/Teppich unter den Füßen erst ab 8 cm Einsinken (gemalte Sohlen reichen ~3 cm unter den Fußpunkt).

## Grenzen

- Geknickte Sitztafel (`sitztafel.js`) und andere Sonder-Tafeln von film.js sind nicht nachgebaut: Sitzende werden als flache Tafel geprüft.
- Dinge mit eigener Logik in film.js (Kartons `rg.kartons`, Geld, 3D-Handys, Fotokarten, Türen) werden nicht geprüft.
- Offene oder falsch orientierte Netze (einzelne Blätter, Planen) können als Körper fehlen oder zu groß sein.
- Kamera-Feinheiten (Wackeln, `kk`-Sonderkamera, Roll) fehlen: Bildrand-Treffer können knapp daneben liegen.
- Sehr dünne Stäbe (< 6 cm): Tiefe höchstens halbe Dicke, zählen also erst ab `--tiefe` darunter oder wenn die Figur hindurchgeht.
- Hinter einer Wand stehende Figuren werden nur geprüft, soweit die Wand als Fläche ≥ 40 cm in der Nähe liegt.
