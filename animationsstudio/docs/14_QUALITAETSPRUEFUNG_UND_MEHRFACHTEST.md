# 14 – Qualitätsprüfung absichern und Produktionskette breiter testen (Auftrag 12)

Stand: 29.11.2026. Dieser Bericht beschreibt nur, was gemessen oder ausgeführt wurde. Wo etwas nicht gelöst ist, steht es dabei.
Es wurde **kein Film produziert**: Es entstanden Prüfwerkzeuge, Testfälle, drei kurze Testgeschichten (ohne Renderlauf durch die
Kette) und Probeclips von 2,5 bis 4 Sekunden.

Begriffe: **a11** = Stand der Prüfregeln bzw. der Kameramessung bis Auftrag 11. **a12** = Stand nach diesem Auftrag. Beide Stände
lassen sich weiter aufrufen (`--regelstand a11`, `--verfahren a11`), damit ältere Berichte nachstellbar bleiben.

---

## 0. Kurzfassung

### 0.1 Abnahmekriterien

| Nr. | Kriterium | Ergebnis | Beleg |
|---|---|---|---|
| 1 | Die Mützenprüfung erkennt den bekannten Bommel-Anschnitt | **erfüllt**: Fehler `kopfumriss_stehend`, 11,0–13,7 s, Rand oben, Teil Bommel, 142,7 Bildpunkte | 1.1, `projekte/test_kette/nachpruefung_a12/` |
| 2 | Die Kontakt-Ton-Prüfung erkennt und bewertet `schritt_weich` | **erfüllt**: alle Schritt-Töne werden geprüft, dazu fehlende und doppelte Töne | 1.2 |
| 3 | Zoom-Fehlalarm behoben, Kamerabewegungen werden unterschieden | **erfüllt, mit einer offenen Grenze**: Endabnahme der Testsequenz misst 0,4 statt 0; 21 von 22 Clips mit bekannter Kamera richtig erkannt. Offen: Füllt ein gehendes Monster das Bild, wird sein Gang als Kamerasprung gezählt | 1.3 |
| 4 | Drei unterschiedliche Geschichten laufen durch Planung und Prüfung | **erfüllt**: A, B und C laufen durch alle Stufen. Die Ergebnisse sind nicht gut: A fällt in der Prüfung durch, in C berühren sich die Figuren | 2 |
| 5 | Grenzen und Fehler offen dokumentiert | Abschnitte 1.3.6, 2.5, 3.3, 7 | |
| 6 | Alle bestehenden Tests erneut ausgeführt | **erfüllt**: 371 von 372 Testfällen in 14 Testschritten, zweimal mit gleichem Ergebnis | 6 |
| 7 | Alte Produktionsstandards und Fingerabdrücke unverändert | **erfüllt**, mit zwei Hinweisen (siehe 0.2) | 5 |

### 0.2 Was du wissen musst, bevor du weiterliest

1. **Die Prüfung ist strenger geworden, und das ändert Prüfergebnisse.** Die Punkte 1.1 und 1.2 des Auftrags verlangen genau das, was
   in den Berichten 13 als Vorschläge V13 und V12 auf deine Freigabe wartete. Ich habe sie deshalb umgesetzt. Der neue Regelstand a12
   ist der Standard der Bildanalyse. Die Filme v1 und v2 sind unverändert, aber die Bildanalyse meldet für sie mehr Fehler als vorher
   (v1: 15 → 24, v2: 9 → 10). Die alten Berichte bleiben gültig und lassen sich mit `--regelstand a11` Byte für Byte nachstellen.
2. **Die Kameramessung der Endabnahme rechnet jetzt anders (a12).** Die Referenzbereiche in `qa/referenzbereiche.json` sind unverändert
   und wurden mit dem alten Verfahren gemessen. Für den Anteil der Zoomfahrten ändert das fast nichts (0,40–0,82 gegen 0,39–0,78). Für die
   Zahl der Kamerasprünge schon: Referenz 1 hat nach dem neuen Verfahren 25 statt 18. Eine Neuableitung der Bereiche ist ein
   Produktionsstandard und braucht deine Freigabe (Vorschlag V14).
3. **Die Kette hat an den neuen Geschichten deutliche Schwächen gezeigt.** Die Figur rennt praktisch auf der Stelle (A), die
   Textanalyse überliest „Nebel“ und Ortsangaben wie „hinter ihm“ (B, C), zwei Monster werden an denselben Platz gestellt (C).
   Ich habe diese Fehler dokumentiert und **nicht** behoben: Der Auftrag verlangt die Prüfung, und das Studio soll im bisherigen
   Zustand bleiben.
4. **Nichts davon hat ein Mensch angesehen oder angehört.** Bilder habe ich selbst betrachtet, Ton kann ich nicht hören.

---

## 1. Bekannte QA-Lücken

### 1.1 Mützen und Kopfbedeckungen

**Ursache der Lücke.** `qa/szene_vermessen.py` vermaß als „Kopf“ nur die Teile, deren Name auf `.Kopf` endet (Hauptfigur), bzw. die
Gesichtsteile (Monster). Mütze, Bommel, Haare, Schirm, Hörner und Ohren gehörten nicht dazu. Die Regel „Kopf angeschnitten“ sah
deshalb einen vollständigen Kopf, wenn nur der Bommel aus dem Bild ragte.

**Neue Messung.** Die Vermessung schreibt je Bild und Figur zusätzlich den **Kopfumriss**: alle sichtbaren, deckenden Teile, die am
Kopfknochen oder an einem seiner Kindknochen hängen – unabhängig vom Namen des Teils. Gezählt werden nur Punkte auf oder über der
Kinnlinie. So zählt langes Haar neben dem Gesicht mit, Haar, das über die Schulter herabhängt, aber nicht. Durchscheinende Teile
(Atemwolke, Augenschein) zählen nicht. Die alten Messfelder sind unverändert.

**Neue Regel (Regelstand a12 von `qa/videoanalyse.py`).** Ragt der Kopfumriss oben, links oder rechts mehr als 2 Bildpunkte
(bei 1080 × 1920) aus dem Bild, während der Kopf selbst zu mindestens 98 % sichtbar ist, gilt:

| Befund | Urteil | Wann |
|---|---|---|
| `kopfumriss_stehend` | FEHLER | die Figur steht |
| `kopfumriss_auftritt` | HINWEIS | die Figur bewegt sich mehr als 5 cm (Auftritt, Abgang); kurze Strecken unter 1 s werden dafür auf 1 s erweitert |
| `kopfumriss_grossaufnahme` | in Ordnung | der Kopf füllt mehr als 45 % der Bildhöhe (gewollter Anschnitt) |

Der untere Bildrand zählt nicht. Ist der Kopf selbst angeschnitten, meldet weiter die ältere Regel `anschnitt_stehend`.

**Testfälle des Auftrags** (`skripte/17_kopfumriss_pruefen.py`, echte Figuren aus der Bibliothek, Kamera so gestellt, dass der Bildrand
an einer berechneten Stelle liegt):

| Verlangter Fall | Ergebnis | Zusätzlich geprüft |
|---|---|---|
| Mütze vollständig sichtbar: bestanden | kein Befund | im gerenderten Bild liegt in der obersten Bildzeile nichts von der Figur |
| Bommel oben angeschnitten: Fehler | FEHLER `kopfumriss_stehend`, Rand oben, Teil Bommel | gemessener Überstand = aus der Geometrie berechneter (höchstens 1 Bildpunkt Abweichung); im gerenderten Bild liegt der Bommel in der obersten Zeile; der Regelstand a11 meldet nichts (die alte Lücke, nachgestellt) |
| Hut seitlich angeschnitten: Fehler | FEHLER, Rand links, Teil `Hut_Krempe` (ein Test-Hut am Kopfknochen: die Regel hängt an keinem Namen); Schirm der Kappe: FEHLER, Rand rechts | der Hut sitzt wirklich auf dem Kopf (Voraussetzung des Falls) |
| Haare angeschnitten: nach der Bildrandregel | Haare oben: FEHLER. Haar auf Kopfhöhe seitlich: FEHLER. Haar, das unterhalb des Kinns herabhängt (Porträt der Mittagsfrau): kein Befund | die Frisur ragt wirklich über den Kopf hinaus |
| Normale Kopfbewegung ohne Anschnitt: kein Fehlalarm | kein Befund beim Nicken | der Umriss bewegt sich dabei wirklich (Bommel schwingt mehr als 1 % der Bildbreite) |

Dazu: Großaufnahme mit angeschnittenem Bommel (gewollt), Figur geht aus dem Bild (Hinweis statt Fehler), Krampus mit angeschnittenen
Hörnern (FEHLER, die Regel gilt für alle Figuren), Atemwolke ragt aus dem Bild (kein Befund), Toleranz 1 Bildpunkt (kein Befund) und
4 Bildpunkte (FEHLER). **25 von 25 bestanden** (`qa/berichte/kopfumriss_auftrag12.md`). Dieselbe Regel prüfen 13 Fälle mit
künstlichen Zahlen in `qa/selbsttest_pruefwerkzeuge.py` und 6 Fälle in `qa/selbstkorrektur_selbsttest.py`.

**Bekannte Testsequenz.** Die Testsequenz aus Auftrag 11 wurde nicht neu gerendert, sondern neu vermessen
(`skripte/16_kette_nachmessen.py`; alle alten Messfelder sind gleich, es ist nachweislich dieselbe Bildfolge):

| Regelstand | Urteil | Befunde |
|---|---|---|
| a11 | bestanden mit Hinweisen, 0 Fehler, 1 Hinweis | Byte für Byte gleich mit dem Bericht aus Lauf 3 |
| a12 | durchgefallen, 1 Fehler, 3 Hinweise | **FEHLER `kopfumriss_stehend`: Szene 2, Hauptfigur, 11,00–13,70 s, Rand oben, Teil Bommel, 142,7 Bildpunkte.** Hinweise: Horn des Krampus am rechten Rand (4,43–4,53 s, 20,3 Bildpunkte) und am linken Rand (6,77–7,27 s, 13,0 Bildpunkte), beides beim Gehen, dazu der Hinweis „Tempo“ von vorher |

Die beiden Horn-Hinweise habe ich an den gerenderten Bildern nachgesehen: Die Hornspitzen berühren dort tatsächlich den Bildrand.

**Selbstkorrektur.** `studio/selbstkorrektur.py` kennt den neuen Befund. In einem Lauf der Kette ohne Rendern (Kopie des Projekts)
behebt sie den Bommel-Anschnitt in zwei Versuchen (Ausschnitt 0,31 m höher und 10 % weiter); die Kontrolle meldet danach 0 Fehler
und 3 Hinweise. Das ist nicht gerendert.

**Grenzen.** (1) Die Regel erfasst, was am Kopfknochen hängt. Ein Gegenstand in der Hand (Rute, Sichel) gehört nicht dazu.
(2) Die Schwelle „Großaufnahme ab 45 % Bildhöhe“ ist eine Festlegung. Geschichte A zeigt einen Grenzfall: In der Einstellung
„nah auf den Krampus“ füllt sein Kopf 40,5 % der Bildhöhe, die Hörner sind an drei Seiten angeschnitten, und die Regel meldet einen
Fehler, den die Selbstkorrektur nicht beheben kann (Abschnitt 2.2). Ob dieser Anschnitt gewollt ist, musst du entscheiden (V15).

