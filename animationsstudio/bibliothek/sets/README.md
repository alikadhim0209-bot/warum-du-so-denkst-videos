# Sets (Aufbau ab Phase 2)

Jedes Set als eigene .blend-Datei mit zwei Varianten (Collection `COL_Tag` / `COL_Nacht`):
`SET_<ort>.blend`, z.B. `SET_stadtstrasse.blend`, `SET_buero.blend`, `SET_labor.blend`.

- Boden heißt `SET_Boden` (die QA misst Bodenkontakt), Teile mit Präfix `SET_`.
- CC0-Pakete (Kenney, Quaternius, Poly Haven) in `sets/_pakete/<quelle>/` ablegen, Lizenz in `bibliothek/QUELLEN.md`.
- Bis dahin liefert `studio/environment.py` prozedurale Grundbausteine (Boden, Straße, Raum, Gebäude, Bäume).
