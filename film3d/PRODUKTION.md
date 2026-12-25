# Producing one episode (one session, one machine, 4 cores)

Everything runs in `film3d/`. Read CONTRACT.md, episodes/FORMAT.md and this page. Branch: `claude/hopeful-thompson-dj65m5`, pull with rebase before every push.
Never touch voices, script texts or another episode's files. Nothing is published from here; the main session does the upload.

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