### 1.2 Kontakt-Ton-Regel

**Ursache der Lücke.** Die Regel kannte nur die Töne `stampfen`, `schritt` und `tritt`. `schritt_weich` (die Schritte der Hauptfigur)
wurde nicht geprüft, obwohl die Berichte 11 und 12 es so beschrieben. Außerdem suchte sie zu jedem Ton den nächsten Fußkontakt:
Ein fehlender oder ein doppelter Ton fiel nicht auf.

**Neue Regel (a12).** Geprüft werden `stampfen`, `schritt`, `tritt` und `schritt_weich`.

- **Kontaktpunkt** = das Bild, in dem der tiefste Punkt eines Fußes von mehr als 1 cm auf höchstens 1 cm über dem Boden sinkt.
  Setzen beide Füße innerhalb von 2 Bildern auf, ist es ein Kontakt („L+R“).
- **Eins zu eins:** Jeder Ton wird genau einem Kontakt zugeordnet (innerhalb von ±0,5 s), jeder Kontakt höchstens einem Ton.
  Nennt der Ton seine Figur, zählen nur deren Kontakte.
- **Synchron** ist ein Ton nur am Kontaktpunkt. Toleranz wie bisher: bis 45 ms zu früh oder 125 ms zu spät synchron; bis 90 ms zu
  früh oder 185 ms zu spät Hinweis; darüber FEHLER.
- **Doppelter Ton** (zwei Töne für einen Kontakt): FEHLER `kontakt_ton_doppelt`.
- **Fehlender Ton:** Kontakt ohne Ton mitten in einer vertonten Schrittfolge: FEHLER `kontakt_ton_fehlt`; am Anfang oder Ende der
  Folge: HINWEIS `kontakt_ton_fehlt_rand`. Eine Schrittfolge ganz ohne Schritt-Ton ist kein Befund, steht aber im Bericht.
- **Ton ohne Kontakt** (die Figur steht): FEHLER.
- Nicht geprüft werden weiterhin Landegeräusche (`landen`, `landen_fern`).

**Testfälle des Auftrags** (`qa/selbsttest_pruefwerkzeuge.py`, 18 neue Fälle, alle bestanden):

| Verlangter Fall | Geprüft mit | Ergebnis |
|---|---|---|
| Kinderschritte links und rechts | 5 Schritte, Töne genau auf dem Kontakt | 5 geprüft, alle synchron |
| Krampus-Stampfer | 5 Stampfer auf den Kontakten | 5 synchron |
| normale Schritte und Tritte | `schritt`, `tritt` | geprüft, synchron |
| fehlende Geräusche | mitten in der Folge / am Ende der Folge / Folge ganz ohne Ton | FEHLER / HINWEIS / kein Befund, aber gelistet |
| Geräusche mit falschem Zeitpunkt | 1, 2, 3 Bilder zu früh; 3, 5, 7 Bilder zu spät | synchron, Hinweis, FEHLER; synchron, Hinweis, FEHLER |
| doppelte Geräusche | zwei Töne für einen Kontakt | FEHLER `kontakt_ton_doppelt`, die übrigen bleiben synchron |

Dazu: Ton ohne jeden Kontakt (FEHLER), beide Füße gleichzeitig (ein Kontakt), zwei Figuren mit eigenen Tönen (kein Verrechnen
zwischen Figuren), und der Regelstand a11 prüft `schritt_weich` weiterhin nicht (die alte Lücke, nachgestellt).

**Ergebnis an der Testsequenz.** a11 prüfte 5 Töne (Stampfer). a12 prüft 10: alle synchron (Versatz 0 ms), kein Kontakt ohne Ton.

**Auswirkungen auf die älteren Prüfungen von v1 und v2.** Die Filme sind unverändert (MD5 siehe Abschnitt 5). Ausgewertet wurden ihre
gespeicherten Szenen mit beiden Regelständen (`qa/regelvergleich.py`; Berichte `qa/berichte/drei_wesen_regelvergleich.md` und
`drei_wesen_v2_regelvergleich.md`):

| Film | a11 | a12 | Was sich ändert |
|---|---|---|---|
| v1 | 15 Fehler, 56 Hinweise | 24 Fehler, 58 Hinweise | **Kontakt-Ton:** 4 Schritte der Hauptfigur liegen 167 ms vor dem Kontakt (neu: 4 FEHLER). Die drei Stampfer des Krampus werden bewertet wie vorher (1 FEHLER mit 167 ms, 2 Hinweise mit 67 ms zu früh); neu ist nur, dass beide Hufe als ein Kontakt zählen, weil sie im selben Bild aufsetzen. **Kopfumriss:** 5 Fehler (Ährenkranz der Mittagsfrau oben 7,47–7,83 s; Horn des Krampus oben 12,10–12,57 s; Ohr des Krampus rechts 13,03–14,07 s; Haar der Hauptfigur links 25,20–25,50 s und 25,60–26,17 s), 2 Hinweise |
| v2 | 9 Fehler, 38 Hinweise | 10 Fehler, 42 Hinweise | **Kontakt-Ton:** Die 4 Schritte der Hauptfigur werden jetzt geprüft und sind synchron (+67 bis +100 ms); ein Kontakt des Krampus bei 12,0 s hat keinen Ton (Hinweis). **Kopfumriss:** 1 Fehler (Ohr des Krampus rechts, 13,03–14,07 s, 90,6 Bildpunkte), 3 Hinweise, 1 gewollter Anschnitt in der Großaufnahme |

Der a11-Bericht von v2 ist Byte für Byte gleich mit dem gespeicherten Bericht aus Auftrag 10. Kein Befund von a11 ist in a12
verschwunden.

**Nicht bewertet:** Ob die neuen Befunde in v1 und v2 im Bild stören, habe ich nur für die Testsequenz an gerenderten Bildern
nachgesehen. Für v1 und v2 stehen Zeit, Figur, Teil und Überstand in den Berichten; angesehen habe ich sie nicht einzeln.

### 1.3 Zoom-Fehlalarm in `qa/videometrik.py`

**Befund aus Auftrag 11.** Die Endabnahme der Testsequenz meldete „Anteil der Einstellungen mit Zoomfahrt: 0“ (FEHLER), obwohl
zwei der vier Einstellungen Push-ins sind.

#### 1.3.1 Die tatsächliche Ursache

Es ist nicht ein Fehler, sondern es sind sechs, die zusammenwirken. Jeder ist an der Testsequenz gemessen, und jeder betrifft
nicht nur diese Sequenz:

| Nr. | Ursache | Beleg |
|---|---|---|
| U1 | **Das letzte Bild eines Videos ließ sich nicht holen.** Das Werkzeug holte Bild *i* mit einem Zeitsprung auf *i*/30 s, gerundet auf 4 Stellen; rundete der Wert auf, kam Bild *i* + 1, am Videoende gar keins. Zusätzlich lag das Ende der letzten Einstellung ein Bild hinter dem Video | Die **letzte Einstellung jedes Videos** blieb ohne Messwert – in allen acht gespeicherten Messberichten, auch in denen der drei Referenzvideos |
| U2 | **Schlussblende.** Gemessen wird vom ersten zum letzten Bild einer Einstellung. Die letzten Bilder der Testsequenz sind abgeblendet (Helligkeit 68,8 → 13,7) | Der zweite Push-in ließ sich nicht vergleichen |
| U3 | **Ein großer Kamerasprung wurde übersehen.** Ein Sprung galt nur, wenn die Bild-zu-Bild-Ähnlichkeit einbrach UND sich die Bilder davor und danach über Merkmale vergleichen ließen – bei einem großen Sprung geht das oft nicht | Der geplante Sprung bei Bild 105–118 (Totale → Nah, 55 % der Bildbreite) fehlte; die „Einstellung“ 0–183 lief über zwei Einstellungen und blieb ohne Messwert |
| U4 | **Einstellungen ohne Messwert fielen stillschweigend aus der Statistik.** | Von 4 Einstellungen hatten 2 einen Wert – genau die zwei ohne Zoom. Ergebnis „0 %“. Bei den Referenzen fehlten 4 von 46, 3 von 36 und 4 von 47 |
| U5 | **Die Messung folgte der Figur statt der Kamera.** Der Vergleich nahm die Bewegung mit den meisten Bildmerkmalen | Der Gang des Krampus wurde als Kamerasprung gezählt (6,17 s, −15,4 % der Bildbreite); der erste Push-in wurde mit −50 % seitlicher Bewegung gemessen (das gehende Kind) |
| U6 | **Zu wenige Bildmerkmale.** Flächig gemalte Kulissen haben kaum Punkte, an denen sich zwei Bilder vergleichen lassen | Im Winterhof bei Schneefall: 389 Merkmale im ganzen Bild, nur 13 passende – und die folgen dem gehenden Kind (−50 % der Bildbreite) |

#### 1.3.2 Die Korrektur (Verfahren a12, keine Sonderregel)

`qa/videometrik.py --verfahren a12` (Standard); `--verfahren a11` rechnet genau wie vorher.

1. **Genauer Bildzugriff** (Zeitsprung auf die Mitte vor dem Bild); das Ende einer Einstellung liegt nie hinter dem letzten Bild.
2. **Dunkle Bilder an den Enden** einer Einstellung werden übersprungen.
3. **Kamerasprung:** zusätzlich ist jede Folge schneller Bildbewegung ein Kandidat. Ein Sprung gilt, wenn **zwei von drei
   unabhängigen Messungen** ihn bestätigen: Merkmale, aufsummierte Bewegung der Zwischenbilder, direkte Ausrichtung Bild für Bild.
   Verworfene Kandidaten stehen im Bericht.
4. **Einstellungen ohne Messwert werden gezählt.** Sind weniger als 75 % messbar, ist der Zoomanteil „nicht messbar“ statt einer Zahl.
5. **Merkmale zählen nach Fläche**, nicht nach Anzahl (höchstens 3 je Bildfeld).
6. **Ein zweites Messverfahren:** die direkte Ausrichtung über alle Bildpunkte (Kanten und Flächen). Bewegte Bildteile – eine
   Figur, Schnee – verlieren dabei ihr Gewicht. Je Einstellung laufen beide Verfahren; der Bericht nennt, welches gilt, ob sie
   einig sind und ob die Messung unsicher ist.

Dazu bestimmt das Werkzeug je Einstellung die **Art der Kamerabewegung**:

| Art | Bedingung |
|---|---|
| `push_in` / `pull_out` | Maßstab ändert sich um mehr als 0,3 %/s (dieselbe Grenze wie bisher für „Zoomfahrt“) |
| `schwenk` | das Bild wandert um mehr als 0,3 %/s, **alle Bildteile gleich weit** (die Kamera dreht sich) |
| `fahrt` | das Bild wandert, **die Bildteile verschieden weit** (Parallaxe: die Kamera fährt). Das ist, was das Studio im Drehplan „Schwenk“ nennt |
| `statisch` | nichts davon; Kombinationen mit „+“ |

#### 1.3.3 Testfälle: Clips mit genau bekannter Kamerabewegung

`skripte/18_kameraproben.py` baut echte Schauplätze, bewegt die Kamera mit den Funktionen aus `studio/kamera.py` und schreibt zu
jedem Clip die gebaute Bewegung auf (`qa/kameraproben/soll.json`) – aus der Kamera berechnet, nicht aus dem Bild.
`qa/kameramessung_selbsttest.py` misst die Clips und vergleicht Anzahl, Art, Zoomrate (Toleranz 0,3 %/s) und seitliche Bewegung.
Für den Schwenk wird die Kamera gedreht – nur in diesem Test, denn die Kamera des Studios dreht sich nie.

