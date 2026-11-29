# Stil-Bibel – „Folklore-Horror-Short“ (1:1 aus 3 Referenzvideos vermessen)

> **Korrekturen vom 29.11.2026** (Nachmessung, siehe `animationsstudio/docs/01_referenzanalyse.md` und `07_lueckenanalyse.md`):
> - Abblende: 4 Bilder ab + 4 Bilder auf (0,27 s) bis auf 25 % Resthelligkeit – nicht 0,45 s.
> - Korn: in den Referenzen praktisch nicht vorhanden (0,5 von 255 Stufen) – das eingebaute Papierkorn ist zu stark.
> - Schnitt: 29–36 Szenen; innerhalb einer Szene springt die Kamera auf neue Ausschnitte (7–18 Sprünge je Video), statt jedes Mal abzublenden.
> - Effekte: 17–24 deutliche Akzente je Video; das Musikbett hat einen Verlauf (leise in ruhigen Passagen, laut im Höhepunkt) und ist fast mono.
> - Monster (Vorgabe des Nutzers): Augen immer riesig und weit aufgerissen mit kleiner Pupille, Augenringe und Falten immer ausgearbeitet –
>   Einstellungen dazu in `SKILL.md`, Abschnitt Monster.
> Die Abschnitte zu Skript, Titelkarte und Untertiteln gelten unverändert.

Quelle der Messwerte: drei Referenz-Shorts (Pocong / Hachishakusama / Teke Teke), je 720×1280, 30 fps,
175,2 s / 177,2 s / 175,4 s. Alle Zahlen unten sind gemessen (Whisper-Wortzeiten, Frame-Analyse,
Spektralanalyse, EBU-R128). Wo „Soll“ steht, ist das die verbindliche Vorgabe für neue Videos.

---------------------------------------------------------------------------------------------------

## 1. Format

| Wert | Referenz | Soll |
|---|---|---|
| Seitenverhältnis | 9:16, 720×1280 | 9:16, gerendert 1080×1920 (gleiches Layout, schärfer) |
| Bildrate | 30 fps | 30 fps |
| Länge | 175–177 s | 172–178 s (immer < 3:00, Shorts-Limit) |
| Erstes Wort | bei 0,45–0,50 s | 0,50 s |
| Letztes Wort endet | 171,6–174,8 s | ca. 2,5 s vor Videoende |
| Ende | letzte Einstellung hält, dann Abblende auf Schwarz | identisch |

## 2. Skript-Formel

### Zahlen
| Wert | Referenz (EN) | Soll EN | Soll DE |
|---|---|---|---|
| Wörter gesamt | 409 / 412 / 413 | 400–415 | 360–390 (deutsche Wörter sind länger) |
| Sprechtempo | 142–143 Wörter/min | so lassen | so lassen |
| Sätze | 41 / 45 / 51 | 40–50 | 40–50 |
| Satzlänge Ø | 8,0–10,0 Wörter | 8–10 | 7–10 |
| Längster Satz | 20–25 Wörter | ≤ 22 | ≤ 20 |
| Kurze Sätze (≤ 4 Wörter) | 15–31 % | 20–30 % | 20–30 % |

### Aufbau (8 Beats, Zeiten aus den Referenzen)

1. **HOOK (0–10 s, ~25 Wörter)** – eine *Regel* oder Warnung, unpersönlich oder in der 2. Person.
   Muster: „In [Ort] gilt [Regel]. Wenn [Bedingung], dann [Folge].“ Endet auf der Bedrohung.
   (Ref: „In Java, when someone is buried, the knots … must be untied. If they aren't, the dead come back …“ /
   „… the children learn one rule …“ / „There's a story in Hokkaido you're not supposed to hear …“)
2. **NAME + TITELKARTE (10–17 s, ~15 Wörter)** – „In [Land] nennt man ihn/sie [NAME], [Beiname].“
   Die Titelkarte erscheint exakt auf dem gesprochenen Namen und steht ~6 s.
   Optionaler Haken-Satz danach: „Ich habe diese Regel zu spät gelernt.“
