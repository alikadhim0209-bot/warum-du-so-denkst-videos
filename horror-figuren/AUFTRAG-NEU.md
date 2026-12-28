# Auftrag für jeden neuen Film-Chat (ab 27.12.)

Du baust genau einen Film für den Kanal Horror Stories. Sofort anfangen, keine Freigabe abwarten. Deutsch, kurz, ohne Fachbegriffe. Kurzfilm rund 2 Minuten, 1080x1920, 30 echte Bilder pro Sekunde.

## Zuerst ganz lesen (Ordner `horror-figuren/`)
0. **`FEHLERLISTE.md`, das Wichtigste:** alles, was Ali schon einmal gestört hat. Vor dem Bauen damit planen, vor der Abgabe jede Nummer in `pruefung/<name>-abnahme.md` abhaken.
   Dazu die kurze gemeinsame Liste `lernen.md`: `gh api -H "Accept: application/vnd.github.raw" "repos/alikadhim0209-bot/Claude-AI/contents/zentrale/lernen.md?ref=claude/bold-cerf-z1u105"` (genauso `pruefer.md`, `pruefen.py`, `figuren.md`, `viral.md`). Vorher `add_repo` für `alikadhim0209-bot/claude-ai`, nur lesen.
1. `REGELN-NATUERLICH.md`, geht allem Älteren vor. **Zuerst die 18 festen Regeln aus Alis Durchsicht von SCP-096** (Arme, Kabel, Halten, Öffnen, Aufheben, Aufstützen, Untertitel, Details), dann **„DIE WELT ZEIGEN“ (Alis wichtigste Bildregel, 27.12.)** und die 21 Punkte.
2. `PHYSIK.md` (Schwerkraft, Gewicht, Schatten, Wasser, Wind; für Monster besonders Abschnitt 11), Helfer `film/physik.py`.
3. `WELT3D.md` (Regel 11: 16 Techniken für 3D-Welten wie im Film) und `VORSCHAUBILDER.md` (Regel 12: 10 Bildideen).
4. `FILMREGELN.md` ganz, besonders „Wie ein Film am Stück“, „Leute länger halten“, „Hände“, „Kein schwarzes Schlussbild“, „Schreckmomente und Spannung“.
5. `FILMAUFTRAG.md` und „So wird gebaut“ in `DREHBUECHER-2.md`, dazu dein Buch, falls es eins gibt (`buecher/`, `buecher/STIMMEN.md`). Steht im alten Buch am Ende „Schwarz“ oder eine Schlusstafel: weglassen, die Frage läuft über der letzten Szene.

## Geschichte
**Zuerst die vier Sätze aus „Es muss sich neu anfühlen“ (`FILMREGELN.md`) beantworten:** Was ist neu? Was glauben alle falsch? Was läuft ab? Was ist der Beweis? Fehlt eine Antwort, erst den Text ändern, dann bauen.

Erster Satz und erstes Bild greifen sofort. Gespräche zwischen Menschen statt viel Erzähler. Eine Figur, ein Ziel, ein Weg, zwischen den Szenen „deshalb“ oder „aber“. Zwei Dinge kommen später entscheidend wieder. Starke Wendung, der letzte Schreck ist der stärkste. Alles Gesagte ist zu sehen, alles ergibt Sinn.

## Stimmen und Geräusche
- Stimmen nur ElevenLabs. **Sind sie im Buch als fertig genannt, nichts neu aufnehmen.** Fehlen sie: jede Rolle eine eigene, passende deutsche Stimme mit `eleven_v4`, Flow `SCHd4v6pzHSep0frMLJI`, jede Zeile nur einmal erzeugen, höchstens rund 2.500 Zeichen je Film, Dateien nach `film/stimme/`. Keine vidIQ-Werkzeuge, nichts nachkaufen.
- Geräusche und Musik nur ElevenLabs, privates Repo `alikadhim0209-bot/claude-ai` (falls es fehlt: add_repo): Zweig `claude/affectionate-gates-2uiy6z`, `klaenge/` mit `README.md` und `KATALOG.json`. Danach in der gemeinsamen Sammlung suchen: Zweig `claude/bold-cerf-z1u105`, `zentrale/sounds/index.json`. Neue Geräusche nur, wenn in beiden wirklich nichts passt (das Guthaben ist knapp), höchstens fünf im Flow `arH3X9NBCtyStxqQAaK0` (`sfx`, `eleven_text_to_sound_v3`) und im privaten Repo auf `claude/klaenge-<name>` ablegen. Klangdateien nie ins öffentliche Repo, nichts selbst berechnen.
- Die Umgebung ist leise zu hören, sobald man sie sieht. Herzrasen laut, wenn jemand Angst hat, nur mit `herzrasen_handy` oder `herzschlag_handy` (die alten hört man auf dem Handy nicht). Mindestens drei Schreckmomente: extrem laut, mehrere Geräusche übereinander, davor 0,5 bis 2 Sekunden fast still. `python3 horror-figuren/film/schreckton.py pruefe <film> <zeit1> <zeit2> <zeit3>` muss „bestanden“ sagen.

