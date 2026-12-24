> Arbeitsnotizen Teil C. $SC = Zwischenordner des jeweiligen Chats, dort schwer.sh und s3d/ selbst anlegen.

# Arbeitsregeln Teil C, Folge 2 (für alle Helfer)
Projekt: /home/user/warum-du-so-denkst-videos/was-waere-wenn (immer hierhin cd). SC=/tmp/claude-0/s/046758617639/scratchpad (Zwischendateien, eigener Unterordner je Helfer).
Zuerst lesen: TEAM.md, HUMOR.md, ENGINE.md (vor allem "Version 2"), sets/SETS.md (bei Kulissen), ep02-lautstaerke/script.txt (ganz, einmal).
- **Schwere Rechnungen** (Blender, `cli.js sheet/still/check/fahrten`, render.js) IMMER über `$SC/schwer.sh <befehl>` (Sperre mit 2 Plätzen; der Rechner hat 4 Kerne und wird von allen geteilt). Lange Läufe in Teile zerlegen (je Fahrt einzeln) und im Hintergrund, nicht über 2 Minuten im Vordergrund. Entwurf zuerst (`--fahrt x --view a`), `--final` erst, wenn der Ausschnitt stimmt.
- **Nicht committen, nicht pushen, keine Nachrichten an andere Chats, keine Artefakte.** Das macht die Leitung von Teil C. Nur die dir genannten Dateien anfassen. Keine fremden Prozesse beenden.
- Fahrten für vorhandene Kulissen: eigene Datei `sets/fahrten/e2c_<set>.py` (wird automatisch nach `<set>.py` geladen; `if ANSICHT == 'a':`), Fahrt-Kennung `e2c_<kap><n>`. In der Datei nur eigene Blöcke anhängen.
- Neue Kulissen heißen `sets/e2c_<name>.py`, Fahrten dazu `sets/fahrten/e2c_<name>.py`.
- Kulissenblicke in alle Richtungen ausstatten, in die eine Kamera schaut (vierte Wand mit `gegenwand` oder echter Wand). Keine Menschen/Tiere/lesbaren Marken in die Kulisse. Hell, satt, freundlich.
- Bilder wirklich mit Read ansehen. Bei Fehlern selbst beheben, nicht nur melden.
- Schlussmeldung kurz: was liegt wo, Anker, Fahrten mit einem Satz Beschreibung, bekannte Schwächen.

# Kapitel bauen (für Kapitel-Helfer)
- Lies zusätzlich $SC/REGIE.md (dein Kapitel ist verbindlich), ep02-lautstaerke/cast.js, ep02-lautstaerke/shots3d/_ep2.js (gemeinsame Requisiten e2_*, ringe, laut, sitz, nachtlicht; nicht ändern), _b.js (Handwagen, Teil B; nicht ändern), als Vorbild ep01-ein-bein/shots3d/03_opa.js und 12_stadtfest.js.
- Deine Datei: ep02-lautstaerke/shots3d/NN_kapitel.js. Darin liegt ein schneller Entwurf der Leitung. Baue daraus die fertige Fassung in Folge-1-Qualität; der Entwurf ist oft frontal, steht still (k.weg(0)) und nutzt Behelfskulissen (kammer, ziegelei, garten_c). Du darfst ihn komplett neu schreiben. Zeilen, Zeiten und Sätze sind fest.
- Zeiten: `V2=1 node engine/cli.js info ep02-lautstaerke <kapitel>`. Eigene Requisiten mit Präfix e2c_<kap>_ in deiner Datei registrieren.
- Etwa 5 bis 7 Fahrten je Kapitel, jede mehrfach nutzen. Fahrt-Kennungen wie oben; vorhandene Fahrten (sets/fahrten) weiterverwenden, wenn sie passen, sie müssen hier aber erst gerendert werden (build/ ist leer außer dem, was unter build/fahrten liegt).
- Ablauf: Plan → Fahrten als Entwurf → Shots → Bogen ansehen (`sheet --n 3 --w 640`, wenige Shots je Aufruf) → verbessern → Fahrten mit --final → `check` → Zwischenbilder `V2=1 node engine/cli.js fahrten ep02-lautstaerke <kapitel>` → Video `V2=1 node engine/render.js ep02-lautstaerke --ch <kapitel> --jobs 2 --crf 20 --audio $SC/keinton --out build/ep02-lautstaerke/<kapitel>.mp4` → Video in Bilder zerlegen (4/s, Bögen) und GANZ ansehen → grobe Fehler beheben, neu rendern.
- Die Endung mit --audio $SC/keinton hält das Video stumm.
- Fertig heißt: check ohne Fehler, Video exakt so viele Bilder wie das Kapitel (ffprobe), nach uebergabe/ep02/<kapitel>.mp4 kopiert (H.264, yuv420p, unter 90 MB). Schlussmeldung: Bildzahl, Shots, Median der Shotlänge, bekannte Kleinigkeiten.
- **Abschirmung:** Setze bei JEDEM cli.js- und render.js-Aufruf `SHOTS3D=$SC/s3d/<kapitel> V2=1`. Der Ordner enthält Verknüpfungen auf deine Kapiteldatei und die gemeinsamen Helfer; so stören fremde, halbfertige Kapitel und fehlende Nachbar-Fahrten nicht. Der letzte Schuss des Vorkapitels ist dann ein leerer Platzhalter, also am Kapitelanfang harter Schnitt oder 'fade', kein 'dissolve'.
- Regie der Leitung: ep02-lautstaerke/REGIE.md beachten (Ringe über fig(... {db}) und laut/knall, nie über Gesichtern; Nacht mit nachtlicht(k, 0..1) statt tint; See = Kulisse e2d_see von Teil D).
- **Gemeinsame Dateien** (sets/fahrten/e2c_*.py): Nie ganz neu schreiben. Nur mit Edit den eigenen Block ändern oder am Ende anhängen, vorher aktuellen Stand lesen.
