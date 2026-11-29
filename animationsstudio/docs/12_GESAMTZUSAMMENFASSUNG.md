# 12 · Gesamtzusammenfassung – alles bis einschließlich Auftrag 10 (zur unabhängigen Kontrolle)

Stand: 29.11.2026, Code-Stand Commit `26ca23f` · Repository `alikadhim0209-bot/warum-du-so-denkst-videos` (öffentlich) · Branch `ccr-228fa3e2-1dl3xu` · Ordner `animationsstudio/`

Verfasser: Claude (KI-Assistent) in einer Claude-Code-Sitzung in der Cloud. Diese Datei fasst diese Berichte in einer Datei zusammen und ersetzt keinen davon:
- `docs/08` (Arbeitsbericht bis zum ersten Film)
- `docs/09` (Qualitätsprüfung)
- `docs/10` (Gesamtzusammenfassung bis Auftrag 09)
- `docs/11` (Entwicklungsbericht zu Auftrag 10)

Bei Widersprüchen gelten die Rohdaten in `qa/berichte/`.

**Kennzeichnung und Grenzen**
- **(g)** = mit einem Skript aus dem Repository gemessen · **(s)** = an Einzelbildern gesehen · Schätzungen sind markiert.
- Ich kann **keinen Ton hören**: Alle Tonaussagen sind Messwerte. Videos kann ich nur als Einzelbilder ansehen.
- Arbeitsumgebung: Linux-Container, 4 CPU-Kerne, **keine Grafikkarte**, Blender 5.2.5 LTS im Hintergrundmodus.

**Was zum Horror-Projekt gehört**
- `animationsstudio/`
- der Befehl `.claude/skills/horror/`
- die 2D-Ergebnisse `horror-mittagsfrau/` und `horror-mittagsfrau-10s/`

Die übrigen Ordner im Repository (z. B. `krimi-*`, `psychotest-*`, `serie-*`, `onepiece`) gehören zu anderen Projekten und kommen hier nicht vor.

---

## 1. Auf einen Blick

1. **Ziel des Nutzers:** Ein dauerhaftes, modulares, möglichst automatisches Animationsstudio für Horror-Shorts im Stil von drei Referenzvideos (Pocong, Hachishakusama, Teke Teke): „Geschichte eingeben → fertiges Video“.
2. **Stufe 1 (28.11.): 2D-System `/horror`.**
   - Ablauf: SVG-Szenen → Bilder → MP4, Stimme von ElevenLabs.
   - Es entstanden zwei Mittagsfrau-Videos. Das lange Video hat keine Stimme, weil das Guthaben aufgebraucht war.
   - Der Nutzer war nicht zufrieden.
   - ElevenLabs wird seitdem nicht benutzt.
3. **Stufe 2: Animationsstudio in Blender (ab 28.11., 22:58).**
   - Referenzanalyse in 17 Punkten, Style-Bible, Architektur mit 10 Bibliotheken.
   - Python-Paket `studio/` und eine Qualitätsprüfung.
   - Hauptfigur mit 5 Outfits.
   - Drei Monster (Mittagsfrau, Krampus, Nachtkrapp) mit Skelett, Bewegungen, riesigen offenen Augen und kleinen Pupillen.
4. **Film „Drei Wesen“** (30 s, 1080 × 1920, 30 Bilder/s, kostenlose Stimme Piper „Thorsten“, CC0): Fassung v1 bestand die Endabnahme mit 1 Hinweis.
5. **Auftrag 09: unabhängige Prüfung.**
   - v1 hatte Fehler, die die Prüfung übersehen hatte: rutschende Füße und Hufe, Geräusche ohne Bodenkontakt, Anschnitte, ruckende Köpfe.
   - **Fassung v2** behob sie: Endabnahme ohne Hinweis, Bildanalyse 0 statt 14 Fehler (g).
   - Dazu kamen neue Prüfwerkzeuge und drei Style-Bibles.
6. **Auftrag 10: das Studio auf das nächste Niveau.**
   - Figuren: mehr Ausdrücke, Monster-Mimik, Gesten, ein natürlicher Gang mit Abrollen.
   - Lebendige Umgebungen, jede Bewegung einzeln nachgewiesen.
   - Automatisierung: **Geschichte → Drehbuch-JSON → Plan → Szenen → Prüfung → Selbstkorrektur → Storyboard**.
   - Kalibrierte, strengere Prüfungen und eine maschinenlesbare Stilbibliothek.
   - **Kein neues Video.**
7. **Ehrlicher Kernbefund aus Auftrag 10:** Die strengeren Prüfungen lassen **v1 und v2 jetzt durchfallen**:
   - Füße tauchen bis 3,7 cm in den Boden.
   - Das Bild hat zu wenig Korn.
   - Die Krampus-Augenringe sind in der Großaufnahme unsichtbar.

   Außerdem war ein Teil der früheren „Eigenbewegung“ der Kulissen nie im Bild sichtbar.
8. **Offene Freigaben:** V1–V9 (Abschnitt 11) und vier ältere Grundsatzfragen.

---

## 2. Grundsatzentscheidung: Papierfiguren auf einer 3D-Bühne

Die Referenzen sind gemessen **keine 3D-Animationen**. Es sind flache Papierpuppen: starre Teile, die um Gelenke drehen, mit flachen Farben.

Räumlich sind nur zwei Dinge:
- die Tiefenstaffelung: Ferne Ebenen bewegen sich bei Schwenks nur 57–81 % so weit wie die Spielebene (g);
- Kamerasprünge innerhalb einer Szene.

