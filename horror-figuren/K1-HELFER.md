# Leitfaden für einen Film auf Konto 1

Pfade gelten ab dem Ordner `horror-figuren`. **Zuerst `zentrale/alis-regeln.md` lesen (Regel 32, Ali, 2.1.2027):** Für neue Filme und alle ohne Endfassung gelten nur Alis eigene Worte und die Regeln aus seinen Videos. Das geht vor `watchtime.md`, `viral.md`, `handwerk.md` und „Für uns“ in den Vorbildern. Keine eigenen Regeln dazuschreiben. Was unten steht, ist Bedienung, Technik und Bildprüfung; widerspricht etwas der Liste, gilt die Liste.

Ein Helfer, ein Film. Geschichte: `buecher/K1-FILME.md`. Zweig: `claude/k1-horror`, sonst keiner.

## Vorher lesen, in dieser Reihenfolge
`REGELN-NATUERLICH.md`, `FILMREGELN.md`, `../was-waehlst-du/REGELN.md`, `../was-waehlst-du/buecher/waschanlage.md` samt `waschanlage_plan.py` und `waschanlage-ton.md`, dann `web/film-waschanlage.js`, `web/ort-waschanlage.js`, `bau/waschanlage.py`. Aus dem privaten Repo Claude-AI (Zweig `claude/bold-cerf-z1u105`, nur lesen) `zentrale/`: `alis-regeln.md`, `kamera.md`, `schnitt.md`, `lernen.md`, `figuren.md`, `physik.md`, `pruefer.md`, `vorschaubilder.md`, `was-funktioniert.md` (oben und Horror Stories), `README.md` Regel 17 und das passende `vorbild/`. **Widerspruch: Die neueren Regeln der Zentrale gehen vor.** Lange Filme werden nie geteilt.

## Neu seit 1.1.2027 (Ali, über die Zentrale)
- Oben im Drehbuch sechs Zeilen: Thema, Blickwinkel, Ort, Form, Geschichte, Lehre (Quelle DhhJ018hT6e).
- Titel höchstens 55 Zeichen, Wörter für die 4. Klasse. Titelbild nach „Vorschaubild“ in der Liste.
- Große Titel nie in Büro-Schrift (Arial, Helvetica, Times). Nur freie Schrift mit OFL-Lizenz, auf Horror Stories immer **DM Serif Display**. Untertitel bleiben wie bisher.
- Ton-Liste nach „Geräusche und Musik“ in der Liste, Klänge nur aus der ElevenLabs-Sammlung.
- Ich-Perspektive nur, wo es in `K1-FILME.md` steht, dann `zentrale/vorbild/ich-perspektive.md` lesen.

## Einrichten (rund 1 Minute)
```
pip install -q numpy scipy pillow soundfile trimesh
cd horror-figuren && python3 bau/hol_daten_paket.py /tmp/mhdata
(cd web && npm i three@0.170.0 --no-save --silent)
export MH_DATA=/tmp/mhdata NODE_PATH=$(npm root -g)
```
Die MakeHuman-Seite ist gesperrt, darum holt `hol_daten_paket.py` die Daten aus Paketen. Die `toigo_`-Kleider gibt es hier nicht: `kleid('toigo_…')` baut von selbst einen Ersatz (`ersatz()` in `bau/figur.py`). Jacken, Kleider und Mäntel mit `huelle`, `rock`, `jacke` aus `bau/gondel.py`. Eine Figurendatei (`*.glb`) nie ins Repo legen: Namen mit `k1-` beginnen lassen (`k1-<name>-frau.glb`), dann lässt Git sie von selbst aus.

## Dateien je Film (nur eigene anlegen, `<name>` = Kennwort)
`buecher/k1-<name>.md` Drehbuch · `buecher/k1-<name>-ton.md` Ton-Liste · `buecher/k1-<name>-texte.md` Titel, Beschreibung, Hashtags, erster Kommentar · `buecher/k1_<name>_plan.py` Zeitplan · `bau/k1_<name>.py` Figuren · `web/ort-<name>.js` · `web/film-<name>.js`. Gemeinsame Bausteine (`figur.py`, `bewegung.js` …) nur für echte Fehler ändern, kurz halten, sofort pushen.

