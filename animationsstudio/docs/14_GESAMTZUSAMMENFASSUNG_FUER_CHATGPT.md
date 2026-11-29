# Gesamtzusammenfassung Auftrag 12 – zum Prüfen durch eine andere KI

**Projekt:** Animationsstudio für kurze Grusel-Videos im Papierpuppen-Stil (Blender 5.2, ohne Grafikkarte, Python-Werkzeuge).
Repository `alikadhim0209-bot/warum-du-so-denkst-videos`, Ordner `animationsstudio/`, Zweig `ccr-228fa3e2-1dl3xu`.
**Auftrag 12:** die Qualitätsprüfung absichern und die Produktionskette an weiteren Geschichten testen – ohne Film, ohne Änderung
der Produktionsstandards. **Stand:** 29.11.2026. Ausführlicher Bericht: `docs/14_QUALITAETSPRUEFUNG_UND_MEHRFACHTEST.md`.

**Bitte beim Prüfen beachten:** Alle Zahlen stammen aus Messungen und Testprotokollen im Repository. Bilder habe ich (die KI, die
gearbeitet hat) selbst angesehen. **Kein Mensch hat etwas angesehen oder angehört; Ton kann ich nicht hören.**

Begriffe: **a11** = Prüfregeln und Kameramessung bis Auftrag 11, **a12** = nach diesem Auftrag. Beide Stände sind weiter aufrufbar.

---

## 1. Auf einen Blick

| Abnahmekriterium | Ergebnis |
|---|---|
| 1. Die Mützenprüfung erkennt den bekannten Bommel-Anschnitt | **erfüllt** – Fehler bei 11,0–13,7 s, Rand oben, Teil Bommel, 142,7 Bildpunkte |
| 2. Die Kontakt-Ton-Prüfung erkennt und bewertet `schritt_weich` | **erfüllt** |
| 3. Zoom-Fehlalarm behoben, Kamerabewegungen werden unterschieden | **erfüllt, eine Grenze offen** – 21 von 22 Testclips richtig; der eine ist ein absichtlich gebauter, ungelöster Grenzfall |
| 4. Drei Geschichten laufen durch Planung und Prüfung | **erfüllt** – aber die Ergebnisse zeigen deutliche Fehler der Kette |
| 5. Grenzen und Fehler offen dokumentiert | Abschnitte 7 und 8 |
| 6. Alle bestehenden Tests erneut ausgeführt | **erfüllt** – 371 von 372 Testfällen, zweimal mit gleichem Ergebnis |
| 7. Alte Standards und Fingerabdrücke unverändert | **erfüllt**, mit zwei Hinweisen (Abschnitt 9) |

**Das Wichtigste in vier Sätzen.** Die drei bekannten Prüflücken sind geschlossen und mit Testfällen belegt. Die Prüfung ist dadurch
strenger: Sie meldet jetzt auch für die alten Filme v1 und v2 mehr Fehler. Die drei neuen Geschichten haben gezeigt, dass die
Kette für andere Geschichten als die erste noch nicht taugt – die Figur rennt auf der Stelle, zwei Monster bekommen denselben Platz,
die Textanalyse überliest „Nebel“ und „hinter ihm“. Diese Fehler sind dokumentiert, aber **nicht behoben**.

---

## 2. Was wurde geändert?

### 2.1 Kopfbedeckungen (Auftrag 1.1)

- **Ursache der Lücke:** Vermessen wurden nur Teile mit dem Namen `.Kopf`. Mütze, Bommel, Haare, Schirm, Hörner fehlten.
- **Neu:** Die Vermessung schreibt den **Kopfumriss** – alle deckenden Teile am Kopfknochen und seinen Kindknochen, auf oder über
  der Kinnlinie, unabhängig vom Namen. Neue Regel in der Bildanalyse: Ragt der Umriss mehr als 2 Bildpunkte oben, links oder rechts
  aus dem Bild, ist das bei einer stehenden Figur ein FEHLER, bei Auftritt oder Abgang ein Hinweis, in der Großaufnahme (Kopf über
  45 % der Bildhöhe) gewollt.