Gebaut wurden deshalb flache Papierformen auf einer echten 3D-Bühne mit Kamera und Licht. Die Frage „Papier oder plastisches 3D?“ wurde dem Nutzer gestellt und ist **noch unbeantwortet**.

---

## 3. Alle Aufträge

| # | Datum | Auftrag (sinngemäß) | Ergebnis | Commit(s) |
|---|---|---|---|---|
| 1 | 28.11. | Stil der drei Referenzen studieren, Befehl `/horror` | Analyse, Stil-Bibel, 2D-Befehl | `38bce20` |
| 2–4 | 28.11. | Monstergesichter, 10-s-Demo, Stimme, Sounddesign | Mittagsfrau-Demos | `38bce20`, `3af8da1`, `fc205b7` |
| 5 | 28.11. | **Großer Auftrag:** 3D-Animationsstudio, Analyse, Style-Bible, Architektur, QA, noch kein Video | Fundament; Analyse nur für 3 von 6 Videos, weil nur 3 vorlagen | `747d147`, `f5e0e56` |
| 6–8 | 29.11. | Outfits, Monster zeigen, Augenringe und Falten, Augenregel | 5 Outfits, 3 Monster, Augenregel | `962ad1a`, `3dfccbb` |
| 9 | 29.11. | Monster beweglich, 30-s-Video mit kostenloser Stimme | Film „Drei Wesen“ v1 | `806207e` … `c437f43` |
| 10 | 29.11. | Arbeitsbericht für eine prüfende KI | `docs/08_arbeitsbericht.md` | `7d0c9f7` |
| 11 | 29.11. | **Auftrag 09:** unabhängige Qualitätsprüfung | Fehlerliste, v2, Prüfwerkzeuge, Style-Bibles | `5653e86`, `0250a82`, `c11f986` |
| 12 | 29.11. | Zusammenfassende Datei für alles | `docs/10_GESAMTZUSAMMENFASSUNG.md` | `1fb858e` |
| 13 | 29.11. | **Auftrag 10:** Animation, Umgebungen, Automatisierung, QA, Stilbibliothek, Bericht 11 | Abschnitt 7 | `5c18c3a`, `8240059`, `ca03a8f`, `7f3d22b`, `714925a`, `9be367a`, `6f563aa`, `26ca23f` |
| 14 | 29.11. | „Zusammenfassung für alles“ zur Kontrolle durch eine andere KI | diese Datei | `6d7f9fb` (ungeprüfter Entwurf, versehentlich), danach die geprüfte Fassung |

---

## 4. Was heute existiert

### 4.1 Aufbau (`animationsstudio/`)

| Ordner | Inhalt |
|---|---|
| `studio/` | Python-Paket für Blender, 24 Module (siehe unten) |
| `skripte/` | 13 nummerierte Arbeitsskripte (siehe unten) |
| `bibliothek/` | 10 Bibliotheken (bewegungen, fahrzeuge, figuren, gesichter, kamera, kulissen, licht, materialien, objekte, ton) als .blend + JSON; `manifest.json` mit Fingerabdrücken |
| `werkzeuge/` | `stimme_piper.py` (Stimme und Wortzeiten), `tonmischung.py`, `zusammenbau.py`, `blender_installieren.sh`; **A10:** `stilprofile_erzeugen.py`, `storyboard_bogen.py` |
| `qa/` | Prüfwerkzeuge und Selbsttests (siehe unten) |
| `projekte/` | `_vorlage` (Projektvorlage), `_stilprobe`, `drei_wesen` (Film v1/v2), **`demo_automatik`** (A10: Geschichte → Storyboard) |
| `docs/` | Berichte 01–12 und Style-Bibles (siehe unten) |

**`studio/` – 24 Module:**
- bis A09 (18): konfig, stil, szene, material, formen, figur, monster, bewegung, monsterbewegung, kamera, licht, kulisse, schauplatz, leben, render, bibliothek, naming, pruefung
- neu in A10 (6): `mimik`, `regie` (beide für Blender) sowie `stilprofil`, `drehbuch`, `geschichte`, `planung` (laufen ohne Blender)
- Daten: Stilprofile in `stile/*.json`, Katalog `katalog.json`

**`skripte/`:**
- 00 Umgebung prüfen · 01 Bibliothek bauen · 02 Figurenblatt · 03 Stilprobe · 04 Szene prüfen · 05 Selbsttest der Szenenprüfung · 06 Kleiderschrank · 07 Monsterblatt · 08 Bildratentest (A09)
- **neu in A10:** 09 Figuren/Mimik prüfen · 10 Umgebungen messen · 11 Katalog erzeugen · 12 Geschichte → Storyboard

**`qa/`:**
- bis A08: videometrik, audiometrik, stilvergleich (Endabnahme), verstaendlichkeit, bildfolge_pruefen, szene_vermessen
- A09: videoanalyse, tonsync, gesichtsdetails, selbsttest_pruefwerkzeuge
- **neu in A10:** uebergaenge, umgebung_messen, untertitel_akzentfarbe, toleranzen_kalibrieren (→ `referenzbereiche_kalibriert.json`), stile_selbsttest, automatik_selbsttest

