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

**Neue Folgen: nur ElevenLabs** (Regel von Ali, 26.12.). `engine/mix.py` nimmt ab Folge 5 nur `audio/sfx_el/` und `audio/musik_el/` und bricht ab, wenn etwas fehlt.
- `musik/<stimmung>.mp3` anlegen (Name wie in `k.mood(…)`), Klangteppiche bis 30 Sekunden, nahtlos wiederholbar.
- Dauerklänge heißen `d_…` (`d_regen`, `d_auto`, `d_herzschlag`, `d_herzrasen`) und bleiben in voller Länge.
- Ohne ElevenLabs-Fassung und deshalb für neue Folgen gesperrt: aww bass_drop bigthud boing brake bubbles click ding drum fail freeze glass horn magic plopp pop punch quack shiver slide_down slide_up snow spark streng suspense_hit tada tick tock unfreeze whistle whoosh zip, dazu alle bisherigen Musikstimmungen. Vor Folge 5 aus der Sammlung holen oder neu machen.

- Musik aus der gemeinsamen Sammlung (Stand 26.12., vor dem Einsatz anhören): `froehlich`/`neugierig` = musik-verspielt_1/_2, `spannung` = musik-spannung_1/_2, `ruhig` = musik-warm_1/_2, `schleich` = spannung_teppich, geigen_steigen oder drone_dunkel (Horror-Liste). Es fehlen `gemuetlich`, `traurig`, `gross`, `ende`: erst machen, wenn die nächste Folge ansteht (30 bis 120 Credits je Stück, Stimmen gehen vor), dann dem Büro melden.

**Geräusche aktivieren** (für Folge 1 bis 4 nach `audio/sfx.py`, überschreibt die gleichnamigen erzeugten Klänge in `audio/sfx/`):
`python3 engine/elevenlabs_geraeusche.py audio/elevenlabs/geraeusche`

Geräusche: Modell eleven_text_to_sound_v3, 8 Credits je Take. Kurz und laut beschreiben („Loud …, one short …“),
Wörter wie „soft“ und „dry“ ergaben mehrmals fast stumme Dateien. Danach Pegel prüfen.