- **Testfälle des Auftrags, an echten Figuren:** Mütze ganz sichtbar → kein Befund. Bommel oben angeschnitten → FEHLER. Hut seitlich
  angeschnitten → FEHLER. Haare oben und auf Kopfhöhe angeschnitten → FEHLER; Haar, das unter dem Kinn herabhängt → kein Befund.
  Normale Kopfbewegung → kein Fehlalarm. **25 von 25** (`skripte/17_kopfumriss_pruefen.py`), dazu 13 Fälle mit künstlichen Zahlen und
  6 in der Selbstkorrektur.
- **Bekannte Testsequenz** (neu vermessen, nicht neu gerendert): a11 meldet 0 Fehler, a12 meldet den Bommel-Anschnitt als FEHLER.

### 2.2 Kontakt-Ton (Auftrag 1.2)

- **Neu:** `schritt_weich` wird geprüft. Jeder Ton wird genau einem Fußkontakt zugeordnet (eins zu eins). Synchron ist er nur am
  Kontaktpunkt (bis 45 ms zu früh oder 125 ms zu spät; darüber Hinweis, über 90 ms zu früh oder über 185 ms zu spät FEHLER). Doppelter Ton:
  FEHLER. Fehlender Ton mitten in einer Schrittfolge: FEHLER, am Rand: Hinweis.
- **Testfälle des Auftrags:** Kinderschritte links und rechts, Krampus-Stampfer, normale Schritte und Tritte, fehlende Geräusche,
  falscher Zeitpunkt (1, 2, 3 Bilder zu früh; 3, 5, 7 Bilder zu spät), doppelte Geräusche: **18 neue Fälle, alle bestanden.**
- **Auswirkung auf ältere Prüfungen** (die Filme selbst sind unverändert):

| Film | a11 | a12 | Neu |
|---|---|---|---|
| v1 | 15 Fehler, 56 Hinweise | 24 Fehler, 58 Hinweise | 4 Schritte der Hauptfigur 167 ms zu früh; 5 Kopfumriss-Fehler (Ährenkranz, Horn, Ohr, Haar) |
| v2 | 9 Fehler, 38 Hinweise | 10 Fehler, 42 Hinweise | die 4 Schritte sind synchron; 1 Kopfumriss-Fehler (Ohr des Krampus, 13,0–14,1 s) |
| Testsequenz | 0 Fehler, 1 Hinweis | 1 Fehler, 3 Hinweise | der Bommel; 10 statt 5 Töne geprüft, alle synchron |

### 2.3 Zoom-Fehlalarm (Auftrag 1.3)

- **Tatsächliche Ursache: sechs Fehler im Messwerkzeug `qa/videometrik.py`,** jeder an der Testsequenz belegt:
  (1) Das letzte Bild eines Videos ließ sich nicht holen – die letzte Einstellung **jedes** Videos blieb ohne Messwert, auch bei den
  Referenzvideos. (2) Eine Schlussblende machte den Vergleich unmöglich. (3) Ein großer Kamerasprung wurde übersehen. (4) Einstellungen
  ohne Messwert fielen stillschweigend aus der Statistik – übrig blieben die zwei ohne Zoom, also „0 %“. (5) Die Messung folgte der
  Figur statt der Kamera. (6) Flächig gemalte Kulissen haben zu wenige Bildmerkmale.
- **Korrektur (allgemein, keine Sonderregel):** genauer Bildzugriff; dunkle Enden überspringen; ein Kamerasprung braucht zwei
  Bestätigungen aus drei unabhängigen Messungen; Einstellungen ohne Messwert werden gezählt; Merkmale zählen nach Fläche; ein zweites
  Messverfahren über alle Bildpunkte. Dazu bestimmt das Werkzeug je Einstellung die Art: statisch, Push-in, Pull-out, Schwenk, Fahrt.
- **Ergebnis an der Testsequenz:** Zoomanteil gemessen **0,40** (gebaut 0,50; vorher 0,00). Die Endabnahme lautet „bestanden mit
  Hinweisen“ statt „durchgefallen“. Beide Push-ins werden mit 2,72 und 2,65 %/s gemessen (gebaut 2,74 und 2,71).
- **Testfälle:** 22 kurze Clips mit genau bekannter Kamera (`skripte/18_kameraproben.py`, `qa/kameramessung_selbsttest.py`):

