# Was wäre, wenn … – animierte Geschichten

Eigene Serie: komplett animierte Du-Geschichten, 12 bis 26 Minuten, trockener Humor mit ernstem Kern.

- `FORMAT-BIBEL.md`: Analyse und Regeln fürs Schreiben
- `ENGINE.md`: Anleitung der Animations-Engine
- `ep01-ein-bein/`: Pilotfolge (Skript, Figuren, Szenen, Thumbnail)
- `ep02-…`, `ep03-…`: weitere Skripte
- `shorts/`: Shorts aus fertigen Folgen schneiden

## Folge bauen
1. `npm install`, dazu Python mit `bpy`, `scipy` und das Programm `ffmpeg`
2. Kulissen: `python3 sets/<name>.py --final`
3. Stimmen: `python3 engine/tts.py ep01-ein-bein` (eigene Aufnahmen als `build/<folge>/eigene/<zeile>.mp3` ersetzen einzelne Zeilen)
4. Ton, neue Folgen **nur ElevenLabs**: `python3 engine/elevenlabs_geraeusche.py audio/elevenlabs/geraeusche` (`audio/sfx.py` und `audio/musik.py` gelten nur noch für Folge 1 bis 4), dann `node engine/cli.js events ep01-ein-bein` und `python3 engine/mix.py ep01-ein-bein`
5. Film: `node engine/render.js ep01-ein-bein --audio build/ep01-ein-bein/mix.wav --out build/ep01-ein-bein/film.mp4`
6. Untertitel: `python3 engine/srt.py ep01-ein-bein ep01-ein-bein/untertitel.srt`