| Fall | gebaut | erkannt (a12) | Zoom gebaut → gemessen (%/s) | altes Verfahren a11 | Ergebnis |
|---|---|---|---|---|---|
| **Die sechs verlangten Bewegungsarten (ohne Figur, Umgebung steht)** | | | | | |
| `statisch` | Kamera steht | statisch | 0,0 → 0,0 | kein Messwert | bestanden |
| `push_in` | Zoom hinein, 3 %/s | Push-in | 3,06 → 3,06 | kein Messwert | bestanden |
| `pull_out` | Zoom heraus, 1,5 %/s | Pull-out | -1,48 → -1,48 | kein Messwert | bestanden |
| `schwenk` | Schwenk (Kamera dreht), 2,7 %/s, kein Zoom | Schwenk | 0,0 → 0,0 | kein Messwert | bestanden |
| `fahrt` | Kamerafahrt seitlich, 2,7 %/s, kein Zoom | Fahrt | 0,0 → -0,0 | kein Messwert | bestanden |
| `zoom_schwenk` | Zoom 3 %/s und Schwenk 2,7 %/s zugleich | Push-in + Schwenk | 3,06 → 3,08 | kein Messwert | bestanden |
| **Ergänzungen: Kombinationen, Grenzwerte, zweiter Schauplatz** | | | | | |
| `zoom_fahrt` | Zoom und Fahrt zugleich (die Kombination des Studios) | Push-in + Fahrt | 3,06 → 3,07 | kein Messwert | bestanden |
| `pull_out_fahrt` | Zoom heraus und Fahrt nach links, Gasse | Pull-out + Fahrt | -1,48 → -1,49 | kein Messwert | bestanden |
| `ruhig` | sehr langsamer Zoom, 0,6 %/s | Push-in | 0,6 → 0,6 | kein Messwert | bestanden |
| `fast_statisch` | Zoom 0,15 %/s – unter der Grenze, gilt als statisch | statisch | 0,15 → 0,15 | kein Messwert | bestanden |
| `fahrt_hoch` | Fahrt nach oben, 2 %/s | Fahrt | 0,0 → 0,01 | kein Messwert | bestanden |
| `verfolgung` | schnelle Fahrt, 12 %/s – darf kein Kamerasprung sein | Fahrt | 0,0 → -0,04 | kein Messwert | bestanden |
| `statisch_gasse` | Kamera steht, Gasse | statisch | 0,0 → 0,0 | kein Messwert | bestanden |
| `push_in_gasse` | Zoom hinein, Gasse | Push-in | 3,06 → 3,06 | kein Messwert | bestanden |
| **Wie in der Produktion: Umgebung bewegt sich (Schnee), Figur geht durchs Bild** | | | | | |
| `statisch_schnee` | Kamera steht, es schneit | statisch | 0,0 → 0,0 | kein Messwert | bestanden |
| `push_in_kind` | Zoom hinein, Kind geht durchs Bild, Schnee | Push-in | 2,72 → 2,7 | kein Messwert | bestanden |
| `fahrt_kind` | Fahrt, Kind geht durchs Bild, Schnee | Fahrt | 0,0 → 0,0 | kein Messwert | bestanden |
| `statisch_krampus` | Kamera steht, Krampus geht durch die Totale | statisch | 0,0 → 0,01 | kein Messwert | bestanden |
| `sprung` | Zoom hinein, dann Kamerasprung auf einen engeren Ausschnitt, dann Stand | Push-in → statisch; 1 Sprung | 3,02 → 3,0; 0,0 → 0,0 | kein Messwert | bestanden |
| `schlussblende` | Zoom hinein, am Ende Abblende ins Schwarze | Push-in | 2,72 → 2,7 | kein Messwert | bestanden |
| **Bekannte Grenzen** | | | | | |
| `ranfahrt` | Kamera fährt nach vorn (kein Zoom der Brennweite) | Push-in | 0,34 bis 3,74 je Ebene → 2,44 | kein Messwert | bestanden |
| `nah_krampus` | Kamera steht, der gehende Krampus füllt das Bild | Schwenk (unsicher); 1 Sprung | 0,0 → 0,07 | kein Messwert, 1 Sprung | **nicht bestanden** (bekannte Grenze) |

**Ergebnis: 21 von 22 Fällen bestanden** (131 von 135 Einzelprüfungen).
Protokoll: `qa/berichte/kameramessung_auftrag12.md`.

Das **alte Verfahren a11** liefert für 22 der 22 Clips gar keinen Messwert: Ein Clip aus einer einzigen Einstellung ist zugleich seine letzte, und die blieb immer ohne Wert (Ursache U1). Die Art der Bewegung hat a11 nie bestimmt.

Was die Zahlen zeigen: Die Zoomraten treffen auf wenige Hundertstel (3,06 gebaut, 3,06 bis 3,08 gemessen; 0,6 gebaut, 0,6 gemessen). Schwenk und Fahrt trennt die Parallaxe deutlich (Schwenk 0,4 %, Fahrt 14,9 bis 59,3 %; Grenze 5 %). Der Kamerasprung wird gefunden, obwohl sich die Bilder davor und danach nicht über Merkmale vergleichen lassen. Die Abblende stört nicht. Ein Krampus, der durch die Totale geht, bleibt ohne Einfluss – der Merkmalsvergleich allein hätte dort −72 % Schwenk gemessen.

**Nicht bestanden: `nah_krampus`.** Die Kamera steht, der Krampus geht in einer Nahaufnahme durchs Bild. Gemessen: ein Kamerasprung und ein Schwenk von −19,8 %/s – beides ist der Krampus. Die Messung kennzeichnet sich dort selbst als „unsicher“. Das ist die offene Grenze aus 1.3.6; der Fall bleibt im Test, zählt als nicht bestanden und würde auffallen, wenn eine spätere Änderung ihn löst.

#### 1.3.4 Abgleich an der Testsequenz: gemessene gegen gebaute Kamera

Neu: `qa/kamera_abgleich.py` vergleicht, was die Kameramessung im Video findet, mit der Kamera, die in den Szenen wirklich gebaut
wurde (die Vermessung schreibt je Bild Ort und Bildhöhe der Kamera).

| Bilder | gebaut | a11 gemessen | a12 gemessen |
|---|---|---|---|
| 0–104 | Push-in 2,74 %/s | – (ohne Messwert: die Einstellung lief als 0–183 über den Sprung hinweg) | **Push-in 2,72 %/s** (direkt) |
| 105–118 | Kamerasprung | **übersehen** | erkannt (2 von 3 Messungen) |
| 120–183 | Fahrt 2,76 %/s, kein Zoom | – (ohne Messwert, siehe oben) | kein Zoom (0,08 %/s), Vermerk „unsicher“; seitlich −11,6 %/s gemessen – das ist der Krampus, nicht die Kamera |
| 185–200 | **kein Sprung** (die Fahrt läuft weiter) | Sprung gemeldet (**falsch**) | Sprung gemeldet (**falsch**), siehe 1.3.6 |
| 202–215 | Fahrt 2,76 %/s, kein Zoom | kein Zoom (−0,05 %/s) | kein Zoom (−0,21 %/s), Vermerk „unsicher“ |
| 226–314 | Kamera steht | 0,0 %/s | 0,0 %/s (direkt) |
| 316–329 | Kamerasprung | erkannt | erkannt |
| 331–410 | Push-in 2,71 %/s | – (ohne Messwert: letztes Bild, Schlussblende) | **Push-in 2,65 %/s** (direkt) |
| **Anteil mit Zoomfahrt** | **0,50** (2 von 4) | **0,00** (0 von 2 messbaren) | **0,40** (2 von 5) |

„Gebaut 2,74 %/s“ ist dieselbe Fahrt, die im Drehplan mit 2,65 %/s steht: Der Plan rechnet mit Zinseszins je Sekunde, das Messwerkzeug
teilt die gesamte Vergrößerung durch die Dauer. Der Abgleich rechnet die gebaute Kamera in die Zählweise des Messwerkzeugs um.

Die **Endabnahme** der unveränderten Testsequenz mit der neuen Messung (`qa/berichte/kette_test_kette_a12_endabnahme.md`):
„bestanden mit Hinweisen“, 0 Fehler, 4 Hinweise – vorher „durchgefallen“ wegen des Fehlalarms. Zwei der vier Hinweise kommen vom
falsch gezählten Sprung (3 Kamerasprünge statt 2, 5 Einstellungen statt 4).

Am Probeclip von Geschichte C stimmt der Abgleich ganz: 3 Einstellungen, 2 Sprünge, Zoomraten 0,09 / 0,01 / 2,75 %/s gegen gebaute
0 / 0 / 2,79 %/s.

#### 1.3.5 Nachmessung aller vorhandenen Videos

Die Videos sind unverändert; gemessen wurde nur neu (`qa/metrikvergleich.py` → `qa/berichte/kameramessung_a11_gegen_a12.md`).
Das alte Verfahren liefert für alle acht Videos weiterhin genau die gespeicherten Berichte (Vergleich der ganzen Dateien).

| Video | Kamerasprünge | Einstellungen | Anteil mit Zoomfahrt | ohne Messwert | a12: unsicher |
|---|---|---|---|---|---|
| Referenz 1 | 18 → 25 | 46 → 48 | 0,57 → 0,46 | 4 → 0 | 7 von 48 |
| Referenz 2 | 7 → 8 | 36 → 37 | 0,82 → 0,78 | 3 → 0 | 10 von 37 |
| Referenz 3 | 14 → 14 | 47 → 46 | 0,4 → 0,39 | 4 → 0 | 6 von 46 |
| eigener Film „Mittagsfrau“ (Auftrag 5) | 0 → 0 | 32 → 32 | 0,69 → 0,62 | 3 → 0 | 3 von 32 |
| v1 | 4 → 3 | 10 → 9 | 0,78 → 0,78 | 1 → 0 | 3 von 9 |
| v2 | 4 → 3 | 9 → 8 | 0,62 → 0,62 | 1 → 0 | 2 von 8 |
| Testsequenz (voll) | 2 → 3 | 4 → 5 | 0,0 → 0,4 | 2 → 0 | 2 von 5 |
| Testsequenz (deutlich) | 2 → 3 | 4 → 5 | 0,0 → 0,4 | 2 → 0 | 2 von 5 |

(jeweils a11 → a12)

| Kennzahl der Endabnahme | geltender Referenzbereich (aus a11) | Bereich, der sich aus a12 ergäbe |
|---|---|---|
| Kamerasprünge | 7 … 18 | 8 … 25 |
| Einstellungen | 36 … 47 | 37 … 48 |
| Dauer einer Einstellung (Median, s) | 2,67 … 3,5 | 2,25 … 3,77 |
| Anteil mit Zoomfahrt | 0,4 … 0,82 | 0,39 … 0,78 |
| Kamerawackler | 6 … 8 | 5 … 8 |

Was daran auffällt:

- **Keine Einstellung ist mehr ohne Messwert** (vorher 1 bis 4 je Video).
- **Referenz 1 hat 25 statt 18 Kamerasprünge.** Sechs liegen an Stellen, an denen a11 keinen Sprung hatte; einer folgt unmittelbar
  auf einen schon bekannten. Ich habe mir bei den sechs das Bild vor und nach dem Sprung angesehen: Jedes Mal zeigt das zweite Bild
  einen anderen Ausschnitt (drei Zoomsprünge, zwei seitliche Sprünge, ein schneller Schwenk auf ein anderes Motiv). Mehr als
  Vorher/Nachher habe ich nicht geprüft.
- **Der Anteil der Zoomfahrten ändert sich wenig** (Referenzen 0,57 / 0,82 / 0,40 → 0,46 / 0,78 / 0,39).
- Bei v1 und v2 fällt je ein Sprung weg, den a11 gemeldet hatte (15,8 s, −18,7 % der Bildbreite). Dort hüpft der Nachtkrapp durch
  die Gasse; der Hintergrund steht (alle drei Messungen von a12: höchstens 5 %). Es war die Figur, nicht die Kamera.
- 6 bis 10 Einstellungen je Referenzvideo sind „unsicher“ (die beiden Verfahren widersprechen sich oder das Bild lässt sich nicht
  als Ganzes ausrichten).

**Folge für die Referenzbereiche.** `qa/referenzbereiche.json` ist unverändert. Die Bereiche darin wurden mit a11 gemessen; die
Endabnahme misst eigene Videos jetzt mit a12. Die rechte Spalte der letzten Tabelle zeigt, was sich aus a12 ergäbe. Für den
Zoomanteil ist der Unterschied klein, für Kamerasprünge und Dauer der Einstellungen nicht. **Ob die Bereiche neu abgeleitet werden,
ist deine Entscheidung (V14).**

#### 1.3.6 Was nicht gelöst ist

1. **Füllt eine bewegte Figur das Bild, messen alle drei Verfahren ihre Bewegung statt der der Kamera.** In der Testsequenz geht
   der Krampus in einer Nahaufnahme durchs Bild; der Hintergrund besteht dort aus wenigen glatten Flächen. Sein Gang wird weiter als
   Kamerasprung gezählt (185–200), und die seitliche Bewegung dieser Einstellung ist falsch. Die Einstellung trägt den Vermerk
   „unsicher“, der Abgleich meldet den Sprung als „falsch gemeldet“. Der Maßstab (Zoom) stimmt trotzdem. Eine Lösung allein aus dem
   Bild sehe ich nicht; bei eigenen Videos könnte die Endabnahme die gebaute Kamera aus der Vermessung nehmen (V16).
2. **Eine Fahrt in die Tiefe** (Kamera fährt nach vorn) vergrößert das Bild wie ein Zoom und zählt als Push-in.
3. **Schwenk oder Fahrt** lässt sich nur unterscheiden, wenn Bildinhalt in verschiedener Tiefe zu sehen ist. Ein Schwenk, bei dem
   sich zugleich eine Figur bewegt, kann als Fahrt erscheinen.
4. Die Testclips haben halbe Auflösung (540 × 960). An voller Auflösung ist das Verfahren an der Testsequenz, an v1, v2 und den
   Referenzen gelaufen, dort aber nur für die Testsequenz mit bekannter Kamera verglichen.

---

## 2. Produktionskette mit drei weiteren Geschichten

Die Kette `skripte/13_geschichte_zu_video.py` war bisher an einer einzigen Geschichte erprobt. Ich habe drei neue geschrieben – in
normalem Erzählton, nicht auf die Schlüsselwörter der Textanalyse zugeschnitten – und jede mit `--ohne-render` durch alle Stufen
geschickt: Textanalyse, Drehbuchprüfung, Stimme, Zeitplan, Figurenwahl, Animation, Kamera, Prüfen und Korrigieren, Storyboard,
Ton, Untertitel. Danach entstanden kurze Probeclips mit `skripte/19_kette_probeclip.py` (höchstens 8 s je Aufruf, halbe Auflösung,
ohne Ton). **Kein Film, kein vollständiger Renderlauf.**

### 2.1 Überblick

| | A – Rennen | B – Wetter und Umgebung | C – Zwei Monster |
|---|---|---|---|
| Projekt | `projekte/test_a_rennen` | `projekte/test_b_wetter` | `projekte/test_c_zwei_monster` |
| Text | 4 Sätze, 1 Szene | 4 Sätze, 2 Szenen | 4 Sätze, 1 Szene |
| Länge (aus der Stimme) | 14,2 s | 16,3 s | 14,2 s |
| Schauplatz (gewählt) | Dorfstraße | Winterhof, Gasse | Gasse |
| Figuren (gewählt) | Hauptfigur, Krampus | Hauptfigur | Hauptfigur, Krampus, Nachtkrapp |
| Einstellungen | 4 | 4 | 4 |
| Kette läuft durch | ja: Schritte 1–11 „ok“; Rendern (12), Videoprüfung (13) und Export (14) entfallen ohne Renderlauf | ja, ebenso | ja, ebenso |
| Bildanalyse (a12) nach der Selbstkorrektur | **durchgefallen: 3 Fehler, 6 Hinweise** | bestanden: 0 Fehler, 0 Hinweise | bestanden mit Hinweisen: 0 Fehler, 14 Hinweise |
| Schritt-Töne | 7 geprüft, alle synchron, 1 Kontakt ohne Ton | 4 geprüft, alle synchron | 10 geprüft, alle synchron |
| Figurenabstand (neues Werkzeug) | getrennt (2,56 m) | – (eine Figur) | **2 Hinweise: Figuren berühren sich** |
| Probeclip | `docs/clips/14_geschichte_a_rennen.mp4` (4 s) | `14_geschichte_b_winterhof.mp4`, `14_geschichte_b_gasse.mp4` (je 3 s) | `14_geschichte_c_zwei_monster.mp4` (4 s) |

Die Texte stehen in `projekte/<name>/geschichte.txt`, alle Zwischenergebnisse in `projekte/<name>/ausgabe/`.

### 2.2 Geschichte A – Rennen

> Jonas ging abends allein die Dorfstraße entlang. Plötzlich trat der Krampus aus dem Schatten. Jonas erschrak und rannte davon.
> Erst an der Laterne blieb er stehen und keuchte.

**Textanalyse:** richtig erkannt – Dorfstraße, Hauptfigur Jonas, Gehen, Krampus erscheint, Erschrecken und Rennen (in dieser
Reihenfolge), Ausdruck „entsetzt“, Keuchen. „Blieb stehen“ hat keine Entsprechung (Stehen ist der Ruhezustand).

**Was die Messung zeigt** (`ausgabe/vermessung/sz01.json`, Bild für Bild):

| Geprüft | Ergebnis |
|---|---|
| Anlauf und Gehen (0–4,2 s) | Die Figur geht mit Anlauf und Schlussschritt, 6 Schritt-Töne synchron. **Aber sie geht nach links statt nach rechts:** Das Drehbuch sagt „rechts“, die Regie dreht die Richtung um, weil rechts der (noch unsichtbare) Krampus steht und 0,3 m Platz bleiben. Sie geht 1,36 m bis x = −1,96 m – fast bis zum Bühnenrand bei −2,30 m |
| Übergang zum Rennen (7,9 s) | **Kein Anlauf.** Die Pose springt: Hinweise „Ruck“ und „Tempo“ (der Bommel legt 12 % der Bildbreite in einem Bild zurück) |
| Rennen (7,9–10,3 s) | **Die Figur rennt praktisch auf der Stelle: 0,34 m in 2,4 s** (0,14 m/s), weil bis zum Bühnenrand nicht mehr Platz ist. Die Füße rutschen (FEHLER, 3,1 cm und 11,5 cm) und schweben 0,77 s lang 3,9 cm über dem Boden (Hinweis) |
| Schlussschritt (10,3 s) | **Kein Schlussschritt.** Beim Wechsel in den Stand springen beide Füße in einem Bild um rund 10 cm. Die Bildanalyse wertet das als Fußkontakt ohne Ton (Hinweis) und als Ruck (Hinweis) – nicht als Fehler |
| Bodenkontakt | beim Gehen in Ordnung, beim Rennen nicht (siehe oben) |
| Kamera | Einstellung 2 „nah auf den Krampus“: Hörner an drei Seiten angeschnitten (FEHLER `kopfumriss_stehend`; die Selbstkorrektur gibt nach 2 Versuchen auf: „nicht automatisch lösbar“). Einstellung 4 „halbnah auf beide“: Die Figuren stehen 2,9 m auseinander, deshalb wird daraus eine Totale; das Keuchen der kleinen Figur ist kaum zu sehen |

Die Prüfung fällt also **zu Recht** durch. Die Selbstkorrektur kann nur den Bildausschnitt ändern; an der Bewegung ändert sie nichts.
Im Probeclip sieht man die Figur mit Laufbewegung vor demselben Zaunstück bleiben.

### 2.3 Geschichte B – Wetter und Umgebung

> Lena stand im verschneiten Hof vor dem Stall. Der Wind heulte, und der Schnee fiel immer dichter.
>
> Später ging Lena durch die dunkle Gasse. Dichter Nebel zog über das Pflaster, und in der Ferne grollte ein Gewitter.

| Im Text | Was die Kette daraus macht | Passt es? |
|---|---|---|
| verschneiter Hof, Stall | Schauplatz Winterhof (Haus mit Schneedach, fallender Schnee) | ja; ein Stall ist nicht da, nur ein Wohnhaus |
| „der Wind heulte“ | Ton `wind_auf` bei 3,9 s; die Stufe `voll` hat ohnehin Böen im Schnee | teilweise: der Wind ist nicht stärker als in jeder anderen Winterhof-Szene |
| „der Schnee fiel immer dichter“ | nichts (kein Wetter gesetzt) | **nein**: „immer dichter“ wird nicht erkannt, die Schneemenge bleibt gleich |
| dunkle Gasse | Schauplatz Gasse | ja |
| „dichter Nebel zog über das Pflaster“ | **nichts: „Nebel“ ist kein Wort der Textanalyse.** Die Gasse hat in der Stufe `voll` immer Nebelband und Schwaden | nur zufällig: Der Nebel ist da, aber nicht dichter als sonst, und seine Bewegung ist in 2 s nicht zu sehen (Abschnitt 3) |
| „in der Ferne grollte ein Gewitter“ | Wetter `gewitter` für die ganze Szene: Regen über der Figur, Blitz bei 14,0 s. Kein Donner im Ton (es gibt kein solches Geräusch) | **nein**: „in der Ferne“ wird überlesen; es regnet in Strömen, und über der Gasse steht weiter ein heller Vollmond |

Die Bildanalyse besteht ohne Befund. Die Selbstkorrektur hat dafür zwei Einstellungen angepasst: In beiden „halbnah“-Einstellungen
waren Kopf bzw. Mütze oben angeschnitten (alte Regel `anschnitt_stehend`, neue Regel `kopfumriss_stehend`); beides wurde in je 3 Versuchen behoben. Die Bildanalyse prüft nicht,
ob die Umgebung zum Text passt; das kann keine der Regeln.

**Kamera:** Der Satz über Nebel und Gewitter bekommt die Einstellung „halbnah auf die Hauptfigur“ (5,7 s lang). Man sieht die
Figur, Regenstriche und einen grauen Schleier – von der Gasse, dem Nebel am Boden und dem Himmel fast nichts. Für einen Satz,
der die Umgebung beschreibt, wäre eine Totale richtig. Die Planung kennt diese Unterscheidung nicht.