## Bild
- **Die Welt zeigen, nicht nur Gesichter:** mindestens die Hälfte der Laufzeit weit oder halbweit, nahe Bilder höchstens ein Viertel, nie zwei nahe hintereinander, jeder Ort beginnt weit, mindestens ein besonderes Weltbild. In der Einstellungsliste steht bei jeder Einstellung „weit“, „halb“ oder „nah“. Bei der Abgabe die drei Zahlen mitschicken.
- **Vor dem Bauen für jede Szene festlegen, welche der 16 Techniken aus `WELT3D.md` sie braucht, und genau diese einbauen.** Fast immer: echte Materialien (4), feine Rillen (5), Hände und Füße mit Zielpunkten (12). Draußen dazu unebener Boden (1), Teilchen (3) und viele verschiedene Bäume oder Häuser (7), bei Wetter Nebel (9) und Blitze (10, höchstens 3 in einer Sekunde). Zuerst ein Testbild je Szene. Nichts darf nach Plastik aussehen.
- Alle Figuren neu und einzigartig, keiner früheren ähnlich; Monster extrem eklig und verstörend, nie unfreiwillig anstößig. Haut nicht glatt, bei manchen Augenringe. Farben von Haut und Haar bleiben gleich, der Schatten hat dieselbe Form wie die Figur samt Haar.
- Hände gehen durch nichts hindurch: `film/handpruefe.js` und `web/kontakt.js` vom Zweig `claude/kurz-unterbett`. Gesichter: `gesicht-detail.js` vom Zweig `claude/kurz-dachluke`.
- Räume und Häuser detailreich und räumlich gezeigt, Umgebung lebt, hinten bewegt sich etwas.
- Gewalt nur als Schatten, Ton oder Schnitt. Kinder immer bekleidet und nicht in Gefahr.
- Keine Standbilder, kein schwarzes Schlussbild.

## Arbeitsweise
Beim ersten Mal richtig bauen: erst Einstellungsliste, dann kleine Vorschau, dann rechnen. **Sparsam:** keine Workflows und keine Unteragenten außer dem einen kurzen Prüfer (`FEHLERLISTE.md`, Nr. 59), höchstens eine Reparaturrunde. Gemeinsame Bausteine und Regeldateien nicht ändern, eigene Dateien tragen dein Kennwort. Höchstens zwei große Videoberechnungen gleichzeitig. Oft auf deinen eigenen Zweig pushen, kein Pull Request.

## Abgeben
Vorher `FEHLERLISTE.md` Nummer für Nummer abhaken (`pruefung/<name>-abnahme.md` mit geprüfter Zeit), die Datei gehört zur Abgabe. Jede Stelle, an der eine Hand etwas anfasst, als dichte Bildfolge ansehen (mindestens 8 Bilder je Sekunde).
`horror-figuren/<name>.mp4` (unter 80 MB, −16 bis −14,5 LUFS, Spitze unter −1 dB, `freezedetect=n=-60dB:d=0.4` und `blackdetect` ohne Fund), `<name>-texte.md` (Titel, Beschreibung mit Hashtags oben, Tags, neuer erster Kommentar), zwei Titelbilder in `titelbilder/` nach `VORSCHAUBILDER.md`: eine Bildidee, die zur Geschichte passt (für Horror besonders 4 Überwachungskamera, 5 Augen verdeckt, 7 anderer Kopf), nur was im Film vorkommt, einmal ohne Text und einmal mit höchstens 4 Wörtern; die Nummer der Idee in die Texte-Datei schreiben. **Nichts hochladen, nichts einplanen, keinen Entwurf anlegen.** Dann per send_message an session_01SHYkbghMWoEWpur8u6jC1r: Commit, Länge, Messzeilen vom Schreckton, Bericht des Prüfers und was davon behoben ist, ehrliche Schwächen, `Vorbild: …`, höchstens 3 Zeilen `Gelernt: …`. Auch Fragen zuerst dorthin.

## Zusätzlich für SCP-Filme
- Zuerst die Originalseite lesen (`https://scp-wiki.wikidot.com/scp-<nr>`, englisch). Nummer, Verhalten und Kernregel müssen genau stimmen. Eigene neue Geschichte über einen normalen Menschen, keinen Text abschreiben. Einzelheiten nur von der Hauptseite; wer etwas aus einer anderen Seite nimmt, nennt auch deren Autor.
- Keine fremden Bilder, Modelle, Geräusche. Aussehen selbst nach der Beschreibung entwerfen. Bei SCP-173 nicht die bekannte Statue vom alten Foto.
- In die Beschreibung: Nummer und Name, Autor (auf der Seite nachsehen, nicht raten), Link, „SCP Foundation, CC BY-SA 3.0“ und „Dieses Video steht unter derselben Lizenz (CC BY-SA 3.0).“ Deshalb in SCP-Filmen **nur ElevenLabs-Klänge**, nicht Alis Musikdateien.

## So schreibst du dem Nutzer (27.12.)
Stichpunkte in einfachen, kurzen Wörtern: höchstens 5 Punkte, jeder höchstens 12 Wörter. Fragen höchstens 3 Punkte, nur eine auf einmal, mit direktem Link zur Datei darunter. Technische Einzelheiten nur an den zentralen Horror-Chat.
