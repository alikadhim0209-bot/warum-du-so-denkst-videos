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