Die Geschichte ist mit 16,3 s länger als die Rendersperre von 15 s; ein Testrender würde den Schluss abschneiden.

### 2.4 Geschichte C – Zwei Monster

> Tom ging durch die enge Gasse. Vor ihm stampfte der Krampus heran und rasselte mit der Kette. Tom wich zurück.
> Da flatterte hinter ihm der Nachtkrapp auf die Mauer und starrte ihn an.

**Textanalyse:** erkennt beide Monster, Gehen, Stampfen, Kettenrasseln, Zurückweichen, Flügelschlag und die Mimik „lauern“.
**Überlesen werden alle Ortsangaben:** „vor ihm“, „hinter ihm“, „auf die Mauer“.

| Geprüft | Ergebnis |
|---|---|
| Räumliche Trennung Kind – Krampus | Das Kind geht 0,81 m nach links (wieder umgedreht, siehe A). Der Krampus stampft 0,93 m auf das Kind zu und hält genau den Mindestabstand von 0,9 m (Mitte zu Mitte). Er ist aber mit erhobenem Arm und Rute 1,8 m breit: Sein Körperkasten überdeckt das Kind zu 97 %. Im Bild steht das Kind unter dem erhobenen Arm, die Körper berühren sich seitlich. **Hinweis** des neuen Werkzeugs, kein Befund der Bildanalyse |
| Räumliche Trennung der beiden Monster | Der Nachtkrapp erscheint am Standardplatz der Monster (x = 0,32 m) – dort, wo der Krampus gestartet ist. Der Krampus ist inzwischen 0,93 m weitergegangen: Abstand 0,94 m, **gleiche Tiefe**, Kästen überdecken sich zu 61 %. **Hinweis** |
| Gegenprobe: zwei Monster, keines bewegt sich | `gegenprobe_ohne_bewegung.py`: **Beide Monster stehen an exakt demselben Platz** (Abstand 0,0 m, Köpfe zu 88 % übereinander). Das Werkzeug meldet FEHLER, die Bildanalyse hat dafür keine Regel. In Geschichte C blieb das nur aus, weil der Krampus vorher weggegangen ist |
| „hinter ihm … auf die Mauer“ | Der Nachtkrapp steht auf dem Boden, nicht auf der Mauer, und nicht hinter dem Kind, sondern auf derselben Seite wie der Krampus |
| Unterschiedliche Animationen | Gehen (Kind), Stampfen mit Abrollen und Kettenrasseln (Krampus), Zurückweichen (Kind), Flügelschlag und Mimik (Nachtkrapp): alle vorhanden, 10 Schritt-Töne synchron |
| Kameraeinstellungen | Totale, nah auf den Krampus, halbnah auf beide, nah auf den Nachtkrapp – vier verschiedene. Die letzte dauert 5,3 s und zeigt nur den Nachtkrapp; „Tom zwischen den beiden“ ist nie im Bild |
| Übergänge | drei Kamerasprünge von je 14 Bildern innerhalb der Szene; im Probeclip (6,5–10,5 s) misst die Kameramessung 2 Sprünge und 3 Einstellungen – genau wie gebaut (Abgleich „stimmt überein“) |

Die 14 Hinweise der Bildanalyse sind „Ruck“ und „Tempo“ beim Losstampfen des Krampus, beim Zurückweichen und beim Flügelschlag,
dazu einmal „Kopf im Schriftband“ (0,07 s).

### 2.5 Die sechs Fragen des Auftrags

**Was funktioniert?**
- Die Kette läuft bei allen drei Geschichten ohne Abbruch durch alle Stufen.
- Schauplatz, Hauptfigur, Monster, Verben und Gefühlswörter werden erkannt, wenn sie in den Wortlisten stehen.
- Die Zeiten kommen aus der Stimme (Abweichung Plan gegen Stimme höchstens 0,007 s).
- Gehen mit Anlauf und Schlussschritt, Stampfen des Krampus, Schritt-Töne auf den gemessenen Kontakten (21 von 21 synchron).
- Die neuen Prüfregeln greifen: Kopfumriss-Befunde wurden in B und C automatisch korrigiert, in A richtig als ungelöst gemeldet.
- Die Bildanalyse lässt die misslungene Rennszene (A) durchfallen.

**Was funktioniert nicht?**
- **Rennen:** kein Anlauf, kein Schlussschritt, und ohne Platz rennt die Figur auf der Stelle (A).
- **Gehrichtung:** Die Regie dreht „rechts“ in „links“ um, sobald rechts ein Monster eingeplant ist – auch wenn es noch gar nicht
  erschienen ist (A und C). Danach fehlt links der Platz zum Wegrennen.
- **Zwei Monster:** bekommen denselben Platz (C, Gegenprobe).
- **Auftritte:** Ein Monster „erscheint“ durch Einblenden an seinem Platz; „trat aus dem Schatten“ wird nicht gespielt.

**Welche falschen Szenenentscheidungen trifft die Textanalyse?**
- „Nebel“, „Donner“, „grollte“, „immer dichter“ sind keine Schlüsselwörter (B).
- „in der Ferne“ wird überlesen: aus fernem Donner wird Gewitterregen über der Figur (B).
- Ortsangaben zwischen Figuren („vor ihm“, „hinter ihm“, „auf die Mauer“) werden überlesen (C).
- Die Gehrichtung steht nie im Text und wird fest auf „rechts“ gesetzt, die Fluchtrichtung fest auf „links“ (A, C).
- Der Krampus bekommt weiter immer die Variante mit deutlichen Augenringen (schon in Bericht 13 genannt).

**Wo entstehen unpassende Kameraeinstellungen?**
- „Nah auf das Monster“ schneidet beim Krampus die Hörner an drei Seiten an (A).
- „Halbnah auf beide“ wird zur Totale, wenn die Figuren weit auseinander stehen (A).
- Sätze über die Umgebung bekommen eine Einstellung auf die Figur (B).
- Eine Einstellung von 5,3 s zeigt nur ein Monster, obwohl der Satz drei Figuren verbindet (C).

**Wo versagt die Abstandsregel?**
- Sie misst Mitte zu Mitte (0,9 m) und kennt die Breite der Figuren nicht: Der Arm des Krampus liegt über dem Kind (C).
- Sie gilt nur, wenn eine Figur geht oder stampft. Wo ein zweites Monster **erscheint**, prüft niemand (C, Gegenprobe: Abstand 0,0 m).
- Sie gilt weiterhin nur in `OPTIONEN_A11`.

**Welche Fehler erkennt die QA nicht?**

| Fehler | Bildanalyse | Neues Werkzeug |
|---|---|---|
| Figuren stehen ineinander oder berühren sich | keine Regel | `qa/figurenabstand.py` (Fehler bzw. Hinweis) – noch nicht in der Kette und nicht in der Endabnahme |
| Füße springen beim Wechsel Rennen → Stand um 10 cm | nur Hinweis „Ruck“ und ein „Kontakt ohne Ton“ | – (offen) |
| Figur rennt, kommt aber nicht vom Fleck | nur mittelbar über „Rutschen“ (Fehler) | – |
| Gehrichtung widerspricht der Geschichte | nicht prüfbar | – |
| Umgebung passt nicht zum Text (Nebel, Gewitter in der Ferne) | nicht prüfbar | – |
| Monster steht nicht dort, wo der Text es hinstellt | nicht prüfbar | – |
| Einstellung zeigt nicht, wovon der Satz handelt | nicht prüfbar | – |
| Kamerasprung, der in Wahrheit ein gehendes Monster ist | – | `qa/kamera_abgleich.py` zeigt ihn als „falsch gemeldet“ |

---

## 3. Umgebungen verbessern – nur als Probe

Die Stufe „deutlich“ aus Auftrag 11 war nicht überzeugend: Der Nebel blieb innerhalb einer Einstellung unsichtbar, und der
Scheinwerfer wanderte als runder Fleck über Wand, Scheibe und Mond. Für diesen Auftrag gibt es eine **eigene Probe-Stufe `probe12`**
in `studio/schauplatz.py`. Sie ist kein Produktionsstandard: Die Kette lehnt sie ab („unbekannt“), und die Stufen `True`, `voll` und
`deutlich` bauen nachweislich dieselben Szenen wie vorher (15 Fingerabdrücke gleich, Abschnitt 5).

### 3.1 Nebel

**Warum der bisherige Nebel stand.** Der Grund lag weniger im Tempo als in der Form: Ein Fleck des bisherigen Nebelmusters ist rund
3 m groß (aus dem Maßstab des Musters gerechnet, nicht am Bild gemessen) – fast so breit wie das ganze Bild einer Totalen (3,4 m) –
und zog mit 0,1 bis 0,35 m/s. Wandert ein so großer, weicher Fleck ein paar Dezimeter, ändert sich im Bild fast nichts. Dichter und
schneller (Stufe „deutlich“) half deshalb nicht.

**Was die Probe anders macht** (`_nebel_ziehend`):

| | bisher (`voll`, `deutlich`) | Probe |
|---|---|---|
| Form | ein Schleier, Muster rund 3 m | einzelne Schwaden, etwa 0,7 m hoch und 1,6 m breit, dazwischen freie Sicht (Kontrast 3,2 statt 1,8) |
| Zug | 0,09 bis 0,35 m/s | 0,30 / 0,42 / 0,58 m/s – alle Ebenen in dieselbe Richtung, die nahen schneller (Wind) |
| Tiefe | 1 bis 2 Ebenen hinter den Figuren | 3 Ebenen, eine davon **vor** der Spielebene: der Nebel zieht auch vor den Figuren vorbei |
| Verformen | 0,02 bis 0,03 Einheiten/s | 0,10 bis 0,16: die Schwaden ändern beim Ziehen ihre Form |

**Messung** nach dem strengen Maßstab aus Auftrag 11 (in 2 Sekunden ändern sich mindestens 0,5 % des Bildes um mehr als 10
Graustufen; vier Zeitfenster; nur der Nebel bewegt sich – `qa/berichte/umgebung_auftrag12.md`):

| Schauplatz | `voll`: Nebelschwaden | Probe: „Nebel zieht“ | Urteil Probe |
|---|---|---|---|
| Gasse | 0,0 / 0,0 / 0,0 / 0,0 % | **17,4 / 6,1 / 12,1 / 13,8 %** | deutlich sichtbar (alle 4 Fenster) |
| Dorfstraße | 0,0 / 0,0 / 0,0 / 0,0 % | **9,8 / 4,8 / 6,5 / 9,6 %** | deutlich sichtbar (alle 4 Fenster) |
| Winterhof | 0,0 / 0,0 / 0,0 / 0,0 % | **3,1 / 1,2 / 2,3 / 4,0 %** | deutlich sichtbar (alle 4 Fenster) |

Das ist das 2- bis 35-Fache der Schwelle. Aus jedem Clip habe ich drei bis vier Bilder im Sekundenabstand angesehen: Die Schwaden
haben jedes Mal eine andere Lage und Form.

**Was daran nicht gut ist:**

- Der Nebel ist heller und dichter als in `voll`. Er verändert die Stimmung des Bildes, und die vordere Ebene verdeckt die Füße der
  Figur teilweise. Ob das gefällt, ist eine Geschmacksfrage, die ich nicht beantworten kann.