| Verlangter Fall | gebaut | erkannt | Zoom gebaut → gemessen |
|---|---|---|---|
| Push-in | +3 %/s | Push-in | 3,06 → 3,06 %/s |
| Pull-out | −1,5 %/s | Pull-out | −1,48 → −1,48 %/s |
| statische Kamera | steht | statisch | 0,0 → 0,0 |
| Schwenk ohne Zoom | Kamera dreht 2,7 %/s | Schwenk | 0,0 → 0,0 |
| Kamerafahrt ohne Zoom | Kamera fährt 2,7 %/s | Fahrt | 0,0 → 0,0 |
| Zoom und Schwenk | beides | Push-in + Schwenk | 3,06 → 3,08 %/s |

  Dazu 16 weitere: Zoom und Fahrt, langsamer Zoom, Zoom unter der Grenze, Fahrt nach oben, schnelle Fahrt, zweiter Schauplatz,
  Schneefall, gehende Figur, Kamerasprung, Schlussblende, Fahrt in die Tiefe. **21 von 22 bestanden.**
  Das alte Verfahren liefert für 22 von 22 dieser Clips keinen Messwert.
- **Neu: `qa/kamera_abgleich.py`** vergleicht die am Bild gemessene Kamera mit der in der Szene gebauten.

### 2.4 Drei Testgeschichten (Auftrag 2) – siehe Abschnitt 5
### 2.5 Umgebungsproben (Auftrag 3) – siehe Abschnitt 6

### 2.6 Fehlerbilanz und Testzählung (Auftrag 4)

- **Zählweise geklärt:** Bericht 13 nannte neun eigene Fehler (7 behoben, 2 offen) und an anderer Stelle drei offene Prüfprobleme.
  Das dritte (Bommel) stand nicht in der Fehlertabelle, sondern in der Liste der „Mängel“. Richtig war: **neun ursprüngliche Fehler
  (7 behoben, 2 offen) plus eine später entdeckte Prüflücke (offen).** Jetzt getrennt geführt: Die neun sind alle behoben; von neun
  später entdeckten Prüflücken sind sechs geschlossen, eine teilweise, zwei offen (Abschnitt 8).
- **243 Testfälle nachgezählt:** Die Zahl stimmt (aus den Protokolldateien des alten Stands: 240 + 3). Aber 49 davon wurden aus einer
  Datei gelesen, die in Auftrag 10 von Hand gespeichert war, nicht aus dem aktuellen Lauf. Behoben: Jedes Testskript schreibt sein
  Protokoll selbst.
- **Schreibvorgänge und Tests getrennt:** Der Testlauf kennzeichnet jeden Schritt als Test, Berechnung oder Auswertung. Das
  Berechnen von Fingerabdrücken zählt nicht als Test. Dabei gefunden: Die Fingerabdrücke der Stufe „deutlich“ hatten keinen festen
  Vergleichswert. Behoben.
- **Überlappungen ausgewiesen:** Das Testinventar nennt Regeln, die mehrfach geprüft werden, und Bereiche, die mehrere Skripte
  prüfen. Beispiel: Die Kopfumriss-Regel prüfen 44 Fälle in drei Skripten.
- **Reproduzierbarkeit:** zwei vollständige Testläufe, jeder Testfall mit gleichem Ergebnis; 13 von 14 Protokolldateien Byte für Byte gleich.

---

## 3. Welche Dateien wurden geändert?

**Geändert (Prüfung):** `qa/szene_vermessen.py` (Kopfumriss), `qa/videoanalyse.py` (Regelstand a12), `qa/videometrik.py`
(Verfahren a12), `qa/selbsttest_pruefwerkzeuge.py`, `qa/selbstkorrektur_selbsttest.py`, `qa/testinventar.py`, `qa/alle_tests.py`,
`qa/umgebung_unveraendert.py`, `qa/umgebung_messen.py`, `skripte/10_umgebung_pruefen.py`.

**Geändert (Studio):** `studio/selbstkorrektur.py` (kennt den Kopfumriss-Befund), `studio/regie.py` (Schritt-Töne nennen ihre Figur,
nur mit `OPTIONEN_A11`), `studio/schauplatz.py` (Probe-Stufe `probe12`; die bestehenden Stufen bauen unverändert).