## Ablauf
1. Drehbuch mit Einstellungstabelle (Zeit, Größe, Bild, Hände, Gefühl, Geräusch, Text), Satz für Satz auf Logik lesen. Danach noch einmal mit `zentrale/alis-regeln.md` abgleichen.
2. Figuren bauen, `film/vergleich.py` ansehen. Jede Figur ist neu und steht in keinem anderen Film. `bau/koepfe.py` und die anderen K1-Figuren vergleichen.
3. Ort bauen, groß ansehen. Testbild je Einstellung: `FILM=<name> node film/szenen-bilder.js <build> <ordner> '[{"n":"1","nr":1,"s":1.0}]'` (`klein: .5` in der plan.json halbiert die Größe).
4. Bewegung: `FILM=<name> node film/szenen-probe.js <build> <Nr> <von> <bis> aus.mp4`. Jeden Griff in 8 Bildern ansehen.
5. Ganze Vorschau in halber Größe, dann **ein** Prüfer nach `pruefer.md` (Sonnet, eine Runde). Grobes beheben.
6. Endfassung 1080 x 1920 (lang: 1920 x 1080), 30 Bilder je Sekunde: `FILM=<name> node film/szenen-film.js <build> <ordner>`. Kein Standbild, kein Schwarz.

## Stimme und Ton: NICHT herstellen
- Es gibt gerade kein bezahltes ElevenLabs-Konto. **Keine Stimme, kein Geräusch, keine Musik erzeugen. Kein Gratis-Guthaben, kein vidIQ, kein edge-tts.**
- Fertig machen: Sprechertext je Rolle mit Regie und Pausen, Vorschlag der Stimme, Ton-Liste mit Sekunde, Stärke und vorhandenem Klang aus der Sammlung (`zentrale/sounds/index.json`), Fehlendes markieren.
- Alle Zeiten hängen an den Sätzen, nie an festen Sekunden. `k1_<name>_plan.py` liest später `k1-<name>-zeiten.json` mit den echten Wortzeiten, dann rechnen sich Mund, Untertitel und Schnitt neu. Das einmal mit einer erfundenen Zeitendatei prüfen (Sätze 15 % länger) und dabei Testbilder ansehen.

## Abgeben
- **Jeder Film braucht ein eigenes Titelbild** (kurz: 1080 x 1920, lang: 1280 x 720, JPG unter 400 KB) als `horror-k1/<name>-titelbild.jpg` neben dem Film. Link in die Texte-Datei.
- Stummer Film ins öffentliche Repo `alikadhim0209-bot/fertige-videos` (mit `add_repo`, push), Ordner `horror-k1/<name>-stumm.mp4`, unter 95 MB. Name trägt „stumm“, damit ihn niemand einplant. Link mit Commit: `https://raw.githubusercontent.com/alikadhim0209-bot/fertige-videos/<commit>/horror-k1/<name>-stumm.mp4`.
- Hier keine Videos und keine Bilder über 300 KB, das Repo ist fast voll.
- Nach jedem Schritt committen und pushen: `git push origin claude/k1-horror`. Wird er abgelehnt: `git fetch origin claude/k1-horror && git merge --no-edit FETCH_HEAD`, nie mit Gewalt.
- **Nichts einplanen, nichts veröffentlichen.** Ali nicht anschreiben, Fragen gehen an den Boss.
- Am Ende eine kurze Nachricht an den Boss (`send_message`, `@parent`): Link, Länge, was nicht geprüft ist, stille Hinweise, `Gelernt: Fehler -> so von Anfang an` (höchstens 3).

## Gelernt aus den ersten Filmen (von Anfang an so)
- **Kriechende Wesen nie von hinten zwischen die Beine filmen.** Kamera höher und seitlich hinter die Schulter, Kopf und Rücken füllen das Bild. Nichts darf im Schritt hängen oder durch die Hose stechen, erst recht nicht, wenn ein Kind im Bild ist. Diese Stelle bei jeder Figur einmal von hinten ansehen.
- Weste über Hemd auf das Hemd malen statt als zweite Schicht bauen, dann sticht nichts durch.
- Untertitel und Zahlen am Schnitt hart beenden, sonst ragen sie in das nächste Bild.
- Greift eine Hand ins Bild, muss der Arm mit zu sehen sein.
- Hochladen in `fertige-videos` auf einem eigenen Zweig `claude/k1-<name>` (die README dort verlangt einen je Chat).
- Hände, die aus einem Schlitz oder Rand kommen, von Anfang an mit Unterarm bauen.
- Farben von Augen, Haut und Kleidung gleich im Alarmlicht testen, rotes Licht färbt alles um.
- Die Laufprüfung meldet auch bei 0 Schritten „bestanden“: immer auf die Schrittzahl sehen. `window.szenen` braucht Sekunden, keine Bildnummern.

