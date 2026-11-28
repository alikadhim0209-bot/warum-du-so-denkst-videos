# 01 · Analyse der Referenzvideos

Stand: 28.11.2026 · Grundlage für Style-Bible (02) und Blender-Architektur (03).

## 0. Grundlage, Methode, Grenzen

**Kennzeichnung jedes Befunds**

| Zeichen | Bedeutung |
|---|---|
| **[M]** | gemessen, mit Programm und Zahl (reproduzierbar mit `analyse/werkzeuge/`) |
| **[B]** | beobachtet: an Einzelbildern, Bildfolgen oder Transkript selbst geprüft |
| **[S]** | Schätzung oder Schlussfolgerung, nicht sicher belegbar |

**Material.** Acht Dateien aus deinem Google Drive (hochgeladen am 28.11.2026). Es sind **sechs verschiedene Geschichten**: Zwei liegen als englisches Original und als deutsche Fassung vor (R1, R4). Dazu kommt das Dunkle_Akte-Video „Ich dachte, Mama wäre zu Hause…“ (Abschnitt 4).

**Werkzeuge**

| Werkzeug | Zweck |
|---|---|
| ffprobe | Technik |
| PySceneDetect | Schnitte |
| OpenCV | Kamerabewegung per optischem Fluss; Farben per k-Means; Untertitel-Lage |
| Demucs | Trennung von Stimme, Musik und Geräuschen |
| faster-whisper | Transkript mit Wortzeiten |
| librosa | Tonhöhe, Tempo, Tonart |
| ffmpeg ebur128 | Lautheit |
| Kontaktbögen | 1 Bild pro Sekunde, Bildfolgen mit 0,1–0,6 s Abstand, Detailbilder |

**Grenzen (ausdrücklich)**

1. **Mama-Video:** Ich habe nur Untertitel mit Wortzeiten, 113 Storyboard-Bilder (101×180 px) und Vorschaubilder. YouTube blockiert den Download aus der Cloud. Ton, Musik und Bewegungen dieses Videos konnte ich **nicht** analysieren.
2. **Hören kann ich nicht.** Stimmen sind über Messwerte beschrieben: Tonhöhe, Tempo, Pausen, Lautheit, Anteile der getrennten Spuren. Stimmfarbe, Akzent und Emotion sind nicht beurteilt.
3. **Schnitte:** Die automatische Erkennung findet nur harte Schnitte. Weiche Übergänge wie Reißschwenk, Kamerafahrt durch Objekte oder Überblendung zählt sie oft nicht mit. Die Zahl der Einstellungen ist deshalb eine **Untergrenze**. Die Zahl der sichtbaren Bildwechsel habe ich zusätzlich aus den Kontaktbögen gezählt.
4. **Kamerawerte:** Sie gelten pro erkannter Einstellung. Steckt in einer „Einstellung“ ein unerkannter Übergang, sind Zoom- und Rollwerte extrem (z.B. Zoom 17× oder Rollen 242°). Solche Werte zeigen nur die Richtung an, nicht die Größe.
5. **Produktionssoftware:** Womit die Originale gemacht wurden, ist **nicht feststellbar** [S]. Die Bildmerkmale sind unten beschrieben.
6. **Auflösung:** Alle Dateien haben 720×1280. Das ist die Auflösung der Plattform-Downloads. Die Originalauflösung der Produktion ist unbekannt.

## 1. Bestand