**Neu (Werkzeuge):** `qa/regelvergleich.py`, `qa/kamera_abgleich.py`, `qa/figurenabstand.py`, `qa/metrikvergleich.py`,
`qa/reproduzierbarkeit.py`, `qa/a10_demo_wiederholen.py`, `qa/kameramessung_selbsttest.py`, `qa/abstand_abgleich_selbsttest.py`,
`skripte/16_kette_nachmessen.py`, `skripte/17_kopfumriss_pruefen.py`, `skripte/18_kameraproben.py`, `skripte/19_kette_probeclip.py`.

**Neu (Daten und Belege):** `qa/kameraproben/` (22 Clips, Soll-Werte), `projekte/test_a_rennen/`, `projekte/test_b_wetter/`,
`projekte/test_c_zwei_monster/`, `projekte/test_kette/nachpruefung_a12/`, Berichte in `qa/berichte/` (unter anderem
`kopfumriss_auftrag12.md`, `kameramessung_auftrag12.md`, `kameramessung_a11_gegen_a12.md`, `umgebung_auftrag12.md`,
`reproduzierbarkeit.md`, `*_regelvergleich.md`, `a10_demo_wiederholung_a12.md`), 8 Clips in `docs/clips/14_*.mp4`, die beiden Berichte 14.

**Außerdem:** `README.md` (neue Werkzeuge, Verweis auf die Berichte 14), `.gitignore` (Einzelbilder der Kameraproben).

**Nicht angefasst:** Figuren, Monster, Bewegungen, Kamera, Planung, Textanalyse, Bibliothek, Stile, `qa/referenzbereiche.json`,
die Filme v1 und v2, die Testsequenzen aus Auftrag 11.

---

## 4. Welche Tests wurden ausgeführt, was bestand, was nicht?

`python qa/alle_tests.py`, zweimal vollständig:

| Schritt | Art | Ergebnis | Dauer |
|---|---|---|---|
| 05 Szenenpruefung, 30 eingebaute Fehler | test | 30 von 30 | 30,6 s |
| 09 Figuren, Mimik, Gesten, Fingerabdruecke | test | 26 von 26 | 11,3 s |
| 14 Gangarten (alt unveraendert, neu mit Grenzen) | test | 33 von 33 | 3,7 s |
| 15 Schauplatz-Fingerabdruecke berechnen | berechnung | 20 Fingerabdruecke geschrieben | 6,9 s |
| Umgebung unveraendert (aktuell gegen feste Vergleichswerte) | test | 25 von 25 | 0,0 s |
| 17 Kopfumriss an echten Figuren (Auftrag 12) | test | 25 von 25 | 42,3 s |
| A10-Demo: alter Weg Geschichte -> Storyboard unveraendert | test | 17 von 17 | 294,9 s |
| Pruefwerkzeuge | test | 80 von 80 | 6,0 s |
| Kameramessung an Clips mit bekannter Kamera (Auftrag 12) | test | 21 von 22 | 75,0 s |
| Figurenabstand und Kamera-Abgleich (Auftrag 12) | test | 19 von 19 | 0,8 s |
| Stilbibliothek | test | 18 von 18 | 0,5 s |
| Automatik (Geschichte -> Plan) | test | 27 von 27 | 0,0 s |
| Selbstkorrektur | test | 29 von 29 | 0,0 s |
| Produktionskette (Bausteine) | test | 18 von 18 | 0,1 s |
| Stilprofile = Messdaten | test | 3 von 3 | 0,1 s |
| Testinventar | auswertung | TESTINVENTAR 373 Faelle, 174 Regeln, 60 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | 0,2 s |

- **Bestanden: 371 von 372 Testfällen** in 14 Testschritten. (Das Testinventar zählt 373: einen mehr, weil
  es die „fehlerfreie Ausgangsszene“ eines Skripts mitzählt. Ende Auftrag 11 waren es 243.)
- **Nicht bestanden: 1 Testfall – `nah_krampus` in der Kameramessung.** Die Kamera steht, ein gehender Krampus füllt das Bild; die
  Messung meldet einen Kamerasprung und einen Schwenk, die es nicht gibt. Das ist eine bekannte, ungelöste Grenze. Der Fall ist
  absichtlich im Test, zählt als nicht bestanden und ist als „bekannte Grenze“ ausgewiesen.