## Neu gelernt am 1.1. abends
- Einzelne Zuckbilder sieht man auf Bögen nicht: `film/zuck.py` über alle Bilder laufen lassen.
- Datei mit fester Datenmenge in zwei Durchgängen packen (rund 6900k bei 100 Sekunden), sonst über 95 MB.
- Beim Schluss immer prüfen, was hinter dem Kopf steht, und dass der Schreck groß im Bild ist, nicht nur ein Lächeln.
- Geht eine Hand aus dem Bild, muss ihr Schatten mit.
- (tankstelle) Ein Bildschirm im Bild wird nur neu gemalt, wenn die Einstellung es selbst tut: sonst steht darauf kurz die alte Uhrzeit. In jeder Einstellung mit sichtbarem Bildschirm neu malen, auch beim schnellen Schwenk.
- (tankstelle) Ein Zettel in der Hand braucht rechts Platz für die Finger: Schrift lieber kleiner und mit breitem Rand, am Ende der Kamerafahrt nachsehen.
- (tankstelle) Schiebt eine Hand etwas, endet die Bewegung des Dings dort, wo der Arm noch hinreicht, sonst gleitet es allein weiter.

## Vorschau mit Gratis-Stimmen (Auftrag der Zentrale, 2.1.2027)
Gilt für waschanlage, hallenbad, keller und ferienwohnung. Fertige Beispiele: anruf110 und gondel (`was-waehlst-du/buecher/anruf110-ablauf.md`, `gondel-endfassung.md`, `film/gondel-fertig.sh`, `film/ton-gondel.py`, `film/stimmpruefe.py`, `film/schreckton.py`).
- Nur die **kleine Vorschau** rechnen (540 × 960, 15 Bilder je Sekunde) mit Stimme, Geräuschen und Schrecken. Kein fertiges Rendern, kein Hochladen, kein Planen. Die Stimmen werden später mit dem bezahlten Konto neu aufgenommen.
- Keine eigenen ElevenLabs-Aufnahmen, auch keine Geräusche. Nur die vorhandenen Sammlungen nehmen.
- Ein Befehl wie `gondel-fertig.sh vorschau|ende`, der neue Aufnahmen selbst merkt, die Wortzeiten nachmisst und Mund, Untertitel, Schnitte und Geräusche mitrückt. Dann geht die Endfassung später ohne Handarbeit.
- Stimmen, Geräusche und jede Fassung mit Ton gehören nie in ein öffentliches Repo. Die Vorschau bleibt im Chat des Helfers.
- Ins Repo kommen: Programme, Plan, Wortzeiten, Ablauf (`was-waehlst-du/buecher/<name>-ablauf.md`) und ein kleiner Bilderbogen ohne Ton (`was-waehlst-du/testbilder/<name>/vorschau-bogen.jpg`, unter 400 KB).

## Für den nächsten neuen Film (Zentrale, 2.1.2027)
Im privaten Repo `Claude-AI` (Zweig `claude/bold-cerf-z1u105`) den Abschnitt „Regen-Straße und Nacht-Kampf“ in `zentrale/welt3d.md` lesen. Für Horror passen: wenig, gezieltes Licht, Rauch, Regenringe, Schatten direkt unter Füßen und Dingen, kurz Tropfen auf der Linse. Nur bei neuen Filmen, fertige bleiben, wie sie sind.

## Kamera (Regel 31, Ali über die Zentrale, 2.1.2027)
Die Kamera steht nie, und es gibt nur 12 Bewegungen (`zentrale/kamera.md` im privaten Repo). Für neue Filme gilt zuerst `zentrale/alis-regeln.md` (Regel 32): siehe oben. Die Punkte hier unten sind nur Bedienung und Bildprüfung.
- **Kameraplan:** je Film eine Zeile in `film/fahrten.py`, dann `python3 film/fahrten.py --buch`. Das schreibt `web/fahrten/<film>.json` und die Namen ins Drehbuch. `web/fahrt.js` legt die Fahrt über die Kamera des Films, `film.html` lädt beides von selbst.
- Die Filmkamera gibt den Ausschnitt in der Mitte der Einstellung vor. Ein `e` im Plan lässt die Fahrt des Films stehen. Schnitte innerhalb einer Nummer heißen `3b`, `3c`.
- **Messen:** `FILM=<film> node film/kameramess.js <build>` meldet STEHT, ZOOM und WAND. Meist ist WAND nur eine Hand oder ein Glas im Weg, am Bild nachsehen.
- **Ansehen (Pflicht):** `FILM=<film> node film/kamerabogen.js <build> <ordner>` und `python3 film/kamerabogen.py <ordner> <bogen.jpg>` legen erstes und letztes Bild jeder Einstellung nebeneinander. Gesicht und Schrift ganz im Bild, nichts Nahes davor, der Hintergrund hat sich verschoben.
- Fährt die Kamera durch Scheiben, in eine Kugel oder in einen Mund, keine zweite Bewegung dazurechnen (`De0`), sonst steckt sie am Ende im Ding.