3. **SETUP (17–30 s, ~35 Wörter)** – Ich-Erzähler, Rückblende in die Kindheit/Jugend:
   „Letzten Sommer war ich bei meiner Oma in …“ / „Als ich elf war, zogen wir nach …“.
   Ein Begleiter wird eingeführt (Cousin, Freund, Opa). Konkreter Ort mit 1–2 Sinnes-Details.
4. **DIE LEGENDE (≈30–90 s, 100–150 Wörter)** – eine ältere/kundige Figur erklärt die Legende.
   Visuell: eigenes „DIE LEGENDE“-Segment (20–25 s) im traditionellen Kunststil der Kultur.
   Enthält Dreier-Aufzählungen („über dem Kopf, um den Hals, unter den Füßen“ / „immer …, immer …, immer …“)
   und die **Regeln**, wie man überlebt (die später gebraucht werden!).
5. **REGELBRUCH (≈45–95 s)** – „In dieser Nacht …“, „Aber mein Cousin und ich …“, „Ich lachte. Ich glaubte ihm nicht.“,
   „Drei Wochen später …“. Der Erzähler tut genau das, was verboten ist.
6. **BEGEGNUNG (≈90–130 s)** – Eskalation in kurzen Sätzen. Lautmalerei immer als Dreier mit Kommas
   („tock, tock, tock“ / „poh, poh, poh“ / „teke, teke, teke“). Nahaufnahme des Monsters mit 2 konkreten
   Grusel-Details („Sein Gesicht war grau, und seine Augen waren weit offen.“). Verfolgung / Stillstand.
7. **ÜBERLEBEN (≈130–155 s)** – Ritual / Regel aus Beat 4 rettet knapp. Eine Autoritätsfigur (Imam, Opa, Priester).
   Ein Objekt verändert sich als Beweis (Salz wird schwarz, Amulett wird schwarz, Schnur …).
8. **TWIST / STACHEL (≈155–173 s)** – Zeitsprung („Eine Woche später …“, „Letzte Woche rief Oma an.“,
   „Am nächsten Tag erzählte mir … den Teil, den er ausgelassen hatte.“) → die Bedrohung ist NICHT vorbei
   oder richtet sich jetzt an den Zuschauer. Der letzte Satz ist kurz und endet auf dem Schockwort
   („… sind noch immer auf der Suche.“ / „Mein Schlafzimmer ist im zweiten Stock.“ / „… vergiss die Antworten nicht.“).

### Sprach-Regeln
- Einfache Wörter, die ein 10-Jähriger versteht. Keine Adjektiv-Ketten, keine Metaphern-Kaskaden.
- Fragmente als Schlag: „Niemand kam.“ „Eine Sense.“ „Ich lachte.“
- Dialog kurz, eingebettet: „Ein Dieb, flüsterte er.“ – „…, sagte Oma.“
- Konkrete lokale Details: Namen (Pak Harjo, Daichi, Adi), Fachbegriffe (Malam Jumat, Meishin-Expressway),
  echte Ortsnamen. Erzeugt Glaubwürdigkeit.
- Jede Szene hat ein Sinnesdetail (Geräusch, Kälte, Geruch, Licht).
- Zahlen ausschreiben, wie sie gesprochen werden („elf“, „sechs weitere Schnüre“).
- Keine Füllsätze, keine Moral, kein „Abonniere“-Outro.

## 3. Bildsprache

### Grundstil
- Flache 2D-Vektorgrafik, gedeckte Farben, weiche Verläufe, leichte Vignette.
- Korn: **statisches** Papierkorn über allem (gemessen: räumlich std ≈ 7–10, Bild-zu-Bild ≈ 0,2 → das Muster bewegt sich NICHT).
- Figuren: „Papierpuppen“-Stil – großer runder Kopf (≈ 40 % der Körperhöhe), Punktaugen, kurze Beine,
  dünne dunkle Kontur. Monster dagegen detailliert und realistischer gruselig (Kontrast süß ↔ unheimlich).
