# Umbau nach Alis 45 Punkten (ab 27.12.)

Wortlaut und Befund: Zweig `claude/affectionate-gates-2uiy6z`, `horror-figuren/pruefung/mama-ali-original.md` und `mama-ali.md`; Regeln: `REGELN-NATUERLICH.md` und `PHYSIK.md` dort. Der Wortlaut geht vor. Ältere Verbote unten (Blut, feste Länge) sind überholt. Kind: Fehlstellung, gerissene Hose, Blut im Stoff, aber kein Knochen und keine Wunde nah. Nichts hochladen, Metricool nicht anfassen. ElevenLabs höchstens 2.500 Zeichen, erst nach Bestätigung des zentralen Chats.

„Gebaut“ heißt: in der Vorschau angesehen. „Erfüllt“ kommt erst nach der Kontrolle im fertigen Video.

| Punkt | Stand |
|---|---|
| 1 Handy | gebaut: `MARK` in `web/mama-teil1.js`, `textMit` in `web/handy-mama.js`, Bild `vorschau/mama-punkt1-handy.jpg` |
| 2 Kopf | gebaut: `GROSS` in `web/wesen-kopf.js` (einzeln 1,36- bis 1,86-fach, je länger der Hals, desto größer; Doppelwesen 1,69-fach), Bild `vorschau/mama-punkt2-alt-oben-neu-unten.jpg` |
| 9 Decke | Hals knickt ab (`unterDecke` in `web/wesen-mama.js`), gemessen mit `film/mama-decke.js`: mindestens 3,5 cm; Deckenlampe im Kinderzimmer jetzt flach, wird nicht mehr berührt |
| Untertitel | Wort für Wort mit der Stimme, auf 70 % der Bildhöhe (am Handy 72,5 %) |
| 3 Treppe | gebaut: `TREPPE_HOCH`, ein Aufsetzen je Fuß und Hand, Vorschau `vorschau/mama-punkte-3-4-8.mp4` |
| 4 Tür | gebaut: `TUER_ZU` (Zuschlagen, Klinke, Schlüssel, mit Hand, Schulter und Rücken dagegen), gleiche Vorschau |
| 5 Arm der Mutter | gebaut: weiße Stelle weg, Hände fassen um das Kind |
| 6 Schrank | gebaut: `SCHRANK_REIN`, `SCHRANK_RAUS` |
| 7 Finger | gebaut: `A.FINGER`, `X.krallen`; Finger gehen gebogen durch die Spalten, Lamelle bricht |
| 8 Seitschritte | gebaut: `SEITLICH`, Füße rutschen in der Messung 0,00 cm |
| 10 Häuser | gebaut: `nachbarDetails` in `web/welten-mama-haus.js` (Ziegel, Rinnen, Vorhänge, Hecken, Zaun, Autos, Tonnen, Briefkästen, Pfützen); Waldstraße und Brücke folgen dort |
| 11 Sturz und Bein | gebaut: `SPRUNG`, `GARTEN` in `web/mama-teil2.js`, Verletzung in `web/wunden-mama.js`; bleibt an der Figur |
| 12 Haustür | gebaut: `TUER_BRICHT`, Holz splittert, Trümmer bleiben liegen |
| 13 Aussteigen | gebaut: `AUSSTIEG`, `film/mama-ereignisse.py` |
| 14, 15 Kopf flackert, Arm | gebaut, Doppelwesen in `web/wesen-mama.js` |
| 16, 30 Jagd- und Laufklänge | gebaut: je Bodenkontakt aus `film/mama-kontakte.py`, Entfernung und Seite |
| 17 Kopf im Autodach | gebaut, mindestens 4 cm Abstand gemessen |
| 18 bis 21 Laptop, Schüsse, Fenster, Funk | gebaut: `web/auto-mama.js`, `FENSTER_BRUCH`, `web/mama-teil3.js` |
| 22 bis 24 Rennen, Wald, Kriechen | gebaut: `WALDLAUF`, `RAUSKRIECHEN` |
| 25 bis 27 Beine, Lenkrad, Funkgerät | gebaut: `BEIN_REIN`, Griffe mit `ich.passe`, `ich.stab` |
| Gurte | gebaut: `web/gurt-mama.js`, `GURT`; Sohn und Polizisten angeschnallt |
| 29 Innenspiegel | gebaut: echte gespiegelte Kamera |
| 31, 32 Fahrt zur Brücke, Autotüren | gebaut: `ANFAHRT`, `AUTO_RAUS` |
| 33 bis 38 Brücke | gebaut: `web/mama-teil5.js`, `KAMPF`; Wunden in `web/hilfen-mama.js` (`X.WUNDEN`) |
| 39 bis 42 Feuer, Sprung, Fluss | gebaut: `SPRUNG_HOCH`, `STURZ` |
| Hände | Armlängen des Jungen waren falsch (Hände rund 6 cm daneben), behoben; Messung über den ganzen Film |
| Kleidung, Ohren | `web/kleidung-mama.js` (Streifen, Nähte, helle Schuhe, Bündchen, Falten), `web/ohren-mama.js` |
| 28, 43 bis 45 | Schlusskontrolle am fertigen Film offen |

