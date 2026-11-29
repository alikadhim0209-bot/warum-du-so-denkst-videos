# Selbsttest der Szenenprüfung

- Zeitpunkt: 2026-11-29 20:52:04
- Blender: 5.2.5 LTS
- Fehlerfreie Ausgangsszene: **bestanden**
- Eingebaute Fehler erkannt: **30 von 30**

| Eingebauter Fehler | Zuständige Prüfung | erkannt | Meldung |
|---|---|---|---|
| Kopf 15 % größer (falsche Proportion) | Figuren | ja | Figur Erzaehler: kopf_durchmesser = 0.471 H, Soll 0.410 +-0.012 |
| Oberteil umgefärbt (Kleidung verändert) | Figuren | ja | Figur Erzaehler: Aussehen weicht von der Bibliothek ab (Fingerabdruck 438b0aa3e8138512 statt 4413a1ad3501ef9c) – Gesicht oder Kleidung veraendert |
| Auge verschoben (Gesicht verändert) | Figuren | ja | Figur Erzaehler: Aussehen weicht von der Bibliothek ab (Fingerabdruck 1691ac5bb72aaa31 statt 4413a1ad3501ef9c) – Gesicht oder Kleidung veraendert |
| Figur in die Höhe gezogen (verzerrt) | Figuren | ja | Figur Erzaehler: beine_mit_schuhen = 0.300 H, Soll 0.240 +-0.02 |
| Laterne 40 cm angehoben (schwebt) | Schwebende | ja | Bild 1: 'PR_Laterne_T.Mast' schwebt 40.0 cm ueber dem Boden |
| Bodenschatten gelöscht | Figuren | ja | Figur Erzaehler: Bodenschatten fehlt |
| Kamera 3 Grad gekippt | Kamera | ja | Bild 1: Kamera gekippt/gedreht (90.0, 3.0, 0.0) (Stil: nie) |
| Kamera viel zu weit (12 mm) | Kamera | ja | Bild 1: Bildhoehe 36.00 m ausserhalb 0.9–18.0 m |
| Glanz-Shader auf dem Oberteil | Materialien | ja | Material 'MA_Papier_Glanz' benutzt ShaderNodeBsdfPrincipled (Glanz/Plastik-Look, Flimmergefahr) |
| Lampe wirft Schlagschatten | Licht | ja | Lampe 'LT_T' wirft Schlagschatten (Stil: nur Bodenschatten) |
| Querformat 1920×1080 | Technik | ja | Aufloesung 1920x1080 statt 1080x1920 |
| Figur gleitet ohne Gehbewegung | Bewegungen | ja | RG_Erzaehler: gleitet ab Bild 2 mit 0.28 Koerperhoehen/s ueber den Boden, ohne die Beine zu bewegen |
| Bein um 95 Grad verdreht | Bewegungen | ja | RG_Erzaehler: Gelenk 'bein.L' bei Bild 1 um 95 Grad gedreht (Grenze 60) |
| Zweite Szenenlicht-Gruppe (uneinheitliches Licht) | Licht | ja | 2 Szenenlicht-Gruppen vorhanden (NG_Szenenlicht, NG_Szenenlicht.001) – Teile der Szene haetten unterschiedliches Licht |
| Zwei Münder gleichzeitig sichtbar | Figuren | ja | Figur Erzaehler: 2 Muender sichtbar (genau einer erlaubt) |
| Keine Lichtstimmung gesetzt | Licht | ja | keine Lichtstimmung gesetzt (licht.stimmung) |
| Objekt heißt 'Cube.001' | Namenssystem | ja | Objekt 'Cube.001' folgt nicht dem Namenssystem |
| Arm in gleicher Tiefe wie Oberteil | Flimmergefahr | ja | 'CH_Erzaehler.Oberteil' und 'CH_Erzaehler.Arm_L' liegen in gleicher Tiefe uebereinander (Abstand 0.0 mm) – Flimmergefahr |
| Kopf der Figur liegt im Untertitelband | Bildaufbau | ja | RG_Erzaehler: Kopf liegt bis zu 73 % im Untertitelband (rund 46 Bilder, z. B. Bild 18) – die Schrift wuerde es verdecken |
| Monsteraugen 30 % kleiner | Monster | ja | Monster Krampus: Auge_L zu klein – Augenradius 0.20 der halben Gesichtsbreite, mindestens 0.24 (Regel: Augen riesig) (Bild 1) |
| Monster-Pupillen fast doppelt so groß | Monster | ja | Monster Krampus: Auge_L – Pupille zu gross: 0.34 des Irisradius, hoechstens 0.27 (Regel: Pupille klein) (Bild 1) |
| Monster mit Schlitzpupillen | Monster | ja | Monster Krampus: Auge_L – Pupille nicht rund (Schlitz- oder Querpupille, Seitenverhaeltnis 0.30, mindestens 0.8) (Bild 1) |
| Monsterauge halb geschlossen | Monster | ja | Monster Krampus: Auge_L nicht weit offen – Hoehe/Breite 0.46, mindestens 0.85 (Bild 1) |
| Braue hängt über dem Monsterauge | Monster | ja | Monster Krampus: Auge_L zu 31 % verdeckt von 'CH_Krampus.Braue_L' (hoechstens 12 %) (Bild 1) |
| Monster ohne Augen (leere Höhlen) | Monster | ja | Monster Krampus: kein Auge gefunden – leere Augenhoehlen sind nicht erlaubt (Regel: Augen immer riesig und weit offen) |
| Augenringe des Monsters gelöscht | Monster | ja | Monster Krampus: Augenringe fehlen (0 fuer 2 Augen) |
| Falten des Monsters gelöscht (glattes Gesicht) | Monster | ja | Monster Krampus: Gesicht zu glatt – 0 Faltenlinien, mindestens 16 |
| Monsternase verschoben (Aussehen verändert) | Monster | ja | Monster Krampus: Aussehen weicht von der Bibliothek ab (Fingerabdruck d00c0617e1eb3761 statt 99de10a87e141bac) – Monster veraendert oder Bibliothek ni |
| Bodenschatten des Monsters gelöscht | Monster | ja | Monster Krampus: Bodenschatten fehlt |
| Monster 40 cm angehoben (schwebt) | Monster | ja | Monster Krampus: schwebt 40.0 cm ueber dem Boden (hoechstens 5 cm; fuer schwebende Geister 'schwebt_erlaubt' setzen) |
