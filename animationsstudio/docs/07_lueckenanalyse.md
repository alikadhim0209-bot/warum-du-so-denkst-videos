# 07 · Lückenanalyse: Warum das bisherige Ergebnis nicht gereicht hat

Stand: 29.11.2026 · verglichen wird `horror-mittagsfrau/video.mp4` (bisheriges 2D-System) mit den drei Referenzen.
Alle Zahlen stammen aus der Endabnahme `qa/berichte/eigen_mittagsfrau_endabnahme.md`.

Bilder dazu: Farbskript `bilder/A01_farbskript_referenzen_vs_bisher.png`, Übersicht `bilder/A23_bisheriges_ergebnis_mittagsfrau.jpg`.

---

## 1. Ergebnis der Endabnahme

**Durchgefallen: 5 Fehler, 7 Hinweise.** Das Video hat keine Erzählstimme; drei Sprach-Merkmale entfallen deshalb.

| Merkmal | Bisher | Referenzen | Urteil |
|---|---|---|---|
| Kamerasprünge innerhalb von Szenen | **0** | 7–18 | Fehler |
| typische Dauer einer Einstellung | **5,0 s** | 2,7–3,5 s | Fehler |
| Korn in ruhigen Flächen | **1,85** | 0,49–0,52 | Fehler |
| Lautheitsumfang | **7,9 LU** | 3,7–4,2 LU | Fehler |
| Stereo-Korrelation | **0,82** | 0,95–0,97 | Fehler |
| harte Schnitte | 1 | 6–13 | Hinweis |
| Dauer einer Abblende | 11 Bilder | 6–7 Bilder | Hinweis |
| mittlere Helligkeit | 111 | 65–94 | Hinweis |
| Anteil dunkler Bilder | 10 % | 21–66 % | Hinweis |
| Detaildichte | 1,8 % | 2,9–5,0 % | Hinweis |
| Helligkeitsleben ruhiger Einstellungen | 0,02 | 0,16–0,22 | Hinweis |
| Bassanteil des Musikbetts | 95 % | 56–80 % | Hinweis |

Im Referenzbereich lagen: Zahl der Szenen (32), Szenenlänge (5,4 s), Anteil der Einstellungen mit Zoomfahrt (69 %), Gesamtlautheit (−16,4 LUFS) und alle technischen Werte.

---

## 2. Was die Zahlen bedeuten

### Kamera und Schnitt – zu statisch

- **Kein einziger Kamerasprung.** Ich hatte jede Einstellung als eigene, getrennte Szene gebaut und mit einer Abblende verbunden. Die Referenzen bleiben in einem Schauplatz und springen mit der Kamera (7–18 Mal je Video).
- **Folge:** Einstellungen stehen 5 s statt rund 3 s. Das Video wirkt wie eine Diashow.
- **Fast nur Abblenden,** und die sind fast doppelt so lang wie in der Vorlage. Das bremst zusätzlich.

### Bild – zu hell, zu leer, zu grau

- **Zu hell und ohne Farbdramaturgie.** Das Farbskript zeigt bei den Referenzen klare Kapitel und lange dunkle Blöcke, beim bisherigen Video ein durchgehendes Grau-Beige. Die Geschichte spielt mittags, aber auch dann fehlen Sättigung und Kontrast.
- **Zu wenig Detail.** Die Kulissen haben rund halb so viele Kanten wie die Vorlage: zu wenige Ebenen, zu wenige Gegenstände, zu große leere Flächen.
- **Zu wenig Leben.** In ruhigen Einstellungen bewegt sich fast nichts von allein (0,02 gegen 0,16–0,22). Die Referenzen haben je Szene 3–6 Eigenbewegungen.
- **Zu viel Korn.** Ich hatte ein Papierkorn eingebaut, das in den Referenzen so nicht messbar ist. Es ist 3,7-mal zu stark.

### Figuren – nicht nachgemessen

Die Figuren waren nach Augenmaß gebaut. Erst jetzt sind die Proportionen der Hauptfigur vermessen (Kopf 0,41 der Körperhöhe und so weiter) und als Sollwerte hinterlegt.

### Ton – zu breit, zu basslastig, ohne Verlauf

- **Stereo zu breit:** Die Referenzen sind fast mono.
- **Bett zu basslastig** (95 % der Energie unter 120 Hz statt 56–80 %) und **gleichbleibend laut.** In den Referenzen verschwindet es in ruhigen Passagen fast und schwillt im Höhepunkt an.
- **Lautheitsumfang zu groß** – ohne Stimme allerdings nur eingeschränkt vergleichbar.

---

## 3. Meine früheren Messfehler

Drei Angaben der alten Stil-Bibel waren falsch oder ungenau. Die neue Messung ersetzt sie:

| Alte Angabe | Neue Messung |
|---|---|
| Abblende dauert 0,45 s | 8 Bilder = 0,27 s, bis auf 25 % Resthelligkeit |
| deutliches statisches Papierkorn | praktisch kein Korn (0,5 von 255 Stufen) |
| 30–45 getrennte Einstellungen mit Abblenden | 29–36 Szenen, darin Kamerasprünge; 36–47 Einstellungen |