| ID | Datei (Drive) | Inhalt | Sprache | Dauer | Technik [M] | Ton [M] |
|---|---|---|---|---|---|---|
| R1-EN | Why the Second Draw Always Wins.mp4 | Duell im Wilden Westen: wer zuerst zieht, verliert | EN | 56,2 s | 720×1280, 30 fps, H.264 Main, 1,0 Mbit/s | AAC 44,1 kHz Stereo |
| R1-DE | 2026-11-24-062934454.mp4 | dieselbe Geschichte, deutsch | DE | 56,1 s | 720×1280, 30 fps, H.264 High, 5,2 Mbit/s | AAC 48 kHz Mono |
| R2 | 2026-11-24-053229153.mp4 | Raumschiff-Toilette: Spülen bringt das Schiff vom Kurs ab | DE | 61,2 s | 720×1280, 30 fps, 7,7 Mbit/s | AAC 48 kHz Mono |
| R3 | Eisenbahn_DEUTSCH.mp4 | Lücken in Schienen (Wärmeausdehnung) | DE | 65,2 s | 720×1280, 30 fps, 8,0 Mbit/s | AAC 48 kHz Mono |
| R4-EN | The Ancient Jar That Warned an Empire.mp4 | Bronzekrug mit 8 Drachen warnt vor Erdbeben | EN | 64,9 s | 720×1280, 30 fps, H.264 Main, 1,1 Mbit/s | AAC 44,1 kHz Stereo |
| R4-DE | Der_Krug_DEUTSCH.mp4 | dieselbe Geschichte, deutsch | DE | 64,8 s | 720×1280, 30 fps, 5,8 Mbit/s | AAC 48 kHz Mono |
| R5 | Japan_Job_DEUTSCH.mp4 | „Nichtstun-Zimmer“ in japanischen Firmen | DE | 60,5 s | 720×1280, 30 fps, 4,6 Mbit/s | AAC 48 kHz Mono |
| R6 | Dashcam_DEUTSCH.mp4 | Versicherungsbetrug durch Vollbremsung, Erfindung der Dashcam | DE | 62,3 s | 720×1280, 30 fps, 7,9 Mbit/s | AAC 48 kHz Stereo |

- **EN- und DE-Fassungen sind dasselbe Bild** [B]. Die Kontaktbögen sind Bild für Bild identisch. Nur die eingebrannten Untertitel und die Tonspur unterscheiden sich.
- **Die deutschen Fassungen sind nachvertont** [M]. Siehe Punkt 14/15: andere Stimme, und bei 5 von 6 keine Musik mehr.

---

## 2. Einzelanalyse (17 Punkte je Video)

### R1 · „Der Zweite zieht“ / „Why the Second Draw Always Wins“

