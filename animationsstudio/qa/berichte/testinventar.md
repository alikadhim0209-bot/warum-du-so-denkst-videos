# Testinventar

Erzeugt von `qa/testinventar.py` aus den letzten Testprotokollen. Jede Zahl ist gezaehlt, nicht geschaetzt.

## Testskripte

| Kuerzel | Skript | laeuft in | prueft | seit | Stand |
|---|---|---|---|---|---|
| 05 | `skripte/05_pruefung_selbsttest.py` | Blender | Szenenpruefung (studio/pruefung.py) mit 30 eingebauten Fehlern | A06 | 31 von 31 bestanden |
| 09 | `skripte/09_figuren_und_mimik_pruefen.py` | Blender | Figuren, Monster, Mimik, Gesten, Fingerabdruecke | A10 | 26 von 26 bestanden |
| pw | `qa/selbsttest_pruefwerkzeuge.py` | Python | Videoanalyse, Ton-Bild, Endabnahme, Gesichtsdetails, Uebergaenge, Toleranzen, Umgebungsmessung | A09 (24) + A10 (25) + A12 (31) | 80 von 80 bestanden |
| stile | `qa/stile_selbsttest.py` | Python | Stilbibliothek | A10 | 18 von 18 bestanden |
| automatik | `qa/automatik_selbsttest.py` | Python | Geschichte -> Drehbuch -> Plan | A10 | 27 von 27 bestanden |
| profile | `werkzeuge/stilprofile_erzeugen.py --pruefen` | Python | Stilprofile = Messdaten | A10 | 3 von 3 bestanden |
| gang | `skripte/14_gang_pruefen.py` | Blender | alte Gaenge unveraendert, neue Uebergaenge | A11 | 33 von 33 bestanden |
| korrektur | `qa/selbstkorrektur_selbsttest.py` | Python | Selbstkorrektur ohne Pendeln | A11 | 29 von 29 bestanden |
| kette | `qa/kette_selbsttest.py` | Python | Produktionskette (Stimme, Dauer, Ton, Untertitel, Sperre) | A11 | 18 von 18 bestanden |
| umgebung | `skripte/15_umgebung_fingerabdruck.py + qa/umgebung_unveraendert.py` | Blender + Python | alte Umgebungsstufen unveraendert (feste Vergleichswerte), Stufe deutlich, Probe-Stufe | A11 (15) + A12 (10) | 25 von 25 bestanden |
| kopfumriss | `skripte/17_kopfumriss_pruefen.py --bilder` | Blender | Bildrandregel fuer Muetze, Bommel, Hut, Haare, Hoerner an echten Figuren | A12 | 25 von 25 bestanden |
| kamera | `qa/kameramessung_selbsttest.py` | Python | Kameramessung (qa/videometrik.py) an Clips mit bekannter Kamerabewegung | A12 | 21 von 22 bestanden |
| a10demo | `qa/a10_demo_wiederholen.py` | Blender + Python | alter Weg (skripte/12, OPTIONEN_A10, Regelstand a11) = eingecheckte Demo aus Auftrag 10 | A12 (in A11 von Hand) | 17 von 17 bestanden |
| abstand | `qa/abstand_abgleich_selbsttest.py` | Python | Figurenabstand, Abgleich gemessene gegen gebaute Kamera | A12 | 19 von 19 bestanden |

## Zaehlung

- Testfaelle insgesamt (alle Protokolle): **373**, davon bestanden 372
- Je Skript: pw 80, gang 33, 05 31, korrektur 29, automatik 27, 09 26, kopfumriss 25, umgebung 25, kamera 22, abstand 19, kette 18, stile 18, a10demo 17, profile 3
- Je Art: erkennt_fehler 105, funktion 83, logik 69, kein_fehlalarm 55, unveraendert 54, daten 7
- Bis Auftrag 10 (fuenf Skripte 05, 09, pw, stile, automatik): 151 Faelle; ohne die fehlerfreie Ausgangsszene von 05, die das Protokoll nicht mitzaehlt: 150 (= 30 + 26 + 49 + 18 + 27 = 150)
- Davon Vergleiche mit festen Werten (Fingerabdruecke, alte Gaenge, alter Regelstand; Art 'unveraendert'): 54. Das BERECHNEN oder SCHREIBEN von Fingerabdruecken ist kein Testfall und wird nirgends mitgezaehlt.
- Stand Ende Auftrag 11: 243 Faelle; seither neu: 130
- Verschiedene gepruefte Regeln/Mechanismen: **174**
- Tests, in denen ein Werkzeug einen eingebauten Fehler finden muss: 105
- Verschiedene Fehlerarten, deren Erkennung getestet ist: **60**

## Verschiedene Fehlerarten (Erkennung getestet)

