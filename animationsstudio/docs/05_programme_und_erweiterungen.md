# 05 · Programme und Erweiterungen

Stand: 29.11.2026

**Kurz:** Alles Nötige ist kostenlos – seit dem 29.11.2026 auch die Erzählstimme (Piper). ElevenLabs bleibt eine kostenpflichtige Option für eine ausdrucksstärkere Stimme.

---

## 1. Programme

| Programm | Wofür | Kosten | Stand in dieser Sitzung |
|---|---|---|---|
| **Blender 5.2 LTS** | Szenen bauen, animieren, rendern | kostenlos | 5.2.5 installiert und getestet |
| Python in Blender | führt das Paket `studio` aus | in Blender enthalten | 3.13 |
| **ffmpeg / ffprobe** | Schnitt, Ton, Messwerkzeuge | kostenlos | vorhanden |
| Python 3 mit `numpy`, `opencv-python-headless`, `scipy` | Messwerkzeuge in `qa/` | kostenlos | installiert |
| faster-whisper | Wortzeiten der Sprachaufnahme | kostenlos | vorhanden (aus dem `/horror`-Skill) |
| **Piper** (`piper-tts` 1.8) | kostenlose Erzählstimme, läuft ohne Internet und ohne Konto | kostenlos (Programm GPL-3; Stimme „Thorsten medium“ CC0, siehe unten) | installiert, im Kurzfilm „Drei Wesen“ benutzt |
| Demucs | trennt Stimme von Musik – nur für die Referenzanalyse | kostenlos | einmalig benutzt |
| Schriften Source Sans 3, Source Code Pro | Untertitel, Titelkarte | kostenlos (OFL) | liegen im Repository |
| ElevenLabs | Erzählstimme „Vincent Crowe“ | **kostenpflichtig** (Credits) | Guthaben derzeit aufgebraucht, neu ab 24.12. |

**LTS** heißt Langzeitversion: Blender 5.2 bekommt zwei Jahre lang Fehlerkorrekturen. Deshalb baut das Studio darauf und nicht auf der neuesten Version 5.3.

**Kostenlose Stimme (Piper):** `werkzeuge/stimme_piper.py` spricht jeden Satz einzeln, stellt die Stimme etwas tiefer und misst die Wortzeiten nach. Mit `--zeitplan` lässt sich die Stimme eines fertigen Films tauschen, ohne neu zu rendern: Jeder Satz wird auf Anfang und Länge des alten Satzes gebracht.

**Welche Stimme – die Lizenz entscheidet** (geprüft am 29.11.2026 in den Modellkarten der Stimmen):

| Stimme | Datensatz | weitertrainiert aus | für Videos mit Einnahmen |
|---|---|---|---|
| **`de_DE-thorsten-medium`** (Standard) | Thorsten-Voice, CC0 | „rdh“ (flämisch), CC0 | **ja** – alles CC0 |
| `de_DE-thorsten_emotional-medium` (mit Flüstern, Wut, Schläfrigkeit …) | Thorsten-Voice, CC0 | Thorsten medium | ja – alles CC0 |
| `de_DE-thorsten-high` | Thorsten-Voice, CC0 | „lessac“ (Englisch) – **Forschungslizenz** | unklar, nicht verwenden |
| `de_DE-karlsson-low` | M-AILABS (eigene Lizenz) | „ryan“ (Englisch) | ungeprüft, nicht verwenden |
| `de_DE-pavoque-low` | Pavoque, **CC BY-NC-SA** | „ryan“ (Englisch) | **nein** – nur nicht-kommerziell |

Der erste Schnitt von „Drei Wesen“ war mit `thorsten-high` gesprochen. Nach der Lizenzprüfung ist die Stimme gegen `thorsten-medium` getauscht – mit `--zeitplan`, ohne neues Rendern.