- **Reproduzierbarkeit:** beide Läufe liefern für jeden der 373 Testfälle dasselbe Ergebnis; 13 von 14 Protokolldateien sind Byte für Byte gleich. Die eine Ausnahme war das Testinventar: gleicher Inhalt, wechselnde Reihenfolge –
  behoben. Ein dritter Lauf auf dem eingecheckten Endstand (`aa05ded`, 19:30 Uhr) bestätigt das: 371 von 372 Testfällen.
- **Außerhalb des Testlaufs ausgeführt:** die Kette `--ohne-render` für drei Geschichten; der Abgleich gemessene gegen gebaute
  Kamera an der Testsequenz und an einem Probeclip; die Nachmessung von acht Videos mit altem und neuem Verfahren; die Messung der
  Umgebungsproben.

**Was die Zahl nicht sagt:** Viele Fälle prüfen dasselbe auf verschiedenen Stufen. Aussagekräftiger: 174 verschiedene
geprüfte Regeln oder Mechanismen, 60 verschiedene Fehlerarten, deren Erkennung getestet ist.

---

## 5. Welche drei Geschichten wurden getestet?

Alle drei liefen mit `skripte/13_geschichte_zu_video.py --ohne-render` durch die Schritte 1 bis 11 (Textanalyse bis Untertitel);
Rendern, Videoprüfung und Export entfielen.

| | A – Rennen | B – Wetter und Umgebung | C – Zwei Monster |
|---|---|---|---|
| Inhalt | Figur geht, Krampus erscheint, sie rennt weg, bleibt stehen | Winterhof bei Schnee und Wind; dunkle Gasse mit Nebel und fernem Gewitter | Figur trifft in der Gasse auf Krampus und Nachtkrapp |
| Länge | 14,2 s, 1 Szene | 16,3 s, 2 Szenen | 14,2 s, 1 Szene |
| Bildanalyse | **durchgefallen: 3 Fehler, 6 Hinweise** | bestanden: 0 Fehler | bestanden mit 14 Hinweisen |
| Wichtigster Befund | Die Figur **rennt auf der Stelle** (0,34 m in 2,4 s), ohne Anlauf, ohne Schlussschritt; Füße springen am Ende 10 cm | „Nebel“ ist kein Wort der Textanalyse; aus „Gewitter in der Ferne“ wird Regen über der Figur | Der Arm des Krampus liegt über dem Kind; **zwei Monster bekommen denselben Platz** (Gegenprobe: Abstand 0,0 m) |

**Antworten auf die Fragen des Auftrags:**

- **Was funktioniert:** Die Kette läuft ohne Abbruch. Schauplatz, Figuren, Verben, Gefühle werden erkannt, wenn sie in den Wortlisten
  stehen. Gehen mit Anlauf und Schlussschritt. Alle 21 Schritt-Töne synchron. Die neuen Regeln greifen und werden zum Teil
  automatisch korrigiert.
- **Was funktioniert nicht:** Rennen; die Regie dreht die Gehrichtung um und nimmt der Figur den Platz zum Wegrennen; zwei Monster
  am selben Platz; Monster „erscheinen“ nur durch Einblenden.
- **Falsche Szenenentscheidungen der Textanalyse:** Nebel, Donner, „immer dichter“, „in der Ferne“ und alle Ortsangaben zwischen
  Figuren („vor ihm“, „hinter ihm“, „auf die Mauer“) werden überlesen.
- **Unpassende Kameraeinstellungen:** „nah auf den Krampus“ schneidet die Hörner an drei Seiten an; „halbnah auf beide“ wird zur
  Totale, wenn die Figuren weit auseinander stehen; ein Satz über die Umgebung bekommt eine Einstellung auf die Figur.
- **Wo die Abstandsregel versagt:** Sie misst Mitte zu Mitte (0,9 m) und kennt die Breite der Figuren nicht; sie gilt nur beim Gehen
  und Stampfen, nicht dort, wo ein zweites Monster erscheint.
- **Was die QA nicht erkennt:** Figuren, die sich berühren oder ineinander stehen (nur das neue Messwerkzeug
  `qa/figurenabstand.py`, das noch nicht in der Kette ist); den Fußsprung am Ende des Rennens (nur Hinweis); alles, was den **Text**
  betrifft – ob Richtung, Ort, Umgebung und Einstellung zur Geschichte passen.

---

## 6. Welche visuellen Probeclips sind entstanden?