**`docs/`:**
- 01 Referenzanalyse · 02 Style-Bible · 03 Architektur · 04 QA · 05 Programme · 06 Plan · 07 Lückenanalyse · 08 Arbeitsbericht · 09 Qualitätsprüfung · 10 Gesamtzusammenfassung (bis A09)
- **11 Entwicklungsbericht (A10)** · 12 diese Datei
- `stile/`: drei Style-Bibles · `bilder/`: Bildtafeln

### 4.2 Figuren und Monster

**Hauptfigur**
- Papierpuppe mit Maßen aus den Referenzen.
- 5 Outfits: `rotkapuze` (Standard), `regen`, `ringel`, `kappe`, `klassik`, je mit eigenem Fingerabdruck.
- **14 Ausdrücke.** In A10 neu: wütend, traurig, misstrauisch, neugierig, entsetzt, schreien, erleichtert.

**Monster** (Fingerabdrücke unverändert seit ihrer Entstehung):

| Monster | Fingerabdruck | Mimik (A10) | neue Gesten (A10) |
|---|---|---|---|
| Mittagsfrau | `c895b601190dc040` | grinsen, fauchen, starren | Sichelschwung, Zeigen, Lauern |
| Krampus | `99de10a87e141bac`; Variante „deutlich“: `6a076a7599f60f44` | zorn, bruellen, lauern, schnauben | Kette rasseln, Brüllen, Schnüffeln, Ducken |
| Nachtkrapp | `190a171200484e48` | zorn, lauern, straeuben | Flügelschlag, Kopf schief, Trippeln |

**Augenregel** (Wunsch des Nutzers)
- Augen riesig, weit offen, rundum weiß, Pupille klein.
- Sie wird in jeder Szene gemessen. Die Mimik verändert die Augen nie.

**Gesichtszüge: Augenringe, Tränensäcke, Falten.** Kontrast im Film (g, Werte von 255):
- Mittagsfrau: Falten 65, Ringe 27
- Nachtkrapp: 41 / 14
- Krampus: Ringe 4–6, praktisch unsichtbar
- A10: Krampus-Variante „deutlich“ hebt den Ringkontrast von 4,2 auf 11,4 (Grenze 10). Standard bleibt „dunkel“ (Vorschlag V5).

**Bewegungen der Hauptfigur** (14 Aktionen):
- bis A09: `AN_Stehen`, `AN_Gehen`, `AN_Rennen`, `AN_Zeigen`, `AN_Erschrecken`, `AN_Gehen_Bodenkontakt` (A09, fester Standfuß)
- **`AN_Gehen_Natur` (A10):** Arme schwingen verzögert, der Oberkörper nickt, Gewichtsübernahme, **Abrollen über Ferse und Ballen**
- **7 neue Gesten (A10):** Abwehr, Ducken, Zurückweichen, Winken, Nicken, Zittern, Keuchen
- Kopfbewegung mit Ausholen und Überschwingen; die Augen führen 2 Bilder voraus.

**Monster** haben eigene Gangarten. Der Krampus stampft mit festem Huf (seit A09).

### 4.3 Schauplätze und Umgebung

Fünf Schauplätze: Dorfstraße (Nacht), Kornfeld (Mittag), Winterhof, Gasse, Kinderzimmer.

- **`lebendig=True`:** Stand bis A09, unverändert.
- **`lebendig="voll"` (A10):**
  - Nebelschwaden, Böen, Baum und Ast im Wind
  - Schornsteinrauch, ziehende Wolken, Wolkenschatten, Ast-Schatten
  - Staub nur im Lichtkegel
  - flackernde Fenster, Laternen und Herdfeuer; ferne Lichter gehen an und aus
  - Fledermäuse und Krähen, Blätter, funkelnde Sterne
- **`wetter=` (A10):** `regen`, `gewitter`, `schnee`, `schneetreiben`. In Innenräumen gibt es Wetter nur hinter dem Fenster.

### 4.4 Stimme, Ton, Zusammenbau

**Stimme**
- Piper `de_DE-thorsten-medium` (CC0), zwei Halbtöne tiefer; Wortzeiten mit faster-whisper gemessen.
- Zuerst benutzt wurde `thorsten-high`. Diese Stimme hat laut Modellkarte ein Grundmodell mit Forschungslizenz. Das habe ich zu spät geprüft – mein Fehler. Danach habe ich die Stimme ohne neues Rendern getauscht.

**Tonmischung**
- Moll-Fläche mit Spannungskurve, Atmo je Szene, 16 Effektarten aus den Bewegungen.
- Die Effekte weichen unter der Stimme zurück. Fast mono, −16,4 LUFS.

**Zusammenbau**
- Karaoke-Untertitel: Textmitte bei 80,6 % der Bildhöhe, höchstens 3 Wörter, das gesprochene Wort in der Akzentfarbe.
- Namenstafeln, Abblenden (4 + 4 Bilder bis 25 % Helligkeit), Schlussblende.

### 4.5 Automatisierung (A10)

Die Kette von der Geschichte zum Storyboard:

1. `geschichte.txt` → **Drehbuch-JSON** (`studio/geschichte.py`): Szenen, Orte, Hauptfigur, Monster, Aktionen in Satzreihenfolge, Ausdrücke, Töne, Wetter. Jede Entscheidung bekommt eine Begründung.
2. **Prüfung** gegen den Katalog, der aus dem Code erzeugt wird (`studio/drehbuch.py`).
3. **Plan** (`studio/planung.py`): Einstellungen, Größe nach Inhalt, Kamerabewegung und Übergänge im Verhältnis des gewählten Stils.
4. **Szenen** (`studio/regie.py`): Die Schritt-Töne liegen auf den gemessenen Fußaufsätzen.
5. **Szenenprüfung, Vermessung, Videoanalyse.**
6. **Selbstkorrektur** des Bildausschnitts. Bewegungs- und Tonfehler werden nur gemeldet, nicht korrigiert.
7. **Storyboard.**