---

## 4. Was das neue Fundament schon anders macht

| Lücke | Im neuen System | Nachweis |
|---|---|---|
| keine Kamerasprünge | Sprung als Grundfunktion der Kamera (`kamera.sprung`), 14 Bilder wie gemessen | Bewegungstest der Stilprobe |
| getrennte Einstellungen | eine Bühne je Szene, Einstellungen sind Kamera-Schlüsselbilder | `skripte/03_stilprobe.py` |
| Figuren nach Augenmaß | Figur aus Messwerten gebaut, Prüfung vergleicht bei jeder Szene | Selbsttest 30 von 30 |
| Figur passt nicht zur Lichtstimmung | zentrales Szenenlicht färbt alle Materialien | Stilprobe Nacht |
| zu viel Korn | kein Korn im Material; Messung der Stilprobe: 0,40 | gleiche Messformel wie Referenz |
| keine objektive Abnahme | Endabnahme gegen Referenzbereiche | `qa/stilvergleich.py` |

---

## 5. Was noch fehlt – auch im neuen System

Das Fundament ist ein Anfang, kein fertiges Studio. Offen sind:

1. **Detaildichte.** Die Stilprobe erreicht 2,3 % – besser als bisher (1,8 %), aber noch unter dem Referenzbereich (2,9–5,0 %). Es fehlen Kulissenteile und Kleinteile.
2. **Eigenbewegungen der Kulisse** gibt es seit dem 29.11.2026 in vier Formen (`studio/leben.py`): wogendes Korn und Gras, fallender Schnee und treibender Staub, ziehender Nebel, flackerndes Licht. Es fehlen Rauch, Uhren, Blinklichter.
3. **Figuren.** Die Hauptfigur hat eigene Kleidung; die drei Monster haben Skelett, eigene Gangart, Gesten und einen beweglichen Blick. Es fehlen Nebenfiguren (Erwachsene, weitere Kinder).
4. **Fahrzeuge, Inserts, Legenden-Segment und die volle Titelkarte** fehlen im Blender-System. Vorhanden sind ein erster Innenraum (Kinderzimmer), Untertitel und eine einfache Namenstafel.
5. **Ton.** Die neue Mischung (`werkzeuge/tonmischung.py`) behebt die gemessenen Mängel: Bassanteil des Betts 68 % statt 95 %, Stereo-Korrelation 0,96 statt 0,82, Bett mit Spannungsverlauf. Die Klänge selbst sind weiter berechnet, nicht aufgenommen.
6. **Die Automatik** von der Geschichte zum Video existiert noch nicht: Stimme, Ton, Untertitel und Zusammenbau laufen als Werkzeuge, das Bauskript eines Films ist aber noch Handarbeit.

Der Weg dorthin steht in `06_implementierungsplan.md`.

---

## 6. Gegenprobe: der erste Film aus dem neuen System

Am 29.11.2026 ist mit dem Studio der Kurzfilm „Drei Wesen“ entstanden (30 s, `projekte/drei_wesen/`). Er wurde mit denselben Werkzeugen vermessen wie das alte Mittagsfrau-Video. Zählwerte (Schnitte, Sprünge) sind auf die Filmlänge umgerechnet, verglichen wird also ihre Dichte.

| Merkmal | Mittagsfrau (alt) | Drei Wesen | Referenzen |
|---|---|---|---|
| Ergebnis der Endabnahme | durchgefallen: 5 Fehler, 7 Hinweise | **bestanden: 0 Fehler, 1 Hinweis** | – |
| Kamerasprünge innerhalb von Szenen | 0 | 4 in 30 s | 7–18 in 175 s |
| typische Dauer einer Einstellung | 5,0 s | 2,4 s | 2,7–3,5 s |
| Korn in ruhigen Flächen | 1,85 | 0,42 | 0,49–0,52 |
| mittlere Helligkeit | 111 | 86 | 65–94 |
| Anteil dunkler Bilder | 10 % | 28 % | 21–66 % |
| Detaildichte | 1,8 % | 4,3 % | 2,9–5,0 % |
| Helligkeitsleben ruhiger Einstellungen | 0,02 | 0,09 | 0,16–0,22 |
| Stereo-Korrelation | 0,82 | 0,98 | 0,95–0,97 |
| Bassanteil des Musikbetts | 95 % | 70 % | 56–80 % |
| Lautheitsumfang | 7,9 LU | 3,0 LU | 3,7–4,2 LU |

**Was die Gegenprobe zeigt:** Die Lücken aus Abschnitt 1 sind im neuen System geschlossen oder deutlich kleiner. Am weitesten weg bleibt das Helligkeitsleben (0,09 statt 0,16–0,22). Es fehlen Rauch, flackernde Fenster und Partikel in den Innenräumen.

**Was sie nicht zeigt:** Ein Kurzfilm von 30 s ist kein ganzes Video von 175 s. Ob das System auch über drei Minuten trägt – Legenden-Segment, Titelkarte, 30 Szenen –, ist erst nach Stufe 4 zu messen.
