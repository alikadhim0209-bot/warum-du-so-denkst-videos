# Testsequenz in der Umgebungsstufe „deutlich“ (Auftrag 11)

Kein Film. Dieselbe Testgeschichte, dasselbe Drehbuch und dieselbe Stimme wie `projekte/test_kette`, nur mit
`--lebendig deutlich`. So lassen sich beide Testsequenzen direkt vergleichen:

- `projekte/test_kette/ausgabe/video_test.mp4` – Standardstufe `voll`
- `projekte/test_kette_deutlich/ausgabe/video_test.mp4` – neue Stufe `deutlich` (nicht Standard, Vorschlag V4)

```bash
blender -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_kette_deutlich --stil STYLE_002 --qualitaet sendung --lebendig deutlich
```

Die Stimme wurde aus `projekte/test_kette` übernommen (gleicher Sprechtext, deshalb überspringt die Kette Schritt 3).
Sie liegt nur lokal und nicht im Repository. Fehlt sie, erzeugt die Kette sie neu.
Der Ton ist gemessen, aber von keinem Menschen angehört.
