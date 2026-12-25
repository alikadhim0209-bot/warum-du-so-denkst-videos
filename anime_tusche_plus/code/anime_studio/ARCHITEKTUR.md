# Anime-Studio: technische Architektur (24.12.2026)

**Grundsatz:** Python entscheidet und rechnet (Geschichte, Bewegung, Kamera, Ton, Prüfung). Three.js zeichnet nur fertige Bilddaten.
Dadurch lässt sich jede Bewegung ohne Rendern prüfen. Regeln: siehe `../doku` (allgemeine Regeln Teil A und Befehl `/anime`).
Nur eigene Figuren oder solche mit Nutzungsrechten.

## Ablauf
| Schritt | Modul | Ergebnis |
|---|---|---|
| Geschichte → Drehbuch → Szenenplan | `studio/geschichte.py` | `plan.json` (Ort, Figuren, Handlungen, Dialog, Kamera, Geräusche, Übergang, Zeiten) |
| Figurenzuweisung | `studio/figuren.py` | Maße, Farben, Stimme aus `figuren/*.json` |
| Stimmen | `studio/stimmen.py` | WAV je Satz (Zwischenspeicher nach Textprüfsumme), Lippenform je Bild |
| Animation | `studio/bewegung.py`, `gesicht.py`, `kamera.py` | Gelenkpunkte, Mimik, Kamera je Bild in `film.json` |
| Ton | `studio/ton.py` | `ton.wav` aus Stimmen und Soundbibliothek |
| Storyboard, Rendering | `studio/ausgabe.py` + `zeichner/` | Storyboard-Blatt, MP4 |
| Prüfung | `studio/pruefung.py` | `bericht.json`: FEHLER / WARNUNG / OK, Fehler stoppt vor dem Rendern |

## Datenregeln
- Welt in Pixeln, Boden y = 0, y nach oben, Figur ca. 1400 hoch, 30 Bilder/s.
- Füße werden als Schritte in der Welt geplant: Wer steht, dessen Ballen bleibt exakt liegen (kein Rutschen).
- Handlungen sind Bausteine in `HANDLUNGEN`; neue Bewegung = eine Klasse, überall nutzbar.
- Zeiten kommen aus der Stimme: Szenen dehnen sich nach dem Dialog, nie umgekehrt.

## Aufruf
`python -m studio.pipeline <geschichte.txt> --aus <ordner> [--storyboard] [--rendern] [--vorschau]`
Tests: `python -m unittest discover tests`