Alle ohne Ton, halbe Auflösung (540 × 960). Kein vollständiger Film, keine Geschichte ganz gerendert.

| Datei in `docs/clips/` | Inhalt | Länge |
|---|---|---|
| `14_geschichte_a_rennen.mp4` | Geschichte A, 7,0–11,0 s: Erschrecken, Rennen auf der Stelle, Stopp | 4 s |
| `14_geschichte_b_winterhof.mp4` | Geschichte B, 1,0–4,0 s: Winterhof bei Schnee | 3 s |
| `14_geschichte_b_gasse.mp4` | Geschichte B, 12,5–15,5 s: Gasse bei Regen, Blitz | 3 s |
| `14_geschichte_c_zwei_monster.mp4` | Geschichte C, 6,5–10,5 s: Krampus neben dem Kind, Nachtkrapp erscheint | 4 s |
| `14_umgebung_gasse_nebel_voll_probe.mp4` | Nebel: `voll` neben der Probe | 3 s |
| `14_umgebung_dorfstrasse_nebel_voll_probe.mp4` | Nebel: `voll` neben der Probe | 3 s |
| `14_umgebung_winterhof_nebel_voll_probe.mp4` | Nebel: `voll` neben der Probe | 3 s |
| `14_umgebung_kinderzimmer_scheinwerfer_voll_deutlich_probe.mp4` | Scheinwerfer: `voll`, `deutlich` (alt), Probe | 4 s |

Dazu 22 Prüfclips mit bekannter Kamera in `qa/kameraproben/` (je 2,5 bis 3,5 s) und ein Kontrollbild `docs/bilder/14_kopfumriss_faelle.jpg`.

**Umgebungsproben, gemessen** (Maßstab aus Auftrag 11: in 2 Sekunden ändern sich mindestens 0,5 % des Bildes um mehr als 10 Graustufen):

- **Nebel:** bisher 0,0 % in allen Fenstern. Probe: Gasse 6 bis 17 %, Dorfstraße 5 bis 10 %, Winterhof 1 bis 4 % – in allen vier
  Zeitfenstern über der Schwelle. Der Grund für den Stillstand war weniger das Tempo als die Form: Ein Fleck des alten Musters war fast
  so breit wie das Bild. Die Probe hat einzelne Schwaden in drei Tiefen, eine davon vor der Figur.
- **Scheinwerfer:** Lichtquelle draußen; eine Lichtbahn beginnt an der Fensterbank und reicht zum Boden; Bahn und Bodenfleck wandern,
  eine Lampe hellt Boden, Bett und Figur auf; nichts liegt über Scheibe oder Mond. Während der Durchfahrt ändern sich 42,5 % des Bildes
  (alter Fleck: 11,7 %).
- **Einschränkungen:** Der Nebel ist heller und dichter als der Standard und verändert die Bildstimmung; im Winterhof ist er vor dem
  Schnee kaum zu sehen. Der Scheinwerfer ist plausibler, aber nicht physikalisch richtig: Echtes Scheinwerferlicht fiele von unten
  schräg an die Decke, die in diesem Ausschnitt nicht zu sehen ist.
- Beides liegt in einer eigenen Probe-Stufe `probe12`, die die Kette ablehnt. **Der Standard ist nicht geändert.**

---

## 7. Welche Fehler sind noch offen?

**In der Prüfung**

1. **Kameramessung:** Füllt eine bewegte Figur das Bild, wird ihr Gang als Kamerasprung oder Schwenk gemessen. In der Testsequenz
   bleibt deshalb ein falscher Sprung (3 statt 2), der in der Endabnahme zwei Hinweise auslöst. Die Stelle ist als „unsicher“ markiert.
2. **Referenzbereiche und Messverfahren passen nicht mehr ganz zusammen:** Die Bereiche stammen aus a11, gemessen wird mit a12.
   Zoomanteil der Referenzen: 0,40–0,82 (a11) gegen 0,39–0,78 (a12). Kamerasprünge: 7–18 gegen 8–25.
3. **Kopfumriss:** Grenzfall „nah auf ein Monster mit Hörnern“ – die Regel meldet einen Fehler, den die Selbstkorrektur nicht lösen kann.
4. **Figurenabstand:** misst mit Kästen und Kopfbreiten, nicht mit dem wirklichen Umriss; nicht in der Kette.
5. **Fußsprung** am Ende des Rennens: nur Hinweis.
6. **Landegeräusche** prüft die Kontakt-Ton-Regel weiterhin nicht.
7. Die neuen Befunde in v1 und v2 habe ich nicht einzeln an Bildern nachgesehen.

