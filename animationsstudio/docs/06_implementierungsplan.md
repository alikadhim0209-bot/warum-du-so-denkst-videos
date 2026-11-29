# 06 · Implementierungsplan

Stand: 29.11.2026

Der Plan baut das Studio in Stufen auf. Jede Stufe endet mit einem messbaren Abnahmekriterium und einem Prüfbericht. Ein komplettes Video entsteht erst in Stufe 6 – vorher wäre es wieder ein Schnellschuss.

**Aufwand** ist in Arbeitssitzungen wie dieser geschätzt (grobe Schätzung, keine Zusage).

---

## Erledigt

### Stufe 0 – Umgebung ✅

- Blender 5.2.5 LTS installiert; EEVEE, Cycles und Workbench rendern im Hintergrundmodus.
- Renderzeiten gemessen (`qa/berichte/umgebung.md`, `projekte/_stilprobe/renderzeiten.json`).

### Stufe 1 – Analyse und Fundament ✅

- Drei Referenzen vermessen (`01_referenzanalyse.md`, `messdaten/`).
- Style-Bible und Stilprofil (`02_style_bible.md`, `studio/stile/folklore_horror.json`).
- Paket `studio` mit 14 Modulen; sechs Skripte, alle ausgeführt.
- Bibliotheken angelegt: Materialien, Hauptfigur mit 7 Ausdrücken, 5 Bewegungen, erste Kulissen, Lampen, Kamerapresets.
- Stilprobe: Szene aus der Bibliothek gebaut, zwei Standbilder in Endqualität, 3,5 s Bewegungstest.
- Qualitätssicherung: Szenenprüfung, Selbsttest (29 von 29), Endabnahme.

---

## Offen

### Stufe 2 – Figuren

**Ziel:** Alle Figurentypen der Referenzen lassen sich aus dem Baukasten bauen und sehen der Vorlage zum Verwechseln ähnlich.

**Schon erledigt (29.11.2026):**

- Kleiderschrank der Hauptfigur mit vier neuen Outfits; Standard ist der rote Kapuzenpulli (`skripte/06_kleiderschrank.py`).
- Drei Monster als Standfiguren mit ausgearbeiteten Gesichtern und riesigen, weit offenen Augen: Mittagsfrau, Krampus, Nachtkrapp (`skripte/07_monsterblatt.py`). Beide Vorgaben misst die Szenenprüfung bei jedem Monster nach.

**Noch offen:**

- Feinschliff der Hauptfigur gegen die Referenz-Ausschnitte (Schalende, Schuhe, Ärmel, Konturen).
- Baukasten für Nebenfiguren: Erwachsene und Kinder, Hauttöne, Haare, Kopfbedeckungen, Kleidungsstücke, Brille.
- Zusätzliche Haltungen: sitzen, liegen, knien, Rückenansicht.
- Skelett und eigene Fortbewegung für die drei Monster (schweben, stampfen, hüpfen), dazu Mimik: Blick, Kopfneigen, Maul.
- Weitere Bewegungen: umdrehen, greifen, etwas halten, zurückweichen, nicken.

**Abnahme:** Figurenblatt neben Referenz-Ausschnitten; Proportionen aller Figuren im Sollbereich; Selbsttest besteht weiter.
**Aufwand:** 2–3 Sitzungen.

### Stufe 3 – Schauplätze, Gegenstände, Fahrzeuge

**Ziel:** Die Detaildichte erreicht den Referenzbereich (2,9–5,0 %), und jede Szene lebt.

- Vier Musterschauplätze: Dorf am Tag, Straße bei Dämmerung, Außen bei Nacht, Innenraum.
- Kulissenteile mit eingebauter Eigenbewegung: wedelnde Pflanzen, Rauch, flackernde Fenster, Partikel (Schnee, Glühwürmchen, Staub), Uhr, Blinklicht.
- Gegenstände und Inserts: Handy, Notizblatt, Kalender, Taschenlampe mit Kegel.
- Fahrzeuge: Kleinbus (außen und innen), Zug – mit drehenden Rädern und Tempostreifen.

**Abnahme:** Detaildichte und Helligkeitsleben der Musterszenen im Referenzbereich (gemessen mit `videometrik.py`); mindestens 3 Eigenbewegungen je Schauplatz.
**Aufwand:** 3–4 Sitzungen.

### Stufe 4 – Vom Drehbuch zur Szene

**Ziel:** Aus einer Drehbuch-Datei entstehen alle Szenen ohne Handarbeit.

