# Testsequenz der Produktionskette (Auftrag 11)

Kein Film – eine kurze, eigens geschriebene Testgeschichte (4 Sätze, 2 Szenen), mit der die ganze Kette
`skripte/13_geschichte_zu_video.py` einmal von der Geschichte bis zum fertigen MP4 durchläuft:
Drehbuch, Stimme, Zeitplan aus der Stimme, Szenen, Prüfung und Selbstkorrektur, Storyboard, Ton, Untertitel,
Rendern (Sperre: höchstens 15 s ohne Freigabe), Qualitätskontrolle, Export.

```bash
blender -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_kette --stil STYLE_002
```

Ergebnisse in `ausgabe/`: `produktion.json` (jeder Schritt mit Status und Messwerten), `plan.json`, `bericht.json`,
`storyboard.png`, `video_test.mp4`; Zwischendateien (Stimme, Ton, Spuren, Untertitel) in `ausgabe/produktion/`.
Der Ton ist gemessen, aber von keinem Menschen angehört.

## Läufe

| Lauf | Aufruf | Ergebnis | Belege |
|---|---|---|---|
| 1 | `--stil STYLE_002` (halbe Auflösung „entwurf“, Stufe `voll`) | ganz durchgelaufen; deckte mehrere Fehler auf (siehe `docs/13`, Abschnitt 2) | `lauf1_belege/` |
| 2 | `--qualitaet sendung --lebendig deutlich` | Selbstkorrektur bestätigt; beim Rendern angehalten, weil noch ohne Abstandsregel gebaut | `lauf2_belege/` |
| 3 | `--qualitaet sendung --lebendig deutlich` | ganz durchgelaufen = `ausgabe/` | `ausgabe/` |

**Achtung:** Lauf 2 und 3 liefen trotz `--lebendig deutlich` in der Stufe `voll` (Fehler der Kette, inzwischen behoben:
ein ausdrücklich angegebenes `--lebendig` gilt jetzt für alle Szenen). Lauf 3 lässt sich deshalb mit dem korrigierten Code so
nachstellen: `--stil STYLE_002 --qualitaet sendung` (ohne `--lebendig`). Dieselbe Geschichte in `deutlich`: `projekte/test_kette_deutlich`.
