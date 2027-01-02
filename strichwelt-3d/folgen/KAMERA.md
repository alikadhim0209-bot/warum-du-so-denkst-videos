# KAMERA – Leitlinie fuer alle Folgen (geht vor, wo sie REGIE.md widerspricht)

> **Gilt seit 2.1.2027 und geht vor allem, was unten steht:** Für die Machart zählen nur die Worte und die Videos des Auftraggebers (Claude-AI, Zweig `claude/bold-cerf-z1u105`, `zentrale/alis-regeln.md`, vor dem Drehbuch und vor dem Abgeben lesen). Keine eigenen Regeln dazuschreiben. Die Kamera steht nie still und nutzt nur die 12 Bewegungen (`zentrale/kamera.md`). Nachmessen mit `werkzeug/kamera12.py`.

(Bilder des Vorbilds liegen im Paket unter vorbild/, nicht im oeffentlichen Projekt. Gebaute Beispiele: stand/.)
Rueckmeldung des Kanalinhabers nach den Vorschauen: "Fehler beheben ... die Kamerafahrten sind [im Original] mehr weltlich, dass man eine grosse, schoene Welt sieht in diesem Stickman-Stil."

**Seit 29.12.2026 fuer neue Kurzvideos im Hochformat:** Vorbild ist @segmentzerostories, Anleitung in Claude-AI (Zweig claude/bold-cerf-z1u105) `zentrale/vorbild/stickman-kino.md`. Sie geht hier vor: Die Grenze von 9 harten Schnitten faellt weg (17-21 Einstellungen je Minute, meist 2-3 s, grosse Momente 4-7 s, jede mit genau einer weichen Bewegung und anderer Groesse als die davor). Ruhige Fahrten, grosse Welt und wenig Ruetteln bleiben. Lange Filme: weiter die Zielwerte unten, aber mit denselben Groessenwechseln.

## Messung Original gegen unsere Vorschauen
| | Original | wir |
|---|---|---|
| harte Schnitte in ca. 62 s | 7 | 16-39 |
| Laenge einer Einstellung (Mittel) | 6,5 s (laengste 16,6) | 1,0-1,8 s |
| Kopf der Hauptfigur | 9-15 % der Bildhoehe (ganze Figur 25-42 %) | 17-19 %, zu 30-36 % der Zeit ueber 20 % |
| unruhige Bilder (Ruettelzoom, Blitz, Speedlines) | 5 % | 24-31 % |
Der Fehler stand in REGIE.md ("Figur 35-60 %"): GILT NICHT MEHR. Unsere Welt ist gross und schoen, man sieht sie nur nie, weil die Kamera an Gesichtern vor Waenden klebt.

## So filmt das Original (Bilder ansehen: vorbild/bogen_1.jpg bis bogen_4.jpg, zwei je Sekunde)
- EINE Kamera je Satz oder Satzpaar, die in einem Schwung faehrt. Neues kommt ins Bild, weil die Kamera weiterfaehrt oder jemand hereinkommt, nicht durch Schnitt. 18,7-27,6 s ist eine einzige Fahrt: frontal vor dem roten Wagen, dann langsam herum, Verfolger rueckt auf, Kumpel schiebt sich daneben, dahinter ziehen Baeume und Haeuser vorbei.
- Immer Tiefe: Strasse laeuft bis zum Horizont, dahinter Baumreihe, Haeuser, Wolken. Figur im Mittelgrund, etwas Grosses im Vordergrund (Auto, Geldhaufen), Welt dahinter. Horizont etwa auf halber Hoehe, oberes Drittel Himmel mit Wolken/Baumkronen/Giebeln.
- Aussen fast immer 3/4-Sicht aus 1,5-2,5 m Hoehe; dazu hohe Blicke ueber die Einfahrt auf Strasse und Nachbarschaft (29,5-32,5 s).
- Uebergaenge: weiche Blende, Reissschwenk, Geld/Rauch/Gegenstand fuellt das Bild. Harte Schnitte nur auf einen Knall oder Ortswechsel.
- Kamera bewegt sich gleichmaessig, ruhig. Ein Knall ruettelt sie hoechstens 0,3 s.

