# ElevenLabs: Stimmen und Geräusche

- `stimmen.json` – feste Besetzung mit voice_id und Regieanweisung.
- `stimmen/<folge>/` – Originalaufnahmen (`N_<kapitel>.mp3`, `<SPRECHER>.mp3`).
- `geraeusche/` – 36 Geräusche, Dateiname = Name in den Szenen (`k.sfx('hop', …)`).

**Neue Folge aufnehmen:** Erzähler je Kapitel ein Aufruf (eleven_v4, 1 Take), jede Nebenfigur ein Aufruf für die ganze Folge.
Zeilen in Skript-Reihenfolge, getrennt durch ` [pause]` + Zeilenumbruch. Eine Folge von 16 Minuten kostet rund 7.000 Credits.

**Die Stimme muss gut klingen, zur Emotion passen und darf nie langweilig sein** (feste Vorgabe, gilt ab Folge 8; Folgen 5 bis 7 bleiben, wie sie sind):
- Nicht eine Regie für das ganze Kapitel. Die Anweisung wechselt, sobald die Stimmung wechselt, beim Erzähler etwa alle 2 bis 4 Zeilen, bei Figuren je Zeile passend.
- Grundton trocken, aber hörbar lebendig: Staunen, Hektik, Schadenfreude, Verlegenheit, Stolz, Wärme. Pointe knapp, davor Schwung.
- Leise Stellen nicht nur „quiet, sad“, das wurde in Folge 5 bis 7 oft flach. Besser eine Haltung: „trying to sound casual, hurt underneath“, „warm, a little unsure“.
- Regie von jemand anderem gegenlesen lassen, bevor aufgenommen wird. Vorher den Preis mit `estimate_only` abfragen.
- Danach `python3 engine/betonung.py <folge>`: zeigt flache Zeilen. Wichtige davon einmal neu aufnehmen, bevor Szenen gebaut werden. Dafür `<SPRECHER>_neu.mp3` und `stimmen/<folge>/austausch.json` (`{"PAPA_neu": ["schritt.5"]}`), dann `engine/elevenlabs_zeiten.py <folge>`.
- Vor dem Szenenbau eine kurze Hörprobe in den Chat schicken.

**Zeiten einer neuen Folge aus den Aufnahmen holen** (braucht `pip install faster-whisper`):
1. `python3 engine/elevenlabs_neu.py <folge> hoeren`
2. `python3 engine/elevenlabs_neu.py <folge> schneiden`
3. `python3 engine/tts.py <folge>` erzeugt `voice.wav` und `timeline.json`; danach stehen alle Zeiten fest.

**Auf vorhandene Bilder legen** (Bildzeiten bleiben, Mund wird neu berechnet):
`python3 engine/elevenlabs_stimme.py <folge> audio/elevenlabs/stimmen/<folge>`

**Geräusche aktivieren** (nach `audio/sfx.py`, überschreibt die gleichnamigen erzeugten Klänge in `audio/sfx/`):
`python3 engine/elevenlabs_geraeusche.py audio/elevenlabs/geraeusche`

Geräusche: Modell eleven_text_to_sound_v3, 8 Credits je Take. Kurz und laut beschreiben („Loud …, one short …“),
Wörter wie „soft“ und „dry“ ergaben mehrmals fast stumme Dateien. Danach Pegel prüfen.
