# Auftrag für die Szenen von Teil 2 und 3 (D01–I07)

Du baust die Szenen, die in deinem Auftrag stehen, eine nach der anderen, fertig und geprüft. Der Film soll fertig werden: keine Rückfragen, keine Entwürfe liegen lassen.

## Lesen (in dieser Reihenfolge, nicht mehr)
1. `anime-aceleben01/SZENEN_REZEPT.md` ganz. Das Muster, alle Helfer, alle Fehler.
2. In `anime-aceleben01/BAUPLAN.md` nur deine Zeilen in Abschnitt 5 (`grep -n "^| D01 "`) und die Fäden in Abschnitt 3.
3. In `anime-aceleben01/BAUTEILE.md` nur die Abschnitte der Teile, die du brauchst (`grep -n "^## "`), und in `anime-aceleben01/MAENGEL.md` die offenen Mängel dieser Teile.
4. Als Vorbild eine fertige Szene, z. B. `szenen/sz_C04.js` oder `szenen/sz_C06.js` (Meer, Schiff, Wolkenschatten).
Code: `/home/user/warum-du-so-denkst-videos/anime_tusche_plus/code`, Szenen in `film/aceleben01/szenen/`, Figuren in `flach2d/`.

## Bauen
- Eine Datei je Szene: `szenen/sz_<ID>.js`. Zeiten nur über `satz()/wort()`; `film/aceleben01/daten/zeiten.json` hat jetzt für alle 133 Sätze die ECHTE Stimme. Der Bauplan rechnete mit kürzeren Zeiten: kein Bild über 3,0 s, keine Totale über 1,5 s, sonst einen Schnitt an einem Wort desselben Satzes dazwischen.
- Übergang `ein` wie im Bauplan. „nur im Langvideo“: normal eintragen.
- Offene Mängel hoch und mittel an den Teilen, die dir gehören (steht im Auftrag), zuerst beheben, wenn sie in deinem Bild zu sehen sind. Mit Edit klein und gezielt ändern, andere arbeiten gleichzeitig am selben Ordner. Gemeinsame Helfer (`hilf_*.js`, `motor/`) nicht ändern. Nichts löschen, kein git.

## So will Ali es haben
- Arme natürlich: jede Hand bleibt auf ihrer Körperseite, nichts überkreuzt, Ellbogen nach außen oder unten. Im Zweifel hängende Arme mit Faust statt einer schwierigen Geste.
- Wer liegt, liegt flach, Beine gerade in Körperrichtung, nicht schräg.
- Kein verletztes Kind. Tod ohne Wunde, kein Loch, kein Einstich, Blut höchstens dezent. Kein Schlag im Bild.
- Schatten und Silhouetten deckend und klar erkennbar, nie durchsichtig wie ein Geist. Gesichter sollen zu sehen sein (keine schwarzen Figuren ohne Gesicht, außer den Fäden).
- Nur wer im Satz spricht, bewegt den Mund. Beim Erzähler alle Münder zu.
- Untertitel nie auf einem Gesicht. Bei Wolkenschatten und großen Figuren `reihe` passend setzen.
- Staub, Rauch, Gischt: runde Wölkchen mit dünner Kontur (Muster `wolke` in `sz_A01.js`), keine eckigen Klötze.
- Keine echten Logos, nichts aus dem Anime abgepaust.

## Prüfen (schnell, die Maschine rendert nebenbei Teil 1)
```bash
cd /home/user/warum-du-so-denkst-videos/anime_tusche_plus/code && export RENDER_NO_SANDBOX=1
# Kontaktbogen, höchstens 2 Prozesse:
python3 render/bogen.py <von> <bis> 15 ausgabe/aceleben01/t23/bogen_D01.png --prozesse 2 --spalten 8 --breite 300 --param "o=nur:D;sz:D01;q:PREVIEW"
# einzelne Bilder: --liste "4430,4500" --breite 540 (von bis schritt = 0 0 1). Nachbarn für die Übergänge mitladen: sz:D01,D02
```
Jeden Bogen mit Read ansehen, ehrlich beurteilen und nachbessern, bis Haltung, Bildaufbau, Übergänge an beiden Rändern und Untertitel stimmen. Konsole ohne Warnung (außer Google-Netzwerkzeilen). Kein Voll-Render. Deine Bogen-Dateien mit deinem Szenennamen benennen. Eigene Render nie im Hintergrund liegen lassen, fremde Prozesse nicht beenden.

## Bericht (kurz, höchstens 25 Zeilen)
Je Szene: Datei, Einstellungen mit Sekunden, was vom Bauplan abweicht, was noch nicht gut aussieht. Dazu die geänderten Bauteile. Nichts schönreden.

## Bildbereiche (Bild von–bis, 30 je Sekunde)
D01 4420–4872 · D02 4872–5205 · D03 5205–5433 · D04 5433–5847 · E01 5847–6301 · E02 6301–6613 · E03 6613–6860 · E04 6860–7465 · F01 7465–7683 · F02 7683–8004 · F03 8004–8410 · F04 8410–8687 · G01 8687–8763 · G02 8763–9306 · G03 9306–9795 · H01 9795–10300 · H02 10300–10680 · H03 10680–11028 · H04 11028–11257 · I01 11257–11496 · I02 11496–11751 · I03 11751–12222 · I04 12222–12465 · I05 12465–12627 · I06 12627–12774 · I07 12774–12936