- Im Winterhof ist der Nebel vor dem hellen Schnee kaum zu sehen; er zeigt sich fast nur vor dem dunklen Wald (deshalb die kleineren Werte).
- Der unveränderte alte Schleier („Nebelband“) liegt weiter darunter und bewegt sich weiter unsichtbar.
- Gemessen ist der Nebel allein, ohne Figur und ohne Kamerabewegung, in viertel Auflösung.

### 3.2 Autoscheinwerfer

**Was am bisherigen falsch war.** In „deutlich“ wanderte ein runder, warmer Lichtfleck über die Fensterwand – auch über Scheibe und
Mond. Licht von draußen kann die Innenseite der Fensterwand aber nicht treffen.

**Die Probe** (`_scheinwerfer_durchs_fenster`), Punkt für Punkt nach deiner Vorgabe:

| Vorgabe | Umsetzung |
|---|---|
| Lichtquelle außerhalb des Fensters | Nichts wird auf Wand, Scheibe oder Mond gemalt. Oberhalb der Fensterbank gibt es kein Scheinwerferlicht |
| Licht fällt durch die Fensteröffnung | Eine Lichtbahn beginnt in der Breite der Fensteröffnung an der Fensterbank und reicht aufgefächert bis zum Boden – dieselbe Bildsprache wie die vorhandene Mondlicht-Bahn |
| Licht bewegt sich über Wand und Boden | Das Auto fährt vorbei, der Einfallswinkel dreht sich: Das untere Ende der Bahn schwenkt in 2,6 s von rechts nach links vor der Wand unter dem Fenster entlang; der helle Fleck wandert in dieselbe Richtung über den Boden. Eine echte Lampe wandert mit und hellt Boden, Bett und Figur auf |
| Keine Lichtflecken über Scheibe oder Mond | erfüllt (siehe erste Zeile); im Vergleichsclip zu sehen |

**Messung:** Während der Durchfahrt ändern sich in 2 Sekunden **42,5 % des Bildes** (bisheriger Fleck in „deutlich“: 11,7 %). In den
drei anderen Zeitfenstern ist der Scheinwerfer aus – er kommt alle 11,6 s für 2,6 s. Das Urteil des Maßstabs lautet deshalb für
beide „zeitweise deutlich“.

**Was daran nicht gut ist:**

- **Die Physik ist nur plausibler, nicht richtig.** Ein Scheinwerfer steht tiefer als die Fensterbank (1,45 m); sein Licht fiele in
  Wirklichkeit schräg nach oben an Decke und gegenüberliegende Wand. Beide sind in diesem Bildausschnitt nicht zu sehen. Die Bahn zum
  Boden ist eine gezeichnete Vereinfachung in der Art der Mondlicht-Bahn.
- Die Lichtbahn ist eine gleichmäßig helle Fläche. Das Fensterkreuz wirft keinen Schatten hinein.
- Die Bahn liegt hinter dem Bett; über das Bett selbst wandert nur das Licht der Lampe, nicht der gezeichnete Fleck.

### 3.3 Vergleichsclips

| Clip | Inhalt | Länge |
|---|---|---|
| `docs/clips/14_umgebung_gasse_nebel_voll_probe.mp4` | Gasse: `voll` neben der Probe | 3 s |
| `docs/clips/14_umgebung_dorfstrasse_nebel_voll_probe.mp4` | Dorfstraße: `voll` neben der Probe | 3 s |
| `docs/clips/14_umgebung_winterhof_nebel_voll_probe.mp4` | Winterhof: `voll` neben der Probe | 3 s |
| `docs/clips/14_umgebung_kinderzimmer_scheinwerfer_voll_deutlich_probe.mp4` | Kinderzimmer: `voll` (ohne Scheinwerfer), `deutlich` (alter Fleck), Probe | 4 s |

Alle ohne Figur, ohne Ton, halbe Auflösung. **Am Standard ist nichts geändert.** Ob die Probe in eine Stufe übernommen wird,
entscheidest du (V19).

---

## 4. Fehlerbilanz und Testzählung bereinigt

### 4.1 Die Zählweise aus Bericht 13, geklärt

Bericht 13 sagte: „neun Fehler in meiner eigenen Arbeit, sieben behoben, zwei offen“ – und nannte an anderer Stelle **drei** offene
Prüfprobleme. Beides stimmte, war aber unsauber dargestellt:

- Die **neun** waren die Fehlertabelle in Abschnitt 7 von Bericht 13. Zwei davon waren offen: Nr. 8 (Zoom-Fehlalarm) und Nr. 9
  (die Kontakt-Ton-Regel prüft die Kinderschritte nicht).
- Das **dritte** Prüfproblem – der Bommel wird nicht erkannt – stand nicht in dieser Tabelle, sondern darunter in der Liste
  „Weiter bestehende Mängel und Grenzen“ (dort Nr. 3). Es war eine Prüflücke derselben Art wie Nr. 9 und hätte gleich behandelt
  werden müssen.

Richtig gezählt gab es am Ende von Auftrag 11 also **neun ursprüngliche Fehler (7 behoben, 2 offen) und eine zusätzlich entdeckte
Prüflücke (offen)** – zusammen drei offene Prüfprobleme. Ab jetzt führe ich beide Gruppen getrennt.

**A – Die neun ursprünglichen Fehler (Auftrag 11)**

| Nr. | Fehler | Stand Ende Auftrag 11 | Stand jetzt |
|---|---|---|---|
| 1 | Bericht behauptete „letzte Gangpose bleibt stehen“; gemessen sprangen die Füße 13,7 cm | behoben | behoben |
| 2 | Selbstkorrektur probierte dreimal dieselbe Variante | behoben | behoben |
| 3 | Der Krampus stampfte in das Kind hinein | behoben (Mindestabstand 0,9 m) | behoben für diesen Fall; die Regel hat Grenzen (Abschnitt 2.5) |
| 4 | Protokoll meldete „Film vollständig“ für eine Testsequenz | behoben | behoben |
| 5 | Renderzeit stand beim falschen Schritt | behoben | behoben |
| 6 | `--lebendig deutlich` war wirkungslos | behoben | behoben |
| 7 | `natuerlicher_weg()` rechnete Rennen mit der Schrittweite des Gehens | behoben | behoben (das Rennen selbst hat andere Mängel, Abschnitt 2.2) |
| 8 | Endabnahme misst 0 % Zoomfahrten | **offen** | **behoben** (sechs Ursachen, Abschnitt 1.3); eine Grenze bleibt (B5) |
| 9 | Kontakt-Ton-Regel prüft `schritt_weich` nicht | **offen** | **behoben** (Abschnitt 1.2) |

**B – Später zusätzlich entdeckte Prüflücken** (Lücken der Prüfung, nicht der Filme)

| Nr. | Prüflücke | Entdeckt | Stand jetzt |
|---|---|---|---|
| B1 | Kopfbedeckungen (Bommel, Mütze, Haare, Hörner) werden an der Bildkante nicht geprüft | Auftrag 11, beim Ansehen von Lauf 3 – stand in Bericht 13 nur unter „Mängel und Grenzen“ | **geschlossen** (1.1) |
| B2 | Kontakt-Ton: fehlende und doppelte Töne fielen nicht auf | Auftrag 12, beim Lesen des Codes | **geschlossen** (1.2) |
| B3 | Kameramessung: die letzte Einstellung jedes Videos blieb ohne Messwert – auch bei den Referenzvideos | Auftrag 12 | **geschlossen**; Folge: die Referenzwerte verschieben sich (V14) |
| B4 | Kameramessung: ein großer Kamerasprung wurde übersehen | Auftrag 12 | **geschlossen** |
| B5 | Kameramessung: eine bewegte Figur wird als Kamerasprung oder Schwenk gemessen | Auftrag 12 (im alten Verfahren auch in v1 und v2) | **teilweise geschlossen**: v1, v2 und ein Fall der Testsequenz richtig; **offen**, wenn die Figur das Bild füllt |
| B6 | Keine Regel bemerkt, wenn Figuren ineinander stehen | Auftrag 11 (Lauf 1), dort nur die Ursache behoben | **Messwerkzeug vorhanden** (`qa/figurenabstand.py`), aber weder in der Kette noch in der Endabnahme (V16) |
| B7 | Füße springen am Ende des Rennens 10 cm; die Bildanalyse meldet nur einen Hinweis | Auftrag 12, Geschichte A | **offen** |
| B8 | Testinventar: 49 von 243 Fällen wurden aus einer alten Datei gelesen statt aus dem aktuellen Lauf | Auftrag 12, beim Nachzählen | **geschlossen** (4.2) |
| B9 | Fingerabdrücke der Stufe „deutlich“ hatten keinen festen Vergleichswert | Auftrag 12, beim Nachzählen | **geschlossen** (4.3) |

**C – Fehler in meinen Zwischenständen dieses Auftrags** (alle durch Tests oder Sichtkontrolle gefunden und vor dem Abschluss behoben)

| Nr. | Fehler | Gefunden durch |
|---|---|---|
| C1 | Erwartungswert eines Tests falsch gerechnet (Überstand 50,0 statt 41,9 Bildpunkte) | Vergleich Messung gegen Rechnung |
| C2 | Zwei Testfälle bestanden aus dem falschen Grund (Test-Hut saß an den Füßen; Kameramitte unter dem Boden) | Kontrollbild |
| C3 | Erste Fassung der Kopfumriss-Regel schlug bei v2 falsch an (herabhängendes Haar, Atemwolke) | Auswertung von v2 |
| C4 | Ein Anschnitt von 3 Bildern beim Loslaufen wurde als „stehend“ gewertet | Auswertung von v1 |
| C5 | Krampus landet in v1 mit beiden Hufen im selben Bild: fälschlich „Ton fehlt“ | Auswertung von v1 |
| C6 | Die Selbstkorrektur lehnte mit den neuen Regeln ihre eigenen Versuche ab (3 Versuche, 2 Fehler blieben) | erster echter Kettenlauf |
| C7 | Erste Fassung der neuen Kameramessung (nur Merkmale) maß den ersten Push-in mit 3,63 statt 2,74 %/s | Abgleich mit der gebauten Kamera |
| C8 | Erste Fassung der Unterscheidung Schwenk/Fahrt (drei Höhenbänder) erkannte die Fahrt nicht | Testclip „fahrt“ |
| C9 | Erste Fassung des Abstands-Werkzeugs meldete für Geschichte C einen Fehler, obwohl sich die Figuren nur berühren | Probeclip angesehen |
| C10 | Abgleich zählte Sprünge vor dem Beginn eines Ausschnitts mit | Probeclip C |

### 4.2 Stimmen die 243 Testfälle?

Nachgezählt am eingecheckten Stand von Auftrag 11 (Commit `d30bbd6`), direkt aus den Protokolldateien und unabhängig vom Testinventar:

| Skript | Protokolldatei | Fälle im Protokoll | vom Testlauf gemeldet | im Testinventar |
|---|---|---|---|---|
| 05 Szenenprüfung | `selbsttest.md` | 30 + 1 (fehlerfreie Ausgangsszene) | 30 von 30 | 31 |
| 09 Figuren und Mimik | `figuren_mimik_auftrag10.json` | 26 | 26 von 26 | 26 |
| 14 Gangarten | `gang_auftrag11.json` | 33 | 33 von 33 | 33 |
| Umgebung unverändert | `umgebung_unveraendert.json` | 15 (10 Vergleiche + 5 Gegenproben) | 15 von 15 | 15 |
| Prüfwerkzeuge | `selbsttest_pruefwerkzeuge_auftrag10.txt` | 49 | 49 von 49 | 49 |
| Stilbibliothek | `stile_selbsttest.json` | 18 | 18 von 18 | 18 |
| Automatik | `automatik_selbsttest.json` | 27 | 27 von 27 | 27 |
| Selbstkorrektur | `selbstkorrektur_selbsttest.json` | 23 | 23 von 23 | 23 |
| Produktionskette | `kette_selbsttest.json` | 18 | 18 von 18 | 18 |
| Stilprofile | – (nur Konsole) | 3 | 3 von 3 | 3 |
| **Summe** | | **243** | **242** | **243** |

**Die Zahl 243 stimmt.** Drei Dinge daran waren aber nicht sauber:

1. Der Testlauf selbst meldet zusammen 242. Die Differenz ist die „fehlerfreie Ausgangsszene“ von Skript 05, die das Skript
   prüft, aber nicht mitzählt. (Stand in Bericht 13, war dort aber leicht zu überlesen.)
2. **Die 49 Fälle der Prüfwerkzeuge kamen aus einer Datei, die in Auftrag 10 von Hand gespeichert wurde** – nicht aus dem Lauf von
   Auftrag 11. Die Zahl stimmte, weil in Auftrag 11 kein Fall dazukam. Wäre einer dazugekommen, hätte das Inventar ihn nicht
   gesehen. Behoben: Das Skript schreibt sein Protokoll jetzt bei jedem Lauf selbst (`selbsttest_pruefwerkzeuge.json`).
3. Die 3 Fälle der Stilprofile hatten kein Protokoll. Behoben (`stilprofile_pruefung.json`).

### 4.3 Fingerabdruck-Schreibvorgänge und echte Tests

- Der Testlauf von Auftrag 11 hatte 12 Zeilen. Eine davon – „15 Schauplatz-Fingerabdrücke“ – **berechnete und schrieb** nur Daten;
  sie meldete „15 Fingerabdrücke geschrieben“. Eine weitere war das Testinventar. Beide standen ohne Kennzeichnung zwischen den Tests.
  In die 243 sind sie nicht eingegangen.
- Jetzt hat jeder Schritt eine **Art**: `test`, `berechnung` oder `auswertung`. Die Summe des Testlaufs zählt nur Tests.
- **Vergleiche mit festen Werten** (Fingerabdrücke von Figuren und Schauplätzen, alte Gänge, alter Regelstand, die Demo aus Auftrag 10)
  sind echte Tests: Sie scheitern, wenn sich etwas ändert. Das Testinventar weist sie als eigene Art „unverändert“ aus
  (54 von 373 Fällen). Das Schreiben eines Fingerabdrucks zählt nirgends als Testfall.
- **Eine echte Lücke habe ich dabei gefunden (B9):** Die Vergleichsdatei für die Stufe „deutlich“ wurde bei jedem Lauf neu geschrieben
  und nur mit „voll“ verglichen. Eine ungewollte Änderung an „deutlich“ wäre nicht aufgefallen. Jetzt liegen zwei feste
  Vergleichsdateien in `qa/referenz/` (Stand vor Auftrag 11 und Stand Ende Auftrag 11); der Testlauf schreibt sie nicht mehr,
  die aktuellen Werte stehen in `qa/berichte/umgebung_fingerabdruck_aktuell.json`.

### 4.4 Doppelte und überlappende Tests

`qa/testinventar.py` weist jetzt aus (`qa/berichte/testinventar.md`):

| | Zahl |
|---|---|
| Testfälle insgesamt | 373 (Ende Auftrag 11: 243, neu: 130) |
| verschiedene geprüfte Regeln oder Mechanismen | 174 |
| Regeln, die mehrfach geprüft werden (Grenzwerte, Varianten, je Stil, je Outfit) | 46 |
| verschiedene Fehlerarten, deren Erkennung getestet ist | 60 |
| Fehlerarten, die mehrere Regeln oder Werkzeuge erkennen | 10 |
| Bereiche, die in mehreren Skripten geprüft werden | 4 |
| gleichnamige Testfälle | 0 |

Das deutlichste Beispiel für Überlappung ist neu: Die **Kopfumriss-Regel** prüfen 44 Fälle in drei Skripten – 13 mit künstlichen
Zahlen, 25 an echten Figuren, 6 in der Selbstkorrektur. Das ist gewollt (drei Stufen derselben Strecke), aber es sind nicht 44
verschiedene Dinge. Die Zahl der Testfälle sagt deshalb wenig; aussagekräftiger sind die Zahl der Regeln und der Fehlerarten.

Zählung je Skript, Ende Auftrag 11 gegen jetzt:

| Skript | Auftrag 11 | jetzt | neu |
|---|---|---|---|
| 05 Szenenprüfung | 31 | 31 | +0 |
| 09 Figuren und Mimik | 26 | 26 | +0 |
| Prüfwerkzeuge | 49 | 80 | +31 |
| Stilbibliothek | 18 | 18 | +0 |
| Automatik | 27 | 27 | +0 |
| Stilprofile | 3 | 3 | +0 |
| 14 Gangarten | 33 | 33 | +0 |
| Selbstkorrektur | 23 | 29 | +6 |
| Produktionskette | 18 | 18 | +0 |
| Umgebung unverändert | 15 | 25 | +10 |
| 17 Kopfumriss (neu) | 0 | 25 | +25 |
| Kameramessung (neu) | 0 | 22 | +22 |
| Demo aus Auftrag 10 unverändert (neu als Test) | 0 | 17 | +17 |
| Figurenabstand und Kamera-Abgleich (neu) | 0 | 19 | +19 |
| **Summe** | **243** | **373** | **+130** |

### 4.5 Sind die Testberichte reproduzierbar?

Geprüft mit zwei vollständigen Läufen von `qa/alle_tests.py` hintereinander und `qa/reproduzierbarkeit.py`
(`qa/berichte/reproduzierbarkeit.md`):

- **Ergebnis: gleich.** Beide Läufe (19:12 und 19:20 Uhr) liefern für jeden der 373 Testfälle dasselbe Ergebnis, und jeder der 16 Schritte meldet dieselbe Zahl.
- 13 von 14 Protokolldateien sind Byte für Byte gleich. Die eine Ausnahme war `testinventar.json`: gleicher Inhalt, aber Einträge mit gleicher Zahl standen in wechselnder Reihenfolge (Mengen sind in Python ungeordnet). Behoben – das Inventar sortiert jetzt eindeutig; dreimal nacheinander erzeugt, dreimal dieselbe Prüfsumme.
- Ein dritter Lauf auf dem eingecheckten Endstand (`aa05ded`, 19:30 Uhr) bestätigt das: 371 von 372 Testfällen.

Außerdem nachstellbar:

- **Bildanalyse a11:** liefert für die Testsequenz und für v2 Byte für Byte die gespeicherten Berichte.
- **Kameramessung a11:** liefert für alle acht Videos genau die gespeicherten Messberichte.
- **Alter Weg (Auftrag 10):** `qa/a10_demo_wiederholen.py` – 17 von 17 Vergleichen gleich.

Nicht reproduzierbar im strengen Sinn: Zeitpunkte und Laufzeiten in den Protokollen, und alles, was ein Mensch beurteilen müsste.

---

## 5. Alte Produktionsstandards und Fingerabdrücke: unverändert

| Was | Nachweis | Ergebnis |
|---|---|---|
| Film v1 | MD5 `862bd57113518069f8f925c18beeab17` | unverändert |
| Film v2 | MD5 `f411208ea484db369a940815b56b57d9` | unverändert |
| Testsequenzen aus Auftrag 11 | MD5 `64bedcae63e55a510082a388b5903154`, `cbeda87abb8403f5a5aea0b28db34fa6` | unverändert (nicht neu gerendert) |
| Figuren, Outfits, Gesichter, Monster | Skript 09 (26 Fälle, darin die Fingerabdrücke aller Figuren und Monster) und Skript 05 (31 Fälle) | bestanden; `studio/figur.py`, `monster.py`, `bewegung.py`, `monsterbewegung.py`, die Bibliothek und die Stile sind seit Auftrag 11 nicht angefasst |
| Schauplätze, Stufen `True`, `voll`, `deutlich` | 15 Fingerabdrücke gegen feste Vergleichswerte (10 vom Stand vor Auftrag 11, 5 vom Ende von Auftrag 11) | alle gleich – obwohl `studio/schauplatz.py` die Probe-Stufe dazubekommen hat |
| Alte Gänge | Skript 14: alter Gang Bild für Bild gleich der Basis | bestanden |
| Regie-Standard `OPTIONEN_A10` | weiter der Standard von `regie.baue_szene`; **der alte Weg `skripte/12` liefert die Demo aus Auftrag 10 unverändert: 17 von 17 Vergleichen** (Vermessung, alle vier Prüfrunden, Korrekturen, Untertitel, Ton, 12 Storyboard-Bilder Pixel für Pixel) | unverändert |
| Umgebungsstufe | `voll` ist weiter der Standard der Kette, `deutlich` weiter wählbar; die Probe-Stufe `probe12` lehnt die Kette ab („unbekannt“) | unverändert |
| Referenzbereiche | `qa/referenzbereiche.json`, `referenzbereiche_kalibriert.json` | nicht angefasst |
| Vorschläge V1 bis V11 | – | nichts davon umgesetzt |

**Zwei Dinge haben sich mit deiner ausdrücklichen Vorgabe geändert** (Punkte 1.1 bis 1.3 des Auftrags):

1. **Der Standard-Regelstand der Bildanalyse ist a12** (Kopfumriss, alle Schritt-Töne). Das entspricht den Vorschlägen V13 und V12.
   Wer die alten Regeln braucht: `--regelstand a11` oder `VIDEOANALYSE_REGELSTAND=a11`.
2. **Das Standard-Verfahren der Kameramessung ist a12.** Wer die alten Werte braucht: `--verfahren a11`.

Beides betrifft die Prüfung, nicht die Herstellung: Kein Film, keine Figur, kein Schauplatz der bestehenden Stufen sieht anders aus.

In `studio/` sind drei Dateien geändert: `regie.py` (Schritt-Töne nennen ihre Figur – nur mit `OPTIONEN_A11`), `selbstkorrektur.py`
(kennt den Kopfumriss-Befund – wirkt nur, wenn die Regel a12 ihn meldet) und `schauplatz.py` (Probe-Stufe).

---

## 6. Alle Tests erneut ausgeführt

`python qa/alle_tests.py`, zweimal vollständig, am 29.11.2026:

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

**371 von 372 Testfällen bestanden** in 14 Testschritten. Das Testinventar zählt 373
Fälle: einen mehr, weil es die „fehlerfreie Ausgangsszene“ von Skript 05 mitzählt.

Nicht durch Tests abgedeckt: alles, was ein Mensch sehen oder hören müsste; die Probe-Stufe der Umgebung über ihren Fingerabdruck
hinaus (sie ist an Bildern gemessen, siehe Abschnitt 3); die drei Testgeschichten (sie sind Befunde, keine Tests).

---

## 7. Offene Fehler, Grenzen und Vorschläge

### 7.1 Was offen ist

**Prüfung**

