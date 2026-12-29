# Folge 19: Bauhinweise für Kapitel (Entwurf)

**Lesen:** `REGIE.md` ganz, `plan.md`, `script.txt` · Kopf und Hilfen in `shots3d/_h.js` · `../HUMOR.md` · `../BAUAUFTRAG_16.md` ab „Checkliste“ bis „Regeln“ · `../BAUAUFTRAG_REIHE.md` Schritt 3 · `../ENGINE.md` ab „Version 2: Kamera“. Muster: `ep17-wetter/shots3d` liegt nur mit Helfern hier, fertige Kapitel als Muster in `ep16-stufen/shots3d/`.

**Regel in jedem Bild:** Sichtbar heißt: redet. `H.da(k, name, welt, { redet: true | [[an, aus]], flackert: [t] })` für jede Figur, die still werden kann, sonst `A(…, { talk: H.redet(k, i) })`. DU still = `H.kreide`. Benno nie sichtbar vor 11, nur `mit` (gelbe Hand).

**Technik**
- Alles an Zeile oder Wort hängen. Zeilen: `V2=1 node engine/cli.js info ep19-reden <kapitel>`.
- Ansehen: `V2=1 LEBEN=1 node engine/cli.js still ep19-reden 'kapitel#3@1.2' --out <scratch>/x.png` und `… sheet ep19-reden kapitel --n 2 --w 640 --out <scratch>/x.jpg`, Fehlertest `… check ep19-reden kapitel`.
- Sitzen: `...H.G.sitzt(name, { hoehe })` · DU auf Stuhl `hoehe .455`.
- Fahrten nur als **Entwurf** (ohne `--final`), 25 % Reserve. Neue Fahrten in vorhandene Dateien unter `sets/fahrten/` unten anhängen, Name mit `e19` im Kürzel. Neue Kulissen heißen `sets/e19_….py`. Vorhandenes zuerst umbauen.
- Schwere Rechnungen (Blender, Bögen) immer mit `flock /tmp/ww-schwer1` oder `flock /tmp/ww-schwer2` davor, höchstens zwei zugleich. Befehle unter 2 Minuten, sonst im Hintergrund.
- Fehlt ein Klang in `audio/elevenlabs/klang11/klang.json`: Namen aus `plan.md` trotzdem mit `k.sfx` einsetzen. Raumklang: `k.sfx('raum', 0, vol, { was: 'r_klasse', dauer: k.d })`.
- **Nur eigene Dateien anfassen.** `_h.js`, `cast.js`, `engine/` nicht ändern; eigene Helfer in `shots3d/_teil_<a|b|c>.js`. Nicht committen, nicht pushen, nichts hochladen, kein ElevenLabs, kein vidIQ.

**Jede Einstellung vor dem Abgeben einmal groß ansehen:** Mund zu und trotzdem da? Köpfe angeschnitten oder überdeckt? Schwebt jemand? Greift die Hand? Unteres Sechstel frei? Nach 3 s etwas Neues? Hell genug?
