# Testgeschichte B – Wetter und Umgebung (Auftrag 12)

Kein Film. Eine eigens geschriebene Testgeschichte (2 Szenen, 4 Sätze, 16,3 s): Winterhof bei Schneefall und Wind, danach eine dunkle
Gasse mit Nebel und Gewitter. Sie prüft, ob Textanalyse und Schauplätze die beschriebene Umgebung liefern. Lauf OHNE Rendern:

```bash
blender -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_b_wetter --stil STYLE_002 --ohne-render
```

Ergebnis: Die Kette läuft durch, die Bildanalyse besteht (0 Fehler, 0 Hinweise nach der Selbstkorrektur). Die Textanalyse erkennt
„Nebel“ und „in der Ferne“ nicht. Auswertung in `docs/14_QUALITAETSPRUEFUNG_UND_MEHRFACHTEST.md`, Abschnitt 3.
Probeclips: `docs/clips/14_geschichte_b_winterhof.mp4`, `docs/clips/14_geschichte_b_gasse.mp4`.