**Noch nicht** in der Kette: Stimme, Untertitel aus echten Wortzeiten, Tonmischung, Rendern des Films, Zusammenbau.

### 4.6 Stilbibliothek (A10)

- **Drei Profile:** `studio/stile/STYLE_001_TekeTeke.json`, `STYLE_002_Pocong.json`, `STYLE_003_Hachishakusama.json`. Jedes stammt aus den Messdaten genau einer Referenz.
- **Stilwahl je Projekt** über das Feld `"stil"`. Fehlt das Feld, gibt es einen Fehler statt eines stillen Standardstils.
- **Endabnahme gegen einen Einzelstil:** `stilvergleich.py --stil STYLE_00X`.
- **Untertitel-Akzentfarben**, erstmals gemessen: Pocong `#ffd05a`, Hachishakusama `#ff6449`, Teke Teke `#ff797b`.
- Das gemeinsame Profil `folklore_horror.json` und die Style-Bibles in `docs/stile/` bleiben unverändert.

---

## 5. Der Film „Drei Wesen“

**Text** (56 Wörter, von mir geschrieben, gesprochen in 24,1 s):

> Meine Großmutter hat mir von drei Wesen erzählt. Die Mittagsfrau. Sie wartet mittags im Kornfeld, mit einer Sichel in der Hand. Der Krampus. Er kommt im Dezember, mit Kette und Rute. Und der Nachtkrapp. Er holt Kinder, die nachts noch draußen sind. Ich habe nie daran geglaubt. Bis gestern Nacht etwas an mein Fenster geklopft hat.

**Szenen:**

| Zeit | Szene |
|---|---|
| 0–3,5 s | Dorfstraße |
| 3,5–9,1 s | Kornfeld |
| 9,1–14,1 s | Winterhof |
| 14,1–19,0 s | Gasse |
| 19,0–30,0 s | Kinderzimmer |

**Fassungen:**

| Fassung | Endabnahme, alte Regeln | Endabnahme kalibriert (A10) | Bemerkung |
|---|---|---|---|
| Fassung 1 / 2 | durchgefallen (5 / 3 Fehler) | – | verworfen |
| **v1** `projekte/drei_wesen/video.mp4` | bestanden, 1 Hinweis | **durchgefallen** (1 Fehler: Korn; 3 Hinweise) | unverändert |
| **v2** `projekte/drei_wesen/video_v2.mp4` (A09) | bestanden ohne Hinweis | **durchgefallen** (1 Fehler: Korn; 2 Hinweise) | siehe unten |

Was v2 gegenüber v1 behebt (g):
- Rutschweg des Kindes ≤ 0,3 cm (v1 bis 23,5 cm)
- Rutschweg des Krampus 0,0 cm (v1 bis 44,8 cm)
- Anschnitte behoben
- Bildanalyse 0 statt 14 Fehler

**Was die Prüfungen aus Auftrag 10 über v2 sagen (g):**

| Prüfung | Ergebnis | Befund | Bericht in `qa/berichte/` |
|---|---|---|---|
| Videoanalyse mit neuen Regeln | **durchgefallen**, 9 Fehler (vorher 0) | Die Fußspitze des Kindes taucht 3,5–3,7 cm in den Boden (Szene 1, 6 Stellen), der Krampus 2,4–3,1 cm (Szene 3). Ursache: starrer Fuß ohne Abrollen | `drei_wesen_v2_videoanalyse_auftrag10.json` |
| Endabnahme kalibriert | **durchgefallen** | Korn 0,423 statt 0,486–0,518 (± 0,02). Hinweise: Lautheitsumfang 3,0 statt 3,7–4,2, Helligkeitsleben | `drei_wesen_v2_endabnahme_kalibriert.md` |
| Gesichtsdetails (Großaufnahme) | **durchgefallen** | Krampus-Augenringe 4,2 / 4,1 bei 13,3 s und 13,8 s (Grenze 10) | `drei_wesen_v2_gesichtsdetails_sz03.json` |
| Schritt-Ton gegen Fußaufsatz | ok | 3 Krampus-Stampfer +33 / +67 / +33 ms nach dem Aufsatz, innerhalb der Grenze | `drei_wesen_v2_videoanalyse_auftrag10.json` |
| Szenenübergänge | bestanden | 4 Übergänge richtig, Abblenden 8 Bilder / Resthelligkeit 0,25, kein Knack, Tonsprung am harten Schnitt 6,1 dB (< 10 dB) | `drei_wesen_v2_uebergaenge.json` |
| Einzelstile | 3 / 3 / 5 Fehler | v2 wurde auf den gemeinsamen Bereich der drei Referenzen hin gebaut, nicht auf einen Einzelstil | `drei_wesen_v2_endabnahme_STYLE_00X.md` |

v2 wurde **nicht** neu produziert (Arbeitsregel in A10). Für eine Fassung v3 sind die Freigaben V1, V3 und V5 nötig.

---

## 6. Qualitätssicherung

**Stufen:**

