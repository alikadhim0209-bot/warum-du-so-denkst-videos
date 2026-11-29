# Drei Wesen – Kurzfilm, 30 Sekunden

Der erste Film aus dem Animationsstudio: Mittagsfrau, Krampus und Nachtkrapp in Bewegung, mit kostenloser Erzählstimme, Ton und Untertiteln.

**Video:** [`video.mp4`](video.mp4) · 1080 × 1920, 30 Bilder/s, 30,0 s, 13 MB
**Bilder aus allen Einstellungen:** [`einstellungen.jpg`](einstellungen.jpg)
**Endabnahme:** [bestanden mit 1 Hinweis](../../qa/berichte/drei_wesen_endabnahme.md)

## Text

> Meine Großmutter hat mir von drei Wesen erzählt. Die Mittagsfrau. Sie wartet mittags im Kornfeld, mit einer Sichel in der Hand. Der Krampus. Er kommt im Dezember, mit Kette und Rute. Und der Nachtkrapp. Er holt Kinder, die nachts noch draußen sind. Ich habe nie daran geglaubt. Bis gestern Nacht etwas an mein Fenster geklopft hat.

56 Wörter, gesprochen in 24,1 Sekunden (140,6 Wörter pro Minute; Referenz 141,8–143,2).

## Aufbau

| Zeit | Szene | Was passiert | Einstellungen |
|---|---|---|---|
| 0,0–3,5 s | Dorfstraße bei Nacht | das Kind geht auf die flackernde Laterne zu, die Kamera geht mit | 1 |
| 3,5–9,1 s | Kornfeld am Mittag | die Mittagsfrau gleitet heran und hebt die Sichel – Kamerasprung auf ihr Gesicht, sie neigt den Kopf und sieht uns an | 2 |
| 9,1–14,1 s | Winterhof | der Krampus stampft in drei Schritten heran, schüttelt die Rute – Sprung auf sein Gesicht, die Zunge schlägt | 2 |
| 14,1–19,0 s | Gasse | der Nachtkrapp hüpft heran, breitet die Schwingen aus, ruckt mit dem Kopf | 1 |
| 19,0–30,0 s | Kinderzimmer | das Kind lächelt – harter Schnitt: Zimmer mit Fenster, der Rabe hüpft heran und klopft dreimal – Sprung auf die Augen, sein Blick springt zu uns | 3 |

Übergänge: drei Abblenden (4 + 4 Bilder bis auf 25 % Helligkeit), zwei harte Schnitte, drei Kamerasprünge zu je 14 Bildern, Schlussblende 0,5 s.

## Prüfergebnisse

| Stufe | Ergebnis | Bericht |
|---|---|---|
| Szenen (5) | alle bestanden – Augenregel der Monster, Bildaufbau, Bewegungen, Licht, Technik | `qa/berichte/drei_wesen_sz0*.md` |
| gerenderte Bilder (900) | bestanden – keine fehlenden, schwarzen oder springenden Bilder | `qa/berichte/drei_wesen_render.md` |
| Ton | −16,4 LUFS, Spitze −1,5 dBTP; Stimme im Mittel 12,4 dB über Musik und Effekten | `ton_bericht.json` |
| Verständlichkeit | die Spracherkennung versteht in der fertigen Mischung 54 von 56 Wörtern | `qa/berichte/drei_wesen_verstaendlichkeit.json` |
| Endabnahme | **bestanden mit 1 Hinweis**: 10 Einstellungen sind etwas mehr, als die Referenzen in 30 s haben (6–8) | `qa/berichte/drei_wesen_endabnahme.md` |

**Zwei Fassungen.** Die erste Fassung fiel in der Endabnahme durch (5 Fehler, 5 Hinweise; `qa/berichte/drei_wesen_fassung1_endabnahme.md`): sechs harte Kamerasprünge, Zoom in jeder Einstellung, Ton in den Sprechpausen zu dicht. In der Endfassung ist die Kamera ruhiger, der Ton um die Stimme herum leiser, und der Rabe zuckt in der Großaufnahme nur noch – ein großer Kopfruck verschob dort das ganze Bild und wirkte wie ein Schnitt.

## Fassung v2 (Auftrag 09)

Die Qualitätsprüfung in Auftrag 09 hat in v1 sichtbare Fehler gemessen. Fassung v2 behebt sie, ohne v1 anzutasten: v2 hat eigene Szenen, Bilder, Mischung und eigenes Video. Ausführlich: `docs/09_QUALITAETSPRUEFUNG_UND_VERBESSERUNGEN_ZUSAMMENFASSUNG.md`.