Ehrliche Einordnung: Ich kann Ton nicht hören, nur messen. Gemessen ist: In der fertigen Mischung versteht die Spracherkennung 54 von 56 Wörtern (`qa/verstaendlichkeit.py`), das Tempo liegt bei 140,6 Wörtern pro Minute (Referenz 141,8–143,2), der Grundton nach dem Tieferstellen bei 103 Hz. Wie lebendig die Stimme klingt, musst du beurteilen – freie Stimmen sind erfahrungsgemäß gleichförmiger als ElevenLabs.

Einrichtung (einmal je Rechner oder Sitzung):

```
pip install piper-tts faster-whisper scipy
mkdir -p ~/.piper-voices && cd ~/.piper-voices
for e in onnx onnx.json; do curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/medium/de_DE-thorsten-medium.$e; done
```

---

## 2. Blender-Erweiterungen

**Keine erforderlich.** Das Paket benutzt nur, was in Blender enthalten ist.

| Bestandteil | Benutzt? |
|---|---|
| EEVEE (Standard-Renderer) | ja |
| Cycles (zweiter Renderer, mitgeliefert) | optional, liefert dasselbe Bild |
| Asset-Browser (Bibliotheken) | ja |
| Rigify, Grease Pencil, Compositor, Geometry Nodes | nein |
| Erweiterungen aus dem Online-Katalog | nein |

Das ist Absicht: Jede Erweiterung wäre eine weitere Stelle, die nach einem Blender-Update brechen kann.

---

## 3. Rechner

| Rechner | Was geht | Gemessen |
|---|---|---|
| Cloud-Sitzung wie diese (4 Kerne, keine Grafikkarte) | alles; Endqualität langsam | Entwurf 1,7 s je Bild, Endqualität 7,5–11,4 s je Bild → ein Video etwa 11–14 Stunden |
| eigener PC mit Grafikkarte | alles; Endqualität deutlich schneller | **nicht gemessen** – Skript 00 misst es |

Der Arbeitsspeicher war in keinem Test ein Engpass (Szenen unter 1 GB).

---

## 4. Manuelle Schritte

### Weg A – alles in der Cloud (wie bisher, kein eigener Rechner nötig)

**Du musst nichts tun.** Zu Beginn einer Sitzung führe ich aus:

```
bash animationsstudio/werkzeuge/blender_installieren.sh
```

Das lädt Blender (384 MB) und dauert ein bis zwei Minuten. Der Haken ist allein die Renderzeit für ganze Videos in Endqualität.

### Weg B – Rendern auf deinem eigenen PC (nur falls du willst)

1. **Blender laden:** auf `blender.org/download/lts/` die Version **5.2 LTS** für dein System herunterladen und installieren.
2. **Projekt holen:** das Repository `warum-du-so-denkst-videos` als ZIP von GitHub laden und entpacken (oder mit Git klonen).
3. **Prüfen, ob alles läuft:** eine Eingabeaufforderung im Ordner `animationsstudio` öffnen und eingeben:
   ```
   blender -b --factory-startup -P skripte/00_umgebung_pruefen.py
   ```
   Unter Windows steht statt `blender` der volle Pfad, zum Beispiel `"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"`.
4. **Ergebnis ansehen:** `qa/berichte/umgebung.md` öffnen. Dort stehen die Renderzeiten deines Rechners.
5. **Mir die Datei schicken** – dann weiß ich, ob sich das Rendern bei dir lohnt.

Für das reine Ansehen einer Szene genügt ein Doppelklick auf `projekte/_stilprobe/stilprobe.blend`.

---

## 5. Was nicht verfügbar ist

- **Keine Grafikkarte in der Cloud-Sitzung.** Daran kann ich nichts ändern.
- **Kein Zugriff auf deinen PC.** Weg B müsstest du selbst ausführen.
- **Keine Bild- oder Video-KI** ist Teil dieses Systems. Alles entsteht aus Formen, die das Paket berechnet.