1. **Szenenprüfung in Blender** (`studio/pruefung.py`, 11 Prüfungen): Namen, Materialien, Figuren und Proportionen, Monster (Augenregel, Fingerabdrücke), Schweben, Bewegung, Kamera, Bildaufbau, Licht, Flimmergefahr, Technik.
2. **Prüfung der gerenderten Bildfolge.**
3. **Bildanalyse aus der Szenenvermessung** (`qa/videoanalyse.py`, seit A09).
4. **Ton-Bild-Synchronität**
   - `qa/tonsync.py` (A09): jedes Effekt-Ereignis gegen die Effektspur.
   - A10: Regel `kontakt_ton` in `qa/videoanalyse.py --ton`: Schritt-Ton gegen den gemessenen Fußaufsatz.
5. **Gesichtsdetails** (`qa/gesichtsdetails.py`, A10 mit Grenzwerten `--grenzen`).
6. **Szenenübergänge** (`qa/uebergaenge.py`, A10).
7. **Endabnahme** (`qa/stilvergleich.py`): 22 Stilmerkmale + Technik.
8. **Verständlichkeit** der Stimme.

**Regeln der Bildanalyse**
- seit A09: Anschnitt, Kopffreiheit, Randluft, Silhouette, Schrift über Kopf oder Auge, Tempo, Ruck, Rutschen.
- **neu in A10:**
  - **Eintauchen:** tiefster Beinpunkt > 1,5 cm unter dem Boden, ≥ 2 Bilder, im Bild → FEHLER.
  - **Schweben:** gemessen gegen den eigenen Boden jeder Figur (ein Kind im Bett hat das Bett als Boden).
  - **Erstarrte Monstermimik.**
  - **Füße angeschnitten.**
  - **Gesicht verdeckt.**
  - **Kontakt-Ton** nach ITU-R BT.1359: Hinweis ab 45 ms zu früh bzw. 125 ms zu spät, FEHLER ab 90 bzw. 185 ms.
  - Eine **Wende** der Papierpuppe zählt nicht als Rutschen.

**Toleranzen der Endabnahme**
- **Alt:** `max(min_tol, toleranz × Bereichsbreite)` je Merkmal.
- **Kalibriert (A10):** mit `--regeln kalibriert`, Werte in einer neuen Datei. Toleranz = größter Leave-one-out-Abstand der drei Referenzen, mindestens die Messgenauigkeit.
- **Zu großzügig war die alte Regel bei:**
  - Korn: 0,35 → 0,02 (Faktor 17,4)
  - Lautheitsumfang: 1,5 → 0,5 LU
  - Stereo: 0,057 → 0,017
  - Pause nach Satz: 0,2 → 0,06 s
- **Zu streng war sie bei:**
  - Anteil dunkler Bilder: 0,09 → 0,29
  - True Peak: 0,3 → 1,8 dB
  - Einstellungen / Sprünge: 5 / 3,3 → 10 / 7
- **Gegenprobe** (jede Referenz gegen die beiden anderen):
  - Alte Regeln: 8 Fehler und 11 Hinweise bei echten Referenzen. Jede der drei Referenzen wäre durchgefallen.
  - Kalibriert: 0 / 0. Das gilt per Konstruktion und ist kein unabhängiger Beweis.
- Standard bleibt „alt“ (Vorschlag V3).

**Behobene Fehlalarme (A10, alle in der Demo gefunden):**
- Szenenprüfung: Die Mantelbreite wurde in der aktuellen Pose gemessen und war im Rennen zu breit (0,321 statt 0,30). Jetzt wird in der Ruhehaltung gemessen.
- Szenenprüfung: Ein spät auftretendes Monster galt bei Bild 1 als „ohne Auge“. Jetzt wird es erst ab seinem Auftritt geprüft.
- Bildanalyse: Eine Wende galt als Rutschen. Jetzt wird sie getrennt gemessen.

---

## 7. Auftrag 10 im Detail (Ergebnisse, g)

### Animation

| Messung | neuer Gang `AN_Gehen_Natur` | alter Gang `AN_Gehen_Bodenkontakt` |
|---|---|---|
| tiefster Fußpunkt | −0,06 cm | −3,63 cm |
| Gleiten (Kontaktpunkt-Methode) | 0,0 cm | 0,19 cm |
| Kopfwippen | 4,7 cm | 4,9 cm |

- 14 Ausdrücke, 10 Mimik-Ausdrücke, 17 neue Gesten.
- Alle Fingerabdrücke sind unverändert.
- Bildtafeln: `docs/bilder/10_ausdruecke_und_mimik.png`, `10_gang_natur.jpg`.

### Umgebungen

**Messverfahren**
- Probeclips ohne Figuren.
- Einzeltest: Nur die geprüfte Bewegung läuft, alle anderen Animationskurven sind stumm.
- Sichtbar heißt: mindestens 20 von 57 600 Bildpunkten ändern sich um mehr als 3 Graustufen.
- Kontrolle ohne Leben: 0,000 Helligkeitsleben, 0 % bewegte Fläche.

| Schauplatz | alt: sichtbar/eingetragen · bewegte Fläche · Helligkeitsleben | voll: dasselbe |
|---|---|---|
| Dorfstraße | 1/3 · 0,6 % · 0,088 | 8/11 · 21,6 % · 0,203 |
| Gasse | 0/2 · 0,0 % · 0,002 | 8/10 · 36,5 % · 0,162 |
| Winterhof | 2/3 · 40,8 % · 0,130 | 6/7 · 44,2 % · 0,183 |
| Kinderzimmer | 2/3 · 4,8 % · 0,012 | 8/8 · 22,6 % · 0,015 |
| Kornfeld | 2/2 · 24,8 % · 0,003 | 7/7 · 51,2 % · 0,006 |