| # | Punkt | Befund |
|---|---|---|
| 1 | Figuren & Proportionen | Großer runder Kopf (≈ 24–27 % der Figurhöhe), bohnenförmiger Rumpf, sehr dünne dunkle Strich-Arme/-Beine, Punkt-Hände. „Slow Eddie“ ist auffällig langbeinig (Beine ≈ 45 %) [B] |
| 2 | Gesichter & Mimik | Flach gezeichnete Gesichter mit dicken dunklen Linien. Kreisaugen „◎“ oder Punktaugen, dicker Schnurrbart, Mund als Linie oder dunkle Öffnung mit rosa Zunge. Dazu Schweißtropfen, Schmutzflecken, Strohhalm im Mund. Mundformen wechseln beim Sprechen etwa alle 0,1–0,2 s [B, Bildfolge 0,1 s] |
| 3 | Kleidung, Farben, Material | Roter Pullover mit weißen Ziernähten, brauner Mantel mit türkisem Hemd, große Gürtelschnalle, Holster mit Revolver. Kleidung wirkt flach koloriert mit leichtem Verlauf und gezeichneten Details (Nähte, Taschen) [B] |
| 4 | Bewegung | Ziehen der Waffe als Zeitlupe mit Leuchtspuren. Opfer fallen steif um und liegen dann flach. Figuren wippen beim Gehen [B] |
| 5 | Gehen, Laufen, Gestik | Gehen: Strichbeine wechseln, Rumpf wippt leicht, eher gemächlich (Eddie). Reiter auf 3D-Pferden [B] |
| 6 | Interaktion | Zwei Figuren nebeneinander, eine schaut auf die Hand der anderen. Pokerrunde am Tisch. Blicke und Reaktionen (Schwitzen) erzählen mit [B] |
| 7 | Kamerawinkel & Fahrten | Viele Untersichten (Held von unten), Detail auf Holster und Revolver, Kugel in Zeitlupe, Totale der Straße. Alle 14 erkannten Einstellungen bewegen sich: 6 Push-ins, 6 Pull-outs, 7 Schwenks, 6 Neigungen, 8× Rollen, 3 Reißschwenks, 8× leichtes Wackeln [M, optischer Fluss] |
| 8 | Zoom, Perspektive, Komposition | Weitwinkel-Verzerrung in Nahaufnahmen [B]. Köpfe im oberen Bilddrittel, Untertitel bei 71 % Bildhöhe. Übergang „Fahrt ins Auge“: die Pupille füllt das Bild und wird zum runden Bullauge (Match-Cut) [B] |
| 9 | Umgebung | Westernstadt mit Holzfassaden (blau/rot), Schildern („PHOTOGRAPHS“), Barbierstange, Saloon (Schwingtür, Pokertisch), Wüste, Telegrafenamt mit Bullaugen, Nachtstraße. Sehr detailreiche 3D-Sets [B] |
| 10 | Fahrzeuge & Gegenstände | Revolver, Holster, Kugel, Pferde (3D, realistischer als die Figuren), Handy auf dem Tisch, Telegraf [B] |
| 11 | Licht, Schatten, Reflexe | Harte Mittagssonne mit klaren Schatten, Abendrot mit langen Schatten und Dunst, warme Innenlichter, blaue Nacht. Glühen heller Stellen (Bloom) [B] |
| 12 | Farben & Grading | Mittlere Helligkeit 0,43, Sättigung 0,48, leicht warm (+0,04). Palette: Sandbeige #CFA984, Tiefviolett #231B32, Rotbraun #563235/#8B5041, Ocker #C18559, Blau #394373 [M] |
| 13 | Hintergrundbewegung | Staub, Pferde im Hintergrund, Wolken. Die Tiefenschärfe macht den Hintergrund oft unscharf [B] |
| 14 | Stimme & Tempo | **EN:** Tonhöhe Median 194 Hz (Spanne 132–287 Hz = 13,4 Halbtöne), **238 Wörter/Min.**, fast pausenlos (nur 2 Pausen > 0,3 s) [M]. **DE:** andere, tiefere Stimme (121 Hz), 185 Wörter/Min., 22 Pausen > 0,3 s [M] |
| 15 | Musik & Geräusche | **EN:** durchgehendes Musikbett ≈ 21 dB unter der Stimme, auch in Pausen hörbar; ohne Schlagzeug, Bass und Melodie (Tonart-Schätzung e-Moll) [M/S]. **DE:** Hintergrund ≈ 36 dB unter der Stimme, praktisch **keine Musik/Geräusche** [M] |
| 16 | Szenenwechsel | 14–15 harte Schnitte [M]. Sichtbare Bildwechsel inkl. weicher Übergänge: **≈ 36 in 56 s, also etwa alle 1,6 s** [B, gezählt]. Übergänge: harter Schnitt, Fahrt ins Auge/Match-Cut, Überblendung |
| 17 | Technik | 720×1280, 30 fps konstant. EN 1,0 Mbit/s (stark komprimiert), DE 5,2 Mbit/s. Bewegungsunschärfe und Tiefenschärfe sichtbar [M/B] |

### R2 · Raumschiff-Toilette (nur deutsche Fassung)