Eingefügte Szenen stehen in `EIN` (`film/mama-ereignisse.py`); alle anderen Szenen behalten ihre alten Sekunden. Der Ton richtet sich danach.

Verletzungsliste (Figur, Zeitpunkt, Ursache, Stelle):
- Sohn, alte Zeit 186,75, Sturz aus dem Fenster: rechter Unterschenkel (Fehlstellung, Riss in der Hose, Blut zieht bis 194,8 in den Stoff und bleibt)

# Mama-Film, neue Fassung (ab 26.12.)

Auftrag: gleicher Text, gleiche Stimmen, gleiche Reihenfolge; Bild, Bewegung und Ton neu, näher am Vorbild.

## Stand
- [x] Neuer Kopf und langer Hals (`web/wesen-kopf.js`): roter Rachen, einzelne Zähne, Speichelfäden, Rinnsale, Falten, winzige Pupille folgt dem Kind, kein Blinzeln; Hals wächst aus der Haut (alter Halsansatz wird herausgeschnitten)
- [x] Probe 1 (Commit 5c2aa6a) vom zentralen Chat geprüft, 9 Punkte zum Ändern; Probe 2 mit allen 9 Punkten: `mama-probe.mp4`
- [x] Kampf: Füße setzen nach, Hände greifen um den Hals, Tür wackelt (`beide` in `web/mama-teil1.js`, `nachsetzen` in `web/wesen-mama.js`)
- [x] Küche, Zimmertür, Schrank, Garten, Wagen, Brücke, Feuer, Fluss überarbeitet (mehr Bewegung, Blitze, große Flammen, Polizisten davor)
- [x] Probe 2 freigegeben; 5 Kleinigkeiten eingebaut, Kamerakippen bei 162 s, Autotür bei 232 s, letzter Schreck groß
- [x] FERTIG: `mama.mp4` (9:16,6), `mama-teil1.mp4` (2:54,5), `mama-teil2.mp4` (2:53,7), `mama-teil3.mp4` (2:56,9); keine Standbilder, kein Schwarz, Schrecktöne in allen vier Dateien bestanden (Ton gemessen, nicht gehört)
- Regel „Leute länger halten“: Teil 2 beginnt bei 181,48 s („Und dann springen sie“, kurze Wiederholung), Teil 3 mit „Komm schon!“; „Teil n folgt“ nur 1,5 s; Schulterblick auf leere Straße 441,4–443,25 s
- Sturz aus dem Fenster statt Schwarzblende (`A.STURZ` in `web/mama-teil2.js`)
- Teile: 0 – 186,75 | 181,48 – 367,3 | 367,3 – 556,6 s, Tempo 1,07 (32,1 Bilder/s, kein Bild fällt weg), lückenlos (`film/teile.py`, `"fps":30`); zweite Grenze früher 364,7 mit 2 s Lücke

- Regel ende20: kein schwarzes Schlussbild; Frage „War das wirklich deine Mama?“ über der laufenden letzten Szene (`frage` in `mama-ereignisse.py`), „Teil n folgt“ über der Szene

- Regel „Raum zeigen“: 331,6 und 345,4 s weit, Außenbild vom fahrenden Wagen 428,2–431,3 s (`aussen` in `web/mama-teil3.js`); 44 von 83 weit oder halbnah

## Befehle
- Figuren bauen: `MH_DATA=<daten> python3 bau/mama.py falsch doppel`
- Schnell ansehen: `NODE_PATH=$(npm root -g) FILM=mama node film/schau.js <bau> aus.jpg 4 "62-75:1.5"`

- Zeiten und Ereignisse in den Bauordner: `python3 film/mama-ereignisse.py <bau>`; Stimmspuren: `python3 film/plan-mama.py <ordner>`, dann `spur_*.wav` in den Bauordner (die mitgelieferten Pläne danach mit git zurückholen, dort stehen die Mundbewegungen)
- Ton: `KLAENGE=<klaenge>:<sounds> bash film/mama-ton.sh <bau>` (mischt und prüft die Schreckstellen)
- Rechnen: `bash film/mama-stueck.sh <bau> 0..3`, Ton `film/mama-ton.sh <bau>`, zusammen `film/mama-film.sh <bilder/> <ton> <aus.mp4> <meister.mp4>`, Teile `film/teile.py`; Ausschnitt `film/mama-ausschnitt.sh <bau> aus.mp4 1848-2286 ...`

## Große Schrecks (davor Stille)
74,25 Kopf schießt vor · 159,2 springt aus dem Schrank · 215,02 Haustür · 271,74 Krallen im Dach · 518,6 regt sich im Feuer · 553,2 letzter Blick (der lauteste)