## Was passt ins Hochformat?
Bei 50 Grad Oeffnungswinkel ist das Bild etwa halb so breit wie der Abstand: in 6 m Entfernung 3,1 m breit und 5,6 m hoch, in 10 m Entfernung 5,2 m breit. Alles Wichtige hoechstens 14 Grad neben der Blickrichtung, sonst ist es abgeschnitten. Hoehe der Untertitel (71 % von oben) freihalten.
Den Kameraplan der Folge als `arbeit/KURZ/KAMERAPLAN.md` schreiben, `ablegen` sichert ihn mit.

## Zielwerte (werkzeug/neue_folge.sh KURZ kamera [BIS], rendert nichts, 30-60 s; BIS = letzte gebaute Sekunde, solange die Folge halb fertig ist)
- hoechstens 9 harte Schnitte in der ganzen Folge (je Haelfte 4-5), Einstellung im Mittel ab 4 s, laengste ab 8 s, hoechstens 2 Einstellungen unter 1,5 s
- Kopf im Median 10-15 %, ueber 20 % hoechstens 15 % der Zeit (Nahaufnahme nur, wenn die Pointe im Gesicht oder in einem Detail liegt)
- je Folge mindestens 4 grosse Weltmomente (Kran hoch ueber Strasse/Dach, Flug die Strasse entlang, lange Mitfahrt mit vorbeiziehender Landschaft), davon einer in den ersten 5 s und einer am Schluss
- draussen: in mindestens 80 % der Bilder Horizont oder Strassenflucht sichtbar; keine flache Wand als ganzer Hintergrund

## Werkzeug: src/fahrten.js (Beispiel zum Rendern: src/fahrten_probe.js)
`cam.stelle` haelt an jedem Schluesselbild an (stop and go). Benutze stattdessen:
- `fliege(cam, [[t,[pos],[ziel],fov], ...], t)` weiche Bahn durch alle Punkte, faehrt schon beim ersten Bild und noch beim letzten (`{ruheAn:true}`/`{ruheAus:true}` zum Abbremsen)
- `anAuto(cam, {p:[x,0,z], r}, [[t,[vor,hoch,rechts],[vor,hoch,rechts],fov], ...], t)` Kamera faehrt mit; `ORIGINAL.vorndrauf(t0,laenge)`, `.seite`, `.ankunft` sind am Original abgemessen
- `umkreise(cam, [x,z], [[t,winkel,abstand,hoehe,zielhoehe,fov,seitversatz], ...], t)`
- `kran(cam, [x,y,z], t, {t0,t1,richtung,dreh,nah,weit,tief,hoch,blickweit:60,rueckwaerts})` (blickweit 60 bis 90, sonst schaut er am Ende steil nach unten) von der Figur hinauf, die Welt geht auf (rueckwaerts: aus der Hoehe hinab zur Figur). Endblick pruefen: keine Baumkrone im Vordergrund, sonst richtung/dreh aendern.
3-5 Punkte je Fahrt, grosszuegige Wege (6-40 m), Dauer 3-9 s. Faustregel Abstand: ganze Figur 35 % der Bildhoehe = Kamera ca. 5,5 m entfernt bei fov 50.
Alles Aussenleben, das neu dazukommt: `src/fernwelt.js`, `src/leben.js` (Anleitung doc_welt.md).

## Was bleibt
Text, Sprecher, Untertitel, Wortzeiten, Gags, Figuren, Requisiten, Geraeusche. Vorhandene Szenen wiederverwenden und zusammenlegen: aufeinanderfolgende Einstellungen am selben Ort werden EINE Szene mit EINER Fahrt; die Handlung spielt sich vor der fahrenden Kamera ab. Die Pointen muessen trotzdem lesbar bleiben (Schild gross, Figur dreht sich zur Kamera). Speedlines, Ruettelzoom und Blitzschnitte fast ganz streichen.
Geraeusche mitziehen, wenn ein Vorgang seinen Zeitpunkt aendert.