| # | Punkt | Befund |
|---|---|---|
| 1 | Figuren | Drei Crew-Figuren, gleicher Bauplan wie R1. „NEW GUY“ im gelben Overall mit Namensschild, Kommandant mit Schirmmütze in Rot, Navigatorin mit Dutt und Bleistift im Haar [B] |
| 2 | Gesichter | Breites Grinsen mit Zähnen, schiefes Lächeln, Schweißtropfen, Schrei mit Zahnreihe, Kopfhörer am Kopf [B] |
| 3 | Kleidung | Overalls in Gelb, Rot und Lila mit Flaggen-Patch und Namensschild [B] |
| 4 | Bewegung | Schweben in der Schwerelosigkeit, Arme hoch beim Schreck [B] |
| 5 | Gang & Gestik | Kaum Gehen (Weltraum). Zeigen, Arme heben, Schulterzucken [B] |
| 6 | Interaktion | Crew sitzt nebeneinander und reagiert gleichzeitig (Augen rollen), Funkspruch [B] |
| 7 | Kamera | 19 erkannte Einstellungen, 16 davon bewegt: 9 Pull-outs, 7 Push-ins, Schwenks, Rollen bis ≈ 57° [M]. Außenflüge am Schiff entlang [B] |
| 8 | Zoom & Komposition | Fahrt aus einem Bildschirm heraus in den Raum (Bild im Bild), Makro auf den Schlauch, Blick durchs Rohr nach außen [B] |
| 9 | Umgebung | Raumstation: Bad mit Schachbrettboden, Bullauge mit Erde, Missionszentrale mit großen Monitoren, Schlafkojen, Außenhülle „LODESTAR“. Weltall mit Sternen [B] |
| 10 | Gegenstände | Toilette, Schlauch, Funkgerät, Handy mit GPS-Anzeige, Sternkarte. Eiskristall-Partikel als Effekt [B] |
| 11 | Licht | Dunkel mit kalten Lichtern, leuchtende Bildschirme (rot/blau), harte Sonne im All, Glühen [B] |
| 12 | Farben | **Dunkelstes Video:** Helligkeit 0,24, Sättigung 0,53, kühl (−0,07). Palette: Fast-Schwarz #030219, Nachtblau #1A1B2D/#2F3248, Grau #AEAEB2 [M] |
| 13 | Hintergrund | Treibende Kristalle, Sternfeld, blinkende Anzeigen [B] |
| 14 | Stimme | DE: 129 Hz, 204 Wörter/Min., 16 Pausen > 0,3 s [M] |
| 15 | Musik/SFX | Kein Musikbett messbar (Hintergrund ≈ 36 dB unter der Stimme) [M] |
| 16 | Schnitt | 19 harte Schnitte, Median 1,1 s [M]. Übergänge über Bildschirme und Fahrten [B] |
| 17 | Technik | 720×1280, 30 fps, 7,7 Mbit/s. Englische Texte im Bild („NO FLUSHING TONIGHT“, „OFF COURSE“, „No GPS Signal“) [B] |

### R3 · Eisenbahn

| # | Punkt | Befund |
|---|---|---|
| 1 | Figuren | Junger Ingenieur mit gestreifter Schiebermütze und Türkis-Weste, Chef mit Melone, goldener Jacke und Stock, Tycoon mit Zylinder [B] |
| 2 | Gesichter | Chef läuft **lila** an, mit Dampfwolken, zusammengebissenen Zähnen und Wutbrauen. Selbstzufriedener Halbblick beim Ingenieur [B] |
| 3 | Kleidung | Weste mit Knöpfen und Halstuch, Jacke mit Uhrkette [B] |
| 4 | Bewegung | Hocken an der Schiene, Vorbeugen des ganzen Körpers zur Kamera (Rumpf biegt sich), Jubeln [B] |
| 5 | Gang & Gestik | Zeigen, Stock aufstützen, Hände in die Hüften [B] |
| 6 | Interaktion | Streit Chef gegen Ingenieur, beide im selben Bild [B] |
| 7 | Kamera | **Schnellstes Video:** 30 harte Schnitte, alle bewegt. 18 Push-ins, 19 Schwenks, 22× Rollen, 7 Reißschwenks, 26× Wackeln [M]. Flüge durch den Canyon mit starker Bewegungsunschärfe [B] |
| 8 | Komposition | Untersichten auf Gleishöhe, Makro auf Schienenlücken, Fluchtpunkt-Kompositionen auf Gleisen [B] |
| 9 | Umgebung | Canyon mit roten/orangen Gesteinsschichten, Schotter, Brücke über der Schlucht, Bahnhof mit Glasdach, Baukräne [B] |
| 10 | Fahrzeuge/Objekte | Dampflok, Waggons, Schienen, Münze, Zeitung, Kalender. Glühende Schienen (Hitze) [B] |
| 11 | Licht | Grelle Sonne, Komplementär Orange/Blau, Sonnenuntergang am Ende, Bloom auf Schienen [B] |
| 12 | Farben | Helligkeit 0,44, Sättigung 0,49, **wärmstes Video** (+0,10). Palette: Himmelblau #6991D6, Rotbraun #754B4F/#692725, Rosé #996F6E [M] |
| 13 | Hintergrund | Rauch der Lok, Hitzeflimmern-Effekt [B] |
| 14 | Stimme | DE: 124 Hz, 161 Wörter/Min., 20 Pausen > 0,3 s [M] |
| 15 | Musik/SFX | Keine Musik messbar [M] |
| 16 | Schnitt | Harte Schnitte 27,6/Min., Median 1,05 s [M] |
| 17 | Technik | 720×1280, 30 fps, 8,0 Mbit/s. Englische Schilder („FIRST LINE IN GETS IT ALL!“) [B] |