**In der Kette** (gefunden, nicht behoben)

8. Rennen ohne Anlauf und Schlussschritt; ohne Platz auf der Stelle.
9. Umgedrehte Gehrichtung.
10. Zwei Monster am selben Platz; Abstandsregel ohne Figurenbreite.
11. Textanalyse überliest Wetterwörter und Ortsangaben.
12. Kameraplanung unterscheidet nicht zwischen Figur und Umgebung.

**Unverändert offen:** Ton nie von einem Menschen gehört; v1 und v2 behalten ihre Mängel; die Kette ist an vier Geschichten erprobt,
drei davon ohne Renderlauf.

---

## 8. Fehlerbilanz, getrennt geführt

| Gruppe | Zahl | Stand |
|---|---|---|
| A – die neun ursprünglichen Fehler aus Auftrag 11 | 9 | alle 9 behoben (Nr. 8 Zoom-Fehlalarm und Nr. 9 Kontakt-Ton in diesem Auftrag) |
| B – später entdeckte Prüflücken | 9 | 6 geschlossen (Kopfbedeckungen; fehlende und doppelte Töne; letzte Einstellung ohne Messwert; übersehener Kamerasprung; Testinventar las alte Datei; Fingerabdruck ohne festen Vergleichswert), 1 teilweise (bewegte Figur als Kamerabewegung), 2 offen (Figuren ineinander: nur Messwerkzeug; Fußsprung) |
| C – Fehler in meinen Zwischenständen dieses Auftrags | 10 | alle vor dem Abschluss durch Tests oder Sichtkontrolle gefunden und behoben; im Bericht einzeln aufgeführt |

---

## 9. Welche Produktionsstandards sind unverändert?

| Standard | Nachweis |
|---|---|
| Filme v1 und v2 | MD5 `862bd57113518069f8f925c18beeab17`, `f411208ea484db369a940815b56b57d9` – wie vorher |
| Figuren, Outfits, Gesichter, Monster | Fingerabdruck-Tests bestanden; die Dateien sind nicht angefasst |
| Schauplätze in den Stufen `True`, `voll`, `deutlich` | 15 Fingerabdrücke gleich den festen Vergleichswerten |
| Regie-Standard `OPTIONEN_A10` | weiter der Standard; der alte Weg liefert die Demo aus Auftrag 10 unverändert: 17 von 17 Vergleichen |
| `voll` als Standard, `deutlich` als wählbare Stufe | unverändert; die Probe-Stufe ist in der Kette nicht wählbar |
| Referenzbereiche der Endabnahme | nicht angefasst |
| Vorschläge V1 bis V11 | nicht umgesetzt |

**Zwei Hinweise, die du kennen musst:**

1. **Die Prüfregeln sind strenger (Standard a12).** Das ist genau, was die Punkte 1.1 und 1.2 des Auftrags verlangen – und es
   entspricht den Vorschlägen V12 und V13, die in Bericht 13 auf Freigabe warteten. Ich habe den Auftrag als Freigabe dafür
   verstanden. Alte Berichte lassen sich mit `--regelstand a11` Byte für Byte nachstellen.
2. **Die Kameramessung der Endabnahme rechnet mit a12.** Sonst wäre der Fehlalarm nicht behoben. Die alten Werte liefert `--verfahren a11`.

Beides betrifft die Prüfung, nicht die Herstellung. Kein Film, keine Figur und kein Schauplatz der bestehenden Stufen sieht anders aus.

---

## 10. Welche Freigaben stehen weiterhin aus?

**Unverändert offen (aus Bericht 13):** V1 Gang-Standard · V2 Fußgelenk · V3 kalibrierte Toleranzen und Filmkorn · V4 `deutlich` als
Standard · V5 Augenringe des Krampus · V6 Kette als Standardweg · V7 Zeiten in Sekunden · V8 Bibliothek neu aufbauen · V9 Gesichtsdetails
und Kontakt-Ton in der Endabnahme · V10 erster vollständiger Film · V11 Regie-Standard `OPTIONEN_A11`.