Zum Vergleich die Referenzen: 3–6 Bewegungen je Szene, Helligkeitsleben 0,164–0,222.

In „voll“ nicht sichtbar:
- das alte Nebelband
- das alte Mondflackern der Gasse
- das Laternenflackern der Dorfstraße bei ±10 % (es wirkt nur auf das Helligkeitsleben)
- die Sterne der Dorfstraße (15 Punkte, knapp unter der Grenze)

Wetter:

| Wetter | Messung |
|---|---|
| Gewitter (Gasse) | Regen ändert 1 924 Punkte; der Blitz hebt die Helligkeit um 18 % (67,5 → 79,4) |
| Schneetreiben (Dorfstraße) | 1 988 Punkte |
| Regen hinter dem Kinderzimmerfenster | nur 281 Punkte, kaum zu sehen |

Belege: Bild `docs/bilder/10_umgebung_bewegungskarten.jpg`, Bericht `qa/berichte/umgebung_auftrag10.md`.

### Automatisierung – Demo `projekte/demo_automatik`

Eine eigene Geschichte mit 12 Sätzen. Ein Lauf dauert rund 4 Minuten.

| Schritt | Ergebnis |
|---|---|
| Drehbuch | automatisch, Prüfung ohne Meldung |
| Szenen | 3: Kornfeld/Mittagsfrau, Winterhof/Krampus, Kinderzimmer/Nachtkrapp |
| Plan | 12 Einstellungen, 48,4 s |
| Kamerabewegung statisch/Push-in/Schwenk | 25/42/33 % (Stil 24/41/35 %) |
| Szenenprüfung | 3/3 bestanden mit Hinweisen |
| Schritt-Töne | 6, Versatz 0 ms |
| Fehler je Korrekturrunde | 3 → 1 → 3 → 1, insgesamt 24 Korrekturen |

**Ergebnis der Kette: durchgefallen** (ehrlich gemeldet):
- **1 Fehler bleibt:** Der Kopf ist 0,2 s angeschnitten, direkt nach einem Kamerasprung.
- 3 Einstellungen haben die Korrekturgrenze erreicht.

Gesehen (s):
- Die Mütze sitzt in zwei Nahaufnahmen am oberen Rand.
- Beim Satz „Etwas klopfte ans Fenster“ zeigt das Bild das Kind statt des Fensters.

Storyboard: `projekte/demo_automatik/ausgabe/storyboard.png`.

---

## 8. Fehler im Verlauf (Auswahl, ehrlich)

**2D-System**
- Das lange Video hatte keine Stimme, weil das Guthaben leer war.
- Später fiel es in der Endabnahme durch (5 Fehler, 7 Hinweise).

**Fundament** – alles behoben:
- unsichtbare Augen, verrutschte Teile, Lichtlecks
- eine falsche Kopfmessung
- drei falsche Angaben in der alten Stil-Bibel

**Film**
- Köpfe unter den Untertiteln.
- Fassung 1 war zu hektisch.
- Kopfrucke wirkten wie Schnitte.
- Effekte lagen über der Stimme.
- **Die Stimmlizenz habe ich zu spät geprüft.**

**Auftrag 09 fand**
- den rutschenden Pendelgang; meine eigene Dokumentation hatte das Gegenteil behauptet.
- einen abgeschnittenen Windstoß.
- Wackler, die als Sprünge gezählt wurden.

**Auftrag 10 fand bzw. korrigierte**
- Kulissenbewegungen, die im Bild nie sichtbar waren.
- Füße, die in v2 in den Boden tauchen.
- zu großzügige Toleranzen.
- Die erste Messung der Untertitelfarbe zählte goldene Pinselstriche statt Schrift – verworfen und neu gemessen.
- Das Flackern war zuerst zu stark (Helligkeitsleben 0,49 statt höchstens 0,22) – korrigiert auf 0,203.
- Die Selbstkorrektur pendelte zuerst (12 → 9 → 11 Fehler). Jetzt korrigiert sie nur zur Zielfigur hin, mit Obergrenze.
- **Gangende:**
  - Erst sprangen die Füße 7–12 cm, dann hing ein Fuß 2,7 cm in der Luft.
  - Erst die dritte Lösung war richtig: Der Gang endet beim Fersenaufsatz, beide Füße stehen am Boden.
  - `docs/11` beschrieb das zuerst falsch und wurde in Commit `26ca23f` berichtigt.
- Fehlalarme alter Regeln (siehe Abschnitt 6).

**Diese Datei**
- Commit `6d7f9fb` enthielt versehentlich noch einen ungeprüften Entwurf dieser Zusammenfassung.
- Das Schreiben der geprüften Fassung war fehlgeschlagen, der Commit lief trotzdem.
- Der Folge-Commit ersetzt den Entwurf durch diese geprüfte Fassung.

---

## 9. Entscheidungen ohne Rückfrage

1. Papierfiguren auf einer 3D-Bühne.
2. Der Nachtkrapp bekam echte Augen statt leerer Höhlen, weil die Augenregel immer gilt.
3. Geschichte, Text und Dramaturgie des Films stammen von mir.
4. Renderqualität „sendung“ (EEVEE, 8 Samples) statt „final“.
5. Eigene Umrechnung der Zählwerte der Endabnahme auf 30 s.
6. Akzentfarbe der Untertitel im Film: `#fdd264`.
7. **A09:** Fassung v2 als Teil-Neurendern (712 Bilder); v1 blieb unangetastet. Die neue Gangart wurde nicht Standard.
8. **A10:** Alle neuen Funktionen sind nur hinzugefügt. Die alten Standards bleiben, damit v1 und v2 reproduzierbar sind:
   - `lebendig=True`
   - `AN_Gehen` in `laufe()`
   - Krampus „dunkel“
   - Regeln „alt“