### R4 · „Der Krug“ / „The Ancient Jar That Warned an Empire“

| # | Punkt | Befund |
|---|---|---|
| 1 | Figuren | Kaiser mit Beamtenhut und Robe, Erfinder mit Dutt und Haarnadel, Wachen mit Helm und Schuppenpanzer, Hofstaat, große Menge im Hof [B] |
| 2 | Gesichter | Herablassender Halbblick, Schnurrbart, „Z Z“-Schlafsymbole, Panikaugen [B] |
| 3 | Kleidung | Lange Roben (Rumpf reicht fast bis zum Boden), Gold- und Rotakzente [B] |
| 4 | Bewegung | Krug schleppen, schlafen, rennen, schreien [B] |
| 5 | Gang & Gestik | Gehen mit Krug, Zeigen zum Tor [B] |
| 6 | Interaktion | Hof lacht im Chor, Wachen verspotten den Erfinder [B] |
| 7 | Kamera | 11 erkannte Einstellungen, alle bewegt. Kranfahrten, Drehung im Inneren des Krugs (Rollen über 100°), Push-ins auf Drachenmaul und Kugel [M/B] |
| 8 | Komposition | Symmetrische Totalen (Thronsaal, Armee), Schnittansicht der Mechanik, Erdschichten im Querschnitt [B] |
| 9 | Umgebung | Thronsaal (Mischung aus gotischem und asiatischem Stil), Palasthof, Stadttor, Hügel, Burgmauer bei Nacht, Ruinen [B] |
| 10 | Objekte | Bronzekrug mit goldenen Drachenköpfen und Fröschen, Kugeln, Pendel, Weinbecher [B] |
| 11 | Licht | Warmes Kerzenlicht innen, Tageslicht mit Wolken, goldener Sonnenuntergang, blaue Mondnacht mit Fackeln, Staub nach dem Beben [B] |
| 12 | Farben | Helligkeit 0,43, Sättigung 0,42, warm (+0,08). Palette: Pflaume #544348, Mauve #7A676F, Kupfer #B4825E, Pfirsich #EDB385, Indigo #35427E [M] |
| 13 | Hintergrund | Vögel, Rauch, Fackelflackern [B] |
| 14 | Stimme | **EN:** 180 Hz, 218 Wörter/Min., 1 Pause > 0,3 s [M]. **DE:** 119 Hz, 186 Wörter/Min. [M] |
| 15 | Musik/SFX | **EN:** Musikbett ≈ 21,5 dB unter der Stimme, Tonart-Schätzung d-Moll (hohe Sicherheit 0,80) [M/S]. **DE:** keine Musik messbar [M] |
| 16 | Schnitt | 11 harte Schnitte, Median 1,8 s; viele Übergänge als Fahrt [M/B] |
| 17 | Technik | 720×1280, 30 fps [M] |

### R5 · Japan-Job

