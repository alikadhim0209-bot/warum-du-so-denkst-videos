# Testgeschichte C – Zwei Monster (Auftrag 12)

Kein Film. Eine eigens geschriebene Testgeschichte (1 Szene, 4 Sätze, 14,2 s): Die Hauptfigur trifft in der Gasse auf den Krampus und
den Nachtkrapp. Sie prüft, ob zwei Monster räumlich getrennt bleiben. Lauf OHNE Rendern:

```bash
blender -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_c_zwei_monster --stil STYLE_002 --ohne-render
python qa/figurenabstand.py projekte/test_c_zwei_monster/ausgabe/vermessung
```

Ergebnis: Die Kette läuft durch, die Bildanalyse meldet 0 Fehler und 14 Hinweise. Sie hat aber keine Regel für Figuren, die sich
berühren: Das neue Messwerkzeug `qa/figurenabstand.py` meldet zwei Hinweise (Krampus 0,9 m neben dem Kind, sein Arm liegt über ihm;
beide Monster 0,94 m auseinander in derselben Tiefe). Auswertung in `docs/14_QUALITAETSPRUEFUNG_UND_MEHRFACHTEST.md`, Abschnitt 3.
Probeclip: `docs/clips/14_geschichte_c_zwei_monster.mp4`.
