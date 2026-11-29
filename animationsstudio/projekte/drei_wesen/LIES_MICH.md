# Drei Wesen – Kurzfilm, 30 Sekunden

Der erste Film aus dem Animationsstudio: Mittagsfrau, Krampus und Nachtkrapp in Bewegung, mit kostenloser Erzählstimme, Ton und Untertiteln.

**Fertiges Video:** folgt, sobald das Rendern fertig ist · 1080 × 1920, 30 Bilder/s, 30,0 s
**Alle Einstellungen auf einen Blick:** [`einstellungen.jpg`](einstellungen.jpg)

## Text

> Meine Großmutter hat mir von drei Wesen erzählt. Die Mittagsfrau. Sie wartet mittags im Kornfeld, mit einer Sichel in der Hand. Der Krampus. Er kommt im Dezember, mit Kette und Rute. Und der Nachtkrapp. Er holt Kinder, die nachts noch draußen sind. Ich habe nie daran geglaubt. Bis gestern Nacht etwas an mein Fenster geklopft hat.

56 Wörter, gesprochen in 24,1 Sekunden (139,5 Wörter pro Minute; Referenz 141,8–143,2).

## Aufbau

| Zeit | Szene | Was passiert | Einstellungen |
|---|---|---|---|
| 0,0–3,5 s | Dorfstraße bei Nacht | das Kind geht auf das Laternenlicht zu | 1 |
| 3,5–9,1 s | Kornfeld am Mittag | die Mittagsfrau gleitet heran, hebt die Sichel, neigt den Kopf und sieht in die Kamera | 2 |
| 9,1–14,1 s | Winterhof | der Krampus stampft heran, schüttelt die Rute, die Zunge schlägt | 2 |
| 14,1–19,0 s | Gasse | der Nachtkrapp hüpft heran, breitet die Schwingen aus, ruckt mit dem Kopf | 2 |
| 19,0–30,0 s | Kinderzimmer | das Kind im Bett – der Rabe erscheint am Fenster, klopft dreimal, sein Blick springt zu uns | 4 |

Übergänge: drei Abblenden (4 + 4 Bilder bis auf 25 % Helligkeit), ein harter Schnitt, Schlussblende 0,5 s.

## Dateien

| Datei | Inhalt | Entsteht durch |
|---|---|---|
| `sprechtext.json` | Sätze, Pausen, Stimme, Tempo | von Hand |
| `stimme.wav`, `sprechzeiten.json` | Erzählstimme und die Zeit jedes Wortes | `werkzeuge/stimme_piper.py` |
| `bauen.py` | Drehbuch als Bauskript: Schauplätze, Figuren, Bewegungen, Kamera | von Hand |
| `szenen/*_ton.json` | Tonereignisse je Szene (Schritte, Klopfen, Einschläge) | `bauen.py` |
| `tonplan.json` | Spannungskurve der Musik, Pegel-Korrekturen | von Hand |
| `ton_bericht.json` | Messwerte der Mischung | `werkzeuge/tonmischung.py` |
| `film.json` | Akzentfarbe, Übergänge, Namenstafeln | von Hand |
| `untertitel.ass` | Untertitel und Namenstafeln | `werkzeuge/zusammenbau.py` |
| `video.mp4` | der Film | `werkzeuge/zusammenbau.py` |

Nicht im Repository, weil jederzeit neu erzeugbar: die Szenendateien `szenen/*.blend`, die 900 Einzelbilder `bilder_sendung/`, die Mischung `ton.wav`.

## Neu bauen

```bash
cd animationsstudio
B=/opt/blender/blender; PY=python                       # PY braucht piper-tts, faster-whisper, numpy, scipy, opencv
$PY werkzeuge/stimme_piper.py projekte/drei_wesen/sprechtext.json       # nur wenn sich der Text aendert
$B -b --factory-startup -P skripte/01_bibliothek_bauen.py               # Bibliothek aktuell halten
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --standbilder    # Szenen bauen, pruefen, Kontrollbilder
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --render sendung # 900 Bilder (ohne Grafikkarte rund 70 Minuten)
$PY werkzeuge/tonmischung.py projekte/drei_wesen
$PY werkzeuge/zusammenbau.py projekte/drei_wesen
$PY qa/videometrik.py projekte/drei_wesen/video.mp4 --out qa/berichte --tag drei_wesen
$PY qa/audiometrik.py projekte/drei_wesen/video.mp4 --out qa/berichte --tag drei_wesen --woerter projekte/drei_wesen/wortzeiten_messung.json
$PY qa/stilvergleich.py qa/berichte/drei_wesen --soll-dauer 29.5 30.5
```

## Stimme

Kostenlos und ohne Konto: **Piper** mit der deutschen Stimme „Thorsten“ (`de_DE-thorsten-high`, frei lizenziert). Tempo 1,25-fach gedehnt, zwei Halbtöne tiefer gestellt. Wer eine andere Stimme will, ändert in `sprechtext.json` die Zeile `"stimme"` und startet Schritt 1 neu – Bild, Ton und Untertitel richten sich danach von selbst neu aus.