9. **A10:** Die Demo-Geschichte stammt von mir.

---

## 10. Testübersicht

| Test | Ergebnis | zuletzt ausgeführt |
|---|---|---|
| `skripte/05_pruefung_selbsttest.py` (30 eingebaute Fehler) | 30 / 30 erkannt | A10, Commit `7f3d22b` |
| `skripte/09_figuren_und_mimik_pruefen.py` | 26 / 26 | A10, Commit `7f3d22b` |
| `qa/selbsttest_pruefwerkzeuge.py` | 49 / 49 (24 aus A09 + 25 neu) | **heute erneut**, Commit `26ca23f` |
| `qa/stile_selbsttest.py` | 18 / 18 | **heute erneut** |
| `qa/automatik_selbsttest.py` | 27 / 27 | **heute erneut** |
| `werkzeuge/stilprofile_erzeugen.py --pruefen` | 3 / 3 Profile stimmen mit den Messdaten | **heute erneut** |
| `qa/toleranzen_kalibrieren.py` | Gegenprobe alt 8 Fehler / 11 Hinweise, kalibriert 0 / 0 | **heute erneut** |
| Umgebungen (`skripte/10` + `qa/umgebung_messen.py`) | 11 Clips (5 Schauplätze × 2 Stufen + Kontrolle), Tabelle in Abschnitt 7 | A10 |
| Wetter (3 Varianten) | Szenenprüfung ohne Fehler, Bewegung gemessen | A10 |
| Demo `skripte/12_geschichte_zu_storyboard.py` | siehe Abschnitt 7 | A10 |
| Film v2, Endabnahme alte Regeln | bestanden ohne Hinweis | A09 |
| Film v2, neue Prüfungen | siehe Abschnitt 5 | A10 |

**Zu den heutigen Läufen**
- Die fünf schnellen Prüfungen habe ich für diese Zusammenfassung erneut ausgeführt. Alle haben bestanden.
- Dabei hat sich keine Datei im Repository verändert.
- Die beiden Blender-Tests liefen zuletzt bei Commit `7f3d22b`. Danach wurden nur `studio/regie.py` und `qa/szene_vermessen.py` geändert; beide benutzen diese Tests nicht.

---

## 11. Offen und zur Freigabe

**Offene Probleme**
1. v2 behält seine Mängel, weil kein neues Video produziert wurde.
2. Der Stampfgang des Krampus taucht weiter ein (2,4–3,1 cm). Das Abrollen gibt es bisher nur im Gang der Hauptfigur.
3. Nach dem Gehen bleibt die letzte Gangpose stehen; es gibt noch keinen weichen Übergang in die Stehpose.
4. Das Helligkeitsleben ist im Kornfeld (0,006) und im Kinderzimmer (0,015) niedrig. Ob das Maß dort gelten soll, ist offen.
5. Die Textanalyse arbeitet über Schlüsselwörter, ohne Grammatik: Verneinung, Rückblende und „wer ist sie“ werden nicht sicher erkannt.
6. Die Satzdauer ist geschätzt.
7. Stimme, Tonmischung und Zusammenbau sind noch nicht an die Kette angeschlossen.
8. Die Toleranzen beruhen auf nur drei Referenzen, die Gesichtsgrenzen auf wenigen Gesichtern.
9. `bibliothek/bewegungen.blend` enthält noch `AN_Gehen_Natur` ohne Abrollen. Zur Laufzeit wird immer die neue Fassung gebaut.
10. **Den Ton hat nie ein Mensch angehört.**

**Vorschläge zur Freigabe** (nicht umgesetzt):

| Nr. | Vorschlag |
|---|---|
| V1 | Abrollen für alle Gangarten bzw. `AN_Gehen_Natur` als Standard |
| V2 | Fußgelenk als eigener Knochen (ändert die Fingerabdrücke) |
| V3 | kalibrierte Toleranzen als Standard, dazu Filmkorn im Zusammenbau |
| V4 | `lebendig="voll"` als Standard |
| V5 | Krampus „deutlich“ als Standard |
| V6 | JSON-Kette als Standardweg und bis zum fertigen Video erweitern |
| V7 | Zeiten in Sekunden statt Bildnummern (Voraussetzung für 60 fps) |
| V8 | Bibliothek neu aufbauen |
| V9 | Gesichtsdetails und Kontakt-Ton fest in die Endabnahme |

Die offenen Freigaben aus Auftrag 09 sind darin aufgegangen:
- Gangart als Standard → V1
- Krampus-Augenringe → V5
- Zeiten in Sekunden → V7
- Knöchel → V2
- Drehbuch als Datei → jetzt gebaut, Standardweg in V6

**Ältere Grundsatzfragen** (seit dem großen Auftrag offen):
1. Papierfiguren auf einer 3D-Bühne oder plastische 3D-Figuren?
2. Weiter in der Cloud rendern (ohne Grafikkarte, gemessen 66–72 min je 30-s-Film) oder auf einem eigenen PC mit Grafikkarte?
3. Die drei fehlenden Referenzvideos hochladen?
4. Stimme: Piper (kostenlos) behalten oder ElevenLabs (kostenpflichtig)?