| # | Punkt | Befund |
|---|---|---|
| 1 | Figuren | Büroangestellte mit Hemd, Krawatte und Namensschild, Chef mit grauem Seitenscheitel und roter Krawatte. Gleicher Bauplan [B] |
| 2 | Gesichter | Chef dauerhaft mit Zahn-Grinsen und geschlossenen Bogenaugen (Grinsen wird beim Sprechen breiter/schmaler), Kollegen starren mit Kreisaugen [B, Bildfolge 0,1 s] |
| 3 | Kleidung | Anzüge, Hemden in Blau und Weiß, Krawatten [B] |
| 4 | Bewegung | Sitzen, Füße auf den Tisch legen, Handy scrollen, Tür öffnen [B] |
| 5 | Gang & Gestik | Hereinführen, Box übergeben [B] |
| 6 | Interaktion | Chef und Angestellter, zwei Kollegen nebeneinander auf Stühlen [B] |
| 7 | Kamera | Nur 6 harte Schnitte, lange Fahrten mit Übergängen in der Bewegung. Draufsichten von oben, Push-ins, Rollen bis 20° [M/B] |
| 8 | Komposition | Draufsicht auf Schreibtisch, Uhr groß im Bild, Handy-Bildschirm bildfüllend [B] |
| 9 | Umgebung | Büro mit blauem Teppich und grünen Fliesenwänden, Kalligrafie „誠“, Bürohochhaus bei Nacht. **Die Umgebung hat hier ebenfalls Konturlinien** (Toon-Look) [B] |
| 10 | Objekte | Roter „FIRE“-Knopf, Wanduhr, Kisten, Kalender, Handy [B] |
| 11 | Licht | Helles, kühles Tageslicht mit gelben Sonnenflecken, blaue Stunde, warme Lampe am Ende [B] |
| 12 | Farben | **Hellstes Video:** 0,51, Sättigung 0,44, kühl (−0,11). Palette: Salbeigrün #769B85, Königsblau #173BAF, Weiß #E8E5E7 [M] |
| 13 | Hintergrund | Kollegen im Hintergrund, Stadtlichter [B] |
| 14 | Stimme | DE: 124 Hz, **159 Wörter/Min. (langsamstes)**, 26 Pausen > 0,3 s (max 1,1 s) [M] |
| 15 | Musik/SFX | Keine Musik messbar [M] |
| 16 | Schnitt | Harte Schnitte selten (6/Min.). Sichtbare Bildwechsel ≈ 25 in 60 s (≈ alle 2,4 s) [M/B] |
| 17 | Technik | 720×1280, 30 fps. Englische Texte („CAREER DEVELOPMENT ROOM“, „Inbox (0)“) [B] |

### R6 · Dashcam

| # | Punkt | Befund |
|---|---|---|
| 1 | Figuren | Fahrer im gelben Shirt (braune Haare), Mann im roten Hoodie (schwarze Haare mit Pony), Versicherungsfrau mit langen schwarzen Haaren, Figur mit Ranger-Hut [B] |
| 2 | Gesichter | Schweißtropfen, Sonnenbrille auf der Stirn, Schock mit Kreisaugen, cooler Halbblick [B] |
| 3 | Kleidung | Alltagskleidung in klaren Grundfarben [B] |
| 4 | Bewegung | Aussteigen, Nacken halten, Humpeln, im Pool treiben [B] |
| 5 | Gang & Gestik | Humpeln, Zeigen auf die Kamera an der Scheibe [B] |
| 6 | Interaktion | Unfallgegner, Anruf der Versicherung, Duell durch die Windschutzscheibe [B] |
| 7 | Kamera | 11 erkannte Einstellungen, alle bewegt: 7 Push-ins, Schwenks, Rollen bis 16°. Fahrer-POV im Auto, Kamera fährt neben den Autos her [M/B] |
| 8 | Komposition | Dashcam-Bildausschnitt mit Einblendungen (Geschwindigkeit, Zeitstempel), Blick durch die Windschutzscheibe [B] |
| 9 | Umgebung | Vorstadt-Highway, Häuser mit Rasen, Büro mit Hochhaus-Blick, Pool bei Nacht mit Lichterkette, verregneter Morgen [B] |
| 10 | Fahrzeuge | Mehrere Autos (rote Limousine, weißer SUV, türkiser Kleinwagen, alter Kombi) mit Lackglanz, Scheinwerfern und Rücklichtern, realistischer als die Figuren. Geldscheine als Partikel-Explosion [B] |
| 11 | Licht | Sonniger Tag, lila Dämmerung, blaue Nacht mit warmen Lichterketten, nass-graues Regenlicht mit Spiegelungen [B] |
| 12 | Farben | Helligkeit 0,39, Sättigung 0,46, kühl (−0,10), höchster Kontrast. Palette: Anthrazit #151522/#413D3E, Stahlblau #7E8793/#9DABC4, Signalblau #2C7CD8 [M] |
| 13 | Hintergrund | Verkehr, Regen, Geld wirbelt [B] |
| 14 | Stimme | DE: 130 Hz, 206 Wörter/Min., 9 Pausen > 0,3 s [M] |
| 15 | Musik/SFX | **Einzige deutsche Fassung mit Musikbett:** ≈ 19,5 dB unter der Stimme, Tonart-Schätzung e-Moll (0,80). Lautheit −13,7 LUFS, Spitze −0,7 dBTP (zu heiß, Ziel ≤ −1) [M] |
| 16 | Schnitt | 11 harte Schnitte, Median 3,7 s, weiche Übergänge [M/B] |
| 17 | Technik | 720×1280, 30 fps, 7,9 Mbit/s, Ton stereo. Englische Einheiten („MPH“) [M/B] |