## Klänge
Nur ElevenLabs aus der privaten Sammlung, nichts neu erzeugt. Alte Musik ersetzt durch: drone_dunkel, spannung_teppich_1/2, geigen_steigen_1, musik-spannung_2. Neu dazu: mensch-herzschlag_laut, zombie_ruhig/_angriff, monster_bruellt, schreck_schlag, schrei_verzerrt, geigen_reissen, knochen_brechen. Für Klopfen, Kühlschrank, Mäntel und Gewitter: faust_tuer_1, neonroehre (tief), alltag-amb_wohnung, alltag-stoff_jacke/_2, alltag-stoff_wolle, donner, effekt-donner, raum-sturm. Klangdateien nie in dieses Repo.

## Vorgaben des zentralen Chats, 27.12. 19:51 UTC
- Neue Szene ABFAHRT (alt 244,4 s, 6,6 s lang): Polizisten steigen ein, Wagen fährt ab. Film jetzt 640,844 s = 19.225 Bilder. Weitere Einschübe: SUMMEN 1,3 s am Anfang, BRUELLEN 1,5 s bei alt 209,57.
- Lauf nicht mehr anhalten, Funde nur sammeln.
- Vier Teile, lückenlos: 1 bis 3 je 2:30 bis 2:58, Teil 4 kürzer. Nie mitten im Satz, jedes Ende spannend. Grenzen: 176,8 / 339,7 / 515,63 s (am Ton geprüft). Ganzer Film nur YouTube, TikTok nur Teile.
- ABFAHRT am fertigen Bild dicht prüfen: Türen auf und zu, beide angeschnallt, Hände am Griff, Räder drehen sich, Wesen läuft flüssig, Sitzordnung danach gleich.
- Gesprächsuhr darf über Schnitte nie rückwärts springen.
- Zum Schluss: 45 Punkte, Fehlerliste 1 bis 55, Herz, Schreckton, Mitschrift Wort für Wort.

### Gesammelte Funde (Code geändert, inzwischen alles neu gerechnet und im fertigen Bild gut)
| Bilder | Fund | Stand |
|---|---|---|
| 8337–8534 | Türen fielen außerhalb des Blicks zu | Ablauf und Blick geändert, Vorschau gut |
| 8937–9213 | Finger des Beifahrers sahen aus wie aus dem Gesicht gewachsen | Hand tiefer, Vorschau gut |
| 8937–9213, 9690–10084 | dunkle Dreiecke auf der Schulter des Fahrers (Unterhemd) | behoben, Vorschau gut |
| 12440–12524 | Blick steckte zwei bis drei Bilder in der aufschwingenden Wagentür | Junge weicht aus, Hand bleibt am Griff, Türkante geschlossen, Vorschau gut |
| Ausstieg der Polizisten | dieselbe Tür von außen, jetzt mit geschlossener Kante | Vorschau gut |
| 4188–4510 | Brauen der bösen Mutter zu hoch gewölbt | eigene Form, gut |
| 5861, 6373, 7949, 9546, 12932, 16023, 17385, 18222, 18837 | je ein falsches Einzelbild am Ende einer eingefügten Szene | behoben, gut |
| 6247 | Ärmel vor der Kamera am Fenster | behoben, gut |
| 18242–18251 | Arm der Mutter wischte durchs Bild | behoben, gut |
| Ton 1:59, 2:41, 5:52, 8:30 | vier Sätze liefen vor der eingefügten Szene statt unter ihrem Untertitel | behoben, Mitschrift 150 von 150 |

## Stand 28.12.: fertig
Alle 19.225 Bilder gerechnet und durchgesehen. Ergebnis, offene Kleinigkeiten, Messwerte und Logik-Tabelle: `pruefung/mama-abnahme.md`. Videos: oberster Ordner des Repos, `mama.mp4` und `mama-teil1.mp4` bis `mama-teil4.mp4`. Nichts hochgeladen, nichts eingeplant.

**Endfassung 28.12., 08:00 dt. Zeit:** alle Rückmeldungen des zentralen Chats (A1 bis A8, B9 bis B11, Gurte, Mütze, Polizistenköpfe, Tränen) eingebaut, betroffene Einstellungen neu gerechnet, Prüfer einmal gelaufen, Film und vier Teile neu gebaut.

**Endfassung nach Alis 30 Punkten, 28.12. abends:** 19.224 Bilder, 640,8 s. Teile bei 0 / 176,867 / 338,833 / 514,5 / 640,8 s (2:57, 2:42, 2:56, 2:06). Abnahme: `pruefung/mama-ali-2-abnahme.md`. Fertige Videos liegen im Repo `fertige-videos`, Ordner `horror-stories`.
Beim Nachrechnen immer etwa zehn Bilder Vorlauf rechnen und wegwerfen: Die ersten ein, zwei Bilder eines Stücks können bei Köpfen und Licht des Wesens falsch sein.

**Alis fünf Änderungen, 28.12. abends:** Bruch, Satz, Pistole, Ton bei 5:07, Losfahren. Abnahme im selben Papier wie oben. Teile und Kapitel unverändert. Vor dem Nachrechnen den alten Zwischenordner löschen, sonst werden alte Bilder übernommen.