---

## 12. Bewertung (eigene Schätzung, 1–10)

- Die Spalte „bis A09“ stammt aus `docs/10`.
- Die Spalte „nach A10“ ist neu in dieser Datei. `docs/11` enthält keine Bewertung.

| Kriterium | bis A09 | nach A10 | Begründung |
|---|---|---|---|
| Charakterdesign | 7 | 7,5 | 14 Ausdrücke, Monster-Mimik, Variante mit sichtbaren Augenringen; die Nachtkrapp-Mimik wirkt schwach (s) |
| Animation | 5 | 5,5 | Gang ohne Eintauchen, Gesten, Kopfbewegung – aber nur in Testszenen gemessen; `laufe()` nutzt weiter den alten Gang; kein Knöchel; harte Übergänge |
| Kameraarbeit | 6 | 6 | automatische Planung nach Stil; Anschnitte in der Demo |
| Beleuchtung | 6 | 6,5 | Flackern, Abdunkeln durch Wolken, Blitz (nur in „voll“) |
| Umgebungen | 6 | 7 | 6–8 nachgewiesene Bewegungen je Schauplatz, Wetter; Helligkeitsleben am Tag und innen niedrig |
| Materialien | 6 | 6 | weniger Korn als die Referenzen (jetzt ein Fehler) |
| Sounddesign | 5 | 5 | nicht gehört |
| Schnitt | 6 | 6 | Übergänge geprüft; Abblenden etwas lang |
| Technische Qualität | 8 | 8 | Format, Lautheit; Rendern ohne Grafikkarte langsam |
| Wiederverwendbarkeit | 7 | 7,5 | Stilbibliothek, Katalog, Module ohne Blender |
| Automatisierungsgrad | 3 | 5 | Geschichte → Storyboard automatisch; Ton und Video noch nicht |
| Zuverlässigkeit der QA | 5 | 6 | strengere, kalibrierte Regeln; Selbsttests mit 30 + 49 + 18 + 27 = 124 Testfällen (bis A09: 54). Aber die strengen Regeln sind noch nicht Standard (V3, V9), und die Grenzen beruhen auf wenigen Fällen |
| **Gesamt** | **5,8** | **6,3** | Mittelwert; Schätzung, bitte unabhängig prüfen |

---

## 13. Zum Nachprüfen

**Voraussetzungen:** Blender 5.2 LTS; Python 3 mit `numpy`, `scipy`, `opencv-python-headless`, `faster-whisper`, `piper-tts`.

**Befehle** (aus `animationsstudio/`):

```bash
B=blender
$B -b --factory-startup -P skripte/05_pruefung_selbsttest.py                                    # 30 von 30
$B -b --factory-startup -P skripte/09_figuren_und_mimik_pruefen.py -- --ohne-bilder               # 26 von 26
python qa/selbsttest_pruefwerkzeuge.py                                                           # 49 von 49
python qa/stile_selbsttest.py                                                                    # 18 von 18
python qa/automatik_selbsttest.py                                                                # 27 von 27
python werkzeuge/stilprofile_erzeugen.py --pruefen                                               # 3 Profile stimmen
python qa/toleranzen_kalibrieren.py                     # schreibt referenzbereiche_kalibriert.json neu, Inhalt bleibt gleich
python qa/stilvergleich.py qa/berichte/drei_wesen_v2 --soll-dauer 29 31 --regeln kalibriert   # durchgefallen (Korn)
$B -b --factory-startup -P skripte/10_umgebung_pruefen.py -- --ziel /tmp/umg --stufen alt,voll  # Kontrolle: --stufen aus
python qa/umgebung_messen.py /tmp/umg                                                            # Tabelle in Abschnitt 7
$B -b --factory-startup -P skripte/12_geschichte_zu_storyboard.py -- projekte/demo_automatik --stil STYLE_002 --runden 4
```

**Hinweise zu den Befehlen**
- `stilvergleich.py` schreibt seinen Bericht neu, mit neuem Zeitpunkt.
- Die Vermessung von v2, die Grundlage der Videoanalyse, liegt nicht im Repository. So entsteht sie neu:
  - `$B -b --factory-startup -P projekte/drei_wesen/bauen.py -- --fassung v2`
  - danach je Szene: `$B -b projekte/drei_wesen/szenen_v2/<szene>.blend -P qa/szene_vermessen.py -- --aus <datei>.json`
- Die Referenzvideos und ihre Standbilder liegen aus Urheberrechtsgründen **nicht** im öffentlichen Repository.

**Was eine prüfende KI besonders kontrollieren sollte**
1. Messen die Verfahren, was sie behaupten? Das betrifft vor allem den Einzeltest der Umgebung, die kalibrierten Toleranzen, den Kontakt-Ton und die Gesichtsgrenzen.
2. Kommen „bestanden“-Ergebnisse durch zu weite Grenzen zustande?
3. Läuft die Demo-Kette ohne Handeingriff? (Commit `6f563aa`, Ordner `projekte/demo_automatik/ausgabe`)
4. Sind v1 und v2 unverändert?
   - `video.mp4`: MD5 `862bd57113518069f8f925c18beeab17`
   - `video_v2.mp4`: MD5 `f411208ea484db369a940815b56b57d9`
5. Sind die Fingerabdrücke der Figuren gleich geblieben? (`skripte/09`)
