# Testinventar

Erzeugt von `qa/testinventar.py` aus den letzten Testprotokollen. Jede Zahl ist gezaehlt, nicht geschaetzt.

## Testskripte

| Kuerzel | Skript | laeuft in | prueft | seit | Stand |
|---|---|---|---|---|---|
| 05 | `skripte/05_pruefung_selbsttest.py` | Blender | Szenenpruefung (studio/pruefung.py) mit 30 eingebauten Fehlern | A06 | 31 von 31 bestanden |
| 09 | `skripte/09_figuren_und_mimik_pruefen.py` | Blender | Figuren, Monster, Mimik, Gesten, Fingerabdruecke | A10 | 26 von 26 bestanden |
| pw | `qa/selbsttest_pruefwerkzeuge.py` | Python | Videoanalyse, Ton-Bild, Endabnahme, Gesichtsdetails, Uebergaenge, Toleranzen, Umgebungsmessung | A09 (24) + A10 (25) | 49 von 49 bestanden |
| stile | `qa/stile_selbsttest.py` | Python | Stilbibliothek | A10 | 18 von 18 bestanden |
| automatik | `qa/automatik_selbsttest.py` | Python | Geschichte -> Drehbuch -> Plan | A10 | 27 von 27 bestanden |
| profile | `werkzeuge/stilprofile_erzeugen.py --pruefen` | Python | Stilprofile = Messdaten | A10 | 3 von 3 bestanden |
| gang | `skripte/14_gang_pruefen.py` | Blender | alte Gaenge unveraendert, neue Uebergaenge | A11 | 33 von 33 bestanden |
| korrektur | `qa/selbstkorrektur_selbsttest.py` | Python | Selbstkorrektur ohne Pendeln | A11 | 23 von 23 bestanden |
| kette | `qa/kette_selbsttest.py` | Python | Produktionskette (Stimme, Dauer, Ton, Untertitel, Sperre) | A11 | 18 von 18 bestanden |
| umgebung | `skripte/15_umgebung_fingerabdruck.py + qa/umgebung_unveraendert.py` | Blender + Python | alte Umgebungsstufen unveraendert, neue Stufe deutlich | A11 | 15 von 15 bestanden |

## Zaehlung