| Fehlerart | Tests |
|---|---|
| Auge nicht weit offen | 1: 05: Monsterauge halb geschlossen |
| Auge verdeckt | 1: 05: Braue hängt über dem Monsterauge |
| Augenringe fehlen | 1: 05: Augenringe des Monsters gelöscht |
| Aussehen veraendert | 3: 05: Auge verschoben (Gesicht verändert); 05: Monsternase verschoben (Aussehen verändert); 05: Oberteil umgefärbt (Kleidung verändert) |
| Bodenschatten fehlt | 2: 05: Bodenschatten des Monsters gelöscht; 05: Bodenschatten gelöscht |
| Drehbuch: Aktion passt nicht zur Figur | 1: automatik: kaputtes Drehbuch (Monster geht) -> Fehler an szenen[1].beats[0].aktionen[0] |
| Drehbuch: Figur nicht in der Szene | 1: automatik: kaputtes Drehbuch (Figur fehlt in Szene) -> Fehler an szenen[0].beats[0].aktionen[0] |
| Drehbuch: unbekannte Geste | 1: automatik: kaputtes Drehbuch (Geste) -> Fehler an szenen[1].beats[0].aktionen[0] |
| Drehbuch: unbekannte Variante | 1: automatik: kaputtes Drehbuch (Variante) -> Fehler an figuren.krampus.variante |
| Drehbuch: unbekannter Ausdruck | 1: automatik: kaputtes Drehbuch (Ausdruck) -> Fehler an szenen[0].beats[0].ausdruecke.kind |
| Drehbuch: unbekannter Ort | 1: automatik: kaputtes Drehbuch (ort) -> Fehler an szenen[0].ort |
| Effekt fehlt | 1: pw: ein Klang fehlt -> genau dieses Ereignis FEHLT |
| Effekt zeitversetzt | 1: pw: ganze Effektspur 0,25 s zu spaet -> durchgefallen |
| Effekt zu leise | 1: pw: leiser Klang (3–6 dB ueber Grund) -> schwach, nur Hinweis |
| Effekte ueberlagert | 1: pw: Ereignis 0,1 s nach einem anderen -> ueberlagert, nicht ok |
| Einstellungsgroesse ausserhalb der Grenzen | 1: 05: Kamera viel zu weit (12 mm) |
| Falten fehlen | 1: 05: Falten des Monsters gelöscht (glattes Gesicht) |
| Figur gleitet ohne Schritte | 1: 05: Figur gleitet ohne Gehbewegung |
| Figur verzerrt | 2: 05: Figur in die Höhe gezogen (verzerrt); 05: Kopf 15 % größer (falsche Proportion) |
| Figuren stehen ineinander | 2: abstand: Abstand: Koepfe ueberdecken sich -> FEHLER; abstand: Abstand: Monster 0,3 m neben dem Kind (naeher als die halbe Summe der Kopfbreiten) -> FEHLER 'stehen ineinander' |
| Flimmergefahr | 1: 05: Arm in gleicher Tiefe wie Oberteil |
| Fuesse angeschnitten | 1: pw: Koerper endet 4 % unter dem Bildrand (Knoechel) -> HINWEIS fuesse_angeschnitten |
| Fuss rutscht | 3: pw: Fuss gleitet 5 cm am Boden -> FEHLER rutschen; pw: Rutschen ausserhalb des Bildes -> nur HINWEIS; pw: dieselben Fusssprünge ohne Wende -> FEHLER rutschen |
| Fuss taucht ein | 1: pw: Fuss 3 cm unter dem Boden, im Bild -> FEHLER eintauchen |
| Gelenk ueberdreht | 1: 05: Bein um 95 Grad verdreht |
| Gesicht verdeckt | 1: pw: Kopf 20 Bilder hinter dem Koerper einer Figur weiter vorn -> HINWEIS gesicht_verdeckt |
| Gesichtsdetails zu schwach | 1: pw: Grossaufnahme, Augenringe 4,2 -> FEHLER |
| Glanzmaterial (Plastik-Look) | 1: 05: Glanz-Shader auf dem Oberteil |
| Kamera gekippt | 1: 05: Kamera 3 Grad gekippt |
| Kameramessung weicht von der gebauten Kamera ab | 6: abstand: Abgleich, echte Daten: Testsequenz, Messbericht a11 -> {'ohne_messwert': 2, 'uebersehen': 1, 'falsch': 1}; abstand: Abgleich, echte Daten: Testsequenz, Messbericht a12 -> {'ohne_messwert': 0, 'uebersehen': 0, 'falsch': 1}, alle Einstellungen passen; abstand: Abgleich: Einstellung ohne Messwert -> weicht ab (so entstand '0 % Zoomfahrten'); abstand: Abgleich: Push-in als 'kein Zoom' gemessen -> Zoom-ART FALSCH; abstand: Abgleich: Sprung nicht gemessen -> 'uebersehen', die Einstellung darueber hat keine SOLL-Einstellung; abstand: Abgleich: zusaetzlicher Sprung gemessen, wo die Kamera steht -> 'falsch gemeldet' |
| Knack am Schnitt | 1: pw: Knack im Ton am Schnitt -> HINWEIS |
| Kopf angeschnitten | 1: pw: Kopf einer stehenden Figur angeschnitten -> FEHLER |
| Kopf unter dem Untertitel | 2: 05: Kopf der Figur liegt im Untertitelband; pw: Kopf unter dem Untertitel -> HINWEIS |
| Kopfbedeckung oder Haare angeschnitten | 11: kopfumriss: Bommel oben angeschnitten: FEHLER kopfumriss_stehend, Rand oben, Teil Bommel; kopfumriss: Haar auf Kopfhoehe seitlich angeschnitten (neben dem Gesicht): FEHLER, Rand rechts; kopfumriss: Haare oben angeschnitten: FEHLER nach der Bildrandregel (Haare gehoeren zum Kopfumriss); kopfumriss: Hut seitlich angeschnitten (Test-Hut am Kopfknochen): FEHLER, Rand links, Teil Hut_Krempe; kopfumriss: Krampus steht, Hoerner oben angeschnitten: FEHLER kopfumriss_stehend (die Regel gilt fuer alle Figuren); kopfumriss: Schirm der Kappe seitlich angeschnitten: FEHLER, Rand rechts, Teil Kappe_Schirm; kopfumriss: Toleranz: 4 Bildpunkt(e) Ueberstand -> FEHLER (Grenze 2 Bildpunkte); pw: A12 Bommel 8 Bildpunkte ueber dem oberen Rand, Figur steht -> FEHLER kopfumriss_stehend; pw: A12 Haare 5 Bildpunkte ueber dem oberen Rand -> FEHLER (Haare gehoeren zum Kopfumriss); pw: A12 Hut 12 Bildpunkte ueber dem linken Rand -> FEHLER, Rand links; pw: A12 Toleranz: 2.5 Bildpunkte Ueberstand -> FEHLER (Grenze 2) |
| Korrektur verschlechtert das Bild | 8: korrektur: Falle: der Versuch, der die Nebenfigur anschneidet, wird zurueckgenommen; korrektur: Grenze: gemeldet statt immer weiter verschoben; korrektur: Kopfumriss: am Ende ist kein Kopfumriss angeschnitten oder der Rest ist gemeldet (nicht verdeckt); korrektur: Kopfumriss: ein Versuch, der den Hut der Nebenfigur neu anschneidet, wird zurueckgenommen (zaehlt als Anschnitt); korrektur: Nachbar: ein Versuch, der den Sprung in die naechste Einstellung verschlechtert, wird zurueckgenommen; korrektur: Rutschen und Kontakt-Ton: keine Kamerakorrektur, Lauf endet nach einer Runde; korrektur: gegenlaeufige Befunde: Ergebnis gemeldet (geloest oder nicht automatisch loesbar), Lauf endet; korrektur: unloesbar: gemeldet als 'nicht automatisch loesbar' mit Grund |
| Kulissenbewegung unsichtbar | 1: pw: Einzeltest: unbewegte Gruppe nicht sichtbar, Fleck sichtbar |
| Monster ohne Augen | 1: 05: Monster ohne Augen (leere Höhlen) |
| Monsteraugen zu klein | 1: 05: Monsteraugen 30 % kleiner |
| Monstermimik erstarrt | 1: pw: Monster-Grossaufnahme 4 s ohne Mimik und Kopfbewegung -> HINWEIS mimik_starr |
| Name verletzt das Namenssystem | 1: 05: Objekt heißt 'Cube.001' |
| Objekt oder Figur schwebt | 3: 05: Laterne 40 cm angehoben (schwebt); 05: Monster 40 cm angehoben (schwebt); pw: beide Fuesse 12 Bilder 10 cm in der Luft -> HINWEIS schweben |
| Pupille nicht rund | 1: 05: Monster mit Schlitzpupillen |
| Pupille zu gross | 1: 05: Monster-Pupillen fast doppelt so groß |
| Scheinschnitt | 1: pw: Schnitt mitten in der Szene ohne Kamerasprung -> FEHLER Scheinschnitt |
| Schlagschatten statt Bodenschatten | 1: 05: Lampe wirft Schlagschatten |
| Schrift ueber Auge | 1: pw: Monsterauge unter dem Untertitel -> FEHLER |
| Schritt-Ton versetzt | 3: pw: Ton 133 ms spaet -> HINWEIS; pw: Ton 233 ms spaet -> FEHLER; pw: Ton 67 ms zu frueh (wahrnehmbar ab 45 ms) -> HINWEIS |
| Silhouette angeschnitten | 1: pw: Monster ragt oben 3 % aus dem Bild -> HINWEIS silhouette |
| Stil fehlt im Drehbuch | 1: stile: Drehbuch {} ergibt einen klaren Fehler |
| Stil unbekannt | 2: automatik: kaputtes Drehbuch (Stil) -> Fehler an stil; stile: Drehbuch {'stil': 'STYLE_009'} ergibt einen klaren Fehler |
| Stil weicht ab | 3: stile: ref1_pocong gegen die fremden Stile: mehr Abweichungen als gegen den eigenen; stile: ref2_hachishakusama gegen die fremden Stile: mehr Abweichungen als gegen den eigenen; stile: ref3_teketeke gegen die fremden Stile: mehr Abweichungen als gegen den eigenen |
| Stimme passt nicht zum Drehbuch | 1: kette: Zeitplan: falsche Satzzahl -> klarer Fehler |
| Ton nicht am Fusskontakt | 8: pw: A12 Geraeusch mit falschem Zeitpunkt: 2 Bilder (67 ms) zu frueh -> HINWEIS; pw: A12 Geraeusch mit falschem Zeitpunkt: 3 Bilder (100 ms) zu frueh -> FEHLER; pw: A12 Geraeusch mit falschem Zeitpunkt: 5 Bilder (167 ms) zu spaet -> HINWEIS; pw: A12 Geraeusch mit falschem Zeitpunkt: 7 Bilder (233 ms) zu spaet -> FEHLER; pw: A12 Geraeusch ohne jeden Fussaufsatz (Figur steht) -> FEHLER kontakt_ton; pw: A12 Stampfer liegt auf einem Aufsatz der ANDEREN Figur, 11 Bilder vom eigenen entfernt -> FEHLER (kein Verrechnen zwischen Figuren); pw: A12 fehlendes Geraeusch MITTEN in der Schrittfolge -> FEHLER kontakt_ton_fehlt am richtigen Aufsatz; pw: A12 fehlendes Geraeusch am ENDE der Schrittfolge -> HINWEIS kontakt_ton_fehlt_rand |
| falsches Bildformat | 1: 05: Querformat 1920×1080 |
| geplanter Uebergang fehlt | 1: pw: geplanter harter Schnitt fehlt -> FEHLER |
| keine Lichtstimmung | 1: 05: Keine Lichtstimmung gesetzt |
| unbekannte Umgebungsstufe | 2: kette: Drehbuch-Pruefung: "deutlich" ist erlaubt, eine unbekannte Stufe bleibt ein Fehler; kette: Umgebung: unbekannte Stufe -> klarer Fehler |
| uneinheitliches Licht | 1: 05: Zweite Szenenlicht-Gruppe (uneinheitliches Licht) |
| zu wenig Randluft | 1: pw: Kopf klebt am linken Rand (0,4 % Luft) -> HINWEIS randluft |
| zwei Muender sichtbar | 1: 05: Zwei Münder gleichzeitig sichtbar |

