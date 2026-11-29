# Wiederholung des Demo-Laufs aus Auftrag 10 (Auftrag 11)

Zweck: Nachweis, dass der alte Weg GESCHICHTE -> STORYBOARD (`skripte/12_geschichte_zu_storyboard.py`, Regie-Standard `OPTIONEN_A10`)
nach allen Aenderungen aus Auftrag 11 dasselbe Ergebnis liefert wie der eingecheckte Stand von Auftrag 10 (Commit `6f563aa`).

Ausgefuehrt am 29.11.2026 in einer Kopie, damit nichts im Repository ueberschrieben wird:

```bash
mkdir KOPIE && cp projekte/demo_automatik/geschichte.txt KOPIE/      # nur die Geschichte: das Drehbuch entsteht neu
blender -b --factory-startup -P skripte/12_geschichte_zu_storyboard.py -- KOPIE --stil STYLE_002 --runden 4
```

Verglichen wurde jede Datei mit `projekte/demo_automatik/` (Byte fuer Byte mit `cmp`, Bilder zusaetzlich Pixel fuer Pixel):

| Datei | Ergebnis |
|---|---|
| `ausgabe/vermessung/sz01..sz03.json` (Bild-fuer-Bild-Vermessung) | gleich (Byte fuer Byte) |
| `ausgabe/videoanalyse_runde1..4.json` | gleich (Byte fuer Byte) |
| `ausgabe/korrekturen.json` | gleich (Byte fuer Byte) |
| `ausgabe/untertitel.ass`, `ausgabe/ton/sz01..sz03_ton.json` | gleich (Byte fuer Byte) |
| `ausgabe/storyboard/*.png` (12 Bilder) | Pixel fuer Pixel gleich (die Dateien unterscheiden sich nur in den PNG-Metadaten) |
| `drehbuch.json`, `ausgabe/plan.json` | nur das Feld `titel` verschieden (= Name des Projektordners) |
| `ausgabe/bericht.json` | nur das Feld `projekt` verschieden (Pfad des Projektordners) |
| `ausgabe/storyboard.png` (Bogen) | nur die Titelzeile verschieden (Projektname), 0,34 % der Pixel, alle in Zeile 9-25 |

Runden wie in Auftrag 10: 3 Fehler / 41 Hinweise -> 1 / 44 -> 3 / 28 -> 1 Fehler / 29 Hinweise, danach keine neue Korrektur.

Ergebnis: **Der alte Weg ist unveraendert.**