---

## 3. Gemeinsame Analyse (alle sechs)

| # | Punkt | Gemeinsam (= Stil-DNA) | Unterschiede |
|---|---|---|---|
| 1 | Proportionen | Kopf ≈ ¼ der Höhe, kein Hals, Bohnen-Rumpf, Strichglieder, Punkt-Hände [B] | Beinlänge, Rumpfform (Robe/Bohne/Birne) |
| 2 | Gesichter | 2D-gezeichnet, dicke Linien, wenige feste Mundformen, Comic-Symbole (Schweiß, Dampf, Z) [B] | Augenstil pro Figur (Punkt oder Kreis) |
| 3 | Kleidung | Flache Grundfarben, gezeichnete Details, Kontur um alles [B] | Epoche/Ort |
| 4–5 | Bewegung | Einfache, lesbare Posen; Reaktionen stark übertrieben [B] | – |
| 6 | Interaktion | Meist 1–3 Figuren im Bild, Reaktion des Gegenübers wird gezeigt [B] | Menge (Armee/Hof) nur als Hintergrund |
| 7 | Kamera | **Kamera steht fast nie still** [M]. Push-in und Pull-out sind die häufigsten Bewegungen. Dazu Schwenks, Rollen, leichtes Wackeln, Reißschwenks [M] | Tempo: R3 sehr schnell, R5 ruhige lange Fahrten |
| 8 | Komposition | Untersichten, Detail-Inserts von Objekten, Kopf im oberen Drittel, Untertitel-Zone frei [B] | – |
| 9 | Umgebung | Detailreiche, stilisierte 3D-Welten mit echter Perspektive, Tiefenschärfe, Dunst [B]. **Kontrast: einfache Figuren in reichen Welten** | R5 mit Konturen auch in der Umgebung |
| 10 | Objekte/Fahrzeuge | Realistischer modelliert als die Figuren, glänzende Materialien [B] | – |
| 11 | Licht | Motiviertes, kräftiges Licht. Jede Geschichte wechselt Tageszeiten (Tag, Abendrot, Nacht) [B] | Weltraum/Büro |
| 12 | Farbe | Sättigung 0,42–0,53, Helligkeit 0,39–0,51 (Weltraum 0,24), Komplementärkontraste Orange/Blau, Bloom [M] | Warm (Western, Canyon, Palast) gegen kühl (Büro, Dashcam, All) |
| 13 | Hintergrund | Partikel (Staub, Geld, Kristalle, Rauch), Wolken, Statisten [B] | – |
| 14 | Stimme | EN: 218–238 Wörter/Min., fast ohne Pausen, sehr lebendige Tonhöhe. DE: 159–206 Wörter/Min., immer dieselbe tiefere Stimme (≈ 119–130 Hz) [M] | – |
| 15 | Musik/SFX | EN: leises Musikbett ≈ 21 dB unter der Stimme, Moll, ohne Schlagzeug [M]. DE: 5 von 6 ohne Musik [M] | R6-DE mit Musik |
| 16 | Schnitt | Sichtbare Bildwechsel etwa alle 1,5–2,5 s [B]. Übergänge als Bewegung (Reißschwenk, Fahrt durch Objekte, Match-Cut) statt nur harter Schnitte [B] | R3 schnellster, R5 ruhigster |
| 17 | Technik | 9:16, 30 fps, 56–65 s, eingebrannte Untertitel mit 1–2 Wörtern (Ø 1,4–1,7) bei 71 % Bildhöhe, je 0,4–0,6 s sichtbar [M] | EN stärker komprimiert |