## Ueberschneidungen

### Dieselbe Regel mehrfach geprueft (Grenzwerte, Varianten, Wiederholung je Stil)

| Regel | Faelle |
|---|---|
| Fingerabdruck = Manifest | 9: 09: Fingerabdruck Hauptfigur, Outfit rotkapuze; 09: Fingerabdruck Hauptfigur, Outfit regen; 09: Fingerabdruck Hauptfigur, Outfit ringel; 09: Fingerabdruck Hauptfigur, Outfit kappe; 09: Fingerabdruck Hauptfigur, Outfit klassik; 09: Fingerabdruck Mittagsfrau (mit Mimik-Formschluesseln); 09: Fingerabdruck Krampus (mit Mimik-Formschluesseln); 09: Fingerabdruck Nachtkrapp (mit Mimik-Formschluesseln); 09: Krampus-Variante 'deutlich': stimmt mit dem Manifest |
| Gegenprobe: Stufe deutlich baut anders | 10: umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: dorfstrasse_nacht; umgebung: Gegenprobe: Probe-Stufe probe12 baut etwas anderes als deutlich: dorfstrasse_nacht; umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: gasse_nacht; umgebung: Gegenprobe: Probe-Stufe probe12 baut etwas anderes als deutlich: gasse_nacht; umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: kinderzimmer_nacht; umgebung: Gegenprobe: Probe-Stufe probe12 baut etwas anderes als deutlich: kinderzimmer_nacht; umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: kornfeld_mittag; umgebung: Gegenprobe: Probe-Stufe probe12 baut dasselbe wie deutlich: kornfeld_mittag; umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: winterhof_nacht; umgebung: Gegenprobe: Probe-Stufe probe12 baut etwas anderes als deutlich: winterhof_nacht |
| Kopfumriss: Voraussetzung oder Messgenauigkeit des Falls | 10: kopfumriss: Muetze vollstaendig sichtbar: im gerenderten Bild liegt in der obersten Zeile nichts von der Figur; kopfumriss: Bommel oben angeschnitten: gemessener Ueberstand = aus der Geometrie berechneter (hoechstens 1 Bildpunkt Abweichung); kopfumriss: Bommel oben angeschnitten: der Kopf selbst ist ganz im Bild (deshalb sah die alte Regel nichts); kopfumriss: Bommel oben angeschnitten: im gerenderten Bild liegt der Bommel in der obersten Zeile; kopfumriss: Hut: der Test-Hut sitzt auf dem Kopf und ragt seitlich ueber ihn hinaus (Voraussetzung des Falls); kopfumriss: Haare: die Frisur ragt ueber den Kopf hinaus (Voraussetzung des Falls); kopfumriss: Haengendes Haar: unterhalb des Kinns reicht es weiter nach rechts als auf Kopfhoehe (Voraussetzung des Falls); kopfumriss: Normale Kopfbewegung: der Umriss bewegt sich wirklich mit (Bommel schwingt seitlich mehr als 1 % der Bildbreite); kopfumriss: Krampus: die aeltere Regel 'silhouette' meldet denselben Rand weiterhin als Hinweis (Ueberschneidung, dokumentiert); kopfumriss: Durchscheinend oder deckend: Atemwolke und Augenschein zaehlen nicht zum Kopfumriss, Horn, Ohr und Maehne schon |
| Messwerkzeug: Grundlage | 2: abstand: Abstand: Monster erst ab Bild 31 erschienen -> nur die gemeinsamen 30 Bilder zaehlen; abstand: Abgleich: SOLL aus der Vermessung: 2 Einstellungen (Push-in, kein Zoom), 1 Sprung |
| Schauplatz-Fingerabdruck = Stand vor Auftrag 11 | 15: umgebung: Schauplatz unveraendert: dorfstrasse_nacht Stufe True; umgebung: Schauplatz unveraendert: dorfstrasse_nacht Stufe voll; umgebung: Schauplatz unveraendert: gasse_nacht Stufe True; umgebung: Schauplatz unveraendert: gasse_nacht Stufe voll; umgebung: Schauplatz unveraendert: kinderzimmer_nacht Stufe True; umgebung: Schauplatz unveraendert: kinderzimmer_nacht Stufe voll; umgebung: Schauplatz unveraendert: kornfeld_mittag Stufe True; umgebung: Schauplatz unveraendert: kornfeld_mittag Stufe voll; umgebung: Schauplatz unveraendert: winterhof_nacht Stufe True; umgebung: Schauplatz unveraendert: winterhof_nacht Stufe voll; umgebung: Schauplatz unveraendert seit Auftrag 11: dorfstrasse_nacht Stufe deutlich; umgebung: Schauplatz unveraendert seit Auftrag 11: gasse_nacht Stufe deutlich; umgebung: Schauplatz unveraendert seit Auftrag 11: kinderzimmer_nacht Stufe deutlich; umgebung: Schauplatz unveraendert seit Auftrag 11: kornfeld_mittag Stufe deutlich; umgebung: Schauplatz unveraendert seit Auftrag 11: winterhof_nacht Stufe deutlich |
| alter Gang Bild fuer Bild = Basis | 7: gang: alter Gang unveraendert: selbsttest05_AN_Gehen; gang: alter Gang unveraendert: v1_AN_Gehen; gang: alter Gang unveraendert: v2_AN_Gehen_Bodenkontakt; gang: alter Gang unveraendert: pruefung09_AN_Gehen_Natur; gang: alter Gang unveraendert: regie_A10_AN_Gehen_Natur; gang: alter Gang unveraendert: v2_Krampus_Bodenkontakt; gang: alter Gang unveraendert: regie_A10_Krampus_Bodenkontakt |
| alter Weg skripte/12 = Demo aus Auftrag 10 | 17: a10demo: skripte/12 laeuft durch (Regie-Standard OPTIONEN_A10, Regelstand a11); a10demo: Vermessung sz01.json gleich (ohne die drei neuen Felder); a10demo: Vermessung sz02.json gleich (ohne die drei neuen Felder); a10demo: Vermessung sz03.json gleich (ohne die drei neuen Felder); a10demo: videoanalyse_runde1.json Byte fuer Byte gleich; a10demo: videoanalyse_runde2.json Byte fuer Byte gleich; a10demo: videoanalyse_runde3.json Byte fuer Byte gleich; a10demo: videoanalyse_runde4.json Byte fuer Byte gleich; a10demo: korrekturen.json Byte fuer Byte gleich; a10demo: untertitel.ass Byte fuer Byte gleich; a10demo: ton/sz01_ton.json Byte fuer Byte gleich; a10demo: ton/sz02_ton.json Byte fuer Byte gleich; a10demo: ton/sz03_ton.json Byte fuer Byte gleich; a10demo: drehbuch.json gleich bis auf das Feld 'titel'; a10demo: ausgabe/plan.json gleich bis auf das Feld 'titel'; a10demo: ausgabe/bericht.json gleich bis auf das Feld 'projekt'; a10demo: Storyboard: 12 Bilder Pixel fuer Pixel gleich |
| figurenabstand | 8: abstand: Abstand: zwei Figuren 2 m auseinander -> bestanden, keine Deckung; abstand: Abstand: breites Monster (Arme, Rute) 0,9 m neben dem Kind, Kaesten ueberdecken sich ganz -> Hinweis 'beruehren sich', kein FEHLER (die Koerperkerne sind getrennt); abstand: Abstand: Monster 0,3 m neben dem Kind (naeher als die halbe Summe der Kopfbreiten) -> FEHLER 'stehen ineinander'; abstand: Abstand: Koepfe ueberdecken sich -> FEHLER; abstand: Abstand: Figuren streifen sich (20 % der Breite) -> Hinweis, kein Fehler; abstand: Abstand: Deckung nur 5 Bilder lang (0,17 s) -> ok (kuerzer als 0,33 s); abstand: Abstand: zweite Figur ausserhalb des Bildes -> kein Paar, bestanden; abstand: Abstand, echte Daten: Geschichte C (Krampus haelt 0,9 m Abstand, sein Arm liegt ueber dem Kind; beide Monster 0,94 m auseinander) -> zwei Hinweise, kein FEHLER |
| geschichte: Reihenfolge der Aktionen | 2: automatik: 'erschrak und rannte davon': erst Erschrecken, dann Rennen; automatik: 'stampfte ... und bruellte': Krampus bewegt sich und bruellt |
| kamera_abgleich | 9: abstand: Abgleich: Messung trifft alles -> stimmt ueberein; abstand: Abgleich: Push-in als 'kein Zoom' gemessen -> Zoom-ART FALSCH; abstand: Abgleich: Einstellung ohne Messwert -> weicht ab (so entstand '0 % Zoomfahrten'); abstand: Abgleich: Sprung nicht gemessen -> 'uebersehen', die Einstellung darueber hat keine SOLL-Einstellung; abstand: Abgleich: zusaetzlicher Sprung gemessen, wo die Kamera steht -> 'falsch gemeldet'; abstand: Abgleich: Zoomrate 0,4 %/s daneben, Art richtig -> passt (Toleranz 0,5 %/s); abstand: Abgleich: Zoomrate 1,2 %/s daneben, Art richtig -> 'Zoomrate weicht ab' (vermerkt, kein Fehler der Art); abstand: Abgleich, echte Daten: Testsequenz, Messbericht a11 -> {'ohne_messwert': 2, 'uebersehen': 1, 'falsch': 1}; abstand: Abgleich, echte Daten: Testsequenz, Messbericht a12 -> {'ohne_messwert': 0, 'uebersehen': 0, 'falsch': 1}, alle Einstellungen passen |
| mimik: Formschluessel, Augen unberuehrt | 3: 09: Mittagsfrau: Mimik grinsen, fauchen, starren angelegt, kein Augenteil veraendert; 09: Krampus: Mimik zorn, bruellen, lauern, schnauben angelegt, kein Augenteil veraendert; 09: Nachtkrapp: Mimik zorn, lauern, straeuben angelegt, kein Augenteil veraendert |
| monsterbewegung: Geste gebaut | 10: 09: Mittagsfrau: neue Bewegung Sichelschwung gebaut; 09: Mittagsfrau: neue Bewegung Zeigen gebaut; 09: Mittagsfrau: neue Bewegung Lauern gebaut; 09: Krampus: neue Bewegung Kette_rasseln gebaut; 09: Krampus: neue Bewegung Bruellen gebaut; 09: Krampus: neue Bewegung Schnueffeln gebaut; 09: Krampus: neue Bewegung Ducken gebaut; 09: Nachtkrapp: neue Bewegung Fluegelschlag gebaut; 09: Nachtkrapp: neue Bewegung Kopf_schief gebaut; 09: Nachtkrapp: neue Bewegung Trippeln gebaut |
| neuer Gang haelt Grenze: eintauchen | 5: gang: kind_natur_anlauf_stopp_rechts: eintauchen_cm <= 0.3; gang: kind_natur_anlauf_stopp_links: eintauchen_cm <= 0.3; gang: kind_natur_nur_stopp: eintauchen_cm <= 0.3; gang: krampus_natur_links: eintauchen_cm <= 0.3; gang: krampus_natur_rechts: eintauchen_cm <= 0.3 |
| neuer Gang haelt Grenze: gleiten | 5: gang: kind_natur_anlauf_stopp_rechts: gleiten_cm <= 0.5; gang: kind_natur_anlauf_stopp_links: gleiten_cm <= 0.5; gang: kind_natur_nur_stopp: gleiten_cm <= 0.5; gang: krampus_natur_links: gleiten_cm <= 0.5; gang: krampus_natur_rechts: gleiten_cm <= 0.5 |
| neuer Gang haelt Grenze: ruck | 5: gang: kind_natur_anlauf_stopp_rechts: ruck_cm <= 5.0; gang: kind_natur_anlauf_stopp_links: ruck_cm <= 5.0; gang: kind_natur_nur_stopp: ruck_cm <= 5.0; gang: krampus_natur_links: ruck_cm <= 5.0; gang: krampus_natur_rechts: ruck_cm <= 5.0 |
| neuer Gang haelt Grenze: rutschen | 5: gang: kind_natur_anlauf_stopp_rechts: rutschen_cm <= 0.3; gang: kind_natur_anlauf_stopp_links: rutschen_cm <= 0.3; gang: kind_natur_nur_stopp: rutschen_cm <= 0.3; gang: krampus_natur_links: rutschen_cm <= 0.3; gang: krampus_natur_rechts: rutschen_cm <= 0.3 |
| neuer Gang haelt Grenze: schweben | 5: gang: kind_natur_anlauf_stopp_rechts: schweben_cm <= 0.5; gang: kind_natur_anlauf_stopp_links: schweben_cm <= 0.5; gang: kind_natur_nur_stopp: schweben_cm <= 0.5; gang: krampus_natur_links: schweben_cm <= 0.5; gang: krampus_natur_rechts: schweben_cm <= 0.5 |
| planung: Anteile der Kamerabewegung | 3: automatik: STYLE_001: Kamerabewegungen nahe am Stil (hoechstens 0,10 daneben); automatik: STYLE_002: Kamerabewegungen nahe am Stil (hoechstens 0,10 daneben); automatik: STYLE_003: Kamerabewegungen nahe am Stil (hoechstens 0,10 daneben) |
| planung: Totale am Szenenbeginn | 3: automatik: STYLE_001: erste Einstellung jeder Szene ist eine Totale; automatik: STYLE_002: erste Einstellung jeder Szene ist eine Totale; automatik: STYLE_003: erste Einstellung jeder Szene ist eine Totale |
| planung: lueckenlose Bildfolge | 3: automatik: STYLE_001: Einstellungen lueckenlos, Dauer = Summe der Saetze; automatik: STYLE_002: Einstellungen lueckenlos, Dauer = Summe der Saetze; automatik: STYLE_003: Einstellungen lueckenlos, Dauer = Summe der Saetze |
| produktion.lebendig_je_szene: Vorrang Aufruf/Drehbuch | 2: kette: Umgebung: ausdruecklich --lebendig deutlich gilt fuer alle Szenen, obwohl das Drehbuch "voll" eintraegt; kette: Umgebung: ohne Angabe gilt das Drehbuch, False bleibt False (alte Regel 'oder' haette es ueberschrieben), fehlend = "voll" |
| produktion.render_grenze (Sperre ohne Freigabe) | 3: kette: Sperre: 48-s-Film ohne Freigabe -> nur 15 s (450 Bilder); kette: Sperre: mit Freigabe -> ganzer Film; kette: Sperre: kurze Testsequenz (10 s) wird ganz gerendert |
| produktion: Sprechtext | 2: kette: Sprechtext: alle Saetze in Drehbuch-Reihenfolge; kette: Sprechtext: Pause nach dem Satz aus dem Stil, am Szenenende 0,5 s laenger |
| produktion: Toene | 2: kette: Toene: jeder geplante Ton der Demo kann gemischt werden; kette: Toene: Katalog der Effekte = Effekte der Tonmischung |
| produktion: Zeitplan | 3: kette: Zeitplan: das Drehbuch selbst bleibt unveraendert; kette: Zeitplan: jeder Satz beginnt im Bild seines gemessenen Anfangs (bildgenau); kette: Zeitplan: Plan so lang wie die Stimme (hoechstens 1 Bild) |
| selbstkorrektur: Falle | 4: korrektur: Falle: der Versuch, der die Nebenfigur anschneidet, wird zurueckgenommen; korrektur: Falle: kein Stand wird zweimal gebaut (kein Pendeln); korrektur: Falle: am Ende kein Anschnitt mehr; korrektur: Falle: Punktzahl des besten Stands steigt nie |
| selbstkorrektur: Grenze | 2: korrektur: Grenze: kein Stand jenseits der Grenzen gebaut; korrektur: Grenze: gemeldet statt immer weiter verschoben |
| selbstkorrektur: Kopfumriss | 2: korrektur: Kopfumriss: ein Versuch, der den Hut der Nebenfigur neu anschneidet, wird zurueckgenommen (zaehlt als Anschnitt); korrektur: Kopfumriss: am Ende ist kein Kopfumriss angeschnitten oder der Rest ist gemeldet (nicht verdeckt) |
| selbstkorrektur: Nachbar | 2: korrektur: Nachbar: ein Versuch, der den Sprung in die naechste Einstellung verschlechtert, wird zurueckgenommen; korrektur: Nachbar: am Ende in keiner Einstellung ein Anschnitt |
| selbstkorrektur: einfacher Anschnitt | 2: korrektur: einfacher Anschnitt: geloest, am Ende kein Befund; korrektur: einfacher Anschnitt: hoechstens 3 Runden |
| selbstkorrektur: gegenlaeufige Befunde | 3: korrektur: gegenlaeufige Befunde: die alte Logik erzeugt in spaeteren Runden NEUE Befunde (wechselnde Fehler); korrektur: gegenlaeufige Befunde: die neue Logik nimmt keinen Stand an, der einen neuen Befund gegen einen alten tauscht; korrektur: gegenlaeufige Befunde: Ergebnis gemeldet (geloest oder nicht automatisch loesbar), Lauf endet |
| selbstkorrektur: unloesbar | 3: korrektur: unloesbar: gemeldet als 'nicht automatisch loesbar' mit Grund; korrektur: unloesbar: hoechstens 3 Versuche, Lauf endet von selbst; korrektur: unloesbar: Befund bleibt im Bericht stehen (nicht verdeckt) |
| stilprofil: Dateien bleiben | 2: stile: Aendern im Speicher veraendert keine Stildatei (auch folklore_horror.json nicht); stile: Originaldateien nach dem Kopietest unveraendert |
| stilprofil: Pflichtfelder | 3: stile: STYLE_001 vollstaendig (Teke Teke); stile: STYLE_002 vollstaendig (Pocong); stile: STYLE_003 vollstaendig (Hachishakusama) |
| stilprofile = Messdaten | 4: stile: Profile stimmen mit den Messdaten ihrer Referenz (Neuerzeugung und Vergleich); profile: STYLE_001: stimmt mit den Messdaten; profile: STYLE_002: stimmt mit den Messdaten; profile: STYLE_003: stimmt mit den Messdaten |
| stilvergleich --stil (eigener Stil) | 3: stile: ref3_teketeke gegen eigenen Stil STYLE_001: kein Fehler, alles im Bereich; stile: ref1_pocong gegen eigenen Stil STYLE_002: kein Fehler, alles im Bereich; stile: ref2_hachishakusama gegen eigenen Stil STYLE_003: kein Fehler, alles im Bereich |
| stilvergleich --stil (fremder Stil) | 3: stile: ref3_teketeke gegen die fremden Stile: mehr Abweichungen als gegen den eigenen; stile: ref1_pocong gegen die fremden Stile: mehr Abweichungen als gegen den eigenen; stile: ref2_hachishakusama gegen die fremden Stile: mehr Abweichungen als gegen den eigenen |
| stilvergleich: Referenz gegen den gemeinsamen Bereich | 3: pw: ref1_pocong: alle Stilmerkmale im eigenen Referenzbereich (Ausnahmen dokumentiert); pw: ref2_hachishakusama: alle Stilmerkmale im eigenen Referenzbereich (Ausnahmen dokumentiert); pw: ref3_teketeke: alle Stilmerkmale im eigenen Referenzbereich (Ausnahmen dokumentiert) |
| videoanalyse --regelstand a11 (alte Regeln nachstellbar) | 3: pw: A12 Regelstand a11: derselbe Bommel-Anschnitt wird NICHT gemeldet, Bericht im alten Format (die alte Luecke, nachgestellt); pw: A12 Regelstand a11: schritt_weich wird nicht geprueft (die alte Luecke, nachgestellt); kopfumriss: Bommel oben angeschnitten: Regelstand a11 meldet nichts (die alte Luecke, nachgestellt) |
| videoanalyse.kontakt_ton | 3: pw: Ton 133 ms spaet -> HINWEIS; pw: Ton 233 ms spaet -> FEHLER; pw: Ton 67 ms zu frueh (wahrnehmbar ab 45 ms) -> HINWEIS |
| videoanalyse.kontakt_ton (a12) | 16: pw: A12 Kinderschritte links und rechts (schritt_weich) genau auf dem Aufsatz -> 5 geprueft, alle synchron, kein Befund; pw: A12 Krampus-Stampfer auf jedem Aufsatz -> 5 synchron; pw: A12 normale Schritte und Tritte (schritt, tritt) -> geprueft und synchron; pw: A12 fehlendes Geraeusch MITTEN in der Schrittfolge -> FEHLER kontakt_ton_fehlt am richtigen Aufsatz; pw: A12 fehlendes Geraeusch am ENDE der Schrittfolge -> HINWEIS kontakt_ton_fehlt_rand; pw: A12 Geraeusch mit falschem Zeitpunkt: 1 Bild (33 ms) zu frueh -> synchron; pw: A12 Geraeusch mit falschem Zeitpunkt: 2 Bilder (67 ms) zu frueh -> HINWEIS; pw: A12 Geraeusch mit falschem Zeitpunkt: 3 Bilder (100 ms) zu frueh -> FEHLER; pw: A12 Geraeusch mit falschem Zeitpunkt: 3 Bilder (100 ms) zu spaet -> synchron; pw: A12 Geraeusch mit falschem Zeitpunkt: 5 Bilder (167 ms) zu spaet -> HINWEIS; pw: A12 Geraeusch mit falschem Zeitpunkt: 7 Bilder (233 ms) zu spaet -> FEHLER; pw: A12 doppeltes Geraeusch (zwei Toene fuer einen Aufsatz) -> FEHLER kontakt_ton_doppelt, die uebrigen bleiben synchron; pw: A12 Geraeusch ohne jeden Fussaufsatz (Figur steht) -> FEHLER kontakt_ton; pw: A12 beide Fuesse setzen gleichzeitig auf (Huepfer), ein Ton je Landung -> ein Aufsatz 'L+R', synchron, kein 'fehlt'; pw: A12 zwei Figuren, Toene nennen ihre Figur -> jeder Ton am Aufsatz der eigenen Figur (7 synchron); pw: A12 Stampfer liegt auf einem Aufsatz der ANDEREN Figur, 11 Bilder vom eigenen entfernt -> FEHLER (kein Verrechnen zwischen Figuren) |
| videoanalyse.kopfumriss (a12) | 11: pw: A12 Muetze vollstaendig sichtbar -> kein Befund; pw: A12 Bommel 8 Bildpunkte ueber dem oberen Rand, Figur steht -> FEHLER kopfumriss_stehend; pw: A12 Hut 12 Bildpunkte ueber dem linken Rand -> FEHLER, Rand links; pw: A12 Haare 5 Bildpunkte ueber dem oberen Rand -> FEHLER (Haare gehoeren zum Kopfumriss); pw: A12 normale Kopfbewegung, Umriss schwingt bis 1,5 % unter den Rand, bleibt im Bild -> kein Fehlalarm; pw: A12 Toleranz: 1.5 Bildpunkte Ueberstand -> kein Befund (Grenze 2); pw: A12 Toleranz: 2.5 Bildpunkte Ueberstand -> FEHLER (Grenze 2); pw: A12 Grossaufnahme (Kopf 50 % der Bildhoehe), Muetze angeschnitten -> gewollt, kein Fehler; pw: A12 Figur bewegt sich (Auftritt/Abgang), Schirm ueber dem rechten Rand -> HINWEIS, kein FEHLER; pw: A12 nur 3 Bilder Anschnitt, waehrend die Figur anlaeuft -> HINWEIS (Zeitraum auf 1 s erweitert), kein FEHLER; pw: A12 lange Haare ragen nur UNTEN aus dem Bild -> kein Befund (der untere Rand zaehlt nicht) |
| videoanalyse.kopfumriss an echter Figur (a12) | 14: kopfumriss: Muetze vollstaendig sichtbar: kein Befund; kopfumriss: Bommel oben angeschnitten: FEHLER kopfumriss_stehend, Rand oben, Teil Bommel; kopfumriss: Schirm der Kappe seitlich angeschnitten: FEHLER, Rand rechts, Teil Kappe_Schirm; kopfumriss: Hut seitlich angeschnitten (Test-Hut am Kopfknochen): FEHLER, Rand links, Teil Hut_Krempe; kopfumriss: Haare oben angeschnitten: FEHLER nach der Bildrandregel (Haare gehoeren zum Kopfumriss); kopfumriss: Haengendes Haar verlaesst das Bild unten und seitlich unterhalb des Kinns (Portraet): kein Befund; kopfumriss: Haar auf Kopfhoehe seitlich angeschnitten (neben dem Gesicht): FEHLER, Rand rechts; kopfumriss: Normale Kopfbewegung ohne Anschnitt: kein Fehlalarm; kopfumriss: Grossaufnahme mit angeschnittenem Bommel: gewollt (weder Fehler noch Hinweis); kopfumriss: Figur geht aus dem Bild, der Schirm erreicht den Rand zuerst: Hinweis (Auftritt/Abgang), kein Fehler durch den Kopfumriss; kopfumriss: Krampus steht, Hoerner oben angeschnitten: FEHLER kopfumriss_stehend (die Regel gilt fuer alle Figuren); kopfumriss: Atemwolke (durchscheinend) ragt seitlich aus dem Bild, alle festen Kopfteile sind im Bild: kein Befund; kopfumriss: Toleranz: 1 Bildpunkt(e) Ueberstand -> kein Befund (Grenze 2 Bildpunkte); kopfumriss: Toleranz: 4 Bildpunkt(e) Ueberstand -> FEHLER (Grenze 2 Bildpunkte) |
| videometrik: Kamerabewegung erkennen (fahrt) | 4: kamera: fahrt: fahrt; kamera: fahrt_hoch: fahrt; kamera: verfolgung: fahrt; kamera: fahrt_kind: fahrt |
| videometrik: Kamerabewegung erkennen (push_in) | 5: kamera: push_in: push_in; kamera: ruhig: push_in; kamera: push_in_gasse: push_in; kamera: push_in_kind: push_in; kamera: schlussblende: push_in |
| videometrik: Kamerabewegung erkennen (statisch) | 5: kamera: statisch: statisch; kamera: fast_statisch: statisch; kamera: statisch_gasse: statisch; kamera: statisch_schnee: statisch; kamera: statisch_krampus: statisch |

