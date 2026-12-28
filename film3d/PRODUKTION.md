# Producing one episode (one session, one machine, 4 cores)

Everything runs in `film3d/`. Read CONTRACT.md, episodes/FORMAT.md and this page. Branch: `claude/hopeful-thompson-dj65m5`, pull with rebase before every push.
Never touch voices, script texts or another episode's files. Nothing is published from here; the main session does the upload.

## Fixed rules from Ali (26 Dec), they go before everything older on this page
- **BEWEGUNG.md** (German, full text, longer version of 26 Dec evening): logic, natural movement, hands, liquids, nothing passes through anything, feeling in the whole face and body, mouth fits the voice, matching cuts, sounds. Plan body, hands, face and eyes of every shot in the script already; a shot that is too hard is planned more simply, not repaired later.
- Something new at least every 3 seconds: new camera, action, reaction, object or place. Longer shots get a new action, or a closer framing on a word with `naeher` (no new render).
- Everything you see can be heard: cups, cloth, paper, chairs, steps, doors, sighs, laughing, crying. Put it into `sfx` of the shot (names = files in audio/sfx/), exactly on the picture, voice always clearly on top.
- Neutral face at most about 2 seconds; people who listen react too.
- No stills: every close-up moves inside the picture (frames in `inserts/<slug>/<shot>/` over the WHOLE length of the shot), wide shots with `"schritt": 2` or 3. edit.py writes 30 frames per second.
- Finished videos get no date until Ali allows it for that video.

    bash setup.sh                                            # only on a fresh machine
    python3 film.py info <slug>                              # shots, lengths, plates
    python3 film.py plates <slug>                            # backgrounds (all of them, ~1-2 min each; run in the background)
    python3 film.py inserts <slug>                           # close-ups that are not yet in inserts/<slug>/ (props session delivers most of them)
    python3 film.py actors <slug> frames=mid res=540 spp=8   # ONE test frame per shot
    python3 check.py <slug> /tmp/x.jpg                       # contact sheet; check.py <slug> /tmp/x.jpg s4 s5 s9 = large
    rm -r cache/work/<slug>/s*/                              # throw the test frames away (only these)
    python3 film.py actors <slug>                            # the real thing: 720 px, 12 samples, every 2nd frame; resumable, skips finished frames
    python3 edit.py comp <slug> strict=1 && python3 edit.py final <slug>      # out/<slug>/<slug>.mp4 + sheet.jpg
    mkdir -p fertig && cp out/<slug>/<slug>.mp4 fertig/ && cp out/<slug>/sheet.jpg fertig/<slug>.jpg      # commit + push these two

Voices, word timings and sounds exist already (audio/, episodes/<slug>.timing.json). `voice.wav` is not in git: run `python3 edit.py timing <slug>` once.

## Before the long render: look at EVERY test frame, large, and be strict
A stranger must take each picture for a photo of a real scene at first glance. Fix, then render that shot's test frame again:
- face of the speaking person visible, sharp, lit; eyes open and looking at the right person or thing; head not cut off, eyes in the upper third
- nobody floats, sinks into chair, floor or table; hands do not pass through table, body, or prop; prop is really held; correct side of paper / screen to camera when the note asks for it
- no skin through clothes, no black holes, no exploded cloth or hair
- arms natural and relaxed; crossed arms only when the script says so
- what the `note` of the shot says is what you see; the viewer understands the shot without sound
- text band between y = 67 % and 78 % of the height is covered by subtitles: nothing important there
- two people: both visible, eye lines meet
- skin is not orange or grey, picture not too dark on a phone in daylight

Allowed fixes, in this order: (1) `size`, `angle`, `height`, `move`, `mark`, `pose`, `look`, `cam`, `partner`, prop `grip`/`hand` of the shot in episodes/<slug>.json; (2) splitting nothing and never changing lines, order or timing;
(3) a bug in a shared module: small, careful fix in that module, commit alone with a clear message, pull first (others work with the same files). Do not redesign shared modules. Big module problems: report to the main session and go on with the other shots.

