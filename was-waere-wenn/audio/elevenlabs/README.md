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

**Hauptfigur DU ab Folge 11: Ben** (Vorgabe, `stimmen.json`; der Erzähler Enno bleibt, die Folgen 5 bis 10 werden nicht neu aufgenommen):
- Gleich zügig aufnehmen (`brisk`, `quick`). DU nie nachträglich mit rubberband schneller machen, also neue Folgen nicht bei `TEMPO` in `engine/elevenlabs_zeiten.py` eintragen.
- Bei DU keine Anweisungen wie `hoarse`, `raspy`, `breathy`, `whispering`, `voice cracking`.
- Spricht Ben in einer Folge schon eine andere Rolle, bekommt diese Rolle eine andere Stimme.
- Vor der ganzen Aufnahme 3 bis 4 Sätze von DU als Hörprobe in den Chat und die Antwort abwarten.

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

**Ab Folge 11 nur noch ElevenLabs** für Geräusche und Musik, alles wird gespeichert. `audio/sfx.py` und `audio/musik.py` sind nur noch für die Folgen 1 bis 10 da (TEAM.md, Punkte 20 und 21).