### Dieselbe Fehlerart von mehreren Regeln oder Werkzeugen erkannt (gewollte Doppelung auf verschiedenen Stufen)

| Fehlerart | Regeln | Skripte |
|---|---|---|
| Aussehen veraendert | pruefung.figuren: Fingerabdruck (Form); pruefung.figuren: Fingerabdruck (Material); pruefung.monster: Fingerabdruck | 05 |
| Bodenschatten fehlt | pruefung.figuren: Bodenschatten; pruefung.monster: Bodenschatten | 05 |
| Figur verzerrt | pruefung.figuren: Proportion Beine; pruefung.figuren: Proportion Kopf | 05 |
| Fuss rutscht | videoanalyse.rutschen; videoanalyse.rutschen (Fusssprung); videoanalyse.rutschen_ausserhalb | pw |
| Kopf unter dem Untertitel | pruefung.bildaufbau: Untertitelband; videoanalyse.schrift_kopf | 05, pw |
| Kopfbedeckung oder Haare angeschnitten | videoanalyse.kopfumriss (a12); videoanalyse.kopfumriss an echter Figur (a12) | kopfumriss, pw |
| Korrektur verschlechtert das Bild | selbstkorrektur: Falle; selbstkorrektur: Grenze; selbstkorrektur: Kopfumriss; selbstkorrektur: Nachbar; selbstkorrektur: Rutschen und Kontakt-Ton; selbstkorrektur: gegenlaeufige Befunde; selbstkorrektur: unloesbar | korrektur |
| Objekt oder Figur schwebt | pruefung.monster: Schweben; pruefung.schweben: Objekt; videoanalyse.schweben | 05, pw |
| Stil unbekannt | drehbuch.pruefe: Stil; stilprofil: Stil unbekannt | automatik, stile |
| unbekannte Umgebungsstufe | drehbuch.pruefe: lebendig; produktion.lebendig_je_szene: Stufe | kette |

