# ElevenLabs: Stimmen und Geräusche

- `stimmen.json` – feste Besetzung mit voice_id und Regieanweisung.
- **Ab der nächsten neuen Folge spricht Ben die Hauptfigur (DU) statt Thomas** (Regel von Ali, 26.12.). „Ben – Effortless and Casual", `aTTiK3YzK3dXETpuDE2h`. Für DU keine Anweisungen wie heiser, gehaucht oder kippende Stimme. Vor der ganzen Aufnahme 3 bis 4 Sätze als Hörprobe zeigen; **Stand 26.12.: Alis Ja zur Hörprobe steht noch aus, bis dahin nichts mit Ben aufnehmen.** Alle anderen Stimmen bleiben. `DU` in `stimmen.json` gilt für Folge 1 bis 4.
- `stimmen/<folge>/` – Originalaufnahmen (`N_<kapitel>.mp3`, `<SPRECHER>.mp3`).
- `geraeusche/` – 36 Geräusche, Dateiname = Name in den Szenen (`k.sfx('hop', …)`).

**Neue Folge aufnehmen:** Erzähler je Kapitel ein Aufruf (eleven_v4, 1 Take), jede Nebenfigur ein Aufruf für die ganze Folge.
Zeilen in Skript-Reihenfolge, getrennt durch ` [pause]` + Zeilenumbruch. Eine Folge von 16 Minuten kostet rund 7.000 Credits.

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
