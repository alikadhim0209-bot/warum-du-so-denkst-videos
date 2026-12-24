# Quelle

Eigene Filmebene (`film/`) auf der Engine `fakten3d`, die unverändert als Ordner `engine/` daneben erwartet wird (nicht enthalten, ebenso wenig die Klänge).

- `node render.mjs film A E ordner` rendert die Einzelbilder, `node skelett.mjs` und `node dreh.mjs` prüfen Skelett und Bewegung
- Stimme: ElevenLabs `eleven_v4`, KonradKlar, ein Take je Abschnitt. `plan.py` → `luecken.py` → `bauen.py` → `ut_zeiten.py` setzen sie ans fertige Bild (Pausen verschieben, höchstens 15 % straffen) und schreiben `timeline.json` mit Wortzeiten
- `untertitel.py` schreibt die eingebrannten Untertitel (`ut.ass`), `srt.py` die SRT-Datei
- `mix_el.py` mischt den Ton (Geräusche: ElevenLabs, Musik: Soundza-KI), `thumb_bau.py` baut die Thumbnails

Klänge und Stimme liegen im privaten Repo unter `klaenge/` und `stimmen/`.
