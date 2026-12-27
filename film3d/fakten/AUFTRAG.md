# Standard assignment for a fact-film session (one session = one film)

You make ONE finished 30-second German 3D fact short (vertical, cutaway style, clean light-blue studio background). Many sessions work in parallel, one film each; all share the same kit. Work in film3d/ of this repository. Your slug and the hero model are named in your prompt.

1. `bash film3d/setup.sh`, then read `fakten/PRODUKTION.md` (complete working instructions, quality bar, reusable parts from finished films, known mistakes), `fakten/FORMAT.md`, `fakten/kern.py` (the kit, read it fully), `fakten/beispiel/film.py`. Look at the contact sheets of finished films in `fakten/fertig/*.jpg`: that is the level to reach.
2. Your checked script, sources and model list with measurements: `fakten/<slug>/skript.json`. The voice (`erzaehler.mp3`, `voices.json`) may arrive a little later: build models first, then `git pull` and run `python3 fakten/kern.py ton <slug>`.
3. Write `fakten/<slug>/film.py`: excellent models first (hero model above all: real wall thickness, rounded edges, rich materials, correct mechanics or anatomy), then every shot with movement that hits the spoken word. Really look at the test sheet and improve it at least three times before the full render; judge it like a viewer who swipes away after one second. You may change picture ideas of the script if another picture is stronger or can be built better, but not the spoken words.
4. Render fully in the background, cut, view the contact sheet AND large frames of the finished mp4 at the key words, fix.
5. Push only your own files: `film.py`, `skript.json` (if changed), `fakten/fertig/<slug>.mp4` and `.jpg`. Push `film.py` early and often. Sound effects are in `fakten/sfx/` and `audio/sfx/`.
6. No real banknotes or coin designs (invented designs only), no brands, banks or shop names, no buy or sell advice, nothing that shows how to commit a crime.

Target: finished within about 3 to 5 hours, sooner is better. Subagents for separate models are fine. Commands finish within about a minute or run in the background. Do not publish, schedule or open pull requests, do not touch other folders.

When the finished film is pushed, call send_message (claude-code-remote) to session session_01VT7CFDz4aGiqXenEJtMdis with commit id, duration, loudness, and what is weakest in the film. Also write there if something in kern.py is broken for everybody.

## Zusatz für neue Filme ab 27.12. (geht bei Widerspruch vor)
- **30 echte Bilder pro Sekunde:** `"fps": 30` steht in `skript.json`, `kern.py` und `motion.py` richten sich danach. Zeiten immer mit `t.sek()` und `t.wort()`, nie feste Bildzahlen aus alten Filmen. Bei kopierten Teilen Bildzahlen mit `FPS/24` malnehmen.
- **Wie ein Film am Stück:** eine Figur, ein Ziel, ein Weg. Jede Einstellung folgt mit „deshalb“ oder „aber“ aus der davor. Bewegung geht über den Schnitt weiter (gleiche Richtung, gleiche Hand, gleiches Wetter), ein Ding vom Anfang kommt am Schluss wieder, hinten bewegt sich immer etwas.
- **Echte Physik:** Fallen, Gewicht, Aufprall, Nachfedern, Reibung, Flüssigkeit und Rauch wie in Wirklichkeit; nichts startet oder stoppt ruckartig, nichts schwebt. Lies `BEWEGUNG.md`.
- **12 Techniken, je Einstellung vorher festlegen und oben in `film.py` als Liste notieren** (`# s1: 1, 3, 4, 8, 9, 10`): 1 Noise Displacement (Boden, Wellen), 2 Raycast (Räder und Füße stehen auf dem Boden), 3 Teilchen (Regen, Gischt, Staub, Funken), 4 PBR-Material (nichts wie Plastik), 5 Normal Maps oder Bump (feine Rillen), 6 Stoffsimulation, 7 Instanzen (Größe, Drehung, Farbe leicht verschieden), 8 Spiegelung (Pfützen, Wasser), 9 Nebel und Rauch als Volumen, 10 verästelte Blitze (höchstens 3 Lichtstöße je Sekunde), 11 Voronoi-Bruch, 12 Inverse Kinematik (Hand greift, Fuß steht). Fast immer 4, 5, 12; draußen dazu 1, 3, 7. Nur was man sieht. Fester Zufall, damit nichts flackert.
- **Hintergrund:** Orte sind detailreich und schön. Der hellblaue Studio-Hintergrund ist nur noch für Schnittbilder da.
- **Erstes Bild** trägt genau eine starke Idee (steht im Auftrag des Chats) und ist auch klein auf dem Handy sofort zu verstehen.
- **Ende:** direkt nach dem letzten starken Moment, kein schwarzes Bild, kein Standbild.
- **Sparsam arbeiten:** je Einstellung ein Testbild in voller Größe vor dem langen Rendern, Bögen statt vieler Einzelbilder, kurze Ausgaben, keine Unteragenten, höchstens drei Runden Proben und eine Runde Reparatur. Ist eine Bildidee zu teuer oder sieht sie falsch aus, einfacher erzählen. Ziel je Bild höchstens 10 Sekunden Rechenzeit.
- **Texte für den Kanalbesitzer** (auch der Schlusstext im Chat): Deutsch, höchstens 3 Stichpunkte, je höchstens 12 einfache Wörter, keine Fachwörter, keine Dateinamen. Einzelheiten nur an den Haupt-Chat.