## Vergleich mit der Zaehlung von Auftrag 11

| Skript | Auftrag 11 | jetzt | neu |
|---|---|---|---|
| 05 | 31 | 31 | +0 |
| 09 | 26 | 26 | +0 |
| pw | 49 | 80 | +31 |
| stile | 18 | 18 | +0 |
| automatik | 27 | 27 | +0 |
| profile | 3 | 3 | +0 |
| gang | 33 | 33 | +0 |
| korrektur | 23 | 29 | +6 |
| kette | 18 | 18 | +0 |
| umgebung | 15 | 25 | +10 |
| kopfumriss | 0 | 25 | +25 |
| kamera | 0 | 22 | +22 |
| a10demo | 0 | 17 | +17 |
| abstand | 0 | 19 | +19 |
| **Summe** | **243** | **373** | **+130** |

## Derselbe Bereich in mehreren Skripten geprueft

Gewollt auf verschiedenen Stufen (z. B. die Kopfumriss-Regel an kuenstlichen Zahlen, an echten Figuren und in der Selbstkorrektur) – die Faelle zaehlen einzeln, pruefen aber teilweise dasselbe.

| Bereich | Skripte |
|---|---|
| drehbuch.pruefe | automatik, kette |
| stilprofile = Messdaten | profile, stile |
| videoanalyse --regelstand a11 | kopfumriss, pw |
| videoanalyse.kopfumriss | kopfumriss, pw |

## Gleichnamige Testfaelle

- keine (jeder Testfall hat einen eigenen Namen)
