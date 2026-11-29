# Nachprüfung der Testsequenz mit den Regeln aus Auftrag 12

Die Testsequenz aus Auftrag 11 (Lauf 3, `../ausgabe/`) ist hier **nicht neu gerendert**, sondern nur neu vermessen und ausgewertet.

```bash
blender -b --factory-startup -P skripte/16_kette_nachmessen.py -- projekte/test_kette --aus projekte/test_kette/nachpruefung_a12
```

| Datei | Inhalt |
|---|---|
| `vermessung/` | dieselben Szenen wie Lauf 3, vermessen mit dem erweiterten `qa/szene_vermessen.py` (zusätzlich Kopfumriss). Alle älteren Messfelder sind gleich: es ist nachweislich dieselbe Bildfolge |
| `videoanalyse_a11.json` | alter Regelstand: Byte für Byte gleich mit `../ausgabe/videoanalyse_kontrolle.json` (0 Fehler, 1 Hinweis) |
| `videoanalyse_a12.json` | neuer Regelstand: 1 Fehler (Bommel oben angeschnitten, 11,0–13,7 s), 3 Hinweise |
| `nachmessung.json` | Zusammenfassung beider Auswertungen |
| `kette_ohne_render/` | die Kette `skripte/13 --ohne-render` mit den neuen Regeln in einer Kopie des Projekts: Die Selbstkorrektur behebt den Bommel-Anschnitt in zwei Versuchen (Kontrolle: 0 Fehler, 3 Hinweise). Nicht gerendert |