- Testfaelle insgesamt (alle Protokolle): **243**, davon bestanden 243
- Je Skript: pw 49, gang 33, 05 31, automatik 27, 09 26, korrektur 23, kette 18, stile 18, umgebung 15, profile 3
- Je Art: erkennt_fehler 76, funktion 54, logik 53, unveraendert 29, kein_fehlalarm 24, daten 7
- Bis Auftrag 10 (fuenf Skripte 05, 09, pw, stile, automatik): 151 Faelle; ohne die fehlerfreie Ausgangsszene von 05, die das Protokoll nicht mitzaehlt: 150 (= 30 + 26 + 49 + 18 + 27 = 150)
- Verschiedene gepruefte Regeln/Mechanismen: **147**
- Tests, in denen ein Werkzeug einen eingebauten Fehler finden muss: 76
- Verschiedene Fehlerarten, deren Erkennung getestet ist: **56**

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
| Flimmergefahr | 1: 05: Arm in gleicher Tiefe wie Oberteil |
| Fuesse angeschnitten | 1: pw: Koerper endet 4 % unter dem Bildrand (Knoechel) -> HINWEIS fuesse_angeschnitten |
| Fuss rutscht | 3: pw: Fuss gleitet 5 cm am Boden -> FEHLER rutschen; pw: Rutschen ausserhalb des Bildes -> nur HINWEIS; pw: dieselben Fusssprünge ohne Wende -> FEHLER rutschen |
| Fuss taucht ein | 1: pw: Fuss 3 cm unter dem Boden, im Bild -> FEHLER eintauchen |
| Gelenk ueberdreht | 1: 05: Bein um 95 Grad verdreht |
| Gesicht verdeckt | 1: pw: Kopf 20 Bilder hinter dem Koerper einer Figur weiter vorn -> HINWEIS gesicht_verdeckt |
| Gesichtsdetails zu schwach | 1: pw: Grossaufnahme, Augenringe 4,2 -> FEHLER |
| Glanzmaterial (Plastik-Look) | 1: 05: Glanz-Shader auf dem Oberteil |
| Kamera gekippt | 1: 05: Kamera 3 Grad gekippt |
| Knack am Schnitt | 1: pw: Knack im Ton am Schnitt -> HINWEIS |
| Kopf angeschnitten | 1: pw: Kopf einer stehenden Figur angeschnitten -> FEHLER |
| Kopf unter dem Untertitel | 2: 05: Kopf der Figur liegt im Untertitelband; pw: Kopf unter dem Untertitel -> HINWEIS |
| Korrektur verschlechtert das Bild | 6: korrektur: Falle: der Versuch, der die Nebenfigur anschneidet, wird zurueckgenommen; korrektur: Grenze: gemeldet statt immer weiter verschoben; korrektur: Nachbar: ein Versuch, der den Sprung in die naechste Einstellung verschlechtert, wird zurueckgenommen; korrektur: Rutschen und Kontakt-Ton: keine Kamerakorrektur, Lauf endet nach einer Runde; korrektur: gegenlaeufige Befunde: Ergebnis gemeldet (geloest oder nicht automatisch loesbar), Lauf endet; korrektur: unloesbar: gemeldet als 'nicht automatisch loesbar' mit Grund |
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
| Gegenprobe: Stufe deutlich baut anders | 5: umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: dorfstrasse_nacht; umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: gasse_nacht; umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: kinderzimmer_nacht; umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: kornfeld_mittag; umgebung: Gegenprobe: Stufe deutlich baut etwas anderes als voll: winterhof_nacht |
| Schauplatz-Fingerabdruck = Stand vor Auftrag 11 | 10: umgebung: Schauplatz unveraendert: dorfstrasse_nacht Stufe True; umgebung: Schauplatz unveraendert: dorfstrasse_nacht Stufe voll; umgebung: Schauplatz unveraendert: gasse_nacht Stufe True; umgebung: Schauplatz unveraendert: gasse_nacht Stufe voll; umgebung: Schauplatz unveraendert: kinderzimmer_nacht Stufe True; umgebung: Schauplatz unveraendert: kinderzimmer_nacht Stufe voll; umgebung: Schauplatz unveraendert: kornfeld_mittag Stufe True; umgebung: Schauplatz unveraendert: kornfeld_mittag Stufe voll; umgebung: Schauplatz unveraendert: winterhof_nacht Stufe True; umgebung: Schauplatz unveraendert: winterhof_nacht Stufe voll |
| alter Gang Bild fuer Bild = Basis | 7: gang: alter Gang unveraendert: selbsttest05_AN_Gehen; gang: alter Gang unveraendert: v1_AN_Gehen; gang: alter Gang unveraendert: v2_AN_Gehen_Bodenkontakt; gang: alter Gang unveraendert: pruefung09_AN_Gehen_Natur; gang: alter Gang unveraendert: regie_A10_AN_Gehen_Natur; gang: alter Gang unveraendert: v2_Krampus_Bodenkontakt; gang: alter Gang unveraendert: regie_A10_Krampus_Bodenkontakt |
| geschichte: Reihenfolge der Aktionen | 2: automatik: 'erschrak und rannte davon': erst Erschrecken, dann Rennen; automatik: 'stampfte ... und bruellte': Krampus bewegt sich und bruellt |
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
| videoanalyse.kontakt_ton | 3: pw: Ton 133 ms spaet -> HINWEIS; pw: Ton 233 ms spaet -> FEHLER; pw: Ton 67 ms zu frueh (wahrnehmbar ab 45 ms) -> HINWEIS |

### Dieselbe Fehlerart von mehreren Regeln oder Werkzeugen erkannt (gewollte Doppelung auf verschiedenen Stufen)

| Fehlerart | Regeln | Skripte |
|---|---|---|
| Aussehen veraendert | pruefung.figuren: Fingerabdruck (Form); pruefung.figuren: Fingerabdruck (Material); pruefung.monster: Fingerabdruck | 05 |
| Bodenschatten fehlt | pruefung.figuren: Bodenschatten; pruefung.monster: Bodenschatten | 05 |
| Figur verzerrt | pruefung.figuren: Proportion Beine; pruefung.figuren: Proportion Kopf | 05 |
| Fuss rutscht | videoanalyse.rutschen; videoanalyse.rutschen (Fusssprung); videoanalyse.rutschen_ausserhalb | pw |
| Kopf unter dem Untertitel | pruefung.bildaufbau: Untertitelband; videoanalyse.schrift_kopf | 05, pw |
| Korrektur verschlechtert das Bild | selbstkorrektur: Falle; selbstkorrektur: Grenze; selbstkorrektur: Nachbar; selbstkorrektur: Rutschen und Kontakt-Ton; selbstkorrektur: gegenlaeufige Befunde; selbstkorrektur: unloesbar | korrektur |
| Objekt oder Figur schwebt | pruefung.monster: Schweben; pruefung.schweben: Objekt; videoanalyse.schweben | 05, pw |
| Stil unbekannt | drehbuch.pruefe: Stil; stilprofil: Stil unbekannt | automatik, stile |
| unbekannte Umgebungsstufe | drehbuch.pruefe: lebendig; produktion.lebendig_je_szene: Stufe | kette |