**Untertitel (alle Fassungen gleich gestaltet)** [M/B]
- Weiße, fette, serifenlose Schrift
- dünne schwarze Kontur und leichter Schatten
- Groß- und Kleinschreibung normal (keine Versalien), keine farbigen Schlüsselwörter
- Mittelpunkt bei **70,6–71,1 %** der Bildhöhe
- Text-Höhe ≈ 2 % der Bildhöhe

**Erzählmuster (aus den Transkripten)** [B]
1. **Satz 1 ist der Haken:** eine absurde Regel oder Handlung („Er sägte alle zwölf Meter Lücken in eine Schiene.“, „Wenn du auf einem Raumschiff die Toilette spülst, kommst du nie wieder zur Erde zurück.“).
2. **Mini-Geschichte** mit Figur, Gegenspieler und Spott.
3. **Wendung**, dann die **echte Erklärung** (Physik, Psychologie, Geschichte, Wirtschaft).
4. **Pointe im letzten Satz** („Und so wurde die Dashcam erfunden.“).
5. **Form:** kein Intro und kein Outro (nur R1-EN endet mit „That's it for today.“). Kurze Sätze, wörtliche Rede eingebaut. 160–235 Wörter auf 56–65 s.

**Wichtig für die eigene Produktion**
- Alle Texte im Bild sind in den Referenzen **englisch**, auch in den deutschen Fassungen. Bei uns wird alles deutsch.
- Die deutschen Fassungen haben bis auf R6 **keine Musik**. Die englischen Originale klingen dadurch voller. Empfehlung: Musikbett wie in EN (siehe Style-Bible).

## 4. Dunkle_Akte-Video „Ich dachte, Mama wäre zu Hause…“

**Datengrundlage:** Untertitel mit Wortzeiten, Storyboards und Vorschaubilder (siehe Grenzen in Abschnitt 0). Die ausführliche Analyse steht in `dunkle-akte-stil/STIL.md`.

| Punkt | Befund |
|---|---|
| Format | 9:16, 9:17 Min., „FULL STORY“-Horror |
| Perspektive | Du-Perspektive in der Ich-Kamera (POV). Man sieht die eigenen Hände am Handy oder an der Tür |
| Bildstil | Low-Poly-3D, flache Farben, dunkles Navy, warme Lichtinseln |
| Untertitel | Versalien (Anton-ähnlich), ein rotes Schlüsselwort |
| Schnitt | Etwa alle 5–10 s, ruhige Push-ins |
| Ton | Musik und Stimme **nicht analysierbar** (kein Download möglich) |

**Verhältnis zu den sechs Referenzen:** Das ist ein **anderer Stil**, ohne sichtbare Comic-Figuren. Das Studio deckt ihn als zweites „Format-Preset“ ab (POV-Kamera, Hände, Horror-Licht). Die gemeinsame Bildidentität in der Style-Bible stammt aus den sechs Referenzen.

## 5. Offene Punkte

- Die englischen Originaltitel und Quellen von R2, R3, R5 und R6 sind unbekannt (Dateinamen deutsch bzw. Bildschirmaufnahme).
- Ob die deutschen Fassungen absichtlich ohne Musik sind, kann ich nicht wissen.
- Mama-Video: Für Ton- und Bewegungsanalyse brauche ich die Datei, z.B. im selben Drive-Ordner.