1. Kameramessung: Füllt eine bewegte Figur das Bild, wird ihr Gang als Kamerasprung oder Schwenk gemessen (1.3.6).
2. Kameramessung und Referenzbereiche passen nicht mehr ganz zusammen: Bereiche aus a11, Messung mit a12 (1.3.5).
3. Kopfumriss: Grenzfall „nah auf ein Monster mit Hörnern“ (1.1, 2.2).
4. Figurenabstand: Das Werkzeug misst mit Kästen und Kopfbreiten, nicht mit dem wirklichen Umriss; es ist nicht in der Kette.
5. Fußsprung am Ende des Rennens wird nur als Hinweis gemeldet (2.2).
6. Ob Bild, Umgebung und Kamera zum **Text** passen, prüft nichts (2.5).
7. Landegeräusche (`landen`) prüft die Kontakt-Ton-Regel weiterhin nicht.

**Kette** (in diesem Auftrag gefunden, nicht behoben)

8. Rennen ohne Anlauf und Schlussschritt; ohne Platz rennt die Figur auf der Stelle.
9. Die Regie dreht die Gehrichtung um und nimmt der Figur damit den Platz zum Wegrennen.
10. Zwei Monster bekommen denselben Platz.
11. Die Abstandsregel kennt die Breite der Figuren nicht.
12. Die Textanalyse überliest Nebel, Donner, „in der Ferne“ und alle Ortsangaben zwischen Figuren.
13. Die Kameraplanung unterscheidet nicht, ob ein Satz von der Figur oder von der Umgebung handelt.

**Unverändert offen aus früheren Berichten**

14. Ton: nie von einem Menschen gehört.
15. v1 und v2 behalten ihre Mängel; die neuen Regeln melden dort zusätzliche Fehler (1.2).
16. Die Kette ist jetzt an vier Geschichten erprobt, davon drei ohne Renderlauf. Das ist weiter wenig.

### 7.2 Freigaben, die weiter ausstehen

V1 bis V11 aus Bericht 13 sind unverändert offen (Gang-Standard, Fußgelenk, kalibrierte Toleranzen, `deutlich` als Standard,
Augenringe des Krampus, Kette als Standardweg, Zeiten in Sekunden, Bibliothek neu aufbauen, Gesichtsdetails und Kontakt-Ton in der
Endabnahme, erster vollständiger Film, Regie-Standard `OPTIONEN_A11`).

**V12 und V13 sind mit diesem Auftrag umgesetzt** (Kontakt-Ton mit `schritt_weich`, Kopfbedeckungen) – auf deine ausdrückliche
Vorgabe in den Punkten 1.1 und 1.2. Wenn du das nicht als Freigabe gemeint hast: Ein Wort genügt, dann stelle ich den Standard
auf a11 zurück; die neuen Regeln bleiben dann als wählbarer Stand erhalten.

**Neu:**

| Nr. | Vorschlag |
|---|---|
| V14 | Referenzbereiche der Kamerakennzahlen mit dem korrigierten Verfahren neu ableiten (ändert `qa/referenzbereiche.json`) |
| V15 | Entscheiden, ob „nah auf ein Monster“ Hörner anschneiden darf: entweder die Einstellung am Kopfumriss ausrichten oder den Anschnitt bei „nah“ als gewollt einstufen |
| V16 | `qa/figurenabstand.py` und `qa/kamera_abgleich.py` in die Kette aufnehmen (als Prüfschritte nach der Vermessung bzw. nach dem Rendern) |
| V17 | Die Fehler der Kette aus Abschnitt 2 beheben: Rennen mit Anlauf und Schlussschritt, Platz zum Wegrennen, eigener Platz je Monster, Abstand nach Breite |
| V18 | Textanalyse erweitern: Nebel, Donner, „in der Ferne“, Ortsangaben zwischen Figuren |
| V19 | Die Probe-Stufe (ziehender Nebel, Scheinwerfer durchs Fenster) in die Stufe `deutlich` übernehmen oder als eigene Stufe freigeben |
| V20 | Fußsprung als eigene Regel der Bildanalyse (Fehler statt Hinweis) |

---

## 8. Geänderte und neue Dateien

**Geändert – Prüfwerkzeuge**

| Datei | Änderung |
|---|---|
| `qa/szene_vermessen.py` | zusätzlich der Kopfumriss je Bild und Figur (drei neue Felder; alle alten unverändert) |
| `qa/videoanalyse.py` | Regelstand a12: Regel `kopfumriss`, Kontakt-Ton eins zu eins mit `schritt_weich`; `--regelstand a11` rechnet wie vorher |
| `qa/videometrik.py` | Verfahren a12 der Kameramessung (sechs Korrekturen, zweites Messverfahren, Art der Bewegung); `--verfahren a11` rechnet wie vorher |
| `qa/selbsttest_pruefwerkzeuge.py` | 31 neue Fälle; schreibt sein Protokoll selbst |
| `qa/selbstkorrektur_selbsttest.py` | 6 neue Fälle zum Kopfumriss |
| `qa/testinventar.py` | neue Skripte, Vergleich mit Auftrag 11, Überlappungen, eindeutige Reihenfolge |
| `qa/alle_tests.py` | Art je Schritt (Test, Berechnung, Auswertung), Summe nur über Tests, vier neue Testschritte |
| `qa/umgebung_unveraendert.py` | vergleicht mit festen Vergleichswerten, auch für „deutlich“ |
| `qa/umgebung_messen.py` | verträgt kurze Proben (kein Absturz ohne Helligkeitswert) |
| `skripte/10_umgebung_pruefen.py` | Stufe `probe12`, Auswahl einzelner Bewegungsgruppen |

**Geändert – Studio**

| Datei | Änderung |
|---|---|
| `studio/selbstkorrektur.py` | kennt den Befund `kopfumriss_stehend` und korrigiert ihn (wirkt nur mit Regelstand a12) |
| `studio/regie.py` | Schritt-Töne nennen ihre Figur – nur mit `OPTIONEN_A11`; der Standard A10 schreibt wie bisher |
| `studio/schauplatz.py` | Probe-Stufe `probe12` mit `_nebel_ziehend` und `_scheinwerfer_durchs_fenster`; bestehende Stufen unverändert |

**Neu – Werkzeuge und Tests**

| Datei | Zweck |
|---|---|
| `skripte/16_kette_nachmessen.py` | ein Kettenprojekt neu bauen und vermessen, ohne zu rendern |
| `skripte/17_kopfumriss_pruefen.py` | 25 Testfälle zur Bildrandregel an echten Figuren |
| `skripte/18_kameraproben.py` | 22 Clips mit genau bekannter Kamerabewegung |
| `skripte/19_kette_probeclip.py` | kurzer Probeclip aus einem Kettenprojekt (höchstens 8 s) |
| `qa/kameramessung_selbsttest.py` | prüft die Kameramessung an den 22 Clips |
| `qa/kamera_abgleich.py` | gemessene gegen gebaute Kamera |
| `qa/figurenabstand.py` | bleiben Figuren räumlich getrennt? |
| `qa/abstand_abgleich_selbsttest.py` | 19 Testfälle für die beiden Messwerkzeuge |
| `qa/regelvergleich.py` | dieselbe Vermessung mit a11 und a12 auswerten |
| `qa/metrikvergleich.py` | Kameramessung a11 gegen a12 für alle Videos |
| `qa/a10_demo_wiederholen.py` | beweist, dass der alte Weg unverändert ist |
| `qa/reproduzierbarkeit.py` | vergleicht zwei Testläufe |

**Neu – Daten, Belege, Berichte**

- `qa/kameraproben/` (22 Clips, `soll.json`), `projekte/test_a_rennen/`, `projekte/test_b_wetter/`, `projekte/test_c_zwei_monster/`,
  `projekte/test_kette/nachpruefung_a12/`
- `qa/berichte/`: `kopfumriss_auftrag12`, `kameramessung_auftrag12`, `kameramessung_a11_gegen_a12`, `umgebung_auftrag12`,
  `reproduzierbarkeit`, `a10_demo_wiederholung_a12`, `abstand_abgleich_selbsttest`, `selbsttest_pruefwerkzeuge.json`,
  `stilprofile_pruefung.json`, `umgebung_fingerabdruck_aktuell.json`, `*_regelvergleich.md`, `*_videoanalyse_a11/_a12.json`,
  `*_a12_metrik.json`, `kette_test_kette_a12_endabnahme`, `alle_tests_lauf1`, `alle_tests_lauf2`
- `docs/clips/14_*.mp4` (8 Clips), `docs/bilder/14_kopfumriss_faelle.jpg`
- `docs/14_QUALITAETSPRUEFUNG_UND_MEHRFACHTEST.md`, `docs/14_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md`

**Nicht angefasst:** `studio/figur.py`, `monster.py`, `bewegung.py`, `monsterbewegung.py`, `kamera.py`, `planung.py`, `geschichte.py`,
`produktion.py`, `drehbuch.py`, die Bibliothek, die Stile, `qa/referenzbereiche.json`, `qa/referenz/`, die Filme v1 und v2 und die
Testsequenzen aus Auftrag 11.

---

## 9. Bewertung (eigene Schätzung, 1–10, bitte unabhängig prüfen)

| Bereich | Note | Begründung |
|---|---|---|
| Kopfbedeckungen (1.1) | 8 | Die Lücke ist geschlossen und an echten Figuren, an Zahlen und an der bekannten Sequenz belegt. Abzug: Die Großaufnahme-Schwelle ist eine Festlegung, ein Grenzfall ist offen |
| Kontakt-Ton (1.2) | 8 | Alle verlangten Fälle geprüft, Zuordnung eins zu eins, Auswirkungen auf v1 und v2 beziffert. Abzug: Landegeräusche fehlen, die neuen Befunde in v1 und v2 habe ich nicht einzeln angesehen |
| Zoom-Fehlalarm (1.3) | 7 | Sechs Ursachen gefunden und belegt, der Fehlalarm ist weg, 21 von 22 Clips richtig. Abzug: Der falsche Sprung bei bildfüllender Figur bleibt; die Referenzbereiche passen nicht mehr ganz; die Testclips haben halbe Auflösung |
| Drei Geschichten (2) | 6 | Der Test hat seinen Zweck erfüllt: Er hat deutliche Fehler der Kette offengelegt. Aber diese Fehler sind nur dokumentiert, nicht behoben, und zwei der drei Ergebnisse wären als Film nicht brauchbar |
| Umgebungsproben (3) | 6 | Der Nebel ist messbar in Bewegung (in allen Zeitfenstern über der Schwelle), der Scheinwerfer erfüllt die vier Vorgaben. Abzug: nur eine Probe; der Nebel verändert die Bildstimmung, was ich nicht beurteilen kann; der Scheinwerfer ist physikalisch vereinfacht |
| Fehlerbilanz und Tests (4) | 8 | Zählweise geklärt, 243 nachgezählt, zwei echte Schwächen der Testbuchführung gefunden und behoben, zwei Läufe verglichen |
| Zustand der Kette insgesamt | 4 | Unverändert zu Bericht 13 – und dieser Auftrag hat gezeigt, dass sie für andere Geschichten als die erste noch nicht taugt |
| **Auftrag 12 insgesamt** | **7** | Die Prüfung ist nachweislich besser geworden und ehrlicher gezählt. Sie findet jetzt Dinge, die vorher durchgingen. Was sie findet, ist nicht behoben, und nichts davon hat ein Mensch angesehen oder angehört |