- Hintergründe in Ebenen (Parallaxe): Himmel-Verlauf → Berge → Bäume/Häuser → Boden → Vordergrund.
- Nacht: tiefes Navy/Teal, Sterne, Mond, warme Lampen mit radialem Glow, Glühwürmchen, Taschenlampen-Kegel.
- Innenräume: Wand + Holzvertäfelung, Wanduhr, Kalender, Bilderrahmen, Tür, Fenster, Glühbirne mit farbigem Glow.

### Hauptfigur (immer gleich – Markenzeichen)
- Kopf: Kreis, #f1eee6, dünne Kontur #151515; schwarzer Haar-Streifen unter der Mütze.
- Mütze: senfgelbe Strickmütze #dba227 mit Rippenbund und cremefarbenem Bommel #efe9dc.
- Schal: rot #d13b2e, ein Ende hängt schräg.
- Jacke: königsblau #2b4f8e, heller Reißverschluss-Strich, weiße Hand-Kreise.
- Hose dunkel #1f2638, Schuhe fast schwarz. Weicher Schatten-Oval unter den Füßen.
- Mimik: neutral (Punktaugen, Strich-Mund), Angst (große runde Augen mit Rand + Schweißtropfen #9ec8e8 + „o“-Mund).

### Einstellungen & Schnitt
- Neue Einstellung alle 3–8 s (≈ 30–45 Einstellungen pro Video), oft gleiche Kulisse mit anderem Ausschnitt.
- Kamera: langsamer Push-in (Zoom 1,00 → 1,06–1,12 über die Einstellung), langsame Schwenks,
  schneller Push auf Schreckmomente, Wackler (Shake) bei Schlägen/Klopfen.
- Übergang Standard: „Dip“ durch Fast-Schwarz, ≈ 0,45 s gesamt (raus 0,22 s, rein 0,22 s).
- Schreckmoment: Nahaufnahme Monstergesicht formatfüllend, Staubpartikel, langsamer Zoom.
- Inserts als Erklärgrafik: Notizzettel mit Handschrift (Bleistift schreibt), Kalender mit Kreuzen,
  Handy-Anruf („OMA – eingehender Anruf“), Karte mit Markierungen, Fundstück in Nahaufnahme.
- Schluss: Monster (oder mehrere) im Nebel kommt auf die Kamera zu → Abblende.

### Titelkarte („Monster-Akte“), Layout auf 720×1280
| Element | Position / Maß | Stil |
|---|---|---|
| Hintergrund | vollflächig | Story-Farbe, Mitte heller → Ränder dunkel (Vignette) + Korn |
| Name | Mitte, Großbuchstaben-Oberkante y≈88, Grundlinie y≈172, max. 640 px breit | Source Sans 3 **Black**, #d2cfc6 (Off-White), dunkler Schatten |
| Untertitel | y≈222 | „[ REGION · LAND ]“, Source Sans 3 Bold ≈30 px, Akzentfarbe |
| „GEFAHRENSTUFE“ | y≈262 | Source Code Pro Bold ≈15 px, gesperrt, Akzentfarbe |
| Gefahrenleiste | x 108–610, y 282–314 | 3 px heller Rahmen, schwarze Füllung, 20 Segmente: 1–10 grün #36b647, 11–15 gelb #eeb917, 16–20 lachsrot #fb7d6c; füllt sich Segment für Segment (≈2,5 s) |
| Stufen-Wort | y≈337 | „GEFÄHRLICH“ / „TÖDLICH“, Source Sans 3 Bold ≈22 px, weiß, erscheint nach dem Füllen |
| Porträt | x 104–616, y 373–885 (512²) | dicker schwarzer Rahmen, Monster-Büste mit eigener Kulisse (Mond, Bäume …) |
| Badge | Mitte y≈898, über dem Rahmen-Unterrand | Pille mit Akzent-Kontur: „★  REMASTERED EDITION  ★“, Source Code Pro Bold ≈16 px |
| 2 Info-Zeilen | y≈932, y≈968 | Source Code Pro Bold ≈21 px, Großbuchstaben, Akzentfarbe, Schreibmaschinen-Effekt |
| Untertitel (Captions) | laufen normal weiter (y≈1032) | – |
Aufbau-Reihenfolge: Name → Untertitel + leere Leiste → Porträt (Pop-in) → Leiste füllt → Stufen-Wort → Badge + Zeilen.

Gemessene Paletten: Pocong (Teal #0e2023 / Gold #fdd264) · Hachishakusama (Weinrot #2f1214 / Rot #ff6345) ·
Teke Teke (Navy #121d32 / Koralle #fa7e82). Die Akzentfarbe ist zugleich die Untertitel-Hervorhebung.

### „DIE LEGENDE“-Segment
- Etikett oben links: dunkles abgerundetes Rechteck (x 46–213, y 151–183), Text „DIE LEGENDE“ in Source Code Pro Bold ≈15 px.
- Kunststil passend zur Herkunft der Legende (Ref.: javanisches Schattenspiel / japanischer Holzschnitt /
  Tusche-Minimalismus mit rotem Stempel). Für deutsche/europäische Sagen: Scherenschnitt oder Holzschnitt-Chronik.
- Nummerierte Marker (①②③) für Regeln/Schritte. Sanfte Kamerafahrt, Elemente erscheinen nacheinander.

## 4. Untertitel (Captions)
- Schrift: **Source Sans 3 Bold**, ≈60 px bei 720 Breite (Großbuchstabenhöhe ≈40 px).
- Position: zentriert, Textmitte bei y≈1032 (≈ 80,6 % der Höhe).
- Chunks: erst Phrasen (Satzende / Sprechpause > 0,35 s), dann jede Phrase gleichmäßig in Chunks à max. 3 Wörter
  (max. ≈20 Zeichen) teilen, größere zuerst: 7 Wörter → 3+2+2, 8 → 3+3+2 (Ref.: „When I was | eleven, we moved | to Muroran.“).
- Der ganze Chunk ist sichtbar; **das gerade gesprochene Wort** ist in der Akzentfarbe, bereits gesprochene
  Wörter reinweiß, kommende Wörter leicht gedimmt (#d0d0d0).
- Weicher dunkler Schlagschatten + dünne dunkle Kontur (lesbar auch auf Schnee).
- Ein-/Ausblenden je ≈0,1–0,15 s. Text = Original-Skript (nicht ASR), inkl. Satzzeichen.

## 5. Ton

| Wert | Referenz | Soll |
|---|---|---|
| Stimme | tief, männlich, ruhig erzählend, Grundton Ø 103–110 Hz | DE: ElevenLabs „Vincent Crowe – Dark & Haunting Tales“ (18X2yBovneA0q06wd8E9, Grundton ≈ 92 Hz); Alternative „Toni“ (PrI7Ao5YWhQJ6bOfhWu1). EN: „Atlas“ (3YzGaTGef0x5PLEK9yGq) |
| Pause nach Satz | Ø 0,8 s | durch Satzzeichen / Zeilenumbrüche im TTS-Text |
| Pause nach Komma | Ø 0,43 s | – |
| Gesamtlautheit | −15,4 … −17,2 LUFS | −16 LUFS integriert, True Peak ≤ −1 dBTP |
| Musikbett | ≈ 7–8 dB unter der Stimme; 60–85 % der Energie < 120 Hz (Sub-Drone), Moll-Flächen (A/D/E-Moll) | prozedurales Drone-Bett in Moll, Sub-Bass ≈ 43–55 Hz |
| Effekte | ≈ 1 Effekt alle 10 s, synchron zur Handlung (Klopfen, Stampfen, Klopfen am Glas, Zug, Wind) | per `{sfx:…}`-Marke im Skript |
| Stille-Löcher | vor Schockzeilen fällt alles für 0,3–1,0 s weg | per `{drop}`-Marke |
| Eröffnung | Einschlag/Boom bei 0,5 s zusammen mit dem ersten Wort | automatisch |