- Format `drehbuch.json` festlegen (Entwurf: `projekte/_vorlage/drehbuch_beispiel.json`).
- Szenenbauer: liest das Drehbuch, holt Teile aus der Bibliothek, setzt Figuren, Aktionen und Kamera.
- Kameraregie nach Regeln: Einstellungslängen, Anteil Push-in, Zahl der Sprünge aus dem Stilprofil.
- Storyboard-Blatt: ein Bild je Einstellung in Layout-Qualität zur Freigabe.
- Prüfung „Drehbuch“: Aufbau, Wortzahl, Szenenzahl, Marken.

**Abnahme:** Die Stilprobe entsteht allein aus ihrer Drehbuch-Datei; Szenenprüfung bestanden; Storyboard vorhanden.
**Aufwand:** 2–3 Sitzungen.

### Stufe 5 – Ton, Stimme, Schrift

**Ziel:** Stimme, Musik, Effekte und Untertitel sitzen wie in den Referenzen.

- Stimme aufnehmen (ElevenLabs oder freie Alternative), Wortzeiten ermitteln, Animation daran ausrichten.
- Musikbett mit Verlauf (leise in ruhigen Passagen, laut im Höhepunkt), fast mono, weniger Bass.
- Effekte aus den Skript-Marken; Prüfung: jede Marke hat ein Tonereignis ±0,15 s.
- Prüfung „Ausdruck am Stichwort“ als Ersatz für Lippen-Sync.
- Untertitel, Titelkarte und Legenden-Segment. Empfehlung: aus dem vorhandenen 2D-System übernehmen und im Schnitt über das Blender-Bild legen, weil sie dort bereits bis auf den Bildpunkt vermessen sind.

**Abnahme:** Ton-Merkmale der Endabnahme im Referenzbereich.
**Aufwand:** 2 Sitzungen.

### Stufe 6 – Rendern, Schnitt, erstes Video

**Ziel:** Ein Video besteht die Endabnahme.

- Rendersteuerung: Szene für Szene, fortsetzbar, erst Entwurf, dann Endqualität.
- Schnitt mit ffmpeg: Abblenden (4 + 4 Bilder), harte Schnitte, Schlussblende, Lautheit.
- Bildprüfung nach dem Rendern: fehlende oder schwarze Bilder, Vergleich gerenderter Gesichter mit dem Figurenblatt.
- Zuerst ein 10-Sekunden-Testvideo, dann ein ganzes Video.

**Abnahme:** `stilvergleich.py` meldet „bestanden“ oder „bestanden mit Hinweisen“.
**Aufwand:** 2 Sitzungen, dazu die Renderzeit (in der Cloud 11–14 Stunden je Video in Endqualität).

### Stufe 7 – Ein Befehl für alles

**Ziel:** Du gibst Geschichte und Skript ein, das System liefert Storyboard, Szenen, Ton und Video.

- Befehl `/studio` als Nachfolger von `/horror`, mit Freigabepunkten nach Drehbuch und Storyboard.
- Der alte `/horror`-Befehl bleibt bis dahin unverändert benutzbar.

**Abnahme:** Ein zweites Video entsteht ohne Änderung am Code.
**Aufwand:** 1 Sitzung.

---

## Reihenfolge und Abhängigkeiten

```
Stufe 2 Figuren ──┐
                  ├──► Stufe 4 Drehbuch ──► Stufe 6 Render und Schnitt ──► Stufe 7 Befehl
Stufe 3 Kulissen ─┘                          ▲
Stufe 5 Ton und Schrift ─────────────────────┘
```

Stufe 2 und 3 sind unabhängig voneinander. Stufe 5 kann parallel zu Stufe 4 laufen.

---

## Entscheidungen, die bei dir liegen

| # | Frage | Meine Empfehlung | Wirkt sich aus auf |
|---|---|---|---|
| 1 | **Papierpuppen auf 3D-Bühne** (wie die drei Referenzen) – oder plastische 3D-Figuren mit Volumen? | Papierpuppen. Nur so bleibt es der Stil der Referenzen. | alles ab Stufe 2 |
| 2 | **Wo wird in Endqualität gerendert?** In der Cloud (langsam, aber ohne dein Zutun) oder auf deinem PC mit Grafikkarte? | Erst Cloud. Falls du einen PC mit Grafikkarte hast: Skript 00 dort laufen lassen und mir das Ergebnis schicken. | Stufe 6 |
| 3 | **Die drei fehlenden Referenzvideos:** Sollen sie in denselben Stil einfließen oder ein eigenes Stilprofil bekommen? | Bitte hochladen; ich vermesse sie mit denselben Werkzeugen und sage dir dann, ob sie zum selben Stil gehören. | Style-Bible |
| 4 | **Erzählstimme:** auf das ElevenLabs-Guthaben warten (24.12.), Guthaben aufladen oder eine freie Stimme testen? | Bis Stufe 5 ist Zeit; bis dahin stumm arbeiten. | Stufe 5 |

Ohne Antwort arbeite ich mit meiner Empfehlung weiter.
