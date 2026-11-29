# Testgeschichte A – Rennen (Auftrag 12)

Kein Film. Eine eigens geschriebene Testgeschichte (1 Szene, 4 Sätze, 14,2 s), mit der die Kette `skripte/13_geschichte_zu_video.py`
OHNE Rendern durch alle Planungs- und Prüfstufen läuft. Sie prüft: Gehen → Gefahr → Wegrennen → Stehenbleiben.

```bash
blender -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_a_rennen --stil STYLE_002 --ohne-render
blender -b --factory-startup -P skripte/19_kette_probeclip.py -- projekte/test_a_rennen --von 7.0 --bis 11.0 --aus CLIP.mp4   # kurzer Probeclip
```

Ergebnis: Die Kette läuft durch; die Prüfung fällt zu Recht durch (3 Fehler, 6 Hinweise). Die Figur rennt praktisch auf der Stelle
(0,34 m in 2,4 s), weil sie vorher zum Bühnenrand gegangen ist. Auswertung in `docs/14_QUALITAETSPRUEFUNG_UND_MEHRFACHTEST.md`, Abschnitt 3.
Probeclip: `docs/clips/14_geschichte_a_rennen.mp4`.