**Mit diesem Auftrag umgesetzt:** V12 (Kontakt-Ton mit `schritt_weich`) und V13 (Kopfbedeckungen). Falls das nicht als Freigabe
gemeint war, stelle ich den Standard auf a11 zurück.

**Neu:**

| Nr. | Vorschlag |
|---|---|
| V14 | Referenzbereiche der Kamerakennzahlen mit dem korrigierten Verfahren neu ableiten |
| V15 | Entscheiden, ob „nah auf ein Monster“ Hörner anschneiden darf |
| V16 | Figurenabstand und Kamera-Abgleich als Prüfschritte in die Kette aufnehmen |
| V17 | Fehler der Kette beheben: Rennen, Platz zum Wegrennen, eigener Platz je Monster, Abstand nach Breite |
| V18 | Textanalyse erweitern: Nebel, Donner, „in der Ferne“, Ortsangaben |
| V19 | Probe-Stufe (Nebel, Scheinwerfer) übernehmen oder verwerfen |
| V20 | Fußsprung als eigene Regel (Fehler statt Hinweis) |

**Weiter gesperrt und nicht geschehen:** kein 30-Sekunden-Film, kein neuer Film „Drei Wesen“, keine Standardumstellung.

---

## 11. Ehrliche Bewertung (eigene Schätzung, 1–10)

| Bereich | Note | Begründung |
|---|---|---|
| Kopfbedeckungen | 8 | Lücke geschlossen, an echten Figuren und an der bekannten Sequenz belegt. Abzug: ein Grenzfall offen |
| Kontakt-Ton | 8 | alle verlangten Fälle, Auswirkungen beziffert. Abzug: Landegeräusche fehlen |
| Zoom-Fehlalarm | 7 | sechs Ursachen belegt, Fehlalarm weg, 21 von 22 Clips richtig. Abzug: falscher Sprung bei bildfüllender Figur; Referenzbereiche passen nicht mehr ganz; Testclips in halber Auflösung |
| Drei Geschichten | 6 | Der Test hat seinen Zweck erfüllt und deutliche Fehler offengelegt. Behoben ist davon nichts |
| Umgebungsproben | 6 | Nebel messbar sichtbar, Scheinwerfer plausibler. Abzug: nur Probe, Geschmack ungeprüft, Scheinwerfer physikalisch vereinfacht |
| Fehlerbilanz und Tests | 8 | Zählweise geklärt, zwei echte Schwächen der Testbuchführung gefunden und behoben |
| Zustand der Kette | 4 | unverändert – und jetzt ist belegt, dass sie für andere Geschichten noch nicht taugt |
| **Auftrag 12 insgesamt** | **7** | Die Prüfung ist nachweislich besser und ehrlicher gezählt. Was sie jetzt findet, ist nicht behoben, und nichts hat ein Mensch angesehen oder angehört |

---

## 12. Zum Nachprüfen

```bash
cd animationsstudio
python qa/alle_tests.py                                   # alle Tests (rund 10 Minuten, braucht Blender)
blender -b --factory-startup -P skripte/17_kopfumriss_pruefen.py -- --bilder     # Kopfbedeckungen an echten Figuren
python qa/selbsttest_pruefwerkzeuge.py                    # darin 31 neue Fälle zu Kopfumriss und Kontakt-Ton
python qa/kameramessung_selbsttest.py                     # 22 Clips mit bekannter Kamera, altes und neues Verfahren
python qa/kamera_abgleich.py projekte/test_kette/ausgabe/vermessung qa/berichte/kette_test_kette_a12_metrik.json
python qa/figurenabstand.py projekte/test_c_zwei_monster/ausgabe/vermessung
python qa/a10_demo_wiederholen.py                         # alter Weg unverändert
md5sum projekte/drei_wesen/video.mp4 projekte/drei_wesen/video_v2.mp4
```

Fragen, die eine prüfende KI stellen sollte: Sind die neuen Fehlermeldungen für v1 und v2 im Bild wirklich störend? Ist die
Großaufnahme-Schwelle von 45 % sinnvoll? Reicht ein Abgleich an einer einzigen Testsequenz, um die Kameramessung für glaubwürdig zu
halten? Sind 22 Testclips in halber Auflösung genug? Und: Hat ein Mensch die Clips angesehen und den Ton gehört? – Nein.