## After the render
Watch the finished film as a contact sheet and in ~12 large single frames (also between two rendered frames: no ghosting) and check: no jump in light between shots of a scene, subtitles right, loudness about -14 LUFS, length = timing. Fix what is wrong, render only those shots again (delete that shot's folder first).

Report at the end: what was checked, what you could not check, what is still not perfect. Keep the machine busy but never run two renders at once (they share 4 cores).
Long commands: run in the background with a log file and look at it now and then.

## Known facts (25 Dec, from the pilot)
- The whole chain has run once on the pilot: plates, actors, comp with subtitles, sound mix (-14.3 LUFS). Actor layers: ~20 s building per shot plus 10-20 s per frame, so ~2 h per episode.
- `lib/adapt.py` translates the free prop words of the scripts into props.py calls. "adapt: ..." lines in the log tell what was left out. A prop that is missing (e.g. `mantel`) is reported, the hand stays empty: add it there or in props.py.
- `size` halbtotal and type totale cut the actor out behind real furniture. In a totale pick a framing in which the person is clearly visible (not a tiny figure far away): with `focus`, `size`: halbtotal.
- Changed a set module or GRADE? Then render the plates concerned again with `force=1` (the file name depends on the shot, not on the code).
- Supermarket plates rendered before commit 5d158ed can show packs floating above the shelves: `force=1`.
- Actor limits: Jonas seated in drinnen/strasse from the front or with the hip behind a table; see docs/API_actors.md.
- `git pull` before you start and before the long render: shared modules still get fixes.
- Do NOT publish or schedule anything. Finished = pushed to fertig/ and reported.
- Plates rendered before commit 040836d have no shadows of actors and near furniture, plates of totale shots before 3d77338 can show only a wall: `force=1`.
- 180 degree rule at café table 1: while the two talk to each other use angle `rechts` for tisch1_a and `links` for tisch1_b, otherwise they look in the same direction. Wide two-shot: type totale with `"cam": "tisch1_zwei"`. Check the looking direction in every dialogue, in every set.
- Log line "KAMERA VERSTELLT/VERDECKT": the camera of this shot stood behind a shelf; look at that frame first.
- Actor looks at an off-camera partner more than ~60 degrees to the side: turn the body with `"shift": [0,0,<degrees>]` and set `partner`, otherwise only the neck twists.
- `gross` shots after a turn can sit off-centre: take the camera from cache/work/plates/<key>.json, move it sideways a few cm and set it as `kamera` (frame height .50).
- Bright wide shots in the supermarket `abend` before d25a400: `force=1`.
- edit.py: close-ups now have a clear camera move, and those over 2.6 s get a second, closer framing (1.22x) on a word. Keep important text of a close-up inside the middle 80 % of the width. `"move": "ruhig"` switches the second framing off.
- Check an early, a late and the last frame of each shot too (`frames=2,40,80 res=360 spp=8`), not only frames=mid: poses change on beats and heads leave the picture.
- `zeigt` at a table: the far hand can sink into the table; `achselzucken`/`zeigt` lean forward (use angle front). Look at somebody standing right beside a seated person: look "kamera" is safer.
- edit.py: a single-person shot over 3.4 s also gets a second framing (1.13x) on a word; `"move": "ruhig"` switches it off.
- Long shot with one framing (wide shot, two people): `"naeher": {"line": "l22", "word": 0, "faktor": 1.2, "mitte": [.49, .44]}` cuts to a closer framing on that word; `mitte` = point of the picture (0..1) that becomes the centre. Combine with `"rand": 1.02` and `"move": "ruhig"` so that nobody is cut. No new render needed.
- Moving close-ups: if the folder `inserts/<slug>/<shot>/` exists with `0000.jpg, 0003.jpg, 0006.jpg ...` (number = frame at 24 fps, 720x1280), edit.py plays them with in-between frames, then holds the last one (so render frames up to the end of the shot, see the rules above). The still `inserts/<slug>/<shot>.jpg` must exist as well. The props session renders them for the opening shots; pull before `comp`.
- Shot too dark or too blue after the render: `"grade": [brightness, warmth]` in the shot (e.g. [1.35, .1]) lifts the finished picture in `comp`, no new render needed. Shots without it are unchanged.
- Faces too white / washed out (typical in altstadt by day): `"figur": [0.8, 0.05]` in the shot corrects only the people, not the background, no new render. Compare skin with a flat-indoor shot: it must look like skin, not like paper.
- Caption covers important writing on a prop: `"text_y": 1490` in the shot moves the captions of that shot down (default 1290, keep between 1000 and 1500: below that TikTok and Instagram put their own text).
- `"licht": 0` on an actor: no key light on this person (back of a person in the foreground, otherwise overlit). Hair `short_side`: `crown=2.5` adds roots at whorl and side parting (used for Emil). People_b outfits: `outer=dict(pad=.105)` hides the shirt under the shoulder when an arm lifts.
- Fast movements (a sheet lifted, an arm thrown up): the in-between frames of edit.py can tear flat things with text. Look at the odd frames of such a movement in the finished film; if torn, render just those: `python3 film.py actors <slug> s22 frames=39,41,43,45,47,49,51` (same folder, comp uses every frame it finds).
- A close-up whose text fills the width: `"move": "ruhig"`, otherwise the second framing cuts the text at the edges.
- edit.py cuts 5 % off every side of an actor shot (margin for the move, `rein` takes 4 % more), so heads near the edge of a test frame are cut in the film. `"rand": 1.03` in the shot uses almost the whole rendered width instead (default 1.10); combine it with `"move": "ruhig"`. No new render needed.

## Hautfarbe (seit 28.12.)
Warm, gleichmäßig, Röte nur als weicher Hauch; Gesicht, Hals und Hände im selben Ton; farbiges Licht verfärbt die Haut nicht. Steckt in `lib/skin.py` (HAUT 2). Vor dem Rechnen ein Probebild mit Gesicht und Hand ansehen. Einzelne Szenen für Filme von vor dem 28.12. mit `HAUT=1 python3 ...` rechnen, damit die Haut zum Rest passt.