| Stelle | v1 | v2 |
|---|---|---|
| Dorfstraße 0–3,5 s | Füße rutschen bis 23,5 cm je Schritt; beim Schrittgeräusch schweben sie | Gang mit festem Standfuß (`AN_Gehen_Bodenkontakt`), Rutschweg ≤ 0,3 cm |
| Kornfeld 6–7,8 s | Ährenkranz ragt oben aus dem Bild | ruhigerer Push-in (1,8 %/s), 4 % Luft |
| Winterhof 9–12,6 s | Hufe gleiten bis 45 cm, Hörner oben abgeschnitten | Stampfen mit festem Huf, 4 % Luft über den Hörnern |
| Winterhof 13–14 s | Gesicht dunkel | warmes Gesichtslicht: Helligkeit 60 → 71, Faltenkontrast 28 → 36 |
| Gasse 17,8–18,5 s | Kopfruck springt | weicher Kopfruck |
| Zimmer 21–26 s | Kopf des Kindes am linken Rand | feste Einstellung, 3,5 % Luft |
| Zimmer 27,5–28,5 s | Kopfzucken in der Großaufnahme | langsames Kopfneigen |
| Ton 3,3 s | Windstoß von einer Schnittregel abgeschnitten | Regel behoben (`ton_v2.wav`) |

**Video:** [`video_v2.mp4`](video_v2.mp4) · 1080 × 1920, 30 Bilder/s, 30,0 s, 12,9 MB.

| Prüfung | Ergebnis |
|---|---|
| Bildfolge | bestanden, 900 Bilder |
| Endabnahme | **bestanden ohne Hinweis**; streng 12 von 22 Stilmerkmalen im Referenzbereich (v1: 9) |
| Bildanalyse | 0 Fehler (v1: 14) |
| Ton-Bild | bestanden mit Hinweisen (Windstoß und Knacken schwach) |
| Verständlichkeit | 54 von 56 Wörtern |

```bash
B=/opt/blender/blender; PY=python
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --fassung v2 --render sendung     # nur fehlende Bilder
$PY werkzeuge/tonmischung.py projekte/drei_wesen --szenen szenen_v2 --aus ton_v2            # ton.wav bleibt unberührt
$PY werkzeuge/zusammenbau.py projekte/drei_wesen --bilder bilder_v2_sendung --ton ton_v2.wav --aus video_v2.mp4
```

Für v1 baut `bauen.py` ohne `--fassung` die Bilder genau wie geliefert: Der Bild-Zeitplan steht in `sprechzeiten_bild.json`, weil die Stimme nach dem Rendern getauscht wurde.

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
| `untertitel.ass`, `wortzeiten_messung.json` | Untertitel und Namenstafeln; Wortzeiten für die Messung | `werkzeuge/zusammenbau.py` |
| `video.mp4` | der Film | `werkzeuge/zusammenbau.py` |

Nicht im Repository, weil jederzeit neu erzeugbar: die Szenendateien `szenen/*.blend`, die 900 Einzelbilder `bilder_sendung/`, die Mischung `ton.wav`.

## Neu bauen

```bash
cd animationsstudio
B=/opt/blender/blender; PY=python                       # PY braucht piper-tts, faster-whisper, numpy, scipy, opencv
$PY werkzeuge/stimme_piper.py projekte/drei_wesen/sprechtext.json       # nur wenn sich der Text aendert
$B -b --factory-startup -P skripte/01_bibliothek_bauen.py               # Bibliothek aktuell halten
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --standbilder    # Szenen bauen, pruefen, Kontrollbilder
$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --render sendung # 900 Bilder (ohne Grafikkarte rund 65 Minuten)
$PY qa/bildfolge_pruefen.py projekte/drei_wesen
$PY werkzeuge/tonmischung.py projekte/drei_wesen
$PY werkzeuge/zusammenbau.py projekte/drei_wesen
$PY qa/videometrik.py projekte/drei_wesen/video.mp4 --out qa/berichte --tag drei_wesen
$PY qa/audiometrik.py projekte/drei_wesen/video.mp4 --out qa/berichte --tag drei_wesen --woerter projekte/drei_wesen/wortzeiten_messung.json
$PY qa/stilvergleich.py qa/berichte/drei_wesen --soll-dauer 29.5 30.5
$PY qa/verstaendlichkeit.py projekte/drei_wesen --ton video.mp4
```

## Stimme

Kostenlos, ohne Konto und lizenzrechtlich sauber: **Piper** mit der deutschen Stimme „Thorsten“ in mittlerer Qualität (`de_DE-thorsten-medium`). Datensatz und Grundmodell sind CC0, also auch für Kanäle mit Einnahmen frei. Die Stimme ist 1,25-fach gedehnt und zwei Halbtöne tiefer gestellt.

Der erste Schnitt war mit `de_DE-thorsten-high` gesprochen. Dieses Modell ist aus einer englischen Stimme weitertrainiert, deren Daten nur eine Forschungslizenz haben. Deshalb ist die Stimme getauscht, ohne neues Rendern:

```bash
python werkzeuge/stimme_piper.py projekte/drei_wesen/sprechtext.json --zeitplan <alter sprechzeiten.json>
```

Jeder Satz der neuen Stimme wird auf Anfang und Länge des alten Satzes gebracht. Die Satzgrenzen weichen höchstens 0,01 s ab, einzelne Wörter höchstens 0,12 s. Danach Tonmischung und Zusammenbau neu laufen lassen. Welche Stimmen sonst in Frage kommen, steht mit Lizenz in `docs/05_programme_und_erweiterungen.md`.
